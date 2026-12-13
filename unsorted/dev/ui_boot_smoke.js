// Boots the new shell (game.html) in jsdom and clicks the main UI paths, printing JS errors.
// Layout is not emulated by jsdom: this only checks that the UI code runs without exceptions.
const path = require("node:path");
const { JSDOM, VirtualConsole } = require(path.resolve(__dirname, "../../node_modules/jsdom"));

const root = path.resolve(__dirname, "../..");
const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.message || e)));
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));

const dom = new JSDOM(require("node:fs").readFileSync(path.join(root, "game.html"), "utf8"), {
  // the document is the shell at the repo root: <base href="unsorted/"> resolves against this URL
  url: "file:///" + root.replace(/\\/g, "/") + "/game.html",
  runScripts: "dangerously",
  resources: "usable",
  pretendToBeVisual: true,
  virtualConsole: vc,
});

const { window } = dom;
window.addEventListener("error", (e) => errors.push("window.onerror: " + e.message));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await wait(6000);
  const doc = window.document;
  const click = (sel) => {
    const el = doc.querySelector(sel);
    if (!el) return errors.push("missing element: " + sel);
    try {
      el.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
    } catch (e) {
      errors.push("click " + sel + ": " + e.message);
    }
  };
  const paths = ["[data-tab='Occupation']", "[data-tab='Assets']", "[data-tab='Relationships']", "[data-tab='Activities']", "#sBack", ".menu-btn"];
  for (const p of paths) {
    click(p);
    await wait(500);
  }
  console.log("title:", doc.title, "body chars:", doc.body ? doc.body.innerHTML.length : 0);
  console.log("elements: .tab", doc.querySelectorAll(".tab").length, ".row", doc.querySelectorAll(".row").length, "#log", !!doc.getElementById("log"));
  console.log("booted:", typeof window.FL !== "undefined" || typeof window.state !== "undefined");
  console.log("errors:", errors.length);
  for (const e of errors.slice(0, 20)) console.log(" -", String(e).slice(0, 220));
  dom.window.close();
  process.exit(0);
})();
