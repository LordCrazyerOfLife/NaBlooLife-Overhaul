// Family tree screen: genes and traits, tooltips, cards, and the death chance.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
// 1. GENES, YEARS AND INHERITANCE (line 23)
// 2. TRAIT ICONS AND SPRITES (line 254)
// 3. TOOLTIPS (line 301)
// 4. TREE NODES, ERAS AND CAVE FACES (line 390)
// 5. FAMILY CARDS AND GROUPS (line 609)
// 6. RENDERING THE FAMILY TREE (line 697)
// 7. FIT AND WAR SCENES (line 995)
// 8. DRAWING THE TREE LINES (line 1141)
// 9. FACTS, BIO AND DETAIL SCREEN (line 1775)
// 10. GENE PICTURES AND TRAIT LIST (line 1950)
// 11. CONTEXT AND LATE ANCESTORS (line 2028)
// 12. PERSON PAGE AND SCREEN ROWS (line 2169)
// 13. CARDS ON THE PERSON PAGE (line 2372)
// 14. DEATH CHANCE (line 2530)

// =================================================================================================
// 1. GENES, YEARS AND INHERITANCE
// =================================================================================================
function ftSpr(key, size = 40, extraClass = "") {
  const sprite = FT_SPR[key];
  if (!sprite) {
    return "";
  }
  const [sheet, sheetX, sheetY, spriteW, spriteH] = sprite;
  const [sheetUrl, sheetW, sheetH] = FT_SHEETS[sheet];
  const frame = Math.max(spriteW, spriteH) + 6;
  const centerX = sheetX + spriteW / 2;
  const centerY = sheetY + spriteH / 2;
  return `<span class="ft-spr ${extraClass}" style="width:${size}px;height:${size}px;background-image:url(${sheetUrl});background-size:${((sheetW / frame) * 100).toFixed(2)}% ${((sheetH / frame) * 100).toFixed(2)}%;background-position:${(((centerX - frame / 2) / (sheetW - frame)) * 100).toFixed(2)}% ${(((centerY - frame / 2) / (sheetH - frame)) * 100).toFixed(2)}%"></span>`;
}
function ftYears(person) {
  const nowYear = ftNow();
  if (person === state) {
    return [state.birthYear, nowYear];
  }
  if (person.anc) {
    return [person.born, Math.min(person.born + person.life, nowYear)];
  }
  const bornYear =
    person.ageAtBirth != null
      ? state.birthYear - person.ageAtBirth
      : state.birthYear - (person.ageOffset ?? 0);
  return [bornYear, person.dead ? bornYear + (person.diedAge || 0) : nowYear];
}
document.head.insertAdjacentHTML(
  "beforeend",
  `<style>${FT_CONDS.map(
    ({ id: condId, col: color }) =>
      `.ft-tree[data-hl="${condId}"] .ft-card:not(.has-${condId}){opacity:.25;filter:grayscale(1)}.ft-tree[data-hl="${condId}"] .ft-card.has-${condId}{box-shadow:0 0 0 3px ${color},0 0 22px 6px ${color}}.ft-tree[data-hl="${condId}"] .ft-svg .ln:not(.ln-${condId}){opacity:.06}.ft-tree[data-hl="${condId}"] .ft-svg .tl-${condId}{display:inline}.ft-tree[data-hl="${condId}"] .ft-fx:not(.fx-${condId}),.ft-tree[data-hl="${condId}"] .ft-gc{opacity:.35}`,
  ).join("")}</style>`,
);
// A condition can show up only if the person lived past its start age and was old enough to have it.
const ftAllowed = (person, cond) => {
  let [bornYear, endYear] = ftYears(person);
  if (person === state ? !state.dead : !person.anc && !person.dead) {
    endYear = Math.max(endYear, bornYear + 80);
  }
  return (
    endYear >= cond.from + 1 && bornYear + 40 >= cond.from && endYear - bornYear >= Math.min(cond.onset, 3)
  );
};
const ftForm = (person, cond) => {
  const form = FT_COND[cond.id || cond].form;
  if (!form) {
    return null;
  }
  const [bornYear, endYear] = ftYears(person);
  person.formSeed ??= Math.random();
  return form(Math.max(bornYear + 16, Math.min(endYear, bornYear + 30)), person.formSeed);
};
// Rolls the conditions a new person gets. Each carrier relative raises the odds: 1 - (1 - pass) ^ carriers.
function ftGenes(person, relatives = []) {
  if (!person || person.conds) {
    return person && person.conds;
  }
  const picked = [];
  const pool = [];
  const byId = {};
  const addRelatives = (relatives = relatives.filter((rel) => rel && rel.conds)).filter((rel) =>
    rel.conds.some((item) => FT_COND[item.id] && FT_COND[item.id].grp === "add"),
  );
  const isMale = person === state ? PG() === "m" : (person.g || person.gender) === "m";
  for (const cond of [...FT_CONDS].sort(() => Math.random() - 0.5)) {
    if (!ftAllowed(person, cond)) {
      continue;
    }
    const carriers = relatives.filter((rel) => rel.conds.some((item) => item.id === cond.id));
    let roll = carriers.length
      ? 1 - (1 - cond.pass) ** carriers.length
      : relatives.length
        ? cond.base * 0.6
        : cond.base;
    if (cond.grp === "gene") {
      if (cond.fOnly && isMale) {
        roll *= 0.1;
      }
      byId[cond.id] = Math.min(0.95, roll);
      if (
        person.genes
          ? person.genes.includes(cond.id)
          : (person.forceGenes || []).includes(cond.id) || chance(roll)
      ) {
        pool.push({
          id: cond.id,
          par: carriers,
          general: false,
        });
      }
      continue;
    }
    let lastCarriers = carriers;
    if (cond.grp === "add" && !carriers.length && addRelatives.length) {
      roll = Math.max(roll, cond.base * 2.5);
      lastCarriers = addRelatives;
    }
    byId[cond.id] = Math.min(0.95, roll);
    if (picked.length < 4 && chance(roll)) {
      picked.push({
        id: cond.id,
        par: lastCarriers,
        general: lastCarriers !== carriers,
      });
    }
  }
  person.risk = byId;
  geneLook(
    person.look,
    pool.map((item) => item.id),
  );
  return (person.conds = [...picked, ...pool]);
}
function ftInheritAll(me, kin) {
  const cave = me.cave;
  [...me.gp, ...me.p.flat(), ...me.m.flat()].forEach((rel) => {
    ftServe(rel);
    if (!!rel && !!rel.look && (!rel.mil || !rel.mil.active)) {
      delete rel.look.milHat;
    }
  });
  ftServeNow(kin);
  [...kin.cousins, ...kin.aus, ...kin.sibs, kin.dad, kin.mom].forEach((rel) => {
    if (rel && rel.mil && rel.mil.active && (rel.dead || ftNow() - ftYears(rel)[0] >= 60)) {
      rel.mil.active = false;
      rel.mil.years = Math.max(1, ftYears(rel)[1] - rel.mil.y);
      if (rel.look) {
        delete rel.look.milHat;
      }
    }
    if (!rel) {
      return;
    }
    const isMil = rel.mil && rel.mil.active && !rel.dead;
    const age = ftNow() - ftYears(rel)[0];
    const milJob = isMil ? `${rel.mil.branch} ${rel.mil.rank}` : null;
    if (isMil) {
      const profile = profileOf(rel, age);
      profile.job = milJob;
      profile.milJob = milJob;
    } else {
      if (rel.look) {
        delete rel.look.milHat;
      }
      if (rel.prof && rel.prof.milJob) {
        if (rel.prof.job === rel.prof.milJob) {
          rel.prof.job = age >= 65 ? FL_I18N.L("FAMILY_EVENTS_RETIRED") : jobFor(age);
        }
        delete rel.prof.milJob;
      }
    }
  });
  if (!state.conds && state.customGenes !== false) {
    (state.genes || []).forEach((trait) => {
      const donor = trait === "tetrachromacy" ? kin.mom : chance(0.5) ? kin.dad : kin.mom;
      if (trait !== "chimera" && donor && !donor.conds && chance(Math.min(0.8, FT_COND[trait].pass * 1.4))) {
        (donor.forceGenes ||= []).push(trait);
      }
    });
  }
  ftGenes(cave.elder);
  ftGenes(cave.mom);
  ftGenes(cave.dad, [cave.elder]);
  cave.kids.forEach((rel) => ftGenes(rel, [cave.dad, cave.mom]));
  const heir = cave.kids.find((kid) => kid.heir);
  for (const [pairs, side] of [
    [me.p, 0],
    [me.m, 1],
  ]) {
    for (let level = pairs.length - 1; level >= 0; level--) {
      const first = pairs[level][side];
      const second = pairs[level][1 - side];
      ftGenes(first, level === pairs.length - 1 ? [heir] : pairs[level + 1]);
      ftGenes(second);
    }
  }
  const [gpFather, gpMother, gpFather2, gpMother2] = me.gp;
  ftGenes(gpFather, me.p[0]);
  ftGenes(gpMother);
  ftGenes(gpMother2, me.m[0]);
  ftGenes(gpFather2);
  ftGenes(kin.dad, [gpFather, gpMother]);
  ftGenes(kin.mom, [gpFather2, gpMother2]);
  kin.aus.forEach((rel) => ftGenes(rel, rel.ftSide === "P" ? [gpFather, gpMother] : [gpFather2, gpMother2]));
  [state, ...kin.sibs].forEach((rel) => ftGenes(rel, [kin.dad, kin.mom]));
  if (kin.partner) {
    ftGenes(kin.partner);
  }
  [...kin.cousins, ...kin.nibs, ...kin.ckids].forEach((rel) => ftGenes(rel, rel.ftPar ? [rel.ftPar] : []));
  btBloodline(kin);
}
function btBloodline(child) {
  if (state.customGenes !== false || state.genesBloodline || state.genesShown) {
    return;
  }
  state.genesBloodline = true;
  const parents = [child.dad, child.mom].filter((rel) => rel && rel.conds);
  const isMale = PG() === "m";
  const picked = [];
  state.risk ||= {};
  for (const cond of BIRTH_TRAITS) {
    const info = FT_COND[cond.id];
    const carriers = parents.filter((rel) => rel.conds.some((item) => item.id === cond.id));
    let roll = carriers.length
      ? 1 - (1 - info.pass) ** carriers.length
      : parents.length
        ? info.base * 0.6
        : info.base;
    if (info.fOnly && isMale) {
      roll *= 0.1;
    }
    state.risk[cond.id] = Math.min(0.95, roll);
    if (chance(roll)) {
      picked.push({
        id: cond.id,
        par: carriers,
        general: false,
        odds: roll,
      });
    }
  }
  state.conds = [
    ...(state.conds || []).filter((item) => !FT_COND[item.id] || FT_COND[item.id].grp !== "gene"),
    ...picked,
  ];
  state.genes = picked.map((item) => item.id);
  geneLook(state.look, state.genes);
}
// =================================================================================================
// 2. TRAIT ICONS AND SPRITES
// =================================================================================================
const ftActive = (person, cond) => person.age >= FT_COND[cond.id].onset;
const ftFxHTML = (person, cond) =>
  `<div class="ft-fx fx-${cond.id}${ftActive(person, cond) ? "" : " carrier"}" style="--cc:${FT_COND[cond.id].col}"></div>`;
const FT_ICONS = {
  depression:
    '<path d="M7 14.5a3.6 3.6 0 1 1 .7-7.1A4.8 4.8 0 0 1 16.9 8.7 3 3 0 0 1 17 14.5z"/><path d="M8.5 17.5l-.8 2.2M12 17.5l-.8 2.2M15.5 17.5l-.8 2.2"/>',
  bipolar: '<circle cx="12" cy="12" r="7.5"/><path class="f" d="M12 4.5a7.5 7.5 0 0 0 0 15z"/>',
  anxiety: '<path d="M2.5 12.5h4l2-5 3.2 10 2.8-7 1.6 2h5.4"/>',
  adhd: '<path class="f" d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6z"/>',
  ocd: '<path d="M16.5 3.5l3 3-3 3M5 11.5v-1.5a3.5 3.5 0 0 1 3.5-3.5h11M7.5 20.5l-3-3 3-3M19 12.5V14a3.5 3.5 0 0 1-3.5 3.5h-11"/>',
  schizophrenia: '<path d="M3.5 4.5h11v7h-6l-3.5 3v-3h-1.5z"/><path d="M17.5 9.5h3v7h-1.5v3l-3.5-3h-5v-2"/>',
  addiction: '<path d="M9.5 2.5h5M10.5 2.5v4.2L8 10v10.5h8V10l-2.5-3.3V2.5"/><path d="M8 14h8"/>',
  insomnia: '<path class="f" d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z"/>',
  ptsd: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8.2-7.5 9.5-4.3-1.3-7.5-5-7.5-9.5V6z"/><path d="M13 7.5l-2.5 4.5h3L11 16.5"/>',
  eating: '<circle cx="12" cy="13" r="6.5"/><path d="M12 6.5c0-2 1-3 2.5-3.5"/>',
  nicotine: '<path d="M3 15h14v3.5H3zM17 15h4v3.5h-4"/><path d="M18 12c0-2 2-2 2-4s-1.5-2.5-1.5-4"/>',
  cannabis:
    '<path d="M12 21v-7M12 14c-1-4-1-7 0-11 1 4 1 7 0 11zM12 14c-3-2-5.5-4-7-7 3.5 1 5.5 3 7 7zM12 14c3-2 5.5-4 7-7-3.5 1-5.5 3-7 7z"/>',
  opioid:
    '<rect x="4" y="9" width="16" height="7" rx="3.5" transform="rotate(-35 12 12.5)"/><path d="M9.5 8.5l5 8"/>',
  cocaine:
    '<path d="M3 17.5h18M6 14.5h12"/><circle class="f" cx="9" cy="10" r="1"/><circle class="f" cx="13" cy="9" r="1"/><circle class="f" cx="15" cy="11.5" r="1"/>',
  gambling:
    '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle class="f" cx="9" cy="9" r="1.4"/><circle class="f" cx="15" cy="15" r="1.4"/><circle class="f" cx="12" cy="12" r="1.4"/>',
  caffeine:
    '<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3"/>',
  gaming:
    '<path d="M7 8.5h10a4 4 0 0 1 3.8 5.3l-1 3a2.2 2.2 0 0 1-3.8.7L14.5 16h-5L8 17.5a2.2 2.2 0 0 1-3.8-.7l-1-3A4 4 0 0 1 7 8.5z"/><path d="M8.5 11v3M7 12.5h3"/>',
  internet: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
};
const ftIco = (condId, extraClass = "", color = "") => {
  const info = FT_COND[condId];
  if (info.img) {
    return `<span class="ft-ico sp ${extraClass}" style="--cc:${info.col}"${color}>${ftGenePic(info, 16)}</span>`;
  } else if (info.spr) {
    return `<span class="ft-ico sp ${extraClass}" style="--cc:${info.col}"${color}>${ftSpr(info.spr, 16, info.gray ? "gray" : "")}</span>`;
  } else {
    return `<span class="ft-ico ${extraClass}" style="--cc:${info.col}"${color}><svg viewBox="0 0 24 24">${FT_ICONS[condId]}</svg></span>`;
  }
};
const ftDotHTML = (condId, big = "") => ftIco(condId, big ? "lg" : "");
function ftGenePic(info, size) {
  return `<span class="ft-spr" style="width:${size}px;height:${size}px;background:url(${info.img}) center/contain no-repeat"></span>`;
}
// =================================================================================================
// 3. TOOLTIPS
// =================================================================================================
const ftTip = document.createElement("div");
ftTip.className = "ft-tip";
ftWrap.append(ftTip);
const ftSbTree = blScroll(ftScroll);
const ftSbDlg = blScroll(ftDlg, "light");
blScroll(ev, "light");
let ftTipKey = null;
const ftTipPos = (x, y) => {
  const wrapW = ftWrap.clientWidth;
  const wrapH = ftWrap.clientHeight;
  const tipW = ftTip.offsetWidth;
  const tipH = ftTip.offsetHeight;
  ftTip.style.left = Math.max(6, Math.min(x + 14, wrapW - tipW - 6)) + "px";
  ftTip.style.top = (y + 16 + tipH > wrapH ? Math.max(6, y - tipH - 12) : y + 16) + "px";
};
const ftTipShow = (html, x, y, key = html, withFace = null) => {
  if (ftTipKey !== key) {
    ftTipKey = key;
    ftTip.innerHTML = html;
    if (withFace) {
      ftTip.querySelector(".tt-face")?.replaceWith(withFace);
    }
  }
  ftTip.classList.add("show");
  ftTipPos(x, y);
};
const ftTipHide = () => {
  ftTip.classList.remove("show");
  ftTipKey = null;
};
const ftTipAt = (ev) => {
  const box = ftWrap.getBoundingClientRect();
  return [ev.clientX - box.left, ev.clientY - box.top];
};
ftTree.addEventListener("mousemove", (ev) => {
  const el = ev.target.closest("[data-tip]");
  if (!el) {
    return;
  }
  const tip = el.dataset.tip;
  const isTrait = tip.startsWith('<div class="ft-tr"');
  ftTipShow(
    isTrait
      ? `<div class="tt-tag">${FL_I18N.L("FAMILY_TREE_PASSED_DOWN")}</div><div class="tt-rows">${tip}</div>`
      : `<div class="tt-tag">${FL_I18N.L("FAMILY_TREE_THIS_GENERATION")}</div><div class="none" style="font-style:normal;color:#333;padding-top:8px">${tip}</div>`,
    ...ftTipAt(ev),
    tip,
  );
});
ftTree.addEventListener("mouseout", (ev) => {
  if (ev.target.closest("[data-tip]")) {
    ftTipHide();
  }
});
ftScroll.addEventListener("scroll", ftTipHide);
const ftParNames = (person) =>
  person.par.length
    ? FL_I18N.L("FAMILY_TREE_INHERITED_FROM_3") + person.par.map((who) => (who === state ? "you" : who.first)).join(" & ")
    : L("FAMILY_TREE_NO_FAMILY_HISTORY_IT_STARTED");
function ftCardTip(person) {
  const conds = ftConds(person.src);
  return `<div class="tt-tag">${conds.length ? L("FAMILY_TREE_HEREDITARY_TRAITS") : L("LIFE_AND_FAMILY_TREE")}</div><div class="tt-head${person.dead ? " dead" : ""}"><span class="tt-face"></span><div><h5>${person.first} ${person.last}</h5><div class="sub">${person.title}${person.dead ? FL_I18N.L("FAMILY_TREE_DIED_AT_2", { AGE: person.age }) : ` · age ${person.age}`}</div></div></div><div class="tt-rows">${conds.length
      ? conds
          .map((cond) => {
            const info = FT_COND[cond.id];
            const isActive = ftActive(person, cond);
            const hooked = ftForm(person.src, cond);
            return `<div class="ft-tr" style="--cc:${info.col}">${ftTraitPic(person, cond, 30)}<div><b>${info.name}</b>${isActive ? "" : "<em>carrier</em>"}${hooked ? `<small>${FL_I18N.L("FAMILY_TREE_HOOKED_ON", { HOOKED: hooked[0] })}</small>` : ""}<small class="from">${isActive ? ftParNames(cond) : L("FAMILY_TREE_USUALLY_SHOWS_BY_AGE", { FT_PAR_NAMES: ftParNames(cond), ONSET: info.onset })}</small><small>${info.desc}</small></div></div>`;
          })
          .join("")
      : `<div class="none">${FL_I18N.L("FAMILY_TREE_NO_HEREDITARY_CONDITIONS", { FT_SPR: ftSpr("happy", 22) })}</div>`}</div><div class="tt-foot">${FL_I18N.L("FAMILY_TREE_CLICK_FOR_THEIR_FULL_PROFILE")}</div>`;
}
const ftTipFace = (person) => {
  if (person.cave) {
    return ftCaveFace(person);
  }
  const activeCond = ftConds(person.src).find((cond) => ftActive(person, cond));
  return npcFace(
    person.look || randomLook(person.g, person.age),
    person.g,
    Math.max(0, person.age),
    activeCond && activeCond.id === "depression" ? "sad" : "happy",
  );
};
// =================================================================================================
// 4. TREE NODES, ERAS AND CAVE FACES
// =================================================================================================
function ftNode(person, title, extra = {}) {
  const nowYear = ftNow();
  let info;
  if (person === state) {
    info = {
      first: state.first,
      last: SURNAME,
      g: PG(),
      look: state.look,
      born: state.birthYear,
      age: state.age,
      dead: false,
      you: true,
    };
  } else if (person.anc) {
    const dead = person.born + person.life <= nowYear;
    if (person.look && person.born < 1940) {
      person.look.accRoll = person.look.hatRoll = 1;
    }
    info = {
      first: person.first,
      last: person.last,
      g: person.g,
      look: person.look,
      born: person.born,
      dead: dead,
      age: dead ? person.life : nowYear - person.born,
      country: person.country,
      cave: !!person.cave,
    };
  } else {
    info = person.role
      ? {
          first: person.first,
          last: SURNAME,
          g: person.gender,
          look: person.look,
          born: state.birthYear - person.ageAtBirth,
          dead: !!person.dead,
          age: person.dead ? person.diedAge : person.ageAtBirth + state.age,
        }
      : {
          first: person.first,
          last: person.last,
          g: person.g,
          look: person.look,
          born: state.birthYear - (person.ageOffset ?? 0),
          dead: !!person.dead,
          age: person.dead ? person.diedAge : person.ageOffset != null ? relAge(person) : person.age || 25,
        };
  }
  const royal =
    person === state
      ? state.royal && !state.royal.abdicated
        ? {
            ...state.royal,
            nth: state.royal.dynasty && state.royal.dynasty.nth,
            heir: true,
          }
        : null
      : person.royal || null;
  return Object.assign(
    info,
    {
      src: person,
      title: title,
      royal: royal,
      country: info.country || person.country || state.country,
      famous: person.famous,
      anc: !!person.anc,
      died: info.dead ? info.born + info.age : null,
      rel: person.anc ? null : person.rel,
    },
    extra,
  );
}
const ftOrd = (num) =>
  num +
  ({
    2: "nd",
    3: "rd",
  }[num] || "th");
const GT = (gen) =>
  ["", "", FL_I18N.L("FAMILY_TREE_GRAND"), "Great-Grand", "Great-Great-Grand", "Great-Great-Great-Grand"][gen] ||
  L("FAMILY_TREE_GREAT_GRAND", { FT_ORD: ftOrd(gen - 2) });
const FT_ART = {
  cave: ["eras/s-cave.png?v=5", L("FAMILY_TREE_STONE_AGE_SCENE"), "#c8bcac"],
  c1700: ["eras/s-victorian.png?v=5", L("FAMILY_TREE_GAS_LIT_CITY_SCENE"), "#aeabb1"],
  c1800: ["eras/s-western.png?v=5", L("FAMILY_TREE_FRONTIER_TOWN_SCENE"), "#abafb2"],
  c1850: ["eras/s-victorian.png?v=5", L("FAMILY_TREE_GAS_LIT_CITY_SCENE"), "#aeabb1"],
  c1900: ["eras/s-ww2.png?v=5", L("FAMILY_TREE_WAR_TORN_TOWN_SCENE"), "#7f8080"],
  c1950: ["eras/s-suburb.png?v=5", L("FAMILY_TREE_POST_WAR_SUBURB_SCENE"), "#a5aea5"],
  c1970: ["eras/s-seventies.png?v=5", L("FAMILY_TREE_1970S_CITY_SCENE"), "#b3ac9a"],
  c2000: ["eras/s-modern.png?v=5", L("FAMILY_TREE_MODERN_CITY_SCENE"), "#7fb0cb"],
};
const FT_ERAS = [
  {
    to: -3000,
    name: L("FAMILY_TREE_STONE_AGE_ICE_AGE_HUNTER"),
    col: "#4a3f33",
    art: FT_ART.cave,
    old: 1,
  },
  {
    to: 1800,
    name: L("FAMILY_TREE_1700S_AGE_OF_ENLIGHTENMENT"),
    col: "#6e5f48",
    art: FT_ART.c1700,
    old: 1,
  },
  {
    to: 1850,
    name: L("FAMILY_TREE_EARLY_1800S_ROMANTIC_ERA"),
    col: "#3f3d27",
    art: FT_ART.c1800,
    old: 1,
  },
  {
    to: 1900,
    name: L("FAMILY_TREE_LATE_1800S_VICTORIAN_ERA"),
    col: "#3a2a22",
    art: FT_ART.c1850,
  },
  {
    to: 1946,
    name: L("FAMILY_TREE_EARLY_1900S_JAZZ_AGE_WORLD"),
    col: "#3b352f",
    art: FT_ART.c1900,
  },
  {
    to: 1965,
    name: L("FAMILY_TREE_MID_CENTURY_POST_WAR_AMERICA"),
    col: "#5e5b57",
    art: FT_ART.c1950,
  },
  {
    to: 1997,
    name: L("FAMILY_TREE_1970S_90S_DISCO_TO_DIAL"),
    col: "#2e1e18",
    art: FT_ART.c1970,
  },
  {
    to: 9999,
    name: L("FAMILY_TREE_MODERN_DAY"),
    col: "#2a2f4a",
    art: FT_ART.c2000,
  },
];
const ftEra = (year) => FT_ERAS.find((era) => year < era.to);
const FT_CAVE_SHEETS = {
  clan: ["cave/faces-clan.webp", 1536, 1024],
  pair: ["cave/faces-pair.webp", 1774, 887],
  elders: ["cave/faces-elders.webp", 1448, 1086],
};
// Each sprite is [sheet, x, y, size, gender, age group] in pixels of that face sheet.
// Gender "x" matches either gender.
const FT_CAVE_SPRITES = (() => {
  const xs = [96, 262, 430, 600, 770, 938, 1110, 1280, 1450];
  const list = [];
  "m m m m m f f m m"
    .split(" ")
    .forEach((gender, index) =>
      list.push(["clan", xs[index], 104, 188, gender, index === 3 ? "elder" : "adult"]),
    );
  xs.forEach((x) => list.push(["clan", x, 292, 188, "f", "adult"]));
  "m m m m m m f f b"
    .split(" ")
    .forEach((gender, index) =>
      list.push([
        "clan",
        xs[index],
        478,
        188,
        gender === "b" ? "x" : gender,
        gender === "b" ? "baby" : "kid",
      ]),
    );
  [
    [40, 28, 372, 428, "m", "adult"],
    [436, 40, 444, 444, "f", "adult"],
    [916, 32, 392, 432, "m", "elder"],
    [1348, 60, 416, 416, "f", "adult"],
  ].forEach(([x, y, w, h, gender, ageGroup]) =>
    list.push(["pair", x + w / 2, y + h / 2, Math.max(w, h) * 1.02, gender, ageGroup]),
  );
  [
    [64, 8, 316, 310, "m"],
    [416, 8, 296, 308, "m"],
    [744, 28, 312, 292, "f"],
    [1120, 0, 236, 300, "f"],
    [64, 318, 316, 300, "m"],
    [428, 320, 264, 308, "f"],
    [776, 344, 236, 264, "m"],
    [1092, 328, 292, 268, "f"],
  ].forEach(([x, y, w, h, gender]) =>
    list.push(["elders", x + w / 2, y + h / 2, Math.max(w, h) * 1.04, gender, "elder"]),
  );
  return list;
})();
function ftCaveFace(person) {
// Age bands: under 3 is a baby, under 14 a kid, under 40 an adult, otherwise an elder.
  const ageGroup = person.age < 3 ? "baby" : person.age < 14 ? "kid" : person.age < 40 ? "adult" : "elder";
  const matches = FT_CAVE_SPRITES.filter(
    (sprite) => sprite[5] === ageGroup && (sprite[4] === person.g || sprite[4] === "x"),
  );
  const pool = matches.length ? matches : FT_CAVE_SPRITES.filter((sprite) => sprite[5] === ageGroup);
  const key = ageGroup + person.g;
  person.src.sprites ??= {};
  person.src.sprites[key] ??= rint(0, pool.length - 1);
  const [sheetKey, sx, sy, size] = pool[person.src.sprites[key] % pool.length];
  const [sheetUrl, sheetW, sheetH] = FT_CAVE_SHEETS[sheetKey];
  const div = document.createElement("div");
  div.className = "fc cave";
  div.style.cssText = `background-image:url(${sheetUrl});background-size:${((sheetW / size) * 100).toFixed(2)}% auto;background-position:${(((sx - size / 2) / (sheetW - size)) * 100).toFixed(2)}% ${(((sy - size / 2) / (sheetH - size)) * 100).toFixed(2)}%`;
  return div;
}
// =================================================================================================
// 5. FAMILY CARDS AND GROUPS
// =================================================================================================
function ftCard(person) {
  const el = document.createElement("div");
  el.className = `ft-card ${person.g}${person.dead ? " dead" : ""}${person.famous ? " famous" : ""}${person.royal && !person.famous ? " royal" : ""}${person.you ? " you" : ""}`;
  const conds = ftConds(person.src);
  const topCond = conds.find((cond) => ftActive(person, cond));
  const face = topCond && topCond.id === "depression" ? "sad" : "happy";
  let tag;
  if (person.cave) {
    tag = ftCaveFace(person);
  } else {
    tag = npcFace(person.look || randomLook(person.g, person.age), person.g, Math.max(0, person.age), face);
    tag.classList.add("fc");
  }
  el.append(tag);
  el.insertAdjacentHTML(
    "beforeend",
    `<b>${person.first} ${person.last}</b><span class="rl">${person.cardTitle || person.title}</span>${person.cave ? `<span class="ag">c. ${ftY(person.born)}</span>` : `<span class="ag"><img src="flags/${person.country}.png" alt="">${person.dead ? `${person.born}–${person.died}` : FL_I18N.L("MENUS_AND_AGE", { AGE: person.age })}</span>`}<span class="ft-pill">${person.dead ? '<img src="emoji/2620-fe0f.png" alt="" style="width:11px;height:11px;filter:brightness(3)">' + (person.cave ? L("FAMILY_TREE_DIED_AT", { AGE: person.age }) : FL_I18N.L("FAMILY_TREE_DECEASED")) : "♥ Alive"}</span>`,
  );
  if (conds.length) {
    conds.forEach((item) => el.classList.add("has-" + item.id));
    if (topCond) {
      el.classList.add("c-" + topCond.id);
    }
    const chips = conds.length > 4 ? conds.slice(0, 3) : conds;
    el.insertAdjacentHTML(
      "beforeend",
      `<div class="ft-cbadges">${chips.map((cond) => ftIco(cond.id, ftActive(person, cond) ? "" : "carrier")).join("")}${conds.length > chips.length ? `<span class="ft-ico ft-more">+${conds.length - chips.length}</span>` : ""}</div>`,
    );
    el.insertAdjacentHTML("beforeend", ftFxHTML(person, topCond || conds[0]));
  }
  const setHover = (on) => {
    ftTree.classList.toggle("hovering", on && !!person._fi);
    if (person._fi) {
      ftTree
        .querySelectorAll(`.ft-svg .gl[data-who~="${person._fi}"]`)
        .forEach((node) => node.classList.toggle("lit", on));
    }
    if (person._fi) {
      ftTree
        .querySelectorAll(`.ft-inh[data-who~="${person._fi}"]`)
        .forEach((node) => node.classList.toggle("hov", on));
    }
  };
  el.onmouseenter = (ev) => {
    ftTipShow(ftCardTip(person), ...ftTipAt(ev), person, ftTipFace(person));
    setHover(true);
  };
  el.onmousemove = (ev) => ftTipPos(...ftTipAt(ev));
  el.onmouseleave = () => {
    ftTipHide();
    setHover(false);
  };
  const tagHtml = person.royal
    ? `<span class="ft-tag royal"><img src="royal/crown.png" alt="">${person.royal.founder ? FL_I18N.L("FAMILY_TREE_FOUNDER") : person.royal.heir ? FL_I18N.L("FAMILY_TREE_HEIR") : FL_I18N.L("FAMILY_TREE_ROYAL")}</span>`
    : "";
  if (person.royal && !person.famous) {
    el.insertAdjacentHTML("beforeend", tagHtml);
  }
  if (person.famous) {
    el.insertAdjacentHTML(
      "beforeend",
      `${tagHtml || '<span class="ft-tag">★ FAMOUS</span>'}<div class="ft-orbit">${[0, 60, 120, 180, 240, 300].map((deg, index) => `<span style="transform:rotate(${deg}deg) translate(66px) rotate(-${deg}deg);animation-delay:${index * 0.23}s"></span>`).join("")}</div>`,
    );
  }
  el.onclick = () => {
    ftTipHide();
    play("toList");
    ftPerson(person);
  };
  person.el = el;
  el._n = person;
  return el;
}
const ftGroup = (group, couple) => {
  const div = document.createElement("div");
  div.className = "ft-grp" + (couple ? " couple" : "");
  group.forEach((person) => div.append(ftCard(person)));
  if (couple && group.length === 2) {
    div.insertAdjacentHTML(
      "beforeend",
      `<div class="ft-heart${group.some((person) => person.dead) ? " gone" : ""}">❤️</div>`,
    );
  }
  return div;
};
// =================================================================================================
// 6. RENDERING THE FAMILY TREE
// =================================================================================================
function openFamilyTree() {
  ftPrepare().then(ftRenderTree, ftRenderTree);
}
function ftRenderTree() {
  const setup = ftSetup();
  ftNow();
  const family = state.family.filter((person) => relAge(person) >= 0 || person.dead);
  const dad = state.parents.find((parent) => parent.role === "Father");
  const mom = state.parents.find((parent) => parent.role === "Mother");
  const sideName = (person) => (person === setup.gp[0] || person === setup.gp[1] ? FL_I18N.L("FAMILY_TREE_PATERNAL") : FL_I18N.L("FAMILY_TREE_MATERNAL"));
  const pairOf = (gen) =>
    [setup.p[gen - 3], setup.m[gen - 3]].map((pair, isMom) =>
      pair.map((person) =>
        ftNode(person, `${GT(gen)}${person.g === "m" ? "father" : "mother"}`, {
          side: isMom ? FL_I18N.L("FAMILY_TREE_MATERNAL") : FL_I18N.L("FAMILY_TREE_PATERNAL"),
          gen: gen,
          cardTitle: `${gen > 3 ? ftOrd(gen - 2) + " " : ""}Great-<br>Grand${person.g === "m" ? "father" : "mother"}`,
        }),
      ),
    );
  const rows = [];
  const childK = 2 + setup.p.length;
  const labels = setup.cave;
  const childWord = (person) => (person.g === "m" ? FL_I18N.L("HOUSING_CARS_SON") : FL_I18N.L("HOUSING_CARS_DAUGHTER"));
  const ancestor = (person, label, alt) =>
    ftNode(person, `${label} · ${labels.clan}`, {
      cardTitle: alt || label,
    });
  const clanElder = ancestor(labels.elder, L("FAMILY_TREE_CLAN_ELDER"));
  const forefather = ancestor(labels.dad, L("FAMILY_TREE_ANCIENT_FOREFATHER"), `${FL_I18N.L("FAMILY_TREE_ANCIENT")}<br>${FL_I18N.L("FAMILY_TREE_FOREFATHER")}`);
  const foremother = ancestor(labels.mom, L("FAMILY_TREE_ANCIENT_FOREMOTHER"), `${FL_I18N.L("FAMILY_TREE_ANCIENT")}<br>${FL_I18N.L("FAMILY_TREE_FOREMOTHER")}`);
  const kidNodes = labels.kids.map((kid) =>
    ancestor(
      kid,
      kid.heir ? L("FAMILY_TREE_ANCIENT_ANCESTOR") : FL_I18N.L("FAMILY_TREE_THEIR", { CHILD_WORD: childWord(kid) }),
      kid.heir ? `${FL_I18N.L("FAMILY_TREE_ANCIENT")}<br>${FL_I18N.L("FAMILY_TREE_ANCESTOR")}` : FL_I18N.L("FAMILY_TREE_THEIR", { CHILD_WORD: childWord(kid) }),
    ),
  );
  rows.push({
    k: 99,
    label: L("FAMILY_TREE_STONE_AGE_ANCESTORS"),
    groups: [[[clanElder]], [[forefather, foremother], true], [kidNodes]],
  });
  for (let level = childK; level >= 3; level--) {
    const [left, right] = pairOf(level);
    rows.push({
      k: level,
      label: FL_I18N.L("FAMILY_TREE_PARENTS", { GT: GT(level) }),
      groups: [
        [left, true],
        [right, true],
      ],
    });
  }
  const gpNodes = setup.gp.map((person) =>
    ftNode(person, person.g === "m" ? FL_I18N.L("FAMILY_TREE_GRANDFATHER") : FL_I18N.L("FAMILY_TREE_GRANDMOTHER"), {
      side: sideName(person),
      gen: 2,
    }),
  );
  rows.push({
    k: 2,
    label: FL_I18N.L("RELATIONSHIPS_AND_GRANDPARENTS"),
    groups: [
      [gpNodes.slice(0, 2), true],
      [gpNodes.slice(2), true],
    ],
  });
  const auntsUncles = family.filter((rel) => rel.kind === "auntuncle");
  auntsUncles.forEach((rel, index) => (rel.ftSide ??= index % 2 ? "M" : "P"));
  const auntNode = (person) =>
    ftNode(person, person.g === "m" ? FL_I18N.L("FAMILY_TREE_UNCLE") : FL_I18N.L("FAMILY_TREE_AUNT"), {
      side: person.ftSide === "P" ? FL_I18N.L("FAMILY_TREE_PATERNAL") : FL_I18N.L("FAMILY_TREE_MATERNAL"),
    });
  const paternalAunts = auntsUncles.filter((rel) => rel.ftSide === "P").map(auntNode);
  const maternalAunts = auntsUncles.filter((rel) => rel.ftSide === "M").map(auntNode);
  mom.maiden ??= setup.matLast;
  const father = ftNode(dad, FL_I18N.L("KID_SOCIAL_FATHER"));
  const mother = ftNode(mom, FL_I18N.L("KID_SOCIAL_MOTHER"));
  rows.push({
    k: 1,
    label: L("FAMILY_TREE_PARENTS_AUNTS_UNCLES"),
    groups: [[paternalAunts], [[father, mother], true], [maternalAunts]],
  });
  const sibs = family.filter((rel) => rel.kind === "sibling").sort((x, y) => y.ageOffset - x.ageOffset);
  const sibNode = (person) => ftNode(person, relTitle(person));
  const you = ftNode(state, FL_I18N.L("JOBS_AND_YOU"));
  const spouse =
    (state.spouse && !state.spouse.dead && state.spouse.look ? state.spouse : null) ||
    state.lovers.find((person) => person.main && !person.dead);
  const spouseNode = spouse
    ? ftNode(spouse, state.spouse === spouse ? (spouse.g === "f" ? FL_I18N.L("RELATIONSHIPS_AND_WIFE") : FL_I18N.L("RELATIONSHIPS_AND_HUSBAND")) : loverTitle(spouse))
    : null;
  const sibsOlder = sibs.filter((rel) => rel.ageOffset > 0).map(sibNode);
  const sibsYounger = sibs.filter((rel) => rel.ageOffset <= 0).map(sibNode);
  const cousins = family.filter((rel) => rel.kind === "cousin");
  cousins.forEach((rel) => {
    if (rel.ftPar === undefined) {
      rel.ftPar =
        auntsUncles.find((other) => other.last === rel.last) ||
        (auntsUncles.length ? any(auntsUncles) : null);
    }
  });
  const cousinNode = (rel) =>
    ftNode(rel, FL_I18N.L("FAMILY_TREE_COUSIN"), {
      side: rel.ftPar && rel.ftPar.ftSide === "M" ? FL_I18N.L("FAMILY_TREE_MATERNAL") : FL_I18N.L("FAMILY_TREE_PATERNAL"),
    });
  const cousinsPat = cousins.filter((rel) => !rel.ftPar || rel.ftPar.ftSide === "P").map(cousinNode);
  const cousinsMat = cousins.filter((rel) => rel.ftPar && rel.ftPar.ftSide === "M").map(cousinNode);
  rows.push({
    k: 0,
    label: L("FAMILY_TREE_YOUR_GENERATION"),
    groups: [
      [cousinsPat],
      [[...sibsOlder, you]],
      [spouseNode ? [spouseNode] : []],
      [sibsYounger],
      [cousinsMat],
    ],
  });
  const nibs = family.filter((rel) => rel.kind === "nibling");
  const cousinKids = family.filter((rel) => rel.kind === "cousinkid");
  const olderSisters = sibs.filter((rel) => rel.g === "f" && rel.ageOffset > 0);
  nibs.forEach((rel) => {
    if (rel.ftPar === undefined) {
      rel.ftPar = olderSisters.length ? any(olderSisters) : sibs.length ? any(sibs) : null;
    }
  });
  cousinKids.forEach((rel) => {
    if (rel.ftPar === undefined) {
      rel.ftPar = cousins.find((other) => other.last === rel.last) || (cousins.length ? any(cousins) : null);
    }
  });
  const kids = family
    .filter((rel) => rel.kind === "child" && !rel.adoptedOut)
    .map((person) => ftNode(person, person.g === "m" ? FL_I18N.L("HOUSING_CARS_SON") : FL_I18N.L("HOUSING_CARS_DAUGHTER")));
  const kidRows = [
    ...kids,
    ...nibs.map((person) => ftNode(person, person.g === "m" ? FL_I18N.L("FAMILY_TREE_NEPHEW") : FL_I18N.L("FAMILY_TREE_NIECE"))),
    ...cousinKids.map((person) => ftNode(person, relTitle(person))),
  ];
  if (kidRows.length) {
    rows.push({
      k: -1,
      label: L("FAMILY_TREE_NEXT_GENERATION"),
      groups: [[kidRows]],
    });
  }
  ftInheritAll(setup, {
    dad: dad,
    mom: mom,
    aus: auntsUncles,
    sibs: sibs,
    partner: spouse,
    cousins: cousins,
    nibs: nibs,
    ckids: cousinKids,
  });
  ftTree.replaceChildren();
  ftPop.classList.remove("open");
  const nodes = [];
  for (const row of rows) {
    const eraEl = document.createElement("div");
    eraEl.className = "ft-gen";
    const persons = row.groups.flatMap(([person]) => person);
    const years = persons.map((person) => person.born).filter(Number.isFinite);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    const yearText = years.length
      ? minYear < 0
        ? `c. ${(-minYear).toLocaleString("en-US")}–${(-maxYear).toLocaleString("en-US")} BC`
        : `born ${minYear}${maxYear !== minYear ? "–" + maxYear : ""}`
      : "";
    eraEl._era = ftEra(years.length ? [...years].sort((x, y) => x - y)[years.length >> 1] : ftNow());
    eraEl._famous = persons.some((person) => person.famous);
    eraEl.classList.toggle("fame", eraEl._famous);
    const condIds = [...new Set(persons.flatMap((person) => ftConds(person.src).map((cond) => cond.id)))];
    eraEl.innerHTML = `<div class="ft-label">${row.label}<i>${yearText}</i></div><div class="ft-era">${eraEl._famous ? FL_I18N.L("FAMILY_TREE_FAMOUS_GENERATION") : ""}${eraEl._era.name}${condIds.map((condId) => `<span class="ft-gc" data-tip="<b>${FT_COND[condId].name}</b> ${FL_I18N.L("FAMILY_TREE_SHOWS_UP_IN_THIS_GENERATION", { FT_ICO: ftIco(condId) })}</span>`).join("")}</div>`;
    const keyRow = document.createElement("div");
    keyRow.className = "ft-row";
    row.groups.forEach(([members, isCouple], wide) => {
      if (members.length) {
        if (wide && row.k >= 2 && row.k !== 99) {
          keyRow.insertAdjacentHTML("beforeend", '<div class="ft-sep"></div>');
        }
        keyRow.append(ftGroup(members, isCouple));
      }
    });
    eraEl.append(keyRow);
    ftTree.append(eraEl);
    nodes.push(...persons);
  }
  const links = [];
  const heirNode = kidNodes.find((person) => person.src.heir);
  const ancestors = rows.find((person) => person.k === childK).groups.flatMap(([person]) => person);
  const spanYears = Math.round((Math.min(...ancestors.map((person) => person.born)) - heirNode.born) / 25);
  links.push(
    [[clanElder], [forefather], true],
    [[forefather, foremother], kidNodes, true],
    [
      [heirNode],
      [ancestors[0], ancestors[3]],
      true,
      L("FAMILY_TREE_GENERATIONS_LATER", { TO_LOCALE_STRING: spanYears.toLocaleString("en-US") }),
    ],
  );
  for (let level = childK; level >= 3; level--) {
    const [leftGroup, rightGroup] = rows.find((row) => row.k === level).groups.map(([person]) => person);
    const prevGroups = rows.find((row) => row.k === level - 1).groups;
    const leftNode = level === 3 ? gpNodes[0] : prevGroups[0][0][0];
    const rightNode = level === 3 ? gpNodes[3] : prevGroups[1][0][1];
    links.push([leftGroup, [leftNode], true], [rightGroup, [rightNode], true]);
  }
  links.push(
    [gpNodes.slice(0, 2), [...paternalAunts, father], true],
    [gpNodes.slice(2), [mother, ...maternalAunts], true],
  );
  links.push([[father, mother], [...sibsOlder, you, ...sibsYounger], true]);
  if (kids.length) {
    links.push([[you], kids, true]);
  }
  const nodeOf = (person) => nodes.find((node) => node.src === person);
  for (const rowNodes of [cousins, nibs, cousinKids]) {
    const groupMap = new Map();
    rowNodes.forEach((node) => {
      const parentNode = node.ftPar && nodeOf(node.ftPar);
      if (parentNode) {
        if (!groupMap.has(parentNode)) {
          groupMap.set(parentNode, []);
        }
        groupMap.get(parentNode).push(nodeOf(node));
      }
    });
    groupMap.forEach((group, item) => links.push([[item], group.filter(Boolean), false]));
  }
  const plainCousins = cousins.filter((cousin) => !cousin.ftPar).map(nodeOf);
  if (plainCousins.length) {
    links.push([gpNodes.slice(0, 2), plainCousins, false]);
  }
  ftWrap._links = links;
  ftWrap._partner = spouseNode && [you, spouseNode];
  const living = nodes.filter((person) => !person.dead).length;
  document.getElementById("ftLegRoyal").style.display = nodes.some((person) => person.royal) ? "" : "none";
  document.getElementById("ftSub").innerHTML =
    `<img src="emoji/1f333.png" alt=""><span><b>${nodes.length}</b> ${FL_I18N.L("FAMILY_TREE_FAMILY_MEMBERS")} <b>${living}</b> ${FL_I18N.L("FAMILY_TREE_LIVING_THE")} <b>${SURNAME}</b> bloodline</span>`;
  const condRows = FT_CONDS.map((cond) => [
    cond,
    nodes.filter((node) => ftConds(node.src).some((item) => item.id === cond.id)).length,
  ]).filter(([, pick]) => pick);
  const traitsEl = document.getElementById("ftTraits");
  delete ftTree.dataset.hl;
  traitsEl.innerHTML =
    `<button class="key" title="What do the icons mean?">?</button><button class="glb" id="ftGlobeTraits" title="Where each trait came from"><img src="emoji/1f30e.png" alt="">${FL_I18N.L("FAMILY_TREE_MAP")}</button><span class="lbl">${FL_I18N.L("GAME_HTML_TRAITS")}</span><button class="on" data-hl="">${FL_I18N.L("JOBS_AND_ALL")}</button>` +
    condRows
      .map(
        ([cond, index]) =>
          `<button data-hl="${cond.id}" style="--cc:${cond.col}">${ftIco(cond.id)}${cond.name}<b>${index}</b></button>`,
      )
      .join("");
  const keyEl = document.getElementById("ftKey");
  keyEl.innerHTML = `<div class="k-row">${ftList()
    .map((cond) => `<span>${ftIco(cond.id)}${cond.name}</span>`)
    .join(
      "",
    )}</div><div class="k-row"><span>${FL_I18N.L("FAMILY_TREE_HAS_IT_2", { FT_ICO: ftIco("depression") })}</span><span>${FL_I18N.L("FAMILY_TREE_CARRIES_THE_GENES_HASN_T", { FT_ICO: ftIco("depression", "carrier") })}</span><span><i class="k-line"></i> colored line = passed from parent to child</span><span>${FL_I18N.L("FAMILY_TREE_TAP_A_TRAIT_ABOVE_TO")}</span></div>`;
  traitsEl.querySelector(".key").onclick = () => {
    play("choice");
    keyEl.classList.toggle("open");
  };
  document.getElementById("ftGlobeTraits").onclick = () => {
    play("choice");
    openGlobe("traits");
  };
  traitsEl.querySelectorAll("button[data-hl]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        traitsEl
          .querySelectorAll("button[data-hl]")
          .forEach((other) => other.classList.toggle("on", other === button));
        if (button.dataset.hl) {
          ftTree.dataset.hl = button.dataset.hl;
        } else {
          delete ftTree.dataset.hl;
        }
      }),
  );
  ftWrap.classList.add("open");
  setTimeout(() => {
    ftFit();
    ftDraw();
    ftScroll.scrollTop = 0;
    ftSbTree();
  });
}
// =================================================================================================
// 7. FIT AND WAR SCENES
// =================================================================================================
function ftFit() {
  const avail = ftTree.clientWidth - 16;
  ftTree.querySelectorAll(".ft-row").forEach((el) => {
    /* [no-zoom] (t.style.zoom = ""), */
    el.classList.remove("wrap");
    el.style.width = "max-content";
    const width = el.offsetWidth;
    el.style.width = "";
    if (width <= avail) {
      return;
    }
    const scale = avail / width;
    // [no-zoom] o >= 0.66 ? (t.style.zoom = o.toFixed(3)) : (t.classList.add("wrap"), (t.style.zoom = ".8"));
  });
}
const FT_WEED = (() => {
  let seed = 7;
  let svg = "";
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 16; i++) {
    const angle = rand() * 6.28;
    const petal = 9 + rand() * 9;
    const thick = 5 + rand() * 10;
    svg += `<ellipse cx="${(20 + Math.cos(angle) * 3).toFixed(1)}" cy="${(20 + Math.sin(angle) * 3).toFixed(1)}" rx="${petal.toFixed(1)}" ry="${thick.toFixed(1)}" transform="rotate(${(rand() * 180).toFixed(0)} 20 20)" stroke="${["#8a6a3a", "#a8844e", "#6f5530", "#b8955c"][i % 4]}"/>`;
  }
  for (let k = 0; k < 9; k++) {
    const spin = rand() * 6.28;
    const radius = 12 + rand() * 8;
    svg += `<path d="M20 20L${(20 + Math.cos(spin) * radius).toFixed(1)} ${(20 + Math.sin(spin) * radius).toFixed(1)}" stroke="#7b5e33"/>`;
  }
  return `<svg viewBox="0 0 40 40" fill="none" stroke-width="1.3" stroke-linecap="round">${svg}</svg>`;
})();
function ftWar(fighters, count = []) {
  clearInterval(ftWrap._war);
  if (!fighters.length && !count.length) {
    return;
  }
  count.forEach((unit) => {
    unit.nextWeed = performance.now() + 1200 + Math.random() * 2500;
  });
  const burst = (parent, cls, x, y, html = "", life = 2600) => {
    const puff = document.createElement("div");
    puff.className = cls;
    puff.style.left = x + "px";
    puff.style.top = y + "px";
    puff.innerHTML = html;
    parent.append(puff);
    setTimeout(() => puff.remove(), life);
    return puff;
  };
  const spray = (parent, x, y, scale = 1) => {
    const bits = Array.from(
      {
        length: 7,
      },
      (skip, index) => {
        const deg = index * 20 - 150 + Math.random() * 14;
        const dist = (40 + Math.random() * 45) * scale;
        return `<i class="db" style="--dx:${(Math.cos((deg * Math.PI) / 180) * dist).toFixed(0)}px;--dy:${(Math.sin((deg * Math.PI) / 180) * dist).toFixed(0)}px;--rot:${(Math.random() * 720 - 360).toFixed(0)}deg;animation-delay:${(Math.random() * 0.06).toFixed(2)}s"></i>`;
      },
    ).join("");
    burst(
      parent.b,
      "ft-boom",
      x,
      y,
      `<i class="fl"></i><i class="sm s1"></i><i class="fb"></i><i class="f2"></i><i class="f3"></i><i class="sm s2"></i><i class="sm s3"></i><i class="sc"></i>${bits}`,
      4500,
    ).style.setProperty("--sz", scale);
    parent.b.classList.remove("jolt");
    parent.b.offsetWidth;
    parent.b.classList.add("jolt");
  };
  const spawn = (lane) => ({
    x: (20 + Math.random() * 330) * lane.k,
    y: lane.sceneTop + (385 + Math.random() * 80) * lane.k,
  });
  fighters.forEach((slot) => {
    slot.next = performance.now() + 1500;
    slot.nextBoom = performance.now() + 800;
  });
  ftWrap._war = setInterval(() => {
    if (!ftWrap.classList.contains("open") || document.hidden) {
      return;
    }
    const rect = ftScroll.getBoundingClientRect();
    const now = performance.now();
    fighters.forEach((boom) => {
      const bRect = boom.b.getBoundingClientRect();
      if (!(bRect.bottom < rect.top) && !(bRect.top > rect.bottom)) {
        if (now > boom.next) {
          boom.next = now + 4200 + Math.random() * 3500;
          const startX = boom.k * 266;
          const startY = boom.sceneTop + boom.k * 375;
          const pos = spawn(boom);
          pos.x = Math.min(pos.x, startX - 60);
          burst(
            boom.b,
            "ft-muzzle",
            startX,
            startY,
            '<i class="mf"></i><i class="ms"></i><i class="ms m2"></i>',
            2400,
          );
          const shell = burst(boom.b, "ft-shell", startX, startY, "", 700);
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              shell.style.transform = `translate(${(pos.x - startX).toFixed(0)}px,${(pos.y - startY).toFixed(0)}px)`;
              shell.style.opacity = ".2";
            }),
          );
          setTimeout(() => spray(boom, pos.x, pos.y, 1.1), 380);
        }
        if (now > boom.nextBoom) {
          boom.nextBoom = now + 1800 + Math.random() * 3800;
          const spot = spawn(boom);
          spray(boom, spot.x, spot.y, 0.6 + Math.random() * 0.7);
        }
      }
    });
    count.forEach((boom) => {
      const box = boom.b.getBoundingClientRect();
      if (box.bottom < rect.top || box.top > rect.bottom || now < boom.nextWeed) {
        return;
      }
      boom.nextWeed = now + 5000 + Math.random() * 7000;
      const width = boom.b.offsetWidth;
      const fromLeft = Math.random() < 0.75;
      const reach = 32 + Math.random() * 20;
      const spin = 6 + Math.random() * 4;
      const y = boom.sceneTop + (430 + Math.random() * 45) * boom.k;
      burst(
        boom.b,
        "ft-weed",
        fromLeft ? -reach : width + reach,
        y,
        `<i class="sh"></i><div class="bn" style="animation-duration:${(0.7 + Math.random() * 0.5).toFixed(2)}s"><div class="rl" style="--spin:${fromLeft ? 360 : -360}deg">${FT_WEED}</div></div>`,
        spin * 1000 + 200,
      ).style.cssText +=
        `;--s:${reach.toFixed(0)}px;--dx:${fromLeft ? width + reach * 2 : -(width + reach * 2)}px;--d:${spin.toFixed(1)}s`;
    });
  }, 250);
}
// =================================================================================================
// 8. DRAWING THE TREE LINES
// =================================================================================================
function ftDraw() {
  ftTree.querySelector(".ft-svg")?.remove();
  ftTree.querySelector(".ft-bands")?.remove();
  const scrollW = ftTree.scrollWidth;
  const width = ftTree.clientWidth || scrollW;
  const unit = Math.round((width * 509) / 380);
  const genRows = [...ftTree.querySelectorAll(".ft-gen")];
  genRows.forEach((el) => {
    el.style.paddingBottom = "";
  });
  const eraRows = [];
  genRows.forEach((card) => {
    const last = eraRows[eraRows.length - 1];
    if (last && last[0]._era === card._era) {
      last.push(card);
    } else {
      eraRows.push([card]);
    }
  });
  eraRows.forEach((group, index) => {
    const next = eraRows[index + 1];
    const topY = group[0].offsetTop - 10;
    const bottomY = next ? next[0].offsetTop - 10 : ftTree.scrollHeight;
    if (bottomY - topY < unit) {
      group[group.length - 1].style.paddingBottom = 12 + unit - (bottomY - topY) + "px";
    }
  });
  const treeBox = ftTree.getBoundingClientRect();
  const treeH = ftTree.scrollHeight;
  const fill = document.createElement("div");
  fill.className = "ft-bands";
  const warsLeft = [];
  const warsRight = [];
  eraRows.forEach((row, idx) => {
    const first = row[0];
    const nextRow = eraRows[idx + 1];
    const rowTop = first.offsetTop - 10;
    const rowH = (nextRow ? nextRow[0].offsetTop - 10 : treeH) - rowTop;
    const era = first._era;
    const famous = row.some((person) => person._famous);
    const band = document.createElement("div");
    band.className = "ft-band" + (famous ? " fame" : "") + (era.old ? " old" : "");
    band.style.cssText = `top:${rowTop}px;height:${rowH}px;--ec:${era.col};z-index:${eraRows.length - idx};background-image:url("${era.art[0]}");--sky:${era.art[2] || era.col}`;
    if (/ww2/.test(era.art[0])) {
      band.classList.add("dim", "war");
      const ratio = width / 381;
      const sceneTop = rowH - ratio * 509;
      warsLeft.push({
        b: band,
        top: rowTop,
        h: rowH,
        k: ratio,
        sceneTop: sceneTop,
      });
      band.insertAdjacentHTML(
        "beforeend",
        `<i class="ft-fog" style="top:${Math.round(sceneTop + ratio * 320)}px;height:${Math.round(ratio * 150)}px"></i><i class="ft-fog f2" style="top:${Math.round(sceneTop + ratio * 395)}px;height:${Math.round(ratio * 120)}px"></i>`,
      );
    }
    if (/western/.test(era.art[0])) {
      const sceneRatio = width / 378;
      warsRight.push({
        b: band,
        top: rowTop,
        h: rowH,
        k: sceneRatio,
        sceneTop: rowH - sceneRatio * 509,
      });
    }
    const widest =
      Math.max(
        0,
        ...row.flatMap((card) =>
          [...card.querySelectorAll(".ft-card")].map((el) => el.getBoundingClientRect().bottom - treeBox.top),
        ),
      ) - rowTop;
    const sunX = Math.round(Math.min(Math.max(widest + 90, 80), rowH - unit * 0.4));
    band.insertAdjacentHTML(
      "beforeend",
      `<i class="ft-sunball" style="left:${Math.round(width * 0.78)}px;top:${sunX}px"></i>`,
    );
    if (nextRow) {
      let pathD = `M0 0H${scrollW}V6`;
      for (let dropLen = scrollW; dropLen > 0; ) {
        const shift = rint(14, 34);
        const dripH = rint(4, 22);
        dropLen -= shift;
        pathD += `Q${dropLen + shift * 0.75} 6 ${dropLen + shift * 0.6} ${6 + dripH * 0.6}Q${dropLen + shift / 2} ${8 + dripH} ${dropLen + shift * 0.4} ${6 + dripH * 0.6}Q${dropLen + shift * 0.25} 6 ${Math.max(0, dropLen)} 6`;
      }
      band.insertAdjacentHTML(
        "beforeend",
        `<svg class="ft-drip" width="${scrollW}" height="34" viewBox="0 0 ${scrollW} 34"><path d="${pathD}Z" fill="${famous ? "#f4d77a" : era.col}"/></svg>`,
      );
      for (let dripIndex = 0; dripIndex < Math.max(4, Math.round(scrollW / 70)); dripIndex++) {
        band.insertAdjacentHTML(
          "beforeend",
          `<i class="ft-drop" style="left:${rint(6, scrollW - 6)}px;animation-delay:${(Math.random() * 4).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 2).toFixed(2)}s"></i>`,
        );
      }
    }
    fill.append(band);
  });
  ftTree.prepend(fill);
  const rectOf = (el) => {
    const box = el.getBoundingClientRect();
    return {
      l: box.left - treeBox.left,
      t: box.top - treeBox.top,
      r: box.right - treeBox.left,
      b: box.bottom - treeBox.top,
      cx: (box.left + box.right) / 2 - treeBox.left,
    };
  };
  const svgNs = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("class", "ft-svg");
  svg.setAttribute("width", scrollW);
  svg.setAttribute("height", treeH);
  svg.innerHTML =
    '<defs><linearGradient id="ftGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#e6a417"/></linearGradient>\n      <filter id="ftGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  const cardBoxes = [...ftTree.querySelectorAll(".ft-card")].map((el) =>
    Object.assign(rectOf(el), {
      el: el,
    }),
  );
  const byEl = new Map();
  const cardList = [];
  const midX = scrollW / 2;
  const inkColor = "#2e2620";
  svg
    .querySelector("defs")
    .insertAdjacentHTML(
      "beforeend",
      '<linearGradient id="ftBark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b5d4e"/><stop offset=".12" stop-color="#a8957e"/><stop offset=".4" stop-color="#6e6152"/><stop offset=".8" stop-color="#3d342c"/><stop offset="1" stop-color="#2a231d"/></linearGradient>',
    );
  const layer = document.createElementNS(svgNs, "g");
  layer.setAttribute("opacity", ".55");
  layer.setAttribute("class", "tree");
  svg.append(layer);
  const addPath = (markup) => layer.insertAdjacentHTML("beforeend", markup);
  const bezier = (time, p0, p1, p2, p3) =>
    (1 - time) ** 3 * p0 +
    (1 - time) ** 2 * 3 * time * p1 +
    (1 - time) * 3 * time * time * p2 +
    time ** 3 * p3;
  const curve = (p0, p1, p2, p3, wStart, wEnd, color = "#5a4f45") => {
    const pts = [];
    const left = [];
    const right = [];
    for (let step = 0; step <= 22; step++) {
      const frac = step / 22;
      pts.push([bezier(frac, p0[0], p1[0], p2[0], p3[0]), bezier(frac, p0[1], p1[1], p2[1], p3[1])]);
    }
    pts.forEach(([x, y], j) => {
      const [nextX, nextY] = pts[Math.min(22, j + 1)];
      const [prevX, prevY] = pts[Math.max(0, j - 1)];
      let nx = -(nextY - prevY);
      let ny = nextX - prevX;
      const len = Math.hypot(nx, ny) || 1;
      nx /= len;
      ny /= len;
      const widthHere = wStart + (j / 22) * (wEnd - wStart);
      left.push(`${(x + nx * widthHere).toFixed(1)} ${(y + ny * widthHere).toFixed(1)}`);
      right.unshift(`${(x - nx * widthHere).toFixed(1)} ${(y - ny * widthHere).toFixed(1)}`);
    });
    addPath(`<path d="M${left.join("L")}L${right.join("L")}Z" fill="${color}"/>`);
    return pts.map(([x, y], frac) => ({
      x: x,
      y: y,
      w: wStart + (frac / 22) * (wEnd - wStart),
    }));
  };
  if (cardBoxes.length) {
    const topY = Math.min(...cardBoxes.map((pt) => pt.t)) - 14;
    const bottomY = treeH - 16;
    const span = bottomY - topY;
    const yFracOf = (y) => {
      const ratioY = (y - topY) / span;
      return (
        Math.min(1, (y - topY) / 60) * (7 + ratioY * 12) + (ratioY > 0.95 ? ((ratioY - 0.95) / 0.05) * 26 : 0)
      );
    };
    const wobble = (v) => Math.sin(v / 61) * 2.4 + Math.sin(v / 149) * 3.2;
    const leftPts = [];
    const rightPts = [];
    for (let xPos = topY; xPos <= bottomY; xPos += 6) {
      leftPts.push(`${(midX - yFracOf(xPos) + wobble(xPos)).toFixed(1)} ${xPos}`);
      rightPts.unshift(`${(midX + yFracOf(xPos) + wobble(xPos)).toFixed(1)} ${xPos}`);
    }
    addPath(`<path d="M${leftPts.join("L")}L${rightPts.join("L")}Z" fill="url(#ftBark)"/>`);
    [-0.5, -0.12, 0.3, 0.62].forEach((scale, phase) => {
      const pieces = [];
      for (let yPos = topY + 40; yPos <= bottomY - 30; yPos += 10) {
        pieces.push(
          `${(midX + yFracOf(yPos) * scale + wobble(yPos) + Math.sin(yPos / 37 + phase) * 1.2).toFixed(1)} ${yPos}`,
        );
      }
      addPath(
        `<path d="M${pieces.join("L")}" fill="none" stroke="${inkColor}" stroke-width="1.1" stroke-dasharray="${38 + phase * 9} ${22 + phase * 7}" stroke-linecap="round" opacity=".55"/>`,
      );
    });
    for (let yEnd = topY + 260, flip = 1; yEnd < bottomY - 80; yEnd += 430, flip = -flip) {
      addPath(
        `<ellipse cx="${(midX + flip * yFracOf(yEnd) * 0.35 + wobble(yEnd)).toFixed(1)}" cy="${yEnd}" rx="${(yFracOf(yEnd) * 0.32).toFixed(1)}" ry="${(yFracOf(yEnd) * 0.55).toFixed(1)}" fill="none" stroke="${inkColor}" stroke-width="1.4" opacity=".6"/>`,
      );
    }
    [
      [-1, 70, 10],
      [-1, 38, 16],
      [1, 42, 14],
      [1, 78, 8],
      [-1, 16, 20],
      [1, 18, 19],
    ].forEach(([side, amp, bend]) => {
      const leafX = midX + wobble(bottomY - 26) + side * yFracOf(bottomY - 26) * 0.4;
      curve(
        [leafX, bottomY - 26],
        [leafX + side * amp * 0.3, bottomY - 10],
        [leafX + side * amp * 0.75, bottomY - 2],
        [leafX + side * amp, bottomY + bend * 0.3],
        7,
        1.2,
      );
    });
    const clusters = [];
    [...cardBoxes]
      .sort((cell, other) => cell.b - other.b)
      .forEach((cell) => {
        const match = clusters.find((candidate) => Math.abs(candidate.b - cell.b) < 30);
        if (match) {
          match.cs.push(cell);
        } else {
          clusters.push({
            b: cell.b,
            cs: [cell],
          });
        }
      });
    clusters.forEach((cell, idx) =>
      [-1, 1].forEach((dirSign) => {
        const near = cell.cs
          .filter((nb) => dirSign * (nb.cx - midX) > 6)
          .sort((p, q) => dirSign * (p.cx - q.cx));
        if (!near.length) {
          return;
        }
        const anchor = near[near.length - 1];
        const dxA = anchor.cx - midX;
        const yLevel = Math.min(
          bottomY - 50,
          cell.b + 36 + Math.abs(dxA) * 0.12 + (dirSign > 0 ? 18 : 0) + (idx % 2) * 8,
        );
        const xNode = midX + wobble(yLevel) + dirSign * yFracOf(yLevel) * 0.55;
        const seg = curve(
          [xNode, yLevel],
          [xNode + dxA * 0.38, yLevel + 6],
          [anchor.cx - dxA * 0.05, anchor.b + (yLevel - anchor.b) * 0.6],
          [anchor.cx, anchor.b - 8],
          Math.max(5, yFracOf(yLevel) * 0.62),
          2.6,
        );
        cardList.push(seg);
        let nth = 0;
        near.slice(0, -1).forEach((spot) => {
          const nearest = seg.reduce(
            (pt, q) => (Math.abs(q.x - spot.cx) < Math.abs(pt.x - spot.cx) ? q : pt),
            seg[0],
          );
          const curve2 = curve(
            [nearest.x, nearest.y],
            [nearest.x + (spot.cx - nearest.x) * 0.3, nearest.y - 12],
            [spot.cx, spot.b + (nearest.y - spot.b) * 0.45],
            [spot.cx, spot.b - 8],
            Math.max(2.6, nearest.w * 0.8),
            2.2,
          );
          nth = Math.max(nth, seg.indexOf(nearest));
          byEl.set(spot.el, {
            pts: [
              {
                x: midX + wobble(yLevel),
                y: yLevel,
              },
              ...seg.slice(0, seg.indexOf(nearest) + 1),
              ...curve2,
            ],
            ty: yLevel,
            own: curve2,
          });
          cardList.push(curve2);
        });
        byEl.set(anchor.el, {
          pts: [
            {
              x: midX + wobble(yLevel),
              y: yLevel,
            },
            ...seg,
          ],
          ty: yLevel,
          own: seg.slice(nth),
        });
        [0.38, 0.72].forEach((fracT, jitter) => {
          const anchorPt = seg[Math.round(fracT * (seg.length - 1))];
          if ((idx + jitter) % 2) {
            return;
          }
          const dropY = -(14 + jitter * 6);
          cardList.push(
            curve(
              [anchorPt.x, anchorPt.y],
              [anchorPt.x + dirSign * 6, anchorPt.y + dropY * 0.5],
              [anchorPt.x + dirSign * 10, anchorPt.y + dropY * 0.9],
              [anchorPt.x + dirSign * 13, anchorPt.y + dropY],
              Math.max(1.6, anchorPt.w * 0.45),
              0.6,
            ),
          );
        });
      }),
    );
    clusters.forEach((cell) =>
      cell.cs
        .filter((ptA) => Math.abs(ptA.cx - midX) <= 6)
        .forEach((ptB) => {
          const rootCurve = curve(
            [midX + wobble(ptB.b + 30), ptB.b + 30],
            [midX, ptB.b + 15],
            [ptB.cx, ptB.b + 4],
            [ptB.cx, ptB.b - 8],
            yFracOf(ptB.b + 30) * 0.7,
            3,
          );
          byEl.set(ptB.el, {
            pts: rootCurve,
            ty: ptB.b + 30,
            own: rootCurve,
          });
        }),
    );
    let seed =
      ((cardBoxes.length * 7919 + (state.birthYear || 0) * 31 + SURNAME.length * 104729) % 2147483646) + 1;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const shapes = document.createElementNS(svgNs, "g");
    shapes.setAttribute("class", "leaves");
    svg.append(shapes);
    let html = "";
    const drawPetal = (idx, time, anchor, size) => {
      const frameNo = ((Math.floor(time / 420) % 6) + 6) % 6;
      html += `<g transform="translate(${idx.toFixed(1)} ${time.toFixed(1)}) rotate(${anchor.toFixed(0)}) scale(${size.toFixed(2)})" data-w="${Math.floor(time / 260)}"><path class="lf s${frameNo}" d="M0 0C3 -5.5 9.5 -5.5 14 0C9.5 5.5 3 5.5 0 0Z"/><path class="lv" d="M1 0H12"/></g>`;
    };
    cardList.forEach((pts) => {
      for (let mid = Math.round(pts.length * 0.35); mid < pts.length; mid += 4 + Math.round(rand() * 2)) {
        const a = pts[mid];
        const nxt = pts[Math.min(pts.length - 1, mid + 1)];
        const prv = pts[Math.max(0, mid - 1)];
        const angle = (Math.atan2(nxt.y - prv.y, nxt.x - prv.x) * 180) / Math.PI;
        [-1, 1].forEach((sign) => {
          if (rand() < 0.4) {
            return;
          }
          const rad = ((angle + sign * 90) * Math.PI) / 180;
          drawPetal(
            a.x + Math.cos(rad) * a.w * 0.6,
            a.y + Math.sin(rad) * a.w * 0.6,
            angle + sign * (40 + rand() * 45),
            0.8 + rand() * 0.55,
          );
        });
      }
      const last = pts[pts.length - 1];
      for (let pass = 0; pass < 3; pass++) {
        drawPetal(last.x, last.y + 4, (pass - 1) * 45 - 90 + rand() * 12, 0.85 + rand() * 0.45);
      }
    });
    shapes.innerHTML = html;
    if (warsLeft.length) {
      const grove = document.createElementNS(svgNs, "g");
      grove.setAttribute("class", "holes");
      svg.insertBefore(grove, shapes);
      let leaves = "";
      const addLeaf = (x, y, size) => {
        const rot = rand() * 360;
        leaves += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><ellipse rx="${(size * 1.7).toFixed(1)}" ry="${(size * 1.4).toFixed(1)}" fill="#c9b08a" opacity=".55"/><path d="M${-size * 2.4} 0L${-size * 1.2} .4M${size * 1.1} ${-size * 0.9}L${size * 2.2} ${-size * 1.9}M${size * 0.3} ${size * 1.2}L${size * 0.8} ${size * 2.5}" stroke="#d8c29c" stroke-width=".9" opacity=".8"/><circle r="${size.toFixed(1)}" fill="#160f0a"/><circle r="${(size * 0.45).toFixed(1)}" cx="${(-size * 0.25).toFixed(1)}" cy="${(-size * 0.25).toFixed(1)}" fill="#000"/></g>`;
      };
      warsLeft.forEach(({ top: top, h: height }) => {
        const lo = top + 30;
        const hi = top + height - 30;
        for (let yy = lo + rand() * 30; yy < hi; yy += 22 + rand() * 40) {
          addLeaf(midX + wobble(yy) + (rand() - 0.5) * yFracOf(yy) * 1.3, yy, 1.8 + rand() * 1.6);
        }
        cardList.forEach((leaf) =>
          leaf.forEach((leafEl, index) => {
            if (leafEl.y > lo && leafEl.y < hi && leafEl.w > 2.6 && index % 5 == 2 && rand() < 0.5) {
              addLeaf(
                leafEl.x + (rand() - 0.5) * leafEl.w,
                leafEl.y + (rand() - 0.5) * leafEl.w * 0.8,
                1.3 + rand() * 0.9,
              );
            }
          }),
        );
      });
      grove.innerHTML = leaves;
    }
    clearInterval(ftWrap._seasons);
    const layer3 = document.createElementNS(svgNs, "g");
    layer3.setAttribute("class", "gold-limbs");
    svg.insertBefore(layer3, shapes);
    let markup2 = "";
    cardBoxes.forEach((item) => {
      const info = byEl.get(item.el);
      if (!info || !info.own || info.own.length < 2 || !item.el.classList.contains("famous")) {
        return;
      }
      const own = info.own;
      const lPts = [];
      const rPts = [];
      own.forEach((p, j) => {
        const nextPt = own[Math.min(own.length - 1, j + 1)];
        const prevPt = own[Math.max(0, j - 1)];
        let dy = -(nextPt.y - prevPt.y);
        let dx = nextPt.x - prevPt.x;
        const len = Math.hypot(dy, dx) || 1;
        dy /= len;
        dx /= len;
        lPts.push(`${(p.x + dy * p.w).toFixed(1)} ${(p.y + dx * p.w).toFixed(1)}`);
        rPts.unshift(`${(p.x - dy * p.w).toFixed(1)} ${(p.y - dx * p.w).toFixed(1)}`);
      });
      markup2 += `<path d="M${lPts.join("L")}L${rPts.join("L")}Z" fill="url(#ftGold)" stroke="#c99a1c" stroke-width="1" filter="url(#ftGlow)"/><path d="M${own.map((pt) => `${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join("L")}" fill="none" stroke="#fff6c8" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`;
    });
    layer3.innerHTML = markup2;
    FT_CONDS.forEach(({ id: id, col: glow }) => {
      const pathsPts = cardBoxes
        .map((item) => {
          const cardData = item.el._n;
          const hitCond = cardData && ftConds(cardData.src).find((cond) => cond.id === id);
          const hitNode = byEl.get(item.el);
          if (hitCond && hitNode) {
            return {
              r: hitNode,
              carrier: !ftActive(cardData, hitCond),
              n: cardData,
            };
          } else {
            return null;
          }
        })
        .filter(Boolean);
      if (!pathsPts.length) {
        return;
      }
      const markupLine = `style="filter:drop-shadow(0 0 3px ${glow}) drop-shadow(0 0 6px ${glow})"`;
      const ys = pathsPts.map((item) => item.r.ty);
      const lowY = Math.min(...ys);
      const highY = Math.max(...ys);
      if (highY - lowY > 2) {
        const parts = [];
        for (let yc = lowY; yc <= highY; yc += 6) {
          parts.push(`${(midX + wobble(yc)).toFixed(1)} ${yc.toFixed(1)}`);
        }
        parts.push(`${(midX + wobble(highY)).toFixed(1)} ${highY.toFixed(1)}`);
        svg.insertAdjacentHTML(
          "beforeend",
          `<path class="tl tl-${id}" d="M${parts.join("L")}" fill="none" stroke="${glow}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" ${markupLine}/>`,
        );
      }
      pathsPts.forEach(({ r: route, carrier: dashed, n: ends }) =>
        svg.insertAdjacentHTML(
          "beforeend",
          `<path class="tl tl-${id}" d="M${route.pts.map((pt) => `${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join("L")}" fill="none" stroke="${glow}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"${dashed ? ' stroke-dasharray="7 6"' : ""} ${markupLine}><title>${FT_COND[id].name}${dashed ? " (carrier)" : ""}: ${ends.first} ${ends.last}</title></path>`,
        ),
      );
    });
  }
  const ensureId = (card) => (card._fi ||= "p" + Math.random().toString(36).slice(2, 8));
  const drawLine = (pathD, thick, dashed, who = []) => {
    const dashAttr = dashed ? ' stroke-dasharray="2 10"' : "";
    const whoAttr = ` data-who=" ${who.map(ensureId).join(" ")} "`;
    svg.insertAdjacentHTML(
      "beforeend",
      `<path class="gl"${whoAttr} d="${pathD}" fill="none" stroke="${thick ? "rgba(60,35,0,.45)" : "rgba(0,10,30,.32)"}" stroke-width="${thick ? 5.5 : 4}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/><path class="gl core"${whoAttr} d="${pathD}" fill="none" stroke="${thick ? "url(#ftGold)" : "rgba(236,244,255,.85)"}" stroke-width="${thick ? 2.8 : 1.8}" stroke-linecap="round" stroke-linejoin="round"${thick ? ' filter="url(#ftGlow)"' : ""}${dashAttr}/>${thick && !dashed ? `<path class="gl flow"${whoAttr} d="${pathD}" fill="none" stroke="#fffbe6" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="2 22"/>` : ""}`,
    );
  };
  const counts = {};
  const lines = [];
  ftTree.querySelectorAll(".ft-inh").forEach((el) => el.remove());
  ftWrap._links.forEach(([groupA, groupB, thickness, faint]) => {
    groupA = groupA.filter((el) => el && el.el);
    groupB = groupB.filter((el) => el && el.el);
    if (!groupA.length || !groupB.length) {
      return;
    }
    const rectsA = groupA.map((el) => rectOf(el.el));
    const rectsB = groupB.map((el) => rectOf(el.el));
    const avgX = rectsA.reduce((sum, pt) => sum + pt.cx, 0) / rectsA.length;
    if (rectsA.length === 2) {
      drawLine(`M${rectsA[0].r} ${rectsA[0].t + 38}H${rectsA[1].l}`, thickness, false, groupA);
    }
    const yBase = rectsA.length === 2 ? rectsA[0].t + 38 : Math.max(...rectsA.map((pt) => pt.b));
    const yKey = Math.min(...rectsB.map((pt) => pt.t));
    const yLabel = yKey - 12 - (((counts[yKey] = (counts[yKey] || 0) + 1) - 1) % 3) * 6;
    const cxs = rectsB.map((pt) => pt.cx);
    Math.min(avgX, ...cxs);
    Math.max(avgX, ...cxs);
    const vert = (x, y1, x2, y2) => {
      if (Math.abs(x2 - x) < 2) {
        return `M${x} ${y1}V${y2}`;
      }
      const dir = Math.sign(x2 - x);
      const reach = Math.max(0, Math.min(12, Math.abs(x2 - x) / 2, yLabel - y1, y2 - yLabel));
      return `M${x} ${y1}V${yLabel - reach}Q${x} ${yLabel} ${x + dir * reach} ${yLabel}H${x2 - dir * reach}Q${x2} ${yLabel} ${x2} ${yLabel + reach}V${y2}`;
    };
    const vertsHtml = rectsB.map((pt) => vert(avgX, yBase, pt.cx, pt.t)).join("");
    drawLine(vertsHtml, thickness, !!faint, [...groupA, ...groupB]);
    const srcIds = groupA.map((pt) => pt.src);
    const pathConds = groupB.map((pt) =>
      ftConds(pt.src).filter((cond) => cond.par.some((id) => srcIds.includes(id))),
    );
    const uniqIds = [...new Set(pathConds.flat().map((cond) => cond.id))];
    const addLine = (pathD, ids) =>
      ids.forEach((id, dashed) =>
        svg.insertAdjacentHTML(
          "beforeend",
          `<path class="ln ln-${id}" d="${pathD}" fill="none" stroke="${FT_COND[id].col}" stroke-width="${dashed ? 3.6 : 4.2}" stroke-linecap="round"${dashed ? ` stroke-dasharray="7 7" stroke-dashoffset="${dashed * 7}"` : ""} style="filter:drop-shadow(0 0 3px ${FT_COND[id].col})"${faint ? ' opacity=".7"' : ""}/>${dashed ? "" : `<path class="ln ln-${id} lnflow" d="${pathD}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 14"/>`}`,
        ),
      );
    if (uniqIds.length && !faint) {
      const midY = yBase + (yLabel - yBase) * 0.5;
      const firstTwo = uniqIds.slice(0, 2);
      ((pathD) =>
        firstTwo.forEach((id, dashed) =>
          svg.insertAdjacentHTML(
            "beforeend",
            `<path class="inh" d="${pathD}" fill="none" stroke="${FT_COND[id].col}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"${dashed ? ' stroke-dasharray="8 8" stroke-dashoffset="8"' : ""} style="filter:drop-shadow(0 0 3px ${FT_COND[id].col})"/>`,
          ),
        ))(
        rectsB
          .filter((cell, i) => pathConds[i].length)
          .map((cell) => vert(avgX, midY, cell.cx, cell.t))
          .join(""),
      );
      const count = lines.length;
      const dataWho = ` data-who=" ${[...groupA, ...groupB.filter((item, idx) => pathConds[idx].length)].map(ensureId).join(" ")} "`;
      svg.insertAdjacentHTML(
        "beforeend",
        `<circle class="inh dot" data-inh="${count}" cx="${avgX}" cy="${midY}" r="6.5" fill="#fff" stroke="${FT_COND[firstTwo[0]].col}" stroke-width="3"/>`,
      );
      const names = uniqIds.map((id) => FT_COND[id].name);
      lines.push(
        `<div class="ft-inh${avgX > scrollW * 0.55 ? " l" : ""}" data-inh="${count}"${dataWho} style="left:${avgX}px;top:${midY}px;--cc:${FT_COND[firstTwo[0]].col}"><span class="ar">⬇</span>${uniqIds
          .slice(0, 3)
          .map((id) => ftIco(id))
          .join(
            "",
          )}<b>${names.slice(0, 2).join(" · ")}${names.length > 2 ? " +" + (names.length - 2) : ""}</b></div>`,
      );
    }
    if (uniqIds.length) {
      addLine(
        rectsB
          .filter((item, idx) => pathConds[idx].length)
          .map((cell) => vert(avgX, yBase, cell.cx, cell.t))
          .join(""),
        uniqIds.slice(0, 2),
      );
    }
    rectsB.forEach((cell, idx) => {
      if (!pathConds[idx].length) {
        return;
      }
      const yOff = Math.abs(cell.cx - avgX) < 2 ? 0 : Math.min(12, cell.t - yLabel);
      addLine(
        `M${cell.cx} ${yLabel + yOff}V${cell.t}`,
        [...new Set(pathConds[idx].map((id) => id.id))].slice(0, 2),
      );
    });
    const pairNames = groupA.map((person) => person.first).join(" & ");
    rectsB.forEach((cell, idx) => {
      if (!pathConds[idx].length) {
        return;
      }
      const rowHtml = pathConds[idx]
        .map(
          (cond) =>
            `<div class="ft-tr">${ftDotHTML(cond.id)}<div><b>${FT_COND[cond.id].name}</b><small>${FL_I18N.L("FAMILY_TREE_PASSED_DOWN_FROM_TO", { JOIN: cond.par
                .filter((id) => srcIds.includes(id))
                .map((person) => person.first)
                .join(" & ") || pairNames, FIRST: groupB[idx].first })}</small></div></div>`,
        )
        .join("");
      svg.insertAdjacentHTML(
        "beforeend",
        `<path class="hit" d="M${avgX} ${yBase}V${yLabel}H${cell.cx}V${cell.t}" fill="none" stroke="transparent" stroke-width="14" data-tip="${rowHtml.replace(/"/g, "&quot;")}"/>`,
      );
    });
    if (faint) {
      svg.insertAdjacentHTML(
        "beforeend",
        `<g transform="translate(${Math.min(Math.max(avgX + 12, 12), scrollW - 180)} ${(yBase + yLabel) / 2 - 6})"><text y="4.5" font-size="12" font-weight="900" font-style="italic" fill="#fff" stroke="rgba(0,0,0,.85)" stroke-width="3" paint-order="stroke" font-family="Nunito,Arial,sans-serif">${faint}</text></g>`,
      );
    }
  });
  const partner = ftWrap._partner;
  if (partner && partner[0].el && partner[1].el) {
    const leftRect = rectOf(partner[0].el);
    const rightRect = rectOf(partner[1].el);
    drawLine(`M${leftRect.r} ${leftRect.t + 40}H${rightRect.l}`, false, false, partner);
    svg.insertAdjacentHTML(
      "beforeend",
      `<text x="${(leftRect.r + rightRect.l) / 2}" y="${leftRect.t + 45}" font-size="13" text-anchor="middle">❤️</text>`,
    );
  }
  ftTree.prepend(svg);
  ftTree.insertAdjacentHTML("beforeend", lines.join(""));
  svg.querySelectorAll(".dot").forEach((btn) =>
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const inh = ftTree.querySelector(`.ft-inh[data-inh="${btn.dataset.inh}"]`);
      const isPinned = inh.classList.contains("pin");
      ftTree.querySelectorAll(".ft-inh.pin").forEach((cls) => cls.classList.remove("pin"));
      if (!isPinned) {
        inh.classList.add("pin");
        play("choice");
      }
    }),
  );
  ftWar(warsLeft, warsRight);
}
// =================================================================================================
// 9. FACTS, BIO AND DETAIL SCREEN
// =================================================================================================
function ftFacts(person) {
  const info = ftInfo(person);
  const pron = ftPron(person);
  const famous = person.famous;
  const mil = person.src.mil;
  const flag = `<img src="flags/${person.country}.png" alt="">`;
  const place = `${info.city}, ${ftCountryName(person.country)}`;
  const spouseName = person.src.spouseOf ? `${person.src.spouseOf.first} ${person.src.spouseOf.last}` : null;
  const cave = person.cave;
  const rows = [
    [FL_I18N.L("LIFE_AND_RELATION"), person.title + (person.side ? ` (${person.side.toLowerCase()} side)` : "")],
    person.royal
      ? [L("FAMILY_TREE_ROYAL_TITLE"), person.royal.title + (person.royal.founder ? FL_I18N.L("FAMILY_TREE_FOUNDER_OF_THE_DYNASTY") : "")]
      : null,
    person.royal ? [FL_I18N.L("FAMILY_TREE_FORTUNE"), ftWorth(person)] : null,
    [FL_I18N.L("MINING_AND_BORN"), cave ? `c. ${ftY(person.born)}` : `${info.month} ${info.day}, ${person.born}`],
    [FL_I18N.L("FAMILY_TREE_BIRTHPLACE"), cave ? info.city[0].toUpperCase() + info.city.slice(1) : flag + place],
    person.dead
      ? [FL_I18N.L("FAMILY_TREE_DIED"), L("FAMILY_TREE_AT_AGE", { VALUE: cave ? "c. " + ftY(person.died) : person.died, AGE: person.age })]
      : [FL_I18N.L("GAME_HTML_AGE"), L("FAMILY_TREE_YEARS_OLD", { AGE: person.age })],
    person.dead ? [L("FAMILY_TREE_CAUSE_OF_DEATH"), info.cause[0].toUpperCase() + info.cause.slice(1)] : null,
    [FL_I18N.L("GAME_HTML_OCCUPATION"), info.job],
    famous ? [L("MINING_AND_KNOWN_FOR"), `${famous.t} (${famous.year})`] : null,
    person.src.maiden && person.g === "f" ? [L("FAMILY_TREE_MAIDEN_NAME"), person.src.maiden] : null,
    spouseName ? [FL_I18N.L("FAMILY_TREE_SPOUSE"), spouseName] : null,
    [FL_I18N.L("RELATIONSHIPS_AND_CHILDREN"), info.kids],
    [FL_I18N.L("FAMILY_TREE_HEIGHT"), info.height],
    person.src.movedTo
      ? [FL_I18N.L("FAMILY_TREE_EMIGRATED"), `${ftCountryName(person.country)} → ${ftCountryName(person.src.movedTo)}`]
      : null,
    mil
      ? [
          FL_I18N.L("AVATAR_AND_MILITARY"),
          `${mil.rank}, ${mil.branch} · ${mil.active ? L("FAMILY_TREE_ACTIVE_DUTY_PRESENT", { Y: mil.y }) : `${mil.war ? ftCap(mil.war.replace(/^the /, "")) : FL_I18N.L("FAMILY_TREE_PEACETIME")} (${mil.y}${mil.years > 1 ? "–" + (mil.y + mil.years - 1) : ""})`}`,
        ]
      : null,
    mil && mil.hero ? [FL_I18N.L("FAMILY_TREE_HONORS"), L("FAMILY_TREE_WAR_HERO_AWARDED", { HERO: mil.hero })] : null,
    mil && mil.scar
      ? [L("FAMILY_TREE_BATTLE_SCAR"), mil.war ? FL_I18N.L("FAMILY_TREE_FROM", { REPLACE: mil.war.replace(/^the /, "") }) : L("FAMILY_TREE_FROM_A_TRAINING_ACCIDENT")]
      : null,
  ].filter(Boolean);
  const caveInfo = cave && state.ft.cave;
  const caveLine = cave
    ? L("FAMILY_TREE_OF_THE_WAS_BORN_AROUND", { FIRST: person.first, CLAN: caveInfo.clan, FT_Y: ftY(person.born), CITY: info.city, VALUE: person.age < 14 ? L("FAMILY_TREE_LIKE_MANY_CHILDREN_OF_THE", { HE: pron.he, HE_2: pron.he, CAUSE: info.cause, VALUE: person.age === 0 ? L("FAMILY_TREE_A_FEW_MONTHS") : person.age, VALUE_2: person.age === 1 ? " year" : person.age ? " years" : "" }) : L("FAMILY_TREE_SPENT_LIFE_AS_AND_WAS", { HE: pron.He, HIS: pron.his, FT_AN: ftAn(info.job.toLowerCase()), TO_LOWER_CASE: info.traits[0].toLowerCase(), TO_LOWER_CASE_2: info.traits[1].toLowerCase(), HE_2: pron.He, CAUSE: info.cause, AGE: person.age }), VALUE_2: person.src.heir ? FL_I18N.L("FAMILY_TREE_SURVIVED_THE_ICE_AGE_TO", { HE: pron.He, HIS: pron.his, SURNAME: SURNAME, HIM: pron.him }) : "" })
    : person.you
      ? FL_I18N.L("FAMILY_TREE_THIS_IS_YOU") +
        (state.age < 18
          ? L("FAMILY_TREE_YOUR_STORY_IS_JUST_GETTING")
          : FL_I18N.L("FAMILY_TREE_THE_LATEST_CHAPTER_OF_THE") + SURNAME + FL_I18N.L("FAMILY_TREE_STORY_IS_STILL_BEING_WRITTEN"))
      : person.src.past
        ? ftPastBio(person, pron, info)
        : L("FAMILY_TREE_WAS_BORN_IN_IN_THE", { FIRST: person.first, CITY: info.city, BORN: person.born, VALUE: person.age >= 18 ? FL_I18N.L("FAMILY_TREE_WORKED_AS", { HE: pron.He, FT_AN: ftAn(info.job.replace("Retired ", "").toLowerCase()), VALUE: spouseName ? FL_I18N.L("FAMILY_TREE_AND_MARRIED", { SPOUSE_NAME: spouseName }) : "", VALUE_2: info.kids ? `, raising ${info.kids} ${info.kids === 1 ? "child" : "children"}` : "" }) : "", HIM: pron.him, TO_LOWER_CASE: info.traits[0].toLowerCase(), TO_LOWER_CASE_2: info.traits[1].toLowerCase(), VALUE_2: person.dead ? L("FAMILY_TREE_PASSED_AWAY_IN_FROM_AGED", { HE: pron.He, DIED: person.died, CAUSE: info.cause, AGE: person.age }) : person.src.movedTo ? "" : L("FAMILY_TREE_IS_STILL_ALIVE_TODAY_AT", { HE: pron.He, AGE: person.age }), VALUE_3: person.src.movedTo ? FL_I18N.L("FAMILY_TREE_LEFT_FOR_A_NEW_LIFE", { HE: pron.He, FT_COUNTRY_NAME: ftCountryName(person.country), FT_COUNTRY_NAME_2: ftCountryName(person.src.movedTo) }) : "" });
  const pack = person.src.pack;
  const packText = (idx) => ftPackText(person.src, idx);
  const bio =
    (pack
      ? [
          packText(pack[16]),
          packText(pack[17]),
          packText(pack[18]),
          packText(pack[19]),
          packText(pack[15]),
        ].join(" ")
      : caveLine) + ftMilLine(person, pron);
  if (pack) {
    rows.splice(
      rows.findIndex((row) => row[0] === "Occupation") + 1,
      0,
      ...(famous ? [] : [[L("MINING_AND_KNOWN_FOR"), `${ftCap(pack[11])} (${pack[10]})`]]),
      [FL_I18N.L("SETUP_AND_FAME"), FT_FAME_LVL[pack[9]]],
    );
  }
  return {
    I: info,
    P: pron,
    F: famous,
    C: cave,
    rows: rows,
    bio: bio,
    spouse: spouseName,
  };
}
function ftPastBio(person, pron, info) {
  const past = person.src.past;
  const jobLine =
    past.job === "Retired"
      ? FL_I18N.L("FAMILY_TREE_RETIRED_AFTER_A_LONG_CAREER", { HE: pron.He })
      : past.job && !/^(Student|Unemployed)$/.test(past.job)
        ? FL_I18N.L("FAMILY_TREE_WORKED_AS_2", { HE: pron.He, FT_AN: ftAn(past.job.replace(/^Retired /, "").toLowerCase()) })
        : "";
  return L("FAMILY_TREE_WAS_BORN_IN_IN", { FIRST: person.first, CITY: past.city || info.city, BORN: past.born, JOB_LINE: jobLine, VALUE: past.spouse ? FL_I18N.L("FAMILY_TREE_MARRIED", { HE: pron.He, SPOUSE: past.spouse }) : "", VALUE_2: past.kids ? FL_I18N.L("FAMILY_TREE_RAISED", { HE: pron.He, KIDS: past.kids, VALUE: past.kids === 1 ? "child" : "children" }) : "", VALUE_3: past.story && past.story.length ? " " + past.story.map((text, idx) => ((sentence) => (/[.!?]$/.test(sentence) ? sentence : sentence + "."))(idx === 2 ? text : text.replace(new RegExp("^" + person.first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b"), pron.He))).join(" ") : "", VALUE_4: past.famous ? FL_I18N.L("FAMILY_TREE_WAS_FAMOUS_IN_DAY", { HE: pron.He, HIS: pron.his }) : "", VALUE_5: past.record ? FL_I18N.L("FAMILY_TREE_HAD_RUN_IN_WITH_THE", { HE: pron.He, RECORD: past.record, VALUE: past.record > 1 ? "s" : "" }) : "", VALUE_6: person.dead ? FL_I18N.L("FAMILY_TREE_PASSED_AWAY_IN_FROM_AGED_2", { HE: pron.He, DIED: person.died, CAUSE: past.cause || info.cause, AGE: person.age, L: past.worth > 0 ? L("FAMILY_TREE_LEAVING_BEHIND", { USD: usd(past.worth) }) : "" }) : FL_I18N.L("FAMILY_TREE_IS_STILL_ALIVE_TODAY_AT_2", { HE: pron.He, AGE: person.age }) });
}
function ftDetail(person) {
  const {
    I: facts,
    P: pron,
    F: fame,
    C: isCave,
    rows: factRows,
    bio: topCls,
    spouse: factsBox,
  } = ftFacts(person);
  const famousHtml = fame
    ? `<div class="ft-fame"><div class="bar-tag">${FL_I18N.L("FAMILY_TREE_FAMOUS_ANCESTOR_2")}</div><h4><img src="emoji/${fame.ico}.png" alt="">${fame.t}</h4><div class="hl">${fame.hl}</div>
      <div class="fbar">${FL_I18N.L("SETUP_AND_FAME")}<div><u style="width:${fame.stars * 20}%">${fame.stars * 20}%</u></div></div>${fame.story.map((para) => `<p>${para}</p>`).join("")}
      <ul>${fame.feats.map((item) => `<li>${item}</li>`).join("")}</ul><div class="lg">${fame.legacy}</div></div>`
    : "";
  const conds = ftConds(person.src);
  const endYear = ftYears(person.src)[1];
  const caveText = isCave
    ? L("FAMILY_TREE_THE_CLAN_S_SHAMAN_BELIEVED")
    : endYear < 1900
      ? L("FAMILY_TREE_BACK_THEN_PEOPLE_CALLED_IT")
      : endYear < 1960
        ? L("FAMILY_TREE_DOCTORS_OF_THE_TIME_CALLED")
        : L("FAMILY_TREE_IT_WAS_DIAGNOSED_AND_TREATMENT");
  const hereditary = !isCave && ftYears(person.src)[1] >= 1960;
  const traitsHtml = `${`<div class="ft-h">${FL_I18N.L("FAMILY_TREE_HEREDITARY_TRAITS")} &amp; ${FL_I18N.L("KID_EVENTS_HEALTH")}</div>` +
    (conds.length
      ? conds
          .map((cond) => {
            const info = FT_COND[cond.id];
            const has = ftActive(person, cond);
            const hooked = ftForm(person.src, cond);
            cond.li ??= rint(0, info.life.length - 1);
            const inheritedFrom = cond.par
              .map((parent) => (parent === state ? "you" : parent.first))
              .join(" &amp; ");
            const general = cond.par.length
              ? cond.general
                ? L("FAMILY_TREE_INHERITED_A_GENERAL_ADDICTION_RISK", { INHERITED_FROM: inheritedFrom })
                : L("FAMILY_TREE_INHERITED_FROM", { INHERITED_FROM: inheritedFrom })
              : L("FAMILY_TREE_NO_KNOWN_FAMILY_HISTORY_IT");
            if (info.grp === "gene") {
              return ftGeneCond(person, cond, info, pron, general, endYear);
            }
            const treatHtml =
              has && hereditary && info.treat.length
                ? `<div class="ft-treat">${info.treat.map((treatId) => `<span>${ftSpr(FT_TREAT[treatId][1], 22)}${FT_TREAT[treatId][0]}</span>`).join("")}</div>`
                : "";
            return `<div class="ft-cond" style="--cc:${info.col}"><div class="h">${ftTraitPic(person, cond, 34)}<div class="hn">${info.name}${has ? "" : " <em>carrier</em>"}${hooked ? `<small>${FL_I18N.L("FAMILY_TREE_HOOKED_ON", { HOOKED: hooked[0] })}</small>` : ""}</div><span class="ft-herit">~${info.h}% genetic</span></div><p>${info.desc}</p><p class="m"><img src="emoji/1f9ec.png" alt="" style="width:14px;height:14px;vertical-align:-2px;margin-right:3px">${general}</p>${has ? `<p>${person.you ? FL_I18N.L("JOBS_AND_YOU") : pron.He} ${info.life[cond.li]}. ${caveText.replace("%s", info.old)}</p>${treatHtml}` : `<p>${FL_I18N.L("FAMILY_TREE_THE_GENES_FOR_IT_BUT_2", { L: person.you ? L("FAMILY_TREE_YOU_CARRY") : `${pron.He} carries`, ONSET: info.onset, VALUE: person.dead ? FL_I18N.L("FAMILY_TREE_AND_DIED_BEFORE_THEN", { HE: pron.he }) : L("FAMILY_TREE_IT_MAY_NEVER_SHOW_UP") })}</p>`}</div>`;
          })
          .join("")
      : `<div class="ft-bio ft-none">${ftSpr("happy", 30)}<span>${FL_I18N.L("FAMILY_TREE_NO_HEREDITARY_CONDITIONS_GOT_LUCKY", { VALUE: person.you ? "You" : pron.He })}</span></div>`)}<button class="ft-tlink" id="ftAllTraits">${FL_I18N.L("FAMILY_TREE_SEE_EVERY_INHERITABLE_TRAIT")} &amp; ${FL_I18N.L("FAMILY_TREE_GENETIC_RISK_2", { VALUE: person.you ? "your" : pron.his })}</button>`;
  ftDlg.className = "ft-dlg" + (fame ? " famous" : "");
  ftDlg.innerHTML = `<div class="ft-top ${person.g}${person.dead ? " dead" : ""}${fame ? " famous" : ""}"><div class="ft-x" id="ftX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div id="ftFace"></div><h3 class="ft-name" id="ftName" title="See all inheritable traits">${person.first} ${person.last}<span class="chev">›</span></h3><div class="r">${person.title}</div>
      <div class="yrs">${isCave ? `c. ${(-person.born).toLocaleString("en-US")} – ${ftY(person.died)}` : person.dead ? `${person.born} – ${person.died}` : FL_I18N.L("FAMILY_TREE_PRESENT", { BORN: person.born })}</div></div>
      <div class="ft-body">${famousHtml}<table><tbody>${factRows.map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join("")}</tbody></table>
      ${traitsHtml}
      ${person.you ? "" : `<div class="ft-h">${FL_I18N.L("FAMILY_TREE_PERSONALITY")}</div><div class="ft-chips">${facts.traits.map((text) => `<span>${text}</span>`).join("")}</div>`}
      <div class="ft-h">${FL_I18N.L("FAMILY_TREE_LIFE_STORY")}</div><div class="ft-bio">${topCls}</div>
      ${person.you ? "" : `<div class="ft-h">${FL_I18N.L("FAMILY_TREE_FUN_FACT")}</div><div class="ft-bio">${facts.fact}</div>`}
      ${person.rel == null || person.dead || person.you ? "" : `<div class="ft-h">${FL_I18N.L("WAR_AND_RELATIONSHIP")}</div><div class="ft-bar"><u style="width:${Math.max(2, person.rel)}%"></u></div>`}</div>`;
  document
    .getElementById("ftFace")
    .append(
      isCave
        ? ftCaveFace(person)
        : npcFace(
            person.look || randomLook(person.g, person.age),
            person.g,
            Math.max(0, person.age),
            person.dead ? "sad" : "happy",
          ),
    );
  document.getElementById("ftX").onclick = () => ftPop.classList.remove("open");
  document.getElementById("ftName").onclick = document.getElementById("ftAllTraits").onclick = () => {
    play("choice");
    ftTraitsView(person);
  };
  ftDlg.scrollTop = 0;
  ftPop.classList.add("open");
}
window.addEventListener("resize", () => {
  if (ftWrap.classList.contains("open")) {
    ftFit();
    ftDraw();
  }
});
// =================================================================================================
// 10. GENE PICTURES AND TRAIT LIST
// =================================================================================================
const ftGeneHow = (person, info, year) =>
  person.cave
    ? L("FAMILY_TREE_THE_CLAN_SAW_IT_AS")
    : year < 1900
      ? L("FAMILY_TREE_BACK_THEN_PEOPLE_CALLED_IT_2", { OLD: info.old })
      : year < 1990
        ? L("FAMILY_TREE_DOCTORS_OF_THE_TIME_CALLED_2", { OLD: info.old })
        : L("FAMILY_TREE_A_DNA_TEST_CONFIRMED_IT");
function ftGeneCond(person, entry, info, pron, markup, hooked) {
  entry.li ??= rint(0, info.life.length - 1);
  return `<div class="ft-cond" style="--cc:${info.col}"><div class="h">${ftTraitPic(person, entry, 34)}<div class="hn">${info.name}<small>${FL_I18N.L("FAMILY_TREE_BORN_WITH_IT")}</small></div><span class="ft-herit">~${info.h}% genetic</span></div><p>${info.desc}</p><p class="m"><img src="emoji/1f9ec.png" alt="" style="width:14px;height:14px;vertical-align:-2px;margin-right:3px">${markup}</p><p>${person.you ? FL_I18N.L("JOBS_AND_YOU") : pron.He} ${info.life[entry.li]}. ${ftGeneHow(person, info, hooked)}</p></div>`;
}
function ftTraitPic(person, cond, size) {
  const info = FT_COND[cond.id];
  const form = ftForm(person.src, cond);
  const spr = form ? form[1] : info.spr;
  if (info.img) {
    return ftGenePic(info, size);
  }
  const eraPic = FT_ERA_PIC[spr];
  if (eraPic) {
    return `<span class="ft-spr" style="width:${size}px;height:${size}px;${eraPic.endsWith(".png") ? `background:url(${eraPic}) center/82% no-repeat">` : `">${eraPic}`}</span>`;
  } else if (spr) {
    return ftSpr(spr, size, info.gray ? "gray" : "");
  } else {
    return ftIco(cond.id, "lg");
  }
}
const FT_ERA_PIC = {
  pipe: '<svg viewBox="0 0 32 32" width="100%" height="100%"><path d="M21 9.5c-1.5-1.5 1.5-2.5 0-4.5M24.2 10c-1.2-1.3 1.2-2.2 0-3.8" fill="none" stroke="#b0b6bd" stroke-width="1.4" stroke-linecap="round"/><path d="M2.6 13.4l15.6 4.3-.8 2.7L1.8 16z" fill="#2b1d14"/><path d="M16.5 12h11v6.5a5.5 5.5 0 0 1-11 0z" fill="#8a5a2b" stroke="#5a3a1c" stroke-width="1.2"/><ellipse cx="22" cy="12" rx="5.5" ry="1.6" fill="#3a2414"/><ellipse cx="22" cy="11.9" rx="3.6" ry=".9" fill="#e8662a"/></svg>',
  cigar:
    '<svg viewBox="0 0 32 32" width="100%" height="100%"><path d="M27 12.5c-1.3-1.4 1.3-2.4 0-4.2" fill="none" stroke="#b0b6bd" stroke-width="1.4" stroke-linecap="round"/><rect x="2.5" y="14" width="22.5" height="6" rx="3" fill="#7a4a24" stroke="#4e2e14" stroke-width="1"/><rect x="7.5" y="14" width="3.2" height="6" fill="#c62828"/><rect x="7.5" y="16.3" width="3.2" height="1.4" fill="#f4c044"/><rect x="24.5" y="14.4" width="4.5" height="5.2" rx="1.6" fill="#9e9e9e"/><rect x="24" y="14.4" width="1.5" height="5.2" fill="#e8662a"/></svg>',
  syringe: "emoji/1f489.png",
};
function ftTraitsView(person) {
  const src = person.src;
  const risk = src.risk || {};
  const conds = ftConds(src);
  const pron = ftPron(person);
  const [years] = ftYears(src);
  const allowed = ftList().filter((cond) => ftAllowed(src, cond));
  const blocked = ftList().filter((cond) => !ftAllowed(src, cond));
  const row = (info) => {
    const hit = conds.find((cond) => cond.id === info.id);
    const active = hit && ftActive(person, hit);
    const formHit = ftForm(src, info);
    const pct = Math.round(Math.min(0.95, risk[info.id] ?? info.base) * 100);
    const status = hit ? (active ? L("FAMILY_TREE_HAS_IT") : FL_I18N.L("FAMILY_TREE_CARRIER")) : L("FAMILY_TREE_NOT_AFFECTED");
    return `<div class="ft-trow${hit ? " got" : ""}" style="--cc:${info.col}">${ftTraitPic(
      person,
      hit || {
        id: info.id,
      },
      38,
    )}<div class="t"><b>${info.name}</b><small>${formHit ? L("FAMILY_TREE_IN_TIME", { HIS: pron.his, FORM_HIT: formHit[0] }) : info.desc}</small><div class="rbar"><u style="width:${Math.max(3, pct)}%"></u></div><small class="rl">${FL_I18N.L("FAMILY_TREE_GENETIC_RISK_3", { VALUE: person.you ? "Your" : pron.His })} <b>${pct}%</b> · ~${info.h}% heritable</small></div><span class="st">${status}</span></div>`;
  };
  const section = (title, rows) =>
    rows.length ? `<div class="ft-h">${title}</div>${rows.map(row).join("")}` : "";
  ftDlg.querySelector(".ft-body").innerHTML =
    `<button class="ft-back" id="ftBackProfile">${FL_I18N.L("FAMILY_TREE_BACK_TO_PROFILE")}</button><div class="ft-tv-head"><b>${FL_I18N.L("FAMILY_TREE_INHERITABLE_TRAITS", { VALUE: person.you ? "Your" : `${person.first}'s` })}</b><span>${FL_I18N.L("FAMILY_TREE_ONLY_TRAITS_THAT_RUN_IN", { VALUE: person.you ? "your" : pron.his, VALUE_2: person.cave ? FL_I18N.L("FAMILY_TREE_THE_ICE_AGE") : ` (born ${years})` })}</span></div>${section(
      L("MENUS_AND_BIRTH_TRAITS"),
      allowed.filter((item) => item.grp === "gene"),
    )}${section(
      L("SETUP_AND_MENTAL_HEALTH"),
      allowed.filter((item) => item.grp === "mind"),
    )}${section(
      FL_I18N.L("FAMILY_TREE_ADDICTIONS"),
      allowed.filter((item) => item.grp === "add"),
    )}${blocked.length ? `<div class="ft-later"><b>${FL_I18N.L("FAMILY_TREE_DIDN_T_EXIST_YET_IN", { VALUE: person.you ? "your" : pron.his })}</b> ${blocked.map((item) => item.name).join(", ")}</div>` : ""}<div class="ft-later"><b>${FL_I18N.L("FAMILY_TREE_HERITABILITY")}</b> = how much of the difference between people comes from genes, from twin and family studies. <b>${FL_I18N.L("FAMILY_TREE_GENETIC_RISK_4")}</b> = ${person.you ? "your" : pron.his} odds based on which parents had it.</div>`;
  document.getElementById("ftBackProfile").onclick = () => {
    play("choice");
    ftDetail(person);
  };
  ftDlg.scrollTop = 0;
}
// =================================================================================================
// 11. CONTEXT AND LATE ANCESTORS
// =================================================================================================
function ftCtx() {
  const kin = state.family.filter((rel) => relAge(rel) >= 0 || rel.dead);
  const aus = kin.filter((rel) => rel.kind === "auntuncle");
  aus.forEach((rel, idx) => (rel.ftSide ??= idx % 2 ? "M" : "P"));
  const sibs = kin.filter((rel) => rel.kind === "sibling").sort((x, y) => y.ageOffset - x.ageOffset);
  const cousins = kin.filter((rel) => rel.kind === "cousin");
  const nibs = kin.filter((rel) => rel.kind === "nibling");
  const ckids = kin.filter((rel) => rel.kind === "cousinkid");
  cousins.forEach((rel) => {
    if (rel.ftPar === undefined) {
      rel.ftPar = aus.find((other) => other.last === rel.last) || (aus.length ? any(aus) : null);
    }
  });
  const olderSis = sibs.filter((rel) => rel.g === "f" && rel.ageOffset > 0);
  nibs.forEach((rel) => {
    if (rel.ftPar === undefined) {
      rel.ftPar = olderSis.length ? any(olderSis) : sibs.length ? any(sibs) : null;
    }
  });
  ckids.forEach((rel) => {
    if (rel.ftPar === undefined) {
      rel.ftPar = cousins.find((other) => other.last === rel.last) || (cousins.length ? any(cousins) : null);
    }
  });
  const partner =
    (state.spouse && !state.spouse.dead && state.spouse.look ? state.spouse : null) ||
    state.lovers.find((rel) => rel.main && !rel.dead);
  return {
    dad: state.parents.find((rel) => rel.role === "Father"),
    mom: state.parents.find((rel) => rel.role === "Mother"),
    aus: aus,
    sibs: sibs,
    partner: partner,
    cousins: cousins,
    nibs: nibs,
    ckids: ckids,
  };
}
function ftLateAncestors() {
  const setup = ftSetup();
  ftInheritAll(setup, ftCtx());
  const cave = setup.cave;
  const late = [];
  setup.gp.forEach((person, gen) => {
    if (person.anc) {
      late.push([
        person,
        person.g === "m" ? FL_I18N.L("FAMILY_TREE_GRANDFATHER") : FL_I18N.L("FAMILY_TREE_GRANDMOTHER"),
        gen < 2 ? FL_I18N.L("FAMILY_TREE_PATERNAL") : FL_I18N.L("FAMILY_TREE_MATERNAL"),
      ]);
    }
  });
  [
    [setup.p, FL_I18N.L("FAMILY_TREE_PATERNAL")],
    [setup.m, FL_I18N.L("FAMILY_TREE_MATERNAL")],
  ].forEach(([person, gen2]) =>
    person.forEach((kid, depth) =>
      kid.forEach((who) =>
        late.push([
          who,
          `${depth ? ftOrd(depth + 1) + " " : ""}Great-Grand${who.g === "m" ? "father" : "mother"}`,
          gen2,
        ]),
      ),
    ),
  );
  late.push(
    [cave.elder, L("FAMILY_TREE_CLAN_ELDER")],
    [cave.dad, L("FAMILY_TREE_ANCIENT_FOREFATHER")],
    [cave.mom, L("FAMILY_TREE_ANCIENT_FOREMOTHER")],
    ...cave.kids.map((person) => {
      return [
        person,
        person.heir
          ? L("FAMILY_TREE_ANCIENT_ANCESTOR")
          : FL_I18N.L("FAMILY_TREE_THEIR_2") + ((label = person), label.g === "m" ? FL_I18N.L("HOUSING_CARS_SON") : FL_I18N.L("HOUSING_CARS_DAUGHTER")),
      ];
      var label;
    }),
  );
  return late
    .map(([person, prefix, side]) =>
      ftNode(
        person,
        person.cave ? `${prefix} · ${cave.clan}` : prefix,
        side
          ? {
              side: side,
            }
          : {},
      ),
    )
    .filter((person) => person.dead)
    .sort((person, other) => other.died - person.died);
}
function ftLateRows() {
  if (!mods.familyTree || !mods.lateAncestors) {
    return "";
  }
  const list = ftLateAncestors();
  ftLateCache = list;
  if (!list.length) {
    return "";
  }
  return (
    `<div class="sec">${FL_I18N.L("FAMILY_TREE_LATE_RELATIONSHIPS")}</div>` +
    list
      .map(
        (item, index) =>
          `<div class="row sm" data-late="${index}"><img src="ui/skull-and-bones.png" alt=""><div class="t"><b>${`${item.first} ${item.last}`.trim()} <em>(${item.title.split(" · ")[0]})</em></b><span>${((
            person,
          ) => {
            const years = ftNow() - person.died;
            if (years <= 0) {
              return L("FAMILY_TREE_DIED_THIS_YEAR");
            } else if (years === 1) {
              return L("FAMILY_TREE_DIED_1_YEAR_AGO");
            } else {
              return L("FAMILY_TREE_DIED_YEARS_AGO", { VALUE: person.cave ? "about " : "", TO_LOCALE_STRING: years.toLocaleString("en-US") });
            }
          })(item)}</span></div>${DOTS}</div>`,
      )
      .join("")
  );
}
let ftLateCache = [];
function ftBindLate() {
  sList.querySelectorAll("[data-late]").forEach(
    (btn) =>
      (btn.onclick = () => {
        play("toList");
        ftPerson(ftLateCache[+btn.dataset.late], () => {
          screen.classList.remove("ft-over");
          openRelationships();
        });
      }),
  );
}
// =================================================================================================
// 12. PERSON PAGE AND SCREEN ROWS
// =================================================================================================
const ftRow = (attrs, body, icon, right, small = DOTS) =>
  `<div class="row sm" ${attrs}>${body}<div class="t"><b>${icon}</b>${right}</div>${small}</div>`;
const ftSub = (text) => `<span>${text}</span>`;
function ftScreen(title, html, build) {
  syncProfile();
  screen.classList.add("open", "ft-over");
  sTitle.textContent = title;
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sTitle.style.fontSize = title.length > 17 ? "17px" : "";
  sBack.onclick = () => {
    sTitle.style.fontSize = "";
    build();
  };
  sList.innerHTML = html;
  sList.scrollTop = 0;
}
const ftScreenClose = () => {
  screen.classList.remove("ft-over");
  openAssets();
};
function ftFaceEl(person, size) {
  let el;
  if (person.cave) {
    el = ftCaveFace(person);
    el.classList.add(size);
  } else {
    const activeCond = ftConds(person.src).find((cond) => ftActive(person, cond));
    el = npcFace(
      person.look || randomLook(person.g, person.age),
      person.g,
      Math.max(0, person.age),
      activeCond && activeCond.id === "depression" ? "sad" : "happy",
      size,
    );
  }
  if (person.dead) {
    el.style.filter = "grayscale(1)";
  }
  return el;
}
function ftWorth(person) {
  const worth = person.you
    ? netWorth()
    : !person.src.anc && person.src.prof
      ? person.src.prof.money
      : (person.royal && person.royal.worth) || 0;
  return usd(Math.round(worth));
}
function ftRoyalCard(person) {
  const royal = person.royal;
  const ft = state.ft;
  const pron = ftPron(person);
  const dynasty = state.royal && state.royal.dynasty;
  const father = state.parents.find((member) => member.role === "Father");
  const ancestry = ft
    ? [
        ...ft.p
          .map((pair) => pair[0])
          .filter((member) => member.royal && !member.royal.consort)
          .reverse(),
        ft.gp[0],
        father,
      ].filter((member) => member && member.royal)
    : [];
  const founder = ancestry.find((member) => member.royal.founder);
  const founderName = founder ? `${founder.first} ${founder.last || SURNAME}` : L("FAMILY_TREE_YOUR_ANCESTORS");
  const founded = founder && (founder.royal.founded ?? (dynasty && dynasty.founded));
  const items =
    ancestry
      .map(
        (spouse) =>
          `<li${spouse === person.src || person.src.spouseOf === spouse ? ' class="me"' : ""}><b>${spouse.royal.nth ? spouse.royal.nth + "." : ""}</b> ${spouse.first} ${spouse.last || SURNAME}${spouse.royal.founder ? " <em>(founder)</em>" : ""}</li>`,
      )
      .join("") +
    (state.royal && !state.royal.abdicated
      ? `<li${person.you ? ' class="me"' : ""}><b>${dynasty ? dynasty.nth + "." : ""}</b> ${state.first} ${SURNAME} <em>${FL_I18N.L("FAMILY_TREE_YOU_THE_HEIR")}</em></li>`
      : "");
  const head = royal.founder
    ? L("FAMILY_TREE_FOUNDED_THE_ROYAL_LINE_IN", { FIRST: person.first, FOUNDED: founded || L("FAMILY_TREE_THE_OLD_DAYS"), ROY_WORD: royWord(royal.rank, "m"), PLACE: royal.place, SURNAME: SURNAME, HIM: pron.him })
    : royal.consort
      ? L("FAMILY_TREE_MARRIED_INTO_THE_ROYAL_FAMILY", { FIRST: person.first, HIS: pron.his, REPLACE: royal.title.replace(" (consort)", "") })
      : royal.heir
        ? L("FAMILY_TREE_YOU_ARE_NEXT_IN_THE", { FOUNDER_NAME: founderName })
        : L("FAMILY_TREE_INHERITED_THE_TITLE_FROM_PARENT", { FIRST: person.first, HIS: pron.his });
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_ROYALTY"),
    person: {
      name: `${person.first} ${person.last}`.trim(),
      look: person.look,
      g: person.g,
      age: Math.max(0, person.age),
      mood: "happy",
    },
    iconSrc: royal.rank === "monarch" ? "royal/monarch.png" : "royal/crown.png",
    title: L("FAMILY_TREE_ROYAL_HISTORY"),
    close: true,
    lead: `${head}<ol class="ft-line">${items}</ol>`,
    rows: [
      [FL_I18N.L("JOBS_AND_TITLE"), royal.title],
      [FL_I18N.L("FAMILY_TREE_FORTUNE"), ftWorth(person)],
      royal.nth && !royal.consort
        ? [
            L("FAMILY_TREE_IN_THE_LINE"),
            `${royal.nth} of ${ancestry.length + (state.royal && !state.royal.abdicated ? 1 : 0)}`,
          ]
        : null,
      founder ? [L("FAMILY_TREE_DYNASTY_FOUNDED"), `${founded} by ${founderName}`] : null,
    ].filter(Boolean),
  });
}
function ftPerson(person, opts = ftScreenClose) {
  const { P: facts, F: famous } = ftFacts(person);
  const conds = ftConds(person.src);
  const fullName = `${person.first} ${person.last}`.trim();
  const subtitle = person.dead
    ? person.cave
      ? `c. ${ftY(person.born)} · ${state.ft.cave.clan}`
      : `${person.born} – ${person.died}`
    : null;
  ftScreen(
    person.title.split(" · ")[0].toUpperCase(),
    `<div class="row sm${famous ? " ft-famous" : person.royal ? " ft-royal" : ""}" data-k="prof"><i class="ftface"></i><div class="t"><b>${fullName} <em>(${person.dead ? L("FAMILY_TREE_DIED_AT", { AGE: person.age }) : FL_I18N.L("MENUS_AND_AGE", { AGE: person.age })})</em>${famous ? '<img src="emoji/2b50.png" alt="">' : person.royal ? '<img src="royal/crown.png" alt="">' : ""}</b>${person.rel == null || person.dead ? ftSub(subtitle || person.title) : relBar(person.rel)}</div>${DOTS}</div><div class="sec">${FL_I18N.L("FAMILY_TREE_FAMILY_HISTORY")}</div>${ftRow('data-k="prof"', '<img src="act/profile.png">', FL_I18N.L("WAR_AND_PROFILE"), ftSub(L("FAMILY_TREE_VIEW_PROFILE", { VALUE: person.you ? "your" : facts.his })))}${ftRow('data-k="story"', '<img src="emoji/1f4d6.png">', L("FAMILY_TREE_LIFE_STORY"), ftSub(person.dead ? L("FAMILY_TREE_HOW_LIVED_AND_DIED", { HE: facts.he }) : L("FAMILY_TREE_STORY_SO_FAR", { VALUE: person.you ? FL_I18N.L("FAMILY_TREE_YOUR") : facts.His })))}${famous ? ftRow('data-k="fame"', '<img src="emoji/2b50.png">', L("FAMILY_TREE_FAMOUS_HISTORY"), ftSub(famous.t)) : ""}${person.royal ? ftRow('data-k="royal"', '<img src="royal/crown.png">', L("FAMILY_TREE_ROYAL_HISTORY"), ftSub(person.royal.title)) : ""}${person.src.localFame ? ftRow('data-k="local"', `<img src="emoji/${FT_FAME_ICO[person.src.localFame.cat] || "1f3c5"}.png">`, L("FAMILY_TREE_LOCAL_LEGEND"), ftSub(`${FT_FAME_LVL[person.src.localFame.level]} · ${ftCap(person.src.localFame.reason)}`)) : ""}${person.src.mil ? ftRow('data-k="mil"', `<img src="mil/${person.src.mil.hero ? "medal-silverstar" : "x-combat-helmet"}.png">`, person.src.mil.hero ? L("FAMILY_TREE_WAR_HERO") : L("FAMILY_TREE_MILITARY_SERVICE"), ftSub(person.src.mil.active ? L("FAMILY_TREE_ACTIVE_DUTY", { RANK: person.src.mil.rank, BRANCH: person.src.mil.branch }) : person.src.mil.war ? `${person.src.mil.hero ? L("FAMILY_TREE_DECORATED_IN") : L("FAMILY_TREE_VETERAN_OF")} ${person.src.mil.war.replace(/^the /, "")}` : L("FAMILY_TREE_VETERAN_PEACETIME", { BRANCH: person.src.mil.branch }))) : ""}${person.src.pack && person.src.pack[20].length
        ? `<div class="sec">${FL_I18N.L("FAMILY_TREE_FAMILY_ARCHIVE")}</div>` +
          person.src.pack[20]
            .map((pair, dlg) => {
              const [iconPath, label] = FT_ARCHIVE[pair[0]] || ["1f4dc", FL_I18N.L("FAMILY_TREE_RECORD")];
              return ftRow(
                `data-dlg="${dlg}"`,
                `<img src="${iconPath.includes("/") ? iconPath : `emoji/${iconPath}.png`}">`,
                label,
                ftSub(`${pair[1]}${(person.src.dlgSeen || {})[dlg] ? " · ✓ read" : ""}`),
              );
            })
            .join("")
        : ""}<div class="sec">${FL_I18N.L("FAMILY_TREE_HEREDITARY_TRAITS")}</div>${conds.length
        ? conds
            .map((cond) => {
              const info = FT_COND[cond.id];
              const active = ftActive(person, cond);
              const hooked = ftForm(person.src, cond);
              const fromNames = cond.par
                .map((parent) => (parent === state ? "you" : parent.first))
                .join(" & ");
              const line = active
                ? hooked
                  ? L("FAMILY_TREE_HOOKED_ON", { HOOKED: hooked[0] })
                  : cond.par.length
                    ? L("FAMILY_TREE_INHERITED_FROM_2", { FROM_NAMES: fromNames })
                    : L("FAMILY_TREE_NO_FAMILY_HISTORY")
                : L("FAMILY_TREE_CARRIER_USUALLY_SHOWS_BY_AGE", { ONSET: info.onset });
              return ftRow(
                `data-tr="${cond.id}"`,
                ftTraitPic(person, cond, 34),
                info.name + (active ? "" : " <em>(carrier)</em>"),
                ftSub(line),
              );
            })
            .join("")
        : ftRow(
            "",
            ftSpr("happy", 34),
            L("FAMILY_TREE_NO_HEREDITARY_TRAITS"),
            ftSub(L("FAMILY_TREE_GOT_LUCKY_IN_THE_FAMILY", { VALUE: person.you ? FL_I18N.L("JOBS_AND_YOU") : facts.He })),
            "",
          )}${ftRow('data-k="all"', ftSpr("brain", 34), L("FAMILY_TREE_ALL_INHERITABLE_TRAITS"), ftSub(L("FAMILY_TREE_GENETIC_RISK_FOR_EVERYTHING_IN", { VALUE: person.you ? "your" : facts.his })))}`,
    opts,
  );
  sList.querySelector("i.ftface").replaceWith(ftFaceEl(person, "face"));
  sList.querySelectorAll('[data-k="prof"]').forEach((ev) => (ev.onclick = () => ftProfileCard(person)));
  sList.querySelector('[data-k="story"]').onclick = () => ftStoryCard(person);
  if (famous) {
    sList.querySelector('[data-k="fame"]').onclick = () => ftFameCard(person);
  }
  if (person.royal) {
    sList.querySelector('[data-k="royal"]').onclick = () => ftRoyalCard(person);
  }
  const localBtn = sList.querySelector('[data-k="local"]');
  if (localBtn) {
    localBtn.onclick = () => ftLocalCard(person);
  }
  const milBtn = sList.querySelector('[data-k="mil"]');
  if (milBtn) {
    milBtn.onclick = () => ftMilCard(person);
  }
  sList
    .querySelectorAll("[data-dlg]")
    .forEach((el) => (el.onclick = () => ftArchive(person, +el.dataset.dlg, () => ftPerson(person, opts))));
  sList.querySelector('[data-k="all"]').onclick = () => {
    play("toList");
    ftAllTraits(person, opts);
  };
  sList
    .querySelectorAll("[data-tr]")
    .forEach((ev) => (ev.onclick = () => ftTraitCard(person, ev.dataset.tr)));
}
// =================================================================================================
// 13. CARDS ON THE PERSON PAGE
// =================================================================================================
function ftEvCard(person, ico, body, cls) {
  ev.innerHTML = `${person.famous ? '<i class="ft-fame-mk" hidden></i>' : ""}<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="ev-tag" style="margin-top:12px"><i class="ftface"></i><span class="who">${`${person.first} ${person.last}`.trim()}</span><span class="kind">${person.title.split(" · ")[0]}</span></div>\n      <h4>${ico}<span>${body}</span></h4>${cls}`;
  ev.querySelector("i.ftface").replaceWith(ftFaceEl(person, "ev-av"));
  ev.style.overflow = "visible";
  document.getElementById("propX").onclick = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  evWrap.classList.add("open");
}
const ftBar = (label, pct, color) =>
  `<b>${label}</b><i><u style="width:${Math.max(pct, 1)}%;background:${color || barCol(pct)}"></u></i>`;
function ftProfileCard(person) {
  const { rows: facts } = ftFacts(person);
  const src = person.src;
  src.ftStats ??= {
    smarts: rint(5, 100),
    looks: rint(5, 100),
    relig: rint(0, 100),
    gen: rint(0, 100),
  };
  const conds = ftConds(src);
  ftEvCard(
    person,
    '<img src="act/profile.png">',
    FL_I18N.L("WAR_AND_PROFILE"),
    `<table class="prof"><tbody>${facts.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}<tr><td><b>${FL_I18N.L("FAMILY_TREE_HEREDITARY_TRAITS_2")}</b> ${conds.length ? conds.map((cond) => FT_COND[cond.id].name).join(", ") : FL_I18N.L("JOBS_NONE")}</td></tr></tbody></table><div class="ev-bars">${person.rel == null || person.you ? "" : ftBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}${ftBar(FL_I18N.L("LIFE_EVENTS_SMARTS"), src.ftStats.smarts)}${ftBar(FL_I18N.L("LIFE_EVENTS_LOOKS"), src.ftStats.looks)}${ftBar(FL_I18N.L("HOUSING_CARS_RELIGIOUSNESS"), src.ftStats.relig)}${ftBar(FL_I18N.L("HOUSING_CARS_GENEROSITY"), src.ftStats.gen)}</div>`,
  );
}
function ftStoryCard(person) {
  const { I: facts, bio: html } = ftFacts(person);
  ftEvCard(
    person,
    '<img src="emoji/1f4d6.png">',
    L("FAMILY_TREE_LIFE_STORY"),
    `<div class="lead" style="text-align:left">${html}</div>${person.you ? "" : `<table class="prof"><tbody><tr><td><b>${FL_I18N.L("FAMILY_TREE_PERSONALITY_2")}</b> ${facts.traits.join(", ")}</td></tr><tr><td><b>${FL_I18N.L("FAMILY_TREE_FUN_FACT_2")}</b> ${facts.fact}</td></tr></tbody></table>`}`,
  );
}
function ftFameCard(person) {
  const fame = person.famous;
  ftEvCard(
    person,
    `<img src="emoji/${fame.ico}.png">`,
    fame.t,
    `<div class="ft-fame" style="margin-bottom:6px"><div class="bar-tag">${FL_I18N.L("FAMILY_TREE_FAMOUS_ANCESTOR_2")}</div><div class="hl">${fame.hl}</div><div class="fbar">${FL_I18N.L("SETUP_AND_FAME")}<div><u style="width:${fame.stars * 20}%">${fame.stars * 20}%</u></div></div>${fame.story.map((para) => `<p>${para}</p>`).join("")}<ul>${fame.feats.map((item) => `<li>${item}</li>`).join("")}</ul><div class="lg">${fame.legacy}</div></div>`,
  );
}
function ftMilCard(person) {
  const mil = person.src.mil;
  const pron = ftPron(person);
  ftEvCard(
    person,
    `<img src="mil/${mil.hero ? "medal-silverstar" : "x-combat-helmet"}.png">`,
    mil.hero ? L("FAMILY_TREE_WAR_HERO") : L("FAMILY_TREE_MILITARY_SERVICE"),
    `<table class="prof"><tbody><tr><td><b>${FL_I18N.L("MY_JOB_BRANCH")}</b> ${mil.branch}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_RANK")}</b> ${mil.rank}</td></tr><tr><td><b>${mil.active ? `${FL_I18N.L("FAMILY_TREE_SERVING")}</b> ${FL_I18N.L("FAMILY_TREE_ACTIVE_DUTY_SINCE")} ` + mil.y : `${FL_I18N.L("FAMILY_TREE_SERVED")}</b> ${mil.y}${mil.years > 1 ? "–" + (mil.y + mil.years - 1) : ""}${mil.war ? ` in ${mil.war}` : " (peacetime)"}`}</td></tr>${mil.hero ? `<tr><td><b>${FL_I18N.L("FAMILY_TREE_HONORS_2")}</b> ${ftCap(mil.hero)}</td></tr>` : ""}${mil.scar ? `<tr><td><b>${mil.active ? `${FL_I18N.L("FAMILY_TREE_SCAR")}</b> ${FL_I18N.L("FAMILY_TREE_FROM_A_TRAINING_ACCIDENT")}` : `${FL_I18N.L("FAMILY_TREE_BATTLE_SCAR_2")}</b> ` + (mil.war ? L("FAMILY_TREE_YES_CARRIED_FOR_LIFE") : L("FAMILY_TREE_FROM_A_TRAINING_ACCIDENT"))}</td></tr>` : ""}${person.famous && person.famous.milHero ? `<tr><td><b>${FL_I18N.L("FAMILY_TREE_FAME")}</b> ${FL_I18N.L("FAMILY_TREE_A_FAMOUS_WAR_HERO")}</td></tr>` : ""}</tbody></table><div class="lead" style="margin-top:-8px">${ftMilLine(person, pron).trim()}</div>`,
  );
}
function ftTraitCard(person, condId) {
  const info = FT_COND[condId];
  const pron = ftPron(person);
  const entry = ftConds(person.src).find((parent) => parent.id === condId);
  const hooked = entry && ftActive(person, entry);
  const form = ftForm(person.src, {
    id: condId,
  });
  const pct = Math.round(Math.min(0.95, (person.src.risk || {})[condId] ?? info.base) * 100);
  const parentNames = entry
    ? entry.par.map((parent) => (parent === state ? "you" : parent.first)).join(" & ")
    : "";
  const inheritText = entry
    ? entry.par.length
      ? entry.general
        ? L("FAMILY_TREE_A_GENERAL_ADDICTION_RISK_FROM", { PARENT_NAMES: parentNames })
        : parentNames
      : L("FAMILY_TREE_NO_FAMILY_HISTORY_IT_STARTED")
    : L("FAMILY_TREE_NOT_INHERITED");
  const endYear = ftYears(person.src)[1];
  const caveText = person.cave
    ? L("FAMILY_TREE_THE_CLAN_S_SHAMAN_BELIEVED")
    : endYear < 1900
      ? L("FAMILY_TREE_BACK_THEN_PEOPLE_CALLED_IT_3", { OLD: info.old })
      : endYear < 1960
        ? L("FAMILY_TREE_DOCTORS_OF_THE_TIME_CALLED_3", { OLD: info.old })
        : L("FAMILY_TREE_IT_WAS_DIAGNOSED_AND_TREATMENT");
  if (entry) {
    entry.li ??= rint(0, info.life.length - 1);
  }
  const isGene = info.grp === "gene";
  const showUp = hooked
    ? `${person.you ? FL_I18N.L("JOBS_AND_YOU") : pron.He} ${info.life[entry.li]}. ${isGene ? ftGeneHow(person, info, endYear) : caveText}`
    : entry
      ? L("FAMILY_TREE_THE_GENES_FOR_IT_BUT", { VALUE: person.you ? L("FAMILY_TREE_YOU_CARRY") : FL_I18N.L("FAMILY_TREE_CARRIES", { HE: pron.He }), ONSET: info.onset, VALUE_2: person.dead ? FL_I18N.L("FAMILY_TREE_AND_DIED_BEFORE_THEN", { HE: pron.he }) : L("FAMILY_TREE_IT_MAY_NEVER_SHOW_UP") })
      : L("FAMILY_TREE_HAVE_IT", { VALUE: person.you ? L("FAMILY_TREE_YOU_DON_T") : FL_I18N.L("FAMILY_TREE_DOESN_T", { HE: pron.He }), VALUE_2: pct >= 20 ? L("FAMILY_TREE_EVEN_WITH_A_GENETIC_RISK", { PCT: pct }) : "" });
  const treatLine =
    hooked && !person.cave && endYear >= 1960 && info.treat.length
      ? `<div class="ft-treat" style="justify-content:center;margin:-6px 0 14px">${info.treat.map((treatId) => `<span>${ftSpr(FT_TREAT[treatId][1], 22)}${FT_TREAT[treatId][0]}</span>`).join("")}</div>`
      : "";
  ftEvCard(
    person,
    ftTraitPic(
      person,
      entry || {
        id: condId,
      },
      26,
    ),
    info.name,
    `<div class="lead">${info.desc}</div><table class="prof"><tbody><tr><td><b>${FL_I18N.L("JOBS_AND_STATUS")}</b> ${hooked ? L("FAMILY_TREE_HAS_IT") : entry ? L("FAMILY_TREE_CARRIER_NOT_SHOWN_YET") : L("FAMILY_TREE_NOT_AFFECTED")}</td></tr><tr><td><b>${FL_I18N.L("FAMILY_TREE_INHERITED_FROM_4")}</b> ${inheritText}</td></tr>${form ? `<tr><td><b>${FL_I18N.L("FAMILY_TREE_IN_ERA", { VALUE: person.you ? "Your" : pron.His })}</b> ${form[0]}</td></tr>` : ""}<tr><td><b>${FL_I18N.L("FAMILY_TREE_OLD_NAME")}</b> ${info.old}</td></tr><tr><td><b>${isGene ? `${FL_I18N.L("FAMILY_TREE_SHOWS_UP")}</b> ${FL_I18N.L("FAMILY_TREE_FROM_BIRTH")}` : `${FL_I18N.L("FAMILY_TREE_USUALLY_SHOWS_BY")}</b> ${FL_I18N.L("FAMILY_TREE_AGE", { ONSET: info.onset })}`}</td></tr></tbody></table><div class="lead" style="margin-top:-8px">${showUp}</div>${treatLine}<div class="ev-bars">${ftBar(L("FAMILY_TREE_GENETIC_RISK"), pct, info.col)}${ftBar(FL_I18N.L("FAMILY_TREE_HERITABILITY"), info.h, "#8a94a6")}</div>`,
  );
}
function ftAllTraits(person, opts = ftScreenClose) {
  const src = person.src;
  const risk = src.risk || {};
  const conds = ftConds(src);
  const allowed = ftList().filter((cond) => ftAllowed(src, cond));
  const blocked = ftList().filter((cond) => !ftAllowed(src, cond));
  const row = (cond) => {
    const hit = conds.find((condInfo) => condInfo.id === cond.id);
    const status = hit && ftActive(person, hit);
    const pct = Math.round(Math.min(0.95, risk[cond.id] ?? cond.base) * 100);
    return `<div class="row sm" data-tr="${cond.id}">${ftTraitPic(
      person,
      hit || {
        id: cond.id,
      },
      34,
    )}<div class="t"><b>${cond.name}</b><div class="rel">${FL_I18N.L("FAMILY_TREE_GENETIC_RISK")} <i><u style="width:${Math.max(2, pct)}%;background:${cond.col}"></u></i></div></div><span class="ft-st${hit ? " on" : ""}" style="--cc:${cond.col}">${status ? L("FAMILY_TREE_HAS_IT") : hit ? FL_I18N.L("FAMILY_TREE_CARRIER") : pct + "%"}</span></div>`;
  };
  ftScreen(
    L("FAMILY_TREE_ALL_TRAITS"),
    `${allowed.some((item) => item.grp === "gene")
        ? `<div class="sec">${FL_I18N.L("MENUS_AND_BIRTH_TRAITS")}</div>${allowed
            .filter((item) => item.grp === "gene")
            .map(row)
            .join("")}`
        : ""}<div class="sec">${FL_I18N.L("SETUP_AND_MENTAL_HEALTH")}</div>${allowed
      .filter((item) => item.grp === "mind")
      .map(row)
      .join("")}${allowed.some((item) => item.grp === "add")
        ? `<div class="sec">${FL_I18N.L("FAMILY_TREE_ADDICTIONS")}</div>${allowed
            .filter((item) => item.grp === "add")
            .map(row)
            .join("")}`
        : ""}${blocked.length ? `<div class="sec">${FL_I18N.L("FAMILY_TREE_DIDN_T_EXIST_YET")}</div>` + blocked.map((info) => `<div class="row sm dis">${info.img ? ftGenePic(info, 34) : info.spr ? ftSpr(info.spr, 34) : ftIco(info.id, "lg")}<div class="t"><b>${info.name}</b>${ftSub(info.from > 0 ? FL_I18N.L("FAMILY_TREE_FROM_2", { FROM: info.from }) : L("FAMILY_TREE_FROM_BC", { TO_LOCALE_STRING: (-info.from).toLocaleString("en-US") }))}</div></div>`).join("") : ""}`,
    () => ftPerson(person, opts),
  );
  sList
    .querySelectorAll("[data-tr]")
    .forEach((btn) => (btn.onclick = () => ftTraitCard(person, btn.dataset.tr)));
}
SND.death = new Audio("sounds/a16_sndDeath.wav");
// =================================================================================================
// 14. DEATH CHANCE
// =================================================================================================
const ageBtnEl = document.getElementById("ageBtn");
// Chance of dying in a given year. Young, healthy people (under 30, health 20+) cannot die of it.
// Health 0 makes death much more likely. The Mediterranean diet cuts the risk by a quarter.
function deathChance(age, health) {
  if (age < 30 && health >= 20) {
    return 0;
  }
  let risk =
    age < 30
      ? 0.0008
      : age < 50
        ? 0.002
        : Math.min(0.6, Math.max(0.003, Math.exp((age - 65) * 0.09) * 0.015));
  if (age >= 50 && health >= 20) {
    risk *= health >= 80 ? 0.7 : health >= 50 ? 0.9 : 1.3;
  }
  const baseRisk = age < 18 ? 0.15 : age < 30 ? 0.3 : age < 45 ? 0.55 : 1;
  if (health <= 0) {
    risk = Math.max(
      risk * 2 + baseRisk * 0.03,
      [0.08, 0.3, 0.55, 0.85][Math.min(3, (state.zeroHp || 1) - 1)] * baseRisk,
    );
  } else if (health < 20) {
    risk = risk * 2 + baseRisk * 0.03;
  }
  if (state.diet && state.diet.name === "Mediterranean") {
    risk *= 0.75;
  }
  return Math.min(risk, 1);
}
function causeOfDeath(age, health) {
  const badDiet = state.diet && DIETS !== undefined && DIETS[state.diet.name];
  if (health < 20 && badDiet && badDiet.bad && chance(0.7)) {
    return badDiet.bad;
  }
  if (health < 20) {
    if ((state.ills || []).some((ill) => seriousIll(ill))) {
      return L("FAMILY_TREE_COMPLICATIONS_FROM_A_LONG_ILLNESS");
    } else {
      return any([L("FAMILY_TREE_ORGAN_FAILURE"), "pneumonia", L("DANGER_EVENTS_A_HEART_ATTACK")]);
    }
  }
  const serious = (state.ills || []).filter((ill) => ill.known && seriousIll(ill));
  if (serious.length && chance(0.6)) {
    return L("FAMILY_TREE_COMPLICATIONS_FROM", { ILL_WORD: illWord(any(serious).name) });
  } else if (age >= 80 && chance(0.7)) {
    return L("22B_NIGHTLIFE_OLD_AGE");
  } else {
    return any(
      age >= 70
        ? [L("DANGER_EVENTS_A_HEART_ATTACK"), "a stroke", "pneumonia", L("22B_NIGHTLIFE_HEART_FAILURE"), L("22B_NIGHTLIFE_OLD_AGE")]
        : [L("DANGER_EVENTS_A_HEART_ATTACK"), "a stroke", L("LIFE_AND_AN_ANEURYSM"), "pneumonia"],
    );
  }
}
