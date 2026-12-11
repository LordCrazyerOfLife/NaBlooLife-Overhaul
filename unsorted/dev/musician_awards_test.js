// Temporary smoke check for the musician awards logic (not part of the repo suite).
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const cards = [], notices = [], logs = [];
global.window = global;
global.state = { age: 25, money: 100000, country: "us", city: "New York", stats: { Looks: 50 }, job: null, social: {}, art: { fameOn: false, fame: 0 }, look: {}, dead: false };
global.clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
global.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
global.chance = (p) => Math.random() < p;
global.pickR = (a) => a[Math.floor(Math.random() * a.length)];
global.S = (n) => Math.round(n);
global.localPrice = (n) => Math.round(n);
global.usd = (n) => "$" + Math.round(n);
global.say = (s) => logs.push(s);
global.notice = (t, b, c, o, h) => notices.push([t, b, h]);
global.jCard = (o) => cards.push(o);
global.queuePopup = (f) => f();
global.g = () => {};
global.statBar = () => "";
global.barCol = () => "#000";
global.renderStats = () => {};
global.socialStarCheck = () => {};
global.Audio = function () { return { play: () => ({ catch() {} }) }; };
global.MB_LIST = [];
global.MB_DO = {};
global.MB = () => ({ voice: 60, instr: {} });
global.openSpecialCareers = () => {};
global.openOccupation = () => {};
global.openJobScreen = () => {};
global.screen = { classList: { add() {}, remove() {} } };
global.sTitle = { textContent: "" };
global.sSub = { style: {} };
global.sBack = { innerHTML: "", onclick: null };
global.BACK_ICON = "<";
global.DOTS = "...";
global.stats = { insertAdjacentHTML() {}, offsetHeight: 0 };
global.sList = { innerHTML: "", scrollTop: 0, insertAdjacentHTML() {}, querySelectorAll: () => [], querySelector: () => null };
global.ageBtnEl = { addEventListener() {} };
global.document = {
  getElementById: () => ({ addEventListener() {}, value: "" }),
  querySelector: () => ({ classList: { toggle() {} }, style: {} }),
  createElement: () => ({ style: {} }),
  head: { insertAdjacentHTML() {} },
};
global.setTimeout = (f) => f();
global.COUNTRIES = { us: ["United States", "Washington"] };
global.CITIES = { us: ["New York"] };
require(path.resolve(root, "musician.js"));

let fails = 0;
const ok = (c, m) => { console.log((c ? "OK   " : "FAIL ") + m); if (!c) fails++; };

// no contract -> no nominations
let nom = MUSICIAN.awards();
ok(nom.length === 0, "no nominations without a contract");

// sign a pop artist with popularity
state.music = { releases: [], tried: {}, signed: true, pop: 60, genre: "Pop", role: "Singer", label: "X", awards: [] };
state.job = { music: true, emp: "X", t: "X" };
nom = MUSICIAN.awards();
ok(nom.length > 0, "pop artist gets nominations: " + nom.length);
ok(nom.every((n) => [0, 1, 2, 3].includes(n.c)), "category indexes are valid");
ok(nom.every((n) => fs.existsSync(path.join(root, n.i === 0 ? "musician/awards/aw-01.png" : "musician/awards/aw-" + String(n.i * 4 + n.c + 1).padStart(2, "0") + ".png"))), "every nomination maps to a cut image");
ok(nom.some((n) => n.cat === "Best New Artist"), "new artist is available with 0 releases");

// once won, the category disappears
state.music.awards.push({ id: nom[0].id, cat: nom[0].cat, age: 25 });
const after = MUSICIAN.awards();
ok(!after.some((n) => n.id === nom[0].id && n.cat === nom[0].cat), "won category is not offered again");

// genre gating
state.music.awards = [];
state.music.genre = "Country";
const ctry = MUSICIAN.awards();
ok(ctry.length > 0 && ctry.every((n) => ["cma", "grammy", "ama", "billboard", "vma"].includes(n.id)), "country artist only gets country/general shows");

// low popularity -> nothing
state.music.genre = "Pop";
state.music.pop = 10;
ok(MUSICIAN.awards().length === 0, "low popularity gets no nominations");

console.log(fails ? "FALLAS " + fails : "TODO OK");
process.exit(fails ? 1 : 0);
