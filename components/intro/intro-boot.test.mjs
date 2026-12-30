import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { loadTs } from "../../scripts/load-ts.mjs";

const { INTRO_BOOT_SCRIPT, INTRO_SEEN_KEY } = await loadTs(new URL("./intro-boot.ts", import.meta.url));

function runBootScript({
  pathname = "/film",
  search = "",
  visibility = "visible",
  reducedMotion = false,
  storage = "working",
  seen = false,
  hasMatchMedia = true,
} = {}) {
  const attributes = {};
  const store = new Map(seen ? [[INTRO_SEEN_KEY, "1"]] : []);
  const blocked = () => {
    throw new Error("storage blocked");
  };
  const sessionStorage =
    storage === "blocked"
      ? { getItem: blocked, setItem: blocked }
      : { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
  const window = {
    location: { pathname, search },
    sessionStorage,
    ...(hasMatchMedia ? { matchMedia: () => ({ matches: reducedMotion }) } : {}),
  };
  const document = {
    visibilityState: visibility,
    documentElement: {
      setAttribute: (name, value) => {
        attributes[name] = value;
      },
    },
  };
  vm.runInNewContext(INTRO_BOOT_SCRIPT, { window, document });
  return { decision: attributes["data-intro"], store };
}

test("plays on the first visit to the homepage and remembers it", () => {
  const { decision, store } = runBootScript();
  assert.equal(decision, "play");
  assert.equal(store.get(INTRO_SEEN_KEY), "1");
});

test("skips on later visits in the same session", () => {
  assert.equal(runBootScript({ seen: true }).decision, "skip");
});

test("does not play on the collection, only before the film", () => {
  const { decision, store } = runBootScript({ pathname: "/collection" });
  assert.equal(decision, "skip");
  assert.equal(store.size, 0);
});

test("skips on other routes without touching storage", () => {
  const { decision, store } = runBootScript({ pathname: "/product/air" });
  assert.equal(decision, "skip");
  assert.equal(store.size, 0);
});

test("skips under reduced motion without touching storage", () => {
  const { decision, store } = runBootScript({ reducedMotion: true });
  assert.equal(decision, "skip");
  assert.equal(store.size, 0);
});

test("a hidden or prerendered load skips without consuming the one-time flag", () => {
  const { decision, store } = runBootScript({ visibility: "hidden" });
  assert.equal(decision, "skip");
  assert.equal(store.size, 0);
});

test("?intro=1 replays the intro even when already seen", () => {
  assert.equal(runBootScript({ seen: true, search: "?intro=1" }).decision, "play");
  assert.equal(runBootScript({ seen: true, search: "?a=1&intro=1" }).decision, "play");
});

test("?intro=10 is not a replay request", () => {
  assert.equal(runBootScript({ seen: true, search: "?intro=10" }).decision, "skip");
});

test("never plays when storage is blocked, unless forced", () => {
  assert.equal(runBootScript({ storage: "blocked" }).decision, "skip");
  assert.equal(runBootScript({ storage: "blocked", search: "?intro=1" }).decision, "play");
});

test("skips instead of throwing when matchMedia is unavailable", () => {
  assert.equal(runBootScript({ hasMatchMedia: false }).decision, "skip");
});
