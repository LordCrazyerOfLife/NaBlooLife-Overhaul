// Focused jsdom check for the Stores & Gas redesign.
const fs = require("fs");
const path = require("path");
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (ev(`!!(window.FL_STORES && window.FL_CAREER_UI && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 164)`)) break;
  }
  await wait(500);
  const clear = () => ev(`document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} try{jmWrap.classList.remove('open');}catch(e){} true`);
  clear();
  ev(`state.age = 25; state.dead = false; state.prison = null; state.cash = 0; state.money = 5000; state.stats.Health = 80; state.stats.Happiness = 70; state.stats.Smarts = 50; state.stats.Looks = 60; state.cars = [{name:'Civic', fuel:35}]; state.storesGas = undefined; state.fame = 0; true`);

  ev(`FL_STORES.open(); true`);
  const html = ev(`sList.innerHTML`);
  ok(html.includes("cax-card") && html.includes("Clerk") && html.includes("Fuel 35%"), "Header card shows clerk and vehicle fuel");
  ok(ev(`!!document.querySelector('[data-a="snacks"]') && !!document.querySelector('[data-a="adult"]') && !!document.querySelector('[data-a="lottery"]') && !!document.querySelector('[data-a="gas"]') && !!document.querySelector('[data-a="rob"]')`), "Five existing actions render as cards");
  ok(html.includes("Today at QuickStop") && !!ev(`document.querySelector('[data-evchoice]')`), "Today at QuickStop event with choices renders");
  ok(!/How it works|tutorial/i.test(html), "No tutorial text in Stores screen");
  const clerk1 = ev(`FL_STORES.state().clerk.name`);
  const rel1 = ev(`FL_STORES.state().clerk.rel`);
  ok(typeof clerk1 === "string" && clerk1.length > 0, "Persistent clerk has a name");
  ok(!!ev(`FL_STORES.state().clerk.face`), "Persistent clerk has a face");
  ok(rel1 > 0, "Clerk relationship starts above 0");

  // Items catalog: individual snacks, drinks, cigarettes, vapes and alcohol
  const items = ev(`FL_STORES.items`);
  const byCat = (c) => items.filter((it) => it.cat === c);
  ok(items.length === 86 && byCat("snacks").length === 20 && byCat("drinks").length === 40 && byCat("cigarettes").length === 12 && byCat("vapes").length === 1 && byCat("alcohol").length === 13, "Item catalog has 20 snacks, 40 drinks, 12 cigarettes, 1 vape and 13 alcohol items");
  const assetItems = items.filter((it) => it.img.indexOf("stores/") === 0);
  ok(assetItems.length === 84 && assetItems.every((it) => fs.existsSync(path.join(__dirname, "..", it.img))), "84 extracted item images exist");
  const sigs = new Set(items.map((it) => JSON.stringify([it.stats, it.nicotine || 0, it.alcohol || 0])));
  ok(sigs.size === items.length, "Every item has its own stat effect combination");
  ok(items.every((it) => Object.values(it.stats).some((v) => v > 0) && Object.values(it.stats).some((v) => v < 0)), "Every item improves some stats and harms others");

  // Visit growth + item selection screen
  ev(`sList.querySelector('[data-a="snacks"]').click(); true`);
  await wait(60);
  const shopHtml = ev(`sList.innerHTML`);
  ok(shopHtml.includes("Snacks · 20") && shopHtml.includes("Drinks · 40") && !!ev(`document.querySelector('[data-item="chips"]') && document.querySelector('[data-item="water"]')`), "Snacks card opens the item list with snacks and drinks");
  ok(!/How it works|tutorial/i.test(shopHtml), "No tutorial text in shop screen");
  const before = ev(`({h:state.stats.Health,hp:state.stats.Happiness,sm:state.stats.Smarts,lk:state.stats.Looks,m:state.money})`);
  ev(`document.querySelector('[data-item="chips"]').click(); true`);
  await wait(120);
  const after = ev(`({h:state.stats.Health,hp:state.stats.Happiness,sm:state.stats.Smarts,lk:state.stats.Looks,m:state.money})`);
  ok(after.h === before.h - 2 && after.hp === before.hp + 4 && after.lk === before.lk - 1 && after.sm === before.sm && after.m === before.m - 3, "Buying chips applies its own gains and penalties and costs $3");
  clear();
  ev(`document.querySelector('[data-item="cappuccino"]').click(); true`);
  await wait(60);
  ok(ev(`state.stats.Smarts`) === 53 && ev(`state.stats.Happiness`) === 76 && ev(`state.stats.Looks`) === 58 && ev(`state.stats.Health`) === 78 && ev(`state.money`) === 4993, "Buying a drink applies its own gains and penalties and costs $4");
  clear();
  ev(`FL_STORES.open(); true`);
  ok(ev(`FL_STORES.state().clerk.rel`) > rel1, "Clerk relationship grows with a visit");
  ok(ev(`FL_STORES.state().clerk.name`) === clerk1, "Clerk stays the same after a visit");
  clear();

  // Save compatibility: old save without clerk/today/tabs
  ev(`state.storesGas = { visits: { "QuickStop Gas & Go": 2 }, storeName: "QuickStop Gas & Go", addiction: { nicotine: 0, alcohol: 0 }, robbed: 0, gas: 0 }; FL_STORES.open(); true`);
  ok(ev(`!!FL_STORES.state().clerk && Array.isArray(FL_STORES.state().tabs) && !!FL_STORES.state().today`), "Old save is upgraded with clerk, tabs and event data");
  clear();

  // Age gate and adult item shop
  ev(`state.age = 17; state.country = 'us'; state.cash = 0; state.money = 500; state.storesGas = undefined; FL_STORES.open(); document.querySelector('[data-a="adult"]').click(); true`);
  await wait(60);
  ok(!ev(`document.querySelector('[data-item="red-label"]')`), "Underage user cannot open the adult shop");
  ev(`FL_STORES.buyItem('red-label', 'adult'); true`);
  ok(ev(`FL_STORES.state().addiction.nicotine`) === 0, "Underage adult item purchase is blocked");
  clear();
  ev(`state.age = 25; state.country = 'us'; state.stats.Health = 80; state.stats.Happiness = 70; state.stats.Smarts = 60; state.stats.Looks = 60; state.cash = 0; state.money = 500; state.storesGas = undefined; FL_STORES.open(); document.querySelector('[data-a="adult"]').click(); true`);
  await wait(60);
  const adultHtml = ev(`sList.innerHTML`);
  ok(adultHtml.includes("Cigarettes · 12") && adultHtml.includes("Vapes · 1") && adultHtml.includes("Alcohol · 13") && !!ev(`document.querySelector('[data-item="red-label"]') && document.querySelector('[data-item="red-wine-glass"]')`), "Adult shop lists cigarettes, vapes and alcohol");
  ev(`document.querySelector('[data-item="red-label"]').click(); true`);
  await wait(60);
  ok(ev(`state.stats.Happiness`) === 73 && ev(`state.stats.Health`) === 78 && ev(`state.stats.Looks`) === 58 && ev(`state.stats.Smarts`) === 59 && ev(`FL_STORES.state().addiction.nicotine`) === 3 && ev(`state.money`) === 491, "Buying a cigarette applies separate effects and nicotine");
  clear();
  ev(`FL_STORES.buyItem('red-wine-glass', 'adult'); true`);
  await wait(40);
  ok(ev(`FL_STORES.state().addiction.alcohol`) === 3 && ev(`FL_STORES.state().addiction.nicotine`) === 3, "Alcohol item adds alcohol addiction, not nicotine");
  clear();

  // Trigger each event through forceEvent and test a choice
  const eventIds = ev(`FL_STORES.events.map(e => e.id)`);
  ok(eventIds.length === 7, "Seven events are defined: " + eventIds.join(", "));
  for (const id of eventIds) {
    ev(`state.age = 30; state.money = 1000; state.stats.Health = 80; state.stats.Happiness = 70; state.fame = 50; state.cars = [{name:'Civic', fuel:20}]; state.storesGas.today = null; FL_STORES.forceEvent(${JSON.stringify(id)}); true`);
    ok(ev(`FL_STORES.state().today.id`) === id && !!ev(`document.querySelector('[data-evchoice]')`), "Event can be shown with choices: " + id);
    ev(`document.querySelector('[data-evchoice]').click(); true`);
    await wait(60);
    ok(ev(`FL_STORES.state().today.resolved`) === true, "Event choice resolves: " + id);
    clear();
  }

  // Real consequences: credit tab is paid/charged next year
  ev(`state.age = 30; state.money = 1000; state.storesGas.tabs = []; state.storesGas.today = null; FL_STORES.forceEvent('credit'); document.querySelector('[data-evchoice="0"]').click(); true`);
  await wait(60);
  ok(ev(`FL_STORES.state().tabs.length === 1 && FL_STORES.state().tabs[0].amount === 18`), "Credit event opens an $18 tab that must be paid back");
  clear();
  ev(`state.age = 31; state.money = 1000; FL_STORES.open(); true`);
  ok(ev(`FL_STORES.state().tabs.length === 0`), "Credit tab is processed on the next year");
  ok(ev(`sList.textContent.includes('Tab update')`), "Tab payback or charge is reported");
  clear();

  // Fan event rotates only when famous
  ev(`state.age = 32; state.fame = 0; state.art = {}; state.creative = {}; state.stream = {}; state.storesGas.today = null; state.storesGas.lastEvent = 'shady'; true`);
  const fanEligible = ev(`FL_STORES.events.find(e => e.id === 'fan_photo').when()`);
  ok(fanEligible === false, "Fan event is not eligible when not famous");
  ev(`state.fame = 60; true`);
  ok(ev(`FL_STORES.events.find(e => e.id === 'fan_photo').when()`) === true, "Fan event is eligible when famous");
  clear();

  // Fuel changes through gas skip event
  ev(`state.age = 33; state.cars = [{name:'Civic', fuel:20}]; state.money = 500; state.storesGas.today = null; FL_STORES.forceEvent('gas_skip'); document.querySelector('[data-evchoice="0"]').click(); true`);
  await wait(60);
  ok(ev(`state.cars[0].fuel`) === 50 && ev(`state.money`) === 470, "Paying for gas costs $30 and adds 30% fuel");
  clear();

  console.log(fails ? "STORES_GAS FAILURES: " + fails : "STORES_GAS TODO OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
