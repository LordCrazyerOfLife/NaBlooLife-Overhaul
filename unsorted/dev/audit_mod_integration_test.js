// Regression test: unified Mod Loader, user mods, custom mod sources (validation, persistence, on/off).
// Uses unsorted/dev/_audit_env.js (jsdom 31 lacks canvas, IndexedDB, Blob and blob: loading).
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const b64 = (s) => Buffer.from(s, "utf8").toString("base64");

(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = false;
  enabled["mod-menu"] = false; // verified mods off for a focused run
  enabled["cheat"] = false;
  enabled["displayfix"] = false;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { w, ev } = g;
  for (let i = 0; i < 100; i++) {
    await wait(150);
    if (w.FL_SAVES && w.MOD_LOADER && ev("typeof openModSettings === 'function'")) break;
  }
  // the Mod Loader hook runs on DOMContentLoaded (which can be late in jsdom while remote CSS times out)
  for (let i = 0; i < 100 && !ev("typeof openModSettings === 'function' && openModSettings === MOD_LOADER.open"); i++) await wait(150);
  await wait(300);

  ok(ev("typeof openModSettings === 'function' && openModSettings === MOD_LOADER.open"), "Settings > Mod Workshop now opens the unified Mod Loader");

  const txt = () => ev("sList.textContent").replace(/\s+/g, " ");
  const title = () => ev("sTitle.textContent");
  const tabs = () => ev('[...sList.querySelectorAll("[data-mltab]")].map(e=>e.dataset.mltab).join(",")');

  ev('openModSettings()');
  ok(title() === "MOD LOADER" && tabs() === "mods,install,switches", "Mod Loader has Mods / Install / Switches tabs");
  ok(/Mod Loader/.test(txt()), "Mods tab identifies the Mod Loader");
  ev('sList.querySelector("[data-mltab=install]").click()');
  ok(/Paste the code/.test(txt()) && /From a URL/.test(txt()) && /From a file/.test(txt()), "Install tab shows code / URL / file");
  ev('sList.querySelector("[data-mltab=switches]").click()');
  ok(title() === "MOD LOADER" && ev('!!sList.querySelector("[data-mod=neverCaught]") && !sList.querySelector("[data-mod=keepHeirloom]") && !sList.querySelector("[data-mod=extFamily]") && !sList.querySelector("[data-mod=modLoader]")'), "Switches tab shows only real cheats without hiding itself");
  const before = ev("mods.neverCaught");
  ev('sList.querySelector("[data-mod=neverCaught]").click()');
  ok(ev("mods.neverCaught") !== before && title() === "MOD LOADER", "a game switch works inside the Mod Loader");
  ev('sList.querySelector("[data-mod=neverCaught]").click()');
  ok(ev("mods.keepHeirloom && mods.expandedJobs && mods.extFamily && mods.modHair && mods.accurateCars && mods.exoticMarket && mods.showYear"), "removed switches stay active in game");

  // user mod added through FL_MODS_USER appears, toggles and removes in the Mods tab
  ev('(async () => { window.__auditUserId = await FL_MODS_USER.add({ name: "Audit User Mod", code: "window.__auditUserRan = 1;" }); })()');
  for (let i = 0; i < 30 && !ev("window.__auditUserId"); i++) await wait(100);
  const id = ev("window.__auditUserId");
  ok(!!id, "FL_MODS_USER.add returns an id");
  ev('sList.querySelector("[data-mltab=mods]").click()');
  ok(/Your mods/.test(txt()) && /Audit User Mod/.test(txt()), "the installed user mod appears in Mods");
  ev('sList.querySelector("[data-um]").click()');
  ok(ev("FL_MODS_USER.list().find(m => m.id === window.__auditUserId).enabled") === false, "tapping a user mod turns it off");
  ev('sList.querySelector("[data-umdel]").click()');
  ok(!ev("FL_MODS_USER.list().some(m => m.id === window.__auditUserId)") && !/Audit User Mod/.test(txt()), "removing a user mod deletes it and redraws");

  // Settings no longer shows the old Mod Workshop row
  ev("SETTINGS_UI && SETTINGS_UI.openSettings()");
  ok(!/Mod Workshop/.test(txt()), "Settings has no stale Mod Workshop row");
  ev("openMainMenu()");

  // Custom mod sources: valid file loads and runs, persists across restart, toggles off
  const code = 'window.__auditCustomRuns = (window.__auditCustomRuns || 0) + 1;';
  const cid = ev(`MOD_SOURCES.addFile("Audit Custom Mod", ${JSON.stringify(b64(code))})`);
  ok(!!cid && ev(`MOD_SOURCES.isOn(${JSON.stringify(cid)})`), "a valid custom .js file is saved and enabled");
  ok(ev(`MOD_SOURCES.toggle(${JSON.stringify(cid)}, true)`) === "on", "custom source starts on demand");
  await wait(500);
  ok(ev("window.__auditCustomRuns") === 1, "custom source code actually ran");
  ok(ev(`MOD_LOADER.open("install"), true`) && ev('!!sList.querySelector("[data-mw=open-sources]") && !document.getElementById("msRow")'), "Custom Mod Sources is only reachable from Mod Loader > Install");

  // Invalid JavaScript is rejected before it is saved
  const beforeCount = ev("MOD_SOURCES.list().length");
  const bad = ev(`MOD_SOURCES.addFile("Broken Mod", ${JSON.stringify(b64("window.__x = ;"))})`);
  ok(bad === null && ev("MOD_SOURCES.list().length") === beforeCount, "a syntax-error mod is rejected and not listed");
  // a runtime error is reported, not silently ignored
  ev("window.__auditNotices = []; window.notice = (t, m) => window.__auditNotices.push(t + ': ' + m);");
  const rid = ev(`MOD_SOURCES.addFile("Runtime Mod", ${JSON.stringify(b64("window.__auditRuntime = 1; throw new Error('boom-audit');"))})`);
  ev(`MOD_SOURCES.toggle(${JSON.stringify(rid)}, true)`);
  await wait(600);
  ok(ev("window.__auditNotices.some(n => /Mod Error/.test(n) && /boom-audit/.test(n))"), "a runtime error in a custom mod shows a Mod Error notice");

  // restart with the same storage: enabled custom mod runs by itself
  g.close();
  const g2 = await boot({ storage: g.mem, quiet: true });
  for (let i = 0; i < 100; i++) {
    await wait(150);
    if (g2.w.FL_SAVES && g2.w.MOD_SOURCES && g2.ev("MOD_SOURCES.list().length")) break;
  }
  await wait(900);
  ok(g2.ev("window.__auditCustomRuns") === 1, "enabled custom source starts by itself after a restart");
  // turn it off: a mod with no register() is switched off by the automatic switch and does not run after another restart
  g2.ev(`MOD_SOURCES.toggle(${JSON.stringify(cid)}, false)`);
  g2.close();
  const g3 = await boot({ storage: g.mem, quiet: true });
  for (let i = 0; i < 80; i++) {
    await wait(150);
    if (g3.w.FL_SAVES && g3.w.MOD_SOURCES) break;
  }
  await wait(900);
  ok(g3.ev("window.__auditCustomRuns") === undefined, "a switched-off custom source does not run after restart");
  g3.close();

  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  process.exit(fails ? 1 : 0);
})();
