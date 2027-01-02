"""Stands a cut-out person in the studio of build_set.py, at the exact place the campaign's clip ends on.

python scripts/looks/compose.py <person.png> <set.png> <mobile|desktop> <look.png>
"""
import sys

import numpy as np
from PIL import Image

# The same places as in build_set.py: head, feet and middle of the person, in pixels.
PLACES = {"mobile": (148, 1870, 590), "desktop": (192, 1025, 952)}
GRAIN = 1.1


def main(person_file, set_file, format_name, out_file):
    person, studio = Image.open(person_file).convert("RGBA"), Image.open(set_file).convert("RGB")
    head, feet, middle = PLACES[format_name]
    left, top, right, bottom = person.getchannel("A").point(lambda a: 255 * (a > 127)).getbbox()
    scale = (feet - head) / (bottom - top)
    # Premultiplied, so that the resize doesn't mix the hidden colours around the person into the outline.
    pixels = np.asarray(person, np.float32) / 255
    layer = np.dstack([pixels[..., :3] * pixels[..., 3:], pixels[..., 3]])
    size = (round(person.width * scale), round(person.height * scale))
    layer = np.dstack([np.asarray(Image.fromarray(layer[..., i]).resize(size, Image.LANCZOS)) for i in range(4)]).clip(0, 1)
    x, y = round(middle - (left + right) / 2 * scale), round(head - top * scale)

    picture = np.asarray(studio, np.float32) / 255
    picture = picture + np.random.default_rng(36).normal(0, GRAIN / 255, picture.shape[:2])[..., None]
    x0, y0 = max(x, 0), max(y, 0)
    x1, y1 = min(x + size[0], studio.width), min(y + size[1], studio.height)
    part = layer[y0 - y : y1 - y, x0 - x : x1 - x]
    picture[y0:y1, x0:x1] = part[..., :3] + picture[y0:y1, x0:x1] * (1 - part[..., 3:])
    Image.fromarray((picture.clip(0, 1) * 255).round().astype(np.uint8)).save(out_file)


main(*sys.argv[1:5])
