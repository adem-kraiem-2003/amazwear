import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";
import { loadTs } from "../scripts/load-ts.mjs";

const root = new URL("../", import.meta.url);
const { CAMPAIGNS, activeCampaign } = await loadTs(new URL("./index.ts", import.meta.url));
const { campaignMedia, campaignImage } = await loadTs(new URL("./assets.ts", import.meta.url));

const SOURCES = ["photograph", "film", "generated", "3d"];
const MOST_BYTES = { clip: 1_000_000, picture: 480_000 };
const fileOf = (url) => new URL(`public${url.split("?")[0]}`, root);

const lightOf = (channels) =>
  channels
    .map((value) => value / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
    .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
const channelsOf = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const SCREENS = { mobile: [390, 844], desktop: [1440, 900] };
// Shares of the screen covered by the words, measured on the page: [left, top, width, height].
const HERO_WORDS = [0.04, 0.44, 0.32, 0.5];
const COLOUR_NAMES = { mobile: [0.05, 0.673, 0.27, 0.31], desktop: [0.861, 0.636, 0.094, 0.293] };
const MOST_UNREADABLE = 0.06;

/** Share of the picture under the words that has not enough contrast with them: they are its negative. */
async function unreadable({ srcSet }, format, [left, top, width, height], position, least) {
  const [w, h] = SCREENS[format];
  const file = fileOf(srcSet.split(", ").at(-1).split(" ")[0]);
  const screen = await sharp(readFileSync(file)).resize(w, h, { fit: "cover", position }).removeAlpha().toBuffer();
  const area = { left: Math.round(left * w), top: Math.round(top * h), width: Math.round(width * w), height: Math.round(height * h) };
  const pixels = await sharp(screen).extract(area).toColourspace("srgb").raw().toBuffer();
  const count = pixels.length / 3;
  return Array.from({ length: count }, (_, i) => pixels.subarray(i * 3, i * 3 + 3)).filter((pixel) => contrast(lightOf([...pixel]), lightOf([...pixel].map((value) => 255 - value))) < least).length / count;
}

const urlsOf = ({ src, srcSet }) => [src, ...srcSet.split(", ").map((part) => part.split(" ")[0])];

for (const campaign of CAMPAIGNS) {
  const { id, hero, details, assets, palette } = campaign;
  const looks = hero.looks?.others ?? [];
  const closeUps = details ? [details.garment, ...details.garment.closeUps, details.last].filter(Boolean) : [];

  test(`${id}: every picture and clip it shows is in its folder, described and light enough`, () => {
    const pictures = [...looks.flatMap(({ pictures }) => Object.values(pictures)), ...closeUps.map(({ asset }) => asset)].map((name) => campaignImage(campaign, name));
    const media = Object.values(hero.media).map((name) => campaignMedia(campaign, name));
    for (const picture of [...pictures, ...media.map(({ still }) => still)]) {
      assert.ok(picture.alt.length > 15);
      for (const url of urlsOf(picture)) assert.ok(statSync(fileOf(url)).size < MOST_BYTES.picture, url);
    }
    for (const { src } of media.flatMap(({ sources }) => sources)) assert.ok(statSync(fileOf(src)).size < MOST_BYTES.clip, src);
  });

  test(`${id}: every asset of its manifest says where it comes from, and is used`, () => {
    const used = JSON.stringify([hero, details, Object.values(assets).map(({ still }) => still)]);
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
    assert.ok(contrast(lightOf(channelsOf(palette.ground)), lightOf(channelsOf(palette.ink))) >= 4.5);
  });

  test(`${id}: its words can be read on every look of its picture, on a computer`, async () => {
    const pictures = [campaignMedia(campaign, hero.media.desktop).still, ...looks.map(({ pictures }) => campaignImage(campaign, pictures.desktop))];
    for (const picture of pictures) {
      const share = await unreadable(picture, "desktop", HERO_WORDS, "top", 4.5);
      assert.ok(share <= MOST_UNREADABLE, `${picture.src}: ${Math.round(share * 100)} % of the picture under the words hides them`);
    }
  });

  test(`${id}: its colour names can be read on every look, on both screens`, async () => {
    for (const [format, area] of Object.entries(COLOUR_NAMES)) {
      const pictures = [campaignMedia(campaign, hero.media[format]).still, ...looks.map(({ pictures }) => campaignImage(campaign, pictures[format]))];
      for (const picture of looks.length ? pictures : []) {
        const share = await unreadable(picture, format, area, "top", 4.5);
        assert.ok(share <= MOST_UNREADABLE, `${picture.src}: ${Math.round(share * 100)} % of the picture under the names hides them`);
      }
    }
  });

  test(`${id}: its looks are framed like the first one, and each has its own name`, () => {
    for (const [format, name] of Object.entries(hero.media)) {
      const { width, height } = campaignMedia(campaign, name).still;
      for (const { label, pictures } of looks) {
        const picture = campaignImage(campaign, pictures[format]);
        assert.ok(Math.abs(picture.width / picture.height - width / height) < 0.01, `${label}, ${format}`);
      }
    }
    const labels = [hero.looks?.first, ...looks.map(({ label }) => label)];
    assert.equal(new Set(labels).size, labels.length);
  });

  test(`${id}: its close-ups are real photographs`, () => {
    for (const { asset } of closeUps) assert.equal(assets[asset].source, "photograph", asset);
  });

  test(`${id}: every detail the camera goes to is on the garment`, () => {
    for (const { line, place } of details?.garment.stops ?? []) {
      for (const [middle, size] of [[place.x, place.width], [place.y, place.height]]) {
        assert.ok(size > 0 && middle - size / 2 >= 0 && middle + size / 2 <= 1, line);
      }
    }
  });

  test(`${id}: its links lead inside the shop`, () => {
    for (const link of [hero.link, hero.film, details?.garment.link, details?.last?.link].filter(Boolean)) assert.match(link.href, /^\/(|home|product\/[a-z0-9-]+|collection(\?category=[a-z0-9-]+)?)$/);
  });
}

test("the top of a campaign is a clip or a picture alone", () => {
  const [campaign] = CAMPAIGNS;
  const [clip] = Object.keys(campaign.assets).filter((name) => campaign.assets[name].kind === "video");
  const picture = campaign.assets[clip].still;
  assert.ok(campaignMedia(campaign, clip).sources.length > 0);
  assert.deepEqual(campaignMedia(campaign, picture), { sources: [], still: campaignImage(campaign, picture) });
  assert.throws(() => campaignMedia(campaign, "typo"), /no asset called "typo"/);
});

test("a campaign can be chosen by name, or none at all, and a wrong name stops the build", () => {
  assert.equal(activeCampaign("none"), null);
  assert.equal(activeCampaign(CAMPAIGNS[0].id), CAMPAIGNS[0]);
  assert.throws(() => activeCampaign("typo"), /Unknown campaign/);
});
