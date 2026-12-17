/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `musician/${e}.png`,
    t = {
      Alternative: {
        ico: "genre-alternative",
        subs: [
          FL_I18N.L("MUSICIAN_ALTERNATIVE_METAL"),
          FL_I18N.L("MUSICIAN_ART_PUNK"),
          "Dance-Punk",
          FL_I18N.L("MUSICIAN_EMO"),
          FL_I18N.L("MUSICIAN_EMO_RAP"),
          FL_I18N.L("MUSICIAN_FOLK_PUNK"),
          FL_I18N.L("HOUSING_CARS_GARAGE"),
          FL_I18N.L("MUSICIAN_GRUNGE"),
          FL_I18N.L("MUSICIAN_INDIE_FOLK"),
          FL_I18N.L("MUSICIAN_NEOFOLK"),
          FL_I18N.L("MUSICIAN_NEW_WAVE"),
          FL_I18N.L("MUSICIAN_PUNK"),
          FL_I18N.L("MUSICIAN_STEAMPUNK"),
          FL_I18N.L("MUSICIAN_THRASHER"),
        ],
      },
      Country: {
        ico: "genre-country",
        subs: [
          FL_I18N.L("MUSICIAN_BLUEGRASS"),
          FL_I18N.L("MUSICIAN_COUNTRY_ROCK"),
          FL_I18N.L("MUSICIAN_COWBOY"),
          FL_I18N.L("MUSICIAN_DIRT_ROAD"),
          FL_I18N.L("MUSICIAN_HELLBILLY"),
          FL_I18N.L("MUSICIAN_HILL_COUNTRY_BLUES"),
          FL_I18N.L("MUSICIAN_HILLBILLY"),
          "Honky-Tonk",
          FL_I18N.L("MUSICIAN_OUTLAW"),
          FL_I18N.L("MUSICIAN_ROCKABILLY"),
          FL_I18N.L("MUSICIAN_SOUTHERN"),
          FL_I18N.L("MUSICIAN_URBAN_COWBOY"),
        ],
      },
      Folk: {
        ico: "genre-folk",
        subs: [
          FL_I18N.L("MUSICIAN_FABLE"),
          FL_I18N.L("MUSICIAN_FOLK_PUNK"),
          FL_I18N.L("MUSICIAN_INDIE_FOLK"),
          FL_I18N.L("MUSICIAN_LEGEND"),
          FL_I18N.L("MUSICIAN_MYTH"),
          FL_I18N.L("MUSICIAN_NEOFOLK"),
          FL_I18N.L("MUSICIAN_PROGRESSIVE_FOLK"),
          FL_I18N.L("MUSICIAN_PSYCHEDELIC"),
          FL_I18N.L("MUSICIAN_SOUTHERN_ROCK"),
        ],
      },
      "Heavy Metal": { ico: "genre-metal", subs: [FL_I18N.L("MUSICIAN_THRASH"), FL_I18N.L("MUSICIAN_DEATH_METAL"), FL_I18N.L("MUSICIAN_GLAM_METAL"), FL_I18N.L("MUSICIAN_DOOM")] },
      "K-Pop": {
        ico: "genre-kpop",
        subs: [
          FL_I18N.L("MUSICIAN_ANIME"),
          FL_I18N.L("MUSICIAN_BALLAD"),
          FL_I18N.L("AVATAR_AND_BUBBLEGUM"),
          FL_I18N.L("MUSICIAN_CANTOPOP"),
          FL_I18N.L("MUSICIAN_HOKKIEN_POP"),
          "J-Pop",
          FL_I18N.L("MUSICIAN_KAWAII_METAL"),
          FL_I18N.L("MUSICIAN_KAYOKYOKU"),
          FL_I18N.L("MUSICIAN_SPACE_AGE"),
        ],
        w: 0.4,
      },
      Pop: {
        ico: "genre-pop",
        subs: [
          FL_I18N.L("AVATAR_AND_BUBBLEGUM"),
          FL_I18N.L("KID_EVENTS_DANCE"),
          "Dance-Punk",
          FL_I18N.L("MUSICIAN_DISCO"),
          FL_I18N.L("MUSICIAN_ELECTRO"),
          FL_I18N.L("MUSICIAN_POPERA"),
          FL_I18N.L("MUSICIAN_PSYCHEDELIC_POP"),
          FL_I18N.L("MUSICIAN_ROCK_AND_ROLL"),
          "Sing-Along",
          FL_I18N.L("MUSICIAN_SKA"),
          FL_I18N.L("MUSICIAN_SPACE_AGE"),
          FL_I18N.L("MUSICIAN_SYNTH"),
          FL_I18N.L("MUSICIAN_WORSHIP_POP"),
        ],
      },
      Rap: {
        ico: "genre-rap",
        subs: [
          FL_I18N.L("MUSICIAN_ALTERNATIVE_RAP"),
          FL_I18N.L("MUSICIAN_BOUNCE"),
          FL_I18N.L("MUSICIAN_CONSCIOUS_RAP"),
          FL_I18N.L("MUSICIAN_CRUNK"),
          FL_I18N.L("MUSICIAN_DIRTY_SOUTH"),
          FL_I18N.L("MUSICIAN_EMO_RAP"),
          FL_I18N.L("MUSICIAN_FREESTYLE"),
          FL_I18N.L("MUSICIAN_GANGSTA_RAP"),
          "Hip-Hop",
          FL_I18N.L("MUSICIAN_MUMBLE_RAP"),
          FL_I18N.L("MUSICIAN_OLD_SCHOOL_RAP"),
          FL_I18N.L("MUSICIAN_SOUNDCLOUD_RAP"),
          FL_I18N.L("MUSICIAN_TRAP"),
          FL_I18N.L("MUSICIAN_URBAN_COWBOY"),
          FL_I18N.L("MUSICIAN_WEST_COAST"),
          FL_I18N.L("MUSICIAN_WORSHIP_HIP_HOP"),
        ],
      },
      Reggae: {
        ico: "genre-reggae",
        subs: [
          FL_I18N.L("MUSICIAN_AFRICAN_BLUES"),
          "Afro-Beat",
          "Afro-Punk",
          FL_I18N.L("MUSICIAN_CARIBBEAN"),
          FL_I18N.L("MUSICIAN_DANCEHALL"),
          FL_I18N.L("MUSICIAN_DEMBOW"),
          FL_I18N.L("MUSICIAN_DUB"),
          FL_I18N.L("MUSICIAN_RASTA"),
          FL_I18N.L("MUSICIAN_REGGAE_FUSION"),
          FL_I18N.L("MUSICIAN_REGGAETON"),
        ],
      },
      "Rhythm and Blues": {
        ico: "genre-rb",
        short: "R&B",
        subs: [
          FL_I18N.L("MUSICIAN_ALTERNATIVE_RAP"),
          FL_I18N.L("MUSICIAN_BLUES"),
          FL_I18N.L("MUSICIAN_BOOGIE"),
          FL_I18N.L("MUSICIAN_CONSCIOUS_RAP"),
          FL_I18N.L("MUSICIAN_CONTEMPORARY_BLUES"),
          FL_I18N.L("MUSICIAN_CONTEMPORARY_R_B"),
          FL_I18N.L("MUSICIAN_DOO_WOP"),
          FL_I18N.L("MUSICIAN_FUNK"),
          FL_I18N.L("MUSICIAN_FUSION_JAZZ"),
          FL_I18N.L("MUSICIAN_GROOVE"),
          FL_I18N.L("RELATIONSHIPS_AND_JAZZ"),
          FL_I18N.L("MUSICIAN_MOTOWN"),
          FL_I18N.L("MUSICIAN_RAGTIME"),
          FL_I18N.L("MUSICIAN_SMOOTH_JAZZ"),
          FL_I18N.L("MUSICIAN_SOUL"),
        ],
      },
      Rock: {
        ico: "genre-rock",
        subs: [
          "Afro-Punk",
          FL_I18N.L("MUSICIAN_CLASSIC_ROCK"),
          FL_I18N.L("MUSICIAN_COUNTRY_ROCK"),
          FL_I18N.L("MUSICIAN_HARD_ROCK"),
          FL_I18N.L("MUSICIAN_PUNK"),
          FL_I18N.L("MUSICIAN_ROCK_AND_ROLL"),
          FL_I18N.L("MUSICIAN_ROCKABILLY"),
          FL_I18N.L("MUSICIAN_SCREAMO"),
          FL_I18N.L("MUSICIAN_SKA"),
          FL_I18N.L("MUSICIAN_SOUTHERN_ROCK"),
          FL_I18N.L("MUSICIAN_WORSHIP_ROCK"),
        ],
      },
      Worship: {
        ico: "genre-worship",
        subs: [
          FL_I18N.L("JOBS_CHURCH"),
          FL_I18N.L("MUSICIAN_GOSPEL"),
          FL_I18N.L("MUSICIAN_HYMN"),
          FL_I18N.L("MUSICIAN_PRAISE"),
          FL_I18N.L("MUSICIAN_SPIRITUAL"),
          FL_I18N.L("MUSICIAN_WORSHIP_HIP_HOP"),
          FL_I18N.L("MUSICIAN_WORSHIP_METAL"),
          FL_I18N.L("MUSICIAN_WORSHIP_POP"),
          FL_I18N.L("MUSICIAN_WORSHIP_ROCK"),
        ],
      },
    },
    a = (e) => t[e].short || e,
    o = {
      Bassist: [FL_I18N.L("SPIRITS_AND_BASS"), "a16_sndGuitarChorus"],
      Cellist: [FL_I18N.L("SPIRITS_AND_CELLO"), "a16_sndCello"],
      Drummer: [FL_I18N.L("SPIRITS_AND_DRUMS"), "a16_sndDrumSet"],
      Guitarist: [FL_I18N.L("SPIRITS_AND_GUITAR"), "a16_sndGuitarElectric"],
      Pianist: [FL_I18N.L("SPIRITS_AND_PIANO"), "a16_sndPiano"],
      Rapper: ["voice", null],
      Saxophonist: [FL_I18N.L("SPIRITS_AND_SAXOPHONE"), "a16_sndSaxophone"],
      Singer: ["voice", null],
      Violinist: [FL_I18N.L("SPIRITS_AND_VIOLIN"), "a16_sndViolin"],
    },
    n = [
      FL_I18N.L("MUSICIAN_MAMMOTH_BEATS"),
      FL_I18N.L("MUSICIAN_MERIDIAN_BEATS"),
      FL_I18N.L("MUSICIAN_KRYPTON_RECORDS"),
      FL_I18N.L("MUSICIAN_LIQUID_ENTERTAINMENT"),
      FL_I18N.L("MUSICIAN_VULVA_STUDIOS"),
      FL_I18N.L("MUSICIAN_ENSEMBLE_BEATS"),
      FL_I18N.L("MUSICIAN_RHYTHM_BEATS"),
      FL_I18N.L("MUSICIAN_ARISTOTLE_RECORDS"),
      FL_I18N.L("MUSICIAN_LUXE_STUDIOS"),
      FL_I18N.L("MUSICIAN_MAHOGANY_BEATS"),
    ],
    r = [
      FL_I18N.L("MUSICIAN_A_BANANA"),
      FL_I18N.L("MUSICIAN_A_PLATINUM_STATUE"),
      FL_I18N.L("MUSICIAN_A_BLACK_AND_WHITE_PHOTO"),
      FL_I18N.L("MUSICIAN_A_BLACK_AND_RED_SILHOUETTE"),
      FL_I18N.L("MUSICIAN_A_ROSE_WITH_THORNS"),
      FL_I18N.L("MUSICIAN_A_HEART_BEING_TORN_IN"),
      FL_I18N.L("MUSICIAN_A_RICE_FARM"),
      FL_I18N.L("MUSICIAN_A_FADED_IMAGE_OF_YOU"),
      FL_I18N.L("MUSICIAN_A_GRAVEYARD_WITH_DEMONS"),
      FL_I18N.L("MUSICIAN_YOU_AS_A_BABY_IN"),
    ],
    s = [FL_I18N.L("MUSICIAN_THE_BAND_WEARING_STRAITJACKETS")],
    i = [
      FL_I18N.L("AVATAR_AND_MIDNIGHT"),
      FL_I18N.L("FERTILITY_AND_NEON"),
      FL_I18N.L("FERTILITY_AND_BROKEN"),
      FL_I18N.L("JOBS_AND_GOLDEN"),
      FL_I18N.L("FAMILY_TREE_VELVET"),
      FL_I18N.L("HOUSING_CARS_ELECTRIC"),
      FL_I18N.L("FERTILITY_AND_LONELY"),
      FL_I18N.L("FERTILITY_AND_WILD"),
      FL_I18N.L("MUSICIAN_PAPER"),
      FL_I18N.L("AVATAR_AND_SILVER"),
      FL_I18N.L("FERTILITY_AND_BURNING"),
      FL_I18N.L("MAFIA_SWEET"),
      FL_I18N.L("CRIME_FAMILY_COLD"),
      FL_I18N.L("MARKET_HORSES_DUSTY"),
      FL_I18N.L("FAMILY_TREE_CRIMSON"),
      FL_I18N.L("ERA_ACTIVITIES_HOLLOW"),
    ],
    l = [
      FL_I18N.L("KID_EVENTS_WEATHER"),
      FL_I18N.L("MUSICIAN_HEARTS"),
      FL_I18N.L("MUSICIAN_HIGHWAY"),
      FL_I18N.L("MUSICIAN_DREAMS"),
      FL_I18N.L("KID_EVENTS_SUMMER"),
      FL_I18N.L("FERTILITY_AND_ECHOES"),
      FL_I18N.L("MUSICIAN_BOOTS"),
      FL_I18N.L("MUSICIAN_RAIN"),
      FL_I18N.L("MILEV_RANGERS_FIRE"),
      FL_I18N.L("FERTILITY_AND_ROSES"),
      FL_I18N.L("MUSICIAN_LIGHTS"),
      FL_I18N.L("MUSICIAN_GHOSTS"),
      FL_I18N.L("MUSICIAN_TEARS"),
      FL_I18N.L("MARKET_HORSES_THUNDER"),
      FL_I18N.L("MUSICIAN_DIAMONDS"),
      FL_I18N.L("MUSICIAN_LIES"),
    ],
    c = () => `${pickR(i)} ${pickR(l)}`,
    d = [
      FL_I18N.L("MUSICIAN_STROKES"),
      FL_I18N.L("MUSICIAN_SONS"),
      FL_I18N.L("MUSICIAN_GHOSTS"),
      FL_I18N.L("MUSICIAN_KINGS"),
      FL_I18N.L("MUSICIAN_DAUGHTERS"),
      FL_I18N.L("MINING_AND_WOLVES"),
      FL_I18N.L("FERTILITY_AND_ECHOES"),
      FL_I18N.L("FAMILY_TREE_SAINTS"),
      FL_I18N.L("FAMILY_TREE_RIDERS"),
      FL_I18N.L("MUSICIAN_SHADOWS"),
      FL_I18N.L("RELATIONSHIPS_AND_CHILDREN"),
      FL_I18N.L("MUSICIAN_PROPHETS"),
    ],
    u = [
      FL_I18N.L("MUSICIAN_CARTELS"),
      FL_I18N.L("MUSICIAN_THE_DESERT"),
      FL_I18N.L("MUSICIAN_THE_VALLEY"),
      FL_I18N.L("MUSICIAN_THE_MOON"),
      FL_I18N.L("MUSICIAN_THE_HIGHWAY"),
      FL_I18N.L("MUSICIAN_THE_REVOLUTION"),
      FL_I18N.L("AVATAR_AND_MIDNIGHT"),
      FL_I18N.L("MUSICIAN_THE_HARBOR"),
      FL_I18N.L("MUSICIAN_THE_MACHINE"),
      FL_I18N.L("MUSICIAN_THE_STORM"),
      FL_I18N.L("MARKET_HORSES_THUNDER"),
      FL_I18N.L("MUSICIAN_TOMORROW"),
    ],
    m = () =>
      chance(0.5)
        ? `${pickR(d)} of ${pickR(u).replace(/^Cartels$/, "the Cartels")}`
        : FL_I18N.L("MUSICIAN_THE", { PICK_R: pickR(i), PICK_R_2: pickR(l) }),
    p = () => (state.music ||= { releases: [], tried: {}, toured: -1, concert: -1, released: -1 }),
    b = () => (state.job && state.job.music ? state.job : null),
    h = () => !!b(),
    g = (e) => new Audio(`sounds/${e}.wav`).play().catch(() => {}),
    y = (e) => {
      const [t] = o[e] || ["voice"],
        a = MB();
      return "voice" === t ? a.voice || 0 : a.instr[t] || 0;
    },
    f = () => "music" === state.talent;
  function $() {
    const e = p(),
      t = state.art;
    if (!t || !e.signed) return;
    const a = Math.round(0.5 * (e.pop || 0));
    !t.fameOn && (e.pop || 0) >= 15
      ? ((t.fameOn = !0),
        (t.fame = Math.max(t.fame || 0, a, 5)),
        say(FL_I18N.L("MUSICIAN_PEOPLE_ARE_STARTING_TO_RECOGNIZE")),
        setTimeout(
          () =>
            notice(
              FL_I18N.L("FERTILITY_AND_FAME_UNLOCKED"),
              FL_I18N.L("MUSICIAN_SO_MANY_PEOPLE_LOVE_YOUR"),
              null,
              !0,
            ),
          0,
        ))
      : t.fameOn && (t.fame = Math.max(t.fame || 0, a));
  }
  const k = (e) => {
    const t = state.art;
    t && t.fameOn && (t.fame = Math.max(1, (t.fame || 0) - e));
  };
  function v(e) {
    const t = Object.values(state.social || {}).filter((e) => e && !e.banned);
    return !t.length || e < 1
      ? 0
      : (t.forEach((a) => {
          a.subs += Math.round((e / t.length) * (0.7 + 0.6 * Math.random()));
        }),
        "function" == typeof socialStarCheck && socialStarCheck(),
        e);
  }
  const w = (e) => (/^[aeiou]/i.test(e) ? "an" : "a"),
    S = (e) => (e >= 1e6 ? 1e3 * Math.round(e / 1e3) : e >= 1e4 ? 100 * Math.round(e / 100) : e);
  MB_LIST.push(["voice", FL_I18N.L("MUSICIAN_VOICE"), FL_I18N.L("MUSICIAN_TAKE_VOICE_LESSONS"), 8]),
    (MB_DO.voice = () => {
      const e = MB(),
        t = state.age < 18,
        a = t ? 0 : localPrice(1e3),
        o = e.voice || 0;
      jCard({
        tag: `${FL_I18N.L("SPIRITS_AND_MIND")} &amp; ${FL_I18N.L("SPIRITS_AND_BODY")}`,
        iconSrc: "mind/voice.png",
        title: FL_I18N.L("MUSICIAN_VOICE"),
        close: !0,
        lead: FL_I18N.L("MUSICIAN_ENROLL_IN_A_COURSE_OF"),
        rows: a ? [[FL_I18N.L("JOBS_AND_COST"), usd(a)]] : [],
        bars: [[FL_I18N.L("MUSICIAN_YOUR_SKILL"), o]],
        choices: [
          [
            FL_I18N.L("MUSICIAN_TAKE_VOICE_LESSONS"),
            () => {
              if (t && !e.voiceOk) {
                if (chance(0.15))
                  return (
                    snapClose(),
                    say(FL_I18N.L("MUSICIAN_I_ASKED_MY_PARENTS_FOR")),
                    notice(FL_I18N.L("MUSICIAN_VOICE_LESSONS"), FL_I18N.L("MUSICIAN_YOUR_PARENTS_WON_T_PAY"), null, !0)
                  );
                (e.voiceOk = !0), say(FL_I18N.L("MUSICIAN_MY_PARENTS_AGREED_TO_PAY"));
              }
              const n = () => {
                (e.voiceN = e.voiceAge === state.age ? (e.voiceN || 0) + 1 : 1), (e.voiceAge = state.age);
                let t = e.voiceN <= 3 ? rint(2, 6) : rint(0, 1);
                f() && (t = 2 * t + 1),
                  (e.voice = Math.min(100, o + t)),
                  fx({ Happiness: +rint(0, 2) }, ""),
                  mbRes(
                    pickR([FL_I18N.L("MUSICIAN_HITTING_THE_HIGH_NOTES"), FL_I18N.L("MUSICIAN_DO_RE_MI"), FL_I18N.L("MUSICIAN_SING_IT_LOUD"), FL_I18N.L("SPIRITS_AND_PRACTICE_MAKES_PERFECT")]),
                    FL_I18N.L("MUSICIAN_YOU_TOOK_VOICE_LESSONS_AND"),
                    { bars: [[FL_I18N.L("SPIRITS_AND_SKILL"), e.voice]], log: FL_I18N.L("MUSICIAN_I_TOOK_VOICE_LESSONS") },
                  );
              };
              a ? mbPay(a, n) : n();
            },
          ],
        ],
      });
    });
  const M = window.openMindBodyAct;
  window.openMindBodyAct = function () {
    const e = M.apply(this, arguments),
      t = sList.querySelector('[data-mb="voice"]');
    return (
      t &&
        !t.classList.contains("dis") &&
        t
          .querySelector(".t span")
          ?.replaceWith(
            Object.assign(document.createElement("div"), { innerHTML: sBar(FL_I18N.L("SPIRITS_AND_SKILL"), MB().voice || 0) })
              .firstChild,
          ),
      e
    );
  };
  const R = window.openSpecialCareers;
  function C() {
    return state.age < 18
      ? notice(FL_I18N.L("JOBS_MUSICIAN"), FL_I18N.L("MUSICIAN_YOU_MUST_BE_AT_LEAST"), null, !0)
      : h()
        ? D()
        : ((sTitle.textContent = FL_I18N.L("MUSICIAN_MUSICIAN")),
          (sSub.style.display = "none"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openSpecialCareers),
          (sList.innerHTML = `<div class="row" data-mu="band"><img src="${e("band")}"><div class="t"><b>${FL_I18N.L("HEALTH_AND_BAND")}</b><span>${FL_I18N.L("MUSICIAN_LOOK_FOR_A_BAND")}</span></div>${DOTS}</div><div class="row" data-mu="solo"><img src="${e("solo")}"><div class="t"><b>${FL_I18N.L("JOBS_SOLO_ARTIST")}</b><span>${FL_I18N.L("MUSICIAN_AUDITION_AS_A_SOLO_ARTIST")}</span></div>${DOTS}</div>`),
          (sList.querySelector('[data-mu="solo"]').onclick = A),
          (sList.querySelector('[data-mu="band"]').onclick = I),
          (sList.scrollTop = 0),
          void screen.classList.add("open"));
  }
  window.openSpecialCareers = function () {
    const e = R.apply(this, arguments),
      t = sList.querySelector('[data-pack="musician"]');
    return (
      t &&
        (t.classList.remove("dis"),
        t.querySelector(".chev") || t.insertAdjacentHTML("beforeend", CHEV),
        (t.onclick = C)),
      e
    );
  };
  const T = () => {
      const e = p();
      return (
        (e.labels && e.labels.age === state.age) ||
          (e.labels = { age: state.age, list: [...n].sort(() => Math.random() - 0.5).slice(0, 3) }),
        e.labels.list
      );
    },
    L = (e, t, a, o = 0) =>
      `<label class="hr-lab">${t}</label><div class="hr-sel"><select id="${e}">${a.map((e, t) => `<option value="${t}"${t === o ? " selected" : ""}>${e}</option>`).join("")}</select></div>`;
  function P(e, t, a, o, n) {
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw"><div class="jm-x" id="muX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("KID_EVENTS_MUSIC")}</div>
      <h4><img src="${e}" alt=""><span>${t}</span></h4>${a}<button class="jm-apply ev-btn" id="muGo">${n}</button></div>`),
      (ev.style.overflow = "visible");
    const r = () => {
      evWrap.classList.remove("open"), (ev.style.overflow = "");
    };
    (document.getElementById("muX").onclick = () => {
      play("dismiss"), r();
    }),
      (document.getElementById("muGo").onclick = () => {
        !1 !== o(r) && r();
      }),
      evWrap.classList.add("open");
  }
  const B = Object.keys(o);
  function A() {
    const t = T(),
      a = p().lastRole ?? B.indexOf("Singer");
    P(
      e("solo"),
      FL_I18N.L("JOBS_SOLO_ARTIST"),
      `<div class="lead">${FL_I18N.L("MUSICIAN_AUDITION_FOR_A_RECORD_CONTRACT")}</div>${L("muRole", "Pick your career type:", B, a)}${L("muLabel", "Pick your record label:", t)}`,
      () => {
        const e = B[+document.getElementById("muRole").value],
          a = t[+document.getElementById("muLabel").value];
        (p().lastRole = B.indexOf(e)), setTimeout(() => E({ role: e, label: a, band: null }), 60);
      },
      FL_I18N.L("MUSICIAN_REQUEST_AN_AUDITION"),
    );
  }
  function I() {
    const o = p().lastRole ?? B.indexOf("Singer");
    P(
      e("band"),
      FL_I18N.L("HEALTH_AND_BAND"),
      `<div class="lead">${FL_I18N.L("MUSICIAN_LOOK_FOR_A_BAND_THAT")}</div>${L("muRole", "Pick your career type:", B, o)}`,
      () => {
        const o = B[+document.getElementById("muRole").value];
        p().lastRole = B.indexOf(o);
        const n = x(),
          r = m(),
          s = pickR(T()),
          i = rint(2, 4),
          l = Array.from({ length: i }, () => {
            const e = chance(0.6) ? "m" : "f";
            return { first: uname(e), last: any(LAST), g: e, role: pickR(B.filter((e) => e !== o)) };
          });
        setTimeout(
          () =>
            jCard({
              tag: FL_I18N.L("KID_EVENTS_MUSIC"),
              iconSrc: e(t[n].ico),
              title: r,
              close: !0,
              lead: `${FL_I18N.L("MUSICIAN_BAND_SIGNED_WITH_IS_LOOKING", { R: r, W: w(a(n)), TO_LOWER_CASE: a(n).toLowerCase(), S: s, TO_LOWER_CASE_2: o.toLowerCase() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
              rows: [
                [FL_I18N.L("RELATIONSHIPS_AND_GENRE_2"), n],
                [FL_I18N.L("JOBS_RECORD_LABEL"), s],
                [FL_I18N.L("WEB_AND_MEMBERS"), i],
              ],
              choices: [
                [
                  FL_I18N.L("MUSICIAN_AUDITION_FOR_THE_BAND"),
                  () =>
                    setTimeout(
                      () =>
                        E({ role: o, label: s, band: { name: r, genre: n, members: l, rel: rint(55, 75) } }),
                      60,
                    ),
                ],
                [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
              ],
            }),
          60,
        );
      },
      FL_I18N.L("MUSICIAN_FIND_A_BAND"),
    );
  }
  const x = () => {
    const e = Object.entries(t),
      a = e.reduce((e, [, t]) => e + (t.w || 1), 0);
    let o = Math.random() * a;
    for (const [t, a] of e) if ((o -= a.w || 1) < 0) return t;
    return FL_I18N.L("RELATIONSHIPS_AND_POP");
  };
  function E({ role: e, label: t, band: a }) {
    const o = p(),
      n = `${t}|${a ? a.name : "solo"}`;
    if ((screen.classList.remove("open"), o.tried[n] === state.age))
      return notice(
        FL_I18N.L("ACCOUNT_MARKET_NOT_YET"),
        FL_I18N.L("MUSICIAN_ALREADY_TURNED_YOU_DOWN_THIS", { NAME: a ? a.name : t }),
        null,
        !0,
      );
    o.tried[n] = state.age;
    const r = y(e),
      s = a ? a.name : t,
      i = Math.max(0.08, Math.min(0.65, 0.5 - 0.0035 * r - 0.001 * (state.stats.Looks - 50)));
    if (chance(i))
      return (
        say(FL_I18N.L("MUSICIAN_I_ASKED_FOR_AN_AUDITION", { S: s, W: w(e), TO_LOWER_CASE: e.toLowerCase() })),
        chance(0.5)
          ? notice(FL_I18N.L("MUSICIAN_NO_AUDITION"), FL_I18N.L("MUSICIAN_HAS_DECLINED_YOUR_REQUEST_FOR", { S: s }), null, !0)
          : notice(FL_I18N.L("MUSICIAN_NO_RESPONSE"), FL_I18N.L("MUSICIAN_YOU_CONTACTED_BUT_THEY_NEVER", { S: s }), null, !0)
      );
    const l = clamp(Math.round(0.75 * r + rint(-15, 25) + (f() ? 8 : 0) + (state.stats.Looks - 50) / 10)),
      c = a
        ? FL_I18N.L("MUSICIAN_TO_JOIN_AS", { NAME: a.name, W: w(e), TO_LOWER_CASE: e.toLowerCase() })
        : FL_I18N.L("MUSICIAN_FOR_A_RECORD_CONTRACT_AS", { W: w(e), TO_LOWER_CASE: e.toLowerCase(), T: t });
    say(FL_I18N.L("MUSICIAN_I_AUDITIONED", { C: c }));
    const d = l >= 55 && chance(Math.min(0.95, 0.35 + (l - 55) / 60)),
      u =
        l >= 80
          ? pickR([FL_I18N.L("SALON_SURGERY_NAILED_IT"), FL_I18N.L("MUSICIAN_SHOWSTOPPER"), FL_I18N.L("MUSICIAN_GAVE_IT_MY_ALL")])
          : l >= 50
            ? pickR([FL_I18N.L("MUSICIAN_GAVE_IT_MY_ALL"), FL_I18N.L("ACCOUNT_MARKET_NOT_BAD"), FL_I18N.L("MUSICIAN_FINGERS_CROSSED")])
            : pickR([FL_I18N.L("MUSICIAN_CHOKED"), FL_I18N.L("LIFE_AND_OFF_KEY"), FL_I18N.L("MUSICIAN_ROUGH_DAY")]);
    notice(
      u,
      FL_I18N.L("MUSICIAN_YOU_AUDITIONED", { C: c }),
      () =>
        setTimeout(
          () =>
            d
              ? j({ role: e, label: t, band: a })
              : (say(FL_I18N.L("MUSICIAN_DECIDED_AGAINST_OFFERING_ME_A", { S: s })),
                notice(
                  FL_I18N.L("KID_SOCIAL_NO_DEAL"),
                  `${FL_I18N.L("MUSICIAN_DECIDED_AGAINST_OFFERING_YOU", { S: s, L: a ? FL_I18N.L("MUSICIAN_A_SPOT_IN_THE_BAND") : "a contract" })}<br><br>${pickR([FL_I18N.L("MUSICIAN_THEY_DON_T_THINK_YOU"), FL_I18N.L("MUSICIAN_YOUR_PERFORMANCE_FAILED_TO_WIN"), FL_I18N.L("MUSICIAN_THEY_WERE_UNIMPRESSED_WITH_YOUR")])}`,
                  null,
                  !0,
                )),
          120,
        ),
      !0,
      `<div class="ev-bars nb"><b>${FL_I18N.L("ACTING_YOUR_PERFORMANCE")}</b><i><u style="width:${Math.max(l, 2)}%;background:${barCol(l)}"></u></i></div>`,
    );
  }
  function j({ role: o, label: n, band: r, note: s = "" }) {
    const i = r ? r.genre : "Rapper" === o ? FL_I18N.L("MUSICIAN_RAP") : x(),
      l = y(o),
      c = localPrice(S(Math.round(1e3 * rint(4, 25) * (1 + l / 120) * (r ? 0.6 : 1)))),
      d = rint(10, 20),
      u = rint(2, 4),
      m = i.toLowerCase(),
      b = r ? FL_I18N.L("MUSICIAN_AS_IN", { W: w(o), TO_LOWER_CASE: o.toLowerCase(), NAME: r.name }) : FL_I18N.L("MUSICIAN_AS_A_SOLO_ARTIST");
    jCard({
      tag: FL_I18N.L("KID_EVENTS_MUSIC"),
      iconSrc: e(t[i].ico),
      title: FL_I18N.L("MUSICIAN_RECORD_CONTRACT"),
      surprise: !0,
      lead: `${FL_I18N.L("MUSICIAN_YOU_HAVE_BEEN_OFFERED_AN", { S: s, M: m, B: b, N: n })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [
        [FL_I18N.L("MUSICIAN_ROLE"), o],
        [FL_I18N.L("RELATIONSHIPS_AND_GENRE_2"), i],
        ...(r ? [[FL_I18N.L("HEALTH_AND_BAND"), r.name]] : []),
        [FL_I18N.L("JOBS_RECORD_LABEL"), n],
        [FL_I18N.L("MUSICIAN_ADVANCE"), usd(c)],
        [FL_I18N.L("MUSICIAN_ROYALTY_RATE"), `${d}%`],
        [FL_I18N.L("BANKING_AND_TERM"), FL_I18N.L("MUSICIAN_YEARS", { U: u })],
      ],
      choices: [
        [
          FL_I18N.L("MUSICIAN_SIGN_THE_CONTRACT"),
          () =>
            (function ({ role: o, genre: n, label: r, band: s, advance: i, royalty: l, term: c }) {
              if (state.job && !state.job.music) {
                const e = state.job;
                say(FL_I18N.L("MUSICIAN_I_QUIT_MY_JOB_AS", { T: e.t })), (state.job = null);
              }
              const d = p();
              Object.assign(d, {
                role: o,
                genre: n,
                label: r,
                band: s,
                royalty: l,
                term: c,
                start: state.age,
                pop: Math.max(d.pop || 0, rint(3, 10)),
                signed: !0,
              }),
                (state.job = {
                  t: `${a(n)} ${o}`,
                  c: FL_I18N.L("JOBS_RECORD_LABEL"),
                  emp: s ? s.name : r,
                  pay: 0,
                  music: !0,
                  perf: 100,
                  icon: e(t[n].ico),
                  tenure: 0,
                }),
                (state.money += i),
                g("SFX_MusicProducer_LabelSign"),
                renderStats(),
                renderAvatar();
              const u = s ? FL_I18N.L("MUSICIAN_AS_IN", { W: w(o), TO_LOWER_CASE: o.toLowerCase(), NAME: s.name }) : FL_I18N.L("MUSICIAN_AS_A_SOLO_ARTIST");
              say(FL_I18N.L("MUSICIAN_I_SIGNED_A_YEAR_CONTRACT", { C: c, R: r, TO_LOWER_CASE: n.toLowerCase(), U: u })),
                notice(
                  pickR([FL_I18N.L("MUSICIAN_WE_GETTING_STARTED_ASAP"), FL_I18N.L("MUSICIAN_SIGNED_SEALED_DELIVERED"), FL_I18N.L("MUSICIAN_BIG_BREAK")]),
                  `${FL_I18N.L("MUSICIAN_YOU_SIGNED_A_YEAR_CONTRACT", { C: c, TO_LOWER_CASE: n.toLowerCase(), U: u, R: r })}<br><br>${FL_I18N.L("MUSICIAN_YOU_HAVE_RECEIVED_A_ADVANCE", { USD: usd(i) })}`,
                  () => {
                    N() && setTimeout(Y, 120);
                  },
                  !0,
                );
            })({ role: o, genre: i, label: n, band: r, advance: c, royalty: d, term: u }),
        ],
        [
          FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"),
          () => {
            say(FL_I18N.L("MUSICIAN_I_TURNED_DOWN_A_RECORD", { N: n })),
              notice(FL_I18N.L("CHURCH_MAYBE_LATER_2"), FL_I18N.L("MUSICIAN_YOU_TURNED_DOWN_THE_CONTRACT", { N: n }), null, !0);
          },
        ],
      ],
    });
  }
  const N = () => {
    const e = p();
    return !(!e.signed || !b() || ("Rapper" !== e.role && "Rap" !== e.genre));
  };
  function Y() {
    const e = p();
    N() &&
      window.faceTatPicker &&
      faceTatPicker.available() &&
      e.inkAsked !== state.age &&
      ((e.inkAsked = state.age),
      (e.inkAsks = (e.inkAsks || 0) + 1),
      jCard({
        tag: FL_I18N.L("KID_EVENTS_MUSIC"),
        iconSrc: "tattoo/teardrop.png",
        title: FL_I18N.L("MUSICIAN_IMAGE_CONSULTANT"),
        lead: `${FL_I18N.L("MUSICIAN_WANTS_YOU_TO_LOOK_THE", { LABEL: e.label })}<br><br>"${pickR([FL_I18N.L("MUSICIAN_EVERY_RAPPER_ON_THE_CHARTS"), FL_I18N.L("MUSICIAN_THE_FANS_WANT_EDGE_GET"), FL_I18N.L("MUSICIAN_OUR_IMAGE_TEAM_SAYS_A"), FL_I18N.L("MUSICIAN_YOU_LOOK_LIKE_AN_ACCOUNTANT")])}"<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            FL_I18N.L("MUSICIAN_GET_A_FACE_TATTOO"),
            () =>
              setTimeout(
                () =>
                  faceTatPicker(() => {
                    (e.pop = clamp((e.pop || 0) + rint(3, 7))), $();
                  }),
                80,
              ),
          ],
          [FL_I18N.L("KID_EVENTS_NO_THANKS"), () => say(FL_I18N.L("MUSICIAN_PRESSURED_ME_TO_GET_A", { LABEL: e.label }))],
        ],
      }));
  }
  document.getElementById("ageBtn").addEventListener("click", () => {
    const e = p();
    state.dead ||
      !N() ||
      (e.inkAsks || 0) >= 2 ||
      ("function" == typeof myTats && myTats(state.look)) ||
      (state.art && state.art.fameOn && chance(0.5) && queueRoll(Y));
  });
  const H = window.openJobScreen;
  window.openJobScreen = function () {
    return h() ? D() : H.apply(this, arguments);
  };
  const O = (e) =>
    `<div class="rel">${FL_I18N.L("WAR_AND_POPULARITY")} <i><u style="width:${Math.max(e, 2)}%;background:#f5b82e"></u></i></div>`;
  function D() {
    const o = b(),
      n = p();
    if (!o) return openOccupation();
    syncProfile(),
      (sTitle.textContent = "JOB"),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openOccupation);
    const r = (e, t, a, o, n = DOTS, r) =>
        `<div class="row${r ? " dis" : ""}" data-mj="${e}"><img src="${t}"><div class="t"><b>${a}</b>${o}</div>${r ? "" : n}</div>`,
      s = n.band;
    sList.innerHTML =
      r("info", o.icon, o.t, O(n.pop || 0)) +
      (s
        ? r(
            "band",
            e(t[n.genre].ico),
            `${s.name} <em>${FL_I18N.L("MUSICIAN_BAND")}</em>`,
            `<span>${FL_I18N.L("MUSICIAN_VIEW_YOUR_BAND", { TO_LOWER_CASE: a(n.genre).toLowerCase() })}</span>`,
          )
        : "") +
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      r("album", e("album"), FL_I18N.L("MUSICIAN_ALBUM"), `<span>${FL_I18N.L("MUSICIAN_MAKE_A_NEW_ALBUM")}</span>`) +
      (s
        ? r(
            "bandrel",
            e("band"),
            FL_I18N.L("HEALTH_AND_BAND"),
            `<div class="rel">${FL_I18N.L("WAR_AND_RELATIONSHIP")} <i><u style="width:${Math.max(s.rel, 2)}%;background:${barCol(s.rel)}"></u></i></div>`,
          ) + r("bandname", "identity/name.png", FL_I18N.L("MUSICIAN_BAND_NAME"), `<span>${FL_I18N.L("MUSICIAN_CHANGE_YOUR_BAND_S_NAME")}</span>`)
        : "") +
      r("concert", e("concert"), FL_I18N.L("SPEND_EVENTS_CONCERT"), `<span>${FL_I18N.L("MUSICIAN_PUT_ON_A_LIVE_CONCERT")}</span>`) +
      r("disco", e("disc"), FL_I18N.L("MUSICIAN_DISCOGRAPHY"), `<span>${FL_I18N.L("MUSICIAN_VIEW_YOUR_DISCOGRAPHY")}</span>`, CHEV, !n.releases.length) +
      r("practice", e("mic"), FL_I18N.L("PARENT_EVENTS_PRACTICE"), `<span>${FL_I18N.L("MUSICIAN_WORK_ON_YOUR_SKILLS")}</span>`) +
      r(
        "quit",
        "cars/ui-hand-waving.png",
        FL_I18N.L("MILEV_PARARESCUE_QUIT"),
        `<span>${s ? FL_I18N.L("MUSICIAN_QUIT_THE_BAND") : FL_I18N.L("MUSICIAN_WALK_OUT_ON_YOUR_CONTRACT")}</span>`,
      ) +
      r("single", e("disc"), FL_I18N.L("RELATIONSHIPS_AND_SINGLE"), `<span>${FL_I18N.L("MUSICIAN_RECORD_A_SINGLE")}</span>`) +
      r("tour", e("tour"), FL_I18N.L("MUSICIAN_TOUR"), `<span>${FL_I18N.L("MUSICIAN_GO_ON_A_WORLD_TOUR")}</span>`);
    const i = {
      info: G,
      band: W,
      album: () => J(!1),
      single: () => J(!0),
      bandrel: F,
      bandname: _,
      concert: oe,
      disco: z,
      practice: q,
      quit: se,
      tour: re,
    };
    sList.querySelectorAll("[data-mj]").forEach(
      (e) =>
        (e.onclick = () => {
          e.classList.contains("dis") || i[e.dataset.mj]();
        }),
    ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function G() {
    const e = p(),
      t = b();
    jCard({
      tag: FL_I18N.L("KID_EVENTS_MUSIC"),
      iconSrc: t.icon,
      title: t.t,
      close: !0,
      rows: [
        [FL_I18N.L("JOBS_RECORD_LABEL"), e.label],
        [FL_I18N.L("RELATIONSHIPS_AND_GENRE_2"), e.genre],
        [FL_I18N.L("MUSICIAN_ROYALTY_RATE"), `${e.royalty}%`],
        [FL_I18N.L("MUSICIAN_CONTRACT_ENDS"), FL_I18N.L("MUSICIAN_AGE", { VALUE: e.start + e.term })],
        [FL_I18N.L("MUSICIAN_RELEASES"), e.releases.length],
        [FL_I18N.L("SPIRITS_AND_SKILL"), `${y(e.role)}%`],
      ],
      bars: [[FL_I18N.L("WAR_AND_POPULARITY"), e.pop || 0, "#f5b82e"]],
    });
  }
  function W() {
    const a = p(),
      o = a.band;
    jCard({
      tag: FL_I18N.L("HEALTH_AND_BAND"),
      iconSrc: e(t[a.genre].ico),
      title: o.name,
      close: !0,
      rows: [[FL_I18N.L("RELATIONSHIPS_AND_GENRE_2"), a.genre], [FL_I18N.L("JOBS_AND_YOU"), a.role], ...o.members.map((e) => [e.role, `${e.first} ${e.last}`])],
      bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), o.rel]],
    });
  }
  function F() {
    const e = p().band,
      t = chance(0.8);
    (e.rel = clamp(e.rel + (t ? rint(4, 10) : -rint(3, 8)))),
      snapClose(),
      say(t ? FL_I18N.L("MUSICIAN_I_HUNG_OUT_WITH_MY", { NAME: e.name }) : FL_I18N.L("MUSICIAN_I_GOT_INTO_AN_ARGUMENT", { NAME: e.name })),
      notice(
        t ? FL_I18N.L("MUSICIAN_BAND_OF_BROTHERS") : FL_I18N.L("MUSICIAN_CREATIVE_DIFFERENCES"),
        t
          ? FL_I18N.L("MUSICIAN_YOU_HUNG_OUT_WITH_YOUR", { NAME: e.name })
          : FL_I18N.L("MUSICIAN_YOU_ARGUED_WITH_YOUR_BANDMATES", { NAME: e.name }),
        null,
        !0,
        `<div class="ev-bars nb"><b>${FL_I18N.L("WAR_AND_RELATIONSHIP")}</b><i><u style="width:${Math.max(e.rel, 2)}%;background:${barCol(e.rel)}"></u></i></div>`,
      );
  }
  function _() {
    const e = p().band;
    P(
      "identity/name.png",
      FL_I18N.L("MUSICIAN_BAND_NAME"),
      `<div class="lead">${FL_I18N.L("MUSICIAN_CHANGE_YOUR_BAND_S_NAME_2")}</div><label class="hr-lab">${FL_I18N.L("22B_NIGHTLIFE_NEW_NAME")}</label><input class="pet-name-in" id="muName" maxlength="28" value="${m()}"><div class="bb-rand" id="muRand">${FL_I18N.L("RELATIONSHIPS_AND_PICK_RANDOM")}</div>`,
      () => {
        const t = (document.getElementById("muName").value || "")
          .replace(/[<>"&]/g, "")
          .trim()
          .slice(0, 28);
        if (!t) return !1;
        const a = e.name;
        (e.name = t),
          (b().emp = t),
          (p().band.rel = clamp(e.rel + (chance(0.5) ? 3 : -3))),
          snapClose(),
          say(FL_I18N.L("MUSICIAN_MY_BAND_CHANGED_ITS_NAME", { A: a, T: t })),
          notice(FL_I18N.L("ACCOUNT_SECURITY_NEW_NAME"), FL_I18N.L("MUSICIAN_YOUR_BAND_IS_NOW_CALLED", { T: t }), null, !0);
      },
      FL_I18N.L("MUSICIAN_CHANGE_IT"),
    ),
      (document.getElementById("muRand").onclick = () => {
        document.getElementById("muName").value = m();
      });
  }
  function q() {
    const t = p(),
      [a, n] = o[t.role];
    P(
      e("mic"),
      FL_I18N.L("PARENT_EVENTS_PRACTICE"),
      `<div class="lead">${FL_I18N.L("MUSICIAN_WORK_ON_YOUR_SKILLS_TODAY", { VALUE: "Singer" === t.role ? "singing" : a.toLowerCase() })}</div><div class="ev-bars"><b>${FL_I18N.L("MUSICIAN_YOUR_SKILL")}</b><i><u style="width:${Math.max(y(t.role), 2)}%;background:${barCol(y(t.role))}"></u></i></div>`,
      () => {
        const e = t.practiced !== state.age;
        t.practiced = state.age;
        const r = ((e, t) => {
          const [a] = o[e] || ["voice"],
            n = MB();
          return "voice" === a
            ? (n.voice = Math.min(100, (n.voice || 0) + t))
            : ((n.instr[a] = Math.min(100, (n.instr[a] || 0) + t)), n.instr[a]);
        })(t.role, (e ? rint(2, 5) : rint(0, 1)) * (f() ? 2 : 1));
        n && g(n),
          (t.pop = clamp((t.pop || 0) + (e && chance(0.3) ? 1 : 0))),
          snapClose(),
          say(FL_I18N.L("MUSICIAN_I_PRACTICED_MY", { VALUE: "Singer" === t.role ? "singing" : a.toLowerCase() })),
          notice(
            pickR([FL_I18N.L("SPIRITS_AND_PRACTICE_MAKES_PERFECT"), FL_I18N.L("MUSICIAN_IN_THE_ZONE"), FL_I18N.L("MUSICIAN_GETTING_BETTER")]),
            FL_I18N.L("MUSICIAN_YOU_PRACTICED_YOUR", { VALUE: "Singer" === t.role ? "singing" : a.toLowerCase() }),
            null,
            !0,
            `<div class="ev-bars nb"><b>${FL_I18N.L("SPIRITS_AND_SKILL")}</b><i><u style="width:${Math.max(r, 2)}%;background:${barCol(r)}"></u></i></div>`,
          );
      },
      FL_I18N.L("PARENT_EVENTS_PRACTICE"),
    );
  }
  const V = [
      [1e7, FL_I18N.L("ACCOUNT_MARKET_DIAMOND"), "diamond"],
      [2e6, FL_I18N.L("MUSICIAN_DOUBLE_PLATINUM"), "double-platinum"],
      [1e6, FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), "platinum"],
      [5e5, FL_I18N.L("ACCOUNT_MARKET_GOLD"), "gold"],
    ],
    U = (e) => V.find((t) => e >= t[0]) || null;
  function J(a) {
    const o = p(),
      n = t[o.genre].subs;
    if (o.released === state.age)
      return notice(
        FL_I18N.L("MUSICIAN_NOT_SO_FAST"),
        FL_I18N.L("MUSICIAN_WON_T_RELEASE_MORE_THAN", { LABEL: o.label }),
        null,
        !0,
      );
    const d = c(),
      u = o.band ? [...s, ...r] : r;
    P(
      e(a ? "disc" : "album"),
      a ? FL_I18N.L("RELATIONSHIPS_AND_SINGLE") : FL_I18N.L("MUSICIAN_ALBUM"),
      `<div class="lead">${a ? FL_I18N.L("MUSICIAN_RECORD_A_NEW_SINGLE_TODAY") : FL_I18N.L("MUSICIAN_MAKE_A_NEW_ALBUM_TODAY")}</div>
      <label class="hr-lab">${FL_I18N.L("RENTALS_TITLE")}</label><input class="pet-name-in" id="muTitle" maxlength="30" value="${d}"><div class="bb-rand" id="muRand">${FL_I18N.L("RELATIONSHIPS_AND_PICK_RANDOM")}</div>
      ${L("muSub", "Pick your subgenre:", n)}${a
          ? ""
          : L(
              "muTracks",
              "Number of tracks:",
              Array.from({ length: 9 }, (e, t) => FL_I18N.L("MUSICIAN_TRACKS", { VALUE: t + 8 })),
              3,
            ) + L("muCover", "Pick your cover art:", u)}`,
      () => {
        const e =
            (document.getElementById("muTitle").value || "")
              .replace(/[<>"&]/g, "")
              .trim()
              .slice(0, 30) || d,
          t = n[+document.getElementById("muSub").value],
          o = a ? 1 : +document.getElementById("muTracks").value + 8,
          r = a ? null : u[+document.getElementById("muCover").value];
        setTimeout(
          () =>
            (function ({ single: e, title: t, sub: a, tracks: o, cover: n }) {
              const r = p(),
                s = (b(), e ? "single" : "album");
              if (
                (screen.classList.remove("open"),
                (r.snubs = 0),
                chance(Math.max(0.05, 0.25 - (r.pop || 0) / 400)))
              )
                return (
                  say(FL_I18N.L("MUSICIAN_REFUSED_TO_RELEASE_MY", { LABEL: r.label, S: s, T: t })),
                  notice(
                    (e ? FL_I18N.L("RELATIONSHIPS_AND_SINGLE") : FL_I18N.L("MUSICIAN_ALBUM")) + FL_I18N.L("MUSICIAN_REJECTED"),
                    `${FL_I18N.L("MUSICIAN_IS_UNWILLING_TO_RELEASE", { LABEL: r.label, T: t })}<br><br>${FL_I18N.L("MUSICIAN_MAYBE_TRY_SOMETHING_DIFFERENT")}`,
                    null,
                    !0,
                  )
                );
              r.released = state.age;
              const d = y(r.role),
                u = r.pop || 0,
                m = clamp(Math.round(0.55 * d + rint(0, 45))),
                h = () => {
                  let e = 0,
                    t = 0;
                  for (; !e; ) e = Math.random();
                  for (; !t; ) t = Math.random();
                  return Math.sqrt(-2 * Math.log(e)) * Math.cos(2 * Math.PI * t);
                },
                f = (e ? 4500 : 15e3) * (1 + u / 10) ** 2.2 * (0.4 + m / 80),
                S = chance(Math.max(0.05, 0.1 + (m < 45 ? 0.1 : 0) - u / 1e3)),
                M = S ? 0.03 + 0.12 * Math.random() : Math.exp(0.85 * h()) * (chance(0.06) ? rint(3, 8) : 1),
                R = Math.max(300, Math.round(f * M)),
                C = e ? 1.3 : 15,
                T = Math.round(R * C),
                L = Math.round(0.2 * T),
                P = r.band ? r.band.members.length + 1 : 1,
                B = localPrice(Math.round((T * r.royalty) / 100 / P)),
                A = U(R),
                I = e ? pickR(i) + " " + pickR(l) : c(),
                x = {
                  title: t,
                  single: e,
                  sub: a,
                  genre: r.genre,
                  tracks: o,
                  cover: n,
                  lead: I,
                  copies: R,
                  gross: localPrice(T),
                  net: localPrice(L),
                  mine: B,
                  cert: A && A[1],
                  age: state.age,
                  band: r.band ? r.band.name : null,
                  flop: S,
                };
              r.releases.push(x),
                (r.pop = clamp(u + (S ? -rint(4, 9) : Math.round(2.5 * Math.log10(R) - 6 + (A ? 6 : 0))))),
                S ? k(rint(1, 4)) : v(Math.round(R * (0.02 + 0.06 * Math.random())));
              $(),
                (state.money += B),
                renderStats(),
                g(A ? "SFX_MusicProducer_BangerAward" : "SFX_MusicProducer_NewTrack_Collab");
              say(
                FL_I18N.L("MUSICIAN_I_RELEASED_CALLED_IT_SOLD", { W: w(s), S: s, T: t, TO_LOCALE_STRING: R.toLocaleString("en-US"), VALUE: A ? ` and went ${A[1].toLowerCase()}` : "" }),
              ),
                X(x);
            })({ single: a, title: e, sub: t, tracks: o, cover: r }),
          60,
        );
      },
      a ? FL_I18N.L("MUSICIAN_RECORD_IT") : FL_I18N.L("MUSICIAN_MAKE_THE_ALBUM"),
    ),
      (document.getElementById("muRand").onclick = () => {
        document.getElementById("muTitle").value = c();
      });
  }
  function X(t, o) {
    const n = p(),
      r = t.band ? FL_I18N.L("MUSICIAN_YOUR_BAND_S") : FL_I18N.L("FAMILY_TREE_YOUR"),
      s = V.find((e) => e[1] === t.cert),
      i = t.copies >= 2e5,
      l = t.flop
        ? FL_I18N.L("MUSICIAN_LATEST_RELEASE_WAS_A_FLOP", { R: r, PICK_R: pickR([FL_I18N.L("MUSICIAN_CRITICS_TORE_IT_APART"), FL_I18N.L("MUSICIAN_FANS_HATED_THE_NEW_SOUND"), FL_I18N.L("MUSICIAN_NOBODY_BOUGHT_IT"), FL_I18N.L("MUSICIAN_IT_WAS_MOCKED_ALL_OVER")]) })
        : s
          ? FL_I18N.L("MUSICIAN_LATEST_RELEASE_WAS_A_COMMERCIAL", { R: r, TO_LOWER_CASE: s[1].toLowerCase() })
          : i
            ? FL_I18N.L("MUSICIAN_LATEST_RELEASE_WAS_A_SOLID", { R: r })
            : FL_I18N.L("MUSICIAN_LATEST_RELEASE_DIDN_T_SELL", { R: r });
    jCard({
      tag: FL_I18N.L("KID_EVENTS_MUSIC"),
      iconSrc: e(s ? s[2] : t.single ? "disc" : "album"),
      title: t.title,
      lead: o ? FL_I18N.L("MUSICIAN_RELEASED_AT_AGE", { AGE: t.age }) : l,
      rows: [
        [t.single ? FL_I18N.L("RELATIONSHIPS_AND_SINGLE") : FL_I18N.L("MUSICIAN_ALBUM"), t.title],
        [FL_I18N.L("MINING_AND_TYPE"), t.single ? FL_I18N.L("RELATIONSHIPS_AND_SINGLE") : FL_I18N.L("MUSICIAN_STUDIO_ALBUM_TRACKS", { TRACKS: t.tracks })],
        ...(t.band ? [[FL_I18N.L("HEALTH_AND_BAND"), t.band]] : []),
        [FL_I18N.L("RELATIONSHIPS_AND_GENRE_2"), `${t.sub} (${a(t.genre)})`],
        ...(t.cover ? [[FL_I18N.L("MUSICIAN_COVER_ART"), t.cover]] : []),
        ...(t.single ? [] : [[FL_I18N.L("MUSICIAN_LEAD_OFF_TRACK"), t.lead]]),
        [
          FL_I18N.L("MUSICIAN_COPIES_SOLD"),
          `${t.copies.toLocaleString("en-US")}${t.cert ? ` (${t.cert})` : t.flop ? FL_I18N.L("MUSICIAN_FLOP") : ""}`,
        ],
        [FL_I18N.L("MUSICIAN_GROSS_REVENUE"), usd(t.gross)],
        [FL_I18N.L("MUSICIAN_NET_EARNINGS"), usd(t.net)],
        [FL_I18N.L("MUSICIAN_YOUR_PROCEEDS"), usd(t.mine)],
      ],
      bars: [[FL_I18N.L("WAR_AND_POPULARITY"), n.pop || 0, "#f5b82e"]],
      green: !0,
      ok: () => o && z(),
    });
  }
  function z() {
    const t = p();
    (sTitle.textContent = FL_I18N.L("MUSICIAN_DISCOGRAPHY_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = D);
    (sList.innerHTML = t.releases
      .map((t, a) => {
        const o = V.find((e) => e[1] === t.cert);
        return `<div class="row" data-rel="${a}"><img src="${e(o ? o[2] : t.single ? "disc" : "album")}"><div class="t"><b>${t.title} <em>(${t.single ? FL_I18N.L("RELATIONSHIPS_AND_SINGLE") : FL_I18N.L("MUSICIAN_ALBUM")})</em></b><div class="rel">${FL_I18N.L("WAR_AND_POPULARITY")} <i><u style="width:${Math.max(((e) => clamp(Math.round(22 * (Math.log10(Math.max(1e3, e.copies)) - 3))))(t), 2)}%;background:#2fa03b"></u></i></div></div>${DOTS}</div>`;
      })
      .join("")),
      sList
        .querySelectorAll("[data-rel]")
        .forEach((e) => (e.onclick = () => X(t.releases[+e.dataset.rel], !0))),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  const K = [
      [0, FL_I18N.L("FIGHT_EVENTS_BAR"), [40, 150], [FL_I18N.L("MUSICIAN_THE_RUSTY_NAIL"), FL_I18N.L("MUSICIAN_JOE_S_TAVERN"), FL_I18N.L("MUSICIAN_THE_TIPSY_GOAT"), FL_I18N.L("MUSICIAN_THE_DIVE"), FL_I18N.L("MUSICIAN_BARREL_HOUSE")]],
      [15, FL_I18N.L("JOBS_NIGHTCLUB"), [150, 800], [FL_I18N.L("22B_NIGHTLIFE_CLUB_NEON"), FL_I18N.L("SPIRITS_AND_THE_VELVET_ROOM"), FL_I18N.L("AVATAR_AND_PULSE"), FL_I18N.L("MUSICIAN_THE_BASEMENT"), FL_I18N.L("MUSICIAN_ECHO_LOUNGE")]],
      [
        30,
        FL_I18N.L("KID_EVENTS_THEATER"),
        [800, 3e3],
        [FL_I18N.L("MUSICIAN_THE_ORPHEUM"), FL_I18N.L("MUSICIAN_PARAMOUNT_THEATER"), FL_I18N.L("MUSICIAN_THE_PALACE"), FL_I18N.L("MUSICIAN_GRAND_OPERA_HOUSE"), FL_I18N.L("MUSICIAN_THE_FILLMORE")],
      ],
      [50, FL_I18N.L("MUSICIAN_ARENA"), [5e3, 2e4], ["{city} Arena", "{city} Coliseum", FL_I18N.L("MUSICIAN_CIVIC_CENTER"), FL_I18N.L("MUSICIAN_UNION_ARENA")]],
      [
        75,
        FL_I18N.L("MUSICIAN_STADIUM"),
        [3e4, 8e4],
        ["{city} Stadium", FL_I18N.L("MUSICIAN_MEMORIAL_STADIUM"), FL_I18N.L("MUSICIAN_NATIONAL_STADIUM"), FL_I18N.L("MUSICIAN_VICTORY_FIELD")],
      ],
    ],
    Q = (e) => K.reduce((t, a, o) => (e >= a[0] ? o : t), 0),
    Z = () => Object.values(state.social || {}).reduce((e, t) => e + ((t && !t.banned && t.subs) || 0), 0),
    ee = () => (state.art && state.art.fameOn && state.art.fame) || 0,
    te = (e) => {
      const t = p(),
        a = t.band ? 1 / (t.band.members.length + 1) : 1;
      return localPrice(
        S(
          Math.round(
            ((e.crowd[0] + e.crowd[1]) / 2) *
              e.tix *
              0.3 *
              a *
              ((1 + (p().pop || 0) / 30) * (1 + ee() / 40) * (1 + Math.log10(1 + Z() / 1e4) / 2)),
          ),
        ),
      );
    };
  function ae() {
    const e = p();
    if (e.gigs && e.gigs.age === state.age && e.gigs.list[0] && e.gigs.list[0].tix) return e.gigs.list;
    const t = Q(e.pop || 0),
      a = state.city || COUNTRIES[state.country][1],
      o = [...new Set([t, t, Math.max(0, t - 1)])],
      n = [];
    for (const e of [t, ...o].slice(0, 3)) {
      const [, t, [o, r], s] = K[e];
      let i;
      do {
        i = pickR(s).replace("{city}", a);
      } while (n.some((e) => e.name === i) && s.length > n.length);
      n.push({ name: i, type: t, crowd: [o, r], tix: rint(8, 20) });
    }
    return (e.gigs = { age: state.age, list: n }).list;
  }
  function oe() {
    const t = p();
    if (t.concert === state.age)
      return notice(FL_I18N.L("MUSICIAN_TAKE_A_BREAK"), FL_I18N.L("MUSICIAN_YOU_VE_ALREADY_PLAYED_A"), null, !0);
    const a = [...ae()].map((e) => ({ ...e, fee: te(e) })).sort((e, t) => t.fee - e.fee),
      o = Z(),
      n = ee();
    P(
      e("concert"),
      FL_I18N.L("SPEND_EVENTS_CONCERT"),
      `<div class="lead">${FL_I18N.L("MUSICIAN_PUT_ON_A_LIVE_CONCERT_2", { VALUE: t.band ? ` with ${t.band.name}` : "" })}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("MUSICIAN_POPULARITY")}</b> ${t.pop || 0}%</td></tr>${n ? `<tr><td><b>${FL_I18N.L("FAMILY_TREE_FAME")}</b> ${n}%</td></tr>` : ""}<tr><td><b>${FL_I18N.L("MUSICIAN_FOLLOWERS")}</b> ${o.toLocaleString("en-US")}</td></tr></tbody></table>
      ${L(
        "muVenue",
        "Pick your venue:",
        a.map((e) => `${e.name} (${e.type}): ${usd(e.fee)}`),
      )}`,
      () => {
        const e = a[+document.getElementById("muVenue").value];
        t.concert = state.age;
        const o = chance(0.12),
          n = rint(...e.crowd),
          r = e.fee,
          s = clamp(Math.round(0.6 * y(t.role) + rint(0, 40) - (o ? rint(30, 55) : 0))),
          [i, l] =
            s >= 80
              ? [pickR([FL_I18N.L("LIFE_AND_ENCORE"), FL_I18N.L("MUSICIAN_LEGENDARY_NIGHT")]), FL_I18N.L("MUSICIAN_THE_CROWD_WENT_WILD_AND")]
              : s >= 55
                ? [pickR([FL_I18N.L("INSTRUMENTS_ROCK_ON"), FL_I18N.L("MUSICIAN_SOLID_SHOW")]), FL_I18N.L("MUSICIAN_THE_SHOW_WENT_WELL_AND")]
                : s >= 35
                  ? [pickR([FL_I18N.L("LIFE_AND_MEH"), FL_I18N.L("MUSICIAN_TOUGH_CROWD")]), FL_I18N.L("MUSICIAN_THE_CROWD_WASN_T_REALLY")]
                  : [
                      pickR([FL_I18N.L("MUSICIAN_BOOED_OFF_STAGE"), FL_I18N.L("FIRST_DATE_DISASTER"), FL_I18N.L("CRIME_AND_YIKES")]),
                      (o
                        ? pickR([
                            FL_I18N.L("MUSICIAN_YOU_FORGOT_THE_LYRICS_HALFWAY"),
                            FL_I18N.L("MUSICIAN_YOUR_MIC_CUT_OUT_AND"),
                            FL_I18N.L("MUSICIAN_YOU_WERE_BADLY_OFF_KEY"),
                            FL_I18N.L("MUSICIAN_YOU_TRIPPED_ON_STAGE_AND"),
                          ]) + " "
                        : "") + FL_I18N.L("MUSICIAN_THE_CROWD_BOOED_YOU_AND"),
                    ];
        let c = 0;
        s >= 55
          ? ((t.pop = clamp((t.pop || 0) + rint(2, 5))),
            (c = v(Math.round(n * (0.05 + 0.15 * Math.random())))))
          : s >= 35
            ? (t.pop = clamp((t.pop || 0) + rint(0, 1)))
            : ((t.pop = clamp((t.pop || 0) - rint(2, 5))), k(rint(2, 5))),
          $(),
          (state.money += r),
          fx({ Happiness: s >= 55 ? +rint(3, 8) : s >= 35 ? 0 : -rint(3, 8) }, ""),
          g("SFX_MusicProducer_ClubTakeover"),
          snapClose(),
          say(
            FL_I18N.L("MUSICIAN_I_PLAYED_A_CONCERT_AT", { NAME: e.name, TO_LOCALE_STRING: n.toLocaleString("en-US"), USD: usd(r), VALUE: s < 35 ? " It went terribly." : "" }),
          ),
          notice(
            i,
            `${FL_I18N.L("MUSICIAN_YOU_PLAYED_A_CONCERT_AT", { NAME: e.name })}<br><br>${l}`,
            null,
            !0,
            `<table class="nt"><tr><td><b>${FL_I18N.L("MUSICIAN_VENUE")}</b> ${e.name} (${e.type})</td></tr><tr><td><b>${FL_I18N.L("MUSICIAN_AUDIENCE")}</b> ${n.toLocaleString("en-US")}</td></tr><tr><td><b>${FL_I18N.L("MUSICIAN_YOUR_EARNINGS")}</b> ${usd(r)}</td></tr>${c ? `<tr><td><b>${FL_I18N.L("MUSICIAN_NEW_FOLLOWERS")}</b> ${c.toLocaleString("en-US")}</td></tr>` : ""}</table><div class="ev-bars nb"><b>${FL_I18N.L("JOBS_AND_PERFORMANCE")}</b><i><u style="width:${Math.max(s, 2)}%;background:${barCol(s)}"></u></i></div>`,
          );
      },
      FL_I18N.L("MUSICIAN_PERFORM"),
    );
  }
  const ne = (e) => {
    for (let t = (e = [...e]).length - 1; t > 0; t--) {
      const a = Math.floor(Math.random() * (t + 1));
      [e[t], e[a]] = [e[a], e[t]];
    }
    return e;
  };
  function re() {
    const t = p(),
      a = t.band ? FL_I18N.L("MUSICIAN_AND_YOUR_BAND", { NAME: t.band.name }) : "";
    P(
      e("tour"),
      FL_I18N.L("MUSICIAN_TOUR"),
      `<div class="lead">${FL_I18N.L("MUSICIAN_ASK_YOUR_RECORD_LABEL_TO", { A: a })}</div>`,
      () => {
        if ((snapClose(), t.toured === state.age || (t.pop || 0) < 20 || chance(0.2)))
          return (
            say(FL_I18N.L("MUSICIAN_COULDN_T_ARRANGE_A_WORLD", { LABEL: t.label })),
            notice(
              FL_I18N.L("RELATIONSHIPS_AND_NO_LUCK"),
              FL_I18N.L("MUSICIAN_RECORD_LABEL_WAS_UNABLE_TO", { VALUE: t.band ? FL_I18N.L("MUSICIAN_YOUR_BAND_S") : "Your", VALUE_2: t.band ? " and the band" : "" }),
              null,
              !0,
            )
          );
        const a = (function () {
            const e = ne(Object.keys(COUNTRIES).filter((e) => e !== state.country)).slice(0, rint(4, 10)),
              t = [state.country, ...e].map((e) => {
                const t = (window.CITIES && CITIES[e]) || [COUNTRIES[e][1]];
                return [e, ne(t).slice(0, Math.min(t.length, rint(1, 3)))];
              });
            return {
              stops: t,
              cities: t.reduce((e, [, t]) => e + t.length, 0),
              text: t.map(([e, t]) => `${t.join(", ")} (${COUNTRIES[e][0]})`).join("; "),
            };
          })(),
          o = Math.max(4, Math.round(1.4 * a.cities + rint(-3, 4)));
        setTimeout(
          () =>
            jCard({
              tag: FL_I18N.L("KID_EVENTS_MUSIC"),
              iconSrc: e("tour"),
              title: FL_I18N.L("MUSICIAN_TOUR"),
              surprise: !0,
              lead: `${FL_I18N.L("MUSICIAN_YOUR_RECORD_LABEL_HAS_ARRANGED", { LABEL: t.label, VALUE: t.band ? FL_I18N.L("MUSICIAN_AND_YOUR_BAND_2", { NAME: t.band.name }) : "" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
              rows: [
                [FL_I18N.L("MUSICIAN_CITIES"), a.text],
                [FL_I18N.L("MUSICIAN_TOUR_LENGTH"), FL_I18N.L("MUSICIAN_WEEKS", { O: o })],
              ],
              choices: [
                [
                  FL_I18N.L("MUSICIAN_AGREE_TO_DO_IT"),
                  () =>
                    (function (e, t) {
                      const a = p(),
                        o = a.band ? 1 / (a.band.members.length + 1) : 1;
                      a.toured = state.age;
                      const n = clamp(Math.round(0.6 * y(a.role) + rint(0, 40))),
                        r = Math.round(e.cities * rint(4e3, 2e4) * (1 + (a.pop || 0) / 30) * (0.6 + n / 250)),
                        s = r * rint(40, 90),
                        i = localPrice(S(s)),
                        l = localPrice(S(Math.round(0.21 * s * o)));
                      (a.pop = clamp(
                        (a.pop || 0) + (n >= 60 ? rint(5, 10) : n >= 35 ? rint(1, 4) : -rint(1, 4)),
                      )),
                        (state.money += l),
                        n >= 35 ? v(Math.round(r * (0.02 + 0.06 * Math.random()))) : k(rint(2, 6));
                      $(),
                        fx({ Health: -rint(2, 6), Happiness: n >= 50 ? +rint(4, 9) : -rint(1, 4) }, ""),
                        g("SFX_MusicProducer_ClubTakeover"),
                        say(
                          FL_I18N.L("MUSICIAN_I_WENT_ON_A_WEEK", { T: t, VALUE: a.band ? ` with ${a.band.name}` : "", CITIES: e.cities, TO_LOCALE_STRING: r.toLocaleString("en-US") }),
                        );
                      const c =
                        n >= 80
                          ? pickR([FL_I18N.L("MUSICIAN_BEYOND_GRATEFUL"), FL_I18N.L("MUSICIAN_LEGENDARY")])
                          : n >= 60
                            ? pickR([FL_I18N.L("LIFE_AND_WHAT_A_RUSH"), FL_I18N.L("MUSICIAN_SOLD_OUT")])
                            : n >= 35
                              ? pickR([FL_I18N.L("MUSICIAN_EXHAUSTING"), FL_I18N.L("MUSICIAN_ROAD_WEARY")])
                              : pickR([FL_I18N.L("MUSICIAN_ROUGH_TOUR"), FL_I18N.L("MUSICIAN_LIP_SYNC_SCANDAL")]);
                      notice(
                        c,
                        FL_I18N.L("MUSICIAN_YOU_WENT_ON_A_WORLD"),
                        null,
                        !0,
                        `<table class="nt"><tr><td><b>${FL_I18N.L("MUSICIAN_CITIES_2")}</b> ${e.text}</td></tr><tr><td><b>${FL_I18N.L("MUSICIAN_TOUR_LENGTH_2")}</b> ${FL_I18N.L("MUSICIAN_WEEKS_2", { T: t })}</td></tr><tr><td><b>${FL_I18N.L("MUSICIAN_TOTAL_ATTENDANCE")}</b> ${r.toLocaleString("en-US")}</td></tr><tr><td><b>${FL_I18N.L("MUSICIAN_GROSS_REVENUE_2")}</b> ${usd(i)}</td></tr><tr><td><b>${FL_I18N.L("MUSICIAN_NET_EARNINGS_2")}</b> ${usd(l)}</td></tr></table><div class="ev-bars nb"><b>${FL_I18N.L("JOBS_AND_PERFORMANCE")}</b><i><u style="width:${Math.max(n, 2)}%;background:${barCol(n)}"></u></i></div>`,
                      );
                    })(a, o),
                ],
                [
                  FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"),
                  () => {
                    (t.toured = state.age), say(FL_I18N.L("MUSICIAN_I_TURNED_DOWN_A_WORLD", { LABEL: t.label }));
                  },
                ],
              ],
            }),
          80,
        );
      },
      FL_I18N.L("MUSICIAN_ASK_THEM"),
    );
  }
  function se() {
    const e = p();
    iosConfirm(
      FL_I18N.L("JOBS_AND_CONFIRM"),
      e.band
        ? FL_I18N.L("MUSICIAN_ARE_YOU_SURE_YOU_WANT", { NAME: e.band.name })
        : FL_I18N.L("MUSICIAN_ARE_YOU_SURE_YOU_WANT_2", { LABEL: e.label }),
      () => ie(e.band ? FL_I18N.L("MUSICIAN_I_QUIT_MY_BAND", { NAME: e.band.name }) : FL_I18N.L("MUSICIAN_I_WALKED_OUT_ON_MY", { LABEL: e.label })),
    );
  }
  function ie(e, t, a = FL_I18N.L("MUSICIAN_DONE_WITH_MUSIC")) {
    const o = p();
    (o.signed = !1),
      (o.band = null),
      (o.former = !0),
      (o.snubs = 0),
      (state.job = null),
      screen.classList.remove("open"),
      renderAvatar(),
      renderStats(),
      say(e),
      notice(
        a,
        e
          .replace(/^I /, "You ")
          .replace(/ I /g, " you ")
          .replace(/\bmy\b/g, "your")
          .replace(/\bme\b/g, "you"),
        t || null,
        !0,
      );
  }
  function le(e) {
    const t = p();
    if (!chance(Math.min(0.85, 0.3 + (t.pop || 0) / 120))) return;
    const a = pickR(n.filter((t) => t !== e.label));
    setTimeout(
      () =>
        j({
          role: e.role,
          label: a,
          band: e.band,
          note: `${FL_I18N.L("MUSICIAN_WORD_GOT_OUT_THAT_YOU", { LABEL: e.label })}<br><br>`,
        }),
      150,
    );
  }
  const ce = window.openOccupation;
  window.openOccupation = function () {
    const e = ce.apply(this, arguments);
    if (h()) {
      const e = sList.querySelector('[data-go="myjob"] .rel');
      e && (e.outerHTML = O(p().pop || 0));
    }
    return e;
  };
  const de = window.renderStats;
  (window.renderStats = function () {
    const t = de.apply(this, arguments),
      a = h();
    if ((document.querySelector(".phone").classList.toggle("musician", a), a)) {
      const t = p().pop || 0;
      stats.insertAdjacentHTML(
        "beforeend",
        `<div class="stat-l">${FL_I18N.L("WAR_AND_POPULARITY")}<span class="e"><img src="${e("mic")}" alt="" style="width:24px;height:24px;vertical-align:middle"></span></div>${statBar(t, "fame")}`,
      ),
        (document.querySelector(".home").style.backgroundPosition = `0 -${stats.offsetHeight}px`);
    }
    return t;
  }),
    ageBtnEl.addEventListener("click", () => {
      const t = state.music;
      if (!t || state.dead) return;
      let a = 0;
      for (const e of t.releases || []) {
        const t = state.age - e.age;
        t >= 1 && t <= 6 && (a += Math.round(e.mine * Math.max(0, 0.3 - 0.05 * t)));
      }
      if ((a > 0 && ((state.money += a), say(FL_I18N.L("MUSICIAN_I_EARNED_IN_ROYALTIES_FROM", { USD: usd(a) }))), !h()))
        return;
      const o = b();
      (o.tenure = (o.tenure || 0) + 1), (o.perf = 100);
      t.released === state.age - 1 ||
        t.concert === state.age - 1 ||
        t.toured === state.age - 1 ||
        (t.pop = clamp((t.pop || 0) - rint(2, 6))),
        $(),
        t.band && chance(0.2) && (t.band.rel = clamp(t.band.rel - rint(1, 5)));
      const n = { label: t.label, role: t.role, band: t.band },
        r = state.age >= t.start + t.term,
        s = state.age > t.start && t.released !== state.age - 1;
      !r && s && (t.snubs || 0) >= 1 && chance(0.25 * t.snubs)
        ? queuePopup(() =>
            ie(
              FL_I18N.L("MUSICIAN_TERMINATED_MY_CONTRACT_BECAUSE_I", { LABEL: t.label }),
              () => le(n),
              FL_I18N.L("WAR_AND_DROPPED"),
            ),
          )
        : (!r &&
            s &&
            queuePopup(() =>
              jCard({
                tag: FL_I18N.L("KID_EVENTS_MUSIC"),
                iconSrc: e("album"),
                title: FL_I18N.L("MUSICIAN_NEW_ALBUM"),
                surprise: !0,
                lead: `${FL_I18N.L("MUSICIAN_YOUR_RECORD_LABEL_IS_ASKING", { LABEL: t.label, VALUE: t.band ? ` with ${t.band.name}` : "" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                choices: [
                  [FL_I18N.L("MUSICIAN_MAKE_A_NEW_ALBUM"), () => setTimeout(() => J(!1), 80)],
                  [
                    FL_I18N.L("MUSICIAN_DON_T_DO_IT"),
                    () => {
                      (t.snubs = (t.snubs || 0) + 1), say(FL_I18N.L("MUSICIAN_I_IGNORED_S_REQUEST_FOR", { LABEL: t.label }));
                    },
                  ],
                ],
              }),
            ),
          r &&
            queuePopup(() => {
              if (!((t.pop || 0) >= 15 && (t.snubs || 0) < 2 && chance(0.4 + (t.pop || 0) / 150)))
                return ie(FL_I18N.L("MUSICIAN_MY_CONTRACT_WITH_EXPIRED_AND", { LABEL: t.label }), () =>
                  le(n),
                );
              const e = localPrice(S(Math.round(1e3 * rint(5, 30) * (1 + (t.pop || 0) / 25))));
              jCard({
                tag: FL_I18N.L("KID_EVENTS_MUSIC"),
                iconSrc: b().icon,
                title: FL_I18N.L("MUSICIAN_CONTRACT_RENEWAL"),
                surprise: !0,
                lead: `${FL_I18N.L("MUSICIAN_YOUR_CONTRACT_WITH_HAS_EXPIRED", { LABEL: t.label })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                rows: [
                  [FL_I18N.L("MUSICIAN_ADVANCE"), usd(e)],
                  [FL_I18N.L("MUSICIAN_ROYALTY_RATE"), `${t.royalty}%`],
                  [FL_I18N.L("BANKING_AND_TERM"), FL_I18N.L("MUSICIAN_YEARS_2", { TERM: t.term })],
                ],
                choices: [
                  [
                    "Re-sign",
                    () => {
                      (t.start = state.age),
                        (state.money += e),
                        renderStats(),
                        g("SFX_MusicProducer_LabelSign"),
                        say(FL_I18N.L("MUSICIAN_I_RE_SIGNED_WITH_FOR", { LABEL: t.label, TERM: t.term })),
                        notice(
                          "Re-signed",
                          FL_I18N.L("MUSICIAN_YOU_RE_SIGNED_WITH_AND", { LABEL: t.label, USD: usd(e) }),
                          null,
                          !0,
                        );
                    },
                  ],
                  [FL_I18N.L("MUSICIAN_LEAVE_THE_LABEL"), () => ie(FL_I18N.L("MUSICIAN_I_LEFT_WHEN_MY_CONTRACT", { LABEL: t.label }), () => le(n))],
                ],
              });
            }),
          renderStats());
    }),
    document.head.insertAdjacentHTML(
      "beforeend",
      "<style>\n  .phone.musician .profile,.phone.musician .stats,.phone.musician .home{background:#fff8ee url(musician/bar.png) 0 0/120px 120px repeat}\n  .phone.musician.dark .profile,.phone.musician.dark .stats,.phone.musician.dark .home{background:#1d1a17 url(musician/bar-dm.png) 0 0/120px 120px repeat}\n  </style>",
    ),
    (window.MUSICIAN = { openMusician: C, openMusicJob: D, state: p });
})();
