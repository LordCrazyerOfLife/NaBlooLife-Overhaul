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


BG_DARK = luminance(0x1E, 0x1F, 0x22)  # the dark theme's page background
TEXT_TINT = 0.55  # text: a soft lavender, not a loud purple
INK_HUE = 275 / 360  # purple-black surfaces, like the mockup
INK_TINT = 0.32
SURFACE_TINT = 0.06  # dark backgrounds: neutral grey with the faintest hint of purple


def with_luminance(hue, sat, target):
    """The colour of this hue and saturation whose perceived brightness (WCAG luminance) is `target`."""
    lo, hi = 0.0, 1.0
    for _ in range(30):
        mid = (lo + hi) / 2
        if luminance(*(x * 255 for x in colorsys.hls_to_rgb(hue, mid, sat))) < target:
            lo = mid
        else:
            hi = mid
    nr, ng, nb = colorsys.hls_to_rgb(hue, (lo + hi) / 2, sat)
    return round(nr * 255), round(ng * 255), round(nb * 255)


def purple(r, g, b, role="fill", lift=False):
    """A blue or cyan colour in the logo's style; anything else: None. Brightness is kept, so contrast is too.
    role "text": a soft lavender. With lift (dark-theme rules, where the text sits on dark grey) it is made at
    least 7:1 against the background, so no purple text is dim.
    role "fill" (backgrounds, borders, shadows): dark ones become neutral dark grey (no muddy purple bands),
    brighter ones (buttons, badges) become the logo's purple."""
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if max(r, g, b) - min(r, g, b) < 18 and role == "fill" and l < 0.45:
        # a dark grey background or border: purple-black, a little darker than before (the mockup's #0b0810..#1a1424)
        return with_luminance(INK_HUE, INK_TINT, luminance(r, g, b) * 0.8)
    if s < 0.12 or max(r, g, b) - min(r, g, b) < 18 or not (BLUE_HUES[0] <= h <= BLUE_HUES[1]):
        return None
    target = luminance(r, g, b)
    if role == "text":
        if lift:
            target = max(target, 7 * (BG_DARK + 0.05) - 0.05)
        return with_luminance(PURPLE_HUE, TEXT_TINT, target)
    if target < 0.06:
        return with_luminance(INK_HUE, INK_TINT, target * 0.8)
    return with_luminance(PURPLE_HUE, s, target)


TEXT_PROPS = ("color", "fill", "stroke", "caret-color", "-webkit-text-fill-color", "text-decoration-color", "text-shadow")


def recolour(decls, lift=False):
    """Recolours each declaration by what its colour is used for (text or fill)."""
    out = []
    for decl in decls.split(";"):
        prop = decl.split(":", 1)[0].strip().lower()
        role = "text" if prop in TEXT_PROPS else "fill"

        def hex_sub(m):
            h = m.group(1)
            if len(h) in (3, 4):
                h = "".join(c * 2 for c in h)
            n = purple(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), role, lift)
            return m.group(0) if not n else "#%02x%02x%02x%s" % (*n, h[6:8] if len(h) == 8 else "")

        def rgb_sub(m):
            parts = [x.strip() for x in m.group(2).split(",")]
            try:
                n = purple(*(int(float(x)) for x in parts[:3]), role, lift)
            except (ValueError, TypeError):
                return m.group(0)
            if not n:
                return m.group(0)
            return f"{m.group(1)}({n[0]},{n[1]},{n[2]}{(',' + ','.join(parts[3:])) if len(parts) > 3 else ''})"

        decl = re.sub(r"#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b", hex_sub, decl)
        out.append(re.sub(r"\b(rgba?)\(([^)]*)\)", rgb_sub, decl))
    return ";".join(out)


def stronger(selector):
    """.dark -> .dark.dark: matches the same elements, but outranks the same rule added later by a script."""
    return re.sub(r"\.dark\b", ".dark.dark", selector, count=1)


# things the theme leaves exactly as the game draws them
KEEP_AS_IS = re.compile(r"\.community\b|#heirBtn\b|#discordLink\b")


def dark_only(selector):
    """A normal rule, limited to the dark theme WITHOUT making it stronger: `.x .y` -> `:where(.phone.dark) .x .y`.
    :where() adds no strength, so this copy beats the original only by coming later, and every dark-theme rule
    (.phone.dark ...) still wins over it, as it did over the original. None if it can't be done safely
    (rules for the page itself, for other themes, or for things outside the game screen)."""
    if re.match(r"\s*(html|body|:root|\*|@)", selector) or KEEP_AS_IS.search(selector) or re.search(r"\.(gold|light|halloween|christmas|famous)\b", selector):
        return None
    if selector.startswith(".phone"):
        return re.sub(r"^\.phone\b", ".phone:where(.dark)", selector, count=1)
    return ":where(.phone.dark) " + selector


out = []
dark_rules = other_rules = 0
# plain rules (also the ones inside @media blocks): selector { declarations }
for m in re.finditer(r"(?<=[}\n])\s*([^{}@]+?)\{([^{}]*)\}", css):
    new = recolour(m.group(2), lift=bool(re.search(r"\.dark\b", m.group(1))))
    if new == m.group(2):
        continue
    selectors = [s.strip() for s in m.group(1).split(",") if s.strip()]
    dark = [stronger(s) for s in selectors if re.search(r"\.dark\b", s) and not KEEP_AS_IS.search(s)]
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
        new = recolour(body, lift=True)
        if selectors and new != body:
            out.append(f"/* from {os.path.relpath(f, root)} */\n" + ",\n".join(selectors) + " {" + new.rstrip() + "\n}")
            js_count += 1

HAND = """
/* ==== hand-written layer: the NaBloo mockup look (purple-black, glowing purple accents, rounded cards) ==== */
.phone.dark.dark {
  --blue: #9b2fe0;
  --blue-dark: #6a1fb0;
  --blue-line: #8a2fd0;
  --link: #e3b0f7;
  --cyan: #e3b0f7;
  --nb-ink: #0b0810; /* page */
  --nb-card: #141019; /* cards and panels */
  --nb-line: #2a2236; /* card borders */
  --nb-purple: #a63bff; /* accent */
  --nb-glow: rgba(166, 59, 255, 0.45);
  background: radial-gradient(70% 40% at 90% 0%, #3a1663 0%, transparent 70%), var(--nb-ink);
}
.phone.dark.dark .stats,
.phone.dark.dark .log,
.phone.dark.dark .dock {
  background: transparent;
}

/* ---- top bar: dark with a purple glow, outlined pills with purple rings */
.phone.dark.dark .topbar {
  background: radial-gradient(60% 140% at 85% 0%, #4a1c7a 0%, transparent 65%), #0d0a13;
}
.phone.dark.dark .topbar .pill,
.phone.dark.dark .topbar .menu-btn {
  border-color: var(--nb-purple);
  background: #160f20;
  box-shadow: 0 0 calc(10px * var(--ui-size)) var(--nb-glow);
}
/* a thin line between the top bar and the news */
.phone.dark.dark .topbar {
  border-bottom: 1px solid #4a2a72;
}
/* the achievement (ribbon) icon a little smaller: 18x21 instead of 22x26 */
.phone.dark.dark .pill.stars svg {
  width: calc(18px * var(--ui-size));
  height: calc(21px * var(--ui-size));
}
.phone.dark.dark .logo-text {
  color: #fff;
}

/* ---- news ticker: a purple NEWS pill */
.phone.dark.dark #flTicker {
  background: #0f0b16;
  border-bottom: 1px solid var(--nb-line);
}
.phone.dark.dark #flTicker .tk-tag {
  background: linear-gradient(#b04dff, #7d24d6);
  color: #fff;
  border-radius: 999px;
}

/* ---- profile: white name, magenta job, green money, purple glow line underneath */
.phone.dark.dark .profile {
  background: #100c17;
  border-bottom: 1px solid #5d2a96;
  box-shadow: 0 1px calc(8px * var(--ui-size)) var(--nb-glow);
}
.phone.dark.dark .profile #pname {
  color: #fff;
  text-decoration: none;
}
.phone.dark.dark .profile #pjob {
  color: #d24bff;
}
.phone.dark.dark .profile .amt {
  color: #5ee38a;
}
.phone.dark.dark .profile .lbl {
  color: #fff;
}
.phone.dark.dark .profile .mcol + .mcol {
  border-left: 1px solid var(--nb-line);
  padding-left: calc(10px * var(--ui-size));
}

/* ---- life log: each year is a rounded card */
.phone.dark.dark .year {
  background: var(--nb-card);
  border: 1px solid var(--nb-line);
  border-radius: calc(14px * var(--ui-size));
  padding: calc(8px * var(--ui-size)) calc(12px * var(--ui-size)) calc(10px * var(--ui-size));
  margin-bottom: calc(8px * var(--ui-size));
}
.phone.dark.dark .year h3 {
  color: #c84bff;
  font-size: calc(15px * var(--ui-size));
  line-height: calc(20px * var(--ui-size));
}
.phone.dark.dark .year p {
  color: #ece8f2;
}

/* ---- bottom bar: a rounded dark panel with a purple border */
.phone.dark.dark .nav {
  background: var(--nb-card);
  border: 1px solid #4a2a72;
  border-radius: calc(14px * var(--ui-size));
  margin: 0 calc(6px * var(--ui-size));
  overflow: visible;
}
.phone.dark.dark .tab {
  border-color: var(--nb-line);
}
/* tab icons: solid purple circles with the white icon (the game colours them with --cyan, which is pale lavender
   here because it's also used for text). The orange Occupation circle and picture icons keep their own look. */
.phone.dark.dark .ic:not(.orange):not(.img) {
  background: #9b2fe0;
}
/* the Occupation icon (Infant, School, Job, Prison, Juvie) is a picture of an orange circle (#f87000): this hue shift
   turns it into the same purple (#9e46ff) and keeps the white inside pure white. Not the Death icon. */
.phone.dark.dark .tab[data-tab="Occupation"]:not([data-mode="dead"]) .ic.img img {
  filter: hue-rotate(222deg) saturate(4);
}
.phone.dark.dark .ic.orange {
  background: #9b2fe0;
}
.phone.dark.dark .tab span {
  color: #fff;
}
/* ---- the Age button: purple gradient with a glowing magenta ring; week and age-down: dark purple, purple ring */
.phone.dark.dark .age-btn {
  --green: #8f2ee8; /* the button's fill (its notch rims and cut-outs stay as the game draws them) */
  --rim: #e25bff;
  border-color: #e25bff;
  box-shadow: inset 0 0 calc(20px * var(--ui-size)) rgba(255, 140, 255, 0.55);
}
/* the game masks the button to cut the two notches for "1 Week" and "Age -". That mask is a square, so any glow
   showed up as a faded square. A third, round layer keeps everything inside the circle. (Not for the died, gold,
   rainbow and 2018 looks, which switch the mask off.) */
.phone.dark.dark:not(.died):not(.gold):not(.rainbow):not(.y2018) .age-btn {
  -webkit-mask:
    radial-gradient(circle at var(--nx) var(--ny), transparent calc(23.5px * var(--ui-size)), #000 calc(24px * var(--ui-size))) border-box,
    radial-gradient(circle at var(--wx) var(--ny), transparent calc(23.5px * var(--ui-size)), #000 calc(24px * var(--ui-size))) border-box,
    radial-gradient(circle closest-side, #000 calc(100% - 1px), transparent 100%) border-box;
  -webkit-mask-composite: source-in;
  mask:
    radial-gradient(circle at var(--nx) var(--ny), transparent calc(23.5px * var(--ui-size)), #000 calc(24px * var(--ui-size))) border-box,
    radial-gradient(circle at var(--wx) var(--ny), transparent calc(23.5px * var(--ui-size)), #000 calc(24px * var(--ui-size))) border-box,
    radial-gradient(circle closest-side, #000 calc(100% - 1px), transparent 100%) border-box;
  mask-composite: intersect;
}
.phone.dark.dark .week-btn,
.phone.dark.dark .minus {
  background: #2a1340;
  border-color: #b34dff;
  box-shadow: 0 0 calc(10px * var(--ui-size)) var(--nb-glow);
}

/* ---- stats: a rounded card; rounded bars, each stat in its own colour (low and critical keep orange and red) */
.phone.dark.dark .stats {
  background: var(--nb-card);
  border: 1px solid var(--nb-line);
  border-radius: calc(14px * var(--ui-size));
  margin: calc(8px * var(--ui-size)) calc(8px * var(--ui-size)) 0;
}
.phone.dark.dark .stat-l {
  color: #fff;
  border-right-color: transparent;
}
.phone.dark.dark .stats .bar {
  background: transparent;
}
.phone.dark.dark .stats .bar .bi {
  background: #241c2e;
  border-radius: 999px;
  overflow: hidden;
  top: 18%;
  bottom: 18%;
}
.phone.dark.dark .stats .fill {
  border-radius: 999px;
}
.phone.dark.dark .stats .bar .pct {
  color: #fff;
}
/* the Body line under the bars: "Body" in purple, like the mockup */
.phone.dark.dark .stat-l.bg-chip {
  color: #c84bff;
}
/* bars in order: Happiness, Health, Mental Health, Insanity, Smarts, Looks */
.phone.dark.dark .stats > .bar:nth-child(2) .fill:not(.low):not(.crit) { background: linear-gradient(90deg, #d22fe8, #f040ff); }
.phone.dark.dark .stats > .bar:nth-child(4) .fill:not(.low):not(.crit) { background: linear-gradient(90deg, #3fcf6a, #5ee38a); }
.phone.dark.dark .stats > .bar:nth-child(6) .fill:not(.low):not(.crit) { background: linear-gradient(90deg, #7a2fe0, #a24bff); }
.phone.dark.dark .stats .fill.insane { background: linear-gradient(90deg, #d0306a, #f04a8a); }
.phone.dark.dark .stats > .bar:nth-child(10) .fill:not(.low):not(.crit) { background: linear-gradient(90deg, #2f86e8, #4aa8ff); }
.phone.dark.dark .stats > .bar:nth-child(12) .fill:not(.low):not(.crit) { background: linear-gradient(90deg, #7a2fe0, #9b4bff); }

/* ---- menu screens: purple-black, rows as a dark panel, section bands quiet with lavender text */
.phone.dark.dark .screen {
  background: var(--nb-ink);
}
.phone.dark.dark .s-head {
  background: radial-gradient(60% 140% at 85% 0%, #4a1c7a 0%, transparent 65%), #0d0a13;
}
.phone.dark.dark .row {
  background: var(--nb-card);
  border-bottom-color: var(--nb-line);
}
.phone.dark.dark .sec {
  background: #1c1428;
  color: #e3b0f7;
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
