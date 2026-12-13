// Mod Loader unificado: pestañas Mods / Install / Switches, mods del usuario dentro del Loader, y los viejos puntos de entrada.
const path = require("path");
const { pathToFileURL } = require("url");
const { JSDOM, VirtualConsole } = require("jsdom");
const file = path.resolve(__dirname, "..", "..", "game.html");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };

(async () => {
  const pick = {
    g: "m", first: "Test", last: "Mods",
    look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 123, hairCut: 0, brow: 0, wantBeard: 0, xHair: null },
    genes: [], genesNone: true, country: "us", city: "New York", talent: null, birthYear: 2000, lookMods: [],
  };
  const dom = await JSDOM.fromFile(file, {
    runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: new VirtualConsole(),
    url: pathToFileURL(file).href,
    beforeParse(win) {
      win.ResizeObserver = win.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
      const mem = new Map();
      const ls = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)),
        removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null,
        get length() { return mem.size; } };
      Object.defineProperty(win, "localStorage", { value: ls, configurable: true });
      Object.defineProperty(win, "sessionStorage", { value: ls, configurable: true });
      ls.setItem("bitlifepp-pick", JSON.stringify(pick));
    },
  });
  const w = dom.window;
  for (let i = 0; i < 25; i++) { await wait(1500); if (w.document.readyState === "complete" && w.MOD_LOADER && w.FL_MODS_USER) break; }
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  const ev = (c) => w.eval(c);
  await wait(800);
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

  // pestaña Switches = viejo Workshop, con titulo del Loader y sin su fila 'Mod Loader'
  ev('sList.querySelector("[data-mltab=switches]").click()');
  ok(title() === "MOD LOADER", "Switches: titulo MOD LOADER (no MOD WORKSHOP)");
  ok(ev('!!sList.querySelector("[data-mod=keepHeirloom]")') && ev('!sList.querySelector("[data-mod=modLoader]")'), "Switches: trae los interruptores del juego, sin el de Mod Loader");
  ok(tabs() === "mods,install,switches", "Switches conserva las pestañas");
  const before = ev("mods.keepHeirloom");
  ev('sList.querySelector("[data-mod=keepHeirloom]").click()');
  ok(ev("mods.keepHeirloom") !== before && title() === "MOD LOADER", "un interruptor del juego sigue funcionando dentro del Loader");
  ev('sList.querySelector("[data-mod=keepHeirloom]").click()');

  // mod de usuario: aparece en Mods y se puede apagar/quitar ahi
  ev('(async () => { window.__mmtId = await FL_MODS_USER.add({ name: "Mi Mod Test", code: "window.__mmt=1" }); })()');
  await wait(300);
  const id = ev("window.__mmtId");
  ok(!!id, "FL_MODS_USER.add devuelve el id cuando el mod se guarda");
  ev('sList.querySelector("[data-mltab=mods]").click()');
  ok(/Your mods/.test(txt()) && /Mi Mod Test/.test(txt()), "el mod instalado aparece en la pestaña Mods");
  ev('sList.querySelector("[data-um]").click()');
  ok(ev("FL_MODS_USER.list().find(m=>m.id===" + JSON.stringify(id) + ").enabled") === false, "tocar la fila lo apaga");
  ev('sList.querySelector("[data-umdel]").click()');
  ok(!ev("FL_MODS_USER.list().some(m=>m.id===" + JSON.stringify(id) + ")") && !/Mi Mod Test/.test(txt()), "Remove lo borra y se repinta");

  // el viejo Mod Workshop redirige al Loader
  ev("FL_MODS_USER.open()");
  ok(title() === "MOD LOADER", "FL_MODS_USER.open() abre el Mod Loader");
  // la fila 'Mod Workshop' ya no esta en Settings
  ev("SETTINGS_UI.openSettings()");
  ok(!/Mod Workshop/.test(txt()), "Settings ya no tiene la fila Mod Workshop");

  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  w.close();
  process.exit(fails ? 1 : 0);
})();
