"""Split the cartel armored trucks grid into individual PNGs.

Run from the project root:  python -I _art-src/split_cartel_cars.py
Source: _art-src/grids/cartel cars.jpg (3 columns x 4 rows).
Output: cars/cartel-01.png ... cars/cartel-12.png
"""
from PIL import Image, ImageFilter, ImageOps
import numpy as np
from scipy import ndimage
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '_art-src', 'grids', 'cartel cars.jpg')
OUT = os.path.join(ROOT, 'cars')
COLS, ROWS = 3, 4
NAMES = [f'cartel-{i:02d}' for i in range(1, COLS * ROWS + 1)]


def cutout(rgb, it=6, thr=14):
    a = np.array(rgb)
    mask = a.max(axis=2) > thr
    mask = ndimage.binary_closing(mask, structure=np.ones((5, 5)), iterations=it)
    mask = ndimage.binary_fill_holes(mask)
    mask = ndimage.binary_opening(mask, iterations=1)
    lab, n = ndimage.label(mask)
    if n:
        sizes = ndimage.sum(mask, lab, range(1, n + 1))
        mask = lab == (1 + int(np.argmax(sizes)))
    alpha = np.array(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)))
    img = Image.fromarray(np.dstack([a, alpha]), 'RGBA')
    return img.crop(img.getbbox())


def fit(img, w, h):
    s = min(w / img.size[0], h / img.size[1])
    return img.resize((max(1, round(img.size[0] * s)), max(1, round(img.size[1] * s))), Image.LANCZOS)


def run():
    im = Image.open(SRC).convert('RGB')
    W, H = im.size
    os.makedirs(OUT, exist_ok=True)
    made = []
    for i, name in enumerate(NAMES):
        c, r = i % COLS, i // COLS
        cell = im.crop((round(c * W / COLS), round(r * H / ROWS), round((c + 1) * W / COLS), round((r + 1) * H / ROWS)))
        out = ImageOps.expand(fit(cutout(cell), 120, 76), border=2, fill=(0, 0, 0, 0))
        dest = os.path.join(OUT, name + '.png')
        out.save(dest, optimize=True)
        made.append(dest)
    return made


if __name__ == '__main__':
    print(len(run()), 'images')
