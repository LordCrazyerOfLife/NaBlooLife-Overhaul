"""Efficient translation jobs: one English batch -> several languages per agent (English read once).

  python3 jobs3.py prepare            write work3/<kind>-NNN.in.tsv batches (id<TAB>english, 400 lines). Events leave out
                                      text that's also in the menus (the menu dictionary covers it) and text with nothing
                                      to translate (no words, or Spanish and Portuguese kept it in English: names, brands)
  python3 jobs3.py jobs <n>           print the next <n> jobs "batch langs" not handed out yet (records them)
  python3 jobs3.py merge              check every work3/<batch>.<lang>.out.tsv; good ones go into langs/<lang>.<kind>.tsv
                                      (only lines that language doesn't have yet) and move to work3/done/
  python3 jobs3.py status
"""
import glob, os, re, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from translate_jobs import check, english, have, HERE

W3 = os.path.join(HERE, "work3")
GROUPS = [["de", "it", "fr", "tr", "pl"], ["id", "ru", "ja", "ko", "zh"]]
LANGS = [l for g in GROUPS for l in g]
SIZE = 400


def nothing_to_translate(row):
    """No words outside {tokens}, or both Spanish and Portuguese kept the English (names, brands, titles)."""
    en = row[0].strip()
    if not re.search(r"[A-Za-z]{2,}", re.sub(r"\{[^{}\s]+\}", "", en)):
        return True
    return len(row) == 3 and row[1].strip() == en and row[2].strip() == en


def raw_rows(kind):
    for line in open(os.path.join(HERE, f"{kind}.tsv"), encoding="utf-8"):
        c = line.rstrip("\n").split("\t")
        if len(c) == 3 and c[0].strip() and not c[0].startswith("#"):
            yield c


def prepare():
    os.makedirs(W3, exist_ok=True)
    menus = {e[0].lower() for e in english("ui")}
    for kind in ["ui", "rules", "glossary", "events"]:
        if glob.glob(os.path.join(W3, f"{kind}-*.in.tsv")) or glob.glob(os.path.join(W3, "done", f"{kind}-*.in.tsv")):
            print(f"{kind}: already prepared")
            continue
        items = english(kind)
        if kind == "events":
            skip = {c[0].strip() for c in raw_rows("events") if nothing_to_translate(c)}
            before = len(items)
            items = [e for e in items if e[0].lower() not in menus and e[0] not in skip]
            print(f"events: {before - len(items)} left out (in the menus or nothing to translate)")
        for b in range(0, len(items), SIZE):
            with open(os.path.join(W3, f"{kind}-{b // SIZE + 1:03d}.in.tsv"), "w", encoding="utf-8") as f:
                for i, e in enumerate(items[b:b + SIZE]):
                    f.write(f"{b + i + 1}\t" + "\t".join(x.replace("\t", " ") for x in e) + "\n")
        print(f"{kind}: {len(items)} lines in {(len(items) + SIZE - 1) // SIZE} batches")


def needs(batch, lang):
    """True if this language still lacks lines of this batch (and no output / old-pipeline batch covers it)."""
    kind = os.path.basename(batch).split("-")[0]
    if os.path.exists(batch.replace(".in.tsv", f".{lang}.out.tsv")):
        return False
    old = os.path.join(HERE, "work2", lang, os.path.basename(batch))  # same batches in the old pipeline (menus)
    taken2 = set(open(os.path.join(HERE, "work2", "assigned.txt")).read().split()) if os.path.exists(os.path.join(HERE, "work2", "assigned.txt")) else set()
    got = have(lang, kind)
    return any(l.rstrip("\n").split("\t")[1] not in got for l in open(batch, encoding="utf-8") if l.strip())


def jobs(n):
    taken_file = os.path.join(W3, "assigned.txt")
    taken = set(open(taken_file).read().splitlines()) if os.path.exists(taken_file) else set()
    out = []
    for kind in ["ui", "rules", "glossary", "events"]:
        for batch in sorted(glob.glob(os.path.join(W3, f"{kind}-*.in.tsv"))):
            for group in GROUPS:
                langs = [l for l in group if f"{batch} {l}" not in taken and needs(batch, l)]
                if langs and len(out) < n:
                    out.append((batch, langs))
    with open(taken_file, "a") as f:
        for batch, langs in out:
            for l in langs:
                f.write(f"{batch} {l}\n")
    for batch, langs in out:
        print(os.path.basename(batch), ",".join(langs))


def merge():
    os.makedirs(os.path.join(W3, "done"), exist_ok=True)
    good = bad = 0
    for out in sorted(glob.glob(os.path.join(W3, "*.*.out.tsv"))):
        name = os.path.basename(out)
        batch, lang = name.split(".")[0], name.split(".")[1]
        inp = os.path.join(W3, batch + ".in.tsv")
        kind = batch.split("-")[0]
        kind = "ui" if kind == "uinew" else kind  # extra menu batches go into the menu file
        problems = check(inp, out, kind)
        src = [l.rstrip("\n").split("\t") for l in open(inp, encoding="utf-8") if l.strip()]
        rows = [l.rstrip("\n").split("\t") for l in open(out, encoding="utf-8") if l.strip()]
        if len(rows) != len(src) or any(len(r) != 2 or r[0].strip() != s[0] for s, r in zip(src, rows)):
            bad += 1
            print(f"BAD {name}: {len(problems)} problems, e.g. {problems[:2]}")
            continue
        # only line-level problems: keep every good line, leave the bad ones untranslated
        bad_ids = {p.split(":")[0].replace("id ", "") for p in problems}
        if problems:
            print(f"{name}: {len(problems)} line(s) left out, e.g. {problems[:1]}")
        got = [r[1].strip() if s[0] not in bad_ids else "" for s, r in zip(src, rows)]
        already = have(lang, kind)
        with open(os.path.join(HERE, "langs", f"{lang}.{kind}.tsv"), "a", encoding="utf-8") as f:
            for s, tr in zip(src, got):
                if tr and s[1] not in already:
                    f.write(f"{s[1]}\t{tr}\n")
        shutil.move(out, os.path.join(W3, "done", name))
        good += 1
    print(f"merged {good} outputs, {bad} need redoing")


def status():
    total = len(glob.glob(os.path.join(W3, "*.in.tsv")))
    done = len(glob.glob(os.path.join(W3, "done", "*.out.tsv")))
    print(f"{total} batches; {done} language outputs merged")
    for l in LANGS:
        print(l, {k: len(have(l, k)) for k in ["ui", "rules", "glossary", "events"]})


if __name__ == "__main__":
    {"prepare": prepare, "merge": merge, "status": status}.get(sys.argv[1], lambda: jobs(int(sys.argv[2])))() \
        if sys.argv[1] != "jobs" else jobs(int(sys.argv[2]))
