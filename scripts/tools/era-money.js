/* era-money.js: money helpers the packs expect on window.
 *  - window.inflFx: core 01 declares inflFx as a const (not a window property), so every pack that checked
 *    `typeof window.inflFx === "function"` (nba, nfl, track, futbol...) always got 1: contracts never followed inflation.
 *  - window.FL_SPORT_IDX(year?): pro sports pay relative to 2026, from real average pro salaries (NBA/NFL/top
 *    football): 1950 ~0.05% of today, 1980 ~1.5%, 2000 ~32%, 2026 = 1, then +4%/yr. A 1950s player earns 1950s money.
 * Test: unsorted/dev/era_money_test.js */
(() => {
  "use strict";
  try { if (typeof window.inflFx !== "function" && typeof inflFx === "function") window.inflFx = inflFx; } catch {}
  const PTS = [[1880, 0.00012], [1900, 0.0002], [1920, 0.00035], [1950, 0.0005], [1960, 0.0012], [1970, 0.0035], [1980, 0.015], [1990, 0.08], [2000, 0.32], [2010, 0.48], [2020, 0.75], [2026, 1]];
  function idx(y) {
    if (y == null) { try { y = state.birthYear + state.age; } catch { return 1; } }
    if (y >= 2026) return Math.pow(1.04, y - 2026);
    if (y <= PTS[0][0]) return PTS[0][1];
    for (let i = 1; i < PTS.length; i++) {
      const [y1, v1] = PTS[i], [y0, v0] = PTS[i - 1];
      if (y <= y1) return Math.exp(Math.log(v0) + ((y - y0) / (y1 - y0)) * (Math.log(v1) - Math.log(v0)));
    }
    return 1;
  }
  window.FL_SPORT_IDX = idx;
})();
