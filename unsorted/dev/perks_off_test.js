// node dev/perks_off_test.js : money perks (piggy, neko, pixie) start paused (Node, fake DOM/localStorage)
const fs = require("fs"), vm = require("vm"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../../mod/content-packs/perks.js"), "utf8");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } else console.log("OK", m); };

function boot(store, state) {
  const handlers = [];
  const btn = { addEventListener: (ev, fn) => handlers.push(fn) };
  const ctx = {
    console, setTimeout: (fn) => { fn(); return 0; },
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
    document: { readyState: "complete", getElementById: (id) => (id === "ageBtn" ? btn : null), addEventListener: () => {} },
    state,
    usd: (n) => "$" + n,
    say: () => {},
    renderStats: () => {},
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const age = () => handlers.forEach((fn) => fn());
  return { ctx, P: ctx.FL_PERKS, age };
}

// 1) New device, owns every money perk plus Aura Ring
const store = { "bitlifepp-owned": JSON.stringify(["piggy", "neko", "pixie", "aura"]) };
let state = { money: 10000, stats: {}, family: [], cars: [], dead: false };
let { P, age } = boot(store, state);
ok(P.owned("piggy") && P.owned("neko") && P.owned("pixie"), "money perks are still owned");
ok(P.isOff("piggy") && P.isOff("neko") && P.isOff("pixie"), "money perks are paused by default");
ok(!P.isOff("aura") && P.owns("aura"), "non-money perk stays active");
ok(!P.owns("piggy") && !P.owns("neko") && !P.owns("pixie"), "owns() is false for paused money perks");
age();
ok(state.money === 10000, "birthday does not pay money perks while paused");
ok(state.stats.Looks === 4, "other perks (Aura) still work");

// 2) Enable Golden Piggy Bank: yearly interest works and only its own perk turns on
P.toggle("piggy");
ok(P.owns("piggy") && P.isOff("neko") && P.isOff("pixie"), "turning piggy on leaves the other money perks paused");
age();
ok(state.money === 10500, "piggy interest (min $500) is paid after enabling it");

// 3) Reload: piggy stays enabled, the other money perks stay paused
({ P, age } = boot(store, { money: 20000, stats: { Looks: 10 }, family: [], cars: [], dead: false }));
ok(P.owns("piggy") && !P.isOff("piggy"), "enabled piggy stays enabled after reload");
ok(!P.owns("neko") && !P.owns("pixie") && P.isOff("neko") && P.isOff("pixie"), "neko and pixie stay paused after reload");

// 4) Existing device that already paused another perk keeps that perk paused and adds the money ones
const store2 = { "bitlifepp-owned": JSON.stringify(["piggy", "aura"]), "fl-perks-off": JSON.stringify(["aura"]) };
({ P } = boot(store2, { money: 1000, stats: {}, dead: false }));
ok(P.isOff("aura") && P.isOff("piggy"), "existing paused perks are kept and money perks added");
ok(JSON.parse(store2["fl-perks-off"]).includes("aura") && JSON.parse(store2["fl-perks-off"]).includes("neko"), "paused list saved once");

console.log(fails ? `FALLAS: ${fails}` : "TODO OK");
process.exit(fails ? 1 : 0);
