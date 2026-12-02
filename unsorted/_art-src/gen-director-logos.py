# Builds director/{rt,aud,imdb,mc,lb,cs}.png and director/st_*.png from the logos in _art-src/_logos
# (downloaded from Wikimedia Commons: see CONTEXT.md). Run AFTER gen-director-icons.py (it overwrites rt/aud/imdb/mc/lb/cs).
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "_logos")
OUT = os.path.join(HERE, "..", "director")
N = 240
def load(n):
    im = Image.open(os.path.join(SRC, n)).convert("RGBA")
    bb = im.getbbox()
    return im.crop(bb) if bb else im
def fit(im, box):
    im = im.copy(); im.thumbnail((box, box), Image.LANCZOS); return im
def canvas(): return Image.new("RGBA", (N, N), (0, 0, 0, 0))
def center(c, im):
    c.paste(im, ((N - im.width) // 2, (N - im.height) // 2), im); return c
def tile(bg):
    t = canvas(); d = ImageDraw.Draw(t); d.rounded_rectangle((8, 8, N - 8, N - 8), radius=44, fill=bg); return t
def save(im, n): im.save(os.path.join(OUT, n + ".png"))
# rating sites
save(center(canvas(), fit(load("rt_alt.png"), 216)), "rt")
save(center(canvas(), fit(load("aud.png"), 216)), "aud")
im = load("imdb.png"); save(center(canvas(), im.resize((228, int(228 * im.height / im.width)), Image.LANCZOS)), "imdb")
save(center(canvas(), fit(load("mc_round.png"), 216)), "mc")
lb = Image.open(os.path.join(SRC, "lb_v.png")).convert("RGBA").crop((0, 0, 330, 105)); bb = lb.getbbox(); lb = lb.crop(bb)
save(center(tile((32, 40, 48, 255)), fit(lb, 190)), "lb")
cs = load("cs.png"); csr = cs.resize((206, int(206 * cs.height / cs.width)), Image.LANCZOS)
t = center(tile((28, 34, 44, 255)), csr); save(t, "cs")
# studios: white tile + logo
for sid, f in (("sony", "st_sony.png"), ("wb", "st_wb.png"), ("uni", "st_uni.png"), ("par", "st_par.png"), ("dis", "st_dis.png"), ("lg", "st_lg.png"), ("a24", "st_a24.png"), ("nfx", "st_nfx.png")):
    im = load(f); box = 190
    im.thumbnail((box, box), Image.LANCZOS)
    save(center(tile((255, 255, 255, 255)), im), "st_" + sid)
am = load("st_amz3.png"); am = am.resize((200, max(8, int(200 * am.height / am.width))), Image.LANCZOS)
save(center(tile((255, 255, 255, 255)), am), "st_amz")
# NEON: no clean logo available, so a text tile in neon pink
t = tile((20, 14, 28, 255)); d = ImageDraw.Draw(t)
for fp in ("C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/segoeuib.ttf"):
    if os.path.exists(fp): f = ImageFont.truetype(fp, 58); break
bb = d.textbbox((0, 0), "NEON", font=f)
for off, a in ((6, 40), (3, 90), (0, 255)):
    d.text(((N - (bb[2] - bb[0])) / 2 - bb[0], (N - (bb[3] - bb[1])) / 2 - bb[1]), "NEON", font=f, fill=(255, 60, 160, a), stroke_width=off if off else 0, stroke_fill=(255, 60, 160, a))
save(t, "st_neon")
print(sorted(os.listdir(OUT)))
