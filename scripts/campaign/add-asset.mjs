// Turns a picture or a clip into the files of a campaign and writes it in the campaign's manifest.
// node scripts/campaign/add-asset.mjs <campaign> <name> <file> --source photograph|film|generated|3d --alt "..." [--start 0] [--seconds 4.95]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";

const WIDTHS = [480, 828, 1200, 1600];
const IMAGE_QUALITY = 74;
const VIDEO_WIDTH = { tall: 720, wide: 1600 };
// Longer, a clip that starts by itself needs a pause button.
const MAX_SECONDS = 4.95;
const VIDEO_FILES = [".mp4", ".mov", ".webm", ".mkv"];
const SOURCES = ["photograph", "film", "generated", "3d"];

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { source: { type: "string" }, alt: { type: "string" }, seconds: { type: "string" }, start: { type: "string" } },
});
const [campaign, name, file] = positionals;

if (!campaign || !name || !file || !existsSync(file)) throw new Error("Give a campaign, a name and an existing file.");
if (!/^[a-z0-9-]+$/.test(name)) throw new Error("A name is made of small letters, digits and hyphens.");
if (!SOURCES.includes(options.source)) throw new Error(`--source is one of: ${SOURCES.join(", ")}.`);
if (!options.alt?.trim()) throw new Error("--alt describes the picture for someone who can't see it.");

const manifestFile = `campaigns/${campaign}/assets.json`;
const folder = `public/media/campaigns/${campaign}`;
mkdirSync(folder, { recursive: true });
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : {};
const versionOf = (key) => (manifest[key]?.version ?? 0) + 1;

async function addImage(key, input, alt) {
  const { width, height } = await sharp(input).rotate().metadata().then((size) => size.autoOrient ?? size);
  const widths = [...new Set([...WIDTHS.filter((candidate) => candidate < width), Math.min(width, WIDTHS.at(-1))])];
  await Promise.all(
    widths.map((target) => sharp(input).rotate().resize(target).webp({ quality: IMAGE_QUALITY }).toFile(`${folder}/${key}-${target}.webp`)),
  );
  return { [key]: { kind: "image", alt, source: options.source, version: versionOf(key), width, height, widths } };
}

async function addVideo() {
  const seconds = Math.min(Number(options.seconds ?? MAX_SECONDS), MAX_SECONDS);
  const still = `${name}-still`;
  const lastFrame = `${folder}/${still}.png`;
  const ffmpeg = (...args) => execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", options.start ?? "0", "-t", String(seconds), "-i", file, "-an", ...args]);
  const size = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file]);
  const [sourceWidth, sourceHeight] = String(size).trim().split(",").map(Number);
  const width = Math.min(sourceWidth, sourceHeight > sourceWidth ? VIDEO_WIDTH.tall : VIDEO_WIDTH.wide);
  const height = Math.round((sourceHeight * width) / sourceWidth / 2) * 2;
  const scale = ["-vf", `scale=${width}:${height}:flags=lanczos,format=yuv420p`];
  ffmpeg(...scale, "-c:v", "libx264", "-preset", "veryslow", "-crf", "25", "-movflags", "+faststart", `${folder}/${name}.mp4`);
  ffmpeg(...scale, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-row-mt", "1", "-cpu-used", "2", `${folder}/${name}.webm`);
  const [webm, mp4] = ["webm", "mp4"].map((format) => statSync(`${folder}/${name}.${format}`).size);
  if (webm >= mp4) unlinkSync(`${folder}/${name}.webm`);
  const formats = webm < mp4 ? ["webm", "mp4"] : ["mp4"];
  // The clip stops on its last picture: the still is that one, so nothing moves when it takes over.
  ffmpeg("-vf", "reverse", "-frames:v", "1", lastFrame);
  const image = await addImage(still, readFileSync(lastFrame), options.alt);
  unlinkSync(lastFrame);
  return { ...image, [name]: { kind: "video", alt: options.alt, source: options.source, version: versionOf(name), width, height, formats, still } };
}

const added = VIDEO_FILES.includes(extname(file).toLowerCase()) ? await addVideo() : await addImage(name, file, options.alt);
writeFileSync(manifestFile, `${JSON.stringify({ ...manifest, ...added }, null, 2)}\n`);
console.log(`${Object.keys(added).join(", ")} written in ${manifestFile}`);
