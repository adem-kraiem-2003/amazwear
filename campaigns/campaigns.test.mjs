import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { loadTs } from "../scripts/load-ts.mjs";

const root = new URL("../", import.meta.url);
const { CAMPAIGNS, activeCampaign } = await loadTs(new URL("./index.ts", import.meta.url));
const { campaignClip, campaignImage } = await loadTs(new URL("./assets.ts", import.meta.url));

const SOURCES = ["photograph", "film", "generated", "3d"];
const MOST_BYTES = { clip: 1_000_000, picture: 480_000 };
const fileOf = (url) => new URL(`public${url.split("?")[0]}`, root);
const urlsOf = ({ src, srcSet }) => [src, ...srcSet.split(", ").map((part) => part.split(" ")[0])];

for (const campaign of CAMPAIGNS) {
  const { id, hero, sequence, closing, assets, palette } = campaign;

  test(`${id}: every picture and clip it shows is in its folder, described and light enough`, () => {
    const pictures = [...(sequence?.steps.map(({ asset }) => asset) ?? []), ...(closing ? [closing.asset] : [])].map((name) => campaignImage(campaign, name));
    const clips = Object.values(hero.media).map((name) => campaignClip(campaign, name));
    for (const picture of [...pictures, ...clips.map(({ still }) => still)]) {
      assert.ok(picture.alt.length > 15);
      for (const url of urlsOf(picture)) assert.ok(statSync(fileOf(url)).size < MOST_BYTES.picture, url);
    }
    for (const { src } of clips.flatMap(({ sources }) => sources)) assert.ok(statSync(fileOf(src)).size < MOST_BYTES.clip, src);
  });

  test(`${id}: every asset of its manifest says where it comes from, and is used`, () => {
    const used = JSON.stringify([hero, sequence, closing, Object.values(assets).map(({ still }) => still)]);
    for (const [name, asset] of Object.entries(assets)) {
      assert.ok(SOURCES.includes(asset.source), name);
      assert.ok(asset.version >= 1 && asset.width > 0 && asset.height > 0, name);
      assert.ok(used.includes(`"${name}"`), `${name} is not used`);
    }
  });

  test(`${id}: its brief fills every prompt`, () => {
    const brief = JSON.parse(readFileSync(new URL(`campaigns/${id}/brief.json`, root), "utf8"));
    const folder = new URL("campaigns/prompts/", root);
    const prompts = readdirSync(folder).filter((file) => !file.startsWith("_"));
    assert.equal(prompts.length, 8);
    for (const file of prompts) {
      const variables = readFileSync(new URL(file, folder), "utf8").match(/\{[A-Z_]+\}/g) ?? [];
      assert.ok(variables.length > 0, file);
      for (const variable of variables) assert.ok(brief[variable.slice(1, -1)], `${variable} of ${file}`);
    }
  });

  test(`${id}: its words can be read on its background`, () => {
    const light = (hex) =>
      [1, 3, 5]
        .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
        .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
        .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
    const [low, high] = [light(palette.ground), light(palette.ink)].sort((a, b) => a - b);
    assert.ok((high + 0.05) / (low + 0.05) >= 4.5);
  });

  test(`${id}: its links lead inside the shop`, () => {
    for (const link of [hero.link, hero.film, sequence?.link].filter(Boolean)) assert.match(link.href, /^\/(product\/[a-z0-9-]+|collection(\?category=[a-z0-9-]+)?|film)$/);
  });
}

test("a campaign can be chosen by name, or none at all, and a wrong name stops the build", () => {
  assert.equal(activeCampaign("none"), null);
  assert.equal(activeCampaign(CAMPAIGNS[0].id), CAMPAIGNS[0]);
  assert.throws(() => activeCampaign("typo"), /Unknown campaign/);
});
