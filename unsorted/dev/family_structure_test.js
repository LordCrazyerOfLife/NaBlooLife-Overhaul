// family_structure_test.js - real family ids/links in the running game, old-save migration, and Year Engine Age up.
// Boots the real game.html in jsdom with the content packs off.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => {
  if (!c) fails++;
  console.log((c ? "  ok   " : "  FAIL ") + m);
};

(async () => {
  const off = {};
  for (const id of allModIds()) off[id] = false;
  const g = await boot({ modsEnabled: off, quiet: true });
  for (let i = 0; i < 180; i++) {
    if (g.ev("typeof state !== 'undefined' && typeof lifeLive !== 'undefined' && lifeLive && !!state.lifeId && !!window.Engine && !!window.FL_FAMILY")) break;
    await wait(150);
  }
  await wait(400);

  const readModel = () =>
    JSON.parse(
      g.ev(`JSON.stringify((() => ({
        version: window.FL_FAMILY && FL_FAMILY.version,
        familyVer: state.familyVer,
        stateFid: state.fid || null,
        spouseFid: state.spouse && state.spouse.fid ? state.spouse.fid : null,
        parents: (state.parents || []).map((p) => ({ fid: p.fid, role: p.role, branch: p.branch, last: p.last, parents: p.parents || [], children: p.children || [], siblings: p.siblings || [], link: p.link })),
        fam: (state.family || []).map((m) => ({ kind: m.kind, g: m.g, fid: m.fid, last: m.last, link: m.link, gen: m.gen, branch: m.branch || null, parentId: m.parentId || null, parents: m.parents || [], siblings: m.siblings || [], children: m.children || [], dead: !!m.dead }))
      }))())`),
    );
  let model = readModel();
  const LINKS = ["blood", "adoptive", "step", "half", "in-law"];
  const famFids = new Set(model.fam.map((m) => m.fid));
  const parentFids = new Set(model.parents.map((p) => p.fid));
  const known = new Set([...famFids, ...parentFids, model.stateFid, model.spouseFid].filter(Boolean));

  ok(model.version === 3 && model.familyVer === 3, "family generation is v3 in the running game");
  ok(!!model.stateFid && model.fam.length >= 6, "the player has an id and a seeded extended family");
  ok(model.fam.every((m) => typeof m.fid === "string" && m.fid.length > 2) && famFids.size === model.fam.length, "every family member has a unique id");
  ok([...famFids].every((f) => !parentFids.has(f)), "family member ids and parent ids do not collide");
  ok(model.fam.every((m) => LINKS.includes(m.link)) && model.fam.every((m) => Number.isFinite(m.gen)), "every member has a relation type and generation");
  ok(model.parents.every((p) => p.fid && p.link === "blood" && p.branch && p.last && p.parents.length === 2), "parents have ids, branch, surname and two linked grandparents");

  const refsOk = model.fam.every((m) =>
    m.parents.every((id) => known.has(id)) &&
    m.siblings.every((id) => known.has(id)) &&
    m.children.every((id) => known.has(id)) &&
    (!m.parentId || known.has(m.parentId)),
  );
  ok(refsOk, "no parent, sibling, child or cousin link points to a missing person");

  const gps = model.fam.filter((m) => m.kind === "grandparent");
  const gpOf = (branch, g) => gps.find((m) => m.branch === branch && m.g === g);
  ok(["paternal", "maternal"].every((b) => gpOf(b, "m") && gpOf(b, "f")), "both branches have a grandfather and a grandmother");
  const father = model.parents.find((p) => p.role === "Father");
  const mother = model.parents.find((p) => p.role === "Mother");
  ok(
    father && mother &&
      father.parents.every((id) => gps.some((g) => g.fid === id && g.branch === "paternal")) &&
      mother.parents.every((id) => gps.some((g) => g.fid === id && g.branch === "maternal")),
    "father links to paternal grandparents and mother to maternal grandparents",
  );
  ok(father.children.includes(model.stateFid) && mother.children.includes(model.stateFid), "the player is a child of both parents");

  const aunts = model.fam.filter((m) => m.kind === "auntuncle");
  ok(aunts.length >= 2 && aunts.every((a) => a.parents.every((id) => gps.some((g) => g.fid === id && g.branch === a.branch))), "every aunt/uncle is a child of the grandparents of its branch");
  ok(
    aunts.some((a) => a.branch === "paternal" && a.siblings.includes(father.fid)) &&
      aunts.some((a) => a.branch === "maternal" && a.siblings.includes(mother.fid)),
    "aunts/uncles are siblings of the matching parent",
  );

  const cousins = model.fam.filter((m) => m.kind === "cousin");
  ok(cousins.length >= 1 && cousins.every((c) => {
    const p = aunts.find((a) => a.fid === c.parentId);
    return !!p && p.branch === c.branch && p.last === c.last && c.parents[0] === c.parentId && p.children.includes(c.fid);
  }), "every cousin hangs from a real aunt/uncle with the same branch and surname");

  const sibs = model.fam.filter((m) => m.kind === "sibling");
  ok(sibs.every((s) => s.parents.includes(father.fid) && s.parents.includes(mother.fid) && father.children.includes(s.fid) && mother.children.includes(s.fid)), "siblings share both real parents");

  // ---------------------------------------------------------------- old-save migration
  const mig = JSON.parse(
    g.ev(`JSON.stringify((() => {
      const deadOne = state.family.find((m) => m.kind === "grandparent");
      const deadName = deadOne.first;
      deadOne.dead = true;
      deadOne.diedAge = 70;
      for (const m of state.family) {
        delete m.fid; delete m.link; delete m.parents; delete m.siblings; delete m.children;
        if (m.kind === "cousin") delete m.parentId;
        if (m.kind === "cousin" || m.kind === "auntuncle") delete m.branch;
      }
      for (const p of state.parents) {
        delete p.fid; delete p.link; delete p.parents; delete p.children; delete p.siblings; delete p.branch; delete p.last;
      }
      state.familyVer = 2;
      window.FAMILY_ENSURE();
      const after = {
        ver: state.familyVer,
        allIds: state.family.every((m) => !!m.fid) && state.parents.every((p) => !!p.fid),
        unique: new Set(state.family.map((m) => m.fid)).size === state.family.length,
        deadPreserved: state.family.find((m) => m.kind === "grandparent" && m.first === deadName && m.dead === true) != null,
        count: state.family.length,
      };
      window.FL_FAMILY.ensure();
      after.countAfterSecond = state.family.length;
      after.uniqueAfterSecond = new Set(state.family.map((m) => m.fid)).size === state.family.length;
      return after;
    })())`),
  );
  ok(mig.ver === 3 && mig.allIds && mig.unique, "migrating a v2 family re-adds ids and keeps them unique");
  ok(mig.deadPreserved, "migration does not resurrect a dead relative");
  ok(mig.countAfterSecond === mig.count && mig.uniqueAfterSecond, "running the migration again adds no duplicates");
  model = readModel();
  const auntsAfter = model.fam.filter((m) => m.kind === "auntuncle");
  ok(
    model.fam.filter((m) => m.kind === "cousin").every((c) => {
      const p = auntsAfter.find((a) => a.fid === c.parentId);
      return !!p && p.branch === c.branch && p.last === c.last && c.parents[0] === c.parentId;
    }),
    "migrated cousins are re-linked to a real aunt/uncle",
  );

  // ---------------------------------------------------------------- Year Engine integration
  const ageBefore = g.ev("state.age");
  const runsBefore = g.ev("Engine.Year.stats().runs");
  g.ev("document.getElementById('ageBtn').click(); true");
  await wait(1000);
  ok(g.ev("state.age") === ageBefore + 1, "Age up still advances exactly one year through the Year Engine");
  ok(g.ev("Engine.Year.stats().runs") === runsBefore + 1, "one click runs the year pipeline once");
  ok(g.ev("Engine.Year.handlers().advance") >= 1 && g.ev("Engine.Year.legacy().length") > 0, "core advance and legacy listeners are registered in the year pipeline");
  ok(g.ev("Engine.Year.stats().errors") === 0 && g.ev("Engine.Diagnostics.errors().length") === 0, "the year and the engine report no errors");
  ok(g.ev("Engine.Systems.get('family') && Engine.Systems.get('family').state === 'started'"), "FamilySystem is registered and started in the engine");
  ok(g.ev("Engine.Systems.get('save') && Engine.Systems.get('save').state === 'started'"), "SaveSystem is registered and started in the engine");
  ok(g.ev("typeof Engine.Systems.api('family').ensure === 'function' && typeof Engine.Systems.api('save').save === 'function'"), "systems expose explicit API functions");
  ok(g.ev("typeof Engine.Diagnostics.report() === 'string' && /systems \\(/.test(Engine.Diagnostics.report())"), "Diagnostics lists the registered systems");

  g.close();
  console.log(fails ? `\nFALLAS: ${fails}` : "\nfamily structure OK");
  process.exit(fails ? 1 : 0);
})();
