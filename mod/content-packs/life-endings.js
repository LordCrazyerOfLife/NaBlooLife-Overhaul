/* [mod] Life Endings for NaBlooLife (life-endings.js).
 * Adds a Life Endings gallery to Activities, with endings earned from family,
 * wealth, fame, career, crime, royalty and other systems. Stored in
 * state.endingsUnlocked. Debug: window.FL_ENDINGS.open(), .compute()
 */
(() => {
  "use strict";
  if (window.FL_ENDINGS) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const LIST = [
    ["Family Legacy", "Have a spouse, children and a loving home.", (s) => (s.spouse && !s.spouse.dead) && ((s.babies || []).length > 0 || (s.children || []).length > 0)],
    ["Millionaire", "Reach a bank balance of at least $1,000,000.", (s) => (s.money || 0) >= 1e6],
    ["Famous Star", "Reach 70 fame.", (s) => (s.fame || 0) >= 70],
    ["Career Legend", "Work in a career until high rank or old age.", (s) => !!s.job && s.age >= 55],
    ["Crime Lord", "Build a long criminal record and prison history.", (s) => (s.prisonYears || 0) >= 5 || (s.felony && (s.infamy || 0) > 50)],
    ["Royal Blood", "Hold a royal title.", (s) => !!(s.royalty && s.royalty.title && s.royalty.title !== "commoner")],
    ["Spy", "Serve in the intelligence agency.", (s) => !!(s.spy && s.spy.active)],
    ["Survivor", "Reach age 90.", (s) => s.age >= 90],
    ["Self-Made", "Earn over $100,000 without inheritance.", (s) => (s.money || 0) >= 1e5],
    ["Scholar", "Finish university or a professional degree.", (s) => !!(s.edu && (s.edu.degree || s.edu.uni || s.edu.graduated))],
  ];
  const S = () => {
    if (typeof state === "undefined") return {};
    return (state.endingsUnlocked ||= {});
  };
  function compute() {
    const s = state || {};
    const u = S();
    const out = [];
    LIST.forEach(([name, desc, fn]) => {
      let ok = false;
      try { ok = !!fn(s); } catch {}
      if (ok) u[name] = 1;
      out.push({ name, desc, unlocked: !!u[name] });
    });
    return out;
  }
  function open() {
    if (typeof sList === "undefined" || !sList) return;
    const list = compute();
    if (typeof sTitle !== "undefined") sTitle.textContent = "LIFE ENDINGS";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") { sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹"; sBack.onclick = () => { try { openActivities(); } catch {} }; }
    sList.innerHTML =
      `<div class="sec">Current life: ${esc((state && state.deathCause) ? "Ended — " + state.deathCause : "Living")} · ${list.filter((x) => x.unlocked).length}/${list.length} unlocked</div>` +
      list.map((x) => `<div class="row${x.unlocked ? "" : " dis"}"><img src="emoji/${x.unlocked ? "1f3c6" : "1f512"}.png"><div class="t"><b>${esc(x.name)}</b><span>${esc(x.desc)}${x.unlocked ? " · Unlocked" : " · Locked"}</span></div></div>`).join("");
    sList.scrollTop = 0;
  }
  function injectRow() {
    if (typeof sList === "undefined" || !sList || typeof state === "undefined") return;
    if (document.getElementById("flEndRow")) return;
    if (!/ACTIVIT/i.test((typeof sTitle !== "undefined" && sTitle.textContent) || "")) return;
    const html = `<div class="row" id="flEndRow"><img src="emoji/1f3c6.png"><div class="t"><b>Life Endings</b><span>See endings and achievements for this life</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    const sec = sList.querySelector(".sec");
    if (sec) sec.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", html);
    const row = document.getElementById("flEndRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} open(); };
  }
  function boot() {
    if (typeof openActivities !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    if (!openActivities.__flEnd) {
      const orig = openActivities;
      const wrapped = function () { const r = orig.apply(this, arguments); try { injectRow(); } catch (e) { console.warn("[life-endings]", e); } return r; };
      wrapped.__flEnd = true;
      openActivities = wrapped;
    }
  }
  boot();
  window.FL_ENDINGS = { open, compute, list: LIST };
})();
