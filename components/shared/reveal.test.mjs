import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { nextRevealState, watchReveal, keepShown, revealStyle } = await loadTs(new URL("./reveal.ts", import.meta.url));

function fakeElement({ reveal, running = 0 } = {}) {
  const listeners = new Set();
  return {
    dataset: reveal ? { reveal } : {},
    listeners,
    getAnimations: () => Array(running).fill({}),
    addEventListener: (type, listener) => type === "animationend" && listeners.add(listener),
    removeEventListener: (type, listener) => listeners.delete(listener),
    end(target = this) {
      listeners.forEach((listener) => listener({ target }));
    },
  };
}

function fakeObserver() {
  const seen = { disconnected: 0 };
  globalThis.IntersectionObserver = class {
    constructor(callback, options) {
      Object.assign(seen, { options, report: (isIntersecting) => callback([{ isIntersecting }]) });
    }
    observe(element) {
      seen.element = element;
    }
    disconnect() {
      seen.disconnected++;
    }
  };
  return seen;
}

test("a card that has never been in view keeps waiting, without an exit animation", () => {
  assert.equal(nextRevealState("wait", false), "wait");
});

test("a card that comes into view loses its hidden state", () => {
  for (const state of ["wait", "away", undefined]) assert.equal(nextRevealState(state, true), undefined);
});

test("a card that leaves the view goes away", () => {
  assert.equal(nextRevealState(undefined, false), "away");
  assert.equal(nextRevealState("away", false), "away");
});

test("shows, hides and replays a card as it enters and leaves the view", () => {
  const observer = fakeObserver();
  const card = fakeElement({ reveal: "wait" });
  watchReveal(card, false);
  assert.deepEqual(observer.options, { rootMargin: "-60px" });

  observer.report(true);
  assert.deepEqual(card.dataset, {});
  card.dataset.shown = "";
  observer.report(false);
  assert.deepEqual(card.dataset, { reveal: "away" });
  card.dataset.shown = "";
  observer.report(true);
  assert.deepEqual(card.dataset, {});
  assert.equal(observer.disconnected, 0);
});

test("leaves a card alone when a report does not change its state", () => {
  const observer = fakeObserver();
  const card = fakeElement();
  card.dataset.shown = "";
  watchReveal(card, false);
  observer.report(true);
  assert.deepEqual(card.dataset, { shown: "" });
});

test("stops watching after the first entrance when it plays only once", () => {
  const observer = fakeObserver();
  watchReveal(fakeElement({ reveal: "wait" }), true);
  observer.report(false);
  assert.equal(observer.disconnected, 0);
  observer.report(true);
  assert.equal(observer.disconnected, 1);
});

test("stops watching when the card is removed", () => {
  const observer = fakeObserver();
  watchReveal(fakeElement(), false)();
  assert.equal(observer.disconnected, 1);
});

test("remembers an entrance that was over before JavaScript started", () => {
  const card = fakeElement();
  keepShown(card);
  assert.deepEqual(card.dataset, { shown: "" });
});

test("remembers an entrance when its own animation ends, not a child's", () => {
  const card = fakeElement({ running: 1 });
  const stop = keepShown(card);
  card.end({});
  assert.deepEqual(card.dataset, {});
  card.end();
  assert.deepEqual(card.dataset, { shown: "" });
  stop();
  assert.equal(card.listeners.size, 0);
});

test("does not mark a card that is still hidden", () => {
  const card = fakeElement({ reveal: "wait" });
  keepShown(card);
  assert.deepEqual(card.dataset, { reveal: "wait" });
});

test("passes only the values that differ from the stylesheet", () => {
  assert.deepEqual(revealStyle(0.08), { "--reveal-delay": "0.08s" });
  assert.deepEqual(revealStyle(0, { shift: 14, duration: 0.45 }), { "--reveal-delay": "0s", "--reveal-shift": "14px", "--reveal-duration": "0.45s" });
});
