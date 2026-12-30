import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const FOLDERS = ["app", "components", "lib", "stores", "brand", "campaigns"];

const sources = FOLDERS.flatMap((folder) => readdirSync(join(root, folder), { recursive: true }).map((file) => join(folder, String(file))))
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => ({ file, code: readFileSync(join(root, file), "utf8") }));
const isClient = ({ code }) => /^\s*["']use client["']/.test(code);

test("no shared file reads a constant from a client file: on the server it would not be its value", () => {
  const constants = sources.filter(isClient).flatMap(({ code }) => [...code.matchAll(/export const ([A-Z][A-Z_]+)\b/g)].map(([, name]) => name));
  const mistakes = sources
    .filter((source) => !isClient(source))
    .flatMap(({ file, code }) => constants.filter((name) => new RegExp(`import[^;]*\\b${name}\\b[^;]*from`).test(code)).map((name) => `${file}: ${name}`));
  assert.deepEqual(mistakes, []);
});
