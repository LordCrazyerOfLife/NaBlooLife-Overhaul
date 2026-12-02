# Job: translate pending game strings (only translate, don't fix anything)

1. Read C:\Users\Mxzzy\Downloads\FreeLife\i18n\work\INSTRUCTIONS.md for the style rules (Latin American Spanish "tú", Brazilian Portuguese "você", natural, keep placeholders like {1} {X} exactly).
2. INPUT: C:\Users\Mxzzy\Downloads\FreeLife\i18n\work\pending_in2.txt  (one English string per line, ~140 lines).
3. OUTPUT: C:\Users\Mxzzy\Downloads\FreeLife\i18n\work\new_rich.tsv, UTF-8 (no BOM), each line: `english<TAB>spanish<TAB>portuguese`.
   - The first column is the English line copied EXACTLY as in the input.
   - Translate EVERY line (short words like "Mom", "Dad", "Bank" too). Keep "$" amounts and placeholders as is.
   - No header, no blank lines, no tabs/newlines inside a translation.
4. Work in chunks of ~100 lines, appending to the output file. Write the file as proper UTF-8 so accents (á é ñ ã ç ¡ ¿) are correct, no mojibake.
5. Only touch new_rich.tsv. Do not edit any other file.
