/* [mod] Track & Field data (track-data.js). Loaded before track.js. Defines window.FL_TRACK_DATA.
 * Events: id, name, group (sprint|mid|dist|hurdle|jump|throw|multi|road), kind (time|dist|pts), world records and an average
 * high-school mark for men (m) and women (w). Records are approximate (end of 2025) and the game moves them as the sim goes.
 * Time marks are in seconds, distances in meters, combined events in points.
 * w (skill weights): spd speed, acc start and reaction, end endurance, pwr explosive power, tec technique, str strength, men mental, dura durability.
 */
(() => {
  "use strict";
  if (window.FL_TRACK_DATA) return;
  const T = (m, s) => m * 60 + s;
  const E = (id, name, group, kind, wrM, wrW, hsM, hsW, w, o) => ({ id, name, group, kind, wr: { m: wrM, w: wrW }, hs: { m: hsM, w: hsW }, w, ...(o || {}) });
  const EVENTS = [
    E("100", "100m", "sprint", "time", 9.58, 10.49, 12.4, 14.0, { spd: 1.6, acc: 1.4, pwr: 0.8, tec: 0.6, men: 0.5 }, { stages: "hcp" }),
    E("200", "200m", "sprint", "time", 19.19, 21.34, 25.2, 28.5, { spd: 1.6, acc: 0.8, end: 0.7, pwr: 0.6, tec: 0.6, men: 0.5 }, { stages: "hcp" }),
    E("400", "400m", "sprint", "time", 43.03, 47.6, 56.5, 65.0, { spd: 1.2, end: 1.5, pwr: 0.5, tec: 0.5, men: 0.6 }, { stages: "hcp" }),
    E("800", "800m", "mid", "time", T(1, 40.91), T(1, 53.28), T(2, 16), T(2, 40), { end: 1.6, spd: 0.9, tec: 0.6, men: 0.8 }, { stages: "hcp" }),
    E("1500", "1500m", "mid", "time", T(3, 26.0), T(3, 49.04), T(4, 45), T(5, 25), { end: 1.8, spd: 0.6, tec: 0.5, men: 0.9 }, { stages: "cp" }),
    E("1600", "1600m", "mid", "time", T(3, 41.5), T(4, 5.5), T(5, 5), T(5, 50), { end: 1.8, spd: 0.6, tec: 0.5, men: 0.9 }, { stages: "h" }),
    E("3200", "3200m", "dist", "time", T(7, 53), T(8, 42), T(11, 20), T(12, 50), { end: 2.0, spd: 0.4, tec: 0.4, men: 1.0 }, { stages: "h" }),
    E("5000", "5000m", "dist", "time", T(12, 35.36), T(13, 58.06), T(16, 50), T(19, 30), { end: 2.0, spd: 0.4, tec: 0.4, men: 1.0 }, { stages: "cp" }),
    E("10000", "10,000m", "dist", "time", T(26, 11.0), T(28, 46.03), T(35, 30), T(41, 30), { end: 2.2, men: 1.2, dura: 1.0, tec: 0.3 }, { stages: "cp" }),
    E("110H", "110m Hurdles", "hurdle", "time", 12.8, 12.12, 16.8, 17.0, { spd: 1.2, tec: 1.4, acc: 0.8, pwr: 0.6, men: 0.5 }, { stages: "hcp", wName: "100m Hurdles" }),
    E("400H", "400m Hurdles", "hurdle", "time", 45.94, 50.37, 62.0, 70.0, { spd: 1.0, end: 1.0, tec: 1.4, men: 0.6 }, { stages: "hcp" }),
    E("LJ", "Long Jump", "jump", "dist", 8.95, 7.52, 5.6, 4.6, { spd: 1.4, pwr: 1.3, tec: 1.2, acc: 0.5 }, { stages: "hcp" }),
    E("HJ", "High Jump", "jump", "dist", 2.45, 2.1, 1.75, 1.45, { pwr: 1.4, tec: 1.6, spd: 0.5, men: 0.6 }, { stages: "hcp" }),
    E("TJ", "Triple Jump", "jump", "dist", 18.29, 15.67, 11.8, 9.9, { pwr: 1.2, tec: 1.5, spd: 1.0 }, { stages: "hcp" }),
    E("PV", "Pole Vault", "jump", "dist", 6.3, 5.06, 3.6, 2.8, { spd: 1.0, tec: 1.8, pwr: 0.8, men: 0.8, str: 0.3 }, { stages: "hcp" }),
    E("SP", "Shot Put", "throw", "dist", 23.56, 22.63, 12.6, 10.4, { str: 1.8, pwr: 1.4, tec: 1.2, spd: 0.3 }, { stages: "hcp" }),
    E("DT", "Discus", "throw", "dist", 74.35, 76.8, 38.0, 30.0, { str: 1.4, pwr: 1.2, tec: 1.6, spd: 0.3 }, { stages: "hcp" }),
    E("JT", "Javelin", "throw", "dist", 98.48, 72.28, 44.0, 32.0, { pwr: 1.4, tec: 1.5, spd: 0.8, str: 0.6 }, { stages: "hcp" }),
    E("DEC", "Decathlon", "multi", "pts", 9126, 9126, 4900, 4900, { spd: 1.0, pwr: 1.0, end: 0.8, tec: 1.0, str: 0.6, men: 0.6 }, { stages: "cp", only: "m" }),
    E("HEP", "Heptathlon", "multi", "pts", 7291, 7291, 4300, 4300, { spd: 1.0, pwr: 1.0, end: 0.8, tec: 1.0, str: 0.6, men: 0.6 }, { stages: "cp", only: "w" }),
    E("MAR", "Marathon", "road", "time", T(120, 35), T(129, 56), T(190, 0), T(215, 0), { end: 2.2, men: 1.2, dura: 1.0, tec: 0.3 }, { stages: "p", minAge: 20 }),
  ];
  // team events (not part of the 21 individual events): the leg event decides who can run them
  const RELAYS = [
    { id: "4x100", name: "4x100m Relay", leg: "100", group: "sprint", kind: "time", wr: { m: 36.84, w: 40.82 }, hs: { m: 46.8, w: 54.0 } },
    { id: "4x400", name: "4x400m Relay", leg: "400", group: "sprint", kind: "time", wr: { m: 174.29, w: 195.17 }, hs: { m: 222, w: 258 } },
  ];
  // body model: ideal BMI and height (cm) per group, used for a small edge (-12..+4) on the event score
  const BODY = {
    sprint: { bmi: 23.2, h: 181 }, mid: { bmi: 20.6, h: 178 }, dist: { bmi: 19.6, h: 174 }, hurdle: { bmi: 22.4, h: 187 }, jump: { bmi: 22.3, h: 186 },
    throw: { bmi: 31, h: 192 }, multi: { bmi: 24, h: 187 }, road: { bmi: 19.2, h: 172 },
  };
  // peak age window per group
  const PEAK = { sprint: [23, 29], mid: [24, 30], dist: [25, 32], hurdle: [24, 30], jump: [24, 30], throw: [26, 33], multi: [25, 30], road: [27, 36] };
  const RANKS = [
    "High School Athlete", "College Athlete", "Collegiate Champion", "Professional Athlete", "National Champion",
    "World Champion", "Olympic Athlete", "Olympic Medalist", "World Record Holder", "Track & Field Legend",
  ];
  const MINI_BY = { sprint: "sprint", mid: "mid", dist: "mid", hurdle: "hurdle", jump: "jump", throw: "throw", multi: "multi", road: "mid" };
  const BRANDS = ["Strideline", "Apex Kicks", "Volt Athletics", "Northpeak", "Gridiron Co.", "Meridian Sport", "Ironleaf"];
  const CLUBS = ["Pacific Track Club", "Rocky Mountain Elite", "Atlantic Distance Project", "Sunbelt Sprint Group", "Lakeshore Athletics", "Highland Harriers", "Metro Speed Lab"];
  const TIER1 = ["us", "jm", "ke", "et", "gb", "jp", "ca", "au", "fr", "de", "it", "es", "nl", "pl", "cn", "br", "cu", "ng", "za", "no", "se", "ug", "bw", "tr"];
  window.FL_TRACK_DATA = { events: EVENTS, relays: RELAYS, body: BODY, peak: PEAK, ranks: RANKS, miniBy: MINI_BY, brands: BRANDS, clubs: CLUBS, tier1: TIER1 };
})();
