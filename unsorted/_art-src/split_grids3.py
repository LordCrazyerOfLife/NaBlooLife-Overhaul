# Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
# Codigo propietario. Prohibida su copia, re-alojamiento o redistribucion sin permiso escrito del autor.
"""Split the third batch of grids (drinks, cars, DBZ factions) into transparent PNGs.

Run from the project root:  python -I _art-src/split_grids3.py [--only dbz]

Two cut modes:
  cells  even grid (cols x rows); empty cells are skipped, so the sheet may end
         with a shorter last row (habilidades de dbz).
  group  connected blobs are clustered into rows and then merged left-to-right
         while their gap is below `gap`, so a sheet with uneven rows (ALCHOL) or
         items that come in pairs (namekian ears/antennae) still comes out as one
         PNG per item. Order is top-to-bottom, left-to-right.

Contact sheets land in _tmp-harness/gridprev/out/<out>.png.
"""
import argparse, os, sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(HERE, 'grids')
PREVIEW = os.path.join(ROOT, '_tmp-harness', 'gridprev', 'out')

CAR = (120, 76)
TROPHY = (104, 120)
DRINK = (120, 140)
HEAD = (180, 120)     # accesorios / capas: wide head pieces
PORTRAIT = (120, 120)


def blank(img):
    return img is None or img.getbbox() is None


def edge_key(rgb, edge_thr=13, core_thr=35, grow=8):
    """Alpha from the hair contour: the blob edges give the silhouette, the |residual vs bg plane| keeps only
    what really differs from the gradient (otherwise the soft glow box painted behind the hair comes along)."""
    a = np.array(rgb)
    L = a.astype(float).mean(axis=2)
    h, w = L.shape
    gx = ndimage.sobel(L, axis=1); gy = ndimage.sobel(L, axis=0)
    mask = ndimage.binary_closing(np.hypot(gx, gy) > edge_thr, structure=np.ones((7, 7)), iterations=2)
    mask = ndimage.binary_dilation(mask, structure=np.ones((5, 5)), iterations=1)
    mask = ndimage.binary_fill_holes(mask)
    yy, xx = np.mgrid[0:h, 0:w]
    ring = (xx < 8) | (xx > w - 9) | (yy < 8) | (yy > h - 9)
    A = np.c_[np.ones(ring.sum()), xx[ring], yy[ring]]
    coef, *_ = np.linalg.lstsq(A, L[ring], rcond=None)
    resid = np.abs(L - (coef[0] + coef[1] * xx + coef[2] * yy))
    core = mask & (resid > core_thr)
    mask = ndimage.binary_dilation(core, structure=np.ones((3, 3)), iterations=grow) & mask
    mask = ndimage.binary_fill_holes(ndimage.binary_closing(mask, structure=np.ones((5, 5)), iterations=1))
    lab, n = ndimage.label(mask)
    if n:
        sizes = ndimage.sum(mask, lab, range(1, n + 1))
        mask = np.isin(lab, np.where(sizes >= max(80, sizes.max() * 0.05))[0] + 1)
    al = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    return Image.fromarray(np.dstack([a, np.array(al)]), 'RGBA').crop(mask_bbox(mask))


COLORS = [('black', (40, 40, 45)), ('gold', (235, 190, 70)), ('red', (200, 55, 55)), ('blue', (70, 150, 235)),
          ('pink', (235, 120, 170)), ('silver', (205, 205, 215)), ('green', (110, 200, 90)),
          ('purple', (150, 95, 200)), ('orange', (230, 130, 50))]


def color_name(img):
    a = np.array(img).astype(float)
    al = a[:, :, 3:4] / 255.0
    w = al.sum() or 1.0
    rgb = (a[:, :, :3] * al).sum(axis=(0, 1)) / w
    best = min(COLORS, key=lambda c: sum((x - y) ** 2 for x, y in zip(c[1], rgb)))
    return best[0]


def mask_bbox(mask):
    ys, xs = np.where(mask)
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def cutout(rgb, thr=12, it=1):
    a = np.array(rgb)
    mask = a.max(axis=2) > thr
    if it:
        mask = ndimage.binary_opening(mask, iterations=it)
    if not mask.any():
        return None
    lab, n = ndimage.label(mask)
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    mask = lab == (1 + int(np.argmax(sizes)))
    ys, xs = np.where(mask)
    alpha = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    rgba = Image.fromarray(np.dstack([a, np.array(alpha)]), 'RGBA')
    return rgba.crop(rgba.getbbox())


def cells(im, cols, rows):
    W, H = im.size
    for i in range(cols * rows):
        c, r = i % cols, i // cols
        yield i, im.crop((round(c * W / cols), round(r * H / rows), round((c + 1) * W / cols), round((r + 1) * H / rows)))


def rows(mask, min_len=20):
    on = mask.sum(axis=1) > 2
    out, start = [], None
    for i, b in enumerate(on):
        if b and start is None:
            start = i
        elif not b and start is not None:
            if i - start >= min_len:
                out.append((start, i))
            start = None
    if start is not None and len(on) - start >= min_len:
        out.append((start, len(on)))
    return out


def groups(im, thr=12, gap=15, min_area=150):
    """Cut row by row: inside one row band, blobs closer than `gap` px belong to the same item."""
    a = np.array(im.convert('RGB'))
    mask = ndimage.binary_opening(a.max(axis=2) > thr, iterations=1)
    pieces = []
    for y0, y1 in rows(mask):
        sub = mask[y0:y1]
        lab, n = ndimage.label(sub)
        if not n:
            continue
        areas = ndimage.sum(sub, lab, range(1, n + 1))
        bx = [b for i, b in enumerate(ndimage.find_objects(lab)) if areas[i] >= min_area]
        if not bx:
            continue
        bx.sort(key=lambda b: b[1].start)
        grp = [bx[0]]
        for b in bx[1:]:
            if b[1].start - max(x[1].stop for x in grp) > gap:
                pieces.append((y0, grp)); grp = []
            grp.append(b)
        pieces.append((y0, grp))
    out = []
    for band_y, grp in pieces:
        y0 = band_y + min(b[0].start for b in grp); y1 = band_y + max(b[0].stop for b in grp)
        x0 = min(b[1].start for b in grp); x1 = max(b[1].stop for b in grp)
        sub = mask[y0:y1, x0:x1]
        if not sub.any():
            continue
        alpha = Image.fromarray((sub * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
        rgba = Image.fromarray(np.dstack([a[y0:y1, x0:x1], np.array(alpha)]), 'RGBA')
        out.append(rgba.crop(rgba.getbbox()))
    return out


def fit(img, w, h):
    s = min(w / img.size[0], h / img.size[1])
    return img.resize((max(1, round(img.size[0] * s)), max(1, round(img.size[1] * s))), Image.LANCZOS)


def hair_layer(img):
    w = 452
    img = img.resize((w, max(1, round(img.size[1] * w / img.size[0]))), Image.LANCZOS)
    canvas = Image.new('RGBA', (500, 500), (0, 0, 0, 0))
    canvas.alpha_composite(img.crop((0, 0, w, min(img.size[1], 494))), (24, 4))
    return canvas


def build(g):
    im = Image.open(os.path.join(SRC, g['src'])).convert('RGB')
    if g.get('cols') and g.get('rows'):
        raw = [c for _, c in cells(im, g['cols'], g['rows'])]
    else:
        raw = groups(im, thr=g.get('thr', 12), gap=g.get('gap', 40))
    pieces = []
    for cell in raw:
        if cell.width < 6 or cell.height < 6:
            continue
        # groups() already returns a cut-out RGBA piece; cells are raw RGB
        if cell.mode == 'RGBA':
            p = cell
        elif g.get('key') == 'edge':
            p = edge_key(cell)
        else:
            p = cutout(cell, thr=g.get('thr', 12))
        if blank(p):
            continue
        pieces.append(hair_layer(p) if g.get('mode') == 'hair' else ImageOps.expand(fit(p, *g['box']), border=2, fill=(0, 0, 0, 0)))
    names = g.get('names')
    if names and len(names) != len(pieces):
        print(f"  ! {g['src']}: {len(pieces)} piezas, {len(names)} nombres -> uso indices")
        names = None
    if not names:
        pref = g.get('prefix') or os.path.basename(g['out'])
        if g.get('name_by_color'):
            names = [f"{pref}-{i:02d}-{color_name(p)}" for i, p in enumerate(pieces, 1)]
        else:
            names = [f"{pref}-{i:02d}" for i in range(1, len(pieces) + 1)]
    out_dir = os.path.join(ROOT, g['out'])
    os.makedirs(out_dir, exist_ok=True)
    made = []
    for name, p in zip(names, pieces):
        dest = os.path.join(out_dir, name + g.get('suffix', '') + '.png')
        p.save(dest, optimize=True)
        made.append((dest, p))
    return made


def sheet(g, made):
    if not made:
        return
    cw = max(p.size[0] for _, p in made) + 8
    ch = max(p.size[1] for _, p in made) + 8
    cols = min(12, max(1, len(made)))
    rows = (len(made) + cols - 1) // cols
    sh = Image.new('RGBA', (cols * cw, rows * ch), (38, 38, 38, 255))
    for k, (_, p) in enumerate(made):
        sh.alpha_composite(p, ((k % cols) * cw + 4, (k // cols) * ch + 4))
    os.makedirs(PREVIEW, exist_ok=True)
    sh.save(os.path.join(PREVIEW, os.path.splitext(g['src'])[0].replace(' ', '_') + '.png'))


JOBS = [
    # --- drinks ---
    dict(src='ALCHOL.png', out='drinks', mode='group', gap=60, box=DRINK, names=[
        'hennessy-vs', 'don-julio-1942', 'grey-goose', 'jack-daniels', 'corona-extra', 'modelo-especial',
        'bud-light', 'red-bull', 'white-claw', 'margarita', 'whiskey-rocks', 'mojito', 'champagne',
        'martini', 'cosmopolitan']),

    # --- cars ---
    dict(src='Corvette.png', out='cars', mode='cells', cols=2, rows=4, box=CAR, names=[
        'corvette-01-c1-red', 'corvette-02-c2-white', 'corvette-03-c3-blue', 'corvette-04-c4-red',
        'corvette-05-c5-yellow', 'corvette-06-c6-blue', 'corvette-07-c7-red', 'corvette-08-c8-orange']),
    dict(src='Supercars 2000s.png', out='cars', mode='cells', cols=2, rows=4, box=CAR, names=[
        'supercar-01-slr-silver', 'supercar-02-enzo-red', 'supercar-03-murcielago-yellow', 'supercar-04-veyron-blue',
        'supercar-05-carrera-gt-silver', 'supercar-06-f40-red', 'supercar-07-ford-gt-blue', 'supercar-08-koenigsegg-silver']),
    dict(src='hipercars.png', out='cars', mode='cells', cols=3, rows=6, box=CAR, prefix='hyper'),
    dict(src='limosinas.png', out='cars', mode='cells', cols=2, rows=4, box=CAR, prefix='limo'),

    # --- trophies ---
    dict(src='domestico laliga.png', out='trophies', mode='cells', cols=3, rows=1, box=TROPHY, names=[
        'laliga-trophy', 'copa-del-rey-trophy', 'supercopa-trophy']),

    # --- hair ---
    # pendiente: los pelos se salen de la celda y se tocan entre si; sale con pedazos. Revisar a mano.
    dict(src='mas pelos2.png', out='hair', mode='hair', key='edge', cols=6, rows=4,
         names=[f'nh{i:02d}' for i in range(25, 49)], suffix='-hair-base'),
    dict(src='pelos de sayayin.png', out='dbz/hair', mode='hair', key='edge', cols=5, rows=4,
         prefix='dbz-hair', name_by_color=True),

    # --- DBZ ---
    dict(src='Jefes de dbz.png', out='dbz/bosses', mode='cells', cols=4, rows=3, box=PORTRAIT, names=[
        'boss-01-frieza', 'boss-02-cell', 'boss-03-kid-buu', 'boss-04-dr-gero',
        'boss-05-ozaru', 'boss-06', 'boss-07', 'boss-08', 'boss-09', 'boss-10', 'boss-11', 'boss-12']),
    dict(src='iconos para razas.png', out='dbz/items', mode='cells', cols=4, rows=3, box=PORTRAIT, prefix='item'),
    dict(src='accesorios para la cabeza.png', out='dbz/acc', mode='group', gap=15, box=HEAD, prefix='acc'),
    dict(src='capas pelos y demas namekianos.png', out='dbz/namek', mode='group', gap=15, box=HEAD, prefix='namek'),
    dict(src='habiliadades de dbz.png', out='dbz/atk', mode='cells', cols=12, rows=7, box=PORTRAIT, prefix='atk'),
    dict(src='habilidades de dbz.png', out='dbz/fx', mode='cells', cols=13, rows=7, box=PORTRAIT, prefix='fx'),
]


def run(only=None):
    total = 0
    for g in JOBS:
        if only and only.lower() not in (g['src'] + ' ' + g['out']).lower():
            continue
        made = build(g)
        sheet(g, made)
        total += len(made)
        print(f"{g['src']:34} -> {g['out']}/  {len(made)} png")
    print(total, 'images')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--only')
    a = ap.parse_args()
    run(a.only)
