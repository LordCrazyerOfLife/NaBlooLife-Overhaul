# Translating NaBlooLife text into one language

NaBlooLife is a life-simulator mobile game: you live a whole life (birth, school, family, jobs, crime, military,
church, fame, pets...), written with dark humour and slang.

## Files
- INPUT `work3/<kind>-NNN.in.tsv`: each line is `id<TAB>english`. For `rules-*` files each line is
  `id<TAB>regex<TAB>spanish replacement` (see "Rules files" below).
- OUTPUT, one file PER LANGUAGE you are given: `work3/<kind>-NNN.<lang>.out.tsv` (e.g. `events-007.de.out.tsv`),
  each line `id<TAB>translation`.
  - Exactly one output line per input line, SAME ORDER, the id copied exactly from the input.
  - No header, no blank lines, no comments, no tabs or line breaks inside a translation.

## Rules
1. Placeholders in curly braces are filled in by the game: `{1}`, `{2}`, `{n}`, `{name}`, `{rel}`, `{first}`, `{full}`,
   `{mom}`, `{item}`, `{amt}`, `{g}`, `{petName}`... Copy each one EXACTLY, the same number of times. You may move
   them to where they fit your grammar. Never translate what is inside the braces.
2. EXCEPTION, pronoun placeholders: `{he}` `{He}` `{she}` `{She}` `{him}` `{his}` `{His}` `{her}` `{Her}`
   `{himself}` `{herself}` `{T_him}` `{T_he}` `{T_He}` `{he2}` `{he3}`. The game fills these with ENGLISH words, so they
   must NOT appear in your translation: rewrite the sentence with your language's own pronoun, or none.
   Prefer wording that works for both genders.
3. Natural, casual mobile-game language, not stiff or literal. Keep jokes and slang feeling like jokes and slang.
4. Keep the voice: "I ..." log lines stay first person; "You ..." stays second person.
5. Buttons/choices (short imperative phrases like "Take the job"): use your language's usual short button form.
   Short labels and nouns stay short (screen space is small).
6. Single lowercase words (`wife`, `librarian`, `forest`) are values the game inserts into sentences: translate as a
   single word or short phrase in its basic form, no article.
7. Do NOT translate: people's names, brand and company names (including NaBlooLife), titles of real movies, shows,
   songs and games, and organisations/places known by their English name. Keep numbers, emojis, symbols, `@`, `%`,
   currency signs and trailing punctuation like ":" or "...".
8. ALL-CAPS English (screen titles) -> translate normally; the game upper-cases it itself where needed.
9. When English doesn't show gender and your language needs one, prefer neutral wording; otherwise masculine.

## Rules files (`rules-*.in.tsv`)
Each line is `id<TAB>regex<TAB>spanish replacement`. The regex matches English text with numbers/names; the replacement
uses `$1`, `$2`... for the captured parts. Write the replacement in YOUR language, using exactly the same `$1`, `$2`...
(as many times as in the Spanish). The Spanish shows what the English means. Output: `id<TAB>your replacement`.
Example: `2<TAB>^Age: (\d+) years?$<TAB>Edad: $1 años` -> German `2<TAB>Alter: $1 Jahre`.

## Language style
- fr French: tutoiement ("tu"), natural and casual.
- de German: "du", casual.
- it Italian: "tu", casual.
- tr Turkish: "sen", casual.
- pl Polish: "ty", casual.
- id Indonesian: casual ("aku"/"kamu"), not formal "Anda".
- ru Russian: "ты", casual.
- ja Japanese: casual plain form for log lines (「〜した」), short labels for buttons; no polite です/ます needed.
- ko Korean: log lines in casual diary style (반말, 「~했다」), short labels for buttons.
- zh Chinese: Simplified Chinese (mainland), casual.

## How to work (efficient: few, big steps)
1. Read the whole input file in ONE Read call.
2. For each of your languages, write that language's complete output file in ONE Write call (all lines at once).
   Do not append in small pieces, do not re-read your output, do not re-read the input.
3. After writing all files, check each with one shell command: `wc -l <in> <outs>`; the counts must match. Only if one
   is wrong, rewrite that file.
Never edit the .in.tsv files. Do not run the game or any other scripts.
