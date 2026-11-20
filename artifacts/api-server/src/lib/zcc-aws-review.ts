import { and, desc, eq, sql } from "drizzle-orm";
import { db, zccAwsDraftsTable as drafts, zccAwsCommentsTable as comments } from "@workspace/db";
import type { ZccAwsDocument, ZccAwsDraftInput, ZccAwsCommentInput } from "@workspace/api-zod";

const TOPICS = ["platform-deployment", "telephony-routing", "contact-lens", "live-transcript", "rules-eventbridge", "writeback", "ai-summaries", "knowledge-assist", "agentic-ai", "voice-translation", "reporting", "governance"];
export type Actor = { id: string; name: string };
export type DraftRow = typeof drafts.$inferSelect;
export type CommentRow = typeof comments.$inferSelect;
export interface ReviewStore {
  read(): Promise<{ draft: DraftRow | null; comments: CommentRow[] }>;
  save(input: ZccAwsDraftInput, actor: Actor): Promise<DraftRow | null>;
  create(input: ZccAwsCommentInput, actor: Actor): Promise<CommentRow>;
  comment(id: string): Promise<CommentRow | null>;
  update(id: string, version: number, change: { body?: string; resolved?: boolean }): Promise<CommentRow | null>;
  remove(id: string, version: number): Promise<boolean>;
}

export function safeReference(value: string): boolean {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}

/** Cross-field constraints beyond the generated structural request schema. */
export function validateReviewDocument(document: ZccAwsDocument): string | null {
  if (Buffer.byteLength(JSON.stringify(document)) > 1_000_000) return "The draft is too large. Keep it below 1 MB.";
  const ids = document.topics.map(topic => topic.id);
  if (new Set(ids).size !== TOPICS.length || TOPICS.some(id => !ids.includes(id))) {
    return "Keep the twelve existing topic IDs so section links and simulation variants remain stable.";
  }
  for (const topic of document.topics) {
    const nodes = new Set(topic.nodes.map(node => node.id));
    const edges = new Set(topic.edges.map(edge => edge.id));
    const prefix = `${topic.title}: `;
    if (nodes.size !== topic.nodes.length || edges.size !== topic.edges.length) return prefix + "Node and connection IDs must be unique.";
    if (topic.nodes.some(node => !node.t.trim())) return prefix + "Diagram labels cannot be blank.";
    if (topic.edges.some(edge => !nodes.has(edge.from) || !nodes.has(edge.to))) return prefix + "Each connection must reference existing diagram objects.";
    if (topic.steps.some(step => !step.t.trim() || step.on.some(id => !nodes.has(id)) || (step.edge && !edges.has(step.edge)))) {
      return prefix + "Each step needs a title and valid active objects/connections.";
    }
    if (topic.zones?.some(zone => zone.c0 > zone.c1 || zone.r0 > zone.r1)) return prefix + "Zone start coordinates must not exceed their end coordinates.";
    if (topic.refs.some(ref => !safeReference(ref.href))) return prefix + "Reference links must be absolute HTTP or HTTPS URLs without credentials.";
    if (topic.artifactCopy && (Object.keys(topic.artifactCopy).length > 250 ||
      Object.keys(topic.artifactCopy).some(key => !/^[a-zA-Z0-9_.-]{1,160}$/.test(key)))) {
      return prefix + "Illustration copy keys must be short, stable field names.";
    }
  }
  return null;
}

export function validCommentTarget(target: string): boolean {
  if (/^page\/[a-zA-Z][a-zA-Z0-9]*$/.test(target)) return true;
  const [, id, field] = target.split("/");
  return target.startsWith("topics/") && TOPICS.includes(id) && !!field &&
    /^[a-zA-Z0-9_./:>~-]+$/.test(target);
}

export const reviewStore: ReviewStore = {
  async read() {
    const [draftRows, commentRows] = await Promise.all([
      db.select().from(drafts).where(eq(drafts.id, "shared")),
      db.select().from(comments).orderBy(desc(comments.createdAt)),
    ]);
    return { draft: draftRows[0] ?? null, comments: commentRows };
  },
  async save(input, actor) {
    const value = { document: input.document, updatedBy: actor.name, updatedAt: new Date() };
    const rows = input.expectedVersion === 0
      ? await db.insert(drafts).values({ id: "shared", ...value, version: 1 }).onConflictDoNothing().returning()
      : await db.update(drafts).set({ ...value, version: sql`${drafts.version} + 1` })
        .where(and(eq(drafts.id, "shared"), eq(drafts.version, input.expectedVersion))).returning();
    return rows[0] ?? null;
  },
  async create(input, actor) {
    const [row] = await db.insert(comments).values({ ...input, body: input.body.trim(), authorId: actor.id, author: actor.name }).returning();
    return row;
  },
  async comment(id) {
    const [row] = await db.select().from(comments).where(eq(comments.id, id));
    return row ?? null;
  },
  async update(id, version, change) {
    const [row] = await db.update(comments).set({ ...change, version: sql`${comments.version} + 1`, updatedAt: new Date() })
      .where(and(eq(comments.id, id), eq(comments.version, version))).returning();
    return row ?? null;
  },
  async remove(id, version) {
    const rows = await db.delete(comments).where(and(eq(comments.id, id), eq(comments.version, version))).returning({ id: comments.id });
    return rows.length === 1;
  },
};
