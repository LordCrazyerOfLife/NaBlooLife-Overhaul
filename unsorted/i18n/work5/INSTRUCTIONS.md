# Tone fix: make machine-translated game text casual

NaBlooLife is a casual life-simulator mobile game (dark humour, slang). These lines were machine-translated and use the
FORMAL "you" or a polite style. Rewrite each one in the casual style below, keeping the meaning.

## Files
- INPUT `work5/<lang>-NNN.in.tsv`: each line `id<TAB>english<TAB>current translation`.
- OUTPUT `work5/<lang>-NNN.out.tsv`: each line `id<TAB>fixed translation`.
  Exactly one line per input line, same order, id copied exactly. No header, no blank lines, no tabs inside a line.
  If a line is already fine, copy the current translation unchanged.

## What to change
- The target style (language = the file name prefix):
  - de: "du" (du/dich/dir/dein), not Sie/Ihr/Ihnen. Buttons: du-imperative ("Sieh dir die Sammlung an").
  - fr: "tu" (tu/te/ton/ta/tes), not vous/votre/vos.
  - it: "tu", not Lei/Suo.
  - tr: "sen" forms, not siz/-sınız/-iniz.
  - pl: "ty" forms, not Pan/Pani/Państwo.
  - ru: "ты" forms, not вы/ваш.
  - id: "kamu"/"aku", not "Anda".
  - ja: casual plain form (「〜した」「〜する」), short labels for buttons; no です/ます/ください.
  - ko: casual style (반말, diary style 「~했다」 for log lines), short labels for buttons; no 습니다/세요.
  - zh: casual 你, not 您.
- Careful: some words look formal but are not "you". German "Sie"/"sie" can mean "she/they", French "vous" can be
  part of "rendez-vous", Italian "Le" can be "the/her". Only change real formal "you".
- While rewriting, also fix anything clearly wrong in that line (wrong meaning, broken grammar). Keep it natural.

## Keep
- Every `{placeholder}` exactly as it is (same ones, same number of times); never add English pronoun placeholders like
  `{he}` or `{his}`.
- Names, brands (NaBlooLife), titles, numbers, emojis, punctuation.

## How to work (few, big steps)
1. Read the whole input file in ONE Read call.
2. Write the whole output file in ONE Write call.
3. Check with one shell command `wc -l <in> <out>`; the counts must match. Only if not, rewrite the output.
Never edit the .in.tsv file. Do not run the game or any other scripts.
