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
  FL_I18N.L("MONEY_AND_CHALLENGE"),
  FL_I18N.L("KID_EVENTS_DANCE"),
  FL_I18N.L("MONEY_AND_EDUCATIONAL"),
  FL_I18N.L("KID_EVENTS_GAMING"),
  "How-To",
  FL_I18N.L("KID_EVENTS_MUSIC"),
  FL_I18N.L("KID_EVENTS_PRANK"),
  FL_I18N.L("MONEY_AND_REACTION"),
  FL_I18N.L("MONEY_AND_UNBOXING"),
  FL_I18N.L("MONEY_AND_VLOG"),
];
const SOCIALS = [
  ["facebook", FL_I18N.L("EMAIL_POOL_FACEBOOK"), "friends", "post", [FL_I18N.L("MONEY_AND_STATUS_UPDATE"), FL_I18N.L("MONEY_AND_PHOTO"), FL_I18N.L("MONEY_AND_MEME"), FL_I18N.L("MONEY_AND_LIFE_EVENT"), FL_I18N.L("MONEY_AND_RANT")], 13],
  [
    "instagram",
    FL_I18N.L("EMAIL_POOL_INSTAGRAM"),
    "followers",
    "photo",
    [FL_I18N.L("MONEY_AND_SELFIE"), FL_I18N.L("SPEND_EVENTS_FOOD"), FL_I18N.L("SPEND_EVENTS_TRAVEL"), FL_I18N.L("KID_EVENTS_PET"), FL_I18N.L("SPEND_EVENTS_FASHION"), FL_I18N.L("MONEY_AND_MEME")],
    13,
  ],
  ["onlyfans", "OnlyFans", "subscribers", "post", [FL_I18N.L("MONEY_AND_PHOTO"), FL_I18N.L("MONEY_AND_VIDEO"), FL_I18N.L("MONEY_AND_LIVESTREAM")], 18],
  ["tiktok", "TikTok", "followers", "video", VIDEO_KINDS, 13],
  ["twitch", FL_I18N.L("MONEY_AND_TWITCH"), "followers", "stream", [FL_I18N.L("KID_EVENTS_GAMING"), FL_I18N.L("MONEY_AND_JUST_CHATTING"), FL_I18N.L("KID_EVENTS_MUSIC"), "IRL"], 13],
  ["twitter", FL_I18N.L("EMAIL_POOL_TWITTER"), "followers", "tweet", [FL_I18N.L("MONEY_AND_OPINION"), FL_I18N.L("MONEY_AND_JOKE"), FL_I18N.L("MONEY_AND_MEME"), FL_I18N.L("MONEY_AND_NEWS"), FL_I18N.L("MONEY_AND_RANT")], 13],
  ["soundcloud", "SoundCloud", "followers", "track", ["Hip-Hop", FL_I18N.L("RELATIONSHIPS_AND_POP"), FL_I18N.L("RELATIONSHIPS_AND_ROCK"), "EDM", "Lo-fi"], 13],
  ["youtube", "YouTube", "subscribers", "video", VIDEO_KINDS, 13],
  ["snapchat", FL_I18N.L("EMAIL_POOL_SNAPCHAT"), "friends", "snap", [FL_I18N.L("MONEY_AND_SELFIE"), FL_I18N.L("MONEY_AND_STORY"), FL_I18N.L("SPEND_EVENTS_FOOD"), FL_I18N.L("KID_EVENTS_PET"), FL_I18N.L("MONEY_AND_FUNNY_FILTER")], 13],
  ["reddit", FL_I18N.L("MONEY_AND_REDDIT"), "followers", "post", [FL_I18N.L("MONEY_AND_MEME"), FL_I18N.L("MONEY_AND_QUESTION"), FL_I18N.L("MONEY_AND_HOT_TAKE"), FL_I18N.L("MONEY_AND_STORY"), FL_I18N.L("MONEY_AND_SHOWER_THOUGHT")], 13],
  [
    "pinterest",
    FL_I18N.L("EMAIL_POOL_PINTEREST"),
    "followers",
    "pin",
    [FL_I18N.L("MONEY_AND_RECIPE"), "DIY", FL_I18N.L("MONEY_AND_OUTFIT"), FL_I18N.L("MONEY_AND_HOME_DECOR"), FL_I18N.L("MONEY_AND_WEDDING_IDEA")],
    13,
  ],
  [
    "linkedin",
    "LinkedIn",
    "connections",
    "post",
    [FL_I18N.L("MONEY_AND_CAREER_UPDATE"), FL_I18N.L("MONEY_AND_HUMBLEBRAG"), FL_I18N.L("MONEY_AND_HIRING_POST"), FL_I18N.L("MONEY_AND_MOTIVATIONAL_STORY"), FL_I18N.L("MONEY_AND_INDUSTRY_NEWS")],
    16,
  ],
  ["threads", FL_I18N.L("EMAIL_POOL_THREADS"), "followers", "thread", [FL_I18N.L("MONEY_AND_OPINION"), FL_I18N.L("MONEY_AND_JOKE"), FL_I18N.L("MONEY_AND_HOT_TAKE"), FL_I18N.L("MONEY_AND_LIFE_UPDATE"), FL_I18N.L("MONEY_AND_MEME")], 13],
  [
    "discord",
    FL_I18N.L("EMAIL_POOL_DISCORD"),
    FL_I18N.L("MONEY_AND_FRIEND_REQUESTS"),
    "message",
    [FL_I18N.L("MONEY_AND_ANNOUNCEMENT"), FL_I18N.L("MONEY_AND_MEME"), FL_I18N.L("MONEY_AND_GAMING_CLIP"), FL_I18N.L("MONEY_AND_EVENT"), FL_I18N.L("MONEY_AND_POLL")],
    13,
  ],
  ["kick", FL_I18N.L("MONEY_AND_KICK"), "followers", "stream", [FL_I18N.L("KID_EVENTS_GAMING"), FL_I18N.L("MONEY_AND_JUST_CHATTING"), "IRL", FL_I18N.L("KID_EVENTS_MUSIC")], 18],
  ["bluesky", FL_I18N.L("MONEY_AND_BLUESKY"), "followers", "post", [FL_I18N.L("MONEY_AND_OPINION"), FL_I18N.L("MONEY_AND_JOKE"), FL_I18N.L("KID_EVENTS_ART"), FL_I18N.L("MONEY_AND_NEWS"), FL_I18N.L("MONEY_AND_RANT")], 13],
  ["tumblr", FL_I18N.L("MONEY_AND_TUMBLR"), "followers", "post", [FL_I18N.L("MONEY_AND_FAN_ART"), FL_I18N.L("MONEY_AND_AESTHETIC"), FL_I18N.L("MONEY_AND_POETRY"), FL_I18N.L("MONEY_AND_MEME"), FL_I18N.L("MONEY_AND_RANT")], 13],
  [
    "bereal",
    "BeReal",
    "friends",
    "BeReal",
    [FL_I18N.L("MONEY_AND_MORNING"), FL_I18N.L("MONEY_AND_AT_WORK"), FL_I18N.L("MONEY_AND_AT_SCHOOL"), FL_I18N.L("MONEY_AND_OUT_WITH_FRIENDS"), FL_I18N.L("MONEY_AND_LATE")],
    13,
  ],
  [
    "patreon",
    FL_I18N.L("MONEY_AND_PATREON"),
    "patrons",
    "post",
    [FL_I18N.L("MONEY_AND_EXCLUSIVE_VIDEO"), FL_I18N.L("MONEY_AND_BEHIND_THE_SCENES"), FL_I18N.L("MONEY_AND_TUTORIAL"), FL_I18N.L("MONEY_AND_EARLY_ACCESS"), "Q&A"],
    18,
  ],
  ["telegram", FL_I18N.L("MONEY_AND_TELEGRAM"), "subscribers", "message", [FL_I18N.L("MONEY_AND_NEWS"), FL_I18N.L("MONEY_AND_MEME"), FL_I18N.L("MONEY_AND_TIPS"), FL_I18N.L("MONEY_AND_VOICE_NOTE"), FL_I18N.L("MONEY_AND_POLL")], 13],
  [
    "runescape",
    "RuneScape",
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "roblox",
    FL_I18N.L("EMAIL_POOL_ROBLOX"),
    "followers",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "clubpenguin",
    FL_I18N.L("MONEY_AND_CLUB_PENGUIN"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "habbo",
    FL_I18N.L("MONEY_AND_HABBO"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "neopets",
    FL_I18N.L("MONEY_AND_NEOPETS"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "webkinz",
    FL_I18N.L("EMAIL_POOL_WEBKINZ"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "minecraft",
    FL_I18N.L("EMAIL_POOL_MINECRAFT"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "steam",
    FL_I18N.L("EMAIL_POOL_STEAM"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "xboxlive",
    FL_I18N.L("MONEY_AND_XBOX_LIVE"),
    "followers",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "psn",
    FL_I18N.L("MONEY_AND_PLAYSTATION_NETWORK"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "miniclip",
    FL_I18N.L("MONEY_AND_MINICLIP"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "poptropica",
    FL_I18N.L("MONEY_AND_POPTROPICA"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "moshimonsters",
    FL_I18N.L("MONEY_AND_MOSHI_MONSTERS"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "toontown",
    FL_I18N.L("MONEY_AND_TOONTOWN_ONLINE"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "maplestory",
    "MapleStory",
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "wow",
    FL_I18N.L("MONEY_AND_WORLD_OF_WARCRAFT"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "battlenet",
    "Battle.net",
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "wizard101",
    "Wizard101",
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "animaljam",
    FL_I18N.L("MONEY_AND_ANIMAL_JAM"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "leagueoflegends",
    FL_I18N.L("MONEY_AND_LEAGUE_OF_LEGENDS"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "xfire",
    FL_I18N.L("MONEY_AND_XFIRE"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "gaiaonline",
    FL_I18N.L("MONEY_AND_GAIA_ONLINE"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "secondlife",
    FL_I18N.L("MONEY_AND_SECOND_LIFE"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  [
    "stardoll",
    FL_I18N.L("MONEY_AND_STARDOLL"),
    "friends",
    "post",
    [FL_I18N.L("MONEY_AND_GAMEPLAY_CLIP"), FL_I18N.L("NAME_FAMILY_SCREENSHOT"), FL_I18N.L("MONEY_AND_TRADE_OFFER"), FL_I18N.L("MONEY_AND_ACHIEVEMENT"), FL_I18N.L("MONEY_AND_GUIDE")],
    8,
  ],
  ["myspace", "MySpace", "friends", "post", [FL_I18N.L("MONEY_AND_STATUS_2"), FL_I18N.L("MONEY_AND_PHOTO"), FL_I18N.L("MONEY_AND_TOP_8_UPDATE"), FL_I18N.L("MONEY_AND_SONG"), FL_I18N.L("MONEY_AND_BULLETIN")], 13],
  ["vine", FL_I18N.L("EMAIL_POOL_VINE"), "followers", "vine", [FL_I18N.L("RELATIONSHIPS_AND_COMEDY"), FL_I18N.L("KID_EVENTS_DANCE"), FL_I18N.L("KID_EVENTS_PRANK"), FL_I18N.L("MONEY_AND_LOOP"), FL_I18N.L("KID_EVENTS_MUSIC")], 13],
  ["bebo", FL_I18N.L("MONEY_AND_BEBO"), "friends", "post", [FL_I18N.L("MONEY_AND_STATUS_2"), FL_I18N.L("MONEY_AND_PHOTO"), FL_I18N.L("MONEY_AND_QUIZ"), FL_I18N.L("MONEY_AND_SKIN")], 13],
  ["friendster", FL_I18N.L("MONEY_AND_FRIENDSTER"), "friends", "post", [FL_I18N.L("MONEY_AND_STATUS_2"), FL_I18N.L("MONEY_AND_PHOTO"), FL_I18N.L("MONEY_AND_TESTIMONIAL")], 13],
  ["xanga", FL_I18N.L("EMAIL_POOL_XANGA"), "subscribers", FL_I18N.L("MONEY_AND_BLOG_POST"), [FL_I18N.L("MONEY_AND_RANT"), FL_I18N.L("MONEY_AND_POEM"), FL_I18N.L("MONEY_AND_DIARY"), FL_I18N.L("MONEY_AND_SONG_LYRICS")], 13],
  ["googleplus", "Google+", "followers", "post", [FL_I18N.L("MONEY_AND_STATUS_2"), FL_I18N.L("MONEY_AND_PHOTO"), FL_I18N.L("MONEY_AND_HANGOUT"), FL_I18N.L("MONEY_AND_LINK")], 13],
  ["orkut", FL_I18N.L("MONEY_AND_ORKUT"), "friends", "scrap", [FL_I18N.L("HOUSING_CARS_SCRAP"), FL_I18N.L("MONEY_AND_PHOTO"), FL_I18N.L("MONEY_AND_TESTIMONIAL")], 13],
  ["periscope", FL_I18N.L("MONEY_AND_PERISCOPE"), "followers", "broadcast", [FL_I18N.L("MONEY_AND_LIVE"), "Q&A", FL_I18N.L("SPEND_EVENTS_CONCERT"), "IRL"], 13],
  ["path", FL_I18N.L("MONEY_AND_PATH"), "friends", "moment", [FL_I18N.L("MONEY_AND_MOMENT"), FL_I18N.L("MONEY_AND_PHOTO"), "Check-in"], 13],
  ["yikyak", FL_I18N.L("MONEY_AND_YIK_YAK"), "followers", "yak", [FL_I18N.L("MONEY_AND_JOKE"), FL_I18N.L("MONEY_AND_CONFESSION"), FL_I18N.L("MONEY_AND_CAMPUS_NEWS")], 13],
  ["flickr", FL_I18N.L("MONEY_AND_FLICKR"), "followers", "photo", [FL_I18N.L("MONEY_AND_LANDSCAPE"), FL_I18N.L("MONEY_AND_PORTRAIT"), FL_I18N.L("SPEND_EVENTS_STREET"), FL_I18N.L("KID_EVENTS_PET")], 13],
  ["musically", "Musical.ly", "fans", "musical.ly", [FL_I18N.L("MONEY_AND_LIP_SYNC"), FL_I18N.L("KID_EVENTS_DANCE"), FL_I18N.L("RELATIONSHIPS_AND_COMEDY")], 13],
  ["netflix", FL_I18N.L("EMAIL_POOL_NETFLIX"), "profiles", "review", [FL_I18N.L("MONEY_AND_REVIEW")], 18],
  ["hulu", FL_I18N.L("MONEY_AND_HULU"), "profiles", "review", [FL_I18N.L("MONEY_AND_REVIEW")], 18],
  ["disneyplus", "Disney+", "profiles", "review", [FL_I18N.L("MONEY_AND_REVIEW")], 18],
];
const NON_SOCIAL = new Set(["netflix", "hulu", "disneyplus"]);
const notSocial = (soc) => NON_SOCIAL.has(socBase(soc));
const SOC_GAMES = [
  FL_I18N.L("MONEY_AND_SOLITAIRE"),
  FL_I18N.L("EMAIL_POOL_MINECRAFT"),
  FL_I18N.L("EMAIL_POOL_FORTNITE"),
  "NaBlooLife",
  FL_I18N.L("MONEY_AND_TETRIS"),
  FL_I18N.L("MONEY_AND_AMONG_US"),
  FL_I18N.L("EMAIL_POOL_ROBLOX"),
  "Pac-Man",
  FL_I18N.L("MONEY_AND_MARIO_KART"),
  "chess",
];
const SOC_TAIL = {
  BitLife: () => FL_I18N.L("MONEY_AND_OF_YOU_PLAYING_NABLOOLIFE_MINDLESSLY"),
  Gaming: () => FL_I18N.L("MONEY_AND_OF_YOU_PLAYING", { PICK_R: pickR(SOC_GAMES) }),
  "How-To": () =>
    FL_I18N.L("MONEY_AND_SHOWING_HOW_TO", { PICK_R: pickR([FL_I18N.L("MONEY_AND_TIE_A_TIE"), FL_I18N.L("MONEY_AND_FOLD_A_FITTED_SHEET"), FL_I18N.L("MONEY_AND_MAKE_PANCAKES"), FL_I18N.L("MONEY_AND_CHANGE_A_TIRE"), FL_I18N.L("MONEY_AND_GROW_A_BEARD"), FL_I18N.L("MONEY_AND_COOK_RICE")]) }),
  Challenge: () =>
    FL_I18N.L("MONEY_AND_OF_YOU_DOING_THE_CHALLENGE", { PICK_R: pickR([FL_I18N.L("MONEY_AND_ICE_BUCKET"), "cinnamon", FL_I18N.L("MONEY_AND_ONE_CHIP"), "mannequin", FL_I18N.L("MONEY_AND_BOTTLE_FLIP")]) }),
  Dance: () => FL_I18N.L("MONEY_AND_OF_YOU_DANCING_TO", { PICK_R: pickR([FL_I18N.L("MONEY_AND_A_VIRAL_SONG"), FL_I18N.L("MONEY_AND_THE_MACARENA"), FL_I18N.L("MONEY_AND_DISCO_MUSIC"), FL_I18N.L("MONEY_AND_A_K_POP_HIT")]) }),
  Educational: () =>
    ` about ${pickR([FL_I18N.L("MONEY_AND_BLACK_HOLES"), FL_I18N.L("MONEY_AND_THE_ROMAN_EMPIRE"), "taxes", "dinosaurs", "budgeting"])}`,
  Music: () => FL_I18N.L("MONEY_AND_OF_YOU_SINGING_AN_ORIGINAL"),
  Prank: () => FL_I18N.L("MONEY_AND_OF_YOU_PRANKING", { PICK_R: pickR([FL_I18N.L("MONEY_AND_YOUR_NEIGHBOR"), "a stranger", FL_I18N.L("MONEY_AND_YOUR_MOM"), FL_I18N.L("MONEY_AND_YOUR_BEST_FRIEND")]) }),
  Reaction: () =>
    FL_I18N.L("MONEY_AND_OF_YOU_REACTING_TO", { PICK_R: pickR([FL_I18N.L("MONEY_AND_A_MOVIE_TRAILER"), FL_I18N.L("MONEY_AND_OLD_MEMES"), FL_I18N.L("MONEY_AND_A_MUSIC_VIDEO"), FL_I18N.L("MONEY_AND_YOUR_BABY_PHOTOS")]) }),
  Unboxing: () =>
    FL_I18N.L("MONEY_AND_OF_YOU_UNBOXING", { PICK_R: pickR([FL_I18N.L("MONEY_AND_A_NEW_PHONE"), FL_I18N.L("MONEY_AND_A_MYSTERY_BOX"), "sneakers", FL_I18N.L("MONEY_AND_A_GAMING_CONSOLE")]) }),
  Vlog: () => FL_I18N.L("MONEY_AND_ABOUT_YOUR_DAY"),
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
  [FL_I18N.L("MONEY_AND_LOTION"), 0.15],
  [FL_I18N.L("MONEY_AND_ENERGY_DRINKS"), 0.3],
  [FL_I18N.L("MONEY_AND_A_MOBILE_GAME"), 0.35],
  [FL_I18N.L("MONEY_AND_PROTEIN_POWDER"), 0.2],
  [FL_I18N.L("MONEY_AND_TEETH_WHITENING_STRIPS"), 0.3],
  [FL_I18N.L("MONEY_AND_A_VPN"), 0.25],
  [FL_I18N.L("MONEY_AND_SUNGLASSES"), 0.1],
  [FL_I18N.L("MONEY_AND_MEAL_KITS"), 0.2],
  [FL_I18N.L("MONEY_AND_A_MATTRESS"), 0.15],
  [FL_I18N.L("MONEY_AND_HAIR_GUMMIES"), 0.5],
  [FL_I18N.L("MONEY_AND_SNEAKERS"), 0.1],
  [FL_I18N.L("MONEY_AND_A_DATING_APP"), 0.35],
  [FL_I18N.L("MONEY_AND_HEADPHONES"), 0.1],
  [FL_I18N.L("MONEY_AND_SKINCARE"), 0.15],
  [FL_I18N.L("MONEY_AND_A_BUDGETING_APP"), 0.2],
  [FL_I18N.L("MONEY_AND_PHONE_CASES"), 0.15],
  [FL_I18N.L("MONEY_AND_HOT_SAUCE"), 0.1],
  [FL_I18N.L("MONEY_AND_VITAMINS"), 0.25],
  [FL_I18N.L("MONEY_AND_A_CRYPTO_COIN"), 0.8],
  [FL_I18N.L("MONEY_AND_DETOX_TEA"), 0.7],
  [FL_I18N.L("MONEY_AND_A_GAMBLING_APP"), 0.75],
  [FL_I18N.L("MONEY_AND_VAPE_PENS"), 0.7],
  [FL_I18N.L("MONEY_AND_A_GET_RICH_QUICK_COURSE"), 0.85],
  [FL_I18N.L("MONEY_AND_FAKE_DESIGNER_BAGS"), 0.65],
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
    return [row[0], row[1], FL_I18N.L("MONEY_AND_PENDING_FRIENDS"), ...row.slice(3)];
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
  tag = FL_I18N.L("MONEY_AND_SOCIAL"),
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
  social: FL_I18N.L("MONEY_AND_SOCIAL_MEDIA"),
  gaming: FL_I18N.L("MONEY_AND_GAMING_PLATFORMS"),
  subs: FL_I18N.L("MONEY_AND_SUBSCRIPTIONS"),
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
    return oldEraNo(cat === "gaming" ? "gaming" : cat === "subs" ? "streaming" : FL_I18N.L("MONEY_AND_SOCIAL_MEDIA_2"));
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
      return `<div class="row dis" data-soc="${id}"><img src="${socIcon(socBase(id))}"><div class="t"><b>${row} <em>@${showHandle(id)}</em></b><span><img src="emoji/1f512.png" alt="" style="width:14px;height:14px;vertical-align:-2px;margin-right:4px">${FL_I18N.L("MONEY_AND_LOCKED_YOU_LOST_ACCESS_TO", { ESC_ATTR: escAttr(acct.email) })}</span></div></div>`;
    } else {
      return `<div class="row${socEnded(id) ? " dis" : ""}" data-soc="${id}"><img src="${acct.verified && !acct.banned ? verifyIcon(id) : socIcon(socBase(id))}"><div class="t"><b>${row} <em>@${showHandle(id)}</em></b><span>${acct.stranger ? FL_I18N.L("MONEY_AND_S_ACCOUNT", { STRANGER: acct.stranger }) : ""}${socEnded(id) ? FL_I18N.L("MONEY_AND_SHUT_DOWN_IN", { SOC_END: SOC_END[socBase(id)] }) : acct.banned ? FL_I18N.L("MONEY_AND_ACCOUNT", { REPLACE: disabledTxt(id).replace("Disabled", "disabled") }) : socBase(id) === "discord" ? "" : notSocial(id) ? subStatus(id) : `${fmtN(acct.subs)} ${unit}`}</span></div>${CHEV}</div>`;
    }
  };
  const podcastRow = SOCIAL_OFF.has("podcast")
    ? `<div class="row dis" data-soc="podcast"><img src="social/podcast.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_PODCAST")}</b><span>${FL_I18N.L("MONEY_AND_START_YOUR_OWN_PODCAST")}</span></div></div>`
    : `<div class="row" data-soc="podcast"><img src="social/podcast.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_PODCAST")}</b><span>${FL_I18N.L("MONEY_AND_START_YOUR_OWN_PODCAST")}</span></div>${DOTS}</div>`;
  const ids = [...SOCIALS.map((row) => row[0]), "podcast"]
    .filter((id) => socCat(id) === socialCat)
    .sort((id, group) =>
      (id === "podcast" ? FL_I18N.L("MONEY_AND_PODCAST") : socOf(id)[1]).localeCompare(
        group === "podcast" ? FL_I18N.L("MONEY_AND_PODCAST") : socOf(group)[1],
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
        ? `<div class="row dis" data-soc="market"><img src="emoji/1f6d2.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_USERNAME_MARKET")}</b></div></div>`
        : `<div class="row" data-soc="market"><img src="emoji/1f6d2.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_USERNAME_MARKET")}</b><span>${FL_I18N.L("MONEY_AND_BUY_RARE_USERNAMES_WITH_CRYPTO")}</span></div>${CHEV}</div>`
      : "";
  const sold = (state.soldAccts || [])
    .map((acct, index) => [acct, index])
    .filter(([item]) => socOf(item.key) && socCat(socBase(item.key)) === socialCat)
    .map(
      ([entry, index]) =>
        `<div class="row" data-sold="${index}"><img src="${socIcon(socBase(entry.key))}" style="filter:grayscale(1);opacity:.5"><div class="t"><b>${socOf(entry.key)[1]} <em>@${escAttr(entry.h)}</em></b><span><img src="emoji/1f501.png" alt="" style="width:14px;height:14px;vertical-align:-2px;margin-right:4px">${FL_I18N.L("MONEY_AND_UNAVAILABLE_TAP_TO_TRY_TO")}</span></div>${CHEV}</div>`,
    )
    .join("");
  sList.innerHTML = `${marketOpen + withAccts.flatMap((id) => acctsOf(id).map(rowFor)).join("") + sold}<div class="sec">${socialCat === "subs" ? FL_I18N.L("MONEY_AND_AVAILABLE") : socialCat === "gaming" ? FL_I18N.L("MONEY_AND_PLATFORMS") : FL_I18N.L("MONEY_AND_INACTIVE_CHANNELS")}</div>${available
    .map((id) =>
      id === "podcast"
        ? podcastRow
        : ((siteId) => acctsOf(siteId).some((key) => !state.social[key].stranger))(id) && socLive(id)
          ? `<div class="row" data-newacct="${id}"><img src="${socIcon(id)}"><div class="t"><b>${socOf(id)[1]}</b><span>${FL_I18N.L("MONEY_AND_SIGN_UP_FOR_ANOTHER_ACCOUNT", { SOC_OF: socOf(id)[1] })}</span></div>${DOTS}</div>`
          : (([siteId, label, unit]) => {
              const acct = state.social[siteId];
              if (!acct && !socLive(siteId)) {
                return `<div class="row dis" data-soc="${siteId}"><img src="${socIcon(socBase(siteId))}"><div class="t"><b>${label}</b>${socEnded(siteId) ? `<span>${FL_I18N.L("MONEY_AND_SHUT_DOWN_IN", { SOC_END: SOC_END[siteId] })}</span>` : ""}</div></div>`;
              }
              if (SOCIAL_OFF.has(siteId)) {
                return `<div class="row dis" data-soc="${siteId}"><img src="${socIcon(socBase(siteId))}"><div class="t"><b>${label}</b><span>${FL_I18N.L("MONEY_AND_SIGN_UP_FOR", { LABEL: label })}</span></div></div>`;
              }
              const minAge = (socOf(siteId) || [])[5] || 0;
              if (!acct && state.age < minAge) {
                return `<div class="row dis" data-soc="${siteId}"><img src="${socIcon(socBase(siteId))}"><div class="t"><b>${label}</b></div></div>`;
              } else {
                return `<div class="row" data-soc="${siteId}"><img src="${acct && acct.verified && !acct.banned ? verifyIcon(siteId) : socIcon(siteId)}"><div class="t"><b>${label}</b><span>${acct ? (acct.banned ? FL_I18N.L("MONEY_AND_ACCOUNT_DISABLED") : `${fmtN(acct.subs)} ${unit}`) : FL_I18N.L("MONEY_AND_SIGN_UP_FOR", { LABEL: label })}</span></div>${acct ? CHEV : DOTS}</div>`;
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
            FL_I18N.L("JOBS_AND_TOO_YOUNG"),
            FL_I18N.L("MONEY_AND_YOU_MUST_BE_AT_LEAST", { NEED_AGE: needAge, SOC_OF: socOf(site)[1] }),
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
            return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG"), FL_I18N.L("MONEY_AND_YOU_MUST_BE_AT_LEAST_2"), null, true);
          } else {
            return openNameMarket();
          }
        }
        if (SOCIAL_OFF.has(site)) {
          return notice(
            FL_I18N.L("JOBS_AND_ERROR"),
            FL_I18N.L("MONEY_AND_IS_NOT_AVAILABLE_RIGHT_NOW", { VALUE: site === "podcast" ? "Podcast" : socOf(site)[1] }),
            null,
            true,
          );
        }
        if (site !== "podcast" && !state.social[site] && !socLive(site)) {
          if (socEnded(site)) {
            return notice(FL_I18N.L("MONEY_AND_SHUT_DOWN"), FL_I18N.L("MONEY_AND_SHUT_DOWN_IN_2", { SOC_OF: socOf(site)[1], SOC_END: SOC_END[site] }), null, true);
          } else {
            return notice(
              FL_I18N.L("AVATAR_AND_NOT_INVENTED_YET"),
              FL_I18N.L("MONEY_AND_DOESN_T_EXIST_UNTIL", { SOC_OF: socOf(site)[1], SOC_LAUNCH: SOC_LAUNCH[site] }),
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
            tag: FL_I18N.L("MONEY_AND_SOCIAL"),
            iconSrc: socIcon(socBase(site)),
            title: FL_I18N.L("MONEY_AND_LOCKED_OUT"),
            close: true,
            lead: FL_I18N.L("MONEY_AND_YOU_LOST_ACCESS_TO_THE", { EMAIL: state.social[site].email, SOC_OF: socOf(site)[1] }),
            choices: [
              [FL_I18N.L("MONEY_AND_MAKE_A_NEW_ACCOUNT"), () => setTimeout(() => socialExtraAccount(site), 60)],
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
              FL_I18N.L("JOBS_AND_TOO_YOUNG"),
              FL_I18N.L("MONEY_AND_YOU_MUST_BE_AT_LEAST", { NEED_AGE: needAge, SOC_OF: socOf(site)[1] }),
              null,
              true,
            );
          }
        }
        const [, info, , , , row] = socOf(site);
        socSelCard({
          icon: `${socIcon(socBase(site))}`,
          title: info,
          lead: FL_I18N.L("MONEY_AND_SIGN_UP_FOR_ACCOUNT_TODAY", { VALUE: /^[AEIOU]/.test(info) ? "an" : "a", INFO: info }),
          btn: FL_I18N.L("MONEY_AND_SIGN_UP_FOR_2", { INFO: info }),
          onGo: () => {
            if (state.age < row) {
              return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG"), FL_I18N.L("MONEY_AND_YOU_MUST_BE_AT_LEAST_3", { ROW: row, INFO: info }), null, true);
            }
            pickEmail(info, (email) =>
              signUpWithPw(site, info, email, () =>
                notice(
                  FL_I18N.L("MONEY_AND_BUILDING_A_COMMUNITY"),
                  FL_I18N.L("MONEY_AND_YOU_SIGNED_UP_FOR_ACCOUNT", { VALUE: /^[AEIOU]/.test(info) ? "an" : "a", INFO: info, EMAIL: email }),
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
    name: FL_I18N.L("EMAIL_POOL_HOTMAIL"),
    year: 1996,
    min: 1,
  },
  yahoo: {
    name: FL_I18N.L("MONEY_AND_YAHOO_MAIL"),
    year: 1997,
    min: 4,
  },
  gmail: {
    name: FL_I18N.L("RELATIONSHIPS_AND_GMAIL"),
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
  provider === "hotmail" && socYear() >= 2013 ? FL_I18N.L("MONEY_AND_OUTLOOK") : EMAIL_PROV[provider].name;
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
      ? [FL_I18N.L("MONEY_AND_WASHINGTON_MUTUAL"), FL_I18N.L("MONEY_AND_WACHOVIA"), FL_I18N.L("MONEY_AND_BANK_OF_AMERICA"), FL_I18N.L("MONEY_AND_CHASE"), FL_I18N.L("MONEY_AND_WELLS_FARGO"), FL_I18N.L("MONEY_AND_CITIBANK")]
      : year < 2015
        ? [FL_I18N.L("MONEY_AND_BANK_OF_AMERICA"), FL_I18N.L("MONEY_AND_CHASE"), FL_I18N.L("MONEY_AND_WELLS_FARGO"), FL_I18N.L("MONEY_AND_CITIBANK"), "PNC", FL_I18N.L("MONEY_AND_CAPITAL_ONE")]
        : [
            FL_I18N.L("MONEY_AND_BANK_OF_AMERICA"),
            FL_I18N.L("MONEY_AND_CHASE"),
            FL_I18N.L("MONEY_AND_WELLS_FARGO"),
            FL_I18N.L("MONEY_AND_CAPITAL_ONE"),
            FL_I18N.L("MONEY_AND_CHIME"),
            FL_I18N.L("MONEY_AND_ALLY_BANK"),
            ...(year >= 2018 ? ["SoFi"] : []),
          ]
    : [FL_I18N.L("MONEY_AND_HSBC"), FL_I18N.L("MONEY_AND_BARCLAYS"), FL_I18N.L("MONEY_AND_SANTANDER"), FL_I18N.L("MONEY_AND_BNP_PARIBAS"), FL_I18N.L("MONEY_AND_DEUTSCHE_BANK"), "ING", FL_I18N.L("MONEY_AND_CITIBANK")];
  return (state.bank ||= pickR(names));
}
const BANK_FATE = {
  "Washington Mutual": [FL_I18N.L("MONEY_AND_CHASE"), 2008],
  Wachovia: [FL_I18N.L("MONEY_AND_WELLS_FARGO"), 2008],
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
    memo: FL_I18N.L("MONEY_AND_BANK_TRANSFER_FROM", { TO: to || `${uname(chance(0.5) ? "m" : "f")} ${ulast(state.country)}` }),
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
        tx.pay = String(state.job.emp || state.job.c || state.job.t || FL_I18N.L("MONEY_AND_EMPLOYER"));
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
          FL_I18N.L("MONEY_AND_DEPOSIT_RECEIVED", { USD: usd(amount) }),
          `${FL_I18N.L("MONEY_AND_A_DEPOSIT_OF_WAS_MADE", { USD: usd(amount), ACCT_NO: acctNo })}<br><b>${FL_I18N.L("MONEY_AND_DETAILS")}</b> ${tx.desc}<br><b>${FL_I18N.L("MONEY_AND_BALANCE")}</b> ${usd(state.money)}`,
          bankAddr(),
          true,
        );
      } else {
        bankMailTo(
          bank,
          FL_I18N.L("MONEY_AND_RECEIPT_PAYMENT", { USD: usd(-amount) }),
          `${FL_I18N.L("MONEY_AND_A_PAYMENT_OF_WAS_MADE", { USD: usd(-amount), ACCT_NO: acctNo })}<br><b>${FL_I18N.L("MONEY_AND_FOR")}</b> ${tx.desc}<br><b>${FL_I18N.L("MONEY_AND_BALANCE")}</b> ${usd(state.money)}<br><b>${FL_I18N.L("MONEY_AND_REF")}</b> ${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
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
    FL_I18N.L("MONEY_AND_WELCOME_TO", { FATE: fate[0] }),
    FL_I18N.L("MONEY_AND_IS_NOW_PART_OF_YOUR", { BANK_NAME: bankName, FATE: fate[0] }),
    bankAddr(),
  );
  say(FL_I18N.L("MONEY_AND_MY_BANK_WAS_TAKEN_OVER", { BANK_NAME: bankName, FATE: fate[0] }));
}
// =================================================================================================
// 7. BANKS, PAY APPS AND LOGOS
// =================================================================================================
// Banks as [name, first year, last year or none] rows.
const BANKS = [
  [FL_I18N.L("MONEY_AND_CHASE"), 1955, 0, "chase"],
  [FL_I18N.L("MONEY_AND_BANK_OF_AMERICA"), 1904, 0, "bankofamerica"],
  [FL_I18N.L("MONEY_AND_WELLS_FARGO"), 1852, 0, "wellsfargo"],
  [FL_I18N.L("MONEY_AND_CITIBANK"), 1812, 0, "citibank"],
  [FL_I18N.L("MONEY_AND_WASHINGTON_MUTUAL"), 1889, 2008, "wamu"],
  [FL_I18N.L("MONEY_AND_WACHOVIA"), 1879, 2008, "wachovia"],
  [FL_I18N.L("MONEY_AND_CAPITAL_ONE"), 1994, 0, "capitalone"],
  ["PNC", 1983, 0, "pnc"],
  [FL_I18N.L("MONEY_AND_U_S_BANK"), 1997, 0, "usbank"],
  [FL_I18N.L("MONEY_AND_TD_BANK"), 2008, 0, "tdbank"],
  [FL_I18N.L("MONEY_AND_NAVY_FEDERAL"), 1933, 0, "navyfederal"],
  [FL_I18N.L("MONEY_AND_DISCOVER_BANK"), 1986, 0, "discover"],
  [FL_I18N.L("MONEY_AND_ALLY_BANK"), 2009, 0, "ally"],
  [FL_I18N.L("MONEY_AND_CHIME"), 2013, 0, "chime"],
  ["SoFi", 2018, 0, "sofi"],
  [FL_I18N.L("MONEY_AND_HSBC"), 1865, 0, "hsbc"],
  [FL_I18N.L("MONEY_AND_BARCLAYS"), 1896, 0, "barclays"],
  [FL_I18N.L("MONEY_AND_SANTANDER"), 1857, 0, "santander"],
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
    name: FL_I18N.L("EMAIL_POOL_VENMO"),
    y: 2009,
    age: 18,
    logo: "venmo",
  },
  {
    id: "googlepay",
    name: FL_I18N.L("MONEY_AND_GOOGLE_PAY"),
    y: 2011,
    age: 13,
    logo: "googlepay",
    old: [FL_I18N.L("MONEY_AND_GOOGLE_WALLET"), 2018],
  },
  {
    id: "cashapp",
    name: FL_I18N.L("MONEY_AND_CASH_APP"),
    y: 2013,
    age: 13,
    logo: "cashapp",
    old: [FL_I18N.L("MONEY_AND_SQUARE_CASH"), 2018],
  },
  {
    id: "applepay",
    name: FL_I18N.L("MONEY_AND_APPLE_PAY"),
    y: 2014,
    age: 13,
    logo: "applepay",
  },
  {
    id: "samsungpay",
    name: FL_I18N.L("MONEY_AND_SAMSUNG_PAY"),
    y: 2015,
    age: 13,
    logo: "samsungpay",
  },
  {
    id: "zelle",
    name: FL_I18N.L("MONEY_AND_ZELLE"),
    y: 2017,
    age: 18,
    logo: "zelle",
  },
  {
    id: "applecash",
    name: FL_I18N.L("MONEY_AND_APPLE_CASH"),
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
    FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE"),
    [FL_I18N.L("MONEY_AND_KAY_JEWELERS"), FL_I18N.L("MONEY_AND_ZALES"), FL_I18N.L("MONEY_AND_TIFFANY_CO"), FL_I18N.L("MONEY_AND_JARED")],
    "1f48d",
  ],
  [
    /\bpets?\b|dog|\bcat\b|puppy|kitten|adopt|hamster|parrot|horse|vet\b/i,
    FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE"),
    [FL_I18N.L("MONEY_AND_PETSMART"), FL_I18N.L("MONEY_AND_PETCO"), FL_I18N.L("MONEY_AND_PET_SUPPLIES_PLUS")],
    "1f43e",
  ],
  [
    /\bcar\b|truck|motorcycle|vehicle|dealership|mechanic/i,
    FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE"),
    [FL_I18N.L("MONEY_AND_CARMAX"), FL_I18N.L("MONEY_AND_AUTONATION"), FL_I18N.L("MONEY_AND_AUTO_DEALER")],
    "1f697",
  ],
  [/mortgage|house|home|property|landlord/i, FL_I18N.L("MONEY_AND_ACH_DEBIT"), [FL_I18N.L("MONEY_AND_MORTGAGE_PMT"), FL_I18N.L("MONEY_AND_HOME_LOAN_PMT")], "1f3e0"],
  [/rent|apartment/i, FL_I18N.L("MONEY_AND_ACH_DEBIT"), [FL_I18N.L("MONEY_AND_RENT_PAYMENT")], "1f3e0"],
  [
    /hospital|doctor|surgery|dentist|therapy|medic|pharma/i,
    FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE"),
    [FL_I18N.L("MONEY_AND_MEDICAL_CENTER"), FL_I18N.L("MONEY_AND_CVS_PHARMACY"), FL_I18N.L("MONEY_AND_WALGREENS")],
    "1f3e5",
  ],
  [
    /divorce|lawyer|court|sued|lawsuit|\bfine\b|bail|police|ticket/i,
    FL_I18N.L("MONEY_AND_ACH_DEBIT"),
    [FL_I18N.L("MONEY_AND_LAW_OFFICES"), FL_I18N.L("MONEY_AND_COUNTY_COURT_FEES")],
    "2696-fe0f",
  ],
  [
    /casino|\bbet\b|gambl|lottery|slot|poker|blackjack/i,
    FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE"),
    [FL_I18N.L("MONEY_AND_CASINO"), FL_I18N.L("MONEY_AND_STATE_LOTTERY")],
    "1f3b0",
  ],
  [/school|college|tuition|university|class/i, FL_I18N.L("MONEY_AND_ACH_DEBIT"), [FL_I18N.L("MONEY_AND_TUITION_PMT"), FL_I18N.L("MONEY_AND_STUDENT_ACCT")], "1f393"],
  [
    /vacation|trip|flight|hotel|cruise/i,
    FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE"),
    [FL_I18N.L("MONEY_AND_EXPEDIA"), FL_I18N.L("MONEY_AND_DELTA_AIR_LINES"), FL_I18N.L("MONEY_AND_MARRIOTT")],
    "2708-fe0f",
  ],
  [
    /food|pizza|burger|restaurant|dinner|lunch|meal/i,
    FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE"),
    [FL_I18N.L("MONEY_AND_RESTAURANT"), FL_I18N.L("MONEY_AND_DOORDASH")],
    "1f354",
  ],
  [/crypto|bitcoin|ethereum/i, FL_I18N.L("MONEY_AND_ACH_DEBIT"), [FL_I18N.L("MONEY_AND_COINBASE")], "1f4b0"],
  [/stock|invest|shares|fund/i, FL_I18N.L("MONEY_AND_FUNDS_TRANSFER"), [FL_I18N.L("MONEY_AND_BROKERAGE_TRANSFER")], "1f4c8"],
  [/gift|birthday|present/i, FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE"), [FL_I18N.L("MONEY_AND_GIFT_SHOP"), FL_I18N.L("MONEY_AND_AMAZON")], "1f381"],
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
    tx.desc = FL_I18N.L("MONEY_AND_WIRE_FROM", { CAPS_WORD: capsWord(memo.replace(/^Bank transfer from /, "")) });
    return tx;
  }
  if (tx.pay) {
    tx.type = "Payroll";
    tx.desc = FL_I18N.L("MONEY_AND_DIRECT_DEP_PAYROLL", { SLICE: capsWord(tx.pay).slice(0, 18) });
    return tx;
  }
  if (/withdrew .*cash/i.test(memo)) {
    tx.type = "ATM Withdrawal";
    tx.desc = FL_I18N.L("MONEY_AND_ATM_WITHDRAWAL") + (tx.id % 10000);
    return tx;
  }
  if (/deposited .*cash/i.test(memo)) {
    tx.type = "ATM Deposit";
    tx.desc = FL_I18N.L("MONEY_AND_ATM_CASH_DEPOSIT") + (tx.id % 10000);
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
    tx.type = tx.amt > 0 ? FL_I18N.L("MONEY_AND_ACH_CREDIT") : app ? FL_I18N.L("MONEY_AND_PAYMENT", { APP_NAME: appName(app) }) : FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE");
    tx.desc = tx.amt > 0 ? FL_I18N.L("MONEY_AND_PAYOUT", { TAG: tag }) : FL_I18N.L("MONEY_AND_PAID", { TAG: tag, VALUE: handle ? `*${handle}` : ".COM" });
    tx.site = site[1];
    return tx;
  }
  const kind = TX_KINDS.find(([pattern]) => pattern.test(memo));
  if (tx.amt < 0) {
    const label = kind ? pickBy(kind[2], tx.id) : FL_I18N.L("MONEY_AND_POS_PURCHASE");
    tx.type = app ? FL_I18N.L("MONEY_AND_PAYMENT", { APP_NAME: appName(app) }) : kind ? kind[1] : FL_I18N.L("MONEY_AND_DEBIT_CARD_PURCHASE");
    tx.desc = app ? `${capsWord(appName(app)).replace(/ /g, "")} *${label}` : label;
    return tx;
  }
  tx.type = /inherit|estate|\bwill\b/i.test(memo)
    ? FL_I18N.L("MONEY_AND_ESTATE_TRANSFER")
    : /gave me|gift|birthday/i.test(memo)
      ? FL_I18N.L("MONEY_AND_ZELLE_CREDIT")
      : /sold|sale/i.test(memo)
        ? FL_I18N.L("MONEY_AND_ACH_CREDIT")
        : FL_I18N.L("MONEY_AND_ACH_DEPOSIT");
  tx.desc =
    tx.type === "Estate Transfer"
      ? FL_I18N.L("MONEY_AND_ESTATE_DISTRIBUTION")
      : tx.type === "Zelle Credit"
        ? FL_I18N.L("MONEY_AND_ZELLE_FROM_FAMILY")
        : tx.type === "ACH Credit"
          ? FL_I18N.L("MONEY_AND_SALE_PROCEEDS")
          : FL_I18N.L("MONEY_AND_DEPOSIT");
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
    name: FL_I18N.L("SETUP_AND_SAVINGS"),
    y: 0,
    rate: (year) => (year < 2009 ? 0.02 : year < 2022 ? 0.001 : 0.005),
  },
  {
    id: "mm",
    name: FL_I18N.L("MONEY_AND_MONEY_MARKET"),
    y: 0,
    rate: (year) => (year < 2009 ? 0.03 : year < 2022 ? 0.002 : 0.02),
  },
  {
    id: "hys",
    name: FL_I18N.L("MONEY_AND_HIGH_YIELD_SAVINGS"),
    y: 2009,
    rate: (year) => (year < 2022 ? 0.012 : 0.042),
  },
];
const accts = () => (state.bankAccts ||= []);
const acctLabel = (id) => {
  if (id === "chk") {
    return FL_I18N.L("MONEY_AND_CHECKING", { VALUE: state.bankAcct ||= String(rint(1000, 9999)) });
  } else if ((found = accts().find((acct) => acct.num === id))) {
    return `${(ACCT_TYPES.find((item) => item.id === found.type) || {}).name.toUpperCase()} **${found.num}`;
  } else {
    return FL_I18N.L("MONEY_AND_ACCOUNT_2");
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
      ? `<div style="margin:8px -4px 0">${window.INVEST.chart(acctPts(acct), FL_I18N.L("MONEY_AND_BALANCE_GROWTH"))}</div>`
      : "";
  bankSound();
  jCard({
    tag: FL_I18N.L("JOBS_BANK"),
    iconSrc: "emoji/1f4c8.png",
    title: FL_I18N.L("MONEY_AND_INTEREST_EARNED"),
    lead: FL_I18N.L("MONEY_AND_YOUR_ACCOUNT_AT_EARNED_IN", { TO_LOWER_CASE: type.name.toLowerCase(), BANK_FOR: bankFor(), USD: usd(money), HTML: html }),
    rows: [
      [FL_I18N.L("MONEY_AND_ACCOUNT_3"), acctLabel(acct.num)],
      ["APY", `${(rate * 100).toFixed(2)}%`],
      [FL_I18N.L("MONEY_AND_INTEREST"), `+${usd(money)}`],
      [FL_I18N.L("MONEY_AND_BALANCE_2"), usd(acct.bal)],
      [FL_I18N.L("MONEY_AND_EARNED_IN_ALL"), usd(acct.earned || 0)],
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
        FL_I18N.L("MONEY_AND_INTEREST_PAYMENT"),
        FL_I18N.L("MONEY_AND_INTEREST_PAID_APY", { TO_FIXED: (type.rate(year) * 100).toFixed(2) }),
      );
      say(
        FL_I18N.L("MONEY_AND_MY_ACCOUNT_EARNED_IN_INTEREST", { TO_LOWER_CASE: type.name.toLowerCase(), VALUE: acct.trust ? " from my famous family" : "", USD: usd(interest), TO_FIXED: (type.rate(year) * 100).toFixed(2), USD_2: usd(acct.bal) }),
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
    return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG_2"), FL_I18N.L("MONEY_AND_YOUR_PARENTS_HANDLE_YOUR_MONEY"), null, true);
  }
  const year = socYear();
  const types = ACCT_TYPES.filter((type) => year >= type.y);
  socSelCard({
    icon: "emoji/1f3e6.png",
    title: FL_I18N.L("MONEY_AND_OPEN_AN_ACCOUNT"),
    tag: FL_I18N.L("JOBS_BANK"),
    lead: `Open a new account at ${bankFor()}. It starts empty; move money in with a transfer.`,
    label: FL_I18N.L("MONEY_AND_ACCOUNT_4"),
    opts: types.map((type) => FL_I18N.L("MONEY_AND_APY", { NAME: type.name, TO_FIXED: (type.rate(year) * 100).toFixed(2) })),
    btn: FL_I18N.L("MONEY_AND_OPEN_ACCOUNT"),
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
      say(FL_I18N.L("MONEY_AND_I_OPENED_A_ACCOUNT_AT", { TO_LOWER_CASE: pick.name.toLowerCase(), BANK_FOR: bankFor() }));
      notice(
        FL_I18N.L("MONEY_AND_ACCOUNT_OPENED"),
        FL_I18N.L("MONEY_AND_YOUR_ACCOUNT_ENDING_IN_IS", { NAME: pick.name, NUM: num }),
        () => openAcct(num),
        true,
      );
    },
  });
}
function transferCard() {
  if (!accts().length) {
    return notice(
      FL_I18N.L("MONEY_AND_NO_OTHER_ACCOUNTS"),
      FL_I18N.L("MONEY_AND_OPEN_A_SAVINGS_OR_MONEY"),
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
    title: FL_I18N.L("MONEY_AND_TRANSFER_MONEY"),
    tag: FL_I18N.L("JOBS_BANK"),
    lead: FL_I18N.L("MONEY_AND_MOVE_MONEY_BETWEEN_YOUR_ACCOUNTS"),
    label: FL_I18N.L("MONEY_AND_FROM_TO"),
    opts: options.map(([id, num]) => `${acctLabel(id)} → ${acctLabel(num)}`),
    btn: FL_I18N.L("MONEY_AND_NEXT"),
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
    return notice(FL_I18N.L("MONEY_AND_NO_MONEY"), FL_I18N.L("MONEY_AND_IS_EMPTY", { ACCT_LABEL: acctLabel(fromCash ? "chk" : num) }), done, true);
  }
  moneySlider({
    title: fromCash ? FL_I18N.L("MONEY_AND_DEPOSIT_2") : FL_I18N.L("MILEV_DELTA_WITHDRAW"),
    icon: fromCash ? "emoji/1f3e6.png" : "emoji/1f4b5.png",
    have: have,
    btn: fromCash ? FL_I18N.L("MONEY_AND_DEPOSIT_2") : FL_I18N.L("MILEV_DELTA_WITHDRAW"),
    lead: fromCash
      ? FL_I18N.L("MONEY_AND_MOVE_MONEY_FROM_CHECKING_INTO", { USD: usd(state.money), ACCT_LABEL: acctLabel(num) })
      : FL_I18N.L("MONEY_AND_MOVE_MONEY_FROM_BACK_TO", { ACCT_LABEL: acctLabel(num), USD: usd(acct.bal) }),
    go: (amount) => {
      txNote = {
        memo: "transfer",
        type: FL_I18N.L("MONEY_AND_FUNDS_TRANSFER"),
        desc: FL_I18N.L("MONEY_AND_ONLINE_TRANSFER", { VALUE: fromCash ? "TO" : "FROM", TO_UPPER_CASE: acct.type.toUpperCase(), NUM: num }),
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
        FL_I18N.L("MONEY_AND_FUNDS_TRANSFER"),
        FL_I18N.L("MONEY_AND_ONLINE_TRANSFER_CHK", { VALUE: fromCash ? "FROM" : "TO", BANK_ACCT: state.bankAcct }),
      );
      say(
        fromCash
          ? FL_I18N.L("MONEY_AND_I_PUT_INTO_MY_ACCOUNT", { USD: usd(amount), TO_LOWER_CASE: acctLabel(num).split(" **")[0].toLowerCase() })
          : FL_I18N.L("MONEY_AND_I_TOOK_OUT_OF_MY", { USD: usd(amount), TO_LOWER_CASE: acctLabel(num).split(" **")[0].toLowerCase() }),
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
    tag: FL_I18N.L("JOBS_BANK"),
    iconSrc: "emoji/1f9fe.png",
    title: FL_I18N.L("SPEND_EVENTS_TAXES"),
    close: true,
    lead: history.length
      ? `${FL_I18N.L("MONEY_AND_TAXES_TAKEN_OUT_OF_YOUR")}<br><br><b>${FL_I18N.L("MONEY_AND_RECENT_YEARS")}</b><br>${history
          .slice(-8)
          .reverse()
          .map(
            (row) =>
              FL_I18N.L("MONEY_AND_AGE_EARNED_PAID_KEPT", { AGE: row.age, YEAR: row.year, USD: usd(row.gross), USD_2: usd(row.tax), USD_3: usd(row.net) }),
          )
          .join("<br>")}`
      : FL_I18N.L("MONEY_AND_YOU_HAVEN_T_PAID_ANY"),
    rows: [
      [FL_I18N.L("MONEY_AND_TOTAL_TAXES_PAID"), usd(totalTax)],
      [FL_I18N.L("MONEY_AND_TOTAL_EARNED"), usd(totalGross)],
      ...(totalGross ? [[FL_I18N.L("MONEY_AND_AVERAGE_TAX_RATE"), `${((totalTax / totalGross) * 100).toFixed(1)}%`]] : []),
      ...(last ? [[FL_I18N.L("MONEY_AND_LAST_YEAR"), `${usd(last.tax)} on ${usd(last.gross)}`]] : []),
    ],
    choices: state.job ? [[FL_I18N.L("MONEY_AND_THIS_YEAR_S_PAYCHECK_BREAKDOWN"), () => setTimeout(taxCard, 60)]] : [],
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
      ? `<div style="padding:10px 16px 4px">${window.INVEST.chart(pts, FL_I18N.L("MONEY_AND_BALANCE_GROWTH"))}</div>`
      : "";
  sList.innerHTML = `<div class="row">${bankLogo(bankFile(bankFor()))}<div class="t"><b>${acctLabel(num)}</b><span>${FL_I18N.L("MONEY_AND_AVAILABLE_BALANCE_APY", { USD: usd(acct.bal), TO_FIXED: (rate * 100).toFixed(2) })}</span></div></div>${html}<div class="row sm"><img src="emoji/1f4c8.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_INTEREST_EARNED")}</b><span>${FL_I18N.L("MONEY_AND_IN_ALL_LAST_YEAR", { USD: usd(acct.earned || 0), USD_2: usd(acct.lastInt || 0) })}</span></div></div><div class="row sm" id="acIn"><img src="emoji/1f3e6.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_DEPOSIT_2")}</b><span>${FL_I18N.L("MONEY_AND_MOVE_MONEY_IN_FROM_CHECKING", { USD: usd(state.money) })}</span></div>${DOTS}</div><div class="row sm" id="acOut"><img src="emoji/1f4b5.png"><div class="t"><b>${FL_I18N.L("MILEV_DELTA_WITHDRAW")}</b><span>${FL_I18N.L("MONEY_AND_MOVE_MONEY_BACK_TO_CHECKING")}</span></div>${DOTS}</div>${activityRow(txs, "acAct")}<div class="row sm" id="acClose"><img src="${socIcon("delete")}"><div class="t"><b>${FL_I18N.L("MONEY_AND_CLOSE_ACCOUNT_2")}</b><span>${FL_I18N.L("MONEY_AND_ITS_BALANCE_MOVES_TO_CHECKING")}</span></div>${DOTS}</div>`;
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
      tag: FL_I18N.L("JOBS_BANK"),
      lead: FL_I18N.L("MONEY_AND_CLOSE_THIS_ACCOUNT_ITS_MOVES", { USD: usd(acct.bal) }),
      btn: FL_I18N.L("MONEY_AND_CLOSE_ACCOUNT"),
      onGo: () => {
        if (acct.bal) {
          txNote = {
            memo: "transfer",
            type: FL_I18N.L("MONEY_AND_FUNDS_TRANSFER"),
            desc: FL_I18N.L("MONEY_AND_ACCOUNT_CLOSURE", { NUM: num }),
          };
          state.money += acct.bal;
        }
        state.bankAccts = accts().filter((other) => other !== acct);
        renderStats();
        say(FL_I18N.L("MONEY_AND_I_CLOSED_MY_ACCOUNT", { TO_LOWER_CASE: acctLabel(num).split(" **")[0].toLowerCase() }));
        notice(FL_I18N.L("MONEY_AND_CLOSED"), FL_I18N.L("MONEY_AND_THE_ACCOUNT_IS_CLOSED"), openBank, true);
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
  return `<div class="row" id="${id}"><img src="emoji/1f9fe.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_ACTIVITY")} <em>(${fmtN(parts.length)})</em></b><span>${parts.length ? FL_I18N.L("MONEY_AND_LATEST") + ((entry = txMeta(parts[parts.length - 1])), `${entry.amt > 0 ? "+" : "−"}${usd(Math.abs(entry.amt))} · ${entry.desc || ""}`) : FL_I18N.L("MONEY_AND_PAYCHECKS_AND_PURCHASES_SHOW_UP")}</span></div>${CHEV}</div>`;
  var entry;
};
function activityCard(args, text) {
  args.forEach(txMeta);
  const all = state.bankTx || [];
  const year = socYear();
  const recent = new Set(all.filter((tx) => tx.y === year).slice(-2));
  let sortKey = "date";
  let dir = -1;
  ev.innerHTML = `<style>#ev .txw{position:relative;margin:6px -10px 0;background:#fff;border-radius:8px;color:#1d2433}
        #ev .txl{max-height:min(58vh,470px);overflow-y:auto;scrollbar-width:none;padding-right:12px}#ev .txl::-webkit-scrollbar{display:none}
        #ev table.tx{width:100%;border-collapse:collapse;font-size:11.5px;text-align:left;table-layout:fixed}
        #ev table.tx th{position:sticky;top:0;background:#fff;font-weight:600;color:#333;padding:8px 5px;border-bottom:1px solid #d5dae2;white-space:nowrap;cursor:pointer;font-size:11.5px}
        #ev table.tx td{padding:9px 5px;border-bottom:1px solid #e6e9ef;vertical-align:top;color:#1d2433}
        #ev table.tx td small{display:block;color:#6b7280;font-size:10px;margin-top:1px}
        #ev .tdesc{display:flex;align-items:flex-start;gap:5px}#ev .tdesc img{width:16px;height:16px;object-fit:contain;flex:none;margin-top:1px}
        #ev .tdesc code{font:600 10.5px/1.3 ui-monospace,Menlo,Consolas,monospace;color:#1d2433;overflow-wrap:anywhere}
        #ev .tst{font-size:11px}#ev .tst.p{color:#c2410c;font-weight:600}#ev td.ta{text-align:right;font-weight:600;white-space:nowrap}#ev th.ta{text-align:right}
        #ev td.ta.in{color:#15803d}
        .phone.dark #ev .txw{background:#1b2638;color:#e8eef6;box-shadow:0 0 0 1px #2c3b55}.phone.dark #ev table.tx th{background:#1b2638;color:#c9d4e2;border-bottom-color:#33435e}
        .phone.dark #ev table.tx td{color:#e8eef6;border-bottom-color:#2a3850}.phone.dark #ev table.tx td small{color:#8fa1b8}.phone.dark #ev .tdesc code{color:#e8eef6}
        .phone.dark #ev .tst.p{color:#fb923c}.phone.dark #ev td.ta.in{color:#4ade80}</style>
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("JOBS_BANK")}</div>
      <h4><img src="emoji/1f9fe.png" alt=""><span>${text}</span></h4>
      <div class="txw"><div class="txl"><table class="tx"><colgroup><col style="width:66px"><col style="width:66px"><col><col style="width:78px"></colgroup>
        <thead><tr><th data-s="date">${FL_I18N.L("MONEY_AND_DATE")}</th><th data-s="status">${FL_I18N.L("MONEY_AND_STATUS")}</th><th data-s="type">${FL_I18N.L("MONEY_AND_TRANSACTION")}</th><th class="ta" data-s="amt">${FL_I18N.L("MONEY_AND_AMOUNT")}</th></tr></thead><tbody></tbody></table></div></div>`;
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
              `<tr><td>${txDate(tx)}<small>${tx.tm || ""}</small></td><td class="tst${recent.has(tx) ? " p" : ""}">${recent.has(tx) ? FL_I18N.L("MONEY_AND_PENDING") : FL_I18N.L("MONEY_AND_PROCESSED")}</td><td><b style="font-weight:600">${tx.type}</b><div class="tdesc">${txIcon(tx)}<code>${tx.desc}</code></div><small>${acctLabel(tx.acct || "chk")} · ID ${tx.id}</small></td><td class="ta${tx.amt > 0 ? " in" : ""}">${tx.amt > 0 ? "" : "−"}${usd(Math.abs(tx.amt))}</td></tr>`,
          )
          .join("")
      : `<tr><td colspan="4" style="text-align:center;padding:18px">${FL_I18N.L("MONEY_AND_NO_ACTIVITY_YET_PAYCHECKS_AND")}</td></tr>`;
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
    FL_I18N.L("MONEY_AND_MY_LOCKED_ME_OUT_OF", { TO_LOWER_CASE: (person.role || "parent").toLowerCase(), FIRST: person.first }),
  );
  if (taken && held > 0) {
    say(FL_I18N.L("MONEY_AND_TOOK_THE_THAT_WAS_IN", { FIRST: person.first, USD: usd(held) }));
  }
  renderStats();
  queuePopup(() =>
    notice(
      FL_I18N.L("MONEY_AND_BANK_LOCKED"),
      `${FL_I18N.L("MONEY_AND_FOUND_OUT_ABOUT_YOUR_DRUG", { FIRST: person.first, BANK_FOR: bankFor(), VALUE: held > 0 ? (taken ? `<br><br>${FL_I18N.L("MONEY_AND_ALSO_TOOK_ALL_OUT_OF", { FIRST: person.first, USD: usd(held) })}` : `<br><br>${FL_I18N.L("MONEY_AND_THE_IN_IT_IS_FROZEN", { USD: usd(held) })}`) : "" })}<br><br>${FL_I18N.L("MONEY_AND_MAYBE_YOU_CAN_TALK_INTO", { VALUE: person.role === "Father" ? "him" : "her" })}`,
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
      ? FL_I18N.L("MONEY_AND_I_TURNED_18_AND_GOT", { VALUE: payout ? ` with ${usd(payout)} in it` : FL_I18N.L("MONEY_AND_BUT_THE_MONEY_WAS_GONE") })
      : FL_I18N.L("MONEY_AND_MY_UNLOCKED_MY_BANK_ACCOUNT", { TO_LOWER_CASE: lock.role.toLowerCase(), BY: lock.by, VALUE: payout ? ` and gave back ${usd(payout)}` : "" }),
  );
  return payout;
}
function openBankLocked() {
  const lock = state.bankLock;
  sTitle.textContent = FL_I18N.L("MONEY_AND_BANK");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  sList.innerHTML = `<div class="row">${bankLogo(bankFile(bankFor()))}<div class="t"><b>${bankFor()}</b><span>${FL_I18N.L("MONEY_AND_ACCOUNT_LOCKED_BY_YOUR", { TO_LOWER_CASE: lock.role.toLowerCase() })}</span></div></div><div class="row dis"><img src="emoji/1f512.png"><div class="t"><b>${FL_I18N.L("MONEY_AND_LOCKED_UNTIL_YOU_RE_18")}</b><span>${FL_I18N.L("MONEY_AND_LOCKED_IT_AT_AGE_BECAUSE", { BY: lock.by, AGE: lock.age })}</span></div></div><div class="row dis"><img src="emoji/1f4b5.png"><div class="t"><b>${lock.taken ? FL_I18N.L("MONEY_AND_MONEY_TAKEN") : FL_I18N.L("MONEY_AND_FROZEN_BALANCE")}</b><span>${lock.taken ? FL_I18N.L("MONEY_AND_TOOK_OUT_OF_IT", { BY: lock.by, USD: usd(lock.held) }) : FL_I18N.L("MONEY_AND_YOU_CAN_T_TOUCH", { USD: usd(lock.held) })}</span></div></div><div class="row dis"><img src="emoji/1f4e7.png"><div class="t"><b>${FL_I18N.L("WARD_TALK_TO_THEM")}</b><span>${FL_I18N.L("MONEY_AND_EMAIL_AND_TRY_TO_CONVINCE", { BY: lock.by, VALUE: lock.role === "Father" ? "him" : "her" })}</span></div></div>`;
  sList.scrollTop = 0;
  screen.classList.add("open");
}
// =================================================================================================
// 15. CASH AND THE ATM
// =================================================================================================
function cashMoveCard(withdraw, onDone) {
  if (state.bankLock) {
    return notice(
      FL_I18N.L("MONEY_AND_ACCOUNT_LOCKED"),
      FL_I18N.L("MONEY_AND_LOCKED_YOUR_BANK_ACCOUNT_YOU", { BY: state.bankLock.by, VALUE: withdraw ? "withdraw" : "deposit" }),
      null,
      true,
    );
  }
  const bank = bankFor();
  const have = withdraw ? state.money : state.cash || 0;
  if (state.age < 13) {
    return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG_2"), FL_I18N.L("MONEY_AND_YOUR_PARENTS_HANDLE_YOUR_MONEY"), null, true);
  } else if (have < (isOldEra() ? 0.01 : 1)) {
    return notice(
      withdraw ? FL_I18N.L("MONEY_AND_NO_MONEY") : FL_I18N.L("MONEY_AND_NO_CASH"),
      withdraw ? FL_I18N.L("MONEY_AND_THERE_S_NOTHING_IN_YOUR", { BANK: bank }) : FL_I18N.L("MONEY_AND_YOU_DON_T_HAVE_ANY"),
      null,
      true,
    );
  } else {
    moneySlider({
      title: withdraw ? FL_I18N.L("MONEY_AND_WITHDRAW_CASH") : FL_I18N.L("MONEY_AND_DEPOSIT_CASH"),
      icon: withdraw ? "emoji/1f4b5.png" : "emoji/1f3e6.png",
      have: have,
      btn: withdraw ? FL_I18N.L("MILEV_DELTA_WITHDRAW") : FL_I18N.L("MONEY_AND_DEPOSIT_2"),
      lead: isOldEra()
        ? withdraw
          ? FL_I18N.L("MONEY_AND_YOUR_PASSBOOK_AT_SHOWS_HOW", { BANK: bank, USD: usd(state.money) })
          : FL_I18N.L("MONEY_AND_YOU_HAVE_IN_COINS_AND", { USD: usd(state.cash || 0) })
        : withdraw
          ? FL_I18N.L("MONEY_AND_YOU_HAVE_IN_HOW_MUCH", { USD: usd(state.money), BANK: bank })
          : FL_I18N.L("MONEY_AND_YOU_HAVE_IN_CASH_HOW", { USD: usd(state.cash || 0), BANK: bank }),
      go: (amount) => {
        say(
          withdraw
            ? FL_I18N.L("MONEY_AND_I_WITHDREW_IN_CASH_FROM", { USD: usd(amount), BANK: bank })
            : FL_I18N.L("MONEY_AND_I_DEPOSITED_IN_CASH_AT", { USD: usd(amount), BANK: bank }),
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
  ev.innerHTML = `<style>#ev .atm-rng{-webkit-appearance:none;appearance:none;width:100%;height:30px;background:transparent;margin:6px 0 2px;cursor:pointer}
        #ev .atm-rng::-webkit-slider-runnable-track{height:3px;background:#8a8f99;border-radius:2px}#ev .atm-rng::-moz-range-track{height:3px;background:#8a8f99;border-radius:2px}
        #ev .atm-rng::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-11.5px;border:none;background:url(newlife/slider-thumb.png) center/contain no-repeat}
        #ev .atm-rng::-moz-range-thumb{width:26px;height:26px;border:none;background:url(newlife/slider-thumb.png) center/contain no-repeat}
        #ev .atm-amt{font-size:26px;font-weight:900;text-align:center;margin:4px 0 0;color:#1f5481}.phone.dark #ev .atm-amt{color:#fff}</style>
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("JOBS_BANK")}</div>
      <h4><img src="${icon}" alt=""><span>${title}</span></h4>
      <div class="lead">${lead}</div>
      <div class="atm-amt" id="atmAmt"></div><input class="atm-rng" id="atmRng" type="range" min="1" max="1000" value="450">
      <button class="jm-apply ev-btn" id="socGo">${btn}</button>`;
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
          FL_I18N.L("MONEY_AND_BANK_UNLOCKED"),
          FL_I18N.L("MONEY_AND_YOU_RE_18_NOW_CAN", { BY: lock.by, VALUE: back ? `<br><br>${usd(back)} is back in your account.` : `<br><br>The money ${lock.by} took is gone.` }),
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
          tag: FL_I18N.L("JOBS_BANK"),
          iconSrc: "emoji/1f3e6.png",
          title: bankFor(),
          close: true,
          lead: `<b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(state.money)}<br><b>${FL_I18N.L("MONEY_AND_CASH")}</b> ${usd(state.cash || 0)}`,
          choices: [
            [FL_I18N.L("MONEY_AND_WITHDRAW_CASH"), () => setTimeout(() => cashMoveCard(true), 60)],
            [FL_I18N.L("MONEY_AND_DEPOSIT_CASH"), () => setTimeout(() => cashMoveCard(false), 60)],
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
  sTitle.textContent = FL_I18N.L("MONEY_AND_BANK");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = custodial ? openBank : openAssets;
  sList.innerHTML = `<div class="row dis"><img src="emoji/1f3e6.png"><div class="t"><b>${custodial ? FL_I18N.L("MONEY_AND_CUSTODIAL_ACCOUNT_AT", { BANK_FOR: bankFor() }) : FL_I18N.L("MONEY_AND_NO_BANK_ACCOUNT")}</b><span>${young ? FL_I18N.L("MONEY_AND_YOUR_PARENTS_HANDLE_YOUR_MONEY_2") : custodial ? FL_I18N.L("MONEY_AND_YOUR_PARENTS_OPENED_THIS_FOR") : FL_I18N.L("MONEY_AND_APPLY_AT_A_BANK_TO")}</span></div></div><div class="sec">${FL_I18N.L("MONEY_AND_APPLY_AT_A_BANK")}</div>${banks.map((row) => `<div class="row${young ? " dis" : ""}" data-apply="${row[0]}">${bankLogo(row[3])}<div class="t"><b>${row[0]}</b><span>${young ? FL_I18N.L("MONEY_AND_AVAILABLE_AT_13") : FL_I18N.L("MONEY_AND_OPEN_A_CHECKING_ACCOUNT")}</span></div>${young ? "" : DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-apply]").forEach(
    (button) =>
      (button.onclick = () => {
        const bankName = button.dataset.apply;
        if (state.age < 13) {
          return notice(
            FL_I18N.L("JOBS_AND_TOO_YOUNG_2"),
            FL_I18N.L("MONEY_AND_YOU_CAN_APPLY_FOR_A"),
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
          tag: FL_I18N.L("JOBS_BANK"),
          lead: FL_I18N.L("MONEY_AND_APPLY_FOR_A_CHECKING_ACCOUNT", { BANK_NAME: bankName, VALUE: minor ? "<br><br>You're under 18, so a parent has to co-sign." : "" }),
          label: FL_I18N.L("MONEY_AND_EMAIL_FOR_YOUR_ACCOUNT"),
          opts: mails.length ? mails.map((mail) => mail.addr) : [FL_I18N.L("MONEY_AND_NO_EMAIL_ADD_ONE_IN")],
          btn: FL_I18N.L("MONEY_AND_SUBMIT_APPLICATION"),
          onGo: (index) => {
            let odds = minor ? (hasParent ? 0.92 : 0.3) : 0.93;
            if ((state.record || 0) >= 2) {
              odds -= 0.25;
            }
            if (state.bankHack) {
              odds -= 0.15;
            }
            if (!chance(odds)) {
              say(FL_I18N.L("MONEY_AND_DENIED_MY_BANK_ACCOUNT_APPLICATION", { BANK_NAME: bankName }));
              return notice(
                FL_I18N.L("MONEY_AND_APPLICATION_DENIED"),
                minor && !hasParent
                  ? FL_I18N.L("MONEY_AND_NEEDS_A_PARENT_OR_GUARDIAN", { BANK_NAME: bankName })
                  : FL_I18N.L("MONEY_AND_DENIED_YOUR_APPLICATION_YOU_CAN", { BANK_NAME: bankName }),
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
              FL_I18N.L("MONEY_AND_WELCOME_TO_2", { BANK_NAME: bankName }),
              FL_I18N.L("MONEY_AND_YOUR_CHECKING_ACCOUNT_ENDING_IN", { BANK_ACCT: state.bankAcct, USD: usd(state.money) }),
              bankAddr(),
              true,
            );
            say(FL_I18N.L("MONEY_AND_I_OPENED_MY_FIRST_BANK", { BANK_NAME: bankName, VALUE: minor ? " with my parent co-signing" : "" }));
            notice(
              FL_I18N.L("MONEY_AND_ACCOUNT_OPENED"),
              FL_I18N.L("MONEY_AND_YOUR_CHECKING_ACCOUNT_IS_OPEN", { BANK_NAME: bankName, VALUE: state.bankEmail ? `<br><br>Bank emails will go to ${state.bankEmail}.` : "" }),
              openBank,
              true,
            );
          },
        });
      }),
  );
  screen.classList.add("open");
}
