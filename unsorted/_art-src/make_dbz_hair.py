"""Pone los 20 pelos de dbz/hair/ como capas de pelo del juego (hair/dbzNN-hair-base.png).

Las capas del juego son 500x500 que se dibujan encima de la cara (cabeza adulta: x 42-458, tope y=34).
Cada pieza se recorta, se escala a ~ancho de cabeza y se pega centrada arriba. hairfit.js despues sube
la linea del pelo si queda baja. Tambien crea dbzbald (capa transparente) pa razas sin pelo.
Preview de contacto: _tmp-harness/dbz-hair-preview.png
Uso: python -I _art-src/make_dbz_hair.py
"""
import glob, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sorted(glob.glob(os.path.join(ROOT, "dbz", "hair", "dbz-hair-*.png")))
OUT = os.path.join(ROOT, "hair")
# Ajuste a la cabeza adulta de referencia (faces/stage3-base: x 42-456, tope y=34, ojos y=242 en lienzo 500).
# El ancho del pelo cubre la cabeza; el alto se comprime (las puas altas no caben encima de la cabeza) y el borde
# de abajo (flequillo) cae sobre la frente. hairfit.js lo adapta despues a cada etapa/genero (bebe, nino, adulto, mujer).
CANVAS, CX = 500, 249
W_TARGET, H_TARGET, BOTTOM = 390, 215, 214

def build(path):
    im = Image.open(path).convert("RGBA")
    a = im.getchannel("A").point(lambda v: 255 if v > 24 else 0)
    im = im.crop(a.getbbox())
    w, h = im.size
    sx = W_TARGET / w
    sy = min(sx, H_TARGET / h)
    im = im.resize((max(1, round(w * sx)), max(1, round(h * sy))), Image.LANCZOS)
    out = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    out.alpha_composite(im, (round(CX - im.width / 2), max(2, round(BOTTOM - im.height))))
    return out

os.makedirs(os.path.join(ROOT, "_tmp-harness"), exist_ok=True)
face = Image.open(os.path.join(ROOT, "faces", "stage3-base.png")).convert("RGBA").resize((500, 500))
eyes = Image.open(os.path.join(ROOT, "faces", "stage3-eye-base.png")).convert("RGBA").resize((500, 500))
sheet = Image.new("RGBA", (250 * 5, 250 * 4), (90, 90, 110, 255))
for i, p in enumerate(SRC):
    n = int(os.path.basename(p).split("-")[2])
    out = build(p)
    out.save(os.path.join(OUT, f"dbz{n:02d}-hair-base.png"))
    comp = Image.new("RGBA", (500, 500), (0, 0, 0, 0))
    comp.alpha_composite(face); comp.alpha_composite(eyes); comp.alpha_composite(out)
    comp = comp.resize((250, 250), Image.LANCZOS)
    sheet.paste(comp, ((i % 5) * 250, (i // 5) * 250), comp)
Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0)).save(os.path.join(OUT, "dbzbald-hair-base.png"))
sheet.save(os.path.join(ROOT, "_tmp-harness", "dbz-hair-preview.png"))
print(len(SRC), "pelos + dbzbald")
