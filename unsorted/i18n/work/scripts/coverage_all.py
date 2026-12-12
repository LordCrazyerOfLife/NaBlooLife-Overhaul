"""Report how many English strings in use are missing per language (es/pt/fr/id)."""
import collections, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
I18N = os.path.dirname(WORK)


def keys3(name):
    out = set()
    if not os.path.exists(os.path.join(I18N, name)):
        return out
    for line in open(os.path.join(I18N, name), encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#"):
            continue
        c = line.split("\t")
        if len(c) == 3:
            out.add(c[0].strip().lower())
    return out


def keys2(name):
    out = set()
    if not os.path.exists(os.path.join(I18N, name)):
        return out
    for line in open(os.path.join(I18N, name), encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#"):
            continue
        c = line.split("\t")
        if len(c) == 2:
            out.add(c[0].strip().lower())
    return out


EN = keys3("ui.tsv") | keys3("events.tsv") | keys3("rules.tsv") | keys3("glossary.tsv")
FR = keys2("fr_ui.tsv") | keys2("fr_new.tsv") | keys2("fr_events.tsv") | keys2("fr_rules.tsv") | keys2("fr_glossary.tsv")
ID = keys2("id_ui.tsv") | keys2("id_new.tsv") | keys2("id_events.tsv") | keys2("id_rules.tsv") | keys2("id_glossary.tsv")

# strings extracted from current code (one per line)
src = os.path.join(WORK, "new_strings.txt")
strings = [l.rstrip("\n") for l in open(src, encoding="utf-8") if l.strip()]
print("code strings:", len(strings))
for name, keys in (("es/pt", EN), ("fr", FR), ("id", ID)):
    miss = [s for s in strings if s.strip().lower() not in keys]
    print(name, "missing:", len(miss))
    open(os.path.join(WORK, f"missing_{name.replace('/', '')}.txt"), "w", encoding="utf-8").write("\n".join(miss))
