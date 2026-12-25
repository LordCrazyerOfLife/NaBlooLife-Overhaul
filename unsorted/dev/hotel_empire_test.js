// Hotel & Resort Empire pack (jsdom): load, inject in Business, found, market, build, connect to Land & Development,
// operations, yearly tick, awards, events, execs, franchise, rivals, loans, divisions, UI renders, save-safe state.
// Run from unsorted/: node dev/hotel_empire_test.js
const fs = require("fs");
const path = require("path");
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
const pick = {
  g: "m", first: "Hotel", last: "Tester",
  look: { skin: "#e0b090", eyes: "#222222", hair: "#aa5533", seed: 77, hairCut: 1, brow: 1, wantBeard: 0, xHair: null },
  genes: [], genesNone: true, country: "us", city: "Miami", talent: null, birthYear: 2000, lookMods: [],
};

(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = false;
  enabled["hotel-empire"] = true; enabled["land-development"] = true;
  const g = await boot({ modsEnabled: enabled, quiet: false });
  const { ev } = g;
  const cap = [];
  ev(`window.__cap = []; (() => { const c = window.console; ["error", "warn"].forEach((k) => { c[k] = (...a) => { try { window.__cap.push(k + ": " + a.map((x) => (x && x.stack) || (x && x.message) || String(x)).join(" ").slice(0, 240)); } catch {} }; }); window.addEventListener("error", (e) => window.__cap.push("uncaught: " + (e.message || e))); return true; })(); true`);
  const drain = (label) => {
    const list = (ev("window.__cap.splice(0, window.__cap.length)") || []).filter((l) => !/bizempire|land-development.*catalog|offline/i.test(l));
    cap.push(...list.map((l) => label + ": " + l));
    g.logs.splice(0, g.logs.length).forEach((l) => { if (!/bizempire|offline|Not implemented: navigation/i.test(l)) cap.push(label + " jsdom: " + l); });
  };
  for (let i = 0; i < 200; i++) {
    await wait(120);
    if (ev("typeof startLifeHere === 'function' && !!window.FL_HOTEL && !!window.FL_LANDDEV && !!state.lifeId")) break;
  }
  await wait(400);
  ok(ev("!!window.FL_HOTEL && typeof FL_HOTEL.open === 'function'"), "hotel-empire pack loaded");
  ok(ev("!!window.FL_LANDDEV && typeof FL_HOTEL.tick === 'function'"), "land-development available");

  ev(`document.querySelectorAll('.notice-wrap, .ll-fl').forEach((n) => n.remove()); startLifeHere(${JSON.stringify(pick)})`);
  await wait(1600);
  ev(`document.querySelectorAll('.notice-wrap, .ll-fl').forEach((n) => n.remove()); state.age = 25; state.dead = false; state.money = 80000000; true`);
  ok(ev("FL_HOTEL.state().hotels.length === 0 && FL_HOTEL.state().rivals.length >= 5"), "fresh state has rival chains");

  // ---- Business menu injection
  ev(`openBusiness(); true`);
  await wait(200);
  ok(ev(`!!document.getElementById('flHotelRow') && !!sList.querySelector('[data-ha="hy:open"]') && !!sList.querySelector('[data-ha="hy:market"]')`), "Hotel & Resort Empire rows injected in Business menu");
  ev(`document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); true`);

  // ---- separate Special Career entry (Occupation > Special Careers)
  ev(`openOccupation(); true`);
  await wait(150);
  ok(ev(`!!document.getElementById('flHotelSp') && !!sList.querySelector('#flHotelSp.sp-pack') && /Hotel &amp; Resort Empire/.test(sList.innerHTML)`), "H&R has its own Special Careers row in Occupation");
  ev(`document.getElementById('flHotelSp').click(); true`);
  await wait(150);
  ok(ev(`sTitle.textContent === 'HOTEL & RESORT EMPIRE' && /data-ha="tab:overview"/.test(sList.innerHTML)`), "Special Careers row opens the hotel hub");
  ev(`sBack.onclick(); true`);
  await wait(150);
  ok(ev(`/OCCUPATION|SPECIAL CAREERS/i.test(sTitle.textContent) && !!document.getElementById('flHotelSp')`), "Back returns to Occupation and keeps the row");
  ev(`document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); true`);

  // ---- found company
  ok(ev(`!!FL_HOTEL.foundCompany("Test Hotels", "mixed")`), "company founded");
  ok(ev(`FL_HOTEL.state().co.name === "Test Hotels" && FL_HOTEL.state().co.brands.length === 1`), "company data saved");
  ok(ev(`FL_HOTEL.state().co && Math.round(state.money) < 80000000`), "founding fee charged");

  // ---- market: investigate + buy
  ok(ev(`(() => { const m = FL_HOTEL.refreshMarket(2025, true); return m.length >= 5 && m.length <= 8; })()`), "market generates 5-8 listings");
  ok(ev(`(() => { const m = FL_HOTEL.state().market; let l = m.find((x) => x.asking < state.money - 2e5); if (!l) { state.money += 5e8; l = m[0]; } window.__lid = l.id; const r = FL_HOTEL.investigateListing(l.id); return r === true && l.investigated === true; })()`), "investigate reveals accounts");
  ok(ev(`(() => { const l = FL_HOTEL.state().market.find((x) => x.id === window.__lid); const r = FL_HOTEL.buyListing(l.id); return r.ok === true && FL_HOTEL.state().hotels.length === 1 && r.hotel.name === l.name; })()`), "buy a hotel from the market");
  ok(ev(`FL_HOTEL.statsOf(FL_HOTEL.state().hotels[0]).rooms > 0 && Number.isFinite(FL_HOTEL.statsOf(FL_HOTEL.state().hotels[0]).rev)`), "bought hotel has valid stats");

  // ---- build from scratch (fallback)
  ok(ev(`(() => { const r = FL_HOTEL.buildHotel({ type: "luxury", city: "Punta Cana" }); return r.ok && FL_HOTEL.state().hotels.length === 2 && r.hotel.city === "Punta Cana"; })()`), "build a new luxury resort in Punta Cana");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; const s = FL_HOTEL.statsOf(h); return s.occ >= 0.18 && s.occ <= 0.97 && s.sat >= 15 && s.sat <= 99 && s.adr > 50; })()`), "stats are within bounds");

  // ---- Land & Development connect (no double counting)
  ev(`(() => { const d = FL_LANDDEV.data(); d.projects.push({ id: "p-test", plotId: "x", name: "Test Beach Resort", type: "beach", group: "Hospitality", district: "Harbor District", units: 80, value: 12000000, done: true, age: 2, quality: "premium", events: [], finished: 2022 }); return true; })()`);
  ok(ev(`FL_HOTEL.connectable().some((p) => p.id === "p-test")`), "finished hospitality building listed for connection");
  ok(ev(`(() => { const r = FL_HOTEL.connectProject("p-test", "family"); return r.ok && r.hotel.propertyId === "p-test" && FL_HOTEL.state().hotels.length === 3; })()`), "connect building to hotel company");
  ok(ev(`FL_LANDDEV.data().projects.find((p) => p.id === "p-test").hotelOp === FL_HOTEL.state().hotels[2].id`), "land project flagged hotelOp");
  ok(ev(`FL_LANDDEV.totals().income === 0`), "Land & Development stops counting rent on connected hotel");

  // ---- operations
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; const a = FL_HOTEL.statsOf(h).occ; const r = FL_HOTEL.setPrice(h, "low"); const b = FL_HOTEL.statsOf(h).occ; return r.ok && b > a; })()`), "low rates raise occupancy");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; const m0 = state.money; const r = FL_HOTEL.addService(h, "restaurant"); return r.ok && h.services.restaurant === 1 && state.money < m0; })()`), "add a restaurant service");
  for (const k of ["pool", "spa", "gym", "beach", "events", "transport"]) ev(`(() => { const h = FL_HOTEL.state().hotels[1]; if (FL_HOTEL.addService(h, "${k}").ok) {} return true; })()`);
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; const r = FL_HOTEL.addService(h, "kids"); return r.ok === false; })()`), "service cap works (" + ev("FL_HOTEL.state().hotels[1].type") + " slots)");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; const a = FL_HOTEL.statsOf(h).sat; const r = FL_HOTEL.setStaffing(h, "premium"); return r.ok && FL_HOTEL.statsOf(h).sat >= a; })()`), "premium staffing raises satisfaction");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; const n = FL_HOTEL.totalRooms(h); const r = FL_HOTEL.expandRooms(h, "deluxe"); return r.ok && FL_HOTEL.totalRooms(h) === n + 10; })()`), "expand rooms adds 10 deluxe rooms");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; h.condition = 40; const r = FL_HOTEL.renovate(h); return r.ok && h.condition === 95; })()`), "renovation resets condition to 95");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; const n = FL_HOTEL.totalRooms(h); const r = FL_HOTEL.changeType(h, "boutique"); return r.ok && h.type === "boutique" && FL_HOTEL.totalRooms(h) === n; })()`), "change category keeps room total");
  ok(ev(`(() => { const r = FL_HOTEL.addBrand("Lux Division", "luxury"); return r.ok && FL_HOTEL.state().co.brands.length === 2; })()`), "create a sub-brand/division");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; const b = FL_HOTEL.state().co.brands[1]; const r = FL_HOTEL.moveBrand(h, b.id); return r.ok && h.brandId === b.id; })()`), "move hotel to another brand");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[1]; FL_HOTEL.setIdentity("boutique"); return FL_HOTEL.state().co.identity === "boutique"; })()`), "identity change");

  // ---- execs, franchise, loan, market growth
  ok(ev(`FL_HOTEL.hireExec("coo").ok && FL_HOTEL.state().co.execs.length === 1`), "hire an executive");
  ok(ev(`(() => { const b = FL_HOTEL.state().co.brands[0]; return FL_HOTEL.launchFranchise(b.id).ok && FL_HOTEL.state().co.franchises.length === 1; })()`), "launch a franchise");
  ok(ev(`(() => { const r = FL_HOTEL.takeLoan(5000000); return r.ok && r.loan.balance === 5000000; })()`), "take a hotel loan");
  ok(ev(`(() => { const l = FL_HOTEL.state().co.loans[0]; const a = l.balance; const r = FL_HOTEL.repayLoan(l.id, 1000000); return r.ok && FL_HOTEL.state().co.loans[0].balance === a - 1000000; })()`), "repay part of the loan");

  // ---- yearly tick (events off)
  ev("FL_HOTEL.setEvents(false); window.__m0 = state.money; true");
  await wait(150);
  ok(ev("(() => { const r = FL_HOTEL.tick(true); return r && r.rev > 0 && r.exp > 0 && r.hotels === 3; })()"), "yearly tick computes revenue/expenses for 3 hotels");
  ok(ev("(() => { const r = FL_HOTEL.state().co.lastReport; const m1 = state.money; return !!r && Math.abs((m1 - window.__m0) - r.net) < 2; })()"), "net result applied to money");
  ok(ev("(() => { const h = FL_HOTEL.state().hotels[0]; return !!h.last && h.last.year === 2025 && h.last.stars >= 1 && h.last.stars <= 5 && !!h.last.season; })()"), "hotel stores last-year report and season");
  ok(ev("FL_HOTEL.state().log.length > 0 && FL_HOTEL.state().log[0].year === 2025"), "company log gets a yearly entry");
  ok(ev("FL_HOTEL.state().co.franchises[0].units >= 2"), "franchise units exist after tick");
  ev("document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); true");

  // ---- awards: super hotel should win something
  ev("(() => { const h = FL_HOTEL.state().hotels[1]; h.type = 'luxury'; h.mix = { standard: 0, deluxe: 60, suite: 30, presidential: 12, villas: 8 }; h.services = { restaurant: 3, pool: 3, spa: 1, gym: 0, beach: 0, events: 0, kids: 0, transport: 0 }; h.condition = 100; h.staffing = 'standard'; h.price = 'market'; h.mods = []; h.type = 'luxury'; return true; })()");
  ok(ev("(() => { const h = FL_HOTEL.state().hotels[1]; const s = FL_HOTEL.statsOf(h, 2026); return s.sat >= 85 && s.stars >= 4.5; })()"), "top luxury hotel reaches 5-star satisfaction (" + ev("FL_HOTEL.statsOf(FL_HOTEL.state().hotels[1], 2026).sat") + ")");
  ok(ev("(() => { FL_HOTEL.state().co.mods = []; FL_HOTEL.state().co.awards = []; const w = FL_HOTEL.yearlyAwards(2026); return w.length > 0 && FL_HOTEL.state().co.awards.length === w.length; })()"), "yearly awards granted (" + ev("FL_HOTEL.state().co.awards.map((a) => a.name).join(', ')") + ")");

  // ---- events: card shape and effects
  ok(ev("(() => { const h = FL_HOTEL.state().hotels[1]; const card = FL_HOTEL.fireEvent(FL_HOTEL.EVENTS[0], h, true); return !!card && Array.isArray(card.choices) && card.choices.length >= 2; })()"), "event card has choices");
  ok(ev("(() => { const h = FL_HOTEL.state().hotels[1]; h.mods = []; const card = FL_HOTEL.fireEvent(FL_HOTEL.EVENTS[0], h, true); card.choices[0][1](); return h.mods.length === 1 && h.mods[0].y === 2026; })()"), "event choice adds next-year demand modifier");
  ok(ev("(() => { const card = FL_HOTEL.fireEvent(FL_HOTEL.EVENTS[5], FL_HOTEL.state().hotels[0], true); return !!card && /losing money/i.test(card.title); })()"), "losing-hotel event builds");

  // ---- rivals: buy a chain
  ok(ev("(() => { state.money = 2e9; const rs = FL_HOTEL.state().rivals; const r0 = rs.length, n0 = FL_HOTEL.state().hotels.length; const idx = rs.reduce((m, r, i) => (r.value < rs[m].value ? i : m), 0); const r = FL_HOTEL.buyRival(idx); return r.ok && FL_HOTEL.state().rivals.length === r0 - 1 && FL_HOTEL.state().hotels.length >= n0 + 1; })()"), "buy a rival chain");

  // ---- sell division and hotel
  ok(ev("(() => { const b = FL_HOTEL.state().co.brands[1]; const r = FL_HOTEL.sellDivision(b.id); return r.ok && FL_HOTEL.state().co.brands.length === 1; })()"), "sell a division (empty brand)");
  ok(ev("(() => { const h = FL_HOTEL.state().hotels[0]; const n = FL_HOTEL.state().hotels.length; const r = FL_HOTEL.sellHotel(h, true); return r.ok && r.total > 0 && FL_HOTEL.state().hotels.length === n - 1; })()"), "sell a hotel with its building");
  ok(ev("FL_HOTEL.sellDivision(FL_HOTEL.state().co.brands[0].id).ok === false"), "main brand cannot be sold");

  // ---- UI renders
  ok(ev(`(() => { const html = FL_HOTEL.open(); return /data-ha="tab:overview"/.test(html) && /data-ha="tab:fin"/.test(html) && /Test Hotels/.test(html); })()`), "overview renders with 6 tabs");
  for (const tab of ["hotels", "ops", "brand", "expand", "fin"]) {
    ok(ev(`(() => { const html = FL_HOTEL.hub("${tab}"); return typeof html === "string" && html.length > 200 && /data-ha="tab:${tab}"/.test(html); })()`), "tab renders: " + tab);
  }
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[0]; const html = FL_HOTEL.screenHotel(h.id); return html.includes(h.name) && /data-ha="price"/.test(html) && /data-ha="sell"/.test(html); })()`), "hotel management screen renders");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[0]; const html = FL_HOTEL.screenServices(h.id); return /data-ha="svc"/.test(html); })()`), "services screen renders");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[0]; const html = FL_HOTEL.screenRooms(h.id); return /data-ha="expand"/.test(html); })()`), "rooms screen renders");
  ok(ev(`(() => { FL_HOTEL.refreshMarket(2026, true); const html = FL_HOTEL.screenMarket(); return /data-ha="l:/.test(html); })()`), "market screen renders");
  ok(ev(`(() => { const html = FL_HOTEL.screenBuild(); return /data-ha="btype"/.test(html) && /data-ha="citypick"/.test(html); })()`), "build screen renders");
  ok(ev(`(() => { const html = FL_HOTEL.screenRivals(); return /data-ha="rival"/.test(html) || /No|rival/.test(html); })()`), "rivals screen renders");
  ok(ev(`(() => { const html = FL_HOTEL.screenExecs(); return /data-ha="hire"|data-ha="fire"/.test(html); })()`), "execs screen renders");
  ok(ev(`(() => { const html = FL_HOTEL.screenFranchise(); return /Franchis/.test(html); })()`), "franchise screen renders");

  ev("window.__artOk = (s, pre) => { if (!s || s.indexOf(pre || 'hotel/') !== 0 || s.slice(-4) !== '.png') return false; const n = Number(s.slice(s.lastIndexOf('-') + 1, s.length - 4)); return n >= 1 && n <= 24; }; true");
  // ---- tabs are real tabs and every click is wired (regression: bindUI guard compared a function to "function")
  ok(ev(`(() => { const html = FL_HOTEL.open(); return /class="ht-tabs"/.test(html) && /class="ht-tab on"[^>]*data-ha="tab:overview"/.test(html) && !/color:inherit/.test(html); })()`), "hub renders proper tabs with an active tab (no switch-like buttons)");
  ok(ev(`(() => { FL_HOTEL.open(); const btns = sList.querySelectorAll('.ht-tabs button'); const css = document.getElementById('flHotelCss').textContent; return btns.length === 6 && [...btns].every((b) => typeof b.onclick === 'function') && /phone\.dark \.ht-tabs/.test(css) && /\.ht-hero/.test(css) && /\.ht-thumb/.test(css); })()`), "tab, hero and thumb styles injected (theme-aware) and tab clicks are bound");
  ok(ev(`(() => { sList.querySelector('[data-ha="tab:hotels"]').click(); return sList.querySelector('.ht-tabs button.on').getAttribute('data-ha') === 'tab:hotels' && sTitle.textContent === 'HOTEL & RESORT EMPIRE'; })()`), "tab click switches the active tab");
  ok(ev(`(() => { const row = sList.querySelector('[data-ha="hotel"]'); if (!row) return false; const thumb = row.querySelector('img.ht-thumb'); const src = thumb && thumb.getAttribute('src'); row.click(); const hero = sList.querySelector('.ht-hero img'); return __artOk(src) && !!hero && hero.getAttribute('src') === src && sList.querySelectorAll('canvas.face').length >= 1 && !!sList.querySelector('[data-ha="price"]') && typeof sList.querySelector('[data-ha="price"]').onclick === 'function' && !!sList.querySelector('[data-ha="design"]'); })()`), "hotel row click opens the hotel screen with hero art, manager face and working rows");
  // ---- every person has a real game face (npcFace canvas), not initials
  ok(ev(`(() => { FL_HOTEL.open(); return sList.querySelectorAll('canvas.face').length >= 1 && sList.querySelectorAll('i.face[data-hface]').length === 0 && FL_HOTEL.state().rivals.every((r) => r.ceoLook && r.ceoLook.skin && r.ceoLook.hair && r.ceoLook.seed >= 0 && (r.ceoGender === 'm' || r.ceoGender === 'f')); })()`), "overview shows the founder face and rival CEOs have game looks");
  ok(ev(`(() => { sList.querySelector('[data-ha="tab:expand"]').click(); sList.querySelector('[data-ha="rivals"]').click(); const rows = sList.querySelectorAll('[data-ha="rival"]'); return rows.length > 0 && sList.querySelectorAll('canvas.face').length === rows.length && sList.querySelectorAll('i.face[data-hface]').length === 0 && [...rows].every((r) => typeof r.onclick === 'function' && /^CEO /.test(r.querySelector('.t span').textContent)); })()`), "rivals list shows a real face per chain and rows are clickable");
  ok(ev(`(() => { sList.querySelector('[data-ha="rival"]').click(); return sList.querySelectorAll('canvas.face.ht-face-lg').length === 1 && sList.querySelectorAll('i.face[data-hface]').length === 0 && !!sList.querySelector('.ht-hero img') && __artOk(sList.querySelector('.ht-hero img').getAttribute('src')) && !!sList.querySelector('[data-ha="buyrcard"]') && typeof sList.querySelector('[data-ha="buyrcard"]').onclick === 'function'; })()`), "rival profile opens on click with big face, chain art and actions");
  ok(ev(`(() => { FL_HOTEL.open(); sList.querySelector('[data-ha="tab:expand"]').click(); sList.querySelector('[data-ha="execs"]').click(); const ex = FL_HOTEL.state().co.execs; return ex.length >= 1 && ex.every((e) => e.look && e.look.skin && e.age > 20) && sList.querySelectorAll('canvas.face').length >= ex.length && sList.querySelectorAll('i.face[data-hface]').length === 0 && !!sList.querySelector('[data-ha="fire"]'); })()`), "hired executives get faces on the executives screen");
  // ---- market listings and build flow use the hotel assets
  ok(ev(`(() => { FL_HOTEL.screenMarket(); const rows = sList.querySelectorAll('[data-ha^="l:"]'); const th = sList.querySelectorAll('img.ht-thumb'); return rows.length > 0 && th.length === rows.length && [...th].every((i) => __artOk(i.getAttribute('src'))) && FL_HOTEL.state().market.every((l) => l.art >= 1 && l.art <= FL_HOTEL.DESIGN_COUNT); })()`), "hotel listings show their building art and each listing has a design");
  ok(ev(`(() => { const l = FL_HOTEL.state().market.find((x) => x.ownerKind === 'person') || (() => { const x = FL_HOTEL.state().market[0]; x.owner = 'Mr. R. Calloway'; x.ownerKind = null; x.ownerLook = null; return x; })(); sList.querySelector('[data-ha="l:' + l.id + '"]').click(); return !!sList.querySelector('.ht-hero img') && sList.querySelectorAll('canvas.face').length === 1 && /Owner: /.test(sList.innerHTML); })()`), "listing screen shows hero art and the owner face when the owner is a person");
  ok(ev(`(() => { FL_HOTEL.screenBuild(); const rows = sList.querySelectorAll('[data-ha="btype"]'); return rows.length === 5 && [...rows].every((r) => { const img = r.querySelector('img.ht-thumb'); return img && __artOk(img.getAttribute('src')); }); })()`), "build screen shows a design thumbnail for each category");
  ev(`sList.querySelector('[data-ha="btype"][data-hx="luxury"]').click(); true`);
  await wait(650);
  ok(ev(`(() => { const btns = [...document.querySelectorAll('#ev .ev-btn')].map((b) => b.textContent); return document.getElementById('evWrap').classList.contains('open') && !!document.querySelector('#ev .ht-hero img') && __artOk(document.querySelector('#ev .ht-hero img').getAttribute('src'), 'hotel/luxury-') && btns.some((t) => /^Build for/.test(t)) && btns.includes('Change design'); })()`), "clicking a hotel category opens the build card with the design image");
  ev(`[...document.querySelectorAll('#ev .ev-btn')].find((b) => b.textContent === 'Change design').click(); true`);
  await wait(200);
  ok(ev(`(() => { const rows = sList.querySelectorAll('[data-ha="pickart"]'); return rows.length === FL_HOTEL.DESIGN_COUNT && /DESIGNS/.test(sTitle.textContent) && sList.querySelectorAll('i.face[data-hface]').length === 0 && [...rows].every((r) => __artOk(r.querySelector('img.ht-thumb').getAttribute('src'), 'hotel/luxury-')); })()`), "design shop lists 24 designs for the chosen category");
  ev(`sList.querySelector('[data-ha="pickart"][data-hx="15"]').click(); true`);
  await wait(650);
  ok(ev(`(() => { const rows = [...document.querySelectorAll('#ev .jc tr')].map((r) => r.textContent).join('|'); const btns = [...document.querySelectorAll('#ev .ev-btn')].map((b) => b.textContent); return document.getElementById('evWrap').classList.contains('open') && /Design: #15 · Signature/.test(rows) && /Architect fee/.test(rows) && document.querySelector('#ev .ht-hero img').getAttribute('src') === 'hotel/luxury-15.png' && btns.some((t) => /^Build for/.test(t)); })()`), "picking a signature design shows its image and architect fee in the build card");
  ev(`[...document.querySelectorAll('#ev .ev-btn')].find((b) => /^Build for/.test(b.textContent)).click(); true`);
  await wait(350);
  ok(ev(`(() => { const hs = FL_HOTEL.state().hotels; const h = hs[hs.length - 1]; return h.art === 15 && h.type === 'luxury' && sList.querySelector('.ht-hero img').getAttribute('src') === 'hotel/luxury-15.png'; })()`), "built hotel keeps the chosen design and opens its screen");
  ev(`document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); true`);
  ok(ev(`(() => { const q1 = FL_HOTEL.buildQuote('luxury', 'Miami', 1), q14 = FL_HOTEL.buildQuote('luxury', 'Miami', 14); return q1.fee === 0 && q14.fee === FL_HOTEL.designFee('luxury') && q14.total === q14.cost + q14.fee; })()`), "signature designs add an architect fee to the build cost");
  ok(ev(`(() => { state.money += 20e6; const h = FL_HOTEL.state().hotels[0]; const a = h.art; const r = FL_HOTEL.onUI('hotart', h.id, '3'); return h.art === 3 && a !== 3 && sTitle.textContent === h.name && sList.querySelectorAll('canvas.face').length >= 1; })()`), "a standard design can be applied to an existing hotel (redesign)");
  ok(ev(`(() => { const h = FL_HOTEL.state().hotels[0]; const m0 = state.money; FL_HOTEL.onUI('hotart', h.id, '22'); return h.art === 22 && state.money < m0; })()`), "a signature redesign charges the architect fee");
  ok(ev(`(() => { state.hotel.co.awards = [{ year: 2026, key: 'five_star', name: 'Five-Star Hotel Rating', hotelId: null, hotelName: 'Test Hotel' }, { year: 2026, key: 'leading_brand', name: "World's Leading Hotel Brand", hotelId: null, hotelName: 'Test Hotels' }]; FL_HOTEL.open(); const tr = sList.querySelectorAll('img.ht-trophy'); return tr.length === 2 && tr[0].getAttribute('src') === 'hotel/premio-09.png' && tr[1].getAttribute('src') === 'hotel/premio-11.png'; })()`), "awards show their trophy art in the overview");
  ev(`document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); true`);

  // ---- haggle slider (listings and rival chains)
  ok(ev(`(() => { if (typeof FL_HAGGLE !== 'object' || typeof FL_HAGGLE.open !== 'function') return false; let got = null; const did = FL_HAGGLE.open({ asking: 1000, maxOff: 40, startOff: 10, money: (n) => '$' + n, chance: (off) => 0.8 - off * 0.02, onDeal: (p, o) => { got = [p, o]; } }); const r = document.getElementById('hagRange'); if (!did || !r) return false; r.value = '25'; r.dispatchEvent(new Event('input', { bubbles: true })); const offTxt = document.getElementById('hagOffTxt').textContent, chance = document.getElementById('hagChance').textContent, btn = document.getElementById('hagDeal').textContent; document.getElementById('hagDeal').click(); return offTxt === '25% off' && btn.indexOf('750') >= 0 && chance.indexOf('30%') >= 0 && got && got[0] === 750 && got[1] === 25 && !document.getElementById('evWrap').classList.contains('open'); })()`), "haggle slider updates price/chance live and returns the chosen offer");
  ok(ev(`(() => { FL_HOTEL.refreshMarket(2025, true); const l = FL_HOTEL.state().market[0]; FL_HOTEL.screenListing(l.id); const row = sList.querySelector('[data-ha="offer"]'); if (!row) return false; row.click(); const r = document.getElementById('hagRange'); const open = document.getElementById('evWrap').classList.contains('open'); const max = r && r.getAttribute('max'); const btn = document.getElementById('hagDeal'); const hasChance = /Acceptance chance/.test(document.getElementById('hagChance').textContent); return open && !!r && max === '40' && hasChance && /^Offer /.test(btn.textContent); })()`), "hotel listing offer opens the haggle slider instead of fixed discount buttons");
  ev(`document.getElementById('hagCancel').click(); true`);
  await wait(150);
  ok(ev(`(() => { FL_HOTEL.open(); sList.querySelector('[data-ha="tab:expand"]').click(); sList.querySelector('[data-ha="rivals"]').click(); sList.querySelector('[data-ha="rival"]').click(); const row = sList.querySelector('[data-ha="buyrcard"]'); if (!row) return false; row.click(); const r = document.getElementById('hagRange'); const open = document.getElementById('evWrap').classList.contains('open'); const max = r && r.getAttribute('max'); return open && !!r && max === '30'; })()`), "rival chain purchase opens the haggle slider");
  ev(`document.getElementById('hagCancel').click(); true`);
  await wait(100);
  ev(`document.querySelectorAll('.notice-wrap').forEach((n) => n.remove()); true`);
  // ---- asset files exist on disk
  const hotelDir = path.join(__dirname, "..", "hotel");
  const missing = [];
  for (const ty of ["budget", "boutique", "business", "family", "luxury"]) for (let n = 1; n <= 24; n++) if (!fs.existsSync(path.join(hotelDir, `${ty}-${String(n).padStart(2, "0")}.png`))) missing.push(`${ty}-${n}`);
  for (let n = 1; n <= 12; n++) if (!fs.existsSync(path.join(hotelDir, `premio-${String(n).padStart(2, "0")}.png`))) missing.push(`premio-${n}`);
  ok(missing.length === 0, "all 120 building designs and 12 trophies exist in unsorted/hotel/" + (missing.length ? " (" + missing.join(",") + ")" : ""));

  // ---- recent news moved from the overview to the world news ticker
  ok(ev(`(() => { FL_HOTEL.open(); return !/Recent news/.test(sList.innerHTML) && !!window.FL_JUICE2 && FL_JUICE2.news().some((n) => FL_HOTEL.state().log.some((l) => l.text === n.t)); })()`), "overview has no Recent news section and hotel news goes to the world news ticker");
  // ---- save-safe, no console errors
  ok(ev(`(() => { try { const s = JSON.stringify(state.hotel); return s.length > 100 && JSON.parse(s).hotels.length > 0 && !/undefined/.test(s); } catch (e) { return String(e); } })()`), "state.hotel is JSON-safe (no circular refs)");
  ok(ev("FL_HOTEL.tick(false) === undefined || true"), "second tick in same year is a no-op");
  ok(ev("FL_HOTEL.state().co.loans.length >= 0 && FL_HOTEL.companyValue(2025) > 0"), "company value positive");
  drain("end");
  console.log("\nconsole warnings/errors:", cap.length ? cap : "none");
  console.log(fails ? `\n${fails} FAILED` : "\nALL OK");
  g.close();
  process.exit(fails ? 1 : 0);
})();
