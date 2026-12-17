/* [mod] Femboy Journey para NaBlooLife / NaBlooLife.
 *
 * Un amigo hombre adulto puede explorar su lado femenino contigo: ropa, nombre,
 * salir del armario, transición, citas y un par de intentos de seducción.
 * Son 12 eventos secuenciales y 4 finales según lo que elijas.
 *
 * Es consensuado: él propone, duda y puede decir que no. No hay contenido explícito.
 * Solo aparece en amigos hombres mayores de 18 años (y si tú también lo eres).
 *
 * Se engancha desde openFriend (game.html) con window.FL_FEMBOY.decorate().
 */
(() => {
  "use strict";

  if (window.FL_FEMBOY || window.__FL_FEMBOY_LOADING) return;
  window.__FL_FEMBOY_LOADING = true;

  const ICON = "emoji/1f485.png";
  const NAME_ICON = "emoji/1f4dd.png";
  const TOTAL = 12;
  const FEM_NAMES = [FL_I18N.L("DIRECTOR_DATA_MIA"), FL_I18N.L("22B_NIGHTLIFE_LUNA"), FL_I18N.L("FEMBOY_ELLA"), FL_I18N.L("FEMBOY_SOPHIE"), FL_I18N.L("FEMBOY_NINA"), FL_I18N.L("LANDLORD_CHLOE"), FL_I18N.L("FEMBOY_IRIS"), FL_I18N.L("AVATAR_AND_ROSE"), FL_I18N.L("FEMBOY_VERA"), FL_I18N.L("HAIR_AND_JADE")];
  const UNI_NAMES = [FL_I18N.L("FIGHTER_ALEX"), FL_I18N.L("ADOPTION_SAM"), FL_I18N.L("FEMBOY_ROWAN"), FL_I18N.L("FEMBOY_NOA"), FL_I18N.L("MAFIA_KAI"), FL_I18N.L("SIM_SWAPPING_RILEY"), FL_I18N.L("MAFIA_QUINN"), FL_I18N.L("FEMBOY_ARI")];

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ageOf = (f) => Math.max(0, state.age + (Number(f.ageOffset) || 0));
  const adult = (f) => state.age >= 18 && ageOf(f) >= 18;
  const nameOf = (f) => `${f.first || ""} ${f.last || ""}`.trim();
  const pronoun = (s) => (s && s.trans ? "she" : "he");
  const possessive = (s) => (s && s.trans ? "her" : "his");

  function story(f) {
    if (!f.femboy || typeof f.femboy !== "object") {
      f.femboy = {
        started: false,
        introSeen: false,
        stage: 0,
        affection: 0,
        trans: false,
        hrt: false,
        legal: false,
        romance: false,
        kissed: false,
        public: false,
        support: false,
        doubt: false,
        feminine: false,
        name: "",
        originalFirst: f.first,
        ending: null,
        history: [],
      };
    }
    return f.femboy;
  }

  function start(f) {
    const s = story(f);
    if (!s.started) {
      s.started = true;
      s.originalFirst = s.originalFirst || f.first;
    }
    return s;
  }

  function rename(f, raw) {
    const next = String(raw || "").trim().slice(0, 24);
    if (!next) return false;
    const s = story(f);
    s.originalFirst = s.originalFirst || f.first;
    s.name = next;
    f.first = next;
    return true;
  }

  function spend(n) {
    const cash = Number(state.cash) || 0;
    const bank = Number(state.money) || 0;
    if (cash + bank < n) return false;
    const fromCash = Math.min(cash, n);
    state.cash = cash - fromCash;
    state.money = bank - (n - fromCash);
    if (typeof renderStats === "function") renderStats();
    return true;
  }

  function apply(f, e = {}) {
    const s = story(f);
    if (e.affection) s.affection = clamp(s.affection + e.affection, -10, 20);
    if (e.rel) f.rel = clamp((Number(f.rel) || 0) + e.rel, 0, 100);
    if (e.trans !== undefined) s.trans = !!e.trans;
    if (e.hrt !== undefined) s.hrt = !!e.hrt;
    if (e.legal !== undefined) s.legal = !!e.legal;
    if (e.romance !== undefined) s.romance = !!e.romance;
    if (e.kissed) s.kissed = true;
    if (e.public) s.public = true;
    if (e.support) s.support = true;
    if (e.doubt) s.doubt = true;
    if (e.feminine) s.feminine = true;
    if (e.name) rename(f, e.name);
    if (e.g && f.g !== e.g) f.g = e.g;
    if (e.happiness) {
      state.stats.Happiness = clamp((Number(state.stats.Happiness) || 50) + e.happiness, 0, 100);
      if (typeof renderStats === "function") renderStats();
    }
    return s;
  }

  function personFor(f) {
    if (!f.look) return undefined;
    return { name: nameOf(f), look: f.look, g: f.g, age: ageOf(f), mood: "happy" };
  }

  function status(f) {
    const s = f.femboy;
    if (!s || !s.started) return L("FEMBOY_HELP_HIM_EXPLORE_A_SOFTER");
    if (s.ending) return FL_I18N.L("FEMBOY_COMPLETE", { ENDING_TITLE: ENDING_TITLE[s.ending] || s.ending });
    const ev = EVENTS[Math.min(s.stage, TOTAL - 1)];
    return ev ? ev.title : FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE");
  }

  function trust(f) {
    const s = story(f);
    return Math.max(3, Math.min(100, 55 + s.affection * 4));
  }

  function rowsFor(f) {
    const s = story(f);
    return [
      [L("FEMBOY_HIS_NAME"), `${f.first} ${f.last}`.trim()],
      ...(s.trans ? [[FL_I18N.L("TIMBER_METALS_IDENTITY"), s.hrt ? FL_I18N.L("FEMBOY_TRANSITIONING") : FL_I18N.L("FEMBOY_EXPLORING")]] : []),
    ];
  }

  function barsFor(f) {
    return [[FL_I18N.L("FIRST_DATE_TRUST"), trust(f), "#d96a9a"]];
  }

  function cardClose(reopen) {
    return typeof reopen === "function" ? () => reopen() : undefined;
  }

  function resultCard(f, index, reopen, text) {
    const s = story(f);
    if (typeof say === "function") say(text);
    jCard({
      tag: L("MODS_FEMBOY_JOURNEY"),
      iconSrc: ICON,
      title: FL_I18N.L("FEMBOY_AFTERWARD"),
      lead: text,
      rows: rowsFor(f),
      bars: barsFor(f),
      close: cardClose(reopen),
      choices: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => open(f, index, reopen)]],
    });
  }

  function endingFor(s) {
    if (s.affection >= 8 && s.romance) return "partner";
    if (s.affection >= 3) return "bestfriends";
    return "drift";
  }

  const ENDING_TITLE = {
    partner: L("LIFE_STAGES_MOVING_IN"),
    bestfriends: L("FEMBOY_THE_PERSON_WHO_KNOWS"),
    almost: L("CHURCH_NOT_YET"),
    slow: L("FEMBOY_NO_LABEL"),
    drift: L("FEMBOY_ANOTHER_CITY"),
  };

  function endingText(f, s, ending) {
    const n = f.first;
    if (ending === "partner")
      return L("FEMBOY_MOVES_IN_THE_SPARE_ROOM", { N: n, N_2: n, VALUE: pronoun(s) === "she" ? "her" : "him", VALUE_2: pronoun(s) === "she" ? "she" : "he" });
    if (ending === "bestfriends")
      return L("FEMBOY_KEEPS_A_KEY_TO_YOUR", { N: n, VALUE: pronoun(s) === "she" ? "she" : "he" });
    if (ending === "almost")
      return L("FEMBOY_SAYS_ISN_T_READY_TO", { N: n, VALUE: pronoun(s) === "she" ? "she" : "he", N_2: n });
    if (ending === "slow")
      return L("FEMBOY_YOU_DON_T_PUT_A", { N: n });
    return L("FEMBOY_MOVES_TO_ANOTHER_CITY_A", { N: n, VALUE: pronoun(s) === "she" ? "her" : "him" });
  }

  function finalCard(f, index, reopen, lead) {
    const s = story(f);
    const ending = s.ending || endingFor(s);
    s.ending = ending;
    const text = `${lead ? `${lead}<br><br>` : ""}${endingText(f, s, ending)}`;
    if (typeof say === "function" && !lead) say(endingText(f, s, ending));
    jCard({
      tag: L("MODS_FEMBOY_JOURNEY"),
      iconSrc: ICON,
      title: ENDING_TITLE[ending] || L("FEMBOY_WHERE_THIS_GOES"),
      lead: text,
      rows: [
        [FL_I18N.L("WAR_AND_NAME"), `${f.first} ${f.last}`.trim()],
        [FL_I18N.L("FIRST_DATE_TRUST"), String(s.affection)],
        [FL_I18N.L("TIMBER_METALS_IDENTITY"), s.trans ? (s.hrt ? FL_I18N.L("FEMBOY_TRANSITIONING") : FL_I18N.L("FEMBOY_EXPLORING")) : L("FEMBOY_STILL_FIGURING_IT_OUT")],
      ],
      bars: barsFor(f),
      close: cardClose(reopen),
      choices: [[FL_I18N.L("FEMBOY_BACK_TO") + f.first, () => reopen()]],
    });
  }

  function finish(f, index, reopen, text, effects, ending) {
    const s = story(f);
    apply(f, effects);
    if (ending) s.ending = ending;
    s.stage = Math.min(TOTAL, s.stage + 1);
    s.history.push(EVENTS[Math.min(s.stage - 1, TOTAL - 1)]?.id || "event");
    if (s.stage >= TOTAL || s.ending) return finalCard(f, index, reopen, text);
    resultCard(f, index, reopen, text);
  }

  function nameCard(f, index, reopen, poolKind, after) {
    const s = story(f);
    const pool = poolKind === "unisex" ? UNI_NAMES : FEM_NAMES;
    const current = s.name || f.first;
    const chips = pool
      .map(
        (n) =>
          `<button class="jm-apply ev-btn gy" data-n="${esc(n)}" style="width:auto;margin:4px 4px 0 0;padding:6px 10px;font-size:14px">${esc(n)}</button>`,
      )
      .join("");
    ev.innerHTML =
      `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MODS_FEMBOY_JOURNEY")}</div>` +
      `<h4><img src="${NAME_ICON}" alt=""><span>${FL_I18N.L("FEMBOY_A_NAME_OF_HIS_OWN")}</span></h4>` +
      `<div class="lead">${FL_I18N.L("FEMBOY_HE_WANTS_TO_TRY_A")}</div>` +
      `<label class="hr-lab">${FL_I18N.L("RELATIONSHIPS_AND_NAME")}</label>` +
      `<div class="hr-sel"><input id="flFemName" maxlength="24" autocomplete="off" spellcheck="false" value="${esc(current)}" style="width:100%;padding:9px 11px;border-radius:10px;border:1px solid #c8d1dc;font:inherit;color:#24313f"></div>` +
      `<div style="margin:6px 0 10px">${chips}</div>` +
      `<button class="jm-apply ev-btn" id="flFemNameGo">${FL_I18N.L("POLITICIAN_USE_THIS_NAME")}</button>` +
      `<button class="jm-apply ev-btn gy" id="flFemNameKeep">${FL_I18N.L("FEMBOY_KEEP", { ESC: esc(current) })}</button></div>`;
    ev.classList.remove("death18");
    ev.style.overflow = "visible";
    evWrap.classList.add("open");
    const input = document.getElementById("flFemName");
    const close = () => {
      evWrap.classList.remove("open");
      ev.style.overflow = "";
      if (typeof play === "function") play("choice");
    };
    const submit = () => {
      const value = String(input.value || "").trim().slice(0, 24);
      if (!value) return input.focus();
      rename(f, value);
      close();
      after(value, false);
    };
    document.getElementById("flFemNameGo").onclick = submit;
    document.getElementById("flFemNameKeep").onclick = () => {
      close();
      after(current, true);
    };
    ev.querySelectorAll("[data-n]").forEach((b) => {
      b.onclick = () => {
        input.value = b.dataset.n;
        input.focus();
      };
    });
    input.onkeydown = (e) => {
      if (e.key === "Enter") submit();
    };
    setTimeout(() => input.focus(), 100);
  }

  function introCard(f, index, reopen) {
    const s = story(f);
    s.introSeen = true;
    const n = f.first;
    jCard({
      tag: L("MODS_FEMBOY_JOURNEY"),
      iconSrc: ICON,
      title: L("FEMBOY_A_SOFTER_SIDE"),
      lead: L("FEMBOY_HAS_BEEN_YOUR_FRIEND_FOR", { N: n, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s), N_2: n }),
      person: personFor(f),
      close: cardClose(reopen),
      choices: [
        [
          L("FEMBOY_TELL_HIM_YOU_RE_IN"),
          () => {
            apply(f, { affection: 1 });
            if (typeof say === "function") say(L("FEMBOY_I_TOLD_I_WAS_IN", { N: n }));
            open(f, index, reopen);
          },
        ],
        [
          L("FEMBOY_ASK_WHAT_HE_HAS_IN"),
          () => {
            apply(f, { affection: 1, support: true });
            if (typeof say === "function") say(L("FEMBOY_I_ASKED_WHAT_HE_HAD", { N: n }));
            open(f, index, reopen);
          },
        ],
        [
          L("FEMBOY_TELL_HIM_YOU_NEED_TO"),
          () => {
            apply(f, { affection: -1 });
            if (typeof say === "function") say(L("FEMBOY_I_TOLD_I_NEEDED_TO", { N: n }));
            open(f, index, reopen);
          },
        ],
      ],
    });
  }

  function open(f, index, reopen) {
    if (!f || f.dead) return;
    const s = start(f);
    if (s.ending || s.stage >= TOTAL) return finalCard(f, index, reopen);
    if (!s.introSeen) return introCard(f, index, reopen);
    const ev = EVENTS[s.stage];
    if (!ev) return finalCard(f, index, reopen);
    const choices = ev
      .choices(f, s, index, reopen)
      .filter(Boolean)
      .map(([label, fn]) => [
        label,
        () => {
          if (typeof play === "function") play("choice");
          fn();
        },
      ]);
    jCard({
      tag: L("MODS_FEMBOY_JOURNEY"),
      iconSrc: ICON,
      title: ev.title,
      lead: ev.lead(f, s),
      rows: rowsFor(f),
      bars: barsFor(f),
      person: personFor(f),
      close: cardClose(reopen),
      choices,
    });
  }

  const EVENTS = [
    {
      id: "skirt",
      title: L("FEMBOY_THE_THRIFT_STORE_SKIRT"),
      lead: (f) =>
        L("FEMBOY_SENDS_YOU_A_PHOTO_OF", { FIRST: f.first, PRONOUN: pronoun(story(f)), PRONOUN_2: pronoun(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_TELL_HIM_TO_TRY_IT"),
          () =>
            finish(f, index, reopen, L("FEMBOY_TRIES_IT_ON_AND_SENDS", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: 2,
              happiness: 2,
              feminine: true,
              rel: 3,
            }),
        ],
        [
          L("FEMBOY_OFFER_TO_GO_SHOPPING_WITH"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_GO_WITH_SPENDS_TWENTY", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: 3,
              happiness: 3,
              feminine: true,
              rel: 5,
            }),
        ],
        [
          L("FEMBOY_ASK_IF_HE_S_OKAY"),
          () =>
            finish(f, index, reopen, L("FEMBOY_ADMITS_HAS_BEEN_THINKING_ABOUT", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: 2,
              support: true,
              rel: 3,
            }),
        ],
        [
          L("FEMBOY_TELL_HIM_IT_S_JUST"),
          () =>
            finish(f, index, reopen, L("FEMBOY_LAUGHS_AND_SAYS_YOU_RE", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: -1,
              doubt: true,
            }),
        ],
      ],
    },
    {
      id: "name",
      title: L("FEMBOY_A_NAME_OF_HIS_OWN"),
      lead: (f) =>
        L("FEMBOY_HAS_BEEN_SIGNING_MESSAGES_WITH", { FIRST: f.first, PRONOUN: pronoun(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_HELP_HIM_PICK_A_FEMININE"),
          () =>
            nameCard(f, index, reopen, "feminine", (name, kept) =>
              finish(
                f,
                index,
                reopen,
                kept
                  ? L("FEMBOY_DECIDES_TO_KEEP_NAME_FOR", { FIRST: f.first, POSSESSIVE: possessive(s), PRONOUN: pronoun(s) })
                  : L("FEMBOY_TRIES_THE_NAME_ON_LIKE", { NAME: name, PRONOUN: pronoun(s) }),
                { affection: kept ? 1 : 2, happiness: kept ? 0 : 2, rel: 2 },
              ),
            ),
        ],
        [
          L("FEMBOY_TRY_A_UNISEX_NAME"),
          () =>
            nameCard(f, index, reopen, "unisex", (name, kept) =>
              finish(
                f,
                index,
                reopen,
                kept
                  ? L("FEMBOY_KEEPS_NAME_FOR_NOW_NOTHING", { FIRST: f.first, POSSESSIVE: possessive(s) })
                  : L("FEMBOY_LIKES_THAT_IT_COULD_BELONG", { NAME: name, PRONOUN: pronoun(s) }),
                { affection: kept ? 1 : 2, support: true, rel: 2 },
              ),
            ),
        ],
        [
          L("FEMBOY_TELL_HIM_TO_KEEP_HIS"),
          () =>
            finish(f, index, reopen, L("FEMBOY_DECIDES_ISN_T_READY_TO", { FIRST: f.first, PRONOUN: pronoun(s), POSSESSIVE: possessive(s), PRONOUN_2: pronoun(s) }), {
              affection: 1,
              support: true,
            }),
        ],
        [
          L("FEMBOY_ASK_WHY_HE_WANTS_A"),
          () =>
            finish(f, index, reopen, L("FEMBOY_TALKS_FOR_AN_HOUR_ABOUT", { FIRST: f.first }), {
              affection: 3,
              support: true,
              rel: 4,
            }),
        ],
      ],
    },
    {
      id: "mirror",
      title: L("FEMBOY_THE_MIRROR"),
      lead: (f) =>
        L("FEMBOY_YOU_CATCH_PRACTICING_IN_THE", { FIRST: f.first, PRONOUN: pronoun(story(f)), PRONOUN_2: pronoun(story(f)), PRONOUN_3: pronoun(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_TELL_HIM_HE_LOOKS_GOOD"),
          () =>
            finish(f, index, reopen, L("FEMBOY_CHECKS_THE_MIRROR_AGAIN_LIKE", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: 3,
              happiness: 3,
              rel: 4,
            }),
        ],
        [
          L("FEMBOY_FIX_HIS_EYELINER"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_STEADY_S_CHIN_WITH", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: 2,
              romance: true,
              rel: 4,
            }),
        ],
        [
          L("FEMBOY_GIVE_HIM_PRIVACY"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_STEP_OUT_AND_CLOSE", { FIRST: f.first }), {
              affection: 1,
              support: true,
            }),
        ],
        [
          L("SCHOOL_EVENTS_MAKE_A_JOKE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_MAKE_A_JOKE_ABOUT", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: -2,
              doubt: true,
            }),
        ],
      ],
    },
    {
      id: "roommate",
      title: L("FEMBOY_THE_ROOMMATE"),
      lead: (f) =>
        L("FEMBOY_HIS_ROOMMATE_COMES_HOME_EARLY", { FIRST: f.first }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_STAND_UP_FOR_HIM"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_THE_ROOMMATE_EXACTLY", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: 3,
              public: true,
              support: true,
              rel: 5,
            }),
        ],
        [
          L("FEMBOY_LET_HIM_EXPLAIN"),
          () =>
            finish(f, index, reopen, L("FEMBOY_DOES_THE_TALKING_IT_COMES", { FIRST: f.first }), {
              affection: 1,
              support: true,
            }),
        ],
        [
          L("FEMBOY_MAKE_A_JOKE_TO_DEFUSE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_SAY_THE_CLOTHES_ARE", { FIRST: f.first }), {
              affection: 2,
              rel: 2,
            }),
        ],
        [
          FL_I18N.L("MILEV_SEALS_LEAVE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_GRAB_YOUR_JACKET_AND", { FIRST: f.first }), {
              affection: -2,
              doubt: true,
            }),
        ],
      ],
    },
    {
      id: "groupchat",
      title: L("FEMBOY_THE_GROUP_CHAT"),
      lead: (f) =>
        L("FEMBOY_A_PHOTO_OF_IN_A", { FIRST: f.first, PRONOUN: pronoun(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_DEFEND_HIM"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TYPE_ONE_MESSAGE_AND", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: 3,
              public: true,
              support: true,
              rel: 5,
            }),
        ],
        [
          L("FEMBOY_SEND_A_BETTER_PHOTO"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_POST_THE_PHOTO_WHERE", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: 2,
              public: true,
              rel: 3,
            }),
        ],
        [
          L("MILEV_GENERAL_STAY_QUIET"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_DON_T_REPLY_HANDLES", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: -1,
            }),
        ],
        [
          L("FEMBOY_TELL_HIM_TO_DELETE_IT"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_TO_TAKE_THE", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: -2,
              doubt: true,
            }),
        ],
      ],
    },
    {
      id: "close",
      title: L("FEMBOY_A_LITTLE_TOO_CLOSE"),
      lead: (f) =>
        L("FEMBOY_LEANS_IN_WHILE_SHOWING_YOU", { FIRST: f.first, POSSESSIVE: possessive(story(f)), POSSESSIVE_2: possessive(story(f)), PRONOUN: pronoun(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_KISS_HIM"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_KISS_MAKES_A_SURPRISED", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s), PRONOUN_3: pronoun(s) }), {
              affection: 3,
              romance: true,
              kissed: true,
              happiness: 3,
              rel: 6,
            }),
        ],
        [
          L("FEMBOY_TELL_HIM_TO_USE_HIS"),
          () =>
            finish(f, index, reopen, L("FEMBOY_USE_YOUR_WORDS_YOU_SAY", { FIRST: f.first, POSSESSIVE: possessive(s) }), {
              affection: 2,
              romance: true,
              rel: 4,
            }),
        ],
        [
          L("FEMBOY_LEAN_AWAY"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_LEAN_BACK_GETS_THE", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: -1,
            }),
        ],
        [
          L("FEMBOY_PRETEND_YOU_DIDN_T_NOTICE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_KEEP_TALKING_ABOUT_THE", { FIRST: f.first }), {
              affection: 0,
            }),
        ],
      ],
    },
    {
      id: "comingout",
      title: L("FEMBOY_COMING_OUT"),
      lead: (f) =>
        L("FEMBOY_IS_QUIET_FOR_A_LONG", { FIRST: f.first, PRONOUN: pronoun(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_TELL_HIM_YOU_RE_WITH"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_YOU_RE_WITH", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s), PRONOUN_3: pronoun(s), PRONOUN_4: pronoun(s) }), {
              affection: 3,
              trans: true,
              support: true,
              rel: 6,
              happiness: 4,
            }),
        ],
        [
          L("FEMBOY_ASK_WHAT_HE_WANTS_TO"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_ASK_WHAT_WANTS_NOT", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s), PRONOUN_3: pronoun(s) }), {
              affection: 3,
              trans: true,
              support: true,
              rel: 5,
            }),
        ],
        [
          L("FEMBOY_SAY_IT_DOESN_T_CHANGE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_THAT_THIS_DOESN", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s), POSSESSIVE: possessive(s) }), {
              affection: 2,
              trans: true,
              support: true,
              rel: 3,
            }),
        ],
        [
          L("FEMBOY_TELL_HIM_TO_BE_SURE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_SAYS_UNDERSTANDS_DOESN_T_BRING", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: -3,
              trans: false,
              doubt: true,
            }),
        ],
      ],
    },
    {
      id: "appointment",
      title: L("FEMBOY_THE_APPOINTMENT"),
      lead: (f) => {
        const s = story(f);
        return s.trans
          ? L("FEMBOY_HAS_A_CONSULT_BOOKED_ASKS", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) })
          : L("FEMBOY_ASKS_WHAT_YOU_D_DO", { FIRST: f.first, PRONOUN: pronoun(s) });
      },
      choices: (f, s, index, reopen) => [
        [
          L("LIFE1900_GO_WITH_HIM"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_SIT_IN_THE_WAITING", { FIRST: f.first, PRONOUN: pronoun(s), POSSESSIVE: possessive(s), PRONOUN_2: pronoun(s) }), {
              affection: 3,
              hrt: true,
              support: true,
              rel: 5,
            }),
        ],
        [
          L("FEMBOY_OFFER_TO_DRIVE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_DRIVE_TO_THE_APPOINTMENT", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: 2,
              hrt: true,
              support: true,
              rel: 4,
            }),
        ],
        [
          L("FEMBOY_TELL_HIM_TO_TAKE_HIS"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_THERE_S_NO", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: 1,
              hrt: false,
            }),
        ],
        [
          L("FEMBOY_SAY_IT_S_TOO_FAST"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_THIS_IS_MOVING", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: -3,
              hrt: false,
              doubt: true,
            }),
        ],
      ],
    },
    {
      id: "family",
      title: L("FEMBOY_FAMILY_DINNER"),
      lead: (f) =>
        L("FEMBOY_HIS_PARENTS_INVITED_YOU_BOTH", { FIRST: f.first, PRONOUN: pronoun(story(f)), POSSESSIVE: possessive(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_CORRECT_HER_GENTLY"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_CORRECT_HER_ONCE_QUIETLY", { FIRST: f.first, POSSESSIVE: possessive(s) }), {
              affection: 3,
              public: true,
              support: true,
              rel: 5,
            }),
        ],
        [
          L("FEMBOY_LET_HIM_HANDLE_IT"),
          () =>
            finish(f, index, reopen, L("FEMBOY_CORRECTS_HER_HERSELF_IT_TAKES", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: 1,
              support: true,
            }),
        ],
        [
          L("MILEV_DELTA_CHANGE_THE_SUBJECT"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_STEER_THE_CONVERSATION_TO", { FIRST: f.first }), {
              affection: 0,
            }),
        ],
        [
          L("FEMBOY_LEAVE_WITH_HIM"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_MAKE_AN_EXCUSE_AND", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: 4,
              public: true,
              support: true,
              rel: 6,
            }),
        ],
      ],
    },
    {
      id: "candles",
      title: L("FEMBOY_CANDLES_AND_A_SHORT_SKIRT"),
      lead: (f) =>
        L("FEMBOY_OPENS_THE_DOOR_IN_A", { FIRST: f.first, PRONOUN: pronoun(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_PULL_HIM_CLOSE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_PULL_CLOSE_AND_THE", { FIRST: f.first }), {
              affection: 4,
              romance: true,
              happiness: 4,
              rel: 7,
            }),
        ],
        [
          L("FEMBOY_TELL_HIM_THE_SPEECH_CAN"),
          () =>
            finish(f, index, reopen, L("FEMBOY_THE_SPEECH_CAN_WAIT_YOU", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: 3,
              romance: true,
              rel: 5,
            }),
        ],
        [
          L("FEMBOY_ASK_IF_HE_S_SURE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_ASK_IF_IS_SURE", { FIRST: f.first, PRONOUN: pronoun(s) }), {
              affection: 3,
              romance: true,
              support: true,
              rel: 5,
            }),
        ],
        [
          L("FEMBOY_TELL_HIM_THIS_IS_TOO"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_THIS_IS_TOO", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: -3,
              doubt: true,
            }),
        ],
      ],
    },
    {
      id: "namechange",
      title: L("FEMBOY_THE_NAME_CHANGE_FORM"),
      lead: (f) => {
        const s = story(f);
        return s.name
          ? L("FEMBOY_A_LEGAL_NAME_CHANGE_FORM", { FIRST: f.first, PRONOUN: pronoun(s) })
          : L("FEMBOY_A_LEGAL_NAME_CHANGE_FORM_2", { FIRST: f.first, PRONOUN: pronoun(s) });
      },
      choices: (f, s, index, reopen) => {
        const legal = (text, affection) =>
          finish(f, index, reopen, text, {
            affection,
            legal: true,
            g: s.trans ? "f" : undefined,
          });
        if (!s.name) {
          return [
            [
              L("FEMBOY_HELP_HIM_CHOOSE_A_NAME"),
              () =>
                nameCard(f, index, reopen, "feminine", (name, kept) =>
                  legal(
                    kept
                      ? L("FEMBOY_SIGNS_THE_FORM_UNDER_CURRENT", { FIRST: f.first, POSSESSIVE: possessive(s), PRONOUN: pronoun(s) })
                      : L("FEMBOY_SIGNS_THE_FORM_STARES_AT", { NAME: name, PRONOUN: pronoun(s), POSSESSIVE: possessive(s) }),
                    kept ? 2 : 3,
                  ),
                ),
            ],
            [
              L("FEMBOY_TELL_HIM_HE_CAN_WAIT"),
              () =>
                finish(f, index, reopen, L("FEMBOY_PUTS_THE_FORM_IN_A", { FIRST: f.first, PRONOUN: pronoun(s) }), {
                  affection: 1,
                  support: true,
                }),
            ],
            [
              L("FEMBOY_SAY_THE_OLD_NAME_IS"),
              () =>
                finish(f, index, reopen, L("FEMBOY_YOU_TELL_THE_OLD_NAME", { FIRST: f.first, PRONOUN: pronoun(s) }), {
                  affection: -2,
                  doubt: true,
                }),
            ],
          ];
        }
        return [
          [
            L("FEMBOY_HELP_HIM_PAY_THE_FEE"),
            () => {
              const paid = spend(150);
              legal(
                paid
                  ? L("FEMBOY_YOU_COVER_THE_FEE_SIGNS", { FIRST: f.first })
                  : L("FEMBOY_YOU_CAN_T_COVER_THE", { FIRST: f.first, PRONOUN: pronoun(s) }),
                paid ? 4 : 3,
              );
            },
          ],
          [
            L("FEMBOY_TAKE_HIM_TO_THE_COURTHOUSE"),
            () =>
              legal(L("FEMBOY_YOU_GO_WITH_TO_THE", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), 3),
          ],
          [
            L("FEMBOY_TELL_HIM_TO_WAIT"),
            () =>
              finish(f, index, reopen, L("FEMBOY_LEAVES_THE_FORM_UNSIGNED_YOU", { FIRST: f.first, PRONOUN: pronoun(s) }), {
                affection: 1,
                support: true,
              }),
          ],
          [
            L("FEMBOY_SAY_THE_OLD_NAME_WAS"),
            () =>
              finish(f, index, reopen, L("FEMBOY_PUTS_THE_PEN_DOWN_RIGHT", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s), PRONOUN_3: pronoun(s) }), {
              affection: -3,
              doubt: true,
            }),
          ],
        ];
      },
    },
    {
      id: "question",
      title: L("FEMBOY_THE_QUESTION"),
      lead: (f) =>
        L("FEMBOY_ASKS_THE_QUESTION_YOU_VE", { FIRST: f.first, PRONOUN: pronoun(story(f)) }),
      choices: (f, s, index, reopen) => [
        [
          L("FEMBOY_ASK_HIM_TO_MOVE_IN"),
          () => {
            const ending = s.affection >= 6 && s.romance ? "partner" : "almost";
            finish(
              f,
              index,
              reopen,
              ending === "partner"
                ? L("FEMBOY_YOU_ASK_TO_MOVE_IN", { FIRST: f.first, PRONOUN: pronoun(s) })
                : L("FEMBOY_YOU_ASK_TO_MOVE_IN_2", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }),
              { affection: 2, rel: 4 },
              ending,
            );
          },
        ],
        [
          L("FEMBOY_SAY_YOU_RE_BEST_FRIENDS"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_IS_YOUR_BEST", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s), PRONOUN_3: pronoun(s) }), {
              affection: 1,
            }, "bestfriends"),
        ],
        [
          L("FEMBOY_TELL_HIM_YOU_NEED_SPACE"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_YOU_NEED_SPACE", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: -2,
            }, "drift"),
        ],
        [
          L("FEMBOY_SAY_YOU_DON_T_KNOW"),
          () =>
            finish(f, index, reopen, L("FEMBOY_YOU_TELL_YOU_DON_T", { FIRST: f.first, PRONOUN: pronoun(s), PRONOUN_2: pronoun(s) }), {
              affection: 1,
              support: true,
            }, "slow"),
        ],
      ],
    },
  ];

  function decorate(f, index, reopen) {
    const old = document.getElementById("flFemboyRow");
    if (old) old.remove();
    const oldName = document.getElementById("flFemboyNameRow");
    if (oldName) oldName.remove();
    if (!f || f.dead) return;
    const s = f.femboy;
    if (!s && !(f.g === "m" && adult(f))) return;
    if (s && s.started && s.ending) {
      // sigue disponible para ver el final
    } else if (s && s.started && !adult(f)) {
      return;
    }
    const row = document.createElement("div");
    row.className = "row sm";
    row.id = "flFemboyRow";
    row.innerHTML = `<img src="${ICON}" alt=""><div class="t"><b>${FL_I18N.L("MODS_FEMBOY_JOURNEY")}</b><span>${esc(status(f))}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}`;
    row.onclick = () => {
      if (typeof play === "function") play("choice");
      open(f, index, reopen);
    };
    sList.appendChild(row);
    if (s && s.started && !s.ending) {
      const nr = document.createElement("div");
      nr.className = "row sm";
      nr.id = "flFemboyNameRow";
      nr.innerHTML = `<img src="${NAME_ICON}" alt=""><div class="t"><b>${FL_I18N.L("FEMBOY_CHANGE_NAME", { VALUE: s.trans ? "Her" : "His" })}</b><span>${FL_I18N.L("FEMBOY_CURRENTLY_GOES_BY", { ESC: esc(f.first) })}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}`;
      nr.onclick = () => {
        if (typeof play === "function") play("choice");
        nameCard(f, index, reopen, "feminine", (name, kept) => {
          if (typeof notice === "function")
            notice(kept ? L("FEMBOY_SAME_NAME") : L("FEMBOY_A_NEW_NAME"), kept ? L("FEMBOY_IS_KEEPING_NAME_FOR_NOW", { FIRST: f.first, POSSESSIVE: possessive(s) }) : L("FEMBOY_HE_LL_GO_BY_NOW", { FIRST: f.first }), null, true);
          reopen();
        });
      };
      sList.appendChild(nr);
    }
  }

  function boot() {
    if (
      typeof state === "undefined" ||
      typeof sList === "undefined" ||
      typeof ev === "undefined" ||
      typeof evWrap === "undefined" ||
      typeof jCard !== "function" ||
      typeof renderStats !== "function"
    )
      return setTimeout(boot, 80);
    window.FL_FEMBOY = {
      decorate,
      open,
      state: story,
      events: EVENTS,
      total: TOTAL,
    };
    window.__FL_FEMBOY_LOADING = false;
  }

  boot();
})();
