"""Rewrites the French rows that came out in the formal register (vous/votre/vos).

Argos Translate slips into "vous" whenever it feels like it, and the game addresses the player
with "tu". This pass retranslates ONLY the offending rows, forcing the informal register by
leading the sentence with "Toi, " (the engine then keeps the second person singular) and
stripping that lead afterwards. Placeholders are validated exactly as in mt_local.py.

Usage (from unsorted/i18n/work/scripts):
    python -I mt_fix_register.py [--dry]
"""
import os
import re
import sys

import mt_local as M

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

WORK = M.WORK
I18N = M.I18N
FILES = [("fr_ui.tsv", "ui.tsv", 0), ("fr_events.tsv", "events.tsv", 0), ("fr_rules.tsv", "rules.tsv", 1)]
VOUS = re.compile(r"\b(?:vous|votre|vos|Vous|Votre|Vos)\b")
LEAD = re.compile(r"^(?:Toi\s*,\s*)?(?:tu\s+)?", re.I)


def load_sources(name, col):
    out = {}
    for row in M.read_tsv(name):
        if len(row) > col and row[col].strip():
            out[row[0].strip()] = row[col].strip()
    return out


def main():
    dry = "--dry" in sys.argv
    mt = M.MT("fr")
    total_fixed = 0
    for target, source, col in FILES:
        path = os.path.join(I18N, target)
        if not os.path.exists(path):
            continue
        src = load_sources(source, col)
        lines = open(path, encoding="utf-8").read().split("\n")
        out, fixed, skipped = [], 0, 0
        for line in lines:
            raw = line.rstrip("\r")
            if not raw.strip() or raw.startswith("#") or "\t" not in raw:
                out.append(line)
                continue
            cols = raw.split("\t")
            key = cols[0].strip()
            text = cols[1] if len(cols) > 1 else ""
            if not VOUS.search(text) or key not in src:
                out.append(line)
                continue
            masked = M.protect(src[key])
            parts = M.split_sentences(masked[0])
            try:
                head = mt.translate(["Toi, " + parts[0]], beam=2)[0]
                rest = mt.translate(parts[1:], beam=1) if len(parts) > 1 else []
                cand = " ".join([head] + rest)
            except Exception:  # noqa: BLE001
                out.append(line)
                continue
            cand = M.restore(cand.strip(), masked[1], masked[3])
            cand = re.sub(r"^(?:Toi\s*,\s*)", "", cand, flags=re.I)
            cand = re.sub(r"^tu\s+", "Tu ", cand)
            cand = cand.strip()
            if cand and cand[0].isalpha():
                cand = cand[0].upper() + cand[1:]
            if VOUS.search(cand) or not M.check(src[key], cand):
                skipped += 1
                out.append(line)
                continue
            cols[1] = M.post(cand)
            out.append("\t".join(cols) + ("\r" if line.endswith("\r") else ""))
            fixed += 1
        if fixed and not dry:
            with open(path, "w", encoding="utf-8", newline="") as f:
                f.write("\n".join(out))
        total_fixed += fixed
        print(f"{target}: fixed {fixed}, kept {skipped}")
    print(f"total fixed {total_fixed}" + (" (dry run)" if dry else ""))


if __name__ == "__main__":
    main()
