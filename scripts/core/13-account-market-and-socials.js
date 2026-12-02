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
  sTitle.textContent = "USERNAME MARKET";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSocial;
  const coins = marketCoins();
  const mine = (state.myListings || []).filter((listing) => state.social[listing.k]);
  const coinList = coins
    .filter((coin) => coin.held >= 1)
    .map((coin) => `${coinAmt(coin, coin.held)} (${usd(Math.round(coin.held))})`)
    .join(" · ");
  sList.innerHTML = `<div class="row"><img src="emoji/1f4b0.png"><div class="t"><b>Your Crypto Wallet</b><span>${coinList || `No ${coins.map((coin) => coin.name).join(" or ") || "crypto"} yet`}</span></div></div><div class="sec">Selling</div>${mine.map((listing) => `<div class="row" data-ml="${listing.k}"><img src="${socIcon(socBase(listing.k))}"><div class="t"><b>@${showHandle(listing.k)} <em>(${socOf(listing.k)[1]})</em></b><span>Asking ${usd(listing.price)} in ${window.INVEST?.coinInfo(listing.coin).tick || "crypto"} · listed ${listing.year}</span></div>${DOTS}</div>`).join("")}<div class="row" id="mlNew"><img src="emoji/1f4b8.png"><div class="t"><b>List an Account</b><span>Sell one of your accounts for crypto</span></div>${CHEV}</div><div class="sec">For Sale ${socYear()}</div>${Object.keys(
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
  ["sell", "Selling"],
  ["sell", "Selling"],
  ["sell", "Selling"],
  ["void", "VOID"],
  ["solar", "Solar"],
  ["apollo", "Apollo"],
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
          "Sesko",
          "Scotty Ross",
          "ene",
          "woobzey",
          "Roki",
          "azusa",
          "Stay High",
          "GangstaRap",
          "Tirana",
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
  const tag = acct.verified ? ["vtag", acct.celeb ? "Celebrity" : "Verified"] : pick(FORUM_TAGS);
  const title = acct.celeb
    ? pick([
        `${acct.celeb.name}'s REAL ${socName} @${acct.h} | ${fmtN(acct.subs)} followers | Serious buyers only`,
        `Verified ${socName} @${acct.h} (${acct.celeb.name}) | Full access`,
        `[${socName}] @${acct.h} | ${acct.celeb.name} | Pulled from their team, don't ask`,
        `Celebrity ${socName} @${acct.h} | Blue check | Escrow only`,
      ])
    : acct.verified
      ? pick([
          `Pre-verified ${socName} @${acct.h} | Blue check included`,
          `Verified ${socName} account @${acct.h} | ${fmtN(acct.subs)} followers`,
          `[${socName}] Blue check @${acct.h} | Cheap`,
        ])
      : pick([
          `OG ${prefix}@${acct.h} | ${socName} | Instant Delivery`,
          `${prefix}${socName} @${acct.h} | full access, email changeable`,
          `[${socName}] @${acct.h} | Original owner | Middleman OK`,
          `Rare ${socName} handle @${acct.h} | Clean history`,
          `Selling @${acct.h} (${socName}) | Price inside`,
          `@${acct.h} ${socName} account | Quick sale`,
          `${socName} OG @${acct.h} | Vouched seller`,
        ]);
  const ago = pick([
    `${Math.floor(rand() * 59) + 1} minutes ago`,
    `${Math.floor(rand() * 11) + 1} hours ago`,
    "Today, 01:02 AM",
    "Yesterday, 09:47 PM",
    "Yesterday, 06:22 PM",
    `${Math.floor(rand() * 6) + 2} days ago`,
  ]);
  const replies = Math.floor(Math.pow(rand(), 2.2) * 1500);
  const joined = Math.min(socYear(), Math.max(2013, socYear() - Math.floor(rand() * 9)));
  const posts = Math.floor(rand() * 4000) + 3;
  const body = [
    pick([
      `Selling @${acct.h} on ${socName}.`,
      `Up for grabs: @${acct.h} on ${socName}.`,
      `Letting go of @${acct.h} (${socName}).`,
    ]),
    pick([
      "Original owner, full email access, nothing shady.",
      "Clean name, never banned, never flagged.",
      "Had it since day one, just don't use it anymore.",
      "Comes with the original email, I change it over to yours.",
    ]),
    pick([
      "No lowballs, I know what it's worth.",
      "Price is firm.",
      "Open to reasonable offers but don't waste my time.",
      "First come first serve.",
    ]),
    pick([
      "Middleman accepted.",
      "Vouches in my profile.",
      "Crypto only.",
      "Paying first if you have no vouches.",
      "DM me, I reply fast.",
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
  sTitle.textContent = `${socName.toUpperCase()} NAMES`;
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openNameMarket;
  sList.innerHTML = `${FORUM_CSS}<div class="fm"><div class="hd">${socName} accounts · ${qualityWord((state.nameMarket.quality || {})[key] || 0)} · ${items.length} threads</div>${
    items.length
      ? items
          .map((acct, index) => {
            const meta = forumMeta(acct);
            return `<div class="th${acct.verified ? " vf" : ""}" data-nm="${index}"><div class="m"><div class="tt">${forumTag(meta)}${acct.verified ? VBADGE : ""}${escAttr(meta.title)}</div><div class="by">by ${forumName(meta)}</div></div><div class="st">${CHAT_ICO}<b>${fmtN(meta.replies)}</b><br>${meta.ago}</div></div>`;
          })
          .join("")
      : '<div class="hd">No threads yet. Check back next year.</div>'
  }</div>`;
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
  sTitle.textContent = "THREAD";
  sBack.onclick = () => openMarketAisle(key);
  sList.innerHTML = `${FORUM_CSS}<div class="fm"><div class="th" style="cursor:default"><div class="m"><div class="tt">${forumTag(meta)}${escAttr(meta.title)}</div><div class="by">by ${forumName(meta)} · ${meta.ago} · ${CHAT_ICO}${fmtN(meta.replies)}</div></div></div>\n      <div class="post"><div class="pu"><img src="social/market/pfp.png" alt=""><div>${forumName(meta)}<small>${meta.tag[1] === "Selling" ? "Member" : `${meta.tag[1]} member`} · Joined ${meta.joined} · ${fmtN(meta.posts)} posts</small></div></div>\n        ${meta.body.map((text) => `<p>${escAttr(text)}</p>`).join("")}\n        ${listing.verified ? `<p>${VBADGE}<b>${listing.celeb ? `${escAttr(listing.celeb.name)}'s verified account` : "Verified account"}</b> · ${fmtN(listing.subs)} followers${listing.celeb ? ". You get the whole account, followers and blue check. What happens after is your problem." : "."}</p>` : ""}\n        <div class="price">Asking price<b>${usd(listing.price)}</b>${socName} · @${escAttr(listing.h)}</div>\n        <button class="bt" id="fmBuy">Buy @${escAttr(listing.h)}</button><button class="bt gy" id="fmBack">Back to threads</button></div></div>`;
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
        title: "List an Account",
        tag: "Market",
        lead: "Pick an account to put up for sale. You set the price next.",
        label: "Account:",
        opts: socKeys.map((key) => `@${showHandle(key)} (${socOf(key)[1]})`),
        btn: "Next",
        onGo: (index) => setTimeout(() => listPriceCard(socKeys[index], liveCoins), 50),
      });
      return;
    } else {
      return notice("Nothing to sell", "You have no accounts to list.", null, true);
    }
  } else {
    return notice(
      "No crypto yet",
      "Buyers on the market pay in Bitcoin or Ethereum, and neither exists yet.",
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
    title: `Sell @${showHandle(key)}`,
    tag: "Market",
    lead: "Set an asking price. Ask too much and it could sit for years; ask too little and it goes fast.",
    label: "Price and coin:",
    opts: options.map(([coin, price]) => `${usd(price)} in ${coin.tick}`),
    btn: "List it",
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
        `I listed my ${socOf(key)[1]} account @${showHandle(key)} on the Username Market for ${usd(price)}.`,
      );
      const ratio = price / Math.max(1, acctWorth(key));
      const worth = acctWorth(key);
      if ((ratio <= 0.6 && worth >= localPrice(3000)) || (ratio <= 0.35 && worth >= localPrice(300))) {
        return sellListing(listing, true);
      }
      openNameMarket();
      notice(
        "Listed",
        `@${showHandle(key)} is on the market for ${usd(price)} in ${coin.name}. Buyers may show up in the coming years.`,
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
      tag: "Market",
      lead: "Your listing on the Username Market.",
      rows: [
        ["Price", usd(listing.price)],
        ["Listed", listing.year],
        ["Views", fmtN(listing.views)],
        ["Upvotes", `▲ ${fmtN(listing.up)}`],
        ["Downvotes", `▼ ${fmtN(listing.down)}`],
      ],
      btn: "Take it off the market",
      onGo: () => {
        state.myListings = state.myListings.filter((item) => item !== listing);
        say(`I took @${showHandle(key)} off the Username Market.`);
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
    `I sold my ${socName} account @${handle} on the Username Market for ${coinAmt(info, listing.price)} (${usd(listing.price)})${instant ? " minutes after listing it" : ""}.`,
  );
  const finish = () => {
    crimeSnd("ChaChing");
    notice(
      instant ? "Sold instantly!" : "Account sold",
      `${instant ? `@${handle} sold the moment you listed it. Someone jumped on that price.` : `A buyer bought @${handle} on ${socName}.`}<br><br>You were paid ${coinAmt(info, listing.price)} (${usd(listing.price)}). It's in your crypto now (Assets → Investments).`,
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
      "Crypto only",
      `The Username Market only takes ${coinNames}. Buy some in Assets → Investments → Crypto first.`,
      null,
      true,
    );
  }
  if (!payable.length) {
    return notice(
      "Not enough crypto",
      `@${listing.h} costs ${usd(listing.price)}. You don't hold that much ${coinNames}.`,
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
    tag: "Market",
    lead: `Buy the ${socName} username @${listing.h} on the Username Market.`,
    rows: [
      ["Price", usd(listing.price)],
      ["Rarity", valueWord(nameValue(listing.h, listing.base))],
      ...payable.map((t) => [`In ${t.name}`, coinAmt(t, listing.price)]),
      ...payable
        .filter((coin) => window.SIMSWAP && SIMSWAP.trail(coin.id))
        .map((coin) => [`${coin.tick} traceability`, SIMSWAP.trail(coin.id)]),
    ],
    label: "Pay with, and put it on:",
    opts: combos.map(
      ([coin, pair]) =>
        `${coin.tick} → ${pair[0] === "new" ? `a new ${socName} account` : `@${handleOf(pair[1])}`}`,
    ),
    btn: "Buy it",
    onGo: (index) => {
      const [coin, pair] = combos[index];
      const spent = window.INVEST.spendCoin(coin.id, listing.price);
      if (spent + 1 < listing.price) {
        return notice("Not enough crypto", `You don't hold enough ${coin.name} anymore.`, null, true);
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
          ? `I bought ${listing.celeb.name}'s ${socName} account @${listing.h} on the Username Market for ${coinAmt(coin, listing.price)} (${usd(listing.price)}).`
          : `I bought the ${listing.verified ? "verified " : ""}${socName} ${listing.verified ? "account" : "username"} @${listing.h} on the Username Market for ${coinAmt(coin, listing.price)} (${usd(listing.price)}).`,
      );
      openSocialAccount(key);
      screen.classList.add("open");
      if (pair[0] === "new") {
        askPw(key, socName);
      }
      notice(
        "Yours now",
        listing.celeb
          ? `You paid ${coinAmt(coin, listing.price)} for ${listing.celeb.name}'s verified ${socName} account, @${listing.h}, with ${fmtN(listing.subs)} followers.<br><br>${listing.celeb.name}'s team will be looking for it.`
          : `You paid ${coinAmt(coin, listing.price)} for @${listing.h}.${oldHandle ? ` Your account @${oldHandle} is now @${listing.h}.` : ` It's on a new ${socName} account${listing.verified ? ", blue check and all" : ""}.`}${simSpent ? `<br><br>Some of that ${coin.name} came from your SIM swap. Investigators can follow it to @${listing.h}, and then to whatever email it's on.` : ""}`,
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
  staff: "Discord Staff",
  partner: "Partnered Server Owner",
  bravery: "HypeSquad Bravery",
  brilliance: "HypeSquad Brilliance",
  balance: "HypeSquad Balance",
  bughunter: "Bug Hunter",
  bughunter2: "Gold Bug Hunter",
  early: "Early Supporter",
  earlybot: "Early Verified Bot Developer",
  activedev: "Active Developer",
  modalumni: "Moderator Programs Alumni",
  nitro: "Nitro",
  legacy: "Originally known as",
  quest: "Completed a Quest",
  orbs: "Orbs Apprentice",
};
const NITRO_TIERS = [
  [72, "opal", "Opal"],
  [60, "ruby", "Ruby"],
  [36, "emerald", "Emerald"],
  [24, "diamond", "Diamond"],
  [12, "platinum", "Platinum"],
  [6, "gold", "Gold"],
  [3, "silver", "Silver"],
  [1, "bronze", "Bronze"],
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
        ? [`nitro-${tier[1]}`, `Nitro ${tier[2]} (${dc.nitroMonths} months)`]
        : ["nitro", `Nitro (${dc.nitroMonths} months)`],
    );
  }
  if (dc.boostOn) {
    const boost = BOOST_TIERS.find((months) => dc.boostMonths >= months);
    if (boost) {
      badges.push([`boost-${boost}`, `Server Booster (${dc.boostMonths} months)`]);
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
  ["Builders Club", 2007, 15],
  ["Turbo Builders Club", 2008, 35],
  ["Outrageous Builders Club", 2008, 60],
];
const RBX_PREM = [
  ["Premium 450", 59.88, 450],
  ["Premium 1000", 119.88, 1000],
  ["Premium 2200", 239.88, 2200],
];
const BC_PRICE = {
  month: [5.95, 11.95, 19.95],
  "6mo": [29.95, 44.95, 69.95],
  year: [57.95, 85.95, 129.95],
  life: [199.95, 299.95, 349.95],
};
const BC_PLAN = {
  month: "Monthly",
  "6mo": "6 Months",
  year: "12 Months",
  life: "Lifetime",
};
const bcPlanName = (plan) =>
  socYear() > 2013 && plan === "year" ? "Annually" : BC_PLAN[plan] || "12 Months";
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
  "Builders Club Hard Hat",
  "Turbo Builders Club Hard Hat",
  "Outrageous Builders Club Hard Hat",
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
  sTitle.textContent = "INVENTORY";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openSocialAccount(key);
  sList.innerHTML =
    '<div class="sec">Hats</div>' +
    (rbx.inv || [])
      .map(
        (item) =>
          `<div class="row"><img src="social/roblox/${item.id}.png"><div class="t"><b>${item.name}</b><span>Got it in ${item.y}</span></div></div>`,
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
        ? `Roblox ${RBX_PREM[rbx.prem][0]}${rbx.premLife ? " (Lifetime)" : ""}`
        : "";
  const clubIcon = rbxClubIcon(rbx.club);
  const invCount = (rbx.inv || []).length;
  return (
    '<div class="sec">Wallet</div>' +
    (year < ROBUX_YEAR
      ? makeRow("robux", robuxIcon(), "Robux", `Coming in ${ROBUX_YEAR}`, true)
      : makeRow("robux", robuxIcon(), `R$ ${fmtN(rbx.robux)}`, "Robux · buy more")) +
    (tixEra()
      ? makeRow("tix", tixIcon(), `${fmtN(rbx.tix)} Tix`, `Trade Tix for Robux (${tixRate()} Tix = R$ 1)`)
      : "") +
    (year < RBX_CLUB[0][1]
      ? makeRow("club", clubIcon, "Builders Club", `Coming in ${RBX_CLUB[0][1]}`, true)
      : makeRow(
          "club",
          clubIcon,
          year >= RBX_CLUB_END ? "Roblox Premium" : "Builders Club",
          clubText
            ? `Member · ${clubText}`
            : year >= RBX_CLUB_END
              ? "Subscribe to Premium"
              : "Join Builders Club",
        )) +
    (invCount
      ? makeRow(
          "inv",
          `social/roblox/${rbx.inv[rbx.inv.length - 1].id}.png`,
          "Inventory",
          `${invCount} item${invCount > 1 ? "s" : ""}`,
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
      title: "Buy Robux",
      tag: "Roblox",
      lead: `You have R$ ${fmtN(rbx.robux)}.<br><br>Buy more Robux today!`,
      label: "Pick a pack:",
      opts: RBX_PACKS.map(([amount, price]) => `R$ ${fmtN(amount)} (${usd(localPrice(price))})`),
      btn: "Buy Robux",
      onGo: (index) => {
        const [robux, cost] = RBX_PACKS[index];
        const price = localPrice(cost);
        if (state.money < price) {
          return notice("Not enough", `You need ${usd(price)} for R$ ${fmtN(robux)}.`, null, true);
        }
        state.money -= price;
        rbx.robux += robux;
        renderStats();
        say(`I bought R$ ${fmtN(robux)} on Roblox for ${usd(price)}.`);
        notice("Robux!", `You bought R$ ${fmtN(robux)}. You now have R$ ${fmtN(rbx.robux)}.`, message, true);
      },
    });
  }
  if (action === "tix") {
    const rate = tixRate();
    const tix = Math.floor(rbx.tix / rate);
    return socSelCard({
      icon: tixIcon(),
      title: "Trade Currency",
      tag: "Roblox",
      lead: `You have ${fmtN(rbx.tix)} Tix. This year's rate is ${rate} Tix for R$ 1.`,
      rows: [["You get", `R$ ${fmtN(tix)}`]],
      btn: "Trade all my Tix",
      onGo: () => {
        if (!tix) {
          return notice("Not enough Tix", `You need at least ${rate} Tix to get R$ 1.`, null, true);
        }
        rbx.tix -= tix * rate;
        rbx.robux += tix;
        say(`I traded my Tix for R$ ${fmtN(tix)} on Roblox.`);
        notice("Traded", `You traded ${fmtN(tix * rate)} Tix for R$ ${fmtN(tix)}.`, message, true);
      },
    });
  }
  if (action === "club" && year < RBX_CLUB_END) {
    return openBuildersClub(key);
  }
  if (action === "club") {
    const prem = rbx.prem;
    const hasPrem = prem != null;
    const premName = (tier) => `Roblox ${RBX_PREM[tier][0]}`;
    const premCost = (tier) => localPrice(RBX_PREM[tier][1]);
    const premMonthly = (tier) => `R$ ${fmtN(RBX_PREM[tier][2])} a month`;
    if (hasPrem && rbx.premLife) {
      return notice(
        "Lifetime",
        `You're a ${premName(prem)} member for life (${premMonthly(prem)}), carried over from your Lifetime Builders Club.`,
        null,
        true,
      );
    } else {
      return socSelCard(
        hasPrem
          ? {
              icon: rbxClubIcon(prem),
              title: "Premium",
              tag: "Roblox",
              lead: `You're a ${premName(prem)} member (${premMonthly(prem)}). It renews every year for ${usd(premCost(prem))}.`,
              btn: "Cancel membership",
              onGo: () => {
                rbx.prem = null;
                say(`I canceled my ${premName(prem)} membership.`);
                notice("Canceled", `You're no longer a ${premName(prem)} member.`, message, true);
              },
            }
          : {
              icon: rbxClubIcon(),
              title: "Premium",
              tag: "Roblox",
              lead: "Subscribe to Roblox Premium and get Robux every month.",
              label: "Pick a membership:",
              opts: RBX_PREM.map(
                (tier, choice) => `${premName(choice)}: ${premMonthly(choice)} (${usd(premCost(choice))}/yr)`,
              ),
              btn: "Join",
              onGo: (tier) => {
                if (state.money < premCost(tier)) {
                  return notice("Not enough", `You need ${usd(premCost(tier))}.`, null, true);
                }
                const yearly = RBX_PREM[tier][2] * 12;
                state.money -= premCost(tier);
                rbx.robux += yearly;
                rbx.prem = tier;
                rbx.premLife = false;
                rbxGiveHat(rbx, tier);
                renderStats();
                say(`I joined ${premName(tier)} on Roblox and got the ${RBX_HATS[tier]}.`);
                notice(
                  "Welcome!",
                  `You're now a ${premName(tier)} member. You got R$ ${fmtN(yearly)} this year, and the ${RBX_HATS[tier]} is in your inventory.`,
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
  return `<img class="bcw-banner" src="social/roblox/bc2013/banner.png" alt="Get More with Builders Club">\n      <div class="bcw-box">${cols.map((tier) => `<div class="bcw-h">${((pos) => (pos === 0 ? "Builders Club" : `<span class="tb">${pos === 1 ? "Turbo" : "Outrageous"}</span> Builders Club`))(tier)}</div><div class="bcw-tiles">${["month", "6mo", "year", "life"].map((pick) => `<img class="${((club, plan) => (rbx.club === club && (rbx.plan || "year") === plan ? " cur" : ""))(tier, pick).trim()}" data-bc="${tier}:${pick}" src="social/roblox/bc2013/${tiers[tier]}-${pick}.png" alt="${BC_PLAN[pick]}">`).join("")}</div>`).join("")}\n      <table><thead><tr><th style="border-left:none;width:28%">Benefits</th><th>Free Account</th>${cols.map((idx) => `<th>${RBX_CLUB[idx][0]}</th>`).join("")}</tr></thead><tbody>\n        ${row("places", "Active Places", "1", cells(["10", "25", "100"]))}\n        ${row("robux", "Daily ROBUX", "None", cells(["15 R$", "35 R$", "60 R$"]))}\n        ${row("sell", "Sell Stuff", "No", same("Yes"))}\n        ${row("ads", "See Ads", "Yes", same("No"))}\n        ${row(
    "hat",
    "Virtual Hat",
    "None",
    cols.map((tierIdx) => `<img class="vh" src="social/roblox/bc2013/vhat-${tiers[tierIdx]}.png" alt="">`),
  )}\n        ${row("gear", "Bonus Gear Item", "No", cells(["No", "Yes", "Yes"]))}\n        ${row("bonus", "Signing Bonus", "None", same("100 R$ for initial purchase"))}\n        ${row("groups", "Create Groups", "No", cells(["Yes (10)", "Yes (20)", "Yes (100)"]))}\n        ${row("join", "Join Groups", "Yes (5)", cells(["Yes (10)", "Yes (20)", "Yes (100)"]))}\n        ${row("badges", "Create Badges", "No", same("Yes"))}\n        ${row("beta", "BC Beta Features", "No", same("Yes"))}\n        ${row("servers", "Personal Servers", "No", same("Yes"))}\n        ${row("trade", "Trade System", "No", same("Yes"))}\n      </tbody></table>\n      <div class="bcw-foot">For more information, read our <a>Builders Club FAQs</a>.<br>All items and gear are virtual.<br>All Sales are final. Please see our <a>Terms &amp; Conditions</a> for more information.</div></div>`;
}
function bcPage2014(rbx) {
  const none = '<span class="no">No</span>';
  const rowOf = (label, ...cells) =>
    `<div class="g r"><div>${label}</div>${cells.map((cell) => `<div>${cell}</div>`).join("")}</div>`;
  const priceOf = (tier, plan) =>
    `<div class="pl">${plan === "month" ? "Monthly" : "Annually"}</div><div class="bcw-btn${((club, planKey) => (rbx.club === club && (rbx.plan || "year") === planKey ? " cur" : ""))(tier, plan)}" data-bc="${tier}:${plan}">$${BC_PRICE[plan][tier].toFixed(2)}</div>`;
  return `<div class="bcw-t">Upgrade to ROBLOX Builders Club</div>\n      <div class="g"><div></div>${["Free", "Classic", "Turbo", "Outrageous"].map((name) => `<div class="nm">${name}</div>`).join("")}</div>\n      <div class="g ci"><div></div>${["free", "classic", "turbo", "outrageous"].map((file) => `<div><img src="social/roblox/bc2014/${file}.png" alt=""></div>`).join("")}</div>\n      ${rowOf("Daily ROBUX", none, "R$15", '<span class="gr">R$35</span>', '<span class="gr">R$60</span>')}\n      ${rowOf("Join Groups", "5", "10", "20", "100!")}\n      ${rowOf("Create Groups", none, "10", "20", "100!")}\n      ${rowOf("Signing Bonus*", none, "R$100", "R$100", "R$100")}\n      ${rowOf("Paid Access", '<span class="no">10%</span>', "70%", "70%", "70%")}\n      <div class="note">* Signing bonus is for first time membership purchase only.</div>\n      <div class="pr"><div><hr><hr></div>${[0, 1, 2].map((tier) => `<div>${priceOf(tier, "month")}${priceOf(tier, "year")}</div>`).join("")}</div>`;
}
function openBuildersClub(key) {
  const rbx = rbxOf(key);
  const year = socYear();
  const tiers = [0, 1, 2].filter((tier) => year >= RBX_CLUB[tier][1]);
  const plan = rbx.plan || "year";
  sTitle.textContent = "BUILDERS CLUB";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => openSocialAccount(key);
  const canCancel = rbx.club != null && !rbx.cancel && (plan === "month" || plan === "year");
  const html =
    rbx.club == null
      ? ""
      : `<div class="bcw-mem">You are a <b>${RBX_CLUB[rbx.club][0]}</b> member (${bcPlanName(plan)}). ${plan === "life" ? "Your membership never expires." : plan === "6mo" || rbx.cancel ? "It ends at your next birthday." : `It renews at your next birthday for ${usd(localPrice(bcRenewCost(rbx.club, plan)))}.`}${canCancel ? " <a data-bccancel>Cancel renewal</a>" : ""}</div>`;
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
      say(`I turned off renewal for my ${RBX_CLUB[rbx.club][0]} membership.`);
      notice(
        "Canceled",
        `Your ${RBX_CLUB[rbx.club][0]} won't renew. It ends at your next birthday.`,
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
    return notice("Already a member", `You already have ${clubName} (${planName}).`, null, true);
  } else if (rbx.club != null && rbx.plan === "life" && tier <= rbx.club) {
    return notice(
      "Lifetime member",
      `You already have Lifetime ${RBX_CLUB[rbx.club][0]}. It never expires.`,
      null,
      true,
    );
  } else {
    jCard({
      tag: "Roblox",
      iconSrc: rbxClubIcon(tier),
      title: clubName,
      close: true,
      lead: `Buy ${clubName} (${planName}) for ${usd(price)}?${rbx.club != null ? `<br><br>This replaces your ${RBX_CLUB[rbx.club][0]} (${bcPlanName(rbx.plan || "year")}). Memberships are not refundable.` : ""}`,
      choices: [
        [
          `Pay ${usd(price)}`,
          () => {
            if (state.money < price) {
              return notice(
                "Not enough",
                `You need ${usd(price)} for ${clubName} (${planName}).`,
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
              `I bought ${clubName} (${planName}) on Roblox for ${usd(price)} and got the ${RBX_HATS[tier]}.`,
            );
            notice(
              "Welcome to Builders Club!",
              `You're now a ${clubName} member (${planName}).<br><br>You got R$ ${fmtN(total)}${bonus ? " (including the R$ 100 signing bonus)" : ""}, and the ${RBX_HATS[tier]} is in your inventory.`,
              reopen,
              true,
            );
          },
        ],
        ["Cancel", () => {}],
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
    name: "Netflix",
    share: 2023,
    plans: [
      [1997, "rent", "DVD Rentals", 15.95, 1, 0],
      [1999, "dvd", "Unlimited DVDs (3 at a time)", 19.95, 1, 0],
      [2007, "both", "Unlimited DVDs + Watch Instantly", 16.99, 1, 1],
      [2011, "stream", "Streaming Plan", 7.99, 0, 1],
      [2014, "std", "Standard Plan", 8.99, 0, 1],
      [2015, "std", "Standard Plan", 9.99, 0, 1],
      [2017, "std", "Standard Plan", 10.99, 0, 1],
      [2019, "std", "Standard Plan", 12.99, 0, 1],
      [2020, "std", "Standard Plan", 13.99, 0, 1],
      [2022, "std", "Standard Plan", 15.49, 0, 1],
      [2025, "std", "Standard Plan", 17.99, 0, 1],
    ],
    titles: [
      [1997, "Titanic"],
      [1999, "The Matrix"],
      [2000, "Gladiator"],
      [2001, "Shrek"],
      [2001, "Harry Potter and the Sorcerer's Stone"],
      [2002, "Spider-Man"],
      [2003, "Finding Nemo"],
      [2003, "The Return of the King"],
      [2004, "The Incredibles"],
      [2005, "Batman Begins"],
      [2006, "Pirates of the Caribbean"],
      [2007, "Transformers"],
      [2008, "The Dark Knight"],
      [2009, "Avatar"],
      [2010, "Inception"],
      [2010, "Breaking Bad"],
      [2011, "The Office"],
      [2012, "The Avengers"],
      [2013, "Frozen"],
      [2013, "House of Cards"],
      [2013, "Orange Is the New Black"],
      [2015, "Narcos"],
      [2016, "Stranger Things"],
      [2016, "The Crown"],
      [2016, "Black Mirror"],
      [2017, "Ozark"],
      [2017, "Money Heist"],
      [2020, "Tiger King"],
      [2020, "Bridgerton"],
      [2020, "The Queen's Gambit"],
      [2021, "Squid Game"],
      [2022, "Wednesday"],
      [2023, "Beef"],
      [2025, "Adolescence"],
      [2025, "KPop Demon Hunters"],
    ],
  },
  hulu: {
    name: "Hulu",
    plans: [
      [2007, "free", "Hulu (free with ads)", 0, 0, 1],
      [2010, "plus", "Hulu Plus", 7.99, 0, 1],
      [2015, "ads", "Hulu (With Ads)", 7.99, 0, 1],
      [2019, "ads", "Hulu (With Ads)", 5.99, 0, 1],
      [2022, "ads", "Hulu (With Ads)", 7.99, 0, 1],
      [2024, "ads", "Hulu (With Ads)", 9.99, 0, 1],
      [2025, "ads", "Hulu (With Ads)", 11.99, 0, 1],
    ],
    titles: [
      [2005, "The Office"],
      [2006, "30 Rock"],
      [1999, "Family Guy"],
      [2007, "Saturday Night Live"],
      [2009, "Glee"],
      [2009, "Modern Family"],
      [2011, "New Girl"],
      [2013, "Brooklyn Nine-Nine"],
      [2017, "The Handmaid's Tale"],
      [2020, "Normal People"],
      [2021, "Only Murders in the Building"],
      [2022, "The Bear"],
      [2023, "Futurama"],
      [2024, "Shogun"],
      [2025, "Paradise"],
    ],
  },
  disneyplus: {
    name: "Disney+",
    plans: [
      [2019, "std", "Disney+", 6.99, 0, 1],
      [2021, "std", "Disney+", 7.99, 0, 1],
      [2022, "prem", "Disney+ Premium", 10.99, 0, 1],
      [2023, "prem", "Disney+ Premium", 13.99, 0, 1],
      [2025, "prem", "Disney+ Premium", 15.99, 0, 1],
    ],
    titles: [
      [1994, "The Lion King"],
      [2013, "Frozen"],
      [2016, "Moana"],
      [2017, "Coco"],
      [2018, "Avengers: Infinity War"],
      [2019, "The Mandalorian"],
      [2019, "Toy Story 4"],
      [2020, "Hamilton"],
      [2021, "WandaVision"],
      [2021, "Loki"],
      [2021, "Encanto"],
      [2022, "Andor"],
      [2023, "Ahsoka"],
      [2024, "Inside Out 2"],
      [2025, "Daredevil: Born Again"],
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
const subPrice = (acct) => (acct.price ? `${usd(localPrice(acct.price))}/mo` : "Free");
const subStatus = (key) =>
  subOf(key).on ? `${subPlan(socBase(key)).name} · ${subPrice(subPlan(socBase(key)))}` : "Not subscribed";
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
  sList.innerHTML = `<div class="row"><img src="${icon}"><div class="t"><b>${subName}</b><span>${acct.email || "Your account"}${sub.since ? ` · member since ${sub.since}` : ""}</span></div></div><div class="sec">Membership</div>${makeRow("plan", icon, sub.on ? plan.name : "Not subscribed", sub.on ? `${subPrice(plan)}${plan.price ? " · renews at your birthday" : ""}` : `Restart ${plan.name} (${subPrice(plan)})`)}${makeRow("watch", "emoji/1f37f.png", plan.stream ? "Watch Something" : "Rent a DVD", sub.on ? (plan.stream ? "Stream a movie or show" : "Get a DVD in the mail") : "Subscribe first", !sub.on)}<div class="sec">Activities</div>${makeRow("password", "emoji/1f512.png", "Password", (count = pwUses(pwOf(key)).length) > 1 ? `Used on ${count - 1} other account${count > 2 ? "s" : ""}` : "Change your password")}${makeRow("delete", socIcon("delete"), "Delete", "Delete your account")}`;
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
              say(`I changed my ${subName} password.`);
              notice("Password changed", `Your ${subName} password is updated.`, back, true);
            },
            pwOf(key),
            key,
          );
        }
        if (field === "plan") {
          if (sub.on) {
            return socSelCard({
              icon: icon,
              title: "Membership",
              tag: subName,
              lead: `You're on ${plan.name} (${subPrice(plan)}).`,
              btn: "Cancel membership",
              onGo: () => {
                sub.on = false;
                say(`I canceled my ${subName} membership.`);
                if (acct.email) {
                  mailTo(
                    acct.email,
                    subName,
                    "Your membership is canceled",
                    "We're sorry to see you go. You can restart your membership any time.",
                    null,
                    true,
                  );
                }
                notice("Canceled", `Your ${subName} membership is canceled.`, back, true);
              },
            });
          } else {
            return socSelCard({
              icon: icon,
              title: "Membership",
              tag: subName,
              lead: `Restart ${plan.name} (${subPrice(plan)}).${plan.price ? " You pay for the year now." : ""}`,
              btn: "Restart membership",
              onGo: () => {
                const yearly = localPrice(plan.price) * 12;
                if (state.money < yearly) {
                  return notice(
                    "Not enough",
                    `You need ${usd(yearly)} for a year of ${subName}.`,
                    null,
                    true,
                  );
                }
                state.money -= yearly;
                sub.on = true;
                sub.since ||= socYear();
                sub.price = plan.price;
                renderStats();
                say(`I restarted my ${subName} membership.`);
                if (acct.email) {
                  mailTo(
                    acct.email,
                    subName,
                    "Welcome back!",
                    `Your ${plan.name} membership is active again. Enjoy!`,
                    null,
                    true,
                  );
                }
                notice(
                  "Welcome back",
                  `Your ${subName} membership is active again${yearly ? ` (${usd(yearly)} for the year)` : ""}.`,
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
            say(`I watched ${title} on ${subName}.`);
            return notice(
              base === "netflix" ? "Netflix and chill" : "Binge time",
              `You watched ${title} on ${subName}.`,
              back,
              true,
            );
          } else {
            say(`I rented ${title} from ${subName}. The DVD came in the mail and I watched it.`);
            return notice(
              "Movie night",
              `The ${title} DVD arrived in its red envelope. You watched it and mailed it back.`,
              back,
              true,
            );
          }
        }
        if (field === "delete") {
          return tagCard({
            tag: subName,
            iconSrc: socIcon("delete"),
            title: "Delete",
            lead: `Are you sure you want to delete your ${subName} account?`,
            surprise: false,
            choices: [
              [
                "Delete it",
                () => {
                  noteBans();
                  delete state.social[key];
                  screen.classList.remove("open");
                  say(`I deleted my ${subName} account.`);
                  notice("Gone", `You deleted your ${subName} account.`, null, true);
                },
              ],
              ["Never mind", () => {}],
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
  say(`I signed up for ${subName} (${plan.name}).${plan.price ? " The first month is free." : ""}`);
  mailTo(
    acct.email,
    subName,
    `Welcome to ${subName}!`,
    plan.price
      ? `Your free month of ${plan.name} starts today. After that it's ${subPrice(plan)}. ${plan.dvd ? "Add movies to your Queue and we'll mail you DVDs." : "Start watching on any screen."}`
      : `${plan.name} is ready. Start watching on any screen.`,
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
        mail("We miss you!", `Come back to ${subName}. ${subTitle(base)} is waiting for you.`);
      }
      continue;
    }
    const cost = acct.stranger ? 0 : localPrice(plan.price) * 12;
    if (state.money < cost) {
      sub.on = false;
      say(`My ${subName} membership was canceled because my payment failed.`);
      mail(
        "Your payment was declined",
        "We couldn't charge your card, so your membership is on hold. Update your payment to keep watching.",
      );
    } else {
      state.money -= cost;
      if (sub.plan && sub.plan !== plan.id) {
        mail(
          "Changes to your plan",
          `You're now on ${plan.name}${plan.price ? ` (${subPrice(plan)})` : ""}.${plan.stream && !plan.dvd && base === "netflix" ? " DVDs are no longer part of it." : plan.dvd && plan.stream ? " You can now watch instantly on your computer!" : ""}`,
        );
      } else if (sub.price && sub.price !== plan.price) {
        mail("An update on your membership price", `${plan.name} is going to ${subPrice(plan)}.`);
      }
      sub.plan = plan.id;
      sub.price = plan.price;
      for (let count = rint(2, 6); count > 0; count--) {
        const title = subTitle(base);
        if (!plan.dvd || (plan.stream && !chance(0.5))) {
          mail(
            ...pickR([
              [`New on ${subName}`, `${title} is now streaming. Watch it tonight.`],
              [`${first}, we picked something for you`, `We think you'll love ${title}.`],
              ...(plan.price
                ? [
                    [
                      `Your ${subName} receipt`,
                      `Thanks for being a member. You were charged ${usd(localPrice(plan.price))} this month.`,
                    ],
                  ]
                : []),
            ]),
          );
        } else {
          mail(
            ...pickR([
              ["Your DVD has shipped", `${title} is on its way. It should arrive in 1-2 business days.`],
              ["We received your DVD", `We got ${title} back. Your next movie ships today.`],
            ]),
          );
        }
      }
      if (subInfo.share && year >= subInfo.share && !sub.shareMail) {
        sub.shareMail = true;
        mail(
          `Your ${subName} account is for you and the people you live with`,
          "Sharing outside your home? Add an extra member to your plan.",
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
    '<div style="background:#eee8cb;color:#222;font:12px/1.42 Verdana,Geneva,sans-serif;text-align:left;margin:0 -10px;padding:12px 12px 14px;border-left:5px solid #b9a77d;border-radius:4px"><div style="display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:9px"><b style="font-size:15px;color:#3b2a10">&#128196; Builders Club is Here!</b><span style="font-size:10px;color:#444;white-space:nowrap">August 16th 2007</span></div><img src="social/roblox/bc2007-figure.png" alt="" style="float:left;width:38%;max-width:120px;margin:2px 10px 6px 0;border:2px solid #c5d6a0;background:#fff">' +
    para(
      "This is the biggest update ROBLOX has ever had. Our longtime players know we've been building Builders Club for months, and today it's finally open to everyone.",
    ) +
    para(
      "ROBLOX is still free, and you can have a great time without spending anything. Builders Club is our premium membership for players who want to do more.",
    ) +
    para(
      "The big perk: up to 10 places on one account. You can also put your creations (shirts, for now) in the Catalog and sell them. Members get 15 ROBUX every day and never see outside ads on ROBLOX.com. If you cancel or let it lapse, you keep all 10 places.",
    ) +
    para("For more details, check out the <b>Builders Club</b> page.") +
    '<img src="social/roblox/bc2007-join.png" alt="Join Builders Club Now!" style="clear:both;display:block;width:100%;height:auto;margin:12px 0 10px"><div style="font-weight:bold;font-size:11px;margin-bottom:4px">Why Join Builders Club?</div><ul style="margin:4px 0 8px;padding-left:20px;color:#222;font-size:12px"><li>Up to 10 places on one account</li><li>15 ROBUX a day</li><li>Sell your creations in the ROBLOX Catalog</li><li>No outside ads on ROBLOX.com</li><li>The exclusive Builders Club construction hard hat</li></ul><div style="text-align:center;margin:6px 0">- - -</div>' +
    heading("New Headgear") +
    para("We also added <b>15 new hats</b> to the Catalog, the most we've ever released at once. Enjoy!") +
    heading("The Future") +
    para(
      "Thanks to everyone who's been with us from the start. Lots more is coming soon, so keep sending your <b>feedback</b>.",
    ) +
    '<div style="text-align:right;margin-top:10px">- The ROBLOX Team</div></div>'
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
  mailTo(addr, "ROBLOX", "Builders Club is Here!", rbxBcMailBody(), "news@roblox.com");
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
        say(`My ${clubName} membership ${reason}.`);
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
          endClub("ran out because I couldn't pay");
        }
      }
    }
    if (year >= RBX_CLUB_END && rbx.club != null) {
      const oldClub = RBX_CLUB[rbx.club][0];
      rbx.prem = rbx.club;
      rbx.premLife = rbx.plan === "life";
      rbx.club = null;
      rbx.plan = null;
      say(`Roblox discontinued Builders Club. My ${oldClub} became Roblox ${RBX_PREM[rbx.prem][0]}.`);
      queuePopup(() =>
        notice(
          "Builders Club is gone",
          `Roblox discontinued Builders Club. Your ${oldClub} membership is now Roblox ${RBX_PREM[rbx.prem][0]}${rbx.premLife ? ", free for life" : ""}.`,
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
        say("My Roblox Premium ran out because I couldn't pay.");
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
      say(`Roblox removed Tix. My ${fmtN(tix)} Tix became R$ ${fmtN(robux)}.`);
      queuePopup(() =>
        notice(
          "Tix removed",
          `Roblox got rid of Tix. Your ${fmtN(tix)} Tix were turned into R$ ${fmtN(robux)}.`,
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
    '<div class="sec">Discord</div>' +
    makeRow(
      "profile",
      "social/discord/nitro.png",
      "Profile & Badges",
      `${dcBadges(key).length} badges · worth ~${usd(dcWorth(key))}`,
    ) +
    makeRow(
      "nitro",
      "social/discord/nitro.png",
      "Nitro",
      year < 2017
        ? "Coming in 2017"
        : dc.nitroOn
          ? `Subscribed · ${dc.nitroMonths} months`
          : "Subscribe to Nitro",
      year < 2017,
    ) +
    makeRow(
      "boost",
      "social/discord/boost-1.png",
      "Server Boost",
      year < 2019 ? "Coming in 2019" : dc.boostOn ? `Boosting · ${dc.boostMonths} months` : "Boost a server",
      year < 2019,
    ) +
    makeRow(
      "bot",
      "social/discord/bot.png",
      "Make a Bot",
      dc.botVerified
        ? `${dc.bot} (verified · ${fmtN(dc.servers || 0)} servers)`
        : dc.bot
          ? `${dc.bot} (${fmtN(dc.servers || 0)} servers${year <= DC_WIN.earlybot ? ` · verify by ${DC_WIN.earlybot} for the early badge` : ""})`
          : year <= DC_WIN.earlybot
            ? `Build a bot (verify by ${DC_WIN.earlybot} for a rare badge)`
            : "Build a Discord bot",
    ) +
    makeRow(
      "bug",
      "social/discord/bughunter.png",
      "Report Bugs",
      dc.bugs
        ? `${dc.bugs} bug${dc.bugs > 1 ? "s" : ""} found`
        : year < DC_WIN.bug[0]
          ? `Opens in ${DC_WIN.bug[0]}`
          : year > DC_WIN.bug[1]
            ? `Bug Hunter program closed in ${DC_WIN.bug[1]}`
            : `Hunt for bugs (until ${DC_WIN.bug[1]})`,
      !dc.bugs && (year < DC_WIN.bug[0] || year > DC_WIN.bug[1]),
    ) +
    makeRow(
      "mod",
      "social/discord/modalumni.png",
      "Moderator Academy",
      dc.modAlumni
        ? "Passed"
        : year < DC_WIN.mod[0]
          ? `Opens in ${DC_WIN.mod[0]}`
          : year > DC_WIN.mod[1]
            ? `The program ended in ${DC_WIN.mod[1]}`
            : `Take the moderation course (until ${DC_WIN.mod[1]})`,
      !dc.modAlumni && (year < DC_WIN.mod[0] || year > DC_WIN.mod[1]),
    ) +
    makeRow(
      "hype",
      "social/discord/bravery.png",
      "HypeSquad",
      year < 2017 ? "Coming in 2017" : dc.house ? DC_BADGE[dc.house] : "Join a HypeSquad house",
      year < 2017,
    ) +
    makeRow(
      "quest",
      "social/discord/quest.png",
      "Quests",
      year < 2024 ? "Coming in 2024" : `${dc.quests} completed`,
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
    const label = action === "nitro" ? "Nitro" : "a Server Boost";
    return socSelCard({
      icon: `social/discord/${action === "nitro" ? "nitro" : "boost-1"}.png`,
      title: action === "nitro" ? "Nitro" : "Server Boost",
      tag: "Discord",
      lead: on
        ? `You're subscribed. It renews every year for ${usd(price)}.`
        : `Subscribe to ${label} for ${usd(price)} a year.${action === "nitro" && year >= 2025 ? " Your Nitro badge evolves the longer you keep it." : " Your badge evolves the longer you keep it."}`,
      btn: on ? "Cancel subscription" : `Subscribe (${usd(price)}/yr)`,
      onGo: () => {
        if (on) {
          if (action === "nitro") {
            dc.nitroOn = false;
          } else {
            dc.boostOn = false;
          }
          say(`I canceled my Discord ${action === "nitro" ? "Nitro" : "server boost"}.`);
          return notice(
            "Canceled",
            "Your subscription is canceled. Your months so far still count if you come back.",
            null,
            true,
          );
        }
        if (state.money < price) {
          return notice("Not enough", `You need ${usd(price)}.`, null, true);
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
        say(`I subscribed to Discord ${action === "nitro" ? "Nitro" : "server boosting"} for ${usd(price)}.`);
        notice(
          "Subscribed",
          `You subscribed for ${usd(price)}. It renews every year while you can afford it.`,
          null,
          true,
        );
        return;
      },
    });
  }
  if (action === "bot") {
    if (dc.botAge === state.age) {
      return notice("Already coding", "You already worked on your bot this year.", null, true);
    }
    if (state.age < 13) {
      return notice("Too young", "You need to be at least 13 to make a Discord bot.", null, true);
    }
    if (dc.bot) {
      return socSelCard({
        icon: "social/discord/bot.png",
        title: dc.bot,
        tag: "Discord",
        lead: `Your bot is in ${fmtN(dc.servers || 0)} servers.${dc.botVerified ? " It's verified." : " Bots in 75+ servers can apply for verification."}`,
        btn: dc.botVerified || (dc.servers || 0) < 75 ? "Work on it" : "Apply for verification",
        onGo: () => {
          dc.botAge = state.age;
          if (!dc.botVerified && (dc.servers || 0) >= 75) {
            if (chance(0.6 + state.stats.Smarts / 400)) {
              dc.botVerified = year;
              say(`My Discord bot ${dc.bot} got verified!`);
              return notice(
                "Verified bot",
                `${dc.bot} is now a verified bot.${year <= 2020 ? " You earned the Early Verified Bot Developer badge." : ""}`,
                null,
                true,
              );
            } else {
              say(`Discord turned down verification for my bot ${dc.bot}.`);
              return notice(
                "Not yet",
                "Discord turned down your verification request. Try again next year.",
                null,
                true,
              );
            }
          }
          const added =
            Math.round((dc.servers || 1) * (0.3 + Math.random() * (dc.botQuality || 0.5) * 2)) + rint(2, 20);
          dc.servers = (dc.servers || 0) + added;
          say(`I worked on my Discord bot ${dc.bot}. It's now in ${fmtN(dc.servers)} servers.`);
          notice("Shipped an update", `${dc.bot} grew to ${fmtN(dc.servers)} servers.`, null, true);
        },
      });
    }
    const botTypes = [
      ["Music bot", 0.75],
      ["Moderation bot", 0.7],
      ["Leveling bot", 0.6],
      ["Ticket support bot", 0.55],
      ["AI chat bot", year >= 2023 ? 0.8 : 0.3],
      ["Economy game bot", 0.6],
      ["Meme bot", 0.4],
      ["Crypto price bot", year >= 2017 ? 0.5 : 0.2],
      ["Pet battler bot", 0.45],
      ["Reminder bot", 0.35],
    ];
    return socSelCard({
      icon: "social/discord/bot.png",
      title: "Make a Bot",
      tag: "Discord",
      lead: "Come up with an idea for a Discord bot. A good idea in the right year takes off.",
      label: "Pick your idea:",
      opts: botTypes.map((bot) => bot[0]),
      btn: "Build it",
      onGo: (index) => {
        dc.botAge = state.age;
        const [botName, base] = botTypes[index];
        const quality = Math.min(1, base * (0.6 + Math.random() * 0.6) + state.stats.Smarts / 400);
        dc.bot = `${pickR(["Mee", "Dyno", "Groov", "Carl", "Nova", "Pixel", "Bolt", "Echo", "Atlas", "Kiwi"])}${pickR(["Bot", "y", "o", "Pal", "X"])}`;
        dc.botQuality = quality;
        dc.servers = Math.round(quality * quality * rint(20, 140));
        say(`I built a Discord ${botName.toLowerCase()} called ${dc.bot}. It's in ${dc.servers} servers.`);
        notice(
          quality > 0.7 ? "It took off" : quality > 0.45 ? "Not bad" : "Crickets",
          `You built ${dc.bot}, a ${botName.toLowerCase()}. It's in ${fmtN(dc.servers)} servers.${dc.servers >= 75 ? " You can apply for verification!" : ""}`,
          null,
          true,
        );
      },
    });
  }
  if (action === "bug") {
    if (year < DC_WIN.bug[0] || year > DC_WIN.bug[1]) {
      return notice(
        "Closed",
        `The Bug Hunter program runs from ${DC_WIN.bug[0]} to ${DC_WIN.bug[1]}.`,
        null,
        true,
      );
    } else if (dc.bugAge === state.age) {
      return notice("Already looked", "You already went bug hunting this year.", null, true);
    } else {
      dc.bugAge = state.age;
      if (chance(0.04 + state.stats.Smarts / 2500)) {
        dc.bugs = (dc.bugs || 0) + 1;
        say(
          "I found a bug in Discord and reported it. " +
            (dc.bugs >= 2 ? "I earned the Gold Bug Hunter badge!" : "I earned the Bug Hunter badge!"),
        );
        return notice(
          "Bug Hunter",
          `You found a real bug and reported it to Discord. You earned the ${dc.bugs >= 2 ? "Gold " : ""}Bug Hunter badge!`,
          null,
          true,
        );
      } else {
        say("I spent hours looking for bugs in Discord, but found nothing.");
        return notice(
          "Nothing",
          "You searched for hours but didn't find any bugs worth reporting.",
          null,
          true,
        );
      }
    }
  } else if (action === "mod") {
    if (dc.modAlumni) {
      return notice("Alumni", "You already passed the moderation course.", null, true);
    } else if (year < DC_WIN.mod[0] || year > DC_WIN.mod[1]) {
      return notice(
        "Closed",
        `The Moderator Academy ran from ${DC_WIN.mod[0]} to ${DC_WIN.mod[1]}.`,
        null,
        true,
      );
    } else if (dc.modAge === state.age) {
      return notice("Next year", "You can retake the course next year.", null, true);
    } else {
      dc.modAge = state.age;
      if (chance(0.25 + state.stats.Smarts * 0.006)) {
        dc.modAlumni = true;
        say("I passed the Discord Moderator Academy course.");
        return notice(
          "Graduated",
          "You passed the moderation course and earned the Moderator Programs Alumni badge!",
          null,
          true,
        );
      } else {
        say("I failed the Discord moderation course.");
        return notice("Failed", "You failed the moderation exam. You can try again next year.", null, true);
      }
    }
  } else if (action === "hype") {
    return socSelCard({
      icon: "social/discord/bravery.png",
      title: "HypeSquad",
      tag: "Discord",
      lead: "Take the quiz and join a HypeSquad house.",
      label: "Pick your house:",
      opts: ["Bravery", "Brilliance", "Balance"],
      btn: "Join house",
      onGo: (stat) => {
        dc.house = ["bravery", "brilliance", "balance"][stat];
        say(`I joined HypeSquad ${DC_BADGE[dc.house].split(" ")[1]} on Discord.`);
        notice("Welcome", `You joined ${DC_BADGE[dc.house]}.`, null, true);
      },
    });
  } else if (action === "quest") {
    if (dc.questAge === state.age) {
      return notice("Done for now", "You already finished a quest this year.", null, true);
    } else {
      dc.questAge = state.age;
      dc.quests++;
      say(`I completed a Discord quest by playing ${pickR(SOC_GAMES)}.`);
      return notice(
        "Quest complete",
        "You completed a quest." +
          (dc.quests === 1
            ? " You earned the Quest badge!"
            : dc.quests === 3 && year >= 2025
              ? " You earned the Orbs Apprentice badge!"
              : ""),
        null,
        true,
      );
    }
  } else {
    return undefined;
  }
}
const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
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
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">@${showHandle(key)}</span><span class="kind">Discord</span></div>\n      <h4><img src="${socIcon("discord")}" alt=""><span>${name}</span></h4>\n      <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;background:#232428;border-radius:10px;padding:8px;margin:4px 0 10px">\n        ${badges.length ? badges.map(([badge, title]) => `<img src="social/discord/${badge}.png" title="${title}" alt="${title}" style="width:26px;height:26px">`).join("") : '<span style="color:#b5bac1;font-size:13px">No badges yet</span>'}</div>\n      <table class="prof"><tbody>\n        <tr><td><b>Member Since:</b> ${joinDate(key)}</td></tr>\n        <tr><td><b>Friend Requests:</b> ${fmtN(acct.subs)}</td></tr>\n        ${badges.map(([, text]) => `<tr><td>${text}</td></tr>`).join("")}\n        <tr><td><b>Account Worth:</b> ~${usd(dcWorth(key))}</td></tr>\n        ${offers.length ? offers.map((offer) => `<tr><td><b>Offer (${offer.y}):</b> ${usd(offer.amt)}</td></tr>`).join("") : "<tr><td><b>Offers:</b> None yet</td></tr>"}\n      </tbody></table>`;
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
          "Discord switched to unique usernames. " +
            (kept
              ? `I kept @${handle}.`
              : `Someone with an older account got @${handle}, so I'm @${acct.handle} now.`),
        );
        queuePopup(() =>
          notice(
            "Unique usernames",
            `Discord dropped the #1234 tags. ${kept ? `You kept @${handle}!` : `Someone with an older account got @${handle} first, so you're @${acct.handle}.`}<br><br>Rare names are up for grabs this year. Change your username before they're gone.`,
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
          say(`My Discord ${kind === "nitro" ? "Nitro" : "server boost"} ran out because I couldn't pay.`);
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
      say("My Discord server was accepted into the Partner Program.");
    }
    if (dcStaff() && !dc.staffPerks) {
      dc.staffPerks = true;
      acct.verified = true;
      const newSubs = rint(20000, 80000);
      acct.subs += newSubs;
      say(
        `Working at Discord got me the Staff badge and ${fmtN(newSubs)} new followers on @${showHandle(key)}.`,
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
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${name}</span><span class="kind">You</span></div>\n      <h4><img src="${socIcon(socBase(key))}"><span>${socName} Account</span></h4>\n      <table class="prof"><tbody><tr><td><b>Name:</b> ${name}</td></tr><tr><td><b>Username:</b> @${showHandle(key)}</td></tr>${
    ((index = pastHandles(key)),
    index.length
      ? `<tr><td><b>Past Usernames:</b> ${index
          .slice()
          .reverse()
          .map((handle) => `@${handle}`)
          .join(", ")}</td></tr>`
      : "")
  }<tr><td><b>Channel:</b> ${socName}</td></tr><tr><td><b>Joined:</b> ${joinDate(key)}</td></tr>${acct.email ? `<tr><td><b>Email:</b> ${acct.email}</td></tr>` : ""}<tr><td><b>${capName}:</b> ${fmtN(acct.subs)}</td></tr>\n        <tr><td><b>${socSlug[0].toUpperCase() + socSlug.slice(1)}s:</b> ${fmtN(acct.posts)}</td></tr><tr><td><b>Views:</b> ${fmtN(acct.views)}</td></tr><tr><td><b>Years Active:</b> ${acct.years}</td></tr>${acct.about ? `<tr><td><b>About Me:</b> ${escAttr(acct.about)}</td></tr>` : ""}\n        ${acct.banned ? "<tr><td><b>Status:</b> Disabled</td></tr>" : ""}${acct.monet ? `<tr><td><b>Monetized:</b> Yes</td></tr><tr><td><b>Total Earnings:</b> ${usd(acct.earned || 0)}</td></tr>` : ""}${acct.verified ? "<tr><td><b>Verified:</b> Yes</td></tr>" : ""}</tbody></table>`;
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
    for (const stat of ["Happiness", "Health", "Smarts", "Looks"]) {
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
        "Mental health",
        "Your mental health has been low for years. It's getting hard to feel better at anything.<br><br>Therapy can help (Activities → Therapy).",
        null,
        true,
      ),
    );
  }
  if (mind.ins >= 75 && !mind.warned) {
    mind.warned = true;
    queueRoll(() =>
      notice(
        "Insanity",
        "Your mind is slipping. Your health is suffering for it.<br><br>Therapy is the only thing that will really bring it down.",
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
      "Therapy",
      `Your ${pairs.p.role.toLowerCase()} already said no this year. Ask again next year.`,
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
    ? [["Cost", freeCare() ? "You won't be charged (public healthcare)" : "You won't be charged"]]
    : choices.map((doc) => [
        `${doc.name} (${doc.kind})`,
        freeCare() ? "No charge (public healthcare)" : usd(doc.fee),
      ]);
  jCard({
    tag: "Therapy",
    iconSrc: "emoji/1f6cb-fe0f.png",
    title: "Therapy",
    surprise: true,
    close: true,
    lead: minor
      ? "Ask your parents to take you to see someone. Who would you like to see?"
      : "Which local professional will you see?",
    rows: [["Mental Health", `${Math.round(mind.mh)}%`], ["Insanity", `${Math.round(mind.ins)}%`], ...rows],
    bars: choices.map((doc) => [
      `${doc.name}'s Effectiveness`,
      doc.eff,
      doc.eff < 30 ? "#b3261e" : doc.eff < 60 ? "#f5841f" : "#2fa03b",
    ]),
    choices: [
      ...choices.map((doc) => [
        `${doc.name} (${doc.kind === "psychiatrist" ? "Psychiatrist" : "Therapist"})`,
        () => {
          if (minor) {
            const { p: person, P: facts } = pairs;
            const who = `Your ${person.role.toLowerCase()}`;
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
                `I asked my ${person.role.toLowerCase()} to take me to therapy, but ${person.g === "f" || person.role === "Mother" ? "she" : "he"} said I didn't need it.`,
              );
              screen.classList.remove("open");
              return notice("Denied", `${who} said you don't need therapy.`, null, true);
            }
            if (!freeCare()) {
              if (facts.money < doc.fee) {
                say("My parents couldn't afford to take me to therapy.");
                screen.classList.remove("open");
                return notice(
                  "Can't afford it",
                  `${who} can't afford to pay for therapy right now.`,
                  null,
                  true,
                );
              }
              facts.money -= doc.fee;
            }
          } else {
            if (!canPay(doc.fee)) {
              return notice("Flat broke", "You can't afford a session.", null, false, brokeRows(doc.fee));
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
              ? `My parents took me to see ${doc.name}, a ${doc.kind}.`
              : `I went to see ${doc.name}, a ${doc.kind}.`,
          );
          screen.classList.remove("open");
          notice(
            "Therapy",
            `${doc.eff < 30 ? `${doc.name} wasn't much help.` : doc.eff < 60 ? `${doc.name} helped a little.` : `${doc.name} really helped.`}${thCount ? " Another session this year didn't help as much as the first." : ""}`,
            null,
            true,
          );
        },
      ]),
      ["Actually, never mind", () => {}],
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
    "When are you going to get a job? You can't live off us forever.",
    "Your cousin has a job already. What's your excuse?",
    "We're not paying for everything anymore. Find work.",
    "I printed some job listings for you. They're on your bed.",
    "You sleep until noon every day. Get a job!",
  ],
  license: [
    "You're old enough to drive. Why don't you have your license yet?",
    "I'm not driving you everywhere anymore. Go get your license.",
    "Every other kid your age is driving. Book the test already.",
  ],
  partner: [
    "When are you going to bring someone home for us to meet?",
    "Your sister is married already. Are you even dating?",
    "I'm not getting any younger. I want grandkids!",
    "Maybe stop staying in your room and go meet someone.",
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
  const pronoun = female ? "She" : "He";
  const pressure = (state.pressure ||= {
    n: 0,
    kickAge: rint(23, 27),
  });
  pressure.n++;
  parent.rel = clamp((parent.rel ?? 60) - rint(3, 7));
  const request = {
    job: "get a job",
    license: "get your driving license",
    partner: "find a partner",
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
    title: "Get Your Life Together",
    surprise: true,
    lead: `Your ${role}, ${parent.first}, is pressuring you to ${request}.<br><br>"${pickR(PRESSURE[kind])}"<br><br>What will you do?`,
    bars: [["Relationship", parent.rel]],
    choices: [
      [
        "Promise to do it",
        () => {
          parent.rel = clamp(parent.rel + rint(0, 2));
          say(`My ${role} pressured me to ${request}. I promised I would.`);
        },
      ],
      [
        `Tell ${female ? "her" : "him"} to back off`,
        () => {
          parent.rel = clamp(parent.rel - rint(5, 10));
          pressure.n++;
          say(`My ${role} pressured me to ${request}, and I told ${female ? "her" : "him"} to back off.`);
          notice("Back off", `${pronoun} stormed out of your room.`, null, true);
        },
      ],
      [
        "Ignore it",
        () => {
          parent.rel = clamp(parent.rel - rint(2, 5));
          say(`My ${role} kept pressuring me to ${request}. I ignored it.`);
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
  say("My parents kicked me out of the house. I'm homeless now.");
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
    title: "Kicked Out",
    lead: `Your ${role}, ${parent.first}, has had enough. "${pickR(["You're an adult. Pack your things and go.", "We've told you a hundred times. You need to leave.", "Don't come back until you have a job."])}"<br><br>Your parents officially kicked you out. You're homeless until you can buy a place of your own.`,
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
      say("I finally have a roof over my head again.");
      return queueRoll(() =>
        notice("Home at last", "You have a home of your own. You're not homeless anymore.", null, true),
      );
    } else {
      if (!state.prison) {
        state.stats.Health = clamp(state.stats.Health - rint(8, 15));
        state.stats.Happiness = clamp(state.stats.Happiness - rint(8, 15));
        mindBump(rint(2, 5), -rint(4, 8));
        if (state.age - homeless.since >= 1 && chance(0.35)) {
          say(
            pickR([
              "I slept on a park bench again.",
              "I spent another cold night in a shelter.",
              "I asked strangers for spare change.",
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
          say(`${socName} shut down, and my account @${showHandle(key)} went with it.`);
          if (acct.email) {
            mailTo(
              acct.email,
              socName,
              `${socName} is shutting down`,
              `Thank you for being part of ${socName}. As of ${SOC_END[socBase(key)]}, the service is closed and accounts like @${showHandle(key)} are no longer available.`,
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
  ["bread", "Bread", "emoji/1f956.png", 0.05, 3, 0, 1],
  ["apples", "Apples", "emoji/1f34e.png", 0.1, 3, 1, 1],
  ["carrots", "Carrots", "emoji/1f955.png", 0.05, 2, 1, 1],
  ["eggs", "Eggs", "emoji/1f95a.png", 0.15, 3, 1, 1],
  ["milk", "Milk", "emoji/1f95b.png", 0.05, 3, 1, 1],
  ["corn", "Corn", "2018/emoji/1f33d.png", 0.05, 2, 1, 1],
  ["mushrooms", "Mushrooms", "2018/emoji/1f344.png", 0.1, 2, 0, 1],
  ["peaches", "Peaches", "freelife/apple/1f351.png", 0.15, 4, 1, 1],
  ["butter", "Butter", "emoji/1f9c8.png", 0.2, 3, 0, 1],
  ["cheese", "Cheese", "emoji/1f9c0.png", 0.12, 4, 0, 2],
  ["fish", "Fresh Fish", "emoji/1f41f.png", 0.1, 4, 2, 1],
  ["stew", "Stew", "emoji/1f372.png", 0.1, 5, 2, 1],
  ["pie", "Meat Pie", "emoji/1f967.png", 0.1, 6, 1, 1],
  ["chicken", "Roast Chicken", "emoji/1f357.png", 0.3, 5, 2, 1],
  ["meat", "Salted Pork", "emoji/1f356.png", 0.12, 5, 2, 2],
  ["bacon", "Bacon", "2018/emoji/1f953.png", 0.15, 5, 0, 2],
  ["biscuits", "Biscuits", "emoji/1f36a.png", 0.1, 4, 0, 2],
  ["peanuts", "Peanuts", "emoji/1f95c.png", 0.05, 2, 1, 3],
  ["sweets", "Boiled Sweets", "emoji/1f36c.png", 0.05, 4, -1, 3],
  ["chocolate", "Chocolate", "emoji/1f36b.png", 0.25, 6, -1, 3],
  ["cake", "Cake", "emoji/1f370.png", 0.25, 8, -1, 1],
  ["coffee", "Coffee Beans", "emoji/2615.png", 0.2, 3, 0, 3],
  ["ale", "Ale", "emoji/1f37a.png", 0.05, 4, -1, 2],
  ["wine", "Wine", "emoji/1f377.png", 0.5, 6, -1, 10],
  ["whiskey", "Whiskey", "emoji/1f943.png", 0.4, 6, -2, 15],
  ["salt", "Salt", "emoji/1f9c2.png", 0.05, 1, 0, 20],
  ["rabbit", "Rabbit", "emoji/1f356.png", 0, 5, 2, 1, true],
  ["venison", "Venison", "emoji/1f356.png", 0, 7, 3, 1, true],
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
const keepsTxt = (years) => (years === 1 ? "Keeps 1 year" : `Keeps ${years} years`);
const pantryAdd = (id, count = 1) => {
  const pantry = (state.pantry ||= []);
  for (let added = 0; added < count; added++) {
    pantry.push({
      id: id,
      at: state.age,
    });
  }
};
