/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
// Vampire expansion: bloodlines, active powers, NPC options, nightlife, curse breaking and the yearly event engine.
(() => {
  const C = window.VAMPIRE_CORE;
  if (!C || !window.VAMPIRE) return;
  const { e, I, B, x, n, F, a, o, r, s, l, h, k, C: pcard, A, c, play, say, O, R, D, m, d, u, b, v: newVictim } = C;
  const active = () => C.t();
  const DOTS_HTML = typeof DOTS !== "undefined" ? DOTS : typeof CHEV !== "undefined" ? CHEV : "";
  const BACK_HTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "";
  const listEl = () => document.getElementById("sList") || (typeof sList !== "undefined" ? sList : null);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const amt = (x) => (Array.isArray(x) ? rint(x[0], x[1]) : typeof x === "number" ? x : 0);
  const ageOf = (p) => (p && p.ageOffset != null ? state.age + p.ageOffset : p && typeof p.age === "number" ? p.age : 30);
  const nameOf = (p) => `${(p && p.first) || "Someone"} ${(p && p.last) || ""}`.trim();
  const pronoun = (p) => s(p.g || "m");
  const sayDone = (txt) => {
    try {
      say(txt);
    } catch {}
  };
  const playSnd = (name) => {
    try {
      play(name);
    } catch {}
  };
  const showNotice = (title, text, essBar) => {
    try {
      renderStats();
    } catch {}
    try {
      notice(title, text, null, !0, essBar ? D(e().essence) : "");
    } catch {}
  };

  // ---------------------------------------------------------------- bloodlines
  const BLOODLINES = {
    strigoi: {
      name: "Strigoi",
      icon: a("vampire"),
      passive: "Savage Hunger",
      passiveDesc: "Hunting gives +35% Essence.",
      weakness: "Blind Rage",
      weakDesc: "Each year there is a 12% chance you fly into a rage and gain Notoriety.",
      desc: "The old-world predators. Strigoi are all hunger and violence, and the night bends to their appetite.",
    },
    moroi: {
      name: "Moroi",
      icon: a("council"),
      passive: "Night Scholar",
      passiveDesc: "Active powers recover in 1 year less (minimum 1).",
      weakness: "Frail Flesh",
      weakDesc: "Your powers cost 10% more Essence.",
      desc: "The noble blood-sorcerers. Moroi learn quickly and cast often, but their bodies are not built for war.",
    },
    dhampir: {
      name: "Dhampir",
      icon: a("crossbow"),
      passive: "Daywalker",
      passiveDesc: "Essence drains 40% slower and death comes at half the usual chance. +8% to fight hunters.",
      weakness: "Half-Blood",
      weakDesc: "Notoriety from being seen rises 20% faster.",
      desc: "Born between human and vampire. Dhampir walk in daylight better than most and hate hunters as much as they hate themselves.",
    },
    nosferatu: {
      name: "Nosferatu",
      icon: a("bat"),
      passive: "Shadow Veil",
      passiveDesc: "You gain 30% less Notoriety when seen.",
      weakness: "Hideous",
      weakDesc: "Your powers cost 15% more Essence and humans find you unsettling.",
      desc: "The hidden ones. Nosferatu are master spies and survivors, feared for their looks as much as their fangs.",
    },
    dracul: {
      name: "Dracul",
      icon: a("castle"),
      passive: "Royal Blood",
      passiveDesc: "You can control up to 80 progeny instead of 50.",
      weakness: "Endless Thirst",
      weakDesc: "Essence drains 25% faster every year.",
      desc: "The blood of kings. Dracul command huge courts of progeny, but their thirst never sleeps.",
    },
    malkavian: {
      name: "Malkavian",
      icon: a("curse"),
      passive: "Mad Insight",
      passiveDesc: "Powers cost 10% less Essence and you get +10% to fight hunters.",
      weakness: "Fractured Mind",
      weakDesc: "Each year there is a 12% chance your mind cracks and Happiness drops.",
      desc: "The seers and the mad. Malkavians see what others cannot, and pay for it in sanity.",
    },
  };
  const BL_IDS = ["strigoi", "moroi", "dhampir", "nosferatu", "dracul", "malkavian"];
  const RANKS = [
    [0, "Novice"],
    [3, "Adept"],
    [8, "Elder"],
    [15, "Ancient"],
  ];
  const rankOf = (xp) => {
    let name = "Novice";
    for (const [need, title] of RANKS) if ((xp || 0) >= need) name = title;
    return name;
  };
  const nextRank = (xp) => {
    for (const [need, title] of RANKS) if ((xp || 0) < need) return `${need - (xp || 0)} XP to ${title}`;
    return "Ancient — the bloodline bows to you";
  };
  const BL = (v) => (v && BLOODLINES[v.bloodline]) || BLOODLINES.strigoi;

  // ---------------------------------------------------------------- powers
  const POWERS = {
    bond: {
      id: "bond",
      name: "Blood Bond",
      icon: a("blood"),
      cost: 10,
      cd: 2,
      target: true,
      desc: "Bind a human to you with a drop of your blood. A bonded human feeds you Essence every year and stays loyal.",
      sound: "vHypno",
    },
    dominate: {
      id: "dominate",
      name: "Dominate",
      icon: "emoji/1f441-fe0f.png",
      cost: 12,
      cd: 2,
      target: true,
      desc: "Crush a human's will and force them to obey. They hand over their savings and forget your face.",
      sound: "vHypno",
    },
    fog: {
      id: "fog",
      name: "Fog Form",
      icon: "emoji/1f4a8.png",
      cost: 8,
      cd: 2,
      target: false,
      desc: "Dissolve into mist. You gain a Fog Ward that helps you escape hunters (+25% flee, +5% fight) and lowers Notoriety. Stacks twice.",
      sound: "vBat",
    },
    heal: {
      id: "heal",
      name: "Blood Heal",
      icon: "emoji/26b0-fe0f.png",
      cost: 10,
      cd: 1,
      target: false,
      desc: "Burn Essence to knit your wounds back together. Your Health returns to 100% and your body feels whole again.",
      sound: "vContribute",
    },
    frenzy: {
      id: "frenzy",
      name: "Blood Frenzy",
      icon: a("fangs"),
      cost: 14,
      cd: 3,
      target: false,
      desc: "Unleash the beast for a year: +50% Essence from hunting and +25% to fight hunters. Your Notoriety suffers after.",
      sound: "vHunt",
    },
    necro: {
      id: "necro",
      name: "Necromancy",
      icon: "emoji/1f480.png",
      cost: 15,
      cd: 2,
      target: false,
      desc: "Call the dead. Ask about your death for a Ward, plunder a grave for money, or send a wraith after a hunter.",
      sound: "vEncounter",
    },
  };
  const POWER_IDS = Object.keys(POWERS);
  const costOf = (p, lv) => Math.max(4, p.cost - (lv - 1) * 2);
  const cdOf = (p, v) => Math.max(1, p.cd - (v && v.bloodline === "moroi" ? 1 : 0));

  // ---------------------------------------------------------------- state repair
  const ensureVamp = () => {
    if (!state.vamp || typeof state.vamp !== "object" || Array.isArray(state.vamp)) return null;
    const v = e();
    if (!v) return null;
    if (!v.powers || typeof v.powers !== "object" || Array.isArray(v.powers)) v.powers = {};
    for (const id of Object.keys(v.powers)) {
      const p = v.powers[id];
      if (typeof p === "number") v.powers[id] = { lv: clamp(p, 1, 5), last: -99 };
      else if (!p || typeof p !== "object") delete v.powers[id];
      else {
        p.lv = clamp(Number(p.lv) || 1, 1, 5);
        if (typeof p.last !== "number") p.last = -99;
      }
    }
    if (!Array.isArray(v.relics)) v.relics = [];
    if (!Array.isArray(v.evSeen)) v.evSeen = [];
    if (typeof v.blXp !== "number" || !Number.isFinite(v.blXp)) v.blXp = 0;
    if (typeof v.fogWard !== "number" || !Number.isFinite(v.fogWard)) v.fogWard = 0;
    if (typeof v.frenzy !== "number" || !Number.isFinite(v.frenzy)) v.frenzy = -99;
    if (typeof v.ward !== "number" || !Number.isFinite(v.ward)) v.ward = 0;
    if (!v.powers) v.powers = {};
    if (!BLOODLINES[v.bloodline]) {
      v.bloodline = BL_IDS[rint(0, BL_IDS.length - 1)];
      v.blXp = 0;
      if (typeof v.since === "number" && state.age - v.since > 2)
        sayDone(`My vampire blood has awakened as ${BLOODLINES[v.bloodline].name}.`);
    }
    return v;
  };
  const inheritBloodlines = (v) => {
    if (!v) return;
    for (const p of v.progeny || []) if (p && typeof p === "object" && !BLOODLINES[p.bloodline]) p.bloodline = v.bloodline;
    for (const kid of state.family || [])
      if (kid && kid.vampBaby && !BLOODLINES[kid.bloodline]) kid.bloodline = v.bloodline;
  };
  window.VAMP_BLOODLINE = () => {
    try {
      const v = ensureVamp();
      return v ? v.bloodline : null;
    } catch {
      return null;
    }
  };

  // ---------------------------------------------------------------- modifiers used by vampire.js
  const mods = {
    notMul: () => {
      const v = ensureVamp();
      if (!v) return 1;
      let m = v.bloodline === "nosferatu" ? 0.7 : v.bloodline === "dhampir" ? 1.2 : 1;
      if (!v.lord && !v.curseBroken && v.curse === "Beast Within") m *= 1.15;
      return m;
    },
    costMul: () => {
      const v = ensureVamp();
      if (!v) return 1;
      return v.bloodline === "moroi" ? 1.1 : v.bloodline === "nosferatu" ? 1.15 : v.bloodline === "malkavian" ? 0.9 : 1;
    },
    huntEss: (val) => {
      const v = ensureVamp();
      let base = Number(val) || 0;
      if (!v) return base;
      let m = v.bloodline === "strigoi" ? 1.35 : 1;
      if (v.frenzy >= 0 && state.age - v.frenzy <= 1) m *= 1.5;
      return Math.round(base * m);
    },
    drainMul: () => {
      const v = ensureVamp();
      if (!v) return 1;
      return (v.bloodline === "dhampir" ? 0.6 : 1) * (v.bloodline === "dracul" ? 1.25 : 1);
    },
    huntFight: () => {
      const v = ensureVamp();
      if (!v) return 0;
      let bonus = v.bloodline === "dhampir" ? 0.08 : v.bloodline === "malkavian" ? 0.1 : 0;
      if (v.frenzy >= 0 && state.age - v.frenzy <= 1) bonus += 0.25;
      if (v.fogWard > 0) bonus += 0.05;
      return bonus;
    },
    fleeBonus: () => {
      const v = ensureVamp();
      if (!v) return 0;
      return v.fogWard > 0 ? 0.25 : 0;
    },
    progenyCap: (base) => {
      const v = ensureVamp();
      return v && v.bloodline === "dracul" ? 80 : base;
    },
    deathChanceMul: (base) => {
      const v = ensureVamp();
      if (!v) return base;
      if (v.ward > 0) {
        v.ward -= 1;
        sayDone("A spirit warned me about my death, and I cheated it once more.");
        return 0;
      }
      return v.bloodline === "dhampir" ? 0.5 : base;
    },
  };
  window.VAMP_MODS = mods;

  // ---------------------------------------------------------------- targets & bonds
  const targets = (includeAll) => {
    const out = [];
    const seen = new Set();
    const add = (p, kind) => {
      if (!p || !p.first || p.dead) return;
      if (p.look && p.look.vamp) return;
      if (p.vampire) return;
      if (ageOf(p) < 18) return;
      const key = `${nameOf(p)}|${ageOf(p)}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ p, kind });
    };
    for (const p of (state.friends || []).slice(0, 14)) add(p, "friend");
    for (const p of (state.lovers || []).slice(0, 10)) add(p, "lover");
    if (state.spouse) add(state.spouse, "spouse");
    for (const p of (state.family || []).slice(0, 10)) add(p, "family");
    if (includeAll) {
      for (const p of (state.coworkers || []).slice(0, 8)) add(p, "coworker");
    }
    return out.slice(0, 16);
  };
  const bondedList = () => {
    const out = [];
    const seen = new Set();
    const add = (p) => {
      if (!p || p.dead || !p.vampBond) return;
      if (seen.has(p)) return;
      seen.add(p);
      out.push(p);
    };
    (state.friends || []).forEach(add);
    (state.lovers || []).forEach(add);
    (state.family || []).forEach(add);
    if (state.spouse) add(state.spouse);
    return out;
  };

  // ---------------------------------------------------------------- screens
  const openVampMenu = () => {
    try {
      window.VAMPIRE.openVampire();
    } catch {}
  };
  const prepScreen = (title, back) => {
    const t = typeof sTitle !== "undefined" ? sTitle : document.getElementById("sTitle");
    const sb = typeof sBack !== "undefined" ? sBack : document.getElementById("sBack");
    const list = listEl();
    if (t) t.textContent = title;
    try {
      if (typeof sSub !== "undefined" && sSub) sSub.style.display = "none";
    } catch {}
    if (sb) {
      sb.innerHTML = BACK_HTML;
      sb.onclick = back;
    }
    try {
      screen.classList.add("open");
    } catch {}
    return list;
  };

  function openBloodline() {
    const v = ensureVamp();
    if (!active() || !v) return;
    const list = prepScreen("BLOODLINE", openVampMenu);
    if (!list) return;
    const cur = v.bloodline;
    const b = BL(v);
    list.innerHTML =
      `<div class="row sm dis"><img src="${b.icon}"><div class="t"><b>${b.name} <em>· ${rankOf(v.blXp)}</em></b><div class="rel vnot">Bloodline XP ${v.blXp || 0} · ${nextRank(v.blXp)}</div><span>Passive: ${b.passive} — ${b.passiveDesc}</span></div></div>` +
      `<div class="sec">Known Bloodlines</div>` +
      BL_IDS.map(
        (id) =>
          `<div class="row" data-vbl="${id}"><img src="${BLOODLINES[id].icon}"><div class="t"><b>${BLOODLINES[id].name}${id === cur ? " <em>· Current</em>" : ""}</b><span>${BLOODLINES[id].passive} · Weakness: ${BLOODLINES[id].weakness}</span></div>${DOTS_HTML}</div>`,
      ).join("");
    list.querySelectorAll("[data-vbl]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        openBloodlineDetail(el.getAttribute("data-vbl"));
      };
    });
    list.scrollTop = 0;
    try {
      screen.classList.add("open");
    } catch {}
  }

  function openBloodlineDetail(id) {
    const v = ensureVamp();
    const b = BLOODLINES[id];
    if (!v || !b) return;
    const cur = v.bloodline === id;
    const choices = [];
    if (cur) {
      choices.push([
        "Meditate on your blood (once a year, +2 XP)",
        () => {
          if (O("vblmed")) return showNotice("Already meditated", "You already spent time with your bloodline this year.");
          R("vblmed");
          v.blXp = (v.blXp || 0) + 2;
          sayDone(`I meditated on the blood of the ${b.name} and felt it grow stronger.`);
          showNotice("Bloodline", `You spent the year listening to your blood. <b>${b.name}</b> is now at <b>${v.blXp} XP (${rankOf(v.blXp)})</b>.<br><br>${nextRank(v.blXp)}.`);
        },
      ]);
    } else {
      choices.push([
        "Embrace this bloodline (60% Essence)",
        () => {
          if (O("vblswitch")) return showNotice("Not yet", "You can only attempt to change bloodline once a year.");
          if (!I(60, `embrace the ${b.name} bloodline`)) return;
          R("vblswitch");
          const odds = 0.62;
          if (chance(odds)) {
            v.bloodline = id;
            v.blXp = 0;
            x(5);
            playSnd("vLifted");
            sayDone(`I embraced the ${b.name} bloodline.`);
            openBloodline();
            showNotice(
              "Bloodline reborn",
              `The old blood drained from your veins and was replaced by something older. You are now <b>${b.name}</b>.<br><br>Passive: ${b.passive}. Weakness: ${b.weakness}.`,
            );
          } else {
            x(8);
            state.stats.Health = Math.max(0, state.stats.Health - rint(8, 16));
            playSnd("vCurse");
            sayDone(`The ritual to embrace the ${b.name} bloodline failed.`);
            openBloodline();
            showNotice("The blood rejected you", `Your body convulsed and the ritual collapsed. You lost the Essence and people heard the screaming. Notoriety and Health took a hit.`);
          }
        },
      ]);
    }
    F({
      iconSrc: b.icon,
      title: b.name,
      close: !0,
      lead: `${b.desc}<br><br><b>Passive — ${b.passive}:</b> ${b.passiveDesc}<br><b>Weakness — ${b.weakness}:</b> ${b.weakDesc}`,
      rows: [
        ["Rank", cur ? rankOf(v.blXp) : "Not your bloodline"],
        ["Passive", b.passive],
        ["Weakness", b.weakness],
      ],
      choices,
    });
  }

  function openPowers() {
    const v = ensureVamp();
    if (!active() || !v) return;
    const list = prepScreen("VAMPIRE POWERS", openVampMenu);
    if (!list) return;
    const rows = POWER_IDS.map((id) => {
      const p = POWERS[id];
      const st = v.powers[id];
      const lv = st ? st.lv : 0;
      const cd = cdOf(p, v);
      const ready = lv > 0 && state.age - (st.last || -99) >= cd;
      const status = lv < 1 ? `Locked · 10% Essence to learn` : `Lv ${lv}/5 · ${costOf(p, lv)}% Essence · ${ready ? "Ready" : `Recovers in ${Math.max(1, cd - (state.age - st.last))} year(s)`}`;
      return `<div class="row${lv > 0 ? "" : ""}" data-vp2="${id}"><img src="${p.icon}"><div class="t"><b>${p.name}${lv > 0 ? ` <em>· Lv ${lv}/5</em>` : ""}</b><span>${status} — ${p.desc.split(".")[0]}.</span></div>${DOTS_HTML}</div>`;
    }).join("");
    list.innerHTML =
      `<div class="row sm dis"><img src="${a("blood")}"><div class="t"><b>Blood Powers</b><span>Learn powers with Essence, master them to level 5, then use them once every few years. Each use costs Essence and a small amount of rest.</span></div></div>` +
      `<div class="sec">Active Powers</div>` +
      rows;
    list.querySelectorAll("[data-vp2]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        openPowerDetail(el.getAttribute("data-vp2"));
      };
    });
    list.scrollTop = 0;
    try {
      screen.classList.add("open");
    } catch {}
  }

  function openPowerDetail(id) {
    const v = ensureVamp();
    const p = POWERS[id];
    if (!v || !p) return;
    const st = v.powers[id];
    const lv = st ? st.lv : 0;
    const choices = [];
    if (lv < 1) {
      choices.push([
        "Learn this power (10% Essence)",
        () => {
          if (!I(10, `learn ${p.name}`)) return;
          v.powers[id] = { lv: 1, last: -99 };
          playSnd("vEncounter");
          sayDone(`I learned the vampire power ${p.name}.`);
          openPowers();
          showNotice("New power", `You can now use <b>${p.name}</b>.<br><br>${p.desc}`);
        },
      ]);
    } else {
      const ready = state.age - (st.last || -99) >= cdOf(p, v);
      choices.push([
        ready ? `Use (${costOf(p, lv)}% Essence)` : `Recovering (${Math.max(1, cdOf(p, v) - (state.age - st.last))} year(s))`,
        () => {
          if (!ready) return showNotice("Not ready", `${p.name} needs time to recover.`);
          preparePower(id);
        },
      ]);
      if (lv < 5) {
        const upCost = 10 + lv * 10;
        choices.push([
          `Upgrade to Lv ${lv + 1} (${upCost}% Essence)`,
          () => {
            if (!I(upCost, `upgrade ${p.name}`)) return;
            st.lv = Math.min(5, lv + 1);
            v.blXp = (v.blXp || 0) + 1;
            playSnd("vContribute");
            sayDone(`I mastered ${p.name} to level ${st.lv}.`);
            openPowers();
            showNotice("Power upgraded", `<b>${p.name}</b> is now level <b>${st.lv}</b>. Its Essence cost drops and its success chance rises.`);
          },
        ]);
      }
    }
    F({
      iconSrc: p.icon,
      title: p.name,
      close: !0,
      lead: `${p.desc}<br><br>Cooldown: ${cdOf(p, v)} year(s). Higher levels cost less and succeed more often.`,
      rows: [
        ["Level", lv ? `${lv}/5` : "Not learned"],
        ["Essence Cost", lv ? `${costOf(p, lv)}%` : "10% to learn"],
        ["Cooldown", `${cdOf(p, v)} year(s)`],
      ],
      choices,
    });
  }

  function preparePower(id) {
    const v = ensureVamp();
    const p = POWERS[id];
    if (!active() || !v || !p) return;
    const st = v.powers[id];
    if (!st || st.lv < 1) return showNotice(p.name, "You haven't learned this power yet.");
    if (state.age - (st.last || -99) < cdOf(p, v))
      return showNotice("Not ready", `${p.name} is still recovering.`);
    if (p.target) return openTargetPicker(id);
    if (!I(costOf(p, st.lv), `use ${p.name}`)) return;
    runPower(id, null);
  }

  function openTargetPicker(id) {
    const v = ensureVamp();
    const p = POWERS[id];
    if (!v || !p) return;
    const list = prepScreen(p.name.toUpperCase(), openPowers);
    if (!list) return;
    const people = targets();
    if (!people.length) {
      list.innerHTML = `<div class="sec">No humans available</div><div class="row sm dis"><img src="${p.icon}"><div class="t"><b>No one to use ${p.name} on</b><span>Make some human friends, lovers or family first.</span></div></div>`;
      return;
    }
    list.innerHTML =
      `<div class="sec">Choose a human for ${p.name}</div>` +
      people
        .map(
          (t, i) =>
            `<div class="row" data-vt="${i}"><img src="${a("fangs")}"><div class="t"><b>${nameOf(t.p)} <em>(${ageOf(t.p)}, ${t.kind})</em></b>${typeof t.p.rel === "number" ? `<div class="rel"><i><u style="width:${clamp(t.p.rel, 3, 100)}%"></u></i></div>` : `<span>${p.desc.split(".")[0]}.</span>`}</div>${DOTS_HTML}</div>`,
        )
        .join("");
    list.querySelectorAll("[data-vt]").forEach((el) => {
      el.onclick = () => {
        const choice = people[+el.getAttribute("data-vt")];
        if (!choice) return;
        playSnd("choice");
        const st = v.powers[id];
        if (!st || st.lv < 1) return;
        if (!I(costOf(p, st.lv), `use ${p.name}`)) return;
        runPower(id, choice.p);
      };
    });
    list.scrollTop = 0;
  }

  function runPower(id, target) {
    const v = ensureVamp();
    const p = POWERS[id];
    if (!v || !p) return;
    const st = v.powers[id];
    if (!st) return;
    st.last = state.age;
    v.blXp = (v.blXp || 0) + 1;
    playSnd(p.sound || "vHypno");
    const lv = st.lv;
    const who = target ? nameOf(target) : "";
    if (id === "fog") {
      v.fogWard = Math.min(2, (v.fogWard || 0) + 1);
      x(-rint(3, 8));
      sayDone("I dissolved into mist and slipped through the night.");
      openPowers();
      showNotice("Fog Form", `Your body turns to cold mist. You now have <b>Fog Ward ×${v.fogWard}</b>: +25% to flee hunters and +5% to fight them while it lasts.<br><br>Notoriety dropped.`, true);
      return;
    }
    if (id === "frenzy") {
      v.frenzy = state.age;
      x(2);
      sayDone("I let the beast out. The night will remember.");
      openPowers();
      showNotice("Blood Frenzy", `Your gums ache and your vision turns red. For the next year you gain <b>+50% Essence from hunting</b> and <b>+25% to fight hunters</b>.<br><br>The frenzy will leave Notoriety behind.`, true);
      return;
    }
    if (id === "heal") {
      state.stats.Health = 100;
      state.stats.Happiness = clamp((state.stats.Happiness || 0) + 3, 0, 100);
      sayDone("I burned Essence to heal my wounds.");
      openPowers();
      showNotice("Blood Heal", "Your wounds close and your body feels whole again. <b>Health 100%</b>.", true);
      return;
    }
    if (id === "necro") {
      F({
        iconSrc: p.icon,
        title: "Necromancy",
        close: !0,
        lead: "The dead gather around you, waiting for a command. What do you ask of them?",
        bars: [
          ["Essence", v.essence, o],
          ["Notoriety", v.notoriety, r],
        ],
        choices: [
          [
            "Ask about your death",
            () => {
              v.ward = Math.min(3, (v.ward || 0) + 1);
              sayDone("I asked the dead about my death, and they gave me a warning.");
              showNotice("A warning from beyond", `The spirits whisper how you will die. You gain <b>Death Ward ×${v.ward}</b>: the next time death comes for you, it misses.`, true);
            },
          ],
          [
            "Plunder an old grave",
            () => {
              const gain = 200 * rint(5, 45);
              state.money += gain;
              x(3);
              sayDone(`I sent the dead to plunder a grave and they brought me ${usd(gain)}.`);
              showNotice("Grave gold", `Cold hands push a rotting chest into your arms. You sold what was inside for <b>${usd(gain)}</b>.<br><br>Notoriety +3.`, true);
            },
          ],
          [
            "Send a wraith after a hunter",
            () => {
              const drop = rint(8, 16);
              x(-drop);
              sayDone("I sent a wraith to haunt the hunters who follow me.");
              showNotice("Wraith sent", `A hunter wakes screaming every night, and the hunters' network loses your trail. <b>Notoriety −${drop}%</b>.`, true);
            },
          ],
        ],
      });
      return;
    }
    // target powers: bond / dominate
    if (!target) return;
    const lvBonus = lv * 0.08;
    if (id === "bond") {
      const odds = clamp(0.42 + lvBonus - ((target.smarts || 50) > 80 ? 0.1 : 0), 0.1, 0.95);
      if (chance(odds)) {
        target.vampBond = { lv, since: state.age };
        target.rel = clamp((target.rel || 50) + rint(5, 12), 0, 100);
        sayDone(`I bound ${who} to my blood.`);
        openPowers();
        showNotice("Blood Bond", `${who} drinks a drop of your blood and their eyes glaze over. They are now <b>blood-bound</b> to you: they will feed you Essence every year and stay loyal.`, true);
      } else {
        target.rel = Math.max(0, (target.rel || 50) - rint(6, 14));
        x(4);
        sayDone(`I tried to bind ${who} to my blood, but they fought it.`);
        openPowers();
        showNotice("Bond failed", `${who} gagged and spat out your blood. They are scared and suspicious now. <b>Relationship and Notoriety took a hit.</b>`, true);
      }
      return;
    }
    if (id === "dominate") {
      const odds = clamp(0.45 + lvBonus - ((target.smarts || 50) > 75 ? 0.12 : 0) + (v.bloodline === "moroi" ? 0.08 : 0), 0.1, 0.95);
      if (chance(odds)) {
        const gain = 50 * rint(10, 80) * Math.min(2, lv);
        state.money += gain;
        if (typeof target.rel === "number") target.rel = Math.max(0, target.rel - rint(2, 6));
        x(2);
        sayDone(`I dominated ${who} and emptied their bank account.`);
        openPowers();
        showNotice("Dominate", `${who} moves like a puppet and hands over <b>${usd(gain)}</b>. You wipe the memory from their mind.<br><br>Notoriety +2.`, true);
      } else {
        if (typeof target.rel === "number") target.rel = Math.max(0, target.rel - rint(8, 16));
        x(6);
        sayDone(`I tried to dominate ${who}, but they broke free.`);
        openPowers();
        showNotice("Resisted", `${who} screamed your name in public and ran. People are asking questions about you.<br><br><b>Notoriety +6, relationship damaged.</b>`, true);
      }
    }
  }

  function openNight() {
    const v = ensureVamp();
    if (!active() || !v) return;
    const list = prepScreen("NIGHTLIFE", openVampMenu);
    if (!list) return;
    const NIGHT = [
      { id: "morgue", icon: a("blood"), title: "Morgue Run", desc: "Bribe a mortician for fresh blood ($350)" },
      { id: "woods", icon: a("deer"), title: "Hunt in the Woods", desc: "Feed on animals. Slow, but nobody notices" },
      { id: "forge", icon: "emoji/1f4dc.png", title: "Forge a New Identity", desc: "Burn your paper trail and lower Notoriety ($1,500)" },
      { id: "drive", icon: "emoji/1f91d.png", title: "Organize a Blood Drive", desc: "A public charity that secretly feeds you ($800)" },
      { id: "informant", icon: "emoji/1f4b0.png", title: "Bribe a Hunter Informant", desc: "Pay for hunter routes and lookouts ($3,000)" },
      { id: "market", icon: "emoji/1f52e.png", title: "Night Market Elixir", desc: "Buy a mysterious vial from a hooded dealer ($1,200)" },
    ];
    list.innerHTML =
      `<div class="row sm dis"><img src="${a("bat")}"><div class="t"><b>Nightlife</b><span>Small jobs and schemes for a vampire who needs to stay hidden. Each costs or gives something, and each can go wrong.</span></div></div>` +
      `<div class="sec">Nightly Options</div>` +
      NIGHT.map((n) => `<div class="row" data-vn="${n.id}"><img src="${n.icon}"><div class="t"><b>${n.title}${O("vn_" + n.id) ? " <em>· Done this year</em>" : ""}</b><span>${n.desc}</span></div>${DOTS_HTML}</div>`).join("");
    list.querySelectorAll("[data-vn]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        nightAction(el.getAttribute("data-vn"));
      };
    });
    list.scrollTop = 0;
    try {
      screen.classList.add("open");
    } catch {}
  }

  function pay(cost) {
    if (state.money < cost) {
      showNotice("Not enough money", `You need ${usd(cost)} for that.`);
      return false;
    }
    state.money -= cost;
    return true;
  }

  function nightAction(id) {
    const v = ensureVamp();
    if (!active() || !v) return;
    if (O("vn_" + id)) return showNotice("Not again", "You already did that this year.");
    R("vn_" + id);
    if (id === "morgue") {
      if (!pay(350)) return;
      if (chance(0.85)) {
        const g = rint(8, 16);
        B(g);
        sayDone("I paid a mortician for a bag of fresh blood.");
        openNight();
        showNotice("Morgue Run", `The mortician hands you a cold bag behind the morgue. <b>Essence +${g}%</b>.`, true);
      } else {
        x(rint(4, 8));
        sayDone("A guard caught me bribing a mortician.");
        openNight();
        showNotice("Caught", `The mortician's boss walked in and called the police. You got nothing and your face is now on a security tape. <b>Notoriety +.</b>`, true);
      }
      return;
    }
    if (id === "woods") {
      const g = rint(3, 7);
      B(g);
      sayDone("I hunted animals in the woods all night.");
      openNight();
      showNotice("Woods", `Deer blood tastes like dirt, but it fills the ache. <b>Essence +${g}%</b>. No one saw you.`, true);
      return;
    }
    if (id === "forge") {
      if (!pay(1500)) return;
      if (chance(0.88)) {
        const drop = rint(10, 18);
        x(-drop);
        sayDone("I paid a forger for a new identity.");
        openNight();
        showNotice("New identity", `New passport, new name, new paper trail. You feel the city forget your face. <b>Notoriety −${drop}%</b>.`, true);
      } else {
        x(rint(5, 9));
        sayDone("My forger sold me out.");
        openNight();
        showNotice("Scammed", `The forger took your money and sold your description to the press. <b>Notoriety +.</b>`, true);
      }
      return;
    }
    if (id === "drive") {
      if (!pay(800)) return;
      const g = rint(10, 20);
      B(g);
      state.stats.Happiness = clamp((state.stats.Happiness || 0) + rint(3, 7), 0, 100);
      if (chance(0.2)) {
        x(rint(4, 8));
        sayDone("I organized a blood drive, but a nurse saw me drinking from a bag.");
        openNight();
        showNotice("Blood drive", `You collected bags for the sick and drank a few in the back room. A nurse got suspicious. <b>Essence +${g}%, Notoriety +.</b>`, true);
      } else {
        sayDone("I organized a blood drive and skimmed the best bags.");
        openNight();
        showNotice("Blood drive", `The town thanks you for your charity. You thank them for the blood. <b>Essence +${g}% and Happiness +.</b>`, true);
      }
      return;
    }
    if (id === "informant") {
      if (!pay(3000)) return;
      if (chance(0.72)) {
        const drop = rint(8, 15);
        x(-drop);
        sayDone("I paid an informant to keep hunters off my trail.");
        openNight();
        showNotice("Informant paid", `The hunter network reroutes away from your neighbourhood. <b>Notoriety −${drop}%</b>.`, true);
      } else {
        x(rint(4, 8));
        sayDone("The hunter informant took my bribe and laughed.");
        openNight();
        showNotice("Double cross", `The informant took your money and told the hunters where you sleep. <b>Notoriety +.</b>`, true);
      }
      return;
    }
    if (id === "market") {
      if (!pay(1200)) return;
      const roll = Math.random();
      if (roll < 0.5) {
        const g = rint(14, 26);
        B(g);
        sayDone("I drank a mysterious elixir from the night market.");
        openNight();
        showNotice("Night market", `It tastes like iron and lightning. <b>Essence +${g}%</b>.`, true);
      } else if (roll < 0.8) {
        state.stats.Health = Math.max(0, state.stats.Health - rint(8, 16));
        x(2);
        sayDone("The night market elixir was poison.");
        openNight();
        showNotice("Poisoned", `You vomit black bile for a week. <b>Health −, Notoriety +2.</b>`, true);
      } else {
        v.ward = Math.min(3, (v.ward || 0) + 1);
        sayDone("The hooded dealer sold me an ancient vial.");
        openNight();
        showNotice("Ancient vial", `Inside the vial is something old and aware. Drinking it gives you a <b>Death Ward</b>: death misses you once.`, true);
      }
    }
  }

  function openCurseCard() {
    const v = ensureVamp();
    if (!active() || !v) return;
    const broken = !!(v.lord || v.curseBroken);
    const cur = broken ? "None" : v.curse;
    const desc = broken ? "No curse weighs on you anymore." : d[cur] || "An unknown curse.";
    const choices = [];
    if (!broken) {
      choices.push([
        "Feed the curse (once a year)",
        () => {
          if (O("vfeedcurse")) return showNotice("Not again", "You already fed the curse this year.");
          R("vfeedcurse");
          const g = rint(10, 18);
          B(g);
          x(rint(3, 7));
          sayDone("I gave in to my curse and drank deeply.");
          showNotice("The curse feasts", `You lean into the dark thing inside you. It rewards you with power and punishes you with attention. <b>Essence +${g}%, Notoriety +.</b>`, true);
        },
      ]);
      choices.push([
        "Unbinding Ritual (40% Essence, 30% chance)",
        () => {
          if (O("vunbind")) return showNotice("Not yet", "You can only attempt the Unbinding Ritual once a year.");
          if (!I(40, "perform the unbinding ritual")) return;
          R("vunbind");
          const odds = 0.3 + Math.min(0.3, (v.relics || []).length * 0.12);
          if (chance(odds)) {
            v.curseBroken = true;
            v.oldCurse = cur;
            v.curse = "None";
            playSnd("vLifted");
            sayDone("I broke my blood curse with an unbinding ritual.");
            showNotice("Curse broken", `The curse (<b>${cur}</b>) tears loose from your soul and burns away. You are free of it — without needing to become a Vampire Lord.`);
          } else {
            x(6);
            state.stats.Health = Math.max(0, state.stats.Health - rint(6, 12));
            playSnd("vCurse");
            sayDone("The unbinding ritual failed and the curse fought back.");
            showNotice("Backlash", `The curse digs its claws in deeper. <b>Notoriety +6, Health −.</b> You need more relics to raise your chances.`);
          }
        },
      ]);
    } else {
      choices.push([
        "Close",
        () => {
          sayDone("I have no curse left to fight.");
        },
      ]);
    }
    F({
      iconSrc: a("curse"),
      title: "Blood Curse",
      close: !0,
      lead: broken
        ? `Your blood curse has been lifted${v.oldCurse ? ` (it was <b>${v.oldCurse}</b>)` : ""}. You are free.`
        : `Your blood curse is <b>${cur}</b>: ${desc}.<br><br>You can endure it until you become a Vampire Lord, or attempt the Unbinding Ritual to break it early${(v.relics || []).length ? ` (relics owned: ${v.relics.length})` : ""}.`,
      bars: [
        ["Essence", v.essence, o],
        ["Notoriety", v.notoriety, r],
      ],
      choices,
    });
  }

  // ---------------------------------------------------------------- NPC options (relationships, friends, lovers, children)
  function npcCard(npc, ctx) {
    const v = ensureVamp();
    if (!v || !npc) return;
    const age = ctx && ctx.age != null ? ctx.age : ageOf(npc);
    const who = nameOf(npc);
    const pr = pronoun(npc);
    const he = pr.he,
      him = pr.him,
      his = pr.his,
      He = pr.He;
    const choices = [
      [
        `Drink from ${him}`,
        () => {
          if (npc.health != null && typeof npc.health === "number") npc.health = Math.max(0, npc.health - rint(6, 16));
          const g = rint(6, 14);
          B(g);
          if (typeof npc.rel === "number") npc.rel = Math.max(0, npc.rel - rint(2, 7));
          let extra = "";
          if (chance(0.14)) {
            x(4);
            extra = ` ${He} woke up dizzy with two marks on ${his} neck and told everyone about the pale stranger. <b>Notoriety +4%.</b>`;
          }
          sayDone(`I drank from ${who}.`);
          showNotice("Feeding", `You pull ${who} into the dark and drink quietly. <b>Essence +${g}%</b>.${extra}`, true);
        },
      ],
      [
        `Hypnotize ${him} (${C.L(5)}% Essence)`,
        () => {
          if (!I(5, `hypnotize ${who}`)) return;
          const odds = clamp(0.6 - (C.S("Weak Thrall") ? 0.25 : 0) + (v.bloodline === "moroi" ? 0.1 : 0), 0.1, 0.95);
          if (chance(odds)) {
            if (typeof npc.rel === "number") npc.rel = Math.min(100, npc.rel + rint(3, 8));
            x(-rint(0, 3));
            playSnd("vHypno");
            sayDone(`I hypnotized ${who} to forget the bite.`);
            showNotice("Mind wiped", `${who} blinks, smiles, and remembers nothing about the fangs. ${He} trusts you even more now.`);
          } else {
            if (typeof npc.rel === "number") npc.rel = Math.max(0, npc.rel - rint(6, 12));
            x(rint(3, 6));
            sayDone(`I failed to hypnotize ${who}.`);
            showNotice("Resisted", `${who} pushed you away and stared at your teeth. ${He} knows something is wrong with you. <b>Relationship −, Notoriety +.</b>`, true);
          }
        },
      ],
      [
        `Blood Bond ${him}`,
        () => {
          const st = v.powers.bond;
          if (!st || st.lv < 1) return showNotice("Locked", "Learn the <b>Blood Bond</b> power in the Vampire Powers menu first.");
          if (state.age - (st.last || -99) < cdOf(POWERS.bond, v)) return showNotice("Not ready", "Blood Bond is still recovering.");
          if (!I(costOf(POWERS.bond, st.lv), "use Blood Bond")) return;
          st.last = state.age;
          v.blXp = (v.blXp || 0) + 1;
          const odds = clamp(0.42 + st.lv * 0.08 - ((npc.smarts || 50) > 80 ? 0.1 : 0), 0.1, 0.95);
          if (chance(odds)) {
            npc.vampBond = { lv: st.lv, since: state.age };
            if (typeof npc.rel === "number") npc.rel = Math.min(100, npc.rel + rint(5, 12));
            playSnd("vHypno");
            sayDone(`I bound ${who} to my blood.`);
            showNotice("Blood Bond", `${who} drinks a drop of your blood and becomes <b>blood-bound</b>. ${He} will feed you Essence every year.`);
          } else {
            if (typeof npc.rel === "number") npc.rel = Math.max(0, npc.rel - rint(6, 14));
            x(4);
            sayDone(`I tried to bind ${who}, but ${he} fought it.`);
            showNotice("Bond failed", `${who} spat out your blood and backed away. <b>Relationship −, Notoriety +4%.</b>`, true);
          }
        },
      ],
      [
        `Turn ${him} into a vampire (${C.L(12)}% Essence)`,
        () => {
          if (age < 18) return showNotice("Too young", `${who} is too young to be turned.`);
          if (npc.look && npc.look.vamp) return showNotice("Already a vampire", `${who} already carries the blood.`);
          if (v.progeny.length >= C.VM("progenyCap", 50)) return showNotice("Bloodline full", "You cannot control more progeny.");
          if (!I(12, `turn ${who}`)) return;
          const odds = clamp(0.62 + (v.bloodline === "dracul" ? 0.1 : 0) - ((npc.health != null ? npc.health : 60) < 30 ? 0.15 : 0), 0.15, 0.95);
          if (chance(odds)) {
            npc.look = { ...(npc.look || {}), vamp: !0 };
            npc.vampire = true;
            npc.vampBond = null;
            delete npc.vampBond;
            if (npc.health != null) npc.health = 100;
            const prog = {
              first: npc.first,
              last: npc.last,
              g: npc.g,
              off: age - state.age,
              look: { ...(npc.look || {}), vamp: !0 },
              rel: rint(40, 70),
              turned: state.age,
              curse: v.curse,
              power: any(Object.keys(m)),
              form: any(u),
              bloodline: v.bloodline,
              sex: npc.sex || "Straight",
              looks: npc.looks || rint(40, 90),
              smarts: npc.smarts || rint(40, 90),
              health: 100,
              job: "Vampire",
              vampNpc: true,
            };
            v.progeny.push(prog);
            v.converted = (v.converted || 0) + 1;
            x(rint(2, 5));
            playSnd("vConvert");
            sayDone(`I turned ${who} into a vampire.`);
            showNotice("New progeny", `${who} dies in your arms and wakes with red eyes. ${He} is now a <b>${BL(v).name}</b> vampire in your progeny.`);
          } else {
            if (typeof npc.rel === "number") npc.rel = Math.max(0, npc.rel - rint(10, 20));
            x(rint(3, 7));
            sayDone(`${who} rejected the bite and ran.`);
            showNotice("The blood didn't take", `${who} thrashed free and fled, bleeding and screaming. <b>Relationship −, Notoriety +.</b>`, true);
          }
        },
      ],
    ];
    F({
      person: { name: who, look: npc.look, g: npc.g, age, mood: "happy" },
      iconSrc: a("fangs"),
      title: "Vampire Options",
      close: !0,
      lead: `${who} thinks you are human.<br><br>What will you do to ${him}?`,
      rows: [
        ["Name", who],
        ["Age", age],
        ["Relationship", typeof npc.rel === "number" ? `${Math.round(npc.rel)}%` : "Unknown"],
      ],
      bars: [
        ["Your Essence", v.essence, o],
        ["Your Notoriety", v.notoriety, r],
      ],
      choices,
    });
  }
  const prevBind = typeof bindRelActs === "function" ? bindRelActs : window.bindRelActs;
  if (typeof prevBind === "function") {
    const wrapped = function (npc, meta, reopen, actions) {
      prevBind.apply(this, arguments);
      try {
        if (!active() || state.dead || !npc || !npc.look) return;
        const age = meta && meta.age != null ? meta.age : ageOf(npc);
        if (age < 18 || (npc.look && npc.look.vamp) || npc.vampire) return;
        const list = listEl();
        if (!list || list.querySelector("[data-vnpc]")) return;
        const row = document.createElement("div");
        row.className = "row sm";
        row.setAttribute("data-vnpc", "1");
        row.innerHTML = `<img src="${a("fangs")}"><div class="t"><b>Vampire Options</b><span>Drink from, hypnotize, bond or turn ${nameOf(npc)}</span></div>${DOTS_HTML}`;
        const section = list.querySelector(".sec");
        if (section) section.insertAdjacentElement("afterend", row);
        else list.appendChild(row);
        row.onclick = () => {
          playSnd("choice");
          npcCard(npc, { age, reopen, role: meta && meta.role });
        };
      } catch (err) {
        console.warn("[vampire-expansion] npc row", err);
      }
    };
    try {
      bindRelActs = wrapped;
    } catch {}
    window.bindRelActs = wrapped;
  }

  // ---------------------------------------------------------------- events
  const applyFx = (fx) => {
    if (!fx) return;
    const v = ensureVamp();
    if (v) {
      if (fx.e != null) B(amt(fx.e));
      if (fx.n != null) x(amt(fx.n));
      if (fx.h != null) state.stats.Health = Math.max(0, Math.min(100, (state.stats.Health || 100) + amt(fx.h)));
      if (fx.ha != null) state.stats.Happiness = Math.max(0, Math.min(100, (state.stats.Happiness || 70) + amt(fx.ha)));
      if (fx.bl != null) v.blXp = (v.blXp || 0) + amt(fx.bl);
      if (fx.ward != null) v.ward = Math.min(3, (v.ward || 0) + amt(fx.ward));
      if (fx.relic != null && amt(fx.relic) > 0) v.relics.push(`relic_${state.age}_${Math.random().toString(36).slice(2, 7)}`);
      if (fx.fog != null) v.fogWard = Math.min(2, (v.fogWard || 0) + amt(fx.fog));
      if (fx.frenzy) v.frenzy = state.age;
    }
    if (fx.m != null) state.money = Math.max(0, state.money + amt(fx.m));
    if (fx.hunter) {
      setTimeout(() => {
        try {
          if (!state.dead && active() && window.VAMPIRE && typeof window.VAMPIRE.hunterCard === "function")
            window.VAMPIRE.hunterCard("The night is not done with you yet.");
        } catch {}
      }, 500);
    }
    if (fx.arrest) {
      try {
        if (typeof arrest === "function") arrest(fx.arrest);
      } catch {}
    }
    const cs = state.cult;
    if (cs && cs.on) {
      if (fx.cl != null) cs.loyalty = clamp((cs.loyalty || 0) + amt(fx.cl), 0, 100);
      if (fx.cf != null) cs.followers = Math.max(0, (cs.followers || 0) + amt(fx.cf));
      if (fx.cm != null && Array.isArray(cs.communards) && cs.communards.length) {
        const mbr = cs.communards[rint(0, cs.communards.length - 1)];
        if (mbr) mbr.loyalty = clamp((mbr.loyalty || 60) + amt(fx.cm), 0, 100);
      }
    }
  };

  function eventReq(req) {
    if (!req || req === "day") return true;
    const v = ensureVamp();
    if (!active() || !v) return false;
    const i = req.indexOf(":");
    const key = i < 0 ? req : req.slice(0, i);
    const val = i < 0 ? "" : req.slice(i + 1);
    switch (key) {
      case "bl":
        return v.bloodline === val;
      case "pow":
        return !!(v.powers[val] && v.powers[val].lv >= 1);
      case "curse":
        return !v.lord && !v.curseBroken && v.curse === val;
      case "npc":
        return targets(true).length > 0;
      case "hunter":
        return (v.notoriety || 0) >= 15;
      case "baby":
        return (state.family || []).some((kid) => kid && kid.vampBaby);
      case "cult":
        return !!(state.cult && state.cult.on && (state.cult.followers || 0) >= 1);
      default:
        return true;
    }
  }

  function pickEvent() {
    const all = Array.isArray(window.VAMPIRE_EVENTS) ? window.VAMPIRE_EVENTS : [];
    const v = ensureVamp();
    if (!all.length || !v) return null;
    const pool = all.filter((ev) => ev && ev.opts && ev.opts.length && eventReq(ev.req));
    if (!pool.length) return null;
    const seen = v.evSeen || (v.evSeen = []);
    let fresh = pool.filter((ev) => !seen.includes(ev.id));
    if (!fresh.length) fresh = pool;
    const weights = fresh.map((ev) => (ev.req === "day" || !ev.req ? 1 : 1.7));
    let total = 0;
    for (const w of weights) total += w;
    let roll = Math.random() * total;
    let chosen = fresh[0];
    for (let i = 0; i < fresh.length; i++) {
      roll -= weights[i];
      if (roll <= 0) {
        chosen = fresh[i];
        break;
      }
    }
    seen.push(chosen.id);
    if (seen.length > 18) seen.splice(0, seen.length - 18);
    return chosen;
  }

  function resolveOption(ev, idx) {
    const op = ev.opts[idx];
    if (!op) return;
    const o = op[3] || {};
    const good = o.p == null ? true : chance(o.p);
    const text = good ? op[1] : op[2] || "It goes wrong.";
    const fx = good ? o.s : o.f;
    try {
      applyFx(fx);
    } catch (err) {
      console.warn("[vampire-expansion] event fx", err);
    }
    const v = ensureVamp();
    showNotice(ev.title, text, !!(fx && (fx.e != null || fx.h != null)));
    if (fx && fx.hunter && !(fx.arrest)) {
      // hunter card is triggered by applyFx via timer
    }
    if (v) v.blXp = (v.blXp || 0) + 0;
  }

  function showEvent(ev) {
    if (!ev || !active() || state.dead) return;
    const v = ensureVamp();
    F({
      iconSrc: ev.icon || a("bat"),
      title: ev.title,
      lead: ev.lead,
      bars:
        ev.bar && v
          ? [
              ["Essence", v.essence, o],
              ["Notoriety", v.notoriety, r],
            ]
          : [],
      choices: ev.opts.map((op, i) => [op[0], () => resolveOption(ev, i)]),
    });
  }

  // ---------------------------------------------------------------- annual tick
  function tick() {
    if (!active() || state.dead) return;
    const v = ensureVamp();
    if (!v) return;
    inheritBloodlines(v);
    v.blXp = (v.blXp || 0) + 1;
    const blId = v.bloodline;
    if (blId === "strigoi" && chance(0.12)) {
      x(rint(5, 10));
      sayDone("My Strigoi rage boiled over in public this year.");
    }
    if (blId === "malkavian" && chance(0.12)) {
      state.stats.Happiness = Math.max(0, (state.stats.Happiness || 70) - rint(4, 10));
      sayDone("The voices in my head kept me awake all year.");
    }
    const bonded = bondedList();
    if (bonded.length) {
      const gain = Math.min(18, bonded.length * 4 + rint(1, 3));
      B(gain);
      for (const p of bonded) if (typeof p.rel === "number") p.rel = Math.min(100, p.rel + rint(1, 4));
      sayDone(`My blood-bound thralls fed me ${gain}% Essence this year.`);
    }
    if (!v.lord && !v.curseBroken) {
      if (v.curse === "Sunbound" && (!v.used || v.used.coffin !== state.age)) {
        state.stats.Health = Math.max(0, (state.stats.Health || 100) - rint(6, 12));
        sayDone("The sun burned me all year because I did not rest in my coffin.");
      }
      if (v.curse === "Sanguine Addiction" && (v.essence || 0) < 45) {
        state.stats.Health = Math.max(0, (state.stats.Health || 100) - rint(6, 10));
        sayDone("My blood addiction gnawed at me all year.");
      }
      if (v.curse === "Beast Within" && chance(0.15)) {
        x(5);
        sayDone("The beast within me lashed out this year.");
      }
    }
    if (v.frenzy >= 0 && state.age - v.frenzy === 1) {
      x(rint(3, 6));
      sayDone("My blood frenzy left a trail of rumours behind me.");
    }
    if (!state.prison) {
      const evChance = state.cult && state.cult.on ? 0.65 : 0.55;
      if (chance(evChance)) {
        const ev = pickEvent();
        if (ev && typeof queuePopup === "function") queuePopup(() => showEvent(ev));
        else if (ev) setTimeout(() => showEvent(ev), 300);
      }
    }
  }

  // ---------------------------------------------------------------- menu injection
  function inject(list) {
    if (!active() || !list || list.querySelector("[data-vx]")) return;
    const v = ensureVamp();
    if (!v) return;
    const b = BL(v);
    const learned = POWER_IDS.filter((id) => v.powers[id] && v.powers[id].lv >= 1).length;
    const curseTxt = v.lord ? "Lifted · Vampire Lord" : v.curseBroken ? "Broken" : v.curse || "None";
    const html =
      `<div class="sec">Vampire Arts</div>` +
      `<div class="row" data-vx="bl"><img src="${b.icon}"><div class="t"><b>Bloodline <em>(${b.name} · ${rankOf(v.blXp)})</em></b><span>${b.passive} · Weakness: ${b.weakness}</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-vx="pw"><img src="${a("fangs")}"><div class="t"><b>Vampire Powers <em>(${learned}/${POWER_IDS.length} learned)</em></b><span>Active powers: Blood Bond, Dominate, Fog Form, Blood Heal, Blood Frenzy, Necromancy</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-vx="night"><img src="${a("bat")}"><div class="t"><b>Nightlife</b><span>Morgue runs, forged papers, blood drives and the night market</span></div>${DOTS_HTML}</div>` +
      `<div class="row" data-vx="curse"><img src="${a("curse")}"><div class="t"><b>Blood Curse <em>(${curseTxt})</em></b><span>${v.lord || v.curseBroken ? "Your curse is gone forever" : "Feed it for power, or attempt the Unbinding Ritual"}</span></div>${DOTS_HTML}</div>`;
    list.insertAdjacentHTML("beforeend", html);
    list.querySelectorAll("[data-vx]").forEach((el) => {
      el.onclick = () => {
        playSnd("choice");
        const k = el.getAttribute("data-vx");
        if (k === "bl") openBloodline();
        else if (k === "pw") openPowers();
        else if (k === "night") openNight();
        else if (k === "curse") openCurseCard();
      };
    });
  }

  try {
    if (typeof ageBtnEl !== "undefined" && ageBtnEl) ageBtnEl.addEventListener("click", tick);
  } catch (err) {
    console.warn("[vampire-expansion] age listener", err);
  }

  window.VAMPIRE_EXP = {
    inject,
    openBloodline,
    openPowers,
    openNight,
    openCurseCard,
    openTargetPicker,
    showEvent,
    pickEvent,
    resolveOption,
    tick,
    applyFx,
    ensureVamp,
    targets,
    bondedList,
    mods,
    BLOODLINES,
    BL_IDS,
    POWERS,
    POWER_IDS,
    eventInfo: () => {
      const all = Array.isArray(window.VAMPIRE_EVENTS) ? window.VAMPIRE_EVENTS : [];
      const byReq = {};
      for (const ev of all) byReq[ev.req || "day"] = (byReq[ev.req || "day"] || 0) + 1;
      return { total: all.length, byReq };
    },
  };
})();
