# Translation job: life-simulator game text -> Bahasa Indonesia (casual mobile-game Indonesian)

The game is a BitLife-style life simulator (birth, school, family, jobs, crime, military, church, fame,
drift racing...), with dark humor and slang. Translate the English into natural Bahasa Indonesia like a
mobile game: not literal, not stiff, and not formal "bahasa baku".

## Files
- INPUT: a .tsv where each line is `id<TAB>english`.
- OUTPUT: a .tsv where each line is `id<TAB>indonesian`.
  - One output line per input line, SAME ORDER, id copied EXACTLY (never renumber).
  - No header, no blank lines, no commentary, no tabs or newlines inside a translation.
  - Write the file as UTF-8.
- Some inputs are rules: `id<TAB>english regex<TAB>spanish hint`. For those the OUTPUT is
  `id<TAB>indonesian` where indonesian is the replacement text: keep `$1`, `$2`... in the right
  place, translate only the human text, and do NOT put regex syntax in it.

## Rules
1. Placeholders in curly braces are filled in by the game later. Copy them EXACTLY, the same number of
   times: `{1}`, `{2}`, `{n}`, `{name}`, `{rel}`, `{first}`, `{full}`, `{mom}`, `{item}`, `{amt}`, `{g}`,
   etc. You may move them to where they fit grammatically. Never translate what is inside the braces.
   Also keep `$1`, `%s`, `%d`, `<br>` untouched.
2. EXCEPTION - pronoun placeholders `{he}` `{He}` `{she}` `{She}` `{him}` `{his}` `{His}` `{her}`
   `{Her}` `{himself}` `{herself}` `{T_him}` `{he2}` `{they}` `{them}` `{their}`: the game fills these
   with English words, so they must NOT appear in your translation. Rewrite with a native Indonesian
   pronoun or none, or use `dia` (gender-neutral): "Tell {him} to stop" -> "Suruh dia berhenti";
   "{He} lost {his} keys." -> "Kuncinya hilang."
3. Casual, natural Indonesian: first person `aku`, second person `kamu`. Do not use rigid formal
   Indonesian ("saya/Anda" only if the line is deliberately official, e.g. a government notice).
   Avoid heavy slang and regional words; keep it understandable for all Indonesian players.
4. Keep the voice: "I ..." log lines stay first person ("I got a job" -> "Aku dapat kerja"). "You ..."
   stays second person ("Kamu ...").
5. Buttons/choices (short imperative phrases): short Indonesian imperatives ("Take the job" ->
   "Terima pekerjaan", "Buy a toy" -> "Beli mainan"). Short labels/nouns stay short.
6. Single lowercase words (e.g. `wife`, `librarian`) are values the game inserts into sentences:
   translate them as one lowercase Indonesian word or short phrase, no article ("wife" -> `istri`).
   Indonesian does not use articles ("the", "a"), so never add "sebuah"/"seorang" unless the English
   really needs it.
7. Do not translate people's names, brand/company names, or titles of real movies, shows, songs, games,
   organizations and places that are known by their English name. Keep numbers, emojis, symbols, `@`,
   `%`, currency signs and trailing punctuation like ":" or "...".
8. Indonesian does not inflect plurals: do not add "para" or duplicate words just because English is
   plural; context is enough. Keep the same placeholder count even when the grammar changes.
9. When English doesn't show gender, prefer neutral wording; Indonesian `dia` is fine.

## How to work
Read the input file. Translate it in chunks of about 100 lines, appending each chunk to the output file
(create it with the first chunk). When finished check the output has exactly as many lines as the input
with matching ids. Reply only with: `<input file>: <input lines> in, <output lines> out`.
