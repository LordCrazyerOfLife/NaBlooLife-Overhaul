// commodities_test.js (vm, sin jsdom) - Metals & Minerals market
// Run from unsorted/:  node dev/commodities_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path"), vm = require("vm"), fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const w = { console, Math, Date, JSON, Object, Array, String, Number, Set, isNaN };
w.window = w; w.global = w; w.document = { getElementById: () => ({ addEventListener() {} }), body: null };
vm.createContext(w);
// the real tables live in scripts/core/15-*.js; stub the same shape and the same priceAt
vm.runInContext(`
  window.priceAt = (e, t) => { if (t <= e[0][0]) return e[0][1]; for (let a = 1; a < e.length; a++) if (t <= e[a][0]) { const [o, n] = e[a - 1], [s, r] = e[a]; return n + ((r - n) * (t - o)) / (s - o); } return e[e.length - 1][1]; };
  window.ORE_PRICE = { gold: [[1975,161],[2000,279],[2020,1770],[2026,4000]], silver: [[1975,4.2],[2000,5],[2020,20.5],[2026,48]], copper: [[1980,1],[2000,0.82],[2026,4.3]] };
`, w);
w.state = { age: 20, birthYear: 2006, money: 500000, country: "us", stats: {} };
w.usd = (n) => "$" + Math.round(n).toLocaleString("en-US"); w.renderStats = () => {}; w.play = () => {}; w.say = () => {};
w.setTimeout = (f) => { try { f(); } catch (e) {} return 0; };
w.notice = () => {};
const src = fs.readFileSync(path.resolve(__dirname, "..", "..", "mod", "content-packs", "commodities.js"), "utf8");
w.openAssets = () => {}; w.sList = {}; // boot() needs these to exist; the DOM part is not exercised here
vm.runInContext(src, w, { filename: "commodities.js" });
const F = w.FL_CMD;
ok(!!F, "FL_CMD loaded");
ok(F.ensure(), "ensure ok");
ok(Math.abs(F.price("gold", 2026) - 4000) < 1, "gold 2026 = table");
ok(F.price("platinum", 2026) === 1500 && F.price("lithium", 2022) === 70000, "own tables");

// future drift: many independent lives, 40 years each, median should be above 2026 for every commodity
const keys = F.list.map((c) => c.k);
const up = {}, hi = {};
keys.forEach((k) => { up[k] = 0; hi[k] = 0; });
const N = 300;
for (let i = 0; i < N; i++) {
  w.state = { age: 20, birthYear: 2026 + 20 - 20 + 20, money: 1e6, country: "us", stats: {} }; // year 2046 at age 20 -> sims 2027..2046
  w.state.birthYear = 2026;
  w.state.age = 40; // 2066
  F.ensure();
  keys.forEach((k) => { const p0 = F.price(k, 2026), p1 = F.price(k, 2066); if (p1 > p0) up[k]++; hi[k] += Math.log(p1 / p0); });
}
keys.forEach((k) => ok(up[k] / N > 0.7, `${k} rises over 40 years in most lives: ${up[k] / N}`));
ok(hi.gold / N > 1.2 && hi.gold / N < 4, "gold avg log growth 40y ~ 2.2: " + (hi.gold / N).toFixed(2));

// the shared tables are extended and reset between lives
w.state = { age: 10, birthYear: 2026, money: 0, country: "us", stats: {} };
F.ensure();
const tbl = w.ORE_PRICE.gold;
ok(tbl[tbl.length - 1][0] === 2036, "gold table ends at 2036, got " + tbl[tbl.length - 1][0]);
w.state = { age: 0, birthYear: 2000, money: 0, country: "us", stats: {} };
F.ensure(); F.sync();
ok(w.ORE_PRICE.gold[w.ORE_PRICE.gold.length - 1][0] === 2026, "new life drops the old simulated years");
ok(F.price("gold", 2030) === 4000, "new life: no future points yet");

// years only simulated once (stable on reload)
w.state = { age: 30, birthYear: 2026, money: 0, country: "us", stats: {} };
F.ensure(); const p1 = F.price("gold", 2050); F.ensure(); F.sync();
ok(F.price("gold", 2050) === p1, "prices stable");

// buy / sell
w.state = { age: 30, birthYear: 2000, money: 100000, country: "us", stats: {} };
F.ensure();
let r = F.buy("gold", 10000);
ok(r.ok && Math.abs(w.state.money - 90000) < 1e-6, "buy spends cash");
ok(Math.abs(r.u - 10000 / (F.price("gold") * 1.01)) < 1e-9, "buy units with 1% premium");
const worth0 = F.worth();
ok(worth0 > 9500 && worth0 < 10000, "worth after buying (spread) " + worth0);
r = F.sell("gold", 0.5);
ok(r.ok && w.state.money > 90000 && w.state.money < 96000, "sell half: " + w.state.money);
r = F.sell("gold", 1);
ok(r.ok && F.worth() === 0, "sell all");
ok(!F.sell("gold", 1).ok, "cannot sell what you do not hold");
ok(!F.buy("gold", 1e9).ok, "not enough cash");
w.state.age = 15;
ok(!F.buy("silver", 100).ok, "under 18 cannot buy");
w.state.age = 30; w.state.birthYear = 1960; // 1990: gold legal for sure, lithium offered
ok(F.buy("lithium", 1000).ok, "lithium available in 1990");
w.state.birthYear = 1950; // year 1980: lithium not offered yet
ok(!F.buy("lithium", 1000).ok && F.buy("copper", 1000).ok, "availability by year");
w.state.era = "1800s";
ok(!F.buy("copper", 100).ok, "not in the 1800s era (old system there)");
console.log(fails ? fails + " FALLAS" : "TODO OK");
process.exit(fails ? 1 : 0);
