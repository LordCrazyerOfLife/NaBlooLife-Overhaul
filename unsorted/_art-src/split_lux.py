"""Cut the luxury/amenity/supercar grid sheets in 'NO TOCAR - ASSETS' (webp on black) into transparent PNGs.
Run from the project root: python unsorted/_art-src/split_lux.py
"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from split_grids2 import cutout, fit, cells, pad

ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(ROOT, "NO TOCAR - ASSETS")
OUT = os.path.join(ROOT, "unsorted")

PROP_GRIDS = [
    # (file, cols, rows, out subfolder, start index, prefix, box, keep_all)
    ("mansiones1.webp", 4, 3, "luxury/mansions", 1, "mansions", (240, 170), False),
    ("mansiones2.webp", 4, 3, "luxury/historic", 1, "historic", (240, 170), False),
    ("country states2.webp", 4, 3, "luxury/historic", 13, "historic", (240, 170), False),
    ("country states.webp", 4, 3, "luxury/country", 1, "country", (240, 170), False),
    ("country states 3.webp", 4, 3, "luxury/country", 13, "country", (240, 170), False),
    ("penthouses1.webp", 4, 3, "luxury/penthouses", 1, "penthouses", (240, 170), False),
    ("penthouses2.webp", 4, 3, "luxury/penthouses", 13, "penthouses", (240, 170), False),
    ("beachfront houses.webp", 4, 3, "luxury/beachfront", 1, "beachfront", (240, 170), False),
    ("beachfront houses 2.webp", 4, 3, "luxury/vacation", 1, "vacation", (240, 170), False),
    ("lakehouse1.webp", 4, 3, "luxury/lakes", 1, "lakes", (240, 170), False),
    ("luxury apartaments1.webp", 4, 3, "luxury/apartments", 1, "apartments", (240, 170), False),
    ("luxury apartaments2.webp", 4, 3, "luxury/apartments", 13, "apartments", (240, 170), False),
    ("multiproperty1.webp", 4, 3, "luxury/multiproperty", 1, "multiproperty", (260, 180), True),
    ("multiproperty2.webp", 4, 3, "luxury/multiproperty", 13, "multiproperty", (260, 180), True),
]

AMENITY_GRIDS = [
    ("Private garajes.webp", 4, 4, "garage", 1, "garage", (200, 150)),
    ("cinemas.webp", 4, 3, "cinema", 1, "cinema", (200, 150)),
    ("game rooms.webp", 4, 3, "game", 1, "game", (200, 150)),
    ("guest rooms.webp", 4, 3, "guest", 1, "guest", (200, 150)),
    ("home gyms.webp", 4, 3, "gym", 1, "gym", (200, 150)),
    ("personal librerys.webp", 4, 3, "library", 1, "library", (200, 150)),
    ("tenis and basketball courts.webp", 4, 3, "courts", 1, "courts", (200, 150)),
    ("wine cells.webp", 4, 3, "wine", 1, "wine", (200, 150)),
]

POOLS = [
    ("pool", 0), ("ipool", 4), ("infpool", 8),
]

CAR_GRIDS = [
    ("Mas supercars1.webp", 1), ("supercars2.webp", 13),
    ("supercars3.webp", 25), ("supercars4.webp", 37),
]


def save_grid(file, cols, rows, out_dir, start, prefix, box, keep_all=False, cut=None, slice_map=None):
    im = Image.open(os.path.join(SRC, file)).convert("RGB")
    os.makedirs(out_dir, exist_ok=True)
    made = []
    for i, cell in cells(im, cols, rows):
        if slice_map is not None and i not in slice_map:
            continue
        c = dict(cut or {})
        if keep_all:
            c["keep_all"] = True
        p = pad(fit(cutout(cell, **c), *box))
        if slice_map is not None:
            name, num = slice_map[i]
            dest = os.path.join(out_dir, f"{name}-{num:02d}.png")
        else:
            dest = os.path.join(out_dir, f"{prefix}-{start + i:02d}.png")
        p.save(dest, optimize=True)
        made.append(dest)
    return made


def run():
    made = []
    for f, cols, rows, sub, start, prefix, box, keep_all in PROP_GRIDS:
        made += save_grid(f, cols, rows, os.path.join(OUT, sub), start, prefix, box, keep_all=keep_all, cut={"it": 3, "size": 5})
    for f, cols, rows, id_, start, prefix, box in AMENITY_GRIDS:
        made += save_grid(f, cols, rows, os.path.join(OUT, "amenity"), start, id_, box, cut={"it": 3, "size": 5})
    # swimming pools grid: 12 images split into 3 pool amenity groups (4 each)
    smap = {}
    for name, off in POOLS:
        for k in range(4):
            smap[off + k] = (name, k + 1)
    made += save_grid("swimming pools and more pools.webp", 4, 3, os.path.join(OUT, "amenity"), 1, "pool", (200, 150), cut={"it": 3, "size": 5}, slice_map=smap)
    for f, start in CAR_GRIDS:
        made += save_grid(f, 4, 3, os.path.join(OUT, "cars"), start, "supercar", (140, 60), cut={"it": 6, "size": 5})
    print(len(made), "images")


if __name__ == "__main__":
    run()
