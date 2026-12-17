// Houses, cars and other assets: house listings and old-era houses, the assets screen, shopping
// and car dealers, cars (prices, upkeep, selling), the driving license, parents' gifts, property
// purchases, yearly costs, people's profiles, the god-mode editor, net worth and wills.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files (window.HOME_KIT, lockAssetRow, inflFx, carImg, ...), so they are not renamed.
// Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. HOUSE LISTINGS (line 29)
//  2. HOME PRICES AND OLD-ERA HOUSES (line 133)
//  3. NEW LISTINGS AND THE CENTURY POPUP (line 311)
//  4. HOUSE BROKERS (line 378)
//  5. ASSETS SCREEN (line 408)
//  6. SHOPPING (line 733)
//  7. CARS: MODELS, PRICES AND DEPRECIATION (line 890)
//  8. CAR DEALERS (line 1031)
//  9. CAR CARD (line 1253)
//  10. DRIVING LICENSE AND ROAD SIGNS (line 1319)
//  11. GIFT CARS FROM PARENTS (line 1461)
//  12. SELLING AND OWNING CARS (line 1599)
//  13. PROPERTY CARDS AND BUYING (line 1906)
//  14. YEARLY COSTS: CARS AND LIFESTYLE (line 2016)
//  15. PROFILES OF PEOPLE (line 2070)
//  16. GOD MODE EDIT (line 2309)
//  17. PROFILE CARD AND PARENTS' HOUSE OFFERS (line 2415)
//  18. NET WORTH AND WILLS (line 2534)

// =================================================================================================
// 1. HOUSE LISTINGS
// =================================================================================================
function makeListing([sprite, houseName, base, beds, boom], haunted) {
  const spike = boom && Math.random() < 0.1;
  const band = HOUSE_CLASSES.find((cls) => base <= cls.max);
  const raw = base * (0.75 + Math.random() * 0.5) * (spike ? boom : 1) * (haunted ? 0.7 : 1);
  const tier = Math.round(
    raw < band.min
      ? band.min * (1 + Math.random() * 0.35)
      : raw > band.max
        ? band.max * (0.75 + Math.random() * 0.25)
        : raw,
  );
  const supply = goodsLvl("house");
  const price = Math.max(
    100,
    Math.round((tier * supply) / (supply < 0.3 ? 10 : 100)) * (supply < 0.3 ? 10 : 100),
  );
  return {
    sprite: haunted ? sprite + "-haunted" : sprite,
    name: haunted ? FL_I18N.L("HOUSING_CARS_HAUNTED") + houseName : houseName,
    price: price,
    tier: tier,
    addr: `${rint(100, 4999)} ${pickR(HOUSE_STREETS)}`,
    br: beds,
    ba: Math.max(1, beds - rint(0, 2)),
    built: rint(1, 120),
    cond: haunted ? rint(15, 60) : rint(35, 100),
    expense: Math.round(price * 0.0009),
    mortgage: mortgageMonthly(price),
  };
}
const hauntedSet = new Set([
  "house1",
  "house2",
  "house4",
  "house5",
  "house6",
  "house9",
  "house10",
  "house12",
  "house13",
  "house14",
  "house15",
  "house16",
  "house17",
  "house20",
  "house21",
  "house22",
  "house23",
  "house25",
  "house27",
  "vampire-castle",
]);
const HOUSES_1800 = [
  [0, L("HOUSING_CARS_GREEK_REVIVAL_MANSION"), 40000, 9, 1800],
  [1, L("HOUSES_VICTORIAN_MANSION"), 35000, 8, 1870],
  [2, L("HOUSING_CARS_FEDERAL_BRICK_TOWNHOUSE"), 12000, 5, 1800],
  [3, L("HOUSING_CARS_PLANTATION_HOUSE"), 30000, 8, 1800],
  [4, L("HOUSING_CARS_GEORGIAN_BRICK_HOUSE"), 15000, 6, 1800],
  [5, L("HOUSING_CARS_COLONIAL_FARMHOUSE"), 3500, 5, 1800],
  [6, L("HOUSING_CARS_PAINTED_CLAPBOARD_HOUSE"), 2500, 4, 1800],
  [7, L("HOUSING_CARS_TOWN_HOUSE_WITH_DORMERS"), 4000, 5, 1800],
  [8, L("HOUSING_CARS_FARMHOUSE_WITH_PORCH"), 1800, 4, 1800],
  [9, L("HOUSES_STONE_COTTAGE"), 1200, 3, 1800],
  [10, L("HOUSING_CARS_TWO_STORY_COTTAGE"), 1500, 3, 1800],
  [11, L("HOUSING_CARS_CLAPBOARD_COTTAGE"), 800, 2, 1800],
  [12, L("HOUSING_CARS_SMALL_FRAME_HOUSE"), 600, 2, 1800],
  [13, L("HOUSES_LOG_CABIN"), 250, 2, 1800],
  [14, L("HOUSING_CARS_THATCHED_COTTAGE"), 300, 2, 1800],
  [15, L("HOUSING_CARS_TIN_ROOF_SHACK"), 120, 1, 1800],
  [16, L("HOUSING_CARS_MUD_BRICK_HUT"), 60, 1, 1800],
  [17, L("HOUSING_CARS_FIELDSTONE_SHACK"), 150, 1, 1800],
  [18, L("HOUSING_CARS_RAMSHACKLE_SHED"), 40, 1, 1800],
  [19, L("HOUSING_CARS_LEAN_TO_SHELTER"), 10, 1, 1800],
];
const OLD_STREETS = [
  L("HOUSING_CARS_MAIN_STREET"),
  L("HOUSING_CARS_CHURCH_STREET"),
  L("HOUSING_CARS_MILL_ROAD"),
  L("HOUSING_CARS_MARKET_STREET"),
  L("HOUSING_CARS_HIGH_STREET"),
  L("HOUSING_CARS_RIVER_ROAD"),
  L("HOUSING_CARS_ELM_STREET"),
  L("HOUSING_CARS_BRIDGE_STREET"),
  L("HOUSING_CARS_WATER_STREET"),
  L("HOUSING_CARS_FRONT_STREET"),
  L("HOUSING_CARS_ORCHARD_LANE"),
  L("HOUSING_CARS_TURNPIKE_ROAD"),
  L("HOUSING_CARS_CHESTNUT_STREET"),
  L("HOUSING_CARS_BROAD_STREET"),
  L("HOUSING_CARS_UNION_STREET"),
  L("HOUSING_CARS_MEETING_HOUSE_LANE"),
];
const OLD_RURAL = [
  L("HOUSING_CARS_THE_COUNTY_ROAD"),
  L("HOUSING_CARS_THE_CREEK_BANK"),
  L("HOUSING_CARS_THE_EDGE_OF_TOWN"),
  L("HOUSING_CARS_THE_OLD_MILL_POND"),
  L("HOUSING_CARS_THE_WAGON_TRAIL"),
  L("HOUSING_CARS_THE_HOLLOW"),
];

// =================================================================================================
// 2. HOME PRICES AND OLD-ERA HOUSES
// =================================================================================================
const hRound = (amount) =>
  isOldEra() ? (amount < 20 ? cents(amount) : Math.round(amount)) : Math.round(amount / 1000) * 1000 || 1000;
const HOME_MARKET = [
  [1869, 1.5],
  [1872, 2],
  [1878, -2],
  [1892, 1.5],
  [1896, -1.5],
  [1915, 2],
  [1925, 5],
  [1928, 2],
  [1933, -6],
  [1945, 3],
  [1970, 5],
  [1980, 9],
  [1989, 6],
  [1996, 2],
  [2006, 7],
  [2011, -6],
  [2021, 6],
  [9999, 4],
];
const homePrem = (value) =>
  Math.round(
    (value >= 9000
      ? 0.5 + Math.random() * 0.7
      : value >= 500
        ? Math.random() * 0.4
        : Math.random() * 0.8 - 0.8) * 100,
  ) / 100;
const oldHomeGrow = (home) => {
  const year = state.birthYear + state.age;
  const growth = HOME_MARKET.find(([marketYear]) => year <= marketYear)[1];
  if (home.prem == null) {
    home.prem = homePrem(home.tier || 1000);
  }
  const grown = home.price * (1 + (growth + home.prem + (Math.random() * 4 - 2)) / 100);
  return Math.max(0.5, grown < 20 ? cents(grown) : Math.round(grown));
};
const homeIndex = (year) => {
  let index = 1;
  for (let pre = Math.min(year, 1860); pre < 1860; pre++) {
    index /= 1.015;
  }
  for (let yr = 1861; yr <= year; yr++) {
    index *= 1 + HOME_MARKET.find(([marketYear]) => yr <= marketYear)[1] / 100;
  }
  return index;
};
// Last year each 1800s house type is still on the market (default 1950).
const HOUSE_1800_TO = {
  "Plantation House": 1865,
  "Greek Revival Mansion": 1920,
  "Federal Brick Townhouse": 1915,
  "Georgian Brick House": 1915,
  "Thatched Cottage": 1915,
  "Log Cabin": 1930,
  "Mud-Brick Hut": 1925,
  "Fieldstone Shack": 1930,
  "Lean-To Shelter": 1935,
  "Town House with Dormers": 1935,
  "Victorian Mansion": 1935,
  "Colonial Farmhouse": 1940,
  "Two-Story Cottage": 1940,
  "Clapboard Cottage": 1940,
  "Painted Clapboard House": 1945,
  "Stone Cottage": 1950,
  "Farmhouse with Porch": 1950,
  "Small Frame House": 1950,
  "Tin-Roof Shack": 1955,
  "Ramshackle Shed": 1955,
};
HOUSES_1800.forEach((house) => {
  house[5] = HOUSE_1800_TO[house[1]] || 1950;
  house[6] = "houses1800";
});
// [name, base price, tier] for the 1900s houses; the year range is filled in below.
const HOUSES_1900 = [
  [L("HOUSING_CARS_RAMSHACKLE_SHANTY"), 70, 1],
  [L("HOUSING_CARS_PLANK_SHACK"), 140, 1],
  [L("HOUSING_CARS_WORKER_S_COTTAGE"), 350, 2],
  [L("HOUSING_CARS_WHITEWASHED_COTTAGE"), 600, 2],
  [L("HOUSING_CARS_BRICK_COTTAGE"), 900, 2],
  [L("HOUSING_CARS_PORCH_BUNGALOW"), 1200, 2],
  [L("HOUSES_CRAFTSMAN_BUNGALOW"), 1500, 3],
  [L("HOUSING_CARS_GABLED_BUNGALOW"), 1800, 3],
  [L("HOUSING_CARS_QUEEN_ANNE_ROWHOUSE"), 2300, 3],
  [L("HOUSING_CARS_MISSION_STYLE_HOUSE"), 2700, 3],
  [L("HOUSING_CARS_FARMHOUSE_WITH_VERANDA"), 3100, 3],
  [L("HOUSING_CARS_AMERICAN_FOURSQUARE"), 3600, 4],
  [L("HOUSING_CARS_COLONIAL_REVIVAL_HOUSE"), 4200, 4],
  [L("HOUSING_CARS_BRICK_QUEEN_ANNE"), 5000, 4],
  [L("HOUSING_CARS_STONE_FOURSQUARE"), 5800, 4],
  [L("HOUSING_CARS_BRICK_COLONIAL_REVIVAL"), 6800, 5],
  [L("HOUSING_CARS_SHINGLE_STYLE_VICTORIAN"), 8000, 5],
  [L("HOUSING_CARS_TUDOR_REVIVAL"), 9500, 5],
  [L("HOUSING_CARS_GOTHIC_REVIVAL_STONE_HOUSE"), 11000, 5],
  [L("HOUSING_CARS_SPANISH_REVIVAL_VILLA"), 13000, 5],
  [L("HOUSING_CARS_QUEEN_ANNE_MANSION"), 16000, 6],
  [L("HOUSING_CARS_STONE_GOTHIC_MANOR"), 19000, 7],
  [L("HOUSING_CARS_GREEK_REVIVAL_MANSION"), 23000, 7],
  [L("HOUSING_CARS_BEAUX_ARTS_MANSION"), 28000, 8],
  [L("HOUSING_CARS_GEORGIAN_REVIVAL_MANSION"), 33000, 8],
  [L("HOUSES_MEDITERRANEAN_VILLA"), 40000, 8],
  [L("HOUSING_CARS_CHATEAU_MANSION"), 50000, 10],
  [L("HOUSING_CARS_SECOND_EMPIRE_ESTATE"), 60000, 10],
  [L("HOUSING_CARS_ART_DECO_MANSION"), 75000, 9],
  [L("HOUSING_CARS_GILDED_AGE_ESTATE"), 90000, 12],
].map(([name, price, tier], index) => [
  index,
  name,
  price,
  tier,
  name === "Art Deco Mansion"
    ? 1925
    : name === "Mission-Style House" || name === "Spanish Revival Villa"
      ? 1905
      : 1900,
  9999,
  "houses1900",
]);
let houses1900Ready = false;
{
  const img = new Image();
  img.onload = () => {
    houses1900Ready = true;
  };
  img.src = "houses1900/house0.png";
}
const houseWeight = (house) => {
  const year = state.birthYear + state.age;
  if (year < house[4] || year > house[5]) {
    return 0;
  } else {
    return Math.min(1, (year - house[4] + 1) / 8) * Math.min(1, (house[5] - year + 1) / 12);
  }
};
const pickOldHouse = () => {
  const weighted = [...HOUSES_1800, ...(houses1900Ready ? HOUSES_1900 : [])]
    .map((house) => [house, houseWeight(house)])
    .filter(([, weight]) => weight > 0);
  if (!weighted.length) {
    return HOUSES_1800[18];
  }
  let roll = Math.random() * weighted.reduce((sum, [, weight]) => sum + weight, 0);
  return (weighted.find(([, weight]) => (roll -= weight) <= 0) || weighted[0])[0];
};
function makeListing1800([num, houseName, base, beds, , , folder = "houses1800"]) {
  const year = state.birthYear + state.age;
  const prem = homePrem(base);
  const tier = Math.round(base * (0.75 + Math.random() * 0.5));
  const rural = base < 200;
  const price = Math.max(
    0.5,
    eraCash(tier * homeIndex(year) * Math.pow(1 + prem / 100, Math.max(0, year - 1860))),
  );
  const rate = 0.005;
  const mortgage = cents((price * 0.8 * rate * (1 + rate) ** 360) / ((1 + rate) ** 360 - 1));
  return {
    sprite: `../${folder}/house${num}`,
    name: houseName,
    price: price,
    tier: tier,
    old: true,
    prem: prem,
    addr: rural ? L("HOUSING_CARS_OUT_BY", { PICK_R: pickR(OLD_RURAL) }) : `${rint(1, 300)} ${pickR(OLD_STREETS)}`,
    br: beds,
    ba: base >= 10000 ? rint(1, 2) : 0,
    built: rint(1, base >= 10000 ? 60 : 40),
    cond: rural ? rint(10, 55) : rint(35, 100),
    expense: cents(Math.max(0.01, price * 0.0008)),
    mortgage: mortgage,
  };
}

// =================================================================================================
// 3. NEW LISTINGS AND THE CENTURY POPUP
// =================================================================================================
const newListings = () =>
  isOldEra()
    ? Array.from(
        {
          length: 60,
        },
        () => makeListing1800(pickOldHouse()),
      )
    : Array.from(
        {
          length: 200,
        },
        () => {
          const house = pickR(HOUSES);
          return makeListing(house, hauntedSet.has(house[0]) && Math.random() < 0.2);
        },
      );
state.listings = newListings();
window.HOME_KIT = {
  makeListing: makeListing,
  HOUSES: () => HOUSES,
  giftCar: (...args) => giftCar(...args),
  carValue: (car) => carValue(car),
  propValue: (prop) => Math.round(prop.price * (0.8 + prop.cond / 250)),
};
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    state.listings = newListings();
  }
});
document.getElementById("ageBtn").addEventListener("click", () => {
  const year = state.birthYear + state.age;
  if (state.dead || !isOldEra() || year < 1900 || state.newCentury) {
    return;
  }
  state.newCentury = true;
  const priceAt = (base) => usd(eraCash(base * homeIndex(year) * Math.pow(1.006, year - 1860)));
  const oldProps = (state.props || []).filter((prop) => prop.old && !prop.royal);
  say(L("HOUSING_CARS_THE_TWENTIETH_CENTURY_HAS_ARRIVED"));
  queuePopup(() =>
    jCard({
      tag: L("HOUSING_CARS_A_NEW_CENTURY"),
      iconSrc: "freelife/apple/1f3d9-fe0f.png",
      title: `${year}`,
      lead: L("HOUSING_CARS_THE_TWENTIETH_CENTURY_HAS_ARRIVED_2"),
      rows: [
        [FL_I18N.L("HOUSES_COTTAGE"), priceAt(1500)],
        [L("HOUSING_CARS_TOWN_HOUSE"), priceAt(4000)],
        [L("HOUSING_CARS_BRICK_HOUSE"), priceAt(15000)],
        [FL_I18N.L("HOUSING_CARS_MANSION"), priceAt(40000)],
        ...(oldProps.length
          ? [
              [
                L("HOUSING_CARS_YOUR_HOME") + (oldProps.length > 1 ? "s" : ""),
                `worth ${usd(cents(oldProps.reduce((sum, prop) => sum + prop.price, 0)))}`,
              ],
            ]
          : []),
      ],
      ok: () => {},
    }),
  );
});

// =================================================================================================
// 4. HOUSE BROKERS
// =================================================================================================
const BROKERS = [
  [L("HOUSING_CARS_BUDGET_HOMES_REALTY"), "1f3e0", (home) => (home.tier ?? home.price) < 150000],
  [
    L("HOUSING_CARS_SUNBEAM_REALTORS"),
    "1f3e1",
    (home) => (home.tier ?? home.price) >= 150000 && (home.tier ?? home.price) < 1000000,
  ],
  [L("HOUSING_CARS_SHAMROCK_LUXURY_ESTATES"), "1f3f0", (home) => (home.tier ?? home.price) >= 1000000],
];
const OLD_BROKERS = [
  [L("HOUSING_CARS_COUNTY_LAND_OFFICE"), "1f3da-fe0f", (home) => home.tier < 500],
  [L("HOUSING_CARS_TOWN_LAND_AGENT"), "1f3e0", (home) => home.tier >= 500 && home.tier < 5000],
  [L("HOUSING_CARS_GENTLEMEN_S_ESTATE_AGENT"), "1f3db-fe0f", (home) => home.tier >= 5000],
];
const brokers = () => (isOldEra() ? OLD_BROKERS : BROKERS);
const brokerSub = (index) =>
  (isOldEra()
    ? [
        L("HOUSING_CARS_SHACKS_HUTS_AND_LOG_CABINS"),
        L("HOUSING_CARS_COTTAGES_FARMHOUSES_AND_TOWN_HOUSES"),
        L("HOUSING_CARS_BRICK_HOUSES_AND_GRAND_MANSIONS"),
      ]
    : [L("HOUSING_CARS_SHOP_FOR_AFFORDABLE_HOMES"), L("HOUSING_CARS_SHOP_FOR_FAMILY_HOMES"), L("HOUSING_CARS_SHOP_FOR_LUXURY_PROPERTIES")])[index];
const greyRow = (icon, title, sub) =>
  `<div class="row dis"><img src="emoji/${icon}.png"><div class="t"><b>${title}</b><span>${sub}</span></div></div>`;
const houseRowImg = (house) => `<img src="houses/${house.sprite}.png" alt="">`;

function openAssets() {
  syncProfile();
  sTitle.textContent = FL_I18N.L("HOUSING_CARS_ASSETS");
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const homeRows = state.props.length
    ? `${isOldEra() ? "" : `<div class="row" data-soon="Landlord"><img src="houses/house3.png"><div class="t"><b>${FL_I18N.L("HOUSING_CARS_LANDLORD")}</b><span>${FL_I18N.L("MENUS_AND_MANAGE_TENANTS_UNLOCK_EXCLUSIVE_HOMES")}</span></div><img class="seal" src="cars/ui-tableLandlordSeal.png" alt=""></div>`}<div class="row" id="propsRow">${houseRowImg(state.props[0])}<div class="t"><b>${FL_I18N.L("HOUSING_CARS_PROPERTIES")}</b><span>${FL_I18N.L("HOUSING_CARS_MANAGE_YOUR_PROPERTIES")}</span></div>${CHEV}</div>`
    : "";
  const soonRow = (img, title, sub, seal) =>
    `<div class="row" data-soon="${title}"><img src="${img}"><div class="t"><b>${title}</b><span>${sub}</span></div><img class="seal" src="cars/ui-${seal}.png" alt=""></div>`;
  const carRows = (isOldEra() && state.birthYear + state.age < 1901 ? [] : state.cars)
    .map(
      (car, index) =>
        `<div class="row" data-car="${index}"><img src="${carImg(car)}"><div class="t"><b>${car.make} ${car.model} <em>(${CAR_TYPE_NAME[car.type]})</em></b><div class="rel">${FL_I18N.L("HOUSING_CARS_CONDITION")} <i><u style="width:${Math.max(2, car.cond)}%;background:${barCol(car.cond)}"></u></i></div></div>${CHEV}</div>`,
    )
    .join("");
  const bitlifeOn = !!window.SETTINGS_UI && !!SETTINGS_UI.settings.bitlifeMode;
  sList.innerHTML =
    (bankOpen()
      ? `<div class="row" id="assetBank">${bankLogo(bankFile(bankFor()))}<div class="t"><b>${FL_I18N.L("JOBS_BANK")}</b><span>${bankFor()} · ${isOldEra() ? L("HOUSING_CARS_PASSBOOK_SAVINGS_OF", { USD: usd(state.money) }) : L("HOUSING_CARS_YOUR_PAYCHECKS_AND_PURCHASES")}</span></div>${CHEV}</div>`
      : `<div class="row" id="assetBank"><img src="emoji/1f3e6.png"><div class="t"><b>${FL_I18N.L("JOBS_BANK")}</b><span>${state.age < 13 ? L("HOUSING_CARS_NO_ACCOUNT_YET_APPLY_WHEN") : L("HOUSING_CARS_NO_ACCOUNT_YET_APPLY_FOR")}</span></div>${CHEV}</div>`) +
    (isOldEra()
      ? ""
      : `<div class="row" id="assetPay"><img src="emoji/1f4b3.png"><div class="t"><b>${FL_I18N.L("BANKING_AND_PAYMENT_APPS_2")}</b><span>${FL_I18N.L("HOUSING_CARS_PAYPAL_VENMO_CASH_APP_AND")}</span></div>${CHEV}</div>`) +
    (bitlifeOn
      ? soonRow("cars/ui-race-car.png", L("HOUSING_CARS_RACE_CAR_GARAGE"), L("HOUSING_CARS_PURCHASE_A_RACE_CAR_GARAGE"), "tableRacingSeal") +
        soonRow("cars/ui-lion.png", FL_I18N.L("HOUSING_CARS_ZOO"), L("HOUSING_CARS_PURCHASE_A_ZOO"), "tableZooSeal") +
        `<div class="sec">${FL_I18N.L("HOUSING_CARS_COLLECTIBLES")}</div>` +
        soonRow("emoji/1f392.png", FL_I18N.L("HOUSING_CARS_BELONGINGS"), L("HOUSING_CARS_VIEW_YOUR_POSSESSIONS"), "tableBlackmarketSeal")
      : "") +
    (homeRows ? `<div class="sec">${FL_I18N.L("JOBS_REAL_ESTATE")}</div>` + homeRows : "") +
    (carRows ? `<div class="sec">${FL_I18N.L("HOUSING_CARS_VEHICLES")}</div>` + carRows : "") +
    (state.paintings.length
      ? `<div class="sec">${FL_I18N.L("KID_EVENTS_ART")}</div>` +
        state.paintings
          .map(
            (painting, index) =>
              `<div class="row" data-art="${index}"><img src="${artImg(painting)}"><div class="t"><b>"${painting.title}" <em>(${painting.medium} ${painting.subject})</em></b><div class="rel">${FL_I18N.L("HOUSING_CARS_QUALITY")} <i><u style="width:${Math.max(2, painting.quality)}%;background:${barCol(painting.quality)}"></u></i></div></div>${CHEV}</div>`,
          )
          .join("")
      : "") +
    ((state.heirlooms ||= []).length
      ? `<div class="sec">${FL_I18N.L("HOUSING_CARS_HEIRLOOMS")}</div>` +
        state.heirlooms
          .map(
            (heir, index) =>
              `<div class="row" data-heir="${index}"><img src="${hlImg(heir.sprite)}"><div class="t"><b>${heir.name[0].toUpperCase() + heir.name.slice(1)}</b><span>${FL_I18N.L("HOUSING_CARS_WORTH", { VALUE: HL_RARITY[heir.rarity][0].toUpperCase() + HL_RARITY[heir.rarity].slice(1), USD: usd(heir.value) })}</span></div>${DOTS}</div>`,
          )
          .join("")
      : "") +
    ((mods.showMedals || mods.militaryExpanded || state.medals.some((medal) => medal.vet)) &&
    state.medals.length
      ? `<div class="sec">${FL_I18N.L("HOUSING_CARS_MEDALS")}</div>` +
        state.medals
          .map(
            (medal, index) =>
              `<div class="row" data-medal="${index}"><img src="mil/${medal.ico}.png"><div class="t"><b>${medal.name}</b><span>${FL_I18N.L("HOUSING_CARS_EARNED_AT_AGE", { BRANCH: medal.branch, AGE: medal.age })}</span></div>${DOTS}</div>`,
          )
          .join("")
      : "") +
    (mods.familyTree
      ? `<div class="sec">${FL_I18N.L("KID_EVENTS_FAMILY")}</div><div class="row" id="ftRow"><img src="emoji/1f333.png"><div class="t"><b>${FL_I18N.L("HOUSING_CARS_VIEW_FAMILY_TREE")}</b><span>${FL_I18N.L("HOUSING_CARS_YOUR_BLOODLINE_BACK_TO_YOUR")}</span></div>${CHEV}</div>`
      : "") +
    pantryRows() +
    horseRows() +
    farmRows() +
    bizRows() +
    killRows() +
    mineRows() +
    logRows() +
    metalRows() +
    (isOldEra()
      ? ""
      : `${`<div class="sec">${FL_I18N.L("HOUSING_CARS_MISC")}</div>` + emailAssetRow()}<div class="row" id="assetSocial"><img src="cars/ui-users.png"><div class="t"><b>${FL_I18N.L("PARENT_EVENTS_SOCIAL_MEDIA")}</b><span>${FL_I18N.L("TIMBER_METALS_MANAGE_YOUR_ONLINE_IDENTITY")}</span></div>${CHEV}</div><div class="row" id="assetGaming"><img class="cyc" data-cat="gaming" src="${socIcon("steam")}"><div class="t"><b>${FL_I18N.L("HOUSING_CARS_GAMING_PLATFORMS")}</b><span>${FL_I18N.L("HOUSING_CARS_MANAGE_YOUR_GAMING_ACCOUNTS")}</span></div>${CHEV}</div><div class="row" id="assetSubs"><img class="cyc" data-cat="subs" src="${socIcon("netflix")}"><div class="t"><b>${FL_I18N.L("HOUSING_CARS_SUBSCRIPTION_SERVICES")}</b><span>${FL_I18N.L("HOUSING_CARS_MANAGE_YOUR_STREAMING_SUBSCRIPTIONS")}</span></div>${CHEV}</div>`) +
    `<div class="shopbtn" id="goShop"><img src="cars/ui-shopping-bags.png" alt=""><span>${FL_I18N.L("HOUSING_CARS_GO_SHOPPING")}</span></div>`;
  const propsRow = document.getElementById("propsRow");
  if (propsRow) {
    propsRow.onclick = openProperties;
  }
  document.getElementById("assetBank").onclick = () => {
    play("choice");
    openBank();
  };
  if (!isOldEra()) {
    document.getElementById("assetEmail").onclick = () => {
      play("choice");
      openEmail();
    };
  }
  if (!isOldEra()) {
    document.getElementById("assetPay").onclick = () => {
      play("choice");
      openPayApps();
    };
  }
  sList.querySelectorAll("[data-car]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        openCar(state.cars[+button.dataset.car]);
      }),
  );
  sList
    .querySelectorAll("[data-art]")
    .forEach((button) => (button.onclick = () => artCard(state.paintings[+button.dataset.art], openAssets)));
  sList
    .querySelectorAll("[data-medal]")
    .forEach((button) => (button.onclick = () => medalCard(state.medals[+button.dataset.medal])));
  sList.querySelectorAll("[data-heir]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        openHeirloomScreen(state.heirlooms[+button.dataset.heir]);
      }),
  );
  sList.querySelectorAll("[data-pantry]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        pantryCard(button.dataset.pantry);
      }),
  );
  sList.querySelectorAll("[data-kill]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        killCard(+button.dataset.kill);
      }),
  );
  sList.querySelectorAll("[data-ore]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        oreCard(+button.dataset.ore);
      }),
  );
  sList.querySelectorAll("[data-metals]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        openMetals(openAssets);
      }),
  );
  sList.querySelectorAll("[data-log]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        logCard(+button.dataset.log);
      }),
  );
  sList.querySelectorAll("[data-bizrow]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        bizBack = openAssets;
        openBizDetail(state.biz[+button.dataset.bizrow]);
      }),
  );
  sList.querySelectorAll("[data-patrow]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        openInventing();
        sBack.onclick = openAssets;
      }),
  );
  sList.querySelectorAll("[data-farmrow]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        openFarm();
        sBack.onclick = openAssets;
      }),
  );
  sList.querySelectorAll("[data-claim]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        claimCard(state.mine.caves[+button.dataset.claim]);
      }),
  );
  sList.querySelectorAll("[data-horse]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        horseCard(+button.dataset.horse);
      }),
  );
  sList.querySelectorAll("[data-soon]").forEach((button) => (button.onclick = () => comingSoon()));
  document.getElementById("goShop").onclick = () => {
    play("choice");
    withLoading(() => openShopping("assets"));
  };
  if (!isOldEra()) {
    document.getElementById("assetSocial").onclick = () => {
      play("choice");
      openSocial(openAssets);
    };
    document.getElementById("assetGaming").onclick = () => {
      play("choice");
      openSocial(openAssets, "gaming");
    };
    document.getElementById("assetSubs").onclick = () => {
      play("choice");
      openSocial(openAssets, "subs");
    };
  }
  cycleCatIcons();
  const ftRow = document.getElementById("ftRow");
  if (ftRow) {
    ftRow.onclick = () => {
      play("toList");
      openFamilyTree();
    };
  }
  const socialMin = (cat) =>
    Math.min(...SOCIALS.filter((social) => socCat(social[0]) === cat).map((entry) => entry[5] || 0));
  const socialUsed = (cat) =>
    Object.keys(state.social || {}).some((key) => socCat(key) === cat && !state.social[key].stranger);
  const locks = [
    ["assetBank", 13, false],
    ["assetPay", Math.min(...PAY_APPS.map((app) => app.age)), Object.keys(state.payApps || {}).length],
    [
      "assetEmail",
      Math.min(socialMin("social"), socialMin("gaming"), socialMin("subs")),
      (state.emails || []).length,
    ],
    ["assetSocial", socialMin("social"), socialUsed("social")],
    ["assetGaming", socialMin("gaming"), socialUsed("gaming")],
    ["assetSubs", socialMin("subs"), socialUsed("subs")],
  ];
  for (const [id, minAge, used] of locks) {
    if (state.age < minAge && !used && document.getElementById(id)) {
      lockAssetRow(document.getElementById(id));
    }
  }
  screen.classList.add("open");
}
function lockAssetRow(row) {
  if (row) {
    row.classList.add("dis", "alock");
    row.onclick = null;
    row.querySelector(".chev")?.remove();
  }
}
window.lockAssetRow = lockAssetRow;

// =================================================================================================
// 6. SHOPPING
// =================================================================================================
let shopFromActs = false;
function openShopping(from) {
  if (typeof from == "string") {
    shopFromActs = from === "acts";
  }
  sTitle.textContent = FL_I18N.L("HOUSING_CARS_SHOPPING");
  if (shopFromActs) {
    sBack.innerHTML = X_ICON;
    sBack.onclick = () => screen.classList.remove("open");
  } else {
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openAssets;
  }
  const shopRow = (img, title, sub, arrow = CHEV, attr = `data-soon="${title}"`) =>
    `<div class="row" ${attr}><img src="${img}"><div class="t"><b>${title}</b><span>${sub}</span></div>${arrow}</div>`;
  if (isOldEra()) {
    sList.innerHTML =
      `<div class="sec">${FL_I18N.L("HOUSING_CARS_HOUSES")} &amp; ${FL_I18N.L("MY_JOB_LAND")}</div>` +
      brokers()
        .map(([brokerName, icon], index) =>
          shopRow(`emoji/${icon}.png`, brokerName, brokerSub(index), CHEV, `data-broker="${index}"`),
        )
        .join("") +
      `<div class="sec">${FL_I18N.L("HOUSING_CARS_LIVESTOCK")}</div>` +
      shopRow(
        "pets/horse3c.png",
        L("HOUSING_CARS_HORSE_MARKET"),
        L("HOUSING_CARS_BUY_RIDE_RACE_AND_CARE"),
        CHEV,
        'data-horses="1"',
      ) +
      (carsOnSale().length
        ? `<div class="sec">${FL_I18N.L("HOUSING_CARS_MOTOR_CAR_DEALERS")}</div>` +
          state.carDealers
            .map((dealer, index) =>
              shopRow(
                `cars/${dealer.icon}.png`,
                dealer.name,
                L("HOUSING_CARS_SHOP_FOR_MOTOR_CARS"),
                CHEV,
                `data-dealer="${index}"`,
              ),
            )
            .join("")
        : "");
    sList.scrollTop = 0;
    sList.querySelectorAll("[data-dealer]").forEach(
      (button) =>
        (button.onclick = () => {
          if (state.age < 16) {
            return notice(L("JOBS_AND_TOO_YOUNG_2"), L("HOUSING_CARS_YOU_MUST_BE_AT_LEAST"), null, true);
          }
          play("choice");
          openDealer(+button.dataset.dealer);
        }),
    );
    sList.querySelectorAll("[data-broker]").forEach(
      (button) =>
        (button.onclick = () => {
          if (state.age < 18) {
            return notice(L("JOBS_AND_TOO_YOUNG_2"), L("HOUSING_CARS_YOU_MUST_BE_AT_LEAST_2"), null, true);
          }
          openBroker(+button.dataset.broker);
        }),
    );
    sList.querySelector("[data-horses]").onclick = () => {
      play("choice");
      openHorseMarket();
    };
    return;
  }
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_BICYCLES")}</div>` +
    shopRow("cars/ui-bicycle.png", state.shops.bike, L("HOUSING_CARS_SHOP_FOR_BICYCLES")) +
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_CAR_DEALERS")}</div>` +
    (document.querySelector(".phone").classList.contains("flui")
      ? ""
      : shopRow(
          "cars/ui-race-car.png",
          state.shops.race,
          L("HOUSING_CARS_SHOP_FOR_RACE_CARS"),
          '<img class="seal" src="cars/ui-tableRacingSeal.png" alt="">',
        )) +
    state.carDealers
      .map((dealer, index) =>
        shopRow(
          `cars/${dealer.icon}.png`,
          dealer.name,
          dealer.brand ? L("HOUSING_CARS_OFFICIAL_DEALERSHIP") : L("HOUSING_CARS_SHOP_FOR_CARS"),
          CHEV,
          `data-dealer="${index}"`,
        ),
      )
      .join("") +
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_LUXURY_CAR_DEALERS")}</div>` +
    shopRow(
      "dealers/rolls-royce.png",
      luxuryDealer().name,
      L("HOUSING_CARS_SHOP_FOR_LUXURY_AND_EXOTIC"),
      CHEV,
      'data-dealer="lux"',
    ) +
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_JEWELERS")}</div>` +
    shopRow("cars/ui-diamond.png", state.shops.jewel, L("HOUSING_CARS_SHOP_FOR_JEWELRY")) +
    shopRow("cars/ui-diamond-black.png", state.shops.fake, L("HOUSING_CARS_SHOP_FOR_FAKE_JEWELRY")) +
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_MUSIC_STORES")}</div>` +
    shopRow("instruments/trumpet.png", state.shops.music, L("HOUSING_CARS_SHOP_FOR_INSTRUMENTS")) +
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_REAL_ESTATE_BROKERS")}</div>` +
    brokers()
      .map(
        ([brokerName, icon], index) =>
          `<div class="row" data-broker="${index}"><img src="emoji/${icon}.png"><div class="t"><b>${brokerName}</b><span>${brokerSub(index)}</span></div>${CHEV}</div>`,
      )
      .join("") +
    `<div class="sec">${FL_I18N.L("HOUSING_CARS_SPECIALTY_VEHICLE_DEALERS")}</div>` +
    greyRow("1f6e9-fe0f", L("HOUSING_CARS_SKYLINE_AIRCRAFT_SALES"), L("HOUSING_CARS_SHOP_FOR_AIRPLANES")) +
    greyRow("1f681", L("HOUSING_CARS_DISCOUNT_AVIATION_DEALER"), L("HOUSING_CARS_SHOP_FOR_SPECIALTY_AIRCRAFT")) +
    greyRow("26f5", L("HOUSING_CARS_JONES_BOAT_SALES"), L("HOUSING_CARS_SHOP_FOR_BOATS_MORE"));
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-broker]")
    .forEach((button) => (button.onclick = () => openBroker(+button.dataset.broker)));
  sList.querySelectorAll("[data-dealer]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        openDealer(button.dataset.dealer === "lux" ? "lux" : +button.dataset.dealer);
      }),
  );
  sList.querySelectorAll("[data-soon]").forEach((button) => (button.onclick = () => comingSoon()));
  queueMicrotask(() => {
    if (sTitle.textContent !== "SHOPPING") {
      return;
    }
    const minAgeBySection = {
      Bicycles: 8,
      "Music Stores": 8,
      Jewelers: 16,
      "Car Dealers": 18,
      "Luxury Car Dealers": 18,
      "Real Estate Brokers": 18,
      "Specialty Vehicle Dealers": 18,
    };
    let minAge = 0;
    for (const row of [...sList.children]) {
      if (row.classList.contains("sec")) {
        minAge = minAgeBySection[row.textContent.trim()] || 0;
      } else if (row.classList.contains("row") && state.age < minAge) {
        lockAssetRow(row);
      }
    }
  });
}

// =================================================================================================
// 7. CARS: MODELS, PRICES AND DEPRECIATION
// =================================================================================================
state.cars = [];
const carImg = (car) => (car.sprite ? `cars/${car.sprite}.png` : `cars/${car.type}-${car.color}.png`);
const carName = (car) => `${car.make} ${car.model}`;
const carAgeWord = (car) => (car.age === 0 ? L("HOUSING_CARS_BRAND_NEW") : L("HOUSING_CARS_YEAR_OLD", { AGE: car.age }));
const carDesc = (car) => `${carAgeWord(car)} ${car.color} ${carName(car)}`;
const racingClass = (price) => (price >= 150000 ? "A" : price >= 35000 ? "B" : price >= 20000 ? "C" : "D");
const modOn = (flag) => {
  try {
    return !!(JSON.parse(localStorage.getItem("bitlifepp-mods")) || {})[flag];
  } catch {
    return false;
  }
};
const accurateCars = () => modOn("accurateCars");
const carYearNow = () => state.birthYear + state.age;
const carOut = (car) => {
  const year = carYearNow();
  const fromYear = (window.CAR_FROM || {})[car[0] + " " + car[1]];
  return fromYear != null && year < fromYear;
};
const earlyCars = () => {
  const year = carYearNow();
  return (window.EARLY_CARS || [])
    .filter((car) => car[4] <= year && year <= car[5] + 12)
    .map(([make, model, type, extra, start, end]) =>
      Object.assign([make, model, type, extra], {
        from: start,
        to: end,
      }),
    );
};
// Deterministic 55% yes/no per car and birth year, so a car is on sale for some years and not others.
const yearPick = (car, salt) => {
  if (!car[4] || typeof car[4] != "string" || state.birthYear == null) {
    return true;
  }
  let hash = 2166136261;
  for (const ch of `${car[0]} ${car[1]}|${carYearNow()}|${salt || ""}`) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  }
  return (hash >>> 0) % 100 < 55;
};
const carsOnSale = () => {
  const base = CARS.filter((car) => !carOut(car) && yearPick(car));
  const early = earlyCars();
  if (!modOn("extendedCars")) {
    return [...base, ...early];
  }
  const extendedKeys = new Set(EXTENDED_CARS.map((car) => car[0] + " " + car[1]));
  const extended = EXTENDED_CARS.filter((car) => !carOut(car));
  return [
    ...base.filter((car) => !extendedKeys.has(car[0] + " " + car[1])),
    ...extended,
    ...extended,
    ...early,
  ];
};
const carPool = () => {
  const list = carsOnSale();
  if (list.length) {
    return list;
  } else {
    return [...CARS];
  }
};
function carUpkeep(price) {
  if (window.FL_PERKS && FL_PERKS.owns("wrench")) {
    return 0;
  } // [Perks pack]
  // monthly cost of insurance + service + tires; annual = 5.63 * price^0.637 (2026 dollars)
  const infl = inflFx();
  return Math.max(20, Math.round((Math.pow(Math.max(1, price) / infl, 0.637) * 5.63 * infl) / 12));
}
// [mod] price classes (2026 dollars, scaled by inflation): modest 1k-150k, upper-mid 150k-550k, luxury 550k-20M.
// The class comes from the model's catalogue price; any depreciation stops at the floor of its class.
function tierClamp(price, value, coll) {
  const infl = inflFx(coll ? 1.08 : 1.03);
  const [floor, ceiling] =
    price < 150000 ? [1000, 150000] : price < 550000 ? [150000, 550000] : [550000, 20000000];
  return Math.round(Math.max(floor * infl, Math.min(ceiling * infl, value)));
}
function makeCar(entry, forced, untouched) {
  const [make, model, kind, listPrice, sprite, givenColor] = entry;
  const knownPrice = sprite ? listPrice : accurateCars() && REAL_CAR_PRICES[`${make} ${model}`];
  const eraMult = isOldEra() ? eraLvl() / (ERA_FX[cur()] || 1) : 1;
  const catalogPrice = knownPrice || listPrice;
  const legacy = !untouched && !isOldEra();
  const ovr = legacy ? (window.PRICE_OVERRIDES || {})[`${make} ${model}`] : null;
  const coll = (window.COLLECTIBLE_CARS || []).includes(`${make} ${model}`);
  const base = isOldEra()
    ? Math.max(1, Math.round(catalogPrice * goodsLvl("car") * eraMult))
    : ovr != null
      ? Math.max(50, Math.round(ovr))
      : legacy
        ? Math.max(
            50,
            Math.round((catalogPrice * goodsLvl("car") * 2.25 * inflFx(coll ? 1.08 : 1.03)) / 10) * 10,
          )
        : Math.max(50, Math.round((catalogPrice * goodsLvl("car")) / 10) * 10);
  const year = carYearNow();
  const fromYear = entry.from ?? (window.CAR_FROM || {})[`${make} ${model}`] ?? 0;
  const isNew = (entry.to == null || !(year > entry.to)) && (forced ?? Math.random() < 0.35);
  const age = isNew ? 0 : Math.max(1, Math.min(rint(1, 15), year - fromYear || 1));
  const color = givenColor || pickR(CAR_COLORS);
  const cond = isNew ? 100 : Math.max(8, Math.min(97, rint(95, 100) - age * rint(3, 6)));
  const rawPrice = Math.round(
    isNew
      ? ovr != null
        ? base
        : base * (0.97 + Math.random() * 0.08)
      : legacy
        ? coll
          ? base * (0.92 + Math.random() * 0.16)
          : base * 0.85 ** age
        : knownPrice
          ? base * 0.8 * 0.88 ** (age - 1) * (0.45 + (cond * 0.55) / 100) * (0.95 + Math.random() * 0.1)
          : base * 0.86 ** age * (0.85 + Math.random() * 0.3),
  );
  const price = legacy && ovr == null ? tierClamp(catalogPrice, rawPrice, coll) : rawPrice;
  return {
    make: make,
    model: model,
    type: kind,
    base: base,
    color: color,
    age: age,
    price: price,
    cond: cond,
    isNew: isNew,
    collectible: coll,
    sprite: sprite,
    expense: isOldEra()
      ? Math.max(Math.min(25, Math.round(price * 0.02) || 1), Math.round(price * 0.008))
      : carUpkeep(price),
    cls: racingClass(catalogPrice),
  };
}

// =================================================================================================
// 8. CAR DEALERS
// =================================================================================================
const DEALER_FIRST = [
  FL_I18N.L("HOUSING_CARS_EMILY"),
  FL_I18N.L("HOUSING_CARS_PHOEBE"),
  FL_I18N.L("HOUSING_CARS_MAURICE"),
  FL_I18N.L("HOUSING_CARS_CARL"),
  FL_I18N.L("HOUSING_CARS_DOLORES"),
  FL_I18N.L("HOUSING_CARS_GUS"),
  FL_I18N.L("HOUSING_CARS_WANDA"),
  FL_I18N.L("HOUSING_CARS_ROCCO"),
  FL_I18N.L("HOUSING_CARS_BRENDA"),
  FL_I18N.L("SETUP_AND_EARL"),
  FL_I18N.L("HOUSING_CARS_LORRAINE"),
  FL_I18N.L("HOUSING_CARS_VINCE"),
  FL_I18N.L("HOUSING_CARS_TRUDY"),
  FL_I18N.L("HOUSING_CARS_HANK"),
];
const DEALER_LAST = [
  FL_I18N.L("HOUSING_CARS_COCKFIELD"),
  FL_I18N.L("HOUSING_CARS_BUTTERWORTH"),
  FL_I18N.L("HOUSING_CARS_PENNYPACKER"),
  FL_I18N.L("HOUSING_CARS_HIGGINBOTTOM"),
  FL_I18N.L("HOUSING_CARS_FAIRBANKS"),
  FL_I18N.L("HOUSING_CARS_LOCKHART"),
  FL_I18N.L("HOUSING_CARS_WHITMORE"),
  FL_I18N.L("HOUSING_CARS_CRUMBLETON"),
  FL_I18N.L("HOUSING_CARS_ASHBY"),
  FL_I18N.L("HOUSING_CARS_KETTERING"),
];
const DEALER_FORMS = [
  (first) => FL_I18N.L("HOUSING_CARS_S_AUTOS", { FIRST: first }),
  (first) => L("HOUSING_CARS_S_AUTO_EMPORIUM", { FIRST: first }),
  (first) => L("HOUSING_CARS_S_MOTOR_WORLD", { FIRST: first }),
];
const pickUnique = (list, count) => [...list].sort(() => Math.random() - 0.5).slice(0, count);
state.shops = {
  bike: L("HOUSING_CARS_S_BICYCLE_SHOP", { PICK_R: pickR(DEALER_FIRST), CITY: state.city || COUNTRIES[state.country][1] }),
  race: DEALER_FORMS[2](pickR(DEALER_FIRST)),
  jewel: FL_I18N.L("HOUSING_CARS_S_JEWELERS", { PICK_R: pickR(DEALER_FIRST) }),
  fake: L("HOUSING_CARS_FAUX_JEWELRY", { PICK_R: pickR(DEALER_FIRST) }),
  music: L("HOUSING_CARS_GUITAR_DRUM", { PICK_R: pickR(DEALER_FIRST) }),
};
const dn = pickUnique(DEALER_FIRST, 2);
const dl = pickR(DEALER_LAST);
state.carDealers = [FL_I18N.L("HOUSING_CARS_AUTOS", { DL: dl }), DEALER_FORMS[1](dn[0]), DEALER_FORMS[0](dn[1])].map((name) => ({
  name: name,
  icon: `../dealers/${pickR(["toyota", "ford", "chevrolet", "honda"])}`,
  stock: [],
}));
// p = chance (0-1) that a brand dealership appears on a given year's dealer list.
const BRAND_DEALERS = [
  {
    key: "toyota",
    label: FL_I18N.L("CARS_TOYOTA"),
    makes: [FL_I18N.L("CARS_TOYOTA")],
    p: 0.9,
  },
  {
    key: "ford",
    label: FL_I18N.L("CARS_FORD"),
    makes: [FL_I18N.L("CARS_FORD")],
    p: 0.9,
  },
  {
    key: "chevrolet",
    label: FL_I18N.L("CARS_CHEVROLET"),
    makes: [FL_I18N.L("CARS_CHEVROLET")],
    p: 0.85,
  },
  {
    key: "honda",
    label: FL_I18N.L("CARS_HONDA"),
    makes: [FL_I18N.L("CARS_HONDA"), FL_I18N.L("CARS_ACURA")],
    p: 0.85,
  },
  {
    key: "audi",
    label: FL_I18N.L("CARS_AUDI"),
    makes: [FL_I18N.L("CARS_AUDI")],
    p: 0.6,
  },
  {
    key: "bmw",
    label: "BMW",
    makes: ["BMW"],
    p: 0.6,
  },
  {
    key: "mercedes",
    label: "Mercedes-Benz",
    makes: ["Mercedes-Benz"],
    p: 0.6,
  },
  {
    key: "porsche",
    label: FL_I18N.L("CARS_PORSCHE"),
    makes: [FL_I18N.L("CARS_PORSCHE")],
    p: 0.5,
  },
  {
    key: "tesla",
    label: FL_I18N.L("CARS_TESLA"),
    makes: [FL_I18N.L("CARS_TESLA"), FL_I18N.L("CARS_RIVIAN")],
    p: 0.5,
  },
  {
    key: "ferrari",
    label: FL_I18N.L("CARS_FERRARI"),
    makes: [FL_I18N.L("CARS_FERRARI")],
    p: 0.35,
  },
  {
    key: "lamborghini",
    label: FL_I18N.L("CARS_LAMBORGHINI"),
    makes: [FL_I18N.L("CARS_LAMBORGHINI"), "McLaren", FL_I18N.L("CARS_KOENIGSEGG"), FL_I18N.L("CARS_PAGANI")],
    p: 0.3,
  },
  {
    key: "rolls-royce",
    label: "Rolls-Royce",
    makes: ["Rolls-Royce", FL_I18N.L("CARS_BENTLEY")],
    p: 0.3,
  },
];
const brandHash = (key) => {
  let hash = 2166136261;
  for (const ch of `${key}|${state.birthYear}`) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
};
const brandStock = (dealer) => {
  const seen = new Set();
  const pool = [
    ...carsOnSale(),
    ...(window.LUXURY_CARS || []).filter((luxCar) => yearPick(luxCar, "bd")),
  ].filter((car) => dealer.makes.includes(car[0]) && !seen.has(car[0] + car[1]) && seen.add(car[0] + car[1]));
  if (pool.length) {
    return Array.from(
      {
        length: rint(10, 18),
      },
      () => makeCar(pickR(pool), null, true),
    ).sort((x, y) => y.price - x.price);
  } else {
    return [];
  }
};
const restockCars = () => {
  state.carDealers = state.carDealers.filter((dealer) => !dealer.brand);
  state.carDealers.forEach((dealer) => {
    dealer.stock = Array.from(
      {
        length: rint(50, 60),
      },
      () => makeCar(pickR(carPool())),
    );
    if (modOn("extendedCars")) {
      dealer.stock.push(...EXTENDED_CARS.map((extCar) => makeCar(extCar)));
    }
    dealer.stock.sort((x, y) => y.price - x.price);
  });
  if (!isOldEra()) {
    BRAND_DEALERS.forEach((dealer) => {
      if (brandHash(`${dealer.key}|${carYearNow()}`) % 100 >= dealer.p * 100) {
        return;
      }
      const stock = brandStock(dealer);
      if (stock.length >= 3) {
        state.carDealers.push({
          name: `${DEALER_LAST[brandHash(dealer.key) % DEALER_LAST.length]} ${dealer.label}`,
          icon: `../dealers/${dealer.key}`,
          brand: dealer.key,
          stock,
        });
      }
    });
  }
};
window.inflFx = inflFx;
restockCars();
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    restockCars();
  }
});
const luxuryDealer = () => {
  const dealer = (state.luxDealer ||= {
    name: L("HOUSING_CARS_LUXURY_MOTORS", { PICK_R: pickR(DEALER_LAST) }),
    stock: [],
  });
  if (dealer.at !== state.age || !dealer.stock.length) {
    dealer.at = state.age;
    dealer.stock = (window.LUXURY_CARS || [])
      .filter((luxCar) => yearPick(luxCar, "lux"))
      .map((luxCar) => makeCar(luxCar, true))
      .sort((x, y) => y.price - x.price);
  }
  return dealer;
};
function openDealer(dealerKey) {
  const dealer = dealerKey === "lux" ? luxuryDealer() : state.carDealers[dealerKey];
  sTitle.textContent = dealer.name.toUpperCase();
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openShopping;
  sList.innerHTML = dealer.stock
    .map(
      (car, index) =>
        `<div class="row" data-c="${index}"><img src="${carImg(car)}"><div class="t"><b>${carName(car)} <em>(${car.isNew ? FL_I18N.L("HOUSING_CARS_NEW") : FL_I18N.L("HOUSING_CARS_USED")} ${CAR_TYPE_NAME[car.type]})</em></b><span class="sal">${usd(car.price)}</span></div>${DOTS}</div>`,
    )
    .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-c]")
    .forEach(
      (row) =>
        (row.onclick = () => carCard(dealer.stock[+row.dataset.c], false, () => openDealer(dealerKey))),
    );
}

// =================================================================================================
// 9. CAR CARD
// =================================================================================================
function carCard(car, owned, back) {
  const value = Math.round(car.base * 0.86 ** car.age * (0.5 + car.cond / 200));
  ev.innerHTML = `
      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag">${FL_I18N.L("SPEND_EVENTS_CAR")}</div>
      <h4><img src="${carImg(car)}" alt="" style="width:34px;height:auto"><span>${carName(car)}</span></h4>
      <div class="lead">${owned ? FL_I18N.L("HOUSING_CARS_YOUR", { CAR_DESC: carDesc(car) }) : L("HOUSING_CARS_BUY_THIS_TODAY", { VALUE: car.isNew ? L("HOUSING_CARS_BRAND_NEW") : "used", CAR_NAME: carName(car) })}</div>
      <table><tbody>
        <tr><td><b>${owned ? FL_I18N.L("HOUSING_CARS_VALUE") : FL_I18N.L("HOUSING_CARS_PRICE")}:</b> ${usd(owned ? value : car.price)}</td></tr>
        <tr><td><b>${FL_I18N.L("JOBS_AND_STATUS")}</b> ${car.isNew && !owned ? FL_I18N.L("HOUSING_CARS_NEW") : FL_I18N.L("HOUSING_CARS_USED")}</td></tr>
        <tr><td><b>${FL_I18N.L("WAR_AND_AGE")}</b> ${car.age === 0 ? L("HOUSING_CARS_BRAND_NEW_2") : FL_I18N.L("HOUSING_CARS_YEAR", { AGE: car.age, VALUE: car.age > 1 ? "s" : "" })}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_COLOR")}</b> ${car.color[0].toUpperCase() + car.color.slice(1)}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_TYPE")}</b> ${CAR_TYPE_NAME[car.type]}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_RACING_CLASS")}</b> ${car.cls}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_MONTHLY_EXPENSE_2")}</b> ${usd(car.expense)}</td></tr>
        ${owned && car.loanYears ? `<tr><td><b>${FL_I18N.L("HOUSING_CARS_CAR_LOAN")}</b> ${FL_I18N.L("HOUSING_CARS_MO_YRS_LEFT", { USD: usd(car.loanPay), LOAN_YEARS: car.loanYears })}</td></tr>` : ""}
      </tbody></table>
      <div class="ev-bars"><b>${FL_I18N.L("HOUSING_CARS_CONDITION")}</b><i><u style="width:${Math.max(2, car.cond)}%;background:${barCol(car.cond)}"></u></i></div>
      ${owned ? `<button class="jm-apply ev-btn" data-p="sell">${FL_I18N.L("MILEV_RAIDERS_SELL_IT")}</button>` : `<button class="jm-apply ev-btn" data-p="loan">${FL_I18N.L("HOUSING_CARS_APPLY_FOR_A_CAR_LOAN")}</button><button class="jm-apply ev-btn" data-p="cash">${FL_I18N.L("BIKES_BUY_IT_WITH_CASH")}</button>`}`;
  const close = () => evWrap.classList.remove("open");
  document.getElementById("propX").onclick = close;
  ev.querySelectorAll("[data-p]").forEach(
    (button) =>
      (button.onclick = () => {
        const action = button.dataset.p;
        close();
        if (action === "sell") {
          return setTimeout(() => sellCarCard(car), 50);
        }
        if (state.age < 18) {
          return notice(L("JOBS_AND_TOO_YOUNG_2"), L("HOUSING_CARS_YOU_MUST_BE_AT_LEAST_3"));
        }
        if (!state.license) {
          return setTimeout(() => drivingLicenseCard(), 50);
        }
        const cantAfford = (needed, purpose) =>
          notice(
            L("JOBS_AND_NOT_ENOUGH"),
            `${FL_I18N.L("HOUSING_CARS_YOU_DON_T_HAVE_ENOUGH_2", { PURPOSE: purpose })}<br><br>${FL_I18N.L("JOBS_AND_YOU_ARE_SHORT", { USD: usd(needed - state.money) })}<table class="nt"><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_COST")}</b> ${usd(needed)}</td></tr><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(state.money)}</td></tr></table>`,
          );
        if (action === "cash") {
          if (state.money < car.price) {
            return cantAfford(car.price, L("HOUSING_CARS_TO_BUY_THE", { CAR_AGE_WORD: carAgeWord(car), COLOR: car.color, CAR_NAME: carName(car) }));
          }
          state.money -= car.price;
        } else {
          const down = Math.round(car.price * 0.1);
          if (state.money < down) {
            return cantAfford(down, L("HOUSING_CARS_FOR_THE_10_DOWN_PAYMENT", { CAR_NAME: carName(car) }));
          }
          if (!chance(state.job ? 0.85 : 0.3)) {
            return notice(
              L("HOUSING_CARS_LOAN_DENIED"),
              L("HOUSING_CARS_THE_BANK_REJECTED_YOUR_CAR", { VALUE: state.job ? "" : FL_I18N.L("HOUSING_CARS_BECAUSE_YOU_HAVE_NO_INCOME") }),
            );
          }
          state.money -= down;
          car.loanYears = 5;
          car.loanPay = Math.round(((car.price - down) * 1.07) / 60);
        }
        const dealer = [...state.carDealers, ...(state.luxDealer ? [state.luxDealer] : [])].find((lot) =>
          lot.stock.includes(car),
        );
        if (dealer) {
          dealer.stock.splice(dealer.stock.indexOf(car), 1);
        }
        state.cars.push(car);
        say(
          L("HOUSING_CARS_I_BOUGHT_A_FOR", { CAR_DESC: carDesc(car), USD: usd(car.price), VALUE: action === "cash" ? "" : FL_I18N.L("HOUSING_CARS_WITH_A_CAR_LOAN") }),
        );
        renderStats();
        evWrap.classList.remove("open");
        screen.classList.remove("open");
        notice(L("HOUSING_CARS_WINDOWS_DOWN_CRUISIN"), L("HOUSING_CARS_YOU_ARE_NOW_THE_OWNER", { CAR_DESC: carDesc(car) }));
      }),
  );
  evWrap.classList.add("open");
}

// =================================================================================================
// 10. DRIVING LICENSE AND ROAD SIGNS
// =================================================================================================
const ROAD_SIGNS = [
  [1, L("HOUSING_CARS_NO_U_TURN"), L("HOUSING_CARS_U_TURNS_ONLY"), L("HOUSING_CARS_MAGNET_AHEAD")],
  [2, L("HOUSING_CARS_CIRCULAR_INTERSECTION"), L("HOUSING_CARS_RECYCLING_CENTER"), "Merry-Go-Round"],
  [3, L("HOUSING_CARS_FARM_MACHINERY_CROSSING"), L("HOUSING_CARS_TRACTORS_ONLY"), L("HOUSING_CARS_WILD_FARMERS")],
  [4, L("HOUSING_CARS_DEER_CROSSING"), L("HOUSING_CARS_REINDEER_GAMES"), L("HOUSING_CARS_HUNTING_SEASON")],
  [5, L("HOUSING_CARS_ROAD_NARROWS"), L("HOUSING_CARS_HOURGLASS_ROAD"), L("HOUSING_CARS_BRIDGE_OUT")],
  [6, L("HOUSING_CARS_SLIPPERY_WHEN_WET"), L("HOUSING_CARS_DRIFT_ZONE"), L("HOUSING_CARS_CAR_WASH_AHEAD")],
  [7, L("HOUSING_CARS_NO_PEDESTRIANS"), L("HOUSING_CARS_NO_WALKING_ALLOWED_EVER"), L("HOUSING_CARS_ZOMBIE_ZONE")],
  [8, L("HOUSING_CARS_4_WAY_STOP"), L("HOUSING_CARS_GO_4_WAYS"), L("HOUSING_CARS_SQUARE_DANCE")],
  [9, L("HOUSING_CARS_RIGHT_LANE_ENDS"), L("HOUSING_CARS_LANES_GET_WIGGLY"), L("HOUSING_CARS_PICK_A_LANE")],
  [10, L("HOUSING_CARS_SIGNAL_AHEAD"), L("HOUSING_CARS_CHRISTMAS_LIGHTS"), L("HOUSING_CARS_RAVE_AHEAD")],
  [11, L("HOUSING_CARS_T_INTERSECTION"), L("HOUSING_CARS_EITHER_WAY_WORKS"), L("HOUSING_CARS_WIDE_LOAD")],
  [12, L("HOUSING_CARS_SIDE_ROAD"), L("HOUSING_CARS_DEAD_END"), L("HOUSING_CARS_HALF_PLUS_SIGN")],
  [13, L("HOUSING_CARS_TWO_WAY_TRAFFIC"), L("HOUSING_CARS_ELEVATOR_AHEAD"), L("HOUSING_CARS_UP_AND_DOWN_HILLS")],
  [14, L("HOUSING_CARS_YIELD_AHEAD"), L("HOUSING_CARS_PIZZA_SLICE_ZONE"), L("HOUSING_CARS_GO_FASTER")],
  [15, L("HOUSING_CARS_DIVIDED_HIGHWAY"), L("HOUSING_CARS_LAVA_LAMP_LANE"), L("HOUSING_CARS_ROAD_FORK_AHEAD")],
  [16, L("HOUSING_CARS_HILL_AHEAD"), L("HOUSING_CARS_TRUCKS_FALLING"), L("HOUSING_CARS_SKI_SLOPE")],
  [17, L("HOUSING_CARS_SNOWMOBILE_CROSSING"), L("HOUSING_CARS_JET_SKI_CROSSING"), L("HOUSING_CARS_SANTA_CROSSING")],
  [18, L("HOUSING_CARS_SHARP_TURN"), L("HOUSING_CARS_GO_BACK"), L("HOUSING_CARS_PAC_MAN_AHEAD")],
  [19, "Y-Intersection", L("HOUSING_CARS_WHY_INTERSECTION"), L("HOUSING_CARS_SLINGSHOT_RANGE")],
  [20, L("HOUSING_CARS_CATTLE_CROSSING"), L("HOUSING_CARS_BURGER_AHEAD"), L("HOUSING_CARS_COW_TIPPING_ZONE")],
  [21, L("HOUSING_CARS_TRUCK_CROSSING"), L("PARENT_EVENTS_MOVING_DAY"), L("HOUSING_CARS_ICE_CREAM_TRUCK")],
  [22, L("HOUSING_CARS_ADDED_LANE"), L("HOUSING_CARS_DRAG_RACE_LANE"), L("HOUSING_CARS_TWIN_ROADS")],
  [23, L("HOUSING_CARS_NO_PARKING"), L("HOUSING_CARS_NO_PIRATES"), L("HOUSING_CARS_PARKING_LOT_FULL")],
  [24, L("HOUSING_CARS_ROUTE_MARKER"), L("HOUSING_CARS_SPEED_LIMIT_95"), L("HOUSING_CARS_EXIT_95")],
  [25, L("HOUSING_CARS_PLAYGROUND_AHEAD"), L("HOUSING_CARS_SEESAW_FACTORY"), L("HOUSING_CARS_KIDS_ONLY_ROAD")],
  [26, L("HOUSING_CARS_FLAGGER_AHEAD"), L("HOUSING_CARS_SURRENDER_ZONE"), L("HOUSING_CARS_HITCHHIKERS_AHEAD")],
  [27, L("HOUSING_CARS_FIRE_STATION"), L("HOUSING_CARS_FIRE_TRUCK_PARADE"), L("HOUSING_CARS_LADDER_STORE")],
  [28, L("HOUSING_CARS_CROSS_ROAD"), L("HOUSING_CARS_HOSPITAL_AHEAD"), L("HOUSING_CARS_ANGRY_ROAD")],
  [29, L("HOUSING_CARS_HANDICAPPED_CROSSING"), L("HOUSING_CARS_WHEELCHAIR_RACING"), L("HOUSING_CARS_OFFICE_CHAIR_LANE")],
  [30, FL_I18N.L("HOUSING_CARS_STOP"), L("HOUSING_CARS_SLOW_DOWN_A_BIT"), L("HOUSING_CARS_STOP_SIGN_STORE")],
];
const honk = () => crimeSnd(FL_I18N.L("SPEND_EVENTS_CAR"));
document.getElementById("ageBtn").addEventListener(
  "click",
  () => {
    if (isOldEra() && (state.cars || []).length) {
      state.cars = [];
    }
  },
  true,
);
// Minimum age to take the driving test, by country code.
const DRIVE_AGE = {
  us: 16,
  ca: 16,
  nz: 16,
  pr: 16,
  gb: 17,
  ie: 17,
  au: 17,
  sv: 15,
};
const driveAge = () => Math.min(DRIVE_AGE[state.country] || 16, 16);
function drivingLicenseCard(onPass) {
  if (isOldEra()) {
    return oldEraNo(L("HOUSING_CARS_DRIVING_LICENSE"));
  }
  if (state.license) {
    return notice(L("HOUSING_CARS_DRIVING_LICENSE_2"), L("HOUSING_CARS_YOU_ALREADY_HAVE_YOUR_DRIVING"), null, true);
  }
  if (state.age < driveAge()) {
    return notice(
      L("HOUSING_CARS_DRIVING_LICENSE_2"),
      L("HOUSING_CARS_YOU_MUST_BE_AT_LEAST_4", { DRIVE_AGE: driveAge() }),
      null,
      true,
    );
  }
  if (state.prison) {
    return notice(L("HOUSING_CARS_DRIVING_LICENSE_2"), L("HOUSING_CARS_YOU_CAN_T_TAKE_THE"), null, true);
  }
  const retake = state.drivingTries ? rint(4, 9) * 10 : 0;
  honk();
  jCard({
    tag: FL_I18N.L("HOUSING_CARS_LICENSE"),
    iconSrc: "cars/ui-license-car.png",
    title: L("HOUSING_CARS_DRIVING_LICENSE_2"),
    close: true,
    lead: L("HOUSING_CARS_TAKE_THE_DRIVING_TEST_TODAY") + (retake ? `<br><br>${FL_I18N.L("HOUSING_CARS_RETAKING_THE_TEST_COSTS", { USD: usd(retake) })}` : ""),
    choices: [
      [
        L("HOUSING_CARS_TAKE_THE_TEST"),
        () => {
          if (state.money < retake) {
            return notice(
              L("HOUSING_CARS_FLAT_BROKE"),
              L("HOUSING_CARS_YOU_CAN_T_AFFORD_TO"),
              null,
              true,
              brokeRows(retake),
            );
          }
          if (retake) {
            state.money -= retake;
            renderStats();
          }
          state.drivingTries = (state.drivingTries || 0) + 1;
          const [signNum, correct, ...wrong] = pickR(ROAD_SIGNS);
          const choices = [correct, ...wrong].sort(() => Math.random() - 0.5);
          screen.classList.remove("open");
          jCard({
            tag: FL_I18N.L("HOUSING_CARS_LICENSE"),
            iconSrc: "cars/ui-license-car.png",
            title: L("HOUSING_CARS_DRIVING_TEST"),
            lead: `${FL_I18N.L("HOUSING_CARS_WHAT_DOES_THIS_ROAD_SIGN")}<div class="sign-q"><img src="cars/signs/${signNum}.png" alt=""></div>`,
            choices: choices.map((answer) => [
              answer,
              () => {
                if (answer === correct) {
                  state.license = true;
                  honk();
                  say(L("HOUSING_CARS_I_PASSED_MY_DRIVING_TEST"));
                  return notice(
                    L("HOUSING_CARS_DONE_DONE"),
                    L("HOUSING_CARS_YOU_PASSED_YOUR_DRIVING_TEST"),
                    () => {
                      if (onPass) {
                        onPass();
                      } else {
                        setTimeout(parentCarGift, 120);
                      }
                    },
                    true,
                  );
                }
                state.stats.Happiness = clamp(state.stats.Happiness - hit("drivingTestFail"));
                renderStats();
                say(L("HOUSING_CARS_I_FAILED_MY_DRIVING_TEST"));
                notice(FL_I18N.L("HOUSING_CARS_FAILED"), L("HOUSING_CARS_YOU_FAILED_YOUR_DRIVING_TEST", { CORRECT: correct }), null, true);
              },
            ]),
          });
        },
      ],
    ],
  });
}

// =================================================================================================
// 11. GIFT CARS FROM PARENTS
// =================================================================================================
const parentMoney = (parent) => profileOf(parent, parent.ageAtBirth + state.age).money;
function giftCar(maxPrice, minShare = 0.2) {
  const pool = carPool().filter((car) => !/Hearse|Limo|F-[345]50|Bus|Van\b|Ambulance|Tow/i.test(car[1]));
  const candidates = Array.from(
    {
      length: 240,
    },
    () => makeCar(pickR(pool)),
  );
  const affordable = candidates.filter((car) => car.price <= maxPrice && car.price >= maxPrice * minShare);
  if (affordable.length) {
    return pickR(affordable);
  } else {
    return candidates.sort((x, y) => x.price - y.price)[0];
  }
}
function parentCarGift() {
  if (state.dead || state.prison || state.age > 19 || state.carGiftAsked || (state.cars || []).length) {
    return;
  }
  const willing = aliveParents().filter((parent) => parent.rel >= 30);
  if (!willing.length) {
    return;
  }
  state.carGiftAsked = true;
  const giver = pickR(willing);
  const wealth = willing.reduce((sum, parent) => sum + parentMoney(parent), 0);
  if (wealth < 1500 && chance(0.6)) {
    return;
  }
  const budget = Math.max(2500, Math.min(220000, wealth * 0.18 + rint(1000, 4000)));
  const offer = giftCar(budget);
  const parentWord = giver.role === "Mother" ? "mother" : "father";
  const pronoun = giver.gender === "f" ? "she" : "he";
  const pronounCap = pronoun[0].toUpperCase() + pronoun.slice(1);
  const fullName = `${giver.first} ${SURNAME}`;
  const shiftRel = (delta) => {
    giver.rel = clamp(giver.rel + delta);
  };
  honk();
  const receiveCar = (car) => {
    car.gift = true;
    car.loanYears = 0;
    (state.cars ||= []).push(car);
    renderStats();
    say(L("HOUSING_CARS_MY_BOUGHT_ME_A", { PARENT_WORD: parentWord, CAR_DESC: carDesc(car) }));
    notice(L("HOUSING_CARS_NEW_WHIP"), L("HOUSING_CARS_YOUR_BOUGHT_YOU_THE", { PARENT_WORD: parentWord, CAR_DESC: carDesc(car) }));
  };
  jCard({
    tag: giver.role,
    person: {
      name: fullName,
      look: giver.look,
      g: giver.gender,
      age: giver.ageAtBirth + state.age,
      mood: "happy",
    },
    iconSrc: carImg(offer),
    title: carName(offer),
    surprise: true,
    lead: `${FL_I18N.L("HOUSING_CARS_NOW_THAT_YOU_VE_PASSED", { PARENT_WORD: parentWord, CAR_DESC: carDesc(offer) })}<br><br>${FL_I18N.L("MY_JOB_HOW_WILL_YOU_REACT")}`,
    choices: [
      [
        L("HOUSING_CARS_ACCEPT_IT_GRATEFULLY"),
        () => {
          shiftRel(rint(4, 8));
          receiveCar(offer);
        },
      ],
      [
        L("MILEV_RAIDERS_TURN_IT_DOWN"),
        () => {
          shiftRel(-rint(2, 6));
          say(L("HOUSING_CARS_I_TURNED_DOWN_THE_MY", { CAR_NAME: carName(offer), PARENT_WORD: parentWord }));
          notice(
            L("KID_EVENTS_NO_THANKS"),
            L("HOUSING_CARS_YOU_TOLD_YOUR_YOU_DIDN", { PARENT_WORD: parentWord, CAR_NAME: carName(offer), PRONOUN_CAP: pronounCap }),
          );
        },
      ],
      [
        L("HOUSING_CARS_ASK_FOR_A_MORE_EXPENSIVE"),
        () => {
          const odds = Math.min(0.75, 0.1 + (giver.rel - 50) / 200 + Math.min(0.4, wealth / 600000));
          if (chance(odds)) {
            const pricier = giftCar((budget * rint(18, 30)) / 10, 0.55);
            shiftRel(-rint(0, 3));
            if (pricier.price > offer.price) {
              say(L("HOUSING_CARS_I_TALKED_MY_INTO_A", { PARENT_WORD: parentWord }));
              return receiveCar(pricier);
            }
          }
          shiftRel(-rint(8, 15));
          if (chance(0.5)) {
            say(
              L("HOUSING_CARS_MY_WAS_OFFENDED_WHEN_I", { PARENT_WORD: parentWord }),
            );
            return notice(
              L("HOUSING_CARS_SPOILED_BRAT"),
              L("HOUSING_CARS_YOUR_WAS_OFFENDED_THAT_YOU", { PARENT_WORD: parentWord, PRONOUN_CAP: pronounCap }),
            );
          }
          say(L("HOUSING_CARS_MY_REFUSED_TO_BUY_ME", { PARENT_WORD: parentWord }));
          notice(
            FL_I18N.L("HOUSING_CARS_UNGRATEFUL"),
            L("HOUSING_CARS_YOUR_REFUSED_TO_SPEND_MORE", { PARENT_WORD: parentWord, PRONOUN_CAP: pronounCap, CAR_NAME: carName(offer), PRONOUN: pronoun }),
            () => receiveCar(offer),
          );
        },
      ],
    ],
  });
  const headImg = ev.querySelector(".jcw h4 img");
  if (headImg) {
    headImg.style.cssText = "width:38px;height:auto";
  }
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (
    !state.dead &&
    !state.prison &&
    !state.license &&
    !state.drivePrompted &&
    !(state.age < driveAge()) &&
    !(state.age > driveAge() + 1)
  ) {
    setTimeout(() => {
      if (!overlayOpen() && !state.drivePrompted && !state.license && !state.dead) {
        state.drivePrompted = true;
        drivingLicenseCard();
      }
    }, 343);
  }
});

// =================================================================================================
// 12. SELLING AND OWNING CARS
// =================================================================================================
const CAR_BUYERS = [
  L("HOUSING_CARS_A_FAMOUS_AUTHOR"),
  L("HOUSING_CARS_A_RETIRED_DENTIST"),
  L("HOUSING_CARS_A_COLLEGE_STUDENT"),
  L("HOUSING_CARS_A_USED_CAR_DEALER"),
  L("HOUSING_CARS_A_SOCCER_MOM"),
  L("HOUSING_CARS_A_PIZZA_DELIVERY_GUY"),
  L("HOUSING_CARS_A_NERVOUS_TEENAGER"),
  L("HOUSING_CARS_A_WEALTHY_COLLECTOR"),
  L("HOUSING_CARS_A_LOCAL_PASTOR"),
  L("HOUSING_CARS_A_CONSTRUCTION_WORKER"),
  L("HOUSING_CARS_A_TIKTOK_INFLUENCER"),
  L("HOUSING_CARS_A_GRUMPY_GRANDPA"),
  L("HOUSING_CARS_AN_UBER_DRIVER"),
  L("HOUSING_CARS_A_REAL_ESTATE_AGENT"),
];
const carValue = (car) => Math.round(car.base * 0.86 ** car.age * (0.5 + car.cond / 200));
function removeCar(car) {
  const index = state.cars.indexOf(car);
  if (index >= 0) {
    state.cars.splice(index, 1);
  }
}
function sellCarCard(car) {
  const value = carValue(car);
  const prices = [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4].map((mult) => Math.round((value * mult) / 10) * 10);
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SPEND_EVENTS_CAR")}</div>
      <h4><img src="${carImg(car)}" alt="" style="width:34px;height:auto"><span>${carName(car)}</span></h4>
      <div class="lead">${FL_I18N.L("HOUSING_CARS_TRY_TO_SELL_YOUR_TODAY", { COLOR: car.color, CAR_NAME: carName(car) })}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("WAR_AND_AGE")}</b> ${car.age === 0 ? L("HOUSING_CARS_BRAND_NEW_2") : FL_I18N.L("HOUSING_CARS_YEAR", { AGE: car.age, VALUE: car.age > 1 ? "s" : "" })}</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_ESTIMATED_VALUE_2")}</b> ${usd(value)}</td></tr></tbody></table>
      <div class="ev-bars"><b>${FL_I18N.L("HOUSING_CARS_CONDITION")}</b><i><u style="width:${Math.max(3, car.cond)}%;background:${barCol(car.cond)}"></u></i></div>
      <label class="hr-lab">${FL_I18N.L("WAR_AND_PICK_YOUR_LIST_PRICE")}</label>
      <div class="hr-sel"><select id="carList">${prices.map((price) => `<option value="${price}"${price === prices[3] ? " selected" : ""}>${usd(price)}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" data-s="ad">${FL_I18N.L("HOUSING_CARS_POST_AN_AD_ONLINE")}</button><button class="jm-apply ev-btn" data-s="black">${FL_I18N.L("WAR_AND_SELL_IT_ON_THE_BLACK")}</button></div>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  ev.querySelectorAll("[data-s]").forEach(
    (button) =>
      (button.onclick = () => {
        const askPrice = +document.getElementById("carList").value;
        close();
        screen.classList.remove("open");
        if (button.dataset.s === "black") {
          const blackPrice = Math.round((value * (0.35 + Math.random() * 0.25)) / 10) * 10;
          removeCar(car);
          state.money += blackPrice;
          renderStats();
          chaChing();
          say(L("HOUSING_CARS_I_SOLD_MY_ON_THE", { COLOR: car.color, CAR_NAME: carName(car), USD: usd(blackPrice) }));
          return notice(
            L("WAR_AND_DONE_DEAL"),
            L("HOUSING_CARS_YOU_SOLD_YOUR_ON_THE", { COLOR: car.color, CAR_NAME: carName(car), USD: usd(blackPrice) }),
          );
        }
        const ratio = askPrice / value;
        const buyer = pickR(CAR_BUYERS);
        const possessive = chance(0.5) ? "his" : "her";
        say(L("HOUSING_CARS_I_POSTED_AN_AD_TO", { COLOR: car.color, CAR_NAME: carName(car), USD: usd(askPrice) }));
        if (!chance(Math.max(0.08, Math.min(0.95, 1.45 - ratio)))) {
          return notice(
            L("HOUSING_CARS_NO_BITES"),
            L("HOUSING_CARS_NOBODY_RESPONDED_TO_YOUR_AD", { CAR_NAME: carName(car), VALUE: ratio > 1.15 ? L("WAR_AND_MIGHT_BE_TOO_MUCH", { USD: usd(askPrice) }) : "" }),
          );
        }
        if (chance(0.3 / Math.max(0.6, ratio))) {
          removeCar(car);
          state.money += askPrice;
          renderStats();
          chaChing();
          say(L("HOUSING_CARS_I_SOLD_MY_TO_FOR", { COLOR: car.color, CAR_NAME: carName(car), BUYER: buyer, USD: usd(askPrice) }));
          return notice(
            L("WAR_AND_DONE_DEAL"),
            L("HOUSING_CARS_YOU_SOLD_YOUR_TO_FOR", { COLOR: car.color, CAR_NAME: carName(car), BUYER: buyer, USD: usd(askPrice) }),
          );
        }
        const offerPrice = Math.round((askPrice * (0.72 + Math.random() * 0.2)) / 100) * 100;
        jCard({
          tag: FL_I18N.L("SPEND_EVENTS_CAR"),
          iconSrc: carImg(car),
          title: FL_I18N.L("WAR_AND_OFFER"),
          surprise: true,
          lead: `${FL_I18N.L("HOUSING_CARS_HAS_OFFERED_YOU_FOR_YOUR", { VALUE: buyer[0].toUpperCase() + buyer.slice(1), USD: usd(offerPrice), CAR_NAME: carName(car) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          rows: [
            [FL_I18N.L("WAR_AND_OFFER"), usd(offerPrice)],
            [L("WAR_AND_LIST_PRICE"), usd(askPrice)],
          ],
          choices: [
            [
              L("HOUSING_CARS_TAKE_OFFER", { POSSESSIVE: possessive }),
              () => {
                removeCar(car);
                state.money += offerPrice;
                renderStats();
                chaChing();
                say(L("HOUSING_CARS_I_SOLD_MY_TO_FOR", { COLOR: car.color, CAR_NAME: carName(car), BUYER: buyer, USD: usd(offerPrice) }));
                notice(
                  L("WAR_AND_DONE_DEAL"),
                  L("HOUSING_CARS_YOU_SOLD_YOUR_TO_FOR", { COLOR: car.color, CAR_NAME: carName(car), BUYER: buyer, USD: usd(offerPrice) }),
                );
              },
            ],
            [
              L("WAR_AND_INSIST_ON", { USD: usd(askPrice) }),
              () => {
                if (chance(Math.max(0.15, 0.65 - (ratio - 1) * 1.2))) {
                  removeCar(car);
                  state.money += askPrice;
                  renderStats();
                  chaChing();
                  say(L("HOUSING_CARS_I_INSISTED_ON_FOR_MY", { USD: usd(askPrice), CAR_NAME: carName(car), BUYER: buyer }));
                  return notice(
                    L("WAR_AND_DONE_DEAL"),
                    L("HOUSING_CARS_AGREED_TO_PAY_YOUR_ASKING", { VALUE: buyer[0].toUpperCase() + buyer.slice(1), COLOR: car.color, CAR_NAME: carName(car), USD: usd(askPrice) }),
                  );
                }
                say(L("HOUSING_CARS_I_INSISTED_ON_FOR_MY_2", { USD: usd(askPrice), CAR_NAME: carName(car), BUYER: buyer }));
                notice(
                  L("KID_SOCIAL_NO_DEAL"),
                  L("HOUSING_CARS_YOU_INSISTED_ON_BUT_WALKED", { USD: usd(askPrice), BUYER: buyer }),
                );
              },
            ],
            [
              L("WAR_AND_NEVER_MIND_KEEP_IT"),
              () => {
                say(L("HOUSING_CARS_I_DECIDED_TO_KEEP_MY", { CAR_NAME: carName(car) }));
              },
            ],
          ],
        });
      }),
  );
  evWrap.classList.add("open");
}
function openCar(car) {
  sTitle.textContent = CAR_TYPE_NAME[car.type].toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  const activityRow = (img, title, sub, action, arrow = DOTS, locked) =>
    `<div class="row${locked ? FL_I18N.L("MY_JOB_DIS_LOCKED") : ""}" data-ca="${action}"><img src="${img}"><div class="t"><b>${title}</b><span>${sub}</span></div>${locked ? "" : arrow}</div>`;
  sList.innerHTML = `<div class="row" data-ca="view"><img src="${carImg(car)}"><div class="t"><b>${carName(car)}</b><span>${FL_I18N.L("HOUSING_CARS_VIEW_YOUR", { L: car.age === 0 ? L("HOUSING_CARS_BRAND_NEW") : L("HOUSING_CARS_YEAR_OLD", { AGE: car.age }), TO_LOWER_CASE: CAR_TYPE_NAME[car.type].toLowerCase() })}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>${activityRow("cars/ui-sign-litter.png", FL_I18N.L("RELATIONSHIPS_AND_ABANDON"), L("HOUSING_CARS_LEAVE_IT_SOMEWHERE"), "abandon")}${activityRow("cars/ui-drive-car.png", FL_I18N.L("HOUSING_CARS_DRIVE"), L("HOUSING_CARS_TAKE_IT_OUT_FOR_A"), "drive")}${activityRow("cars/ui-tire.png", FL_I18N.L("HOUSING_CARS_GARAGE"), L("HOUSING_CARS_STORE_IT_IN_YOUR_RACE"), "garage", '<img class="seal" src="cars/ui-tableRacingSeal.png" alt="">')}${activityRow("cars/ui-gift.png", FL_I18N.L("WAR_AND_GIFT"), L("HOUSING_CARS_GIVE_IT_TO_SOMEONE"), "gift")}${activityRow("cars/ui-mechanic.png", FL_I18N.L("HOUSING_CARS_MAINTENANCE"), L("HOUSING_CARS_SCHEDULE_MAINTENANCE"), "fix")}${activityRow("cars/ui-money-bag.png", L("HOUSING_CARS_PAY_OFF"), L("HOUSING_CARS_PAY_OFF_YOUR_LOAN"), "payoff", DOTS, !car.loanYears)}${activityRow("cars/ui-tools.png", FL_I18N.L("HOUSING_CARS_REPAIR"), L("HOUSING_CARS_REPAIR_IT"), "repair")}${activityRow("cars/ui-hand-waving.png", FL_I18N.L("HOUSING_CARS_SELL"), L("MILEV_RAIDERS_SELL_IT"), "sell")}${activityRow("cars/ui-magnet.png", FL_I18N.L("HOUSING_CARS_SCRAP"), L("HOUSING_CARS_SCRAP_IT"), "scrap")}`;
  sList.scrollTop = 0;
  const finish = (title, message, saying) => {
    if (saying) {
      say(saying);
    }
    screen.classList.remove("open");
    renderStats();
    notice(title, message);
  };
  sList.querySelectorAll("[data-ca]").forEach(
    (button) =>
      (button.onclick = () => {
        const action = button.dataset.ca;
        if (!button.classList.contains("dis")) {
          if (action === "view") {
            return carCard(car, true);
          }
          if (action === "sell") {
            return sellCarCard(car);
          }
          if (action === "abandon") {
            removeCar(car);
            return finish(
              FL_I18N.L("HOUSING_CARS_ABANDONED"),
              L("HOUSING_CARS_YOU_LEFT_YOUR_ON_THE", { CAR_DESC: carDesc(car) }),
              L("HOUSING_CARS_I_ABANDONED_MY", { COLOR: car.color, CAR_NAME: carName(car) }),
            );
          }
          if (action === "drive") {
            if (state.license || car.stolen) {
              if (car.driven === state.age) {
                return finish(FL_I18N.L("HOUSING_CARS_DRIVE"), L("HOUSING_CARS_YOU_ALREADY_TOOK_YOUR_FOR", { CAR_NAME: carName(car) }));
              } else {
                car.driven = state.age;
                car.cond = Math.max(0, car.cond - rint(0, 2));
                state.stats.Happiness = clamp(state.stats.Happiness + rint(3, 7));
                honk();
                return finish(
                  FL_I18N.L("HOUSING_CARS_DRIVE"),
                  L("HOUSING_CARS_YOU_TOOK_YOUR_OUT_FOR", { CAR_NAME: carName(car), PICK_R: pickR([L("HOUSING_CARS_THE_OPEN_ROAD_FELT_AMAZING"), L("HOUSING_CARS_YOU_BLASTED_YOUR_FAVORITE_SONGS"), L("HOUSING_CARS_YOU_CRUISED_AROUND_TOWN_WITH")]) }),
                  L("HOUSING_CARS_I_TOOK_MY_FOR_A", { CAR_NAME: carName(car) }),
                );
              }
            } else {
              return drivingLicenseCard();
            }
          }
          if (action === "garage") {
            return comingSoon();
          }
          if (action === "gift") {
            const people = victims()
              .filter((person) => person.age >= 16)
              .slice(0, 4);
            if (people.length) {
              return jCard({
                tag: FL_I18N.L("SPEND_EVENTS_CAR"),
                iconSrc: carImg(car),
                title: FL_I18N.L("WAR_AND_GIFT"),
                close: true,
                lead: L("HOUSING_CARS_WHO_WILL_YOU_GIVE_YOUR", { CAR_NAME: carName(car) }),
                choices: people.map((person) => [
                  `${person.name.split(" ")[0]} (${person.title})`,
                  () => {
                    removeCar(car);
                    finish(
                      FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"),
                      L("HOUSING_CARS_YOU_GAVE_YOUR_TO_LOVED", { CAR_DESC: carDesc(car), REL: person.rel, SPLIT: person.name.split(" ")[0], VALUE: person.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He" }),
                      L("HOUSING_CARS_I_GAVE_MY_TO", { COLOR: car.color, CAR_NAME: carName(car), REPLACE: person.rel.replace("your ", "my "), SPLIT: person.name.split(" ")[0] }),
                    );
                  },
                ]),
              });
            } else {
              return notice(FL_I18N.L("WAR_AND_GIFT"), L("HOUSING_CARS_THERE_IS_NOBODY_TO_GIVE"), null, true);
            }
          }
          if (action === "fix") {
            const fee = Math.max(150, Math.round(car.base * 0.02));
            if (car.cond >= 100) {
              return notice(
                FL_I18N.L("HOUSING_CARS_MAINTENANCE"),
                L("HOUSING_CARS_YOUR_IS_ALREADY_IN_PERFECT", { CAR_NAME: carName(car) }),
                null,
                true,
              );
            } else if (state.money < fee) {
              return notice(
                L("JOBS_AND_NOT_ENOUGH"),
                L("HOUSING_CARS_YOU_NEED_TO_GET_YOUR", { USD: usd(fee), CAR_NAME: carName(car) }),
                null,
                true,
                brokeRows(fee),
              );
            } else {
              state.money -= fee;
              car.cond = Math.min(100, car.cond + rint(10, 20));
              return finish(
                FL_I18N.L("HOUSING_CARS_MAINTENANCE"),
                L("HOUSING_CARS_THE_MECHANIC_SERVICED_YOUR_FOR", { CAR_NAME: carName(car), USD: usd(fee) }),
                L("HOUSING_CARS_I_PAID_TO_GET_MY", { USD: usd(fee), CAR_NAME: carName(car) }),
              );
            }
          }
          if (action === "repair") {
            const fee = Math.max(400, Math.round((car.base * (100 - car.cond)) / 1000));
            if (car.cond >= 100) {
              return notice(FL_I18N.L("HOUSING_CARS_REPAIR"), L("HOUSING_CARS_YOUR_DOESN_T_NEED_ANY", { CAR_NAME: carName(car) }), null, true);
            } else if (state.money < fee) {
              return notice(
                L("JOBS_AND_NOT_ENOUGH"),
                L("HOUSING_CARS_YOU_NEED_TO_REPAIR_YOUR", { USD: usd(fee), CAR_NAME: carName(car) }),
                null,
                true,
                brokeRows(fee),
              );
            } else {
              state.money -= fee;
              car.cond = 100;
              return finish(
                L("HOUSING_CARS_GOOD_AS_NEW"),
                L("HOUSING_CARS_THE_BODY_SHOP_FULLY_REPAIRED", { CAR_NAME: carName(car), USD: usd(fee) }),
                L("HOUSING_CARS_I_PAID_TO_REPAIR_MY", { USD: usd(fee), CAR_NAME: carName(car) }),
              );
            }
          }
          if (action === "payoff") {
            const total = car.loanPay * 12 * car.loanYears;
            if (state.money < total) {
              return notice(
                L("JOBS_AND_NOT_ENOUGH"),
                L("HOUSING_CARS_YOU_DON_T_HAVE_ENOUGH"),
                null,
                true,
                brokeRows(total),
              );
            } else {
              state.money -= total;
              car.loanYears = 0;
              return finish(
                L("HOUSING_CARS_PAID_OFF"),
                L("HOUSING_CARS_YOU_PAID_OFF_THE_LEFT", { USD: usd(total), CAR_NAME: carName(car) }),
                L("HOUSING_CARS_I_PAID_OFF_MY_LOAN", { CAR_NAME: carName(car) }),
              );
            }
          }
          if (action === "scrap") {
            return iosConfirm(L("HOUSING_CARS_SCRAP_IT"), L("HOUSING_CARS_SCRAP_YOUR_FOR_PARTS", { CAR_NAME: carName(car) }), () => {
              const payout = Math.max(100, Math.round((carValue(car) * 0.08) / 10) * 10);
              removeCar(car);
              state.money += payout;
              finish(
                FL_I18N.L("HOUSING_CARS_SCRAPPED"),
                L("HOUSING_CARS_THE_SCRAPYARD_PAID_YOU_FOR", { USD: usd(payout), CAR_DESC: carDesc(car) }),
                L("HOUSING_CARS_I_SCRAPPED_MY_FOR", { COLOR: car.color, CAR_NAME: carName(car), USD: usd(payout) }),
              );
            });
          } else {
            return undefined;
          }
        }
      }),
  );
}

// =================================================================================================
// 13. PROPERTY CARDS AND BUYING
// =================================================================================================
function openBroker(brokerIndex) {
  if (isOldEra() !== !!(state.listings[0] || {}).old) {
    state.listings = newListings();
  }
  const [brokerName, , matches] = brokers()[brokerIndex];
  sTitle.textContent = brokerName.toUpperCase();
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openShopping;
  const shown = state.listings.filter(matches).sort((x, y) => y.price - x.price);
  sList.innerHTML = shown
    .map(
      (listing, index) =>
        `<div class="row" data-l="${index}">${houseRowImg(listing)}<div class="t"><b>${listing.name} <em>(${listing.addr})</em></b><span class="sal">${usd(listing.price)}</span></div>${DOTS}</div>`,
    )
    .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-l]")
    .forEach(
      (button) =>
        (button.onclick = () => propertyCard(shown[+button.dataset.l], false, () => openBroker(brokerIndex))),
    );
}
function propertyCard(house, owned, back) {
  const value = Math.round(house.price * (0.8 + house.cond / 250));
  if (house.yearsLeft) {
    Math.round(((house.loan || house.price * 0.8) * house.yearsLeft) / 30);
  }
  ev.innerHTML = `
      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag">${FL_I18N.L("HOUSING_CARS_PROPERTY")}</div>
      <h4><img src="houses/${house.sprite}.png" alt=""><span>${house.title || house.name}</span></h4>
      <div class="lead">${owned ? L("HOUSING_CARS_YOUR_BR_BA", { BR: house.br, BA: house.ba, TO_LOWER_CASE: house.name.toLowerCase() }) : L("HOUSING_CARS_BUY_THIS_BR_BA_TODAY", { BR: house.br, BA: house.ba, TO_LOWER_CASE: house.name.toLowerCase() })}</div>
      <table><tbody>
        <tr><td><b>${owned ? FL_I18N.L("HOUSING_CARS_VALUE") : FL_I18N.L("HOUSING_CARS_PRICE")}:</b> ${usd(owned ? value : house.price)}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_ADDRESS")}</b> ${house.addr}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_SIZE")}</b> ${house.br}br/${house.ba}ba</td></tr>
        <tr><td><b>${FL_I18N.L("WAR_AND_AGE")}</b> ${FL_I18N.L("HOUSING_CARS_YEARS", { BUILT: house.built })}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_MONTHLY_EXPENSE_2")}</b> ${usd(house.expense)}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_MONTHLY_MORTGAGE")}</b> ${owned ? (house.yearsLeft ? L("HOUSING_CARS_YRS_LEFT", { USD: usd(house.mortgage), YEARS_LEFT: house.yearsLeft }) : L("HOUSING_CARS_PAID_OFF")) : usd(house.mortgage)}</td></tr>
      </tbody></table>
      <div class="ev-bars"><b>${FL_I18N.L("HOUSING_CARS_CONDITION")}</b><i><u class="${house.cond < 50 ? "o" : ""}" style="width:${house.cond}%"></u></i></div>
      ${owned ? `<button class="jm-apply ev-btn" data-p="sell">${house.forSale ? L("HOUSING_CARS_LISTED_FOR", { USD: usd(house.forSale.price) }) : L("MILEV_RAIDERS_SELL_IT")}</button>` : `<button class="jm-apply ev-btn" data-p="mortgage">${FL_I18N.L("HOUSING_CARS_APPLY_FOR_A_MORTGAGE")}</button><button class="jm-apply ev-btn" data-p="cash">${FL_I18N.L("BIKES_BUY_IT_WITH_CASH")}</button>`}`;
  const close = () => evWrap.classList.remove("open");
  document.getElementById("propX").onclick = close;
  ev.querySelectorAll("[data-p]").forEach(
    (button) =>
      (button.onclick = () => {
        const action = button.dataset.p;
        close();
        if (action === "sell") {
          return setTimeout(() => sellHouseCard(house), 50);
        }
        if (state.age < 18) {
          return show(L("JOBS_AND_TOO_YOUNG"), L("HOUSING_CARS_YOU_MUST_BE_AT_LEAST_2"));
        }
        if (action === "mortgage" && isOldEra() && house.price < eraCash(300)) {
          return show(
            L("HOUSING_CARS_NO_MORTGAGE"),
            L("HOUSING_CARS_NO_BANK_WILL_LEND_MONEY"),
          );
        }
        const spouse = state.spouse;
        if (spouse && spouse.married && !spouse.dead && window.MARRIAGE && MARRIAGE.askHouse) {
          return MARRIAGE.askHouse(house, finish);
        }
        function finish(callback) {
          if (action === "cash") {
            if (state.money < house.price) {
              return show(
                L("HOUSING_CARS_INSUFFICIENT_FUNDS"),
                L("HOUSING_CARS_YOU_NEED_TO_BUY_THIS", { USD: usd(house.price), TO_LOWER_CASE: house.name.toLowerCase() }),
              );
            }
            state.money -= house.price;
            house.yearsLeft = 0;
          } else {
            const down = Math.round(house.price * 0.2);
            if (state.money < down) {
              return show(L("HOUSING_CARS_INSUFFICIENT_FUNDS"), L("HOUSING_CARS_YOU_NEED_FOR_THE_20", { USD: usd(down) }));
            }
            if (!chance(state.job ? 0.8 : 0.3)) {
              return show(
                L("HOUSING_CARS_MORTGAGE_DENIED"),
                L("HOUSING_CARS_THE_BANK_REJECTED_YOUR_MORTGAGE", { VALUE: state.job ? "" : FL_I18N.L("HOUSING_CARS_BECAUSE_YOU_HAVE_NO_INCOME") }),
              );
            }
            state.money -= down;
            house.yearsLeft = 30;
            house.loan = house.price - down;
          }
          house.paid = house.price;
          state.listings.splice(state.listings.indexOf(house), 1);
          state.props.push(house);
          log.lastElementChild.insertAdjacentHTML(
            "beforeend",
            `<p>${FL_I18N.L("HOUSING_CARS_I_BOUGHT_A_AT_FOR", { TO_LOWER_CASE: house.name.toLowerCase(), ADDR: house.addr, USD: usd(house.price), VALUE: action === "cash" ? "" : FL_I18N.L("HOUSING_CARS_WITH_A_MORTGAGE") })}</p>`,
          );
          renderStats();
          screen.classList.remove("open");
          setTimeout(
            () =>
              notice(
                FL_I18N.L("HOUSING_CARS_CONGRATULATIONS"),
                L("HOUSING_CARS_YOU_BOUGHT_A_AT", { TO_LOWER_CASE: house.name.toLowerCase(), ADDR: house.addr }),
                typeof callback == "function" ? callback : null,
                true,
              ),
            350,
          );
          if (house.price >= 10000000 && !achSeen.has("Real Estate Tycoon")) {
            setTimeout(() => showAchievement(L("HOUSING_CARS_REAL_ESTATE_TYCOON"), L("HOUSING_CARS_PURCHASE_REAL_ESTATE_WORTH_10M")), 900);
          }
          return true;
        }
        finish();
      }),
  );
  evWrap.classList.add("open");
}

// =================================================================================================
// 14. YEARLY COSTS: CARS AND LIFESTYLE
// =================================================================================================
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.cars.length) {
    return;
  }
  let total = 0;
  for (const car of state.cars) {
    car.age++;
    car.cond = Math.max(0, car.cond - rint(3, 8));
    if (!isOldEra()) {
      car.expense = carUpkeep(car.price || car.base || 1);
    }
    total += car.expense * 12;
    if (car.loanYears > 0) {
      total += car.loanPay * 12;
      car.loanYears--;
    }
  }
  state.money = Math.max(0, state.money - total);
  renderStats();
});
// [mod] lifestyle creep: the more you own, the more fixed costs you carry (staff, security, memberships)
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || isOldEra() || typeof netWorth !== "function") {
    return;
  }
  const infl = inflFx();
  const scale = Math.max(0.1, Math.pow(wageLvl(), 0.5));
  const wealth = Math.max(0, netWorth() - state.money) / infl / scale;
  const tiers = [
    [250000, 0],
    [1000000, 0.005],
    [5000000, 0.012],
    [Infinity, 0.02],
  ];
  let cost = 0;
  let lower = 0;
  for (const [upper, rate] of tiers) {
    if (wealth > lower) {
      cost += (Math.min(wealth, upper) - lower) * rate;
    }
    lower = upper;
  }
  cost = Math.round((cost * infl * scale) / 100) * 100;
  state.lifestyleCost = cost;
  if (cost > 0) {
    state.money = Math.max(0, state.money - cost);
    say(L("HOUSING_CARS_KEEPING_UP_MY_LIFESTYLE_COST", { USD: usd(cost) }));
    renderStats();
  }
});

// =================================================================================================
// 15. PROFILES OF PEOPLE
// =================================================================================================
// [job title, workplace name endings]; a job reads like "Nurse at Smith Medical Center".
const PROF_JOBS = [
  [L("JOBS_AND_STORE_MANAGER"), [L("HOUSING_CARS_BROTHERS_JEWELERS"), FL_I18N.L("RELATIONSHIPS_AND_SUPERMARKET"), L("HOUSING_CARS_DEPARTMENT_STORE"), FL_I18N.L("HOUSING_CARS_HARDWARE")]],
  [FL_I18N.L("JOBS_ACCOUNTANT"), ["& Associates", FL_I18N.L("JOBS_AND_GROUP"), FL_I18N.L("HOUSING_CARS_ACCOUNTING")]],
  [FL_I18N.L("JOBS_NURSE"), [L("HOUSING_CARS_GENERAL_HOSPITAL"), L("HOUSING_CARS_MEDICAL_CENTER"), FL_I18N.L("JOBS_CLINIC")]],
  [FL_I18N.L("JOBS_TEACHER"), [L("HOUSING_CARS_ELEMENTARY_SCHOOL"), L("JOBS_HIGH_SCHOOL"), FL_I18N.L("HOUSING_CARS_ACADEMY")]],
  [FL_I18N.L("JOBS_ELECTRICIAN"), [FL_I18N.L("HOUSING_CARS_ELECTRIC"), "& Sons"]],
  [FL_I18N.L("JOBS_PLUMBER"), [FL_I18N.L("HOUSING_CARS_PLUMBING"), "& Sons"]],
  [FL_I18N.L("HOUSING_CARS_MECHANIC"), [FL_I18N.L("HOUSING_CARS_MOTORS"), L("HOUSING_CARS_AUTO_REPAIR")]],
  [L("HOUSING_CARS_SOFTWARE_DEVELOPER"), [FL_I18N.L("HOUSING_CARS_TECHNOLOGIES"), FL_I18N.L("HOUSING_CARS_SOFTWARE"), FL_I18N.L("HOUSING_CARS_LABS")]],
  [FL_I18N.L("JOBS_CASHIER"), [FL_I18N.L("RELATIONSHIPS_AND_SUPERMARKET"), FL_I18N.L("AVATAR_AND_GROCERY"), FL_I18N.L("JOBS_PHARMACY")]],
  [FL_I18N.L("JOBS_CHEF"), [FL_I18N.L("HOUSING_CARS_BISTRO"), FL_I18N.L("HOUSING_CARS_STEAKHOUSE"), FL_I18N.L("HOUSING_CARS_TRATTORIA")]],
  [L("HOUSING_CARS_POLICE_OFFICER"), [L("JOBS_POLICE_DEPARTMENT")]],
  [FL_I18N.L("JOBS_FIREFIGHTER"), [L("JOBS_FIRE_DEPARTMENT")]],
  [FL_I18N.L("JOBS_DENTIST"), [FL_I18N.L("HOUSING_CARS_DENTAL")]],
  [FL_I18N.L("JOBS_LAWYER"), [L("JOBS_LAW_FIRM"), "& Partners"]],
  [L("JOBS_REAL_ESTATE_AGENT"), [FL_I18N.L("HOUSING_CARS_REALTY")]],
  [L("AVATAR_AND_TRUCK_DRIVER"), [FL_I18N.L("HOUSING_CARS_LOGISTICS"), FL_I18N.L("HOUSING_CARS_FREIGHT")]],
  [FL_I18N.L("HOUSING_CARS_HAIRSTYLIST"), [FL_I18N.L("JOBS_SALON")]],
  [FL_I18N.L("JOBS_BARISTA"), ["Café", L("HOUSING_CARS_COFFEE_CO")]],
  [FL_I18N.L("JOBS_PHARMACIST"), [FL_I18N.L("JOBS_PHARMACY")]],
  [FL_I18N.L("JOBS_ARCHITECT"), [FL_I18N.L("HOUSING_CARS_ARCHITECTS"), L("JOBS_DESIGN_STUDIO")]],
  [L("HOUSING_CARS_BANK_TELLER"), [FL_I18N.L("JOBS_BANK"), L("HOUSING_CARS_SAVINGS_LOAN")]],
  [L("JOBS_CONSTRUCTION_WORKER"), [FL_I18N.L("JOBS_CONSTRUCTION"), FL_I18N.L("HOUSING_CARS_BUILDERS")]],
  [L("HOUSING_CARS_MARKETING_MANAGER"), [FL_I18N.L("RELATIONSHIPS_AND_MEDIA"), FL_I18N.L("JOBS_AND_GROUP"), FL_I18N.L("HOUSING_CARS_ADVERTISING")]],
  [FL_I18N.L("JOBS_RECEPTIONIST"), [FL_I18N.L("JOBS_HOTEL"), FL_I18N.L("HOUSING_CARS_DENTAL"), L("JOBS_LAW_FIRM")]],
  [FL_I18N.L("AVATAR_AND_DOCTOR"), [L("HOUSING_CARS_GENERAL_HOSPITAL"), L("HOUSING_CARS_MEDICAL_CENTER")]],
  [FL_I18N.L("JOBS_JANITOR"), [L("HOUSING_CARS_ELEMENTARY_SCHOOL"), L("HOUSING_CARS_OFFICE_PARK"), FL_I18N.L("JOBS_MALL")]],
  [FL_I18N.L("JOBS_PILOT"), [FL_I18N.L("HOUSING_CARS_AIRLINES")]],
  [L("JOBS_GRAPHIC_DESIGNER"), [L("JOBS_DESIGN_STUDIO"), FL_I18N.L("RELATIONSHIPS_AND_MEDIA")]],
  [FL_I18N.L("JOBS_BAKER"), [FL_I18N.L("HOUSING_CARS_BAKERY"), "& Sons"]],
  [FL_I18N.L("JOBS_LIBRARIAN"), [L("HOUSING_CARS_PUBLIC_LIBRARY")]],
];
const startMoney = (age) =>
  age < 13
    ? 0
    : age < 18
      ? chance(0.6)
        ? 0
        : rint(5, 800)
      : age < 25
        ? rint(0, 8000)
        : age < 40
          ? rint(500, 60000) * (chance(0.08) ? rint(5, 20) : 1)
          : age < 65
            ? rint(5000, 250000) * (chance(0.1) ? rint(4, 15) : 1)
            : rint(20000, 500000) * (chance(0.1) ? rint(3, 10) : 1);
const eduFor = (age) =>
  age < 5
    ? FL_I18N.L("JOBS_NONE")
    : age < 11
      ? L("HOUSING_CARS_ELEMENTARY_SCHOOL")
      : age < 14
        ? L("KID_EVENTS_MIDDLE_SCHOOL")
        : age < 18
          ? L("JOBS_HIGH_SCHOOL")
          : pickR([
              L("HOUSING_CARS_SECONDARY_SCHOOL"),
              L("HOUSING_CARS_SECONDARY_SCHOOL"),
              L("HOUSING_CARS_SECONDARY_SCHOOL"),
              FL_I18N.L("JOBS_UNIVERSITY"),
              FL_I18N.L("JOBS_UNIVERSITY"),
              L("JOBS_GRADUATE_SCHOOL"),
              FL_I18N.L("JOBS_NONE"),
            ]);
const jobFor = (age) =>
  age < 5
    ? FL_I18N.L("JOBS_NONE")
    : age < 18
      ? FL_I18N.L("RELATIONSHIPS_AND_STUDENT")
      : age >= 65
        ? FL_I18N.L("FAMILY_EVENTS_RETIRED")
        : chance(0.85)
          ? (([title, places]) => `${title} at ${any(LAST)} ${pickR(places)}`)(pickR(PROF_JOBS))
          : FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED");
const oldClassOf = (person) =>
  state.parents.includes(person) || (state.family || []).includes(person)
    ? state.famClass || "poor"
    : (person.famClass ||= pickR(["poor", "poor", "poor", "middle", "middle", "rich"]));
const oldJobFor = (person, age) =>
  age < 8
    ? FL_I18N.L("JOBS_NONE")
    : age < 14
      ? oldClassOf(person) === "poor"
        ? pickR([L("JOBS_CHIMNEY_SWEEP"), L("AVATAR_AND_FARM_HAND"), L("JOBS_FACTORY_WORKER"), FL_I18N.L("JOBS_NONE")])
        : FL_I18N.L("RELATIONSHIPS_AND_STUDENT")
      : age >= 70
        ? FL_I18N.L("FAMILY_EVENTS_RETIRED")
        : pickR(
            OLD_CLASS_JOBS[oldClassOf(person)].filter((job) =>
              (!person.gender && !person.g) || (person.gender || person.g) === "f"
                ? !/Soldier|Constable|Priest|Coal Miner|Lumberjack|Dock Worker|Blacksmith/.test(job)
                : !/Washerwoman|Seamstress|Housemaid/.test(job),
            ),
          );
function profileOf(person, age) {
  if (isOldEra() && !person.prof) {
    person.prof = {
      money: age < 13 ? 0 : OLD_CLASS_MONEY[oldClassOf(person)](),
      relig: rint(40, 100),
      gen: rint(0, 100),
      edu:
        oldClassOf(person) === "rich"
          ? FL_I18N.L("JOBS_UNIVERSITY")
          : oldClassOf(person) === "middle"
            ? L("HOUSING_CARS_GRAMMAR_SCHOOL")
            : FL_I18N.L("JOBS_NONE"),
      job: oldJobFor(person, age),
      marital:
        age < 18
          ? FL_I18N.L("RELATIONSHIPS_AND_SINGLE")
          : chance(0.75)
            ? L("HOUSING_CARS_MARRIED_TO", { UNAME: uname((person.gender || person.g) === "f" ? "m" : "f"), ANY: any(LAST) })
            : FL_I18N.L("RELATIONSHIPS_AND_SINGLE"),
      old: true,
    };
  }
  if (person.prof && person.prof.old) {
    if (age < 14 || person.prof.job === "None" || person.prof.job === "Student") {
      person.prof.job = oldJobFor(person, age);
    } else if (age >= 70 && person.prof.job !== "Retired" && !person.royal && chance(0.4)) {
      person.prof.job = FL_I18N.L("FAMILY_EVENTS_RETIRED");
    }
    return person.prof;
  }
  if (!person.prof && person.job) {
    const knownJob = typeof person.job == "object" ? person.job.t : person.job;
    person.prof = {
      money: startMoney(age),
      relig: rint(0, 100),
      gen: rint(0, 100),
      edu: person.edu || eduFor(age),
      job: knownJob,
      marital: person.marital || (age < 18 ? FL_I18N.L("RELATIONSHIPS_AND_SINGLE") : state.spouse === person ? FL_I18N.L("HOUSING_CARS_MARRIED") : FL_I18N.L("RELATIONSHIPS_AND_SINGLE")),
    };
  }
  if (!person.prof) {
    const otherGender = (person.gender || person.g) === "f" ? "m" : "f";
    person.prof = {
      money: startMoney(age),
      relig: rint(0, 100),
      gen: rint(0, 100),
      edu: eduFor(age),
      job: jobFor(age),
      marital:
        age < 18
          ? FL_I18N.L("RELATIONSHIPS_AND_SINGLE")
          : chance(age >= 30 ? 0.6 : 0.3)
            ? L("HOUSING_CARS_MARRIED_TO", { UNAME: uname(otherGender), ANY: any(LAST) })
            : age >= 70 && chance(0.4)
              ? FL_I18N.L("HOUSING_CARS_WIDOWED")
              : chance(0.2)
                ? FL_I18N.L("RELATIONSHIPS_AND_DIVORCED")
                : FL_I18N.L("RELATIONSHIPS_AND_SINGLE"),
    };
  }
  if (age < 18) {
    person.prof.edu = eduFor(age);
    person.prof.job = jobFor(age);
  } else if (person.prof.job === "Student" || person.prof.job === "None") {
    person.prof.job = jobFor(age);
    person.prof.edu = eduFor(age);
  } else if (
    age >= 65 &&
    person.prof.job !== "Retired" &&
    !person.royal &&
    !person.prof.milJob &&
    chance(0.5)
  ) {
    person.prof.job = FL_I18N.L("FAMILY_EVENTS_RETIRED");
  }
  return person.prof;
}
function growMoney(person, age) {
  const prof = person.prof;
  if (prof) {
    if (prof.old) {
      const klass = oldClassOf(person);
      const oldJob = OLD_JOBS.find((job) => job.t === prof.job);
      if (age >= 13) {
        prof.money = Math.max(
          0,
          cents(
            klass === "rich"
              ? prof.money * (1 + Math.random() * 0.06 - 0.01) + eraCash(rint(200, 2000))
              : prof.money +
                  eraCash(
                    (oldJob ? oldJob.pay * (klass === "poor" ? 0.15 : 0.35) : 0) -
                      rint(0, klass === "poor" ? 10 : 40),
                  ),
          ),
        );
      }
    } else if (age < 13) {
      prof.money = 0;
    } else if (age < 18) {
      if (chance(0.35)) {
        prof.money += rint(0, 400);
      }
    } else {
      prof.money = Math.max(
        0,
        Math.round(
          prof.money * (Math.random() * 0.13 - 0.05 + 1) +
            (/ at /.test(prof.job) ? rint(1000, 12000) : rint(-2000, 1500)),
        ),
      );
    }
  }
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    state.parents.forEach((parent) => {
      if (!parent.dead) {
        profileOf(parent, parent.ageAtBirth + state.age);
        growMoney(parent, parent.ageAtBirth + state.age);
      }
    });
    state.family.forEach((member) => {
      const age = relAge(member);
      if (!member.dead && age >= 0) {
        profileOf(member, age);
        growMoney(member, age);
      }
    });
    state.friends.forEach((friend) => {
      const age = friendAge(friend);
      profileOf(friend, age);
      growMoney(friend, age);
    });
  }
});
// Wealth as a 0-100 bar on a log scale: $1 is 0, $1 billion is 100.
const moneyPct = (amount) =>
  amount <= 0 ? 0 : clamp(Math.round((Math.log10(Math.max(1, amount)) / 9) * 100));

// =================================================================================================
// 16. GOD MODE EDIT
// =================================================================================================
// Attribute names shown in the god-mode editor; parents also get Generosity and Wealth.
const GOD_ATTRS = [
  FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"),
  FL_I18N.L("RELATIONSHIPS_AND_FERTILITY"),
  FL_I18N.L("LIFE_EVENTS_HAPPINESS"),
  FL_I18N.L("KID_EVENTS_HEALTH"),
  FL_I18N.L("LIFE_EVENTS_LOOKS"),
  FL_I18N.L("WAR_AND_SEXUALITY"),
  FL_I18N.L("LIFE_EVENTS_SMARTS"),
  FL_I18N.L("HOUSING_CARS_WILLPOWER"),
];
const PARENT_GOD_ATTRS = [
  FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"),
  FL_I18N.L("RELATIONSHIPS_AND_FERTILITY"),
  FL_I18N.L("HOUSING_CARS_GENEROSITY"),
  FL_I18N.L("LIFE_EVENTS_HAPPINESS"),
  FL_I18N.L("KID_EVENTS_HEALTH"),
  FL_I18N.L("LIFE_EVENTS_LOOKS"),
  FL_I18N.L("WAR_AND_SEXUALITY"),
  FL_I18N.L("LIFE_EVENTS_SMARTS"),
  FL_I18N.L("HOUSING_CARS_WEALTH"),
  FL_I18N.L("HOUSING_CARS_WILLPOWER"),
];
const wealthMoney = (pct) => (pct <= 0 ? 0 : Math.round(10 ** ((pct / 100) * 9)));
const GOD_SEAL = '<img class="god-seal" src="rel/godmode-seal.png" alt="God Mode">';
function godEdit(person, { role: role, age: ageNow, g: gender }, extra) {
  person.crazy ??= rint(0, 100);
  person.fertility ??= rint(20, 100);
  person.happy ??= rint(30, 100);
  person.health ??= rint(40, 100);
  person.looks ??= rint(5, 100);
  person.smarts ??= rint(5, 100);
  person.willpower ??= rint(0, 100);
  person.sexuality ??= FL_I18N.L("WAR_AND_STRAIGHT");
  const attrs = {
    Craziness: person.crazy,
    Fertility: person.fertility,
    Happiness: person.happy,
    Health: person.health,
    Looks: person.looks,
    Sexuality:
      {
        Straight: 15,
        Bisexual: 50,
        Gay: 85,
      }[person.sexuality] ?? 15,
    Smarts: person.smarts,
    Willpower: person.willpower,
  };
  const isParent = state.parents.includes(person);
  const parentProfile = isParent ? profileOf(person, ageNow) : null;
  if (isParent) {
    Object.assign(attrs, {
      Generosity: parentProfile.gen,
      Wealth: moneyPct(parentProfile.money),
    });
  }
  const lastName = "last" in person ? person.last : isParent ? SURNAME : "";
  openNewLifeMenu({
    edit: {
      p: person,
      role: role,
      age: ageNow,
      g: gender,
      attrs: attrs,
      last: lastName,
      attrList: isParent ? PARENT_GOD_ATTRS : null,
      save: (form) => {
        person.first = form.first;
        if ("last" in person) {
          person.last = form.last;
        }
        const { wantBeard: wantBeard, accRoll: accRoll, hatRoll: hatRoll, ...rest } = form.look;
        person.look = {
          ...person.look,
          ...rest,
          beard: (gender === "m" && wantBeard) || 0,
        };
        const newAttrs = form.attrs;
        Object.assign(person, {
          crazy: newAttrs.Craziness,
          fertility: newAttrs.Fertility,
          happy: newAttrs.Happiness,
          health: newAttrs.Health,
          looks: newAttrs.Looks,
          sexuality: sexualityOf(newAttrs.Sexuality),
          smarts: newAttrs.Smarts,
          willpower: newAttrs.Willpower,
        });
        if (isParent && newAttrs.Generosity != null) {
          parentProfile.gen = newAttrs.Generosity;
          if (newAttrs.Wealth !== attrs.Wealth) {
            parentProfile.money = wealthMoney(newAttrs.Wealth);
          }
        }
        say(L("HOUSING_CARS_I_M_NOT_SURE_WHAT", { TO_LOWER_CASE: role.toLowerCase() }));
        screen.classList.remove("open");
        renderStats();
      },
    },
  });
}

// =================================================================================================
// 17. PROFILE CARD AND PARENTS' HOUSE OFFERS
// =================================================================================================
function profileCard(person, age, who, kind) {
  const prof = profileOf(person, age);
  const gender = person.gender || person.g;
  let marital = prof.marital;
  if (state.parents.includes(person)) {
    const otherParent = state.parents.find((parent) => parent !== person);
    const stepparent = state.family.find(
      (member) => member.kind === "stepparent" && member.of === person.role && !member.dead,
    );
    marital = stepparent
      ? L("HOUSING_CARS_MARRIED_TO_2", { FIRST: stepparent.first, LAST: stepparent.last })
      : state.pm && state.pm.status === "divorced"
        ? FL_I18N.L("RELATIONSHIPS_AND_DIVORCED")
        : otherParent && !otherParent.dead
          ? L("HOUSING_CARS_MARRIED_TO_3", { REL_NAME: relName(otherParent, SURNAME) })
          : otherParent
            ? FL_I18N.L("HOUSING_CARS_WIDOWED")
            : prof.marital;
  }
  if (/stepparent$/.test(person.kind)) {
    marital =
      person.kind === "stepparent"
        ? L("HOUSING_CARS_MARRIED_TO_4", { FIRST: (state.parents.find((parent) => parent.role === person.of) || {}).first || L("HOUSING_CARS_YOUR_PARENT"), SURNAME: SURNAME })
        : FL_I18N.L("RELATIONSHIPS_AND_DIVORCED");
  }
  if ((state.lovers || []).includes(person)) {
    const playerName = `${state.first} ${SURNAME}`;
    marital = person.married
      ? L("HOUSING_CARS_MARRIED_TO_5", { PLAYER_NAME: playerName })
      : person.bride
        ? L("HOUSING_CARS_ENGAGED_TO", { PLAYER_NAME: playerName })
        : FL_I18N.L("HOUSING_CARS_DATING", { PLAYER_NAME: playerName });
  }
  const bar = (label, value) =>
    `<b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i>`;
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${who}</span><span class="kind">${kind}</span></div>
      <h4><img src="act/profile.png"><span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
      <table class="prof"><tbody>
        ${person.royal ? `<tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_NAME")}</b> ${person.first} ${state.parents.includes(person) ? SURNAME : person.last}</td></tr><tr><td><b>${FL_I18N.L("RENTALS_TITLE")}</b> ${person.royal.title}</td></tr>` : ""}
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_RELATIONSHIP")}</b> ${kind}</td></tr><tr><td><b>${FL_I18N.L("WAR_AND_AGE")}</b> ${age}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_MARITAL_STATUS")}</b> ${marital}</td></tr><tr><td><b>${FL_I18N.L("HOUSING_CARS_EDUCATION")}</b> ${prof.edu}</td></tr>
        <tr><td><b>${FL_I18N.L("HOUSING_CARS_OCCUPATION")}</b> ${person.celeb ? person.celeb.career : prof.job}</td></tr>${person.celeb ? `<tr><td><b>${FL_I18N.L("HOUSING_CARS_FAMOUS")}</b> ${FL_I18N.L("HOUSING_CARS_FAME_FOLLOWERS", { CAREER: person.celeb.career, LEVEL: person.celeb.level, FT_FMT: ftFmt(person.celeb.fans) })}</td></tr>` : ""}${mods.showMoney ? `<tr><td><b>${FL_I18N.L("HOUSING_CARS_MONEY")}</b> ${usd(prof.money)}</td></tr>` : ""}</tbody></table>
      <div class="ev-bars">${bar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}${person.kindness != null ? bar(FL_I18N.L("HOUSING_CARS_KINDNESS"), person.kindness) : bar(FL_I18N.L("HOUSING_CARS_RELIGIOUSNESS"), prof.relig) + bar(FL_I18N.L("HOUSING_CARS_GENEROSITY"), prof.gen)}${bar(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"), moneyPct(prof.money))}</div>`;
  ev.querySelector(".ev-av").replaceWith(npcFace(person.look, gender, age, moodOf(person.rel), "ev-av"));
  ev.style.overflow = "visible";
  document.getElementById("propX").onclick = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  evWrap.classList.add("open");
}
function parentsHouseOffer() {
  if (state.houseOffered || state.age < 18 || !aliveParents().length || state.dead) {
    return;
  }
  const fond = aliveParents().filter((parent) => (parent.rel ?? 60) >= 50);
  const avgRel = aliveParents().reduce((sum, parent) => sum + (parent.rel ?? 60), 0) / aliveParents().length;
  if (!fond.length || avgRel < 55 || (state.pressure && state.pressure.n >= 4) || state.homeless) {
    return;
  }
  state.houseOffered = true;
  const budget =
    fond.reduce((sum, parent) => sum + profileOf(parent, parent.ageAtBirth + state.age).money, 0) *
    (0.25 + Math.random() * 0.45);
  const affordable = HOUSES.filter((house) => house[2] <= budget && !house[4])
    .sort((x, y) => y[2] - x[2])
    .slice(0, 5);
  const listing = makeListing(
    affordable.length ? pickR(affordable) : ["house18", L("HOUSING_CARS_PRACTICAL_STUDIO"), 38000, 1],
  );
  if (!affordable.length) {
    listing.name = "Practical Studio";
    listing.br = 1;
    listing.ba = 1;
  }
  listing.yearsLeft = 0;
  const houseLabel = L("HOUSING_CARS_BR_BA", { BR: listing.br, BA: listing.ba, TO_LOWER_CASE: listing.name.toLowerCase() });
  queuePopup(() =>
    openEvent({
      kind: FL_I18N.L("RELATIONSHIPS_AND_PARENTS"),
      make: () => ({
        plain: true,
        iconSrc: `houses/${listing.sprite}.png`,
        title: listing.name,
        feedback: true,
        desc: `${FL_I18N.L("HOUSING_CARS_NOW_THAT_YOU_HAVE_A", { HOUSE_LABEL: houseLabel })}<br><br>${FL_I18N.L("MY_JOB_HOW_WILL_YOU_REACT")}`,
        table: [
          [FL_I18N.L("HOUSING_CARS_ADDRESS_2"), listing.addr],
          [FL_I18N.L("HOUSING_CARS_SIZE_2"), `${listing.br}br/${listing.ba}ba`],
          [FL_I18N.L("GAME_HTML_AGE"), FL_I18N.L("HOUSING_CARS_YEARS", { BUILT: listing.built })],
          [L("HOUSING_CARS_MONTHLY_EXPENSE"), usd(listing.expense)],
        ],
        bars: [[FL_I18N.L("HOUSING_CARS_CONDITION"), listing.cond]],
        choices: [
          [
            L("HOUSING_CARS_ACCEPT_IT_GRATEFULLY"),
            () => {
              state.props.push(listing);
              fond.forEach((parent) => {
                parent.rel = clamp(parent.rel + rint(4, 8));
                parent.prof.money = Math.max(0, parent.prof.money - Math.round(listing.price / fond.length));
              });
              return fx(
                {
                  Happiness: 8,
                },
                L("HOUSING_CARS_MY_PARENTS_BOUGHT_ME_A", { HOUSE_LABEL: houseLabel, ADDR: listing.addr }),
              );
            },
          ],
          [
            L("MILEV_RAIDERS_TURN_IT_DOWN"),
            () => {
              fond.forEach((parent) => (parent.rel = clamp(parent.rel - rint(1, 4))));
              return L("HOUSING_CARS_I_TURNED_DOWN_MY_PARENTS", { TO_LOWER_CASE: listing.name.toLowerCase() });
            },
          ],
        ],
      }),
    }),
  );
}

// =================================================================================================
// 18. NET WORTH AND WILLS
// =================================================================================================
const netWorth = () =>
  state.money +
  state.props.reduce((sum, prop) => sum + Math.round(prop.price * (0.8 + prop.cond / 250)), 0) +
  state.cars.reduce((sum, car) => sum + (car.price || 0), 0) +
  (state.heirlooms || []).reduce((sum, heir) => sum + heir.value, 0);
function willCard() {
  if (state.age < 18) {
    return notice(L("HOUSING_CARS_WILL_TESTAMENT"), L("HOUSING_CARS_YOU_RE_TOO_YOUNG_TO"), null, true);
  }
  const children = (state.family || []).filter((kid) => kid.kind === "child" && !kid.dead);
  const people = [
    ...(state.spouse && !state.spouse.dead ? [FL_I18N.L("HOUSING_CARS_SPOUSE", { FIRST: state.spouse.first, LAST: state.spouse.last })] : []),
    ...children.map((kid) => `${kid.first} ${kid.last} (${kid.g === "m" ? FL_I18N.L("HOUSING_CARS_SON") : FL_I18N.L("HOUSING_CARS_DAUGHTER")})`),
  ];
  const options = [
    ["none", L("HOUSING_CARS_NOBODY_THE_STATE_TAKES_IT")],
    ["split", L("HOUSING_CARS_SPLIT_EVENLY_AMONG_MY_CHILDREN")],
    ["charity", FL_I18N.L("SPEND_EVENTS_CHARITY")],
    ["animal", L("HOUSING_CARS_ANIMAL_SHELTER")],
    ["university", FL_I18N.L("JOBS_UNIVERSITY")],
    ["church", FL_I18N.L("JOBS_CHURCH")],
    ...people.map((label) => [`p:${label.replace(/ \(.*\)$/, "")}`, label]),
  ];
  const current = state.willPlan
    ? state.willPlan.key
    : state.will === "Charity"
      ? "charity"
      : state.will
        ? `p:${state.will.replace(/ \(.*\)$/, "")}`
        : "none";
  const playerName = document.getElementById("pname").textContent;
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("HOUSING_CARS_LEGAL")}</div>
      <h4><img src="act/will.png" alt=""><span>${FL_I18N.L("HOUSING_CARS_WILL")} &amp; ${FL_I18N.L("HOUSING_CARS_TESTAMENT")}</span></h4>
      <div class="lead">${FL_I18N.L("HOUSING_CARS_LEAVE_YOUR_MONEY_AND_PROPERTY")}</div>
      <table><tbody><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("RELATIONSHIPS_AND_NAME")}</b> ${playerName}</td></tr>
        <tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("HOUSING_CARS_NET_WORTH")}</b> ${usd(netWorth())}</td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("HOUSING_CARS_PICK_YOUR_BENEFICIARIES")}</label>
      <div class="hr-sel"><select id="willWho">${options.map(([value, text]) => `<option value="${value}"${current === value ? " selected" : ""}>${text}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="willGo">${FL_I18N.L("HOUSING_CARS_EXECUTE_WILL")}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("willGo").onclick = () => {
    const key = document.getElementById("willWho").value;
    let plan;
    if (key === "none") {
      plan = {
        mode: "none",
        key,
        label: "nobody",
      };
    } else if (key === "split") {
      if (!children.length) {
        return notice(L("HOUSING_CARS_NO_CHILDREN"), L("HOUSING_CARS_YOU_DON_T_HAVE_ANY"), null, true);
      }
      plan = {
        mode: "split",
        key,
        label: L("HOUSING_CARS_MY_CHILDREN_SPLIT_EVENLY"),
        heirs: children.map((kid) => `${kid.first} ${kid.last}`),
      };
    } else if (key.startsWith("p:")) {
      const name = key.slice(2);
      plan = {
        mode: "one",
        key,
        name,
        label: name,
      };
    } else {
      plan = {
        mode: "charity",
        key,
        label:
          {
            charity: "charity",
            animal: L("HOUSING_CARS_THE_ANIMAL_SHELTER"),
            university: L("HOUSING_CARS_THE_UNIVERSITY"),
            church: L("HOUSING_CARS_THE_CHURCH"),
          }[key] || key,
      };
    }
    close();
    state.willPlan = plan;
    state.will = plan.mode === "one" ? plan.name : plan.label;
    say(L("HOUSING_CARS_I_EXECUTED_MY_WILL_LEAVING", { LABEL: plan.label }));
    notice(L("HOUSING_CARS_WILL_TESTAMENT"), L("HOUSING_CARS_YOU_EXECUTED_YOUR_WILL_WHEN", { LABEL: plan.label }));
  };
  evWrap.classList.add("open");
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.props.length) {
    return;
  }
  let upkeep = 0;
  for (const prop of state.props) {
    upkeep += prop.expense * 12;
    if (prop.yearsLeft > 0) {
      upkeep += prop.mortgage * 12;
      prop.yearsLeft--;
    }
    prop.cond = Math.max(0, prop.cond - rint(1, 4));
  }
  state.money = Math.max(0, state.money - upkeep);
  renderStats();
});
