# Translation job: life-simulator game text -> French (France, informal "tu")

The game is a BitLife-style life simulator (birth, school, family, jobs, crime, military, church, fame, drift racing...),
with dark humor and slang. Translate the English into natural French, like a mobile game: not literal, not stiff.

## Files
- INPUT: a .tsv where each line is `id<TAB>english`.
- OUTPUT: a .tsv where each line is `id<TAB>french`.
  - One output line per input line, SAME ORDER, id copied EXACTLY (never renumber).
  - No header, no blank lines, no commentary, no tabs or newlines inside a translation.
  - Write the file as UTF-8 (accents must be correct: é è ê à ç ô î).
- Some inputs are rules: `id<TAB>english regex<TAB>spanish hint`. For those the OUTPUT is `id<TAB>french` where french is the
  replacement text: keep `$1`, `$2`... in the right place, translate only the human text, and do NOT put regex syntax in it.

## Rules
1. Placeholders in curly braces are filled in by the game later. Copy them EXACTLY, the same number of times:
   `{1}`, `{2}`, `{n}`, `{name}`, `{rel}`, `{first}`, `{full}`, `{mom}`, `{item}`, `{amt}`, `{g}`, etc. You may move them to
   where they fit grammatically. Never translate what is inside the braces. Also keep `$1`, `%s`, `%d`, `<br>` untouched.
2. EXCEPTION - pronoun placeholders `{he}` `{He}` `{she}` `{She}` `{him}` `{his}` `{His}` `{her}` `{Her}` `{himself}`
   `{herself}` `{T_him}` `{he2}` `{they}` `{them}` `{their}`: the game fills these with English words, so they must NOT appear in
   your translation. Rewrite with a native French pronoun or none: "Tell {him} to stop" -> "Dis-lui d'arrêter".
3. Informal "tu". Keep jokes and slang as jokes and slang.
4. Keep the voice: "I ..." log lines stay first person ("I got a job" -> "J'ai trouvé un boulot"). "You ..." -> "Tu ...".
5. Buttons/choices (short imperative phrases): French infinitive or tu-imperative, short ("Accepter le job", "Acheter un jouet").
6. Single lowercase words (e.g. `wife`, `librarian`) are values the game inserts into sentences: translate to one lowercase
   French word or short phrase, no article.
7. Do not translate people's names, brand/company names, or titles of real movies, shows, songs, games, organizations.
   Keep numbers, emojis, symbols, `@`, `%`, currency signs and trailing punctuation like ":" or "...".
8. French typography: use a normal space before `?` `!` `:` `;` is NOT required; just write them naturally.
9. When English doesn't show gender, prefer neutral wording; otherwise masculine.

## How to work
Read the input file. Translate it in chunks of about 100 lines, appending each chunk to the output file (create it with the
first chunk). When finished check the output has exactly as many lines as the input with matching ids.
Reply only with: `<input file>: <input lines> in, <output lines> out`.
