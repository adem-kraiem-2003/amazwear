"""Build the homepage scroll film from the generated masters: one scene, or two joined by a dip to black.

Run from the storefront folder:
    python scripts/film/build_film.py --v1-wide V1_16x9.mp4 --v1-tall V1_9x16.mp4 \
        [--v2-wide V2_16x9.mp4 --v2-tall V2_9x16.mp4] [--grade red|bw|none]

Needs ffmpeg on PATH, numpy and Pillow. Writes public/media/film/<format>/f_###.webp and the
generated module components/film/film-frames.ts that the site reads.
"""

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUBLIC_DIR = ROOT / "public" / "media" / "film"
FRAMES_MODULE = ROOT / "components" / "film" / "film-frames.ts"

# The masters are already paced for the scroll (one master frame per image), so nothing is resampled here.
FPS = 24
DIP_SECONDS = 0.5


@dataclass(frozen=True)
class Cut:
    start: float
    end: float


@dataclass(frozen=True)
class Format:
    name: str
    width: int
    height: int
    quality: int
    v1: Cut
    v2: Cut


# The fine back print is heavy: these qualities keep its lines clean and the film under about 5 MB.
# Portrait frames weigh more per image, so the phone set is encoded a little lighter.
FORMATS = {
    "desktop": Format("desktop", 1280, 720, 44, v1=Cut(0.0, 5.0), v2=Cut(0.0, 3.75)),
    "mobile": Format("mobile", 720, 1280, 36, v1=Cut(0.0, 4.9167), v2=Cut(0.0, 3.5)),
}

RED_HUE = 352.0


def smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def red_weight(rgb: np.ndarray) -> np.ndarray:
    """1 on the saturated red of the hoodie sleeve, 0 on skin, lips and everything else."""
    high = rgb.max(axis=2)
    low = rgb.min(axis=2)
    chroma = high - low
    saturation = chroma / np.maximum(high, 1e-6)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    safe = np.maximum(chroma, 1e-6)
    hue = np.where(
        high == r,
        ((g - b) / safe) % 6.0,
        np.where(high == g, (b - r) / safe + 2.0, (r - g) / safe + 4.0),
    ) * 60.0
    distance = np.abs(hue - RED_HUE)
    distance = np.minimum(distance, 360.0 - distance)
    return (
        (1.0 - smoothstep(10.0, 22.0, distance))
        * smoothstep(0.42, 0.58, saturation)
        * smoothstep(0.10, 0.22, high)
    )


def grade(image: Image.Image, mode: str) -> Image.Image:
    if mode == "none":
        return image.convert("RGB")
    rgb = np.asarray(image.convert("RGB"), dtype=np.float32) / 255.0
    luma = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    gray = np.repeat(luma[..., None], 3, axis=2)
    keep = red_weight(rgb)[..., None] if mode == "red" else 0.0
    out = gray + (rgb - gray) * keep
    return Image.fromarray(np.clip(out * 255.0 + 0.5, 0, 255).astype(np.uint8), "RGB")


def scene(index: int, cut: Cut, label: str) -> str:
    return f"[{index}:v]trim=start={cut.start}:end={cut.end},setpts=PTS-STARTPTS,fps=24,settb=AVTB,format=yuv420p[{label}];"


def extract(fmt: Format, v1: Path, v2: Optional[Path], out_dir: Path) -> None:
    sources = [v1]
    graph = scene(0, fmt.v1, "a")
    last = "[a]"
    if v2:
        sources.append(v2)
        offset = fmt.v1.end - fmt.v1.start - DIP_SECONDS
        graph += scene(1, fmt.v2, "b") + f"[a][b]xfade=transition=fadeblack:duration={DIP_SECONDS}:offset={offset:.3f}[joined];"
        last = "[joined]"
    graph += f"{last}fps={FPS},scale={fmt.width}:{fmt.height}:flags=lanczos[out]"
    inputs = [part for source in sources for part in ("-i", str(source))]
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *inputs,
         "-filter_complex", graph, "-map", "[out]", str(out_dir / "raw_%03d.png")],
        check=True,
    )


def build_format(fmt: Format, v1: Path, v2: Optional[Path], mode: str, workdir: Path) -> dict:
    raw_dir = workdir / fmt.name
    raw_dir.mkdir()
    extract(fmt, v1, v2, raw_dir)
    raw_frames = sorted(raw_dir.glob("raw_*.png"))
    if not raw_frames:
        sys.exit(f"ffmpeg produced no frames for {fmt.name}")

    target = PUBLIC_DIR / fmt.name
    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)

    # Only the second hoodie carries red; on the first scene the mask could only catch skin.
    first_red = round((fmt.v1.end - fmt.v1.start - DIP_SECONDS / 2) * FPS) + 1 if v2 else len(raw_frames) + 1
    digest = hashlib.sha256()
    total = 0
    for index, raw in enumerate(raw_frames, start=1):
        path = target / f"f_{index:03d}.webp"
        with Image.open(raw) as image:
            frame_mode = "bw" if mode == "red" and index < first_red else mode
            grade(image, frame_mode).save(path, "WEBP", quality=fmt.quality, method=6)
        data = path.read_bytes()
        digest.update(data)
        total += len(data)

    print(f"{fmt.name}: {len(raw_frames)} frames, {total / 1_000_000:.2f} MB")
    return {
        "count": len(raw_frames),
        "width": fmt.width,
        "height": fmt.height,
        "bytes": total,
        "hash": digest.hexdigest()[:10],
    }


def write_module(results: dict) -> None:
    payload = {
        name: {key: value for key, value in info.items() if key != "hash"}
        for name, info in results.items()
    }
    version = hashlib.sha256("".join(info["hash"] for info in results.values()).encode()).hexdigest()[:10]
    FRAMES_MODULE.parent.mkdir(parents=True, exist_ok=True)
    FRAMES_MODULE.write_text(
        "// Generated by scripts/film/build_film.py; do not edit by hand.\n"
        f"export const FILM_FPS = {FPS};\n"
        f'export const FILM_VERSION = "{version}";\n'
        f"export const FILM_FRAMES = {json.dumps(payload, indent=2)} as const;\n",
        encoding="utf-8",
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--v1-wide", type=Path, required=True)
    parser.add_argument("--v1-tall", type=Path, required=True)
    parser.add_argument("--v2-wide", type=Path)
    parser.add_argument("--v2-tall", type=Path)
    parser.add_argument("--grade", choices=["red", "bw", "none"], default="red")
    args = parser.parse_args()

    if bool(args.v2_wide) != bool(args.v2_tall):
        sys.exit("Give both --v2-wide and --v2-tall, or neither")
    for source in filter(None, (args.v1_wide, args.v1_tall, args.v2_wide, args.v2_tall)):
        if not source.is_file():
            sys.exit(f"Missing video: {source}")

    with tempfile.TemporaryDirectory() as tmp:
        workdir = Path(tmp)
        results = {
            "desktop": build_format(FORMATS["desktop"], args.v1_wide, args.v2_wide, args.grade, workdir),
            "mobile": build_format(FORMATS["mobile"], args.v1_tall, args.v2_tall, args.grade, workdir),
        }
    write_module(results)
    print(f"Wrote {FRAMES_MODULE.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
