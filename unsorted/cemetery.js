/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = "bitlifepp-cemetery",
    t = () => {
      try {
        return JSON.parse(localStorage.getItem(e) || "[]");
      } catch {
        return [];
      }
    },
    n = (t) => {
      try {
        localStorage.setItem(e, JSON.stringify(t));
      } catch {}
    },
    o = {
      0: [FL_I18N.L("CEMETERY_MEDIOCRE"), "stat-emoji/face-nothing.png"],
      1: [FL_I18N.L("CEMETERY_LUSTFUL"), "emoji/1f60d.png"],
      2: [FL_I18N.L("CEMETERY_FERTILE"), "emoji/1f37c.png"],
      3: [FL_I18N.L("CEMETERY_SCANDALOUS"), "emoji/1f608.png"],
      4: [FL_I18N.L("CEMETERY_WASTEFUL"), "emoji/1f6ae.png"],
      5: [FL_I18N.L("CEMETERY_LAZY"), "emoji/1f62a.png"],
      6: [FL_I18N.L("CEMETERY_ACADEMIC"), "emoji/1f9e0.png"],
      7: [FL_I18N.L("HEALTH_AND_HERO"), "stat-emoji/face-halo.png"],
      8: [FL_I18N.L("ERA_ACTIVITIES_RICH"), "emoji/1f4b8.png"],
      9: [FL_I18N.L("CEMETERY_HOUDINI"), "emoji/1f512.png"],
      10: [FL_I18N.L("CEMETERY_JAILBIRD"), "cemetery/ico-police-car.png"],
      11: [FL_I18N.L("CEMETERY_HIGHROLLER"), "emoji/1f3b2.png"],
      12: [FL_I18N.L("CEMETERY_ADDICT"), "emoji/1f48a.png"],
      13: [FL_I18N.L("CEMETERY_GLOBETROTTER"), "cemetery/ico-earth.png"],
      14: [FL_I18N.L("CEMETERY_STUPID"), "emoji/1f92a.png"],
      15: [FL_I18N.L("CEMETERY_DEADLY"), "cemetery/ico-dagger.png"],
      16: [FL_I18N.L("CEMETERY_GERIATRIC"), "cemetery/ico-infinity.png"],
      17: [FL_I18N.L("FAMILY_TREE_WICKED"), "stat-emoji/face-happy-devil.png"],
      18: [FL_I18N.L("CEMETERY_ROWDY"), "cemetery/ico-ogre.png"],
      19: [FL_I18N.L("CEMETERY_CUNNING"), "emoji/1f3ad.png"],
      20: [FL_I18N.L("FAMILY_TREE_FAMOUS"), "emoji/1f4f8.png"],
      21: [FL_I18N.L("KID_SOCIAL_TEAMMATE"), "cemetery/ico-cactus.png"],
      22: [FL_I18N.L("CEMETERY_SUCCESSFUL"), "cemetery/ico-thumbs-up.png"],
      23: [FL_I18N.L("CEMETERY_THIEF"), "emoji/1f99d.png"],
      24: [L("ACCOUNT_MARKET_FAMILY_GUY"), "emoji/1f46a.png"],
      25: [FL_I18N.L("CEMETERY_MOOCH"), "emoji/1f64f.png"],
      26: [L("CEMETERY_MODEL_BITIZEN"), "emoji/1f44f.png"],
      27: [L("CEMETERY_CAT_LADY"), "emoji/1f431.png"],
      28: [FL_I18N.L("CEMETERY_TARZAN"), "cemetery/ico-tiger.png"],
      29: [L("CEMETERY_GOLD_DIGGER"), "cemetery/ico-pickaxe.png"],
      30: [FL_I18N.L("CEMETERY_MONOPOLY"), "emoji/1f3e0.png"],
      31: [FL_I18N.L("MY_JOB_VETERAN"), "emoji/1f396-fe0f.png"],
      32: [FL_I18N.L("22B_NIGHTLIFE_BANDIT"), "cemetery/ico-locomotive.png"],
      33: [L("CEMETERY_MOVIE_BUFF"), "emoji/1f3ac.png"],
      34: [FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"), "emoji/1f381.png"],
      35: [FL_I18N.L("RELATIONSHIPS_AND_INFLUENCER"), "cemetery/ico-check.png"],
      36: [L("PRISON_EVENTS_BARBIE_GIRL"), "cemetery/ico-blonde.png"],
      37: [L("CEMETERY_BIG_BOSS"), "emoji/1f4bc.png"],
      100: [FL_I18N.L("CEMETERY_LOADED"), "emoji/1f911.png"],
      101: [FL_I18N.L("CEMETERY_UNLUCKY"), "cemetery/ico-cloud-thunder.png"],
    },
    a = (e) => (e.family || []).filter((e) => "child" === e.kind).length,
    i = (e) => (e.lovers || []).length + (e.exes || []).length,
    r = (e) =>
      (e.money || 0) +
      (e.props || []).reduce((e, t) => e + Math.round((t.price || 0) * (0.8 + (t.cond ?? 100) / 250)), 0) +
      (e.cars || []).reduce((e, t) => e + (t.price || 0), 0) +
      (e.heirlooms || []).reduce((e, t) => e + (t.value || 0), 0),
    s = (e) => !!(e.art && e.art.fameOn && e.art.fame >= 25);
  function c(e, t = r(e)) {
    const n = e.stats || {},
      o = e.age || 0,
      c = e.record || 0,
      l = e.attrs || {},
      d = a(e),
      p = e.spouse && !e.spouse.dead,
      m = (e.pets || []).filter((e) =>
        /cat/i.test(`${e.type || ""} ${e.kind || ""} ${e.species || ""}`),
      ).length;
    return t >= 5e7
      ? 100
      : c >= 3 || e.prison
        ? 10
        : s(e)
          ? 20
          : e.veteran && !e.veteran.dishonorable
            ? 31
            : o >= 100
              ? 16
              : d >= 6
                ? 2
                : i(e) >= 10
                  ? 1
                  : (e.addictions || []).length >= 2
                    ? 12
                    : t >= 1e6
                      ? 8
                      : d >= 3 && p
                        ? 24
                        : m >= 3
                          ? 27
                          : n.Smarts >= 90
                            ? 6
                            : null != n.Smarts && n.Smarts < 10
                              ? 14
                              : null != l.Karma && l.Karma < 15
                                ? 17
                                : c >= 1
                                  ? 23
                                  : e.job && e.job.pay >= 1e5
                                    ? 22
                                    : o < 30
                                      ? 101
                                      : o >= 30 && !e.job && !e.retired && t < 1e3
                                        ? 5
                                        : 0;
  }
  const l = (e, t) => {
    const n = CURRENCY[t] || "$",
      o = Math.abs(e),
      a = (e) => e.toFixed(1).replace(/\.0$/, "");
    return o >= 1e12
      ? FL_I18N.L("CEMETERY_TRILLION", { N: n, A: a(e / 1e12) })
      : o >= 1e9
        ? FL_I18N.L("CEMETERY_BILLION", { N: n, A: a(e / 1e9) })
        : o >= 1e6
          ? FL_I18N.L("CEMETERY_MILLION", { N: n, A: a(e / 1e6) })
          : `${n}${Math.round(e).toLocaleString("en-US")}`;
  };
  function d(e, t, n, o) {
    const a =
        "f" === e.gender
          ? { he: "she", his: "her", He: FL_I18N.L("LIFE_EVENTS_SHE"), His: FL_I18N.L("WAR_AND_HER") }
          : { he: "he", his: "his", He: "He", His: FL_I18N.L("WAR_AND_HIS") },
      i = e.age,
      r = [],
      c = [];
    (e.parents || [])
      .filter((e) => !e.dead)
      .forEach((e) => r.push(`${a.his} ${String(e.role || "parent").toLowerCase()}`));
    const l = (e, t) =>
        (e.rel ?? 60) < 30
          ? c.push(L("CEMETERY_COULDN_T_BE_BOTHERED_TO", { HIS: a.His, T: t, FIRST: e.first, HIS_2: a.his }))
          : r.push(`${a.his} ${t}, ${e.first}`),
      d = e.spouse && !e.spouse.dead ? e.spouse : null;
    d && l(d, "f" === d.g ? "wife" : "husband");
    const p = (e.lovers || []).find((e) => e.main && !(d && e.first === d.first && e.last === d.last));
    p && l(p, p.bride ? ("f" === p.g ? "fiancée" : "fiancé") : "f" === p.g ? "girlfriend" : "boyfriend"),
      (e.family || [])
        .filter((e) => !e.dead && "child" === e.kind)
        .slice(0, 2)
        .forEach((e) => r.push(`${a.his} ${"f" === e.g ? "daughter" : "son"}, ${e.first}`)),
      (e.family || [])
        .filter((e) => !e.dead && /sibling/.test(e.kind || ""))
        .slice(0, 2)
        .forEach((e) =>
          r.push(
            `${a.his} ${"halfsibling" === e.kind ? "half " : "stepsibling" === e.kind ? "step" : ""}${"f" === e.g ? "sister" : "brother"}, ${e.first}`,
          ),
        );
    const m = r.slice(0, 4),
      g =
        m.length < 2
          ? m[0]
          : 2 === m.length
            ? FL_I18N.L("CEMETERY_AND", { M: m[0], M_2: m[1] })
            : FL_I18N.L("CEMETERY_AND_2", { JOIN: m.slice(0, -1).join(", "), M: m[m.length - 1] }),
      u = `${"surrender" === o ? L("CEMETERY_TRAGICALLY_SURRENDERED_AT_THE_AGE", { T: t, I: i }) : L("CEMETERY_PASSED_AWAY_AT_OF", { T: t, VALUE: i < 40 ? L("CEMETERY_THE_YOUNG_AGE") : L("CEMETERY_THE_AGE"), I: i })} ${m.length ? L("CEMETERY_SERVICES_WERE_ATTENDED_BY", { HIS: a.His, G: g }) : L("CEMETERY_NOBODY_ATTENDED_SERVICES", { HIS: a.his })}${c.length ? " " + c.join(" ") : ""}`,
      h = e.job,
      f = e.retired;
    return [
      u,
      `${h ? L("CEMETERY_WORKED_AS", { N: n, VALUE: /^[aeiou]/i.test(h.t) ? "an" : "a", T: h.t, VALUE_2: h.emp ? ` at ${h.emp}` : "" }) : f ? L("CEMETERY_RETIRED_FROM", { N: n, EMP: f.emp || "work" }) : i >= 22 ? L("CEMETERY_MANAGED_TO_AVOID_GETTING_A", { N: n, HIS: a.his }) : ""} ${s(e) ? L("CEMETERY_WAS_FAMOUS_AND_FANS_LEFT", { N: n, HIS: a.his }) : pickR([L("CEMETERY_FRIENDS_RECALL_INFECTIOUS_LAUGH", { HIS: a.his }), L("CEMETERY_FRIENDS_RECALL_FAMILY_S_PRIDE", { HIS: a.his, HE: a.he }), L("CEMETERY_WILL_BE_REMEMBERED_FOR_KINDNESS", { N: n, HIS: a.his }), L("CEMETERY_FRIENDS_RECALL_TERRIBLE_JOKES", { HIS: a.his }), L("CEMETERY_NEVER_MISSED_A_CHANCE_TO", { N: n }), L("CEMETERY_FRIENDS_SAY_COULD_LIGHT_UP", { HE: a.he })])}`.trim(),
    ];
  }
  function p(e, t, n = r(e), o) {
    const [s, p] = COUNTRIES[e.country] || [FL_I18N.L("JOBS_AND_UNKNOWN"), ""],
      m = e.city || p,
      g = e.stats || {},
      u = e.age < 6 ? FL_I18N.L("JOBS_NONE") : e.age < 18 ? L("DEATH_AND_PRIMARY_SCHOOL") : g.Smarts >= 70 ? FL_I18N.L("JOBS_UNIVERSITY") : L("JOBS_HIGH_SCHOOL");
    return {
      first: e.first,
      last: t,
      g: e.gender,
      age: e.age,
      born: e.birthYear,
      net: Math.round(n) || 0,
      netText: l(Math.round(n) || 0, e.country),
      city: m === s ? m : `${m}, ${s}`,
      country: e.country,
      edu: u,
      ribbon: c(e, n),
      kids: a(e),
      lovers: i(e),
      legacy: e.legacy || 1,
      prison: (e.prisonYears || 0) + ((e.prison && e.prison.served) || 0),
      text: d(e, `${e.first} ${t}`, e.first, o),
      v: 2,
    };
  }
  const m = (e) =>
      `<h2>${`${e.first} ${e.last}`.toUpperCase()}</h2><h3>${FL_I18N.L("DEATH_AND_AGED", { AGE: e.age, VALUE: 1 === e.age ? FL_I18N.L("DEATH_AND_YEAR") : FL_I18N.L("DEATH_AND_YEARS") })}</h3>
    <ul><li><b>${FL_I18N.L("HOUSING_CARS_NET_WORTH")}</b> ${e.netText}</li><li><b>${FL_I18N.L("DEATH_AND_RESIDENCE")}</b> ${e.city}</li><li><b>${FL_I18N.L("HOUSING_CARS_EDUCATION")}</b> ${e.edu}</li>${e.prison ? `<li><b>${FL_I18N.L("CEMETERY_YEARS_IN_PRISON")}</b> ${e.prison}</li>` : ""}</ul>
    ${(e.text || []).map((e) => `<p>${e}</p>`).join("")}`,
    g = [1, 3, 5, 10, 15],
    u = () => (state.lifeId ? `tm:${state.lifeId}` : null),
    h = () => {
      const e = u();
      e &&
        !state.dead &&
        "object" == typeof tmSnaps &&
        dbDo("readwrite", (t) => t.put({ id: e, snaps: tmSnaps })).catch((e) =>
          console.warn("could not save time machine snapshots", e),
        );
    };
  async function f() {
    const e = u();
    if (!e || "object" != typeof tmSnaps) return;
    const t = await dbDo("readonly", (t) => t.get(e)).catch(() => null);
    if (t && t.snaps) for (const e in t.snaps) +e < state.age && !tmSnaps[e] && (tmSnaps[e] = t.snaps[e]);
    document
      .getElementById("tmBtn")
      ?.classList.toggle("off", !g.slice(0, 3).some((e) => tmSnaps[state.age - e]));
  }
  ageBtnEl.addEventListener("click", () => setTimeout(h, 60)),
    (window.blLoadSnaps = f),
    (window.blSaveSnaps = h),
    window.addEventListener("bl-life-ready", () => f());
  let y = 0;
  const b = () => {
    if (u()) return f();
    ++y < 120 && setTimeout(b, 500);
  };
  setTimeout(b, 300);
  const v = window.die;
  window.die = function (e) {
    let a = null;
    const i = document.querySelector('.tab[data-tab="Occupation"]'),
      r = i ? { html: i.innerHTML, mode: i.dataset.mode } : null;
    if (!state.dead)
      try {
        a = (function (e) {
          const o = {
            id: state.lifeId || Date.now().toString(36),
            diedAt: Date.now(),
            cause: e,
            ...p(state, SURNAME, netWorth(), e),
          };
          return n([o, ...t().filter((e) => e.id !== o.id)]), o;
        })(e);
      } catch (e) {
        console.warn("cemetery record failed", e);
      }
    const s = v.apply(this, arguments);
    if (a) {
      dbDo("readwrite", (e) => e.put({ id: `cem:${a.id}`, log: log.innerHTML })).catch(() => {});
      let e = null,
        i = 0;
      setTimeout(() => {
        (e = document.createElement("div")),
          (e.id = "lbLoad"),
          (e.className = "death-load"),
          (e.innerHTML = '<div><img src="splash/sperm0.png" alt=""><span>loading...</span></div>'),
          document.querySelector(".phone").append(e);
        const t = e.querySelector("img");
        let n = 0;
        i = setInterval(() => {
          (n = (n + 1) % 6), (t.src = `splash/sperm${n}.png`);
        }, 70);
      }, 900),
        setTimeout(() => {
          clearInterval(i), e?.remove();
        }, 1880),
        setTimeout(() => {
          const e = deathWrap.querySelector(".grave");
          if (!e) return;
          e.querySelector(".sash")?.remove(),
            e.insertAdjacentHTML(
              "afterbegin",
              `<img class="sash" src="cemetery/sash${a.ribbon}.png" alt="${o[a.ribbon][0]}">`,
            );
          const i = e.querySelector(".txt");
          i && (i.innerHTML = m(a)),
            deathWrap.insertAdjacentHTML(
              "beforeend",
              `<a class="tm-undo" id="tmUndo">${FL_I18N.L("CEMETERY_UNDO_DEATH_WITH_THE_TIME")}</a>`,
            ),
            (document.getElementById("tmUndo").onclick = () => {
              play("choice"),
                f().finally(() =>
                  (function (e, o) {
                    const a = "object" == typeof tmSnaps ? g.filter((e) => tmSnaps[state.age - e]) : [];
                    let i = a[0];
                    const r = document.createElement("div");
                    (r.className = "tm-wrap"),
                      (r.id = "tmWrap"),
                      (r.innerHTML = `<div class="tm-x tm-back" id="tmX"><svg viewBox="0 0 16 16"><path d="M10.5 2.5L5 8l5.5 5.5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div class="tm-panel"><h3><img src="ui/tm-tornado.png" alt=""><span>${FL_I18N.L("TIMBER_METALS_TIME_MACHINE")}</span></h3><p>${FL_I18N.L("CEMETERY_UNDO_DEATH_BY_TRAVELING_BACK")}</p>
        ${a.map((e) => `<div class="tm-row" data-n="${e}"><i class="tm-box"></i><span><b>${FL_I18N.L("CEMETERY_YEAR_AGO", { E: e, VALUE: e > 1 ? "s" : "" })}</b> (Age ${state.age - e})</span></div>`).join("") || `<p class="tm-none">${FL_I18N.L("CEMETERY_THERE_ARE_NO_SAVED_MOMENTS")}</p>`}</div>
      <button class="tm-go${a.length ? "" : " off"}" id="tmGo"><img src="ui/tm-infinity.png" alt=""><span>${FL_I18N.L("ROYALTY_AND_DO_IT")}</span></button>`),
                      document.querySelector(".phone").append(r);
                    const s = () =>
                      r
                        .querySelectorAll(".tm-row")
                        .forEach((e) => e.classList.toggle("on", +e.dataset.n === i));
                    r.querySelectorAll(".tm-row").forEach(
                      (e) =>
                        (e.onclick = () => {
                          (i = +e.dataset.n), play("choice"), s();
                        }),
                    ),
                      s(),
                      (document.getElementById("tmX").onclick = () => {
                        play("dismiss"), r.remove();
                      }),
                      (document.getElementById("tmGo").onclick = () => {
                        a.length &&
                          (r.remove(),
                          (function (e, o, a) {
                            deathWrap.classList.remove("open"),
                              document.getElementById("tmUndo")?.remove(),
                              document.getElementById("blood")?.classList.remove("drop", "fade");
                            document.querySelector(".phone").classList.remove("died");
                            const i = document.querySelector('.tab[data-tab="Occupation"]');
                            i &&
                              a &&
                              ((i.innerHTML = a.html),
                              null == a.mode ? delete i.dataset.mode : (i.dataset.mode = a.mode));
                            (document.getElementById("ageBtn").onclick = null),
                              n(t().filter((e) => e.id !== o.id)),
                              dbDo("readwrite", (e) => e.delete(`cem:${o.id}`)).catch(() => {}),
                              timeTravel(e),
                              setTimeout(() => {
                                renderAvatar(),
                                  renderStats(),
                                  "function" == typeof saveLife && saveLife(),
                                  h();
                              }, 1100);
                          })(state.age - i, e, o));
                      });
                  })(a, r),
                );
            });
        }, 1950);
    }
    return s;
  };
  const $ = [
      ["date", L("CEMETERY_DATE_PLAYED")],
      ["legacy", FL_I18N.L("CHURCH_LEGACY")],
      ["net", L("RELATIONSHIPS_AND_NET_WORTH_2")],
      ["ribbon", FL_I18N.L("CEMETERY_RIBBON")],
      ["age", FL_I18N.L("GAME_HTML_AGE")],
      ["kids", FL_I18N.L("RELATIONSHIPS_AND_CHILDREN")],
      ["lovers", FL_I18N.L("MENUS_AND_LOVERS")],
    ],
    x = (e, t) => (e ? `${e} ${t}${1 === e ? "" : "s"}` : `No ${t}s`);
  function w(e = "date", a) {
    !(function () {
      const e = new Set(t().map((e) => e.id)),
        o = livesIndex()
          .filter((t) => t.dead && !e.has(t.id))
          .map((e) => {
            const [t, n] = COUNTRIES[e.country] || [FL_I18N.L("JOBS_AND_UNKNOWN"), ""];
            return {
              id: e.id,
              first: e.first,
              last: e.last,
              g: e.g,
              age: e.age,
              born: e.born,
              diedAt: e.savedAt || Date.now(),
              net: e.money || 0,
              netText: l(e.money || 0, e.country),
              v: 1,
              city: `${n}, ${t}`,
              country: e.country,
              edu: e.age < 18 ? L("DEATH_AND_PRIMARY_SCHOOL") : L("JOBS_HIGH_SCHOOL"),
              ribbon: e.age < 30 ? 101 : 0,
              kids: 0,
              lovers: 0,
              legacy: 1,
              text: [L("CEMETERY_PASSED_AWAY_AT_THE_AGE", { FIRST: e.first, LAST: e.last, AGE: e.age })],
            };
          });
      o.length && n([...t(), ...o]);
    })(),
      a ||
        (async function () {
          const e = t();
          let o = !1;
          for (const t of e) {
            if (2 === t.v) continue;
            const e = await dbDo("readonly", (e) => e.get(t.id)).catch(() => null);
            (t.v = 2),
              (o = !0),
              e && e.state && null != e.state.age && Object.assign(t, p(e.state, e.surname || t.last));
          }
          return o && n(e), o;
        })().then((t) => {
          t && "CEMETERY" === sTitle.textContent && !document.getElementById("cemGrave") && w(e, !0);
        }),
      sProfile.replaceChildren(),
      screen.classList.add("blk"),
      (sTitle.textContent = FL_I18N.L("CEMETERY_CEMETERY")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        screen.classList.remove("blk"), openMainMenu();
      });
    const i = t(),
      r = (e) => o[e.ribbon] || o[0],
      s = {
        date: (e, t) => t.diedAt - e.diedAt,
        legacy: (e, t) => t.legacy - e.legacy,
        net: (e, t) => t.net - e.net,
        ribbon: (e, t) => r(e)[0].localeCompare(r(t)[0]),
        age: (e, t) => t.age - e.age,
        kids: (e, t) => t.kids - e.kids,
        lovers: (e, t) => t.lovers - e.lovers,
      }[e];
    i.sort(s);
    const c = ([t, n]) => `<a data-cs="${t}"${t === e ? ' class="on"' : ""}>${n}</a>`;
    (sList.innerHTML =
      `<div class="cm-sort"><span>${FL_I18N.L("MENUS_AND_SORT_BY")}</span><div><div class="r">${$.slice(0, 3).map(c).join("")}</div><div class="r">${$.slice(3).map(c).join("")}</div></div></div>` +
      (i.length
        ? i
            .map(
              (t, n) =>
                `<div class="row cm-row" data-gr="${n}"><img src="${r(t)[1]}" alt=""><div class="t"><b>${"date" === e ? "" : `${n + 1}. `}${t.first} ${t.last}${"date" === e ? ` <em>(${((e) => new Date(e.diedAt).toLocaleDateString("en-US", { month: "long", day: "numeric" }))(t)})</em>` : ""}</b><span>${((t) => ({ date: r(t)[0], legacy: FL_I18N.L("CEMETERY_GENERATION", { LEGACY: t.legacy }), net: t.netText, ribbon: r(t)[0], age: FL_I18N.L("MENUS_AND_AGE", { AGE: t.age }), kids: x(t.kids, FL_I18N.L("AVATAR_AND_CHILD")).replace("Childs", "Children"), lovers: x(t.lovers, FL_I18N.L("RELATIONSHIPS_AND_LOVER")) })[e])(t)}</span></div><img class="cm-stone" src="cemetery/tableTombstone.png" alt=""></div>`,
            )
            .join("")
        : `<div class="lb-empty">${FL_I18N.L("CEMETERY_NOBODY_IS_BURIED_HERE_YET")}</div>`)),
      sList.querySelectorAll("[data-cs]").forEach(
        (t) =>
          (t.onclick = () => {
            t.dataset.cs !== e && w(t.dataset.cs);
          }),
      ),
      sList.querySelectorAll("[data-gr]").forEach(
        (a) =>
          (a.onclick = () =>
            (function (e, a) {
              document.getElementById("cemGrave")?.remove();
              const [i] = o[e.ribbon] || o[0],
                r = document.createElement("div");
              (r.id = "cemGrave"),
                (r.innerHTML = `<div class="cg-x">${k}</div><img class="cg-doze" src="cemetery/obituaryBulldozeButton.png" alt="Bulldoze!">\n      <div class="grave"><img class="sash" src="cemetery/sash${e.ribbon in o ? e.ribbon : 0}.png" alt="${i}">\n        <div class="txt">${m(e)}</div>\n        <div class="grass"></div><img class="cg-book" src="cemetery/obituaryBookButton.png" alt="Journal"></div>`),
                document.querySelector(".phone").append(r),
                play("choice");
              const s = () => r.remove();
              (r.querySelector(".cg-x").onclick = () => {
                play("dismiss"), s();
              }),
                (r.querySelector(".cg-book").onclick = () => {
                  play("choice"),
                    (function (e) {
                      document.getElementById("cemJournal")?.remove();
                      const t = document.createElement("div");
                      (t.id = "cemJournal"),
                        (t.innerHTML = `<div class="cj-page"><img class="cj-x" src="cemetery/obituaryJournalDismissButton.png" alt="Close">
      <div class="cj-head"><small>${FL_I18N.L("CEMETERY_THE_JOURNAL_OF")}</small><b>${e.first} ${e.last}</b></div><div class="cj-log">Loading...</div></div>`),
                        document.querySelector(".phone").append(t),
                        (t.querySelector(".cj-x").onclick = () => {
                          play("dismiss"), t.remove();
                        });
                      const n = t.querySelector(".cj-log"),
                        o = (e) => {
                          (n.innerHTML = e || `<p class="cj-none">${FL_I18N.L("CEMETERY_THE_PAGES_OF_THIS_JOURNAL")}</p>`),
                            n.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
                        };
                      dbDo("readonly", (t) => t.get(`cem:${e.id}`))
                        .then((t) =>
                          t && t.log
                            ? o(t.log)
                            : dbDo("readonly", (t) => t.get(e.id)).then((e) => o(e && e.log)),
                        )
                        .catch(() => o(""));
                    })(e);
                }),
                (r.querySelector(".cg-doze").onclick = () =>
                  iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("CEMETERY_ARE_YOU_SURE_YOU_WANT"), () => {
                    new Audio("sounds/a16_sndBulldoze.wav").play().catch(() => {}),
                      r.querySelector(".grave").classList.add("doze"),
                      (r.querySelector(".cg-doze").style.visibility = "hidden"),
                      n(t().filter((t) => t.id !== e.id)),
                      dbDo("readwrite", (t) => t.delete(`cem:${e.id}`)).catch(() => {}),
                      setTimeout(() => {
                        s(), w(a);
                      }, 1700);
                  }));
            })(i[+a.dataset.gr], e)),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const k =
    '<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="#9aa3ad" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const j = window.openMainMenu;
  (window.openMainMenu = function () {
    screen.classList.remove("blk");
    const e = j.apply(this, arguments),
      t = sList.querySelector('[data-mm="cemetery"]');
    return t && (t.onclick = () => w()), e;
  }),
    new MutationObserver(() => {
      /^(CEMETERY|SETTINGS)$/.test(sTitle.textContent) || screen.classList.remove("blk");
    }).observe(sTitle, { childList: !0, characterData: !0, subtree: !0 }),
    document.head.insertAdjacentHTML(
      "beforeend",
      '<style>\n  .screen.blk .s-head{background:#000}\n  #lbLoad.death-load div{background:rgba(110,20,20,.85)}\n  .death-wrap .tm-undo{margin-top:12px;color:#ffe600;font-weight:800;font-size:17px;text-decoration:underline;cursor:pointer;animation:graveIn .6s .45s both}\n  .tm-x.tm-back{border:3px solid #fff}\n  .tm-panel .tm-none{font-size:15px;font-weight:600;opacity:.85;margin:6px 0 4px}\n  .tm-go.off{filter:grayscale(1) brightness(.7);pointer-events:none}\n  .cm-sort{position:sticky;top:0;z-index:2;background:#ffe600;display:flex;align-items:center;gap:10px;padding:10px 12px;font-weight:800;font-size:clamp(12.5px,3.8vw,16px)}\n  .cm-sort > span{color:#e8391d;flex:none}\n  .cm-sort > div{flex:1;display:flex;flex-direction:column;gap:12px}\n  .cm-sort .r{display:flex;justify-content:space-around;gap:6px}\n  .cm-sort a{color:#e8391d;text-decoration:underline;cursor:pointer}\n  .cm-sort a.on{color:var(--link);text-decoration:none;cursor:default}\n  .row.cm-row .cm-stone{width:30px;height:auto;margin:0 0 0 auto;flex:none}\n  #cemGrave{position:absolute;inset:0;z-index:40;background:rgba(14,20,28,.9);display:flex;align-items:center;justify-content:center;padding:64px 12px 16px}\n  #cemGrave .grave{max-width:380px;max-height:100%}\n  #cemGrave .cg-x{position:absolute;left:14px;top:14px;width:42px;height:42px;border-radius:50%;border:3px solid #9aa3ad;display:grid;place-items:center;cursor:pointer;z-index:2}\n  #cemGrave .cg-x svg{width:18px;height:18px}\n  #cemGrave .cg-doze{position:absolute;right:12px;top:16px;height:34px;width:auto;cursor:pointer;z-index:2}\n  #cemGrave .cg-book{position:absolute;left:1%;bottom:1%;width:27%;cursor:pointer;z-index:3;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}\n  #cemGrave .grave.doze{animation:cgShake .9s linear, cgFall .7s .9s ease-in forwards}\n  @keyframes cgShake{0%,100%{transform:none}15%{transform:translate(-7px,2px) rotate(-1.5deg)}30%{transform:translate(7px,-2px) rotate(1.5deg)}45%{transform:translate(-6px,3px) rotate(-1deg)}\n    60%{transform:translate(6px,-1px) rotate(1deg)}75%{transform:translate(-4px,2px)}90%{transform:translate(3px,0)}}\n  @keyframes cgFall{to{transform:translateY(110%) rotate(9deg);opacity:0}}\n  #cemJournal{position:absolute;inset:0;z-index:41;background:rgba(14,20,28,.55);display:flex;align-items:center;justify-content:center;padding:12px}\n  #cemJournal .cj-page{position:relative;width:100%;max-width:400px;height:94%;background:url(cemetery/obituaryJournalBackground.png) center/100% 100% no-repeat;\n    padding:20px 18px 22px 52px;display:flex;flex-direction:column;animation:riseIn .25s ease-out}\n  #cemJournal .cj-x{position:absolute;left:46px;top:14px;width:40px;height:40px;cursor:pointer}\n  #cemJournal .cj-head{text-align:center;margin:36px 0 14px;color:#4a1c1c;flex:none}\n  #cemJournal .cj-head small{font-size:15px;font-weight:600}\n  #cemJournal .cj-head b{display:block;font-family:"Kaushan Script",cursive;font-size:clamp(26px,8vw,36px);color:#5a1218;font-weight:400;line-height:1.3}\n  #cemJournal .cj-log{flex:1;overflow-y:auto;scrollbar-width:none;padding-right:4px}\n  #cemJournal .cj-log::-webkit-scrollbar{display:none}\n  #cemJournal .cj-log .year{margin:0 0 14px}\n  #cemJournal .cj-log .year h3{color:#e2231a;font-size:15px;line-height:19px}\n  #cemJournal .cj-log .year h3 .yr{display:none}\n  #cemJournal .cj-log .year p,#cemJournal .cj-none{color:#3a2a2a;font-size:14px;line-height:19px}\n  </style>',
    ),
    (window.CEMETERY = { openCemetery: w, graves: t, lifeRibbon: () => c(state, netWorth()), RIBBONS: o });
})();
