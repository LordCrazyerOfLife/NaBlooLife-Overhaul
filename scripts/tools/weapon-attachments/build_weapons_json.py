"""Genera weapons.json (armas + attachments) a partir de los PNG recortados.

- Calcula anclajes [x, y] en pixeles del PNG de cada arma (mag, stock, optic).
- Calcula anchor normalizado [ax, ay] y escala de cada attachment.
- Conserva las marcas segura/motivo y overrides si weapons.json ya existe.
- Los ids/PNG salen de weapon-sheets/sheets.json y el nombre real visible de
  weapon-sheets/real-names.json (asignado mirando el sprite).

Uso: python scripts/tools/weapon-attachments/build_weapons_json.py [--reset]
"""
import argparse
import datetime
import json
import os
import re
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
SHEETS = os.path.join(ROOT, "weapon-sheets")
OUT_JSON = os.path.join(ROOT, "weapons.json")


def load_real_names():
    """weapon-sheets/real-names.json: old-id -> {id, name} (nombres reales de las armas)."""
    p = os.path.join(SHEETS, "real-names.json")
    if not os.path.exists(p):
        return {}, {}, {}
    j = json.load(open(p, encoding="utf-8"))["weapons"]
    names = {v["id"]: v["name"] for v in j.values()}
    old_of = {v["id"]: k for k, v in j.items()}
    return names, old_of, j

FAMILIES = {
    "ak": {"label": "AK", "accepts": {"mag": ["ak762"], "stock": [], "optic": []}},
    "ar": {"label": "AR", "accepts": {"mag": ["ar556"], "backgrip": ["ar-backgrip"], "frontgrip": ["ar-frontgrip"], "stock": ["ar-tube"], "optic": ["picatinny"]}},
    "glock": {"label": "Glocks", "accepts": {"mag": ["glock9"], "switch": ["glock-switch"], "stock": [], "optic": ["glock-sight"]}},
    "pistols": {"label": "Pistolas", "accepts": {"mag": ["glock9"], "stock": [], "optic": []}},
}

# Marcadas no seguras tras revisar la imagen armada (problema de anclaje/encaje).
# Claves = ids nuevos (ver weapon-sheets/real-names.json).
FORZAR_NO_SEGURA = {
    "glock-43": "anclaje de mag: el cargador sobresale del grip estrecho",
    "pp-19-01-vityaz": "anclaje de mag: el cargador pisa el guardamonte",
    "saiga-12": "anclaje de mag: cargador de AK en escopeta, encaje dudoso",
    "m4-mws": "anclaje de optic: la mira queda alta sobre el receiver",
    "ak-105": "cargador ya dibujado en el sprite base",
}
# Armas cuyo sprite base ya trae cargador dibujado.
MAG_EN_SPRITE = ["colt-ro635", "rock-river-lar-9", "ak-105"]
# Armas con cargadores exclusivos (tipo de attachment propio).
MAG_ACCEPTS_OVERRIDE = {"armalite-ar-10": ["ar10"]}
# AR clasicas sin riel para miras (carry handle fijo).
NO_OPTIC = {"car-15", "colt-ro635", "diemaco-c7", "m16a2", "m16a1", "xm16e1"}

# Escalas base por grupo de attachment (se afinan a ojo en las vistas armadas).
SCALE = {
    "ak-mags": 0.34,
    "ar-mags": 0.36,
    "ar10-mags": 0.36,
    "ar-backgrips": 0.23,
    "ar-frontgrips": 0.24,
    "glock-mags": 0.42,
    "glock-custom-mags": 0.42,
    "glock-sights": 0.28,
    "glock-switches": 0.16,
    "optics": 0.35,
}


def load_alpha(path):
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    al = a[:, :, 3] > 128
    return al


def contours(al):
    H, W = al.shape
    anyc = al.any(axis=0)
    top = np.where(anyc, np.argmax(al, axis=0), -1)
    bot = np.where(anyc, H - 1 - np.argmax(al[::-1, :], axis=0), -1)
    return top, bot


def anchor_mag_rifle(al):
    """AR: anclar delante del hueco del guardamonte (hole), si existe."""
    H, W = al.shape
    top, bot = contours(al)
    from scipy import ndimage
    lab, n = ndimage.label(~al)
    border = set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1])
    best = None
    for k in range(1, n + 1):
        if k in border:
            continue
        m = lab == k
        area = int(m.sum())
        if area < 20:
            continue
        ys, xs = np.where(m)
        cy = ys.mean() / H
        cx = xs.mean() / W
        if cy > 0.40 and 0.18 < cx < 0.58:
            if best is None or area > best[0]:
                best = (area, int(xs.max()), int(ys.max()))
    if best:
        x = min(W - 2, best[1] + max(2, int(0.012 * W)))
        y = int(bot[x]) if bot[x] >= 0 else int(0.62 * H)
        return [x, max(0, y + 2)]
    lo, hi = int(0.32 * W), int(0.48 * W)
    xs = np.arange(lo, hi)
    vals = np.where(bot[xs] >= 0, bot[xs], 0)
    x = int(xs[int(np.argmax(vals))])
    y = int(bot[x]) if bot[x] >= 0 else int(0.6 * H)
    return [x, max(0, y - 2)]


def anchor_mag_ak(al):
    H, W = al.shape
    top, bot = contours(al)
    lo, hi = int(0.20 * W), int(0.40 * W)
    xs = np.arange(lo, hi)
    vals = np.where(bot[xs] >= 0, bot[xs], 0)
    xg = int(xs[int(np.argmax(vals))])
    x = min(int(0.45 * W), xg + int(0.05 * W))
    y = int(bot[x]) if bot[x] >= 0 else int(0.45 * H)
    return [x, max(0, y + 2)]


def anchor_mag_pistol(al):
    H, W = al.shape
    top, bot = contours(al)
    hi = int(0.45 * W)
    xs = np.arange(0, hi)
    vals = np.where(bot[xs] >= 0, bot[xs], 0)
    my = int(vals.max())
    cols = xs[vals >= my - 1]
    cx = int(round(float(cols.mean())))
    return [cx, max(0, my - 3)]


def anchor_optic_rifle(al):
    H, W = al.shape
    top, bot = contours(al)
    lo, hi = int(0.30 * W), int(0.50 * W)
    xs = np.arange(lo, hi)
    vals = np.where(top[xs] >= 0, top[xs], H)
    mn = int(vals.min())
    cols = xs[vals <= mn + 1]
    cx = int(round(float(cols.mean())))
    return [cx, max(0, mn)]


def anchor_optic_pistol(al):
    H, W = al.shape
    top, bot = contours(al)
    x = int(round(0.17 * W))
    seg = top[max(0, x - 2):x + 3]
    seg = seg[seg >= 0]
    y = int(seg.min()) if len(seg) else 0
    return [x, max(0, y)]


def anchor_backgrip_ar(al):
    """Centro de la empuñadura existente, en la parte superior de la nueva."""
    H, W = al.shape
    top, bot = contours(al)
    lo, hi = int(0.04 * W), int(0.30 * W)
    seg = bot[lo:hi]
    if len(seg) == 0 or seg.max() < 0:
        return [int(round(0.20 * W)), int(round(0.60 * H))]
    mx = int(seg.max())
    xs = np.where(seg >= mx - 1)[0] + lo
    cx = int(round(float(xs.mean())))
    return [cx, mx + 2]


def anchor_switch_glock(al, optic):
    """Centro del selector en la parte trasera de la corredera Glock."""
    H, W = al.shape
    ox, oy = optic
    cx = int(round(ox - 0.035 * W))
    cy = int(round(oy + 20))
    return [max(0, cx), max(0, cy)]


def grip_bottom_anchor(al):
    """Ancla en el centro de la base de la empuñadura (para alinear el grip nuevo)."""
    H, W = al.shape
    ys, xs = np.where(al)
    if len(ys) == 0:
        return [0.5, 1.0]
    bot = int(ys.max())
    band = al[max(0, bot - 1):bot + 1]
    cols = np.where(band.any(0))[0]
    if len(cols) == 0:
        return [0.5, 1.0]
    return [float(cols.mean()) / W, 1.0]


def anchor_frontgrip_ar(al):
    """Punto bajo el guardamanos para la empuñadura delantera."""
    H, W = al.shape
    top, bot = contours(al)
    x = int(round(0.58 * W))
    if bot[x] < 0:
        for d in range(1, 30):
            if x + d < W and bot[x + d] >= 0:
                x += d
                break
            if x - d >= 0 and bot[x - d] >= 0:
                x -= d
                break
    y = int(bot[x]) if bot[x] >= 0 else int(round(0.50 * H))
    return [x, max(0, y - 1)]


def anchor_stock(al):
    H, W = al.shape
    cols = al[:, :4]
    ys, xs = np.where(cols)
    if len(ys) == 0:
        return None
    return [1, int(round(float(ys.mean())))]


def mask_top_center(al):
    H, W = al.shape
    rows = np.where(al.any(axis=1))[0]
    if len(rows) == 0:
        return [0.5, 0.0]
    y0 = rows[0]
    xs = np.where(al[y0:y0 + 3, :].any(axis=0))[0]
    return [float(xs.mean()) / W, 0.0]


def mask_bottom_center(al):
    H, W = al.shape
    rows = np.where(al.any(axis=1))[0]
    if len(rows) == 0:
        return [0.5, 1.0]
    y1 = rows[-1]
    xs = np.where(al[y1 - 2:y1 + 1, :].any(axis=0))[0]
    return [float(xs.mean()) / W, float(y1) / H]


def attachment_kind_and_types(src_out, name):
    if src_out.endswith("ar-backgrips"):
        return "backgrip", ["ar-backgrip"], "front"
    if src_out.endswith("ar-frontgrips"):
        return "frontgrip", ["ar-frontgrip"], "front"
    if src_out.endswith("ak-mags"):
        return "mag", ["ak762"], "back"
    if src_out.endswith("ar-mags"):
        return "mag", ["ar556"], "back"
    if src_out.endswith("ar10-mags"):
        return "mag", ["ar10"], "back"
    if src_out.endswith("glock-mags") or src_out.endswith("glock-custom-mags"):
        # Todos los cargadores van DETRAS del arma (el grip tapa la parte de arriba).
        return "mag", ["glock9"], "back"
    if src_out.endswith("glock-switches"):
        return "switch", ["glock-switch"], "front"
    if src_out.endswith("glock-sights"):
        return "optic", ["glock-sight"], "front"
    if src_out.endswith("optics"):
        return "optic", ["picatinny"], "front"
    return "misc", [], "front"


def pretty(name):
    s = name.replace("-", " ").replace("_", " ")
    return " ".join(w.upper() if w in ("ak", "ar", "ar10", "akm", "rpk", "hk", "cz", "sw", "sig", "fde", "mlok", "fsp", "dmr", "smoke") else w.capitalize() for w in s.split())


# Armas que no aceptan cargadores drum (se filtran por id de attachment).
SIN_DRUMS = ["saiga-mk", "saiga-12", "saiga-5-45"]


# --- Geometria para colocar cargadores DETRAS del arma ----------------------
_src_dir = os.path.join(ROOT, "unsorted")
_geo_cache = {}
_mask_cache = {}


def weapon_geo(png_rel):
    if png_rel in _geo_cache:
        return _geo_cache[png_rel]
    al = load_alpha(os.path.join(_src_dir, png_rel))
    H, W = al.shape
    anyc = al.any(0)
    bot = np.where(anyc, H - 1 - np.argmax(al[::-1, :], 0), -1)
    yy = np.arange(H)[:, None]
    leak = (~al) & ((bot[None, :] < 0) | (yy < bot[None, :]))
    g = {"H": H, "W": W, "al": al, "bot": bot, "leak": leak}
    _geo_cache[png_rel] = g
    return g


def att_mask(a, sc):
    key = (a["png"], round(float(sc), 4))
    if key in _mask_cache:
        return _mask_cache[key]
    im = Image.open(os.path.join(_src_dir, a["png"])).convert("RGBA")
    iw = max(1, round(im.width * sc))
    ih = max(1, round(im.height * sc))
    m = np.array(im.resize((iw, ih), Image.BILINEAR).split()[3]) > 128
    cols = np.where(m.any(0))[0]
    col_top = np.full(iw, -1, dtype=int)
    if len(cols):
        col_top[cols] = np.argmax(m[:, cols], axis=0)
    _mask_cache[key] = (m, iw, ih, col_top)
    return _mask_cache[key]


_PAD = 200


def _pad_geo(geo):
    H, W = geo["H"], geo["W"]
    leak_p = np.zeros((H + 2 * _PAD, W + 2 * _PAD), dtype=bool)
    leak_p[_PAD:_PAD + H, _PAD:_PAD + W] = geo["leak"]
    leak_p[_PAD:_PAD + H, :_PAD] = True
    leak_p[_PAD:_PAD + H, _PAD + W:] = True
    bot_p = np.full(W + 2 * _PAD, -1, dtype=int)
    bot_p[_PAD:_PAD + W] = geo["bot"]
    return leak_p, bot_p


def mag_quality(gp, a, sc, px, py, band_frac=0.08):
    """Devuelve (leak, gap, overlap): pixeles de mag visibles fuera/dentro de huecos
    del arma, hueco vertical entre el arma y la parte superior del mag, y minimo
    solape de la parte superior del mag dentro del arma."""
    leak_p, bot_p = gp
    m, iw, ih, col_top = att_mask(a, sc)
    x0 = int(round(px)) + _PAD
    y0 = int(round(py)) + _PAD
    if x0 < 0 or y0 < 0 or x0 + iw > leak_p.shape[1] or y0 + ih > leak_p.shape[0]:
        return 99999, 99999, -99999
    leak = int((m & leak_p[y0:y0 + ih, x0:x0 + iw]).sum())
    cols = np.where(col_top >= 0)[0]
    if not len(cols):
        return leak, 99999, -99999
    mn = int(col_top[cols].min())
    band = max(2, round(band_frac * ih))
    cols = cols[col_top[cols] <= mn + band]
    xs = int(round(px)) + cols
    tops = int(round(py)) + col_top[cols]
    bots = bot_p[np.clip(xs + _PAD, 0, len(bot_p) - 1)]
    ok = bots >= 0
    if ok.any():
        gap = int(max(0, (tops[ok] - bots[ok] - 1).max()))
        overlap = int((bots[ok] - tops[ok]).min())
    else:
        gap = 99999
        overlap = -99999
    return leak, gap, overlap


def default_mag_placement(wid, w, aid, a):
    """Coloca el mag detras del arma: la parte de arriba entra dentro del grip/magwell
    (sin hueco) y los cargadores extendidos/drums salen por abajo."""
    geo = weapon_geo(w["png"])
    gp = _pad_geo(geo)
    sc = float(a["scale"])
    iw = max(1, round(a["size"][0] * sc))
    ih = max(1, round(a["size"][1] * sc))
    fam = w["family"]
    wa = w["anchors"]["mag"]
    W, H, bot = geo["W"], geo["H"], geo["bot"]
    ax, ay = a["anchor"]
    px = wa[0] - ax * iw
    if fam in ("glock", "pistols"):
        lo = max(0, int(wa[0] - 0.3 * W))
        hi = min(W, int(wa[0] + 0.3 * W) + 1)
        seg = bot[lo:hi]
        grip_bottom = int(seg.max()) if len(seg) else H - 1
        ref = None
        for aid2, a2 in (a.get("_refs") or {}).items():
            ref = a2
            break
        ref_h = round(ref["size"][1] * ref["scale"]) if ref else round(0.48 * H)
        out = 4
        anchor_y = grip_bottom + out + max(0, ih - ref_h)
        py = anchor_y - ay * ih
        target_overlap = 4
    else:
        _m, iw2, ih2, col_top = att_mask(a, sc)
        cols = np.where(col_top >= 0)[0]
        mn = int(col_top[cols].min())
        band = max(2, round(0.08 * ih))
        cols = cols[col_top[cols] <= mn + band]
        xs = int(round(px)) + cols
        bots = bot[np.clip(xs, 0, W - 1)]
        ok = (xs >= 0) & (xs < W) & (bots >= 0)
        max_py = int((bots[ok] - col_top[cols][ok]).min()) if ok.any() else int(wa[1])
        target_overlap = 3
        py = max_py - target_overlap
    px = float(round(px, 1))
    py = float(round(py, 1))
    leak, gap, overlap = mag_quality(gp, a, sc, px, py)
    if leak == 0 and gap == 0 and overlap >= target_overlap:
        return px, py, sc
    rx = (-25, 36) if fam in ("glock", "pistols") else (-15, 46)
    ry = (-12, 16) if fam in ("glock", "pistols") else (-12, 19)
    best = None
    done = False
    for d in range(0, 61):
        for dx in range(max(rx[0], -d), min(rx[1], d) + 1):
            ady = d - abs(dx)
            dys = [0] if ady == 0 else [ady, -ady]
            for dy in dys:
                if not (ry[0] <= dy < ry[1]):
                    continue
                cx = round(px + dx)
                cy = round(py + dy)
                l2, g2, o2 = mag_quality(gp, a, sc, cx, cy)
                score = l2 * 100000 + g2 * 2000 + max(0, target_overlap - o2) * 3 + abs(dx) * 0.6 + abs(dy) * 0.4
                if best is None or score < best[0]:
                    best = (score, cx, cy)
                if l2 == 0 and g2 == 0 and o2 >= target_overlap:
                    done = True
                    break
            if done:
                break
        if done:
            break
    return float(best[1]), float(best[2]), sc


def _old_default(a, anchors, kind, sc):
    iw = max(1, round(a["size"][0] * sc))
    ih = max(1, round(a["size"][1] * sc))
    wa = anchors.get(kind) or [0, 0]
    return round(wa[0] - a["anchor"][0] * iw, 1), round(wa[1] - a["anchor"][1] * ih, 1)


# Plantilla canonica de cargadores AK: copia de los ajustes de zastava-m70
# (anchor mag [99, 54]) para que todas las armas AK compartan el mismo encaje.
AK_MAG_TEMPLATE_ANCHOR = [99, 54]
AK_DRUM_SCALE = 0.50
AK_DRUM_OFFSET_Y = -25
AK_MAG_TEMPLATE = {
    "ak-mag-20-steel": (85.5, 34.0),
    "ak-mag-30-steel": (81.5, 31.0),
    "ak-mag-40-steel": (81.3, 34.0),
    "ak-drum-steel": (67.2, 45.0),
    "ak-mag-20-polymer": (81.6, 36.9),
    "ak-mag-30-polymer": (80.5, 39.4),
    "ak-mag-40-polymer": (81.6, 31.6),
    "ak-drum-polymer": (67.4, 45.0),
    "ak-mag-20-bakelite": (80.2, 32.6),
    "ak-mag-30-bakelite": (78.7, 34.8),
    "ak-mag-40-bakelite": (82.2, 28.3),
    "ak-drum-bakelite": (67.0, 45.0),
}


def ak_mag_scale(aid):
    if "-mag-20-" in aid:
        return 0.46
    if "-mag-30-" in aid:
        return 0.50
    if "-mag-40-" in aid:
        return 0.54
    return 0.34  # drums


# Plantilla canonica AR: posicion/escala fijas para cargadores AR-15 y miras
# de todas las armas AR (el red-dot/polvo quedan a la misma altura en todas).
AR_PLACEMENT_TEMPLATE = {
    "ar-drum-metal": (113, 54, 0.45),
    "ar-drum-polymer": (113, 54, 0.45),
    "ar-drum-fde": (113, 54, 0.45),
    "ar-mag-40-metal": (124, 55, 0.49),
    "ar-mag-40-polymer": (124, 55, 0.49),
    "ar-mag-40-fde": (124, 55, 0.49),
    "ar-mag-30-metal": (125, 54, 0.47),
    "ar-mag-30-polymer": (125, 54, 0.47),
    "ar-mag-30-fde": (125, 54, 0.47),
    "ar-mag-20-metal": (128, 63, 0.45),
    "ar-mag-20-polymer": (128, 63, 0.45),
    "ar-mag-20-fde": (128, 63, 0.45),
    "red-dot-mini": (84, -12, 0.32),
    "acog-4x": (75, -16, 0.26),
    "acog-4x-rail": (71, -14, 0.25),
    "holo-512": (85, -12, 0.22),
    "holo-xps": (75, -9, 0.22),
    "acog-4x-dmr": (63, -11, 0.25),
    "lpvo-1-6x": (54, -9, 0.35),
    "scope-3-9x40": (60, -3, 0.35),
    "scope-6-24x50": (63, -8, 0.35),
}

# Cargadores custom de AR-15 (ar15 mags.webp): todos usan la misma posicion y
# tamano que el cargador AR de 30 balas en cada arma AR.
AR30_CUSTOM_MAGS = {
    "ar-mag-30-crusader", "ar-mag-30-floral", "ar-mag-30-military", "ar-mag-30-leather",
    "ar-mag-30-crusader-ranger", "ar-mag-30-floral-ranger", "ar-mag-30-military-ranger", "ar-mag-30-leather-ranger",
    "ar-mag-30-crusader-compact", "ar-mag-30-floral-compact", "ar-mag-30-military-compact", "ar-mag-30-leather-compact",
}
# Referencia tomada de bcm-recce-16 (weapons-moved.json): la posicion/tamano de
# cada mag custom se calcula como desplazamiento y proporcion respecto al AR Mag 30 normal.
AR30_BASE = {"x": 125.0, "y": 54.0, "size": [45, 104], "scale": 0.47}
AR30_CUSTOM_REF = {
    "ar-mag-30-crusader": (133.8, 48.4, 45, 104, 0.47),
    "ar-mag-30-military": (131.4, 54.0, 52, 100, 0.3636410664960001),
    "ar-mag-30-crusader-ranger": (127.4, 50.0, 80, 117, 0.4268829911040001),
    "ar-mag-30-crusader-compact": (129.8, 54.8, 43, 86, 0.3345497811763201),
    "ar-mag-30-floral-compact": (126.6, 50.0, 45, 104, 0.47),
    "ar-mag-30-leather-compact": (132.2, 46.0, 44, 80, 0.3324086625767917),
}

def ar30_custom_placement(aid, base):
    ref = AR30_CUSTOM_REF.get(aid)
    if not ref:
        return {"x": base["x"], "y": base["y"], "size": list(base["size"]), "scale": base["scale"]}
    x, y, w, h, sc = ref
    dx, dy = x - AR30_BASE["x"], y - AR30_BASE["y"]
    rx, ry = w / AR30_BASE["size"][0], h / AR30_BASE["size"][1]
    sr = sc / AR30_BASE["scale"]
    return {
        "x": round(base["x"] + dx, 1),
        "y": round(base["y"] + dy, 1),
        "size": [max(1, round(base["size"][0] * rx)), max(1, round(base["size"][1] * ry))],
        "scale": round(base["scale"] * sr, 4),
    }


def attachment_subclass(aid, a):
    if a["kind"] != "mag":
        return ""
    fam = a.get("family", "")
    low = aid.lower()
    if "drum" in low or "drum" in fam.lower():
        return "drum"
    if fam == "mags personalizados glock":
        return "custom"
    m = re.search(r"-(20|30|40)-", aid)
    if m:
        return "mag" + m.group(1)
    if "-short-" in aid:
        return "short"
    if "-std-" in aid:
        return "std"
    if "-ext-" in aid:
        return "ext"
    return "mag"


def _norm_placement(a, sc, x, y):
    sc = round(float(sc), 4)
    iw = max(1, round(a["size"][0] * sc))
    ih = max(1, round(a["size"][1] * sc))
    return {"x": round(float(x), 1), "y": round(float(y), 1),
            "size": [iw, ih], "scale": sc}


def apply_placement_references(wid, w, attachments, refs):
    """Aplica las referencias movidas en anchor-check sobre los defaults del arma.
    Los placements movidos se usan exactos; el resto de accesorios del mismo tipo
    en el arma reciben la mediana local (dx,dy de ancla y factor de escala) y,
    si el arma no tiene movimientos propios, la mediana global por tipo+subtipo."""
    moved = (refs.get("moved") or {}).get(wid) or {}
    local = (refs.get("localRefs") or {}).get(wid) or {}
    glob = refs.get("globalRefs") or {}
    defaults = build_placements(wid, w, attachments, {})
    out = {}
    for aid, q in defaults.items():
        a = attachments.get(aid)
        if not a:
            continue
        if aid in moved:
            p = moved[aid]
            out[aid] = _norm_placement(a, p.get("scale", q["scale"]), p.get("x", q["x"]), p.get("y", q["y"]))
            continue
        ref = local.get(a["kind"])
        if not ref:
            typ = (a.get("types") or [""])[0]
            ref = glob.get(f"{typ}|{a['kind']}|{attachment_subclass(aid, a)}")
        if not ref:
            continue
        dx = float(ref.get("dx", 0)); dy = float(ref.get("dy", 0)); sr = float(ref.get("sr", 1))
        ax = q["x"] + a["anchor"][0] * q["size"][0]
        ay = q["y"] + a["anchor"][1] * q["size"][1]
        sc = round(float(q["scale"]) * sr, 4)
        iw = max(1, round(a["size"][0] * sc))
        ih = max(1, round(a["size"][1] * sc))
        x = ax + dx - a["anchor"][0] * iw
        y = ay + dy - a["anchor"][1] * ih
        out[aid] = {"x": round(x, 1), "y": round(y, 1), "size": [iw, ih], "scale": sc}
    return out


def _att_touches(weapon_alpha, a, pl):
    """True si la silueta del accesorio en ese placement toca pixeles del arma."""
    H, W = weapon_alpha.shape
    sc = float(pl.get("scale", a["scale"]))
    m, iw, ih, _ = att_mask(a, sc)
    x0, y0 = int(round(pl["x"])), int(round(pl["y"]))
    xa, ya = max(0, x0), max(0, y0)
    xb, yb = min(W, x0 + iw), min(H, y0 + ih)
    if xa >= xb or ya >= yb:
        return False
    sub = m[ya - y0:yb - y0, xa - x0:xb - x0]
    return bool((sub & weapon_alpha[ya:yb, xa:xb]).any())


def normalize_placements(wid, w, attachments, pls):
    """Corrige placements heredados que no encajan bien en su arma:
    - Glocks y pistolas: todas las piezas (cargadores, miras y selectores) usan
      la colocacion automatica, para que todos los accesorios sean consistentes
      entre las 12 Glocks y las 12 pistolas.
    - AK: los tambores usan la colocacion automatica (misma escala y boca) y
      cualquier cargador normal con escala fuera de rango se vuelve al default.
    - AR: las empunaduras que no tocan el arma y los cargadores de 20 balas con
      hueco se reajustan al default o al desplazamiento de su cargador de 30.
    """
    fam = w.get("family")
    pure = build_placements(wid, w, attachments, {})
    if fam in ("glock", "pistols"):
        return pure
    if fam == "ak":
        for aid in list(pls.keys()):
            a = attachments.get(aid)
            q = pure.get(aid)
            if not a or not q or a["kind"] != "mag":
                continue
            if "drum" in aid.lower():
                pls[aid] = q
            else:
                r = pls[aid]["size"][0] / max(1, q["size"][0])
                if r > 1.25 or r < 0.8:
                    pls[aid] = q
        return pls
    if fam == "ar":
        alpha = weapon_geo(w["png"])["al"]
        for aid in list(pls.keys()):
            a = attachments.get(aid)
            q = pure.get(aid)
            if not a or not q:
                continue
            if a["kind"] in ("backgrip", "frontgrip"):
                if not _att_touches(alpha, a, pls[aid]):
                    pls[aid] = q
                continue
            if a["kind"] == "mag" and aid.startswith("ar-mag-20-"):
                p = pls[aid]
                gp = _pad_geo(weapon_geo(w["png"]))
                leak, gap, overlap = mag_quality(gp, a, p.get("scale", a["scale"]), p["x"], p["y"])
                if gap > 0:
                    b30 = pls.get("ar-mag-30-metal")
                    if b30:
                        dx = b30["x"] - AR30_BASE["x"]
                        dy = b30["y"] - AR30_BASE["y"]
                        cand = {"x": round(q["x"] + dx, 1), "y": round(q["y"] + dy, 1),
                                "size": list(q["size"]), "scale": q["scale"]}
                        l2, g2, o2 = mag_quality(gp, a, cand["scale"], cand["x"], cand["y"])
                        if g2 < gap:
                            pls[aid] = cand
        return pls
    return pls


def build_placements(wid, w, attachments, prev, reset=False):
    """Un bloque por attachment compatible: posicion [x, y] relativa al PNG del arma,
    size [w, h] en pixeles del arma y scale propio. Cada cargador/mira tiene el suyo.
    Respeta posiciones/escalas ajustadas a mano (cualquier placement que no sea el
    default anterior se conserva tal cual)."""
    anchors = w["anchors"]
    accepts = w["accepts"]
    exclude = set(w.get("exclude") or [])
    prev = prev if isinstance(prev, dict) else {}
    prev_p = prev.get("placements") if isinstance(prev.get("placements"), dict) else {}
    prev_ov = prev.get("attachOverrides") if isinstance(prev.get("attachOverrides"), dict) else {}
    prev_an = prev.get("anchors") if isinstance(prev.get("anchors"), dict) else None
    base = dict(anchors)
    # JSON viejo: el arrastre movia el anclaje del arma compartido.
    if not prev_p and isinstance(prev_an, dict):
        for k in ("mag", "stock", "optic"):
            if k in prev_an and prev_an[k] != anchors.get(k):
                base[k] = prev_an[k]
    std_ref = attachments.get("glock-mag-std-black")
    out = {}
    for aid, a in attachments.items():
        if aid in exclude:
            continue
        kind = a["kind"]
        acc = accepts.get(kind) or []
        if not acc or not any(t in acc for t in a["types"]):
            continue
        pe = prev_p.get(aid) if isinstance(prev_p, dict) else None
        ov = prev_ov.get(aid) if isinstance(prev_ov, dict) else None
        has_pe = isinstance(pe, dict) and "x" in pe and "y" in pe
        # Cargadores custom AR de 30: copia exacta del AR Mag 30 de esta arma.
        if w.get("family") == "ar" and aid in AR30_CUSTOM_MAGS:
            out[aid] = ar30_custom_placement(aid, out.get("ar-mag-30-metal") or AR30_BASE)
            continue
        # Plantilla AR: misma posicion/escala para todas las armas AR.
        if w.get("family") == "ar" and aid in AR_PLACEMENT_TEMPLATE:
            tx, ty, ts = AR_PLACEMENT_TEMPLATE[aid]
            sc = ts
            iw = max(1, round(a["size"][0] * sc))
            ih = max(1, round(a["size"][1] * sc))
            out[aid] = {"x": float(tx), "y": float(ty), "size": [iw, ih], "scale": round(sc, 4)}
            continue
        # Selector Glock: posicion fija desde el ancla de la corredera.
        if kind == "switch":
            sc = float(a["scale"])
            iw = max(1, round(a["size"][0] * sc))
            ih = max(1, round(a["size"][1] * sc))
            wa = anchors.get("switch") or [0, 0]
            x = wa[0] - a["anchor"][0] * iw
            y = wa[1] - a["anchor"][1] * ih
            out[aid] = {"x": round(x, 1), "y": round(y, 1), "size": [iw, ih], "scale": round(sc, 4)}
            continue
        # Empunaduras AR (front grip / back grip): posicion fija desde el ancla del arma.
        if kind in ("backgrip", "frontgrip"):
            sc = float(a["scale"])
            iw = max(1, round(a["size"][0] * sc))
            ih = max(1, round(a["size"][1] * sc))
            wa = anchors.get(kind) or [0, 0]
            x = wa[0] - a["anchor"][0] * iw
            y = wa[1] - a["anchor"][1] * ih
            out[aid] = {"x": round(x, 1), "y": round(y, 1), "size": [iw, ih], "scale": round(sc, 4)}
            continue
        if kind != "mag":
            # Miras/culatas: no cambian; conservar su bloque si existe.
            if has_pe:
                sc = float(pe.get("scale", a["scale"]))
                x, y = float(pe["x"]), float(pe["y"])
            else:
                ov = ov or {}
                sc = float(a["scale"]) * float(ov.get("scale", 1.0))
                iw0 = max(1, round(a["size"][0] * sc))
                ih0 = max(1, round(a["size"][1] * sc))
                wa = base.get(kind) or [0, 0]
                x = wa[0] - (a["anchor"][0] + float(ov.get("ax", 0))) * iw0 + float(ov.get("dx", 0))
                y = wa[1] - (a["anchor"][1] + float(ov.get("ay", 0))) * ih0 + float(ov.get("dy", 0))
            iw = max(1, round(a["size"][0] * sc))
            ih = max(1, round(a["size"][1] * sc))
            out[aid] = {"x": round(x, 1), "y": round(y, 1), "size": [iw, ih], "scale": round(sc, 4)}
            continue
        # Cargadores AK: plantilla unica (zastava-m70) para todas las armas AK.
        if w.get("family") == "ak" and aid in AK_MAG_TEMPLATE:
            tx, ty = AK_MAG_TEMPLATE[aid]
            wa = anchors.get("mag") or [0, 0]
            x = wa[0] + (tx - AK_MAG_TEMPLATE_ANCHOR[0])
            y = wa[1] + (ty - AK_MAG_TEMPLATE_ANCHOR[1])
            sc = ak_mag_scale(aid)
            iw = max(1, round(a["size"][0] * sc))
            ih = max(1, round(a["size"][1] * sc))
            out[aid] = {"x": round(x, 1), "y": round(y, 1), "size": [iw, ih], "scale": round(sc, 4)}
            continue
        # AK drums nuevos (AK drums.webp): misma boca que los drums existentes.
        if w.get("family") == "ak" and str(aid).startswith("ak-drum-"):
            sc = AK_DRUM_SCALE
            iw = max(1, round(a["size"][0] * sc))
            ih = max(1, round(a["size"][1] * sc))
            wa = anchors.get("mag") or [0, 0]
            x = wa[0] - float(a["anchor"][0]) * iw
            y = wa[1] + AK_DRUM_OFFSET_Y
            out[aid] = {"x": round(x, 1), "y": round(y, 1), "size": [iw, ih], "scale": round(sc, 4)}
            continue
        # Cargadores: decidir si el bloque previo fue ajuste manual o default viejo.
        hand = False
        if has_pe and not reset:
            sc0 = float(a["scale"])
            use_an = prev_an if isinstance(prev_an, dict) else anchors
            ox, oy = _old_default(a, use_an, kind, sc0)
            same = (abs(float(pe["x"]) - ox) <= 0.35 and abs(float(pe["y"]) - oy) <= 0.35
                    and abs(float(pe.get("scale", sc0)) - sc0) <= 0.002)
            hand = not same
        if hand:
            sc = float(pe.get("scale", a["scale"]))
            x, y = float(pe["x"]), float(pe["y"])
        elif isinstance(ov, dict) and ov and not has_pe:
            # Overrides de la version vieja: conservar como ajuste manual.
            sc = float(a["scale"]) * float(ov.get("scale", 1.0))
            iw0 = max(1, round(a["size"][0] * sc))
            ih0 = max(1, round(a["size"][1] * sc))
            wa = base.get(kind) or [0, 0]
            x = wa[0] - (a["anchor"][0] + float(ov.get("ax", 0))) * iw0 + float(ov.get("dx", 0))
            y = wa[1] - (a["anchor"][1] + float(ov.get("ay", 0))) * ih0 + float(ov.get("dy", 0))
        else:
            a2 = dict(a)
            if std_ref:
                a2["_refs"] = {"glock-mag-std-black": std_ref}
            x, y, sc = default_mag_placement(wid, w, aid, a2)
        iw = max(1, round(a["size"][0] * sc))
        ih = max(1, round(a["size"][1] * sc))
        out[aid] = {"x": round(x, 1), "y": round(y, 1), "size": [iw, ih], "scale": round(sc, 4)}
    return out


def main(reset=False):
    cfg = json.load(open(os.path.join(SHEETS, "sheets.json"), encoding="utf-8"))
    old = {}
    if os.path.exists(OUT_JSON) and not reset:
        try:
            old = json.load(open(OUT_JSON, encoding="utf-8"))
        except Exception:
            old = {}
    old_w = old.get("weapons", {})
    old_a = old.get("attachments", {})
    names, old_of, _renames = load_real_names()
    overrides = {}
    ovp = os.path.join(SHEETS, "anchors-overrides.json")
    if os.path.exists(ovp):
        overrides = json.load(open(ovp, encoding="utf-8"))
    placement_refs = None
    refp = os.path.join(SHEETS, "placement-references.json")
    if os.path.exists(refp):
        placement_refs = json.load(open(refp, encoding="utf-8"))

    weapons = {}
    attachments = {}
    prevs = {}
    for sh in cfg["sheets"]:
        out = sh["out"]
        for name in sh["names"]:
            png = os.path.join(ROOT, "unsorted", out, name + ".png")
            if not os.path.exists(png):
                print("FALTA PNG", png)
                continue
            al = load_alpha(png)
            H, W = al.shape
            rel = "guns/" + out + "/" + name + ".png" if out.startswith("attachments/") else out.replace("guns/", "guns/") + "/" + name + ".png"
            rel = out + "/" + name + ".png"
            if out.startswith("guns/attachments"):
                kind, types, layer = attachment_kind_and_types(out, name)
                if kind == "backgrip":
                    ax, ay = grip_bottom_anchor(al)
                elif kind == "frontgrip":
                    ax, ay = 0.5, 0.0
                elif kind == "switch":
                    ax, ay = 0.5, 0.5
                elif kind == "mag" and "glock-mags" not in out and "glock-custom-mags" not in out:
                    ax, ay = mask_top_center(al)
                else:
                    ax, ay = mask_bottom_center(al)
                sheet = os.path.basename(out)
                prev = old_a.get(name, {})
                fixed = kind in ("backgrip", "frontgrip", "switch")
                anchor = [round(ax, 4), round(ay, 4)] if fixed else prev.get("anchor", [round(ax, 4), round(ay, 4)])
                scale = SCALE.get(sheet, 0.35) if fixed else prev.get("scale", SCALE.get(sheet, 0.35))
                attachments[name] = {
                    "name": pretty(name),
                    "kind": kind,
                    "types": types,
                    "family": sh["file"].replace(".webp", ""),
                    "png": rel,
                    "size": [W, H],
                    "anchor": anchor,
                    "scale": scale,
                    "layer": layer,
                }
                continue
            fam = out.replace("guns/", "")
            fam = {"pistols": "pistols"}.get(fam, fam)
            if fam not in FAMILIES:
                fam = "ak" if "/ak" in out else "ar" if "/ar" in out else "glock" if "glock" in out else "pistols"
            if fam == "ak":
                mag = anchor_mag_ak(al)
                optic = anchor_optic_rifle(al)
            elif fam == "ar":
                mag = anchor_mag_rifle(al)
                optic = anchor_optic_rifle(al)
            else:
                mag = anchor_mag_pistol(al)
                optic = anchor_optic_pistol(al)
            stock = anchor_stock(al)
            accepts = {k: list(v) for k, v in FAMILIES[fam]["accepts"].items()}
            if name in NO_OPTIC:
                accepts["optic"] = []
            motivo_parts = []
            if name in MAG_EN_SPRITE:
                motivo_parts.append("cargador ya dibujado en el sprite base")
                accepts["mag"] = []
            if name in MAG_ACCEPTS_OVERRIDE:
                accepts["mag"] = list(MAG_ACCEPTS_OVERRIDE[name])
            anchors = {"mag": mag, "stock": stock, "optic": optic}
            if fam == "ar":
                anchors["backgrip"] = anchor_backgrip_ar(al)
                anchors["frontgrip"] = anchor_frontgrip_ar(al)
            if fam == "glock":
                anchors["switch"] = anchor_switch_glock(al, optic)
            if name in overrides:
                for k, v in overrides[name].get("anchors", {}).items():
                    anchors[k] = v
            # El JSON viejo podia usar el id anterior: migrar segura/motivo/overrides.
            prev = old_w.get(name) or old_w.get(old_of.get(name, ""), {})
            segura = prev.get("segura")
            motivo = prev.get("motivo", "")
            # El motivo "nombre dudoso" ya no aplica: todas tienen nombre real.
            kept = [p for p in motivo.split("; ") if p and not p.startswith("nombre dudoso")
                    and not (p == "cargador ya dibujado en el sprite base" and name not in MAG_EN_SPRITE)]
            motivo = "; ".join(kept)
            if segura is None or (prev.get("segura") is False and not kept):
                segura = len(motivo_parts) == 0
                motivo = "; ".join(motivo_parts)
            # Solo forzar si el usuario no guardo ya una marca propia.
            if name in FORZAR_NO_SEGURA and prev.get("segura") is None:
                segura = False
                motivo = FORZAR_NO_SEGURA[name]
            entry = {
                "name": names.get(name, prev.get("name", pretty(name))),
                "family": fam,
                "png": rel,
                "size": [W, H],
                "anchors": anchors,
                "accepts": accepts,
                "segura": bool(segura),
                "motivo": motivo,
            }
            weapons[name] = entry
            prevs[name] = prev

    # Cargadores drum prohibidos para las Saiga (solo los que serian compatibles).
    for wid in SIN_DRUMS:
        w = weapons.get(wid)
        if not w:
            continue
        acc = set(w["accepts"].get("mag") or [])
        if not acc:
            continue
        drum_ids = sorted(aid for aid, a in attachments.items()
                          if a["kind"] == "mag" and "drum" in aid.lower()
                          and any(t in acc for t in a["types"]))
        if drum_ids:
            w["exclude"] = drum_ids

    # Cada cargador/mira tiene su propio bloque: posicion, tamano y escala.
    # Los cargadores se colocan DETRAS del arma; los defaults se calculan con la
    # silueta real y los ajustes hechos a mano se conservan.
    for wid, w in weapons.items():
        pls = build_placements(wid, w, attachments, prevs.get(wid, {}), reset)
        if placement_refs:
            pls.update(apply_placement_references(wid, w, attachments, placement_refs))
        # Los cargadores custom AR-15 siguen al AR Mag 30 normal de cada arma,
        # con los ajustes de referencia de bcm-recce-16 salvo movimiento propio.
        moved_w = ((placement_refs or {}).get("moved") or {}).get(wid) or {}
        ref30 = pls.get("ar-mag-30-metal")
        if ref30:
            for cid in AR30_CUSTOM_MAGS:
                if cid in pls and cid not in moved_w:
                    pls[cid] = ar30_custom_placement(cid, ref30)
        pls = normalize_placements(wid, w, attachments, pls)
        w["placements"] = pls

    # Revision de huecos: solo informa, no modifica nada.
    gap_issues = []
    leak_issues = []
    for wid, w in weapons.items():
        if w["accepts"].get("mag"):
            gp = _pad_geo(weapon_geo(w["png"]))
        for aid, pl in w["placements"].items():
            a = attachments.get(aid)
            if not a or a["kind"] != "mag":
                continue
            leak, gap, overlap = mag_quality(gp, a, pl["scale"], pl["x"], pl["y"])
            if gap > 0:
                gap_issues.append({"weapon": wid, "name": w["name"], "attachment": aid, "gap": gap})
            if leak > 0:
                leak_issues.append({"weapon": wid, "name": w["name"], "attachment": aid, "leak": leak})

    data = {
        "version": 3,
        "updated": datetime.datetime.now().isoformat(timespec="seconds"),
        "notes": "weapons[wid].placements[attId] = {x, y, size:[w,h], scale} in weapon PNG pixels (top-left of the attachment). Each magazine/sight has its own separate placement. Magazines (all families and drums) are drawn BEHIND the weapon (layer back); sights stay in front. anchors is only the base used to build defaults. attachments[attId].anchor is normalized [0..1] in its PNG.",
        "families": FAMILIES,
        "weapons": weapons,
        "attachments": attachments,
    }
    json.dump(data, open(OUT_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(ROOT, "weapons-data.js"), "w", encoding="utf-8") as f:
        f.write("/* Generado por scripts/tools/weapon-attachments/build_weapons_json.py */\nwindow.WEAPONS_DATA = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print("weapons:", len(weapons), "attachments:", len(attachments), "->", OUT_JSON)
    print("seguras:", sum(1 for w in weapons.values() if w["segura"]), "no seguras:", sum(1 for w in weapons.values() if not w["segura"]))
    print("mag gaps:", len(gap_issues), "weapons:", sorted(set(i["weapon"] for i in gap_issues)))
    print("mag leaks:", len(leak_issues), "weapons:", sorted(set(i["weapon"] for i in leak_issues)))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--reset", action="store_true")
    a = ap.parse_args()
    main(a.reset)
