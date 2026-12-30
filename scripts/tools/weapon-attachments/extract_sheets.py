"""Corta las hojas de weapon-sheets/ en PNG transparentes por item.

Uso:
  python scripts/tools/weapon-attachments/extract_sheets.py [--only FAMILIA] [--preview]

Configuracion en weapon-sheets/sheets.json: una entrada por hoja con cols, rows,
bg (green|magenta), out (carpeta de salida relativa a unsorted/) y names
(ordenados izquierda->derecha, arriba->abajo SEGUN LA IMAGEN, no por posicion).
Cada nombre se asigna mirando la hoja: la lista names es la fuente de verdad y
se puede reordenar sin depender de la posicion en el grid.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
SHEETS_DIR = os.path.join(ROOT, "weapon-sheets")
OUT_ROOT = os.path.join(ROOT, "unsorted")


def cut_cell(cell, bg):
    """Devuelve RGBA recortado con el fondo de color eliminado y sin halo."""
    a = np.array(cell.convert("RGB")).astype(np.float32)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    if bg == "magenta":
        s = np.minimum(r, b) - g  # magenta: r,b altos, g bajo
        base = (r + b) / 2.0
    else:  # green
        s = g - np.maximum(r, b)
        base = g
    # alpha: 1 dentro del objeto, 0 en el fondo; bordes anti-alias parciales
    alpha = np.clip(1.0 - s / 240.0, 0.0, 1.0)
    mask = alpha > 0.35
    lab, n = ndimage.label(mask)
    keep = np.zeros_like(mask)
    for k in range(1, n + 1):
        m = lab == k
        if m.sum() >= 12:
            keep |= m
    alpha = np.where(keep, alpha, 0.0)
    # quitar tinte del fondo en bordes: P = alpha*F + (1-alpha)*B
    out = a.copy()
    edge = (alpha > 0) & (alpha < 0.999)
    af = np.clip(alpha, 1e-3, 1.0)
    if bg == "magenta":
        bgc = np.array([252.0, 0.0, 252.0])
    else:
        bgc = np.array([0.0, 252.0, 0.0])
    f = (a - (1.0 - alpha[:, :, None]) * bgc[None, None, :]) / af[:, :, None]
    f = np.clip(f, 0, 255)
    out[edge] = f[edge]
    rgba = np.dstack([out.astype(np.uint8), (alpha * 255).astype(np.uint8)])
    img = Image.fromarray(rgba, "RGBA")
    bbox = img.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        img = img.crop((max(0, x0 - 2), max(0, y0 - 2), min(img.width, x1 + 2), min(img.height, y1 + 2)))
    return img


def run(only=None, preview=False):
    cfg = json.load(open(os.path.join(SHEETS_DIR, "sheets.json"), encoding="utf-8"))
    made = []
    for sh in cfg["sheets"]:
        if only and only.lower() not in (sh["file"] + " " + sh["out"]).lower():
            continue
        src = os.path.join(SHEETS_DIR, sh["file"])
        if not os.path.exists(src):
            print("FALTA hoja:", sh["file"])
            continue
        im = Image.open(src)
        W, H = im.size
        cols, rows = sh["cols"], sh["rows"]
        names = sh["names"]
        if len(names) != cols * rows:
            raise SystemExit(f"{sh['file']}: names={len(names)} != {cols}x{rows}")
        out_dir = os.path.join(OUT_ROOT, sh["out"])
        os.makedirs(out_dir, exist_ok=True)
        bg = sh.get("bg", "green")
        made_sheet = []
        for i, name in enumerate(names):
            c, r = i % cols, i // cols
            cell = im.crop((round(c * W / cols), round(r * H / rows), round((c + 1) * W / cols), round((r + 1) * H / rows)))
            img = cut_cell(cell, bg)
            # Hojas de alta resolucion (p.ej. una sola arma grande): reducir al ancho de las demas.
            if sh.get("width") and img.width != int(sh["width"]):
                w = int(sh["width"])
                img = img.resize((w, max(1, round(img.height * w / img.width))), Image.LANCZOS)
            dest = os.path.join(out_dir, name + ".png")
            img.save(dest, optimize=True)
            made.append(dest)
            made_sheet.append((name, img))
        if preview:
            prev = os.path.join(SHEETS_DIR, "_preview", sh["out"].replace("/", "_") + ".jpg")
            os.makedirs(os.path.dirname(prev), exist_ok=True)
            cw, ch = 360, 260
            sheet = Image.new("RGB", (cw * 4, ch * ((len(made_sheet) + 3) // 4)), (245, 245, 245))
            from PIL import ImageDraw, ImageFont
            d = ImageDraw.Draw(sheet)
            try:
                font = ImageFont.truetype("arialbd.ttf", 20)
            except Exception:
                font = ImageFont.load_default()
            for j, (name, img) in enumerate(made_sheet):
                c, r = j % 4, j // 4
                sc = min((cw - 12) / img.width, (ch - 32) / img.height)
                p = img.resize((max(1, int(img.width * sc)), max(1, int(img.height * sc))), Image.LANCZOS)
                sheet.paste(p, (c * cw + 6, r * ch + 28), p)
                d.text((c * cw + 6, r * ch + 4), name, fill=(0, 0, 0), font=font)
            sheet.save(prev, quality=86)
        print(f"{sh['file']}: {len(names)} -> {sh['out']}")
    print("total:", len(made))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default=None)
    ap.add_argument("--preview", action="store_true")
    a = ap.parse_args()
    run(a.only, a.preview)
