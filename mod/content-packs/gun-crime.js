/* [mod] Armed Crimes (gun-crime.js).
 *
 * Uses the gun you carry (arms.js / Gun Dealers) inside the crime minigames:
 *  - Burglary, Art Theft and Jewel Heist: when a guard, cop, owner or dog catches you,
 *    you can shoot your way out instead of giving up.
 *  - Bank Heist: the gun you carry counts as the heist gun, and the action bar lets you
 *    shoot a guard, a cop or a civilian in the room.
 *  - Every person you drop is kept in state.gunCrime.kills ("pending murders"). The next
 *    time the police arrest you, those murders are added to the charge and sentence:
 *    "N counts of murder and <crime>". If you escape, the count waits for the next arrest.
 *  - When that arrest comes, you can claim self-defense: win the judge and walk free;
 *    lose and you are charged with the murders plus the rest of the crimes.
 *  - FL_IS_ARMED also sees the gun you carry from arms.js, so the base-game armed
 *    self-defense options show up when someone tries to rob you.
 *
 * API: window.FL_GUNCRIME = { weapon, armed, kill, kills, chance, fight }.
 * State: state.gunCrime (JSON, travels with the save).
 */
(() => {
  "use strict";
  if (window.FL_GUNCRIME) return;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
  const rnd = () => Math.random();
  const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const safe = (fn, fallback) => {
    try {
      return fn();
    } catch (e) {
      return fallback;
    }
  };
  const sayIt = (s) => safe(() => typeof say === "function" && s && say(s), null);
  const render = () => safe(() => typeof renderStats === "function" && renderStats(), null);
  const gunSnd = () => safe(() => typeof crimeSnd === "function" && crimeSnd("Gunshot"), null);
  const out = (title, text, cb) => {
    if (typeof notice === "function") {
      try {
        return notice(title, text, cb || null, true);
      } catch (e) {
        return cb && cb();
      }
    }
    return cb && cb();
  };

  // ------------------------------------------------------------------ state
  const S = () => {
    if (!state.gunCrime || typeof state.gunCrime !== "object" || Array.isArray(state.gunCrime)) state.gunCrime = {};
    const s = state.gunCrime;
    s.kills = clamp(s.kills, 0, 9999);
    return s;
  };
  const kills = () => (typeof state === "undefined" ? 0 : S().kills);
  function kill(n) {
    if (typeof state === "undefined") return 0;
    S().kills += Math.max(0, Math.round(Number(n) || 1));
    return S().kills;
  }

  // ------------------------------------------------------------------ guns
  function weapon() {
    return safe(() => {
      if (window.FL_ARMS && typeof FL_ARMS.carried === "function") {
        const c = FL_ARMS.carried();
        if (c && typeof c.name === "string" && c.name) {
          return {
            name: c.name,
            power: clamp(c.power, 0, 0.5) || 0.05,
            illegal: !!c.illegal,
            auto: !!c.auto,
            src: "arms",
          };
        }
      }
    }, null) || safe(() => {
      if (window.FL_ARMED_COPS && typeof FL_ARMED_COPS.weapon === "function") {
        const w = FL_ARMED_COPS.weapon();
        if (w && w.name) return { name: w.name, power: clamp(w.power, 0, 0.5) || 0.05, illegal: !!w.illegal, auto: !!w.auto, src: w.src || "cops" };
      }
    }, null);
  }
  const armed = () => !!weapon();
  const trained = () =>
    safe(() => {
      const s = window.FL_ARMS && typeof FL_ARMS.state === "function" && FL_ARMS.state();
      return !!(s && s.trained);
    }, false);

  // Chance to win a gunfight: better guns and training help, more people against you hurt.
  function chance(w, threat) {
    const t = Math.max(1, Number(threat) || 1);
    const fp = 0.24 + clamp(w && w.power, 0, 0.5) * 1.8 + (trained() ? 0.08 : 0);
    return clamp(fp - (t - 1) * 0.11, 0.12, 0.92);
  }

  // ------------------------------------------------------------------ shoot your way out
  // o: { threat, title, lead, kills?, onEscape(k), onCaught() }. Returns true when the card is shown.
  function fight(o) {
    const w = weapon();
    if (!w || typeof jCard !== "function") return false;
    const threat = Math.max(1, Number(o.threat) || 1);
    const p = chance(w, threat);
    jCard({
      tag: "Gunfight",
      iconSrc: "emoji/1f52b.png",
      title: o.title || "Shoot Your Way Out",
      lead: o.lead || "You are cornered and you are carrying a " + w.name + ".",
      rows: [
        ["Weapon", w.name],
        ["Firepower", Math.round(clamp(w.power, 0, 0.5) * 100) + "%"],
        ["Chance to get away", Math.round(p * 100) + "%"],
        ["Pending murders", kills()],
      ],
      choices: [
        [
          "Shoot your way out (" + w.name + ")",
          () => {
            if (rnd() < p) {
              const k = Math.max(1, Math.round(o.kills || 0.55 + clamp(w.power, 0, 0.5) * 2.2));
              kill(k);
              if (state.stats) state.stats.Health = clamp((state.stats.Health || 50) - rint(0, 8), 0, 100);
              render();
              gunSnd();
              sayIt("I shot my way out with my " + w.name + ". " + k + " went down.");
              out("Shot Your Way Out", "You fire the " + w.name + " and drop " + k + ". Nobody in the room is going to stop you now.", () => {
                if (o.onEscape) o.onEscape(k);
              });
            } else {
              if (state.stats) state.stats.Health = clamp((state.stats.Health || 50) - rint(10, 26), 0, 100);
              render();
              gunSnd();
              sayIt("I tried to shoot my way out with my " + w.name + " and got caught.");
              out("Overpowered", "You pull the " + w.name + " but they are faster. You are on the floor and the cuffs go on.", () => {
                if (o.onCaught) o.onCaught();
              });
            }
          },
        ],
        [
          "Surrender",
          () => {
            if (o.onCaught) o.onCaught();
          },
        ],
      ],
    });
    return true;
  }

  // ------------------------------------------------------------------ self-defense in court
  function selfDefenseCard(k, label, range, proceed) {
    const w = weapon();
    const legal = !!(w && !w.illegal);
    let p = 0.34 - k * 0.06 + (legal ? 0.12 : -0.08);
    p -= Math.min(0.12, (Number(state.record) || 0) * 0.01);
    p = clamp(p, 0.05, 0.72);
    jCard({
      tag: "Arrest",
      iconSrc: "prison/scale.png",
      title: "You Were Caught",
      lead:
        "The police have you for <b>" + label + "</b>. Your lawyer says the only way out is to claim you were defending yourself.",
      rows: [
        ["Charge", label],
        ["Possible sentence", range[0] + "-" + range[1] + " years"],
        ["Murders", k],
        ["Self-defense odds", Math.round(p * 100) + "%"],
      ],
      choices: [
        [
          "Claim self-defense",
          () => {
            if (rnd() < p) {
              S().kills = 0;
              sayIt("I claimed self-defense and the judge let me walk.");
              out("Self-Defense", "The judge looks at the case and drops every charge. You walk out of the courthouse a free " + (state.gender === "f" ? "woman" : "man") + ".", null);
            } else {
              sayIt("I claimed self-defense, but the judge did not buy it.");
              out("Self-Defense Denied", "The judge says you had no right to use deadly force. You are charged with " + label + ".", proceed);
            }
          },
        ],
        ["Accept the charges", () => proceed()],
      ],
    });
    return true;
  }

  function withMurders(crime, range) {
    const k = kills();
    if (k <= 0 || /murder/i.test(String(crime || ""))) return null;
    const base = Array.isArray(range)
      ? range
      : (typeof CHARGES !== "undefined" && Array.isArray(CHARGES[crime]) && CHARGES[crime]) || [1, 4];
    const mr = (typeof CHARGES !== "undefined" && Array.isArray(CHARGES.murder) && CHARGES.murder) || [15, 40];
    const lo = Math.min(150, Math.round(Number(base[0]) || 1) + k * (Number(mr[0]) || 15));
    const hi = Math.min(200, Math.round(Number(base[1]) || 4) + k * (Number(mr[1]) || 40));
    const label = k + " count" + (k > 1 ? "s" : "") + " of murder and " + crime;
    if (typeof CHARGES !== "undefined") safe(() => (CHARGES[label] = [lo, hi]), null);
    return { crime: label, range: [lo, hi], kills: k };
  }

  // ------------------------------------------------------------------ install
  function installArrest() {
    if (typeof state === "undefined" || typeof window.arrest !== "function" || typeof jCard !== "function") return false;
    if (window.arrest.__gcWrapped) return true;
    const prev = window.arrest;
    const wrapper = function (crime, range) {
      try {
        const m = withMurders(crime, range);
        if (m) {
          const proceed = () => {
            S().kills = 0;
            return prev.call(window, m.crime, m.range);
          };
          return selfDefenseCard(m.kills, m.crime, m.range, proceed);
        }
      } catch (e) {
        console.warn("[gun-crime] arrest", e);
      }
      return prev.apply(this, arguments);
    };
    wrapper.__gcWrapped = true;
    window.arrest = wrapper;
    return true;
  }

  // Make the base-game armed self-defense (danger events, jewel robberies) also see the gun you carry from arms.js.
  let armedPatched = false;
  function patchArmed() {
    if (armedPatched || typeof window.FL_IS_ARMED !== "function") return armedPatched;
    const prev = window.FL_IS_ARMED;
    window.FL_IS_ARMED = function () {
      if (safe(armed, false)) return true;
      return safe(() => !!prev.apply(this, arguments), false);
    };
    armedPatched = true;
    return true;
  }

  function boot() {
    if (typeof state === "undefined" || typeof window.arrest !== "function") return setTimeout(boot, 150);
    patchArmed();
    installArrest();
    if (!window.FL_GUNCRIME) {
      window.FL_GUNCRIME = {
        weapon,
        armed,
        kill,
        kills,
        chance,
        fight,
        patchArmed,
        installArrest,
      };
    }
    console.log("[gun-crime] loaded");
  }

  // Expose early so game hooks (core/21, arttheft, bank-heist) find the API before the boot timer runs.
  patchArmed();
  window.FL_GUNCRIME = { weapon, armed, kill, kills, chance, fight, patchArmed, installArrest };
  boot();
})();
