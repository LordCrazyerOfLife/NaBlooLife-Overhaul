/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `jewelry/${e}.png`,
    a = (e) => Math.max(5, 5 * Math.round((e * goodsLvl("jewel")) / 5));
  Object.assign(CHARGES, { fraud: [1, 5] });
  const n = 1.85,
    t = {
      Diamond: ["clear", 8e3],
      Emerald: ["green", 6500],
      Ruby: ["red", 5e3],
      Sapphire: ["indigo", 4200],
      Aquamarine: ["blue", 1500],
      Amethyst: ["purple", 700],
      Pearl: ["pearl", 1200],
      "Black Diamond": ["black", 3500],
    },
    i = {
      blue: [FL_I18N.L("AVATAR_AND_SAPPHIRE"), 4200],
      orange: [FL_I18N.L("JEWELRY_FIRE_OPAL"), 1800],
      pink: [FL_I18N.L("JEWELRY_PINK_DIAMOND"), 11e3],
      red: [FL_I18N.L("AVATAR_AND_RUBY"), 5e3],
      turquoise: [FL_I18N.L("JEWELRY_PARAIBA_TOURMALINE"), 7e3],
      yellow: [FL_I18N.L("JEWELRY_YELLOW_DIAMOND"), 7500],
    },
    o = [
      [FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), "white", 1.15],
      [FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), "white", 1.08],
      ["18K Gold", "yellow", 1.05],
      ["14K Gold", "yellow", 1],
      [FL_I18N.L("JEWELRY_14K_WHITE_GOLD"), "white", 1],
      [FL_I18N.L("JEWELRY_STERLING_SILVER"), "white", 0.8],
    ],
    l = [
      ["ring", "ring", !1, 12, 1, (e) => FL_I18N.L("JEWELRY_RING", { E: e })],
      ["earrings", "earrings", !0, 7, 0.9, (e) => FL_I18N.L("JEWELRY_EARRINGS", { E: e })],
      ["pendant", "necklace", !1, 7, 0.8, (e) => FL_I18N.L("JEWELRY_PENDANT_NECKLACE", { E: e })],
      ["bracelet", "bracelet", !1, 6, 1.1, (e) => FL_I18N.L("JEWELRY_TENNIS_BRACELET", { E: e })],
    ],
    r = FL_I18N.L("JEWELRY_LUXURY_GEMS"),
    s = [
      [FL_I18N.L("JEWELRY_THE_POLAR_STAR"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 42, 38e6],
      [FL_I18N.L("JEWELRY_CRIMSON_EMPRESS"), "ring", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 28, 62e6],
      [FL_I18N.L("JEWELRY_VERDANT_THRONE"), "ring", "18K Gold", FL_I18N.L("AVATAR_AND_EMERALD"), 31, 45e6],
      [FL_I18N.L("JEWELRY_MIDNIGHT_REGENT"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("AVATAR_AND_SAPPHIRE"), 35, 29e6],
      [FL_I18N.L("JEWELRY_BLUSHING_TEARDROP"), "ring", FL_I18N.L("JEWELRY_18K_ROSE_GOLD"), FL_I18N.L("JEWELRY_PINK_DIAMOND"), 18, 85e6],
      [FL_I18N.L("JEWELRY_HEART_OF_SCARLET"), "ring", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 22, 48e6],
      [FL_I18N.L("JEWELRY_GLACIER_CROWN"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 40, 34e6],
      [FL_I18N.L("JEWELRY_IMPERIAL_VIOLET"), "ring", "18K Gold", FL_I18N.L("JEWELRY_PURPLE_DIAMOND"), 12, 55e6],
      [FL_I18N.L("JEWELRY_OBSIDIAN_NIGHT"), "ring", FL_I18N.L("JEWELRY_BLACKENED_PLATINUM"), FL_I18N.L("JEWELRY_BLACK_DIAMOND"), 88, 12e6],
      [FL_I18N.L("JEWELRY_MOON_OF_PERSIA"), "ring", "18K Gold", FL_I18N.L("JEWELRY_NATURAL_PEARL"), 60, 9e6],
      [FL_I18N.L("JEWELRY_AURORA_OPAL"), "ring", "18K Gold", FL_I18N.L("JEWELRY_BLACK_OPAL"), 45, 85e5],
      [FL_I18N.L("JEWELRY_SILVER_COMET"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 33, 27e6],
      [FL_I18N.L("JEWELRY_FOREST_TEAR"), "ring", "18K Gold", FL_I18N.L("AVATAR_AND_EMERALD"), 26, 39e6],
      [FL_I18N.L("JEWELRY_CEYLON_SOVEREIGN"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("AVATAR_AND_SAPPHIRE"), 48, 31e6],
      [FL_I18N.L("JEWELRY_BURMA_FLAME"), "ring", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 25, 7e7],
      [FL_I18N.L("JEWELRY_SAKURA_DREAM"), "ring", FL_I18N.L("JEWELRY_18K_ROSE_GOLD"), FL_I18N.L("JEWELRY_PINK_DIAMOND"), 20, 95e6],
      [FL_I18N.L("JEWELRY_GOLDEN_SUN"), "ring", "18K Gold", FL_I18N.L("JEWELRY_YELLOW_DIAMOND"), 55, 22e6],
      [FL_I18N.L("JEWELRY_PARAIBA_LAGOON"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("JEWELRY_PARAIBA_TOURMALINE"), 30, 18e6],
      [FL_I18N.L("JEWELRY_RAVEN_S_TEAR"), "ring", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), FL_I18N.L("JEWELRY_BLACK_DIAMOND"), 70, 11e6],
      [FL_I18N.L("JEWELRY_ROSE_HEART"), "ring", FL_I18N.L("JEWELRY_18K_ROSE_GOLD"), FL_I18N.L("JEWELRY_PINK_DIAMOND"), 16, 78e6],
      [FL_I18N.L("JEWELRY_ICE_PALACE"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 52, 49e6],
      [FL_I18N.L("JEWELRY_COLOMBIAN_QUEEN"), "ring", "18K Gold", FL_I18N.L("AVATAR_AND_EMERALD"), 29, 36e6],
      [FL_I18N.L("JEWELRY_VIOLET_MAJESTY"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("JEWELRY_PURPLE_DIAMOND"), 14, 64e6],
      [FL_I18N.L("JEWELRY_SUNBURST_RUBY"), "ring", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 24, 57e6],
      [FL_I18N.L("JEWELRY_TRINITY_ETERNAL"), "ring", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 30, 26e6],
      [FL_I18N.L("JEWELRY_TRIPLE_CROSSOVER"), "ring", FL_I18N.L("JEWELRY_TRI_COLOR_GOLD"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 12, 8e6],
      [FL_I18N.L("JEWELRY_PAVE_IMPERIAL"), "ring", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 15, 1e7],
      [FL_I18N.L("JEWELRY_OCEAN_ETERNITY"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("AVATAR_AND_SAPPHIRE"), 18, 14e6],
      [FL_I18N.L("JEWELRY_CORONATION_RING"), "ring", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 20, 21e6],
      [FL_I18N.L("JEWELRY_BLOSSOM_RUBY"), "ring", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 19, 33e6],
      [FL_I18N.L("JEWELRY_SAPPHIRE_OF_THE_SEAS"), "necklace", "18K Gold", FL_I18N.L("AVATAR_AND_SAPPHIRE"), 60, 42e6],
      [FL_I18N.L("JEWELRY_EMERALD_MONARCH"), "necklace", "18K Gold", FL_I18N.L("AVATAR_AND_EMERALD"), 50, 47e6],
      [FL_I18N.L("JEWELRY_STAR_OF_THE_NORTH"), "necklace", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 75, 88e6],
      [FL_I18N.L("JEWELRY_DRAGON_S_BLOOD"), "necklace", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 40, 11e7],
      [FL_I18N.L("JEWELRY_HEART_OF_THE_DEEP"), "necklace", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("AVATAR_AND_SAPPHIRE"), 65, 15e7],
      [FL_I18N.L("JEWELRY_THE_PINK_LEGACY"), "necklace", FL_I18N.L("JEWELRY_18K_ROSE_GOLD"), FL_I18N.L("JEWELRY_PINK_DIAMOND"), 30, 25e7],
      [FL_I18N.L("JEWELRY_THE_GOLIATH_LINK"), "chain", "24K Gold", null, 0, 6e6],
      [FL_I18N.L("JEWELRY_GLACIER_TENNIS_CHAIN"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 120, 28e6],
      [FL_I18N.L("JEWELRY_FROZEN_CUBAN"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 95, 19e6],
      [FL_I18N.L("JEWELRY_ROSE_MONARCH_LINK"), "chain", FL_I18N.L("JEWELRY_18K_ROSE_GOLD"), null, 0, 55e5],
      [FL_I18N.L("JEWELRY_GOLDEN_ROPE_OF_MIDAS"), "chain", "24K Gold", null, 0, 7e6],
      [FL_I18N.L("JEWELRY_EMERALD_CUT_AVALANCHE"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 160, 46e6],
      [FL_I18N.L("JEWELRY_CHANDELIER_DRIP"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 85, 24e6],
      [FL_I18N.L("JEWELRY_TRIPLE_CROWN_CUBAN"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 25, 12e6],
      [FL_I18N.L("JEWELRY_RUBY_ROYALE_COLLAR"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 110, 58e6],
      [FL_I18N.L("JEWELRY_KING_OF_THE_JUNGLE"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 60, 16e6],
      [FL_I18N.L("JEWELRY_MIDNIGHT_CLOVER"), "chain", "18K Gold", FL_I18N.L("JEWELRY_BLACK_ONYX"), 40, 45e5],
      [FL_I18N.L("JEWELRY_HOLY_ICE_CROSS"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 90, 22e6],
      [FL_I18N.L("JEWELRY_TWO_TONE_AVALANCHE"), "chain", FL_I18N.L("JEWELRY_TWO_TONE_GOLD"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 130, 26e6],
      [FL_I18N.L("JEWELRY_SAPPHIRE_RIVIERA"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("AVATAR_AND_SAPPHIRE"), 140, 51e6],
      [FL_I18N.L("JEWELRY_ROSE_VAULT_PENDANT"), "chain", FL_I18N.L("JEWELRY_18K_ROSE_GOLD"), FL_I18N.L("JEWELRY_PINK_DIAMOND"), 25, 9e7],
      [FL_I18N.L("JEWELRY_THE_MONEY_BAG"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 70, 15e6],
      [FL_I18N.L("JEWELRY_DIAMOND_MONARCH_BUTTERFLY"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 80, 2e7],
      [FL_I18N.L("JEWELRY_EMERALD_SERPENT_CUBAN"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_EMERALD"), 150, 44e6],
      [FL_I18N.L("JEWELRY_WATERFALL_OF_LIGHT"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 200, 12e7],
      [FL_I18N.L("JEWELRY_COLOMBIAN_RIVIERA"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_EMERALD"), 170, 67e6],
      [FL_I18N.L("JEWELRY_SOLID_GOLD_CUBAN"), "chain", "24K Gold", null, 0, 35e5],
      [FL_I18N.L("JEWELRY_SILVER_BULLET_CUBAN"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), null, 0, 28e5],
      [FL_I18N.L("JEWELRY_ICED_OUT_CUBAN"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 75, 14e6],
      [FL_I18N.L("JEWELRY_GOLDEN_FROST_CUBAN"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 70, 13e6],
      [FL_I18N.L("JEWELRY_PINK_LEMONADE_CUBAN"), "chain", FL_I18N.L("JEWELRY_18K_ROSE_GOLD"), FL_I18N.L("JEWELRY_PINK_DIAMOND"), 65, 72e6],
      [FL_I18N.L("JEWELRY_RAINBOW_ROAD"), "chain", "18K Gold", FL_I18N.L("JEWELRY_RAINBOW_SAPPHIRE"), 80, 18e6],
      [FL_I18N.L("JEWELRY_PEAR_AVALANCHE"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 140, 38e6],
      [FL_I18N.L("JEWELRY_GLACIER_LOCK"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 150, 41e6],
      [FL_I18N.L("JEWELRY_GILDED_LOCK"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 145, 39e6],
      [FL_I18N.L("JEWELRY_THORN_CROWN_COLLAR"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 90, 23e6],
      [FL_I18N.L("JEWELRY_GOLDEN_FAITH_CROSS"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 20, 4e6],
      [FL_I18N.L("JEWELRY_ICED_CROSS"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 24, 5e6],
      [FL_I18N.L("JEWELRY_BLOOD_CROSS"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 18, 9e6],
      [FL_I18N.L("JEWELRY_GUARDIAN_ANGEL"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 30, 65e5],
      [FL_I18N.L("JEWELRY_GHOST_RIDER_SKULL"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 35, 7e6],
      [FL_I18N.L("JEWELRY_LION_KING_CREST"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 40, 85e5],
      [FL_I18N.L("JEWELRY_RUBY_SLAB"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 45, 34e6],
      [FL_I18N.L("JEWELRY_EMERALD_SLAB"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_EMERALD"), 45, 3e7],
      [FL_I18N.L("JEWELRY_SAPPHIRE_SLAB"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_SAPPHIRE"), 45, 25e6],
      [FL_I18N.L("JEWELRY_DIAMOND_SLAB"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 50, 55e6],
      [FL_I18N.L("JEWELRY_BIG_MONEY_SIGN"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 32, 6e6],
      [FL_I18N.L("JEWELRY_KEEP_IT_100"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 38, 75e5],
      [FL_I18N.L("JEWELRY_PRAYING_HANDS"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 28, 55e5],
      [FL_I18N.L("JEWELRY_ICED_PANDA"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 42, 8e6],
      [FL_I18N.L("JEWELRY_BAG_SECURED"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 36, 68e5],
      [FL_I18N.L("JEWELRY_THE_WORLD_IS_YOURS"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("AVATAR_AND_SAPPHIRE"), 55, 21e6],
      [FL_I18N.L("JEWELRY_ROYAL_CROWN"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 48, 17e6],
      [FL_I18N.L("MENUS_AND_SUPERSTAR"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 26, 5e6],
      [FL_I18N.L("JEWELRY_FROSTBITE_SNOWFLAKE"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 30, 6e6],
      [FL_I18N.L("JEWELRY_SKY_MONARCH"), "chain", "18K Gold", FL_I18N.L("JEWELRY_AQUAMARINE"), 34, 48e5],
      [FL_I18N.L("JEWELRY_ROYAL_FLEURY_CROSS"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 22, 45e5],
      [FL_I18N.L("JEWELRY_THE_SERPENT"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 25, 52e5],
      [FL_I18N.L("JEWELRY_EMERALD_LEAF"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_EMERALD"), 30, 11e6],
      [FL_I18N.L("CRIME_AND_BLACK_WIDOW"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 20, 78e5],
      [FL_I18N.L("JEWELRY_SATURN_RISING"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 50, 12e6],
      [FL_I18N.L("JEWELRY_HEARTBREAKER"), "chain", "18K Gold", FL_I18N.L("AVATAR_AND_RUBY"), 35, 19e6],
      [FL_I18N.L("JEWELRY_ICE_FANG_COLLAR"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 110, 29e6],
      [FL_I18N.L("JEWELRY_DIAMOND_RAIN_COLLAR"), "chain", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 125, 37e6],
      [FL_I18N.L("JEWELRY_GOLDEN_GARDEN_COLLAR"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 95, 22e6],
      [FL_I18N.L("JEWELRY_ASSCHER_ROYALE"), "chain", "18K Gold", FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), 180, 63e6],
    ];
  function c() {
    const e = (() => {
      const e = state.luxStock;
      if (e && e.age === state.age && e.v === s.length) return e.list;
      const n = s
        .map(([e, n, t, i, o, l], r) => {
          const s = d(a(l * (0.9 + 0.2 * Math.random())), 1e4);
          return {
            id: m(),
            img: `lux-${String(r + 1).padStart(2, "0")}`,
            name: e,
            proper: !0,
            noun: n,
            plural: !1,
            metal: t,
            gem: i,
            ct: o,
            quality: rint(92, 100),
            cond: 100,
            fake: !1,
            claim: s,
            value: s,
            price: s,
          };
        })
        .filter((e) => !G().some((a) => a.name === e.name))
        .sort((e, a) => a.price - e.price);
      return (state.luxStock = { age: state.age, v: s.length, list: n }), n;
    })();
    (sTitle.textContent = r.toUpperCase()),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openShopping),
      (sList.innerHTML = e.length
        ? e
            .map(
              (e, a) =>
                `<div class="row" data-lx="${a}"><img src="${y(e)}" style="object-fit:contain"><div class="t"><b>${e.name}${S(e)}</b><span>${usd(e.price)}</span></div>${DOTS}</div>`,
            )
            .join("")
        : `<div class="row"><div class="t"><b>${FL_I18N.L("MUSICIAN_SOLD_OUT")}</b><span>${FL_I18N.L("SPECIAL_LIFE_COME_BACK_NEXT_YEAR")}</span></div></div>`),
      sList.querySelectorAll("[data-lx]").forEach((a) => (a.onclick = () => R(e[+a.dataset.lx], !1, r, e))),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const d = (e, a = 100) => Math.max(a, Math.round(e / a) * a),
    u = () => {
      const e = Math.random();
      return +(
        e < 0.6
          ? 0.25 + 3.75 * Math.random()
          : e < 0.87
            ? 4 + 12 * Math.random()
            : 16 + Math.random() ** 1.5 * 54
      ).toFixed(2);
    },
    h = [
      ...l.map((e) => ({ type: "gem", k: e, w: e[3] })),
      ...[
        ["cocktail-ring", "ring", !1, 3, 1, (e) => FL_I18N.L("JEWELRY_COCKTAIL_RING", { E: e })],
        ["chandelier-earrings", "earrings", !0, 3, 1.2, (e) => FL_I18N.L("JEWELRY_CHANDELIER_EARRINGS", { E: e })],
        ["choker", "necklace", !1, 3, 1.3, (e) => FL_I18N.L("JEWELRY_CHOKER", { E: e })],
        ["encrusted-necklace", "necklace", !1, 3, 1.5, (e) => FL_I18N.L("JEWELRY_STATEMENT_NECKLACE", { E: e })],
      ].map((e) => ({ type: "color", k: e, w: e[3] })),
      ...[
        ["ring-yellow", FL_I18N.L("JEWELRY_GOLD_RING"), "ring", "18K Gold", [400, 2500], 2],
        ["ring-white", FL_I18N.L("JEWELRY_PLATINUM_RING"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), [700, 4e3], 2],
        ["ring-white", FL_I18N.L("JEWELRY_TITANIUM_RING"), "ring", FL_I18N.L("JEWELRY_TITANIUM"), [150, 900], 1],
        ["earrings-yellow", FL_I18N.L("JEWELRY_GOLD_HOOP_EARRINGS"), "earrings", "18K Gold", [250, 3e3], 2],
        ["earrings-white", FL_I18N.L("JEWELRY_SILVER_DROP_EARRINGS"), "earrings", FL_I18N.L("JEWELRY_STERLING_SILVER"), [60, 600], 2],
        ["pendant-yellow", FL_I18N.L("JEWELRY_GOLD_PENDANT_NECKLACE"), "necklace", "18K Gold", [300, 6e3], 2],
        ["pendant-white", FL_I18N.L("JEWELRY_SILVER_PENDANT_NECKLACE"), "necklace", FL_I18N.L("JEWELRY_STERLING_SILVER"), [80, 900], 2],
        ["bracelet-yellow", FL_I18N.L("JEWELRY_GOLD_LINK_BRACELET"), "bracelet", "18K Gold", [900, 18e3], 2],
        ["bracelet-white", FL_I18N.L("JEWELRY_SILVER_LINK_BRACELET"), "bracelet", FL_I18N.L("JEWELRY_STERLING_SILVER"), [120, 1500], 2],
        ["chains", FL_I18N.L("JEWELRY_CUBAN_LINK_CHAIN"), "chain", FL_I18N.L("JEWELRY_STERLING_SILVER"), [300, 45e3], 3],
        ["charm-yellow-pearl", FL_I18N.L("JEWELRY_GOLD_PEARL_CHARM"), "charm", "18K Gold", [150, 2500], 1],
        ["charm-white-pearl", FL_I18N.L("JEWELRY_SILVER_PEARL_CHARM"), "charm", FL_I18N.L("JEWELRY_STERLING_SILVER"), [60, 800], 1],
        ["grillz-gold", FL_I18N.L("JEWELRY_GOLD_GRILLZ"), "grillz", "18K Gold", [900, 14000], 1],
        ["grillz-silver", FL_I18N.L("JEWELRY_SILVER_GRILLZ"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [250, 3000], 1],
        ["grillz-diamond", FL_I18N.L("JEWELRY_DIAMOND_GRILLZ"), "grillz", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [12000, 450000], 0.5],
        ["grill1", FL_I18N.L("JEWELRY_GOLD_GRILLZ_NO_1"), "grillz", "18K Gold", [1200, 25000], 1.3],
        ["grill2", FL_I18N.L("JEWELRY_ICED_GOLD_GRILLZ_NO_2"), "grillz", "18K Gold", [25000, 450000], 0.9],
        ["grill3", FL_I18N.L("JEWELRY_SILVER_GRILLZ_NO_3"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [300, 4000], 1.2],
        ["grill4", FL_I18N.L("JEWELRY_TWO_TONE_GRILLZ_NO_4"), "grillz", "14K Gold", [3000, 60000], 1.0],
        ["grill5", FL_I18N.L("JEWELRY_SILVER_GRILLZ_NO_5"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [300, 4000], 1.2],
        ["grill6", FL_I18N.L("JEWELRY_TWO_TONE_GRILLZ_NO_6"), "grillz", "14K Gold", [3000, 60000], 1.0],
        ["grill7", FL_I18N.L("JEWELRY_SILVER_GRILLZ_NO_7"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [300, 4000], 1.2],
        ["grill8", FL_I18N.L("JEWELRY_SILVER_GRILLZ_NO_8"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [300, 4000], 1.2],
        ["grill9", FL_I18N.L("JEWELRY_TWO_TONE_GRILLZ_NO_9"), "grillz", "14K Gold", [3000, 60000], 1.0],
        ["grill10", FL_I18N.L("JEWELRY_GOLD_GRILLZ_NO_10"), "grillz", "18K Gold", [1200, 25000], 1.3],
        ["grill11", FL_I18N.L("JEWELRY_GOLD_GRILLZ_NO_11"), "grillz", "18K Gold", [1200, 25000], 1.3],
        ["grill12", FL_I18N.L("JEWELRY_TWO_TONE_GRILLZ_NO_12"), "grillz", "14K Gold", [3000, 60000], 1.0],
        ["grill13", FL_I18N.L("JEWELRY_GOLD_GRILLZ_NO_13"), "grillz", "18K Gold", [1200, 25000], 1.3],
        ["grill14", FL_I18N.L("JEWELRY_ICED_GOLD_GRILLZ_NO_14"), "grillz", "18K Gold", [25000, 450000], 0.9],
        ["grill15", FL_I18N.L("JEWELRY_GOLD_GRILLZ_NO_15"), "grillz", "18K Gold", [1200, 25000], 1.3],
        ["grill16", FL_I18N.L("JEWELRY_TWO_TONE_GRILLZ_NO_16"), "grillz", "14K Gold", [3000, 60000], 1.0],
        ["grill17", FL_I18N.L("JEWELRY_ICED_GOLD_GRILLZ_NO_17"), "grillz", "18K Gold", [25000, 450000], 0.9],
        ["grill18", FL_I18N.L("JEWELRY_SILVER_GRILLZ_NO_18"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [300, 4000], 1.2],
        ["grill19", FL_I18N.L("JEWELRY_BLACK_DIAMOND_GRILLZ_NO_19"), "grillz", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [60000, 900000], 0.5],
        ["grill20", FL_I18N.L("JEWELRY_GOLD_GRILLZ_NO_20"), "grillz", "18K Gold", [1200, 25000], 1.3],
        ["grill21", FL_I18N.L("JEWELRY_ICED_GOLD_GRILLZ_NO_21"), "grillz", "18K Gold", [25000, 450000], 0.9],
        ["grill22", FL_I18N.L("JEWELRY_SILVER_GRILLZ_NO_22"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [300, 4000], 1.2],
        ["grill23", FL_I18N.L("JEWELRY_ICED_GOLD_GRILLZ_NO_23"), "grillz", "18K Gold", [25000, 450000], 0.9],
        ["grill24", FL_I18N.L("JEWELRY_RUBY_SAPPHIRE_GRILLZ_NO_24"), "grillz", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [60000, 900000], 0.4],
        ["grill25", FL_I18N.L("JEWELRY_EMERALD_GOLD_GRILLZ_NO_25"), "grillz", "18K Gold", [40000, 600000], 0.5],
        ["grill26", FL_I18N.L("JEWELRY_DIAMOND_GRILLZ_NO_26"), "grillz", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [15000, 500000], 0.8],
        ["grill27", FL_I18N.L("JEWELRY_TWO_TONE_GRILLZ_NO_27"), "grillz", "14K Gold", [3000, 60000], 1.0],
        ["grill28", FL_I18N.L("JEWELRY_DIAMOND_GRILLZ_NO_28"), "grillz", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [15000, 500000], 0.8],
        ["grill29", FL_I18N.L("JEWELRY_SILVER_GRILLZ_NO_29"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [300, 4000], 1.2],
        ["grill30", FL_I18N.L("JEWELRY_RUBY_GRILLZ_NO_30"), "grillz", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [40000, 700000], 0.5],
        ["grill31", FL_I18N.L("JEWELRY_ICED_GOLD_GRILLZ_NO_31"), "grillz", "18K Gold", [25000, 450000], 0.9],
        ["grill32", FL_I18N.L("JEWELRY_EMERALD_GRILLZ_NO_32"), "grillz", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [40000, 600000], 0.5],
        ["grill33", FL_I18N.L("JEWELRY_GOLD_GRILLZ_NO_33"), "grillz", "18K Gold", [1200, 25000], 1.3],
        ["watch", FL_I18N.L("JEWELRY_BASIC_WATCH"), "watch", FL_I18N.L("JEWELRY_PLASTIC"), [20, 150], 1],
        ["watch-white", FL_I18N.L("JEWELRY_TWO_TONE_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [500, 9e3], 2],
        ["watch-gold", FL_I18N.L("SPIRITS_AND_GOLD_WATCH"), "watch", "18K Gold", [2500, 6e4], 2],
        ["watch-blue", FL_I18N.L("JEWELRY_BLUE_DIAL_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [150, 4e3], 1],
        ["watch-red", FL_I18N.L("JEWELRY_RED_DIAL_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [150, 4e3], 1],
        ["watch-turquoise", FL_I18N.L("JEWELRY_TURQUOISE_DIAL_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [150, 4e3], 1],
        ["watch-pink", FL_I18N.L("JEWELRY_PINK_DIAL_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [150, 4e3], 1],
        ["watch-orange", FL_I18N.L("JEWELRY_ORANGE_DIAL_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [150, 4e3], 1],
        ["watch-yellow", FL_I18N.L("JEWELRY_YELLOW_DIAL_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [150, 4e3], 1],
        ["watch-cyril-kongo", FL_I18N.L("JEWELRY_GRAFFITI_ART_WATCH"), "watch", FL_I18N.L("JEWELRY_TITANIUM"), [4e4, 35e4], 1],
        ["watch-big-bang", FL_I18N.L("JEWELRY_DIAMOND_SPORT_WATCH"), "watch", "18K Gold", [3e4, 15e5], 1],
        ["watch-daytona-unicorn", FL_I18N.L("JEWELRY_WHITE_GOLD_CHRONOGRAPH"), "watch", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [25e4, 6e6], 1],
        [
          "watch-paul-newman-daytona",
          FL_I18N.L("JEWELRY_VINTAGE_RACING_CHRONOGRAPH"),
          "watch",
          FL_I18N.L("JEWELRY_STAINLESS_STEEL"),
          [4e5, 18e6],
          0.6,
        ],
        ["watch-marie-antoinette", FL_I18N.L("JEWELRY_ANTIQUE_ROYAL_POCKET_WATCH"), "watch", "18K Gold", [2e6, 3e7], 0.3],
        ["watch-hallucination", FL_I18N.L("JEWELRY_RAINBOW_DIAMOND_WATCH"), "watch", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), [5e6, 55e6], 0.3],
        ["watch-01-datejust-steel", FL_I18N.L("JEWELRY_STEEL_DRESS_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [4000, 25000], 1],
        ["watch-02-chrono-gold", FL_I18N.L("JEWELRY_GOLD_CHRONOGRAPH"), "watch", "18K Gold", [20000, 300000], 1],
        ["watch-03-octagon-blue", FL_I18N.L("JEWELRY_OCTAGON_SPORT_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [30000, 500000], 1],
        ["watch-04-nautilus-rose", FL_I18N.L("JEWELRY_ROSE_GOLD_SPORT_WATCH"), "watch", FL_I18N.L("JEWELRY_18K_ROSE_GOLD"), [40000, 900000], 1],
        ["watch-05-skeleton-tonneau", FL_I18N.L("JEWELRY_SKELETON_TONNEAU_WATCH"), "watch", FL_I18N.L("JEWELRY_TITANIUM"), [150000, 2500000], 1],
        ["watch-06-square-roman", FL_I18N.L("JEWELRY_SQUARE_ROMAN_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [3000, 20000], 1],
        ["watch-07-diver-black", FL_I18N.L("JEWELRY_DIVER_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [5000, 30000], 1],
        ["watch-08-prx-blue", FL_I18N.L("JEWELRY_BLUE_DIAL_DRESS_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [500, 3000], 1],
        ["watch-09-pilot-chrono", FL_I18N.L("JEWELRY_PILOT_CHRONOGRAPH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [4000, 25000], 1],
        ["watch-10-speed-chrono", FL_I18N.L("JEWELRY_MOONWATCH_CHRONOGRAPH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [5000, 40000], 1],
        ["watch-11-daydate-green", FL_I18N.L("JEWELRY_GREEN_DIAL_GOLD_WATCH"), "watch", "18K Gold", [30000, 400000], 1],
        ["watch-12-tank-leather", FL_I18N.L("JEWELRY_LEATHER_STRAP_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [3000, 30000], 1],
        ["watch-13-submariner-black", FL_I18N.L("JEWELRY_BLACK_DIVER_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [8000, 60000], 1],
        ["watch-14-royaloak-blue", FL_I18N.L("JEWELRY_BLUE_OCTAGON_LUXURY_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [30000, 600000], 0.8],
        ["watch-15-nautilus-grey", FL_I18N.L("JEWELRY_GREY_DIAL_SPORT_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [80000, 1500000], 0.6],
        ["watch-16-speedmaster-black", FL_I18N.L("JEWELRY_BLACK_CHRONOGRAPH_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [5000, 40000], 1],
        ["watch-17-santos-square", FL_I18N.L("JEWELRY_SQUARE_STEEL_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [6000, 40000], 1],
        ["watch-18-carrera-chrono", FL_I18N.L("JEWELRY_RACING_CHRONOGRAPH_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [4000, 25000], 1],
        ["watch-19-rm-skeleton", FL_I18N.L("JEWELRY_SKELETON_RACING_WATCH"), "watch", FL_I18N.L("JEWELRY_TITANIUM"), [150000, 2500000], 0.5],
        ["watch-20-hublot-black", FL_I18N.L("JEWELRY_BLACK_CERAMIC_CHRONOGRAPH"), "watch", FL_I18N.L("JEWELRY_CERAMIC"), [10000, 90000], 0.9],
        ["watch-21-datejust-silver", FL_I18N.L("JEWELRY_SILVER_FLUTED_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [5000, 30000], 1],
        ["watch-22-tank-roman", FL_I18N.L("JEWELRY_ROMAN_DIAL_LEATHER_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [3000, 30000], 1],
        ["watch-23-navitimer-pilot", FL_I18N.L("JEWELRY_AVIATOR_CHRONOGRAPH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [5000, 35000], 1],
        ["watch-24-seiko-dark", FL_I18N.L("JEWELRY_DARK_DIAL_DRESS_WATCH"), "watch", FL_I18N.L("JEWELRY_STAINLESS_STEEL"), [300, 3000], 1.4],
        ["tooth-01-gold-pave", FL_I18N.L("JEWELRY_ICED_GOLD_TOOTH_CAP"), "grillz", "18K Gold", [8000, 90000], 0.8],
        ["tooth-02-gold-cross", FL_I18N.L("JEWELRY_GOLD_CROSS_TOOTH_CAP"), "grillz", "18K Gold", [500, 6000], 1.2],
        ["tooth-03-silver-pave", FL_I18N.L("JEWELRY_ICED_SILVER_TOOTH_CAP"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [3000, 40000], 0.9],
        ["tooth-04-gold-flames", FL_I18N.L("JEWELRY_FLAME_TOOTH_CAP"), "grillz", "18K Gold", [900, 9000], 1],
        ["tooth-05-silver-star", FL_I18N.L("JEWELRY_DIAMOND_STAR_TOOTH_CAP"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [1500, 20000], 1],
        ["tooth-06-gold-dollar", FL_I18N.L("JEWELRY_DOLLAR_SIGN_TOOTH_CAP"), "grillz", "18K Gold", [700, 8000], 1.1],
        ["tooth-07-silver-bunny", FL_I18N.L("JEWELRY_BLACK_ENAMEL_BUNNY_TOOTH_CAP"), "grillz", FL_I18N.L("JEWELRY_STERLING_SILVER"), [400, 5000], 1],
        ["tooth-08-gold-drip", FL_I18N.L("JEWELRY_GOLD_DRIP_TOOTH_CAP"), "grillz", "18K Gold", [600, 7000], 1.1],
        ["tooth-09-gold-smiley", FL_I18N.L("JEWELRY_SMILEY_TOOTH_CAP"), "grillz", "18K Gold", [600, 7000], 1.1],
        ["tooth-10-silver-pave-grid", FL_I18N.L("JEWELRY_DIAMOND_GRID_TOOTH_CAP"), "grillz", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [5000, 60000], 0.8],
        ["tooth-11-gold-crown", FL_I18N.L("JEWELRY_GOLD_CROWN_TOOTH_CAP"), "grillz", "18K Gold", [900, 10000], 1],
        ["tooth-12-silver-diamond", FL_I18N.L("JEWELRY_BIG_DIAMOND_TOOTH_CAP"), "grillz", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), [20000, 400000], 0.5],
        ["cuban-01", FL_I18N.L("JEWELRY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [800, 12000], 1.5],
        ["cuban-02", FL_I18N.L("JEWELRY_HEAVY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [3000, 60000], 1],
        ["cuban-03", FL_I18N.L("JEWELRY_ICED_CUBAN_CHAIN"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [30000, 900000], 0.6],
        ["cuban-04", FL_I18N.L("JEWELRY_HEAVY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [3000, 60000], 1],
        ["cuban-05", FL_I18N.L("JEWELRY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [800, 12000], 1.5],
        ["cuban-06", FL_I18N.L("JEWELRY_ICED_CUBAN_CHAIN"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [30000, 900000], 0.6],
        ["cuban-07", FL_I18N.L("JEWELRY_BOX_CLASP_CUBAN_CHAIN"), "chain", "18K Gold", [2000, 30000], 1],
        ["cuban-08", FL_I18N.L("JEWELRY_HEAVY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [3000, 60000], 1],
        ["cuban-09", FL_I18N.L("JEWELRY_ICED_CUBAN_CHAIN"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [30000, 900000], 0.6],
        ["cuban-10", FL_I18N.L("JEWELRY_DIAMOND_CLASP_CUBAN_CHAIN"), "chain", "18K Gold", [150000, 2500000], 0.4],
        ["cuban-11", FL_I18N.L("JEWELRY_HEAVY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [3000, 60000], 1],
        ["cuban-12", FL_I18N.L("JEWELRY_ICED_CUBAN_CHAIN"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [30000, 900000], 0.6],
        ["cuban-13", FL_I18N.L("JEWELRY_BOX_CLASP_CUBAN_CHAIN"), "chain", "18K Gold", [2000, 30000], 1],
        ["cuban-14", FL_I18N.L("JEWELRY_HEAVY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [3000, 60000], 1],
        ["cuban-15", FL_I18N.L("JEWELRY_ICED_CUBAN_CHAIN"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [30000, 900000], 0.6],
        ["cuban-16", FL_I18N.L("JEWELRY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [800, 12000], 1.5],
        ["cuban-17", FL_I18N.L("JEWELRY_DIAMOND_CLASP_CUBAN_CHAIN"), "chain", "18K Gold", [150000, 2500000], 0.4],
        ["cuban-18", FL_I18N.L("JEWELRY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [800, 12000], 1.5],
        ["cuban-19", FL_I18N.L("JEWELRY_ICED_CUBAN_CHAIN"), "chain", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [30000, 900000], 0.6],
        ["cuban-20", FL_I18N.L("JEWELRY_HEAVY_GOLD_CUBAN_CHAIN"), "chain", "18K Gold", [3000, 60000], 1],
        ["gem-01-solitaire-ring", FL_I18N.L("JEWELRY_DIAMOND_SOLITAIRE_RING"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), [4000, 90000], 1.2],
        ["gem-02-emerald-pendant", FL_I18N.L("JEWELRY_EMERALD_PENDANT_NECKLACE"), "necklace", "18K Gold", [3000, 60000], 1],
        ["gem-03-tennis-bracelet", FL_I18N.L("JEWELRY_DIAMOND_TENNIS_BRACELET"), "bracelet", "18K Gold", [6000, 150000], 1],
        ["gem-04-sapphire-studs", FL_I18N.L("JEWELRY_SAPPHIRE_STUD_EARRINGS"), "earrings", "18K Gold", [1500, 40000], 1],
        ["gem-05-lion-signet", FL_I18N.L("JEWELRY_LION_SIGNET_RING"), "ring", "18K Gold", [900, 12000], 1],
        ["gem-06-ruby-halo-ring", FL_I18N.L("JEWELRY_RUBY_HALO_RING"), "ring", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), [5000, 120000], 0.9],
        ["gem-07-pearl-bracelet", FL_I18N.L("JEWELRY_PEARL_BRACELET"), "bracelet", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [800, 15000], 1],
        ["gem-08-heart-pendant", FL_I18N.L("JEWELRY_PINK_HEART_PENDANT"), "necklace", "18K Gold", [600, 9000], 1],
        ["gem-09-diamond-watch", FL_I18N.L("JEWELRY_DIAMOND_PAVE_WATCH"), "watch", FL_I18N.L("JEWELRY_18K_WHITE_GOLD"), [40000, 600000], 0.6],
        ["gem-10-sapphire-gold-ring", FL_I18N.L("JEWELRY_SAPPHIRE_GOLD_RING"), "ring", "18K Gold", [3500, 80000], 0.9],
        ["gem-11-drop-earrings", FL_I18N.L("JEWELRY_DIAMOND_DROP_EARRINGS"), "earrings", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), [8000, 200000], 0.8],
        ["gem-12-gold-bangle", FL_I18N.L("JEWELRY_GOLD_BANGLE"), "bracelet", "18K Gold", [700, 18000], 1.2],
        ["anc-01-falcon-collar", FL_I18N.L("JEWELRY_ANCIENT_FALCON_COLLAR"), "necklace", "24K Gold", [250000, 6000000], 0.25],
        ["anc-02-royal-crown", FL_I18N.L("JEWELRY_ROYAL_PEARL_CROWN"), "crown", "22K Gold", [500000, 12000000], 0.15],
        ["anc-03-lapis-seal-ring", FL_I18N.L("JEWELRY_LAPIS_SEAL_RING"), "ring", "22K Gold", [60000, 1500000], 0.3],
        ["anc-04-jade-mask-pendant", FL_I18N.L("JEWELRY_JADE_MASK_PENDANT"), "necklace", FL_I18N.L("HAIR_AND_JADE"), [80000, 2000000], 0.25],
        ["anc-05-lion-cuff", FL_I18N.L("JEWELRY_LION_CUFF"), "bracelet", "22K Gold", [120000, 3000000], 0.25],
        ["anc-06-ruby-pearl-brooch", FL_I18N.L("JEWELRY_RUBY_PEARL_BROOCH"), "brooch", FL_I18N.L("AVATAR_AND_SILVER"), [90000, 2500000], 0.25],
        ["anc-07-coin-necklace", FL_I18N.L("JEWELRY_ANCIENT_COIN_NECKLACE"), "necklace", "22K Gold", [40000, 900000], 0.3],
        ["anc-08-emerald-ring", FL_I18N.L("JEWELRY_EMERALD_SEAL_RING"), "ring", "22K Gold", [150000, 3500000], 0.2],
        ["anc-09-pearl-collar", FL_I18N.L("JEWELRY_PEARL_COLLAR"), "necklace", FL_I18N.L("JEWELRY_PEARL"), [120000, 3000000], 0.25],
        ["anc-10-lion-bangle", FL_I18N.L("JEWELRY_LION_BANGLE"), "bracelet", "22K Gold", [70000, 1800000], 0.3],
        ["anc-11-ruby-brooch", FL_I18N.L("JEWELRY_RUBY_CROSS_BROOCH"), "brooch", "22K Gold", [100000, 2200000], 0.25],
        ["anc-12-dragon-cuff", FL_I18N.L("JEWELRY_DRAGON_CUFF"), "bracelet", "22K Gold", [200000, 5000000], 0.2],
      ].map((e) => ({ type: "plain", p: e, w: e[5] })),
    ],
    m = () => Math.random().toString(36).slice(2);
  function p(e, r) {
    const s = r
        ? { type: "gem", k: l[0] }
        : ((e) => {
            let a = Math.random() * e.reduce((e, a) => e + a.w, 0);
            for (const n of e) if ((a -= n.w) < 0) return n;
            return e[0];
          })(h),
      c = rint(30, 100),
      p = { id: m(), quality: c, cond: 100, fake: !!e };
    let g;
    if ("plain" === s.type) {
      const [e, n, t, i, [o, l]] = s.p,
        r = a(d(o + (l - o) * Math.random() ** 2.2, 10));
      g = { ...p, img: e, name: n, noun: t, plural: "earrings" === t, metal: i, gem: null, ct: 0, claim: r };
    } else if ("gem" === s.type) {
      const [e, i, l, , h, m] = s.k,
        y = 2 === r,
        $ = y
          ? FL_I18N.L("ACCOUNT_MARKET_DIAMOND")
          : r
            ? pickR([FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), FL_I18N.L("AVATAR_AND_EMERALD"), FL_I18N.L("AVATAR_AND_RUBY"), FL_I18N.L("AVATAR_AND_SAPPHIRE")])
            : pickR(Object.keys(t)),
        [w, f, k] = y ? pickR(o.slice(0, 3)) : pickR(o),
        b = y
          ? +(50 + 25 * Math.random()).toFixed(2)
          : r
            ? +(20 + Math.random() ** 1.3 * 50).toFixed(2)
            : u();
      g = {
        ...p,
        img: `${e}-${f}-${t[$][0]}`,
        name: m($),
        noun: i,
        plural: l,
        metal: w,
        gem: $,
        ct: b,
        claim: a(d(t[$][1] * b ** n * h * k * (0.75 + c / 400))),
      };
    } else {
      const [e, t, o, , l, r] = s.k,
        h = pickR(Object.keys(i)),
        [m, y] = i[h],
        $ = pickR(["18K Gold", FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), FL_I18N.L("JEWELRY_18K_WHITE_GOLD")]),
        w = u();
      g = {
        ...p,
        img: `${e}-${h}`,
        name: r(m),
        noun: t,
        plural: o,
        metal: $,
        gem: m,
        ct: w,
        claim: a(d(y * w ** n * l * (0.75 + c / 400))),
      };
    }
    return (g.value = e ? a(rint(10, 120)) : g.claim), g;
  }
  const g = (e) => (
      e.img || (e.img = `ring-${e.tone || "white"}${e.gem && t[e.gem] ? "-" + t[e.gem][0] : ""}`),
      (e.noun ||= "ring"),
      e
    ),
    y = (a) => e(g(a).img),
    $ = (e) => `${e.fake && e.known ? FL_I18N.L("RELATIONSHIPS_AND_FAKE") : ""}${e.name}`,
    w = (e) => (e.proper ? $(e) : $(e).toLowerCase()),
    f = (e) => g(e).noun,
    k = (e) => (e.plural ? "are" : "is"),
    b = (e) => (e.plural ? "they" : "it"),
    S = (e) => (e.ct ? ` <em>(${e.ct}ct)</em>` : ""),
    G = () => (state.jewelry ||= []),
    v = (e) => {
      const a = e ? "fakeStock" : "jewelStock",
        n = state[a];
      if (n && n.age === state.age && 6 === n.v) return n.list;
      const t = e
        ? Array.from({ length: rint(55, 64) }, C)
        : [
            p(!1, 2),
            ...Array.from({ length: rint(4, 6) }, () => p(!1, !0)),
            ...Array.from({ length: rint(50, 58) }, () => p(!1)),
          ];
      return (
        t.forEach((e) => {
          (e.price = D(e)), e.fake && (e.value = K(e.price));
        }),
        t.sort((e, a) => a.price - e.price),
        (state[a] = { age: state.age, v: 6, list: t }),
        t
      );
    };
  function C() {
    for (let e = 0; e < 25; e++) {
      const e = p(!0);
      if (e.ct) {
        const a = +(0.4 + Math.random() ** 1.5 * 2.1).toFixed(2);
        (e.claim = d(e.claim * (a / e.ct) ** n, 10)), (e.ct = a);
      }
      if (e.claim <= a(6e4)) return e;
    }
    return p(!0);
  }
  const D = (e) => {
      return e.fake
        ? ((a = ((e) =>
            Math.min(
              65,
              Math.max(
                10,
                Math.round(4 + 8 * Math.log10(Math.max(10, e.claim)) + 10 * (Math.random() - 0.5)),
              ),
            ))(e)),
          Math.max(1, Math.round(a * goodsLvl("jewel"))))
        : e.claim;
      var a;
    },
    K = (e) => Math.max(1, Math.round(e * (0.6 + 0.2 * Math.random())));
  function M(e) {
    const a = e ? state.shops.fake : state.shops.jewel,
      n = v(e);
    (sTitle.textContent = a.toUpperCase()),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openShopping),
      n.forEach((e) => (e.price ??= D(e))),
      (sList.innerHTML = n
        .map(
          (a, n) =>
            `<div class="row" data-jw="${n}"><img src="${y(a)}" style="object-fit:contain"><div class="t"><b>${e ? FL_I18N.L("RELATIONSHIPS_AND_FAKE") : ""}${a.name}${S(a)}</b><span>${usd(a.price)}</span></div>${DOTS}</div>`,
        )
        .join("")),
      sList.querySelectorAll("[data-jw]").forEach((t) => (t.onclick = () => R(n[+t.dataset.jw], e, a))),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function R(e, a, n, t) {
    const i = `${a ? FL_I18N.L("RELATIONSHIPS_AND_FAKE") : ""}${e.name}`,
      o = e.proper ? i : i.toLowerCase(),
      l = e.plural || e.proper ? "" : /^[aeiou]/i.test(o) ? "an " : "a ";
    jCard({
      tag: FL_I18N.L("JEWELRY_JEWEL"),
      iconSrc: y(e),
      title: i,
      close: !0,
      lead: FL_I18N.L("JEWELRY_BUY_TODAY", { VALUE: e.proper ? "" : e.plural ? "these " : "this ", O: o }),
      rows: [
        [FL_I18N.L("HOUSING_CARS_PRICE"), usd(e.price)],
        ...(e.gem ? [[FL_I18N.L("JEWELRY_GEMSTONE"), `${a ? FL_I18N.L("RELATIONSHIPS_AND_FAKE") : ""}${e.gem}`], ...(e.ct ? [[FL_I18N.L("JEWELRY_CARATS"), e.ct]] : [])] : []),
        [FL_I18N.L("JEWELRY_METAL"), `${a ? FL_I18N.L("RELATIONSHIPS_AND_FAKE") : ""}${e.metal}`],
      ],
      bars: [[FL_I18N.L("HOUSING_CARS_QUALITY"), e.quality]],
      choices: [
        [
          FL_I18N.L("MILEV_GREENBERETS_BUY_IT"),
          () => {
            if (state.money < e.price) return notice(FL_I18N.L("JOBS_AND_NOT_ENOUGH"), FL_I18N.L("JEWELRY_YOU_CAN_T_AFFORD_THE", { O: o }), null, !0);
            (state.money -= e.price), renderStats(), chaChing();
            const i = t || v(a),
              r = i.indexOf(e);
            r >= 0 && i.splice(r, 1),
              G().push({ ...e, known: a, from: n, acquired: state.age, price: void 0, paid: e.price }),
              say(FL_I18N.L("JEWELRY_I_BOUGHT_FROM_FOR", { L: l, O: o, VALUE: e.ct ? ` (${e.ct}ct)` : "", N: n, USD: usd(e.price) })),
              screen.classList.remove("open"),
              notice(FL_I18N.L("JEWELRY_VVS_ONLY"), FL_I18N.L("JEWELRY_YOU_ARE_NOW_THE_OWNER", { L: l, O: o }), null, !0);
          },
        ],
      ],
    });
  }
  function P() {
    if (!G().length) return openAssets();
    (sTitle.textContent = FL_I18N.L("JEWELRY_JEWELRY")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openAssets),
      (sList.innerHTML =
        G()
          .map(
            (e, a) =>
              `<div class="row" data-my="${a}"><img src="${y(e)}" style="object-fit:contain"><div class="t"><b>${$(e)}${S(e)}</b>${sBar(FL_I18N.L("HOUSING_CARS_CONDITION"), e.cond)}</div>${CHEV}</div>`,
          )
          .join("") +
        `<div class="shopbtn" id="cleanAll" style="background:#14d6d6"><img src="${e("clean")}" alt=""><span>${FL_I18N.L("JEWELRY_CLEAN_ALL_JEWELRY")}</span></div>`),
      sList.querySelectorAll("[data-my]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), T(G()[+e.dataset.my]);
          }),
      ),
      (document.getElementById("cleanAll").onclick = () => {
        play("choice"),
          G().forEach((e) => (e.cond = 100)),
          say(FL_I18N.L("JEWELRY_I_CLEANED_ALL_OF_MY")),
          P(),
          notice(FL_I18N.L("JEWELRY_SPARKLING"), FL_I18N.L("JEWELRY_YOU_CLEANED_ALL_OF_YOUR"), null, !0);
      }),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function T(n) {
    const t = f(n),
      i = `your ${t}`;
    (sTitle.textContent = t.toUpperCase()),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = P);
    const o = "it" === b(n) ? "it" : "them",
      l = {
        appraise: e("appraise"),
        clean: e("clean"),
        discard: "cars/ui-sign-litter.png",
        donate: "stat-emoji/face-halo.png",
        gift: e("gift"),
        sell: "cars/ui-hand-waving.png",
        wear: "emoji/1f48e.png",
      },
      r = (e, a, n) =>
        `<div class="row" data-ra="${e}"><img src="${l[e]}" style="object-fit:contain"><div class="t"><b>${a}</b><span>${n}</span></div>${DOTS}</div>`;
    (sList.innerHTML =
      `<div class="row jv" data-ra="view"><img src="${y(n)}" style="object-fit:contain"><div class="t"><b>${$(n)}${S(n)}</b><span>${FL_I18N.L("JEWELRY_VIEW", { I: i })}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      (window.FL_JEWEL_WEAR && FL_JEWEL_WEAR.slot(n)
        ? r("wear", FL_JEWEL_WEAR.worn(n) ? FL_I18N.L("JEWELRY_TAKE_OFF") : FL_I18N.L("JEWELRY_WEAR"), FL_I18N.L("JEWELRY_WEAR_ON_YOUR", { O: o, SLOT: FL_JEWEL_WEAR.slot(n) }))
        : "") +
      r("appraise", FL_I18N.L("JEWELRY_APPRAISE"), FL_I18N.L("JEWELRY_GET_APPRAISED", { O: o })) +
      r("clean", FL_I18N.L("22B_NIGHTLIFE_CLEAN"), FL_I18N.L("JEWELRY_GET_CLEANED", { O: o })) +
      r("discard", FL_I18N.L("HEALTH_AND_DISCARD"), FL_I18N.L("JEWELRY_GET_RID_OF", { O: o })) +
      r("donate", FL_I18N.L("HEALTH_AND_DONATE"), FL_I18N.L("JEWELRY_DONATE_TO_CHARITY", { O: o })) +
      r("gift", FL_I18N.L("WAR_AND_GIFT"), FL_I18N.L("JEWELRY_GIVE_TO_SOMEONE", { O: o })) +
      r("sell", FL_I18N.L("HOUSING_CARS_SELL"), FL_I18N.L("JEWELRY_SELL", { O: o }))),
      sList.querySelectorAll("[data-ra]").forEach(
        (t) =>
          (t.onclick = () =>
            ({
              view: () =>
                (function (e) {
                  jCard({
                    tag: FL_I18N.L("JEWELRY_JEWEL"),
                    iconSrc: y(e),
                    title: $(e),
                    close: !0,
                    rows: [
                      [FL_I18N.L("JEWELRY_SIGNIFICANCE"), e.sig || FL_I18N.L("JEWELRY_PURCHASED_FROM", { FROM: e.from || "a jeweler" })],
                      ...(e.gem
                        ? [
                            [FL_I18N.L("JEWELRY_GEMSTONE"), e.fake && e.known ? FL_I18N.L("JEWELRY_IMITATION", { GEM: e.gem }) : e.gem],
                            [FL_I18N.L("JEWELRY_CARATS"), e.ct],
                          ]
                        : []),
                      [FL_I18N.L("JEWELRY_METAL"), e.metal],
                      [FL_I18N.L("JEWELRY_YEARS_IN_FAMILY"), Math.max(0, state.age - (e.acquired ?? state.age))],
                      [FL_I18N.L("WAR_AND_ESTIMATED_VALUE"), usd(e.fake && e.known ? e.value : e.claim)],
                    ],
                    bars: [
                      [FL_I18N.L("HOUSING_CARS_QUALITY"), e.fake && e.known ? Math.min(e.quality, 35) : e.quality],
                      [FL_I18N.L("HOUSING_CARS_CONDITION"), e.cond],
                    ],
                  });
                })(n),
              appraise: () =>
                (function (e) {
                  const n = a(100);
                  if (state.money < n) return L("Not enough", `An appraisal costs ${usd(n)}.`, null, !1);
                  state.money -= n;
                  const t = `${e.ct ? `${e.ct}-carat ` : ""}${e.name.toLowerCase()}`;
                  if (e.fake)
                    return (
                      (e.known = !0),
                      (e.appraised = !0),
                      L(
                        "Appraisal Results",
                        `You had your ${t} appraised by a professional jeweler.<br><br>Unfortunately, the jeweler discovered that your ${f(e)} ${k(e)} counterfeit, made from inexpensive materials!<br><br>Estimated value: ${usd(e.value)}<br>Appraisal fee: ${usd(n)}`,
                        `I found out my ${t} ${k(e)} fake.`,
                      )
                    );
                  (e.appraised = !0),
                    (e.claim = d(e.claim * (0.9 + 0.2 * Math.random()), 10)),
                    (e.value = e.claim),
                    L(
                      "Appraisal Results",
                      `You had your ${t} appraised by a professional jeweler.<br><br>The jeweler confirmed ${b(e)} ${e.plural ? "are" : "is"} genuine!<br><br>Estimated value: ${usd(Math.round(e.claim * (0.5 + e.cond / 200)))}<br>Appraisal fee: ${usd(n)}`,
                      `I had my ${t} appraised.`,
                    );
                })(n),
              sell: () =>
                (function (e) {
                  const n = Math.round(e.claim * (0.5 + e.cond / 200));
                  Math.max(5, Math.round(e.value * (0.4 + e.cond / 200)));
                  if (e.fake && e.known)
                    return (function (e) {
                      const n = w(e),
                        t = Math.max(50, e.claim),
                        i = Math.max(1, Math.round((e.value || 20) * (0.4 + e.cond / 200))),
                        o = [
                          50, 100, 250, 500, 1e3, 2e3, 5e3, 1e4, 25e3, 5e4, 1e5, 25e4, 5e5, 1e6, 25e5, 5e6,
                          1e7,
                        ].map(a),
                        l = [...new Set(o.filter((e) => e <= Math.min(1.6 * t, a(5e4))))].slice(-10);
                      l.length || l.push(a(50));
                      const r = Math.min(0.6 * t, a(2e3)),
                        s = l.reduce((e, a) => (Math.abs(a - r) < Math.abs(e - r) ? a : e), l[0]);
                      jCard({
                        tag: FL_I18N.L("JEWELRY_JEWEL"),
                        iconSrc: y(e),
                        title: $(e),
                        close: !0,
                        lead: FL_I18N.L("JEWELRY_TRY_TO_SELL_YOUR_TODAY", { N: n }),
                        rows: [
                          ...(e.gem ? [[FL_I18N.L("JEWELRY_GEMSTONE"), FL_I18N.L("JEWELRY_FAKE", { GEM: e.gem })]] : []),
                          [FL_I18N.L("JEWELRY_METAL"), FL_I18N.L("JEWELRY_FAKE_2", { METAL: e.metal })],
                          [FL_I18N.L("JEWELRY_YEARS_IN_FAMILY"), Math.max(0, state.age - (e.acquired ?? state.age))],
                          [FL_I18N.L("WAR_AND_ESTIMATED_VALUE"), usd(i)],
                        ],
                        bars: [
                          [FL_I18N.L("HOUSING_CARS_QUALITY"), e.quality],
                          [FL_I18N.L("HOUSING_CARS_CONDITION"), e.cond],
                        ],
                        choices: [
                          [
                            FL_I18N.L("JEWELRY_SELL_IT_TO_SOMEONE_AS"),
                            () =>
                              (function (e, n) {
                                const t = w(e),
                                  i = n / Math.max(50, e.claim),
                                  o = n <= a(500) ? 1 : Math.max(0.15, 1 - 0.35 * Math.log10(n / a(500)));
                                if (
                                  !chance(
                                    (i <= 0.3
                                      ? 0.85
                                      : i <= 0.7
                                        ? 0.7
                                        : i <= 1
                                          ? 0.55
                                          : i <= 1.5
                                            ? 0.3
                                            : 0.12) * o,
                                  )
                                )
                                  return L(
                                    "No bites",
                                    `Nobody wanted to buy your ${t}.`,
                                    `I tried to sell my ${t} as real, but nobody bit.`,
                                  );
                                const l = pickR(E),
                                  r = chance(0.5) ? "m" : "f",
                                  s = "m" === r ? "him" : "her",
                                  c = "m" === r ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"),
                                  d = /^[aeio]/.test(l) ? "An" : "A",
                                  u = Math.max(
                                    1,
                                    Math.round((n * (0.55 + 0.45 * Math.random())) / (n >= 1e3 ? 100 : 10)) *
                                      (n >= 1e3 ? 100 : 10),
                                  );
                                setTimeout(
                                  () =>
                                    jCard({
                                      tag: FL_I18N.L("JEWELRY_JEWEL"),
                                      iconSrc: y(e),
                                      title: $(e),
                                      surprise: !0,
                                      lead: `${FL_I18N.L("JEWELRY_HAS_AGREED_TO_GIVE_YOU", { D: d, L: l, USD: usd(u), T: t })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                                      choices: [
                                        [
                                          FL_I18N.L("JEWELRY_SELL_IT_TO", { S: s }),
                                          () => {
                                            const n = Math.min(
                                              0.5,
                                              Math.max(0, 0.22 * Math.log10(u / Math.max(1, a(500)))),
                                            );
                                            if (
                                              !chance(
                                                Math.min(
                                                  0.9,
                                                  0.25 +
                                                    n +
                                                    (e.quality < 50 ? 0.15 : 0) +
                                                    (i > 1 ? 0.2 : 0) +
                                                    (e.cond < 50 ? 0.1 : 0),
                                                ),
                                              )
                                            )
                                              return (
                                                A(e),
                                                (state.money += u),
                                                chaChing(),
                                                L(
                                                  "Stuffing my pockets",
                                                  `You sold your ${t} to ${d.toLowerCase()} ${l} for ${usd(u)}.`,
                                                  `I sold my ${t} to ${d.toLowerCase()} ${l} for ${usd(u)}.`,
                                                  !1,
                                                )
                                              );
                                            A(e),
                                              say(
                                                FL_I18N.L("JEWELRY_I_TRIED_TO_PASS_OFF", { T: t }),
                                              ),
                                              screen.classList.remove("open"),
                                              notice(
                                                FL_I18N.L("JEWELRY_IT_S_REAL_I_TELL"),
                                                FL_I18N.L("JEWELRY_IDENTIFIED_THAT_THE_YOU_SOLD", { C: c, T: t, S: s }),
                                                () => busted("fraud"),
                                                !0,
                                              );
                                          },
                                        ],
                                        [FL_I18N.L("WAR_AND_NEVER_MIND_KEEP_IT"), () => say(FL_I18N.L("JEWELRY_I_DECIDED_TO_KEEP_MY", { T: t }))],
                                      ],
                                    }),
                                  60,
                                );
                              })(e, +document.getElementById("fkPrice").value),
                          ],
                        ],
                      }),
                        ev
                          .querySelector(".ev-btn")
                          .insertAdjacentHTML(
                            "beforebegin",
                            `<label class="hr-lab">${FL_I18N.L("WAR_AND_PICK_YOUR_LIST_PRICE")}</label>
      <div class="hr-sel"><select id="fkPrice">${l.map((e) => `<option value="${e}"${e === s ? " selected" : ""}>${usd(e)}</option>`).join("")}</select></div>`,
                          );
                    })(e);
                  jCard({
                    tag: FL_I18N.L("JEWELRY_JEWEL"),
                    iconSrc: y(e),
                    title: FL_I18N.L("JEWELRY_SELL_JEWELRY"),
                    close: !0,
                    lead: `${FL_I18N.L("JEWELRY_A_BUYER_IS_INTERESTED_IN", { W: w(e) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                    rows: [[FL_I18N.L("WAR_AND_OFFER"), usd(n)]],
                    choices: [
                      [
                        FL_I18N.L("MILEV_RAIDERS_SELL_IT"),
                        () => {
                          if (e.fake)
                            return (function (e, a, n) {
                              const t = chance(n ? 0.5 : 0.45),
                                i = e.name.toLowerCase();
                              if (!t)
                                return (
                                  A(e),
                                  (state.money += a),
                                  chaChing(),
                                  L(
                                    n ? FL_I18N.L("ACCOUNT_SECURITY_SOLD_2") : FL_I18N.L("JEWELRY_FRAUD_SUCCEEDS"),
                                    n
                                      ? FL_I18N.L("JEWELRY_YOU_SOLD_YOUR_FOR", { I: i, USD: usd(a) })
                                      : FL_I18N.L("JEWELRY_THE_BUYER_PAID_UNAWARE_THAT", { USD: usd(a), F: f(e), VALUE: e.plural ? "were" : "was" }),
                                    n
                                      ? FL_I18N.L("JEWELRY_I_SOLD_MY_FOR", { I: i, USD: usd(a) })
                                      : FL_I18N.L("JEWELRY_I_PASSED_OFF_A_FAKE", { I: i, VALUE: "they" === b(e) ? "them" : "it", USD: usd(a) }),
                                  )
                                );
                              if (((e.known = !0), n || chance(0.5)))
                                return L(
                                  "Buyer Detects Fake",
                                  `The buyer realized the ${f(e)} ${e.plural ? "were" : "was"} fake and refused to purchase ${e.plural ? "them" : "it"}.${n ? `<br><br>${FL_I18N.L("JEWELRY_YOUR_COUNTERFEIT", { F: f(e), K: k(e) })}` : ""}`,
                                  n
                                    ? FL_I18N.L("JEWELRY_A_BUYER_TOLD_ME_MY", { I: i, K: k(e) })
                                    : FL_I18N.L("JEWELRY_A_BUYER_CAUGHT_ON_THAT", { I: i, VALUE: e.plural ? "were" : "was" }),
                                );
                              say(FL_I18N.L("JEWELRY_I_TRIED_TO_SELL_A", { I: i })),
                                screen.classList.remove("open"),
                                notice(
                                  FL_I18N.L("JEWELRY_BUYER_REPORTS_FRAUD"),
                                  FL_I18N.L("JEWELRY_THE_BUYER_DISCOVERED_THE_COUNTERFEIT"),
                                  () => busted("fraud"),
                                  !0,
                                );
                            })(e, n, !0);
                          A(e),
                            (state.money += n),
                            chaChing(),
                            L(
                              "Sold",
                              `You sold your ${e.name.toLowerCase()} for ${usd(n)}.`,
                              `I sold my ${e.name.toLowerCase()} for ${usd(n)}.`,
                            );
                        },
                      ],
                      [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
                    ],
                  });
                })(n),
              wear: () => (FL_JEWEL_WEAR.toggle(n), T(n)),
              clean: () =>
                (function (e) {
                  if (e.cond >= 100)
                    return L("Clean", `Your ${w(e)} ${e.plural ? "are" : "is"} already spotless.`, null);
                  (e.cond = 100),
                    L(
                      "Sparkling",
                      `You cleaned your ${w(e)}. ${e.plural ? FL_I18N.L("JEWELRY_THEY_LOOK") : FL_I18N.L("JEWELRY_IT_LOOKS")} brand new!`,
                      `I cleaned my ${w(e)}.`,
                    );
                })(n),
              gift: () =>
                (function (a) {
                  const n = j();
                  if (!n.length) return L("Gift", `There is nobody to give your ${f(a)} to.`, null);
                  jCard({
                    tag: FL_I18N.L("JEWELRY_JEWEL"),
                    iconSrc: e("gift"),
                    title: FL_I18N.L("WAR_AND_GIFT"),
                    close: !0,
                    lead: FL_I18N.L("JEWELRY_WHO_WILL_YOU_GIVE_YOUR", { W: w(a) }),
                    choices: n.slice(0, 6).map(([e, n, t]) => [
                      `${n} (${t})`,
                      () => {
                        A(a);
                        const t = a.fake && chance(a.known ? 0.5 : 0.25);
                        (e.rel = clamp((e.rel ?? 50) + (t ? -rint(10, 20) : rint(10, 20)))),
                          L(
                            t ? FL_I18N.L("WAR_AND_BUSTED") : FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"),
                            t
                              ? FL_I18N.L("JEWELRY_YOU_GAVE_YOUR_AND_REALIZED", { N: n, F: f(a), VALUE: "f" === e.g || "f" === e.gender ? "she" : "he", VALUE_2: a.plural ? FL_I18N.L("JEWELRY_THEY_WERE") : FL_I18N.L("JEWELRY_IT_WAS") })
                              : FL_I18N.L("JEWELRY_YOU_GAVE_YOUR_TO_THEY", { W: w(a), N: n, VALUE: a.plural ? "them" : "it" }),
                            `I gave my ${w(a)} to ${n}.${t ? FL_I18N.L("JEWELRY_THEY_REALIZED_FAKE", { L: a.plural ? FL_I18N.L("JEWELRY_THEY_WERE") : FL_I18N.L("JEWELRY_IT_WAS") }) : ""}`,
                          );
                      },
                    ]),
                  });
                })(n),
              donate: () =>
                (function (e) {
                  iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("JEWELRY_DONATE_YOUR_TO_CHARITY", { W: w(e) }), () => {
                    A(e),
                      (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6))),
                      L(
                        "Donated",
                        `You donated your ${w(e)} to charity.`,
                        `I donated my ${w(e)} to charity.`,
                      );
                  });
                })(n),
              discard: () =>
                (function (e) {
                  iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("JEWELRY_ARE_YOU_SURE_YOU_WANT", { W: w(e) }), () => {
                    A(e), L("Discarded", `You threw away your ${w(e)}.`, `I threw away my ${w(e)}.`);
                  });
                })(n),
            })[t.dataset.ra]()),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const L = (e, a, n, t = !0) => {
      n && say(n),
        renderStats(),
        screen.classList.remove("open"),
        notice(e, a, t ? () => G().length && (screen.classList.add("open"), P()) : null, !0);
    },
    A = (e) => {
      const a = G().indexOf(e);
      a >= 0 && G().splice(a, 1);
    };
  const E = [
    FL_I18N.L("CRIME_AND_BOUNTY_HUNTER"),
    FL_I18N.L("JEWELRY_PAWN_SHOP_OWNER"),
    "tourist",
    "socialite",
    "rapper",
    FL_I18N.L("JEWELRY_RETIRED_DENTIST"),
    FL_I18N.L("JEWELRY_WEDDING_PLANNER"),
    "pastor",
    FL_I18N.L("JEWELRY_HIGH_SCHOOL_TEACHER"),
    FL_I18N.L("JEWELRY_USED_CAR_SALESMAN"),
  ];
  const j = () => [
    ...(state.lovers || []).map((e) => [e, `${e.first} ${e.last}`, loverTitle(e)]),
    ...(state.spouse && !state.spouse.dead
      ? [[state.spouse, `${state.spouse.first} ${state.spouse.last}`, FL_I18N.L("FAMILY_TREE_SPOUSE")]]
      : []),
    ...state.parents.filter((e) => !e.dead).map((e) => [e, `${e.first} ${SURNAME}`, e.role]),
    ...(state.friends || []).map((e) => [e, `${e.first} ${e.last}`, FL_I18N.L("KID_EVENTS_FRIEND")]),
  ];
  const B = window.openShopping;
  window.openShopping = function () {
    const a = B.apply(this, arguments);
    [
      [state.shops.jewel, !1],
      [state.shops.fake, !0],
    ].forEach(([e, a]) => {
      const n = sList.querySelector(`[data-soon="${CSS.escape(e)}"]`);
      n &&
        (n.removeAttribute("data-soon"),
        (n.onclick = () => {
          play("choice"), M(a);
        }));
    });
    const n = [...sList.querySelectorAll(".row")].find(
      (e) => e.querySelector("b")?.textContent === state.shops.fake,
    );
    return (
      n &&
        (n.insertAdjacentHTML(
          "afterend",
          `<div class="sec">${FL_I18N.L("JEWELRY_LUXURY_JEWELERS")}</div><div class="row" id="luxGems"><img src="${e("lux-33")}" style="object-fit:contain"><div class="t"><b>${r}</b><span>${FL_I18N.L("JEWELRY_SHOP_FOR_RARE_PRICELESS_GEMS")}</span></div>${CHEV}</div>`,
        ),
        (document.getElementById("luxGems").onclick = () => {
          play("choice"), c();
        })),
      a
    );
  };
  const x = window.openAssets;
  (window.openAssets = function () {
    const e = x.apply(this, arguments);
    if ("ASSETS" !== sTitle.textContent || !G().length) return e;
    const a = [...sList.querySelectorAll(".sec")].find((e) => "Misc." === e.textContent),
      n = [...G()].sort((e, a) => a.claim - e.claim)[0];
    a &&
      a.insertAdjacentHTML(
        "beforebegin",
        `<div class="sec">${FL_I18N.L("JEWELRY_JEWELRY_2")}</div><div class="row" id="jewelRow"><img src="${y(n)}" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("JEWELRY_JEWELRY_2")}</b><span>${FL_I18N.L("JEWELRY_PIECE_OF_JEWELRY", { LENGTH: G().length, VALUE: 1 === G().length ? "" : "s" })}</span></div>${CHEV}</div>`,
      );
    const t = document.getElementById("jewelRow");
    return (
      t &&
        (t.onclick = () => {
          play("choice"), P();
        }),
      e
    );
  }),
    ageBtnEl.addEventListener("click", () => {
      state.dead || G().forEach((e) => (e.cond = clamp(e.cond - rint(1, 4))));
    }),
    (window.JEWELRY = {
      itemImg: y,
      lc: w,
      lose: A,
      makeItem: p,
      makeRing: p,
      openJeweler: M,
      openJewelry: P,
      openRing: T,
      openItem: T,
      give: (e) => G().push({ acquired: state.age, cond: 100, ...e }),
    });
})();
