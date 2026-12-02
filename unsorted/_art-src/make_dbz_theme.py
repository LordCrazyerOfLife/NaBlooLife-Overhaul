"""Theme "Dragon Ball Z" del juego (arte original hecho por codigo).
Genera: dbz/theme/tile.png (claro), dbz/theme/tile-dm.png (oscuro), dbz/theme/top.png (topbar)
y el icono del menu menu/dragon-ball.png. Uso: python -I _art-src/make_dbz_theme.py
"""
import math, os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "dbz", "theme")
os.makedirs(OUT, exist_ok=True)
SS = 4  # supersampling


def star5(d, cx, cy, r, fill):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.42
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=fill)


def stars_layout(n, r):
    # posiciones de las estrellas dentro de la esfera (como en la serie)
    if n == 1:
        return [(0, 0)]
    if n == 2:
        return [(-0.34 * r, 0), (0.34 * r, 0)]
    if n == 3:
        return [(0, -0.36 * r), (-0.36 * r, 0.26 * r), (0.36 * r, 0.26 * r)]
    if n == 4:
        return [(-0.34 * r, -0.34 * r), (0.34 * r, -0.34 * r), (-0.34 * r, 0.34 * r), (0.34 * r, 0.34 * r)]
    if n == 5:
        return [(0, 0)] + [(sx * 0.44 * r, sy * 0.44 * r) for sx in (-1, 1) for sy in (-1, 1)]
    if n == 6:
        return [(sx * 0.34 * r, sy * 0.46 * r) for sx in (-1, 1) for sy in (-1, 0, 1)]
    return [(0, 0)] + [(0.52 * r * math.cos(k * math.pi / 3), 0.52 * r * math.sin(k * math.pi / 3)) for k in range(6)]


def ball(size, n, body, rim, star, shine=0.55):
    """Esfera del dragon con n estrellas en un lienzo size x size (RGBA)."""
    S = size * SS
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    m = S * 0.04
    d.ellipse((m, m, S - m, S - m), fill=rim)
    m2 = S * 0.075
    d.ellipse((m2, m2, S - m2, S - m2), fill=body)
    r = S / 2 - m2
    for sx, sy in stars_layout(n, r):
        star5(d, S / 2 + sx, S / 2 + sy, r * (0.22 if n >= 6 else 0.3 if n > 3 else 0.34), star)
    # brillo
    hl = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(hl).ellipse((S * 0.16, S * 0.1, S * 0.36, S * 0.22), fill=(255, 255, 255, int(255 * shine)))
    hl = hl.filter(ImageFilter.GaussianBlur(S * 0.03))
    im.alpha_composite(hl)
    return im.resize((size, size), Image.LANCZOS)


def spark(d, cx, cy, r, fill):
    d.polygon([(cx, cy - r), (cx + r * 0.22, cy - r * 0.22), (cx + r, cy), (cx + r * 0.22, cy + r * 0.22),
               (cx, cy + r), (cx - r * 0.22, cy + r * 0.22), (cx - r, cy), (cx - r * 0.22, cy - r * 0.22)], fill=fill)


def bolt(d, cx, cy, h, fill):
    w = h * 0.5
    d.polygon([(cx + w * 0.2, cy - h / 2), (cx - w * 0.5, cy + h * 0.05), (cx - w * 0.02, cy + h * 0.05),
               (cx - w * 0.3, cy + h / 2), (cx + w * 0.55, cy - h * 0.1), (cx + w * 0.05, cy - h * 0.1)], fill=fill)


def tile(bg, body, rim, star, spark_c, bolt_c, shine):
    T = 256
    im = Image.new("RGBA", (T, T), bg)
    # 3 esferas por tile en cuadricula escalonada (periodico en 256)
    pos = [(64, 56, 4), (192, 120, 1), (64, 184, 7)]
    for x, y, n in pos:
        b = ball(64, n, body, rim, star, shine)
        for ox in (-256, 0, 256):
            for oy in (-256, 0, 256):
                px_, py_ = x - 32 + ox, y - 32 + oy
                if -64 < px_ < 256 and -64 < py_ < 256:
                    im.paste(b, (px_, py_), b)
    S = T * SS
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for x, y, r in [(128, 56, 9), (0, 56, 7), (128, 184, 8), (0, 184, 7), (192, 24, 6), (192, 216, 6), (64, 120, 6)]:
        for ox in (-256, 0, 256):
            for oy in (-256, 0, 256):
                spark(d, (x + ox) * SS, (y + oy) * SS, r * SS, spark_c)
    for x, y, h in [(128, 120, 30), (0, 120, 26), (192, 56, 26), (192, 184, 26)]:
        for ox in (-256, 0, 256):
            for oy in (-256, 0, 256):
                bolt(d, (x + ox) * SS, (y + oy) * SS, h * SS, bolt_c)
    layer = layer.resize((T, T), Image.LANCZOS)
    im.alpha_composite(layer)
    return im


# claro: crema con esferas naranja palido (como las estrellas del tema Famous)
light = tile((255, 245, 220, 255), (255, 214, 150, 255), (255, 190, 110, 255), (230, 130, 90, 255),
             (255, 228, 160, 255), (255, 224, 150, 255), 0.35)
light.save(os.path.join(OUT, "tile.png"), optimize=True)

# oscuro: azul noche con esferas apagadas y rayos azules
dark = tile((8, 16, 46, 255), (92, 58, 24, 255), (60, 40, 22, 255), (150, 70, 40, 255),
            (40, 62, 120, 255), (30, 50, 104, 255), 0.12)
dark.save(os.path.join(OUT, "tile-dm.png"), optimize=True)

# topbar: franja naranja de energia
W, H = 256, 64
top = Image.new("RGBA", (W, H))
px = top.load()
for y in range(H):
    for x in range(W):
        t = y / (H - 1)
        px[x, y] = (int(232 - 40 * t), int(98 - 30 * t), int(24 + 6 * t), 255)
d = ImageDraw.Draw(top)
for cx in (0, 64, 128, 192):
    spark(d, cx + 32, 32, 12, (255, 214, 120, 120))
    bolt(d, cx + 4, 32, 40, (255, 190, 90, 90))
top.save(os.path.join(OUT, "top.png"), optimize=True)

# icono del menu: esfera de 4 estrellas
icon = ball(114, 4, (255, 170, 40, 255), (205, 90, 15, 255), (200, 30, 20, 255), 0.7)
canvas = Image.new("RGBA", (118, 114), (0, 0, 0, 0))
canvas.alpha_composite(icon, (2, 0))
canvas.save(os.path.join(ROOT, "menu", "dragon-ball.png"), optimize=True)
print("ok", OUT)
