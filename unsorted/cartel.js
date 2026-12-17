/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `emoji/${e}.png`,
    t = (e) => `mafia/${e}.png`,
    a = "#b3261e",
    o = "#8e44ad";
  Object.assign(CHARGES, {
    "drug trafficking": [5, 25],
    "resisting arrest": [1, 3],
    "witness intimidation": [1, 5],
    "home invasion": [3, 12],
    extortion: CHARGES.extortion || [1, 5],
    assault: CHARGES.assault || [1, 6],
  });
  // [Laundering pack] cartel income is dirty money: it has to be laundered
  const dirtyPay = (v) =>
    (window.FL_LAUNDER && FL_LAUNDER.dirty(v, FL_I18N.L("CARTEL_CARTEL_BUSINESS"), "cartel")) ||
    (state.money += Math.round(Number(v) || 0));
  const n = (e) => {
      const t = new Audio(`sounds/${e}`);
      return t.play().catch(() => {}), t;
    },
    s = (e, t = 0.8, a = 1, o = 0, n = 0) =>
      setTimeout(() => {
        const o = new Audio(`sounds/${e}`);
        (o.volume = t),
          (o.playbackRate = a),
          (o.preservesPitch = !1),
          o.play().catch(() => {}),
          n &&
            setTimeout(
              () => {
                const e = setInterval(() => {
                  (o.volume = Math.max(0, o.volume - t / 6)), o.volume || (clearInterval(e), o.pause());
                }, 50);
              },
              Math.max(0, 1e3 * n - 300),
            );
      }, o);
  let r = null;
  const i = (e, t = 0.4) => {
      l(), (r = new Audio(`sounds/${e}`)), (r.loop = !0), (r.volume = t), r.play().catch(() => {});
    },
    l = () => {
      if (r) {
        const e = r;
        r = null;
        const t = setInterval(() => {
          (e.volume = Math.max(0, e.volume - 0.05)), e.volume || (clearInterval(t), e.pause());
        }, 40);
      }
    },
    c = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M6 24l26-10 26 10v20L32 56 6 44z" fill="#f4f4f0" stroke="#c9c7bd" stroke-width="1.5"/><path d="M32 34v22M6 24l26 10 26-10" fill="none" stroke="#c9c7bd" stroke-width="1.5"/><path d="M14 21l26 10M24 17l26 10M19 37l0 12M45 37l0 12" stroke="#b08a4f" stroke-width="4"/><path d="M40 40l8-3" stroke="#d33" stroke-width="2.5"/></svg>')}`,
    d = [
      { k: "norte", n: FL_I18N.L("CARTEL_CARTEL_DEL_NORTE") },
      { k: "halcones", n: FL_I18N.L("CARTEL_LOS_HALCONES") },
      { k: "golfo", n: FL_I18N.L("CARTEL_GULF_COAST_CARTEL") },
      { k: "roja", n: FL_I18N.L("CARTEL_LA_MANO_ROJA") },
      { k: "pacifico", n: FL_I18N.L("CARTEL_PACIFIC_CARTEL") },
    ],
    u = [
      FL_I18N.L("CHURCH_ALEJANDRO"),
      FL_I18N.L("CHURCH_MIGUEL"),
      FL_I18N.L("CHURCH_RAFAEL"),
      FL_I18N.L("CHURCH_JAVIER"),
      FL_I18N.L("MAFIA_DIEGO"),
      FL_I18N.L("MAFIA_MATEO"),
      FL_I18N.L("MAFIA_SANTIAGO"),
      FL_I18N.L("MAFIA_EMILIO"),
      FL_I18N.L("MAFIA_HECTOR"),
      FL_I18N.L("MAFIA_RAMON"),
      FL_I18N.L("CHURCH_LUIS"),
      FL_I18N.L("MAFIA_ESTEBAN"),
      FL_I18N.L("CARTEL_JOAQUIN"),
      FL_I18N.L("CARTEL_ISMAEL"),
      FL_I18N.L("CARTEL_ARTURO"),
      FL_I18N.L("CARTEL_AMADO"),
      FL_I18N.L("CARTEL_FAUSTO"),
      FL_I18N.L("CARTEL_OVIDIO"),
    ],
    h = [FL_I18N.L("MAFIA_LUCIA"), FL_I18N.L("MAFIA_VALERIA"), FL_I18N.L("MAFIA_XIMENA"), FL_I18N.L("MAFIA_CAMILA"), FL_I18N.L("MAFIA_ROSA"), FL_I18N.L("MAFIA_ELENA"), FL_I18N.L("MAFIA_MARISOL"), FL_I18N.L("CARTEL_SANDRA"), FL_I18N.L("CARTEL_GRISELDA"), FL_I18N.L("CARTEL_ENEDINA")],
    p = [
      FL_I18N.L("CHURCH_ORTEGA"),
      FL_I18N.L("MAFIA_MEZA"),
      FL_I18N.L("CHURCH_SALAZAR"),
      FL_I18N.L("MAFIA_CARDENAS"),
      FL_I18N.L("MAFIA_ROJAS"),
      FL_I18N.L("MAFIA_VILLALOBOS"),
      FL_I18N.L("MAFIA_FUENTES"),
      FL_I18N.L("MAFIA_IBARRA"),
      FL_I18N.L("MAFIA_NAVARRO"),
      FL_I18N.L("MAFIA_DELGADO"),
      FL_I18N.L("CHURCH_MORALES"),
      FL_I18N.L("MAFIA_CASTRO"),
      FL_I18N.L("MAFIA_VEGA"),
      FL_I18N.L("CARTEL_GUZMAN"),
      FL_I18N.L("CARTEL_ZAMBADA"),
      FL_I18N.L("CARTEL_ARELLANO"),
      FL_I18N.L("CARTEL_CARRILLO"),
      FL_I18N.L("CARTEL_BELTRAN"),
      FL_I18N.L("CARTEL_QUINTERO"),
    ],
    f = [
      FL_I18N.L("CARTEL_EL_FLACO"),
      FL_I18N.L("CARTEL_EL_GU_ERO"),
      FL_I18N.L("CARTEL_EL_MUDO"),
      FL_I18N.L("CARTEL_EL_TORO"),
      FL_I18N.L("CARTEL_EL_GATO"),
      FL_I18N.L("CARTEL_EL_CHINO"),
      FL_I18N.L("CARTEL_EL_DIABLO"),
      FL_I18N.L("CARTEL_EL_COMPA"),
      FL_I18N.L("CARTEL_EL_TIGRE"),
      FL_I18N.L("CARTEL_EL_PELO_N"),
      FL_I18N.L("CARTEL_EL_ZURDO"),
      FL_I18N.L("CARTEL_EL_RATO_N"),
      FL_I18N.L("CARTEL_EL_CHUY"),
      FL_I18N.L("CARTEL_EL_MAYO"),
      FL_I18N.L("CARTEL_EL_CHOLO"),
      FL_I18N.L("CARTEL_EL_LOBO"),
      FL_I18N.L("CARTEL_EL_CUERVO"),
      FL_I18N.L("CARTEL_EL_GORDO"),
      FL_I18N.L("CARTEL_EL_BRUJO"),
      FL_I18N.L("CARTEL_EL_PRIMO"),
    ],
    m = [FL_I18N.L("CARTEL_LA_GU_ERA"), FL_I18N.L("CARTEL_LA_TI_A"), FL_I18N.L("CARTEL_LA_JEFA"), FL_I18N.L("CARTEL_LA_REINA"), FL_I18N.L("CARTEL_LA_FLACA"), FL_I18N.L("CARTEL_LA_GATA"), FL_I18N.L("CARTEL_LA_CHATA")],
    y = [
      { n: "Halcón", ico: t("rank1"), cut: 0.08, maxLoad: 25e3, d: FL_I18N.L("CARTEL_A_LOOKOUT_AND_SMALL_TIME") },
      {
        n: FL_I18N.L("CARTEL_MULE"),
        ico: t("rank2"),
        cut: 0.09,
        maxLoad: 8e4,
        d: FL_I18N.L("CARTEL_YOU_MOVE_PRODUCT_ACROSS_TOWN"),
      },
      {
        n: FL_I18N.L("CARTEL_TRAFFICKER"),
        ico: t("rank3"),
        cut: 0.09,
        maxLoad: 4e5,
        d: FL_I18N.L("CARTEL_YOU_RUN_REAL_SHIPMENTS_AND"),
      },
      {
        n: FL_I18N.L("JOBS_LIEUTENANT"),
        ico: t("rank3"),
        cut: 0.1,
        maxLoad: 2e6,
        d: FL_I18N.L("CARTEL_YOU_RUN_A_WHOLE_PLAZA"),
      },
      {
        n: FL_I18N.L("CARTEL_EL_PATRO_N"),
        nF: FL_I18N.L("CARTEL_LA_PATRONA"),
        ico: t("rank5"),
        cut: 0.1,
        maxLoad: 8e6,
        d: FL_I18N.L("CARTEL_THE_CARTEL_IS_YOURS"),
      },
    ],
    g = [99, 99, 4, 2, 1],
    $ = [
      { k: "weed", n: FL_I18N.L("22B_NIGHTLIFE_WEED"), unit: "pound", ico: "vice/weed.png", value: 1500, size: 1, rank: 0, det: 0.5 },
      {
        k: "shrooms",
        n: FL_I18N.L("22B_NIGHTLIFE_MAGIC_MUSHROOMS"),
        unit: "pound",
        ico: "vice/shrooms.png",
        value: 2500,
        size: 1,
        rank: 1,
        det: 0.3,
      },
      {
        k: "pills",
        n: FL_I18N.L("CARTEL_ECSTASY_PILLS"),
        unit: "bag",
        ico: "vice/pill.png",
        value: 8e3,
        size: 1,
        rank: 1,
        det: 0.25,
      },
      {
        k: "meth",
        n: FL_I18N.L("CARTEL_CRYSTAL_METH"),
        unit: "pound",
        ico: "vice/meth.png",
        value: 6e3,
        size: 1,
        rank: 2,
        det: 0.35,
      },
      { k: "coke", n: FL_I18N.L("22B_NIGHTLIFE_COCAINE"), unit: "kilo", ico: c, value: 25e3, size: 2, rank: 2, det: 0.4 },
      {
        k: "heroin",
        n: FL_I18N.L("22B_NIGHTLIFE_HEROIN"),
        unit: "kilo",
        ico: "vice/heroin.png",
        value: 5e4,
        size: 2,
        rank: 3,
        det: 0.4,
      },
      {
        k: "fent",
        n: FL_I18N.L("22B_NIGHTLIFE_FENTANYL"),
        unit: "kilo",
        ico: "vice/fentanyl.png",
        value: 6e4,
        size: 2,
        rank: 3,
        det: 0.3,
      },
    ],
    b = [
      {
        k: "pickup",
        n: FL_I18N.L("CARTEL_BEAT_UP_PICKUP"),
        ico: "cars/truck-brown.png",
        cap: 30,
        stop: 0.08,
        hide: 0.45,
        run: 0.35,
        route: "road",
        rank: 0,
        d: FL_I18N.L("CARTEL_A_RUSTY_PICKUP_WITH_A"),
      },
      {
        k: "sedan",
        n: FL_I18N.L("CARTEL_SEDAN_WITH_A_TRAP"),
        ico: "cars/sedan-black.png",
        cap: 60,
        stop: 0.09,
        hide: 0.6,
        run: 0.4,
        route: "road",
        rank: 1,
        d: FL_I18N.L("CARTEL_A_HYDRAULIC_HIDDEN_COMPARTMENT_THAT"),
      },
      {
        k: "semi",
        n: FL_I18N.L("CARTEL_SEMI_TRUCK_WITH_A_FALSE"),
        ico: e("1f69a"),
        cap: 1500,
        stop: 0.1,
        hide: 0.65,
        run: 0.05,
        route: "road",
        rank: 2,
        d: FL_I18N.L("CARTEL_A_TRAILER_FULL_OF_AVOCADOS"),
      },
      {
        k: "boat",
        n: FL_I18N.L("CARTEL_GO_FAST_BOAT"),
        ico: e("1f6a4"),
        cap: 800,
        stop: 0.08,
        hide: 0.1,
        run: 0.65,
        route: "sea",
        rank: 3,
        d: FL_I18N.L("CARTEL_OUTRUNS_ANYTHING_THE_COAST_GUARD"),
      },
      {
        k: "plane",
        n: FL_I18N.L("SMUGGLING_PRIVATE_PLANE"),
        ico: e("1f6e9-fe0f"),
        cap: 1500,
        stop: 0.04,
        hide: 0.5,
        run: 0,
        route: "air",
        rank: 4,
        d: FL_I18N.L("CARTEL_LANDS_ON_THE_CARTEL_S"),
      },
    ],
    k = {
      road: [
        [FL_I18N.L("CARTEL_PICKING_UP_AT_THE_STASH"), 0],
        [FL_I18N.L("CARTEL_HITTING_THE_HIGHWAY"), 0],
        [FL_I18N.L("CARTEL_POLICE_CHECKPOINT"), 1, FL_I18N.L("CARTEL_A_STATE_TROOPER_WAVES_YOU"), "radio-ping.mp3"],
        [FL_I18N.L("CARTEL_TRAFFIC_STOP"), 0.5, FL_I18N.L("CARTEL_RED_AND_BLUE_LIGHTS_IN"), "siren.mp3"],
        [FL_I18N.L("CARTEL_DROPPING_IT_OFF"), 0],
      ],
      sea: [
        [FL_I18N.L("CARTEL_LOADING_ON_A_DARK_BEACH"), 0],
        [FL_I18N.L("CARTEL_RACING_ACROSS_THE_WATER"), 0],
        [FL_I18N.L("CARTEL_COAST_GUARD"), 1, FL_I18N.L("CARTEL_A_COAST_GUARD_CUTTER_LIGHTS"), "helicopter.mp3"],
        [FL_I18N.L("CARTEL_UNLOADING_ON_THE_SHORE"), 0],
      ],
      air: [
        [FL_I18N.L("CARTEL_LOADING_AT_THE_AIRSTRIP"), 0],
        [FL_I18N.L("CARTEL_FLYING_LOW"), 0],
        [FL_I18N.L("SMUGGLING_RADAR_SWEEP"), 1, FL_I18N.L("CARTEL_A_MILITARY_JET_PULLS_UP"), "helicopter.mp3"],
        [FL_I18N.L("CARTEL_LANDING_ON_THE_CARTEL_S"), 0],
      ],
    },
    w = { road: "car-engine.mp3", sea: "boat-motor.mp3", air: "plane-engine.mp3" },
    v = () =>
      state.cartel &&
      (function (e) {
        !e.styled && e.members && ((e.styled = !0), e.members.forEach(F));
        return (
          (e.did ||= {}),
          (e.yearRuns ??= 0),
          (e.yearLost ??= 0),
          (e.biz ||= null),
          (e.debtors ||= null),
          (e.turf ||= null),
          (e.stock ||= null),
          (e.organDebt ??= 0),
          e
        );
      })(state.cartel),
    L = () => {
      const e = v();
      return !(!(e && e.active && state.job && state.job.cartel) || state.dead);
    },
    T = (e, t) => ("f" === t && y[e].nF) || y[e].n,
    S = () => T(v().rank, PG()),
    C = (e) => Math.max(0, Math.min(100, Math.round(e))),
    M = (e) => e.age + (state.age - e.at),
    Y = (e) => (e.nick ? `${e.first} "${e.nick}" ${e.last}` : `${e.first} ${e.last}`),
    A = (e) => e.nick || `${e.first} ${e.last}`,
    j = (e) => ("f" === e.g ? "her" : "him"),
    E = (e) => ("f" === e.g ? "she" : "he"),
    P = (e) => ("f" === e.g ? FL_I18N.L("LIFE_EVENTS_SHE") : "He"),
    I = (e) => ("f" === e.g ? "her" : "his"),
    x = (e) => (/^(Los|Las|La|El) /.test(e) ? e : `the ${e}`),
    H = (e) => x(e)[0].toUpperCase() + x(e).slice(1),
    R = (e) => usd(Math.round(e)),
    B = (e, t, a) =>
      `<div class="rel">${e} <i><u style="width:${t > 0 ? Math.max(t, 2) + "%" : "2px"};background:${t > 0 ? a || barCol(t) : "#555"}"></u></i></div>`,
    D = (e, t) =>
      `${t.toLocaleString()} ${1 === t ? e.unit : e.units || e.unit + "s"} of ${e.n.toLowerCase()}`,
    O = (e) => $.find((t) => t.k === e),
    N = (e) => b.find((t) => t.k === e);
  function G(e, t, a, o) {
    const n = chance(t >= 2 ? 0.1 : 0.18) ? "f" : "m",
      s = rint(a, o),
      r = new Set(e.members.filter((e) => e.alive).flatMap((e) => [e.first, e.nick]));
    let i = any("f" === n ? h : u);
    for (let e = 0; e < 20 && r.has(i); e++) i = any("f" === n ? h : u);
    let l = null;
    if (t >= 1 || chance(0.4))
      for (let e = 0; e < 20; e++) {
        const e = any("f" === n ? m : f);
        if (!r.has(e)) {
          l = e;
          break;
        }
      }
    return F({
      id: e.seq++,
      first: i,
      last: any(p),
      nick: l,
      g: n,
      age: s,
      at: state.age,
      look: randomLook(n, s),
      rel: rint(15, 70),
      rank: t,
      rat: chance(0.06),
      alive: !0,
    });
  }
  const q = ["ct-818", "ct-xv3", "ct-666", "ct-hated"],
    W = [0.05, 0.25, 0.8, 0.75, 0.35];
  function F(e) {
    const t = e.look,
      a = e.rank,
      o = ["sunglasses306", "sunglasses307", "sunglasses308", "sunglasses309", "sunglasses20"].filter((e) =>
        ACCESSORIES.eyewear.some((t) => t.id === e),
      );
    return (
      (t.npcAcc = {
        eyewear: o.length && chance(0.55) ? any(o) : null,
        headwear: chance(W[a]) ? "helmet-cartel" : null,
        mask: null,
        scar: chance(0.3 + 0.05 * a) ? `scar${rint(1, 75)}` : null,
        patch: null,
      }),
      chance(0.25 + 0.04 * a) && (t.faceTat = any(q)),
      e
    );
  }
  const _ = () => v().members.filter((e) => e.alive),
    z = () => _().find((e) => 4 === e.rank),
    V = () => {
      const e = v();
      return (
        _()
          .filter((t) => t.rank > e.rank)
          .sort((e, t) => e.rank - t.rank)[0] || z()
      );
    },
    U = (e) => _().filter((t) => t.rank === e).length + (v().rank === e ? 1 : 0);
  function K(e) {
    if (state.dead) return;
    const t = e.you
      ? `<div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${state.first} ${SURNAME}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>`
      : e.person
        ? `<div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${e.person.name}</span><span class="kind">${e.tag || FL_I18N.L("JOBS_CARTEL")}</span></div>`
        : `<div class="jm-tag" style="margin-top:12px">${e.tag || FL_I18N.L("JOBS_CARTEL")}</div>`;
    ev.innerHTML = `<div class="jcw">${e.close ? `<div class="jm-x" id="ctX" style="left:-14px;top:-14px">${X_RED}</div>` : ""}${t}\n      <h4><img src="${e.icon}" alt=""><span>${e.title}</span></h4>\n      ${e.lead ? `<div class="lead">${e.lead}</div>` : ""}\n      ${e.rows && e.rows.length ? `<table class="jc"><tbody>${e.rows.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${e.bars && e.bars.length ? `<div class="ev-bars">${e.bars.map(([e, t, a]) => `<b>${e}</b><i><u style="width:${Math.max(t, 3)}%;background:${a || barCol(t)}"></u></i>`).join("")}</div>` : ""}\n      ${e.html || ""}\n      ${(e.choices || []).map((e, t) => `<button class="jm-apply ev-btn" data-c="${t}">${e[0]}</button>`).join("")}\n      ${e.ok ? '<button class="jm-apply ev-btn hr-green" data-c="ok">OK</button>' : ""}</div>`;
    const a = ev.querySelector("canvas.ev-av");
    a && e.you
      ? a.getContext("2d").drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0)
      : a &&
        e.person &&
        a.replaceWith(npcFace(e.person.look, e.person.g, e.person.age, e.person.mood || "happy", "ev-av")),
      ev.classList.remove("death18"),
      (ev.style.overflow = e.close ? "visible" : "");
    const o = () => {
      evWrap.classList.remove("open"), (ev.style.overflow = "");
    };
    ev.querySelectorAll("[data-c]").forEach(
      (t) =>
        (t.onclick = () => {
          return (
            (a = "ok" === t.dataset.c ? "ok" : +t.dataset.c),
            o(),
            void ("ok" === a ? e.ok : e.choices[a][1])()
          );
          var a;
        }),
    ),
      e.close &&
        (document.getElementById("ctX").onclick = () => {
          play("dismiss"), o(), "function" == typeof e.close && e.close();
        }),
      e.mount && e.mount(ev, o),
      evWrap.classList.add("open");
  }
  function J(e, t, a, o) {
    var n, s, r;
    K({
      ...e,
      close: e.close || !0,
      html:
        (e.html || "") +
        ((n = "ctMeth"),
        (s = FL_I18N.L("CRIME_AND_PICK_YOUR_METHOD")),
        (r = t.map((e) => e[0])),
        `<label class="hr-lab">${s}</label><div class="hr-sel"><select id="${n}">${r.map((e, t) => `<option value="${t}">${e}</option>`).join("")}</select></div>`) +
        `<button class="jm-apply ev-btn" id="ctGo">${a}</button>`,
      mount: (e, a) => {
        e.querySelector("#ctGo").onclick = () => {
          const e = t[+document.getElementById("ctMeth").value];
          a(), o(e);
        };
      },
    });
  }
  const X = "sad",
    Z = (e) => ({ name: A(e), look: e.look, g: e.g, age: M(e), mood: X }),
    Q = (e, t, a) => {
      a && say(a), screen.classList.remove("open"), renderStats(), notice(e, t, null, !0);
    },
    ee = window.openSpecialCareers;
  function te() {
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("CARTEL_CARTEL")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = window.openSpecialCareers),
      (sList.innerHTML = d
        .map(
          (e) =>
            `<div class="row" data-ct="${e.k}"><img src="${t("mafia-mx")}" style="object-fit:contain"><div class="t"><b>${e.n}</b><span>${FL_I18N.L("CARTEL_ASK_TO_WORK_FOR", { X: x(e.n) })}</span></div>${DOTS}</div>`,
        )
        .join("")),
      (sList.scrollTop = 0),
      window.FL_MYCARTEL && FL_MYCARTEL.mount(() => te(), null),
      sList.querySelectorAll("[data-ct]").forEach(
        (e) =>
          (e.onclick = () =>
            (function (e) {
              if (state.age < 18)
                return notice(
                  FL_I18N.L("JOBS_AND_TOO_YOUNG_2"),
                  FL_I18N.L("CARTEL_YOU_MUST_BE_AT_LEAST"),
                  null,
                  !0,
                );
              if (state.prison) return notice(FL_I18N.L("SPEND_EVENTS_NOT_NOW"), FL_I18N.L("CARTEL_YOU_CAN_T_JOIN_A"), null, !0);
              if (L()) return notice(FL_I18N.L("CARTEL_ALREADY_WORKING"), FL_I18N.L("CARTEL_YOU_ALREADY_WORK_FOR", { X: x(v().name) }), null, !0);
              if (state.job && state.job.mafia)
                return notice(
                  FL_I18N.L("CARTEL_ALREADY_SPOKEN_FOR"),
                  FL_I18N.L("CARTEL_YOUR_CRIME_FAMILY_WOULD_NOT"),
                  null,
                  !0,
                );
              const a = v();
              if (a && null != a.hunted && state.age - a.hunted < 10)
                return notice(
                  FL_I18N.L("MINING_AND_MARKED"),
                  FL_I18N.L("CARTEL_WORD_IS_OUT_THAT_YOU", { X: x(a.name) }),
                  null,
                  !0,
                );
              if (state.ctTried === state.age)
                return notice(FL_I18N.L("MAFIA_NOT_THIS_YEAR"), FL_I18N.L("CARTEL_THE_CARTELS_ALREADY_TURNED_YOU"), null, !0);
              K({
                tag: FL_I18N.L("SETUP_AND_CRIME"),
                icon: t("mafia-mx"),
                title: e.n,
                close: !0,
                lead: `${FL_I18N.L("CARTEL_IS_ALWAYS_LOOKING_FOR_NEW", { H: H(e.n) })}<br><br>${FL_I18N.L("CARTEL_HOW_WILL_YOU_GET_THEIR")}`,
                choices: ae.map(([a, o, s], r) => [
                  a,
                  () => {
                    (state.ctTried = state.age),
                      screen.classList.remove("open"),
                      (function (e, a, o, s) {
                        const r = state.record || 0,
                          i = Math.min(0.85, 0.3 + Math.min(0.3, 0.05 * r) + a);
                        if ((say(FL_I18N.L("CARTEL_I_FOR", { O: o, X: x(e.n) })), chance(i)))
                          return (function (e) {
                            const a = () => {
                              const a = (state.cartel = {
                                active: !0,
                                k: e.k,
                                name: e.n,
                                rank: 0,
                                joined: state.age,
                                rankSince: state.age,
                                standing: rint(25, 40),
                                notoriety: Math.min(30, 3 * (state.record || 0)),
                                heat: 0,
                                skill: 0,
                                seq: 1,
                                members: [],
                                vehicles: ["pickup"],
                                jobs: null,
                                debt: 0,
                                debtAge: -1,
                                runs: 0,
                                runsRank: 0,
                                life: 0,
                                year: 0,
                                did: {},
                                hunted: null,
                              });
                              a.members.push(G(a, 4, 48, 75));
                              for (let e = 0; e < 2; e++) a.members.push(G(a, 3, 34, 60));
                              for (let e = rint(3, 4); e; e--) a.members.push(G(a, 2, 26, 50));
                              for (let e = rint(4, 6); e; e--) a.members.push(G(a, 1, 20, 42));
                              for (let e = rint(3, 5); e; e--) a.members.push(G(a, 0, 18, 30));
                              oe(),
                                n("a16_sndJoiningCartelFeedback.wav"),
                                say(FL_I18N.L("CARTEL_I_STARTED_WORKING_FOR_AS", { X: x(e.n) }));
                              const o = z();
                              K({
                                tag: T(4, o.g),
                                person: Z(o),
                                icon: t("mafia-mx"),
                                title: FL_I18N.L("ACCOUNT_MARKET_WELCOME_2"),
                                lead: `${FL_I18N.L("CARTEL_HAS_TAKEN_YOU_ON_AS", { Y: Y(o), X: x(e.n) })}<br><br>${FL_I18N.L("CARTEL_HERE_ARE_THE_KEYS_TO")}`,
                                rows: [
                                  [FL_I18N.L("CARTEL_YOUR_VEHICLE"), FL_I18N.L("CARTEL_BEAT_UP_PICKUP")],
                                  [FL_I18N.L("CARTEL_YOUR_CUT"), FL_I18N.L("CARTEL_OF_EVERY_LOAD_YOU_MOVE", { ROUND: Math.round(100 * y[0].cut) })],
                                ],
                                ok: () => {},
                              });
                            };
                            if (state.job && !state.job.cartel) {
                              const t = state.job;
                              return iosConfirm(
                                FL_I18N.L("JOBS_AND_CONFIRM"),
                                FL_I18N.L("CARTEL_WORKING_FOR_MEANS_LEAVING_YOUR", { X: x(e.n), T: t.t }),
                                () => {
                                  say(FL_I18N.L("MAFIA_I_QUIT_MY_JOB_AS", { T: t.t, EMP: t.emp })), (state.job = null), a();
                                },
                              );
                            }
                            a();
                          })(e);
                        if (!s && chance(0.3))
                          return (
                            (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                            hurt(),
                            renderStats(),
                            say(FL_I18N.L("CARTEL_BEAT_ME_UP_FOR_ASKING", { H: H(e.n) })),
                            notice(
                              FL_I18N.L("RELATIONSHIPS_AND_OUCH"),
                              FL_I18N.L("CARTEL_DOESN_T_LIKE_STRANGERS_ASKING", { H: H(e.n) }),
                              null,
                              !0,
                            )
                          );
                        say(FL_I18N.L("CARTEL_TURNED_ME_AWAY", { H: H(e.n) })),
                          notice(
                            FL_I18N.L("LIFE_EVENTS_REJECTED"),
                            FL_I18N.L("CARTEL_ISN_T_INTERESTED_IN_WORKING", { H: H(e.n) }),
                            null,
                            !0,
                          );
                      })(e, o, s, r);
                  },
                ]),
              });
            })(d.find((t) => t.k === e.dataset.ct))),
      ),
      screen.classList.add("open");
  }
  window.openSpecialCareers = function () {
    const e = ee.apply(this, arguments),
      t = sList.querySelector('[data-pack="dealer"]');
    t && t.remove();
    const a = sList.querySelector('[data-pack="mafia"]'),
      o = `<div class="row sp-pack" data-pack="cartel"><img src="special/dealer.png" alt=""><div class="t"><b>${FL_I18N.L("JOBS_CARTEL")}</b><span>${FL_I18N.L("CARTEL_WORK_YOUR_WAY_UP_A")}</span></div>${CHEV}</div>`;
    return (
      a ? a.insertAdjacentHTML("afterend", o) : sList.insertAdjacentHTML("beforeend", o),
      (sList.querySelector('[data-pack="cartel"]').onclick = () => {
        play("choice"), te();
      }),
      e
    );
  };
  const ae = [
    [FL_I18N.L("CARTEL_ASK_TO_RUN_PRODUCT"), 0, FL_I18N.L("CARTEL_ASKED_TO_RUN_PRODUCT")],
    [FL_I18N.L("CARTEL_OFFER_TO_BE_A_LOOKOUT"), 0.06, FL_I18N.L("CARTEL_OFFERED_TO_BE_A_LOOKOUT")],
    [FL_I18N.L("CARTEL_OFFER_TO_DRIVE_FOR_THEM"), 0.05, FL_I18N.L("CARTEL_OFFERED_TO_DRIVE_FOR_THEM")],
    [FL_I18N.L("CARTEL_OFFER_TO_SELL_ON_THE"), 0.04, FL_I18N.L("CARTEL_OFFERED_TO_SELL_ON_THE")],
    [FL_I18N.L("CARTEL_OFFER_TO_HIDE_PRODUCT_AT"), 0.07, FL_I18N.L("CARTEL_OFFERED_TO_HIDE_PRODUCT_AT")],
  ];
  function oe() {
    const e = v(),
      t = state.job && state.job.cartel ? state.job : null,
      a = FL_I18N.L("CARTEL_CARTEL_2", { S: S() });
    ((window.JOB_EVENTS ||= {})[a] ||= []),
      (state.job = {
        t: a,
        c: FL_I18N.L("JOBS_CARTEL"),
        emp: e.name,
        pay: 0,
        icon: y[e.rank].ico,
        cartel: !0,
        perf: e.standing,
        yrs: t ? t.yrs : 0,
        tenure: t ? t.tenure : 0,
        worked: !1,
        asked: !1,
      }),
      renderAvatar(),
      renderStats();
  }
  if ("undefined" != typeof LIFE_G && LIFE_G.boss) {
    const e = LIFE_G.boss;
    LIFE_G.boss = () => (state.job && state.job.cartel ? null : e());
  }
  const ne = window.openJobScreen;
  function se() {
    const n = v();
    if (!L()) return openOccupation();
    syncProfile(),
      (sTitle.textContent = "JOB"),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openOccupation);
    const s = (e, t, a, o, n = DOTS, s) =>
        `<div class="row${s ? " dis" : ""}" data-ct="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${a}</b>${o}</div>${s ? "" : n}</div>`,
      r = Math.round(_().reduce((e, t) => e + t.rel, 0) / Math.max(1, _().length)),
      i = ce().filter((e) => "open" === e.status).length;
    (sList.innerHTML =
      (n.debt > 0
        ? s(
            "debt",
            t("skull"),
            FL_I18N.L("CARTEL_YOU_OWE", { R: R(n.debt) }),
            `<span class="ct-red">${state.age > n.debtAge ? FL_I18N.L("CARTEL_THEY_RE_COMING_FOR_YOU") : FL_I18N.L("CARTEL_THE_CARTEL_WANTS_ITS_MONEY")}</span>`,
          )
        : "") +
      s("rank", y[n.rank].ico, S(), B(FL_I18N.L("CRIME_AND_NOTORIETY"), n.notoriety, o)) +
      s("cartel", t("mafia-mx"), `${n.name}`, B(FL_I18N.L("MAFIA_STANDING"), n.standing)) +
      `<div class="sec">${FL_I18N.L("KID_EVENTS_BUSINESS")}</div>` +
      s(
        "runs",
        y[n.rank].ico === t("rank1") ? "vice/weed.png" : c,
        FL_I18N.L("CARTEL_RUNS"),
        `<span>${i ? FL_I18N.L("CARTEL_LOAD_WAITING_TO_BE_MOVED", { I: i, VALUE: 1 === i ? "" : "s" }) : FL_I18N.L("CARTEL_NOTHING_TO_MOVE_UNTIL_NEXT")}</span>`,
        CHEV,
      ) +
      s("supply", e("1f4e6"), FL_I18N.L("CARTEL_SUPPLY_NETWORK"), `<span>${FL_I18N.L("CARTEL_THE_CARTEL_S_INVENTORY_AND")}</span>`, CHEV) +
      s(
        "debts",
        e("1f4b5"),
        FL_I18N.L("CARTEL_COLLECT_DEBTS"),
        `<span>${FL_I18N.L("CARTEL_PEOPLE_OWE_THE_CARTEL_MONEY", { LENGTH: qe().filter((e) => !e.done).length })}</span>`,
        CHEV,
      ) +
      s(
        "protect",
        e("1f6e1-fe0f"),
        FL_I18N.L("CARTEL_PROTECTION"),
        `<span>${FL_I18N.L("CARTEL_BUSINESSES_PAY_YOU_EVERY_YEAR", { LENGTH: ot().filter((e) => e.paying).length })}</span>`,
        CHEV,
      ) +
      s(
        "turf",
        e("1f6a8"),
        FL_I18N.L("CARTEL_TERRITORY_CONTROL"),
        `<span>${FL_I18N.L("CARTEL_OF_PLAZAS_HELD", { LENGTH: dt().filter((e) => e.ctrl >= 50).length, LENGTH_2: dt().length })}</span>`,
        CHEV,
      ) +
      `<div class="sec">${FL_I18N.L("CARTEL_THE_CARTEL_2")}</div>` +
      s(
        "meet",
        e("1f92b"),
        FL_I18N.L("CARTEL_SECRET_MEETINGS"),
        `<span>${Ie("meet") ? FL_I18N.L("CARTEL_YOU_ALREADY_MET_THIS_YEAR") : FL_I18N.L("CARTEL_SIT_IN_WITH_THE_BOSSES")}</span>`,
        DOTS,
        Ie("meet"),
      ) +
      s("law", e("1f46e"), FL_I18N.L("CARTEL_LAW_ENFORCEMENT"), B(FL_I18N.L("ARTTHEFT_HEAT"), n.heat, a)) +
      s("crew", t("family"), FL_I18N.L("CARTEL_COWORKERS"), B(FL_I18N.L("WAR_AND_RELATIONSHIP"), r), CHEV) +
      s(
        "garage",
        "cars/truck-brown.png",
        FL_I18N.L("HOUSING_CARS_VEHICLES"),
        `<span>${FL_I18N.L("CARTEL_VEHICLE_FROM_THE_CARTEL", { LENGTH: n.vehicles.length, VALUE: 1 === n.vehicles.length ? "" : "s" })}</span>`,
        CHEV,
      ) +
      `<div class="sec">${FL_I18N.L("JOBS_AND_CAREER_2")}</div>` +
      s("promo", t("promotion"), FL_I18N.L("MY_JOB_PROMOTION"), `<span>${FL_I18N.L("CARTEL_ASK_TO_MOVE_UP")}</span>`) +
      s("work", t("work"), FL_I18N.L("WAR_AND_WORK_HARDER"), `<span>${FL_I18N.L("WAR_AND_PUT_IN_SOME_EXTRA_EFFORT")}</span>`) +
      s(
        "leave",
        t("leave"),
        FL_I18N.L("MILEV_SEALS_LEAVE"),
        `<span>${n.debt > 0 ? FL_I18N.L("CARTEL_NOT_WHILE_YOU_OWE_THEM") : FL_I18N.L("CARTEL_WALK_AWAY_FROM_THE_CARTEL")}</span>`,
      )),
      (sList.scrollTop = 0),
      window.FL_MYCARTEL && FL_MYCARTEL.mount(() => se(), FL_I18N.L("JOBS_AND_CAREER_2")),
      sList.querySelectorAll("[data-ct]").forEach(
        (e) =>
          (e.onclick = () => {
            const t = e.dataset.ct;
            e.classList.contains("dis") ||
              (play("choice"),
              {
                debt: ke,
                rank: re,
                cartel: ie,
                runs: ye,
                supply: Oe,
                debts: Fe,
                protect: rt,
                turf: ht,
                meet: Ge,
                law: lt,
                crew: Le,
                garage: Ce,
                promo: Me,
                work: le,
                leave: Ae,
              }[t]());
          }),
      ),
      screen.classList.add("open");
  }
  function re() {
    const e = v(),
      t = y[e.rank];
    K({
      you: !0,
      icon: t.ico,
      title: S(),
      close: !0,
      lead: t.d,
      rows: [
        [FL_I18N.L("JOBS_CARTEL"), e.name],
        [FL_I18N.L("CARTEL_YEARS_WITH_THE_CARTEL"), state.age - e.joined],
        [FL_I18N.L("CARTEL_YOUR_CUT"), FL_I18N.L("CARTEL_OF_EVERY_LOAD", { ROUND: Math.round(100 * t.cut) })],
        [FL_I18N.L("CARTEL_BIGGEST_LOAD_THEY_TRUST_YOU"), R(t.maxLoad)],
        [FL_I18N.L("CARTEL_LOADS_MOVED_AT_THIS_RANK"), e.runsRank],
        [FL_I18N.L("CARTEL_EARNED_THIS_YEAR"), R(e.year)],
        [FL_I18N.L("CARTEL_EARNED_ALL_TIME"), R(e.life)],
      ],
      bars: [
        [FL_I18N.L("CRIME_AND_NOTORIETY"), e.notoriety, o],
        [FL_I18N.L("MAFIA_STANDING"), e.standing],
        [FL_I18N.L("ARTTHEFT_HEAT"), e.heat, a],
      ],
    });
  }
  function ie() {
    const e = v(),
      a = z();
    K({
      tag: a ? T(4, a.g) : FL_I18N.L("JOBS_CARTEL"),
      person: a ? Z(a) : null,
      icon: t("mafia-mx"),
      title: e.name,
      close: !0,
      rows: [
        [FL_I18N.L("MAFIA_LEADER"), a ? Y(a) : 4 === e.rank ? FL_I18N.L("JOBS_AND_YOU") : FL_I18N.L("MAFIA_VACANT")],
        [FL_I18N.L("WEB_AND_MEMBERS"), _().length + 1],
        [
          FL_I18N.L("CARTEL_PRODUCT_YOU_CAN_MOVE"),
          $.filter((t) => t.rank <= e.rank)
            .map((e) => e.n)
            .join(", "),
        ],
      ],
      bars: [[FL_I18N.L("CARTEL_YOUR_STANDING"), e.standing]],
    });
  }
  function le() {
    const e = v();
    if (e.did.work === state.age)
      return Q(FL_I18N.L("WAR_AND_WORK_HARDER"), FL_I18N.L("CARTEL_YOU_ALREADY_PUT_IN_SOME", { X: x(e.name) }));
    (e.did.work = state.age),
      (e.standing = C(e.standing + rint(2, 6))),
      (state.job.perf = e.standing),
      (state.job.worked = !0),
      Q(
        FL_I18N.L("WAR_AND_WORK_HARDER"),
        FL_I18N.L("CARTEL_YOU_KEPT_WATCH_RAN_ERRANDS", { X: x(e.name) }),
        FL_I18N.L("CARTEL_I_WORKED_HARDER_FOR", { X: x(e.name) }),
      );
  }
  function ce() {
    const e = v();
    if (e.jobs && e.jobs.age === state.age) return e.jobs.list;
    const t = y[e.rank],
      a = [],
      o = $.filter((t) => t.rank <= e.rank),
      n = e.vehicles.map(N),
      s = 3 + e.rank;
    for (let e = 0; e < s; e++) {
      let s = Math.random() * o.reduce((e, t) => e + 1 + 2 * t.rank, 0),
        r = o[0];
      for (const e of o)
        if ((s -= 1 + 2 * e.rank) < 0) {
          r = e;
          break;
        }
      const i = Math.max(...n.map((e) => Math.floor(e.cap / r.size))),
        l = Math.max(1, Math.min(i, Math.floor((t.maxLoad / r.value) * (0.4 + 0.6 * Math.random()))));
      a.push({
        id: e,
        p: r.k,
        n: l,
        status: "open",
        to: any([
          FL_I18N.L("INVEST_PHOENIX"),
          FL_I18N.L("MARKET_HORSES_EL_PASO"),
          FL_I18N.L("INVEST_CHICAGO"),
          FL_I18N.L("CARTEL_ATLANTA"),
          FL_I18N.L("FAMILY_TREE_LOS_ANGELES"),
          FL_I18N.L("INVEST_HOUSTON"),
          FL_I18N.L("INVEST_DENVER"),
          FL_I18N.L("INVEST_MIAMI"),
          FL_I18N.L("MARKET_HORSES_NEW_YORK"),
          FL_I18N.L("INVEST_DALLAS"),
          FL_I18N.L("CARTEL_SAN_DIEGO"),
          FL_I18N.L("CARTEL_DETROIT"),
        ]),
      });
    }
    return (e.jobs = { age: state.age, list: a }), a;
  }
  window.openJobScreen = function () {
    return state.job && state.job.cartel && v() && v().active ? se() : ne.apply(this, arguments);
  };
  const de = (e) => e.n * O(e.p).value,
    ue = (e) => Math.round(de(e) * y[v().rank].cut);
  function he(e, t) {
    const a = v();
    return clamp(
      e.stop * t * (1 + a.heat / 100) * (1 - a.skill / 250) * (a.copYear === state.age ? 0.6 : 1),
      0.005,
      0.9,
    );
  }
  const pe = (e, t) => clamp((1 - e.hide) * (0.6 + t.det) * (1 - v().skill / 300), 0.05, 0.95),
    fe = (e, t) =>
      (1 - k[e.route].reduce((t, a) => t * (1 - (a[1] ? he(e, a[1]) : 0)), 1)) * (0.6 * pe(e, t) + 0.25),
    me = (e) =>
      e < 0.05 ? [FL_I18N.L("COUNTERFEIT_LOW_RISK"), "#2fa03b"] : e < 0.12 ? [FL_I18N.L("COUNTERFEIT_MEDIUM_RISK"), "#f5841f"] : [FL_I18N.L("COUNTERFEIT_HIGH_RISK"), a];
  function ye() {
    const e = v();
    syncProfile(), (sTitle.textContent = FL_I18N.L("CARTEL_RUNS_2")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = se);
    const o = ce();
    (sList.innerHTML =
      `<div class="sec">${FL_I18N.L("CARTEL_LOADS_TO_MOVE_THIS_YEAR")}</div>` +
      o
        .map((t, o) => {
          const n = O(t.p);
          if ("open" !== t.status)
            return `<div class="row ct-job dis"><img src="${n.ico}" style="object-fit:contain"><div class="t"><b>${D(n, t.n)}</b><span class="ct-line">${"done" === t.status ? FL_I18N.L("CARTEL_DELIVERED_TO_YOU_MADE", { TO: t.to, R: R(t.made) }) : FL_I18N.L("CARTEL_LOST_THE_CARTEL_WANTS_IT")}</span></div></div>`;
          const s = e.vehicles
              .map(N)
              .filter((e) => e.cap >= t.n * n.size)
              .sort((e, t) => fe(e, n) - fe(t, n))[0],
            [r, i] = s ? me(fe(s, n)) : [FL_I18N.L("CARTEL_TOO_BIG_FOR_YOUR_VEHICLES"), a];
          return `<div class="row ct-job" data-run="${o}"><img src="${n.ico}" style="object-fit:contain"><div class="t"><b>${D(n, t.n)}</b><span class="ct-line">${FL_I18N.L("CARTEL_TO_WORTH", { TO: t.to, R: R(de(t)) })}</span><span class="ct-line"><strong class="ct-green">${FL_I18N.L("CARTEL_YOU_GET", { R: R(ue(t)) })}</strong> · <strong class="ct-risk" style="color:${i}">${r}</strong></span></div>${DOTS}</div>`;
        })
        .join("") +
      `<div class="sec">${FL_I18N.L("DRIFT_HOW_IT_WORKS")}</div><div class="row ct-job dis"><img src="${t("handshake")}" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("CARTEL_THE_CARTEL_FRONTS_YOU_THE")}</b><span class="ct-line">${FL_I18N.L("CARTEL_DELIVER_IT_AND_YOU_KEEP")}</span></div></div>`),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-run]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), ge(ce()[+e.dataset.run]);
          }),
      ),
      screen.classList.add("open");
  }
  function ge(a) {
    const o = v(),
      n = O(a.p),
      r = V();
    if (o.debt > 0 && o.working !== state.age)
      return K({
        tag: FL_I18N.L("JOBS_CARTEL"),
        icon: t("skull"),
        title: FL_I18N.L("CARTEL_YOU_OWE_THEM"),
        close: ye,
        lead: `${FL_I18N.L("CARTEL_NOBODY_S_HANDING_YOU_MORE", { R: R(o.debt) })}<br><br>${FL_I18N.L("CARTEL_YOU_CAN_WORK_IT_OFF")}`,
        choices: [
          [
            FL_I18N.L("CARTEL_WORK_OFF_THE_DEBT"),
            () => {
              (o.working = state.age), ge(a);
            },
          ],
          [FL_I18N.L("SPEND_EVENTS_NOT_NOW"), ye],
        ],
      });
    const c = o.vehicles
      .map(N)
      .filter((e) => e.cap >= a.n * n.size)
      .sort((e, t) => fe(e, n) - fe(t, n));
    if (!c.length)
      return K({
        tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
        icon: n.ico,
        title: n.n,
        close: ye,
        lead: FL_I18N.L("CARTEL_THIS_LOAD_IS_TOO_BIG"),
      });
    K({
      tag: r ? T(r.rank, r.g) : FL_I18N.L("SCHOOL_EVENTS_RUN"),
      person: r ? Z(r) : null,
      icon: n.ico,
      title: FL_I18N.L("CARTEL_RUN_TO", { TO: a.to }),
      close: ye,
      lead: FL_I18N.L("CARTEL_GET_TO_DON_T_GET", { D: D(n, a.n), TO: a.to }),
      rows: [
        [FL_I18N.L("CARTEL_LOAD_WORTH"), R(de(a))],
        [FL_I18N.L("CARTEL_YOUR_CUT"), `${R(ue(a))}${o.debt > 0 ? FL_I18N.L("CARTEL_GOES_TO_YOUR_DEBT") : ""}`],
        [FL_I18N.L("CARTEL_IF_YOU_LOSE_IT"), FL_I18N.L("CARTEL_YOU_OWE", { R: R(de(a)) })],
      ],
      choices: c.map((o) => [
        `${o.n} · ${me(fe(o, n))[0].toLowerCase()}`,
        () =>
          (function (a, o, n) {
            const r = k[n.route];
            s("road" === n.route ? "car-ignition.mp3" : w[n.route], 0.6, 1, 0, 2),
              setTimeout(() => evWrap.classList.contains("open") && i(w[n.route]), 1200),
              K({
                tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
                icon: n.ico,
                title: FL_I18N.L("CARTEL_ON_THE_ROAD"),
                lead: FL_I18N.L("CARTEL_IN_THE_HEADED_FOR", { D: D(o, a.n), TO_LOWER_CASE: n.n.toLowerCase(), TO: a.to }),
                choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => {}]],
              });
            const c = ev.querySelector(".jcw"),
              d = ev.querySelector('[data-c="0"]');
            d.classList.add("cf-hide"),
              (d.onclick = null),
              d.insertAdjacentHTML(
                "beforebegin",
                `<div class="sm-map"><i class="sm-track"></i>${r.map((e, t) => `<i class="sm-dot${e[1] ? " cp" : ""}" style="left:${(t / (r.length - 1)) * 100}%"></i>`).join("")}\n      <img class="sm-veh${"air" === n.route ? "" : " flip"}" src="${n.ico}" alt=""></div><div class="cf-cap">${r[0][0]}...</div>`,
              );
            const u = c.querySelector(".sm-veh"),
              h = c.querySelector(".cf-cap");
            let p = 0;
            const f = () => {
              if (!evWrap.classList.contains("open")) return l();
              const [c, d, m, y] = r[p];
              return (
                (u.style.left = (p / (r.length - 1)) * 100 + "%"),
                (h.textContent = `${c}...`),
                d && chance(he(n, d))
                  ? (l(),
                    s(y, 0.5, 1, 300, 2.5),
                    void setTimeout(
                      () =>
                        (function (a, o, n, r) {
                          const c = v();
                          (c.heat = C(c.heat + rint(2, 5))), s("heartbeat.mp3", 0.6);
                          const d = Math.max(500, Math.round(0.05 * de(a))),
                            u = [
                              [
                                FL_I18N.L("WALMART_ROLE_STAY_CALM"),
                                () =>
                                  (function (e, a, o) {
                                    if (chance(0.45) || !chance(pe(o, a)))
                                      return (
                                        say(
                                          FL_I18N.L("CARTEL_I_GOT_PULLED_OVER_ON"),
                                        ),
                                        K({
                                          tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
                                          icon: t("police-car"),
                                          title: FL_I18N.L("BUSINESSES_AND_LET_GO"),
                                          lead: chance(0.5)
                                            ? FL_I18N.L("CARTEL_THE_OFFICER_RUNS_YOUR_LICENSE")
                                            : FL_I18N.L("CARTEL_THEY_SEARCH_THE_CAR_AND"),
                                          choices: [
                                            [
                                              FL_I18N.L("COWORKER_EVENTS_KEEP_DRIVING"),
                                              () => {
                                                i(w[o.route]), setTimeout(() => be(e, a, o), 1500);
                                              },
                                            ],
                                          ],
                                        })
                                      );
                                    s(a.det >= 0.4 ? "a16_sndBark.wav" : "lock-beep.mp3", 0.7),
                                      $e(e, a, !0, FL_I18N.L("CARTEL_THE_SEARCH_TURNS_UP_EVERYTHING"));
                                  })(a, o, n),
                              ],
                              [
                                FL_I18N.L("CARTEL_OFFER_A_BRIBE", { R: R(d) }),
                                () =>
                                  (function (t, a, o, n) {
                                    if (state.money < n)
                                      return $e(
                                        t,
                                        a,
                                        !0,
                                        FL_I18N.L("CARTEL_YOU_DON_T_HAVE_THE"),
                                      );
                                    if (
                                      ((state.money -= n),
                                      renderStats(),
                                      chance(
                                        0.5 +
                                          0.05 * v().rank -
                                          v().heat / 300 +
                                          (v().copYear === state.age ? 0.2 : 0),
                                      ))
                                    )
                                      return (
                                        s("coins-change.mp3", 0.6),
                                        say(FL_I18N.L("CARTEL_I_BRIBED_A_COP_TO")),
                                        K({
                                          tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
                                          icon: e("1f4b5"),
                                          title: FL_I18N.L("SMUGGLING_BRIBE_TAKEN"),
                                          lead: FL_I18N.L("CARTEL_THE_OFFICER_POCKETS_AND_WAVES", { R: R(n) }),
                                          choices: [
                                            [
                                              FL_I18N.L("COWORKER_EVENTS_KEEP_DRIVING"),
                                              () => {
                                                i(w[o.route]), setTimeout(() => be(t, a, o), 1500);
                                              },
                                            ],
                                          ],
                                        })
                                      );
                                    $e(
                                      t,
                                      a,
                                      !0,
                                      FL_I18N.L("CARTEL_THE_OFFICER_TAKES_YOUR_AS", { R: R(n) }),
                                    );
                                  })(a, o, n, d),
                              ],
                            ];
                          n.run &&
                            u.push([
                              "sea" === n.route ? FL_I18N.L("SMUGGLING_GUN_THE_ENGINES") : FL_I18N.L("MILEV_DELTA_FLOOR_IT"),
                              () =>
                                (function (e, t, a) {
                                  const o = v();
                                  if (
                                    (i(w[a.route], 0.7),
                                    s("siren.mp3", 0.5, 1, 0, 3),
                                    chance(clamp(a.run - o.heat / 300, 0.05, 0.9)))
                                  )
                                    return (
                                      (o.heat = C(o.heat + rint(10, 18))),
                                      chance(0.35)
                                        ? (setTimeout(l, 2e3),
                                          $e(
                                            e,
                                            t,
                                            !1,
                                            FL_I18N.L("CARTEL_YOU_LOSE_THEM_BUT_ONLY"),
                                          ))
                                        : (say(FL_I18N.L("CARTEL_I_OUTRAN_THE_POLICE_DURING")),
                                          K({
                                            tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
                                            icon: a.ico,
                                            title: FL_I18N.L("COUNTERFEIT_GOT_AWAY"),
                                            lead: FL_I18N.L("CARTEL_YOU_LOSE_THEM_IN_THE"),
                                            choices: [
                                              [FL_I18N.L("CARTEL_MAKE_THE_DROP"), () => setTimeout(() => be(e, t, a), 1200)],
                                            ],
                                          }))
                                    );
                                  l(),
                                    $e(
                                      e,
                                      t,
                                      !0,
                                      FL_I18N.L("CARTEL_THEY_BOX_YOU_IN_WITH"),
                                      FL_I18N.L("POLICE_EVENTS_RESISTING_ARREST"),
                                    );
                                })(a, o, n),
                            ]);
                          c.rank >= 2 &&
                            u.push([
                              FL_I18N.L("WAR_EVENTS_OPEN_FIRE"),
                              () =>
                                (function (e, a, o) {
                                  const n = v();
                                  s("a16_sndGunCock.wav", 0.8),
                                    s("a16_sndGunshot.wav", 0.9, 1, 500),
                                    s("a16_sndGunshot.wav", 0.9, 1.1, 900),
                                    (n.heat = C(n.heat + 35)),
                                    (n.notoriety = C(n.notoriety + 15));
                                  const r = Math.random();
                                  if (r < 0.15)
                                    return (
                                      l(),
                                      say(FL_I18N.L("CARTEL_I_WAS_KILLED_IN_A")),
                                      setTimeout(
                                        () => die(FL_I18N.L("CARTEL_A_SHOOTOUT_WITH_THE_POLICE")),
                                        600,
                                      )
                                    );
                                  if (r < 0.6)
                                    return (
                                      say(FL_I18N.L("CARTEL_I_SHOT_MY_WAY_OUT")),
                                      K({
                                        tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
                                        icon: t("gun"),
                                        title: FL_I18N.L("CARTEL_SHOT_YOUR_WAY_OUT"),
                                        lead: FL_I18N.L("CARTEL_YOU_OPEN_FIRE_AND_THE"),
                                        choices: [
                                          [FL_I18N.L("CARTEL_MAKE_THE_DROP"), () => setTimeout(() => be(e, a, o), 1200)],
                                        ],
                                      })
                                    );
                                  $e(
                                    e,
                                    a,
                                    !0,
                                    FL_I18N.L("CARTEL_THE_OFFICER_WAS_FASTER_YOU"),
                                    FL_I18N.L("CRIME_AND_ATTEMPTED_MURDER"),
                                  );
                                })(a, o, n),
                            ]);
                          K({
                            tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
                            icon: t("police-car"),
                            title: FL_I18N.L("CARTEL_PULLED_OVER"),
                            lead: `${r}<br><br>${FL_I18N.L("CARTEL_IS_HIDDEN_IN_THE_WHAT", { D: D(o, a.n), TO_LOWER_CASE: n.n.toLowerCase() })}`,
                            choices: u,
                          });
                        })(a, o, n, m),
                      1400,
                    ))
                  : ++p < r.length
                    ? setTimeout(f, d ? 1700 : 1300)
                    : void setTimeout(() => be(a, o, n), 1300)
              );
            };
            setTimeout(f, 900);
          })(a, n, o),
      ]),
    });
  }
  function $e(e, a, o, n, r = FL_I18N.L("CRIME_AND_DRUG_TRAFFICKING")) {
    const i = v(),
      c = de(e);
    l(),
      (e.status = "lost"),
      i.yearLost++,
      i.debt || (i.debtAge = state.age),
      (i.debt += c),
      (i.standing = C(i.standing - 15)),
      say(FL_I18N.L("CARTEL_I_LOST_BELONGING_TO_NOW", { D: D(a, e.n), X: x(i.name), R: R(i.debt) }));
    V();
    const d = `${FL_I18N.L("CARTEL_DOESN_T_CARE_HOW_IT", { H: H(i.name) })} <b>${R(i.debt)}</b>${FL_I18N.L("CARTEL_AND_THEY_WILL_COLLECT")}`;
    if (!o)
      return K({ tag: FL_I18N.L("SCHOOL_EVENTS_RUN"), icon: t("skull"), title: FL_I18N.L("CARTEL_PRODUCT_LOST"), lead: `${n}<br><br>${d}`, ok: se });
    s("siren.mp3", 0.35),
      setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400),
      (i.heat = C(i.heat + 20)),
      K({
        tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
        icon: t("police"),
        title: FL_I18N.L("WAR_AND_BUSTED"),
        lead: `${FL_I18N.L("CARTEL_THEY_SEIZE_ALL", { N: n, D: D(a, e.n) })}<br><br>${d}`,
        choices: [
          [
            FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"),
            () => {
              screen.classList.remove("open"), busted(r);
            },
          ],
        ],
      });
  }
  function be(e, t, a) {
    const o = v(),
      n = ue(e);
    l(),
      (e.status = "done"),
      o.runs++,
      o.runsRank++,
      o.yearRuns++,
      (o.skill = C(o.skill + rint(2, 4))),
      (o.standing = C(o.standing + rint(4, 9))),
      (o.notoriety = C(o.notoriety + rint(1, 3))),
      chance(0.25 + de(e) / 4e6) && (o.heat = C(o.heat + 1 + Math.floor(de(e) / 1e6))),
      (state.job.perf = o.standing),
      s("road" === a.route ? "car-door.mp3" : "drop-thud.mp3", 0.7);
    let r = 0;
    o.debt > 0 && ((r = Math.min(o.debt, n)), (o.debt -= r), o.debt || (o.debtAge = -1));
    const i = n - r;
    dirtyPay(i),
      (o.year += i),
      (o.life += i),
      (e.made = i),
      renderStats(),
      s("paper-shuffle.mp3", 0.7, 1.1, 350, 1.3),
      i && s("a16_sndChaChing.wav", 1, 1, 1300),
      say(
        FL_I18N.L("CARTEL_I_MOVED_TO_FOR", { D: D(t, e.n), TO: e.to, X: x(o.name), VALUE: r ? ` and paid ${R(r)} toward what I owe them` : ` and made ${R(i)}` }),
      ),
      K({
        tag: FL_I18N.L("SCHOOL_EVENTS_RUN"),
        icon: a.ico,
        title: FL_I18N.L("SMUGGLING_DELIVERED"),
        lead: FL_I18N.L("CARTEL_THE_LOAD_MADE_IT_TO", { TO: e.to, VALUE: r ? (o.debt ? FL_I18N.L("CARTEL_YOUR_CUT_WENT_TOWARD_YOUR", { R: R(o.debt) }) : FL_I18N.L("CARTEL_THAT_SQUARES_YOU_WITH_THE")) : FL_I18N.L("CARTEL_YOUR_CUT_IS_WAITING_IN") }),
        rows: [[FL_I18N.L("CARTEL_LOAD"), D(t, e.n)], [FL_I18N.L("CARTEL_YOUR_CUT"), R(n)], ...(r ? [[FL_I18N.L("CARTEL_PAID_TOWARD_DEBT"), R(r)]] : [])],
        ok: ye,
      });
  }
  function ke() {
    const e = v();
    K({
      tag: FL_I18N.L("JOBS_CARTEL"),
      icon: t("skull"),
      title: FL_I18N.L("CARTEL_YOUR_DEBT"),
      close: !0,
      lead: `${FL_I18N.L("CARTEL_YOU_LOST_PRODUCT_THAT_BELONGED", { X: x(e.name) })} <b>${R(e.debt)}</b>.<br><br>${FL_I18N.L("CARTEL_PAY_IT_OR_WORK_IT")}`,
      choices:
        state.money < 1
          ? []
          : [
              [
                state.money >= e.debt ? FL_I18N.L("CARTEL_PAY_IT_ALL", { R: R(e.debt) }) : FL_I18N.L("CARTEL_PAY_WHAT_YOU_HAVE", { R: R(state.money) }),
                () => {
                  const t = Math.min(state.money, e.debt);
                  if (((state.money -= t), (e.debt -= t), renderStats(), s("coins-change.mp3", 0.6), !e.debt))
                    return (
                      (e.debtAge = -1),
                      (e.standing = C(e.standing + 5)),
                      say(FL_I18N.L("CARTEL_I_PAID_BACK_IN_FULL", { X: x(e.name) })),
                      Q(FL_I18N.L("MAFIA_SQUARE"), FL_I18N.L("CARTEL_YOU_PAID_BACK_EVERY_DOLLAR", { H: H(e.name) }))
                    );
                  say(FL_I18N.L("CARTEL_I_PAID_TOWARD_MY_DEBT", { X: x(e.name), R: R(t) })),
                    Q(FL_I18N.L("CARTEL_PARTIAL_PAYMENT"), FL_I18N.L("CARTEL_YOU_HANDED_OVER_YOU_STILL", { R: R(t), R_2: R(e.debt) }));
                },
              ],
            ],
    });
  }
  function we() {
    const e = v(),
      a = V() || z(),
      o = a ? A(a) : FL_I18N.L("CARTEL_THE_CARTEL");
    if (state.age - e.debtAge <= 1)
      return (
        (state.stats.Health = clamp(state.stats.Health - rint(15, 30))),
        hurt(),
        renderStats(),
        say(FL_I18N.L("CARTEL_BEAT_ME_AS_A_REMINDER", { H: H(e.name), R: R(e.debt) })),
        K({
          tag: a ? T(a.rank, a.g) : FL_I18N.L("JOBS_CARTEL"),
          person: a ? Z(a) : null,
          icon: t("fist"),
          title: FL_I18N.L("CARTEL_A_REMINDER"),
          lead: `${FL_I18N.L("CARTEL_S_MEN_DRAG_YOU_OUT", { O: o })}<br><br>${FL_I18N.L("CARTEL_YOU_VE_GOT_ONE_MORE", { R: R(e.debt) })}`,
          ok: () => {},
        })
      );
    n("a16_sndGunCock.wav"),
      K({
        tag: FL_I18N.L("JOBS_CARTEL"),
        icon: t("gun"),
        title: FL_I18N.L("CARTEL_SICARIOS"),
        lead: `${FL_I18N.L("CARTEL_TWO_MEN_ON_A_MOTORCYCLE")}<br><br>${FL_I18N.L("CARTEL_IS_DONE_WAITING_FOR_ITS", { H: H(e.name), R: R(e.debt) })}`,
        choices: [
          [FL_I18N.L("SCHOOL_EVENTS_RUN"), () => ve(0.45)],
          [FL_I18N.L("KID_EVENTS_FIGHT_BACK"), () => ve(0.4)],
          [FL_I18N.L("CARTEL_BEG_FOR_YOUR_LIFE"), () => ve(0.3, !0)],
        ],
      });
  }
  function ve(e, t) {
    const a = v();
    if ((n("a16_sndGunshot.wav"), t && state.money > 0)) {
      const e = Math.min(state.money, a.debt);
      (state.money -= e), (a.debt -= e), renderStats(), a.debt || (a.debtAge = -1);
    }
    return chance(e)
      ? (say(FL_I18N.L("CARTEL_SICARIOS_FROM_KILLED_ME_OVER", { X: x(a.name) })),
        setTimeout(() => die(FL_I18N.L("CARTEL_BEING_SHOT_BY_CARTEL_SICARIOS")), 400))
      : ((state.stats.Health = clamp(state.stats.Health - rint(30, 55))),
        hurt(),
        renderStats(),
        state.stats.Health <= 0
          ? setTimeout(() => die(FL_I18N.L("CARTEL_WOUNDS_FROM_A_CARTEL_HIT")), 400)
          : (say(FL_I18N.L("CARTEL_I_SURVIVED_A_HIT_FROM", { X: x(a.name) })),
            void notice(
              FL_I18N.L("WAR_AND_SURVIVED"),
              t
                ? FL_I18N.L("CARTEL_THEY_TOOK_AND_SHOT_YOU", { VALUE: a.debt ? FL_I18N.L("CARTEL_WHAT_CASH_YOU_HAD") : FL_I18N.L("CARTEL_EVERY_LAST_DOLLAR_YOU_OWED"), VALUE_2: a.debt ? ` You still owe ${R(a.debt)}.` : "" })
                : FL_I18N.L("CARTEL_YOU_WERE_SHOT_BUT_YOU", { R: R(a.debt) }),
              null,
              !0,
            )));
  }
  function Le() {
    const e = v();
    syncProfile(),
      (sTitle.textContent = e.name.toUpperCase()),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = se);
    const t = _().sort((e, t) => t.rank - e.rank || M(t) - M(e)),
      a = t.find((e) => 4 === e.rank),
      o = t.filter((e) => e !== a),
      n = (e) =>
        `<div class="row" data-cm="${e.id}"><i class="face" data-cmf="${e.id}"></i><div class="t"><b>${A(e)} <em class="mf-r">(${T(e.rank, e.g)})</em></b>${B(FL_I18N.L("WAR_AND_RELATIONSHIP"), e.rel)}</div>${CHEV}</div>`;
    (sList.innerHTML = (a ? n(a) : "") + `<div class="sec">${FL_I18N.L("CARTEL_COWORKERS")}</div>` + o.map(n).join("")),
      sList.querySelectorAll("i.face").forEach((t) => {
        const a = e.members.find((e) => e.id === +t.dataset.cmf);
        t.replaceWith(npcFace(a.look, a.g, M(a), X, "face"));
      }),
      sList.querySelectorAll("[data-cm]").forEach((e) => (e.onclick = () => Te(+e.dataset.cm))),
      (sList.scrollTop = 0);
  }
  function Te(e) {
    const a = v().members.find((t) => t.id === e);
    if (!a || !a.alive) return Le();
    const o = T(a.rank, a.g),
      s = j(a);
    (sTitle.textContent = o.toUpperCase()), (sBack.onclick = Le);
    const r = (e, t, a, o) =>
      `<div class="row sm" data-ca="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${a}</b><span>${o}</span></div>${DOTS}</div>`;
    (sList.innerHTML =
      `<div class="row" data-ca="prof"><i class="face" id="ctFace"></i><div class="t"><b>${Y(a)}</b>${B(FL_I18N.L("WAR_AND_RELATIONSHIP"), a.rel)}</div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      r("talk", "school/ui-talk.png", FL_I18N.L("WAR_AND_CONVERSATION"), FL_I18N.L("CARTEL_HAVE_A_CONVERSATION_WITH", { S: s })) +
      r("compliment", "school/ui-compliment.png", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), FL_I18N.L("CARTEL_PAY_A_COMPLIMENT", { S: s })) +
      r("befriend", "school/ui-befriend.png", FL_I18N.L("WAR_AND_BEFRIEND"), FL_I18N.L("CARTEL_BEFRIEND", { S: s })) +
      r("gift", "school/ui-gift.png", FL_I18N.L("WAR_AND_GIFT"), FL_I18N.L("CARTEL_GIVE_A_GIFT", { S: s })) +
      r("time", "rel/time.png", FL_I18N.L("WAR_AND_SPEND_TIME"), FL_I18N.L("CARTEL_SPEND_TIME_WITH", { S: s })) +
      r("insult", "school/ui-insult.png", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("CARTEL_INSULT", { S: s })) +
      r("expose", t("mouse"), FL_I18N.L("MAFIA_EXPOSE"), FL_I18N.L("CARTEL_ACCUSE_OF_TALKING_TO_THE", { S: s })) +
      r("kill", t("gun"), FL_I18N.L("CARTEL_KILL"), FL_I18N.L("CARTEL_HAVE_KILLED", { S: s }))),
      document.getElementById("ctFace").replaceWith(npcFace(a.look, a.g, M(a), X, "face")),
      (sList.scrollTop = 0);
    const i = () => Te(e);
    sList.querySelectorAll("[data-ca]").forEach(
      (e) =>
        (e.onclick = () => {
          const s = e.dataset.ca;
          return "prof" === s
            ? K({
                tag: o,
                person: Z(a),
                icon: t("mafia-mx"),
                title: FL_I18N.L("WAR_AND_PROFILE"),
                close: !0,
                rows: [
                  [FL_I18N.L("WAR_AND_NAME"), Y(a)],
                  [FL_I18N.L("WAR_AND_RANK"), o],
                  [FL_I18N.L("WAR_AND_GENDER_2"), "f" === a.g ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE")],
                  [FL_I18N.L("GAME_HTML_AGE"), M(a)],
                ],
                bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), a.rel]],
              })
            : ["talk", "compliment", "gift", "time", "insult"].includes(s)
              ? ("insult" === s &&
                  chance(0.2 + 0.08 * a.rank) &&
                  ((a.rel = clamp(a.rel - 20)), queuePopup(() => Se(a))),
                parentAction(a, s, i, { role: o, name: A(a), g: a.g, age: M(a) }))
              : "befriend" === s
                ? a.rel >= 40 && chance(0.4 + a.rel / 200)
                  ? ((a.rel = clamp(a.rel + 10)),
                    addFriend({ first: a.first, last: a.last, g: a.g, look: a.look, age: M(a) }, a.rel),
                    Q(FL_I18N.L("WAR_AND_NEW_FRIEND"), FL_I18N.L("CARTEL_YOU_ARE_NOW_FRIENDS_WITH", { A: A(a) }), FL_I18N.L("CARTEL_AGREED_TO_BE_MY_FRIEND", { A: A(a) })))
                  : ((a.rel = clamp(a.rel - 5)),
                    Q(
                      FL_I18N.L("LIFE_EVENTS_REJECTED"),
                      FL_I18N.L("CARTEL_DOESN_T_WANT_TO_BE", { A: A(a) }),
                      FL_I18N.L("CARTEL_DIDN_T_WANT_TO_BE", { A: A(a) }),
                    ))
                : "expose" === s
                  ? iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("CARTEL_ACCUSE_OF_TALKING_TO_THE_2", { A: A(a) }), () =>
                      (function (e) {
                        const t = v();
                        if ((screen.classList.remove("open"), e.rat))
                          return (
                            (e.alive = !1),
                            (e.how = FL_I18N.L("CARTEL_KILLED_AS_A_RAT")),
                            (t.standing = C(t.standing + 15)),
                            (t.notoriety = C(t.notoriety + 5)),
                            say(FL_I18N.L("CARTEL_I_EXPOSED_AS_A_DEA", { A: A(e), H: H(t.name), J: j(e) })),
                            notice(
                              FL_I18N.L("CARTEL_RAT_EXPOSED"),
                              FL_I18N.L("CARTEL_YOU_WERE_RIGHT_HAD_BEEN", { A: A(e), P: P(e) }),
                              null,
                              !0,
                            )
                          );
                        if (((t.standing = C(t.standing - 15)), (e.rel = clamp(e.rel - 30)), chance(0.1)))
                          return (
                            say(FL_I18N.L("CARTEL_DECIDED_I_WAS_THE_RAT", { H: H(t.name) })),
                            setTimeout(
                              () => die(FL_I18N.L("CARTEL_BEING_KILLED_BY_FOR_MAKING", { X: x(t.name) })),
                              300,
                            )
                          );
                        say(FL_I18N.L("CARTEL_I_ACCUSED_OF_BEING_A", { A: A(e), X: x(t.name) })),
                          notice(
                            FL_I18N.L("CARTEL_NO_PROOF"),
                            FL_I18N.L("CARTEL_NOBODY_BELIEVES_YOU_AND_IS", { A: A(e) }),
                            () => {
                              chance(0.4) && queuePopup(() => Se(e));
                            },
                            !0,
                          );
                      })(a),
                    )
                  : "kill" === s
                    ? iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("CARTEL_ARE_YOU_SURE_YOU_WANT", { A: A(a) }), () =>
                        (function (e) {
                          const t = v();
                          if (
                            (screen.classList.remove("open"),
                            mischief(),
                            n("a16_sndGunshot.wav"),
                            chance(0.75 - 0.08 * e.rank))
                          ) {
                            if (
                              ((e.alive = !1),
                              (e.how = "killed"),
                              (t.notoriety = C(t.notoriety + 10)),
                              (t.heat = C(t.heat + 8)),
                              say(FL_I18N.L("CARTEL_I_HAD_OF_KILLED", { A: A(e), X: x(t.name) })),
                              chance(0.3 + 0.1 * e.rank))
                            ) {
                              const a = z();
                              return notice(
                                FL_I18N.L("CARTEL_FOUND_OUT"),
                                FL_I18N.L("CARTEL_FOUND_OUT_YOU_HAD_KILLED", { H: H(t.name), A: A(e) }),
                                () =>
                                  queuePopup(() => {
                                    if (chance(0.35))
                                      return (
                                        say(FL_I18N.L("CARTEL_KILLED_ME_FOR_MURDERING_ONE", { H: H(t.name) })),
                                        die(FL_I18N.L("CARTEL_BEING_KILLED_BY_FOR_MURDERING", { X: x(t.name), A: A(e) }))
                                      );
                                    (t.standing = C(t.standing - 25)),
                                      (state.stats.Health = clamp(state.stats.Health - rint(20, 40))),
                                      hurt(),
                                      renderStats(),
                                      notice(
                                        FL_I18N.L("CARTEL_PUNISHED"),
                                        FL_I18N.L("CARTEL_LET_YOU_LIVE_BARELY", { A: a ? A(a) : FL_I18N.L("CARTEL_THE_CARTEL") }),
                                        null,
                                        !0,
                                      );
                                  }),
                                !0,
                              );
                            }
                            return (
                              chance(0.12) && setTimeout(() => arrest("murder"), 900),
                              notice(FL_I18N.L("MAFIA_DONE"), FL_I18N.L("CARTEL_IS_DEAD_NOBODY_KNOWS_IT", { A: A(e) }), null, !0)
                            );
                          }
                          say(FL_I18N.L("CARTEL_MY_HIT_ON_FAILED", { A: A(e) })),
                            queuePopup(() => Se(e)),
                            notice(FL_I18N.L("HOUSING_CARS_FAILED"), FL_I18N.L("CARTEL_SURVIVED_AND_KNOWS_WHO_SENT", { A: A(e), E: E(e) }), null, !0);
                        })(a),
                      )
                    : void 0;
        }),
    );
  }
  function Se(e) {
    if (L()) {
      if ((n("a16_sndGunCock.wav"), chance(0.1)))
        return (
          say(FL_I18N.L("CARTEL_KILLED_ME_FOR_DISRESPECTING", { A: A(e), J: j(e) })),
          setTimeout(() => die(FL_I18N.L("CARTEL_BEING_SHOT_BY_OF", { A: A(e), X: x(v().name) })), 300)
        );
      (state.stats.Health = clamp(state.stats.Health - rint(15, 35))),
        hurt(),
        renderStats(),
        say(FL_I18N.L("CARTEL_PISTOL_WHIPPED_ME_FOR_DISRESPECTING", { A: A(e), J: j(e) })),
        notice(FL_I18N.L("DEATH_AND_DISRESPECT"), FL_I18N.L("CARTEL_DIDN_T_TAKE_KINDLY_TO", { A: A(e) }), null, !0);
    }
  }
  function Ce() {
    const e = v();
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("CARTEL_VEHICLES")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = se),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("CARTEL_YOUR_VEHICLES")}</div>` +
        b
          .map((t) => {
            const a = e.vehicles.includes(t.k);
            return `<div class="row ct-job${a ? "" : " dis"}" data-v="${t.k}"><img src="${t.ico}" style="object-fit:contain"><div class="t"><b>${t.n}</b><span class="ct-line">${a ? FL_I18N.L("CARTEL_CARRIES", { TO_LOCALE_STRING: t.cap.toLocaleString(), VALUE: { road: FL_I18N.L("SMUGGLING_BY_ROAD"), sea: FL_I18N.L("SMUGGLING_BY_SEA"), air: FL_I18N.L("SMUGGLING_BY_AIR") }[t.route] }) : FL_I18N.L("CARTEL_THE_CARTEL_GIVES_YOU_ONE", { T: T(t.rank, PG()) })}</span></div>${a ? DOTS : ""}</div>`;
          })
          .join("")),
      sList.querySelectorAll("[data-v]").forEach(
        (e) =>
          (e.onclick = () => {
            if (e.classList.contains("dis")) return;
            const t = N(e.dataset.v);
            play("choice"),
              K({
                tag: FL_I18N.L("CARTEL_VEHICLE"),
                icon: t.ico,
                title: t.n,
                close: !0,
                lead: t.d,
                rows: [
                  [FL_I18N.L("SMUGGLING_CARRIES_2"), FL_I18N.L("SMUGGLING_UNITS_OF_SPACE", { TO_LOCALE_STRING: t.cap.toLocaleString() })],
                  [
                    FL_I18N.L("CARTEL_GETS_PULLED_OVER"),
                    t.stop <= 0.05 ? FL_I18N.L("SMUGGLING_ALMOST_NEVER") : t.stop <= 0.09 ? FL_I18N.L("SMUGGLING_RARELY") : FL_I18N.L("SMUGGLING_SOMETIMES"),
                  ],
                  [FL_I18N.L("CARTEL_HIDES_THE_LOAD"), t.hide >= 0.6 ? FL_I18N.L("MINING_AND_WELL") : t.hide >= 0.35 ? FL_I18N.L("FIRST_DATE_OKAY") : FL_I18N.L("CARTEL_BARELY")],
                  [FL_I18N.L("SMUGGLING_CAN_OUTRUN_COPS"), t.run ? (t.run >= 0.5 ? FL_I18N.L("SMUGGLING_USUALLY") : FL_I18N.L("SMUGGLING_SOMETIMES")) : FL_I18N.L("WAR_AND_NO")],
                ],
              });
          }),
      ),
      (sList.scrollTop = 0);
  }
  function Me() {
    const e = v(),
      a = V();
    if (4 === e.rank) return Q(FL_I18N.L("MY_JOB_PROMOTION"), FL_I18N.L("CARTEL_YOU_RE_ALREADY_ANSWERS_TO", { S: S(), H: H(e.name) }));
    if (e.did.ask === state.age) return Q(FL_I18N.L("MY_JOB_PROMOTION"), FL_I18N.L("CARTEL_YOU_ALREADY_ASKED_TO_MOVE"));
    (e.did.ask = state.age), screen.classList.remove("open");
    const o = e.rank + 1,
      s = [3, 4, 5, 6][e.rank],
      r = U(o) < g[o];
    return e.debt > 0
      ? (say(FL_I18N.L("CARTEL_I_ASKED_TO_MOVE_UP")),
        notice(
          FL_I18N.L("CARTEL_ARE_YOU_SERIOUS"),
          FL_I18N.L("CARTEL_LAUGHS_IN_YOUR_FACE_PAY", { A: a ? A(a) : FL_I18N.L("CARTEL_YOUR_BOSS") }),
          null,
          !0,
        ))
      : e.runsRank < s || e.standing < 55
        ? (say(FL_I18N.L("CARTEL_I_ASKED_TO_MOVE_UP_2")),
          notice(
            FL_I18N.L("CHURCH_NOT_YET"),
            FL_I18N.L("CARTEL_WANTS_TO_SEE_MORE_FROM", { A: a ? A(a) : FL_I18N.L("CARTEL_YOUR_BOSS"), S: s, RUNS_RANK: e.runsRank }),
            null,
            !0,
          ))
        : r
          ? chance(0.45 + e.standing / 200)
            ? Ye(o)
            : (say(FL_I18N.L("CARTEL_I_ASKED_TO_MOVE_UP_3")),
              void notice(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), FL_I18N.L("CARTEL_DOESN_T_THINK_YOU_RE", { A: a ? A(a) : FL_I18N.L("CARTEL_YOUR_BOSS") }), null, !0))
          : 4 === o
            ? (function () {
                const e = v(),
                  a = z();
                if (!a) return Ye(4);
                K({
                  tag: FL_I18N.L("JOBS_CARTEL"),
                  icon: t("crown"),
                  title: FL_I18N.L("CARTEL_THE_TOP_SPOT"),
                  lead: FL_I18N.L("CARTEL_ISN_T_GOING_ANYWHERE_ON", { A: A(a), I: I(a), T: T(4, PG()) }),
                  choices: [
                    [
                      FL_I18N.L("CARTEL_TAKE_OUT_THE_PATRO_N"),
                      () => (
                        n("a16_sndGunshot.wav"),
                        mischief(),
                        chance(0.4 + e.standing / 300)
                          ? ((a.alive = !1),
                            (a.how = FL_I18N.L("CARTEL_KILLED_IN_A_COUP")),
                            (e.notoriety = C(e.notoriety + 25)),
                            say(FL_I18N.L("CARTEL_I_HAD_KILLED_AND_TOOK", { A: A(a), X: x(e.name) })),
                            Ye(4))
                          : chance(0.5)
                            ? (say(FL_I18N.L("CARTEL_MY_COUP_AGAINST_FAILED_AND", { A: A(a), E: E(a) })),
                              setTimeout(() => die(FL_I18N.L("CARTEL_BEING_EXECUTED_BY_AFTER_A", { A: A(a) })), 300))
                            : ((e.standing = C(e.standing - 40)),
                              (state.stats.Health = clamp(state.stats.Health - rint(30, 50))),
                              hurt(),
                              renderStats(),
                              void Q(
                                FL_I18N.L("CARTEL_COUP_FAILED"),
                                FL_I18N.L("CARTEL_YOUR_COUP_FAILED_LET_YOU", { A: A(a) }),
                                FL_I18N.L("CARTEL_MY_COUP_AGAINST_FAILED", { A: A(a) }),
                              ))
                      ),
                    ],
                    [
                      FL_I18N.L("MILEV_GENERAL_WAIT_YOUR_TURN"),
                      () =>
                        Q(
                          FL_I18N.L("CARTEL_PATIENCE"),
                          FL_I18N.L("CARTEL_YOU_DECIDE_TO_WAIT_PATRO"),
                          FL_I18N.L("CARTEL_I_DECIDED_TO_WAIT_MY"),
                        ),
                    ],
                  ],
                });
              })()
            : (say(FL_I18N.L("CARTEL_I_ASKED_TO_MOVE_UP_4")),
              notice(
                FL_I18N.L("CARTEL_NO_OPENINGS"),
                FL_I18N.L("CARTEL_THERE_S_NO_ROOM_ABOVE", { X: x(e.name) }),
                null,
                !0,
              ));
  }
  function Ye(e) {
    const t = v(),
      a = S();
    if (
      ((t.rank = e),
      (t.rankSince = state.age),
      (t.runsRank = 0),
      (t.standing = C(Math.max(t.standing, 55))),
      e >= 3)
    ) {
      _()
        .filter((t) => t.rank === e)
        .slice(g[e] - 1)
        .forEach((t) => (t.rank = e - 1));
    }
    const o = b.find((a) => a.rank === e && !t.vehicles.includes(a.k));
    o && t.vehicles.push(o.k),
      (t.jobs = null),
      oe(),
      n("a16_sndGunCock.wav"),
      say(FL_I18N.L("CARTEL_I_MOVED_UP_FROM_TO", { A: a, S: S(), X: x(t.name) })),
      K({
        you: !0,
        icon: y[e].ico,
        title: S(),
        lead: FL_I18N.L("CARTEL_HAS_MADE_YOU", { H: H(t.name), S: S(), D: y[e].d }),
        rows: [
          [FL_I18N.L("CARTEL_YOUR_CUT"), FL_I18N.L("CARTEL_OF_EVERY_LOAD", { ROUND: Math.round(100 * y[e].cut) })],
          [FL_I18N.L("CARTEL_LOADS_UP_TO"), R(y[e].maxLoad)],
          [
            FL_I18N.L("CARTEL_NEW_PRODUCT"),
            $.filter((t) => t.rank === e)
              .map((e) => e.n)
              .join(", ") || FL_I18N.L("CARTEL_BIGGER_LOADS"),
          ],
          ...(o ? [[FL_I18N.L("CARTEL_NEW_VEHICLE"), o.n]] : []),
        ],
        ok: () => {},
      });
  }
  function Ae() {
    const e = v();
    if (e.debt > 0)
      return Q(
        FL_I18N.L("MILEV_SEALS_LEAVE"),
        FL_I18N.L("CARTEL_YOU_CAN_T_JUST_WALK", { X: x(e.name), R: R(e.debt) }),
      );
    iosConfirm(
      FL_I18N.L("JOBS_AND_CONFIRM"),
      e.rank >= 2
        ? FL_I18N.L("CARTEL_YOU_KNOW_TOO_MUCH_WALKING", { X: x(e.name) })
        : FL_I18N.L("CARTEL_ARE_YOU_SURE_YOU_WANT_2", { X: x(e.name) }),
      () => {
        screen.classList.remove("open");
        const t = e.rank < 2 ? chance(0.85) : chance(0.4);
        if (
          ((e.active = !1),
          state.job && state.job.cartel && (state.job = null),
          renderAvatar(),
          renderStats(),
          say(FL_I18N.L("CARTEL_I_STOPPED_WORKING_FOR", { X: x(e.name) })),
          t)
        )
          return notice(FL_I18N.L("MAFIA_OUT"), FL_I18N.L("CARTEL_YOU_WALKED_AWAY_FROM", { X: x(e.name) }), null, !0);
        (e.hunted = state.age),
          notice(
            FL_I18N.L("MINING_AND_MARKED"),
            FL_I18N.L("CARTEL_DOESN_T_LET_PEOPLE_WITH", { H: H(e.name) }),
            null,
            !0,
          );
      },
    );
  }
  const je = [1, 3, 10, 40, 150],
    Ee = (e) => 100 * Math.round((e * je[v().rank]) / 100),
    Pe = [1, 2, 4, 10, 25],
    Ie = (e, t) => {
      const a = v();
      return t && (a.did[e] = state.age), a.did[e] === state.age;
    },
    xe = (e, t) => (
      (state.stats.Health = clamp(state.stats.Health - rint(e, t))),
      hurt(),
      renderStats(),
      state.stats.Health <= 0
    ),
    He = (e) =>
      Array.from({ length: e }, () => {
        const e = chance(0.6) ? "m" : "f",
          t = rint(20, 65);
        return { first: uname(e), last: any(LAST), g: e, age: t, at: state.age, look: randomLook(e, t) };
      }),
    Re = (e, t) => ({ name: `${e.first} ${e.last}`, look: e.look, g: e.g, age: M(e), mood: t }),
    Be = (e, a, o, n) => {
      o && say(o), renderStats(), K({ tag: FL_I18N.L("JOBS_CARTEL"), icon: t("mafia-mx"), title: e, lead: a, ok: n || se });
    };
  const De = { weed: 2.2, shrooms: 2.5, pills: 3, meth: 3, coke: 2.6, heroin: 3, fent: 4 };
  function Oe() {
    const t = v(),
      a = (function () {
        const e = v();
        if (e.stock && e.stock.age === state.age) return e.stock.units;
        const t = {
          weed: [8e3, 2e4],
          shrooms: [1500, 5e3],
          pills: [500, 2e3],
          meth: [800, 3e3],
          coke: [400, 2500],
          heroin: [100, 900],
          fent: [80, 600],
        };
        return (e.stock = { age: state.age, units: Object.fromEntries($.map((e) => [e.k, rint(...t[e.k])])) })
          .units;
      })();
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("CARTEL_SUPPLY_NETWORK_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = se);
    const o = $.reduce((e, t) => e + a[t.k] * t.value, 0);
    (sList.innerHTML =
      `<div class="row ct-job dis"><img src="${e("1f4e6")}"><div class="t"><b>${FL_I18N.L("CARTEL_S_STOCKPILE", { H: H(t.name) })}</b><span class="ct-line">${FL_I18N.L("TIMBER_METALS_WORTH")} <strong class="ct-green">${R(o)}</strong> wholesale</span></div></div><div class="sec">${FL_I18N.L("ACCOUNT_MARKET_INVENTORY_2")}</div>` +
      $.map((e) => {
        const o = e.rank <= t.rank;
        return `<div class="row ct-job" data-sp="${e.k}"><img src="${e.ico}"><div class="t"><b>${e.n}</b><span class="ct-line">${FL_I18N.L("CARTEL_PER", { TO_LOCALE_STRING: a[e.k].toLocaleString(), UNITS: e.units || e.unit + "s", R: R(e.value), UNIT: e.unit })}</span><span class="ct-line">${o ? `<strong class="ct-green">${FL_I18N.L("CARTEL_YOU_CAN_MOVE_THIS")}</strong>` : `<strong class="ct-red">${FL_I18N.L("CARTEL_UNLOCKS_AT", { T: T(e.rank, PG()) })}</strong>`}</span></div>${DOTS}</div>`;
      }).join("")),
      sList.querySelectorAll("[data-sp]").forEach(
        (e) =>
          (e.onclick = () => {
            const o = O(e.dataset.sp);
            play("choice"),
              K({
                tag: FL_I18N.L("CARTEL_SUPPLY_NETWORK"),
                icon: o.ico,
                title: o.n,
                close: !0,
                html: `<div class="cf-spr"><img src="${o.ico}" alt=""></div>`,
                rows: [
                  [FL_I18N.L("CARTEL_IN_STOCK"), `${a[o.k].toLocaleString()} ${o.units || o.unit + "s"}`],
                  [FL_I18N.L("CARTEL_WHOLESALE"), FL_I18N.L("CARTEL_PER_2", { R: R(o.value), UNIT: o.unit })],
                  [FL_I18N.L("CARTEL_STREET_PRICE"), FL_I18N.L("CARTEL_PER_2", { R: R(o.value * De[o.k]), UNIT: o.unit })],
                  [FL_I18N.L("CARTEL_STOCKPILE_WORTH"), R(a[o.k] * o.value)],
                  [FL_I18N.L("CARTEL_YOUR_CUT_ON_A_LOAD"), `${Math.round(100 * y[t.rank].cut)}%`],
                  [FL_I18N.L("CARTEL_CLEARED_TO_MOVE_IT"), o.rank <= t.rank ? FL_I18N.L("WAR_AND_YES") : `At ${T(o.rank, PG())}`],
                ],
              });
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const Ne = [
    [
      FL_I18N.L("CARTEL_A_RIVAL_CARTEL_IS_MOVING"),
      [
        [FL_I18N.L("CARTEL_PUSH_FOR_WAR"), 6],
        [FL_I18N.L("CARTEL_SUGGEST_A_TRUCE"), 3],
        [FL_I18N.L("MILEV_GENERAL_STAY_QUIET"), 1],
      ],
    ],
    [
      FL_I18N.L("CARTEL_SOMEONE_INSIDE_HAS_BEEN_TALKING"),
      [
        [FL_I18N.L("CARTEL_VOLUNTEER_TO_FIND_THE_RAT"), 7],
        [FL_I18N.L("CARTEL_SUGGEST_CUTTING_OFF_THE_NEW"), 3],
        [FL_I18N.L("MILEV_GENERAL_STAY_QUIET"), 1],
      ],
    ],
    [
      FL_I18N.L("CARTEL_A_SHIPMENT_WENT_MISSING_AT"),
      [
        [FL_I18N.L("CARTEL_OFFER_TO_FIX_THE_ROUTE"), 6],
        [FL_I18N.L("CARTEL_BLAME_THE_BORDER_CREW"), 2],
        [FL_I18N.L("MILEV_GENERAL_STAY_QUIET"), 1],
      ],
    ],
    [
      FL_I18N.L("CARTEL_A_POLITICIAN_WANTS_A_BIGGER"),
      [
        [FL_I18N.L("CARTEL_PAY_HIM"), 4],
        [FL_I18N.L("CARTEL_FIND_SOMEONE_CHEAPER"), 5],
        [FL_I18N.L("MILEV_GENERAL_STAY_QUIET"), 1],
      ],
    ],
    [
      FL_I18N.L("CARTEL_THE_CARTEL_NEEDS_A_NEW"),
      [
        [FL_I18N.L("CARTEL_SUGGEST_BUYING_CAR_WASHES"), 5],
        [FL_I18N.L("CARTEL_SUGGEST_A_CASINO"), 6],
        [FL_I18N.L("MILEV_GENERAL_STAY_QUIET"), 1],
      ],
    ],
  ];
  function Ge() {
    const t = v(),
      a = z();
    if (Ie("meet")) return Be(FL_I18N.L("CARTEL_SECRET_MEETINGS"), FL_I18N.L("CARTEL_THERE_ARE_NO_MORE_MEETINGS"));
    const [o, n] = any(Ne),
      s = any([
        FL_I18N.L("CARTEL_A_RANCH_IN_THE_MOUNTAINS"),
        FL_I18N.L("CARTEL_THE_BACK_ROOM_OF_A"),
        FL_I18N.L("CARTEL_A_YACHT_OFF_THE_COAST"),
        FL_I18N.L("CARTEL_AN_EMPTY_CHURCH"),
      ]);
    K({
      tag: FL_I18N.L("CARTEL_SECRET_MEETING"),
      person: a ? Z(a) : null,
      icon: e("1f92b"),
      title: FL_I18N.L("CARTEL_SECRET_MEETING"),
      close: !0,
      lead: `${FL_I18N.L("CARTEL_THE_BOSSES_MEET_AT_PHONES", { S: s })}<br><br>${FL_I18N.L("CARTEL_BRINGS_UP_THE_FIRST_ITEM", { A: a ? A(a) : FL_I18N.L("CARTEL_THE_PATRO_N"), VALUE: o.charAt(0).toLowerCase() + o.slice(1) })}<br><br>${FL_I18N.L("CARTEL_WHAT_DO_YOU_SAY")}`,
      choices: n.map(([e, o]) => [
        e,
        () => {
          Ie("meet", !0);
          const e = o <= 1 || chance(0.75),
            n = e ? o + rint(0, 2) : -rint(2, 5);
          (t.standing = C(t.standing + n)),
            a && (a.rel = clamp(a.rel + (e ? rint(1, 4) : -rint(2, 6)))),
            (state.job.perf = t.standing),
            Be(
              e ? FL_I18N.L("CARTEL_GOOD_CALL") : FL_I18N.L("CARTEL_BAD_CALL"),
              e
                ? FL_I18N.L("CARTEL_NODS_PEOPLE_AT_THE_TABLE", { A: a ? A(a) : FL_I18N.L("CARTEL_THE_PATRO_N") })
                : FL_I18N.L("CARTEL_SHOOTS_YOU_A_LOOK_THAT", { A: a ? A(a) : FL_I18N.L("CARTEL_THE_PATRO_N") }),
              FL_I18N.L("CARTEL_I_ATTENDED_A_SECRET_MEETING", { X: x(t.name) }),
            );
        },
      ]),
    });
  }
  function qe() {
    const e = v();
    if (e.debtors && e.debtors.age === state.age) return e.debtors.list;
    const t = [
      FL_I18N.L("CARTEL_A_STREET_DEALER_WHO_CAME"),
      FL_I18N.L("CARTEL_A_CLUB_OWNER_WHO_TOOK"),
      FL_I18N.L("CARTEL_A_GAMBLER_WHO_BORROWED_FROM"),
      FL_I18N.L("CARTEL_A_TRUCKER_WHO_LOST_A"),
      FL_I18N.L("CARTEL_A_CORNER_BOSS_SKIMMING_OFF"),
      FL_I18N.L("CARTEL_A_BUSINESSMAN_WHO_TOOK_A"),
    ];
    return (e.debtors = {
      age: state.age,
      list: He(rint(3, 5)).map((e) => ({
        ...e,
        why: any(t),
        owes: Ee(rint(2e3, 9e3)),
        fear: rint(10, 50),
        grit: rint(10, 90),
        done: !1,
      })),
    }).list;
  }
  const We = 0.25;
  function Fe() {
    const e = v(),
      t = qe();
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("CARTEL_COLLECT_DEBTS_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = se),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("CARTEL_PEOPLE_WHO_OWE", { X: x(e.name) })}</div>` +
        t
          .map((e, t) => {
            const a = e.done && !e.refused;
            return `<div class="row ct-job${a ? " dis" : e.refused ? " ct-grey" : ""}" data-db="${t}"><i class="face" data-dbf="${t}"></i><div class="t"><b>${e.first} ${e.last}</b><span class="ct-line">${e.refused ? `<strong class="ct-red">${FL_I18N.L("CARTEL_REFUSED_TO_PAY")}</strong>` : e.done ? e.done : `${e.why.charAt(0).toUpperCase() + e.why.slice(1)}`}</span><span class="ct-line">${e.refused ? FL_I18N.L("CARTEL_YOU_CAN_STILL_DEAL_WITH") : e.done ? "" : `${FL_I18N.L("CARTEL_OWES")} <strong class="ct-red">${R(e.owes)}</strong> ${FL_I18N.L("CARTEL_YOU_KEEP", { ROUND: Math.round(100 * We) })}`}</span></div>${a ? "" : DOTS}</div>`;
          })
          .join("")),
      sList.querySelectorAll("i.face").forEach((e) => {
        const a = t[+e.dataset.dbf];
        e.replaceWith(npcFace(a.look, a.g, M(a), a.refused ? "angry" : a.done ? "sad" : "happy", "face"));
      }),
      sList.querySelectorAll("[data-db]").forEach(
        (e) =>
          (e.onclick = () => {
            if (e.classList.contains("dis")) return;
            play("choice");
            const a = t[+e.dataset.db];
            a.refused ? _e(a) : Je(a, 0);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function _e(t) {
    const a = v(),
      o = `${t.first} ${t.last}`;
    K({
      tag: FL_I18N.L("CARTEL_DEBTOR"),
      person: Re(t, "angry"),
      icon: e("1f4b5"),
      title: o,
      close: Fe,
      lead: FL_I18N.L("CARTEL_REFUSED_TO_PAY_THE_OWES", { O: o, R: R(t.owes), E: E(t), X: x(a.name) }),
      choices: [
        [FL_I18N.L("CARTEL_RAID_THEIR_HOUSE"), () => et(t)],
        [FL_I18N.L("CARTEL_WHACK_THEM"), () => Qe(t, () => _e(t))],
        [FL_I18N.L("MAFIA_LEAVE_THEM_ALONE"), Fe],
      ],
    });
  }
  const ze = (e) => {
      const t = v();
      return (
        (t.extortions = (t.extortions || 0) + 1),
        !!chance(0.2) &&
          ((function (e) {
            const t = v(),
              a = `${e.first} ${e.last}`,
              o = Math.max(1, t.extortions || 1),
              n = FL_I18N.L("CARTEL_AND_INVOLVEMENT_WITH_A_DRUG", { COUNTS: counts(o, "extortion") });
            (CHARGES[n] = [Math.min(2 + o, 12), Math.min(6 + 3 * o, 30)]),
              (t.extortions = 0),
              (t.heat = C(t.heat + 15)),
              say(FL_I18N.L("CARTEL_CALLED_THE_POLICE_ON_ME", { A: a, X: x(t.name) })),
              s("siren.mp3", 0.4),
              setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400),
              notice(
                FL_I18N.L("CARTEL_POLICE"),
                FL_I18N.L("CARTEL_CALLED_THE_POLICE_SQUAD_CARS", { A: a }),
                () => {
                  evWrap.classList.remove("open"), screen.classList.remove("open"), busted(n);
                },
                !0,
              );
          })(e),
          !0)
      );
    },
    Ve = [
      [FL_I18N.L("MAFIA_SLASH_THEIR_TIRES"), "slashed {n}'s tires", 1],
      [FL_I18N.L("MAFIA_SMASH_THEIR_CAR_WINDOWS"), "smashed the windows of {n}'s car", 1],
      [FL_I18N.L("CARTEL_TORCH_THEIR_CAR"), "set {n}'s car on fire", 2],
      [FL_I18N.L("CARTEL_LEAVE_A_BULLET_IN_THEIR"), "left a bullet in {n}'s mailbox", 2],
      [FL_I18N.L("CARTEL_SHOW_UP_AT_THEIR_KID"), "showed up outside {n}'s kid's school", 3],
      [FL_I18N.L("CARTEL_HANG_THEM_OFF_A_BRIDGE"), "hung {n} off a bridge by the ankles", 3],
    ],
    Ue = [
      [FL_I18N.L("CARTEL_BREAK_THEIR_FINGERS"), "broke {n}'s fingers"],
      [FL_I18N.L("CARTEL_PISTOL_WHIP_THEM"), "pistol-whipped {n}"],
      [FL_I18N.L("MAFIA_SLEDGEHAMMER_TO_THE_KNEECAP"), "took a sledgehammer to {n}'s kneecap"],
      [FL_I18N.L("CARTEL_DRAG_THEM_BEHIND_A_TRUCK"), "dragged {n} behind a truck"],
      [FL_I18N.L("CARTEL_GIVE_THEM_A_BEATING"), "gave {n} a beating"],
    ],
    Ke = [
      [FL_I18N.L("CARTEL_SHOOT_THEM"), "shot {n}"],
      ["Drive-by", "had {n} killed in a drive-by"],
      [FL_I18N.L("CARTEL_CAR_BOMB"), "blew up {n} with a car bomb"],
      [FL_I18N.L("CARTEL_STAB_THEM"), "stabbed {n}"],
      [FL_I18N.L("CARTEL_MAKE_THEM_DISAPPEAR"), "made {n} disappear"],
    ];
  function Je(o, s, r) {
    const i = v(),
      l = `${o.first} ${o.last}`,
      c = Math.max(0.05, (o.fear + i.notoriety / 3 - o.grit / 2) / 100),
      d = Math.random(),
      u = r ? r.offer : 100 * Math.round((o.owes * (0.3 + 0.4 * Math.random())) / 100),
      h = r ? r.kind : d < c ? "full" : d < c + 0.45 ? "part" : "refuse",
      p =
        "full" === h
          ? FL_I18N.L("CARTEL_NERVOUSLY_HANDS_OVER_THE_FULL", { FIRST: o.first, R: R(o.owes) })
          : "part" === h
            ? FL_I18N.L("CARTEL_SWEARS_ONLY_HAS_RIGHT_NOW", { FIRST: o.first, E: E(o), R: R(u) })
            : FL_I18N.L("CARTEL_SAYS_DOESN_T_HAVE_A", { FIRST: o.first, E: E(o) }),
      f = () => Je(o, s, { kind: h, offer: u }),
      m = [];
    "refuse" !== h &&
      m.push([
        FL_I18N.L("CARTEL_TAKE_THE", { R: R("full" === h ? o.owes : u) }),
        () => {
          ze(o) || tt(o, "full" === h ? o.owes : u);
        },
      ]),
      m.push([
        FL_I18N.L("MAFIA_SCARE_THEM"),
        () =>
          J(
            {
              tag: FL_I18N.L("CARTEL_COLLECT_DEBTS"),
              icon: t("angry"),
              title: FL_I18N.L("MAFIA_SCARE"),
              close: f,
              lead: FL_I18N.L("CARTEL_HOW_WILL_YOU_SCARE", { L: l }),
            },
            Ve,
            FL_I18N.L("MAFIA_SCARE_THEM"),
            ([, e, t]) => {
              const a = e.replace("{n}", l);
              if (
                ((o.fear = C(o.fear + 10 * t + rint(5, 12))),
                (i.notoriety = C(i.notoriety + t)),
                say(`I ${a}.`),
                !ze(o))
              )
                return chance(o.fear >= 70 ? 0.75 : o.fear >= 45 ? 0.5 : 0.25)
                  ? (say(FL_I18N.L("CARTEL_PAID_UP", { L: l })), tt(o, o.owes))
                  : s < 2
                    ? Je(o, s + 1)
                    : void Xe(o, FL_I18N.L("CARTEL_YOU_BUT_STILL_WON_T", { A: a, FIRST: o.first }));
            },
          ),
      ]),
      m.push([
        FL_I18N.L("MAFIA_SHAKE_THEM_DOWN"),
        () =>
          J(
            {
              tag: FL_I18N.L("CARTEL_COLLECT_DEBTS"),
              icon: t("fist"),
              title: FL_I18N.L("MAFIA_SHAKEDOWN"),
              close: f,
              lead: FL_I18N.L("CARTEL_HOW_WILL_YOU_SHAKE_DOWN", { L: l }),
            },
            Ue,
            FL_I18N.L("MAFIA_SHAKE_THEM_DOWN"),
            ([, e]) => {
              const t = e.replace("{n}", l);
              if (
                (n("a16_sndSuccessfulShakedown.wav"),
                (o.fear = C(o.fear + rint(15, 30))),
                (i.notoriety = C(i.notoriety + rint(3, 6))),
                say(`I ${t}.`),
                !ze(o))
              )
                return chance(0.65)
                  ? (say(FL_I18N.L("CARTEL_PAID_UP", { L: l })),
                    tt(o, "part" === h ? Math.max(u, 100 * Math.round((0.8 * o.owes) / 100)) : o.owes))
                  : void Xe(o, FL_I18N.L("CARTEL_YOU_BUT_STILL_WON_T_2", { T: t, FIRST: o.first }));
            },
          ),
      ]),
      m.push([FL_I18N.L("CARTEL_RAID_THEIR_HOUSE"), () => et(o)]),
      m.push([FL_I18N.L("CARTEL_WHACK_THEM"), () => Qe(o, f)]),
      m.push([
        FL_I18N.L("MAFIA_LEAVE_THEM_ALONE"),
        () => {
          "refuse" === h && ((o.refused = !0), (o.done = FL_I18N.L("CARTEL_REFUSED_TO_PAY"))), Fe();
        },
      ]),
      K({
        tag: FL_I18N.L("CARTEL_DEBTOR"),
        person: Re(o, "refuse" === h ? "angry" : "sad"),
        icon: e("1f4b5"),
        title: FL_I18N.L("CARTEL_COLLECT_DEBTS"),
        lead: `${s ? "" : `${FL_I18N.L("CARTEL_YOU_TRACK_DOWN_WHO_OWES", { L: l, WHY: o.why, X: x(i.name), R: R(o.owes) })}<br><br>`}${p}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        bars: [[FL_I18N.L("MAFIA_FEAR"), o.fear, a]],
        choices: m,
      });
  }
  function Xe(e, t) {
    (e.refused = !0),
      (e.done = FL_I18N.L("CARTEL_REFUSED_TO_PAY")),
      Be(
        FL_I18N.L("CARTEL_WON_T_PAY"),
        `${t}<br><br>${FL_I18N.L("CARTEL_THEY_RE_GREYED_OUT_ON")}`,
        FL_I18N.L("CARTEL_REFUSED_TO_PAY_WHAT_OWES", { FIRST: e.first, LAST: e.last, E: E(e) }),
        Fe,
      );
  }
  const Ze = 0.3;
  function Qe(e, a) {
    const o = v(),
      r = `${e.first} ${e.last}`;
    J(
      {
        tag: FL_I18N.L("CARTEL_COLLECT_DEBTS"),
        icon: t("gun"),
        title: FL_I18N.L("MAFIA_WHACK"),
        close: a,
        lead: FL_I18N.L("CARTEL_HOW_WILL_YOU_DEAL_WITH", { R: r }),
      },
      Ke,
      FL_I18N.L("MILEV_RANGERS_DO_IT"),
      ([, t]) => {
        const a = t.replace("{n}", r);
        if (
          (n("a16_sndGunshot.wav"),
          mischief(),
          (o.notoriety = C(o.notoriety + rint(10, 16))),
          (o.heat = C(o.heat + rint(5, 12))),
          qe().forEach((t) => {
            t !== e && (t.fear = C(t.fear + 20));
          }),
          (e.refused = !1),
          (e.done = FL_I18N.L("CARTEL_DEAD_THE_MESSAGE_WAS_SENT")),
          (o.standing = C(o.standing + 4)),
          (state.job.perf = o.standing),
          say(FL_I18N.L("CARTEL_I_OVER_A_DEBT_OWED", { A: a, X: x(o.name) })),
          chance(Ze))
        )
          return (
            s("siren.mp3", 0.4),
            notice(
              FL_I18N.L("CARTEL_POLICE"),
              FL_I18N.L("CARTEL_SOMEONE_SAW_WHAT_HAPPENED_TO", { R: r }),
              () => {
                evWrap.classList.remove("open"), screen.classList.remove("open"), busted("murder");
              },
              !0,
            )
          );
        Be(FL_I18N.L("CARTEL_MESSAGE_SENT"), FL_I18N.L("CARTEL_YOU_NOBODY_ELSE_WHO_OWES", { A: a, X: x(o.name) }), null, Fe);
      },
    );
  }
  function et(a) {
    const o = v(),
      r = V() || z(),
      i = r ? A(r) : FL_I18N.L("CARTEL_YOUR_BOSS"),
      l = `${a.first} ${a.last}`;
    if (o.rank < 2) {
      (o.standing = C(o.standing - rint(6, 10))),
        r && (r.rel = clamp(r.rel - 8)),
        (state.job.perf = o.standing);
      const e = chance(0.3);
      return (
        e && xe(10, 25),
        say(FL_I18N.L("CARTEL_WAS_FURIOUS_THAT_A_ASKED", { I: i, TO_LOWER_CASE: S().toLowerCase() })),
        K({
          tag: r ? T(r.rank, r.g) : FL_I18N.L("JOBS_CARTEL"),
          person: r ? Z(r) : null,
          icon: t("angry"),
          title: FL_I18N.L("CARTEL_KNOW_YOUR_PLACE"),
          lead: `${FL_I18N.L("CARTEL_A_DOESN_T_RAID_HOUSES", { TO_LOWER_CASE: S().toLowerCase(), VALUE: e ? `<br><br>${FL_I18N.L("CARTEL_SLAPS_YOU_ACROSS_THE_FACE", { I: i })}` : "" })}<br><br>${FL_I18N.L("CARTEL_RAIDS_ARE_FOR_TRAFFICKERS_AND")}`,
          ok: Fe,
        })
      );
    }
    return Ie("raid-" + a.first + a.last)
      ? Be(FL_I18N.L("CARTEL_RAID"), FL_I18N.L("CARTEL_ALREADY_GAVE_YOU_AN_ANSWER", { I: i, L: l }), null, Fe)
      : (Ie("raid-" + a.first + a.last, !0),
        chance(0.45 + o.standing / 200 + (r ? r.rel / 400 : 0))
          ? void K({
              tag: r ? T(r.rank, r.g) : FL_I18N.L("JOBS_CARTEL"),
              person: r ? Z(r) : null,
              icon: e("1f3e0"),
              title: FL_I18N.L("CARTEL_PERMISSION_GRANTED"),
              lead: `${FL_I18N.L("CARTEL_YOU_ASK_FOR_PERMISSION_TO", { I: i, L: l })}<br><br>${FL_I18N.L("CARTEL_DO_IT_TAKE_WHATEVER_THEY")}`,
              choices: [
                [
                  FL_I18N.L("CARTEL_RAID_THEM"),
                  () =>
                    (function (t) {
                      const a = v(),
                        o = `${t.first} ${t.last}`;
                      mischief(),
                        n("door-open.mp3"),
                        (a.notoriety = C(a.notoriety + rint(4, 8))),
                        (a.heat = C(a.heat + rint(4, 8))),
                        say(FL_I18N.L("CARTEL_I_RAIDED_S_HOUSE_FOR", { O: o, X: x(a.name) }));
                      let r = "";
                      if (chance(0.35)) {
                        if ((n("a16_sndGunshot.wav"), xe(10, 35)))
                          return (
                            say(FL_I18N.L("CARTEL_KILLED_ME_WHEN_I_RAIDED", { O: o, I: I(t) })),
                            setTimeout(() => die(FL_I18N.L("CARTEL_BEING_SHOT_BY_DURING_A", { O: o })), 400)
                          );
                        r = `<br><br>${FL_I18N.L("CARTEL_PULLED_A_GUN_AND_HIT", { FIRST: t.first, J: j(t) })}`;
                      }
                      if (chance(Ze))
                        return (
                          s("siren.mp3", 0.4),
                          notice(
                            FL_I18N.L("CARTEL_POLICE"),
                            FL_I18N.L("CARTEL_A_NEIGHBOR_HEARD_THE_COMMOTION", { O: o, R: r }),
                            () => {
                              evWrap.classList.remove("open"),
                                screen.classList.remove("open"),
                                busted(FL_I18N.L("CARTEL_HOME_INVASION"));
                            },
                            !0,
                          )
                        );
                      const i = 100 * Math.round((t.owes * (0.8 + 2.2 * Math.random())) / 100),
                        l = i / je[a.rank],
                        c = l < 8e3 ? 0.4 : l < 18e3 ? 0.3 : 0.2,
                        d = 100 * Math.round((i * c) / 100);
                      dirtyPay(d),
                        (a.year += d),
                        (a.life += d),
                        renderStats(),
                        (t.refused = !1),
                        (t.done = FL_I18N.L("CARTEL_RAIDED_TOOK", { R: R(i) })),
                        (a.standing = C(a.standing + rint(6, 10))),
                        a.runsRank++,
                        (state.job.perf = a.standing),
                        s("paper-shuffle.mp3", 0.7, 1.1, 300, 1.3),
                        s("a16_sndChaChing.wav", 1, 1, 1200),
                        say(FL_I18N.L("CARTEL_I_TOOK_FROM_S_HOUSE", { R: R(i), O: o, R_2: R(d) })),
                        K({
                          tag: FL_I18N.L("CARTEL_RAID"),
                          icon: e("1f3e0"),
                          title: FL_I18N.L("CARTEL_RAIDED"),
                          lead: `${FL_I18N.L("CARTEL_YOU_TEAR_S_HOUSE_APART", { O: o, R: r })}<br><br>${FL_I18N.L("CARTEL_THE_BOSS_IS_IMPRESSED_YOUR")}`,
                          rows: [
                            [FL_I18N.L("CARTEL_CASH_FOUND"), R(i)],
                            [FL_I18N.L("CARTEL_YOUR_SHARE"), `${Math.round(100 * c)}% (${R(d)})`],
                            [FL_I18N.L("KID_EVENTS_HEALTH"), `${state.stats.Health}%`],
                          ],
                          ok: Fe,
                        });
                    })(a),
                ],
                [FL_I18N.L("CARTEL_CHANGE_YOUR_MIND"), Fe],
              ],
            })
          : ((o.standing = C(o.standing - 2)),
            K({
              tag: r ? T(r.rank, r.g) : FL_I18N.L("JOBS_CARTEL"),
              person: r ? Z(r) : null,
              icon: e("1f3e0"),
              title: FL_I18N.L("CARTEL_PERMISSION_DENIED"),
              lead: `${FL_I18N.L("CARTEL_YOU_ASK_FOR_PERMISSION_TO", { I: i, L: l })}<br><br>${FL_I18N.L("CARTEL_NO_TOO_MUCH_ATTENTION_RIGHT")}`,
              ok: Fe,
            })));
  }
  function tt(t, a) {
    const o = v(),
      n = 100 * Math.round((a * We) / 100);
    (t.done = FL_I18N.L("CARTEL_PAID", { R: R(a) })),
      dirtyPay(n),
      (o.year += n),
      (o.life += n),
      (o.standing = C(o.standing + rint(2, 5))),
      (state.job.perf = o.standing),
      s("paper-shuffle.mp3", 0.7, 1.1, 0, 1.3),
      s("a16_sndChaChing.wav", 1, 1, 900),
      say(FL_I18N.L("CARTEL_I_COLLECTED_OWED_TO_FROM", { R: R(a), X: x(o.name), FIRST: t.first, LAST: t.last, R_2: R(n) })),
      K({
        tag: FL_I18N.L("CARTEL_COLLECT_DEBTS"),
        icon: e("1f4b5"),
        title: FL_I18N.L("CARTEL_COLLECTED"),
        lead: FL_I18N.L("CARTEL_PAYS_UP_YOU_HAND_THE", { FIRST: t.first, X: x(o.name) }),
        rows: [
          [FL_I18N.L("CARTEL_COLLECTED"), R(a)],
          [FL_I18N.L("CARTEL_YOUR_CUT"), R(n)],
        ],
        ok: Fe,
      });
  }
  const at = [
    FL_I18N.L("CARTEL_TACO_STAND"),
    FL_I18N.L("JOBS_CAR_WASH"),
    FL_I18N.L("JOBS_NIGHTCLUB"),
    FL_I18N.L("FIGHT_EVENTS_BAR"),
    FL_I18N.L("JOBS_PHARMACY"),
    FL_I18N.L("JOBS_AUTO_SHOP"),
    FL_I18N.L("JOBS_RESTAURANT"),
    FL_I18N.L("JOBS_HOTEL"),
    FL_I18N.L("MAFIA_PAWN_SHOP"),
    FL_I18N.L("HOUSING_CARS_BAKERY"),
    FL_I18N.L("JOBS_GYM"),
    FL_I18N.L("JOBS_CASINO"),
    FL_I18N.L("RELATIONSHIPS_AND_GAS_STATION"),
    FL_I18N.L("MAFIA_BODEGA"),
  ];
  function ot() {
    const e = v();
    return e.biz
      ? e.biz
      : (e.biz = He(8).map((e) => ({
          name: `${chance(0.5) ? any(LAST) + "'s" : any([FL_I18N.L("CARTEL_EL_DORADO"), FL_I18N.L("CARTEL_LA_PALMA"), FL_I18N.L("CARTEL_SOL"), FL_I18N.L("22B_NIGHTLIFE_LUNA"), FL_I18N.L("CARS_RIO"), FL_I18N.L("CARTEL_ESTRELLA"), "Paraíso", FL_I18N.L("CARTEL_AZTECA")])} ${any(at)}`,
          owner: e,
          fee: 1e3 * rint(2, 10),
          fear: rint(10, 50),
          grit: rint(10, 90),
          paying: !1,
          asked: -1,
        })));
  }
  const nt = (e) => 100 * Math.round((e.fee * Pe[v().rank]) / 100),
    st = 0.35;
  function rt() {
    v();
    const o = ot();
    syncProfile(), (sTitle.textContent = FL_I18N.L("CARTEL_PROTECTION_2")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = se);
    const r = o.filter((e) => e.paying).reduce((e, t) => e + Math.round(nt(t) * st), 0);
    (sList.innerHTML =
      `<div class="row ct-job dis"><img src="${e("1f6e1-fe0f")}"><div class="t"><b>${FL_I18N.L("CARTEL_OF_BUSINESSES_PAY_YOU", { LENGTH: o.filter((e) => e.paying).length, LENGTH_2: o.length })}</b><span class="ct-line">${FL_I18N.L("ACCOUNT_MARKET_YOU_GET")} <strong class="ct-green">${R(r)}</strong> ${FL_I18N.L("CARTEL_A_YEAR_FROM_THEM")}</span></div></div><div class="sec">${FL_I18N.L("BUSINESSES_AND_BUSINESSES")}</div>` +
      o
        .map(
          (e, t) =>
            `<div class="row ct-job" data-bz="${t}"><i class="face" data-bzf="${t}"></i><div class="t"><b>${e.name}</b><span class="ct-line">${e.paying ? `<strong class="ct-green">${FL_I18N.L("CARTEL_PAYS_A_YEAR", { R: R(nt(e)) })}</strong>` : FL_I18N.L("CARTEL_OWNER", { FIRST: e.owner.first, LAST: e.owner.last })}</span><span class="ct-line">${e.paying ? FL_I18N.L("CARTEL_UNDER_YOUR_PROTECTION") : FL_I18N.L("CARTEL_COULD_PAY_A_YEAR", { R: R(nt(e)) })}</span></div>${DOTS}</div>`,
        )
        .join("")),
      sList.querySelectorAll("i.face").forEach((e) => {
        const t = o[+e.dataset.bzf];
        e.replaceWith(npcFace(t.owner.look, t.owner.g, M(t.owner), t.paying ? "sad" : "happy", "face"));
      }),
      sList.querySelectorAll("[data-bz]").forEach(
        (r) =>
          (r.onclick = () => {
            play("choice"),
              (function (o) {
                const r = v(),
                  i = o.owner,
                  l = `${i.first} ${i.last}`;
                if (o.paying)
                  return K({
                    tag: FL_I18N.L("CARTEL_PROTECTION"),
                    person: Re(i, "sad"),
                    icon: e("1f6e1-fe0f"),
                    title: o.name,
                    close: !0,
                    rows: [
                      [FL_I18N.L("CARTEL_PAYS"), FL_I18N.L("CARTEL_A_YEAR", { R: R(nt(o)) })],
                      [FL_I18N.L("CARTEL_YOUR_SHARE"), R(Math.round(nt(o) * st))],
                    ],
                    choices: [
                      [
                        FL_I18N.L("CARTEL_LET_THEM_GO"),
                        () => {
                          (o.paying = !1),
                            Be(
                              FL_I18N.L("CRIME_AND_RELEASED"),
                              FL_I18N.L("CARTEL_DOESN_T_PAY_YOU_ANYMORE", { NAME: o.name }),
                              FL_I18N.L("CARTEL_I_STOPPED_COLLECTING_PROTECTION_MONEY", { NAME: o.name }),
                              rt,
                            );
                        },
                      ],
                    ],
                  });
                if (o.asked === state.age)
                  return Be(FL_I18N.L("CARTEL_PROTECTION"), FL_I18N.L("CARTEL_YOU_ALREADY_MADE_AN_OFFER", { L: l }), null, rt);
                o.asked = state.age;
                const c = Math.max(0.08, (o.fear + r.notoriety / 3 - o.grit / 2) / 100 + 0.15);
                if (chance(c)) return it(o, FL_I18N.L("CARTEL_LOOKS_AT_THE_FLOOR_AND", { FIRST: i.first }));
                K({
                  tag: FL_I18N.L("JOBS_BUSINESS_OWNER"),
                  person: Re(i, "angry"),
                  icon: e("1f6e1-fe0f"),
                  title: o.name,
                  lead: `${FL_I18N.L("CARTEL_YOU_TELL_THAT_IS_IN", { L: l, NAME: o.name, R: R(nt(o)) })}<br><br>${FL_I18N.L("CARTEL_REFUSES", { FIRST: i.first })}`,
                  bars: [[FL_I18N.L("MAFIA_FEAR"), o.fear, a]],
                  choices: [
                    [
                      FL_I18N.L("MAFIA_SCARE_THEM"),
                      () =>
                        J(
                          {
                            tag: FL_I18N.L("CARTEL_PROTECTION"),
                            icon: t("angry"),
                            title: FL_I18N.L("MAFIA_SCARE"),
                            lead: FL_I18N.L("CARTEL_HOW_WILL_YOU_SCARE", { L: l }),
                          },
                          Ve,
                          FL_I18N.L("MAFIA_SCARE_THEM"),
                          ([, e, t]) => {
                            const a = e.replace("{n}", l);
                            return (
                              (o.fear = C(o.fear + 12 * t + rint(5, 12))),
                              (r.notoriety = C(r.notoriety + t)),
                              chance(0.03 + 0.04 * t)
                                ? (say(FL_I18N.L("CARTEL_I_AND_CALLED_THE_POLICE", { A: a, E: E(i) })), busted("extortion"))
                                : chance(o.fear >= 60 ? 0.7 : 0.35)
                                  ? it(o, FL_I18N.L("CARTEL_AFTER_YOU_DECIDES_PAYING_IS", { A: a, FIRST: i.first }))
                                  : void Be(
                                      FL_I18N.L("CARTEL_STILL_NO"),
                                      FL_I18N.L("CARTEL_YOU_BUT_STILL_WON_T_3", { A: a, FIRST: i.first }),
                                      FL_I18N.L("CARTEL_I_BUT_STILL_REFUSED_TO", { A: a, E: E(i) }),
                                      rt,
                                    )
                            );
                          },
                        ),
                    ],
                    [
                      FL_I18N.L("CARTEL_TORCH_THE_PLACE"),
                      () => (
                        n("a16_sndMineExplosion.wav"),
                        (r.notoriety = C(r.notoriety + 8)),
                        (r.heat = C(r.heat + 8)),
                        (o.fear = C(o.fear + 40)),
                        mischief(),
                        chance(Ze)
                          ? (say(FL_I18N.L("CARTEL_I_SET_FIRE_TO_AND", { NAME: o.name })),
                            s("siren.mp3", 0.4),
                            notice(
                              FL_I18N.L("CARTEL_POLICE"),
                              FL_I18N.L("CARTEL_SOMEONE_SAW_YOU_TORCH_AND", { NAME: o.name }),
                              () => {
                                evWrap.classList.remove("open"),
                                  screen.classList.remove("open"),
                                  busted("arson");
                              },
                              !0,
                            ))
                          : chance(0.6)
                            ? it(
                                o,
                                FL_I18N.L("CARTEL_BURNS_ONCE_IT_S_REBUILT", { NAME: o.name, FIRST: i.first }),
                              )
                            : void Be(
                                FL_I18N.L("CLIQUES_BURNED"),
                                FL_I18N.L("CARTEL_BURNED_DOWN_AND_MOVED_AWAY", { NAME: o.name, FIRST: i.first }),
                                FL_I18N.L("CARTEL_I_BURNED_DOWN", { NAME: o.name }),
                                rt,
                              )
                      ),
                    ],
                    [FL_I18N.L("MAFIA_LEAVE_THEM_ALONE"), rt],
                  ],
                });
              })(o[+r.dataset.bz]);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function it(t, a) {
    const o = v();
    (t.paying = !0),
      (o.standing = C(o.standing + 3)),
      (state.job.perf = o.standing),
      n("a16_sndSuccessfulShakedown.wav"),
      say(FL_I18N.L("CARTEL_STARTED_PAYING_FOR_PROTECTION", { NAME: t.name, X: x(o.name) })),
      K({
        tag: FL_I18N.L("CARTEL_PROTECTION"),
        person: Re(t.owner, "sad"),
        icon: e("1f6e1-fe0f"),
        title: FL_I18N.L("CARTEL_UNDER_YOUR_PROTECTION_2"),
        lead: a,
        rows: [
          [FL_I18N.L("CARTEL_PAYS"), FL_I18N.L("CARTEL_A_YEAR", { R: R(nt(t)) })],
          [FL_I18N.L("CARTEL_YOUR_SHARE"), FL_I18N.L("CARTEL_A_YEAR", { R: R(Math.round(nt(t) * st)) })],
        ],
        ok: rt,
      });
  }
  function lt() {
    const t = v(),
      o = je[t.rank],
      r =
        t.heat >= 70
          ? FL_I18N.L("CARTEL_THE_DEA_HAS_A_TASK")
          : t.heat >= 45
            ? FL_I18N.L("CARTEL_DETECTIVES_ARE_BUILDING_A_CASE")
            : t.heat >= 20
              ? FL_I18N.L("CARTEL_LOCAL_POLICE_KNOW_YOUR_NAME")
              : FL_I18N.L("CARTEL_NOBODY_IS_LOOKING_AT_YOU"),
      i = [
        ["detective", FL_I18N.L("CARTEL_BRIBE_A_DETECTIVE"), 3e3 * o, FL_I18N.L("CARTEL_A_DETECTIVE_LOSES_SOME_FILES")],
        [
          "payroll",
          FL_I18N.L("CARTEL_PUT_A_COP_ON_THE"),
          1e4 * o,
          FL_I18N.L("CARTEL_FOR_THE_REST_OF_THE"),
        ],
        ["witness", FL_I18N.L("CARTEL_INTIMIDATE_A_WITNESS"), 0, FL_I18N.L("CARTEL_FREE_BUT_THEY_MIGHT_GO")],
        ["evidence", FL_I18N.L("COUNTERFEIT_BURN_THE_EVIDENCE"), 0, FL_I18N.L("CARTEL_GET_RID_OF_PHONES_LEDGERS")],
      ];
    K({
      tag: FL_I18N.L("CARTEL_LAW_ENFORCEMENT"),
      icon: e("1f46e"),
      title: FL_I18N.L("CARTEL_LAW_ENFORCEMENT"),
      close: !0,
      lead: `${r}<br><br>${FL_I18N.L("CARTEL_EACH_OF_THESE_WORKS_ONCE")}`,
      bars: [[FL_I18N.L("ARTTHEFT_HEAT"), t.heat, a]],
      rows: i.map(([e, t, a, o]) => [t, Ie(e) ? FL_I18N.L("CARTEL_DONE_THIS_YEAR") : `${a ? R(a) + " · " : ""}${o}`]),
      choices: i
        .filter(([e]) => !(Ie(e) || ("payroll" === e && t.copYear === state.age)))
        .map(([e, t, a]) => [
          a ? `${t} (${R(a)})` : t,
          () =>
            (function (e, t, a) {
              const o = v(),
                r = se;
              if (a && state.money < a)
                return Be(FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"), FL_I18N.L("CARTEL_THAT_COSTS_YOU_HAVE", { R: R(a), R_2: R(state.money) }), null, r);
              a && ((state.money -= a), renderStats(), s("coins-change.mp3", 0.6));
              if ((Ie(e, !0), "detective" === e)) {
                if (chance(0.1))
                  return (
                    (o.heat = C(o.heat + 15)),
                    Be(
                      FL_I18N.L("WAR_AND_REPORTED"),
                      FL_I18N.L("CARTEL_THE_DETECTIVE_TOOK_YOUR_MONEY"),
                      FL_I18N.L("CARTEL_A_DETECTIVE_I_TRIED_TO"),
                      r,
                    )
                  );
                const e = rint(20, 30);
                return (
                  (o.heat = C(o.heat - e)),
                  Be(
                    FL_I18N.L("CARTEL_FILES_LOST"),
                    FL_I18N.L("CARTEL_THE_DETECTIVE_MISPLACES_A_BOX", { E: e }),
                    FL_I18N.L("CARTEL_I_BRIBED_A_DETECTIVE"),
                    r,
                  )
                );
              }
              if ("payroll" === e)
                return (
                  (o.copYear = state.age),
                  (o.heat = C(o.heat - rint(5, 10))),
                  Be(
                    FL_I18N.L("CARTEL_ON_THE_PAYROLL"),
                    FL_I18N.L("CARTEL_A_PATROL_SERGEANT_IS_ON"),
                    FL_I18N.L("CARTEL_I_PUT_A_COP_ON"),
                    r,
                  )
                );
              if ("witness" === e) {
                if (chance(0.15))
                  return say(FL_I18N.L("CARTEL_A_WITNESS_I_THREATENED_WENT")), busted(FL_I18N.L("CARTEL_WITNESS_INTIMIDATION"));
                const e = rint(10, 18);
                return (
                  (o.heat = C(o.heat - e)),
                  (o.notoriety = C(o.notoriety + 3)),
                  Be(
                    FL_I18N.L("CARTEL_WITNESS_SILENCED"),
                    FL_I18N.L("CARTEL_THE_WITNESS_SUDDENLY_CAN_T", { E: e }),
                    FL_I18N.L("CARTEL_I_INTIMIDATED_A_WITNESS"),
                    r,
                  )
                );
              }
              const i = rint(6, 12);
              (o.heat = C(o.heat - i)),
                n("a16_sndFlashlightOn.wav"),
                Be(
                  FL_I18N.L("CLIQUES_BURNED"),
                  FL_I18N.L("CARTEL_PHONES_LEDGERS_AND_A_LAPTOP", { I: i }),
                  FL_I18N.L("CARTEL_I_BURNED_EVIDENCE"),
                  r,
                );
            })(e, 0, a),
        ]),
    });
  }
  const ct = [0, 1500, 1e4, 6e4, 45e4];
  function dt() {
    const e = v();
    if (e.turf) return e.turf;
    const t = [
      FL_I18N.L("INVEST_PHOENIX"),
      FL_I18N.L("MARKET_HORSES_EL_PASO"),
      FL_I18N.L("INVEST_CHICAGO"),
      FL_I18N.L("CARTEL_ATLANTA"),
      FL_I18N.L("FAMILY_TREE_LOS_ANGELES"),
      FL_I18N.L("INVEST_HOUSTON"),
      FL_I18N.L("INVEST_DENVER"),
      FL_I18N.L("INVEST_MIAMI"),
      FL_I18N.L("MARKET_HORSES_NEW_YORK"),
      FL_I18N.L("INVEST_DALLAS"),
      FL_I18N.L("CARTEL_SAN_DIEGO"),
      FL_I18N.L("CARTEL_DETROIT"),
    ]
      .sort(() => Math.random() - 0.5)
      .slice(0, 8);
    return (e.turf = t.map((e) => ({
      n: e,
      ctrl: rint(5, 55),
      rival: any([FL_I18N.L("CARTEL_LOS_ZETAS"), FL_I18N.L("CARTEL_CARTEL_DEL_SUR"), FL_I18N.L("CARTEL_LOS_ROJOS"), FL_I18N.L("CARTEL_LA_LI_NEA"), FL_I18N.L("CARTEL_LOS_VIAGRAS"), FL_I18N.L("CARTEL_CARTEL_NUEVO")]),
      pushed: -1,
    })));
  }
  const ut = () => Math.round(dt().reduce((e, t) => e + t.ctrl / 100, 0) * ct[v().rank]);
  function ht() {
    const t = v(),
      a = dt();
    syncProfile(), (sTitle.textContent = FL_I18N.L("CARTEL_TERRITORY")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = se);
    const o = a.filter((e) => e.ctrl >= 50).length;
    (sList.innerHTML =
      `<div class="row ct-job dis"><img src="${e("1f6a8")}"><div class="t"><b>${FL_I18N.L("CARTEL_CONTROLS_OF_PLAZAS", { H: H(t.name), O: o, LENGTH: a.length })}</b><span class="ct-line">${ct[t.rank] ? `${FL_I18N.L("CARTEL_YOUR_PLAZA_INCOME")} <strong class="ct-green">${R(ut())}</strong> a year` : FL_I18N.L("CARTEL_YOU_START_EARNING_FROM_PLAZAS", { T: T(1, PG()) })}</span></div></div><div class="sec">${FL_I18N.L("CARTEL_PLAZAS")}</div>` +
      a
        .map(
          (t, a) =>
            `<div class="row ct-job" data-tf="${a}"><img src="${e("1f5fa-fe0f")}"><div class="t"><b>${t.n}</b>${B(FL_I18N.L("CARTEL_CONTROL"), t.ctrl, t.ctrl >= 50 ? "#2fa03b" : "#f5841f")}<span class="ct-line">${t.pushed === state.age ? FL_I18N.L("CARTEL_YOU_ALREADY_PUSHED_HERE_THIS") : FL_I18N.L("CARTEL_CONTESTED_BY", { RIVAL: t.rival })}</span></div>${t.pushed === state.age ? "" : DOTS}</div>`,
        )
        .join("")),
      sList.querySelectorAll("[data-tf]").forEach(
        (t) =>
          (t.onclick = () => {
            const o = a[+t.dataset.tf];
            o.pushed !== state.age &&
              (play("choice"),
              (function (t) {
                const a = v();
                J(
                  {
                    tag: FL_I18N.L("CARTEL_TERRITORY_2"),
                    icon: e("1f6a8"),
                    title: t.n,
                    lead: `${FL_I18N.L("CARTEL_IS_FIGHTING_FOR_YOU_CONTROL", { RIVAL: t.rival, X: x(a.name), N: t.n, CTRL: t.ctrl })}<br><br>${FL_I18N.L("CARTEL_HOW_WILL_YOU_PUSH_INTO", { N: t.n })}`,
                    close: ht,
                  },
                  pt.map(([e, t]) => [t ? `${e} (${R(ft(t))})` : e]),
                  FL_I18N.L("CARTEL_MAKE_YOUR_MOVE"),
                  (e) => {
                    const [o, s, r, i, l] = pt.find((t) => e[0].startsWith(t[0])),
                      c = s ? ft(s) : 0;
                    if (c && state.money < c)
                      return Be(
                        FL_I18N.L("COUNTERFEIT_NOT_ENOUGH_MONEY"),
                        FL_I18N.L("CARTEL_THAT_COSTS_YOU_HAVE", { R: R(c), R_2: R(state.money) }),
                        null,
                        ht,
                      );
                    c && ((state.money -= c), renderStats()), (t.pushed = state.age), mischief();
                    const d = i.replace("{c}", t.n).replace("{r}", t.rival);
                    if (l) {
                      if (
                        (n("a16_sndGangWar.wav"),
                        (a.heat = C(a.heat + 5 * l)),
                        (a.notoriety = C(a.notoriety + 4 * l)),
                        chance(0.03 * l))
                      )
                        return (
                          say(FL_I18N.L("CARTEL_I_WAS_KILLED_IN_A_2", { RIVAL: t.rival, N: t.n })),
                          setTimeout(() => die(FL_I18N.L("CARTEL_A_CARTEL_TURF_WAR_IN", { N: t.n })), 400)
                        );
                      if (chance(0.15 * l) && xe(10, 35))
                        return setTimeout(() => die(FL_I18N.L("CARTEL_WOUNDS_FROM_A_TURF_WAR", { N: t.n })), 400);
                      if (chance(0.05 * l))
                        return say(FL_I18N.L("CARTEL_I_WAS_ARRESTED_DURING_A", { N: t.n })), busted("assault");
                    }
                    if (chance(r + a.notoriety / 400)) {
                      const e = rint(8, 20);
                      return (
                        (t.ctrl = C(t.ctrl + e)),
                        (a.standing = C(a.standing + rint(3, 6))),
                        (state.job.perf = a.standing),
                        Be(
                          FL_I18N.L("CARTEL_GROUND_TAKEN"),
                          FL_I18N.L("CARTEL_YOU_NOW_CONTROLS_OF", { D: d, H: H(a.name), CTRL: t.ctrl, N: t.n }),
                          `I ${d}.`,
                          ht,
                        )
                      );
                    }
                    (a.standing = C(a.standing - rint(1, 4))),
                      Be(
                        FL_I18N.L("CARTEL_PUSHED_BACK"),
                        FL_I18N.L("CARTEL_YOU_BUT_HELD_THEIR_GROUND", { D: d, RIVAL: t.rival }),
                        FL_I18N.L("CARTEL_I_BUT_IT_DIDN_T", { D: d }),
                        ht,
                      );
                  },
                );
              })(o));
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const pt = [
      [FL_I18N.L("CARTEL_BRIBE_THE_LOCAL_POLICE"), 8e3, 0.55, "paid off the local police in {c}", 0],
      [FL_I18N.L("CARTEL_UNDERCUT_THEIR_PRICES"), 4e3, 0.45, "flooded {c} with cheaper product", 0],
      [FL_I18N.L("CARTEL_CUT_A_DEAL_WITH_THE"), 6e3, 0.5, "cut a deal with a gang in {c}", 0],
      [FL_I18N.L("CARTEL_SEND_IN_THE_SICARIOS"), 0, 0.6, "sent sicarios after {r} in {c}", 2],
      [FL_I18N.L("CARTEL_HIT_THEIR_STASH_HOUSES"), 0, 0.5, "raided {r}'s stash houses in {c}", 1],
    ],
    ft = (e) => 100 * Math.round((e * je[v().rank]) / 3 / 100);
  const mt = [
    {
      w: 3,
      run: () => {
        const e = v();
        K({
          tag: FL_I18N.L("JOBS_CARTEL"),
          icon: t("gun"),
          title: FL_I18N.L("MILEV_GENERAL_AMBUSH"),
          lead: FL_I18N.L("CARTEL_A_RIVAL_CARTEL_AMBUSHES_YOUR"),
          choices: [
            [
              FL_I18N.L("KID_EVENTS_FIGHT_BACK"),
              () => {
                if ((n("a16_sndGunshot.wav"), chance(0.07)))
                  return (
                    say(FL_I18N.L("CARTEL_I_WAS_KILLED_IN_A_3")),
                    die(FL_I18N.L("CARTEL_A_SHOOTOUT_WITH_A_RIVAL"))
                  );
                (e.standing = C(e.standing + 8)),
                  (e.notoriety = C(e.notoriety + 6)),
                  chance(0.4) &&
                    ((state.stats.Health = clamp(state.stats.Health - rint(10, 30))), hurt(), renderStats()),
                  Q(
                    FL_I18N.L("CARTEL_HELD_THE_LINE"),
                    FL_I18N.L("CARTEL_YOU_AND_YOUR_CREW_DROVE", { H: H(e.name) }),
                    FL_I18N.L("CARTEL_I_FOUGHT_OFF_AN_AMBUSH"),
                  );
              },
            ],
            [
              FL_I18N.L("SCHOOL_EVENTS_RUN"),
              () => {
                (e.standing = C(e.standing - 8)),
                  Q(
                    FL_I18N.L("CARTEL_RAN"),
                    FL_I18N.L("CARTEL_YOU_GOT_OUT_ALIVE_YOUR"),
                    FL_I18N.L("CARTEL_I_RAN_FROM_A_RIVAL"),
                  );
              },
            ],
          ],
        });
      },
    },
    {
      w: 2,
      run: () => {
        const e = v(),
          a = z();
        a &&
          K({
            tag: T(4, a.g),
            person: Z(a),
            icon: t("mafia-mx"),
            title: FL_I18N.L("MAFIA_SUMMONS"),
            lead: FL_I18N.L("CARTEL_SUMMONS_YOU_TO", { A: A(a), ANY: any([FL_I18N.L("CARTEL_A_RANCH_IN_THE_MOUNTAINS"), FL_I18N.L("CARTEL_A_SEAFOOD_RESTAURANT_ON_THE"), FL_I18N.L("CARTEL_A_CAR_WASH_AFTER_HOURS"), FL_I18N.L("CARTEL_AN_EMPTY_WAREHOUSE")]) }),
            choices: [
              [
                FL_I18N.L("MILEV_RANGERS_GO"),
                () => {
                  if (e.standing < 25 && chance(0.3))
                    return (
                      (state.stats.Health = clamp(state.stats.Health - rint(15, 35))),
                      hurt(),
                      Q(
                        FL_I18N.L("CARTEL_A_LESSON"),
                        FL_I18N.L("CARTEL_HAD_QUESTIONS_ABOUT_YOUR_LOYALTY", { A: A(a), P: P(a), I: I(a) }),
                        FL_I18N.L("CARTEL_ROUGHED_ME_UP", { A: A(a) }),
                      )
                    );
                  (e.standing = C(e.standing + 5)),
                    Q(FL_I18N.L("MAFIA_MEETING"), FL_I18N.L("CARTEL_JUST_WANTED_TO_LOOK_YOU", { A: A(a) }), FL_I18N.L("CARTEL_I_MET_WITH", { A: A(a) }));
                },
              ],
              [
                FL_I18N.L("KID_EVENTS_DON_T_GO"),
                () => {
                  (e.standing = C(e.standing - 12)),
                    (a.rel = clamp(a.rel - 10)),
                    Q(FL_I18N.L("CARTEL_NO_SHOW"), FL_I18N.L("CARTEL_YOU_DIDN_T_SHOW_UP", { A: A(a) }), FL_I18N.L("CARTEL_I_SKIPPED_A_MEETING_WITH", { A: A(a) }));
                },
              ],
            ],
          });
      },
    },
    {
      w: 2,
      run: () => {
        const e = v();
        if (e.year < 1) return;
        const t = Math.round(e.year * (0.1 + 0.2 * Math.random()));
        dirtyPay(t),
          (e.life += t),
          renderStats(),
          chaChing(),
          say(FL_I18N.L("CARTEL_GAVE_ME_A_BONUS_FOR", { H: H(e.name), R: R(t) })),
          notice(
            FL_I18N.L("BUSINESSES_AND_BONUS"),
            FL_I18N.L("CARTEL_HAD_A_GOOD_YEAR_AND", { H: H(e.name), R: R(t) }),
            null,
            !0,
          );
      },
    },
    {
      w: 1,
      run: () => {
        const e = v();
        (e.heat = C(e.heat + 10)),
          say(FL_I18N.L("CARTEL_I_HEARD_THE_DEA_HAS")),
          notice(
            FL_I18N.L("CARTEL_FEDS"),
            FL_I18N.L("CARTEL_A_FRIEND_TELLS_YOU_DEA"),
            null,
            !0,
          );
      },
    },
  ];
  function yt() {
    const e = v(),
      a = [];
    if (state.job && state.job.cartel) {
      if (
        ((e.jobs = null),
        (state.job.yrs = (state.job.yrs || 0) + 1),
        (state.job.tenure = (state.job.tenure || 0) + 1),
        0 === e.year && state.age - e.joined >= 1 && (e.standing = C(e.standing - rint(4, 9))),
        (e.review = { runs: e.yearRuns, lost: e.yearLost, earned: e.year, rankSince: e.rankSince }),
        !state.prison)
      ) {
        const t = ut(),
          o = ot()
            .filter((e) => e.paying)
            .reduce((e, t) => e + Math.round(nt(t) * st), 0);
        t && (dirtyPay(t), (e.life += t), a.push(FL_I18N.L("CARTEL_YOUR_PLAZAS_PAID_YOU_THIS", { R: R(t) }))),
          o &&
            (dirtyPay(o),
            (e.life += o),
            a.push(FL_I18N.L("CARTEL_THE_BUSINESSES_UNDER_YOUR_PROTECTION", { R: R(o) }))),
          ot().forEach((e) => {
            e.paying && chance(0.08) && ((e.paying = !1), a.push(FL_I18N.L("CARTEL_STOPPED_PAYING_FOR_PROTECTION", { NAME: e.name })));
          });
      }
      dt().forEach((e) => {
        e.ctrl = C(e.ctrl - rint(0, 6));
      }),
        (e.year = 0),
        (e.yearRuns = 0),
        (e.yearLost = 0),
        (e.heat = C(e.heat - rint(6, 14) - (e.copYear === state.age - 1 ? 5 : 0))),
        (e.notoriety = C(e.notoriety - rint(0, 2))),
        _().forEach((e) => {
          const t = M(e);
          chance(0.035 + (t > 70 ? 0.08 : 0))
            ? ((e.alive = !1),
              (e.died = state.age),
              (e.how = t > 70 ? FL_I18N.L("MAFIA_NATURAL_CAUSES") : FL_I18N.L("CARTEL_CARTEL_VIOLENCE")),
              (e.rank >= 3 || e.rel >= 60) &&
                a.push(
                  `${A(e)} (${T(e.rank, e.g)}) ${t > 70 ? FL_I18N.L("MAFIA_DIED_OF_NATURAL_CAUSES") : FL_I18N.L("CARTEL_WAS_KILLED_IN_CARTEL_VIOLENCE")}.`,
                ))
            : (e.rel = clamp(e.rel + rint(-4, 3)));
        });
      for (const t of [4, 3, 2])
        for (; U(t) < (2 === t ? 3 : 3 === t ? 2 : 1); ) {
          const o = _()
            .filter((e) => e.rank === t - 1)
            .sort((e, t) => t.rel - e.rel);
          if (e.rank === t - 1 && e.runsRank >= 2 && 0 === e.debt && chance(e.standing >= 60 ? 0.5 : 0.2)) {
            queuePopup(() => {
              L() && Ye(t);
            });
            break;
          }
          if (!o[0]) break;
          o[0].rank = t;
          const n = o[0].look.npcAcc;
          n && !n.headwear && chance(W[t] - W[t - 1]) && (n.headwear = "helmet-cartel"),
            t >= 3 && a.push(FL_I18N.L("CARTEL_IS_NOW_OF", { A: A(o[0]), T: T(t, o[0].g), X: x(e.name) }));
        }
      for (; _().length < 14; ) e.members.push(G(e, 0, 18, 30));
      if (
        ((e.members = e.members.filter((e) => e.alive || state.age - e.died < 3)),
        (state.job.perf = e.standing),
        e.heat >= 70 && chance((e.heat - 60) / 100))
      )
        return (
          (e.heat = 35),
          void queuePopup(() => {
            say(FL_I18N.L("CARTEL_THE_DEA_ARRESTED_ME_IN", { X: x(e.name) })),
              notice(
                FL_I18N.L("CARTEL_DEA_RAID"),
                FL_I18N.L("CARTEL_DEA_AGENTS_RAID_A_STASH"),
                () => busted(FL_I18N.L("CRIME_AND_DRUG_TRAFFICKING")),
                !0,
              );
          })
        );
      if (
        (e.debt > 0 &&
          state.age > e.debtAge &&
          queuePopup(() => {
            state.dead || we();
          }),
        e.standing <= 3 && chance(0.4))
      )
        queuePopup(() => {
          (e.active = !1),
            (state.job = null),
            renderAvatar(),
            renderStats(),
            say(FL_I18N.L("CARTEL_STOPPED_GIVING_ME_WORK", { H: H(e.name) })),
            notice(FL_I18N.L("DRUG_USE_CUT_OFF"), FL_I18N.L("CARTEL_HAS_NO_MORE_USE_FOR", { H: H(e.name) }), null, !0);
        });
      else if (
        (a.length && queuePopup(() => notice(FL_I18N.L("CARTEL_CARTEL_NEWS"), a.join("<br><br>"), null, !0)),
        state.prison ||
          queuePopup(() => {
            L() &&
              !state.dead &&
              (function () {
                const e = v(),
                  a = V() || z(),
                  o = a ? A(a) : FL_I18N.L("CARTEL_THE_PATRO_N");
                if (!L() || 4 === e.rank) return;
                const n = e.review || { runs: 0, lost: 0, earned: 0, rankSince: e.rankSince },
                  r = n.runs >= 2 && !n.lost && e.standing >= 60,
                  i =
                    n.lost >= 2 ||
                    e.standing <= 25 ||
                    (0 === n.runs && e.rank >= 1 && state.age - n.rankSince >= 2);
                if (r) {
                  const r = Math.max(1e3, 100 * Math.round((0.2 * n.earned) / 100));
                  return (
                    dirtyPay(r),
                    (e.life += r),
                    (e.standing = C(e.standing + 5)),
                    a && (a.rel = clamp(a.rel + 5)),
                    renderStats(),
                    s("a16_sndChaChing.wav", 1, 1, 300),
                    say(FL_I18N.L("CARTEL_CALLED_ME_IN_TO_SAY", { O: o, R: R(r) })),
                    K({
                      tag: a ? T(a.rank, a.g) : FL_I18N.L("JOBS_CARTEL"),
                      person: a ? Z(a) : null,
                      icon: t("handshake"),
                      title: FL_I18N.L("CARTEL_MEETING_WITH_THE_BOSS"),
                      lead: `${FL_I18N.L("CARTEL_CALLS_YOU_IN_EVERY_LOAD", { O: o })}<br><br>${FL_I18N.L("CARTEL_SLIDES_AN_ENVELOPE_ACROSS_THE", { O: o })}`,
                      rows: [[FL_I18N.L("BUSINESSES_AND_BONUS"), R(r)]],
                      ok: () => {},
                    })
                  );
                }
                if (i && e.rank >= 1) {
                  const s = S();
                  e.rank--,
                    (e.rankSince = state.age),
                    (e.runsRank = 0),
                    (e.standing = C(Math.max(e.standing, 30)));
                  const r = b.find((t) => t.rank === e.rank + 1 && e.vehicles.includes(t.k));
                  r && (e.vehicles = e.vehicles.filter((e) => e !== r.k)),
                    (e.jobs = null),
                    oe(),
                    say(FL_I18N.L("CARTEL_DEMOTED_ME_FROM_TO", { O: o, S: s, S_2: S() })),
                    K({
                      tag: a ? T(a.rank, a.g) : FL_I18N.L("JOBS_CARTEL"),
                      person: a ? Z(a) : null,
                      icon: t("angry"),
                      title: FL_I18N.L("WAR_AND_DEMOTED"),
                      lead: FL_I18N.L("CARTEL_CALLS_YOU_IN_AND_DOESN", { O: o, VALUE: n.lost >= 2 ? FL_I18N.L("CARTEL_YOU_KEEP_LOSING_OUR_PRODUCT") : FL_I18N.L("CARTEL_YOU_RE_NOT_PULLING_YOUR"), S: S() }),
                      rows: [[FL_I18N.L("CARTEL_NEW_RANK"), S()], ...(r ? [[FL_I18N.L("CARTEL_THEY_TOOK_BACK"), r.n]] : [])],
                      ok: () => {},
                    });
                }
              })();
          }),
        !state.prison && chance(0.5))
      ) {
        const e = mt.reduce((e, t) => e + t.w, 0);
        let t = Math.random() * e;
        const a = mt.find((e) => (t -= e.w) < 0);
        a &&
          queuePopup(() => {
            L() && a.run();
          });
      }
    } else e.active = !1;
  }
  ageBtnEl.addEventListener("click", () => {
    const e = v();
    if (e && !state.dead)
      return e.active
        ? yt()
        : void (
            !state.prison &&
            ((e.debt > 0 && state.age > e.debtAge) ||
              (null != e.hunted && state.age - e.hunted <= 10 && chance(0.2))) &&
            queuePopup(() => {
              state.dead || we();
            })
          );
  }),
    document.head.insertAdjacentHTML(
      "beforeend",
      `<style>\n    .row.ct-job{height:auto;min-height:72px;padding-top:7px;padding-bottom:7px;box-sizing:border-box}\n    .row.ct-job img{width:44px;height:44px}\n    .ct-line{display:block}.ct-green{color:#2fa03b;font-weight:800;font-size:inherit;display:inline}\n    .ct-risk{font-weight:800;font-size:inherit;display:inline}\n    .row.ct-grey{opacity:.55;filter:grayscale(.8)}.ct-red{color:${a};font-weight:700}\n  </style>`,
    ),
    (window.CARTEL = { openCartels: te, openCartel: se, styleMember: F });
})();
