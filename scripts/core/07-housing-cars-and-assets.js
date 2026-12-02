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
    name: haunted ? "Haunted " + houseName : houseName,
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
  [0, "Greek Revival Mansion", 40000, 9, 1800],
  [1, "Victorian Mansion", 35000, 8, 1870],
  [2, "Federal Brick Townhouse", 12000, 5, 1800],
  [3, "Plantation House", 30000, 8, 1800],
  [4, "Georgian Brick House", 15000, 6, 1800],
  [5, "Colonial Farmhouse", 3500, 5, 1800],
  [6, "Painted Clapboard House", 2500, 4, 1800],
  [7, "Town House with Dormers", 4000, 5, 1800],
  [8, "Farmhouse with Porch", 1800, 4, 1800],
  [9, "Stone Cottage", 1200, 3, 1800],
  [10, "Two-Story Cottage", 1500, 3, 1800],
  [11, "Clapboard Cottage", 800, 2, 1800],
  [12, "Small Frame House", 600, 2, 1800],
  [13, "Log Cabin", 250, 2, 1800],
  [14, "Thatched Cottage", 300, 2, 1800],
  [15, "Tin-Roof Shack", 120, 1, 1800],
  [16, "Mud-Brick Hut", 60, 1, 1800],
  [17, "Fieldstone Shack", 150, 1, 1800],
  [18, "Ramshackle Shed", 40, 1, 1800],
  [19, "Lean-To Shelter", 10, 1, 1800],
];
const OLD_STREETS = [
  "Main Street",
  "Church Street",
  "Mill Road",
  "Market Street",
  "High Street",
  "River Road",
  "Elm Street",
  "Bridge Street",
  "Water Street",
  "Front Street",
  "Orchard Lane",
  "Turnpike Road",
  "Chestnut Street",
  "Broad Street",
  "Union Street",
  "Meeting House Lane",
];
const OLD_RURAL = [
  "the county road",
  "the creek bank",
  "the edge of town",
  "the old mill pond",
  "the wagon trail",
  "the hollow",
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
  ["Ramshackle Shanty", 70, 1],
  ["Plank Shack", 140, 1],
  ["Worker's Cottage", 350, 2],
  ["Whitewashed Cottage", 600, 2],
  ["Brick Cottage", 900, 2],
  ["Porch Bungalow", 1200, 2],
  ["Craftsman Bungalow", 1500, 3],
  ["Gabled Bungalow", 1800, 3],
  ["Queen Anne Rowhouse", 2300, 3],
  ["Mission-Style House", 2700, 3],
  ["Farmhouse with Veranda", 3100, 3],
  ["American Foursquare", 3600, 4],
  ["Colonial Revival House", 4200, 4],
  ["Brick Queen Anne", 5000, 4],
  ["Stone Foursquare", 5800, 4],
  ["Brick Colonial Revival", 6800, 5],
  ["Shingle-Style Victorian", 8000, 5],
  ["Tudor Revival", 9500, 5],
  ["Gothic Revival Stone House", 11000, 5],
  ["Spanish Revival Villa", 13000, 5],
  ["Queen Anne Mansion", 16000, 6],
  ["Stone Gothic Manor", 19000, 7],
  ["Greek Revival Mansion", 23000, 7],
  ["Beaux-Arts Mansion", 28000, 8],
  ["Georgian Revival Mansion", 33000, 8],
  ["Mediterranean Villa", 40000, 8],
  ["Chateau Mansion", 50000, 10],
  ["Second Empire Estate", 60000, 10],
  ["Art Deco Mansion", 75000, 9],
  ["Gilded Age Estate", 90000, 12],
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
    addr: rural ? `Out by ${pickR(OLD_RURAL)}` : `${rint(1, 300)} ${pickR(OLD_STREETS)}`,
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
  say("The twentieth century has arrived. Smokestacks and electric lights are changing the world.");
  queuePopup(() =>
    jCard({
      tag: "A New Century",
      iconSrc: "freelife/apple/1f3d9-fe0f.png",
      title: `${year}`,
      lead: "The twentieth century has arrived. Smokestacks crowd the skyline, streetcars rattle down the avenues and the first motorcars sputter past the horses. Land and houses cost more than ever.",
      rows: [
        ["Cottage", priceAt(1500)],
        ["Town House", priceAt(4000)],
        ["Brick House", priceAt(15000)],
        ["Mansion", priceAt(40000)],
        ...(oldProps.length
          ? [
              [
                "Your Home" + (oldProps.length > 1 ? "s" : ""),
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
  ["Budget Homes Realty", "1f3e0", (home) => (home.tier ?? home.price) < 150000],
  [
    "Sunbeam Realtors",
    "1f3e1",
    (home) => (home.tier ?? home.price) >= 150000 && (home.tier ?? home.price) < 1000000,
  ],
  ["Shamrock Luxury Estates", "1f3f0", (home) => (home.tier ?? home.price) >= 1000000],
];
const OLD_BROKERS = [
  ["County Land Office", "1f3da-fe0f", (home) => home.tier < 500],
  ["Town Land Agent", "1f3e0", (home) => home.tier >= 500 && home.tier < 5000],
  ["Gentlemen's Estate Agent", "1f3db-fe0f", (home) => home.tier >= 5000],
];
const brokers = () => (isOldEra() ? OLD_BROKERS : BROKERS);
const brokerSub = (index) =>
  (isOldEra()
    ? [
        "Shacks, huts and log cabins",
        "Cottages, farmhouses and town houses",
        "Brick houses and grand mansions",
      ]
    : ["Shop for affordable homes", "Shop for family homes", "Shop for luxury properties"])[index];
const greyRow = (icon, title, sub) =>
  `<div class="row dis"><img src="emoji/${icon}.png"><div class="t"><b>${title}</b><span>${sub}</span></div></div>`;
const houseRowImg = (house) => `<img src="houses/${house.sprite}.png" alt="">`;

// =================================================================================================
// 5. ASSETS SCREEN
// =================================================================================================
function openAssets2018() {
  syncProfile();
  sTitle.textContent = "ASSETS";
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  sList.innerHTML = `<div class="row" data-a18="cars"><img src="2018/emoji/1f698.png"><div class="t"><b>Cars</b><span>View your cars</span></div>${CHEV}</div><div class="row" data-a18="homes"><img src="emoji/1f3e1.png"><div class="t"><b>Real Estate</b><span>View your real estate</span></div>${CHEV}</div>`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-a18]").forEach(
    (button) =>
      (button.onclick = () => {
        const isCars = button.dataset.a18 === "cars";
        sTitle.textContent = isCars ? "CARS" : "REAL ESTATE";
        sBack.innerHTML = BACK_ICON;
        sBack.onclick = openAssets2018;
        sList.innerHTML = isCars
          ? (state.cars.length
              ? '<div class="sec">Your Cars</div>' +
                state.cars
                  .map(
                    (car, index) =>
                      `<div class="row" data-car="${index}"><img src="${carImg(car)}"><div class="t"><b>${car.make} ${car.model}</b><span>${car.color} ${CAR_TYPE_NAME[car.type]}</span></div>${CHEV}</div>`,
                  )
                  .join("")
              : "") +
            '<div class="sec">Car Dealers</div>' +
            state.carDealers
              .map(
                (dealer, index) =>
                  `<div class="row" data-dealer="${index}"><img src="cars/${dealer.icon}.png"><div class="t"><b>${dealer.name}</b><span>${dealer.brand ? "Official dealership" : "Shop for cars"}</span></div>${CHEV}</div>`,
              )
              .join("") +
            (isOldEra()
              ? ""
              : `<div class="sec">Luxury Car Dealers</div><div class="row" data-dealer="lux"><img src="dealers/rolls-royce.png"><div class="t"><b>${luxuryDealer().name}</b><span>Shop for luxury and exotic cars</span></div>${CHEV}</div>`)
          : (state.props.length
              ? '<div class="sec">Your Real Estate</div>' +
                state.props
                  .map(
                    (prop, index) =>
                      `<div class="row" data-own="${index}">${houseRowImg(prop)}<div class="t"><b>${prop.name}</b><span>${prop.addr}</span></div>${CHEV}</div>`,
                  )
                  .join("")
              : "") +
            '<div class="sec">Real Estate Brokers</div>' +
            brokers()
              .map(
                ([name, icon], index) =>
                  `<div class="row" data-broker="${index}"><img src="emoji/${icon}.png"><div class="t"><b>${name}</b><span>${brokerSub(index)}</span></div>${CHEV}</div>`,
              )
              .join("");
        sList.scrollTop = 0;
        sList
          .querySelectorAll("[data-car]")
          .forEach((node) => (node.onclick = () => openCar(state.cars[+node.dataset.car])));
        sList
          .querySelectorAll("[data-dealer]")
          .forEach(
            (node) =>
              (node.onclick = () => openDealer(node.dataset.dealer === "lux" ? "lux" : +node.dataset.dealer)),
          );
        sList
          .querySelectorAll("[data-own]")
          .forEach((node) => (node.onclick = () => propertyCard(state.props[+node.dataset.own], true)));
        sList
          .querySelectorAll("[data-broker]")
          .forEach((node) => (node.onclick = () => openBroker(+node.dataset.broker)));
      }),
  );
  screen.classList.add("open");
}
function openAssets() {
  if (document.querySelector(".phone").classList.contains("y2018")) {
    return openAssets2018();
  }
  syncProfile();
  sTitle.textContent = "ASSETS";
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const homeRows = state.props.length
    ? `${isOldEra() ? "" : '<div class="row" data-soon="Landlord"><img src="houses/house3.png"><div class="t"><b>Landlord</b><span>Manage tenants, unlock exclusive homes, and more!</span></div><img class="seal" src="cars/ui-tableLandlordSeal.png" alt=""></div>'}<div class="row" id="propsRow">${houseRowImg(state.props[0])}<div class="t"><b>Properties</b><span>Manage your properties</span></div>${CHEV}</div>`
    : "";
  const soonRow = (img, title, sub, seal) =>
    `<div class="row" data-soon="${title}"><img src="${img}"><div class="t"><b>${title}</b><span>${sub}</span></div><img class="seal" src="cars/ui-${seal}.png" alt=""></div>`;
  const carRows = (isOldEra() && state.birthYear + state.age < 1901 ? [] : state.cars)
    .map(
      (car, index) =>
        `<div class="row" data-car="${index}"><img src="${carImg(car)}"><div class="t"><b>${car.make} ${car.model} <em>(${CAR_TYPE_NAME[car.type]})</em></b><div class="rel">Condition <i><u style="width:${Math.max(2, car.cond)}%;background:${barCol(car.cond)}"></u></i></div></div>${CHEV}</div>`,
    )
    .join("");
  const bitlifeOn = !!window.SETTINGS_UI && !!SETTINGS_UI.settings.bitlifeMode;
  sList.innerHTML =
    (bankOpen()
      ? `<div class="row" id="assetBank">${bankLogo(bankFile(bankFor()))}<div class="t"><b>Bank</b><span>${bankFor()} · ${isOldEra() ? `passbook savings of ${usd(state.money)}` : "your paychecks and purchases"}</span></div>${CHEV}</div>`
      : `<div class="row" id="assetBank"><img src="emoji/1f3e6.png"><div class="t"><b>Bank</b><span>${state.age < 13 ? "No account yet · apply when you turn 13" : "No account yet · apply for one"}</span></div>${CHEV}</div>`) +
    (isOldEra()
      ? ""
      : `<div class="row" id="assetPay"><img src="emoji/1f4b3.png"><div class="t"><b>Payment Apps</b><span>PayPal, Venmo, Cash App and more</span></div>${CHEV}</div>`) +
    (bitlifeOn
      ? soonRow("cars/ui-race-car.png", "Race Car Garage", "Purchase a race car garage", "tableRacingSeal") +
        soonRow("cars/ui-lion.png", "Zoo", "Purchase a zoo", "tableZooSeal") +
        '<div class="sec">Collectibles</div>' +
        soonRow("emoji/1f392.png", "Belongings", "View your possessions", "tableBlackmarketSeal")
      : "") +
    (homeRows ? '<div class="sec">Real Estate</div>' + homeRows : "") +
    (carRows ? '<div class="sec">Vehicles</div>' + carRows : "") +
    (state.paintings.length
      ? '<div class="sec">Art</div>' +
        state.paintings
          .map(
            (painting, index) =>
              `<div class="row" data-art="${index}"><img src="${artImg(painting)}"><div class="t"><b>"${painting.title}" <em>(${painting.medium} ${painting.subject})</em></b><div class="rel">Quality <i><u style="width:${Math.max(2, painting.quality)}%;background:${barCol(painting.quality)}"></u></i></div></div>${CHEV}</div>`,
          )
          .join("")
      : "") +
    ((state.heirlooms ||= []).length
      ? '<div class="sec">Heirlooms</div>' +
        state.heirlooms
          .map(
            (heir, index) =>
              `<div class="row" data-heir="${index}"><img src="${hlImg(heir.sprite)}"><div class="t"><b>${heir.name[0].toUpperCase() + heir.name.slice(1)}</b><span>${HL_RARITY[heir.rarity][0].toUpperCase() + HL_RARITY[heir.rarity].slice(1)} · worth ${usd(heir.value)}</span></div>${DOTS}</div>`,
          )
          .join("")
      : "") +
    ((mods.showMedals || mods.militaryExpanded || state.medals.some((medal) => medal.vet)) &&
    state.medals.length
      ? '<div class="sec">Medals</div>' +
        state.medals
          .map(
            (medal, index) =>
              `<div class="row" data-medal="${index}"><img src="mil/${medal.ico}.png"><div class="t"><b>${medal.name}</b><span>${medal.branch} · earned at age ${medal.age}</span></div>${DOTS}</div>`,
          )
          .join("")
      : "") +
    (mods.familyTree
      ? `<div class="sec">Family</div><div class="row" id="ftRow"><img src="emoji/1f333.png"><div class="t"><b>View Family Tree</b><span>Your bloodline, back to your great-great-great-grandparents</span></div>${CHEV}</div>`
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
      : `${'<div class="sec">Misc.</div>' + emailAssetRow()}<div class="row" id="assetSocial"><img src="cars/ui-users.png"><div class="t"><b>Social Media</b><span>Manage your online identity</span></div>${CHEV}</div><div class="row" id="assetGaming"><img class="cyc" data-cat="gaming" src="${socIcon("steam")}"><div class="t"><b>Gaming Platforms</b><span>Manage your gaming accounts</span></div>${CHEV}</div><div class="row" id="assetSubs"><img class="cyc" data-cat="subs" src="${socIcon("netflix")}"><div class="t"><b>Subscription Services</b><span>Manage your streaming subscriptions</span></div>${CHEV}</div>`) +
    '<div class="shopbtn" id="goShop"><img src="cars/ui-shopping-bags.png" alt=""><span>Go Shopping...</span></div>';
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
  sTitle.textContent = "SHOPPING";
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
      '<div class="sec">Houses &amp; Land</div>' +
      brokers()
        .map(([brokerName, icon], index) =>
          shopRow(`emoji/${icon}.png`, brokerName, brokerSub(index), CHEV, `data-broker="${index}"`),
        )
        .join("") +
      '<div class="sec">Livestock</div>' +
      shopRow(
        "pets/horse3c.png",
        "Horse Market",
        "Buy, ride, race and care for horses",
        CHEV,
        'data-horses="1"',
      ) +
      (carsOnSale().length
        ? '<div class="sec">Motor Car Dealers</div>' +
          state.carDealers
            .map((dealer, index) =>
              shopRow(
                `cars/${dealer.icon}.png`,
                dealer.name,
                "Shop for motor cars",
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
            return notice("Too young", "You must be at least 16 to buy a motor car.", null, true);
          }
          play("choice");
          openDealer(+button.dataset.dealer);
        }),
    );
    sList.querySelectorAll("[data-broker]").forEach(
      (button) =>
        (button.onclick = () => {
          if (state.age < 18) {
            return notice("Too young", "You must be at least 18 to buy property.", null, true);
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
    '<div class="sec">Bicycles</div>' +
    shopRow("cars/ui-bicycle.png", state.shops.bike, "Shop for bicycles") +
    '<div class="sec">Car Dealers</div>' +
    (document.querySelector(".phone").classList.contains("flui")
      ? ""
      : shopRow(
          "cars/ui-race-car.png",
          state.shops.race,
          "Shop for race cars",
          '<img class="seal" src="cars/ui-tableRacingSeal.png" alt="">',
        )) +
    state.carDealers
      .map((dealer, index) =>
        shopRow(
          `cars/${dealer.icon}.png`,
          dealer.name,
          dealer.brand ? "Official dealership" : "Shop for cars",
          CHEV,
          `data-dealer="${index}"`,
        ),
      )
      .join("") +
    '<div class="sec">Luxury Car Dealers</div>' +
    shopRow(
      "dealers/rolls-royce.png",
      luxuryDealer().name,
      "Shop for luxury and exotic cars",
      CHEV,
      'data-dealer="lux"',
    ) +
    '<div class="sec">Jewelers</div>' +
    shopRow("cars/ui-diamond.png", state.shops.jewel, "Shop for jewelry") +
    shopRow("cars/ui-diamond-black.png", state.shops.fake, "Shop for fake jewelry") +
    '<div class="sec">Music Stores</div>' +
    shopRow("instruments/trumpet.png", state.shops.music, "Shop for instruments") +
    '<div class="sec">Real Estate Brokers</div>' +
    brokers()
      .map(
        ([brokerName, icon], index) =>
          `<div class="row" data-broker="${index}"><img src="emoji/${icon}.png"><div class="t"><b>${brokerName}</b><span>${brokerSub(index)}</span></div>${CHEV}</div>`,
      )
      .join("") +
    '<div class="sec">Specialty Vehicle Dealers</div>' +
    greyRow("1f6e9-fe0f", "Skyline Aircraft Sales", "Shop for airplanes") +
    greyRow("1f681", "Discount Aviation Dealer", "Shop for specialty aircraft") +
    greyRow("26f5", "Jones Boat Sales", "Shop for boats & more");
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
const carAgeWord = (car) => (car.age === 0 ? "brand new" : `${car.age}-year old`);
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
  "Emily",
  "Phoebe",
  "Maurice",
  "Carl",
  "Dolores",
  "Gus",
  "Wanda",
  "Rocco",
  "Brenda",
  "Earl",
  "Lorraine",
  "Vince",
  "Trudy",
  "Hank",
];
const DEALER_LAST = [
  "Cockfield",
  "Butterworth",
  "Pennypacker",
  "Higginbottom",
  "Fairbanks",
  "Lockhart",
  "Whitmore",
  "Crumbleton",
  "Ashby",
  "Kettering",
];
const DEALER_FORMS = [
  (first) => `${first}'s Autos`,
  (first) => `${first}'s Auto Emporium`,
  (first) => `${first}'s Motor World`,
];
const pickUnique = (list, count) => [...list].sort(() => Math.random() - 0.5).slice(0, count);
state.shops = {
  bike: `${pickR(DEALER_FIRST)}'s ${state.city || COUNTRIES[state.country][1]} Bicycle Shop`,
  race: DEALER_FORMS[2](pickR(DEALER_FIRST)),
  jewel: `${pickR(DEALER_FIRST)}'s Jewelers`,
  fake: `${pickR(DEALER_FIRST)} Faux Jewelry`,
  music: `${pickR(DEALER_FIRST)} Guitar & Drum`,
};
const dn = pickUnique(DEALER_FIRST, 2);
const dl = pickR(DEALER_LAST);
state.carDealers = [`${dl} Autos`, DEALER_FORMS[1](dn[0]), DEALER_FORMS[0](dn[1])].map((name) => ({
  name: name,
  icon: `../dealers/${pickR(["toyota", "ford", "chevrolet", "honda"])}`,
  stock: [],
}));
// p = chance (0-1) that a brand dealership appears on a given year's dealer list.
const BRAND_DEALERS = [
  {
    key: "toyota",
    label: "Toyota",
    makes: ["Toyota"],
    p: 0.9,
  },
  {
    key: "ford",
    label: "Ford",
    makes: ["Ford"],
    p: 0.9,
  },
  {
    key: "chevrolet",
    label: "Chevrolet",
    makes: ["Chevrolet"],
    p: 0.85,
  },
  {
    key: "honda",
    label: "Honda",
    makes: ["Honda", "Acura"],
    p: 0.85,
  },
  {
    key: "audi",
    label: "Audi",
    makes: ["Audi"],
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
    label: "Porsche",
    makes: ["Porsche"],
    p: 0.5,
  },
  {
    key: "tesla",
    label: "Tesla",
    makes: ["Tesla", "Rivian"],
    p: 0.5,
  },
  {
    key: "ferrari",
    label: "Ferrari",
    makes: ["Ferrari"],
    p: 0.35,
  },
  {
    key: "lamborghini",
    label: "Lamborghini",
    makes: ["Lamborghini", "McLaren", "Koenigsegg", "Pagani"],
    p: 0.3,
  },
  {
    key: "rolls-royce",
    label: "Rolls-Royce",
    makes: ["Rolls-Royce", "Bentley"],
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
    name: `${pickR(DEALER_LAST)} Luxury Motors`,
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
        `<div class="row" data-c="${index}"><img src="${carImg(car)}"><div class="t"><b>${carName(car)} <em>(${car.isNew ? "New" : "Used"} ${CAR_TYPE_NAME[car.type]})</em></b><span class="sal">${usd(car.price)}</span></div>${DOTS}</div>`,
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
  ev.innerHTML = `\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Car</div>\n      <h4><img src="${carImg(car)}" alt="" style="width:34px;height:auto"><span>${carName(car)}</span></h4>\n      <div class="lead">${owned ? `Your ${carDesc(car)}.` : `Buy this ${car.isNew ? "brand new" : "used"} ${carName(car)} today!`}</div>\n      <table><tbody>\n        <tr><td><b>${owned ? "Value" : "Price"}:</b> ${usd(owned ? value : car.price)}</td></tr>\n        <tr><td><b>Status:</b> ${car.isNew && !owned ? "New" : "Used"}</td></tr>\n        <tr><td><b>Age:</b> ${car.age === 0 ? "Brand new" : `${car.age} Year${car.age > 1 ? "s" : ""}`}</td></tr>\n        <tr><td><b>Color:</b> ${car.color[0].toUpperCase() + car.color.slice(1)}</td></tr>\n        <tr><td><b>Type:</b> ${CAR_TYPE_NAME[car.type]}</td></tr>\n        <tr><td><b>Racing Class:</b> ${car.cls}</td></tr>\n        <tr><td><b>Monthly Expense:</b> ${usd(car.expense)}</td></tr>\n        ${owned && car.loanYears ? `<tr><td><b>Car Loan:</b> ${usd(car.loanPay)}/mo (${car.loanYears} yrs left)</td></tr>` : ""}\n      </tbody></table>\n      <div class="ev-bars"><b>Condition</b><i><u style="width:${Math.max(2, car.cond)}%;background:${barCol(car.cond)}"></u></i></div>\n      ${owned ? '<button class="jm-apply ev-btn" data-p="sell">Sell it</button>' : '<button class="jm-apply ev-btn" data-p="loan">Apply for a car loan</button><button class="jm-apply ev-btn" data-p="cash">Buy it with cash</button>'}`;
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
          return notice("Too young", "You must be at least 18 years old to buy a car.");
        }
        if (!state.license) {
          return setTimeout(() => drivingLicenseCard(), 50);
        }
        const cantAfford = (needed, purpose) =>
          notice(
            "Not enough",
            `You don't have enough money ${purpose}.<br><br>You are ${usd(needed - state.money)} short.<table class="nt"><tr><td><b>Cost:</b> ${usd(needed)}</td></tr><tr><td><b>Bank Balance:</b> ${usd(state.money)}</td></tr></table>`,
          );
        if (action === "cash") {
          if (state.money < car.price) {
            return cantAfford(car.price, `to buy the ${carAgeWord(car)} ${car.color} ${carName(car)}`);
          }
          state.money -= car.price;
        } else {
          const down = Math.round(car.price * 0.1);
          if (state.money < down) {
            return cantAfford(down, `for the 10% down payment on the ${carName(car)}`);
          }
          if (!chance(state.job ? 0.85 : 0.3)) {
            return notice(
              "Loan denied",
              `The bank rejected your car loan application${state.job ? "" : " because you have no income"}.`,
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
          `I bought a ${carDesc(car)} for ${usd(car.price)}${action === "cash" ? "" : " with a car loan"}.`,
        );
        renderStats();
        evWrap.classList.remove("open");
        screen.classList.remove("open");
        notice("Windows down, cruisin'", `You are now the owner of a ${carDesc(car)}.`);
      }),
  );
  evWrap.classList.add("open");
}

// =================================================================================================
// 10. DRIVING LICENSE AND ROAD SIGNS
// =================================================================================================
const ROAD_SIGNS = [
  [1, "No U-Turn", "U-Turns Only", "Magnet Ahead"],
  [2, "Circular Intersection", "Recycling Center", "Merry-Go-Round"],
  [3, "Farm Machinery Crossing", "Tractors Only", "Wild Farmers"],
  [4, "Deer Crossing", "Reindeer Games", "Hunting Season"],
  [5, "Road Narrows", "Hourglass Road", "Bridge Out"],
  [6, "Slippery When Wet", "Drift Zone", "Car Wash Ahead"],
  [7, "No Pedestrians", "No Walking Allowed Ever", "Zombie Zone"],
  [8, "4 Way Stop", "Go 4 Ways", "Square Dance"],
  [9, "Right Lane Ends", "Lanes Get Wiggly", "Pick a Lane"],
  [10, "Signal Ahead", "Christmas Lights", "Rave Ahead"],
  [11, "T Intersection", "Either Way Works", "Wide Load"],
  [12, "Side Road", "Dead End", "Half Plus Sign"],
  [13, "Two Way Traffic", "Elevator Ahead", "Up and Down Hills"],
  [14, "Yield Ahead", "Pizza Slice Zone", "Go Faster"],
  [15, "Divided Highway", "Lava Lamp Lane", "Road Fork Ahead"],
  [16, "Hill Ahead", "Trucks Falling", "Ski Slope"],
  [17, "Snowmobile Crossing", "Jet Ski Crossing", "Santa Crossing"],
  [18, "Sharp Turn", "Go Back", "Pac-Man Ahead"],
  [19, "Y-Intersection", "Why Intersection", "Slingshot Range"],
  [20, "Cattle Crossing", "Burger Ahead", "Cow Tipping Zone"],
  [21, "Truck Crossing", "Moving Day", "Ice Cream Truck"],
  [22, "Added Lane", "Drag Race Lane", "Twin Roads"],
  [23, "No Parking", "No Pirates", "Parking Lot Full"],
  [24, "Route Marker", "Speed Limit 95", "Exit 95"],
  [25, "Playground Ahead", "Seesaw Factory", "Kids Only Road"],
  [26, "Flagger Ahead", "Surrender Zone", "Hitchhikers Ahead"],
  [27, "Fire Station", "Fire Truck Parade", "Ladder Store"],
  [28, "Cross Road", "Hospital Ahead", "Angry Road"],
  [29, "Handicapped Crossing", "Wheelchair Racing", "Office Chair Lane"],
  [30, "Stop", "Slow Down a Bit", "Stop Sign Store"],
];
const honk = () => crimeSnd("Car");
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
    return oldEraNo("driving license");
  }
  if (state.license) {
    return notice("Driving License", "You already have your driving license.", null, true);
  }
  if (state.age < driveAge()) {
    return notice(
      "Driving License",
      `You must be at least ${driveAge()} years old to take the driving test.`,
      null,
      true,
    );
  }
  if (state.prison) {
    return notice("Driving License", "You can't take the driving test from prison.", null, true);
  }
  const retake = state.drivingTries ? rint(4, 9) * 10 : 0;
  honk();
  jCard({
    tag: "License",
    iconSrc: "cars/ui-license-car.png",
    title: "Driving License",
    close: true,
    lead: "Take the driving test today!" + (retake ? `<br><br>Retaking the test costs ${usd(retake)}.` : ""),
    choices: [
      [
        "Take the test",
        () => {
          if (state.money < retake) {
            return notice(
              "Flat broke",
              "You can't afford to retake the driving test.",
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
            tag: "License",
            iconSrc: "cars/ui-license-car.png",
            title: "Driving Test",
            lead: `What does this road sign mean?<div class="sign-q"><img src="cars/signs/${signNum}.png" alt=""></div>`,
            choices: choices.map((answer) => [
              answer,
              () => {
                if (answer === correct) {
                  state.license = true;
                  honk();
                  say("I passed my driving test!");
                  return notice(
                    "Done & done",
                    "You passed your driving test!",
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
                say("I failed my driving test.");
                notice("Failed", `You failed your driving test! That sign means "${correct}".`, null, true);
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
    say(`My ${parentWord} bought me a ${carDesc(car)}.`);
    notice("New whip", `Your ${parentWord} bought you the ${carDesc(car)}.`);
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
    lead: `Now that you've passed your driving test, your ${parentWord} wants to buy you a ${carDesc(offer)}.<br><br>How will you react?`,
    choices: [
      [
        "Accept it gratefully",
        () => {
          shiftRel(rint(4, 8));
          receiveCar(offer);
        },
      ],
      [
        "Turn it down",
        () => {
          shiftRel(-rint(2, 6));
          say(`I turned down the ${carName(offer)} my ${parentWord} wanted to buy me.`);
          notice(
            "No thanks",
            `You told your ${parentWord} you didn't want the ${carName(offer)}. ${pronounCap} looked a little hurt.`,
          );
        },
      ],
      [
        "Ask for a more expensive car",
        () => {
          const odds = Math.min(0.75, 0.1 + (giver.rel - 50) / 200 + Math.min(0.4, wealth / 600000));
          if (chance(odds)) {
            const pricier = giftCar((budget * rint(18, 30)) / 10, 0.55);
            shiftRel(-rint(0, 3));
            if (pricier.price > offer.price) {
              say(`I talked my ${parentWord} into a pricier car.`);
              return receiveCar(pricier);
            }
          }
          shiftRel(-rint(8, 15));
          if (chance(0.5)) {
            say(
              `My ${parentWord} was offended when I asked for a more expensive car and took back the offer.`,
            );
            return notice(
              "Spoiled brat",
              `Your ${parentWord} was offended that you asked for something more expensive. ${pronounCap} decided not to buy you a car at all.`,
            );
          }
          say(`My ${parentWord} refused to buy me a more expensive car.`);
          notice(
            "Ungrateful",
            `Your ${parentWord} refused to spend more money on you. ${pronounCap} bought you the ${carName(offer)} anyway, but ${pronoun} is not happy about it.`,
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
  "a famous author",
  "a retired dentist",
  "a college student",
  "a used car dealer",
  "a soccer mom",
  "a pizza delivery guy",
  "a nervous teenager",
  "a wealthy collector",
  "a local pastor",
  "a construction worker",
  "a TikTok influencer",
  "a grumpy grandpa",
  "an Uber driver",
  "a real estate agent",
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Car</div>\n      <h4><img src="${carImg(car)}" alt="" style="width:34px;height:auto"><span>${carName(car)}</span></h4>\n      <div class="lead">Try to sell your ${car.color} ${carName(car)} today!</div>\n      <table class="jc"><tbody><tr><td><b>Age:</b> ${car.age === 0 ? "Brand new" : `${car.age} Year${car.age > 1 ? "s" : ""}`}</td></tr><tr><td><b>Estimated Value:</b> ${usd(value)}</td></tr></tbody></table>\n      <div class="ev-bars"><b>Condition</b><i><u style="width:${Math.max(3, car.cond)}%;background:${barCol(car.cond)}"></u></i></div>\n      <label class="hr-lab">Pick your list price:</label>\n      <div class="hr-sel"><select id="carList">${prices.map((price) => `<option value="${price}"${price === prices[3] ? " selected" : ""}>${usd(price)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" data-s="ad">Post an ad online</button><button class="jm-apply ev-btn" data-s="black">Sell it on the black market</button></div>`;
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
          say(`I sold my ${car.color} ${carName(car)} on the black market for ${usd(blackPrice)}.`);
          return notice(
            "Done deal",
            `You sold your ${car.color} ${carName(car)} on the black market for ${usd(blackPrice)}.`,
          );
        }
        const ratio = askPrice / value;
        const buyer = pickR(CAR_BUYERS);
        const possessive = chance(0.5) ? "his" : "her";
        say(`I posted an ad to sell my ${car.color} ${carName(car)} for ${usd(askPrice)}.`);
        if (!chance(Math.max(0.08, Math.min(0.95, 1.45 - ratio)))) {
          return notice(
            "No bites",
            `Nobody responded to your ad for the ${carName(car)}${ratio > 1.15 ? `. ${usd(askPrice)} might be too much` : ""}.`,
          );
        }
        if (chance(0.3 / Math.max(0.6, ratio))) {
          removeCar(car);
          state.money += askPrice;
          renderStats();
          chaChing();
          say(`I sold my ${car.color} ${carName(car)} to ${buyer} for ${usd(askPrice)}.`);
          return notice(
            "Done deal",
            `You sold your ${car.color} ${carName(car)} to ${buyer} for ${usd(askPrice)}.`,
          );
        }
        const offerPrice = Math.round((askPrice * (0.72 + Math.random() * 0.2)) / 100) * 100;
        jCard({
          tag: "Car",
          iconSrc: carImg(car),
          title: "Offer",
          surprise: true,
          lead: `${buyer[0].toUpperCase() + buyer.slice(1)} has offered you ${usd(offerPrice)} for your ${carName(car)}.<br><br>What will you do?`,
          rows: [
            ["Offer", usd(offerPrice)],
            ["List Price", usd(askPrice)],
          ],
          choices: [
            [
              `Take ${possessive} offer`,
              () => {
                removeCar(car);
                state.money += offerPrice;
                renderStats();
                chaChing();
                say(`I sold my ${car.color} ${carName(car)} to ${buyer} for ${usd(offerPrice)}.`);
                notice(
                  "Done deal",
                  `You sold your ${car.color} ${carName(car)} to ${buyer} for ${usd(offerPrice)}.`,
                );
              },
            ],
            [
              `Insist on ${usd(askPrice)}`,
              () => {
                if (chance(Math.max(0.15, 0.65 - (ratio - 1) * 1.2))) {
                  removeCar(car);
                  state.money += askPrice;
                  renderStats();
                  chaChing();
                  say(`I insisted on ${usd(askPrice)} for my ${carName(car)}, and ${buyer} agreed!`);
                  return notice(
                    "Done deal",
                    `${buyer[0].toUpperCase() + buyer.slice(1)} agreed to pay your asking price! You sold your ${car.color} ${carName(car)} for ${usd(askPrice)}.`,
                  );
                }
                say(`I insisted on ${usd(askPrice)} for my ${carName(car)}, but ${buyer} walked away.`);
                notice(
                  "No deal",
                  `You insisted on ${usd(askPrice)}, but ${buyer} walked away from the deal.`,
                );
              },
            ],
            [
              "Never mind, keep it",
              () => {
                say(`I decided to keep my ${carName(car)}.`);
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
    `<div class="row${locked ? " dis locked" : ""}" data-ca="${action}"><img src="${img}"><div class="t"><b>${title}</b><span>${sub}</span></div>${locked ? "" : arrow}</div>`;
  sList.innerHTML = `<div class="row" data-ca="view"><img src="${carImg(car)}"><div class="t"><b>${carName(car)}</b><span>View your ${car.age === 0 ? "brand new" : `${car.age}-year old`} ${CAR_TYPE_NAME[car.type].toLowerCase()}</span></div>${DOTS}</div><div class="sec">Activities</div>${activityRow("cars/ui-sign-litter.png", "Abandon", "Leave it somewhere", "abandon")}${activityRow("cars/ui-drive-car.png", "Drive", "Take it out for a spin", "drive")}${activityRow("cars/ui-tire.png", "Garage", "Store it in your race car garage", "garage", '<img class="seal" src="cars/ui-tableRacingSeal.png" alt="">')}${activityRow("cars/ui-gift.png", "Gift", "Give it to someone", "gift")}${activityRow("cars/ui-mechanic.png", "Maintenance", "Schedule maintenance", "fix")}${activityRow("cars/ui-money-bag.png", "Pay Off", "Pay off your loan", "payoff", DOTS, !car.loanYears)}${activityRow("cars/ui-tools.png", "Repair", "Repair it", "repair")}${activityRow("cars/ui-hand-waving.png", "Sell", "Sell it", "sell")}${activityRow("cars/ui-magnet.png", "Scrap", "Scrap it", "scrap")}`;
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
              "Abandoned",
              `You left your ${carDesc(car)} on the side of the road.`,
              `I abandoned my ${car.color} ${carName(car)}.`,
            );
          }
          if (action === "drive") {
            if (state.license || car.stolen) {
              if (car.driven === state.age) {
                return finish("Drive", `You already took your ${carName(car)} for a drive this year.`);
              } else {
                car.driven = state.age;
                car.cond = Math.max(0, car.cond - rint(0, 2));
                state.stats.Happiness = clamp(state.stats.Happiness + rint(3, 7));
                honk();
                return finish(
                  "Drive",
                  `You took your ${carName(car)} out for a spin. ${pickR(["The open road felt amazing.", "You blasted your favorite songs the whole way.", "You cruised around town with the windows down."])}`,
                  `I took my ${carName(car)} for a drive.`,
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
                tag: "Car",
                iconSrc: carImg(car),
                title: "Gift",
                close: true,
                lead: `Who will you give your ${carName(car)} to?`,
                choices: people.map((person) => [
                  `${person.name.split(" ")[0]} (${person.title})`,
                  () => {
                    removeCar(car);
                    finish(
                      "Generous",
                      `You gave your ${carDesc(car)} to ${person.rel}, ${person.name.split(" ")[0]}. ${person.g === "f" ? "She" : "He"} loved it!`,
                      `I gave my ${car.color} ${carName(car)} to ${person.rel.replace("your ", "my ")}, ${person.name.split(" ")[0]}.`,
                    );
                  },
                ]),
              });
            } else {
              return notice("Gift", "There is nobody to give your car to.", null, true);
            }
          }
          if (action === "fix") {
            const fee = Math.max(150, Math.round(car.base * 0.02));
            if (car.cond >= 100) {
              return notice(
                "Maintenance",
                `Your ${carName(car)} is already in perfect condition.`,
                null,
                true,
              );
            } else if (state.money < fee) {
              return notice(
                "Not enough",
                `You need ${usd(fee)} to get your ${carName(car)} serviced.`,
                null,
                true,
                brokeRows(fee),
              );
            } else {
              state.money -= fee;
              car.cond = Math.min(100, car.cond + rint(10, 20));
              return finish(
                "Maintenance",
                `The mechanic serviced your ${carName(car)} for ${usd(fee)}.`,
                `I paid ${usd(fee)} to get my ${carName(car)} serviced.`,
              );
            }
          }
          if (action === "repair") {
            const fee = Math.max(400, Math.round((car.base * (100 - car.cond)) / 1000));
            if (car.cond >= 100) {
              return notice("Repair", `Your ${carName(car)} doesn't need any repairs.`, null, true);
            } else if (state.money < fee) {
              return notice(
                "Not enough",
                `You need ${usd(fee)} to repair your ${carName(car)}.`,
                null,
                true,
                brokeRows(fee),
              );
            } else {
              state.money -= fee;
              car.cond = 100;
              return finish(
                "Good as new",
                `The body shop fully repaired your ${carName(car)} for ${usd(fee)}.`,
                `I paid ${usd(fee)} to repair my ${carName(car)}.`,
              );
            }
          }
          if (action === "payoff") {
            const total = car.loanPay * 12 * car.loanYears;
            if (state.money < total) {
              return notice(
                "Not enough",
                "You don't have enough money to pay off your car loan.",
                null,
                true,
                brokeRows(total),
              );
            } else {
              state.money -= total;
              car.loanYears = 0;
              return finish(
                "Paid off",
                `You paid off the ${usd(total)} left on your ${carName(car)} loan!`,
                `I paid off my ${carName(car)} loan.`,
              );
            }
          }
          if (action === "scrap") {
            return iosConfirm("Scrap it", `Scrap your ${carName(car)} for parts?`, () => {
              const payout = Math.max(100, Math.round((carValue(car) * 0.08) / 10) * 10);
              removeCar(car);
              state.money += payout;
              finish(
                "Scrapped",
                `The scrapyard paid you ${usd(payout)} for your ${carDesc(car)}.`,
                `I scrapped my ${car.color} ${carName(car)} for ${usd(payout)}.`,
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
  ev.innerHTML = `\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Property</div>\n      <h4><img src="houses/${house.sprite}.png" alt=""><span>${house.title || house.name}</span></h4>\n      <div class="lead">${owned ? `Your ${house.br}br/${house.ba}ba ${house.name.toLowerCase()}.` : `Buy this ${house.br}br/${house.ba}ba ${house.name.toLowerCase()} today!`}</div>\n      <table><tbody>\n        <tr><td><b>${owned ? "Value" : "Price"}:</b> ${usd(owned ? value : house.price)}</td></tr>\n        <tr><td><b>Address:</b> ${house.addr}</td></tr>\n        <tr><td><b>Size:</b> ${house.br}br/${house.ba}ba</td></tr>\n        <tr><td><b>Age:</b> ${house.built} Years</td></tr>\n        <tr><td><b>Monthly Expense:</b> ${usd(house.expense)}</td></tr>\n        <tr><td><b>Monthly Mortgage:</b> ${owned ? (house.yearsLeft ? `${usd(house.mortgage)} (${house.yearsLeft} yrs left)` : "Paid off") : usd(house.mortgage)}</td></tr>\n      </tbody></table>\n      <div class="ev-bars"><b>Condition</b><i><u class="${house.cond < 50 ? "o" : ""}" style="width:${house.cond}%"></u></i></div>\n      ${owned ? `<button class="jm-apply ev-btn" data-p="sell">${house.forSale ? `Listed for ${usd(house.forSale.price)}` : "Sell it"}</button>` : '<button class="jm-apply ev-btn" data-p="mortgage">Apply for a mortgage</button><button class="jm-apply ev-btn" data-p="cash">Buy it with cash</button>'}`;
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
          return show("Too Young", "You must be at least 18 to buy property.");
        }
        if (action === "mortgage" && isOldEra() && house.price < eraCash(300)) {
          return show(
            "No Mortgage",
            "No bank will lend money on a place this cheap. You will have to pay cash.",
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
                "Insufficient Funds",
                `You need ${usd(house.price)} to buy this ${house.name.toLowerCase()} with cash.`,
              );
            }
            state.money -= house.price;
            house.yearsLeft = 0;
          } else {
            const down = Math.round(house.price * 0.2);
            if (state.money < down) {
              return show("Insufficient Funds", `You need ${usd(down)} for the 20% down payment.`);
            }
            if (!chance(state.job ? 0.8 : 0.3)) {
              return show(
                "Mortgage Denied",
                `The bank rejected your mortgage application${state.job ? "" : " because you have no income"}.`,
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
            `<p>I bought a ${house.name.toLowerCase()} at ${house.addr} for ${usd(house.price)}${action === "cash" ? "" : " with a mortgage"}.</p>`,
          );
          renderStats();
          screen.classList.remove("open");
          setTimeout(
            () =>
              notice(
                "Congratulations!",
                `You bought a ${house.name.toLowerCase()} at ${house.addr}!`,
                typeof callback == "function" ? callback : null,
                true,
              ),
            350,
          );
          if (house.price >= 10000000 && !achSeen.has("Real Estate Tycoon")) {
            setTimeout(() => showAchievement("Real Estate Tycoon", "Purchase real estate worth $10m"), 900);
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
    say(`Keeping up my lifestyle cost me ${usd(cost)} this year (staff, security, memberships).`);
    renderStats();
  }
});

// =================================================================================================
// 15. PROFILES OF PEOPLE
// =================================================================================================
// [job title, workplace name endings]; a job reads like "Nurse at Smith Medical Center".
const PROF_JOBS = [
  ["Store Manager", ["Brothers Jewelers", "Supermarket", "Department Store", "Hardware"]],
  ["Accountant", ["& Associates", "Group", "Accounting"]],
  ["Nurse", ["General Hospital", "Medical Center", "Clinic"]],
  ["Teacher", ["Elementary School", "High School", "Academy"]],
  ["Electrician", ["Electric", "& Sons"]],
  ["Plumber", ["Plumbing", "& Sons"]],
  ["Mechanic", ["Motors", "Auto Repair"]],
  ["Software Developer", ["Technologies", "Software", "Labs"]],
  ["Cashier", ["Supermarket", "Grocery", "Pharmacy"]],
  ["Chef", ["Bistro", "Steakhouse", "Trattoria"]],
  ["Police Officer", ["Police Department"]],
  ["Firefighter", ["Fire Department"]],
  ["Dentist", ["Dental"]],
  ["Lawyer", ["Law Firm", "& Partners"]],
  ["Real Estate Agent", ["Realty"]],
  ["Truck Driver", ["Logistics", "Freight"]],
  ["Hairstylist", ["Salon"]],
  ["Barista", ["Café", "Coffee Co."]],
  ["Pharmacist", ["Pharmacy"]],
  ["Architect", ["Architects", "Design Studio"]],
  ["Bank Teller", ["Bank", "Savings & Loan"]],
  ["Construction Worker", ["Construction", "Builders"]],
  ["Marketing Manager", ["Media", "Group", "Advertising"]],
  ["Receptionist", ["Hotel", "Dental", "Law Firm"]],
  ["Doctor", ["General Hospital", "Medical Center"]],
  ["Janitor", ["Elementary School", "Office Park", "Mall"]],
  ["Pilot", ["Airlines"]],
  ["Graphic Designer", ["Design Studio", "Media"]],
  ["Baker", ["Bakery", "& Sons"]],
  ["Librarian", ["Public Library"]],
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
    ? "None"
    : age < 11
      ? "Elementary School"
      : age < 14
        ? "Middle School"
        : age < 18
          ? "High School"
          : pickR([
              "Secondary School",
              "Secondary School",
              "Secondary School",
              "University",
              "University",
              "Graduate School",
              "None",
            ]);
const jobFor = (age) =>
  age < 5
    ? "None"
    : age < 18
      ? "Student"
      : age >= 65
        ? "Retired"
        : chance(0.85)
          ? (([title, places]) => `${title} at ${any(LAST)} ${pickR(places)}`)(pickR(PROF_JOBS))
          : "Unemployed";
const oldClassOf = (person) =>
  state.parents.includes(person) || (state.family || []).includes(person)
    ? state.famClass || "poor"
    : (person.famClass ||= pickR(["poor", "poor", "poor", "middle", "middle", "rich"]));
const oldJobFor = (person, age) =>
  age < 8
    ? "None"
    : age < 14
      ? oldClassOf(person) === "poor"
        ? pickR(["Chimney Sweep", "Farm Hand", "Factory Worker", "None"])
        : "Student"
      : age >= 70
        ? "Retired"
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
          ? "University"
          : oldClassOf(person) === "middle"
            ? "Grammar School"
            : "None",
      job: oldJobFor(person, age),
      marital:
        age < 18
          ? "Single"
          : chance(0.75)
            ? `Married to ${uname((person.gender || person.g) === "f" ? "m" : "f")} ${any(LAST)}`
            : "Single",
      old: true,
    };
  }
  if (person.prof && person.prof.old) {
    if (age < 14 || person.prof.job === "None" || person.prof.job === "Student") {
      person.prof.job = oldJobFor(person, age);
    } else if (age >= 70 && person.prof.job !== "Retired" && !person.royal && chance(0.4)) {
      person.prof.job = "Retired";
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
      marital: person.marital || (age < 18 ? "Single" : state.spouse === person ? "Married" : "Single"),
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
          ? "Single"
          : chance(age >= 30 ? 0.6 : 0.3)
            ? `Married to ${uname(otherGender)} ${any(LAST)}`
            : age >= 70 && chance(0.4)
              ? "Widowed"
              : chance(0.2)
                ? "Divorced"
                : "Single",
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
    person.prof.job = "Retired";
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
  "Craziness",
  "Fertility",
  "Happiness",
  "Health",
  "Looks",
  "Sexuality",
  "Smarts",
  "Willpower",
];
const PARENT_GOD_ATTRS = [
  "Craziness",
  "Fertility",
  "Generosity",
  "Happiness",
  "Health",
  "Looks",
  "Sexuality",
  "Smarts",
  "Wealth",
  "Willpower",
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
  person.sexuality ??= "Straight";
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
        say(`I'm not sure what's gotten into my ${role.toLowerCase()} lately.`);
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
      ? `Married to ${stepparent.first} ${stepparent.last}`
      : state.pm && state.pm.status === "divorced"
        ? "Divorced"
        : otherParent && !otherParent.dead
          ? `Married to ${relName(otherParent, SURNAME)}`
          : otherParent
            ? "Widowed"
            : prof.marital;
  }
  if (/stepparent$/.test(person.kind)) {
    marital =
      person.kind === "stepparent"
        ? `Married to ${(state.parents.find((parent) => parent.role === person.of) || {}).first || "your parent"} ${SURNAME}`
        : "Divorced";
  }
  if ((state.lovers || []).includes(person)) {
    const playerName = `${state.first} ${SURNAME}`;
    marital = person.married
      ? `Married to ${playerName}`
      : person.bride
        ? `Engaged to ${playerName}`
        : `Dating ${playerName}`;
  }
  const bar = (label, value) =>
    `<b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i>`;
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${who}</span><span class="kind">${kind}</span></div>\n      <h4><img src="act/profile.png"><span>Profile</span></h4>\n      <table class="prof"><tbody>\n        ${person.royal ? `<tr><td><b>Name:</b> ${person.first} ${state.parents.includes(person) ? SURNAME : person.last}</td></tr><tr><td><b>Title:</b> ${person.royal.title}</td></tr>` : ""}\n        <tr><td><b>Relationship:</b> ${kind}</td></tr><tr><td><b>Age:</b> ${age}</td></tr>\n        <tr><td><b>Marital Status:</b> ${marital}</td></tr><tr><td><b>Education:</b> ${prof.edu}</td></tr>\n        <tr><td><b>Occupation:</b> ${person.celeb ? person.celeb.career : prof.job}</td></tr>${person.celeb ? `<tr><td><b>Famous:</b> ${person.celeb.career} · Fame ${person.celeb.level}% · ${ftFmt(person.celeb.fans)} followers</td></tr>` : ""}${mods.showMoney ? `<tr><td><b>Money:</b> ${usd(prof.money)}</td></tr>` : ""}</tbody></table>\n      <div class="ev-bars">${bar("Relationship", person.rel)}${person.kindness != null ? bar("Kindness", person.kindness) : bar("Religiousness", prof.relig) + bar("Generosity", prof.gen)}${bar("Money", moneyPct(prof.money))}</div>`;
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
    affordable.length ? pickR(affordable) : ["house18", "Practical Studio", 38000, 1],
  );
  if (!affordable.length) {
    listing.name = "Practical Studio";
    listing.br = 1;
    listing.ba = 1;
  }
  listing.yearsLeft = 0;
  const houseLabel = `${listing.br}br/${listing.ba}ba ${listing.name.toLowerCase()}`;
  queuePopup(() =>
    openEvent({
      kind: "Parents",
      make: () => ({
        plain: true,
        iconSrc: `houses/${listing.sprite}.png`,
        title: listing.name,
        feedback: true,
        desc: `Now that you have a job, your parents want to buy you a ${houseLabel}.<br><br>How will you react?`,
        table: [
          ["Address", listing.addr],
          ["Size", `${listing.br}br/${listing.ba}ba`],
          ["Age", `${listing.built} Years`],
          ["Monthly Expense", usd(listing.expense)],
        ],
        bars: [["Condition", listing.cond]],
        choices: [
          [
            "Accept it gratefully",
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
                `My parents bought me a ${houseLabel} at ${listing.addr}.`,
              );
            },
          ],
          [
            "Turn it down",
            () => {
              fond.forEach((parent) => (parent.rel = clamp(parent.rel - rint(1, 4))));
              return `I turned down my parents' offer to buy me a ${listing.name.toLowerCase()}.`;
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
    return notice("Will & Testament", "You're too young to write a will.", null, true);
  }
  const children = (state.family || []).filter((kid) => kid.kind === "child" && !kid.dead);
  const people = [
    ...(state.spouse && !state.spouse.dead ? [`${state.spouse.first} ${state.spouse.last} (Spouse)`] : []),
    ...children.map((kid) => `${kid.first} ${kid.last} (${kid.g === "m" ? "Son" : "Daughter"})`),
  ];
  const options = [
    ["none", "Nobody (the state takes it)"],
    ["split", "Split evenly among my children"],
    ["charity", "Charity"],
    ["animal", "Animal Shelter"],
    ["university", "University"],
    ["church", "Church"],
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
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="jm-tag" style="margin-top:12px">Legal</div>\n      <h4><img src="act/will.png" alt=""><span>Will &amp; Testament</span></h4>\n      <div class="lead">Leave your money and property to family, charity, an organization, split it, or leave it to nobody.</div>\n      <table><tbody><tr><td style="text-align:center;padding-left:0"><b>Name:</b> ${playerName}</td></tr>\n        <tr><td style="text-align:center;padding-left:0"><b>Net Worth:</b> ${usd(netWorth())}</td></tr></tbody></table>\n      <label class="hr-lab">Pick your beneficiaries:</label>\n      <div class="hr-sel"><select id="willWho">${options.map(([value, text]) => `<option value="${value}"${current === value ? " selected" : ""}>${text}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="willGo">Execute will</button>`;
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
        return notice("No children", "You don't have any children to split your estate between.", null, true);
      }
      plan = {
        mode: "split",
        key,
        label: "my children, split evenly",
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
            animal: "the animal shelter",
            university: "the university",
            church: "the church",
          }[key] || key,
      };
    }
    close();
    state.willPlan = plan;
    state.will = plan.mode === "one" ? plan.name : plan.label;
    say(`I executed my will, leaving my estate to ${plan.label}.`);
    notice("Will & Testament", `You executed your will. When you die, your estate will go to ${plan.label}.`);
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
