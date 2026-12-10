/* career-era.js: careers that make no sense yet are removed until the year they exist.
 * The year is the life's current year (birthYear + age), in any era: an 1800s life that reaches 1950 gets them then.
 * Hides the rows in Occupation / Special Careers (by data-pack, id or title) and blocks FL_CAREERS.canStart().
 * Table: [regex on the row title / pack id, first year, why]. Test: unsorted/dev/career_era_test.js */
(() => {
  "use strict";
  if (window.FL_CAREER_ERA) return;
  const RULES = [
    [/\bgo ?live\b|stream|youtub|influencer|content creator/i, 2007, "live streaming"],
    [/\bdrift|\bjdm\b/i, 1975, "drifting"],
    [/cartel|^dealer$|drug dealer/i, 1975, "the drug cartels"],
    [/gang ?sets?|gang bang|own gang|gang life/i, 1970, "street gang sets"],
    [/astronaut|space agency/i, 1959, "astronaut programs"],
    [/special forces|sf world/i, 1941, "special forces units"],
    [/\bnba\b/i, 1946, "the NBA"],
    [/music producer|record producer|indie artist|indie music/i, 1950, "the modern record business"],
    [/street racer|^racer$|motor ?racing|car racing|racing driver/i, 1950, "street racing"],
    [/\bmodel(ing)?\b|modelling/i, 1923, "modeling agencies"],
    [/\bnfl\b|american football/i, 1920, "the NFL"],
    [/movie director|film director|^actor$|actor \(tv|television actor|movie actor/i, 1910, "the film industry"],
    [/cross country/i, 1900, "school cross country"],
    [/basketball/i, 1898, "professional basketball"],
    [/track & field|track and field|^track\b/i, 1896, "modern athletics"],
    [/football career|soccer|futbol|\bf[uú]tbol/i, 1888, "professional football leagues"],
    [/pro athlete|professional athlete/i, 1876, "professional sports leagues"],
    [/zookeeper|\bzoo\b/i, 1828, "public zoos"],
  ];
  const year = () => { try { return state.birthYear + state.age; } catch { return 9999; } };
  function ruleFor(text) {
    const t = String(text || "").trim();
    if (!t) return null;
    for (const r of RULES) if (r[0].test(t)) return r;
    return null;
  }
  const tooEarly = (text) => { const r = ruleFor(text); return r && year() < r[1] ? r : null; };
  const hidden = [];
  function sweep(root) {
    try {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll(".row").forEach((row) => {
        if (row.dataset && row.dataset.eraHidden) return;
        const b = row.querySelector("b");
        const keys = [b && b.textContent, row.dataset && row.dataset.pack, row.id && row.id.replace(/^sp/, "")];
        // only rows that are careers: Special Careers rows, pack rows (sp-pack / id sp*) or rows inside that section
        const isCareer = row.classList.contains("sp-pack") || /^sp[A-Z]/.test(row.id || "") || (row.dataset && row.dataset.pack) || inSpecial(row);
        if (!isCareer) return;
        for (const k of keys) {
          const r = tooEarly(k);
          if (r) { row.style.display = "none"; row.dataset.eraHidden = "1"; hidden.push([year(), k]); break; }
        }
      });
    } catch (e) { console.warn("[career-era]", e); }
  }
  function inSpecial(row) {
    let n = row.previousElementSibling;
    while (n) { if (n.classList && n.classList.contains("sec")) return /special careers|job packs/i.test(n.textContent); n = n.previousElementSibling; }
    return false;
  }
  function hookStart() {
    const C = window.FL_CAREERS;
    if (!C || !C.canStart || C.canStart.__era) return;
    const orig = C.canStart.bind(C);
    const w = function (name) {
      const r = tooEarly(name);
      if (r) { try { notice("Not yet", `There's no such thing as ${r[2]} in ${year()}. It arrives around ${r[1]}.`, null, true); } catch {} return false; }
      return orig.apply(this, arguments);
    };
    w.__era = true;
    C.canStart = w;
  }
  function boot() {
    const list = document.getElementById("sList") || (typeof sList !== "undefined" ? sList : null);
    if (!list) return setTimeout(boot, 200);
    new MutationObserver(() => sweep(list)).observe(list, { childList: true });
    hookStart();
    setTimeout(hookStart, 3000);
  }
  boot();
  window.FL_CAREER_ERA = { RULES, ruleFor, tooEarly, sweep, hidden };
})();
