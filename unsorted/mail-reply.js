/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e =
      /\b(f+u+c*k+|fuk|fck|fking|fcking|motherf\w*|shit\w*|bitch\w*|b1tch|asshole|a\$\$hole|bastard|cunt|dick|dicks|dickhead|prick|whore|slut|retard\w*|idiot|stupid|dumb\w*|moron|loser|ugly|fatass|hate you|h8 u|shut up|stfu|gtfo|kys|piss off|screw you|go to hell|go die|worthless|pathetic|trash|disgusting|freak|weirdo|clown|useless|nobody likes you|i hate u)\b/i,
    t =
      "(you|u|ya|yall|y'all|him|her|them|everyone|every\\s?one|everybody|all\\s+of\\s+you|ur\\s+\\w+|your\\s+\\w+|his\\s+\\w+|her\\s+\\w+)",
    a =
      "(kill|murder|shoot|stab|strangle|choke|hurt|bomb|burn|attack|kidnap|poison|end|jump|slit|behead|torture|hunt\\s+down)",
    o =
      "(i('| a)?m\\s+(gonna|going\\s+to|about\\s+to)|i'?ll|i\\s+will|ima|imma|i'?m\\s+gna|gonna|going\\s+to|i\\s+want\\s+to|i'?m\\s+coming\\s+to)",
    n = [
      new RegExp(
        `\\b${o}\\s+(come\\s+(and|to)\\s+)?${a}\\s+${t}\\b(?!\\s+(a|an)\\s+(text|email|message|msg|dm|line|call))`,
        "i",
      ),
      new RegExp(`\\b${o}\\s+(beat|run)\\s+${t}\\s+(up|over)\\b`, "i"),
      new RegExp(`\\b${o}\\b.{0,40}\\b(and|n|&)\\s+${a}\\s+${t}\\b`, "i"),
      new RegExp(`\\bbeat\\s+the\\s+\\w+\\s+out\\s+of\\s+${t}`, "i"),
      new RegExp(
        `\\b(find|catch|get|track\\s+down|come\\s+for)\\s+${t}\\s+(and|n|&)\\s+(${a.slice(1, -1)}|beat|make\\s+${t}\\s+pay)`,
        "i",
      ),
      /\b(kill|murder|stab|strangle)\s+(you|u|ya|yall|y'all|him|her|them|everyone|every\s?one|everybody|all\s+of\s+you)\b/i,
      /\b(you('| a)?re|ur|you)\s+(so\s+)?dead\b/i,
      /\bwatch\s+your\s+back\b/i,
      /\bshoot\s+up\b/i,
      /\b(bomb|blow\s*up|burn\s+down|shoot\s+up|attack)\s+(the|your|ur|a|that|this|my)?\s*(school|church|mosque|temple|synagogue|mall|building|office|house|home|work|store|hospital|stadium|airport|place)\b/i,
    ],
    s =
      /\b(school|church|mosque|temple|synagogue|mall|building|office|hospital|stadium|airport|bomb|shoot\s+up|everyone|every\s?one|everybody|all\s+of\s+you)\b/i,
    r = new Set();
  let i = null;
  const l = (e) =>
      String(e)
        .replace(/[&<>"]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e])
        .replace(/\n/g, "<br>"),
    d = [FL_I18N.L("WEB_AND_JAN"), FL_I18N.L("WEB_AND_FEB"), FL_I18N.L("WEB_AND_MAR"), FL_I18N.L("WEB_AND_APR"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("WEB_AND_JUN"), FL_I18N.L("WEB_AND_JUL"), FL_I18N.L("WEB_AND_AUG"), FL_I18N.L("WEB_AND_SEP"), FL_I18N.L("WEB_AND_OCT"), FL_I18N.L("WEB_AND_NOV"), FL_I18N.L("WEB_AND_DEC")],
    c = (e) => {
      const t = Math.floor(e / 60);
      return `${t % 12 || 12}:${String(e % 60).padStart(2, "0")} ${t < 12 ? "AM" : "PM"}`;
    },
    u = (e) => {
      const t = ((e) => {
          const t = socYear(),
            a = [...(e.thread || [])].reverse().find((e) => e.date) || e,
            o = String(a.date || "").match(/^(\w{3}) (\d+), (\d+)$/);
          if (!o || +o[3] !== t) return `${d[rint(0, 11)]} ${rint(1, 28)}, ${t}`;
          let n = d.indexOf(o[1]),
            s = +o[2] + (chance(0.6) ? 0 : rint(1, 3));
          return s > 28 && ((s -= 28), (n = Math.min(11, n + 1))), `${d[n]} ${s}, ${t}`;
        })(e),
        a = [{ date: e.date, time: ie(e.t || 1) }, ...(e.thread || [])],
        o = a[a.length - 1],
        n =
          o && o.date === t
            ? ((e) => {
                const t = String(e || "").match(/^(\d+):(\d+) (AM|PM)$/);
                return t ? 60 * ((+t[1] % 12) + ("PM" === t[3] ? 12 : 0)) + +t[2] : null;
              })(o.time)
            : null;
      return { date: t, time: c(null == n ? rint(420, 1380) : Math.min(1439, n + rint(3, 240))) };
    },
    h = (e) => ("f" === e || "female" === e ? "f" : "m");
  function p() {
    const e = [];
    return (
      (state.parents || [])
        .filter((e) => !e.dead)
        .forEach((t) =>
          e.push({
            kind: "parent",
            p: t,
            first: t.first,
            last: SURNAME,
            g: h(t.gender),
            age: t.ageAtBirth + state.age,
            rel: t.role ? FL_I18N.L("MAIL_REPLY_THE_PLAYER_S", { TO_LOWER_CASE: t.role.toLowerCase() }) : FL_I18N.L("MAIL_REPLY_THE_PLAYER_S_PARENT"),
            label: t.role || FL_I18N.L("MAIL_REPLY_PARENT"),
          }),
        ),
      (state.family || [])
        .filter((e) => "sibling" === e.kind && !e.dead && e.first)
        .forEach((t) => {
          const a = state.age + (t.ageOffset || 0);
          e.push({
            kind: "sibling",
            p: t,
            first: t.first,
            last: t.last || SURNAME,
            g: h(t.g),
            age: a,
            rel: FL_I18N.L("MAIL_REPLY_THE_PLAYER_S_3") + ("f" === t.g ? "sister" : "brother"),
            label: "f" === t.g ? FL_I18N.L("LIFE_AND_SISTER") : FL_I18N.L("LIFE_AND_BROTHER"),
          });
        }),
      (state.lovers || [])
        .filter((e) => !e.dead && e.first)
        .forEach((t) => {
          const a = "function" == typeof loverTitle ? loverTitle(t) : FL_I18N.L("JOBS_PARTNER");
          e.push({
            kind: "partner",
            p: t,
            first: t.first,
            last: t.last || "",
            g: h(t.g),
            age: loverAge(t),
            rel: FL_I18N.L("MAIL_REPLY_THE_PLAYER_S", { TO_LOWER_CASE: a.toLowerCase() }),
            label: a,
          });
        }),
      (state.friends || [])
        .filter((e) => !e.dead && e.first)
        .forEach((t) =>
          e.push({
            kind: "friend",
            p: t,
            first: t.first,
            last: t.last || "",
            g: h(t.g),
            age: friendAge(t),
            rel: FL_I18N.L("MAIL_REPLY_THE_PLAYER_S_FRIEND"),
            label: t.best ? FL_I18N.L("RELATIONSHIPS_AND_BEST_FRIEND") : FL_I18N.L("KID_EVENTS_FRIEND"),
          }),
        ),
      e
    );
  }
  const m = (e) =>
    e && p().find((t) => t.kind === e.kind && t.first === e.first && (t.last || "") === (e.last || ""));
  window.mailCanReply = (e) => !1;
  const f = (e) =>
      e >= 80
        ? FL_I18N.L("MAIL_REPLY_VERY_CLOSE")
        : e >= 60
          ? "close"
          : e >= 40
            ? FL_I18N.L("MAIL_REPLY_OKAY_NOT_ESPECIALLY_CLOSE")
            : e >= 20
              ? "strained"
              : "terrible",
    y = (e, t) => (e >= 85 ? t[0] : e >= 60 ? t[1] : e >= 35 ? t[2] : e >= 15 ? t[3] : t[4]),
    g =
      /\b(born|died|passed away|married|divorc|engaged|broke up|dating|pregnan|gave birth|adopted|arrested|convicted|sentenced|prison|jail|released|escaped|graduat|dropped out|expelled|hired|fired|promoted|quit|retired|got a job|started working|moved|bought a|sold my|won|lottery|famous|viral|crypto|million|billion|bankrupt|hospital|diagnosed|surgery|rehab|addict|overdose|tattoo|cheated|proposed|wedding|funeral|accident|lawsuit|sued|inherited|banned|hacked)/i,
    b = /\b(e-?mail|emailed|inbox)\b/i;
  function $(e) {
    const t = "undefined" != typeof log && log ? [...log.querySelectorAll(".year")] : [],
      a = [],
      o = [],
      n = e ? new RegExp(`\\b${e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`) : null;
    t.forEach((e) => {
      const t = (((e.querySelector("h3") || {}).textContent || "").match(/Age: (\d+)/) || [])[1];
      e.querySelectorAll("p").forEach((e) => {
        const s = e.textContent.trim();
        if (s && !(s.length > 220))
          return n && n.test(s)
            ? o.push(FL_I18N.L("MAIL_REPLY_AT_AGE", { T: t, S: s }))
            : void (!b.test(s) && g.test(s) && a.push(FL_I18N.L("MAIL_REPLY_AT_AGE", { T: t, S: s })));
      });
    });
    const s = [];
    t.slice(-4).forEach((e) => {
      const t = ((e.querySelector("h3") || {}).textContent || "").match(/Age: (\d+)/);
      e.querySelectorAll("p").forEach((e) => {
        const a = e.textContent.trim();
        a &&
          !b.test(a) &&
          /\b(I inherited|I got a (part-time )?job|I was promoted|I got promoted|I started working|I was fired|I got fired|I quit my job|I retired)\b/i.test(
            a,
          ) &&
          s.push(FL_I18N.L("MAIL_REPLY_AT_AGE_2", { T: t ? t[1] : "?", A: a }));
      });
    }),
      ($.news = s);
    const r = t.length
      ? [...t[t.length - 1].querySelectorAll("p")]
          .map((e) => e.textContent.trim())
          .filter((e) => e && e.length < 220 && !b.test(e) && !(n && n.test(e)))
          .slice(-8)
          .map((e) => FL_I18N.L("MAIL_REPLY_THIS_YEAR", { E: e }))
      : [];
    return { big: a.slice(-60), recent: r, mine: o.slice(-30) };
  }
  const w = (e) =>
    String(e || "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/&[a-z#0-9]+;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  function k(e) {
    const t = e.first,
      a = `${e.first} ${e.last}`.trim(),
      o = new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`),
      n = (e) =>
        new RegExp(`^${t}'s\\b`).test(e.tag) ||
        new RegExp(
          `\\b${t}'s (family|mom|dad|mother|father|parents|grandma|grandpa|sister|brother)`,
          "i",
        ).test(e.lead),
      s = state.choiceLog || [],
      r = (e) =>
        FL_I18N.L("MAIL_REPLY_AT_AGE_THE_PLAYER_CHOSE", { AGE: e.age, TITLE: e.title, VALUE: e.tag ? ` (${e.tag}${e.who ? `, with ${e.who}` : ""})` : "", LEAD: e.lead, CHOICE: e.choice });
    return {
      about: s
        .filter(
          (e) =>
            ((e) =>
              e.who === a ||
              e.who === t ||
              (e.who && e.who.split(" ")[0] === t) ||
              o.test(e.tag) ||
              o.test(e.lead))(e) && !n(e),
        )
        .slice(-25)
        .map(r),
      family: s.filter(n).slice(-15).map(r),
    };
  }
  function v(e) {
    try {
      const t = window.INVEST;
      if (!t || !state.inv || !t.list) return "";
      const a = t.state(),
        o = (e) =>
          e >= 1 ? usd(Math.round(100 * e) / 100) : `${usd(0).replace(/0.*$/, "")}${(+e).toPrecision(3)}`,
        n = (e) => {
          const t = a.sec[e.id];
          return t && !t.dead && t.price > 0
            ? `${e.name}${e.tick ? ` (${e.tick})` : ""}: ${o(t.price)}${"number" == typeof t.last ? FL_I18N.L("MAIL_REPLY_OVER_THE_LAST_YEAR", { VALUE: t.last >= 0 ? "up" : "down", ABS: Math.abs(Math.round(100 * t.last)) }) : ""}`
            : null;
        },
        s = ["crypto", "stocks", "penny", "funds"].map((e) => {
          try {
            return t.list(e) || [];
          } catch (e) {
            return [];
          }
        }),
        r = s.flat().filter((e) => e && e.id),
        i = String(e || "").toLowerCase(),
        l = r.filter(
          (e) =>
            (e.name && i.includes(String(e.name).toLowerCase())) ||
            (e.tick && new RegExp(`\\b${String(e.tick).toLowerCase()}\\b`).test(i)),
        ),
        d = (a.hold || []).map((e) => r.find((t) => t.id === e.id)).filter(Boolean),
        c = [...new Set([...l, ...d, ...s[0].slice(0, 6), ...s[1].slice(0, 5)])]
          .slice(0, 18)
          .map(n)
          .filter(Boolean);
      return c.length ? c.join("\n") : "";
    } catch (e) {
      return "";
    }
  }
  window.noteChoice = (e) => {
    try {
      if (state.dead || /^(Email|Social|Settings)$/.test(e.tag || "")) return;
      const t = (state.choiceLog ||= []);
      t.push({
        age: state.age,
        tag: w(e.tag).slice(0, 40),
        title: w(e.title).slice(0, 60),
        who: e.person ? w(e.person.name).slice(0, 60) : "",
        lead: w(e.lead)
          .replace(/What will you do\??$/i, "")
          .trim()
          .slice(0, 260),
        choice: w(e.choice).slice(0, 80),
      }),
        t.length > 250 && t.splice(0, t.length - 250);
    } catch (e) {}
  };
  const x =
    /\b(crypto|coins?|bitcoin|btc|eth|ethereum|doge|dogecoin|stocks?|shares?|invest\w*|portfolio|trad(e|ed|ing)|profits?|made \$?\d|lost \$?\d|bank account|balance|savings|net worth|millions?|billions?)\b/i;
  function T(e, t, a) {
    if (t.buy) return null;
    try {
      const o = a.some((e) => x.test(e)),
        n = e ? e.p : t;
      o && (n.moneyTold = !0);
      const s = (function (e) {
          return e && state.bankOpen
            ? "partner" === e.kind && state.spouse && e.p === state.spouse && !state.spouse.dead
              ? FL_I18N.L("MAIL_REPLY_YOU_ARE_MARRIED_TO_THE")
              : "parent" === e.kind && state.bankLock && state.bankLock.by === e.first
                ? FL_I18N.L("MAIL_REPLY_YOU_LOCKED_THE_PLAYER_S")
                : "parent" === e.kind && state.age < 18
                  ? FL_I18N.L("MAIL_REPLY_THE_PLAYER_IS_A_MINOR")
                  : ""
            : "";
        })(e),
        r = o || n.moneyTold;
      if (!s && !r) return null;
      const i = window.INVEST,
        l = i && i.summary ? i.summary() : null,
        d = localPrice(1),
        c = (e) => `${e >= 0 ? "up" : "down"} ${usd(Math.round(Math.abs(e)))}`,
        u = (e) =>
          e >= 100
            ? Math.round(e).toLocaleString()
            : e >= 1
              ? (+e.toFixed(2)).toString()
              : (+e).toPrecision(3),
        h = [];
      if (
        (s && h.push(FL_I18N.L("MAIL_REPLY_BANK_BALANCE_RIGHT_NOW", { USD: usd(Math.round(state.money || 0)) })),
        l && (l.rows.length || Math.abs(l.total) >= d))
      ) {
        const e = l.total - l.crypto;
        h.push(
          FL_I18N.L("MAIL_REPLY_INVESTMENTS_WORTH_IN_TOTAL_OVERALL", { USD: usd(Math.round(l.worth)), C: c(l.total), C_2: c(l.crypto), C_3: c(e) }),
        ),
          l.rows
            .sort((e, t) => t.value - e.value)
            .slice(0, 12)
            .forEach((e) =>
              h.push(
                FL_I18N.L("MAIL_REPLY_WORTH_NOW_THEY_PAID", { U: u(e.units), VALUE: "crypto" === e.type ? "" : "shares of ", NAME: e.name, VALUE_2: e.tick ? ` (${e.tick})` : "", USD: usd(Math.round(e.value)), USD_2: usd(Math.round(e.cost)), C: c(e.value - e.cost), VALUE_3: e.dead ? FL_I18N.L("MAIL_REPLY_AND_IT_HAS_COLLAPSED") : "" }),
              ),
            );
      } else h.push(FL_I18N.L("MAIL_REPLY_THEY_HAVE_NO_INVESTMENTS_AT"));
      return { facts: h.join("\n"), access: s, told: !!r };
    } catch (e) {
      return null;
    }
  }
  function S() {
    const e = state.look && state.look.addict;
    if (!e) return "";
    const t = [
      e.red && FL_I18N.L("MAIL_REPLY_BLOODSHOT_RED_EYES"),
      e.bags >= 0.3 && (e.bags >= 0.7 ? FL_I18N.L("MAIL_REPLY_HEAVY_DARK") : "dark") + FL_I18N.L("MAIL_REPLY_BAGS_UNDER_THEIR_EYES"),
      e.hollow && FL_I18N.L("MAIL_REPLY_HOLLOW_SUNKEN_CHEEKS"),
      e.sores > 0 && (e.sores >= 4 ? FL_I18N.L("MAIL_REPLY_LOTS_OF") : "some") + FL_I18N.L("MAIL_REPLY_SORES_ON_THEIR_FACE"),
    ].filter(Boolean);
    return t.length
      ? FL_I18N.L("MAIL_REPLY_DRUG_USE_HAS_VISIBLY_CHANGED", { JOIN: t.join(", ") })
      : "";
  }
  const M = new Set([
    "marijuana",
    "weed",
    "mushrooms",
    "ecstasy",
    "pills",
    FL_I18N.L("22B_NIGHTLIFE_SLEEPING_PILLS_2"),
    FL_I18N.L("22B_NIGHTLIFE_XANAX"),
    "painkillers",
    "cocaine",
    "meth",
    "heroin",
    "fentanyl",
    FL_I18N.L("22B_NIGHTLIFE_COUGH_SYRUP_2"),
  ]);
  function E(e, t) {
    const a = e ? (e.p.rel ?? 50) : 0,
      o = e && "friend" !== e.kind,
      n = `${t.t}|${e ? e.first : t.from}|${state.age}`,
      s = (e, t) =>
        ((e) => {
          let t = 2166136261;
          for (const a of String(e)) t = Math.imul(t ^ a.charCodeAt(0), 16777619);
          return ((t >>> 0) % 1e4) / 1e4;
        })(n + e) < t,
      r = e ? (o ? 0.55 : 0.3) + a / 250 : 0,
      i = [],
      l = (e, t, a) => {
        a && s(e, t) && i.push(a);
      },
      d = (state.art && state.art.fameOn && state.art.fame) || 0,
      c = Object.keys(state.social || {})
        .map((e) => [e, state.social[e]])
        .filter(([e, t]) => t && !t.stranger && !t.banned && socOf(e) && (t.subs || 0) >= 1e3)
        .sort((e, t) => (t[1].subs || 0) - (e[1].subs || 0))
        .slice(0, 3)
        .map(([e, t]) => FL_I18N.L("MAIL_REPLY_ON_FOLLOWERS", { HANDLE_OF: handleOf(e), SOC_OF: socOf(e)[1], FMT_N: fmtN(t.subs) })),
      u = state.stats || {},
      h = "function" == typeof myTats ? myTats(state.look) : null,
      p = h
        ? [
            h.fh && FL_I18N.L("MAIL_REPLY_TATTOOED_ON_THEIR_FOREHEAD", { TAT_LABEL: tatLabel("fh", h.fh) }),
            h.cl && FL_I18N.L("MAIL_REPLY_A_TATTOO_ON_THEIR_LEFT", { TAT_LABEL: tatLabel("cl", h.cl) }),
            h.cr && FL_I18N.L("MAIL_REPLY_A_TATTOO_ON_THEIR_RIGHT", { TAT_LABEL: tatLabel("cr", h.cr) }),
            h.td && FL_I18N.L("MAIL_REPLY_TEARDROP_TATTOO") + (3 === h.td ? FL_I18N.L("MAIL_REPLY_S_UNDER_BOTH_EYES") : FL_I18N.L("MAIL_REPLY_UNDER_ONE_EYE")),
          ].filter(Boolean)
        : [],
      m =
        state.look && state.look.faceTat
          ? (FULL_FACE_TATS.find((e) => e[0] === state.look.faceTat) || [
              ,
              state.look.faceTat.replace(/^(ct|ft)-/, ""),
            ])[1]
          : "",
      g = [
        FL_I18N.L("MAIL_REPLY_THEIR_LOOKS", { Y: y(u.Looks, ["stunning", "good-looking", "average-looking", "plain", "unattractive"]) }),
        p.length ? FL_I18N.L("MAIL_REPLY_THEY_HAVE_FACE_TATTOOS", { JOIN: p.join(", ") }) : "",
        m ? FL_I18N.L("MAIL_REPLY_THEY_HAVE_A_BIG_FACE", { M: m }) : "",
        state.look && state.look.beard ? FL_I18N.L("MAIL_REPLY_THEY_HAVE_A_BEARD") : "",
        state.mod && state.mod.color ? FL_I18N.L("MAIL_REPLY_THEIR_HAIR_IS_DYED_AN") : "",
        S(),
      ]
        .filter(Boolean)
        .join(" "),
      w = FL_I18N.L("MAIL_REPLY_HEALTH_MOOD_LATELY_SMARTS", { Y: y(u.Health, [FL_I18N.L("MAIL_REPLY_VERY_HEALTHY"), "healthy", "so-so", "sickly", FL_I18N.L("MAIL_REPLY_VERY_SICK")]), Y_2: y(u.Happiness, [FL_I18N.L("MAIL_REPLY_VERY_HAPPY"), "happy", "okay", "unhappy", "miserable"]), Y_3: y(u.Smarts, ["brilliant", "smart", "average", FL_I18N.L("MAIL_REPLY_NOT_VERY_BRIGHT"), FL_I18N.L("MAIL_REPLY_STRUGGLES_A_LOT")]) }),
      v = "function" == typeof netWorth ? netWorth() : state.money || 0,
      x = FL_I18N.L("MAIL_REPLY_MONEY_NET_WORTH_ABOUT", { VALUE: v < localPrice(1e3) ? "broke" : v < localPrice(5e4) ? FL_I18N.L("MAIL_REPLY_GETTING_BY") : v < localPrice(1e6) ? "comfortable" : v < localPrice(5e7) ? "a millionaire" : FL_I18N.L("MAIL_REPLY_EXTREMELY_RICH"), USD: usd(Math.round(v)) }),
      T = state.prison
        ? FL_I18N.L("MAIL_REPLY_THEY_ARE_IN_RIGHT_NOW", { NAME: state.prison.name || "prison", CRIME: state.prison.crime })
        : state.job
          ? FL_I18N.L("MAIL_REPLY_THEY_WORK_AS", { VALUE: /^[aeiou]/i.test(state.job.t) ? "an" : "a", T: state.job.t, VALUE_2: state.job.emp ? ` at ${state.job.emp}` : "", VALUE_3: state.job.yrs ? ` (${state.job.yrs} year${state.job.yrs > 1 ? "s" : ""} there)` : " (they just started)" })
          : state.school
            ? FL_I18N.L("MAIL_REPLY_THEY_GO_TO", { NAME: state.school.name })
            : state.age >= 18
              ? FL_I18N.L("MAIL_REPLY_THEY_ARE_UNEMPLOYED")
              : "",
      E = state.felony
        ? FL_I18N.L("MAIL_REPLY_THEY_HAVE_A_CRIMINAL_RECORD", { CRIME: state.felony.crime, AGE: state.felony.age })
        : (state.record || 0) > 0
          ? FL_I18N.L("MAIL_REPLY_THEY_HAVE_HAD_TROUBLE_WITH")
          : "";
    if (e) {
      i.push(FL_I18N.L("MAIL_REPLY_WHERE_THEY_LIVE", { CITY: state.city || "unknown" }));
      const n = (function () {
          try {
            const e = window.INVEST;
            if (!e || !state.inv) return null;
            const t = e.state(),
              a = e.worth() || 0,
              o = (t.hold || []).reduce((e, t) => e + (t.cost || 0), 0),
              n = (t.realized || 0) + a - o,
              s = e.cryptoWorth ? e.cryptoWorth() : 0,
              r = e.cryptoCost ? e.cryptoCost() : 0,
              i = (t.cryptoReal || 0) + s - r;
            if (a < localPrice(1e3) && Math.abs(n) < localPrice(1e3)) return null;
            const l = [FL_I18N.L("MAIL_REPLY_THEY_HAVE_ABOUT_INVESTED", { USD: usd(Math.round(a)) })];
            return (
              Math.abs(n) >= localPrice(1e3) &&
                l.push(
                  FL_I18N.L("MAIL_REPLY_ABOUT_FROM_INVESTING_OVERALL", { VALUE: n >= 0 ? FL_I18N.L("MAIL_REPLY_AND_HAVE_MADE") : FL_I18N.L("MAIL_REPLY_AND_HAVE_LOST"), USD: usd(Math.round(Math.abs(n))) }),
                ),
              Math.abs(i) >= localPrice(1e3) &&
                l.push(
                  i >= 0
                    ? FL_I18N.L("MAIL_REPLY_WITH_ABOUT") + usd(Math.round(i)) + FL_I18N.L("MAIL_REPLY_OF_PROFIT_FROM_CRYPTO")
                    : FL_I18N.L("MAIL_REPLY_AND_LOST_ABOUT") + usd(Math.round(-i)) + FL_I18N.L("MAIL_REPLY_ON_CRYPTO"),
                ),
              { text: l.join(" ") + ".", big: Math.max(n, i, a) }
            );
          } catch (e) {
            return null;
          }
        })(),
        u = Math.max(v, n ? n.big : 0),
        h = localPrice(1),
        p =
          u >= 1e6 * h
            ? "partner" === e.kind
              ? 0.97
              : o
                ? 0.9
                : 0.65
            : u >= 1e5 * h
              ? "partner" === e.kind
                ? 0.85
                : o
                  ? 0.65
                  : 0.4
              : r;
      l("work", 0.95, T),
        l("look", o || a >= 40 ? 0.95 : 0.6, g),
        l("health", r + 0.1, w),
        l("money", Math.max(r, p), x),
        n &&
          l(
            "invest",
            Math.max(r - 0.1, p),
            `${n.text}${n.big >= 1e6 * h ? FL_I18N.L("MAIL_REPLY_WORD_ABOUT_THIS_HAS_SPREAD") : ""}`,
          ),
        S() &&
          i.push(
            FL_I18N.L("MAIL_REPLY_HOW_THEY_LOOK_NOW_REACT", { S: S() }),
          ),
        l(
          "drugs",
          S() ? (o || "partner" === e.kind ? 0.9 : 0.7) : (o ? 0.35 : 0.2) + a / 400,
          (function () {
            const e = (state.addictions || []).filter((e) => M.has(e));
            return e.length ? FL_I18N.L("MAIL_REPLY_THEY_ARE_ADDICTED_TO", { JOIN: e.join(", ") }) : "";
          })(),
        ),
        state.bankLock &&
          "parent" !== e.kind &&
          l(
            "banklock",
            o ? 0.9 : 0.4,
            FL_I18N.L("MAIL_REPLY_THE_PLAYER_S_LOCKED_THEM", { TO_LOWER_CASE: state.bankLock.role.toLowerCase(), VALUE: state.bankLock.taken ? " and took the money in it" : "" }),
          ),
        l("crime", o ? 0.85 : 0.5, E),
        l("fame", 0.9, d >= 10 ? FL_I18N.L("MAIL_REPLY_THEY_ARE_FAMOUS_FAME_100", { ROUND: Math.round(d) }) : ""),
        l("social", 0.5, c.length ? FL_I18N.L("MAIL_REPLY_THEIR_SOCIAL_MEDIA", { JOIN: c.join(", ") }) : ""),
        l("degree", r + 0.2, state.degree ? FL_I18N.L("MAIL_REPLY_THEY_HAVE_A_DEGREE_IN", { DEGREE: state.degree }) : ""),
        l(
          "sex",
          o ? r : r - 0.1,
          state.sexuality && "Straight" !== state.sexuality
            ? FL_I18N.L("MAIL_REPLY_THEY_ARE", { TO_LOWER_CASE: state.sexuality.toLowerCase() })
            : "",
        );
      const m = [],
        y = (t) => t === e.p,
        I = (e) =>
          y(e)
            ? FL_I18N.L("MAIL_REPLY_THIS_IS_YOU_YOUR_RELATIONSHIP", { F: f(e.rel ?? 50) })
            : FL_I18N.L("MAIL_REPLY_THE_PLAYER_S_RELATIONSHIP_WITH", { F: f(e.rel ?? 50) });
      (state.parents || []).forEach((e) =>
        m.push(
          `${e.role || FL_I18N.L("MAIL_REPLY_PARENT")} ${e.first}${e.dead ? " (dead)" : `, age ${e.ageAtBirth + state.age}`}: ${I(e)}`,
        ),
      ),
        (state.family || [])
          .filter((e) => e.first && ["sibling", "child", "grandparent", "stepparent"].includes(e.kind))
          .slice(0, 12)
          .forEach((e) =>
            m.push(
              `${"function" == typeof relTitle ? relTitle(e) : e.kind} ${e.first}${e.dead ? " (dead)" : `, age ${relAge(e)}`}: ${I(e)}`,
            ),
          ),
        state.spouse &&
          !state.spouse.dead &&
          m.push(FL_I18N.L("MAIL_REPLY_SPOUSE", { FIRST: state.spouse.first, LAST: state.spouse.last || "", I: I(state.spouse) })),
        (state.lovers || [])
          .filter((e) => e !== state.spouse && !e.dead)
          .forEach((e) =>
            m.push(
              `${"function" == typeof loverTitle ? loverTitle(e) : FL_I18N.L("JOBS_PARTNER")}: ${e.first} ${e.last || ""}: ${I(e)}`,
            ),
          ),
        (state.exes || [])
          .slice(-3)
          .forEach((e) => m.push(FL_I18N.L("MAIL_REPLY_EX_BROKE_UP_AT_AGE", { FIRST: e.first, LAST: e.last || "", EX_AT: e.exAt ?? "?" })));
      const A = (state.friends || [])
        .filter((e) => !e.dead && e.first)
        .sort((e, t) => (t.rel || 0) - (e.rel || 0))
        .slice(0, 4);
      A.length &&
        m.push(
          FL_I18N.L("MAIL_REPLY_CLOSEST_FRIENDS", { JOIN: A.map((e) => (y(e) ? FL_I18N.L("MAIL_REPLY_THIS_IS_YOU", { FIRST: e.first }) : `${e.first} (${f(e.rel ?? 50)})`)).join(", ") }),
        );
      const j = m.filter(
        (t, n) => /THIS IS YOU/.test(t) || !(!o && "partner" !== e.kind) || s("f" + n, 0.35 + a / 200),
      );
      j.length && i.push(FL_I18N.L("MAIL_REPLY_THE_PLAYER_S_FAMILY_AND", { JOIN: j.join("\n") }));
      const Y = $(e.first),
        L = Y.big.filter((e, t) => s("e" + t, r)),
        P = Y.recent.filter((e, t) => s("r" + t, r));
      Y.mine.length &&
        i.push(
          `YOUR OWN HISTORY WITH THE PLAYER (from the player's life story, written by the player as "I"; "${e.first}" is you):\n${Y.mine.join("\n")}`,
        );
      const R = (function (e, t) {
        const a = (a) =>
          a !== t && a.ai && a.ai.ref && a.ai.ref.kind === e.kind && a.ai.ref.first === e.first;
        return (state.emails || [])
          .flatMap((e) => (e.inbox || []).filter(a))
          .sort((e, t) => (e.t || 0) - (t.t || 0))
          .flatMap((e) =>
            (e.thread || []).map(
              (t) =>
                `${t.date || e.date}${t.me ? FL_I18N.L("MAIL_REPLY_THE_PLAYER_WROTE") : FL_I18N.L("MAIL_REPLY_YOU_WROTE")}: ${t.text.replace(/\s+/g, " ").slice(0, 240)}`,
            ),
          )
          .slice(-10);
      })(e, t);
      R.length &&
        i.push(
          FL_I18N.L("MAIL_REPLY_EARLIER_EMAILS_BETWEEN_YOU_AND", { JOIN: R.join("\n") }),
        ),
        i.push(
          FL_I18N.L("MAIL_REPLY_YOU_HAVE_NOT_SEEN_ANY"),
        );
      const N = (state.mailGossip || [])
          .filter((t) => state.age - t.age <= 3 && !(t.src.kind === e.kind && t.src.first === e.first))
          .filter(
            (a) =>
              a.id === t.forceGossip ||
              s("g" + a.id, (o ? 0.4 : 0.15) + (a.hot ? 0.3 : 0) + ("partner" === e.kind ? 0.1 : 0)),
          ),
        O = e.p.gossipSeen || [];
      e.p.newsSeen;
      (t.pendingSeen = { g: N.map((e) => e.id), n: ($.news || []).slice() }),
        N.length &&
          i.push(
            FL_I18N.L("MAIL_REPLY_THINGS_YOU_HEARD_SECONDHAND_OTHER") +
              N.slice(-5)
                .map(
                  (e) =>
                    FL_I18N.L("MAIL_REPLY_TOLD_YOU_THAT_THE_PLAYER", { LABEL: e.label, VALUE: e.age === state.age ? "recently" : FL_I18N.L("MAIL_REPLY_WHEN_THE_PLAYER_WAS", { AGE: e.age }), FIRST: e.src.first, TEXT: e.text, VALUE_2: e.note ? ` (${e.note})` : "" }) +
                    (O.includes(e.id)
                      ? FL_I18N.L("MAIL_REPLY_YOU_ALREADY_BROUGHT_THIS_UP")
                      : FL_I18N.L("MAIL_REPLY_NEW_YOU_HAVEN_T_SAID")),
                )
                .join("\n"),
          );
      const C = ($.news || []).filter((t, a) =>
        s("n" + a + t.length, o || "partner" === e.kind ? 0.95 : 0.6),
      );
      t.pendingSeen && (t.pendingSeen.n = C.slice()),
        C.length &&
          i.push(
            FL_I18N.L("MAIL_REPLY_BIG_NEWS_THAT_GOT_AROUND", { JOIN: C.map((t) => t + ((e.p.newsSeen || []).includes(t) ? " [already talked about]" : " [NEW: you haven't mentioned this to the player yet. React to it in this email.]")).join("\n") }),
          ),
        l(
          "pets",
          o || "partner" === e.kind ? 1 : 0.8,
          (function () {
            const e = (state.pets || []).filter((e) => e && e.name),
              t = (state.petsGone || []).filter((e) => e && e.name).slice(-6);
            return [
              e.length
                ? FL_I18N.L("MAIL_REPLY_PETS_THEY_HAVE_NOW", { JOIN: e.map((e) => `${e.name} (${"f" === e.g ? "female" : "male"} ${e.breed && e.breed !== e.species ? `${e.breed} ` : ""}${String(e.species || "pet").toLowerCase()}, age ${e.age ?? "?"})`).join(", ") })
                : FL_I18N.L("MAIL_REPLY_THEY_HAVE_NO_PETS_RIGHT"),
              t.length
                ? FL_I18N.L("MAIL_REPLY_PETS_THEY_USED_TO_HAVE", { JOIN: t.map((e) => `${e.name} the ${String(e.species || "pet").toLowerCase()} (${e.status || "gone"}${null != e.goneAt ? ` at age ${e.goneAt}` : ""})`).join(", ") })
                : "",
              FL_I18N.L("MAIL_REPLY_ANY_PETS_THAT_DIED_ARE"),
            ]
              .filter(Boolean)
              .join(" ");
          })(),
        );
      const H = k(e);
      H.about.length &&
        i.push(
          FL_I18N.L("MAIL_REPLY_THINGS_THAT_HAPPENED_BETWEEN_YOU", { FIRST: e.first, JOIN: H.about.join("\n") }),
        ),
        ("partner" !== e.kind && "friend" !== e.kind) ||
          i.push(
            H.family.length
              ? FL_I18N.L("MAIL_REPLY_TIMES_THE_PLAYER_MET_OR", { FIRST: e.first, JOIN: H.family.join("\n") })
              : FL_I18N.L("MAIL_REPLY_THE_PLAYER_HAS_NEVER_MET"),
          );
      const B = (function (e) {
        const t = "undefined" != typeof log && log ? [...log.querySelectorAll(".year")] : [],
          a = [];
        t.forEach((e) => {
          const t = ((e.querySelector("h3") || {}).textContent || "").match(/Age: (\d+) years?\s*\((\d+)\)/),
            o = [...e.querySelectorAll("p")]
              .filter((e) => !e.classList.contains("news"))
              .map((e) => e.textContent.replace(/\s+/g, " ").trim())
              .filter((e) => e && !b.test(e));
          o.length && a.push(FL_I18N.L("MAIL_REPLY_AGE", { T: t ? t[1] : "?", VALUE: t ? ` (${t[2]})` : "", JOIN: o.join(" ") }));
        });
        const o = [];
        let n = 0;
        for (let t = a.length - 1; t >= 0; t--) {
          let s = a[t];
          if (n + s.length > e)
            if (o.length && a.length - t > 5) {
              if (((s = s.slice(0, 300) + "..."), n + s.length > e)) break;
            } else s = s.slice(0, Math.max(0, e - n));
          if ((o.unshift(s), (n += s.length + 1), n >= e)) break;
        }
        return o.join("\n");
      })(o || "partner" === e.kind ? 26e3 : 14e3);
      B
        ? i.push(
            FL_I18N.L("MAIL_REPLY_THE_PLAYER_S_WHOLE_LIFE", { VALUE: o || "partner" === e.kind ? FL_I18N.L("MAIL_REPLY_AS_FAMILY_YOU_KNOW_ALL") : FL_I18N.L("MAIL_REPLY_AS_A_FRIEND_YOU_KNOW"), B: B }),
          )
        : (L.length &&
            i.push(
              FL_I18N.L("MAIL_REPLY_THINGS_THAT_HAPPENED_IN_THE", { JOIN: L.slice(-25).join("\n") }),
            ),
          P.length && i.push(FL_I18N.L("MAIL_REPLY_RECENT_NEWS_YOU_HEARD_ABOUT", { JOIN: P.join("\n") })));
    } else
      l(
        "fame",
        1,
        d >= 10 ? FL_I18N.L("MAIL_REPLY_THE_PLAYER_IS_FAMOUS_FAME", { ROUND: Math.round(d) }) : "",
      ),
        l("look", d >= 30 ? 0.7 : 0, g),
        l("money", d >= 30 ? 0.5 : 0, x),
        l("social", t.buy ? 0.8 : 0.3, c.length ? FL_I18N.L("MAIL_REPLY_THEIR_PUBLIC_SOCIAL_MEDIA", { JOIN: c.join(", ") }) : ""),
        i.push(FL_I18N.L("MAIL_REPLY_YOU_ARE_A_STRANGER_YOU"));
    return i.join("\n").slice(0, 4e4);
  }
  function I() {
    const e = "function" == typeof netWorth ? netWorth() : state.money || 0,
      t = "function" == typeof localPrice ? localPrice(1) : 1;
    return e < 1e3 * t
      ? FL_I18N.L("MAIL_REPLY_THEY_ARE_BROKE")
      : e < 1e5 * t
        ? FL_I18N.L("MAIL_REPLY_THEY_GET_BY")
        : e < 2e6 * t
          ? FL_I18N.L("MAIL_REPLY_THEY_ARE_WELL_OFF")
          : FL_I18N.L("MAIL_REPLY_THEY_ARE_RICH");
  }
  const A =
    /\b(money|cash|loan|borrow|lend|spare|help me (out|pay)|pay (my|for|the)|rent|bills?|\$\s?\d|\d+\s?(bucks|dollars|euros|pounds)|venmo|paypal|wire|send me)\b/i;
  function j(e) {
    const t = (function (e) {
        const t = e.p;
        if ("parent" === e.kind || "sibling" === e.kind)
          try {
            return profileOf(t, e.age);
          } catch (e) {}
        return t.prof || ("number" == typeof t.money ? t : { money: 0 });
      })(e),
      a = Math.max(0, +(t.money ?? e.p.money ?? 0) || 0),
      o = t.gen ?? 50,
      n = e.p.moneyAsks && e.p.moneyAsks.age === state.age ? e.p.moneyAsks : { age: state.age, n: 0 },
      s = "function" == typeof moneyPct ? moneyPct(a) : 50,
      r = [
        [10, 20],
        [25, 60],
        [40, 150],
        [60, 500],
        [75, 1e3],
        [90, 4e3],
        [99, 1e4],
        [100, 2e4],
      ],
      i = (r.find((e) => s <= e[0]) || r[r.length - 1])[1],
      l = "function" == typeof netWorth ? netWorth() : state.money || 0,
      d = [
        state.homeless && FL_I18N.L("MAIL_REPLY_THEY_ARE_HOMELESS"),
        l < localPrice(500) && FL_I18N.L("MAIL_REPLY_THEY_ARE_BROKE_2"),
        (state.stats || {}).Health < 25 && FL_I18N.L("MAIL_REPLY_THEIR_HEALTH_IS_VERY_BAD"),
        (state.stats || {}).Happiness < 20 && FL_I18N.L("MAIL_REPLY_THEY_SEEM_REALLY_DOWN"),
        state.prison && FL_I18N.L("MAIL_REPLY_THEY_ARE_IN_PRISON"),
        !state.job && state.age >= 18 && !state.school && FL_I18N.L("MAIL_REPLY_THEY_HAVE_NO_JOB"),
      ].filter(Boolean),
      c = d.length
        ? FL_I18N.L("MAIL_REPLY_THE_PLAYER_SEEMS_TO_BE", { JOIN: d.join(", ") })
        : l >= localPrice(1e6)
          ? FL_I18N.L("MAIL_REPLY_THE_PLAYER_IS_RICH_AND")
          : "";
    return {
      P: t,
      have: a,
      cap: Math.max(
        0,
        Math.round(
          Math.min(a * (d.length ? 0.35 : 0.2), localPrice(i) * (d.length ? 2.5 : 1) * (0.6 + o / 100)),
        ),
      ),
      asks: n.n,
      hard: c,
      A: n,
    };
  }
  const Y = () => ("function" == typeof PG ? PG() : "f" === state.gender ? "f" : "m"),
    L = (e) => e.sexuality || (e.prof && e.prof.sexuality) || FL_I18N.L("WAR_AND_STRAIGHT");
  function P(e) {
    const t = e.age,
      a = state.age;
    if (a < 12 || t < 12 || (!(a < 18 == t < 18) && Math.abs(t - a) > 2)) return !1;
    const o = L(e.p),
      n = e.g === Y();
    return "Bisexual" === o || ("Gay" === o ? n : !n);
  }
  function R(e) {
    const t = (state.lovers || []).filter((e) => !e.dead),
      a = t.find((e) => e.main) || t[0],
      o =
        state.spouse && !state.spouse.dead
          ? FL_I18N.L("MAIL_REPLY_MARRIED_TO", { FIRST: state.spouse.first })
          : a
            ? `dating ${a.first}`
            : "single",
      n = e.p.married || (e.p.prof && /^Married/.test(e.p.prof.marital || "")) ? FL_I18N.L("MAIL_REPLY_YOU_ARE_MARRIED") : "";
    return (
      FL_I18N.L("MAIL_REPLY_YOUR_SEXUALITY_YOU_ARE_AGE", { L: L(e.p), VALUE: "f" === e.g ? "female" : "male", AGE: e.age, VALUE_2: "f" === Y() ? "female" : "male", AGE_2: state.age, O: o, N: n }) +
      (P(e)
        ? ""
        : FL_I18N.L("MAIL_REPLY_DATING_THE_PLAYER_IS_NOT"))
    );
  }
  function N(e) {
    const t = e.p,
      a = [],
      o = (e, t) => ("number" == typeof e ? y(e, t) : ""),
      n =
        "number" == typeof t.money
          ? t.money
          : "function" == typeof parentMoney && "parent" === e.kind
            ? (() => {
                try {
                  return parentMoney(t);
                } catch (e) {
                  return null;
                }
              })()
            : t.prof && "number" == typeof t.prof.money
              ? t.prof.money
              : null,
      s = o(t.looks, ["gorgeous", "good-looking", "average-looking", "plain", FL_I18N.L("MAIL_REPLY_NOT_GOOD_LOOKING")]),
      r = o(t.smarts, [
        "brilliant",
        "smart",
        FL_I18N.L("MAIL_REPLY_AVERAGE_INTELLIGENCE"),
        FL_I18N.L("MAIL_REPLY_NOT_VERY_SMART"),
        FL_I18N.L("MAIL_REPLY_STRUGGLES_TO_UNDERSTAND_THINGS"),
      ]);
    s && a.push(FL_I18N.L("MAIL_REPLY_YOU_ARE", { S: s })),
      r && a.push(FL_I18N.L("MAIL_REPLY_YOU_ARE_2", { R: r })),
      "number" == typeof t.health &&
        a.push(FL_I18N.L("MAIL_REPLY_YOUR_HEALTH", { Y: y(t.health, ["excellent", "good", "okay", "poor", FL_I18N.L("MAIL_REPLY_VERY_POOR")]) })),
      "number" == typeof t.crazy &&
        t.crazy >= 70 &&
        a.push(FL_I18N.L("MAIL_REPLY_YOU_ARE_EMOTIONALLY_UNPREDICTABLE_AND")),
      null != n &&
        a.push(
          FL_I18N.L("MAIL_REPLY_YOUR_MONEY_ABOUT", { VALUE: n < localPrice(1e3) ? "broke" : n < localPrice(5e4) ? FL_I18N.L("MAIL_REPLY_GETTING_BY") : n < localPrice(1e6) ? "comfortable" : "rich", USD: usd(Math.round(n)) }),
        );
    const i = t.job || (t.prof && t.prof.job);
    if (
      (i && a.push(FL_I18N.L("MAIL_REPLY_YOUR_JOB", { I: i })),
      t.house && a.push(FL_I18N.L("MAIL_REPLY_WHERE_YOU_LIVE", { HOUSE: t.house })),
      t.prof && t.prof.edu && a.push(FL_I18N.L("MAIL_REPLY_YOUR_EDUCATION", { EDU: t.prof.edu })),
      null != t.relig || (t.prof && null != t.prof.relig))
    ) {
      (t.relig ?? t.prof.relig) >= 75 && a.push(FL_I18N.L("MAIL_REPLY_YOU_ARE_VERY_RELIGIOUS"));
    }
    return (
      (t.married || (t.prof && t.prof.marital && "Single" !== t.prof.marital)) &&
        a.push(FL_I18N.L("MAIL_REPLY_MARITAL_STATUS", { VALUE: t.married ? "married" : t.prof.marital })),
      t.celeb && a.push(FL_I18N.L("MAIL_REPLY_YOU_ARE_A_CELEBRITY")),
      a.join(" ")
    );
  }
  function O(e, t) {
    const a = ((e) => (e.buy ? "buyer" : e.ai ? e.ai.role : "stranger"))(e),
      o = [
        ...(e.body ? [{ me: !1, text: e.body.replace(/<[^>]+>/g, " ") }] : []),
        ...(e.thread || []).map((e) => ({ me: !!e.me, text: e.text })),
      ],
      n = {
        name: `${state.first} ${SURNAME}`,
        age: state.age,
        gender: "f" === state.gender ? "female" : "male",
        notes: [
          state.prison
            ? FL_I18N.L("MAIL_REPLY_THEY_ARE_IN_PRISON_RIGHT")
            : state.job
              ? FL_I18N.L("MAIL_REPLY_THEY_WORK_AS_2", { VALUE: /^[aeiou]/i.test(state.job.t) ? "an" : "a", T: state.job.t })
              : state.school
                ? FL_I18N.L("MAIL_REPLY_THEY_GO_TO", { NAME: state.school.name })
                : "",
          I(),
        ].join(" "),
      },
      s = [...(e.thread || [])].reverse().find((e) => e.date) || e,
      r = [...o].reverse().find((e) => e.me),
      i = {
        year: socYear(),
        month: String(s.date || "").split(" ")[0],
        role: a,
        me: n,
        subject: e.subj,
        thread: o,
        context: E(t, e),
        market: v(r && r.text),
      },
      l = T(
        t,
        e,
        o.filter((e) => e.me).map((e) => e.text),
      );
    if ((l && (i.finance = l), t)) {
      const e = j(t);
      i.money = { have: usd(Math.round(e.have)), cap: usd(e.cap), asks: e.asks, hard: e.hard };
    }
    if (
      (t && "friend" === t.kind && (i.dating = { facts: R(t) }), t && "parent" === t.kind && state.bankLock)
    ) {
      const e = state.bankLock,
        a = e.by === t.first;
      i.lock = {
        facts:
          FL_I18N.L("MAIL_REPLY_LOCKED_THE_PLAYER_OUT_OF", { VALUE: a ? "You" : FL_I18N.L("MAIL_REPLY_THE_PLAYER_S_2", { TO_LOWER_CASE: e.role.toLowerCase(), BY: e.by }), AGE: e.age }) +
          (e.taken
            ? FL_I18N.L("MAIL_REPLY_TOOK_THE_THAT_WAS_IN", { VALUE: a ? "You" : e.by, USD: usd(e.held) })
            : FL_I18N.L("MAIL_REPLY_THE_IN_IT_IS_FROZEN", { USD: usd(e.held) })) +
          FL_I18N.L("MAIL_REPLY_IT_UNLOCKS_AUTOMATICALLY_WHEN_THEY", { AGE: state.age }),
        mine: a,
      };
    }
    if (t)
      i.who = {
        name: `${t.first} ${t.last}`.trim(),
        relation: t.rel,
        age: t.age,
        gender: "f" === t.g ? "female" : "male",
        closeness: Math.round(t.p.rel ?? 50),
        mood:
          (t.p.mailMad || 0) > 0 && state.age - (t.p.mailMadAt ?? -9) <= 1
            ? FL_I18N.L("MAIL_REPLY_YOU_ARE_STILL_UPSET_BECAUSE")
            : "",
        style: oe(t),
        notes: N(t),
      };
    else {
      const t = ae(e);
      i.who = {
        name: e.from,
        relation:
          "buyer" === a
            ? FL_I18N.L("MAIL_REPLY_SOMEONE_WHO_WANTS_TO_BUY")
            : FL_I18N.L("MAIL_REPLY_THE_PERSON_WHO_SENT_THE"),
        age: t.age,
        style: t.style,
      };
    }
    if ("buyer" === a) {
      const t = e.buy;
      (t.max ||= 10 * Math.round((t.amt * (1.2 + 0.7 * Math.random())) / 10)),
        (i.deal = {
          handle: t.h,
          platform: socOf(t.k)[1],
          kind: t.kind || "person",
          offer: usd(t.amt),
          max: usd(t.max),
          example: usd(1234),
          banned: !(!state.social[t.k] || !state.social[t.k].banned),
          wallet: e.wallet ? FL_I18N.L("MAIL_REPLY_WALLET_ADDRESS", { NAME: e.wallet.name, TICK: e.wallet.tick, ADDR: e.wallet.addr }) : "",
          paid:
            "banned" === e.loginResult
              ? FL_I18N.L("MAIL_REPLY_YOU_PAID_IN_CRYPTO_THE", { USD: usd(e.dealt), H: t.h })
              : "ok" === e.loginResult
                ? FL_I18N.L("MAIL_REPLY_YOU_PAID_THE_PLAYER_SENT", { H: t.h })
                : e.delivered
                  ? FL_I18N.L("MAIL_REPLY_YOU_PAID_AND_THE_PLAYER", { H: t.h })
                  : e.await
                    ? FL_I18N.L("MAIL_REPLY_YOU_ALREADY_SENT_IN_TO", { USD: usd(e.await.amt), TICK: e.await.tick, H: t.h, VALUE: "wrong" === e.login ? FL_I18N.L("MAIL_REPLY_THEY_JUST_SENT_LOGIN_DETAILS") : FL_I18N.L("MAIL_REPLY_THEY_HAVE_NOT_SENT_A") })
                    : "",
        });
    }
    return i;
  }
  async function C(e, t, a) {
    const o = t.ai && t.ai.ref ? m(t.ai.ref) : null;
    if (t.ai && t.ai.ref && !o) return;
    r.add(t), de();
    let n = null;
    try {
      const e = await fetch("/api/mail-reply", {
        method: FL_I18N.L("MAIL_REPLY_POST"),
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(O(t, o)),
      });
      e.ok && (n = await e.json());
    } catch (e) {
      n = null;
    }
    r.delete(t), "wrong" === t.login && (t.login = null);
    const s = n && "string" == typeof n.reply ? n.reply.trim() : "";
    if (s) {
      if (
        ((t.thread ||= []).push({ me: !1, text: s, ...u(t) }),
        (t.t = Math.max(t.t || 0, 400 * socYear() + 399.5)),
        (t.unread = i !== t),
        o && t.pendingSeen)
      ) {
        const e = o.p;
        (e.gossipSeen = [...new Set([...(e.gossipSeen || []), ...t.pendingSeen.g])].slice(-40)),
          (e.newsSeen = [...new Set([...(e.newsSeen || []), ...t.pendingSeen.n])].slice(-40)),
          (t.pendingSeen = null);
      }
      if (n.crime) {
        const e = [...(t.thread || [])].reverse().find((e) => e.me);
        !(function (e, t, a, o, n) {
          if (state.dead || state.prison) return;
          if (t.buy && "fraud" === o) return;
          const s = H[o] || "extortion",
            r = a ? a.first : String(t.from).replace(/\s*\(.*\)$/, "");
          a &&
            ((a.p.rel = clamp((a.p.rel ?? 50) - rint(8, 16))),
            (a.p.mailMad = (a.p.mailMad || 0) + 1),
            (a.p.mailMadAt = state.age),
            B(a, n, FL_I18N.L("MAIL_REPLY_THE_PLAYER_WAS_TALKING_ABOUT", { O: o }), !0));
          if ((say(FL_I18N.L("MAIL_REPLY_I_EMAILED_ABOUT", { R: r, VALUE: "drugs" === o ? FL_I18N.L("MAIL_REPLY_SELLING_DRUGS") : o })), chance(0.3)))
            return (
              say(FL_I18N.L("MAIL_REPLY_SENT_MY_EMAIL_TO_THE", { R: r })),
              queuePopup(() => {
                state.dead ||
                  state.prison ||
                  notice(
                    FL_I18N.L("WAR_AND_REPORTED"),
                    FL_I18N.L("MAIL_REPLY_SENT_YOUR_EMAIL_TO_THE", { R: r, S: s }),
                    () => arrest(s),
                    !0,
                  );
              })
            );
          (state.emailCrimes ||= []).push({ charge: s, who: r, age: state.age, crime: o });
        })(0, t, o, n.crime, e ? e.text : "");
      }
      if (
        (o &&
          n.give > 0 &&
          (function (e, t, a) {
            const o = j(e);
            if (o.cap <= 0) return;
            const n = Math.max(1, Math.min(o.cap, Math.round(o.have), z(t, a, o.cap)));
            if (!(n > 0)) return;
            const s = `${e.first} ${e.last}`.trim();
            "number" == typeof o.P.money && (o.P.money = Math.max(0, o.P.money - n)),
              o.P !== e.p && "number" == typeof e.p.money && (e.p.money = Math.max(0, e.p.money - n));
            try {
              txNote = {
                memo: "transfer",
                type: FL_I18N.L("PRISON_EVENTS_TRANSFER"),
                desc: FL_I18N.L("MAIL_REPLY_TRANSFER_FROM", { SLICE: s
                  .toUpperCase()
                  .replace(/[^A-Z0-9 ]/g, "")
                  .slice(0, 22) }),
              };
            } catch (e) {}
            (state.money += n),
              renderStats(),
              "function" == typeof crimeSnd && crimeSnd("ChaChing"),
              say(FL_I18N.L("MAIL_REPLY_MY_SENT_ME_AFTER_I", { TO_LOWER_CASE: e.label.toLowerCase(), FIRST: e.first, USD: usd(n) })),
              setTimeout(
                () =>
                  notice(
                    FL_I18N.L("MAIL_REPLY_MONEY_RECEIVED"),
                    FL_I18N.L("MAIL_REPLY_SENT_YOU_IT_S_IN", { FIRST: e.first, USD: usd(n) }),
                    null,
                    !0,
                  ),
                300,
              );
          })(o, n.give, s),
        o && "parent" === o.kind && n.unlock && state.bankLock && "function" == typeof unlockBank)
      ) {
        const e = state.bankLock.by,
          t = unlockBank("convinced");
        setTimeout(
          () =>
            notice(
              FL_I18N.L("MONEY_AND_BANK_UNLOCKED"),
              FL_I18N.L("MAIL_REPLY_UNLOCKED_YOUR_BANK_ACCOUNT", { FIRST: o.first === e ? o.first : FL_I18N.L("MAIL_REPLY_TALKED_INTO_IT_AND", { FIRST: o.first, E: e }), VALUE: t ? `<br><br>${usd(t)} is back in your account.` : "" }),
              null,
              !0,
            ),
          300,
        );
      }
      if (
        (o && "friend" === o.kind && "yes" === n.date
          ? (function (e, t) {
              if (!P(e) || "function" != typeof addLover) return;
              const a = e.p;
              (a.looks ??= rint(20, 95)),
                (a.smarts ??= rint(10, 95)),
                (a.crazy ??= rint(0, 100)),
                (a.money ??= a.prof && "number" == typeof a.prof.money ? a.prof.money : rint(0, 5e4)),
                (a.sexuality ??= L(a)),
                (a.rel = Math.max(a.rel ?? 50, rint(60, 78)));
              const o = addLover(a) || "";
              (t.ai = { role: "partner", ref: { kind: "partner", first: a.first, last: a.last || "" } }),
                say(
                  FL_I18N.L("MAIL_REPLY_I_ASKED_OUT_BY_EMAIL", { FIRST: a.first, VALUE: "f" === e.g ? "she" : "he" }),
                ),
                renderStats(),
                setTimeout(
                  () =>
                    notice(
                      FL_I18N.L("MAIL_REPLY_IT_S_OFFICIAL"),
                      FL_I18N.L("MAIL_REPLY_SAID_YES_YOU_TWO_ARE", { FIRST: a.first, VALUE: "f" === e.g ? "She" : "He", O: o }),
                      null,
                      !0,
                    ),
                  300,
                );
            })(o, t)
          : o &&
            "friend" === o.kind &&
            "no" === n.date &&
            say(FL_I18N.L("MAIL_REPLY_I_ASKED_OUT_BY_EMAIL_2", { FIRST: o.first, VALUE: "f" === o.g ? "she" : "he" })),
        o && "number" == typeof n.mood)
      ) {
        !(function (e, t) {
          const a = e.p,
            o = Math.max(-10, Math.min(10, Math.round(t)));
          if (o > 0) {
            const e =
                a.mailWarm && a.mailWarm.y === state.age ? a.mailWarm : (a.mailWarm = { y: state.age, n: 0 }),
              t = Math.min(Math.ceil(0.6 * o), 4, 10 - e.n);
            t > 0 && ((e.n += t), (a.rel = clamp((a.rel ?? 50) + t)));
          } else
            o < 0 &&
              ((a.rel = clamp((a.rel ?? 50) + o)),
              o <= -7 && ((a.mailMad = (a.mailMad || 0) + 1), (a.mailMadAt = state.age)));
        })(o, n.mood);
        const e = [...(t.thread || [])].reverse().find((e) => e.me),
          a = (t.thread || []).indexOf(e);
        e &&
          t.gossiped !== a &&
          ((t.gossiped = a),
          n.mood <= -4
            ? B(o, e.text, FL_I18N.L("MAIL_REPLY_IT_REALLY_UPSET_THEM"), !0)
            : n.mood >= 5
              ? B(o, e.text, FL_I18N.L("MAIL_REPLY_IT_MADE_THEM_REALLY_HAPPY"), chance(0.5))
              : chance(0.15) && B(o, e.text, "", !1));
      }
    }
    if (t.buy && n) {
      const o = t.buy;
      if (n.walk) (o.done = !0), (t.blocked = !0), say(FL_I18N.L("MAIL_REPLY_GAVE_UP_ON_BUYING_MY", { WHO: o.who, H: o.h }));
      else if (n.deal && !o.done && s) {
        const r = state.social[o.k];
        if (r && handleOf(o.k).toLowerCase() === String(o.h).toLowerCase()) {
          const i = Math.max(1, Math.min(o.max || o.amt, z(n.deal, s, o.max || o.amt)));
          return (
            (o.done = !0),
            t.wallet && window.INVEST && INVEST.receiveCoin
              ? (de(),
                setTimeout(
                  () =>
                    (function (e, t, a, o) {
                      const n = t.buy,
                        s = t.wallet,
                        r = state.social[n.k],
                        i = r ? INVEST.receiveCoin(s.id, a) : 0;
                      if (!i)
                        return (
                          (t.dealt = a),
                          de(),
                          r && r.banned
                            ? V(e, t, a, o)
                            : notice(
                                FL_I18N.L("WAR_AND_DEAL"),
                                FL_I18N.L("ACCOUNT_SECURITY_AGREED_TO_BUY_FOR_YOU", { WHO: n.who, H: n.h, USD: usd(a) }),
                                () => buyerPays(e, n, a, o),
                                !0,
                              )
                        );
                      const l = +(+i).toPrecision(4);
                      (t.await = {
                        amt: a,
                        id: s.id,
                        tick: s.tick,
                        name: s.name,
                        at: Date.now(),
                        next: Date.now() + 6e4,
                        nudges: 0,
                      }),
                        mailTo(
                          e.addr,
                          FL_I18N.L("ACCOUNT_SECURITY_WALLET", { NAME: s.name }),
                          FL_I18N.L("MAIL_REPLY_YOU_RECEIVED", { L: l, TICK: s.tick }),
                          FL_I18N.L("MAIL_REPLY_SENT_TO_YOUR_WALLET_IT", { WHO: n.who, L: l, TICK: s.tick, USD: usd(a), SLICE: s.addr.slice(0, 12) }),
                          `no-reply@${String(s.name)
                            .toLowerCase()
                            .replace(/[^a-z0-9]/g, "")}wallet.com`,
                          !0,
                        ),
                        "function" == typeof crimeSnd && crimeSnd("ChaChing");
                      renderStats(),
                        say(
                          FL_I18N.L("MAIL_REPLY_SENT_ME_IN_FOR_MY", { WHO: n.who, USD: usd(a), TICK: s.tick, SOC_OF: socOf(n.k)[1], H: n.h }),
                        ),
                        de(),
                        notice(
                          FL_I18N.L("MAIL_REPLY_PAYMENT_RECEIVED"),
                          `${FL_I18N.L("MAIL_REPLY_SENT_TO_YOUR_WALLET_IT_2", { WHO: n.who, L: l, TICK: s.tick, USD: usd(a) })}<br><br>${FL_I18N.L("MAIL_REPLY_THEY_RE_WAITING_FOR_THE", { H: n.h })}`,
                          null,
                          !0,
                        );
                    })(e, t, i, a),
                  700,
                ))
              : ((t.dealt = i),
                de(),
                r.banned
                  ? setTimeout(() => V(e, t, i, a), 700)
                  : setTimeout(
                      () =>
                        notice(
                          FL_I18N.L("WAR_AND_DEAL"),
                          FL_I18N.L("ACCOUNT_SECURITY_AGREED_TO_BUY_FOR_YOU", { WHO: o.who, H: o.h, USD: usd(i) }),
                          () => buyerPays(e, o, i, a),
                          !0,
                        ),
                      700,
                    ))
          );
        }
      }
    }
    de();
  }
  const H = {
    extortion: "extortion",
    blackmail: "blackmail",
    fraud: FL_I18N.L("MAIL_REPLY_WIRE_FRAUD"),
    drugs: FL_I18N.L("CRIME_AND_DRUG_DEALING"),
    theft: "burglary",
    burglary: "burglary",
    robbery: "robbery",
    hacking: "hacking",
    "identity theft": FL_I18N.L("CRIME_AND_IDENTITY_THEFT_2"),
    arson: "arson",
    assault: "assault",
    kidnapping: "kidnapping",
    bribery: "bribery",
    murder: FL_I18N.L("MAIL_REPLY_SOLICITATION_OF_MURDER"),
  };
  function B(e, t, a, o) {
    if (!e || !t) return;
    const n = (state.mailGossip ||= []);
    n.push({
      id: (state.gossipId = (state.gossipId || 0) + 1),
      src: { kind: e.kind, first: e.first },
      label: `${e.rel} ${e.first}`,
      text: t.replace(/\s+/g, " ").slice(0, 220),
      note: a,
      hot: !!o,
      age: state.age,
    }),
      n.length > 30 && n.shift();
  }
  const W = (e) => (e >= 50 ? 1 : e >= 30 ? 0.85 : e >= 15 ? 0.6 : 0.35);
  function z(e, t, a) {
    const o = (function (e) {
        const t = [],
          a = String(e || ""),
          o = (e) =>
            /^(k|thousand|grand)$/i.test(e || "") ? 1e3 : /^(m|mil|million)$/i.test(e || "") ? 1e6 : 1,
          n = (e) => +String(e).replace(/[,\s]/g, "");
        for (const e of a.matchAll(/[$€£¥₹]\s?(\d[\d,]*(?:\.\d+)?)\s*(k|m|mil|million|thousand|grand)?\b/gi))
          t.push(n(e[1]) * o(e[2]));
        for (const e of a.matchAll(
          /\b(\d[\d,]*(?:\.\d+)?)\s*(k|m|thousand|million|grand)?\s*(dollars|bucks|euros|pounds|usd|eur|gbp)\b/gi,
        ))
          t.push(n(e[1]) * o(e[2]));
        return t.filter((e) => e > 0 && isFinite(e));
      })(t),
      n = Math.round(+e || 0);
    if (!o.length || o.some((e) => Math.abs(e - n) <= Math.max(1, 0.03 * n))) return n;
    const s = o.filter((e) => e <= 1.03 * a);
    return Math.round(s.length ? s[s.length - 1] : a);
  }
  const q = (e) => String(e).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function D(e, t) {
    const a = state.social[e];
    a &&
      ((state.soldAccts ||= []).push({ key: e, a: a, h: handleOf(e), age: state.age, triedAt: null, ...t }),
      delete state.social[e]);
  }
  function U(e, t, a) {
    r.add(t), de();
    const o = O(t, null);
    (o.nudge = a),
      fetch("/api/mail-reply", {
        method: FL_I18N.L("MAIL_REPLY_POST"),
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(o),
      })
        .then((e) => (e.ok ? e.json() : null))
        .catch(() => null)
        .then((e) => {
          r.delete(t);
          const a = e && "string" == typeof e.reply ? e.reply.trim() : "";
          a &&
            t.await &&
            !t.delivered &&
            ((t.thread ||= []).push({ me: !1, text: a, ...u(t) }),
            (t.t = Math.max(t.t || 0, 400 * socYear() + 399.5)),
            (t.unread = i !== t),
            i !== t &&
              notice(
                `<img class="nt-ico" src="emoji/1f4e7.png" alt="">${l(t.buy.who)}`,
                FL_I18N.L("MAIL_REPLY_NEW_EMAIL", { L: l(a.length > 160 ? a.slice(0, 160) + "..." : a) }),
                null,
                !0,
              )),
            de();
        });
  }
  function G(e, t) {
    const a = t.buy,
      o = t.await,
      n = localPrice(1),
      s = Math.min(0.9, Math.max(0.08, 0.08 + 0.17 * Math.log10(Math.max(1, o.amt / (100 * n)))));
    (o.over = !0),
      (t.blocked = !0),
      chance(s)
        ? (mailTo(
            e.addr,
            a.who,
            `Re: ${t.subj}`,
            FL_I18N.L("MAIL_REPLY_I_SENT_YOU_IN_AND", { USD: usd(o.amt), TICK: o.tick, H: a.h }),
            t.fa,
            !0,
          ),
          say(
            FL_I18N.L("MAIL_REPLY_REPORTED_ME_TO_THE_POLICE", { WHO: a.who, USD: usd(o.amt), TICK: o.tick }),
          ),
          queuePopup(() => {
            if (state.dead || state.prison) return;
            let e = 0;
            try {
              e = INVEST.spendCoin(o.id, o.amt) || 0;
            } catch (e) {}
            notice(
              FL_I18N.L("WAR_AND_REPORTED"),
              FL_I18N.L("MAIL_REPLY_GAVE_THE_POLICE_THE_TRANSACTION", { WHO: a.who, USD: usd(o.amt), TICK: o.tick, H: a.h, VALUE: e ? `<br><br>Police froze and seized ${usd(Math.round(e))} of your ${o.tick}.` : "" }),
              () => arrest(FL_I18N.L("MAIL_REPLY_WIRE_FRAUD")),
              !0,
            );
          }))
        : (mailTo(
            e.addr,
            a.who,
            `Re: ${t.subj}`,
            pickR([
              FL_I18N.L("MAIL_REPLY_WOW_YOU_REALLY_JUST_TOOK", { USD: usd(o.amt) }),
              FL_I18N.L("MAIL_REPLY_I_CAN_T_BELIEVE_I"),
              FL_I18N.L("MAIL_REPLY_BLOCKED_YOU_RE_A_SCAMMER"),
            ]),
            t.fa,
            !0,
          ),
          say(FL_I18N.L("MAIL_REPLY_I_KEPT_THE_IN_THAT", { USD: usd(o.amt), TICK: o.tick, WHO: a.who, H: a.h }))),
      de();
  }
  function V(e, t, a, o) {
    const n = t.buy;
    if (!state.social[n.k]) return;
    const [, s] = socOf(n.k),
      r = showHandle(n.k),
      i = t.fa;
    "function" == typeof saleTransfer && saleTransfer(n.k, n.who),
      (state.money += a),
      renderStats(),
      "function" == typeof noteBans && noteBans(),
      D(n.k, { to: n.who, fa: i, addr: e.addr, amt: a, tick: "", coin: null, banned: !0 }),
      mailTo(e.addr, n.who, `Re: ${t.subj}`, FL_I18N.L("MAIL_REPLY_SENT_SEND_THE_LOGIN_OVER", { USD: usd(a) }), i, !0),
      "function" == typeof crimeSnd && crimeSnd("ChaChing"),
      say(FL_I18N.L("MAIL_REPLY_I_CONVINCED_TO_PAY_FOR", { WHO: n.who, USD: usd(a), S: s, R: r })),
      (state.fraudSales ||= []).push({ who: n.who, fa: i, addr: e.addr, amt: a, n: s, h: r, age: state.age }),
      notice(
        FL_I18N.L("ACCOUNT_SECURITY_PAID"),
        `${FL_I18N.L("MAIL_REPLY_BELIEVED_YOU_AND_SENT_YOU", { WHO: n.who, USD: usd(a), S: s, R: r })}<br><br>${FL_I18N.L("MAIL_REPLY_LET_S_HOPE_THEY_DON")}`,
        o,
        !0,
      );
  }
  function F(t, a, o, l) {
    if (!(l = l.replace(/\s+$/g, "").slice(0, 800)).trim() || r.has(a)) return;
    if (state.age < 10) return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG_2"), FL_I18N.L("MAIL_REPLY_YOU_NEED_TO_BE_AT"), null, !0);
    if (
      ((a.thread ||= []).push({ me: !0, text: l, ...u(a) }),
      (a.t = Math.max(a.t || 0, 400 * socYear() + 399)),
      (a.unread = !1),
      a.buy && window.INVEST && INVEST.walletMatch)
    ) {
      const e = INVEST.walletMatch(l);
      e && (a.wallet = e);
    }
    if (window.INVEST && INVEST.seedMatch) {
      const e = INVEST.seedMatch(l);
      e &&
        (function (e, t) {
          const a = e.ai && e.ai.ref ? m(e.ai.ref) : null,
            o = a ? a.first : e.from,
            n = a ? (a.p.rel ?? 50) : 0;
          say(FL_I18N.L("MAIL_REPLY_I_EMAILED_MY_SEED_PHRASE", { NAME: t.name, O: o })),
            (a && !chance(n < 30 ? 0.5 : n < 60 ? 0.15 : 0.03)) ||
              setTimeout(() => {
                if (state.dead) return;
                const e = INVEST.stealSeed(t.id, o);
                if (!(e.units > 0))
                  return say(FL_I18N.L("MAIL_REPLY_TOOK_CONTROL_OF_MY_WALLET", { O: o, NAME: t.name }));
                say(FL_I18N.L("MAIL_REPLY_USED_THE_SEED_PHRASE_I", { O: o, NAME: t.name })),
                  a && (a.p.rel = clamp(n - rint(20, 40))),
                  notice(
                    FL_I18N.L("MAIL_REPLY_WALLET_EMPTIED"),
                    `${FL_I18N.L("MAIL_REPLY_SOON_AFTER_YOU_EMAILED_YOUR", { O: o, TICK: e.tick, NAME: e.name })}<br><br><b style="word-break:break-all">${e.addr}</b><br><br>${FL_I18N.L("MAIL_REPLY_CRYPTO_TRANSFERS_CAN_T_BE")}`,
                    null,
                    !0,
                  );
              }, 1800);
        })(a, e);
    }
    if (a.await && !a.await.over) {
      a.await.next = Date.now() + 6e4;
      const e = (function (e, t) {
        const a = e.buy,
          o = state.social[a.k];
        if (!o || "function" != typeof pwOf) return null;
        const n = String(handleOf(a.k)),
          s = String(pwOf(a.k)),
          r = String(t);
        return (new RegExp(`(^|[^A-Za-z0-9_.])@?${q(n)}(?![A-Za-z0-9_])`, "i").test(r) ||
          (o.email && r.toLowerCase().includes(String(o.email).toLowerCase()))) &&
          s &&
          r.includes(s)
          ? "ok"
          : /[^\s:]+\s*:\s*[^\s:]+/.test(r) ||
              /\b(pass(word)?|pw|login|log ?in|user(name)?|creds|credentials)\b/i.test(r)
            ? "wrong"
            : null;
      })(a, l);
      (a.login = e),
        "ok" === e &&
          (function (e, t) {
            const a = t.buy,
              o = t.await,
              n = state.social[a.k];
            if (!o || !n) return;
            const [, s] = socOf(a.k),
              r = !!n.banned,
              i = handleOf(a.k);
            if (
              (r && "function" == typeof noteBans && noteBans(),
              D(a.k, { to: a.who, fa: t.fa, addr: e.addr, amt: o.amt, tick: o.tick, coin: o.id, banned: r }),
              r ||
                ((state.socialNPC ||= {})[`${socBase(a.k)}:${String(i).toLowerCase()}`] = {
                  name: a.who,
                  g: "m",
                  celeb: !1,
                  subs: rint(0, 500),
                  posts: 0,
                  since: socYear(),
                  greed: 3,
                  mood: 0,
                  blocked: !1,
                }),
              (t.delivered = !0),
              (t.dealt = o.amt),
              (t.loginResult = r ? "banned" : "ok"),
              (o.over = !0),
              say(
                FL_I18N.L("MAIL_REPLY_I_GAVE_THE_LOGIN_TO", { WHO: a.who, S: s, I: i, USD: usd(o.amt), TICK: o.tick }),
              ),
              !r)
            )
              return notice(
                FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
                FL_I18N.L("MAIL_REPLY_LOGGED_IN_TO_THE_ACCOUNT", { WHO: a.who, I: i, S: s, USD: usd(o.amt), TICK: o.tick }),
                null,
                !0,
              );
            const l = localPrice(1),
              d = Math.min(0.95, 0.15 + 0.2 * Math.log10(Math.max(1, o.amt / (100 * l))));
            setTimeout(() => {
              chance(d)
                ? (mailTo(
                    e.addr,
                    a.who,
                    `Re: ${t.subj}`,
                    FL_I18N.L("MAIL_REPLY_I_LOGGED_IN_AND_IS", { I: i, USD: usd(o.amt), TICK: o.tick }),
                    t.fa,
                    !0,
                  ),
                  say(
                    FL_I18N.L("MAIL_REPLY_REPORTED_ME_TO_THE_POLICE_2", { WHO: a.who, S: s, USD: usd(o.amt), TICK: o.tick }),
                  ),
                  queuePopup(() => {
                    if (state.dead || state.prison) return;
                    let e = 0;
                    try {
                      e = INVEST.spendCoin(o.id, o.amt) || 0;
                    } catch (e) {}
                    notice(
                      FL_I18N.L("WAR_AND_REPORTED"),
                      FL_I18N.L("MAIL_REPLY_LOGGED_IN_SAW_WAS_BANNED", { WHO: a.who, I: i, VALUE: e ? `<br><br>Police froze and seized ${usd(Math.round(e))} of your ${o.tick}.` : "" }),
                      () => arrest(FL_I18N.L("MAIL_REPLY_WIRE_FRAUD")),
                      !0,
                    );
                  }))
                : say(FL_I18N.L("MAIL_REPLY_FOUND_OUT_THE_ACCOUNT_I", { WHO: a.who, S: s }));
            }, 9e3);
          })(t, a);
    }
    const d = a.ai && a.ai.ref ? m(a.ai.ref) : null,
      c = d ? d.first : a.from;
    if (((h = l), n.some((e) => e.test(h)))) {
      const e = s.test(l) ? FL_I18N.L("MAIL_REPLY_MAKING_TERRORISTIC_THREATS") : FL_I18N.L("MAIL_REPLY_MAKING_THREATS");
      return (
        (a.blocked = !0),
        a.buy && (a.buy.done = !0),
        d &&
          ((d.p.rel = clamp((d.p.rel ?? 50) - rint(25, 45))), (d.p.mailMad = 9), (d.p.mailMadAt = state.age)),
        B(d, l, FL_I18N.L("MAIL_REPLY_THE_PLAYER_THREATENED_THEM_AND"), !0),
        say(FL_I18N.L("MAIL_REPLY_I_SENT_A_THREATENING_EMAIL", { C: c })),
        (i = null),
        evWrap.classList.remove("open"),
        screen.classList.remove("open"),
        setTimeout(
          () => notice(FL_I18N.L("WAR_AND_REPORTED"), FL_I18N.L("MAIL_REPLY_FORWARDED_YOUR_EMAIL_TO_THE", { C: c }), () => arrest(e), !0),
          250,
        )
      );
    }
    var h;
    if (
      (((t) => e.test(t))(l) &&
        ((a.mad = (a.mad || 0) + 1),
        d &&
          ((d.p.rel = clamp((d.p.rel ?? 50) - rint(3, 8))),
          (d.p.mailMad = (d.p.mailMad || 0) + 1),
          (d.p.mailMadAt = state.age),
          say(FL_I18N.L("MAIL_REPLY_I_INSULTED_IN_AN_EMAIL", { FIRST: d.first })),
          B(d, l, FL_I18N.L("MAIL_REPLY_THE_PLAYER_WAS_INSULTING_AND"), !0),
          (a.gossiped = a.thread.length - 1)),
        !d && a.mad >= 3 && ((a.blocked = !0), a.buy && (a.buy.done = !0))),
      a.blocked)
    )
      return de();
    if (d && d.age < 10) return de();
    if (d && (d.p.mailMad || 0) >= 3 && state.age - (d.p.mailMadAt ?? -9) <= 1) return de();
    if (d && !chance(W(d.p.rel ?? 50))) return de();
    if ((C(t, a, o), d && A.test(l))) {
      (d.p.moneyAsks && d.p.moneyAsks.age === state.age
        ? d.p.moneyAsks
        : (d.p.moneyAsks = { age: state.age, n: 0 })
      ).n++;
    }
  }
  (window.soldRecover = function (e, t) {
    const a = (state.soldAccts || [])[e];
    if (!a) return;
    const o = socOf(a.key) ? socOf(a.key)[1] : a.key,
      n = a.triedAt === state.age;
    jCard({
      tag: FL_I18N.L("MONEY_AND_SOCIAL"),
      iconSrc: "emoji/1f501.png",
      title: FL_I18N.L("MAIL_REPLY_RECOVER_ACCOUNT"),
      close: t || !0,
      lead: `${FL_I18N.L("MAIL_REPLY_YOU_SOLD_ON_TO_THEY", { H: a.h, O: o, TO: a.to, VALUE: a.amt ? ` for ${usd(a.amt)}${a.tick ? ` in ${a.tick}` : ""}` : "" })}<br><br>${FL_I18N.L("MAIL_REPLY_YOU_COULD_TELL_SUPPORT_IT", { O: o, VALUE: n ? `<br><br>${FL_I18N.L("MAIL_REPLY_YOU_ALREADY_TRIED_THIS_YEAR")}` : "" })}`,
      rows: [
        [FL_I18N.L("MONEY_AND_ACCOUNT_3"), `@${a.h}`],
        [FL_I18N.L("MAIL_REPLY_SOLD_TO"), a.to],
        [FL_I18N.L("MAIL_REPLY_SOLD_AT_AGE"), a.age],
      ],
      choices: n
        ? [["OK", () => {}]]
        : [
            [
              FL_I18N.L("MAIL_REPLY_TELL_IT_WAS_HACKED", { O: o }),
              () => {
                if (
                  ((a.triedAt = state.age),
                  !chance(
                    ((e) =>
                      Math.max(
                        0.12,
                        (e.banned ? 0.18 : 0.35) +
                          (e.a.email && (state.emails || []).some((t) => t.addr === e.a.email && !t.hacked)
                            ? 0.15
                            : 0) -
                          0.05 * (state.age - e.age),
                      ))(a),
                  ))
                )
                  return (
                    say(
                      FL_I18N.L("MAIL_REPLY_I_TRIED_TO_GET_MY", { O: o, H: a.h }),
                    ),
                    setTimeout(
                      () =>
                        notice(
                          FL_I18N.L("RELATIONSHIPS_AND_DENIED"),
                          FL_I18N.L("MAIL_REPLY_SUPPORT_COULDN_T_VERIFY_THE", { O: o, H: a.h, TO: a.to }),
                          t,
                          !0,
                        ),
                      60,
                    )
                  );
                let e = a.key;
                if (state.social[e]) {
                  let t = 2;
                  for (; state.social[`${socBase(a.key)}~${t}`]; ) t++;
                  e = `${socBase(a.key)}~${t}`;
                }
                (state.social[e] = a.a),
                  state.soldAccts.splice(state.soldAccts.indexOf(a), 1),
                  say(
                    FL_I18N.L("MAIL_REPLY_SUPPORT_GAVE_ME_BACK_AFTER", { O: o, H: a.h, TO: a.to }),
                  );
                const n = localPrice(1),
                  s = a.amt ? Math.min(0.85, Math.max(0.08, 0.2 * Math.pow(a.amt / (1e3 * n), 0.25))) : 0.1;
                setTimeout(
                  () =>
                    notice(
                      FL_I18N.L("ACCOUNT_SECURITY_RECOVERED"),
                      FL_I18N.L("MAIL_REPLY_SUPPORT_BELIEVED_YOU_AND_GAVE", { O: o, H: a.h, TO: a.to }),
                      () => {
                        a.amt && chance(s)
                          ? (a.addr &&
                              mailTo(
                                a.addr,
                                a.to,
                                FL_I18N.L("MAIL_REPLY_POLICE_REPORT"),
                                FL_I18N.L("MAIL_REPLY_I_PAID_YOU_FOR_AND", { USD: usd(a.amt), VALUE: a.tick ? ` in ${a.tick}` : "", H: a.h }),
                                a.fa,
                                !0,
                              ),
                            say(
                              FL_I18N.L("MAIL_REPLY_REPORTED_ME_TO_THE_POLICE_3", { TO: a.to, O: o }),
                            ),
                            queuePopup(() => {
                              if (state.dead || state.prison) return;
                              let e = 0;
                              if (a.coin && window.INVEST)
                                try {
                                  e = INVEST.spendCoin(a.coin, a.amt) || 0;
                                } catch (e) {}
                              notice(
                                FL_I18N.L("WAR_AND_REPORTED"),
                                FL_I18N.L("MAIL_REPLY_WENT_TO_THE_POLICE_AFTER", { TO: a.to, H: a.h, VALUE: e ? `<br><br>Police seized ${usd(Math.round(e))} of your ${a.tick}.` : "" }),
                                () => arrest(FL_I18N.L("MAIL_REPLY_WIRE_FRAUD")),
                                !0,
                              );
                            }))
                          : a.addr &&
                            mailTo(
                              a.addr,
                              a.to,
                              `@${a.h}`,
                              pickR([
                                FL_I18N.L("MAIL_REPLY_YOU_PULLED_THE_ACCOUNT_BACK"),
                                FL_I18N.L("MAIL_REPLY_THE_ACCOUNT_GOT_RECOVERED_THE"),
                                FL_I18N.L("MAIL_REPLY_SCAMMER_I_PAID_FOR_AND", { USD: usd(a.amt), H: a.h }),
                              ]),
                              a.fa,
                              !0,
                            );
                      },
                      !0,
                    ),
                  60,
                );
              },
            ],
            [FL_I18N.L("MILEV_RANGERS_LEAVE_IT"), () => {}],
          ],
    });
  }),
    setInterval(function () {
      if (state.dead || !state.emails) return;
      const e = Date.now();
      for (const t of state.emails)
        for (const a of t.inbox || []) {
          const o = a.await;
          if (!(!o || o.over || a.delivered || r.has(a) || e < o.next))
            return void (o.nudges < 3 ? (o.nudges++, (o.next = e + 6e4), U(0, a, o.nudges)) : G(t, a));
        }
    }, 5e3),
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        "1800s" !== state.era &&
          ((function () {
            const e = state.fraudSales;
            e &&
              e.length &&
              !state.dead &&
              (state.fraudSales = e.filter(
                (e) =>
                  state.age <= e.age ||
                  (state.prison || !chance(state.age - e.age > 1 ? 0.12 : 0.3)
                    ? (state.age - e.age == 1 &&
                        chance(0.5) &&
                        mailTo(
                          e.addr,
                          e.who,
                          `@${e.h}`,
                          pickR([
                            FL_I18N.L("MAIL_REPLY_YOU_SOLD_ME_A_BANNED"),
                            FL_I18N.L("MAIL_REPLY_STILL_WAITING_ON_A_REFUND", { H: e.h }),
                            FL_I18N.L("MAIL_REPLY_THE_ACCOUNT_NEVER_CAME_BACK"),
                            FL_I18N.L("MAIL_REPLY_ENJOY_THE_MONEY_I_GUESS"),
                          ]),
                          e.fa,
                          !0,
                        ),
                      state.age - e.age < 3)
                    : (say(FL_I18N.L("MAIL_REPLY_REPORTED_ME_TO_THE_POLICE_4", { WHO: e.who, N: e.n })),
                      mailTo(
                        e.addr,
                        e.who,
                        FL_I18N.L("MAIL_REPLY_POLICE_REPORT"),
                        FL_I18N.L("MAIL_REPLY_I_FILED_A_POLICE_REPORT", { USD: usd(e.amt), H: e.h }),
                        e.fa,
                        !0,
                      ),
                      queuePopup(() => {
                        state.dead ||
                          state.prison ||
                          notice(
                            FL_I18N.L("WAR_AND_REPORTED"),
                            FL_I18N.L("MAIL_REPLY_REPORTED_YOU_TO_THE_POLICE", { WHO: e.who, N: e.n, H: e.h, USD: usd(e.amt) }),
                            () => arrest(FL_I18N.L("MAIL_REPLY_WIRE_FRAUD")),
                            !0,
                          );
                      }),
                      !1)),
              ));
          })(),
          (function () {
            const e = state.emailCrimes;
            if (!e || !e.length || state.dead) return;
            let t = null;
            (state.emailCrimes = e.filter(
              (e) =>
                state.age <= e.age ||
                (t || state.prison
                  ? state.age - e.age < 3
                  : chance(state.age - e.age == 1 ? 0.2 : 0.08)
                    ? ((t = e), !1)
                    : state.age - e.age < 3),
            )),
              t &&
                (say(FL_I18N.L("MAIL_REPLY_THE_POLICE_FINALLY_ACTED_ON", { WHO: t.who, CRIME: t.crime })),
                queuePopup(() => {
                  state.dead ||
                    state.prison ||
                    notice(
                      FL_I18N.L("MAIL_REPLY_OLD_EMAIL"),
                      FL_I18N.L("MAIL_REPLY_POLICE_SHOWED_UP_ABOUT_THE", { WHO: t.who, AGE: t.age, CHARGE: t.charge }),
                      () => arrest(t.charge),
                      !0,
                    );
                }));
          })());
      }, 0),
    );
  const J = (e, t) => [...e].sort(() => Math.random() - 0.5).slice(0, t),
    _ = () => [
      FL_I18N.L("MAIL_REPLY_TYPES_IN_ALL_LOWERCASE_WITH"),
      FL_I18N.L("MAIL_REPLY_USES_LOTS_OF_ABBREVIATIONS_LIKE"),
      FL_I18N.L("MAIL_REPLY_MISSPELLS_WORDS_A_LOT"),
      FL_I18N.L("MAIL_REPLY_USES_CAPS_WHEN_EXCITED"),
      FL_I18N.L("MAIL_REPLY_PUTS_LOL_OR_LMAO_IN"),
      FL_I18N.L("MAIL_REPLY_WRITES_REALLY_SHORT_ONE_LINE"),
      FL_I18N.L("MAIL_REPLY_SENDS_OR_HELLO_IF_THEY"),
      FL_I18N.L("MAIL_REPLY_CALLS_PEOPLE_BRO_OR_DUDE"),
      FL_I18N.L("MAIL_REPLY_MENTIONS_THEIR_MOM_THEIR_ALLOWANCE"),
      socYear() >= 2012 ? FL_I18N.L("MAIL_REPLY_USES_EMOJI_A_LOT") : FL_I18N.L("MAIL_REPLY_USES_TEXT_FACES_LIKE_XD"),
      FL_I18N.L("MAIL_REPLY_IS_WAY_TOO_EXCITED_AND"),
      FL_I18N.L("MAIL_REPLY_TRIES_HARD_TO_SOUND_GROWN"),
      FL_I18N.L("MAIL_REPLY_GETS_DISTRACTED_AND_GOES_OFF"),
    ],
    K = [
      FL_I18N.L("MAIL_REPLY_SHORT_AND_BLUNT_SKIPS_GREETINGS"),
      FL_I18N.L("MAIL_REPLY_WRITES_PROPER_FULL_SENTENCES"),
      FL_I18N.L("MAIL_REPLY_A_BIT_STIFF_AND_FORMAL"),
      FL_I18N.L("MAIL_REPLY_RAMBLES_A_LITTLE_ABOUT_WHY"),
      FL_I18N.L("MAIL_REPLY_USES_BETWEEN_THOUGHTS"),
      FL_I18N.L("MAIL_REPLY_SIGNS_OFF_WITH_JUST_THEIR"),
      FL_I18N.L("MAIL_REPLY_FRIENDLY_AND_CHATTY"),
      FL_I18N.L("MAIL_REPLY_ALL_BUSINESS_AND_WANTS_IT"),
      FL_I18N.L("MAIL_REPLY_TYPES_IN_LOWERCASE_BUT_IS"),
      FL_I18N.L("MAIL_REPLY_MAKES_SMALL_TYPOS_BECAUSE_THEY"),
    ],
    X = [
      "impatient",
      FL_I18N.L("MAIL_REPLY_VERY_SUSPICIOUS_OF_SCAMS"),
      FL_I18N.L("MAIL_REPLY_CHILL_AND_EASYGOING"),
      FL_I18N.L("MAIL_REPLY_A_STUBBORN_HAGGLER_WHO_HATES"),
      FL_I18N.L("MAIL_REPLY_DESPERATE_FOR_THIS_EXACT_NAME"),
      FL_I18N.L("MAIL_REPLY_A_LITTLE_RUDE"),
      FL_I18N.L("MAIL_REPLY_NERVOUS_AND_OVERLY_POLITE"),
      FL_I18N.L("MAIL_REPLY_BRAGGY_ABOUT_THEIR_OTHER_USERNAMES"),
      "sarcastic",
      "scatterbrained",
      FL_I18N.L("MAIL_REPLY_SUPER_FRIENDLY"),
      "dramatic",
      "awkward",
    ],
    Z = /roblox|minecraft|fortnite|club penguin|webkinz|habbo|musical|tiktok|snapchat/i,
    Q = [
      "yo is @{h} for sale?? ill give u {amt}",
      "hi!! i really really want ur {n} name @{h}. i can pay {amt} its all my savings lol",
      "hey do u still use @{h}? id buy it for {amt}",
      "bro sell me @{h} pls. {amt}?",
      "Hello, I would like to buy your username @{h}. I can pay {amt}. Thank you very much.",
      "heyyy is ur {n} account @{h} for sale. i have {amt} rn",
      "i NEED @{h} its literally my name lol. {amt}??",
      "hi im {first}!! i saw ur name @{h} on {n} and its so cool. would u sell it for {amt}?",
      "how much for @{h}. i got {amt}",
      "is @{h} taken by u or is it inactive? ill pay {amt} for it",
    ],
    ee = [FL_I18N.L("MAIL_REPLY_UR_USERNAME"), "buying @{h}", "@{h}??", "hi", "username", "is @{h} for sale", FL_I18N.L("MAIL_REPLY_QUICK_QUESTION")],
    te = [
      "hey, any chance you'd sell @{h}? I could do {amt}.",
      "Is @{h} on {n} for sale? {amt}, can pay today.",
      "@{h} - would you take {amt} for it?",
      "Hi there. I've been looking for a name like @{h} for a while. Would {amt} work for you?",
    ];
  function ae(e) {
    if (e.persona) return e.persona;
    const t = e.buy,
      a = t ? socOf(t.k)[1] : "",
      o = t ? t.kind || "person" : "stranger",
      n = "person" === o ? 0.65 : "collector" === o ? 0.3 : "reseller" === o ? 0.15 : 0.2,
      s = chance(Math.min(0.9, n + (Z.test(a) ? 0.25 : 0))),
      r = s ? rint(11, 17) : rint(18, 52),
      i = J(X, 2),
      l = J(s ? _() : K, s ? 3 : 2);
    if (
      ((e.persona = {
        age: r,
        teen: s,
        style: FL_I18N.L("MAIL_REPLY_YOU_ARE_YEARS_OLD_YOU", { R: r, JOIN: i.join(" and "), JOIN_2: l.join("; "), VALUE: s ? " You are a kid or teenager, not a professional, and you write like one." : "" }),
      }),
      t && !(e.thread || []).length && "reseller" !== o && (s || chance(0.4)))
    ) {
      const o = String(e.from).split(" ")[0],
        n = { h: t.h, n: a, amt: usd(t.amt), first: o },
        r = (e) => e.replace(/\{(\w+)\}/g, (e, t) => n[t] ?? e);
      (e.body = r(pickR(s ? Q : te))),
        s &&
          ((e.subj = r(pickR(ee))),
          (e.from = e.from.replace(/\s*\((Username Collector|Broker)\)$/, "")),
          (t.kind = "person"));
    }
    return e.persona;
  }
  function oe(e) {
    const t = e.p;
    if (t.mailStyle) return t.mailStyle;
    const a =
      "parent" === e.kind
        ? [
            FL_I18N.L("MAIL_REPLY_WRITES_FULL_SENTENCES_AND_SIGNS"),
            FL_I18N.L("MAIL_REPLY_TYPES_IN_ALL_CAPS_SOMETIMES"),
            FL_I18N.L("MAIL_REPLY_USES_WAY_TOO_MANY_EXCLAMATION"),
            FL_I18N.L("MAIL_REPLY_KEEPS_IT_TO_ONE_OR"),
            FL_I18N.L("MAIL_REPLY_WRITES_LONG_UPDATES_ABOUT_RELATIVES"),
            FL_I18N.L("MAIL_REPLY_PUTS_BETWEEN_EVERY_THOUGHT"),
            FL_I18N.L("MAIL_REPLY_IS_BAD_WITH_TECHNOLOGY_AND"),
            FL_I18N.L("MAIL_REPLY_IS_WARM_AND_A_LITTLE"),
            FL_I18N.L("MAIL_REPLY_IS_STRICT_AND_TO_THE"),
          ]
        : e.age < 18
          ? _()
          : K;
    return (t.mailStyle = FL_I18N.L("MAIL_REPLY_YOU_ARE_HOW_YOU_WRITE", { PICK_R: pickR(X), JOIN: J(a, 2).join("; ") }));
  }
  const ne = (e, t) =>
      "function" == typeof emojify
        ? emojify(l(e), ((e) => +(String(e || "").match(/(\d{4})\s*$/) || [])[1] || socYear())(t))
        : l(e),
    se = [
      "#1a73e8",
      "#d93025",
      "#188038",
      "#e37400",
      "#a142f4",
      "#007b83",
      "#c5221f",
      "#5f6368",
      "#b06000",
      "#3367d6",
    ],
    re = (e) => se[[...String(e)].reduce((e, t) => e + t.charCodeAt(0), 0) % se.length],
    ie = (e) => {
      const t = Math.abs(Math.round(9973 * e)) % 1440,
        a = Math.floor(t / 60);
      return `${a % 12 || 12}:${String(t % 60).padStart(2, "0")} ${a < 12 ? "AM" : "PM"}`;
    },
    le =
      "<style>#screen .mt-wrap{background:#fff;color:#1f1f1f;min-height:100%;font-family:Roboto,Arial,Helvetica,sans-serif;padding-bottom:8px}\n    #screen .mt-subj{font-size:20px;line-height:1.3;padding:16px 16px 12px;color:#1f1f1f;word-wrap:break-word}\n    #screen .mt-subj i{font-style:normal;font-size:12px;background:#ddd;color:#444;border-radius:4px;padding:1px 6px;margin-left:8px;vertical-align:middle}\n    #screen .mt-msg{display:flex;gap:12px;padding:12px 16px;border-top:1px solid #e0e0e0}\n    #screen .mt-av{width:40px;height:40px;border-radius:50%;flex:none;color:#fff;font-size:18px;display:flex;align-items:center;justify-content:center;font-weight:500}\n    #screen .mt-main{flex:1;min-width:0}\n    #screen .mt-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px}\n    #screen .mt-name{font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n    #screen .mt-name b{font-weight:700;color:#1f1f1f}#screen .mt-name span{color:#5f6368;font-size:12px}\n    #screen .mt-date{color:#5f6368;font-size:12px;white-space:nowrap;flex:none}\n    #screen .mt-to{color:#5f6368;font-size:12px;margin-top:2px}\n    #screen .mt-body{font-size:14px;line-height:1.55;margin-top:12px;word-wrap:break-word;color:#222}\n    #screen .mt-snip{color:#5f6368;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}\n    #screen .mt-col{cursor:pointer}\n    #screen .mt-dots{display:inline-block;background:#e8eaed;border-radius:8px;padding:0 8px;font-size:12px;line-height:14px;margin-top:10px;cursor:pointer;color:#444;letter-spacing:1px}\n    #screen .mt-q{border-left:1px solid #ccc;padding-left:10px;margin-top:10px;color:#5f6368;font-size:13px;line-height:1.5}\n    #screen .mt-q u{text-decoration:none;display:block;margin-bottom:4px}\n    #screen .mt-note{color:#5f6368;font-size:13px;padding:14px 16px;border-top:1px solid #e0e0e0}\n    #screen .mt-reply{margin:14px 12px 10px;border-radius:16px;box-shadow:0 1px 3px rgba(60,64,67,.3),0 4px 8px 3px rgba(60,64,67,.15);padding:10px 14px 12px;background:#fff}\n    #screen .mt-reply .to{font-size:13px;color:#5f6368;padding:2px 0 8px;border-bottom:1px solid #eee;display:flex;gap:6px;align-items:center}\n    #screen .mt-reply textarea{display:block;border:none;outline:none;width:100%;box-sizing:border-box;min-height:110px;font:14px/1.5 Roboto,Arial,sans-serif;color:#1f1f1f;resize:vertical;background:transparent;padding:8px 0}\n    #screen .mt-send{background:#0b57d0;color:#fff;border:none;border-radius:18px;padding:9px 24px;font:500 14px Roboto,Arial,sans-serif;cursor:pointer}\n    #screen .mt-send:disabled{background:#8fb1e8;cursor:default}\n    #screen .mt-pay{margin:12px 12px 0;padding:12px 14px;border-radius:12px;background:#e6f4ea;color:#0d652d;font-size:14px;line-height:1.45;display:flex;flex-direction:column;gap:10px;align-items:flex-start}\n    #screen .mt-pay small{font-size:12px;opacity:.85}\n    #screen .mt-emo{width:18px;height:18px;vertical-align:-3px;margin-right:6px}</style>";
  function de() {
    const e = i;
    if (!e || !screen.classList.contains("open")) return void (i = null);
    const { e: t, m: a } = e,
      o = (document.getElementById("mtText") || {}).value || e.draft || "",
      n = a.ai && a.ai.ref ? m(a.ai.ref) : null,
      s = n ? `${n.first} ${n.last}`.trim() : a.from,
      d = `${state.first} ${SURNAME}`,
      c = String(s).replace(/\s*\(.*\)$/, ""),
      u = [
        ...(a.body
          ? [
              {
                me: !1,
                text: a.body.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""),
                date: a.date,
                time: ie(a.t || 1),
              },
            ]
          : []),
        ...(a.thread || []),
      ],
      h = (e.open ||= new Set()),
      p = (e.q ||= new Set());
    sList.innerHTML =
      le +
      `<div class="mt-wrap"><div class="mt-subj">${l(a.subj || FL_I18N.L("MAIL_REPLY_NO_SUBJECT"))}<i>${FL_I18N.L("WEB_AND_INBOX")}</i></div>` +
      u
        .map((e, o) => {
          const n = e.me ? d : s,
            r = e.me ? t.addr : a.fa,
            i = u.length > 3 && o < u.length - 2 && !h.has(o),
            m = `<div class="mt-av" style="background:${e.me ? "#0b57d0" : re(c)}">${l((e.me ? state.first : c).trim()[0] || "?").toUpperCase()}</div><div class="mt-main">\n        <div class="mt-top"><div class="mt-name"><b>${l(n)}</b>${r ? ` <span>&lt;${l(r)}&gt;</span>` : ""}</div><div class="mt-date">${l(e.date || "")}${e.time ? `, ${e.time}` : ""}</div></div>`;
          if (i)
            return `<div class="mt-msg mt-col" data-open="${o}">${m}<div class="mt-snip">${ne(e.text.replace(/\s+/g, " ").slice(0, 120), e.date)}</div></div></div>`;
          const f = u[o - 1],
            y = f ? (f.me ? d : s) : "",
            g = f ? (f.me ? t.addr : a.fa) : "";
          return `<div class="mt-msg">${m}<div class="mt-to">to ${e.me ? l(c) : "me"}</div><div class="mt-body">${ne(e.text, e.date)}</div>\n        ${f ? `<span class="mt-dots" data-q="${o}">•••</span>${p.has(o) ? `<div class="mt-q"><u>${FL_I18N.L("MAIL_REPLY_ON_WROTE", { L: l(f.date || ""), VALUE: f.time ? ` at ${f.time}` : "", L_2: l(y), VALUE_2: g ? ` &lt;${l(g)}&gt;` : "" })}</u>${ne(f.text, f.date)}</div>` : ""}` : ""}</div></div>`;
        })
        .join("") +
      (!a.await || a.await.over || a.delivered
        ? ""
        : `<div class="mt-pay"><span><img class="mt-emo" src="emoji/1f4b8.png" alt="">${FL_I18N.L("MAIL_REPLY_SENT_YOU_IN_THEY_RE", { L: l(a.buy.who), USD: usd(a.await.amt), L_2: l(a.await.tick), L_3: l(a.buy.h) })}</span><small>${FL_I18N.L("MAIL_REPLY_REPLY_WITH_IT_AS")} <b>username:password</b>.</small></div>`) +
      (a.dealt
        ? `<div class="mt-note">${FL_I18N.L("MAIL_REPLY_SOLD_FOR", { USD: usd(a.dealt), VALUE: a.delivered && a.wallet ? ` in ${l(a.wallet.tick)}` : "" })}</div>`
        : `<div class="mt-reply"><div class="to">↩ <span>${l(c)}${a.fa ? ` &lt;${l(a.fa)}&gt;` : ""}</span></div><textarea id="mtText" maxlength="800" spellcheck="true"></textarea>\n          <button class="mt-send" id="mtSend"${r.has(a) ? " disabled" : ""}>${r.has(a) ? "Sending..." : FL_I18N.L("MAIL_REPLY_SEND")}</button></div>`) +
      "</div>";
    const f = (t) => {
      const a = sList.scrollTop;
      t(), (e.keep = !0), de(), (e.keep = !1), (sList.scrollTop = a);
    };
    sList.querySelectorAll("[data-open]").forEach((e) => (e.onclick = () => f(() => h.add(+e.dataset.open)))),
      sList.querySelectorAll("[data-q]").forEach(
        (e) =>
          (e.onclick = () =>
            f(() => {
              const t = +e.dataset.q;
              p.has(t) ? p.delete(t) : p.add(t);
            })),
      );
    const y = document.getElementById("mtText");
    y &&
      ((y.value = r.has(a) ? "" : o),
      (y.oninput = () => {
        e.draft = y.value;
      }),
      (document.getElementById("mtSend").onclick = () => {
        const o = y.value;
        (e.draft = ""), F(t, a, e.back, o), de();
      })),
      e.keep || (sList.scrollTop = sList.scrollHeight);
  }
  (window.mailThread = function (e, t, a) {
    if (t.buy && !t.buy.done) {
      if (!state.social[t.buy.k] || handleOf(t.buy.k).toLowerCase() !== String(t.buy.h).toLowerCase())
        return (
          (t.buy.done = !0),
          notice(t.subj, FL_I18N.L("ACCOUNT_SECURITY_YOU_DON_T_HAVE_ANYMORE", { H: t.buy.h }), a, !0)
        );
    }
    t.ai || ae(t),
      (t.unread = !1),
      (i = { e: e, m: t, back: a, draft: "" }),
      (sTitle.textContent = FL_I18N.L("BANKING_AND_EMAIL_3")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        (i = null), a ? a() : screen.classList.remove("open");
      }),
      screen.classList.add("open"),
      de();
  }),
    (window.mailCompose = function (e, t) {
      if (state.age < 10) return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG_2"), FL_I18N.L("MAIL_REPLY_YOU_NEED_TO_BE_AT"), t, !0);
      const a = p().filter((e) => e.age >= 10);
      if (!a.length)
        return notice(
          FL_I18N.L("MAIL_REPLY_NO_ONE_TO_EMAIL"),
          FL_I18N.L("MAIL_REPLY_YOU_DON_T_HAVE_ANYONE"),
          t,
          !0,
        );
      socSelCard({
        icon: "emoji/1f4e7.png",
        tag: FL_I18N.L("BANKING_AND_EMAIL_2"),
        title: FL_I18N.L("MAIL_REPLY_NEW_EMAIL_2"),
        lead: FL_I18N.L("MAIL_REPLY_WHO_DO_YOU_WANT_TO", { ADDR: e.addr }),
        label: FL_I18N.L("MAIL_REPLY_TO"),
        opts: a.map((e) => `${e.first} ${e.last} (${e.label})`.replace(/\s+/g, " ")),
        btn: FL_I18N.L("MONEY_AND_NEXT"),
        onGo: (o) =>
          setTimeout(() => {
            const n = a[o],
              s = personAddr(`${n.first} ${n.last}`.trim(), "partner" === n.kind ? "friend" : n.kind);
            (ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("BANKING_AND_EMAIL_2")}</div>
          <h4><img src="emoji/1f4e7.png" alt=""><span>To ${l(n.first)}</span></h4><div class="lead">${l(s)}</div>
          <label class="hr-lab">${FL_I18N.L("FERTILITY_AND_SUBJECT")}</label><div class="hr-sel txt"><input id="mcSubj" maxlength="80" autocomplete="off" style="width:100%;height:40px;border:none;background:transparent;font:inherit;font-size:16px;padding:0 10px"></div>
          <label class="hr-lab">${FL_I18N.L("MAIL_REPLY_MESSAGE")}</label><div class="hr-sel txt" style="height:auto"><textarea id="mcBody" maxlength="800" style="width:100%;min-height:90px;border:none;background:transparent;font:inherit;font-size:15px;padding:8px 10px;box-sizing:border-box;resize:vertical"></textarea></div>
          <button class="jm-apply ev-btn" id="socGo">${FL_I18N.L("MAIL_REPLY_SEND")}</button>`),
              (ev.style.overflow = "visible");
            const r = () => {
              evWrap.classList.remove("open"), (ev.style.overflow = "");
            };
            (document.getElementById("propX").onclick = r),
              (document.getElementById("socGo").onclick = () => {
                const a = document.getElementById("mcSubj").value.trim() || FL_I18N.L("SOCIAL_ACCOUNTS_HEY"),
                  o = document.getElementById("mcBody").value.trim();
                if (!o) return;
                r();
                const i = mailTo(e.addr, `${n.first} ${n.last}`.trim(), a, "", s, !0);
                i &&
                  ((i.ai = { role: n.kind, ref: { kind: n.kind, first: n.first, last: n.last } }),
                  (i.unread = !1),
                  (i.mine = !0),
                  say(FL_I18N.L("MAIL_REPLY_I_EMAILED_MY", { TO_LOWER_CASE: n.label.toLowerCase(), FIRST: n.first })),
                  mailThread(e, i, t),
                  F(e, i, t, o),
                  de());
              }),
              evWrap.classList.add("open");
          }, 60),
      });
    });
})();
