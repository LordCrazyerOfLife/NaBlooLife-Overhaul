// Remote Android launcher (repo /launcher/ -> https://www.nabloolife.com/launcher/) checks:
// launcher behaviour in jsdom, fallback chain + origin guards in MainActivity.java, and the workflows.
// Run: node unsorted/dev/remote_launcher_test.js
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const root = path.resolve(__dirname, "../..");
const dir = path.join(root, "launcher");
const fallbackDir = path.join(root, "webview-app/android/app/src/main/assets/launcher");
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const cssSrc = fs.readFileSync(path.join(dir, "style.css"), "utf8");
const configSrc = fs.readFileSync(path.join(dir, "config.js"), "utf8");
const scriptSrc = fs.readFileSync(path.join(dir, "launcher.js"), "utf8");
const fbHtml = fs.readFileSync(path.join(fallbackDir, "index.html"), "utf8");
const fbCss = fs.readFileSync(path.join(fallbackDir, "launcher.css"), "utf8");
const java = fs.readFileSync(path.join(root, "webview-app/android/app/src/main/java/com/nabloolife/webview/MainActivity.java"), "utf8");
const wf = (n) => fs.readFileSync(path.join(root, ".github/workflows", n), "utf8");
const prepareWww = fs.readFileSync(path.join(root, "mobile/prepare-www.mjs"), "utf8");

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
    url: "https://www.nabloolife.com/launcher/index.html?app=1",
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
  // ------------------------------------------------ files and structure
  ok(html.includes('href="style.css"') && html.includes('src="config.js"') && html.includes('src="launcher.js"'), "remote index.html uses style.css, config.js and launcher.js");
  ok(html.includes('id="enterBtn"') && html.includes("CLICK ENTER TO GO IN"), "ENTER button kept");
  ok(cssSrc.length > 1000 && cssSrc.includes(".l-enter"), "style.css has the launcher design");
  ok(fbHtml.includes('href="launcher.css"') && fbHtml.includes('src="launcher-config.js"'), "packaged fallback keeps its own file names");
  const emoji = /\p{Extended_Pictographic}/u;
  ok(!emoji.test(html.replace(/<!--[\s\S]*?-->/g, "")) && !emoji.test(cssSrc) && !emoji.test(scriptSrc.replace(/\/\/[^\n]*/g, "")) && !emoji.test(configSrc.replace(/\/\/[^\n]*/g, "")), "remote launcher has no emoji");
  ok(configSrc.includes('statusUrl: "status.json"') && configSrc.includes("https://www.nabloolife.com/game.html?local=1") && configSrc.includes("offline/update.json"), "config.js keeps statusUrl, gameUrl and updateUrl");
  ok(configSrc.includes("storageBytes: 485191815") && configSrc.includes("changelog: ["), "config.js keeps storage size and changelog");
  ok(fbCss === cssSrc, "fallback css and remote style.css have the same design");

  // ------------------------------------------------ MainActivity.java (static)
  ok(/HOST = "www\.nabloolife\.com"/.test(java) && /SITE_HOST = "nabloolife\.com"/.test(java), "only the NaBlooLife hosts are allowed");
  ok(/REMOTE_LAUNCHER_DIR = "\/launcher\/"/.test(java) && /LAUNCHER_BASE = "https:\/\/" \+ HOST \+ REMOTE_LAUNCHER_DIR/.test(java) && /START_URL = LAUNCHER_BASE \+ "index\.html\?app=1"/.test(java), "START_URL is https://www.nabloolife.com/launcher/index.html?app=1");
  const serveFn = java.slice(java.indexOf("private WebResourceResponse serveRemoteLauncher"), java.indexOf("private static WebResourceResponse bytesResponse"));
  const iRemote = serveFn.indexOf("launcherRemote.get(name)");
  const iCache = serveFn.indexOf("readLauncherCache(name)");
  const iAsset = serveFn.indexOf("readAsset(assetNameFor(name))");
  ok(iRemote >= 0 && iCache > iRemote && iAsset > iCache, "fallback order: remote -> cached remote copy -> packaged fallback");
  ok(/launcherCacheDir = new File\(getFilesDir\(\), "launcher-cache"\)/.test(java), "launcher cache lives in filesDir/launcher-cache");
  ok(/new File\(bundleDir, "www\.next"\)/.test(java) && /new File\(bundleDir, "www\.old"\)/.test(java) && /unzip\(in, next\)/.test(java) && /writeVersion\(version\)/.test(java), "game www.zip download/extract/swap/version kept, separate from the launcher cache");
  ok(/saveLauncherCache/.test(java) && /launcher-cache" \+ "\.next"/.test(java) === false && /\.getName\(\) \+ "\.next"/.test(java) && /\.getName\(\) \+ "\.old"/.test(java), "launcher cache is written to a temp folder and swapped in (no partial cache)");
  ok(/validLauncherFile/.test(java) && /contains\("enterBtn"\)/.test(java) && /contains\("FL_LAUNCHER"\)/.test(java) && /contains\("LAUNCHER_CONFIG"\)/.test(java), "downloaded/cached launcher files are validated before use");
  ok(/fetchLauncherFile/.test(java) && /"redirect outside the launcher"/.test(java) && /"https"\.equalsIgnoreCase\(next\.getProtocol\(\)\)/.test(java) && /HOST\.equalsIgnoreCase\(next\.getHost\(\)\)/.test(java), "remote fetch only follows https redirects inside www.nabloolife.com/launcher/");
  ok(/handleNavigation/.test(java) && /shouldOverrideUrlLoading/.test(java) && /isSiteHost\(u\.getHost\(\)\)\) return !scheme\.equalsIgnoreCase\("https"\)/.test(java) && /Intent\.ACTION_VIEW/.test(java), "only our https site loads in the WebView; other links open in the system browser");
  ok(/onReceivedError/.test(java) && /isForMainFrame\(\)/.test(java) && /offlinePage\(\)/.test(java), "failed main page load shows the offline page (no blank screen)");
  ok(/addJavascriptInterface\(new NativeBridge\(\), "FLNative"\)/.test(java) && /public String saveToDownloads\(/.test(java), "FLNative save export kept");
  ok(/if \(trustedHost == null\) return "ERR:not allowed from this page";/.test(java) && /trustedHost = hostOf\(url\)/.test(java), "FLNative only answers on our own https pages");
  ok(/onShowFileChooser/.test(java) && /REQ_FILE/.test(java) && /ACTION_OPEN_DOCUMENT/.test(java), "file picker kept");
  ok(/setJavaScriptEnabled\(true\)/.test(java) && /setDomStorageEnabled\(true\)/.test(java) && /setAllowFileAccess\(false\)/.test(java) && /LOAD_DEFAULT/.test(java), "WebView configuration kept");
  ok(/ServiceWorkerController\.getInstance\(\)\.setServiceWorkerClient/.test(java), "service worker requests still use the same handler");
  ok(/path\.equals\(LAUNCHER_DIR \+ "status\.json"\) \|\| path\.equals\(REMOTE_LAUNCHER_DIR \+ "status\.json"\)/.test(java), "status.json answered for /__launcher/ and /launcher/");
  ok(/path\.startsWith\(LAUNCHER_DIR\)/.test(java) && /serveAsset\(path\.substring\(LAUNCHER_DIR\.length\(\)\)\)/.test(java), "old /__launcher/ packaged path still served");
  ok(/"Cache-Control", "no-cache, no-store, must-revalidate"/.test(java), "served launcher files are never cached stale");
  ok(/catch \(Exception e\) \{\s*\/\/ remote launcher unavailable/.test(java) && /launcherMode = "asset"/.test(java), "remote failure falls back to cache or packaged assets");
  ok(/String t = new String\(b, StandardCharsets\.UTF_8\)/.test(java) && /size\(\) > 512 \* 1024/.test(java), "remote files are size-limited");

  // ------------------------------------------------ workflows
  const apk = wf("webview-app.yml");
  const apkPaths = apk.slice(apk.indexOf("on:"), apk.indexOf("permissions:"));
  ok(apkPaths.includes("webview-app/**") && !apkPaths.includes("launcher/**"), "APK workflow does not run for launcher/** changes");
  const lw = wf("launcher.yml");
  ok(lw.includes('- "launcher/**"') && !/gradle|assembleRelease|xcodebuild/.test(lw), "launcher workflow triggers on launcher/** and never builds an APK");
  ok(lw.includes("https://www.nabloolife.com/launcher") && lw.includes("sha256sum") && lw.includes("style.css") && lw.includes("config.js"), "launcher workflow verifies the live URL matches the pushed files");
  ok(wf("offline-bundle.yml").includes('- "launcher/**"') && wf("build-all.yml").includes('- "launcher/**"'), "www.zip / desktop workflows ignore launcher-only changes");
  ok(prepareWww.includes('"launcher"') && /SKIP_DIRS = new Set\(\[[^\]]*"launcher"/.test(prepareWww), "prepare-www keeps the launcher folder out of the game bundle");
  let yamlOk = null;
  try {
    const r = require("child_process").spawnSync("python", ["-c", "import yaml,sys; [yaml.safe_load(open(f,encoding='utf-8')) for f in sys.argv[1:]]", "webview-app.yml", "launcher.yml", "offline-bundle.yml", "build-all.yml"], { cwd: path.join(root, ".github/workflows"), encoding: "utf8" });
    if (r.status === 0) yamlOk = true;
    else if (/No module named yaml|can't open file|not recognized/i.test(r.stderr || "")) yamlOk = null;
    else { yamlOk = false; console.log(r.stderr); }
  } catch { yamlOk = null; }
  if (yamlOk === null) console.log("skip - PyYAML not available, workflow YAML syntax not parsed");
  else ok(yamlOk, "workflow YAML files parse");

  // ------------------------------------------------ launcher behaviour (remote copy)
  {
    const { w, errors } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "3.0.7", local: true });
      if (u.includes("update.json")) return jsonRes({ version: "3.0.7" });
      return jsonRes({});
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "ok" && el.textContent.includes("UP TO DATE"), "remote launcher: matching version shows UP TO DATE");
    ok(w.document.getElementById("buildState").textContent.includes("3.0.7 Build"), "remote launcher: build shows the downloaded copy version");
    ok(errors.length === 0, "remote launcher: no boot errors");
  }
  {
    const { w } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "3.0.7", local: true });
      if (u.includes("update.json")) return jsonRes({ version: "3.0.9" });
      return jsonRes({});
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "update" && el.textContent.includes("UPDATE AVAILABLE"), "remote launcher: newer version shows UPDATE AVAILABLE");
  }
  {
    const { w } = await makeDom(async (url) => {
      const u = String(url);
      if (u.includes("status.json")) return jsonRes({ version: "", local: false });
      if (u.includes("update.json")) return jsonRes({ version: "3.0.9" });
      return jsonRes({});
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "unavailable" && !el.textContent.includes("UP TO DATE"), "remote launcher: no local copy shows UNAVAILABLE");
    ok(w.document.getElementById("buildState").textContent.includes("APK Build"), "remote launcher: build falls back to the config label");
  }
  {
    // offline: status fails (native endpoint absent) -> still renders, storage + changelog still work
    const { w, errors } = await makeDom(async () => {
      throw new Error("offline");
    });
    await w.FL_LAUNCHER.checkUpdate();
    const el = w.document.getElementById("updateState");
    ok(el.dataset.state === "unavailable" && w.document.getElementById("storageState").dataset.state === "ok", "remote launcher offline: UNAVAILABLE but UI renders with storage");
    ok(w.document.querySelectorAll("#changesList li").length === w.LAUNCHER_CONFIG.changelog.length, "remote launcher offline: changelog rendered");
    ok(errors.length === 0, "remote launcher offline: no script errors");
  }
  {
    // ENTER opens the game once and ignores double taps / Enter key repeats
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
    btn.click();
    w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await wait(60);
    const navs = errors.filter((m) => /Not implemented: navigation/i.test(m)).length;
    ok(gameFetches === 1 && navs === 1 && w.FL_LAUNCHER.entered === true, "remote launcher: ENTER opens the game once (fetches=" + gameFetches + ", navs=" + navs + ")");
  }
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
    ok(btn.disabled === false && hint.classList.contains("is-error") && hint.textContent.includes("Could not start the game"), "remote launcher: missing game shows an error and re-enables ENTER");
  }

  console.log(fails ? fails + " FAIL" : "ALL OK");
  process.exit(fails ? 1 : 0);
})();
