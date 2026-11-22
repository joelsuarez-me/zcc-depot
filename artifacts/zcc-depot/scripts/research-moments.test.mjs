import test from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import { create } from "react-test-renderer";
import { parseResearchUseCases, prepareResearchJourney, readResearchProposal, journeySchema, journeyStorageKey, journeyLibraryKey, readJourneyLibrary, saveJourneyToLibrary, researchMomentsKey, needsJourneyReplacementConfirmation } from "../src/lib/research-moments.ts";
import { ResearchMomentsPreview } from "../src/components/research-moments-preview.tsx";
import { ResearchAgendaCards } from "../src/components/research-agenda-cards.tsx";
import DemoMoments from "../src/pages/demo-moments.tsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const sources = "[1] https://example.com/customer";
const cases = [1, 2, 3].map(i => `### ${i}. Customer-specific scenario ${i}
**Customer fit:** Hypothesis for São Paulo support [1]. Validate with the buyer.
**Demo Moments:** 03 Customer intent: check parcel ${i}; 05 AI resolution: use prepared tracking for parcel ${i}.
**Zendesk setup:** Confirm test agent access.
**Amazon Connect setup:** Review existing test flow, no production writes.
**Agentic CX designer:** Validate availability.
**Prerequisites and fallback:** Prepared parcel ${i}, no real transaction.
**Success check:** Confirm the prepared tracking is displayed.`).join("\n\n");
const proposals = parseResearchUseCases(cases, "Café Customer", sources);
const proposal = proposals[1];
const prepared = prepareResearchJourney(proposal);
const sample = { queue: "Local queue", intent: "Locally edited intent", tasks: "My tasks", destination: "My team", agent: "My agent", moments: prepared.moments };
const find = (root, id) => root.root.findByProps({ "data-testid": id });
const text = root => JSON.stringify(root.toJSON());
function storage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
}
function setup(raw = null, incoming = proposal) {
  globalThis.localStorage = storage();
  globalThis.sessionStorage = storage();
  if (raw) localStorage.setItem(journeyStorageKey, raw);
  if (incoming) sessionStorage.setItem(researchMomentsKey, JSON.stringify(incoming));
  globalThis.window = { location: { search: incoming ? "?researchPreview=1" : "" }, addEventListener() {}, removeEventListener() {}, setTimeout() {}, confirm: () => false };
  globalThis.__momentsNavigations = [];
}

test("three ranked proposals retain all customer guidance, sources, and prepared labels", () => {
  assert.equal(proposals.length, 3);
  assert.equal(proposal.companyName, "Café Customer");
  assert.match(proposal.markdown, /parcel 2/);
  assert.doesNotMatch(proposal.markdown, /parcel 3/);
  assert.equal(proposal.sources, sources);
  assert.deepEqual(readResearchProposal(JSON.stringify(proposal)), proposal);
  assert.throws(() => readResearchProposal('{"title":"Missing customer"}'));
  assert.deepEqual(parseResearchUseCases("Legacy report", "Customer", ""), []);
  assert.deepEqual(parseResearchUseCases(cases.replace("### 2.", "### 3."), "Customer", ""), []);
  assert.equal(prepared.moments.length, 9);
  assert.match(prepared.moments[4].detail, /prepared tracking for parcel 2/);
  assert.match(prepared.moments[0].detail, /Not explicitly mapped/);
  assert.match(prepared.queue, /prepared test queue/);
  assert.deepEqual(journeySchema.parse(prepared).research, proposal);
  assert.equal(needsJourneyReplacementConfirmation(sample, sample, false), false);
  assert.equal(needsJourneyReplacementConfirmation(sample, sample, true), true);
  assert.equal(needsJourneyReplacementConfirmation(prepared, sample, false), true);
});

test("preview requires an explicit apply and a second confirmation before replacing edits", async () => {
  const applied = [], cancelled = [];
  let root;
  try {
    await act(async () => { root = create(React.createElement(ResearchMomentsPreview, { proposal, onCancel: () => cancelled.push(true), onApply: value => applied.push(value), needsConfirmation: () => true })); });
    assert.deepEqual(applied, []);
    await act(async () => find(root, "button-apply-research-moments").props.onClick());
    assert.match(text(root), /Replace your existing journey/);
    assert.deepEqual(applied, []);
    await act(async () => find(root, "button-keep-existing-journey").props.onClick());
    assert.equal(root.root.findAllByProps({ "data-testid": "alert-replace-journey" }).length, 0);
    await act(async () => find(root, "button-apply-research-moments").props.onClick());
    await act(async () => find(root, "button-confirm-replace-journey").props.onClick());
    assert.deepEqual(applied, [prepared]);
  } finally { await act(async () => root?.unmount()); }
});

test("research cards transfer only the selected case, never while streaming, and handle blocked storage", async () => {
  setup(); let root;
  const props = { markdown: `## TOP 3 Use Cases\n${cases}\n## Sources\n${sources}`, companyName: "Café Customer" };
  try {
    await act(async () => { root = create(React.createElement(ResearchAgendaCards, { ...props, streaming: true })); });
    assert.equal(root.root.findAllByType("button").length, 0);
    await act(async () => root.update(React.createElement(ResearchAgendaCards, props)));
    await act(async () => find(root, "button-preview-use-case-2").props.onClick());
    assert.deepEqual(JSON.parse(sessionStorage.getItem(researchMomentsKey)), proposal);
    assert.equal(__momentsNavigations[0][0], "/demos/moments?researchPreview=1");
    sessionStorage.setItem = () => { throw Error("Storage blocked"); };
    await act(async () => find(root, "button-preview-use-case-1").props.onClick());
    assert.match(text(root), /could not prepare the preview/);
    assert.equal(__momentsNavigations.length, 1);
  } finally { await act(async () => root?.unmount()); }
});

test("saved journeys survive preview, cancellation, and apply until an explicit save", async () => {
  const original = JSON.stringify(sample);
  setup(original); let root;
  try {
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    assert.equal(localStorage.getItem(journeyStorageKey), original);
    await act(async () => find(root, "button-apply-research-moments").props.onClick());
    await act(async () => find(root, "button-keep-existing-journey").props.onClick());
    await act(async () => find(root, "button-cancel-research-moments").props.onClick());
    assert.equal(localStorage.getItem(journeyStorageKey), original);
    assert.equal(sessionStorage.getItem(researchMomentsKey), null);
    await act(async () => root.unmount()); root = null;
    setup(original);
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    await act(async () => find(root, "button-apply-research-moments").props.onClick());
    await act(async () => find(root, "button-confirm-replace-journey").props.onClick());
    assert.equal(localStorage.getItem(journeyStorageKey), original);
    assert.match(text(root), /PREPARED DATA/);
    assert.equal(find(root, "input-journey-intent").props.value, proposal.title);
    assert.equal(sessionStorage.getItem(researchMomentsKey), null);
    await act(async () => find(root, "input-journey-intent").props.onChange({ target: { value: "Customer edited intent" } }));
    await act(async () => find(root, "button-save-journey").props.onClick());
    const library = JSON.parse(localStorage.getItem(journeyLibraryKey));
    assert.equal(library.entries.length, 2, "Applying research creates a separate journey, not an overwrite");
    assert.equal(localStorage.getItem(journeyStorageKey), original, "Legacy copy remains untouched");
    const saved = library.entries.find(entry => entry.id === library.activeId).journey;
    assert.equal(saved.intent, "Customer edited intent");
    assert.deepEqual(saved.research, proposal);
    assert.match(text(root), /Saved in this browser/);
    await act(async () => root.unmount()); root = null;
    window.location.search = "";
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    assert.equal(find(root, "status-prepared-research").children.join(""), "PREPARED DATA · Saved in this browser");
    assert.match(text(root), /Customer edited intent/);
    assert.match(text(root), /parcel 2/);
  } finally { await act(async () => root?.unmount()); }
});

test("unsaved edits survive a client-side round trip and still require replacement confirmation", async () => {
  setup(null, null); let root;
  try {
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    const customize = root.root.findAllByType("button").find(button => button.props["aria-controls"] === "editor");
    await act(async () => customize.props.onClick());
    await act(async () => find(root, "input-journey-intent").props.onChange({ target: { value: "Unsaved local work" } }));
    await act(async () => root.unmount()); root = null;
    sessionStorage.setItem(researchMomentsKey, JSON.stringify(proposal));
    window.location.search = "?researchPreview=1";
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    await act(async () => find(root, "button-apply-research-moments").props.onClick());
    assert.match(text(root), /Replace your existing journey/);
    await act(async () => find(root, "button-keep-existing-journey").props.onClick());
    await act(async () => find(root, "button-cancel-research-moments").props.onClick());
    assert.equal(localStorage.getItem(journeyStorageKey), null);
    // Clear the in-memory unsaved journey for subsequent tests.
    await act(async () => root.root.findAllByType("button").find(button => button.props["aria-controls"] === "editor").props.onClick());
    assert.equal(find(root, "input-journey-intent").props.value, "Unsaved local work");
    await act(async () => find(root, "button-save-journey").props.onClick());
  } finally { await act(async () => root?.unmount()); }
});

test("invalid saved data and preview payloads fail visibly without changing storage", async () => {
  setup('{"moments":[]}'); sessionStorage.setItem(researchMomentsKey, "{bad json"); let root;
  try {
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    assert.match(text(root), /preview is missing or invalid/);
    assert.equal(localStorage.getItem(journeyStorageKey), '{"moments":[]}');
    assert.equal(root.root.findAllByProps({ "data-testid": "button-apply-research-moments" }).length, 0);
  } finally { await act(async () => root?.unmount()); }
});

test("applying over the sample needs one explicit apply, and failed saving never reports success", async () => {
  setup(); let root;
  try {
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    await act(async () => find(root, "button-apply-research-moments").props.onClick());
    assert.equal(root.root.findAllByProps({ "data-testid": "alert-replace-journey" }).length, 0);
    assert.equal(find(root, "input-journey-intent").props.value, proposal.title);
    assert.equal(localStorage.getItem(journeyStorageKey), null);
    localStorage.setItem = () => { throw Error("Storage blocked"); };
    await act(async () => find(root, "button-save-journey").props.onClick());
    assert.match(text(root), /could not save your journey/);
    assert.match(text(root), /Unsaved journey/);
    await act(async () => find(root, "button-restore-sample").props.onClick());
    assert.equal(find(root, "input-journey-intent").props.value, proposal.title, "Declining restore protects current edits");
    window.confirm = () => true;
    await act(async () => find(root, "button-restore-sample").props.onClick());
    assert.equal(find(root, "input-journey-intent").props.value, "Create a purchase order bill");
  } finally { await act(async () => root?.unmount()); }
});

test("library validates entries and preserves legacy data without writing during migration", () => {
  setup(JSON.stringify(prepared), null);
  const migrated = readJourneyLibrary(localStorage);
  assert.equal(migrated.entries.length, 1);
  assert.deepEqual(migrated.entries[0].journey.research, proposal);
  assert.equal(localStorage.getItem(journeyLibraryKey), null);
  const entry = { id: "second", name: "Second customer", updatedAt: new Date().toISOString(), journey: sample };
  const next = saveJourneyToLibrary(migrated, entry);
  assert.equal(next.entries.length, 2);
  assert.deepEqual(next.entries[1], migrated.entries[0]);
  assert.equal(saveJourneyToLibrary(next, { ...entry, name: "Renamed" }).entries.length, 2);
  localStorage.setItem(journeyLibraryKey, JSON.stringify({ ...next, entries: [entry, entry] }));
  assert.throws(() => readJourneyLibrary(localStorage));
});

test("two named journeys stay separate through preview, dirty switching, renaming, copying and reload", async () => {
  setup(null, null); let root;
  const name = async value => act(async () => find(root, "input-journey-name").props.onChange({ target: { value } }));
  const click = async id => act(async () => find(root, id).props.onClick());
  const preview = async id => {
    await act(async () => find(root, "select-saved-journey").props.onChange({ target: { value: id } }));
    await click("button-preview-saved-journey");
  };
  try {
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    await name("Customer Alpha");
    await click("button-save-named-journey");
    const alphaId = readJourneyLibrary(localStorage).activeId;
    await click("button-new-journey");
    await name("Customer Beta");
    await click("button-save-named-journey");
    const betaId = readJourneyLibrary(localStorage).activeId;
    assert.notEqual(alphaId, betaId);
    await preview(alphaId);
    assert.equal(find(root, "input-journey-name").props.value, "Customer Beta", "Preview is non-destructive");
    await click("button-cancel-saved-journey-preview");
    await name("Beta unsaved edits");
    await preview(alphaId);
    await click("button-open-saved-journey");
    assert.equal(find(root, "input-journey-name").props.value, "Beta unsaved edits", "Declining discard retains edits");
    window.confirm = () => true;
    await click("button-open-saved-journey");
    assert.equal(find(root, "input-journey-name").props.value, "Customer Alpha");
    assert.equal(readJourneyLibrary(localStorage).entries.find(entry => entry.id === betaId).name, "Customer Beta");
    await name("Customer Alpha renamed");
    await click("button-save-named-journey");
    assert.equal(readJourneyLibrary(localStorage).entries.length, 2);
    await click("button-save-journey-as-new");
    assert.match(text(root), /already has that name/);
    await name("Customer Alpha alternate");
    await click("button-save-journey-as-new");
    assert.equal(readJourneyLibrary(localStorage).entries.length, 3);
    await act(async () => root.unmount()); root = null;
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    assert.equal(find(root, "input-journey-name").props.value, "Customer Alpha alternate");
    assert.match(text(root), /Customer Beta/);
  } finally { await act(async () => root?.unmount()); }
});

test("corrupt library cannot be overwritten by saving the sample", async () => {
  setup(null, null);
  localStorage.setItem(journeyLibraryKey, "{invalid");
  let root;
  try {
    await act(async () => { root = create(React.createElement(DemoMoments)); });
    assert.match(text(root), /Saving is disabled to protect them/);
    assert.equal(find(root, "button-save-named-journey").props.disabled, true);
    await act(async () => find(root, "button-save-named-journey").props.onClick());
    assert.equal(localStorage.getItem(journeyLibraryKey), "{invalid");
  } finally { await act(async () => root?.unmount()); }
});
