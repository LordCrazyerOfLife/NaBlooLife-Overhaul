/* [mod] Soccer Striker Scavenger Hunt for NaBlooLife (striker-hunt.js) — based on BitLife's
 * live event of Jul 2, 2026 (World Cup 2026 badge hunt).
 *
 *  - 11 exclusive badges hidden across everyday life choices, each with its in-game hint:
 *    Football Captain, Messi, Charity, Posh, Centerfold, Pumping Iron, Barcelona,
 *    Football Influencer, Poker, Ronaldo and High Ball.
 *  - The hunt is checked every year you age up (and whenever you open the screen). A badge
 *    unlocks the first time your life meets its condition.
 *  - Badges are account-wide (localStorage "fl-striker-hunt") and also copied into
 *    state.strikerHunt so they travel with the save. Saving/loading between browsers keeps both.
 *  - Collect all 11 to earn the exclusive cosmetic reward: the Golden Striker frame (golden
 *    ring on the profile) and the trophy row icon.
 *
 * Entry: badges are tracked on age up; no menu row.
 * API: window.FL_STRIKER = { open, state, tick, check, BADGES, reset, foundCount }.
 */
(() => {
  "use strict";
  if (window.FL_STRIKER) return;

  // ------------------------------------------------------------------ helpers
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => { try { typeof play === "function" && play(n); } catch {} };
  const warn = (w, e) => { try { console.warn("[striker-hunt] " + w, e); } catch {} };
  const note = (t, m, cb) => { try { typeof notice === "function" && notice(t, m, cb || null, true); } catch (e) { warn("notice", e); } };
  const yearNow = () => Math.round((Number(state.birthYear) || 2000) + (Number(state.age) || 0));
  const ico = (hex) => `<img src="emoji/${hex}.png" alt="" style="object-fit:contain">`;
  const sec = (t) => `<div class="sec">${esc(t)}</div>`;
  const S = () => (typeof state !== "undefined" && state ? state : null);

  // ------------------------------------------------------------------ badges
  // Each badge: id, name, hint (official in-game hint), how (plain answer, shown after unlock), hex (emoji)
  const BADGES = [
    {
      id: "captain", name: "Football Captain Badge", hint: "Everyone's gotta start somewhere, captain", hex: "26bd",
      how: "Become captain of your football club, or stay on your school's Soccer Team for a year.",
      check: (s) =>
        !!(s.futbol && s.futbol.captain) ||
        !!(s.school && s.school.club && s.school.club.id === "soccer" && (Number(s.school.club.years) || 0) >= 1),
    },
    {
      id: "messi", name: "Messi Badge", hint: "Mirror Messi's origin story", hex: "1f3c5",
      how: "Be born in Argentina (and then you can emigrate to Spain for the next one).",
      check: (s) =>
        s.country === "ar" ||
        !!(s.immigration && (s.immigration.from === "ar" || s.immigration.to === "ar")),
    },
    {
      id: "charity", name: "Charity Badge", hint: "Give like Cristiano", hex: "2764-fe0f",
      how: "Donate to charity: Luxury > Charity, or name a charity as the heir in your Will.",
      check: (s) =>
        !!(s.lux && Number(s.lux.given) > 0) ||
        !!(s.willPlan && (s.willPlan.mode === "charity" || ["charity", "animal", "university", "church"].includes(s.willPlan.key))),
    },
    {
      id: "posh", name: "Posh Badge", hint: "Bag it like Beckham", hex: "1f457",
      how: "Marry a celebrity (celebrity dating app or a famous match).",
      check: (s) =>
        !!(s.spouse && !s.spouse.dead && (s.spouse.celeb || s.spouse.celebDate || /^Famous /.test(String(s.spouse.job || "")))),
    },
    {
      id: "centerfold", name: "Centerfold Badge", hint: "Sports Illustrated, anyone?", hex: "1f4f8",
      how: "Pose for a magazine cover in the Modeling career, or win the Sports Illustrated Award.",
      check: (s) => {
        const m = s.creative && s.creative.model;
        if (!m) return false;
        return (Number(m.covers) || 0) >= 1 || (Array.isArray(m.awards) && m.awards.some((a) => a && a.id === "si"));
      },
    },
    {
      id: "iron", name: "Pumping Iron Badge", hint: "Pump, brah", hex: "1f4aa",
      how: "Work out at the gym: Activities > Mind & Body > Gym.",
      check: (s) => !!(s.mb && ((s.mb.did && s.mb.did.gym != null) || s.mb.gym)),
    },
    {
      id: "barcelona", name: "Barcelona Badge", hint: "Barcelona calls", hex: "1f3c6",
      how: "Emigrate to Spain, or sign for FC Barcelona in your football career.",
      check: (s) =>
        !!(s.immigration && s.immigration.to === "es") ||
        !!(s.futbol && s.futbol.club && /barcelona/i.test(String(s.futbol.club.name || s.futbol.club.id || ""))),
    },
    {
      id: "influencer", name: "Football Influencer Badge", hint: "This post was sponsored by Adidas", hex: "1f4f1",
      how: "Promote a product on one of your social media accounts, or sign a brand deal.",
      check: (s) => {
        const acc = s.social && typeof s.social === "object" ? Object.values(s.social) : [];
        if (acc.some((a) => a && a.promoteAge != null)) return true;
        const ls = s.luxSocial;
        return !!(ls && Array.isArray(ls.contracts) && ls.contracts.length > 0);
      },
    },
    {
      id: "poker", name: "Poker Badge", hint: "The best Poker face is furry", hex: "1f43e",
      how: "Adopt a Golden Retriever and name it Poker (Pets > rename your pet).",
      check: (s) =>
        Array.isArray(s.pets) && s.pets.some((p) => p && /golden retriever/i.test(String(p.breed || "")) && /^poker$/i.test(String(p.name || ""))),
    },
    {
      id: "ronaldo", name: "Ronaldo Badge", hint: "Have your very own Cristiano", hex: "1f64f",
      how: "Have a child named Cristiano.",
      check: (s) =>
        Array.isArray(s.family) && s.family.some((k) => k && k.kind === "child" && /^cristiano$/i.test(String(k.first || "").trim())),
    },
    {
      id: "highball", name: "High Ball Badge", hint: "Soar like Messi & Ronaldo", hex: "2708-fe0f",
      how: "Own a Gulfstream jet: buy the Sovereign G650 Jet from the aircraft dealers (Assets > Garage > Hangar).",
      check: (s) =>
        Array.isArray(s.eliteVehicles) &&
        s.eliteVehicles.some((v) => v && v.kind === "planes" && /gulfstream|g650/i.test(String(v.name || "") + " " + String(v.id || ""))),
    },
  ];
  const BADGE = (id) => BADGES.find((b) => b.id === id) || null;
  const foundCount = (d) => BADGES.filter((b) => d && d.found && d.found[b.id] != null).length;

  // ------------------------------------------------------------------ store (account-wide + save copy)
  const KEY = "fl-striker-hunt";
  const blank = () => ({ v: 1, found: {}, reward: false });
  const clean = (p) => ({
    v: 1,
    found: p && p.found && typeof p.found === "object" ? p.found : {},
    reward: !!(p && p.reward),
  });
  function read() {
    let d = blank();
    try {
      const raw = typeof localStorage !== "undefined" && localStorage.getItem(KEY);
      if (raw) d = clean(JSON.parse(raw));
    } catch (e) {
      warn("read", e);
    }
    // merge the badges stored in the current save, if any
    try {
      const s = S();
      if (s && s.strikerHunt && typeof s.strikerHunt === "object") {
        const p = clean(s.strikerHunt);
        for (const k of Object.keys(p.found)) if (d.found[k] == null) d.found[k] = p.found[k];
        if (p.reward) d.reward = true;
      }
    } catch (e) {
      warn("merge", e);
    }
    return d;
  }
  function write(d) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) {
      warn("write", e);
    }
    try {
      const s = S();
      if (s && s.strikerHunt !== d) s.strikerHunt = d;
    } catch (e) {
      warn("mirror", e);
    }
  }

  // ------------------------------------------------------------------ cosmetic reward (Golden Striker)
  let cssDone = false;
  function injectCss() {
    if (cssDone) return;
    cssDone = true;
    try {
      if (document.getElementById("shChampionCss")) return;
      const st = document.createElement("style");
      st.id = "shChampionCss";
      st.textContent =
        ".phone > .profile.sh-champion{box-shadow:0 0 0 2px #f5c542,0 0 18px rgba(245,197,66,.75)}" +
        ".phone > .profile.sh-champion .pname::after{content:' ★';color:#f5c542}";
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {
      warn("css", e);
    }
  }
  function applyCosmetic(on) {
    try {
      if (on) injectCss();
      const p = document.querySelector ? document.querySelector(".phone > .profile") : null;
      if (p && p.classList) {
        if (on) p.classList.add("sh-champion");
        else p.classList.remove("sh-champion");
      }
    } catch (e) {
      warn("cosmetic", e);
    }
  }

  // ------------------------------------------------------------------ checking
  // Checks every badge against the current life, unlocks new ones, saves and returns the newly unlocked list.
  function check(opts) {
    const s = S();
    if (!s || s.dead) return [];
    const d = read();
    const now = [];
    for (const b of BADGES) {
      if (d.found[b.id] != null) continue;
      let ok = false;
      try {
        ok = !!b.check(s);
      } catch (e) {
        warn("check " + b.id, e);
      }
      if (ok) {
        d.found[b.id] = yearNow();
        now.push(b);
      }
    }
    let unlocked = false;
    if (now.length) {
      write(d);
      note(
        now.length === 1 ? "Badge unlocked!" : `${now.length} badges unlocked!`,
        now.map((b) => `<b>${esc(b.name)}</b> — ${esc(b.how)}`).join("<br>"),
      );
    }
    if (!d.reward && foundCount(d) === BADGES.length) {
      d.reward = true;
      write(d);
      unlocked = true;
      applyCosmetic(true);
      note(
        "Scavenger Hunt complete!",
        `All 11 Soccer Striker badges are yours. Exclusive reward unlocked: the <b>Golden Striker</b> profile frame.${opts && opts.silent ? "" : ""}`,
      );
    }
    if (d.reward) applyCosmetic(true);
    return now;
  }
  let lastTickAge = null;
  function tick(opts) {
    const s = S();
    if (!s || s.dead) return { newBadges: [] };
    // avoid checking twice for the same age in the same life (age up fires once per year)
    const key = `${s.birthYear}|${s.first}|${s.last}|${s.age}`;
    if (!opts && lastTickAge === key) return { newBadges: [] };
    lastTickAge = key;
    return { newBadges: check() };
  }

  // ------------------------------------------------------------------ screens
  const openScreen = (title, back) => {
    if (typeof screen === "undefined" || typeof sList === "undefined" || !screen || !sList) return false;
    if (typeof sTitle !== "undefined" && sTitle) sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined" && sBack) {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
      sBack.onclick = back;
    }
    if (screen.classList) screen.classList.add("open");
    if (sList) sList.scrollTop = 0;
    return true;
  };
  const row = (id, iconHtml, title, sub, dis) => `<div class="row${dis ? " dis" : ""}" data-sh="${esc(id)}">${iconHtml}<div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${dis ? "" : chev()}</div>`;
  const plainRow = (title, sub, iconHtml) => `<div class="row">${iconHtml || ""}<div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>`;
  const wire = (map) => {
    if (typeof sList === "undefined" || !sList || !sList.querySelectorAll) return;
    sList.querySelectorAll("[data-sh]").forEach((el) => {
      if (el.classList && el.classList.contains("dis")) return;
      el.onclick = () => {
        snd("choice");
        const key = el.dataset ? el.dataset.sh : el.getAttribute("data-sh");
        const f = map[key];
        if (f) f(key);
      };
    });
  };
  const backMain = () => {
    if (typeof openMainMenu === "function") { try { openMainMenu(); return; } catch {} }
    if (typeof screen !== "undefined" && screen && screen.classList) screen.classList.remove("open");
  };

  function openHunt() {
    if (typeof state === "undefined" || !state) return;
    try { tick({ force: true }); } catch (e) { warn("open tick", e); }
    if (!openScreen("LIVE EVENTS", backMain)) return;
    snd("choice");
    const d = read();
    const n = foundCount(d);
    let h = plainRow(
      "Soccer Striker Scavenger Hunt",
      "World Cup 2026 · Live Now — July 2 to July 19 · collect all 11 badges",
      ico("26bd"),
    );
    h += plainRow(`${n}/${BADGES.length} badges`, d.reward ? "Exclusive reward unlocked: the Golden Striker profile frame" : "Collect all 11 badges to earn an exclusive in-game cosmetic reward.", ico(d.reward ? "1f3c6" : "1f3c5"));
    h += sec("The Badges");
    for (const b of BADGES) {
      const got = d.found[b.id];
      const unlocked = got != null;
      h += row(
        "b:" + b.id,
        ico(b.hex),
        b.name,
        unlocked ? `Unlocked in ${got} · ${b.how}` : `${b.hint}`,
        false,
      );
    }
    h += sec("Reward");
    h += plainRow(
      d.reward ? "Golden Striker frame unlocked" : "Exclusive cosmetic reward",
      d.reward ? "A golden ring on your profile and the trophy on Live Events. Your badges stay with your account." : "Finish all 11 before the final whistle.",
      ico(d.reward ? "1f3c6" : "1f451"),
    );
    sList.innerHTML = h;
    const map = {};
    for (const b of BADGES) map["b:" + b.id] = () => openBadge(b.id);
    wire(map);
  }

  function openBadge(id) {
    const b = BADGE(id);
    if (!b) return openHunt();
    const d = read();
    const got = d.found[b.id];
    const unlocked = got != null;
    const go = () => { try { openHunt(); } catch (e) { warn("return", e); } };
    try {
      if (typeof jCard === "function") {
        jCard({
          tag: "Live Events",
          iconSrc: `emoji/${b.hex}.png`,
          title: b.name,
          lead: unlocked
            ? `You unlocked this badge in ${got}.<br><br><b>Hint:</b> ${esc(b.hint)}<br><b>How:</b> ${esc(b.how)}`
            : `Locked.<br><br><b>Hint:</b> ${esc(b.hint)}<br><br>Live the life that earns it. Your progress is checked when you age up.`,
          rows: [
            ["Status", unlocked ? "Unlocked" : "Locked"],
            ["Hint", b.hint],
          ],
          choices: [["OK", go]],
        });
      } else {
        note(unlocked ? b.name : "Locked", unlocked ? b.how : b.hint, go);
      }
    } catch (e) {
      warn("badge card", e);
      go();
    }
  }

  // ------------------------------------------------------------------ hooks
  let hooked = false;
  function hookMenu() {
    if (hooked || typeof openMainMenu !== "function") return;
    hooked = true;
    const orig = openMainMenu;
    openMainMenu = function () {
      const out = orig.apply(this, arguments);
      try {
        const d = read();
        const n = foundCount(d);
        applyCosmetic(!!d.reward);
      } catch (e) {
        warn("menu", e);
      }
      return out;
    };
  }
  function boot() {
    if (
      typeof state === "undefined" ||
      typeof jCard !== "function" ||
      typeof notice !== "function" ||
      typeof sList === "undefined" ||
      typeof openMainMenu !== "function" ||
      typeof MOD_SWITCH === "undefined"
    )
      return setTimeout(boot, 200);
    hookMenu();
    const ageBtn = document.getElementById("ageBtn");
    if (ageBtn && !ageBtn.__strikerHook) {
      ageBtn.__strikerHook = true;
      ageBtn.addEventListener("click", () =>
        setTimeout(() => {
          try { tick(); } catch (e) { warn("tick", e); }
        }, 700),
      );
    }
    try {
      const d = read();
      if (d.reward) applyCosmetic(true);
    } catch (e) {
      warn("boot cosmetic", e);
    }
    console.log("[striker-hunt] loaded · " + BADGES.length + " badges · found " + foundCount(read()));
  }

  window.FL_STRIKER = {
    open: openHunt,
    state: read,
    tick,
    check,
    reset: () => {
      const d = blank();
      write(d);
      applyCosmetic(false);
      lastTickAge = null;
      return d;
    },
    foundCount: () => foundCount(read()),
    BADGES,
  };
  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
