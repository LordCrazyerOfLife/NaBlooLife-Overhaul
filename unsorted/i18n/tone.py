"""Tone pass: finds Google-translated lines that use the FORMAL "you" (or polite style) and makes agent batches of them.

  python3 tone.py count                  how many lines per language look formal
  python3 tone.py batches <lang>...      write work5/<lang>-NNN.in.tsv: id<TAB>english<TAB>current translation
  python3 tone.py merge                  put every checked work5/<lang>-NNN.out.tsv (id<TAB>casual translation) back into
                                         langs/<lang>.<kind>.tsv, replacing the formal line

Only lines from Google need this: the agent-made ones already follow the casual style.
"""
import glob, os, re, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from translate_jobs import HERE, PRONOUNS, TOK

W5 = os.path.join(HERE, "work5")
FORMAL = {
    "de": r"\b(Sie|Ihr|Ihre|Ihren|Ihrem|Ihrer|Ihres|Ihnen)\b",
    "fr": r"\b(vous|votre|vos|Vous|Votre|Vos)\b",
    "it": r"\b(Lei|Suo|Sua|Suoi|Sue|La prego|Le)\b",
    "tr": r"\b(siz|sizin|size|sizi|sizden|Siz|Sizin|Size)\b|(sınız|siniz|sunuz|sünüz|ınız|iniz|unuz|ünüz)\b",
    "pl": r"\b(Pan|Pani|Państwo|Pana|Panu|Panią|Pańsk\w*)\b",
    "ru": r"\b(Вы|вы|Вас|вас|Вам|вам|Ваш\w*|ваш\w*|Вами|вами)\b",
    "id": r"\b(Anda)\b",
    "ja": r"(です|ます|ください|ません|でした|ました)",
    "ko": r"(습니다|십시오|세요|하세요|니까|셨|으시|시겠)",
    "zh": r"(您)",
}
KINDS = ["ui", "glossary", "events"]
SIZE = 300


def lines(lang, kind):
    p = os.path.join(HERE, "langs", f"{lang}.{kind}.tsv")
    return [l.rstrip("\n").split("\t") for l in open(p, encoding="utf-8")] if os.path.exists(p) else []


def agent_made(lang, kind):
    """English keys that came from agent batches (already casual): everything merged from work2/work3 done folders."""
    keys = set()
    for d in [os.path.join(HERE, "work2", lang, "done"), os.path.join(HERE, "work3", "done")]:
        for out in glob.glob(os.path.join(d, f"{kind}-*.out.tsv")) + glob.glob(os.path.join(d, f"{kind}-*.{lang}.out.tsv")):
            inp = out.replace(f".{lang}.out.tsv", ".in.tsv").replace(".out.tsv", ".in.tsv")
            inp = inp if os.path.exists(inp) else os.path.join(os.path.dirname(out), os.path.basename(inp))
            if os.path.exists(inp):
                keys |= {l.rstrip("\n").split("\t")[1] for l in open(inp, encoding="utf-8") if l.strip()}
    return keys


def formal_lines(lang):
    rx = re.compile(FORMAL[lang])
    out = []
    for kind in KINDS:
        done = agent_made(lang, kind)
        for c in lines(lang, kind):
            if len(c) == 2 and c[0] not in done and rx.search(c[1]):
                out.append((kind, c[0], c[1]))
    return out


def count():
    for lang in FORMAL:
        total = sum(len(lines(lang, k)) for k in KINDS)
        f = formal_lines(lang)
        print(f"{lang}: {len(f)} formal-looking of {total} ({100 * len(f) / max(1, total):.0f}%)")


def batches(langs):
    os.makedirs(W5, exist_ok=True)
    for lang in langs:
        f = formal_lines(lang)
        for b in range(0, len(f), SIZE):
            with open(os.path.join(W5, f"{lang}-{b // SIZE + 1:03d}.in.tsv"), "w", encoding="utf-8") as fh:
                for i, (kind, en, tr) in enumerate(f[b:b + SIZE]):
                    fh.write(f"{kind}:{b + i + 1}\t{en}\t{tr}\n")
        print(f"{lang}: {len(f)} lines in {(len(f) + SIZE - 1) // SIZE} batches")


def merge():
    os.makedirs(os.path.join(W5, "done"), exist_ok=True)
    fixes = {}
    good = bad = 0
    for out in sorted(glob.glob(os.path.join(W5, "*.out.tsv"))):
        inp = out.replace(".out.tsv", ".in.tsv")
        lang = os.path.basename(out).split("-")[0]
        src = [l.rstrip("\n").split("\t") for l in open(inp, encoding="utf-8") if l.strip()]
        got = [l.rstrip("\n").split("\t") for l in open(out, encoding="utf-8") if l.strip()]
        ok = len(src) == len(got) and all(len(g) == 2 and g[0] == s[0] for s, g in zip(src, got))
        if not ok:
            bad += 1
            print("BAD", os.path.basename(out), "(line count or ids)")
            continue
        skipped = 0
        for s, g in zip(src, got):
            want = sorted(t for t in TOK.findall(s[1]) if t not in PRONOUNS)
            have_t = sorted(t for t in TOK.findall(g[1]) if t not in PRONOUNS)
            if not g[1].strip() or want != have_t or any(t in PRONOUNS for t in TOK.findall(g[1])):
                g[1] = s[2]  # this line broke a placeholder: keep the Google line for it
                skipped += 1
        if skipped:
            print(f"{os.path.basename(out)}: {skipped} line(s) kept as before (placeholder problem)")
        for s, g in zip(src, got):
            fixes.setdefault(lang, {})[(s[0].split(":")[0], s[1])] = g[1].strip()
        shutil.move(inp, os.path.join(W5, "done", os.path.basename(inp)))
        shutil.move(out, os.path.join(W5, "done", os.path.basename(out)))
        good += 1
    for lang, fx in fixes.items():
        for kind in KINDS:
            rows = lines(lang, kind)
            changed = 0
            for r in rows:
                if len(r) == 2 and (kind, r[0]) in fx:
                    r[1] = fx[(kind, r[0])]
                    changed += 1
            if changed:
                with open(os.path.join(HERE, "langs", f"{lang}.{kind}.tsv"), "w", encoding="utf-8") as fh:
                    fh.write("\n".join("\t".join(r) for r in rows) + "\n")
                print(f"{lang} {kind}: {changed} lines made casual")
    print(f"merged {good} batches, {bad} bad")


if __name__ == "__main__":
    {"count": count, "merge": merge}.get(sys.argv[1], lambda: batches(sys.argv[2:]))()
