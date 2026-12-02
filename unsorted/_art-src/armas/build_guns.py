"""Builds guns/ (game art) + the JS catalog block for arms.js from the sprite sheets in _art-src/armas and the modular Glocks.

    python -I _art-src/armas/build_guns.py            # writes guns/..., _art-src/armas/_catalog.generated.js
    python -I _art-src/armas/build_guns.py --splice   # ... and puts the catalog block into arms.js between the markers

Sources
  _art-src/armas/{aks,armas1,armas2,pistolas,subfusiles}/item-NNN.png   loose guns (cut with split_blobs.py)
  test/weapon-mods/assets/weapons/glock_NN.png + mods/glock_NN/mag_*.png   the 12 modular Glocks (open magwell + mag layers)
  _art-src/glock/mags/item-NNN.png                                       the 12 magazines (icons)
Outputs
  guns/pistols|smg|ar|ak|rifles/<id>.png     trimmed sprites
  guns/glock/glockNN.png                      base pistol (no floor plate), trimmed
  guns/glock/glockNN-std.png / -mXX.png       mag layers (the pistol's own plate / sheet magazine XX), trimmed
  guns/glock/glockNN-icon.png                 base + own plate, trimmed (shop icon / fallback)
  guns/glock/mags/mXX.png                     magazine icons
  guns/switch/switch-<color>.png              switch icons (recolored control part)
  the glock layer offsets go in the generated JS (GLOCK_LAYERS)
"""
import json, os, shutil, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
G = os.path.join(ROOT, "guns")
W = os.path.join(ROOT, "test", "weapon-mods", "assets", "weapons")
MAGSRC = os.path.join(ROOT, "_art-src", "glock", "mags")
V = 1  # cache-buster in the icon urls

# ---------------------------------------------------------------- catalog
# (id, sheet, item#, folder, (en, es, pt), cat, price, power, heat, extra)   extra: age, hunt, grp, mini
# legal=1 -> sold by the Gun Store (age gate); otherwise it is illegal and sold by a street dealer (dealer key in "d")
LEGAL = 1
def N(en, es=None, pt=None):
    return (en, es or en, pt or es or en)

GLOCKS = [  # id -> name, legal?, price, dealer
    (1, N("Glock 17"), 1, 580), (2, N("Glock 19 Gen 4"), 1, 550), (3, N("Glock 26", "Glock 26", "Glock 26"), 1, 500),
    (4, N("Glock 43"), 1, 450), (5, N("Glock 34 · Ported", "Glock 34 · Con puertos", "Glock 34 · Com portas"), 0, 1100),
    (6, N("Glock 19X · Coyote", "Glock 19X · Coyote", "Glock 19X · Coyote"), 0, 900), (7, N("Glock 19"), 1, 550),
    (8, N("Glock 17 Gen 5"), 1, 620), (9, N("Glock 19 · Red Trigger", "Glock 19 · Gatillo rojo", "Glock 19 · Gatilho vermelho"), 0, 950),
    (10, N("Glock 17 · Optic", "Glock 17 · Con mira", "Glock 17 · Com mira"), 0, 1200),
    (11, N("Glock 19 · Silver Slide", "Glock 19 · Corredera plateada", "Glock 19 · Ferrolho prateado"), 0, 1000),
    (12, N("Glock 42"), 1, 400),
]

GUNS = []
def add(id, sheet, n, folder, name, cat, price, power, heat=0, **x):
    GUNS.append(dict(id=id, sheet=sheet, n=n, folder=folder, name=name, cat=cat, price=price, power=power, heat=heat, **x))

# ---- legal: pistols (pistolas / armas1)
P = "pistols"
add("m1911", "pistolas", 9, P, N("M1911"), "pistol", 700, 0.07, age=21)
add("m1911w", "pistolas", 2, P, N("M1911 · Wood Grips", "M1911 · Cachas de madera", "M1911 · Cabos de madeira"), "pistol", 750, 0.07, age=21)
add("m1911c", "pistolas", 10, P, N("M1911 · Custom", "M1911 · Custom", "M1911 · Custom"), "pistol", 900, 0.075, age=21)
add("b92", "armas1", 9, P, N("Beretta 92FS"), "pistol", 650, 0.065, age=21)
add("b92b", "pistolas", 3, P, N("Beretta 92"), "pistol", 600, 0.065, age=21)
add("b92c", "pistolas", 11, P, N("Beretta 92 · Black", "Beretta 92 · Negra", "Beretta 92 · Preta"), "pistol", 620, 0.065, age=21)
add("deagle", "pistolas", 4, P, N("Desert Eagle"), "pistol", 1500, 0.11, age=21)
add("p08", "pistolas", 5, P, N("Luger P08"), "pistol", 800, 0.06, age=21)
add("c96", "pistolas", 6, P, N("Mauser C96"), "pistol", 850, 0.06, age=21)
add("ppk", "pistolas", 7, P, N("Walther PPK"), "pistol", 450, 0.045, age=21)
add("cz75", "pistolas", 12, P, N("CZ 75"), "pistol", 600, 0.065, age=21)
add("p226", "pistolas", 14, P, N("SIG P226"), "pistol", 750, 0.07, age=21)
add("usp", "pistolas", 15, P, N("HK USP"), "pistol", 700, 0.07, age=21)
add("mak", "pistolas", 16, P, N("Makarov"), "pistol", 400, 0.05, age=21)
# ---- legal: revolvers
add("python", "pistolas", 8, P, N("Colt Python .357"), "revolver", 800, 0.085, age=21)
add("magnum", "armas1", 5, P, N("Magnum Revolver .357", "Revólver Magnum .357", "Revólver Magnum .357"), "revolver", 850, 0.09, age=21)
add("snub", "pistolas", 13, P, N("Snub-Nose .38", "Revólver corto .38", "Revólver curto .38"), "revolver", 400, 0.05, age=21)
# ---- legal: shotgun + hunting
R = "rifles"
add("pump", "armas1", 10, R, N("Pump Shotgun", "Escopeta de bombeo", "Escopeta pump"), "shotgun", 450, 0.12, age=18, hunt=1)
add("m14", "armas1", 8, R, N("M14 Rifle", "Rifle M14", "Rifle M14"), "hunting", 900, 0.11, age=18, hunt=2)
add("awm", "armas1", 4, R, N("AWM Sniper .308", "Francotirador AWM .308", "Sniper AWM .308"), "hunting", 1800, 0.14, age=18, hunt=2)
add("svd", "armas2", 8, R, N("SVD Dragunov"), "hunting", 1500, 0.13, age=18, hunt=2)

# ---- street (Ortiz): AK family
K = "ak"
AKS = [
    ("draco", "armas2", 10, N("Draco"), 4000, 0.20, 9, dict()),
    ("mdraco", "aks", 7, N("Mini Draco"), 3200, 0.17, 8, dict(mini=1)),
    ("akm", "aks", 1, N("AKM"), 3000, 0.18, 8, {}),
    ("akml", "aks", 2, N("AKM · Laminate", "AKM · Laminado", "AKM · Laminado"), 3200, 0.18, 8, {}),
    ("akmd", "armas2", 1, N("AKM · Dark Wood", "AKM · Madera oscura", "AKM · Madeira escura"), 3100, 0.18, 8, {}),
    ("akms", "aks", 10, N("AKMS · Under-Folder", "AKMS · Plegable abajo", "AKMS · Dobrável embaixo"), 3500, 0.18, 8, {}),
    ("akmsw", "armas2", 11, N("AKMS · Wood Folder", "AKMS · Plegable de madera", "AKMS · Dobrável de madeira"), 3500, 0.18, 8, {}),
    ("ak74p", "aks", 3, N("AK-74 · Plum", "AK-74 · Ciruela", "AK-74 · Ameixa"), 3300, 0.19, 8, {}),
    ("ak74p2", "armas2", 3, N("AK-74 · Plum Mag", "AK-74 · Cargador ciruela", "AK-74 · Pente ameixa"), 3300, 0.19, 8, {}),
    ("ak74", "aks", 8, N("AK-74 · Black", "AK-74 · Negro", "AK-74 · Preto"), 3400, 0.19, 8, {}),
    ("ak74f", "armas2", 2, N("AK-74 · Folding", "AK-74 · Plegable", "AK-74 · Dobrável"), 3600, 0.19, 8, {}),
    ("ak74m", "aks", 5, N("AK-74M"), 3800, 0.2, 9, {}),
    ("aks74u", "aks", 4, N("AKS-74U"), 3600, 0.18, 9, {}),
    ("aks74uw", "armas2", 4, N("AKS-74U · Wood", "AKS-74U · Madera", "AKS-74U · Madeira"), 3600, 0.18, 9, {}),
    ("akth", "aks", 9, N("AK · Thumbhole", "AK · Culata agujero", "AK · Coronha vazada"), 3700, 0.19, 8, {}),
    ("ak12", "aks", 11, N("AK-12"), 4600, 0.22, 10, {}),
    ("ak103", "aks", 12, N("AK-103 · Folding", "AK-103 · Plegable", "AK-103 · Dobrável"), 4200, 0.2, 9, {}),
    ("akt", "armas2", 5, N("AK · Tactical", "AK · Táctico", "AK · Tático"), 4400, 0.21, 10, {}),
    ("akmod", "armas2", 7, N("AK · Modern", "AK · Moderno", "AK · Moderno"), 4500, 0.21, 10, {}),
    ("akr", "armas2", 9, N("AK · Rail", "AK · Con riel", "AK · Com trilho"), 4400, 0.21, 10, {}),
    ("akrec", "armas2", 12, N("AK · Suppressed Recon", "AK · Reconocimiento silenciado", "AK · Reconhecimento silenciado"), 5200, 0.22, 7, {}),
    ("rpk", "aks", 6, N("RPK"), 5200, 0.24, 10, {}),
    ("rpkb", "armas2", 6, N("RPK · Bipod", "RPK · Con bípode", "RPK · Com bipé"), 5400, 0.24, 10, {}),
]
for id, sh, n, name, price, power, heat, x in AKS:
    add(id, sh, n, K, name, "ak", price, power, heat, grp="ak", illegal=1, dealer="ortiz", **x)

# ---- street (Viper): SMGs, ARs, MG
S = "smg"
SMGS = [
    ("mp40", "subfusiles", 1, N("MP40"), 2600, 0.15, 8), ("mp38", "subfusiles", 5, N("MP38"), 2500, 0.15, 8),
    ("tommy", "subfusiles", 2, N("Thompson M1928"), 3000, 0.16, 8), ("ppsh", "subfusiles", 6, N("PPSh-41"), 2800, 0.16, 8),
    ("uzi", "subfusiles", 3, N("Uzi"), 2700, 0.15, 8), ("mac10", "subfusiles", 7, N("MAC-10 · Suppressed", "MAC-10 · Silenciada", "MAC-10 · Silenciada"), 2300, 0.14, 6),
    ("mp5", "subfusiles", 4, N("MP5"), 3400, 0.17, 9), ("mp5k", "armas1", 2, N("MP5K"), 3200, 0.16, 9),
    ("mp7", "armas1", 6, N("MP7"), 3800, 0.17, 9), ("p90", "subfusiles", 8, N("P90"), 4200, 0.18, 9),
    ("vector", "subfusiles", 9, N("Kriss Vector"), 4300, 0.18, 9), ("ump", "subfusiles", 10, N("UMP45"), 3600, 0.17, 9),
    ("scorpion", "subfusiles", 11, N("Scorpion EVO"), 3500, 0.17, 9), ("mpx", "subfusiles", 15, N("MPX"), 4000, 0.18, 9),
    ("vityaz", "subfusiles", 16, N("Vityaz SMG"), 3300, 0.17, 9), ("b93", "subfusiles", 13, N("Beretta 93R · Stock", "Beretta 93R · Con culata", "Beretta 93R · Com coronha"), 2400, 0.12, 7),
]
for id, sh, n, name, price, power, heat in SMGS:
    add(id, sh, n, S, name, "smg", price, power, heat, grp="smg", illegal=1, dealer="viper")
A = "ar"
ARS = [
    ("m4", "armas1", 3, N("M4A1"), 5200, 0.24, 11), ("m16", "subfusiles", 12, N("M16A1"), 4800, 0.23, 11),
    ("hk416", "armas1", 11, N("HK416"), 6000, 0.26, 12), ("famas", "armas1", 7, N("FAMAS"), 5600, 0.25, 11),
    ("tavor", "subfusiles", 14, N("Tavor · Suppressed", "Tavor · Silenciado", "Tavor · Silenciado"), 5800, 0.25, 9),
    ("saw", "armas1", 12, N("M249 SAW"), 9500, 0.34, 15),
]
for id, sh, n, name, price, power, heat in ARS:
    add(id, sh, n, A, name, "ar", price, power, heat, grp="ar", illegal=1, dealer="viper")

# ---- magazines of the Glocks (sheet order = mag_01..mag_12)
GMAGS = [  # key, (en, es, pt), price, power, heat, illegal
    ("m01", N("Glock Mag (15 rounds)", "Cargador de Glock (15 balas)", "Pente de Glock (15 balas)"), 40, 0.0, 0, 0),
    ("m02", N("Glock Pinky Mag (17 rounds)", "Cargador de Glock con meñique (17 balas)", "Pente de Glock com mindinho (17 balas)"), 60, 0.005, 0, 0),
    ("m03", N("Glock Extended Mag +3 (19 rounds)", "Cargador extendido +3 de Glock (19 balas)", "Pente estendido +3 de Glock (19 balas)"), 80, 0.01, 0, 0),
    ("m04", N("Glock Extended Mag +5 (22 rounds)", "Cargador extendido +5 de Glock (22 balas)", "Pente estendido +5 de Glock (22 balas)"), 100, 0.015, 1, 0),
    ("m05", N("Glock Short Extended Mag (20 rounds)", "Cargador extendido corto de Glock (20 balas)", "Pente estendido curto de Glock (20 balas)"), 90, 0.012, 0, 0),
    ("m06", N("Glock Extended Mag +7 (24 rounds)", "Cargador extendido +7 de Glock (24 balas)", "Pente estendido +7 de Glock (24 balas)"), 120, 0.02, 1, 0),
    ("m07", N("Glock Stick Mag (33 rounds)", "Cargador largo de Glock (33 balas)", "Pente longo de Glock (33 balas)"), 140, 0.025, 1, 0),
    ("m08", N("Glock Drum Mag (50 rounds)", "Cargador de tambor de Glock (50 balas)", "Pente tambor de Glock (50 balas)"), 350, 0.05, 3, 1),
    ("m09", N("Glock Clear Mag (22 rounds)", "Cargador transparente de Glock (22 balas)", "Pente transparente de Glock (22 balas)"), 110, 0.015, 1, 0),
    ("m10", N("Glock Grip-Sleeve Mag (21 rounds)", "Cargador con funda de Glock (21 balas)", "Pente com capa de Glock (21 balas)"), 100, 0.012, 0, 0),
    ("m11", N("Glock Red Plate Mag (22 rounds)", "Cargador placa roja de Glock (22 balas)", "Pente placa vermelha de Glock (22 balas)"), 110, 0.015, 1, 0),
    ("m12", N("Glock Dual Drum Mag (100 rounds)", "Cargador doble tambor de Glock (100 balas)", "Pente tambor duplo de Glock (100 balas)"), 700, 0.08, 4, 1),
]

# ---------------------------------------------------------------- helpers
def trim(im, pad=1):
    a = np.array(im.convert("RGBA"))
    ys, xs = np.where(a[..., 3] > 8)
    x0, x1, y0, y1 = max(0, xs.min() - pad), min(im.width, xs.max() + 1 + pad), max(0, ys.min() - pad), min(im.height, ys.max() + 1 + pad)
    return im.crop((x0, y0, x1, y1)), (int(x0), int(y0), int(x1 - x0), int(y1 - y0))

def save(im, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, optimize=True)

def js_str(t):
    return json.dumps(t, ensure_ascii=False)

def Tcall(name):
    return "T(%s, %s, %s)" % tuple(js_str(x) for x in name)


def main():
    out_guns, sizes = [], 0
    # ---- loose guns
    for g in GUNS:
        src = os.path.join(HERE, g["sheet"], "item-%03d.png" % g["n"])
        im, _ = trim(Image.open(src).convert("RGBA"))
        rel = "guns/%s/%s.png" % (g["folder"], g["id"])
        save(im, os.path.join(ROOT, rel))
        g["icon"] = rel
    # ---- glocks
    layers = {}
    for n, name, legal, price in GLOCKS:
        gid = "glock%02d" % n
        base, bb = trim(Image.open(os.path.join(W, "glock_%02d.png" % n)))
        save(base, os.path.join(G, "glock", gid + ".png"))
        L = {"base": bb, "mags": {}}
        std, sb = trim(Image.open(os.path.join(W, "mods", "glock_%02d" % n, "mag_std.png")))
        save(std, os.path.join(G, "glock", gid + "-std.png"))
        L["mags"]["std"] = sb
        for m in range(1, 13):
            im, mb = trim(Image.open(os.path.join(W, "mods", "glock_%02d" % n, "mag_%02d.png" % m)))
            save(im, os.path.join(G, "glock", "%s-m%02d.png" % (gid, m)))
            L["mags"]["m%02d" % m] = mb
        # shop icon: pistol + its own plate
        full = Image.open(os.path.join(W, "glock_%02d.png" % n)).convert("RGBA")
        full.alpha_composite(Image.open(os.path.join(W, "mods", "glock_%02d" % n, "mag_std.png")).convert("RGBA"))
        ic, _ = trim(full)
        save(ic, os.path.join(G, "glock", gid + "-icon.png"))
        layers[gid] = L
    # ---- magazine icons
    for m in range(1, 13):
        im, _ = trim(Image.open(os.path.join(MAGSRC, "item-%03d.png" % m)), 2)
        save(im, os.path.join(G, "glock", "mags", "m%02d.png" % m))
    # ---- switch icons (recolored control part; the old whole-gun switch-<color>.png are gone)
    base = Image.open(os.path.join(G, "attachments", "auto-sear.png")).convert("RGBA")   # the old control part, kept as the sear icon
    os.makedirs(os.path.join(G, "switch"), exist_ok=True)
    colors = {"red": (225, 45, 45), "blue": (45, 115, 235), "green": (50, 185, 85), "gold": (235, 185, 45), "pink": (245, 115, 175),
              "purple": (155, 75, 215), "orange": (245, 135, 35), "white": (238, 238, 238)}
    big = base.resize((base.width * 2, base.height * 2), Image.LANCZOS)
    a = np.array(big).astype(np.float32)
    lum = a[..., :3].mean(-1, keepdims=True) / 255.0
    for cname, col in colors.items():
        o = a.copy()
        o[..., :3] = np.clip(np.array(col, np.float32) * (0.35 + 0.9 * lum), 0, 255)
        Image.fromarray(o.astype(np.uint8), "RGBA").save(os.path.join(G, "switch", "switch-%s.png" % cname), optimize=True)

    # ---------------------------------------------------------------- JS block
    L = []
    L.append("  // <<GUNS-GENERATED (_art-src/armas/build_guns.py: no editar a mano, edita el script y corre --splice)")
    L.append("  // grp = familia de cargadores/accesorios: glock | ak | ar | smg. sec = título de sección en el dealer. glk = capas del Glock modular.")
    L.append("  const GUNS = {")
    L.append("    // ---- Glocks modulares (cargadores intercambiables que se ven en el arma)")
    for n, name, legal, price in GLOCKS:
        gid = "glock%02d" % n
        parts = ["n: " + Tcall(name), 'cat: "glock"', "price: %d" % price, "power: 0.06" if legal else "power: 0.08"]
        if not legal:
            parts += ["heat: 4", "illegal: 1"]
        parts += ['grp: "glock"', 'glk: "%s"' % gid, 'icon: "guns/glock/%s-icon.png?v=%d"' % (gid, V)]
        if legal:
            parts.append("age: 21")
        else:
            parts.append('dealer: "ray"')
        L.append("    %s: { %s }," % (gid, ", ".join(p for p in parts if p)))
    L.append("    // ---- armas sueltas (legales: tienda; ilegales: dealers de la calle)")
    for g in GUNS:
        parts = ["n: " + Tcall(g["name"]), 'cat: "%s"' % g["cat"], "price: %d" % g["price"], "power: %s" % g["power"]]
        if g["heat"]:
            parts.append("heat: %d" % g["heat"])
        for k in ("illegal", "grp", "mini", "age", "hunt"):
            if k in g:
                parts.append(('%s: "%s"' if k == "grp" else "%s: %s") % (k, g[k]))
        if "dealer" in g:
            parts.append('dealer: "%s"' % g["dealer"])
        parts.append('icon: "%s?v=%d"' % (g["icon"], V))
        L.append("    %s: { %s }," % (g["id"], ", ".join(parts)))
    L.append("  };")
    L.append("  const GLOCK_LAYERS = " + json.dumps(layers, separators=(",", ":")) + ";")
    L.append("  const GMAGS = [")
    for key, name, price, power, heat, ill in GMAGS:
        L.append('    ["glock:%s", %s, %d, %s, %d, %d],' % (key, Tcall(name), price, power, heat, ill))
    L.append("  ];")
    L.append("  // GUNS-GENERATED>>")
    block = "\n".join(L) + "\n"
    open(os.path.join(HERE, "_catalog.generated.js"), "w", encoding="utf-8").write(block)
    print("guns:", len(GUNS) + len(GLOCKS), "| generated block", len(block), "bytes")
    if "--splice" in sys.argv:
        p = os.path.join(ROOT, "arms.js")
        s = open(p, encoding="utf-8").read()
        a, b = s.index("  // <<GUNS-GENERATED"), s.index("  // GUNS-GENERATED>>") + len("  // GUNS-GENERATED>>\n")
        open(p, "w", encoding="utf-8").write(s[:a] + block + s[b:])
        print("arms.js spliced")


if __name__ == "__main__":
    main()
