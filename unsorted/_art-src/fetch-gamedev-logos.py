# Downloads real game studio logos from Wikimedia (Commons and en.wikipedia) and
# builds 240x240 tiles in unsorted/gamedev/logo-<id>.png for the Game Dev pack.
# Usage: python -I _art-src/fetch-gamedev-logos.py
import io, os, urllib.parse, urllib.request
from PIL import Image

UA = {"User-Agent": "FreeLifeResearch/1.0 (game assets)"}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "gamedev")
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_logos_gamedev")
N = 240

# (id, host, file name on Wikimedia)
LOGOS = [
    ("valve", "commons.wikimedia.org", "Valve_logo.svg"),
    ("nintendo", "commons.wikimedia.org", "Nintendo_logo.svg"),
    ("rockstar", "commons.wikimedia.org", "Rockstar_Games_logo.svg"),
    ("fromsoftware", "en.wikipedia.org", "Fromsoftware_logo.png"),
    ("mojang", "commons.wikimedia.org", "Mojang_Studios_Logo.svg"),
    ("cdprojekt", "commons.wikimedia.org", "Cdprojectred-logo.svg"),
    ("bethesda", "commons.wikimedia.org", "Bethesda_Game_Studios_logo.svg"),
    ("naughtydog", "en.wikipedia.org", "Naughty_Dog_Logo.svg"),
    ("capcom", "commons.wikimedia.org", "Capcom_logo.svg"),
    ("epic", "commons.wikimedia.org", "Epic_Games_logo.svg"),
]

def fetch(host, name, width):
    url = f"https://{host}/wiki/Special:FilePath/" + urllib.parse.quote(name) + f"?width={width}"
    req = urllib.request.Request(url, headers=UA)
    return urllib.request.urlopen(req, timeout=45).read()

def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(SRC, exist_ok=True)
    for sid, host, name in LOGOS:
        raw = fetch(host, name, 480)
        open(os.path.join(SRC, sid + ".img"), "wb").write(raw)
        im = Image.open(io.BytesIO(raw)).convert("RGBA")
        bb = im.getbbox()
        if bb:
            im = im.crop(bb)
        im.thumbnail((190, 190), Image.LANCZOS)
        # Mean brightness of the visible pixels picks a light or dark tile.
        px = [p for p in im.getdata() if p[3] > 60]
        mean = sum((r + g + b) / 3 for r, g, b, a in px) / max(1, len(px))
        bg = (28, 30, 36, 255) if mean > 200 else (255, 255, 255, 255)
        tile = Image.new("RGBA", (N, N), (0, 0, 0, 0))
        from PIL import ImageDraw
        d = ImageDraw.Draw(tile)
        d.rounded_rectangle((8, 8, N - 8, N - 8), radius=44, fill=bg)
        tile.paste(im, ((N - im.width) // 2, (N - im.height) // 2), im)
        tile.save(os.path.join(OUT, "logo-" + sid + ".png"))
        print("ok", sid, len(raw), "bytes", "tile", "dark" if bg[0] < 100 else "light")
    print(sorted(os.listdir(OUT)))

if __name__ == "__main__":
    main()
