# Saca los puntos de conexion del cuerpo (cuello, ojos, boca, hombros, manos)
# y dibuja un PNG de control con los marcadores.
# Uso: python -I "NO TOCAR - ASSETS/preview/body-prep.py"
import os, json, glob
from PIL import Image, ImageDraw
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, "body")
os.makedirs(OUT, exist_ok=True)

BODY = os.path.join(ROOT, "CUERPO BOY 13 YEARS OLD.webp")
A = np.array(Image.open(BODY).convert("L"))
H, W = A.shape
white = A > 128

rows = np.where(white.any(axis=1))[0]
cols = np.where(white.any(axis=0))[0]
top, bot, left, right = int(rows.min()), int(rows.max()), int(cols.min()), int(cols.max())
cx_body = (left + right) / 2

def runs(y):
    """tramos contiguos de blanco en la fila y"""
    xs = np.where(white[y])[0]
    if len(xs) == 0:
        return []
    out, s = [], xs[0]
    for i in range(1, len(xs)):
        if xs[i] != xs[i - 1] + 1:
            out.append((int(s), int(xs[i - 1])))
            s = xs[i]
    out.append((int(s), int(xs[-1])))
    return out

def torso_run(y):
    for a, b in runs(y):
        if a <= cx_body <= b:
            return (a, b)
    return None

roww = white.sum(axis=1)
# cuello = minimo de ancho entre la cabeza y los hombros
lo, hi = top + int(0.04 * (bot - top)), top + int(0.30 * (bot - top))
neck_y = int(lo + np.argmin(roww[lo:hi + 1]))
neck_w = int(roww[neck_y])
neck_run = runs(neck_y)[0]

# ojos: agujeros negros encerrados entre los bordes de la cabeza en cada fila
black = A < 64
blob = np.zeros_like(black)
for y in range(top, neck_y + 1):
    r = runs(y)
    if not r:
        continue
    a, b = r[0][0], r[-1][1]
    seg = black[y, a:b + 1]
    blob[y, a:b + 1] = seg
ys, xs = np.where(blob)
mid = (xs.min() + xs.max()) / 2
eyes = []
for sel in (xs < mid, xs >= mid):
    ex, ey = xs[sel], ys[sel]
    eyes.append({"cx": round(float(ex.mean()), 1), "cy": round(float(ey.mean()), 1),
                 "x0": int(ex.min()), "y0": int(ey.min()),
                 "x1": int(ex.max()), "y1": int(ey.max())})
eyes.sort(key=lambda e: e["cx"])

eye_y = (eyes[0]["cy"] + eyes[1]["cy"]) / 2
eye_w = (eyes[0]["x1"] - eyes[0]["x0"] + eyes[1]["x1"] - eyes[1]["x0"]) / 2
eye_h = (eyes[0]["y1"] - eyes[0]["y0"] + eyes[1]["y1"] - eyes[1]["y0"]) / 2
erow = int(eye_y)
xr = np.where(white[erow])[0]
head_cx = (xr.min() + xr.max()) / 2
head_w = float(xr.max() - xr.min())
head_h = float(neck_y - top)
chin_y = float(neck_y)
nose_y = eye_y + (chin_y - eye_y) * 0.42
mouth_y = eye_y + (chin_y - eye_y) * 0.70

# hombros
sh_row = neck_y
for y in range(neck_y, neck_y + 120):
    if roww[y] > neck_w * 2.2:
        sh_row = y
        break
sh_w = int(roww[sh_row:sh_row + 30].max())

# entrepierna: primera fila bajo los hombros sin tramo central
crotch = bot
for y in range(sh_row, bot):
    if torso_run(y) is None:
        crotch = y
        break

# brazos y manos: tramos que no son el torso, solo de hombro a entrepierna
armL, armR = [], []
for y in range(sh_row, crotch):
    t = torso_run(y)
    for a, b in runs(y):
        if t and a >= t[0] - 2 and b <= t[1] + 2:
            continue
        (armL if b < cx_body else armR).append((y, a, b))
def hand(pts):
    ys = [p[0] for p in pts]
    y0, y1 = min(ys), max(ys)
    sel = [p for p in pts if p[0] > y0 + 0.74 * (y1 - y0)]
    if not sel:
        sel = pts
    px = [(p[1] + p[2]) / 2 for p in sel]
    sy = [p[0] for p in sel]
    wmax = max(p[2] - p[1] for p in sel)
    return {"cx": round(float(np.mean(px)), 1), "cy": round(float(np.mean(sy)), 1),
            "w": round(float(wmax), 1), "top": min(sy), "bottom": max(sy)}
handL, handR = hand(armL), hand(armR)
arm_y0 = min(p[0] for p in armL)
fingerL = max(p[0] for p in armL)
fingerR = max(p[0] for p in armR)

lm = {
    "img": [W, H], "box": [left, top, right, bot],
    "head": {"top": top, "bottom": neck_y, "cx": round(head_cx, 1),
             "w": round(head_w, 1), "h": round(head_h, 1)},
    "neck": {"y": neck_y, "x0": neck_run[0], "x1": neck_run[1], "w": neck_w},
    "eyes": eyes, "eyeY": round(eye_y, 1), "eyeW": round(eye_w, 1), "eyeH": round(eye_h, 1),
    "noseY": round(nose_y, 1), "mouthY": round(mouth_y, 1), "chinY": round(chin_y, 1),
    "shoulders": {"y": sh_row, "w": sh_w}, "crotch": crotch,
    "arms": {"topL": arm_y0, "handL": handL, "handR": handR,
             "fingerL": fingerL, "fingerR": fingerR},
}
print("LM " + json.dumps(lm))

# --- PNG de control con marcadores ---
dbg = Image.open(BODY).convert("RGB")
d = ImageDraw.Draw(dbg)
def cross(x, y, c, r=9):
    d.line((x - r, y, x + r, y), fill=c, width=3)
    d.line((x, y - r, x, y + r), fill=c, width=3)
d.rectangle((left, top, right, bot), outline=(0, 160, 255), width=2)
d.line((neck_run[0], neck_y, neck_run[1], neck_y), fill=(255, 60, 60), width=4)
cross(head_cx, top, (255, 140, 0))
for e in eyes:
    cross(e["cx"], e["cy"], (0, 200, 90))
cross(head_cx, nose_y, (200, 0, 200))
cross(head_cx, mouth_y, (255, 0, 255))
cross(head_cx, chin_y, (255, 255, 0))
d.line((cx_body - sh_w / 2, sh_row, cx_body + sh_w / 2, sh_row), fill=(0, 255, 255), width=3)
for hd in (handL, handR):
    cross(hd["cx"], hd["cy"], (255, 255, 0))
    d.ellipse((hd["cx"] - hd["w"] / 2, hd["top"], hd["cx"] + hd["w"] / 2, hd["bottom"]),
              outline=(255, 0, 0), width=3)
d.text((20, 20), "neck=%d eyes=%.0f,%.0f head_w=%.0f handL=%.0f,%.0f" %
       (neck_y, eye_y, eyes[0]["cx"], head_w, handL["cx"], handL["cy"]), fill=(255, 255, 0))
dbg.save(os.path.join(OUT, "_debug.png"))

# --- mascaras con alfa ---
def mask_rgba(path, trim=True, pad=6):
    a = np.array(Image.open(path).convert("L"))
    rgba = np.zeros((a.shape[0], a.shape[1], 4), np.uint8)
    rgba[..., 0:3] = 255
    rgba[..., 3] = a
    img = Image.fromarray(rgba, "RGBA")
    m = a > 96
    ys, xs = np.where(m)
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    if trim:
        x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
        x1, y1 = min(a.shape[1], x1 + pad), min(a.shape[0], y1 + pad)
        img = img.crop((x0, y0, x1, y1))
    return img, (x0, y0, x1, y1)

items = {"glasses": [], "beard": [], "hair": []}
specs = [("glasses", os.path.join(ROOT, "gafas", "*"), "g-"),
         ("beard", os.path.join(ROOT, "facial hair", "*"), "b-"),
         ("hair", os.path.join(ROOT, "pelo - girl", "*"), "h-")]
for key, pat, pre in specs:
    for f in sorted(glob.glob(pat)):
        img, box = mask_rgba(f)
        base = os.path.splitext(os.path.basename(f))[0]
        name = pre + base.split("-")[0].lower() + ".png"
        img.save(os.path.join(OUT, name))
        items[key].append({"id": base, "file": name,
                           "w": img.size[0], "h": img.size[1],
                           "aspect": round(img.size[0] / img.size[1], 3)})
print("ITEMS " + json.dumps(items))
print("ok ->", OUT)
