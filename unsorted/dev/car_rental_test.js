// car_rental_test.js (vm, sin jsdom) - Car Rental System pack
// Run from unsorted/: node dev/car_rental_test.js | grep -i "FAIL\|TODO\|FALLAS"
const path = require("path");
const vm = require("vm");
const fs = require("fs");
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const read = (f) => fs.readFileSync(path.join(__dirname, "..", "..", "mod", "content-packs", f), "utf8");

function makeSandbox() {
  const notes = [];
  const w = {
    console, JSON, Object, Array, String, Number, Boolean, Date, isNaN, Map, Set, Promise,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    confirm: () => true,
  };
  w.window = w;
  w.state = {
    age: 30, birthYear: 1995, money: 1000000, dead: false, prison: false, license: true, country: "us",
    weekNo: { age: 30, n: 10 },
    stats: { Happiness: 60, Health: 80, Looks: 70 },
    cars: [{ make: "Honda", model: "Civic", type: "sedan", color: "white", sprite: "honda-01-civic-white", base: 24500, price: 24500, cond: 100, age: 0 }],
    carRentals: null,
  };
  w.CARS = [
    ["Toyota", "Corolla", "sedan", 22500, "toyota-02-corolla-gray", "gray"],
    ["Honda", "Civic", "sedan", 24500, "honda-01-civic-white", "white"],
    ["Toyota", "RAV4", "suv", 30000, "toyota-03-rav4-white", "white"],
    ["Ford", "Mustang", "convertible", 33000, "honda-09-s2000-blue", "blue"],
    ["Porsche", "911", "coupe", 125000, "exotic-08-gt3rs-white", "white"],
    ["Mercedes-Benz", "S-Class", "sedan", 120000, "mercedes-07-s-class-black", "black"],
    ["Lamborghini", "Urus", "suv", 240000, "exotic-01-urus-green", "green"],
  ];
  w.CITIES = { us: ["New York", "Los Angeles"], gb: ["London", "Manchester"], ae: ["Dubai"] };
  w.cname = (code) => ({ us: "United States", gb: "United Kingdom", ae: "United Arab Emirates" }[code] || code);
  w.CAR_TYPE_NAME = { sedan: "Sedan", suv: "SUV", coupe: "Coupe", hatchback: "Hatchback", convertible: "Convertible" };
  w.usd = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  w.renderStats = () => {};
  w.play = () => {};
  w.say = () => {};
  w.notice = (t, m, cb) => { notes.push([t, m]); if (typeof cb === "function") cb(); };
  w.iosConfirm = (t, m, fn) => { fn && fn(); };
  w.jCard = () => {};
  w.CHEV = ""; w.DOTS = ""; w.BACK_ICON = ""; w.SURNAME = "Tester";
  w.sList = { innerHTML: "", scrollTop: 0, querySelectorAll: () => [], insertAdjacentHTML: () => {} };
  w.sTitle = { textContent: "" };
  w.sSub = { style: {} };
  w.sBack = { innerHTML: "", onclick: null };
  w.screen = { classList: { add() {}, remove() {}, contains: () => false } };
  w.openActivities = () => {};
  w.document = {
    getElementById: (id) => (id === "ageBtn" ? { addEventListener: () => {} } : null),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, classList: { add() {} }, append() {}, remove() {} }),
    body: { appendChild() {} },
  };
  const ctx = vm.createContext(w);
  vm.runInContext(read("car-rental.js"), ctx, { filename: "car-rental.js" });
  return { w, ctx, notes };
}

const A = makeSandbox();
const R = A.ctx.FL_CAR_RENTAL;
ok(!!R, "FL_CAR_RENTAL exposed");
if (R) {
  ok(R.COMPANIES.length === 4, "4 rental companies");
  ok(R.CATS.length === 5, "5 rental categories");
  ok(R.CATS.every((c) => R.categoryCars(c.id).length > 0), "every category has cars");
  const company = R.COMPANY_BY.atlas;
  const car = R.categoryCars("economy")[0];
  const q = R.quote(company, car, "economy", 7, "basic", "full");
  ok(q.daily > 0 && q.deposit > 0 && q.due === q.total + q.deposit, "quote has daily, deposit and total");
  ok(q.mileageLimit === 7 * 180, "weekly mileage limit");
  const before = A.w.state.money;
  const rental = R.rent(company, car, "economy", 7, "basic", "full");
  ok(!!rental && A.w.state.money === before - q.due, "renting deducts fee and deposit");
  const inv = A.w.state.cars.find((c) => c.rentalId === rental.id);
  ok(!!inv && inv.rentalCompany === "Atlas Drive", "rented car is in the inventory and marked");
  ok(R.activeRentals().length === 1 && R.activeRentals()[0].daysLeft === 7, "active rental has 7 days left");
  const miles = R.drive(inv);
  ok(miles > 0 && inv.rentalMiles === miles, "driving adds rental miles");
  const dueBefore = rental.dueAbs, moneyBefore = A.w.state.money;
  R.extendRental(rental, 7);
  ok(rental.dueAbs === dueBefore + 7 && A.w.state.money === moneyBefore - rental.daily * 7, "extending adds days and charges");
  const ret = R.returnRental(rental);
  ok(!!ret && !A.w.state.cars.some((c) => c.rentalId === rental.id), "return removes the rented car from inventory");
  ok(R.activeRentals().length === 0 && R.S().history[0].status === "returned", "return closes the rental and records history");
  ok(ret.refund > 0, "early return refunds part of the deposit or unused days");
  const late = R.rent(company, car, "economy", 1, "none", "full");
  A.w.state.age += 1;
  const lateRet = R.returnRental(late);
  ok(!!lateRet && lateRet.lateDays > 0 && lateRet.lateFee > 0, "late return charges a late fee");
  A.w.state.age = 30;
  A.w.state.weekNo = { age: 30, n: 10 };
  A.w.state.license = false;
  const noLic = R.canRent(company, car, "economy", 7, "basic", "full");
  ok(!noLic.ok && /license/i.test(noLic.reason), "license is required");
  A.w.state.license = true;
  A.w.state.age = 15;
  const tooYoung = R.canRent(company, car, "economy", 7, "basic", "full");
  ok(!tooYoung.ok && /16/.test(tooYoung.reason), "minimum driving age is enforced");
  A.w.state.age = 30;
  A.w.state.money = 0;
  const noMoney = R.canRent(company, car, "economy", 7, "basic", "full");
  ok(!noMoney.ok && /need/i.test(noMoney.reason), "funds are required");
  A.w.state.money = 1000000;
  const luxuryCar = R.categoryCars("luxury")[0];
  A.w.state.age = 24;
  const premium = R.canRent(R.COMPANY_BY.prestige, luxuryCar, "luxury", 7, "full", "full");
  ok(!premium.ok && /25/.test(premium.reason), "premium rentals need age 25");
  A.w.state.age = 30;
  const r2 = R.rent(company, car, "economy", 3, "basic", "full");
  const inv2 = A.w.state.cars.find((c) => c.rentalId === r2.id);
  R.openActive();
  ok(/ACTIVE RENTALS/.test(A.w.sTitle.textContent) && /days left/.test(A.w.sList.innerHTML), "active rentals render");
  R.openRental(r2.id);
  ok(/RENTED/.test(A.w.sList.innerHTML) && /Return rental/.test(A.w.sList.innerHTML), "rental detail renders with return action");
  inv2.rentalFuelLevel = 50;
  R.refuel(r2);
  ok(inv2.rentalFuelLevel === 100, "refuel fills the tank");
  R.returnCar(inv2);
  ok(!A.w.state.cars.some((c) => c.rentalId === r2.id), "returnCar removes the inventory car");
  R.openHub();
  ok(/CAR RENTAL/.test(A.w.sTitle.textContent) && /Rent a car/.test(A.w.sList.innerHTML), "hub renders");
  R.openCompanies();
  ok(/RENTAL COMPANIES/.test(A.w.sTitle.textContent) && /Atlas Drive/.test(A.w.sList.innerHTML), "companies render");
  R.openCompany("atlas");
  ok(/Economy/.test(A.w.sList.innerHTML) && /SUVs/.test(A.w.sList.innerHTML), "company categories render");
  R.openCategory("atlas", "economy");
  ok(/available/.test(A.w.sList.innerHTML), "category cars render with stock");
  R.openCarView("atlas", "economy", car.id);
  ok(/Rent this car|Cannot rent/.test(A.w.sList.innerHTML), "car quote renders");
  R.openLocations();
  ok(/PICKUP LOCATION/.test(A.w.sTitle.textContent) && /United States/.test(A.w.sList.innerHTML), "locations render");
  R.openHistory();
  ok(/RENTAL HISTORY/.test(A.w.sTitle.textContent), "history renders");
  R.openRequirements();
  ok(/RENTAL REQUIREMENTS/.test(A.w.sTitle.textContent) && /Late return/.test(A.w.sList.innerHTML), "requirements render");
}
if (fails) {
  console.log("FALLAS " + fails);
  process.exit(1);
}
console.log("TODO OK car_rental");
