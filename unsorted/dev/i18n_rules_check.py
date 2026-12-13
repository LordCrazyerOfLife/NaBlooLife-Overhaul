"""Checks that every regex rule in the i18n .tsv files compiles.

Python and JavaScript regexes are close enough here: a pattern that fails to compile
in Python ("nothing to repeat", unclosed group) also fails in the browser.
Run from unsorted/:  python dev/i18n_rules_check.py
"""
import glob
import re

bad = 0
total = 0
for path in sorted(glob.glob("i18n/*rules.tsv")):
    with open(path, encoding="utf-8") as fh:
        for n, line in enumerate(fh, 1):
            head = line.split("\t")[0]
            if not head.startswith("^"):
                continue
            total += 1
            try:
                re.compile(head)
            except re.error as exc:
                bad += 1
                print(f"{path}:{n}: {exc}: {head[:90]}")
print(f"rules checked: {total}, invalid: {bad}")
