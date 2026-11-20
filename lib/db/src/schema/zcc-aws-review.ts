import { pgTable, text, integer, jsonb, timestamp, uuid, boolean, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

/** Review-only data. No public content endpoint reads these tables. */
export const zccAwsDraftsTable = pgTable("zcc_aws_review_drafts", {
  id: text("id").primaryKey(),
  document: jsonb("document").notNull(),
  version: integer("version").notNull().default(1),
  updatedBy: text("updated_by").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
export const insertZccAwsDraftSchema = createInsertSchema(zccAwsDraftsTable);
export type InsertZccAwsDraft = z.infer<typeof insertZccAwsDraftSchema>;

export const zccAwsCommentsTable = pgTable("zcc_aws_review_comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  target: text("target").notNull(),
  label: text("label").notNull(),
  quote: text("quote").notNull(),
  body: text("body").notNull(),
  authorId: text("author_id").notNull(),
  author: text("author").notNull(),
  resolved: boolean("resolved").notNull().default(false),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [index("zcc_aws_review_comments_created").on(table.createdAt)]);
export const insertZccAwsCommentSchema = createInsertSchema(zccAwsCommentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertZccAwsComment = z.infer<typeof insertZccAwsCommentSchema>;
