"""Builds French translation batches from the existing es/pt tsv files. Run: python -I fr_make_batches.py"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.dirname(HERE); I18N = os.path.dirname(WORK)
OUT = os.path.join(WORK, "fr", "batches")
os.makedirs(OUT, exist_ok=True)

def rows(name):
    for l in open(os.path.join(I18N, name), encoding="utf-8"):
        l = l.rstrip("\n")
        if not l.strip() or l.startswith("#"): continue
        c = l.split("\t")
        if len(c) == 3: yield c

def done_keys(name):
    p = os.path.join(I18N, name); k = set()
    if os.path.exists(p):
        for l in open(p, encoding="utf-8"):
            if "\t" in l and not l.startswith("#"): k.add(l.split("\t")[0].strip())
    return k

def emit(prefix, items, size):
    n = 0
    for i in range(0, len(items), size):
        n += 1
        with open(os.path.join(OUT, f"{prefix}_{n:03d}.tsv"), "w", encoding="utf-8", newline="\n") as f:
            for id_, txt in items[i:i + size]: f.write(f"{id_}\t{txt}\n")
    print(prefix, len(items), "lines ->", n, "batches")

def uniq(src, skip):
    seen, out = set(), []
    for c in src:
        k = c[0].strip()
        if k and k not in seen and k not in skip: seen.add(k); out.append(k)
    return out

# glossary first (small, values the game inserts), then ui, rules, events
for name, prefix, size in (("glossary.tsv", "gl", 400), ("ui.tsv", "ui", 300), ("events.tsv", "ev", 400)):
    skip = done_keys({"glossary.tsv": "fr_glossary.tsv", "ui.tsv": "fr_ui.tsv", "events.tsv": "fr_events.tsv"}[name])
    keys = uniq(rows(name), skip)
    emit(prefix, [(i + 1, k) for i, k in enumerate(keys)], size)
# rules: id, english regex, spanish hint
skip = done_keys("fr_rules.tsv"); items = []
for c in rows("rules.tsv"):
    if c[0] not in skip: items.append((len(items) + 1, c[0] + "\t" + c[1]))
emit("ru", items, 120)
