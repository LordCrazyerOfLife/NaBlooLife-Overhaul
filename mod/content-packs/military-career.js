/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* Military Career upgrade pack ("military-career").
 * Does not add units: upgrades the existing US SOF units (core) and Special Forces World units.
 * Adds: one unique interactive entry game per elite unit (25 units: 7 US SOF + 18 international) with
 * injury/failure/retry, named operations board per unit type, named squad with loyalty/wounds/death, loadout from owned
 * weapons + attachments, MOS mini-games, aftermath (medals, injuries, promotions, memorials).
 * Old saves work: all new data lives in optional state.milCareer / job.squad fields and is created lazily.
 * API: window.FL_MILCAREER
 */
(() => {
  "use strict";
  if (window.FL_MILCAREER) return;
  const st = () => (state.stats ||= { Health: 60, Happiness: 60, Smarts: 50 });
  const job = () => state.job;
  const W = () => window.FL_SFWORLD || null;
  const MC = () => {
    const s = state;
    if (!s.milCareer || typeof s.milCareer !== "object") s.milCareer = { v: 1, injuries: [], memorial: [], promotions: [], opsLog: [], loadout: { gun: null, parts: [] }, ops: 0 };
    const m = s.milCareer;
    m.v ||= 1; m.injuries ||= []; m.memorial ||= []; m.promotions ||= []; m.opsLog ||= []; m.ops ||= 0;
    m.loadout ||= { gun: null, parts: [] }; m.loadout.parts ||= [];
    return m;
  };
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const pct = (v) => Math.round(v * 100) + "%";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ------------------------------------------------------------------ units (existing only)
  const CORE_UNITS = [
    {
      id: "greenberets", name: "Green Berets", branch: "Army", icon: "sf-greenberets", rank: 2, pass: 0.23, type: "unconventional",
      needs: { phys: 62, nav: 60, stress: 62, interview: 66 },
      style: { stealth: 0.07, assault: 0.04, recon: 0.08, maritime: 0.0, negotiate: 0.06, irregular: 0.1, rescue: 0.04 },
      welcome: "You wear the green beret. Unconventional warfare is now your trade.",
    },
    {
      id: "rangers", name: "75th Ranger Regiment", branch: "Army", icon: "sf-rangers", rank: 0, pass: 0.4, type: "direct",
      needs: { phys: 64, nav: 54, stress: 58, interview: 58 },
      style: { stealth: 0.05, assault: 0.1, recon: 0.04, maritime: 0.0, negotiate: 0.0, irregular: 0.02, rescue: 0.02 },
      welcome: "You earn the Ranger tab. The regiment expects you to be first in every fight.",
    },
    {
      id: "delta", name: "Delta Force", branch: "Army", icon: "x-skull-and-bones", rank: 3, pass: 0.1, type: "hostage",
      needs: { phys: 72, nav: 68, stress: 72, interview: 70 },
      style: { stealth: 0.1, assault: 0.06, recon: 0.06, maritime: 0.02, negotiate: 0.04, irregular: 0.04, rescue: 0.1 },
      welcome: "You are read into the Unit. Nobody outside this room will know your name.",
    },
    {
      id: "seals", name: "Navy SEALs", branch: "Navy", icon: "sf-seals", rank: 0, pass: 0.22, type: "maritime",
      needs: { phys: 68, nav: 62, stress: 68, interview: 62 },
      style: { stealth: 0.08, assault: 0.04, recon: 0.06, maritime: 0.12, negotiate: 0.0, irregular: 0.02, rescue: 0.04 },
      welcome: "You wear the Trident. The sea is your way in and your way out.",
    },
    {
      id: "raiders", name: "Marine Raiders", branch: "Marines", icon: "sf-raiders", rank: 2, pass: 0.35, type: "maritime",
      needs: { phys: 64, nav: 56, stress: 60, interview: 58 },
      style: { stealth: 0.04, assault: 0.08, recon: 0.06, maritime: 0.1, negotiate: 0.0, irregular: 0.02, rescue: 0.04 },
      welcome: "You earn the Raider patch. Swift, silent, deadly.",
    },
    {
      id: "pararescue", name: "Pararescue", branch: "Air Force", icon: "sf-pararescue", rank: 0, pass: 0.2, type: "rescue",
      needs: { phys: 68, nav: 62, stress: 70, interview: 64 },
      style: { stealth: 0.04, assault: 0.02, recon: 0.04, maritime: 0.04, negotiate: 0.02, irregular: 0.0, rescue: 0.14 },
      welcome: "You earn the maroon beret and the Guardian Angel title. You go where others cannot leave.",
    },
    {
      id: "rescue", name: "Rescue Swimmers", branch: "Coast Guard", icon: "logo-coastguard", rank: 0, pass: 0.3, type: "rescue",
      needs: { phys: 64, nav: 58, stress: 64, interview: 58 },
      style: { stealth: 0.02, assault: 0.0, recon: 0.02, maritime: 0.1, negotiate: 0.02, irregular: 0.0, rescue: 0.14 },
      welcome: "You are a Coast Guard rescue swimmer. So others may live.",
    },
  ];
  const UNIT_TYPES = {
    sas: "hostage", delta: "hostage", alpha: "hostage", gign: "hostage", ksk: "hostage", jtf2: "hostage", sasr: "hostage",
    seals: "maritime", seal6: "maritime", sbs: "maritime", shayetet: "maritime", commandosmarine: "maritime", navalspetsnaz: "maritime", rescue: "rescue", raiders: "maritime",
    pararescue: "rescue", greenberets: "unconventional", legion: "unconventional",
    spetsnaz: "recon", sayeret: "recon", forcerecon: "recon", rangers: "direct", maroon: "direct", "unit269": "recon", "13rpima": "direct",
  };
  const typeOf = (id, fallbackStyle) => {
    if (UNIT_TYPES[id]) return UNIT_TYPES[id];
    const s = fallbackStyle || {};
    if ((s.maritime || 0) >= 0.1) return "maritime";
    if ((s.rescue || 0) >= 0.08) return "rescue";
    if ((s.recon || 0) >= 0.08) return "recon";
    if ((s.irregular || 0) >= 0.08) return "unconventional";
    if ((s.stealth || 0) >= 0.08) return "hostage";
    return "direct";
  };
  const sfwUnit = (id) => {
    const w = W();
    return w && id ? (w.UNITS || []).find((u) => u.id === id) : null;
  };
  function currentUnit() {
    const j = job();
    if (!j) return null;
    if (j.sfw) {
      const u = sfwUnit(j.sfw);
      if (u) return { kind: "sfw", id: u.id, name: u.name, icon: u.icon, unit: u, type: typeOf(u.id, u.style), style: u.style || {}, riskMul: (u.drawbacks && u.drawbacks.riskMul) || 1.1 };
    }
    if (j.sf) {
      const c = CORE_UNITS.find((x) => x.name === j.sf);
      if (c) return { kind: "core", id: c.id, name: c.name, icon: c.icon, unit: c, type: c.type, style: c.style || {}, riskMul: 1.15 };
    }
    return null;
  }
  const isMil = () => typeof window.isMil === "function" ? window.isMil() : !!(job() && /^(Army|Navy|Marines|Air Force|Coast Guard)$/.test(job().c || ""));

  // ------------------------------------------------------------------ operations data (existing units only)
  const TEMPLATES = {
    maritime: {
      insertion: {
        t: "Insertion",
        d: "You approach from the sea. The target is lit only by moonlight and the swell is running high.",
        c: [
          ["Swim in with rebreathers and stay under the surface", "maritime", { noise: 0, intel: 1, team: 0 }, "You surface under the hull without a ripple."],
          ["Use fast boats and board in the first pass", "assault", { noise: 1, team: 0 }, "The boats hit the hull hard and the team is up in seconds."],
          ["Come in by helicopter and fast-rope to the deck", "assault", { noise: 2, team: 1 }, "You drop onto the deck as the rotors drown every other sound."],
        ],
      },
      action: {
        t: "Objective",
        d: "The target is in front of you. Pick how the team takes it.",
        c: [
          ["Clear the bridge and engine room quietly", "stealth", { intel: 1, team: 1 }, "You move room by room without firing a shot."],
          ["Hit the main compartment fast and hard", "assault", { noise: 2, hostage: 1 }, "You breach together and overwhelm them."],
          ["Cut the power and force them onto the deck", "maritime", { intel: 1, hostage: -1 }, "The ship goes dark and they come up into your sights."],
        ],
      },
      extract: {
        t: "Extraction",
        d: "The job is done. Now you have to get everyone off the target and back to open water.",
        c: [
          ["Leave by the same route and cover the swimmer team", "maritime", { team: 1 }, "You slip back into the dark water and away."],
          ["Call the boats in close for a fast pickup", "assault", { noise: 1, team: -1 }, "The boats come in hot and everyone gets aboard."],
          ["Blow the charges as a diversion and break contact", "irregular", { noise: 2, team: 1 }, "The explosion covers your withdrawal."],
        ],
      },
    },
    hostage: {
      insertion: {
        t: "Insertion",
        d: "Hostages are being held inside. Every minute raises the risk to them.",
        c: [
          ["Build a plan from the neighbouring building and watch the windows", "recon", { intel: 2 }, "You mark every room and every gunman."],
          ["Approach quietly on foot and take the back door", "stealth", { intel: 1, noise: 0 }, "You reach the rear entrance unseen."],
          ["Go in immediately from the street", "assault", { noise: 1, hostage: 1 }, "You move at once. Speed over surprise."],
        ],
      },
      action: {
        t: "Objective",
        d: "The stack is on the door. You can hear the hostages inside.",
        c: [
          ["Breach with flashbangs and clear room by room", "assault", { noise: 2, hostage: 1 }, "The door is gone and the rooms fall one by one."],
          ["Enter from two points at the same instant", "rescue", { noise: 1, team: 1 }, "They cannot cover both doors."],
          ["Cut the power and use night vision", "stealth", { intel: 1, team: 1 }, "The building goes dark and you own the shadows."],
        ],
      },
      extract: {
        t: "Extraction",
        d: "The hostages are free and the building is coming alive. You need to get everyone out.",
        c: [
          ["Move the hostages out under cover and hold the stairwell", "rescue", { team: 1, hostage: -1 }, "Every hostage reaches the street alive."],
          ["Call vehicles to the side door and pull out fast", "assault", { noise: 1 }, "The convoy is gone before the cordon closes."],
          ["Stay behind to cover the rear team", "rescue", { team: 2, hostage: -1 }, "You are the last one out."],
        ],
      },
    },
    rescue: {
      insertion: {
        t: "Mountain Approach",
        d: "The call is for a rescue high on a ridge. The weather is closing and the route is steep.",
        c: [
          ["Climb through the night with light kit and rope", "recon", { team: 0, intel: 1 }, "You reach the ridge before the storm."],
          ["Fly in low and rappel to the site", "assault", { noise: 1, team: 1 }, "The helicopter drops your team onto the rock."],
          ["Take the long route around the glacier", "rescue", { intel: 1, team: 1 }, "The longer path is safer and you make good time."],
        ],
      },
      action: {
        t: "Rescue Site",
        d: "You find the wounded on the ridge. One is critical and the weather is turning.",
        c: [
          ["Stabilise the worst case first and rig a litter", "rescue", { team: 1, intel: 1 }, "You get them warm and ready to move."],
          ["Splint the legs and carry them down together", "rescue", { team: 1 }, "The team carries the litters down in shifts."],
          ["Rope everyone to the rock and wait for a break in the storm", "recon", { team: 1, intel: 1 }, "You hold on until the cloud lifts."],
        ],
      },
      extract: {
        t: "Extraction",
        d: "The wounded are packaged. You have to get them off the mountain before the storm hits.",
        c: [
          ["Lower the litters down the fixed ropes", "rescue", { team: 1 }, "Every litter reaches the foot of the ridge."],
          ["Call the helicopter in for a hoist at the ridge line", "assault", { noise: 1, team: 0 }, "The hoist is rough, but all are aboard."],
          ["Carry them down the long way on foot", "recon", { team: 1, intel: 1 }, "You walk them out under your own power."],
        ],
      },
    },
    recon: {
      insertion: {
        t: "Infiltration",
        d: "Your team has to get close to the target without being seen.",
        c: [
          ["Move at night and lie up by day", "stealth", { intel: 1, noise: 0 }, "You cross the ground without being seen."],
          ["Go in dressed as locals", "irregular", { intel: 1, noise: 0 }, "Your cover holds at the checkpoints."],
          ["Cross fast in vehicles and hope nobody looks twice", "assault", { noise: 1 }, "You are past the outer posts before they react."],
        ],
      },
      action: {
        t: "Objective",
        d: "The target is in sight. Gather what you came for.",
        c: [
          ["Dig in and observe in silence", "recon", { intel: 2 }, "You watch the whole pattern and call nothing in."],
          ["Plant a listening device and pull back", "stealth", { intel: 1, noise: 0 }, "The device is in place and unseen."],
          ["Hit the target directly", "assault", { noise: 2, team: 1 }, "You take the target by force."],
        ],
      },
      extract: {
        t: "Extraction",
        d: "You have what you came for. Someone may have seen you.",
        c: [
          ["Break contact quietly and walk out the long way", "stealth", { team: 1, noise: 0 }, "You melt into the terrain."],
          ["Call for a helicopter and run for the pickup point", "assault", { noise: 1 }, "The pickup is hot but you make it."],
          ["Blow the charges as a diversion and break contact", "irregular", { noise: 2, team: 1 }, "The explosion covers your withdrawal."],
        ],
      },
    },
    unconventional: {
      insertion: {
        t: "Insertion",
        d: "You are working with local fighters far behind the lines. Trust has to be earned.",
        c: [
          ["Enter quietly and link up with the local leader", "irregular", { intel: 1, noise: 0 }, "The local leader agrees to meet you."],
          ["Come in by vehicle with supplies and medicine", "recon", { intel: 1, team: 1 }, "The supplies buy you a lot of goodwill."],
          ["Raid the garrison first to prove your strength", "assault", { noise: 2, team: 1 }, "The garrison is hit and the locals are impressed."],
        ],
      },
      action: {
        t: "Objective",
        d: "The mission depends on the local fighters holding their part of the line.",
        c: [
          ["Train the locals and let them lead the attack", "irregular", { intel: 1, team: 1 }, "They fight well and take the position themselves."],
          ["Go in first with your team", "assault", { noise: 1, team: 1 }, "Your team leads and the locals follow."],
          ["Cut the road and isolate the outpost", "stealth", { intel: 1, noise: 0 }, "The outpost is alone and cut off."],
        ],
      },
      extract: {
        t: "Extraction",
        d: "The objective is taken. You need to hand the ground over and leave.",
        c: [
          ["Leave the locals in charge and slip away", "irregular", { team: 1 }, "You say goodbye and move out before dawn."],
          ["Stay another day to secure the area", "recon", { team: 1, intel: 1 }, "You hold the ground and leave when it is stable."],
          ["Call a helicopter for a fast pickup", "assault", { noise: 1 }, "The rotors come in low and take you home."],
        ],
      },
    },
    direct: {
      insertion: {
        t: "Insertion",
        d: "The target is a hardened position. You need to get the team into place.",
        c: [
          ["Approach under cover and set up overwatch", "recon", { intel: 1 }, "Your overwatch covers the whole target."],
          ["Go in on foot under cover of darkness", "stealth", { noise: 0, intel: 1 }, "You are in position before first light."],
          ["Come in fast by vehicle and dismount at the gate", "assault", { noise: 1, team: 0 }, "You dismount and hit the outer wall."],
        ],
      },
      action: {
        t: "Objective",
        d: "The team is in position. Take the target.",
        c: [
          ["Clear the target methodically", "assault", { team: 1 }, "You clear every room in order."],
          ["Cut the power and hit the command post", "stealth", { intel: 1, team: 1 }, "The command post is yours before they can call for help."],
          ["Hit from two sides at once", "assault", { noise: 1, team: 1 }, "They cannot cover both attacks."],
        ],
      },
      extract: {
        t: "Extraction",
        d: "The target is taken. Get the team out before the response arrives.",
        c: [
          ["Withdraw by the planned route and cover the rear", "stealth", { team: 1 }, "You leave the area before the reaction force arrives."],
          ["Call vehicles in and pull out fast", "assault", { noise: 1 }, "The vehicles are gone before the cordon closes."],
          ["Hold the perimeter until the reaction force is repelled", "assault", { team: 2, noise: 1 }, "You hold and then break contact."],
        ],
      },
    },
  };
  const CORE_OPS = {
    greenberets: [
      { id: "gb-cedar", t: "Operation Cedar Grove", country: "Iraq", place: "Anbar Province", objective: "Train and lead a local militia to clear a supply road", danger: 0.7, type: "unconventional" },
      { id: "gb-viking", t: "Operation Viking Hammer", country: "Iraq", place: "Northern Iraq", objective: "Take a mountain outpost held by a hostile cell", danger: 0.8, type: "unconventional" },
    ],
    rangers: [
      { id: "ranger-rhino", t: "Operation Rhino", country: "Afghanistan", place: "Kandahar", objective: "Seize an airfield and hold it for the main force", danger: 0.8, type: "direct" },
      { id: "ranger-objective", t: "Objective Rock", country: "Syria", place: "Euphrates valley", objective: "Destroy a weapons depot and capture the courier", danger: 0.7, type: "direct" },
    ],
    delta: [
      { id: "delta-gothic", t: "Battle of Mogadishu", country: "Somalia", place: "Mogadishu", objective: "Raid a militia meeting and bring two prisoners out", danger: 0.9, type: "hostage" },
      { id: "delta-isis", t: "Operation Inherent Resolve", country: "Syria", place: "Raqqa countryside", objective: "Rescue a held aid worker before the deadline", danger: 0.85, type: "hostage" },
    ],
    seals: [
      { id: "seal-neptune", t: "Operation Neptune Spear", country: "Pakistan", place: "Abbottabad", objective: "Capture or kill the courier in a walled compound", danger: 0.85, type: "maritime" },
      { id: "seal-maersk", t: "Operation Sea Raid", country: "Somalia", place: "Gulf of Aden", objective: "Board a hijacked tanker and rescue the crew", danger: 0.75, type: "maritime" },
    ],
    raiders: [
      { id: "raider-pacific", t: "Operation Pacific Shield", country: "Philippines", place: "Sulu Sea", objective: "Board a smuggler boat and seize the weapons aboard", danger: 0.7, type: "maritime" },
      { id: "raider-strait", t: "Operation Strait Watch", country: "Yemen", place: "Bab el-Mandeb", objective: "Clear a hijacked cargo ship at anchor", danger: 0.8, type: "maritime" },
    ],
    pararescue: [
      { id: "pj-mountain", t: "Operation Mountain Angel", country: "Afghanistan", place: "Hindu Kush", objective: "Reach a wounded team on a snow ridge and evacuate them", danger: 0.8, type: "rescue" },
      { id: "pj-night", t: "Operation Nightingale", country: "Iraq", place: "Zagros foothills", objective: "Recover a downed pilot before hostile forces reach the crash site", danger: 0.85, type: "rescue" },
    ],
    rescue: [
      { id: "rs-storm", t: "Operation Storm Watch", country: "USA", place: "Gulf of Alaska", objective: "Rescue the crew of a sinking fishing boat in a gale", danger: 0.75, type: "rescue" },
      { id: "rs-typhoon", t: "Operation Typhoon Rescue", country: "Guam", place: "Philippine Sea", objective: "Reach survivors on a reef before the typhoon lands", danger: 0.8, type: "rescue" },
    ],
  };
  // ------------------------------------------------------------------ entry games (one per elite unit)
  // Each game uses a simple, visible control and different mechanics. High stats make the test easier.
  const ENTRY_GAMES = {
    // ---- US special forces
    greenberets: {
      name: "Hearts & Minds", stat: "Smarts",
      instruction: "Tap the 6 friendly villagers (🤝). Do not tap the armed ones (🔫). Three mistakes fail.",
      ok: "You won the village over. The local leaders agree to work with your team.",
      fail: "The village turned away from you. Without their trust the mission cannot start.",
      run(api) {
        const grid = mkEl("div", "fg-grid fg-grid-4", "", api.area);
        const types = shuffleArr([...Array(6).fill(1), ...Array(6).fill(0)]);
        let found = 0, mistakes = 0;
        const hud = () => api.hud(`Friendly villagers found: ${found}/6 · Mistakes: ${mistakes}/3`);
        hud();
        types.forEach((friendly) => {
          const b = mkBtn(friendly ? "🤝" : "🔫", grid, null, "fg-tile");
          b.onclick = () => {
            if (b.disabled) return;
            if (friendly) {
              b.disabled = true; b.classList.add("fg-hit"); found++; hud();
              if (found >= 6) api.finish(true);
            } else {
              mistakes++; b.classList.add("fg-bad"); hud();
              if (mistakes >= 3) api.finish(false, "You misread the villagers too many times.");
            }
          };
        });
        api.after(10000 + api.skill * 5000, () => api.finish(false, "Too slow. The meeting ended before you won their trust."));
      },
    },
    rangers: {
      name: "First to the Fight", stat: "Health",
      instruction: "A big GO! button will appear. Click it as fast as you can. Three rounds; react fast in 2.",
      ok: "You reacted first every time. The regiment wants you at the front.",
      fail: "You were a step behind. The Ranger instructors cut you.",
      run(api) {
        let round = 0, hits = 0;
        const btn = mkBtn("GET READY...", api.area, null, "fg-big");
        btn.disabled = true;
        const next = () => {
          if (round >= 3) return api.finish(hits >= 2);
          let armed = false, resolved = false, t0 = 0;
          btn.textContent = "WAIT..."; btn.disabled = true;
          api.hud(`Round ${round + 1} of 3 · React on GO · Hits ${hits}/2`);
          api.after(900 + Math.random() * 1800, () => {
            if (resolved) return;
            armed = true; btn.disabled = false; btn.textContent = "GO!"; t0 = Date.now();
            api.after(1200, () => {
              if (resolved) return;
              resolved = true; btn.disabled = true; btn.textContent = "TOO SLOW"; round++;
              api.after(450, next);
            });
          });
          btn.onclick = () => {
            if (resolved) return;
            if (!armed) { resolved = true; btn.disabled = true; btn.textContent = "FALSE START"; round++; api.after(450, next); return; }
            resolved = true; btn.disabled = true;
            const ms = Date.now() - t0, limit = 380 + api.skill * 220;
            if (ms <= limit) hits++;
            btn.textContent = ms <= limit ? `${ms} ms ✓` : `${ms} ms — too slow`;
            round++;
            api.after(500, next);
          };
        };
        next();
      },
    },
    delta: {
      name: "Hostage House", stat: "Smarts",
      instruction: "Targets appear one by one. Click the gunman (🔫), never the hostage (🙋). 5 hits needed.",
      ok: "You cleared the house without firing on a hostage. Delta wants you.",
      fail: "You fired on a hostage or missed too many gunmen. Selection is over.",
      run(api) {
        const grid = mkEl("div", "fg-grid fg-grid-3", "", api.area);
        const targets = shuffleArr([...Array(6).fill("gun"), ...Array(4).fill("hostage")]);
        let i = 0, hits = 0;
        const next = () => {
          if (i >= targets.length) return api.finish(hits >= 5);
          const kind = targets[i++];
          grid.innerHTML = "";
          const b = mkBtn(kind === "gun" ? "🔫" : "🙋", grid, null, "fg-tile fg-pop");
          let resolved = false;
          api.hud(`Target ${i} of ${targets.length} · Hits ${hits}/5`);
          api.after(1200 + api.skill * 600, () => {
            if (resolved) return; resolved = true; b.disabled = true; b.classList.add("fg-bad"); api.after(260, next);
          });
          b.onclick = () => {
            if (resolved) return; resolved = true; b.disabled = true;
            if (kind === "gun") { hits++; b.classList.add("fg-hit"); api.after(220, next); }
            else { b.classList.add("fg-bad"); api.finish(false, "You fired on a hostage. Selection is over."); }
          };
        };
        next();
      },
    },
    seals: {
      name: "Surf Passage", stat: "Health",
      instruction: "Alternate LEFT and RIGHT strokes to swim to the buoy before time runs out.",
      ok: "You reached the buoy. The cold water did not stop you.",
      fail: "The surf pushed you back. You did not reach the buoy in time.",
      run(api) {
        let progress = 0, expect = 0;
        mkEl("div", "fg-bar", '<div class="fg-fill fg-blue" id="fgSealProg" style="width:0%"></div>', api.area);
        const row = mkEl("div", "fg-row", "", api.area);
        const update = () => {
          const f = document.getElementById("fgSealProg");
          if (f) f.style.width = Math.min(100, progress) + "%";
          api.hud(`Swim to the buoy · ${Math.min(100, Math.round(progress))}%`);
        };
        const stroke = (side) => {
          if (side !== expect) { api.score("Wrong arm — alternate LEFT and RIGHT."); return; }
          progress += 9; expect = 1 - expect; api.score(""); update();
          if (progress >= 100) api.finish(true);
        };
        mkBtn("🫲 LEFT STROKE", row, () => stroke(0), "fg-btn");
        mkBtn("🫱 RIGHT STROKE", row, () => stroke(1), "fg-btn");
        update();
        api.after(9000 + api.skill * 5000, () => api.finish(false));
      },
    },
    raiders: {
      name: "Boat Gap", stat: "Health",
      instruction: "Choose a clear lane for the boat. Avoid the rocks. Eight waves; two hits end it.",
      ok: "You threaded the boat through every gap and hit the beach.",
      fail: "The boat hit the rocks too many times. The landing was called off.",
      run(api) {
        let wave = 0, collisions = 0;
        const next = () => {
          if (wave >= 8) return api.finish(collisions <= 1);
          wave++;
          api.area.innerHTML = "";
          const blocked = shuffleArr([0, 1, 2]).slice(0, Math.random() < 0.45 ? 2 : 1);
          const lanes = mkEl("div", "fg-lanes", "", api.area);
          let resolved = false;
          const endWave = (lane) => {
            if (resolved) return; resolved = true;
            if (lane < 0 || blocked.includes(lane)) collisions++;
            api.hud(`Wave ${wave} of 8 · Hits taken ${collisions}/2`);
            api.after(380, next);
          };
          [0, 1, 2].forEach((lane) => {
            const bad = blocked.includes(lane);
            const b = mkBtn(`<span>${bad ? "🪨" : "🌊"}</span><small>${bad ? "ROCKS" : "CLEAR"}</small>`, lanes, () => endWave(lane), "fg-lane");
            if (bad) b.classList.add("fg-lane-bad");
          });
          api.hud(`Wave ${wave} of 8 · Hits taken ${collisions}/2`);
          api.after(1500 + api.skill * 700, () => endWave(-1));
        };
        next();
      },
    },
    pararescue: {
      name: "Guardian Angel", stat: "Smarts",
      instruction: "Keep Airway, Breathing and Bleeding above zero for 12 seconds. Click a button to treat that vital.",
      ok: "You kept the wounded man alive. That is the job.",
      fail: "The casualty flatlined. You lost the patient.",
      run(api) {
        const names = [["Airway", "🫁"], ["Breathing", "💨"], ["Bleeding", "🩸"]];
        let vals = [100, 100, 100], t = 0, over = false;
        const paint = () => {
          names.forEach((_, i) => {
            const v = document.getElementById("fgV" + i), b = document.getElementById("fgB" + i);
            if (v) v.textContent = Math.round(vals[i]);
            if (b) b.style.width = vals[i] + "%";
          });
          api.hud(`Keep all three vitals above 0 · ${Math.max(0, 12 - t).toFixed(0)}s left`);
        };
        names.forEach(([n, ic], i) => {
          mkEl("div", "fg-meter", `<span>${ic} ${n} <b id="fgV${i}">100</b>%</span><div class="fg-bar"><div class="fg-fill fg-red" id="fgB${i}" style="width:100%"></div></div>`, api.area);
          mkBtn("Treat " + n, api.area, () => { if (!over) { vals[i] = Math.min(100, vals[i] + 28); paint(); } }, "fg-btn fg-small");
        });
        api.every(200, () => {
          if (over) return;
          t += 0.2;
          const drain = (6.5 + (1 - api.skill) * 8.5) * 0.2;
          vals = vals.map((v) => Math.max(0, v - drain));
          paint();
          if (vals.some((v) => v <= 0)) { over = true; return api.finish(false); }
          if (t >= 12) { over = true; return api.finish(true); }
        });
        paint();
      },
    },
    rescue: {
      name: "Man Overboard", stat: "Health",
      instruction: "Click the swimmer in the water 4 times to throw the rescue line before time runs out.",
      ok: "You reached the swimmer in time. That is why you wear the badge.",
      fail: "The swimmer went under before you reached them.",
      run(api) {
        let hits = 0, over = false;
        const sea = mkEl("div", "fg-sea", "", api.area);
        const swimmer = mkBtn("🏊", sea, null, "fg-swimmer");
        const move = () => {
          if (over) return;
          swimmer.style.left = (8 + Math.random() * 76) + "%";
          swimmer.style.top = (12 + Math.random() * 64) + "%";
        };
        const update = () => api.hud(`Rescue the swimmer · ${hits}/4 rescues`);
        update(); move();
        swimmer.onclick = (e) => {
          e.stopPropagation(); if (over) return;
          hits++; api.score("Line away!"); update();
          if (hits >= 4) { over = true; return api.finish(true); }
          move();
        };
        api.every(900 - api.skill * 320, move);
        api.after(10000 + api.skill * 4000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },

    // ---- international units
    sas: {
      name: "Fan Dance", stat: "Health",
      instruction: "Click MARCH when the marker is in the green zone. Five attempts; hit 4.",
      ok: "You kept the pace on the Brecon Beacons. Who Dares Wins.",
      fail: "You missed the cut-off on the mountain. RTU.",
      run(api) {
        const w = 22 + api.skill * 14;
        mkEl("div", "fg-bar", `<div class="fg-zone" style="left:${50 - w / 2}%;width:${w}%"></div><div class="fg-mark" id="fgSasMark" style="left:0%"></div>`, api.area);
        const btn = mkBtn("MARCH!", api.area, null, "fg-big");
        let pos = 0, dir = 1, attempts = 0, hits = 0, over = false;
        const paint = () => { const m = document.getElementById("fgSasMark"); if (m) m.style.left = pos + "%"; };
        api.every(40, () => {
          if (over) return;
          pos += dir * (1.6 + api.skill * 0.8);
          if (pos >= 100) { pos = 100; dir = -1; }
          if (pos <= 0) { pos = 0; dir = 1; }
          paint();
        });
        btn.onclick = () => {
          if (over) return;
          attempts++;
          if (Math.abs(pos - 50) <= w / 2) hits++;
          api.hud(`Attempt ${attempts}/5 · Good pace ${hits}/4`);
          if (attempts >= 5) { over = true; return api.finish(hits >= 4); }
        };
        api.hud("Click MARCH when the marker is in the green zone · 0/5");
        api.after(16000 + api.skill * 6000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
    sbs: {
      name: "Rebreather", stat: "Health",
      instruction: "Hold the button to go deeper and release to rise. Keep the marker in green for 6.5 seconds.",
      ok: "You held your depth in the dark water. The SBS takes you.",
      fail: "You lost your depth and had to surface early.",
      run(api) {
        const w = 26 + api.skill * 16;
        mkEl("div", "fg-bar", `<div class="fg-zone" style="left:${50 - w / 2}%;width:${w}%"></div><div class="fg-mark" id="fgSbsMark" style="left:50%"></div>`, api.area);
        const btn = mkBtn("HOLD TO DIVE · RELEASE TO RISE", api.area, null, "fg-big");
        let pos = 50, held = false, t = 0, inZone = 0, over = false;
        const setHeld = (v) => { held = v; btn.classList.toggle("fg-on", !!v); };
        api.on(btn, "pointerdown", (e) => { e.preventDefault(); setHeld(true); });
        api.on(window, "pointerup", () => setHeld(false));
        api.on(window, "pointercancel", () => setHeld(false));
        api.on(window, "keydown", (e) => { if (e.code === "Space") { e.preventDefault(); setHeld(true); } });
        api.on(window, "keyup", (e) => { if (e.code === "Space") setHeld(false); });
        btn.onclick = (e) => e.preventDefault();
        api.every(100, () => {
          if (over) return;
          pos = Math.max(0, Math.min(100, pos + (held ? 16 : -16) * 0.1));
          const m = document.getElementById("fgSbsMark"); if (m) m.style.left = pos + "%";
          t += 0.1;
          if (Math.abs(pos - 50) <= w / 2) inZone += 0.1;
          api.hud(`Keep the depth marker in green · ${inZone.toFixed(1)}s / 6.5s`);
          if (inZone >= 6.5) { over = true; return api.finish(true); }
          if (t >= 12) { over = true; return api.finish(inZone >= 6.5); }
        });
        api.hud("Hold to dive, release to rise · 0.0s / 6.5s");
      },
    },
    maroon: {
      name: "Trainasium", stat: "Health",
      instruction: "Use LEFT and RIGHT to keep the pointer on the narrow beam for 6 of 10 seconds.",
      ok: "You crossed the high planks without freezing. Maroon beret earned.",
      fail: "You lost your balance on the beam. P Company drops you.",
      run(api) {
        mkEl("div", "fg-bar", `<div class="fg-zone" style="left:25%;width:50%"></div><div class="fg-mark" id="fgBalMark" style="left:50%"></div>`, api.area);
        const row = mkEl("div", "fg-row", "", api.area);
        let pos = 50, drift = 0, t = 0, inZone = 0, over = false;
        const paint = () => { const m = document.getElementById("fgBalMark"); if (m) m.style.left = pos + "%"; };
        mkBtn("◀ LEFT", row, () => { pos = Math.max(0, pos - 9); paint(); });
        mkBtn("▶ RIGHT", row, () => { pos = Math.min(100, pos + 9); paint(); });
        api.every(150, () => {
          if (over) return;
          if (Math.random() < 0.35) drift = (Math.random() * 2 - 1) * (2 + (1 - api.skill) * 3);
          pos = Math.max(0, Math.min(100, pos + drift));
          paint(); t += 0.15;
          if (pos >= 25 && pos <= 75) inZone += 0.15;
          api.hud(`Stay on the beam · ${inZone.toFixed(1)}s / 6s`);
          if (t >= 10) { over = true; return api.finish(inZone >= 6); }
        });
        api.hud("Use LEFT and RIGHT to stay in the green beam · 0.0s / 6s");
      },
    },
    "13rpima": {
      name: "Drop Zone", stat: "Health",
      instruction: "Steer your parachute with LEFT and RIGHT. Land inside the green zone.",
      ok: "You landed on the mark. The paras think you have the feel for it.",
      fail: "You drifted off the drop zone and landed in the trees.",
      run(api) {
        const w = 22 + api.skill * 16;
        mkEl("div", "fg-bar", `<div class="fg-zone" style="left:${50 - w / 2}%;width:${w}%"></div><div class="fg-mark" id="fgChute" style="left:50%"></div>`, api.area);
        const row = mkEl("div", "fg-row", "", api.area);
        let x = 50, alt = 100, wind = 0, over = false;
        const paint = () => { const m = document.getElementById("fgChute"); if (m) m.style.left = x + "%"; };
        mkBtn("◀ STEER LEFT", row, () => { x = Math.max(0, x - 7); paint(); });
        mkBtn("▶ STEER RIGHT", row, () => { x = Math.min(100, x + 7); paint(); });
        api.every(150, () => {
          if (over) return;
          if (Math.random() < 0.25) wind = (Math.random() * 2 - 1) * (0.8 + (1 - api.skill) * 1.2);
          x = Math.max(0, Math.min(100, x + wind));
          alt -= 1.5; paint();
          api.hud(`Altitude ${Math.max(0, Math.round(alt))}% · Land in the green zone`);
          if (alt <= 0) { over = true; return api.finish(Math.abs(x - 50) <= w / 2); }
        });
        api.hud("Steer the parachute into the green landing zone · Altitude 100%");
      },
    },
    commandosmarine: {
      name: "Beach Landing", stat: "Health",
      instruction: "Click LAND when the wave marker is low (in green). Four boats; land 3 safely.",
      ok: "You hit the beach between the sets. The commandos take you.",
      fail: "The swell caught your boat and threw you back.",
      run(api) {
        const green = 28 + api.skill * 14;
        mkEl("div", "fg-bar", `<div class="fg-zone" style="left:0%;width:${green}%"></div><div class="fg-mark" id="fgWaveMark" style="left:0%"></div>`, api.area);
        const btn = mkBtn("LAND WHEN THE WAVE IS LOW", api.area, null, "fg-big");
        let phase = 0, attempts = 0, hits = 0, over = false;
        api.every(50, () => {
          if (over) return;
          phase += 0.10;
          const v = (Math.sin(phase) * 0.5 + 0.5) * 100;
          const m = document.getElementById("fgWaveMark"); if (m) m.style.left = v + "%";
        });
        btn.onclick = () => {
          if (over) return;
          const v = (Math.sin(phase) * 0.5 + 0.5) * 100;
          attempts++; if (v <= green) hits++;
          api.hud(`Boat ${attempts + 1} of 4 · Safe landings ${hits}/3`);
          if (attempts >= 4) { over = true; return api.finish(hits >= 3); }
        };
        api.hud("Click LAND when the wave is low (green) · 4 boats, need 3");
        api.after(18000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
    spetsnaz: {
      name: "Dark Cell", stat: "Smarts",
      instruction: "No clock. Press START, then press STOP when you think 5 seconds have passed. 2 of 3 good.",
      ok: "You kept your head in the dark cell. The GRU officer stamps your file.",
      fail: "You lost track of time. The officer writes down: unreliable.",
      run(api) {
        let trial = 0, hits = 0, running = false, t0 = 0;
        const draw = () => {
          api.area.innerHTML = "";
          if (!running) {
            mkEl("p", "fg-status", "No clock. No light. You will wait five seconds in the dark.", api.area);
            mkBtn("START TRIAL " + (trial + 1), api.area, () => { running = true; t0 = Date.now(); draw(); }, "fg-big");
          } else {
            mkEl("p", "fg-status", "⏳ Five seconds... press STOP when you think time is up.", api.area);
            mkBtn("STOP", api.area, () => {
              const diff = Math.abs(Date.now() - t0 - 5000), limit = 900 + api.skill * 600;
              if (diff <= limit) hits++;
              running = false; trial++;
              api.score(`Off by ${(diff / 1000).toFixed(1)}s`);
              if (trial >= 3) return api.finish(hits >= 2);
              api.after(650, draw);
            }, "fg-big");
          }
          api.hud(`Trial ${Math.min(trial + 1, 3)} of 3 · Good estimates ${hits}/2`);
        };
        draw();
      },
    },
    alpha: {
      name: "Stack Up", stat: "Smarts",
      instruction: "Watch the doors light up, then click them in the same order. Win 2 of 3 rounds.",
      ok: "You cleared every room in order. Alpha has a place for you.",
      fail: "You lost the order in the stack. The door stays closed.",
      run(api) {
        const doors = mkEl("div", "fg-row", "", api.area);
        const btns = [1, 2, 3, 4].map((n) => mkBtn("🚪 " + n, doors, null, "fg-door"));
        const lengths = [4, 4, 5];
        let round = 0, hits = 0, seq = [], input = [], locked = true;
        const play = () => {
          if (round >= 3) return api.finish(hits >= 2);
          input = []; locked = true; seq = Array.from({ length: lengths[round] }, () => Math.floor(Math.random() * 4));
          api.hud(`Round ${round + 1} of 3 · Watch the doors · Passes ${hits}/2`);
          let step = 0;
          const flash = () => {
            if (step >= seq.length) { locked = false; api.hud(`Round ${round + 1} of 3 · Repeat the sequence`); return; }
            const idx = seq[step++];
            btns[idx].classList.add("fg-on");
            api.after(380 + api.skill * 220, () => { btns[idx].classList.remove("fg-on"); api.after(140, flash); });
          };
          api.after(500, flash);
        };
        btns.forEach((b, idx) => {
          b.onclick = () => {
            if (locked) return;
            input.push(idx);
            b.classList.add("fg-on"); api.after(120, () => b.classList.remove("fg-on"));
            const cur = input.length - 1;
            if (seq[cur] !== idx) {
              locked = true; api.score("Wrong door"); round++;
              api.after(650, play); return;
            }
            if (input.length === seq.length) {
              locked = true; hits++; round++; api.score("Stack clear!");
              api.after(600, play);
            }
          };
        });
        play();
      },
    },
    sayeret: {
      name: "Odd One Out", stat: "Smarts",
      instruction: "Find the one symbol that is different in each grid. Three grids; get 2 right.",
      ok: "You spotted the pattern every time. The psychometric test is passed.",
      fail: "You missed the difference. The testers write down: not sharp enough.",
      run(api) {
        const pairs = shuffleArr([["O", "0"], ["I", "1"], ["S", "5"], ["B", "8"], ["G", "6"], ["Z", "2"]]).slice(0, 3);
        let r = 0, hits = 0, over = false;
        const next = () => {
          if (r >= 3) return api.finish(hits >= 2);
          api.area.innerHTML = "";
          const [a, b] = pairs[r], odd = Math.floor(Math.random() * 9);
          const grid = mkEl("div", "fg-grid fg-grid-3", "", api.area);
          api.hud(`Grid ${r + 1} of 3 · Correct ${hits}/2`);
          let locked = false;
          for (let i = 0; i < 9; i++) {
            const cell = mkBtn(i === odd ? b : a, grid, null, "fg-symbol");
            cell.onclick = () => {
              if (locked || over) return; locked = true;
              if (i === odd) hits++;
              api.score(i === odd ? "Found it!" : "That was not the odd one.");
              r++; api.after(450, next);
            };
          }
        };
        next();
        api.after(18000 + api.skill * 5000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
    unit269: {
      name: "Cover Identity", stat: "Smarts",
      instruction: "Study the cover dossier, then answer 3 questions about it. Get 2 right.",
      ok: "You lived the cover without a slip. Unit 269 wants you.",
      fail: "You forgot your own cover story. The test ends there.",
      run(api) {
        const name = pickR(FIRST) + " " + pickR(LAST);
        const cities = ["Prague", "Trieste", "Bratislava", "Tallinn", "Valletta", "Lisbon"];
        const jobs = ["salesman", "photographer", "dock worker", "language teacher", "insurance clerk"];
        const city = pickR(cities), jobT = pickR(jobs);
        api.area.innerHTML = `<p class="fg-status">Memorise your cover identity.</p><div class="fg-dossier"><b>Name:</b> ${esc(name)}<br><b>City:</b> ${esc(city)}<br><b>Job:</b> ${esc(jobT)}</div>`;
        api.hud("Study the dossier...");
        api.after(4500 + api.skill * 2500, () => {
          api.area.innerHTML = "";
          const otherName = () => { let n; do { n = pickR(FIRST) + " " + pickR(LAST); } while (n === name); return n; };
          const qs = [
            { title: "Cover name", correct: name, opts: shuffleArr([name, otherName(), otherName()]) },
            { title: "Cover city", correct: city, opts: shuffleArr([city, ...shuffleArr(cities.filter((c) => c !== city)).slice(0, 2)]) },
            { title: "Cover job", correct: jobT, opts: shuffleArr([jobT, ...shuffleArr(jobs.filter((j) => j !== jobT)).slice(0, 2)]) },
          ];
          let answered = 0, correct = 0;
          const wrap = mkEl("div", "fg-choices", "", api.area);
          qs.forEach((q) => {
            const box = mkEl("div", "fg-choice", `<div class="fg-q">${q.title}</div>`, wrap);
            let locked = false;
            q.opts.forEach((opt) => {
              mkBtn(esc(opt), box, () => {
                if (locked) return; locked = true;
                if (opt === q.correct) correct++;
                answered++;
                api.hud(`Questions answered ${answered}/3 · Correct ${correct}`);
                if (answered >= 3) api.finish(correct >= 2);
              }, "fg-small");
            });
          });
          api.hud("Answer all 3 questions about your cover");
        });
      },
    },
    legion: {
      name: "March in Step", stat: "Health",
      instruction: "Click MARCH on each drum beat. Eight beats; hit 6 to keep step.",
      ok: "You marched in step with the Legion. The kepi blanc is yours.",
      fail: "You fell out of step and lost the cadence.",
      run(api) {
        const dot = mkEl("div", "fg-beat", "🥁", api.area);
        const btn = mkBtn("MARCH", api.area, null, "fg-big");
        const gap = 720, beats = [], hitBeats = new Set();
        let beat = 0, hits = 0, nextBeatAt = 0, started = false, over = false;
        api.hud("Listen for the beat...");
        api.after(900, () => { started = true; nextBeatAt = Date.now() + 1200; });
        api.every(40, () => {
          if (over || !started) return;
          const now = Date.now();
          if (now >= nextBeatAt) {
            beats.push(now); beat++;
            dot.classList.add("fg-on"); api.after(140, () => dot.classList.remove("fg-on"));
            api.hud(`Beat ${beat} of 8 · On beat ${hits}/6`);
            nextBeatAt += gap;
            if (beat >= 8) {
              api.after(450, () => { if (!over) { over = true; api.finish(hits >= 6); } });
            }
          }
        });
        btn.onclick = () => {
          if (over || !started) return;
          const now = Date.now(), tol = 170 + api.skill * 90;
          let best = -1, bestDiff = 1e9;
          beats.forEach((t, i) => {
            const d = Math.abs(now - t);
            if (d <= tol && !hitBeats.has(i) && d < bestDiff) { best = i; bestDiff = d; }
          });
          if (best >= 0) { hitBeats.add(best); hits++; api.score("On cadence!"); api.hud(`Beat ${beat} of 8 · On beat ${hits}/6`); }
          else api.score("Off beat");
        };
      },
    },
    gign: {
      name: "Negotiation", stat: "Smarts",
      instruction: "Pick the calm, de-escalating answer in 3 scenarios. Get 2 right.",
      ok: "You talked them down without a shot. The GIGN badge is yours.",
      fail: "You escalated the standoff. The negotiators end the test.",
      run(api) {
        const scen = [
          { q: "A man is barricaded with a hostage and shouts that nobody listens to him. What do you say?", opts: [["I'm listening. Tell me what you need.", true], ["Open the door now or we come in.", false], ["We do not negotiate with people like you.", false]] },
          { q: "He says he will shoot if he sees a gun. What is your next move?", opts: [["Keep my hands visible and lower my voice.", true], ["Send the assault team in now.", false], ["Threaten him with a long prison sentence.", false]] },
          { q: "He asks for a guarantee that he will not be hurt. What do you offer?", opts: [["A fair hearing and a safe way out for everyone.", true], ["Nothing. He has no choice.", false], ["A promise I cannot keep just to calm him.", false]] },
        ];
        let i = 0, hits = 0, over = false;
        const show = () => {
          if (over) return;
          if (i >= scen.length) return api.finish(hits >= 2);
          const s = scen[i];
          api.area.innerHTML = `<p class="fg-status">${esc(s.q)}</p>`;
          const box = mkEl("div", "fg-choices", "", api.area);
          api.hud(`Scenario ${i + 1} of 3 · Good calls ${hits}/2`);
          let locked = false;
          shuffleArr(s.opts).forEach(([text, good]) => {
            mkBtn(esc(text), box, () => {
              if (locked || over) return; locked = true;
              if (good) hits++;
              i++;
              api.after(500, show);
            }, "fg-small");
          });
        };
        show();
        api.after(30000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
    seal6: {
      name: "Compound Map", stat: "Smarts",
      instruction: "Click a safe path from 🚩 to 🎯, one square at a time. Avoid the guards (💀).",
      ok: "You found the clean route through the compound. Team Six calls.",
      fail: "You walked into a guard post or ran out of time.",
      run(api) {
        const N = 4;
        let r = 3, c = 0;
        const cells = [[3, 0]];
        shuffleArr(["U", "U", "U", "R", "R", "R"]).forEach((m) => {
          if (m === "U") r--; else c++;
          cells.push([r, c]);
        });
        const safe = new Set(cells.map(([rr, cc]) => rr * N + cc));
        const guarded = new Set();
        while (guarded.size < 4) {
          const k = Math.floor(Math.random() * 16);
          if (!safe.has(k)) guarded.add(k);
        }
        let pos = { r: 3, c: 0 }, over = false;
        const grid = mkEl("div", "fg-grid fg-grid-4 fg-map", "", api.area);
        for (let rr = 0; rr < 4; rr++) for (let cc = 0; cc < 4; cc++) {
          const k = rr * 4 + cc;
          const b = mkBtn("", grid, null, "fg-cell");
          if (rr === 0 && cc === 3) b.innerHTML = "🎯";
          else if (rr === 3 && cc === 0) b.innerHTML = "🚩";
          else if (guarded.has(k)) b.innerHTML = "💀";
          else b.innerHTML = "·";
          b.onclick = () => {
            if (over) return;
            if (guarded.has(k)) { over = true; return api.finish(false, "You walked into a guard post."); }
            if (Math.abs(rr - pos.r) + Math.abs(cc - pos.c) !== 1) return api.score("Move one square at a time.");
            pos = { r: rr, c: cc }; api.score("");
            if (rr === 0 && cc === 3) { over = true; return api.finish(true); }
          };
        }
        api.hud("Click a safe path from 🚩 to 🎯 · Avoid 💀");
        api.after(12000 + api.skill * 5000, () => { if (!over) { over = true; api.finish(false, "Too slow. The patrol came back."); } });
      },
    },
    forcerecon: {
      name: "Count the Patrol", stat: "Smarts",
      instruction: "Watch the road and count the patrols that pass. Pick the right number at the end.",
      ok: "You counted every patrol correctly. The recon report is exact.",
      fail: "Your count was off. The report is useless.",
      run(api) {
        const total = 4 + Math.floor(Math.random() * 6);
        const road = mkEl("div", "fg-road", "", api.area);
        const info = mkEl("p", "fg-status", "Watch the road. Count every patrol that passes.", api.area);
        api.hud("Watch the road...");
        for (let i = 0; i < total; i++) {
          api.after(250 + i * 720, () => {
            const p = mkEl("span", "fg-patrol", "🚙", road);
            p.style.top = (8 + Math.random() * 64) + "%"; p.style.left = "-14%";
            api.after(40, () => { p.style.left = "114%"; });
            api.after(1500, () => { if (p.parentNode) p.remove(); });
          });
        }
        api.after(250 + total * 720 + 1500, () => {
          if (!api.area) return;
          info.textContent = "How many patrols did you count?";
          const options = new Set([total]);
          while (options.size < 4) {
            const v = total + (Math.floor(Math.random() * 5) - 2);
            if (v > 0 && v !== total) options.add(v);
          }
          const box = mkEl("div", "fg-choices", "", api.area);
          shuffleArr([...options]).forEach((n) => {
            mkBtn(String(n), box, () => api.finish(n === total), "fg-btn");
          });
          api.hud("Pick the number of patrols you counted");
        });
      },
    },
    shayetet: {
      name: "Silent Dive", stat: "Health",
      instruction: "Click MOVE only while the sonar is silent (green). Wait during the red sweep. 3 strikes fail.",
      ok: "You reached the hull without a sound. Shayetet 13 takes you.",
      fail: "The sonar caught you. The dive is over.",
      run(api) {
        let progress = 0, strikes = 0, sweep = false, over = false, lastMove = 0;
        const status = mkEl("p", "fg-status fg-good", "🟢 SILENT — MOVE", api.area);
        mkEl("div", "fg-bar", '<div class="fg-fill fg-blue" id="fgDiveProg" style="width:0%"></div>', api.area);
        const btn = mkBtn("MOVE", api.area, null, "fg-big");
        const hud = () => api.hud(`Reach the hull · ${progress}% · Strikes ${strikes}/3`);
        const paint = () => { const f = document.getElementById("fgDiveProg"); if (f) f.style.width = progress + "%"; };
        const cycle = () => {
          if (over) return;
          sweep = true; status.textContent = "🔴 SONAR SWEEP — WAIT"; status.className = "fg-status fg-bad";
          api.after(450 + api.skill * 150, () => {
            if (over) return;
            sweep = false; status.textContent = "🟢 SILENT — MOVE"; status.className = "fg-status fg-good";
            api.after(1050 + api.skill * 350, () => { if (!over) cycle(); });
          });
        };
        btn.onclick = () => {
          if (over) return;
          const now = Date.now();
          if (sweep) {
            strikes++; api.score("Strike! The sonar saw you."); hud();
            if (strikes >= 3) { over = true; api.finish(false); }
            return;
          }
          if (now - lastMove < 360) return;
          lastMove = now; progress += 10; paint(); api.score("Quiet..."); hud();
          if (progress >= 100) { over = true; api.finish(true); }
        };
        hud(); paint();
        api.after(1000, cycle);
        api.after(16000 + api.skill * 5000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
    ksk: {
      name: "Alpine Ascent", stat: "Health",
      instruction: "Hold CLIMB to go up and release to recover stamina. Reach the top before time runs out.",
      ok: "You reached the ridge in bad weather. The KSK crest is yours.",
      fail: "You ran out of strength on the mountain.",
      run(api) {
        let alt = 0, stamina = 100, held = false, over = false;
        mkEl("p", "fg-status", "🏔️ Alpine ascent", api.area);
        mkEl("div", "fg-bar", '<div class="fg-fill fg-green" id="fgAlt" style="width:0%"></div>', api.area);
        mkEl("div", "fg-bar", '<div class="fg-fill fg-blue" id="fgStam" style="width:100%"></div>', api.area);
        const btn = mkBtn("HOLD TO CLIMB", api.area, null, "fg-big");
        const setHeld = (v) => { held = v; btn.classList.toggle("fg-on", !!v); };
        api.on(btn, "pointerdown", (e) => { e.preventDefault(); setHeld(true); });
        api.on(window, "pointerup", () => setHeld(false));
        api.on(window, "pointercancel", () => setHeld(false));
        api.on(window, "keydown", (e) => { if (e.code === "Space") { e.preventDefault(); setHeld(true); } });
        api.on(window, "keyup", (e) => { if (e.code === "Space") setHeld(false); });
        const paint = () => {
          const a = document.getElementById("fgAlt"), s = document.getElementById("fgStam");
          if (a) a.style.width = Math.min(100, alt) + "%";
          if (s) s.style.width = stamina + "%";
          api.hud(`Altitude ${Math.round(alt)}% · Stamina ${Math.round(stamina)}%`);
        };
        api.every(100, () => {
          if (over) return;
          if (held && stamina > 0) {
            alt += 1.8; stamina = Math.max(0, stamina - 2.2);
            if (stamina <= 0) { setHeld(false); api.score("You slipped — rest and climb again."); }
          } else {
            stamina = Math.min(100, stamina + 1.6);
          }
          paint();
          if (alt >= 100) { over = true; return api.finish(true); }
        });
        paint();
        api.after(20000 + api.skill * 5000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
    jtf2: {
      name: "Tactical Shooting", stat: "Smarts",
      instruction: "Targets pop up on the range. Click as many as you can. Hit 7 before time runs out.",
      ok: "Seven clean hits. JTF2 likes what it sees.",
      fail: "You could not put enough rounds on target.",
      run(api) {
        const grid = mkEl("div", "fg-grid fg-grid-4", "", api.area);
        const cells = [];
        for (let i = 0; i < 12; i++) { const b = mkBtn("", grid, null, "fg-cell fg-target-cell"); b.disabled = true; cells.push(b); }
        let hits = 0, over = false, spawnSeq = 0;
        const hud = () => api.hud(`Hits ${hits}/7`);
        const spawn = () => {
          if (over) return;
          const free = [];
          cells.forEach((b) => { if (!b.classList.contains("fg-on")) free.push(b); });
          if (!free.length) return;
          const b = free[Math.floor(Math.random() * free.length)];
          const my = String(++spawnSeq);
          b.dataset.spawn = my; b.disabled = false; b.classList.add("fg-on"); b.innerHTML = "🎯";
          api.after(700 + api.skill * 350, () => {
            if (over || b.dataset.spawn !== my) return;
            b.dataset.spawn = ""; b.disabled = true; b.classList.remove("fg-on"); b.innerHTML = "";
          });
          b.onclick = () => {
            if (over || b.dataset.spawn !== my || !b.classList.contains("fg-on")) return;
            b.dataset.spawn = ""; b.disabled = true; b.classList.remove("fg-on"); b.innerHTML = "";
            hits++; api.score("Hit!"); hud();
            if (hits >= 7) { over = true; api.finish(true); }
          };
        };
        api.every(620 - api.skill * 140, spawn);
        hud();
        api.after(9000 + api.skill * 4000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
    sasr: {
      name: "Grid Bearing", stat: "Smarts",
      instruction: "Start at 🚩. Follow the written moves and click the destination square. Get 2 of 3 right.",
      ok: "You read the ground like a map. The Australian SAS takes you.",
      fail: "You ended up in the wrong square.",
      run(api) {
        const dirs = { N: [-1, 0], S: [1, 0], E: [0, 1], W: [0, -1] };
        const names = { N: "North", S: "South", E: "East", W: "West" };
        const paths = [];
        for (const a of Object.keys(dirs)) for (const b of Object.keys(dirs)) {
          const dr = dirs[a][0] + dirs[b][0], dc = dirs[a][1] + dirs[b][1];
          const r = 2 + dr, c = 2 + dc;
          if (r >= 0 && r < 5 && c >= 0 && c < 5 && !(r === 2 && c === 2)) paths.push([a, b]);
        }
        let round = 0, hits = 0, over = false, locked = true, target = -1;
        const next = () => {
          if (round >= 3) return api.finish(hits >= 2);
          api.area.innerHTML = "";
          const pair = pickR(paths);
          let r = 2, c = 2;
          pair.forEach((d) => { r += dirs[d][0]; c += dirs[d][1]; });
          target = r * 5 + c;
          mkEl("p", "fg-status", `Move 1 square ${names[pair[0]]}, then 1 square ${names[pair[1]]}. Click the destination.`, api.area);
          const grid = mkEl("div", "fg-grid fg-grid-5", "", api.area);
          api.hud(`Round ${round + 1} of 3 · Correct ${hits}/2`);
          locked = false;
          for (let i = 0; i < 25; i++) {
            const cell = mkBtn(i === 12 ? "🚩" : "·", grid, null, "fg-cell");
            cell.onclick = () => {
              if (locked || over) return; locked = true;
              if (i === target) hits++;
              api.score(i === target ? "Correct bearing!" : "Wrong square.");
              round++; api.after(500, next);
            };
          }
        };
        next();
        api.after(25000 + api.skill * 8000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
    navalspetsnaz: {
      name: "Ice Hole", stat: "Health",
      instruction: "Watch the marked ice hole, then track it while it swaps. Click the marked hole. Get 2 of 3.",
      ok: "You found the hole under the ice. The cold sea is yours.",
      fail: "You surfaced under the ice. The instructors pull you out.",
      run(api) {
        let round = 0, hits = 0, over = false;
        const nextRound = () => {
          if (round >= 3) return api.finish(hits >= 2);
          api.area.innerHTML = "";
          const wrap = mkEl("div", "fg-holes", "", api.area);
          const slots = [0, 1, 2, 3].map(() => mkEl("div", "fg-hole-slot", "", wrap));
          const holes = slots.map((slot) => { const h = mkBtn("🕳️", slot, null, "fg-hole"); return h; });
          const exitEl = holes[Math.floor(Math.random() * 4)];
          exitEl.classList.add("fg-exit"); exitEl.innerHTML = "⭐";
          let locked = true;
          api.hud(`Round ${round + 1} of 3 · Watch the marked ice hole`);
          api.after(1500, () => {
            if (over) return;
            exitEl.classList.remove("fg-exit"); exitEl.innerHTML = "🕳️";
            let swaps = 6;
            const swapMs = 420 - api.skill * 100;
            const doSwap = () => {
              if (over) return;
              if (swaps <= 0) {
                locked = false; api.hud(`Round ${round + 1} of 3 · Click the marked ice hole`);
                holes.forEach((h) => {
                  h.onclick = () => {
                    if (locked || over) return; locked = true;
                    const good = h === exitEl;
                    if (good) hits++;
                    round++; api.score(good ? "Found the hole!" : "Wrong hole.");
                    api.after(650, nextRound);
                  };
                });
                return;
              }
              swaps--;
              let a = Math.floor(Math.random() * 4), b = Math.floor(Math.random() * 4);
              while (b === a) b = Math.floor(Math.random() * 4);
              const ca = slots[a].firstChild, cb = slots[b].firstChild;
              if (ca && cb) { slots[a].appendChild(cb); slots[b].appendChild(ca); }
              api.after(swapMs, doSwap);
            };
            api.after(350, doSwap);
          });
        };
        nextRound();
        api.after(45000, () => { if (!over) { over = true; api.finish(false); } });
      },
    },
  };
  const entryStat = (key) => (key === "perf" ? ((job() && job().perf) ?? 50) : ((st()[key]) ?? 50));
  const shuffleArr = (a) => {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [x[i], x[k]] = [x[k], x[i]]; }
    return x;
  };
  function mkEl(tag, cls, html, parent) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function mkBtn(label, parent, cb, cls) {
    const b = mkEl("button", "fg-btn" + (cls ? " " + cls : ""), label, parent);
    b.type = "button";
    if (cb) b.onclick = cb;
    return b;
  }

  // ------------------------------------------------------------------ squad
  const FIRST = ["Jack", "Owen", "Liam", "Noah", "Ethan", "Mateo", "Ravi", "Tariq", "Jonas", "Alexei", "Danny", "Marcus", "Felix", "Hugo", "Samir", "Karl", "Milos", "Yusuf", "Diego", "Ben"];
  const LAST = ["Carter", "Reed", "Hayes", "Novak", "Silva", "Kovac", "Rahman", "Petrov", "Moreau", "Walsh", "Diaz", "Bauer", "Lind", "Osei", "Keller", "Sato", "Varga", "Mercer", "Rook", "Shaw"];
  const ROLES = ["Team Leader", "Breacher", "Medic", "Sniper", "Comms", "Pilot"];
  const pickName = (used) => {
    let n = "", tries = 0;
    do {
      n = pickR(FIRST) + " " + pickR(LAST);
      tries++;
    } while (used.has(n) && tries < 40);
    used.add(n);
    return n;
  };
  function ensureSquad(force) {
    const unit = currentUnit();
    const j = job();
    if (!unit || !j) return null;
    if (!force && j.squad && j.squad.unit === unit.id && Array.isArray(j.squad.members) && j.squad.members.length) return j.squad;
    const used = new Set();
    const n = unit.type === "rescue" || unit.type === "hostage" ? 5 : 4;
    const roles = ROLES.slice(0, n);
    for (let i = roles.length - 1; i > 0; i--) {
      const k = Math.floor(Math.random() * (i + 1));
      [roles[i], roles[k]] = [roles[k], roles[i]];
    }
    const members = roles.map((role, i) => ({
      id: "sq-" + unit.id + "-" + Date.now().toString(36) + "-" + i,
      name: pickName(used),
      role,
      loyalty: rint(50, 86),
      status: "ok",
      missions: 0,
    }));
    j.squad = { unit: unit.id, members };
    return j.squad;
  }
  const activeSquad = () => {
    const sq = ensureSquad();
    return sq ? sq.members.filter((m) => m.status !== "dead") : [];
  };
  const squadBonus = () => {
    const a = activeSquad().filter((m) => m.status === "ok");
    if (!a.length) return -0.04;
    const avg = a.reduce((s, m) => s + m.loyalty, 0) / a.length;
    return avg >= 75 ? 0.05 : avg >= 60 ? 0.02 : avg >= 45 ? 0 : -0.03;
  };
  function woundSquadMember(m, dead, opName) {
    if (!m) return;
    m.status = dead ? "dead" : "wounded";
    if (dead) {
      const mc = MC();
      mc.memorial.push({ name: m.name, role: m.role, unit: currentUnit() ? currentUnit().name : "the unit", op: opName || "an operation", year: state.birthYear + state.age, age: state.age });
      try { const p = W() && W().pol(); if (p) p.lost = (p.lost || 0) + 1; } catch {}
    } else {
      m.status = "wounded";
    }
  }
  function casualtyRoll(ctx, outcome, medicPassed) {
    const sq = activeSquad();
    if (!sq.length) return [];
    const teamRisk = Math.max(0, ctx.team || 0) + Math.max(0, ctx.noise || 0) * 0.5 + (outcome === "failed" ? 2 : outcome === "costly" ? 1 : 0) - (medicPassed ? 2 : 0);
    const dead = [];
    let hurt = 0;
    for (const m of sq) {
      if (hurt >= 2) break;
      const p = clampN(0.025 + 0.055 * Math.max(0, teamRisk) - (m.loyalty > 75 ? 0.015 : 0), 0, 0.6);
      if (chance(p)) {
        hurt++;
        const isDead = chance(medicPassed ? 0.08 : 0.32) && !(m.role === "Medic" && medicPassed);
        woundSquadMember(m, isDead, ctx.op && ctx.op.t);
        if (isDead) dead.push(m);
      }
    }
    return dead;
  }

  // ------------------------------------------------------------------ loadout (owned guns + attachments)
  const PARTS = {
    reddot: { name: "Red Dot Sight", odds: 0.03, sniper: 0.12, desc: "+accuracy" },
    supp: { name: "Suppressor", odds: 0.04, sniper: 0.04, stealth: 1, desc: "+stealth, less noise" },
    switch: { name: "Glock Switch", odds: 0.03, sniper: 0, assault: 0.06, desc: "+firepower" },
    sear: { name: "Auto Sear", odds: 0.03, sniper: 0, assault: 0.06, desc: "+firepower" },
  };
  function armsState() {
    try { return (window.FL_ARMS && typeof FL_ARMS.state === "function" && FL_ARMS.state()) || state.arms || null; } catch { return state.arms || null; }
  }
  function ownedGuns() {
    const out = [];
    try {
      if (window.FL_ARMS && typeof FL_ARMS.owned === "function") {
        for (const g of FL_ARMS.owned() || []) {
          if (!g) continue;
          let name = "Gun", power = 0.06, pic = "emoji/1f52b.png", stt = {};
          try { if (typeof FL_ARMS.name === "function") name = FL_ARMS.name(g) || name; } catch {}
          try { if (typeof FL_ARMS.stats === "function") stt = FL_ARMS.stats(g) || {}; } catch {}
          try { if (typeof FL_ARMS.pic === "function") pic = FL_ARMS.pic(g) || pic; } catch {}
          power = Number(stt.power) || 0.06;
          const att = [];
          if (g.att && typeof g.att === "object") for (const v of Object.values(g.att)) if (v && v.id) att.push(v.id);
          if (g.att && typeof g.att === "string") att.push(g.att);
          out.push({ uid: g.uid, id: g.id || g.uid, name, power, pic, att, auto: !!stt.auto, illegal: !!stt.illegal });
        }
      }
    } catch {}
    if (!out.length) {
      try {
        if (Array.isArray(state.weapons)) state.weapons.forEach((w, i) => {
          if (!w) return;
          const nm = w.name || w.type || "";
          if (!/gun|pistol|rifle|shotgun|revolver/i.test(nm)) return;
          out.push({ uid: "legacy:" + i, id: "legacy:" + i, name: nm, power: 0.07, pic: "emoji/1f52b.png", att: [] });
        });
        if (!out.length && state.equippedGun) {
          const nm = typeof state.equippedGun === "string" ? state.equippedGun : state.equippedGun.name || "Gun";
          out.push({ uid: "legacy:eq", id: "legacy:eq", name: nm, power: 0.07, pic: "emoji/1f52b.png", att: [] });
        }
      } catch {}
    }
    return out;
  }
  function ownedParts() {
    const out = [];
    const seen = new Set();
    const a = armsState();
    const add = (id) => {
      if (!id || !PARTS[id] || seen.has(id)) return;
      seen.add(id); out.push(id);
    };
    try {
      if (a) {
        if (Array.isArray(a.parts)) for (const p of a.parts) add(typeof p === "string" ? p : p && p.id);
        if (Array.isArray(a.guns)) for (const g of a.guns) {
          if (g && g.att && typeof g.att === "object") for (const v of Object.values(g.att)) add(v && v.id);
        }
      }
    } catch {}
    return out;
  }
  function loadoutInfo() {
    const mc = MC(), lo = mc.loadout;
    const guns = ownedGuns();
    let gun = null;
    if (lo.gun != null) gun = guns.find((g) => String(g.uid) === String(lo.gun)) || null;
    if (!gun && guns.length) {
      const carried = armsState() && armsState().carry;
      gun = guns.find((g) => String(g.uid) === String(carried)) || guns[0];
    }
    const partsList = ownedParts();
    const selected = (lo.parts || []).filter((id) => partsList.includes(id)).slice(0, 2);
    const allParts = Array.from(new Set([...(gun ? gun.att || [] : []), ...selected])).filter((id) => PARTS[id]);
    let odds = 0, sniper = 0, assault = 0, stealth = 0;
    if (gun) {
      odds += clampN((gun.power - 0.04) * 0.9, 0, 0.12);
      if (gun.auto || /sniper|awm|svd|rifle|m14/i.test(gun.name)) sniper += 0.05;
    }
    for (const id of allParts) {
      const p = PARTS[id];
      odds += p.odds || 0; sniper += p.sniper || 0; assault += p.assault || 0; stealth += p.stealth || 0;
    }
    odds = clampN(odds, 0, 0.22);
    return { gun, guns, partsList, selected, allParts, odds, sniper, assault, stealth };
  }
  function loadoutBonus() {
    const l = loadoutInfo();
    return l.odds + (l.stealth ? 0.02 : 0);
  }
  function openLoadout() {
    const l = loadoutInfo();
    const mc = MC();
    const rows = [
      ["Weapon", l.gun ? `${l.gun.name} (power ${Math.round(l.gun.power * 100)}%)` : "Unit-issued rifle (no personal bonus)"],
      ["Attachments", l.allParts.length ? l.allParts.map((id) => PARTS[id].name).join(", ") : "none"],
      ["Mission odds", "+" + pct(l.odds) + (l.stealth ? " · suppressor lowers noise" : "")],
      ["Sniper assist", "+" + pct(l.sniper)],
      ["Assault assist", "+" + pct(l.assault)],
    ];
    const choices = [];
    choices.push(["Use unit-issued rifle", () => {
      mc.loadout.gun = null;
      say("I left my personal weapon in the armoury and took the unit rifle.");
      setTimeout(openLoadout, 60);
    }]);
    for (const g of l.guns) {
      const on = l.gun && String(l.gun.uid) === String(g.uid);
      const att = g.att && g.att.length ? ` + ${g.att.map((id) => (PARTS[id] ? PARTS[id].name : id)).join(", ")}` : "";
      choices.push([`${on ? "✓ " : ""}${g.name}${att}`, () => {
        mc.loadout.gun = g.uid;
        say(`I chose the ${g.name} for missions.`);
        setTimeout(openLoadout, 60);
      }]);
    }
    for (const id of l.partsList) {
      const on = l.selected.includes(id);
      choices.push([`${on ? "✓ " : ""}Carry ${PARTS[id].name} (${PARTS[id].desc})`, () => {
        if (on) mc.loadout.parts = l.selected.filter((x) => x !== id);
        else if (l.selected.length >= 2) return notice("Loadout", "You can carry at most 2 extra attachments.", null, !0);
        else mc.loadout.parts = [...l.selected, id];
        say(`I changed my mission loadout: ${on ? "took off" : "added"} ${PARTS[id].name}.`);
        setTimeout(openLoadout, 60);
      }]);
    }
    choices.push(["Close", () => {}]);
    jCard({
      tag: "Military", iconSrc: l.gun && l.gun.pic ? l.gun.pic : "mil/x-gun.png", title: "Mission Loadout", close: !0,
      lead: "Pick one of your own weapons and up to two owned attachments. A stronger weapon and the right attachments raise mission odds and help your MOS task." + (l.guns.length ? "" : "<br><br>You own no personal guns yet. The unit rifle is still available."),
      rows, choices,
    });
  }

  // ------------------------------------------------------------------ MOS mini-games
  const MOS_META = {
    sniper: { title: "Sniper Shot", hint: "Stop the moving reticle in the green zone. Three shots.", rounds: 3, need: 2, stat: "Smarts" },
    medic: { title: "Treat the Wounded", hint: "Time the pressure on the wound in the green zone. Three beats.", rounds: 3, need: 2, stat: "Smarts" },
    sapper: { title: "Defuse the Charge", hint: "Cut the right circuit by stopping the marker in the green zone. Three wires.", rounds: 3, need: 2, stat: "Smarts" },
    pilot: { title: "Extraction Flight", hint: "Keep the approach on the glide line. Stop the marker in the green zone three times.", rounds: 3, need: 2, stat: "Smarts" },
  };
  const mosKey = () => (job() && job().mos && job().mos.key) || null;
  function mosPlan(key) {
    if (!MOS_META[key]) return null;
    const meta = MOS_META[key];
    const j = job();
    const l = loadoutInfo();
    const sq = activeSquad();
    const mate = sq.find((m) => m.role === (key === "sniper" ? "Sniper" : key === "medic" ? "Medic" : key === "pilot" ? "Pilot" : "Breacher"));
    const step = (j && j.mos && j.mos.step) || 0;
    const stat = (st()[meta.stat] || 50) / 100;
    let q = 0.35 + step * 0.07 + (j ? (j.rank || 0) * 0.03 : 0) + stat * 0.25 + (mate ? 0.06 : 0);
    if (key === "sniper") q += l.sniper;
    if (key === "sapper") q += l.assault;
    if (key === "pilot") q += l.sniper * 0.5;
    const zone = clampN(0.12 + q * 0.2, 0.13, 0.3);
    return { ...meta, key, zone, quality: clampN(q, 0, 1), bonus: loadoutBonus() };
  }
  // Pure outcome function for tests: positions are numbers in [-1, 1]; absent ones are random.
  function mosGameResult(key, opts = {}) {
    const plan = mosPlan(key);
    if (!plan) return { passed: false, hits: 0, total: 0, text: "No MOS task." };
    const positions = Array.isArray(opts.positions) ? opts.positions : null;
    let hits = 0;
    const zone = typeof opts.zone === "number" ? opts.zone : plan.zone;
    for (let i = 0; i < plan.rounds; i++) {
      const pos = positions && positions[i] != null ? positions[i] : (Math.random() * 2 - 1);
      if (Math.abs(pos) <= zone) hits++;
    }
    const passed = hits >= plan.need;
    const texts = {
      sniper: passed ? "Two clean hits and the overwatch is clear." : "The wind shifted and the shot went wide.",
      medic: passed ? "You get the bleeding under control and the wounded man is stable." : "You could not stop the bleeding in time.",
      sapper: passed ? "The circuit is cut and the charge is safe." : "The wrong wire sparked and you had to dive clear.",
      pilot: passed ? "You bring the helicopter down to the exact spot and lift the team out." : "The approach was off line and the pickup had to abort once.",
    };
    return { passed, hits, total: plan.rounds, text: texts[key] || "" };
  }
  function runMosGame(key, cb) {
    const plan = mosPlan(key);
    if (!plan) return cb({ passed: true, hits: 0, total: 0, text: "No MOS task this time." });
    if (typeof document === "undefined" || !document.body) return cb(mosGameResult(key));
    const overlay = document.createElement("div");
    overlay.id = "flMilGame";
    overlay.style.cssText = "position:fixed;inset:0;z-index:100000;background:#111827ee;color:#f8fafc;display:flex;align-items:center;justify-content:center;padding:20px;font:15px system-ui,Segoe UI,Arial,sans-serif";
    const box = document.createElement("div");
    box.style.cssText = "background:#1e293b;border:1px solid #475569;border-radius:16px;padding:22px;max-width:520px;width:100%;box-shadow:0 20px 60px #000a";
    box.innerHTML = `<div style="font-size:12px;letter-spacing:.08em;color:#93c5fd;font-weight:800">MOS · ${esc((job().mos && job().mos.key) || key)}</div>` +
      `<h3 style="margin:6px 0 4px">${esc(plan.title)}</h3>` +
      `<p style="margin:0 0 14px;color:#cbd5e1">${esc(plan.hint)}</p>` +
      `<div id="flMgBar" style="position:relative;height:44px;border-radius:10px;background:#334155;overflow:hidden;margin-bottom:14px">` +
      `<div style="position:absolute;top:0;bottom:0;left:${50 - plan.zone * 50}%;width:${plan.zone * 100}%;background:#22c55e88;border-left:2px solid #22c55e;border-right:2px solid #22c55e"></div>` +
      `<div id="flMgMark" style="position:absolute;top:-4px;bottom:-4px;width:4px;background:#fbbf24;box-shadow:0 0 10px #fbbf24;left:50%"></div></div>` +
      `<div id="flMgInfo" style="margin-bottom:14px;color:#e2e8f0">Shot 1 of ${plan.rounds} · need ${plan.need} good results</div>` +
      `<button id="flMgStop" style="width:100%;padding:13px;border-radius:10px;border:0;background:#2563eb;color:#fff;font-weight:800;font-size:15px;cursor:pointer">STOP</button>`;
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    let round = 0, hits = 0, running = true, t0 = Date.now(), timer = null;
    const mark = box.querySelector("#flMgMark"), info = box.querySelector("#flMgInfo"), stopBtn = box.querySelector("#flMgStop");
    const update = () => {
      if (!running) return;
      const t = (Date.now() - t0) / 1000;
      const pos = Math.sin(t * 3.2);
      mark.style.left = (50 + pos * 46) + "%";
      if (running) timer = setTimeout(update, 16);
    };
    update();
    const stop = () => {
      if (!running) return;
      running = false;
      if (timer) clearTimeout(timer);
      const t = (Date.now() - t0) / 1000;
      const pos = Math.sin(t * 3.2);
      const hit = Math.abs(pos) <= plan.zone;
      if (hit) hits++;
      round++;
      if (round >= plan.rounds) {
        const res = { passed: hits >= plan.need, hits, total: plan.rounds, text: "" };
        res.text = res.passed ? ({ sniper: "Two clean hits and the overwatch is clear.", medic: "You get the bleeding under control and the wounded man is stable.", sapper: "The circuit is cut and the charge is safe.", pilot: "You bring the helicopter down to the exact spot and lift the team out." }[key] || "Task complete.") : ({ sniper: "The wind shifted and the shot went wide.", medic: "You could not stop the bleeding in time.", sapper: "The wrong wire sparked and you had to dive clear.", pilot: "The approach was off line and the pickup had to abort once." }[key] || "Task failed.");
        overlay.remove();
        document.removeEventListener("keydown", onKey);
        return setTimeout(() => cb(res), 120);
      }
      info.textContent = `${hit ? "Good" : "Miss"} · ${round + 1} of ${plan.rounds} · need ${plan.need} good results`;
      t0 = Date.now(); running = true; update();
    };
    const onKey = (e) => { if (e.code === "Space" || e.key === " ") { e.preventDefault(); stop(); } };
    stopBtn.onclick = stop;
    document.addEventListener("keydown", onKey);
  }

  // ------------------------------------------------------------------ tryouts (4 stages, injury, retry)
  const metric = (key) => {
    const w = W();
    if (w && w.METRICS && w.METRICS[key]) { try { return w.METRICS[key](); } catch {} }
    const s = st(), j = job() || {};
    if (key === "phys") return s.Health;
    if (key === "mind") return Math.round(0.6 * s.Happiness + 0.4 * s.Smarts);
    if (key === "intel") return Math.min(100, Math.round(0.65 * s.Smarts + 0.2 * (j.perf ?? 50) + 3 * (j.rank || 0)));
    if (key === "lead") return Math.min(100, Math.round(0.4 * s.Smarts + 0.35 * (j.perf ?? 50) + 5 * (j.rank || 0)));
    if (key === "loyal") return Math.max(0, Math.min(100, Math.round(0.6 * (j.perf ?? 50) + 3 * Math.min(10, j.tenure || 0) + (j.loyaltyAdj || 0))));
    if (key === "surv") return Math.round(0.45 * s.Health + 0.35 * s.Happiness + 0.2 * (j.perf ?? 50));
    if (key === "swim") return Math.round(0.8 * s.Health + 0.2 * (j.perf ?? 50));
    return s.Health;
  };
  function recordInjury(name, op, sev) {
    const mc = MC();
    mc.injuries.push({ name, op: op || "selection", year: state.birthYear + state.age, age: state.age, severity: sev || "light" });
    if (mc.injuries.length > 40) mc.injuries.shift();
  }
  function tryoutMeta(unit) {
    if (unit && !unit.kind && unit.unit && !unit.entry) unit = { kind: "sfw", id: unit.id, name: unit.name, icon: unit.icon, unit, type: typeOf(unit.id, unit.style), style: unit.style || {}, riskMul: (unit.drawbacks && unit.drawbacks.riskMul) || 1.1 };
    if (unit && !unit.kind && unit.entry) unit = { kind: "sfw", id: unit.id, name: unit.name, icon: unit.icon, unit, type: typeOf(unit.id, unit.style), style: unit.style || {}, riskMul: (unit.drawbacks && unit.drawbacks.riskMul) || 1.1 };
    if (unit.kind === "core") {
      const c = unit.unit;
      return {
        kind: "core", id: c.id, name: c.name, icon: c.icon, branch: c.branch, riskMul: unit.riskMul || 1.15,
        needs: c.needs, metrics: { phys: "phys", nav: "intel", stress: "surv", interview: "loyal" },
        flavor: null, rtu: false,
      };
    }
    const u = unit.unit, e = u.entry || {};
    return {
      kind: "sfw", id: u.id, name: u.name, icon: u.icon, unit: u, rtu: !!u.rtu, riskMul: (u.drawbacks && u.drawbacks.riskMul) || 1.1,
      needs: {
        phys: Math.max(55, (e.health || 68) - 4),
        nav: Math.max(55, (e.smarts || 52) + 8),
        stress: Math.max(55, (e.surv || 62)),
        interview: Math.max(55, (e.loyal || e.lead || 62)),
      },
      metrics: { phys: "phys", nav: "intel", stress: "surv", interview: "loyal" },
      flavor: null,
    };
  }
  function entryGameInfo(id) {
    const g = ENTRY_GAMES[id];
    return g ? { name: g.name, instruction: g.instruction, stat: g.stat } : null;
  }
  function ensureEntryCss() {
    if (typeof document === "undefined" || !document.head || document.getElementById("flEntryCss")) return;
    document.head.insertAdjacentHTML("beforeend", `<style id="flEntryCss">
      #flEntryGame{position:fixed;inset:0;z-index:100001;background:#0b1220ee;color:#f8fafc;display:flex;align-items:center;justify-content:center;padding:16px;font:15px system-ui,Segoe UI,Arial,sans-serif}
      #flEntryGame .fg-box{background:#1e293b;border:1px solid #475569;border-radius:16px;padding:18px;width:100%;max-width:540px;max-height:92vh;overflow:auto;box-shadow:0 20px 60px #000a}
      #flEntryGame .fg-tag{font-size:11px;letter-spacing:.08em;color:#93c5fd;font-weight:800;text-transform:uppercase}
      #flEntryGame .fg-title{margin:4px 0 6px;font-size:21px;font-weight:900}
      #flEntryGame .fg-lead{margin:0 0 10px;color:#cbd5e1;font-size:14px;line-height:1.4}
      #flEntryGame .fg-hud{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#e2e8f0;background:#0f172a;border-radius:8px;padding:8px 10px;margin-bottom:10px;min-height:18px}
      #flEntryGame .fg-area{display:flex;flex-direction:column;gap:10px;align-items:stretch}
      #flEntryGame .fg-foot{margin-top:12px;text-align:right}
      #flEntryGame .fg-withdraw{background:transparent;border:1px solid #64748b;color:#cbd5e1;border-radius:8px;padding:8px 12px;font-weight:700;cursor:pointer}
      #flEntryGame button{font:inherit;color:#fff;cursor:pointer;border:0;border-radius:10px}
      #flEntryGame .fg-btn{background:#334155;padding:10px 12px;font-weight:800;text-align:center}
      #flEntryGame .fg-btn:hover{background:#475569}
      #flEntryGame .fg-btn.fg-small{padding:8px 10px;font-size:13px;text-align:left;font-weight:600}
      #flEntryGame .fg-big{background:#2563eb;padding:14px;font-size:19px;font-weight:900;letter-spacing:.02em}
      #flEntryGame .fg-big:disabled{opacity:.55;cursor:default}
      #flEntryGame .fg-big.fg-on{background:#16a34a;box-shadow:0 0 0 3px #22c55e66}
      #flEntryGame .fg-row{display:flex;gap:8px;flex-wrap:wrap}
      #flEntryGame .fg-row>.fg-btn{flex:1;min-width:120px}
      #flEntryGame .fg-grid{display:grid;gap:8px}
      #flEntryGame .fg-grid-3{grid-template-columns:repeat(3,1fr)}
      #flEntryGame .fg-grid-4{grid-template-columns:repeat(4,1fr)}
      #flEntryGame .fg-grid-5{grid-template-columns:repeat(5,1fr)}
      #flEntryGame .fg-tile{font-size:30px;padding:12px 0;background:#334155}
      #flEntryGame .fg-tile.fg-hit{background:#166534}
      #flEntryGame .fg-tile.fg-bad{background:#7f1d1d}
      #flEntryGame .fg-symbol{font:900 26px/1 ui-monospace,Consolas,monospace;background:#334155;padding:12px 0}
      #flEntryGame .fg-cell{background:#334155;padding:10px 0;font-size:20px;font-weight:800;min-height:42px}
      #flEntryGame .fg-cell:hover{background:#475569}
      #flEntryGame .fg-target-cell.fg-on{background:#b91c1c;box-shadow:0 0 0 2px #fca5a5}
      #flEntryGame .fg-map .fg-cell{padding:8px 0}
      #flEntryGame .fg-lanes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
      #flEntryGame .fg-lane{padding:14px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;background:#1d4ed8;font-size:26px}
      #flEntryGame .fg-lane small{font-size:10px;letter-spacing:.05em;font-weight:800}
      #flEntryGame .fg-lane.fg-lane-bad{background:#7f1d1d}
      #flEntryGame .fg-bar{position:relative;height:34px;border-radius:10px;background:#334155;overflow:hidden;margin:4px 0}
      #flEntryGame .fg-zone{position:absolute;top:0;bottom:0;background:#22c55e88;border-left:2px solid #22c55e;border-right:2px solid #22c55e}
      #flEntryGame .fg-mark{position:absolute;top:2px;bottom:2px;width:8px;margin-left:-4px;border-radius:4px;background:#fbbf24;box-shadow:0 0 8px #fbbf24}
      #flEntryGame .fg-fill{height:100%;background:#3b82f6;transition:width .1s linear}
      #flEntryGame .fg-fill.fg-red{background:#e5534b}
      #flEntryGame .fg-fill.fg-green{background:#22c55e}
      #flEntryGame .fg-fill.fg-blue{background:#3b82f6}
      #flEntryGame .fg-meter span{display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:2px}
      #flEntryGame .fg-sea{position:relative;height:190px;border-radius:12px;background:linear-gradient(#0e7490,#164e63);overflow:hidden}
      #flEntryGame .fg-swimmer{position:absolute;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:#0ea5e9;font-size:30px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px #bae6fd}
      #flEntryGame .fg-status{margin:0;font-size:15px;line-height:1.4;color:#e2e8f0;font-weight:700}
      #flEntryGame .fg-status.fg-good{color:#86efac}
      #flEntryGame .fg-status.fg-bad{color:#fca5a5}
      #flEntryGame .fg-choices{display:flex;flex-direction:column;gap:8px}
      #flEntryGame .fg-choice{display:flex;flex-direction:column;gap:6px;background:#0f172a;border-radius:10px;padding:10px}
      #flEntryGame .fg-q{font-size:13px;font-weight:800;color:#93c5fd}
      #flEntryGame .fg-dossier{background:#0f172a;border:1px dashed #64748b;border-radius:10px;padding:14px;line-height:1.8;font-size:17px}
      #flEntryGame .fg-door{background:#334155;padding:14px 6px;font-size:19px;font-weight:900;flex:1}
      #flEntryGame .fg-door.fg-on{background:#f59e0b;color:#111827;transform:scale(1.04)}
      #flEntryGame .fg-tile.fg-pop{animation:fgPop .15s ease-out}
      #flEntryGame .fg-on{background:#f59e0b!important;color:#111827}
      #flEntryGame .fg-beat{font-size:46px;text-align:center;filter:grayscale(1);transition:transform .08s}
      #flEntryGame .fg-beat.fg-on{filter:none;transform:scale(1.25)}
      #flEntryGame .fg-road{position:relative;height:190px;border-radius:12px;background:linear-gradient(#475569,#1f2937);overflow:hidden;border:2px solid #64748b}
      #flEntryGame .fg-patrol{position:absolute;font-size:28px;transition:left 1.25s linear;left:-14%}
      #flEntryGame .fg-holes{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:14px 4px}
      #flEntryGame .fg-hole-slot{position:relative;min-height:76px;display:flex;align-items:center;justify-content:center}
      #flEntryGame .fg-hole{width:64px;height:64px;border-radius:50%;background:#0f172a;border:3px solid #38bdf8;font-size:28px;display:flex;align-items:center;justify-content:center;cursor:pointer}
      #flEntryGame .fg-hole.fg-exit{border-color:#fbbf24;box-shadow:0 0 18px #fbbf24}
      @keyframes fgPop{from{transform:scale(.6);opacity:.4}to{transform:scale(1);opacity:1}}
      @media(max-width:430px){#flEntryGame .fg-box{padding:14px}#flEntryGame .fg-grid-4{gap:6px}#flEntryGame .fg-tile{font-size:25px;padding:9px 0}}
    </style>`);
  }
  function runEntryGame(meta, cb) {
    const fallback = {
      name: "Selection Test", stat: "Health",
      instruction: "Click the button 8 times before the timer runs out.",
      ok: "You passed the selection test.", fail: "You did not pass the selection test.",
      run(api) {
        let n = 0;
        mkBtn("READY", api.area, () => { if (++n >= 8) api.finish(true); }, "fg-big");
        api.after(8000, () => api.finish(false));
      },
    };
    const game = ENTRY_GAMES[meta && meta.id] || fallback;
    const skill = clampN(entryStat(game.stat) / 100, 0, 1);
    const resultText = (passed) => (passed ? game.ok : game.fail);
    const hasDom = typeof document !== "undefined" && document.body && typeof document.createElement === "function" && typeof document.getElementById === "function";
    if (!hasDom) {
      const p = clampN(0.05 + Math.pow(skill, 3) * 0.9, 0.05, 0.92);
      const passed = typeof chance === "function" ? chance(p) : Math.random() < p;
      cb({ passed, text: resultText(passed), game: game.name, withdrew: false });
      return;
    }
    ensureEntryCss();
    const overlay = mkEl("div", "", `<div class="fg-box"><div class="fg-head"><div class="fg-tag">${esc(meta && meta.name ? meta.name : "Military")} · Selection</div><h3 class="fg-title">${esc(game.name)}</h3></div><p class="fg-lead">${game.instruction}</p><div class="fg-hud"><span id="fgHud">Ready</span><span id="fgScore"></span></div><div class="fg-area" id="fgArea"></div><div class="fg-foot"><button type="button" class="fg-withdraw" id="fgWithdraw">Withdraw</button></div></div>`, document.body);
    overlay.id = "flEntryGame";
    const area = document.getElementById("fgArea"), hud = document.getElementById("fgHud"), scoreEl = document.getElementById("fgScore");
    const timers = [], ivals = [], listeners = [];
    let done = false;
    const cleanup = () => {
      timers.forEach((id) => clearTimeout(id));
      ivals.forEach((id) => clearInterval(id));
      listeners.forEach(([t, ty, f, o]) => { try { t.removeEventListener(ty, f, o); } catch {} });
    };
    const finish = (passed, text, withdrew) => {
      if (done) return;
      done = true; cleanup();
      try { overlay.remove(); } catch {}
      cb({ passed: !!passed, text: text || resultText(!!passed), game: game.name, withdrew: !!withdrew });
    };
    const api = {
      skill, area,
      hud: (t) => { if (hud) hud.textContent = t; },
      score: (t) => { if (scoreEl) scoreEl.textContent = t || ""; },
      finish: (passed, text) => finish(passed, text, false),
      after(ms, fn) { const id = setTimeout(() => { if (!done) fn(); }, ms); timers.push(id); return id; },
      every(ms, fn) { const id = setInterval(() => { if (!done) fn(); }, ms); ivals.push(id); return id; },
      on(target, type, fn, opts) { target.addEventListener(type, fn, opts); listeners.push([target, type, fn, opts]); },
    };
    const wd = document.getElementById("fgWithdraw");
    if (wd) wd.onclick = () => finish(false, "You withdrew from selection.", true);
    try { game.run(api); } catch (err) { console.warn("[milcareer] entry game", game.name, err); finish(false, "The test ended early.", false); }
  }
  function runTryout(unit, onPass) {
    const j = job();
    if (!j) return;
    j.sfTry = state.age;
    const meta = tryoutMeta(unit);
    const game = ENTRY_GAMES[meta.id];
    runEntryGame(meta, (res) => {
      const r = st();
      if (res.passed) return onPass(res.text);
      if (res.withdrew) {
        r.Happiness = clampN(r.Happiness - rint(3, 8), 1, 100);
        renderStats();
        say(`I withdrew from ${meta.name} selection.`);
        setTimeout(() => notice(meta.kind === "sfw" && meta.rtu ? "Returned to Unit (RTU)" : "Withdrew", "You handed in your name and returned to your unit. You can try again next year.", null, !0), 60);
        return;
      }
      const injRisk = 0.05 * (meta.riskMul || 1.1) * (r.Health < 45 ? 1.7 : 1);
      if (chance(injRisk)) {
        const sev = pickR(["stress fracture", "torn ligament", "severe heat exhaustion", "hypothermia"]);
        r.Health = clampN(r.Health - rint(8, 20), 1, 100);
        renderStats();
        recordInjury(`${sev} (${game ? game.name : "selection"})`, "selection", "selection injury");
        say(`I was injured during ${meta.name} selection and medically dropped.`);
        setTimeout(() => notice("Medical drop", `${sev[0].toUpperCase() + sev.slice(1)} ended your selection during ${game ? game.name : "the test"}. It is not your fault.<br><br>You can try again next year.`, null, !0), 60);
        return;
      }
      const isRtu = meta.kind === "sfw" && meta.rtu;
      say(isRtu ? `I was returned to my unit (RTU) during ${meta.name} selection.` : `I washed out of ${meta.name} selection.`);
      setTimeout(() => notice(isRtu ? "Returned to Unit (RTU)" : "Washed out", `${res.text || "You did not pass the test."}<br><br>You can try again next year.`, null, !0), 60);
    });
  }
  function tryoutSFW(u, join) {
    const unit = { kind: "sfw", id: u.id, name: u.name, icon: u.icon, unit: u, type: typeOf(u.id, u.style), style: u.style || {}, riskMul: (u.drawbacks && u.drawbacks.riskMul) || 1.1 };
    runTryout(unit, (lastText) => {
      try { join(u, lastText); } catch (e) { console.warn("[milcareer] join", e); }
      const j = job();
      if (j) j.squad = null;
      ensureSquad();
    });
  }
  function coreCard(c) {
    const j = job();
    const s = st();
    const req = [
      ["Branch: " + c.branch, j.c === c.branch, `you are in the ${j.c}`],
      ["Rank: " + (j.ladder && j.ladder[Math.min(c.rank, j.ladder.length - 1)] ? j.ladder[Math.min(c.rank, j.ladder.length - 1)].t : "eligible") + " or higher", (j.rank || 0) >= c.rank, `you are rank ${(j.rank || 0) + 1}`],
      ["Fitness", s.Health >= 60, `fitness ${s.Health}%, need 60%`],
      ["Aptitude", s.Smarts >= 45, `smarts ${s.Smarts}%, need 45%`],
      ["Haven't tried out this year", j.sfTry !== state.age, "you already tried this year"],
    ];
    const ok = req.every((x) => x[1]);
    const eg = entryGameInfo(c.id);
    jCard({
      tag: "Military", iconSrc: `mil/${c.icon}.png`, title: c.name, close: !0,
      lead: `Try out for the ${c.name}. Entry game: <b>${eg ? esc(eg.name) : "Selection Test"}</b>. ${eg ? eg.instruction : ""} You can fail, get injured, or try again next year. About ${Math.round(c.pass * 100)}% of candidates make it.${ok ? "" : "<br><br><b>You don't meet all the requirements yet.</b>"}`,
      rows: req.map(([l, good, why]) => [good ? "✅" : "❌", `${l}${good ? "" : ` <small>(${why})</small>`}`]),
      choices: ok ? [["Volunteer for selection", () => {
        screen.classList.remove("open");
        say(`I volunteered for selection to try out for the ${c.name}.`);
        runTryout({ kind: "core", id: c.id, name: c.name, icon: c.icon, unit: c, type: c.type, style: c.style, riskMul: 1.15 }, (lastText) => {
          j.sf = c.name;
          j.sfTry = state.age;
          j.pay = Math.round(j.pay * 1.25);
          j.perf = clampN((j.perf ?? 50) + 15, 0, 100);
          j.icon = `mil/${c.icon}.png`;
          j.squad = null;
          ensureSquad();
          recordCoreJoin(c, lastText);
        });
      }], ["Not now", () => {}]] : [["OK", () => {}]],
    });
  }
  function recordCoreJoin(c, lastText) {
    const j = job();
    MC().opsLog.push({ unit: c.name, t: "Joined " + c.name, year: state.birthYear + state.age, age: state.age, result: "joined" });
    try { if (typeof crimeSnd === "function") crimeSnd("BugleSuccess"); } catch {}
    try { renderStats(); renderAvatar && renderAvatar(); } catch {}
    say(`I made it through selection and joined the ${c.name}.`);
    setTimeout(() => notice("Welcome to the " + c.name, `${lastText}<br><br>${c.welcome}`, null, !0, `<img src="mil/${c.icon}.png" alt="" style="width:80px;margin-top:12px">`), 80);
  }

  // ------------------------------------------------------------------ operations board + engine
  const clonePhase = (p, place) => ({
    t: p.t, d: (p.d || "").replace(/\{place\}/g, place || "the area"),
    c: p.c.map((x) => [x[0], x[1], Object.assign({}, x[2]), x[3]]),
  });
  function buildCoreOp(unit, op) {
    const tpl = TEMPLATES[op.type] || TEMPLATES.direct;
    const phases = [clonePhase(tpl.insertion, op.place), Object.assign(clonePhase(tpl.action, op.place), { d: `${op.objective}. ${tpl.action.d}` }), clonePhase(tpl.extract, op.place)];
    return {
      id: op.id, t: op.t, country: op.country, place: op.place, objective: op.objective, danger: op.danger, type: op.type, phases,
      end: { clean: `${op.t} is a clean success. The objective is taken and everyone comes home.`, costly: `${op.t} succeeds, but the team pays a price for it.`, failed: `${op.t} falls apart and the team has to fight its way out.` },
      src: "core", unit,
    };
  }
  function buildSfwOp(unit, ms) {
    const tpl = TEMPLATES[unit.type] || TEMPLATES.direct;
    let phases;
    if (Array.isArray(ms.steps) && ms.steps.length) {
      phases = ms.steps.map((p) => ({ t: p.t, d: p.d, c: p.c.map((x) => [x[0], x[1], Object.assign({}, x[2]), x[3]]) }));
    } else {
      phases = [
        clonePhase(tpl.insertion, ms.place),
        {
          t: "Objective",
          d: ms.d,
          c: ms.c.map((c) => [c[0], c[1], { tilt: c[2] || 0, noise: c[1] === "assault" ? 1 : 0, intel: c[1] === "recon" ? 1 : 0 }, c[3]]),
        },
        clonePhase(tpl.extract, ms.place),
      ];
    }
    const end = ms.end || {
      clean: `${ms.t} is a clean success. The objective is taken and everyone comes home.`,
      costly: `${ms.t} succeeds, but the team pays a price for it.`,
      failed: `${ms.t} falls apart and the team has to fight its way out.`,
    };
    return {
      id: unit.id + "|" + ms.t, t: ms.t, country: ms.client || ms.place, place: ms.place, objective: ms.d, danger: ms.danger || 0.7,
      years: ms.years, type: unit.type, phases, end, src: "sfw", ms, u: unit.unit,
    };
  }
  function boardOps(unit) {
    unit ||= currentUnit();
    if (!unit) return [];
    if (unit.kind === "core") return (CORE_OPS[unit.id] || []).map((op) => buildCoreOp(unit, op));
    const u = unit.unit;
    // The board shows every named operation the unit is known for, regardless of the current year.
    return (u.missions || []).map((ms) => buildSfwOp(unit, ms));
  }
  function openBoard() {
    const unit = currentUnit();
    if (!unit) return notice("Operations", "You are not in a special operations unit. Try out for one first.", null, !0);
    const ops = boardOps(unit);
    ensureSquad();
    const rows = [["Unit", unit.name], ["Squad loyalty", activeSquad().length ? Math.round(activeSquad().reduce((s, m) => s + m.loyalty, 0) / activeSquad().length) + "%" : "no squad"], ["Loadout bonus", "+" + pct(loadoutBonus())], ["MOS", mosKey() ? mosKey() : "none"]];
    jCard({
      tag: "Operations Board", iconSrc: `mil/${unit.icon}.png`, title: `${unit.name} Operations`, close: !0,
      lead: "Choose a named operation. Each one has a country, an objective, a risk level and phases with real choices. Your squad, loadout and MOS change the outcome.",
      rows,
      choices: ops.length ? [...ops.map((op) => [`${op.t} · ${op.country} · risk ${Math.round(op.danger * 100)}%`, () => { say(`I opened the file for ${op.t}.`); screen.classList.remove("open"); setTimeout(() => runOp(unit, op), 60); }]), ["Close", () => {}]] : [["No operations available", () => {}]],
    });
  }

  function runOp(unit, op) {
    const j = job();
    const mc = MC();
    const ctx = { op, noise: 0, hostage: 0, intel: 0, team: 0, tilt: 0, log: [], mos: null, squad: ensureSquad(), ldBonus: loadoutBonus(), ld: loadoutInfo() };
    const step = (i) => {
      const ph = op.phases[i];
      jCard({
        tag: unit.name, iconSrc: `mil/${unit.icon}.png`, title: `${op.t}: ${ph.t} (${i + 1}/${op.phases.length})`, surprise: !0,
        lead: `${i === 0 ? `<small>${op.place} · ${op.country} · risk ${Math.round(op.danger * 100)}%</small><br><br><b>Objective:</b> ${op.objective}<br><br>` : ""}${ph.d}${ctx.log.length ? `<br><br><small>Last: ${ctx.log[ctx.log.length - 1]}</small>` : ""}`,
        rows: [["Noise", "■".repeat(Math.max(0, ctx.noise)) || "—"], ["Intel", "■".repeat(Math.max(0, ctx.intel)) || "—"], ["Squad", activeSquad().map((m) => `${m.name.split(" ")[0]}(${m.status})`).join(", ") || "none"]],
        choices: ph.c.map(([lab, tag, fx, line]) => [lab, () => {
          fx = fx || {};
          ctx.noise += fx.noise || 0; ctx.hostage += fx.hostage || 0; ctx.intel += fx.intel || 0; ctx.team += fx.team || 0; ctx.tilt += fx.tilt || 0;
          ctx.tilt += (unit.style && unit.style[tag] !== undefined ? unit.style[tag] : 0) + 0.02;
          if (fx.stealth) ctx.noise = Math.max(0, ctx.noise - fx.stealth);
          if (ctx.ld.stealth && tag === "stealth") ctx.noise = Math.max(0, ctx.noise - 1);
          ctx.log.push(line);
          if (i + 1 < op.phases.length) return setTimeout(() => step(i + 1), 180);
          const key = mosKey();
          if (MOS_META[key]) {
            say(`My MOS task: ${MOS_META[key].title}.`);
            return runMosGame(key, (res) => {
              ctx.mos = { key, ...res };
              if (res.passed) ctx.tilt += 0.08 + (key === "sniper" ? ctx.ld.sniper * 0.3 : 0);
              else { ctx.tilt -= 0.1; ctx.team += 1; }
              ctx.log.push(res.text);
              setTimeout(() => finishOp(unit, op, ctx), 80);
            });
          }
          setTimeout(() => finishOp(unit, op, ctx), 220);
        }]),
      });
    };
    step(0);
  }
  function finishOp(unit, op, ctx) {
    const j = job();
    if (!j) return;
    const r = st();
    const mc = MC();
    const surv = Math.round(0.45 * r.Health + 0.35 * r.Happiness + 0.2 * (j.perf ?? 50));
    let p = 0.55 + ctx.tilt / 2 + 0.06 * ctx.intel - 0.07 * Math.max(0, ctx.noise) - 0.03 * Math.max(0, ctx.team) - 0.02 * Math.max(0, ctx.hostage) + (surv / 100 - 0.5) * 0.25 + ((j.perf ?? 50) - 50) / 300 - op.danger * 0.12 + ctx.ldBonus + squadBonus();
    if (ctx.mos) p += ctx.mos.passed ? 0.08 : -0.08;
    p = clampN(p, 0.08, 0.95);
    const roll = Math.random();
    const outcome = roll < p * 0.55 ? "clean" : roll < p ? "costly" : "failed";
    const extra = [];
    if (ctx.noise >= 4) extra.push("The alarm went up early.");
    if (ctx.intel >= 4) extra.push("Good intelligence kept you a step ahead.");
    if (ctx.mos) extra.push(ctx.mos.text);
    let died = false;
    if (outcome === "failed") {
      const deathP = Math.min(0.35, 0.05 * op.danger * (unit.riskMul || 1.1) * (1 + 0.12 * Math.max(0, ctx.team)));
      if (chance(deathP)) {
        died = true;
        say(`I was killed during ${op.t}.`);
        recordOpLog(unit, op, "killed", ctx, []);
        return setTimeout(() => die(`${op.t} (${unit.name})`), 320);
      }
    }
    // aftermath
    const after = { outcome, medal: null, injuries: [], deaths: [], promoted: false, text: op.end[outcome] + (extra.length ? "<br><br>" + extra.join(" ") : ""), p };
    if (outcome === "clean") {
      j.perf = clampN((j.perf ?? 50) + rint(10, 16), 0, 100);
      j.loyaltyAdj = (j.loyaltyAdj || 0) + 4;
      r.Happiness = clampN(r.Happiness + rint(4, 9), 0, 100);
      say(`${op.t}: a clean success.`);
      if (chance(0.55)) after.medal = award("Bronze Star", op.t);
      else if (chance(0.12)) after.medal = award("Silver Star", op.t);
      if (W() && op.src === "sfw") { try { W().addRep(op.country === "USA" ? "USA" : op.country, rint(10, 16)); } catch {} }
    } else if (outcome === "costly") {
      r.Health = clampN(r.Health - rint(8, 22), 1, 100);
      j.perf = clampN((j.perf ?? 50) + rint(3, 8), 0, 100);
      say(`${op.t}: it worked, at a cost.`);
      if (chance(0.75)) {
        const inj = pickR(["shrapnel wound", "concussion", "broken ribs", "burns"]);
        recordInjury(inj, op.t, "wounded in action");
        after.injuries.push(inj);
        after.medal = award("Purple Heart", op.t);
      } else if (chance(0.25)) after.medal = award("Bronze Star", op.t);
      if (W() && op.src === "sfw") { try { W().addRep(op.country === "USA" ? "USA" : op.country, rint(5, 9)); } catch {} }
    } else {
      r.Health = clampN(r.Health - rint(15, 38), 1, 100);
      r.Happiness = clampN(r.Happiness - rint(6, 14), 1, 100);
      j.perf = clampN((j.perf ?? 50) - 8, 0, 100);
      say(`${op.t}: the operation failed.`);
      if (chance(0.6)) {
        const inj = pickR(["gunshot wound", "broken arm", "blast injury", "deep cut"]);
        recordInjury(inj, op.t, "wounded in action");
        after.injuries.push(inj);
        after.medal = award("Purple Heart", op.t);
      }
    }
    const medicPassed = !!(ctx.mos && ctx.mos.key === "medic" && ctx.mos.passed);
    const dead = casualtyRoll(ctx, outcome, medicPassed);
    after.deaths = dead.map((m) => `${m.name} (${m.role})`);
    for (const m of activeSquad()) m.missions = (m.missions || 0) + 1;
    // promotion
    const cleanOrCostly = outcome !== "failed";
    if (cleanOrCostly && (j.perf ?? 50) >= 76 && j.ladder && (j.rank || 0) + 1 < j.ladder.length) {
      if (chance(outcome === "clean" ? 0.7 : 0.3)) after.promoted = promoteNow(after);
    }
    renderStats();
    try { renderAvatar && renderAvatar(); } catch {}
    recordOpLog(unit, op, outcome, ctx, after.deaths);
    if (W() && op.src === "sfw") { try { W().endMission(unit.unit, op.ms, outcome, { ctx, lost: dead.length > 0 }); } catch {} }
    mc.ops++;
    const rows = [
      ["Outcome", outcome === "clean" ? "Clean success" : outcome === "costly" ? "Success, at a cost" : "Failed"],
      ["Operation", `${op.t} · ${op.country}`],
      ["Medal", after.medal || "none"],
      ["Injuries", after.injuries.length ? after.injuries.join(", ") : "none"],
      ["Promotion", after.promoted ? "Promoted to " + job().t : "none"],
      ["Fallen", after.deaths.length ? after.deaths.join(", ") : "none"],
      ["Squad", activeSquad().map((m) => `${m.name} — ${m.role} (${m.status})`).join("; ") || "none"],
    ];
    const title = outcome === "clean" ? "Clean success" : outcome === "costly" ? "Success, at a cost" : "Operation failed";
    setTimeout(() => jCard({
      tag: "Aftermath", iconSrc: after.medal ? "mil/medal-bronzestar.png" : `mil/${unit.icon}.png`, title, close: !0,
      lead: `${after.text}${after.deaths.length ? `<br><br><b>Memorial:</b> ${after.deaths.join(", ")} did not come home.` : ""}`,
      rows,
      choices: [["Return to base", () => {}], ["Operations board", () => setTimeout(openBoard, 450)]],
    }), 100);
  }
  function award(name, note) {
    try {
      if (typeof awardMedal === "function") { awardMedal(name, { note }); return name; }
    } catch {}
    (state.medals ||= []).push({ name, note, age: state.age, branch: job() ? job().c : "", ico: name === "Purple Heart" ? "medal-purpleheart" : name === "Silver Star" ? "medal-silverstar" : "medal-bronzestar" });
    return name;
  }
  function promoteNow(after) {
    const j = job();
    if (!j || !j.ladder || (j.rank || 0) + 1 >= j.ladder.length) return false;
    const before = j.rank || 0;
    try {
      if (typeof milRankUp === "function") milRankUp();
    } catch {}
    if ((j.rank || 0) > before) {
      MC().promotions.push({ to: j.t, year: state.birthYear + state.age, age: state.age });
      after.promoted = true;
      return true;
    }
    if ((j.rank || 0) === before) {
      const t = j.ladder[before + 1];
      j.rank = before + 1; j.t = t.t; j.perf = Math.max(45, (j.perf ?? 50) - 10);
      if (typeof t.pay === "number") j.pay = Math.round(t.pay * 1.05);
      MC().promotions.push({ to: j.t, year: state.birthYear + state.age, age: state.age });
      after.promoted = true;
      return true;
    }
    return false;
  }
  function recordOpLog(unit, op, result, ctx, fallen) {
    const mc = MC();
    mc.opsLog.push({ unit: unit.name, t: op.t, year: state.birthYear + state.age, age: state.age, place: op.place, country: op.country, result, mos: ctx && ctx.mos ? ctx.mos.key : null, fallen: fallen || [] });
    if (mc.opsLog.length > 80) mc.opsLog.shift();
  }

  // ------------------------------------------------------------------ squad + record UI
  function openSquad() {
    const unit = currentUnit();
    if (!unit) return notice("Squad", "You are not in a special operations unit.", null, !0);
    const sq = ensureSquad();
    const rows = sq.members.map((m) => [m.status === "dead" ? "✝" : m.status === "wounded" ? "🩹" : "✅", `${m.name} — ${m.role} · loyalty ${m.loyalty}% · ${m.status === "ok" ? "ready" : m.status}`]);
    const mem = MC().memorial;
    const choices = [["Close", () => {}]];
    if (mosKey() === "medic" && sq.members.some((m) => m.status === "wounded")) {
      choices.unshift(["Treat a wounded teammate", () => {
        const w = sq.members.find((m) => m.status === "wounded");
        if (!w) return;
        runMosGame("medic", (res) => {
          if (res.passed) { w.status = "ok"; say(`I treated ${w.name} and got him back on his feet.`); notice("Treated", `${w.name} is back on duty.<br><br>${res.text}`, null, !0); }
          else { say(`I could not get ${w.name} back on duty.`); notice("Still wounded", `${w.name} needs more rest. ${res.text}`, null, !0); }
        });
      }]);
    }
    jCard({
      tag: "Squad", iconSrc: `mil/${unit.icon}.png`, title: `${unit.name} Squad`, close: !0,
      lead: "Your named teammates. Loyalty rises with clean operations and falls with failures. They can be wounded or killed.",
      rows: [...rows, ...(mem.length ? [["Memorial", mem.map((x) => `${x.name} (${x.role}, ${x.op})`).join("; ")]] : [])],
      choices,
    });
  }
  function openRecord() {
    const mc = MC();
    const medals = (state.medals || []).slice(-12).map((m) => (typeof m === "string" ? m : m.name + (m.note ? ` (${m.note})` : ""))).join(", ") || "none";
    const rows = [
      ["Operations", mc.ops],
      ["Medals", medals],
      ["Injuries", mc.injuries.length ? mc.injuries.slice(-8).map((i) => `${i.name} — ${i.op} (age ${i.age})`).join("; ") : "none"],
      ["Promotions", mc.promotions.length ? mc.promotions.slice(-6).map((p) => `${p.to} (age ${p.age})`).join("; ") : "none"],
      ["Memorial", mc.memorial.length ? mc.memorial.map((m) => `${m.name} (${m.role}) — ${m.op}, ${m.year}`).join("; ") : "none"],
    ];
    jCard({ tag: "Service Record", iconSrc: "mil/medal-military.png", title: "Military Service Record", close: !0, lead: "Your operations, medals, injuries, promotions and the teammates you lost.", rows, choices: [["Close", () => {}]] });
  }

  // ------------------------------------------------------------------ menu integration
  const installMenu = () => {
    if (typeof window === "undefined") return;
    const prev = window.openSpecialForces;
    if (typeof prev !== "function" || prev.__milCareerWrapped) return;
    const wrapped = function () {
      prev.apply(this, arguments);
      if (typeof sList === "undefined" || !sList || !isMil()) return;
      // replace core SOF row handlers with our upgraded tryout cards
      const rows = sList.querySelectorAll("[data-sf]");
      rows.forEach((el) => {
        const idx = +el.dataset.sf;
        const c = CORE_UNITS[idx];
        if (!c) return;
        el.onclick = () => {
          if (el.classList.contains("dis")) return;
          const j = job();
          if (j.sf === c.name) return notice(c.name, `You are already a member of the ${c.name}.`, null, !0);
          try { if (typeof play === "function") play("choice"); } catch {}
          coreCard(c);
        };
      });
      const unit = currentUnit();
      if (unit) {
        const chev = typeof CHEV !== "undefined" ? CHEV : "";
        const addRow = (key, img, title, sub, fn) => {
          const row = document.createElement("div");
          row.className = "row logo-row"; row.dataset.milcareer = key;
          row.innerHTML = `<img src="${img}"><div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${chev}`;
          row.onclick = () => { try { play("choice"); } catch {} fn(); };
          sList.prepend(row);
          return row;
        };
        addRow("record", "mil/medal-military.png", "Service Record", `Operations ${MC().ops} · injuries ${MC().injuries.length} · memorial ${MC().memorial.length}`, openRecord);
        addRow("loadout", "mil/x-gun.png", "Mission Loadout", `Bonus +${pct(loadoutBonus())} · ${loadoutInfo().gun ? loadoutInfo().gun.name : "unit rifle"}`, openLoadout);
        addRow("squad", "mil/x-compass.png", "Squad", `${activeSquad().length} teammates · loyalty ${activeSquad().length ? Math.round(activeSquad().reduce((s, m) => s + m.loyalty, 0) / activeSquad().length) : 0}%`, openSquad);
        addRow("board", unit.icon, "Operations Board", `${unit.name} · named operations`, openBoard);
      }
    };
    wrapped.__milCareerWrapped = true;
    window.openSpecialForces = wrapped;
  };
  // If loaded before SFW, install now; SFW will wrap our wrapper. If SFW is already loaded, wrap it now.
  if (typeof window !== "undefined") {
    if (typeof window.openSpecialForces === "function") installMenu();
    else if (document && document.getElementById("ageBtn")) {
      document.getElementById("ageBtn").addEventListener("click", () => setTimeout(installMenu, 0));
    }
  }

  window.FL_MILCAREER = {
    version: 2,
    CORE_UNITS, CORE_OPS, TEMPLATES, PARTS, ENTRY_GAMES, entryGameInfo, runEntryGame,
    currentUnit, typeOf, ensureSquad, activeSquad, squadBonus, woundSquadMember,
    ownedGuns, ownedParts, loadoutInfo, loadoutBonus, openLoadout,
    mosKey, mosPlan, mosGameResult, runMosGame, MOS_META,
    tryoutMeta, runTryout, tryoutSFW, coreCard,
    boardOps, buildCoreOp, buildSfwOp, openBoard, runOp, finishOp, promoteNow, award,
    openSquad, openRecord, openSpecialForces: installMenu, installMenu,
    state: MC,
  };
})();
