"""Builds translation batches for French (fr) or Bahasa Indonesia (id).

Usage (from unsorted/i18n/work/scripts):
    python -I lang_make_batches.py --lang fr
    python -I lang_make_batches.py --lang id

- fr: only generates what is still missing (keys already in fr_*.tsv or already present in an
  existing work/fr/batches/*.tsv are skipped). Existing batches/outputs are never deleted or
  overwritten: new batches continue after the highest existing number.
- id: generates everything (glossary, ui, rules, events) from the English column of
  ui.tsv / rules.tsv / events.tsv / glossary.tsv.
Output batches are `id<TAB>english` (rules: `id<TAB>english regex<TAB>spanish hint`), same as
fr_make_batches.py, and are consumed by lang_run.py.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
I18N = os.path.dirname(WORK)


def arg(key, default=None):
    return sys.argv[sys.argv.index(key) + 1] if key in sys.argv else default


LANG = arg("--lang")
if LANG not in ("fr", "id"):
    raise SystemExit("usage: python -I lang_make_batches.py --lang fr|id")
OUT = os.path.join(WORK, LANG, "batches")
os.makedirs(OUT, exist_ok=True)


def rows(name):
    path = os.path.join(I18N, name)
    if not os.path.exists(path):
        return
    for line in open(path, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#"):
            continue
        c = line.split("\t")
        if len(c) == 3:
            yield c


def done_keys(name):
    path = os.path.join(I18N, name)
    keys = set()
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            if "\t" in line and not line.startswith("#"):
                keys.add(line.split("\t")[0].strip())
    return keys


def batched_keys(prefix):
    """English keys already present in an existing batch input (field after the id)."""
    keys = set()
    rx = re.compile(rf"{re.escape(prefix)}_\d+\.tsv$")
    for name in os.listdir(OUT):
        if not rx.fullmatch(name):
            continue
        for line in open(os.path.join(OUT, name), encoding="utf-8"):
            cols = line.rstrip("\n").split("\t")
            if len(cols) >= 2 and cols[1].strip():
                keys.add(cols[1].strip())
    return keys


def next_index(prefix):
    rx = re.compile(rf"{re.escape(prefix)}_(\d+)\.tsv$")
    nums = [int(m.group(1)) for name in os.listdir(OUT) if (m := rx.fullmatch(name))]
    return max(nums, default=0) + 1


def emit(prefix, items, size):
    if not items:
        print(f"{prefix}: 0 lines -> 0 batches (nothing missing)")
        return
    start = next_index(prefix)
    batches = 0
    for i in range(0, len(items), size):
        batches += 1
        path = os.path.join(OUT, f"{prefix}_{start + batches - 1:03d}.tsv")
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            for id_, text in items[i : i + size]:
                f.write(f"{id_}\t{text}\n")
    print(f"{prefix}: {len(items)} lines -> {batches} batches ({start:03d}..{start + batches - 1:03d})")


def uniq(src, skip):
    seen, out = set(), []
    for c in src:
        key = c[0].strip()
        if key and key not in seen and key not in skip:
            seen.add(key)
            out.append(key)
    return out


# glossary first (small, values the game inserts), then ui, rules, events
plan = (
    ("glossary.tsv", f"{LANG}_glossary.tsv", "gl", 400),
    ("ui.tsv", f"{LANG}_ui.tsv", "ui", 300),
    ("events.tsv", f"{LANG}_events.tsv", "ev", 400),
)
for src_name, done_name, prefix, size in plan:
    skip = done_keys(done_name) | batched_keys(prefix)
    keys = uniq(rows(src_name) or [], skip)
    emit(prefix, [(i + 1, k) for i, k in enumerate(keys)], size)

# rules: source is regex<TAB>spanish<TAB>portuguese; batch line is id<TAB>regex<TAB>spanish hint
skip = done_keys(f"{LANG}_rules.tsv") | batched_keys("ru")
items = []
for c in rows("rules.tsv") or []:
    if c[0] not in skip:
        items.append((len(items) + 1, c[0] + "\t" + c[1]))
emit("ru", items, 120)
