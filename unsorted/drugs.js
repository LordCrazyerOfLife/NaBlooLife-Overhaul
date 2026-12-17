/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `emoji/${e}.png`,
    t = "crime/pill.png",
    o = (e) => usd(Math.round(e)),
    a = () => {
      const e = (state.drugEmpire ||= {
        alias: "",
        skill: 0,
        heat: 0,
        lab: null,
        gear: [],
        supply: {},
        stash: {},
        workers: {},
        sold: {},
        wholesale: {},
        did: {},
        made: 0,
        earned: 0,
        batches: 0,
        year: null,
        lowYear: -1,
        pharmacy: 0,
      });
      return (
        (e.year && e.year.age === state.age) ||
          (e.year = {
            age: state.age,
            cooks: 0,
            harvests: 0,
            profit: 0,
            reads: 0,
            nights: 0,
            spent: 0,
            lost: 0,
          }),
        (e.year.spent ??= 0),
        (e.year.lost ??= 0),
        (e.know ||= {}),
        (e.books ||= []),
        (e.read ||= []),
        (e.customers ||= []),
        (e.price ||= {}),
        (e.reports ||= []),
        e
      );
    },
    s = (e) => {
      (state.money -= e), (a().year.spent += e), renderStats();
    },
    r = (e, t) => {
      const o = a().stash[e.k];
      o && t > 0 && (a().year.lost += t * Se(e, o.q));
    };
  Object.assign(CHARGES, {
    "drug manufacturing": [5, 20],
    "drug trafficking": CHARGES["drug trafficking"] || [5, 25],
    "drug dealing": CHARGES["drug dealing"] || [2, 10],
  });
  const i = (e, t = 0.8, o = 1, a = 0, s = 0) =>
    setTimeout(() => {
      const a = new Audio(`sounds/${e}`);
      (a.volume = t),
        (a.playbackRate = o),
        (a.preservesPitch = !1),
        a.play().catch(() => {}),
        s &&
          setTimeout(
            () => {
              const e = setInterval(() => {
                (a.volume = Math.max(0, a.volume - t / 6)), a.volume || (clearInterval(e), a.pause());
              }, 50);
            },
            Math.max(0, 1e3 * s - 300),
          );
    }, a);
  let n = null;
  const l = () => {
      if (n) {
        const e = n;
        n = null;
        const t = setInterval(() => {
          (e.volume = Math.max(0, e.volume - 0.05)), e.volume || (clearInterval(t), e.pause());
        }, 40);
      }
    },
    c = (e) =>
      `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${e}</svg>`)}`,
    d = (e, t, o, a, s, r = 26) => {
      const i = String(o).length * a * 0.7;
      return `<text x="${e}" y="${t}" font-family="Arial" font-weight="900" font-size="${i > 1.6 * r ? 0.85 * a : a}" fill="${s}" text-anchor="middle"${i > r ? ` textLength="${r}" lengthAdjust="spacingAndGlyphs"` : ""}>${o}</text>`;
    },
    h = () =>
      c(
        '<rect x="3" y="18" width="56" height="30" rx="5" fill="#f2ead8" stroke="#bfb39a" stroke-width="1.5"/><rect x="3" y="34" width="56" height="5" fill="#8a5a2b"/>\n      <path d="M45 18h8a6 6 0 0 1 6 6v10H45z" fill="#e6dcc4"/><rect x="47" y="21" width="9" height="9" rx="2" fill="#8fc3e6"/><rect x="8" y="22" width="10" height="8" rx="1.5" fill="#8fc3e6"/><rect x="22" y="22" width="10" height="8" rx="1.5" fill="#8fc3e6"/>\n      <rect x="35" y="22" width="7" height="22" rx="1" fill="#d9ceb4" stroke="#bfb39a"/><circle cx="15" cy="49" r="6" fill="#2b2b2b"/><circle cx="15" cy="49" r="2.5" fill="#999"/><circle cx="48" cy="49" r="6" fill="#2b2b2b"/><circle cx="48" cy="49" r="2.5" fill="#999"/>',
      ),
    u = (e, t) =>
      c(
        `<path d="M${t ? 2 : 6} 26L32 ${t ? 10 : 14}l${t ? 30 : 26} 12v30H${t ? 2 : 6}z" fill="${e}" stroke="#55606e" stroke-width="1.5"/>\n      ${[0, 1, 2, 3, 4, 5, 6].map((e) => `<path d="M${(t ? 6 : 10) + e * (t ? 8 : 6.6)} 28v26" stroke="#55606e" stroke-width=".8" opacity=".5"/>`).join("")}\n      <rect x="22" y="36" width="20" height="20" fill="#3e4652"/>${[40, 44, 48, 52].map((e) => `<path d="M22 ${e}h20" stroke="#5b6573" stroke-width="1"/>`).join("")}\n      ${t ? '<rect x="48" y="4" width="6" height="16" fill="#7b8494"/><circle cx="51" cy="3" r="3" fill="#cfd5de" opacity=".7"/>' : ""}`,
      ),
    p = () =>
      c(
        '<rect x="4" y="22" width="56" height="34" fill="#4a5361"/><path d="M4 22h56v6H4z" fill="url(#h)"/><defs><pattern id="h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="#ffcc00"/><rect x="4" width="4" height="8" fill="#222"/></pattern></defs>\n      <rect x="10" y="34" width="10" height="8" fill="#9fe7ff" opacity=".8"/><rect x="44" y="34" width="10" height="8" fill="#9fe7ff" opacity=".8"/><rect x="25" y="38" width="14" height="18" fill="#2b313b"/>\n      <rect x="12" y="10" width="6" height="12" fill="#7b8494"/><rect x="46" y="12" width="6" height="10" fill="#7b8494"/><circle cx="15" cy="8" r="3" fill="#cfd5de" opacity=".6"/>',
      ),
    f = (e) =>
      c(
        `<rect x="14" y="6" width="36" height="52" rx="3" fill="#fff" stroke="#c9c2a8" stroke-width="1.5"/><rect x="14" y="6" width="36" height="12" rx="3" fill="${e}"/>\n      <path d="M32 26c-6 6-8 14-2 22 6-8 4-16 2-22z" fill="#4c9a3b"/><path d="M32 30c-10 2-14 8-12 14 6-2 10-6 12-14zM32 30c10 2 14 8 12 14-6-2-10-6-12-14z" fill="#62b64e"/><path d="M32 30v24" stroke="#356b29" stroke-width="1.5"/>`,
      ),
    g = (e, t) =>
      c(
        `<path d="M12 10h40l4 46H8z" fill="${e}" stroke="#00000033" stroke-width="1.5"/><path d="M12 10h40l-3 6H15z" fill="#00000022"/>\n      <rect x="16" y="22" width="32" height="18" rx="2" fill="#fff"/>${d(32, 35, t, 9, e, 28)}<path d="M26 46c2-4 4-6 6-6s4 2 6 6" stroke="#fff" stroke-width="2.5" fill="none"/>`,
      ),
    y = () =>
      c(
        `<defs><radialGradient id="g"><stop offset="0" stop-color="#e070ff" stop-opacity=".8"/><stop offset="1" stop-color="#e070ff" stop-opacity="0"/></radialGradient></defs>\n      <ellipse cx="32" cy="44" rx="28" ry="16" fill="url(#g)"/><path d="M32 4v12" stroke="#555" stroke-width="2"/><rect x="10" y="16" width="44" height="12" rx="3" fill="#2b313b"/>${[16, 24, 32, 40, 48].map((e) => `<circle cx="${e}" cy="28" r="2.5" fill="#f08cff"/>`).join("")}`,
      ),
    w = (e, t) =>
      c(
        `<path d="M12 12h40v40a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="${e}" stroke="#00000033" stroke-width="1.5"/><rect x="12" y="12" width="40" height="5" fill="#00000030"/>\n      <rect x="17" y="26" width="30" height="14" rx="2" fill="#ffffffdd"/>${d(32, 36, t, 8, "#333", 26)}`,
      ),
    m = (e, t) =>
      c(
        `<path d="M18 16h20l2-6h8v10l4 6v30H14V26z" fill="${e}" stroke="#00000033" stroke-width="1.5"/><rect x="38" y="4" width="10" height="7" rx="1" fill="#333"/>\n      <rect x="18" y="32" width="30" height="16" rx="2" fill="#fff"/>${d(33, 43, t, 8, "#333", 26)}`,
      ),
    k = (e) =>
      c(
        `<rect x="10" y="14" width="44" height="38" rx="3" fill="#fff" stroke="#c4cad3" stroke-width="1.5"/><rect x="10" y="14" width="44" height="10" rx="3" fill="#2f80d9"/>\n      <path d="M21 31h6v-6h4v6h6v4h-6v6h-4v-6h-6z" fill="#e23b3b"/>${d(43, 40, e, 7, "#2f80d9", 18)}<rect x="14" y="44" width="36" height="4" rx="2" fill="#dfe6ee"/>`,
      ),
    b = (e, t) =>
      c(
        `<path d="M12 18h40l-3 38H15z" fill="${e}" stroke="#00000033" stroke-width="1.5"/><rect x="10" y="12" width="44" height="8" rx="2" fill="#444"/>\n      <rect x="17" y="28" width="30" height="16" rx="2" fill="#fff"/>${d(32, 39, t, 8, "#333", 26)}<path d="M24 50h16" stroke="#fff" stroke-width="2" opacity=".6"/>`,
      ),
    $ = (e, t) =>
      c(
        `<rect x="12" y="10" width="40" height="46" rx="3" fill="#ffffffcc" stroke="#9aa3ad" stroke-width="1.5"/><rect x="12" y="10" width="40" height="5" fill="#cf3a3a"/>\n      <path d="M16 30c6-4 26-4 32 0v22H16z" fill="${e}"/>${d(32, 26, t, 7, "#555", 34)}`,
      ),
    v = (e, t) =>
      c(
        `<rect x="18" y="8" width="28" height="8" rx="2" fill="#7a5230"/><path d="M16 16h32v38a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z" fill="#ffffff55" stroke="#9aa3ad" stroke-width="1.5"/>\n      <path d="M18 30h28v24a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z" fill="${e}"/><rect x="20" y="20" width="24" height="9" rx="1.5" fill="#fff"/>${d(32, 27, t, 6.5, "#333", 21)}`,
      ),
    x = () =>
      c(
        `<rect x="8" y="16" width="48" height="36" rx="3" fill="#6b3fa0"/><rect x="8" y="16" width="48" height="8" fill="#55308a"/>\n      <path d="M24 44c0-8 4-12 8-12s8 4 8 12z" fill="#e8d7b0"/><path d="M18 34c4-10 24-10 28 0z" fill="#d94a3a"/>${[
          [31],
          [29],
          [31],
        ]
          .map(([e, t]) => `<circle cx="${e}" cy="${t}" r="2" fill="#fff"/>`)
          .join("")}`,
      ),
    S = () =>
      c(
        '<path d="M24 6h16v4h-3v14l13 26a4 4 0 0 1-4 6H18a4 4 0 0 1-4-6l13-26V10h-3z" fill="#e8f4fb" stroke="#8fb6cc" stroke-width="1.8"/>\n      <path d="M19 44h26l4 8a2 2 0 0 1-2 3H17a2 2 0 0 1-2-3z" fill="#5fc4e8" opacity=".8"/><rect x="44" y="20" width="10" height="34" rx="2" fill="#e8f4fb" stroke="#8fb6cc" stroke-width="1.5"/>',
      ),
    L = () =>
      c(
        `<rect x="12" y="40" width="40" height="16" rx="2" fill="#5b6573"/><rect x="18" y="10" width="28" height="30" rx="3" fill="#7b8494"/><rect x="28" y="30" width="8" height="10" fill="#444"/>\n      <path d="M46 16l12-8" stroke="#444" stroke-width="4" stroke-linecap="round"/><circle cx="58" cy="8" r="4" fill="#d33"/>${[22, 28, 34, 40].map((e) => `<circle cx="${e}" cy="48" r="2.5" fill="#f2b0d5"/>`).join("")}`,
      ),
    M = (e, t) =>
      c(
        `<path d="M12 8h36a4 4 0 0 1 4 4v42a2 2 0 0 1-2 2H14a4 4 0 0 1-4-4V10a2 2 0 0 1 2-2z" fill="${e}"/><path d="M10 52a4 4 0 0 1 4-4h38v8H14a4 4 0 0 1-4-4z" fill="#f4efe2"/>\n      <path d="M14 50h36M14 53h36" stroke="#d8cfb8" stroke-width="1"/><rect x="16" y="16" width="30" height="16" rx="1.5" fill="#ffffffdd"/>${d(31, 27, t, 7, "#333", 26)}<path d="M18 38h26M18 42h18" stroke="#ffffff99" stroke-width="2"/>`,
      ),
    T = () =>
      c(
        '<path d="M8 22h48l-8-12H16z" fill="#9aa3ad" stroke="#5e6670" stroke-width="1.5"/><rect x="8" y="22" width="48" height="6" fill="#7b8494"/><rect x="28" y="2" width="8" height="8" fill="#7b8494"/>\n      <rect x="10" y="28" width="44" height="26" fill="#d6dbe2" opacity=".5" stroke="#9aa3ad"/><rect x="6" y="54" width="52" height="5" fill="#5e6670"/>',
      ),
    C = [
      {
        k: "rv",
        n: FL_I18N.L("DRUGS_BEAT_UP_RV"),
        cost: 9e3,
        cap: 15,
        cooks: 3,
        raid: 1.3,
        q: 0,
        spr: h(),
        d: FL_I18N.L("DRUGS_A_RUSTY_OLD_RV_PARKED"),
      },
      {
        k: "warehouse",
        n: FL_I18N.L("DRUGS_SMALL_WAREHOUSE"),
        cost: 4e5,
        cap: 150,
        cooks: 5,
        raid: 1,
        q: 5,
        spr: u("#b8c2cc"),
        d: FL_I18N.L("DRUGS_A_RENTED_WAREHOUSE_ON_THE"),
      },
      {
        k: "industrial",
        n: FL_I18N.L("DRUGS_INDUSTRIAL_WAREHOUSE"),
        cost: 15e5,
        cap: 600,
        cooks: 7,
        raid: 0.8,
        q: 10,
        spr: u("#8fa0b3", !0),
        d: FL_I18N.L("DRUGS_A_BIG_INDUSTRIAL_SPACE_BEHIND"),
      },
      {
        k: "superlab",
        n: FL_I18N.L("DRUGS_UNDERGROUND_SUPERLAB"),
        cost: 6e6,
        cap: 2500,
        cooks: 10,
        raid: 0.55,
        q: 15,
        spr: p(),
        d: FL_I18N.L("DRUGS_A_HIDDEN_LAB_UNDER_AN"),
      },
    ],
    Y = () => C.findIndex((e) => e.k === a().lab),
    A = () => C[Y()],
    H = [
      {
        k: "weed",
        n: FL_I18N.L("22B_NIGHTLIFE_WEED"),
        unit: "pound",
        ico: "vice/weed.png",
        grow: !0,
        street: 1200,
        demand: 60,
        lab: 0,
        gear: "light",
        needs: ["seed", "fert"],
        d: FL_I18N.L("DRUGS_GROW_IT_UNDER_LIGHTS_BETTER"),
      },
      {
        k: "shrooms",
        n: FL_I18N.L("22B_NIGHTLIFE_MAGIC_MUSHROOMS"),
        unit: "pound",
        ico: "vice/shrooms.png",
        grow: !0,
        street: 2600,
        demand: 50,
        lab: 0,
        needs: ["spores", "substrate"],
        d: FL_I18N.L("DRUGS_GROW_THEM_IN_DARK_TUBS"),
      },
      {
        k: "pills",
        n: FL_I18N.L("22B_NIGHTLIFE_ECSTASY"),
        unit: FL_I18N.L("DRUGS_BAG_OF_100_PILLS"),
        units: FL_I18N.L("DRUGS_BAGS_OF_100_PILLS"),
        ico: "vice/pill.png",
        street: 1800,
        demand: 70,
        lab: 0,
        gear: "press",
        needs: ["velmora", "calcetrin"],
        d: FL_I18N.L("DRUGS_PRESS_COLORFUL_PILLS_FOR_THE"),
      },
      {
        k: "crystal",
        n: FL_I18N.L("DRUGS_CRYSTAL"),
        unit: "ounce",
        ico: "vice/meth.png",
        street: 1800,
        demand: 160,
        lab: 0,
        gear: "glass",
        needs: ["zephrol", "kreylon", "vaxite"],
        d: FL_I18N.L("DRUGS_THE_BLUE_STUFF_PURITY_IS"),
      },
      {
        k: "heroin",
        n: FL_I18N.L("22B_NIGHTLIFE_HEROIN"),
        unit: "ounce",
        ico: "vice/heroin.png",
        street: 2e3,
        demand: 300,
        lab: 1,
        needs: ["resin", "ardolin"],
        d: FL_I18N.L("DRUGS_NEEDS_A_REAL_WAREHOUSE_BIG"),
      },
      {
        k: "fent",
        n: FL_I18N.L("22B_NIGHTLIFE_FENTANYL"),
        unit: "ounce",
        ico: "vice/fentanyl.png",
        street: 3e3,
        demand: 500,
        lab: 2,
        gear: "hood",
        chemist: !0,
        needs: ["nexathyl", "torvane"],
        d: FL_I18N.L("DRUGS_INDUSTRIAL_LAB_AND_A_CHEMIST"),
      },
    ],
    B = (e) => H.find((t) => t.k === e),
    q = [
      {
        k: "seed",
        v: "static",
        n: FL_I18N.L("DRUGS_LEMON_STATIC_SEEDS"),
        type: FL_I18N.L("DRUGS_SEEDS"),
        shop: "garden",
        cost: 60,
        q: 0,
        spr: f("#e8d24a"),
        d: FL_I18N.L("DRUGS_RELIABLE_AND_CHEAP_NOTHING_SPECIAL"),
      },
      {
        k: "seed",
        v: "moonberry",
        n: FL_I18N.L("DRUGS_MOONBERRY_KUSH_SEEDS"),
        type: FL_I18N.L("DRUGS_SEEDS"),
        shop: "garden",
        cost: 130,
        q: 8,
        spr: f("#7d5ba6"),
        d: FL_I18N.L("DRUGS_A_FRUITY_STRAIN_CUSTOMERS_ASK"),
      },
      {
        k: "seed",
        v: "frost",
        n: FL_I18N.L("DRUGS_GORILLA_FROST_SEEDS"),
        type: FL_I18N.L("DRUGS_SEEDS"),
        shop: "dealer",
        cost: 260,
        q: 16,
        spr: f("#9fd8f0"),
        d: FL_I18N.L("DRUGS_TOP_SHELF_GENETICS_FROM_A"),
      },
      {
        k: "fert",
        v: "cheap",
        n: FL_I18N.L("DRUGS_GROQUICK_BASIC"),
        type: FL_I18N.L("DRUGS_FERTILIZER"),
        shop: "garden",
        cost: 30,
        q: -12,
        speed: 2,
        spr: g("#7a8a3a", FL_I18N.L("DRUGS_BASIC")),
        d: FL_I18N.L("DRUGS_CHEAP_GETS_THE_JOB_DONE"),
      },
      {
        k: "fert",
        v: "std",
        n: FL_I18N.L("DRUGS_VERDAGROW_PLUS"),
        type: FL_I18N.L("DRUGS_FERTILIZER"),
        shop: "garden",
        cost: 90,
        q: 0,
        speed: 3,
        spr: g("#2f8f4e", FL_I18N.L("DRUGS_PLUS")),
        d: FL_I18N.L("DRUGS_SOLID_ALL_ROUND_FERTILIZER_3"),
      },
      {
        k: "fert",
        v: "prem",
        n: FL_I18N.L("DRUGS_GOLDEN_BLOOM_PRO"),
        type: FL_I18N.L("DRUGS_FERTILIZER"),
        shop: "garden",
        cost: 220,
        q: 12,
        speed: 4,
        spr: g("#d4a72c", "PRO"),
        d: FL_I18N.L("DRUGS_THE_GOOD_STUFF_BIGGER_BETTER"),
      },
      {
        k: "substrate",
        n: FL_I18N.L("DRUGS_MUSHROOM_SUBSTRATE"),
        type: FL_I18N.L("DRUGS_GROW_MEDIUM"),
        shop: "garden",
        cost: 60,
        q: 0,
        spr: w("#8a6440", FL_I18N.L("DRUGS_SUBSTRATE")),
        d: FL_I18N.L("DRUGS_BAGS_OF_GROWING_MEDIUM_SOLD"),
      },
      {
        k: "spores",
        n: FL_I18N.L("DRUGS_MYSTIC_SPORE_KIT"),
        type: FL_I18N.L("DRUGS_SPORES"),
        shop: "dealer",
        cost: 150,
        q: 0,
        spr: x(),
        d: FL_I18N.L("DRUGS_SPORE_KITS_SOLD_FOR_MICROSCOPY"),
      },
      {
        k: "calcetrin",
        n: FL_I18N.L("DRUGS_CALCETRIN_BINDER"),
        type: FL_I18N.L("DRUGS_BINDER"),
        shop: "pharmacy",
        cost: 40,
        q: 0,
        spr: k(FL_I18N.L("DRUGS_CALC")),
        d: FL_I18N.L("DRUGS_A_HARMLESS_PHARMACY_FILLER_THAT"),
      },
      {
        k: "zephrol",
        n: FL_I18N.L("DRUGS_ZEPHROL_TABLETS"),
        type: FL_I18N.L("DRUGS_COLD_MEDICINE"),
        shop: "pharmacy",
        cost: 120,
        q: 0,
        limit: 60,
        spr: k(FL_I18N.L("DRUGS_ZEPH")),
        d: FL_I18N.L("DRUGS_COLD_MEDICINE_THE_PHARMACIST_ONLY"),
      },
      {
        k: "kreylon",
        n: FL_I18N.L("DRUGS_KREYLON_SOLVENT"),
        type: FL_I18N.L("DRUGS_SOLVENT"),
        shop: "hardware",
        cost: 40,
        q: 0,
        spr: m("#e8e8e8", FL_I18N.L("DRUGS_KREYLON")),
        d: FL_I18N.L("DRUGS_A_PAINT_SOLVENT_SOLD_BY"),
      },
      {
        k: "vaxite",
        n: FL_I18N.L("DRUGS_VAXITE_SALTS"),
        type: FL_I18N.L("DRUGS_CHEMICAL"),
        shop: "chem",
        cost: 90,
        q: 0,
        spr: b("#3a7bd5", FL_I18N.L("DRUGS_VAXITE")),
        d: FL_I18N.L("DRUGS_INDUSTRIAL_SALTS_BUYING_THEM_GETS"),
      },
      {
        k: "ardolin",
        n: FL_I18N.L("DRUGS_ARDOLIN_REAGENT"),
        type: FL_I18N.L("DRUGS_CHEMICAL"),
        shop: "chem",
        cost: 150,
        q: 0,
        spr: m("#c94a2c", FL_I18N.L("DRUGS_ARDOLIN")),
        d: FL_I18N.L("DRUGS_A_RESTRICTED_REAGENT_EVERY_ORDER"),
      },
      {
        k: "torvane",
        n: FL_I18N.L("DRUGS_TORVANE_CATALYST"),
        type: FL_I18N.L("DRUGS_CHEMICAL"),
        shop: "chem",
        cost: 200,
        q: 0,
        spr: b("#555", FL_I18N.L("DRUGS_TORVANE")),
        d: FL_I18N.L("DRUGS_SCARY_STUFF_IN_A_SCARY"),
      },
      {
        k: "velmora",
        n: FL_I18N.L("DRUGS_VELMORA_POWDER"),
        type: FL_I18N.L("DRUGS_POWDER"),
        shop: "dealer",
        cost: 300,
        q: 0,
        spr: $("#f2c6e0", FL_I18N.L("DRUGS_VELMORA")),
        d: FL_I18N.L("DRUGS_THE_BASE_FOR_PARTY_PILLS"),
      },
      {
        k: "resin",
        n: FL_I18N.L("DRUGS_POPPY_RESIN"),
        type: FL_I18N.L("DRUGS_RAW_MATERIAL"),
        shop: "dealer",
        cost: 350,
        q: 0,
        spr: v("#5a3a1e", FL_I18N.L("DRUGS_RESIN")),
        d: FL_I18N.L("DRUGS_SMUGGLED_IN_FROM_OVERSEAS_A"),
      },
      {
        k: "nexathyl",
        n: FL_I18N.L("DRUGS_NEXATHYL_BASE"),
        type: FL_I18N.L("DRUGS_PRECURSOR"),
        shop: "dark",
        cost: 400,
        q: 0,
        spr: $("#e8f0ff", FL_I18N.L("DRUGS_NEXATHYL")),
        d: FL_I18N.L("DRUGS_SHIPPED_FROM_OVERSEAS_IN_PACKAGES"),
      },
    ],
    P = [
      {
        k: "light",
        n: FL_I18N.L("DRUGS_LED_GROW_LIGHTS"),
        type: FL_I18N.L("DRUGS_EQUIPMENT"),
        shop: "garden",
        cost: 3e3,
        q: 6,
        spr: y(),
        d: FL_I18N.L("DRUGS_NEEDED_TO_GROW_WEED_INDOORS"),
      },
      {
        k: "glass",
        n: FL_I18N.L("DRUGS_LAB_GLASSWARE_SET"),
        type: FL_I18N.L("DRUGS_EQUIPMENT"),
        shop: "hardware",
        cost: 4e3,
        q: 6,
        spr: S(),
        d: FL_I18N.L("DRUGS_NEEDED_TO_COOK_CRYSTAL_SOLD"),
      },
      {
        k: "press",
        n: FL_I18N.L("DRUGS_PILL_PRESS"),
        type: FL_I18N.L("DRUGS_EQUIPMENT"),
        shop: "dark",
        cost: 12e3,
        q: 6,
        spr: L(),
        d: FL_I18N.L("DRUGS_NEEDED_TO_MAKE_ECSTASY_STAMPS"),
      },
      {
        k: "hood",
        n: FL_I18N.L("DRUGS_VENTILATED_FUME_HOOD"),
        type: FL_I18N.L("DRUGS_EQUIPMENT"),
        shop: "chem",
        cost: 15e4,
        q: 8,
        spr: T(),
        d: FL_I18N.L("DRUGS_NEEDED_TO_MAKE_FENTANYL_WITHOUT"),
      },
    ],
    I = [
      { k: "garden", n: (e) => FL_I18N.L("DRUGS_GARDEN_CENTER", { E: e }), ico: e("1f6d2"), s: FL_I18N.L("DRUGS_SEEDS_FERTILIZER_GROW_LIGHTS") },
      { k: "pharmacy", n: (e) => FL_I18N.L("COUNTERFEIT_PHARMACY", { E: e }), ico: e("1f48a"), s: FL_I18N.L("DRUGS_COLD_MEDICINE_AND_FILLERS") },
      { k: "hardware", n: (e) => FL_I18N.L("DRUGS_HARDWARE", { E: e }), ico: e("1f3ea"), s: FL_I18N.L("DRUGS_SOLVENTS_AND_GLASSWARE") },
      {
        k: "chem",
        n: (e) => FL_I18N.L("DRUGS_CHEMICAL_SUPPLY_CO", { E: e }),
        ico: e("1f9ea"),
        s: FL_I18N.L("DRUGS_INDUSTRIAL_CHEMICALS_EVERY_ORDER_GETS"),
        heat: 2,
      },
      {
        k: "dealer",
        n: () => FL_I18N.L("DRUGS_STREET_DEALERS"),
        ico: e("1f575-fe0f"),
        s: FL_I18N.L("DRUGS_SPORES_POWDERS_AND_RARE_SEEDS"),
      },
      {
        k: "dark",
        n: () => FL_I18N.L("DRUGS_THE_DARK_WEB"),
        ico: e("1f4bb"),
        s: FL_I18N.L("DRUGS_PILL_PRESSES_AND_PRECURSORS_PACKAGES"),
      },
    ],
    E = [
      ["weed", FL_I18N.L("DRUGS_GREEN_THUMB_UNDERGROUND"), 30, 250, "#3f8f3a"],
      ["weed", FL_I18N.L("DRUGS_THE_CLOSET_GROWER_S_BIBLE"), 35, 400, "#2c6e2a"],
      ["weed", FL_I18N.L("DRUGS_LIGHTS_BUDS_ACTION"), 25, 300, "#7bb33a"],
      ["weed", FL_I18N.L("DRUGS_ADVANCED_INDOOR_CULTIVATION"), 30, 600, "#1f5e3a"],
      ["shrooms", FL_I18N.L("DRUGS_FUNGUS_AMONG_US"), 40, 300, "#8a5a2b"],
      ["shrooms", FL_I18N.L("DRUGS_THE_SPORE_PRINT_DIARIES"), 35, 350, "#6b3fa0"],
      ["shrooms", FL_I18N.L("DRUGS_MYCOLOGY_AFTER_DARK"), 35, 500, "#3a2a50"],
      ["pills", FL_I18N.L("DRUGS_PARTY_CHEMISTRY_101"), 35, 400, "#e05aa0"],
      ["pills", FL_I18N.L("DRUGS_PRESSED_FOR_SUCCESS"), 35, 500, "#8a3fd0"],
      ["pills", FL_I18N.L("DRUGS_THE_RAVE_PHARMACIST"), 40, 700, "#3fa0d0"],
      ["crystal", FL_I18N.L("DRUGS_BLUE_SKY_THINKING"), 30, 500, "#3a8fd5"],
      ["crystal", FL_I18N.L("DRUGS_THE_COOK_S_NOTEBOOK"), 35, 600, "#444"],
      ["crystal", FL_I18N.L("DRUGS_DESERT_CHEMISTRY"), 25, 400, "#c9893a"],
      ["crystal", FL_I18N.L("DRUGS_PURITY_ABOVE_ALL"), 30, 900, "#1f3f7a"],
      ["heroin", FL_I18N.L("DRUGS_THE_GOLDEN_TRIANGLE_PAPERS"), 35, 700, "#a8862c"],
      ["heroin", FL_I18N.L("DRUGS_POPPY_FIELDS_FOREVER"), 35, 800, "#b3261e"],
      ["heroin", FL_I18N.L("DRUGS_BRICK_BY_BRICK"), 35, 900, "#5a3a1e"],
      ["fent", FL_I18N.L("DRUGS_LETHAL_DOSES"), 30, 900, "#222"],
      ["fent", FL_I18N.L("DRUGS_THE_CLEAN_ROOM"), 35, 950, "#cfd5de"],
      ["fent", FL_I18N.L("DRUGS_THE_CHEMIST_S_LAST_RESORT"), 40, 999, "#5e6670"],
    ].map(([e, t, o, a, s], r) => ({
      id: `b${r}`,
      p: e,
      n: t,
      pts: o,
      cost: a,
      spr: M(
        s,
        t
          .split(" ")
          .filter((e) => e.length > 3)[0]
          .toUpperCase()
          .slice(0, 9),
      ),
    })),
    j = (e) => Math.min(100, a().know[e] || 0),
    R = (e) => (W("chemist") ? Math.max(j(e), 60) : j(e)),
    D = (e) => R(e) >= 50,
    O = "crime/cook.png",
    N = [
      {
        k: "cook",
        n: FL_I18N.L("DRUGS_COOK"),
        ico: "jobev/lab-coat.png",
        pay: 4e4,
        d: FL_I18N.L("DRUGS_ONE_MORE_BATCH_A_YEAR"),
      },
      {
        k: "grower",
        n: FL_I18N.L("DRUGS_GROWER"),
        ico: e("1f9d1-200d-1f33e"),
        pay: 25e3,
        d: FL_I18N.L("DRUGS_ONE_MORE_HARVEST_A_YEAR"),
      },
      {
        k: "chemist",
        n: FL_I18N.L("AVATAR_AND_CHEMIST"),
        ico: e("2696-fe0f"),
        pay: 12e4,
        d: FL_I18N.L("DRUGS_A_REAL_CHEMIST_BIG_QUALITY"),
      },
      {
        k: "dealer",
        n: FL_I18N.L("COUNTERFEIT_STREET_DEALER"),
        ico: e("1f575-fe0f"),
        pay: 2e4,
        d: FL_I18N.L("DRUGS_SELLS_YOUR_PRODUCT_FOR_YOU"),
      },
      {
        k: "lookout",
        n: FL_I18N.L("DRUGS_LOOKOUT"),
        ico: "mafia/spy.png",
        pay: 15e3,
        d: FL_I18N.L("DRUGS_WATCHES_FOR_COPS_EACH_ONE"),
      },
      {
        k: "guard",
        n: FL_I18N.L("DRUGS_CARTEL_GUARD"),
        ico: "mafia/gun.png",
        pay: 6e4,
        d: FL_I18N.L("DRUGS_ARMED_CARTEL_MUSCLE_FIGHTS_OFF"),
      },
    ],
    G = { chemist: 2, guard: 8, dealer: 12 };
  function F(e) {
    const { spr: t, html: o, ...a } = e;
    jCard(a);
    const s = ev.querySelector(".jcw");
    if (
      (t &&
        s
          .querySelector("h4")
          .insertAdjacentHTML("afterend", `<div class="cf-spr"><img src="${t}" alt=""></div>`),
      o)
    ) {
      const e = s.querySelector("[data-c]");
      e ? e.insertAdjacentHTML("beforebegin", o) : s.insertAdjacentHTML("beforeend", o);
    }
  }
  const z = (e) => a().gear.includes(e),
    W = (e) => a().workers[e] || 0,
    K = (e) => {
      const t = a();
      t.heat = clamp(t.heat + e);
    },
    U = (e) =>
      e >= 90
        ? FL_I18N.L("MUSICIAN_LEGENDARY")
        : e >= 75
          ? FL_I18N.L("ACCOUNT_MARKET_PREMIUM")
          : e >= 55
            ? FL_I18N.L("WEB_AND_GOOD")
            : e >= 35
              ? FL_I18N.L("MINING_AND_DECENT")
              : e >= 18
                ? FL_I18N.L("WEB_AND_WEAK")
                : FL_I18N.L("DRUGS_GARBAGE"),
    V = (e) => (e >= 55 ? "#2fa03b" : e >= 30 ? "#f5841f" : "#b3261e"),
    _ = (e, t) =>
      `${t.toLocaleString()} ${1 === t ? e.unit : e.units || e.unit + "s"} of ${e.n.toLowerCase()}`;
  function Q() {
    const e = a();
    if (e.shops) return e.shops;
    const t = [...LAST].sort(() => Math.random() - 0.5);
    return (e.shops = Object.fromEntries(I.map((e, o) => [e.k, e.n(t[o])])));
  }
  const J = [
    FL_I18N.L("DRUGS_HEISENBERG"),
    FL_I18N.L("DRUGS_THE_CHEMIST"),
    FL_I18N.L("DRUGS_BLUE_SKY"),
    FL_I18N.L("DRUGS_THE_COOK"),
    FL_I18N.L("JOBS_PROFESSOR"),
    FL_I18N.L("DRUGS_GREEN_THUMB"),
    FL_I18N.L("DRUGS_THE_PHARMACIST"),
    FL_I18N.L("MARKET_HORSES_DOC"),
    FL_I18N.L("PARENT_EVENTS_SNOWMAN"),
    FL_I18N.L("DRUGS_THE_GARDENER"),
    FL_I18N.L("DRUGS_MR_WHITE"),
    FL_I18N.L("DRUGS_CAP_N_COOK"),
  ];
  function Z() {
    const s = a(),
      r = A(),
      i = a().lowYear === state.age,
      n = H.reduce((e, t) => e + ((s.stash[t.k] || {}).n || 0), 0);
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUGS_DRUGS")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => openCrime());
    const l = (e, t, o, a, s) =>
        `<div class="row${s ? " dis" : ""}" data-dg="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${o}</b><span>${a}</span></div>${s ? "" : DOTS}</div>`,
      c = r ? Math.max(0, r.cooks + W("cook") - s.year.cooks) : 0,
      d = N.reduce((e, t) => e + W(t.k), 0);
    (sList.innerHTML =
      `<div class="row" data-dg="you"><img src="${e("1f451")}"><div class="t"><b>${FL_I18N.L("COUNTERFEIT_YOU", { ALIAS: s.alias })}</b><div class="cf-meta"><span>${FL_I18N.L("COUNTERFEIT_SKILL", { SKILL: s.skill })}</span><em>${FL_I18N.L("COUNTERFEIT_HEAT", { HEAT: s.heat })}</em></div><span class="dg-line">${FL_I18N.L("DRUGS_THIS_YEAR_2")} <strong class="dg-money">${o(s.year.profit)}</strong> ${FL_I18N.L("DRUGS_FROM_SALES")}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("DRUGS_OPERATION")}</div>` +
      l(
        "labs",
        r ? r.spr : h(),
        r ? r.n : FL_I18N.L("DRUGS_BUY_AN_RV"),
        r
          ? FL_I18N.L("DRUGS_BATCHES_UP_TO_COOKS_A", { TO_LOCALE_STRING: r.cap.toLocaleString(), VALUE: r.cooks + W("cook") })
          : FL_I18N.L("DRUGS_YOU_NEED_SOMEWHERE_TO_WORK"),
      ) +
      l(
        "make",
        O,
        FL_I18N.L("DRUGS_GROW_COOK"),
        r
          ? i
            ? FL_I18N.L("COUNTERFEIT_YOU_RE_LAYING_LOW_THIS")
            : FL_I18N.L("DRUGS_COOK_LEFT_THIS_YEAR", { C: c, VALUE: 1 === c ? "" : "s" })
          : FL_I18N.L("DRUGS_YOU_NEED_A_LAB_FIRST"),
        !r || i,
      ) +
      l(
        "study",
        M("#3a8fd5", FL_I18N.L("DRUGS_STUDY")),
        FL_I18N.L("DRUGS_STUDY_2"),
        s.year.reads < 3
          ? FL_I18N.L("DRUGS_READ_YOUR_BOOKS_LEFT_THIS", { VALUE: 3 - s.year.reads })
          : FL_I18N.L("DRUGS_DONE_READING_FOR_THIS_YEAR"),
      ) +
      l("shops", e("1f6d2"), FL_I18N.L("DRUGS_BUY_SUPPLIES"), FL_I18N.L("DRUGS_STORES_DEALERS_AND_THE_DARK")) +
      l(
        "sell",
        "mafia/money-bag.png",
        FL_I18N.L("DRUGS_SELL_PRODUCT"),
        n ? FL_I18N.L("DRUGS_UNITS_READY_TO_SELL", { TO_LOCALE_STRING: n.toLocaleString() }) : FL_I18N.L("ERA_ACTIVITIES_NOTHING_TO_SELL_YET"),
        !n,
      ) +
      l("stash", "jobev/vault.png", FL_I18N.L("COUNTERFEIT_YOUR_STASH_2"), FL_I18N.L("DRUGS_PRODUCT_SUPPLIES_AND_EQUIPMENT")) +
      l(
        "crew",
        e("1f477"),
        FL_I18N.L("MINING_AND_WORKERS"),
        d ? FL_I18N.L("DRUGS_ON_THE_PAYROLL", { D: d }) : FL_I18N.L("DRUGS_HIRE_COOKS_GROWERS_DEALERS_AND"),
      ) +
      `<div class="sec">${FL_I18N.L("WEB_AND_OTHER")}</div>` +
      l("friend", t, FL_I18N.L("DRUGS_SELL_TO_SOMEONE_YOU_KNOW"), FL_I18N.L("DRUGS_A_QUICK_DEAL_WITH_A")) +
      l(
        "low",
        e("1f576-fe0f"),
        FL_I18N.L("DRUGS_LAY_LOW"),
        i ? FL_I18N.L("COUNTERFEIT_YOU_RE_LAYING_LOW_THIS") : FL_I18N.L("COUNTERFEIT_STOP_FOR_A_YEAR_TO"),
        i,
      ) +
      l("burn", e("1f525"), FL_I18N.L("DRUGS_DESTROY_EVERYTHING"), FL_I18N.L("DRUGS_BURN_YOUR_STASH_BEFORE_THE"), !n) +
      l("quit", "jobev/flag-white.png", FL_I18N.L("DRUGS_GIVE_UP"), FL_I18N.L("DRUGS_GET_OUT_OF_THE_BUSINESS")) +
      l("rename", "jobev/disguise-mask.png", FL_I18N.L("COUNTERFEIT_RENAME"), FL_I18N.L("COUNTERFEIT_CHOOSE_YOUR_ALIAS"))),
      (sList.scrollTop = 0);
    const u = {
      you: te,
      labs: oe,
      make: we,
      study: ne,
      shops: ae,
      sell: Ae,
      stash: ze,
      crew: Xe,
      friend: () => drugsCard(),
      low: st,
      burn: rt,
      quit: it,
      rename: nt,
    };
    sList.querySelectorAll("[data-dg]").forEach(
      (e) =>
        (e.onclick = () => {
          e.classList.contains("dis") || (play("choice"), u[e.dataset.dg]());
        }),
    ),
      screen.classList.add("open");
  }
  const X = () => Z(),
    ee = (e, o, a = t, s = X) => jCard({ tag: FL_I18N.L("DRUG_USE_DRUGS"), iconSrc: a, title: e, lead: o, ok: s });
  function te() {
    const t = a();
    jCard({
      tag: FL_I18N.L("DRUG_USE_DRUGS"),
      iconSrc: e("1f451"),
      title: `"${t.alias}"`,
      close: X,
      rows: [
        [FL_I18N.L("DRUGS_LAB"), A() ? A().n : FL_I18N.L("JOBS_NONE")],
        [FL_I18N.L("DRUGS_BATCHES_MADE"), t.batches],
        [FL_I18N.L("DRUGS_PRODUCT_MADE"), t.made.toLocaleString() + " units"],
        [FL_I18N.L("SMUGGLING_PROFIT_THIS_YEAR"), o(t.year.profit)],
        [FL_I18N.L("CARTEL_EARNED_ALL_TIME"), o(t.earned)],
      ],
      bars: [
        [FL_I18N.L("SPIRITS_AND_SKILL"), t.skill],
        [FL_I18N.L("ARTTHEFT_HEAT"), t.heat, "#b3261e"],
      ],
    });
  }
  function oe() {
    a();
    const t = Y();
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUGS_LABS")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = X),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("DRUGS_WHERE_YOU_WORK")}</div>` +
        C.map(
          (e, a) =>
            `<div class="row cf-item" data-lb="${a}"><img src="${e.spr}"><div class="t"><b>${e.n}</b><span class="sal">${a === t || a < t ? "" : o(e.cost)}</span><span>${
              a === t
                ? `<strong class="cf-own">${FL_I18N.L("DRUGS_YOUR_LAB")}</strong>`
                : a < t
                  ? FL_I18N.L("DRUGS_YOU_VE_OUTGROWN_THIS")
                  : FL_I18N.L("DRUGS_BATCHES_UP_TO_COOKS_A_2", { TO_LOCALE_STRING: e.cap.toLocaleString(), COOKS: e.cooks, JOIN: H.filter((e) => e.lab === a)
                        .map((e) => e.n.toLowerCase())
                        .join(", ") || FL_I18N.L("DRUGS_MORE_OF_EVERYTHING") })
            }</span></div>${DOTS}</div>`,
        ).join("")),
      sList.querySelectorAll("[data-lb]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"),
              (function (t) {
                const r = a(),
                  n = C[t],
                  l = Y(),
                  c = t === l;
                F({
                  tag: FL_I18N.L("HOUSING_CARS_LABS"),
                  iconSrc: n.spr,
                  title: n.n,
                  close: oe,
                  lead: n.d + (c ? `<br><br><strong class="cf-own">${FL_I18N.L("DRUGS_THIS_IS_YOUR_LAB")}</strong>` : ""),
                  spr: n.spr,
                  rows: [
                    [FL_I18N.L("HOUSING_CARS_PRICE"), o(n.cost)],
                    [FL_I18N.L("DRUGS_BIGGEST_BATCH"), FL_I18N.L("DRUGS_UNITS", { TO_LOCALE_STRING: n.cap.toLocaleString() })],
                    [FL_I18N.L("DRUGS_COOKS_A_YEAR"), n.cooks],
                    [
                      FL_I18N.L("DRUGS_MAKES"),
                      H.filter((e) => e.lab <= t)
                        .map((e) => e.n)
                        .join(", "),
                    ],
                    [
                      FL_I18N.L("DRUGS_RAID_RISK"),
                      n.raid > 1 ? FL_I18N.L("MY_JOB_HIGH") : n.raid >= 1 ? FL_I18N.L("FERTILITY_AND_MEDIUM") : n.raid >= 0.7 ? FL_I18N.L("DRUGS_LOWER") : FL_I18N.L("MY_JOB_LOW"),
                    ],
                  ],
                  choices:
                    c || t < l
                      ? []
                      : [
                          [
                            FL_I18N.L("SMUGGLING_BUY_IT", { O: o(n.cost) }),
                            () => {
                              if (state.money < n.cost)
                                return ee(
                                  FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
                                  FL_I18N.L("DRUGS_THE_COSTS_YOU_HAVE", { TO_LOWER_CASE: n.n.toLowerCase(), O: o(n.cost), O_2: o(state.money) }),
                                  e("1f4b8"),
                                  oe,
                                );
                              s(n.cost),
                                (r.lab = n.k),
                                i(t ? "door-open.mp3" : "car-ignition.mp3", 0.7, 1, 0, 2),
                                i("a16_sndLuxuryPurchaseAsset.wav", 0.6, 1, 400),
                                say(
                                  FL_I18N.L("DRUGS_I_BOUGHT_FOR_MY_DRUG", { VALUE: t ? "a" : FL_I18N.L("DRUGS_A_BEAT_UP_RV_TO"), TO_LOWER_CASE: t ? n.n.toLowerCase() : FL_I18N.L("DRUGS_CERTAIN_CHEMISTRY_TEACHER") }),
                                ),
                                ee(
                                  FL_I18N.L("DRUGS_NEW_LAB"),
                                  `${n.d}<br><br>${FL_I18N.L("DRUGS_YOU_CAN_NOW_MAKE", { JOIN: H.filter((e) => e.lab <= t)
                                    .map((e) => e.n.toLowerCase())
                                    .join(", ") })}`,
                                  n.spr,
                                  oe,
                                );
                            },
                          ],
                        ],
                });
              })(+t.dataset.lb);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function ae() {
    const e = Q();
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUGS_BUY_SUPPLIES_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = X),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("DRUGS_NORMAL_STORES")}</div>` +
        I.slice(0, 3)
          .map((t) => se(t, e[t.k]))
          .join("") +
        `<div class="sec">${FL_I18N.L("DRUGS_SKETCHY")}</div>` +
        I.slice(3)
          .map((t) => se(t, e[t.k]))
          .join("")),
      sList.querySelectorAll("[data-shop]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), ie(e.dataset.shop);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const se = (e, t) =>
      `<div class="row" data-shop="${e.k}"><img src="${e.ico}"><div class="t"><b>${t}</b><span>${e.s}</span></div>${CHEV}</div>`,
    re = (e) => (e.v ? `${e.k}:${e.v}` : e.k);
  function ie(t) {
    const r = a(),
      n = Q()[t];
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = n.toUpperCase()),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = ae);
    const l = P.filter((e) => e.shop === t),
      c = q.filter((e) => e.shop === t),
      d = [...l, ...c],
      h =
        "dark" === t
          ? `<div class="sec">${FL_I18N.L("DRUGS_BOOKS")}</div>` +
            E.map(
              (e) =>
                `<div class="row cf-item" data-bk="${e.id}"><img src="${e.spr}"><div class="t"><b>${e.n}</b><span class="sal">${r.books.includes(e.id) ? "" : o(e.cost)}</span><span>${B(e.p).n} · ${r.read.includes(e.id) ? `<strong class="cf-own">${FL_I18N.L("DRUGS_READ")}</strong>` : r.books.includes(e.id) ? `<strong class="cf-own">${FL_I18N.L("COUNTERFEIT_YOU_OWN_THIS")}</strong>` : `+${e.pts}% knowledge`}</span></div>${DOTS}</div>`,
            ).join("")
          : "";
    (sList.innerHTML =
      h +
      (l.length
        ? `<div class="sec">${FL_I18N.L("DRUGS_EQUIPMENT")}</div>` +
          l
            .map(
              (e) =>
                `<div class="row cf-item" data-it="${d.indexOf(e)}"><img src="${e.spr}"><div class="t"><b>${e.n} <em>(${e.type})</em></b><span class="sal">${z(e.k) ? "" : o(e.cost)}</span><span>${z(e.k) ? `<strong class="cf-own">${FL_I18N.L("COUNTERFEIT_YOU_OWN_THIS")}</strong>` : e.d}</span></div>${DOTS}</div>`,
            )
            .join("")
        : "") +
      (c.length
        ? `<div class="sec">${FL_I18N.L("MINING_AND_SUPPLIES")}</div>` +
          c
            .map(
              (e) =>
                `<div class="row cf-item" data-it="${d.indexOf(e)}"><img src="${e.spr}"><div class="t"><b>${e.n} <em>(${e.type})</em></b><span class="sal">${FL_I18N.L("DRUGS_PER_UNIT_OF_PRODUCT", { O: o(e.cost) })}</span><span>${FL_I18N.L("DRUGS_YOU_HAVE_ENOUGH_FOR", { TO_LOCALE_STRING: (r.supply[re(e)] || 0).toLocaleString(), VALUE: e.q ? ` · quality ${e.q > 0 ? "+" : ""}${e.q}` : "", VALUE_2: e.speed ? FL_I18N.L("DRUGS_HARVESTS_A_YEAR_2", { SPEED: e.speed }) : "" })}</span></div>${DOTS}</div>`,
            )
            .join("")
        : "")),
      sList.querySelectorAll("[data-it]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"),
              (function (e, t) {
                const s = a(),
                  r = P.includes(e),
                  i = Q()[t],
                  n = re(e),
                  l = [[FL_I18N.L("HOUSING_CARS_PRICE"), r ? o(e.cost) : FL_I18N.L("DRUGS_PER_UNIT_OF_PRODUCT", { O: o(e.cost) })]];
                r || l.push([FL_I18N.L("COUNTERFEIT_YOU_HAVE"), FL_I18N.L("DRUGS_ENOUGH_FOR_UNITS", { TO_LOCALE_STRING: (s.supply[n] || 0).toLocaleString() })]);
                e.q && l.push([FL_I18N.L("HOUSING_CARS_QUALITY"), `${e.q > 0 ? "+" : ""}${e.q}`]);
                e.speed && l.push([FL_I18N.L("DRUGS_HARVESTS_A_YEAR"), e.speed]);
                e.limit && l.push([FL_I18N.L("DRUGS_BOUGHT_THIS_YEAR"), `${s.pharmacy || 0} of ${e.limit}`]);
                const c = [10, 50, 250, 1e3],
                  d = r
                    ? z(e.k)
                      ? []
                      : [[FL_I18N.L("SMUGGLING_BUY_IT", { O: o(e.cost) }), () => ce(e, 1, t)]]
                    : c.map((a) => [
                        FL_I18N.L("DRUGS_BUY_ENOUGH_FOR", { TO_LOCALE_STRING: a.toLocaleString(), O: o(a * e.cost) }),
                        () => ce(e, a, t),
                      ]);
                F({
                  tag: i,
                  iconSrc: e.spr,
                  title: e.n,
                  close: () => ie(t),
                  lead: e.d,
                  rows: l,
                  choices: d,
                  spr: e.spr,
                });
              })(d[+e.dataset.it], t);
          }),
      ),
      sList.querySelectorAll("[data-bk]").forEach(
        (r) =>
          (r.onclick = () => {
            play("choice"),
              (function (t, r) {
                const n = a(),
                  l = n.books.includes(t.id),
                  c = n.read.includes(t.id),
                  d = B(t.p),
                  h = l
                    ? c
                      ? []
                      : [[FL_I18N.L("MILEV_GENERAL_READ_IT_NOW"), () => le(t, r)]]
                    : [
                        [
                          FL_I18N.L("SMUGGLING_BUY_IT", { O: o(t.cost) }),
                          () => {
                            if (state.money < t.cost)
                              return ee(
                                FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
                                FL_I18N.L("DRUGS_THE_BOOK_COSTS_YOU_HAVE", { O: o(t.cost), O_2: o(state.money) }),
                                e("1f4b8"),
                                r,
                              );
                            s(t.cost),
                              n.books.push(t.id),
                              i("coins-change.mp3", 0.6),
                              say(FL_I18N.L("DRUGS_I_BOUGHT_ON_THE_DARK", { N: t.n })),
                              ee(
                                FL_I18N.L("MARKET_HORSES_BOUGHT"),
                                FL_I18N.L("DRUGS_SHOWS_UP_IN_A_PLAIN", { N: t.n }),
                                t.spr,
                                r,
                              );
                          },
                        ],
                      ];
                F({
                  tag: FL_I18N.L("ARTTHEFT_DARK_WEB"),
                  iconSrc: t.spr,
                  title: t.n,
                  close: r,
                  spr: t.spr,
                  lead: FL_I18N.L("DRUGS_A_GUIDE_TO_MAKING", { TO_LOWER_CASE: d.n.toLowerCase(), VALUE: c ? '<br><br><strong class="cf-own">You\'ve read this one cover to cover.</strong>' : "" }),
                  rows: [
                    [FL_I18N.L("DRUGS_TEACHES"), d.n],
                    [FL_I18N.L("DRUGS_KNOWLEDGE"), `+${t.pts}%`],
                    [FL_I18N.L("HOUSING_CARS_PRICE"), o(t.cost)],
                    [FL_I18N.L("DRUGS_YOUR_KNOWLEDGE", { TO_LOWER_CASE: d.n.toLowerCase() }), `${j(t.p)}%`],
                  ],
                  choices: h,
                });
              })(
                E.find((e) => e.id === r.dataset.bk),
                () => ie(t),
              );
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function ne() {
    const t = a();
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUGS_STUDY")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = X);
    const o = 3 - t.year.reads,
      s = E.filter((e) => t.books.includes(e.id));
    (sList.innerHTML =
      `<div class="rt-step">${o > 0 ? FL_I18N.L("DRUGS_YOU_CAN_READ_MORE_BOOK", { O: o, VALUE: 1 === o ? "" : "s" }) : FL_I18N.L("DRUGS_YOU_RE_DONE_READING_FOR")}</div><div class="sec">${FL_I18N.L("DRUGS_WHAT_YOU_KNOW")}</div>` +
      H.map(
        (e) =>
          `<div class="row cf-item dis dg-k"><img src="${e.ico}"><div class="t"><b>${e.n} <em>(${j(e.k)}%)</em></b>${((
            e,
          ) => {
            const t = j(e);
            return `<div class="rel">${FL_I18N.L("DRUGS_KNOWLEDGE")} <i><u style="width:${Math.max(t, 2)}%;background:${t >= 100 ? "#2fa03b" : t >= 50 ? "#f5841f" : "#b3261e"}"></u></i></div>`;
          })(
            e.k,
          )}<span>${j(e.k) >= 100 ? FL_I18N.L("DRUGS_YOU_KNOW_IT_INSIDE_OUT") : j(e.k) >= 50 ? FL_I18N.L("DRUGS_GOOD_ENOUGH_TO_MAKE_IT") : FL_I18N.L("DRUGS_YOU_CAN_T_MAKE_IT")}</span></div></div>`,
      ).join("") +
      `<div class="sec">${FL_I18N.L("DRUGS_YOUR_BOOKS")}</div>` +
      (s.length
        ? s
            .map(
              (e) =>
                `<div class="row cf-item${t.read.includes(e.id) ? " dis" : ""}" data-rd="${e.id}"><img src="${e.spr}"><div class="t"><b>${e.n}</b><span>${B(e.p).n} · ${t.read.includes(e.id) ? FL_I18N.L("DRUGS_ALREADY_READ") : `+${e.pts}% knowledge`}</span></div>${t.read.includes(e.id) ? "" : DOTS}</div>`,
            )
            .join("")
        : `<div class="row cf-item dis"><img src="${e("1f4bb")}"><div class="t"><b>${FL_I18N.L("DRUGS_NO_BOOKS_YET")}</b><span>${FL_I18N.L("DRUGS_BUY_THEM_ON_THE_DARK")}</span></div></div>`)),
      sList.querySelectorAll("[data-rd]").forEach(
        (e) =>
          (e.onclick = () => {
            e.classList.contains("dis") ||
              (play("choice"),
              le(
                E.find((t) => t.id === e.dataset.rd),
                ne,
              ));
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function le(e, t) {
    const o = a(),
      s = B(e.p);
    if (o.year.reads >= 3)
      return ee(FL_I18N.L("DRUGS_TOO_TIRED"), FL_I18N.L("DRUGS_YOU_VE_ALREADY_READ_3"), e.spr, t);
    o.year.reads++, o.read.push(e.id);
    const r = j(e.p);
    o.know[e.p] = Math.min(100, (o.know[e.p] || 0) + e.pts);
    const i = j(e.p);
    jCard({
      tag: FL_I18N.L("DRUGS_STUDY_2"),
      iconSrc: e.spr,
      title: FL_I18N.L("DRUGS_READING", { N: e.n }),
      lead: FL_I18N.L("DRUGS_YOU_STAY_UP_ALL_NIGHT"),
      choices: [[FL_I18N.L("MAFIA_DONE"), () => {}]],
    });
    const n = ev.querySelector(".jcw"),
      l = ev.querySelector('[data-c="0"]');
    l.classList.add("cf-hide"),
      (l.onclick = null),
      l.insertAdjacentHTML(
        "beforebegin",
        `<div class="cf-cap">${FL_I18N.L("DRUGS_KNOWLEDGE_2", { N: s.n })}</div><div class="cf-prog"><u style="width:${r}%"></u></div><div class="cf-cap dg-kpct">${r}%</div>`,
      );
    const c = n.querySelector(".cf-prog u"),
      d = n.querySelector(".dg-kpct");
    let h = r,
      u = 0;
    const p = () => {
      if (evWrap.classList.contains("open")) {
        if (
          ((h = Math.min(i, h + 2)),
          (c.style.width = `${h}%`),
          (d.textContent = `${h}%`),
          u++ % 3 == 0 && crimeSnd("BookPageFlip"),
          h < i)
        )
          return setTimeout(p, 70);
        say(FL_I18N.L("DRUGS_I_READ_MY_KNOWLEDGE_IS", { N: e.n, TO_LOWER_CASE: s.n.toLowerCase(), I: i })),
          (n.querySelector("h4 span").textContent = FL_I18N.L("DRUGS_FINISHED")),
          (n.querySelector(".lead").innerHTML =
            i >= 100
              ? FL_I18N.L("DRUGS_YOU_KNOW_EVERYTHING_THERE_IS", { TO_LOWER_CASE: s.n.toLowerCase() })
              : i >= 50
                ? FL_I18N.L("DRUGS_YOU_KNOW_ENOUGH_TO_MAKE", { TO_LOWER_CASE: s.n.toLowerCase() })
                : FL_I18N.L("DRUGS_YOU_RE_GETTING_THERE_BUT")),
          l.classList.remove("cf-hide"),
          (l.onclick = () => {
            evWrap.classList.remove("open"), t();
          });
      }
    };
    setTimeout(p, 500);
  }
  function ce(t, r, n) {
    const l = a(),
      c = P.includes(t),
      d = c ? t.cost : r * t.cost,
      h = I.find((e) => e.k === n),
      u = re(t);
    if (state.money < d)
      return ee(FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"), FL_I18N.L("DRUGS_THAT_COSTS_YOU_HAVE", { O: o(d), O_2: o(state.money) }), e("1f4b8"), () =>
        ie(n),
      );
    if (t.limit) {
      if (
        (l.pharmacyYear !== state.age && ((l.pharmacyYear = state.age), (l.pharmacy = 0)),
        l.pharmacy + r > t.limit)
      )
        return (
          K(4),
          ee(
            FL_I18N.L("DRUGS_NOT_SO_FAST"),
            FL_I18N.L("DRUGS_THE_PHARMACIST_SQUINTS_AT_YOU", { MAX: Math.max(0, t.limit - l.pharmacy) }),
            t.spr,
            () => ie(n),
          )
        );
      l.pharmacy += r;
    }
    return "dealer" === n && chance(0.06)
      ? (s(d),
        say(FL_I18N.L("DRUGS_A_DEALER_RIPPED_ME_OFF")),
        ee(
          FL_I18N.L("ARTTHEFT_RIPPED_OFF"),
          FL_I18N.L("DRUGS_THE_DEALER_TOOK_YOUR_AND", { O: o(d) }),
          e("1f575-fe0f"),
          () => ie(n),
        ))
      : "dark" === n && chance(0.07)
        ? (s(d),
          K(6),
          say(FL_I18N.L("DRUGS_CUSTOMS_SEIZED_A_PACKAGE_I")),
          ee(
            FL_I18N.L("DRUGS_PACKAGE_SEIZED"),
            FL_I18N.L("DRUGS_CUSTOMS_SEIZED_YOUR_PACKAGE_YOU", { O: o(d) }),
            e("1f4bb"),
            () => ie(n),
          ))
        : (s(d),
          i("coins-change.mp3", 0.6),
          i(c ? "a16_sndLuxuryPurchaseAsset.wav" : "drop-thud.mp3", 0.6, 1, 250),
          c ? l.gear.push(t.k) : (l.supply[u] = (l.supply[u] || 0) + r),
          h.heat && K(h.heat + Math.min(8, Math.floor(d / 1e5))),
          say(
            FL_I18N.L("DRUGS_I_BOUGHT_AT", { VALUE: c ? `a ${t.n.toLowerCase()}` : FL_I18N.L("DRUGS_ENOUGH_FOR", { TO_LOWER_CASE: t.n.toLowerCase(), TO_LOCALE_STRING: r.toLocaleString() }), Q: Q()[n] }),
          ),
          void ee(
            FL_I18N.L("MARKET_HORSES_BOUGHT"),
            c
              ? FL_I18N.L("DRUGS_YOU_SET_UP_THE_IN", { N: t.n })
              : FL_I18N.L("DRUGS_YOU_NOW_HAVE_ENOUGH_FOR", { N: t.n, TO_LOCALE_STRING: l.supply[u].toLocaleString() }),
            t.spr,
            () => ie(n),
          ));
  }
  function de(e) {
    a();
    const t = [];
    Y() < e.lab && t.push(`a ${C[e.lab].n.toLowerCase()}`),
      e.gear && !z(e.gear) && t.push(P.find((t) => t.k === e.gear).n),
      e.chemist && !W("chemist") && t.push("a chemist");
    for (const o of e.needs)
      ue(o) || t.push("seed" === o ? "seeds" : "fert" === o ? "fertilizer" : q.find((e) => e.k === o).n);
    return t;
  }
  const he = (e) => q.filter((t) => t.k === e),
    ue = (e) => he(e).reduce((e, t) => e + (a().supply[re(t)] || 0), 0),
    pe = () => {
      const e = a(),
        t = Math.max(
          0,
          ...he("fert")
            .filter((t) => e.supply[re(t)] > 0)
            .map((e) => e.speed),
        );
      return Math.max(0, (t || 2) + W("grower") - e.year.harvests);
    },
    fe = () => {
      const e = a(),
        t = A();
      return t ? Math.max(0, t.cooks + W("cook") - e.year.cooks) : 0;
    },
    ge = (e) => (e.grow ? pe() : fe()),
    ye = (e) => (e >= 100 ? "#2fa03b" : e >= 50 ? "#f5841f" : "#b3261e");
  function we() {
    const e = A();
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUGS_GROW_COOK_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = X),
      (sList.innerHTML =
        `<div class="row cf-item dis dg-k"><img src="${O}"><div class="t"><b>${e.n}</b><span>${FL_I18N.L("DRUGS_COOK_AND_HARVEST_LEFT_THIS", { FE: fe(), VALUE: 1 === fe() ? "" : "s", PE: pe(), VALUE_2: 1 === pe() ? "" : "s", TO_LOCALE_STRING: e.cap.toLocaleString() })}</span></div></div><div class="sec">${FL_I18N.L("DRUGS_WHAT_YOU_CAN_MAKE")}</div>` +
        H.map((e) => {
          const t = de(e),
            a = D(e.k),
            s = R(e.k),
            r = a
              ? t.length
                ? `<strong class="cf-no">${FL_I18N.L("DRUGS_NEEDS", { JOIN: t.join(", ") })}</strong>`
                : ge(e)
                  ? `<strong class="cf-own">${FL_I18N.L("DRUGS_READY_TO_MAKE")}</strong>`
                  : `<strong class="cf-no">${FL_I18N.L("GANG_DONE_FOR_THIS_YEAR")}</strong>`
              : `<strong class="cf-no">${FL_I18N.L("DRUGS_LOCKED_READ_THE_BOOKS_OR")}</strong>`;
          return `<div class="row cf-item" data-ck="${e.k}"><img src="${e.ico}" style="object-fit:contain"><div class="t"><b>${e.n}</b><span class="sal">${FL_I18N.L("DRUGS_PER", { O: o(Se(e, 50)), UNIT: e.unit })}</span><div class="rel">${FL_I18N.L("DRUGS_KNOWLEDGE")} <i><u style="width:${Math.max(s, 2)}%;background:${ye(s)}"></u></i></div><span>${r}</span></div>${DOTS}</div>`;
        }).join("")),
      sList.querySelectorAll("[data-ck]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), ke(B(e.dataset.ck));
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const me = (e) => {
    const t = a(),
      o = he(e),
      s = (e) => t.supply[re(e)] || 0;
    if (1 === o.length) return o[0];
    const r = o.reduce((e, t) => (s(t) > s(e) ? t : e));
    return s(r) ? r : o.find((t) => t.v === ("fert" === e ? "std" : "static"));
  };
  function ke(t) {
    a();
    const r = A(),
      n = D(t.k),
      l = de(t),
      c = (function (e) {
        const t = a(),
          o = A(),
          s = [];
        if (e.gear && !z(e.gear)) {
          const t = P.find((t) => t.k === e.gear);
          s.push({ it: t, n: 1, cost: t.cost });
        }
        for (const a of e.needs) {
          const e = me(a);
          let r = Math.max(0, o.cap - ue(a));
          e.limit &&
            (t.pharmacyYear !== state.age && ((t.pharmacyYear = state.age), (t.pharmacy = 0)),
            (r = Math.min(r, e.limit - t.pharmacy))),
            r > 0 && s.push({ it: e, n: r, cost: r * e.cost });
        }
        return s;
      })(t),
      d = c.reduce((e, t) => e + t.cost, 0),
      h = [
        [
          FL_I18N.L("DRUGS_KNOWLEDGE"),
          `<strong style="color:${ye(j(t.k))}">${j(t.k)}%</strong>${W("chemist") ? FL_I18N.L("DRUGS_YOUR_CHEMIST_COVERS_YOU") : ""}`,
        ],
      ];
    if (
      (t.lab &&
        h.push([
          FL_I18N.L("DRUGS_LAB"),
          Y() >= t.lab
            ? `<strong class="cf-own">${r.n}</strong>`
            : `<strong class="cf-no">${FL_I18N.L("DRUGS_NEEDS_A", { TO_LOWER_CASE: C[t.lab].n.toLowerCase() })}</strong>`,
        ]),
      t.gear)
    ) {
      const e = P.find((e) => e.k === t.gear);
      h.push([
        e.n,
        z(t.gear)
          ? `<strong class="cf-own">${FL_I18N.L("DRUGS_YOU_OWN_IT")}</strong>`
          : `<strong class="cf-no">${o(e.cost)}</strong>`,
      ]);
    }
    t.chemist &&
      h.push([
        FL_I18N.L("AVATAR_AND_CHEMIST"),
        W("chemist")
          ? `<strong class="cf-own">${FL_I18N.L("CRIME_AND_HIRED")}</strong>`
          : `<strong class="cf-no">${FL_I18N.L("DRUGS_YOU_NEED_ONE")}</strong>`,
      ]);
    for (const e of t.needs) {
      const t = ue(e);
      h.push([
        "seed" === e ? FL_I18N.L("DRUGS_SEEDS") : "fert" === e ? FL_I18N.L("DRUGS_FERTILIZER") : q.find((t) => t.k === e).n,
        t ? FL_I18N.L("DRUGS_ENOUGH_FOR_2", { TO_LOCALE_STRING: t.toLocaleString() }) : `<strong class="cf-no">${FL_I18N.L("JOBS_NONE")}</strong>`,
      ]);
    }
    h.push([t.grow ? FL_I18N.L("DRUGS_HARVESTS_LEFT") : FL_I18N.L("DRUGS_COOKS_LEFT"), FL_I18N.L("DRUGS_THIS_YEAR", { GE: ge(t) })]);
    const u = [];
    n
      ? (c.length &&
          u.push([
            FL_I18N.L("DRUGS_QUICK_BUY_THE_INGREDIENTS", { O: o(d) }),
            () =>
              (function (t, r, n) {
                const l = a();
                F({
                  tag: FL_I18N.L("DRUGS_QUICK_BUY"),
                  iconSrc: O,
                  title: FL_I18N.L("DRUGS_BUY_INGREDIENTS"),
                  close: () => ke(t),
                  spr: O,
                  lead: `${FL_I18N.L("DRUGS_ARE_YOU_SURE_YOU_WANT_2", { VALUE: _(t, A().cap) })} <strong class="dg-money">${o(n)}</strong>.`,
                  rows: r.map((e) => [
                    e.it.n,
                    P.includes(e.it) ? o(e.cost) : FL_I18N.L("DRUGS_ENOUGH_FOR_3", { TO_LOCALE_STRING: e.n.toLocaleString(), O: o(e.cost) }),
                  ]),
                  choices: [
                    [
                      FL_I18N.L("DRUGS_BUY_IT_ALL"),
                      () => {
                        if (state.money < n)
                          return ee(
                            FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
                            FL_I18N.L("DRUGS_THE_INGREDIENTS_COST_YOU_HAVE", { O: o(n), O_2: o(state.money) }),
                            e("1f4b8"),
                            () => ke(t),
                          );
                        s(n);
                        let a = 0;
                        for (const e of r) {
                          P.includes(e.it)
                            ? l.gear.push(e.it.k)
                            : (l.supply[re(e.it)] = (l.supply[re(e.it)] || 0) + e.n),
                            e.it.limit && (l.pharmacy += e.n);
                          const t = I.find((t) => t.k === e.it.shop);
                          t.heat && (a += t.heat + Math.min(8, Math.floor(e.cost / 1e5)));
                        }
                        K(a),
                          i("a16_sndChaChing.wav", 1),
                          i("coins-change.mp3", 0.6, 1, 200),
                          say(FL_I18N.L("DRUGS_I_BOUGHT_EVERYTHING_I_NEEDED", { TO_LOWER_CASE: t.n.toLowerCase(), O: o(n) })),
                          ke(t);
                      },
                    ],
                    [FL_I18N.L("WAR_AND_NO"), () => ke(t)],
                  ],
                });
              })(t, c, d),
          ]),
        !l.length &&
          ge(t) &&
          u.push([
            t.grow ? FL_I18N.L("DRUGS_GROW_IT") : FL_I18N.L("DRUGS_COOK_IT"),
            () =>
              "weed" === t.k
                ? (function (e) {
                    const t = a(),
                      o = he("seed").filter((e) => t.supply[re(e)] > 0),
                      s = he("fert").filter((e) => t.supply[re(e)] > 0);
                    F({
                      tag: FL_I18N.L("DRUGS_GROW"),
                      iconSrc: f("#7d5ba6"),
                      title: FL_I18N.L("DRUGS_SEEDS_AND_FERTILIZER"),
                      close: () => ke(e),
                      lead: FL_I18N.L("DRUGS_BETTER_SEEDS_AND_FERTILIZER_COST"),
                      html: `<label class="hr-lab">${FL_I18N.L("DRUGS_SEEDS_2")}</label><div class="hr-sel"><select id="dgSeed">${o.map((e, o) => `<option value="${o}">${FL_I18N.L("DRUGS_LBS", { N: e.n, TO_LOCALE_STRING: t.supply[re(e)].toLocaleString() })}</option>`).join("")}</select></div><label class="hr-lab">${FL_I18N.L("DRUGS_FERTILIZER_2")}</label><div class="hr-sel"><select id="dgFert">${s.map((e, o) => `<option value="${o}">${FL_I18N.L("DRUGS_LBS", { N: e.n, TO_LOCALE_STRING: t.supply[re(e)].toLocaleString() })}</option>`).join("")}</select></div>`,
                      choices: [[FL_I18N.L("MONEY_AND_NEXT"), () => {}]],
                    });
                    ev.querySelector('[data-c="0"]').onclick = () => {
                      const t = o[+document.getElementById("dgSeed").value],
                        a = s[+document.getElementById("dgFert").value];
                      evWrap.classList.remove("open"), be(e, { seed: t, fert: a });
                    };
                  })(t)
                : be(t, {}),
          ]))
      : u.push([FL_I18N.L("DRUGS_STUDY_2"), ne], [FL_I18N.L("DRUGS_HIRE_A_CHEMIST"), () => at(N.find((e) => "chemist" === e.k))]),
      F({
        tag: FL_I18N.L("DRUGS_GROW_COOK"),
        iconSrc: O,
        title: t.n,
        close: we,
        spr: t.ico,
        rows: h,
        lead: n
          ? t.d
          : FL_I18N.L("DRUGS_YOU_DON_T_KNOW_HOW", { TO_LOWER_CASE: t.n.toLowerCase(), J: j(t.k) }),
        choices: u,
      });
  }
  function be(t, o) {
    const s = a(),
      r = A(),
      c = Math.min(r.cap, ...t.needs.map((e) => (o[e] ? s.supply[re(o[e])] : ue(e)))),
      d = [...new Set([5, 25, 100, 500, 2500].filter((e) => e < c).concat(c))].filter((e) => e > 0);
    jCard({
      tag: t.grow ? FL_I18N.L("DRUGS_GROW") : FL_I18N.L("DRUGS_COOK"),
      iconSrc: t.ico,
      title: FL_I18N.L("DRUGS_HOW_MUCH"),
      close: () => ke(t),
      lead: FL_I18N.L("DRUGS_YOUR_CAN_HANDLE_UP_TO", { TO_LOWER_CASE: r.n.toLowerCase(), TO_LOCALE_STRING: r.cap.toLocaleString(), TO_LOCALE_STRING_2: c.toLocaleString() }),
      choices: d.map((s) => [
        _(t, s),
        () =>
          (function (t, o, s) {
            const r = a(),
              c = A(),
              d = (function (e, t) {
                const o = a(),
                  s = A();
                let r = 30 + 0.3 * o.skill + s.q + rint(-8, 8);
                e.gear && (r += P.find((t) => t.k === e.gear).q);
                t.seed && (r += t.seed.q);
                t.fert && (r += t.fert.q);
                e.grow ? (r += 4 * W("grower")) : (r += 5 * W("cook"));
                r += 15 * W("chemist");
                const i = R(e.k);
                return (
                  (r = i < 50 ? Math.min(r, 4 + i / 5) : r * (0.75 + i / 400) + (i >= 100 ? 5 : 0)),
                  clamp(Math.round(r), 1, 99)
                );
              })(t, s);
            for (const e of t.needs) $e(e, o, s[e]);
            t.grow ? r.year.harvests++ : r.year.cooks++;
            const h = Math.round(
                o * clamp(0.25 - r.skill / 400 - 0.08 * W("chemist") - R(t.k) / 800, 0, 0.25) * Math.random(),
              ),
              u = !t.grow && chance("rv" === c.k ? 0.04 : 0.015),
              p = ve[t.k].map((e) => e.replace("{fert}", s.fert ? s.fert.n : "fertilizer"));
            jCard({
              tag: t.grow ? FL_I18N.L("DRUGS_GROW") : FL_I18N.L("DRUGS_COOK"),
              iconSrc: O,
              title: t.grow ? "Growing..." : "Cooking...",
              lead: FL_I18N.L("DRUGS_IN_YOUR", { VALUE: _(t, o), TO_LOWER_CASE: c.n.toLowerCase() }),
              choices: [[FL_I18N.L("MAFIA_DONE"), () => {}]],
            });
            const f = ev.querySelector(".jcw"),
              g = ev.querySelector('[data-c="0"]');
            g.classList.add("cf-hide"),
              (g.onclick = null),
              g.insertAdjacentHTML(
                "beforebegin",
                '<div class="cf-prog"><u></u></div><div class="cf-cap">Starting...</div>',
              );
            const y = f.querySelector(".cf-prog u"),
              w = f.querySelector(".cf-cap"),
              [m, k] = t.grow ? xe.grow : xe.cook;
            t.grow ||
              ((e, t = 0.4) => {
                l(), (n = new Audio(`sounds/${e}`)), (n.loop = !0), (n.volume = t), n.play().catch(() => {});
              })(m, 0.35);
            let b = 0;
            const $ = () =>
                evWrap.classList.contains("open")
                  ? ((w.textContent = `${p[b]}...`),
                    (y.style.width = `${Math.round(((b + 1) / p.length) * 100)}%`),
                    t.grow
                      ? i(3 === b ? k : m, 0.6, 0.95 + 0.1 * Math.random(), 0, 1.8)
                      : 2 === b && i(k, 0.5, 1, 0, 2.5),
                    u && 2 === b
                      ? (l(),
                        setTimeout(
                          () =>
                            (function (t) {
                              a();
                              const o = A();
                              if (
                                (i("a16_sndMineExplosion.wav", 0.8),
                                (state.stats.Health = clamp(state.stats.Health - rint(15, 45))),
                                hurt(),
                                renderStats(),
                                K(15),
                                state.stats.Health <= 0 || chance(0.08))
                              )
                                return (
                                  say(
                                    FL_I18N.L("DRUGS_MY_CAUGHT_FIRE_WHILE_I", { TO_LOWER_CASE: o.n.toLowerCase(), TO_LOWER_CASE_2: t.n.toLowerCase() }),
                                  ),
                                  setTimeout(() => die(FL_I18N.L("DRUGS_A_FIRE_IN_A_DRUG")), 400)
                                );
                              say(
                                FL_I18N.L("DRUGS_MY_CAUGHT_FIRE_WHILE_I_2", { TO_LOWER_CASE: o.n.toLowerCase(), TO_LOWER_CASE_2: t.n.toLowerCase() }),
                              ),
                                jCard({
                                  tag: FL_I18N.L("DRUGS_COOK"),
                                  iconSrc: e("1f525"),
                                  title: FL_I18N.L("BUSINESSES_AND_FIRE"),
                                  lead: FL_I18N.L("DRUGS_SOMETHING_IN_THE_CATCHES_FIRE", { TO_LOWER_CASE: o.n.toLowerCase() }),
                                  ok: we,
                                });
                            })(t),
                          900,
                        ))
                      : ++b < p.length
                        ? setTimeout($, 1300)
                        : void setTimeout(v, 1200))
                  : l(),
              v = () => {
                l();
                const e = o - h,
                  a = (r.stash[t.k] ||= { n: 0, q: 0 });
                (a.q = Math.round((a.q * a.n + d * e) / Math.max(1, a.n + e))),
                  (a.n += e),
                  (r.made += e),
                  r.batches++,
                  (r.skill = clamp(r.skill + rint(2, 4))),
                  K(1 + Math.floor(o / 1e3)),
                  say(`I ${t.grow ? "grew" : "cooked"} ${_(t, e)}.`),
                  i("paper-shuffle.mp3", 0.6, 1, 0, 1.6),
                  (f.querySelector("h4 span").textContent = t.grow ? FL_I18N.L("DRUGS_HARVESTED") : FL_I18N.L("DRUGS_BATCH_DONE")),
                  (w.textContent = FL_I18N.L("COUNTERFEIT_DONE")),
                  (f.querySelector(".lead").innerHTML =
                    `${_(t, e)} ${t.grow ? "harvested" : "made"}.${h ? FL_I18N.L("DRUGS_CAME_OUT_BAD_AND_WENT", { TO_LOCALE_STRING: h.toLocaleString() }) : ""}<br><br><b>${FL_I18N.L("FERTILITY_AND_QUALITY")}</b> <span style="color:${V(d)}">${U(d)} (${d}%)</span>`),
                  g.classList.remove("cf-hide"),
                  (g.onclick = () => {
                    evWrap.classList.remove("open"), we();
                  });
              };
            setTimeout($, 600);
          })(t, s, o),
      ]),
    });
  }
  function $e(e, t, o) {
    const s = a();
    if (o) s.supply[re(o)] -= t;
    else
      for (const o of he(e)) {
        const e = re(o),
          a = Math.min(t, s.supply[e] || 0);
        if (((s.supply[e] = (s.supply[e] || 0) - a), !(t -= a))) break;
      }
  }
  const ve = {
      weed: [
        FL_I18N.L("DRUGS_PLANTING_THE_SEEDS"),
        "Feeding them {fert}",
        FL_I18N.L("DRUGS_GROWING_UNDER_THE_LIGHTS"),
        FL_I18N.L("DRUGS_TRIMMING_AND_DRYING"),
        FL_I18N.L("DRUGS_BAGGING_IT_UP"),
      ],
      shrooms: [
        FL_I18N.L("DRUGS_MIXING_THE_SPORES_INTO_THE"),
        FL_I18N.L("DRUGS_WAITING_IN_THE_DARK"),
        FL_I18N.L("DRUGS_PICKING_THE_FLUSHES"),
        FL_I18N.L("DRUGS_DRYING_THEM_OUT"),
        FL_I18N.L("DRUGS_BAGGING_THEM_UP"),
      ],
      pills: [
        FL_I18N.L("DRUGS_MEASURING_OUT_THE_VELMORA"),
        FL_I18N.L("DRUGS_MIXING_IN_THE_BINDER"),
        FL_I18N.L("DRUGS_RUNNING_THE_PILL_PRESS"),
        FL_I18N.L("DRUGS_COUNTING_PILLS"),
        FL_I18N.L("DRUGS_BAGGING_THEM_UP"),
      ],
      crystal: [
        FL_I18N.L("DRUGS_SETTING_UP_THE_GLASSWARE"),
        FL_I18N.L("DRUGS_MIXING_THE_ZEPHROL_AND_KREYLON"),
        FL_I18N.L("DRUGS_ADDING_THE_VAXITE"),
        FL_I18N.L("DRUGS_LETTING_IT_CRYSTALLIZE"),
        FL_I18N.L("DRUGS_BREAKING_IT_UP_AND_BAGGING"),
      ],
      heroin: [
        FL_I18N.L("DRUGS_UNPACKING_THE_RESIN"),
        FL_I18N.L("DRUGS_TREATING_IT_WITH_ARDOLIN"),
        FL_I18N.L("DRUGS_DRYING_IT_OUT"),
        FL_I18N.L("DRUGS_PRESSING_IT_INTO_BRICKS"),
        FL_I18N.L("DRUGS_WRAPPING_IT_UP"),
      ],
      fent: [
        FL_I18N.L("DRUGS_SUITING_UP"),
        FL_I18N.L("DRUGS_THE_CHEMIST_MEASURES_THE_NEXATHYL"),
        FL_I18N.L("DRUGS_ADDING_THE_TORVANE_UNDER_THE"),
        FL_I18N.L("DRUGS_DRYING_IT_OUT"),
        FL_I18N.L("DRUGS_PACKING_IT_IN_SEALED_BAGS"),
      ],
    },
    xe = { grow: ["water-spray.mp3", "plant-snip.mp3"], cook: ["lab-bubbling.mp3", "gas-burner.mp3"] };
  const Se = (e, t) => Math.round(e.street * (0.5 + t / 100)),
    Le = (e, t) => Math.round(e.demand * (0.4 + t / 100)),
    Me = [2, 4, 8, 45],
    Te = (e) => Math.round(e.demand * Me[Math.max(0, Y())]),
    Ce = (e, t, o) => Math.max(0, o - ((a()[e][state.age] || {})[t] || 0)),
    Ye = (e, t, o) => {
      const s = a();
      (s[e][state.age] ||= {})[t] = ((s[e][state.age] || {})[t] || 0) + o;
    };
  function Ae() {
    const e = a(),
      t = H.filter((t) => (e.stash[t.k] || {}).n > 0);
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUGS_SELL_PRODUCT_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = X),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("DRUGS_YOUR_PRODUCT")}</div>` +
        t
          .map((t) => {
            const a = e.stash[t.k],
              s = a.q;
            return `<div class="row cf-item" data-sl="${t.k}"><img src="${t.ico}"><div class="t"><b>${_(t, a.n)}</b><span class="dg-line"><span style="color:${V(s)};font-weight:800">${U(s)}</span> ${FL_I18N.L("DRUGS_STREET_PRICE_EACH", { O: o(Se(t, s)) })}</span><span class="dg-line">${FL_I18N.L("DRUGS_STREET_CUSTOMERS_LEFT_THIS_YEAR", { TO_LOCALE_STRING: Ce("sold", t.k, Le(t, s)).toLocaleString() })}</span></div>${DOTS}</div>`;
          })
          .join("")),
      sList.querySelectorAll("[data-sl]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), He(B(e.dataset.sl));
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function He(t) {
    const s = a().stash[t.k],
      n = s.q,
      l = Se(t, n),
      c = Math.round(0.55 * l),
      d = Math.min(s.n, Ce("sold", t.k, Le(t, n))),
      h = Math.min(s.n, Ce("wholesale", t.k, Te(t))),
      u = [];
    d && u.push([FL_I18N.L("DRUGS_SELL_ON_THE_STREET"), () => Fe(t)]),
      h &&
        u.push([
          FL_I18N.L("DRUGS_SELL_TO_OTHER_DEALERS", { TO_LOCALE_STRING: h.toLocaleString(), O: o(h * c) }),
          () =>
            (function (t, s, n) {
              const l = a();
              if (
                (Ye("wholesale", t.k, s),
                K(1 + Math.min(10, Math.floor((s * n) / 4e5))),
                chance(0.04 * Math.pow(0.6, W("guard"))))
              )
                return (
                  r(t, s),
                  (l.stash[t.k].n -= s),
                  say(FL_I18N.L("DRUGS_THE_DEALERS_I_WAS_SELLING")),
                  (state.stats.Health = clamp(state.stats.Health - rint(5, 20))),
                  hurt(),
                  renderStats(),
                  ee(
                    FL_I18N.L("JEWEL_ROBBERY_ROBBED"),
                    FL_I18N.L("DRUGS_THE_OTHER_DEALERS_PULLED_GUNS", { VALUE: _(t, s) }),
                    e("1f52b"),
                    Ae,
                  )
                );
              if (chance(0.005 + l.heat / 2e3))
                return (
                  r(t, s),
                  (l.stash[t.k].n -= s),
                  i("siren.mp3", 0.4),
                  setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400),
                  K(25),
                  say(FL_I18N.L("DRUGS_THE_DEALERS_I_SOLD_TO")),
                  notice(
                    FL_I18N.L("DRUGS_STING"),
                    FL_I18N.L("DRUGS_THE_BUYERS_WERE_WORKING_WITH"),
                    () => {
                      screen.classList.remove("open"), busted(FL_I18N.L("CRIME_AND_DRUG_TRAFFICKING"));
                    },
                    !0,
                  )
                );
              !(function (e, t, s, r) {
                const n = a();
                (n.stash[e.k].n -= t),
                  (n.earned += s),
                  (n.year.profit += s),
                  (state.money += s),
                  renderStats(),
                  i("paper-shuffle.mp3", 0.7, 1.1, 0, 1.3),
                  i("a16_sndChaChing.wav", 1, 1, 900),
                  say(FL_I18N.L("DRUGS_I_SOLD_FOR", { VALUE: _(e, t), R: r, O: o(s) })),
                  ee(FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), FL_I18N.L("DRUGS_YOU_SOLD", { VALUE: _(e, t), R: r }), e.ico, Ae);
              })(t, s, s * n, FL_I18N.L("DRUGS_TO_OTHER_DEALERS"));
            })(t, h, c),
        ]),
      jCard({
        tag: FL_I18N.L("HOUSING_CARS_SELL"),
        iconSrc: t.ico,
        title: t.n,
        close: Ae,
        lead:
          FL_I18N.L("DRUGS_BETTER_PRODUCT_BRINGS_MORE_CUSTOMERS") +
          (u.length ? "" : `<br><br><strong class="cf-no">${FL_I18N.L("DRUGS_NOBODY_WANTS_ANY_MORE_THIS")}</strong>`),
        rows: [
          [FL_I18N.L("COUNTERFEIT_YOU_HAVE"), _(t, s.n)],
          [FL_I18N.L("HOUSING_CARS_QUALITY"), `${U(n)} (${n}%)`],
          [FL_I18N.L("CARTEL_STREET_PRICE"), FL_I18N.L("DRUGS_EACH", { O: o(l) })],
          [FL_I18N.L("DRUGS_STREET_CUSTOMERS_LEFT"), Ce("sold", t.k, Le(t, n)).toLocaleString()],
          [FL_I18N.L("DRUGS_DEALERS_WILL_BUY"), FL_I18N.L("DRUGS_MORE_AT", { TO_LOCALE_STRING: Ce("wholesale", t.k, Te(t)).toLocaleString(), O: o(c) })],
        ],
        choices: u,
      });
  }
  const Be = 520,
    qe = 5,
    Pe = 0.3,
    Ie = () => {
      const e = a();
      return (e.known ||= qe);
    },
    Ee = (e) => () => {
      e = ((e |= 0) + 1831565813) | 0;
      let t = Math.imul(e ^ (e >>> 15), 1 | e);
      return (t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t), ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    je = [];
  function Re(e) {
    const t = a();
    if (((t.popSeed ||= rint(1, 2e9)), je[e] && je[e].seed === t.popSeed)) return je[e];
    const o = Ee(t.popSeed + 7919 * e),
      s = Math.random;
    let r;
    Math.random = o;
    try {
      const a = o() < 0.6 ? "m" : "f",
        s = 18 + Math.floor(42 * o()),
        i = randomLook(a, s);
      (i.addict = {
        seed: Math.floor(2e9 * o()) + 1,
        bags: 0.3 + 0.7 * o(),
        red: o() < 0.7,
        hollow: o() < 0.55,
        sores: o() < 0.5 ? 1 + Math.floor(6 * o()) : 0,
      }),
        o() < 0.16 && (i.faceTat = ["ct-818", "ct-xv3", "ct-666", "ct-hated"][Math.floor(4 * o())]),
        (i.npcAcc = {
          eyewear: null,
          headwear: null,
          mask: null,
          scar: o() < 0.22 ? `scar${1 + Math.floor(75 * o())}` : null,
          patch: null,
        }),
        (r = {
          i: e,
          seed: t.popSeed,
          first: uname(a),
          last: any(LAST),
          g: a,
          age: s,
          look: i,
          tol: 5 + Math.floor(35 * o()),
          rel0: 15 + Math.floor(45 * o()),
          cop: o() < 0.04 && e >= qe,
        });
    } finally {
      Math.random = s;
    }
    return (je[e] = r);
  }
  const De = (e) => {
      const t = a();
      return (t.rel ||= {}), t.rel[e] ?? Re(e).rel0;
    },
    Oe = (e, t) => {
      const o = a();
      (o.rel ||= {}), (o.rel[e] = clamp(Math.round(t)));
    },
    Ne = (e) => ((a().bought || {})[state.age] || []).includes(e),
    Ge = [-20, -10, 0, 10, 25, 50, 75, 100];
  function Fe(t) {
    const s = a(),
      n = s.stash[t.k],
      l = n.q,
      c = Se(t, l),
      d = Ce("sold", t.k, Le(t, l));
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUGS_THE_STREET")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => He(t));
    const h = [];
    for (let e = 0; e < Ie(); e++) {
      const t = Re(e),
        o = De(e),
        a = Ne(e);
      h.push(
        `<div class="row cf-item${a ? " dis" : ""}" data-pp="${e}"><i class="face" data-pf="${e}"></i><div class="t"><b>${t.first} ${t.last} <em>(${t.age + (state.age - (s.popAge ??= state.age))})</em></b><div class="rel">${FL_I18N.L("WAR_AND_RELATIONSHIP")} <i><u style="width:${Math.max(o, 2)}%;background:${barCol(o)}"></u></i></div><span>${a ? FL_I18N.L("DRUGS_ALREADY_BOUGHT_FROM_YOU_THIS") : o < 10 ? FL_I18N.L("DRUGS_WON_T_EVEN_TALK_TO") : ""}</span></div>${a ? "" : DOTS}</div>`,
      );
    }
    sList.innerHTML =
      `<div class="rt-step">${_(t, n.n)} · <span style="color:${V(l)}">${U(l)}</span> ${FL_I18N.L("DRUGS_FAIR_PRICE", { O: o(c) })}</div><div class="sec">${FL_I18N.L("DRUGS_FROM_YOU_MORE_THEY_LL", { IE: Ie(), L: 1 === Ie() ? FL_I18N.L("DRUGS_PERSON_BUYS") : FL_I18N.L("DRUGS_PEOPLE_BUY"), TO_LOCALE_STRING: d.toLocaleString(), UNITS: t.units || t.unit + "s" })}</div>` +
      h.join("") +
      (Ie() < Be
        ? `<div class="row cf-item dis dg-k"><img src="${e("1f91d")}"><div class="t"><b>${FL_I18N.L("DRUGS_WANT_MORE_CUSTOMERS")}</b><span>${FL_I18N.L("DRUGS_GIVE_SOMEONE_A_REFERRAL_DISCOUNT")}</span></div></div>`
        : "");
    const u = new IntersectionObserver(
      (e) =>
        e.forEach((e) => {
          if (!e.isIntersecting) return;
          u.unobserve(e.target);
          const t = Re(+e.target.dataset.pf);
          e.target.replaceWith(npcFace(t.look, t.g, t.age, "sad", "face"));
        }),
      { root: sList, rootMargin: "200px" },
    );
    sList.querySelectorAll("i.face[data-pf]").forEach((e) => u.observe(e)),
      sList.querySelectorAll("[data-pp]").forEach(
        (s) =>
          (s.onclick = () => {
            s.classList.contains("dis") ||
              (play("choice"),
              (function (t, s) {
                const n = a(),
                  l = Re(s),
                  c = De(s),
                  d = H.filter((e) => (n.stash[e.k] || {}).n > 0),
                  h = () => Fe(t),
                  u = { name: `${l.first} ${l.last}`, look: l.look, g: l.g, age: l.age, mood: "sad" };
                if (c < 10)
                  return jCard({
                    tag: FL_I18N.L("LIFE1900_THE_STREET"),
                    person: u,
                    iconSrc: t.ico,
                    title: FL_I18N.L("DRUGS_NOT_INTERESTED"),
                    lead: FL_I18N.L("DRUGS_TURNS_AWAY_BEFORE_YOU_CAN", { FIRST: l.first }),
                    ok: h,
                  });
                const p = 1 + Math.floor(4 * Ee(l.seed + s + state.age)());
                F({
                  tag: FL_I18N.L("LIFE1900_THE_STREET"),
                  person: u,
                  iconSrc: t.ico,
                  title: `${l.first} ${l.last}`,
                  close: h,
                  lead: FL_I18N.L("DRUGS_IS_LOOKING_TO_BUY_WHAT", { FIRST: l.first, VALUE: 1 === p ? "a little" : "some" }),
                  bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), c]],
                  html:
                    `<label class="hr-lab">${FL_I18N.L("DRUGS_SELLING")}</label><div class="hr-sel"><select id="dgP">${d.map((e) => `<option value="${e.k}"${e === t ? " selected" : ""}>${FL_I18N.L("DRUGS_FAIR", { N: e.n, U: U(n.stash[e.k].q), O: o(Se(e, n.stash[e.k].q)) })}</option>`).join("")}</select></div><label class="hr-lab">${FL_I18N.L("DRUGS_YOUR_MARKUP")}</label><div class="hr-sel"><select id="dgM">${Ge.map((e) => `<option value="${e}"${0 === e ? " selected" : ""}>${e > 0 ? "+" : ""}${e}%</option>`).join("")}</select></div>` +
                    (Ie() < Be
                      ? `<label class="hr-lab">${FL_I18N.L("DRUGS_DEAL")}</label><div class="hr-sel"><select id="dgR"><option value="0">${FL_I18N.L("AVATAR_AND_NORMAL")}</option><option value="1">${FL_I18N.L("DRUGS_OFF_IF_THEY_REFER_A", { VALUE: 100 * Pe })}</option></select></div>`
                      : ""),
                  choices: [[FL_I18N.L("DRUGS_MAKE_THE_OFFER"), () => {}]],
                }),
                  (ev.querySelector('[data-c="0"]').onclick = () => {
                    const t = B(document.getElementById("dgP").value),
                      n = +document.getElementById("dgM").value,
                      l = "1" === document.getElementById("dgR")?.value;
                    evWrap.classList.remove("open"),
                      (function (t, s, n, l, c) {
                        const d = c ? Math.round((1 + n / 100) * (1 - Pe) * 100 - 100) : n,
                          h = a(),
                          u = Re(s),
                          p = h.stash[t.k],
                          f = p.q,
                          g = Se(t, f),
                          y = Math.round(g * (1 + d / 100)),
                          w = { name: `${u.first} ${u.last}`, look: u.look, g: u.g, age: u.age, mood: "sad" },
                          m = () => Fe(t),
                          k = Ce("sold", t.k, Le(t, f));
                        if (!k)
                          return jCard({
                            tag: FL_I18N.L("LIFE1900_THE_STREET"),
                            person: w,
                            iconSrc: t.ico,
                            title: FL_I18N.L("DRUGS_NO_DEMAND"),
                            lead: FL_I18N.L("DRUGS_NOBODY_S_BUYING_ANY_MORE", { TO_LOWER_CASE: t.n.toLowerCase() }),
                            ok: m,
                          });
                        const b = u.tol + De(s) / 4 + (f - 50) / 4;
                        if (d > b) {
                          const e = rint(5, 10) + Math.floor((d - b) / 10);
                          return (
                            Oe(s, De(s) - e),
                            say(
                              FL_I18N.L("DRUGS_I_TRIED_TO_SELL_TO", { TO_LOWER_CASE: t.n.toLowerCase(), FIRST: u.first, LAST: u.last, O: o(y), VALUE: "f" === u.g ? "She" : "He" }),
                            ),
                            jCard({
                              tag: FL_I18N.L("LIFE1900_THE_STREET"),
                              person: { ...w, mood: "angry" },
                              iconSrc: t.ico,
                              title: FL_I18N.L("DRUGS_NO_DEAL"),
                              lead: FL_I18N.L("DRUGS_ARE_YOU_KIDDING_ME_WALKS", { O: o(y), FIRST: u.first }),
                              rows: [
                                [FL_I18N.L("DRUGS_YOUR_PRICE"), `${o(y)} (${d > 0 ? "+" : ""}${d}%)`],
                                [FL_I18N.L("WAR_AND_RELATIONSHIP"), `-${e}`],
                              ],
                              ok: m,
                            })
                          );
                        }
                        const $ = Math.min(l, p.n, k),
                          v = $ * y;
                        if (
                          ((h.bought ||= {}),
                          (h.bought[state.age] ||= []).push(s),
                          u.cop || chance(h.heat / 1500))
                        )
                          return (
                            r(t, p.n),
                            (p.n = 0),
                            K(20),
                            i("siren.mp3", 0.4),
                            setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400),
                            say(
                              FL_I18N.L("DRUGS_I_SOLD_TO_WHO_TURNED", { TO_LOWER_CASE: t.n.toLowerCase(), FIRST: u.first, LAST: u.last }),
                            ),
                            jCard({
                              tag: FL_I18N.L("LIFE1900_THE_STREET"),
                              person: w,
                              iconSrc: e("1f46e"),
                              title: FL_I18N.L("DRUGS_UNDERCOVER_COP"),
                              lead: FL_I18N.L("DRUGS_TAKES_THE_BAG_AND_FLASHES", { FIRST: u.first, TO_LOWER_CASE: t.n.toLowerCase() }),
                              choices: [
                                [
                                  FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                                  () => {
                                    screen.classList.remove("open"), busted(FL_I18N.L("CRIME_AND_DRUG_DEALING"));
                                  },
                                ],
                              ],
                            })
                          );
                        Ye("sold", t.k, $),
                          (p.n -= $),
                          (h.earned += v),
                          (h.year.profit += v),
                          (state.money += v),
                          renderStats(),
                          K(Math.floor(v / 5e4));
                        const x =
                          (d <= 0 ? rint(4, 8) : Math.max(0, rint(1, 4) - Math.floor(d / 25))) +
                          (f >= 55 ? 2 : f < 30 ? -3 : 0);
                        Oe(s, De(s) + x),
                          i("coins-change.mp3", 0.6),
                          i("a16_sndChaChing.wav", 1, 1, 300),
                          say(FL_I18N.L("DRUGS_I_SOLD_TO_FOR", { VALUE: _(t, $), FIRST: u.first, LAST: u.last, O: o(v) }));
                        let S = [];
                        if (c) {
                          const e = Ie();
                          (h.known = Math.min(Be, e + (De(s) >= 60 ? 2 : 1))),
                            (S = Array.from({ length: h.known - e }, (t, o) => Re(e + o))),
                            say(
                              FL_I18N.L("DRUGS_INTRODUCED_ME_TO", { FIRST: u.first, LAST: u.last, JOIN: S.map((e) => `${e.first} ${e.last}`).join(" and ") }),
                            );
                        }
                        const L = c ? Math.round($ * g * (1 + n / 100)) - v : 0;
                        jCard({
                          tag: FL_I18N.L("LIFE1900_THE_STREET"),
                          person: { ...w, mood: "happy" },
                          iconSrc: t.ico,
                          title: FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
                          lead: FL_I18N.L("DRUGS_HANDS_OVER_THE_CASH", { FIRST: u.first, VALUE: S.length ? ` and promises to send some friends your way. You meet <b>${S.map((e) => `${e.first} ${e.last}`).join("</b> and <b>")}</b>.` : " and disappears around the corner." }),
                          rows: [
                            [FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), _(t, $)],
                            [
                              FL_I18N.L("HOUSING_CARS_PRICE"),
                              FL_I18N.L("DRUGS_EACH_2", { O: o(y), VALUE: n > 0 ? "+" : "", N: n, L: c ? FL_I18N.L("DRUGS_THEN_OFF", { VALUE: 100 * Pe }) : "" }),
                            ],
                            [FL_I18N.L("DRUGS_MADE"), o(v)],
                            ...(c
                              ? [
                                  [FL_I18N.L("DRUGS_REFERRAL_DISCOUNT"), `-${o(L)}`],
                                  [FL_I18N.L("DRUGS_NEW_CUSTOMERS"), `+${S.length}`],
                                ]
                              : []),
                            [FL_I18N.L("WAR_AND_RELATIONSHIP"), `${x >= 0 ? "+" : ""}${x}`],
                          ],
                          ok: m,
                        });
                      })(t, s, n, p, l);
                  });
              })(t, +s.dataset.pp));
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function ze() {
    const e = a(),
      t = [
        ...H.filter((t) => (e.stash[t.k] || {}).n > 0).map((t) => [
          t.n,
          `${e.stash[t.k].n.toLocaleString()} · <span style="color:${V(e.stash[t.k].q)}">${U(e.stash[t.k].q)}</span>`,
        ]),
        ...q
          .filter((t) => e.supply[re(t)] > 0)
          .map((t) => [t.n, FL_I18N.L("DRUGS_ENOUGH_FOR_2", { TO_LOCALE_STRING: e.supply[re(t)].toLocaleString() })]),
        ...(e.gear.length ? [[FL_I18N.L("DRUGS_EQUIPMENT"), e.gear.map((e) => P.find((t) => t.k === e).n).join(", ")]] : []),
      ];
    jCard({
      tag: FL_I18N.L("COUNTERFEIT_YOUR_STASH_2"),
      iconSrc: "jobev/vault.png",
      title: FL_I18N.L("COUNTERFEIT_YOUR_STASH_2"),
      close: X,
      lead: t.length ? "" : FL_I18N.L("DRUGS_NOTHING_HERE_YET"),
      rows: t,
    });
  }
  function We() {
    const e = a();
    (e.crew ||= []), (e.crewSeq ??= 1);
    for (const t of e.crew)
      (t.id ??= e.crewSeq++), (t.rel ??= rint(40, 70)), (t.skill ??= 0.6 + 0.8 * Math.random());
    for (const t of N) {
      const o = e.crew.filter((e) => e.k === t.k),
        a = W(t.k);
      for (let t = a; t < o.length; t++) e.crew.splice(e.crew.indexOf(o[t]), 1);
      for (let s = o.length; s < a; s++) {
        const o = e.cand && e.cand[t.k];
        o && delete e.cand[t.k], e.crew.push({ ...(o || Ke(t)), id: e.crewSeq++, born: state.age });
      }
    }
    return e.crew;
  }
  function Ke(e) {
    const t = chance("chemist" === e.k ? 0.7 : "guard" === e.k ? 0.9 : 0.75) ? "m" : "f",
      o = "chemist" === e.k ? rint(48, 72) : "guard" === e.k ? rint(22, 42) : rint(19, 45),
      a = {
        k: e.k,
        g: t,
        age: o,
        first: uname(t),
        last: any(LAST),
        look: randomLook(t, o),
        rel: rint(40, 70),
        skill: 0.6 + 0.8 * Math.random(),
        sold: 0,
        total: 0,
      };
    if ("guard" === e.k && window.CARTEL && CARTEL.styleMember)
      for (let e = 0; e < 25 && (0 === e || !a.look.faceTat); e++)
        CARTEL.styleMember({ look: a.look, rank: 2 });
    return a;
  }
  const Ue = (e) => {
      const t = a();
      t.cand ||= {};
      const o = t.cand[e.k];
      return o && o.yr === state.age ? o : (t.cand[e.k] = { ...Ke(e), yr: state.age });
    },
    Ve = (e) => e.age + state.age - e.born,
    _e = (e) => ("guard" === e.k ? "sad" : moodOf(e.rel)),
    Qe = (e) => ({ name: `${e.first} ${e.last}`, look: e.look, g: e.g, age: Ve(e), mood: _e(e) }),
    Je = (e) => N.find((t) => t.k === e.k);
  function Ze(e) {
    const t = a(),
      o = t.crew.indexOf(e);
    o >= 0 && t.crew.splice(o, 1), (t.workers[e.k] = Math.max(0, W(e.k) - 1));
  }
  function Xe() {
    a();
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("DRUGS_WORKERS")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = X);
    const e = N.reduce((e, t) => e + W(t.k) * t.pay, 0),
      t = We()
        .slice()
        .sort((e, t) => N.indexOf(Je(e)) - N.indexOf(Je(t)));
    (sList.innerHTML =
      `<div class="row cf-item dis dg-k"><img src="mafia/money-bag.png"><div class="t"><b>${FL_I18N.L("SALON_SURGERY_PAYROLL")}</b><span>${FL_I18N.L("DRUGS_A_YEAR_PAID_EVERY_BIRTHDAY", { O: o(e) })}</span></div></div>` +
      (t.length
        ? `<div class="sec">${FL_I18N.L("DRUGS_YOUR_CREW", { LENGTH: t.length })}</div>` +
          t
            .map((e) => {
              const t = Je(e);
              return `<div class="row cf-item" data-cw="${e.id}"><i class="face" data-cf="${e.id}"></i><div class="t"><b>${e.first} ${e.last} <em>(${t.n})</em></b>${relBar(e.rel)}${"dealer" === e.k ? `<span>${e.sold ? FL_I18N.L("DRUGS_SOLD_LAST_YEAR", { O: o(e.sold) }) : FL_I18N.L("DRUGS_HASN_T_SOLD_ANYTHING_YET")}</span>` : ""}</div>${CHEV}</div>`;
            })
            .join("")
        : "") +
      `<div class="sec">${FL_I18N.L("DRUGS_HIRE")}</div>` +
      N.map(
        (e) =>
          `<div class="row cf-item" data-wk="${e.k}"><i class="face" data-cand="${e.k}"></i><div class="t"><b>${e.n}${W(e.k) ? ` <em>(${W(e.k)} hired)</em>` : ""}</b><span class="sal">${FL_I18N.L("DRUGS_A_YEAR", { O: o(e.pay) })}</span><span>${e.d}</span></div>${DOTS}</div>`,
      ).join("")),
      sList.querySelectorAll("i.face[data-cf]").forEach((e) => {
        const o = t.find((t) => t.id === +e.dataset.cf);
        e.replaceWith(npcFace(o.look, o.g, Ve(o), _e(o), "face"));
      }),
      sList.querySelectorAll("i.face[data-cand]").forEach((e) => {
        const t = N.find((t) => t.k === e.dataset.cand),
          o = Ue(t);
        e.replaceWith(npcFace(o.look, o.g, o.age, "guard" === t.k ? "sad" : "happy", "face"));
      }),
      sList.querySelectorAll("[data-cw]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), et(+e.dataset.cw);
          }),
      ),
      sList.querySelectorAll("[data-wk]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), at(N.find((t) => t.k === e.dataset.wk));
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function et(t) {
    a();
    const s = We().find((e) => e.id === t);
    if (!s) return Xe();
    const r = Je(s),
      i = "f" === s.g ? "her" : "him",
      n = Ve(s),
      l = `${s.first} ${s.last}`,
      c = () => et(t);
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = r.n.toUpperCase()),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = Xe);
    const d = (e, t, o, a) =>
        `<div class="row sm" data-a="${e}"><img src="${t}"><div class="t"><b>${o}</b><span>${a}</span></div>${DOTS}</div>`,
      h = [
        ["compliment", "rel/compliment.png", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), FL_I18N.L("DRUGS_PAY_A_COMPLIMENT", { I: i })],
        ["talk", "rel/talk.png", FL_I18N.L("WAR_AND_CONVERSATION"), FL_I18N.L("DRUGS_HAVE_A_CONVERSATION_WITH", { I: i })],
        ["date", "love/date.png", FL_I18N.L("RELATIONSHIPS_AND_DATE"), FL_I18N.L("DRUGS_ASK_OUT_ON_A_DATE", { I: i })],
        ["givemoney", "rel/givemoney.png", FL_I18N.L("RELATIONSHIPS_AND_GIVE_MONEY"), FL_I18N.L("DRUGS_GIVE_SOME_MONEY", { I: i })],
        ...(state.age >= 18 && n >= 18 ? [["hookup", e("1f5a4"), FL_I18N.L("WAR_AND_HOOK_UP"), FL_I18N.L("DRUGS_HOOK_UP_WITH", { I: i })]] : []),
        ["insult", "rel/insult.png", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("DRUGS_INSULT", { I: i })],
        ["time", "rel/time.png", FL_I18N.L("WAR_AND_SPEND_TIME"), FL_I18N.L("DRUGS_SPEND_TIME_WITH", { I: i })],
        ["switch", "night/switch.png", FL_I18N.L("RELATIONSHIPS_AND_SWITCH_LIVES"), FL_I18N.L("DRUGS_PLAY_AS", { I: i })],
      ];
    (sList.innerHTML =
      `<div class="row sm" data-a="prof"><i class="face" id="dgMf"></i><div class="t"><b>${l} <em>(Age ${n})</em></b>${relBar(s.rel)}</div>${DOTS}</div><div class="row sm" data-a="edit"><img src="rel/edit.png"><div class="t"><b>${FL_I18N.L("WAR_AND_EDIT")}</b><span>${FL_I18N.L("DRUGS_EDIT", { I: i })}</span></div>${"string" == typeof GOD_SEAL ? GOD_SEAL : ""}</div><div class="sec">${FL_I18N.L("WAR_AND_WORK")}</div>` +
      d("fire", "love/exes.png", FL_I18N.L("MILEV_RANGERS_FIRE"), FL_I18N.L("DRUGS_FIRE_A_YEAR", { I: i, O: o(r.pay) })) +
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      h.map((e) => d(...e)).join("")),
      document.getElementById("dgMf").replaceWith(npcFace(s.look, s.g, n, _e(s), "face")),
      (sList.scrollTop = 0),
      screen.classList.add("open");
    const u = { role: r.n, name: l, g: s.g, age: n },
      p = {
        prof: () =>
          jCard({
            tag: r.n,
            person: Qe(s),
            iconSrc: r.ico,
            title: FL_I18N.L("WAR_AND_PROFILE"),
            close: !0,
            rows: [
              [FL_I18N.L("WAR_AND_NAME"), l],
              [FL_I18N.L("GAME_HTML_JOB"), r.n],
              [FL_I18N.L("GAME_HTML_AGE"), n],
              [FL_I18N.L("JOBS_AND_SALARY_2"), FL_I18N.L("DRUGS_A_YEAR", { O: o(r.pay) })],
              [FL_I18N.L("DRUGS_YEARS_WITH_YOU"), state.age - s.born],
              ...("dealer" === s.k ? [[FL_I18N.L("DRUGS_SOLD_FOR_YOU_ALL_TIME"), o(s.total || 0)]] : []),
            ],
            bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), s.rel]],
          }),
        edit: () => godEdit(s, { role: r.n, age: n, g: s.g }, c),
        fire: () =>
          iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("DRUGS_ARE_YOU_SURE_YOU_WANT", { FIRST: s.first }), () => {
            Ze(s),
              say(FL_I18N.L("DRUGS_I_FIRED_MY", { L: l, TO_LOWER_CASE: r.n.toLowerCase() })),
              chance(s.rel < 30 ? 0.3 : 0.1) && K(10),
              ee(
                FL_I18N.L("WAR_AND_FIRED"),
                FL_I18N.L("DRUGS_PACKS_UP_AND_LEAVES", { FIRST: s.first, VALUE: s.rel < 30 ? ` ${"f" === s.g ? "She" : "He"} didn't look happy about it.` : "" }),
                r.ico,
                Xe,
              );
          }),
        switch: () => confirmSwitch(s, n),
        date: () =>
          (function (e, t, o) {
            if (state.age < 14) return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG"), FL_I18N.L("DRUGS_YOU_RE_TOO_YOUNG_TO"), null, !0);
            if (tt(e) && e.rel >= 45 && chance(romanceOdds(e, { base: 0.45, rel: e.rel }))) {
              const a = makeLover({ g: e.g, ages: [o, o] });
              Object.assign(a, {
                first: e.first,
                last: e.last,
                look: e.look,
                ageOffset: o - state.age,
                rel: Math.max(60, e.rel),
                sexuality: e.sexuality,
              });
              const s = addLover(a);
              return (
                (e.rel = clamp(e.rel + 10)),
                screen.classList.remove("open"),
                say(
                  FL_I18N.L("DRUGS_I_ASKED_OUT_MY_AND", { TO_LOWER_CASE: Je(e).n.toLowerCase(), T: t, VALUE: "f" === e.g ? "she" : "he" }),
                ),
                notice(
                  FL_I18N.L("RELATIONSHIPS_AND_LOVE_IS_IN_THE_AIR"),
                  FL_I18N.L("DRUGS_SAID_YES_YOU_RE_DATING", { T: t, S: s || "" }),
                  null,
                  !0,
                )
              );
            }
            ot(e, t, FL_I18N.L("WAR_AND_ASKED_OUT"));
          })(s, l, n),
        hookup: () =>
          (function (e, t, o) {
            if (tt(e) && e.rel >= 35 && chance(romanceOdds(e, { base: 0.5, rel: e.rel })))
              return (
                (e.rel = clamp(e.rel + rint(3, 8))),
                screen.classList.remove("open"),
                say(FL_I18N.L("DRUGS_I_HOOKED_UP_WITH_MY", { TO_LOWER_CASE: Je(e).n.toLowerCase(), T: t })),
                safeSexCard(
                  {
                    first: e.first,
                    last: e.last,
                    g: e.g,
                    look: e.look,
                    ageOffset: o - state.age,
                    sexuality: e.sexuality,
                    looks: e.looks ?? rint(20, 90),
                  },
                  (state.lovers || []).find((e) => e.main),
                )
              );
            ot(e, t, FL_I18N.L("WAR_AND_TRIED_TO_HOOK_UP_WITH"));
          })(s, l, n),
      };
    sList.querySelectorAll("[data-a]").forEach(
      (e) =>
        (e.onclick = () => {
          const t = e.dataset.a;
          return (
            play("choice"),
            p[t]
              ? p[t]()
              : "insult" === t && "guard" === s.k && chance(0.2)
                ? ((s.rel = clamp(s.rel - 15)),
                  (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                  hurt(),
                  renderStats(),
                  say(FL_I18N.L("DRUGS_I_INSULTED_MY_CARTEL_GUARD", { L: l, VALUE: "f" === s.g ? "she" : "he" })),
                  screen.classList.remove("open"),
                  notice(
                    FL_I18N.L("DRUGS_BAD_IDEA"),
                    FL_I18N.L("DRUGS_DOESN_T_TAKE_INSULTS_YOU", { FIRST: s.first }),
                    null,
                    !0,
                  ))
                : void parentAction(s, t, c, u)
          );
        }),
    );
  }
  const tt = (e) => (
    (e.sexuality ??= chance(0.85) ? FL_I18N.L("WAR_AND_STRAIGHT") : any([FL_I18N.L("WAR_AND_GAY"), FL_I18N.L("WAR_AND_BISEXUAL")])),
    "Straight" === e.sexuality ? e.g !== PG() : "Gay" !== e.sexuality || e.g === PG()
  );
  function ot(t, o, a) {
    const s = "f" === t.g ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
    (t.rel = clamp(t.rel - rint(25, 40))),
      (t.quit = !0),
      screen.classList.remove("open"),
      say(FL_I18N.L("DRUGS_I_MY_AND_GOT_ANGRY", { A: a, TO_LOWER_CASE: Je(t).n.toLowerCase(), O: o, TO_LOWER_CASE_2: s.toLowerCase() })),
      jCard({
        tag: Je(t).n,
        person: { ...Qe(t), mood: "angry" },
        iconSrc: e("1f621"),
        title: FL_I18N.L("LIFE_EVENTS_REJECTED"),
        lead: FL_I18N.L("DRUGS_I_WORK_FOR_YOU_THAT", { S: s, TO_LOWER_CASE: A() ? A().n.toLowerCase() : "operation", TO_LOWER_CASE_2: s.toLowerCase() }),
        ok: () => {},
      });
  }
  function at(t) {
    const r = a(),
      n = W(t.k),
      l = G[t.k] || 6,
      c = [];
    n < l &&
      c.push([
        FL_I18N.L("DRUGS_HIRE_ONE_A_YEAR", { O: o(t.pay) }),
        () => {
          if (state.money < t.pay)
            return ee(
              FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
              FL_I18N.L("DRUGS_YOU_NEED_UP_FRONT_FOR", { O: o(t.pay) }),
              e("1f4b8"),
              Xe,
            );
          s(t.pay), (r.workers[t.k] = n + 1), (r.paidYear = state.age + 1), i("coins-change.mp3", 0.6);
          const a = We()
            .filter((e) => e.k === t.k)
            .pop();
          say(FL_I18N.L("DRUGS_I_HIRED_AS_A_FOR", { FIRST: a.first, LAST: a.last, TO_LOWER_CASE: t.n.toLowerCase() })),
            jCard({
              tag: FL_I18N.L("MINING_AND_WORKERS"),
              person: Qe(a),
              iconSrc: t.ico,
              title: FL_I18N.L("CRIME_AND_HIRED"),
              lead: FL_I18N.L("DRUGS_STARTS_TODAY_AS_YOUR_NEW", { FIRST: a.first, LAST: a.last, VE: Ve(a), TO_LOWER_CASE: t.n.toLowerCase() }),
              ok: Xe,
            });
        },
      ]),
      n &&
        c.push([
          FL_I18N.L("DRUGS_FIRE_ONE"),
          () => {
            (r.workers[t.k] = n - 1),
              say(FL_I18N.L("DRUGS_I_FIRED_A", { TO_LOWER_CASE: t.n.toLowerCase() })),
              chance(0.1) && K(10),
              ee(
                FL_I18N.L("WAR_AND_FIRED"),
                FL_I18N.L("DRUGS_ONE_OF_YOUR_S_IS", { TO_LOWER_CASE: t.n.toLowerCase(), VALUE: chance(0.3) ? " They didn't look happy about it." : "" }),
                t.ico,
                Xe,
              );
          },
        ]);
    const d = n < l ? Ue(t) : null;
    jCard({
      tag: FL_I18N.L("MINING_AND_WORKERS"),
      ...(d
        ? {
            person: {
              name: `${d.first} ${d.last}`,
              look: d.look,
              g: d.g,
              age: d.age,
              mood: "guard" === t.k ? "sad" : "happy",
            },
          }
        : {}),
      iconSrc: t.ico,
      title: t.n,
      close: Xe,
      lead: d ? FL_I18N.L("DRUGS_WANTS_THE_JOB", { FIRST: d.first, LAST: d.last, AGE: d.age, D: t.d }) : t.d,
      rows: [
        [FL_I18N.L("JOBS_AND_SALARY_2"), FL_I18N.L("DRUGS_A_YEAR", { O: o(t.pay) })],
        [FL_I18N.L("CRIME_AND_HIRED"), `${n} of ${l}`],
      ],
      choices: c,
    });
  }
  function st() {
    const t = a();
    (t.lowYear = state.age),
      (t.heat = Math.max(0, t.heat - rint(10, 20))),
      say(FL_I18N.L("DRUGS_I_DECIDED_TO_LAY_LOW")),
      ee(
        FL_I18N.L("COUNTERFEIT_LAYING_LOW"),
        FL_I18N.L("DRUGS_YOU_SHUT_THE_LAB_DOWN"),
        e("1f576-fe0f"),
      );
  }
  function rt() {
    jCard({
      tag: FL_I18N.L("DRUG_USE_DRUGS"),
      iconSrc: e("1f525"),
      title: FL_I18N.L("DRUGS_DESTROY_EVERYTHING_2"),
      close: X,
      lead: FL_I18N.L("DRUGS_ALL_YOUR_PRODUCT_GOES_IN"),
      choices: [
        [
          FL_I18N.L("DRUGS_BURN_IT"),
          () => {
            const t = a();
            (t.stash = {}),
              (t.heat = Math.max(0, t.heat - 10)),
              i("a16_sndFlashlightOn.wav", 0.6),
              say(FL_I18N.L("DRUGS_I_BURNED_MY_WHOLE_DRUG")),
              ee(FL_I18N.L("CLIQUES_BURNED"), FL_I18N.L("DRUGS_IT_ALL_GOES_UP_IN"), e("1f525"));
          },
        ],
        [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), X],
      ],
    });
  }
  function it() {
    jCard({
      tag: FL_I18N.L("DRUG_USE_DRUGS"),
      iconSrc: "jobev/flag-white.png",
      title: FL_I18N.L("COUNTERFEIT_GIVE_UP"),
      close: X,
      lead: FL_I18N.L("DRUGS_YOU_LL_WALK_AWAY_FROM"),
      choices: [
        [
          FL_I18N.L("MILEV_RESCUESWIMMERS_GET_OUT"),
          () => {
            const e = a().heat;
            (state.drugEmpire = null),
              (a().heat = e),
              say(FL_I18N.L("DRUGS_I_GOT_OUT_OF_THE")),
              screen.classList.remove("open"),
              notice(FL_I18N.L("MAFIA_OUT"), FL_I18N.L("DRUGS_YOU_WALK_AWAY_FROM_THE"), null, !0);
          },
        ],
        [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), X],
      ],
    });
  }
  function nt() {
    const e = J.filter((e) => e !== a().alias)
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);
    jCard({
      tag: FL_I18N.L("DRUG_USE_DRUGS"),
      iconSrc: "jobev/disguise-mask.png",
      title: FL_I18N.L("COUNTERFEIT_RENAME"),
      close: X,
      lead: FL_I18N.L("COUNTERFEIT_WHAT_SHOULD_THE_STREET_CALL"),
      choices: e.map((e) => [
        e,
        () => {
          (a().alias = e), X();
        },
      ]),
    });
  }
  const lt = [
      FL_I18N.L("DRUGS_THE_SOUTHSIDE_KINGS"),
      FL_I18N.L("DRUGS_LOS_CUERVOS"),
      FL_I18N.L("DRUGS_THE_IVANOV_BROTHERS"),
      FL_I18N.L("DRUGS_THE_DOCK_STREET_CREW"),
      FL_I18N.L("DRUGS_THE_BLACK_LOTUS_GANG"),
      FL_I18N.L("DRUGS_THE_HILL_BOYS"),
      FL_I18N.L("DRUGS_THE_VIPER_SYNDICATE"),
      FL_I18N.L("DRUGS_THE_EASTGATE_MOB"),
      FL_I18N.L("DRUGS_THE_RED_HAND"),
      FL_I18N.L("DRUGS_LOS_LOBOS_NEGROS"),
    ],
    ct = [
      {
        t: FL_I18N.L("DRUGS_RIVAL_RAID"),
        i: "1f52b",
        d: 'Men from {rival} kick in the door of your {lab}. "Everything you\'ve got. Now."',
        c: [
          {
            l: FL_I18N.L("KID_EVENTS_FIGHT_BACK"),
            f: 1,
            p: 0.3,
            w: { heat: 6 },
            wt: FL_I18N.L("DRUGS_YOU_AND_YOUR_CREW_FIGHT"),
            x: { stash: -1, health: -30, kill: 1, die: 0.08 },
            xt: FL_I18N.L("DRUGS_THEY_OVERPOWER_YOU_BEAT_YOU"),
          },
          { l: FL_I18N.L("KID_SOCIAL_HAND_IT_OVER"), w: { stash: -1 }, wt: FL_I18N.L("DRUGS_YOU_HAND_OVER_EVERYTHING_THEY") },
          {
            l: FL_I18N.L("SCHOOL_EVENTS_RUN"),
            p: 0.7,
            w: { stash: -1, supply: -0.5 },
            wt: FL_I18N.L("DRUGS_YOU_GET_OUT_THE_BACK"),
            x: { stash: -1, health: -20, kill: 1 },
            xt: FL_I18N.L("DRUGS_THEY_CATCH_YOU_IN_THE"),
          },
        ],
      },
      {
        t: "Drive-By",
        i: "1f52b",
        d: "A car from {rival} rolls past your {lab} and opens fire.",
        c: [
          {
            l: FL_I18N.L("MILEV_GENERAL_RETURN_FIRE"),
            f: 1,
            p: 0.4,
            w: { heat: 10 },
            wt: FL_I18N.L("DRUGS_YOU_SHOOT_BACK_AND_THE"),
            x: { health: -35, kill: 1, heat: 12, die: 0.08 },
            xt: FL_I18N.L("DRUGS_YOU_CATCH_A_BULLET_BEFORE"),
          },
          {
            l: FL_I18N.L("DRUGS_HIT_THE_FLOOR"),
            p: 0.8,
            w: { heat: 6, supply: -0.2 },
            wt: FL_I18N.L("DRUGS_YOU_LIE_FLAT_UNTIL_IT"),
            x: { health: -20, kill: 1 },
            xt: FL_I18N.L("DRUGS_A_STRAY_BULLET_FINDS_SOMEONE"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_ROBBED_ON_THE_ROAD"),
        i: "1f697",
        w: 1,
        d: "{w} was robbed by {rival} while moving product across town.",
        s: 1,
        c: [
          {
            l: FL_I18N.L("DRUGS_GO_GET_IT_BACK"),
            f: 1,
            p: 0.4,
            w: { rel: 10 },
            wt: "You track them down and take it all back. {w} won't forget that.",
            x: { stash: -0.3, health: -25, kill: "w", die: 0.05 },
            xt: "It turns into a gunfight, and {w} doesn't make it.",
          },
          { l: FL_I18N.L("INVEST_WRITE_IT_OFF"), w: { stash: -0.3, rel: -5 }, wt: FL_I18N.L("DRUGS_YOU_EAT_THE_LOSS") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_TURF_WAR"),
        i: "1f5fa-fe0f",
        d: "{rival} says your dealers are working their corners.",
        c: [
          {
            l: FL_I18N.L("MILEV_RANGERS_PUSH_BACK"),
            f: 1,
            p: 0.45,
            w: { money: 9e3, heat: 8 },
            wt: FL_I18N.L("DRUGS_YOUR_CREW_TAKES_OVER_THEIR"),
            x: { kill: 1, heat: 12 },
            xt: FL_I18N.L("DRUGS_THEY_PUSH_HARDER_ONE_OF"),
          },
          { l: FL_I18N.L("POLICE_EVENTS_PAY_THEM_OFF"), w: { money: -5e3 }, wt: FL_I18N.L("DRUGS_YOU_PAY_THEM_TO_LOOK") },
          { l: FL_I18N.L("DRUGS_PULL_BACK"), w: { money: -3e3 }, wt: FL_I18N.L("DRUGS_YOU_GIVE_UP_THE_CORNERS") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_KIDNAPPED"),
        i: "1f6a8",
        w: 1,
        d: "{rival} grabbed {w} off the street. They want money, or {he} dies.",
        c: [
          {
            l: FL_I18N.L("DRUGS_PAY_THE_RANSOM"),
            w: { money: -2e4, rel: 25 },
            wt: "{w} comes home bruised but alive, and grateful.",
          },
          {
            l: "Go in and get {him}",
            f: 1,
            p: 0.35,
            w: { rel: 30, heat: 15 },
            wt: "You storm the place and get {w} out. Word spreads that you don't mess around.",
            x: { kill: "w", health: -30, die: 0.1 },
            xt: "It goes wrong. {w} is killed and you barely get out.",
          },
          { l: "Leave {him}", w: { kill: "w" }, wt: "You never see {w} again." },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_FIRE_BOMB"),
        i: "1f525",
        d: "Someone from {rival} throws a firebomb at your {lab} in the middle of the night.",
        c: [
          {
            l: FL_I18N.L("DRUGS_PUT_IT_OUT"),
            p: 0.7,
            w: { supply: -0.3 },
            wt: FL_I18N.L("DRUGS_YOU_PUT_IT_OUT_BUT"),
            x: { supply: -0.7, stash: -0.4, health: -15 },
            xt: FL_I18N.L("DRUGS_THE_FIRE_SPREADS_BEFORE_YOU"),
          },
          {
            l: FL_I18N.L("MILEV_RESCUESWIMMERS_GET_OUT"),
            w: { supply: -0.6, stash: -0.3, heat: 10 },
            wt: FL_I18N.L("DRUGS_YOU_GET_OUT_AND_WATCH"),
          },
        ],
      },
      {
        t: FL_I18N.L("MILEV_GENERAL_AMBUSH"),
        i: "1f52b",
        d: "The buyer at tonight's deal was a setup. Men from {rival} come out of the shadows.",
        s: 1,
        c: [
          {
            l: FL_I18N.L("DRUGS_SHOOT_YOUR_WAY_OUT"),
            f: 1,
            p: 0.4,
            w: { heat: 10 },
            wt: FL_I18N.L("DRUGS_YOU_BLAST_YOUR_WAY_OUT"),
            x: { stash: -0.5, health: -35, die: 0.12 },
            xt: FL_I18N.L("DRUGS_YOU_GET_SHOT_AND_THEY"),
          },
          {
            l: FL_I18N.L("DRUGS_DROP_THE_BAG_AND_RUN"),
            p: 0.8,
            w: { stash: -0.5 },
            wt: FL_I18N.L("DRUGS_YOU_DROP_THE_BAG_AND"),
            x: { stash: -0.5, health: -20 },
            xt: FL_I18N.L("DRUGS_YOU_GET_AWAY_BUT_NOT"),
          },
        ],
      },
      {
        t: FL_I18N.L("CRIME_AND_HITMAN"),
        i: "1f52b",
        d: "You hear {rival} put a price on your head. A man has been sitting outside your house for two days.",
        c: [
          {
            l: FL_I18N.L("MILEV_GENERAL_CONFRONT_HIM"),
            f: 1,
            p: 0.35,
            w: { heat: 8 },
            wt: FL_I18N.L("DRUGS_YOU_AND_YOUR_GUARDS_GET"),
            x: { health: -45, die: 0.2 },
            xt: FL_I18N.L("DRUGS_HE_WAS_READY_FOR_YOU"),
          },
          {
            l: FL_I18N.L("LIFE_AND_SNEAK_OUT_THE_BACK"),
            p: 0.65,
            w: { money: -4e3 },
            wt: FL_I18N.L("DRUGS_YOU_MOVE_TO_A_MOTEL"),
            x: { health: -30, die: 0.08 },
            xt: FL_I18N.L("DRUGS_HE_SPOTS_YOU_IN_THE"),
          },
          { l: "Pay {rival} off", w: { money: -25e3 }, wt: FL_I18N.L("DRUGS_MONEY_TALKS_THE_CAR_IS") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_TRUCE"),
        i: "1f91d",
        d: "{rival} sends a message: they want a truce. Your territory, their territory.",
        c: [
          { l: FL_I18N.L("MILEV_RANGERS_ACCEPT"), w: { heat: -5 }, wt: FL_I18N.L("DRUGS_YOU_SHAKE_ON_IT_THINGS") },
          {
            l: FL_I18N.L("MILEV_GENERAL_REFUSE"),
            p: 0.6,
            w: { money: 6e3 },
            wt: FL_I18N.L("DRUGS_YOU_KEEP_SELLING_WHEREVER_YOU"),
            x: { kill: 1 },
            xt: FL_I18N.L("DRUGS_THEY_DIDN_T_TAKE_IT"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_DEFECTOR"),
        i: "1f9ea",
        d: "A cook from {rival} wants to switch sides and bring his recipes with him.",
        c: [
          {
            l: FL_I18N.L("DRUGS_TAKE_HIM_IN"),
            p: 0.75,
            w: { know: 15 },
            wt: FL_I18N.L("DRUGS_HE_TEACHES_YOU_A_FEW"),
            x: { heat: 15, stash: -0.3 },
            xt: "He was a spy. He robs you and runs back to {rival}.",
          },
          { l: FL_I18N.L("LIFE1900_SEND_HIM_AWAY"), w: {}, wt: FL_I18N.L("DRUGS_YOU_DON_T_TRUST_HIM") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_RIVAL_LAB_EXPLODES"),
        i: "1f4a5",
        d: "A lab run by {rival} blew up last night. Their customers are looking for a new supplier.",
        c: [
          { l: FL_I18N.L("DRUGS_TAKE_THEIR_CUSTOMERS"), w: { money: 12e3, heat: 6 }, wt: FL_I18N.L("DRUGS_BUSINESS_BOOMS") },
          {
            l: FL_I18N.L("MILEV_GENERAL_STAY_OUT_OF_IT"),
            w: { heat: -3 },
            wt: FL_I18N.L("DRUGS_EVERYONE_S_WATCHING_THAT_NEIGHBORHOOD"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_RIVAL_WANTS_TO_MERGE"),
        i: "1f91d",
        tier: 1,
        d: "A small-time dealer from {rival} wants to bring his people over to you.",
        c: [
          {
            l: FL_I18N.L("DRUGS_BUY_HIM_OUT"),
            w: { money: -15e3, hire: "dealer" },
            wt: FL_I18N.L("DRUGS_YOU_PAY_HIM_OFF_AND"),
          },
          { l: FL_I18N.L("KID_EVENTS_SAY_NO_2"), w: {}, wt: FL_I18N.L("DRUGS_HE_SHRUGS_AND_LEAVES") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_NOSY_COP"),
        i: "1f46e",
        d: 'A detective has been asking about "{alias}" around town.',
        c: [
          {
            l: FL_I18N.L("DRUGS_BRIBE_HIM"),
            p: 0.7,
            w: { money: -1e4, heat: -15 },
            wt: FL_I18N.L("DRUGS_HE_TAKES_THE_MONEY_AND"),
            x: { money: -1e4, heat: 20 },
            xt: FL_I18N.L("DRUGS_HE_TAKES_THE_MONEY_AND_2"),
          },
          { l: FL_I18N.L("COUNTERFEIT_LAY_LOW"), w: { heat: -8, money: -3e3 }, wt: FL_I18N.L("DRUGS_YOU_SHUT_THINGS_DOWN_FOR") },
          { l: FL_I18N.L("CHURCH_IGNORE_HIM"), w: { heat: 10 }, wt: FL_I18N.L("DRUGS_HE_KEEPS_DIGGING") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_THE_SMELL"),
        i: "1f3e0",
        d: "A neighbor is complaining about a chemical smell coming from your {lab}.",
        c: [
          {
            l: FL_I18N.L("POLICE_EVENTS_PAY_THEM_OFF"),
            w: { money: -2e3, heat: -4 },
            wt: FL_I18N.L("DRUGS_AN_ENVELOPE_OF_CASH_AND"),
          },
          {
            l: FL_I18N.L("DRUGS_THREATEN_THEM"),
            p: 0.6,
            w: { heat: -2 },
            wt: FL_I18N.L("DRUGS_THEY_SUDDENLY_CAN_T_SMELL"),
            x: { heat: 18 },
            xt: FL_I18N.L("DRUGS_THEY_CALL_THE_COPS_INSTEAD"),
          },
          { l: FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), w: { heat: 8 }, wt: FL_I18N.L("DRUGS_THEY_KEEP_COMPLAINING") },
        ],
      },
      {
        t: FL_I18N.L("CARTEL_PULLED_OVER"),
        i: "1f6a8",
        s: 1,
        d: FL_I18N.L("DRUGS_YOU_GET_PULLED_OVER_WITH"),
        c: [
          {
            l: FL_I18N.L("WALMART_ROLE_STAY_CALM"),
            p: 0.7,
            w: {},
            wt: FL_I18N.L("DRUGS_HE_GIVES_YOU_A_WARNING"),
            x: { stash: -0.3, arrest: FL_I18N.L("CRIME_AND_DRUG_TRAFFICKING") },
            xt: FL_I18N.L("DRUGS_HE_ASKS_TO_LOOK_IN"),
          },
          {
            l: FL_I18N.L("MILEV_DELTA_FLOOR_IT"),
            p: 0.45,
            w: { heat: 15 },
            wt: FL_I18N.L("DRUGS_YOU_LOSE_HIM_IN_TRAFFIC"),
            x: { stash: -0.3, arrest: FL_I18N.L("CRIME_AND_DRUG_TRAFFICKING") },
            xt: FL_I18N.L("DRUGS_YOU_CRASH_INTO_A_MAILBOX"),
          },
          {
            l: FL_I18N.L("DRUGS_OFFER_A_BRIBE"),
            p: 0.55,
            w: { money: -3e3 },
            wt: FL_I18N.L("DRUGS_HE_POCKETS_THE_CASH"),
            x: { stash: -0.3, arrest: FL_I18N.L("CRIME_AND_DRUG_TRAFFICKING") },
            xt: FL_I18N.L("DRUGS_HE_WAS_NOT_THAT_KIND"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_POSSIBLE_RAT"),
        i: "1f42d",
        w: 1,
        d: "{w} has been seen talking to a detective.",
        c: [
          {
            l: "Confront {him}",
            p: 0.5,
            w: { rel: -10 },
            wt: FL_I18N.L("DRUGS_IT_WAS_MY_COUSIN_TURNS"),
            x: { heat: 20, fire: 1 },
            xt: "{w} panics and disappears. You have a feeling you'll hear from the cops.",
          },
          { l: "Fire {him}", w: { fire: 1, heat: 5 }, wt: "You let {w} go. Better safe than sorry." },
          {
            l: FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
            p: 0.5,
            w: {},
            wt: FL_I18N.L("DRUGS_NOTHING_COMES_OF_IT"),
            x: { heat: 25 },
            xt: FL_I18N.L("DRUGS_IT_WASN_T_NOTHING"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_DRUG_DOGS"),
        i: "1f415",
        s: 1,
        d: FL_I18N.L("DRUGS_A_PACKAGE_OF_YOUR_PRODUCT"),
        c: [{ l: FL_I18N.L("INVEST_WRITE_IT_OFF"), w: { stash: -0.2, heat: 5 }, wt: FL_I18N.L("DRUGS_THAT_PACKAGE_IS_GONE") }],
      },
      {
        t: FL_I18N.L("DRUGS_WIRETAP"),
        i: "1f4de",
        d: FL_I18N.L("DRUGS_WORD_IS_THE_DEA_MIGHT"),
        c: [
          { l: FL_I18N.L("DRUGS_GET_BURNER_PHONES"), w: { money: -3e3, heat: -10 }, wt: FL_I18N.L("DRUGS_FRESH_PHONES_FOR_EVERYONE") },
          {
            l: FL_I18N.L("DRUGS_IT_S_NOTHING"),
            p: 0.5,
            w: {},
            wt: FL_I18N.L("DRUGS_IT_WAS_NOTHING"),
            x: { heat: 18 },
            xt: FL_I18N.L("DRUGS_IT_WAS_SOMETHING"),
          },
        ],
      },
      {
        t: FL_I18N.L("AVATAR_AND_HELICOPTER"),
        i: "1f681",
        d: "A police helicopter has been circling over your {lab} all week.",
        c: [
          { l: FL_I18N.L("WW_KEEP_YOUR_HEAD_DOWN"), w: { heat: 5 }, wt: FL_I18N.L("DRUGS_IT_EVENTUALLY_GOES_AWAY") },
          {
            l: FL_I18N.L("DRUGS_MOVE_THE_PRODUCT"),
            w: { money: -4e3, heat: -5 },
            wt: FL_I18N.L("DRUGS_YOU_MOVE_EVERYTHING_TO_A"),
          },
        ],
      },
      {
        t: FL_I18N.L("JOBS_INSPECTOR"),
        i: "1f4cb",
        tier: 1,
        d: 'A building inspector shows up at your {lab} for a "routine check."',
        c: [
          {
            l: FL_I18N.L("DRUGS_BRIBE_HIM"),
            p: 0.75,
            w: { money: -8e3 },
            wt: FL_I18N.L("DRUGS_EVERYTHING_IS_UP_TO_CODE"),
            x: { heat: 25 },
            xt: FL_I18N.L("DRUGS_HE_REPORTS_YOU"),
          },
          {
            l: FL_I18N.L("DRUGS_LET_HIM_IN"),
            p: 0.4,
            w: {},
            wt: FL_I18N.L("DRUGS_HE_SOMEHOW_DOESN_T_NOTICE"),
            x: { heat: 30 },
            xt: FL_I18N.L("DRUGS_HE_NOTICES_EVERYTHING"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_IN_THE_NEWS"),
        i: "1f4f0",
        d: 'The local paper ran a story about a dealer called "{alias}" taking over the city.',
        c: [
          { l: FL_I18N.L("DRUGS_ENJOY_THE_FAME"), w: { heat: 10, money: 5e3 }, wt: FL_I18N.L("DRUGS_CUSTOMERS_WANT_TO_BUY_FROM") },
          { l: FL_I18N.L("DRUGS_CHANGE_YOUR_ALIAS"), w: { heat: -6 }, wt: FL_I18N.L("DRUGS_YOU_GO_BY_SOMETHING_ELSE") },
        ],
      },
      {
        t: FL_I18N.L("JOBS_LAWYER"),
        i: "2696-fe0f",
        tier: 1,
        d: FL_I18N.L("DRUGS_A_SHARP_DEFENSE_LAWYER_OFFERS"),
        c: [
          { l: FL_I18N.L("DRUGS_HIRE_HIM"), w: { money: -25e3, heat: -10 }, wt: FL_I18N.L("DRUGS_HE_MAKES_SOME_CALLS_THINGS") },
          { l: FL_I18N.L("KID_EVENTS_NO_THANKS"), w: {}, wt: FL_I18N.L("DRUGS_YOU_LL_TAKE_YOUR_CHANCES") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_BANK_QUESTIONS"),
        i: "1f3e6",
        d: FL_I18N.L("DRUGS_YOUR_BANK_IS_ASKING_WHERE"),
        c: [
          {
            l: FL_I18N.L("DRUGS_SPLIT_UP_THE_DEPOSITS"),
            w: { money: -2e3, heat: -4 },
            wt: FL_I18N.L("DRUGS_SMALLER_DEPOSITS_MORE_BANKS_ANNOYING"),
          },
          {
            l: FL_I18N.L("MILEV_GREENBERETS_MAKE_SOMETHING_UP"),
            p: 0.6,
            w: {},
            wt: FL_I18N.L("DRUGS_THEY_BUY_IT"),
            x: { heat: 15 },
            xt: FL_I18N.L("DRUGS_THEY_FILE_A_REPORT"),
          },
        ],
      },
      {
        t: FL_I18N.L("MAFIA_LAUNDROMAT"),
        i: "1f9fa",
        tier: 1,
        d: FL_I18N.L("DRUGS_A_LAUNDROMAT_OWNER_OFFERS_TO"),
        c: [
          { l: FL_I18N.L("ACTING_TAKE_THE_DEAL"), w: { money: -12e3, heat: -12 }, wt: FL_I18N.L("DRUGS_YOUR_MONEY_LOOKS_A_LOT") },
          { l: FL_I18N.L("WAR_AND_NO"), w: {}, wt: FL_I18N.L("DRUGS_YOU_KEEP_YOUR_CASH_WHERE") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_SKIMMING"),
        i: "1f4b0",
        w: 1,
        s: 1,
        d: "You catch {w} skimming product.",
        c: [
          { l: "Fire {him}", w: { fire: 1 }, wt: "{w} is gone." },
          { l: "Rough {him} up", w: { rel: -30, heat: 3 }, wt: "{w} won't do that again." },
          { l: FL_I18N.L("MILEV_DELTA_LET_IT_SLIDE"), w: { stash: -0.1, rel: 5 }, wt: "{w} keeps skimming, but likes you more." },
        ],
      },
      {
        t: FL_I18N.L("LIFE1900_RAISE"),
        i: "1f4b5",
        w: 1,
        d: '{w} wants a raise. "I\'m risking prison for you."',
        c: [
          { l: "Give {him} a raise", w: { money: -8e3, rel: 15 }, wt: "{w} is happy." },
          {
            l: FL_I18N.L("KID_EVENTS_SAY_NO_2"),
            p: 0.5,
            w: { rel: -10 },
            wt: "{w} grumbles but stays.",
            x: { fire: 1 },
            xt: "{w} quits.",
          },
        ],
      },
      {
        t: FL_I18N.L("22B_NIGHTLIFE_OVERDOSE"),
        i: "1f3e5",
        w: 1,
        d: "{w} overdosed on your own product.",
        c: [
          {
            l: "Take {him} to the hospital",
            p: 0.8,
            w: { money: -6e3, heat: 8, rel: 15 },
            wt: "{w} pulls through. The doctors ask questions.",
            x: { kill: "w", heat: 10 },
            xt: FL_I18N.L("DRUGS_IT_WAS_TOO_LATE"),
          },
          {
            l: "Leave {him}",
            p: 0.3,
            w: { rel: -40 },
            wt: "{w} wakes up and finds out you left {him} there.",
            x: { kill: "w" },
            xt: "{w} never wakes up.",
          },
        ],
      },
      {
        t: FL_I18N.L("SCHOOL_EVENTS_LAB_ACCIDENT"),
        i: "1f9ea",
        w: 1,
        tier: 0,
        d: "{w} spilled chemicals and got badly burned.",
        c: [
          {
            l: FL_I18N.L("DRUGS_PAY_FOR_A_DOCTOR"),
            w: { money: -5e3, rel: 10 },
            wt: "A doctor who doesn't ask questions patches {him} up.",
          },
          { l: "Tell {him} to tough it out", w: { rel: -20 }, wt: "{w} is in a lot of pain." },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_CREW_FIGHT"),
        i: "1f94a",
        w: 1,
        d: "{w} got into a fistfight with another member of your crew.",
        c: [
          { l: "Fire {w}", w: { fire: 1 }, wt: "You fire {w}." },
          { l: FL_I18N.L("WORK_EVENTS_BREAK_IT_UP"), w: { rel: -5 }, wt: FL_I18N.L("DRUGS_YOU_GET_BETWEEN_THEM") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_WANTS_OUT"),
        i: "1f6aa",
        w: 1,
        d: "{w} says {he}'s done. {He} wants out of the business.",
        c: [
          { l: "Let {him} go", w: { fire: 1 }, wt: "{w} walks away." },
          {
            l: "Threaten {him}",
            p: 0.6,
            w: { rel: -25 },
            wt: "{w} decides to stay.",
            x: { fire: 1, heat: 15 },
            xt: "{w} leaves anyway, and {he} knows everything.",
          },
        ],
      },
      {
        t: FL_I18N.L("NAME_FAMILY_FRIEND_OF_A_FRIEND"),
        i: "1f9d1",
        w: 1,
        d: "{w} has a friend who wants to sell for you.",
        c: [
          { l: FL_I18N.L("DRUGS_HIRE_THEM"), w: { hire: "dealer" }, wt: FL_I18N.L("DRUGS_YOUR_NEW_DEALER_IS_ON") },
          { l: FL_I18N.L("DRUGS_NO_MORE_PEOPLE"), w: {}, wt: FL_I18N.L("DRUGS_YOU_KEEP_THE_CREW_SMALL") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_ENGAGED"),
        i: "1f48d",
        w: 1,
        d: "{w} just got engaged and invited you to the party.",
        c: [
          { l: FL_I18N.L("DRUGS_GO_AND_BRING_A_GIFT"), w: { money: -2e3, rel: 15 }, wt: FL_I18N.L("DRUGS_YOU_HAVE_A_GREAT_TIME") },
          { l: FL_I18N.L("MILEV_GENERAL_SKIP_IT"), w: { rel: -8 }, wt: "{w} notices." },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_WANTED"),
        i: "1f6a8",
        w: 1,
        d: "{w} robbed a liquor store on the side, and now the cops are looking for {him}.",
        c: [
          { l: "Hide {him}", w: { heat: 15, rel: 15 }, wt: "{w} hides out at your place." },
          { l: "Cut {him} loose", w: { fire: 1, heat: 5 }, wt: "{w} is on {his} own." },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_BIG_MOUTH"),
        i: "1f5e3-fe0f",
        w: 1,
        d: '{w} has been bragging about working for "{alias}" at the bar.',
        c: [
          { l: "Warn {him}", w: { rel: -5, heat: 4 }, wt: "{w} promises to shut up." },
          { l: "Fire {him}", w: { fire: 1 }, wt: FL_I18N.L("DRUGS_LOOSE_LIPS_SINK_SHIPS") },
        ],
      },
      {
        t: FL_I18N.L("CRIME_AND_LOYAL"),
        i: "1f4aa",
        w: 1,
        d: "{w} took a beating from {rival} rather than give up your name.",
        c: [
          { l: "Give {him} a bonus", w: { money: -5e3, rel: 25 }, wt: "{w} will follow you anywhere." },
          { l: FL_I18N.L("FAMILY_EVENTS_SAY_THANKS"), w: { rel: 8 }, wt: "{w} nods." },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_BULK_BUYER"),
        i: "1f4bc",
        s: 1,
        d: FL_I18N.L("DRUGS_A_BUYER_FROM_OUT_OF"),
        c: [
          {
            l: FL_I18N.L("DRUGS_SELL_TO_HIM"),
            p: 0.88,
            w: { sell: [0.5, 0.8] },
            wt: FL_I18N.L("DRUGS_CASH_IN_A_GYM_BAG"),
            x: { stash: -0.5, arrest: FL_I18N.L("CRIME_AND_DRUG_TRAFFICKING") },
            xt: FL_I18N.L("DRUGS_HE_WAS_A_FEDERAL_AGENT"),
          },
          { l: FL_I18N.L("MILEV_GREENBERETS_PASS"), w: {}, wt: FL_I18N.L("DRUGS_TOO_GOOD_TO_BE_TRUE") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_MYSTERY_BUYER"),
        i: "1f575-fe0f",
        s: 1,
        d: FL_I18N.L("DRUGS_SOMEONE_YOU_VE_NEVER_MET"),
        c: [
          {
            l: FL_I18N.L("MILEV_GREENBERETS_TAKE_IT"),
            p: 0.65,
            w: { sell: [1, 1.2] },
            wt: FL_I18N.L("DRUGS_IT_WAS_REAL_YOU_SELL"),
            x: { stash: -1, arrest: FL_I18N.L("CRIME_AND_DRUG_TRAFFICKING") },
            xt: FL_I18N.L("DRUGS_IT_WAS_A_STING"),
          },
          { l: FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"), w: {}, wt: FL_I18N.L("DRUGS_YOUR_GUT_SAYS_NO") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_PRICE_GOUGING"),
        i: "1f4b8",
        d: FL_I18N.L("DRUGS_YOUR_SUPPLIER_DOUBLED_HIS_PRICES"),
        c: [
          { l: FL_I18N.L("WORK_EVENTS_PAY_IT"), w: { money: -5e3, supply: 0.3 }, wt: FL_I18N.L("DRUGS_YOU_STOCK_UP_ANYWAY") },
          {
            l: FL_I18N.L("FIGHT_EVENTS_FIND_SOMEONE_ELSE"),
            p: 0.6,
            w: {},
            wt: FL_I18N.L("DRUGS_YOU_FIND_A_CHEAPER_GUY"),
            x: { supply: -0.3 },
            xt: FL_I18N.L("DRUGS_NOBODY_ELSE_HAS_ANY_YOU"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_BAD_BATCH"),
        i: "1f92e",
        s: 1,
        d: FL_I18N.L("DRUGS_SOME_OF_YOUR_CUSTOMERS_GOT"),
        c: [
          { l: FL_I18N.L("DRUGS_PULL_IT_OFF_THE_STREET"), w: { stash: -0.4, heat: -3 }, wt: FL_I18N.L("DRUGS_YOU_TRASH_THE_BAD_STUFF") },
          {
            l: FL_I18N.L("WALMART_ROLE_SELL_IT_ANYWAY"),
            w: { heat: 15, money: 4e3 },
            wt: FL_I18N.L("DRUGS_PEOPLE_KEEP_GETTING_SICK_THE"),
          },
        ],
      },
      {
        t: FL_I18N.L("WORK_EVENTS_CELEBRITY_CUSTOMER"),
        i: "1f31f",
        s: 1,
        d: FL_I18N.L("DRUGS_A_FAMOUS_ACTOR_WANTS_A"),
        c: [
          {
            l: FL_I18N.L("LIFE_STAGES_DELIVER_IT_YOURSELF"),
            p: 0.8,
            w: { money: 15e3 },
            wt: FL_I18N.L("DRUGS_THEY_TIP_VERY_WELL"),
            x: { heat: 22 },
            xt: FL_I18N.L("DRUGS_PAPARAZZI_GOT_PHOTOS_OF_YOU"),
          },
          { l: FL_I18N.L("KID_EVENTS_SAY_NO_2"), w: {}, wt: FL_I18N.L("DRUGS_TOO_MUCH_ATTENTION") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_OLD_TEACHER"),
        i: "1f9d1-200d-1f3eb",
        d: FL_I18N.L("DRUGS_A_RETIRED_CHEMISTRY_TEACHER_IN"),
        c: [
          { l: FL_I18N.L("LIFE_AND_TAKE_LESSONS"), w: { money: -5e3, know: 15 }, wt: FL_I18N.L("DRUGS_HE_KNOWS_HIS_STUFF") },
          { l: FL_I18N.L("KID_EVENTS_NO_THANKS"), w: {}, wt: FL_I18N.L("DRUGS_YOU_LL_LEARN_FROM_BOOKS") },
        ],
      },
      {
        t: FL_I18N.L("SMUGGLING_NEW_SUPPLIER"),
        i: "1f69a",
        d: FL_I18N.L("DRUGS_A_TRUCKER_OFFERS_YOU_A"),
        c: [
          {
            l: FL_I18N.L("MILEV_GREENBERETS_BUY_IT"),
            p: 0.8,
            w: { money: -3e3, supply: 0.5 },
            wt: FL_I18N.L("DRUGS_GOOD_STUFF_AT_A_GOOD"),
            x: { money: -3e3, heat: 10 },
            xt: FL_I18N.L("DRUGS_THE_TRUCK_WAS_BEING_WATCHED"),
          },
          { l: FL_I18N.L("MILEV_GREENBERETS_PASS"), w: {}, wt: FL_I18N.L("DRUGS_NOT_WORTH_THE_RISK") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_LOST_SHIPMENT"),
        i: "1f4e6",
        d: FL_I18N.L("DRUGS_A_SHIPMENT_OF_YOUR_SUPPLIES"),
        c: [{ l: FL_I18N.L("INVEST_WRITE_IT_OFF"), w: { supply: -0.4 }, wt: FL_I18N.L("DRUGS_GONE") }],
      },
      {
        t: FL_I18N.L("DRUGS_BROKEN_EQUIPMENT"),
        i: "1f527",
        d: "Something broke in your {lab}.",
        c: [
          { l: FL_I18N.L("DRUGS_FIX_IT_PROPERLY"), w: { money: -4e3 }, wt: FL_I18N.L("DRUGS_GOOD_AS_NEW") },
          {
            l: FL_I18N.L("DRUGS_DUCT_TAPE_IT"),
            p: 0.6,
            w: {},
            wt: FL_I18N.L("DRUGS_IT_HOLDS_FOR_NOW"),
            x: { health: -15, supply: -0.2 },
            xt: FL_I18N.L("DRUGS_IT_FAILS_SPECTACULARLY_YOU_GET"),
          },
        ],
      },
      {
        t: FL_I18N.L("WALMART_ROLE_POWER_OUTAGE"),
        i: "1f50c",
        s: 1,
        d: FL_I18N.L("DRUGS_THE_POWER_WENT_OUT_FOR"),
        c: [{ l: FL_I18N.L("DRUGS_UGH"), w: { stash: -0.15 }, wt: FL_I18N.L("DRUGS_YOU_THROW_OUT_WHAT_SPOILED") }],
      },
      {
        t: FL_I18N.L("DRUGS_WORD_OF_MOUTH"),
        i: "1f3c6",
        d: "People say {alias} has the best product in the city.",
        c: [
          { l: FL_I18N.L("DRUGS_RAISE_YOUR_PRICES"), w: { money: 8e3, heat: 6 }, wt: FL_I18N.L("DRUGS_THEY_PAY_IT") },
          { l: FL_I18N.L("MILEV_GREENBERETS_KEEP_IT_QUIET"), w: { heat: -3 }, wt: FL_I18N.L("DRUGS_YOU_DON_T_NEED_THE") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_COLLEGE_KID"),
        i: "1f393",
        d: FL_I18N.L("DRUGS_A_COLLEGE_KID_WANTS_TO"),
        c: [
          { l: FL_I18N.L("DRUGS_HIRE_THEM"), w: { hire: "dealer" }, wt: FL_I18N.L("DRUGS_YOUR_NEW_DEALER_STARTS_THIS") },
          { l: FL_I18N.L("WAR_AND_NO"), w: {}, wt: FL_I18N.L("DRUGS_TOO_YOUNG_AND_TOO_DUMB") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_INVESTOR"),
        i: "1f4b0",
        tier: 1,
        d: FL_I18N.L("DRUGS_A_BUSINESSMAN_WANTS_TO_INVEST"),
        c: [
          { l: FL_I18N.L("DRUGS_TAKE_HIS_MONEY"), w: { money: 2e4, heat: 8 }, wt: FL_I18N.L("DRUGS_FREE_MONEY_FOR_NOW") },
          { l: FL_I18N.L("DRUGS_NO_PARTNERS"), w: {}, wt: FL_I18N.L("DRUGS_YOU_RUN_YOUR_OWN_BUSINESS") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_CAR_BREAK_IN"),
        i: "1f697",
        d: FL_I18N.L("DRUGS_SOMEONE_BROKE_INTO_YOUR_CAR"),
        c: [{ l: FL_I18N.L("DRUGS_UGH"), w: { money: -1500 }, wt: FL_I18N.L("DRUGS_LESSON_LEARNED") }],
      },
      {
        t: FL_I18N.L("MILEV_SEALS_FAMILY_VISIT"),
        i: "1f46a",
        d: FL_I18N.L("DRUGS_A_FAMILY_MEMBER_STOPPED_BY"),
        c: [
          {
            l: FL_I18N.L("DRUGS_MAKE_UP_A_STORY"),
            p: 0.65,
            w: {},
            wt: FL_I18N.L("DRUGS_IT_S_FOR_MY_SCIENCE"),
            x: { heat: 10, happy: -10 },
            xt: FL_I18N.L("DRUGS_THEY_DON_T_BELIEVE_YOU"),
          },
          { l: FL_I18N.L("MILEV_GENERAL_TELL_THE_TRUTH"), w: { heat: 5, happy: -5 }, wt: FL_I18N.L("DRUGS_THEY_AREN_T_HAPPY") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_BREAKDOWN_IN_THE_DESERT"),
        i: "1f699",
        tier: 0,
        max: 0,
        d: FL_I18N.L("DRUGS_YOUR_RV_BROKE_DOWN_IN"),
        c: [
          { l: FL_I18N.L("DRUGS_CALL_A_TOW"), w: { money: -1500, heat: 3 }, wt: FL_I18N.L("DRUGS_THE_TOW_DRIVER_GIVES_THE") },
          { l: FL_I18N.L("DRUGS_WALK_TO_TOWN"), w: { health: -12 }, wt: FL_I18N.L("DRUGS_IT_S_A_LONG_HOT") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_CARTEL_OFFER"),
        i: "1f4bc",
        tier: 2,
        d: FL_I18N.L("DRUGS_A_REAL_CARTEL_WANTS_TO"),
        c: [
          { l: FL_I18N.L("DRUGS_PARTNER_WITH_THEM"), w: { money: 6e4, heat: 12 }, wt: FL_I18N.L("DRUGS_THE_MONEY_IS_INCREDIBLE") },
          {
            l: FL_I18N.L("MILEV_GENERAL_REFUSE"),
            f: 1,
            p: 0.55,
            w: {},
            wt: FL_I18N.L("DRUGS_THEY_RESPECT_IT_FOR_NOW"),
            x: { kill: 1, health: -20, die: 0.05 },
            xt: FL_I18N.L("DRUGS_THEY_SEND_A_MESSAGE"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_VENTILATION_FAILURE"),
        i: "1f4a8",
        tier: 3,
        d: FL_I18N.L("DRUGS_THE_VENTILATION_IN_YOUR_SUPERLAB"),
        c: [
          { l: FL_I18N.L("DRUGS_EVACUATE"), w: { stash: -0.2 }, wt: FL_I18N.L("DRUGS_YOU_LOSE_THE_BATCH_BUT") },
          {
            l: FL_I18N.L("COWORKER_EVENTS_KEEP_WORKING"),
            p: 0.7,
            w: { money: 2e4 },
            wt: FL_I18N.L("DRUGS_YOU_FINISH_THE_BATCH_COUGHING"),
            x: { health: -35, kill: 1, die: 0.1 },
            xt: FL_I18N.L("DRUGS_PEOPLE_START_COLLAPSING"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_SMUGGLER"),
        i: "1f6a4",
        tier: 1,
        d: FL_I18N.L("DRUGS_A_SMUGGLER_HAS_A_CONTAINER"),
        c: [
          {
            l: FL_I18N.L("MILEV_GREENBERETS_BUY_IT"),
            p: 0.75,
            w: { money: -1e4, supply: 0.8 },
            wt: FL_I18N.L("DRUGS_A_WHOLE_CONTAINER"),
            x: { money: -1e4, heat: 20 },
            xt: FL_I18N.L("DRUGS_CUSTOMS_WAS_TRACKING_IT"),
          },
          { l: FL_I18N.L("MILEV_GREENBERETS_PASS"), w: {}, wt: FL_I18N.L("DRUGS_YOU_STICK_WITH_YOUR_USUAL") },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_JUNKIE"),
        i: "1f6aa",
        d: FL_I18N.L("DRUGS_A_JUNKIE_FOLLOWED_YOU_HOME"),
        c: [
          { l: FL_I18N.L("DRUGS_GIVE_HIM_SOME"), w: { heat: 4 }, wt: FL_I18N.L("DRUGS_HE_GOES_AWAY_HE_LL") },
          {
            l: FL_I18N.L("DRUGS_SCARE_HIM_OFF"),
            p: 0.7,
            w: {},
            wt: FL_I18N.L("DRUGS_HE_DOESN_T_COME_BACK"),
            x: { heat: 12 },
            xt: FL_I18N.L("DRUGS_HE_GOES_TO_THE_POLICE"),
          },
        ],
      },
      {
        t: FL_I18N.L("DRUGS_GUARD_SHOOTOUT"),
        i: "1f52b",
        g: 1,
        d: "Your cartel guards caught {rival} trying to sneak into your {lab}.",
        c: [
          {
            l: FL_I18N.L("DRUGS_LET_THE_GUARDS_HANDLE_IT"),
            f: 1,
            p: 0.55,
            w: { heat: 8 },
            wt: FL_I18N.L("DRUGS_YOUR_GUARDS_DRIVE_THEM_OFF"),
            x: { kill: 1, heat: 12 },
            xt: FL_I18N.L("DRUGS_THEY_GET_IN_A_SHOOTOUT"),
          },
        ],
      },
      {
        t: FL_I18N.L("FAMILY_EVENTS_COPYCAT"),
        i: "1f3ad",
        d: 'Someone is selling garbage on the street and calling it "{alias}\'s."',
        c: [
          {
            l: FL_I18N.L("DRUGS_FIND_HIM"),
            f: 1,
            p: 0.6,
            w: { money: 4e3 },
            wt: FL_I18N.L("DRUGS_YOU_FIND_HIM_AND_MAKE"),
            x: { health: -15 },
            xt: FL_I18N.L("DRUGS_HE_HAD_FRIENDS"),
          },
          { l: FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), w: { money: -3e3 }, wt: FL_I18N.L("DRUGS_YOUR_REPUTATION_TAKES_A_HIT") },
        ],
      },
    ];
  function dt(e, t) {
    const o = t.w,
      s = o && "f" === o.g;
    return e
      .replace(/\{rival\}/g, t.rival)
      .replace(/\{w\}/g, o ? `${o.first} ${o.last}` : FL_I18N.L("DRUGS_YOUR_WORKER"))
      .replace(/\{lab\}/g, A() ? A().n.toLowerCase() : "place")
      .replace(/\{alias\}/g, a().alias)
      .replace(/\{he\}/g, s ? "she" : "he")
      .replace(/\{He\}/g, s ? FL_I18N.L("LIFE_EVENTS_SHE") : "He")
      .replace(/\{him\}/g, s ? "her" : "him")
      .replace(/\{his\}/g, s ? "her" : "his");
  }
  function ht(e, t) {
    const i = a(),
      n = [],
      l = [1, 4, 12, 40][Math.max(0, Y())];
    if (e.money) {
      const t = Math.round(e.money * l);
      if (t > 0)
        (state.money += t),
          (i.year.profit += t),
          (i.earned += t),
          renderStats(),
          n.push([FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"), `<strong class="dg-money">+${o(t)}</strong>`]);
      else {
        const e = Math.min(Math.max(0, state.money), -t);
        s(e), n.push([FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"), `<strong class="cf-no">-${o(e)}</strong>`]);
      }
    }
    if (e.sell) {
      let t = 0,
        a = 0;
      for (const o of H) {
        const s = i.stash[o.k];
        if (!s || !s.n) continue;
        const r = Math.floor(s.n * e.sell[0]);
        (t += Math.round(r * Se(o, s.q) * e.sell[1])), (s.n -= r), (a += r);
      }
      t &&
        ((state.money += t),
        (i.year.profit += t),
        (i.earned += t),
        renderStats(),
        n.push([FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), `${FL_I18N.L("DRUGS_UNITS_FOR", { TO_LOCALE_STRING: a.toLocaleString() })} <strong class="dg-money">${o(t)}</strong>`]));
    }
    if (e.stash) {
      let t = 0;
      for (const o of H) {
        const a = i.stash[o.k];
        if (!a || !a.n) continue;
        const s = Math.ceil(a.n * Math.min(1, -e.stash));
        r(o, s), (a.n -= s), (t += s);
      }
      t && n.push([FL_I18N.L("DRUGS_PRODUCT_LOST"), `<strong class="cf-no">${FL_I18N.L("DRUGS_UNITS", { TO_LOCALE_STRING: t.toLocaleString() })}</strong>`]);
    }
    if (e.supply) {
      let t = !1;
      for (const o in i.supply)
        i.supply[o] > 0 && ((i.supply[o] = Math.max(0, Math.round(i.supply[o] * (1 + e.supply)))), (t = !0));
      t &&
        n.push([
          FL_I18N.L("MINING_AND_SUPPLIES"),
          e.supply < 0
            ? `<strong class="cf-no">${FL_I18N.L("DRUGS_LOST", { ROUND: Math.round(100 * -e.supply) })}</strong>`
            : `+${Math.round(100 * e.supply)}%`,
        ]);
    }
    if (e.know) {
      const t = any(H);
      (i.know[t.k] = Math.min(100, (i.know[t.k] || 0) + e.know)), n.push([FL_I18N.L("DRUGS_KNOWLEDGE_2", { N: t.n }), `+${e.know}%`]);
    }
    if (
      (e.heat &&
        (K(e.heat), n.push([FL_I18N.L("ARTTHEFT_HEAT"), e.heat > 0 ? `<strong class="cf-no">+${e.heat}</strong>` : `${e.heat}`])),
      e.health &&
        ((state.stats.Health = clamp(state.stats.Health + e.health)),
        hurt(),
        renderStats(),
        n.push([FL_I18N.L("KID_EVENTS_HEALTH"), `<strong class="cf-no">${e.health}</strong>`])),
      e.happy && ((state.stats.Happiness = clamp(state.stats.Happiness + e.happy)), renderStats()),
      e.rel &&
        t.w &&
        ((t.w.rel = clamp(t.w.rel + e.rel)),
        n.push([FL_I18N.L("DRUGS_S_RELATIONSHIP", { FIRST: t.w.first }), `${e.rel > 0 ? "+" : ""}${e.rel}`])),
      e.fire && t.w && (Ze(t.w), n.push([FL_I18N.L("DRUGS_CREW"), FL_I18N.L("DRUGS_IS_GONE", { FIRST: t.w.first, LAST: t.w.last })])),
      e.kill)
    ) {
      const o =
        "w" === e.kill
          ? t.w
            ? [t.w]
            : []
          : We()
              .slice()
              .sort(() => Math.random() - 0.5)
              .slice(0, e.kill);
      for (const e of o)
        Ze(e),
          say(FL_I18N.L("DRUGS_MY_WAS_KILLED", { TO_LOWER_CASE: Je(e).n.toLowerCase(), FIRST: e.first, LAST: e.last })),
          n.push([FL_I18N.L("DRUGS_KILLED"), `<strong class="cf-no">${e.first} ${e.last} (${Je(e).n})</strong>`]);
    }
    if (e.hire) {
      a().workers[e.hire] = W(e.hire) + 1;
      const t = We()
        .filter((t) => t.k === e.hire)
        .pop();
      n.push([FL_I18N.L("DRUGS_NEW_HIRE"), `${t.first} ${t.last} (${Je(t).n})`]);
    }
    return n;
  }
  function ut() {
    const t = a(),
      o = Math.max(0, Y()),
      s = We(),
      r = ct.filter(
        (e) =>
          (e.tier || 0) <= o &&
          (null == e.max || o <= e.max) &&
          (!e.w || s.length) &&
          (!e.s || H.some((e) => (a().stash[e.k] || {}).n > 0)) &&
          (!e.g || W("guard")),
      );
    if (!r.length) return;
    const n = any(r),
      l = { rival: any(lt), w: n.w ? any(s) : null };
    jCard({
      tag: FL_I18N.L("DRUG_USE_DRUGS"),
      iconSrc: e(n.i),
      title: n.t,
      lead: dt(n.d, l),
      ...(l.w ? { person: Qe(l.w) } : {}),
      choices: n.c.map((o) => [
        dt(o.l, l),
        () => {
          const a = chance(
              ((e) =>
                clamp(
                  (e.p ?? 1) + (e.f ? 0.1 * W("guard") + 0.02 * W("lookout") + t.skill / 500 : 0),
                  0,
                  e.f ? 0.92 : 1,
                ))(o),
            ),
            s = a ? o.w : o.x,
            r = a ? o.wt : o.xt,
            c = ht(s, l);
          say(`${n.t}: ${dt(r, l)}`), o.f && i("a16_sndGunshot.wav", 0.6);
          jCard({
            tag: FL_I18N.L("DRUG_USE_DRUGS"),
            iconSrc: e(n.i),
            title: a ? n.t : FL_I18N.L("DRUGS_IT_WENT_WRONG", { T: n.t }),
            lead: dt(r, l),
            rows: c,
            ok: () => {
              if (state.stats.Health <= 0 || (s.die && chance(s.die)))
                return (
                  say(FL_I18N.L("DRUGS_I_WAS_KILLED_IN_THE")),
                  setTimeout(() => die(FL_I18N.L("DRUGS_BEING_SHOT_BY_A_RIVAL")), 300)
                );
              s.arrest && (screen.classList.remove("open"), busted(s.arrest));
            },
          });
        },
      ]),
    });
  }
  function pt(e) {
    const t = 30,
      o = Math.max(1, ...e.map((e) => Math.abs(e.net))),
      a = e.some((e) => e.net < 0),
      s = e.some((e) => e.net > 0),
      r = a && s ? 70 : a ? 6 : 134,
      i = a && s ? 64 : 128,
      n = 240 / Math.max(e.length, 5),
      l = e
        .map((e, a) => {
          const s = (Math.abs(e.net) / o) * i,
            l = t + a * n + 0.15 * n;
          return `<rect x="${l.toFixed(1)}" y="${(e.net >= 0 ? r - s : r).toFixed(1)}" width="${(0.7 * n).toFixed(1)}" height="${Math.max(s, 0.8).toFixed(1)}" fill="${e.net >= 0 ? "#3c9a46" : "#e8401c"}" rx="1"/><text x="${(l + 0.35 * n).toFixed(1)}" y="146" font-size="7" text-anchor="middle" fill="#8a8a8a">${e.age}</text>`;
        })
        .join(""),
      c = (e, t) =>
        `<text x="26" y="${t + 2.5}" font-size="7" text-anchor="end" fill="#8a8a8a">${((e) => {
          const t = Math.abs(e);
          return (
            (e < 0 ? "-" : "") +
            (t >= 1e6
              ? +(t / 1e6).toFixed(1) + "M"
              : t >= 1e3
                ? `${Math.round(t / 1e3)}k`
                : `${Math.round(t)}`)
          );
        })(
          e,
        )}</text><line x1="30" x2="270" y1="${t}" y2="${t}" stroke="rgba(0,0,0,.18)" stroke-dasharray="1.5,2" stroke-width=".6"/>`;
    return (
      `<div class="dg-ch-h">${FL_I18N.L("DRUGS_PROFIT_BY_AGE")}</div><div class="dg-chart"><svg viewBox="0 0 270 150"><rect x="30" y="6" width="240" height="128" fill="#eef4ee"/>` +
      (s ? c(o, r - i) : "") +
      (a ? c(-o, r + i) : "") +
      l +
      `<line x1="30" x2="270" y1="${r}" y2="${r}" stroke="#555" stroke-width=".7"/></svg></div>`
    );
  }
  document.getElementById("ageBtn").addEventListener("click", () => {
    const t = state.drugEmpire;
    if (!t || state.dead) return;
    if (state.prison) return;
    const s = t.year || { age: state.age - 1, profit: 0, spent: 0, lost: 0 },
      r = [],
      n = We().filter((e) => "dealer" === e.k);
    let l = 0;
    for (const e of n) {
      e.sold = 0;
      for (const o of H.slice().sort((e, t) => t.street - e.street)) {
        const a = t.stash[o.k];
        if (!a || !a.n) continue;
        const s = Math.min(a.n, Math.round(0.5 * o.demand * e.skill));
        (a.n -= s), (e.sold += Math.round(s * Se(o, a.q) * 0.7));
      }
      (e.total = (e.total || 0) + e.sold), (l += e.sold);
    }
    l && ((state.money += l), (t.earned += l), K(Math.min(10, Math.floor(l / 15e4))), renderStats());
    const c = N.reduce((e, o) => e + (t.workers[o.k] || 0) * o.pay, 0);
    let d = 0;
    c &&
      t.paidYear !== state.age &&
      (state.money >= c
        ? ((state.money -= c), (d = c), r.push(FL_I18N.L("DRUGS_YOU_PAID_YOUR_CREW", { O: o(c) })))
        : ((t.workers = {}),
          We(),
          K(10),
          r.push(FL_I18N.L("DRUGS_YOU_COULDN_T_MAKE_PAYROLL"))),
      renderStats());
    let h = null;
    for (const e of We().filter((e) => "dealer" === e.k))
      chance(0.08 + t.heat / 600) &&
        (Ze(e),
        K(8),
        t.lab && chance(clamp(0.4 - e.rel / 250, 0.05, 0.4))
          ? ((h = e),
            r.push(
              FL_I18N.L("DRUGS_YOUR_DEALER_WAS_ARRESTED_AND", { FIRST: e.first, LAST: e.last, VALUE: "f" === e.g ? "She" : "He" }),
            ))
          : r.push(
              FL_I18N.L("DRUGS_YOUR_DEALER_WAS_ARRESTED_KEPT", { FIRST: e.first, LAST: e.last, VALUE: "f" === e.g ? "She" : "He", VALUE_2: "f" === e.g ? "her" : "his" }),
            ));
    for (const e of We().filter((e) => e.quit))
      (e.quit = !1),
        chance(0.55) &&
          (Ze(e),
          r.push(
            FL_I18N.L("DRUGS_QUIT_THINGS_WERE_NEVER_THE", { FIRST: e.first, LAST: e.last, VALUE: "f" === e.g ? "her" : "him" }),
          ));
    const u = t.lowYear === state.age - 1;
    (t.heat = Math.max(0, t.heat - rint(u ? 15 : 6, u ? 28 : 12))),
      r.length && queuePopup(() => notice(FL_I18N.L("DRUGS_DRUG_BUSINESS"), r.join("<br><br>"), null, !0));
    const p = C.find((e) => e.k === t.lab),
      f =
        p &&
        (h ||
          (t.heat >= 30 &&
            chance(clamp(((t.heat - 30) / 200) * p.raid * Math.pow(0.75, t.workers.lookout || 0), 0, 0.8)))),
      g = f
        ? H.reduce((e, o) => e + ((t.stash[o.k] || {}).n || 0) * Se(o, (t.stash[o.k] || {}).q || 0), 0)
        : 0,
      y = {
        age: s.age,
        sales: s.profit || 0,
        dealers: l,
        spent: s.spent || 0,
        payroll: d,
        lost: (s.lost || 0) + g,
      };
    (y.net = Math.round(y.sales + y.dealers - y.spent - y.payroll - y.lost)),
      (y.sales || y.dealers || y.spent || y.payroll || y.lost) &&
        (t.reports.push(y),
        (t.reports = t.reports.slice(-30)),
        queuePopup(() => {
          state.dead ||
            state.prison ||
            (function (t, s) {
              const r = a(),
                n = s.filter((e) => e.sold > 0).sort((e, t) => t.sold - e.sold),
                l = n[0],
                c = [
                  [FL_I18N.L("BUSINESSES_AND_SALES"), o(t.sales)],
                  [FL_I18N.L("DRUGS_YOUR_DEALERS_SOLD"), o(t.dealers)],
                  [FL_I18N.L("DRUGS_SUPPLIES_GEAR_HIRES"), `-${o(t.spent)}`],
                  [FL_I18N.L("SALON_SURGERY_PAYROLL"), `-${o(t.payroll)}`],
                  [FL_I18N.L("DRUGS_LOST_ROBBED_OR_SEIZED"), `-${o(t.lost)}`],
                  [
                    FL_I18N.L("INVEST_PROFIT"),
                    ((d = t.net),
                    d >= 0
                      ? `<strong class="dg-money">+${o(d)}</strong>`
                      : `<strong class="cf-no">-${o(-d)}</strong>`),
                  ],
                ];
              var d;
              n
                .slice(0, 3)
                .forEach((e, t) =>
                  c.push([t ? `#${t + 1} dealer` : FL_I18N.L("DRUGS_TOP_DEALER"), `${e.first} ${e.last} (${o(e.sold)})`]),
                ),
                jCard({
                  tag: FL_I18N.L("DRUG_USE_DRUGS"),
                  iconSrc: e("1f4ca"),
                  title: FL_I18N.L("DRUGS_YEAR_IN_REVIEW"),
                  ...(l ? { person: { ...Qe(l), mood: "happy" } } : {}),
                  lead: FL_I18N.L("DRUGS_HERE_S_HOW_S_OPERATION", { ALIAS: r.alias, AGE: t.age, VALUE: l ? ` ${l.first} ${l.last} was your best dealer.` : "" }),
                  rows: c,
                  ok: () => {},
                }),
                ev
                  .querySelector('[data-c="ok"]')
                  .insertAdjacentHTML(
                    "beforebegin",
                    pt(r.reports.slice(-10)) + '<div style="height:12px"></div>',
                  ),
                t.net > 0 ? i("a16_sndChaChing.wav", 1) : i("coins-change.mp3", 0.5, 0.8);
            })(y, n);
        })),
      f
        ? queuePopup(() => {
            if (state.dead || state.prison) return;
            const o = H.reduce((e, o) => e + ((t.stash[o.k] || {}).n || 0), 0);
            i("siren.mp3", 0.4),
              crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
              say(
                FL_I18N.L("DRUGS_THE_DEA_RAIDED_MY", { TO_LOWER_CASE: p.n.toLowerCase(), VALUE: h ? ` after ${h.first} ${h.last} snitched` : "" }),
              ),
              Object.assign(t, {
                lab: null,
                stash: {},
                supply: {},
                gear: [],
                workers: {},
                crew: [],
                heat: 35,
              }),
              jCard({
                tag: FL_I18N.L("DRUG_USE_DRUGS"),
                iconSrc: e("1f46e"),
                title: FL_I18N.L("DRUGS_RAID"),
                lead: FL_I18N.L("DRUGS_EA_AGENTS_RAID_YOUR_THEY", { VALUE: h ? FL_I18N.L("DRUGS_THANKS_TO_D", { FIRST: h.first, LAST: h.last }) : "D", TO_LOWER_CASE: p.n.toLowerCase(), VALUE_2: o ? `${o.toLocaleString()} units of product, ` : "" }),
                choices: [
                  [
                    FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                    () => {
                      screen.classList.remove("open"), busted(FL_I18N.L("DRUGS_DRUG_MANUFACTURING"));
                    },
                  ],
                ],
              });
          })
        : p &&
          chance(0.5) &&
          queuePopup(() => {
            state.dead || state.prison || !a().lab || ut();
          });
  }),
    document.head.insertAdjacentHTML(
      "beforeend",
      "<style>.dg-line{display:block}.dg-money{color:#2fa03b;font-weight:800;font-size:inherit;display:inline}\n    .dg-line-up{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px 0 6px}\n    .dg-cust{display:flex;flex-direction:column;align-items:center;width:56px;font-size:10px;font-weight:800;color:#2fa03b;animation:dgIn .35s ease-out}\n    .dg-cust canvas{width:52px;height:52px}.dg-cust .dg-cop{color:#fff;background:#b3261e;border-radius:4px;padding:0 4px}\n    @keyframes dgIn{from{opacity:0;transform:translateY(8px)}}\n    .row.dg-k{opacity:1}\n    .dg-ch-h{text-align:center;font-weight:700;font-size:13px;color:#3a8f3f;margin:6px 0 4px}\n    .dg-chart{margin:0 -6px 0 -10px}.dg-chart svg{display:block;width:100%;height:auto;max-height:24vh}</style>",
    ),
    (window.DRUG_EMPIRE = {
      open: function () {
        return state.age < 16
          ? notice(FL_I18N.L("CRIME_AND_SELL_DRUGS"), FL_I18N.L("DRUGS_YOU_RE_TOO_YOUNG_TO_2"), null, !0)
          : a().alias
            ? void Z()
            : (function () {
                const e = J.slice()
                  .sort(() => Math.random() - 0.5)
                  .slice(0, 3);
                jCard({
                  tag: FL_I18N.L("SETUP_AND_CRIME"),
                  iconSrc: t,
                  title: FL_I18N.L("CRIME_AND_SELL_DRUGS"),
                  close: !0,
                  lead: `${FL_I18N.L("DRUGS_YOU_COULD_SELL_A_LITTLE")}<br><br>${FL_I18N.L("DRUGS_PICK_THE_NAME_THE_STREET")}`,
                  choices: e.map((e) => [
                    e,
                    () => {
                      (a().alias = e), say(FL_I18N.L("DRUGS_I_GOT_INTO_THE_DRUG", { E: e })), Z();
                    },
                  ]),
                });
              })();
      },
    });
})();
