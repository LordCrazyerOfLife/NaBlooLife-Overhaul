# Recorre unsorted/faces y escribe body-faces.js con la lista de piezas del juego.
# Uso: python -I "NO TOCAR - ASSETS/preview/body-faces.py"
import os, glob, json

HERE = os.path.dirname(os.path.abspath(__file__))
FACES = os.path.join(os.path.dirname(os.path.dirname(HERE)), "unsorted", "faces")

GROUPS = {
    "hair": [("hair", n) for n in range(0, 6)],
    "hairAcc": [("hair accessory", n) for n in range(0, 3)],
    "beard": [("facial hair", n) for n in range(3, 6)],
    "glasses": [("glasses", n) for n in range(1, 6)],
    "headgear": [("headgear", n) for n in range(2, 6)],
    "mouthAcc": [("mouth accessory", 0)],
}

def label(path, part, stage):
    base = os.path.splitext(os.path.basename(path))[0]
    who = " (chica)" if base.startswith("f-") else ""
    rest = base
    for pre in ("f-", "stage%d-" % stage):
        rest = rest.replace(pre, "")
    rest = rest.replace("%d-" % stage, "").replace(part.replace(" ", "-") + "-", "")
    return "s%d %s%s" % (stage, rest, who)

data = {}
for key, folders in GROUPS.items():
    out = []
    for part, stage in folders:
        d = os.path.join(FACES, "%s, stage %d" % (part, stage))
        for f in sorted(glob.glob(os.path.join(d, "*.png"))):
            rel = "../../unsorted/faces/%s, stage %d/%s" % (part, stage, os.path.basename(f))
            out.append([rel, label(f, part, stage)])
    data[key] = out

js = "/* generado por body-faces.py, no editar a mano */\nwindow.BODY_FACES = " + json.dumps(data, ensure_ascii=False) + ";\n"
out = os.path.join(HERE, "body-faces.js")
with open(out, "w", encoding="utf-8", newline="\n") as fh:
    fh.write(js)
print("ok", {k: len(v) for k, v in data.items()}, "->", out)
