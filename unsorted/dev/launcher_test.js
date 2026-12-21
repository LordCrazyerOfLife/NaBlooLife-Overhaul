// APK launcher (webview-app/android/app/src/main/assets/launcher) checks: real states and guarded enter.
// Run: node unsorted/dev/launcher_test.js
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const root = path.resolve(__dirname, "../..");
const dir = path.join(root, "webview-app/android/app/src/main/assets/launcher");
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const cssSrc = fs.readFileSync(path.join(dir, "launcher.css"), "utf8");
const configSrc = fs.readFileSync(path.join(dir, "launcher-config.js"), "utf8");
const scriptSrc = fs.readFileSync(path.join(dir, "launcher.js"), "utf8");
// The web entry must stay the plain redirect to game.html (the launcher is APK-only).
const webIndex = fs.readFileSync(path.join(root, "index.html"), "utf8");

let fails = 0;
function ok(cond, msg) {
  if (cond) console.log("ok - " + msg);
  else {
    fails++;
    console.log("FAIL - " + msg);
  }
}
const wait = (ms = 30) => new Promise((r) => setTimeout(r, ms));

async function makeDom(fetchImpl) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errors.push(String((e && e.message) || e)));
  const dom = new JSDOM(html, {
    url: "https://www.nabloolife.com/__launcher/index.html?local=1",
    runScripts: "outside-only",
    virtualConsole: vc,
    pretendToBeVisual: true,
  });
  const w = dom.window;
  w.fetch = fetchImpl;
  w.eval(configSrc);
  w.eval(scriptSrc);
  await wait();
  return { dom, w, errors };
}

const jsonRes = (data) => ({ ok: true, status: 200, json: async () => data });

(async () => {
  // The launcher must not be the web entry and must use only vector icons.
  ok(!/l-enter|launcher\.css|LAUNCHER_CONFIG/.test(webIndex), "web index.html is the plain game redirect, not the launcher");
  const emoji = /\p{Extended_Pictographic}/u;
  ok(!emoji.test(html.replace(/<!--[\s\S]*?-->/g, "")), "launcher index.html has no emoji");
  ok(!emoji.test(cssSrc), "launcher.css has no emoji");
  ok(!emoji.test(scriptSrc), "launcher.js has no emoji");
  ok(!emoji.test(configSrc), "launcher-config.js has no emoji");

  // 1) Up to date: installed copy version equals the remote marker.
  {
    const { w } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "3.0.7", local: true });
      if (u.includes("update.json")) return jsonRes({ version: "3.0.7" });
      return jsonRes({});
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "ok" && el.textContent.includes("UP TO DATE"), "matching version shows UP TO DATE");
    ok(w.document.getElementById("buildState").textContent.includes("3.0.7 Build"), "build shows the downloaded copy version");
  }

  // 2) Update available: remote marker differs.
  {
    const { w } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "3.0.7", local: true });
      if (u.includes("update.json")) return jsonRes({ version: "3.0.9" });
      return jsonRes({});
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "update" && el.textContent.includes("UPDATE AVAILABLE"), "newer version shows UPDATE AVAILABLE");
  }

  // 3) No offline copy: never show UP TO DATE.
  {
    const { w } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "", local: false });
      if (u.includes("update.json")) return jsonRes({ version: "3.0.9" });
      return jsonRes({});
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "unavailable" && !el.textContent.includes("UP TO DATE"), "no local copy shows UNAVAILABLE, not UP TO DATE");
    ok(w.document.getElementById("buildState").textContent.includes("APK Build"), "build falls back to the config label");
  }

  // 4) Remote unreachable -> UNAVAILABLE.
  {
    const { w } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "3.0.7", local: true });
      throw new Error("offline");
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "unavailable" && !el.textContent.includes("UP TO DATE"), "failed update fetch shows UNAVAILABLE, not UP TO DATE");
  }

  // 5) Remote HTTP error -> ERROR.
  {
    const { w } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "3.0.7", local: true });
      return { ok: false, status: 500, json: async () => ({}) };
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "error" && el.textContent.includes("ERROR"), "HTTP 500 shows ERROR");
  }

  // 6) Storage and changelog come from the central config.
  {
    const { w } = await makeDom(async () => jsonRes({ version: "3.0.7", local: true }));
    const st = w.document.getElementById("storageState");
    ok(st.dataset.state === "ok" && /(MB|GB|KB|B)$/.test(st.textContent.trim()), "storage shows a real size: " + st.textContent.trim());
    const items = w.document.querySelectorAll("#changesList li");
    ok(items.length === w.LAUNCHER_CONFIG.changelog.length && items.length > 0, "changelog items rendered");
  }

  // 7) Enter: loads once, checks the game page, ignores double taps.
  {
    let gameFetches = 0;
    const { w, errors } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "3.0.7", local: true });
      if (u.includes("update.json")) return jsonRes({ version: "3.0.7" });
      if (u.includes("game.html")) {
        gameFetches++;
        return { ok: true, status: 200 };
      }
      return jsonRes({});
    });
    const btn = w.document.getElementById("enterBtn");
    btn.click();
    btn.click(); // double tap while loading
    w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await wait(60);
    const navs = errors.filter((m) => /Not implemented: navigation/i.test(m)).length;
    ok(gameFetches === 1, "game page is checked once even with repeated enter presses (fetches=" + gameFetches + ")");
    ok(navs === 1, "navigation to the game is attempted once (navs=" + navs + ")");
    ok(w.FL_LAUNCHER.entered === true, "enter flow marks the game as entered");
  }

  // 8) Enter with missing game page shows an error and re-enables the button.
  {
    const { w } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "3.0.7", local: true });
      if (u.includes("update.json")) return jsonRes({ version: "3.0.7" });
      return { ok: false, status: 404 };
    });
    w.document.getElementById("enterBtn").click();
    await wait(60);
    const btn = w.document.getElementById("enterBtn");
    const hint = w.document.getElementById("enterHint");
    ok(btn.disabled === false && hint.classList.contains("is-error"), "missing game page re-enables the button and shows an error");
    ok(hint.textContent.includes("Could not start the game"), "error hint is shown");
  }

  console.log(fails ? fails + " FAIL" : "ALL OK");
  process.exit(fails ? 1 : 0);
})();
