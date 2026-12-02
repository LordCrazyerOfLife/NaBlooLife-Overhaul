#!/bin/bash
# Translates the es/pt gap batches with opencode (4 in parallel), then merges them into ui.tsv/events.tsv
cd "$(dirname "$0")/.." || exit 1
W="C:/Users/Mxzzy/Downloads/FreeLife/i18n/work"
ls gap/gap_[0-9][0-9][0-9].tsv | xargs -P4 -I{} bash -c '
  f="{}"; n=$(basename "$f" .tsv)
  for try in 1 2 3; do
    opencode run --auto -m opencode/big-pickle --title "$n" "Translation job. First read the instructions file and follow it exactly: '"$W"'/INSTRUCTIONS.md
INPUT: '"$W"'/gap/$n.tsv
OUTPUT: '"$W"'/gap/$n.out.tsv" >/dev/null 2>&1
    [ "$(wc -l < gap/$n.out.tsv 2>/dev/null)" -ge "$(wc -l < $f)" ] && break
  done; echo "$n done"'
python -I scripts/gap_make_and_merge.py merge
