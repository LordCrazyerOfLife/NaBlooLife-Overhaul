"""Cut the off-road vehicle sheets on black into transparent PNGs for unsorted/offroad/.

  python -I _art-src/split_offroad.py            # all sheets
  python -I _art-src/split_offroad.py --preview  # + contact sheet in _art-src/_preview/

The sheets are montages, not always an even grid, so the pieces are found by
segmenting the non-black blobs and grouping them by rows (layout = pieces per row).
"""
import argparse, os
import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "offroad")

SHEETS = [
    {
        "src": "offroad1.png",
        "layout": [4, 4, 4],
        "box": (620, 260),
        "thr": 14,
        "grow": 4,
        "names": [
            "4x4-01-jeep-olive", "4x4-02-raptor-black", "4x4-03-cruiser-sand", "4x4-04-gwagon-charcoal",
            "buggy-01-x3-tan", "buggy-02-rzr-blue", "buggy-03-military-olive", "buggy-04-x3-red",
            "truck-01-defender-olive", "truck-02-raptor-white", "truck-03-trx-black", "truck-04-bronco-white",
        ],
    },
    {
        "src": "offroad2.png",
        "layout": [4, 4, 4, 4, 4, 5],
        "box": (450, 220),
        "thr": 14,
        "grow": 4,
        "names": [
            "suv-01-gwagon-black", "suv-02-cruiser-sand", "suv-03-wrangler-olive", "suv-04-wrangler-green",
            "pickup-01-ranger-gray", "pickup-02-trx-black", "pickup-03-f150-sand", "pickup-04-raptor-red",
            "buggy-05-x3-tan", "buggy-06-rzr-blue", "buggy-07-commander-tan", "buggy-08-x3-red",
            "classic-01-ford-blue", "classic-02-ford-white", "classic-03-defender-olive", "classic-04-defender-white",
            "military-01-tan", "pickup-05-ram-black", "buggy-09-yellow", "atv-01-red",
            "atv-02-green", "atv-03-blue", "atv-04-red", "snowmobile-01-black", "dirtbike-01-red",
        ],
    },
]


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
    """Row bands: cut at the quietest line near each even split, so cars are never sliced."""
    prof = (np.array(im).max(axis=2) > thr).sum(axis=1).astype(float)
    h = len(prof)
    cuts = [0]
    for k in range(1, n):
        target, half = round(k * h / n), max(4, round(h / n / 2))
        lo, hi = max(1, target - half), min(h - 1, target + half)
        # quieter line wins, but stay close to the even split so a quiet panel edge is not mistaken for a row break
        cuts.append(min(range(lo, hi), key=lambda y: (prof[y], abs(y - target))))
    cuts.append(h)
    return [(cuts[i], cuts[i + 1]) for i in range(n)]


def run(preview=False):
    os.makedirs(OUT, exist_ok=True)
    made = []
    for sheet in SHEETS:
        im = Image.open(os.path.join(HERE, sheet["src"])).convert("RGB")
        a = np.array(im)
        rows = bands(im, len(sheet["layout"]), sheet.get("thr", 14))
        assert len(rows) == len(sheet["layout"]), f"{sheet['src']}: {len(rows)} rows, expected {len(sheet['layout'])}"
        ps = []
        for r, (want, (y0, y1)) in enumerate(zip(sheet["layout"], rows)):
            found = band_pieces(a[y0:y1], sheet.get("thr", 14))
            assert len(found) == want, f"{sheet['src']} row {r}: {len(found)} pieces, expected {want}"
            ps += [img for _x, img in found]
        for name, img in zip(sheet["names"], ps):
            p = fit(img, *sheet["box"])
            dest = os.path.join(OUT, name + ".png")
            p.save(dest, optimize=True)
            made.append((dest, p.size))
        if preview:
            cw, ch = sheet["box"][0] + 12, sheet["box"][1] + 12
            cols, n = 5, len(ps)
            rws = (n + cols - 1) // cols
            sheetimg = Image.new("RGBA", (cols * cw, rws * ch), (36, 36, 36, 255))
            for i, img in enumerate(ps):
                sheetimg.alpha_composite(fit(img, *sheet["box"]), ((i % cols) * cw + 6, (i // cols) * ch + 6))
            os.makedirs(os.path.join(HERE, "_preview"), exist_ok=True)
            sheetimg.save(os.path.join(HERE, "_preview", os.path.splitext(sheet["src"])[0] + ".png"))
    return made


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    a = ap.parse_args()
    m = run(a.preview)
    print(f"generated {len(m)} images")
    for d, s in m:
        print(os.path.relpath(d, os.path.dirname(HERE)), s)
