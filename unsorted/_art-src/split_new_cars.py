"""Split the newest car sheets (2 columns x 4 rows) into individual sprites.

Run from the project root:  python -I _art-src/split_new_cars.py
Sources: _art-src/grids/Supercars 2000s.png, Corvette.png, limosinas.png
Output: cars/<slug>.png
"""
import os
from PIL import Image, ImageFilter, ImageOps
import numpy as np
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '_art-src', 'grids')
OUT = os.path.join(ROOT, 'cars')
COLS, ROWS = 2, 4

SHEETS = {
    'Supercars 2000s.png': [
        'mercedes-2003-slr-mclaren', 'ferrari-2002-enzo',
        'lamborghini-2001-murcielago', 'bugatti-2005-veyron',
        'porsche-2004-carrera-gt', 'ferrari-2005-fxx',
        'ford-2005-gt', 'ferrari-1995-f50',
    ],
    'Corvette.png': [
        'chevrolet-1953-corvette-c1', 'chevrolet-1963-corvette-c2',
        'chevrolet-1968-corvette-c3', 'chevrolet-1984-corvette-c4',
        'chevrolet-1997-corvette-c5', 'chevrolet-2005-corvette-c6',
        'chevrolet-2014-corvette-c7', 'chevrolet-2020-corvette-c8',
    ],
    'limosinas.png': [
        'rolls-royce-2003-phantom-limo', 'mercedes-2014-s-class-limo',
        'cadillac-2008-cts-limo', 'chrysler-2005-300-limo',
        'cadillac-2015-escalade-limo', 'hummer-2003-h2-limo',
        'lincoln-2011-town-car-limo', 'tesla-2016-model-s-limo',
    ],
}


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
    os.makedirs(OUT, exist_ok=True)
    made = []
    for fname, names in SHEETS.items():
        im = Image.open(os.path.join(SRC, fname)).convert('RGB')
        W, H = im.size
        for i, name in enumerate(names):
            c, r = i % COLS, i // COLS
            cell = im.crop((round(c * W / COLS), round(r * H / ROWS), round((c + 1) * W / COLS), round((r + 1) * H / ROWS)))
            out = ImageOps.expand(fit(cutout(cell), 120, 76), border=2, fill=(0, 0, 0, 0))
            dest = os.path.join(OUT, name + '.png')
            out.save(dest, optimize=True)
            made.append(dest)
    return made


if __name__ == '__main__':
    made = run()
    print(len(made), 'new car sprites')
