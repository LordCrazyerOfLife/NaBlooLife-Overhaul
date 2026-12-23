// Test: babies can be born with congenital disabilities (Baby card, child data, Relationships/Profile, doctor).
// Run from unsorted/: node dev/birth_disability_test.js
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
const baby = (extra = {}) => ({
  due: 25, keep: true, adopt: false, role: "fiancé",
  other: { first: "Ava", last: "Lee", g: "f", look: { ...pick.look } },
  ...extra,
});

(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = false;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { w, ev } = g;
  for (let i = 0; i < 150; i++) {
    await wait(120);
    if (ev("typeof startLifeHere === 'function' && typeof birthDue === 'function' && !!window.FL_BIRTH_DISABILITIES && typeof state !== 'undefined' && !!state.lifeId")) break;
  }
  await wait(300);
  ok(!!ev("window.FL_BIRTH_DISABILITIES"), "disability data is available");
  ok(ev("FL_BIRTH_DISABILITIES.list.length") >= 10 && ev("FL_BIRTH_DISABILITIES.chance") > 0 && ev("FL_BIRTH_DISABILITIES.chance") < 0.2, "disability list and birth chance are sensible");

  ev("document.querySelector('.ll-fl')?.remove(); true");
  ev(`startLifeHere(${JSON.stringify(pick)})`);
  await wait(1800);
  const clean = async () => {
    ev(`(() => {
      document.querySelectorAll('.notice-wrap, .ll-fl').forEach(n => n.remove());
      evWrap.classList.remove('open'); jmWrap.classList.remove('open'); screen.classList.remove('open');
      return true;
    })()`);
    await wait(60);
  };
  const stub = (seq) =>
    ev(`(() => { if (!window.__origRand) window.__origRand = Math.random; const s = ${JSON.stringify(seq)}; Math.random = () => s.length ? s.shift() : window.__origRand(); return true; })()`);
  const restoreRand = () => ev("(() => { if (window.__origRand) { Math.random = window.__origRand; window.__origRand = null; } return true; })()");
  const waitForBabyCard = async (ms = 3500) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      if (ev("/Baby (Boy|Girl)/i.test((document.querySelector('#ev h4') || {}).textContent || '')")) return true;
      await wait(120);
    }
    return false;
  };

  // ---------------------------------------------------------------- 1. forced Down syndrome
  await clean();
  ev("state.age = 25; state.dead = false; state.family = state.family.filter(x => x.kind !== 'child'); state.babies = [" + JSON.stringify(baby()) + "]; true");
  stub([0.01, 0.0, 0.5]); // pass the 7% roll, pick index 0 = Down syndrome, no miscarriage
  ev("birthDue(); true");
  restoreRand();
  await waitForBabyCard();
  ok(ev("(document.querySelector('#ev h4') || {}).textContent || ''").includes("Baby"), "Baby card opens for a due baby");
  const cardText = ev("document.getElementById('ev').textContent");
  ok(/was born with Down syndrome/i.test(cardText), "Baby card says the baby was born with Down syndrome");
  ok(/He was born with Down syndrome|She was born with Down syndrome/.test(cardText), "Baby card uses the right pronoun");
  ok(ev("state.babies[0].disability") === "Down syndrome" && ev("state.babies[0].disabilityId") === "down", "disability is rolled once and stored on the due baby");

  // reopen the card: must keep the saved condition, not reroll
  stub([0.99, 0.5]);
  ev("babyCard(state.babies[0]); true");
  await wait(60);
  restoreRand();
  ok(/was born with Down syndrome/i.test(ev("document.getElementById('ev').textContent")), "reopening the Baby card keeps the same disability");

  ev("document.getElementById('bbGo').click(); true");
  await wait(350);
  ok(ev("state.family.filter(x => x.kind === 'child').length") === 1, "naming the baby adds the child");
  const child = ev("JSON.stringify((() => { const c = state.family.find(x => x.kind === 'child'); return { first: c.first, disability: c.disability, id: c.disabilityId }; })())");
  const c1 = JSON.parse(child);
  ok(c1.disability === "Down syndrome" && c1.id === "down", "child keeps the disability (" + c1.disability + ")");
  const noticeText = ev("document.querySelector('.notice-wrap') ? document.querySelector('.notice-wrap').textContent : ''");
  ok(/Down syndrome/.test(noticeText), "birth notice mentions the disability too");

  // ---------------------------------------------------------------- 2. UI: Relationships, child screen, Profile
  await clean();
  ev("state.age = 25; openRelationships(); true");
  await wait(120);
  ok(/Down syndrome/.test(ev("document.getElementById('sList').textContent")), "Relationships list shows the child's disability");
  const childIdx = ev("state.family.findIndex(x => x.kind === 'child')");
  ev(`openChild(${childIdx}); true`);
  await wait(120);
  ok(ev("sTitle.textContent") === "SON" || ev("sTitle.textContent") === "DAUGHTER", "Child screen opens");
  ok(/Down syndrome/.test(ev("document.getElementById('sList').textContent")), "Child screen shows the disability");
  ok(/Born with this disability/.test(ev("document.getElementById('sList').textContent")), "Child screen has a dedicated disability row");
  ev("document.querySelector('#sList [data-prof=\"1\"]').click(); true");
  await wait(120);
  const profText = ev("document.getElementById('ev').textContent");
  ok(/Disability:\s*Down syndrome/.test(profText.replace(/\s+/g, " ")), "Profile card has a Disability row");

  // doctor checkup with disability: should not say "perfectly healthy"
  await clean();
  ev(`openChild(${childIdx}); true`);
  await wait(100);
  stub([0.9]); // no ear infection
  ev("document.querySelector('#sList [data-ca=\"doctor\"]').click(); true");
  await wait(150);
  restoreRand();
  const docText = ev("document.querySelector('.notice-wrap') ? document.querySelector('.notice-wrap').textContent : ''");
  ok(/doing well with Down syndrome/i.test(docText) && !/perfectly healthy/i.test(docText), "doctor says the child is doing well with the disability");

  // ---------------------------------------------------------------- 3. no disability branch
  await clean();
  ev("state.family = state.family.filter(x => x.kind !== 'child'); state.babies = [" + JSON.stringify(baby()) + "]; true");
  stub([0.5, 0.5]); // 50% > 7%: no disability, no miscarriage
  ev("birthDue(); true");
  restoreRand();
  await waitForBabyCard();
  ok(!/was born with|was born blind|was born deaf/i.test(ev("document.getElementById('ev').textContent")), "most babies are born without a disability message");
  ok(ev("state.babies[0].disability") === null, "no-disability roll is stored as null");
  ev("document.getElementById('bbGo').click(); true");
  await wait(300);
  ok(ev("state.family.find(x => x.kind === 'child').disability") === null, "child without disability keeps null");

  // ---------------------------------------------------------------- 4. alternative wording (born blind) + all list entries valid
  await clean();
  const roll = JSON.parse(ev(`(() => {
    const orig = Math.random;
    let s = [0.01, 0.26]; // pass roll, pick index 3 = Blindness
    Math.random = () => s.length ? s.shift() : orig();
    const d = FL_BIRTH_DISABILITIES.forBaby({});
    Math.random = orig;
    return JSON.stringify(d);
  })()`));
  ok(roll && roll.id === "blind" && roll.line === "was born blind", "alternative disability wording works (" + (roll && roll.line) + ")");
  const listOk = ev("FL_BIRTH_DISABILITIES.list.every(d => d.id && d.name && /^was born /.test(d.line))");
  ok(listOk, "every disability has a name and a 'was born ...' line");

  const errs = g.logs.filter((l) => /^JSDOMERR|Error/.test(l));
  ok(errs.length === 0, "no runtime errors logged" + (errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""));
  console.log(fails ? "\n" + fails + " FALLAS" : "\nTODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => {
  console.error("FAIL exception:", e && e.stack ? e.stack : e);
  process.exit(1);
});
