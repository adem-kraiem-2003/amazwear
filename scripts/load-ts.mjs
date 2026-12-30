import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const RELATIVE_IMPORT = /(\bfrom\s*["'])(\.{1,2}\/[^"']+)(["'])/g;

function toDataUrl(code) {
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}

// Relative imports are inlined recursively; "@/..." aliases are not supported, keep tested modules on relative paths.
function transpile(path) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return outputText.replace(RELATIVE_IMPORT, (_match, head, specifier, tail) => {
    if (specifier.endsWith(".json")) return `${head}${toDataUrl(`export default ${readFileSync(resolve(dirname(path), specifier), "utf8")}`)}${tail}`;
    const file = resolve(dirname(path), specifier.endsWith(".ts") ? specifier : `${specifier}.ts`);
    return `${head}${toDataUrl(transpile(file))}${tail}`;
  });
}

// Node 20 cannot import .ts files; transpile with the TypeScript package already in devDependencies.
export async function loadTs(path) {
  const file = path instanceof URL ? fileURLToPath(path) : path;
  return import(toDataUrl(transpile(file)));
}
