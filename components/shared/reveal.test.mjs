import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { revealInView, keepShown, revealStyle } = await loadTs(new URL("./reveal.ts", import.meta.url));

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
      Object.assign(seen, { options, report: (...views) => callback(views.map((isIntersecting) => ({ isIntersecting }))) });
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

test("shows a waiting card the first time it comes into view, and never hides it again", () => {
  const observer = fakeObserver();
  const card = fakeElement({ reveal: "wait" });
  revealInView(card);
  assert.equal(observer.element, card);
  assert.deepEqual(observer.options, { rootMargin: "-60px" });

  observer.report(false);
  assert.deepEqual(card.dataset, { reveal: "wait" });
  assert.equal(observer.disconnected, 0);

  observer.report(true);
  assert.deepEqual(card.dataset, {});
  assert.equal(observer.disconnected, 1);
});

test("shows a card that crossed the edge between two reports", () => {
  const observer = fakeObserver();
  const card = fakeElement({ reveal: "wait" });
  revealInView(card);
  observer.report(false, true);
  assert.deepEqual(card.dataset, {});
});

test("stops watching when the card is removed", () => {
  const observer = fakeObserver();
  revealInView(fakeElement({ reveal: "wait" }))();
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
