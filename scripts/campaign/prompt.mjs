// Fills a prompt with a campaign's brief, after the rules that belong to the brand, ready to paste in a generator.
// node scripts/campaign/prompt.mjs <campaign> <prompt> [FORMAT=9:16 ...]
import { readFileSync, readdirSync } from "node:fs";

const PROMPTS = "campaigns/prompts";
const [campaign, name, ...overrides] = process.argv.slice(2);
const names = readdirSync(PROMPTS).filter((file) => !file.startsWith("_")).map((file) => file.replace(/\.md$/, ""));

if (!campaign || !names.includes(name)) {
  console.error(`Give a campaign and one of these prompts: ${names.join(", ")}`);
  process.exit(1);
}

const brief = {
  ...JSON.parse(readFileSync(`campaigns/${campaign}/brief.json`, "utf8")),
  ...Object.fromEntries(overrides.map((pair) => [pair.slice(0, pair.indexOf("=")), pair.slice(pair.indexOf("=") + 1)])),
};

const text = readFileSync(`${PROMPTS}/${name}.md`, "utf8").replace(/\{([A-Z_]+)\}/g, (_match, variable) => {
  if (!brief[variable]) throw new Error(`${variable} is missing in campaigns/${campaign}/brief.json`);
  return brief[variable];
});
console.log(`${text.trim()}\n\n${readFileSync(`${PROMPTS}/_brand.md`, "utf8").trim()}`);
