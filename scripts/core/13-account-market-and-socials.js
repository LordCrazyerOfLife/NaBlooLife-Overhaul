// The account market (usernames sold and bought on the Username Market and its forum), the Discord,
// Roblox and Builders Club screens, social subscriptions, mental health and therapy, the pressure to
// move out, homelessness, and the pantry shop.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. USERNAME MARKET AND FORUM (line 27)
//  2. SELLING ACCOUNTS (line 260)
//  3. BUYING USERNAMES (line 436)
//  4. DISCORD BADGES AND WORTH (line 568)
//  5. ROBUX ICONS AND THE ERA (line 705)
//  6. ROBLOX INVENTORY, ROBUX AND PREMIUM (line 769)
//  7. BUILDERS CLUB (line 972)
//  8. SUBSCRIPTIONS (line 1098)
//  9. ROBLOX MAIL (line 1493)
//  10. ROBLOX YEARLY EVENTS (line 1562)
//  11. DISCORD ACCOUNTS (line 1646)
//  12. SOCIAL PROFILES (line 2078)
//  13. MENTAL HEALTH AND THERAPY (line 2109)
//  14. PRESSURE TO MOVE OUT (line 2361)
//  15. HOMELESSNESS (line 2505)
//  16. PANTRY AND SHOP ITEMS (line 2619)

// =================================================================================================
// 1. USERNAME MARKET AND FORUM
// =================================================================================================
function openNameMarket() {
  const listings = marketListings();
  const quality = state.nameMarket.quality || {};
  sTitle.textContent = L("ACCOUNT_MARKET_USERNAME_MARKET");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const coins = marketCoins();
  const mine = (state.myListings || []).filter((listing) => state.social[listing.k]);
  const coinList = coins
    .filter((coin) => coin.held >= 1)
    .map((coin) => `${coinAmt(coin, coin.held)} (${usd(Math.round(coin.held))})`)
    .join(" · ");
  sList.innerHTML = `<div class="row"><img src="emoji/1f4b0.png"><div class="t"><b>${FL_I18N.L("ACCOUNT_MARKET_YOUR_CRYPTO_WALLET")}</b><span>${coinList || L("ACCOUNT_MARKET_NO_YET", { JOIN: coins.map((coin) => coin.name).join(" or ") || "crypto" })}</span></div></div><div class="sec">${FL_I18N.L("ACCOUNT_MARKET_SELLING")}</div>${mine.map((listing) => `<div class="row" data-ml="${listing.k}"><img src="${socIcon(socBase(listing.k))}"><div class="t"><b>@${showHandle(listing.k)} <em>(${socOf(listing.k)[1]})</em></b><span>${FL_I18N.L("ACCOUNT_MARKET_ASKING_IN_LISTED", { USD: usd(listing.price), TICK: window.INVEST?.coinInfo(listing.coin).tick || "crypto", YEAR: listing.year })}</span></div>${DOTS}</div>`).join("")}<div class="row" id="mlNew"><img src="emoji/1f4b8.png"><div class="t"><b>${FL_I18N.L("ACCOUNT_MARKET_LIST_AN_ACCOUNT")}</b><span>${FL_I18N.L("ACCOUNT_MARKET_SELL_ONE_OF_YOUR_ACCOUNTS")}</span></div>${CHEV}</div><div class="sec">${FL_I18N.L("ACCOUNT_MARKET_FOR_SALE", { SOC_YEAR: socYear() })}</div>${Object.keys(
    listings,
  )
    .map((key) => {
      const [, socName] = socOf(key);
      const top = listings[key][0];
      return `<div class="row" data-mp="${key}"><img src="${socIcon(key)}"><div class="t"><b>${socName} <em>(${listings[key].length})</em></b><span>${qualityWord(quality[key] || 0)}${top ? ` · top: @${top.h} ${usd(top.price)}` : ""}</span></div>${CHEV}</div>`;
    })
    .join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-mp]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        openMarketAisle(row.dataset.mp);
      }),
  );
  sList.querySelectorAll("[data-ml]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        cancelListingCard(row.dataset.ml);
      }),
  );
  document.getElementById("mlNew").onclick = () => {
    play("choice");
    listAccountCard();
  };
  screen.classList.add("open");
}
const FORUM_CSS =
  "<style>\n    .fm{background:#121212;min-height:100%;padding:6px 6px 14px;font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#e6e6e6}\n    .fm .hd{color:#9aa0a6;font-size:11.5px;padding:4px 6px 8px}\n    .fm .th{background:#1c1c1c;border-radius:6px;margin:0 0 6px;padding:9px 10px;display:flex;gap:9px;align-items:center;cursor:pointer}\n    .fm .th:active{background:#242424}\n    .fm .th .m{flex:1;min-width:0}\n    .fm .th .tt{font-size:13px;font-weight:700;color:#f1f1f1;line-height:1.3;overflow-wrap:anywhere}\n    .fm .by{font-size:11px;color:#8b8f94;margin-top:3px}\n    .fm .st{flex:none;text-align:right;font-size:10.5px;color:#9aa0a6;line-height:1.5;white-space:nowrap}\n    .fm .st b{color:#d6d6d6;font-weight:700}\n    .fm .tag{display:inline-block;font-size:10.5px;font-weight:700;margin-right:5px;vertical-align:1px}\n    .fm .tag.sell{background:#1d8cf0;color:#fff;border-radius:10px;padding:1px 7px}\n    .fm .tag.void{color:#a855f7}.fm .tag.solar{color:#38bdf8}.fm .tag.apollo{color:#fff}.fm .tag.buy{color:#22c55e}\n    .fm .ux{font-weight:700}\n    .fm .ux.white{color:#fff}.fm .ux.purple{color:#a855f7}.fm .ux.pink{color:#ec4899}.fm .ux.yellow{color:#facc15}.fm .ux.cyan{color:#22d3ee}\n    .fm .ux.glow{color:#c4b5fd;text-shadow:0 0 6px #8b5cf6,0 0 12px #7c3aed}\n    .fm .ux.rainbow{background:linear-gradient(90deg,#f43f5e,#f59e0b,#eab308,#22c55e,#3b82f6,#a855f7,#f43f5e);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:fmRb 3s linear infinite}\n    .fm .ux.fire{background:linear-gradient(90deg,#ff3d00,#ffb300,#ff3d00);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:fmRb 1.6s linear infinite;text-shadow:none}\n    .fm .ux.sparkle{color:#fff;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.55) 50%,transparent 70%) 0 0/200% 100% no-repeat,linear-gradient(#3b82f6,#3b82f6);-webkit-background-clip:text;background-clip:text;color:transparent;animation:fmRb 2.2s linear infinite}\n    .fm .ux.banned{color:#fff;text-decoration:underline wavy #ef4444;text-underline-offset:3px}\n    .fm .ux.boxed{color:#fff;background:#b91c1c;padding:0 3px;border-radius:2px}\n    @keyframes fmRb{to{background-position:-200% 0}}\n    .fm .post{background:#1c1c1c;border-radius:6px;padding:10px;margin-top:6px}\n    .fm .post .pu{display:flex;gap:10px;align-items:center;border-bottom:1px solid #2a2a2a;padding-bottom:9px;margin-bottom:9px}\n    .fm .post .pu img{width:46px;height:46px;border-radius:50%;flex:none}\n    .fm .post .pu small{display:block;color:#8b8f94;font-size:10.5px;margin-top:2px}\n    .fm .post p{font-size:13px;line-height:1.5;margin:0 0 8px;color:#dcdcdc}\n    .fm .price{background:#111;border:1px solid #2f2f2f;border-radius:6px;padding:8px;text-align:center;margin:10px 0}\n    .fm .price b{display:block;font-size:20px;color:#22c55e}\n    .fm .bt{display:block;width:100%;padding:10px;border:none;border-radius:6px;background:#1d8cf0;color:#fff;font-weight:700;font-size:14px;font-family:inherit;cursor:pointer;margin-top:6px}\n    .fm .bt.gy{background:#2a2a2a;color:#ddd}\n    .fm .ci{width:14px;height:14px;vertical-align:-2px;margin-right:2px}\n    .fm .vb{width:15px;height:15px;vertical-align:-2px;margin:0 3px 0 1px}\n    .fm .th.vf{background:#1f1a08 url(fame/stars-dm.png) 0 0/90px 90px repeat;box-shadow:inset 4px 0 0 #f2b705,0 0 0 1px #5a4a10}\n    .fm .th.vf .tt{color:#ffe08a}\n    .fm .tag.vtag{background:#f2b705;color:#2a1d00;border-radius:10px;padding:1px 7px}\n  </style>";
const strHash = (text) => {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
};
const mulberry32 = (seed) => () => {
  seed = (seed + 1831565813) | 0;
  let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
  value = (value + Math.imul(value ^ (value >>> 7), value | 61)) ^ value;
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
};
const FORUM_FX = [
  "white",
  "white",
  "purple",
  "pink",
  "yellow",
  "cyan",
  "glow",
  "rainbow",
  "fire",
  "sparkle",
  "banned",
  "boxed",
];
const FORUM_TAGS = [
  ["sell", FL_I18N.L("ACCOUNT_MARKET_SELLING")],
  ["sell", FL_I18N.L("ACCOUNT_MARKET_SELLING")],
  ["sell", FL_I18N.L("ACCOUNT_MARKET_SELLING")],
  ["void", FL_I18N.L("ACCOUNT_MARKET_VOID")],
  ["solar", FL_I18N.L("ACCOUNT_MARKET_SOLAR")],
  ["apollo", FL_I18N.L("ACCOUNT_MARKET_APOLLO")],
];
function forumMeta(acct) {
  const rand = mulberry32(strHash(`${acct.base}:${acct.h}:${socYear()}`));
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const [, socName] = socOf(acct.base);
  const tags = window.GAMERTAGS || [];
  const seller =
    rand() < 0.5 && tags.length
      ? pick(tags)
      : pick([
          "cardistry",
          FL_I18N.L("ACCOUNT_MARKET_SESKO"),
          L("ACCOUNT_MARKET_SCOTTY_ROSS"),
          "ene",
          "woobzey",
          FL_I18N.L("ACCOUNT_MARKET_ROKI"),
          "azusa",
          L("ACCOUNT_MARKET_STAY_HIGH"),
          "GangstaRap",
          FL_I18N.L("ACCOUNT_MARKET_TIRANA"),
          "jealous",
          "vjd",
          "mqb",
          "moar",
          "marcineq",
          "apelido",
          "L",
          "05",
        ]);
  const len = acct.h.length;
  const prefix = len <= 3 ? `${len}L ` : len <= 4 ? "4L " : "";
  const tag = acct.verified ? ["vtag", acct.celeb ? FL_I18N.L("ACCOUNT_MARKET_CELEBRITY") : FL_I18N.L("ACCOUNT_MARKET_VERIFIED")] : pick(FORUM_TAGS);
  const title = acct.celeb
    ? pick([
        L("ACCOUNT_MARKET_S_REAL_FOLLOWERS_SERIOUS_BUYERS", { NAME: acct.celeb.name, SOC_NAME: socName, H: acct.h, FMT_N: fmtN(acct.subs) }),
        L("ACCOUNT_MARKET_VERIFIED_FULL_ACCESS", { SOC_NAME: socName, H: acct.h, NAME: acct.celeb.name }),
        L("ACCOUNT_MARKET_PULLED_FROM_THEIR_TEAM_DON", { SOC_NAME: socName, H: acct.h, NAME: acct.celeb.name }),
        L("ACCOUNT_MARKET_CELEBRITY_BLUE_CHECK_ESCROW_ONLY", { SOC_NAME: socName, H: acct.h }),
      ])
    : acct.verified
      ? pick([
          L("ACCOUNT_MARKET_PRE_VERIFIED_BLUE_CHECK_INCLUDED", { SOC_NAME: socName, H: acct.h }),
          L("ACCOUNT_MARKET_VERIFIED_ACCOUNT_FOLLOWERS", { SOC_NAME: socName, H: acct.h, FMT_N: fmtN(acct.subs) }),
          L("ACCOUNT_MARKET_BLUE_CHECK_CHEAP", { SOC_NAME: socName, H: acct.h }),
        ])
      : pick([
          L("ACCOUNT_MARKET_OG_INSTANT_DELIVERY", { PREFIX: prefix, H: acct.h, SOC_NAME: socName }),
          L("ACCOUNT_MARKET_FULL_ACCESS_EMAIL_CHANGEABLE", { PREFIX: prefix, SOC_NAME: socName, H: acct.h }),
          L("ACCOUNT_MARKET_ORIGINAL_OWNER_MIDDLEMAN_OK", { SOC_NAME: socName, H: acct.h }),
          L("ACCOUNT_MARKET_RARE_HANDLE_CLEAN_HISTORY", { SOC_NAME: socName, H: acct.h }),
          L("ACCOUNT_MARKET_SELLING_PRICE_INSIDE", { H: acct.h, SOC_NAME: socName }),
          L("ACCOUNT_MARKET_ACCOUNT_QUICK_SALE", { H: acct.h, SOC_NAME: socName }),
          L("ACCOUNT_MARKET_OG_VOUCHED_SELLER", { SOC_NAME: socName, H: acct.h }),
        ]);
  const ago = pick([
    L("ACCOUNT_MARKET_MINUTES_AGO", { VALUE: Math.floor(rand() * 59) + 1 }),
    L("ACCOUNT_MARKET_HOURS_AGO", { VALUE: Math.floor(rand() * 11) + 1 }),
    L("ACCOUNT_MARKET_TODAY_01_02_AM"),
    L("ACCOUNT_MARKET_YESTERDAY_09_47_PM"),
    L("ACCOUNT_MARKET_YESTERDAY_06_22_PM"),
    L("ACCOUNT_MARKET_DAYS_AGO", { VALUE: Math.floor(rand() * 6) + 2 }),
  ]);
  const replies = Math.floor(Math.pow(rand(), 2.2) * 1500);
  const joined = Math.min(socYear(), Math.max(2013, socYear() - Math.floor(rand() * 9)));
  const posts = Math.floor(rand() * 4000) + 3;
  const body = [
    pick([
      L("ACCOUNT_MARKET_SELLING_ON", { H: acct.h, SOC_NAME: socName }),
      L("ACCOUNT_MARKET_UP_FOR_GRABS_ON", { H: acct.h, SOC_NAME: socName }),
      L("ACCOUNT_MARKET_LETTING_GO_OF", { H: acct.h, SOC_NAME: socName }),
    ]),
    pick([
      L("ACCOUNT_MARKET_ORIGINAL_OWNER_FULL_EMAIL_ACCESS"),
      L("ACCOUNT_MARKET_CLEAN_NAME_NEVER_BANNED_NEVER"),
      L("ACCOUNT_MARKET_HAD_IT_SINCE_DAY_ONE"),
      L("ACCOUNT_MARKET_COMES_WITH_THE_ORIGINAL_EMAIL"),
    ]),
    pick([
      L("ACCOUNT_MARKET_NO_LOWBALLS_I_KNOW_WHAT"),
      L("ACCOUNT_MARKET_PRICE_IS_FIRM"),
      L("ACCOUNT_MARKET_OPEN_TO_REASONABLE_OFFERS_BUT"),
      L("ACCOUNT_MARKET_FIRST_COME_FIRST_SERVE"),
    ]),
    pick([
      L("ACCOUNT_MARKET_MIDDLEMAN_ACCEPTED"),
      L("ACCOUNT_MARKET_VOUCHES_IN_MY_PROFILE"),
      L("ACCOUNT_MARKET_CRYPTO_ONLY"),
      L("ACCOUNT_MARKET_PAYING_FIRST_IF_YOU_HAVE"),
      L("ACCOUNT_MARKET_DM_ME_I_REPLY_FAST"),
    ]),
  ];
  return {
    seller: seller,
    fx: pick(FORUM_FX),
    tag: tag,
    title: title,
    ago: ago,
    replies: replies,
    joined: joined,
    posts: posts,
    body: body,
  };
}
const CHAT_ICO = '<img class="ci" src="freelife/apple/1f4ac.png" alt="">';
const VBADGE = '<img class="vb" src="social/verify.png" alt="Verified">';
const forumName = (meta) => `<span class="ux ${meta.fx}">${escAttr(meta.seller)}</span>`;
const forumTag = (meta) => `<span class="tag ${meta.tag[0]}">${meta.tag[1]}</span>`;
function openMarketAisle(key) {
  const items = marketListings()[key] || [];
  const [, socName] = socOf(key);
  sTitle.textContent = FL_I18N.L("ACCOUNT_MARKET_NAMES", { TO_UPPER_CASE: socName.toUpperCase() });
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openNameMarket;
  sList.innerHTML = `${FORUM_CSS}<div class="fm"><div class="hd">${FL_I18N.L("ACCOUNT_MARKET_ACCOUNTS_THREADS", { SOC_NAME: socName, QUALITY_WORD: qualityWord((state.nameMarket.quality || {})[key] || 0), LENGTH: items.length })}</div>${items.length
      ? items
          .map((acct, index) => {
            const meta = forumMeta(acct);
            return `<div class="th${acct.verified ? " vf" : ""}" data-nm="${index}"><div class="m"><div class="tt">${forumTag(meta)}${acct.verified ? VBADGE : ""}${escAttr(meta.title)}</div><div class="by">by ${forumName(meta)}</div></div><div class="st">${CHAT_ICO}<b>${fmtN(meta.replies)}</b><br>${meta.ago}</div></div>`;
          })
          .join("")
      : `<div class="hd">${FL_I18N.L("ACCOUNT_MARKET_NO_THREADS_YET_CHECK_BACK")}</div>`}</div>`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-nm]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        forumThread(key, items[+row.dataset.nm]);
      }),
  );
  screen.classList.add("open");
}
function forumThread(key, listing) {
  const meta = forumMeta(listing);
  const [, socName] = socOf(key);
  sTitle.textContent = FL_I18N.L("ACCOUNT_MARKET_THREAD");
  sBack.onclick = () => openMarketAisle(key);
  sList.innerHTML = `${FORUM_CSS}<div class="fm"><div class="th" style="cursor:default"><div class="m"><div class="tt">${forumTag(meta)}${escAttr(meta.title)}</div><div class="by">by ${forumName(meta)} · ${meta.ago} · ${CHAT_ICO}${fmtN(meta.replies)}</div></div></div>
      <div class="post"><div class="pu"><img src="social/market/pfp.png" alt=""><div>${forumName(meta)}<small>${FL_I18N.L("ACCOUNT_MARKET_JOINED_POSTS", { VALUE: meta.tag[1] === "Selling" ? "Member" : `${meta.tag[1]} member`, JOINED: meta.joined, FMT_N: fmtN(meta.posts) })}</small></div></div>
        ${meta.body.map((text) => `<p>${escAttr(text)}</p>`).join("")}
        ${listing.verified ? `<p>${VBADGE}<b>${listing.celeb ? L("ACCOUNT_MARKET_S_VERIFIED_ACCOUNT", { ESC_ATTR: escAttr(listing.celeb.name) }) : L("ACCOUNT_MARKET_VERIFIED_ACCOUNT")}</b> · ${fmtN(listing.subs)} followers${listing.celeb ? L("ACCOUNT_MARKET_YOU_GET_THE_WHOLE_ACCOUNT") : "."}</p>` : ""}
        <div class="price">${FL_I18N.L("ACCOUNT_MARKET_ASKING_PRICE")}<b>${usd(listing.price)}</b>${socName} · @${escAttr(listing.h)}</div>
        <button class="bt" id="fmBuy">${FL_I18N.L("ACCOUNT_MARKET_BUY", { ESC_ATTR: escAttr(listing.h) })}</button><button class="bt gy" id="fmBack">${FL_I18N.L("ACCOUNT_MARKET_BACK_TO_THREADS")}</button></div></div>`;
  sList.scrollTop = 0;
  document.getElementById("fmBack").onclick = () => {
    play("choice");
    openMarketAisle(key);
  };
  document.getElementById("fmBuy").onclick = () => {
    play("choice");
    screen.classList.remove("open");
    setTimeout(() => marketBuyCard(listing), 80);
  };
}
// =================================================================================================
// 2. SELLING ACCOUNTS
// =================================================================================================
const acctWorth = (key) =>
  socBase(key) === "discord"
    ? dcWorth(key)
    : Math.round(
        localPrice(
          nameValue(handleOf(key), key) * marketInflation(socYear()) +
            Math.max(0, state.social[key].subs - (state.social[key].fake || 0)) * 0.05,
        ),
      );
function listAccountCard() {
  const liveCoins = marketCoins().filter((coin) => coin.live);
  const listed = new Set((state.myListings || []).map((listing) => listing.k));
  const socKeys = Object.keys(state.social).filter(
    (key) => socOf(key) && !state.social[key].banned && !listed.has(key) && !socEnded(key) && !notSocial(key),
  );
  if (liveCoins.length) {
    if (socKeys.length) {
      socSelCard({
        icon: "emoji/1f4b8.png",
        title: L("ACCOUNT_MARKET_LIST_AN_ACCOUNT"),
        tag: FL_I18N.L("ACCOUNT_MARKET_MARKET"),
        lead: L("ACCOUNT_MARKET_PICK_AN_ACCOUNT_TO_PUT"),
        label: FL_I18N.L("MONEY_AND_ACCOUNT_4"),
        opts: socKeys.map((key) => `@${showHandle(key)} (${socOf(key)[1]})`),
        btn: FL_I18N.L("MONEY_AND_NEXT"),
        onGo: (index) => setTimeout(() => listPriceCard(socKeys[index], liveCoins), 50),
      });
      return;
    } else {
      return notice(L("ACCOUNT_MARKET_NOTHING_TO_SELL"), L("ACCOUNT_MARKET_YOU_HAVE_NO_ACCOUNTS_TO"), null, true);
    }
  } else {
    return notice(
      L("ACCOUNT_MARKET_NO_CRYPTO_YET"),
      L("ACCOUNT_MARKET_BUYERS_ON_THE_MARKET_PAY"),
      null,
      true,
    );
  }
}
function listPriceCard(key, coins) {
  const base = Math.max(localPrice(25), acctWorth(key));
  const mults = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 5];
  const options = coins.flatMap((coin) =>
    mults.map((mult) => [coin, Math.max(5, Math.round((base * mult) / 5) * 5)]),
  );
  socSelCard({
    icon: `${socIcon(socBase(key))}`,
    title: FL_I18N.L("ACCOUNT_MARKET_SELL", { SHOW_HANDLE: showHandle(key) }),
    tag: FL_I18N.L("ACCOUNT_MARKET_MARKET"),
    lead: "Set an asking price. Ask too much and it could sit for years; ask too little and it goes fast.",
    label: L("ACCOUNT_MARKET_PRICE_AND_COIN"),
    opts: options.map(([coin, price]) => `${usd(price)} in ${coin.tick}`),
    btn: L("ACCOUNT_MARKET_LIST_IT"),
    onGo: (index) => {
      const [coin, price] = options[index];
      const listing = {
        k: key,
        price: price,
        coin: coin.id,
        year: socYear(),
        views: 0,
        up: 0,
        down: 0,
      };
      (state.myListings ||= []).push(listing);
      listingTraffic(listing);
      say(
        L("ACCOUNT_MARKET_I_LISTED_MY_ACCOUNT_ON", { SOC_OF: socOf(key)[1], SHOW_HANDLE: showHandle(key), USD: usd(price) }),
      );
      const ratio = price / Math.max(1, acctWorth(key));
      const worth = acctWorth(key);
      if ((ratio <= 0.6 && worth >= localPrice(3000)) || (ratio <= 0.35 && worth >= localPrice(300))) {
        return sellListing(listing, true);
      }
      openNameMarket();
      notice(
        FL_I18N.L("ACCOUNT_MARKET_LISTED"),
        L("ACCOUNT_MARKET_IS_ON_THE_MARKET_FOR", { SHOW_HANDLE: showHandle(key), USD: usd(price), NAME: coin.name }),
        null,
        true,
      );
    },
  });
}
function listingTraffic(listing) {
  const worth = Math.max(1, acctWorth(listing.k));
  const ratio = listing.price / worth;
  const scale = Math.pow(worth, 0.75) * (0.5 + Math.random());
  const gain = Math.round(scale * Math.min(3, 1 / Math.max(0.3, ratio)) + rint(3, 40));
  listing.views += gain;
  listing.up += Math.round(gain * (0.02 + Math.random() * 0.06) * (ratio < 1 ? 1.6 : ratio < 1.5 ? 1 : 0.5));
  listing.down += Math.round(gain * (0.004 + Math.random() * 0.02) * (ratio > 2 ? 4 : ratio > 1.3 ? 2 : 1));
}
function cancelListingCard(key) {
  const listing = (state.myListings || []).find((item) => item.k === key);
  if (listing) {
    listing.views ??= 0;
    listing.up ??= 0;
    listing.down ??= 0;
    socSelCard({
      icon: `${socIcon(socBase(key))}`,
      title: `@${showHandle(key)}`,
      tag: FL_I18N.L("ACCOUNT_MARKET_MARKET"),
      lead: L("ACCOUNT_MARKET_YOUR_LISTING_ON_THE_USERNAME"),
      rows: [
        [FL_I18N.L("HOUSING_CARS_PRICE"), usd(listing.price)],
        [FL_I18N.L("ACCOUNT_MARKET_LISTED"), listing.year],
        [FL_I18N.L("ACCOUNT_MARKET_VIEWS"), fmtN(listing.views)],
        [FL_I18N.L("ACCOUNT_MARKET_UPVOTES"), `▲ ${fmtN(listing.up)}`],
        [FL_I18N.L("ACCOUNT_MARKET_DOWNVOTES"), `▼ ${fmtN(listing.down)}`],
      ],
      btn: L("ACCOUNT_MARKET_TAKE_IT_OFF_THE_MARKET"),
      onGo: () => {
        state.myListings = state.myListings.filter((item) => item !== listing);
        say(L("ACCOUNT_MARKET_I_TOOK_OFF_THE_USERNAME", { SHOW_HANDLE: showHandle(key) }));
        openNameMarket();
      },
    });
  }
}
function sellListing(listing, instant) {
  const info = window.INVEST && window.INVEST.coinInfo(listing.coin);
  if (!info || !info.live) {
    return false;
  }
  if (!window.INVEST.receiveCoin(listing.coin, listing.price)) {
    return false;
  }
  const [, socName] = socOf(listing.k);
  const handle = showHandle(listing.k);
  delete state.social[listing.k];
  state.myListings = state.myListings.filter((other) => other !== listing);
  say(
    L("ACCOUNT_MARKET_I_SOLD_MY_ACCOUNT_ON", { SOC_NAME: socName, HANDLE: handle, COIN_AMT: coinAmt(info, listing.price), USD: usd(listing.price), VALUE: instant ? FL_I18N.L("ACCOUNT_MARKET_MINUTES_AFTER_LISTING_IT") : "" }),
  );
  const finish = () => {
    crimeSnd("ChaChing");
    notice(
      instant ? L("ACCOUNT_MARKET_SOLD_INSTANTLY") : L("ACCOUNT_MARKET_ACCOUNT_SOLD"),
      `${instant ? L("ACCOUNT_MARKET_SOLD_THE_MOMENT_YOU_LISTED", { HANDLE: handle }) : L("ACCOUNT_MARKET_A_BUYER_BOUGHT_ON", { HANDLE: handle, SOC_NAME: socName })}<br><br>${FL_I18N.L("ACCOUNT_MARKET_YOU_WERE_PAID_IT_S", { COIN_AMT: coinAmt(info, listing.price), USD: usd(listing.price) })}`,
      null,
      true,
    );
  };
  if (instant) {
    openNameMarket();
    finish();
  } else {
    queuePopup(finish);
  }
  return true;
}
function marketSellYear() {
  const mine = state.myListings || [];
  if (mine.length && window.INVEST) {
    for (const listing of [...mine]) {
      if (!state.social[listing.k]) {
        state.myListings = state.myListings.filter((item) => item !== listing);
        continue;
      }
      listing.views ??= 0;
      listing.up ??= 0;
      listing.down ??= 0;
      listingTraffic(listing);
      const ratio = listing.price / Math.max(1, acctWorth(listing.k));
      const odds = Math.max(0.03, Math.min(0.85, 0.75 - (ratio - 1) * 0.45));
      if (chance(odds)) {
        sellListing(listing, false);
      }
    }
  }
}
// =================================================================================================
// 3. BUYING USERNAMES
// =================================================================================================
function marketBuyCard(listing) {
  const [, socName, socLabel] = socOf(listing.base);
  const coins = marketCoins();
  const coinNames = coins.map((coin) => coin.name).join(" or ") || "crypto";
  const payable = coins.filter((coin) => coin.held >= listing.price);
  if (!coins.some((coin) => coin.held >= 1)) {
    return notice(
      L("ACCOUNT_MARKET_CRYPTO_ONLY_2"),
      L("ACCOUNT_MARKET_THE_USERNAME_MARKET_ONLY_TAKES", { COIN_NAMES: coinNames }),
      null,
      true,
    );
  }
  if (!payable.length) {
    return notice(
      L("ACCOUNT_MARKET_NOT_ENOUGH_CRYPTO"),
      L("ACCOUNT_MARKET_COSTS_YOU_DON_T_HOLD", { H: listing.h, USD: usd(listing.price), COIN_NAMES: coinNames }),
      null,
      true,
    );
  }
  const socKeys = Object.keys(state.social).filter((key) => socBase(key) === listing.base);
  const options = listing.verified ? [["new"]] : [...socKeys.map((key) => ["acct", key]), ["new"]];
  const combos = payable.flatMap((coin) => options.map((option) => [coin, option]));
  socSelCard({
    icon: `${socIcon(listing.base)}`,
    title: `@${listing.h}`,
    tag: FL_I18N.L("ACCOUNT_MARKET_MARKET"),
    lead: L("ACCOUNT_MARKET_BUY_THE_USERNAME_ON_THE", { SOC_NAME: socName, H: listing.h }),
    rows: [
      [FL_I18N.L("HOUSING_CARS_PRICE"), usd(listing.price)],
      [FL_I18N.L("ACCOUNT_MARKET_RARITY"), valueWord(nameValue(listing.h, listing.base))],
      ...payable.map((t) => [`In ${t.name}`, coinAmt(t, listing.price)]),
      ...payable
        .filter((coin) => window.SIMSWAP && SIMSWAP.trail(coin.id))
        .map((coin) => [FL_I18N.L("ACCOUNT_MARKET_TRACEABILITY", { TICK: coin.tick }), SIMSWAP.trail(coin.id)]),
    ],
    label: L("ACCOUNT_MARKET_PAY_WITH_AND_PUT_IT"),
    opts: combos.map(
      ([coin, pair]) =>
        `${coin.tick} → ${pair[0] === "new" ? L("ACCOUNT_MARKET_A_NEW_ACCOUNT", { SOC_NAME: socName }) : `@${handleOf(pair[1])}`}`,
    ),
    btn: L("MILEV_GREENBERETS_BUY_IT"),
    onGo: (index) => {
      const [coin, pair] = combos[index];
      const spent = window.INVEST.spendCoin(coin.id, listing.price);
      if (spent + 1 < listing.price) {
        return notice(L("ACCOUNT_MARKET_NOT_ENOUGH_CRYPTO"), L("ACCOUNT_MARKET_YOU_DON_T_HOLD_ENOUGH", { NAME: coin.name }), null, true);
      }
      const market = state.nameMarket;
      market.plats[listing.base] = (market.plats[listing.base] || []).filter((other) => other !== listing);
      (state.socialNPC ||= {})[`${listing.base}:${listing.h}`] = null;
      let key = pair[1];
      let oldHandle = null;
      if (pair[0] === "new") {
        let suffix = 2;
        key = listing.base;
        if (state.social[key]) {
          while (state.social[`${listing.base}~${suffix}`]) {
            suffix++;
          }
          key = `${listing.base}~${suffix}`;
        }
        state.social[key] = {
          subs: listing.subs || 0,
          fake: 0,
          posts: listing.verified ? rint(200, 4000) : 0,
          views: (listing.subs || 0) * rint(5, 30),
          years: 0,
          momentum: listing.celeb ? 5 : 0,
          postsYear: 0,
          viewsYear: 0,
          monet: false,
          verified: !!listing.verified,
          banned: false,
          appealAt: 0,
          buysYear: 0,
          botYears: [],
          handle: listing.h,
          bought: true,
          ...(listing.celeb
            ? {
                stolen: {
                  name: listing.celeb.name,
                  big: listing.celeb.big,
                  age: state.age,
                  price: listing.price,
                },
              }
            : {}),
        };
        linkEmail(key, ((state.emails || []).find((acct) => !acct.hacked) || {}).addr);
      } else {
        oldHandle = handleOf(key);
        state.social[key].handle = listing.h;
      }
      const simSpent = window.SIMSWAP
        ? SIMSWAP.spent(coin.id, spent, {
            k: key,
            h: listing.h,
            n: socName,
            celeb: !!listing.celeb,
          })
        : 0;
      renderStats();
      if (listing.verified) {
        socialStarCheck();
      }
      say(
        listing.celeb
          ? L("ACCOUNT_MARKET_I_BOUGHT_S_ACCOUNT_ON", { NAME: listing.celeb.name, SOC_NAME: socName, H: listing.h, COIN_AMT: coinAmt(coin, listing.price), USD: usd(listing.price) })
          : L("ACCOUNT_MARKET_I_BOUGHT_THE_ON_THE", { VALUE: listing.verified ? "verified " : "", SOC_NAME: socName, VALUE_2: listing.verified ? "account" : "username", H: listing.h, COIN_AMT: coinAmt(coin, listing.price), USD: usd(listing.price) }),
      );
      openSocialAccount(key);
      screen.classList.add("open");
      if (pair[0] === "new") {
        askPw(key, socName);
      }
      notice(
        L("ACCOUNT_MARKET_YOURS_NOW"),
        listing.celeb
          ? `${FL_I18N.L("ACCOUNT_MARKET_YOU_PAID_FOR_S_VERIFIED", { COIN_AMT: coinAmt(coin, listing.price), NAME: listing.celeb.name, SOC_NAME: socName, H: listing.h, FMT_N: fmtN(listing.subs) })}<br><br>${FL_I18N.L("ACCOUNT_MARKET_S_TEAM_WILL_BE_LOOKING", { NAME: listing.celeb.name })}`
          : L("ACCOUNT_MARKET_YOU_PAID_FOR", { COIN_AMT: coinAmt(coin, listing.price), H: listing.h, VALUE: oldHandle ? FL_I18N.L("ACCOUNT_MARKET_YOUR_ACCOUNT_IS_NOW", { OLD_HANDLE: oldHandle, H: listing.h }) : FL_I18N.L("ACCOUNT_MARKET_IT_S_ON_A_NEW", { SOC_NAME: socName, L: listing.verified ? L("ACCOUNT_MARKET_BLUE_CHECK_AND_ALL") : "" }), VALUE_2: simSpent ? `<br><br>${FL_I18N.L("ACCOUNT_MARKET_SOME_OF_THAT_CAME_FROM", { NAME: coin.name, H: listing.h })}` : "" }),
        null,
        true,
      );
    },
  });
}
// =================================================================================================
// 4. DISCORD BADGES AND WORTH
// =================================================================================================
const DC_BADGE = {
  staff: L("ACCOUNT_MARKET_DISCORD_STAFF"),
  partner: L("ACCOUNT_MARKET_PARTNERED_SERVER_OWNER"),
  bravery: L("ACCOUNT_MARKET_HYPESQUAD_BRAVERY"),
  brilliance: L("ACCOUNT_MARKET_HYPESQUAD_BRILLIANCE"),
  balance: L("ACCOUNT_MARKET_HYPESQUAD_BALANCE"),
  bughunter: L("ACCOUNT_MARKET_BUG_HUNTER"),
  bughunter2: L("ACCOUNT_MARKET_GOLD_BUG_HUNTER"),
  early: L("ACCOUNT_MARKET_EARLY_SUPPORTER"),
  earlybot: L("ACCOUNT_MARKET_EARLY_VERIFIED_BOT_DEVELOPER"),
  activedev: L("ACCOUNT_MARKET_ACTIVE_DEVELOPER"),
  modalumni: L("ACCOUNT_MARKET_MODERATOR_PROGRAMS_ALUMNI"),
  nitro: FL_I18N.L("SOCIAL_ACCOUNTS_NITRO"),
  legacy: L("ACCOUNT_MARKET_ORIGINALLY_KNOWN_AS"),
  quest: L("ACCOUNT_MARKET_COMPLETED_A_QUEST"),
  orbs: L("ACCOUNT_MARKET_ORBS_APPRENTICE"),
};
const NITRO_TIERS = [
  [72, "opal", FL_I18N.L("ACCOUNT_MARKET_OPAL")],
  [60, "ruby", FL_I18N.L("AVATAR_AND_RUBY")],
  [36, "emerald", FL_I18N.L("AVATAR_AND_EMERALD")],
  [24, "diamond", FL_I18N.L("ACCOUNT_MARKET_DIAMOND")],
  [12, "platinum", FL_I18N.L("ACCOUNT_MARKET_PLATINUM")],
  [6, "gold", FL_I18N.L("ACCOUNT_MARKET_GOLD")],
  [3, "silver", FL_I18N.L("AVATAR_AND_SILVER")],
  [1, "bronze", FL_I18N.L("AVATAR_AND_BRONZE")],
];
const DC_WIN = {
  earlybot: 2020,
  bug: [2016, 2023],
  mod: [2019, 2022],
};
const BOOST_TIERS = [24, 18, 15, 12, 9, 6, 3, 2, 1];
const DC_PRICE = {
  nitro: 100,
  boost: 60,
};
const dcOf = (key) =>
  (state.social[key].dc ||= {
    nitroMonths: 0,
    nitroOn: false,
    boostMonths: 0,
    boostOn: false,
    firstNitro: 0,
    quests: 0,
  });
const dcStaff = () => !!state.job && state.job.emp === "Discord";
function dcBadges(key) {
  const acct = state.social[key];
  const dc = dcOf(key);
  const year = socYear();
  const badges = [];
  if (dcStaff()) {
    badges.push(["staff", DC_BADGE.staff]);
  }
  if (dc.partner) {
    badges.push(["partner", DC_BADGE.partner]);
  }
  if (dc.house) {
    badges.push([dc.house, DC_BADGE[dc.house]]);
  }
  if (dc.bugs >= 2) {
    badges.push(["bughunter2", DC_BADGE.bughunter2]);
  } else if (dc.bugs) {
    badges.push(["bughunter", DC_BADGE.bughunter]);
  }
  if (dc.firstNitro && dc.firstNitro <= 2018) {
    badges.push(["early", DC_BADGE.early]);
  }
  if (dc.botVerified && dc.botVerified <= DC_WIN.earlybot) {
    badges.push(["earlybot", DC_BADGE.earlybot]);
  }
  if (dc.bot && year >= 2022) {
    badges.push(["activedev", DC_BADGE.activedev]);
  }
  if (dc.modAlumni) {
    badges.push(["modalumni", DC_BADGE.modalumni]);
  }
  if (dc.nitroOn) {
    const tier = NITRO_TIERS.find(([months]) => dc.nitroMonths >= months);
    badges.push(
      year >= 2025 && tier
        ? [`nitro-${tier[1]}`, L("ACCOUNT_MARKET_NITRO_MONTHS", { TIER: tier[2], NITRO_MONTHS: dc.nitroMonths })]
        : ["nitro", L("ACCOUNT_MARKET_NITRO_MONTHS_2", { NITRO_MONTHS: dc.nitroMonths })],
    );
  }
  if (dc.boostOn) {
    const boost = BOOST_TIERS.find((months) => dc.boostMonths >= months);
    if (boost) {
      badges.push([`boost-${boost}`, L("ACCOUNT_MARKET_SERVER_BOOSTER_MONTHS", { BOOST_MONTHS: dc.boostMonths })]);
    }
  }
  if (year >= 2023 && socYear() - (acct.years || 0) < 2023) {
    badges.push(["legacy", DC_BADGE.legacy]);
  }
  if (dc.quests) {
    badges.push(["quest", DC_BADGE.quest]);
  }
  if (dc.quests >= 3 && year >= 2025) {
    badges.push(["orbs", DC_BADGE.orbs]);
  }
  return badges;
}
const DC_BADGE_WORTH = {
  early: 1500,
  earlybot: 4000,
  bughunter: 3000,
  bughunter2: 8000,
  modalumni: 800,
  partner: 5000,
  legacy: 400,
  activedev: 200,
  bravery: 50,
  brilliance: 50,
  balance: 50,
  quest: 30,
  orbs: 60,
  "nitro-opal": 450,
  "nitro-ruby": 320,
  "nitro-emerald": 240,
  "nitro-diamond": 170,
  "boost-24": 140,
  "boost-18": 90,
};
const dcWorth = (key) =>
  Math.round(
    localPrice(
      nameValue(handleOf(key), "discord") +
        dcBadges(key).reduce((sum, [badge]) => sum + (DC_BADGE_WORTH[badge] || 0), 0) *
          Math.max(0.3, dcYearMult()),
    ),
  );
const svgUri = (svg) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${svg}</svg>`)}`;
// =================================================================================================
// 5. ROBUX ICONS AND THE ERA
// =================================================================================================
const ROBUX_ICONS = [
  [2007, "social/roblox/robux-2007.png"],
  [2008, "social/roblox/robux-2008.png"],
  [2014, "social/roblox/robux-2014.png"],
  [2017, "social/roblox/robux-2017.png"],
  [
    2019,
    svgUri(
      '<polygon points="32,5 55,18.5 55,45.5 32,59 9,45.5 9,18.5" fill="none" stroke="#ececec" stroke-width="7" stroke-linejoin="miter"/><rect x="24" y="24" width="16" height="16" fill="#ececec"/>',
    ),
  ],
  [2022, "social/roblox/robux.png"],
];
const eraIcon = (ranges, year) => ([...ranges].reverse().find(([range]) => year >= range) || ranges[0])[1];
const robuxIcon = () => eraIcon(ROBUX_ICONS, socYear());
const tixIcon = () => "social/roblox/tix.png";
const ROBUX_YEAR = 2007;
const TIX_YEARS = [2007, 2015];
const RBX_CLUB_END = 2018;
const RBX_CLUB = [
  [L("ACCOUNT_MARKET_BUILDERS_CLUB"), 2007, 15],
  [L("ACCOUNT_MARKET_TURBO_BUILDERS_CLUB"), 2008, 35],
  [L("ACCOUNT_MARKET_OUTRAGEOUS_BUILDERS_CLUB"), 2008, 60],
];
const RBX_PREM = [
  [L("ACCOUNT_MARKET_PREMIUM_450"), 59.88, 450],
  [L("ACCOUNT_MARKET_PREMIUM_1000"), 119.88, 1000],
  [L("ACCOUNT_MARKET_PREMIUM_2200"), 239.88, 2200],
];
const BC_PRICE = {
  month: [5.95, 11.95, 19.95],
  "6mo": [29.95, 44.95, 69.95],
  year: [57.95, 85.95, 129.95],
  life: [199.95, 299.95, 349.95],
};
const BC_PLAN = {
  month: FL_I18N.L("ACCOUNT_MARKET_MONTHLY"),
  "6mo": "6 Months",
  year: "12 Months",
  life: FL_I18N.L("ACCOUNT_MARKET_LIFETIME"),
};
const bcPlanName = (plan) =>
  socYear() > 2013 && plan === "year" ? FL_I18N.L("ACCOUNT_MARKET_ANNUALLY") : BC_PLAN[plan] || "12 Months";
const bcRenewCost = (plan, period) => (period === "month" ? BC_PRICE.month[plan] * 12 : BC_PRICE.year[plan]);
const RBX_PACKS = [
  [400, 4.99],
  [800, 9.99],
  [1700, 19.99],
  [4500, 49.99],
  [10000, 99.99],
];
const RBX_TIER = ["bc", "tbc", "obc"];
const rbxClubIcon = (club = 0) =>
  socYear() >= RBX_CLUB_END
    ? "social/roblox/premium.png"
    : `social/roblox/${RBX_TIER[club ?? 0] || "bc"}.png`;
const RBX_HATS = [
  L("ACCOUNT_MARKET_BUILDERS_CLUB_HARD_HAT"),
  L("ACCOUNT_MARKET_TURBO_BUILDERS_CLUB_HARD_HAT"),
  L("ACCOUNT_MARKET_OUTRAGEOUS_BUILDERS_CLUB_HARD_HAT"),
];
// =================================================================================================
// 6. ROBLOX INVENTORY, ROBUX AND PREMIUM
// =================================================================================================
function rbxGiveHat(rbx, tier) {
  const hatId = `hat-${RBX_TIER[tier]}`;
  rbx.inv ||= [];
  if (!rbx.inv.some((hat) => hat.id === hatId)) {
    rbx.inv.push({
      id: hatId,
      name: RBX_HATS[tier],
      y: socYear(),
    });
  }
}
function openRobloxInventory(key) {
  const rbx = rbxOf(key);
  sTitle.textContent = FL_I18N.L("ACCOUNT_MARKET_INVENTORY");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openSocialAccount(key);
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("ACCOUNT_MARKET_HATS")}</div>` +
    (rbx.inv || [])
      .map(
        (item) =>
          `<div class="row"><img src="social/roblox/${item.id}.png"><div class="t"><b>${item.name}</b><span>${FL_I18N.L("ACCOUNT_MARKET_GOT_IT_IN", { Y: item.y })}</span></div></div>`,
      )
      .join("");
  sList.scrollTop = 0;
}
const rbxOf = (key) =>
  (state.social[key].rbx ||= {
    robux: 0,
    tix: 0,
    club: null,
    prem: null,
  });
const tixEra = () => socYear() >= TIX_YEARS[0] && socYear() <= TIX_YEARS[1];
const tixRate = () =>
  state.rbxRate && state.rbxRate.y === socYear()
    ? state.rbxRate.r
    : (state.rbxRate = {
        y: socYear(),
        r: rint(10, 20),
      }).r;
function robloxRows(key) {
  const rbx = rbxOf(key);
  const year = socYear();
  const makeRow = (id, icon, label, detail, locked) =>
    `<div class="row sm${locked ? " dis" : ""}" ${locked ? "" : `data-rb="${id}"`}><img src="${icon}"><div class="t"><b>${label}</b><span>${detail}</span></div>${locked ? "" : DOTS}</div>`;
  const clubText =
    rbx.club != null
      ? `${RBX_CLUB[rbx.club][0]} (${bcPlanName(rbx.plan)})`
      : rbx.prem != null
        ? FL_I18N.L("ACCOUNT_MARKET_ROBLOX", { RBX_PREM: RBX_PREM[rbx.prem][0], VALUE: rbx.premLife ? FL_I18N.L("ACCOUNT_MARKET_LIFETIME_2") : "" })
        : "";
  const clubIcon = rbxClubIcon(rbx.club);
  const invCount = (rbx.inv || []).length;
  return (
    `<div class="sec">${FL_I18N.L("ACCOUNT_MARKET_WALLET")}</div>` +
    (year < ROBUX_YEAR
      ? makeRow("robux", robuxIcon(), FL_I18N.L("ACCOUNT_MARKET_ROBUX"), L("ACCOUNT_MARKET_COMING_IN", { ROBUX_YEAR: ROBUX_YEAR }), true)
      : makeRow("robux", robuxIcon(), `R$ ${fmtN(rbx.robux)}`, L("ACCOUNT_MARKET_ROBUX_BUY_MORE"))) +
    (tixEra()
      ? makeRow("tix", tixIcon(), FL_I18N.L("ACCOUNT_MARKET_TIX", { FMT_N: fmtN(rbx.tix) }), `Trade Tix for Robux (${tixRate()} Tix = R$ 1)`)
      : "") +
    (year < RBX_CLUB[0][1]
      ? makeRow("club", clubIcon, L("ACCOUNT_MARKET_BUILDERS_CLUB"), L("ACCOUNT_MARKET_COMING_IN_2", { RBX_CLUB: RBX_CLUB[0][1] }), true)
      : makeRow(
          "club",
          clubIcon,
          year >= RBX_CLUB_END ? L("ACCOUNT_MARKET_ROBLOX_PREMIUM") : L("ACCOUNT_MARKET_BUILDERS_CLUB"),
          clubText
            ? FL_I18N.L("ACCOUNT_MARKET_MEMBER", { CLUB_TEXT: clubText })
            : year >= RBX_CLUB_END
              ? L("ACCOUNT_MARKET_SUBSCRIBE_TO_PREMIUM")
              : L("ACCOUNT_MARKET_JOIN_BUILDERS_CLUB"),
        )) +
    (invCount
      ? makeRow(
          "inv",
          `social/roblox/${rbx.inv[rbx.inv.length - 1].id}.png`,
          FL_I18N.L("ACCOUNT_MARKET_INVENTORY_2"),
          FL_I18N.L("ACCOUNT_MARKET_ITEM", { INV_COUNT: invCount, VALUE: invCount > 1 ? "s" : "" }),
        )
      : "")
  );
}
function robloxAction(key, action, message) {
  const rbx = rbxOf(key);
  const year = socYear();
  if (action === "inv") {
    return openRobloxInventory(key);
  }
  if (action === "robux") {
    return socSelCard({
      icon: robuxIcon(),
      title: L("ACCOUNT_MARKET_BUY_ROBUX"),
      tag: FL_I18N.L("EMAIL_POOL_ROBLOX"),
      lead: `${FL_I18N.L("ACCOUNT_MARKET_YOU_HAVE_R", { FMT_N: fmtN(rbx.robux) })}<br><br>${FL_I18N.L("ACCOUNT_MARKET_BUY_MORE_ROBUX_TODAY")}`,
      label: L("ACCOUNT_MARKET_PICK_A_PACK"),
      opts: RBX_PACKS.map(([amount, price]) => `R$ ${fmtN(amount)} (${usd(localPrice(price))})`),
      btn: L("ACCOUNT_MARKET_BUY_ROBUX"),
      onGo: (index) => {
        const [robux, cost] = RBX_PACKS[index];
        const price = localPrice(cost);
        if (state.money < price) {
          return notice(L("JOBS_AND_NOT_ENOUGH"), L("ACCOUNT_MARKET_YOU_NEED_FOR_R", { USD: usd(price), FMT_N: fmtN(robux) }), null, true);
        }
        state.money -= price;
        rbx.robux += robux;
        renderStats();
        say(L("ACCOUNT_MARKET_I_BOUGHT_R_ON_ROBLOX", { FMT_N: fmtN(robux), USD: usd(price) }));
        notice(FL_I18N.L("ACCOUNT_MARKET_ROBUX_2"), L("ACCOUNT_MARKET_YOU_BOUGHT_R_YOU_NOW", { FMT_N: fmtN(robux), FMT_N_2: fmtN(rbx.robux) }), message, true);
      },
    });
  }
  if (action === "tix") {
    const rate = tixRate();
    const tix = Math.floor(rbx.tix / rate);
    return socSelCard({
      icon: tixIcon(),
      title: L("ACCOUNT_MARKET_TRADE_CURRENCY"),
      tag: FL_I18N.L("EMAIL_POOL_ROBLOX"),
      lead: L("ACCOUNT_MARKET_YOU_HAVE_TIX_THIS_YEAR", { FMT_N: fmtN(rbx.tix), RATE: rate }),
      rows: [[L("ACCOUNT_MARKET_YOU_GET"), `R$ ${fmtN(tix)}`]],
      btn: L("ACCOUNT_MARKET_TRADE_ALL_MY_TIX"),
      onGo: () => {
        if (!tix) {
          return notice(L("ACCOUNT_MARKET_NOT_ENOUGH_TIX"), L("ACCOUNT_MARKET_YOU_NEED_AT_LEAST_TIX", { RATE: rate }), null, true);
        }
        rbx.tix -= tix * rate;
        rbx.robux += tix;
        say(L("ACCOUNT_MARKET_I_TRADED_MY_TIX_FOR", { FMT_N: fmtN(tix) }));
        notice(FL_I18N.L("ACCOUNT_MARKET_TRADED"), L("ACCOUNT_MARKET_YOU_TRADED_TIX_FOR_R", { FMT_N: fmtN(tix * rate), FMT_N_2: fmtN(tix) }), message, true);
      },
    });
  }
  if (action === "club" && year < RBX_CLUB_END) {
    return openBuildersClub(key);
  }
  if (action === "club") {
    const prem = rbx.prem;
    const hasPrem = prem != null;
    const premName = (tier) => FL_I18N.L("ACCOUNT_MARKET_ROBLOX_2", { RBX_PREM: RBX_PREM[tier][0] });
    const premCost = (tier) => localPrice(RBX_PREM[tier][1]);
    const premMonthly = (tier) => FL_I18N.L("ACCOUNT_MARKET_R_A_MONTH", { FMT_N: fmtN(RBX_PREM[tier][2]) });
    if (hasPrem && rbx.premLife) {
      return notice(
        FL_I18N.L("ACCOUNT_MARKET_LIFETIME"),
        L("ACCOUNT_MARKET_YOU_RE_A_MEMBER_FOR", { PREM_NAME: premName(prem), PREM_MONTHLY: premMonthly(prem) }),
        null,
        true,
      );
    } else {
      return socSelCard(
        hasPrem
          ? {
              icon: rbxClubIcon(prem),
              title: FL_I18N.L("ACCOUNT_MARKET_PREMIUM"),
              tag: FL_I18N.L("EMAIL_POOL_ROBLOX"),
              lead: L("ACCOUNT_MARKET_YOU_RE_A_MEMBER_IT", { PREM_NAME: premName(prem), PREM_MONTHLY: premMonthly(prem), USD: usd(premCost(prem)) }),
              btn: L("ACCOUNT_MARKET_CANCEL_MEMBERSHIP"),
              onGo: () => {
                rbx.prem = null;
                say(L("ACCOUNT_MARKET_I_CANCELED_MY_MEMBERSHIP", { PREM_NAME: premName(prem) }));
                notice(FL_I18N.L("ACCOUNT_MARKET_CANCELED"), L("ACCOUNT_MARKET_YOU_RE_NO_LONGER_A", { PREM_NAME: premName(prem) }), message, true);
              },
            }
          : {
              icon: rbxClubIcon(),
              title: FL_I18N.L("ACCOUNT_MARKET_PREMIUM"),
              tag: FL_I18N.L("EMAIL_POOL_ROBLOX"),
              lead: L("ACCOUNT_MARKET_SUBSCRIBE_TO_ROBLOX_PREMIUM_AND"),
              label: L("ACCOUNT_MARKET_PICK_A_MEMBERSHIP"),
              opts: RBX_PREM.map(
                (tier, choice) => `${premName(choice)}: ${premMonthly(choice)} (${usd(premCost(choice))}/yr)`,
              ),
              btn: FL_I18N.L("KID_EVENTS_JOIN"),
              onGo: (tier) => {
                if (state.money < premCost(tier)) {
                  return notice(L("JOBS_AND_NOT_ENOUGH"), L("ACCOUNT_MARKET_YOU_NEED", { USD: usd(premCost(tier)) }), null, true);
                }
                const yearly = RBX_PREM[tier][2] * 12;
                state.money -= premCost(tier);
                rbx.robux += yearly;
                rbx.prem = tier;
                rbx.premLife = false;
                rbxGiveHat(rbx, tier);
                renderStats();
                say(L("ACCOUNT_MARKET_I_JOINED_ON_ROBLOX_AND", { PREM_NAME: premName(tier), RBX_HATS: RBX_HATS[tier] }));
                notice(
                  L("ACCOUNT_MARKET_WELCOME"),
                  L("ACCOUNT_MARKET_YOU_RE_NOW_A_MEMBER", { PREM_NAME: premName(tier), FMT_N: fmtN(yearly), RBX_HATS: RBX_HATS[tier] }),
                  message,
                  true,
                );
              },
            },
      );
    }
  }
}
// =================================================================================================
// 7. BUILDERS CLUB
// =================================================================================================
const BCW_CSS =
  "<style>\n    .bcw{background:#fff;color:#333;font-family:Verdana,Arial,sans-serif;padding:12px 10px 18px;min-height:100%;box-sizing:border-box}\n    .bcw img{display:block}\n    .bcw-mem{background:#fff8d6;border:1px solid #e3c75a;color:#5a4a00;font-size:12px;padding:8px 10px;margin-bottom:10px;line-height:1.45}\n    .bcw-mem a{color:#0b5cad;text-decoration:underline;cursor:pointer}\n    .bcw-banner{width:100%;height:auto;margin:0 auto 10px}\n    .bcw-box{border:1px solid #c9c9c9;background:linear-gradient(#ececec,#fff 120px);padding:8px 6px 10px}\n    .bcw-h{font-family:'Trebuchet MS',Arial,sans-serif;font-style:italic;font-size:16px;color:#7a9ccb;margin:6px 2px 4px;letter-spacing:-.3px}\n    .bcw-h .tb{color:#8a9a1e}\n    .bcw-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:6px}\n    .bcw-tiles img{width:100%;height:auto;cursor:pointer;border-radius:5px}\n    .bcw-tiles img:active{transform:scale(.97)}\n    .bcw-tiles img.cur,.bcw14 .bcw-btn.cur{outline:3px solid #ffd400;outline-offset:1px}\n    .bcw13 table{width:100%;border-collapse:collapse;margin-top:12px;font-size:10.5px;color:#2e5c9a;table-layout:fixed}\n    .bcw13 th{font-weight:normal;font-size:11px;color:#2b5ea7;padding:8px 2px;border-left:1px solid #d4d4d4;vertical-align:bottom}\n    .bcw13 td{padding:7px 2px;text-align:center;border-left:1px solid #d4d4d4;line-height:1.3}\n    .bcw13 tr:nth-child(even) td{background:#e8eefb}\n    .bcw13 td.lab{text-align:left;border-left:none}\n    .bcw13 td.lab div{display:flex;align-items:center;gap:5px}\n    .bcw13 td.lab img{width:22px;height:22px;object-fit:contain;flex:none}\n    .bcw13 td img.vh{width:26px;height:22px;object-fit:contain;margin:0 auto}\n    .bcw-foot{font-size:10px;color:#222;margin-top:10px;line-height:1.7}\n    .bcw-foot a{color:#0b5cad}\n    .bcw14{font-family:'Source Sans Pro','Segoe UI',Arial,sans-serif}\n    .bcw14 .bcw-t{font-size:22px;font-weight:600;color:#333;margin:2px 0 14px}\n    .bcw14 .g{display:grid;grid-template-columns:1.25fr repeat(4,1fr);align-items:center}\n    .bcw14 .nm{text-align:center;font-size:17px;font-weight:300;color:#333}\n    .bcw14 .ci img{width:58px;height:58px;margin:6px auto 12px}\n    .bcw14 .r>div{font-size:11px;padding:5px 2px;border-bottom:1px solid #ddd;text-align:center;font-weight:600;color:#222}\n    .bcw14 .r>div:first-child{text-align:left;font-weight:600}\n    .bcw14 .no{color:#d0021b}.bcw14 .gr{color:#24a624}\n    .bcw14 .note{text-align:center;font-size:10.5px;font-weight:600;margin:6px 0 18px}\n    .bcw14 .pr{display:grid;grid-template-columns:1.25fr repeat(3,1fr)}\n    .bcw14 .pr>div{border-left:1px solid #ddd;text-align:center;padding:4px 2px 8px}\n    .bcw14 .pr>div:first-child{border-left:none;display:flex;flex-direction:column;justify-content:space-around}\n    .bcw14 .pr>div:first-child hr{border:none;border-top:1px solid #ccc;width:80%;margin:28px 0 0}\n    .bcw14 .pl{font-size:12px;color:#333;margin:10px 0 6px}\n    .bcw-btn{display:inline-block;min-width:70%;padding:6px 4px;color:#fff;font-size:14px;font-weight:600;cursor:pointer;\n      background:linear-gradient(#3cb73c,#0d8a12);border:1px solid #0a6b0d;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}\n    .bcw-btn:active{background:linear-gradient(#0d8a12,#3cb73c)}\n  </style>";
function bcPage2013(rbx, cols) {
  const tiers = ["bc", "tbc", "obc"];
  const same = (value) => cols.map(() => value);
  const row = (id, title, note, cellsOf) =>
    `<tr><td class="lab"><div><img src="social/roblox/bc2013/i-${id}.png" alt="">${title}</div></td><td>${note}</td>${cellsOf.map((cell) => `<td>${cell}</td>`).join("")}</tr>`;
  const cells = (rowData) => cols.map((col) => rowData[col]);
  return `<img class="bcw-banner" src="social/roblox/bc2013/banner.png" alt="Get More with Builders Club">
      <div class="bcw-box">${cols.map((tier) => `<div class="bcw-h">${((pos) => (pos === 0 ? L("ACCOUNT_MARKET_BUILDERS_CLUB") : `<span class="tb">${pos === 1 ? FL_I18N.L("ACCOUNT_MARKET_TURBO") : FL_I18N.L("ACCOUNT_MARKET_OUTRAGEOUS")}</span> ${FL_I18N.L("ACCOUNT_MARKET_BUILDERS_CLUB")}`))(tier)}</div><div class="bcw-tiles">${["month", "6mo", "year", "life"].map((pick) => `<img class="${((club, plan) => (rbx.club === club && (rbx.plan || "year") === plan ? " cur" : ""))(tier, pick).trim()}" data-bc="${tier}:${pick}" src="social/roblox/bc2013/${tiers[tier]}-${pick}.png" alt="${BC_PLAN[pick]}">`).join("")}</div>`).join("")}
      <table><thead><tr><th style="border-left:none;width:28%">${FL_I18N.L("ACCOUNT_MARKET_BENEFITS")}</th><th>${FL_I18N.L("ACCOUNT_MARKET_FREE_ACCOUNT")}</th>${cols.map((idx) => `<th>${RBX_CLUB[idx][0]}</th>`).join("")}</tr></thead><tbody>
        ${row("places", L("ACCOUNT_MARKET_ACTIVE_PLACES"), "1", cells(["10", "25", "100"]))}
        ${row("robux", L("ACCOUNT_MARKET_DAILY_ROBUX"), FL_I18N.L("JOBS_NONE"), cells(["15 R$", "35 R$", "60 R$"]))}
        ${row("sell", L("ACCOUNT_MARKET_SELL_STUFF"), L("WAR_AND_NO"), same(FL_I18N.L("WAR_AND_YES")))}
        ${row("ads", L("ACCOUNT_MARKET_SEE_ADS"), FL_I18N.L("WAR_AND_YES"), same(L("WAR_AND_NO")))}
        ${row(
    "hat",
    L("ACCOUNT_MARKET_VIRTUAL_HAT"),
    FL_I18N.L("JOBS_NONE"),
    cols.map((tierIdx) => `<img class="vh" src="social/roblox/bc2013/vhat-${tiers[tierIdx]}.png" alt="">`),
  )}
        ${row("gear", L("ACCOUNT_MARKET_BONUS_GEAR_ITEM"), L("WAR_AND_NO"), cells([L("WAR_AND_NO"), FL_I18N.L("WAR_AND_YES"), FL_I18N.L("WAR_AND_YES")]))}
        ${row("bonus", L("ACCOUNT_MARKET_SIGNING_BONUS"), FL_I18N.L("JOBS_NONE"), same(L("ACCOUNT_MARKET_100_R_FOR_INITIAL_PURCHASE")))}
        ${row("groups", L("ACCOUNT_MARKET_CREATE_GROUPS"), L("WAR_AND_NO"), cells(["Yes (10)", "Yes (20)", "Yes (100)"]))}
        ${row("join", L("ACCOUNT_MARKET_JOIN_GROUPS"), L("ACCOUNT_MARKET_YES_5"), cells(["Yes (10)", "Yes (20)", "Yes (100)"]))}
        ${row("badges", L("ACCOUNT_MARKET_CREATE_BADGES"), L("WAR_AND_NO"), same(FL_I18N.L("WAR_AND_YES")))}
        ${row("beta", L("ACCOUNT_MARKET_BC_BETA_FEATURES"), L("WAR_AND_NO"), same(FL_I18N.L("WAR_AND_YES")))}
        ${row("servers", L("ACCOUNT_MARKET_PERSONAL_SERVERS"), L("WAR_AND_NO"), same(FL_I18N.L("WAR_AND_YES")))}
        ${row("trade", L("ACCOUNT_MARKET_TRADE_SYSTEM"), L("WAR_AND_NO"), same(FL_I18N.L("WAR_AND_YES")))}
      </tbody></table>
      <div class="bcw-foot">${FL_I18N.L("ACCOUNT_MARKET_FOR_MORE_INFORMATION_READ_OUR")} <a>${FL_I18N.L("ACCOUNT_MARKET_BUILDERS_CLUB_FAQS")}</a>.<br>${FL_I18N.L("ACCOUNT_MARKET_ALL_ITEMS_AND_GEAR_ARE")}<br>${FL_I18N.L("ACCOUNT_MARKET_ALL_SALES_ARE_FINAL_PLEASE")} <a>${FL_I18N.L("SOCIAL_ACCOUNTS_TERMS")} &amp; ${FL_I18N.L("ACCOUNT_MARKET_CONDITIONS")}</a> ${FL_I18N.L("ACCOUNT_MARKET_FOR_MORE_INFORMATION")}</div></div>`;
}
function bcPage2014(rbx) {
  const none = `<span class="no">${FL_I18N.L("WAR_AND_NO")}</span>`;
  const rowOf = (label, ...cells) =>
    `<div class="g r"><div>${label}</div>${cells.map((cell) => `<div>${cell}</div>`).join("")}</div>`;
  const priceOf = (tier, plan) =>
    `<div class="pl">${plan === "month" ? FL_I18N.L("ACCOUNT_MARKET_MONTHLY") : FL_I18N.L("ACCOUNT_MARKET_ANNUALLY")}</div><div class="bcw-btn${((club, planKey) => (rbx.club === club && (rbx.plan || "year") === planKey ? " cur" : ""))(tier, plan)}" data-bc="${tier}:${plan}">$${BC_PRICE[plan][tier].toFixed(2)}</div>`;
  return `<div class="bcw-t">${FL_I18N.L("ACCOUNT_MARKET_UPGRADE_TO_ROBLOX_BUILDERS_CLUB")}</div>
      <div class="g"><div></div>${[FL_I18N.L("ACCOUNT_MARKET_FREE"), FL_I18N.L("AVATAR_AND_CLASSIC"), FL_I18N.L("ACCOUNT_MARKET_TURBO"), FL_I18N.L("ACCOUNT_MARKET_OUTRAGEOUS")].map((name) => `<div class="nm">${name}</div>`).join("")}</div>
      <div class="g ci"><div></div>${["free", "classic", "turbo", "outrageous"].map((file) => `<div><img src="social/roblox/bc2014/${file}.png" alt=""></div>`).join("")}</div>
      ${rowOf(L("ACCOUNT_MARKET_DAILY_ROBUX"), none, "R$15", '<span class="gr">R$35</span>', '<span class="gr">R$60</span>')}
      ${rowOf(L("ACCOUNT_MARKET_JOIN_GROUPS"), "5", "10", "20", "100!")}
      ${rowOf(L("ACCOUNT_MARKET_CREATE_GROUPS"), none, "10", "20", "100!")}
      ${rowOf(L("ACCOUNT_MARKET_SIGNING_BONUS_2"), none, "R$100", "R$100", "R$100")}
      ${rowOf(L("ACCOUNT_MARKET_PAID_ACCESS"), '<span class="no">10%</span>', "70%", "70%", "70%")}
      <div class="note">${FL_I18N.L("ACCOUNT_MARKET_SIGNING_BONUS_IS_FOR_FIRST")}</div>
      <div class="pr"><div><hr><hr></div>${[0, 1, 2].map((tier) => `<div>${priceOf(tier, "month")}${priceOf(tier, "year")}</div>`).join("")}</div>`;
}
function openBuildersClub(key) {
  const rbx = rbxOf(key);
  const year = socYear();
  const tiers = [0, 1, 2].filter((tier) => year >= RBX_CLUB[tier][1]);
  const plan = rbx.plan || "year";
  sTitle.textContent = L("ACCOUNT_MARKET_BUILDERS_CLUB_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openSocialAccount(key);
  const canCancel = rbx.club != null && !rbx.cancel && (plan === "month" || plan === "year");
  const html =
    rbx.club == null
      ? ""
      : `<div class="bcw-mem">${FL_I18N.L("ACCOUNT_MARKET_YOU_ARE_A")} <b>${RBX_CLUB[rbx.club][0]}</b> member (${bcPlanName(plan)}). ${plan === "life" ? L("ACCOUNT_MARKET_YOUR_MEMBERSHIP_NEVER_EXPIRES") : plan === "6mo" || rbx.cancel ? L("ACCOUNT_MARKET_IT_ENDS_AT_YOUR_NEXT") : L("ACCOUNT_MARKET_IT_RENEWS_AT_YOUR_NEXT", { USD: usd(localPrice(bcRenewCost(rbx.club, plan))) })}${canCancel ? ` <a data-bccancel>${FL_I18N.L("ACCOUNT_MARKET_CANCEL_RENEWAL")}</a>` : ""}</div>`;
  sList.innerHTML = `${BCW_CSS}<div class="bcw ${year <= 2013 ? "bcw13" : "bcw14"}">${html}${year <= 2013 ? bcPage2013(rbx, tiers) : bcPage2014(rbx)}</div>`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-bc]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const [parts, planKind] = btn.dataset.bc.split(":");
        play("choice");
        bcBuy(key, +parts, planKind);
      }),
  );
  const cancelBtn = sList.querySelector("[data-bccancel]");
  if (cancelBtn) {
    cancelBtn.onclick = () => {
      rbx.cancel = true;
      say(L("ACCOUNT_MARKET_I_TURNED_OFF_RENEWAL_FOR", { RBX_CLUB: RBX_CLUB[rbx.club][0] }));
      notice(
        FL_I18N.L("ACCOUNT_MARKET_CANCELED"),
        L("ACCOUNT_MARKET_YOUR_WON_T_RENEW_IT", { RBX_CLUB: RBX_CLUB[rbx.club][0] }),
        () => openBuildersClub(key),
        true,
      );
    };
  }
}
function bcBuy(key, tier, plan) {
  const rbx = rbxOf(key);
  const clubName = RBX_CLUB[tier][0];
  const planName = bcPlanName(plan);
  const price = localPrice(BC_PRICE[plan][tier]);
  const reopen = () => openBuildersClub(key);
  if (rbx.club === tier && (rbx.plan || "year") === plan) {
    return notice(L("ACCOUNT_MARKET_ALREADY_A_MEMBER"), L("ACCOUNT_MARKET_YOU_ALREADY_HAVE", { CLUB_NAME: clubName, PLAN_NAME: planName }), null, true);
  } else if (rbx.club != null && rbx.plan === "life" && tier <= rbx.club) {
    return notice(
      L("ACCOUNT_MARKET_LIFETIME_MEMBER"),
      L("ACCOUNT_MARKET_YOU_ALREADY_HAVE_LIFETIME_IT", { RBX_CLUB: RBX_CLUB[rbx.club][0] }),
      null,
      true,
    );
  } else {
    jCard({
      tag: FL_I18N.L("EMAIL_POOL_ROBLOX"),
      iconSrc: rbxClubIcon(tier),
      title: clubName,
      close: true,
      lead: L("ACCOUNT_MARKET_BUY_FOR", { CLUB_NAME: clubName, PLAN_NAME: planName, USD: usd(price), VALUE: rbx.club != null ? `<br><br>${FL_I18N.L("ACCOUNT_MARKET_THIS_REPLACES_YOUR_MEMBERSHIPS_ARE", { RBX_CLUB: RBX_CLUB[rbx.club][0], BC_PLAN_NAME: bcPlanName(rbx.plan || "year") })}` : "" }),
      choices: [
        [
          FL_I18N.L("ACCOUNT_SECURITY_PAY", { USD: usd(price) }),
          () => {
            if (state.money < price) {
              return notice(
                L("JOBS_AND_NOT_ENOUGH"),
                L("ACCOUNT_MARKET_YOU_NEED_FOR", { USD: usd(price), CLUB_NAME: clubName, PLAN_NAME: planName }),
                null,
                true,
              );
            }
            const days = plan === "6mo" ? 182 : 365;
            const bonus = rbx.bcBonus ? 0 : 100;
            const total = RBX_CLUB[tier][2] * days + bonus;
            state.money -= price;
            rbx.club = tier;
            rbx.plan = plan;
            rbx.cancel = false;
            rbx.bcBonus = true;
            rbx.robux += total;
            rbxGiveHat(rbx, tier);
            renderStats();
            say(
              L("ACCOUNT_MARKET_I_BOUGHT_ON_ROBLOX_FOR", { CLUB_NAME: clubName, PLAN_NAME: planName, USD: usd(price), RBX_HATS: RBX_HATS[tier] }),
            );
            notice(
              L("ACCOUNT_MARKET_WELCOME_TO_BUILDERS_CLUB"),
              `${FL_I18N.L("ACCOUNT_MARKET_YOU_RE_NOW_A_MEMBER_2", { CLUB_NAME: clubName, PLAN_NAME: planName })}<br><br>${FL_I18N.L("ACCOUNT_MARKET_YOU_GOT_R_AND_THE", { FMT_N: fmtN(total), VALUE: bonus ? FL_I18N.L("ACCOUNT_MARKET_INCLUDING_THE_R_100_SIGNING") : "", RBX_HATS: RBX_HATS[tier] })}`,
              reopen,
              true,
            );
          },
        ],
        [FL_I18N.L("MILEV_RANGERS_CANCEL"), () => {}],
      ],
    });
    return;
  }
}
// =================================================================================================
// 8. SUBSCRIPTIONS
// =================================================================================================
const SUBS = {
  netflix: {
    name: FL_I18N.L("EMAIL_POOL_NETFLIX"),
    share: 2023,
    plans: [
      [1997, "rent", L("ACCOUNT_MARKET_DVD_RENTALS"), 15.95, 1, 0],
      [1999, "dvd", L("ACCOUNT_MARKET_UNLIMITED_DVDS_3_AT_A"), 19.95, 1, 0],
      [2007, "both", L("ACCOUNT_MARKET_UNLIMITED_DVDS_WATCH_INSTANTLY"), 16.99, 1, 1],
      [2011, "stream", L("ACCOUNT_MARKET_STREAMING_PLAN"), 7.99, 0, 1],
      [2014, "std", L("ACCOUNT_MARKET_STANDARD_PLAN"), 8.99, 0, 1],
      [2015, "std", L("ACCOUNT_MARKET_STANDARD_PLAN"), 9.99, 0, 1],
      [2017, "std", L("ACCOUNT_MARKET_STANDARD_PLAN"), 10.99, 0, 1],
      [2019, "std", L("ACCOUNT_MARKET_STANDARD_PLAN"), 12.99, 0, 1],
      [2020, "std", L("ACCOUNT_MARKET_STANDARD_PLAN"), 13.99, 0, 1],
      [2022, "std", L("ACCOUNT_MARKET_STANDARD_PLAN"), 15.49, 0, 1],
      [2025, "std", L("ACCOUNT_MARKET_STANDARD_PLAN"), 17.99, 0, 1],
    ],
    titles: [
      [1997, FL_I18N.L("ACCOUNT_MARKET_TITANIC")],
      [1999, L("ACCOUNT_MARKET_THE_MATRIX")],
      [2000, FL_I18N.L("CARS_GLADIATOR")],
      [2001, FL_I18N.L("ACCOUNT_MARKET_SHREK")],
      [2001, L("ACCOUNT_MARKET_HARRY_POTTER_AND_THE_SORCERER")],
      [2002, "Spider-Man"],
      [2003, L("ACCOUNT_MARKET_FINDING_NEMO")],
      [2003, L("ACCOUNT_MARKET_THE_RETURN_OF_THE_KING")],
      [2004, L("ACCOUNT_MARKET_THE_INCREDIBLES")],
      [2005, L("ACCOUNT_MARKET_BATMAN_BEGINS")],
      [2006, L("ACCOUNT_MARKET_PIRATES_OF_THE_CARIBBEAN")],
      [2007, FL_I18N.L("ACCOUNT_MARKET_TRANSFORMERS")],
      [2008, L("ACCOUNT_MARKET_THE_DARK_KNIGHT")],
      [2009, FL_I18N.L("ACCOUNT_MARKET_AVATAR")],
      [2010, FL_I18N.L("ACCOUNT_MARKET_INCEPTION")],
      [2010, L("ACCOUNT_MARKET_BREAKING_BAD")],
      [2011, L("ACCOUNT_MARKET_THE_OFFICE")],
      [2012, L("ACCOUNT_MARKET_THE_AVENGERS")],
      [2013, FL_I18N.L("AVATAR_AND_FROZEN")],
      [2013, L("ACCOUNT_MARKET_HOUSE_OF_CARDS")],
      [2013, L("ACCOUNT_MARKET_ORANGE_IS_THE_NEW_BLACK")],
      [2015, FL_I18N.L("ACCOUNT_MARKET_NARCOS")],
      [2016, L("ACCOUNT_MARKET_STRANGER_THINGS")],
      [2016, L("ACCOUNT_MARKET_THE_CROWN")],
      [2016, L("ACCOUNT_MARKET_BLACK_MIRROR")],
      [2017, FL_I18N.L("ACCOUNT_MARKET_OZARK")],
      [2017, L("ACCOUNT_MARKET_MONEY_HEIST")],
      [2020, L("ACCOUNT_MARKET_TIGER_KING")],
      [2020, FL_I18N.L("ACCOUNT_MARKET_BRIDGERTON")],
      [2020, L("ACCOUNT_MARKET_THE_QUEEN_S_GAMBIT")],
      [2021, L("ACCOUNT_MARKET_SQUID_GAME")],
      [2022, FL_I18N.L("ACCOUNT_MARKET_WEDNESDAY")],
      [2023, FL_I18N.L("ACCOUNT_MARKET_BEEF")],
      [2025, FL_I18N.L("ACCOUNT_MARKET_ADOLESCENCE")],
      [2025, L("ACCOUNT_MARKET_KPOP_DEMON_HUNTERS")],
    ],
  },
  hulu: {
    name: FL_I18N.L("MONEY_AND_HULU"),
    plans: [
      [2007, "free", L("ACCOUNT_MARKET_HULU_FREE_WITH_ADS"), 0, 0, 1],
      [2010, "plus", L("ACCOUNT_MARKET_HULU_PLUS"), 7.99, 0, 1],
      [2015, "ads", L("ACCOUNT_MARKET_HULU_WITH_ADS"), 7.99, 0, 1],
      [2019, "ads", L("ACCOUNT_MARKET_HULU_WITH_ADS"), 5.99, 0, 1],
      [2022, "ads", L("ACCOUNT_MARKET_HULU_WITH_ADS"), 7.99, 0, 1],
      [2024, "ads", L("ACCOUNT_MARKET_HULU_WITH_ADS"), 9.99, 0, 1],
      [2025, "ads", L("ACCOUNT_MARKET_HULU_WITH_ADS"), 11.99, 0, 1],
    ],
    titles: [
      [2005, L("ACCOUNT_MARKET_THE_OFFICE")],
      [2006, "30 Rock"],
      [1999, L("ACCOUNT_MARKET_FAMILY_GUY")],
      [2007, L("ACCOUNT_MARKET_SATURDAY_NIGHT_LIVE")],
      [2009, FL_I18N.L("ACCOUNT_MARKET_GLEE")],
      [2009, L("ACCOUNT_MARKET_MODERN_FAMILY")],
      [2011, L("ACCOUNT_MARKET_NEW_GIRL")],
      [2013, L("ACCOUNT_MARKET_BROOKLYN_NINE_NINE")],
      [2017, L("ACCOUNT_MARKET_THE_HANDMAID_S_TALE")],
      [2020, L("ACCOUNT_MARKET_NORMAL_PEOPLE")],
      [2021, L("ACCOUNT_MARKET_ONLY_MURDERS_IN_THE_BUILDING")],
      [2022, L("ACCOUNT_MARKET_THE_BEAR")],
      [2023, FL_I18N.L("ACCOUNT_MARKET_FUTURAMA")],
      [2024, FL_I18N.L("ACCOUNT_MARKET_SHOGUN")],
      [2025, FL_I18N.L("ACCOUNT_MARKET_PARADISE")],
    ],
  },
  disneyplus: {
    name: "Disney+",
    plans: [
      [2019, "std", "Disney+", 6.99, 0, 1],
      [2021, "std", "Disney+", 7.99, 0, 1],
      [2022, "prem", L("ACCOUNT_MARKET_DISNEY_PREMIUM"), 10.99, 0, 1],
      [2023, "prem", L("ACCOUNT_MARKET_DISNEY_PREMIUM"), 13.99, 0, 1],
      [2025, "prem", L("ACCOUNT_MARKET_DISNEY_PREMIUM"), 15.99, 0, 1],
    ],
    titles: [
      [1994, L("ACCOUNT_MARKET_THE_LION_KING")],
      [2013, FL_I18N.L("AVATAR_AND_FROZEN")],
      [2016, FL_I18N.L("ACCOUNT_MARKET_MOANA")],
      [2017, FL_I18N.L("ACCOUNT_MARKET_COCO")],
      [2018, L("ACCOUNT_MARKET_AVENGERS_INFINITY_WAR")],
      [2019, L("ACCOUNT_MARKET_THE_MANDALORIAN")],
      [2019, L("ACCOUNT_MARKET_TOY_STORY_4")],
      [2020, FL_I18N.L("ACCOUNT_MARKET_HAMILTON")],
      [2021, "WandaVision"],
      [2021, FL_I18N.L("ACCOUNT_MARKET_LOKI")],
      [2021, FL_I18N.L("ACCOUNT_MARKET_ENCANTO")],
      [2022, FL_I18N.L("ACCOUNT_MARKET_ANDOR")],
      [2023, FL_I18N.L("ACCOUNT_MARKET_AHSOKA")],
      [2024, L("ACCOUNT_MARKET_INSIDE_OUT_2")],
      [2025, L("ACCOUNT_MARKET_DAREDEVIL_BORN_AGAIN")],
    ],
  },
};
const subPlan = (key) => {
  const plans = SUBS[key].plans;
  const plan = [...plans].reverse().find((step) => socYear() >= step[0]) || plans[0];
  return {
    id: plan[1],
    name: plan[2],
    price: plan[3],
    dvd: !!plan[4],
    stream: !!plan[5],
  };
};
const subTitle = (key) => {
  const year = socYear();
  const titles = SUBS[key].titles.filter((title) => title[0] <= year);
  const recent = titles.filter((title) => title[0] >= year - 2);
  return pickR(recent.length && chance(0.6) ? recent : titles.length ? titles : SUBS[key].titles)[1];
};
const subOf = (key) =>
  (state.social[key].nf ||= {
    on: false,
  });
const subPrice = (acct) => (acct.price ? `${usd(localPrice(acct.price))}/mo` : FL_I18N.L("ACCOUNT_MARKET_FREE"));
const subStatus = (key) =>
  subOf(key).on ? `${subPlan(socBase(key)).name} · ${subPrice(subPlan(socBase(key)))}` : L("ACCOUNT_MARKET_NOT_SUBSCRIBED");
function openSub(key) {
  const base = socBase(key);
  const subName = SUBS[base].name;
  const acct = state.social[key];
  const sub = subOf(key);
  const plan = subPlan(base);
  const icon = socIcon(base);
  sTitle.textContent = subName.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const makeRow = (id, iconSrc, label, detail, locked) =>
    `<div class="row sm${locked ? " dis" : ""}" ${locked ? "" : `data-nf="${id}"`}><img src="${iconSrc}"><div class="t"><b>${label}</b><span>${detail}</span></div>${locked ? "" : DOTS}</div>`;
  var count;
  sList.innerHTML = `<div class="row"><img src="${icon}"><div class="t"><b>${subName}</b><span>${acct.email || L("ACCOUNT_MARKET_YOUR_ACCOUNT")}${sub.since ? FL_I18N.L("ACCOUNT_MARKET_MEMBER_SINCE", { SINCE: sub.since }) : ""}</span></div></div><div class="sec">${FL_I18N.L("ACCOUNT_MARKET_MEMBERSHIP")}</div>${makeRow("plan", icon, sub.on ? plan.name : L("ACCOUNT_MARKET_NOT_SUBSCRIBED"), sub.on ? `${subPrice(plan)}${plan.price ? FL_I18N.L("ACCOUNT_MARKET_RENEWS_AT_YOUR_BIRTHDAY") : ""}` : FL_I18N.L("ACCOUNT_MARKET_RESTART", { NAME: plan.name, SUB_PRICE: subPrice(plan) }))}${makeRow("watch", "emoji/1f37f.png", plan.stream ? L("ACCOUNT_MARKET_WATCH_SOMETHING") : L("ACCOUNT_MARKET_RENT_A_DVD"), sub.on ? (plan.stream ? L("ACCOUNT_MARKET_STREAM_A_MOVIE_OR_SHOW") : L("ACCOUNT_MARKET_GET_A_DVD_IN_THE")) : L("ACCOUNT_MARKET_SUBSCRIBE_FIRST"), !sub.on)}<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>${makeRow("password", "emoji/1f512.png", FL_I18N.L("BANKING_AND_PASSWORD_2"), (count = pwUses(pwOf(key)).length) > 1 ? L("SOCIAL_ACCOUNTS_USED_ON_OTHER_ACCOUNT", { VALUE: count - 1, VALUE_2: count > 2 ? "s" : "" }) : L("SOCIAL_ACCOUNTS_CHANGE_YOUR_PASSWORD"))}${makeRow("delete", socIcon("delete"), FL_I18N.L("BANKING_AND_DELETE"), L("SOCIAL_ACCOUNTS_DELETE_YOUR_ACCOUNT"))}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-nf]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        const field = row.dataset.nf;
        const back = () => openSub(key);
        if (field === "password") {
          return pwCard(
            subName,
            (pw) => {
              setPw(key, pw);
              say(L("ACCOUNT_MARKET_I_CHANGED_MY_PASSWORD", { SUB_NAME: subName }));
              notice(L("BANKING_AND_PASSWORD_CHANGED"), L("ACCOUNT_MARKET_YOUR_PASSWORD_IS_UPDATED", { SUB_NAME: subName }), back, true);
            },
            pwOf(key),
            key,
          );
        }
        if (field === "plan") {
          if (sub.on) {
            return socSelCard({
              icon: icon,
              title: FL_I18N.L("ACCOUNT_MARKET_MEMBERSHIP"),
              tag: subName,
              lead: L("ACCOUNT_MARKET_YOU_RE_ON", { NAME: plan.name, SUB_PRICE: subPrice(plan) }),
              btn: L("ACCOUNT_MARKET_CANCEL_MEMBERSHIP"),
              onGo: () => {
                sub.on = false;
                say(L("ACCOUNT_MARKET_I_CANCELED_MY_MEMBERSHIP_2", { SUB_NAME: subName }));
                if (acct.email) {
                  mailTo(
                    acct.email,
                    subName,
                    L("ACCOUNT_MARKET_YOUR_MEMBERSHIP_IS_CANCELED"),
                    L("ACCOUNT_MARKET_WE_RE_SORRY_TO_SEE"),
                    null,
                    true,
                  );
                }
                notice(FL_I18N.L("ACCOUNT_MARKET_CANCELED"), L("ACCOUNT_MARKET_YOUR_MEMBERSHIP_IS_CANCELED_2", { SUB_NAME: subName }), back, true);
              },
            });
          } else {
            return socSelCard({
              icon: icon,
              title: FL_I18N.L("ACCOUNT_MARKET_MEMBERSHIP"),
              tag: subName,
              lead: FL_I18N.L("ACCOUNT_MARKET_RESTART_2", { NAME: plan.name, SUB_PRICE: subPrice(plan), L: plan.price ? FL_I18N.L("ACCOUNT_MARKET_YOU_PAY_FOR_THE_YEAR") : "" }),
              btn: L("ACCOUNT_MARKET_RESTART_MEMBERSHIP"),
              onGo: () => {
                const yearly = localPrice(plan.price) * 12;
                if (state.money < yearly) {
                  return notice(
                    L("JOBS_AND_NOT_ENOUGH"),
                    L("ACCOUNT_MARKET_YOU_NEED_FOR_A_YEAR", { USD: usd(yearly), SUB_NAME: subName }),
                    null,
                    true,
                  );
                }
                state.money -= yearly;
                sub.on = true;
                sub.since ||= socYear();
                sub.price = plan.price;
                renderStats();
                say(L("ACCOUNT_MARKET_I_RESTARTED_MY_MEMBERSHIP", { SUB_NAME: subName }));
                if (acct.email) {
                  mailTo(
                    acct.email,
                    subName,
                    L("ACCOUNT_MARKET_WELCOME_BACK"),
                    L("ACCOUNT_MARKET_YOUR_MEMBERSHIP_IS_ACTIVE_AGAIN", { NAME: plan.name }),
                    null,
                    true,
                  );
                }
                notice(
                  L("SOCIAL_ACCOUNTS_WELCOME_BACK"),
                  L("ACCOUNT_MARKET_YOUR_MEMBERSHIP_IS_ACTIVE_AGAIN_2", { SUB_NAME: subName, VALUE: yearly ? FL_I18N.L("ACCOUNT_MARKET_FOR_THE_YEAR", { USD: usd(yearly) }) : "" }),
                  back,
                  true,
                );
              },
            });
          }
        }
        if (field === "watch") {
          const title = subTitle(base);
          const happy = rint(2, 6);
          state.stats.Happiness = clamp(state.stats.Happiness + happy);
          renderStats();
          if (plan.stream) {
            say(L("ACCOUNT_MARKET_I_WATCHED_ON", { TITLE: title, SUB_NAME: subName }));
            return notice(
              base === "netflix" ? L("ACCOUNT_MARKET_NETFLIX_AND_CHILL") : L("ACCOUNT_MARKET_BINGE_TIME"),
              L("ACCOUNT_MARKET_YOU_WATCHED_ON", { TITLE: title, SUB_NAME: subName }),
              back,
              true,
            );
          } else {
            say(L("ACCOUNT_MARKET_I_RENTED_FROM_THE_DVD", { TITLE: title, SUB_NAME: subName }));
            return notice(
              L("ACCOUNT_MARKET_MOVIE_NIGHT"),
              L("ACCOUNT_MARKET_THE_DVD_ARRIVED_IN_ITS", { TITLE: title }),
              back,
              true,
            );
          }
        }
        if (field === "delete") {
          return tagCard({
            tag: subName,
            iconSrc: socIcon("delete"),
            title: FL_I18N.L("BANKING_AND_DELETE"),
            lead: L("ACCOUNT_MARKET_ARE_YOU_SURE_YOU_WANT", { SUB_NAME: subName }),
            surprise: false,
            choices: [
              [
                L("MILEV_GENERAL_DELETE_IT"),
                () => {
                  noteBans();
                  delete state.social[key];
                  screen.classList.remove("open");
                  say(L("ACCOUNT_MARKET_I_DELETED_MY_ACCOUNT", { SUB_NAME: subName }));
                  notice(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), L("ACCOUNT_MARKET_YOU_DELETED_YOUR_ACCOUNT", { SUB_NAME: subName }), null, true);
                },
              ],
              [L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
            ],
          });
        } else {
          return undefined;
        }
      }),
  );
}
function subSignup(key) {
  const base = socBase(key);
  const subName = SUBS[base].name;
  const plan = subPlan(base);
  const acct = state.social[key];
  acct.nf = {
    on: true,
    since: socYear(),
    plan: plan.id,
    price: plan.price,
  };
  say(L("ACCOUNT_MARKET_I_SIGNED_UP_FOR", { SUB_NAME: subName, NAME: plan.name, VALUE: plan.price ? FL_I18N.L("ACCOUNT_MARKET_THE_FIRST_MONTH_IS_FREE") : "" }));
  mailTo(
    acct.email,
    subName,
    L("ACCOUNT_MARKET_WELCOME_TO", { SUB_NAME: subName }),
    plan.price
      ? L("ACCOUNT_MARKET_YOUR_FREE_MONTH_OF_STARTS", { NAME: plan.name, SUB_PRICE: subPrice(plan), VALUE: plan.dvd ? L("ACCOUNT_MARKET_ADD_MOVIES_TO_YOUR_QUEUE") : L("ACCOUNT_MARKET_START_WATCHING_ON_ANY_SCREEN") })
      : L("ACCOUNT_MARKET_IS_READY_START_WATCHING_ON", { NAME: plan.name }),
  );
}
function subsYear() {
  const year = socYear();
  const first = state.first;
  let hit = 0;
  for (const key in state.social) {
    if (!notSocial(key)) {
      continue;
    }
    const base = socBase(key);
    const subInfo = SUBS[base];
    const subName = subInfo.name;
    const acct = state.social[key];
    const sub = subOf(key);
    const plan = subPlan(base);
    const mail = (subject, body) => acct.email && mailTo(acct.email, subName, subject, body);
    if (!sub.on) {
      if (sub.since && chance(0.6)) {
        mail(L("ACCOUNT_MARKET_WE_MISS_YOU"), L("ACCOUNT_MARKET_COME_BACK_TO_IS_WAITING", { SUB_NAME: subName, SUB_TITLE: subTitle(base) }));
      }
      continue;
    }
    const cost = acct.stranger ? 0 : localPrice(plan.price) * 12;
    if (state.money < cost) {
      sub.on = false;
      say(L("ACCOUNT_MARKET_MY_MEMBERSHIP_WAS_CANCELED_BECAUSE", { SUB_NAME: subName }));
      mail(
        L("ACCOUNT_MARKET_YOUR_PAYMENT_WAS_DECLINED"),
        L("ACCOUNT_MARKET_WE_COULDN_T_CHARGE_YOUR"),
      );
    } else {
      state.money -= cost;
      if (sub.plan && sub.plan !== plan.id) {
        mail(
          L("ACCOUNT_MARKET_CHANGES_TO_YOUR_PLAN"),
          L("ACCOUNT_MARKET_YOU_RE_NOW_ON", { NAME: plan.name, VALUE: plan.price ? ` (${subPrice(plan)})` : "", VALUE_2: plan.stream && !plan.dvd && base === "netflix" ? FL_I18N.L("ACCOUNT_MARKET_DVDS_ARE_NO_LONGER_PART") : plan.dvd && plan.stream ? FL_I18N.L("ACCOUNT_MARKET_YOU_CAN_NOW_WATCH_INSTANTLY") : "" }),
        );
      } else if (sub.price && sub.price !== plan.price) {
        mail(L("ACCOUNT_MARKET_AN_UPDATE_ON_YOUR_MEMBERSHIP"), L("ACCOUNT_MARKET_IS_GOING_TO", { NAME: plan.name, SUB_PRICE: subPrice(plan) }));
      }
      sub.plan = plan.id;
      sub.price = plan.price;
      for (let count = rint(2, 6); count > 0; count--) {
        const title = subTitle(base);
        if (!plan.dvd || (plan.stream && !chance(0.5))) {
          mail(
            ...pickR([
              [L("ACCOUNT_MARKET_NEW_ON", { SUB_NAME: subName }), L("ACCOUNT_MARKET_IS_NOW_STREAMING_WATCH_IT", { TITLE: title })],
              [L("ACCOUNT_MARKET_WE_PICKED_SOMETHING_FOR_YOU", { FIRST: first }), L("ACCOUNT_MARKET_WE_THINK_YOU_LL_LOVE", { TITLE: title })],
              ...(plan.price
                ? [
                    [
                      L("ACCOUNT_MARKET_YOUR_RECEIPT", { SUB_NAME: subName }),
                      L("ACCOUNT_MARKET_THANKS_FOR_BEING_A_MEMBER", { USD: usd(localPrice(plan.price)) }),
                    ],
                  ]
                : []),
            ]),
          );
        } else {
          mail(
            ...pickR([
              [L("ACCOUNT_MARKET_YOUR_DVD_HAS_SHIPPED"), L("ACCOUNT_MARKET_IS_ON_ITS_WAY_IT", { TITLE: title })],
              [L("ACCOUNT_MARKET_WE_RECEIVED_YOUR_DVD"), L("ACCOUNT_MARKET_WE_GOT_BACK_YOUR_NEXT", { TITLE: title })],
            ]),
          );
        }
      }
      if (subInfo.share && year >= subInfo.share && !sub.shareMail) {
        sub.shareMail = true;
        mail(
          L("ACCOUNT_MARKET_YOUR_ACCOUNT_IS_FOR_YOU", { SUB_NAME: subName }),
          L("ACCOUNT_MARKET_SHARING_OUTSIDE_YOUR_HOME_ADD"),
        );
      }
      if (chance(0.3)) {
        hit += state.depressed ? (chance(0.25) ? 1 : 0) : rint(1, 2);
      }
    }
  }
  if (hit) {
    state.stats.Happiness = clamp(state.stats.Happiness + Math.min(3, hit));
    renderStats();
  }
}
// =================================================================================================
// 9. ROBLOX MAIL
// =================================================================================================
function rbxBcMailBody() {
  const para = (text) => `<div style="margin:0 0 9px">${text}</div>`;
  const heading = (text) => `<div style="font-weight:bold;font-size:13px;margin:12px 0 5px">${text}</div>`;
  return (
    `<div style="background:#eee8cb;color:#222;font:12px/1.42 Verdana,Geneva,sans-serif;text-align:left;margin:0 -10px;padding:12px 12px 14px;border-left:5px solid #b9a77d;border-radius:4px"><div style="display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:9px"><b style="font-size:15px;color:#3b2a10">&#128196; ${FL_I18N.L("ACCOUNT_MARKET_BUILDERS_CLUB_IS_HERE")}</b><span style="font-size:10px;color:#444;white-space:nowrap">${FL_I18N.L("ACCOUNT_MARKET_AUGUST_16TH_2007")}</span></div><img src="social/roblox/bc2007-figure.png" alt="" style="float:left;width:38%;max-width:120px;margin:2px 10px 6px 0;border:2px solid #c5d6a0;background:#fff">` +
    para(
      L("ACCOUNT_MARKET_THIS_IS_THE_BIGGEST_UPDATE"),
    ) +
    para(
      L("ACCOUNT_MARKET_ROBLOX_IS_STILL_FREE_AND"),
    ) +
    para(
      L("ACCOUNT_MARKET_THE_BIG_PERK_UP_TO"),
    ) +
    para(`${FL_I18N.L("ACCOUNT_MARKET_FOR_MORE_DETAILS_CHECK_OUT")} <b>${FL_I18N.L("ACCOUNT_MARKET_BUILDERS_CLUB")}</b> page.`) +
    `<img src="social/roblox/bc2007-join.png" alt="Join Builders Club Now!" style="clear:both;display:block;width:100%;height:auto;margin:12px 0 10px"><div style="font-weight:bold;font-size:11px;margin-bottom:4px">${FL_I18N.L("ACCOUNT_MARKET_WHY_JOIN_BUILDERS_CLUB")}</div><ul style="margin:4px 0 8px;padding-left:20px;color:#222;font-size:12px"><li>${FL_I18N.L("ACCOUNT_MARKET_UP_TO_10_PLACES_ON")}</li><li>${FL_I18N.L("ACCOUNT_MARKET_15_ROBUX_A_DAY")}</li><li>${FL_I18N.L("ACCOUNT_MARKET_SELL_YOUR_CREATIONS_IN_THE")}</li><li>${FL_I18N.L("ACCOUNT_MARKET_NO_OUTSIDE_ADS_ON_ROBLOX")}</li><li>${FL_I18N.L("ACCOUNT_MARKET_THE_EXCLUSIVE_BUILDERS_CLUB_CONSTRUCTION")}</li></ul><div style="text-align:center;margin:6px 0">- - -</div>` +
    heading(L("ACCOUNT_MARKET_NEW_HEADGEAR")) +
    para(`${FL_I18N.L("ACCOUNT_MARKET_WE_ALSO_ADDED")} <b>${FL_I18N.L("ACCOUNT_MARKET_15_NEW_HATS")}</b> ${FL_I18N.L("ACCOUNT_MARKET_TO_THE_CATALOG_THE_MOST")}`) +
    heading(L("ACCOUNT_MARKET_THE_FUTURE")) +
    para(
      `${FL_I18N.L("ACCOUNT_MARKET_THANKS_TO_EVERYONE_WHO_S")} <b>feedback</b>.`,
    ) +
    `<div style="text-align:right;margin-top:10px">${FL_I18N.L("ACCOUNT_MARKET_THE_ROBLOX_TEAM")}</div></div>`
  );
}
const isRbxBcMail = (mail) => mail.from === "ROBLOX" && mail.subj === "Builders Club is Here!";
const MAIL_SITE_ALIAS = {
  xbox: "xboxlive",
  playstation: "psn",
  "playstation network": "psn",
  "yahoo mail": "yahoo",
  outlook: "hotmail",
  "musical.ly": "musically",
  x: "twitter",
};
function mailIcon(mail, fallback) {
  const site = String(mail.from || "")
    .replace(/\s*\(.*\)$/, "")
    .trim()
    .toLowerCase();
  return socIcon(
    MAIL_SITE_ALIAS[site] ||
      (SOCIALS.find((pair) => pair[1].toLowerCase() === site) || [])[0] ||
      (EMAIL_PROV[site] ? site : null) ||
      fallback,
  );
}
function rbxBcMail(key) {
  const acct = state.social[key];
  const addr = acct && acct.email;
  if (!addr || socYear() !== 2007) {
    return;
  }
  const sent = (state.rbxBcMail ||= []);
  if (sent.includes(addr)) {
    return;
  }
  sent.push(addr);
  mailTo(addr, FL_I18N.L("WEB_AND_ROBLOX"), L("ACCOUNT_MARKET_BUILDERS_CLUB_IS_HERE"), rbxBcMailBody(), "news@roblox.com");
  const box = (state.emails || []).find((item) => item.addr === addr);
  const last = box && box.inbox[box.inbox.length - 1];
  if (last) {
    last.date = "Aug 16, 2007";
    last.t = 803033;
  }
}
// =================================================================================================
// 10. ROBLOX YEARLY EVENTS
// =================================================================================================
function robloxYear() {
  const year = socYear();
  for (const key in state.social) {
    if (socBase(key) !== "roblox" || state.social[key].banned || socEnded(key)) {
      continue;
    }
    const rbx = rbxOf(key);
    rbxBcMail(key);
    if (rbx.club != null) {
      rbxGiveHat(rbx, rbx.club);
    }
    if (rbx.club != null && year < RBX_CLUB_END) {
      const club = rbx.club;
      const plan = rbx.plan || "year";
      const clubName = RBX_CLUB[club][0];
      const endClub = (reason) => {
        rbx.club = null;
        rbx.plan = null;
        rbx.cancel = false;
        say(L("ACCOUNT_MARKET_MY_MEMBERSHIP", { CLUB_NAME: clubName, REASON: reason }));
      };
      if (plan === "6mo" || (rbx.cancel && plan !== "life")) {
        endClub("ended");
      } else if (plan === "life") {
        rbx.robux += RBX_CLUB[club][2] * 365;
      } else {
        const cost = localPrice(bcRenewCost(club, plan));
        if (state.money >= cost) {
          state.money -= cost;
          rbx.robux += RBX_CLUB[club][2] * 365;
        } else {
          endClub(L("ACCOUNT_MARKET_RAN_OUT_BECAUSE_I_COULDN"));
        }
      }
    }
    if (year >= RBX_CLUB_END && rbx.club != null) {
      const oldClub = RBX_CLUB[rbx.club][0];
      rbx.prem = rbx.club;
      rbx.premLife = rbx.plan === "life";
      rbx.club = null;
      rbx.plan = null;
      say(L("ACCOUNT_MARKET_ROBLOX_DISCONTINUED_BUILDERS_CLUB_MY", { OLD_CLUB: oldClub, RBX_PREM: RBX_PREM[rbx.prem][0] }));
      queuePopup(() =>
        notice(
          L("ACCOUNT_MARKET_BUILDERS_CLUB_IS_GONE"),
          L("ACCOUNT_MARKET_ROBLOX_DISCONTINUED_BUILDERS_CLUB_YOUR", { OLD_CLUB: oldClub, RBX_PREM: RBX_PREM[rbx.prem][0], VALUE: rbx.premLife ? L("ACCOUNT_MARKET_FREE_FOR_LIFE") : "" }),
          null,
          true,
        ),
      );
    }
    if (rbx.prem != null) {
      const premCost = rbx.premLife ? 0 : localPrice(RBX_PREM[rbx.prem][1]);
      if (state.money >= premCost) {
        state.money -= premCost;
        rbx.robux += RBX_PREM[rbx.prem][2] * 12;
      } else {
        rbx.prem = null;
        say(L("ACCOUNT_MARKET_MY_ROBLOX_PREMIUM_RAN_OUT"));
      }
    }
    if (tixEra()) {
      rbx.tix += rint(1200, 3650);
    }
    if (year > TIX_YEARS[1] && rbx.tix > 0) {
      const tix = rbx.tix;
      const robux = Math.floor(tix / 10);
      rbx.robux += robux;
      rbx.tix = 0;
      say(L("ACCOUNT_MARKET_ROBLOX_REMOVED_TIX_MY_TIX", { FMT_N: fmtN(tix), FMT_N_2: fmtN(robux) }));
      queuePopup(() =>
        notice(
          L("ACCOUNT_MARKET_TIX_REMOVED"),
          L("ACCOUNT_MARKET_ROBLOX_GOT_RID_OF_TIX", { FMT_N: fmtN(tix), FMT_N_2: fmtN(robux) }),
          null,
          true,
        ),
      );
    }
  }
}
// =================================================================================================
// 11. DISCORD ACCOUNTS
// =================================================================================================
function discordRows(key) {
  if (dcStaff() && !dcOf(key).staffPerks) {
    discordYear();
  }
  const year = socYear();
  const dc = dcOf(key);
  const makeRow = (id, icon, label, detail, locked) =>
    `<div class="row sm${locked ? " dis" : ""}" ${locked ? "" : `data-dc="${id}"`}><img src="${icon}"><div class="t"><b>${label}</b><span>${detail}</span></div>${locked ? "" : DOTS}</div>`;
  return (
    `<div class="sec">${FL_I18N.L("EMAIL_POOL_DISCORD")}</div>` +
    makeRow(
      "profile",
      "social/discord/nitro.png",
      L("ACCOUNT_MARKET_PROFILE_BADGES"),
      L("ACCOUNT_MARKET_BADGES_WORTH", { LENGTH: dcBadges(key).length, USD: usd(dcWorth(key)) }),
    ) +
    makeRow(
      "nitro",
      "social/discord/nitro.png",
      FL_I18N.L("SOCIAL_ACCOUNTS_NITRO"),
      year < 2017
        ? L("ACCOUNT_MARKET_COMING_IN_2017")
        : dc.nitroOn
          ? L("ACCOUNT_MARKET_SUBSCRIBED_MONTHS", { NITRO_MONTHS: dc.nitroMonths })
          : L("ACCOUNT_MARKET_SUBSCRIBE_TO_NITRO"),
      year < 2017,
    ) +
    makeRow(
      "boost",
      "social/discord/boost-1.png",
      L("ACCOUNT_MARKET_SERVER_BOOST"),
      year < 2019 ? L("ACCOUNT_MARKET_COMING_IN_2019") : dc.boostOn ? L("ACCOUNT_MARKET_BOOSTING_MONTHS", { BOOST_MONTHS: dc.boostMonths }) : L("ACCOUNT_MARKET_BOOST_A_SERVER"),
      year < 2019,
    ) +
    makeRow(
      "bot",
      "social/discord/bot.png",
      L("ACCOUNT_MARKET_MAKE_A_BOT"),
      dc.botVerified
        ? L("ACCOUNT_MARKET_VERIFIED_SERVERS", { BOT: dc.bot, FMT_N: fmtN(dc.servers || 0) })
        : dc.bot
          ? FL_I18N.L("ACCOUNT_MARKET_SERVERS", { BOT: dc.bot, FMT_N: fmtN(dc.servers || 0), L: year <= DC_WIN.earlybot ? FL_I18N.L("ACCOUNT_MARKET_VERIFY_BY_FOR_THE_EARLY", { EARLYBOT: DC_WIN.earlybot }) : "" })
          : year <= DC_WIN.earlybot
            ? L("ACCOUNT_MARKET_BUILD_A_BOT_VERIFY_BY", { EARLYBOT: DC_WIN.earlybot })
            : L("ACCOUNT_MARKET_BUILD_A_DISCORD_BOT"),
    ) +
    makeRow(
      "bug",
      "social/discord/bughunter.png",
      L("ACCOUNT_MARKET_REPORT_BUGS"),
      dc.bugs
        ? L("ACCOUNT_MARKET_BUG_FOUND", { BUGS: dc.bugs, VALUE: dc.bugs > 1 ? "s" : "" })
        : year < DC_WIN.bug[0]
          ? L("ACCOUNT_MARKET_OPENS_IN", { BUG: DC_WIN.bug[0] })
          : year > DC_WIN.bug[1]
            ? L("ACCOUNT_MARKET_BUG_HUNTER_PROGRAM_CLOSED_IN", { BUG: DC_WIN.bug[1] })
            : L("ACCOUNT_MARKET_HUNT_FOR_BUGS_UNTIL", { BUG: DC_WIN.bug[1] }),
      !dc.bugs && (year < DC_WIN.bug[0] || year > DC_WIN.bug[1]),
    ) +
    makeRow(
      "mod",
      "social/discord/modalumni.png",
      L("ACCOUNT_MARKET_MODERATOR_ACADEMY"),
      dc.modAlumni
        ? FL_I18N.L("ACCOUNT_MARKET_PASSED")
        : year < DC_WIN.mod[0]
          ? L("ACCOUNT_MARKET_OPENS_IN_2", { MOD: DC_WIN.mod[0] })
          : year > DC_WIN.mod[1]
            ? L("ACCOUNT_MARKET_THE_PROGRAM_ENDED_IN", { MOD: DC_WIN.mod[1] })
            : L("ACCOUNT_MARKET_TAKE_THE_MODERATION_COURSE_UNTIL", { MOD: DC_WIN.mod[1] }),
      !dc.modAlumni && (year < DC_WIN.mod[0] || year > DC_WIN.mod[1]),
    ) +
    makeRow(
      "hype",
      "social/discord/bravery.png",
      "HypeSquad",
      year < 2017 ? L("ACCOUNT_MARKET_COMING_IN_2017") : dc.house ? DC_BADGE[dc.house] : L("ACCOUNT_MARKET_JOIN_A_HYPESQUAD_HOUSE"),
      year < 2017,
    ) +
    makeRow(
      "quest",
      "social/discord/quest.png",
      FL_I18N.L("ACCOUNT_MARKET_QUESTS"),
      year < 2024 ? L("ACCOUNT_MARKET_COMING_IN_2024") : FL_I18N.L("ACCOUNT_MARKET_COMPLETED", { QUESTS: dc.quests }),
      year < 2024,
    )
  );
}
function discordAction(key, action, message) {
  state.social[key];
  const dc = dcOf(key);
  const year = socYear();
  if (action === "profile") {
    return discordProfile(key);
  }
  if (action === "nitro" || action === "boost") {
    const on = action === "nitro" ? dc.nitroOn : dc.boostOn;
    const price = localPrice(DC_PRICE[action]);
    const label = action === "nitro" ? FL_I18N.L("SOCIAL_ACCOUNTS_NITRO") : L("ACCOUNT_MARKET_A_SERVER_BOOST");
    return socSelCard({
      icon: `social/discord/${action === "nitro" ? "nitro" : "boost-1"}.png`,
      title: action === "nitro" ? FL_I18N.L("SOCIAL_ACCOUNTS_NITRO") : L("ACCOUNT_MARKET_SERVER_BOOST"),
      tag: FL_I18N.L("EMAIL_POOL_DISCORD"),
      lead: on
        ? L("ACCOUNT_MARKET_YOU_RE_SUBSCRIBED_IT_RENEWS", { USD: usd(price) })
        : L("ACCOUNT_MARKET_SUBSCRIBE_TO_FOR_A_YEAR", { LABEL: label, USD: usd(price), VALUE: action === "nitro" && year >= 2025 ? FL_I18N.L("ACCOUNT_MARKET_YOUR_NITRO_BADGE_EVOLVES_THE") : FL_I18N.L("ACCOUNT_MARKET_YOUR_BADGE_EVOLVES_THE_LONGER") }),
      btn: on ? L("ACCOUNT_MARKET_CANCEL_SUBSCRIPTION") : L("ACCOUNT_MARKET_SUBSCRIBE_YR", { USD: usd(price) }),
      onGo: () => {
        if (on) {
          if (action === "nitro") {
            dc.nitroOn = false;
          } else {
            dc.boostOn = false;
          }
          say(L("ACCOUNT_MARKET_I_CANCELED_MY_DISCORD", { VALUE: action === "nitro" ? FL_I18N.L("SOCIAL_ACCOUNTS_NITRO") : L("ACCOUNT_MARKET_SERVER_BOOST_2") }));
          return notice(
            FL_I18N.L("ACCOUNT_MARKET_CANCELED"),
            L("ACCOUNT_MARKET_YOUR_SUBSCRIPTION_IS_CANCELED_YOUR"),
            null,
            true,
          );
        }
        if (state.money < price) {
          return notice(L("JOBS_AND_NOT_ENOUGH"), L("ACCOUNT_MARKET_YOU_NEED", { USD: usd(price) }), null, true);
        }
        state.money -= price;
        renderStats();
        if (action === "nitro") {
          dc.nitroOn = true;
          dc.nitroMonths += 12;
          dc.firstNitro ||= year;
        } else {
          dc.boostOn = true;
          dc.boostMonths += 12;
        }
        say(L("ACCOUNT_MARKET_I_SUBSCRIBED_TO_DISCORD_FOR", { VALUE: action === "nitro" ? FL_I18N.L("SOCIAL_ACCOUNTS_NITRO") : L("ACCOUNT_MARKET_SERVER_BOOSTING"), USD: usd(price) }));
        notice(
          FL_I18N.L("ACCOUNT_MARKET_SUBSCRIBED"),
          L("ACCOUNT_MARKET_YOU_SUBSCRIBED_FOR_IT_RENEWS", { USD: usd(price) }),
          null,
          true,
        );
        return;
      },
    });
  }
  if (action === "bot") {
    if (dc.botAge === state.age) {
      return notice(L("ACCOUNT_MARKET_ALREADY_CODING"), L("ACCOUNT_MARKET_YOU_ALREADY_WORKED_ON_YOUR"), null, true);
    }
    if (state.age < 13) {
      return notice(L("JOBS_AND_TOO_YOUNG_2"), L("ACCOUNT_MARKET_YOU_NEED_TO_BE_AT"), null, true);
    }
    if (dc.bot) {
      return socSelCard({
        icon: "social/discord/bot.png",
        title: dc.bot,
        tag: FL_I18N.L("EMAIL_POOL_DISCORD"),
        lead: L("ACCOUNT_MARKET_YOUR_BOT_IS_IN_SERVERS", { FMT_N: fmtN(dc.servers || 0), VALUE: dc.botVerified ? FL_I18N.L("ACCOUNT_MARKET_IT_S_VERIFIED") : FL_I18N.L("ACCOUNT_MARKET_BOTS_IN_75_SERVERS_CAN") }),
        btn: dc.botVerified || (dc.servers || 0) < 75 ? L("ACCOUNT_MARKET_WORK_ON_IT") : L("ACCOUNT_MARKET_APPLY_FOR_VERIFICATION"),
        onGo: () => {
          dc.botAge = state.age;
          if (!dc.botVerified && (dc.servers || 0) >= 75) {
            if (chance(0.6 + state.stats.Smarts / 400)) {
              dc.botVerified = year;
              say(L("ACCOUNT_MARKET_MY_DISCORD_BOT_GOT_VERIFIED", { BOT: dc.bot }));
              return notice(
                L("ACCOUNT_MARKET_VERIFIED_BOT"),
                L("ACCOUNT_MARKET_IS_NOW_A_VERIFIED_BOT", { BOT: dc.bot, VALUE: year <= 2020 ? FL_I18N.L("ACCOUNT_MARKET_YOU_EARNED_THE_EARLY_VERIFIED") : "" }),
                null,
                true,
              );
            } else {
              say(L("ACCOUNT_MARKET_DISCORD_TURNED_DOWN_VERIFICATION_FOR", { BOT: dc.bot }));
              return notice(
                L("ACCOUNT_MARKET_NOT_YET"),
                L("ACCOUNT_MARKET_DISCORD_TURNED_DOWN_YOUR_VERIFICATION"),
                null,
                true,
              );
            }
          }
          const added =
            Math.round((dc.servers || 1) * (0.3 + Math.random() * (dc.botQuality || 0.5) * 2)) + rint(2, 20);
          dc.servers = (dc.servers || 0) + added;
          say(L("ACCOUNT_MARKET_I_WORKED_ON_MY_DISCORD", { BOT: dc.bot, FMT_N: fmtN(dc.servers) }));
          notice(L("ACCOUNT_MARKET_SHIPPED_AN_UPDATE"), L("ACCOUNT_MARKET_GREW_TO_SERVERS", { BOT: dc.bot, FMT_N: fmtN(dc.servers) }), null, true);
        },
      });
    }
    const botTypes = [
      [L("ACCOUNT_MARKET_MUSIC_BOT"), 0.75],
      [L("ACCOUNT_MARKET_MODERATION_BOT"), 0.7],
      [L("ACCOUNT_MARKET_LEVELING_BOT"), 0.6],
      [L("ACCOUNT_MARKET_TICKET_SUPPORT_BOT"), 0.55],
      [L("ACCOUNT_MARKET_AI_CHAT_BOT"), year >= 2023 ? 0.8 : 0.3],
      [L("ACCOUNT_MARKET_ECONOMY_GAME_BOT"), 0.6],
      [L("ACCOUNT_MARKET_MEME_BOT"), 0.4],
      [L("ACCOUNT_MARKET_CRYPTO_PRICE_BOT"), year >= 2017 ? 0.5 : 0.2],
      [L("ACCOUNT_MARKET_PET_BATTLER_BOT"), 0.45],
      [L("ACCOUNT_MARKET_REMINDER_BOT"), 0.35],
    ];
    return socSelCard({
      icon: "social/discord/bot.png",
      title: L("ACCOUNT_MARKET_MAKE_A_BOT"),
      tag: FL_I18N.L("EMAIL_POOL_DISCORD"),
      lead: L("ACCOUNT_MARKET_COME_UP_WITH_AN_IDEA"),
      label: L("ACCOUNT_MARKET_PICK_YOUR_IDEA"),
      opts: botTypes.map((bot) => bot[0]),
      btn: L("FAMILY_EVENTS_BUILD_IT"),
      onGo: (index) => {
        dc.botAge = state.age;
        const [botName, base] = botTypes[index];
        const quality = Math.min(1, base * (0.6 + Math.random() * 0.6) + state.stats.Smarts / 400);
        dc.bot = `${pickR([FL_I18N.L("ACCOUNT_MARKET_MEE"), FL_I18N.L("ACCOUNT_MARKET_DYNO"), FL_I18N.L("ACCOUNT_MARKET_GROOV"), FL_I18N.L("HOUSING_CARS_CARL"), FL_I18N.L("ACCOUNT_MARKET_NOVA"), FL_I18N.L("ACCOUNT_MARKET_PIXEL"), FL_I18N.L("ACCOUNT_MARKET_BOLT"), FL_I18N.L("ACCOUNT_MARKET_ECHO"), FL_I18N.L("ACCOUNT_MARKET_ATLAS"), FL_I18N.L("ACCOUNT_MARKET_KIWI")])}${pickR([FL_I18N.L("ACCOUNT_MARKET_BOT"), "y", "o", FL_I18N.L("ACCOUNT_MARKET_PAL"), "X"])}`;
        dc.botQuality = quality;
        dc.servers = Math.round(quality * quality * rint(20, 140));
        say(L("ACCOUNT_MARKET_I_BUILT_A_DISCORD_CALLED", { TO_LOWER_CASE: botName.toLowerCase(), BOT: dc.bot, SERVERS: dc.servers }));
        notice(
          quality > 0.7 ? L("ACCOUNT_MARKET_IT_TOOK_OFF") : quality > 0.45 ? L("ACCOUNT_MARKET_NOT_BAD") : FL_I18N.L("ACCOUNT_MARKET_CRICKETS"),
          L("ACCOUNT_MARKET_YOU_BUILT_A_IT_S", { BOT: dc.bot, TO_LOWER_CASE: botName.toLowerCase(), FMT_N: fmtN(dc.servers), VALUE: dc.servers >= 75 ? FL_I18N.L("ACCOUNT_MARKET_YOU_CAN_APPLY_FOR_VERIFICATION") : "" }),
          null,
          true,
        );
      },
    });
  }
  if (action === "bug") {
    if (year < DC_WIN.bug[0] || year > DC_WIN.bug[1]) {
      return notice(
        FL_I18N.L("MONEY_AND_CLOSED"),
        L("ACCOUNT_MARKET_THE_BUG_HUNTER_PROGRAM_RUNS", { BUG: DC_WIN.bug[0], BUG_2: DC_WIN.bug[1] }),
        null,
        true,
      );
    } else if (dc.bugAge === state.age) {
      return notice(L("ACCOUNT_MARKET_ALREADY_LOOKED"), L("ACCOUNT_MARKET_YOU_ALREADY_WENT_BUG_HUNTING"), null, true);
    } else {
      dc.bugAge = state.age;
      if (chance(0.04 + state.stats.Smarts / 2500)) {
        dc.bugs = (dc.bugs || 0) + 1;
        say(
          FL_I18N.L("ACCOUNT_MARKET_I_FOUND_A_BUG_IN") +
            (dc.bugs >= 2 ? L("ACCOUNT_MARKET_I_EARNED_THE_GOLD_BUG") : L("ACCOUNT_MARKET_I_EARNED_THE_BUG_HUNTER")),
        );
        return notice(
          L("ACCOUNT_MARKET_BUG_HUNTER"),
          L("ACCOUNT_MARKET_YOU_FOUND_A_REAL_BUG", { VALUE: dc.bugs >= 2 ? FL_I18N.L("ACCOUNT_MARKET_GOLD_2") : "" }),
          null,
          true,
        );
      } else {
        say(L("ACCOUNT_MARKET_I_SPENT_HOURS_LOOKING_FOR"));
        return notice(
          FL_I18N.L("ACCOUNT_MARKET_NOTHING"),
          L("ACCOUNT_MARKET_YOU_SEARCHED_FOR_HOURS_BUT"),
          null,
          true,
        );
      }
    }
  } else if (action === "mod") {
    if (dc.modAlumni) {
      return notice(FL_I18N.L("ACCOUNT_MARKET_ALUMNI"), L("ACCOUNT_MARKET_YOU_ALREADY_PASSED_THE_MODERATION"), null, true);
    } else if (year < DC_WIN.mod[0] || year > DC_WIN.mod[1]) {
      return notice(
        FL_I18N.L("MONEY_AND_CLOSED"),
        L("ACCOUNT_MARKET_THE_MODERATOR_ACADEMY_RAN_FROM", { MOD: DC_WIN.mod[0], MOD_2: DC_WIN.mod[1] }),
        null,
        true,
      );
    } else if (dc.modAge === state.age) {
      return notice(L("ACCOUNT_MARKET_NEXT_YEAR"), L("ACCOUNT_MARKET_YOU_CAN_RETAKE_THE_COURSE"), null, true);
    } else {
      dc.modAge = state.age;
      if (chance(0.25 + state.stats.Smarts * 0.006)) {
        dc.modAlumni = true;
        say(L("ACCOUNT_MARKET_I_PASSED_THE_DISCORD_MODERATOR"));
        return notice(
          FL_I18N.L("ACCOUNT_MARKET_GRADUATED"),
          L("ACCOUNT_MARKET_YOU_PASSED_THE_MODERATION_COURSE"),
          null,
          true,
        );
      } else {
        say(L("ACCOUNT_MARKET_I_FAILED_THE_DISCORD_MODERATION"));
        return notice(FL_I18N.L("HOUSING_CARS_FAILED"), L("ACCOUNT_MARKET_YOU_FAILED_THE_MODERATION_EXAM"), null, true);
      }
    }
  } else if (action === "hype") {
    return socSelCard({
      icon: "social/discord/bravery.png",
      title: "HypeSquad",
      tag: FL_I18N.L("EMAIL_POOL_DISCORD"),
      lead: L("ACCOUNT_MARKET_TAKE_THE_QUIZ_AND_JOIN"),
      label: L("ACCOUNT_MARKET_PICK_YOUR_HOUSE"),
      opts: [FL_I18N.L("ACCOUNT_MARKET_BRAVERY"), FL_I18N.L("ACCOUNT_MARKET_BRILLIANCE"), FL_I18N.L("MONEY_AND_BALANCE_2")],
      btn: L("ACCOUNT_MARKET_JOIN_HOUSE"),
      onGo: (stat) => {
        dc.house = ["bravery", "brilliance", "balance"][stat];
        say(L("ACCOUNT_MARKET_I_JOINED_HYPESQUAD_ON_DISCORD", { SPLIT: DC_BADGE[dc.house].split(" ")[1] }));
        notice(FL_I18N.L("ACCOUNT_MARKET_WELCOME_2"), L("ACCOUNT_MARKET_YOU_JOINED", { DC_BADGE: DC_BADGE[dc.house] }), null, true);
      },
    });
  } else if (action === "quest") {
    if (dc.questAge === state.age) {
      return notice(L("ACCOUNT_MARKET_DONE_FOR_NOW"), L("ACCOUNT_MARKET_YOU_ALREADY_FINISHED_A_QUEST"), null, true);
    } else {
      dc.questAge = state.age;
      dc.quests++;
      say(L("ACCOUNT_MARKET_I_COMPLETED_A_DISCORD_QUEST", { PICK_R: pickR(SOC_GAMES) }));
      return notice(
        L("ACCOUNT_MARKET_QUEST_COMPLETE"),
        L("ACCOUNT_MARKET_YOU_COMPLETED_A_QUEST") +
          (dc.quests === 1
            ? FL_I18N.L("ACCOUNT_MARKET_YOU_EARNED_THE_QUEST_BADGE")
            : dc.quests === 3 && year >= 2025
              ? FL_I18N.L("ACCOUNT_MARKET_YOU_EARNED_THE_ORBS_APPRENTICE")
              : ""),
        null,
        true,
      );
    }
  } else {
    return undefined;
  }
}
const MON3 = [FL_I18N.L("WEB_AND_JAN"), FL_I18N.L("WEB_AND_FEB"), FL_I18N.L("WEB_AND_MAR"), FL_I18N.L("WEB_AND_APR"), FL_I18N.L("SOCIAL_ACCOUNTS_MAY"), FL_I18N.L("WEB_AND_JUN"), FL_I18N.L("WEB_AND_JUL"), FL_I18N.L("WEB_AND_AUG"), FL_I18N.L("WEB_AND_SEP"), FL_I18N.L("WEB_AND_OCT"), FL_I18N.L("WEB_AND_NOV"), FL_I18N.L("WEB_AND_DEC")];
const joinDate = (key) => {
  const acct = state.social[key];
  acct.joined ||= {
    y: socYear() - (acct.years || 0),
    m: rint(0, 11),
    d: rint(1, 28),
  };
  return `${MON3[acct.joined.m]} ${acct.joined.d}, ${acct.joined.y}`;
};
function discordProfile(key) {
  const acct = state.social[key];
  dcOf(key);
  const badges = dcBadges(key);
  const name = document.getElementById("pname").textContent;
  const offers = (acct.offers || []).slice(-3).reverse();
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">@${showHandle(key)}</span><span class="kind">${FL_I18N.L("EMAIL_POOL_DISCORD")}</span></div>
      <h4><img src="${socIcon("discord")}" alt=""><span>${name}</span></h4>
      <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;background:#232428;border-radius:10px;padding:8px;margin:4px 0 10px">
        ${badges.length ? badges.map(([badge, title]) => `<img src="social/discord/${badge}.png" title="${title}" alt="${title}" style="width:26px;height:26px">`).join("") : `<span style="color:#b5bac1;font-size:13px">${FL_I18N.L("ACCOUNT_MARKET_NO_BADGES_YET")}</span>`}</div>
      <table class="prof"><tbody>
        <tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_MEMBER_SINCE_2")}</b> ${joinDate(key)}</td></tr>
        <tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_FRIEND_REQUESTS")}</b> ${fmtN(acct.subs)}</td></tr>
        ${badges.map(([, text]) => `<tr><td>${text}</td></tr>`).join("")}
        <tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_ACCOUNT_WORTH")}</b> ~${usd(dcWorth(key))}</td></tr>
        ${offers.length ? offers.map((offer) => `<tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_OFFER", { Y: offer.y })}</b> ${usd(offer.amt)}</td></tr>`).join("") : `<tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_OFFERS")}</b> ${FL_I18N.L("BANKING_AND_NONE_YET")}</td></tr>`}
      </tbody></table>`;
  const canvas = ev.querySelector(".ev-av");
  const avatar = document.querySelector(".phone > .profile canvas.avatar");
  if (avatar) {
    canvas.getContext("2d").drawImage(avatar, 0, 0, 250, 250);
  }
  ev.style.overflow = "visible";
  document.getElementById("propX").onclick = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  evWrap.classList.add("open");
}
function discordYear() {
  for (const key in state.social) {
    if (socBase(key) !== "discord" || state.social[key].banned) {
      continue;
    }
    const acct = state.social[key];
    const dc = dcOf(key);
    if (socYear() >= 2023 && !dc.unique) {
      dc.unique = true;
      const joinedYear = acct.joined ? acct.joined.y : socYear() - (acct.years || 0);
      if (joinedYear < 2023) {
        const handle = handleOf(key);
        const odds = joinedYear <= 2015 ? 1 : Math.max(0.03, Math.pow(0.5, joinedYear - 2015));
        const kept = chance(odds);
        if (kept) {
          const npcs = (state.socialNPC ||= {});
          if (npcs[`discord:${handle}`]) {
            npcs[`discord:${handle}`].sold = true;
          }
        } else {
          acct.handle = `${handle.slice(0, 11)}${rint(10, 999)}`;
        }
        say(
          FL_I18N.L("ACCOUNT_MARKET_DISCORD_SWITCHED_TO_UNIQUE_USERNAMES") +
            (kept
              ? FL_I18N.L("ACCOUNT_MARKET_I_KEPT", { HANDLE: handle })
              : L("ACCOUNT_MARKET_SOMEONE_WITH_AN_OLDER_ACCOUNT", { HANDLE: handle, HANDLE_2: acct.handle })),
        );
        queuePopup(() =>
          notice(
            L("ACCOUNT_MARKET_UNIQUE_USERNAMES"),
            `${FL_I18N.L("ACCOUNT_MARKET_DISCORD_DROPPED_THE_1234_TAGS", { L: kept ? L("ACCOUNT_MARKET_YOU_KEPT", { HANDLE: handle }) : L("ACCOUNT_MARKET_SOMEONE_WITH_AN_OLDER_ACCOUNT_2", { HANDLE: handle, HANDLE_2: acct.handle }) })}<br><br>${FL_I18N.L("ACCOUNT_MARKET_RARE_NAMES_ARE_UP_FOR")}`,
            null,
            true,
          ),
        );
      }
    }
    for (const kind of ["nitro", "boost"]) {
      const onKey = kind === "nitro" ? "nitroOn" : "boostOn";
      const monthsKey = kind === "nitro" ? "nitroMonths" : "boostMonths";
      const cost = localPrice(DC_PRICE[kind]);
      if (dc[onKey]) {
        if (state.money >= cost) {
          state.money -= cost;
          dc[monthsKey] += 12;
        } else {
          dc[onKey] = false;
          say(L("ACCOUNT_MARKET_MY_DISCORD_RAN_OUT_BECAUSE", { VALUE: kind === "nitro" ? FL_I18N.L("SOCIAL_ACCOUNTS_NITRO") : L("ACCOUNT_MARKET_SERVER_BOOST_2") }));
        }
      }
    }
    if (dc.bot) {
      dc.servers = Math.round((dc.servers || 0) * (1 + (dc.botQuality || 0.4) * Math.random() * 0.5));
    }
    if (dc.bot && dc.servers > 1000) {
      acct.subs += Math.round(dc.servers * Math.random() * 0.2);
    }
    if (!dc.partner && acct.subs >= 100000 && socYear() >= 2017 && socYear() <= 2021 && chance(0.3)) {
      dc.partner = true;
      say(L("ACCOUNT_MARKET_MY_DISCORD_SERVER_WAS_ACCEPTED"));
    }
    if (dcStaff() && !dc.staffPerks) {
      dc.staffPerks = true;
      acct.verified = true;
      const newSubs = rint(20000, 80000);
      acct.subs += newSubs;
      say(
        L("ACCOUNT_MARKET_WORKING_AT_DISCORD_GOT_ME", { FMT_N: fmtN(newSubs), SHOW_HANDLE: showHandle(key) }),
      );
    }
  }
}
// =================================================================================================
// 12. SOCIAL PROFILES
// =================================================================================================
function socialProfile(key) {
  const [, socName, socBrand, socSlug] = socOf(key);
  const acct = state.social[key];
  const capName = socBrand[0].toUpperCase() + socBrand.slice(1);
  const name = document.getElementById("pname").textContent;
  var index;
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${name}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>
      <h4><img src="${socIcon(socBase(key))}"><span>${FL_I18N.L("ACCOUNT_MARKET_ACCOUNT", { SOC_NAME: socName })}</span></h4>
      <table class="prof"><tbody><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_NAME")}</b> ${name}</td></tr><tr><td><b>${FL_I18N.L("WEB_AND_USERNAME")}</b> @${showHandle(key)}</td></tr>${(index = pastHandles(key)),
    index.length
      ? `<tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_PAST_USERNAMES")}</b> ${index
          .slice()
          .reverse()
          .map((handle) => `@${handle}`)
          .join(", ")}</td></tr>`
      : ""}<tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_CHANNEL")}</b> ${socName}</td></tr><tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_JOINED")}</b> ${joinDate(key)}</td></tr>${acct.email ? `<tr><td><b>${FL_I18N.L("BANKING_AND_EMAIL")}</b> ${acct.email}</td></tr>` : ""}<tr><td><b>${capName}:</b> ${fmtN(acct.subs)}</td></tr>
        <tr><td><b>${socSlug[0].toUpperCase() + socSlug.slice(1)}s:</b> ${fmtN(acct.posts)}</td></tr><tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_VIEWS_2")}</b> ${fmtN(acct.views)}</td></tr><tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_YEARS_ACTIVE")}</b> ${acct.years}</td></tr>${acct.about ? `<tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_ABOUT_ME")}</b> ${escAttr(acct.about)}</td></tr>` : ""}
        ${acct.banned ? `<tr><td><b>${FL_I18N.L("JOBS_AND_STATUS")}</b> ${FL_I18N.L("SOCIAL_ACCOUNTS_DISABLED")}</td></tr>` : ""}${acct.monet ? `<tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_MONETIZED")}</b> ${FL_I18N.L("WAR_AND_YES")}</td></tr><tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_TOTAL_EARNINGS")}</b> ${usd(acct.earned || 0)}</td></tr>` : ""}${acct.verified ? `<tr><td><b>${FL_I18N.L("ACCOUNT_MARKET_VERIFIED_2")}</b> ${FL_I18N.L("WAR_AND_YES")}</td></tr>` : ""}</tbody></table>`;
  const canvas = ev.querySelector(".ev-av");
  const avatar = document.querySelector(".phone > .profile canvas.avatar");
  if (avatar) {
    canvas.getContext("2d").drawImage(avatar, 0, 0, 250, 250);
  }
  ev.style.overflow = "visible";
  document.getElementById("propX").onclick = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  evWrap.classList.add("open");
}
// =================================================================================================
// 13. MENTAL HEALTH AND THERAPY
// =================================================================================================
const MIND_TRIGGERS = [
  [
    /\bI (?:attacked and )?(?:murdered|killed|assassinated|strangled|poisoned|executed|drained)\b|\bI (?:stabbed|shot|beat) .+ to death\b|\bI had .+ killed\b|^I .+[.!] (?:He|She|They) died\.$/i,
    [10, 20],
    [-12, -6],
  ],
  [
    /\bmy (?:mother|father|mom|dad|son|daughter|wife|husband|child|twin)\b.*\b(?:died|passed away|was killed|was murdered|killed himself|killed herself)\b/i,
    [10, 18],
    [-15, -8],
  ],
  [
    /\bmy (?:step\w+|brother|sister|grand\w+|aunt|uncle|cousin|boyfriend|girlfriend|fianc\w*|partner|best friend|friend|pet|dog|cat)\b.*\b(?:died|passed away|was killed|was murdered)\b/i,
    [4, 10],
    [-8, -3],
  ],
  [/\b(?:I was|I got|I've been) (?:fired|laid off|let go)\b|\bfired me\b/i, [5, 10], [-10, -5]],
  [/\b(?:I was|I got) (?:sentenced|convicted|arrested)\b|\bwent to prison\b/i, [4, 8], [-8, -4]],
  [
    /\b(?:I was|I got) (?:robbed|mugged|assaulted|attacked|stabbed|shot|kidnapped|swatted)\b/i,
    [5, 12],
    [-10, -4],
  ],
  [/\bdivorced? me\b|\bour divorce\b|\bwe got divorced\b|\bbroke up with me\b/i, [2, 6], [-8, -3]],
  [/\bI was diagnosed with\b/i, [2, 6], [-6, -2]],
];
let mindLive = false;
function noMH() {
  try {
    return !!mods.noMentalHealth;
  } catch {
    return false;
  }
}
window.FL_noMH = noMH;
function mindYear() {
  if (noMH()) {
    return;
  }
  const mind = mindOf();
  const stats = state.stats;
  const happy = stats.Happiness;
  const factor = mind.low >= 3 ? 0.45 : mind.ins >= 60 ? 0.6 : 1;
  if (factor < 1 && mind.snap) {
    for (const stat of [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), FL_I18N.L("KID_EVENTS_HEALTH"), FL_I18N.L("LIFE_EVENTS_SMARTS"), FL_I18N.L("LIFE_EVENTS_LOOKS")]) {
      if (stats[stat] > mind.snap[stat]) {
        stats[stat] = Math.round(mind.snap[stat] + (stats[stat] - mind.snap[stat]) * factor);
      }
    }
  }
  mind.happy = happy >= 65 ? (mind.happy || 0) + 1 : 0;
  mind.mh = clamp(mind.mh + (happy - mind.mh) * 0.2 - mind.ins / 14 - (state.depressed ? 4 : 0));
  if (mind.ins > 0) {
    stats.Health = clamp(stats.Health - Math.min(6, Math.round(mind.ins / 18)));
  }
  if (mind.happy >= 2) {
    mind.ins = clamp(mind.ins - rint(2, 5));
  } else if (mind.mh < 30) {
    mind.ins = clamp(mind.ins + rint(0, 3));
  }
  mind.low = mind.mh < 30 ? (mind.low || 0) + 1 : 0;
  if (mind.low === 3) {
    queueRoll(() =>
      notice(
        L("ACCOUNT_MARKET_MENTAL_HEALTH"),
        `${FL_I18N.L("ACCOUNT_MARKET_YOUR_MENTAL_HEALTH_HAS_BEEN")}<br><br>${FL_I18N.L("ACCOUNT_MARKET_THERAPY_CAN_HELP_ACTIVITIES_THERAPY")}`,
        null,
        true,
      ),
    );
  }
  if (mind.ins >= 75 && !mind.warned) {
    mind.warned = true;
    queueRoll(() =>
      notice(
        FL_I18N.L("SETUP_AND_INSANITY"),
        `${FL_I18N.L("ACCOUNT_MARKET_YOUR_MIND_IS_SLIPPING_YOUR")}<br><br>${FL_I18N.L("ACCOUNT_MARKET_THERAPY_IS_THE_ONLY_THING")}`,
        null,
        true,
      ),
    );
  }
  if (mind.ins < 50) {
    mind.warned = false;
  }
  mind.snap = {
    Happiness: stats.Happiness,
    Health: stats.Health,
    Smarts: stats.Smarts,
    Looks: stats.Looks,
  };
}
function openTherapy() {
  const mind = mindOf();
  const thCount = (mind.thY === state.age && mind.thN) || 0;
  const discount = 1 / (1 + thCount * 0.6);
  const minor = state.age < 18 && parentsAlive().length > 0;
  const pairs = minor
    ? parentsAlive()
        .map((parent) => ({
          p: parent,
          P: profileOf(parent, parent.ageAtBirth + state.age),
        }))
        .sort((item, other) => other.P.money - item.P.money)[0]
    : null;
  if (minor && mind.thDenied === state.age) {
    return notice(
      FL_I18N.L("ACCOUNT_MARKET_THERAPY"),
      L("ACCOUNT_MARKET_YOUR_ALREADY_SAID_NO_THIS", { TO_LOWER_CASE: pairs.p.role.toLowerCase() }),
      null,
      true,
    );
  }
  const makeDoc = (kind, fees) => ({
    name: `Dr. ${ulast(state.country)}`,
    kind: kind,
    fee: Math.round(localPrice(rint(...fees))),
    eff: rint(15, 100),
  });
  const choices = [
    makeDoc("therapist", [90, 220]),
    makeDoc("therapist", [90, 220]),
    ...(state.age >= 18 ? [makeDoc("psychiatrist", [250, 700])] : []),
  ];
  const rows = minor
    ? [[FL_I18N.L("JOBS_AND_COST"), freeCare() ? L("ACCOUNT_MARKET_YOU_WON_T_BE_CHARGED") : L("ACCOUNT_MARKET_YOU_WON_T_BE_CHARGED_2")]]
    : choices.map((doc) => [
        `${doc.name} (${doc.kind})`,
        freeCare() ? L("ACCOUNT_MARKET_NO_CHARGE_PUBLIC_HEALTHCARE") : usd(doc.fee),
      ]);
  jCard({
    tag: FL_I18N.L("ACCOUNT_MARKET_THERAPY"),
    iconSrc: "emoji/1f6cb-fe0f.png",
    title: FL_I18N.L("ACCOUNT_MARKET_THERAPY"),
    surprise: true,
    close: true,
    lead: minor
      ? L("ACCOUNT_MARKET_ASK_YOUR_PARENTS_TO_TAKE")
      : L("ACCOUNT_MARKET_WHICH_LOCAL_PROFESSIONAL_WILL_YOU"),
    rows: [[L("SETUP_AND_MENTAL_HEALTH"), `${Math.round(mind.mh)}%`], [FL_I18N.L("SETUP_AND_INSANITY"), `${Math.round(mind.ins)}%`], ...rows],
    bars: choices.map((doc) => [
      FL_I18N.L("ACCOUNT_MARKET_S_EFFECTIVENESS", { NAME: doc.name }),
      doc.eff,
      doc.eff < 30 ? "#b3261e" : doc.eff < 60 ? "#f5841f" : "#2fa03b",
    ]),
    choices: [
      ...choices.map((doc) => [
        `${doc.name} (${doc.kind === "psychiatrist" ? FL_I18N.L("JOBS_PSYCHIATRIST") : FL_I18N.L("ACCOUNT_MARKET_THERAPIST")})`,
        () => {
          if (minor) {
            const { p: person, P: facts } = pairs;
            const who = FL_I18N.L("ACCOUNT_MARKET_YOUR", { TO_LOWER_CASE: person.role.toLowerCase() });
            const odds = Math.max(
              0.05,
              Math.min(
                0.7,
                0.15 +
                  (mind.mh >= 60 ? 0.25 : 0) +
                  (mind.ins < 20 ? 0.15 : 0) -
                  (mind.ins >= 60 ? 0.15 : 0) +
                  (facts.relig > 70 ? 0.1 : 0) +
                  ((person.rel ?? 60) < 40 ? 0.1 : (person.rel ?? 60) >= 75 ? -0.05 : 0),
              ),
            );
            if (chance(odds)) {
              mind.thDenied = state.age;
              say(
                L("ACCOUNT_MARKET_I_ASKED_MY_TO_TAKE", { TO_LOWER_CASE: person.role.toLowerCase(), VALUE: person.g === "f" || person.role === "Mother" ? "she" : "he" }),
              );
              screen.classList.remove("open");
              return notice(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), L("ACCOUNT_MARKET_SAID_YOU_DON_T_NEED", { WHO: who }), null, true);
            }
            if (!freeCare()) {
              if (facts.money < doc.fee) {
                say(L("ACCOUNT_MARKET_MY_PARENTS_COULDN_T_AFFORD"));
                screen.classList.remove("open");
                return notice(
                  L("ACCOUNT_MARKET_CAN_T_AFFORD_IT"),
                  L("ACCOUNT_MARKET_CAN_T_AFFORD_TO_PAY", { WHO: who }),
                  null,
                  true,
                );
              }
              facts.money -= doc.fee;
            }
          } else {
            if (!canPay(doc.fee)) {
              return notice(L("HOUSING_CARS_FLAT_BROKE"), L("ACCOUNT_MARKET_YOU_CAN_T_AFFORD_A"), null, false, brokeRows(doc.fee));
            }
            payMedical(doc.fee);
          }
          mind.thY = state.age;
          mind.thN = thCount + 1;
          const effect = (0.35 + doc.eff / 100) * discount * (doc.kind === "psychiatrist" ? 1.35 : 1);
          const insLoss = Math.max(0, Math.round(rint(4, 11) * effect));
          const mhLoss = Math.max(0, Math.round(rint(4, 10) * effect));
          mind.ins = clamp(mind.ins - insLoss);
          mind.mh = clamp(mind.mh + mhLoss);
          if (mind.mh >= 30) {
            mind.low = 0;
          }
          state.stats.Happiness = clamp(state.stats.Happiness + (doc.eff >= 40 ? rint(1, 4) : 0));
          renderStats();
          say(
            minor
              ? L("ACCOUNT_MARKET_MY_PARENTS_TOOK_ME_TO", { NAME: doc.name, KIND: doc.kind })
              : L("ACCOUNT_MARKET_I_WENT_TO_SEE_A", { NAME: doc.name, KIND: doc.kind }),
          );
          screen.classList.remove("open");
          notice(
            FL_I18N.L("ACCOUNT_MARKET_THERAPY"),
            `${doc.eff < 30 ? L("ACCOUNT_MARKET_WASN_T_MUCH_HELP", { NAME: doc.name }) : doc.eff < 60 ? L("ACCOUNT_MARKET_HELPED_A_LITTLE", { NAME: doc.name }) : L("ACCOUNT_MARKET_REALLY_HELPED", { NAME: doc.name })}${thCount ? FL_I18N.L("ACCOUNT_MARKET_ANOTHER_SESSION_THIS_YEAR_DIDN") : ""}`,
            null,
            true,
          );
        },
      ]),
      [L("RELATIONSHIPS_AND_ACTUALLY_NEVER_MIND"), () => {}],
    ],
  });
}
setTimeout(() => {
  mindLive = true;
}, 2500);
new MutationObserver((mutations) => {
  if (!mindLive || state.dead || window.FL_RESTORING) {
    return;
  }
  let done = false;
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      const text = node.nodeType === 1 || node.nodeType === 3 ? node.textContent : "";
      if (!text) {
        continue;
      }
      const trigger = MIND_TRIGGERS.find(([rule]) => rule.test(text));
      if (trigger) {
        mindBump(rint(...trigger[1]), rint(...trigger[2]));
        done = true;
      }
    }
  }
  if (done) {
    renderStats();
  }
}).observe(log, {
  childList: true,
  subtree: true,
});
// =================================================================================================
// 14. PRESSURE TO MOVE OUT
// =================================================================================================
const PRESSURE = {
  job: [
    L("ACCOUNT_MARKET_WHEN_ARE_YOU_GOING_TO"),
    L("ACCOUNT_MARKET_YOUR_COUSIN_HAS_A_JOB"),
    L("ACCOUNT_MARKET_WE_RE_NOT_PAYING_FOR"),
    L("ACCOUNT_MARKET_I_PRINTED_SOME_JOB_LISTINGS"),
    L("ACCOUNT_MARKET_YOU_SLEEP_UNTIL_NOON_EVERY"),
  ],
  license: [
    L("ACCOUNT_MARKET_YOU_RE_OLD_ENOUGH_TO"),
    L("ACCOUNT_MARKET_I_M_NOT_DRIVING_YOU"),
    L("ACCOUNT_MARKET_EVERY_OTHER_KID_YOUR_AGE"),
  ],
  partner: [
    L("ACCOUNT_MARKET_WHEN_ARE_YOU_GOING_TO_2"),
    L("ACCOUNT_MARKET_YOUR_SISTER_IS_MARRIED_ALREADY"),
    L("ACCOUNT_MARKET_I_M_NOT_GETTING_ANY"),
    L("ACCOUNT_MARKET_MAYBE_STOP_STAYING_IN_YOUR"),
  ],
};
const ownsHome = () => (state.props || []).length > 0;
const HOME_RX = /\byour (place|door|doorstep|front door|house|home|apartment|couch|guest room)\b/i;
function pressureYear() {
  const parents = parentsAlive();
  if (!parents.length || state.prison || state.homeless || ownsHome() || state.age < 16) {
    return;
  }
  const options = ["job", "job", "license", "partner"].filter(pressureNeeded);
  const pressure = (state.pressure ||= {
    n: 0,
    kickAge: rint(23, 27),
  });
  if (state.job) {
    pressure.n = Math.max(0, pressure.n - 1);
  }
  if (!state.job && !state.school && state.age >= pressure.kickAge && pressure.n >= 2 && chance(0.55)) {
    return queueRoll(() => kickedOutCard(pickR(parents)));
  }
  if (!options.length || !chance(0.45)) {
    return;
  }
  const kind = pickR(options);
  const parent = pickR(parents);
  queueRoll(() => pressureCard(parent, kind));
}
function pressureNeeded(kind) {
  if (kind === "job") {
    return !state.job && !state.school && !state.retired && state.age >= 18;
  } else if (kind === "license") {
    return !isOldEra() && !state.license && !(state.cars || []).length && state.age > driveAge();
  } else {
    return kind === "partner" && state.age >= 22 && isSingle();
  }
}
function pressureCard(parent, kind) {
  if (state.dead || state.homeless || state.prison || ownsHome() || parent.dead || !pressureNeeded(kind)) {
    return;
  }
  const role = parent.role.toLowerCase();
  const female = parent.gender === "f" || parent.role === "Mother";
  const pronoun = female ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const pressure = (state.pressure ||= {
    n: 0,
    kickAge: rint(23, 27),
  });
  pressure.n++;
  parent.rel = clamp((parent.rel ?? 60) - rint(3, 7));
  const request = {
    job: L("ACCOUNT_MARKET_GET_A_JOB"),
    license: L("ACCOUNT_MARKET_GET_YOUR_DRIVING_LICENSE"),
    partner: L("ACCOUNT_MARKET_FIND_A_PARTNER"),
  }[kind];
  jCard({
    tag: parent.role,
    person: {
      name: `${parent.first} ${SURNAME}`,
      look: parent.look,
      g: parent.gender,
      age: parent.ageAtBirth + state.age,
      mood: "angry",
    },
    iconSrc: "emoji/1f624.png",
    title: L("ACCOUNT_MARKET_GET_YOUR_LIFE_TOGETHER"),
    surprise: true,
    lead: `${FL_I18N.L("ACCOUNT_MARKET_YOUR_IS_PRESSURING_YOU_TO", { ROLE: role, FIRST: parent.first, REQUEST: request })}<br><br>"${pickR(PRESSURE[kind])}"<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), parent.rel]],
    choices: [
      [
        L("ACCOUNT_MARKET_PROMISE_TO_DO_IT"),
        () => {
          parent.rel = clamp(parent.rel + rint(0, 2));
          say(L("ACCOUNT_MARKET_MY_PRESSURED_ME_TO_I", { ROLE: role, REQUEST: request }));
        },
      ],
      [
        L("ACCOUNT_MARKET_TELL_TO_BACK_OFF", { VALUE: female ? "her" : "him" }),
        () => {
          parent.rel = clamp(parent.rel - rint(5, 10));
          pressure.n++;
          say(L("ACCOUNT_MARKET_MY_PRESSURED_ME_TO_AND", { ROLE: role, REQUEST: request, VALUE: female ? "her" : "him" }));
          notice(L("ACCOUNT_MARKET_BACK_OFF"), L("ACCOUNT_MARKET_STORMED_OUT_OF_YOUR_ROOM", { PRONOUN: pronoun }), null, true);
        },
      ],
      [
        L("MILEV_GENERAL_IGNORE_IT"),
        () => {
          parent.rel = clamp(parent.rel - rint(2, 5));
          say(L("ACCOUNT_MARKET_MY_KEPT_PRESSURING_ME_TO", { ROLE: role, REQUEST: request }));
        },
      ],
    ],
  });
}
function kickedOutCard(parent) {
  if (state.dead || state.homeless || ownsHome()) {
    return;
  }
  const role = parent.role.toLowerCase();
  if (parent.gender !== "f") {
    parent.role;
  }
  state.homeless = {
    since: state.age,
  };
  parent.rel = clamp((parent.rel ?? 60) - rint(10, 20));
  say(L("ACCOUNT_MARKET_MY_PARENTS_KICKED_ME_OUT"));
  jCard({
    tag: parent.role,
    person: {
      name: `${parent.first} ${SURNAME}`,
      look: parent.look,
      g: parent.gender,
      age: parent.ageAtBirth + state.age,
      mood: "angry",
    },
    iconSrc: "emoji/1f6aa.png",
    title: L("ACCOUNT_MARKET_KICKED_OUT"),
    lead: `${FL_I18N.L("ACCOUNT_MARKET_YOUR_HAS_HAD_ENOUGH", { ROLE: role, FIRST: parent.first, PICK_R: pickR([L("ACCOUNT_MARKET_YOU_RE_AN_ADULT_PACK"), L("ACCOUNT_MARKET_WE_VE_TOLD_YOU_A"), L("ACCOUNT_MARKET_DON_T_COME_BACK_UNTIL")]) })}<br><br>${FL_I18N.L("ACCOUNT_MARKET_YOUR_PARENTS_OFFICIALLY_KICKED_YOU")}`,
    ok: () => {},
  });
}
// =================================================================================================
// 15. HOMELESSNESS
// =================================================================================================
function homelessYear() {
  const homeless = state.homeless;
  if (homeless && !state.dead) {
    if (ownsHome()) {
      state.homeless = null;
      say(L("ACCOUNT_MARKET_I_FINALLY_HAVE_A_ROOF"));
      return queueRoll(() =>
        notice(L("ACCOUNT_MARKET_HOME_AT_LAST"), L("ACCOUNT_MARKET_YOU_HAVE_A_HOME_OF"), null, true),
      );
    } else {
      if (!state.prison) {
        state.stats.Health = clamp(state.stats.Health - rint(8, 15));
        state.stats.Happiness = clamp(state.stats.Happiness - rint(8, 15));
        mindBump(rint(2, 5), -rint(4, 8));
        if (state.age - homeless.since >= 1 && chance(0.35)) {
          say(
            pickR([
              L("ACCOUNT_MARKET_I_SLEPT_ON_A_PARK"),
              L("ACCOUNT_MARKET_I_SPENT_ANOTHER_COLD_NIGHT"),
              L("ACCOUNT_MARKET_I_ASKED_STRANGERS_FOR_SPARE"),
            ]),
          );
        }
      }
      return;
    }
  }
}
window.homeOk = (text) => state.age < 18 || ownsHome() || !HOME_RX.test(String(text || ""));
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    mindYear();
    applyLookLater();
    homelessYear();
    pressureYear();
    stolenYear();
    if (window.familyDramaYear) {
      familyDramaYear();
    }
    if (window.loveLifeYear) {
      loveLifeYear();
    }
    if (window.lifeStagesYear) {
      lifeStagesYear();
    }
    for (const key in state.social) {
      const acct = state.social[key];
      const [, socName] = socOf(key);
      if (socEnded(key)) {
        if (!acct.endNoted) {
          acct.endNoted = true;
          say(L("ACCOUNT_MARKET_SHUT_DOWN_AND_MY_ACCOUNT", { SOC_NAME: socName, SHOW_HANDLE: showHandle(key) }));
          if (acct.email) {
            mailTo(
              acct.email,
              socName,
              L("ACCOUNT_MARKET_IS_SHUTTING_DOWN", { SOC_NAME: socName }),
              L("ACCOUNT_MARKET_THANK_YOU_FOR_BEING_PART", { SOC_NAME: socName, SOC_END: SOC_END[socBase(key)], SHOW_HANDLE: showHandle(key) }),
            );
          }
        }
        continue;
      }
      acct.years++;
      if (acct.banned || notSocial(key)) {
        continue;
      }
      if (!acct.postsYear) {
        acct.momentum *= 0.5;
      }
      const realSubs = Math.max(0, acct.subs - acct.fake);
      if (realSubs) {
        const views = Math.round(realSubs * (6 + Math.random() * 14) * (1 + acct.momentum * 0.05));
        acct.views += views;
        if (acct.monet) {
          const [rpmLow, rpmHigh] = SOC_RPM[socBase(key)] || [0.5, 2];
          const earned = Math.round((views / 1000) * (rpmLow + Math.random() * (rpmHigh - rpmLow)));
          if (earned > 0) {
            state.money += earned;
            acct.earned = (acct.earned || 0) + earned;
          }
        }
      }
      acct.subs = Math.max(
        0,
        acct.subs + Math.round(realSubs * (Math.random() * 0.13 - 0.03) * (1 + acct.momentum * 0.1)),
      );
      acct.subs += rint(0, 4) + Math.round(Math.min(acct.years, 25) * Math.random() * 2);
      acct.postsYear = 0;
      acct.viewsYear = 0;
    }
    artistYear();
    fameSocialYear();
    socialNameYear();
    nameFamilyYear();
    discordYear();
    robloxYear();
    subsYear();
    breachYear();
    guessYear();
    emailHackYear();
    bankHackYear();
    marketSellYear();
    policyBanYear();
    emailYear();
    scamYear();
    bankYear();
    addressMailYear();
    renderStats();
  }
});
// =================================================================================================
// 16. PANTRY AND SHOP ITEMS
// =================================================================================================
const MARKET = [
  ["bread", FL_I18N.L("ACCOUNT_MARKET_BREAD"), "emoji/1f956.png", 0.05, 3, 0, 1],
  ["apples", FL_I18N.L("ACCOUNT_MARKET_APPLES"), "emoji/1f34e.png", 0.1, 3, 1, 1],
  ["carrots", FL_I18N.L("ACCOUNT_MARKET_CARROTS"), "emoji/1f955.png", 0.05, 2, 1, 1],
  ["eggs", FL_I18N.L("ACCOUNT_MARKET_EGGS"), "emoji/1f95a.png", 0.15, 3, 1, 1],
  ["milk", FL_I18N.L("KID_EVENTS_MILK"), "emoji/1f95b.png", 0.05, 3, 1, 1],
  ["corn", FL_I18N.L("ACCOUNT_MARKET_CORN"), "2018/emoji/1f33d.png", 0.05, 2, 1, 1],
  ["mushrooms", FL_I18N.L("ACCOUNT_MARKET_MUSHROOMS"), "2018/emoji/1f344.png", 0.1, 2, 0, 1],
  ["peaches", FL_I18N.L("ACCOUNT_MARKET_PEACHES"), "freelife/apple/1f351.png", 0.15, 4, 1, 1],
  ["butter", FL_I18N.L("ACCOUNT_MARKET_BUTTER"), "emoji/1f9c8.png", 0.2, 3, 0, 1],
  ["cheese", FL_I18N.L("ACCOUNT_MARKET_CHEESE"), "emoji/1f9c0.png", 0.12, 4, 0, 2],
  ["fish", L("ACCOUNT_MARKET_FRESH_FISH"), "emoji/1f41f.png", 0.1, 4, 2, 1],
  ["stew", FL_I18N.L("ACCOUNT_MARKET_STEW"), "emoji/1f372.png", 0.1, 5, 2, 1],
  ["pie", L("ACCOUNT_MARKET_MEAT_PIE"), "emoji/1f967.png", 0.1, 6, 1, 1],
  ["chicken", L("ACCOUNT_MARKET_ROAST_CHICKEN"), "emoji/1f357.png", 0.3, 5, 2, 1],
  ["meat", L("ACCOUNT_MARKET_SALTED_PORK"), "emoji/1f356.png", 0.12, 5, 2, 2],
  ["bacon", FL_I18N.L("ACCOUNT_MARKET_BACON"), "2018/emoji/1f953.png", 0.15, 5, 0, 2],
  ["biscuits", FL_I18N.L("ACCOUNT_MARKET_BISCUITS"), "emoji/1f36a.png", 0.1, 4, 0, 2],
  ["peanuts", FL_I18N.L("ACCOUNT_MARKET_PEANUTS"), "emoji/1f95c.png", 0.05, 2, 1, 3],
  ["sweets", L("ACCOUNT_MARKET_BOILED_SWEETS"), "emoji/1f36c.png", 0.05, 4, -1, 3],
  ["chocolate", FL_I18N.L("ACCOUNT_MARKET_CHOCOLATE"), "emoji/1f36b.png", 0.25, 6, -1, 3],
  ["cake", FL_I18N.L("ACCOUNT_MARKET_CAKE"), "emoji/1f370.png", 0.25, 8, -1, 1],
  ["coffee", L("ACCOUNT_MARKET_COFFEE_BEANS"), "emoji/2615.png", 0.2, 3, 0, 3],
  ["ale", FL_I18N.L("ACCOUNT_MARKET_ALE"), "emoji/1f37a.png", 0.05, 4, -1, 2],
  ["wine", FL_I18N.L("ACCOUNT_MARKET_WINE"), "emoji/1f377.png", 0.5, 6, -1, 10],
  ["whiskey", FL_I18N.L("ACCOUNT_MARKET_WHISKEY"), "emoji/1f943.png", 0.4, 6, -2, 15],
  ["salt", FL_I18N.L("ACCOUNT_MARKET_SALT"), "emoji/1f9c2.png", 0.05, 1, 0, 20],
  ["rabbit", FL_I18N.L("PETS_RABBIT"), "emoji/1f356.png", 0, 5, 2, 1, true],
  ["venison", FL_I18N.L("ACCOUNT_MARKET_VENISON"), "emoji/1f356.png", 0, 7, 3, 1, true],
].map(([id, name, icon, price, hunger, happy, keeps, wild]) => ({
  id: id,
  name: name,
  ico: icon,
  price: price,
  h: hunger,
  he: happy,
  keeps: keeps,
  wild: wild,
}));
const marketItem = (id) => MARKET.find((item) => item.id === id);
const keepsTxt = (years) => (years === 1 ? L("ACCOUNT_MARKET_KEEPS_1_YEAR") : L("ACCOUNT_MARKET_KEEPS_YEARS", { YEARS: years }));
const pantryAdd = (id, count = 1) => {
  const pantry = (state.pantry ||= []);
  for (let added = 0; added < count; added++) {
    pantry.push({
      id: id,
      at: state.age,
    });
  }
};
