/* QoL guard (qol-guard.js). Loaded right after boot-guard.js (before the core), plus a late part that waits for the game.
 * Everything here is passive or wraps without changing behavior. FL_QOL.report() prints the findings (also in the console).
 *  1. Age-up profiler: every click listener on #ageBtn is wrapped to time it and catch errors, so you can see which one is slow, throws, or
 *     which file added how many. FL_QOL.age() -> [{ src, calls, avgMs, maxMs, errors, last }].
 *  2. Stuck pack watch: packs poll with setTimeout(boot, 80) until their dependencies exist. After ~2 minutes a poll is dropped and logged
 *     (FL_QOL.stuck), instead of ticking forever.
 *  3. Orphan jobs: a career job flag (track, trackPost, nba, nfl) whose career is no longer active is removed, so the player is not left
 *     with a phantom job. FL_QOL.orphans lists what was removed.
 *  4. "What changed": stats, money, fame and followers are compared every few hundred ms. Changes are grouped by year with the closest log
 *     line as the reason; after Age up a small toast sums them up, tap it for the list. Off with localStorage fl_qol_changes = "0".
 *  5. Performance: renderStats() calls in the same frame collapse into one trailing call. Off with localStorage fl_qol_perf = "0".
 *  6. Reduced motion: if the device asks for less motion, CSS animations and transitions are shortened everywhere.
 *  7. Touch: rows get a comfortable minimum height on touch screens.
 *  8. Settings -> "Quality of life": switches for the toast, smoother stats, touch rows and "skip result screens", plus a Diagnostics
 *     panel that copies one report (FL_QOL.diagnostics()). Reasons for stat changes come from wrapping fx() (exact amounts) plus the
 *     nearest log line. FL_QOL.pref("skip") is read by track.js to skip result cards.
 */
(() => {
  "use strict";
  // [fix] Reduced Motion follows the game's own option; the OS setting alone must not reduce animations
  try {
    const origMM = window.matchMedia ? window.matchMedia.bind(window) : null;
    try { document.documentElement.classList.toggle("fl-motion-allow", localStorage.getItem("fl_ui_motion") !== "1"); } catch {}
    if (origMM) {
      window.matchMedia = function (q) {
        const res = origMM(q);
        if (!/prefers-reduced-motion\s*:\s*reduce/i.test(String(q))) return res;
        let on = false;
        try { on = localStorage.getItem("fl_ui_motion") === "1"; } catch {}
        if (on === res.matches) return res;
        return { matches: on, media: String(q), onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } };
      };
    }
  } catch {}
  if (window.FL_QOL) return;
  const LS = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const AGE = [], STUCK = [], ORPHANS = [], CHANGES = [];
  const srcOf = () => {
    try {
      const lines = String(new Error().stack || "").split("\n");
      for (const l of lines.slice(2)) { const m = l.match(/([\w.\-]+\.js)(?:\?[^:)]*)?:(\d+)/); if (m && !/qol-guard/.test(m[1])) return m[1] + ":" + m[2]; }
    } catch {}
    return "?";
  };

  // ---- 1. age-up profiler
  const origAdd = EventTarget.prototype.addEventListener, origRem = EventTarget.prototype.removeEventListener;
  const wrapped = new WeakMap();
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if (type === "click" && this && this.id === "ageBtn" && typeof fn === "function") {
      let w = wrapped.get(fn);
      if (!w) {
        const rec = { src: srcOf(), calls: 0, ms: 0, max: 0, errors: 0, last: "" };
        AGE.push(rec);
        w = function (...a) {
          const t = performance.now();
          try { return fn.apply(this, a); }
          catch (e) { rec.errors++; rec.last = String((e && e.message) || e); throw e; }
          finally { const d = performance.now() - t; rec.calls++; rec.ms += d; if (d > rec.max) rec.max = d; }
        };
        wrapped.set(fn, w);
      }
      return origAdd.call(this, type, w, opts);
    }
    return origAdd.call(this, type, fn, opts);
  };
  EventTarget.prototype.removeEventListener = function (type, fn, opts) {
    return origRem.call(this, type, (fn && wrapped.get(fn)) || fn, opts);
  };

  // ---- 2. stuck pack watch
  const origST = window.setTimeout, polls = new Map();
  window.setTimeout = function (fn, ms, ...rest) {
    if (typeof fn === "function" && fn.name === "boot" && ms >= 50 && ms <= 200) {
      const c = (polls.get(fn) || 0) + 1;
      polls.set(fn, c);
      if (c > 1500) {
        if (c === 1501) { STUCK.push({ src: srcOf(), waitedMs: c * ms }); try { console.warn("[qol] a pack is still waiting for the game and was dropped:", srcOf()); } catch {} }
        return 0;
      }
    }
    return origST.call(this, fn, ms, ...rest);
  };

  // ---- 6/7. CSS
  const css = `html.fl-motion-reduced *,html.fl-motion-reduced *::before,html.fl-motion-reduced *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
html.fl-anim-off *,html.fl-anim-off *::before,html.fl-anim-off *::after{animation:none!important;transition:none!important}
@media (pointer: coarse){html:not(.qol-notouch) .row{min-height:48px}}
#flQolToast{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);max-width:92vw;background:rgba(20,22,30,.94);color:#fff;border-radius:12px;padding:9px 14px;font:600 13px/1.35 system-ui,sans-serif;z-index:99998;box-shadow:0 6px 20px rgba(0,0,0,.4);cursor:pointer;opacity:0;transition:opacity .25s;pointer-events:none}
#flQolToast.on{opacity:1;pointer-events:auto}
#flQolPanel{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end}
#flQolPanel>div{background:#1b1e26;color:#fff;width:100%;max-height:70vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px;font:13px/1.45 system-ui,sans-serif}
#flQolPanel p{margin:6px 0;display:flex;justify-content:space-between;gap:10px}#flQolPanel p span{opacity:.65;font-size:12px}`;
  const addCss = () => { if (!document.head || document.getElementById("flQolCss")) return; const s = document.createElement("style"); s.id = "flQolCss"; s.textContent = css; document.head.appendChild(s); };
  addCss();

  // ---- 4. what changed
  const fmtDelta = (k, d) => {
    const sign = d > 0 ? "+" : "−", a = Math.abs(d);
    if (k === "Money") return sign + (typeof usd === "function" ? usd(a) : "$" + Math.round(a).toLocaleString("en-US"));
    return sign + (Math.abs(a) >= 1000 ? Math.round(a).toLocaleString("en-US") : Math.round(a * 10) / 10);
  };
  let lastSay = "", snap = null, yearStart = 0, toastEl = null, toastT = 0;
  let lastLine = "", lastLineAt = 0;
  const lineText = () => { if (lastLine) return lastLine; try { const p = document.querySelector("#log p:last-child"); return p ? p.textContent.slice(0, 90) : ""; } catch { return ""; } };
  const pendingFx = [];   // changes made by fx() that are still waiting for the log line that explains them
  function watchLog() {
    const log = document.getElementById("log");
    if (!log || typeof MutationObserver !== "function") return;
    new MutationObserver((muts) => {
      for (const m of muts) m.addedNodes.forEach((nd) => {
        if (!nd || nd.nodeType !== 1 || nd.tagName !== "P") return;
        lastLine = String(nd.textContent || "").slice(0, 90); lastLineAt = Date.now();
        while (pendingFx.length) { const c = pendingFx.shift(); if (Date.now() - c.t < 500) c.why = lastLine; }
      });
    }).observe(log, { childList: true, subtree: true });
  }
  const take = () => {
    if (typeof state === "undefined" || !state || typeof state !== "object") return null;
    const o = { Money: Number(state.money) || 0 };
    if (state.stats) for (const k of Object.keys(state.stats)) o[k] = Number(state.stats[k]) || 0;
    if (state.art && state.art.fameOn) o.Fame = Number(state.art.fame) || 0;
    if (state.social) { let n = 0; for (const k in state.social) n += Number(state.social[k] && state.social[k].subs) || 0; o.Followers = n; }
    return o;
  };
  function diff() {
    const cur = take();
    if (!cur) return;
    if (!snap) { snap = cur; return; }
    const why = lineText() || lastSay;
    for (const k of Object.keys(cur)) {
      if (!(k in snap)) continue;
      const d = cur[k] - snap[k];
      if (Math.abs(d) >= (k === "Money" ? 1 : k === "Followers" ? 1 : 0.5)) {
        CHANGES.push({ k, d, why, age: state.age, t: Date.now() });
        if (CHANGES.length > 400) CHANGES.shift();
      }
    }
    snap = cur;
  }
  function toast(html, onTap) {
    if (!document.body) return;
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.id = "flQolToast"; document.body.appendChild(toastEl); }
    toastEl.innerHTML = html;
    toastEl.onclick = () => { toastEl.classList.remove("on"); if (onTap) onTap(); };
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = origST.call(window, () => toastEl && toastEl.classList.remove("on"), 5200);
  }
  function panel(list) {
    const p = document.createElement("div");
    p.id = "flQolPanel";
    const rows = list.map((c) => `<p><b>${c.k} ${fmtDelta(c.k, c.d)}</b><span>${String(c.why || "").replace(/[<>&]/g, "").slice(0, 70)}</span></p>`).join("") || "<p>Nothing changed.</p>";
    p.innerHTML = `<div><b>What changed this year</b>${rows}<p style="justify-content:center;margin-top:12px"><button type="button" style="padding:9px 22px;border:0;border-radius:10px;background:#2a2f3b;color:#fff;font:700 13px system-ui">Close</button></p></div>`;
    p.onclick = (e) => { if (e.target === p || e.target.tagName === "BUTTON") p.remove(); };
    document.body.appendChild(p);
  }
  function summary() {
    if (LS("fl_qol_changes") === "0") return;
    const since = CHANGES.filter((c) => c.t >= yearStart);
    if (!since.length) return;
    const net = {};
    since.forEach((c) => (net[c.k] = (net[c.k] || 0) + c.d));
    const top = Object.keys(net).filter((k) => Math.abs(net[k]) >= (k === "Money" || k === "Followers" ? 1 : 1)).sort((a, b) => Math.abs(net[b]) / (b === "Money" ? 1e3 : 1) - Math.abs(net[a]) / (a === "Money" ? 1e3 : 1)).slice(0, 4);
    if (!top.length) return;
    toast(top.map((k) => `${k} ${fmtDelta(k, net[k])}`).join(" · ") + ` <span style="opacity:.6">· tap for why</span>`, () => panel(since.slice(-40).reverse()));
  }

  // fx({Stat: n}) is how most events change stats. Each call is recorded with its exact amounts; the reason is the log line written
  // just before it (if that line is fresh) or just after it (the next line within half a second).
  function hookFx() {
    if (typeof window.fx !== "function" || window.fx.__qol) return false;
    const f0 = window.fx;
    const wrap = function (e) {
      try { diff(); } catch {}
      const before = snap ? { ...snap } : null;
      const r = f0.apply(this, arguments);
      try {
        const after = take();
        if (before && after) {
          const fresh = Date.now() - lastLineAt < 400;
          for (const k of Object.keys(after)) {
            if (!(k in before)) continue;
            const d = after[k] - before[k];
            if (Math.abs(d) < (k === "Money" || k === "Followers" ? 1 : 0.5)) continue;
            const c = { k, d, why: fresh ? lastLine : "", age: state.age, t: Date.now(), fx: true };
            CHANGES.push(c); if (CHANGES.length > 400) CHANGES.shift();
            if (!fresh) pendingFx.push(c);
          }
          snap = after;
        }
      } catch {}
      return r;
    };
    wrap.__qol = true;
    window.fx = wrap;
    return true;
  }

  // ---- 3. orphan jobs
  function sweepJob() {
    if (typeof state === "undefined" || !state || !state.job) return;
    const j = state.job, t = state.track, on = (c) => !!(c && c.active && !c.retired);
    const bad = (j.track && !on(t) && "track") || (j.trackPost && !(t && t.post) && "trackPost") || (j.nba && !on(state.nba) && "nba") || (j.nfl && !on(state.nfl) && "nfl");
    if (!bad) return;
    ORPHANS.push({ flag: bad, job: j.t, age: state.age });
    state.job = null;
    try { typeof renderStats === "function" && renderStats(); } catch {}
  }

  // ---- 5. renderStats coalescing (installed once the game defines it)
  function hookRender() {
    if (typeof window.renderStats !== "function" || window.renderStats.__qol) return false;
    const rs = window.renderStats;
    let last = 0, pending = false;
    const wrap = function () {
      if (LS("fl_qol_perf") === "0") return rs.apply(this, arguments);
      const now = performance.now();
      if (now - last > 16) { last = now; return rs.apply(this, arguments); }
      if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; last = performance.now(); try { rs(); } catch (e) { console.warn("[qol] renderStats", e); } }); }
    };
    wrap.__qol = true;
    window.renderStats = wrap;
    return true;
  }

  // ---- settings rows (Settings screen, "Quality of life") and the diagnostics panel
  const PREF = { evcap: ["fl_qol_evcap2", "Fewer event cards", "3 to 5 cards per year; the rest goes to your life log", true], career: ["fl_career_life", "Deeper careers", "Boss, raises, reviews, stress, courses and job offers in every job", true], changes: ["fl_qol_changes", "What changed", "A small summary after Age up, tap it for the reasons", true], perf: ["fl_qol_perf", "Smoother stats", "Merge stat redraws that happen in the same frame", true], touch: ["fl_qol_touch", "Bigger touch rows", "Taller rows on touch screens", true], skip: ["fl_qol_skip", "Skip result screens", "Track and Field: go straight past result cards; the lines still go to your life log", false] };
  const prefOn = (k) => (PREF[k][3] ? LS(PREF[k][0]) !== "0" : LS(PREF[k][0]) === "1");
  const setPref = (k, on) => { try { localStorage.setItem(PREF[k][0], PREF[k][3] ? (on ? "1" : "0") : on ? "1" : "0"); } catch {} };
  function applyTouch() { try { document.documentElement.classList.toggle("qol-notouch", !prefOn("touch")); } catch {} }
  const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" stroke="#e2401f" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function settingsRows() {
    try {
      const anchor = document.getElementById("setModsAnchor");
      if (!anchor || anchor.dataset.qol) return;
      anchor.dataset.qol = "1";
      const rows = Object.keys(PREF).map((k) => `<div class="row set-row" data-qol="${k}"><img src="settings/bigtext.png" alt=""><div class="t"><b>${PREF[k][1]}</b><span>${PREF[k][2]}</span></div><div class="set-box${prefOn(k) ? " on" : ""}">${CHECK}</div></div>`).join("");
      anchor.insertAdjacentHTML("beforebegin", `<div class="sec">Quality of life</div>${rows}<div class="row set-row" data-qol="diag"><img src="settings/bigtext.png" alt=""><div class="t"><b>Diagnostics</b><span>Copy a report if something looks broken</span></div></div>`);
      const host = anchor.parentNode;
      host.querySelectorAll("[data-qol]").forEach((el) => {
        el.onclick = () => {
          const k = el.dataset.qol;
          if (k === "diag") return diagPanel();
          setPref(k, !prefOn(k));
          el.querySelector(".set-box").classList.toggle("on", prefOn(k));
          if (k === "touch") applyTouch();
        };
      });
    } catch (e) { try { console.warn("[qol] settings rows", e); } catch {} }
  }
  function diagText() {
    const parts = ["NaBlooLife diagnostics " + new Date().toISOString(), report()];
    try { parts.push("bad values blocked:\n" + (window.FL_NANGUARD ? FL_NANGUARD.report() : "n/a")); } catch {}
    try { parts.push("packs that did not load: " + JSON.stringify(window.FL_PACKFAIL || [])); } catch {}
    try { parts.push("boot errors: " + JSON.stringify((window.FL_BOOTGUARD && FL_BOOTGUARD.errors) || [])); } catch {}
    try { parts.push("age " + state.age + ", " + (state.country || "?") + ", era " + (state.era || "?")); } catch {}
    return parts.join("\n\n");
  }
  function diagPanel() {
    const txt = diagText();
    const p = document.createElement("div");
    p.id = "flQolPanel";
    const esc = (t) => String(t).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]);
    p.innerHTML = `<div><b>Diagnostics</b><pre style="white-space:pre-wrap;word-break:break-word;font:11px/1.4 monospace;background:#12141a;border-radius:8px;padding:8px;margin:8px 0;max-height:40vh;overflow:auto">${esc(txt)}</pre><p style="justify-content:center;gap:12px"><button type="button" data-a="copy" style="padding:9px 22px;border:0;border-radius:10px;background:#2e7d46;color:#fff;font:700 13px system-ui">Copy</button><button type="button" data-a="x" style="padding:9px 22px;border:0;border-radius:10px;background:#2a2f3b;color:#fff;font:700 13px system-ui">Close</button></p></div>`;
    p.onclick = (e) => {
      const a = e.target && e.target.dataset && e.target.dataset.a;
      if (e.target === p || a === "x") return p.remove();
      if (a === "copy") {
        const done = () => { e.target.textContent = "Copied"; };
        try { navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done)); } catch { fallbackCopy(txt, done); }
      }
    };
    document.body.appendChild(p);
  }
  function fallbackCopy(txt, done) {
    try { const t = document.createElement("textarea"); t.value = txt; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); done(); } catch {}
  }

  let hooked = false, tries = 0;
  function late() {
    addCss();
    if (!hooked) hooked = hookRender() || (typeof window.renderStats === "function" && window.renderStats.__qol);
    if (typeof window.fx === "function" && !window.fx.__qol) hookFx();
    sweepJob();
    settingsRows();
    diff();
    const ready = hooked && typeof window.fx === "function" && window.fx.__qol;
    if (++tries < 4000) origST.call(window, late, ready ? 1200 : 400);
  }
  const start = () => {
    applyTouch();
    watchLog();
    late();
    const btn = document.getElementById("ageBtn");
    if (btn) origAdd.call(btn, "click", () => { yearStart = Date.now(); setTimeout(summary, 1600); });
    else origST.call(window, start, 300);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  const report = () => {
    const slow = AGE.filter((r) => r.max > 80 || r.errors).map((r) => `${r.src}: avg ${(r.ms / Math.max(1, r.calls)).toFixed(1)}ms max ${r.max.toFixed(0)}ms errors ${r.errors}${r.last ? " (" + r.last + ")" : ""}`);
    return [`age listeners: ${AGE.length}`, slow.length ? "slow or failing:\n  " + slow.join("\n  ") : "none slow or failing", `stuck packs: ${STUCK.length}${STUCK.length ? " " + JSON.stringify(STUCK) : ""}`, `orphan jobs removed: ${ORPHANS.length}${ORPHANS.length ? " " + JSON.stringify(ORPHANS) : ""}`].join("\n");
  };
  window.FL_QOL = {
    age: () => AGE.map((r) => ({ src: r.src, calls: r.calls, avgMs: r.ms / Math.max(1, r.calls), maxMs: r.max, errors: r.errors, last: r.last })),
    stuck: STUCK, orphans: ORPHANS, changes: () => CHANGES.slice(), report, toast, sweepJob, diff, summary, _hookRender: hookRender, _hookFx: hookFx, diagnostics: diagText, pref: (k) => (PREF[k] ? prefOn(k) : null), _settingsRows: settingsRows,
  };
})();
