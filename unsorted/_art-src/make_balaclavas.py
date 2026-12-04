"""Corta GRIDS/balaclavas.png (4x3) en acc/balaclava1..12.png (250x250, vista frontal).
Fondo y huecos de ojos (negro puro) -> transparentes; cada gorro se escala/centra pa que
el hueco de ojos caiga sobre los ojos del avatar (stage3: ojos ~ y137, centro x125)."""
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as ndi
SRC = 'GRIDS/balaclavas.png'
COLS, ROWS = 4, 3
EYE_Y, CX, TOP = 137, 125, 12   # donde caen los ojos / centro / tope de la cabeza en el canvas 250
im = Image.open(SRC).convert('RGB'); W, H = im.size
cw, ch = W // COLS, H // ROWS
out = {}
for i in range(COLS * ROWS):
    r, c = divmod(i, COLS)
    cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
    a = np.array(cell).astype(int)
    dark = a.max(axis=2) <= 4
    lab, n = ndi.label(dark)
    keep = np.ones(dark.shape, bool)  # opaco
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    holes = []
    for k in range(1, n + 1):
        m = lab == k
        s = m.sum()
        if k in border and s > 500: keep[m] = False
        elif k not in border and s > 150:
            holes.append((s, k))
    # ojos = los huecos grandes (>=40% del mayor); lo demas son parches negros del estampado -> se quedan opacos
    holes.sort(reverse=True)
    holes = [lab == k for s, k in holes if s >= 0.4 * holes[0][0]][:2]
    for m in holes: keep[m] = False
    # rellena pixeles sueltos de fondo cerca del borde de la silueta
    alpha = keep.astype(np.uint8) * 255
    alpha = np.array(Image.fromarray(alpha).filter(__import__('PIL.ImageFilter', fromlist=['x']).MinFilter(3)))
    rgba = np.dstack([a.astype(np.uint8), alpha])
    ys, xs = np.nonzero(alpha)
    top, left, right = ys.min(), xs.min(), xs.max()
    if holes:
        hm = np.zeros(dark.shape, bool)
        for m in holes: hm |= m
        hy, hx = np.nonzero(hm); ey, ex = (hy.min() + hy.max()) / 2, (hx.min() + hx.max()) / 2
    else: ey, ex = top + (ys.max() - top) * .4, (left + right) / 2
    s = (EYE_Y - TOP) / (ey - top)
    img = Image.fromarray(rgba, 'RGBA')
    img = img.resize((max(1, round(cw * s)), max(1, round(ch * s))), Image.LANCZOS)
    can = Image.new('RGBA', (250, 250), (0, 0, 0, 0))
    can.alpha_composite(img, (round(CX - ex * s), round(EYE_Y - ey * s)), ) if (CX - ex * s) >= 0 and (EYE_Y - ey * s) >= 0 else can.paste(img, (round(CX - ex * s), round(EYE_Y - ey * s)), img)
    can.save(f'acc/balaclava{i+1}.png', optimize=True)
    bb = can.getchannel('A').getbbox(); out[f'balaclava{i+1}'] = list(bb)
    print(i + 1, 'holes', len(holes), 's=%.2f' % s, 'bbox', bb)
json.dump(out, open('_art-src/balaclavas_box.json', 'w'))
