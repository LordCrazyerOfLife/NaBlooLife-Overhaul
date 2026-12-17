/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `emoji/${e}.png`,
    t = "crime/counterfeit.png",
    n = (e) => usd(Math.round(e)),
    i = () => {
      const e = (state.counterfeit ||= {
        alias: "",
        skill: 0,
        heat: 0,
        printer: null,
        ink: {},
        paper: {},
        addons: [],
        stacks: [],
        contacts: ["street"],
        banned: [],
        stores: null,
        shops: null,
        printed: 0,
        passed: 0,
        earned: 0,
        batches: 0,
        lowYear: -1,
        uid: 0,
      });
      return (
        void 0 !== e.setup &&
          (e.setup >= 0 && (e.printer = ["photojet", "colormax", "offset", "intaglio"][e.setup]),
          delete e.setup),
        (e.ink ||= {}),
        (e.paper ||= {}),
        (e.sold ||= {}),
        e
      );
    };
  (CHARGES.counterfeiting = [2, 15]), (CHARGES["passing counterfeit money"] = [1, 6]);
  const a = (e, t = 0.8, n = 1, i = 0, a = 0) =>
    setTimeout(() => {
      const i = new Audio(`sounds/${e}`);
      (i.volume = t),
        (i.playbackRate = n),
        (i.preservesPitch = !1),
        i.play().catch(() => {}),
        a &&
          setTimeout(
            () => {
              const e = setInterval(() => {
                (i.volume = Math.max(0, i.volume - t / 6)), i.volume || (clearInterval(e), i.pause());
              }, 50);
            },
            Math.max(0, 1e3 * a - 300),
          );
    }, i);
  let o = null;
  const r = () => {
      o && (o.pause(), (o = null));
    },
    s = (e) =>
      `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${e}</svg>`)}`,
    c = (e, t, n) =>
      `<defs><linearGradient id="${e}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t}"/><stop offset="1" stop-color="${n}"/></linearGradient></defs>`,
    l = (e, t, n) =>
      s(
        `${c("g", e, t)}<rect x="17" y="5" width="30" height="23" rx="1.5" fill="#fff" stroke="#cfd5de"/><path d="M21 12h22M21 16.5h16M21 21h20" stroke="#8fbf7c" stroke-width="2.2" stroke-linecap="round"/>\n      <rect x="5" y="22" width="54" height="24" rx="7" fill="url(#g)"/><rect x="5" y="22" width="54" height="7" rx="3.5" fill="${n}"/>\n      <rect x="14" y="36" width="36" height="4" rx="2" fill="#2b3240"/><circle cx="50" cy="31.5" r="2.2" fill="#4cd964"/>\n      <path d="M12 46h40l4 8H8z" fill="${n}"/><rect x="19" y="45" width="26" height="6" fill="#fff" stroke="#cfd5de"/><path d="M23 47.5h18" stroke="#8fbf7c" stroke-width="1.6"/>`,
      ),
    h = (e, t, n) =>
      s(
        `${c("g", e, t)}<rect x="8" y="9" width="48" height="42" rx="5" fill="url(#g)"/><rect x="8" y="9" width="48" height="10" rx="5" fill="${n}"/>\n      <rect x="13" y="23" width="21" height="9" rx="2" fill="#1e2a3a"/><rect x="15.5" y="25.5" width="12" height="4" rx="1" fill="#5fd0ff"/>\n      <circle cx="43" cy="27.5" r="2.6" fill="#4cd964"/><circle cx="50" cy="27.5" r="2.6" fill="#ff9f0a"/>\n      <rect x="12" y="35" width="40" height="5" rx="2" fill="#2b3240"/><rect x="18" y="32" width="28" height="6" fill="#fff" stroke="#cfd5de"/><path d="M22 35h20" stroke="#8fbf7c" stroke-width="1.6"/>\n      <rect x="12" y="43" width="40" height="5" rx="1.5" fill="${n}"/><rect x="28" y="44.5" width="8" height="2" rx="1" fill="#2b3240"/>\n      <rect x="11" y="51" width="7" height="4" rx="1" fill="#2b3240"/><rect x="46" y="51" width="7" height="4" rx="1" fill="#2b3240"/>`,
      ),
    d = (e, t, n) =>
      s(
        `${c("g", e, t)}<rect x="3" y="45" width="58" height="10" rx="2.5" fill="#3a4250"/><rect x="7" y="18" width="48" height="29" rx="4" fill="url(#g)"/>\n      <rect x="11" y="9" width="40" height="10" rx="2.5" fill="${n}"/><circle cx="19" cy="14" r="2.4" fill="#00b7eb"/><circle cx="27" cy="14" r="2.4" fill="#e6007e"/><circle cx="35" cy="14" r="2.4" fill="#ffd400"/><circle cx="43" cy="14" r="2.4" fill="#222"/>\n      ${[19, 31, 43].map((e) => `<circle cx="${e}" cy="32" r="7" fill="#d6dbe2" stroke="#7b8494" stroke-width="2"/><circle cx="${e}" cy="32" r="2.4" fill="#7b8494"/>`).join("")}\n      <path d="M55 24l7-4v22l-7-2z" fill="#fff" stroke="#cfd5de"/><rect x="9" y="55" width="7" height="5" fill="#2b3240"/><rect x="48" y="55" width="7" height="5" fill="#2b3240"/>`,
      ),
    f = () =>
      s(
        '<rect x="3" y="46" width="50" height="9" rx="2" fill="#1f3d27"/><rect x="5" y="30" width="44" height="18" rx="3" fill="#2f5d3a"/>\n      <rect x="9" y="38" width="36" height="5" fill="#c58a3e"/><circle cx="26" cy="29" r="10" fill="#aab3bd" stroke="#5e6670" stroke-width="2.4"/><circle cx="26" cy="29" r="3" fill="#5e6670"/>\n      <g stroke="#d4a72c" stroke-width="2.6" stroke-linecap="round"><circle cx="48" cy="22" r="12" fill="none"/><path d="M48 10v24M36 22h24M39.5 13.5l17 17M56.5 13.5l-17 17"/></g>\n      <circle cx="48" cy="22" r="3.4" fill="#d4a72c"/><path d="M48 22L29 29" stroke="#5e6670" stroke-width="3"/><rect x="45" y="50" width="12" height="5" rx="1" fill="#1f3d27"/>',
      ),
    p = (e) =>
      s(
        '<rect x="8" y="16" width="26" height="34" rx="4" fill="#2b3240"/><rect x="11" y="21" width="20" height="12" rx="2" fill="#fff"/><rect x="14" y="24" width="14" height="6" fill="#222"/><rect x="17" y="50" width="8" height="4" fill="#c9a200"/>\n      <rect x="30" y="12" width="26" height="34" rx="4" fill="#3c4558"/><rect x="33" y="17" width="20" height="12" rx="2" fill="#fff"/>\n      <rect x="35" y="20" width="5" height="6" fill="#00b7eb"/><rect x="40.5" y="20" width="5" height="6" fill="#e6007e"/><rect x="46" y="20" width="5" height="6" fill="#ffd400"/><rect x="39" y="46" width="8" height="4" fill="#c9a200"/>\n      ' +
          (e
            ? '<rect x="33" y="32" width="20" height="10" rx="2" fill="#ff3b30"/><text x="43" y="40.3" font-family="Arial" font-weight="900" font-size="8.5" fill="#fff" text-anchor="middle">XL</text>'
            : ""),
      ),
    u = (e) =>
      s(
        ["#00a6d6", "#d6006f", "#f2c300", "#2a2a2a"]
          .map(
            (e, t) =>
              `<g transform="translate(${2 * t},${11 * t})"><rect x="4" y="6" width="52" height="10" rx="4" fill="${e}"/>\n      <rect x="4" y="6" width="8" height="10" rx="3" fill="#4b5363"/><rect x="48" y="6" width="8" height="10" rx="3" fill="#4b5363"/><rect x="16" y="8.5" width="20" height="5" rx="1" fill="#fff" opacity=".85"/></g>`,
          )
          .join("") +
          (e
            ? '<circle cx="52" cy="52" r="9" fill="#ff3b30"/><text x="52" y="55.5" font-family="Arial" font-weight="900" font-size="9" fill="#fff" text-anchor="middle">HY</text>'
            : ""),
      ),
    y = () =>
      s(
        [
          ["#00a6d6", 8],
          ["#d6006f", 26],
          ["#2a2a2a", 44],
        ]
          .map(
            ([e, t], n) =>
              `<g transform="translate(${t - 8},${n % 2 ? 4 : 10})">\n      <rect x="6" y="14" width="18" height="36" fill="${e}"/><ellipse cx="15" cy="50" rx="9" ry="3" fill="${e}"/><ellipse cx="15" cy="14" rx="9" ry="3" fill="#cfd5de" stroke="#7b8494"/>\n      <rect x="6" y="26" width="18" height="10" fill="#fff"/><text x="15" y="33.5" font-family="Arial" font-weight="900" font-size="7" fill="#333" text-anchor="middle">INK</text></g>`,
          )
          .join(""),
      ),
    g = () =>
      s(
        '<path d="M6 26l26-10 26 10v26L32 62 6 52z" fill="#d9a86c"/><path d="M32 36v26L6 52V26z" fill="#c48f52"/><path d="M6 26l26 10 26-10" fill="none" stroke="#a87638" stroke-width="1.5"/>\n      <path d="M12 23l20-8 20 8-20 8z" fill="#fff" stroke="#cfd5de"/><path d="M12 20l20-8 20 8-20 8z" fill="#fff" stroke="#cfd5de"/><rect x="14" y="40" width="12" height="7" rx="1" fill="#fff" transform="skewY(20)"/>',
      ),
    m = () =>
      s(
        `${[0, 1, 2].map((e) => `<rect x="${10 + 2 * e}" y="${40 - 9 * e}" width="44" height="9" rx="1.5" fill="#f3ead2" stroke="#d8cba6"/>`).join("")}\n      <rect x="10" y="12" width="44" height="8" rx="1.5" fill="#f7f0dc" stroke="#d8cba6"/><path d="M30 12v37" stroke="#7d5ba6" stroke-width="4"/><path d="M26 10l4 4 4-4" fill="#7d5ba6"/>`,
      ),
    k = () =>
      s(
        `<rect x="4" y="52" width="56" height="7" rx="1" fill="#a87638"/><rect x="8" y="56" width="6" height="5" fill="#8a5f2c"/><rect x="29" y="56" width="6" height="5" fill="#8a5f2c"/><rect x="50" y="56" width="6" height="5" fill="#8a5f2c"/>\n      ${[
          [40],
          [40],
          [28],
          [28],
          [16],
        ]
          .map(
            ([e, t]) =>
              `<rect x="${e}" y="${t}" width="25" height="12" rx="1.5" fill="#f3ead2" stroke="#d8cba6"/><rect x="${e + 10}" y="${t}" width="5" height="12" fill="#b9d3e8"/>`,
          )
          .join("")}`,
      ),
    b = () =>
      s(
        `${[0, 1, 2, 3].map((e) => `<rect x="${7 + e}" y="${38 - 6 * e}" width="48" height="20" rx="2" fill="#e4efe0" stroke="#b7cdb0"/>`).join("")}\n      <rect x="10" y="20" width="48" height="20" rx="2" fill="#eef6eb" stroke="#b7cdb0"/><path d="M14 30h40" stroke="#b7cdb0" stroke-dasharray="2 2"/><rect x="28" y="18" width="10" height="42" fill="#e8d9a8"/>`,
      ),
    w = () =>
      s(
        '<rect x="22" y="14" width="20" height="44" rx="6" fill="#3a6fd8"/><rect x="22" y="26" width="20" height="14" fill="#fff"/><text x="32" y="36" font-family="Arial" font-weight="900" font-size="7" fill="#3a6fd8" text-anchor="middle">NO-STARCH</text>\n      <rect x="26" y="7" width="12" height="8" rx="2" fill="#cfd5de"/><rect x="30" y="3" width="4" height="5" fill="#7b8494"/><path d="M36 5c6-2 10 0 14 3" stroke="#bfe3ff" stroke-width="2" fill="none" stroke-dasharray="1 3"/>',
      ),
    $ = () =>
      s(
        '<defs><radialGradient id="r"><stop offset="0" stop-color="#c77dff" stop-opacity=".9"/><stop offset="1" stop-color="#c77dff" stop-opacity="0"/></radialGradient></defs>\n      <circle cx="32" cy="36" r="28" fill="url(#r)"/><rect x="20" y="22" width="24" height="34" rx="6" fill="#3b1f6b"/><rect x="26" y="12" width="12" height="11" rx="2" fill="#7b2cbf"/>\n      <rect x="23" y="32" width="18" height="12" rx="2" fill="#e0aaff"/><text x="32" y="41.5" font-family="Arial" font-weight="900" font-size="8" fill="#3b1f6b" text-anchor="middle">UV</text>',
      ),
    x = () =>
      s(
        `<rect x="14" y="8" width="36" height="7" rx="3" fill="#8b5a2b"/><rect x="14" y="49" width="36" height="7" rx="3" fill="#8b5a2b"/><rect x="20" y="15" width="24" height="34" fill="#c0c7d0"/>\n      ${[19, 24, 29, 34, 39, 44].map((e) => `<path d="M20 ${e}h24" stroke="#8e98a6" stroke-width="1.6"/>`).join("")}<path d="M44 30c8 2 12 10 16 20" stroke="#c0c7d0" stroke-width="2.4" fill="none"/>`,
      ),
    v = () =>
      s(
        `${c("g", "#e7ebf0", "#a7b0bc")}<rect x="6" y="14" width="52" height="36" rx="3" fill="url(#g)" stroke="#7b8494" stroke-width="2"/>\n      <ellipse cx="32" cy="32" rx="11" ry="13" fill="none" stroke="#7b8494" stroke-width="2"/><circle cx="32" cy="28" r="4.5" fill="#8e98a6"/><path d="M24 41c2-6 14-6 16 0" fill="#8e98a6"/>\n      ${[
          [18],
          [18],
          [46],
          [46],
        ]
          .map(([e, t]) => `<circle cx="${e}" cy="${t}" r="1.8" fill="#5e6670"/>`)
          .join("")}`,
      ),
    S = () =>
      s(
        '<defs><linearGradient id="h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5fa2"/><stop offset=".25" stop-color="#ffd23f"/><stop offset=".5" stop-color="#3bceac"/><stop offset=".75" stop-color="#4f8cff"/><stop offset="1" stop-color="#c77dff"/></linearGradient></defs>\n      <path d="M30 30h28v14H30z" fill="url(#h)" opacity=".9"/><circle cx="22" cy="34" r="17" fill="url(#h)"/><circle cx="22" cy="34" r="6" fill="#e8ecf2" stroke="#9aa3ad" stroke-width="2"/>\n      <path d="M12 26c4-4 10-5 14-3" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>',
      ),
    C = [
      {
        k: "homejet",
        n: FL_I18N.L("COUNTERFEIT_HOMEJET_100"),
        type: FL_I18N.L("COUNTERFEIT_INKJET_PRINTER"),
        shop: "office",
        ink: "cart",
        cost: 150,
        q: 10,
        cap: 40,
        max: 100,
        spr: l("#f2f4f7", "#c5ccd6", "#9aa5b4"),
        d: FL_I18N.L("COUNTERFEIT_A_BARGAIN_BIN_HOME_PRINTER"),
      },
      {
        k: "photojet",
        n: FL_I18N.L("COUNTERFEIT_PHOTOJET_PRO"),
        type: FL_I18N.L("COUNTERFEIT_INKJET_PRINTER"),
        shop: "office",
        ink: "cart",
        cost: 400,
        q: 14,
        cap: 40,
        max: 200,
        spr: l("#3d4656", "#252b36", "#5b6578"),
        d: FL_I18N.L("COUNTERFEIT_A_PHOTO_PRINTER_WITH_SIX"),
      },
      {
        k: "laserwrite",
        n: FL_I18N.L("COUNTERFEIT_LASERWRITE_500"),
        type: FL_I18N.L("COUNTERFEIT_LASER_PRINTER"),
        shop: "tech",
        ink: "toner",
        cost: 1800,
        q: 28,
        cap: 60,
        max: 500,
        spr: h("#f2f4f7", "#c5ccd6", "#8e98a6"),
        d: FL_I18N.L("COUNTERFEIT_AN_OFFICE_LASER_PRINTER_TONER"),
      },
      {
        k: "colormax",
        n: FL_I18N.L("COUNTERFEIT_COLORMAX_9000"),
        type: FL_I18N.L("COUNTERFEIT_LASER_PRINTER"),
        shop: "tech",
        ink: "toner",
        cost: 3500,
        q: 34,
        cap: 60,
        max: 1e3,
        spr: h("#2f3c52", "#1d2533", "#3d6fd8"),
        d: FL_I18N.L("COUNTERFEIT_A_HIGH_END_COLOR_LASER"),
      },
      {
        k: "offused",
        n: FL_I18N.L("COUNTERFEIT_USED_OFFSET_PRESS"),
        type: FL_I18N.L("COUNTERFEIT_PRINTING_PRESS"),
        shop: "industrial",
        ink: "press",
        cost: 18e3,
        q: 52,
        cap: 85,
        max: 3e3,
        spr: d("#8aa0b8", "#5c6f86", "#6a7b90"),
        d: FL_I18N.L("COUNTERFEIT_A_TIRED_OLD_COMMERCIAL_PRESS"),
      },
      {
        k: "offset",
        n: FL_I18N.L("COUNTERFEIT_OFFSET_PRINTING_PRESS"),
        type: FL_I18N.L("COUNTERFEIT_PRINTING_PRESS"),
        shop: "industrial",
        ink: "press",
        cost: 45e3,
        q: 58,
        cap: 85,
        max: 5e3,
        spr: d("#3d7fd6", "#235aa8", "#1f4f94"),
        d: FL_I18N.L("COUNTERFEIT_A_BRAND_NEW_COMMERCIAL_PRESS"),
      },
      {
        k: "intaglio",
        n: FL_I18N.L("COUNTERFEIT_INTAGLIO_PRESS"),
        type: FL_I18N.L("COUNTERFEIT_PRINTING_PRESS"),
        shop: "black",
        ink: "press",
        cost: 35e4,
        q: 78,
        cap: 99,
        max: 2e4,
        spr: f(),
        d: FL_I18N.L("COUNTERFEIT_THE_KIND_OF_PRESS_A"),
      },
    ],
    L = [
      {
        k: "cart",
        n: FL_I18N.L("COUNTERFEIT_INK_CARTRIDGE_PACK"),
        type: FL_I18N.L("COUNTERFEIT_INKJET_INK"),
        shop: "office",
        ink: "cart",
        units: 150,
        cost: 60,
        spr: p(!1),
        d: FL_I18N.L("COUNTERFEIT_A_BLACK_AND_A_COLOR"),
      },
      {
        k: "cartxl",
        n: FL_I18N.L("COUNTERFEIT_XL_INK_CARTRIDGES"),
        type: FL_I18N.L("COUNTERFEIT_INKJET_INK"),
        shop: "office",
        ink: "cart",
        units: 500,
        cost: 170,
        spr: p(!0),
        d: FL_I18N.L("COUNTERFEIT_EXTRA_LARGE_CARTRIDGES_THAT_LAST"),
      },
      {
        k: "toner",
        n: FL_I18N.L("COUNTERFEIT_COLOR_TONER_SET"),
        type: FL_I18N.L("COUNTERFEIT_LASER_TONER"),
        shop: "tech",
        ink: "toner",
        units: 1e3,
        cost: 420,
        spr: u(!1),
        d: FL_I18N.L("COUNTERFEIT_CYAN_MAGENTA_YELLOW_AND_BLACK"),
      },
      {
        k: "tonerhy",
        n: FL_I18N.L("COUNTERFEIT_HIGH_YIELD_TONER_SET"),
        type: FL_I18N.L("COUNTERFEIT_LASER_TONER"),
        shop: "tech",
        ink: "toner",
        units: 3e3,
        cost: 1100,
        spr: u(!0),
        d: FL_I18N.L("COUNTERFEIT_HIGH_YIELD_TONER_FOR_BIG"),
      },
      {
        k: "drums",
        n: FL_I18N.L("COUNTERFEIT_PRESS_INK_DRUMS"),
        type: FL_I18N.L("COUNTERFEIT_PRESS_INK"),
        shop: "industrial",
        ink: "press",
        units: 1e4,
        cost: 2800,
        spr: y(),
        d: FL_I18N.L("COUNTERFEIT_COMMERCIAL_OFFSET_INK_BY_THE"),
      },
      {
        k: "copy",
        n: FL_I18N.L("COUNTERFEIT_COPY_PAPER_BOX"),
        type: FL_I18N.L("MUSICIAN_PAPER"),
        shop: "office",
        paper: "copy",
        units: 2e3,
        cost: 25,
        spr: g(),
        d: FL_I18N.L("COUNTERFEIT_TEN_REAMS_OF_PLAIN_PRINTER"),
      },
      {
        k: "resume",
        n: FL_I18N.L("COUNTERFEIT_COTTON_RE_SUME_PAPER"),
        type: FL_I18N.L("MUSICIAN_PAPER"),
        shop: "office",
        paper: "cotton",
        units: 200,
        cost: 90,
        spr: m(),
        d: FL_I18N.L("COUNTERFEIT_FANCY_COTTON_PAPER_FOR_JOB"),
      },
      {
        k: "cotton",
        n: FL_I18N.L("COUNTERFEIT_COTTON_LINEN_PAPER_PALLET"),
        type: FL_I18N.L("MUSICIAN_PAPER"),
        shop: "industrial",
        paper: "cotton",
        units: 1e3,
        cost: 350,
        spr: k(),
        d: FL_I18N.L("COUNTERFEIT_THE_SAME_75_25_COTTON"),
      },
      {
        k: "bleach",
        n: FL_I18N.L("COUNTERFEIT_BLEACHED_1_BLANKS"),
        type: FL_I18N.L("MUSICIAN_PAPER"),
        shop: "black",
        paper: "bleach",
        units: 500,
        cost: 650,
        spr: b(),
        d: FL_I18N.L("COUNTERFEIT_REAL_1_BILLS_WASHED_BLANK"),
      },
    ],
    M = [
      {
        k: "pen",
        n: FL_I18N.L("COUNTERFEIT_STARCH_FREE_COATING"),
        type: FL_I18N.L("COUNTERFEIT_SECURITY_FEATURE"),
        shop: "black",
        cost: 1500,
        q: 0,
        spr: w(),
        d: FL_I18N.L("COUNTERFEIT_DETECTOR_PENS_REACT_TO_THE"),
      },
      {
        k: "uv",
        n: FL_I18N.L("COUNTERFEIT_UV_REACTIVE_INK"),
        type: FL_I18N.L("COUNTERFEIT_SECURITY_FEATURE"),
        shop: "black",
        cost: 2500,
        q: 6,
        spr: $(),
        d: FL_I18N.L("COUNTERFEIT_MAKES_THE_SECURITY_STRIP_GLOW"),
      },
      {
        k: "thread",
        n: FL_I18N.L("COUNTERFEIT_SECURITY_THREAD_KIT"),
        type: FL_I18N.L("COUNTERFEIT_SECURITY_FEATURE"),
        shop: "black",
        cost: 6e3,
        q: 8,
        spr: x(),
        d: FL_I18N.L("COUNTERFEIT_EMBEDS_A_PLASTIC_STRIP_WITH"),
      },
      {
        k: "mark",
        n: FL_I18N.L("COUNTERFEIT_WATERMARK_MOLDS"),
        type: FL_I18N.L("COUNTERFEIT_SECURITY_FEATURE"),
        shop: "black",
        cost: 9e3,
        q: 8,
        spr: v(),
        d: FL_I18N.L("COUNTERFEIT_PRESSES_A_FAINT_PORTRAIT_INTO"),
      },
      {
        k: "holo",
        n: FL_I18N.L("COUNTERFEIT_HOLOGRAPHIC_FOIL_STAMPER"),
        type: FL_I18N.L("COUNTERFEIT_SECURITY_FEATURE"),
        shop: "black",
        cost: 3e4,
        q: 10,
        spr: S(),
        d: FL_I18N.L("COUNTERFEIT_ADDS_THE_COLOR_SHIFTING_INK"),
      },
    ],
    T = [
      { k: "copy", n: FL_I18N.L("COUNTERFEIT_COPY_PAPER"), q: -18, d: FL_I18N.L("COUNTERFEIT_FEELS_LIKE_A_RECEIPT_FAILS") },
      { k: "cotton", n: FL_I18N.L("COUNTERFEIT_COTTON_PAPER"), q: 0, d: FL_I18N.L("COUNTERFEIT_CLOSE_TO_THE_COTTON_LINEN") },
      {
        k: "bleach",
        n: FL_I18N.L("COUNTERFEIT_BLEACHED_1_BILLS"),
        q: 14,
        bleach: !0,
        d: FL_I18N.L("COUNTERFEIT_WASHED_REAL_BILLS_REAL_PAPER"),
      },
    ],
    j = { cart: FL_I18N.L("COUNTERFEIT_INKJET_INK_2"), toner: "toner", press: FL_I18N.L("COUNTERFEIT_PRESS_INK_2") },
    P = [
      {
        k: "office",
        ico: e("1f4c7"),
        n: (e) => FL_I18N.L("COUNTERFEIT_OFFICE_SUPPLY", { E: e }),
        s: FL_I18N.L("COUNTERFEIT_INKJET_PRINTERS_CARTRIDGES_AND_PAPER"),
      },
      { k: "tech", ico: e("1f4bb"), n: (e) => FL_I18N.L("COUNTERFEIT_ELECTRONICS", { E: e }), s: FL_I18N.L("COUNTERFEIT_LASER_PRINTERS_AND_TONER") },
      {
        k: "industrial",
        ico: e("2699-fe0f"),
        n: (e) => FL_I18N.L("COUNTERFEIT_PRINTING_EQUIPMENT", { E: e }),
        s: FL_I18N.L("COUNTERFEIT_PRINTING_PRESSES_PRESS_INK_AND"),
      },
      {
        k: "black",
        ico: e("1f3ad"),
        n: () => any([FL_I18N.L("COUNTERFEIT_THE_BACK_ROOM"), FL_I18N.L("COUNTERFEIT_THE_ENGRAVER_S_DEN"), FL_I18N.L("COUNTERFEIT_BASEMENT_MINT"), FL_I18N.L("COUNTERFEIT_THE_PAPER_TRAIL")]),
        s: FL_I18N.L("COUNTERFEIT_ASK_NO_QUESTIONS_SECURITY_FEATURES"),
        dark: !0,
      },
    ],
    q = [20, 50, 100],
    B = {
      street: {
        n: FL_I18N.L("COUNTERFEIT_STREET_DEALER"),
        ico: e("1f575-fe0f"),
        cut: [0.1, 0.18],
        minQ: 0,
        sting: 0.04,
        cap: 2e4,
        heatPer: 8e3,
        d: FL_I18N.L("COUNTERFEIT_TAKES_ANYTHING_PAYS_ALMOST_NOTHING"),
      },
      bikers: {
        n: FL_I18N.L("COUNTERFEIT_BIKER_GANG"),
        ico: e("1f3cd-fe0f"),
        cut: [0.18, 0.26],
        minQ: 30,
        sting: 0.03,
        cap: 8e4,
        heatPer: 2e4,
        find: 0.55,
        cost: 2e3,
        d: FL_I18N.L("COUNTERFEIT_MOVES_BILLS_THROUGH_BARS_AND"),
      },
      mob: {
        n: FL_I18N.L("COUNTERFEIT_MOB_FENCE"),
        ico: e("1f3a9"),
        cut: [0.26, 0.34],
        minQ: 50,
        sting: 0.025,
        cap: 4e5,
        heatPer: 6e4,
        find: 0.35,
        cost: 15e3,
        d: FL_I18N.L("COUNTERFEIT_WANTS_QUALITY_PAYS_WELL_FOR"),
      },
      cartel: {
        n: FL_I18N.L("COUNTERFEIT_CARTEL_BUYER"),
        ico: e("1f4bc"),
        cut: [0.33, 0.42],
        minQ: 88,
        sting: 0.02,
        cap: 15e5,
        heatPer: 2e5,
        min: 2e3,
        find: 0.18,
        cost: 6e4,
        d: FL_I18N.L("COUNTERFEIT_ONLY_BUYS_BIG_BATCHES_OF"),
      },
    },
    I = [
      {
        k: "conv",
        n: (e) => FL_I18N.L("COUNTERFEIT_MART", { E: e }),
        ico: e("1f3ea"),
        look: 0.2,
        pen: 0.45,
        uv: 0.05,
        mach: 0,
        max: 50,
        buy: [2, 6],
        keep: 0.92,
        what: FL_I18N.L("COUNTERFEIT_A_PACK_OF_GUM"),
      },
      {
        k: "gas",
        n: (e) => FL_I18N.L("COUNTERFEIT_GAS", { E: e }),
        ico: e("26fd"),
        look: 0.2,
        pen: 0.55,
        uv: 0.1,
        mach: 0,
        max: 50,
        buy: [3, 8],
        keep: 0.92,
        what: "a soda",
      },
      {
        k: "food",
        n: (e) => FL_I18N.L("COUNTERFEIT_BURGERS", { E: e, VALUE: /s$/.test(e) ? "'" : "'s" }),
        ico: e("1f354"),
        look: 0.15,
        pen: 0.35,
        uv: 0,
        mach: 0,
        max: 20,
        buy: [4, 9],
        keep: 0.92,
        what: "a burger",
      },
      {
        k: "bar",
        n: (e) => FL_I18N.L("COUNTERFEIT_THE_TAVERN", { E: e }),
        ico: e("1f37a"),
        look: 0.08,
        pen: 0.15,
        uv: 0,
        mach: 0,
        max: 100,
        buy: [6, 14],
        keep: 0.92,
        what: FL_I18N.L("COUNTERFEIT_A_ROUND_OF_DRINKS"),
      },
      {
        k: "pharm",
        n: (e) => FL_I18N.L("COUNTERFEIT_PHARMACY", { E: e }),
        ico: e("1f48a"),
        look: 0.25,
        pen: 0.6,
        uv: 0.25,
        mach: 0,
        max: 50,
        buy: [5, 12],
        keep: 0.92,
        what: FL_I18N.L("COUNTERFEIT_SOME_ASPIRIN"),
      },
      {
        k: "super",
        n: (e) => FL_I18N.L("COUNTERFEIT_SUPERMARKET", { E: e }),
        ico: e("1f6d2"),
        look: 0.3,
        pen: 0.7,
        uv: 0.3,
        mach: 0,
        max: 100,
        buy: [8, 18],
        keep: 0.92,
        what: FL_I18N.L("COUNTERFEIT_SOME_GROCERIES"),
      },
      {
        k: "mall",
        n: (e) => FL_I18N.L("COUNTERFEIT_DEPARTMENT_STORE", { E: e }),
        ico: e("1f6cd-fe0f"),
        look: 0.35,
        pen: 0.6,
        uv: 0.45,
        mach: 0,
        max: 100,
        buy: [60, 95],
        keep: 0.7,
        refund: !0,
        what: "a jacket",
      },
      {
        k: "tech",
        n: (e) => FL_I18N.L("COUNTERFEIT_ELECTRONICS", { E: e }),
        ico: e("1f4f1"),
        look: 0.4,
        pen: 0.75,
        uv: 0.5,
        mach: 0.2,
        max: 100,
        buy: [85, 98],
        keep: 0.7,
        refund: !0,
        what: "a phone",
      },
      {
        k: "casino",
        n: (e) => FL_I18N.L("COUNTERFEIT_CASINO", { E: e }),
        ico: e("1f3b0"),
        look: 0.5,
        pen: 0.3,
        uv: 0.7,
        mach: 0.9,
        max: 100,
        buy: [0, 0],
        keep: 0.5,
        chips: !0,
        what: FL_I18N.L("COUNTERFEIT_CASINO_CHIPS"),
      },
      {
        k: "bank",
        n: (e) => FL_I18N.L("COUNTERFEIT_SAVINGS_BANK", { E: e }),
        ico: e("1f3e6"),
        look: 0.6,
        pen: 0.5,
        uv: 0.8,
        mach: 1,
        max: 100,
        buy: [0, 0],
        keep: 0.3,
        deposit: !0,
        what: "a deposit",
      },
    ];
  const Y = (e) => I.find((t) => t.k === e.k),
    A = () => C.find((e) => e.k === i().printer),
    F = (e) => i().addons.includes(e),
    H = () => {
      const e = i(),
        t = A();
      return t
        ? Math.min(
            t.cap,
            t.q + e.addons.reduce((e, t) => e + M.find((e) => e.k === t).q, 0) + Math.round(0.15 * e.skill),
          )
        : 0;
    },
    O = () => {
      const e = A();
      return (e && i().ink[e.ink]) || 0;
    },
    E = () => Object.values(i().paper).reduce((e, t) => e + t, 0);
  function N() {
    const e = i();
    if (e.shops) return e.shops;
    const t = [...LAST].sort(() => Math.random() - 0.5);
    return (e.shops = Object.fromEntries(P.map((e, n) => [e.k, e.n(t[n])])));
  }
  const R = () => i().stacks.reduce((e, t) => e + t.denom * t.n, 0),
    W = () => i().stacks.reduce((e, t) => e + t.n, 0),
    G = (e) =>
      e >= 88
        ? FL_I18N.L("ERA_ACTIVITIES_FLAWLESS")
        : e >= 75
          ? FL_I18N.L("ERA_ACTIVITIES_EXCELLENT")
          : e >= 55
            ? FL_I18N.L("COUNTERFEIT_CONVINCING")
            : e >= 35
              ? FL_I18N.L("COUNTERFEIT_PASSABLE")
              : e >= 18
                ? FL_I18N.L("COUNTERFEIT_SLOPPY")
                : FL_I18N.L("COUNTERFEIT_OBVIOUS_FAKE"),
    z = (e) => (e >= 55 ? "#2fa03b" : e >= 30 ? "#f5841f" : "#b3261e"),
    U = "#b3261e",
    D = (e) => {
      const t = i();
      t.heat = clamp(t.heat + e);
    };
  document.head.insertAdjacentHTML(
    "beforeend",
    `<style>\n    .cf-meta{display:flex;gap:12px;font-size:13px;font-weight:700;color:#2a5ca8;margin-top:2px}.cf-meta em{font-style:normal;color:${U}}\n    .cf-prog{height:12px;margin:12px 4px 4px;border-radius:7px;background:#e3e7ee;overflow:hidden;box-shadow:inset 0 1px 2px #0002}\n    .cf-prog u{display:block;height:100%;width:0;background:linear-gradient(90deg,#2fa03b,#58c35f);transition:width .25s linear}\n    .cf-prog.red u{background:linear-gradient(90deg,#b3261e,#e0483f)}\n    .cf-cap{text-align:center;font-size:13px;font-weight:700;color:#5b6b82;min-height:18px;margin-bottom:6px}\n    .cf-bills{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:8px 0 6px}\n    .cf-bill{width:44px;height:22px;border-radius:3px;background:linear-gradient(135deg,#cfe3c4,#9fc28f);border:1px solid #6d9a5d;font-size:10px;font-weight:800;color:#2f5a25;\n      display:flex;align-items:center;justify-content:center;opacity:.35;transition:transform .2s,opacity .2s}\n    .cf-bill.ok{opacity:1;transform:translateY(-2px)}.cf-bill.bad{opacity:1;background:linear-gradient(135deg,#f3c2bd,#e0857c);border-color:#b3261e;color:#7a1712}\n    .cf-bill.cur{opacity:1;animation:cfPulse .5s ease-in-out infinite alternate}\n    @keyframes cfPulse{to{transform:scale(1.12)}}\n    .ev-btn.cf-hide{display:none}\n    .cf-spr{display:flex;justify-content:center;margin:2px 0 8px}.cf-spr img{width:96px;height:96px;filter:drop-shadow(0 3px 4px #0003)}\n    .row.cf-item{height:auto;min-height:72px;padding-top:7px;padding-bottom:7px;box-sizing:border-box}\n    .row.cf-item img{width:46px;height:46px;object-fit:contain}\n    .row.cf-item .sal{display:block;font-weight:800}\n    .row.cf-item .t b{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.2}\n    .cf-own,.cf-no,.cf-risk{font-weight:800;font-size:inherit;display:inline}.cf-own{color:#2fa03b}.cf-no{color:#b3261e}\n  </style>`,
  );
  const Q = [
    FL_I18N.L("COUNTERFEIT_THE_PAPER_KING"),
    FL_I18N.L("COUNTERFEIT_THE_PRINTER"),
    FL_I18N.L("COUNTERFEIT_BEN_FRANKLIN"),
    FL_I18N.L("COUNTERFEIT_THE_ARTIST"),
    FL_I18N.L("COUNTERFEIT_GREENBACK"),
    FL_I18N.L("COUNTERFEIT_THE_FORGER"),
    FL_I18N.L("COUNTERFEIT_INK_MASTER"),
    FL_I18N.L("COUNTERFEIT_THE_MINT"),
    FL_I18N.L("FAMILY_EVENTS_COPYCAT"),
    FL_I18N.L("COUNTERFEIT_MR_BENJAMIN"),
    FL_I18N.L("COUNTERFEIT_THE_ENGRAVER"),
    FL_I18N.L("COUNTERFEIT_FUNNY_MONEY"),
  ];
  function V() {
    const t = i();
    H();
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("COUNTERFEIT_COUNTERFEITING")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => openCrime());
    const a = (e, t, n, i, a) =>
        `<div class="row${a ? " dis" : ""}" data-cf="${e}"><img src="${t}"><div class="t"><b>${n}</b><span>${i}</span></div>${a ? "" : DOTS}</div>`,
      o = i().lowYear === state.age;
    (sList.innerHTML =
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div><div class="row" data-cf="you"><img src="${e("1f451")}"><div class="t"><b>${FL_I18N.L("COUNTERFEIT_YOU", { ALIAS: t.alias })}</b><div class="cf-meta"><span>${FL_I18N.L("COUNTERFEIT_SKILL", { SKILL: t.skill })}</span><em>${FL_I18N.L("COUNTERFEIT_HEAT", { HEAT: t.heat })}</em></div></div>${DOTS}</div>` +
      (A()
        ? a(
            "print",
            e("1f4c3"),
            FL_I18N.L("COUNTERFEIT_PRINT_A_BATCH"),
            o
              ? FL_I18N.L("COUNTERFEIT_YOU_RE_LAYING_LOW_THIS")
              : FL_I18N.L("COUNTERFEIT_FOR_PAPER_FOR", { N: A().n, J: j[A().ink], TO_LOCALE_STRING: O().toLocaleString(), TO_LOCALE_STRING_2: E().toLocaleString() }),
            o,
          )
        : a("print", e("1f4c3"), FL_I18N.L("COUNTERFEIT_PRINT_A_BATCH"), FL_I18N.L("COUNTERFEIT_YOU_NEED_A_PRINTER_FIRST"), !0)) +
      a("shop", e("1f6d2"), FL_I18N.L("COUNTERFEIT_SUPPLY_SHOPS"), FL_I18N.L("COUNTERFEIT_PRINTERS_INK_PAPER_AND_SECURITY")) +
      a(
        "pass",
        e("1f3ea"),
        FL_I18N.L("COUNTERFEIT_SPEND_IT_AT_A_STORE"),
        o
          ? FL_I18N.L("COUNTERFEIT_YOU_RE_LAYING_LOW_THIS")
          : W()
            ? FL_I18N.L("COUNTERFEIT_PICK_A_STORE_AND_PASS")
            : FL_I18N.L("COUNTERFEIT_YOU_HAVE_NO_FAKE_BILLS"),
        o || !W(),
      ) +
      a(
        "move",
        e("1f4e6"),
        FL_I18N.L("COUNTERFEIT_MOVE_A_BATCH"),
        W() ? FL_I18N.L("COUNTERFEIT_SELL_BILLS_WHOLESALE_TO_A") : FL_I18N.L("COUNTERFEIT_YOU_HAVE_NO_FAKE_BILLS"),
        !W(),
      ) +
      a(
        "test",
        "jobev/magnifier.png",
        FL_I18N.L("COUNTERFEIT_TEST_A_BILL"),
        W() ? FL_I18N.L("COUNTERFEIT_RUN_YOUR_OWN_PEN_AND") : FL_I18N.L("COUNTERFEIT_YOU_HAVE_NO_FAKE_BILLS"),
        !W(),
      ) +
      a("contact", e("1f91d"), FL_I18N.L("COUNTERFEIT_FIND_A_CONTACT"), FL_I18N.L("COUNTERFEIT_UNLOCK_NEW_BUYERS")) +
      a("stash", "jobev/vault.png", FL_I18N.L("COUNTERFEIT_YOUR_STASH"), FL_I18N.L("COUNTERFEIT_FAKE_CASH", { N: n(R()) })) +
      a(
        "low",
        e("1f576-fe0f"),
        FL_I18N.L("COUNTERFEIT_LAY_LOW"),
        o ? FL_I18N.L("COUNTERFEIT_YOU_RE_ALREADY_LAYING_LOW") : FL_I18N.L("COUNTERFEIT_STOP_FOR_A_YEAR_TO"),
        o,
      ) +
      a("burn", e("1f525"), FL_I18N.L("COUNTERFEIT_BURN_THE_EVIDENCE"), W() ? FL_I18N.L("COUNTERFEIT_DESTROY_YOUR_FAKE_BILLS") : FL_I18N.L("COUNTERFEIT_NOTHING_TO_BURN"), !W()) +
      a("quit", "jobev/flag-white.png", FL_I18N.L("KID_EVENTS_GIVE_UP"), FL_I18N.L("COUNTERFEIT_SHUT_DOWN_YOUR_OPERATION")) +
      a("rename", "jobev/disguise-mask.png", FL_I18N.L("COUNTERFEIT_RENAME"), FL_I18N.L("COUNTERFEIT_CHOOSE_YOUR_ALIAS"))),
      (sList.scrollTop = 0);
    const r = {
      you: J,
      print: Z,
      pass: ee,
      move: ae,
      test: se,
      shop: ce,
      contact: re,
      stash: pe,
      low: ue,
      burn: ye,
      quit: ge,
      rename: me,
    };
    sList.querySelectorAll("[data-cf]").forEach(
      (e) =>
        (e.onclick = () => {
          e.classList.contains("dis") || (play("choice"), r[e.dataset.cf]());
        }),
    ),
      screen.classList.add("open");
  }
  const _ = () => V(),
    K = (e, n, i = t) => jCard({ tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"), iconSrc: i, title: e, lead: n, ok: _ });
  function J() {
    const t = i(),
      a = H();
    jCard({
      tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
      iconSrc: e("1f451"),
      title: `"${t.alias}"`,
      close: _,
      rows: [
        [FL_I18N.L("AVATAR_AND_PRINTER"), A() ? A().n : FL_I18N.L("JOBS_NONE")],
        [FL_I18N.L("COUNTERFEIT_BILL_QUALITY"), A() ? `${G(a)} (${Math.min(99, a)}%)` : FL_I18N.L("JOBS_NONE")],
        [FL_I18N.L("COUNTERFEIT_BATCHES_PRINTED"), t.batches],
        [FL_I18N.L("COUNTERFEIT_FAKE_MONEY_PRINTED"), n(t.printed)],
        [FL_I18N.L("COUNTERFEIT_FAKE_MONEY_PASSED"), n(t.passed)],
        [FL_I18N.L("COUNTERFEIT_REAL_MONEY_MADE"), n(t.earned)],
        [FL_I18N.L("COUNTERFEIT_STORES_THAT_BANNED_YOU"), t.banned.length],
      ],
      bars: [
        [FL_I18N.L("SPIRITS_AND_SKILL"), t.skill],
        [FL_I18N.L("ARTTHEFT_HEAT"), t.heat, U],
      ],
    });
  }
  const X = (t, n) =>
    jCard({
      tag: FL_I18N.L("COUNTERFEIT_PRINT_A_BATCH_2"),
      iconSrc: e("1f6d2"),
      title: FL_I18N.L("COUNTERFEIT_OUT_OF", { T: t }),
      close: _,
      lead: FL_I18N.L("COUNTERFEIT_YOU_CAN_T_PRINT_WITHOUT", { T: t, N: N()[n] }),
      choices: [[FL_I18N.L("COUNTERFEIT_GO_TO", { N: N()[n] }), () => he(n)]],
    });
  function Z() {
    const t = A();
    return O()
      ? E()
        ? void jCard({
            tag: FL_I18N.L("COUNTERFEIT_PRINT_A_BATCH_2"),
            iconSrc: e("1f4b5"),
            title: FL_I18N.L("COUNTERFEIT_WHICH_BILL"),
            close: _,
            lead: FL_I18N.L("COUNTERFEIT_BIGGER_BILLS_ARE_WORTH_MORE"),
            choices: q.map((e) => [
              `$${e} bills`,
              () =>
                (function (e) {
                  const t = i(),
                    o = T.filter((e) => t.paper[e.k] > 0);
                  jCard({
                    tag: FL_I18N.L("COUNTERFEIT_PRINT_A_BATCH_2"),
                    iconSrc: g(),
                    title: FL_I18N.L("COUNTERFEIT_WHAT_PAPER"),
                    close: _,
                    lead: o.map((e) => `<b>${e.n}:</b> ${e.d}`).join("<br>"),
                    rows: o.map((e) => [e.n, FL_I18N.L("COUNTERFEIT_ENOUGH_FOR_BILLS", { TO_LOCALE_STRING: t.paper[e.k].toLocaleString() })]),
                    choices: o.map((t) => [
                      t.n,
                      () =>
                        (function (e, t) {
                          const o = i(),
                            r = A(),
                            s = Math.min(r.max, O(), o.paper[t.k]),
                            c = [...new Set([50, 200, 1e3, 5e3, 2e4].filter((e) => e < s).concat(s))];
                          jCard({
                            tag: FL_I18N.L("COUNTERFEIT_PRINT_A_BATCH_2"),
                            iconSrc: r.spr,
                            title: FL_I18N.L("COUNTERFEIT_HOW_MANY_BILLS"),
                            close: _,
                            lead: FL_I18N.L("COUNTERFEIT_YOUR_CAN_RUN_UP_TO", { N: r.n, TO_LOCALE_STRING: r.max.toLocaleString(), J: j[r.ink], TO_LOCALE_STRING_2: O().toLocaleString(), TO_LOWER_CASE: t.n.toLowerCase(), TO_LOCALE_STRING_3: o.paper[t.k].toLocaleString() }),
                            choices: c.map((s) => [
                              FL_I18N.L("COUNTERFEIT_BILLS_FAKE", { TO_LOCALE_STRING: s.toLocaleString(), N: n(s * e) }),
                              () => {
                                (o.ink[r.ink] -= s),
                                  (o.paper[t.k] -= s),
                                  (function (e, t, o) {
                                    const r = i(),
                                      s = A(),
                                      c = clamp(Math.min(s.cap, H() + t.q + rint(-6, 6)), 1, 99),
                                      l = clamp(0.3 - c / 300 + (r.skill < 20 ? 0.08 : 0), 0.02, 0.35),
                                      h = Math.round(o * l * Math.random());
                                    jCard({
                                      tag: FL_I18N.L("COUNTERFEIT_PRINT_A_BATCH_2"),
                                      iconSrc: s.spr,
                                      title: "Printing...",
                                      lead: FL_I18N.L("COUNTERFEIT_YOUR_IS_RUNNING_BILLS_ON", { N: s.n, TO_LOCALE_STRING: o.toLocaleString(), E: e, TO_LOWER_CASE: t.n.toLowerCase() }),
                                      choices: [[FL_I18N.L("COUNTERFEIT_COLLECT_THE_BILLS"), () => {}]],
                                    });
                                    const d = ev.querySelector(".jcw"),
                                      f = ev.querySelector('[data-c="0"]');
                                    f.classList.add("cf-hide"),
                                      (f.onclick = null),
                                      f.insertAdjacentHTML(
                                        "beforebegin",
                                        `<div class="cf-prog"><u></u></div><div class="cf-cap">${FL_I18N.L("COUNTERFEIT_WARMING_UP")}</div>`,
                                      );
                                    const p = d.querySelector(".cf-prog u"),
                                      u = d.querySelector(".cf-cap"),
                                      y = [
                                        [
                                          FL_I18N.L("COUNTERFEIT_WARMING_UP_THE_PRESS"),
                                          () =>
                                            a(
                                              "press" === s.ink ? "press-start.mp3" : "a16_sndBoost.wav",
                                              0.5,
                                              1,
                                              0,
                                              2.6,
                                            ),
                                        ],
                                        [FL_I18N.L("COUNTERFEIT_PRINTING_THE_FRONTS"), null],
                                        [FL_I18N.L("COUNTERFEIT_PRINTING_THE_BACKS"), null],
                                        [
                                          t.bleach
                                            ? FL_I18N.L("COUNTERFEIT_DRYING_THE_BLEACHED_BILLS")
                                            : FL_I18N.L("COUNTERFEIT_ADDING_THE_SECURITY_FEATURES"),
                                          null,
                                        ],
                                        [
                                          FL_I18N.L("COUNTERFEIT_CUTTING_THE_SHEETS"),
                                          () => {
                                            a("paper-cut.mp3", 0.9), a("paper-cut.mp3", 0.9, 1.1, 350);
                                          },
                                        ],
                                        [
                                          FL_I18N.L("COUNTERFEIT_STACKING_THE_BILLS"),
                                          () => a("paper-shuffle.mp3", 0.7, 1, 0, 2.4),
                                        ],
                                      ];
                                    let g = 0,
                                      m = null;
                                    const k = () => {
                                        if (!evWrap.classList.contains("open")) return void clearInterval(m);
                                        const [e, t] = y[g];
                                        if (
                                          ((u.textContent = e),
                                          (p.style.width = `${Math.round(((g + 1) / y.length) * 100)}%`),
                                          t && t(),
                                          clearInterval(m),
                                          (1 !== g && 2 !== g) ||
                                            (m = setInterval(
                                              () => a("print-run.mp3", 0.55, 0.9 + 0.2 * Math.random()),
                                              420,
                                            )),
                                          ++g < y.length)
                                        )
                                          return setTimeout(k, 1 === g ? 1100 : 1400);
                                        setTimeout(b, 1300);
                                      },
                                      b = () => {
                                        clearInterval(m);
                                        const i = o - h;
                                        i &&
                                          r.stacks.push({
                                            id: ++r.uid,
                                            denom: e,
                                            n: i,
                                            q: c,
                                            paper: t.k,
                                            age: state.age,
                                          }),
                                          r.batches++,
                                          (r.printed += i * e),
                                          (r.skill = clamp(r.skill + rint(2, 5))),
                                          D(rint(1, 3) + (o >= 5e3 ? 3 : 0)),
                                          say(FL_I18N.L("COUNTERFEIT_I_PRINTED_FAKE_BILLS", { TO_LOCALE_STRING: i.toLocaleString(), E: e })),
                                          (u.textContent = FL_I18N.L("COUNTERFEIT_DONE")),
                                          a("paper-slide.mp3", 0.8),
                                          (d.querySelector(".lead").innerHTML =
                                            FL_I18N.L("COUNTERFEIT_FAKE_BILLS_COME_OFF_THE", { TO_LOCALE_STRING: i.toLocaleString(), E: e, N: n(i * e) }) +
                                            (h
                                              ? FL_I18N.L("COUNTERFEIT_CAME_OUT_SMEARED_OR_MISALIGNED", { TO_LOCALE_STRING: h.toLocaleString() })
                                              : "") +
                                            `<br><br><b>${FL_I18N.L("FERTILITY_AND_QUALITY")}</b> <span style="color:${z(c)}">${G(c)}</span>`),
                                          (d.querySelector("h4 span").textContent = FL_I18N.L("COUNTERFEIT_BATCH_PRINTED")),
                                          f.classList.remove("cf-hide"),
                                          (f.onclick = () => {
                                            evWrap.classList.remove("open"), _();
                                          });
                                      };
                                    setTimeout(k, 400);
                                  })(e, t, s);
                              },
                            ]),
                          });
                        })(e, t),
                    ]),
                  });
                })(e),
            ]),
          })
        : X("paper", "office")
      : X(j[t.ink], L.find((e) => e.ink === t.ink).shop);
  }
  function ee() {
    const e = i(),
      t = (function () {
        const e = i();
        if (e.stores) return e.stores;
        const t = state.city || (COUNTRIES[state.country] || [])[1] || FL_I18N.L("HOUSING_CARS_MAIN_STREET");
        return (e.stores = I.map((e) => ({ k: e.k, name: e.n(chance(0.35) ? t : any(LAST)) })));
      })();
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("COUNTERFEIT_PICK_A_STORE")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = _);
    (sList.innerHTML =
      `<div class="sec">${FL_I18N.L("COUNTERFEIT_STORES_THIS_YEAR")}</div>` +
      t
        .map((t, n) => {
          const i = Y(t),
            a = e.banned.includes(t.name),
            [o, r] = ((e) => {
              const t = e.look + e.pen + e.uv + 1.5 * e.mach;
              return t < 0.7
                ? [FL_I18N.L("COUNTERFEIT_LOW_RISK"), "#2fa03b"]
                : t < 1.3
                  ? [FL_I18N.L("COUNTERFEIT_MEDIUM_RISK"), "#f5841f"]
                  : [FL_I18N.L("COUNTERFEIT_HIGH_RISK"), "#b3261e"];
            })(i);
          return `<div class="row cf-item${a ? " dis" : ""}" data-st="${n}"><img src="${i.ico}"${a ? ' style="filter:grayscale(1);opacity:.5"' : ""}><div class="t"><b>${t.name}</b><span>${a ? FL_I18N.L("COUNTERFEIT_YOU_RE_BANNED_FROM_HERE") : `${FL_I18N.L("COUNTERFEIT_TAKES_UP_TO", { MAX: i.max })} <strong class="cf-risk" style="color:${r}">${o}</strong>${i.refund ? " · buy &amp; return" : i.chips ? FL_I18N.L("COUNTERFEIT_CASH_OUT_CHIPS") : i.deposit ? " · deposit" : ""}`}</span></div>${a ? "" : DOTS}</div>`;
        })
        .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-st]").forEach(
        (e) =>
          (e.onclick = () => {
            e.classList.contains("dis") || (play("choice"), te(t[+e.dataset.st]));
          }),
      );
  }
  function te(e) {
    const t = i(),
      s = Y(e),
      c = t.stacks.filter((e) => e.denom <= s.max);
    if (!c.length)
      return jCard({
        tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
        iconSrc: s.ico,
        title: e.name,
        lead: FL_I18N.L("COUNTERFEIT_WON_T_TAKE_ANYTHING_BIGGER", { NAME: e.name, MAX: s.max }),
        ok: ee,
      });
    const l = [
      s.pen > 0.4 && FL_I18N.L("COUNTERFEIT_DETECTOR_PENS"),
      s.uv > 0.3 && FL_I18N.L("COUNTERFEIT_UV_LIGHTS"),
      s.mach > 0.3 && FL_I18N.L("COUNTERFEIT_BILL_SCANNERS"),
    ].filter(Boolean);
    jCard({
      tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
      iconSrc: s.ico,
      title: e.name,
      close: ee,
      lead:
        (s.refund
          ? FL_I18N.L("COUNTERFEIT_BUY_WITH_FAKE_BILLS_THEN", { WHAT: s.what })
          : s.chips
            ? FL_I18N.L("COUNTERFEIT_BUY_CHIPS_WITH_FAKE_BILLS")
            : s.deposit
              ? FL_I18N.L("COUNTERFEIT_DEPOSIT_FAKE_BILLS_STRAIGHT_INTO")
              : FL_I18N.L("COUNTERFEIT_BUY_WITH_A_FAKE_BILL", { WHAT: s.what })) +
        (l.length
          ? `<br><br>${FL_I18N.L("COUNTERFEIT_CASHIERS_HERE_USE", { JOIN: l.join(" and ") })}`
          : `<br><br>${FL_I18N.L("COUNTERFEIT_THE_STAFF_HERE_BARELY_LOOK")}`),
      rows: c.map((e) => [`$${e.denom} · ${G(e.q)}`, FL_I18N.L("COUNTERFEIT_BILLS", { TO_LOCALE_STRING: e.n.toLocaleString() })]),
      choices: c.map((t) => [
        FL_I18N.L("COUNTERFEIT_USE_S", { DENOM: t.denom, G: G(t.q) }),
        () =>
          (function (e, t) {
            const s = Y(e),
              c = s.refund || s.chips || s.deposit,
              l = (c ? [10, 40, 100] : [1, 5, 15]).filter((e) => e <= t.n);
            l.length || l.push(t.n);
            jCard({
              tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
              iconSrc: s.ico,
              title: FL_I18N.L("COUNTERFEIT_HOW_MANY_BILLS"),
              close: () => te(e),
              lead: c
                ? FL_I18N.L("COUNTERFEIT_CASHIERS_ONLY_CHECK_A_FEW")
                : FL_I18N.L("COUNTERFEIT_YOU_HIT_THE_REGISTER_A"),
              choices: l.map((s) => [
                FL_I18N.L("COUNTERFEIT_BILL", { S: s, VALUE: 1 === s ? "" : "s", N: n(s * t.denom) }),
                () =>
                  (function (e, t, s) {
                    const c = i(),
                      l = Y(e),
                      h =
                        ((function (e, t) {
                          const n = i(),
                            a = t.q,
                            o = "bleach" === t.paper,
                            r = {
                              look: clamp((72 - a) / 120, 0.002, 0.6),
                              pen: F("pen") ? 0.008 : o ? 0.02 : "copy" === t.paper ? 0.95 : 0.45,
                              uv: F("uv") ? 0.01 : o ? 0.25 : 0.6,
                              mach: a >= 90 ? 0.03 : a >= 80 ? 0.25 : 0.85,
                            },
                            s =
                              (1 - e.look * r.look) *
                              (1 - e.pen * r.pen) *
                              (1 - e.uv * r.uv) *
                              (1 - e.mach * r.mach);
                          return clamp(
                            (1 - s) * { 20: 1, 50: 1.1, 100: 1.25 }[t.denom] * (1 + n.heat / 250),
                            0.002,
                            0.97,
                          );
                        })(l, t) *
                          ((e) => Math.min(e, 2 + Math.ceil(e / 10)))(s)) /
                        s;
                    a("store-bell.mp3", 0.7),
                      ((e, t = 0.5) => {
                        r(),
                          (o = new Audio(`sounds/${e}`)),
                          (o.loop = !0),
                          (o.volume = t),
                          o.play().catch(() => {});
                      })("tension-bass.mp3", 0.35),
                      jCard({
                        tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
                        iconSrc: l.ico,
                        title: e.name,
                        lead: l.chips
                          ? FL_I18N.L("COUNTERFEIT_YOU_WALK_UP_TO_THE")
                          : l.deposit
                            ? FL_I18N.L("COUNTERFEIT_YOU_FILL_OUT_A_DEPOSIT")
                            : FL_I18N.L("COUNTERFEIT_YOU_WALK_IN_AND_GRAB", { WHAT: l.what }),
                        choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => {}]],
                      });
                    const d = ev.querySelector(".jcw"),
                      f = ev.querySelector('[data-c="0"]');
                    f.classList.add("cf-hide"),
                      (f.onclick = null),
                      f.insertAdjacentHTML(
                        "beforebegin",
                        `<div class="cf-bills">${Array.from({ length: Math.min(s, 50) }, () => `<i class="cf-bill">$${t.denom}</i>`).join("")}</div><div class="cf-cap">${FL_I18N.L("COUNTERFEIT_WAITING_IN_LINE")}</div>`,
                      );
                    const p = [...d.querySelectorAll(".cf-bill")],
                      u = d.querySelector(".cf-cap");
                    let y = 0,
                      g = 0;
                    const m = s > 40 ? 90 : s > 15 ? 170 : s > 5 ? 420 : 1100,
                      k = [
                        [l.pen, FL_I18N.L("COUNTERFEIT_THE_CASHIER_SWIPES_IT_WITH"), "pen-mark.mp3"],
                        [l.uv, FL_I18N.L("COUNTERFEIT_THE_CASHIER_HOLDS_IT_UNDER"), "lock-beep.mp3"],
                        [l.mach, FL_I18N.L("COUNTERFEIT_THE_BILL_GOES_THROUGH_A"), "scanner-beep.mp3"],
                        [1, FL_I18N.L("COUNTERFEIT_THE_CASHIER_LOOKS_THE_BILL"), "paper-slide.mp3"],
                      ],
                      b = () => {
                        if (!evWrap.classList.contains("open")) return r();
                        if (y >= s) return w();
                        const n = p[Math.min(y, p.length - 1)];
                        n.classList.add("cur");
                        const [, o, c] = k.find((e) => Math.random() < e[0]);
                        (u.textContent = s > 1 ? FL_I18N.L("COUNTERFEIT_BILL_OF", { VALUE: y + 1, S: s, O: o }) : o),
                          (m >= 400 || y % 5 == 0) &&
                            a(c, 0.6, 1, 150, Math.min(1.2, Math.max(0.4, m / 1e3))),
                          setTimeout(() => {
                            if ((n.classList.remove("cur"), chance(h)))
                              return (
                                n.classList.add("bad"),
                                r(),
                                (function (e, t, n, o, r) {
                                  const s = i(),
                                    c = Y(e);
                                  o &&
                                    (ne(t, o),
                                    (state.money += Math.round(r)),
                                    (s.passed += o * t.denom),
                                    (s.earned += Math.round(r)),
                                    renderStats());
                                  D(rint(5, 9)), a("a16_sndStopMan.wav", 0.8);
                                  const l = any([
                                    FL_I18N.L("COUNTERFEIT_HOLD_ON_THIS_DOESN_T", { DENOM: t.denom }),
                                    FL_I18N.L("COUNTERFEIT_THE_PEN_MARK_TURNED_BLACK"),
                                    FL_I18N.L("COUNTERFEIT_THIS_BILL_FEELS_WEIRD_WHERE"),
                                    FL_I18N.L("COUNTERFEIT_I_M_GONNA_HAVE_TO"),
                                    FL_I18N.L("COUNTERFEIT_OUR_SCANNER_REJECTED_THIS_BILL"),
                                  ]);
                                  jCard({
                                    tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
                                    iconSrc: c.ico,
                                    title: FL_I18N.L("COUNTERFEIT_BUSTED"),
                                    lead: `${FL_I18N.L("COUNTERFEIT_THEN_THE_CASHIER_STOPS", { VALUE: o ? FL_I18N.L("COUNTERFEIT_BILL_GOT_THROUGH", { O: o, VALUE: 1 === o ? "" : "s" }) : "" })}<br><br>${l}`,
                                    choices: [
                                      [FL_I18N.L("PRISON_EVENTS_PLAY_DUMB"), () => ie(e, t, "dumb", n - o)],
                                      [FL_I18N.L("COUNTERFEIT_GRAB_THE_MONEY_AND_RUN"), () => ie(e, t, "run", n - o)],
                                      [FL_I18N.L("COUNTERFEIT_WAIT_FOR_THE_POLICE"), () => ie(e, t, "wait", n - o)],
                                    ],
                                  });
                                })(e, t, s, y, g)
                              );
                            n.classList.add("ok"),
                              y++,
                              (g +=
                                l.deposit || l.chips
                                  ? t.denom * (l.chips ? 0.97 : 1)
                                  : l.refund
                                    ? 0.98 * t.denom
                                    : t.denom - rint(...l.buy)),
                              l.refund ||
                                l.chips ||
                                l.deposit ||
                                !(m >= 400 || y % 5 == 0) ||
                                a("coins-change.mp3", 0.5, 1, 100),
                              b();
                          }, m);
                      },
                      w = () => {
                        r(),
                          ne(t, s),
                          (g = Math.max(0, Math.round(g))),
                          (state.money += g),
                          renderStats(),
                          (c.passed += s * t.denom),
                          (c.earned += g),
                          (c.skill = clamp(c.skill + 1)),
                          D(Math.ceil((s * t.denom) / 2500) + (l.deposit ? 4 : 0)),
                          (u.textContent = FL_I18N.L("COUNTERFEIT_NOBODY_NOTICED_A_THING")),
                          a("a16_sndChaChing.wav", 0.9, 1, 200),
                          say(
                            FL_I18N.L("COUNTERFEIT_I_PASSED_FAKE_BILL_AT", { S: s, DENOM: t.denom, VALUE: 1 === s ? "" : "s", NAME: e.name, N: n(g) }),
                          ),
                          (d.querySelector("h4 span").textContent = FL_I18N.L("COUNTERFEIT_GOT_AWAY_WITH_IT")),
                          (d.querySelector(".lead").innerHTML =
                            `${l.refund ? FL_I18N.L("COUNTERFEIT_YOU_RETURN_THE_NEXT_DAY", { WHAT: l.what }) : l.chips ? FL_I18N.L("COUNTERFEIT_YOU_PLAY_A_FEW_HANDS") : l.deposit ? FL_I18N.L("COUNTERFEIT_THE_DEPOSIT_CLEARS") : FL_I18N.L("COUNTERFEIT_YOU_POCKET_THE_REAL_CHANGE")}<br><br><b>${FL_I18N.L("COUNTERFEIT_REAL_MONEY")}</b> ${n(g)}`),
                          (f.textContent = FL_I18N.L("MILEV_SEALS_LEAVE")),
                          f.classList.remove("cf-hide"),
                          (f.onclick = () => {
                            evWrap.classList.remove("open"), ee();
                          });
                      };
                    setTimeout(b, 1200);
                  })(e, t, s),
              ]),
            });
          })(e, t),
      ]),
    });
  }
  const ne = (e, t) => {
    e.n -= t;
    const n = i();
    e.n <= 0 && n.stacks.splice(n.stacks.indexOf(e), 1);
  };
  function ie(t, o, r, s) {
    const c = i(),
      l = Y(t);
    c.banned.includes(t.name) || c.banned.push(t.name);
    const h = { dumb: l.keep - c.heat / 300, run: l.deposit || l.chips ? 0.35 : 0.65, wait: 0.5 * l.keep }[r];
    if (
      ("run" === r &&
        [0, 180, 360, 540].forEach((e, t) =>
          a(t % 2 ? "a16_sndFootstep2.wav" : "a16_sndFootstep1.wav", 0.8, 1.1, e),
        ),
      chance(h))
    )
      return (
        ne(o, 1),
        D("run" === r ? 10 : 4),
        say(FL_I18N.L("COUNTERFEIT_A_CASHIER_AT_CAUGHT_ME", { NAME: t.name, DENOM: o.denom })),
        K(
          "run" === r ? FL_I18N.L("COUNTERFEIT_GOT_AWAY") : FL_I18N.L("BUSINESSES_AND_LET_GO"),
          "run" === r
            ? FL_I18N.L("COUNTERFEIT_YOU_BOLT_OUT_THE_DOOR", { NAME: t.name })
            : "wait" === r
              ? FL_I18N.L("COUNTERFEIT_THE_MANAGER_DECIDES_IT_S")
              : FL_I18N.L("COUNTERFEIT_I_GOT_IT_FROM_THE", { NAME: t.name }),
          l.ico,
        )
      );
    a("siren.mp3", 0.35),
      setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400),
      say(FL_I18N.L("COUNTERFEIT_I_WAS_CAUGHT_TRYING_TO", { DENOM: o.denom, NAME: t.name }));
    const d = Math.min(s, o.n) * o.denom;
    let f = d;
    ne(o, Math.min(s, o.n)), D(20);
    const p = c.heat >= 60 && (c.stacks.length || c.printer);
    p && ((f += R()), (c.stacks = []), (c.printer = null), (c.ink = {}), (c.paper = {}), (c.addons = [])),
      jCard({
        tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
        iconSrc: e("1f46e"),
        title: FL_I18N.L("POOR_FAMILY_ARRESTED"),
        lead:
          FL_I18N.L("COUNTERFEIT_THE_POLICE_SEARCH_YOU_AND", { N: n(d) }) +
          (p
            ? FL_I18N.L("COUNTERFEIT_WITH_A_WARRANT_THEY_RAID")
            : "") +
          FL_I18N.L("COUNTERFEIT_YOU_RE_BANNED_FROM", { NAME: t.name }),
        choices: [
          [
            FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
            () => {
              screen.classList.remove("open"),
                busted(f > 5e3 ? "counterfeiting" : FL_I18N.L("COUNTERFEIT_PASSING_COUNTERFEIT_MONEY"));
            },
          ],
        ],
      });
  }
  function ae() {
    const t = i().contacts.map((e) => [e, B[e]]);
    jCard({
      tag: FL_I18N.L("COUNTERFEIT_MOVE_A_BATCH_2"),
      iconSrc: e("1f4e6"),
      title: FL_I18N.L("COUNTERFEIT_WHO_S_BUYING"),
      close: _,
      rows: t.map(([e, t]) => [
        t.n,
        FL_I18N.L("COUNTERFEIT_OF_FACE_WANTS_MORE_THIS", { ROUND: Math.round(100 * t.cut[0]), ROUND_2: Math.round(100 * t.cut[1]), N: n(oe(e)), VALUE: t.minQ ? ` · ${G(t.minQ)}+ only` : "" }),
      ]),
      choices: t.map(([t, o]) => [
        o.n,
        () =>
          (function (t) {
            const o = i(),
              r = B[t],
              s = oe(t);
            if (s < 20) return K(r.n, FL_I18N.L("COUNTERFEIT_I_M_FULL_UP_COME"), r.ico);
            const c = o.stacks.filter(
              (e) => e.q >= r.minQ && Math.min(e.n, Math.floor(s / e.denom)) >= (r.min || 1),
            );
            if (!c.length)
              return K(
                r.n,
                FL_I18N.L("COUNTERFEIT_LOOKS_OVER_YOUR_BILLS_AND", { N: r.n, VALUE: r.min ? FL_I18N.L("COUNTERFEIT_I_ONLY_DEAL_IN_BATCHES", { TO_LOCALE_STRING: r.min.toLocaleString() }) : "These", TO_LOWER_CASE: G(r.minQ).toLowerCase() }),
                r.ico,
              );
            jCard({
              tag: FL_I18N.L("COUNTERFEIT_MOVE_A_BATCH_2"),
              iconSrc: r.ico,
              title: r.n,
              close: ae,
              lead: `${r.d}<br><br>${FL_I18N.L("COUNTERFEIT_THEY_LL_TAKE_UP_TO", { N: n(s) })}`,
              choices: c.map((o) => {
                const c = Math.min(o.n, Math.floor(s / o.denom)),
                  l = r.cut[0] + (r.cut[1] - r.cut[0]) * Math.min(1, o.q / 90),
                  h = Math.round(c * o.denom * l);
                return [
                  FL_I18N.L("COUNTERFEIT_FOR", { TO_LOCALE_STRING: c.toLocaleString(), DENOM: o.denom, N: n(h) }),
                  () =>
                    (function (t, o, r, s) {
                      const c = i(),
                        l = B[t];
                      if ((a("paper-shuffle.mp3", 0.7, 1, 0, 2.5), chance(l.sting * (1 + c.heat / 50)))) {
                        a("siren.mp3", 0.35), setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400);
                        const i = r * o.denom;
                        return (
                          ne(o, r),
                          (c.contacts = c.contacts.filter((e) => e !== t || "street" === t)),
                          D(30),
                          say(
                            FL_I18N.L("COUNTERFEIT_THE_I_WAS_SELLING_FAKE", { TO_LOWER_CASE: l.n.toLowerCase() }),
                          ),
                          jCard({
                            tag: FL_I18N.L("COUNTERFEIT_MOVE_A_BATCH_2"),
                            iconSrc: e("1f46e"),
                            title: FL_I18N.L("COUNTERFEIT_IT_S_A_STING"),
                            lead: FL_I18N.L("COUNTERFEIT_THE_WAS_WEARING_A_WIRE", { TO_LOWER_CASE: l.n.toLowerCase(), N: n(i) }),
                            choices: [
                              [
                                FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                                () => {
                                  screen.classList.remove("open"), busted("counterfeiting");
                                },
                              ],
                            ],
                          })
                        );
                      }
                      ne(o, r),
                        (c.sold[t] = (c.sold[t] || 0) + r * o.denom),
                        (state.money += s),
                        renderStats(),
                        (c.earned += s),
                        (c.passed += r * o.denom),
                        D(1 + Math.ceil((r * o.denom) / l.heatPer)),
                        setTimeout(chaChing, 500),
                        say(
                          FL_I18N.L("COUNTERFEIT_I_SOLD_FAKE_BILLS_TO", { TO_LOCALE_STRING: r.toLocaleString(), DENOM: o.denom, TO_LOWER_CASE: l.n.toLowerCase(), N: n(s) }),
                        ),
                        K(
                          FL_I18N.L("COUNTERFEIT_DEAL_DONE"),
                          FL_I18N.L("COUNTERFEIT_THE_COUNTS_THE_STACK_NODS", { TO_LOWER_CASE: l.n.toLowerCase(), N: n(s) }),
                          l.ico,
                        );
                    })(t, o, c, h),
                ];
              }),
            });
          })(t),
      ]),
    });
  }
  const oe = (e) => Math.max(0, B[e].cap - (i().sold[e] || 0));
  function re() {
    const t = i(),
      a = Object.entries(B).filter(([e]) => !t.contacts.includes(e));
    if (!a.length) return K(FL_I18N.L("COUNTERFEIT_FIND_A_CONTACT_2"), FL_I18N.L("COUNTERFEIT_YOU_ALREADY_KNOW_EVERY_BUYER"), e("1f91d"));
    jCard({
      tag: FL_I18N.L("COUNTERFEIT_FIND_A_CONTACT_2"),
      iconSrc: e("1f91d"),
      title: FL_I18N.L("COUNTERFEIT_WHO_DO_YOU_WANT_TO"),
      close: _,
      lead: FL_I18N.L("COUNTERFEIT_ASKING_AROUND_COSTS_MONEY_AND"),
      rows: a.map(([, e]) => [e.n, FL_I18N.L("COUNTERFEIT_TO_ASK_AROUND", { N: n(e.cost) })]),
      choices: a.map(([i, a]) => [
        `${a.n} (${n(a.cost)})`,
        () =>
          state.money < a.cost
            ? K(
                FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
                FL_I18N.L("COUNTERFEIT_ASKING_AROUND_FOR_A_COSTS", { TO_LOWER_CASE: a.n.toLowerCase(), N: n(a.cost) }),
                e("1f4b8"),
              )
            : ((state.money -= a.cost),
              renderStats(),
              chance(0.12)
                ? (D(15),
                  say(FL_I18N.L("COUNTERFEIT_SOMEONE_I_ASKED_ABOUT_SELLING")),
                  K(
                    FL_I18N.L("MAFIA_INFORMANT"),
                    FL_I18N.L("COUNTERFEIT_SOMEONE_YOU_ASKED_AROUND_WITH"),
                    e("1f46e"),
                  ))
                : chance(a.find)
                  ? (t.contacts.push(i),
                    say(FL_I18N.L("COUNTERFEIT_I_MADE_CONTACT_WITH_A", { TO_LOWER_CASE: a.n.toLowerCase() })),
                    void K(FL_I18N.L("COUNTERFEIT_NEW_CONTACT"), FL_I18N.L("COUNTERFEIT_YOU_VE_BEEN_INTRODUCED_TO", { TO_LOWER_CASE: a.n.toLowerCase(), D: a.d }), a.ico))
                  : K(
                      FL_I18N.L("COUNTERFEIT_NO_LUCK"),
                      FL_I18N.L("COUNTERFEIT_NOBODY_WOULD_POINT_YOU_TO", { TO_LOWER_CASE: a.n.toLowerCase() }),
                      a.ico,
                    )),
      ]),
    });
  }
  function se() {
    const e = i();
    jCard({
      tag: FL_I18N.L("COUNTERFEIT_TEST_A_BILL_2"),
      iconSrc: "jobev/magnifier.png",
      title: FL_I18N.L("COUNTERFEIT_WHICH_STACK"),
      close: _,
      choices: e.stacks.map((e) => [
        `$${e.denom} (${e.n.toLocaleString()} bills)`,
        () => {
          a("pen-mark.mp3", 0.8);
          const t = "bleach" === e.paper,
            n = F("pen") || t ? FL_I18N.L("COUNTERFEIT_STAYS_YELLOW_PASSES") : FL_I18N.L("COUNTERFEIT_TURNS_BLACK_FAILS"),
            i = F("uv")
              ? FL_I18N.L("COUNTERFEIT_GLOWS_THE_RIGHT_COLOR_PASSES")
              : t
                ? FL_I18N.L("COUNTERFEIT_GLOWS_FAINTLY_IFFY")
                : FL_I18N.L("COUNTERFEIT_STAYS_DARK_FAILS");
          K(FL_I18N.L("COUNTERFEIT_TEST_RESULTS"), FL_I18N.L("COUNTERFEIT_YOU_RUN_THE_SAME_CHECKS"), "jobev/magnifier.png"),
            ev
              .querySelector(".lead")
              .insertAdjacentHTML(
                "afterend",
                `<table class="jc"><tbody><tr><td><b>${FL_I18N.L("COUNTERFEIT_DETECTOR_PEN")}</b> ${n}</td></tr><tr><td><b>${FL_I18N.L("COUNTERFEIT_UV_LIGHT")}</b> ${i}</td></tr><tr><td><b>${FL_I18N.L("COUNTERFEIT_LOOK_AND_FEEL")}</b> <span style="color:${z(e.q)}">${G(e.q)}</span></td></tr><tr><td><b>${FL_I18N.L("COUNTERFEIT_BILL_SCANNER")}</b> ${e.q >= 92 ? "passes" : e.q >= 80 ? FL_I18N.L("COUNTERFEIT_SOMETIMES_PASSES") : "fails"}</td></tr></tbody></table>`,
              );
        },
      ]),
    });
  }
  function ce() {
    const e = N();
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = FL_I18N.L("COUNTERFEIT_SUPPLY_SHOPS_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = _),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("COUNTERFEIT_STORES")}</div>` +
        P.filter((e) => !e.dark)
          .map((t) => le(t, e[t.k]))
          .join("") +
        `<div class="sec">${FL_I18N.L("ARTTHEFT_BLACK_MARKET")}</div>` +
        P.filter((e) => e.dark)
          .map((t) => le(t, e[t.k]))
          .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-shop]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), he(e.dataset.shop);
          }),
      ),
      screen.classList.add("open");
  }
  const le = (e, t) =>
    `<div class="row" data-shop="${e.k}"><img src="${e.ico}"><div class="t"><b>${t}</b><span>${e.s}</span></div>${CHEV}</div>`;
  function he(e) {
    P.find((t) => t.k === e);
    const t = N()[e];
    "function" == typeof syncProfile && syncProfile(),
      (sTitle.textContent = t.toUpperCase()),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = ce);
    const a = [
        [FL_I18N.L("COUNTERFEIT_PRINTERS"), C],
        [FL_I18N.L("COUNTERFEIT_INK_TONER"), L.filter((e) => e.ink)],
        [FL_I18N.L("MUSICIAN_PAPER"), L.filter((e) => e.paper)],
        [FL_I18N.L("COUNTERFEIT_SECURITY_FEATURES"), M],
      ]
        .map(([t, n]) => [t, n.filter((t) => t.shop === e)])
        .filter(([, e]) => e.length),
      o = a.flatMap(([, e]) => e);
    (sList.innerHTML = a
      .map(
        ([e, t]) =>
          `<div class="sec">${e}</div>` +
          t
            .map((e) => {
              const t = i().printer === e.k || (M.includes(e) && F(e.k));
              return `<div class="row cf-item" data-it="${o.indexOf(e)}"><img src="${e.spr}"><div class="t"><b>${e.n} <em>(${e.type})</em></b><span class="sal">${t ? "" : n(e.cost)}</span><span>${(function (
                e,
              ) {
                const t = i(),
                  n = A();
                if (e.max)
                  return t.printer === e.k
                    ? `<strong class="cf-own">${FL_I18N.L("COUNTERFEIT_YOU_OWN_THIS")}</strong>`
                    : FL_I18N.L("COUNTERFEIT_QUALITY_UP_TO_BILLS_A", { Q: e.q, TO_LOCALE_STRING: e.max.toLocaleString() });
                if (e.units) {
                  const t = e.paper || (n && n.ink === e.ink);
                  return FL_I18N.L("COUNTERFEIT_ENOUGH_FOR_BILLS_2", { TO_LOCALE_STRING: e.units.toLocaleString(), VALUE: t ? "" : ' · <strong class="cf-no">Wrong printer</strong>' });
                }
                return F(e.k)
                  ? `<strong class="cf-own">${FL_I18N.L("COUNTERFEIT_INSTALLED")}</strong>`
                  : e.q
                    ? FL_I18N.L("COUNTERFEIT_QUALITY", { Q: e.q })
                    : FL_I18N.L("COUNTERFEIT_BEATS_DETECTOR_PENS");
              })(e)}</span></div>${DOTS}</div>`;
            })
            .join(""),
      )
      .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-it]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"), de(o[+t.dataset.it], e);
          }),
      ),
      screen.classList.add("open");
  }
  function de(e, t) {
    const a = i(),
      o = A(),
      r = !!e.max,
      s = M.includes(e),
      c = r ? a.printer === e.k : s && F(e.k),
      l = !e.units || e.paper || (o && o.ink === e.ink),
      h = [[FL_I18N.L("HOUSING_CARS_PRICE"), n(e.cost)]];
    r &&
      h.push(
        [FL_I18N.L("COUNTERFEIT_BILL_QUALITY"), `+${e.q}`],
        [FL_I18N.L("COUNTERFEIT_BEST_IT_CAN_EVER_DO"), G(e.cap)],
        [FL_I18N.L("COUNTERFEIT_BILLS_PER_RUN"), e.max.toLocaleString()],
        [FL_I18N.L("COUNTERFEIT_TAKES"), j[e.ink]],
      ),
      e.units &&
        h.push(
          [FL_I18N.L("MARKET_HORSES_GOOD_FOR"), FL_I18N.L("COUNTERFEIT_BILLS", { TO_LOCALE_STRING: e.units.toLocaleString() })],
          [FL_I18N.L("COUNTERFEIT_YOU_HAVE"), FL_I18N.L("COUNTERFEIT_BILLS_WORTH", { INK: (e.ink ? a.ink[e.ink] : a.paper[e.paper]) || 0 })],
        ),
      s &&
        h.push(
          [FL_I18N.L("COUNTERFEIT_BILL_QUALITY"), e.q ? `+${e.q}` : FL_I18N.L("SALON_SURGERY_NO_CHANGE")],
          [
            FL_I18N.L("COUNTERFEIT_BEATS"),
            {
              pen: FL_I18N.L("COUNTERFEIT_DETECTOR_PENS"),
              uv: FL_I18N.L("COUNTERFEIT_UV_LIGHTS"),
              thread: FL_I18N.L("COUNTERFEIT_CLOSE_LOOKS"),
              mark: FL_I18N.L("COUNTERFEIT_HOLDING_IT_UP_TO_THE"),
              holo: FL_I18N.L("COUNTERFEIT_CLOSE_LOOKS_AT_BIG_BILLS"),
            }[e.k],
          ],
        );
    const d = r && o && !c ? Math.round(0.3 * o.cost) : 0;
    d && h.push([FL_I18N.L("COUNTERFEIT_TRADE_IN_YOUR", { N: o.n }), `-${n(d)}`]);
    const f = c
      ? []
      : e.units
        ? [1, 5, 20].map((i) => [FL_I18N.L("COUNTERFEIT_BUY", { VALUE: 1 === i ? "one" : i, N: n(e.cost * i) }), () => fe(e, i, t)])
        : [[FL_I18N.L("COUNTERFEIT_BUY_IT", { N: n(e.cost - d) }), () => fe(e, 1, t, d)]];
    jCard({
      tag: N()[t],
      iconSrc: e.spr,
      title: e.n,
      close: () => he(t),
      lead:
        e.d +
        (l ? "" : `<br><br><strong class="cf-no">${FL_I18N.L("COUNTERFEIT_THIS_WON_T_FIT_YOUR")}</strong>`) +
        (c ? `<br><br><strong class="cf-own">${FL_I18N.L("COUNTERFEIT_YOU_ALREADY_OWN_THIS")}</strong>` : ""),
      rows: h,
      choices: f,
    }),
      ev
        .querySelector(".jcw h4")
        .insertAdjacentHTML("afterend", `<div class="cf-spr"><img src="${e.spr}" alt=""></div>`);
  }
  function fe(t, o, r, s = 0) {
    const c = i(),
      l = t.cost * o - s,
      h = A();
    if (state.money < l)
      return jCard({
        tag: N()[r],
        iconSrc: e("1f4b8"),
        title: FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
        lead: FL_I18N.L("COUNTERFEIT_THAT_COSTS_YOU_ONLY_HAVE", { N: n(l), N_2: n(state.money) }),
        ok: () => de(t, r),
      });
    (state.money -= l),
      renderStats(),
      a("scanner-beep.mp3", 0.5, 1, 0, 0.5),
      a("a16_sndChaChing.wav", 0.6, 1, 350),
      t.max
        ? (c.printer = t.k)
        : t.units
          ? ((t.ink ? c.ink : c.paper)[t.ink || t.paper] =
              ((t.ink ? c.ink[t.ink] : c.paper[t.paper]) || 0) + t.units * o)
          : c.addons.push(t.k),
      say(FL_I18N.L("COUNTERFEIT_I_BOUGHT_AT", { VALUE: o > 1 ? `${o} × ` : "a ", N: t.n, N_2: N()[r] }));
    const d = t.max
      ? FL_I18N.L("COUNTERFEIT_YOUR_BILLS_WILL_NOW_COME", { VALUE: h ? FL_I18N.L("COUNTERFEIT_YOU_TRADE_IN_YOUR_AND", { N: h.n, N_2: t.n }) : FL_I18N.L("COUNTERFEIT_YOU_HAUL_THE_HOME", { N: t.n }), TO_LOWER_CASE: G(H()).toLowerCase() })
      : t.units
        ? FL_I18N.L("COUNTERFEIT_YOU_NOW_HAVE_BILLS", { VALUE: t.ink ? `${j[t.ink]} for ${c.ink[t.ink].toLocaleString()}` : `${T.find((e) => e.k === t.paper).n.toLowerCase()} for ${c.paper[t.paper].toLocaleString()}` })
        : FL_I18N.L("COUNTERFEIT_INSTALLED_YOUR_BILLS_NOW_COME", { TO_LOWER_CASE: G(H()).toLowerCase() });
    jCard({ tag: N()[r], iconSrc: t.spr, title: FL_I18N.L("COUNTERFEIT_PURCHASED"), lead: d, ok: () => he(r) }),
      ev
        .querySelector(".jcw h4")
        .insertAdjacentHTML("afterend", `<div class="cf-spr"><img src="${t.spr}" alt=""></div>`);
  }
  function pe() {
    const e = i(),
      t = A();
    jCard({
      tag: FL_I18N.L("COUNTERFEIT_YOUR_STASH_2"),
      iconSrc: "jobev/vault.png",
      title: FL_I18N.L("COUNTERFEIT_YOUR_STASH_2"),
      close: _,
      lead: e.stacks.length
        ? FL_I18N.L("COUNTERFEIT_FAKE_BILLS_WORTH", { TO_LOCALE_STRING: W().toLocaleString(), N: n(R()) })
        : FL_I18N.L("COUNTERFEIT_NO_FAKE_BILLS_YET_TIME"),
      rows: [
        ...e.stacks.map((e) => [
          `$${e.denom} × ${e.n.toLocaleString()}`,
          `<span style="color:${z(e.q)}">${G(e.q)}</span> · ${T.find((t) => t.k === e.paper).n}`,
        ]),
        [FL_I18N.L("AVATAR_AND_PRINTER"), t ? t.n : FL_I18N.L("JOBS_NONE")],
        ...Object.entries(e.ink)
          .filter(([, e]) => e > 0)
          .map(([e, t]) => [j[e][0].toUpperCase() + j[e].slice(1), FL_I18N.L("COUNTERFEIT_BILLS_WORTH_2", { TO_LOCALE_STRING: t.toLocaleString() })]),
        ...T.filter((t) => e.paper[t.k] > 0).map((t) => [
          t.n,
          FL_I18N.L("COUNTERFEIT_BILLS_WORTH_2", { TO_LOCALE_STRING: e.paper[t.k].toLocaleString() }),
        ]),
        ...(e.addons.length
          ? [[FL_I18N.L("COUNTERFEIT_SECURITY_FEATURES_2"), e.addons.map((e) => M.find((t) => t.k === e).n).join(", ")]]
          : []),
      ],
    });
  }
  function ue() {
    const t = i();
    (t.lowYear = state.age),
      (t.heat = Math.max(0, t.heat - rint(10, 20))),
      say(FL_I18N.L("COUNTERFEIT_I_DECIDED_TO_LAY_LOW")),
      K(
        FL_I18N.L("COUNTERFEIT_LAYING_LOW"),
        FL_I18N.L("COUNTERFEIT_YOU_PACK_THE_PRESS_AWAY"),
        e("1f576-fe0f"),
      );
  }
  function ye() {
    jCard({
      tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
      iconSrc: e("1f525"),
      title: FL_I18N.L("COUNTERFEIT_BURN_THE_EVIDENCE_2"),
      close: _,
      lead: FL_I18N.L("COUNTERFEIT_THIS_DESTROYS_ALL_FAKE_BILLS", { TO_LOCALE_STRING: W().toLocaleString(), N: n(R()) }),
      choices: [
        [
          FL_I18N.L("COUNTERFEIT_BURN_IT_ALL"),
          () => {
            const t = i();
            (t.stacks = []),
              (t.heat = Math.max(0, t.heat - 10)),
              a("a16_sndFlashlightOn.wav", 0.6),
              say(FL_I18N.L("COUNTERFEIT_I_BURNED_ALL_OF_MY")),
              K(FL_I18N.L("CLIQUES_BURNED"), FL_I18N.L("COUNTERFEIT_YOU_FEED_EVERY_LAST_BILL"), e("1f525"));
          },
        ],
        [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), _],
      ],
    });
  }
  function ge() {
    jCard({
      tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
      iconSrc: "jobev/flag-white.png",
      title: FL_I18N.L("COUNTERFEIT_GIVE_UP"),
      close: _,
      lead: FL_I18N.L("COUNTERFEIT_YOU_LL_DESTROY_YOUR_SETUP"),
      choices: [
        [
          FL_I18N.L("MILEV_GENERAL_SHUT_IT_DOWN"),
          () => {
            const e = i(),
              t = e.heat,
              n = e.banned,
              a = e.stores;
            (state.counterfeit = null),
              Object.assign(i(), { heat: t, banned: n, stores: a }),
              say(FL_I18N.L("COUNTERFEIT_I_SHUT_DOWN_MY_COUNTERFEITING")),
              screen.classList.remove("open"),
              notice(
                FL_I18N.L("COUNTERFEIT_OUT_OF_THE_GAME"),
                FL_I18N.L("COUNTERFEIT_YOU_SMASH_THE_PRINTER_BURN"),
                null,
                !0,
              );
          },
        ],
        [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), _],
      ],
    });
  }
  function me() {
    const e = Q.filter((e) => e !== i().alias)
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);
    jCard({
      tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
      iconSrc: "jobev/disguise-mask.png",
      title: FL_I18N.L("COUNTERFEIT_RENAME"),
      close: _,
      lead: FL_I18N.L("COUNTERFEIT_WHAT_SHOULD_THE_STREET_CALL"),
      choices: e.map((e) => [
        e,
        () => {
          (i().alias = e), _();
        },
      ]),
    });
  }
  document.getElementById("ageBtn").addEventListener("click", () => {
    const t = state.counterfeit;
    if (!t || state.dead) return;
    if (((t.stores = null), (t.banned = []), (t.sold = {}), state.prison)) return;
    const i = t.lowYear === state.age - 1;
    (t.heat = Math.max(0, t.heat - rint(i ? 15 : 5, i ? 30 : 12))),
      t.heat < 55 ||
        (!t.printer && !t.stacks.length) ||
        !chance((t.heat - 45) / 120) ||
        setTimeout(() => {
          const i = R(),
            o = A() ? A().n : null;
          (t.stacks = []),
            (t.printer = null),
            (t.ink = {}),
            (t.paper = {}),
            (t.addons = []),
            (t.heat = 30),
            say(FL_I18N.L("COUNTERFEIT_THE_SECRET_SERVICE_RAIDED_MY")),
            a("siren.mp3", 0.35),
            crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
            jCard({
              tag: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
              iconSrc: e("1f46e"),
              title: FL_I18N.L("COUNTERFEIT_SECRET_SERVICE_RAID"),
              lead: FL_I18N.L("COUNTERFEIT_FEDERAL_AGENTS_KICK_YOUR_DOOR", { VALUE: o ? ` They haul away your ${o}` : "", VALUE_2: i ? FL_I18N.L("COUNTERFEIT_IN_FAKE_BILLS", { VALUE: o ? " and" : " They seize", N: n(i) }) : "" }),
              choices: [
                [
                  FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
                  () => {
                    screen.classList.remove("open"), busted("counterfeiting");
                  },
                ],
              ],
            });
        }, 900);
  }),
    (window.COUNTERFEIT = {
      open: function () {
        if (state.age < 16)
          return notice(FL_I18N.L("CRIME_AND_COUNTERFEITING"), FL_I18N.L("COUNTERFEIT_YOU_RE_TOO_YOUNG_TO"), null, !0);
        if (!i().alias)
          return (function () {
            const e = Q.slice()
              .sort(() => Math.random() - 0.5)
              .slice(0, 3);
            jCard({
              tag: FL_I18N.L("SETUP_AND_CRIME"),
              iconSrc: t,
              title: FL_I18N.L("CRIME_AND_COUNTERFEITING"),
              close: !0,
              lead: FL_I18N.L("COUNTERFEIT_YOU_VE_READ_EVERY_ARTICLE"),
              choices: e.map((e) => [
                e,
                () => {
                  (i().alias = e), say(FL_I18N.L("COUNTERFEIT_I_STARTED_A_COUNTERFEITING_OPERATION", { E: e })), V();
                },
              ]),
            });
          })();
        V();
      },
    });
})();
