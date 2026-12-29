import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const sources = ["app/", "components/"].flatMap((folder) =>
  readdirSync(new URL(folder, root), { recursive: true })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => folder + file.replaceAll("\\", "/")),
);
const read = (file) => readFileSync(new URL(file, root), "utf8");

test("every icon name used in the code has a drawing", () => {
  const map = read("components/shared/PhosphorIcon.tsx").split("const iconMap")[1].split("};")[0];
  const known = new Set([...map.matchAll(/^\s*(\w+):/gm)].map((match) => match[1]));
  const used = sources.flatMap((file) => [...read(file).matchAll(/\bicon(?:=|: )"(\w+)"/g)].map((match) => `${match[1]} (${file})`));
  assert.ok(used.length > 10);
  assert.deepEqual(used.filter((use) => !known.has(use.split(" ")[0])), []);
});

test("only the film and the confirmation page load the animation library", () => {
  const allowed = /^components\/(film|success)\/|^components\/shared\/MotionFeatures\.tsx$/;
  const users = sources.filter((file) => /from "framer-motion/.test(read(file)));
  assert.deepEqual(users.filter((file) => !allowed.test(file)), []);
});
