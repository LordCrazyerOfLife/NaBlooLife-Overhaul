/* [mod] Mental Health for NaBlooLife (local mod).
 *
 * A serious mental-health layer on top of the game's own mood system (state.mind, state.depressed, the
 * Anxiety / ADHD / PTSD illnesses). It does NOT make jokes out of anything and it never glamorizes harm.
 *
 * Conditions: major depression, generalized anxiety, ADHD, bipolar disorder (I / II) and PTSD.
 *  - Symptoms can start HIDDEN: the life gets harder before anyone names it. A professional evaluation finds
 *    them (and can miss them; bipolar is often labelled depression first, like in real life).
 *  - Each condition has a symptom load (0-100) that moves with stress, support, treatment and luck, and costs
 *    stats, job performance (or grades at school) and the people close to you.
 *  - Treatment: one therapy plan (weekly / every two weeks / monthly / support group) with a clinician you pick,
 *    plus medication per condition from a psychiatrist (response differs per person, side effects, adherence,
 *    stopping on your own backfires, antidepressants alone can tip bipolar into mania). Self-care, telling a
 *    trusted person, telling your employer and a crisis flow.
 *  - Military Expanded: combat events (IED, ambush, mortars, a buddy killed...) are trauma exposures that can
 *    become PTSD. Active duty and veterans get their care at no charge.
 *
 * Sadism is NOT a disorder here: it is a personality trait (state.mhx.sad). Violent acts feel rewarding to
 * someone with the trait: Happiness goes up, the guilt the game normally charges (state.mind) is refunded and a
 * "Remorse" meter stays low. It feeds Melon (brutality up, disguise down) and Infamous Killers / serial killer
 * (police notice up). It builds an urge you can resist, redirect, treat or act on.
 *
 * State: state.mhx (JSON only). API: FL_MH.open(), FL_MH.state(), FL_MH.give(id), FL_MH.trauma(kind, sev),
 * FL_MH.tick().
 */
(() => {
  "use strict";
  if (window.FL_MH) return;

  // ------------------------------------------------------------------ helpers
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const ch = (p) => rnd() < p;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ifx = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);
  const price = (n) => Math.max(1, Math.round((typeof localPrice === "function" ? localPrice(n) : n) * ifx()));
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => {
    try {
      typeof play === "function" && play(n);
    } catch {}
  };
  const warn = (where, e) => console.warn("[mental-health] " + where, e);
  const own = new Set(); // lines this mod wrote to the life log (so its own log watcher ignores them)
  const sayIt = (s) => {
    own.add(s);
    try {
      typeof say === "function" && say(s);
    } catch {}
  };
  const stats = () => state.stats || (state.stats = { Happiness: 60, Health: 80, Smarts: 50, Looks: 50 });
  const fxStats = (d) => {
    const st = stats();
    const map = { hap: FL_I18N.L("LIFE_EVENTS_HAPPINESS"), hea: FL_I18N.L("KID_EVENTS_HEALTH"), sma: FL_I18N.L("LIFE_EVENTS_SMARTS"), loo: FL_I18N.L("LIFE_EVENTS_LOOKS") };
    for (const k in d) if (d[k] && map[k]) st[map[k]] = cl((Number(st[map[k]]) || 0) + d[k]);
    try {
      typeof renderStats === "function" && renderStats();
    } catch {}
  };
  const era1800 = () => {
    try {
      return typeof isOldEra === "function" && isOldEra();
    } catch {
      return false;
    }
  };
  const alive = () => !!(typeof state === "object" && state && !state.dead);
  const active = () => alive() && !era1800() && !(window.FL_noMH && FL_noMH());
  const famHas = (id) => Array.isArray(state.conds) && state.conds.some((c) => c && c.id === id);
  const minor = () => state.age < 18 && typeof parentsAlive === "function" && parentsAlive().length > 0;
  const costFree = () => {
    try {
      if (typeof freeCare === "function" && freeCare()) return true;
    } catch {}
    try {
      if (typeof isMil === "function" && isMil()) return true;
    } catch {}
    return !!(state.veteran && !state.veteran.dishonorable);
  };
  const canAfford = (n) => {
    if (!n || costFree()) return true;
    try {
      return typeof canPay === "function" ? canPay(n) : (Number(state.money) || 0) >= n;
    } catch {
      return (Number(state.money) || 0) >= n;
    }
  };
  const pay = (n) => {
    if (!n || costFree()) return;
    try {
      if (typeof payMedical === "function") return payMedical(n);
    } catch {}
    state.money = Math.max(0, (Number(state.money) || 0) - n);
    try {
      renderStats();
    } catch {}
  };
  const feeTxt = (n) => (costFree() ? FL_I18N.L("MENTALHEALTH_NO_CHARGE") : money(n));
  const LAST = [FL_I18N.L("LANDLORD_ALVAREZ"), FL_I18N.L("MAFIA_BRENNAN"), FL_I18N.L("HEALTH_AND_OKAFOR"), FL_I18N.L("HEALTH_AND_LINDQVIST"), FL_I18N.L("HEALTH_AND_MOREAU"), FL_I18N.L("CHURCH_TANAKA"), FL_I18N.L("CHURCH_HADDAD"), FL_I18N.L("HEALTH_AND_KOWALSKI"), FL_I18N.L("MENTALHEALTH_FERREIRA"), FL_I18N.L("CHURCH_NAKAMURA"), FL_I18N.L("MENTALHEALTH_SCHULTZ"), FL_I18N.L("LAW_CAREER_RAHMAN"), FL_I18N.L("LANDLORD_DUBOIS"), FL_I18N.L("CHURCH_CASTILLO"), FL_I18N.L("LANDLORD_NOVAK")];
  const lastName = () => {
    try {
      if (typeof ulast === "function" && state.country) return ulast(state.country);
    } catch {}
    return pick(LAST);
  };

  // ------------------------------------------------------------------ state
  const S = () => {
    if (!state.mhx || typeof state.mhx !== "object") state.mhx = {};
    const m = state.mhx;
    if (!m.c || typeof m.c !== "object") m.c = {};
    if (m.stress == null) m.stress = 25;
    if (!Array.isArray(m.hist)) m.hist = [];
    if (!m.th || typeof m.th !== "object") m.th = { on: false, mode: "weekly", pro: null };
    if (!m.team || typeof m.team !== "object") m.team = { ps: null };
    if (!m.ev || typeof m.ev !== "object") m.ev = {};
    if (!Array.isArray(m.recent)) m.recent = [];
    if (!m.disc || typeof m.disc !== "object") m.disc = {};
    if (!m.sad || typeof m.sad !== "object") m.sad = { v: 0, known: false, urge: 0, guilt: 30, acts: 0, init: false };
    if (m.last == null) m.last = -1;
    if (m.care == null) m.care = -1;
    return m;
  };
  const SD = () => S().sad;
  const note = (t) => {
    const m = S();
    m.hist.unshift({ a: state.age, t });
    if (m.hist.length > 40) m.hist.length = 40;
  };

  // ------------------------------------------------------------------ catalogues
  const COND = {
    depression: {
      name: FL_I18N.L("MENTALHEALTH_MAJOR_DEPRESSION"),
      icon: "kid/face-crying.png",
      minAge: 8,
      start: [30, 65],
      therPow: 15,
      vague: FL_I18N.L("MENTALHEALTH_FOR_WEEKS_NOTHING_HAS_FELT"),
      info: FL_I18N.L("MENTALHEALTH_MAJOR_DEPRESSION_IS_FAR_MORE"),
    },
    anxiety: {
      name: FL_I18N.L("MENTALHEALTH_GENERALIZED_ANXIETY"),
      icon: "health/anxious.png",
      minAge: 6,
      start: [28, 62],
      therPow: 16,
      vague: FL_I18N.L("MENTALHEALTH_YOUR_MIND_WILL_NOT_STOP"),
      info: FL_I18N.L("MENTALHEALTH_GENERALIZED_ANXIETY_IS_CONSTANT_WORRY"),
    },
    adhd: {
      name: FL_I18N.L("HEALTH_AND_ADHD"),
      icon: "health/brain.png",
      minAge: 5,
      start: [35, 85],
      therPow: 3,
      vague: FL_I18N.L("MENTALHEALTH_YOU_CANNOT_FINISH_WHAT_YOU"),
      info: FL_I18N.L("MENTALHEALTH_ADHD_IS_A_NEURODEVELOPMENTAL_CONDITION"),
    },
    bipolar: {
      name: FL_I18N.L("MENTALHEALTH_BIPOLAR_DISORDER"),
      icon: "emoji/1f3ad.png",
      minAge: 14,
      start: [40, 80],
      therPow: 4,
      vague: FL_I18N.L("MENTALHEALTH_FOR_DAYS_YOU_BARELY_SLEPT"),
      info: FL_I18N.L("MENTALHEALTH_BIPOLAR_DISORDER_SWINGS_BETWEEN_DEPRESSIVE"),
    },
    ptsd: {
      name: FL_I18N.L("HEALTH_AND_PTSD"),
      icon: "emoji/1f6e1-fe0f.png",
      minAge: 4,
      start: [30, 70],
      therPow: 20,
      vague: FL_I18N.L("MENTALHEALTH_SINCE_WHAT_HAPPENED_YOU_FLINCH"),
      info: FL_I18N.L("MENTALHEALTH_POST_TRAUMATIC_STRESS_DISORDER_CAN"),
    },
  };
  const ORDER = ["depression", "anxiety", "adhd", "bipolar", "ptsd"];

  const MEDS = {
    // generic fallbacks (hidden from the lists; kept so older saves still resolve)
    ssri: { hide: true, cls: FL_I18N.L("MENTALHEALTH_SSRI_ANTIDEPRESSANT"), eg: "sertraline", power: 16, cost: [200, 700], minAge: 10, ant: true, for: { depression: 1, anxiety: 1, ptsd: 0.7 }, sides: ["nausea", "sleep", "blunting"], note: "" },
    atyp: { hide: true, cls: FL_I18N.L("MENTALHEALTH_ATYPICAL_ANTIDEPRESSANT"), eg: "bupropion", power: 14, cost: [250, 800], minAge: 14, ant: true, for: { depression: 0.9 }, sides: ["jitter", "sleep"], note: "" },
    // antidepressants: one entry per box in meds/ (split from the grid by _art-src/split_meds.py)
    zoloft: {
      brand: FL_I18N.L("MENTALHEALTH_ZOLOFT"), cls: FL_I18N.L("MENTALHEALTH_SSRI"), eg: "sertraline", icon: "meds/zoloft.png", power: 16, cost: [200, 600], minAge: 10, ant: true,
      for: { depression: 1, anxiety: 1, ptsd: 0.85 }, sides: ["nausea", "sleep", "libido"], tags: ["anx", "ptsd", "kid"],
      note: FL_I18N.L("MENTALHEALTH_THE_MOST_PRESCRIBED_FIRST_CHOICE"),
    },
    lexapro: {
      brand: FL_I18N.L("MENTALHEALTH_LEXAPRO"), cls: FL_I18N.L("MENTALHEALTH_SSRI"), eg: "escitalopram", icon: "meds/lexapro.png", power: 16, cost: [220, 700], minAge: 12, ant: true,
      for: { depression: 1, anxiety: 1, ptsd: 0.6 }, sides: ["nausea", "blunting", "libido"], tags: ["anx"],
      note: FL_I18N.L("MENTALHEALTH_WELL_TOLERATED_A_COMMON_PICK"),
    },
    prozac: {
      brand: FL_I18N.L("MENTALHEALTH_PROZAC"), cls: FL_I18N.L("MENTALHEALTH_SSRI"), eg: "fluoxetine", icon: "meds/prozac.png", power: 15, cost: [120, 450], minAge: 8, ant: true,
      for: { depression: 0.95, anxiety: 0.8, ptsd: 0.6 }, sides: ["sleep", "jitter", "nausea"], tags: ["kid", "energy"],
      note: FL_I18N.L("MENTALHEALTH_LONG_ACTING_SO_MISSED_DOSES"),
    },
    cymbalta: {
      brand: FL_I18N.L("MENTALHEALTH_CYMBALTA"), cls: FL_I18N.L("MENTALHEALTH_SNRI"), eg: "duloxetine", icon: "meds/cymbalta.png", power: 16, cost: [350, 1100], minAge: 18, ant: true,
      for: { depression: 1, anxiety: 0.95, ptsd: 0.5 }, sides: ["nausea", "drowsy", "dry"], tags: ["anx", "severe"],
      note: FL_I18N.L("MENTALHEALTH_WORKS_ON_TWO_BRAIN_CHEMICALS"),
    },
    effexor: {
      brand: FL_I18N.L("MENTALHEALTH_EFFEXOR_XR"), cls: FL_I18N.L("MENTALHEALTH_SNRI"), eg: "venlafaxine", icon: "meds/effexor.png", power: 17, cost: [250, 900], minAge: 18, ant: true,
      for: { depression: 1, anxiety: 0.9, ptsd: 0.4 }, sides: ["bp", "nausea", "sleep"], tags: ["severe", "anx"],
      note: FL_I18N.L("MENTALHEALTH_STRONG_FOR_SEVERE_DEPRESSION_BUT"),
    },
    wellbutrin: {
      brand: FL_I18N.L("MENTALHEALTH_WELLBUTRIN_XL"), cls: FL_I18N.L("MENTALHEALTH_ATYPICAL_NDRI"), eg: "bupropion", icon: "meds/wellbutrin.png", power: 14, cost: [220, 800], minAge: 18, ant: true,
      for: { depression: 0.9 }, sides: ["jitter", "sleep", "nausea"], tags: ["energy", "nosex"],
      note: FL_I18N.L("MENTALHEALTH_NO_SEXUAL_SIDE_EFFECTS_OR"),
    },
    remeron: {
      brand: FL_I18N.L("MENTALHEALTH_REMERON"), cls: FL_I18N.L("MENTALHEALTH_ATYPICAL_TETRACYCLIC"), eg: "mirtazapine", icon: "meds/remeron.png", power: 15, cost: [150, 600], minAge: 18, ant: true,
      for: { depression: 0.95, anxiety: 0.6 }, sides: ["weight", "drowsy"], tags: ["sleep", "severe"],
      note: FL_I18N.L("MENTALHEALTH_HELPS_SLEEP_AND_APPETITE_WHEN"),
    },
    desyrel: {
      brand: FL_I18N.L("MENTALHEALTH_DESYREL"), cls: FL_I18N.L("MENTALHEALTH_SARI"), eg: "trazodone", icon: "meds/desyrel.png", power: 11, cost: [60, 300], minAge: 18, ant: true,
      for: { depression: 0.7 }, sides: ["drowsy", "dizzy"], tags: ["sleep"],
      note: FL_I18N.L("MENTALHEALTH_A_WEAKER_ANTIDEPRESSANT_MOSTLY_USED"),
    },
    paxil: {
      brand: FL_I18N.L("MENTALHEALTH_PAXIL"), cls: FL_I18N.L("MENTALHEALTH_SSRI"), eg: "paroxetine", icon: "meds/paxil.png", power: 16, cost: [150, 550], minAge: 18, ant: true,
      for: { depression: 0.95, anxiety: 1, ptsd: 0.85 }, sides: ["weight", "blunting", "libido", "drowsy"], tags: ["anx", "ptsd"],
      note: FL_I18N.L("MENTALHEALTH_STRONG_FOR_ANXIETY_AND_PTSD"),
    },
    celexa: {
      brand: FL_I18N.L("MENTALHEALTH_CELEXA"), cls: FL_I18N.L("MENTALHEALTH_SSRI"), eg: "citalopram", icon: "meds/celexa.png", power: 15, cost: [90, 400], minAge: 12, ant: true,
      for: { depression: 0.95, anxiety: 0.85 }, sides: ["nausea", "drowsy", "libido"], tags: ["anx", "cheap"],
      note: FL_I18N.L("MENTALHEALTH_EFFECTIVE_AND_INEXPENSIVE_SIMILAR_TO"),
    },
    elavil: {
      brand: FL_I18N.L("MENTALHEALTH_ELAVIL"), cls: FL_I18N.L("MENTALHEALTH_TRICYCLIC_TCA"), eg: "amitriptyline", icon: "meds/elavil.png", power: 17, cost: [40, 220], minAge: 18, ant: true,
      for: { depression: 1, anxiety: 0.5 }, sides: ["drowsy", "dry", "weight", "dizzy"], tags: ["severe", "sleep", "cheap"],
      note: FL_I18N.L("MENTALHEALTH_OLD_BUT_POWERFUL_AND_CHEAP"),
    },
    trintellix: {
      brand: FL_I18N.L("MENTALHEALTH_TRINTELLIX"), cls: FL_I18N.L("MENTALHEALTH_MULTIMODAL"), eg: "vortioxetine", icon: "meds/trintellix.png", power: 15, cost: [900, 2600], minAge: 18, ant: true,
      for: { depression: 0.95, anxiety: 0.6 }, sides: ["nausea"], tags: ["nosex"],
      note: FL_I18N.L("MENTALHEALTH_NEWER_WITH_FEWER_SEXUAL_SIDE"),
    },
    benzo: {
      cls: FL_I18N.L("MENTALHEALTH_BENZODIAZEPINE_SHORT_TERM"), eg: "lorazepam", power: 15, cost: [60, 240], minAge: 18,
      for: { anxiety: 1 }, sides: ["drowsy", "blunting"], addict: true,
      note: FL_I18N.L("MENTALHEALTH_FAST_RELIEF_BUT_TOLERANCE_AND"),
    },
    stim: {
      cls: FL_I18N.L("MENTALHEALTH_STIMULANT"), eg: "methylphenidate", power: 100, cost: [500, 1900], minAge: 5,
      for: { adhd: 1 }, sides: ["appetite", "sleep", "jitter"],
      note: FL_I18N.L("MENTALHEALTH_THE_BEST_STUDIED_ADHD_TREATMENT"),
    },
    nonstim: {
      cls: "Non-stimulant", eg: FL_I18N.L("MENTALHEALTH_ATOMOXETINE_GUANFACINE"), power: 100, cost: [400, 1500], minAge: 6,
      for: { adhd: 0.65 }, sides: ["drowsy", "nausea"],
      note: FL_I18N.L("MENTALHEALTH_SLOWER_AND_GENTLER_AN_OPTION"),
    },
    lithium: {
      cls: FL_I18N.L("MENTALHEALTH_MOOD_STABILIZER"), eg: "lithium", power: 100, cost: [250, 900], minAge: 12, stab: true, labs: true,
      for: { bipolar: 1 }, sides: ["tremor", "thirst", "weight", "blunting"],
      note: FL_I18N.L("MENTALHEALTH_THE_CLASSIC_NEEDS_REGULAR_BLOOD"),
    },
    lamo: {
      cls: FL_I18N.L("MENTALHEALTH_MOOD_STABILIZER"), eg: FL_I18N.L("MENTALHEALTH_LAMOTRIGINE_VALPROATE"), power: 100, cost: [250, 900], minAge: 12, stab: true,
      for: { bipolar: 0.9 }, sides: ["nausea", "drowsy", "weight"],
      note: FL_I18N.L("MENTALHEALTH_STRONG_AGAINST_RELAPSE_ESPECIALLY_INTO"),
    },
    aps: {
      cls: FL_I18N.L("MENTALHEALTH_ATYPICAL_ANTIPSYCHOTIC"), eg: FL_I18N.L("MENTALHEALTH_QUETIAPINE_LURASIDONE"), power: 100, cost: [400, 1600], minAge: 12, stab: true,
      for: { bipolar: 1 }, sides: ["drowsy", "weight", "blunting"],
      note: FL_I18N.L("MENTALHEALTH_CALMS_MANIA_QUICKLY_OFTEN_PAIRED"),
    },
    praz: {
      cls: FL_I18N.L("MENTALHEALTH_NIGHTMARE_MEDICATION"), eg: "prazosin", power: 12, cost: [60, 300], minAge: 14,
      for: { ptsd: 0.75 }, sides: ["dizzy"],
      note: FL_I18N.L("MENTALHEALTH_CUTS_TRAUMA_NIGHTMARES_USE_IT"),
    },
  };
  const SIDE = {
    nausea: { t: FL_I18N.L("MENTALHEALTH_STOMACH_UPSET"), hea: -1 },
    sleep: { t: FL_I18N.L("MENTALHEALTH_DISTURBED_SLEEP"), hap: -1, hea: -1 },
    blunting: { t: FL_I18N.L("MENTALHEALTH_FEELING_EMOTIONALLY_FLAT"), hap: -2 },
    libido: { t: FL_I18N.L("MENTALHEALTH_A_LOWER_SEX_DRIVE"), hap: -1 },
    weight: { t: FL_I18N.L("MENTALHEALTH_WEIGHT_GAIN"), loo: -1, hea: -1 },
    appetite: { t: FL_I18N.L("MENTALHEALTH_A_SUPPRESSED_APPETITE"), hea: -1 },
    jitter: { t: "jitteriness", hap: -1 },
    tremor: { t: FL_I18N.L("MENTALHEALTH_A_HAND_TREMOR"), hea: -1 },
    thirst: { t: FL_I18N.L("MENTALHEALTH_CONSTANT_THIRST"), hea: -1 },
    drowsy: { t: FL_I18N.L("MENTALHEALTH_DAYTIME_DROWSINESS"), perf: -3 },
    dizzy: { t: "dizziness", hea: -1 },
    dry: { t: FL_I18N.L("MENTALHEALTH_DRY_MOUTH"), hea: -1 },
    bp: { t: FL_I18N.L("MENTALHEALTH_RAISED_BLOOD_PRESSURE"), hea: -1 },
  };
  const medName = (id) => (MEDS[id].brand ? `${MEDS[id].brand} (${MEDS[id].eg})` : `${MEDS[id].cls} (${MEDS[id].eg})`);
  const medIcon = (id) => MEDS[id].icon || "emoji/1f48a.png";
  const MODES = {
    weekly: { n: FL_I18N.L("MENTALHEALTH_WEEKLY_SESSIONS"), s: 40, pow: 1 },
    biweekly: { n: FL_I18N.L("MENTALHEALTH_EVERY_TWO_WEEKS"), s: 20, pow: 0.75 },
    monthly: { n: FL_I18N.L("MENTALHEALTH_MONTHLY_CHECK_INS"), s: 10, pow: 0.45 },
    group: { n: FL_I18N.L("MENTALHEALTH_SUPPORT_GROUP"), s: 40, pow: 0.35, flat: true },
  };

  // ------------------------------------------------------------------ conditions: create / read
  const conds = () => ORDER.map((id) => S().c[id]).filter(Boolean);
  const dxOk = (r) => r.dx === true || r.dx === "wrong";
  const treatAs = (r) => (r.dx === "wrong" ? r.dxAs || "depression" : r.id);
  const dispName = (r) => COND[treatAs(r)].name;
  const sevLabel = (r) => (r.rem ? FL_I18N.L("MENTALHEALTH_IN_REMISSION") : load(r) >= 60 ? FL_I18N.L("PETS_PLUS_SEVERE") : load(r) >= 30 ? FL_I18N.L("MY_JOB_MODERATE") : FL_I18N.L("DRUG_USE_MILD"));
  const sevColor = (v) => (v >= 60 ? "#b3261e" : v >= 30 ? "#f5841f" : "#2fa03b");
  const meds = (r) => (r.meds || []).filter((x) => x.on);

  function newCond(id, o = {}) {
    const m = S();
    if (m.c[id]) return m.c[id];
    const d = COND[id];
    const r = { id, since: state.age, lvl: o.lvl != null ? o.lvl : ri(d.start[0], d.start[1]), dx: o.dx ? true : false, rem: false, meds: [], ignored: 0 };
    if (id === "bipolar") {
      r.type = ch(0.45) ? "I" : "II";
      r.sus = ri(35, 80);
      r.phase = "stable";
      r.misdx = ch(0.45);
    }
    if (o.cause) r.cause = o.cause;
    m.c[id] = r;
    // the base game's flag means "diagnosed": only set it once somebody has named it
    if (id === "depression" && r.dx && !state.depressed) state.depressed = { since: state.age, famYears: [] };
    return r;
  }

  // adopt what the base game already decided (it keeps diagnosing depression, anxiety, ADHD and PTSD on its own)
  function adopt() {
    const m = S();
    const has = (n) => {
      try {
        return typeof hasIll === "function" && hasIll(n);
      } catch {
        return false;
      }
    };
    if (state.depressed) {
      const r = m.c.depression;
      if (!r) newCond("depression", { dx: true, lvl: ri(35, 60) });
      else if (r.rem) {
        r.rem = false;
        r.lvl = Math.max(r.lvl, 30);
      } else if (!r.dx) r.dx = true;
    }
    for (const [n, id] of [[FL_I18N.L("HEALTH_AND_ANXIETY"), "anxiety"], [FL_I18N.L("HEALTH_AND_ADHD"), "adhd"], [FL_I18N.L("HEALTH_AND_PTSD"), "ptsd"]]) {
      if (!has(n)) continue;
      let it = null;
      try {
        it = ills().find((x) => x.name === n);
      } catch {}
      const known = !it || it.known !== false; // an ill the base game has not revealed yet stays undiagnosed
      if (!m.c[id]) newCond(id, { dx: known, lvl: ri(COND[id].start[0], COND[id].start[1]) });
      else if (known && !m.c[id].dx) m.c[id].dx = true;
      if (it) {
        it.drain = 0; // this mod owns the effects now: no double drain
        if ("mood" in it) it.mood = 0;
      }
    }
  }

  // ------------------------------------------------------------------ symptom load and effects
  function mgmt(r) {
    // how much of an ADHD load is managed by treatment (0-0.85)
    let a = 0;
    meds(r).forEach((x) => (a += (MEDS[x.id].for.adhd || 0) * x.resp * 0.65));
    const m = S();
    if (m.th.on && !m.th.lapsed) a += ((m.th.pro ? m.th.pro.eff : 50) / 100) * MODES[m.th.mode].pow * 0.2;
    return Math.min(0.85, a);
  }
  function load(r) {
    if (r.rem) return Math.min(r.lvl, 8);
    if (r.id === "adhd") return r.lvl * (1 - mgmt(r));
    if (r.id === "bipolar") return r.phase === "stable" ? r.lvl * 0.3 : r.lvl;
    return r.lvl;
  }
  function therBenefit(r) {
    const m = S();
    if (!m.th.on || m.th.lapsed) return 0;
    const eff = m.th.pro ? m.th.pro.eff : 50;
    return (eff / 100) * MODES[m.th.mode].pow * COND[r.id].therPow;
  }
  function medBenefit(r) {
    let a = 0;
    meds(r).forEach((x) => (a += (MEDS[x.id].for[r.id] || 0) * x.resp * MEDS[x.id].power));
    return a;
  }
  function protection(r) {
    // bipolar: how much of the relapse risk is covered
    let a = 0;
    meds(r).forEach((x) => {
      if (MEDS[x.id].stab) a += (MEDS[x.id].for.bipolar || 0.8) * x.resp * 0.75;
    });
    const m = S();
    if (m.th.on && !m.th.lapsed) a += ((m.th.pro ? m.th.pro.eff : 50) / 100) * MODES[m.th.mode].pow * 0.15;
    return Math.min(0.85, a);
  }
  const antidepOnly = (r) => meds(r).some((x) => MEDS[x.id].ant) && !meds(r).some((x) => MEDS[x.id].stab);
  const supportCount = () => closeOnes().filter((p) => p.rel >= 70).length;

  function closeOnes() {
    const out = [];
    (state.parents || []).forEach((p) => p && !p.dead && out.push(p));
    (state.lovers || []).forEach((p) => p && out.push(p));
    (state.friends || []).forEach((p) => p && !p.away && out.push(p));
    (state.family || []).forEach((p) => p && !p.dead && (p.kind === "child" || p.kind === "sibling") && out.push(p));
    return out.filter((p) => typeof p.rel === "number");
  }

  const FX = {
    depression: (L) => ({ hap: -Math.round(12 * L), hea: -Math.round(4 * L), sma: L > 0.6 && ch(0.5) ? -1 : 0, loo: L > 0.5 && ch(0.4) ? -1 : 0, perf: Math.round(20 * L), rel: Math.round(8 * L) }),
    anxiety: (L) => ({ hap: -Math.round(8 * L), hea: -Math.round(5 * L), sma: 0, loo: 0, perf: Math.round(14 * L), rel: Math.round(4 * L) }),
    adhd: (L) => ({ hap: -Math.round(4 * L), hea: -Math.round(1.5 * L), sma: state.age >= 6 && state.age <= 21 ? -Math.round(2 * L) : 0, loo: 0, perf: Math.round(18 * L), rel: Math.round(3 * L) }),
    ptsd: (L) => ({ hap: -Math.round(9 * L), hea: -Math.round(6 * L), sma: 0, loo: 0, perf: Math.round(16 * L), rel: Math.round(9 * L) }),
    bipolar: (L, r) =>
      r.phase === "manic"
        ? { hap: Math.round(5 * L), hea: -Math.round(6 * L), sma: 0, loo: 0, perf: Math.round(12 * L), rel: Math.round(12 * L) }
        : r.phase === "depressed"
          ? { hap: -Math.round(13 * L), hea: -Math.round(4 * L), sma: L > 0.6 ? -1 : 0, loo: 0, perf: Math.round(20 * L), rel: Math.round(9 * L) }
          : { hap: 0, hea: 0, sma: 0, loo: 0, perf: Math.round(2 * L), rel: Math.round(1 * L) },
  };

  function applyAll() {
    const m = S();
    const tot = { hap: 0, hea: 0, sma: 0, loo: 0, perf: 0, rel: 0 };
    let maxL = 0;
    for (const r of conds()) {
      const L = cl(load(r), 0, 100) / 100;
      maxL = Math.max(maxL, L);
      const e = FX[r.id](L, r);
      for (const k in tot) tot[k] += e[k] || 0;
      if (r.id === "depression" && state.depressed) tot.hap += 2; // the base game already charges 1-4 a year for this
      meds(r).forEach((x) =>
        (x.side || []).forEach((s) => {
          const f = SIDE[s];
          if (!f) return;
          tot.hap += f.hap || 0;
          tot.hea += f.hea || 0;
          tot.loo += f.loo || 0;
          tot.perf += -(f.perf || 0);
        }),
      );
    }
    if (m.th.on && !m.th.lapsed) tot.hap += ri(2, 4);
    tot.hap = Math.max(-12, tot.hap); // [easy] was -22
    tot.hea = Math.max(-6, tot.hea); // [easy] was -12
    fxStats({ hap: tot.hap, hea: tot.hea, sma: Math.max(-3, tot.sma), loo: Math.max(-2, tot.loo) });

    // job performance (or grades at school)
    const acc = state.job && m.disc[jobKey()] === "ok" ? 0.6 : 1;
    const pen = Math.round(Math.max(0, tot.perf) * acc);
    if (pen) {
      try {
        if (state.job && typeof state.job.perf === "number") state.job.perf = cl(state.job.perf - pen);
        else if (state.age <= 22 && state.school && typeof state.school.grades === "number") state.school.grades = cl(state.school.grades - Math.round(pen * 0.7));
      } catch {}
    }
    // the people close to you pay for it too
    if (tot.rel > 0 && maxL >= 0.25) {
      const ones = closeOnes();
      const n = Math.min(3, 1 + Math.floor(maxL * 3));
      const calm = m.th.on && !m.th.lapsed ? 0.6 : 1;
      for (let i = 0; i < n && ones.length; i++) {
        const p = ones.splice(ri(0, ones.length - 1), 1)[0];
        if (ch(0.6)) p.rel = cl(p.rel - ri(1, Math.max(1, Math.round(tot.rel * calm))));
      }
    }
  }
  const jobKey = () => (state.job ? `${state.job.emp || state.job.c || "job"}|${state.job.t || ""}` : "");

  // [mod] the game's own Mental Health bar: when it is high, the disorder events and onsets should be rare
  const mhBar = () => {
    let v = NaN;
    try {
      if (typeof mindOf === "function") v = Number(mindOf().mh); // the "Mental Health" bar of the base game
    } catch {}
    if (!Number.isFinite(v)) v = Number(stats()["Mental Health"]);
    return Number.isFinite(v) ? v : 50;
  };
  const mhCalm = () => (mhBar() >= 85 ? 0.1 : mhBar() >= 70 ? 0.35 : mhBar() >= 55 ? 0.7 : 1);

  // ------------------------------------------------------------------ stress
  function updateStress() {
    const m = S();
    let t = 16; // [easy] was 25
    const st = stats();
    t += (60 - (Number(st.Happiness) || 60)) * 0.22;
    if (state.prison) t += 18;
    if (!state.job && state.age >= 25 && state.age < 62) t += 6;
    if (state.age >= 20 && (Number(state.money) || 0) < 1000 * ifx()) t += 8;
    t -= Math.min(15, supportCount() * 4);
    if (state.age >= 14 && closeOnes().length === 0) t += 8;
    try {
      t += Math.min(8, (typeof ills === "function" ? ills() : []).filter((x) => !/Depression|Anxiety|ADHD|PTSD/.test(x.name)).length * 2);
    } catch {}
    try {
      if (typeof isMil === "function" && isMil()) t += 6;
    } catch {}
    m.recent = m.recent.filter((x) => state.age - x.a <= 3);
    m.recent.forEach((x) => (t += (x.s / 100) * 9 * (1 - (state.age - x.a) / 4)));
    if (m.th.on && !m.th.lapsed) t -= 6;
    t -= Math.max(0, mhBar() - 50) * 0.35; // a healthy mind lowers stress
    t = cl(t);
    m.stress = Math.round(cl(m.stress + (t - m.stress) * 0.5));
  }

  // ------------------------------------------------------------------ onset
  function onsets() {
    const m = S();
    const age = state.age;
    const hasOne = (id) => !!m.c[id];
    if (!m.adhdRoll && age >= 5) {
      m.adhdRoll = true;
      if (age <= 16 && !hasOne("adhd") && ch(0.06 + (famHas("adhd") ? 0.12 : 0))) newCond("adhd", { dx: false });
    }
    let pDep = 0.6 * (0.008 + 0.0012 * Math.max(0, m.stress - 40) + ((Number(stats().Happiness) || 60) < 35 ? 0.03 : 0) + (famHas("depression") ? 0.04 : 0));
    if (m.recent.some((x) => x.k === "loss" || x.k === "violence" || x.k === "abuse")) pDep += 0.05;
    if (m.c.ptsd) pDep += 0.05;
    if (SD().guilt >= 70) pDep += 0.04;
    if (age < 12) pDep *= 0.3;
    if (age >= COND.depression.minAge && !hasOne("depression") && !state.depressed && ch(cl(pDep * mhCalm(), 0, 0.35))) newCond("depression", { dx: false });

    let pAnx = 0.6 * (0.01 + 0.0015 * Math.max(0, m.stress - 35) + (famHas("anxiety") || famHas("panic") ? 0.04 : 0) + (m.c.adhd ? 0.03 : 0));
    if (age < 10) pAnx *= 0.5;
    if (age >= COND.anxiety.minAge && !hasOne("anxiety") && ch(cl(pAnx * mhCalm(), 0, 0.3))) newCond("anxiety", { dx: false });

    if (age >= 15 && age <= 38 && !hasOne("bipolar")) {
      const pBi = 0.6 * (0.0025 + (m.stress > 60 ? 0.002 : 0) + (famHas("bipolar") ? 0.02 : 0));
      if (ch(pBi * mhCalm())) newCond("bipolar", { dx: false });
    }
  }

  // trauma exposure (combat events, violence, abuse, loss, accidents...) can become PTSD
  function trauma(kind, sev) {
    if (!active() || state.age < 3) return;
    const m = S();
    sev = cl(Number(sev) || 30, 5, 100);
    m.stress = cl(m.stress + sev * 0.35);
    m.recent.push({ a: state.age, k: kind, s: sev });
    m.trauma = (m.trauma || 0) + 1;
    if (kind === "combat") m.combat = (m.combat || 0) + 1;
    fxStats({ hap: -Math.round(sev / 14) });
    let p = 0.07 + sev / 180 + (m.stress > 60 ? 0.06 : 0) + (m.c.depression ? 0.04 : 0) + (famHas("ptsd") ? 0.07 : 0) + (supportCount() === 0 ? 0.08 : 0);
    if (kind === "combat" && m.combat >= 3) p += 0.08;
    if (kind === "loss") p *= 0.4;
    p = cl(p, 0.04, 0.6);
    const r = m.c.ptsd;
    if (r) {
      r.lvl = cl(r.lvl + (sev * ri(15, 35)) / 100);
      if (r.rem) r.rem = false;
    } else if (ch(p) && m.ptsdYear !== state.age) {
      m.ptsdYear = state.age;
      newCond("ptsd", { dx: false, lvl: cl((sev * ri(70, 115)) / 100, 25, 90), cause: kind });
    }
  }

  // ------------------------------------------------------------------ yearly progression
  function stepConds() {
    const m = S();
    for (const r of conds()) {
      const push = Math.max(0, m.stress - 45) * 0.2;
      const wasRem = r.rem;
      if (r.id === "depression") {
        r.lvl = cl(r.lvl + push - 4 + ri(-2, 3) - therBenefit(r) - medBenefit(r));
        if (r.ignored) r.lvl = cl(r.lvl + Math.min(6, r.ignored));
      } else if (r.id === "anxiety") {
        r.lvl = cl(r.lvl + push * 1.2 - 1 + ri(-2, 3) - therBenefit(r) - medBenefit(r));
      } else if (r.id === "ptsd") {
        const treated = therBenefit(r) + medBenefit(r) > 0;
        r.lvl = cl(r.lvl + push - (r.avoid ? 1 : 4) + ri(-2, 3) - therBenefit(r) - medBenefit(r));
        if (!treated && state.age - r.since >= 3) r.lvl = Math.max(r.lvl, 18);
      } else if (r.id === "adhd") {
        r.lvl = cl(r.lvl + ri(-1, 1));
      } else if (r.id === "bipolar") {
        stepBipolar(r);
      }
      // remission / relapse (adhd and bipolar are lifelong)
      if (r.id !== "adhd" && r.id !== "bipolar") {
        if (!r.rem && r.lvl < 10 && state.age - r.since >= 1) {
          r.rem = true;
          if (r.id === "depression") state.depressed = null;
          if (r.id === "anxiety" || r.id === "ptsd") dropIll(r.id === "anxiety" ? FL_I18N.L("HEALTH_AND_ANXIETY") : FL_I18N.L("HEALTH_AND_PTSD"));
          if (dxOk(r)) {
            sayIt(FL_I18N.L("MENTALHEALTH_MY_WENT_INTO_REMISSION", { TO_LOWER_CASE: COND[r.id].name.toLowerCase() }));
            note(FL_I18N.L("MENTALHEALTH_WENT_INTO_REMISSION", { NAME: COND[r.id].name }));
            remissionCard(r);
          }
        } else if (r.rem && r.lvl >= 25) {
          r.rem = false;
          if (dxOk(r)) {
            if (r.id === "depression" && !state.depressed) state.depressed = { since: state.age, famYears: [] };
            sayIt(FL_I18N.L("MENTALHEALTH_MY_CAME_BACK", { TO_LOWER_CASE: COND[r.id].name.toLowerCase() }));
            note(FL_I18N.L("MENTALHEALTH_RELAPSED", { NAME: COND[r.id].name }));
            card({ iconSrc: COND[r.id].icon, title: FL_I18N.L("MENTALHEALTH_SYMPTOMS_ARE_BACK"), lead: FL_I18N.L("MENTALHEALTH_YOUR_HAS_RETURNED_AFTER_A", { TO_LOWER_CASE: COND[r.id].name.toLowerCase() }), ok: () => {} });
          }
        }
      }
      if (wasRem && r.rem) r.lvl = Math.min(r.lvl, 8);
      // medication bookkeeping
      meds(r).forEach((x) => {
        x.yrs = (x.yrs || 0) + 1;
        if (MEDS[x.id].addict && x.yrs >= 2 && !x.warned && ch(0.25)) {
          x.warned = true;
          try {
            if (typeof addictions === "function" && !addictions().includes("pills")) {
              addictions().push("pills");
              sayIt(FL_I18N.L("MENTALHEALTH_I_REALIZED_I_COULD_NOT"));
              card({ iconSrc: "emoji/1f48a.png", title: FL_I18N.L("MENTALHEALTH_DEPENDENCE"), lead: "Benzodiazepines work fast, but taking them regularly builds tolerance and dependence. You have found out the hard way. Talk to your psychiatrist about tapering safely; stopping suddenly can be dangerous.", ok: () => {} });
            }
          } catch {}
        }
      });
    }
  }
  function stepBipolar(r) {
    const m = S();
    const prot = protection(r);
    let p = cl(0.1 + r.sus / 220 + Math.max(0, m.stress - 45) / 250, 0.05, 0.6) * (1 - prot);
    const ao = antidepOnly(r);
    if (ao) p += 0.22;
    if (r.relapseBoost) {
      p += r.relapseBoost;
      r.relapseBoost = 0;
    }
    if (ch(cl(p, 0, 0.9))) {
      const manicP = (r.type === "I" ? 0.55 : 0.3) + (ao ? 0.25 : 0);
      r.phase = ch(manicP) ? "manic" : "depressed";
      r.lvl = cl(ri(45, 90) * (1 - prot * 0.5) * (r.type === "II" && r.phase === "manic" ? 0.6 : 1), 15, 95);
      r.eps = (r.eps || 0) + 1;
      if (r.phase === "manic" && ao) r.switched = true;
      note(r.phase === "manic" ? FL_I18N.L("MENTALHEALTH_A_MANIC_EPISODE") : FL_I18N.L("MENTALHEALTH_A_DEPRESSIVE_EPISODE"));
    } else {
      r.phase = "stable";
      r.lvl = Math.max(6, r.lvl * 0.4);
    }
    if (r.phase === "depressed") meds(r).forEach((x) => MEDS[x.id].ant && (r.lvl = cl(r.lvl - x.resp * 6)));
  }
  function dropIll(name) {
    try {
      if (typeof ills === "function") state.ills = ills().filter((x) => x.name !== name);
    } catch {}
  }

  // ------------------------------------------------------------------ yearly cost of care
  function annualCost() {
    const m = S();
    let total = 0;
    if (m.th.on && !m.th.lapsed) {
      const md = MODES[m.th.mode];
      total += md.s * (md.flat ? price(12) : m.th.pro ? m.th.pro.fee : price(120));
    }
    let any = false;
    conds().forEach((r) =>
      meds(r).forEach((x) => {
        any = true;
        total += x.cost || 0;
        if (MEDS[x.id].labs) total += price(150);
      }),
    );
    if (any) total += 4 * (m.team.ps ? m.team.ps.fee : price(400));
    return total;
  }
  function payCare() {
    const m = S();
    const total = annualCost();
    if (!total) return;
    if (state.prison) {
      m.th.lapsed = true;
      return;
    }
    if (!canAfford(total)) {
      m.th.lapsed = true;
      conds().forEach((r) => meds(r).forEach((x) => (x.on = false)));
      note(FL_I18N.L("MENTALHEALTH_COULD_NOT_AFFORD_TREATMENT"));
      card({ iconSrc: "emoji/1f4b8.png", title: FL_I18N.L("MENTALHEALTH_TREATMENT_LAPSED"), lead: `Your care this year would have cost ${money(total)} and you could not cover it. Therapy and medication stopped. Stopping abruptly can set symptoms back; restart treatment from the Mental Health screen once you can.`, ok: () => {} });
      return;
    }
    pay(total);
    m.th.lapsed = false;
  }

  // ------------------------------------------------------------------ cards
  const card = (o) => {
    const run = () => {
      try {
        jCard({ tag: FL_I18N.L("SETUP_AND_MENTAL_HEALTH"), ...o });
      } catch (e) {
        warn("card", e);
      }
    };
    if (typeof queuePopup === "function") queuePopup(run);
    else setTimeout(run, 300);
  };
  const now = (o) => {
    try {
      jCard({ tag: FL_I18N.L("SETUP_AND_MENTAL_HEALTH"), ...o });
    } catch (e) {
      warn("now", e);
    }
  };
  function remissionCard(r) {
    card({ iconSrc: "found/dove.png", title: FL_I18N.L("MENTALHEALTH_IN_REMISSION"), lead: FL_I18N.L("MENTALHEALTH_YOUR_HAS_EASED_ENOUGH_THAT", { TO_LOWER_CASE: COND[r.id].name.toLowerCase() }), ok: () => {} });
  }

  // ------------------------------------------------------------------ professionals
  function candidates(kind) {
    const base = kind === "ps" ? [160, 340] : [90, 190];
    return [
      { tier: "clinic", label: kind === "ps" ? FL_I18N.L("MENTALHEALTH_COMMUNITY_CLINIC_PSYCHIATRIST") : FL_I18N.L("MENTALHEALTH_COMMUNITY_CLINIC_COUNSELOR"), fee: price(Math.round(ri(base[0], base[1]) * 0.35)), eff: ri(15, 62) },
      { tier: "private", label: kind === "ps" ? FL_I18N.L("MENTALHEALTH_PRIVATE_PRACTICE_PSYCHIATRIST") : FL_I18N.L("MENTALHEALTH_PRIVATE_PRACTICE_THERAPIST"), fee: price(ri(base[0], base[1])), eff: ri(30, 88) },
      { tier: "specialist", label: kind === "ps" ? FL_I18N.L("MENTALHEALTH_SPECIALIST_IN_MOOD_AND_TRAUMA") : FL_I18N.L("MENTALHEALTH_SPECIALIST_IN_TRAUMA_AND_ADHD"), fee: price(Math.round(ri(base[0], base[1]) * 1.8)), eff: ri(55, 98) },
    ].map((c) => ({ ...c, kind, name: (kind === "ps" ? "Dr. " : "") + lastName() }));
  }
  function pickPro(kind, cb, back) {
    const cur = kind === "ps" ? S().team.ps : S().th.pro;
    const cs = candidates(kind);
    const choices = cs.map((c) => [FL_I18N.L("MENTALHEALTH_VISIT", { LABEL: c.label, FEE_TXT: feeTxt(c.fee) }), () => cb(c)]);
    if (cur) choices.unshift([FL_I18N.L("MENTALHEALTH_KEEP", { NAME: cur.name }), () => cb(cur)]);
    choices.push([FL_I18N.L("SPEND_EVENTS_NOT_NOW"), back || (() => {})]);
    now({
      iconSrc: "emoji/1fa7a.png",
      title: kind === "ps" ? FL_I18N.L("MENTALHEALTH_FIND_A_PSYCHIATRIST") : FL_I18N.L("MENTALHEALTH_FIND_A_THERAPIST"),
      lead: kind === "ps" ? "A psychiatrist can diagnose and prescribe. Fit matters as much as credentials; a better fit means better results." : FL_I18N.L("MENTALHEALTH_THE_RELATIONSHIP_WITH_YOUR_THERAPIST"),
      rows: cs.map((c) => [c.label, FL_I18N.L("MENTALHEALTH_VISIT_2", { NAME: c.name, FEE_TXT: feeTxt(c.fee) })]),
      choices,
    });
  }
  const parentsAgree = () => {
    const m = S();
    if (!minor()) return true;
    if (m.denied === state.age) {
      now({ iconSrc: "emoji/1f6cb-fe0f.png", title: FL_I18N.L("MAFIA_NOT_THIS_YEAR"), lead: FL_I18N.L("MENTALHEALTH_YOUR_PARENTS_ALREADY_SAID_NO"), ok: () => {} });
      return false;
    }
    if (ch(0.28)) {
      m.denied = state.age;
      sayIt(FL_I18N.L("MENTALHEALTH_I_ASKED_MY_PARENTS_FOR"));
      now({ iconSrc: "emoji/1f6cb-fe0f.png", title: FL_I18N.L("MENTALHEALTH_TURNED_DOWN"), lead: FL_I18N.L("MENTALHEALTH_YOUR_PARENTS_DO_NOT_THINK"), ok: () => {} });
      return false;
    }
    return true;
  };

  // ------------------------------------------------------------------ evaluation (diagnosis)
  function openEvaluation() {
    const m = S();
    if (!parentsAgree()) return;
    const cs = candidates("th");
    const ps = candidates("ps")[1];
    ps.label = FL_I18N.L("MENTALHEALTH_PSYCHIATRIC_EVALUATION_PSYCHIATRIST");
    const all = [cs[0], cs[1], ps];
    now({
      iconSrc: "emoji/1fa7a.png",
      title: FL_I18N.L("MENTALHEALTH_GET_EVALUATED"),
      lead: FL_I18N.L("MENTALHEALTH_A_PROFESSIONAL_ASSESSMENT_CAN_NAME"),
      rows: all.map((c) => [c.label, `${c.name} · ${feeTxt(c.fee)}`]),
      choices: [
        ...all.map((c) => [`${c.label} · ${feeTxt(c.fee)}`, () => runEval(c)]),
        [FL_I18N.L("SPEND_EVENTS_NOT_NOW"), () => {}],
      ],
    });
  }
  function runEval(c) {
    const m = S();
    if (!canAfford(c.fee)) return notice(FL_I18N.L("ACCOUNT_MARKET_CAN_T_AFFORD_IT"), FL_I18N.L("MENTALHEALTH_YOU_CANNOT_PAY_FOR_THIS"), null, true);
    pay(c.fee);
    const hidden = conds().filter((r) => !dxOk(r));
    const p = cl(0.45 + c.eff / 200 + (c.kind === "ps" ? 0.12 : 0), 0.3, 0.97);
    const found = [];
    hidden.forEach((r) => {
      if (!ch(p)) return;
      if (r.id === "bipolar" && r.misdx && !(c.kind === "ps" && ch(0.4 + c.eff / 250))) {
        r.dx = "wrong";
        r.dxAs = "depression";
      } else r.dx = true;
      if (r.id === "depression" && r.dx === true && !state.depressed) state.depressed = { since: state.age, famYears: [] };
      found.push(r);
      sayIt(FL_I18N.L("MENTALHEALTH_I_WAS_DIAGNOSED_WITH", { TO_LOWER_CASE: dispName(r).toLowerCase() }));
      note(FL_I18N.L("MENTALHEALTH_DIAGNOSED", { DISP_NAME: dispName(r) }));
    });
    snd("choice");
    if (found.length) {
      now({
        iconSrc: COND[treatAs(found[0])].icon,
        title: FL_I18N.L("HEALTH_AND_DIAGNOSIS"),
        lead: FL_I18N.L("MENTALHEALTH_WENT_THROUGH_YOUR_HISTORY_AND", { NAME: c.name }),
        rows: found.map((r) => [FL_I18N.L("HEALTH_AND_DIAGNOSIS"), dispName(r)]),
        choices: [[FL_I18N.L("MENTALHEALTH_OPEN_MENTAL_HEALTH"), () => openMH()], [FL_I18N.L("LANDLORD_LATER"), () => {}]],
      });
    } else if (hidden.length) {
      m.stress = cl(m.stress - 3);
      now({ iconSrc: "emoji/1f6cb-fe0f.png", title: FL_I18N.L("MENTALHEALTH_NOTHING_CONCLUSIVE"), lead: FL_I18N.L("MENTALHEALTH_FOUND_NOTHING_DEFINITE_AND_SUGGESTED", { NAME: c.name }), ok: () => {} });
    } else {
      m.stress = cl(m.stress - 5);
      now({ iconSrc: "emoji/1f6cb-fe0f.png", title: FL_I18N.L("MENTALHEALTH_NO_DISORDER_FOUND"), lead: FL_I18N.L("MENTALHEALTH_FOUND_NO_MENTAL_HEALTH_CONDITION", { NAME: c.name }), ok: () => {} });
    }
  }
  function secondOpinion(r) {
    const m = S();
    const go = (ps) => {
      m.team.ps = ps;
      if (!canAfford(ps.fee)) return notice(FL_I18N.L("ACCOUNT_MARKET_CAN_T_AFFORD_IT"), FL_I18N.L("MENTALHEALTH_YOU_CANNOT_PAY_FOR_THIS"), null, true);
      pay(ps.fee);
      if (r.dx === "wrong" && ch(0.3 + ps.eff / 250 + (r.switched ? 0.5 : 0))) {
        r.dx = true;
        delete r.dxAs;
        sayIt(FL_I18N.L("MENTALHEALTH_I_WAS_RE_DIAGNOSED_WITH"));
        note(FL_I18N.L("MENTALHEALTH_RE_DIAGNOSED_BIPOLAR_DISORDER"));
        now({
          iconSrc: COND.bipolar.icon,
          title: FL_I18N.L("MENTALHEALTH_A_DIFFERENT_DIAGNOSIS"),
          lead: FL_I18N.L("MENTALHEALTH_LOOKED_AT_THE_WHOLE_PICTURE", { NAME: ps.name }),
          choices: [[FL_I18N.L("MENTALHEALTH_REVIEW_TREATMENT"), () => openCond(r)], [FL_I18N.L("LANDLORD_LATER"), () => {}]],
        });
      } else {
        now({ iconSrc: "emoji/1f6cb-fe0f.png", title: FL_I18N.L("SALON_SURGERY_SECOND_OPINION"), lead: `${ps.name} agrees with the current diagnosis for now. Tell your clinicians about any periods of very little sleep, racing thoughts or reckless spending; those change the picture.`, ok: () => {} });
      }
    };
    if (m.team.ps) go(m.team.ps);
    else pickPro("ps", go, () => openCond(r));
  }

  // ------------------------------------------------------------------ therapy
  function openTherapy() {
    const m = S();
    const th = m.th;
    const md = MODES[th.mode] || MODES.weekly;
    const costOf = (mode, pro) => {
      const x = MODES[mode];
      return x.s * (x.flat ? price(12) : pro ? pro.fee : price(120));
    };
    const rows = th.on
      ? [[FL_I18N.L("SERIAL_KILLER_PLAN"), md.n], [FL_I18N.L("ACCOUNT_MARKET_THERAPIST"), th.pro ? `${th.pro.name} (${th.pro.label})` : FL_I18N.L("MENTALHEALTH_SUPPORT_GROUP")], [FL_I18N.L("MENTALHEALTH_YEARLY_COST"), feeTxt(costOf(th.mode, th.pro))], ...(th.lapsed ? [[FL_I18N.L("MONEY_AND_STATUS_2"), FL_I18N.L("MENTALHEALTH_PAUSED_COULD_NOT_PAY")]] : [])]
      : [[FL_I18N.L("SERIAL_KILLER_PLAN"), FL_I18N.L("MENTALHEALTH_NO_THERAPY_RIGHT_NOW")]];
    const start = (mode) => {
      if (mode === "group") return begin(mode, null);
      if (th.pro) return begin(mode, th.pro);
      pickPro("th", (pro) => begin(mode, pro), openTherapy);
    };
    const begin = (mode, pro) => {
      if (!parentsAgree()) return;
      const cost = costOf(mode, pro);
      if (!canAfford(cost)) return notice(FL_I18N.L("ACCOUNT_MARKET_CAN_T_AFFORD_IT"), FL_I18N.L("MENTALHEALTH_A_YEAR_OF_THIS_COSTS", { MONEY: money(cost) }), null, true);
      th.on = true;
      th.mode = mode;
      th.pro = pro;
      th.lapsed = false;
      sayIt(pro ? FL_I18N.L("MENTALHEALTH_I_STARTED_SEEING_FOR_THERAPY", { NAME: pro.name }) : FL_I18N.L("MENTALHEALTH_I_JOINED_A_SUPPORT_GROUP"));
      note(pro ? FL_I18N.L("MENTALHEALTH_STARTED_THERAPY_WITH", { NAME: pro.name }) : FL_I18N.L("MENTALHEALTH_JOINED_A_SUPPORT_GROUP"));
      snd("choice");
      notice(FL_I18N.L("ACCOUNT_MARKET_THERAPY"), pro ? `You start seeing ${pro.name}. Progress is gradual; the first sessions are often the hardest.` : FL_I18N.L("MENTALHEALTH_YOU_JOIN_A_PEER_SUPPORT"), () => openMH(), true);
    };
    const choices = Object.keys(MODES).map((k) => [`${MODES[k].n} · ${feeTxt(costOf(k, th.pro))}/yr`, () => start(k)]);
    if (th.pro && th.mode !== "group") choices.push([FL_I18N.L("MENTALHEALTH_CHANGE_THERAPIST"), () => pickPro("th", (pro) => begin(th.mode, pro), openTherapy)]);
    if (th.on) choices.push([FL_I18N.L("MENTALHEALTH_STOP_THERAPY"), () => {
      th.on = false;
      note(FL_I18N.L("MENTALHEALTH_STOPPED_THERAPY"));
      sayIt(FL_I18N.L("MENTALHEALTH_I_STOPPED_GOING_TO_THERAPY"));
      openMH();
    }]);
    choices.push([FL_I18N.L("WAR_AND_BACK"), () => openMH()]);
    now({
      iconSrc: "emoji/1f6cb-fe0f.png",
      title: FL_I18N.L("ACCOUNT_MARKET_THERAPY"),
      lead: FL_I18N.L("MENTALHEALTH_TALK_THERAPY_WORKS_FOR_DEPRESSION"),
      rows,
      choices,
    });
  }

  // ------------------------------------------------------------------ medication
  function eligibleMeds(r) {
    const t = treatAs(r);
    return Object.keys(MEDS).filter((k) => {
      const d = MEDS[k];
      if (d.hide || state.age < d.minAge) return false;
      if (r.dx === "wrong") return !!d.for[t] && !d.stab;
      return !!d.for[r.id] && !meds(r).some((x) => x.id === k);
    });
  }
  function openMeds(r) {
    const m = S();
    if (!m.team.ps) return pickPro("ps", (ps) => ((m.team.ps = ps), openMeds(r)), () => openCond(r));
    if (!parentsAgree()) return;
    const list = eligibleMeds(r);
    if (!list.length) return now({ iconSrc: "emoji/1f48a.png", title: FL_I18N.L("FAMILY_TREE_MEDICATION"), lead: FL_I18N.L("MENTALHEALTH_THERE_IS_NOTHING_MORE_TO"), ok: () => openCond(r) });
    openMedList(r, list);
  }

  // The psychiatrist's pick: weighs your other conditions, age, what already failed you and why. A weaker
  // clinician gets noisier (they can recommend something that fits you less well).
  function recommend(r, list) {
    const m = S();
    const t = treatAs(r);
    const ps = m.team.ps || { eff: 50 };
    const act = (id) => m.c[id] && !m.c[id].rem;
    const bad = r.bad || [];
    const tried = r.tried || [];
    let best = null;
    list.forEach((k) => {
      const d = MEDS[k];
      const tg = d.tags || [];
      const why = [];
      let s = (d.for[t] || 0) * 10 + (d.power || 0) / 20;
      if (act("anxiety") && tg.includes("anx")) (s += 3), why.push(FL_I18N.L("MENTALHEALTH_IT_ALSO_TREATS_YOUR_ANXIETY"));
      if (act("ptsd") && tg.includes("ptsd")) (s += 3), why.push(FL_I18N.L("MENTALHEALTH_IT_HELPS_WITH_TRAUMA_SYMPTOMS"));
      if (act("adhd") && tg.includes("energy")) (s += 2), why.push(FL_I18N.L("MENTALHEALTH_IT_HELPS_ENERGY_AND_FOCUS"));
      if ((m.stress >= 60 || load(r) >= 60) && tg.includes("sleep")) (s += 2.5), why.push(FL_I18N.L("MENTALHEALTH_IT_HELPS_SLEEP_AND_APPETITE"));
      if (load(r) >= 60 && tg.includes("severe")) (s += 2), why.push(FL_I18N.L("MENTALHEALTH_YOUR_DEPRESSION_IS_SEVERE_AND"));
      if (state.age < 18) tg.includes("kid") ? ((s += 4), why.push(FL_I18N.L("MENTALHEALTH_IT_IS_THE_USUAL_CHOICE"))) : (s -= 3);
      if (tried.includes(k)) s -= 6;
      const clash = d.sides.filter((x) => bad.includes(x)).length;
      if (clash) (s -= 2 * clash), why.push("");
      if (bad.includes("libido") && tg.includes("nosex")) (s += 3), why.push(FL_I18N.L("MENTALHEALTH_IT_AVOIDS_THE_SEXUAL_SIDE"));
      if (bad.includes("weight") && tg.includes("nosex")) s += 1;
      if (!costFree() && tg.includes("cheap")) (s += 1), why.push(FL_I18N.L("MENTALHEALTH_IT_IS_AFFORDABLE"));
      s += rnd() * ((100 - ps.eff) / 22);
      if (!best || s > best.s) best = { id: k, s, why: why.filter(Boolean).slice(0, 2) };
    });
    return best;
  }
  function openMedList(r, list) {
    const m = S();
    const rec = recommend(r, list);
    m.recMed = rec ? rec.id : null;
    snd("choice");
    sTitle.textContent = FL_I18N.L("MENTALHEALTH_MEDICATION");
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = () => openCond(r);
    const row = (k, star) => {
      const d = MEDS[k];
      return `<div class="row" data-med="${k}"><img src="${medIcon(k)}" alt="" style="object-fit:contain;width:64px;height:48px"><div class="t"><b>${esc(d.brand || d.cls)}${star ? " · Recommended" : ""}</b><span>${esc(d.cls)} · ${esc(d.eg)}<br>${esc(d.note)}</span></div>${chev()}</div>`;
    };
    let h = "";
    if (rec) {
      h += `<div class="sec">${FL_I18N.L("MENTALHEALTH_RECOMMENDS", { ESC: esc(m.team.ps.name) })}</div>` + row(rec.id, true);
      h += `<div class="mm-foot" style="padding:6px 14px;text-align:left">${FL_I18N.L("MENTALHEALTH_HOW_WELL_ANY_DRUG_WORKS", { VALUE: rec.why.length ? "Why: " + esc(rec.why.join(" and ")) + "." : FL_I18N.L("MENTALHEALTH_A_SENSIBLE_FIRST_STEP_FOR") })}</div>`;
    }
    h += `<div class="sec">${FL_I18N.L("MENTALHEALTH_ALL_OPTIONS_FOR", { ESC: esc(dispName(r).toLowerCase()) })}</div>` + list.filter((k) => !rec || k !== rec.id).map((k) => row(k, false)).join("");
    sList.innerHTML = h;
    sList.querySelectorAll("[data-med]").forEach((el) => (el.onclick = () => medDetail(r, el.dataset.med)));
    sList.scrollTop = 0;
    screen.classList.add("open");
  }
  function medDetail(r, k) {
    const d = MEDS[k];
    const m = S();
    const isRec = m.recMed === k;
    now({
      iconSrc: medIcon(k),
      title: d.brand || d.cls,
      lead: `${d.cls} · ${d.eg}. ${d.note}${isRec ? FL_I18N.L("MENTALHEALTH_RECOMMENDS_THIS_ONE_FOR_YOU", { NAME: m.team.ps.name }) : ""}`,
      rows: [
        [FL_I18N.L("MENTALHEALTH_COMMON_SIDE_EFFECTS"), d.sides.map((s) => SIDE[s].t).join(", ")],
        [FL_I18N.L("MENTALHEALTH_TREATS"), Object.keys(d.for).map((c) => COND[c].name).join(", ")],
        [FL_I18N.L("MENTALHEALTH_TYPICAL_YEARLY_COST"), feeTxt(Math.round(price(Math.round((d.cost[0] + d.cost[1]) / 2))))],
      ],
      choices: [[FL_I18N.L("MENTALHEALTH_START", { BRAND: d.brand || d.cls }), () => startMed(r, k)], [FL_I18N.L("ADOPTION_BACK_TO_THE_LIST"), () => openMeds(r)]],
    });
  }
  function startMed(r, k) {
    const d = MEDS[k];
    const bonus = S().recMed === k ? 0.1 * ((S().team.ps ? S().team.ps.eff : 50) / 100) : 0; // a better match responds a bit better
    const x = { id: k, resp: Math.min(0.95, 0.25 + rnd() * 0.65 + bonus), on: true, yrs: 0, side: [], cost: price(ri(d.cost[0], d.cost[1])), since: state.age };
    (r.tried = r.tried || []).includes(k) || r.tried.push(k);
    d.sides.forEach((s) => x.side.length < 2 && ch(0.24) && x.side.push(s));
    if (!r.meds) r.meds = [];
    r.meds.push(x);
    const m = S();
    const cost = annualCost();
    if (!canAfford(cost)) {
      r.meds.pop();
      return notice(FL_I18N.L("ACCOUNT_MARKET_CAN_T_AFFORD_IT"), FL_I18N.L("MENTALHEALTH_YOUR_TOTAL_YEARLY_CARE_WOULD", { MONEY: money(cost) }), null, true);
    }
    sayIt(FL_I18N.L("MENTALHEALTH_I_STARTED_TAKING", { BRAND: d.brand || d.eg.split(",")[0] }));
    note(FL_I18N.L("MENTALHEALTH_STARTED", { BRAND: d.brand || d.cls }));
    snd("choice");
    now({
      iconSrc: medIcon(k),
      title: FL_I18N.L("MENTALHEALTH_MEDICATION_STARTED"),
      lead: FL_I18N.L("MENTALHEALTH_PRESCRIBES_A_TAKE_IT_AS", { NAME: m.team.ps.name, MED_NAME: medName(k), CLS: d.cls, NOTE: d.note }),
      rows: [[FL_I18N.L("MENTALHEALTH_YEARLY_COST_WITH_VISITS"), feeTxt(annualCost())]],
      ok: () => openCond(r),
    });
  }
  function reviewMed(r, x, why) {
    const d = MEDS[x.id];
    const sideTxt = (x.side || []).map((s) => SIDE[s].t).join(" and ");
    now({
      iconSrc: medIcon(x.id),
      title: FL_I18N.L("MENTALHEALTH_MEDICATION_REVIEW"),
      lead: why || FL_I18N.L("MENTALHEALTH_TIME_TO_REVIEW_YOUR_MEDICATION", { MED_NAME: medName(x.id), VALUE: sideTxt ? FL_I18N.L("MENTALHEALTH_YOU_HAVE_NOTICED", { SIDE_TXT: sideTxt }) : FL_I18N.L("MENTALHEALTH_YOU_ARE_NOT_NOTICING_SIDE") }),
      rows: [[FL_I18N.L("FAMILY_TREE_MEDICATION"), `${medName(x.id)} · ${d.cls}`], [FL_I18N.L("MENTALHEALTH_TAKING_IT_FOR"), FL_I18N.L("MENTALHEALTH_YEAR", { YRS: x.yrs || 0, VALUE: x.yrs === 1 ? "" : "s" })], [FL_I18N.L("MENTALHEALTH_SIDE_EFFECTS"), sideTxt || FL_I18N.L("MENTALHEALTH_NONE_NOTICED")]],
      choices: [
        [FL_I18N.L("MENTALHEALTH_KEEP_TAKING_IT"), () => {
          x.asked = state.age;
        }],
        [FL_I18N.L("MENTALHEALTH_SWITCH_WITH_MY_PSYCHIATRIST"), () => {
          x.on = false;
          rememberBad(r, x);
          note(FL_I18N.L("MENTALHEALTH_SWITCHED_MEDICATION"));
          sayIt(FL_I18N.L("MENTALHEALTH_MY_PSYCHIATRIST_AND_I_CHANGED"));
          openMeds(r);
        }],
        [FL_I18N.L("MENTALHEALTH_TAPER_OFF_WITH_MY_PSYCHIATRIST"), () => stopMed(r, x, "taper")],
        [FL_I18N.L("MENTALHEALTH_STOP_ON_MY_OWN"), () => stopMed(r, x, "cold")],
      ],
    });
  }
  // side effects that made you drop a drug: the psychiatrist avoids them next time
  function rememberBad(r, x) {
    r.bad = r.bad || [];
    (x.side || []).forEach((s) => r.bad.includes(s) || r.bad.push(s));
  }
  function stopMed(r, x, how) {
    const d = MEDS[x.id];
    x.on = false;
    rememberBad(r, x);
    note(how === "taper" ? FL_I18N.L("MENTALHEALTH_TAPERED_OFF_MEDICATION") : FL_I18N.L("MENTALHEALTH_STOPPED_MEDICATION_ABRUPTLY"));
    if (how === "cold") {
      r.lvl = cl(r.lvl + ri(10, 25));
      if (r.id === "bipolar") r.relapseBoost = 0.25;
      if (d.ant) fxStats({ hap: -3 });
      sayIt(FL_I18N.L("MENTALHEALTH_I_STOPPED_TAKING_MY_MEDICATION"));
      card({ iconSrc: "emoji/1f48a.png", title: FL_I18N.L("MENTALHEALTH_STOPPING_SUDDENLY"), lead: FL_I18N.L("MENTALHEALTH_COMING_OFF_MEDICATION_ABRUPTLY_OFTEN"), ok: () => {} });
    } else {
      r.lvl = cl(r.lvl + ri(0, 6));
      sayIt(FL_I18N.L("MENTALHEALTH_I_TAPERED_OFF_MY_MEDICATION"));
    }
    if (typeof sTitle !== "undefined" && sTitle.textContent === "MENTAL HEALTH") openMH();
  }

  // ------------------------------------------------------------------ condition card
  function openCond(r) {
    const m = S();
    const L = Math.round(load(r));
    const ms = meds(r);
    const choices = [];
    if (!r.rem || ms.length) choices.push([m.th.on ? FL_I18N.L("MENTALHEALTH_THERAPY_PLAN") : FL_I18N.L("MENTALHEALTH_START_THERAPY"), () => openTherapy()]);
    if (eligibleMeds(r).length) choices.push([FL_I18N.L("MENTALHEALTH_START_MEDICATION"), () => openMeds(r)]);
    ms.forEach((x) => choices.push([FL_I18N.L("MENTALHEALTH_REVIEW", { BRAND: MEDS[x.id].brand || MEDS[x.id].cls }), () => reviewMed(r, x)]));
    if (r.dx === "wrong" || (r.id === "bipolar" && dxOk(r)) || (r.id === "depression" && ms.length && !ms.some((x) => x.resp > 0.5))) choices.push([FL_I18N.L("MENTALHEALTH_ASK_FOR_A_SECOND_OPINION"), () => secondOpinion(r)]);
    choices.push([FL_I18N.L("MENTALHEALTH_LEARN_ABOUT_IT"), () => now({ iconSrc: COND[treatAs(r)].icon, title: dispName(r), lead: COND[treatAs(r)].info, ok: () => openCond(r) })]);
    choices.push([FL_I18N.L("WAR_AND_BACK"), () => openMH()]);
    now({
      iconSrc: COND[treatAs(r)].icon,
      title: dispName(r),
      lead: r.id === "bipolar" && r.dx === true ? FL_I18N.L("MENTALHEALTH_BIPOLAR", { TYPE: r.type, L: r.phase === "manic" ? FL_I18N.L("MENTALHEALTH_YOU_ARE_IN_A_MANIC") : r.phase === "depressed" ? FL_I18N.L("MENTALHEALTH_YOU_ARE_IN_A_DEPRESSIVE") : FL_I18N.L("MENTALHEALTH_YOU_ARE_STABLE_AT_THE") }) : r.rem ? FL_I18N.L("MENTALHEALTH_IN_REMISSION_STAYING_IN_TREATMENT") : FL_I18N.L("MENTALHEALTH_SYMPTOMS_RESPOND_TO_TREATMENT_KEEP"),
      rows: [
        [FL_I18N.L("MENTALHEALTH_SEVERITY"), sevLabel(r)],
        [FL_I18N.L("MENTALHEALTH_SINCE"), `age ${r.since}`],
        [FL_I18N.L("ACCOUNT_MARKET_THERAPY"), m.th.on && !m.th.lapsed ? `${MODES[m.th.mode].n}${m.th.pro ? " with " + m.th.pro.name : ""}` : FL_I18N.L("JOBS_NONE")],
        [FL_I18N.L("FAMILY_TREE_MEDICATION"), ms.length ? ms.map((x) => MEDS[x.id].brand || MEDS[x.id].cls).join(", ") : FL_I18N.L("JOBS_NONE")],
      ],
      bars: [[FL_I18N.L("MENTALHEALTH_SYMPTOMS"), Math.max(3, L), sevColor(L)]],
      choices,
    });
  }

  // ------------------------------------------------------------------ self care, support
  function selfCare() {
    const m = S();
    if (m.care === state.age) return now({ iconSrc: "emoji/1f9d8.png", title: "Self-care", lead: FL_I18N.L("MENTALHEALTH_YOU_ALREADY_MADE_TIME_FOR"), ok: () => {} });
    const done = (txt, st, extra) => {
      m.care = state.age;
      m.stress = cl(m.stress - st);
      conds().forEach((r) => (r.id === "depression" || r.id === "anxiety" ? (r.lvl = cl(r.lvl - 2)) : 0));
      if (extra) extra();
      snd("choice");
      notice("Self-care", txt, () => openMH(), true);
    };
    now({
      iconSrc: "emoji/1f9d8.png",
      title: "Self-care",
      lead: FL_I18N.L("MENTALHEALTH_ONCE_A_YEAR_YOU_CAN"),
      choices: [
        [FL_I18N.L("MENTALHEALTH_EXERCISE_REGULARLY"), () => done(FL_I18N.L("MENTALHEALTH_YOU_BUILD_A_ROUTINE_OF"), 6, () => fxStats({ hea: ri(2, 4) }))],
        [FL_I18N.L("MENTALHEALTH_FIX_MY_SLEEP"), () => done(FL_I18N.L("MENTALHEALTH_CONSISTENT_BEDTIMES_AND_LESS_SCREEN"), 6, () => fxStats({ hap: ri(1, 3) }))],
        [FL_I18N.L("MENTALHEALTH_MINDFULNESS_AND_JOURNALING"), () => done(FL_I18N.L("MENTALHEALTH_A_FEW_QUIET_MINUTES_A"), 5, () => conds().forEach((r) => r.id === "ptsd" && (r.lvl = cl(r.lvl - 2))))],
        [FL_I18N.L("MENTALHEALTH_RECONNECT_WITH_SOMEONE"), () => {
          const ones = closeOnes();
          done(FL_I18N.L("MENTALHEALTH_YOU_MAKE_TIME_FOR_SOMEONE"), 5, () => ones.length && (pick(ones).rel = cl(pick(ones).rel + ri(4, 10))));
        }],
        [FL_I18N.L("WAR_AND_BACK"), () => {}],
      ],
    });
  }
  function talkToSomeone(next) {
    const ones = closeOnes();
    if (!ones.length) return notice(FL_I18N.L("MENTALHEALTH_NOBODY_CLOSE"), FL_I18N.L("MENTALHEALTH_YOU_DO_NOT_HAVE_ANYONE"), null, true);
    const p = ones.sort((a, b) => b.rel - a.rel)[0];
    p.rel = cl(p.rel + ri(3, 8));
    const m = S();
    m.stress = cl(m.stress - 6);
    conds().forEach((r) => ((r.id === "depression" || r.id === "anxiety") && (r.lvl = cl(r.lvl - 3))));
    notice(FL_I18N.L("MENTALHEALTH_YOU_OPENED_UP"), FL_I18N.L("MENTALHEALTH_YOU_FINALLY_TOLD_SOMEONE_CLOSE"), next || null, true);
  }

  // ------------------------------------------------------------------ the Mental Health screen
  function barOld(label, v, color) {
    return `<div style="margin:3px 0"><span style="font-size:12px;opacity:.8">${esc(label)} ${Math.round(v)}%</span><i style="display:block;height:7px;border-radius:4px;background:#0002;overflow:hidden;margin-top:2px"><u style="display:block;height:100%;width:${Math.max(3, v)}%;background:${color}"></u></i></div>`;
  }
  function bar(label, v, color) {
    return window.FL_BARS ? FL_BARS.html(label, v, color) : barOld(label, v, color);
  }
  function openMH() {
    if (typeof screen === "undefined" || typeof sList === "undefined") return;
    const m = S();
    snd("choice");
    sTitle.textContent = FL_I18N.L("MENTALHEALTH_MENTAL_HEALTH");
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = () => (typeof openActivities === "function" ? openActivities() : screen.classList.remove("open"));
    const mind = typeof mindOf === "function" ? mindOf() : null;
    const row = (id, ic, t, s, dis) => `<div class="row${dis ? " dis" : ""}" data-mh="${id}"><img src="${ic}" alt="" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span>${s}</span></div>${dis ? "" : chev()}</div>`;
    let h = `<div class="sec">${FL_I18N.L("MENTALHEALTH_HOW_YOU_ARE_DOING")}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px">` +
      bar(FL_I18N.L("JOBS_AND_STRESS"), m.stress, sevColor(m.stress)) +
      (mind ? bar(FL_I18N.L("ACCOUNT_MARKET_MENTAL_HEALTH"), mind.mh, mind.mh >= 60 ? "#2fa03b" : mind.mh >= 35 ? "#f5841f" : "#b3261e") : "") +
      `</div>`;
    const known = conds().filter(dxOk);
    const hidden = conds().filter((r) => !dxOk(r) && load(r) >= 20);
    h += `<div class="sec">${FL_I18N.L("ACCOUNT_MARKET_CONDITIONS")}</div>`;
    if (!known.length && !hidden.length) h += row("", "emoji/1f9e0.png", FL_I18N.L("MENTALHEALTH_NOTHING_DIAGNOSED"), FL_I18N.L("MENTALHEALTH_NO_CONDITIONS_ON_RECORD_EVALUATIONS"), true);
    known.forEach((r) => {
      const L = Math.round(load(r));
      h += row(`c:${r.id}`, COND[treatAs(r)].icon, dispName(r), `${sevLabel(r)}${meds(r).length ? FL_I18N.L("MENTALHEALTH_ON_MEDICATION") : ""}<i style="display:block;height:6px;border-radius:3px;background:#0002;overflow:hidden;margin-top:4px"><u style="display:block;height:100%;width:${Math.max(3, L)}%;background:${sevColor(L)}"></u></i>`);
    });
    if (hidden.length) h += row("eval", "emoji/2753.png", FL_I18N.L("MENTALHEALTH_SOMETHING_FEELS_OFF"), FL_I18N.L("MENTALHEALTH_YOU_HAVE_SYMPTOMS_THAT_NOBODY"));
    h += `<div class="sec">${FL_I18N.L("MENTALHEALTH_CARE")}</div>`;
    h += row("eval", "emoji/1fa7a.png", FL_I18N.L("MENTALHEALTH_GET_EVALUATED"), FL_I18N.L("MENTALHEALTH_A_PROFESSIONAL_ASSESSMENT_FOR_SYMPTOMS"));
    h += row("therapy", "emoji/1f6cb-fe0f.png", FL_I18N.L("ACCOUNT_MARKET_THERAPY"), m.th.on ? `${MODES[m.th.mode].n}${m.th.lapsed ? " (paused)" : ""}` : FL_I18N.L("MENTALHEALTH_TALK_THERAPY_AND_SUPPORT_GROUPS"));
    h += row("selfcare", "emoji/1f9d8.png", "Self-care", m.care === state.age ? FL_I18N.L("GANG_DONE_FOR_THIS_YEAR") : FL_I18N.L("MENTALHEALTH_ONE_HEALTHY_HABIT_PER_YEAR"));
    h += row("talk", "emoji/1f4ac.png", FL_I18N.L("MENTALHEALTH_TALK_TO_SOMEONE_CLOSE"), FL_I18N.L("MENTALHEALTH_OPEN_UP_TO_THE_PEOPLE"));
    const s = SD();
    if (s.known) {
      h += `<div class="sec">${FL_I18N.L("FAMILY_TREE_PERSONALITY")}</div><div class="row" data-mh="sad" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><b>${FL_I18N.L("MENTALHEALTH_SADISTIC_STREAK")}</b>${bar(FL_I18N.L("FUTBOL_INTENSITY"), s.v, "#6b2f8f")}${bar(FL_I18N.L("MENTALHEALTH_URGE"), s.urge, s.urge >= 60 ? "#b3261e" : "#f5841f")}${bar(FL_I18N.L("SERIAL_KILLER_REMORSE"), s.guilt, "#3d7ea6")}<span style="font-size:12px;opacity:.75">${FL_I18N.L("MENTALHEALTH_NOT_A_DIAGNOSIS_A_TRAIT")}</span></div>`;
    }
    if (m.hist.length) {
      h += `<div class="sec">${FL_I18N.L("MENTALHEALTH_RECENT")}</div>` + m.hist.slice(0, 6).map((x) => `<div class="row sm dis"><div class="t"><b style="font-weight:600">${esc(x.t)}</b><span>${FL_I18N.L("MENTALHEALTH_AGE", { A: x.a })}</span></div></div>`).join("");
    }
    sList.innerHTML = h;
    sList.querySelectorAll("[data-mh]").forEach((el) => {
      const k = el.dataset.mh;
      if (!k || el.classList.contains("dis")) return;
      el.onclick = () => {
        if (k.startsWith("c:")) return openCond(m.c[k.slice(2)]);
        if (k === "eval") return openEvaluation();
        if (k === "therapy") return openTherapy();
        if (k === "selfcare") return selfCare();
        if (k === "talk") return talkToSomeone(() => openMH());
        if (k === "sad") return sadCard();
      };
    });
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // ------------------------------------------------------------------ events (a couple a year at most)
  const hiddenConds = () => conds().filter((r) => !dxOk(r));
  const loadedConds = (min) => conds().filter((r) => load(r) >= min && !r.rem);
  const EVENTS = [
    {
      id: "aware",
      w: () => (hiddenConds().some((r) => load(r) >= 30) && state.age >= 8 ? 4 : 0),
      run: () => {
        const r = pick(hiddenConds().filter((x) => load(x) >= 30));
        card({
          iconSrc: COND[r.id].icon,
          title: FL_I18N.L("MENTALHEALTH_SOMETHING_IS_WRONG"),
          lead: COND[r.id].vague,
          choices: [
            [FL_I18N.L("MENTALHEALTH_GET_EVALUATED"), () => openEvaluation()],
            [FL_I18N.L("MENTALHEALTH_TALK_TO_SOMEONE_I_TRUST"), () => talkToSomeone()],
            [FL_I18N.L("MILEV_GENERAL_PUSH_THROUGH_IT"), () => {
              r.ignored = (r.ignored || 0) + 1;
              S().stress = cl(S().stress + 3);
              sayIt(FL_I18N.L("MENTALHEALTH_I_TOLD_MYSELF_TO_JUST"));
            }],
          ],
        });
      },
    },
    {
      id: "panic",
      w: () => (S().c.anxiety && !S().c.anxiety.rem && load(S().c.anxiety) >= 30 ? 3 : 0),
      run: () => {
        const r = S().c.anxiety;
        card({
          iconSrc: "health/anxious.png",
          title: FL_I18N.L("MENTALHEALTH_PANIC_ATTACK"),
          lead: FL_I18N.L("MENTALHEALTH_YOUR_HEART_POUNDS_YOUR_HANDS"),
          choices: [
            [FL_I18N.L("MENTALHEALTH_GROUND_MYSELF_AND_BREATHE_SLOWLY"), () => {
              r.lvl = cl(r.lvl - 3);
              notice(FL_I18N.L("MENTALHEALTH_IT_PASSED"), FL_I18N.L("MENTALHEALTH_YOU_NAME_FIVE_THINGS_YOU"), null, true);
            }],
            [FL_I18N.L("MENTALHEALTH_LEAVE_AND_AVOID_THAT_PLACE"), () => {
              r.lvl = cl(r.lvl + 3);
              fxStats({ hap: -2 });
              sayIt(FL_I18N.L("MENTALHEALTH_I_STARTED_AVOIDING_PLACES_THAT"));
            }],
            [FL_I18N.L("MENTALHEALTH_GO_TO_THE_EMERGENCY_ROOM"), () => {
              const c = price(ri(400, 1400));
              if (canAfford(c)) pay(c);
              fxStats({ hea: 1 });
              notice(FL_I18N.L("MENTALHEALTH_ALL_CLEAR"), FL_I18N.L("MENTALHEALTH_DOCTORS_RULE_OUT_A_HEART"), null, true);
            }],
          ],
        });
      },
    },
    {
      id: "flash",
      w: () => (S().c.ptsd && !S().c.ptsd.rem && load(S().c.ptsd) >= 25 ? 3 : 0),
      run: () => {
        const r = S().c.ptsd;
        const vet = !!(state.veteran || (typeof isMil === "function" && isMil()));
        card({
          iconSrc: "emoji/1f6e1-fe0f.png",
          title: vet ? FL_I18N.L("MENTALHEALTH_BACK_THERE_AGAIN") : FL_I18N.L("MENTALHEALTH_A_FLASHBACK"),
          lead: vet ? FL_I18N.L("MENTALHEALTH_A_SOUND_LIKE_THE_ONE") : FL_I18N.L("MENTALHEALTH_A_SMELL_A_SOUND_A"),
          choices: [
            [FL_I18N.L("MENTALHEALTH_USE_THE_GROUNDING_SKILLS_I"), () => {
              r.lvl = cl(r.lvl - (S().th.on ? 4 : 1));
              notice(FL_I18N.L("MENTALHEALTH_BACK_IN_THE_PRESENT"), S().th.on ? FL_I18N.L("MENTALHEALTH_YOUR_THERAPIST_TAUGHT_YOU_TO") : FL_I18N.L("MENTALHEALTH_YOU_MANAGE_TO_GET_THROUGH"), null, true);
            }],
            [FL_I18N.L("MENTALHEALTH_REACH_OUT_TO_SOMEONE"), () => talkToSomeone()],
            [FL_I18N.L("MENTALHEALTH_NUMB_IT_WITH_A_DRINK"), () => {
              r.lvl = cl(r.lvl + 5);
              fxStats({ hea: -2, hap: -2 });
              sayIt(FL_I18N.L("MENTALHEALTH_I_DRANK_TO_QUIET_THE"));
              notice(FL_I18N.L("MENTALHEALTH_IT_DOES_NOT_LAST"), FL_I18N.L("MENTALHEALTH_THE_DRINK_DULLS_IT_FOR"), null, true);
            }],
          ],
        });
      },
    },
    {
      id: "mania",
      w: () => (S().c.bipolar && S().c.bipolar.phase === "manic" ? 5 : 0),
      run: () => {
        const r = S().c.bipolar;
        const spree = Math.round((Number(state.money) || 0) * (ri(3, 10) / 100));
        card({
          iconSrc: "emoji/1f3ad.png",
          title: FL_I18N.L("MENTALHEALTH_RUNNING_HOT"),
          lead: FL_I18N.L("MENTALHEALTH_YOU_HAVE_NOT_NEEDED_SLEEP"),
          choices: [
            [FL_I18N.L("MENTALHEALTH_RIDE_IT_I_FEEL_AMAZING"), () => {
              state.money = Math.max(0, (Number(state.money) || 0) - spree);
              r.lvl = cl(r.lvl + 5);
              fxStats({ hea: -3 });
              sayIt(FL_I18N.L("MENTALHEALTH_I_WENT_ON_A_SPENDING"));
              notice(FL_I18N.L("MENTALHEALTH_THE_CRASH_IS_COMING"), FL_I18N.L("MENTALHEALTH_YOU_SPEND_ON_THINGS_YOU", { MONEY: money(spree) }), null, true);
            }],
            [FL_I18N.L("MENTALHEALTH_CALL_MY_PSYCHIATRIST"), () => {
              r.lvl = cl(r.lvl - (S().team.ps ? 18 : 6));
              notice(FL_I18N.L("MENTALHEALTH_REINED_IN"), S().team.ps ? FL_I18N.L("MENTALHEALTH_ADJUSTS_YOUR_PLAN_AND_YOU", { NAME: S().team.ps.name }) : FL_I18N.L("MENTALHEALTH_WITHOUT_A_PSYCHIATRIST_IT_IS"), null, true);
            }],
            [FL_I18N.L("MENTALHEALTH_LET_A_TRUSTED_PERSON_HOLD"), () => {
              r.lvl = cl(r.lvl - 8);
              talkToSomeone();
            }],
          ],
        });
      },
    },
    {
      id: "withdraw",
      w: () => (S().c.depression && !S().c.depression.rem && load(S().c.depression) >= 30 && closeOnes().length ? 3 : 0),
      run: () => {
        const p = pick(closeOnes());
        const r = S().c.depression;
        card({
          iconSrc: "kid/face-crying.png",
          title: FL_I18N.L("MENTALHEALTH_PULLING_AWAY"),
          lead: FL_I18N.L("MENTALHEALTH_YOU_HAVE_STOPPED_ANSWERING_CALLS"),
          choices: [
            [FL_I18N.L("MENTALHEALTH_LET_THEM_IN"), () => {
              p.rel = cl(p.rel + ri(4, 9));
              r.lvl = cl(r.lvl - 4);
              notice(FL_I18N.L("MENTALHEALTH_YOU_ARE_NOT_ALONE"), FL_I18N.L("MENTALHEALTH_YOU_DO_NOT_HAVE_TO"), null, true);
            }],
            [FL_I18N.L("CHURCH_TURN_THEM_AWAY"), () => {
              p.rel = cl(p.rel - ri(6, 14));
              r.lvl = cl(r.lvl + 3);
              sayIt(FL_I18N.L("MENTALHEALTH_I_TURNED_AWAY_SOMEONE_WHO"));
            }],
          ],
        });
      },
    },
    {
      id: "missed",
      w: () => (state.job && loadedConds(45).length ? 3 : 0),
      run: () => {
        const e = state.job;
        const pay1 = Number.isFinite(e.pay) ? Math.round(e.pay / 12) : 0;
        card({
          iconSrc: "emoji/1f4bc.png",
          title: FL_I18N.L("MENTALHEALTH_STRUGGLING_AT_WORK"),
          lead: FL_I18N.L("MENTALHEALTH_YOU_HAVE_BEEN_MISSING_DAYS"),
          choices: [
            [FL_I18N.L("MENTALHEALTH_TAKE_UNPAID_LEAVE_TO_GET"), () => {
              if (pay1) state.money = Math.max(0, (Number(state.money) || 0) - pay1);
              S().stress = cl(S().stress - 6);
              loadedConds(1).forEach((r) => (r.lvl = cl(r.lvl - 4)));
              fxStats({});
              sayIt(FL_I18N.L("MENTALHEALTH_I_TOOK_LEAVE_FROM_WORK"));
            }],
            [FL_I18N.L("MENTALHEALTH_POWER_THROUGH"), () => {
              if (typeof e.perf === "number") e.perf = cl(e.perf - 8);
              fxStats({ hap: -2 });
              sayIt(FL_I18N.L("MENTALHEALTH_I_KEPT_WORKING_WHILE_BARELY"));
            }],
          ],
        });
      },
    },
    {
      id: "disclose",
      w: () => (state.job && conds().some((r) => dxOk(r) && !r.rem && load(r) >= 30) && !S().disc[jobKey()] ? 3 : 0), // only when a diagnosed condition is active and at least moderate
      run: () => {
        const k = jobKey();
        card({
          iconSrc: "emoji/1f4bc.png",
          title: FL_I18N.L("MENTALHEALTH_TELL_YOUR_EMPLOYER"),
          lead: FL_I18N.L("MENTALHEALTH_YOUR_CONDITION_AFFECTS_YOUR_WORK"),
          choices: [
            [FL_I18N.L("MENTALHEALTH_ASK_FOR_ACCOMMODATIONS"), () => {
              if (ch(0.78)) {
                S().disc[k] = "ok";
                notice(FL_I18N.L("MAFIA_UNDERSTOOD"), FL_I18N.L("MENTALHEALTH_YOUR_MANAGER_IS_SUPPORTIVE_AND"), null, true);
              } else {
                S().disc[k] = "bad";
                if (state.job && typeof state.job.perf === "number") state.job.perf = cl(state.job.perf - 8);
                fxStats({ hap: -3 });
                sayIt(FL_I18N.L("MENTALHEALTH_I_TOLD_MY_BOSS_ABOUT"));
                notice(FL_I18N.L("MENTALHEALTH_NOT_EVERYONE_IS_KIND"), FL_I18N.L("MENTALHEALTH_YOUR_MANAGER_IS_COLD_ABOUT"), null, true);
              }
            }],
            [FL_I18N.L("WARD_KEEP_IT_PRIVATE"), () => {
              S().disc[k] = "no";
            }],
          ],
        });
      },
    },
    {
      id: "side",
      w: () => (allMeds().some((x) => x.med.side.length && x.med.asked !== state.age) ? 2 : 0),
      run: () => {
        const x = pick(allMeds().filter((y) => y.med.side.length));
        x.med.asked = state.age;
        reviewMedCard(x);
      },
    },
    {
      id: "stopmeds",
      w: () => (allMeds().some((x) => load(x.r) < 22 && x.med.yrs >= 1 && x.med.asked !== state.age && x.r.id !== "adhd") ? 3 : 0),
      run: () => {
        const x = pick(allMeds().filter((y) => load(y.r) < 22 && y.med.yrs >= 1 && y.r.id !== "adhd"));
        x.med.asked = state.age;
        reviewMed(x.r, x.med, FL_I18N.L("MENTALHEALTH_YOU_HAVE_BEEN_FEELING_MUCH"));
      },
    },
    {
      id: "adhdwork",
      w: () => (S().c.adhd && load(S().c.adhd) >= 35 ? 2 : 0),
      run: () => {
        const r = S().c.adhd;
        const kid = state.age <= 17;
        card({
          iconSrc: "health/brain.png",
          title: kid ? FL_I18N.L("MENTALHEALTH_CAN_T_SIT_STILL") : FL_I18N.L("MENTALHEALTH_DROPPED_THE_BALL"),
          lead: kid ? FL_I18N.L("MENTALHEALTH_YOUR_TEACHER_SAYS_YOU_ARE") : FL_I18N.L("MENTALHEALTH_A_DEADLINE_SLIPPED_PAST_AGAIN"),
          choices: [
            [kid ? FL_I18N.L("MENTALHEALTH_ASK_FOR_HELP") : FL_I18N.L("MENTALHEALTH_BUILD_A_SYSTEM_AND_ASK"), () => {
              r.lvl = cl(r.lvl - 3);
              notice(FL_I18N.L("MENTALHEALTH_IT_HELPS"), kid ? FL_I18N.L("MENTALHEALTH_A_COUNSELOR_SUGGESTS_SHORT_WORK") : FL_I18N.L("MENTALHEALTH_ALARMS_CHECKLISTS_AND_AN_ACCOUNTABILITY"), null, true);
            }],
            [FL_I18N.L("MENTALHEALTH_JUST_TRY_HARDER"), () => {
              fxStats({ hap: -2 });
              if (kid && state.school && typeof state.school.grades === "number") state.school.grades = cl(state.school.grades - 4);
              else if (state.job && typeof state.job.perf === "number") state.job.perf = cl(state.job.perf - 4);
              notice(FL_I18N.L("MENTALHEALTH_IT_DOES_NOT_WORK_LIKE"), FL_I18N.L("MENTALHEALTH_WILLPOWER_ALONE_DOES_NOT_FIX"), null, true);
            }],
          ],
        });
      },
    },
    {
      id: "breakthrough",
      w: () => (S().th.on && !S().th.lapsed && conds().length ? 1 : 0),
      run: () => {
        loadedConds(1).forEach((r) => (r.lvl = cl(r.lvl - 4)));
        card({ iconSrc: "emoji/1f6cb-fe0f.png", title: FL_I18N.L("MENTALHEALTH_A_BREAKTHROUGH"), lead: FL_I18N.L("MENTALHEALTH_IN_A_SESSION_YOU_FINALLY"), ok: () => {} });
      },
    },
    {
      id: "urge",
      w: () => (SD().known && SD().urge >= 60 ? 6 : 0),
      run: () => urgeCard(),
    },
  ];
  function allMeds() {
    const out = [];
    conds().forEach((r) => meds(r).forEach((x) => out.push({ r, med: x })));
    return out;
  }
  const reviewMedCard = (x) => card({
    iconSrc: medIcon(x.med.id),
    title: FL_I18N.L("MENTALHEALTH_SIDE_EFFECTS"),
    lead: FL_I18N.L("MENTALHEALTH_YOUR_MEDICATION_IS_HELPING_BUT", { MED_NAME: medName(x.med.id), JOIN: x.med.side.map((s) => SIDE[s].t).join(" and ") }),
    choices: [
      [FL_I18N.L("MENTALHEALTH_ASK_MY_PSYCHIATRIST_TO_SWITCH"), () => {
        x.med.on = false;
        rememberBad(x.r, x.med);
        note(FL_I18N.L("MENTALHEALTH_SWITCHED_MEDICATION_FOR_SIDE_EFFECTS"));
        sayIt(FL_I18N.L("MENTALHEALTH_I_ASKED_MY_PSYCHIATRIST_TO"));
        openMeds(x.r);
      }],
      [FL_I18N.L("MENTALHEALTH_LIVE_WITH_IT_FOR_NOW"), () => {
        x.med.asked = state.age;
      }],
      [FL_I18N.L("MENTALHEALTH_STOP_ON_MY_OWN"), () => stopMed(x.r, x.med, "cold")],
    ],
  });
  function crisisEvent() {
    const worst = conds().sort((a, b) => load(b) - load(a))[0];
    const free = costFree();
    card({
      iconSrc: "emoji/1f4de.png",
      title: FL_I18N.L("MENTALHEALTH_A_CRISIS_POINT"),
      lead: FL_I18N.L("MENTALHEALTH_THINGS_HAVE_GOTTEN_VERY_DARK"),
      choices: [
        [FL_I18N.L("SERIAL_KILLER_CALL_A_CRISIS_LINE"), () => {
          S().stress = cl(S().stress - 10);
          if (worst) worst.lvl = cl(worst.lvl - 12);
          notice(FL_I18N.L("MENTALHEALTH_SOMEONE_ANSWERED"), FL_I18N.L("MENTALHEALTH_A_TRAINED_COUNSELOR_TALKS_YOU"), null, true);
        }],
        [FL_I18N.L("MENTALHEALTH_TELL_SOMEONE_CLOSE_TO_ME"), () => {
          if (worst) worst.lvl = cl(worst.lvl - 10);
          talkToSomeone();
        }],
        [FL_I18N.L("MENTALHEALTH_GO_TO_THE_HOSPITAL", { VALUE: free ? "" : " (emergency care)" }), () => {
          const c = price(ri(1500, 6000));
          if (canAfford(c)) pay(c);
          if (worst) worst.lvl = cl(worst.lvl - 25);
          S().stress = cl(S().stress - 12);
          fxStats({ hea: 2 });
          sayIt(FL_I18N.L("MENTALHEALTH_I_SPENT_SOME_DAYS_IN"));
          note(FL_I18N.L("MENTALHEALTH_HOSPITAL_STAY_FOR_A_CRISIS"));
          notice(FL_I18N.L("MENTALHEALTH_SAFE_AND_SUPPORTED"), FL_I18N.L("MENTALHEALTH_YOU_ARE_ADMITTED_FOR_A"), null, true);
        }],
        [FL_I18N.L("MILEV_PARARESCUE_PUSH_THROUGH_ALONE"), () => {
          if (worst) worst.lvl = cl(worst.lvl + 8);
          fxStats({ hea: -4, hap: -4 });
          sayIt(FL_I18N.L("MENTALHEALTH_I_DID_NOT_TELL_ANYONE"));
          notice(FL_I18N.L("MENTALHEALTH_IT_GETS_HEAVIER"), FL_I18N.L("MENTALHEALTH_CARRYING_IT_ALONE_MAKES_IT"), null, true);
        }],
      ],
    });
  }

  // ------------------------------------------------------------------ sadism (a personality trait, not a disorder)
  const VIOLENT = /\bI (?:attacked and )?(?:murdered|killed|assassinated|strangled|poisoned|executed|stabbed|choked|tortured|slashed|bludgeoned|beheaded|brutalized)\b|\bI shot (?:and killed |at )?(?:him|her|them|someone|a (?:man|woman|stranger|cop|guard|clerk|person))\b|\bI beat (?:up |him|her|them|someone|a (?:man|woman|stranger))|\bI knocked out\b|\bI (?:stabbed|shot|beat) .+ to death\b/i;
  const NOT_VIOLENT = /\b(?:deer|elk|duck|rabbit|bird|fish|boar|animal|bug|spider|mosquito|insect|enemy|combat|battle|deployed|training|zombie)\b|\bkilled (?:time|it)\b/i;
  const LOSS = /\bmy (?:mother|father|mom|dad|son|daughter|wife|husband|child|twin|brother|sister|best friend|partner)\b.*\b(?:died|passed away|was killed|was murdered)\b/i;
  const HARM = /\bI was (?:mugged|robbed|carjacked|stabbed|shot|assaulted|attacked|beaten|kidnapped|held at gunpoint)\b/i;
  const ABUSE = /\b(?:abused me|molested|sexually assaulted me|raped)\b/i;
  const CRASH = /\b(?:car (?:crash|accident)|plane crash|nearly drowned|house fire)\b/i;
  const FIRED = /\b(?:I was|I got) (?:fired|laid off)\b|\bfired me\b/i;
  const SPLIT = /\bI (?:got divorced|was divorced)\b|\bmy (?:wife|husband|partner) left me\b|\bbroke up with me\b/i;
  const JAIL = /\bwent to prison\b|\bI was sentenced\b/i;

  function onViolence(line) {
    if (!active() || state.age < 12) return;
    const s = SD();
    const m = S();
    if (s.v < 10 && ch(0.22)) s.v = ri(10, 20); // discovers they enjoy it
    const f = s.v / 100;
    if (s.v >= 10) {
      fxStats({ hap: ri(2, 5) + Math.round(f * 10) });
      try {
        if (typeof mindBump === "function") mindBump(-Math.round(10 * f), Math.round(9 * (0.25 + f))); // refund what the base game charged
      } catch {}
      s.guilt = cl(s.guilt + Math.round((1 - f) * ri(2, 6)) - ri(3, 8));
      s.urge = cl(s.urge - ri(25, 45));
    } else {
      s.guilt = cl(s.guilt + ri(10, 18));
      m.stress = cl(m.stress + 8);
      trauma("moral", 30); // moral injury: doing something you cannot live with
    }
    s.v = cl(s.v + (s.v >= 10 ? ri(1, 3) : 0));
    s.acts++;
    s.lastAct = state.age;
    try {
      if (state.melon) {
        state.melon.brutality = cl((Number(state.melon.brutality) || 0) + ri(1, 3) + Math.round(f * 4));
        if (s.v >= 45) state.melon.disguise = cl((Number(state.melon.disguise) || 0) - ri(0, 3));
      }
    } catch {}
    try {
      if (state.serial && state.serial.on && s.v >= 50 && ch(0.5)) state.serial.notice = Math.min(100, (Number(state.serial.notice) || 0) + ri(1, 4));
    } catch {}
    if (!s.known && s.v >= 25) {
      s.known = true;
      note(FL_I18N.L("MENTALHEALTH_NOTICED_A_SADISTIC_STREAK"));
      card({
        iconSrc: "emoji/1f9e0.png",
        title: FL_I18N.L("MENTALHEALTH_SOMETHING_ABOUT_YOU"),
        lead: FL_I18N.L("MENTALHEALTH_YOU_CATCH_YOURSELF_SMILING_AFTERWARD"),
        choices: [[FL_I18N.L("MENTALHEALTH_LOOK_INTO_IT"), () => openMH()], [FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), () => {}]],
      });
    }
  }
  function sadTick() {
    const s = SD();
    const m = S();
    if (!s.init && state.age >= 10) {
      s.init = true;
      if (ch(0.06 + (famHas("antisocialpd") ? 0.08 : 0) + (state.melon && state.melon.disgraced ? 0.03 : 0))) s.v = ri(6, 20);
    }
    if (!s.init) return;
    if (s.v >= 10) {
      s.urge = cl(s.urge + Math.round(s.v * 0.18) + ri(0, 4) - (m.th.on && !m.th.lapsed ? 4 : 0));
      if (m.th.on && !m.th.lapsed && s.known && ch(0.5)) s.v = cl(s.v - ri(0, 2));
    }
    s.guilt = cl(s.guilt - ri(2, 5));
    if (s.v < 10 && s.guilt >= 70) fxStats({ hap: -3 });
    if (!s.known && s.v >= 25 && s.acts === 0 && ch(0.4)) {
      s.known = true;
      note(FL_I18N.L("MENTALHEALTH_NOTICED_A_DARK_SIDE"));
      card({ iconSrc: "emoji/1f9e0.png", title: FL_I18N.L("MENTALHEALTH_A_DARK_SIDE"), lead: FL_I18N.L("MENTALHEALTH_YOU_HAVE_ALWAYS_BEEN_DRAWN"), ok: () => {} });
    }
  }
  function urgeCard() {
    const s = SD();
    const m = S();
    card({
      iconSrc: "emoji/1f9e0.png",
      title: FL_I18N.L("MENTALHEALTH_THE_URGE"),
      lead: FL_I18N.L("MENTALHEALTH_IT_HAS_BEEN_BUILDING_FOR"),
      rows: [[FL_I18N.L("MENTALHEALTH_URGE"), `${Math.round(s.urge)}%`], [FL_I18N.L("FUTBOL_INTENSITY"), `${Math.round(s.v)}%`]],
      choices: [
        [FL_I18N.L("MENTALHEALTH_RESIST_IT"), () => {
          s.urge = cl(s.urge - 18 - (m.th.on ? 8 : 0));
          m.stress = cl(m.stress + 3);
          sayIt(FL_I18N.L("MENTALHEALTH_I_HELD_MYSELF_BACK_AGAIN"));
        }],
        [FL_I18N.L("MENTALHEALTH_FIND_A_LEGAL_OUTLET_A"), () => {
          const c = price(ri(60, 140));
          if (canAfford(c)) pay(c);
          s.urge = cl(s.urge - 30);
          fxStats({ hea: 2 });
          sayIt(FL_I18N.L("MENTALHEALTH_I_TOOK_THE_URGE_TO"));
        }],
        [FL_I18N.L("MENTALHEALTH_TALK_TO_A_PROFESSIONAL_ABOUT"), () => {
          if (m.th.on) {
            s.urge = cl(s.urge - 25);
            s.v = cl(s.v - ri(1, 3));
            notice(FL_I18N.L("MENTALHEALTH_IT_HELPS"), FL_I18N.L("MENTALHEALTH_YOU_FINALLY_SAY_IT_OUT"), null, true);
          } else openTherapy();
        }],
        [FL_I18N.L("MILEV_GREENBERETS_ACT_ON_IT"), () => actOnUrge()],
      ],
    });
  }
  function actOnUrge() {
    const s = SD();
    const line = FL_I18N.L("MENTALHEALTH_I_PICKED_A_FIGHT_WITH");
    own.add(line);
    sayIt(line);
    onViolence(line);
    if (ch(0.3)) fxStats({ hea: -ri(3, 10) });
    if (ch(0.3) && typeof arrest === "function") setTimeout(() => arrest("assault", [1, 4]), 400);
    else notice(FL_I18N.L("MENTALHEALTH_IT_FELT_GOOD"), FL_I18N.L("MENTALHEALTH_FOR_A_FEW_MINUTES_EVERYTHING"), null, true);
  }
  function sadCard() {
    const s = SD();
    now({
      iconSrc: "emoji/1f9e0.png",
      title: FL_I18N.L("MENTALHEALTH_SADISTIC_STREAK"),
      lead: FL_I18N.L("MENTALHEALTH_A_TRAIT_NOT_A_DISORDER"),
      rows: [[FL_I18N.L("FUTBOL_INTENSITY"), `${Math.round(s.v)}%`], [FL_I18N.L("MENTALHEALTH_URGE"), `${Math.round(s.urge)}%`], [FL_I18N.L("SERIAL_KILLER_REMORSE"), `${Math.round(s.guilt)}%`], [FL_I18N.L("MENTALHEALTH_VIOLENT_ACTS"), String(s.acts)]],
      choices: [[FL_I18N.L("ACCOUNT_MARKET_THERAPY"), () => openTherapy()], [FL_I18N.L("WAR_AND_BACK"), () => openMH()]],
    });
  }

  // ------------------------------------------------------------------ yearly tick and event picking
  function pickEvents() {
    const m = S();
    const hot = conds().some((r) => (r.id === "bipolar" ? r.phase !== "stable" && r.lvl >= 75 : load(r) >= 75 && !r.rem) && r.id !== "adhd");
    if (hot && mhBar() < 70 && ch(0.4 + (supportCount() === 0 ? 0.15 : 0) - (m.th.on ? 0.1 : 0))) {
      m.ev.crisis = state.age;
      return crisisEvent();
    }
    const calm = mhCalm();
    let slots = ch(0.6 * calm) ? 1 : 0;
    if (ch(0.25 * calm)) slots++;
    for (let i = 0; i < slots; i++) {
      const pool = EVENTS.map((e) => ({ e, w: m.ev[e.id] != null && state.age - m.ev[e.id] < 2 ? 0 : e.w() })).filter((x) => x.w > 0);
      if (!pool.length) return;
      let t = pool.reduce((a, x) => a + x.w, 0);
      let r = rnd() * t;
      let chosen = pool[0].e;
      for (const x of pool) {
        r -= x.w;
        if (r <= 0) {
          chosen = x.e;
          break;
        }
      }
      m.ev[chosen.id] = state.age;
      try {
        chosen.run();
      } catch (e) {
        warn("event " + chosen.id, e);
      }
    }
  }
  function tick() {
    if (!active()) return;
    const m = S();
    if (m.last === state.age) return;
    m.last = state.age;
    for (const f of [adopt, updateStress, onsets, payCare, stepConds, applyAll, sadTick, pickEvents]) {
      try {
        f();
      } catch (e) {
        warn(f.name, e);
      }
    }
    try {
      adopt();
    } catch {}
  }

  // ------------------------------------------------------------------ hooks
  let readyOnce = false;
  function boot() {
    if (
      typeof state === "undefined" ||
      typeof jCard !== "function" ||
      typeof notice !== "function" ||
      typeof sList === "undefined" ||
      typeof openActivities !== "function" ||
      typeof queuePopup !== "function" ||
      !document.getElementById("ageBtn") ||
      !document.getElementById("log")
    )
      return setTimeout(boot, 80);
    if (readyOnce) return;
    readyOnce = true;
    try {
      init();
    } catch (e) {
      warn("init", e);
    }
  }
  function init() {
    // age up: after the base game's own mental-health checks have run (they fire at +200 ms)
    document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => {
      try {
        tick();
      } catch (e) {
        warn("tick", e);
      }
    }, 450));

    // Activities row
    const origAct = window.openActivities;
    window.openActivities = function () {
      const r = origAct.apply(this, arguments);
      try {
        if (active() && state.age >= 5 && sTitle.textContent === "ACTIVITIES" && !document.getElementById("flMhRow")) {
          const n = conds().filter(dxOk).length;
          const html = `<div class="row" id="flMhRow"><img src="emoji/1f9e0.png" alt="" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("SETUP_AND_MENTAL_HEALTH")}</b><span>${FL_I18N.L("MENTALHEALTH_THERAPY_MEDICATION_SUPPORT", { VALUE: n ? FL_I18N.L("MENTALHEALTH_CONDITION_ON_RECORD", { N: n, VALUE: n === 1 ? "" : "s" }) : "" })}</span></div>${chev()}</div>`;
          const sur = document.getElementById("actSurrender");
          if (sur) sur.insertAdjacentHTML("beforebegin", html);
          else sList.insertAdjacentHTML("beforeend", html);
          document.getElementById("flMhRow").onclick = openMH;
        }
      } catch (e) {
        warn("activities", e);
      }
      return r;
    };

    // the base game cures depression on a single good year; keep it while this mod's record says it is still active
    if (typeof recoverDepression === "function") {
      const origRec = recoverDepression;
      window.recoverDepression = function () {
        try {
          const r = S().c.depression;
          if (active() && r && !r.rem && r.lvl >= 15) return;
        } catch {}
        return origRec.apply(this, arguments);
      };
    }

    // Military Expanded: combat events are trauma exposures
    if (typeof runMilEvent === "function") {
      const origMil = runMilEvent;
      const COMBAT = [
        [/buddy killed/i, 70], [/casualty carry/i, 60], [/ambush|\bied\b|mortar|rocket attack|grenade|sniper|firefight|first real raid/i, 52],
        [/medevac/i, 40], [/interpreter/i, 25], [/wrong way bombing/i, 25], [/drunk brawl overseas/i, 20],
      ];
      window.runMilEvent = function (e) {
        try {
          const t = e && e.t ? String(e.t) : "";
          const hit = COMBAT.find(([re]) => re.test(t));
          if (hit && active() && !/exercise|drill|training|school/i.test(t)) trauma("combat", hit[1] + ri(-6, 8));
        } catch {}
        return origMil.apply(this, arguments);
      };
    }

    // Crime screen: Remorse / Sadistic streak next to Melon's meters
    if (typeof openCrime === "function") {
      const origCrime = openCrime;
      window.openCrime = function () {
        const r = origCrime.apply(this, arguments);
        try {
          const s = SD();
          if (active() && (s.known || s.acts > 0)) {
            const html =
              `<div class="sec">${FL_I18N.L("FAMILY_TREE_PERSONALITY")}</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px">` +
              (s.known ? bar(FL_I18N.L("MENTALHEALTH_SADISTIC_STREAK"), s.v, "#6b2f8f") : "") +
              bar(FL_I18N.L("SERIAL_KILLER_REMORSE"), s.guilt, "#3d7ea6") +
              `<span style="font-size:12px;opacity:.75;margin-top:2px">${s.v >= 10 ? FL_I18N.L("MENTALHEALTH_VIOLENCE_FEELS_REWARDING_AND_GUILT") : FL_I18N.L("MENTALHEALTH_VIOLENCE_WEIGHS_ON_YOU")}</span></div>`;
            const melon = Array.from(sList.querySelectorAll(".sec")).find((x) => x.textContent.trim() === "Melon");
            const anchor = melon && melon.nextElementSibling;
            if (anchor) anchor.insertAdjacentHTML("afterend", html);
            else sList.insertAdjacentHTML("afterbegin", html);
          }
        } catch (e) {
          warn(FL_I18N.L("MENTALHEALTH_CRIME_SCREEN"), e);
        }
        return r;
      };
    }

    // life log watcher: violence the player commits, and the events that hurt people
    const logEl = document.getElementById("log");
    let live = false;
    setTimeout(() => (live = true), 2500);
    new MutationObserver((muts) => {
      if (!live || !active() || window.FL_RESTORING) return;
      let last = "";
      for (const mu of muts)
        for (const n of mu.addedNodes) {
          const txt = (1 === n.nodeType || 3 === n.nodeType ? n.textContent : "").trim();
          if (!txt || txt.length > 400 || txt === last) continue;
          last = txt;
          if (own.has(txt)) {
            own.delete(txt);
            continue;
          }
          try {
            if (LOSS.test(txt)) trauma("loss", 30);
            else if (HARM.test(txt)) trauma("violence", 45);
            else if (ABUSE.test(txt)) trauma("abuse", 60);
            else if (CRASH.test(txt)) trauma("accident", 35);
            else if (VIOLENT.test(txt) && !NOT_VIOLENT.test(txt) && !LOSS.test(txt)) onViolence(txt);
            if (FIRED.test(txt)) S().stress = cl(S().stress + 12);
            if (SPLIT.test(txt)) S().stress = cl(S().stress + 10);
            if (JAIL.test(txt)) trauma("prison", 25);
          } catch (e) {
            warn("log", e);
          }
        }
    }).observe(logEl, { childList: true, subtree: true });

    console.log("[mental-health] loaded");
  }

  window.FL_MH = {
    open: () => (typeof openMH === "function" ? openMH() : null),
    state: () => S(),
    give: (id, lvl) => (COND[id] ? newCond(id, { dx: true, lvl: lvl != null ? lvl : undefined }) : null),
    trauma,
    tick,
    violence: onViolence,
    sad: SD,
    eventNow: (id) => {
      const e = EVENTS.find((x) => x.id === id);
      return e ? e.run() : null;
    },
    crisis: crisisEvent,
  };
  boot();
})();
