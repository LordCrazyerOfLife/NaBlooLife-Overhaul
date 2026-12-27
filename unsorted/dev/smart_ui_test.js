// Smart UI pack test: global search, remember last position and bulk actions (Node + jsdom).
// Run from unsorted/: node dev/smart_ui_test.js | grep -i "FAIL\|TODO\|FALLAS"
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};

const pick = {
  g: "f", first: "Nova", last: "Tester",
  look: { skin: "#e0b090", eyes: "#222222", hair: "#aa5533", seed: 77, hairCut: 1, brow: 1, wantBeard: 0, xHair: null },
  genes: [], genesNone: true, country: "us", city: "Boston", talent: null, birthYear: 2001, lookMods: [],
};

const cars = [
  { make: "Honda", model: "Civic", type: "sedan", color: "white", sprite: "honda-01-civic-white", base: 20000, price: 20000, cond: 100, age: 0 },
  { make: "Ford", model: "Focus", type: "sedan", color: "blue", sprite: "ford-01-focus-blue", base: 18000, price: 18000, cond: 80, age: 2 },
  { make: "Toyota", model: "Corolla", type: "sedan", color: "gray", sprite: "toyota-02-corolla-gray", base: 22000, price: 22000, cond: 90, age: 1, rentalId: "rent-1" },
];
const props = [
  { name: "Test House", title: "Test House", sprite: "home-01", br: 3, ba: 2, addr: "1 Main St", cond: 80, price: 200000, mortgage: 1000, expense: 500, yearsLeft: 0, home: true, country: "us" },
  { name: "Beach Condo", title: "Beach Condo", sprite: "home-02", br: 2, ba: 1, addr: "2 Ocean Dr", cond: 70, price: 120000, mortgage: 500, expense: 300, yearsLeft: 10, loan: 96000, home: false, country: "us" },
];
const arts = [
  { title: "Sunset", medium: "Oil", subject: "Landscape", sprite: "1", quality: 80, made: 20 },
  { title: "Harbor", medium: "Acrylic", subject: "Landscape", sprite: "2", quality: 60, made: 22 },
];
const heirs = [{ name: "locket", sprite: "locket", rarity: 0, value: 5000, from: "grandma", played: -1 }];

(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = false;
  enabled["smart-ui"] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { w, ev } = g;

  for (let i = 0; i < 150; i++) {
    await wait(120);
    if (w.FL_SMART_UI && ev("typeof startLifeHere === 'function' && typeof state !== 'undefined' && !!state.lifeId")) break;
  }
  await wait(300);
  ok(!!w.FL_SMART_UI, "smart-ui pack loaded");
  ok(ev("typeof openEducation === 'function' && typeof openProperties === 'function' && typeof openPainting === 'function'"), "core screens loaded");

  ev("document.querySelector('.ll-fl')?.remove(); true");
  ev(`startLifeHere(${JSON.stringify(pick)})`);
  await wait(200);
  ev(`(() => {
    state.age = 25; state.birthYear = 2001; state.bankOpen = true; state.money = 100000;
    state.cars = ${JSON.stringify(cars)};
    state.props = ${JSON.stringify(props)};
    state.paintings = ${JSON.stringify(arts)};
    state.heirlooms = ${JSON.stringify(heirs)};
    state.art = { fame: 10, fans: 0, sold: 0, fameOn: true, made: {} };
    state.friends = []; state.lovers = []; state.pets = [];
    state.biz = [{ name: "Test Store", type: "store", id: "store", pay: "fair", n: 0, lvl: 1, since: 20, over: -1, ins: false }];
    renderStats();
    return true;
  })()`);
  await wait(80);

  const $ = (s) => w.document.querySelector(s);
  const $$ = (s) => [...w.document.querySelectorAll(s)];
  const title = () => ev("document.getElementById('sTitle').textContent");
  const listText = () => ev("document.getElementById('sList').textContent").replace(/\s+/g, " ");
  const searchOpen = () => ev("!!document.querySelector('.sui-search-wrap.open')");
  const type = (q) =>
    ev(`(() => { const i = document.getElementById('suiSearchInput'); i.value = ${JSON.stringify(q)}; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  const resultTitles = () => ev("[...document.querySelectorAll('.sui-search-item .st b')].map(x => x.textContent)");
  const choose = (name) =>
    ev(`(() => { const it = [...document.querySelectorAll('.sui-search-item')].find(x => x.querySelector('.st b').textContent === ${JSON.stringify(name)}); if (!it) return false; it.click(); return true; })()`);
  const clean = async () => {
    ev(`(() => {
      document.querySelectorAll('.notice-wrap, .ios-wrap').forEach(n => n.remove());
      const ew = document.getElementById('evWrap'); ew && ew.classList.remove('open');
      const scr = document.getElementById('screen'); scr && scr.classList.remove('open');
      return true;
    })()`);
    await wait(40);
  };
  const search = async (q) => {
    if (!searchOpen()) ev("FL_SMART_UI.open(); true");
    await wait(20);
    type(q);
    await wait(20);
  };

  // ---------------------------------------------------------------- triggers
  ok(ev("!!document.querySelector('.sui-top-search') && !!document.querySelector('.sui-head-search')"), "small search buttons exist in topbar and screen header");
  ev("document.querySelector('.sui-top-search').click(); true");
  await wait(40);
  ok(searchOpen(), "clicking the magnifier opens search");
  const k = new w.KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true });
  w.document.dispatchEvent(k);
  await wait(30);
  ok(!searchOpen(), "Ctrl+K closes search when open");
  w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true }));
  await wait(30);
  ok(searchOpen(), "Ctrl+K opens search from any screen");
  ok(resultTitles().includes("Gym") && resultTitles().includes("Hospital") && resultTitles().includes("School") && resultTitles().includes("University"), "empty search shows quick links (Gym, Hospital, School, University)");
  w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  await wait(30);
  ok(!searchOpen(), "Escape closes search");

  // ---------------------------------------------------------------- search destinations
  await search("gym");
  ok(resultTitles()[0] === "Gym", "search 'gym' finds Gym first");
  ok(choose("Gym"), "Gym result selectable");
  await wait(250);
  ok(title() === "MIND & BODY" && listText().includes("Gym"), "Gym result opens Mind & Body at Gym");
  await clean();

  await search("hospital");
  ok(resultTitles().includes("Hospital"), "search finds Hospital");
  choose("Hospital");
  await wait(250);
  ok(title() === "DOCTOR", "Hospital result opens Doctor screen");
  await clean();

  await search("university");
  ok(resultTitles().includes("University"), "search finds University");
  choose("University");
  await wait(250);
  ok(title() === "EDUCATION" && ev("!!document.querySelector('[data-ed=\"uni\"]')"), "University result opens Education with University row");
  ok(ev("!!document.querySelector('[data-ed=\"uni\"]').classList.contains('sui-flash')"), "target row is highlighted");
  await clean();

  await search("actor");
  ok(resultTitles().includes("Actor"), "search finds special career Actor");
  choose("Actor");
  await wait(250);
  ok(title() === "OCCUPATION" && ev("!!document.querySelector('#sList [data-pack=\"actor\"]')"), "Career result opens Occupation at Special Careers");
  ok(ev("!!document.querySelector('#sList [data-pack=\"actor\"]').classList.contains('sui-flash')"), "Special career row is highlighted");
  await clean();

  await search("meditation");
  ok(resultTitles().includes("Meditation"), "search finds activity Meditation");
  choose("Meditation");
  await wait(250);
  ok(title() === "MIND & BODY" && listText().includes("Meditation"), "Activity result opens its screen");
  await clean();

  const parentName = ev("(() => { const p = state.parents.find(x => x && !x.dead) || state.parents[0]; return p ? [p.first, p.role] : null; })()");
  ok(!!parentName, "test life has a parent");
  if (parentName) {
    await search(parentName[0]);
    const pTitle = resultTitles().find((t) => String(t).startsWith(parentName[0]));
    ok(!!pTitle, "search finds a person in your life (" + parentName[0] + ")");
    if (pTitle) choose(pTitle);
    await wait(250);
    ok(title() === String(parentName[1]).toUpperCase(), "Person result opens their screen (" + title() + ")");
    await clean();
  }

  await search("Test House");
  ok(resultTitles().includes("Test House"), "search finds an owned property");
  choose("Test House");
  await wait(250);
  ok(title() === "TEST HOUSE", "Property result opens property screen");
  await clean();

  await search("Civic");
  ok(resultTitles().includes("Honda Civic"), "search finds an owned vehicle");
  choose("Honda Civic");
  await wait(250);
  ok(title() === "SEDAN" && listText().includes("Honda Civic"), "Vehicle result opens car screen");
  await clean();

  await search("Test Store");
  ok(resultTitles().includes("Test Store"), "search finds an owned business");
  choose("Test Store");
  await wait(250);
  ok(title() === "TEST STORE", "Business result opens business detail");
  await clean();

  await search("bigger text");
  ok(resultTitles().includes("Bigger Text"), "search finds a setting option");
  choose("Bigger Text");
  await wait(300);
  ok(title() === "SETTINGS" && ev("!!document.querySelector('[data-st=\"bigText\"]')"), "Setting result opens Settings at the option");
  ok(ev("!!document.querySelector('[data-st=\"bigText\"]').classList.contains('sui-flash')"), "Setting option is highlighted");
  await clean();

  // ---------------------------------------------------------------- remember last position: scroll
  ev("openMainMenu(); true");
  await wait(120);
  ok(title() === "MAIN MENU", "Main Menu opens");
  ev("(() => { const l = document.getElementById('sList'); l.scrollTop = 220; l.dispatchEvent(new Event('scroll')); return true; })()");
  await wait(40);
  ev("openMainMenu(); true"); // same screen re-render (like coming back from an action/event)
  await wait(100);
  ok(ev("document.getElementById('sList').scrollTop") === 220, "scroll position restored when the same screen is re-rendered (" + ev("document.getElementById('sList').scrollTop") + ")");
  ev("openMainMenu(); true");
  await wait(60);
  ev("document.getElementById('screen').classList.remove('open'); true");
  await wait(80);
  ev("openMainMenu(); true");
  await wait(100);
  ok(ev("document.getElementById('sList').scrollTop") === 220, "scroll position restored after closing and reopening the screen");
  await clean();

  // ---------------------------------------------------------------- remember last position: Mod Loader tabs are not auto-clicked
  ev("window.MOD_LOADER.open('mods'); true");
  await wait(150);
  ok(title() === "MOD LOADER", "Mod Loader opens (root tab)");
  ev("document.querySelector('[data-mltab=\"install\"]').click(); true");
  await wait(150);
  ok(listText().includes("Paste the code"), "Mod Loader switches to Install tab");
  ev("document.querySelector('[data-mltab=\"switches\"]').click(); true");
  await wait(150);
  ok(title() === "MOD LOADER" && !!$('#sList [data-mod="neverCaught"]'), "Mod Loader switches to Switches tab");
  ev("document.querySelector('[data-mltab=\"mods\"]').click(); true");
  await wait(200);
  ok(title() === "MOD LOADER" && !listText().includes("Paste the code") && $('.phone') !== null, "back to Mods without a tab restore loop");
  ev("openMainMenu(); true");
  await wait(120);
  ev("window.MOD_LOADER.open('mods'); true");
  await wait(250);
  ok(title() === "MOD LOADER" && !listText().includes("Paste the code"), "returning to Mod Loader opens the Mods tab and does not auto-click tabs");
  await clean();

  // ---------------------------------------------------------------- remember last position: leaderboard sort (click restore)
  ev("openMainMenu(); true");
  await wait(100);
  ok(title() === "MAIN MENU", "back on Main Menu before memory check");
  await clean();

  // ---------------------------------------------------------------- bulk actions: vehicles
  ev("openAssets(); true");
  await wait(150);
  ok(title() === "ASSETS", "Assets opens");
  ok(ev("document.querySelector('.sui-bulk-toggle').classList.contains('show')"), "Select button appears on Assets with multiple items");
  ok($$("#sList > .row").some((r) => /Garage/.test(r.textContent) && /3 cars/.test(r.textContent)), "Assets shows the Garage row with the 3 cars");
  ev("document.getElementById('assetGarage') ? document.getElementById('assetGarage').click() : window.FL_GARAGE.open(); true");
  await wait(180);
  ok(title() === "GARAGE", "Garage screen opens");
  ev("document.querySelector('.sui-bulk-toggle').click(); true");
  await wait(80);
  ok(ev("document.getElementById('screen').classList.contains('sui-bulk-on')"), "bulk mode turns on in Garage");
  ok($$("#sList > .row.sui-pick").length === 2, "eligible car rows marked: 2 cars, rental excluded (" + $$("#sList > .row.sui-pick").length + ")");
  ok(ev("!!document.querySelector('#sList [data-car=\"2\"]') && !document.querySelector('#sList [data-car=\"2\"]').classList.contains('sui-pick')"), "rented car is not selectable");
  ev("document.querySelector('#sList [data-car=\"0\"]').click(); true");
  ev("document.querySelector('#sList [data-car=\"1\"]').click(); true");
  await wait(60);
  ok(title() === "GARAGE" && ev("FL_SMART_UI.bulk.selected().length") === 2, "tapping rows selects them without leaving Garage");
  ok(ev("!!document.querySelector('.sui-bulk-bar [data-bb=\"sell-cars\"]')"), "Sell vehicles action appears");
  ok(!ev("!!document.querySelector('.sui-bulk-bar [data-bb=\"sell-art\"]')"), "actions only show for the selected type");
  const beforeMoney = ev("state.money");
  ev("document.querySelector('.sui-bulk-bar [data-bb=\"sell-cars\"]').click(); true");
  await wait(80);
  ok(ev("!!document.querySelector('.ios-wrap')"), "selling vehicles asks for confirmation");
  ok(/Quick-sell 2 vehicles/.test(ev("document.querySelector('.ios-wrap') ? document.querySelector('.ios-wrap').textContent : ''")), "confirmation explains the bulk sale");
  ev("document.querySelector('.ios-wrap [data-y=\"1\"]').click(); true");
  await wait(220);
  ok(ev("state.cars.length") === 1 && ev("state.cars[0].rentalId") === "rent-1", "confirmed bulk sale removes the two sold cars and keeps the rental");
  ok(ev("state.money") > beforeMoney, "bulk sale adds money (" + ev("state.money") + ")");
  ok(!ev("document.getElementById('screen').classList.contains('sui-bulk-on')"), "bulk mode exits after the sale");
  ok(title() === "GARAGE" && ev("!!document.querySelector('#sList [data-car=\"0\"]')"), "Garage redraws with the remaining rental");
  ok(ev("!!document.querySelector('.notice-wrap')") || /sold 2 vehicles/i.test(ev("document.getElementById('sList').textContent")), "sale gives feedback");
  await clean();

  // ---------------------------------------------------------------- bulk actions: properties (list / unlist / sell)
  ev("openProperties(); true");
  await wait(150);
  ok(title() === "PROPERTIES", "Properties opens");
  ev("document.querySelector('.sui-bulk-toggle').click(); true");
  await wait(60);
  ev("document.querySelectorAll('#sList [data-own]').forEach(r => r.click()); true");
  await wait(60);
  ok(ev("FL_SMART_UI.bulk.selected().length") === 2, "both properties selected");
  ok(ev("!!document.querySelector('.sui-bulk-bar [data-bb=\"list-props\"]') && !!document.querySelector('.sui-bulk-bar [data-bb=\"sell-props\"]')"), "property actions appear (list for sale, sell now)");
  ev("document.querySelector('.sui-bulk-bar [data-bb=\"list-props\"]').click(); true");
  await wait(80);
  ok(ev("!!document.querySelector('.ios-wrap')"), "listing asks for confirmation");
  ev("document.querySelector('.ios-wrap [data-y=\"1\"]').click(); true");
  await wait(220);
  ok(ev("state.props.length") === 2 && ev("state.props.every(p => p.forSale && p.forSale.price > 0)"), "both properties are listed for sale");
  await clean();
  ev("openProperties(); true");
  await wait(150);
  ev("document.querySelector('.sui-bulk-toggle').click(); true");
  await wait(60);
  ev("document.querySelectorAll('#sList [data-own]').forEach(r => r.click()); true");
  await wait(60);
  ok(ev("!!document.querySelector('.sui-bulk-bar [data-bb=\"unlist-props\"]')"), "Take off market action appears for listed properties");
  ev("document.querySelector('.sui-bulk-bar [data-bb=\"unlist-props\"]').click(); true");
  await wait(80);
  ev("document.querySelector('.ios-wrap [data-y=\"1\"]').click(); true");
  await wait(220);
  ok(ev("state.props.every(p => !p.forSale)"), "both properties are taken off the market");
  await clean();
  ev("openProperties(); true");
  await wait(150);
  ev("document.querySelector('.sui-bulk-toggle').click(); true");
  await wait(60);
  ev("document.querySelectorAll('#sList [data-own]').forEach(r => r.click()); true");
  await wait(60);
  const propMoney = ev("state.money");
  ev("document.querySelector('.sui-bulk-bar [data-bb=\"sell-props\"]').click(); true");
  await wait(80);
  ok(/Sell 2 properties now/.test(ev("document.querySelector('.ios-wrap') ? document.querySelector('.ios-wrap').textContent : ''")), "sell properties confirmation shows the operation");
  ev("document.querySelector('.ios-wrap [data-y=\"1\"]').click(); true");
  await wait(220);
  ok(ev("state.props.length") === 0 && ev("state.money") > propMoney, "bulk property sale removes both and pays out");
  await clean();

  // ---------------------------------------------------------------- bulk actions: paintings + heirlooms on Assets
  ev("openAssets(); true");
  await wait(150);
  ev("document.querySelector('.sui-bulk-toggle').click(); true");
  await wait(60);
  ev("document.querySelector('#sList [data-art=\"0\"]').click(); document.querySelector('#sList [data-heir=\"0\"]').click(); true");
  await wait(60);
  ok(ev("!!document.querySelector('.sui-bulk-bar [data-bb=\"sell-art\"]') && !!document.querySelector('.sui-bulk-bar [data-bb=\"sell-heirs\"]')"), "inventory actions appear (paintings and heirlooms)");
  const artMoney = ev("state.money");
  ev("document.querySelector('.sui-bulk-bar [data-bb=\"sell-art\"]').click(); true");
  await wait(80);
  ev("document.querySelector('.ios-wrap [data-y=\"1\"]').click(); true");
  await wait(220);
  ok(ev("state.paintings.length") === 1 && ev("state.money") > artMoney, "bulk painting sale removes one painting and pays out");
  await clean();

  ev("openAssets(); true");
  await wait(150);
  ev("document.querySelector('.sui-bulk-toggle').click(); true");
  await wait(60);
  // two paintings + one heirloom = 3 eligible; select the heirloom alone
  ev("document.querySelector('#sList [data-heir=\"0\"]').click(); true");
  await wait(60);
  const heirMoney = ev("state.money");
  ev("document.querySelector('.sui-bulk-bar [data-bb=\"sell-heirs\"]').click(); true");
  await wait(80);
  ev("document.querySelector('.ios-wrap [data-y=\"1\"]').click(); true");
  await wait(220);
  ok(ev("state.heirlooms.length") === 0 && ev("state.money") > heirMoney, "bulk heirloom sale removes it and pays out");
  await clean();

  // ---------------------------------------------------------------- settle
  const jsErrs = g.logs.filter((l) => /^JSDOMERR|Error/.test(l));
  ok(jsErrs.length === 0, "no runtime errors logged" + (jsErrs.length ? ": " + jsErrs.slice(0, 3).join(" | ") : ""));

  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => {
  console.error("FAIL exception:", e && e.stack ? e.stack : e);
  process.exit(1);
});
