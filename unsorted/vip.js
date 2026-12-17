/*! Copyright (c) 2026 Free Life. All rights reserved. */
/* VIP Everything: desbloquea todos los packs y objetos premium de BitLife.
 * Es un mod con interruptor propio; no requiere códigos de 8 dígitos.
 */
(() => {
  "use strict";
  if (window.FL_VIP) return;
  window.FL_VIP = true;

  const KEY = "fl-vip-all";
  const BASE_KEY = "fl-vip-base-owned";
  const ADDED_KEY = "fl-vip-added";
  const IDS = [
    // Core
    "bitizen",
    "godmode",
    "boss",
    "pacifier",
    "hollywood",
    "passport",
    "timemachine",
    "jailcard",
    "blade",
    "potion",
    "luxury",
    "outdoor",
    "investor",
    "cult",
    "superstar",
    "vault",
    // Careers
    "actor",
    "astronaut",
    "business",
    "dealer",
    "mafia",
    "model",
    "producer",
    "musician",
    "politician",
    "athlete",
    "hustler",
    "fighter",
    "vampire",
    "director",
    // Expansions & bundles
    "landlord",
    "casino",
    "racing",
    "agent",
    "blackmarket",
    "zoo",
    "fame",
    "crimepays",
    "party",
    "resume",
    "diploma",
    "bracelet",
    "aura",
    "pixie",
    "neko",
    "piggy",
    "wrench",
    "streak",
  ];

  const GROUPS = [
    {
      title: L("VIP_CORE_VIP_ITEMS"),
      ids: [
        ["bitizen", FL_I18N.L("MENUS_AND_BITIZENSHIP"), L("VIP_PREMIUM_FEATURES_AND_EXTRA_CONTENT")],
        ["godmode", L("MENUS_AND_GOD_MODE"), L("VIP_CUSTOMIZE_CHARACTERS_AND_START_ROYAL")],
        ["pacifier", L("PERK_PACIFIER"), L("VIP_EXTRA_CONTROL_OVER_YOUR_CHILDREN")],
        ["hollywood", L("MENUS_AND_HOLLYWOOD_STAR"), L("VIP_INSTANT_FAME_IN_ENTERTAINMENT_CAREERS")],
        ["passport", L("TIMBER_METALS_GOLDEN_PASSPORT"), L("VIP_CHOOSE_ANY_COUNTRY_WHEN_EMIGRATING")],
        ["timemachine", L("TIMBER_METALS_TIME_MACHINE"), L("VIP_TRAVEL_BACK_TO_EARLIER_YEARS")],
        ["jailcard", L("VIP_GET_OUT_OF_JAIL_FREE"), L("VIP_WALK_OUT_OF_PRISON")],
        ["blade", L("PERK_BLADE"), L("VIP_A_SPECIAL_ITEM_FROM_THE")],
        ["potion", L("PERK_POTION"), L("VIP_PROTECTION_FROM_IN_GAME_DISEASES")],
      ],
    },
    {
      title: L("VIP_CAREERS_JOB_PACKS"),
      ids: [
        ["boss", L("MENUS_AND_BOSS_MODE"), L("VIP_ALL_CURRENT_AND_FUTURE_JOB")],
        ["actor", FL_I18N.L("JOBS_ACTOR"), L("VIP_BECOME_A_TV_OR_MOVIE")],
        ["astronaut", FL_I18N.L("JOBS_ASTRONAUT"), L("VIP_EXPLORE_THE_COSMOS")],
        ["business", FL_I18N.L("KID_EVENTS_BUSINESS"), L("VIP_START_ACQUIRE_OR_LEAD_A")],
        ["dealer", FL_I18N.L("JOBS_AND_DEALER"), L("VIP_JOIN_A_DRUG_CARTEL")],
        ["mafia", FL_I18N.L("JOBS_MAFIA"), L("VIP_JOIN_AN_ORGANIZED_CRIME_SYNDICATE")],
        ["model", FL_I18N.L("JOBS_MODEL"), L("VIP_BECOME_A_FAMOUS_SUPERMODEL")],
        ["producer", L("JOBS_MUSIC_PRODUCER"), L("VIP_PRODUCE_MUSIC_AND_BUILD_AN")],
        ["musician", FL_I18N.L("JOBS_MUSICIAN"), L("VIP_JOIN_A_BAND_OR_GO")],
        ["politician", FL_I18N.L("JOBS_POLITICIAN"), L("VIP_RUN_FOR_POLITICAL_OFFICE")],
        ["athlete", L("JOBS_AND_PRO_ATHLETE"), L("VIP_BECOME_A_PROFESSIONAL_ATHLETE")],
        ["hustler", L("JOBS_STREET_HUSTLER"), L("VIP_HIT_THE_STREETS_AND_HUSTLE")],
        ["fighter", L("VIP_ULTIMATE_FIGHTER"), L("VIP_FIGHT_YOUR_WAY_TO_THE")],
        ["vampire", L("MENUS_AND_VAMPIRE_MODE"), L("VIP_LIVE_A_VERY_LONG_VERY")],
        ["director", L("MENUS_AND_MOVIE_DIRECTOR"), L("VIP_BECOME_A_FAMOUS_DIRECTOR")],
      ],
    },
    {
      title: L("VIP_EXPANSIONS_BUNDLES"),
      ids: [
        ["luxury", L("MENUS_AND_LUXURY_LIFESTYLE"), L("VIP_THE_VIP_LIFESTYLE_PERKS")],
        ["outdoor", L("MENUS_AND_OUTDOOR_LIFESTYLE"), L("VIP_SPEND_TIME_WITH_NATURE")],
        ["investor", L("VIP_INVESTOR_EXPANSION"), L("VIP_STOCKS_BONDS_CRYPTO_AND_MORE")],
        ["cult", L("VIP_CULT_EXPANSION"), L("VIP_START_A_COMMUNE_AND_LEAD")],
        ["landlord", L("VIP_LANDLORD_EXPANSION"), L("VIP_TENANTS_EXCLUSIVE_HOMES_AND_MORE")],
        ["casino", L("VIP_CASINO_EXPANSION"), L("VIP_START_YOUR_OWN_CASINO")],
        ["racing", L("VIP_RACING_EXPANSION"), L("VIP_STREET_RACES_F1_RACES_AND")],
        ["agent", L("VIP_SECRET_AGENT_EXPANSION"), L("VIP_START_A_SPY_AGENCY")],
        ["blackmarket", L("VIP_BLACK_MARKET_EXPANSION"), L("VIP_MUSEUMS_AND_CONTRABAND")],
        ["zoo", L("VIP_ZOO_EXPANSION"), L("VIP_OPEN_YOUR_OWN_ZOO")],
        ["fame", L("VIP_FAME_FORTUNE"), L("VIP_A_LIFE_OF_PURE_LUXURY")],
        ["crimepays", L("VIP_CRIME_PAYS"), L("VIP_BECOME_A_WEALTHY_CRIME_LORD")],
        ["party", L("VIP_PARTY_ANIMAL"), L("VIP_TAKE_A_WALK_ON_THE")],
      ],
    },
    {
      title: L("VIP_EXTRA_ITEMS"),
      ids: [
        ["resume", L("PERK_RESUME"), L("VIP_GET_THAT_DREAM_JOB")],
        ["diploma", L("PERK_DIPLOMA"), L("VIP_BECOME_AN_OVERNIGHT_EXPERT")],
        ["bracelet", L("PERK_BRACELET"), L("VIP_BECOME_EVERYONE_S_FAVORITE_PERSON")],
        ["aura", L("PERK_AURA"), L("VIP_GENERATE_SWAG_WITHOUT_TRYING")],
        ["pixie", L("PERK_PIXIE"), L("VIP_TAKE_THE_TRIP_OF_A")],
        ["neko", L("PERK_NEKO"), L("VIP_MAKE_IT_RAIN")],
        ["piggy", L("PERK_PIGGY"), L("VIP_GET_RICH_QUICK")],
        ["wrench", L("PERK_WRENCH"), L("VIP_AUTO_MAINTAIN_EVERY_VEHICLE")],
        ["streak", L("MENUS_AND_STREAK_SAVERS_X5"), L("VIP_KEEP_YOUR_STREAK_ALIVE")],
        ["vault", L("MENUS_AND_CHALLENGE_VAULT"), L("VIP_ACCESS_PAST_CHALLENGES")],
        ["superstar", FL_I18N.L("MENUS_AND_SUPERSTAR"), L("VIP_UNLOCK_AN_EXCLUSIVE_THEME")],
      ],
    },
  ];

  // Islands: art is ready (islands/), the feature is not. Listed as "Soon": shown greyed, never unlocked or owned.
  const ISLAND = (file, name, desc) => ["island-" + file, name, desc, `islands/${file}.png`];
  const ISLANDS = {
    logo: "islands/island-01-modern-villa.png",
    private: [
      ISLAND("island-01-modern-villa", L("ELITE_LIFE_MODERN_VILLA_ISLAND"), L("VIP_A_GLASS_AND_POOL_VILLA")),
      ISLAND("island-02-spanish-villa", L("ELITE_LIFE_SPANISH_VILLA_ISLAND"), L("VIP_TERRACOTTA_ROOFS_ON_A_ROCKY")),
      ISLAND("island-03-tiki-huts", L("ELITE_LIFE_TIKI_HUTS_ISLAND"), L("VIP_STILT_HUTS_LOUNGERS_AND_A")),
      ISLAND("island-04-manor-house", L("ELITE_LIFE_MANOR_ISLAND"), L("VIP_A_GRAND_MANOR_WITH_GARDENS")),
      ISLAND("island-05-farm-water-tower", L("ELITE_LIFE_FARM_ISLAND"), L("VIP_COTTAGES_CROPS_AND_A_WATER")),
      ISLAND("island-06-jungle-cabin", L("ELITE_LIFE_JUNGLE_CABIN_ISLAND"), L("VIP_ONE_CABIN_HIDDEN_UNDER_THE")),
      ISLAND("island-07-lighthouse", L("ELITE_LIFE_LIGHTHOUSE_ISLAND"), L("VIP_A_WORKING_LIGHTHOUSE_AND_KEEPER")),
      ISLAND("island-08-pool-house", L("ELITE_LIFE_POOL_HOUSE_ISLAND"), L("VIP_A_FLAT_ROOF_HOUSE_WITH")),
      ISLAND("island-09-windmill-farm", L("ELITE_LIFE_WINDMILL_ISLAND"), L("VIP_A_WINDMILL_FARM_AND_VEGETABLE")),
      ISLAND("island-10-cliff-house", L("ELITE_LIFE_CLIFF_HOUSE_ISLAND"), L("VIP_A_MODERN_HOUSE_CARVED_INTO")),
      ISLAND("island-11-village-shop", L("ELITE_LIFE_VILLAGE_ISLAND"), L("VIP_A_TINY_TOWN_WITH_A")),
      ISLAND("island-12-golf-course", L("ELITE_LIFE_GOLF_ISLAND"), L("VIP_YOUR_OWN_PRIVATE_GOLF_COURSE")),
    ],
    wild: [
      ISLAND("wild-01-lagoon-hill", L("ELITE_LIFE_LAGOON_HILL"), L("VIP_AN_UNTOUCHED_ISLAND_WITH_A")),
      ISLAND("wild-02-rocky-peak", L("ELITE_LIFE_ROCKY_PEAK"), L("VIP_A_STEEP_ROCKY_PEAK_ABOVE")),
      ISLAND("wild-03-meadow", L("ELITE_LIFE_MEADOW_ISLE"), L("VIP_GREEN_MEADOWS_AND_A_QUIET")),
      ISLAND("wild-04-yacht-villa", L("ELITE_LIFE_YACHT_VILLA"), L("VIP_A_VILLA_ON_THE_ROCKS")),
      ISLAND("wild-05-cave-island", L("ELITE_LIFE_CAVE_ISLAND"), L("VIP_SEA_CAVES_UNDER_A_TALL")),
      ISLAND("wild-06-flat-meadow", L("ELITE_LIFE_FLAT_MEADOW"), L("VIP_A_LOW_WIDE_ISLAND_READY")),
      ISLAND("wild-07-lighthouse", L("ELITE_LIFE_LIGHTHOUSE_ISLE"), L("VIP_A_LIGHTHOUSE_ON_A_WILD")),
      ISLAND("wild-08-lagoon-cave", L("ELITE_LIFE_LAGOON_CAVE"), L("VIP_A_TURQUOISE_POOL_INSIDE_A")),
      ISLAND("wild-09-stilt-hut", L("ELITE_LIFE_STILT_HUT"), L("VIP_A_LONE_HUT_ON_STILTS")),
      ISLAND("wild-10-white-villa", L("ELITE_LIFE_WHITE_VILLA"), L("VIP_A_WHITE_VILLA_WITH_A")),
      ISLAND("wild-11-palm-meadow", L("ELITE_LIFE_PALM_MEADOW"), L("VIP_PALM_TREES_AND_OPEN_GRASS")),
      ISLAND("wild-12-arch-cave", L("ELITE_LIFE_ARCH_CAVE"), L("VIP_A_NATURAL_STONE_ARCH_OVER")),
    ],
  };

  const readJson = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  };
  const writeJson = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  };
  const readOwned = () => {
    const value = readJson("bitlifepp-owned", []);
    return Array.isArray(value) ? value.filter((x) => typeof x === "string") : [];
  };
  const writeOwned = (ids) => writeJson("bitlifepp-owned", [...new Set(ids)]);
  const isOn = () => {
    try {
      return localStorage.getItem(KEY) !== "0";
    } catch {
      return true;
    }
  };
  const setFlag = (on) => {
    try {
      localStorage.setItem(KEY, on ? "1" : "0");
    } catch {}
  };

  const marketBase =
    typeof MKT_OWNED !== "undefined" && Array.isArray(MKT_OWNED) ? MKT_OWNED.slice() : null;
  const setMarket = (on) => {
    if (!marketBase || typeof MKT_OWNED === "undefined") return;
    MKT_OWNED.splice(0, MKT_OWNED.length);
    if (on) MKT_OWNED.push(...marketBase);
  };

  function apply() {
    const before = readOwned();
    const savedBase = readJson(BASE_KEY, null);
    const base = Array.isArray(savedBase) ? savedBase : before;
    if (!Array.isArray(savedBase)) writeJson(BASE_KEY, base);
    // Calculamos los añadidos contra la base original, no contra el estado
    // actual: así el interruptor sigue funcionando después de recargar.
    const added = IDS.filter((id) => !base.includes(id));
    writeJson(ADDED_KEY, added);
    writeOwned([...before, ...IDS]);
    setFlag(true);
    // MKT_OWNED contiene los packs que el Marketplace pinta como propios;
    // se restaura para que Bitizenship, God Mode y compañía sigan visibles.
    setMarket(true);
  }

  function remove() {
    const owned = readOwned();
    const added = readJson(ADDED_KEY, []);
    const base = readJson(BASE_KEY, []);
    const next = owned.filter((id) => !added.includes(id));
    // Lo que ya estaba desbloqueado antes de activar VIP se conserva.
    for (const id of base) if (!next.includes(id)) next.push(id);
    writeOwned(next);
    setFlag(false);
    setMarket(false);
    try {
      localStorage.removeItem(ADDED_KEY);
      localStorage.removeItem(BASE_KEY);
    } catch {}
  }

  function setVip(on) {
    if (on) apply();
    else remove();
    if (typeof notice === "function")
      notice(
        on ? L("VIP_VIP_EVERYTHING_ENABLED") : L("VIP_VIP_EVERYTHING_DISABLED"),
        on
          ? L("VIP_EVERY_PREMIUM_PACK_CAREER_AND")
          : L("VIP_THE_PACKS_ADDED_BY_THIS"),
        () => openVip(),
        true,
      );
  }

  function openVip(opts) {
    if (typeof play === "function") play("choice");
    sTitle.textContent = L("VIP_VIP_EVERYTHING");
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = () => openMainMenu();
    const on = isOn();
    const check = typeof modBox === "function" ? modBox(on) : on ? "mkt/owned.png" : "mkt/owned.png";
    const row = (id, name, desc) =>
      `<div class="row"><img src="mkt/${id}.png" alt=""><div class="t"><b>${name}</b><span>${desc}</span></div>` +
      `${on ? '<img class="mkt-owned" src="mkt/owned.png" alt="Unlocked">' : ""}</div>`;
    // Islands are on sale in Shopping (Archipelago Estates): these rows open that showroom
    const soonRow = (name, desc, img) =>
      `<div class="row" data-vipisland="1"><img src="${img}" alt="" style="object-fit:contain"><div class="t"><b>${name}</b><span>${desc}</span></div>` +
      `<div class="mkt-price">${FL_I18N.L("VIP_SHOP")}</div></div>`;
    const islands =
      `<div class="sec" id="vipIslandsSec">${FL_I18N.L("VIP_ISLANDS_NOW_IN_SHOPPING")}</div>` +
      soonRow(L("ELITE_LIFE_ARCHIPELAGO_ESTATES"), L("VIP_BUY_A_PRIVATE_OR_WILD"), ISLANDS.logo) +
      `<div class="sec">${FL_I18N.L("VIP_PRIVATE_ISLANDS")}</div>` +
      ISLANDS.private.map(([, name, desc, img]) => soonRow(name, desc, img)).join("") +
      `<div class="sec">${FL_I18N.L("VIP_WILD_ISLANDS")}</div>` +
      ISLANDS.wild.map(([, name, desc, img]) => soonRow(name, desc, img)).join("");
    // [Perks pack] Golden Pacifier: pick the sex of your next baby
    const P = window.FL_PERKS && packOn("perks") ? window.FL_PERKS : null;
    const baby = P && P.owns("pacifier") ? (P.babySex() === "m" ? FL_I18N.L("RELATIONSHIPS_AND_BOY") : P.babySex() === "f" ? FL_I18N.L("RELATIONSHIPS_AND_GIRL") : L("VIP_SURPRISE_ME")) : null;
    const perkWish = baby
      ? `<div class="sec">${FL_I18N.L("PERKS_TITLE")}</div><div class="row" id="perkBaby"><img src="mkt/pacifier.png" alt=""><div class="t"><b>${FL_I18N.L("PERK_PACIFIER")}</b><span>${FL_I18N.L("VIP_NEXT_BABY_TAP_TO_CHANGE", { BABY: baby })}</span></div></div>`
      : "";
    sList.innerHTML =
      `<div class="sec">${on ? L("VIP_ALL_VIP_UNLOCKED") : L("VIP_VIP_LOCKED")}</div>` +
      `<div class="row" id="vipToggle" style="background:${on ? "#eef8e8" : "#fbe6e6"}"><img src="mkt/bitizen.png" alt="">` +
      `<div class="t"><b>${FL_I18N.L("VIP_VIP_EVERYTHING_2")}</b><span>${on ? L("VIP_EVERY_PREMIUM_PACK_IS_ACTIVE") : L("VIP_TAP_TO_UNLOCK_EVERY_PREMIUM")}</span></div>` +
      `<img class="ck" src="${check}" alt=""></div>` +
      GROUPS.map(
        (group) =>
          `<div class="sec">${group.title}</div>` +
          group.ids.map(([id, name, desc]) => row(id, name, desc)).join(""),
      ).join("") +
      islands +
      perkWish +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">${FL_I18N.L("VIP_VIP_EVERYTHING_IS_A_MOD")}</div>`;
    const toggle = document.getElementById("vipToggle");
    if (toggle) toggle.onclick = () => setVip(!isOn());
    const babyRow = document.getElementById("perkBaby");
    if (babyRow)
      babyRow.onclick = () => {
        const cur = P.babySex();
        P.setBabySex(cur === "m" ? "f" : cur === "f" ? null : "m");
        openVip();
      };
    sList.querySelectorAll("[data-vipisland]").forEach((el) => {
      el.onclick = () => {
        if (window.FL_ELITE_LIFE && FL_ELITE_LIFE.openVehicleStore) FL_ELITE_LIFE.openVehicleStore("islands");
        else if (typeof openShopping === "function") openShopping();
      };
    });
    sList.scrollTop = 0;
    screen.classList.add("open");
    if (opts && opts.islands) {
      const sec = document.getElementById("vipIslandsSec");
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: "start" });
    }
  }

  const PREMIUM = [
    ["bitizen", FL_I18N.L("MENUS_AND_BITIZENSHIP"), L("VIP_PREMIUM_FEATURES_AND_EXTRA_CONTENT")],
    ["godmode", L("MENUS_AND_GOD_MODE"), L("VIP_CUSTOMIZE_CHARACTERS_AND_START_ROYAL")],
    ["investor", L("MENUS_AND_INVESTOR_EXPANSION_PACK"), L("VIP_STOCKS_BONDS_CRYPTO_AND_MORE")],
    ["cult", L("MENUS_AND_CULT_EXPANSION_PACK"), L("VIP_START_A_COMMUNE_AND_LEAD")],
    ["hollywood", L("MENUS_AND_HOLLYWOOD_STAR"), L("VIP_SKYROCKET_YOUR_WAY_TO_STARDOM")],
    ["actor", FL_I18N.L("JOBS_ACTOR"), L("VIP_BECOME_A_FAMOUS_TV_OR")],
    ["astronaut", FL_I18N.L("JOBS_ASTRONAUT"), L("VIP_EXPLORE_THE_COSMOS")],
    ["business", FL_I18N.L("KID_EVENTS_BUSINESS"), L("VIP_START_ACQUIRE_OR_LEAD_A")],
    ["dealer", FL_I18N.L("JOBS_AND_DEALER"), L("VIP_JOIN_A_DRUG_CARTEL")],
    ["mafia", FL_I18N.L("JOBS_MAFIA"), L("VIP_JOIN_AN_ORGANIZED_CRIME_SYNDICATE")],
    ["model", FL_I18N.L("JOBS_MODEL"), L("VIP_BECOME_A_FAMOUS_SUPERMODEL")],
    ["producer", L("JOBS_MUSIC_PRODUCER"), L("VIP_BECOME_A_FAMOUS_MUSIC_PRODUCER")],
    ["musician", FL_I18N.L("JOBS_MUSICIAN"), L("VIP_JOIN_A_BAND_OR_GO")],
    ["politician", FL_I18N.L("JOBS_POLITICIAN"), L("VIP_RUN_FOR_POLITICAL_OFFICE")],
    ["athlete", L("JOBS_AND_PRO_ATHLETE"), L("VIP_BECOME_A_PROFESSIONAL_ATHLETE")],
    ["hustler", L("JOBS_STREET_HUSTLER"), L("VIP_HIT_THE_STREETS_AND_HUSTLE")],
    ["timemachine", L("MENUS_AND_UNLIMITED_TIME_MACHINE"), L("VIP_GO_BACK_IN_TIME_AS")],
  ];

  // Con VIP apagado, el Marketplace base oculta estos packs porque no están
  // en MKT (solo en MKT_OWNED). game.html llama a este hook al terminar de
  // pintar el Marketplace para volver a mostrarlos como comprables.
  function decorateMarket() {
    try {
      if (isOn() || typeof sTitle === "undefined" || sTitle.textContent !== "NABLOOLIFE MARKETPLACE") return;
      if (document.getElementById("vipPremiumPacks")) return;
      const owned = readOwned();
      sList.insertAdjacentHTML(
        "afterbegin",
        `<div class="sec" id="vipPremiumPacks">${FL_I18N.L("VIP_PREMIUM_PACKS")}</div>` +
          PREMIUM.map(
            ([id, name, desc]) =>
              `<div class="row" data-vipbuy="${id}"><img src="mkt/${id}.png" alt=""><div class="t"><b>${name}</b><span>${owned.includes(id) ? FL_I18N.L("ERA_ACTIVITIES_OWNED") : desc}</span></div>` +
              `${owned.includes(id) ? '<img class="mkt-owned" src="mkt/owned.png" alt="Owned">' : `<div class="mkt-price">${FL_I18N.L("VIP_FREE_ZOMG")}</div>`}</div>`,
          ).join(""),
      );
      sList.querySelectorAll("[data-vipbuy]").forEach((row) => {
        row.onclick = () => {
          const id = row.dataset.vipbuy;
          const current = readOwned();
          if (current.includes(id))
            return notice(L("VIP_ALREADY_OWNED"), L("VIP_YOU_ALREADY_OWN", { ID: id }), null, true);
          writeOwned([...current, id]);
          new Audio("sounds/a16_sndLuxuryPurchaseAsset.wav").play().catch(() => {});
          openMarketplace();
          notice(L("FAMILY_TREE_THANK_YOU"), L("VIP_THAT_PACK_IS_NOW_YOURS"), null, true);
        };
      });
    } catch (e) {
      console.warn("[vip] marketplace", e);
    }
  }

  const mainMenu = window.openMainMenu;
  if (typeof mainMenu === "function") {
    window.openMainMenu = function () {
      const result = mainMenu.apply(this, arguments);
      try {
        if (document.getElementById("vipRow")) return result;
        const on = isOn();
        sList.insertAdjacentHTML(
          "afterbegin",
          `<div class="sec">${FL_I18N.L("MONEY_AND_ACCOUNT_3")}</div><div class="row" id="vipRow"><img src="mkt/bitizen.png" alt="">` +
            `<div class="t"><b>${FL_I18N.L("VIP_VIP_EVERYTHING_2")}</b><span>${on ? L("VIP_ALL_PREMIUM_PACKS_UNLOCKED") : L("VIP_PREMIUM_PACKS_LOCKED_TAP_TO")}</span></div>` +
            `${typeof CHEV !== "undefined" ? CHEV : ""}</div>`,
        );
        const row = document.getElementById("vipRow");
        if (row) row.onclick = () => openVip();
        // Islands: not built yet, so it is a SOON row with an island as its icon (it jumps to the Islands list in VIP)
        row &&
          row.insertAdjacentHTML(
            "afterend",
            `<div class="row" id="vipIslandsRow"><img src="${ISLANDS.logo}" alt="" style="object-fit:contain">` +
              `<div class="t"><b>${FL_I18N.L("VIP_ISLANDS")}</b><span>${FL_I18N.L("VIP_BUY_YOUR_OWN_ISLAND_IN")}</span></div>` +
              `${typeof CHEV !== "undefined" ? CHEV : ""}</div>`,
          );
        const isl = document.getElementById("vipIslandsRow");
        if (isl)
          isl.onclick = () => {
            if (window.FL_ELITE_LIFE && FL_ELITE_LIFE.openVehicleStore) FL_ELITE_LIFE.openVehicleStore("islands");
            else openVip({ islands: true });
          };
        // "My Stuff" had no screen behind it and fell into the placeholder: it is the account-wide perks, i.e. this VIP page
        const stuff = sList.querySelector('[data-mm="stuff"]');
        if (stuff) stuff.onclick = () => openVip();
      } catch (e) {
        console.warn("[vip] menu", e);
      }
      return result;
    };
  }

  // Si la última vez se apagó, limpiamos cualquier resto de una sesión anterior.
  if (isOn()) apply();
  else {
    setMarket(false);
    const added = readJson(ADDED_KEY, []);
    if (added.length) remove();
  }

  window.FL_VIP = {
    isOn,
    set: setVip,
    open: openVip,
    decorateMarket,
    ids: IDS.slice(),
    islands: ISLANDS,
  };
})();
