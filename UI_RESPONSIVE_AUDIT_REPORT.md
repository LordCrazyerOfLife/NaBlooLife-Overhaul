# UI / Responsive audit — NaBlooLife

Date: 2026-12-13. Scope: `game.html`, `style/game.css`, the UI code under `scripts/` and `unsorted/`.

**Important:** this machine has no browser and no Playwright (Chrome and Edge are not installed, `npx playwright` is not available), and the repo rules only allow Node tests. So every result below comes from reading the code and from Node checks. **Nothing was seen rendered in a browser.** Layout, spacing, overlap and breakpoints are unverified.

## Problems found and fixed

### 1. Popups taller than the screen were cut off

- **Where:** `style/game.css` (`.jm-wrap`, `.ev-wrap`, `.death-wrap`, `.tm-wrap`, `.ft-pop`).
- **Cause:** all overlays are `position: absolute; inset: 0` with `display: flex` and centering, but no `overflow`. When the card is taller than the phone, the top and bottom are clipped and the buttons cannot be reached. `game.html` already carried an inline patch that turned scrolling on for `#ev` only, which shows the problem was known but fixed for one popup.
- **Fix:** the overlays now scroll (`overflow-y: auto`), centering moved to `align-items: flex-start` + `margin-block: auto` on the card. The card stays centered while it fits and is pushed to the top (never above it) when it does not. The death screen and the time-machine panel use `justify-content: flex-start` with the same auto margins.
- **Files:** `style/game.css`.

### 2. Bottom nav overflowed on 320–360 px screens

- **Where:** `.nav` — `grid-template-columns: 76px 76px 1fr 76px 76px`.
- **Cause:** four fixed 76 px tracks plus one track that could not shrink below its content (the middle tab holds the Age button). At 320 px there is nothing left for the middle track.
- **Fix:** `minmax(0, 76px)` for the four tabs and `minmax(0, 1fr)` for the middle one, so the tracks shrink instead of pushing the row wider than the phone.
- **Files:** `style/game.css`.

### 3. Stats block had a fixed label column

- **Where:** `.stats` — `grid-template-columns: 142px 1fr`; `.stat-l` with `white-space: nowrap`.
- **Cause:** the label column never shrank, so on narrow screens the bars lost room and long labels spilled out of their cell.
- **Fix:** `minmax(88px, 142px)` (76 px under 360 px), plus `overflow: hidden` and `text-overflow: ellipsis` on the label. Label font size drops slightly under 430 px and 360 px.
- **Files:** `style/game.css`.

### 4. Long user text could widen a row

- **Where:** list rows (`.row .t b`, `.row .t span`), popup titles (`.jm h4 span`), popup lead text, popup table cells, toasts, `.s-sub`.
- **Cause:** generated strings (names, emails, account numbers, mod text) have no break opportunity, so a long word pushes the row past the phone width.
- **Fix:** `overflow-wrap: anywhere` on those elements. It only acts when a word does not fit.
- **Files:** `style/game.css`.

### 5. Tab labels could be clipped mid-glyph

- **Where:** `.tab`.
- **Cause:** no `min-width: 0` / `overflow` on the grid item, so a long label overflowed the track and was cut by `.phone { overflow: clip }`.
- **Fix:** `min-width: 0; overflow: hidden` on `.tab`, and ellipsis on `.tab > span`.
- **Files:** `style/game.css`.

### 6. Short landscape windows wasted the screen

- **Where:** `.nav` (83 px high), `.tab` top padding, `.stats` top padding.
- **Cause:** phone-sized chrome on a 480 px-tall landscape window.
- **Fix:** `@media (max-height: 480px) and (orientation: landscape)` reduces the nav height and the paddings.
- **Files:** `style/game.css`.

### 7. Translation files threw a SyntaxError on load (all languages except English)

- **Where:** `unsorted/i18n/rules.tsv`, `fr_rules.tsv`, `id_rules.tsv`; generated files `es.js`, `pt.js`, `fr.js`, `id.js`.
- **Cause:** 12 rules started with a bare `+`, e.g. `^+([\d.,]+[kMBM]*) power$`. `+` is a regex quantifier, so `new RegExp(src)` threw "Nothing to repeat". `FL_I18N.add()` compiles the rules in one loop with no `try`, so the throw escaped the whole language file: every rule after it **and every template** (`d.tpl`) was never registered.
- **Fix:** escaped the `+` in the 12 rules (`^\+...`), rebuilt with `unsorted/i18n/build_i18n.py`, bumped `?v=` of the four language files in `game.html` to 6.
- **Proof:** the old `es.js` from git throws `Invalid regular expression: /^+([\d.,]+[kMBM]*) power$/i: Nothing to repeat`; the new one loads and `t("+5 power")` now returns `"+5 de poder"` (`unsorted/dev/i18n_smoke.js`).
- **Files:** the three `.tsv` files, the four generated `.js` files, `game.html`.

## Checks run

| Check | Tool | Result |
|---|---|---|
| CSS braces balanced | `node` | 2082 / 2082 |
| CSS parses, new rules valid | `npx csstree-validator style/game.css` | only 2 findings, both pre-existing and valid in browsers (`r: 8.5` on an SVG dot, `height: env(safe-area-inset-top)` on `#topSafeBar`) |
| `?important` count | script | 73, unchanged (no `!important` added) |
| i18n rules compile | `dev/i18n_rules_check.py` | 1287 rules, 0 invalid (was 12) |
| i18n loads and translates | `dev/i18n_smoke.js` | 0 errors, `+5 power` → `+5 de poder` |
| Element ids used but never defined | `dev/ui_id_check.js` | 674 ids used, 49 reported; checked by hand, they are built at runtime (`activityRow(s, "acAct")` and similar), not real bugs |
| Repeated selectors | `dev/ui_css_check.js` | 1878 rules, 100 repeated selectors, 24 with conflicting values (later rule wins; some are era skins by design) |
| Full shell in jsdom | `dev/ui_boot_smoke.js` | jsdom has no canvas and no layout; the run stops on `getContext` errors, so it does not prove the game boots |

## What was not verified

- **No visual check at any size.** 1920×1080, 1600×900, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 375×812, 360×800 and 320×568 were **not** opened. The media queries and grid changes above are reasoned from the CSS, not observed.
- No check of modals opening/closing in sequence, z-index stacking, duplicated listeners, focus, or console output in a real browser.
- `#ev:has(> .jm-x) { overflow: visible !important }` and the inline patch in `game.html` are still there. They now overlap with the new scrolling rule; the behaviour is consistent by reading the cascade, but it is redundant and worth removing once checked visually.
- The `.jm` 2018-era skin sets `max-height: none !important`, so the new overlay scrolling doesn't apply to it. Left unchanged on purpose.
- 24 selectors have conflicting values. Several are year skins (later rule intentionally wins); none were changed without a browser.

## Pending, real

1. Open the game in a browser and check the popups (long event text, bank activity, job offer), the stats block and the bottom nav at 320, 360, 390 and 1920 px.
2. Then remove the inline `#ev` scrolling patch from `game.html` if the CSS rule covers it.
3. Decide whether the forced PC mode in `game.html` (`forced = !0`) should stay on phones; it makes a phone use the wide layout with a zoom between 1 and 1.6.

## Files modified

- `style/game.css` — responsive layer at the end of the file.
- `game.html` — `game.css?v=4`, `i18n/*.js?v=6`.
- `unsorted/i18n/rules.tsv`, `fr_rules.tsv`, `id_rules.tsv` and the four generated `*.js`.
- `unsorted/dev/ui_css_check.js`, `ui_id_check.js`, `ui_boot_smoke.js`, `i18n_smoke.js`, `i18n_rules_check.py` (new checks).
