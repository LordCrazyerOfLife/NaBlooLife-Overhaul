/* [mod] Car Rental System (car-rental.js)
 * Activities > Car Rental:
 *  - Rental companies in different cities and countries.
 *  - Economy, SUV, sedan, sports and luxury cars.
 *  - Rent by day, week or month; pick pickup and return locations.
 *  - Pay the rental fee and a deposit; extend, refuel or return early/late.
 *  - Late fees, mileage limits, insurance, fuel policies, stock and history.
 *  - Rented cars go into state.cars with rental:true so the Garage and Assets
 *    screens show them as RENTED, not owned.
 *
 * State: state.carRentals (per life, saved with saveLife).
 * Exposed: window.FL_CAR_RENTAL for debug and tests.
 */
(() => {
  "use strict";
  if (window.FL_CAR_RENTAL) return;

  const money = (n) => (typeof usd === "function" ? usd(Math.round(Number(n) || 0)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US"));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const snd = (n) => { try { if (typeof play === "function") play(n); } catch {} };
  const refresh = () => { try { if (typeof renderStats === "function") renderStats(); } catch {} };
  const note = (t, m, cb) => {
    try {
      if (typeof notice === "function") return notice(t, m, cb || null, true);
    } catch {}
    cb && cb();
  };
  const confirmAsk = (t, m, fn) => {
    try {
      if (typeof iosConfirm === "function") return iosConfirm(t, m, fn);
    } catch {}
    if (window.confirm(m)) fn();
  };
  const yearNow = () => (state.birthYear || 2026) + (state.age || 0);
  const countryName = (code) => {
    try {
      return typeof cname === "function" ? cname(code) : String(code || "").toUpperCase();
    } catch {
      return String(code || "").toUpperCase();
    }
  };
  const cityList = (code) => {
    const list = window.CITIES && CITIES[code];
    return Array.isArray(list) && list.length ? list : ["Downtown", "Airport", "Central Station", "Harbor"];
  };
  const firstCity = (code) => cityList(code)[0] || "Downtown";
  const currentAbs = () => {
    const w = state.weekNo && state.weekNo.age === state.age ? Number(state.weekNo.n) || 0 : 0;
    return (Number(state.age) || 0) * 365 + w * 7;
  };
  const dateLabel = (abs) => {
    const year = (state.birthYear || 2026) + Math.floor(abs / 365);
    const week = Math.floor((abs % 365) / 7) + 1;
    return `Year ${year} · week ${week}`;
  };
  const driveAge = () => ({ us: 16, ca: 16, nz: 16, pr: 16, gb: 17, ie: 17, au: 17, sv: 15 }[state.country] || 16);
  const hasLicense = () => {
    if (state.license) return true;
    try {
      return !!(window.FL_LICENSES && typeof FL_LICENSES.has === "function" && FL_LICENSES.has("car"));
    } catch {
      return false;
    }
  };

  // ------------------------------------------------------------------ catalog
  const FALLBACK_CARS = [
    ["Toyota", "Corolla", "sedan", 22500, "toyota-02-corolla-gray", "gray"],
    ["Honda", "Civic", "sedan", 24500, "honda-01-civic-white", "white"],
    ["Toyota", "RAV4", "suv", 30000, "toyota-03-rav4-white", "white"],
    ["Ford", "Explorer", "suv", 40000, "honda-06-pilot-black", "black"],
    ["Ford", "Mustang", "convertible", 33000, "honda-09-s2000-blue", "blue"],
    ["Porsche", "911", "coupe", 125000, "exotic-08-gt3rs-white", "white"],
    ["Mercedes-Benz", "S-Class", "sedan", 120000, "mercedes-07-s-class-black", "black"],
    ["Lamborghini", "Urus", "suv", 240000, "exotic-01-urus-green", "green"],
  ];
  const allCars = () =>
    (Array.isArray(window.CARS) && window.CARS.length ? window.CARS : FALLBACK_CARS).map((c, i) => ({
      id: i,
      make: c[0],
      model: c[1],
      type: c[2],
      price: Math.max(5000, Number(c[3]) || 20000),
      sprite: c[4] || "",
      color: c[5] || "black",
    }));
  const carImg = (c) => (c && c.sprite ? `cars/${c.sprite}.png` : `cars/${(c && c.type) || "sedan"}-${(c && c.color) || "black"}.png`);
  const CATS = [
    { id: "economy", name: "Economy", icon: "cars/ui-car-side.png", types: ["hatchback", "sedan", "wagon", "minivan"], max: 50000 },
    { id: "suv", name: "SUVs", icon: "cars/ui-car-side.png", types: ["suv", "4x4", "truck"], max: 150000 },
    { id: "sedan", name: "Sedans", icon: "cars/ui-car-side.png", types: ["sedan"], max: 120000 },
    { id: "sports", name: "Sports cars", icon: "cars/ui-race-car.png", types: ["coupe", "convertible"], max: 500000 },
    { id: "luxury", name: "Luxury", icon: "cars/ui-diamond.png", types: ["coupe", "sedan", "suv", "convertible"], min: 100000 },
  ];
  const CAT_BY = {};
  CATS.forEach((c) => (CAT_BY[c.id] = c));
  const CAT_MULT = { economy: 1, suv: 1.3, sedan: 1.15, sports: 1.9, luxury: 2.8 };
  const MILEAGE = { economy: 180, suv: 200, sedan: 180, sports: 120, luxury: 100 };
  const DURATIONS = [
    { id: "day", days: 1, label: "1 day" },
    { id: "3days", days: 3, label: "3 days" },
    { id: "week", days: 7, label: "1 week" },
    { id: "2weeks", days: 14, label: "2 weeks" },
    { id: "month", days: 30, label: "1 month" },
  ];
  const INSURANCE = [
    { id: "none", name: "No insurance", perDay: 0, note: "You pay for all damage" },
    { id: "basic", name: "Basic cover", perDay: 15, note: "$1,000 deductible" },
    { id: "full", name: "Full cover", perDay: 35, note: "$0 deductible" },
  ];
  const FUEL = [
    { id: "full", name: "Full to full", fee: 0, note: "Return it full or pay a refuel fee" },
    { id: "prepaid", name: "Prepaid fuel", fee: 60, note: "Return it empty, no refuel fee" },
    { id: "same", name: "Same to same", fee: 0, note: "Return it at the same level" },
  ];
  const COMPANIES = [
    { id: "atlas", name: "Atlas Drive", blurb: "Everyday cars in every city", mult: 1, deposit: 0.1, minAge: 21, countries: ["us", "ca", "gb", "fr", "br", "jp", "ae", "au"] },
    { id: "velocity", name: "Velocity Rentals", blurb: "SUVs, sports and premium cars", mult: 1.35, deposit: 0.15, minAge: 23, countries: ["us", "ae", "gb", "jp", "au"] },
    { id: "prestige", name: "Prestige Auto Hire", blurb: "Luxury and exotic only", mult: 2.1, deposit: 0.25, minAge: 25, premium: true, countries: ["us", "ae", "gb", "fr", "jp"] },
    { id: "cityhop", name: "CityHop", blurb: "Cheap city cars by the day", mult: 0.8, deposit: 0.08, minAge: 18, countries: ["us", "ca", "gb", "br", "fr", "jp", "au"] },
  ];
  const COMPANY_BY = {};
  COMPANIES.forEach((c) => (COMPANY_BY[c.id] = c));

  function categoryCars(catId) {
    const cat = CAT_BY[catId] || CATS[0];
    const cars = allCars();
    let list = cars.filter((c) => {
      if (!cat.types.includes(c.type)) return false;
      if (cat.max != null && c.price > cat.max) return false;
      if (cat.min != null && c.price < cat.min) return false;
      return true;
    });
    if (!list.length) list = cars.slice().sort((a, b) => a.price - b.price).slice(0, 8);
    return list;
  }
  function dailyRate(company, car, catId) {
    return Math.max(25, Math.round(car.price * 0.0012 * (CAT_MULT[catId] || 1) * company.mult));
  }
  function quote(company, car, catId, days, insuranceId, fuelId) {
    const d = Math.max(1, Math.min(60, Number(days) || 7));
    const daily = dailyRate(company, car, catId);
    const fee = daily * d;
    const deposit = Math.round(car.price * company.deposit * (catId === "luxury" ? 1.5 : 1));
    const ins = INSURANCE.find((x) => x.id === insuranceId) || INSURANCE[1];
    const fuel = FUEL.find((x) => x.id === fuelId) || FUEL[0];
    const insuranceFee = ins.perDay * d;
    const fuelFee = fuel.fee;
    const total = fee + insuranceFee + fuelFee;
    return {
      days: d,
      daily,
      fee,
      deposit,
      insurance: ins,
      fuel,
      insuranceFee,
      fuelFee,
      total,
      due: total + deposit,
      mileageLimit: d * (MILEAGE[catId] || 150),
      lateRate: Math.round(daily * 1.5),
      extraMile: catId === "luxury" ? 3 : catId === "sports" ? 2.5 : 1.5,
    };
  }

  // ------------------------------------------------------------------ state
  function S() {
    const s = (state.carRentals ||= {});
    if (!Array.isArray(s.active)) s.active = [];
    if (!Array.isArray(s.history)) s.history = [];
    if (!s.stock || typeof s.stock !== "object") s.stock = {};
    if (s.uid == null) s.uid = 1;
    if (!s.location || !s.location.country) s.location = { country: state.country || "us", city: firstCity(state.country || "us") };
    return s;
  }
  const hash = (str) => {
    let h = 0;
    for (let i = 0; i < String(str).length; i++) h = (h * 31 + String(str).charCodeAt(i)) | 0;
    return Math.abs(h);
  };
  function stockFor(company, car) {
    const s = S();
    const key = company.id + ":" + car.id;
    if (s.stock[key] == null) s.stock[key] = 1 + (hash(key) % 3);
    return s.stock[key];
  }
  function locationLabel() {
    const loc = S().location;
    return `${loc.city}, ${countryName(loc.country)}`;
  }
  function activeRentals() {
    return S().active.map((r) => {
      const inv = (state.cars || []).find((c) => c.rentalId === r.id);
      const left = Math.ceil(r.dueAbs - currentAbs());
      return { ...r, inv, daysLeft: left, overdue: left < 0, miles: inv ? Number(inv.rentalMiles) || 0 : 0 };
    });
  }
  function canRent(company, car, catId, days, insuranceId, fuelId) {
    const q = quote(company, car, catId, days, insuranceId, fuelId);
    if (state.dead) return { ok: false, reason: "You are dead." };
    if (state.prison) return { ok: false, reason: "You cannot rent a car from prison." };
    if (!hasLicense()) return { ok: false, reason: "You need a driving license first." };
    if ((Number(state.age) || 0) < driveAge()) return { ok: false, reason: `You must be at least ${driveAge()} years old to drive.` };
    const min = company.minAge || 0;
    if ((Number(state.age) || 0) < min) return { ok: false, reason: `This company rents to age ${min} and older.` };
    if (company.premium && (Number(state.age) || 0) < 25) return { ok: false, reason: "Premium rentals need age 25 or older." };
    if ((Number(state.money) || 0) < q.due) return { ok: false, reason: `You need ${money(q.due)} for the fee and deposit.` };
    if (stockFor(company, car) <= 0) return { ok: false, reason: "This car is sold out at this branch." };
    return { ok: true, quote: q };
  }

  // ------------------------------------------------------------------ rent / return
  function rent(company, car, catId, days, insuranceId, fuelId) {
    const check = canRent(company, car, catId, days, insuranceId, fuelId);
    if (!check.ok) {
      note("Cannot rent", check.reason);
      return null;
    }
    const q = check.quote;
    const s = S();
    const loc = s.location;
    const id = "rent" + s.uid++;
    const start = currentAbs();
    const rental = {
      id,
      companyId: company.id,
      company: company.name,
      category: catId,
      carId: car.id,
      make: car.make,
      model: car.model,
      type: car.type,
      color: car.color,
      sprite: car.sprite,
      base: car.price,
      price: car.price,
      pickup: `${loc.city} · ${company.name}`,
      dropoff: `${loc.city} · ${company.name}`,
      city: loc.city,
      country: loc.country,
      days: q.days,
      daily: q.daily,
      fee: q.fee,
      deposit: q.deposit,
      insurance: q.insurance.id,
      insuranceFee: q.insuranceFee,
      fuel: q.fuel.id,
      fuelFee: q.fuelFee,
      mileageLimit: q.mileageLimit,
      miles: 0,
      lateRate: q.lateRate,
      extraMile: q.extraMile,
      startAbs: start,
      dueAbs: start + q.days,
      status: "active",
      year: yearNow(),
    };
    const inv = {
      make: car.make,
      model: car.model,
      type: car.type,
      color: car.color,
      sprite: car.sprite,
      base: car.price,
      price: car.price,
      cond: 100,
      age: 0,
      rentalId: id,
      rentalCompany: company.name,
      rentalDue: rental.dueAbs,
      rentalDays: q.days,
      rentalMiles: 0,
      rentalLimit: q.mileageLimit,
      rentalFuel: q.fuel.id,
      rentalFuelLevel: 100,
      rentalInsurance: q.insurance.id,
      rentalDeposit: q.deposit,
      rentalRate: q.daily,
      rentalLate: q.lateRate,
      rentalExtraMile: q.extraMile,
      rentalCity: loc.city,
      rentalCountry: loc.country,
      rentalPickup: rental.pickup,
      rentalDropoff: rental.dropoff,
      rentalStart: start,
      rentalStatus: "active",
    };
    state.money = Math.max(0, (Number(state.money) || 0) - q.due);
    (state.cars ||= []).push(inv);
    s.active.push(rental);
    s.history.unshift({ ...rental, returnedAt: null, lateDays: 0, lateFee: 0, mileageFee: 0, fuelFee: 0, damageFee: 0, refund: 0, extra: 0 });
    const key = company.id + ":" + car.id;
    s.stock[key] = Math.max(0, stockFor(company, car) - 1);
    refresh();
    note("Keys in hand", `You rented a ${car.make} ${car.model} for ${q.days} day${q.days === 1 ? "" : "s"}. It is in your garage marked as RENTED.`);
    openActive();
    return rental;
  }

  function returnRental(rental) {
    const s = S();
    const idx = s.active.findIndex((x) => x.id === rental.id);
    if (idx < 0) return null;
    const inv = (state.cars || []).find((c) => c.rentalId === rental.id);
    const now = currentAbs();
    const lateDays = Math.max(0, Math.ceil(now - rental.dueAbs));
    const lateFee = Math.round(lateDays * rental.lateRate);
    const miles = inv ? Number(inv.rentalMiles) || 0 : 0;
    const over = Math.max(0, miles - rental.mileageLimit);
    const mileageFee = Math.round(over * rental.extraMile);
    const fuelFee = rental.fuel === "full" && inv && (inv.rentalFuelLevel == null ? 100 : inv.rentalFuelLevel) < 100 ? 60 : 0;
    const damageFee = inv ? Math.max(0, Math.round((100 - (Number(inv.cond) || 100)) * 8)) : 0;
    const charges = lateFee + mileageFee + fuelFee + damageFee;
    const unused = Math.max(0, rental.dueAbs - now);
    const earlyRefund = Math.round(((rental.fee * unused) / Math.max(1, rental.days)) * 0.5);
    const refund = Math.max(0, rental.deposit - charges) + earlyRefund;
    const extra = Math.max(0, charges - rental.deposit);
    state.money = Math.max(0, (Number(state.money) || 0) + refund - extra);
    if (inv) {
      const i = state.cars.indexOf(inv);
      if (i >= 0) state.cars.splice(i, 1);
    }
    s.active.splice(idx, 1);
    const key = rental.companyId + ":" + rental.carId;
    s.stock[key] = (Number(s.stock[key]) || 0) + 1;
    const h = s.history.find((x) => x.id === rental.id);
    if (h) Object.assign(h, { returnedAt: now, lateDays, lateFee, mileageFee, fuelFee, damageFee, refund, extra, status: "returned" });
    refresh();
    const bits = [];
    if (lateDays) bits.push(`${lateDays} day${lateDays === 1 ? "" : "s"} late (${money(lateFee)})`);
    if (over) bits.push(`${over} extra miles (${money(mileageFee)})`);
    if (fuelFee) bits.push(`refuel fee ${money(fuelFee)}`);
    if (damageFee) bits.push(`damage ${money(damageFee)}`);
    if (earlyRefund) bits.push(`early return refund ${money(earlyRefund)}`);
    note("Rental returned", `${rental.make} ${rental.model} returned.${bits.length ? " " + bits.join(" · ") + "." : ""} Deposit refund: ${money(refund)}.`);
    openActive();
    return { lateDays, lateFee, mileageFee, fuelFee, damageFee, refund, extra };
  }

  function returnCar(inv) {
    if (!inv || !inv.rentalId) return null;
    const rental = S().active.find((r) => r.id === inv.rentalId);
    if (!rental) {
      note("Rental", "This car is not an active rental.");
      return null;
    }
    return returnRental(rental);
  }

  function extendRental(rental, days) {
    const d = Math.max(1, Math.min(30, Number(days) || 7));
    const cost = rental.daily * d;
    if ((Number(state.money) || 0) < cost) {
      note("Not enough", `You need ${money(cost)} to extend this rental.`);
      return false;
    }
    state.money -= cost;
    rental.days += d;
    rental.dueAbs += d;
    rental.fee += cost;
    const inv = (state.cars || []).find((c) => c.rentalId === rental.id);
    if (inv) {
      inv.rentalDue = rental.dueAbs;
      inv.rentalDays = rental.days;
    }
    const h = S().history.find((x) => x.id === rental.id);
    if (h) {
      h.days = rental.days;
      h.dueAbs = rental.dueAbs;
      h.fee = rental.fee;
    }
    refresh();
    note("Rental extended", `You added ${d} day${d === 1 ? "" : "s"} for ${money(cost)}.`);
    openRental(rental.id);
    return true;
  }

  function refuel(rental) {
    const inv = (state.cars || []).find((c) => c.rentalId === rental.id);
    if (!inv) return false;
    const cost = 60;
    if ((Number(state.money) || 0) < cost) {
      note("Not enough", `You need ${money(cost)} to refuel.`);
      return false;
    }
    state.money -= cost;
    inv.rentalFuelLevel = 100;
    refresh();
    note("Refuelled", `The tank is full. You paid ${money(cost)}.`);
    openRental(rental.id);
    return true;
  }

  function drive(inv) {
    if (!inv || !inv.rentalId) return 0;
    const miles = 10 + Math.floor(Math.random() * 50);
    inv.rentalMiles = (Number(inv.rentalMiles) || 0) + miles;
    return miles;
  }

  function settle() {
    const s = S();
    const over = activeRentals().filter((x) => x.overdue);
    const key = currentAbs();
    if (over.length && s.lastOverdueNotice !== key) {
      s.lastOverdueNotice = key;
      note("Rental overdue", `${over.length} rental${over.length === 1 ? "" : "s"} past the return date. Late fees apply when you return.`);
    }
  }

  // ------------------------------------------------------------------ UI
  function openScreen(title, backFn, html) {
    if (typeof sList === "undefined" || typeof screen === "undefined") return;
    if (typeof sTitle !== "undefined") sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = back();
      sBack.onclick = backFn;
    }
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  const row = (key, icon, title, sub, disabled) =>
    `<div class="row${disabled ? " dis" : ""}" data-cr="${esc(key)}"><img src="${icon}" alt=""><div class="t"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>${disabled ? "" : chev()}</div>`;
  function bind(map) {
    if (typeof sList === "undefined" || !sList.querySelectorAll) return;
    sList.querySelectorAll("[data-cr]").forEach((el) => {
      if (el.classList && el.classList.contains("dis")) return;
      const raw = el.getAttribute("data-cr") || "";
      const i = raw.indexOf(":");
      const k = i < 0 ? raw : raw.slice(0, i);
      const v = i < 0 ? "" : raw.slice(i + 1);
      const fn = map[k];
      if (!fn) return;
      el.onclick = () => {
        snd("choice");
        fn(v);
      };
    });
  }

  function openHub() {
    settle();
    const s = S();
    const active = s.active.length;
    openScreen(
      "CAR RENTAL",
      () => {
        if (typeof openActivities === "function") openActivities();
        else screen.classList.remove("open");
      },
      row("rent", "cars/ui-car-side.png", "Rent a car", `${locationLabel()} · economy, SUV, sedan, sports and luxury`) +
        row("active", "cars/ui-drive-car.png", `Active rentals (${active})`, active ? "Extend, refuel or return" : "No cars rented") +
        row("history", "cars/ui-license-car.png", "Rental history", `${s.history.length} rental${s.history.length === 1 ? "" : "s"}`) +
        row("location", "emoji/1f5fa-fe0f.png", "Pickup location", locationLabel()) +
        row("requirements", "cars/ui-license.png", "Requirements", "License, age, funds and deposit") +
        '<div class="mm-foot" style="padding:10px 14px;text-align:left">Rented cars appear in your Garage and Assets marked as RENTED. Return them before the due date to avoid late fees.</div>',
    );
    bind({ rent: openCompanies, active: openActive, history: openHistory, location: openLocations, requirements: openRequirements });
  }

  function openLocations() {
    const loc = S().location;
    const codes = [...new Set([state.country || "us", "us", "gb", "ae", "jp", "br", "fr", "ca", "au"])];
    openScreen(
      "PICKUP LOCATION",
      openHub,
      codes.map((code) => row("country:" + code, "emoji/1f5fa-fe0f.png", countryName(code), code === loc.country ? "Current country" : "Choose country")).join(""),
    );
    bind({ country: (code) => openCities(code) });
  }
  function openCities(code) {
    const loc = S().location;
    const cities = cityList(code).slice(0, 14);
    openScreen(
      countryName(code).toUpperCase(),
      openLocations,
      cities.map((city) => row("city:" + city, "emoji/1f3e0.png", city, city === loc.city && code === loc.country ? "Current city" : "Choose city")).join(""),
    );
    bind({
      city: (city) => {
        S().location = { country: code, city };
        openCompanies();
      },
    });
  }

  function openCompanies() {
    const loc = S().location;
    const list = COMPANIES.filter((c) => c.countries.includes(loc.country));
    const use = list.length ? list : COMPANIES;
    openScreen(
      "RENTAL COMPANIES",
      openHub,
      `<div class="sec">${esc(loc.city)}, ${esc(countryName(loc.country))}</div>` +
        use.map((c) => {
          const cheapest = categoryCars("economy")[0] || allCars()[0];
          const from = cheapest ? dailyRate(c, cheapest, "economy") : 25;
          return row("company:" + c.id, "cars/ui-car-side.png", c.name, `${c.blurb} · from ${money(from)}/day`);
        }).join(""),
    );
    bind({ company: (id) => openCompany(id) });
  }

  function openCompany(id) {
    const company = COMPANY_BY[id];
    if (!company) return openCompanies();
    const loc = S().location;
    openScreen(
      company.name.toUpperCase(),
      openCompanies,
      `<div class="sec">${esc(loc.city)} branch</div>` +
        CATS.map((cat) => {
          const cars = categoryCars(cat.id);
          const cheapest = cars[0];
          const from = cheapest ? dailyRate(company, cheapest, cat.id) : 25;
          return row("cat:" + cat.id, cat.icon, cat.name, `${cars.length} models · from ${money(from)}/day`);
        }).join("") +
        `<div class="mm-foot" style="padding:10px 14px;text-align:left">Deposit: ${Math.round(company.deposit * 100)}% of the car value. ${company.premium ? "Premium company: age 25+." : `Minimum age ${company.minAge}.`}</div>`,
    );
    bind({ cat: (catId) => openCategory(id, catId) });
  }

  function openCategory(companyId, catId) {
    const company = COMPANY_BY[companyId];
    const cat = CAT_BY[catId];
    if (!company || !cat) return openCompanies();
    const cars = categoryCars(catId).slice(0, 24);
    openScreen(
      cat.name.toUpperCase(),
      () => openCompany(companyId),
      cars.map((car) => {
        const q = quote(company, car, catId, 7, "basic", "full");
        const stock = stockFor(company, car);
        return row("car:" + car.id, carImg(car), `${car.make} ${car.model}`, `${money(q.daily)}/day · deposit ${money(q.deposit)} · ${stock} available`, stock <= 0);
      }).join(""),
    );
    bind({ car: (carId) => openCarView(companyId, catId, Number(carId)) });
  }

  let view = null;
  function openCarView(companyId, catId, carId) {
    view = { companyId, catId, carId, days: 7, insurance: "basic", fuel: "full" };
    renderCarView();
  }
  function renderCarView() {
    if (!view) return openCompanies();
    const company = COMPANY_BY[view.companyId];
    const cat = CAT_BY[view.catId];
    const car = allCars().find((c) => c.id === view.carId);
    if (!company || !cat || !car) return openCompanies();
    const q = quote(company, car, cat.id, view.days, view.insurance, view.fuel);
    const check = canRent(company, car, cat.id, view.days, view.insurance, view.fuel);
    const loc = S().location;
    openScreen(
      `${car.make} ${car.model}`.toUpperCase(),
      () => openCategory(company.id, cat.id),
      `<div class="row" style="cursor:default"><img src="${carImg(car)}" alt=""><div class="t"><b>${esc(car.make)} ${esc(car.model)}</b><span>${esc(cat.name)} · ${esc(company.name)} · ${esc(loc.city)}</span></div></div>` +
        '<div class="sec">Rental length</div>' +
        DURATIONS.map((d) => row("days:" + d.days, "emoji/1f4c5.png", d.label, `${money(q.daily * d.days)} base`)).join("") +
        '<div class="sec">Insurance</div>' +
        INSURANCE.map((i) => row("insurance:" + i.id, "emoji/1f6e1-fe0f.png", i.name, `${money(i.perDay)}/day · ${i.note}`)).join("") +
        '<div class="sec">Fuel policy</div>' +
        FUEL.map((f) => row("fuel:" + f.id, "emoji/26fd.png", f.name, f.note)).join("") +
        '<div class="sec">Quote</div>' +
        `<div class="row" style="cursor:default"><div class="t"><b>${money(q.total)} rental + ${money(q.deposit)} deposit</b><span>${q.days} days · ${q.mileageLimit} miles · late fee ${money(q.lateRate)}/day · extra mile ${money(q.extraMile)}</span></div></div>` +
        row("rent", "cars/ui-money-bag.png", check.ok ? "Rent this car" : "Cannot rent", check.ok ? `Pay ${money(q.due)} now` : check.reason, !check.ok),
    );
    bind({
      days: (v) => {
        view.days = Number(v) || 7;
        renderCarView();
      },
      insurance: (v) => {
        view.insurance = v;
        renderCarView();
      },
      fuel: (v) => {
        view.fuel = v;
        renderCarView();
      },
      rent: () => rent(company, car, cat.id, view.days, view.insurance, view.fuel),
    });
  }

  function openActive() {
    const list = activeRentals();
    openScreen(
      "ACTIVE RENTALS",
      openHub,
      list.length
        ? list.map((r) => row("rental:" + r.id, carImg(r.inv || r), `${r.make} ${r.model}`, `${r.company} · ${r.overdue ? `OVERDUE ${Math.abs(r.daysLeft)} days` : `${r.daysLeft} days left`} · ${r.miles} miles`)).join("")
        : '<div class="ls-empty">No active rentals. Rent a car first.</div>',
    );
    bind({ rental: (id) => openRental(id) });
  }

  function openRental(id) {
    const r = activeRentals().find((x) => x.id === id);
    if (!r) return openActive();
    const inv = r.inv;
    const left = r.daysLeft;
    openScreen(
      `${r.make} ${r.model}`.toUpperCase(),
      openActive,
      `<div class="row" style="cursor:default"><img src="${carImg(inv || r)}" alt=""><div class="t"><b>${esc(r.make)} ${esc(r.model)} <em style="color:#f5a623">(RENTED)</em></b><span>${esc(r.company)} · ${esc(r.city)}, ${esc(countryName(r.country))}</span></div></div>` +
        '<div class="sec">Rental</div>' +
        `<div class="row" style="cursor:default"><div class="t"><b>${left < 0 ? `${Math.abs(left)} days overdue` : `${left} days left`}</b><span>Due ${dateLabel(r.dueAbs)} · ${money(r.daily)}/day · deposit ${money(r.deposit)}</span></div></div>` +
        `<div class="row" style="cursor:default"><div class="t"><b>Mileage</b><span>${r.miles} / ${r.mileageLimit} miles · extra ${money(r.extraMile)}/mile</span></div></div>` +
        `<div class="row" style="cursor:default"><div class="t"><b>Fuel</b><span>${esc((FUEL.find((f) => f.id === r.fuel) || FUEL[0]).name)} · ${inv ? inv.rentalFuelLevel : 100}%</span></div></div>` +
        '<div class="sec">Actions</div>' +
        row("extend", "emoji/1f4c5.png", "Extend rental", `Add days from ${money(r.daily)}/day`) +
        row("refuel", "emoji/26fd.png", "Refuel", `${money(60)} · return it full`) +
        row("drive", "cars/ui-drive-car.png", "Drive it", "Adds miles to the rental") +
        row("return", "cars/ui-hand-waving.png", "Return rental", `Late fee ${money(r.lateRate)}/day · deposit ${money(r.deposit)}`),
    );
    bind({
      extend: () => openExtend(r.id),
      refuel: () => refuel(r),
      drive: () => {
        const m = drive(inv);
        note("Drive", `You drove ${m} miles. The rental now has ${r.miles + m} miles.`);
        openRental(r.id);
      },
      return: () => confirmAsk("Return rental", `Return the ${r.make} ${r.model} now? Late fees and mileage charges are taken from the deposit.`, () => returnRental(r)),
    });
  }

  function openExtend(id) {
    const r = activeRentals().find((x) => x.id === id);
    if (!r) return openActive();
    openScreen(
      "EXTEND RENTAL",
      () => openRental(id),
      DURATIONS.map((d) => row("ext:" + d.days, "emoji/1f4c5.png", d.label, `${money(r.daily * d.days)}`)).join(""),
    );
    bind({ ext: (days) => extendRental(r, Number(days)) });
  }

  function openHistory() {
    const list = S().history.slice(0, 40);
    openScreen(
      "RENTAL HISTORY",
      openHub,
      list.length
        ? list.map((h) => `<div class="row" style="cursor:default"><img src="${carImg(h)}" alt=""><div class="t"><b>${esc(h.make)} ${esc(h.model)}</b><span>${esc(h.company)} · ${h.days} days · ${h.status === "returned" ? `returned${h.lateDays ? ` · ${h.lateDays} days late` : ""}` : "active"}</span></div></div>`).join("")
        : '<div class="ls-empty">No rentals yet.</div>',
    );
  }

  function openRequirements() {
    openScreen(
      "RENTAL REQUIREMENTS",
      openHub,
      '<div class="mm-foot" style="padding:12px 14px;text-align:left">' +
        `<b>Minimum age:</b> ${driveAge()} in your country. Premium companies need 25+.<br><br>` +
        "<b>License:</b> a valid driving license.<br><br>" +
        "<b>Funds:</b> the rental fee, insurance and deposit are paid when you take the car.<br><br>" +
        "<b>Deposit:</b> 8% to 25% of the car value. Luxury cars ask for more.<br><br>" +
        "<b>Late return:</b> the late fee is 1.5x the daily rate for each extra day.<br><br>" +
        "<b>Mileage:</b> 100 to 200 miles per day depending on the class. Extra miles cost more.<br><br>" +
        "<b>Fuel:</b> full-to-full, prepaid or same-to-same. Return it as agreed.<br><br>" +
        "<b>Inventory:</b> every rented car appears in Garage and Assets with a RENTED mark. It is not yours to sell." +
        "</div>",
    );
  }

  // ------------------------------------------------------------------ Activities row + yearly hook
  function ensureRow() {
    const s = S();
    const active = s.active.length;
    let rowEl = document.getElementById("actCarRental");
    if (!rowEl) {
      const html = `<div class="row" id="actCarRental"><img src="cars/ui-car-side.png" alt=""><div class="t"><b>Car Rental</b><span>${active} active rental${active === 1 ? "" : "s"} · ${locationLabel()}</span></div>${chev()}</div>`;
      const all = [...sList.querySelectorAll(".sec")].find((x) => x.textContent.trim() === "All");
      if (all) all.insertAdjacentHTML("beforebegin", html);
      else sList.insertAdjacentHTML("beforeend", html);
      rowEl = document.getElementById("actCarRental");
    }
    if (rowEl)
      rowEl.onclick = () => {
        if (typeof state !== "undefined" && state.dead) return;
        snd("choice");
        openHub();
      };
  }
  function hookActivities() {
    if (typeof window.openActivities !== "function") return false;
    const orig = window.openActivities;
    window.openActivities = function () {
      const r = orig.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && sTitle.textContent === "ACTIVITIES") ensureRow();
      } catch (e) {
        console.warn("[car-rental] activities", e);
      }
      return r;
    };
    return true;
  }
  function boot() {
    if (typeof state === "undefined" || typeof openActivities !== "function" || typeof sList === "undefined" || !document.getElementById("ageBtn")) return setTimeout(boot, 150);
    S();
    hookActivities();
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { settle(); } catch (e) { console.warn("[car-rental] settle", e); } }, 900));
    console.log("[car-rental] loaded");
  }

  window.FL_CAR_RENTAL = {
    open: openHub,
    COMPANIES,
    COMPANY_BY,
    CATS,
    CAT_BY,
    DURATIONS,
    INSURANCE,
    FUEL,
    allCars,
    categoryCars,
    quote,
    canRent,
    rent,
    returnRental,
    returnCar,
    extendRental,
    refuel,
    drive,
    activeRentals,
    S,
    currentAbs,
    locationLabel,
    openHub,
    openLocations,
    openCompanies,
    openCompany,
    openCategory,
    openCarView,
    openActive,
    openRental,
    openHistory,
    openRequirements,
    settle,
  };
  boot();
})();
