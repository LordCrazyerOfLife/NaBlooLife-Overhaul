// Money and banking: social media accounts and the Social screen (sign-ups, categories, sold accounts),
// email providers and addresses (sending mail), banks (bank mail, pay apps, transactions, tax summaries),
// accounts, savings interest, transfers, ATM and cash moves, and the bank application.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. SOCIAL MEDIA DATA (line 26)
//  2. SOCIAL HELPERS AND THE SELECT CARD (line 494)
//  3. THE SOCIAL SCREEN: CATEGORIES AND LIST (line 535)
//  4. EMAIL PROVIDERS AND ADDRESSES (line 815)
//  5. SENDING EMAIL (line 924)
//  6. BANK MAIL AND SALES (line 968)
//  7. BANKS, PAY APPS AND LOGOS (line 1120)
//  8. TRANSACTIONS (line 1235)
//  9. ACCOUNTS (line 1382)
//  10. SAVINGS (line 1465)
//  11. OPENING ACCOUNTS AND TRANSFERS (line 1533)
//  12. TAXES AND ACCOUNT DETAILS (line 1652)
//  13. ACTIVITY LIST (line 1749)
//  14. LOCKED BANK (line 1824)
//  15. CASH AND THE ATM (line 1899)
//  16. BANK APPLICATION (line 2033)

// =================================================================================================
// 1. SOCIAL MEDIA DATA
// =================================================================================================
const SOC_ERAS = {
  gmail: [2004, 2007, 2010, 2011, 2014, 2020, 2026],
  yahoo: [1990, 1995, 1996, 2009, 2013, 2019],
  hotmail: [1996, 1997, 1998, 2000, 2003, 2007, 2010, 2011, 2012, 2013, 2019, 2025],
  instagram: [2010, 2013, 2015, 2016, 2026],
  facebook: [2004, 2005, 2015, 2019, 2023],
  twitter: [1990, 2006, 2010, 2012, 2023],
  youtube: [2005, 2011, 2013, 2015, 2017, 2024],
  twitch: [2011, 2012, 2019],
  reddit: [2005, 2017, 2023],
  tiktok: [2016, 2018, 2025],
  roblox: [1990, 2004, 2005, 2006, 2007, 2010, 2015, 2017, 2018, 2022],
  clubpenguin: [1990, 2005, 2007, 2008, 2012],
  steam: [2003, 2010, 2014],
  xboxlive: [1990, 2002, 2005, 2010, 2013, 2019, 2026],
  webkinz: [1990, 2005, 2013, 2014, 2016, 2020],
  neopets: [1999, 2009, 2014, 2020],
  psn: [2006, 2008, 2013, 2015, 2017],
  miniclip: [2001, 2020],
  leagueoflegends: [2009, 2010, 2013, 2019],
  myspace: [2003, 2004, 2010, 2012],
  googleplus: [2011, 2015],
  onlyfans: [2016, 2021],
  snapchat: [1990, 2011, 2013, 2014, 2019],
  pinterest: [2010, 2011, 2017, 2021],
  linkedin: [2003, 2011, 2019, 2021],
  threads: [1990, 2023, 2026],
  kick: [2022],
  bluesky: [1990, 2023],
  tumblr: [2007, 2013, 2018],
  bereal: [2020],
  patreon: [2013, 2017, 2020, 2023],
  telegram: [2013, 2014, 2019],
  runescape: [1990, 2001, 2004, 2008, 2011, 2013, 2026],
  habbo: [2000, 2001, 2003],
  minecraft: [2009, 2016, 2019, 2021],
  poptropica: [2007],
  moshimonsters: [2008],
  toontown: [1990, 2003],
  maplestory: [2003, 2007, 2012],
  battlenet: [1996, 1999, 2009, 2017, 2021],
  wizard101: [2008],
  animaljam: [2010, 2011, 2016, 2020],
  gaiaonline: [2003, 2006, 2007],
  secondlife: [2002, 2019],
  vine: [1990, 2013, 2017],
  bebo: [2005, 2009, 2013],
  friendster: [2002, 2009, 2011],
  xanga: [1999],
  orkut: [2004, 2007, 2011],
  periscope: [2015],
  path: [2010],
  yikyak: [2013, 2021],
  flickr: [2004],
  musically: [2014],
  wow: [1990, 2004, 2007, 2008, 2010, 2012, 2014, 2016, 2018, 2020, 2022, 2024, 2026],
  netflix: [1997, 2000, 2001, 2014],
  hulu: [1990, 2007, 2014, 2017, 2018],
  disneyplus: [1990, 2019, 2024],
  discord: [1990, 2015, 2021],
  soundcloud: [2007, 2008, 2010, 2014],
};
const verifyIcon = (soc) => (socBase(soc) === "discord" ? "social/discord-verified.png" : socIcon("verify"));
function socIcon(soc) {
  const eras = SOC_ERAS[soc];
  const year = state.birthYear + state.age;
  if (!eras) {
    return `social/${soc}.png`;
  }
  if (Array.isArray(eras[0])) {
    if (year >= eras[0][0] && year <= eras[0][1]) {
      return `social/eras/${soc}-${eras[0][0]}.png`;
    } else {
      return `social/${soc}.png`;
    }
  }
  return `social/eras/${soc}-${[...eras].reverse().find((startYear) => year >= startYear) || eras[0]}.png`;
}
const VIDEO_KINDS = [
  "NaBlooLife",
  "Challenge",
  "Dance",
  "Educational",
  "Gaming",
  "How-To",
  "Music",
  "Prank",
  "Reaction",
  "Unboxing",
  "Vlog",
];
const SOCIALS = [
  ["facebook", "Facebook", "friends", "post", ["Status Update", "Photo", "Meme", "Life Event", "Rant"], 13],
  [
    "instagram",
    "Instagram",
    "followers",
    "photo",
    ["Selfie", "Food", "Travel", "Pet", "Fashion", "Meme"],
    13,
  ],
  ["onlyfans", "OnlyFans", "subscribers", "post", ["Photo", "Video", "Livestream"], 18],
  ["tiktok", "TikTok", "followers", "video", VIDEO_KINDS, 13],
  ["twitch", "Twitch", "followers", "stream", ["Gaming", "Just Chatting", "Music", "IRL"], 13],
  ["twitter", "Twitter", "followers", "tweet", ["Opinion", "Joke", "Meme", "News", "Rant"], 13],
  ["soundcloud", "SoundCloud", "followers", "track", ["Hip-Hop", "Pop", "Rock", "EDM", "Lo-fi"], 13],
  ["youtube", "YouTube", "subscribers", "video", VIDEO_KINDS, 13],
  ["snapchat", "Snapchat", "friends", "snap", ["Selfie", "Story", "Food", "Pet", "Funny Filter"], 13],
  ["reddit", "Reddit", "followers", "post", ["Meme", "Question", "Hot Take", "Story", "Shower Thought"], 13],
  [
    "pinterest",
    "Pinterest",
    "followers",
    "pin",
    ["Recipe", "DIY", "Outfit", "Home Decor", "Wedding Idea"],
    13,
  ],
  [
    "linkedin",
    "LinkedIn",
    "connections",
    "post",
    ["Career Update", "Humblebrag", "Hiring Post", "Motivational Story", "Industry News"],
    16,
  ],
  ["threads", "Threads", "followers", "thread", ["Opinion", "Joke", "Hot Take", "Life Update", "Meme"], 13],
  [
    "discord",
    "Discord",
    "friend requests",
    "message",
    ["Announcement", "Meme", "Gaming Clip", "Event", "Poll"],
    13,
  ],
  ["kick", "Kick", "followers", "stream", ["Gaming", "Just Chatting", "IRL", "Music"], 18],
  ["bluesky", "Bluesky", "followers", "post", ["Opinion", "Joke", "Art", "News", "Rant"], 13],
  ["tumblr", "Tumblr", "followers", "post", ["Fan Art", "Aesthetic", "Poetry", "Meme", "Rant"], 13],
  [
    "bereal",
    "BeReal",
    "friends",
    "BeReal",
    ["Morning", "At Work", "At School", "Out With Friends", "Late"],
    13,
  ],
  [
    "patreon",
    "Patreon",
    "patrons",
    "post",
    ["Exclusive Video", "Behind the Scenes", "Tutorial", "Early Access", "Q&A"],
    18,
  ],
  ["telegram", "Telegram", "subscribers", "message", ["News", "Meme", "Tips", "Voice Note", "Poll"], 13],
  [
    "runescape",
    "RuneScape",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "roblox",
    "Roblox",
    "followers",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "clubpenguin",
    "Club Penguin",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "habbo",
    "Habbo",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "neopets",
    "Neopets",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "webkinz",
    "Webkinz",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "minecraft",
    "Minecraft",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "steam",
    "Steam",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "xboxlive",
    "Xbox Live",
    "followers",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "psn",
    "PlayStation Network",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "miniclip",
    "Miniclip",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "poptropica",
    "Poptropica",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "moshimonsters",
    "Moshi Monsters",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "toontown",
    "Toontown Online",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "maplestory",
    "MapleStory",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "wow",
    "World of Warcraft",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "battlenet",
    "Battle.net",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "wizard101",
    "Wizard101",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "animaljam",
    "Animal Jam",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "leagueoflegends",
    "League of Legends",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "xfire",
    "Xfire",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "gaiaonline",
    "Gaia Online",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "secondlife",
    "Second Life",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  [
    "stardoll",
    "Stardoll",
    "friends",
    "post",
    ["Gameplay Clip", "Screenshot", "Trade Offer", "Achievement", "Guide"],
    8,
  ],
  ["myspace", "MySpace", "friends", "post", ["Status", "Photo", "Top 8 Update", "Song", "Bulletin"], 13],
  ["vine", "Vine", "followers", "vine", ["Comedy", "Dance", "Prank", "Loop", "Music"], 13],
  ["bebo", "Bebo", "friends", "post", ["Status", "Photo", "Quiz", "Skin"], 13],
  ["friendster", "Friendster", "friends", "post", ["Status", "Photo", "Testimonial"], 13],
  ["xanga", "Xanga", "subscribers", "blog post", ["Rant", "Poem", "Diary", "Song Lyrics"], 13],
  ["googleplus", "Google+", "followers", "post", ["Status", "Photo", "Hangout", "Link"], 13],
  ["orkut", "Orkut", "friends", "scrap", ["Scrap", "Photo", "Testimonial"], 13],
  ["periscope", "Periscope", "followers", "broadcast", ["Live", "Q&A", "Concert", "IRL"], 13],
  ["path", "Path", "friends", "moment", ["Moment", "Photo", "Check-in"], 13],
  ["yikyak", "Yik Yak", "followers", "yak", ["Joke", "Confession", "Campus News"], 13],
  ["flickr", "Flickr", "followers", "photo", ["Landscape", "Portrait", "Street", "Pet"], 13],
  ["musically", "Musical.ly", "fans", "musical.ly", ["Lip Sync", "Dance", "Comedy"], 13],
  ["netflix", "Netflix", "profiles", "review", ["Review"], 18],
  ["hulu", "Hulu", "profiles", "review", ["Review"], 18],
  ["disneyplus", "Disney+", "profiles", "review", ["Review"], 18],
];
const NON_SOCIAL = new Set(["netflix", "hulu", "disneyplus"]);
const notSocial = (soc) => NON_SOCIAL.has(socBase(soc));
const SOC_GAMES = [
  "Solitaire",
  "Minecraft",
  "Fortnite",
  "NaBlooLife",
  "Tetris",
  "Among Us",
  "Roblox",
  "Pac-Man",
  "Mario Kart",
  "chess",
];
const SOC_TAIL = {
  BitLife: () => " of you playing NaBlooLife mindlessly",
  Gaming: () => ` of you playing ${pickR(SOC_GAMES)}`,
  "How-To": () =>
    ` showing how to ${pickR(["tie a tie", "fold a fitted sheet", "make pancakes", "change a tire", "grow a beard", "cook rice"])}`,
  Challenge: () =>
    ` of you doing the ${pickR(["ice bucket", "cinnamon", "one chip", "mannequin", "bottle flip"])} challenge`,
  Dance: () => ` of you dancing to ${pickR(["a viral song", "the Macarena", "disco music", "a K-pop hit"])}`,
  Educational: () =>
    ` about ${pickR(["black holes", "the Roman Empire", "taxes", "dinosaurs", "budgeting"])}`,
  Music: () => " of you singing an original song",
  Prank: () => ` of you pranking ${pickR(["your neighbor", "a stranger", "your mom", "your best friend"])}`,
  Reaction: () =>
    ` of you reacting to ${pickR(["a movie trailer", "old memes", "a music video", "your baby photos"])}`,
  Unboxing: () =>
    ` of you unboxing ${pickR(["a new phone", "a mystery box", "sneakers", "a gaming console"])}`,
  Vlog: () => " about your day",
};
state.social = {};
const SOC_RPM = {
  youtube: [1.5, 5],
  twitch: [2, 4],
  facebook: [0.5, 2.5],
  instagram: [0.3, 1.5],
  tiktok: [0.4, 1],
  twitter: [0.1, 0.8],
  soundcloud: [2.5, 4],
  onlyfans: [8, 25],
  snapchat: [0.3, 1.2],
  reddit: [0.1, 0.6],
  pinterest: [0.3, 1.2],
  linkedin: [0.8, 2.5],
  threads: [0.1, 0.7],
  discord: [0.5, 1.5],
  kick: [2.5, 6],
  bluesky: [0.1, 0.5],
  tumblr: [0.1, 0.6],
  bereal: [0.05, 0.3],
  patreon: [10, 30],
  telegram: [0.3, 1.2],
};
const PROMO_PRODUCTS = [
  ["Lotion", 0.15],
  ["Energy Drinks", 0.3],
  ["A Mobile Game", 0.35],
  ["Protein Powder", 0.2],
  ["Teeth Whitening Strips", 0.3],
  ["A VPN", 0.25],
  ["Sunglasses", 0.1],
  ["Meal Kits", 0.2],
  ["A Mattress", 0.15],
  ["Hair Gummies", 0.5],
  ["Sneakers", 0.1],
  ["A Dating App", 0.35],
  ["Headphones", 0.1],
  ["Skincare", 0.15],
  ["A Budgeting App", 0.2],
  ["Phone Cases", 0.15],
  ["Hot Sauce", 0.1],
  ["Vitamins", 0.25],
  ["A Crypto Coin", 0.8],
  ["Detox Tea", 0.7],
  ["A Gambling App", 0.75],
  ["Vape Pens", 0.7],
  ["A Get-Rich-Quick Course", 0.85],
  ["Fake Designer Bags", 0.65],
];
const PROMO_RATE = {
  youtube: 1,
  instagram: 0.9,
  twitch: 0.8,
  tiktok: 0.6,
  facebook: 0.5,
  onlyfans: 0.5,
  twitter: 0.4,
  soundcloud: 0.3,
  snapchat: 0.5,
  reddit: 0.3,
  pinterest: 0.6,
  linkedin: 0.7,
  threads: 0.4,
  discord: 0.4,
  kick: 0.7,
  bluesky: 0.3,
  tumblr: 0.3,
  bereal: 0.2,
  patreon: 0.6,
  telegram: 0.4,
};
// =================================================================================================
// 2. SOCIAL HELPERS AND THE SELECT CARD
// =================================================================================================
const socBase = (soc) => String(soc).split("~")[0];
const socOf = (soc) => {
  const row = SOCIALS.find((item) => item[0] === socBase(soc));
  if (row && row[2] === "friends" && GAMING.has(row[0])) {
    return [row[0], row[1], "pending friends", ...row.slice(3)];
  } else if (row && row[0] === "twitter" && socYear() >= 2023) {
    return ["twitter", "X", row[2], "post", row[4], row[5]];
  } else {
    return row;
  }
};
const fmtN = (num) => Math.round(num).toLocaleString("en-US");
function socSelCard({
  icon: icon,
  title: title,
  lead: lead,
  label: label,
  opts: opts,
  btn: btn,
  onGo: onGo,
  tag = "Social",
  rows = [],
}) {
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${tag}</div>\n      <h4><img src="${icon}" alt=""><span>${title}</span></h4><div class="lead">${lead}</div>\n      ${rows.length ? `<table><tbody>${rows.map(([rowLabel, rowValue]) => `<tr><td style="text-align:center;padding-left:0"><b>${rowLabel}:</b> ${rowValue}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${label ? `<label class="hr-lab">${label}</label><div class="hr-sel"><select id="socSel">${opts.map((optLabel, optValue) => `<option value="${optValue}">${optLabel}</option>`).join("")}</select></div>` : ""}\n      <button class="jm-apply ev-btn" id="socGo">${btn}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("socGo").onclick = () => {
    const chosen = label ? +document.getElementById("socSel").value : 0;
    close();
    screen.classList.remove("open");
    onGo(chosen);
  };
  evWrap.classList.add("open");
}
// =================================================================================================
// 3. THE SOCIAL SCREEN: CATEGORIES AND LIST
// =================================================================================================
let socialBack = null;
let socialCat = "social";
const SOCIAL_OFF = new Set(["onlyfans", "soundcloud", "podcast"]);
const GAMING = new Set([
  "runescape",
  "roblox",
  "clubpenguin",
  "habbo",
  "neopets",
  "webkinz",
  "minecraft",
  "steam",
  "xboxlive",
  "psn",
  "miniclip",
  "poptropica",
  "moshimonsters",
  "toontown",
  "maplestory",
  "wow",
  "battlenet",
  "wizard101",
  "animaljam",
  "leagueoflegends",
  "xfire",
  "gaiaonline",
  "secondlife",
  "stardoll",
]);
const socCat = (soc) =>
  soc === "podcast"
    ? "social"
    : NON_SOCIAL.has(socBase(soc))
      ? "subs"
      : GAMING.has(socBase(soc))
        ? "gaming"
        : "social";
const SOC_CATS = {
  social: "SOCIAL MEDIA",
  gaming: "GAMING PLATFORMS",
  subs: "SUBSCRIPTIONS",
};
let catCycle = 0;
function cycleCatIcons() {
  clearInterval(catCycle);
  const icons = [...sList.querySelectorAll("img.cyc")];
  if (!icons.length) {
    return;
  }
  const liveFor = (cat) => {
    const sites = SOCIALS.map((row) => row[0]).filter((name) => socCat(name) === cat);
    const live = sites.filter((id) => socLive(id));
    return (live.length ? live : sites).map((id) => socIcon(id));
  };
  const items = icons.map((img) => ({
    im: img,
    L: liveFor(img.dataset.cat),
    i: 0,
  }));
  items.forEach((item) => {
    item.i = Math.max(0, item.L.indexOf(item.im.getAttribute("src")));
    if (item.L.length) {
      item.im.src = item.L[item.i];
    }
  });
  catCycle = setInterval(() => {
    if (!items.some((hit) => hit.im.isConnected)) {
      return clearInterval(catCycle);
    }
    items.forEach((hit) => {
      if (hit.L.length > 1) {
        hit.i = (hit.i + 1) % hit.L.length;
        hit.im.src = hit.L[hit.i];
      }
    });
  }, 3000);
}
function openSocial(back, cat) {
  if (isOldEra()) {
    return oldEraNo(cat === "gaming" ? "gaming" : cat === "subs" ? "streaming" : "social media");
  }
  if (typeof back == "function") {
    socialBack = back;
    socialCat = cat || "social";
  }
  sTitle.textContent = SOC_CATS[socialCat];
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = socialBack || openActivities;
  const rowFor = (id) => {
    const [, row, unit] = socOf(id);
    const acct = state.social[id];
    if (emailLockedFor(id)) {
      return `<div class="row dis" data-soc="${id}"><img src="${socIcon(socBase(id))}"><div class="t"><b>${row} <em>@${showHandle(id)}</em></b><span><img src="emoji/1f512.png" alt="" style="width:14px;height:14px;vertical-align:-2px;margin-right:4px">Locked: you lost access to ${escAttr(acct.email)}</span></div></div>`;
    } else {
      return `<div class="row${socEnded(id) ? " dis" : ""}" data-soc="${id}"><img src="${acct.verified && !acct.banned ? verifyIcon(id) : socIcon(socBase(id))}"><div class="t"><b>${row} <em>@${showHandle(id)}</em></b><span>${acct.stranger ? `${acct.stranger}'s account · ` : ""}${socEnded(id) ? `Shut down in ${SOC_END[socBase(id)]}` : acct.banned ? `Account ${disabledTxt(id).replace("Disabled", "disabled")}` : socBase(id) === "discord" ? "" : notSocial(id) ? subStatus(id) : `${fmtN(acct.subs)} ${unit}`}</span></div>${CHEV}</div>`;
    }
  };
  const podcastRow = SOCIAL_OFF.has("podcast")
    ? '<div class="row dis" data-soc="podcast"><img src="social/podcast.png"><div class="t"><b>Podcast</b><span>Start your own podcast</span></div></div>'
    : `<div class="row" data-soc="podcast"><img src="social/podcast.png"><div class="t"><b>Podcast</b><span>Start your own podcast</span></div>${DOTS}</div>`;
  const ids = [...SOCIALS.map((row) => row[0]), "podcast"]
    .filter((id) => socCat(id) === socialCat)
    .sort((id, group) =>
      (id === "podcast" ? "Podcast" : socOf(id)[1]).localeCompare(
        group === "podcast" ? "Podcast" : socOf(group)[1],
      ),
    );
  const acctsOf = (base) =>
    Object.keys(state.social)
      .filter((key) => socBase(key) === base)
      .sort();
  const locked = (id) => {
    const acct = state.social[id];
    return !acct.stranger && !acct.banned && !emailLockedFor(id);
  };
  const withAccts = ids.filter((id) => acctsOf(id).length);
  const available = ids.filter((id) => !acctsOf(id).some(locked));
  const marketOpen =
    socialCat === "social" && socYear() >= MARKET_OPENS
      ? state.age < 13
        ? '<div class="row dis" data-soc="market"><img src="emoji/1f6d2.png"><div class="t"><b>Username Market</b></div></div>'
        : `<div class="row" data-soc="market"><img src="emoji/1f6d2.png"><div class="t"><b>Username Market</b><span>Buy rare usernames with crypto</span></div>${CHEV}</div>`
      : "";
  const sold = (state.soldAccts || [])
    .map((acct, index) => [acct, index])
    .filter(([item]) => socOf(item.key) && socCat(socBase(item.key)) === socialCat)
    .map(
      ([entry, index]) =>
        `<div class="row" data-sold="${index}"><img src="${socIcon(socBase(entry.key))}" style="filter:grayscale(1);opacity:.5"><div class="t"><b>${socOf(entry.key)[1]} <em>@${escAttr(entry.h)}</em></b><span><img src="emoji/1f501.png" alt="" style="width:14px;height:14px;vertical-align:-2px;margin-right:4px">Unavailable · tap to try to recover</span></div>${CHEV}</div>`,
    )
    .join("");
  sList.innerHTML = `${marketOpen + withAccts.flatMap((id) => acctsOf(id).map(rowFor)).join("") + sold}<div class="sec">${socialCat === "subs" ? "Available" : socialCat === "gaming" ? "Platforms" : "Inactive Channels"}</div>${available
    .map((id) =>
      id === "podcast"
        ? podcastRow
        : ((siteId) => acctsOf(siteId).some((key) => !state.social[key].stranger))(id) && socLive(id)
          ? `<div class="row" data-newacct="${id}"><img src="${socIcon(id)}"><div class="t"><b>${socOf(id)[1]}</b><span>Sign up for another ${socOf(id)[1]} account</span></div>${DOTS}</div>`
          : (([siteId, label, unit]) => {
              const acct = state.social[siteId];
              if (!acct && !socLive(siteId)) {
                return `<div class="row dis" data-soc="${siteId}"><img src="${socIcon(socBase(siteId))}"><div class="t"><b>${label}</b>${socEnded(siteId) ? `<span>Shut down in ${SOC_END[siteId]}</span>` : ""}</div></div>`;
              }
              if (SOCIAL_OFF.has(siteId)) {
                return `<div class="row dis" data-soc="${siteId}"><img src="${socIcon(socBase(siteId))}"><div class="t"><b>${label}</b><span>Sign up for ${label}</span></div></div>`;
              }
              const minAge = (socOf(siteId) || [])[5] || 0;
              if (!acct && state.age < minAge) {
                return `<div class="row dis" data-soc="${siteId}"><img src="${socIcon(socBase(siteId))}"><div class="t"><b>${label}</b></div></div>`;
              } else {
                return `<div class="row" data-soc="${siteId}"><img src="${acct && acct.verified && !acct.banned ? verifyIcon(siteId) : socIcon(siteId)}"><div class="t"><b>${label}</b><span>${acct ? (acct.banned ? "Account disabled" : `${fmtN(acct.subs)} ${unit}`) : `Sign up for ${label}`}</span></div>${acct ? CHEV : DOTS}</div>`;
              }
            })(socOf(id)),
    )
    .join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-sold]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        if (window.soldRecover) {
          soldRecover(+button.dataset.sold, () => openSocial());
        }
      }),
  );
  sList.querySelectorAll("[data-newacct]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        const site = button.dataset.newacct;
        const needAge = (socOf(site) || [])[5] || 0;
        if (state.age < needAge) {
          return notice(
            "Too Young",
            `You must be at least ${needAge} to sign up for ${socOf(site)[1]}.`,
            null,
            true,
          );
        }
        socialExtraAccount(site);
      }),
  );
  sList.querySelectorAll("[data-soc]").forEach(
    (button) =>
      (button.onclick = () => {
        const site = button.dataset.soc;
        if (
          button.classList.contains("dis") &&
          !state.social[site] &&
          !socEnded(site) &&
          !SOCIAL_OFF.has(site) &&
          site !== "podcast"
        ) {
          return;
        }
        if (site === "market") {
          if (state.age < 13) {
            return notice("Too Young", "You must be at least 13 to use the Username Market.", null, true);
          } else {
            return openNameMarket();
          }
        }
        if (SOCIAL_OFF.has(site)) {
          return notice(
            "Error",
            `${site === "podcast" ? "Podcast" : socOf(site)[1]} is not available right now.`,
            null,
            true,
          );
        }
        if (site !== "podcast" && !state.social[site] && !socLive(site)) {
          if (socEnded(site)) {
            return notice("Shut down", `${socOf(site)[1]} shut down in ${SOC_END[site]}.`, null, true);
          } else {
            return notice(
              "Not invented yet",
              `${socOf(site)[1]} doesn't exist until ${SOC_LAUNCH[site]}.`,
              null,
              true,
            );
          }
        }
        if (site === "podcast") {
          return comingSoon();
        }
        if (state.social[site] && emailLockedFor(site)) {
          return jCard({
            tag: "Social",
            iconSrc: socIcon(socBase(site)),
            title: "Locked out",
            close: true,
            lead: `You lost access to ${state.social[site].email}, the email on this account. Recover the email first (Assets → Email), or start a new ${socOf(site)[1]} account with a different email.`,
            choices: [
              ["Make a new account", () => setTimeout(() => socialExtraAccount(site), 60)],
              ["OK", () => {}],
            ],
          });
        }
        if (state.social[site]) {
          return openSocialAccount(site);
        }
        {
          const needAge = (socOf(site) || [])[5] || 0;
          if (state.age < needAge) {
            return notice(
              "Too Young",
              `You must be at least ${needAge} to sign up for ${socOf(site)[1]}.`,
              null,
              true,
            );
          }
        }
        const [, info, , , , row] = socOf(site);
        socSelCard({
          icon: `${socIcon(socBase(site))}`,
          title: info,
          lead: `Sign up for ${/^[AEIOU]/.test(info) ? "an" : "a"} ${info} account today!`,
          btn: `Sign up for ${info}`,
          onGo: () => {
            if (state.age < row) {
              return notice("Too Young", `You must be at least ${row} to sign up for ${info}.`, null, true);
            }
            pickEmail(info, (email) =>
              signUpWithPw(site, info, email, () =>
                notice(
                  "Building a community",
                  `You signed up for ${/^[AEIOU]/.test(info) ? "an" : "a"} ${info} account. Check ${email} for the verification email.`,
                  null,
                  true,
                ),
              ),
            );
          },
        });
      }),
  );
}
// =================================================================================================
// 4. EMAIL PROVIDERS AND ADDRESSES
// =================================================================================================
const EMAIL_PROV = {
  hotmail: {
    name: "Hotmail",
    year: 1996,
    min: 1,
  },
  yahoo: {
    name: "Yahoo Mail",
    year: 1997,
    min: 4,
  },
  gmail: {
    name: "Gmail",
    year: 2004,
    min: 6,
  },
};
const emailDomain = (provider) =>
  provider === "gmail"
    ? "gmail.com"
    : provider === "yahoo"
      ? "yahoo.com"
      : socYear() >= 2013
        ? "outlook.com"
        : "hotmail.com";
const provName = (provider) =>
  provider === "hotmail" && socYear() >= 2013 ? "Outlook" : EMAIL_PROV[provider].name;
const todayStr = () => `${MON3[rint(0, 11)]} ${rint(1, 28)}, ${socYear()}`;
function eraDomain(year) {
  const pool =
    year < 2005
      ? [
          ["aol.com", 4],
          ["hotmail.com", 4],
          ["yahoo.com", 4],
          ["msn.com", 2],
          ["earthlink.net", 1],
          ["juno.com", 1],
        ]
      : year < 2010
        ? [
            ["hotmail.com", 4],
            ["yahoo.com", 4],
            ["aol.com", 2],
            ["gmail.com", 3],
            ["msn.com", 1],
          ]
        : year < 2015
          ? [
              ["gmail.com", 7],
              ["yahoo.com", 3],
              [year >= 2013 ? "outlook.com" : "hotmail.com", 2],
              ...(year >= 2011 ? [["icloud.com", 2]] : []),
            ]
          : [
              ["gmail.com", 10],
              ["icloud.com", 3],
              ["outlook.com", 2],
              ["yahoo.com", 1],
              ...(year >= 2016 ? [["proton.me", 1]] : []),
            ];
  let roll = Math.random() * pool.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [domain, weight] of pool) {
    if ((roll -= weight) < 0) {
      return domain;
    }
  }
  return pool[0][0];
}
function personAddr(contact, kind) {
  const book = (state.emailContacts ||= {});
  if (kind !== "rand" && book[contact]) {
    return book[contact];
  }
  const year = socYear();
  const [cleanName, ...parts] = String(contact)
    .replace(/\s*\(.*\)$/, "")
    .toLowerCase()
    .replace(/[^a-z ]/g, "")
    .split(" ");
  const family =
    ["parent", "sibling", "grand", "child"].includes(kind) && typeof SURNAME == "string"
      ? SURNAME.toLowerCase().replace(/[^a-z]/g, "")
      : "";
  const word = parts.join("") || family || pickR(["smith", "jones", "lee", "garcia", "brown", "miller"]);
  const local = cleanName || "user";
  const num = rint(1, 99);
  const birth = year - rint(30, 60);
  const dotted = (kind === "friend" || kind === "sibling" || kind === "rand") && chance(0.6);
  const addr = `${pickR(kind === "parent" || kind === "grand" ? [`${local}.${word}`, `${local}${word}${birth}`, `${local}_${word}`, `${local[0]}${word}${num}`] : year < 2005 ? [`${local}${num}`, `${local}_${word}`, `cool${local}${num}`, `${local}${word}`] : year < 2010 && dotted ? [`xX${local}Xx`, `${local}_rawr${num}`, `lil_${local}${num}`, `sk8r${local}`, `${local}luvs${pickR(["music", "cats", "pizza"])}`, `${local}xoxo${num}`] : year < 2015 && dotted ? [`${local}${word}${num}`, `${local}_${num}`, `its${local}`, `${local}.${word}`] : [`${local}.${word}`, `${local}${word}${num}`, `${local}.${word}${num}`, `${local[0]}${word}`]).replace(/[^a-zA-Z0-9._]/g, "")}@${eraDomain(year)}`;
  if (kind === "rand") {
    return addr;
  } else {
    return (book[contact] = addr);
  }
}
const serviceAddr = (service) => {
  const slug = String(service)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (/lottery|prince|free|miracle|giveaway|gift|ico|nft|dropship|ringtone/.test(slug)) {
    return `${pickR(["winner", "offer", "claim", "promo"])}${rint(100, 999)}@${pickR(["mail-offers.biz", "win-now.info", "xclusivedeals.net", "promo-center.ru"])}`;
  } else {
    return `no-reply@${slug.slice(0, 18) || "mail"}.com`;
  }
};
// =================================================================================================
// 5. SENDING EMAIL
// =================================================================================================
function mailTo(addr, from, subject, body, fromAddr, notify) {
  if (isOldEra()) {
    return;
  }
  const box = (state.emails || []).find((mail) => mail.addr === addr);
  if (!box) {
    return;
  }
  let month = rint(0, 11);
  let day = rint(1, 28);
  let year = socYear();
  let stamp = year * 400 + month * 31 + day;
  if (notify) {
    const clock =
      state.txClock && state.txClock.y === year
        ? state.txClock
        : (state.txClock = {
            y: year,
            n: 0,
          });
    clock.n++;
    month = Math.min(11, Math.floor(clock.n / 4));
    day = 1 + ((clock.n * 3) % 28);
    stamp = year * 400 + 380 + Math.min(19, clock.n) + clock.n / 1000;
  }
  const message = {
    from: from,
    fa: fromAddr || serviceAddr(from),
    subj: subject,
    body: body,
    date: `${MON3[month]} ${day}, ${year}`,
    t: stamp,
    unread: true,
    now: !!notify,
  };
  (box.inbox ||= []).push(message);
  if (box.inbox.length > 400) {
    box.inbox = box.inbox.sort((left, right) => (left.t || 0) - (right.t || 0)).slice(-400);
  }
  return message;
}
// =================================================================================================
// 6. BANK MAIL AND SALES
// =================================================================================================
function bankFor() {
  const year = socYear();
  const us = state.country === "us";
  if (isOldEra()) {
    return myBank1800().name;
  }
  const names = us
    ? year < 2009
      ? ["Washington Mutual", "Wachovia", "Bank of America", "Chase", "Wells Fargo", "Citibank"]
      : year < 2015
        ? ["Bank of America", "Chase", "Wells Fargo", "Citibank", "PNC", "Capital One"]
        : [
            "Bank of America",
            "Chase",
            "Wells Fargo",
            "Capital One",
            "Chime",
            "Ally Bank",
            ...(year >= 2018 ? ["SoFi"] : []),
          ]
    : ["HSBC", "Barclays", "Santander", "BNP Paribas", "Deutsche Bank", "ING", "Citibank"];
  return (state.bank ||= pickR(names));
}
const BANK_FATE = {
  "Washington Mutual": ["Chase", 2008],
  Wachovia: ["Wells Fargo", 2008],
};
state.bankOpen = "custodial";
const bankOpen = () => !!state.bankOpen;
const bankEmail = () => {
  const mails = state.emails || [];
  return mails.find((mail) => mail.addr === state.bankEmail) || mails[0] || null;
};
const bankMailTo = (...args) => {
  const addr = bankEmail();
  if (addr && bankOpen()) {
    return mailTo(addr.addr, ...args);
  } else {
    return null;
  }
};
const bankAddr = () =>
  `alerts@${bankFor()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")}.com`;
let bankPending = 0;
let bankTimer = null;
let txNote = null;
const saleTransfer = (soc, to) => {
  txNote = {
    memo: `Bank transfer from ${to || `${uname(chance(0.5) ? "m" : "f")} ${ulast(state.country)}`}`,
    site: socBase(soc),
  };
};
function bankWatch() {
  if (state.dead || typeof state.money != "number") {
    return;
  }
  if (state.lastMoney == null) {
    state.lastMoney = state.money;
    return;
  }
  const delta = state.money - state.lastMoney;
  state.lastMoney = state.money;
  if (!(Math.abs(delta) < 1)) {
    bankPending += delta;
    clearTimeout(bankTimer);
    bankTimer = setTimeout(() => {
      const amount = Math.round(bankPending);
      bankPending = 0;
      if (!amount) {
        return;
      }
      const last = log.lastElementChild && log.lastElementChild.querySelector("p:last-of-type");
      const note = txNote;
      txNote = null;
      const memo = note ? note.memo : last ? last.textContent.trim() : "";
      const apps = Object.keys(state.payApps || {}).filter((appId) =>
        PAY_APPS.some((pay) => pay.id === appId),
      );
      const app =
        amount < 0 && -amount <= localPrice(2000) && apps.length && chance(0.5) ? pickR(apps) : null;
      const tx = {
        y: socYear(),
        age: state.age,
        amt: amount,
        memo: memo.slice(0, 140),
        bank: bankFor(),
        app: app,
        site: note && note.site,
      };
      if (
        !note &&
        amount > 0 &&
        state.job &&
        state.job.pay &&
        amount >= state.job.pay * 0.3 &&
        amount <= state.job.pay * 1.6 + 1
      ) {
        tx.pay = String(state.job.emp || state.job.c || state.job.t || "EMPLOYER");
      }
      if (note && note.type) {
        tx.type = note.type;
        tx.desc = note.desc;
      }
      txMeta(tx);
      (state.bankTx ||= []).push(tx);
      state.bankTx = state.bankTx.slice(-300);
      if (!(state.emails || []).length || !bankOpen()) {
        return;
      }
      const bank = bankFor();
      const acctNo = (state.bankAcct ||= String(rint(1000, 9999)));
      if (amount > 0) {
        bankMailTo(
          bank,
          `🏦 Deposit received: ${usd(amount)}`,
          `A deposit of ${usd(amount)} was made to your account ending in ${acctNo}.<br><b>Details:</b> ${tx.desc}<br><b>Balance:</b> ${usd(state.money)}`,
          bankAddr(),
          true,
        );
      } else {
        bankMailTo(
          bank,
          `🧾 Receipt: ${usd(-amount)} payment`,
          `A payment of ${usd(-amount)} was made from your account ending in ${acctNo}.<br><b>For:</b> ${tx.desc}<br><b>Balance:</b> ${usd(state.money)}<br><b>Ref:</b> ${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
          bankAddr(),
          true,
        );
      }
    }, 40);
  }
}
function bankYear() {
  savingsInterestYear();
  const fate = BANK_FATE[state.bank];
  if (!fate || socYear() <= fate[1] || !(state.emails || []).length) {
    return;
  }
  const bankName = state.bank;
  state.bank = fate[0];
  bankMailTo(
    fate[0],
    `Welcome to ${fate[0]}`,
    `${bankName} is now part of ${fate[0]}. Your account and balance moved over automatically.`,
    bankAddr(),
  );
  say(`My bank, ${bankName}, was taken over by ${fate[0]}.`);
}
// =================================================================================================
// 7. BANKS, PAY APPS AND LOGOS
// =================================================================================================
// Banks as [name, first year, last year or none] rows.
const BANKS = [
  ["Chase", 1955, 0, "chase"],
  ["Bank of America", 1904, 0, "bankofamerica"],
  ["Wells Fargo", 1852, 0, "wellsfargo"],
  ["Citibank", 1812, 0, "citibank"],
  ["Washington Mutual", 1889, 2008, "wamu"],
  ["Wachovia", 1879, 2008, "wachovia"],
  ["Capital One", 1994, 0, "capitalone"],
  ["PNC", 1983, 0, "pnc"],
  ["U.S. Bank", 1997, 0, "usbank"],
  ["TD Bank", 2008, 0, "tdbank"],
  ["Navy Federal", 1933, 0, "navyfederal"],
  ["Discover Bank", 1986, 0, "discover"],
  ["Ally Bank", 2009, 0, "ally"],
  ["Chime", 2013, 0, "chime"],
  ["SoFi", 2018, 0, "sofi"],
  ["HSBC", 1865, 0, "hsbc"],
  ["Barclays", 1896, 0, "barclays"],
  ["Santander", 1857, 0, "santander"],
];
const PAY_APPS = [
  {
    id: "paypal",
    name: "PayPal",
    y: 1998,
    age: 13,
    logo: "paypal",
  },
  {
    id: "venmo",
    name: "Venmo",
    y: 2009,
    age: 18,
    logo: "venmo",
  },
  {
    id: "googlepay",
    name: "Google Pay",
    y: 2011,
    age: 13,
    logo: "googlepay",
    old: ["Google Wallet", 2018],
  },
  {
    id: "cashapp",
    name: "Cash App",
    y: 2013,
    age: 13,
    logo: "cashapp",
    old: ["Square Cash", 2018],
  },
  {
    id: "applepay",
    name: "Apple Pay",
    y: 2014,
    age: 13,
    logo: "applepay",
  },
  {
    id: "samsungpay",
    name: "Samsung Pay",
    y: 2015,
    age: 13,
    logo: "samsungpay",
  },
  {
    id: "zelle",
    name: "Zelle",
    y: 2017,
    age: 18,
    logo: "zelle",
  },
  {
    id: "applecash",
    name: "Apple Cash",
    y: 2017,
    age: 13,
    logo: "applecash",
  },
];
const appName = (app) => (app.old && socYear() < app.old[1] ? app.old[0] : app.name);
// Logo files per bank: the years each logo version applies.
const LOGO_ERAS = {
  bankofamerica: [2018],
  wellsfargo: [2020],
  usbank: [2023],
  discover: [2001],
  paypal: [2014, 2024],
  googlepay: [2015, 2018, 2020],
};
const bankLogo = (logo, ext = "1f3e6") => {
  const era = (LOGO_ERAS[logo] || []).filter((year) => year <= socYear()).pop();
  return `<img src="bank/${logo}${era ? `-${era}` : ""}.png" style="object-fit:contain;background:#fff;border-radius:7px;padding:2px;box-sizing:border-box" onerror="this.onerror=null;this.style.background='none';this.style.padding='0';this.src='emoji/${ext}.png'">`;
};
const bankFile = (name) => (BANKS.find((row) => row[0] === name) || [])[3] || "none";
const pickBy = (list, seed) => list[seed % list.length];
const capsWord = (word) =>
  String(word || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .trim();
const TX_SITES = [...SOCIALS.map((pair) => [pair[1], pair[0]]), ["X", "twitter"]].sort(
  (pair, other) => other[0].length - pair[0].length,
);
const siteIn = (text) =>
  TX_SITES.find(
    ([part]) =>
      part.length > 2 && new RegExp(`\\b${part.replace(/[.+*?^$()[\]{}|\\]/g, "\\$&")}\\b`).test(text),
  );
// =================================================================================================
// 8. TRANSACTIONS
// =================================================================================================
const TX_KINDS = [
  [
    /ring|necklace|diamond|gem|jewel|bracelet|earring/i,
    "Debit Card Purchase",
    ["KAY JEWELERS", "ZALES", "TIFFANY & CO", "JARED"],
    "1f48d",
  ],
  [
    /\bpets?\b|dog|\bcat\b|puppy|kitten|adopt|hamster|parrot|horse|vet\b/i,
    "Debit Card Purchase",
    ["PETSMART", "PETCO", "PET SUPPLIES PLUS"],
    "1f43e",
  ],
  [
    /\bcar\b|truck|motorcycle|vehicle|dealership|mechanic/i,
    "Debit Card Purchase",
    ["CARMAX", "AUTONATION", "AUTO DEALER"],
    "1f697",
  ],
  [/mortgage|house|home|property|landlord/i, "ACH Debit", ["MORTGAGE PMT", "HOME LOAN PMT"], "1f3e0"],
  [/rent|apartment/i, "ACH Debit", ["RENT PAYMENT"], "1f3e0"],
  [
    /hospital|doctor|surgery|dentist|therapy|medic|pharma/i,
    "Debit Card Purchase",
    ["MEDICAL CENTER", "CVS PHARMACY", "WALGREENS"],
    "1f3e5",
  ],
  [
    /divorce|lawyer|court|sued|lawsuit|\bfine\b|bail|police|ticket/i,
    "ACH Debit",
    ["LAW OFFICES", "COUNTY COURT FEES"],
    "2696-fe0f",
  ],
  [
    /casino|\bbet\b|gambl|lottery|slot|poker|blackjack/i,
    "Debit Card Purchase",
    ["CASINO", "STATE LOTTERY"],
    "1f3b0",
  ],
  [/school|college|tuition|university|class/i, "ACH Debit", ["TUITION PMT", "STUDENT ACCT"], "1f393"],
  [
    /vacation|trip|flight|hotel|cruise/i,
    "Debit Card Purchase",
    ["EXPEDIA", "DELTA AIR LINES", "MARRIOTT"],
    "2708-fe0f",
  ],
  [
    /food|pizza|burger|restaurant|dinner|lunch|meal/i,
    "Debit Card Purchase",
    ["RESTAURANT", "DOORDASH"],
    "1f354",
  ],
  [/crypto|bitcoin|ethereum/i, "ACH Debit", ["COINBASE"], "1f4b0"],
  [/stock|invest|shares|fund/i, "Funds Transfer", ["BROKERAGE TRANSFER"], "1f4c8"],
  [/gift|birthday|present/i, "Debit Card Purchase", ["GIFT SHOP", "AMAZON"], "1f381"],
];
function txMeta(tx) {
  if (tx.id) {
    return tx;
  }
  tx.id = rint(1000000, 9999999);
  tx.acct ||= "chk";
  const sameDay = (state.bankTx || []).filter((other) => other.y === tx.y && other.doy).pop();
  tx.doy = Math.min(365, sameDay ? sameDay.doy + rint(0, 12) : rint(1, 40));
  tx.tm = `${rint(1, 12)}:${String(rint(0, 59)).padStart(2, "0")} ${chance(0.5) ? "AM" : "PM"}`;
  if (tx.type) {
    return tx;
  }
  const memo = String(tx.memo || "");
  const app = tx.app && PAY_APPS.find((item) => item.id === tx.app);
  if (tx.site) {
    tx.type = "Incoming Wire";
    tx.desc = `WIRE FROM ${capsWord(memo.replace(/^Bank transfer from /, ""))}`;
    return tx;
  }
  if (tx.pay) {
    tx.type = "Payroll";
    tx.desc = `DIRECT DEP ${capsWord(tx.pay).slice(0, 18)} PAYROLL`;
    return tx;
  }
  if (/withdrew .*cash/i.test(memo)) {
    tx.type = "ATM Withdrawal";
    tx.desc = "ATM WITHDRAWAL #" + (tx.id % 10000);
    return tx;
  }
  if (/deposited .*cash/i.test(memo)) {
    tx.type = "ATM Deposit";
    tx.desc = "ATM CASH DEPOSIT #" + (tx.id % 10000);
    return tx;
  }
  const site = siteIn(memo);
  if (site) {
    const tag = capsWord(site[0]).replace(/ /g, "");
    const bought = (memo.match(/bought (?:an? |the )?(.+?)(?: \(| on | for | from |\.|$)/i) || [])[1];
    const handle = bought
      ? capsWord(bought)
          .split(" ")
          .filter((word) => word && word !== tag && !/^(A|AN|THE|OF|AND|MY|NEW)$/.test(word))
          .slice(-2)
          .join("")
          .slice(0, 14)
      : "";
    tx.type = tx.amt > 0 ? "ACH Credit" : app ? `${appName(app)} Payment` : "Debit Card Purchase";
    tx.desc = tx.amt > 0 ? `${tag} PAYOUT` : `PAID ${tag}${handle ? `*${handle}` : ".COM"}`;
    tx.site = site[1];
    return tx;
  }
  const kind = TX_KINDS.find(([pattern]) => pattern.test(memo));
  if (tx.amt < 0) {
    const label = kind ? pickBy(kind[2], tx.id) : "POS PURCHASE";
    tx.type = app ? `${appName(app)} Payment` : kind ? kind[1] : "Debit Card Purchase";
    tx.desc = app ? `${capsWord(appName(app)).replace(/ /g, "")} *${label}` : label;
    return tx;
  }
  tx.type = /inherit|estate|\bwill\b/i.test(memo)
    ? "Estate Transfer"
    : /gave me|gift|birthday/i.test(memo)
      ? "Zelle Credit"
      : /sold|sale/i.test(memo)
        ? "ACH Credit"
        : "ACH Deposit";
  tx.desc =
    tx.type === "Estate Transfer"
      ? "ESTATE DISTRIBUTION"
      : tx.type === "Zelle Credit"
        ? "ZELLE FROM FAMILY"
        : tx.type === "ACH Credit"
          ? "SALE PROCEEDS"
          : "DEPOSIT";
  return tx;
}
function txIcon(tx) {
  if (tx.app) {
    const app = PAY_APPS.find((item) => item.id === tx.app);
    if (app) {
      return bankLogo(app.logo, "1f4b3");
    }
  }
  if (tx.site) {
    return `<img src="${socIcon(tx.site)}">`;
  }
  const memo = String(tx.memo || "");
  return `<img src="emoji/${/Payroll/.test(tx.type) ? "1f4bc" : /ATM|Transfer/.test(tx.type) ? "1f3e6" : /Interest/.test(tx.type) ? "1f4c8" : (TX_KINDS.find(([pattern]) => pattern.test(memo)) || [])[3] || (tx.amt > 0 ? "1f4b5" : "1f9fe")}.png" onerror="this.onerror=null;this.src='emoji/${tx.amt > 0 ? "1f4b5" : "1f9fe"}.png'">`;
}
// =================================================================================================
// 9. ACCOUNTS
// =================================================================================================
// Account types with the year each opens (y), a name and a yearly rate function.
const ACCT_TYPES = [
  {
    id: "sav",
    name: "Savings",
    y: 0,
    rate: (year) => (year < 2009 ? 0.02 : year < 2022 ? 0.001 : 0.005),
  },
  {
    id: "mm",
    name: "Money Market",
    y: 0,
    rate: (year) => (year < 2009 ? 0.03 : year < 2022 ? 0.002 : 0.02),
  },
  {
    id: "hys",
    name: "High-Yield Savings",
    y: 2009,
    rate: (year) => (year < 2022 ? 0.012 : 0.042),
  },
];
const accts = () => (state.bankAccts ||= []);
const acctLabel = (id) => {
  if (id === "chk") {
    return `CHECKING **${(state.bankAcct ||= String(rint(1000, 9999)))}`;
  } else if ((found = accts().find((acct) => acct.num === id))) {
    return `${(ACCT_TYPES.find((item) => item.id === found.type) || {}).name.toUpperCase()} **${found.num}`;
  } else {
    return "ACCOUNT";
  }
  var found;
};
const acctBal = (id) =>
  id === "chk" ? state.money : (accts().find((acct) => acct.num === id) || {}).bal || 0;
const sideTx = (acct, amt, type, memo) => {
  const tx = txMeta({
    y: socYear(),
    age: state.age,
    amt: amt,
    memo: memo,
    bank: bankFor(),
    acct: acct,
    type: type,
    desc: memo,
  });
  (state.bankTx ||= []).push(tx);
  state.bankTx = state.bankTx.slice(-300);
};
function acctPts(acct) {
  const now = socYear();
  const hist = [
    ...(acct.hist || [
      {
        y: acct.opened || now,
        bal: 0,
      },
    ]),
  ];
  if (!hist.length || hist[hist.length - 1].bal !== acct.bal) {
    hist.push({
      y: now + 0.5,
      bal: acct.bal,
    });
  }
  let pts = [hist[0].bal];
  for (let i = 1; i < hist.length; i++) {
    const prev = hist[i - 1].bal;
    const cur = hist[i].bal;
    for (let month = 1; month <= 12; month++) {
      pts.push(
        prev > 0 && cur > 0 ? prev * Math.pow(cur / prev, month / 12) : prev + ((cur - prev) * month) / 12,
      );
    }
  }
  if (pts.length < 2) {
    return [acct.bal, acct.bal];
  } else {
    return pts;
  }
}
// =================================================================================================
// 10. SAVINGS
// =================================================================================================
function savingsYearCard(info) {
  const [acct, money, type, rate] = info[0];
  const years = info.slice(1);
  socYear();
  const html =
    window.INVEST && window.INVEST.chart
      ? `<div style="margin:8px -4px 0">${window.INVEST.chart(acctPts(acct), "Balance Growth")}</div>`
      : "";
  bankSound();
  jCard({
    tag: "Bank",
    iconSrc: "emoji/1f4c8.png",
    title: "Interest Earned",
    lead: `Your ${type.name.toLowerCase()} account at ${bankFor()} earned ${usd(money)} in interest this year.${html}`,
    rows: [
      ["Account", acctLabel(acct.num)],
      ["APY", `${(rate * 100).toFixed(2)}%`],
      ["Interest", `+${usd(money)}`],
      ["Balance", usd(acct.bal)],
      ["Earned in All", usd(acct.earned || 0)],
      ...years.map(([row, amount]) => [acctLabel(row.num), `+${usd(amount)} → ${usd(row.bal)}`]),
    ],
    ok: () => {},
  });
}
function savingsInterestYear() {
  const year = socYear();
  const rows = [];
  for (const acct of accts()) {
    const type = ACCT_TYPES.find((kind) => kind.id === acct.type);
    if (!type) {
      continue;
    }
    const interest = acct.bal >= 1 ? Math.round(acct.bal * type.rate(year)) : 0;
    if (interest >= 1) {
      acct.bal += interest;
      acct.earned = (acct.earned || 0) + interest;
      sideTx(
        acct.num,
        interest,
        "Interest Payment",
        `INTEREST PAID ${(type.rate(year) * 100).toFixed(2)}% APY`,
      );
      say(
        `My ${type.name.toLowerCase()} account${acct.trust ? " from my famous family" : ""} earned ${usd(interest)} in interest this year (${(type.rate(year) * 100).toFixed(2)}% APY). It's now ${usd(acct.bal)}.`,
      );
      rows.push([acct, interest, type, type.rate(year)]);
    }
    acct.lastInt = interest;
    (acct.hist ||= [
      {
        y: acct.opened || year - 1,
        bal: 0,
      },
    ]).push({
      y: year,
      bal: acct.bal,
    });
    acct.hist = acct.hist.slice(-60);
  }
  if (rows.length) {
    rows.sort((pair, other) => other[1] - pair[1]);
    queuePopup(() => savingsYearCard(rows));
  }
}
// =================================================================================================
// 11. OPENING ACCOUNTS AND TRANSFERS
// =================================================================================================
function openAcctCard() {
  if (state.age < 13) {
    return notice("Too young", "Your parents handle your money until you're 13.", null, true);
  }
  const year = socYear();
  const types = ACCT_TYPES.filter((type) => year >= type.y);
  socSelCard({
    icon: "emoji/1f3e6.png",
    title: "Open an Account",
    tag: "Bank",
    lead: `Open a new account at ${bankFor()}. It starts empty; move money in with a transfer.`,
    label: "Account:",
    opts: types.map((type) => `${type.name} (${(type.rate(year) * 100).toFixed(2)}% APY)`),
    btn: "Open account",
    onGo: (index) => {
      const pick = types[index];
      const num = String(rint(1000, 9999));
      accts().push({
        type: pick.id,
        num: num,
        bal: 0,
        opened: year,
        hist: [
          {
            y: year,
            bal: 0,
          },
        ],
        earned: 0,
      });
      say(`I opened a ${pick.name.toLowerCase()} account at ${bankFor()}.`);
      notice(
        "Account opened",
        `Your ${pick.name} account ending in ${num} is open. Tap it to deposit money.`,
        () => openAcct(num),
        true,
      );
    },
  });
}
function transferCard() {
  if (!accts().length) {
    return notice(
      "No other accounts",
      "Open a savings or money market account first, then you can move money into it.",
      openBank,
      true,
    );
  }
  const options = accts().flatMap((acct) => [
    ["chk", acct.num],
    [acct.num, "chk"],
  ]);
  socSelCard({
    icon: "emoji/1f3e6.png",
    title: "Transfer Money",
    tag: "Bank",
    lead: "Move money between your accounts.",
    label: "From → To:",
    opts: options.map(([id, num]) => `${acctLabel(id)} → ${acctLabel(num)}`),
    btn: "Next",
    onGo: (index) =>
      setTimeout(() => {
        const [from, to] = options[index];
        moveAcct(from === "chk" ? to : from, from === "chk", openBank);
      }, 60),
  });
}
function moveAcct(num, fromCash, done) {
  const acct = accts().find((item) => item.num === num);
  if (!acct) {
    return;
  }
  const have = fromCash ? state.money : acct.bal;
  if (have < 1) {
    return notice("No money", `${acctLabel(fromCash ? "chk" : num)} is empty.`, done, true);
  }
  moneySlider({
    title: fromCash ? "Deposit" : "Withdraw",
    icon: fromCash ? "emoji/1f3e6.png" : "emoji/1f4b5.png",
    have: have,
    btn: fromCash ? "Deposit" : "Withdraw",
    lead: fromCash
      ? `Move money from checking (${usd(state.money)}) into ${acctLabel(num)}.`
      : `Move money from ${acctLabel(num)} (${usd(acct.bal)}) back to checking.`,
    go: (amount) => {
      txNote = {
        memo: "transfer",
        type: "Funds Transfer",
        desc: `ONLINE TRANSFER ${fromCash ? "TO" : "FROM"} ${acct.type.toUpperCase()} *${num}`,
      };
      if (fromCash) {
        state.money -= amount;
        acct.bal += amount;
      } else {
        acct.bal -= amount;
        state.money += amount;
      }
      sideTx(
        num,
        fromCash ? amount : -amount,
        "Funds Transfer",
        `ONLINE TRANSFER ${fromCash ? "FROM" : "TO"} CHK *${state.bankAcct}`,
      );
      say(
        fromCash
          ? `I put ${usd(amount)} into my ${acctLabel(num).split(" **")[0].toLowerCase()} account.`
          : `I took ${usd(amount)} out of my ${acctLabel(num).split(" **")[0].toLowerCase()} account.`,
      );
      renderStats();
      if (done) {
        done();
      }
    },
  });
}
// =================================================================================================
// 12. TAXES AND ACCOUNT DETAILS
// =================================================================================================
function bankTaxCard() {
  const history = state.taxHistory || [];
  const totalTax = history.reduce((sum, row) => sum + (row.tax || 0), 0);
  const totalGross = history.reduce((sum, row) => sum + (row.gross || 0), 0);
  const last = history[history.length - 1];
  jCard({
    tag: "Bank",
    iconSrc: "emoji/1f9fe.png",
    title: "Taxes",
    close: true,
    lead: history.length
      ? `Taxes taken out of your paychecks over the years.<br><br><b>Recent years</b><br>${history
          .slice(-8)
          .reverse()
          .map(
            (row) =>
              `Age ${row.age} (${row.year}): earned ${usd(row.gross)}, paid ${usd(row.tax)}, kept ${usd(row.net)}`,
          )
          .join("<br>")}`
      : "You haven't paid any taxes yet. Once you have a job, the taxes taken out of each year's pay show up here.",
    rows: [
      ["Total Taxes Paid", usd(totalTax)],
      ["Total Earned", usd(totalGross)],
      ...(totalGross ? [["Average Tax Rate", `${((totalTax / totalGross) * 100).toFixed(1)}%`]] : []),
      ...(last ? [["Last Year", `${usd(last.tax)} on ${usd(last.gross)}`]] : []),
    ],
    choices: state.job ? [["This year's paycheck breakdown", () => setTimeout(taxCard, 60)]] : [],
  });
}
function openAcct(num) {
  const acct = accts().find((item) => item.num === num);
  if (!acct) {
    return openBank();
  }
  const type = ACCT_TYPES.find((kind) => kind.id === acct.type) || ACCT_TYPES[0];
  const year = socYear();
  const rate = type.rate(year);
  const txs = (state.bankTx || []).filter((tx) => tx.acct === num);
  sTitle.textContent = type.name.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openBank;
  const pts = acctPts(acct);
  const html =
    window.INVEST && window.INVEST.chart
      ? `<div style="padding:10px 16px 4px">${window.INVEST.chart(pts, "Balance Growth")}</div>`
      : "";
  sList.innerHTML = `<div class="row">${bankLogo(bankFile(bankFor()))}<div class="t"><b>${acctLabel(num)}</b><span>Available Balance ${usd(acct.bal)} · ${(rate * 100).toFixed(2)}% APY</span></div></div>${html}<div class="row sm"><img src="emoji/1f4c8.png"><div class="t"><b>Interest Earned</b><span>${usd(acct.earned || 0)} in all · ${usd(acct.lastInt || 0)} last year</span></div></div><div class="row sm" id="acIn"><img src="emoji/1f3e6.png"><div class="t"><b>Deposit</b><span>Move money in from checking (${usd(state.money)})</span></div>${DOTS}</div><div class="row sm" id="acOut"><img src="emoji/1f4b5.png"><div class="t"><b>Withdraw</b><span>Move money back to checking</span></div>${DOTS}</div>${activityRow(txs, "acAct")}<div class="row sm" id="acClose"><img src="${socIcon("delete")}"><div class="t"><b>Close Account</b><span>Its balance moves to checking</span></div>${DOTS}</div>`;
  sList.scrollTop = 0;
  const reopen = () => openAcct(num);
  document.getElementById("acIn").onclick = () => {
    play("choice");
    moveAcct(num, true, reopen);
  };
  document.getElementById("acOut").onclick = () => {
    play("choice");
    moveAcct(num, false, reopen);
  };
  document.getElementById("acAct").onclick = () => {
    play("choice");
    activityCard(txs, acctLabel(num));
  };
  document.getElementById("acClose").onclick = () => {
    play("choice");
    closeAcctCard(num);
  };
  screen.classList.add("open");
}
function closeAcctCard(num) {
  const acct = accts().find((item) => item.num === num);
  if (acct) {
    socSelCard({
      icon: "emoji/1f3e6.png",
      title: acctLabel(num),
      tag: "Bank",
      lead: `Close this account? Its ${usd(acct.bal)} moves to your checking account.`,
      btn: "Close account",
      onGo: () => {
        if (acct.bal) {
          txNote = {
            memo: "transfer",
            type: "Funds Transfer",
            desc: `ACCOUNT CLOSURE *${num}`,
          };
          state.money += acct.bal;
        }
        state.bankAccts = accts().filter((other) => other !== acct);
        renderStats();
        say(`I closed my ${acctLabel(num).split(" **")[0].toLowerCase()} account.`);
        notice("Closed", "The account is closed.", openBank, true);
      },
    });
  }
}
// =================================================================================================
// 13. ACTIVITY LIST
// =================================================================================================
const txDate = (tx) => {
  const date = new Date(Date.UTC(tx.y, 0, tx.doy || 1));
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}/${tx.y}`;
};
const activityRow = (parts, id) => {
  return `<div class="row" id="${id}"><img src="emoji/1f9fe.png"><div class="t"><b>Activity <em>(${fmtN(parts.length)})</em></b><span>${parts.length ? "Latest: " + ((entry = txMeta(parts[parts.length - 1])), `${entry.amt > 0 ? "+" : "−"}${usd(Math.abs(entry.amt))} · ${entry.desc || ""}`) : "Paychecks and purchases show up here"}</span></div>${CHEV}</div>`;
  var entry;
};
function activityCard(args, text) {
  args.forEach(txMeta);
  const all = state.bankTx || [];
  const year = socYear();
  const recent = new Set(all.filter((tx) => tx.y === year).slice(-2));
  let sortKey = "date";
  let dir = -1;
  ev.innerHTML = `<style>#ev .txw{position:relative;margin:6px -10px 0;background:#fff;border-radius:8px;color:#1d2433}\n        #ev .txl{max-height:min(58vh,470px);overflow-y:auto;scrollbar-width:none;padding-right:12px}#ev .txl::-webkit-scrollbar{display:none}\n        #ev table.tx{width:100%;border-collapse:collapse;font-size:11.5px;text-align:left;table-layout:fixed}\n        #ev table.tx th{position:sticky;top:0;background:#fff;font-weight:600;color:#333;padding:8px 5px;border-bottom:1px solid #d5dae2;white-space:nowrap;cursor:pointer;font-size:11.5px}\n        #ev table.tx td{padding:9px 5px;border-bottom:1px solid #e6e9ef;vertical-align:top;color:#1d2433}\n        #ev table.tx td small{display:block;color:#6b7280;font-size:10px;margin-top:1px}\n        #ev .tdesc{display:flex;align-items:flex-start;gap:5px}#ev .tdesc img{width:16px;height:16px;object-fit:contain;flex:none;margin-top:1px}\n        #ev .tdesc code{font:600 10.5px/1.3 ui-monospace,Menlo,Consolas,monospace;color:#1d2433;overflow-wrap:anywhere}\n        #ev .tst{font-size:11px}#ev .tst.p{color:#c2410c;font-weight:600}#ev td.ta{text-align:right;font-weight:600;white-space:nowrap}#ev th.ta{text-align:right}\n        #ev td.ta.in{color:#15803d}\n        .phone.dark #ev .txw{background:#1b2638;color:#e8eef6;box-shadow:0 0 0 1px #2c3b55}.phone.dark #ev table.tx th{background:#1b2638;color:#c9d4e2;border-bottom-color:#33435e}\n        .phone.dark #ev table.tx td{color:#e8eef6;border-bottom-color:#2a3850}.phone.dark #ev table.tx td small{color:#8fa1b8}.phone.dark #ev .tdesc code{color:#e8eef6}\n        .phone.dark #ev .tst.p{color:#fb923c}.phone.dark #ev td.ta.in{color:#4ade80}</style>\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Bank</div>\n      <h4><img src="emoji/1f9fe.png" alt=""><span>${text}</span></h4>\n      <div class="txw"><div class="txl"><table class="tx"><colgroup><col style="width:66px"><col style="width:66px"><col><col style="width:78px"></colgroup>\n        <thead><tr><th data-s="date">Date ▾</th><th data-s="status">Status ▾</th><th data-s="type">Transaction ▾</th><th class="ta" data-s="amt">Amount ▾</th></tr></thead><tbody></tbody></table></div></div>`;
  const tbody = ev.querySelector("tbody");
  const redraw = () => {
    const sortValue = (tx) =>
      sortKey === "amt"
        ? tx.amt
        : sortKey === "status"
          ? recent.has(tx)
            ? 0
            : 1
          : sortKey === "type"
            ? tx.type || ""
            : tx.y * 400 + (tx.doy || 0) + all.indexOf(tx) / 100000;
    const sorted = [...args]
      .sort((left, right) => {
        const leftVal = sortValue(left);
        const rightVal = sortValue(right);
        return (leftVal > rightVal ? 1 : leftVal < rightVal ? -1 : 0) * dir;
      })
      .slice(0, 300);
    tbody.innerHTML = sorted.length
      ? sorted
          .map(
            (tx) =>
              `<tr><td>${txDate(tx)}<small>${tx.tm || ""}</small></td><td class="tst${recent.has(tx) ? " p" : ""}">${recent.has(tx) ? "Pending" : "Processed"}</td><td><b style="font-weight:600">${tx.type}</b><div class="tdesc">${txIcon(tx)}<code>${tx.desc}</code></div><small>${acctLabel(tx.acct || "chk")} · ID ${tx.id}</small></td><td class="ta${tx.amt > 0 ? " in" : ""}">${tx.amt > 0 ? "" : "−"}${usd(Math.abs(tx.amt))}</td></tr>`,
          )
          .join("")
      : '<tr><td colspan="4" style="text-align:center;padding:18px">No activity yet. Paychecks and purchases show up here.</td></tr>';
    ev.querySelectorAll("th").forEach(
      (cell) =>
        (cell.textContent =
          cell.textContent.replace(/ [▾▴]$/, "") +
          (cell.dataset.s === sortKey ? (dir < 0 ? " ▾" : " ▴") : " ▾")),
    );
  };
  ev.querySelectorAll("th").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        if (sortKey === button.dataset.s) {
          dir = -dir;
        } else {
          sortKey = button.dataset.s;
          dir = -1;
        }
        redraw();
      }),
  );
  redraw();
  ev.style.overflow = "visible";
  document.getElementById("propX").onclick = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  evWrap.classList.add("open");
  blScroll(ev.querySelector(".txl"), "light")();
}
// =================================================================================================
// 14. LOCKED BANK
// =================================================================================================
const bankSound = () =>
  isOldEra()
    ? play("coins")
    : document.querySelector(".phone").classList.contains("flui")
      ? play("atm")
      : chaChing();
function lockBank(person) {
  if (state.bankLock || state.age >= 18 || state.dead) {
    return false;
  }
  const held =
    Math.max(0, state.money || 0) +
    (state.bankAccts || []).reduce((sum, acct) => sum + Math.max(0, acct.bal || 0), 0);
  state.money = 0;
  (state.bankAccts || []).forEach((acct) => {
    acct.bal = 0;
  });
  const taken = chance(0.35);
  state.bankLock = {
    by: person.first,
    role: person.role || "parent",
    age: state.age,
    held: held,
    taken: taken,
  };
  say(
    `My ${(person.role || "parent").toLowerCase()}, ${person.first}, locked me out of my bank account because of my drug use.`,
  );
  if (taken && held > 0) {
    say(`${person.first} took the ${usd(held)} that was in my account.`);
  }
  renderStats();
  queuePopup(() =>
    notice(
      "Bank locked",
      `${person.first} found out about your drug use and locked you out of your ${bankFor()} account until you're 18.${held > 0 ? (taken ? `<br><br>${person.first} also took all ${usd(held)} out of it. You might never see that money again.` : `<br><br>The ${usd(held)} in it is frozen. You can't touch it.`) : ""}<br><br>Maybe you can talk ${person.role === "Father" ? "him" : "her"} into giving it back by email.`,
      null,
      true,
    ),
  );
  return true;
}
function unlockBank(how) {
  const lock = state.bankLock;
  if (!lock) {
    return 0;
  }
  const payout = lock.taken
    ? how === "convinced"
      ? Math.round(lock.held * (0.3 + Math.random() * 0.7))
      : 0
    : lock.held;
  state.money = (state.money || 0) + payout;
  state.bankLock = null;
  renderStats();
  say(
    how === "eighteen"
      ? `I turned 18 and got access to my bank account back${payout ? ` with ${usd(payout)} in it` : ", but the money was gone"}.`
      : `My ${lock.role.toLowerCase()}, ${lock.by}, unlocked my bank account${payout ? ` and gave back ${usd(payout)}` : ""}.`,
  );
  return payout;
}
function openBankLocked() {
  const lock = state.bankLock;
  sTitle.textContent = "BANK";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  sList.innerHTML = `<div class="row">${bankLogo(bankFile(bankFor()))}<div class="t"><b>${bankFor()}</b><span>Account locked by your ${lock.role.toLowerCase()}</span></div></div><div class="row dis"><img src="emoji/1f512.png"><div class="t"><b>Locked until you're 18</b><span>${lock.by} locked it at age ${lock.age} because of your drug use</span></div></div><div class="row dis"><img src="emoji/1f4b5.png"><div class="t"><b>${lock.taken ? "Money taken" : "Frozen balance"}</b><span>${lock.taken ? `${lock.by} took ${usd(lock.held)} out of it` : `${usd(lock.held)} you can't touch`}</span></div></div><div class="row dis"><img src="emoji/1f4e7.png"><div class="t"><b>Talk to them</b><span>Email ${lock.by} and try to convince ${lock.role === "Father" ? "him" : "her"} to unlock it</span></div></div>`;
  sList.scrollTop = 0;
  screen.classList.add("open");
}
// =================================================================================================
// 15. CASH AND THE ATM
// =================================================================================================
function cashMoveCard(withdraw, onDone) {
  if (state.bankLock) {
    return notice(
      "Account locked",
      `${state.bankLock.by} locked your bank account. You can't ${withdraw ? "withdraw" : "deposit"} anything until you're 18.`,
      null,
      true,
    );
  }
  const bank = bankFor();
  const have = withdraw ? state.money : state.cash || 0;
  if (state.age < 13) {
    return notice("Too young", "Your parents handle your money until you're 13.", null, true);
  } else if (have < (isOldEra() ? 0.01 : 1)) {
    return notice(
      withdraw ? "No money" : "No cash",
      withdraw ? `There's nothing in your ${bank} account to take out.` : "You don't have any cash on you.",
      null,
      true,
    );
  } else {
    moneySlider({
      title: withdraw ? "Withdraw Cash" : "Deposit Cash",
      icon: withdraw ? "emoji/1f4b5.png" : "emoji/1f3e6.png",
      have: have,
      btn: withdraw ? "Withdraw" : "Deposit",
      lead: isOldEra()
        ? withdraw
          ? `Your passbook at ${bank} shows ${usd(state.money)}. How much will you ask the teller for?`
          : `You have ${usd(state.cash || 0)} in coins and notes. How much will you hand the teller?`
        : withdraw
          ? `You have ${usd(state.money)} in ${bank}. How much cash do you want to take out?`
          : `You have ${usd(state.cash || 0)} in cash. How much do you want to put in ${bank}?`,
      go: (amount) => {
        say(
          withdraw
            ? `I withdrew ${usd(amount)} in cash from ${bank}.`
            : `I deposited ${usd(amount)} in cash at ${bank}.`,
        );
        if (withdraw) {
          state.money = cents(state.money - amount);
          state.cash = cents((state.cash || 0) + amount);
        } else {
          state.cash = cents(state.cash - amount);
          state.money = cents(state.money + amount);
        }
        renderStats();
        if (onDone) {
          onDone();
        }
      },
    });
    return;
  }
}
function moneySlider({ title: title, icon: icon, lead: lead, have: have, btn: btn, go: onPick }) {
  const toAmount = (value) =>
    isOldEra()
      ? value >= 1000
        ? cents(have)
        : Math.max(0.01, cents(have * Math.pow(value / 1000, 2.6)))
      : value >= 1000
        ? Math.round(have)
        : Math.max(1, Math.round(have * Math.pow(value / 1000, 2.6)));
  ev.innerHTML = `<style>#ev .atm-rng{-webkit-appearance:none;appearance:none;width:100%;height:30px;background:transparent;margin:6px 0 2px;cursor:pointer}\n        #ev .atm-rng::-webkit-slider-runnable-track{height:3px;background:#8a8f99;border-radius:2px}#ev .atm-rng::-moz-range-track{height:3px;background:#8a8f99;border-radius:2px}\n        #ev .atm-rng::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-11.5px;border:none;background:url(newlife/slider-thumb.png) center/contain no-repeat}\n        #ev .atm-rng::-moz-range-thumb{width:26px;height:26px;border:none;background:url(newlife/slider-thumb.png) center/contain no-repeat}\n        #ev .atm-amt{font-size:26px;font-weight:900;text-align:center;margin:4px 0 0;color:#1f5481}.phone.dark #ev .atm-amt{color:#fff}</style>\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Bank</div>\n      <h4><img src="${icon}" alt=""><span>${title}</span></h4>\n      <div class="lead">${lead}</div>\n      <div class="atm-amt" id="atmAmt"></div><input class="atm-rng" id="atmRng" type="range" min="1" max="1000" value="450">\n      <button class="jm-apply ev-btn" id="socGo">${btn}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  const range = document.getElementById("atmRng");
  const readout = document.getElementById("atmAmt");
  const update = () => {
    readout.textContent = usd(toAmount(+range.value));
  };
  range.oninput = update;
  update();
  document.getElementById("propX").onclick = close;
  document.getElementById("socGo").onclick = () => {
    const amount = toAmount(+range.value);
    close();
    screen.classList.remove("open");
    bankSound();
    onPick(amount);
  };
  evWrap.classList.add("open");
}
document.getElementById("ageBtn").addEventListener("click", () =>
  setTimeout(() => {
    const lock = state.bankLock;
    if (
      lock &&
      !state.dead &&
      ((state.money || 0) > 0 && ((lock.held += state.money), (state.money = 0), renderStats()),
      state.age >= 18)
    ) {
      const back = unlockBank("eighteen");
      queuePopup(() =>
        notice(
          "Bank unlocked",
          `You're 18 now. ${lock.by} can't keep you locked out anymore.${back ? `<br><br>${usd(back)} is back in your account.` : `<br><br>The money ${lock.by} took is gone.`}`,
          null,
          true,
        ),
      );
    }
  }, 0),
);
{
  const moneyEl = document.querySelector(".phone > .profile .money");
  if (moneyEl) {
    moneyEl.style.cursor = "pointer";
    moneyEl.addEventListener("click", (evt) => {
      evt.stopPropagation();
      if (!state.dead) {
        play("choice");
        jCard({
          tag: "Bank",
          iconSrc: "emoji/1f3e6.png",
          title: bankFor(),
          close: true,
          lead: `<b>Bank Balance:</b> ${usd(state.money)}<br><b>Cash:</b> ${usd(state.cash || 0)}`,
          choices: [
            ["Withdraw Cash", () => setTimeout(() => cashMoveCard(true), 60)],
            ["Deposit Cash", () => setTimeout(() => cashMoveCard(false), 60)],
          ],
        });
      }
    });
  }
}
// =================================================================================================
// 16. BANK APPLICATION
// =================================================================================================
function openBankApply() {
  const year = socYear();
  const banks = BANKS.filter((row) => row[1] <= year && (!row[2] || year <= row[2]));
  const young = state.age < 13;
  const custodial = state.bankOpen === "custodial";
  sTitle.textContent = "BANK";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = custodial ? openBank : openAssets;
  sList.innerHTML = `<div class="row dis"><img src="emoji/1f3e6.png"><div class="t"><b>${custodial ? `Custodial account at ${bankFor()}` : "No bank account"}</b><span>${young ? "Your parents handle your money until you're 13" : custodial ? "Your parents opened this for you. Apply to open an account of your own." : "Apply at a bank to open your first checking account"}</span></div></div><div class="sec">Apply at a Bank</div>${banks.map((row) => `<div class="row${young ? " dis" : ""}" data-apply="${row[0]}">${bankLogo(row[3])}<div class="t"><b>${row[0]}</b><span>${young ? "Available at 13" : "Open a checking account"}</span></div>${young ? "" : DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-apply]").forEach(
    (button) =>
      (button.onclick = () => {
        const bankName = button.dataset.apply;
        if (state.age < 13) {
          return notice(
            "Too young",
            "You can apply for a bank account when you turn 13. Until then, your parents handle your money.",
            null,
            true,
          );
        }
        play("choice");
        const mails = state.emails || [];
        const minor = state.age < 18;
        const hasParent = (state.parents || []).some((parent) => !parent.dead);
        socSelCard({
          icon: "emoji/1f3e6.png",
          title: bankName,
          tag: "Bank",
          lead: `Apply for a checking account at ${bankName}?${minor ? "<br><br>You're under 18, so a parent has to co-sign." : ""}`,
          label: "Email for your account:",
          opts: mails.length ? mails.map((mail) => mail.addr) : ["No email (add one in Assets → Email)"],
          btn: "Submit application",
          onGo: (index) => {
            let odds = minor ? (hasParent ? 0.92 : 0.3) : 0.93;
            if ((state.record || 0) >= 2) {
              odds -= 0.25;
            }
            if (state.bankHack) {
              odds -= 0.15;
            }
            if (!chance(odds)) {
              say(`${bankName} denied my bank account application.`);
              return notice(
                "Application denied",
                minor && !hasParent
                  ? `${bankName} needs a parent or guardian to co-sign for anyone under 18.`
                  : `${bankName} denied your application. You can try a different bank.`,
                openBankApply,
                true,
              );
            }
            state.bankOpen = true;
            state.bank = bankName;
            state.bankAcct = String(rint(1000, 9999));
            state.bankEmail = mails[index] ? mails[index].addr : null;
            state.bankOpenedAt = state.age;
            bankMailTo(
              bankName,
              `Welcome to ${bankName}`,
              `Your checking account ending in ${state.bankAcct} is open. Your balance of ${usd(state.money)} is ready to use.`,
              bankAddr(),
              true,
            );
            say(`I opened my first bank account at ${bankName}${minor ? " with my parent co-signing" : ""}.`);
            notice(
              "Account opened",
              `Your ${bankName} checking account is open.${state.bankEmail ? `<br><br>Bank emails will go to ${state.bankEmail}.` : ""}`,
              openBank,
              true,
            );
          },
        });
      }),
  );
  screen.classList.add("open");
}
