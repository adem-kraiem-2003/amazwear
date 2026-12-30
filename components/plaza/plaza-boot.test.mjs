import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { loadTs } from "../../scripts/load-ts.mjs";

const { PLAZA_BOOT_SCRIPT } = await loadTs(new URL("./plaza-boot.ts", import.meta.url));

function boot({ utcHour = 11, search = "", reduced = false, connection, matchMedia = () => ({ matches: reduced }) } = {}) {
  const attributes = {};
  vm.runInNewContext(PLAZA_BOOT_SCRIPT, {
    window: { location: { search }, navigator: { connection }, matchMedia },
    document: { documentElement: { setAttribute: (name, value) => (attributes[name] = value) } },
    Date: class {
      getUTCHours() {
        return utcHour;
      }
    },
  });
  return [attributes["data-plaza"], attributes["data-sky"]];
}

test("day and night follow the hour of Tunisia", () => {
  assert.deepEqual([4, 5, 16, 17, 23].map((utcHour) => boot({ utcHour })[1]), ["night", "day", "day", "night", "night"]);
});

test("the plaza is still under reduced motion, data saving and a 2G connection", () => {
  assert.equal(boot()[0], "live");
  assert.equal(boot({ reduced: true })[0], "still");
  assert.equal(boot({ connection: { saveData: true } })[0], "still");
  assert.equal(boot({ connection: { effectiveType: "slow-2g" } })[0], "still");
  assert.equal(boot({ connection: { effectiveType: "4g" } })[0], "live");
});

test("the address can ask for a mode and for an hour", () => {
  assert.deepEqual(boot({ search: "?plaza=live&hour=21", reduced: true }), ["live", "night"]);
  assert.deepEqual(boot({ search: "?hour=9.5&plaza=still", utcHour: 22 }), ["still", "day"]);
  assert.equal(boot({ search: "?hour=99" })[1], "day");
});

test("a browser without media queries still gets a page", () => {
  assert.deepEqual(boot({ matchMedia: null }), ["still", "day"]);
});
