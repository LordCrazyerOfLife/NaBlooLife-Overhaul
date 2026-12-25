// Regression test: the pregnancy is recorded in state.babies the moment it is detected, so the
// "is pregnant" message can never stay without a baby record (card lost / reload / closed tab).
// Run from unsorted/: node dev/pregnancy_record_test.js
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};
const packsOff = () => {
  const e = {};
  for (const id of allModIds()) e[id] = false;
  return e;
};
const mkPick = (g, first) => ({
  g, first, last: "Tester",
  look: { skin: "#e0b090", eyes: "#222222", hair: "#aa5533", seed: 77, hairCut: 1, brow: 1, wantBeard: 0, xHair: null },
  genes: [], genesNone: true, country: "us", city: "Boston", talent: null, birthYear: 2000, lookMods: [],
});

(async () => {
  const enabled = packsOff();
  const g = await boot({ modsEnabled: enabled, quiet: false });
  const { ev } = g;
  const cap = [];
  g.ev(`window.__cap = []; (() => { const c = window.console; ["error", "warn"].forEach((k) => { const o = c[k] && c[k].bind(c); c[k] = (...a) => { try { window.__cap.push(k + ": " + a.map((x) => (x && x.stack) || (x && x.message) || String(x)).join(" ").slice(0, 300)); } catch {} }; }); window.addEventListener("error", (e) => window.__cap.push("uncaught: " + (e.message || e))); true })(); true`);
  const drain = () => {
    cap.push(...(ev("window.__cap.splice(0, window.__cap.length)") || []));
    g.logs.splice(0, g.logs.length).forEach((l) => cap.push("jsdom: " + l));
  };
  for (let i = 0; i < 150; i++) {
    await wait(120);
    if (ev("typeof startLifeHere === 'function' && typeof birthDue === 'function' && typeof openLover === 'function' && typeof makeLover === 'function' && !!state.lifeId")) break;
  }
  await wait(300);

  const clean = async () => {
    ev(`(() => {
      document.querySelectorAll('.notice-wrap, .ll-fl').forEach((n) => n.remove());
      evWrap.classList.remove('open'); jmWrap.classList.remove('open'); screen.classList.remove('open');
      document.getElementById('ev').innerHTML = '';
      return true;
    })()`);
    await wait(120);
  };
  const stub = (v) => ev(`(() => { if (!window.__origRand) window.__origRand = Math.random; Math.random = () => ${Number(v)}; return true; })()`);
  const restoreRand = () => ev("(() => { if (window.__origRand) { Math.random = window.__origRand; window.__origRand = null; } return true; })()");
  const cardTitle = () => ev("((document.querySelector('#ev h4') || {}).textContent || '').trim()");
  const logText = () => ev("log.textContent");
  const waitCard = async (re, ms = 6000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      if (ev(`(${re}).test(((document.querySelector('#ev h4') || {}).textContent || ''))`)) return true;
      await wait(120);
    }
    return false;
  };
  const setUpLover = (otherG) =>
    ev(`(() => {
      state.age = 25; state.dead = false; state.prison = null; state.spouse = null; state.babies = []; state.bc = false;
      state.family = state.family.filter((x) => x.kind !== 'child');
      const L = makeLover({ g: ${JSON.stringify(otherG)}, ages: [25, 25] });
      Object.assign(L, { first: 'Alex', last: 'Partner', g: ${JSON.stringify(otherG)}, main: true, married: false, rel: 90, ageOffset: 0, fertility: 100, bc: false, lovedAt: -1, noKids: true });
      state.lovers = [L];
      return true;
    })()`);
  const makeLove = async () => {
    await clean();
    ev("openLover(0); true");
    await wait(250);
    const row = ev(`!!sList.querySelector('[data-mg="makelove"]')`);
    if (!row) return { row };
    ev(`sList.querySelector('[data-mg="makelove"]').click(); true`);
    await wait(250);
    ev(`(() => { const b = document.querySelector('#ev [data-c="1"]'); if (b) b.click(); return !!b; })()`);
    await wait(350);
    // notice ("Steamy"...) -> click to continue -> queuePopup -> Pregnancy card
    for (let i = 0; i < 4; i++) {
      ev(`(() => { const n = document.querySelector('.notice-wrap'); if (n) n.click(); return !!n; })()`);
      await wait(250);
    }
    return { row };
  };

  // ================================================================ A. male player: keep the baby
  console.log("\n== A. Hombre, pareja embarazada: Keep the baby");
  ev(`startLifeHere(${JSON.stringify(mkPick("m", "Mario"))})`);
  await wait(1600);
  await clean();
  setUpLover("f");
  stub(0.01);
  const a1 = await makeLove();
  const aCard = await waitCard("/Pregnancy/");
  restoreRand();
  ok(a1.row && aCard, "Pregnancy card appears after Make Love without protection");
  ok(/is pregnant with my baby!/.test(logText()), "log says the partner is pregnant");
  ok(ev("state.babies.length") === 1 && ev("state.babies[0].keep") === true, "state.babies has the pregnancy record right when the card shows (keep by default)");
  ev(`document.querySelector('#ev [data-c="0"]').click(); true`);
  await wait(400);
  ok(ev("state.babies.length") === 1 && ev("state.babies[0].keep") === true, "Keep the baby keeps the record");
  ok(/decided to keep the baby/.test(logText()), "Keep choice is logged");
  await clean();
  stub(0.5);
  ev("state.age = 26; birthDue(); true");
  const aBorn = await waitCard("/Baby (Boy|Girl)/");
  restoreRand();
  ok(aBorn, "birthDue() opens the Baby card at the due age");
  if (aBorn) {
    ev("document.getElementById('bbGo').click(); true");
    await wait(500);
    ok(ev("state.babies.length") === 0 && ev("state.family.some((x) => x.kind === 'child')"), "naming the baby creates the child and clears the baby record");
  }
  drain();

  // ================================================================ B. the card is never answered
  console.log("\n== B. Hombre: la tarjeta de Pregnancy se pierde sin responder");
  await clean();
  setUpLover("f");
  stub(0.01);
  await makeLove();
  const bCard = await waitCard("/Pregnancy/");
  restoreRand();
  ok(bCard && ev("state.babies.length") === 1 && ev("state.babies[0].keep") === true, "the pregnancy is already saved before answering the card");
  // simulate the card never being answered: it disappears without a choice
  ev(`(() => { evWrap.classList.remove('open'); document.getElementById('ev').innerHTML = ''; document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); return true; })()`);
  await wait(500);
  ok(/is pregnant with my baby!/.test(logText()) && ev("state.babies.length") === 1, "the log message stays and the baby record still exists");
  stub(0.5);
  ev("state.age = 26; birthDue(); true");
  const bBorn = await waitCard("/Baby (Boy|Girl)/");
  restoreRand();
  ok(bBorn, "with the card lost, the baby is still born next year");
  await clean();

  // ================================================================ C. Don't keep the baby removes the record
  console.log("\n== C. Hombre: Don't keep the baby");
  setUpLover("f");
  stub(0.01);
  await makeLove();
  const cCard = await waitCard("/Pregnancy/");
  ok(cCard, "Pregnancy card appears");
  ok(ev("state.babies.length") === 1, "record exists before the choice");
  ev(`document.querySelector('#ev [data-c="1"]').click(); true`);
  await wait(400);
  restoreRand();
  ok(ev("state.babies.length") === 0, "Don't keep the baby removes the pregnancy record");
  ok(/decided not to keep the baby/.test(logText()), "the decision is logged");
  await clean();
  stub(0.5);
  ev("state.age = 27; birthDue(); true");
  await wait(900);
  ok(!ev("/Baby (Boy|Girl)/.test(((document.querySelector('#ev h4') || {}).textContent || ''))"), "no Baby card next year after not keeping it");
  restoreRand();
  drain();

  // ================================================================ D. female player: keep / adoption
  console.log("\n== D. Mujer embarazada: Keep y Put it up for adoption");
  await clean();
  ev(`startLifeHere(${JSON.stringify(mkPick("f", "Maria"))})`);
  await wait(1600);
  await clean();
  setUpLover("m");
  stub(0.01);
  await makeLove();
  const dCard = await waitCard("/Pregnancy/");
  restoreRand();
  ok(dCard, "Pregnancy card appears (female player)");
  ok(/I found out I'm pregnant/.test(logText()), "log says the player is pregnant");
  ok(ev("state.babies.length") === 1 && ev("state.babies[0].keep") === true, "pregnancy record exists before the choice (female player)");
  // adoption
  ev(`document.querySelector('#ev [data-c="2"]').click(); true`);
  await wait(400);
  ok(ev("state.babies.length") === 1 && ev("state.babies[0].adopt") === true && ev("state.babies[0].keep") === false, "Put it up for adoption flags the record");
  await clean();
  stub(0.5);
  ev("state.age = 26; birthDue(); true");
  await wait(700);
  restoreRand();
  ok(ev("state.babies.length") === 0 && /put the baby up for adoption/.test(logText()), "adoption is resolved at the due age");
  drain();

  // ================================================================ E. female player: Don't keep
  console.log("\n== E. Mujer: Don't keep the baby");
  await clean();
  setUpLover("m");
  stub(0.01);
  await makeLove();
  const eCard = await waitCard("/Pregnancy/");
  ok(eCard, "Pregnancy card appears");
  ev(`document.querySelector('#ev [data-c="1"]').click(); true`);
  await wait(400);
  restoreRand();
  ok(ev("state.babies.length") === 0 && /decided not to keep the baby/.test(logText()), "Don't keep the baby removes the record (female player)");
  drain();

  console.log("\nconsole warnings/errors:", cap.length ? cap : "none");
  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  g.close();
  process.exit(fails ? 1 : 0);
})();
