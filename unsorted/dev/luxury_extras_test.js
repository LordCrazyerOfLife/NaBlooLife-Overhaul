// luxury_extras_test.js (vm, sin jsdom) - Luxury extras: spa, charity, relojes, fiestas y customizaciones
// Run from unsorted/:  node dev/luxury_extras_test.js | grep -i "FAIL\|TODO\|FALLAS"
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

// rows come back from the last innerHTML, so the test can click them like the screen does
function fakeList() {
  const list = {
    _html: "",
    scrollTop: 0,
    _rows: [],
    set innerHTML(v) {
      this._html = String(v);
      this._rows = [];
      const re = /data-([a-z-]+)="([^"]*)"/g;
      let m;
      while ((m = re.exec(this._html))) {
        const before = this._html.slice(Math.max(0, m.index - 80), m.index);
        this._rows.push({
          attr: m[1],
          val: m[2],
          dis: /class="row dis"/.test(before),
          onclick: null,
        });
      }
    },
    get innerHTML() {
      return this._html;
    },
    querySelector: () => null,
    querySelectorAll(sel) {
      const m = /\[data-([a-z-]+)\]/.exec(sel);
      if (!m) return [];
      return this._rows
        .filter((r) => r.attr === m[1])
        .map((r) => ({
          dataset: { [m[1].replace(/-(\w)/g, (_, c) => c.toUpperCase())]: r.val },
          getAttribute: (n) => (n === `data-${r.attr}` ? r.val : null),
          classList: { contains: (c) => c === "dis" && r.dis },
          onclick: () => r.onclick && r.onclick(),
          set onclick(fn) {
            r.onclick = fn;
          },
          get onclick() {
            return r.onclick;
          },
        }));
    },
    insertAdjacentHTML: () => {},
  };
  return list;
}

function boot() {
  // fixed dice so a night always takes the same route: meets the famous person, no blackout, no stray events
  const w = {
    console,
    Math: Object.assign(Object.create(Math), { random: () => 0.5 }),
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Date,
    isNaN,
    Map,
    Set,
  };
  const seen = { fx: [], cards: [], said: [], notes: [] };
  w.window = w;
  w.setTimeout = () => 0;
  w.state = {
    age: 30,
    birthYear: 1996,
    money: 1e9,
    dead: false,
    stats: { Happiness: 50, Health: 50, Looks: 50, Karma: 50 },
    cars: [],
    friends: [],
  };
  w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  w.fx = (o) => seen.fx.push(o);
  w.renderStats = () => {};
  w.play = () => {};
  w.say = (s) => seen.said.push(s);
  w.notice = (t, m, cb) => {
    seen.notes.push(t);
    if (typeof cb === "function") cb();
  };
  w.jCard = (o) => seen.cards.push(o);
  w.CHEV = "";
  w.DOTS = "";
  w.BACK_ICON = "";
  w.sList = fakeList();
  w.sTitle = { textContent: "" };
  w.sSub = { style: {} };
  w.sBack = { innerHTML: "", onclick: null };
  w.screen = { classList: { add() {}, remove() {}, contains: () => false } };
  const listeners = {};
  w.document = {
    getElementById: (id) => (id === "ageBtn" ? { addEventListener: (n, f) => (listeners[n] = f) } : null),
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  w.openActivities = () => {};
  const ctx = vm.createContext(w);
  ["luxury-extras.js", "luxury.js"].forEach((f) => vm.runInContext(read(f), ctx, { filename: f }));
  const click = (attr, val) => {
    const el = w.sList.querySelectorAll(`[data-${attr}]`).find((r) => r.getAttribute(`data-${attr}`) === val);
    ok(!!el, `row data-${attr}="${val}" exists`);
    if (el) el.onclick();
    return el;
  };
  const lastCard = () => seen.cards[seen.cards.length - 1];
  const choose = (re) => {
    const c = lastCard();
    const i = c.choices.findIndex((ch) => re.test(ch[0]));
    ok(i >= 0, `card "${c.title}" has a choice matching ${re}`);
    if (i >= 0) c.choices[i][1]();
  };
  return { w, ctx, seen, click, choose, lastCard, listeners };
}

const { w, ctx, seen, click, choose, lastCard, listeners } = boot();
const X = ctx.FL_LUXURY_EXTRA;
ok(!!X, "luxury extras exposed");
if (!X) {
  console.log("FALLAS " + fails);
  process.exit(1);
}
ok(ctx.FL_LUXURY && typeof ctx.FL_LUXURY.open === "function", "luxury hub still loads with the extras");

// ---------------------------------------------------------------- catalogs and their art
ok(X.SPAS.length === 12, "12 spa rooms (got " + X.SPAS.length + ")");
ok(X.WATCHES.length === 6, "6 exotic watches (got " + X.WATCHES.length + ")");
ok(X.PARTIES.length === 8, "8 parties (got " + X.PARTIES.length + ")");
ok(X.CUSTOMS.length === 8, "8 car customizations (got " + X.CUSTOMS.length + ")");
ok(X.ORGS.length >= 10, "enough charities to rotate through");
for (const s of X.SPAS) {
  ok(fs.existsSync(path.join(__dirname, "..", s.img)), `spa image exists: ${s.img}`);
  ok(Number(s.cost) > 0 && (s.happy || s.health || s.looks || s.smarts), `spa room ${s.id} has a price and an effect`);
}
for (const wt of X.WATCHES) ok(fs.existsSync(path.join(__dirname, "..", wt.img)), `watch image exists: ${wt.img}`);
for (const p of X.PARTIES) ok(fs.existsSync(path.join(__dirname, "..", p.icon)), `party icon exists: ${p.icon}`);
for (const c of X.CUSTOMS) ok(fs.existsSync(path.join(__dirname, "..", c.icon)), `custom icon exists: ${c.icon}`);

// ---------------------------------------------------------------- the hub lists all five
ctx.FL_LUXURY.open();
for (const k of ["spa", "charity", "watches", "parties", "customs"])
  ok(w.sList.innerHTML.includes(`data-lux="${k}"`), "luxury menu lists " + k);

// ---------------------------------------------------------------- spa: one booking a year
const money0 = w.state.money;
ctx.FL_LUXURY_EXTRA.openSpa();
ok(w.sTitle.textContent === "LUXURY SPA", "spa screen opens");
click("sauna", "cedar-sauna");
ok(lastCard().title === "Cedar sauna", "spa card opens on the room");
choose(/Book it/);
ok(w.state.money === money0 - 80000, "spa booking charges the room price");
ok(w.state.lux && w.state.lux.spa && w.state.lux.spa.visits["cedar-sauna"] === 1, "spa booking is recorded for the year");
ok(w.state.lux.spa.year === 1996 + 30, "spa visits are tagged with the current year");
ok(seen.fx.some((f) => f.Health === 3), "the cedar sauna adds Health");
const money1 = w.state.money;
ctx.FL_LUXURY_EXTRA.openSpa();
click("sauna", "cedar-sauna");
choose(/Book it/);
ok(w.state.money === money1, "the same room cannot be booked twice in a year");
w.state.age++;
ctx.FL_LUXURY_EXTRA.openSpa();
click("sauna", "cedar-sauna");
choose(/Book it/);
ok(w.state.money === money1 - 80000, "a new year unlocks the room again");
w.state.age--;
w.state.money = 1e9;

// ---------------------------------------------------------------- charity: karma follows the reputation
ctx.FL_LUXURY_EXTRA.openCharity();
ok(w.sTitle.textContent === "CHARITY", "charity screen opens");
const good = X.ORGS.find((o) => o.rep === "good"),
  bad = X.ORGS.find((o) => o.rep === "bad");
const give = (org, label) => {
  w.state.lux.given = 0;
  // two organisations rotate every year; walk the years until this one is on the screen
  for (let i = 0; i < 30 && !w.sList.innerHTML.includes(`data-give="${org.name}"`); i++) {
    w.state.age++;
    ctx.FL_LUXURY_EXTRA.openCharity();
  }
  click("give", org.name);
  choose(label);
  return { karma: seen.fx.filter((f) => f.Karma).reduce((s, f) => s + f.Karma, 0), given: w.state.lux.given };
};
seen.fx.length = 0;
const g = give(good, /Donate \$1,000,000/);
ok(g.given === 1000000, "a donation is recorded (got " + g.given + ")");
ok(g.karma >= 3, "a good charity pays at least 3 Karma per million (got " + g.karma + ")");
seen.fx.length = 0;
const b = give(bad, /Donate \$1,000,000/);
ok(b.given === 1000000, "the shady charity still takes the money");
ok(b.karma < g.karma, "a shady charity pays less Karma (" + b.karma + " < " + g.karma + ")");
ok(w.state.money === 1e9 - 2000000, "donations come out of the money");

// ---------------------------------------------------------------- watches: buy, wear, yearly Looks
seen.fx.length = 0;
ctx.FL_LUXURY_EXTRA.openWatches();
ok(w.sTitle.textContent === "EXOTIC WATCHES", "watch screen opens");
click("watch", "big-bang");
choose(/Buy it/);
ok(w.state.lux.watches["big-bang"] === 1, "the watch is in the collection");
ok(w.state.lux.worn === "big-bang", "the first watch goes straight on the wrist");
const jewel = (w.state.jewelry || []).find((x) => x && x.noun === "watch");
ok(!!jewel, "the watch is also saved as jewelry (Assets)");
ok(jewel && jewel.name === "Big Bang" && jewel.claim === 900000, "the jewelry piece keeps the watch name and value");
ok(jewel && jewel.img === "watch-big-bang", "the jewelry piece points at the watch art (got " + (jewel && jewel.img) + ")");
ok(!!jewel && fs.existsSync(path.join(__dirname, "..", "jewelry", jewel.img + ".png")), "the jewelry art file exists");
ok(w.state.jewelEq && w.state.jewelEq.wrist === jewel.id, "the worn watch is equipped on the wrist");
ok(w.state.money === 1e9 - 2000000 - 900000, "the watch is paid for");
seen.fx.length = 0;
listeners.click();
ok(seen.fx.some((f) => f.Looks === 1), "a worn watch adds Looks every year");
ctx.FL_LUXURY_EXTRA.openWatches();
click("watch", "big-bang");
choose(/Put it back/);
ok(w.state.lux.worn === null, "the watch can go back in the safe");
ok(!(w.state.jewelEq || {}).wrist, "putting it back takes it off the wrist");
seen.fx.length = 0;
listeners.click();
ok(!seen.fx.some((f) => f.Looks), "no Looks when nothing is worn");

// ---------------------------------------------------------------- parties: meet someone famous
let met = false;
ctx.FL_LUXURY_EXTRA.openParties();
ok(w.sTitle.textContent === "EXCLUSIVE PARTIES", "party screen opens");
for (let i = 0; i < 30 && !met; i++) {
  w.state.lux.parties.visits = {};
  w.state.money = 1e9;
  ctx.FL_LUXURY_EXTRA.openParties();
  click("party", "gala");
  choose(/Go —/);
  choose(/Work the room/);
  const card = lastCard();
  if (card.title === "Do you want to be friends?") {
    ok(!!card.person && card.person.name, "the friend request shows the person");
    choose(/Yes, let's be friends/);
  }
  met = w.state.friends.some((f) => f.role === "Celebrity");
}
ok(met, "working the room can end with a famous friend");
const celeb = w.state.friends.find((f) => f.role === "Celebrity");
ok(celeb && !!celeb.first && !!celeb.last && !!celeb.bb, "the famous friend has a name and a trade");
ok(celeb && celeb.rel >= 50 && celeb.rel <= 80, "the famous friend starts with a real relationship");
ok(celeb && Number.isFinite(celeb.ageOffset) && celeb.look, "the famous friend has a real age and a face for Relationships");
w.state.friends.length = 0;
w.state.lux.parties.visits = {};
let passed = false;
for (let i = 0; i < 40 && !passed; i++) {
  ctx.FL_LUXURY_EXTRA.openParties();
  click("party", "gala");
  choose(/Go —/);
  choose(/Work the room/);
  const card = lastCard();
  if (card.title === "Do you want to be friends?") {
    passed = card.choices.some((c) => /Politely pass/.test(c[0]));
    choose(/Politely pass/);
  }
}
ok(passed, "the friend request can be turned down");
ok(w.state.friends.length === 0, "turning it down does not add a friend");
w.state.friends.length = 0;
w.state.money = 1e9;
w.state.lux.parties.visits = {};
ctx.FL_LUXURY_EXTRA.openParties();
click("party", "gala");
choose(/Go —/);
const afterFirst = w.state.money;
choose(/Not tonight|Leave early/);
ok(w.state.money === afterFirst, "leaving early costs nothing extra");

// ---------------------------------------------------------------- the night: moves, tab, logs
w.state.friends.length = 0;
w.state.lux.parties.visits = {};
w.state.lux.parties.rep = 0;
w.state.lux.parties.banned = {};
w.state.money = 1e9;
ctx.FL_LUXURY_EXTRA.openParties();
click("party", "gala");
choose(/Go —/);
const nightCard = lastCard();
ok(nightCard.title === "Inside", "the party opens inside the night");
ok(nightCard.choices.length >= 9, "the night offers every move (got " + nightCard.choices.length + ")");
for (const re of [
  /Work the room/,
  /VIP lounge/,
  /Take the stage/,
  /Post a story/,
  /Do a deal/,
  /Bottle service/,
  /Pose for the photographers/,
  /Follow the inner circle/,
  /Leave early/,
])
  ok(nightCard.choices.some((c) => re.test(c[0])), "the night offers " + re);
ok(nightCard.rows.some(([k, v]) => k === "Moves left" && v === "3"), "three moves a night");
const backToInside = () => {
  for (let i = 0; i < 10; i++) {
    const c = lastCard();
    if (c.choices.some((ch) => /Take the stage/.test(ch[0]))) return true;
    if (/Last call|Home early|Blackout|Thrown out/.test(c.title)) return false;
    c.choices[0][1]();
  }
  return false;
};
const moneyNight = w.state.money;
seen.said.length = 0;
choose(/Bottle service/);
ok(lastCard().rows.some(([k]) => k === "Bar tab"), "bottle service goes on the bar tab");
ok(seen.said.some((s) => /bottle/i.test(s)), "opening a bottle is logged");
ok(backToInside(), "the card leads back to the night");
seen.said.length = 0;
const repBefore = w.state.lux.parties.rep || 0;
choose(/Take the stage/);
ok(seen.said.some((s) => /stage|mic/i.test(s)), "taking the stage is logged");
ok(typeof (w.state.art || {}).fame === "number" || (w.state.lux.parties.rep || 0) !== repBefore, "taking the stage leaves a mark");
ok(backToInside(), "back inside after the stage");
choose(/Leave early/);
ok(/Last call|Home early|Blackout|Thrown out/.test(seen.notes[seen.notes.length - 1]), "leaving ends with a summary (got " + seen.notes[seen.notes.length - 1] + ")");
ok(w.state.money < moneyNight, "the bar tab is settled when you leave");
ok(w.state.lux.parties.visits.gala === 1, "the night counts as this year's visit");

// ---------------------------------------------------------------- cars: customizations raise the value
w.state.cars.push({ make: "Test", model: "Coupe", price: 100000, value: 100000, sprite: "jdm-13" });
ctx.FL_LUXURY_EXTRA.openCustoms();
ok(w.sTitle.textContent === "CAR CUSTOMIZATION", "customization opens on the car list");
const beforePaint = w.state.money;
click("car", "0");
click("cust", "paint");
choose(/Fit it/);
const car = w.state.cars[0];
ok(car.luxe && car.luxe.paint === 1, "the paint is fitted to the car");
ok(car.value === 100000 + Math.round(25000 * 1.4), "the car is worth more after the paint (got " + car.value + ")");
ok(w.state.money === beforePaint - 25000, "the customization is paid for");
const afterPaint = w.state.money;
ctx.FL_LUXURY_EXTRA.openCustoms();
click("car", "0");
click("cust", "paint");
choose(/Fit it/);
ok(w.state.money === afterPaint, "the same customization cannot be fitted twice");

// ---------------------------------------------------------------- off-road vehicles are cars too
w.state.offroadGarage = [
  { id: "atv-01-red", name: "Trail ATV 250", tag: "ATV", img: "offroad/atv-01-red.png", price: 600, cond: 100, bought: 30, used: -1 },
];
ctx.FL_LUXURY_EXTRA.openCustoms();
ok(w.sList.innerHTML.includes('data-car="1"'), "the off-road garage shows up next to the cars");
click("car", "1");
click("cust", "tint");
choose(/Fit it/);
const atv = w.state.offroadGarage[0];
ok(atv.luxe && atv.luxe.tint === 1, "an off-road vehicle can be customized too");
ok(atv.value === 600 + Math.round(6000 * 1.4), "the off-road vehicle is worth more (got " + atv.value + ")");

// ---------------------------------------------------------------- no cars at all
const bare = boot();
bare.ctx.FL_LUXURY_EXTRA.openCustoms();
ok(bare.seen.notes.includes("No cars"), "without a car the screen explains what to do first");

// ---------------------------------------------------------------- registered in the pack and the hub
const packs = fs.readFileSync(path.join(__dirname, "..", "..", "scripts", "tools", "content-packs.js"), "utf8");
ok(/luxury-extras\.js\?v=\d+/.test(packs), "content-packs.js loads luxury-extras.js");
ok(/luxury\.js\?v=\d+/.test(packs), "the luxury entry is registered");
const html = fs.readFileSync(path.join(__dirname, "..", "..", "game.html"), "utf8");
ok(/content-packs\.js\?v=\d+/.test(html), "game.html loads the new content-packs.js");

console.log(fails ? "FALLAS " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
