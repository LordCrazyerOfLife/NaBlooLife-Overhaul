# Icons for the Movie Director mod (original art: initials on colored shapes, no real logos).
import sys, os
from PIL import Image, ImageDraw, ImageFont
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "director")
os.makedirs(OUT, exist_ok=True)
S = 4  # supersample
W = 120 * S
def font(sz):
    for f in ("C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/segoeuib.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f, sz * S)
    return ImageFont.load_default()
def base(shape, fill, text, tc="white", fs=44, outline=None):
    im = Image.new("RGBA", (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    pad = 6 * S
    sh = (pad, pad, W - pad, W - pad)
    d.ellipse((pad, pad + 4 * S, W - pad, W - pad + 4 * S), fill=(0, 0, 0, 0))
    # soft shadow
    sd = Image.new("RGBA", (W, W), (0, 0, 0, 0)); sdd = ImageDraw.Draw(sd)
    box = (sh[0], sh[1] + 5 * S, sh[2], sh[3] + 5 * S)
    (sdd.ellipse if shape == "c" else lambda b, **k: sdd.rounded_rectangle(b, radius=22 * S, **k))(box, fill=(0, 0, 0, 70))
    im = Image.alpha_composite(im, sd); d = ImageDraw.Draw(im)
    (d.ellipse if shape == "c" else lambda b, **k: d.rounded_rectangle(b, radius=22 * S, **k))(sh, fill=fill, outline=outline, width=3 * S if outline else 0)
    # highlight
    hl = Image.new("RGBA", (W, W), (0, 0, 0, 0)); hd = ImageDraw.Draw(hl)
    hd.ellipse((pad + 10 * S, pad + 6 * S, W - pad - 30 * S, W // 2), fill=(255, 255, 255, 45))
    im = Image.alpha_composite(im, hl); d = ImageDraw.Draw(im)
    f = font(fs); bb = d.textbbox((0, 0), text, font=f)
    d.text(((W - (bb[2] - bb[0])) / 2 - bb[0], (W - (bb[3] - bb[1])) / 2 - bb[1] - 2 * S), text, font=f, fill=tc)
    return im.resize((120, 120), Image.LANCZOS)
def save(im, n): im.save(os.path.join(OUT, n + ".png"))
save(base("c", (214, 56, 40), "RT", fs=46), "rt")
save(base("c", (245, 158, 34), "AS", fs=46), "aud")
save(base("r", (245, 197, 24), "IM", tc=(20, 20, 20), fs=46), "imdb")
save(base("r", (63, 170, 70), "MC", fs=46), "mc")
save(base("r", (32, 40, 48), "LB", fs=46), "lb")
save(base("c", (36, 112, 214), "CS", fs=44), "cs")
save(base("r", (40, 150, 90), "$", fs=64), "bo")
save(base("c", (130, 60, 170), "AW", fs=44), "award")
# clapperboard
im = Image.new("RGBA", (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.rounded_rectangle((14 * S, 44 * S, 106 * S, 104 * S), radius=8 * S, fill=(34, 34, 40))
d.rounded_rectangle((14 * S, 22 * S, 106 * S, 44 * S), radius=6 * S, fill=(245, 245, 245))
for i in range(5):
    x = (20 + i * 19) * S
    d.polygon([(x, 22 * S), (x + 10 * S, 22 * S), (x + 20 * S, 44 * S), (x + 10 * S, 44 * S)], fill=(30, 30, 34))
d.line((16 * S, 60 * S, 104 * S, 60 * S), fill=(255, 255, 255, 90), width=2 * S)
d.ellipse((50 * S, 66 * S, 70 * S, 86 * S), fill=(245, 197, 24))
save(im.resize((120, 120), Image.LANCZOS), "clap")
print("ok", os.listdir(OUT))
