"""Anota `snd: "clave"` en los resultados de los eventos de pelea del mod DBZ segun el texto `t` del resultado.
Reglas: solo palabras claras, sin tocar nada mas; claves largas maximo 8 en total; ninguna clave pasa del 25% de lo anotado.
Uso: python -I _art-src/annotate_fight_sfx.py [--dry]
"""
import os, random, re, shutil, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ["dbz/dbz-fight-events.js", "dbz/dbz-extra-fight-events.js", "dbz/dbz-attack-events.js"]
LONG = {"kamecharge", "beamcannon", "finalflash", "burning", "spiritbomb", "kamefire"}
random.seed(11)

# (clave, regex sobre el texto del resultado), en orden de prioridad
RULES = [
    ("spiritbomb", r"spirit bomb"),
    ("kamehameha", r"kamehameha"),
    ("finalflash", r"final flash|blinding wave"),
    ("kienzan", r"kienzan|energy disc|slic(e|ed|ing)"),
    ("deathbeam", r"death beam|thin beam"),
    ("masenko", r"masenko"),
    ("galick", r"galick"),
    ("teleport", r"teleport|vanish|appear(ed)? behind|behind (him|her|it|{foe})|instant transmission"),
    ("solarflare", r"solar flare|blinded|dazzl|blinding"),
    ("warn", r"winds? up|powers? up (a|an) |gathers|charging (a|his|her|its)|preparing|about to"),
    ("kicharge", r"gather(ed)? (my )?ki|charge(d)? (my )?ki|focus(ed)? (my )?ki|power(ed)? up"),
    ("boom", r"explod|explosion|blast(ed)? (a )?(wall|hole|crater)|collaps|crumbl|rubble|debris|shatter|crater|building"),
    ("thunder", r"thunder|lightning|aura (burst|flare|explod)|ground (split|cracked|shook)"),
    ("block", r"block(ed)?|guard|brace(d)?|shield(ed)?|parr(y|ied)"),
    ("ko", r"knock(ed)?|slam(med)?|crash(ed)?|floor|flat on|out cold|dropped|sent .* flying"),
    ("jeer", r"\bboo(ed|s)?\b|jeer|crowd (groan|turn|laugh)"),
    ("bell", r"\bbell\b|round (begin|start)|gong"),
    ("siren", r"siren|alarm|evacuat"),
    ("kiblast", r"ki blast|blast(ed)?|beam|fire(d)? a|shot|bolt|wave"),
]
RULES = [(k, re.compile(rx, re.I)) for k, rx in RULES]

# t: "texto"  (comillas dobles, con posibles \" dentro)
T_RE = re.compile(r't:\s*"((?:[^"\\]|\\.)*)"')


def classify(text):
    for k, rx in RULES:
        if rx.search(text):
            return k
    return None


def main():
    dry = "--dry" in sys.argv
    cands = []  # (file, lineno, start, end, key, text)
    contents = {}
    for rel in FILES:
        path = os.path.join(ROOT, rel)
        lines = open(path, encoding="utf-8").read().split("\n")
        contents[rel] = lines
        for ln, line in enumerate(lines):
            if "snd:" in line:
                continue
            for m in T_RE.finditer(line):
                # no tocar el `t:` de opciones con n:{skill} a menos que el texto lo pida claramente
                key = classify(m.group(1))
                if key is None:
                    continue
                if "n: {" in line and key in ("hit", "kiblast", "block"):
                    continue
                cands.append((rel, ln, m.end(), key, m.group(1)))

    total_results = sum(len(T_RE.findall(l)) for ls in contents.values() for l in ls)
    random.shuffle(cands)
    target = int(total_results * 0.38)
    chosen, counts, longs = [], collections.Counter(), 0
    for c in cands:
        if len(chosen) >= target:
            break
        key = c[3]
        if key in LONG and longs >= 8:
            continue
        if counts[key] + 1 > max(3, 0.25 * target):
            continue
        counts[key] += 1
        longs += key in LONG
        chosen.append(c)

    if dry:
        print("resultados:", total_results, "candidatos:", len(cands), "elegidos:", len(chosen))
        print(counts.most_common())
        return

    # backup fuera del repo
    bk = os.path.join(os.environ.get("TEMP", "/tmp"), "dbz-snd-backup2")
    os.makedirs(bk, exist_ok=True)
    for rel in FILES:
        shutil.copy(os.path.join(ROOT, rel), os.path.join(bk, os.path.basename(rel)))

    # aplicar de derecha a izquierda por linea
    by_line = collections.defaultdict(list)
    for rel, ln, end, key, _ in chosen:
        by_line[(rel, ln)].append((end, key))
    for (rel, ln), items in by_line.items():
        line = contents[rel][ln]
        for end, key in sorted(items, reverse=True):
            line = line[:end] + f', snd: "{key}"' + line[end:]
        contents[rel][ln] = line
    per = collections.Counter()
    for rel in FILES:
        open(os.path.join(ROOT, rel), "w", encoding="utf-8", newline="").write("\n".join(contents[rel]))
    for rel, *_ in chosen:
        per[rel] += 1
    print("resultados:", total_results, "anotados:", len(chosen))
    print(dict(per))
    print(counts.most_common())
    print("backup:", bk)


main()
