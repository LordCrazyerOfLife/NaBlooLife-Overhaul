"""
Download images for every city and US state used in NaBlooLife.

- City photos come from the English Wikipedia lead image (pageimages) of the
  city page. Saved as 160x160 square JPEG in unsorted/city/<cc>-<slug>.jpg.
- US state flags come from Wikimedia Commons (Flag of <State>.svg) and are
  saved as 118x118 round badges in unsorted/flags/states/<code>.png (same
  look as the round country flags in unsorted/flags/).
- The mapping is written to unsorted/city-images.js (window.FL_CITY_IMG).

Run from the game folder (next to game.html):

    pip install pillow requests
    python unsorted/fetch_city_images.py

It skips files that already exist, so it is safe to re-run if some downloads
fail. Use  --dry-run  to only report how many cities would be resolved.
"""
import hashlib
import json
import os
import re
import sys
import time
import unicodedata
from io import BytesIO

import requests
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.abspath(__file__))
CITY_DIR = os.path.join(ROOT, "city")
STATE_DIR = os.path.join(ROOT, "flags", "states")
OUT_JS = os.path.join(ROOT, "city-images.js")

CITY_SIZE = 160
STATE_SIZE = 118
THUMB_W = 320

API = "https://en.wikipedia.org/w/api.php"
UA = "NaBlooLifeAssetTool/1.0 (offline game city/state images; contact: local tool)"
SESSION = requests.Session()
SESSION.headers.update({"User-Agent": UA})

US_STATES = {
    "AL": "Alabama", "AK": "Alaska", "AZ": "Arizona", "AR": "Arkansas", "CA": "California",
    "CO": "Colorado", "CT": "Connecticut", "DE": "Delaware", "DC": "Washington, D.C.",
    "FL": "Florida", "GA": "Georgia", "HI": "Hawaii", "ID": "Idaho", "IL": "Illinois",
    "IN": "Indiana", "IA": "Iowa", "KS": "Kansas", "KY": "Kentucky", "LA": "Louisiana",
    "ME": "Maine", "MD": "Maryland", "MA": "Massachusetts", "MI": "Michigan", "MN": "Minnesota",
    "MS": "Mississippi", "MO": "Missouri", "MT": "Montana", "NE": "Nebraska", "NV": "Nevada",
    "NH": "New Hampshire", "NJ": "New Jersey", "NM": "New Mexico", "NY": "New York",
    "NC": "North Carolina", "ND": "North Dakota", "OH": "Ohio", "OK": "Oklahoma", "OR": "Oregon",
    "PA": "Pennsylvania", "RI": "Rhode Island", "SC": "South Carolina", "SD": "South Dakota",
    "TN": "Tennessee", "TX": "Texas", "UT": "Utah", "VT": "Vermont", "VA": "Virginia",
    "WA": "Washington", "WV": "West Virginia", "WI": "Wisconsin", "WY": "Wyoming",
}

# Wikipedia-friendly country names for the "City, Country" fallback.
COUNTRY_WIKI = {
    "DR Congo": "Democratic Republic of the Congo",
    "Republic of the Congo": "Republic of the Congo",
    "Côte d'Ivoire": "Ivory Coast",
    "Cabo Verde": "Cape Verde",
    "Czech Republic": "Czech Republic",
    "Vatican City": "Vatican City",
    "Macau": "Macau",
    "Hong Kong": "Hong Kong",
    "Palestine": "Palestine",
    "East Timor": "East Timor",
}


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def load_countries():
    txt = read(os.path.join(ROOT, "countries.js"))
    out = {}
    for m in re.finditer(r'^\s*([a-z]{2}):\s*\["((?:[^"\\]|\\.)*)",\s*"((?:[^"\\]|\\.)*)"\]', txt, re.M):
        out[m.group(1)] = m.group(2)
    return out


def load_cities():
    txt = read(os.path.join(ROOT, "cities.js"))
    out = {}
    for m in re.finditer(r"([a-z]{2}):\s*\[([^\]]*)\]", txt, re.S):
        code = m.group(1)
        if code in ("us", "ad") or True:
            names = re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(2))
            if names:
                out[code] = names
    return out


def load_gang_cities():
    txt = read(os.path.join(ROOT, "..", "mod", "content-packs", "gang-sets-data.js"))
    keys = re.findall(r'^\s*"((?:[^"\\]|\\.)*)":\s*\[\[', txt, re.M)
    # An earlier minified passage can start on the same line as the object; catch those too.
    if len(keys) < 50:
        keys = re.findall(r'"((?:[^"\\]|\\.)*)":\s*\[\[', txt)
    return list(dict.fromkeys(keys))


def load_city_state():
    txt = read(os.path.join(ROOT, "tax-engine.js"))
    out = {}
    for m in re.finditer(r'^\s*([A-Za-z][A-Za-z .\'\-]+):\s*"([A-Z]{2})",\s*$', txt, re.M):
        name, code = m.group(1).strip(), m.group(2)
        if code in US_STATES:
            out[name] = code
    return out


def slugify(text):
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "x"


def gather_targets():
    countries = load_countries()
    cities = load_cities()
    city_state = load_city_state()
    gang_cities = load_gang_cities()

    targets = {}  # key -> {cc, name, state}

    def add(cc, name, state=None):
        name = name.strip()
        if not cc or not name:
            return
        key = f"{cc}|{name}"
        t = targets.setdefault(key, {"cc": cc, "name": name, "state": None})
        if state and not t["state"]:
            t["state"] = state

    for cc, names in cities.items():
        for name in names:
            add(cc, name, city_state.get(name) if cc == "us" else None)

    for name in gang_cities:
        if name == "New York City" or name == "Brooklyn":
            st = "NY"
        elif name == "Chicago":
            st = "IL"
        else:
            st = "CA"
        add("us", name, st)
    add("us", "Chicago", "IL")

    # Make sure every tax-mapped US city that exists in the country has a state.
    for name, st in city_state.items():
        if name in cities.get("us", []):
            add("us", name, st)

    return countries, targets


def api_get(params, tries=4):
    for i in range(tries):
        try:
            r = SESSION.get(API, params=params, timeout=30)
            if r.status_code == 200:
                return r.json()
            if r.status_code in (429, 503):
                time.sleep(3 * (i + 1))
                continue
            print("  api status", r.status_code, params.get("titles", "")[:120])
        except Exception as exc:
            print("  api error", exc)
        time.sleep(1.5 * (i + 1))
    return None


def query_titles(titles):
    """Return dict title -> page for up to 40 titles (normalized/redirect aware)."""
    out = {}
    for start in range(0, len(titles), 40):
        chunk = titles[start:start + 40]
        data = api_get({
            "action": "query", "format": "json", "redirects": "1",
            "prop": "pageimages|pageprops|coordinates",
            "piprop": "thumbnail", "pithumbsize": THUMB_W,
            "pilimit": "max", "colimit": "max",
            "titles": "|".join(chunk),
        })
        if not data or "query" not in data:
            continue
        q = data["query"]
        norm = {x["from"]: x["to"] for x in q.get("normalized", [])}
        redir = {x["from"]: x["to"] for x in q.get("redirects", [])}
        pages = {}
        for p in q.get("pages", {}).values():
            if "missing" in p or "invalid" in p:
                continue
            pages[p.get("title")] = p
        for orig in chunk:
            t = norm.get(orig, orig)
            t = redir.get(t, t)
            page = pages.get(t)
            if page:
                out[orig] = page
        time.sleep(0.15)
    return out


def resolve(targets):
    """Resolve each city target to (wikipedia title, thumbnail url)."""
    # Build candidate lists
    cands = {}
    pending = {}
    for key, t in targets.items():
        name, cc = t["name"], t["cc"]
        titles = []
        if cc == "us":
            st = t["state"]
            if st and "," not in name:
                titles.append(f"{name}, {US_STATES[st]}")
            titles.append(name)
            if not st:
                titles.append(f"{name}, United States")
        else:
            titles.append(name)
            country = COUNTRY_WIKI.get(t.get("country", ""), t.get("country", ""))
            if country:
                titles.append(f"{name}, {country}")
        cands[key] = titles

    results = {}
    for depth in range(3):
        todo = []
        for key, titles in cands.items():
            if key in results or depth >= len(titles):
                continue
            todo.append((key, titles[depth]))
        if not todo:
            break
        print(f"  lookup round {depth + 1}: {len(todo)} titles")
        pages = query_titles(list(dict.fromkeys(t for _, t in todo)))
        for key, title in todo:
            page = pages.get(title)
            if not page:
                continue
            pp = page.get("pageprops") or {}
            if "disambiguation" in pp:
                continue
            thumb = (page.get("thumbnail") or {}).get("source")
            if not thumb:
                continue
            qualified = ", " in title
            has_coords = bool(page.get("coordinates"))
            if not has_coords and not qualified:
                continue
            if page.get("title", "").lower().endswith("(disambiguation)"):
                continue
            results[key] = (page.get("title") or title, thumb)
        print(f"    resolved so far: {len(results)}/{len(targets)}")
    return results


def download_bytes(url, tries=4):
    for i in range(tries):
        try:
            r = SESSION.get(url, timeout=40)
            if r.status_code == 200 and r.content:
                return r.content
            if r.status_code in (429, 503):
                time.sleep(2 * (i + 1))
                continue
        except Exception as exc:
            print("  download error", exc)
        time.sleep(1 + i)
    return None


def save_city_photo(data, path):
    img = Image.open(BytesIO(data))
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.getchannel("A"))
        img = bg
    else:
        img = img.convert("RGB")
    w, h = img.size
    side = min(w, h)
    left, top = (w - side) // 2, (h - side) // 2
    img = img.crop((left, top, left + side, top + side)).resize((CITY_SIZE, CITY_SIZE), Image.LANCZOS)
    img.save(path, "JPEG", quality=82, optimize=True)


def make_state_badge(img_bytes):
    img = Image.open(BytesIO(img_bytes))
    img = img.convert("RGBA")
    # Fit the whole flag inside the circle (inscribed rectangle).
    w, h = img.size
    scale = (STATE_SIZE - 4) / ((w * w + h * h) ** 0.5)
    nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
    img = img.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new("RGBA", (STATE_SIZE, STATE_SIZE), (0, 0, 0, 0))
    canvas.paste(img, ((STATE_SIZE - nw) // 2, (STATE_SIZE - nh) // 2), img)
    # Circular mask, anti-aliased.
    scale_up = 4
    mask = Image.new("L", (STATE_SIZE * scale_up, STATE_SIZE * scale_up), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((0, 0, STATE_SIZE * scale_up - 1, STATE_SIZE * scale_up - 1), fill=255)
    mask = mask.resize((STATE_SIZE, STATE_SIZE), Image.LANCZOS)
    canvas.putalpha(mask)
    return canvas


def fetch_state_flags():
    os.makedirs(STATE_DIR, exist_ok=True)
    out = {}
    codes = [c for c in US_STATES]
    # Skip ones already present but still record them in the map.
    missing = [c for c in codes if not os.path.exists(os.path.join(STATE_DIR, c.lower() + ".png"))]
    titles = [f"File:Flag of {US_STATES[c]}.svg" for c in missing]
    urls = {}
    for start in range(0, len(titles), 40):
        chunk = titles[start:start + 40]
        data = api_get({
            "action": "query", "format": "json", "redirects": "1",
            "prop": "imageinfo", "iiprop": "url", "iiurlwidth": STATE_SIZE,
            "titles": "|".join(chunk),
        })
        if not data or "query" not in data:
            continue
        q = data["query"]
        norm = {x["from"]: x["to"] for x in q.get("normalized", [])}
        redir = {x["from"]: x["to"] for x in q.get("redirects", [])}
        by_title = {p.get("title"): p for p in q.get("pages", {}).values() if p.get("imageinfo")}
        for orig, title in zip(chunk, chunk):
            t = norm.get(title, title)
            t = redir.get(t, t)
            page = by_title.get(t)
            if not page:
                continue
            ii = (page.get("imageinfo") or [{}])[0]
            url = ii.get("thumburl") or ii.get("url")
            if url:
                urls[orig] = url
        time.sleep(0.15)
    failed = []
    for c in codes:
        dest = os.path.join(STATE_DIR, c.lower() + ".png")
        if os.path.exists(dest):
            out[c] = f"flags/states/{c.lower()}.png"
            continue
        url = urls.get(f"File:Flag of {US_STATES[c]}.svg")
        if not url:
            failed.append((c, "no url"))
            continue
        data = download_bytes(url)
        if not data:
            failed.append((c, "download failed"))
            continue
        try:
            badge = make_state_badge(data)
            badge.save(dest, "PNG", optimize=True)
            out[c] = f"flags/states/{c.lower()}.png"
        except Exception as exc:
            failed.append((c, str(exc)))
    print(f"state flags: {len(out)}/{len(codes)} ok; failed: {failed}")
    return out


def fetch_city_photos(targets):
    os.makedirs(CITY_DIR, exist_ok=True)
    # Build target country names for fallbacks.
    countries = load_countries()
    for key, t in targets.items():
        t["country"] = countries.get(t["cc"], "")
    resolved = resolve(targets)
    mapping = {}
    failed = []
    seen_slugs = {}
    for key, t in targets.items():
        cc, name = t["cc"], t["name"]
        base = f"{cc}-{slugify(name)}"
        if base in seen_slugs and seen_slugs[base] != name:
            base += "-" + hashlib.md5(name.encode("utf-8")).hexdigest()[:4]
        seen_slugs[base] = name
        dest = os.path.join(CITY_DIR, base + ".jpg")
        rel = f"city/{base}.jpg"
        if os.path.exists(dest):
            # Even if already on disk, only map it when we can find the page or keep mapping.
            mapping[key] = rel
            continue
        item = resolved.get(key)
        if not item:
            failed.append((key, "no page image"))
            continue
        _, url = item
        data = download_bytes(url)
        if not data:
            failed.append((key, "download failed"))
            continue
        try:
            save_city_photo(data, dest)
            mapping[key] = rel
        except Exception as exc:
            failed.append((key, str(exc)))
    print(f"city photos: {len(mapping)}/{len(targets)} ok; failed: {len(failed)}")
    if failed:
        print("  failed sample:", failed[:25])
    return mapping, failed


def write_js(city_map, state_map):
    city_entries = ",\n".join(
        f'    {json.dumps(k, ensure_ascii=False)}: {json.dumps(v)}' for k, v in sorted(city_map.items())
    )
    state_entries = ",\n".join(
        f'    {json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(state_map.items())
    )
    js = (
        "/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */\n"
        "/* City photos (unsorted/city/) and US state flags (unsorted/flags/states/).\n"
        " * Generated by unsorted/fetch_city_images.py. Sources: Wikipedia / Wikimedia Commons. */\n"
        "window.FL_CITY_IMG = {\n"
        "  city: {\n" + city_entries + "\n  },\n"
        "  state: {\n" + state_entries + "\n  },\n"
        '  cityImg(city, cc) {\n'
        '    const k = String(cc || "us").toLowerCase() + "|" + String(city || "");\n'
        '    return this.city[k] || "flags/" + String(cc || "us").toLowerCase() + ".png";\n'
        "  },\n"
        '  hasCity(city, cc) {\n'
        '    return !!this.city[String(cc || "us").toLowerCase() + "|" + String(city || "")];\n'
        "  },\n"
        "  stateImg(code) {\n"
        '    return this.state[String(code || "").toUpperCase()] || "flags/us.png";\n'
        "  },\n"
        "};\n"
    )
    with open(OUT_JS, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(js)


def main():
    dry = "--dry-run" in sys.argv
    countries, targets = gather_targets()
    print(f"targets: {len(targets)} cities across {len(countries)} countries")
    if dry:
        return
    state_map = fetch_state_flags()
    city_map, failed = fetch_city_photos(targets)
    write_js(city_map, state_map)
    print("wrote", OUT_JS)


if __name__ == "__main__":
    main()
