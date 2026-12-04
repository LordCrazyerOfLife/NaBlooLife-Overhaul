"""Translation jobs for the languages in langs/ (the agent pipeline).

  python3 translate_jobs.py split <code> [batch size]   write batches of every text <code> doesn't have yet:
        work2/<code>/<kind>-NNN.in.tsv   lines: id<TAB>english   (rules: id<TAB>regex<TAB>spanish replacement)
  python3 translate_jobs.py merge <code>                 check every <kind>-NNN.out.tsv against its .in.tsv; good
        batches are appended to langs/<code>.<kind>.tsv and moved to work2/<code>/done/; bad ones are listed and left
  python3 translate_jobs.py status                       what's left per language

A translator agent reads a .in.tsv and writes the .out.tsv next to it: id<TAB>translation, same ids, same order.
"""
import os, re, sys, glob, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(HERE, "work2")
KINDS = ["ui", "rules", "glossary", "events"]
TOK = re.compile(r"\{[^{}\s]+\}")
# pronoun placeholders the game fills with English words: must not appear in a translation
PRONOUNS = {"{he}", "{He}", "{she}", "{She}", "{him}", "{his}", "{His}", "{her}", "{Her}", "{himself}", "{herself}",
            "{T_him}", "{T_He}", "{T_he}", "{he2}", "{he3}", "{they}", "{them}", "{their}", "{He2}", "{his2}", "{him2}", "{her2}"}


def rows(path, ncols):
    if not os.path.exists(path):
        return
    for line in open(path, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#"):
            continue
        cols = line.split("\t")
        if len(cols) == ncols:
            yield cols


def english(kind):
    """Every source text of a kind, in file order, without duplicates. rules: [regex, spanish replacement]."""
    seen, out = set(), []
    for c in rows(os.path.join(HERE, f"{kind}.tsv"), 3):
        key = c[0].strip()
        if key and key not in seen:
            seen.add(key)
            out.append([key, c[1].strip()] if kind == "rules" else [key])
    return out


def have(code, kind):
    return {c[0].strip() for c in rows(os.path.join(HERE, "langs", f"{code}.{kind}.tsv"), 2) if c[1].strip()}


def split(code, size=400):
    os.makedirs(os.path.join(WORK, code), exist_ok=True)
    total = 0
    for kind in KINDS:
        done = have(code, kind)
        todo = [e for e in english(kind) if e[0] not in done]
        for b in range(0, len(todo), size):
            path = os.path.join(WORK, code, f"{kind}-{b // size + 1:03d}.in.tsv")
            with open(path, "w", encoding="utf-8") as f:
                for i, e in enumerate(todo[b:b + size]):
                    f.write(f"{b + i + 1}\t" + "\t".join(x.replace("\t", " ") for x in e) + "\n")
        total += len(todo)
        print(f"{code} {kind}: {len(todo)} to translate in {(len(todo) + size - 1) // size} batches")
    return total


def check(inp, out, kind):
    """Problems with an output batch (empty list = good)."""
    src = [l.rstrip("\n").split("\t") for l in open(inp, encoding="utf-8") if l.strip()]
    if not os.path.exists(out):
        return ["no output yet"]
    got = [l.rstrip("\n") for l in open(out, encoding="utf-8") if l.strip()]
    problems = []
    if len(got) != len(src):
        problems.append(f"{len(got)} lines out for {len(src)} in")
    for s, g in zip(src, got):
        cols = g.split("\t")
        if len(cols) != 2:
            problems.append(f"id {s[0]}: expected id<TAB>translation, got {len(cols)} columns")
            continue
        if cols[0].strip() != s[0]:
            problems.append(f"id {s[0]}: output has id {cols[0]!r}")
            continue
        en, tr = s[1], cols[1].strip()
        if not tr:
            problems.append(f"id {s[0]}: empty translation")
            continue
        if kind == "rules":
            if sorted(re.findall(r"\$\d", s[2])) != sorted(re.findall(r"\$\d", tr)):
                problems.append(f"id {s[0]}: $1/$2 groups differ: {s[2]!r} vs {tr!r}")
            continue
        want = sorted(t for t in TOK.findall(en) if t not in PRONOUNS)
        got_t = sorted(t for t in TOK.findall(tr) if t not in PRONOUNS)
        if want != got_t:
            problems.append(f"id {s[0]}: placeholders {want} vs {got_t}")
        bad = [t for t in TOK.findall(tr) if t in PRONOUNS]
        if bad:
            problems.append(f"id {s[0]}: English pronoun placeholder left in: {bad}")
    return problems


def merge(code):
    d = os.path.join(WORK, code)
    os.makedirs(os.path.join(d, "done"), exist_ok=True)
    good = bad = 0
    for inp in sorted(glob.glob(os.path.join(d, "*.in.tsv"))):
        kind = os.path.basename(inp).split("-")[0]
        out = inp.replace(".in.tsv", ".out.tsv")
        problems = check(inp, out, kind)
        if problems == ["no output yet"]:
            continue
        if problems:
            bad += 1
            print(f"BAD {os.path.basename(out)}: {len(problems)} problems, e.g. {problems[:2]}")
            continue
        src = [l.rstrip("\n").split("\t") for l in open(inp, encoding="utf-8") if l.strip()]
        got = [l.rstrip("\n").split("\t")[1].strip() for l in open(out, encoding="utf-8") if l.strip()]
        with open(os.path.join(HERE, "langs", f"{code}.{kind}.tsv"), "a", encoding="utf-8") as f:
            for s, tr in zip(src, got):
                f.write(f"{s[1]}\t{tr}\n")
        shutil.move(inp, os.path.join(d, "done", os.path.basename(inp)))
        shutil.move(out, os.path.join(d, "done", os.path.basename(out)))
        good += 1
    print(f"{code}: merged {good} batches, {bad} need redoing")


def status():
    for code in sorted({f.split(".")[0] for f in os.listdir(os.path.join(HERE, "langs"))} | set(os.listdir(WORK) if os.path.isdir(WORK) else [])):
        left = len(glob.glob(os.path.join(WORK, code, "*.in.tsv")))
        counts = {k: len(have(code, k)) for k in KINDS}
        print(f"{code}: {left} batches left | have {counts}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    if cmd == "split":
        split(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 400)
    elif cmd == "merge":
        merge(sys.argv[2])
    else:
        status()
