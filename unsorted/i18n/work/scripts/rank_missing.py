"""Rank untranslated strings by how often they appear in the code (most reused first)."""
import collections, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
I18N = os.path.dirname(WORK)
UNSORTED = os.path.dirname(I18N)
ROOT = os.path.dirname(UNSORTED)

missing = [l.rstrip("\n") for l in open(os.path.join(WORK, "missing_espt.txt"), encoding="utf-8") if l.strip()]
want = set(missing)

LIT = re.compile(r'"((?:[^"\\]|\\.)*)"|\'((?:[^\'\\]|\\.)*)\'|`((?:[^`\\]|\\.)*)`')
count = collections.Counter()
files = 0
for base, _, names in os.walk(ROOT):
    if any(p in base.replace("\\", "/") for p in ("node_modules", "/.git", "/i18n", "/dist")):
        continue
    for n in names:
        if not n.endswith(".js") or n.endswith(".min.js"):
            continue
        files += 1
        src = open(os.path.join(base, n), encoding="utf-8", errors="ignore").read()
        for m in LIT.finditer(src):
            s = m.group(1) or m.group(2) or m.group(3) or ""
            if s in want:
                count[s] += 1

rows = sorted(count.items(), key=lambda kv: (-kv[1], len(kv[0])))
with open(os.path.join(WORK, "rank_missing.tsv"), "w", encoding="utf-8") as f:
    for s, c in rows:
        f.write(f"{c}\t{s}\n")
print("files:", files, "ranked:", len(rows), "of", len(missing))
for s, c in rows[:20]:
    print(c, s[:90])
