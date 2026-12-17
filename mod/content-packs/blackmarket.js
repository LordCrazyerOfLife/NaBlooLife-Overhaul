/* [mod] Black Market for NaBlooLife (local mod).
 *
 * Activities -> Black Market (18+). Four dealers with their own stock, drawn from the art in blackmarket/
 * (cut from GRIDS/BLACK MARKET*.png with _art-src/split_grid.py):
 *   Antique Peddler, Arms Dealer, Art Thief and Jewel Fencer.
 * Ideas taken from the original: each dealer has an attitude toward you (affects prices and haggling), goods can be
 * fakes until you pay for an appraisal, and everything here is contraband, so the police can raid you.
 * It ties into Rich Life: buying raises your police heat, and a high heat makes raids more likely.
 *
 * State: state.bmarket = { att:{vendor:0-100}, stock:{vendor:{age,list}}, items:[...], raidAge }.
 * Debug: FL_BM.open(), FL_BM.state(), FL_BM.raid(true), FL_BM.tick().
 */
(() => {
  "use strict";
  if (window.FL_BM) return;

  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const warn = (w, e) => console.warn("[blackmarket] " + w, e);
  const usdf = (n) => {
    try {
      return usd(n);
    } catch {
      return "$" + Math.round(n).toLocaleString("en-US");
    }
  };
  const img = (f) => `blackmarket/${f}.png`;

  // ------------------------------------------------------------------ catalog
  const VENDORS = {
    antique: { name: L("BLACKMARKET_ANTIQUE_PEDDLER"), blurb: L("BLACKMARKET_OLD_THINGS_WITH_A_STORY"), fake: 0.25, icon: "bm-07-oni-mask", stolen: true },
    arms: { name: L("BLACKMARKET_ARMS_DEALER"), blurb: L("BLACKMARKET_BLADES_AND_PIECES_NO_QUESTIONS"), fake: 0.08, icon: "bm-05-dragon-pistol", stolen: false },
    art: { name: L("BLACKMARKET_ART_THIEF"), blurb: L("BLACKMARKET_MUSEUM_PIECES_THAT_WERE_NEVER"), fake: 0.35, icon: "bm-04-royal-crown", stolen: true },
    jewel: { name: L("BLACKMARKET_JEWEL_FENCER"), blurb: L("BLACKMARKET_WATCHES_CHAINS_AND_BAGS_WITH"), fake: 0.3, icon: "bm-02-rolex-submariner", stolen: true },
  };
  // [file, name, vendor, true value, weapon?]
  const CAT = [
    ["bm-01-katana-black", L("BLACKMARKET_BLACK_LACQUER_KATANA"), "antique", 6000, true],
    ["bm-07-oni-mask", L("BLACKMARKET_ONI_SAMURAI_MASK"), "antique", 5000],
    ["bm-12-knight-helmet", L("BLACKMARKET_KNIGHT_S_HELMET"), "antique", 28000],
    ["bm-09-roman-bust", L("BLACKMARKET_MARBLE_ROMAN_BUST"), "antique", 150000],
    ["bm-05-dragon-pistol", L("BLACKMARKET_GILDED_DRAGON_PISTOL"), "arms", 24000, true],
    ["bm-11-dragon-nunchucks", L("BLACKMARKET_DRAGON_NUNCHUCKS"), "arms", 900, true],
    ["bm-13-katana-gold-dragon", L("BLACKMARKET_GOLD_DRAGON_KATANA"), "arms", 14000, true],
    ["bm-19-karambit", L("BLACKMARKET_GALAXY_KARAMBIT"), "arms", 1800, true],
    ["bm-24-diamond-glock", L("BLACKMARKET_DIAMOND_PISTOL"), "arms", 60000, true],
    ["bm-04-royal-crown", L("JEWELRY_ROYAL_CROWN"), "art", 2800000],
    ["bm-16-pharaoh-mask", L("BLACKMARKET_PHARAOH_S_DEATH_MASK"), "art", 6500000],
    ["bm-23-diamond-crown", L("BLACKMARKET_DIAMOND_CROWN"), "art", 9000000],
    ["bm-22-dragon-statue", L("BLACKMARKET_GOLDEN_DRAGON_STATUE"), "art", 120000],
    ["bm-02-rolex-submariner", L("BLACKMARKET_ROLEX_SUBMARINER_BLACK_DIAL"), "jewel", 16000],
    ["bm-14-rolex-submariner-steel", L("BLACKMARKET_ROLEX_SUBMARINER_STEEL"), "jewel", 15000],
    ["bm-03-jesus-piece-chain", L("BLACKMARKET_GOLD_JESUS_PIECE_CHAIN"), "jewel", 90000],
    ["bm-15-panther-chain", L("BLACKMARKET_PANTHER_PENDANT_CHAIN"), "jewel", 130000],
    ["bm-18-diamond-cross-chain", L("BLACKMARKET_DIAMOND_CROSS_CHAIN"), "jewel", 210000],
    ["bm-06-ap-diamond-watch", L("BLACKMARKET_ROYAL_OAK_DIAMOND_SET"), "jewel", 480000],
    ["bm-17-ap-royal-oak", L("BLACKMARKET_ROYAL_OAK_STEEL"), "jewel", 65000],
    ["bm-20-patek-nautilus-gold", L("BLACKMARKET_PATEK_PHILIPPE_NAUTILUS_GOLD"), "jewel", 520000],
    ["bm-10-scorpion-ring", L("BLACKMARKET_SCORPION_SIGNET_RING"), "jewel", 70000],
    ["bm-08-lv-duffel-brown", L("BLACKMARKET_LOUIS_VUITTON_DUFFEL_MONOGRAM"), "jewel", 4500],
    ["bm-21-lv-duffel-black", L("BLACKMARKET_LOUIS_VUITTON_DUFFEL_ECLIPSE"), "jewel", 5500],
  ].map(([file, name, vendor, value, weapon]) => ({ file, name, vendor, value, weapon: !!weapon }));
  const BY_FILE = Object.fromEntries(CAT.map((c) => [c.file, c]));

  // ------------------------------------------------------------------ state
  const S = () => {
    if (!state.bmarket || typeof state.bmarket !== "object") state.bmarket = {};
    const b = state.bmarket;
    b.att ||= {};
    for (const v of Object.keys(VENDORS)) b.att[v] ??= 50;
    b.stock ||= {};
    b.items ||= [];
    b.raidAge ??= -9;
    b.tickAge ??= -1;
    return b;
  };
  const enabled = () => !state.dead && state.era !== "1800s" && state.age >= 18;
  const bank = () => (typeof bankTotal === "function" ? bankTotal() : Number(state.money) || 0);
  const refresh = () => {
    try {
      renderStats();
    } catch {}
  };
  const spend = (n) => {
    n = Math.round(n);
    if (n <= 0) return true;
    if (bank() < n) return false;
    let left = n;
    const cash = Math.min(Number(state.money) || 0, left);
    state.money -= cash;
    left -= cash;
    for (const a of state.bankAccts || []) {
      if (left <= 0) break;
      const t = Math.min(a.bal || 0, left);
      a.bal -= t;
      left -= t;
    }
    refresh();
    return true;
  };
  const note = (t, m, cb) => notice(t, m, cb || null, true);
  const logLine = (s) => {
    try {
      say(s);
    } catch {}
  };
  const heat = (d) => {
    try {
      if (window.FL_RICH) {
        const r = FL_RICH.state();
        r.heat = cl((r.heat || 0) + d);
      }
    } catch {}
  };
  const heatNow = () => {
    try {
      return window.FL_RICH ? FL_RICH.state().heat || 0 : 0;
    } catch {
      return 0;
    }
  };
  const attLabel = (a) => (a >= 70 ? FL_I18N.L("SERIAL_KILLER_FRIENDLY") : a >= 40 ? FL_I18N.L("BLACKMARKET_NEUTRAL") : a >= 20 ? FL_I18N.L("CRIME_FAMILY_COLD") : FL_I18N.L("BLACKMARKET_HOSTILE"));
  const trueValue = (it) => Math.round(it.fake ? it.base * 0.04 : it.value);

  // ------------------------------------------------------------------ stock
  function restock(v, force) {
    const b = S();
    const cur = b.stock[v];
    if (cur && cur.age === state.age && !force) return cur;
    const owned = new Set(b.items.map((i) => i.file));
    const pool = CAT.filter((c) => c.vendor === v && !owned.has(c.file));
    const n = Math.min(pool.length, ri(3, 4));
    const list = pool
      .sort(() => rnd() - 0.5)
      .slice(0, n)
      .map((c) => {
        const att = b.att[v];
        const ask = Math.round((c.value * (0.62 + rnd() * 0.25) * (1.15 - att / 333)) / 10) * 10;
        const fake = rnd() < VENDORS[v].fake * (1 - att / 150);
        return { file: c.file, ask: Math.max(50, ask), fake, hag: false };
      });
    b.stock[v] = { age: state.age, list };
    return b.stock[v];
  }

  // ------------------------------------------------------------------ screens
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const row = (data, ic, t, s) =>
    `<div class="row" ${data}><img src="${ic}" alt="" style="object-fit:contain"><div class="t"><b>${esc(t)}</b><span>${s}</span></div>${chev()}</div>`;
  const openScreen = (title, back, html) => {
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back;
    sList.innerHTML = html;
    sList.scrollTop = 0;
    screen.classList.add("open");
  };
  const card = (o) => {
    try {
      jCard({ tag: L("ARTTHEFT_BLACK_MARKET"), ...o });
    } catch (e) {
      warn("card", e);
    }
  };

  function openBM() {
    if (typeof screen === "undefined" || typeof sList === "undefined") return;
    const b = S();
    let h = `<div class="sec">${FL_I18N.L("BLACKMARKET_DEALERS")}</div>`;
    for (const [k, v] of Object.entries(VENDORS)) {
      const a = b.att[k];
      h += row(`data-bm="v:${k}"`, img(v.icon), v.name, `${esc(v.blurb)}<br><i>${FL_I18N.L("BLACKMARKET_ATTITUDE", { ATT_LABEL: attLabel(a) })}</i>`);
    }
    const total = b.items.reduce((s, i) => s + (i.appraised ? trueValue(i) : 0), 0);
    h += `<div class="sec">${FL_I18N.L("JOBS_AND_YOU")}</div>`;
    h += row(`data-bm="mine"`, img("bm-21-lv-duffel-black"), L("BLACKMARKET_YOUR_COLLECTION"), FL_I18N.L("BLACKMARKET_ITEM", { LENGTH: b.items.length, VALUE: b.items.length === 1 ? "" : "s", VALUE_2: total ? ` · ${usdf(total)} appraised` : "" }));
    h += `<div class="mm-foot" style="padding:10px 14px;text-align:left">${FL_I18N.L("BLACKMARKET_EVERYTHING_HERE_IS_STOLEN_SMUGGLED")}</div>`;
    openScreen(L("BLACKMARKET_BLACK_MARKET"), () => (typeof openActivities === "function" ? openActivities() : screen.classList.remove("open")), h);
    sList.querySelectorAll("[data-bm]").forEach((el) => {
      const k = el.dataset.bm;
      el.onclick = () => (k === "mine" ? openMine() : openVendor(k.slice(2)));
    });
  }

  function openVendor(v) {
    const b = S();
    const st = restock(v);
    const V = VENDORS[v];
    let h = `<div class="sec">${esc(V.name)}</div><div class="row dis sm"><div class="t"><b style="font-weight:600">${FL_I18N.L("BLACKMARKET_ATTITUDE", { ATT_LABEL: attLabel(b.att[v]) })}</b><span>${esc(V.blurb)}</span></div></div><div class="sec">${FL_I18N.L("BIZEMPIRE_FOR_SALE")}</div>`;
    if (!st.list.length) h += `<div class="row dis"><div class="t"><b>${FL_I18N.L("SERIAL_KILLER_NOTHING_LEFT")}</b><span>${FL_I18N.L("BIZEMPIRE_COME_BACK_NEXT_YEAR")}</span></div></div>`;
    st.list.forEach((s, i) => {
      const c = BY_FILE[s.file];
      h += row(`data-bm="${i}"`, img(s.file), c.name, `${usdf(s.ask)}${s.hag ? " · haggled" : ""}`);
    });
    openScreen(V.name.toUpperCase(), openBM, h);
    sList.querySelectorAll("[data-bm]").forEach((el) => (el.onclick = () => offerCard(v, +el.dataset.bm)));
  }

  function offerCard(v, i) {
    const b = S();
    const st = restock(v);
    const s = st.list[i];
    if (!s) return openVendor(v);
    const c = BY_FILE[s.file];
    const choices = [
      [
        L("MILEV_GREENBERETS_BUY_IT"),
        () => {
          if (!spend(s.ask)) {
            note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"), () => openVendor(v));
            return;
          }
          b.items.push({ file: s.file, vendor: v, paid: s.ask, base: c.value, value: c.value, fake: s.fake, appraised: false, age: state.age, weapon: c.weapon });
          st.list.splice(i, 1);
          b.att[v] = cl(b.att[v] + 3);
          heat(c.weapon ? 6 : 3);
          logLine(L("BLACKMARKET_I_BOUGHT_A_ON_THE", { TO_LOWER_CASE: c.name.toLowerCase() }));
          note(L("BLACKMARKET_DEAL_DONE"), L("BLACKMARKET_IT_CHANGES_HANDS_IN_A"), () => openVendor(v));
        },
      ],
    ];
    if (!s.hag)
      choices.push([
        FL_I18N.L("ARMS_EVENTS_HAGGLE"),
        () => {
          s.hag = true;
          if (rnd() < 0.25 + (b.att[v] / 100) * 0.5) {
            s.ask = Math.round((s.ask * 0.85) / 10) * 10;
            b.att[v] = cl(b.att[v] + 4);
            note(L("BLACKMARKET_HE_GIVES_IN"), L("BLACKMARKET_THE_DEALER_GRUMBLES_THEN_KNOCKS"), () => offerCard(v, i));
          } else {
            b.att[v] = cl(b.att[v] - 8);
            if (rnd() < 0.35) {
              st.list.splice(i, 1);
              note(FL_I18N.L("LIFE_EVENTS_INSULTED"), L("BLACKMARKET_THE_DEALER_TAKES_THE_PIECE"), () => openVendor(v));
            } else note(L("BLACKMARKET_NO_DISCOUNT"), L("BLACKMARKET_HE_DOES_NOT_LIKE_BEING"), () => offerCard(v, i));
          }
        },
        "gray",
      ]);
    choices.push([L("MILEV_GREENBERETS_WALK_AWAY"), () => openVendor(v), "gray"]);
    card({
      iconSrc: img(s.file),
      title: c.name,
      lead: L("BLACKMARKET_THE_DEALER_SWEARS_IT_IS"),
      rows: [
        [FL_I18N.L("HOUSING_CARS_PRICE"), usdf(s.ask)],
        [FL_I18N.L("BLACKMARKET_ATTITUDE_2"), attLabel(b.att[v])],
        [FL_I18N.L("JOBS_BANK"), usdf(bank())],
      ],
      choices,
    });
  }

  function openMine() {
    const b = S();
    let h = `<div class="sec">${FL_I18N.L("BLACKMARKET_YOUR_COLLECTION")}</div>`;
    if (!b.items.length) h += `<div class="row dis"><div class="t"><b>${FL_I18N.L("MINING_AND_NOTHING_YET")}</b><span>${FL_I18N.L("BLACKMARKET_BUY_SOMETHING_FROM_A_DEALER")}</span></div></div>`;
    b.items.forEach((it, i) => {
      const c = BY_FILE[it.file];
      h += row(`data-bm="${i}"`, img(it.file), c.name, it.appraised ? FL_I18N.L("BLACKMARKET_WORTH", { VALUE: it.fake ? FL_I18N.L("BLACKMARKET_FAKE") : FL_I18N.L("BLACKMARKET_AUTHENTIC"), USDF: usdf(trueValue(it)) }) : L("BLACKMARKET_PAID_NOT_APPRAISED", { USDF: usdf(it.paid) }));
    });
    openScreen(L("BLACKMARKET_YOUR_COLLECTION_2"), openBM, h);
    sList.querySelectorAll("[data-bm]").forEach((el) => (el.onclick = () => itemCard(+el.dataset.bm)));
  }

  function itemCard(i) {
    const b = S();
    const it = b.items[i];
    if (!it) return openMine();
    const c = BY_FILE[it.file];
    const fee = Math.max(150, Math.round(it.base * 0.04));
    const offer = () => Math.round(trueValue(it) * (0.3 + rnd() * 0.12 + b.att[it.vendor] / 1000));
    const choices = [];
    if (!it.appraised)
      choices.push([
        L("BLACKMARKET_GET_IT_APPRAISED"),
        () => {
          if (!spend(fee)) return note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"), () => itemCard(i));
          it.appraised = true;
          if (it.fake) {
            logLine(L("BLACKMARKET_AN_APPRAISER_TOLD_ME_MY"));
            note(L("BLACKMARKET_IT_IS_A_FAKE"), L("BLACKMARKET_THE_EXPERT_SMILES_POLITELY_IT"), () => itemCard(i));
          } else note(L("BLACKMARKET_IT_IS_REAL"), L("BLACKMARKET_THE_APPRAISER_CONFIRMS_THE_REAL"), () => itemCard(i));
        },
      ]);
    choices.push([
      L("BLACKMARKET_SELL_TO_A_FENCE"),
      () => {
        const o = offer();
        card({
          iconSrc: img(it.file),
          title: L("BLACKMARKET_THE_FENCE_S_OFFER"),
          lead: it.appraised || !it.fake ? L("BLACKMARKET_HE_LOOKS_IT_OVER_TWICE") : L("BLACKMARKET_HE_LAUGHS_THEN_NAMES_A"),
          rows: [
            [FL_I18N.L("WAR_AND_OFFER"), usdf(o)],
            [L("BLACKMARKET_YOU_PAID"), usdf(it.paid)],
          ],
          choices: [
            [
              L("MILEV_GREENBERETS_TAKE_THE_MONEY"),
              () => {
                const dirty = window.FL_LAUNDER ? FL_LAUNDER.dirty(o, L("BLACKMARKET_SELLING_STOLEN_GOODS"), "blackmarket") : 0;
                if (!dirty) state.money += o;
                refresh();
                b.items.splice(i, 1);
                b.att[it.vendor] = cl(b.att[it.vendor] + 1);
                logLine(L("BLACKMARKET_I_SOLD_A_TO_A", { TO_LOWER_CASE: c.name.toLowerCase() }));
                openMine();
              },
            ],
            [L("FAMILY_EVENTS_KEEP_IT"), () => itemCard(i), "gray"],
          ],
        });
      },
    ]);
    choices.push([FL_I18N.L("WAR_AND_BACK"), () => openMine(), "gray"]);
    card({
      iconSrc: img(it.file),
      title: c.name,
      lead: it.weapon ? L("BLACKMARKET_ILLEGAL_TO_OWN_AND_YOU") : L("BLACKMARKET_STOLEN_SMUGGLED_OR_BOTH_YOU"),
      rows: [
        [L("BLACKMARKET_YOU_PAID"), usdf(it.paid)],
        [FL_I18N.L("MONEY_AND_STATUS_2"), it.appraised ? (it.fake ? FL_I18N.L("BLACKMARKET_FAKE") : FL_I18N.L("BLACKMARKET_AUTHENTIC")) : L("BLACKMARKET_NOT_APPRAISED")],
        [FL_I18N.L("TIMBER_METALS_WORTH"), it.appraised ? usdf(trueValue(it)) : FL_I18N.L("JOBS_AND_UNKNOWN")],
      ],
      choices,
    });
  }

  // ------------------------------------------------------------------ yearly: values, attitudes, raids
  function raid(force) {
    const b = S();
    if (!b.items.length) return;
    const total = b.items.reduce((s, i) => s + trueValue(i), 0);
    const fee = Math.max(2000, Math.round(total * 0.25));
    const lawyer = Math.max(3000, Math.round(total * 0.05));
    b.raidAge = state.age;
    const lose = (arrestChance) => {
      const n = b.items.length;
      b.items = [];
      b.att.antique = cl(b.att.antique - 10);
      for (const v of Object.keys(VENDORS)) b.att[v] = cl(b.att[v] - 5);
      logLine(L("BLACKMARKET_THE_POLICE_RAIDED_MY_HOUSE"));
      if (typeof arrest === "function" && rnd() < arrestChance) arrest(L("BLACKMARKET_POSSESSION_OF_STOLEN_PROPERTY"), [1, 4]);
      return n;
    };
    card({
      iconSrc: "emoji/1f6a8.png",
      title: L("BLACKMARKET_POLICE_RAID"),
      lead: L("BLACKMARKET_OFFICERS_SHOW_UP_WITH_A"),
      rows: [
        [L("BLACKMARKET_ITEMS_AT_RISK"), String(b.items.length)],
        [FL_I18N.L("HOUSING_CARS_VALUE"), usdf(total)],
        [FL_I18N.L("CRIME_AND_BRIBE"), usdf(fee)],
        [FL_I18N.L("JOBS_LAWYER"), usdf(lawyer)],
      ],
      choices: [
        [
          L("BLACKMARKET_BRIBE_THE_OFFICERS"),
          () => {
            if (!spend(fee)) {
              note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("BLACKMARKET_YOU_DO_NOT_HAVE_ENOUGH"));
              lose(0.5);
              return;
            }
            if (rnd() < 0.7) {
              heat(-5);
              note(L("BLACKMARKET_THEY_LOOK_AWAY"), L("BLACKMARKET_THE_OFFICERS_FIND_NOTHING_WORTH"));
            } else {
              note(L("BLACKMARKET_WRONG_COP"), L("BLACKMARKET_ONE_OF_THEM_WAS_NOT"));
              lose(0.7);
            }
          },
        ],
        [
          L("BLACKMARKET_CALL_YOUR_LAWYER"),
          () => {
            if (!spend(lawyer)) {
              note(L("MY_JOB_NOT_ENOUGH_MONEY"), L("LANDLORD_YOU_CANNOT_COVER_THAT_RIGHT"));
              lose(0.5);
              return;
            }
            if (rnd() < 0.6) note(L("SERIAL_KILLER_THROWN_OUT"), L("BLACKMARKET_YOUR_LAWYER_FINDS_A_HOLE"));
            else {
              note(L("BLACKMARKET_IT_STICKS"), L("BLACKMARKET_THE_WARRANT_HOLDS_THEY_TAKE"));
              lose(0.4);
            }
          },
        ],
        [
          L("KID_SOCIAL_HAND_IT_OVER"),
          () => {
            lose(total > 200000 ? 0.5 : 0.2);
          },
          "gray",
        ],
      ],
    });
  }

  function tick() {
    if (!enabled()) return;
    const b = S();
    if (b.tickAge === state.age) return;
    b.tickAge = state.age;
    for (const v of Object.keys(VENDORS)) b.att[v] = cl(b.att[v] + (b.att[v] > 50 ? -2 : b.att[v] < 50 ? 2 : 0));
    for (const it of b.items) if (!it.fake) it.value = Math.round(it.value * (1 + ri(-4, 9) / 100));
    if (b.items.length && state.age - b.raidAge >= 4) {
      const risk = 0.01 + 0.01 * Math.min(6, b.items.length) + heatNow() / 600 + (b.items.some((i) => i.weapon) ? 0.015 : 0);
      if (rnd() < risk) setTimeout(() => (typeof whenClear === "function" ? whenClear(() => raid(false)) : raid(false)), 1800);
    }
  }

  // ------------------------------------------------------------------ boot
  function boot() {
    if (typeof state === "undefined" || typeof openActivities !== "function" || typeof jCard !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined") return setTimeout(boot, 150);
    const origAct = window.openActivities;
    window.openActivities = function () {
      const r = origAct.apply(this, arguments);
      try {
        if (enabled() && sTitle.textContent === "ACTIVITIES" && !document.getElementById("flBmRow")) {
          const n = S().items.length;
          const html = `<div class="row" id="flBmRow"><img src="${img("bm-07-oni-mask")}" alt="" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("ARTTHEFT_BLACK_MARKET")}</b><span>${FL_I18N.L("BLACKMARKET_DEALERS_LOOT_AND_NO_RECEIPTS", { VALUE: n ? FL_I18N.L("BLACKMARKET_ITEM_IN_YOUR_COLLECTION", { N: n, VALUE: n === 1 ? "" : "s" }) : "" })}</span></div>${chev()}</div>`;
          const sur = document.getElementById("actSurrender");
          if (sur) sur.insertAdjacentHTML("beforebegin", html);
          else sList.insertAdjacentHTML("beforeend", html);
          document.getElementById("flBmRow").onclick = openBM;
        }
      } catch (e) {
        warn("activities", e);
      }
      return r;
    };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          tick();
        } catch (e) {
          warn("tick", e);
        }
      }, 900),
    );
    console.log("[blackmarket] loaded");
  }
  window.FL_BM = { open: openBM, state: S, raid, tick, restock, CAT, VENDORS, offerCard, itemCard };
  boot();
})();
