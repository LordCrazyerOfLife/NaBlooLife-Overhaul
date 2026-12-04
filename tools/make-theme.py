# Builds style/nabloo-theme.css: the game's dark theme recoloured in the NaBloo logo's colours
# (navy #1d3a6b, white, magenta #f206fd), the same as the main menu (menu.html).
# Every rule in game.css whose selector targets the dark theme (.phone.dark ...) is copied with its grey colours
# turned into navy blues of the same brightness, so contrast and readability stay the same. Other colours (cyan
# names, green money, red warnings) are kept. A few hand-written touches at the end match the menu's look.
# usage (from the repo root): python3 tools/make-theme.py .
import re, sys, colorsys, os

root = sys.argv[1]
css = open(os.path.join(root, "style/game.css")).read()

HUE = 218 / 360  # the NaBloo logo's navy (#1d3a6b); its accent is magenta #f206fd


def navy(r, g, b):
    """A grey (r≈g≈b) becomes a navy of about the same brightness; anything colourful is left alone."""
    if max(r, g, b) - min(r, g, b) > 14:
        return None
    light = (r + g + b) / 3 / 255
    if light < 0.5:  # dark greys: backgrounds, rows, borders -> navy
        sat, light2 = 0.57, min(0.55, 0.13 + light * 1.15)
    elif light < 0.75:  # mid greys: muted text, icons -> greyish blue
        sat, light2 = 0.22, light
    else:  # light greys: text -> faintly blue white
        sat, light2 = 0.3, light
    nr, ng, nb = colorsys.hls_to_rgb(HUE, light2, sat)
    return round(nr * 255), round(ng * 255), round(nb * 255)


def hex_sub(m):
    h = m.group(1)
    if len(h) in (3, 4):
        h = "".join(c * 2 for c in h)
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    alpha = h[6:8] if len(h) == 8 else ""
    if (r, g, b) in ((0, 0, 0), (255, 255, 255)) and not alpha:
        # pure black is used for the title bars: make it the menu's deepest navy; keep pure white text white
        return "#142a50" if r == 0 else m.group(0)
    n = navy(r, g, b)
    return m.group(0) if not n else "#%02x%02x%02x%s" % (*n, alpha)


def rgb_sub(m):
    parts = [p.strip() for p in m.group(2).split(",")]
    try:
        r, g, b = (int(float(p)) for p in parts[:3])
    except ValueError:
        return m.group(0)
    if (r, g, b) == (255, 255, 255) or (r, g, b) == (0, 0, 0):
        return m.group(0)  # white/black glows and shadows: keep
    n = navy(r, g, b)
    if not n:
        return m.group(0)
    return f"{m.group(1)}({n[0]},{n[1]},{n[2]}{(',' + ','.join(parts[3:])) if len(parts) > 3 else ''})"


def recolour(decls):
    decls = re.sub(r"#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b", hex_sub, decls)
    return re.sub(r"\b(rgba?)\(([^)]*)\)", rgb_sub, decls)


def stronger(selector):
    """.dark -> .dark.dark: matches the same elements, but outranks the same rule added later by a script."""
    return re.sub(r"\.dark\b", ".dark.dark", selector, count=1)


out, kept = [], 0
# plain rules only (no @media / @keyframes blocks): selector { declarations }
for m in re.finditer(r"(?<=[}\n])\s*([^{}@]+?)\{([^{}]*)\}", css):
    selectors = [s.strip() for s in m.group(1).split(",")]
    dark = [s for s in selectors if re.search(r"\.dark\b", s)]
    if not dark:
        continue
    new = recolour(m.group(2))
    if new == m.group(2):
        continue
    out.append(",\n".join(stronger(s) for s in dark) + " {" + new.rstrip() + "\n}")
    kept += 1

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
        if b < 0 or any(c in text[hit.end():b] for c in stop[1:]) or b - hit.end() > 400:
            continue
        e = text.find("}", b)
        body = text[b + 1:e]
        if e < 0 or "{" in body or any(c in body for c in "\"'`$"):
            continue
        if (a, b) in seen:
            continue
        seen.add((a, b))
        yield type("M", (), {"group": lambda self, n, s=text[a:b], d=body: s if n == 1 else d})()


# dark-theme styles that scripts add to the page themselves (written as CSS text inside the .js files)
from_js = 0
import glob
for f in sorted(glob.glob(os.path.join(root, "scripts/**/*.js"), recursive=True) + glob.glob(os.path.join(root, "unsorted/*.js")) + glob.glob(os.path.join(root, "mod/**/*.js"), recursive=True)):
    text = open(f).read()
    for m in js_rules(text):
        selectors = [s.strip() for s in m.group(1).split(",") if re.search(r"\.dark\b", s)]
        new = recolour(m.group(2))
        if not selectors or new == m.group(2):
            continue
        out.append("/* from " + os.path.relpath(f, root) + " */\n" + ",\n".join(stronger(s) for s in selectors) + " {" + new.replace(";", ";\n  ").rstrip() + "\n}")
        from_js += 1

HAND = """
/* ---- hand-written touches in the NaBloo logo's colours: navy #1d3a6b, white, magenta #f206fd ---- */
/* the logo's navy behind everything */
.phone.dark.dark {
  background: #1d3a6b;
}
/* menu screens: a slightly deeper navy so the rows stand out */
.phone.dark.dark .screen {
  background: #18325e;
}
/* section labels: a band in the logo's magenta (a little deeper, so white text stays readable) */
.phone.dark.dark .sec {
  background: #b40cc0;
  color: #fff;
}
/* rows: the logo navy, with a faint white divider */
.phone.dark.dark .row {
  background: #1d3a6b;
  border-bottom-color: #ffffff14;
}
.phone.dark.dark .row:active {
  background: #26487f;
}
/* the Age button in the logo's magenta, with its white ring (like the crown) */
.phone.dark.dark .age-btn {
  background: #d10ade;
}
"""

header = """/* NaBlooLife theme (nabloo-theme.css): the dark theme recoloured to match the main menu (menu.html).
 * GENERATED by tools/make-theme.py from style/game.css: greys become navy blues of the same brightness.
 * Edit the generator (or the hand-written part at the end) and rebuild instead of editing the rules by hand.
 * Loaded after game.css by game.html. Only affects the dark theme (the default); remove the <link> to switch it off.
 */
"""
path = os.path.join(root, "style/nabloo-theme.css")
open(path, "w").write(header + "\n\n".join(out) + "\n" + HAND)
print(f"{kept} dark rules from game.css + {from_js} from scripts recoloured -> {path}")
