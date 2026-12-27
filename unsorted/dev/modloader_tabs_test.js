// Mod Loader unificado: pestañas Mods / Install / Switches, mods del usuario dentro del Loader, y los viejos puntos de entrada.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = false;
  enabled["mod-menu"] = false;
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
  ok(!!w.MOD_LOADER && !!w.FL_MODS_USER, "cargan MOD_LOADER y FL_MODS_USER");
  ok(ev("openModSettings === MOD_LOADER.open"), "openModSettings (viejo Workshop) ahora abre el Mod Loader");
  const txt = () => ev("sList.textContent").replace(/\s+/g, " ");
  const title = () => ev("sTitle.textContent");
  const tabs = () => ev('[...sList.querySelectorAll("[data-mltab]")].map(e=>e.dataset.mltab).join(",")');

  ev("openModSettings()");
  ok(title() === "MOD LOADER" && tabs() === "mods,install,switches", "Mods: titulo y 3 pestañas (" + tabs() + ")");
  ok(/Mod Loader/.test(txt()), "Mods lista los mods propios");

  // pestaña Install
  ev('sList.querySelector("[data-mltab=install]").click()');
  ok(title() === "MOD LOADER" && /Paste the code/.test(txt()) && /From a URL/.test(txt()) && /From a file/.test(txt()), "Install: codigo / URL / archivo");
  ok(tabs() === "mods,install,switches", "Install conserva las pestañas");

  // pestaña Switches = solo cheats reales; los interruptores de contenido quedan activos en el juego
  ev('sList.querySelector("[data-mltab=switches]").click()');
  ok(title() === "MOD LOADER", "Switches: titulo MOD LOADER (no MOD WORKSHOP)");
  ok(ev('!!sList.querySelector("[data-mod=neverCaught]") && !sList.querySelector("[data-mod=keepHeirloom]") && !sList.querySelector("[data-mod=extFamily]") && !sList.querySelector("[data-mod=modLoader]")'), "Switches: solo cheats reales, sin interruptores de contenido");
  ok(tabs() === "mods,install,switches", "Switches conserva las pestañas");
  const before = ev("mods.neverCaught");
  ev('sList.querySelector("[data-mod=neverCaught]").click()');
  ok(ev("mods.neverCaught") !== before && title() === "MOD LOADER", "un interruptor del juego sigue funcionando dentro del Loader");
  ev('sList.querySelector("[data-mod=neverCaught]").click()');

  // mod de usuario: aparece en Mods y se puede apagar/quitar ahi
  ev('(async () => { window.__mmtId = await FL_MODS_USER.add({ name: "Mi Mod Test", code: "window.__mmt=1" }); })()');
  await wait(300);
  const id = ev("window.__mmtId");
  ok(!!id, "FL_MODS_USER.add devuelve el id cuando el mod se guarda");
  ev('sList.querySelector("[data-mltab=mods]").click()');
  ok(/Your mods/.test(txt()) && /Mi Mod Test/.test(txt()), "el mod instalado aparece en la pestaña Mods");
  ev('sList.querySelector("[data-um]").click()');
  ok(ev("FL_MODS_USER.list().find(m => m.id === " + JSON.stringify(id) + ").enabled") === false, "tocar la fila lo apaga");
  ev('sList.querySelector("[data-umdel]").click()');
  ok(!ev("FL_MODS_USER.list().some(m => m.id === " + JSON.stringify(id) + ")") && !/Mi Mod Test/.test(txt()), "Remove lo borra y se repinta");

  // el viejo Mod Workshop redirige al Loader
  ev("FL_MODS_USER.open()");
  ok(title() === "MOD LOADER", "FL_MODS_USER.open() abre el Mod Loader");
  // la fila 'Mod Workshop' ya no esta en Settings
  ev("SETTINGS_UI.openSettings()");
  ok(!/Mod Workshop/.test(txt()), "Settings ya no tiene la fila Mod Workshop");

  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})();
