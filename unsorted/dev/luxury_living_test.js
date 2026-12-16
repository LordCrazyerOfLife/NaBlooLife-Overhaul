// luxury_living_test.js (vm, sin jsdom) - Luxury Properties + Luxury Living packs
// Run from unsorted/: node dev/luxury_living_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path");
const vm = require("vm");
const fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const read = (f) => fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", f), "utf8");

function makeSandbox(rand) {
  const store = new Map();
  const seen = { cards: [], said: [], notes: [], choices: [], confirms: [] };
  const w = {
    console,
    Math: Object.assign(Object.create(Math), { random: rand }),
    JSON, Object, Array, String, Number, Boolean, Date, isNaN, Map, Set, Promise,
    setTimeout: (fn) => { return 0; },
    clearTimeout: () => {},
    confirm: (m) => { seen.confirms.push(m); return true; },
  };
  w.window = w;
  w.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    key: (i) => [...store.keys()][i] || null,
    get length() { return store.size; },
  };
  w.state = {
    age: 30, birthYear: 1995, money: 5e8, dead: false, era: null,
    country: "us", first: "Alex", lifeId: "lux-test",
    stats: { Happiness: 60, Health: 80, Looks: 60 },
    cars: [{ price: 300000 }], eliteVehicles: [{ kind: "boats", price: 2000000 }],
    acc: { hat: true, chain: true }, social: { instagram: { subs: 1000, posts: 2, views: 5000, banned: false } },
    luxProps: null, luxLife: null,
  };
  w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  w.renderStats = () => {};
  w.play = () => {};
  w.say = (s) => seen.said.push(s);
  w.CHEV = ""; w.DOTS = ""; w.BACK_ICON = "";
  w.notice = (t, m, cb) => { seen.notes.push([t, m]); if (typeof cb === "function") cb(); };
  w.iosConfirm = (t, m, fn) => { seen.confirms.push(m); fn && fn(); };
  w.jCard = (o) => { seen.cards.push(o); if (o.choices) seen.choices.push(o.choices); };
  const sList = {
    innerHTML: "",
    scrollTop: 0,
    querySelectorAll: () => [],
    insertAdjacentHTML: (pos, html) => { sList.innerHTML += html; },
  };
  w.sList = sList;
  w.sTitle = { textContent: "ACTIVITIES" };
  w.sSub = { style: {} };
  w.sBack = { innerHTML: "", onclick: null };
  w.screen = { classList: { add() {}, remove() {}, contains: () => false } };
  let ageClick = null;
  w.document = {
    getElementById: (id) => (id === "ageBtn" ? { addEventListener: (n, f) => { if (n === "click") ageClick = f; } } : null),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, classList: { add() {} }, append() {}, insertAdjacentHTML() {}, remove() {} }),
    body: { appendChild() {} },
  };
  w.openActivities = () => {};
  w.openAssets = () => {};
  w.SURNAME = "Tester";
  const ctx = vm.createContext(w);
  vm.runInContext(read("luxury-properties.js"), ctx, { filename: "luxury-properties.js" });
  vm.runInContext(read("luxury-living.js"), ctx, { filename: "luxury-living.js" });
  return { w, ctx, seen, ageClick };
}

// ------------------------------------------------------------------ properties
let seed = 42;
const rndSeq = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const A = makeSandbox(rndSeq);
const P = A.ctx.FL_LUX_PROPS;
ok(!!P, "FL_LUX_PROPS exposed");
if (P) {
  ok(P.CATS.length === 11, "11 property categories (got " + P.CATS.length + ")");
  ok(P.CATS.every((c) => c.props.length >= 12), "every category has 12+ properties");
  ok(P.CATS.every((c) => c.sellers.length === 2), "every category has 2 sellers");
  ok(P.AMENITIES.length === 14, "14 amenity rows");
  const asset = (p) => fs.existsSync(path.join(__dirname, "..", p));
  ok(P.CATS.filter((c) => /^luxury\//.test(c.icon)).every((c) => asset(c.icon)), "new property category art exists");
  ok(P.CATS.every((c) => c.props.every((pr) => { const img = P.propImage(c.id, pr.pid); return !img || asset(img); })), "every property photo exists");
  ok(P.AMENITIES.filter((a) => a.icon).every((a) => asset(a.icon)), "new amenity art exists");
  ok(P.AMENITIES.filter((a) => P.amImage(a.id, 1)).every((a) => asset(P.amImage(a.id, 1))), "every amenity photo exists");
  ok(Object.keys(P.PLANS).every((k) => asset(P.planImage(k))), "ownership plan art exists");
  ok(Array.from({ length: 48 }, (_, i) => asset(`cars/supercar-${String(i + 1).padStart(2, "0")}.png`)).every(Boolean), "48 new supercar sprites exist");
  P.roll(true);
  const s = P.S();
  ok(P.CATS.every((c) => (s.listings[c.id] || []).length <= 10), "max 10 listings per category per year");
  ok(P.CATS.every((c) => (s.listings[c.id] || []).every((l) => c.sellers.includes(l.seller))), "each listing uses a seller of its category");
  ok(P.CATS.every((c) => (s.listings[c.id] || []).every((l) => l.price >= l.base)), "listing price includes amenities");
  ok(P.CATS.every((c) => (s.listings[c.id] || []).every((l) => (l.am || []).length <= 8)), "max 8 included amenities");
  ok((s.listings.apartments || []).every((l) => !l.am.includes("guest") && !l.am.includes("courts")), "apartments never include guest house or courts");
  ok((s.listings.penthouses || []).every((l) => !l.am.includes("guest")), "penthouses never include guest house");
  const year1 = JSON.stringify(s.listings);
  P.roll(false);
  ok(JSON.stringify(s.listings) === year1, "listings stay the same within the same year");
  A.w.state.age = 31;
  P.roll(false);
  ok(s.year === 2026, "new year re-rolls listings");
  const listing = s.listings.mansions[0];
  const before = A.w.state.money;
  P.doBuy(listing, P.CAT_BY.mansions);
  ok(A.w.state.money === before - listing.price, "buying deducts the price");
  ok(A.w.state.luxProps.owned.length === 1 && listing.sold, "property owned and listing marked sold");
  ok(A.w.state.luxProps.owned[0].value === listing.price, "owned value equals paid price");
  const owned = A.w.state.luxProps.owned[0];
  const moneyBefore = A.w.state.money;
  P.sell(owned);
  ok(A.w.state.money === moneyBefore + Math.round(listing.price * 0.8), "selling returns 80% of value");
  ok(A.w.state.luxProps.owned.length === 0, "property removed after sale");
  // yearly settle: rent vs upkeep
  P.roll(true);
  const l2 = A.w.state.luxProps.listings.mansions.find((x) => !x.sold);
  P.doBuy(l2, P.CAT_BY.mansions);
  const own2 = A.w.state.luxProps.owned[0];
  own2.rent = true;
  A.w.state.age = 32;
  const m2 = A.w.state.money;
  P.yearly();
  ok(A.w.state.money !== m2, "yearly settle changes money");
  ok(A.w.state.luxProps.lastSettle === 2027, "settle recorded for the new year");
  // plans
  const pl = P.PLANS.dynasty;
  const m3 = A.w.state.money;
  A.w.state.money = pl.setup + 1000;
  P.S().plan = "dynasty";
  const c = P.PLANS.dynasty;
  ok(c.limit === Infinity && c.setup === 2500000 && c.yearly === 400000, "Dynasty plan values");
  A.w.state.money = m3;
  // same options as normal houses + separate amenities tab
  const own3 = A.w.state.luxProps.owned[0];
  A.w.state.money = 1e9;
  P.openOwned(own3.uid);
  ok(/data-lp="party:party"/.test(A.w.sList.innerHTML), "property has Party");
  ok(/data-lp="reno:reno"/.test(A.w.sList.innerHTML), "property has Renovate");
  ok(/data-lp="home:home"/.test(A.w.sList.innerHTML), "property has Live here");
  ok(/data-lp="invite:invite"/.test(A.w.sList.innerHTML), "property has Ask someone to move in");
  ok(/data-lp="amen:amen"/.test(A.w.sList.innerHTML), "property has Amenities tab");
  own3.am = [];
  own3.projects = [];
  P.openAmenities(own3);
  ok(/data-lp="reno:infpool"/.test(A.w.sList.innerHTML), "amenities tab lists the infinity pool");
  ok(/2 years/.test(A.w.sList.innerHTML), "infinity pool takes 2 years");
  const beforeBuild = own3.am.length;
  P.renovate(own3, P.AM_BY.infpool);
  ok(own3.projects.length === 1 && own3.am.length === beforeBuild, "long amenity starts a project");
  A.w.state.age = 34;
  P.completeProjects(own3);
  ok(own3.am.includes("infpool") && own3.projects.length === 0, "project completes after 2 years");
  const beforeParty = A.w.state.money;
  P.houseParty(own3);
  ok(own3.partyAt === 34 && A.w.state.money < beforeParty, "party costs money and is logged");
  P.liveHere(own3);
  ok(P.isLuxHome(own3), "Live here sets the luxury home");
  A.w.state.friends = [{ name: "Ana", rel: 80, dead: false }];
  P.inviteToLux(own3);
  ok(own3.residents.includes("Ana"), "friend moves in");
  const beforeReno = P.valueOf(own3);
  P.renovateLux(own3);
  ok(P.valueOf(own3) > beforeReno, "renovation raises value");
  own3.value = undefined;
  own3.am = [];
  own3.projects = [];
  P.renovate(own3, P.AM_BY.gym);
  ok(P.valueOf(own3) === own3.base + P.AM_BY.gym.value, "instant amenity adds value once");
  own3.value = undefined;
  own3.am = [];
  own3.projects = [{ id: "infpool", name: "Infinity pool", doneYear: A.w.state.birthYear + A.w.state.age }];
  P.completeProjects(own3);
  ok(P.valueOf(own3) === own3.base + P.AM_BY.infpool.value, "completed amenity adds value once");
  own3.am = null;
  ok(Array.isArray(P.S().owned[0].am), "old amenity data is normalized");
  P.liveHere(own3);
  P.sell(own3);
  ok(!P.S().homeUid, "selling the luxury home clears homeUid");
}

// ------------------------------------------------------------------ luxury living
let seed2 = 7;
const r2 = () => { seed2 = (seed2 * 1103515245 + 12345) % 2147483648; return seed2 / 2147483648; };
const B = makeSandbox(r2);
const LL = B.ctx.FL_LUX_LIVING;
ok(!!LL, "FL_LUX_LIVING exposed");
if (LL) {
  ok(LL.NIGHT.length === 17, "17 nightlife/experience entries (got " + LL.NIGHT.length + ")");
  ok(LL.TRAVEL.length === 12, "12 travel entries");
  ok(LL.MEMBERSHIPS.length === 9, "9 memberships");
  ok(LL.STAFF_ROLES.length === 11, "11 staff roles");
  ok(LL.STAFF_PACKAGES.length === 3, "3 staff packages");
  ok(LL.COLLECT_CATS.length === 10, "10 collectible categories");
  ok(LL.EVENTS.length === 11, "11 event types");
  // membership + NPC meeting
  B.w.state.money = 5e8;
  B.w.state.luxLife = { memberships: { golf: { since: 2025 } }, membershipsLoaded: true };
  const names = LL.meetFromClubs(2);
  ok(names.length >= 1, "clubs introduce NPCs");
  const l = LL.S();
  ok(Object.keys(l.npcs).length >= 1, "NPC memories stored");
  // staff
  l.staff.packages.small = true;
  l.staff.roles.trainer = true;
  const sal = B.ctx.FL_LUX_LIVING.costs().items["Staff salaries"];
  ok(sal === 140000 + 60000, "staff salaries add package + individual (got " + sal + ")");
  // collectibles and yearly value change
  l.collectibles.push({ uid: 1, cat: "watches", itemId: "watches-0", name: "Patek Grand Complication", buy: 420000, value: 420000, boughtYear: 2025 });
  const y = B.w.state.birthYear + B.w.state.age;
  const c = LL.settle();
  ok(!!c && c.total > 0, "yearly rich life costs are charged");
  ok(l.collectibles[0].value !== 420000, "collectible value changes each year");
  // social sharing gives likes/comments/followers
  const acc = B.w.state.social.instagram;
  const bSubs = acc.subs;
  const res = LL.shareSocial({ text: "My trip", shared: 0 });
  ok(res.followers > 0 && res.likes > 0 && res.comments > 0, "sharing gives followers, likes and comments");
  ok(acc.subs > bSubs, "social account followers increase");
  ok(l.social.likes > 0 && l.social.comments > 0, "social totals stored");
  // event with NPC memory
  const ev = LL.EVENTS.find((e) => e.id === "private-dinner");
  const evRes = LL.attendEvent(ev, "Victoria Sterling", true);
  ok(Array.isArray(evRes) && evRes.includes("Victoria Sterling"), "event guests include the host NPC");
  ok(!!l.npcs["Victoria Sterling"], "NPC remembers the event");
  ok(l.events.length === 1, "event logged");
  // era gate
  B.w.state.era = "1800s";
  B.w.state.birthYear = 1800;
  B.w.state.age = 30;
  ok(!!LL.avail({ from: 1950, noOldEra: true }), "modern luxury is unavailable in 1800s");
  // Assets rows
  B.w.sTitle.textContent = "ASSETS";
  B.w.openAssets();
  ok(/assetLuxProps/.test(B.w.sList.innerHTML), "Luxury Properties row on Assets");
  ok(/assetLuxCollect/.test(B.w.sList.innerHTML), "Luxury Collection row on Assets");
}

if (fails) {
  console.log("FALLAS " + fails);
  process.exit(1);
}
console.log("TODO OK luxury_properties + luxury_living");
