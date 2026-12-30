/* [mod] Weapon Attachments for NaBlooLife.
 * Workbench in Activities: opens a weapon, shows only compatible attachments
 * for each anchor (mag, frontgrip, backgrip, switch, stock, optic) and draws the assembled gun using
 * unsorted/weapon-attachments.js + weapons-data.js (same anchors as weapons.json).
 * Does not modify arms.js. API: window.FL_WEAPON_ATTACH_GAME.open()
 */
(() => {
  "use strict";
  if (window.FL_WEAPON_ATTACH_GAME) return;
  const TITLE = "Weapon Attachments";
  const ICON = "emoji/1f527.png";
  let loading = false;

  function ensure(cb) {
    const done = () => {
      if (window.FL_WEAPON_ATTACH && window.WEAPONS_DATA) return cb();
      setTimeout(done, 60);
    };
    if (!document.querySelector('script[data-wa="renderer"]')) {
      const a = document.createElement("script");
      a.src = "weapon-attachments.js?v=5";
      a.dataset.wa = "renderer";
      document.head.append(a);
    }
    if (!document.querySelector('script[data-wa="data"]')) {
      const b = document.createElement("script");
      b.src = "../weapons-data.js?v=5";
      b.dataset.wa = "data";
      document.head.append(b);
    }
    done();
  }

  function open() {
    if (loading) return;
    loading = true;
    ensure(() => {
      loading = false;
      show();
    });
  }

  function show() {
    if (document.getElementById("waGame")) return;
    const data = window.WEAPONS_DATA;
    const R = window.FL_WEAPON_ATTACH;
    const KINDS = ["mag", "frontgrip", "backgrip", "switch", "stock", "optic"];
    const ov = document.createElement("div");
    ov.id = "waGame";
    ov.style.cssText = "position:fixed;inset:0;z-index:99999;background:#14151aee;color:#e8e9ee;display:flex;flex-direction:column;font:14px system-ui,Segoe UI,Arial,sans-serif";
    const fams = Array.from(new Set(Object.values(data.weapons).map((w) => w.family))).sort();
    const opts = fams.map((f) => `<optgroup label="${(data.families[f] && data.families[f].label) || f}">` +
      Object.keys(data.weapons).filter((id) => data.weapons[id].family === f).sort()
        .map((id) => `<option value="${id}">${data.weapons[id].name} (${id})</option>`).join("") + "</optgroup>").join("");
    ov.innerHTML =
      `<div style="display:flex;gap:10px;align-items:center;padding:10px 14px;border-bottom:1px solid #33363f;flex-wrap:wrap">
        <b style="font-size:16px">Weapon Attachments</b>
        <select id="waSel" style="background:#242731;color:#e8e9ee;border:1px solid #33363f;border-radius:8px;padding:6px 8px">${opts}</select>
        <span id="waInfo" style="color:#9aa0ad;font-size:12px"></span>
        <button id="waClose" style="margin-left:auto;background:#242731;color:#e8e9ee;border:1px solid #33363f;border-radius:8px;padding:6px 12px;cursor:pointer">Close</button>
      </div>
      <div style="flex:1;overflow:auto;padding:14px;display:flex;gap:18px;flex-wrap:wrap;justify-content:center;align-items:flex-start">
        <div id="waStage" style="background:#2b2d34;border-radius:12px;padding:12px;display:flex;justify-content:center;align-items:center;min-width:320px;min-height:220px"><canvas id="waCanvas" style="max-width:100%;height:auto"></canvas></div>
        <div id="waCtrls" style="min-width:260px;display:flex;flex-direction:column;gap:10px"></div>
      </div>`;
    document.body.append(ov);
    ov.querySelector("#waClose").onclick = () => ov.remove();
    const sel = ov.querySelector("#waSel");
    const canvas = ov.querySelector("#waCanvas");
    const ctrls = ov.querySelector("#waCtrls");
    const info = ov.querySelector("#waInfo");
    let wid = sel.value;
    const chosen = {};
    function attMap() {
      let m = chosen[wid];
      if (!m) {
        m = chosen[wid] = {};
        const def = R.defaults(wid, data);
        for (const kind of KINDS) {
          const comp = R.compatible(data, wid, kind);
          if (!comp.length) continue;
          if (def[kind] && comp.includes(def[kind])) m[kind] = def[kind];
          else if (kind === "mag" || kind === "optic") m[kind] = comp[0];
        }
      }
      return m;
    }
    async function redraw() {
      const w = data.weapons[wid];
      info.textContent = `${w.family} · ${w.accepts ? Object.entries(w.accepts).filter(([, v]) => v.length).map(([k, v]) => k + ": " + v.join("/")).join(" · ") : ""}`;
      const m = attMap();
      await R.draw(canvas, data, wid, m, { base: "", bg: "#30333b" });
      ctrls.innerHTML = "";
      for (const kind of KINDS) {
        const comp = R.compatible(data, wid, kind);
        if (!comp.length) continue;
        const lab = document.createElement("label");
        lab.textContent = kind.toUpperCase();
        const s = document.createElement("select");
        s.style.cssText = "background:#242731;color:#e8e9ee;border:1px solid #33363f;border-radius:8px;padding:6px 8px;width:100%;margin-top:4px";
        const none = document.createElement("option");
        none.value = ""; none.textContent = "(none)";
        s.append(none);
        for (const id of comp) {
          const o = document.createElement("option");
          o.value = id; o.textContent = data.attachments[id].name || id;
          s.append(o);
        }
        s.value = m[kind] || "";
        s.onchange = () => {
          if (s.value) m[kind] = s.value; else delete m[kind];
          redraw();
        };
        lab.append(s); ctrls.append(lab);
      }
      const note = document.createElement("div");
      note.style.cssText = "color:#9aa0ad;font-size:12px";
      note.textContent = "Only compatible attachments are listed for each anchor.";
      ctrls.append(note);
    }
    sel.onchange = () => { wid = sel.value; redraw(); };
    redraw();
  }

  function injectRow() {
    if (typeof sList === "undefined" || !sList || document.getElementById("waRow")) return;
    if (!/ACTIVIT/i.test((typeof sTitle !== "undefined" && sTitle.textContent) || "")) return;
    const html = `<div class="row" id="waRow"><img src="${ICON}"><div class="t"><b>${TITLE}</b><span>Place magazines and optics on weapons with compatible anchors</span></div><span style="opacity:.6">›</span></div>`;
    const sec = sList.querySelector(".sec");
    if (sec) sec.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", html);
    const row = document.getElementById("waRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} open(); };
  }

  function boot() {
    if (typeof openActivities !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    if (!openActivities.__waFam) {
      const orig = openActivities;
      const wrapped = function () { const r = orig.apply(this, arguments); try { injectRow(); } catch (e) { console.warn("[weapon-attachments]", e); } return r; };
      wrapped.__waFam = true;
      openActivities = wrapped;
    }
    window.FL_WEAPON_ATTACH_GAME = { open };
  }
  boot();
})();
