"""Cut the spa sheet on black into transparent PNGs for unsorted/spa/.

  python -I _art-src/split_spa.py            # all pieces
  python -I _art-src/split_spa.py --preview  # + contact sheet in _art-src/_preview/

Same approach as split_offroad.py: cut the quietest line near each even row split,
then take every non-black blob in the band.
"""
import argparse, os
import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "spa")

SHEET = {
    "src": "spa1.png",
    "layout": [4, 4, 4],
    "box": (520, 460),
    "thr": 14,
    "grow": 4,
    "names": [
        # row 1
        "spa-01-poolside-jacuzzi", "spa-02-cedar-sauna", "spa-03-marble-hammam", "spa-04-treatment-room",
        # row 2
        "spa-05-indoor-pool", "spa-06-round-jacuzzi", "spa-07-cabana-massage", "spa-08-loungers",
        # row 3
        "spa-09-steam-room", "spa-10-waterfall-jacuzzi", "spa-11-luxury-spa", "spa-12-palm-pool",
    ],
}


def fit(img, w, h):
    r = min(w / img.size[0], h / img.size[1])
    img = img.resize((max(1, round(img.size[0] * r)), max(1, round(img.size[1] * r))), Image.LANCZOS)
    return ImageOps.expand(img, border=4, fill=(0, 0, 0, 0))


def band_pieces(im, thr=14, grow=6):
    a = np.array(im)
    mask = ndimage.binary_opening(a.max(axis=2) > thr, iterations=1)
    lab, k = ndimage.label(ndimage.binary_dilation(mask, iterations=grow))
    sizes = {l: int((lab == l).sum()) for l in range(1, k + 1)}
    biggest = max(sizes.values() or [0])
    out = []
    for l, size in sizes.items():
        if size < max(1500, 0.2 * biggest):
            continue
        m = ndimage.binary_fill_holes(ndimage.binary_closing(mask & (lab == l), structure=np.ones((5, 5)), iterations=2))
        ys, xs = np.where(m)
        alpha = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
        rgba = Image.fromarray(np.dstack([a, np.array(alpha)]), "RGBA").crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        out.append((xs.mean(), rgba))
    return sorted(out, key=lambda t: t[0])


def bands(im, n, thr=14):
    prof = (np.array(im).max(axis=2) > thr).sum(axis=1).astype(float)
    h = len(prof)
    cuts = [0]
    for k in range(1, n):
        target, half = round(k * h / n), max(4, round(h / n / 2))
        lo, hi = max(1, target - half), min(h - 1, target + half)
        cuts.append(min(range(lo, hi), key=lambda y: (prof[y], abs(y - target))))
    cuts.append(h)
    return [(cuts[i], cuts[i + 1]) for i in range(n)]


def run(preview=False):
    os.makedirs(OUT, exist_ok=True)
    im = Image.open(os.path.join(HERE, SHEET["src"])).convert("RGB")
    a = np.array(im)
    rows = bands(im, len(SHEET["layout"]), SHEET["thr"])
    ps = []
    for r, (want, (y0, y1)) in enumerate(zip(SHEET["layout"], rows)):
        found = band_pieces(a[y0:y1], SHEET["thr"], SHEET["grow"])
        assert len(found) == want, f"row {r}: {len(found)} pieces, expected {want}"
        ps += [img for _x, img in found]
    made = []
    for name, img in zip(SHEET["names"], ps):
        p = fit(img, *SHEET["box"])
        dest = os.path.join(OUT, name + ".png")
        p.save(dest, optimize=True)
        made.append((dest, p.size))
    if preview:
        cw, ch = SHEET["box"][0] + 12, SHEET["box"][1] + 12
        cols, n = 4, len(ps)
        rws = (n + cols - 1) // cols
        sheetimg = Image.new("RGBA", (cols * cw, rws * ch), (36, 36, 36, 255))
        for i, img in enumerate(ps):
            sheetimg.alpha_composite(fit(img, *SHEET["box"]), ((i % cols) * cw + 6, (i // cols) * ch + 6))
        os.makedirs(os.path.join(HERE, "_preview"), exist_ok=True)
        sheetimg.save(os.path.join(HERE, "_preview", "spa.png"))
    return made


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    a = ap.parse_args()
    m = run(a.preview)
    print(f"generated {len(m)} images")
    for d, s in m:
        print(os.path.relpath(d, os.path.dirname(HERE)), s)
