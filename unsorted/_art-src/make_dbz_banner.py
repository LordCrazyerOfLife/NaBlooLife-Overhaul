"""Banner de DBZ (original, hecho por codigo + el arte propio de dbz/hair): dbz/banner.png (1200x400).
Cielo de atardecer, rayos de energia, 7 esferas del dragon dibujadas aqui, pelos SSJ/Blue de dbz/hair
brillando a los lados y el titulo al centro. Uso: python -I _art-src/make_dbz_banner.py
"""
import math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1200, 400
random.seed(7)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def sky():
    stops = [(0.0, (6, 12, 40)), (0.38, (52, 24, 104)), (0.72, (190, 62, 52)), (1.0, (255, 160, 48))]
    im = Image.new("RGB", (W, H))
    px = im.load()
    for y in range(H):
        t = y / (H - 1)
        for i in range(len(stops) - 1):
            if stops[i][0] <= t <= stops[i + 1][0]:
                c = lerp(stops[i][1], stops[i + 1][1], (t - stops[i][0]) / (stops[i + 1][0] - stops[i][0]))
                break
        for x in range(W):
            px[x, y] = c
    return im.convert("RGBA")


def glow(cx, cy, r, color, alpha):
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    for k in range(30, 0, -1):
        rr = r * k / 30
        a = int(alpha * (1 - k / 30) ** 1.6)
        d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=color + (a,))
    return g


def rays(cx, cy, n, color, alpha):
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    for i in range(n):
        a0 = 2 * math.pi * i / n + random.uniform(-0.05, 0.05)
        w = random.uniform(0.02, 0.06)
        R = 1500
        d.polygon([(cx, cy), (cx + R * math.cos(a0 - w), cy + R * math.sin(a0 - w)),
                   (cx + R * math.cos(a0 + w), cy + R * math.sin(a0 + w))], fill=color + (alpha,))
    return g.filter(ImageFilter.GaussianBlur(2))


def star5(d, cx, cy, r, fill):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.42
        a = -math.pi / 2 + i * math.pi / 5
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=fill)


STAR_POS = {
    1: [(0, 0)], 2: [(-.28, 0), (.28, 0)], 3: [(0, -.3), (-.3, .22), (.3, .22)],
    4: [(-.26, -.26), (.26, -.26), (-.26, .26), (.26, .26)],
    5: [(-.3, -.22), (.3, -.22), (0, 0), (-.3, .26), (.3, .26)],
    6: [(-.27, -.3), (.27, -.3), (-.32, 0), (.32, 0), (-.27, .3), (.27, .3)],
    7: [(-.27, -.32), (.27, -.32), (-.34, -.02), (0, -.02), (.34, -.02), (-.2, .32), (.2, .32)],
}


def dragon_ball(n, size=120):
    S = size * 4
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for k in range(40):  # esfera con degradado radial
        t = k / 39
        c = lerp((176, 70, 12), (255, 214, 110), t ** 1.3)
        r = S / 2 * (1 - t * 0.78)
        ox = -S * 0.10 * t
        oy = -S * 0.12 * t
        d.ellipse((S / 2 + ox - r, S / 2 + oy - r, S / 2 + ox + r, S / 2 + oy + r), fill=c + (255,))
    for (sx, sy) in STAR_POS[n]:
        star5(d, S / 2 + sx * S * 0.9, S / 2 + sy * S * 0.9, S * 0.095, (196, 24, 20, 255))
    sh = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse((S * 0.2, S * 0.1, S * 0.5, S * 0.34), fill=(255, 255, 255, 120))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(S * 0.03)))
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, S - 1, S - 1), fill=255)
    im.putalpha(ImageChops.multiply(im.getchannel("A"), mask))
    return im.resize((size, size), Image.LANCZOS)


def hair(path, height):
    im = Image.open(path).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())
    s = height / im.height
    return im.resize((round(im.width * s), height), Image.LANCZOS)


def aura(layer, color, blur, alpha):
    a = layer.getchannel("A").filter(ImageFilter.GaussianBlur(blur)).point(lambda v: min(255, int(v * alpha)))
    g = Image.new("RGBA", layer.size, color + (0,))
    g.putalpha(a)
    return g


img = sky()
# estrellas
sd = ImageDraw.Draw(img)
for _ in range(150):
    x, y = random.randint(0, W), int(random.random() ** 1.7 * H * 0.6)
    r = random.choice([1, 1, 1, 2])
    sd.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, random.randint(90, 230)))
# luz central
img.alpha_composite(glow(W // 2, H * 0.78, 520, (255, 200, 80), 150))
img.alpha_composite(rays(W // 2, H * 0.86, 26, (255, 214, 120), 34))
# montanas
for layer, col, base, amp in [(0, (46, 18, 56, 255), 330, 46), (1, (12, 6, 24, 255), 362, 34)]:
    pts = [(0, H)]
    x = 0
    while x <= W + 40:
        pts.append((x, base - random.randint(0, amp) * (1 if layer else 1.2)))
        x += random.randint(40, 90)
    pts.append((W, H))
    ImageDraw.Draw(img).polygon(pts, fill=col)

# pelos con aura a los lados
for path, cx, color, glowc in [("dbz-hair-04-gold.png", 200, (255, 226, 90), (255, 200, 60)),
                               ("dbz-hair-08-blue.png", 1000, (80, 200, 255), (60, 170, 255))]:
    hr = hair(os.path.join(ROOT, "dbz", "hair", path), 230)
    cy = 190
    base = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    base.alpha_composite(hr, (cx - hr.width // 2, cy - hr.height // 2))
    img.alpha_composite(glow(cx, cy, 190, glowc, 170))
    img.alpha_composite(aura(base, glowc, 18, 2.4))
    img.alpha_composite(aura(base, color, 6, 1.6))
    img.alpha_composite(base)

# siete esferas en arco bajo el titulo
for i in range(7):
    t = i / 6
    x = 330 + t * 540
    y = 336 - math.sin(t * math.pi) * 22
    b = dragon_ball(i + 1, 74)
    img.alpha_composite(glow(int(x), int(y), 52, (255, 190, 70), 120))
    img.alpha_composite(b, (int(x - 37), int(y - 37)))

# titulo
font_path = os.path.join(ROOT, "fonts", "Molot.ttf")
d = ImageDraw.Draw(img)
t1 = ImageFont.truetype(font_path, 104)
t2 = ImageFont.truetype(font_path, 34)
txt = "KI WARRIOR"
bb = d.textbbox((0, 0), txt, font=t1)
tx, ty = W // 2 - (bb[2] - bb[0]) // 2, 82
sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(sh).text((tx, ty), txt, font=t1, fill=(255, 120, 20, 255))
img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
for dx, dy in [(-4, 0), (4, 0), (0, -4), (0, 4), (4, 4), (-4, 4), (4, -4), (-4, -4)]:
    d.text((tx + dx, ty + dy), txt, font=t1, fill=(120, 30, 6, 255))
grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(grad)
for y in range(ty, ty + (bb[3] - bb[1]) + 20):
    t = min(1, max(0, (y - ty) / (bb[3] - bb[1] + 10)))
    gd.line([(0, y), (W, y)], fill=lerp((255, 244, 160), (255, 150, 30), t) + (255,))
mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(mask).text((tx, ty), txt, font=t1, fill=255)
img.paste(grad, (0, 0), ImageChops.multiply(mask, grad.getchannel("A")))
sub = "BORN TO FIGHT. TRAIN. TRANSFORM."
bb2 = d.textbbox((0, 0), sub, font=t2)
sx = W // 2 - (bb2[2] - bb2[0]) // 2
d.text((sx + 2, 214 + 2), sub, font=t2, fill=(20, 8, 30, 255))
d.text((sx, 214), sub, font=t2, fill=(255, 236, 200, 255))

out = os.path.join(ROOT, "dbz", "banner.png")
img.convert("RGB").save(out, optimize=True)
print(out, os.path.getsize(out) // 1024, "KB")
