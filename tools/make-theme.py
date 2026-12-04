# Builds style/nabloo-theme.css: the game's dark theme in the NaBloo logo's colours: dark grey, white and purple.
# - Greys are kept: the dark theme's own dark greys and whites stay as they are.
# - Every blue or cyan colour becomes purple of the same brightness and strength (so contrast stays the same):
#     * in every dark-theme rule of style/game.css,
#     * in the dark-theme CSS that scripts add to the page themselves,
#     * in every other game.css rule too (blue buttons, links, tabs), applied only while the dark theme is on.
# - Hand-written touches at the end: purple section bands and Age button, like the logo's crown.
# The light theme and the special themes (gold, holiday...) are not touched.
# usage (from the repo root): python3 tools/make-theme.py .
import colorsys
import glob
import os
import re
import sys

root = sys.argv[1]
css = open(os.path.join(root, "style/game.css")).read()

PURPLE_HUE = 292 / 360  # the logo's crown is #f206fd (hue ~298); a touch bluer reads better as "purple"
BLUE_HUES = (170 / 360, 262 / 360)  # cyan through blue to indigo


def luminance(r, g, b):
    """Perceived brightness (WCAG relative luminance) of a colour, 0..1."""
    c = [x / 255 for x in (r, g, b)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def purple(r, g, b):
    """A blue or cyan colour becomes purple with the same lightness and saturation; anything else: None."""
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if s < 0.12 or max(r, g, b) - min(r, g, b) < 18 or not (BLUE_HUES[0] <= h <= BLUE_HUES[1]):
        return None
    # purple looks darker than cyan at the same HLS lightness, so pick the lightness that gives the same perceived
    # brightness (WCAG luminance) as the original colour: text stays exactly as readable as before
    target = luminance(r, g, b)
    lo, hi = 0.0, 1.0
    for _ in range(30):
        mid = (lo + hi) / 2
        if luminance(*(x * 255 for x in colorsys.hls_to_rgb(PURPLE_HUE, mid, s))) < target:
            lo = mid
        else:
            hi = mid
    nr, ng, nb = colorsys.hls_to_rgb(PURPLE_HUE, (lo + hi) / 2, s)
    return round(nr * 255), round(ng * 255), round(nb * 255)


def hex_sub(m):
    h = m.group(1)
    if len(h) in (3, 4):
        h = "".join(c * 2 for c in h)
    n = purple(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
    return m.group(0) if not n else "#%02x%02x%02x%s" % (*n, h[6:8] if len(h) == 8 else "")


def rgb_sub(m):
    parts = [p.strip() for p in m.group(2).split(",")]
    try:
        n = purple(*(int(float(p)) for p in parts[:3]))
    except (ValueError, TypeError):
        return m.group(0)
    if not n:
        return m.group(0)
    return f"{m.group(1)}({n[0]},{n[1]},{n[2]}{(',' + ','.join(parts[3:])) if len(parts) > 3 else ''})"


def recolour(decls):
    decls = re.sub(r"#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b", hex_sub, decls)
    return re.sub(r"\b(rgba?)\(([^)]*)\)", rgb_sub, decls)


def stronger(selector):
    """.dark -> .dark.dark: matches the same elements, but outranks the same rule added later by a script."""
    return re.sub(r"\.dark\b", ".dark.dark", selector, count=1)


def dark_only(selector):
    """A normal rule, limited to the dark theme: `.x .y` -> `.phone.dark.dark .x .y`. None if it can't be done safely
    (rules for the page itself, for other themes, or for things outside the game screen)."""
    if re.match(r"\s*(html|body|:root|\*|@)", selector) or re.search(r"\.(gold|light|halloween|christmas|famous)\b", selector):
        return None
    if selector.startswith(".phone"):
        return re.sub(r"^\.phone\b", ".phone.dark.dark", selector, count=1)
    return ".phone.dark.dark " + selector


out = []
dark_rules = other_rules = 0
# plain rules (also the ones inside @media blocks): selector { declarations }
for m in re.finditer(r"(?<=[}\n])\s*([^{}@]+?)\{([^{}]*)\}", css):
    new = recolour(m.group(2))
    if new == m.group(2):
        continue
    selectors = [s.strip() for s in m.group(1).split(",") if s.strip()]
    dark = [stronger(s) for s in selectors if re.search(r"\.dark\b", s)]
    if dark:
        out.append(",\n".join(dark) + " {" + new.rstrip() + "\n}")
        dark_rules += 1
        continue
    if any(re.search(r"\.light\b", s) for s in selectors):
        continue
    limited = [x for x in (dark_only(s) for s in selectors) if x]
    if limited:
        # only the declarations that had a blue colour, so nothing else about the rule changes
        changed = [d for d in new.split(";") if d.strip() and d not in m.group(2).split(";")]
        if changed:
            out.append(",\n".join(limited) + " {" + ";".join(changed).rstrip() + ";\n}")
            other_rules += 1


def js_rules(text):
    """Each `selector{declarations}` in a script that mentions .phone.dark, found by searching for .phone.dark
    first and then reading outwards (a single regex over the big one-line files backtracks for minutes)."""
    stop = "{};\"'`"
    seen = set()
    for hit in re.finditer(r"\.phone\.dark", text):
        a = hit.start()
        while a > 0 and text[a - 1] not in stop and hit.start() - a < 400:
            a -= 1
        b = text.find("{", hit.end())
        if b < 0 or b - hit.end() > 400 or any(c in text[hit.end():b] for c in stop[1:]):
            continue
        e = text.find("}", b)
        body = text[b + 1:e]
        if e < 0 or "{" in body or any(c in body for c in "\"'`$") or (a, b) in seen:
            continue
        seen.add((a, b))
        yield text[a:b], body


# dark-theme styles that scripts add to the page themselves (written as CSS text inside the .js files)
js_count = 0
files = glob.glob(os.path.join(root, "scripts/**/*.js"), recursive=True)
files += glob.glob(os.path.join(root, "unsorted/*.js")) + glob.glob(os.path.join(root, "mod/**/*.js"), recursive=True)
for f in sorted(files):
    for selector_text, body in js_rules(open(f).read()):
        selectors = [stronger(s.strip()) for s in selector_text.split(",") if re.search(r"\.dark\b", s)]
        new = recolour(body)
        if selectors and new != body:
            out.append(f"/* from {os.path.relpath(f, root)} */\n" + ",\n".join(selectors) + " {" + new.rstrip() + "\n}")
            js_count += 1

HAND = """
/* ---- hand-written touches in the NaBloo logo's colours: dark grey, white, purple ---------------- */
/* the colour names the game uses, purple instead of blue (links, tabs, buttons that use them) */
.phone.dark.dark {
  --blue: #9b1fb0;
  --blue-dark: #6a1479;
  --blue-line: #85199a;
  --link: #d77cf5;
  --cyan: #e08cff;
}
/* section labels: a purple band with white text */
.phone.dark.dark .sec {
  background: #8e1aa3;
  color: #fff;
}
/* the Age button in the logo's purple, with its white ring (like the crown) */
.phone.dark.dark .age-btn {
  background: #b40cc0;
}
"""

header = """/* NaBlooLife theme (nabloo-theme.css): the dark theme in the NaBloo logo's colours: dark grey, white and purple.
 * GENERATED by tools/make-theme.py from style/game.css and the CSS inside the scripts: every blue/cyan colour
 * becomes purple of the same brightness; greys are kept. Edit the generator and rebuild instead of editing by hand.
 * Loaded after game.css by game.html. Only affects the dark theme (the default); remove the <link> to switch it off.
 */
"""
path = os.path.join(root, "style/nabloo-theme.css")
open(path, "w").write(header + "\n\n".join(out) + "\n" + HAND)
print(f"blue -> purple: {dark_rules} dark rules + {other_rules} other rules in game.css + {js_count} rules from scripts -> {path}")
