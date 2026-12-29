"""Genera la imagen armada de cada arma (mag + optic por defecto) y hojas de revision.

Salida:
  weapon-sheets/_assembled/<id>.png           (PNG transparente armado)
  weapon-sheets/_assembled/_review/<fam>-N.jpg (hoja con 12 armas y su nombre)
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
UNS = os.path.join(ROOT, "unsorted")
OUT = os.path.join(ROOT, "weapon-sheets", "_assembled")

DEFAULT = {
    "ak": {"mag": "ak-mag-30-steel"},
    "ar": {"mag": "ar-mag-30-metal", "optic": "red-dot-mini"},
    "glock": {"mag": "glock-mag-std-black", "optic": "glock-sight-low-profile"},
    "pistols": {"mag": "glock-mag-std-black"},
}


def place_items(j, weapon, atts):
    """Devuelve lista de (img, x, y, layer) y bbox union."""
    wimg = Image.open(os.path.join(UNS, weapon["png"])).convert("RGBA")
    items = []
    for kind, aid in atts.items():
        a = j["attachments"].get(aid)
        if not a:
            continue
        if kind not in weapon.get("accepts", {}) or not any(t in weapon["accepts"][kind] for t in a["types"]):
            continue
        animg = Image.open(os.path.join(UNS, a["png"])).convert("RGBA")
        pl = (weapon.get("placements") or {}).get(aid)
        if isinstance(pl, dict) and "x" in pl and "y" in pl:
            # Posicion, tamano y escala propios de este attachment.
            sc = float(pl.get("scale", a["scale"]))
            W = max(1, round(animg.width * sc))
            H = max(1, round(animg.height * sc))
            animg = animg.resize((W, H), Image.LANCZOS)
            x = float(pl["x"])
            y = float(pl["y"])
        else:
            ov = weapon.get("attachOverrides", {}).get(aid, {})
            sc = a["scale"] * ov.get("scale", 1.0)
            W = max(1, round(animg.width * sc))
            H = max(1, round(animg.height * sc))
            animg = animg.resize((W, H), Image.LANCZOS)
            wa = weapon["anchors"][kind]
            ax = (a["anchor"][0] + ov.get("ax", 0)) * W
            ay = (a["anchor"][1] + ov.get("ay", 0)) * H
            x = wa[0] - ax + ov.get("dx", 0)
            y = wa[1] - ay + ov.get("dy", 0)
        items.append((animg, x, y, a["layer"]))
    return wimg, items


def render_weapon(j, wid):
    w = j["weapons"][wid]
    fam = w["family"]
    atts = dict(DEFAULT.get(fam, {}))
    # Si el default de la familia no es compatible (p.ej. AR-10 solo acepta mags ar10),
    # usar el primer attachment compatible de ese tipo.
    excl = set(w.get("exclude") or [])
    for kind, aid in list(atts.items()):
        acc = (w.get("accepts") or {}).get(kind) or []
        a = j["attachments"].get(aid)
        ok = bool(a and aid not in excl and any(t in acc for t in a["types"]))
        if not ok:
            cands = sorted(x for x, at in j["attachments"].items()
                           if at["kind"] == kind and x not in excl and any(t in acc for t in at["types"]))
            if cands:
                atts[kind] = cands[0]
            else:
                atts.pop(kind, None)
    wimg, items = place_items(j, w, atts)
    xs = [0] + [x for _, x, _, _ in items]
    ys = [0] + [y for _, _, y, _ in items]
    x2s = [wimg.width] + [x + im.width for im, x, _, _ in items]
    y2s = [wimg.height] + [y + im.height for im, _, y, _ in items]
    pad = 4
    x0 = int(min(xs)) - pad
    y0 = int(min(ys)) - pad
    x1 = int(max(x2s)) + pad
    y1 = int(max(y2s)) + pad
    canvas = Image.new("RGBA", (max(1, x1 - x0), max(1, y1 - y0)), (0, 0, 0, 0))
    for im, x, y, layer in items:
        if layer == "back":
            canvas.alpha_composite(im, (int(round(x)) - x0, int(round(y)) - y0))
    canvas.alpha_composite(wimg, (-x0, -y0))
    for im, x, y, layer in items:
        if layer != "back":
            canvas.alpha_composite(im, (int(round(x)) - x0, int(round(y)) - y0))
    return canvas


def main():
    j = json.load(open(os.path.join(ROOT, "weapons.json"), encoding="utf-8"))
    os.makedirs(OUT, exist_ok=True)
    rev = os.path.join(OUT, "_review")
    os.makedirs(rev, exist_ok=True)
    try:
        font = ImageFont.truetype("arialbd.ttf", 20)
    except Exception:
        font = ImageFont.load_default()
    fams = {}
    for wid, w in j["weapons"].items():
        fams.setdefault(w["family"], []).append(wid)
    for fam, ids in fams.items():
        sheet_imgs = []
        for i, wid in enumerate(sorted(ids)):
            im = render_weapon(j, wid)
            im.save(os.path.join(OUT, wid + ".png"))
            sheet_imgs.append((wid, im))
        cw, ch = 480, 310
        cols = 3
        per = 12
        for pg in range(0, len(sheet_imgs), per):
            chunk = sheet_imgs[pg:pg + per]
            rows = (len(chunk) + cols - 1) // cols
            sheet = Image.new("RGB", (cw * cols, ch * rows), (238, 238, 238))
            d = ImageDraw.Draw(sheet)
            for k, (wid, im) in enumerate(chunk):
                c, r = k % cols, k // cols
                sc = min((cw - 16) / im.width, (ch - 34) / im.height, 1.7)
                p = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.LANCZOS)
                sheet.paste(p, (c * cw + 8, r * ch + 28), p)
                d.text((c * cw + 8, r * ch + 5), wid, fill=(0, 0, 0), font=font)
            sp = os.path.join(rev, f"{fam}-{pg // per + 1}.jpg")
            sheet.save(sp, quality=88)
            print(fam, pg // per + 1, chunk[0][0], "..", chunk[-1][0], "->", os.path.getsize(sp) // 1024, "KB")


if __name__ == "__main__":
    main()
