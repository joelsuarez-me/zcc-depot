import assert from "node:assert/strict";
import { test } from "node:test";
import express from "express";
import { randomUUID } from "node:crypto";
import { createZccAwsReviewRouter } from "../src/routes/zcc-aws-review.ts";
import { validateReviewDocument } from "../src/lib/zcc-aws-review.ts";
import { ZCC_AWS_TOPICS } from "../../zcc-depot/src/data/zcc-aws.ts";

const document = () => ({
  page: { heroEyebrow: "Resources", heroTitle: "ZCC-AWS", heroLede: "Integration review", primaryLabel: "Choose a topic", secondaryLabel: "Overview",
    indexEyebrow: "Index", indexTitle: "Integration topics", indexLede: "Synthetic examples", footerNote: "Illustrative only" },
  topics: structuredClone(ZCC_AWS_TOPICS),
});
const json = (method, body, extra = {}) => ({ method, headers: { "Content-Type": "application/json", "X-Depot-Mode": "presenter", ...extra }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
function memory() {
  let draft = null;
  const comments = new Map();
  return {
    async read() { return structuredClone({ draft, comments: [...comments.values()] }); },
    async save(input, actor) {
      if ((draft?.version ?? 0) !== input.expectedVersion) return null;
      draft = { id: "shared", document: structuredClone(input.document), version: input.expectedVersion + 1, updatedAt: new Date(), updatedBy: actor.name };
      return structuredClone(draft);
    },
    async create(input, actor) {
      const row = { ...input, body: input.body.trim(), id: randomUUID(), authorId: actor.id, author: actor.name, resolved: false, version: 1, createdAt: new Date(), updatedAt: new Date() };
      comments.set(row.id, row); return structuredClone(row);
    },
    async comment(id) { return structuredClone(comments.get(id) ?? null); },
    async update(id, version, change) {
      const row = comments.get(id);
      if (!row || row.version !== version) return null;
      Object.assign(row, change, { version: version + 1, updatedAt: new Date() }); return structuredClone(row);
    },
    async remove(id, version) {
      if (comments.get(id)?.version !== version) return false;
      return comments.delete(id);
    },
  };
}
async function withApp(store, run) {
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use((req, _res, next) => {
    const id = req.get("X-Test-User");
    req.isAuthenticated = () => !!id;
    if (id) req.user = { id, firstName: id === "alice" ? "Alice" : "Bob", lastName: "Reviewer" };
    next();
  });
  app.use("/api", createZccAwsReviewRouter(store));
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/zcc-aws/review`;
  const call = (path = "", method = "GET", body, user = "alice", mode = "presenter", headers = {}) =>
    fetch(base + path, json(method, body, { ...(user ? { "X-Test-User": user } : {}), "X-Depot-Mode": mode, ...headers }));
  try { await run(call); } finally { await new Promise(resolve => server.close(resolve)); }
}

test("existing public diagrams form a valid review document without rewriting baseline data", () => {
  assert.equal(validateReviewDocument(document()), null);
  assert.equal(ZCC_AWS_TOPICS[0].title, "Platform and deployment");
});
test("all review routes enforce sign-in, Presenter mode and same-site access before reading or writing", async () => {
  let calls = 0;
  const denied = new Proxy({}, { get() { return async () => { calls++; throw new Error("Private store must not execute"); }; } });
  await withApp(denied, async call => {
    for (const [path, method, body] of [
      ["", "GET"], ["/draft", "PUT", { expectedVersion: 0, document: document() }],
      ["/comments", "POST", { body: "Secret draft" }],
      [`/comments/${randomUUID()}`, "PATCH", { expectedVersion: 1, body: "Changed" }],
      [`/comments/${randomUUID()}`, "DELETE", { expectedVersion: 1 }],
    ]) {
      for (const [user, mode, headers, expected] of [[null, "presenter", {}, 401], ["alice", "customer", {}, 403], ["alice", "presenter", { "Sec-Fetch-Site": "cross-site" }, 403]]) {
        const res = await call(path, method, body, user, mode, headers);
        assert.equal(res.status, expected);
        assert.equal(res.headers.get("cache-control"), "private, no-store");
        assert.match(res.headers.get("vary"), /X-Depot-Mode/);
        assert.doesNotMatch(await res.text(), /Secret draft|document|comments/);
      }
    }
  });
  assert.equal(calls, 0);
});
test("a shared draft persists for another presenter and stale saves never replace newer edits", async () => {
  await withApp(memory(), async call => {
    assert.deepEqual(await (await call()).json(), { draft: null, comments: [] });
    const first = document();
    first.page.heroTitle = "Peer review first version";
    const saved = await call("/draft", "PUT", { expectedVersion: 0, document: first, updatedBy: "spoof" });
    assert.equal(saved.status, 200);
    assert.equal((await saved.json()).updatedBy, "Alice Reviewer");
    const peer = await (await call("", "GET", undefined, "bob")).json();
    assert.equal(peer.draft.document.page.heroTitle, first.page.heroTitle);
    const second = structuredClone(first);
    second.topics[0].nodes[0].t = "Edited diagram object";
    assert.equal((await call("/draft", "PUT", { expectedVersion: 1, document: second }, "bob")).status, 200);
    assert.equal((await call("/draft", "PUT", { expectedVersion: 1, document: first })).status, 409);
    assert.equal((await call("/draft", "PUT", { expectedVersion: 0, document: first })).status, 409);
    const latest = await (await call()).json();
    assert.equal(latest.draft.version, 2);
    assert.equal(latest.draft.document.topics[0].nodes[0].t, second.topics[0].nodes[0].t);
    assert.equal(latest.draft.updatedBy, "Bob Reviewer");
  });
});
test("simultaneous first saves have only one winner", async () => {
  await withApp(memory(), async call => {
    const responses = await Promise.all(["alice", "bob"].map(user =>
      call("/draft", "PUT", { expectedVersion: 0, document: document() }, user)));
    assert.deepEqual(responses.map(res => res.status).sort(), [200, 409]);
  });
});
test("malformed graph references, unsafe links, invalid colors and unstable topics cannot be saved", async () => {
  await withApp(memory(), async call => {
    for (const mutate of [
      d => { d.topics[0].id = "changed-id"; },
      d => { d.topics[0].nodes[0].color = "red; display:none"; },
      d => { d.topics[0].edges[0].from = "not-a-node"; },
      d => { d.topics[0].steps[0].on = ["missing"]; },
      d => { d.topics[0].steps[0].edge = "missing-edge"; },
      d => { d.topics[0].refs[0].href = "javascript:alert(1)"; },
      d => { d.topics[0].refs[0].href = "https://user:password@example.com"; },
      d => { d.topics[0].steps = []; },
      d => { d.topics[0].nodes.push(d.topics[0].nodes[0]); },
      d => { d.topics[0].artifactCopy = { "unsafe/key": "text" }; },
      d => { d.topics[0].zones = [{ label: "Invalid", c0: 3, c1: 1, r0: 0, r1: 2, color: "#123456" }]; },
    ]) {
      const draft = document(); mutate(draft);
      assert.equal((await call("/draft", "PUT", { expectedVersion: 0, document: draft })).status, 400);
    }
    assert.equal((await (await call()).json()).draft, null);
  });
});
test("comments retain original context, derive authors server-side, and distinguish ownership for peers", async () => {
  await withApp(memory(), async call => {
    const input = { target: "topics/contact-lens/nodes/lens/t", label: "Contact Lens · diagram label", quote: "Original label", body: "  Validate this integration claim.  ", author: "Impersonated", isOwn: false, resolved: true };
    const response = await call("/comments", "POST", input);
    assert.equal(response.status, 201);
    const comment = await response.json();
    assert.equal(comment.body, "Validate this integration claim.");
    assert.equal(comment.author, "Alice Reviewer");
    assert.equal(comment.quote, "Original label");
    assert.equal(comment.resolved, false);
    assert.equal(comment.isOwn, true);
    assert.ok(!("authorId" in comment));
    const peer = (await (await call("", "GET", undefined, "bob")).json()).comments[0];
    assert.equal(peer.isOwn, false);
    assert.equal(peer.body, comment.body);
    for (const body of ["", "   "]) assert.equal((await call("/comments", "POST", { ...input, body })).status, 400);
    assert.equal((await call("/comments", "POST", { ...input, target: "other-page/secrets" })).status, 400);
  });
});
test("only authors edit/delete comment text; peers can resolve and reopen with version protection", async () => {
  await withApp(memory(), async call => {
    const comment = await (await call("/comments", "POST", { target: "page/heroTitle", label: "Main title", quote: "ZCC-AWS", body: "Please review" })).json();
    const path = `/comments/${comment.id}`;
    assert.equal((await call(path, "PATCH", { expectedVersion: 1, body: "Peer overwrite" }, "bob")).status, 403);
    assert.equal((await call(path, "DELETE", { expectedVersion: 1 }, "bob")).status, 403);
    const resolved = await call(path, "PATCH", { expectedVersion: 1, resolved: true }, "bob");
    assert.equal(resolved.status, 200);
    assert.equal((await resolved.json()).version, 2);
    assert.equal((await call(path, "PATCH", { expectedVersion: 1, body: "Stale author edit" })).status, 409);
    assert.equal((await call(path, "DELETE", { expectedVersion: 1 })).status, 409);
    const reopened = await call(path, "PATCH", { expectedVersion: 2, resolved: false }, "bob");
    assert.equal((await reopened.json()).version, 3);
    const edit = await call(path, "PATCH", { expectedVersion: 3, body: "Author clarified" });
    assert.equal((await edit.json()).version, 4);
    assert.equal((await call(path, "PATCH", { expectedVersion: 4, body: "  " })).status, 400);
    assert.equal((await call(path, "DELETE", { expectedVersion: 4 })).status, 204);
    assert.deepEqual((await (await call()).json()).comments, []);
    assert.equal((await call(path, "PATCH", { expectedVersion: 4, resolved: true })).status, 404);
  });
});
