/* [mod] Licenses & license tests for NaBlooLife (local mod).
 *
 * License Office: Activities -> Licenses. Seven licenses, each with its own rules:
 *   car (the game's own driving test), motorcycle, commercial (CDL), boat captain,
 *   private pilot, helicopter pilot and a firearm permit.
 * Every new license has a WRITTEN EXAM (random multiple-choice questions, pass mark) and a PRACTICAL TEST
 * (a timing mini-game: stop the marker inside the green zone, a few rounds). Fees, minimum ages,
 * prerequisites, retake fees and a felony background check apply.
 * What they unlock: sport bikes (motorcycle), boats (boat), planes (pilot), helicopters (heli),
 * legal gun purchases (firearm) and bus/truck/taxi driver jobs (CDL).
 *
 * State: state.licenses = { id: { year } }, state.licProg = { id: { written, tries, pracFails } } (JSON only).
 * API: FL_LICENSES.has(id), FL_LICENSES.need(id), FL_LICENSES.open().
 */
(() => {
  "use strict";
  if (window.FL_LICENSES) return;

  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const shuffle = (a) => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const $ = (id) => document.getElementById(id);
  const ifx = () => (typeof window.inflFx === "function" ? window.inflFx() : 1);
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const snd = (n) => typeof play === "function" && play(n);
  const sayIt = (s) => typeof say === "function" && say(s);
  const hit = (n) => {
    if (state.stats) state.stats.Happiness = Math.max(0, Math.min(100, (Number(state.stats.Happiness) || 50) + n));
    if (typeof renderStats === "function") renderStats();
  };

  // ------------------------------------------------------------------ definitions
  const LIC = [
    {
      id: "car", name: L("LICENSES_DRIVER_S_LICENSE"), icon: "cars/ui-license-car.png", builtin: true,
      uses: L("LICENSES_BUY_AND_DRIVE_CARS"),
    },
    {
      id: "motorcycle", name: L("LICENSES_MOTORCYCLE_LICENSE"), icon: "emoji/1f3cd-fe0f.png", age: 16, fee: 150, req: ["car"],
      written: { n: 8, pass: 6 }, uses: L("LICENSES_BUY_SPORT_BIKES"),
      prac: { title: L("LICENSES_EMERGENCY_BRAKING"), text: L("LICENSES_STOP_THE_BIKE_INSIDE_THE"), rounds: 3, need: 2, zone: 0.28, speed: 0.9 },
    },
    {
      id: "cdl", name: L("LICENSES_COMMERCIAL_LICENSE_CDL"), icon: "emoji/1f69a.png", age: 21, fee: 400, req: ["car"],
      written: { n: 10, pass: 8 }, uses: L("LICENSES_BUS_TRUCK_TAXI_AND_LIMO"),
      prac: { title: L("LICENSES_REVERSE_PARKING"), text: L("LICENSES_BACK_THE_RIG_INTO_THE"), rounds: 4, need: 3, zone: 0.22, speed: 1.0 },
    },
    {
      id: "boat", name: L("LICENSES_BOAT_CAPTAIN_LICENSE"), icon: "emoji/1f6a4.png", age: 16, fee: 300, req: [],
      written: { n: 8, pass: 6 }, uses: L("LICENSES_BUY_BOATS_AND_YACHTS"),
      prac: { title: FL_I18N.L("LICENSES_DOCKING"), text: L("LICENSES_SLIDE_THE_BOAT_INTO_THE"), rounds: 3, need: 2, zone: 0.26, speed: 0.8 },
    },
    {
      id: "pilot", name: L("LICENSES_PRIVATE_PILOT_LICENSE"), icon: "emoji/2708-fe0f.png", age: 17, fee: 12000, req: [],
      written: { n: 12, pass: 10 }, uses: L("LICENSES_BUY_AIRPLANES"),
      prac: { title: FL_I18N.L("LICENSES_LANDING"), text: L("LICENSES_TOUCH_DOWN_IN_THE_GREEN"), rounds: 5, need: 4, zone: 0.18, speed: 1.1 },
    },
    {
      id: "heli", name: L("LICENSES_HELICOPTER_LICENSE"), icon: "emoji/1f681.png", age: 18, fee: 20000, req: ["pilot"],
      written: { n: 10, pass: 8 }, uses: L("LICENSES_BUY_HELICOPTERS"),
      prac: { title: L("LICENSES_HOVER_LAND"), text: L("LICENSES_HOLD_THE_HOVER_AND_SETTLE"), rounds: 5, need: 4, zone: 0.16, speed: 1.2 },
    },
    {
      id: "firearm", name: L("LICENSES_FIREARM_PERMIT"), icon: "emoji/1f52b.png", age: 21, fee: 350, req: [], felony: true,
      written: { n: 8, pass: 7 }, uses: L("LICENSES_BUY_GUNS_LEGALLY_AT_THE"),
      prac: { title: L("LICENSES_RANGE_TEST"), text: L("LICENSES_HIT_THE_TARGET_AS_IT"), rounds: 5, need: 4, zone: 0.24, speed: 1.1 },
    },
  ];
  const byId = (id) => LIC.find((l) => l.id === id);

  // [question, correct answer, ...wrong answers]
  const Q = {
    motorcycle: [
      [L("LICENSES_WHICH_GEAR_SHOULD_YOU_WEAR"), L("LICENSES_A_HELMET_GLOVES_JACKET_AND"), L("LICENSES_A_HELMET_ONLY"), L("LICENSES_SUNGLASSES_AND_A_T_SHIRT")],
      [L("LICENSES_IN_THE_RAIN_YOU_SHOULD"), L("LICENSES_BRAKE_EARLIER_AND_SMOOTHER"), L("LICENSES_BRAKE_HARDER"), L("LICENSES_RIDE_FASTER_TO_GET_OUT")],
      [L("LICENSES_WHICH_BRAKE_GIVES_MOST_OF"), L("LICENSES_THE_FRONT_BRAKE"), L("LICENSES_THE_REAR_BRAKE"), L("LICENSES_BOTH_ARE_EXACTLY_THE_SAME")],
      [L("LICENSES_HOW_DO_YOU_TAKE_A"), L("LICENSES_SLOW_DOWN_BEFORE_IT_THEN"), L("LICENSES_BRAKE_HARD_IN_THE_MIDDLE"), L("LICENSES_LEAN_AS_LITTLE_AS_POSSIBLE")],
      [L("LICENSES_THE_SAFEST_LANE_POSITION_IS"), L("LICENSES_WHERE_DRIVERS_CAN_SEE_YOU"), L("LICENSES_RIGHT_ON_THE_WHITE_LINE"), L("LICENSES_HIDING_BEHIND_A_BIG_TRUCK")],
      [L("LICENSES_WHAT_IS_A_BLIND_SPOT"), L("LICENSES_AN_AREA_THE_DRIVER_CANNOT"), L("LICENSES_A_BROKEN_LIGHT"), L("LICENSES_A_TUNNEL")],
      [L("LICENSES_BEFORE_EVERY_RIDE_YOU_SHOULD"), L("LICENSES_CHECK_TIRES_BRAKES_LIGHTS_AND"), L("LICENSES_ONLY_FILL_THE_TANK"), L("LICENSES_WARM_THE_ENGINE_FOR_AN")],
      [L("LICENSES_ANOTHER_DRIVER_CUTS_IN_FRONT"), L("LICENSES_STAY_CALM_AND_INCREASE_YOUR"), L("KID_EVENTS_CHASE_THEM"), L("LICENSES_HONK_FOR_A_FULL_MINUTE")],
      [L("LICENSES_WHEN_IS_IT_SAFE_TO"), FL_I18N.L("GARAGE_NEVER"), L("LICENSES_IN_YOUR_OWN_STREET"), L("LICENSES_AT_LOW_SPEED")],
      [L("LICENSES_GRAVEL_ON_A_CORNER_IS"), L("LICENSES_TIRES_LOSE_GRIP"), L("LICENSES_IT_MAKES_NOISE"), L("LICENSES_IT_IS_TOO_BRIGHT")],
    ],
    cdl: [
      [L("LICENSES_A_LOADED_TRUCK_NEEDS_A"), L("LICENSES_MUCH_LONGER_THAN_A_CAR"), L("LICENSES_THE_SAME_AS_A_CAR"), L("LICENSES_SHORTER_THAN_A_CAR_S")],
      [L("LICENSES_BEFORE_A_LONG_TRIP_YOU"), L("LICENSES_DO_A_PRE_TRIP_INSPECTION"), L("LICENSES_SKIP_IT_IF_YOU_ARE"), L("LICENSES_ONLY_CHECK_THE_RADIO")],
      [L("LICENSES_DRIVING_HOURS_ARE_LIMITED_TO"), L("LICENSES_PREVENT_FATIGUE"), L("LICENSES_SAVE_FUEL"), L("LICENSES_REDUCE_PAPERWORK")],
      [L("LICENSES_WHAT_IS_THE_NO_ZONE"), L("LICENSES_BLIND_SPOTS_WHERE_CARS_CANNOT"), L("LICENSES_A_PARKING_AREA"), L("LICENSES_A_SPEED_TRAP")],
      [L("LICENSES_ON_A_LONG_DOWNHILL_YOU"), L("LICENSES_USE_A_LOWER_GEAR_AND"), L("LICENSES_RIDE_THE_BRAKES_THE_WHOLE"), L("LICENSES_SHIFT_TO_NEUTRAL")],
      [L("LICENSES_WHEN_TURNING_RIGHT_WITH_A"), L("LICENSES_SWING_WIDE_SO_THE_TRAILER"), L("LICENSES_TURN_AS_TIGHT_AS_A"), L("LICENSES_USE_THE_LEFT_LANE")],
      [L("LICENSES_AIR_BRAKES_NEED_TO_BE"), L("LICENSES_PRESSURE_AND_LEAKS"), FL_I18N.L("LICENSES_COLOUR"), L("LICENSES_NOISE_FROM_THE_RADIO")],
      [L("LICENSES_OVERLOADING_A_TRUCK"), L("LICENSES_INCREASES_BRAKING_DISTANCE_AND_IS"), L("LICENSES_SAVES_TRIPS_AND_IS_FINE"), L("LICENSES_ONLY_MATTERS_ON_HIGHWAYS")],
      [L("LICENSES_PLACING_WARNING_TRIANGLES_AFTER_A"), L("LICENSES_WARN_OTHER_DRIVERS"), L("LICENSES_MARK_YOUR_PARKING_SPOT"), L("LICENSES_COOL_THE_ENGINE")],
      [L("LICENSES_CARGO_SHOULD_BE_SECURED_BECAUSE"), L("LICENSES_LOOSE_LOADS_SHIFT_AND_CAUSE"), L("LICENSES_IT_LOOKS_PROFESSIONAL"), L("LICENSES_IT_LOWERS_FUEL_USE")],
    ],
    boat: [
      [L("LICENSES_TWO_BOATS_MEET_HEAD_ON"), L("LICENSES_STEER_TO_STARBOARD_RIGHT"), L("LICENSES_STEER_TO_PORT_LEFT"), L("LICENSES_STOP_AND_WAIT")],
      [L("LICENSES_THE_COLOR_OF_THE_STARBOARD"), FL_I18N.L("JOBS_AND_GREEN"), FL_I18N.L("MARKET_HORSES_RED"), FL_I18N.L("AVATAR_AND_WHITE")],
      [L("LICENSES_EVERYONE_ON_BOARD_SHOULD_WEAR"), L("LICENSES_A_LIFE_JACKET"), L("LICENSES_A_RAIN_COAT"), FL_I18N.L("BANK_HEIST_GLOVES")],
      [L("LICENSES_ANCHORING_IN_A_STRONG_CURRENT"), L("LICENSES_LET_OUT_PLENTY_OF_ROPE"), L("LICENSES_USE_AS_LITTLE_ROPE_AS"), L("LICENSES_TIE_IT_TO_THE_ENGINE")],
      [L("LICENSES_WHO_HAS_THE_RIGHT_OF"), L("LICENSES_USUALLY_THE_SAILBOAT"), L("LICENSES_ALWAYS_THE_MOTORBOAT"), L("LICENSES_WHOEVER_IS_FASTER")],
      [L("LICENSES_FUEL_FUMES_ARE_DANGEROUS_BECAUSE"), L("LICENSES_THEY_CAN_EXPLODE"), L("LICENSES_THEY_SMELL_BAD"), L("LICENSES_THEY_CORRODE_THE_PAINT")],
      [L("LICENSES_A_RED_FLAG_WITH_A"), L("LICENSES_A_DIVER_IS_IN_THE"), L("LICENSES_A_RACE_IS_STARTING"), L("LICENSES_FREE_FISH")],
      [L("LICENSES_WHEN_APPROACHING_A_DOCK_YOU"), L("LICENSES_GO_SLOWLY_AND_USE_FENDERS"), L("LICENSES_HIT_IT_AT_SPEED"), L("LICENSES_CUT_THE_ENGINE_FAR_AWAY")],
      [L("LICENSES_WHAT_IS_YOUR_WAKE"), L("LICENSES_THE_WAVES_YOUR_BOAT_LEAVES"), L("LICENSES_A_BOAT_RACE"), L("LICENSES_THE_FOG")],
      [L("LICENSES_BEFORE_YOU_LEAVE_THE_DOCK"), L("LICENSES_THE_WEATHER_AND_THE_FUEL"), L("LICENSES_THE_LATEST_NEWS"), L("LICENSES_ONLY_THE_RADIO")],
    ],
    pilot: [
      [L("LICENSES_WHAT_GENERATES_LIFT"), L("LICENSES_AIR_FLOWING_OVER_THE_WINGS"), L("LICENSES_THE_ENGINE_ALONE"), L("LICENSES_THE_TAIL")],
      [L("LICENSES_THE_THREE_AXES_OF_AN"), L("LICENSES_PITCH_ROLL_AND_YAW"), L("LICENSES_UP_DOWN_AND_SIDEWAYS"), L("LICENSES_SPEED_WEIGHT_AND_FUEL")],
      [L("LICENSES_A_STALL_HAPPENS_WHEN"), L("LICENSES_THE_WING_EXCEEDS_ITS_CRITICAL"), L("LICENSES_THE_ENGINE_STOPS"), L("LICENSES_YOU_FLY_TOO_LOW")],
      [L("LICENSES_WHAT_DO_YOU_DO_FIRST"), L("LICENSES_FLY_THE_AIRPLANE_SET_BEST"), L("MILEV_RAIDERS_CALL_YOUR_FAMILY"), L("LICENSES_CLIMB_AT_FULL_POWER")],
      [L("LICENSES_WHICH_HAS_THE_RIGHT_OF"), L("LICENSES_THE_AIRCRAFT_WITH_LESS_MANEUVERABILITY"), L("LICENSES_THE_FASTER_AIRCRAFT"), L("LICENSES_THE_LARGER_AIRCRAFT_ALWAYS")],
      [L("LICENSES_THE_RUNWAY_NUMBER_27_MEANS"), "270 degrees", "27 degrees", "2.7 degrees"],
      [L("LICENSES_COLD_DENSE_AIR_MAKES_AN"), L("LICENSES_PERFORM_BETTER"), L("LICENSES_PERFORM_WORSE"), L("LICENSES_FLY_SLOWER_IN_ALL_CASES")],
      [L("LICENSES_CARBURETOR_ICE_IS_MORE_LIKELY"), L("LICENSES_IT_IS_HUMID_AND_COOL"), L("LICENSES_IT_IS_DRY_AND_HOT"), L("LICENSES_IT_IS_VERY_WINDY")],
      [L("LICENSES_BEFORE_TAKEOFF_YOU_MUST_ALWAYS"), L("LICENSES_DO_A_PRE_FLIGHT_INSPECTION"), L("LICENSES_WARM_UP_FOR_AN_HOUR"), L("LICENSES_SKIP_THE_CHECKLIST")],
      [L("LICENSES_WHAT_DOES_ATC_STAND_FOR"), L("LICENSES_AIR_TRAFFIC_CONTROL"), L("LICENSES_AUTOMATIC_TURN_COMPASS"), L("LICENSES_AIRPORT_TAX_COLLECTOR")],
      [L("LICENSES_WHICH_INSTRUMENT_SHOWS_HEIGHT_ABOVE"), L("LICENSES_THE_ALTIMETER"), L("LICENSES_THE_AIRSPEED_INDICATOR"), L("LICENSES_THE_COMPASS")],
      [L("LICENSES_IF_LOST_THE_FIRST_THING"), L("LICENSES_STAY_CALM_CLIMB_AND_ASK"), L("LICENSES_TURN_OFF_THE_RADIO"), L("LICENSES_FLY_IN_CIRCLES_QUIETLY")],
    ],
    heli: [
      [L("LICENSES_THE_MAIN_ROTOR_MAINLY_PROVIDES"), L("LICENSES_LIFT_AND_THRUST"), L("LICENSES_ONLY_NOISE"), L("LICENSES_ONLY_STEERING")],
      [L("LICENSES_THE_TAIL_ROTOR_IS_THERE"), L("LICENSES_COUNTER_TORQUE_AND_STEER"), L("LICENSES_COOL_THE_ENGINE"), L("LICENSES_MAKE_IT_QUIETER")],
      [L("LICENSES_WHAT_IS_THE_COLLECTIVE_CONTROL"), L("LICENSES_IT_CHANGES_THE_PITCH_OF"), L("LICENSES_IT_TURNS_THE_TAIL"), L("LICENSES_IT_STARTS_THE_ENGINE")],
      [L("LICENSES_AUTOROTATION_IS_USED_WHEN"), L("LICENSES_THE_ENGINE_FAILS"), L("LICENSES_YOU_WANT_TO_CLIMB_FASTER"), L("LICENSES_YOU_NEED_TO_REFUEL")],
      [L("LICENSES_A_HOVER_REQUIRES"), L("LICENSES_CONSTANT_SMALL_CORRECTIONS"), L("LICENSES_NO_INPUT_AT_ALL"), L("LICENSES_FULL_FORWARD_SPEED")],
      [L("LICENSES_NEAR_THE_GROUND_IN_GROUND"), L("LICENSES_LESS_POWER_TO_HOVER"), L("LICENSES_MORE_POWER_TO_HOVER"), L("LICENSES_NO_ROTOR")],
      [L("LICENSES_DYNAMIC_ROLLOVER_CAN_HAPPEN_IF"), L("LICENSES_ONE_SKID_STAYS_ON_THE"), L("LICENSES_YOU_LAND_ON_GRASS"), L("LICENSES_YOU_FLY_TOO_HIGH")],
      [L("LICENSES_THE_BEST_WAY_TO_APPROACH"), L("LICENSES_INTO_THE_WIND"), L("LICENSES_WITH_THE_WIND_BEHIND"), L("LICENSES_STRAIGHT_DOWN_FROM_HIGH")],
      [L("LICENSES_WIRES_ARE_DANGEROUS_BECAUSE_THEY"), L("LICENSES_HARD_TO_SEE"), L("LICENSES_ALWAYS_ELECTRIFIED"), L("LICENSES_ONLY_AT_NIGHT")],
      [L("LICENSES_BEFORE_STARTING_THE_ROTOR_YOU"), L("LICENSES_CHECK_THAT_THE_AREA_AROUND"), L("LICENSES_WAVE_AT_THE_CROWD"), L("LICENSES_LET_PASSENGERS_PUSH_IT")],
    ],
    firearm: [
      [L("LICENSES_THE_FIRST_RULE_OF_GUN"), L("LICENSES_TREAT_EVERY_GUN_AS_IF"), L("LICENSES_POINT_IT_AT_THE_TARGET"), L("LICENSES_ONLY_LOAD_IT_AT_HOME")],
      [L("LICENSES_WHERE_SHOULD_YOUR_FINGER_BE"), L("LICENSES_OUTSIDE_THE_TRIGGER_GUARD"), L("LICENSES_ON_THE_TRIGGER"), L("LICENSES_ON_THE_HAMMER")],
      [L("LICENSES_WHERE_DO_YOU_KEEP_A"), L("LICENSES_UNLOADED_AND_LOCKED_AWAY_FROM"), L("LICENSES_UNDER_THE_PILLOW"), L("LICENSES_IN_THE_KITCHEN_DRAWER")],
      [L("LICENSES_BEFORE_CLEANING_A_FIREARM_YOU"), L("LICENSES_MAKE_SURE_IT_IS_UNLOADED"), L("LICENSES_LOAD_IT_FOR_SAFETY"), L("LICENSES_SPRAY_IT_WITH_WATER")],
      [L("LICENSES_YOU_SHOULD_NEVER_POINT_A"), L("LICENSES_ANYTHING_YOU_DON_T_INTEND"), L("LICENSES_ANYTHING_FARTHER_THAN_10_METERS"), L("LICENSES_ANYTHING_MADE_OF_METAL")],
      [L("LICENSES_ALCOHOL_AND_SHOOTING"), L("LICENSES_NEVER_MIX"), L("LICENSES_MIX_WELL_IN_SMALL_AMOUNTS"), L("LICENSES_HELP_YOU_AIM")],
      [L("LICENSES_KNOWING_YOUR_TARGET_MEANS_ALSO"), L("LICENSES_WHAT_IS_BEHIND_IT"), L("LICENSES_HOW_MUCH_IT_COSTS"), L("LICENSES_WHO_OWNS_IT")],
      [L("LICENSES_WHEN_TRANSPORTING_A_GUN_IN"), L("LICENSES_UNLOADED_AND_STORED_SECURELY"), L("LICENSES_ON_THE_DASHBOARD"), L("LICENSES_ON_THE_PASSENGER_SEAT_LOADED")],
      [L("LICENSES_A_PERMIT_CAN_BE_TAKEN"), L("LICENSES_COMMIT_A_VIOLENT_CRIME"), L("LICENSES_MOVE_TO_ANOTHER_CITY"), L("SPIRITS_AND_GO_TO_THE_GYM")],
      [L("LICENSES_EYE_AND_EAR_PROTECTION_AT"), FL_I18N.L("LICENSES_MANDATORY"), L("LICENSES_OPTIONAL_FOR_EXPERTS"), L("LICENSES_ONLY_FOR_RIFLES")],
    ],
  };

  // ------------------------------------------------------------------ state helpers
  const lic = () => (state.licenses && typeof state.licenses === "object" ? state.licenses : (state.licenses = {}));
  const prog = (id) => ((state.licProg ||= {})[id] ||= { written: false, tries: 0, pracFails: 0 });
  const has = (id) => (id === "car" ? !!state.license : !!lic()[id]);
  const fee = (l) => Math.round((l.fee || 0) * ifx());
  const retake = (l) => Math.round(fee(l) * 0.4);
  const pracRetake = (l) => Math.round(fee(l) * 0.2);
  const felony = () => !!state.felony;
  const ageOf = (l) => (l.id === "car" && typeof driveAge === "function" ? driveAge() : l.age || 16);

  function blocker(l) {
    if (typeof isOldEra === "function" && isOldEra()) return L("LICENSES_LICENSES_DID_NOT_EXIST_BACK");
    if (state.prison) return L("LICENSES_YOU_CAN_T_TAKE_A");
    if (state.age < ageOf(l)) return L("LICENSES_YOU_MUST_BE_AT_LEAST", { AGE_OF: ageOf(l) });
    for (const r of l.req || []) if (!has(r)) return L("LICENSES_YOU_NEED_THE_FIRST", { NAME: byId(r).name });
    if (l.felony && felony()) return L("LICENSES_A_FELONY_CONVICTION_BLOCKS_THIS");
    return null;
  }

  // ------------------------------------------------------------------ styles
  const st = document.createElement("style");
  st.id = "flLicenseCss";
  st.textContent = `
  .lc-txt{color:#3d1515;text-align:center;font-size:15px;line-height:1.35;margin:8px 0}
  .phone.dark .lc-txt{color:#f1f2f4}
  .lc-bar{position:relative;height:52px;border-radius:12px;background:#3a3f48;margin:12px 0;overflow:hidden;border:3px solid #3a3f48}
  .lc-bar.ok{border-color:#2ecc71}.lc-bar.bad{border-color:#d4141c}
  .lc-zone{position:absolute;top:0;bottom:0;background:#2ecc71;opacity:.9}
  .lc-mark{position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:#ffd23f;box-shadow:0 0 10px #ffd23f}
  .lc-modal .jm-apply.ev-btn{min-height:50px;font-size:18px}
  `;
  document.head.appendChild(st);

  // ------------------------------------------------------------------ written exam (jCard, one question at a time)
  function written(l, done) {
    const pool = shuffle(Q[l.id] || []).slice(0, l.written.n);
    let i = 0;
    let right = 0;
    const ask = () => {
      if (i >= pool.length) return done(right >= l.written.pass, right, pool.length);
      const [q, ans, ...wrong] = pool[i];
      jCard({
        tag: FL_I18N.L("HOUSING_CARS_LICENSE"),
        iconSrc: l.icon,
        title: L("LICENSES_WRITTEN_EXAM", { NAME: l.name }),
        lead: `${FL_I18N.L("LICENSES_QUESTION_OF", { VALUE: i + 1, LENGTH: pool.length })}<br><br>${esc(q)}`,
        rows: [[L("LICENSES_CORRECT_SO_FAR"), `${right}/${i}`], [L("LICENSES_TO_PASS"), `${l.written.pass}/${pool.length}`]],
        choices: shuffle([ans, ...wrong]).map((o) => [
          o,
          () => {
            if (o === ans) right++;
            i++;
            ask();
          },
        ]),
      });
    };
    ask();
  }

  // ------------------------------------------------------------------ practical test (timing mini-game, same popup as the casino)
  function practical(l, done) {
    const c = l.prac;
    let round = 0;
    let hits = 0;
    let raf = 0;
    let p = 0;
    let dir = 1;
    let zoneC = 0.5;
    let t0 = 0;
    let locked = false;
    const stop = () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", key, true);
    };
    const key = (k) => {
      if (k.key === " " || k.key === "Enter") {
        k.preventDefault();
        k.stopPropagation();
        tap();
      }
    };
    const newRound = () => {
      zoneC = 0.18 + rnd() * 0.64;
      const z = $("lcZone");
      if (z) {
        z.style.left = `${(zoneC - c.zone / 2) * 100}%`;
        z.style.width = `${c.zone * 100}%`;
      }
      $("lcInfo").innerHTML = `${FL_I18N.L("LICENSES_ATTEMPT")} <b>${round + 1}</b> of ${c.rounds} &middot; good: <b>${hits}</b> (need ${c.need})`;
      p = rnd() < 0.5 ? 0 : 1;
      dir = p === 0 ? 1 : -1;
      t0 = performance.now();
      locked = false;
      const loop = (now) => {
        const dt = Math.min(0.05, (now - t0) / 1000);
        t0 = now;
        p += dir * c.speed * (1 + round * 0.06) * dt;
        if (p >= 1) {
          p = 1;
          dir = -1;
        } else if (p <= 0) {
          p = 0;
          dir = 1;
        }
        const m = $("lcMark");
        if (m) m.style.left = `${p * 100}%`;
        raf = requestAnimationFrame(loop);
      };
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };
    const tap = () => {
      if (locked) return;
      locked = true;
      cancelAnimationFrame(raf);
      const ok = Math.abs(p - zoneC) <= c.zone / 2;
      if (ok) hits++;
      const bar = $("lcBar");
      if (bar) bar.classList.add(ok ? "ok" : "bad");
      snd(ok ? "choice" : "dismiss");
      setTimeout(() => {
        if (bar) bar.classList.remove("ok", "bad");
        round++;
        if (round >= c.rounds) {
          stop();
          if (typeof evWrap !== "undefined") evWrap.classList.remove("open");
          if (typeof ev !== "undefined") ev.style.overflow = "";
          return done(hits >= c.need, hits, c.rounds);
        }
        newRound();
      }, 450);
    };
    if (typeof evWrap !== "undefined") evWrap.classList.remove("open");
    setTimeout(() => {
      ev.classList.remove("death18");
      ev.innerHTML = `<div class="jcw lc-modal"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("HOUSING_CARS_LICENSE")}</div>
        <h4><img src="${l.icon}" alt=""><span>${esc(c.title)}</span></h4>
        <div class="lead">${esc(c.text)}<br><br>${FL_I18N.L("LICENSES_TAP_STOP_OR_PRESS_SPACE")}</div>
        <div class="lc-txt" id="lcInfo"></div>
        <div class="lc-bar" id="lcBar"><div class="lc-zone" id="lcZone"></div><div class="lc-mark" id="lcMark"></div></div>
        <div><button class="jm-apply ev-btn bj-pop" id="lcStop">${FL_I18N.L("LICENSES_STOP")}</button></div></div>`;
      evWrap.classList.add("open");
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          $("lcStop").onclick = tap;
          $("lcBar").onclick = tap;
          document.addEventListener("keydown", key, true);
          newRound();
        }),
      );
    }, 160);
  }

  // ------------------------------------------------------------------ flow
  function grant(l) {
    lic()[l.id] = { year: (state.birthYear || 2000) + (state.age || 0) };
    prog(l.id).written = true;
    hit(5);
    sayIt(L("LICENSES_I_GOT_MY", { TO_LOWER_CASE: l.name.toLowerCase() }));
    notice(L("LICENSES_LICENSE_EARNED"), L("LICENSES_YOU_ARE_NOW_LICENSED", { NAME: l.name, USES: l.uses }), () => openLicenses(), true);
  }

  function takeWritten(l) {
    const pr = prog(l.id);
    const cost = pr.tries ? retake(l) : fee(l);
    if (state.money < cost) return notice(L("HOUSING_CARS_FLAT_BROKE"), L("LICENSES_THE_EXAM_COSTS_AND_YOU", { MONEY: money(cost) }), null, true);
    state.money -= cost;
    pr.tries++;
    if (typeof renderStats === "function") renderStats();
    written(l, (ok, right, total) => {
      if (ok) {
        pr.written = true;
        notice(L("LICENSES_WRITTEN_EXAM_PASSED"), L("LICENSES_CORRECT_NOW_THE_PRACTICAL_TEST", { RIGHT: right, TOTAL: total }), () => takePractical(l, true), true);
      } else {
        hit(-3);
        sayIt(L("LICENSES_I_FAILED_THE_WRITTEN_EXAM", { TO_LOWER_CASE: l.name.toLowerCase() }));
        notice(FL_I18N.L("HOUSING_CARS_FAILED"), L("LICENSES_YOU_GOT_YOU_NEEDED_RETAKING", { RIGHT: right, TOTAL: total, PASS: l.written.pass, MONEY: money(retake(l)) }), () => openLicenses(), true);
      }
    });
  }

  function takePractical(l, free) {
    const pr = prog(l.id);
    const cost = free ? 0 : pracRetake(l);
    if (state.money < cost) return notice(L("HOUSING_CARS_FLAT_BROKE"), L("LICENSES_THE_PRACTICAL_RETAKE_COSTS", { MONEY: money(cost) }), null, true);
    if (cost) {
      state.money -= cost;
      if (typeof renderStats === "function") renderStats();
    }
    practical(l, (ok, h, total) => {
      if (ok) return grant(l);
      pr.pracFails++;
      hit(-3);
      sayIt(L("LICENSES_I_FAILED_THE_PRACTICAL_TEST", { TO_LOWER_CASE: l.name.toLowerCase() }));
      notice(L("LICENSES_FAILED_THE_PRACTICAL"), L("LICENSES_GOOD_ATTEMPTS_NEEDED_YOUR_WRITTEN", { H: h, TOTAL: total, NEED: l.prac.need, MONEY: money(pracRetake(l)) }), () => openLicenses(), true);
    });
  }

  function licenseCard(l) {
    snd("choice");
    if (l.builtin) {
      if (typeof drivingLicenseCard === "function") return drivingLicenseCard();
      return;
    }
    if (has(l.id)) return notice(l.name, L("LICENSES_YOU_ALREADY_HAVE_THIS_LICENSE"), () => openLicenses(), true);
    const why = blocker(l);
    const pr = prog(l.id);
    const choices = [];
    if (!why) {
      if (pr.written) choices.push([L("LICENSES_TAKE_THE_PRACTICAL_TEST", { VALUE: pr.pracFails ? ` (${money(pracRetake(l))})` : "" }), () => takePractical(l, !pr.pracFails)]);
      else choices.push([L("LICENSES_TAKE_THE_WRITTEN_EXAM", { MONEY: money(pr.tries ? retake(l) : fee(l)) }), () => takeWritten(l)]);
    }
    choices.push([FL_I18N.L("WAR_AND_BACK"), () => openLicenses()]);
    jCard({
      tag: FL_I18N.L("HOUSING_CARS_LICENSE"),
      iconSrc: l.icon,
      title: l.name,
      close: () => openLicenses(),
      lead: why ? `<b>${esc(why)}</b>` : L("LICENSES_PASS_A_WRITTEN_EXAM_THEN"),
      rows: [
        [L("LICENSES_MINIMUM_AGE"), String(ageOf(l))],
        [FL_I18N.L("LICENSES_FEE"), money(fee(l))],
        ...(l.req && l.req.length ? [[FL_I18N.L("LICENSES_REQUIRES"), l.req.map((r) => byId(r).name).join(", ")]] : []),
        [L("LICENSES_WRITTEN_EXAM_2"), FL_I18N.L("LICENSES_CORRECT", { PASS: l.written.pass, N: l.written.n })],
        [L("LICENSES_PRACTICAL_TEST"), `${l.prac.title}: ${l.prac.need}/${l.prac.rounds}`],
        [FL_I18N.L("LICENSES_UNLOCKS"), l.uses],
        ...(pr.written ? [[L("LICENSES_WRITTEN_EXAM_2"), FL_I18N.L("ACCOUNT_MARKET_PASSED")]] : []),
      ],
      choices,
    });
  }

  function openLicenses() {
    if (typeof screen === "undefined" || typeof sList === "undefined") return;
    snd("choice");
    sTitle.textContent = FL_I18N.L("LICENSES_LICENSES");
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = () => (typeof openActivities === "function" ? openActivities() : screen.classList.remove("open"));
    sList.innerHTML =
      `<div class="sec">${FL_I18N.L("LICENSES_LICENSE_OFFICE")}</div>` +
      LIC.map((l) => {
        const got = has(l.id);
        const why = got ? null : blocker(l);
        const sub = got ? FL_I18N.L("LICENSES_LICENSED", { VALUE: lic()[l.id] && lic()[l.id].year ? ` in ${lic()[l.id].year}` : "", USES: l.uses }) : why ? why : `${money(fee(l))} · ${l.uses}`;
        const pr = (state.licProg || {})[l.id];
        return `<div class="row${got ? " dis" : ""}" data-lic="${l.id}"><img src="${l.icon}" alt="" style="object-fit:contain"><div class="t"><b>${esc(l.name)}</b><span>${esc(sub)}${!got && pr && pr.written ? FL_I18N.L("LICENSES_WRITTEN_EXAM_PASSED_2") : ""}</span></div>${got ? "" : chev()}</div>`;
      }).join("") +
      `<div class="mm-foot" style="padding:10px 14px;text-align:left">Each license needs a written exam and a practical test. Failing costs money and mood; the written result is kept if you only fail the practical.</div>`;
    sList.querySelectorAll("[data-lic]").forEach((el) => {
      if (el.classList.contains("dis")) return;
      el.onclick = () => licenseCard(byId(el.dataset.lic));
    });
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  // send the player to the license office when a purchase needs a license
  function need(id) {
    const l = byId(id);
    if (!l) return;
    jCard({
      tag: FL_I18N.L("HOUSING_CARS_LICENSE"),
      iconSrc: l.icon,
      title: L("LICENSES_LICENSE_REQUIRED"),
      lead: `${FL_I18N.L("LICENSES_YOU_NEED_A")} <b>${esc(l.name)}</b> ${FL_I18N.L("LICENSES_FOR_THAT", { USES: l.uses })}`,
      choices: [[L("LICENSES_GO_TO_THE_LICENSE_OFFICE"), () => openLicenses()], [L("SPEND_EVENTS_NOT_NOW"), () => {}]],
    });
  }

  // ------------------------------------------------------------------ Activities entry
  const origAct = window.openActivities;
  if (typeof origAct === "function") {
    window.openActivities = function () {
      const r = origAct.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && sTitle.textContent === "ACTIVITIES" && !document.getElementById("flLicRow")) {
          const owned = LIC.filter((l) => has(l.id)).length;
          // a normal activity row, placed right above the "Surrender..." button
          const html = `<div class="row" id="flLicRow"><img src="cars/ui-license.png" alt="" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("SOCIAL_ACCOUNTS_LICENSES")}</b><span>${FL_I18N.L("LICENSES_LICENSES_DRIVING_BOATS_PLANES_GUNS", { OWNED: owned, LENGTH: LIC.length })}</span></div>${chev()}</div>`;
          const sur = document.getElementById("actSurrender");
          if (sur) sur.insertAdjacentHTML("beforebegin", html);
          else sList.insertAdjacentHTML("beforeend", html);
          $("flLicRow").onclick = openLicenses;
        }
      } catch (e) {
        console.warn("[licenses] activities", e);
      }
      return r;
    };
  }

  window.FL_LICENSES = { has, need, open: openLicenses, list: () => LIC.map((l) => ({ id: l.id, name: l.name, has: has(l.id) })) };
})();
