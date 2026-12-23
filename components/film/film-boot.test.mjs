import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { loadTs } from "../../scripts/load-ts.mjs";

const { FILM_BOOT_SCRIPT } = await loadTs(new URL("./film-boot.ts", import.meta.url));

function runBootScript({ search = "", reducedMotion = false, connection, hasMatchMedia = true } = {}) {
  const attributes = {};
  const window = {
    location: { search },
    navigator: connection ? { connection } : {},
    ...(hasMatchMedia ? { matchMedia: () => ({ matches: reducedMotion }) } : {}),
  };
  const document = {
    documentElement: {
      setAttribute: (name, value) => {
        attributes[name] = value;
      },
    },
  };
  vm.runInNewContext(FILM_BOOT_SCRIPT, { window, document });
  return attributes["data-film"];
}

test("plays the scroll film by default, every visit", () => {
  assert.equal(runBootScript(), "scrub");
});

test("shows the still under reduced motion", () => {
  assert.equal(runBootScript({ reducedMotion: true }), "static");
});

test("shows the still when the visitor saves data or is on 2G", () => {
  assert.equal(runBootScript({ connection: { saveData: true, effectiveType: "4g" } }), "static");
  assert.equal(runBootScript({ connection: { effectiveType: "2g" } }), "static");
  assert.equal(runBootScript({ connection: { effectiveType: "slow-2g" } }), "static");
  assert.equal(runBootScript({ connection: { effectiveType: "3g" } }), "scrub");
});

test("?film=1 forces the film, even under reduced motion", () => {
  assert.equal(runBootScript({ reducedMotion: true, search: "?a=2&film=1" }), "scrub");
  assert.equal(runBootScript({ reducedMotion: true, search: "?film=10" }), "static");
});

test("a missing matchMedia still gives the film", () => {
  assert.equal(runBootScript({ hasMatchMedia: false }), "scrub");
});
