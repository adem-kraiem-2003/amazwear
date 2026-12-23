import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "../../scripts/load-ts.mjs";

const { FrameStore } = await loadTs(new URL("./frame-store.ts", import.meta.url));

const settle = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));
const frameUrls = (count) => Array.from({ length: count }, (_, index) => `frame/${index}`);
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, offset) => from + offset);

function installNetwork({ failing = new Set(), stalling = new Set(), stallOnce = new Set() } = {}) {
  const requested = [];
  globalThis.fetch = (url, { signal }) => {
    const index = Number(url.split("/").pop());
    requested.push(index);
    const stall = stalling.has(index) || stallOnce.delete(index);
    return new Promise((resolve, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      if (stall) return;
      if (failing.has(index)) resolve({ ok: false, status: 500 });
      else resolve({ ok: true, blob: async () => ({ index }) });
    });
  };
  return requested;
}

function installDecoder({ manual = false } = {}) {
  const created = [];
  const pending = [];
  let running = 0;
  let peak = 0;
  globalThis.createImageBitmap = (blob) => {
    running += 1;
    peak = Math.max(peak, running);
    const bitmap = { index: blob.index, closed: false, close() { this.closed = true; } };
    created.push(bitmap);
    const finish = () => {
      running -= 1;
      return bitmap;
    };
    if (!manual) return Promise.resolve().then(finish);
    return new Promise((resolve) => pending.push(() => resolve(finish())));
  };
  return {
    created,
    peak: () => peak,
    async finishOne() {
      pending.shift()();
      await settle();
    },
    async drain() {
      while (pending.length) {
        pending.shift()();
        await settle();
      }
    },
  };
}

const decodedIndices = (store, count) => range(0, count - 1).filter((index) => store.bitmap(index));

test("downloads the opening frames and a sparse pass first, the rest only after loadAll", async () => {
  const requested = installNetwork();
  installDecoder();
  const store = new FrameStore(frameUrls(40), () => {}, () => {});
  store.start();
  await settle(10);
  assert.deepEqual([...requested].sort((a, b) => a - b), [...range(0, 15), 20, 30, 39]);
  store.loadAll();
  await settle(10);
  assert.equal(new Set(requested).size, 40);
  store.dispose();
});

test("keeps only the frames around the target decoded, four decodes at a time at most", async () => {
  installNetwork();
  const decoder = installDecoder({ manual: true });
  const store = new FrameStore(frameUrls(40), () => {}, () => {});
  store.start();
  store.loadAll();
  await settle(10);
  await decoder.drain();
  assert.deepEqual(decodedIndices(store, 40), range(0, 9));

  const opening = decoder.created.filter((bitmap) => bitmap.index <= 9);
  store.setCenter(20);
  await decoder.drain();
  assert.deepEqual(decodedIndices(store, 40), range(17, 29));
  assert.ok(opening.every((bitmap) => bitmap.closed));
  assert.ok(decoder.peak() <= 4);

  store.dispose();
  assert.ok(decoder.created.every((bitmap) => bitmap.closed));
});

test("during a fling the next decode aims where the film will be, not where it is", async () => {
  installNetwork();
  const decoder = installDecoder({ manual: true });
  const store = new FrameStore(frameUrls(80), () => {}, () => {});
  store.start();
  store.loadAll();
  await settle(10);
  await decoder.drain();
  store.setCenter(30);
  store.setCenter(34);
  const before = decoder.created.length;
  await decoder.finishOne();
  assert.equal(decoder.created[before].index, 38);
  await decoder.drain();
  assert.deepEqual(decodedIndices(store, 80), range(31, 43));
  store.dispose();
});

test("going back decodes the frames before the target first", async () => {
  installNetwork();
  const decoder = installDecoder({ manual: true });
  const store = new FrameStore(frameUrls(60), () => {}, () => {});
  store.start();
  store.loadAll();
  await settle();
  store.setCenter(40);
  await decoder.drain();
  store.setCenter(30);
  await decoder.drain();
  assert.deepEqual(decodedIndices(store, 60), range(21, 33));
  store.dispose();
});

test("frames that left the window before their turn are never decoded", async () => {
  installNetwork();
  const decoder = installDecoder({ manual: true });
  const store = new FrameStore(frameUrls(40), () => {}, () => {});
  store.start();
  store.loadAll();
  await settle(10);
  store.setCenter(30);
  await decoder.drain();
  const started = new Set(decoder.created.map((bitmap) => bitmap.index));
  assert.ok(range(4, 9).every((index) => !started.has(index)));
  assert.deepEqual(decodedIndices(store, 40), range(27, 39));
  store.dispose();
});

test("off screen the decoded frames are released, and they come back when visible", async () => {
  installNetwork();
  installDecoder();
  const store = new FrameStore(frameUrls(20), () => {}, () => {});
  store.start();
  await settle(10);
  assert.ok(store.bitmap(0));
  store.setActive(false);
  assert.equal(store.bitmap(0), undefined);
  store.setActive(true);
  await settle(10);
  assert.ok(store.bitmap(0));
  store.dispose();
});

test("a stalled request is cut by its timeout and retried", async () => {
  const requested = installNetwork({ stallOnce: new Set([0]) });
  installDecoder();
  let fatal = 0;
  const store = new FrameStore(frameUrls(20), () => {}, () => (fatal += 1), { fetchTimeoutMs: 10, retryDelayMs: 1 });
  store.start();
  await settle(80);
  assert.equal(requested.filter((index) => index === 0).length, 2);
  assert.ok(store.bitmap(0));
  assert.equal(fatal, 0);
  store.dispose();
});

test("an opening frame that keeps failing hands over to the still", async () => {
  installNetwork({ failing: new Set([0]) });
  installDecoder();
  let fatal = 0;
  const store = new FrameStore(frameUrls(20), () => {}, () => (fatal += 1), { retryDelayMs: 1 });
  store.start();
  await settle(40);
  assert.ok(fatal >= 1);
  store.dispose();
});

test("a later frame failing does not stop the film", async () => {
  installNetwork({ failing: new Set([12]) });
  installDecoder();
  let fatal = 0;
  const store = new FrameStore(frameUrls(20), () => {}, () => (fatal += 1), { retryDelayMs: 1 });
  store.start();
  await settle(40);
  assert.equal(fatal, 0);
  store.dispose();
});

test("falls back to the still when nothing arrives before the deadline", async () => {
  installNetwork({ stalling: new Set(range(0, 19)) });
  installDecoder();
  let fatal = 0;
  const store = new FrameStore(frameUrls(20), () => {}, () => (fatal += 1), { firstFrameDeadlineMs: 20 });
  store.start();
  await settle(60);
  assert.ok(fatal >= 1);
  store.dispose();
});

test("nothing is reported once the store is disposed", async () => {
  installNetwork({ stalling: new Set(range(0, 19)) });
  installDecoder();
  let fatal = 0;
  let changes = 0;
  const store = new FrameStore(frameUrls(20), () => (changes += 1), () => (fatal += 1), {
    firstFrameDeadlineMs: 20,
    retryDelayMs: 1,
  });
  store.start();
  store.dispose();
  await settle(60);
  assert.equal(fatal, 0);
  assert.equal(changes, 0);
});
