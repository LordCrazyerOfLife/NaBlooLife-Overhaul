// Console audit of every live/save flow (save, create, switch, delete, past lives, new life menu,
// settings hub: save/slots/rename/backup/export/import/delete/storage) plus the switch fixes:
//  - a failed save cancels the switch (saveLife() false must not continue)
//  - switching to grandparents, aunts/uncles, cousins, nieces/nephews, half/step siblings, stepparents
//  - the new life keeps the job and education of the person you switched to
const { boot, wait, allModIds } = require("./_audit_env");

let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const packsOff = () => {
  const e = {};
  for (const id of allModIds()) e[id] = false;
  e["settings-hub"] = true;
  return e;
};
const BASE_PICK = {
  g: "m", first: "Test", last: "Audit",
  look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 123, hairCut: 0, brow: 0, wantBeard: 0, xHair: null },
  genes: [], genesNone: true, country: "us", city: "New York", talent: null, birthYear: 1990, lookMods: [],
};
const pickOf = (first, last, g) => Object.assign({}, BASE_PICK, { first, last, g: g || "m" });

// ---- console capture (after boot: the jsdom virtual console keeps collecting WARN/JSDOMERR in g.logs)
function hook(g) {
  g.ev(`window.__cap = [];
    (() => {
      const c = window.console;
      const fmt = (x) => {
        try {
          if (x && x.stack) return String(x.stack).split("\\n").slice(0, 3).join(" | ");
          if (x && x.message) return String(x.message);
          if (typeof x === "string") return x;
          return JSON.stringify(x);
        } catch { return String(x); }
      };
      ["log", "warn", "error", "info", "debug"].forEach((k) => {
        const orig = c[k] ? c[k].bind(c) : null;
        c[k] = (...a) => { try { window.__cap.push({ k, m: a.map(fmt).join(" ").slice(0, 500) }); } catch {} };
      });
      const push = (k, m) => { try { window.__cap.push({ k, m: String(m).slice(0, 500) }); } catch {} };
      window.addEventListener("error", (e) => push("uncaught", (e && (e.message || (e.error && e.error.stack))) || e));
      window.addEventListener("unhandledrejection", (e) => push("unhandled", (e && e.reason && (e.reason.stack || e.reason.message || e.reason)) || "?"));
    })(); true`);
  g.logs.length = 0;
}
const drain = (g) => {
  const cap = g.ev("window.__cap.splice(0, window.__cap.length)") || [];
  const logs = g.logs.splice(0, g.logs.length);
  return [
    ...cap.filter((x) => !["log", "info", "debug"].includes(x.k)).map((x) => `[${x.k}] ${x.m}`),
    ...logs.filter((l) => !/bizempire\] catalog/.test(l)),
  ];
};
const fetchedWarnings = (g) => g.logs.filter((l) => /bizempire\] catalog/.test(l));
const notices = (g) =>
  g.ev(`JSON.stringify([...document.querySelectorAll(".notice-wrap .notice")].map((n) => ((n.querySelector("h4") || {}).textContent || "") + " :: " + ((n.querySelector("p") || {}).textContent || "")))`);
const clearNotices = async (g) => {
  for (let i = 0; i < 6; i++) {
    const had = g.ev(`(() => { const n = document.querySelector(".notice-wrap"); if (!n) return false; n.click(); return true; })()`);
    if (!had) break;
    await wait(220);
  }
};
const ios = (g) => g.ev(`(() => { const b = document.querySelector(".ios-wrap .ios-box"); return b ? b.textContent.replace(/\\s+/g, " ").trim().slice(0, 200) : ""; })()`);
const iosYes = (g) => g.ev(`(() => { const b = document.querySelector('.ios-wrap .ios-box button[data-y="1"]'); if (!b) return false; b.click(); return true; })()`);

const run = async (g, label, fn, waitMs = 500) => {
  drain(g);
  await clearNotices(g);
  let out, err = null;
  try {
    out = await fn();
  } catch (e) {
    err = String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ");
  }
  await wait(waitMs);
  const ns = notices(g);
  const msgs = drain(g);
  console.log(`\n== ${label}`);
  if (err) console.log("   THREW:", err);
  if (out !== undefined) console.log("   ->", typeof out === "string" ? out : JSON.stringify(out));
  if (ns !== "[]") console.log("   notice:", ns);
  msgs.forEach((m) => console.log("   !", m.slice(0, 260)));
  await clearNotices(g);
  return { out, err, msgs, ns };
};

const waitReady = async (g, ms = 20000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (g.ev("!!(window.FL_SAVES && window.FL_SETTINGS_HUB && typeof state !== 'undefined' && state.lifeId && livesIndex().length > 0)")) return true;
    await wait(150);
  }
  return false;
};

(async () => {
  // ================================================================ PART 1: console audit of live flows
  console.log("############ PART 1: console audit of the live/save flows ############");
  const g = await boot({ modsEnabled: packsOff(), quiet: false });
  const bootLogs = g.logs.splice(0, g.logs.length);
  const netWarn = fetchedWarnings(g);
  hook(g);
  const ready = await waitReady(g);
  console.log("ready:", ready, "| boot logs:", bootLogs.length ? bootLogs : "[]");
  const id1 = g.ev("state.lifeId");
  console.log("initial life:", id1, g.ev("state.first + ' ' + state.age"), "| phone class:", g.ev("document.querySelector('.phone').className"));

  await run(g, "1. Guardar (FL_SAVES.save)", async () => {
    const okSave = await g.ev("FL_SAVES.save()");
    return { ok: okSave, lives: g.ev("livesIndex().length"), err: g.ev("window.FL_SAVE_ERROR || null") };
  });

  await run(g, "2. Abrir menú principal (openMainMenu)", async () => {
    g.ev("openMainMenu(); true");
    await wait(700);
    return g.ev(`JSON.stringify({ title: sTitle.textContent, rows: [...sList.querySelectorAll("[data-mm]")].map((e) => e.dataset.mm) })`);
  }, 600);

  await run(g, "3. Menú My Lives / Past Lives", async () => {
    g.ev(`document.querySelector('[data-mm="lives"]').click(); true`);
    await wait(900);
    return g.ev(`JSON.stringify({ title: sTitle.textContent, open: screen.classList.contains("open"), newRow: !!sList.querySelector("[data-new]"), curRow: !!sList.querySelector("[data-cur]"), otherRows: sList.querySelectorAll("[data-life]").length })`);
  }, 700);

  await run(g, "4. Crear vida nueva en el mismo sitio (startLifeHere)", async () => {
    const before = g.ev("state.lifeId");
    const res = g.ev(`startLifeHere(${JSON.stringify(pickOf("Nueva", "Vida", "f"))})`);
    await wait(1200);
    return { res, before, after: g.ev("state.lifeId"), first: g.ev("state.first"), age: g.ev("state.age"), lives: g.ev("JSON.stringify(livesIndex().map((x) => x.first))"), err: g.ev("window.FL_SAVE_ERROR || null") };
  }, 900);

  await run(g, "5. Cambiar a la vida anterior (FL_SAVES.switchLife)", async () => {
    const r = String(g.ev(`FL_SAVES.switchLife(${JSON.stringify(id1)})`));
    await wait(1800);
    return { ret: r, lifeId: g.ev("state.lifeId"), first: g.ev("state.first"), same: g.ev("state.lifeId") === id1, lives: g.ev("livesIndex().length"), active: g.ev('localStorage.getItem("bitlifepp-active")'), err: g.ev("window.FL_SAVE_ERROR || null") };
  }, 800);

  await run(g, "6. switchLife a una vida que no existe", async () => {
    const before = g.ev("state.lifeId");
    g.ev(`FL_SAVES.switchLife("missing_audit_id")`);
    await wait(900);
    return { before, after: g.ev("state.lifeId"), active: g.ev('localStorage.getItem("bitlifepp-active")') };
  }, 500);

  await run(g, "7. switchLife a una vida muerta", async () => {
    await g.ev(`(() => { const st = JSON.parse(backupJson(state)); st.dead = true; st.lifeId = "dead_audit"; st.first = "Muerta"; const sum = { id: "dead_audit", first: "Muerta", last: "Vida", age: 70, dead: true, savedAt: Date.now(), look: st.look, country: st.country, g: "f", born: 1950, money: 0 }; return new Promise((res) => FL_SAVES.dbDo("readwrite", (s) => s.put({ id: "dead_audit", state: st, log: "", mods: {}, ach: [], surname: "Vida", summary: sum })).then(() => { const idx = livesIndex().filter((x) => x.id !== "dead_audit"); idx.unshift(sum); setLivesIndex(idx); res(true); }, (e) => res(String(e)))); })()`);
    g.ev(`FL_SAVES.switchLife("dead_audit")`);
    await wait(900);
    return { lifeId: g.ev("state.lifeId"), same: g.ev("state.lifeId") === id1, lives: g.ev("JSON.stringify(livesIndex().map((x) => x.first))") };
  }, 500);

  await run(g, "8. Past Lives: borrar con la papelera (.pl-trash)", async () => {
    g.ev("openPastLives(true); true");
    await wait(700);
    const rows = g.ev(`JSON.stringify([...sList.querySelectorAll("[data-life]")].map((e) => e.querySelector("b").textContent))`);
    g.ev(`(() => { const r = [...sList.querySelectorAll("[data-life]")].find((e) => /Muerta/.test(e.textContent)); if (!r) return false; r.querySelector(".pl-trash").click(); return true; })()`);
    await wait(300);
    const txt = ios(g);
    const yes = iosYes(g);
    await wait(600);
    return { rows, dialog: txt, yes, lives: g.ev("JSON.stringify(livesIndex().map((x) => x.first))") };
  }, 700);

  await run(g, "9. Past Lives: ficha (pastLifeCard) y borrar con #plDel", async () => {
    g.ev("openPastLives(true); true");
    await wait(700);
    g.ev(`(() => { const r = [...sList.querySelectorAll("[data-life]")].find((e) => /Nueva/.test(e.textContent)); if (r) r.click(); return !!r; })()`);
    await wait(500);
    const card = g.ev(`JSON.stringify({ open: evWrap.classList.contains("open"), go: !!document.getElementById("plGo"), del: !!document.getElementById("plDel"), title: (ev.querySelector("h4") || {}).textContent })`);
    g.ev(`document.getElementById("plDel").click(); true`);
    await wait(300);
    const txt = ios(g);
    const yes = iosYes(g);
    await wait(700);
    return { card, dialog: txt, yes, lives: g.ev("JSON.stringify(livesIndex().map((x) => x.first))") };
  }, 800);

  await run(g, "10. Past Lives: crear vida nueva desde [data-new] (menú #nlm)", async () => {
    g.ev("openPastLives(true); true");
    await wait(700);
    g.ev(`sList.querySelector("[data-new]").click(); true`);
    await wait(300);
    const txt = ios(g);
    const yes = iosYes(g);
    await wait(700);
    const st = g.ev(`JSON.stringify({ nlm: !!document.getElementById("nlm"), screenOpen: screen.classList.contains("open"), btns: document.getElementById("nlm") ? document.getElementById("nlm").querySelectorAll("button").length : 0 })`);
    const closed = g.ev(`(() => { const x = document.querySelector("#nlm [data-close]"); if (x) { x.click(); return "clicked data-close"; } document.getElementById("nlm") && document.getElementById("nlm").remove(); return "removed"; })()`);
    await wait(400);
    return { dialog: txt, yes, st, closed, stillOpen: g.ev("!!document.getElementById('nlm')"), lifeId: g.ev("state.lifeId") };
  }, 600);

  // ---- settings hub
  const hub = async () => {
    g.ev("FL_SETTINGS_HUB.open(); true");
    await wait(350);
  };
  const clickSh = (sel) => g.ev(`(() => { const e = sList.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`);
  const title = () => g.ev("sTitle.textContent");
  const rowsTxt = () => g.ev(`JSON.stringify([...sList.querySelectorAll("[data-sh]")].map((e) => e.dataset.sh + ":" + (e.querySelector("b") || {}).textContent))`);
  const askVal = (v) => g.ev(`(() => { const w = document.querySelector(".ios-wrap.sh-ask"); if (!w) return false; const i = w.querySelector("input"); i.value = ${JSON.stringify(v)}; w.querySelector('button[data-y="1"]').click(); return true; })()`);

  await run(g, "11. Hub: Manual Save", async () => {
    await hub();
    const t0 = title();
    const clicked = clickSh('[data-sh="save"]');
    await wait(900);
    return { hubTitle: t0, clicked, notice: notices(g), err: g.ev("window.FL_SAVE_ERROR || null") };
  }, 500);

  await run(g, "12. Hub: Save Slots (abrir, guardar en slot 1, cargar, borrar)", async () => {
    await hub();
    clickSh('[data-sh="slots"]');
    await wait(500);
    const listTitle = title();
    const slot1 = clickSh('[data-sh="slot1"]');
    await wait(300);
    const slotTitle = title();
    const saveHere = clickSh('[data-sh="saveslot"]');
    await wait(900);
    const afterSave = { title: title(), notice: notices(g) };
    await clearNotices(g);
    const load = clickSh('[data-sh="loadslot"]');
    await wait(300);
    const loadAsk = ios(g);
    const yes = iosYes(g);
    await wait(1600);
    const afterLoad = { title: title(), notice: notices(g), lifeId: g.ev("state.lifeId"), lives: g.ev("JSON.stringify(livesIndex().map((x) => x.first))") };
    await clearNotices(g);
    // delete slot: slot 1 still exists
    await hub();
    clickSh('[data-sh="slots"]');
    await wait(500);
    clickSh('[data-sh="slot1"]');
    await wait(300);
    const del = clickSh('[data-sh="delslot"]');
    await wait(300);
    const delAsk = ios(g);
    const delYes = iosYes(g);
    await wait(600);
    const afterDel = { title: title(), rows: rowsTxt() };
    return { listTitle, slot1, slotTitle, saveHere, afterSave, load, loadAsk, yes, afterLoad, del, delAsk, delYes, afterDel };
  }, 800);

  await run(g, "13. Hub: Rename Saves", async () => {
    await hub();
    clickSh('[data-sh="rename"]');
    await wait(400);
    const t0 = title();
    const rows = rowsTxt();
    clickSh('[data-sh="ren0"]');
    await wait(250);
    const ask = g.ev(`(() => { const w = document.querySelector(".ios-wrap.sh-ask"); return w ? w.querySelector("h4").textContent + " input=" + w.querySelector("input").value : ""; })()`);
    const set = askVal("Renombrada");
    await wait(600);
    return { title: t0, rows, ask, set, alias: g.ev("livesIndex()[0] && livesIndex()[0].alias"), rowsAfter: rowsTxt(), titleAfter: title() };
  }, 500);

  await run(g, "14. Hub: Backup Saves (crear, abrir, restaurar, borrar)", async () => {
    await hub();
    clickSh('[data-sh="backup"]');
    await wait(500);
    const t0 = title();
    clickSh('[data-sh="mk"]');
    await wait(700);
    const noticeCreated = notices(g);
    await clearNotices(g);
    const bk = g.ev(`(() => { const r = sList.querySelector('[data-sh^="bk_"]'); if (!r) return null; const k = r.dataset.sh; r.click(); return k; })()`);
    await wait(400);
    const bkTitle = title();
    clickSh('[data-sh="restore"]');
    await wait(300);
    const ask = ios(g);
    const yes = iosYes(g);
    await wait(700);
    const noticeRestored = notices(g);
    await clearNotices(g);
    // delete the backup
    await hub();
    clickSh('[data-sh="backup"]');
    await wait(500);
    g.ev(`(() => { const r = sList.querySelector('[data-sh^="bk_"]'); if (r) r.click(); return !!r; })()`);
    await wait(400);
    clickSh('[data-sh="del"]');
    await wait(300);
    const delAsk = ios(g);
    const delYes = iosYes(g);
    await wait(500);
    return { title: t0, noticeCreated, bk, bkTitle, ask, yes, noticeRestored, delAsk, delYes, afterRows: rowsTxt() };
  }, 700);

  await run(g, "15. Hub: Export Save (hoja de descarga)", async () => {
    await hub();
    clickSh('[data-sh="export"]');
    await wait(400);
    const t0 = title();
    const rows = rowsTxt();
    const clicked = clickSh('[data-sh="exp_cur"]');
    await wait(800);
    const sheet = g.ev(`(() => { const w = document.querySelector(".sh-export"); return w ? w.querySelector("h4").textContent + " | textarea=" + w.querySelector("textarea").value.length + " | dl=" + (w.querySelector("[data-exp-dl]").getAttribute("href") || "").slice(0, 12) : "no sheet"; })()`);
    const noticeExp = notices(g);
    g.ev(`(() => { const w = document.querySelector(".sh-export [data-exp-close]"); if (w) w.click(); return !!w; })()`);
    await wait(300);
    return { title: t0, rows, clicked, sheet, notice: noticeExp };
  }, 500);

  await run(g, "16. Hub: Import Save (archivo bueno y archivo malo)", async () => {
    // build a small valid export from the current saved life
    const b64 = g.ev(`(() => {
      const rec = { app: "NaBlooLife", kind: "life-save", version: 1, record: { id: "x", surname: SURNAME, state: JSON.parse(backupJson(state)), log: "", mods: {}, ach: [] } };
      rec.record.state.lifeId = "x"; rec.record.state.first = "Importada"; rec.record.state.last = "Test";
      return btoa(unescape(encodeURIComponent(JSON.stringify(rec))));
    })()`);
    g.w.__flNativeResult("import", "OK", b64);
    await wait(800);
    const ask = ios(g);
    const yes = iosYes(g);
    await wait(1600);
    const afterGood = { notice: notices(g), lifeId: g.ev("state.lifeId"), first: g.ev("state.first"), lives: g.ev("JSON.stringify(livesIndex().map((x) => x.first))"), err: g.ev("window.FL_SAVE_ERROR || null") };
    await clearNotices(g);
    // bad base64: not a valid save file
    const bad = Buffer.from("esto no es json", "utf8").toString("base64");
    g.w.__flNativeResult("import", "OK", bad);
    await wait(500);
    const noticeBad = notices(g);
    await clearNotices(g);
    // cancelled picker
    g.w.__flNativeResult("import", "CANCEL", "");
    await wait(300);
    return { ask, yes, afterGood, noticeBad };
  }, 600);

  await run(g, "17. Hub: Delete Save", async () => {
    await hub();
    clickSh('[data-sh="delete"]');
    await wait(400);
    const t0 = title();
    const rows = rowsTxt();
    // delete a life that is NOT the current one (keep the current life alive)
    const pick = g.ev(`(() => { const idx = livesIndex(); const cur = state.lifeId; const i = idx.findIndex((e) => e.id !== cur); if (i < 0) return -1; document.querySelector('[data-sh="del' + i + '"]').click(); return i; })()`);
    await wait(300);
    const ask = ios(g);
    const yes = iosYes(g);
    await wait(700);
    const noticeDel = notices(g);
    await clearNotices(g);
    return { title: t0, rows, picked: pick, ask, yes, notice: noticeDel, lives: g.ev("JSON.stringify(livesIndex().map((x) => x.first))"), titleAfter: title() };
  }, 600);

  await run(g, "18. Hub: Storage Information", async () => {
    await hub();
    clickSh('[data-sh="storage"]');
    await wait(700);
    return { title: title(), info: g.ev(`(sList.querySelector(".sh-info") ? sList.querySelector(".sh-info").textContent.replace(/\\s+/g, " ").trim() : "").slice(0, 220)`) };
  }, 400);

  await run(g, "19. Hub: opciones de sistema (auto, freq, tema, acento)", async () => {
    await hub();
    const before = g.ev(`JSON.stringify({ auto: localStorage.getItem("fl_save_auto"), freq: localStorage.getItem("fl_save_freq"), theme: localStorage.getItem("fl_ui_theme"), accent: localStorage.getItem("fl_ui_accent") })`);
    clickSh('[data-sh="auto"]'); await wait(250);
    clickSh('[data-sh="freq"]'); await wait(250);
    clickSh('[data-sh="theme"]'); await wait(250);
    clickSh('[data-sh="accent"]'); await wait(250);
    // restore
    for (let i = 0; i < 3; i++) { clickSh('[data-sh="theme"]'); await wait(120); }
    const after = g.ev(`JSON.stringify({ auto: localStorage.getItem("fl_save_auto"), freq: localStorage.getItem("fl_save_freq"), theme: localStorage.getItem("fl_ui_theme"), accent: localStorage.getItem("fl_ui_accent") })`);
    return { before, after, theme: title() };
  }, 500);

  // ================================================================ PART 2: switch fixes
  console.log("\n############ PART 2: save-before-switch, relatives and job/education ############");

  // 2a. failed save must cancel switchToPerson and switchLife
  await run(g, "20. Guardado fallido: switchToPerson NO debe cambiar de vida", async () => {
    g.ev(`(() => { state.age = 30; state.family = state.family || []; state.family.push({ kind: "grandparent", g: "m", first: "Abuelo", last: SURNAME, ageOffset: 40, look: randomLook("m", 70), rel: 70 }); localStorage.removeItem("bitlifepp-pick"); window.blTabInactive = true; return true; })()`);
    const target = g.ev(`(() => { const e = state.family[state.family.length - 1]; switchToPerson(e, relAge(e)); return e.first; })()`);
    await wait(2600);
    const r = {
      target,
      pick: g.ev(`localStorage.getItem("bitlifepp-pick") || "none"`),
      notice: notices(g),
      err: g.ev("window.FL_SAVE_ERROR || null"),
    };
    g.ev("window.blTabInactive = false; true");
    await clearNotices(g);
    ok(r.pick === "none", "switchToPerson did not set bitlifepp-pick when the save failed");
    ok(/Not Saved/i.test(r.notice), "switchToPerson showed the 'Not Saved' notice: " + r.notice);
    return r;
  }, 500);

  await run(g, "20b. Guardado fallido tras morir: continuar como heredero SI debe seguir", async () => {
    g.ev(`localStorage.removeItem("bitlifepp-pick"); window.blTabInactive = true; true`);
    g.ev(`(() => { const e = state.family.find((x) => x.kind === "grandparent"); switchToPerson(e, relAge(e), { died: !0 }); return true; })()`);
    let raw = null;
    for (let i = 0; i < 30 && !raw; i++) {
      await wait(300);
      raw = g.ev(`localStorage.getItem("bitlifepp-pick")`);
    }
    g.ev("window.blTabInactive = false; true");
    const r = { pick: raw ? "set" : "none", target: raw ? JSON.parse(raw).first : null, msgs: drain(g) };
    ok(!!raw, "after death the heir still starts when the old life cannot be saved");
    return r;
  }, 400);

  await run(g, "21. Guardado fallido: switchLife NO debe cambiar de vida", async () => {
    const cur = g.ev("state.lifeId");
    // store a second life so the target exists
    g.ev(`(() => { const rec = { id: "other_audit", surname: "Test", state: JSON.parse(backupJson(state)), log: "", mods: {}, ach: [], summary: { id: "other_audit", first: "Otra", last: "Vida", age: 20, g: "m", savedAt: Date.now(), look: state.look, country: state.country, dead: false, born: 1990, money: 0 } }; rec.state.lifeId = "other_audit"; rec.state.first = "Otra"; return new Promise((res) => FL_SAVES.dbDo("readwrite", (s) => s.put(rec)).then(() => { const idx = livesIndex().filter((x) => x.id !== "other_audit"); idx.unshift(rec.summary); setLivesIndex(idx); res(true); }, () => res(false))); })()`);
    g.ev('localStorage.removeItem("bitlifepp-pick"); window.blTabInactive = true; FL_SAVES.switchLife("other_audit"); true');
    await wait(1400);
    const r = { cur, now: g.ev("state.lifeId"), pick: g.ev(`localStorage.getItem("bitlifepp-pick") || "none"`), notice: notices(g), active: g.ev('localStorage.getItem("bitlifepp-active")'), err: g.ev("window.FL_SAVE_ERROR || null") };
    g.ev("window.blTabInactive = false; true");
    await clearNotices(g);
    ok(r.now === cur, "switchLife kept the current life when the save failed");
    ok(r.pick === "none", "switchLife did not set bitlifepp-pick when the save failed");
    ok(/could not switch/i.test(r.notice) && /cancelled/i.test(r.notice), "switchLife showed the cancelled notice: " + r.notice);
    return r;
  }, 500);

  // 2b. relatives: every relative kind must be rebuilt with a real family in the new life
  const RELS = [
    { kind: "grandparent", expect: ["kids", "parents"] },
    { kind: "auntuncle", expect: ["parents", "sibs", "nibs"] },
    { kind: "cousin", expect: ["parents", "aunts", "cousins"] },
    { kind: "nibling", expect: ["parents", "grand", "aunts", "cousins"] },
    { kind: "halfsibling", expect: ["parents", "sibs", "grand"] },
    { kind: "stepsibling", expect: ["parents", "sibs"] },
    { kind: "stepparent", expect: ["parents", "spouse", "kids"] },
  ];
  const pickFor = {};
  for (const rel of RELS) {
    await run(g, `22. Cambiar a familiar: ${rel.kind}`, async () => {
      g.ev(`localStorage.removeItem("bitlifepp-pick"); true`);
      const setup = g.ev(`(() => {
        state.age = 30; state.dead = false; state.lifeId = state.lifeId || "cur_audit";
        state.parents = [
          { first: "Padre", role: "Father", pron: "him", gender: "m", look: randomLook("m", 55), ageAtBirth: 28, rel: 80, prof: { job: "Ingeniero at Acme", money: 50000, edu: "University", marital: "Married" } },
          { first: "Madre", role: "Mother", pron: "her", gender: "f", look: randomLook("f", 52), ageAtBirth: 25, rel: 85, prof: { job: "Maestra at Escuela", money: 30000, edu: "University", marital: "Married" } },
        ];
        state.family = [
          { kind: "grandparent", g: "m", first: "Abuelo", last: SURNAME, ageOffset: 40, look: randomLook("m", 70), rel: 70 },
          { kind: "grandparent", g: "f", first: "Abuela", last: SURNAME, ageOffset: 38, look: randomLook("f", 68), rel: 75 },
          { kind: "sibling", g: "f", first: "Hermana", last: SURNAME, ageOffset: 3, look: randomLook("f", 33), rel: 80 },
          { kind: "auntuncle", g: "f", first: "Tia", last: SURNAME, ageOffset: 12, look: randomLook("f", 42), rel: 60, prof: { job: "Doctora at Clinica", money: 90000, edu: "Graduate School", marital: "Single" } },
          { kind: "cousin", g: "m", first: "Primo", last: SURNAME, ageOffset: 2, look: randomLook("m", 32), rel: 55, prof: { job: "Abogado at Bufete", money: 70000, edu: "University", marital: "Single" } },
          { kind: "nibling", g: "f", first: "Sobrina", last: SURNAME, ageOffset: -4, look: randomLook("f", 26), rel: 65, parentOf: "Hermana " + SURNAME },
          { kind: "halfsibling", g: "m", first: "MedioHermano", last: SURNAME, ageOffset: 1, look: randomLook("m", 31), rel: 50, of: "Father" },
          { kind: "stepparent", g: "f", first: "Madrastra", last: "Perez", ageOffset: 25, look: randomLook("f", 55), rel: 40, of: "Father" },
          { kind: "stepsibling", g: "m", first: "Hermanastro", last: "Perez", ageOffset: 2, look: randomLook("m", 32), rel: 40, of: "Father" },
          { kind: "child", g: "m", first: "Hijo", last: SURNAME, ageOffset: -8, look: randomLook("m", 22), rel: 80 },
        ];
        const e = state.family.find((x) => x.kind === ${JSON.stringify(rel.kind)});
        state.customSel = e;
        return JSON.stringify({ name: e.first + " " + e.last, age: relAge(e), relation: relationOf(e), hasProf: !!e.prof });
      })()`);
      g.ev(`(() => { const e = state.customSel; switchToPerson(e, relAge(e)); return true; })()`);
      // wait for the pick (lifeLoading takes ~1.3s, then save + orderNewLife)
      let raw = null;
      for (let i = 0; i < 30 && !raw; i++) {
        await wait(300);
        raw = g.ev(`localStorage.getItem("bitlifepp-pick")`);
      }
      if (!raw) return { setup, pick: "NONE" };
      const p = JSON.parse(raw);
      pickFor[rel.kind] = p;
      const h = p.heir || {};
      const got = { parents: !!(h.parents && h.parents.length === 2), sibs: !!(h.sibs && h.sibs.length), kids: !!(h.kids && h.kids.length), spouse: !!h.spouse, grand: !!(h.grand && h.grand.length), aunts: !!(h.aunts && h.aunts.length), cousins: !!(h.cousins && h.cousins.length), nibs: !!(h.nibs && h.nibs.length), job: h.job || null, edu: h.edu || null, notice: h.notice && h.notice[0] };
      ok(h.parents && h.parents.length === 2, `${rel.kind}: new life has 2 parents in the pick`);
      for (const k of rel.expect) ok(!!got[k], `${rel.kind}: heir.${k} present`);
      if (rel.kind === "auntuncle") ok(got.job === "Doctora at Clinica" && got.edu === "Graduate School", `aunt: job/edu carried into heir (${got.job} / ${got.edu})`);
      if (rel.kind === "cousin") ok(got.job === "Abogado at Bufete" && got.edu === "University", `cousin: job/edu carried into heir (${got.job} / ${got.edu})`);
      return { setup, got };
    }, 400);
  }

  // reload one of them for real: the aunt (Tia) -> job + studies + family restored in the new life
  const curFirst = g.ev("state.first");
  g.ev(`localStorage.setItem("bitlifepp-pick", ${JSON.stringify(JSON.stringify(pickFor.auntuncle))}); true`);
  g.close();
  const g2 = await boot({ modsEnabled: packsOff(), quiet: false, storage: g.mem, idb: g.idb, pick: null });
  const bootLogs2 = g2.logs.splice(0, g2.logs.length);
  hook(g2);
  let heOk = false;
  for (let i = 0; i < 80 && !heOk; i++) {
    await wait(200);
    heOk = g2.ev(`typeof state !== "undefined" && !!state.lifeId && state.first === "Tia"`);
  }
  await wait(1200);
  const heir = {
    first: g2.ev("state.first + ' ' + SURNAME"),
    age: g2.ev("state.age"),
    job: g2.ev("state.job ? state.job.t + ' @ ' + state.job.emp : null"),
    pay: g2.ev("state.job ? state.job.pay : null"),
    graduated: g2.ev("!!state.graduated"),
    degrees: g2.ev("JSON.stringify(state.degrees || null)"),
    parents: g2.ev(`JSON.stringify((state.parents || []).map((p) => p.role + ":" + p.first + "(age " + (p.ageAtBirth + state.age) + ")"))`),
    family: g2.ev(`JSON.stringify((state.family || []).map((x) => x.kind + ":" + x.first))`),
    notice: notices(g2),
    msgs: drain(g2),
    bootLogs: bootLogs2,
  };
  console.log("\n== 23. Recarga real como la tia (PICK.heir)");
  console.log("   ->", JSON.stringify(heir));
  ok(heOk, "the reloaded page starts as Tia");
  ok(heir.job && /^Doctora @ /.test(heir.job), "the new life keeps the job (Doctora): " + heir.job);
  ok(heir.graduated === true && /"uni"/.test(heir.degrees || ""), "the new life keeps the education (Graduate School -> graduated + degree): " + heir.degrees);
  ok(/Abuelo/.test(heir.parents) && /Abuela/.test(heir.parents), "the new life keeps its own parents (the grandparents of the old life): " + heir.parents);
  ok(
    /"sibling:Padre"/.test(heir.family || "") && heir.family.includes(`"nibling:${curFirst}"`),
    `the new life keeps its brother (the old parent) and niece/nephew (the old life, ${curFirst}): ` + heir.family,
  );
  await clearNotices(g2);

  console.log("\nNETWORK WARNINGS (harness has no internet):", netWarn.length, netWarn);
  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  g2.close();
  process.exit(fails ? 1 : 0);
})();
