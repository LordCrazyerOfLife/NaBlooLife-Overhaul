"""2026-12-12: gun choices in robberies (jewel-robbery + danger events). Idempotent."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
I18N = os.path.dirname(os.path.dirname(HERE))

ROWS = [
    ("Draw your gun and shoot first", "Saca tu arma y dispara primero", "Saque sua arma e atire primeiro", "Dégaine ton arme et tire le premier", "Tarik senjatamu dan tembak duluan"),
    ("Pull your gun and shoot", "Saca tu arma y dispara", "Saque sua arma e atire", "Dégaine ton arme et tire", "Tarik senjatamu dan tembak"),
    ("Shoot and defend myself with my firearm", "Disparar y defenderme con mi arma", "Atirar e me defender com minha arma", "Tirer et me défendre avec mon arme", "Tembak dan bela diri dengan senjataku"),
]

RULES = [
    (r"^I drew my gun and fired\. The thief dropped my (.+) and ran\.$",
     "Saqué mi arma y disparé. El ladrón soltó mi $1 y se fue corriendo.",
     "Saquei minha arma e atirei. O ladrão largou meu $1 e fugiu.",
     "J'ai dégainé et tiré. Le voleur a lâché mon $1 et s'est enfui.",
     "Aku menarik senjataku dan menembak. Pencuri itu menjatuhkan $1-ku dan kabur."),
    (r"^I drew and fired, but he got to me first\. He still took my (.+)\.$",
     "Saqué el arma y disparé, pero él me llegó primero. Igual se llevó mi $1.",
     "Saquei a arma e atirei, mas ele chegou primeiro. Mesmo assim levou meu $1.",
     "J'ai dégainé et tiré, mais il a été plus rapide. Il a quand même pris mon $1.",
     "Aku menarik dan menembak, tapi dia lebih dulu. Dia tetap membawa $1-ku."),
]

MARK = "## --- 2026-12-12 gun choices ---"


def existing(path, cols):
    keys = set()
    if not os.path.exists(path):
        return keys
    for line in open(path, encoding="utf-8"):
        c = line.rstrip("\r\n").split("\t")
        if len(c) == cols and not line.startswith("#"):
            keys.add(c[0].strip().lower())
    return keys


def eol_of(path):
    with open(path, "rb") as f:
        return "\r\n" if b"\r\n" in f.read() else "\n"


def append(path, lines):
    if not lines:
        return
    eol = eol_of(path)
    with open(path, "rb") as f:
        data = f.read()
    tail = b"" if not data or data.endswith((b"\n", b"\r")) else eol.encode()
    with open(path, "ab") as f:
        f.write(tail + "".join(l + eol for l in lines).encode("utf-8"))


for name, cols, idx in (("ui.tsv", 3, (1, 2)), ("fr_ui.tsv", 2, (3,)), ("id_ui.tsv", 2, (4,))):
    path = os.path.join(I18N, name)
    have = existing(path, cols)
    lines = ["\t".join([r[0]] + [r[i] for i in idx]) for r in ROWS if r[0].lower() not in have]
    append(path, ([MARK] if lines else []) + lines)
    print(name, "+", len(lines))

for name, cols, idx in (("rules.tsv", 3, (1, 2)), ("fr_rules.tsv", 2, (3,)), ("id_rules.tsv", 2, (4,))):
    path = os.path.join(I18N, name)
    have = existing(path, cols)
    lines = ["\t".join([r[0]] + [r[i] for i in idx]) for r in RULES if r[0].lower() not in have]
    append(path, ([MARK] if lines else []) + lines)
    print(name, "+", len(lines))
