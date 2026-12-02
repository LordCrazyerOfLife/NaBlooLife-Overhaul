"""Fixes rows of ui.tsv/events.tsv whose pt (or es) is still the English text.
  python -I gap_make_and_merge.py make    -> writes work/gap/gap_NNN.tsv (id<TAB>english)
  python -I gap_make_and_merge.py merge   -> reads gap_NNN.out.tsv (id<TAB>es<TAB>pt), validates, patches ui.tsv/events.tsv
Translate the batches with opencode using work/INSTRUCTIONS.md (same format as the old batches)."""
import os, re, sys, collections
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.dirname(HERE); I18N = os.path.dirname(WORK)
G = os.path.join(WORK, "gap"); os.makedirs(G, exist_ok=True)
FILES = ["ui.tsv", "events.tsv"]
PH = re.compile(r"\{[^{}\s]+\}")
PRON = {"{he}", "{He}", "{she}", "{She}", "{him}", "{his}", "{His}", "{her}", "{Her}", "{hers}", "{himself}", "{herself}", "{T_him}", "{he2}", "{they}", "{them}", "{their}", "{They}", "{Their}"}
def need(c):
    w = len(c[0].split())
    return w > 2 and (c[1].strip() == c[0].strip() or c[2].strip() == c[0].strip())
if sys.argv[1] == "make":
    keys = []
    for f in FILES:
        for l in open(os.path.join(I18N, f), encoding="utf-8"):
            c = l.rstrip("\n").split("\t")
            if len(c) == 3 and not l.startswith("#") and need(c) and c[0] not in keys: keys.append(c[0])
    for n, i in enumerate(range(0, len(keys), 250), 1):
        with open(os.path.join(G, f"gap_{n:03d}.tsv"), "w", encoding="utf-8", newline="\n") as f:
            for j, k in enumerate(keys[i:i + 250], i + 1): f.write(f"{j}\t{k}\n")
    print(len(keys), "strings")
else:
    tr = {}
    for fn in sorted(os.listdir(G)):
        if not re.fullmatch(r"gap_\d+\.tsv", fn): continue
        src = dict(l.rstrip("\n").split("\t", 1) for l in open(os.path.join(G, fn), encoding="utf-8") if l.strip())
        op = os.path.join(G, fn[:-4] + ".out.tsv")
        if not os.path.exists(op): continue
        for l in open(op, encoding="utf-8"):
            c = l.rstrip("\n").split("\t")
            if len(c) != 3 or c[0] not in src: continue
            en = src[c[0]]; want = collections.Counter(t for t in PH.findall(en) if t not in PRON)
            if all(collections.Counter(PH.findall(x)) == want and not any(t in PRON for t in PH.findall(x)) and x.strip() for x in c[1:]):
                tr[en] = (c[1].strip(), c[2].strip())
    patched = 0
    for f in FILES:
        p = os.path.join(I18N, f); out = []
        for l in open(p, encoding="utf-8", newline=""):
            c = l.rstrip("\r\n").split("\t")
            if len(c) == 3 and c[0] in tr and need(c):
                es, pt = tr[c[0]]
                if c[1].strip() == c[0].strip(): c[1] = es
                if c[2].strip() == c[0].strip(): c[2] = pt
                l = "\t".join(c) + "\n"; patched += 1
            out.append(l)
        open(p, "w", encoding="utf-8", newline="").write("".join(out))
    print("patched", patched, "rows from", len(tr), "translations")
