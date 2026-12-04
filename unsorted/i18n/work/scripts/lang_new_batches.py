"""Splits work/new_strings.txt into nw_NNN.tsv batches for fr, id and es/pt.

Usage (from unsorted/i18n/work/scripts):
    python -I lang_new_batches.py [--lang fr,id,espt] [--size 250]

Each batch line is `id<TAB>english` (same format as lang_make_batches.py). Existing nw_*.tsv
batches are never overwritten: already-batched strings are skipped and new batches continue
after the highest existing number.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
NEW = os.path.join(WORK, "new_strings.txt")


def arg(key, default=None):
    return sys.argv[sys.argv.index(key) + 1] if key in sys.argv else default


LANGS = [x.strip() for x in arg("--lang", "fr,id,espt").split(",") if x.strip()]
SIZE = int(arg("--size", "250"))
UNKNOWN = [x for x in LANGS if x not in ("fr", "id", "espt")]
if UNKNOWN:
    raise SystemExit(f"unknown language(s): {','.join(UNKNOWN)} (use fr,id,espt)")


def batch_dir(lang):
    return os.path.join(WORK, "es_pt" if lang == "espt" else lang, "batches")


def existing(lang):
    """Strings already present in an existing nw batch, plus highest batch number."""
    out, top = set(), 0
    folder = batch_dir(lang)
    if not os.path.isdir(folder):
        return out, top
    rx = re.compile(r"nw_(\d+)\.tsv$")
    for name in os.listdir(folder):
        m = rx.fullmatch(name)
        if not m:
            continue
        top = max(top, int(m.group(1)))
        for line in open(os.path.join(folder, name), encoding="utf-8"):
            cols = line.rstrip("\n").split("\t")
            if len(cols) >= 2 and cols[1].strip():
                out.add(cols[1].strip().casefold())
    return out, top


def main():
    if not os.path.exists(NEW):
        raise SystemExit(f"missing {NEW}; run extract_new_strings.py first")
    seen, strings = set(), []
    for line in open(NEW, encoding="utf-8"):
        text = line.rstrip("\n").strip()
        key = text.casefold()
        if text and key not in seen:
            seen.add(key)
            strings.append(text)
    for lang in LANGS:
        folder = batch_dir(lang)
        os.makedirs(folder, exist_ok=True)
        done, top = existing(lang)
        todo = [s for s in strings if s.casefold() not in done]
        count = 0
        for i in range(0, len(todo), SIZE):
            count += 1
            path = os.path.join(folder, f"nw_{top + count:03d}.tsv")
            with open(path, "w", encoding="utf-8", newline="\n") as f:
                for j, text in enumerate(todo[i : i + SIZE], 1):
                    f.write(f"{j}\t{text}\n")
        print(
            f"{lang}: {len(todo)} new lines -> {count} batches"
            + (f" (nw_{top + 1:03d}..nw_{top + count:03d})" if count else f" (all {len(strings)} already batched)")
        )


if __name__ == "__main__":
    main()
