/* [mod] Street Safety & Self-Defense for NaBlooLife (street-defense.js).
 * Random robberies with options to hand over cash, fight, pull a gun, or run.
 * A gun raises success odds but makes the sentence worse if caught. Property
 * and chain protection are included. Stored in state.streetSafety.
 */
(() => {
  "use strict";
  if (window.FL_STREET) return;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const S = () => {
    if (typeof state === "undefined") return null;
    return (state.streetSafety ||= { robberies: 0, gunFights: 0, defended: 0 });
  };
  const hasGun = () => !!(state.equippedGun || (window.FL_ARMS && FL_ARMS.hasGun && FL_ARMS.hasGun()) || (state.weapons || []).some((w) => /gun|pistol|rifle|shotgun/i.test(w.type || w.name || "")) || state.gun);
  function incident() {
    const d = S(); if (!d) return;
    const kind = Math.random() < 0.5 ? "chain" : "cash";
    const cash = Math.min(state.money || 0, ri(40, 800));
    const jCardFn = typeof jCard === "function" ? jCard : null;
    if (!jCardFn) return;
    jCardFn({
      tag: "Street",
      title: kind === "chain" ? "Chain Snatcher" : "Mugging",
      lead: kind === "chain"
        ? "Someone grabs your chain and tries to run. What will you do?"
        : "A mugger demands your money in the street. What will you do?",
      choices: [
        ["Hand it over", () => {
          if (kind === "chain") { state.chainStolen = true; if (typeof say === "function") say("A thief snatched my chain."); }
          else { state.money = Math.max(0, (state.money || 0) - cash); if (typeof renderStats === "function") renderStats(); if (typeof say === "function") say(`I gave a mugger ${money(cash)}.`); }
        }],
        ["Fight back", () => {
          const win = Math.random() < 0.45 + ((state.stats && state.stats.Health) || 50) / 200;
          if (win) { d.defended++; if (typeof say === "function") say("I fought off my attacker."); state.stats.Happiness = Math.min(100, (state.stats.Happiness || 50) + 4); }
          else { state.stats.Health = Math.max(0, (state.stats.Health || 50) - ri(8, 20)); if (typeof renderStats === "function") renderStats(); if (typeof say === "function") say("I fought back but was hurt."); }
        }],
        ["Pull your gun" + (hasGun() ? "" : " (no gun)"), () => {
          if (!hasGun()) { if (typeof say === "function") say("I reached for a gun I did not have."); state.stats.Health = Math.max(0, (state.stats.Health || 50) - 12); return; }
          d.gunFights++;
          if (Math.random() < 0.72) { d.defended++; if (typeof say === "function") say("I pulled my gun and the attacker ran away."); }
          else {
            const caught = Math.random() < 0.45;
            if (caught) {
              state.felony = state.felony || { crime: "assault with a firearm", age: state.age };
              state.money = Math.max(0, (state.money || 0) - 2500);
              if (typeof addSuit === "function") try { addSuit({ name: "The Victim", who: "Victim", reason: "assault with a firearm", strength: 0.6, scale: 15000 }); } catch {}
              if (typeof say === "function") say("I pulled my gun, someone was hurt, and the police arrested me.");
            } else if (typeof say === "function") say("I pulled my gun but the attacker escaped.");
          }
          if (typeof renderStats === "function") renderStats();
        }],
        ["Run away", () => {
          if (Math.random() < 0.6) { d.defended++; if (typeof say === "function") say("I ran away from my attacker."); }
          else { if (kind === "chain") state.chainStolen = true; else { state.money = Math.max(0, (state.money || 0) - cash); if (typeof renderStats === "function") renderStats(); }
            state.stats.Health = Math.max(0, (state.stats.Health || 50) - 5); if (typeof say === "function") say("I tried to run but was caught."); }
        }],
      ],
    });
    d.robberies++;
  }
  let lastAge = null;
  function boot() {
    if (typeof state === "undefined") return setTimeout(boot, 150);
    lastAge = state.age;
    setInterval(() => {
      try {
        if (!state || lastAge === null) { if (state) lastAge = state.age; return; }
        if (state.age === lastAge) return;
        lastAge = state.age;
        if (state.prison || state.dead || state.age < 14 || !hasBankSafe()) return;
        if (Math.random() < 0.18) {
          const run = () => incident();
          if (typeof queuePopup === "function") { try { queuePopup(run); } catch { run(); } } else run();
        }
      } catch {}
    }, 1200);
  }
  const hasBankSafe = () => typeof state !== "undefined" && !!state;
  boot();
  window.FL_STREET = { incident, state: S, hasGun };
})();
