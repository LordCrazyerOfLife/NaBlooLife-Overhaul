// Test: 500 random @gmail.com addresses in the game year 2050.
// Uses the real game code (emailClaimed + duplicate check, same as the New Address card).
// Run: node unsorted/dev/gmail_2050_test.js
const { boot, wait, allModIds } = require("./_audit_env");

const N = 500;
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};

// Deterministic RNG so every run tests the same 500 addresses.
let seed = 2050;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));

(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = false;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;

  for (let i = 0; i < 150; i++) {
    await wait(120);
    if (ev("typeof state !== 'undefined' && typeof emailClaimed === 'function' && typeof socYear === 'function'")) break;
  }
  await wait(300);
  ok(ev("typeof emailClaimed === 'function'"), "emailClaimed is available in the game");
  ok(ev("typeof socYear === 'function'"), "socYear is available in the game");

  // Start a life and put the game in 2050.
  const pk = {
    g: "m", first: "Test", last: "User",
    look: { skin: "#d9a274", eyes: "#3a2418", hair: "#5b3a22", seed: 1, hairCut: 0, brow: 0, wantBeard: 0, xHair: null },
    genes: [], genesNone: true, country: "us", city: "New York", talent: null, birthYear: 2001, lookMods: [],
  };
  ev("document.querySelector('.ll-fl')?.remove(); true");
  ev(`startLifeHere(${JSON.stringify(pk)})`);
  await wait(1500);
  ev("state.age = 49; state.birthYear = 2001; state.emails = []; state.emailClaims = {}; true");
  ok(ev("socYear()") === 2050, "game year is 2050");

  // Pull name pools from the game for realistic addresses.
  const raw = ev(`JSON.stringify((() => {
    try { const t = namesOf(state.country || "us"); return { first: [].concat(t.f || [], t.m || [], t.first || []), last: t.last || [] }; }
    catch (e) { return null; }
  })())`);
  let pool = raw ? JSON.parse(raw) : null;
  ok(!!pool && Array.isArray(pool.first) && pool.first.length > 0, "game name pool loaded");
  if (!pool || !pool.first.length) pool = { first: ["james", "mary", "john", "emily", "michael", "sarah"], last: ["smith", "jones", "brown", "lee", "garcia"] };

  const seen = new Set();
  const addrs = [];
  const styles = ["first+last", "first.last", "first+number", "first.last+number", "first+last+number", "firstlast"];
  while (addrs.length < N) {
    const f = String(pick(pool.first)).toLowerCase().replace(/[^a-z]/g, "");
    const l = String(pick(pool.last)).toLowerCase().replace(/[^a-z]/g, "");
    const n = rint(1, 999);
    const y = rint(1970, 2010);
    const style = pick(styles);
    let h;
    if (style === "first+last") h = f + l;
    else if (style === "first.last") h = f + "." + l;
    else if (style === "first+number") h = f + (rnd() < 0.5 ? rint(1, 99) : y);
    else if (style === "first.last+number") h = f + "." + l + (rnd() < 0.5 ? rint(1, 99) : y);
    else if (style === "first+last+number") h = f + l + (rnd() < 0.5 ? rint(1, 99) : y);
    else h = f + l;
    h = h.slice(0, 15);
    if (!h || seen.has(h)) continue;
    seen.add(h);
    addrs.push({ handle: h, style });
  }
  ok(addrs.length === N, N + " different gmail handles generated");

  // Try each like the UI: emailClaimed(prov, handle, domain) || duplicate in state.emails.
  const res = ev(`(() => {
    const addrs = ${JSON.stringify(addrs)};
    const out = { pass: 0, taken: 0, passStyles: {}, takenStyles: {}, samplesTaken: [], samplesPass: [] };
    for (const a of addrs) {
      const addr = a.handle + "@gmail.com";
      const taken = emailClaimed("gmail", a.handle, "gmail.com") || (state.emails || []).some((e) => e.addr === addr);
      if (taken) {
        out.taken++;
        out.takenStyles[a.style] = (out.takenStyles[a.style] || 0) + 1;
        if (out.samplesTaken.length < 8) out.samplesTaken.push(addr);
      } else {
        out.pass++;
        out.passStyles[a.style] = (out.passStyles[a.style] || 0) + 1;
        if (out.samplesPass.length < 8) out.samplesPass.push(addr);
        (state.emails ||= []).push({ prov: "gmail", addr, made: socYear(), inbox: [], pw: "test123", pwY: socYear() });
      }
    }
    return out;
  })()`);

  console.log("");
  console.log("==== 500 Gmail addresses, year 2050 ====");
  console.log("PASS (free):  " + res.pass);
  console.log("TAKEN:        " + res.taken);
  console.log("PASS by style:  " + JSON.stringify(res.passStyles));
  console.log("TAKEN by style: " + JSON.stringify(res.takenStyles));
  console.log("Sample pass:  " + JSON.stringify(res.samplesPass));
  console.log("Sample taken: " + JSON.stringify(res.samplesTaken));
  console.log("");
  ok(res.pass + res.taken === N, "total is 500");
  console.log(fails ? "FAILS: " + fails : "TODO OK");
  g.close();
})();
