// Chimera Body (twin look) must not leak to lovers / relatives.
// Run from unsorted/dev: node chimera_look_test.js
const fs = require("fs");
const path = require("path");
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
const pick = (genes) => ({ g: "m", first: "Hotel", last: "Tester", look: { skin: "#e0b090", eyes: "#222222", hair: "#aa5533", seed: 77, hairCut: 1, brow: 1, wantBeard: 0, xHair: null }, genes, genesNone: genes.length === 0, country: "us", city: "Miami", talent: null, birthYear: 1990, lookMods: [] });

(async () => {
  // static guards (the jsdom run below checks the live objects)
  const av = fs.readFileSync(path.join(__dirname, "../../scripts/core/02-avatar-and-faces.js"), "utf8");
  const fv = fs.readFileSync(path.join(__dirname, "../../scripts/core/28-family-tree-view.js"), "utf8");
  ok(!/state\.look \|\| \{ hair:/.test(av) && /an NPC without its own look gets a neutral face/.test(av), "npcFace fallback no longer borrows the player's look");
  ok(/chimera.*only inherited from a parent.*never a random roll on NPCs/.test(fv) && /c = 0;\s*\n\s*\(n\[i\.id\] = Math\.min\(0\.95, c\)\)/.test(fv), "ftGenes never rolls chimera for NPCs without a parent who has it");

  const enabled = {}; for (const id of allModIds()) enabled[id] = false;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  for (let i = 0; i < 200; i++) { await wait(100); if (ev("typeof startLifeHere === 'function' && !!state.lifeId")) break; }
  await wait(300);
  ev(`document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); startLifeHere(${JSON.stringify(pick(["chimera"]))})`);
  await wait(1400);
  ok(ev("state.look.twin === 1"), "player with the chimera gene gets the twin look");
  ev(`document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); state.age = 25; state.dead = false; state.lovers = []; for (let i = 0; i < 8; i++) { const l = makeLover({}); l.first = "Love" + i; l.main = i === 0; state.lovers.push(l); } state.spouse = state.lovers[0]; state.lovers[0].married = true; true`);
  ok(ev("state.lovers.every((l) => !l.look.twin)"), "new lovers from makeLover have no twin look (randomLook never sets it)");
  // simulate a partner who got the twin look by a bad gene roll / copied look
  ev("state.lovers[0].look.twin = 1; state.parents.forEach((p) => { p.look.twin = 1; }); state.family.forEach((f) => { if (f.look) f.look.twin = 1; }); true");
  ev("(() => { try { openFamilyTree(); return true; } catch (e) { return String(e); } })()");
  await wait(900);
  ok(ev("!state.lovers[0].look.twin"), "opening the family tree strips the twin look from a partner without the chimera gene");
  ok(ev("state.lovers.slice(1).every((l) => !l.look.twin)"), "other lovers keep no twin look");
  ok(ev("!!state.spouse && state.spouse === state.lovers[0] && state.spouse.look.twin !== 1"), "spouse is the same clean partner");
  ev(`document.querySelectorAll('.notice-wrap, .ev-wrap.open').forEach((n) => n.classList.remove('open')); true`);
  g.close();
  process.exit(fails ? 1 : 0);
})();
