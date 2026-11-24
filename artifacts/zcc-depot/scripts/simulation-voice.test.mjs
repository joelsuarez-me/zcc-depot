import assert from "node:assert/strict";
import { test } from "node:test";
import React, { act, useState } from "react";
import { create } from "react-test-renderer";
import { useSimulationVoice } from "../src/hooks/use-simulation-voice.ts";
import { advanceNarratedStep } from "../src/lib/narrated-playback.ts";
import { simulateCallback, DEFAULT_CONFIG } from "../src/lib/callback-engine.ts";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
test("queued callback narration reaches and finishes every event, including the final outcome", () => {
  const events = simulateCallback("queued", DEFAULT_CONFIG).events;
  let state = { index: 0, running: true };
  for (let i = 0; i < events.length; i++) {
    assert.equal(state.index, i);
    assert.equal(state.running, true, "each step remains active while its caption is spoken");
    state = advanceNarratedStep(state, events.length);
  }
  assert.equal(state.index, events.length - 1);
  assert.equal(state.running, false);
  assert.equal(advanceNarratedStep(state, events.length), state);
});
let active;
function Probe({ text, segmentKey }) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const voice = useSimulationVoice({
    text, segmentKey, playing, speed,
    onEnded: () => { active.finished++; setPlaying(false); },
    onPause: () => setPlaying(false),
  });
  active = { ...active, voice, playing, setPlaying, setSpeed };
  return null;
}
async function setup(t, options = {}) {
  globalThis.document = new EventTarget();
  document.hidden = false;
  globalThis.window = new EventTarget();
  globalThis.__narrationAuth = { user: { id: "one" }, isAuthenticated: true, login() {} };
  globalThis.__narrationCatalog = { data: { voices: [{ id: "a", name: "A" }, { id: "b", name: "B" }] }, error: null, refetch() {} };
  const requests = [], sounds = [], revoked = [];
  globalThis.__narrationApi = {
    async simulationSpeech(body, init) { requests.push({ body, init }); return new Blob(["mp3"], { type: "audio/mpeg" }); },
    ...options,
  };
  globalThis.Audio = class extends EventTarget {
    src = ""; currentTime = 0; duration = 5; volume = 1; playbackRate = 1; paused = true; plays = 0;
    constructor() { super(); sounds.push(this); }
    async play() { this.paused = false; this.plays++; this.dispatchEvent(new Event("playing")); }
    pause() { this.paused = true; }
    load() { this.playbackRate = this.defaultPlaybackRate ?? 1; }
    removeAttribute() { this.src = ""; }
  };
  const originalCreate = URL.createObjectURL, originalRevoke = URL.revokeObjectURL;
  let urls = 0;
  URL.createObjectURL = () => `blob:test-${++urls}`;
  URL.revokeObjectURL = url => revoked.push(url);
  active = { finished: 0 };
  let root, props = { text: "The caller requests a callback.", segmentKey: 0 };
  await act(async () => { root = create(React.createElement(Probe, props)); });
  t.after(async () => {
    await act(async () => root.unmount());
    assert.ok(sounds.every(sound => sound.paused), "unmount stops every audio instance");
    URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke;
  });
  return {
    requests, sounds, revoked,
    async update(patch = {}) { props = { ...props, ...patch }; await act(async () => root.update(React.createElement(Probe, props))); },
    async play() { await act(async () => active.setPlaying(true)); },
    async pause() { await act(async () => active.setPlaying(false)); },
  };
}

test("Play requests the selected ElevenLabs voice; pause/resume retains position and speed changes do not regenerate", async t => {
  const h = await setup(t);
  assert.equal(h.requests.length, 0);
  await h.play();
  assert.deepEqual(h.requests[0].body, { text: "The caller requests a callback.", voiceId: "a" });
  assert.equal(h.requests[0].init.credentials, "include");
  const sound = h.sounds.at(-1);
  sound.currentTime = 2;
  await h.pause();
  assert.equal(sound.paused, true);
  await act(async () => active.setSpeed(1.5));
  await h.play();
  assert.equal(sound.currentTime, 2);
  assert.equal(sound.playbackRate, 1.5);
  assert.equal(h.requests.length, 1);
  await act(async () => sound.dispatchEvent(new Event("ended")));
  assert.equal(active.finished, 1);
  assert.equal(active.voice.complete, true);
});

test("speed selected before Play survives media load and the following clip", async t => {
  const h = await setup(t);
  await act(async () => active.setSpeed(1.5));
  await h.play();
  assert.equal(h.sounds.at(-1).playbackRate, 1.5);
  await h.update({ text: "The next spoken step.", segmentKey: 1 });
  assert.equal(h.sounds.at(-1).playbackRate, 1.5);
  assert.equal(h.sounds.at(-1).paused, false);
  await act(async () => active.voice.pause());
  const paused = h.sounds.at(-1);
  paused.dispatchEvent(new Event("ended"));
  assert.equal(active.finished, 0, "a late ended event cannot advance a stopped clip");
});

test("Play waits for the voice catalog instead of losing the user's start action", async t => {
  const h = await setup(t);
  globalThis.__narrationCatalog = {};
  await h.update();
  await h.play();
  assert.equal(h.requests.length, 0);
  assert.equal(active.voice.pending, true);
  assert.equal(active.playing, true);
  globalThis.__narrationCatalog = { data: { voices: [{ id: "b", name: "B" }] } };
  await h.update();
  assert.equal(h.requests[0].body.voiceId, "b");
  assert.equal(h.sounds.at(-1).paused, false);
});

test("successive steps with identical captions still get separate completed narration", async t => {
  const h = await setup(t);
  await h.play();
  const old = h.sounds.at(-1);
  await h.update({ segmentKey: 1 });
  assert.equal(old.paused, true);
  assert.equal(h.requests.length, 2);
  assert.ok(h.revoked.length > 0);
  assert.equal(active.voice.complete, false);
});

test("switching narrator pauses playback and the next Play uses the new voice", async t => {
  const h = await setup(t);
  await h.play();
  const old = h.sounds.at(-1);
  await act(async () => active.voice.setVoice("b"));
  assert.equal(active.playing, false);
  assert.equal(old.paused, true);
  await h.play();
  assert.equal(h.requests.at(-1).body.voiceId, "b");
});

test("a competing simulation, hidden tab, or navigation pauses playback", async t => {
  const h = await setup(t);
  for (const kind of ["claim", "hidden", "popstate", "pagehide"]) {
    document.hidden = false;
    await h.play();
    await act(async () => {
      if (kind === "claim") window.dispatchEvent(new CustomEvent("simulation-audio-claim", { detail: Symbol("other") }));
      else if (kind === "hidden") { document.hidden = true; document.dispatchEvent(new Event("visibilitychange")); }
      else window.dispatchEvent(new Event(kind));
    });
    assert.equal(active.playing, false, kind);
    assert.ok(h.sounds.every(sound => sound.paused), kind);
  }
});

test("a stale generation response cannot play after a step change", async t => {
  let resolveOld, signal;
  const h = await setup(t, { simulationSpeech(_body, init) {
    signal = init.signal;
    return new Promise(resolve => { resolveOld = resolve; });
  } });
  await h.play();
  await h.pause();
  await h.update({ text: "The caller changes their choice.", segmentKey: 2 });
  assert.equal(signal.aborted, true);
  await act(async () => resolveOld(new Blob(["old"], { type: "audio/mpeg" })));
  assert.ok(h.sounds.every(sound => sound.plays === 0));
});

test("provider failures pause and show an error rather than advancing without audio", async t => {
  const h = await setup(t, { async simulationSpeech() { throw { status: 503, data: { error: "Provider unavailable." } }; } });
  await h.play();
  assert.equal(active.playing, false);
  assert.match(active.voice.error, /Provider unavailable/);
  assert.equal(active.finished, 0);
});

test("an empty voice catalog produces a useful error rather than loading forever", async t => {
  const h = await setup(t);
  globalThis.__narrationCatalog = { data: { voices: [] } };
  await h.update();
  await h.play();
  assert.equal(active.playing, false);
  assert.match(active.voice.error, /No ElevenLabs voices/);
});

test("anonymous visual playback does not request paid audio; sign-out stops existing audio", async t => {
  const h = await setup(t);
  await h.play();
  const old = h.sounds.at(-1);
  globalThis.__narrationAuth = { isAuthenticated: false, user: null, login() {} };
  await h.update();
  assert.equal(old.paused, true);
  assert.equal(active.voice.enabled, false);
  await h.pause();
  await h.play();
  assert.equal(h.requests.length, 1);
});

test("reset at the same stage clears the playhead instead of resuming old audio", async t => {
  const h = await setup(t);
  await h.play();
  const old = h.sounds.at(-1);
  old.currentTime = 3;
  await h.pause();
  await act(async () => active.voice.reset());
  assert.equal(old.src, "");
  assert.equal(active.voice.complete, false);
  await h.play();
  assert.equal(h.requests.length, 2);
});
