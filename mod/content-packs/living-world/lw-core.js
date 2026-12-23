/* [mod] Living World: core (lw-core.js).
 * Engine shared by the other lw-*.js files: people registry, personalities, memories, life journal, the yearly tick and a few helpers.
 * Everything lives in state.lw (life journal, feuds, clout...) and p.lw (one object per NPC: personality, job, mood, memories...),
 * so it is saved and loaded with the life like the rest of the game.
 *
 * API (window.FL_LW):
 *   people(opts)   -> [{p, group, title, name, age, abroad}]  group = parent|lover|child|sibling|grand|relative|friend
 *   life(p)        -> p.lw (created on first use, with a personality)
 *   remember(p, tag, text, w) / recall(p) -> memory callbacks ("remember when we ...")
 *   journal(text, kind, opts) -> adds a line to the Life Journal (kind: family love travel career super fame life world)
 *   on("year", fn(ctx))       -> run after every birthday. ctx = {from, to, years, first}
 *   card(p, spec)  -> jCard with the NPC's face; rel(p, d), stat(obj), pay(n), say(t)
 */
(() => {
  "use strict";
  if (window.FL_LW) return;

  // ------------------------------------------------------------------ tiny helpers
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const chance = (p) => Math.random() < p;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Number(n) || 0));
  const cap = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ok = () => typeof state !== "undefined" && state && !state.dead;
  const sayLog = (t) => {
    try {
      typeof say === "function" && say(t);
    } catch {}
  };
  const gOf = (p) => p.g || p.gender || "m";
  const ageOf = (p) => (p.ageOffset != null ? state.age + p.ageOffset : p.ageAtBirth != null ? state.age + p.ageAtBirth : null);
  const pro = (p) => (gOf(p) === "f" ? { he: "she", him: "her", his: "her", He: "She" } : { he: "he", him: "him", his: "his", He: "He" });

  const TRAITS = ["kind", "funny", "grumpy", "adventurous", "homebody", "ambitious", "dramatic", "chill", "foodie", "bookish", "sporty", "romantic", "stubborn", "gossipy"];
  // what each personality likes doing together (used by Spend Time and invitations)
  const LIKES = {
    kind: ["picnic", "dinner", "talk"], funny: ["games", "movie", "roadtrip"], grumpy: ["dinner", "talk"], adventurous: ["roadtrip", "camping", "beach"],
    homebody: ["movie", "games", "dinner"], ambitious: ["talk", "dinner"], dramatic: ["movie", "talk", "shopping"], chill: ["picnic", "beach", "movie"],
    foodie: ["dinner", "picnic"], bookish: ["talk", "movie"], sporty: ["camping", "beach", "games"], romantic: ["dinner", "picnic", "beach"],
    stubborn: ["dinner", "games"], gossipy: ["shopping", "dinner", "talk"],
  };
  const JOBS = ["cashier", "nurse", "teacher", "mechanic", "accountant", "chef", "electrician", "sales rep", "engineer", "bus driver", "graphic designer", "police officer", "lawyer", "doctor", "pharmacist", "plumber", "journalist", "dentist", "architect", "farmer", "pilot", "carpenter"];
  const LEVEL = ["", "junior ", "", "senior ", "lead ", "head "];

  // ------------------------------------------------------------------ people
  const EXT = /^(grandparent|auntuncle|cousin|cousinkid)$/;
  function groupOf(p, src) {
    if (src === "parents") return "parent";
    if (src === "lovers") return "lover";
    if (src === "friends") return "friend";
    const k = String(p.kind || "");
    if (k === "child") return "child";
    if (/sibling/.test(k)) return "sibling";
    if (k === "grandparent") return "grand";
    return "relative";
  }
  function titleOf(p, group) {
    try {
      if (group === "parent") return String(p.role || "parent").toLowerCase();
      if (group === "lover") return typeof loverTitle === "function" ? String(loverTitle(p)).toLowerCase() : "partner";
      if (group === "friend") return "friend";
      if (typeof relTitle === "function") return String(relTitle(p)).toLowerCase();
    } catch {}
    return String(p.kind || "relative");
  }
  function people(opts = {}) {
    if (!ok()) return [];
    const out = [];
    const add = (arr, src) =>
      (arr || []).forEach((p) => {
        if (!p || p.dead || typeof p !== "object") return;
        if (src === "family" && typeof famOn === "function" && !famOn(p)) return;
        const age = ageOf(p);
        if (age != null && age < 0) return;
        const group = groupOf(p, src);
        const abroad = !!p.livesIn && p.livesIn !== state.country;
        out.push({ p, group, title: titleOf(p, group), name: p.first || "Someone", full: [p.first, p.last].filter(Boolean).join(" "), age, abroad });
      });
    add(state.parents, "parents");
    add(state.lovers, "lovers");
    add(state.family, "family");
    add(state.friends, "friends");
    if (state.spouse && !out.some((r) => r.p === state.spouse) && !state.spouse.dead) add([state.spouse], "lovers");
    return out.filter((r) => (!opts.group || [].concat(opts.group).includes(r.group)) && (!opts.near || !r.abroad) && (!opts.adult || (r.age != null && r.age >= 18)));
  }
  // The real job of a person in the base game (famous career first, then their profile/job).
  // Living World uses this as the single source of truth so every screen tells the same story.
  function baseJob(p) {
    try {
      if (!p) return "";
      if (p.celeb && p.celeb.career) return String(p.celeb.career);
      if (p.famous && p.famous.t) return String(p.famous.t);
      let j = "";
      if (typeof profileOf === "function") {
        const a = ageOf(p);
        const pr = profileOf(p, a == null ? state.age : a);
        if (pr && pr.job) j = pr.job;
      }
      if (!j && p.prof && p.prof.job) j = p.prof.job;
      if (!j && p.job) j = typeof p.job === "object" ? p.job.t : p.job;
      j = String(j || "").split(" at ")[0].trim();
      if (!j || /^(None|Unemployed|Student|Retired)$/i.test(j)) return "";
      return j;
    } catch {
      return "";
    }
  }
  function life(p) {
    if (!p.lw) p.lw = { pers: pick(TRAITS), mem: [], mood: 0 };
    const L = p.lw, bj = baseJob(p);
    if (L.retired) return L;
    if (bj) {
      const low = bj.toLowerCase();
      if (!L.job || !L.job.base || String(L.job.base).toLowerCase() !== low) {
        const lv = L.job && L.job.base && String(L.job.base).toLowerCase() === low ? L.job.lv || 0 : 0;
        L.job = { t: low, lv, base: low };
      }
    } else if (L.job && L.job.base) {
      L.job = null;
    }
    const a = ageOf(p);
    if (!p._lwSeed && !L.job && !L.retired && !bj && a != null && a >= 22 && a < 65) {
      p._lwSeed = 1;
      if (chance(0.78)) L.job = { t: pick(JOBS), lv: rand(1, 3) };
    }
    return L;
  }
  const jobText = (L) => (L.job ? (LEVEL[L.job.lv] || "") + L.job.t : "");
  const ref = (r) => (r.group === "friend" ? `my friend ${r.name}` : r.group === "lover" ? `my ${r.title}, ${r.name}` : `my ${r.title} ${r.name}`);
  const refYou = (r) => (r.group === "friend" ? `your friend ${r.name}` : r.group === "lover" ? `your ${r.title}, ${r.name}` : `your ${r.title} ${r.name}`);

  // ------------------------------------------------------------------ memories + journal
  function remember(p, tag, text, w = 1) {
    const L = life(p);
    L.mem.push({ a: state.age, tag, t: text, w });
    if (L.mem.length > 14) L.mem.sort((x, y) => y.w - x.w || y.a - x.a), (L.mem.length = 10);
  }
  const recall = (p, tag) => {
    const m = (life(p).mem || []).filter((x) => !tag || x.tag === tag);
    return m.length ? pick(m) : null;
  };
  const data = () => (state.lw ||= { j: [], feuds: [], clout: 0, seen: {} });
  function journal(text, kind = "life", o = {}) {
    if (!ok() || !text) return;
    const d = data();
    const key = kind + "|" + state.age + "|" + text;
    if (d.seen[key]) return;
    d.seen[key] = 1;
    d.j.push({ a: state.age, y: (state.birthYear || 0) + state.age, k: kind, t: text, f: o.fav ? 1 : 0 });
    if (d.j.length > 500) d.j.splice(0, d.j.length - 500);
    const ks = Object.keys(d.seen);
    if (ks.length > 900) ks.slice(0, 300).forEach((k) => delete d.seen[k]);
  }

  // ------------------------------------------------------------------ effects used by every module
  const rel = (p, d) => (p.rel = clamp((Number(p.rel) || 50) + d));
  function stat(obj) {
    try {
      if (typeof fx === "function") return fx(obj, "");
    } catch {}
    state.stats ||= {};
    for (const k in obj) state.stats[k] = clamp((Number(state.stats[k]) || 0) + obj[k]);
    typeof renderStats === "function" && renderStats();
  }
  function pay(n) {
    n = Math.round(n);
    if ((Number(state.money) || 0) < n) return false;
    state.money -= n;
    typeof renderStats === "function" && renderStats();
    return true;
  }
  const gain = (n) => ((state.money = (Number(state.money) || 0) + Math.round(n)), typeof renderStats === "function" && renderStats());
  const usdTxt = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));

  // jCard with the NPC's own face. spec = {title, lead, rows, choices:[[label, fn]], tag}
  function card(p, spec) {
    if (!ok() || typeof jCard !== "function") return;
    const r = typeof p === "object" && p ? p : null;
    jCard({
      tag: spec.tag || "Family",
      iconSrc: spec.icon || "emoji/1f4de.png",
      title: spec.title,
      lead: spec.lead,
      rows: spec.rows || [],
      close: !!spec.close,
      choices: spec.choices && spec.choices.length ? spec.choices : [["OK", () => {}]],
      ...(r ? { person: { name: [r.first, r.last].filter(Boolean).join(" "), look: r.look, g: gOf(r), age: Math.max(0, ageOf(r) || 30), mood: typeof moodOf === "function" ? moodOf(r.rel ?? 60) : "happy" } } : {}),
    });
  }

  // ------------------------------------------------------------------ yearly tick
  const hooks = { year: [] };
  const on = (ev, fn) => (hooks[ev] ||= []).push(fn);
  function tick() {
    if (!ok()) return;
    const d = data();
    const to = state.age;
    if (d.last == null) d.last = to - 1;
    if (to <= d.last) return;
    const from = d.last + 1;
    const years = Math.min(to - d.last, 6);
    d.last = to;
    for (let i = years; i >= 1; i--) {
      const ctx = { from, to, years: i, first: i === years, latest: i === 1 };
      hooks.year.forEach((fn) => {
        try {
          fn(ctx);
        } catch (e) {
          console.warn("[living-world]", e);
        }
      });
    }
  }

  // life events the game already writes in the log become journal lines
  const LOG_RULES = [
    [/\bI (?:got|was) married\b|\bmarried\b.*\bwedding\b|I tied the knot/i, "love", "I got married."],
    [/\bI (?:gave birth|had a baby|welcomed|became a (?:mother|father|parent))/i, "family", null],
    [/\bI graduated\b|\bgraduated from\b/i, "career", null],
    [/\bI (?:was promoted|got promoted|got a promotion)/i, "career", null],
    [/\bI (?:got hired|started working|began working|got a job)/i, "career", null],
    [/\bI (?:went on|took) (?:a )?(?:vacation|trip|holiday)|\bI traveled to\b|\bI flew to\b/i, "travel", null],
    [/\bI (?:started dating|began dating|asked .* out|kissed|fell in love)/i, "love", null],
    [/\b(?:broke up|divorced)\b/i, "love", null],
    [/\bI (?:became|am now) (?:famous|a star)|\bgained .* followers\b/i, "fame", null],
  ];
  function watchLog() {
    const log = document.getElementById("log");
    if (!log || log._lw) return !!log;
    log._lw = 1;
    new MutationObserver((muts) => {
      if (!ok()) return;
      for (const m of muts)
        m.addedNodes.forEach((n) => {
          if (!n || n.nodeName !== "P") return;
          const t = (n.textContent || "").trim();
          if (!t || t.length > 220) return;
          for (const [re, kind, fixed] of LOG_RULES) if (re.test(t)) return journal(fixed || t, kind);
        });
    }).observe(log, { childList: true, subtree: true });
    return true;
  }

  // ------------------------------------------------------------------ Life Journal screen
  const KIND_LABEL = { all: "All", family: "Family", love: "Love", travel: "Travel", career: "Career", super: "Supernatural", fame: "Fame", world: "World" };
  const KIND_ICON = { family: "1f46a", love: "2764-fe0f", travel: "2708-fe0f", career: "1f4bc", super: "1f319", fame: "2b50", life: "1f4d6", world: "1f310" };
  let jFilter = "all";
  function openJournal() {
    if (!ok() || typeof sList === "undefined") return;
    const d = data();
    try {
      typeof play === "function" && play("choice");
      sTitle.textContent = "LIFE JOURNAL";
      sSub.style.display = "none";
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
      sBack.onclick = () => (typeof openMainMenu === "function" ? openMainMenu() : screen.classList.remove("open"));
    } catch {}
    const list = d.j.filter((e) => jFilter === "all" || e.k === jFilter).slice().reverse();
    let html = `<div class="mm-foot" style="padding:8px 14px;text-align:left">Everything important that happened to you and to the people around you.</div><div style="display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px">`;
    html += Object.keys(KIND_LABEL).map((k) => `<button type="button" data-lwk="${k}" style="border:0;border-radius:14px;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;background:${k === jFilter ? "#4b5cf5" : "#8884"};color:${k === jFilter ? "#fff" : "inherit"}">${KIND_LABEL[k]}</button>`).join("");
    html += "</div>";
    html += `<div class="row" data-lwfam style="cursor:pointer"><img src="emoji/1f333.png" style="object-fit:contain"><div class="t"><b>Famous relatives</b><span>Family clout ${Math.round(d.clout || 0)} · who in your family tree is known for something</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
    if (!list.length) html += '<div class="mm-foot" style="padding:18px">Nothing written yet. Age up and live a little.</div>';
    let lastAge = null;
    for (const e of list) {
      if (e.a !== lastAge) (html += `<div class="sec">Age ${e.a}${e.y ? " · " + e.y : ""}</div>`), (lastAge = e.a);
      html += `<div class="row" style="height:auto;min-height:48px;padding:8px 12px;cursor:default"><img src="emoji/${KIND_ICON[e.k] || KIND_ICON.life}.png" style="object-fit:contain"><div class="t"><span style="font-size:14px;line-height:1.35;white-space:normal">${esc(e.t)}</span></div></div>`;
    }
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
    sList.querySelectorAll("[data-lwk]").forEach((b) => (b.onclick = () => ((jFilter = b.dataset.lwk), openJournal())));
    const fam = sList.querySelector("[data-lwfam]");
    fam && (fam.onclick = () => window.FL_LW.openFamous && window.FL_LW.openFamous());
  }
  let hooked = false;
  function hookMenu() {
    if (hooked || typeof openMainMenu !== "function") return;
    hooked = true;
    const orig = openMainMenu;
    openMainMenu = function () {
      const r = orig.apply(this, arguments);
      try {
        const n = ok() ? data().j.length : 0;
        window.MOD_SWITCH && MOD_SWITCH.menuRow("lwJournalRow", 6, "Life Journal", n ? `${n} moments recorded` : "Your story and your family's story", openJournal);
      } catch (e) {
        console.warn("[living-world] menu", e);
      }
      return r;
    };
  }

  function boot() {
    const btn = document.getElementById("ageBtn");
    if (!btn || typeof state === "undefined" || !window.MOD_SWITCH || typeof openMainMenu !== "function" || typeof sList === "undefined") return setTimeout(boot, 200);
    hookMenu();
    watchLog();
    btn.addEventListener("click", () => setTimeout(tick, 450));
  }

  window.FL_LW = {
    rand, chance, pick, clamp, cap, esc, pro, gOf, ageOf, TRAITS, LIKES, JOBS,
    people, life, baseJob, jobText, ref, refYou, remember, recall, journal, data, on, tick,
    rel, stat, pay, gain, usd: usdTxt, card, say: sayLog, ok, openJournal, KIND_ICON,
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  console.log("[living-world] core loaded");
})();
