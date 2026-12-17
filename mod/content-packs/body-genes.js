/* [base] Body genes: height, weight (kg) and wingspan, inherited from the family.
 *
 * Every person in a life gets a genetic potential for height, weight and span.
 * The player inherits from both parents (with regression to the mean and noise),
 * siblings and children inherit the same way, and custom life can set its own.
 * Height/weight/span are then grown into year by year, and the adult body decides
 * how well each sport fits and how some everyday moments play out.
 *
 * State: state.body (JSON only, per life). Exposed: window.FL_BODY
 */
(() => {
  "use strict";
  if (window.FL_BODY) return;

  // ------------------------------------------------------------------ math helpers
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v * 10) / 10;
  const H_MEAN = { m: 176, f: 163 };
  const H_SD = { m: 7.4, f: 6.8 };
  const BMI_MEAN = 25.6;
  const BMI_SD = 4.6;

  const erf = (x) => {
    const s = x < 0 ? -1 : 1;
    x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y =
      1 -
      ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
        t *
        Math.exp(-x * x);
    return s * y;
  };
  const pct = (v, mean, sd) => Math.round(100 * clamp(0.5 * (1 + erf((v - mean) / (sd * Math.SQRT2))), 0, 1));

  const hash = (s) => {
    s = String(s);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) (h ^= s.charCodeAt(i)), (h = Math.imul(h, 16777619));
    return h >>> 0;
  };
  const rngFrom = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // ~unit standard deviation normal-ish noise
  const gauss = (rng) => (rng() + rng() + rng() + rng() + rng() + rng() - 3) * 1.4142;

  // ------------------------------------------------------------------ growth curves
  // fraction of the adult height by age (boys), index = age
  const HF = [0.28, 0.43, 0.49, 0.53, 0.57, 0.61, 0.65, 0.68, 0.71, 0.74, 0.77, 0.8, 0.84, 0.88, 0.92, 0.955, 0.98, 0.995, 1, 1, 1];
  // fraction of the adult weight by age
  const WF = [0.055, 0.135, 0.19, 0.22, 0.25, 0.28, 0.31, 0.34, 0.37, 0.41, 0.45, 0.5, 0.56, 0.63, 0.71, 0.79, 0.87, 0.93, 0.97, 0.99, 1];

  const curOf = (b) => {
    const age = Math.max(0, Number(state.age) || 0);
    const sex = state.gender === "f" ? "f" : "m";
    // girls finish growing a little earlier
    const i = clamp(age + (sex === "f" && age >= 3 ? 1 : 0), 0, 20);
    const gf = HF[i];
    const wf = WF[i];
    let h = b.hp * (age >= 20 ? 1 : gf);
    if (age > 45) h -= Math.min(6, (age - 45) * 0.06); // everybody shrinks a little
    const w = Math.max(2.5, b.wp * (age >= 20 ? 1 : wf) + (Number(b.dw) || 0));
    const s = h * (b.ratio || 1.02);
    return { h: Math.round(h), w: r1(w), s: Math.round(s) };
  };

  const bmiOf = (c) => c.w / Math.pow(c.h / 100, 2);

  // ------------------------------------------------------------------ potentials
  // A person's genetic potential, stable for the whole life (seeded on the person).
  const potOf = (p) => {
    if (!p) return null;
    if (p.phys && Number.isFinite(p.phys.h)) return p.phys;
    const sex = (p.gender || p.g || p.sex) === "f" ? "f" : "m";
    const seed = hash(`${p.first || p.name || "p"}|${p.role || p.kind || ""}|${sex}`);
    const rng = rngFrom(seed);
    const h = clamp(H_MEAN[sex] + gauss(rng) * H_SD[sex], sex === "f" ? 140 : 150, sex === "f" ? 196 : 214);
    const bmi = clamp(BMI_MEAN + gauss(rng) * BMI_SD, 17.5, 38);
    const ratio = clamp((sex === "f" ? 1.0 : 1.03) + gauss(rng) * 0.02, 0.94, 1.12);
    p.phys = { h: Math.round(h), w: Math.round(((bmi * h * h) / 10000) * 10) / 10, s: Math.round(h * ratio), ratio: r1(ratio * 1000) / 1000, bmi: r1(bmi) };
    return p.phys;
  };

  const inherit = (dad, mom, sex) => {
    const dp = potOf(dad),
      mp = potOf(mom);
    const rng = rngFrom(hash(`${(dad && dad.first) || "d"}|${(mom && mom.first) || "m"}|${sex}|${Math.random()}`));
    const mid = dp && mp ? (dp.h + mp.h) / 2 : (H_MEAN.m + H_MEAN.f) / 2;
    const mean = H_MEAN[sex];
    const POP_MID = (H_MEAN.m + H_MEAN.f) / 2;
    // regression to the mean keeps every generation from running away; average
    // parents still produce an average son/daughter because the midparent is
    // compared against the population midparent, not against your own sex mean
    const h = clamp(mean + (mid - POP_MID) * 0.72 + gauss(rng) * 5.2, 140, 215);
    const midBmi = dp && mp ? (dp.bmi + mp.bmi) / 2 : BMI_MEAN;
    const bmi = clamp(BMI_MEAN + (midBmi - BMI_MEAN) * 0.55 + gauss(rng) * 3.4, 16.5, 40);
    const midRatio = dp && mp ? (dp.ratio + mp.ratio) / 2 : sex === "f" ? 1.0 : 1.03;
    const ratio = clamp(midRatio + gauss(rng) * 0.015, 0.94, 1.12);
    return {
      hp: Math.round(h),
      wp: Math.round(((bmi * h * h) / 10000) * 10) / 10,
      ratio: Math.round(ratio * 1000) / 1000,
      bmi: r1(bmi),
    };
  };

  const B = () => {
    if (!state.body || typeof state.body !== "object") state.body = { v: 1 };
    return state.body;
  };
  const parentsOf = () => {
    const ps = state.parents || [];
    return {
      dad: ps.find((p) => p && p.gender === "m") || ps[0] || null,
      mom: ps.find((p) => p && p.gender === "f") || ps[1] || null,
    };
  };

  const initPlayer = () => {
    const b = B();
    if (b.ready) return b;
    const { dad, mom } = parentsOf();
    const sex = state.gender === "f" ? "f" : "m";
    const g = inherit(dad, mom, sex);
    state.body = { v: 1, ready: 1, custom: false, sex, hp: g.hp, wp: g.wp, ratio: g.ratio, dw: 0, bmi: g.bmi };
    return state.body;
  };

  const resetFamily = () => {
    const { dad, mom } = parentsOf();
    const sex = state.gender === "f" ? "f" : "m";
    const g = inherit(dad, mom, sex);
    state.body = { ...B(), ready: 1, custom: false, sex, hp: g.hp, wp: g.wp, ratio: g.ratio, bmi: g.bmi };
    return state.body;
  };

  // ------------------------------------------------------------------ sports fit
  // Positive = your body helps in that sport, negative = it works against you.
  const SPORTS = [
    ["basketball", FL_I18N.L("RELATIONSHIPS_AND_BASKETBALL")],
    ["soccer", L("BODY_GENES_FOOTBALL_SOCCER")],
    ["goalkeeper", FL_I18N.L("BODY_GENES_GOALKEEPER")],
    ["tennis", FL_I18N.L("RELATIONSHIPS_AND_TENNIS")],
    ["swim", FL_I18N.L("BODY_GENES_SWIMMING")],
    ["volleyball", FL_I18N.L("HEALTH_AND_VOLLEYBALL")],
    ["boxing", FL_I18N.L("RELATIONSHIPS_AND_BOXING")],
    ["rowing", FL_I18N.L("BODY_GENES_ROWING")],
    ["track", L("BODY_GENES_TRACK_FIELD")],
    ["gymnastics", FL_I18N.L("BODY_GENES_GYMNASTICS")],
    ["wrestling", FL_I18N.L("BODY_GENES_WRESTLING")],
    ["baseball", FL_I18N.L("RELATIONSHIPS_AND_BASEBALL")],
    ["hockey", L("BODY_GENES_ICE_HOCKEY")],
  ];

  const edgeOf = (p, sport, pos) => {
    if (!p) return 0;
    const H = p.h,
      W = p.w,
      S = p.s;
    const bmi = W / Math.pow(H / 100, 2);
    const fat = Math.max(0, bmi - 26);
    const thin = Math.max(0, 21 - bmi);
    const big = /^(C|PF)$/.test(String(pos || "")) || /center|power/i.test(String(pos || ""));
    switch (sport) {
      case "basketball":
        return clamp((H - 190) * (big ? 1.05 : 0.6) + (S - 200) * (big ? 0.5 : 0.32) - fat * 1.1 - thin * 1.4, -24, 24);
      case "soccer":
        return clamp((H - 178) * 0.16 + (S - 192) * 0.2 - fat * 1.5 - thin * 0.5, -14, 12);
      case "goalkeeper":
        return clamp((H - 186) * 0.85 + (S - 196) * 0.25 - fat * 1.1, -18, 18);
      case "tennis":
        return clamp((S - 190) * 0.55 + (H - 178) * 0.2 - fat * 1.4 - thin * 0.8, -16, 18);
      case "swim":
        return clamp((S - 196) * 0.6 + (H - 180) * 0.22 - fat * 1.8 + thin * 0.6, -18, 20);
      case "volleyball":
        return clamp((H - 188) * 0.95 + (S - 196) * 0.3 - fat * 1.2, -20, 22);
      case "boxing":
        return clamp((S - 188) * 0.75 + (H - 178) * 0.12 - fat * 0.6, -16, 18);
      case "rowing":
        return clamp((H - 180) * 0.45 + (W - 80) * 0.09 + (S - 192) * 0.2 - thin * 1.6, -16, 16);
      case "track":
        return clamp((H - 176) * 0.06 - fat * 2.2 - thin * 1.2, -18, 8);
      case "gymnastics":
        return clamp((172 - H) * 0.5 + (24 - bmi) * 1.1 + thin * 1.2, -22, 16);
      case "wrestling":
        return clamp((W - 72) * 0.1 + (S - 188) * 0.2 - Math.abs(bmi - 26) * 0.8, -14, 14);
      case "baseball":
        return clamp((S - 190) * 0.65 + (H - 178) * 0.1 - fat * 1.2, -16, 18);
      case "hockey":
        return clamp((W - 82) * 0.12 + (H - 178) * 0.15 - fat * 1.4, -15, 15);
      default:
        return 0;
    }
  };

  // ------------------------------------------------------------------ year tick
  const drifts = (b, cur, age) => {
    const bmi = bmiOf(cur);
    if (age < 18) return;
    const health = Number(state.stats && state.stats.Health) || 70;
    let d = 0;
    if (health >= 80) d -= 0.18;
    else if (health < 40) d += 0.85;
    else d += 0.08;
    if (bmi > 32) d += 0.35;
    if (bmi < 17.5) d -= 0.2;
    if (state.futbol && (state.futbol.active || state.futbol.youth)) d -= 0.35;
    if (state.nba && state.nba.active) d -= 0.3;
    b.dw = clamp((Number(b.dw) || 0) + d, -b.wp * 0.22, b.wp * 0.55);
  };

  const healthTick = (cur) => {
    if (!state.stats) return;
    const bmi = bmiOf(cur);
    const age = Number(state.age) || 0;
    if (age < 18) return;
    let d = 0;
    if (bmi > 34) d = -3;
    else if (bmi > 30) d = -1;
    else if (bmi < 16) d = -2;
    else if (bmi >= 19 && bmi <= 27) d = 1;
    if (d) state.stats.Health = clamp((Number(state.stats.Health) || 70) + d, 0, 100);
  };

  // ------------------------------------------------------------------ yearly everyday moments
  const stat = (k, d) => {
    if (state.stats && state.stats[k] != null) state.stats[k] = clamp(Number(state.stats[k]) + d, 0, 100);
  };
  const card = (o) => {
    try {
      if (typeof window.jCard === "function") window.jCard({ tag: FL_I18N.L("BODY_GENES_GENETICS"), ...o });
      else if (typeof window.notice === "function") window.notice(o.title, o.lead);
      else if (typeof window.say === "function") window.say(o.lead.replace(/<[^>]+>/g, ""));
    } catch (e) {
      console.warn("[body]", e);
    }
  };
  const line = (t) => {
    try {
      if (typeof window.say === "function") window.say(t);
    } catch {}
  };

  const moments = (b, cur) => {
    const age = Number(state.age) || 0;
    if (age < 6 || age > 78 || state.dead || state.prison) return;
    if (Math.random() > 0.07) return;
    const bmi = bmiOf(cur);
    const reach = cur.s - cur.h;
    const pool = [];
    if (cur.h >= 188) pool.push("tall");
    if (cur.h <= 162 && age >= 12) pool.push("short");
    if (reach >= 7) pool.push("reach");
    if (bmi >= 31) pool.push("heavy");
    if (bmi <= 17.6) pool.push("light");
    if (!pool.length) return;
    const kind = pool[Math.floor(Math.random() * pool.length)];

    if (kind === "tall")
      return card({
        iconSrc: "stat-emoji/face-smile.png",
        title: L("BODY_GENES_YOU_PLAY_BASKETBALL_RIGHT"),
        lead: L("BODY_GENES_A_STRANGER_STOPS_YOU_IN", { H: cur.h }),
        choices: [
          [L("BODY_GENES_TELL_THEM_YOU_DO"), () => (stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 3), stat(FL_I18N.L("LIFE_EVENTS_LOOKS"), 1), line(L("BODY_GENES_I_LET_THE_STRANGER_BELIEVE")))],
          [L("BODY_GENES_SAY_YOU_DON_T"), () => (stat(FL_I18N.L("LIFE_EVENTS_SMARTS"), 1), line(L("BODY_GENES_I_TOLD_THE_STRANGER_THE")))],
        ],
      });

    if (kind === "short")
      return card({
        iconSrc: "emoji/1f610.png",
        title: L("BODY_GENES_HEAD_PAT"),
        lead: L("BODY_GENES_SOMEONE_PATS_YOUR_HEAD_AND", { H: cur.h }),
        choices: [
          [L("MILEV_GENERAL_LAUGH_IT_OFF"), () => (stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 1), line(L("BODY_GENES_I_LAUGHED_OFF_THE_HEAD")))],
          [L("KID_SOCIAL_TELL_THEM_TO_STOP"), () => (stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), -1), stat(FL_I18N.L("LIFE_EVENTS_SMARTS"), 1), line(L("BODY_GENES_I_TOLD_THEM_TO_STOP")))],
        ],
      });

    if (kind === "reach")
      return card({
        iconSrc: "emoji/1f4aa.png",
        title: L("BODY_GENES_LONG_ARMS"),
        lead: L("BODY_GENES_THE_JAR_ON_THE_TOP", { S: cur.s }),
        choices: [[L("KID_SOCIAL_HAND_IT_OVER"), () => (stat(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), 2), line(L("BODY_GENES_I_REACHED_THE_TOP_SHELF")))]],
      });

    if (kind === "heavy")
      return card({
        iconSrc: "emoji/1fa7a.png",
        title: L("BODY_GENES_THE_DOCTOR_S_SCALE"),
        lead: L("BODY_GENES_THE_DOCTOR_SAYS_YOUR_WEIGHT", { W: cur.w, H: cur.h }),
        choices: [
          [L("BODY_GENES_START_WALKING_EVERY_DAY"), () => (stat(FL_I18N.L("KID_EVENTS_HEALTH"), 3), (state.body.dw = (Number(state.body.dw) || 0) - 1.5), line(L("BODY_GENES_I_STARTED_WALKING_EVERY_DAY")))],
          [L("MILEV_GENERAL_IGNORE_IT"), () => (stat(FL_I18N.L("KID_EVENTS_HEALTH"), -2), line(L("BODY_GENES_I_IGNORED_THE_DOCTOR_AND")))],
        ],
      });

    if (kind === "light")
      return card({
        iconSrc: "emoji/1f35e.png",
        title: "Light-headed",
        lead: L("BODY_GENES_YOU_GET_DIZZY_STANDING_UP", { W: cur.w, H: cur.h }),
        choices: [
          [L("BODY_GENES_EAT_MORE_TRAIN_LESS"), () => (stat(FL_I18N.L("KID_EVENTS_HEALTH"), 3), (state.body.dw = (Number(state.body.dw) || 0) + 1.5), line(L("BODY_GENES_I_STARTED_EATING_MORE_AND")))],
          [L("MILEV_GENERAL_PUSH_THROUGH_IT"), () => (stat(FL_I18N.L("KID_EVENTS_HEALTH"), -2), line(L("BODY_GENES_I_PUSHED_THROUGH_THE_DIZZINESS")))],
        ],
      });
  };

  // ------------------------------------------------------------------ family sync
  const partnerOf = (p) => {
    const op = p && p.otherParent;
    if (!op) return null;
    const pool = [state.spouse, ...(state.lovers || []), ...(state.exes || [])].filter(Boolean);
    return pool.find((x) => `${x.first} ${x.last}` === op) || null;
  };
  const syncFamily = () => {
    const me = { gender: state.gender === "f" ? "f" : "m", phys: { h: state.body.hp, w: state.body.wp, s: state.body.hp * state.body.ratio, ratio: state.body.ratio, bmi: state.body.bmi } };
    for (const f of state.family || []) {
      if (!f || f.phys) continue;
      if (f.kind !== "child" || f.adopted) continue;
      const partner = partnerOf(f);
      const sex = (f.gender || f.g || (f.pron === "her" ? "f" : "m")) === "f" ? "f" : "m";
      const g = inherit(me, partner, sex);
      f.phys = { h: g.hp, w: g.wp, s: Math.round(g.hp * g.ratio), ratio: g.ratio, bmi: g.bmi };
    }
  };

  // ------------------------------------------------------------------ UI
  const fmt = (n) => Math.round(Number(n) || 0);

  const fitBar = (v) => {
    const score = Math.round(clamp(50 + v * 2, 4, 98));
    return `<div class="bg-fit"><b>${score}</b><i><u style="width:${score}%;background:${score >= 66 ? "#2fae5a" : score >= 40 ? "#c9a227" : "#e2401f"}"></u></i></div>`;
  };

  const panelHtml = (b, cur) => {
    const age = Number(state.age) || 0;
    const { dad, mom } = parentsOf();
    const dp = potOf(dad),
      mp = potOf(mom);
    const bmi = bmiOf(cur);
    const sports = SPORTS.map(([id, name]) => {
      const e = edgeOf({ h: b.hp, w: b.wp, s: b.hp * b.ratio }, id);
      return `<div class="bg-sport">${name}${fitBar(e)}</div>`;
    }).join("");
    const fam = [
      dad ? `<div class="bg-fam"><span>${FL_I18N.L("KID_SOCIAL_FATHER")}</span><b>${FL_I18N.L("BODY_GENES_CM_KG_CM", { H: dp.h, W: dp.w, S: dp.s })}</b></div>` : "",
      mom ? `<div class="bg-fam"><span>${FL_I18N.L("KID_SOCIAL_MOTHER")}</span><b>${FL_I18N.L("BODY_GENES_CM_KG_CM", { H: mp.h, W: mp.w, S: mp.s })}</b></div>` : "",
    ].join("");
    const kids = (state.family || [])
      .filter((f) => f && f.kind === "child" && f.phys)
      .slice(0, 6)
      .map((f) => `<div class="bg-fam"><span>${f.first || FL_I18N.L("AVATAR_AND_CHILD")}${f.age != null ? ` (${f.age})` : ""}</span><b>${FL_I18N.L("BODY_GENES_CM_KG_CM", { H: f.phys.h, W: f.phys.w, S: f.phys.s })}</b></div>`)
      .join("");
    return `
      <div class="bg-hero"><img src="genes/lrp5.png" alt=""><div><b>${cur.h} cm</b><span>${FL_I18N.L("BODY_GENES_KG_CM_WINGSPAN", { W: cur.w, S: cur.s })}</span></div></div>
      <div class="bg-rows">
        <div class="bg-row"><span>${FL_I18N.L("FAMILY_TREE_HEIGHT")}</span><b>${age >= 20 ? "grown" : L("BODY_GENES_OF_CM", { ROUND: Math.round((cur.h / b.hp) * 100), HP: b.hp })}</b><em>${FL_I18N.L("BODY_GENES_TALLER_THAN", { PCT: pct(cur.h, H_MEAN[b.sex], H_SD[b.sex]) })}</em></div>
        <div class="bg-row"><span>${FL_I18N.L("ERA_ACTIVITIES_WEIGHT")}</span><b>${cur.w} kg</b><em>${FL_I18N.L("BODY_GENES_BMI", { R1: r1(bmi), PCT: pct(bmi, BMI_MEAN, BMI_SD) })}</em></div>
        <div class="bg-row"><span>${FL_I18N.L("BODY_GENES_WINGSPAN")}</span><b>${cur.s} cm</b><em>${FL_I18N.L("BODY_GENES_CM_VS_HEIGHT", { VALUE: cur.s - cur.h >= 5 ? "+" : "", VALUE_2: cur.s - cur.h })}</em></div>
        <div class="bg-row"><span>${FL_I18N.L("BODY_GENES_ADULT_PROJECTION")}</span><b>${FL_I18N.L("BODY_GENES_CM_KG", { HP: b.hp, WP: b.wp })}</b><em>${b.custom ? L("BODY_GENES_CUSTOM_GENES") : L("BODY_GENES_FAMILY_GENES")}</em></div>
      </div>
      <div class="bg-sec">${FL_I18N.L("BODY_GENES_SPORTS_FIT")}</div>
      <div class="bg-sports">${sports}</div>
      <div class="bg-sec">${FL_I18N.L("BODY_GENES_FAMILY_GENES_2")}</div>
      ${fam}${kids}
      <div class="bg-btns">
        <button id="bgCustom">${FL_I18N.L("BODY_GENES_CUSTOM_GENES_2")}</button>
        <button id="bgFamily">${b.custom ? L("BODY_GENES_BACK_TO_FAMILY_GENES") : L("BODY_GENES_RE_ROLL_FAMILY_GENES")}</button>
      </div>
      <div class="bg-note">${FL_I18N.L("BODY_GENES_HEIGHT_WEIGHT_AND_WINGSPAN_ARE")}</div>`;
  };

  const customHtml = (b) => {
    const bmi = b.wp / Math.pow(b.hp / 100, 2);
    return `
      <div class="bg-hero"><img src="genes/lrp5.png" alt=""><div><b>${FL_I18N.L("BODY_GENES_CUSTOM_GENES_2")}</b><span>${FL_I18N.L("BODY_GENES_SET_THE_ADULT_BODY_YOU")}</span></div></div>
      <div class="bg-edit" data-k="hp"><span>${FL_I18N.L("FAMILY_TREE_HEIGHT")}</span><button data-d="-1">−</button><b>${b.hp} cm</b><button data-d="1">+</button></div>
      <div class="bg-edit" data-k="bmi"><span>${FL_I18N.L("BODY_GENES_BUILD")}</span><button data-d="-0.2">−</button><b>${FL_I18N.L("BODY_GENES_BMI_KG", { R1: r1(bmi), WP: b.wp })}</b><button data-d="0.2">+</button></div>
      <div class="bg-edit" data-k="ratio"><span>${FL_I18N.L("BODY_GENES_WINGSPAN")}</span><button data-d="-0.01">−</button><b>${Math.round(b.hp * b.ratio)} cm (${r1(b.ratio * 100)}%)</b><button data-d="0.01">+</button></div>
      <div class="bg-btns"><button id="bgBack">${FL_I18N.L("WAR_AND_BACK")}</button></div>`;
  };

  let wrap = null;
  const ensureWrap = () => {
    if (wrap) return wrap;
    const phone = document.querySelector(".phone");
    if (!phone) return null;
    wrap = document.createElement("div");
    wrap.className = "bg-wrap";
    wrap.innerHTML = '<div class="bg-sheet" id="bgSheet"></div>';
    phone.appendChild(wrap);
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap) close();
    });
    return wrap;
  };

  const open = () => {
    const b = initPlayer();
    refresh();
    const w = ensureWrap();
    if (!w) return;
    w.querySelector("#bgSheet").innerHTML = `<button class="bg-x" id="bgX">×</button>` + panelHtml(b, curOf(b));
    w.classList.add("open");
    bind();
  };
  const close = () => wrap && wrap.classList.remove("open");

  const bind = () => {
    const sheet = wrap.querySelector("#bgSheet");
    const x = sheet.querySelector("#bgX");
    if (x) x.onclick = close;
    const c = sheet.querySelector("#bgCustom");
    if (c)
      c.onclick = () => {
        const b = state.body;
        b.custom = true;
        sheet.innerHTML = `<button class="bg-x" id="bgX">×</button>` + customHtml(b);
        bindCustom(sheet, false);
      };
    const f = sheet.querySelector("#bgFamily");
    if (f)
      f.onclick = () => {
        resetFamily();
        refresh();
        sheet.innerHTML = `<button class="bg-x" id="bgX">×</button>` + panelHtml(state.body, curOf(state.body));
        bind();
      };
    const back = sheet.querySelector("#bgBack");
    if (back) back.onclick = open;
    bindCustom(sheet, true);
  };

  const bindCustom = (sheet, withBack) => {
    const x = sheet.querySelector("#bgX");
    if (x) x.onclick = close;
    sheet.querySelectorAll(".bg-edit").forEach((row) => {
      const k = row.dataset.k;
      row.querySelectorAll("button").forEach(
        (btn) =>
          (btn.onclick = () => {
            const b = state.body;
            const d = Number(btn.dataset.d);
            if (k === "hp") b.hp = Math.round(clamp(b.hp + d, 140, 215));
            if (k === "bmi") {
              const bmi = clamp(b.wp / Math.pow(b.hp / 100, 2) + d, 16, 40);
              b.wp = Math.round(((bmi * b.hp * b.hp) / 10000) * 10) / 10;
            }
            if (k === "ratio") b.ratio = Math.round(clamp(b.ratio + d, 0.94, 1.12) * 1000) / 1000;
            b.custom = true;
            refresh();
            sheet.innerHTML = `<button class="bg-x" id="bgX">×</button>` + customHtml(b);
            bindCustom(sheet, withBack);
          }),
      );
    });
    const back = sheet.querySelector("#bgBack");
    if (back) back.onclick = open;
  };

  const chip = () => {
    const stats = document.getElementById("stats");
    if (!stats || stats.querySelector(".bg-chip")) return;
    if (typeof state === "undefined" || !state.look || state.dead) return;
    const b = initPlayer();
    const c = curOf(b);
    const el = document.createElement("div");
    el.className = "stat-l bg-chip";
    el.innerHTML = `${FL_I18N.L("SPIRITS_AND_BODY")}<span class="e">${FL_I18N.L("BODY_GENES_CM_KG_CM_SPAN", { H: c.h, ROUND: Math.round(c.w), S: c.s })}</span>`;
    el.onclick = open;
    stats.appendChild(el);
    const home = document.querySelector(".home");
    if (home) home.style.backgroundPosition = `0 -${stats.offsetHeight}px`;
  };

  const css = `
    .bg-chip{cursor:pointer}
    .bg-chip .e{font-weight:700}
    .bg-wrap{position:absolute;inset:0;background:rgba(0,0,0,.72);z-index:11;display:none;align-items:center;justify-content:center;padding:0 14px}
    .bg-wrap.open{display:flex}
    .bg-sheet{position:relative;width:100%;max-height:88%;overflow:auto;background:#fff;color:#1b1b1b;border:3px solid #e2401f;border-radius:14px;padding:20px 16px 14px;box-shadow:0 6px 24px rgba(0,0,0,.4)}
    .bg-x{position:absolute;left:8px;top:6px;border:0;background:none;font-size:24px;line-height:1;color:#e2401f;cursor:pointer}
    .bg-hero{display:flex;align-items:center;gap:10px;margin:6px 0 10px}
    .bg-hero img{width:46px;height:46px;object-fit:contain}
    .bg-hero b{display:block;font-size:22px;line-height:1.1}
    .bg-hero span{font-size:12px;color:#666}
    .bg-rows{border:1px solid #e7e7e7;border-radius:10px;overflow:hidden}
    .bg-row{display:flex;flex-direction:column;padding:8px 10px;border-bottom:1px solid #eee}
    .bg-row:last-child{border-bottom:0}
    .bg-row span{font-size:11px;text-transform:uppercase;letter-spacing:.4px;color:#888}
    .bg-row b{font-size:15px}
    .bg-row em{font-size:11px;font-style:normal;color:#777}
    .bg-sports{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}
    .bg-sport{font-size:11px;color:#444}
    .bg-fit{display:flex;align-items:center;gap:6px}
    .bg-fit b{font-size:11px;width:22px;color:#222}
    .bg-fit i{flex:1;height:6px;background:#ececec;border-radius:4px;overflow:hidden}
    .bg-fit i u{display:block;height:100%;border-radius:4px}
    .bg-fam{display:flex;justify-content:space-between;gap:8px;font-size:12px;padding:4px 2px;border-bottom:1px dashed #eee}
    .bg-fam b{font-weight:600;color:#333}
    .bg-btns{display:flex;gap:8px;margin-top:12px}
    .bg-btns button{flex:1;padding:10px 8px;border-radius:9px;border:2px solid #e2401f;background:#fff;color:#e2401f;font-weight:700;font-size:12px;cursor:pointer}
    .bg-btns button:active{background:#e2401f;color:#fff}
    .bg-note{font-size:10.5px;color:#777;margin-top:10px;line-height:1.35}
    .bg-edit{display:flex;align-items:center;gap:8px;padding:9px 4px;border-bottom:1px solid #eee;font-size:12px}
    .bg-edit span{flex:1;color:#555}
    .bg-edit b{min-width:118px;text-align:center;font-size:12px}
    .bg-edit button{width:30px;height:30px;border-radius:50%;border:1px solid #ddd;background:#f7f7f7;font-size:16px;line-height:1;cursor:pointer}
    .bg-sec{font-size:11px;font-weight:800;letter-spacing:.6px;color:#999;margin:14px 0 6px}
  `;

  const style = () => {
    if (document.getElementById("bgCss")) return;
    const s = document.createElement("style");
    s.id = "bgCss";
    s.textContent = css;
    document.head.appendChild(s);
  };

  const refresh = () => {
    const b = initPlayer();
    tickDone = Number(state.age) || 0;
  };

  // ------------------------------------------------------------------ boot
  let tickDone = null;
  const tick = () => {
    if (typeof state === "undefined" || !state.look) return;
    const b = initPlayer();
    const age = Number(state.age) || 0;
    if (tickDone === age) return;
    tickDone = age;
    syncFamily();
    const cur = curOf(b);
    drifts(b, cur, age);
    const after = curOf(b);
    healthTick(after);
    moments(b, after);
  };

  function boot() {
    if (typeof document === "undefined") return;
    const btn = document.getElementById("ageBtn");
    if (typeof state === "undefined" || !state.parents || !state.look || !btn) return setTimeout(boot, 150);
    style();
    try {
      initPlayer();
      const stats = document.getElementById("stats");
      if (stats) new MutationObserver(() => chip()).observe(stats, { childList: true });
      chip();
    } catch (e) {
      console.warn("[body]", e);
    }
    btn.addEventListener("click", () => setTimeout(() => {
      try {
        tick();
        chip();
      } catch (e) {
        console.warn("[body]", e);
      }
    }, 900));
    document.addEventListener("click", () => setTimeout(() => { try { chip(); } catch {} }, 250), true);
    console.log("[body] loaded");
  }

  window.FL_BODY = {
    open,
    family: resetFamily,
    edge: (sport, pos) => edgeOf(state.body ? { h: state.body.hp, w: state.body.wp, s: state.body.hp * state.body.ratio } : null, sport, pos),
    now: () => (state.body ? curOf(state.body) : null),
    _core: { potOf, inherit, edgeOf, curOf, bmiOf, HF, WF },
  };
  boot();
})();
