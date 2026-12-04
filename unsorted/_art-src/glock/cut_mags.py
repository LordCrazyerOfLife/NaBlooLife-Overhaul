"""Cuts the 12 Glock magazines of grids/Mags glock.jpg into glock/mags/item-001..012.png (reading order).

    python -I _art-src/glock/cut_mags.py

Clean matte (the old cut was a hard threshold: jagged, dashed fringe):
  * silhouette = (brightest channel > THR) closed + holes filled, per blob, then antialiased with a small gaussian
    (edge stays on the silhouette boundary, no erosion);
  * edge colours are decontaminated: pixels in the antialiased ring take the colour of the nearest solid pixel
    (the sheet is on pure black, so rim pixels are mixed with black = dark halo);
  * the clear mag (#9) is glass on black: its alpha follows the brightness, so the dark glass stays see-through.
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "grids", "Mags glock.jpg")
OUT = os.path.join(HERE, "mags")
THR = 9
PAD = 2
GLASS = 9

a = np.array(Image.open(SRC).convert("RGB")).astype(np.float32)
mx = a.max(axis=2)
mask = ndi.binary_opening(mx > THR, iterations=1)
lab, _ = ndi.label(ndi.binary_dilation(mask, iterations=4))
items = []
for l in range(1, lab.max() + 1):
    m = mask & (lab == l)
    if m.sum() < 400:
        continue
    ys, xs = np.where(m)
    items.append((ys.mean(), xs.mean(), l))
items.sort()
rows, cur = [], [items[0]]
for it in items[1:]:
    if it[0] - np.mean([c[0] for c in cur]) > 40:
        rows.append(cur); cur = [it]
    else:
        cur.append(it)
rows.append(cur)
order = [it for r in rows for it in sorted(r, key=lambda t: t[1])]
assert len(order) == 12, len(order)

os.makedirs(OUT, exist_ok=True)
for n, (_, _, l) in enumerate(order, 1):
    blob = ndi.binary_fill_holes(ndi.binary_closing(mask & (lab == l), iterations=2))
    ys, xs = np.where(blob)
    y0, y1, x0, x1 = ys.min() - PAD, ys.max() + PAD + 1, xs.min() - PAD, xs.max() + PAD + 1
    sil = blob[y0:y1, x0:x1].astype(np.float32)
    rgb = a[y0:y1, x0:x1].copy()
    # antialiased silhouette
    alpha = np.clip(ndi.gaussian_filter(sil, 0.8) * 1.0, 0, 1)
    alpha = np.clip((alpha - 0.5) * 1.6 + 0.5, 0, 1)          # keep the edge on the boundary, 1-2 px soft
    # decontaminate the rim: solid = 2 px inside the silhouette
    solid = ndi.binary_erosion(sil > 0.5, iterations=2)
    idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    near = rgb[idx[0], idx[1]]
    ring = (solid == 0)
    rgb[ring] = near[ring]
    if n == GLASS:
        lum = a[y0:y1, x0:x1].max(axis=2)
        alpha = alpha * np.clip(0.30 + lum / 60.0, 0, 1)
    out = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(os.path.join(OUT, f"item-{n:03d}.png"))
    print(n, out.shape[1], "x", out.shape[0])
