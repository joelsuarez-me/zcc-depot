import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import { useZccReview } from "../src/components/zcc-aws/use-zcc-review.ts";
import { buildDefaultDocument, normalizeDocument, renameNode, validateDocument } from "../src/data/zcc-aws-review.ts";
import { ZCC_AWS_TOPICS } from "../src/data/zcc-aws.ts";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let review;
function Host({ enabled }) { review = useZccReview(enabled); return null; }
const deferred = () => { let resolve; let reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const now = "2026-11-20T12:00:00.000Z";
const comment = { id: "comment-test", target: "page/heroTitle", label: "Hero title", quote: "Original title", body: "Original comment", author: "Reviewer", isOwn: true, resolved: false, version: 1, createdAt: now, updatedAt: now };
async function withHook(run) {
  const state = globalThis.__zccReview = {
    query: { data: { draft: null, comments: [] }, error: null, refetch: async () => {} },
    invalidations: 0, writes: [],
    save: async ({ data }) => ({ document: data.document, version: data.expectedVersion + 1, updatedAt: now, updatedBy: "Reviewer" }),
    create: async ({ data }) => ({ ...comment, ...data }),
    update: async ({ data }) => ({ ...comment, ...data, version: data.expectedVersion + 1 }),
    remove: async () => {},
  };
  state.client = {
    invalidateQueries: async () => { state.invalidations++; },
    setQueryData: (_key, fn) => { const data = fn(state.query.data); state.writes.push(data); state.query = { ...state.query, data }; },
  };
  let root;
  const render = async (enabled = true) => act(async () => { if (root) root.update(React.createElement(Host, { enabled })); else root = create(React.createElement(Host, { enabled })); });
  try { await render(); await run(state, render); }
  finally { if (root) await act(async () => root.unmount()); delete globalThis.__zccReview; }
}
test("every published topic and illustrative copy opens as a valid independent review document", () => {
  const original = JSON.stringify(ZCC_AWS_TOPICS);
  const doc = buildDefaultDocument();
  assert.deepEqual(validateDocument(doc), []);
  assert.equal(doc.topics.length, 12);
  assert.ok(doc.topics.every(topic => Object.keys(topic.artifactCopy).length > 0));
  doc.topics[0].title = "Internal replacement";
  assert.equal(JSON.stringify(ZCC_AWS_TOPICS), original);
  const older = buildDefaultDocument(); delete older.topics[0].artifactCopy;
  assert.ok(normalizeDocument(older).topics[0].artifactCopy.label);
});
test("renaming diagram objects carries connections and playback references without editing public content", () => {
  const doc = buildDefaultDocument();
  const topic = doc.topics[0], id = topic.nodes[0].id;
  doc.topics[0] = renameNode(topic, id, "review-renamed");
  assert.deepEqual(validateDocument(doc), []);
  assert.ok(!doc.topics[0].edges.some(edge => edge.from === id || edge.to === id));
  assert.ok(!doc.topics[0].steps.some(step => step.on.includes(id)));
  assert.equal(ZCC_AWS_TOPICS[0].nodes[0].id, id);
});
test("invalid graph positions and unsafe references pause the preview instead of replacing valid content", async () => {
  await withHook(async () => {
    const valid = review.previewDoc;
    await act(async () => review.setDoc(current => {
      const doc = structuredClone(current);
      doc.topics[0].nodes[1].c = doc.topics[0].nodes[0].c;
      doc.topics[0].nodes[1].r = doc.topics[0].nodes[0].r;
      doc.topics[0].refs[0].href = "javascript:alert(1)";
      return doc;
    }));
    assert.ok(review.issues.length >= 2);
    assert.equal(review.previewPaused, true);
    assert.equal(review.previewDoc, valid);
  });
});
test("background refresh preserves dirty field edits and announces a newer shared draft", async () => {
  await withHook(async (state, render) => {
    await act(async () => review.setDoc(current => ({ ...current, page: { ...current.page, heroTitle: "Local unsaved title" } })));
    const remote = buildDefaultDocument(); remote.page.heroTitle = "Peer saved title";
    state.query = { ...state.query, data: { draft: { document: remote, version: 2, updatedBy: "Peer", updatedAt: now }, comments: [] } };
    await render();
    assert.equal(review.doc.page.heroTitle, "Local unsaved title");
    assert.equal(review.base.version, 0);
    assert.equal(review.newer.version, 2);
  });
});
test("typing while a comment posts does not discard additional unsent text", async () => {
  await withHook(async state => {
    const response = deferred(); state.create = () => response.promise;
    await act(async () => review.setDraft("new:page/heroTitle", "First note"));
    await act(async () => review.createComment("page/heroTitle", "Hero title", "Original title"));
    await act(async () => review.setDraft("new:page/heroTitle", "Additional note typed during the request"));
    await act(async () => response.resolve({ ...comment, body: "First note" }));
    assert.equal(review.drafts["new:page/heroTitle"], "Additional note typed during the request");
    assert.equal(review.comments[0].body, "First note");
    assert.equal(review.commentsDirty, true);
  });
});
test("a refreshed comment version never silently rebases an already-open text edit", async () => {
  await withHook(async (state, render) => {
    state.query = { ...state.query, data: { ...state.query.data, comments: [comment] } }; await render();
    await act(async () => review.beginEdit(comment));
    await act(async () => review.setDraft(`edit:${comment.id}`, "Unsaved original-tab edit"));
    const newer = { ...comment, version: 3, body: "Newer comment from another tab" };
    state.query = { ...state.query, data: { ...state.query.data, comments: [newer] } }; await render();
    let expected;
    state.update = async request => { expected = request.data.expectedVersion; throw { status: 409 }; };
    await act(async () => review.saveEdit(newer));
    assert.equal(expected, 1);
    assert.equal(review.editVersions[comment.id], 1);
    assert.equal(review.drafts[`edit:${comment.id}`], "Unsaved original-tab edit");
    assert.match(review.commentErrors[`edit:${comment.id}`], /another session/);
    assert.equal(review.comments[0].body, newer.body);
  });
});
test("late save responses cannot restore private state or cache after review closes", async () => {
  await withHook(async (state, render) => {
    const response = deferred(); state.save = () => response.promise;
    let saving;
    await act(async () => { saving = review.save(); });
    await render(false);
    await act(async () => response.resolve({ document: buildDefaultDocument(), version: 1, updatedBy: "Reviewer", updatedAt: now }));
    await saving;
    assert.equal(review.phase, "idle"); assert.equal(review.doc, null); assert.equal(review.base, null);
    assert.equal(state.writes.length, 0); assert.equal(state.invalidations, 0);
  });
});
