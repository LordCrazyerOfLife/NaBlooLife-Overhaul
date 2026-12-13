"""Arregla los huecos de i18n: fila duplicada en ui.tsv, 'Music Producer' en fr/id,
typo id 'Puzzles', y las 13 reglas que le faltan a id_rules.tsv. Idempotente."""
import io, os

HERE = os.path.join(os.path.dirname(__file__), "..", "i18n")

def read(name):
    return io.open(os.path.join(HERE, name), encoding="utf-8", newline="").read()

def write(name, s):
    io.open(os.path.join(HERE, name), "w", encoding="utf-8", newline="").write(s)

# 1. ui.tsv: quitar la copia mala de "You have the black pieces."
s = read("ui.tsv")
dup = "You have the black pieces.\tTienes las piezas negras.\tVocê tem as peças pretas.\n"
if dup in s:
    s = s.replace(dup, "")
    write("ui.tsv", s)
    print("ui.tsv: clave duplicada borrada")
elif dup.replace("\n", "\r\n") in s:
    write("ui.tsv", s.replace(dup.replace("\n", "\r\n"), ""))
    print("ui.tsv: clave duplicada borrada (crlf)")

# 2. Music Producer en fr / id
for name, row in [
    ("fr_ui.tsv", "Music Producer\tProducteur de musique"),
    ("id_ui.tsv", "Music Producer\tProduser musik"),
]:
    s = read(name)
    if "\nMusic Producer\t" not in s and not s.startswith("Music Producer\t"):
        nl = "\r\n" if "\r\n" in s else "\n"
        if not s.endswith("\n"):
            s += nl
        s += row + nl
        write(name, s)
        print(name, "+ Music Producer")

# 3. typo en indonesio
s = read("id_ui.tsv")
if "Puzzles\tPuszles" in s:
    write("id_ui.tsv", s.replace("Puzzles\tPuszles", "Puzzles\tTeka-teki"))
    print("id_ui.tsv: 'Puszles' -> 'Teka-teki'")

# 4. las 13 reglas que faltan en id_rules.tsv
RULES = [
    (r"^Puzzle rating (\d+) · (\d+) solved$", "Rating puzzle $1 · $2 selesai"),
    (r"^Rapid 5\+3 vs a real opponent · (\d+\??)$", "Rapid 5+3 lawan pemain sungguhan · $1"),
    (r"^I played the (.+) and scored ([\d.]+)/(\d+), finishing (\d+)(?:st|nd|rd|th)\. I won (.+)\.$",
     "Saya ikut $1, meraih $2/$3, dan finis ke-$4. Saya menang $5."),
    (r"^I played the (.+) and scored ([\d.]+)/(\d+), finishing (\d+)(?:st|nd|rd|th)\.$",
     "Saya ikut $1, meraih $2/$3, dan finis ke-$4."),
    (r"^(\d+)W (\d+)D (\d+)L$", "$1M $2S $3K"),
    (r"^(.+) · (Prospect|Soldier|Enforcer|Lieutenant|Shot Caller|Boss)$", "$1 · $2"),
    (r"^Buy · (.+)$", "Beli · $1"),
    (r"^Term (\d+)–(\d+) · Election in (\d+) years?$", "Masa jabatan $1–$2 · Pemilu dalam $3 tahun"),
    (r"^(\d{4})–(\d{4}) · Election in (\d+) years?$", "$1–$2 · Pemilu dalam $3 tahun"),
    (r"^(\d{4}) · (\d+) years?$", "$1 · $2 tahun"),
    (r"^(.+) · ([d.,]+[kMBM]*)$", "$1 · $2"),
    (r"^([^:]+): (.+) · Power (.+)$", "$1: $2 · Kekuatan $3"),
    (r"^(.+) · ([\d.,]+[kMBM]*)$", "$1 · $2"),
]
s = read("id_rules.tsv")
nl = "\r\n" if "\r\n" in s else "\n"
add = [(k, v) for k, v in RULES if (k + "\t") not in s]
if add:
    if not s.endswith("\n"):
        s += nl
    s += "".join(k + "\t" + v + nl for k, v in add)
    write("id_rules.tsv", s)
print("id_rules.tsv: +%d reglas" % len(add))
