// luxury_test.js (vm, sin jsdom) - Luxury hub: una sola entrada con Off-Road e Island Estate
// Run from unsorted/:  node dev/luxury_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"),
  vm = require("vm"),
  fs = require("fs");
let fails = 0;
const ok = (c, m) => {
  if (!c) {
    fails++;
    console.log("FAIL " + m);
  }
};

const read = (f) => fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", f), "utf8");
const files = ["offroad-data.js", "offroad.js", "island-estate.js"];

// fresh sandbox per scenario (deleting from a contextified object does not stick)
function boot(load) {
  const w = { console, Math, JSON, Object, Array, String, Number, Boolean, Date, isNaN, Map, Set };
  const seen = { acts: 0, play: 0 };
  w.window = w;
  w.setTimeout = () => 0;
  w.state = { age: 30, money: 1e8, dead: false };
  w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  w.notice = () => {};
  w.jCard = () => {};
  w.play = () => {};
  w.say = () => {};
  w.CHEV = "";
  w.DOTS = "";
  w.BACK_ICON = "";
  w.sList = {
    innerHTML: "",
    scrollTop: 0,
    querySelector: () => null,
    querySelectorAll: () => [],
    insertAdjacentHTML: () => {},
  };
  w.sTitle = { textContent: "ACTIVITIES" };
  w.sBack = { innerHTML: "", onclick: null };
  w.screen = { classList: { add() {}, remove() {}, contains: () => false } };
  w.document = {
    getElementById: (id) => (id === "ageBtn" ? { addEventListener() {} } : null),
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  w.play = () => seen.play++;
  w.openActivities = function () {
    seen.acts++;
  };
  const ctx = vm.createContext(w);
  load.forEach((f) => vm.runInContext(read(f), ctx, { filename: f }));
  vm.runInContext(read("luxury.js"), ctx, { filename: "luxury.js" });
  return { w, ctx, seen };
}

// ---------------------------------------------------------------- one hub, both features
const { w, ctx, seen } = boot(files);
const L = ctx.FL_LUXURY;
ok(L && typeof L.open === "function", "luxury hub exposed");
if (!L) {
  console.log("FALLAS " + fails);
  process.exit(1);
}
ok(typeof ctx.FL_OFFROAD.open === "function", "offroad reachable from the hub");
ok(typeof ctx.FL_ISLAND_ESTATE.open === "function", "island estate reachable from the hub");

L.open();
ok(w.sTitle.textContent === "LUXURY", "menu is titled LUXURY (got " + w.sTitle.textContent + ")");
ok(/data-lux="offroad"/.test(w.sList.innerHTML), "menu lists Off-Road");
ok(/data-lux="island"/.test(w.sList.innerHTML), "menu lists Private Island");
ok(!/class="sec">Premium Activities/.test(w.sList.innerHTML), "menu is not a second Activities section");
w.sBack.onclick();
ok(seen.acts > 0, "back goes to Activities");

// ---------------------------------------------------------------- no separate entry points left
const off = read("offroad.js"),
  est = read("island-estate.js");
ok(!/flOffroadRow/.test(off), "offroad no longer adds its own Activities row");
ok(!/islandEstateRow/.test(est), "island estate no longer adds its own Assets row");
ok(/FL_LUXURY/.test(off) && /FL_LUXURY/.test(est), "both screens return to the hub");

// ---------------------------------------------------------------- without the packs
const bare = boot([]);
bare.ctx.FL_LUXURY.open();
ok(!/data-lux=/.test(bare.w.sList.innerHTML), "empty hub when the packs are off");
ok(/Turn on the Off-Road and Island Estate packs/.test(bare.w.sList.innerHTML), "empty hub explains what to turn on");

// ---------------------------------------------------------------- registered as one pack
const packs = fs.readFileSync(path.join(__dirname, "..", "..", "scripts", "tools", "content-packs.js"), "utf8");
ok(/id: "luxury"/.test(packs), "content-packs.js has the luxury pack");
ok(!/id: "offroad"/.test(packs) && !/id: "island-estate"/.test(packs), "no separate offroad/island-estate packs left");
for (const dep of ["offroad-data.js", "offroad.js", "island-estate.js"]) ok(packs.includes(dep), "luxury pulls in " + dep);

console.log(fails ? "FALLAS " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
