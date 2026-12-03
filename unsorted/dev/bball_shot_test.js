// bball-shot.js (behind-the-shooter view, aim + hold/release power, 3D ball physics).
// Checks: simulate() shape/rates per mode, physics (ideal shot = swish, weak = short, strong = long/miss),
// play() overlay + escaping, full games driven with mouse events and test hooks, cb once + cleanup, double play,
// Skip, buzzer expiry, keyboard, and every draw path through a canvas stub that rejects NaN/Infinity.
// Run: NODE_PATH=_tmp-harness/node_modules node dev/bball_shot_test.js   (prints "OK" or the FAIL lines)
const fs = require("fs");
const path = require("path");
let JSDOM;
try { ({ JSDOM } = require("jsdom")); } catch (e) { ({ JSDOM } = require(path.resolve(__dirname, "..", "_tmp-harness", "node_modules", "jsdom"))); }

const root = path.resolve(__dirname, "..");
const src = fs.readFileSync(path.join(root, "bball-shot.js"), "utf8");
const sfxSrc = fs.readFileSync(path.join(root, "bball-sfx.js"), "utf8");
const dom = new JSDOM('<!doctype html><html><head></head><body><div class="phone"><div id="x">game</div></div></body></html>', { runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.console.warn = () => {};
w.console.log = () => {};
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };

// canvas 2d stub: every method is a no-op that checks its numeric args are finite
let badArgs = 0, drawCalls = 0;
const mkCtx = () => {
  const store = {};
  const grad = { addColorStop() {} };
  return new Proxy(store, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === "createLinearGradient" || k === "createRadialGradient") return (...a) => { if (a.some((v) => typeof v !== "number" || !isFinite(v))) badArgs++; return grad; };
      if (k === "measureText") return () => ({ width: 40 });
      return (...a) => {
        drawCalls++;
        if (a.some((v) => typeof v === "number" && !isFinite(v))) { badArgs++; if (badArgs < 4) console.log("FAIL non-finite arg in ctx." + String(k) + "(" + a.join(",") + ")"); }
      };
    },
    set(t, k, v) { t[k] = v; return true; },
    has() { return true; }
  });
};
w.HTMLCanvasElement.prototype.getContext = function () { return this._ctx || (this._ctx = mkCtx()); };

// sfx module with a fake AudioContext that records nothing (only checks it loads and the new API exists)
w.eval(sfxSrc);
const S = w.FL_BBSFX;
ok(S && ["swish", "rim", "brick", "air", "buzzer", "cheer", "groan", "bounce", "board", "charge", "whistle", "shot", "end"].every((k) => typeof S[k] === "function"), "FL_BBSFX API (old + new)");
const sfxLog = [];
for (const k of Object.keys(S)) { const f = S[k]; S[k] = (...a) => { sfxLog.push(k); try { f(...a); } catch (e) { ok(false, "sfx " + k + " threw"); } }; }

let sounds = 0;
w.play = () => { sounds++; };
w.eval(src);
const B = w.FL_BBSHOT;
ok(B && typeof B.play === "function" && typeof B.simulate === "function" && typeof B.open === "function" && typeof B.close === "function" && typeof B.active === "function", "API present");

// ---------------------------------------------------------------- simulate shape for the 5 modes
const MODES = ["finals", "buzzer", "freethrow", "hs", "practice"];
for (const mode of MODES) {
  for (let i = 0; i < 50; i++) {
    const r = B.simulate({ mode, skill: i * 2, clutch: 100 - i * 2 });
    const keys = ["made", "attempts", "points", "win", "perfect", "streak", "summary", "mode", "scoreMe", "scoreOpp"];
    const shape = keys.every((k) => k in r) && ["made", "attempts", "points", "streak"].every((k) => Number.isInteger(r[k]) && r[k] >= 0) &&
      typeof r.perfect === "boolean" && typeof r.summary === "string" && r.summary.length > 5 && (r.win === null || typeof r.win === "boolean");
    if (!shape) { ok(false, mode + " bad shape " + JSON.stringify(r)); break; }
    if (r.made > r.attempts || r.streak > r.made || r.attempts < 1) { ok(false, mode + " bad counts " + JSON.stringify(r)); break; }
    if (mode === "practice" && r.win !== null) { ok(false, "practice win should be null"); break; }
    if (["finals", "buzzer", "hs"].includes(mode) && typeof r.win !== "boolean") { ok(false, mode + " win should be bool"); break; }
    if (mode === "buzzer" && r.win !== (r.scoreMe > r.scoreOpp)) { ok(false, "buzzer win mismatch"); break; }
  }
}
ok(B.simulate({ mode: "freethrow", shots: 3 }).attempts === 3, "freethrow shots=3");
ok(B.simulate({ mode: "freethrow" }).win === null, "freethrow without score -> win null");
ok(typeof B.simulate({ mode: "freethrow", scoreMe: 99, scoreOpp: 100 }).win === "boolean", "freethrow with score -> win bool");
ok(B.simulate({ mode: "bogus" }).mode === "practice", "unknown mode -> practice");
ok(JSON.stringify(B.simulate({ mode: "finals", seed: 7, skill: 50 })) === JSON.stringify(B.simulate({ mode: "finals", seed: 7, skill: 50 })), "seeded simulate deterministic");

// skill matters + target rates (2-pt jumpers in practice have no pressure: use hs-free practice mix -> check freethrow-free rate via many shots)
for (const mode of ["practice", "finals", "freethrow"]) {
  let hi = 0, lo = 0, ha = 0, la = 0;
  for (let i = 0; i < 1000; i++) {
    const a = B.simulate({ mode, skill: 90, clutch: 60 }), b = B.simulate({ mode, skill: 15, clutch: 60 });
    hi += a.made; ha += a.attempts; lo += b.made; la += b.attempts;
  }
  ok(hi / ha > lo / la + 0.05, mode + " skill high > low (" + (hi / ha).toFixed(2) + " vs " + (lo / la).toFixed(2) + ")");
}
const rate = (skill) => { let m = 0, a = 0; for (let i = 0; i < 1500; i++) { const r = B.simulate({ mode: "practice", skill, shots: 10 }); m += r.made; a += r.attempts; } return m / a; };
const r20 = rate(20), r50 = rate(50), r90 = rate(90);
ok(r20 > 0.36 && r20 < 0.56 && r50 > 0.56 && r50 < 0.76 && r90 > 0.8 && r90 < 0.96, "practice rates ~50/70/92 (got " + [r20, r50, r90].map((x) => x.toFixed(2)).join("/") + ")");
let bw = 0, bl = 0;
for (let i = 0; i < 1000; i++) bw += B.simulate({ mode: "buzzer", skill: 90, clutch: 90 }).win ? 1 : 0;
for (let i = 0; i < 1000; i++) bl += B.simulate({ mode: "buzzer", skill: 10, clutch: 10 }).win ? 1 : 0;
ok(bw > bl, "buzzer win rate high > low (" + bw + " vs " + bl + ")");

// ---------------------------------------------------------------- physics
const X = B._phys;
const fly = (D, ax, ay, power, zone) => {
  const b = X.launchBall(D, ax, ay, power, zone == null ? 0.05 : zone);
  const ev = [];
  for (let t = 0; t < 5 && !(b.made && b.y < 1) && !(b.floor && !b.made); t += 1 / 60) X.stepBall(b, 1 / 60, (k) => ev.push(k));
  return { b, ev };
};
for (const [dn, D] of Object.entries(X.DIST)) {
  for (const ay of [-1, 0, 1]) {
    const p = X.shotParams(D, 0, ay).p;
    const { b, ev } = fly(D, 0, ay, p);
    ok(b.made && !b.rim && !b.board && ev[0] === "in", "ideal " + dn + " arc " + ay + " = swish (made " + b.made + " rim " + b.rim + " board " + b.board + ")");
  }
  const p = X.shotParams(D, 0, 0).p;
  const zone = 0.05;
  ok(fly(D, 0, 0, p + zone * 0.9, zone).b.made && fly(D, 0, 0, p - zone * 0.9, zone).b.made, dn + " inside the green zone still goes in");
  const short = fly(D, 0, 0, p - 0.25, zone).b;
  ok(!short.made && !short.rim && !short.board && (short.crossZ == null || short.crossZ < D - 0.3), dn + " weak shot = short air ball");
  const long = fly(D, 0, 0, p + 0.25, zone).b;
  ok(!long.made && (long.board > 0 || long.landZ > D), dn + " strong shot = long / off the glass");
  const wide = fly(D, 0.6, 0, p, zone).b;
  ok(!wide.made && !wide.rim, dn + " aimed 0.6m wide misses clean");
}
// near misses touch the rim at least sometimes, and some rim touches still drop (rim-in) -> physics not binary
let rimTouch = 0, rimIn = 0, bank = 0;
for (let i = 0; i < 200; i++) {
  const D = X.DIST.mid, ax = (i % 20 - 10) * 0.016, dp = (Math.floor(i / 20) - 5) * 0.012;
  const { b } = fly(D, ax, 0, X.shotParams(D, ax, 0).p + dp, 0.0);
  if (b.rim) rimTouch++;
  if (b.rim && b.made) rimIn++;
  if (b.board && b.made) bank++;
}
ok(rimTouch > 20 && rimIn > 3, "rim contacts happen and some roll in (touch " + rimTouch + ", in " + rimIn + ", bank " + bank + ")");
ok(Math.abs(X.effErr(0.03, 0.05)) < 0.005 && Math.abs(X.effErr(0.2, 0.05)) > 0.1, "green zone assist");

// ---------------------------------------------------------------- play: overlay, html escaped, cb once, cleanup
const doc = w.document;
const extra = () => doc.body.querySelectorAll(".bbs-ov").length + (doc.getElementById("bbs-style") ? 1 : 0);
const canvasEl = () => doc.querySelector(".bbs-ov canvas");
const PEv = typeof w.PointerEvent === "function";
const ptr = (type, x, y, pt) => canvasEl().dispatchEvent(PEv ? new w.PointerEvent("pointer" + type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType: pt || "mouse" }) : new w.MouseEvent("mouse" + type, { bubbles: true, cancelable: true, clientX: x, clientY: y }));
const mouse = (type, el, x, y) => ptr(type.replace(/^mouse/, ""), x, y, "mouse");
let calls = [];
B.play({ mode: "finals", myTeam: { name: "<b>Me</b>", logo: "nope.png", color: "red;}" }, oppTeam: { name: "Opp\"><img src=x onerror=alert(1)>", color: "#123" }, title: "<script>x</script>", skill: 80, clutch: 50 }, (r) => calls.push(r));
const ov = doc.querySelector(".phone .bbs-ov");
ok(!!ov, "overlay mounted inside .phone");
ok(ov && /fixed|absolute/.test(ov.style.position) && ov.style.position === "absolute", "overlay absolute inside .phone");
ok(B.active(), "active() true");
ok(ov && !ov.querySelector("script") && !ov.querySelector("img[onerror]") && !ov.innerHTML.includes("<b>Me"), "dynamic HTML escaped");
ok(ov && !/red;\}/.test(ov.innerHTML), "bad color sanitized");
ok(sfxLog.includes("whistle"), "whistle at tip-off");
// play the whole game with real mouse events: press on the canvas, wait, release on the window
let guard = 0, presses = 0;
const st = () => B._state();
while (st() && st().phase !== "end" && guard++ < 4000) {
  const s = st();
  if (s.phase === "aim" && !s.charging) { mouse("mousemove", null, 180, 150); mouse("mousedown", null, 180, 150); presses++; }
  else if (s.phase === "aim" && s.charging && s.chargeT > 0.4) mouse("mouseup", null, 180, 150);
  else if (s.phase === "intro" || s.phase === "opp") mouse("mousedown", null, 10, 10), mouse("mouseup", null, 10, 10);
  B._step(0.05);
}
ok(st() && st().phase === "end", "finals reaches end screen with mouse press/release");
ok(presses >= 5, "shots taken with mouse (" + presses + ")");
ok(st() && st().m.log.every((l) => l.kind !== "late"), "no shot-clock violations when releasing in time");
ok(st() && st().m.log.length === st().result.attempts, "each release recorded once");
const cont = doc.querySelector('.bbs-end [data-k="cont"]');
ok(!!cont, "Continue button shown");
cont && cont.click();
cont && cont.click();
ok(calls.length === 1, "cb called once (got " + calls.length + ")");
ok(calls[0] && calls[0].attempts >= 1 && typeof calls[0].win === "boolean" && calls[0].mode === "finals", "cb result shape");
ok(extra() === 0 && !B.active(), "DOM cleaned after Continue");
ok(doc.getElementById("x") && doc.getElementById("x").textContent === "game", "game DOM untouched");

// perfect practice with the test hook (ideal power, center aim) on skill 100: every shot goes in; physics sounds fire
calls = [];
sfxLog.length = 0;
B.play({ mode: "practice", shots: 6, skill: 100, clutch: 100, seed: 3 }, (r) => calls.push(r));
guard = 0;
while (st() && st().phase !== "end" && guard++ < 4000) {
  const s = st();
  if (s.phase === "aim") { s.aim.x = -s.wob.x; s.aim.y = -s.wob.y; B._tap(); }
  else if (s.phase === "intro") B._tap();
  B._step(1 / 30);
}
ok(st() && st().result && st().result.made === 6 && st().result.perfect, "ideal releases = 6/6 (" + (st() && st().result && st().result.made) + ")");
ok(st() && st().m.log.every((l) => l.kind === "swish"), "ideal releases are swishes (" + (st() && st().m.log.map((l) => l.kind).join(",")) + ")");
ok(sfxLog.includes("swish") && sfxLog.includes("bounce"), "swish + floor bounce sounds");
doc.querySelector('[data-k="cont"]').click();
ok(calls.length === 1 && calls[0].win === null && extra() === 0, "practice cb win null + cleaned");

// bad releases: power 0 -> air balls (short), power 1 -> long / glass misses
calls = [];
B.play({ mode: "practice", shots: 4, skill: 50 }, (r) => calls.push(r));
guard = 0;
let k = 0;
while (st() && st().phase !== "end" && guard++ < 4000) {
  const s = st();
  if (s.phase === "aim") B._tap(k++ % 2 ? 1 : 0);
  else if (s.phase === "intro") B._tap();
  B._step(1 / 30);
}
const kinds = st().m.log.map((l) => l.kind);
ok(st().result.made === 0 && kinds.includes("short") && kinds.some((x) => x === "long" || x === "board" || x === "brick" || x === "rimout"), "bad power misses (" + kinds.join(",") + ")");
B.close();
ok(calls.length === 1 && extra() === 0, "close() after end fires cb once");

// keyboard: Space hold/release shoots, arrows aim
calls = [];
B.play({ mode: "freethrow", shots: 2, skill: 60 }, (r) => calls.push(r));
const key = (type, o) => doc.dispatchEvent(new w.KeyboardEvent(type, Object.assign({ bubbles: true, cancelable: true }, o)));
guard = 0;
while (st() && st().phase !== "end" && guard++ < 4000) {
  const s = st();
  if (s.phase === "intro") key("keydown", { key: " ", code: "Space" }), key("keyup", { key: " ", code: "Space" });
  else if (s.phase === "aim" && !s.charging) { key("keydown", { key: "ArrowRight" }); key("keydown", { key: "ArrowUp" }); key("keydown", { key: " ", code: "Space" }); }
  else if (s.phase === "aim" && s.chargeT > 0.3) key("keyup", { key: " ", code: "Space" });
  B._step(0.05);
}
ok(st() && st().phase === "end" && st().result.attempts === 2, "freethrow played with Space");
key("keydown", { key: " ", code: "Space" });
ok(calls.length === 1 && extra() === 0, "Space on end screen continues + cleans");

// touch-style drag aim: relative to the press point
B.play({ mode: "practice", shots: 1 }, () => {});
while (st().phase !== "aim") B._step(0.05);
const cv = canvasEl();
const touch = (type, x, y) => {
  if (PEv) return ptr({ touchstart: "down", touchmove: "move", touchend: "up" }[type], x, y, "touch");
  const e = new w.Event(type, { bubbles: true, cancelable: true }); const t = { clientX: x, clientY: y }; e.touches = type === "touchend" ? [] : [t]; e.changedTouches = [t]; cv.dispatchEvent(e);
};
touch("touchstart", 100, 400);
ok(st().charging && Math.abs(st().aim.x) < 1e-9, "touch press does not jump the aim");
touch("touchmove", 130, 370);
ok(st().aim.x > 0.05 && st().aim.y > 0.3, "touch drag moves aim right/up");
B._step(0.3);
touch("touchend", 130, 370);
ok(st().phase === "flight", "touch release shoots");
B.close();

// shot clock expiry with no input still ends (buzzer) and is a late miss
calls = [];
B.play({ mode: "buzzer", seconds: 2 }, (r) => calls.push(r));
guard = 0;
while (st() && st().phase !== "end" && guard++ < 2000) B._step(0.05);
ok(st() && st().phase === "end", "buzzer ends on its own (shot clock)");
ok(st() && st().result.attempts === 1 && st().result.made === 0 && st().m.log[0].kind === "late", "late buzzer shot is a miss");
ok(sfxLog.includes("shot") || sfxLog.includes("buzzer"), "buzzer sound on violation");
doc.querySelector('[data-k="cont"]').click();
ok(calls.length === 1 && extra() === 0, "buzzer Continue");

// double play: first gets a simulated result, only one overlay remains
const c1 = [], c2 = [];
B.play({ mode: "practice", shots: 4 }, (r) => c1.push(r));
B.play({ mode: "hs" }, (r) => c2.push(r));
ok(doc.querySelectorAll(".bbs-ov").length === 1, "double play keeps one overlay");
ok(c1.length === 1 && c1[0].attempts === 4 && c2.length === 0, "first play closed with simulated result");
B.close();
B.close();
ok(c2.length === 1 && extra() === 0, "close() fires second cb once and cleans");
ok(doc.querySelectorAll("style").length === 0, "no leftover style tags");

// close mid-flight: shot in the air is simulated, cb once
const c4 = [];
B.play({ mode: "freethrow", shots: 3 }, (r) => c4.push(r));
while (st().phase !== "aim") B._step(0.05);
B._tap();
B._step(0.1);
ok(st().phase === "flight", "ball in flight");
B.close();
ok(c4.length === 1 && c4[0].attempts === 3 && extra() === 0, "close() mid-flight -> 3 attempts, cleaned");

// Skip button
const c3 = [];
B.play({ mode: "freethrow", shots: 3 }, (r) => c3.push(r));
doc.querySelector('[data-k="skip"]').click();
ok(B._state().phase === "end", "Skip goes to end screen");
doc.querySelector('[data-k="cont"]').click();
ok(c3.length === 1 && c3[0].attempts === 3 && extra() === 0, "Skip + Continue");

// throwing cb does not break cleanup
B.play({ mode: "practice" }, () => { throw new Error("boom"); });
B.close();
ok(extra() === 0 && !B.active(), "throwing cb still cleans");
ok(sounds > 0, "play('choice') used when present");
ok(drawCalls > 1000 && badArgs === 0, "draw paths ran with finite args (calls " + drawCalls + ", bad " + badArgs + ")");

console.log(fails ? "FALLAS: " + fails : "OK");
process.exit(fails ? 1 : 0);
