import { Router, type IRouter, type Request } from "express";
import {
  SaveZccAwsReviewDraftBody, SaveZccAwsReviewDraftResponse, GetZccAwsReviewResponse,
  CreateZccAwsReviewCommentBody, CreateZccAwsReviewCommentResponse,
  UpdateZccAwsReviewCommentBody, UpdateZccAwsReviewCommentParams, UpdateZccAwsReviewCommentResponse,
  DeleteZccAwsReviewCommentBody, DeleteZccAwsReviewCommentParams,
} from "@workspace/api-zod";
import { presenterAccess } from "../middlewares/presenterAccess";
import { reviewStore, validateReviewDocument, validCommentTarget, type ReviewStore, type DraftRow, type CommentRow, type Actor } from "../lib/zcc-aws-review";

function actor(req: Request): Actor {
  const user = req.user!;
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return { id: user.id, name: name || "Signed-in presenter" };
}
function draftOutput(row: DraftRow) {
  return { document: row.document, version: row.version, updatedBy: row.updatedBy, updatedAt: row.updatedAt.toISOString() };
}
function commentOutput(row: CommentRow, viewer: Actor) {
  const { authorId, ...rest } = row;
  return { ...rest, isOwn: authorId === viewer.id, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() };
}

export function createZccAwsReviewRouter(store: ReviewStore = reviewStore): IRouter {
  const router: IRouter = Router();
  router.use("/zcc-aws/review", presenterAccess);
  router.get("/zcc-aws/review", async (req, res): Promise<void> => {
    const snapshot = await store.read();
    res.json(GetZccAwsReviewResponse.parse({
      draft: snapshot.draft ? draftOutput(snapshot.draft) : null,
      comments: snapshot.comments.map(row => commentOutput(row, actor(req))),
    }));
  });
  router.put("/zcc-aws/review/draft", async (req, res): Promise<void> => {
    const parsed = SaveZccAwsReviewDraftBody.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Provide a complete draft with valid field lengths, colors, coordinates and the version you opened." }); return; }
    const problem = validateReviewDocument(parsed.data.document);
    if (problem) { res.status(400).json({ error: problem }); return; }
    const row = await store.save(parsed.data, actor(req));
    if (!row) { res.status(409).json({ error: "Another presenter saved a newer draft. Your changes have not been overwritten. Copy or download your edits before loading the latest draft." }); return; }
    res.json(SaveZccAwsReviewDraftResponse.parse(draftOutput(row)));
  });
  router.post("/zcc-aws/review/comments", async (req, res): Promise<void> => {
    const parsed = CreateZccAwsReviewCommentBody.safeParse(req.body);
    if (!parsed.success || !parsed.data.body.trim() || !parsed.data.label.trim() || !validCommentTarget(parsed.data.target)) {
      res.status(400).json({ error: "Choose a page field or topic item and enter a non-empty comment." }); return;
    }
    const row = await store.create(parsed.data, actor(req));
    res.status(201).json(CreateZccAwsReviewCommentResponse.parse(commentOutput(row, actor(req))));
  });
  router.patch("/zcc-aws/review/comments/:commentId", async (req, res): Promise<void> => {
    const params = UpdateZccAwsReviewCommentParams.safeParse(req.params);
    const parsed = UpdateZccAwsReviewCommentBody.safeParse(req.body);
    if (!params.success || !parsed.success || (parsed.data.body !== undefined && !parsed.data.body.trim()) ||
      (parsed.data.body === undefined && parsed.data.resolved === undefined)) {
      res.status(400).json({ error: "Provide a valid comment ID, version and a comment edit or resolution change." }); return;
    }
    const existing = await store.comment(params.data.commentId);
    if (!existing) { res.status(404).json({ error: "This comment no longer exists." }); return; }
    const user = actor(req);
    if (parsed.data.body !== undefined && existing.authorId !== user.id) {
      res.status(403).json({ error: "Only the author can edit comment text. You can resolve or reopen a peer's comment." }); return;
    }
    const row = await store.update(existing.id, parsed.data.expectedVersion, {
      ...(parsed.data.body === undefined ? {} : { body: parsed.data.body.trim() }),
      ...(parsed.data.resolved === undefined ? {} : { resolved: parsed.data.resolved }),
    });
    if (!row) { res.status(409).json({ error: "This comment changed while you were editing. Your text is unchanged; refresh the discussion before retrying." }); return; }
    res.json(UpdateZccAwsReviewCommentResponse.parse(commentOutput(row, user)));
  });
  router.delete("/zcc-aws/review/comments/:commentId", async (req, res): Promise<void> => {
    const params = DeleteZccAwsReviewCommentParams.safeParse(req.params);
    const parsed = DeleteZccAwsReviewCommentBody.safeParse(req.body);
    if (!params.success || !parsed.success) { res.status(400).json({ error: "Provide a valid comment ID and the version you opened." }); return; }
    const existing = await store.comment(params.data.commentId);
    if (!existing) { res.status(404).json({ error: "This comment no longer exists." }); return; }
    if (existing.authorId !== actor(req).id) { res.status(403).json({ error: "Only the author can delete a comment." }); return; }
    if (!await store.remove(existing.id, parsed.data.expectedVersion)) {
      res.status(409).json({ error: "This comment changed. Refresh before deleting it." }); return;
    }
    res.sendStatus(204);
  });
  return router;
}

export default createZccAwsReviewRouter();
