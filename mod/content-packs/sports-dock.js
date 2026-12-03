/* [mod] Sports careers in Occupation (sports-dock.js).
 * Shows your active sports career (NFL, NBA, Track & Field, Footballer) under "Special Career" in Occupation, even while you are
 * still in high school or college and have no job yet. Tap the row to open the career hub.
 * It wraps openOccupation by itself; it does not edit any game file. Safe to turn off: the careers still work from Special Careers.
 */
(() => {
  "use strict";
  if (window.FL_SPORTS_DOCK) return;
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const SPORTS = [
    {
      id: "nfl", icon: "sports/nfl/leagues/nfl.png", name: "NFL Career",
      on: () => !!(state.nfl && state.nfl.active && !state.nfl.retired) && !!window.FL_NFL,
      sub: () => { try { return window.FL_NFL.status(); } catch (e) { return "Football"; } },
      open: () => window.FL_NFL.open(),
    },
    {
      id: "nba", icon: "bball/ball.png", name: "NBA Career",
      on: () => !!(state.nba && state.nba.active && !state.nba.retired) && !!window.FL_NBA,
      sub: () => {
        try {
          const n = window.FL_NBA.state(), A = window.FL_NBA.api, t = n.team ? A.TEAM(n.team) : null;
          return `${n.stage === "pro" && t ? t.name : n.stage === "college" ? n.school || "College" : "High school"} · ${A.POS[n.pos].n}`;
        } catch (e) { return "Basketball"; }
      },
      open: () => window.FL_NBA.open(),
    },
    {
      id: "track", icon: "emoji/1f3c3.png", name: "Track & Field",
      on: () => !!(state.track && state.track.active && !state.track.retired) && !!window.FL_TRACK,
      sub: () => { try { return window.FL_TRACK.status(); } catch (e) { return "Athlete"; } },
      open: () => window.FL_TRACK.open(),
    },
    {
      id: "futbol", icon: "emoji/26bd.png", name: "Footballer",
      on: () => !!(state.futbol && state.futbol.active && !state.futbol.retired) && !!window.FL_FUTBOL,
      sub: () => { const f = state.futbol; return f && f.club && f.club.name ? f.club.name : "Pro footballer"; },
      open: () => window.FL_FUTBOL.open(),
    },
  ];
  const active = () => SPORTS.filter((d) => { try { return d.on(); } catch (e) { return false; } });
  const rowsHtml = (list) => list.map((d) => `<div class="row" id="flsport_${d.id}"><img src="${d.icon}" alt="" style="object-fit:contain"><div class="t"><b>${esc(d.name)}</b><span>${esc(d.sub())}</span></div>${chev()}</div>`).join("");
  function bind(list) {
    list.forEach((d) => {
      const el = document.getElementById("flsport_" + d.id);
      if (el) el.onclick = () => { try { typeof play === "function" && play("choice"); } catch (e) {} d.open(); };
    });
  }
  function boot() {
    if (typeof state === "undefined" || typeof openOccupation !== "function" || typeof sList === "undefined") return setTimeout(boot, 120);
    if (openOccupation.__flSports) return;
    const orig = openOccupation;
    const wrapped = function () {
      const r = orig.apply(this, arguments);
      try {
        const list = active();
        if (list.length && !document.getElementById("flsport_" + list[0].id)) {
          // join the "Special Career" section if the game already drew one (gang / director), otherwise start it
          const last = document.getElementById("fldock_dir") || document.getElementById("fldock_gang");
          if (last) last.insertAdjacentHTML("afterend", rowsHtml(list));
          else sList.insertAdjacentHTML("afterbegin", `<div class="sec">Special Career</div>` + rowsHtml(list));
          bind(list);
        }
      } catch (e) { console.warn("[sports-dock]", e); }
      return r;
    };
    wrapped.__flSports = true;
    openOccupation = wrapped;
  }
  window.FL_SPORTS_DOCK = { active, rowsHtml };
  boot();
})();
