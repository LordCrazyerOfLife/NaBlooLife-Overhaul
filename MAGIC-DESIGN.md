# NaBlooLife: Arcana (magic and fantasy layer) — design

Content pack `mod/content-packs/magic.js` + `magic-data.js`, registered as `magic` in `scripts/tools/mod-registry.js`.
Per-life data lives in `state.magic` (plain JSON, created lazily). Text lives in `localisation/english/magic_l_english.yml`
(`MAGIC_*` keys) and is read with `L("KEY", {VARS})`.

## 0. Research summary (own words)

BitLife's magic update is a paid expansion that turns a life into a witchcraft path. From public fan guides (no official notes found):
you join a coven (as an adult, or start magical from birth), learn a few dozen spells and potion recipes, keep a familiar,
rank up through a few titles, pick a leaning (combat/curses vs. potions), duel other witches, and pass the gift to an heir.
Spells can backfire, and witch and vampire lives are mutually exclusive.

What NaBlooLife borrows is only the *shape* (an optional magical life with ranks, a group, practice and inheritance).
Everything else is original: the **Arcana** setting, five schools, the Lantern Circle and other groups, the Mana/Strain/Notice
meters, the careers, the law model and the events. Nothing here reuses their names, wording, numbers or art.
Sources: progameguides.com, roonby.com and ofzenandcomputing.com BitLife Magic Mode guides.

## 1. Settings and save safety

* **Pack on/off** is the normal Content Packs switch. Off = the file never loads = the game behaves exactly as before.
* **In-pack setting** `Magic in new lives`: `off` (default) / `rare` (about 1 in 400 births awaken) / `common` (about 1 in 40).
  Stored in `localStorage["fl-magic-mode"]`. A life with no `state.magic` is simply non-magical, and the pack does nothing for it
  except add an "Arcana" row to Activities (it opens the settings screen: mode, and enrol-to-learn at 16+).
* Old saves have no `state.magic`: the pack never writes it until a character gains magic. Per-year work for non-magical lives
  is one property check plus (only when the setting is not `off`) a single dice roll.
* Switching the pack off mid-life keeps `state.magic` in the save, untouched, and inert.

## 2. Origins (how a character becomes magical)

| Origin | How | Notes |
|---|---|---|
| `born` | at birth if the setting allows, or inherited | child shows signs at age 6-10 (“the first spark”) |
| `awakened` | rare random event, ages 13-40 | cannot be forced, can be missed |
| `learned` | enrol with a teacher or Arcane school (age 16+, Smarts 55+) | slower, costs money, safer |
| `cursed` | a hex lands on you (event or a spell by someone) | power comes with a permanent Strain floor until lifted |
| `bloodline` | a parent, grandparent or sibling has `mg` in the family tree | stronger chance of `born` |

State: `state.magic = { origin, school, lvl(0-100), mana, strain, notice, rank, group, mentor, fam, known:[spellIds], hexes:[], rec, yr }`.

## 3. Schools, skills and ranks

Five original schools, each with a `lvl` skill 0-100 (raised by practice), six spells unlocked at 10/25/40/55/70/85:

1. **Emberwork** (fire, light, force): combat, stage and industry. Strain risk: high.
2. **Tidecraft** (water, healing, weather): healing and farming. Strain risk: low.
3. **Rootlore** (plants, animals, potions): brewing, herbalism. Strain risk: low.
4. **Veilwalking** (illusion, mind, luck): charm, theft, espionage. Notice risk: high.
5. **Gravecraft** (spirits, curses, fate): ties into spirits. Strain risk: high, social stigma.

Ranks (by total skill): Spark (0), Novice (15), Adept (35), Magister (60), Archmage (85). Rank is named by `L("MAGIC_RANK_*")`.
Meters: **Mana** (0-100, regenerates yearly, spent by casting), **Strain** (0-100 body/mind cost), **Notice** (0-100, how much the
law and the public know).

## 4. Yearly activities (Activities > Arcana)

Each costs the year's "arcane time" (3 actions per year, one per tap, resets on age-up; no per-frame work):

* **Practise** (+skill in chosen school, +Strain)
* **Study at school or tutor** (money, +Smarts, higher skill gain, learned origin)
* **Meditate** (−Strain, +Happiness)
* **Brew** (Rootlore: make a potion for sale or use; success scales with skill)
* **Cast a spell** (list of known spells; effect + risk)
* **Join / leave a circle** (the Lantern Circle: friendly guild; the Hollow Court: shady coven; the Wardens: law-side order)
* **Find a mentor** (a NPC with a school, +skill gain, can leave or betray)
* **Duel** (friendly or underground, skill vs skill, reputation and injuries)

## 5. Careers (hooks into the jobs system)

Added to *Occupation > Special Careers* style as a magic job card, using the same salary-per-year idea as other packs
(`state.magic.job = {id, yrs}`; pays money on age-up through the same helper pattern used by other packs):

Hedge Healer (Tidecraft), Apothecary (Rootlore), Stage Illusionist (Veilwalking), Ward-Smith (Emberwork, builds protective
work for buildings), Spirit Medium (Gravecraft), Warden Constable (law side, requires clean record), Court Mage (Archmage only,
politician link), Arcane Professor (needs degree and Smarts). Salary scales with rank; each has a Strain cost per year.
The normal job stays untouched: a magical job is a *side career* a character can hold next to, or instead of, a base job.

## 6. Money, crime and law

* **Good**: healing fees, potion sales, enchanting goods, stage shows, mediation.
* **Bad**: charm someone into paying, hex a rival, curse a boss, enchant lottery numbers, forge luck, "mind-nudge" a judge.
* **Notice** goes up with illegal or public casting. Law model:
  * Notice < 30: nobody knows; casts are never investigated.
  * 30-60: *suspicion*. Police may question; fines.
  * 60+: *Warden raid* risk each year: calls the base game's `arrest(crime, [lo, hi])` with charges such as "Unlicensed Spellcasting"
    or "Hexing a Person". Prison is the base game's prison; in prison the character cannot cast (a bound-hands rule) and Strain drains.
* **Black market**: `Arcane goods` sold through the existing black-market pack if present (probed, never required).
* **Military**: magical recruits are flagged; with a magical origin and service, a yearly 'arcane unit' event pays well but raises Strain.
* **Licence**: paying a yearly Registration Fee (cheap) sets Notice floor to 20 but makes casting legal.

## 7. Relationships and inheritance

* `state.family` members are plain objects: the pack adds `mg: 0/1` lazily to each. A child born to a magical parent has
  35% (one parent), 70% (two parents) to be magical; grandparent carriers add 10%. Non-magical parents: 2%.
  Checked by a scan on age-up of members with `mg === undefined` (no change to `newBaby`).
* Magical partners: events 'meet a fellow caster' raise the partner's `mg`; children then follow the table above.
* A child is revealed on the birthday after a random 'first spark' age (6-10); parents can enrol them in school.
* The family tree view needs no change: `mg` shows nowhere except the Arcana screen's "Gifted relatives" list.

## 8. Health and lifespan

* **Strain** over 70 costs Health yearly, over 90 risks a collapse event; below 20 gives a small Health bonus (stable magic).
* **Curses** (hex list) apply an ongoing effect for N years: Frailty (Health), Whispers (mental health), Ill Luck (money events).
  Removed by a Healer, a mentor or time.
* **Mental health pack**: if `FL_MH` exists and `FL_MH.give` is available, a rough year of Strain 80+ can give Anxiety; a trauma event calls
  `FL_MH.trauma("magic", sev)`. Guarded: if the pack is off nothing happens.
* **Spirits and mind-body** (core 32): Gravecraft levels raise the chance of the existing spirit/ghost events by log message only
  (no edits to the ghost code).
* **Lifespan**: high skill and low Strain give +1-3 Health a year (long-lived archmages); high Strain with no rest shortens life through Health only,
  never an instant death roll in this pack.

## 9. Events (weighted yearly pool)

At most one event a year; chance 35% for a magical character. Each has `w` (weight), `when(c)`, and 2-3 choices.
Good: Mentor appears (8), Old tome found (7), Festival of Lanterns (6), Spirit ally (5), Talent scouted (5), Potion sells out (6),
Gifted child's first spark (6, if child).
Neutral: Rival challenges you (7), Curious journalist (5), Circle politics (6), Strange dream (6).
Bad: Spell backfires (9), Warden inspection (6), Cursed object (6), Hex from a rival (5), Overuse collapse (4, Strain high),
Blackmail from a witness (4), Familiar illness (n/a in v1).

## 10. UI and technical rules

* Entry: a row in Activities (wrapped `openActivities`, same pattern as mentalhealth.js). Screens built from the existing
  `sTitle`, `sList`, `.row`, `.sec`, `jCard` and `notice`.
* Age-up: one listener on `#ageBtn` that runs `tick()` after the base game finishes (same pattern as mentalhealth.js).
* No timers, no observers beyond one listener. No per-year work that scales with list sizes (spells ≤ 30, events ≤ 20).
* All text via `L()`. Emoji icons from the existing `emoji/` set only.
* Works with touch (rows are normal `.row` elements) and desktop.

## 11. Out of scope for v1 (listed so they are not forgotten)

Familiars, dueling spectator animations, a magic-only minigame, and hand-made translations: the other 12 languages are filled by
`loc.py translate` (Google Translate pipeline of the repo) and should be reviewed by a native speaker before release.
