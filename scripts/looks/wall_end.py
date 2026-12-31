"""Makes the light file of the page from the render of the end of the wall.

python scripts/looks/wall_end.py renders/wall-end.png public/media/plaza/wall-end.webp
"""
import sys

import numpy as np
from PIL import Image

SIZE = (144, 900)
FADE = 60
SOFT = np.hanning(33) / np.hanning(33).sum()


def main(render, page_file):
    picture = np.asarray(Image.open(render).convert("RGBA"), np.float32).copy()
    height, width = picture.shape[:2]
    face = int(np.flatnonzero(picture[height // 2, :, 3] > 250)[0])
    # The shadow is the same all along the wall: one clean profile, without the grain of the render that shows as bands.
    middle = picture[height // 8 : -height // 8, :face, 3]
    row = np.convolve(np.pad(np.median(middle, axis=0), len(SOFT) // 2, "edge"), SOFT, "valid")
    profile = np.minimum.accumulate(row[::-1])[::-1] * np.clip(np.arange(face) / FADE, 0, 1)
    picture[:, :face] = np.dstack([np.zeros((height, face, 3)), np.repeat(profile[None], height, 0)])
    result = Image.fromarray(picture.round().astype(np.uint8)).resize(SIZE, Image.LANCZOS)
    result.save(page_file, quality=62, alpha_quality=100, method=6)


main(*sys.argv[1:3])
