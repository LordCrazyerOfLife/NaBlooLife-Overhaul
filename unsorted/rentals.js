/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `emoji/${e}.png`,
    t = (e) => `rent/${e}.png`,
    a = {
      Airbnb: { fee: 0.03, pull: 1 },
      Vrbo: { fee: 0.05, pull: 0.85 },
      "Booking.com": { fee: 0.15, pull: 1.1 },
    },
    n = { "Entire home": 1, "Private room": 0.55, "Shared room": 0.35 },
    o = [
      ["wifi", "Wi-Fi"],
      ["tv", "TV"],
      ["ac", FL_I18N.L("RENTALS_AIR_CONDITIONING")],
      ["kitchen", FL_I18N.L("KID_EVENTS_KITCHEN")],
      ["washer", FL_I18N.L("RENTALS_WASHER")],
      ["parking", FL_I18N.L("RENTALS_FREE_PARKING")],
      ["pool", FL_I18N.L("JOBS_POOL")],
      ["hottub", FL_I18N.L("RENTALS_HOT_TUB")],
      ["petok", FL_I18N.L("RENTALS_PET_FRIENDLY")],
    ],
    r = [
      [e("1f4f1"), ["wifi", "tv", "ac"]],
      [e("1f374"), ["kitchen", "washer", "parking"]],
      [e("1f30a"), ["pool", "hottub", "petok"]],
    ],
    s = () => PRICE_LVL[state.country] || 1,
    i = (e) => usd(Math.round(e)),
    l = (e) => `${Math.round(100 * e)}%`,
    c = (e) => Math.max(Math.round(40 * s()), 5 * Math.round((45e-5 * homeValue(e)) / 5)),
    d = (e, t) => c(e) * n[t] * (1 + ((e.rental && e.rental.fame) || 0) / 150);
  const f = [
      [1, FL_I18N.L("RENTALS_GOOD_PRICE_PLENTY_OF_BOOKINGS"), "#2fa03b"],
      [1.3, FL_I18N.L("RENTALS_A_BIT_PRICEY_FEWER_BOOKINGS"), "#f5a01f"],
      [2, FL_I18N.L("RENTALS_TOO_HIGH_BOOKINGS_WILL_BE"), "#e0661c"],
      [1 / 0, FL_I18N.L("RENTALS_WAY_TOO_HIGH_NOBODY_WILL"), "#d32f2f"],
    ],
    h = (e) => 5 * Math.round(e / 5),
    p = { clean: [40, 0.15], petFee: [25, 0.08], extraFee: [15, 0.04] },
    g = (e, t) => Math.max(Math.round(p[e][0] * s()), h(t * p[e][1]));
  function u(e) {
    const t = e.rental || {};
    if (!e.rentDraft) {
      const a = t.price || c(e);
      Object.keys(p).forEach((e) => {
        (null != t[e] && t[e] !== Math.round(p[e][0] * s())) || (t[e] = g(e, a));
      });
    }
    return (e.rentDraft ||= {
      platform: t.platform || FL_I18N.L("INVEST_AIRBNB"),
      title: t.title || FL_I18N.L("RENTALS_COZY", { NAME: e.name }),
      space: t.space || FL_I18N.L("RENTALS_ENTIRE_HOME"),
      guests: t.guests || Math.min(16, 2 * (e.br || 2)),
      beds: t.beds || e.br || 2,
      desc: t.desc || FL_I18N.L("RENTALS_A_COZY_FOR_YOUR_NEXT", { TO_LOWER_CASE: e.name.toLowerCase() }),
      am: { ...(t.am || { wifi: !0, tv: !0, ac: !0, kitchen: !0, washer: !0, parking: !0 }) },
      price: t.price || c(e),
      weekend: t.weekend ?? 0.2,
      weekly: t.weekly ?? 0.1,
      monthly: t.monthly ?? 0.2,
      smart: !!t.smart,
      clean: t.clean ?? Math.round(40 * s()),
      petFee: t.petFee ?? Math.round(25 * s()),
      extraFee: t.extraFee ?? Math.round(15 * s()),
      open: t.open || FL_I18N.L("RENTALS_ALL_YEAR"),
      minN: t.minN || 2,
      maxN: t.maxN || 30,
      notice: t.notice || "1 day",
      instant: !!t.instant,
      pets: t.pets ?? !0,
      smoking: !!t.smoking,
      parties: !!t.parties,
      checkin: t.checkin || FL_I18N.L("RENTALS_3_00_PM_10_00"),
      checkout: t.checkout || "11:00 AM",
      cancel: t.cancel || FL_I18N.L("RENTALS_FLEXIBLE"),
      rules: t.rules || "",
    });
  }
  const m = {
      5: [
        FL_I18N.L("RENTALS_ABSOLUTELY_PERFECT_STAY_WOULD_BOOK"),
        FL_I18N.L("RENTALS_SPOTLESS_COZY_AND_EXACTLY_LIKE"),
        FL_I18N.L("RENTALS_BEST_RENTAL_WE_HAVE_EVER"),
        FL_I18N.L("RENTALS_THE_HOST_THOUGHT_OF_EVERYTHING"),
        FL_I18N.L("RENTALS_BEAUTIFUL_PLACE_GREAT_LOCATION_SUPER"),
        FL_I18N.L("RENTALS_WE_DID_NOT_WANT_TO"),
        FL_I18N.L("RENTALS_CLEAN_COMFY_AND_GREAT_VALUE"),
        FL_I18N.L("RENTALS_FELT_LIKE_HOME_THE_BEDS"),
        FL_I18N.L("RENTALS_OUR_KIDS_LOVED_IT_ALREADY"),
        FL_I18N.L("RENTALS_GORGEOUS_HOME_AND_A_SUPER"),
      ],
      4: [
        FL_I18N.L("RENTALS_GREAT_STAY_OVERALL_JUST_A"),
        FL_I18N.L("RENTALS_REALLY_NICE_PLACE_THE_WI"),
        FL_I18N.L("RENTALS_LOVELY_HOME_WOULD_STAY_AGAIN"),
        FL_I18N.L("RENTALS_COMFORTABLE_AND_CLEAN_CHECK_IN"),
        FL_I18N.L("RENTALS_GOOD_VALUE_FOR_THE_PRICE"),
        FL_I18N.L("RENTALS_NICE_PLACE_THOUGH_THE_SHOWER"),
        FL_I18N.L("RENTALS_PRETTY_MUCH_AS_DESCRIBED_ENJOYED"),
        FL_I18N.L("RENTALS_SOLID_STAY_MINOR_DUST_HERE"),
      ],
      3: [
        FL_I18N.L("RENTALS_IT_WAS_OKAY_NOT_AS"),
        FL_I18N.L("RENTALS_DECENT_BUT_A_BIT_OVERPRICED"),
        FL_I18N.L("RENTALS_THE_PLACE_NEEDS_SOME_UPDATING"),
        FL_I18N.L("RENTALS_FINE_FOR_A_NIGHT_OR"),
        FL_I18N.L("RENTALS_CLEAN_ENOUGH_BUT_THE_FURNITURE"),
        FL_I18N.L("RENTALS_MIXED_FEELINGS_SOME_THINGS_DID"),
        FL_I18N.L("RENTALS_AVERAGE_THE_NEIGHBORS_WERE_LOUD"),
      ],
      2: [
        FL_I18N.L("RENTALS_DISAPPOINTING_LOTS_OF_THINGS_WERE"),
        FL_I18N.L("RENTALS_WAY_OVERPRICED_FOR_WHAT_YOU"),
        FL_I18N.L("RENTALS_NOT_CLEAN_WHEN_WE_ARRIVED"),
        FL_I18N.L("RENTALS_SMELLED_WEIRD_AND_THE_AC"),
        FL_I18N.L("RENTALS_THE_PHOTOS_ARE_CLEARLY_OLD"),
        FL_I18N.L("RENTALS_WOULD_NOT_STAY_HERE_AGAIN"),
        FL_I18N.L("RENTALS_HOST_DID_NOT_RESPOND_WHEN"),
      ],
      1: [
        FL_I18N.L("RENTALS_ABSOLUTE_NIGHTMARE_DO_NOT_BOOK"),
        FL_I18N.L("RENTALS_FILTHY_BROKEN_AND_NOTHING_LIKE"),
        FL_I18N.L("RENTALS_WE_LEFT_AFTER_ONE_NIGHT"),
        FL_I18N.L("RENTALS_DANGEROUS_THINGS_WERE_FALLING_APART"),
        FL_I18N.L("RENTALS_WORST_RENTAL_I_HAVE_EVER"),
        FL_I18N.L("RENTALS_MOLD_BROKEN_FURNITURE_AND_A"),
      ],
    },
    y = [
      FL_I18N.L("RENTALS_STUFF_WAS_BROKEN_ALL_OVER"),
      FL_I18N.L("RENTALS_THE_LAST_GUESTS_CLEARLY_WRECKED"),
      FL_I18N.L("RENTALS_HALF_THE_HOUSE_WAS_DAMAGED"),
      FL_I18N.L("RENTALS_THINGS_WERE_BROKEN_AND_THE"),
      FL_I18N.L("RENTALS_IT_LOOKED_LIKE_A_PARTY"),
    ],
    b = () => (state.rentStrikes ||= {}),
    k = (e) => (b()[e] || 0) >= 2,
    w = (e) => "★".repeat(e) + "☆".repeat(5 - e),
    $ = '<span class="stars">★</span>';
  function v(e, t, a) {
    const n = e.rental,
      o = chance(0.5) ? "m" : "f";
    (n.revs ||= []).unshift({ n: `${uname(o)} ${ulast()[0]}.`, s: t, t: a || any(m[t]), y: state.age }),
      (n.revs = n.revs.slice(0, 40)),
      (n.rating = ((e) =>
        e.revs && e.revs.length ? e.revs.reduce((e, t) => e + t.s, 0) / e.revs.length : null)(n));
  }
  function x(e) {
    const t = e.rental,
      a = d(e, t.space),
      n = t.smart ? 1.05 * a : t.price,
      r =
        4.75 -
        Math.max(0, 80 - e.cond) / 18 -
        1.5 * Math.max(0, n / a - 1.15) +
        0.02 * o.filter((e) => t.am[e[0]]).length -
        0.5 * (t.unfixed || 0) -
        (t.smoking ? 0.15 : 0);
    return Math.max(1, Math.min(5, Math.round(r + 2 * Math.random() - 1.2)));
  }
  const M = "#f3c13a",
    S = [
      "actor",
      FL_I18N.L("ROYALTY_AND_POP_STAR"),
      "rapper",
      "influencer",
      FL_I18N.L("CRIME_AND_PRO_ATHLETE"),
      FL_I18N.L("RENTALS_REALITY_TV_STAR"),
      "YouTuber",
      "supermodel",
    ],
    L = (e) => /castle|palace|chateau/i.test(e.name || "") || homeValue(e) >= 25e5 * s(),
    T = (e, t) =>
      `<div class="ev-bars nb"><b>${e}</b><i><u style="width:${Math.max(3, t)}%;background:${M}"></u></i></div>`,
    C = (e) => !(!e.rental || !e.rental.famous);
  function A(e) {
    C(e) &&
      (sList.querySelectorAll(".row, .sec, .rt-step").forEach((e) => e.classList.add("rt-fame")),
      sList.insertAdjacentHTML("afterbegin", `<div class="rt-fame-banner">${FL_I18N.L("RENTALS_FAMOUS_LISTING_2", { VALUE: $, VALUE_2: $ })}</div>`));
  }
  function F(e) {
    const t = e.rental;
    t.famous ||
      ((t.famous = !0),
      (t.fame = Math.max(t.fame || 0, rint(55, 70))),
      I(e, rint(8, 14)),
      say(FL_I18N.L("RENTALS_MY_BECAME_ONE_OF_THE", { TO_LOWER_CASE: e.name.toLowerCase(), PLATFORM: t.platform })),
      queuePopup(() => {
        jCard({
          tag: FL_I18N.L("SETUP_AND_FAME"),
          iconSrc: "bball/famous.png",
          title: FL_I18N.L("RENTALS_FAMOUS_LISTING"),
          bars: [
            [FL_I18N.L("RENTALS_LISTING_FAME"), t.fame, M],
            [FL_I18N.L("RENTALS_YOUR_FAME"), state.art.fame, M],
          ],
          lead: FL_I18N.L("RENTALS_AFTER_A_YEAR_ON_IS", { PLATFORM: t.platform, TITLE: t.title, TO_LOWER_CASE: e.name.toLowerCase() }),
          ok: () => {
            renderStats(),
              screen.classList.contains("open") && state.props.includes(e) && openPropertyScreen(e);
          },
        }),
          P(e);
      }));
  }
  function N(e) {
    const t = e.rental;
    t &&
      t.listed &&
      L(e) &&
      (null == t.fame && (t.fame = rint(20, 35)), !t.famous && (t.years || 0) >= 1 && F(e));
  }
  function P(e) {
    if (!C(e)) return;
    const t = ev.querySelector(".jcw");
    t &&
      (t.classList.add("rt-fame-card"),
      t.insertAdjacentHTML("afterbegin", '<img class="rt-sash" src="ui/sash-famous.png" alt="Famous">'));
  }
  function I(e, t) {
    const a = state.art;
    if (!a || t <= 0) return;
    const n = !a.fameOn;
    (a.fameOn = !0),
      (a.fame = clamp((a.fame || 0) + t)),
      renderStats(),
      n &&
        (say(FL_I18N.L("RENTALS_MY_ON_WENT_VIRAL_AND", { TO_LOWER_CASE: e.name.toLowerCase(), PLATFORM: e.rental.platform })),
        queuePopup(() =>
          jCard({
            tag: FL_I18N.L("SETUP_AND_FAME"),
            iconSrc: "bball/famous.png",
            title: FL_I18N.L("FAMILY_TREE_FAMOUS"),
            bars: [[FL_I18N.L("SETUP_AND_FAME"), a.fame, M]],
            ok: () => renderStats(),
            lead: `${FL_I18N.L("RENTALS_WENT_VIRAL_EVERYONE_WANTS_TO", { TITLE: e.rental.title, TO_LOWER_CASE: e.name.toLowerCase() })}<br><br>${FL_I18N.L("RENTALS_YOU_RE_FAMOUS")}`,
          }),
        ));
  }
  const j = (e, t, a, n, o = DOTS) =>
      `<div class="row sm" data-r="${e}"><img src="${t}"><div class="t"><b>${a}</b><span>${n}</span></div>${o}</div>`,
    R = (e) => `<div class="sec">${e}</div>`;
  function E(e, t, a, n, o, r) {
    (sTitle.textContent = a),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () =>
        1 === t ? (delete e.rentDraft, openPropertyScreen(e)) : [null, B, O][t - 1](e)),
      (sList.innerHTML =
        `<div class="rt-step">${t} of 3 • ${[FL_I18N.L("RENTALS_LISTING_DETAILS"), FL_I18N.L("RENTALS_PRICE_FEES"), FL_I18N.L("RENTALS_RULES_AVAILABILITY")][t - 1]}</div>` +
        n +
        `<div class="rt-foot"><button class="rt-next" data-next>${o}</button></div>`),
      (sList.scrollTop = 0),
      (sList.querySelector("[data-next]").onclick = () => {
        play("choice"), { 1: O, 2: q, 3: H }[t](e);
      }),
      r && r(),
      A(e),
      screen.classList.add("open");
  }
  const W = (e, t, a, n, o, r, s) =>
    jCard({
      tag: FL_I18N.L("RENTALS_RENT_OUT"),
      iconSrc: t,
      title: e,
      lead: a,
      close: s,
      choices: n.map((e) => [
        `${e}${e === o ? " ✓" : ""}`,
        () => {
          r(e), s();
        },
      ]),
    });
  function D(e, t, a, n, o, r) {
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw"><div class="jm-x" id="rtX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("RENTALS_RENT_OUT")}</div>
      <h4><img src="${t}" alt=""><span>${e}</span></h4><label class="hr-lab">${a}</label>
      <input class="pet-name-in" id="rtIn" maxlength="60" value="${String(n).replace(/"/g, "&quot;")}"><button class="jm-apply ev-btn" id="rtGo">${FL_I18N.L("BANKING_AND_SAVE")}</button></div>`),
      (ev.style.overflow = "visible");
    const s = () => {
      evWrap.classList.remove("open"), (ev.style.overflow = "");
    };
    (document.getElementById("rtX").onclick = () => {
      s(), r();
    }),
      (document.getElementById("rtGo").onclick = () => {
        const e = document
          .getElementById("rtIn")
          .value.replace(/[<>"&]/g, "")
          .trim();
        s(), e && o(e), r();
      }),
      evWrap.classList.add("open");
  }
  function B(s) {
    const i = u(s),
      l = () => B(s);
    E(
      s,
      1,
      FL_I18N.L("RENTALS_RENT_OUT_2"),
      R(FL_I18N.L("RENTALS_YOUR_PROPERTY")) +
        `<div class="row sm"><img src="houses/${s.sprite}.png"><div class="t"><b>${s.title || s.name}</b><span>${FL_I18N.L("RENTALS_BEDROOMS_BATHROOMS", { BR: s.br, BA: s.ba, VALUE: L(s) ? FL_I18N.L("RENTALS_ICONIC_LISTING", { VALUE: $ }) : "" })}</span></div></div>` +
        j("platform", e("1f310"), FL_I18N.L("RENTALS_PLATFORM"), i.platform) +
        R(FL_I18N.L("RENTALS_LISTING_DETAILS")) +
        j("title", e("1f4dd"), FL_I18N.L("RENTALS_LISTING_TITLE"), i.title) +
        j("space", e("1f6cf-fe0f"), FL_I18N.L("RENTALS_SPACE_TYPE"), i.space) +
        j("cap", e("1f465"), FL_I18N.L("ERA_ACTIVITIES_CAPACITY"), FL_I18N.L("RENTALS_GUESTS_BEDS", { GUESTS: i.guests, BEDS: i.beds })) +
        j("desc", t("scroll"), FL_I18N.L("RENTALS_DESCRIPTION"), i.desc) +
        R(FL_I18N.L("ROYALTY_AND_AMENITIES")) +
        r
          .map(
            ([e, t]) =>
              `<div class="row sm rt-am"><img src="${e}"><div class="t">${t.map((e) => `<label data-am="${e}">${o.find((t) => t[0] === e)[1]}<i class="rt-ck${i.am[e] ? " on" : ""}"></i></label>`).join("")}</div></div>`,
          )
          .join(""),
      FL_I18N.L("RENTALS_NEXT_PRICING"),
      () => {
        const o = {
          platform: () =>
            W(
              FL_I18N.L("RENTALS_PLATFORM"),
              e("1f310"),
              `${FL_I18N.L("RENTALS_WHERE_DO_YOU_WANT_TO")}<br><br>${FL_I18N.L("RENTALS_AIRBNB_TAKES_3_VRBO_5")}`,
              Object.keys(a).map((e) => (k(e) ? FL_I18N.L("RENTALS_BANNED", { E: e }) : e)),
              i.platform,
              (e) => {
                if (/banned/.test(e))
                  return notice(
                    FL_I18N.L("RENTALS_BANNED_2"),
                    FL_I18N.L("RENTALS_BANNED_YOU_FROM_HOSTING_AFTER", { REPLACE: e.replace(" (banned)", "") }),
                    null,
                    !0,
                  );
                i.platform = e;
              },
              l,
            ),
          title: () => D(FL_I18N.L("RENTALS_LISTING_TITLE"), e("1f4dd"), FL_I18N.L("RENTALS_TITLE"), i.title, (e) => (i.title = e), l),
          space: () =>
            W(
              FL_I18N.L("RENTALS_SPACE_TYPE"),
              e("1f6cf-fe0f"),
              FL_I18N.L("RENTALS_WHAT_WILL_GUESTS_HAVE_TO"),
              Object.keys(n),
              i.space,
              (e) => (i.space = e),
              l,
            ),
          cap: () =>
            W(
              FL_I18N.L("ERA_ACTIVITIES_CAPACITY"),
              e("1f465"),
              FL_I18N.L("RENTALS_HOW_MANY_GUESTS_CAN_STAY"),
              [2, 4, 6, 8, 10, 12, 16]
                .filter((e) => e <= Math.max(2, 3 * (s.br || 1)))
                .map((e) => FL_I18N.L("RENTALS_GUESTS", { E: e })),
              FL_I18N.L("RENTALS_GUESTS_2", { GUESTS: i.guests }),
              (e) => {
                (i.guests = parseInt(e)), (i.beds = Math.max(1, Math.ceil(i.guests / 2)));
              },
              l,
            ),
          desc: () => D(FL_I18N.L("RENTALS_DESCRIPTION"), t("scroll"), FL_I18N.L("RENTALS_DESCRIPTION_2"), i.desc, (e) => (i.desc = e), l),
        };
        sList.querySelectorAll("[data-r]").forEach(
          (e) =>
            (e.onclick = () => {
              play("choice"), o[e.dataset.r] && o[e.dataset.r]();
            }),
        ),
          sList.querySelectorAll("[data-am]").forEach(
            (e) =>
              (e.onclick = () => {
                play("choice"), (i.am[e.dataset.am] = !i.am[e.dataset.am]), l();
              }),
          );
      },
    );
  }
  function O(n) {
    const o = u(n),
      r = () => O(n),
      s = c(n),
      p = d(n, o.space),
      m = Math.max(5, 5 * Math.round(s / 30 / 5)),
      y = Math.round(o.price * (1 + o.weekend)),
      b = o.price + 2 * y + o.clean,
      k = a[o.platform].fee,
      w = Math.round(b * k),
      [, $, v] = o.smart
        ? [0, FL_I18N.L("RENTALS_SMART_PRICING_KEEPS_YOU_AT"), "#2fa03b"]
        : ((x = o.price / p), f.find(([e]) => x <= e));
    var x;
    E(
      n,
      2,
      FL_I18N.L("RENTALS_NIGHTLY_PRICING"),
      `<div class="rt-price"><b>${FL_I18N.L("RENTALS_ASKING_PRICE_PER_NIGHT")}</b><div class="rt-pr"><button data-pm="-">−</button><span>${i(o.price)}</span><button data-pm="+">+</button></div>
        <small>${FL_I18N.L("RENTALS_PER_NIGHT_SIMILAR_LISTINGS_GO", { I: i(p) })}</small><em class="rt-demand" style="color:${v}">${$}</em></div>` +
        R(FL_I18N.L("RENTALS_RATES_DISCOUNTS")) +
        j("weekend", t("calendar"), FL_I18N.L("RENTALS_WEEKEND_RATE"), FL_I18N.L("RENTALS_NIGHT", { I: i(o.price * (1 + o.weekend)) })) +
        j("weekly", e("1f4af"), FL_I18N.L("RENTALS_WEEKLY_DISCOUNT"), l(o.weekly)) +
        j("monthly", t("calendarflip"), FL_I18N.L("RENTALS_MONTHLY_DISCOUNT"), l(o.monthly)) +
        j(
          "smart",
          e("1f4ca"),
          FL_I18N.L("RENTALS_SMART_PRICING"),
          o.smart ? "On" : FL_I18N.L("INVEST_OFF"),
          `<i class="rt-sw${o.smart ? " on" : ""}"></i>`,
        ) +
        R(FL_I18N.L("RENTALS_ADDITIONAL_FEES")) +
        j("clean", t("broom"), FL_I18N.L("RENTALS_CLEANING_FEE"), FL_I18N.L("RENTALS_STAY", { I: i(o.clean) })) +
        j("petfee", e("1f43e"), FL_I18N.L("RENTALS_PET_FEE"), FL_I18N.L("RENTALS_STAY", { I: i(o.petFee) })) +
        j("extra", e("1f465"), FL_I18N.L("RENTALS_EXTRA_GUEST_FEE"), FL_I18N.L("RENTALS_NIGHT_AFTER_2_GUESTS", { I: i(o.extraFee) })) +
        R(FL_I18N.L("RENTALS_EXAMPLE_BOOKING")) +
        `<div class="rt-ex"><p><span>1 weeknight × ${i(o.price)}</span><span>${i(o.price)}</span></p><p><span>${FL_I18N.L("RENTALS_2_WEEKEND_NIGHTS", { I: i(y) })}</span><span>${i(2 * y)}</span></p>
        <p><span>${FL_I18N.L("RENTALS_CLEANING_FEE")}</span><span>${i(o.clean)}</span></p><p class="t"><span>${FL_I18N.L("RENTALS_GUEST_PAYS_BEFORE_TAXES")}</span><span>${i(b)}</span></p>
        <p class="fee"><span>${FL_I18N.L("RENTALS_FEE", { PLATFORM: o.platform, L: l(k) })}</span><span>−${i(w)}</span></p><p class="earn"><span>${FL_I18N.L("RENTALS_YOU_EARN")}</span><span>${i(b - w)}</span></p>
        <small>${FL_I18N.L("RENTALS_EXAMPLE_A_3_NIGHT_WEEKEND")}</small></div>`,
      FL_I18N.L("RENTALS_NEXT_BOOKING_SETTINGS"),
      () => {
        sList.querySelectorAll("[data-pm]").forEach(
          (e) =>
            (e.onclick = () => {
              play("choice"), (o.price = Math.max(m, o.price + ("+" === e.dataset.pm ? m : -m))), r();
            }),
        );
        const a = (e) => [...new Set([0, 0.25, 0.5, 1, 1.5, 2, 3].map((t) => i(h(g(e, o.price) * t))))],
          n = {
            weekend: () =>
              W(
                FL_I18N.L("RENTALS_WEEKEND_RATE"),
                t("calendar"),
                FL_I18N.L("RENTALS_HOW_MUCH_EXTRA_ON_FRIDAY"),
                ["+0%", "+10%", "+20%", "+30%", "+50%"],
                `+${Math.round(100 * o.weekend)}%`,
                (e) => (o.weekend = parseInt(e) / 100),
                r,
              ),
            weekly: () =>
              W(
                FL_I18N.L("RENTALS_WEEKLY_DISCOUNT"),
                e("1f4af"),
                FL_I18N.L("RENTALS_DISCOUNT_FOR_STAYS_OF_7"),
                ["0%", "5%", "10%", "15%", "20%"],
                l(o.weekly),
                (e) => (o.weekly = parseInt(e) / 100),
                r,
              ),
            monthly: () =>
              W(
                FL_I18N.L("RENTALS_MONTHLY_DISCOUNT"),
                t("calendarflip"),
                FL_I18N.L("RENTALS_DISCOUNT_FOR_STAYS_OF_28"),
                ["0%", "10%", "20%", "30%", "40%"],
                l(o.monthly),
                (e) => (o.monthly = parseInt(e) / 100),
                r,
              ),
            smart: () => {
              (o.smart = !o.smart), r();
            },
            clean: () =>
              W(
                FL_I18N.L("RENTALS_CLEANING_FEE"),
                t("broom"),
                FL_I18N.L("RENTALS_CHARGED_ONCE_PER_STAY"),
                a("clean"),
                i(o.clean),
                (e) => (o.clean = +e.replace(/[^\d]/g, "")),
                r,
              ),
            petfee: () =>
              W(
                FL_I18N.L("RENTALS_PET_FEE"),
                e("1f43e"),
                FL_I18N.L("RENTALS_CHARGED_ONCE_PER_STAY_WITH"),
                a("petFee"),
                i(o.petFee),
                (e) => (o.petFee = +e.replace(/[^\d]/g, "")),
                r,
              ),
            extra: () =>
              W(
                FL_I18N.L("RENTALS_EXTRA_GUEST_FEE"),
                e("1f465"),
                FL_I18N.L("RENTALS_PER_NIGHT_FOR_EACH_GUEST"),
                a("extraFee"),
                i(o.extraFee),
                (e) => (o.extraFee = +e.replace(/[^\d]/g, "")),
                r,
              ),
          };
        sList.querySelectorAll("[data-r]").forEach(
          (e) =>
            (e.onclick = () => {
              play("choice"), n[e.dataset.r]();
            }),
        );
      },
    );
  }
  function q(a) {
    const n = u(a),
      o = () => q(a),
      r = (e) => (e ? FL_I18N.L("RENTALS_ALLOWED") : FL_I18N.L("BANKING_AND_NOT_ALLOWED"));
    E(
      a,
      3,
      FL_I18N.L("RENTALS_BOOKING_SETTINGS"),
      R(FL_I18N.L("RENTALS_AVAILABILITY")) +
        j("open", t("calendar"), FL_I18N.L("RENTALS_OPEN_DATES"), n.open) +
        j(
          "stay",
          t("calendarflip"),
          FL_I18N.L("RENTALS_LENGTH_OF_STAY"),
          FL_I18N.L("RENTALS_NIGHT_MIN_NIGHTS_MAX", { MIN_N: n.minN, VALUE: n.minN > 1 ? "s" : "", MAX_N: n.maxN }),
        ) +
        j("notice", e("23f0"), FL_I18N.L("RENTALS_ADVANCE_NOTICE"), n.notice) +
        R(FL_I18N.L("RENTALS_GUEST_PREFERENCES")) +
        j("type", e("1f465"), FL_I18N.L("RENTALS_BOOKING_TYPE"), n.instant ? FL_I18N.L("RENTALS_INSTANT_BOOK") : FL_I18N.L("RENTALS_REQUEST_TO_BOOK")) +
        j("pets", e("1f43e"), FL_I18N.L("RELATIONSHIPS_AND_PETS"), r(n.pets)) +
        j("smoke", e("1f6ac"), FL_I18N.L("RENTALS_SMOKING"), r(n.smoking)) +
        j("party", e("1f389"), FL_I18N.L("RENTALS_PARTIES_EVENTS"), r(n.parties)) +
        R(FL_I18N.L("RENTALS_STAY_DETAILS")) +
        j("in", t("key"), "Check-in", n.checkin) +
        j("out", t("key"), "Check-out", n.checkout) +
        j("cancel", e("1f4cb"), FL_I18N.L("RENTALS_CANCELLATION"), n.cancel) +
        j("rules", t("scroll"), FL_I18N.L("RENTALS_HOUSE_RULES"), n.rules || FL_I18N.L("RENTALS_ADD_GUEST_INSTRUCTIONS")) +
        `<div class="rt-sum"><img src="houses/${a.sprite}.png"><div><b>${n.title} on ${n.platform}</b><span>${FL_I18N.L("RENTALS_NIGHT_GUESTS", { I: i(n.price), GUESTS: n.guests })}</span></div></div>`,
      a.rental && a.rental.listed ? FL_I18N.L("RENTALS_SAVE_CHANGES") : FL_I18N.L("RENTALS_PUBLISH_LISTING"),
      () => {
        const a = (e, t, a, s) =>
            W(e, t, a, [FL_I18N.L("RENTALS_ALLOWED"), FL_I18N.L("BANKING_AND_NOT_ALLOWED")], r(n[s]), (e) => (n[s] = "Allowed" === e), o),
          s = {
            open: () =>
              W(
                FL_I18N.L("RENTALS_OPEN_DATES"),
                t("calendar"),
                FL_I18N.L("RENTALS_WHEN_CAN_GUESTS_BOOK"),
                [FL_I18N.L("RENTALS_ALL_YEAR"), FL_I18N.L("RENTALS_SUMMER_ONLY"), FL_I18N.L("RENTALS_WEEKENDS_ONLY")],
                n.open,
                (e) => (n.open = e),
                o,
              ),
            stay: () =>
              W(
                FL_I18N.L("RENTALS_LENGTH_OF_STAY"),
                t("calendarflip"),
                FL_I18N.L("RENTALS_MINIMUM_NIGHTS_PER_STAY_SHORTER"),
                [FL_I18N.L("RENTALS_1_NIGHT_MIN"), FL_I18N.L("RENTALS_2_NIGHTS_MIN"), FL_I18N.L("RENTALS_3_NIGHTS_MIN"), FL_I18N.L("RENTALS_7_NIGHTS_MIN")],
                FL_I18N.L("RENTALS_NIGHT_MIN", { MIN_N: n.minN, VALUE: n.minN > 1 ? "s" : "" }),
                (e) => (n.minN = parseInt(e)),
                o,
              ),
            notice: () =>
              W(
                FL_I18N.L("RENTALS_ADVANCE_NOTICE"),
                e("23f0"),
                FL_I18N.L("RENTALS_HOW_MUCH_WARNING_DO_YOU"),
                [FL_I18N.L("RENTALS_SAME_DAY"), "1 day", "3 days", "7 days"],
                n.notice,
                (e) => (n.notice = e),
                o,
              ),
            type: () =>
              W(
                FL_I18N.L("RENTALS_BOOKING_TYPE"),
                e("1f465"),
                FL_I18N.L("RENTALS_INSTANT_BOOK_FILLS_UP_FASTER"),
                [FL_I18N.L("RENTALS_INSTANT_BOOK"), FL_I18N.L("RENTALS_REQUEST_TO_BOOK")],
                n.instant ? FL_I18N.L("RENTALS_INSTANT_BOOK") : FL_I18N.L("RENTALS_REQUEST_TO_BOOK"),
                (e) => (n.instant = "Instant book" === e),
                o,
              ),
            pets: () =>
              a(FL_I18N.L("RELATIONSHIPS_AND_PETS"), e("1f43e"), FL_I18N.L("RENTALS_ALLOWING_PETS_BRINGS_MORE_GUESTS"), "pets"),
            smoke: () =>
              a(FL_I18N.L("RENTALS_SMOKING"), e("1f6ac"), FL_I18N.L("RENTALS_SMOKERS_WILL_BOOK_BUT_THE"), "smoking"),
            party: () =>
              a(FL_I18N.L("RENTALS_PARTIES_EVENTS"), e("1f389"), FL_I18N.L("RENTALS_PARTY_GROUPS_PAY_WELL_AND"), "parties"),
            in: () =>
              W(
                "Check-in",
                t("key"),
                FL_I18N.L("RENTALS_WHEN_CAN_GUESTS_CHECK_IN"),
                [FL_I18N.L("RENTALS_12_00_PM_8_00"), FL_I18N.L("RENTALS_3_00_PM_10_00"), FL_I18N.L("RENTALS_4_00_PM_MIDNIGHT"), FL_I18N.L("RENTALS_FLEXIBLE")],
                n.checkin,
                (e) => (n.checkin = e),
                o,
              ),
            out: () =>
              W(
                "Check-out",
                t("key"),
                FL_I18N.L("RENTALS_WHEN_DO_GUESTS_NEED_TO"),
                ["10:00 AM", "11:00 AM", "12:00 PM"],
                n.checkout,
                (e) => (n.checkout = e),
                o,
              ),
            cancel: () =>
              W(
                FL_I18N.L("RENTALS_CANCELLATION"),
                e("1f4cb"),
                FL_I18N.L("RENTALS_FLEXIBLE_POLICIES_GET_MORE_BOOKINGS"),
                [FL_I18N.L("RENTALS_FLEXIBLE"), FL_I18N.L("MY_JOB_MODERATE"), FL_I18N.L("RENTALS_STRICT")],
                n.cancel,
                (e) => (n.cancel = e),
                o,
              ),
            rules: () =>
              D(
                FL_I18N.L("RENTALS_HOUSE_RULES"),
                t("scroll"),
                FL_I18N.L("RENTALS_INSTRUCTIONS_FOR_GUESTS"),
                n.rules || FL_I18N.L("RENTALS_NO_SHOES_ON_THE_CARPET"),
                (e) => (n.rules = e),
                o,
              ),
          };
        sList.querySelectorAll("[data-r]").forEach(
          (e) =>
            (e.onclick = () => {
              play("choice"), s[e.dataset.r]();
            }),
        );
      },
    );
  }
  function H(e) {
    const t = u(e),
      a = e.rental && e.rental.listed;
    if (k(t.platform))
      return notice(
        FL_I18N.L("RENTALS_BANNED_2"),
        FL_I18N.L("RENTALS_BANNED_YOU_FROM_HOSTING_AFTER_2", { PLATFORM: t.platform }),
        () => B(e),
        !0,
      );
    const n = !a;
    (e.rental = {
      ...(e.rental || { earned: 0, years: 0 }),
      ...t,
      listed: !0,
      delisted: null,
      since: a ? e.rental.since : state.age,
      ...(n ? { revs: [], rating: null, unfixed: 0 } : {}),
    }),
      delete e.rentDraft,
      delete e.rental.estCache,
      e.forSale && (e.forSale = null);
    const o = n && L(e);
    o && (e.rental.fame = Math.max(e.rental.fame || 0, rint(20, 35))),
      say(
        a
          ? FL_I18N.L("RENTALS_I_UPDATED_MY_RENTAL_LISTING", { TO_LOWER_CASE: e.name.toLowerCase(), PLATFORM: t.platform })
          : FL_I18N.L("RENTALS_I_LISTED_MY_ON_FOR", { TO_LOWER_CASE: e.name.toLowerCase(), PLATFORM: t.platform, I: i(t.price) }),
      ),
      notice(
        a ? FL_I18N.L("RENTALS_LISTING_UPDATED") : FL_I18N.L("RENTALS_LISTING_PUBLISHED"),
        a
          ? FL_I18N.L("RENTALS_YOUR_CHANGES_TO_ARE_LIVE", { TITLE: t.title })
          : `${FL_I18N.L("RENTALS_IS_NOW_LIVE_ON", { TITLE: t.title, PLATFORM: t.platform })}<br><br>` +
              (o
                ? FL_I18N.L("RENTALS_PEOPLE_ARE_ALREADY_SHARING_YOUR", { TO_LOWER_CASE: e.name.toLowerCase() })
                : FL_I18N.L("RENTALS_YOU_LL_EARN_MONEY_FROM")),
        () => openPropertyScreen(e),
        !0,
        o ? T(FL_I18N.L("RENTALS_LISTING_FAME"), e.rental.fame) : "",
      ),
      o && I(e, rint(4, 8));
  }
  function Y(e) {
    const t = e.rental;
    if (!t || !t.listed) return delete e.rentDraft, B(e);
    N(e),
      jCard({
        tag: FL_I18N.L("RENTALS_RENTAL"),
        iconSrc: `houses/${e.sprite}.png`,
        title: t.title,
        close: () => openPropertyScreen(e),
        lead: FL_I18N.L("RENTALS_SINCE_AGE", { VALUE: null != t.fame ? (t.famous ? FL_I18N.L("RENTALS_A_FAMOUS") : FL_I18N.L("RENTALS_AN_ICONIC")) + " listing on" : FL_I18N.L("RENTALS_LISTED_ON"), PLATFORM: t.platform, SINCE: t.since }),
        bars: null != t.fame ? [[FL_I18N.L("RENTALS_LISTING_FAME"), t.fame, M]] : [],
        rows: [
          [FL_I18N.L("RENTALS_NIGHTLY_PRICE"), i(t.price)],
          [
            FL_I18N.L("RENTALS_RATING"),
            null != t.rating ? FL_I18N.L("RENTALS_REVIEWS", { TO_FIXED: t.rating.toFixed(1), VALUE: $, LENGTH: t.revs.length }) : FL_I18N.L("RENTALS_NO_REVIEWS_YET"),
          ],
          [
            FL_I18N.L("RENTALS_LAST_YEAR"),
            null != t.lastNights
              ? FL_I18N.L("RENTALS_NIGHTS_BOOKED_EARNED", { LAST_NIGHTS: t.lastNights, I: i(t.lastNet || 0) })
              : FL_I18N.L("RENTALS_NO_BOOKINGS_YET"),
          ],
          [FL_I18N.L("RENTALS_TOTAL_EARNED"), i(t.earned || 0)],
          [FL_I18N.L("HOUSING_CARS_CONDITION"), `${e.cond}%`],
        ],
        choices: [
          ...(t.revs && t.revs.length ? [[FL_I18N.L("RENTALS_READ_REVIEWS"), () => G(e)]] : []),
          [
            FL_I18N.L("RENTALS_EDIT_LISTING"),
            () => {
              delete e.rentDraft, B(e);
            },
          ],
          [
            FL_I18N.L("RENTALS_STOP_RENTING"),
            () =>
              iosConfirm(FL_I18N.L("RENTALS_STOP_RENTING"), FL_I18N.L("RENTALS_TAKE_OFF", { TITLE: t.title, PLATFORM: t.platform }), () => {
                (t.listed = !1),
                  say(FL_I18N.L("RENTALS_I_TOOK_MY_OFF", { TO_LOWER_CASE: e.name.toLowerCase(), PLATFORM: t.platform })),
                  openPropertyScreen(e);
              }),
          ],
        ],
      }),
      P(e);
  }
  function G(e) {
    const t = e.rental,
      a = t.revs || [],
      n = (e) => a.filter((t) => t.s === e).length;
    (sTitle.textContent = FL_I18N.L("RENTALS_REVIEWS_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => openPropertyScreen(e)),
      (sList.innerHTML =
        `<div class="rv-top"><b>${null != t.rating ? t.rating.toFixed(1) : "–"}</b><span class="stars">${w(Math.round(t.rating || 0))}</span>
        <small>${FL_I18N.L("RENTALS_REVIEW_ON", { LENGTH: a.length, VALUE: 1 === a.length ? "" : "s", PLATFORM: t.platform, VALUE_2: null != t.rating && t.rating < 3.8 ? FL_I18N.L("RENTALS_BELOW_GETS_YOU_DELISTED", { TO_FIXED: (3.5).toFixed(1), VALUE: $ }) : "" })}</small>
        <div class="rv-dist">${[5, 4, 3, 2, 1].map((e) => `<p><span>${e} ${$}</span><i><u style="width:${a.length ? (n(e) / a.length) * 100 : 0}%"></u></i><span>${n(e)}</span></p>`).join("")}</div></div><div class="sec">${FL_I18N.L("RENTALS_GUEST_REVIEWS")}</div>` +
        a
          .map(
            (e) =>
              `<div class="row sm rv"><div class="t"><b>${e.n} <em class="stars">${w(e.s)}</em></b><span>${e.t}</span><small>${FL_I18N.L("RENTALS_AGE", { Y: e.y })}</small></div></div>`,
          )
          .join("")),
      A(e),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function V(e) {
    const t = window.BitLifeTaxEngine;
    if (!t || e <= 0) return { tax: 0, incomeTax: 0, regional: 0, regionalName: null, effective: 0 };
    const a = (state.family || []).filter((e) => "child" === e.kind && !e.dead && relAge(e) < 17).length,
      n = { country: state.country, usState: t.stateFor(state.city), kids: a },
      o = ("function" == typeof taxJobs ? taxJobs() : []).map((e) => ({
        title: e.title,
        annualSalary: e.annualSalary,
        months: e.months,
        payType: e.payType,
      })),
      r = t.calculate({ ...n, jobs: o }),
      s = t.calculate({
        ...n,
        jobs: [...o, { title: FL_I18N.L("RENTALS_RENTAL_INCOME"), annualSalary: e, payType: "pension" }],
      }),
      i = Math.max(0, s.totalTax - r.totalTax);
    return {
      tax: i,
      incomeTax: Math.max(0, s.incomeTax - r.incomeTax),
      regional: Math.max(0, s.regionalTax - r.regionalTax),
      regionalName: s.regionalName && s.usState ? FL_I18N.L("SALON_SURGERY_STATE_TAX", { US_STATE: s.usState }) : s.regionalName,
      effective: i / e,
    };
  }
  function z(e) {
    const t = e.rental;
    if (null != t.lastNet) return { net: t.lastNet, nights: t.lastNights, fee: t.lastFee || 0, est: !1 };
    if (t.estCache && t.estCache.age === state.age) return t.estCache;
    let a = 0,
      n = 0,
      o = 0;
    for (let t = 0; t < 30; t++) {
      const t = _(e);
      (a += t.net), (n += t.nights), (o += t.fee);
    }
    return (t.estCache = {
      net: Math.round(a / 30),
      nights: Math.round(n / 30),
      fee: Math.round(o / 30),
      est: !0,
      age: state.age,
    });
  }
  function K(t) {
    const a = t.rental,
      n = z(t),
      o = V(n.net),
      r = (a.taxHist || []).slice(-5).reverse();
    jCard({
      tag: FL_I18N.L("RENTALS_RENTAL"),
      iconSrc: e("1f9fe"),
      title: FL_I18N.L("SPEND_EVENTS_TAXES"),
      close: () => propertyCard(t, !0),
      lead:
        FL_I18N.L("RENTALS_ESTIMATED_YEARLY_TAXES_ON_YOUR", { COUNTRIES: (COUNTRIES[state.country] || [FL_I18N.L("WAR_AND_YOUR_COUNTRY")])[0] }) +
        (r.length
          ? `<br><br><b>${FL_I18N.L("SALON_SURGERY_PAST_YEARS")}</b><br>${r.map((e) => FL_I18N.L("RENTALS_AGE_EARNED_PAID_KEPT", { AGE: e.age, I: i(e.gross), I_2: i(e.tax), I_3: i(e.net) })).join("<br>")}`
          : ""),
      rows: [
        [FL_I18N.L("RENTALS_RENTAL_INCOME_2"), i(n.net)],
        [FL_I18N.L("SALON_SURGERY_INCOME_TAX"), `-${i(o.incomeTax)}`],
        ...(o.regional ? [[o.regionalName || FL_I18N.L("RENTALS_REGIONAL_TAX"), `-${i(o.regional)}`]] : []),
        ["Take-Home", `<b>${i(n.net - o.tax)}</b>`],
        [FL_I18N.L("SALON_SURGERY_EFFECTIVE_TAX_RATE"), `${(100 * o.effective).toFixed(1)}%`],
      ],
    }),
      P(t);
  }
  function _(e) {
    const t = e.rental,
      n = d(e, t.space),
      r = t.smart ? Math.round(1.05 * n) : t.price,
      s =
        (i = r / n) <= 1
          ? Math.min(1.35, i ** -0.8)
          : i <= 1.3
            ? 1 - 2 * (i - 1)
            : i <= 2
              ? 0.01 + 0.39 * ((2 - i) / 0.7) ** 1.7
              : 0;
    var i;
    const l = o.filter((e) => t.am[e[0]]).length;
    let c =
      0.42 *
      s *
      a[t.platform].pull *
      (1 + 0.025 * l) *
      (t.instant ? 1.12 : 1) *
      { Flexible: 1.08, Moderate: 1, Strict: 0.88 }[t.cancel] *
      (t.pets ? 1.06 : 1) *
      (t.parties ? 1.1 : 1) *
      (t.smoking ? 1.03 : 1) *
      { "Same day": 1.06, "1 day": 1, "3 days": 0.95, "7 days": 0.88 }[t.notice] *
      (t.minN >= 7 ? 0.7 : t.minN >= 3 ? 0.9 : 1) *
      ((t.rating ?? 4.6) / 5) ** 2 *
      (0.5 + e.cond / 200) *
      (t.smart ? 1.05 : 1) *
      (1 + (t.fame || 0) / 120);
    c = Math.max(0, Math.min(t.famous ? 0.93 : 0.85, c * (0.85 + 0.3 * Math.random())));
    const f = Math.round(365 * { "All year": 1, "Summer only": 0.26, "Weekends only": 0.3 }[t.open] * c),
      h = Math.max(t.minN, 3),
      p = Math.max(f ? 1 : 0, Math.round(f / h)),
      g = "Weekends only" === t.open ? 1 : 2 / 7,
      u = h >= 28 ? t.monthly : h >= 7 ? t.weekly : 0,
      m =
        f * r * (1 + g * t.weekend) * (1 - u) +
        p * (t.clean + (t.pets ? 0.3 * t.petFee : 0)) +
        f * Math.max(0, t.guests - 2) * 0.3 * t.extraFee;
    return {
      nights: f,
      stays: p,
      net: Math.round(m * (1 - a[t.platform].fee)),
      fee: Math.round(m * a[t.platform].fee),
    };
  }
  document.getElementById("ageBtn").addEventListener("click", () =>
    setTimeout(() => {
      if ("1800s" !== state.era && !state.dead && !state.prison)
        for (const e of state.props || []) {
          const t = e.rental;
          if (!t || !t.listed) continue;
          N(e);
          const a = _(e);
          (t.lastNights = a.nights),
            (t.lastNet = a.net),
            (t.lastFee = a.fee),
            (t.earned = (t.earned || 0) + a.net),
            (t.years = (t.years || 0) + 1);
          const n = V(a.net),
            o = a.net - n.tax;
          (t.lastTax = n.tax),
            a.net &&
              ((t.taxHist ||= []).push({ age: state.age, gross: a.net, tax: n.tax, net: o }),
              t.taxHist.length > 60 && t.taxHist.shift());
          const r = a.stays ? Math.min(8, Math.max(1, Math.round(0.12 * a.stays))) : 0;
          for (let a = 0; a < r; a++) {
            const a = x(e);
            v(e, a, t.unfixed && a <= 2 && chance(0.5) ? any(y) : null);
          }
          (t.unfixed = e.cond >= 85 ? 0 : Math.max(0, (t.unfixed || 0) - 1)),
            (e.cond = Math.max(0, e.cond - Math.round(a.stays / 25)));
          const s = (t.revs || [])[0];
          (state.money += o),
            renderStats(),
            say(
              a.nights
                ? FL_I18N.L("RENTALS_MY_WAS_BOOKED_FOR_NIGHTS", { TO_LOWER_CASE: e.name.toLowerCase(), NIGHTS: a.nights, PLATFORM: t.platform, I: i(a.net), VALUE: n.tax ? FL_I18N.L("RENTALS_AND_I_PAID_IN_TAXES", { I: i(n.tax) }) : "" })
                : FL_I18N.L("RENTALS_NOBODY_BOOKED_MY_ON_THIS", { TO_LOWER_CASE: e.name.toLowerCase(), PLATFORM: t.platform }),
            );
          const l = t.rating;
          let c = null;
          if (null != t.fame && a.stays) {
            const a = null == l || l >= 4.5 ? rint(4, 9) : l >= 4 ? rint(1, 4) : -rint(3, 8);
            if (
              ((t.fame = clamp(t.fame + a)),
              I(e, Math.max(0, Math.round(a / 2)) + (t.famous ? 1 : 0)),
              t.famous || F(e),
              chance(t.fame / 250))
            ) {
              const a = chance(0.5) ? "m" : "f";
              (c = { name: `${uname(a)} ${ulast()}`, job: any(S) }),
                (t.fame = clamp(t.fame + rint(3, 8))),
                I(e, rint(1, 3)),
                say(FL_I18N.L("RENTALS_A_FAMOUS_STAYED_AT_MY", { NAME: c.name, JOB: c.job, TO_LOWER_CASE: e.name.toLowerCase() }));
            }
          }
          queuePopup(() =>
            notice(
              FL_I18N.L("RENTALS_RENTAL_INCOME"),
              (a.nights
                ? `${FL_I18N.L("RENTALS_WAS_BOOKED_FOR_NIGHTS_STAYS", { TITLE: t.title, NIGHTS: a.nights, STAYS: a.stays, PLATFORM: t.platform })}<br><br>${FL_I18N.L("RENTALS_YOU_EARNED_AFTER_IN_PLATFORM", { I: i(a.net), I_2: i(a.fee), L: n.tax ? FL_I18N.L("RENTALS_THEN_PAID_IN_TAXES_YOU", { I: i(n.tax), I_2: i(o) }) : "" })}`
                : !t.smart && t.price / d(e, t.space) > 2
                  ? FL_I18N.L("RENTALS_NOBODY_BOOKED_THIS_YEAR_AT", { TITLE: t.title, I: i(t.price), I_2: i(d(e, t.space)) })
                  : FL_I18N.L("RENTALS_NOBODY_BOOKED_THIS_YEAR_TRY", { TITLE: t.title })) +
                (s ? `<br><br>"${s.t}" – ${s.n}` : ""),
              null,
              !0,
              (null != l
                ? `<div class="ev-bars nb"><b>${FL_I18N.L("RENTALS_RATING_2", { TO_FIXED: l.toFixed(1) })}</b><i><u style="width:${20 * l}%;background:${l >= 4.5 ? "#2fa03b" : l >= 3.8 ? "#f5a01f" : "#d32f2f"}"></u></i></div>`
                : "") + (null != t.fame ? T(FL_I18N.L("RENTALS_LISTING_FAME"), t.fame) : ""),
            ),
          ),
            c &&
              queuePopup(() =>
                jCard({
                  tag: FL_I18N.L("SETUP_AND_FAME"),
                  iconSrc: "bball/famous.png",
                  title: FL_I18N.L("RENTALS_CELEBRITY_GUEST"),
                  bars: [[FL_I18N.L("RENTALS_LISTING_FAME"), t.fame, M]],
                  ok: () => {},
                  lead: `${FL_I18N.L("RENTALS_A_FAMOUS_STAYED_AT_AND", { NAME: c.name, JOB: c.job, TITLE: t.title })}<br><br>${FL_I18N.L("RENTALS_YOUR_IS_ALL_OVER_SOCIAL", { TO_LOWER_CASE: e.name.toLowerCase() })}`,
                }),
              );
          const f = Math.min(
            0.92,
            0.2 +
              a.stays / 90 +
              (t.parties ? 0.25 : 0) +
              (t.pets ? 0.08 : 0) +
              (t.smoking ? 0.07 : 0) +
              (t.instant ? 0.06 : 0) -
              ("Strict" === t.cancel ? 0.04 : 0),
          );
          let h = 0;
          for (; a.stays && h < 3 && chance(h ? 0.45 * f : f); ) h++, queuePopup(() => X(e));
          queuePopup(() => Q(e));
        }
    }, 120),
  );
  const J = (e, t, a, n, o = [3, 8]) => ({ ico: e, t: t, lo: a, hi: n, drop: o }),
    U = [
      J("1f6cb-fe0f", "{g} spilled red wine all over the white couch.", 300, 1400),
      J("1f6cb-fe0f", "{g}'s kids drew on the sofa with permanent marker.", 250, 1200),
      J("1f6cb-fe0f", "{g} broke a leg off the couch doing a backflip off it.", 200, 900),
      J("1f6cf-fe0f", "{g} broke the bed frame. Nobody wants to explain how.", 300, 1500),
      J("1f6cf-fe0f", "{g} left a huge mystery stain on the mattress.", 400, 1800),
      J("1f6cf-fe0f", "{g}'s dog chewed through the mattress.", 400, 1600),
      J("1f6aa", "{g} kicked the bathroom door off its hinges after getting locked in.", 150, 700),
      J("1f6aa", "{g} lost the keys, so they broke the back door to get in.", 300, 1200),
      J("1fa9f", "{g} broke a window throwing a football inside.", 200, 1e3),
      J("1fa9f", "A rock from {g}'s slingshot went straight through the bay window.", 400, 2200),
      J("1f6bd", "{g} flushed a whole roll of paper towels and flooded the bathroom.", 300, 2500, [5, 12]),
      J("1f6bd", "{g} cracked the toilet tank lid.", 120, 500),
      J("1f6bf", "{g} ripped the shower head clean off the wall.", 150, 700),
      J("1f6c1", "{g} let the bathtub overflow and it leaked into the ceiling below.", 800, 5e3, [8, 15]),
      J("1f6b0", "{g} left the faucet running for the whole weekend.", 300, 2e3),
      J("1f373", "{g} set a pan of bacon on fire and scorched the kitchen.", 600, 4e3, [8, 16]),
      J("1f373", "{g} melted a plastic cutting board onto the stovetop.", 200, 900),
      J("1f9ca", "{g} unplugged the fridge to charge a phone and everything rotted.", 250, 1200),
      J("1f9ca", "{g} broke the ice maker trying to make margaritas for 30 people.", 150, 600),
      J("1f525", "{g} lit candles everywhere and burned a hole in the rug.", 200, 900),
      J("1f525", "{g} had an indoor bonfire. Indoors.", 1500, 7e3, [12, 22]),
      J("1f525", "{g} left the fireplace damper shut and smoked out the whole house.", 300, 1500),
      J("1f4fa", "{g}'s Wii remote went straight through the TV.", 400, 2e3),
      J("1f4fa", "{g} knocked the TV off the wall mount.", 400, 1800),
      J("1f4fa", "{g} tried to fix the TV and broke it worse.", 200, 900),
      J("1f5bc-fe0f", "{g} broke a framed painting during a pillow fight.", 100, 700),
      J("1f5bc-fe0f", "{g} used your art as a dartboard.", 150, 900),
      J("1fa91", "{g} snapped a dining chair leaning back on it.", 80, 400),
      J("1fa91", "{g} stood on a chair to change a lightbulb and fell through it.", 80, 350),
      J("1f3b8", "{g} smashed a guitar on the floor like a rock star.", 200, 900),
      J("1f37e", "{g}'s champagne cork shattered the chandelier.", 400, 2400),
      J("1f37a", "{g} spilled beer all over the hardwood floors and they warped.", 600, 3e3, [6, 12]),
      J("1f37a", "{g} left sticky beer rings on every surface in the house.", 100, 500),
      J("1f389", "{g} threw a party for 200 people that got posted online.", 1500, 8e3, [10, 20]),
      J("1f389", "{g}'s 'small get-together' had a DJ and a foam machine.", 1e3, 6e3, [10, 18]),
      J("1f389", "{g} hosted a frat party. Someone fell through the drywall.", 600, 3e3, [8, 14]),
      J("1f389", "{g}'s birthday party left confetti in every air vent.", 150, 800),
      J("1f389", "{g} rented a bounce house and parked it on the flower beds.", 200, 900),
      J("1f415", "{g}'s dog dug up the entire backyard.", 300, 1500),
      J("1f415", "{g}'s dog scratched up every door in the house.", 300, 1400),
      J("1f415", "{g}'s dog peed on the carpet. A lot.", 250, 1200),
      J("1f408", "{g}'s cat shredded the curtains.", 120, 600),
      J("1f408", "{g}'s cat used the couch as a scratching post.", 200, 900),
      J("1f40d", "{g} brought a pet snake. It escaped into the walls.", 300, 2e3),
      J("1f40d", "{g}'s 'emotional support' iguana destroyed the plants.", 80, 400),
      J("1f43e", "{g} snuck in three dogs and they wrecked the backyard.", 400, 2e3),
      J("1f6ac", "{g} chain-smoked inside and now everything smells like an ashtray.", 400, 2500, [5, 10]),
      J("1f6ac", "{g} burned holes in the sheets with cigarettes.", 100, 500),
      J("1f6ac", "{g} put a cigarette out on the kitchen counter.", 200, 1200),
      J("1f30a", "{g} tried to fill the pool with bubble bath. The filter is ruined.", 500, 2500),
      J("1f30a", "{g} drove a golf cart into the pool.", 2e3, 9e3, [10, 18]),
      J("1f30a", "{g} dyed the pool water pink for a gender reveal.", 300, 1500),
      J("1f30a", "{g} cracked the pool tiles doing cannonballs.", 400, 2500),
      J("1f6c1", "{g} broke the hot tub jets by adding dish soap.", 300, 1500),
      J("1f697", "{g} backed into the garage door.", 500, 2500),
      J("1f697", "{g} did donuts on the front lawn.", 300, 1800),
      J("1f697", "{g} parked on the septic tank and cracked it.", 1500, 6e3, [8, 15]),
      J("1f9f8", "{g}'s kids flushed toys down the toilet.", 200, 900),
      J("1f9f8", "{g}'s kids colored on the walls with crayons.", 150, 700),
      J("1f9f8", "{g}'s toddler shoved a sandwich in the DVD player.", 50, 250),
      J("1f4a8", "{g} broke the AC by setting it to 50 degrees for a week.", 400, 2500),
      J("1f4a8", "{g} left every window open during a rainstorm.", 400, 2500, [6, 12]),
      J("2744-fe0f", "{g} left the heat off in winter and the pipes burst.", 1500, 8e3, [12, 20]),
      J("1f9fa", "{g} put a rug in the washer and broke it.", 300, 1200),
      J("1f9fa", "{g} washed their sneakers and the dryer drum came loose.", 250, 900),
      J("1f9fa", "{g} used dish soap in the washer and flooded the laundry room.", 300, 1500),
      J("1f4f1", "{g} reset the router and changed the Wi-Fi password to something rude.", 30, 150, [1, 3]),
      J("1f4f1", "{g} spilled soda on the smart thermostat.", 150, 500),
      J("1f4de", "{g} pulled the doorbell camera off the wall.", 100, 400),
      J("rent/key.png", "{g} lost every key and you had to change all the locks.", 150, 600, [1, 3]),
      J("rent/key.png", "{g} snapped a key off inside the front door lock.", 100, 400, [1, 3]),
      J("1f389", "{g} hosted a 'wine tasting' that ended with red wine on the ceiling.", 300, 1500),
      J("1f6cf-fe0f", "{g} jumped on the beds like a trampoline and broke the box springs.", 300, 1200),
      J("1f6cf-fe0f", "{g} left the electric blanket on and scorched the sheets.", 100, 500),
      J(
        "1f6cb-fe0f",
        "{g} moved all the furniture outside for a photo shoot and it rained.",
        800,
        4e3,
        [6, 12],
      ),
      J("1f6cb-fe0f", "{g} spilled nail polish remover on the leather chair.", 150, 700),
      J("1f373", "{g} cooked fish every day. The kitchen will never smell normal again.", 100, 500, [2, 5]),
      J("1f373", "{g} cracked the granite countertop opening a coconut.", 500, 3e3),
      J("1f373", "{g} put metal in the microwave and it caught fire.", 150, 600),
      J("1f373", "{g} broke the oven door dropping a turkey on it.", 200, 900),
      J("1f37e", "{g} broke every wine glass in the cabinet.", 80, 400),
      J("1f37e", "{g} drank your entire bar and replaced it with water.", 100, 800, [1, 3]),
      J("1f6aa", "{g} punched a hole in the wall during a breakup.", 150, 600),
      J("1f6aa", "{g} slammed the front door so hard the frame cracked.", 200, 900),
      J("1fa9f", "{g} broke the sliding glass door walking straight into it.", 300, 1500),
      J("1fa9f", "{g} taped tinfoil on every window and the adhesive ruined the frames.", 100, 500),
      J("1f5bc-fe0f", "{g} hung their own posters with nails. Dozens of nails.", 100, 500, [2, 5]),
      J("1f5bc-fe0f", "{g} spray-painted a mural in the hallway.", 300, 1500),
      J("1f6bd", "{g} broke the toilet seat standing on it to fix a smoke alarm.", 50, 250),
      J("1f6bf", "{g} clogged the shower drain with an entire wig.", 80, 400),
      J("1f6c1", "{g} used bath bombs that stained the tub permanently blue.", 200, 1200),
      J("1f6c1", "{g} cracked the bathtub dropping a dumbbell in it.", 600, 3e3),
      J("1f4fa", "{g} spilled a smoothie into the soundbar.", 150, 700),
      J("1f4fa", "{g} stole the TV remote. And the TV.", 400, 2e3, [3, 6]),
      J("1f9ca", "{g} left the freezer open and the floor underneath rotted.", 400, 2e3),
      J("1f40d", "{g} brought bedbugs. Every room needs treatment.", 1e3, 5e3, [8, 15]),
      J("1f40d", "{g} left food out and now there are raccoons in the attic.", 400, 2e3),
      J("1f40d", "{g} invited a 'pet' skunk and it sprayed the living room.", 200, 1200),
      J("1f389", "{g}'s bachelor party ended with a broken ceiling fan.", 150, 600),
      J("1f389", "{g}'s karaoke night blew out the speakers and annoyed every neighbor.", 200, 1e3),
      J("1f389", "{g} filmed a music video and set off fireworks in the backyard.", 500, 3e3, [6, 12]),
      J("1f525", "{g} grilled on the wooden deck and scorched it.", 400, 2500),
      J("1f525", "{g} left a curling iron on the bathroom counter and melted it.", 150, 700),
      J("1f4a8", "{g} vaped so much the smoke detectors are ruined.", 80, 300),
      J("1f697", "{g} hit the mailbox, then the fence, then the neighbor's mailbox.", 300, 1500),
      J("1f697", "{g} leaked oil all over the driveway.", 100, 500),
      J("1f9f8", "{g}'s kids glued googly eyes on every piece of furniture.", 80, 400, [1, 3]),
      J("1f9f8", "{g}'s kids flooded the bathroom playing submarine.", 300, 1800),
      J("1f6cb-fe0f", "{g} spilled an entire bag of glitter in the living room.", 100, 600, [2, 4]),
      J("1f6cf-fe0f", "{g} slept in makeup and ruined every pillowcase.", 50, 250, [1, 3]),
      J(
        "rent/key.png",
        "{g} changed the locks and refused to leave. The eviction cost a fortune.",
        1500,
        6e3,
        [5, 10],
      ),
      J("1f4f1", "{g} fried the smart lock with a power bank.", 200, 600),
      J("1f3b8", "{g} practiced drums at 3 AM. The neighbors filed complaints.", 100, 800, [2, 5]),
      J("1f373", "{g} deep-fried a frozen turkey in the garage.", 2e3, 9e3, [12, 22]),
    ];
  function X(t) {
    const a = t.rental;
    if (!a || !a.listed || !state.props.includes(t)) return;
    const n = any(U),
      o = chance(0.5) ? "m" : "f",
      r = rint(19, 60),
      l = uname(o),
      c = ulast(),
      d = 10 * Math.round((rint(n.lo, n.hi) * s()) / 10),
      f = n.t.replace("{g}'s", `Your guest ${l}'s`).replace("{g}", `Your guest, ${l},`),
      h = (e) => {
        say(FL_I18N.L("RENTALS_I_PAID_TO_FIX_THE", { I: i(d), L: l, C: c, TO_LOWER_CASE: t.name.toLowerCase() })),
          notice(e, FL_I18N.L("RENTALS_THE_DAMAGE_IS_FIXED_AND"), null, !0);
      },
      p = () => {
        const e = rint(...n.drop);
        (t.cond = Math.max(0, t.cond - e)), (a.unfixed = (a.unfixed || 0) + 1);
        const o = chance(0.6) ? 1 : 2;
        v(t, o, any(y));
        const r = a.revs[0];
        say(FL_I18N.L("RENTALS_I_DIDN_T_FIX_THE", { L: l, C: c, TO_LOWER_CASE: t.name.toLowerCase() })),
          notice(
            FL_I18N.L("RENTALS_LEFT_BROKEN"),
            `${FL_I18N.L("RENTALS_YOU_DIDN_T_FIX_IT", { TO_LOWER_CASE: t.name.toLowerCase(), COND: t.cond })}<br><br>${FL_I18N.L("RENTALS_THE_NEXT_GUEST_LEFT_A")}<br><span class="stars">${w(r.s)}</span> "${r.t}" – ${r.n}`,
            () => Q(t),
            !0,
            `<div class="ev-bars nb"><b>${FL_I18N.L("RENTALS_RATING_3", { TO_FIXED: a.rating.toFixed(1), VALUE: $ })}</b><i><u style="width:${20 * a.rating}%;background:${a.rating >= 4.5 ? "#2fa03b" : a.rating >= 3.8 ? "#f5a01f" : "#d32f2f"}"></u></i></div>`,
          );
      },
      g = n.ico.includes("/") ? n.ico : e(n.ico);
    jCard({
      tag: FL_I18N.L("RENTALS_RENTAL"),
      person: { name: `${l} ${c}`, look: randomLook(o, r), g: o, age: r, mood: "happy" },
      iconSrc: g,
      title: FL_I18N.L("RENTALS_PROPERTY_DAMAGE"),
      lead: `${f}<br><br>${FL_I18N.L("RENTALS_THE_REPAIRS_WILL_COST", { I: i(d) })}`,
      rows: [
        [FL_I18N.L("HOUSING_CARS_PROPERTY"), t.title || t.name],
        [FL_I18N.L("RENTALS_PLATFORM"), a.platform],
      ],
      choices: [
        [
          FL_I18N.L("RENTALS_REPAIR_IT", { I: i(d) }),
          () => {
            if (state.money < d) return notice(FL_I18N.L("HOUSING_CARS_FLAT_BROKE"), FL_I18N.L("RENTALS_YOU_CAN_T_AFFORD_FOR", { I: i(d) }), p, !0);
            (state.money -= d), renderStats(), chaChing(), h(FL_I18N.L("RENTALS_REPAIRED"));
          },
        ],
        [
          FL_I18N.L("RENTALS_FILE_A_CLAIM_WITH", { PLATFORM: a.platform }),
          () => {
            if (chance(0.4))
              return (
                say(FL_I18N.L("RENTALS_COVERED_THE_DAMAGE_A_GUEST", { PLATFORM: a.platform, TO_LOWER_CASE: t.name.toLowerCase() })),
                notice(
                  FL_I18N.L("RENTALS_CLAIM_APPROVED"),
                  FL_I18N.L("RENTALS_APPROVED_YOUR_CLAIM_AND_PAID", { PLATFORM: a.platform, I: i(d) }),
                  null,
                  !0,
                )
              );
            notice(
              FL_I18N.L("ACCOUNT_SECURITY_CLAIM_DENIED"),
              FL_I18N.L("RENTALS_DENIED_YOUR_CLAIM_YOU_LL", { PLATFORM: a.platform, I: i(d) }),
              () =>
                jCard({
                  tag: FL_I18N.L("RENTALS_RENTAL"),
                  iconSrc: g,
                  title: FL_I18N.L("RENTALS_CLAIM_DENIED"),
                  lead: FL_I18N.L("RENTALS_WILL_YOU_PAY_TO_FIX", { I: i(d) }),
                  choices: [
                    [
                      FL_I18N.L("RENTALS_PAY_FOR_REPAIRS", { I: i(d) }),
                      () => {
                        if (state.money < d) return p();
                        (state.money -= d), renderStats(), chaChing(), h(FL_I18N.L("RENTALS_REPAIRED"));
                      },
                    ],
                    [FL_I18N.L("RENTALS_LEAVE_IT_BROKEN"), p],
                  ],
                }),
              !0,
            );
          },
        ],
        [FL_I18N.L("RENTALS_LEAVE_IT_BROKEN"), p],
      ],
    });
  }
  function Q(e) {
    const t = e.rental;
    if (!t || !t.listed || !t.revs || t.revs.length < 5 || t.rating >= 3.5) return;
    const a = (b()[t.platform] = (b()[t.platform] || 0) + 1),
      n = FL_I18N.L("RENTALS_ITS_GUEST_RATING_FELL_TO", { TO_FIXED: (Math.floor(10 * t.rating) / 10).toFixed(1), VALUE: $ });
    if (((t.listed = !1), (t.delisted = n), a >= 2))
      return (
        say(
          FL_I18N.L("RENTALS_BANNED_ME_FROM_HOSTING_BECAUSE", { PLATFORM: t.platform, TO_LOWER_CASE: e.name.toLowerCase(), TO_FIXED: (Math.floor(10 * t.rating) / 10).toFixed(1) }),
        ),
        notice(
          FL_I18N.L("RENTALS_BANNED_2"),
          `${FL_I18N.L("RENTALS_DELISTED_BECAUSE", { PLATFORM: t.platform, TITLE: t.title, N: n })}<br><br>${FL_I18N.L("RENTALS_THIS_IS_YOUR_ND_STRIKE", { A: a, PLATFORM: t.platform })}`,
          null,
          !0,
        )
      );
    say(FL_I18N.L("RENTALS_DELISTED_MY_BECAUSE", { PLATFORM: t.platform, TO_LOWER_CASE: e.name.toLowerCase(), N: n })),
      notice(
        FL_I18N.L("INVEST_DELISTED"),
        `${FL_I18N.L("RENTALS_REMOVED_BECAUSE", { PLATFORM: t.platform, TITLE: t.title, N: n })}<br><br>${FL_I18N.L("RENTALS_RENOVATE_YOUR_TO_AT_LEAST", { TO_LOWER_CASE: e.name.toLowerCase() })}<br><br><b>${FL_I18N.L("RENTALS_ONE_MORE_DELISTING_AND_WILL", { PLATFORM: t.platform })}</b>`,
        null,
        !0,
      );
  }
  const Z = window.propertyCard;
  window.propertyCard = function (t, a) {
    const n = Z.apply(this, arguments),
      o = ev.querySelector('[data-p="sell"]');
    return a && t.rental && t.rental.listed && o
      ? (o.insertAdjacentHTML(
          "beforebegin",
          `<button class="jm-apply ev-btn" data-rt="income">${FL_I18N.L("RENTALS_RENTAL_INCOME_2")}</button><button class="jm-apply ev-btn" data-rt="taxes">${FL_I18N.L("SPEND_EVENTS_TAXES")}</button>`,
        ),
        (ev.querySelector('[data-rt="income"]').onclick = () => {
          play("choice"),
            evWrap.classList.remove("open"),
            setTimeout(
              () =>
                (function (t) {
                  const a = t.rental,
                    n = z(t),
                    o = V(n.net),
                    r = n.net - o.tax;
                  jCard({
                    tag: FL_I18N.L("RENTALS_RENTAL"),
                    iconSrc: e("1f4b0"),
                    title: FL_I18N.L("RENTALS_RENTAL_INCOME_2"),
                    close: () => propertyCard(t, !0),
                    lead: n.est
                      ? FL_I18N.L("RENTALS_ESTIMATED_EARNINGS_FOR_ON_AFTER", { TITLE: a.title, PLATFORM: a.platform })
                      : FL_I18N.L("RENTALS_WHAT_MADE_ON_LAST_YEAR", { TITLE: a.title, PLATFORM: a.platform }),
                    rows: [
                      [FL_I18N.L("RENTALS_NIGHTLY_PRICE"), i(a.price)],
                      [FL_I18N.L("RENTALS_NIGHTS_BOOKED"), FL_I18N.L("RENTALS_A_YEAR", { NIGHTS: n.nights })],
                      [FL_I18N.L("RENTALS_PER_WEEK"), i(n.net / 52)],
                      [FL_I18N.L("RENTALS_PER_MONTH"), i(n.net / 12)],
                      [FL_I18N.L("RENTALS_PER_YEAR"), `<b>${i(n.net)}</b>`],
                      [FL_I18N.L("RENTALS_PLATFORM_FEES"), `-${i(n.fee)} a year`],
                      [FL_I18N.L("RENTALS_AFTER_TAXES"), FL_I18N.L("RENTALS_A_MONTH_A_YEAR", { I: i(r / 12), I_2: i(r) })],
                    ],
                    choices: [[FL_I18N.L("SPEND_EVENTS_TAXES"), () => K(t)]],
                  }),
                    P(t);
                })(t),
              50,
            );
        }),
        (ev.querySelector('[data-rt="taxes"]').onclick = () => {
          play("choice"), evWrap.classList.remove("open"), setTimeout(() => K(t), 50);
        }),
        n)
      : n;
  };
  const ee = window.openPropertyScreen;
  (window.openPropertyScreen = function (e) {
    const n = ee.apply(this, arguments);
    if ("1800s" === state.era) return n;
    if (!state.props.includes(e) || !sList.querySelector('[data-pa="sell"]')) return n;
    N(e);
    const o = e.rental,
      r = o && o.listed,
      s = Object.keys(a).every(k),
      l = r
        ? FL_I18N.L("RENTALS_NIGHT_2", { PLATFORM: o.platform, I: i(o.price), VALUE: ((e) => (null != e.rating ? `${e.rating.toFixed(1)} ${$}` : FL_I18N.L("HOUSING_CARS_NEW")))(o), VALUE_2: o.famous ? " • Famous" : "" })
        : s
          ? FL_I18N.L("RENTALS_BANNED_FROM_EVERY_RENTAL_PLATFORM")
          : o && o.delisted
            ? FL_I18N.L("RENTALS_DELISTED", { REPLACE: o.delisted.replace(/^its /, "") })
            : FL_I18N.L("RENTALS_LIST_IT_ON_A_RENTAL");
    return (
      sList
        .querySelector('[data-pa="sell"]')
        .insertAdjacentHTML(
          "beforebegin",
          `<div class="row" data-pa="rent"><img src="${t("key")}"><div class="t"><b>${r ? FL_I18N.L("RENTALS_RENTAL") : FL_I18N.L("RENTALS_RENT_OUT")}</b><span>${l}</span></div>${CHEV}</div>`,
        ),
      (sList.querySelector('[data-pa="rent"]').onclick = () => (
        play("choice"),
        !r && s
          ? notice(
              FL_I18N.L("RENTALS_BANNED_2"),
              FL_I18N.L("RENTALS_EVERY_RENTAL_PLATFORM_HAS_BANNED"),
              null,
              !0,
            )
          : !r && o && o.delisted && e.cond < 80
            ? notice(
                FL_I18N.L("INVEST_DELISTED"),
                FL_I18N.L("RENTALS_WON_T_TAKE_BACK_UNTIL", { PLATFORM: o.platform, TITLE: o.title, COND: e.cond }),
                null,
                !0,
              )
            : !r && e.cond < 35
              ? notice(
                  FL_I18N.L("RENTALS_TOO_RUN_DOWN"),
                  FL_I18N.L("RENTALS_NO_PLATFORM_WILL_LIST_YOUR", { TO_LOWER_CASE: e.name.toLowerCase(), COND: e.cond }),
                  null,
                  !0,
                )
              : void Y(e)
      )),
      A(e),
      n
    );
  }),
    (window.RENTALS = {
      step1: B,
      manage: Y,
      yearOf: _,
      damageEvent: X,
      DAMAGE: U,
      addReview: v,
      guestStars: x,
      checkDelist: Q,
      openReviews: G,
    });
})();
