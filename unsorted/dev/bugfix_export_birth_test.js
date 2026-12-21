// Focused test: cycle-safe export/import, birth dedupe/delivery, child-safe Living World invites.
const { boot, wait } = require("./_audit_env");

const ok = (cond, label) => {
  if (!cond) throw new Error("FAIL: " + label);
  console.log("ok - " + label);
};

(async () => {
  const g = await boot({ quiet: true });
  for (let i = 0; i < 300; i++) {
    const ready = g.ev(
      `typeof state !== "undefined" && !!state.lifeId && !!window.FL_SAVES && !!window.FL_SETTINGS_HUB && !!window.FL_LW && !!FL_LW.contact`,
    );
    if (ready) break;
    await wait(120);
  }
  await wait(6500);
  const gv = (c) => g.ev(c);

  // Clear the boot loader / any open popup so the UI clicks work.
  gv(`document.querySelectorAll(".ll-fl,.notice-wrap").forEach(n=>n.remove()); evWrap.classList.remove("open"); screen.classList.remove("open"); true`);

  // ---------------- 1. Export a save with circular refs -> valid JSON
  gv(`(() => {
    state.first = "Dwayne"; state.age = 26; state.money = 54321; state.dead = false;
    const a = { first: "Ann", last: "Lee", g: "f", ageOffset: 0, rel: 80, main: true, look: { ...state.look } };
    const b = { first: "Bob", last: "Ray", g: "m", ageOffset: 0, rel: 60, main: false, look: { ...state.look } };
    a.spouseOf = b; b.spouseOf = a;
    state.lovers = [a, b];
    state.__cyc = {}; state.__cyc.self = state.__cyc;
    return true;
  })()`);
  const saveRes = await g.w.eval("FL_SAVES.save()");
  ok(saveRes === true, "saveLife succeeds with circular state");
  gv(`(() => { if (!window.__noNav) { window.__noNav = true; HTMLAnchorElement.prototype.click = function () {}; } return true; })()`);
  gv(`FL_SETTINGS_HUB.open(); true`);
  await wait(100);
  gv(`document.querySelector('[data-sh="export"]').click(); true`);
  await wait(150);
  ok(gv(`!!document.querySelector('[data-sh="exp_cur"]')`), "export screen lists the current life");
  gv(`document.querySelector('[data-sh="exp_cur"]').click(); true`);
  await wait(400);
  const blobs = [...g.blobs.values()];
  const raw = blobs[blobs.length - 1] || "";
  let data = null;
  try { data = JSON.parse(raw); } catch (e) {}
  ok(!!data && data.kind === "life-save", "export produces valid JSON (no circular error)");
  ok(data.record.state.first === "Dwayne" && data.record.summary.age === 26, "exported record keeps state and accurate summary");
  ok(!/Export Failed/i.test(gv(`document.body.textContent`)), "no Export Failed notice");

  // ---------------- 2. Import: summary must come from state, Sets revives
  data.record.state.first = "Zed";
  data.record.state.age = 33;
  data.record.state.money = 12345;
  data.record.summary.first = "Old";
  data.record.summary.age = 99;
  data.record.state.featSeen = { __flSet: ["Talent Show", "Sleepover"] };
  // Simulate a file exported by the old flow / another device: summary says 99, state says 33.
  const importedRaw = JSON.stringify(data);
  gv(`FL_SETTINGS_HUB.open(); true`);
  await wait(100);
  gv(`document.querySelector('[data-sh="import"]').click(); true`);
  await wait(100);
  gv(`(() => {
    const inp = document.getElementById("flShImport");
    const file = new File([${JSON.stringify(importedRaw)}], "save.json", { type: "application/json" });
    Object.defineProperty(inp, "files", { value: [file], configurable: true });
    inp.onchange();
    return true;
  })()`);
  await wait(600);
  const idx = gv(`FL_SAVES.livesIndex()`);
  const imp = idx.find((e) => e.first === "Zed");
  ok(!!imp && imp.age === 33 && imp.money === 12345, "imported summary is derived from the state (age/money accurate)");
  const rec = await g.w.eval(`FL_SAVES.dbDo("readonly", (st) => st.get(${JSON.stringify(imp ? imp.id : "none")}))`);
  ok(rec && rec.state && rec.state.first === "Zed" && rec.state.age === 33, "imported state is stored");
  ok(rec && rec.summary && rec.summary.age === 33 && rec.summary.first === "Zed", "stored record summary matches the state");
  ok(rec && rec.state.featSeen && typeof rec.state.featSeen.has === "function" && rec.state.featSeen.has("Talent Show"), "imported Set is revived");
  // close the confirm dialog
  gv(`(() => { const w = document.querySelector(".notice-wrap, #ios"); if (w) w.click(); return true; })()`);
  await wait(100);

  // ---------------- 3. Birth: double birthDue queues one card, one child
  gv(`(() => {
    document.querySelectorAll(".notice-wrap,.ll-fl").forEach(n=>n.remove());
    evWrap.classList.remove("open"); jmWrap.classList.remove("open"); screen.classList.remove("open");
    state.age = 25; state.dead = false;
    state.family = state.family.filter((x) => x.kind !== "child");
    state.babies = [{ due: 25, keep: true, adopt: false, role: "boyfriend", other: { first: "Ann", last: "Lee", g: "f", look: { ...state.look } } }];
    state.look = state.look || {};
    return true;
  })()`);
  gv(`birthDue(); birthDue(); true`);
  await wait(900);
  const title = gv(`(document.querySelector("#ev h4") || {}).textContent || ""`);
  ok(/Baby (Boy|Girl)/i.test(title), "due baby shows the Baby card");
  gv(`(() => { const b = document.getElementById("bbGo"); if (b) b.click(); return true; })()`);
  await wait(300);
  let kids = gv(`(state.family || []).filter((x) => x.kind === "child").length`);
  ok(kids === 1, "one due baby adds exactly one child");
  await wait(1800);
  kids = gv(`(state.family || []).filter((x) => x.kind === "child").length`);
  ok(kids === 1, "duplicate birthDue call does not add a second child");
  ok(gv(`(state.babies || []).length`) === 0, "delivered baby is removed from state.babies");

  // ---------------- 4. Living World wedding/baby/grad invites only for teens+
  const young = gv(`(() => {
    state.age = 5;
    return FL_LW.contact.newsCards([{ id: "wed", r: { group: "sibling", name: "Sis", age: 22, p: {} } }], 2).length;
  })()`);
  ok(young === 0, "age 5 gets no wedding invite card");
  const adult = gv(`(() => {
    state.age = 25;
    return FL_LW.contact.newsCards([{ id: "wed", r: { group: "sibling", name: "Sis", age: 22, p: {} } }], 2).length;
  })()`);
  ok(adult === 1, "adult still gets the wedding invite card");

  g.close();
  console.log("ALL OK");
})().catch((e) => {
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
});
