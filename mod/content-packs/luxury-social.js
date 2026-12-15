/* [mod] Luxury Social (luxury-social.js)
 * Activities > Luxury Social:
 *  - Flexing System: post about purchases, properties, jets, yachts, outfits, watches, jewelry,
 *    shopping, restaurants, parties, vacations, gifts, achievements and net worth milestones.
 *  - Post formats: Photo, Carousel, Story, Video, Reel / Short, Live Stream, Check-in, Achievement.
 *  - Instagram-style and TikTok-style app screens: feeds, profiles, stories, reels, live,
 *    likes, comments, reposts, saves, notifications, search and profile editing.
 *  - Posts use real owned assets, visited places and NPCs you know. Tagged NPCs remember you.
 *
 * State: state.luxSocial (per life). Exposed: window.FL_LUX_SOCIAL for debug and tests.
 */
(() => {
  "use strict";
  if (window.FL_LUX_SOCIAL) return;

  const money = (n) => (typeof usd === "function" ? usd(Math.round(Number(n) || 0)) : "$" + Math.round(Number(n) || 0).toLocaleString("en-US"));
  const fmt = (n) => (Number(n) >= 1e6 ? (Number(n) / 1e6).toFixed(1) + "M" : Number(n) >= 1e3 ? (Number(n) / 1e3).toFixed(1) + "K" : String(Math.round(Number(n) || 0)));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bk = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const ch = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yearNow = () => (state.birthYear || 2026) + (state.age || 0);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rint = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // ------------------------------------------------------------------ SVG UI icons (no emoji glyphs in the apps)
  const ICON_SVG = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/> <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    homeOn: '<g fill="currentColor" stroke="currentColor"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></g>',
    search: '<path d="m21 21-4.34-4.34"/> <circle cx="11" cy="11" r="8"/>',
    reels: '<rect x="3" y="3" width="18" height="18" rx="4.5"/><path d="M3.5 8.2h17M8.2 3.4l3 4.8M14 3.4l3 4.8"/><path d="m10 12 5.4 3.2-5.4 3.2z" fill="currentColor" stroke="none"/>',
    plus: '<rect width="18" height="18" x="3" y="3" rx="2"/> <path d="M8 12h8"/> <path d="M12 8v8"/>',
    plusPlain: '<path d="M5 12h14"/> <path d="M12 5v14"/>',
    heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
    heartOn: '<g fill="currentColor" stroke="currentColor"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" /></g>',
    comment: '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',
    inbox: '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/> <path d="M7 11h10"/> <path d="M7 15h6"/> <path d="M7 7h8"/>',
    share: '<path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/> <path d="M20.7 3.3 9.34 14.66"/>',
    bookmark: '<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/>',
    bookmarkOn: '<g fill="currentColor" stroke="currentColor"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" /></g>',
    user: '<circle cx="12" cy="8" r="5"/> <path d="M20 21a8 8 0 0 0-16 0"/>',
    userOn: '<g fill="currentColor" stroke="currentColor"><circle cx="12" cy="8" r="5" /> <path d="M20 21a8 8 0 0 0-16 0" /></g>',
    repost: '<path d="m2 9 3-3 3 3"/> <path d="M13 18H7a2 2 0 0 1-2-2V6"/> <path d="m22 15-3 3-3-3"/> <path d="M11 6h6a2 2 0 0 1 2 2v10"/>',
    live: '<path d="m17 2-5 5-5-5"/> <rect width="20" height="15" x="2" y="7" rx="2"/>',
    discover: '<circle cx="12" cy="12" r="10"/> <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
    gear: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/> <circle cx="12" cy="12" r="3"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    close: '<path d="M18 6 6 18"/> <path d="m6 6 12 12"/>',
    menu: '<circle cx="12" cy="12" r="1"/> <circle cx="19" cy="12" r="1"/> <circle cx="5" cy="12" r="1"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/> <circle cx="12" cy="10" r="3"/>',
    music: '<path d="m19 6-5.2-3.9a.5.5 0 0 0-.8.4V18"/> <circle cx="9" cy="18" r="4"/>',
    play: '<g fill="currentColor" stroke="currentColor"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></g>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    grid: '<rect width="18" height="18" x="3" y="3" rx="2"/> <path d="M3 9h18"/> <path d="M3 15h18"/> <path d="M9 3v18"/> <path d="M15 3v18"/>',
    tagged: '<path d="M18 21a6 6 0 0 0-12 0"/> <circle cx="12" cy="11" r="4"/> <rect width="18" height="18" x="3" y="3" rx="2"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    messenger: '<path d="M12 2.8c-5.2 0-9.2 3.7-9.2 8.6 0 2.8 1.3 5.2 3.4 6.8V21l3.1-1.7c.9.2 1.8.4 2.7.4 5.2 0 9.2-3.7 9.2-8.6S17.2 2.8 12 2.8Z"/><path d="m6.7 13.4 3.3-3.5 2.2 2 5.1-2.3-3.3 3.5-2.2-2z" fill="currentColor" stroke="none"/>',
    verified: '<path d="m12 2.5 2.4 1.8 3-.2 1 2.8 2.5 1.6-.9 2.9.9 2.9-2.5 1.6-1 2.8-3-.2L12 21.5l-2.4-1.8-3 .2-1-2.8L3.1 15.5l.9-2.9-.9-2.9 2.5-1.6 1-2.8 3 .2z"/><path d="m8.5 12.2 2.4 2.4 4.5-4.6"/>',
    igLogo: '<path fill="currentColor" stroke="none" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/>',
    tiktokLogo: '<path fill="currentColor" stroke="none" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>',
    snapLogo: '<path fill="currentColor" stroke="none" d="M12 2c-3.3 0-5.5 2.4-5.5 6v3.2c-.8.2-1.8.2-2.4.6-.5.4-.3 1 .4 1.3.9.4 2 .6 2.4 1.1.3.4.1 1 .5 1.6.6.9 1.8 1 2.8 1.2.5.1.8.5 1.2.7.4.2.9.2 1.2.2s.8 0 1.2-.2c.4-.2.7-.6 1.2-.7 1-.2 2.2-.3 2.8-1.2.4-.6.2-1.2.5-1.6.4-.5 1.5-.7 2.4-1.1.7-.3.9-.9.4-1.3-.6-.4-1.6-.4-2.4-.6V8c0-3.6-2.2-6-5.5-6z"/>',
    fbLogo: '<path fill="currentColor" stroke="none" d="M14 8h3V4h-3c-3 0-5 2-5 5v2H6v4h3v7h4v-7h3l1-4h-4V9c0-.6.4-1 1-1z"/>',
  };
  const ICO_BASE = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ico = (name, cls, style) => `<svg class="ls-svg${cls ? " " + cls : ""}" ${ICO_BASE}${style ? ` style="${style}"` : ""}>${ICON_SVG[name] || ""}</svg>`;
  const snd = (n) => { try { if (typeof play === "function") play(n); } catch {} };
  const sayIt = (s) => { try { if (typeof say === "function") say(s); } catch {} };
  const refresh = () => { try { if (typeof renderStats === "function") renderStats(); } catch {} };
  const notify = (t, m, cb) => {
    try {
      if (typeof notice === "function") return notice(t, m, cb || null, true);
    } catch {}
    cb && cb();
  };

  const NPC_NAMES = ["Victoria Sterling", "Marcus Bell", "Elena Rossi", "Jonathan Ashcroft", "Sophia Laurent", "Daniel Kingsley", "Amara Okafor", "Lucas Vanderbilt", "Isabella Cruz", "Henry Windermere", "Nadia Petrova", "Oliver Hargrove", "Camila Devereux", "Julian Mercer", "Chloe Montague", "Rafael Almeida"];
  const TAGS_POOL = ["#luxury", "#luxurylifestyle", "#flex", "#blessed", "#millionaire", "#billionaire", "#lifestyle", "#travel", "#yachtlife", "#supercar", "#fashion", "#wealth", "#goals", "#exclusive", "#richlife"];
  const PHOTOS = [
    { name: "Golden hour", bg: "linear-gradient(135deg,#f6d365,#fda085,#f76b8a)", icon: "emoji/1f305.png" },
    { name: "Night city", bg: "linear-gradient(135deg,#0f2027,#203a43,#2c5364)", icon: "emoji/1f305.png" },
    { name: "Ocean blue", bg: "linear-gradient(135deg,#2193b0,#6dd5ed)", icon: "emoji/1f30a.png" },
    { name: "Royal gold", bg: "linear-gradient(135deg,#bf953f,#fcf6ba,#b38728)", icon: "emoji/1f451.png" },
    { name: "Sunset villa", bg: "linear-gradient(135deg,#ff512f,#dd2476)", icon: "emoji/1f3e0.png" },
    { name: "Snow peak", bg: "linear-gradient(135deg,#83a4d4,#b6fbff)", icon: "emoji/1f3d4-fe0f.png" },
  ];
  const FORMATS = ["Photo", "Carousel", "Story", "Video", "Reel / Short", "Live Stream", "Check-in", "Achievement"];
  const APP_FORMATS = {
    ig: ["Photo", "Carousel", "Video", "Reel / Short", "Check-in", "Achievement"],
    tt: ["Reel / Short", "Video", "Live Stream"],
    sc: ["Photo", "Video", "Reel / Short", "Story"],
    fb: ["Photo", "Carousel", "Video", "Check-in", "Achievement", "Live Stream"],
  };
  // Real game art for posts. No gradient placeholders when a photo exists.
  const pad2 = (n) => String(n).padStart(2, "0");
  const seq = (dir, prefix, count) => Array.from({ length: count }, (_, i) => `${dir}/${prefix}-${pad2(i + 1)}.png`);
  const PHOTO_POOLS = {
    car: seq("cars", "supercar", 48),
    mansion: seq("luxury/mansions", "mansions", 12),
    penthouse: seq("luxury/penthouses", "penthouses", 24),
    jet: ["aircraft/private-jet.png", "aircraft/plane-03-bizjet-gold.png", "aircraft/plane-06-bizjet-black-red.png", "aircraft/plane-10-bizjet-navy.png", "aircraft/plane-12-bizjet-black.png", "aircraft/heli-12-netjets-white.png"],
    yacht: ["boats/superyacht.png", "boats/ship-05-superyacht-black.png", "boats/ship-06-superyacht-white.png", "boats/ship-07-superyacht-gold.png", "boats/ship-08-superyacht-blue.png", "boats/ship-10-sport-yacht.png", "boats/ship-11-fishing-yacht.png", "boats/sport-yacht.png", "boats/sailing-yacht.png"],
    outfit: ["jobev/model-evening-dress-gold.png", "jobev/model-evening-dress-red.png", "jobev/model-black-swan-cocktail-dress.png", "jobev/man-suit.png", "jobev/suit.png", "jobev/Hermes-Birkin-bag.png"],
    watch: ["jewelry/watch-01-datejust-steel.png", "jewelry/watch-02-chrono-gold.png", "jewelry/watch-03-octagon-blue.png", "jewelry/watch-04-nautilus-rose.png", "jewelry/watch-05-skeleton-tonneau.png", "jewelry/watch-06-square-roman.png", "jewelry/watch-07-diver-black.png", "jewelry/watch-08-prx-blue.png", "jewelry/watch-09-pilot-chrono.png", "jewelry/watch-10-speed-chrono.png", "jewelry/watch-11-daydate-green.png", "jewelry/watch-12-tank-leather.png"],
    jewelry: ["jewelry/anc-02-royal-crown.png", "jewelry/anc-06-ruby-pearl-brooch.png", "jewelry/gem-09-diamond-watch.png", "jewelry/bracelet-white-pearl.png", "jewelry/chain1.png", "jewelry/chandelier-earrings-blue.png"],
    shopping: ["jobev/shopping-bags.png", "jobev/Hermes-Birkin-bag.png", "jobev/gift-shop-bag.png", "jobev/shoebox.png"],
    restaurant: ["biz/restaurant.png", "comida-business/mcdonalds-restaurant.png", "comida-business/kfc-restaurant.png", "comida-business/dominos-pizza-restaurant.png", "comida-business/taco-bell-restaurant.png"],
    party: ["ghost/party.png", "jobev/party-face.png", "luxury/penthouses/penthouses-01.png", "luxury/penthouses/penthouses-13.png"],
    vacation: [...seq("luxury/vacation", "vacation", 12), ...seq("luxury/beachfront", "beachfront", 12), ...seq("luxury/lakes", "lakes", 12), "islands/island-01-modern-villa.png", "islands/island-06-jungle-cabin.png", "islands/island-10-cliff-house.png"],
    gift: ["jobev/jewelry-gift-box.png", "jobev/luxury-jewelry.png", "jobev/gift-shop-bag.png"],
    achievement: ["trophies/award-01-ballon-dor.png", "trophies/award-11-laureus.png", "trophies/intl-01-world-cup.png", "trophies/nba-01-larry-obrien.png", "trophies/uefa-01-champions-league.png"],
    networth: ["luxury/mansions/mansions-01.png", "cars/supercar-01.png", "boats/superyacht.png", "aircraft/private-jet.png", "jewelry/watch-01-datejust-steel.png"],
  };
  const photoFor = (flexId, seed) => {
    const pool = PHOTO_POOLS[flexId] || [];
    if (!pool.length) return null;
    return pool[Math.abs(Math.floor(Number(seed) || 0)) % pool.length];
  };
  const REAL_PHOTO_RE = /^(luxury|amenity|cars|aircraft|boats|jewelry|jobev|trophies|islands|biz|comida-business|ghost)\//;
  const assetPhoto = (asset) => (asset && REAL_PHOTO_RE.test(String(asset.icon || "")) ? asset.icon : null);
  const DEFAULT_CAPTIONS = {
    car: ["Took the {asset} out in {loc}. The sound is unreal.", "New keys, new problem: where to park the {asset} in {loc}.", "First drive in the {asset}. Worth every penny.", "The {asset} looks even better at night in {loc}."],
    mansion: ["First morning at {asset}. Still can't believe this is home.", "Coffee on the terrace at {asset}. The view in {loc} is unreal.", "Moved into {asset} this week. The quiet is the real luxury.", "Sunset from {asset}. No filter needed."],
    penthouse: ["City lights from {asset}. This view never gets old.", "First night in {asset}. {loc} looks different from up here.", "Hosting friends at {asset} tonight. The elevator opens straight into the living room.", "Quiet evening at {asset}. Just me and the skyline."],
    jet: ["Wheels up from {loc}. The {asset} makes long trips feel short.", "Breakfast at 40,000 feet. The {asset} is worth it.", "Skipped the airport queue today. {asset} from {loc}.", "Landing in {loc}. The {asset} cabin is another level."],
    yacht: ["Anchored off {loc} on the {asset}. No plans today.", "Sunset from the deck of the {asset}. This is the whole point.", "A day at sea on the {asset}. Salt, sun and silence.", "Dinner on the water at {asset}. {loc} looks best from here."],
    outfit: ["Wearing the {asset} in {loc}. The fit is perfect.", "Details matter. The {asset} made the whole look.", "First time out in the {asset}. Felt right.", "The {asset} was made for this light in {loc}."],
    watch: ["The dial on this {asset} hits different in person.", "Not checking the time, just the {asset}.", "The weight of the {asset} on the wrist. You feel it.", "A close look at the {asset} under the {loc} sun."],
    jewelry: ["The sparkle of this {asset} at dinner in {loc}.", "A close-up of the {asset}. The details are everything.", "The box opens: {asset}. A good day.", "Wearing the {asset} for a night in {loc}."],
    shopping: ["The full {asset} haul. No regrets.", "A clean shopping run in {loc}. The bags say enough.", "A little {asset} therapy. I earned it.", "Unboxing the {asset}. The small details are the best part."],
    restaurant: ["The tasting menu at {asset} in {loc}. Every plate was better than the last.", "A table for two at {asset}. The chef's special is worth the trip.", "Dessert at {asset}. I ordered two.", "Late dinner at {asset}. {loc} after dark is a different city."],
    party: ["The best table at {asset} in {loc}. The room was full.", "An invitation-only night at {asset}. Good people, no cameras.", "Last night at {asset}. The afterparty was even better.", "Sparklers at {asset}. A night to remember."],
    vacation: ["The view from {asset} in {loc}. Slow mornings from now on.", "A week at {asset}. First swim in {loc} done.", "The sunset at {asset}. No schedule, no noise.", "Switching off at {asset}. This is what the work is for."],
    gift: ["Wrapping the {asset} for someone special. The reaction is the best part.", "A surprise: {asset}. Chosen in {loc}.", "A small token: {asset}. Sometimes the thought is the whole gift.", "The reveal of the {asset}. Worth the wait."],
    achievement: ["The milestone: {asset}. Six months of work for this moment.", "The win: {asset}. A promise I kept to myself.", "The moment {asset} became real. I will remember this one.", "Closing the chapter on {asset}. The next one starts now."],
    networth: ["The number that changed everything: {asset}. Quiet celebration in {loc}.", "A look back at the road to {asset}. It was not luck.", "First milestone: {asset}. The spreadsheet says it is real.", "The day {asset} became real. I kept the receipt."],
  };
  const defaultCaption = (flexId, asset, loc) => {
    const list = DEFAULT_CAPTIONS[flexId] || ["{asset} in {loc}."];
    return pick(list).replace(/\{asset\}/g, asset).replace(/\{loc\}/g, loc);
  };
  // ------------------------------------------------------------------ influencer career, income and public image
  const CAREERS = [
    { id: "lifestyle", name: "Lifestyle Influencer", icon: "emoji/1f4f8.png", flex: ["restaurant", "party", "outfit", "vacation", "gift"], min: 300, pay: 0.8, desc: "Daily life, good taste, food and events." },
    { id: "fashion", name: "Fashion Influencer", icon: "emoji/1f457.png", flex: ["outfit", "shopping", "jewelry", "watch"], min: 400, pay: 0.9, desc: "Style, designers and luxury fashion." },
    { id: "travel", name: "Travel Influencer", icon: "emoji/1f30a.png", flex: ["vacation", "jet", "yacht"], min: 500, pay: 1.0, desc: "Destinations, resorts and private travel." },
    { id: "automotive", name: "Automotive Influencer", icon: "emoji/1f697.png", flex: ["car", "jet"], min: 500, pay: 1.0, desc: "Supercars, collections and speed." },
    { id: "fitness", name: "Fitness Influencer", icon: "emoji/1f3cb-fe0f.png", flex: ["achievement", "vacation", "outfit"], min: 300, pay: 0.8, desc: "Training, wellness and discipline." },
    { id: "gaming", name: "Gaming Creator", icon: "emoji/1f3ae.png", flex: ["achievement", "shopping"], min: 300, pay: 0.8, desc: "Games, streams and online community." },
    { id: "luxury", name: "Luxury Content Creator", icon: "emoji/1f48e.png", flex: ["mansion", "penthouse", "watch", "jewelry", "car", "jet", "yacht", "networth"], min: 1200, pay: 1.3, desc: "Mansions, watches, jets and yachts." },
    { id: "celebrity", name: "Celebrity Personality", icon: "emoji/1f31f.png", flex: ["party", "vacation", "outfit", "restaurant", "achievement"], min: 5000, pay: 1.5, desc: "Fame, appearances and public life." },
    { id: "entrepreneur", name: "Social Media Entrepreneur", icon: "emoji/1f4bc.png", flex: ["networth", "achievement", "shopping"], min: 1000, pay: 1.3, desc: "Brands, business and personal ventures." },
  ];
  const STREAMS = [
    { id: "ads", name: "Advertising revenue", icon: "emoji/1f4fa.png", minFollowers: 1000, minEngagement: 2, minBrand: 0, minReputation: 0, pay: (s) => s.followers * 0.015 * (1 + (s.engagementRate || 0) / 10), desc: "The platform pays you for views. Needs 1K followers and 2% engagement." },
    { id: "affiliate", name: "Affiliate deals", icon: "emoji/1f91d.png", minFollowers: 1500, minEngagement: 0, minBrand: 10, minReputation: 0, pay: (s) => s.followers * 0.03 * (1 + (s.brand || 0) / 100), desc: "You earn a cut for links and discount codes. Needs 1.5K followers and 10 brand recognition." },
    { id: "subscriptions", name: "Exclusive subscriptions", icon: "emoji/1f512.png", minFollowers: 3000, minEngagement: 4, minBrand: 0, minReputation: 0, pay: (s) => s.followers * 0.06 * ((s.engagementRate || 0) / 5), desc: "Fans pay for private content. Needs 3K followers and 4% engagement." },
    { id: "merch", name: "Merchandise", icon: "emoji/1f455.png", minFollowers: 5000, minEngagement: 0, minBrand: 25, minReputation: 0, pay: (s) => s.followers * 0.05 * ((s.brand || 0) / 50), desc: "Your own clothing and products. Needs 5K followers and 25 brand recognition." },
    { id: "personalBrand", name: "Personal brand", icon: "emoji/1f31f.png", minFollowers: 8000, minEngagement: 0, minBrand: 0, minReputation: 55, pay: (s) => s.followers * 0.09 * ((s.reputation || 55) / 60), desc: "Courses, books and your own label. Needs 8K followers and 55 reputation." },
  ];
  const POSTURES = [
    { id: "flamboyant", name: "Show off constantly", icon: "emoji/1f60e.png", desc: "More reach and followers, but more accusations, controversies, tabloids and jealous people." },
    { id: "discrete", name: "Discrete profile", icon: "emoji/1f576-fe0f.png", desc: "Fewer problems and more privacy, but slower growth and fewer brand offers." },
    { id: "professional", name: "Professional image", icon: "emoji/1f4bc.png", desc: "Brands trust you more. Better pay, fewer scandals and steady growth." },
  ];
  const BRANDS = ["Aurum Watches", "Velvet Motors", "Luna Couture", "Atlas Air", "Nova Fitness", "Krono Tech", "Maison Luxe", "Orbit Media", "Solstice Travel", "Vanta Bank", "Crown Estates", "Lustre Jewels"];
  const OFFER_TYPES = ["Sponsored post", "Brand partnership", "Affiliate deal", "Paid appearance", "Product collaboration"];
  const ICON = {
    car: "emoji/1f697.png", mansion: "emoji/1f3f0.png", penthouse: "emoji/1f3e2.png", jet: "emoji/2708-fe0f.png",
    yacht: "emoji/1f30a.png", outfit: "emoji/1f457.png", watch: "emoji/231a.png", jewelry: "emoji/1f48e.png",
    shopping: "emoji/1f6cd-fe0f.png", restaurant: "emoji/1f37d-fe0f.png", party: "emoji/1f389.png",
    vacation: "emoji/1f3d6-fe0f.png", gift: "emoji/1f381.png", achievement: "emoji/1f3c6.png", networth: "emoji/1f4b0.png",
  };

  // ------------------------------------------------------------------ assets / relationships
  const propsOwned = () => {
    if (window.FL_LUX_PROPS) return FL_LUX_PROPS.S().owned || [];
    return (state.luxProps && state.luxProps.owned) || [];
  };
  const ownedProps = (cat) =>
    propsOwned()
      .filter((p) => !cat || p.cat === cat)
      .map((p) => ({
        name: p.name,
        icon:
          (window.FL_LUX_PROPS && FL_LUX_PROPS.propImage && FL_LUX_PROPS.propImage(p.cat, p.pid)) ||
          (window.FL_LUX_PROPS && FL_LUX_PROPS.CAT_BY[p.cat] && FL_LUX_PROPS.CAT_BY[p.cat].icon) ||
          "emoji/1f3e0.png",
      }));
  const ownedCars = () =>
    (Array.isArray(state.cars) ? state.cars : []).map((c) => ({
      name: (c && (c.name || c.model)) || "My car",
      icon: c && c.sprite ? `cars/${c.sprite}.png` : "emoji/1f697.png",
    }));
  const ownedCollect = (cat) =>
    ((state.luxLife && state.luxLife.collectibles) || [])
      .filter((c) => !cat || c.cat === cat)
      .map((c) => ({ name: c.name, icon: photoFor(c.cat === "watches" ? "watch" : c.cat, 0) || ICON[cat] || "emoji/1f3a8.png" }));
  const ownedElite = (kind) =>
    (Array.isArray(state.eliteVehicles) ? state.eliteVehicles : [])
      .filter((v) => v && (!kind || v.kind === kind))
      .map((v) => ({
        name: v.name || v.id || "Elite vehicle",
        icon: v.img && REAL_PHOTO_RE.test(String(v.img)) ? v.img : kind === "planes" ? "emoji/2708-fe0f.png" : "emoji/1f30a.png",
      }));
  const momentsOf = (re) => (((state.luxLife && state.luxLife.moments) || []).filter((m) => !re || re.test(m.text || "")).map((m) => ({ name: m.text, icon: "emoji/1f4f8.png" })));
  const fullName = (p) => (p ? [p.first, p.last].filter(Boolean).join(" ") : "");
  function npcsKnown() {
    const set = new Set();
    const l = state.luxLife && state.luxLife.npcs;
    if (l) Object.keys(l).forEach((n) => set.add(n));
    if (state.spouse) fullName(state.spouse) && set.add(fullName(state.spouse));
    (state.friends || []).forEach((f) => fullName(f) && set.add(fullName(f)));
    (state.family || []).forEach((f) => fullName(f) && set.add(fullName(f)));
    (state.lovers || []).forEach((f) => fullName(f) && set.add(fullName(f)));
    return [...set].filter(Boolean).slice(0, 14);
  }
  function places() {
    const set = new Set();
    const countryName = window.COUNTRIES && state.country && COUNTRIES[state.country] ? COUNTRIES[state.country][0] : "";
    if (state.city && countryName) set.add(`${state.city}, ${countryName}`);
    else if (countryName) set.add(countryName);
    propsOwned().forEach((p) => p.name && set.add(`at ${p.name}`));
    ((state.luxLife && state.luxLife.moments) || []).forEach((m) => {
      const t = String(m.text || "").replace(/^My (trip: |night at |property |new )/i, "").slice(0, 40);
      if (t) set.add(t);
    });
    ["Monaco", "Paris, France", "Maldives", "New York, USA", "Dubai, UAE"].forEach((x) => set.add(x));
    return [...set].slice(0, 12);
  }
  function netWorthEst() {
    let n = Number(state.money) || 0;
    n += ownedProps().length ? propsOwned().reduce((t, p) => t + (Number(p.value) || 0), 0) : 0;
    n += (state.cars || []).reduce((t, c) => t + (Number(c.price) || 0), 0);
    n += ((state.props || [])).reduce((t, p) => t + (Number(p.price) || 0), 0);
    n += ((state.luxLife && state.luxLife.collectibles) || []).reduce((t, c) => t + (Number(c.value) || 0), 0);
    return n;
  }

  // ------------------------------------------------------------------ flex catalog
  const FLEX = [
    { id: "car", name: "New car purchase", assets: ownedCars, need: "Buy a car first" },
    { id: "mansion", name: "New mansion", assets: () => ownedProps("mansions"), need: "Own a mansion first" },
    { id: "penthouse", name: "New penthouse", assets: () => ownedProps("penthouses"), need: "Own a penthouse first" },
    { id: "jet", name: "Private jet trips", assets: () => [...ownedElite("planes"), ...momentsOf(/jet|flight|flew/i)], need: "Fly private first" },
    { id: "yacht", name: "Yacht vacations", assets: () => [...ownedElite("boats"), ...momentsOf(/yacht|cruise|island/i)], need: "Own or book a yacht first" },
    { id: "outfit", name: "Designer outfits", assets: () => [{ name: "Designer outfit", icon: ICON.outfit }] },
    { id: "watch", name: "Expensive watches", assets: () => ownedCollect("watches"), need: "Own a rare watch first" },
    { id: "jewelry", name: "Jewelry collections", assets: () => ownedCollect("jewelry"), need: "Own rare jewelry first" },
    { id: "shopping", name: "Shopping sprees", assets: () => [{ name: "Shopping spree", icon: ICON.shopping }] },
    { id: "restaurant", name: "Luxury restaurants", assets: () => momentsOf(/dining|restaurant|Michelin|wine|spa/i), need: "Visit a luxury restaurant first" },
    { id: "party", name: "Exclusive parties", assets: () => momentsOf(/party|gala|event|wedding|ceremony|networking/i), need: "Attend a party or event first" },
    { id: "vacation", name: "Exotic vacations", assets: () => momentsOf(/vacation|trip|holiday|safari|cruise|island|resort|flight/i), need: "Take a luxury trip first" },
    { id: "gift", name: "Expensive gifts", assets: () => [{ name: "Expensive gift", icon: ICON.gift }] },
    { id: "achievement", name: "Personal achievements", assets: () => [{ name: "Personal achievement", icon: ICON.achievement }] },
    { id: "networth", name: "Net worth milestones", assets: () => (netWorthEst() >= 1e6 ? [{ name: `Net worth ${money(netWorthEst())}`, icon: ICON.networth }] : []), need: "Reach $1,000,000 net worth first" },
  ];
  const FLEX_BY = {};
  FLEX.forEach((f) => (FLEX_BY[f.id] = f));
  const flexAssets = (id) => {
    const f = FLEX_BY[id];
    if (!f) return [];
    try {
      return f.assets() || [];
    } catch {
      return [];
    }
  };
  const flexUnlocked = (id) => flexAssets(id).length > 0;

  // ------------------------------------------------------------------ state
  // ------------------------------------------------------------------ combinatorial post generator (120K+ NPC + custom combos)
  const NPC_PLACES = ["Monaco", "Saint-Tropez, France", "Dubai, UAE", "Maldives", "Aspen, USA", "Milan, Italy", "Paris, France", "Lake Como, Italy", "Mykonos, Greece", "Ibiza, Spain", "Tokyo, Japan", "London, UK", "Los Angeles, USA", "Miami, USA", "Beverly Hills, USA", "St. Barts", "Courchevel, France", "Amalfi Coast, Italy", "Santorini, Greece", "New York, USA"];
  const NPC_OPENERS = [
    "POV: {line}.", "Day {n} of {line}.", "Nobody talks about {line}.", "Just {line}.", "Still thinking about {line}.",
    "Unpopular opinion: {line} hits different.", "Reminder: {line}.", "Late post: {line}.", "Photo dump: {line}.",
    "Not a bad day: {line}.", "You asked for it: {line}.", "One for the memory book: {line}.",
  ];
  const NPC_TAG_SETS = [
    ["#luxury", "#lifestyle"], ["#luxury", "#travel", "#freedom"], ["#goals", "#motivation"], ["#supercar", "#garage"],
    ["#yachtlife", "#vacation"], ["#fashion", "#style"], ["#watches", "#collection"], ["#realestate", "#mansion"],
    ["#party", "#nightlife"], ["#dining", "#michelin"], ["#millionaire", "#mindset"], ["#blessed", "#grateful"],
  ];
  const NPC_SUBJECTS = {
    car: ["a new supercar", "the weekend coupe"], mansion: ["a new mansion", "the family estate"], penthouse: ["a skyline penthouse", "the city apartment"],
    jet: ["a private jet", "the charter jet"], yacht: ["a private yacht", "the summer boat"], outfit: ["a designer look", "the tailored suit"],
    watch: ["a rare watch", "the vintage chronograph"], jewelry: ["a diamond piece", "the gold collection"], shopping: ["a private shopping spree", "a luxury haul"],
    restaurant: ["a Michelin dinner", "the chef's table"], party: ["an exclusive party", "the rooftop gala"], vacation: ["an island escape", "the resort week"],
    gift: ["a luxury gift", "the surprise present"], achievement: ["a personal milestone", "the big win"], networth: ["a net worth milestone", "the next million"],
  };
  const NPC_LINES = {
    car: ["the keys to {subject} finally feel real", "a clean detail shot of {subject} in {loc}", "taking {subject} out for a night in {loc}", "that first drive in {subject}", "parking {subject} where everyone can see it", "the sound of {subject} on an empty road"],
    mansion: ["the keys to {subject} finally feel real", "morning coffee at {subject} in {loc}", "a slow tour of {subject}", "sunset from the terrace of {subject}", "moving day at {subject}", "the garden lights at {subject}"],
    penthouse: ["the view from {subject} at night", "the keys to {subject} in {loc}", "hosting friends at {subject}", "city lights from {subject}", "a quiet evening at {subject}", "the elevator opening straight into {subject}"],
    jet: ["wheels up from {loc} on {subject}", "the window seat of {subject}", "skipping the queue with {subject}", "breakfast at 40,000 feet on {subject}", "landing in {loc} on {subject}", "the cabin of {subject} before takeoff"],
    yacht: ["anchored off {loc} on {subject}", "sunset from the deck of {subject}", "a day at sea on {subject}", "swimming off the back of {subject}", "dinner on the water at {subject}", "the captain's route to {loc} on {subject}"],
    outfit: ["the {subject} fitting perfectly", "the details of the {subject}", "wearing the {subject} in {loc}", "a full look with the {subject}", "the {subject} was made for this light", "first time out in the {subject}"],
    watch: ["the dial of {subject} in the light", "not checking the time, just the {subject}", "the weight of {subject} on the wrist", "a close look at {subject}", "the {subject} passed down with a story", "{subject} under the {loc} sun"],
    jewelry: ["the sparkle of {subject} at dinner", "a close-up of {subject} in {loc}", "the {subject} with the evening look", "details that catch the light with {subject}", "the box opens: {subject}", "wearing {subject} for a night in {loc}"],
    shopping: ["the full {subject} haul", "a clean {subject} run in {loc}", "bags from the {subject}", "the {subject} receipts", "a little {subject} therapy", "unboxing the {subject}"],
    restaurant: ["the tasting menu at {subject} in {loc}", "a table for two at {subject}", "the chef's special at {subject}", "dessert at {subject}", "the wine list at {subject}", "late dinner at {subject}"],
    party: ["the best table at {subject} in {loc}", "an invitation-only {subject}", "the room at {subject}", "last night at {subject}", "sparklers at {subject}", "the afterparty at {subject}"],
    vacation: ["the view from {subject} in {loc}", "slow mornings on {subject}", "a week at {subject}", "first swim in {loc} on {subject}", "the sunset at {subject}", "switching off at {subject}"],
    gift: ["wrapping {subject} for someone special", "the reveal of {subject}", "a surprise: {subject}", "their reaction to {subject}", "choosing {subject} in {loc}", "a small token: {subject}"],
    achievement: ["the milestone: {subject}", "six months of work for {subject}", "the win: {subject}", "a promise I kept: {subject}", "the moment {subject} became real", "closing the chapter on {subject}"],
    networth: ["the number that changed everything: {subject}", "a look back at the road to {subject}", "first milestone: {subject}", "the day {subject} became real", "a quiet celebration for {subject}", "the spreadsheet says {subject}"],
  };
  const PLAYER_CAPTION_OPENERS = ["Just {line}.", "New memory unlocked: {line}.", "A little update: {line}.", "Photo dump: {line}.", "My favorite part: {line}.", "Sharing this because {line}.", "Caption this: {line}.", "One for the books: {line}."];
  const hash01 = (n) => {
    let v = Math.imul((Math.floor(Number(n) || 0) + 1013904223) | 0, 2654435761) >>> 0;
    v ^= v >>> 15;
    v = Math.imul(v, 2246822519) >>> 0;
    v ^= v >>> 13;
    v = Math.imul(v, 3266489917) >>> 0;
    return (v >>> 0) / 4294967296;
  };
  function npcCombinationCount() {
    return NPC_NAMES.length * NPC_PLACES.length * FLEX.length * 2 * NPC_OPENERS.length * 6 * FORMATS.length * PHOTOS.length * NPC_TAG_SETS.length;
  }
  function customCombinationCount() {
    return FLEX.length * 2 * PLAYER_CAPTION_OPENERS.length * 6 * FORMATS.length * PHOTOS.length * NPC_TAG_SETS.length * 12;
  }
  function postUniverseCount() {
    return npcCombinationCount() + customCombinationCount();
  }
  function npcPostAt(index, app) {
    const total = npcCombinationCount();
    const raw = ((Math.abs(Math.floor(Number(index) || 0)) % total) * 104729) % total;
    const appKey = app || "ig";
    const formats = APP_FORMATS[appKey] || FORMATS;
    let n = raw;
    const fi = n % FLEX.length; n = Math.floor(n / FLEX.length);
    const si = n % 2; n = Math.floor(n / 2);
    const ai = n % NPC_NAMES.length; n = Math.floor(n / NPC_NAMES.length);
    const pi = n % NPC_PLACES.length; n = Math.floor(n / NPC_PLACES.length);
    const oi = n % NPC_OPENERS.length; n = Math.floor(n / NPC_OPENERS.length);
    const li = n % 6; n = Math.floor(n / 6);
    const fmt = formats[n % formats.length]; n = Math.floor(n / formats.length);
    const ph = PHOTOS[n % PHOTOS.length]; n = Math.floor(n / PHOTOS.length);
    const ti = n % NPC_TAG_SETS.length;
    const flex = FLEX[fi], author = NPC_NAMES[ai], loc = NPC_PLACES[pi];
    const subs = NPC_SUBJECTS[flex.id] || ["something new"];
    const subject = subs[si % subs.length];
    const lines = NPC_LINES[flex.id] || ["a day in {loc}"];
    const line = (lines[li % lines.length] || lines[0]).replace(/\{subject\}/g, subject).replace(/\{loc\}/g, loc);
    const caption = NPC_OPENERS[oi % NPC_OPENERS.length].replace(/\{line\}/g, line).replace(/\{n\}/g, String(1 + (raw % 30)));
    const verified = ["Victoria Sterling", "Amara Okafor", "Sophia Laurent", "Lucas Vanderbilt"].includes(author) || ai % 7 === 0;
    const likes = 400 + Math.round(hash01(raw + 17) * (verified ? 140000 : 52000));
    const views = likes * (12 + Math.floor(hash01(raw + 31) * 24));
    const reposts = Math.max(4, Math.round(likes * (0.01 + hash01(raw + 43) * 0.05)));
    const commenters = [0, 1, 2].map((k) => NPC_NAMES[(ai + 3 + k * 5 + (raw % 3)) % NPC_NAMES.length]).filter((x) => x !== author);
    const nC = 100;
    const commentTotal = Math.max(1000, Math.round(likes * (0.02 + hash01(raw + 61) * 0.06)));
    const comments = [];
    for (let k = 0; k < nC; k++) comments.push({ id: "nc-" + raw + "-" + k, user: commenters[k % commenters.length] || "Sophia Laurent", text: COMMENT_TEXTS[(raw + k * 3) % COMMENT_TEXTS.length], likes: 4 + Math.floor(hash01(raw + 71 + k) * 320) });
    return {
      id: "np-" + raw, mine: false, author, handle: "@" + author.toLowerCase().replace(/[^a-z]+/g, ""), format: fmt, flex: flex.id,
      title: caption, caption, location: loc, tags: NPC_TAG_SETS[ti % NPC_TAG_SETS.length].slice(), tagged: [],
      icon: ICON[flex.id] || "emoji/1f4f8.png", photo: ph.name, photoImg: photoFor(flex.id, raw + 7), year: Math.max(2016, yearNow() - Math.floor(hash01(raw + 99) * 3)),
      ts: Date.now() - (raw % 180) * 3600000, likes, views, comments, commentTotal, reposts, saved: false, liked: false, reposted: false, verified,
      app: appKey,
    };
  }
  function seedFeed() {
    return ["ig", "tt", "sc", "fb"].flatMap((app, ai) => Array.from({ length: 24 }, (_, i) => npcPostAt(ai * 100000 + i, app)));
  }
  function feedGenerate(start, count, app) {
    const n = Math.max(0, Math.min(60, Number(count) || 12));
    return Array.from({ length: n }, (_, k) => npcPostAt((Number(start) || 0) + k, app));
  }
  function loadMoreFeed(count, app) {
    const s = S();
    const appKey = app || nav.app || "ig";
    const add = Math.max(6, Math.min(24, Number(count) || 12));
    const total = npcCombinationCount();
    const cursors = s.feedCursor && typeof s.feedCursor === "object" ? s.feedCursor : {};
    const base = appKey === "tt" ? 100000 : appKey === "sc" ? 200000 : appKey === "fb" ? 300000 : 0;
    const own = s.seed.filter((p) => postApp(p) === appKey).length;
    const start = (cursors[appKey] == null ? own + base : cursors[appKey]) % total;
    const batch = feedGenerate(start, add, appKey);
    s.seed.unshift(...batch);
    cursors[appKey] = (start + add) % total;
    s.feedCursor = cursors;
    if (s.seed.length > 160) s.seed.length = 160;
    addNote("emoji/1f4f8.png", `Loaded ${add} new posts from your ${appKey} feed`);
    return add;
  }
  function playerCaptionIdeas(flexId) {
    const f = FLEX_BY[flexId] || FLEX[0];
    const lines = NPC_LINES[f.id] || ["a day in {loc}"];
    const subs = NPC_SUBJECTS[f.id] || ["something new"];
    return PLAYER_CAPTION_OPENERS.map((op, i) => {
      const line = (lines[i % lines.length] || lines[0]).replace(/\{subject\}/g, subs[i % subs.length]).replace(/\{loc\}/g, "right here");
      return op.replace(/\{line\}/g, line);
    });
  }
  const postApp = (p) => p.app || (["Reel / Short", "Video", "Live Stream"].includes(p.format) ? "tt" : "ig");
  function ensureSeedApps(s) {
    ["ig", "tt", "sc", "fb"].forEach((app, ai) => {
      const count = s.seed.filter((p) => postApp(p) === app).length;
      if (count < 12) {
        const add = Array.from({ length: 24 - count }, (_, i) => npcPostAt(ai * 100000 + count + i, app));
        s.seed.push(...add);
      }
    });
  }
  const S = () => {
    const s = (state.luxSocial ||= {});
    if (!Array.isArray(s.posts)) s.posts = [];
    if (!Array.isArray(s.stories)) s.stories = [];
    if (!Array.isArray(s.notifications)) s.notifications = [];
    if (!Array.isArray(s.seed)) s.seed = seedFeed();
    ensureSeedApps(s);
    s.posts.forEach((p) => { if (!p.app) p.app = postApp(p); });
    s.seed.forEach((p) => { if (!p.app) p.app = postApp(p); });
    s.stories.forEach((st) => { if (!st.app) st.app = "ig"; });
    if (!Array.isArray(s.followed)) s.followed = [];
    if (s.followers == null) s.followers = rint(120, 420);
    if (s.following == null) s.following = rint(60, 200);
    if (s.likes == null) s.likes = 0;
    if (s.uid == null) s.uid = 1;
    if (s.followersGained == null) s.followersGained = 0;
    if (s.followersLost == null) s.followersLost = 0;
    if (s.shares == null) s.shares = 0;
    if (s.engagementRate == null) s.engagementRate = 0;
    if (s.influence == null) s.influence = 0;
    if (s.popularity == null) s.popularity = 10;
    if (s.celebrity == null) s.celebrity = 0;
    if (s.brand == null) s.brand = 0;
    if (!Array.isArray(s.invites)) s.invites = [];
    if (s.lastPostAt === undefined) s.lastPostAt = null;
    if (s.career === undefined) s.career = null;
    if (s.careerXp == null) s.careerXp = 0;
    if (s.reputation == null) s.reputation = 60;
    if (s.privacy == null) s.privacy = 70;
    if (!s.posture) s.posture = "professional";
    if (!Array.isArray(s.offers)) s.offers = [];
    if (!Array.isArray(s.contracts)) s.contracts = [];
    if (!Array.isArray(s.controversies)) s.controversies = [];
    if (!s.dms || typeof s.dms !== "object") s.dms = {};
    if (!s.streams || typeof s.streams !== "object") s.streams = {};
    if (!s.earnings || typeof s.earnings !== "object") s.earnings = { total: 0, lastYear: 0, sources: {} };
    if (!s.earnings.sources) s.earnings.sources = {};
    if (s.leadCooldown == null) s.leadCooldown = 0;
    if (!s.handle) {
      const base = String(state.first || "star").toLowerCase().replace(/[^a-z]/g, "") || "star";
      s.handle = "@" + base + (state.birthYear ? String(state.birthYear).slice(-2) : "26");
    }
    if (!s.bio) s.bio = "Luxury lifestyle. Travel. Cars. Good people.";
    if (!s.name) s.name = `${state.first || "Alex"} ${typeof SURNAME !== "undefined" ? SURNAME : ""}`.trim();
    return s;
  };
  const allPosts = (app) => {
    const s = S();
    const mine = s.posts.slice().reverse().filter((p) => !app || postApp(p) === app);
    const others = s.seed.filter((p) => !app || postApp(p) === app);
    if (!mine.length) return others.slice();
    const out = [];
    let i = 0, j = 0;
    while (i < mine.length || j < others.length) {
      if (i < mine.length) out.push(mine[i++]);
      for (let k = 0; k < 2 && j < others.length; k++) out.push(others[j++]);
    }
    return out;
  };
  const postById = (id) => allPosts().find((p) => p.id === id);
  const photoOf = (name) => PHOTOS.find((p) => p.name === name) || PHOTOS[0];

  // ------------------------------------------------------------------ stories and direct messages
  const NPC_STORY_TEXTS = [
    "Golden hour in Monaco. No filter.",
    "New keys, new weekend. The garage is full.",
    "Anchored off the coast. No plans today.",
    "Dinner at the chef's table. Worth the wait.",
    "Rooftop night with the right people.",
  ];
  function storyQueue(app) {
    const s = S();
    const appKey = app || "ig";
    const mine = s.stories.filter((x) => (x.app || "ig") === appKey).slice(0, 6).map((x) => ({ ...x, mine: true }));
    const npc = NPC_NAMES.slice(0, 5).map((n, i) => {
      const seed = i + (appKey === "tt" ? 5 : appKey === "sc" ? 10 : appKey === "fb" ? 15 : 0);
      const flexId = ["mansion", "car", "vacation", "yacht", "party"][seed % 5];
      return {
        id: "np-" + appKey + "-" + i,
        author: n,
        mine: false,
        icon: photoFor(flexId, seed + 3) || PHOTOS[seed % PHOTOS.length].icon,
        photo: PHOTOS[seed % PHOTOS.length].name,
        text: NPC_STORY_TEXTS[seed % NPC_STORY_TEXTS.length],
        year: yearNow(),
        app: appKey,
      };
    });
    return [...mine, ...npc];
  }
  const DM_GREETINGS = [
    "Hey! I saw your last post. You are doing well.",
    "That new place looks unreal. Congratulations.",
    "We should catch up this week.",
    "I have a table on Friday. Are you free?",
    "Your feed is getting better and better.",
  ];
  const DM_REPLY_RULES = [
    [/\b(car|supercar|lambo|ferrari|porsche|mclaren|drive|keys)\b/, ["That car is insane. Take me for a ride?", "The car spec is perfect. I need to see it in person.", "You have to let me drive the car once."]],
    [/\b(house|mansion|penthouse|apartment|home|villa)\b/, ["The new place looks unreal. When is the housewarming?", "That view must be something else at night.", "I am coming over. Bring coffee."]],
    [/\b(yacht|boat|sea|cruise)\b/, ["I am free for the yacht this weekend.", "A day at sea sounds perfect right now.", "Count me in if there is room on the boat."]],
    [/\b(jet|plane|flight|travel|airport)\b/, ["First class or private? Either way, take me.", "I need a trip. Where are we going?", "Send me the details and I am there."]],
    [/\b(party|club|gala|event|night)\b/, ["I know the owner. Let's go Friday.", "That sounds like a good night. I am in.", "Save me a spot at your table."]],
    [/\b(dinner|restaurant|food|lunch|eat)\b/, ["That restaurant is on my list. Book a table.", "I am hungry just reading that.", "Dinner this week? You pick the place."]],
    [/\b(watch|jewel|diamond|gold|ring)\b/, ["That piece is beautiful. Where did you get it?", "The details are unreal. Good choice.", "I saw it on your story. It suits you."]],
    [/\b(vacation|trip|holiday|resort|island|beach)\b/, ["I need a vacation. Take me with you.", "That view is exactly what I need.", "Book two tickets next time."]],
    [/\b(money|business|invest|deal|company|brand)\b/, ["Let's talk business. I have an idea.", "That sounds like a good move. Send me the numbers.", "I want in. Call me later."]],
    [/\b(love|miss|date|dinner with you|beautiful|gorgeous)\b/, ["You are sweet. Dinner this week?", "I miss you too. Let's fix that.", "Careful, I might take you seriously."]],
    [/\b(hi|hey|hello|yo)\b/, ["Hey! Good to hear from you.", "Hi! How is your week going?", "Hey you. What are you up to?"]],
  ];
  function npcReply(text) {
    const t = String(text || "").toLowerCase();
    for (const [re, lines] of DM_REPLY_RULES) if (re.test(t)) return pick(lines);
    return pick(["Sounds good. Tell me more.", "I saw your post. You are doing well.", "Let's do something this week.", "I am around. Call me later.", "That is a good look on you."]);
  }
  function dmContacts() {
    return [...new Set([...npcsKnown(), ...NPC_NAMES])].slice(0, 10);
  }
  function dmFor(name) {
    const s = S();
    if (!s.dms[name]) s.dms[name] = { messages: [], unread: 0, last: 0 };
    const d = s.dms[name];
    if (!d.messages.length) d.messages.push({ id: "dm" + s.uid++, from: "them", text: pick(DM_GREETINGS), year: yearNow(), seen: true });
    return d;
  }
  function dmPreview(name) {
    const s = S();
    const d = s.dms && s.dms[name];
    return { last: d && d.messages.length ? d.messages[d.messages.length - 1] : null, unread: (d && d.unread) || 0 };
  }
  function sendDM(text) {
    const name = nav.dmName;
    if (!name) return;
    const txt = String(text || "").trim();
    if (!txt) return;
    const s = S(), d = dmFor(name);
    d.messages.push({ id: "dm" + s.uid++, from: "me", text: txt, year: yearNow(), seen: false });
    d.unread = 0;
    d.last = Date.now();
    render();
    const rel = (state.luxLife && state.luxLife.npcs && state.luxLife.npcs[name] && state.luxLife.npcs[name].rel) || 40;
    const leaveSeen = Math.random() < (rel < 40 ? 0.35 : 0.18);
    setTimeout(() => {
      const m = d.messages.find((x) => x.from === "me" && x.text === txt && !x.seen);
      if (m) m.seen = true;
      if (leaveSeen) {
        if (nav.screen === "dm" && nav.dmName === name) render();
        return;
      }
      d.typing = true;
      if (nav.screen === "dm" && nav.dmName === name) render();
      setTimeout(() => {
        d.typing = false;
        d.messages.push({ id: "dm" + s.uid++, from: "them", text: npcReply(txt), year: yearNow(), seen: true });
        d.last = Date.now();
        if (nav.screen === "dm" && nav.dmName === name) { d.unread = 0; render(); }
        else { d.unread = (d.unread || 0) + 1; addNote("emoji/1f4ac.png", `New message from ${name}`); }
      }, 900 + Math.random() * 900);
    }, 600 + Math.random() * 500);
  }
  const addNote = (icon, text) => {
    const s = S();
    s.notifications.unshift({ icon, text, year: yearNow(), ts: Date.now() });
    if (s.notifications.length > 40) s.notifications.length = 40;
  };

  // ------------------------------------------------------------------ engagement
  const COMMENT_TEXTS = ["Insane!", "Need this in my life.", "Congratulations!", "This is next level.", "Goals.", "So happy for you!", "Wow. Just wow.", "Save some for the rest of us!", "Absolute legend.", "Unbelievable."];
  function luxStatus() {
    try {
      if (window.FL_LUX_LIVING) return FL_LUX_LIVING.status();
    } catch {}
    return { lifestyle: 15, social: 10, recognition: 0 };
  }
  function luxLooks() {
    try {
      if (window.FL_LUX_LIVING) return FL_LUX_LIVING.looksBonus();
    } catch {}
    return 0;
  }
  function rememberTagged(tagged, flexName) {
    if (!tagged || !tagged.length) return;
    const l = (state.luxLife ||= {});
    if (!l.npcs || typeof l.npcs !== "object") l.npcs = {};
    tagged.forEach((n) => {
      const o = (l.npcs[n] ||= { rel: 40, met: yearNow(), last: yearNow(), note: "" });
      o.rel = clamp((o.rel || 40) + rint(3, 8), 0, 100);
      o.last = yearNow();
      o.note = `Appeared in my ${flexName} post`;
    });
  }
  // ------------------------------------------------------------------ metrics, trends, quality and NPC dynamics
  function trends() {
    const y = yearNow(), off = Math.abs((y || 2026) * 3) % TAGS_POOL.length;
    return [0, 1, 2, 3].map((i) => TAGS_POOL[(off + i * 5) % TAGS_POOL.length]);
  }
  function postQuality(c, flex) {
    const s = S();
    const car = s.career ? careerOf(s.career) : null;
    let q = 30;
    const desc = String(c.desc || "").trim();
    if (!desc) q -= 22;
    else {
      if (desc.length >= 8) q += 8;
      if (desc.length >= 40) q += 8;
      if (desc.length > 160) q -= 6;
    }
    const tagList = String(c.tags || "").split(/[,\s]+/).filter(Boolean);
    if (!tagList.length) q -= 10;
    else if (tagList.length <= 4) q += 8;
    else if (tagList.length <= 8) q += 3;
    else q -= 4;
    q += Math.min(12, (c.tagged || []).length * 6);
    q += { Photo: 4, Carousel: 8, Story: 3, Video: 9, "Reel / Short": 10, "Live Stream": 12, "Check-in": 4, Achievement: 6 }[c.format] || 4;
    q += { car: 6, mansion: 8, penthouse: 8, jet: 9, yacht: 9, outfit: 3, watch: 4, jewelry: 4, shopping: 2, restaurant: 3, party: 4, vacation: 5, gift: 2, achievement: 4, networth: 7 }[flex.id] || 3;
    const tr = trends(), norm = (x) => String(x).replace(/^#/, "").toLowerCase();
    if (tagList.some((t) => tr.some((x) => norm(x) === norm(t)))) q += 9;
    else if (tagList.length) q -= 3;
    const year = yearNow();
    const same = s.posts.filter((p) => p.mine && p.flex === flex.id && p.year === year).length;
    if (same >= 1) q -= Math.min(18, same * 6);
    const yPosts = s.posts.filter((p) => p.mine && p.year === year).length;
    if (yPosts >= 8) q -= 8;
    else if (yPosts >= 1) q += 3;
    if (s.lastPostAt && (Date.now() - s.lastPostAt) / 86400000 > 120) q -= 6;
    if (car && car.flex.includes(flex.id)) q += 8;
    if (s.posture === "professional") q += 3;
    return clamp(Math.round(q), 0, 100);
  }
  function adjustRel(name, delta) {
    if (!name) return;
    const ll = (state.luxLife ||= {});
    if (!ll.npcs || typeof ll.npcs !== "object") ll.npcs = {};
    const o = (ll.npcs[name] ||= { rel: 40, met: yearNow(), last: yearNow(), note: "" });
    o.rel = clamp((Number(o.rel) || 40) + delta, 0, 100);
    o.last = yearNow();
    ["friends", "family", "lovers", "exes"].forEach((k) => {
      if (!Array.isArray(state[k])) return;
      state[k].forEach((p) => {
        if (p && fullName(p) === name && typeof p.rel === "number") p.rel = clamp(p.rel + delta, 0, 100);
      });
    });
  }
  function maybeInvite() {
    const s = S();
    if (s.invites.length >= 6) return null;
    const ch = clamp(s.popularity / 160 + s.celebrity / 220 + s.influence / 260, 0, 0.85);
    if (Math.random() > ch) return null;
    const type = pick(["Private party", "Celebrity event", "Brand collaboration", "Yacht invitation", "Exclusive gala"]);
    const from = pick([...npcsKnown(), ...NPC_NAMES]);
    const inv = { id: "i" + s.uid++, type, from, year: yearNow(), money: type === "Brand collaboration" ? Math.round(5000 + s.followers * rnd(2, 8)) : 0 };
    s.invites.push(inv);
    addNote("emoji/1f48c.png", `New invitation: ${type} from ${from}`);
    return inv;
  }
  function acceptInvite(id) {
    const s = S(), i = s.invites.findIndex((x) => x.id === id);
    if (i < 0) return;
    const inv = s.invites[i];
    s.invites.splice(i, 1);
    const boost = 1 + s.popularity / 150 + s.celebrity / 180;
    let gained = 0;
    if (inv.type === "Brand collaboration") {
      const pay = inv.money || Math.round(5000 + s.followers * rnd(2, 8));
      state.money = (Number(state.money) || 0) + pay;
      s.brand = clamp(s.brand + rint(4, 9), 0, 100);
      s.popularity = clamp(s.popularity + rint(2, 5), 0, 100);
      gained = Math.round(rint(150, 900) * boost);
      inv.money = pay;
      sayIt(`I signed a brand collaboration with a sponsor for ${money(pay)}.`);
    } else {
      s.popularity = clamp(s.popularity + rint(2, 6), 0, 100);
      s.celebrity = clamp(s.celebrity + rint(1, 5), 0, 100);
      s.brand = clamp(s.brand + rint(1, 4), 0, 100);
      gained = Math.round(rint(80, 700) * boost);
      sayIt(`I went to ${inv.from}'s ${inv.type}.`);
    }
    s.followers += gained;
    s.followersGained += gained;
    adjustRel(inv.from, rint(4, 10));
    const ll = (state.luxLife ||= {});
    if (!Array.isArray(ll.moments)) ll.moments = [];
    ll.moments.push({ id: "m" + s.uid++, type: "invite", text: `${inv.type} with ${inv.from}`, year: yearNow(), shared: 0 });
    addNote("emoji/1f389.png", `Accepted ${inv.type} from ${inv.from}`);
    refresh();
    notify(inv.type, `${esc(inv.type)} from ${esc(inv.from)} accepted. +${fmt(gained)} followers.${inv.type === "Brand collaboration" ? " The brand paid you." : ""}`);
    return inv;
  }
  function yearlySocial() {
    if (typeof state === "undefined" || !state || state.dead) return;
    const s = S();
    s.popularity = Math.round(s.popularity * 0.93);
    s.celebrity = Math.round(s.celebrity * 0.96);
    s.brand = Math.round(s.brand * 0.95);
    s.influence = Math.round(s.influence * 0.95);
    const yPosts = s.posts.filter((p) => p.mine && p.year === yearNow()).length;
    if (!yPosts) s.popularity = Math.max(0, s.popularity - 4);
    else s.popularity = clamp(s.popularity + 1, 0, 100);
    if (s.popularity >= 20 && Math.random() < 0.5) maybeInvite();
    // yearly influencer income
    let income = 0;
    const src = {};
    const pFact = s.posture === "flamboyant" ? 1.1 : s.posture === "discrete" ? 0.85 : 1;
    STREAMS.forEach((st) => {
      if (s.streams[st.id] && streamUnlocked(st)) {
        const amt = Math.round(st.pay(s) * rnd(0.85, 1.2) * pFact);
        if (amt > 0) { income += amt; src[st.name] = (src[st.name] || 0) + amt; }
      }
    });
    s.contracts.forEach((c) => {
      if (c.yearsLeft > 0) {
        income += c.pay;
        const key = `${c.type} (${c.brand})`;
        src[key] = (src[key] || 0) + c.pay;
        c.yearsLeft--;
      }
    });
    s.contracts = s.contracts.filter((c) => c.yearsLeft > 0);
    if (income > 0) {
      state.money = (Number(state.money) || 0) + income;
      s.earnings.total += income;
      s.earnings.lastYear = income;
      Object.keys(src).forEach((k) => { s.earnings.sources[k] = (s.earnings.sources[k] || 0) + src[k]; });
      addNote("emoji/1f4b0.png", `Influencer income this year: ${money(income)}`);
    } else s.earnings.lastYear = 0;
    // reputation moves to a neutral point and privacy recovers a little
    s.reputation = clamp(Math.round(s.reputation + (s.reputation < 55 ? 2 : -1)), 0, 100);
    s.privacy = clamp(s.privacy + 4, 0, 100);
    s.offers = s.offers.filter((o) => o.expires >= yearNow());
    s.controversies = s.controversies.filter((c) => c.year + 2 >= yearNow());
    generateLead();
    if (s.reputation < 25) addNote("emoji/1f4c9.png", "Brands are staying away because of your reputation");
  }
  // ------------------------------------------------------------------ influencer career, deals, streams and consequences
  function careerOf(id) { return CAREERS.find((c) => c.id === id) || null; }
  function streamOf(id) { return STREAMS.find((c) => c.id === id) || null; }
  function postureOf() { return POSTURES.find((p) => p.id === S().posture) || POSTURES[2]; }
  function chooseCareer(id) {
    const c = careerOf(id), s = S();
    if (!c) return;
    if (s.followers < c.min) return notify("Locked", `You need ${fmt(c.min)} followers for ${c.name}.`);
    s.career = c.id;
    addNote("emoji/1f4bc.png", `New career: ${c.name}`);
    refresh();
    return c;
  }
  function setPosture(id) {
    if (!POSTURES.some((p) => p.id === id)) return;
    const s = S();
    s.posture = id;
    addNote("emoji/1f576-fe0f.png", `Public image: ${POSTURES.find((p) => p.id === id).name}`);
    refresh();
    return id;
  }
  function streamUnlocked(st) {
    const s = S();
    return s.followers >= st.minFollowers && (s.engagementRate || 0) >= st.minEngagement && (s.brand || 0) >= st.minBrand && (s.reputation || 0) >= st.minReputation;
  }
  function streamReqText(st) {
    const parts = [];
    if (st.minFollowers) parts.push(`${fmt(st.minFollowers)} followers`);
    if (st.minEngagement) parts.push(`${st.minEngagement}% engagement`);
    if (st.minBrand) parts.push(`${st.minBrand} brand recognition`);
    if (st.minReputation) parts.push(`${st.minReputation} reputation`);
    return parts.join(", ");
  }
  function toggleStream(id) {
    const st = streamOf(id), s = S();
    if (!st) return;
    if (!streamUnlocked(st)) return notify("Locked", `Needs ${streamReqText(st)}.`);
    s.streams[id] = !s.streams[id];
    const est = Math.round(st.pay(s));
    addNote(st.icon, `${st.name}: ${s.streams[id] ? "ON" : "OFF"}${s.streams[id] ? ` (~${money(est)}/year)` : ""}`);
    refresh();
    return s.streams[id];
  }
  function makeOffer() {
    const s = S();
    const car = s.career ? careerOf(s.career) : null;
    const type = pick(OFFER_TYPES), brand = pick(BRANDS);
    const followers = Math.max(0, s.followers);
    const audience = Math.sqrt(followers + 1);
    const eng = s.engagementRate || 2, rep = s.reputation || 60, br = s.brand || 0;
    let base = (150 + audience * (8 + eng * 3)) * (0.5 + rep / 120) * (1 + br / 150) * (car ? car.pay : 0.7);
    base *= s.posture === "professional" ? 1.15 : s.posture === "discrete" ? 0.9 : 1.05;
    const round100 = (v) => Math.max(100, Math.round(v / 100) * 100);
    let pay = 0, contract = false, years = 0;
    if (type === "Sponsored post") pay = round100(base * rint(3, 8) / 100) + 500;
    else if (type === "Brand partnership") { pay = round100(base * rint(8, 16) / 100) + 1000; contract = true; years = rint(2, 3); }
    else if (type === "Affiliate deal") pay = round100(base * rint(4, 10) / 100) + 500;
    else if (type === "Paid appearance") pay = round100(base * rint(5, 12) / 100) + 800;
    else pay = round100(base * rint(6, 14) / 100) + 700;
    if (rep < 30) pay = round100(pay * 0.5);
    return { id: "o" + s.uid++, brand, type, pay, contract, years, minFollowers: Math.max(0, Math.round(followers * rnd(0.35, 0.75))), career: car ? car.id : null, year: yearNow(), expires: yearNow() + 1 };
  }
  function generateLead(force) {
    const s = S();
    if (!force && s.offers.length >= 8) return null;
    if (!force && s.leadCooldown > yearNow()) return null;
    const audience = clamp(Math.sqrt(s.followers / 5000), 0, 1.4);
    let chance = clamp(audience * 0.45 * (0.5 + (s.reputation || 0) / 100) * (0.7 + (s.engagementRate || 0) / 12) + (s.brand || 0) / 500 + (s.career ? 0.12 : 0), 0, 0.92);
    chance *= s.posture === "professional" ? 1.15 : s.posture === "discrete" ? 0.75 : 1;
    if (!force && Math.random() > chance) return null;
    if (s.offers.length >= 8) return null;
    const o = makeOffer();
    s.offers.push(o);
    s.leadCooldown = yearNow() + (s.posture === "flamboyant" ? 1 : 0);
    addNote("emoji/1f48c.png", `${o.type} offer from ${o.brand}: ${money(o.pay)}${o.contract ? "/year" : ""}`);
    return o;
  }
  function acceptOffer(id) {
    const s = S(), i = s.offers.findIndex((o) => o.id === id);
    if (i < 0) return;
    const o = s.offers[i];
    if (s.followers < o.minFollowers) return notify("Locked", `You need ${fmt(o.minFollowers)} followers for this deal.`);
    s.offers.splice(i, 1);
    const carMatch = o.career && o.career === s.career;
    let pay = o.pay * (carMatch ? 1.25 : 1) * (s.posture === "professional" ? 1.1 : 1);
    if (s.reputation < 30) pay *= 0.6;
    pay = Math.round(pay);
    if (o.contract) {
      const perYear = Math.round(pay / Math.max(1, o.years));
      s.contracts.push({ id: "k" + s.uid++, brand: o.brand, type: o.type, pay: perYear, yearsLeft: o.years, year: yearNow() });
      addNote("emoji/1f91d.png", `Signed ${o.type} with ${o.brand}: ${money(perYear)}/year for ${o.years} years`);
      sayIt(`I signed a brand partnership with ${o.brand} for ${money(perYear)} per year.`);
    } else {
      state.money = (Number(state.money) || 0) + pay;
      s.earnings.total += pay;
      s.earnings.sources[o.type] = (s.earnings.sources[o.type] || 0) + pay;
      addNote("emoji/1f4b0.png", `${o.type} with ${o.brand}: +${money(pay)}`);
      sayIt(`I closed a ${o.type.toLowerCase()} with ${o.brand} for ${money(pay)}.`);
    }
    s.brand = clamp(s.brand + (o.contract ? 6 : 3) + (carMatch ? 2 : 0), 0, 100);
    s.reputation = clamp(s.reputation + (o.type === "Paid appearance" ? -1 : 2), 0, 100);
    if (o.type === "Paid appearance") {
      s.popularity = clamp(s.popularity + rint(2, 5), 0, 100);
      s.celebrity = clamp(s.celebrity + rint(1, 4), 0, 100);
    }
    if (o.type === "Affiliate deal") s.streams.affiliate = true;
    refresh();
    notify("Deal signed", `${esc(o.brand)} · ${esc(o.type)}${o.contract ? ` · ${money(Math.round(pay / Math.max(1, o.years)))}/year for ${o.years} years` : ` · +${money(pay)}`}${carMatch ? " · matches your career (+25%)" : ""}`);
    return o;
  }
  function declineOffer(id) {
    const s = S(), i = s.offers.findIndex((o) => o.id === id);
    if (i < 0) return;
    const o = s.offers[i];
    s.offers.splice(i, 1);
    addNote("emoji/2753.png", `Declined ${o.type} from ${o.brand}`);
    refresh();
    return o;
  }
  function resolveControversy(id) {
    const s = S(), i = s.controversies.findIndex((c) => c.id === id);
    if (i < 0) return;
    const c = s.controversies[i];
    s.controversies.splice(i, 1);
    s.reputation = clamp(s.reputation + rint(3, 6), 0, 100);
    addNote("emoji/1f4bc.png", `You addressed the controversy and recovered reputation`);
    refresh();
    return c;
  }
  function consequences(post, q, flex, asset) {
    const s = S(), notes = [];
    const p = s.posture;
    const extravagant = ["mansion", "penthouse", "jet", "yacht", "networth", "car", "watch", "jewelry"].includes(flex.id);
    const flam = p === "flamboyant" ? 1.6 : p === "discrete" ? 0.35 : 0.8;
    const prof = p === "professional" ? 0.5 : 1;
    const comment = (user, text) => {
      post.comments.unshift({ id: "c" + s.uid++, user, text, likes: rint(20, 3000), negative: true });
      post.commentTotal = (Number(post.commentTotal) || post.comments.length) + 1;
    };
    const push = (icon, text) => { addNote(icon, text); notes.push(text); };
    if ((extravagant || q >= 55) && Math.random() < 0.35 * flam) {
      comment(pick(NPC_NAMES), pick(["Stop showing off, nobody cares.", "This is pure flexing.", "Money does not buy class."]));
      s.reputation = clamp(s.reputation - rint(1, 3), 0, 100);
      push("emoji/1f4ac.png", "People are accusing you of showing off");
    }
    if (Math.random() < 0.3 * flam * (q < 45 ? 1.5 : 1)) {
      comment(pick(NPC_NAMES), pick(["Unfollowed.", "Fake vibes.", "Boring content.", "Bragging again?"]));
      s.engagementRate = Math.max(0, Math.round((s.engagementRate - rnd(0.1, 0.4)) * 10) / 10);
      push("emoji/1f621.png", "Negative comments are coming in");
    }
    if (extravagant && Math.random() < 0.25 * flam) {
      comment(pick(NPC_NAMES), pick(["That is rented.", "The mansion is a photo set.", "Fake lifestyle for clout."]));
      s.reputation = clamp(s.reputation - rint(2, 5), 0, 100);
      push("emoji/2753.png", "People are accusing you of faking your lifestyle");
    }
    if (extravagant && Math.random() < 0.3 * prof * flam) {
      comment(pick(NPC_NAMES), pick(["Imagine spending that much on one purchase.", "That money could help so many people.", "So wasteful."]));
      s.reputation = clamp(s.reputation - rint(1, 4), 0, 100);
      push("emoji/1f4c9.png", `Public criticism of your expensive purchase: ${asset.name}`);
    }
    if ((state.friends || []).length && q >= 45 && Math.random() < 0.3 * flam) {
      const fr = pick(state.friends), nm = fullName(fr);
      if (nm) {
        adjustRel(nm, -rint(3, 8));
        push("emoji/1f621.png", `${nm} is envious of your success`);
      }
    }
    if (s.popularity >= 30 && Math.random() < 0.25 * (p === "discrete" ? 0.4 : 1)) {
      s.privacy = clamp(s.privacy - rint(2, 5), 0, 100);
      if (s.privacy < 30) {
        comment(pick(NPC_NAMES), "Saw you at that restaurant today!");
        push("emoji/1f576-fe0f.png", "Your privacy is low: people know where you are");
      }
    }
    if (extravagant && p === "flamboyant" && Math.random() < 0.35) {
      s.reputation = clamp(s.reputation - rint(2, 5), 0, 100);
      s.brand = clamp(s.brand - rint(1, 3), 0, 100);
      push("emoji/1f4c9.png", "Extravagant behavior is damaging your reputation");
    }
    if ((s.popularity >= 20 || p === "flamboyant") && Math.random() < 0.16 * flam && s.controversies.length < 4) {
      const topic = pick(["allegations of fake luxury", "a tone-deaf post", "an argument with a fan", "a copy of an ex's post", "your purchase during a crisis", "copying another creator"]);
      const sev = rint(1, 3) * (p === "flamboyant" ? 2 : 1);
      s.controversies.push({ id: "x" + s.uid++, title: "Online controversy", text: `People are talking about ${topic}.`, severity: sev, year: yearNow() });
      s.reputation = clamp(s.reputation - sev * 2, 0, 100);
      const fl = rint(10, 20) * sev;
      s.followers = Math.max(0, s.followers - fl);
      s.followersLost += fl;
      s.popularity = clamp(s.popularity - sev, 0, 100);
      s.brand = clamp(s.brand - sev, 0, 100);
      push("emoji/1f4f0.png", "A controversy is spreading online");
    }
    if ((s.celebrity >= 30 || p === "flamboyant") && Math.random() < 0.3) {
      const media = pick(["Gossip Daily", "Star Watch", "The Lux Report", "Celeb Buzz"]);
      s.celebrity = clamp(s.celebrity + 1, 0, 100);
      push("emoji/1f4f0.png", `${media}: "New money or new scandal? Inside your lifestyle"`);
      if (Math.random() < 0.5) s.privacy = clamp(s.privacy - rint(1, 3), 0, 100);
    }
    return notes;
  }
  function reactions(post, q, flex, asset) {
    const s = S(), notes = [];
    const friends = (state.friends || []).map(fullName).filter(Boolean);
    const family = (state.family || []).map(fullName).filter(Boolean);
    const known = npcsKnown();
    const nameFrom = (list) => (list.length ? pick(list) : pick(NPC_NAMES));
    const push = (icon, text) => { addNote(icon, text); notes.push(text); };
    const comment = (user, text, likes) => post.comments.push({ id: "c" + s.uid++, user, text, likes: rint(5, Math.max(20, likes || 200)) });
    if (["car", "mansion", "penthouse", "watch", "jewelry", "yacht", "jet"].includes(flex.id)) {
      const who = nameFrom([...friends, ...family, ...known]);
      comment(who, pick(["Congratulations on the new purchase!", "So happy for you! Enjoy it.", "That is amazing, congrats!", "You deserve it!"]));
      adjustRel(who, rint(1, 3));
      push("emoji/1f389.png", `${who} congratulated you on your new ${asset.name}`);
    }
    if (q >= 35 && Math.random() < 0.6) {
      const who = nameFrom(known);
      comment(who, pick(["How do you afford all this? Teach me!", "What do you do for a living?", "Take me with you next time!"]));
      push("emoji/2753.png", `${who} asked about your lifestyle`);
      adjustRel(who, 1);
    }
    if ((s.popularity >= 15 || flex.id === "networth" || flex.id === "mansion") && Math.random() < 0.55) {
      const who = pick(NPC_NAMES);
      const rival = { id: "seed" + s.uid++, mine: false, author: who, handle: "@" + who.toLowerCase().replace(/[^a-z]+/g, ""), format: "Photo", flex: null, title: "Just upgraded.", caption: "New addition to the collection. Some people talk, others buy.", location: pick(places()), tags: ["#luxury", "#new"], tagged: [], icon: pick(["emoji/1f697.png", "emoji/1f3f0.png", "emoji/1f30a.png"]), photo: pick(PHOTOS).name, photoImg: photoFor("car", s.uid), year: yearNow(), ts: Date.now(), likes: rint(5000, 90000), views: rint(80000, 900000), comments: [], reposts: rint(50, 600), saved: false, liked: false, reposted: false };
      s.seed.unshift(rival);
      if (s.seed.length > 30) s.seed.length = 30;
      push("emoji/1f4aa.png", `${who} is competing with you and posted a rival flex`);
      if (q < 35) {
        const dec = rint(5, 30);
        s.followers = Math.max(0, s.followers - dec);
        s.followersLost += dec;
      }
    }
    if (q >= 50 && Math.random() < 0.45) {
      const who = nameFrom([...friends, ...family, ...known]);
      adjustRel(who, -rint(2, 6));
      push("emoji/1f621.png", `${who} is jealous of your lifestyle`);
    }
    if (state.age >= 18 && Math.random() < 0.4) {
      comment(pick(NPC_NAMES).split(" ")[0] + " (old classmate)", pick(["Our old classmate is famous now!", "Remember you from school. Crazy success!", "Nobody from class would have guessed."]));
      push("emoji/1f393.png", "A former classmate reacted to your post");
    }
    if (s.celebrity >= 20 || q >= 65) {
      const who = pick(NPC_NAMES);
      comment(who, pick(["Love this. Keep going!", "Real ones recognize real.", "Let's connect."]), 500);
      s.celebrity = clamp(s.celebrity + 1, 0, 100);
      adjustRel(who, 2);
      push("emoji/1f31f.png", `${who} (celebrity) interacted with your post`);
    }
    if (s.popularity >= 25 || post.views > 50000) push("emoji/1f4f8.png", "Fans are asking you for photos");
    if (["car", "mansion", "penthouse", "watch", "jewelry"].includes(flex.id) && Math.random() < 0.5) push("emoji/1f4ac.png", `People are discussing your new ${asset.name}`);
    if (q >= 55 && Math.random() < 0.35) {
      const who = pick(NPC_NAMES);
      push("emoji/1f501.png", `Influencer ${who} is imitating your style`);
      s.influence = clamp(s.influence + 1, 0, 100);
    }
    if (q < 25) {
      const who = nameFrom(known);
      adjustRel(who, -rint(2, 5));
      push("emoji/1f644.png", `${who} thinks you are oversharing`);
    }
    post.reactions = notes;
    return notes;
  }
  function publishPost(c) {
    const s = S(), st = luxStatus(), looks = luxLooks();
    const flex = FLEX_BY[c.flexId] || FLEX[0];
    const assets = flexAssets(c.flexId);
    if (flex.need && !assets.length) return notify("Locked", flex.need);
    const asset = assets[c.assetIdx % assets.length] || { name: flex.name, icon: ICON[c.flexId] || "emoji/1f4f8.png" };
    const placeList = places();
    const loc = String(c.customLoc || "").trim() || placeList[c.locIdx % placeList.length] || "Somewhere exclusive";
    const photo = PHOTOS[(Number(c.styleIdx) || 0) % PHOTOS.length] || PHOTOS[0];
    const id = "p" + s.uid++;
    const tags = (c.tags || "").split(/[,\s]+/).filter(Boolean).map((t) => (t.startsWith("#") ? t : "#" + t));
    const caption = (c.desc || "").trim() || defaultCaption(flex.id, asset.name, loc);
    const photoImg = assetPhoto(asset) || photoFor(flex.id, s.uid + 11);
    const quality = postQuality(c, flex);
    const isTT = ["Reel / Short", "Video", "Live Stream"].includes(c.format);
    const appKey = c.app === "fb" ? "fb" : c.app === "sc" ? "sc" : isTT ? "tt" : "ig";
    const year = yearNow(), yPosts = s.posts.filter((p) => p.mine && p.year === year).length;
    const prior = Math.sqrt(clamp(s.popularity, 0, 100) / 100), qf = quality / 100;
    const postureReach = s.posture === "flamboyant" ? 1.15 : s.posture === "discrete" ? 0.88 : 1.04;
    const postureGain = s.posture === "flamboyant" ? 1.1 : s.posture === "discrete" ? 0.85 : 1;
    const reachBase = (120 + Math.sqrt(Math.max(1, s.followers)) * rint(14, 42) + quality * 14) * (1 + s.popularity / 200 + s.influence / 300) * (1 + st.lifestyle / 250) * postureReach;
    const views = Math.round(reachBase * rnd(7, 20) * (c.format === "Live Stream" ? 2 : 1) * (quality < 30 ? 0.5 : 1) * (yPosts >= 8 ? 0.55 : 1));
    const engRate = clamp((quality / 480 + s.popularity / 1000 + s.celebrity / 1200 + looks * 0.12 + rnd(-0.015, 0.02)) * (s.posture === "professional" ? 1.08 : 1), 0.006, 0.32);
    const likes = Math.round(views * engRate);
    const reposts = Math.round(likes * clamp(0.015 + qf * 0.06 + rnd(0, 0.02), 0.01, 0.12));
    const commentNames = [...new Set([...npcsKnown().slice(0, 8), ...NPC_NAMES])];
    const comments = [];
    const nC = 100;
    for (let i = 0; i < nC; i++) comments.push({ id: "c" + s.uid++, user: pick(commentNames), text: pick(COMMENT_TEXTS), likes: rint(3, 400) });
    (c.tagged || []).slice(0, 3).forEach((nm) => comments.push({ id: "c" + s.uid++, user: nm, text: pick(["So glad you were there!", "Thank you for having me!", "Unforgettable night.", "You are the best."]), likes: rint(10, 600) }));
    comments.length = Math.min(comments.length, 100);
    const commentTotal = Math.max(1000, Math.round(likes * (0.02 + rnd(0, 0.05))) + (c.tagged || []).length);
    const gain = quality >= 45 ? Math.round((40 + views * 0.012) * (0.25 + qf) * (0.35 + prior) * (1 + s.celebrity / 220) * (1 + st.lifestyle / 300) * postureGain) : 0;
    const lossRate = quality < 35 ? clamp((40 - quality) / 2200, 0.004, 0.03) : quality < 45 ? 0.0015 : 0;
    const lost = Math.round(Math.max(0, s.followers) * lossRate * rnd(0.6, 1.4));
    const post = {
      id, mine: true, author: s.name, handle: s.handle, format: c.format, flex: flex.id, title: `${flex.name}: ${asset.name}`,
      caption, location: loc, tags, tagged: (c.tagged || []).slice(), icon: asset.icon, photo: photo.name, photoImg, year,
      ts: Date.now(), likes, views, comments, commentTotal, reposts, shares: reposts, saved: false, liked: false, reposted: false,
      asset: asset.name, app: appKey, quality, engagement: Math.round(engRate * 10000) / 100, followersGained: gain, followersLost: lost, reactions: [],
    };
    s.posts.push(post);
    s.followers = Math.max(0, s.followers + gain - lost);
    s.followersGained += gain;
    s.followersLost += lost;
    s.likes += likes;
    s.shares += reposts;
    s.lastPostAt = Date.now();
    s.engagementRate = Math.round(engRate * 1000) / 10;
    s.influence = clamp(Math.round(s.influence + (quality - 40) * 0.14 + (quality >= 55 ? 2 : 0)), 0, 100);
    s.popularity = clamp(Math.round(s.popularity + (quality - 35) * 0.22 + gain / 300 - lost / 120 + reposts / 200), 0, 100);
    s.celebrity = clamp(Math.round(s.celebrity + Math.max(0, quality - 45) * 0.22 + gain / 500), 0, 100);
    s.brand = clamp(Math.round(s.brand + (["mansion", "penthouse", "jet", "yacht", "networth", "car", "watch", "jewelry"].includes(flex.id) ? 2.5 : 0.8) * (0.5 + qf)), 0, 100);
    if (c.format === "Story" || appKey === "sc") s.stories.unshift({ id: "st" + s.uid++, author: s.name, mine: true, icon: asset.icon, photo: photo.name, text: caption, year, app: appKey });
    rememberTagged(c.tagged, flex.name);
    const ll = (state.luxLife ||= {});
    if (!Array.isArray(ll.moments)) ll.moments = [];
    ll.moments.push({ id: "m" + s.uid++, type: "post", text: caption.slice(0, 60), year, shared: 1 });
    if (ll.moments.length > 60) ll.moments.shift();
    const socKey = appKey === "tt" ? "tiktok" : appKey === "fb" ? "facebook" : appKey === "sc" ? "snapchat" : "instagram";
    try {
      if (state.social && state.social[socKey] && !state.social[socKey].banned) {
        state.social[socKey].subs = Math.max(0, (Number(state.social[socKey].subs) || 0) + gain - lost);
        state.social[socKey].views = (Number(state.social[socKey].views) || 0) + views;
      }
    } catch {}
    addNote("emoji/1f4f8.png", `You posted: ${caption.slice(0, 40)} (${fmt(likes)} likes, quality ${quality})`);
    if (gain > 0) addNote("emoji/1f465.png", `${fmt(gain)} new followers`);
    if (lost > 0) addNote("emoji/1f4c9.png", `${fmt(lost)} followers lost`);
    if (typeof state.stats === "object" && state.stats) state.stats.Happiness = clamp((state.stats.Happiness ?? 70) + (quality >= 45 ? 1 : -1), 0, 100);
    const notes = reactions(post, quality, flex, asset);
    consequences(post, quality, flex, asset).forEach((t) => notes.push(t));
    post.comments.length = Math.min(post.comments.length, 100);
    post.commentTotal = Math.max(post.commentTotal, post.comments.length);
    s.privacy = clamp(Math.round(s.privacy - (s.popularity >= 40 ? rint(0, 2) : 0) - (s.posture === "flamboyant" ? 1 : 0)), 0, 100);
    if (s.career) {
      const cc = careerOf(s.career);
      s.careerXp += cc && cc.flex.includes(flex.id) ? rint(8, 16) : rint(2, 5);
    } else s.careerXp += 1;
    const lead = generateLead();
    if (lead) notes.push(`Brand offer: ${lead.type} from ${lead.brand}`);
    const inv = maybeInvite();
    if (inv) notes.push(`New invitation: ${inv.type} from ${inv.from}`);
    refresh();
    sayIt(`I posted ${post.title} on social media. Quality ${quality}/100. It got ${fmt(views)} views, ${fmt(likes)} likes, ${fmt(commentTotal)} comments, +${fmt(gain)} and -${fmt(lost)} followers.`);
    notify("Posted!", `${esc(post.title)} is live.<br><br>Quality ${quality}/100 · ${fmt(views)} views · ${fmt(likes)} likes · ${fmt(commentTotal)} comments · ${post.engagement}% engagement · +${fmt(gain)} / -${fmt(lost)} followers.${notes.length ? `<br><br>${notes.slice(0, 4).map(esc).join("<br>")}` : ""}`);
    return post;
  }
  function toggleLike(id) {
    const p = postById(id);
    if (!p) return;
    p.liked = !p.liked;
    p.likes = Math.max(0, (Number(p.likes) || 0) + (p.liked ? 1 : -1));
    if (p.liked && !p.mine) addNote("emoji/2764-fe0f.png", `You liked ${p.author}'s post`);
  }
  function addComment(id, text) {
    const p = postById(id);
    const t = String(text || "").trim();
    if (!p || !t) return;
    p.comments.unshift({ id: "c" + S().uid++, user: S().name, text: t.slice(0, 140), likes: 0, mine: true });
    p.commentTotal = (Number(p.commentTotal) || p.comments.length) + 1;
    if (p.mine) {
      p.likes = (Number(p.likes) || 0) + rint(1, 3);
      const nm = pick(npcsKnown().length ? npcsKnown() : NPC_NAMES);
      p.comments.unshift({ id: "c" + S().uid++, user: nm, text: pick(COMMENT_TEXTS), likes: rint(1, 50) });
      p.commentTotal += 1;
      addNote("emoji/1f4ac.png", `${nm} commented on your post`);
    }
    p.comments.length = Math.min(p.comments.length, 100);
    addNote("emoji/1f4ac.png", `You commented on ${p.author}'s post`);
  }
  function likeComment(postId, cid) {
    const p = postById(postId);
    if (!p) return;
    const c = p.comments.find((x) => x.id === cid);
    if (!c) return;
    c.liked = !c.liked;
    c.likes = Math.max(0, (Number(c.likes) || 0) + (c.liked ? 1 : -1));
  }
  function repostPost(id) {
    const p = postById(id);
    if (!p) return;
    p.reposted = !p.reposted;
    p.reposts = Math.max(0, (Number(p.reposts) || 0) + (p.reposted ? 1 : -1));
    if (p.reposted) addNote("emoji/1f501.png", `You reposted ${p.mine ? "your post" : p.author + "'s post"}`);
    notify(p.reposted ? "Reposted" : "Repost removed", p.reposted ? `You shared ${esc(p.author)}'s post to your profile.` : "The repost was removed.", render);
  }
  function toggleSave(id) {
    const p = postById(id);
    if (!p) return;
    p.saved = !p.saved;
    notify(p.saved ? "Saved" : "Removed", p.saved ? "Saved to your collection." : "Removed from saved posts.", render);
  }
  function shareToStory(id) {
    const p = postById(id);
    if (!p) return;
    const s = S();
    s.stories.unshift({ id: "st" + s.uid++, author: s.name, mine: true, icon: p.icon, photo: p.photo, text: p.caption, year: yearNow(), app: p.app || postApp(p) });
    addNote("emoji/1f4f8.png", "Added to your story");
    notify("Story", "Added to your story.", render);
  }
  function followAccount(name) {
    const s = S();
    const i = s.followed.indexOf(name);
    if (i >= 0) {
      s.followed.splice(i, 1);
      s.following = Math.max(0, s.following - 1);
    } else {
      s.followed.push(name);
      s.following++;
      s.followers += rint(2, 25);
    }
    render();
  }
  function editBio() {
    promptText("Edit profile", S().bio, (v) => {
      if (v) S().bio = v.slice(0, 120);
      render();
    });
  }
  function promptText(title, value, onOk) {
    if (typeof document === "undefined") return onOk && onOk(value);
    const w = document.createElement("div");
    w.className = "ios-wrap";
    w.innerHTML = `<div class="ios-box"><h4>${esc(title)}</h4><input id="lsPrompt" type="text" maxlength="140" value="${esc(value || "")}" autocomplete="off"><button data-y="1">Save</button><button data-y="0"><b>Cancel</b></button></div>`;
    const inp = w.querySelector("#lsPrompt");
    w.querySelectorAll("button").forEach((b) => {
      b.onclick = () => {
        const ok = b.dataset.y === "1", v = ok && inp ? inp.value.trim() : "";
        w.remove();
        if (ok) onOk(v);
      };
    });
    (document.querySelector(".phone") || document.body).append(w);
    setTimeout(() => inp && inp.focus(), 50);
  }

  // ------------------------------------------------------------------ navigation state
  let nav = { screen: "hub", app: "ig", tab: "home", postId: null, commentId: null, storyId: null, storyIndex: null, dmName: null, compose: null, live: null, reelIdx: 0, classic: null };
  let liveTimer = null, liveInterval = null, classicOpenAccount = null;
  const clearLive = () => {
    if (liveInterval) clearInterval(liveInterval);
    if (liveTimer) clearTimeout(liveTimer);
    liveInterval = liveTimer = null;
  };
  function openApp(app, classic) {
    clearLive();
    nav = { screen: "app", app, tab: app === "sc" ? "camera" : "home", postId: null, commentId: null, storyId: null, storyIndex: null, dmName: null, compose: null, live: null, reelIdx: 0, classic: classic || null };
    render();
  }
  function classicAccountKey() {
    if (typeof state === "undefined" || !state.social) return null;
    const want = nav.app === "ig" ? "instagram" : nav.app === "tt" ? "tiktok" : nav.app === "sc" ? "snapchat" : "facebook";
    for (const k of Object.keys(state.social)) {
      const base = typeof socBase === "function" ? String(socBase(k) || "") : k.split("~")[0];
      const a = state.social[k];
      if (base.toLowerCase() === want && a && !a.stranger) return k;
    }
    return null;
  }
  function openHub() {
    clearLive();
    nav.screen = "hub";
    render();
  }
  function defaultCompose(app) {
    const first = FLEX.find((f) => flexUnlocked(f.id)) || FLEX[0];
    return { app: app || "ig", format: app === "sc" ? "Story" : "Photo", flexId: first.id, assetIdx: 0, locIdx: 0, styleIdx: 0, tagged: [], desc: "", tags: "#luxury #lifestyle", customLoc: "" };
  }
  function openCompose(app) {
    clearLive();
    nav.screen = "compose";
    nav.compose = defaultCompose(app);
    render();
  }
  function startLive(c) {
    const post = publishPost({ ...c, format: "Live Stream" });
    const post2 = S().posts[S().posts.length - 1];
    clearLive();
    nav.screen = "live";
    nav.live = { post: post2, viewers: rint(1200, 9000), comments: [], started: Date.now(), seconds: 0 };
    liveInterval = setInterval(() => {
      if (nav.screen !== "live" || !nav.live) return clearLive();
      const lv = nav.live;
      lv.seconds++;
      lv.viewers += rint(20, 420);
      const nm = pick([...npcsKnown(), ...NPC_NAMES]);
      lv.comments.push({ user: nm, text: pick(["Unbelievable!", "This is live?!", "Legend.", "Watching from Monaco.", "Goals!", "Tell us the secret!", "Unreal view."]) });
      if (lv.comments.length > 20) lv.comments.shift();
      const v = document.getElementById("lsLiveViewers"), c = document.getElementById("lsLiveComments");
      if (v) v.textContent = fmt(lv.viewers);
      if (c) c.innerHTML = lv.comments.slice(-6).map((x) => `<div><b>${esc(x.user)}</b> ${esc(x.text)}</div>`).join("");
    }, 1200);
    render();
  }
  function endLive() {
    if (!nav.live) return openHub();
    const p = nav.live.post, add = Math.round(p.views * rnd(0.15, 0.4));
    p.views = Math.round((p.views || 0) + add);
    p.likes = Math.round((p.likes || 0) + add * rnd(0.08, 0.14));
    const s = S();
    s.followers += Math.round(add * rnd(0.02, 0.05));
    p.caption = (p.caption || "") + " (Live replay)";
    publishDoneCleanup();
    clearLive();
    nav.live = null;
    nav.screen = "app";
    nav.tab = "home";
    sayIt(`My live stream ended with ${fmt(p.views)} views and ${fmt(p.likes)} likes.`);
    notify("Live ended", `Your live stream got ${fmt(p.views)} views, ${fmt(p.likes)} likes and more followers.`);
    render();
  }
  const publishDoneCleanup = () => {};

  // ------------------------------------------------------------------ render: shell + CSS
  const CSS = `
.ls{background:#000;color:#fff;min-height:100%;width:100%;max-width:480px;margin:0 auto;padding:0 0 74px;font-family:-apple-system,"Segoe UI",Roboto,"Avenir Next",sans-serif;position:relative;overflow:hidden;font-size:14px}
#screen:has(.ls){background:#000}
#sList:has(>.ls){padding:0!important;background:#000}
.ls *{box-sizing:border-box}
.ls .ls-top{display:flex;align-items:center;justify-content:space-between;padding:14px 14px 8px;font-weight:700;font-size:19px}
.ls.ig .ls-brand{font-family:Georgia,serif;font-style:italic;font-size:23px;color:#fff}
.ls.tt .ls-brand{font-weight:900;font-size:20px;letter-spacing:.5px}
.ls .ls-ico{width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;font-size:20px;line-height:1}
.ls .ls-btn{cursor:pointer}
.ls .ls-stories{display:flex;gap:14px;overflow-x:auto;padding:8px 14px 12px;scrollbar-width:none}
.ls .ls-story{flex:none;width:68px;text-align:center}
.ls .ls-ring{width:64px;height:64px;border-radius:50%;padding:3px;background:conic-gradient(#f09433,#e6683c,#dc2743,#cc2366,#bc1888)}
.ls .ls-ring>div{width:100%;height:100%;border-radius:50%;background:#111;display:flex;align-items:center;justify-content:center;overflow:hidden}
.ls .ls-ring img{width:60%;height:60%;object-fit:contain}
.ls .ls-story small{display:block;margin-top:4px;font-size:10px;color:#ddd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ls .ls-post{border-bottom:1px solid #1c1c1e;padding-bottom:10px;margin-bottom:6px}
.ls .ls-ph{display:flex;align-items:center;gap:8px;padding:10px 12px}
.ls .ls-av{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;color:#fff;flex:none}
.ls .ls-ph b{font-size:13px}
.ls .ls-ph span{font-size:11px;color:#9a9a9a;display:block}
.ls .ls-img{width:100%;aspect-ratio:4/5;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative}
.ls .ls-img img{width:38%;max-width:140px;object-fit:contain;filter:drop-shadow(0 8px 18px rgba(0,0,0,.4))}
.ls .ls-img .ls-tagloc{position:absolute;left:10px;bottom:10px;background:rgba(0,0,0,.45);padding:3px 8px;border-radius:8px;font-size:11px}
.ls .ls-img .ls-format{position:absolute;right:10px;top:10px;background:rgba(0,0,0,.45);padding:3px 8px;border-radius:8px;font-size:10px}
.ls .ls-actions{display:flex;align-items:center;gap:16px;padding:8px 12px 4px;font-size:21px}
.ls .ls-actions .ls-right{margin-left:auto;display:flex;gap:14px}
.ls .ls-actions [data-ls].on{color:#ff3040}
.ls .ls-likes{padding:0 12px;font-weight:700;font-size:13px}
.ls .ls-cap{padding:4px 12px;font-size:13px;line-height:1.4;word-break:break-word}
.ls .ls-cap b{font-weight:700}
.ls .ls-cap .ls-tag{color:#3897f0}
.ls .ls-cm{padding:4px 12px;color:#8e8e93;font-size:13px;cursor:pointer}
.ls .ls-time{padding:4px 12px 0;color:#8e8e93;font-size:10px;text-transform:uppercase}
.ls .ls-ig-nav,.ls .ls-tt-nav{position:sticky;bottom:0;display:flex;justify-content:space-around;align-items:center;background:#000;border-top:1px solid #262626;padding:9px 0 11px;z-index:5}
.ls .ls-ig-nav .ls-ico,.ls .ls-tt-nav .ls-ico{font-size:23px;cursor:pointer}
.ls .ls-tt-nav .ls-plus{background:linear-gradient(135deg,#25f4ee,#fe2c55);color:#000;border-radius:8px;padding:3px 14px;font-weight:900}
.ls .ls-grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.ls .ls-cell{aspect-ratio:1;display:flex;align-items:center;justify-content:center;position:relative;cursor:pointer;overflow:hidden}
.ls .ls-cell img{width:44%;object-fit:contain}
.ls .ls-cell .ls-views{position:absolute;left:6px;bottom:4px;font-size:11px;font-weight:700;text-shadow:0 1px 3px #000}
.ls .ls-prof{padding:8px 14px}
.ls .ls-prow{display:flex;align-items:center;gap:20px;margin-bottom:10px}
.ls .ls-pav{width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045);display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;flex:none}
.ls .ls-stats{display:flex;gap:18px;flex:1;justify-content:space-around;text-align:center}
.ls .ls-stats b{display:block;font-size:16px}
.ls .ls-stats span{font-size:11px;color:#ccc}
.ls .ls-bio{padding:0 14px 10px;font-size:13px;line-height:1.45;white-space:pre-wrap}
.ls .ls-pbtn{display:flex;gap:8px;padding:0 14px 12px}
.ls .ls-pbtn div{flex:1;text-align:center;background:#262626;border-radius:8px;padding:8px 4px;font-weight:700;font-size:13px;cursor:pointer}
.ls .ls-tt-feed{position:relative;height:560px;display:flex;flex-direction:column;justify-content:center}
.ls .ls-tt-video{height:560px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative}
.ls .ls-tt-video .ls-icon{font-size:88px;line-height:1;filter:drop-shadow(0 10px 24px rgba(0,0,0,.45))}
.ls .ls-tt-rail{position:absolute;right:10px;bottom:96px;display:flex;flex-direction:column;align-items:center;gap:18px;font-size:11px;text-align:center}
.ls .ls-tt-rail .ls-ico{font-size:28px;display:block}
.ls .ls-tt-rail .ls-num{font-weight:700;font-size:11px}
.ls .ls-tt-cap{position:absolute;left:12px;right:74px;bottom:86px;font-size:13px;line-height:1.4;text-shadow:0 1px 4px #000}
.ls .ls-tt-cap b{display:block;font-size:15px;margin-bottom:2px}
.ls .ls-tt-top{display:flex;justify-content:center;gap:22px;padding:12px;font-weight:700;color:#8e8e93}
.ls .ls-tt-top .on{color:#fff;border-bottom:2px solid #fff;padding-bottom:4px}
.ls .ls-tt-reel-sw{position:absolute;top:50%;left:6px;right:6px;display:flex;justify-content:space-between;z-index:4;pointer-events:none}
.ls .ls-tt-reel-sw span{pointer-events:auto;background:rgba(0,0,0,.45);border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer}
.ls .ls-row{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #1c1c1e}
.ls .ls-row img{width:32px;height:32px;object-fit:contain}
.ls .ls-row .ls-t{flex:1;min-width:0}
.ls .ls-row b{display:block;font-size:13px}
.ls .ls-row span{display:block;font-size:11px;color:#9a9a9a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ls .ls-row .ls-go{font-size:20px;color:#8e8e93}
.ls .ls-sec{padding:12px 14px 6px;font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#8e8e93;font-weight:700}
.ls .ls-hub{padding:14px}
.ls .ls-hub h2{margin:4px 0 10px;font-size:22px}
.ls .ls-hub .ls-appcard{display:flex;align-items:center;gap:14px;background:#111;border:1px solid #262626;border-radius:14px;padding:14px;margin-bottom:12px;cursor:pointer}
.ls .ls-hub .ls-appcard .ls-big{width:54px;height:54px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:28px;flex:none}
.ls .ls-hub .ls-appcard b{font-size:16px;display:block}
.ls .ls-hub .ls-appcard span{font-size:12px;color:#9a9a9a}
.ls .ls-cmts{padding:12px}
.ls .ls-cmts .ls-cm{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #1c1c1e;color:#fff;font-size:13px}
.ls .ls-cmts .ls-cm .ls-cm-l{color:#8e8e93;background:none;border:none;font-size:16px;padding:0 4px;cursor:pointer}
.ls .ls-cmts .ls-cm.liked .ls-cm-l{color:#ff3040}
.ls .ls-cmts .ls-cm b{font-size:12px;display:block}
.ls .ls-cmts .ls-cm small{color:#8e8e93;font-size:10px}
.ls .ls-inputbar{display:flex;gap:8px;align-items:center;padding:10px 14px;border-top:1px solid #262626;background:#000;position:sticky;bottom:0}
.ls .ls-inputbar input,.ls .ls-inputbar textarea{flex:1;background:#1c1c1e;border:none;border-radius:18px;padding:9px 13px;color:#fff;font-size:13px;outline:none;font-family:inherit}
.ls .ls-inputbar button{background:none;border:none;color:#3897f0;font-weight:700;font-size:13px;cursor:pointer}
.ls .ls-live{position:relative;height:580px;height:calc((100vh - var(--safe-top,0px)) / var(--pcz,1) - 140px);height:calc((100dvh - var(--safe-top,0px)) / var(--pcz,1) - 140px);min-height:380px;max-height:580px;background:linear-gradient(160deg,#1a0530,#7b1fa2,#e91e63);display:flex;flex-direction:column;justify-content:space-between;padding:12px}
.ls .ls-live .ls-livetop{display:flex;align-items:center;gap:8px;font-weight:700}
.ls .ls-live .ls-badge{background:#e53935;padding:3px 7px;border-radius:4px;font-size:11px;font-weight:800}
.ls .ls-live .ls-livebody{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.ls .ls-live .ls-livebody img{width:42%;max-width:150px;margin-bottom:12px;filter:drop-shadow(0 8px 20px rgba(0,0,0,.45))}
.ls .ls-live .ls-livecm{position:absolute;left:12px;right:12px;bottom:64px;font-size:12px;line-height:1.55;text-shadow:0 1px 3px #000}
.ls .ls-live .ls-livecm div{margin:2px 0}
.ls .ls-live .ls-livecm b{color:#ffe082}
.ls .ls-live button{background:#fff;color:#000;border:none;border-radius:20px;padding:10px;font-weight:800;cursor:pointer;width:100%}
.ls .ls-storyview{position:relative;height:600px;height:calc((100vh - var(--safe-top,0px)) / var(--pcz,1) - 140px);height:calc((100dvh - var(--safe-top,0px)) / var(--pcz,1) - 140px);min-height:380px;max-height:600px;background:#000;display:flex;flex-direction:column}
.ls .ls-bars{position:absolute;top:8px;left:10px;right:10px;display:flex;gap:4px;z-index:2}
.ls .ls-bars i{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.35)}
.ls .ls-bars i.on{background:#fff}
.ls .ls-storycard{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;margin:34px 10px 64px;border-radius:14px;position:relative;text-align:center;padding:16px}
.ls .ls-storycard img{width:34%;max-width:120px;filter:drop-shadow(0 8px 18px rgba(0,0,0,.45))}
.ls .ls-storycard p{font-size:14px;line-height:1.45;margin:12px 0 0;text-shadow:0 1px 4px #000}
.ls .ls-storycard .ls-sh{position:absolute;left:10px;top:10px;display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px}
.ls .ls-storyview .ls-send{display:flex;gap:8px;padding:10px 14px;background:#000}
.ls .ls-storyview .ls-send input{flex:1;border-radius:18px;border:1px solid #444;background:none;color:#fff;padding:8px 12px;font-size:12px}
.ls .ls-storyview .ls-x{position:absolute;right:12px;top:28px;font-size:24px;z-index:3;cursor:pointer;text-shadow:0 1px 3px #000}
.ls .ls-story-prev,.ls .ls-story-next{position:absolute;top:34px;bottom:64px;width:32%;z-index:2;cursor:pointer}
.ls .ls-story-prev{left:0}.ls .ls-story-next{right:0}
.ls .ls-dm{padding:12px 14px;display:flex;flex-direction:column;gap:8px;min-height:300px}
.ls .ls-dm-msg{max-width:78%;padding:9px 12px;border-radius:16px;font-size:13px;line-height:1.35;animation:lsFadeUp .2s ease}
.ls .ls-dm-msg.me{align-self:flex-end;background:#3797f0;color:#fff;border-bottom-right-radius:4px}
.ls .ls-dm-msg.them{align-self:flex-start;background:#262626;color:#fff;border-bottom-left-radius:4px}
.ls .ls-dm-meta{font-size:10px;color:rgba(255,255,255,.7);margin-top:3px;text-align:right}
.ls .ls-dm-typing{align-self:flex-start;color:#8e8e93;font-size:12px;padding:6px 10px}
.ls .ls-unread{background:#ff3040;color:#fff;border-radius:9px;padding:1px 6px;font-size:10px}
@keyframes lsPop{0%{transform:scale(1)}40%{transform:scale(1.45)}70%{transform:scale(.9)}100%{transform:scale(1)}}
@keyframes lsFadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes lsSlideUp{from{opacity:.4;transform:translateY(18px)}to{opacity:1;transform:none}}
@keyframes lsShare{0%{transform:translate(0,0) scale(1)}50%{transform:translate(2px,-2px) scale(1.2)}100%{transform:none}}
.ls .ls-act.on .ls-svg{animation:lsPop .35s ease}
.ls .ls-act[data-ls^="share"]:active .ls-svg{animation:lsShare .35s ease}
.ls .ls-act:active{transform:scale(.86)}
.ls .ls-cmts{animation:lsFadeUp .25s ease}
.ls .ls-post{animation:lsFadeUp .25s ease}
.ls .ls-tt-video{animation:lsSlideUp .28s ease}
.ls .ls-compose{padding:14px}
.ls .ls-compose textarea{width:100%;min-height:70px;background:#1c1c1e;color:#fff;border:none;border-radius:12px;padding:10px;font-size:13px;font-family:inherit;resize:vertical}
.ls .ls-compose input[type=text]{width:100%;background:#1c1c1e;color:#fff;border:none;border-radius:12px;padding:10px;font-size:13px;font-family:inherit}
.ls .ls-compose .ls-lbl{font-size:11px;color:#8e8e93;margin:12px 0 5px;text-transform:uppercase;letter-spacing:.5px;font-weight:700}
.ls .ls-tagged{display:flex;flex-wrap:wrap;gap:8px}
.ls .ls-tagchip{padding:6px 11px;border-radius:16px;background:#1c1c1e;font-size:12px;cursor:pointer;border:1px solid #2c2c2e}
.ls .ls-tagchip.on{background:#3897f0;border-color:#3897f0;color:#fff}
.ls .ls-preview{width:100%;aspect-ratio:4/5;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;margin-top:10px;overflow:hidden}
.ls .ls-preview img{width:34%;object-fit:contain;filter:drop-shadow(0 8px 18px rgba(0,0,0,.4))}
.ls .ls-preview small{margin-top:10px;font-size:11px;background:rgba(0,0,0,.4);padding:3px 9px;border-radius:9px}
.ls .ls-postbtn{text-align:center;background:linear-gradient(90deg,#833ab4,#fd1d1d,#fcb045);padding:12px;border-radius:12px;font-weight:800;cursor:pointer;margin-top:14px}
.ls .ls-foot{padding:12px 14px;color:#8e8e93;font-size:11px;line-height:1.45}
.ls .ls-empty{padding:28px;text-align:center;color:#8e8e93;font-size:13px}
/* ===== icon-based 1:1 Instagram & TikTok layout ===== */
.ls{padding-bottom:82px;background:#000;color:#fff}
.ls .ls-svg{width:24px;height:24px;display:block;flex:none}
.ls .ls-lock{width:13px;height:13px}
.ls .ls-ico{width:34px;height:34px;font-size:0;color:#f5f5f5;cursor:pointer}
.ls .ls-top{height:54px;padding:0 14px;display:flex;align-items:center;gap:8px;font-size:17px}
.ls.ig .ls-ig-logo{font-family:"Segoe Script","Lucida Handwriting","Brush Script MT",cursive;font-size:26px;font-weight:400;letter-spacing:-.8px;color:#fff;line-height:1;padding-bottom:2px}
.ls .ls-topr{display:flex;align-items:center;gap:6px;margin-left:auto}
.ls .ls-topl{display:flex;align-items:center;gap:4px;font-size:17px;font-weight:700;color:#fff}
.ls .ls-ig-reelTitle{flex:1;text-align:center;font-size:17px;font-weight:700}
.ls .ls-stories{padding:10px 10px 12px;gap:15px}
.ls .ls-story{width:66px}
.ls .ls-ring{width:66px;height:66px;padding:2.5px;position:relative}
.ls .ls-ring>div{background:#000;border:2.5px solid #000}
.ls .ls-ring img{width:64%;height:64%}
.ls .ls-addbadge{position:absolute;right:1px;bottom:1px;width:20px;height:20px;border-radius:50%;background:#0095f6;border:2px solid #000;display:flex;align-items:center;justify-content:center;color:#fff}
.ls .ls-addbadge .ls-svg{width:12px;height:12px}
.ls .ls-story small{font-size:11px;color:#f5f5f5;margin-top:5px}
.ls .ls-post{border-bottom:1px solid #121212;padding-bottom:12px;margin-bottom:2px}
.ls .ls-ph{padding:10px 12px 8px;gap:9px}
.ls .ls-av{width:34px;height:34px;font-size:12px;border:1px solid #262626}
.ls .ls-phmeta{flex:1;min-width:0;line-height:1.25}
.ls .ls-ph b{font-size:13px;font-weight:600;color:#f5f5f5}
.ls .ls-ph span{font-size:11px;color:#a8a8a8}
.ls .ls-you{color:#a8a8a8;font-weight:400;font-size:11px}
.ls .ls-dots{cursor:pointer;color:#f5f5f5;width:28px;height:28px}
.ls .ls-img{aspect-ratio:4/5;width:100%;display:flex;align-items:center;justify-content:center;position:relative}
.ls .ls-img::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.12),rgba(0,0,0,.28));pointer-events:none}
.ls .ls-img img{width:42%;max-width:150px;position:relative;z-index:1;filter:drop-shadow(0 10px 20px rgba(0,0,0,.45))}
.ls .ls-img .ls-photo{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;z-index:0;filter:none}
.ls .ls-img .ls-photo-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.02),rgba(0,0,0,.38));z-index:1;pointer-events:none}
.ls .ls-img .ls-tagloc,.ls .ls-img .ls-format,.ls .ls-img .ls-playbadge,.ls .ls-img .ls-carousel{z-index:2}
.ls .ls-tagloc{position:absolute;left:10px;bottom:10px;z-index:2;display:flex;align-items:center;gap:4px;background:rgba(0,0,0,.55);backdrop-filter:blur(8px);padding:4px 8px;border-radius:10px;font-size:11px;font-weight:600}
.ls .ls-tagloc .ls-svg{width:12px;height:12px}
.ls .ls-format{position:absolute;right:10px;top:10px;z-index:2;background:rgba(0,0,0,.55);backdrop-filter:blur(8px);padding:4px 8px;border-radius:10px;font-size:10px;font-weight:600}
.ls .ls-actions{gap:14px;padding:8px 10px 2px;align-items:center}
.ls .ls-act{width:34px;height:34px;display:flex;align-items:center;justify-content:center;color:#f5f5f5;cursor:pointer}
.ls .ls-act.on{color:#ff3040}
.ls .ls-act .ls-svg{width:25px;height:25px}
.ls .ls-actions .ls-right{margin-left:auto}
.ls .ls-likes{padding:2px 12px 3px;font-size:13px;font-weight:600}
.ls .ls-cap{padding:2px 12px 3px;font-size:13px;line-height:1.4}
.ls .ls-cap b{font-weight:600}
.ls .ls-cm{padding:2px 12px;font-size:12px;color:#a8a8a8}
.ls .ls-time{padding:4px 12px 0;color:#737373;font-size:10px;text-transform:uppercase;letter-spacing:.2px}
.ls .ls-ig-nav{position:sticky;bottom:0;background:#000;border-top:1px solid #262626;display:flex;align-items:center;justify-content:space-around;padding:8px 8px 10px;height:54px;z-index:6}
.ls .ls-ig-nav>span{width:44px;height:38px;display:flex;align-items:center;justify-content:center;color:#f5f5f5;cursor:pointer}
.ls .ls-ig-nav .ls-svg{width:26px;height:26px}
.ls.tt .ls-top.ls-tt-header{padding:8px 10px;height:50px}
.ls .ls-tt-tabs{flex:1;display:flex;justify-content:center;gap:20px;font-size:15px;font-weight:600;color:rgba(255,255,255,.62)}
.ls .ls-tt-tabs span{cursor:pointer;padding-bottom:5px;border-bottom:2px solid transparent}
.ls .ls-tt-tabs span.on{color:#fff;font-weight:800;border-color:#fff}
.ls .ls-tt-feed{height:calc((100vh - var(--safe-top,0px)) / var(--pcz,1) - 130px);height:calc((100dvh - var(--safe-top,0px)) / var(--pcz,1) - 130px);min-height:380px;max-height:600px;background:#000;position:relative;overflow:hidden;touch-action:none;user-select:none}
.ls .ls-tt-video{height:100%;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}
.ls .ls-tt-video::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.18),transparent 30%,transparent 55%,rgba(0,0,0,.65));pointer-events:none}
.ls .ls-tt-video .ls-icon{position:relative;z-index:1}
.ls .ls-tt-video .ls-icon img{width:112px;height:112px;filter:drop-shadow(0 14px 28px rgba(0,0,0,.5))}
.ls .ls-tt-rail{right:8px;bottom:90px;gap:16px;z-index:3;position:absolute;display:flex;flex-direction:column;align-items:center;margin:0;padding:0}
.ls .ls-tt-av{position:relative;margin-bottom:4px}
.ls .ls-tt-av .ls-av{width:46px;height:46px;border:2px solid #fff;font-size:15px}
.ls .ls-followbadge{width:22px;height:22px;border-radius:50%;background:#fe2c55;color:#fff;display:flex;align-items:center;justify-content:center;margin:-11px auto 0;position:relative;z-index:2;cursor:pointer}
.ls .ls-followbadge .ls-svg{width:13px;height:13px}
.ls .ls-tt-act{display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.ls .ls-tt-act .ls-svg{width:32px;height:32px}
.ls .ls-tt-act.liked{color:#fe2c55}
.ls .ls-tt-act.saved{color:#face15}
.ls .ls-num{font-weight:600;font-size:12px}
.ls .ls-disc{width:42px;height:42px;border-radius:50%;background:#111;border:7px solid #2a2a2a;display:flex;align-items:center;justify-content:center;overflow:hidden;animation:lsSpin 5s linear infinite}
.ls .ls-disc img{width:60%;height:60%;object-fit:contain}
@keyframes lsSpin{to{transform:rotate(360deg)}}
.ls .ls-tt-cap{left:12px;right:78px;bottom:24px;font-size:13px;line-height:1.38;z-index:3;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.65)}
.ls .ls-tt-cap b{display:block;font-size:15px;font-weight:700;margin-bottom:3px}
.ls .ls-tt-cap .ls-tag{color:#fff;font-weight:600}
.ls .ls-tt-music{display:flex;align-items:center;gap:6px;margin-top:7px;font-size:12px;opacity:.95}
.ls .ls-tt-music .ls-svg{width:14px;height:14px}
.ls .ls-tt-music span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}
.ls .ls-tt-reel-sw span{background:rgba(255,255,255,.12);border:none;color:#fff;display:flex;align-items:center;justify-content:center}
.ls .ls-tt-reel-sw span .ls-svg{width:16px;height:16px}
.ls .ls-tt-nav{height:58px;padding:4px 6px 6px;border-top:1px solid #1c1c1e;display:flex;align-items:center;justify-content:space-around;background:#000;position:sticky;bottom:0;z-index:6}
.ls .ls-tt-nav .ls-tab{display:flex;flex-direction:column;align-items:center;gap:2px;color:rgba(255,255,255,.62);cursor:pointer;width:56px;font-size:10px;font-weight:500}
.ls .ls-tt-nav .ls-tab .ls-svg{width:25px;height:25px}
.ls .ls-tt-nav .ls-tab.on{color:#fff}
.ls .ls-tt-nav .ls-create{position:relative;width:44px;height:30px;border-radius:9px;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#000;box-shadow:-3px 0 0 #25f4ee,3px 0 0 #fe2c55}
.ls .ls-tt-nav .ls-create .ls-svg{width:18px;height:18px;stroke-width:2.6}
.ls .ls-prof{padding:12px 16px 6px}
.ls .ls-prof .ls-prow{gap:22px;align-items:center;margin-bottom:12px}
.ls .ls-prof .ls-pav{width:86px;height:86px;font-size:30px;border:2px solid #262626}
.ls .ls-stats{gap:0;justify-content:space-around}
.ls .ls-stats b{font-size:17px;font-weight:600}
.ls .ls-stats span{font-size:12px;color:#f5f5f5}
.ls .ls-bio{padding:0 16px 12px;font-size:13px;line-height:1.45}
.ls .ls-pbtn{padding:0 16px 14px;gap:6px}
.ls .ls-pbtn div{background:#262626;border-radius:8px;padding:8px 4px;font-weight:600;font-size:13px}
.ls .ls-pbtn .ls-btn-icon{flex:0 0 38px;display:flex;align-items:center;justify-content:center}
.ls .ls-pbtn .ls-btn-icon .ls-svg{width:17px;height:17px}
.ls .ls-prof-tabs{display:flex;border-top:1px solid #262626;border-bottom:1px solid #262626}
.ls .ls-prof-tabs span{flex:1;display:flex;justify-content:center;padding:10px 0;color:#8e8e93;cursor:pointer;border-bottom:1px solid transparent}
.ls .ls-prof-tabs span.on{color:#f5f5f5;border-color:#f5f5f5}
.ls .ls-prof-tabs .ls-svg{width:22px;height:22px}
.ls .ls-grid3{gap:2px;background:#000}
.ls .ls-cell{border-radius:0;background-size:cover}
.ls .ls-cell::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.1),rgba(0,0,0,.25));pointer-events:none}
.ls .ls-cell img{width:46%;position:relative;z-index:1}
.ls .ls-cell .ls-views{display:flex;align-items:center;gap:4px;left:7px;bottom:6px;z-index:2;font-size:11px;text-shadow:0 1px 3px rgba(0,0,0,.8)}
.ls .ls-cell .ls-views .ls-svg{width:13px;height:13px}
.ls .ls-tt-handle{flex:1;text-align:center;display:flex;align-items:center;justify-content:center;gap:4px;font-size:16px;font-weight:700}
.ls .ls-tt-prof{padding:12px 16px 10px;text-align:center}
.ls .ls-tt-prof .ls-pav{width:96px;height:96px;font-size:34px;margin:0 auto 8px;border:1px solid #262626}
.ls .ls-tt-name{font-weight:700;font-size:16px;margin-bottom:10px}
.ls .ls-tt-stats{display:flex;justify-content:center;gap:26px;margin-bottom:12px}
.ls .ls-tt-stats b{display:block;font-size:17px;font-weight:700}
.ls .ls-tt-stats span{font-size:11px;color:#a8a8a8}
.ls .ls-tt-prof .ls-bio{padding:8px 6px 0;font-size:13px;line-height:1.4;text-align:left}
.ls .ls-tt-tabs2{display:flex;border-top:1px solid #1c1c1e}
.ls .ls-tt-tabs2 span{flex:1;display:flex;justify-content:center;padding:10px 0;color:#8e8e93;border-bottom:2px solid transparent}
.ls .ls-tt-tabs2 span.on{color:#fff;border-color:#fff}
.ls .ls-tt-tabs2 .ls-svg{width:22px;height:22px}
.ls .ls-searchbar{flex:1;display:flex;align-items:center;gap:8px;background:#1c1c1e;border-radius:10px;padding:8px 11px;color:#a8a8a8}
.ls .ls-searchbar input{flex:1;background:none;border:none;color:#fff;font-size:14px;outline:none;font-family:inherit}
.ls .ls-searchbar .ls-svg{width:17px;height:17px}
.ls .ls-explore-tabs{display:flex;gap:18px;padding:4px 16px 10px;font-size:13px;font-weight:600;color:#8e8e93}
.ls .ls-explore-tabs span.on{color:#f5f5f5;border-bottom:2px solid #f5f5f5;padding-bottom:5px}
.ls .ls-inbox-tabs{display:flex;gap:16px;padding:6px 16px 12px;font-size:13px;font-weight:700;color:#a8a8a8}
.ls .ls-inbox-tabs span.on{color:#fff}
.ls .ls-hub .ls-appcard .ls-big img{width:34px;height:34px;object-fit:contain}
.ls .ls-hub .ls-appcard .ls-big .ls-svg{width:28px;height:28px;color:#fff}
.ls .ls-compose .ls-go .ls-svg,.ls .ls-row .ls-go .ls-svg{width:16px;height:16px;color:#8e8e93}
.ls .ls-compose .ls-locb{display:flex;align-items:center;gap:6px}
.ls .ls-compose .ls-locb .ls-svg{width:15px;height:15px}
.ls .ls-compose input[type=text]{margin-bottom:6px}
.ls .ls-morefeed{padding:16px 14px;text-align:center;color:#0095f6;font-weight:700;font-size:13px;cursor:pointer;border-top:1px solid #161616}
.ls .ls-verify{width:14px;height:14px;display:inline-block;vertical-align:-2px;margin-left:3px;color:#0095f6}
.ls .ls-carousel{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:5px;z-index:2}
.ls .ls-carousel i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.5)}
.ls .ls-carousel i.on{background:#fff}
.ls .ls-playbadge{position:absolute;top:10px;right:10px;z-index:2;width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;color:#fff}
.ls .ls-playbadge .ls-svg{width:13px;height:13px}
.ls .ls-compose .ls-tagchip[data-ls^="c-idea"]{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ls .ls-logomark{display:flex;align-items:center;justify-content:center;width:100%;height:100%;color:#fff}
.ls .ls-logomark .ls-svg{width:30px;height:30px}
.ls .ls-logomark-tt .ls-svg{width:28px;height:28px;filter:drop-shadow(-1.5px 0 #25f4ee) drop-shadow(1.5px 0 #fe2c55)}
.ls .ls-hub .ls-appcard .ls-big .ls-logomark .ls-svg{width:30px;height:30px;color:#fff}
.ls .ls-tt-progress{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.22);z-index:3}
.ls .ls-tt-progress i{display:block;height:100%;background:rgba(255,255,255,.9);transition:width .2s}
/* Facebook */
.ls.fb{background:#18191A;color:#E4E6EB}
.ls.fb .ls-top{background:#242526;border-bottom:1px solid #3A3B3C;color:#E4E6EB}
.ls.fb .ls-fb-logo{width:34px;height:34px;border-radius:50%;background:#1877F2;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}
.ls.fb .ls-fb-logo .ls-svg{width:24px;height:24px}
.ls.fb .ls-searchbar{flex:1;display:flex;align-items:center;gap:8px;background:#3A3B3C;border-radius:20px;padding:8px 12px;color:#B0B3B8;min-width:0}
.ls.fb .ls-searchbar input{background:none;border:0;outline:0;color:#E4E6EB;font-size:13px;width:100%}
.ls.fb .ls-searchbar .ls-svg{width:16px;height:16px}
.ls.fb .ls-fb-stories{display:flex;gap:8px;overflow-x:auto;padding:10px 12px;border-bottom:1px solid #3A3B3C}
.ls.fb .ls-fb-story{flex:none;width:104px;height:178px;border-radius:10px;overflow:hidden;position:relative;background:#3A3B3C;cursor:pointer}
.ls.fb .ls-fb-story img{width:100%;height:100%;object-fit:cover}
.ls.fb .ls-fb-story span{position:absolute;left:8px;right:6px;bottom:8px;font-size:12px;font-weight:700;text-shadow:0 1px 4px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ls.fb .ls-fb-create{display:flex;align-items:center;gap:10px;background:#242526;border-bottom:1px solid #3A3B3C;padding:10px 12px}
.ls.fb .ls-fb-create .ls-fake{flex:1;background:#3A3B3C;color:#E4E6EB;border-radius:20px;padding:9px 14px;font-size:13px;cursor:pointer}
.ls.fb .ls-fb-tabs{display:flex;justify-content:space-around;border-bottom:1px solid #3A3B3C;padding:8px 0;color:#B0B3B8;font-size:12px;font-weight:600}
.ls.fb .ls-fb-tabs span.on{color:#1877F2;border-bottom:2px solid #1877F2;padding-bottom:6px}
.ls.fb .ls-post{background:#242526;border:1px solid #3A3B3C;border-radius:10px;margin:8px 0;overflow:hidden}
.ls.fb .ls-ph{border-bottom:1px solid #3A3B3C}
.ls.fb .ls-phmeta b,.ls.fb .ls-cap,.ls.fb .ls-likes{color:#E4E6EB}
.ls.fb .ls-phmeta span,.ls.fb .ls-time,.ls.fb .ls-cm{color:#B0B3B8}
.ls.fb .ls-act{color:#B0B3B8}
.ls.fb .ls-act.on{color:#1877F2}
.ls.fb .ls-morefeed{text-align:center;padding:14px;color:#B0B3B8;font-size:13px;cursor:pointer}
.ls.fb .ls-fb-cover{height:150px;background:linear-gradient(135deg,#1877F2,#0a3d91 60%,#111)}
.ls.fb .ls-fb-prof{padding:0 14px 12px;margin-top:-38px;position:relative}
.ls.fb .ls-fb-prof .ls-pav{width:84px;height:84px;border:4px solid #242526;border-radius:50%;background:#1877F2;color:#fff;font-size:30px;display:flex;align-items:center;justify-content:center;font-weight:800}
.ls.fb .ls-fb-prof b{display:block;font-size:20px;margin-top:6px}
.ls.fb .ls-fb-prof>span{display:block;color:#B0B3B8;font-size:12px;margin-top:2px}
.ls.fb .ls-pbtn{display:flex;gap:8px;margin-top:10px;align-items:center}
.ls.fb .ls-pbtn>div{background:#1877F2;color:#fff;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer}
.ls.fb .ls-pbtn>div:nth-child(2){background:#3A3B3C;color:#E4E6EB}
.ls.fb .ls-fb-follow{background:#1877F2;color:#fff;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:700;cursor:pointer}
.ls.fb .ls-fb-follow.on{background:#3A3B3C;color:#E4E6EB}
.ls .ls-fb-nav{position:sticky;bottom:0;display:flex;align-items:center;justify-content:space-around;height:56px;background:#242526;border-top:1px solid #3A3B3C;z-index:20}
.ls .ls-fb-nav .ls-tab{display:flex;flex-direction:column;align-items:center;gap:2px;color:#B0B3B8;font-size:10px;cursor:pointer;min-width:52px}
.ls .ls-fb-nav .ls-tab.on{color:#1877F2}
.ls .ls-fb-nav .ls-svg{width:23px;height:23px}
.ls .ls-fb-nav .ls-create{width:38px;height:38px;border-radius:50%;background:#1877F2;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ls .ls-fb-nav .ls-create .ls-svg{width:20px;height:20px}
/* Snapchat */
.ls.sc{background:#0d0d0d;color:#fff}
.ls.sc .ls-top{background:#FFFC00;color:#000;border-bottom:0}
.ls.sc .ls-top .ls-svg{color:#000}
.ls.sc .ls-top .ls-av{background:#000;color:#FFFC00}
.ls.sc .ls-sc-title{flex:1;text-align:center;font-weight:800;font-size:16px;letter-spacing:.2px}
.ls.sc .ls-topr{display:flex;align-items:center;gap:12px}
.ls.sc .ls-sc-camera{position:relative;min-height:520px;display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(160deg,#2b2b2b,#000);overflow:hidden}
.ls.sc .ls-sc-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.62}
.ls.sc .ls-sc-camtop{position:absolute;top:12px;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:0 16px;z-index:2;color:#fff;text-shadow:0 1px 4px #000}
.ls.sc .ls-sc-camtop .ls-av{background:#FFFC00;color:#000}
.ls.sc .ls-sc-cap{position:relative;z-index:2;width:78px;height:78px;border-radius:50%;background:#FFFC00;border:4px solid rgba(255,255,255,.9);margin-bottom:30px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 0 8px rgba(255,252,0,.18)}
.ls.sc .ls-sc-cap .ls-svg{width:30px;height:30px;color:#000}
.ls.sc .ls-sc-hint{position:absolute;bottom:120px;left:0;right:0;text-align:center;font-size:12px;color:#fff;z-index:2;text-shadow:0 1px 4px #000}
.ls.sc .ls-inbox-tabs{display:flex;justify-content:space-around;padding:10px 0;border-bottom:1px solid #222;color:#8e8e93;font-size:12px;font-weight:700}
.ls.sc .ls-inbox-tabs span.on{color:#FFFC00;border-bottom:2px solid #FFFC00;padding-bottom:6px}
.ls.sc .ls-sc-chat{display:flex;align-items:center;gap:12px;padding:12px;border-bottom:1px solid #222;cursor:pointer}
.ls.sc .ls-sc-chat .ls-av{width:44px;height:44px;background:#FFFC00;color:#000;font-weight:800}
.ls.sc .ls-sc-chat .ls-t{flex:1;min-width:0}
.ls.sc .ls-sc-chat b{display:block;color:#fff;font-size:14px}
.ls.sc .ls-sc-chat span{color:#8e8e93;font-size:12px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ls.sc .ls-sc-card{display:flex;gap:12px;padding:10px 12px;border-bottom:1px solid #222;cursor:pointer;align-items:center}
.ls.sc .ls-sc-card img{width:70px;height:105px;border-radius:10px;object-fit:cover;background:#222;flex:none}
.ls.sc .ls-sc-card .ls-t{flex:1;min-width:0}
.ls.sc .ls-sc-card b{display:block;color:#fff;font-size:14px}
.ls.sc .ls-sc-card span{color:#8e8e93;font-size:12px}
.ls.sc .ls-sc-profile{padding:16px 14px 8px;text-align:center}
.ls.sc .ls-sc-profile .ls-av{width:84px;height:84px;font-size:30px;background:#FFFC00;color:#000;margin:0 auto 8px;font-weight:800}
.ls.sc .ls-sc-profile b{display:block;font-size:18px;color:#fff}
.ls.sc .ls-sc-profile>span{display:block;color:#8e8e93;font-size:12px;margin-top:2px}
.ls.sc .ls-sc-stats{display:flex;justify-content:center;gap:24px;margin:14px 0 4px}
.ls.sc .ls-sc-stats b{font-size:18px;color:#fff;display:block}
.ls.sc .ls-sc-stats span{font-size:11px;color:#8e8e93}
.ls.sc .ls-dm-msg.me{background:#FFFC00;color:#000}
.ls.sc .ls-dm-msg.them{background:#262626;color:#fff}
.ls.sc .ls-inputbar{background:#000;border-top-color:#222}
.ls.sc .ls-send button{background:#FFFC00;color:#000}
.ls .ls-sc-nav{position:sticky;bottom:0;display:flex;align-items:center;justify-content:space-around;height:58px;background:#000;border-top:1px solid #222;z-index:20}
.ls .ls-sc-nav .ls-tab{display:flex;flex-direction:column;align-items:center;gap:2px;color:#8e8e93;font-size:10px;cursor:pointer;min-width:52px}
.ls .ls-sc-nav .ls-tab.on{color:#FFFC00}
.ls .ls-sc-nav .ls-svg{width:23px;height:23px}
.ls .ls-sc-nav .ls-create{width:42px;height:42px;border-radius:50%;background:#FFFC00;color:#000;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ls .ls-sc-nav .ls-create .ls-svg{width:22px;height:22px}
`;
  const injectCSS = () => {
    if (typeof document === "undefined" || document.getElementById("ls-style")) return;
    const st = document.createElement("style");
    st.id = "ls-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  };
  const avatarLetter = (name) => esc(String(name || "?").trim().charAt(0).toUpperCase() || "?");
  const av = (name) => `<div class="ls-av">${avatarLetter(name)}</div>`;
  const photoStyle = (p) => photoOf(p.photo).bg;
  const cellStyle = (p) => p.photoImg ? `${photoStyle(p)};background-image:url('${p.photoImg}');background-size:cover;background-position:center` : photoStyle(p);

  function render() {
    if (typeof sList === "undefined") return;
    injectCSS();
    if (typeof sTitle !== "undefined") sTitle.textContent = nav.screen === "app" ? (nav.app === "ig" ? "INSTAGRAM" : nav.app === "tt" ? "TIKTOK" : nav.app === "sc" ? "SNAPCHAT" : "FACEBOOK") : "LUXURY SOCIAL";
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = bk();
      sBack.onclick = () => {
        snd("choice");
        if (typeof screen === "undefined") return;
        if (nav.screen === "hub") {
          if (typeof openActivities === "function") openActivities();
        } else if (nav.screen === "app") {
          if (nav.tab !== "home") { nav.tab = "home"; render(); }
          else openHub();
        } else if (nav.screen === "compose") { nav.screen = "app"; render(); }
        else if (nav.screen === "insights" || nav.screen === "career") { nav.screen = "hub"; render(); }
        else if (nav.screen === "live") { endLive(); }
        else { nav.screen = "app"; nav.live = null; render(); }
      };
    }
    const theme = nav.app === "tt" ? "tt" : nav.app === "sc" ? "sc" : nav.app === "fb" ? "fb" : "ig";
    let html = `<div class="ls ${theme}">`;
    if (nav.screen === "hub") html += hubHTML();
    else if (nav.screen === "compose") html += composeHTML();
    else if (nav.screen === "live") html += liveHTML();
    else if (nav.screen === "comments") html += commentsHTML();
    else if (nav.screen === "story") html += storyHTML();
    else if (nav.screen === "dm") html += dmHTML();
    else if (nav.screen === "post") html += postHTML(nav.postId);
    else if (nav.screen === "insights") html += insightsHTML();
    else if (nav.screen === "career") html += careerHTML();
    else html += appHTML();
    if (nav.screen === "app" || nav.screen === "insights" || nav.screen === "career") html += bottomNav();
    html += "</div>";
    const viewKey = [nav.screen, nav.app, nav.tab, nav.postId || "", nav.storyIndex == null ? "" : nav.storyIndex, nav.dmName || "", nav.reelIdx || 0].join("|");
    const keepScroll = nav._viewKey === viewKey;
    const prevScroll = Number(sList.scrollTop) || 0;
    sList.innerHTML = html;
    nav._viewKey = viewKey;
    sList.scrollTop = nav.screen === "dm" && sList.scrollHeight ? sList.scrollHeight : keepScroll ? prevScroll : 0;
    if (typeof screen !== "undefined") screen.classList.add("open");
    bind();
  }

  // ------------------------------------------------------------------ hub / composer
  function careerHTML() {
    const s = S();
    const car = s.career ? careerOf(s.career) : null;
    const level = 1 + Math.floor((s.careerXp || 0) / 100);
    return `<div class="ls-top"><span class="ls-btn" data-ls="hub">‹</span><span class="ls-brand">Influencer Career</span><span class="ls-ico"></span></div>
      <div class="ls-sec">Your career</div>
      ${car ? `<div class="ls-row" style="cursor:default"><img src="${car.icon}" alt=""><div class="ls-t"><b>${esc(car.name)} · Level ${level}</b><span>${esc(car.desc)} · ${Math.round(s.careerXp || 0)} XP · posts about ${car.flex.map((f) => (FLEX_BY[f] ? FLEX_BY[f].name : f)).join(", ")}</span></div></div>` : '<div class="ls-empty">Choose a career to unlock career content bonuses and brand deals.</div>'}
      <div class="ls-sec">Choose a career</div>
      ${CAREERS.map((c) => `<div class="ls-row" data-ls="career:${c.id}" ${s.career === c.id ? 'style="background:#1c1c1e"' : ""}><img src="${c.icon}" alt=""><div class="ls-t"><b>${esc(c.name)}${s.career === c.id ? " · current" : ""}</b><span>${esc(c.desc)} · needs ${fmt(c.min)} followers</span></div><span class="ls-go">${s.followers >= c.min ? ico("chevron") : ico("lock", "ls-lock")}</span></div>`).join("")}
      <div class="ls-sec">Public image</div>
      ${POSTURES.map((p) => `<div class="ls-row" data-ls="posture:${p.id}" ${s.posture === p.id ? 'style="background:#1c1c1e"' : ""}><img src="${p.icon}" alt=""><div class="ls-t"><b>${esc(p.name)}${s.posture === p.id ? " · current" : ""}</b><span>${esc(p.desc)}</span></div></div>`).join("")}
      <div class="ls-sec">Reputation & privacy</div>
      <div class="ls-row" style="cursor:default"><div class="ls-t"><b>Reputation</b><span>${Math.round(s.reputation)} / 100 · affects brand offers, pay and scandals</span></div></div>
      <div class="ls-row" style="cursor:default"><div class="ls-t"><b>Privacy</b><span>${Math.round(s.privacy)} / 100 · low privacy brings paparazzi and tabloids</span></div></div>
      <div class="ls-sec">Brand offers (${s.offers.length})</div>
      ${s.offers.length ? s.offers.map((o) => `<div class="ls-row" data-ls="offer:${o.id}"><img src="emoji/1f48c.png" alt=""><div class="ls-t"><b>${esc(o.type)} · ${esc(o.brand)}</b><span>${money(o.pay)}${o.contract ? "/year for " + o.years + " years" : " one time"} · needs ${fmt(o.minFollowers)} followers${s.career && o.career === s.career ? " · matches your career (+25%)" : ""}</span></div><span class="ls-btn" data-ls="decline:${o.id}" style="margin-left:6px;color:#ff3b30;width:22px;height:22px;display:flex;align-items:center;justify-content:center">${ico("close", "", "width:16px;height:16px")}</span></div>`).join("") : '<div class="ls-empty">Brands will contact you when your audience, reputation, content and engagement grow.</div>'}
      <div class="ls-sec">Income streams (tap to turn on or off)</div>
      ${STREAMS.map((st) => {
        const ok = streamUnlocked(st), on = !!s.streams[st.id] && ok;
        return `<div class="ls-row" data-ls="stream:${st.id}" ${!ok ? 'style="opacity:.55"' : ""}><img src="${st.icon}" alt=""><div class="ls-t"><b>${esc(st.name)} · ${on ? "ON" : ok ? "OFF" : "LOCKED"}</b><span>${ok ? `About ${money(Math.round(st.pay(s)))} per year. ${esc(st.desc)}` : `Needs ${streamReqText(st)}.`}</span></div><span class="ls-go">${ch()}</span></div>`;
      }).join("")}
      <div class="ls-sec">Contracts (${s.contracts.length})</div>
      ${s.contracts.length ? s.contracts.map((c) => `<div class="ls-row" style="cursor:default"><img src="emoji/1f91d.png" alt=""><div class="ls-t"><b>${esc(c.type)} · ${esc(c.brand)}</b><span>${money(c.pay)} per year · ${c.yearsLeft} years left</span></div></div>`).join("") : '<div class="ls-empty">Sign a brand partnership to get a yearly retainer.</div>'}
      <div class="ls-sec">Controversies (${s.controversies.length})</div>
      ${s.controversies.length ? s.controversies.map((c) => `<div class="ls-row" data-ls="resolve:${c.id}"><img src="emoji/1f4f0.png" alt=""><div class="ls-t"><b>${esc(c.title)} · severity ${c.severity}</b><span>${esc(c.text)} Tap to address it publicly and recover reputation.</span></div><span class="ls-go">${ch()}</span></div>`).join("") : '<div class="ls-empty">No controversies right now.</div>'}
      <div class="ls-sec">Earnings</div>
      <div class="ls-row" style="cursor:default"><div class="ls-t"><b>Total influencer income</b><span>${money(s.earnings.total || 0)} · last year: ${money(s.earnings.lastYear || 0)}</span></div></div>
      ${Object.keys(s.earnings.sources || {}).slice(-8).reverse().map((k) => `<div class="ls-row" style="cursor:default"><div class="ls-t"><b>${esc(k)}</b><span>${money(s.earnings.sources[k])}</span></div></div>`).join("")}
      <div class="ls-foot">Brands contact you based on audience, reputation, content and engagement. Sponsored posts, brand partnerships, paid appearances and product collaborations come as offers. Affiliate deals, ads, subscriptions, merchandise and your personal brand run as yearly income streams.</div>`;
  }
  function insightsHTML() {
    const s = S();
    const bar = (label, val) => `<div class="ls-row" style="cursor:default"><div class="ls-t"><b>${label}</b><span>${val}</span></div></div>`;
    const commentCount = s.posts.reduce((t, p) => t + (p.comments || []).length, 0);
    return `<div class="ls-top"><span class="ls-btn" data-ls="hub">‹</span><span class="ls-brand">Insights</span><span class="ls-ico"></span></div>
      <div class="ls-sec">Social metrics</div>
      ${bar("Followers", `${fmt(s.followers)} (+${fmt(s.followersGained || 0)} gained / -${fmt(s.followersLost || 0)} lost)`)}
      ${bar("Engagement rate", `${s.engagementRate || 0}%`)}
      ${bar("Social influence", `${Math.round(s.influence)} / 100`)}
      ${bar("Online popularity", `${Math.round(s.popularity)} / 100`)}
      ${bar("Celebrity status", `${Math.round(s.celebrity)} / 100`)}
      ${bar("Brand recognition", `${Math.round(s.brand)} / 100`)}
      ${bar("Activity", `${fmt(s.likes)} likes · ${fmt(commentCount)} comments · ${fmt(s.shares || 0)} shares`)}
      ${bar("Reputation", `${Math.round(s.reputation)} / 100`)}
      ${bar("Privacy", `${Math.round(s.privacy)} / 100`)}
      ${bar("Career", s.career ? esc(careerOf(s.career).name) : "No career chosen")}
      ${bar("Public image", esc(postureOf().name))}
      <div class="ls-sec">Trending tags this year</div>
      <div class="ls-bio">${trends().map((t) => `<span style="color:#3897f0;margin-right:10px">${t}</span>`).join("")}</div>
      <div class="ls-sec">Invitations (${s.invites.length})</div>
      ${s.invites.length ? s.invites.map((i) => `<div class="ls-row" data-ls="accept:${i.id}"><img src="emoji/1f48c.png" alt=""><div class="ls-t"><b>${esc(i.type)}</b><span>From ${esc(i.from)}${i.money ? ` · pays ${money(i.money)}` : " · more followers and status"}</span></div><span class="ls-go">${ch()}</span></div>`).join("") : '<div class="ls-empty">Grow your popularity to get invitations to private parties, celebrity events and brand collaborations.</div>'}
      <div class="ls-sec">Recent reactions</div>
      ${s.notifications.slice(0, 18).map((n) => `<div class="ls-row"><img src="${n.icon || "emoji/1f514.png"}" alt=""><div class="ls-t"><b>${esc(n.text)}</b><span>${n.year}</span></div></div>`).join("")}
      <div class="ls-foot">Growth is not automatic. Content quality, earlier popularity, posting activity, formats, tagged people, trends and repetition change reach, engagement, followers gained or lost and status.</div>`;
  }
  function hubHTML() {
    const s = S();
    return `<div class="ls-hub"><h2>Luxury Social</h2>
      <div class="ls-appcard" data-ls="app:ig"><div class="ls-big" style="background:linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)"><span class="ls-logomark">${ico("igLogo")}</span></div><div><b>Instagram</b><span>Feed, stories, reels, likes, comments and ${fmt(s.followers)} followers</span></div></div>
      <div class="ls-appcard" data-ls="app:tt"><div class="ls-big" style="background:#101010"><span class="ls-logomark ls-logomark-tt">${ico("tiktokLogo")}</span></div><div><b>TikTok</b><span>For You feed, live streams, comments and your posts</span></div></div>
      <div class="ls-appcard" data-ls="app:sc"><div class="ls-big" style="background:#FFFC00"><span class="ls-logomark" style="color:#000">${ico("snapLogo")}</span></div><div><b>Snapchat</b><span>Camera, snaps, stories, chats and Spotlight</span></div></div>
      <div class="ls-appcard" data-ls="app:fb"><div class="ls-big" style="background:#1877F2"><span class="ls-logomark">${ico("fbLogo")}</span></div><div><b>Facebook</b><span>Feed, stories, friends, videos and your posts</span></div></div>
      <div class="ls-appcard" data-ls="compose:ig"><div class="ls-big" style="background:#1c1c1e"><img src="emoji/1f4f8.png" alt=""></div><div><b>Create a post</b><span>Photo, carousel, story, video, reel, live, check-in or achievement</span></div></div>
      <div class="ls-appcard" data-ls="app:ig:profile"><div class="ls-big" style="background:#1c1c1e"><img src="emoji/1f464.png" alt=""></div><div><b>Your profile</b><span>${esc(s.handle)} · ${fmt(s.posts.length)} posts · ${fmt(s.followers)} followers</span></div></div>
      <div class="ls-appcard" data-ls="insights"><div class="ls-big" style="background:#1c1c1e"><img src="emoji/1f4c8.png" alt=""></div><div><b>Insights & Invitations</b><span>${Math.round(s.popularity)} popularity · ${s.invites.length} invitations · ${s.engagementRate || 0}% engagement</span></div></div>
      <div class="ls-appcard" data-ls="career"><div class="ls-big" style="background:#1c1c1e"><img src="emoji/1f4bc.png" alt=""></div><div><b>Influencer Career</b><span>${s.career ? esc(careerOf(s.career).name) : "Choose your career"} · ${s.offers.length} brand offers · reputation ${Math.round(s.reputation)}</span></div></div>
      <div class="ls-foot">Post real assets, visited places and people you know. Tagged NPCs remember you. Likes from non-followers stay as views only, but shares and follows keep adding up.</div></div>`;
  }
  function currentAssets(flexId) {
    const list = flexAssets(flexId);
    const f = FLEX_BY[flexId];
    if (!list.length && f && !f.need) return [{ name: f.name, icon: ICON[f.id] || "emoji/1f4f8.png" }];
    return list;
  }
  function composeHTML() {
    const c = nav.compose || (nav.compose = defaultCompose(nav.app));
    const flex = FLEX_BY[c.flexId] || FLEX[0];
    const assets = currentAssets(c.flexId);
    if (!assets.length && !flex.need) return "";
    const asset = assets.length ? assets[c.assetIdx % assets.length] : { name: "Locked", icon: ICON[c.flexId] || "emoji/1f4f8.png" };
    const placesList = places();
    const loc = placesList[c.locIdx % placesList.length] || "Monaco";
    const ph = PHOTOS[c.styleIdx % PHOTOS.length];
    const known = npcsKnown();
    const locked = !!flex.need && !assets.length;
    return `<div class="ls-compose">
      <div class="ls-lbl">Post to</div>
      <div class="ls-tagged"><div class="ls-tagchip${c.app === "ig" ? " on" : ""}" data-ls="c-app:ig">Instagram</div><div class="ls-tagchip${c.app === "tt" ? " on" : ""}" data-ls="c-app:tt">TikTok</div><div class="ls-tagchip${c.app === "sc" ? " on" : ""}" data-ls="c-app:sc">Snapchat</div><div class="ls-tagchip${c.app === "fb" ? " on" : ""}" data-ls="c-app:fb">Facebook</div></div>
      <div class="ls-lbl">Format</div>
      <div class="ls-row" data-ls="c-format" style="border:1px solid #262626;border-radius:12px;padding:11px 12px;margin:0"><div class="ls-t"><b>${esc(c.format)}</b><span>Tap to change format</span></div><span class="ls-go">${ico("chevron")}</span></div>
      <div class="ls-lbl">Flex type</div>
      <div class="ls-row" data-ls="c-flex" style="border:1px solid #262626;border-radius:12px;padding:11px 12px;margin:0"><div class="ls-t"><b>${esc(flex.name)}</b><span>Tap to change what you are flexing</span></div><span class="ls-go">${ico("chevron")}</span></div>
      <div class="ls-lbl">Subject (from what you own or did)</div>
      ${locked ? `<div class="ls-row" style="border:1px solid #262626;border-radius:12px;padding:11px 12px;margin:0;color:#ff6b6b"><div class="ls-t"><b>Locked</b><span>${esc(flex.need)}</span></div></div>` : `<div class="ls-row" data-ls="c-asset" style="border:1px solid #262626;border-radius:12px;padding:11px 12px;margin:0"><img src="${asset.icon}" alt="" style="object-fit:contain"><div class="ls-t"><b>${esc(asset.name)}</b><span>Tap to pick another owned asset</span></div><span class="ls-go">${ico("chevron")}</span></div>`}
      <div class="ls-lbl">Location</div>
      <div class="ls-row" data-ls="c-loc" style="border:1px solid #262626;border-radius:12px;padding:11px 12px;margin:0"><div class="ls-t"><b class="ls-locb">${ico("pin")} ${esc(loc)}</b><span>Tap to change location</span></div><span class="ls-go">${ico("chevron")}</span></div>
      <div class="ls-lbl">Custom place (optional)</div>
      <input id="lsLoc" type="text" maxlength="40" value="${esc(c.customLoc || "")}" placeholder="${esc(loc)}">
      <div class="ls-lbl">Photo style</div>
      <div class="ls-row" data-ls="c-photo" style="border:1px solid #262626;border-radius:12px;padding:11px 12px;margin:0"><div class="ls-t"><b>${esc(ph.name)}</b><span>${c.format === "Carousel" ? "3 photos in the carousel" : "Tap to change photo style"}</span></div><span class="ls-go">${ico("chevron")}</span></div>
      <div class="ls-preview" style="background:${ph.bg}"><img src="${asset.icon}" alt=""${/islands\//.test(asset.icon) ? ' style="object-fit:contain"' : ""}><small>${esc(c.format)} · ${esc(asset.name)}</small></div>
      <div class="ls-lbl">Combinations</div>
      <div class="ls-row" data-ls="c-surprise" style="border:1px solid #262626;border-radius:12px;padding:11px 12px;margin:0"><div class="ls-t"><b>Surprise me</b><span>Random combo of format, flex, asset, place, style, caption and tags</span></div><span class="ls-go">${ico("play")}</span></div>
      <div class="ls-lbl">Caption ideas</div>
      <div class="ls-tagged">${playerCaptionIdeas(c.flexId).slice(0, 6).map((t, i) => `<div class="ls-tagchip" data-ls="c-idea:${i}">${esc(t)}</div>`).join("")}</div>
      <div class="ls-lbl">Tagged people ${known.length ? "" : "(meet people at clubs and events)"}</div>
      <div class="ls-tagged">${known.length ? known.map((n) => `<div class="ls-tagchip${(c.tagged || []).includes(n) ? " on" : ""}" data-ls="c-tag:${esc(n)}">${esc(n)}</div>`).join("") : '<span style="color:#8e8e93;font-size:12px">No relationships yet</span>'}</div>
      <div class="ls-lbl">Description</div>
      <textarea id="lsDesc" maxlength="200" placeholder="Write your caption...">${esc(c.desc || "")}</textarea>
      <div class="ls-lbl">Tags</div>
      <input id="lsTags" type="text" maxlength="120" value="${esc(c.tags || "")}" placeholder="#luxury #goals">
      <div class="ls-postbtn" data-ls="c-post">Post ${c.format === "Live Stream" ? "Live Stream" : ""}</div>
      <div class="ls-foot">${locked ? "Unlock this flex type by getting the asset or experience first." : "Posts use the asset shown. Changes in likes, comments, followers, notifications and NPC memories are saved with your life."}</div>
    </div>`;
  }
  function liveHTML() {
    const lv = nav.live;
    if (!lv) return '<div class="ls-empty">Not live.</div>';
    const p = lv.post;
    return `<div class="ls-live">
      <div class="ls-livetop"><span class="ls-badge">LIVE</span><span>${esc(S().handle)}</span><span class="ls-liveviewers" id="lsLiveViewers">${fmt(lv.viewers)}</span><span style="opacity:.8">viewers</span></div>
      <div class="ls-livebody"><img src="${p.icon}" alt=""${/islands\//.test(p.icon) ? ' style="object-fit:contain"' : ""}><b>${esc(p.title)}</b><div style="margin-top:6px;font-size:12px;opacity:.85;display:flex;align-items:center;justify-content:center;gap:4px">${ico("pin", "ls-lock")} ${esc(p.location)}</div></div>
      <div class="ls-livecm" id="lsLiveComments">${(lv.comments || []).slice(-6).map((x) => `<div><b>${esc(x.user)}</b> ${esc(x.text)}</div>`).join("")}</div>
      <button data-ls="live-end">End Live</button>
    </div>`;
  }

  // ------------------------------------------------------------------ Facebook
  function fbHeader() {
    return `<div class="ls-top ls-fb-top"><span class="ls-fb-logo" data-ls="tab:home">${ico("fbLogo")}</span><div class="ls-searchbar"><span class="ls-ico">${ico("search")}</span><input type="text" placeholder="Search Facebook" readonly></div><span class="ls-ico" data-ls="tab:inbox">${ico("messenger")}</span></div>`;
  }
  function fbHome() {
    const s = S(), queue = storyQueue("fb");
    const storyList = [{ id: "new", author: "Create story", icon: "emoji/1f4f8.png", mine: true }, ...queue];
    const feed = allPosts("fb").filter((p) => p.format !== "Story").slice(0, 16);
    return `${fbHeader()}
      <div class="ls-fb-stories">${storyList.slice(0, 9).map((st) => {
        const mine = st.id === "new" || st.mine;
        return `<div class="ls-fb-story" data-ls="${mine ? "compose:fb" : "story:" + st.id}"><img src="${st.icon || "emoji/1f4f8.png"}" alt=""><span>${esc(st.author)}</span></div>`;
      }).join("")}</div>
      <div class="ls-fb-create"><div class="ls-av">${avatarLetter(s.name)}</div><div class="ls-fake" data-ls="compose:fb">What's on your mind, ${esc(String(s.name).split(" ")[0])}?</div></div>
      <div class="ls-fb-tabs"><span class="on">Posts</span><span data-ls="tab:home">Photos</span><span data-ls="tab:video">Videos</span><span data-ls="tab:friends">Friends</span></div>
      ${feed.length ? feed.map((p) => postCard(p)).join("") : '<div class="ls-empty">No posts yet. Create one.</div>'}
      <div class="ls-morefeed" data-ls="morefeed">Load more posts</div>`;
  }
  function fbVideo() {
    const list = allPosts("fb").filter((p) => ["Video", "Reel / Short", "Live Stream"].includes(p.format));
    const feed = (list.length ? list : allPosts("fb").filter((p) => p.format !== "Story")).slice(0, 12);
    return `${fbHeader()}<div class="ls-sec">Videos</div>${feed.length ? feed.map((p) => postCard(p)).join("") : '<div class="ls-empty">No videos yet.</div>'}`;
  }
  function fbFriends() {
    const s = S();
    const names = [...new Set([...npcsKnown(), ...NPC_NAMES])].slice(0, 14);
    return `${fbHeader()}<div class="ls-sec">People you may know</div>${names.map((n) => {
      const f = s.followed.includes(n);
      return `<div class="ls-row"><div class="ls-av">${avatarLetter(n)}</div><div class="ls-t"><b>${esc(n)}</b><span>${fmt(rint(1200, 90000))} friends</span></div><div class="ls-fb-follow${f ? " on" : ""}" data-ls="follow:${esc(n)}">${f ? "Friends" : "Add friend"}</div></div>`;
    }).join("")}`;
  }
  function fbProfile() {
    const s = S(), posts = s.posts.slice().reverse().filter((p) => postApp(p) === "fb");
    return `${fbHeader()}
      <div class="ls-fb-cover"></div>
      <div class="ls-fb-prof"><div class="ls-pav">${avatarLetter(s.name)}</div><b>${esc(s.name)}</b><span>${esc(s.handle)} · ${fmt(s.followers)} followers</span>
        <div class="ls-pbtn"><div data-ls="compose:fb">Create post</div><div data-ls="tab:home">Feed</div><div class="ls-btn-icon" data-ls="tab:friends">${ico("user")}</div></div>
      </div>
      <div class="ls-fb-tabs"><span class="on">Posts</span><span>About</span><span>Friends</span><span>Photos</span></div>
      ${posts.length ? posts.map((p) => postCard(p)).join("") : '<div class="ls-empty">No posts yet. Tap Create post.</div>'}`;
  }
  function fbInbox() {
    const rows = S().notifications.slice(0, 20).map((n) => `<div class="ls-row"><img src="${n.icon || "emoji/1f514.png"}" alt=""><div class="ls-t"><b>${esc(n.text)}</b><span>${n.year}</span></div></div>`).join("");
    return `${fbHeader()}<div class="ls-sec">Messages</div>${dmRowsHTML()}<div class="ls-sec">Notifications</div>${rows || '<div class="ls-empty">No activity yet.</div>'}`;
  }
  function fbHTML() {
    const t = nav.tab || "home";
    if (t === "video") return fbVideo();
    if (t === "friends") return fbFriends();
    if (t === "inbox") return fbInbox();
    if (t === "profile") return fbProfile();
    return fbHome();
  }

  // ------------------------------------------------------------------ Snapchat
  function scTop(title) {
    return `<div class="ls-top ls-sc-top"><div class="ls-av" data-ls="tab:profile">${avatarLetter(S().name)}</div><span class="ls-sc-title">${esc(title)}</span><span class="ls-topr"><span class="ls-ico" data-ls="tab:chat">${ico("comment")}</span><span class="ls-ico" data-ls="compose:sc">${ico("plus")}</span></span></div>`;
  }
  function scCamera() {
    const queue = storyQueue("sc");
    const bg = (queue[0] && queue[0].icon) || photoFor("mansion", 2) || "emoji/1f4f8.png";
    return `<div class="ls-sc-camera"><img class="ls-sc-bg" src="${bg}" alt="">
      <div class="ls-sc-camtop"><span class="ls-av" data-ls="tab:profile">${avatarLetter(S().name)}</span><b>Snapchat</b><span class="ls-ico" data-ls="tab:stories">${ico("play")}</span></div>
      <div class="ls-sc-hint">Tap the yellow button to take a Snap</div>
      <div class="ls-sc-cap" data-ls="compose:sc">${ico("plus")}</div>
    </div>`;
  }
  function scChats() {
    return `${scTop("Chats")}<div class="ls-inbox-tabs"><span class="on">Chats</span><span data-ls="tab:stories">Stories</span><span data-ls="tab:spotlight">Spotlight</span><span>Map</span></div>${dmContacts().map((name) => {
      const p = dmPreview(name);
      const last = p.last ? (p.last.from === "me" ? "You: " + p.last.text : p.last.text) : "Tap to chat";
      return `<div class="ls-sc-chat" data-ls="dm:${esc(name)}"><div class="ls-av">${avatarLetter(name)}</div><div class="ls-t"><b>${esc(name)}${p.unread ? ` <span class="ls-unread">${p.unread}</span>` : ""}</b><span>${esc(last)}</span></div><span class="ls-go">${ch()}</span></div>`;
    }).join("")}`;
  }
  function scStories() {
    const queue = storyQueue("sc");
    return `${scTop("Stories")}<div class="ls-sec">Friends' Stories</div>${queue.map((st) => `<div class="ls-sc-card" data-ls="story:${st.id}"><img src="${st.icon}" alt=""><div class="ls-t"><b>${esc(st.author)}</b><span>${esc(st.text || "")}</span></div><span class="ls-go">${ico("play")}</span></div>`).join("")}<div class="ls-sc-card" data-ls="compose:sc"><img src="${photoFor("vacation", 4) || "emoji/1f4f8.png"}" alt=""><div class="ls-t"><b>Add to My Story</b><span>Take a Snap and share it</span></div><span class="ls-go">${ico("plus")}</span></div>`;
  }
  function scSpotlight() {
    const posts = allPosts("sc").filter((p) => p.format !== "Story").slice(0, 12);
    return `${scTop("Spotlight")}<div class="ls-sec">Trending Snaps</div><div class="ls-grid3">${posts.map((p) => `<div class="ls-cell" style="background:${cellStyle(p)}" data-ls="post:${p.id}">${p.photoImg ? "" : `<img src="${p.icon}" alt=""${/islands\//.test(p.icon) ? ' style="object-fit:contain"' : ""}>`}<span class="ls-views">${ico("play")} ${fmt(p.views)}</span></div>`).join("")}</div>`;
  }
  function scProfile() {
    const s = S(), posts = s.posts.slice().reverse().filter((p) => postApp(p) === "sc");
    return `${scTop("Profile")}<div class="ls-sc-profile"><div class="ls-av">${avatarLetter(s.name)}</div><b>${esc(s.name)}</b><span>${esc(s.handle)}</span><div class="ls-sc-stats"><div><b>${fmt(s.followers)}</b><span>Followers</span></div><div><b>${fmt(posts.length)}</b><span>Snaps</span></div><div><b>${fmt(s.followersGained || 0)}</b><span>Snap score</span></div></div></div><div class="ls-sec">My Story</div>${posts.length ? `<div class="ls-grid3">${posts.map((p) => `<div class="ls-cell" style="background:${cellStyle(p)}" data-ls="post:${p.id}">${p.photoImg ? "" : `<img src="${p.icon}" alt="">`}</div>`).join("")}</div>` : '<div class="ls-empty">No Snaps yet. Tap the yellow button.</div>'}`;
  }
  function scHTML() {
    const t = nav.tab || "camera";
    if (t === "chat") return scChats();
    if (t === "stories") return scStories();
    if (t === "spotlight") return scSpotlight();
    if (t === "profile") return scProfile();
    return scCamera();
  }

  // ------------------------------------------------------------------ app screens
  function appHTML() {
    const a = nav.app;
    if (a === "fb") return fbHTML();
    if (a === "sc") return scHTML();
    let inner = "";
    if (nav.tab === "home") inner = a === "ig" ? igHome() : ttHome();
    else if (nav.tab === "search" || nav.tab === "discover") inner = discoverHTML();
    else if (nav.tab === "reels") inner = reelsHTML();
    else if (nav.tab === "activity" || nav.tab === "inbox") inner = activityHTML();
    else if (nav.tab === "profile") inner = profileHTML();
    return inner;
  }
  function bottomNav() {
    const t = nav.screen === "app" ? nav.tab : nav.app === "sc" ? "camera" : "home";
    if (nav.app === "fb")
      return `<div class="ls-fb-nav">
        <span class="ls-tab${t === "home" ? " on" : ""}" data-ls="tab:home">${ico(t === "home" ? "homeOn" : "home")}<small>Home</small></span>
        <span class="ls-tab${t === "video" ? " on" : ""}" data-ls="tab:video">${ico("reels")}<small>Video</small></span>
        <span class="ls-create" data-ls="compose:fb">${ico("plusPlain")}</span>
        <span class="ls-tab${t === "friends" ? " on" : ""}" data-ls="tab:friends">${ico("user")}<small>Friends</small></span>
        <span class="ls-tab${t === "profile" || t === "inbox" ? " on" : ""}" data-ls="tab:profile">${ico("menu")}<small>Menu</small></span>
      </div>`;
    if (nav.app === "sc")
      return `<div class="ls-sc-nav">
        <span class="ls-tab${t === "camera" ? " on" : ""}" data-ls="tab:camera">${ico("home")}<small>Camera</small></span>
        <span class="ls-tab${t === "chat" ? " on" : ""}" data-ls="tab:chat">${ico("comment")}<small>Chat</small></span>
        <span class="ls-create" data-ls="compose:sc">${ico("plusPlain")}</span>
        <span class="ls-tab${t === "stories" || t === "spotlight" ? " on" : ""}" data-ls="tab:stories">${ico("play")}<small>Stories</small></span>
        <span class="ls-tab${t === "profile" ? " on" : ""}" data-ls="tab:profile">${ico("user")}<small>Profile</small></span>
      </div>`;
    if (nav.app === "ig")
      return `<div class="ls-ig-nav">
        <span data-ls="tab:home">${ico(t === "home" ? "homeOn" : "home")}</span>
        <span data-ls="tab:search">${ico("search")}</span>
        <span data-ls="compose:ig">${ico("plus")}</span>
        <span data-ls="tab:reels">${ico("reels")}</span>
        <span data-ls="tab:profile">${ico(t === "profile" ? "userOn" : "user")}</span>
      </div>`;
    return `<div class="ls-tt-nav">
      <span class="ls-tab${t === "home" ? " on" : ""}" data-ls="tab:home">${ico(t === "home" ? "homeOn" : "home")}<small>Home</small></span>
      <span class="ls-tab${t === "discover" ? " on" : ""}" data-ls="tab:discover">${ico("discover")}<small>Discover</small></span>
      <span class="ls-create" data-ls="compose:tt">${ico("plusPlain")}</span>
      <span class="ls-tab${t === "inbox" ? " on" : ""}" data-ls="tab:inbox">${ico("inbox")}<small>Inbox</small></span>
      <span class="ls-tab${t === "profile" ? " on" : ""}" data-ls="tab:profile">${ico("user")}<small>Profile</small></span>
    </div>`;
  }
  function igHeader(extra) {
    const gear = classicAccountKey() ? `<span class="ls-ico" data-ls="classic" title="Classic account settings">${ico("gear")}</span>` : "";
    if (extra === "Reels") return `<div class="ls-top"><span class="ls-ico" data-ls="tab:home">${ico("back")}</span><span class="ls-ig-reelTitle">Reels</span><span class="ls-ico" data-ls="compose:ig">${ico("plus")}</span></div>`;
    if (extra === "profile") return `<div class="ls-top"><span class="ls-topl">${esc(S().handle)} ${ico("lock", "ls-lock")}</span><span class="ls-topr">${gear}<span class="ls-ico" data-ls="tab:activity">${ico("menu")}</span></span></div>`;
    return `<div class="ls-top"><span class="ls-ig-logo">Instagram</span><span class="ls-topr"><span class="ls-ico" data-ls="tab:activity">${ico("heart")}</span><span class="ls-ico" data-ls="tab:inbox">${ico("messenger")}</span>${gear}</span></div>`;
  }
  function mediaHTML(p, tall) {
    const bg = photoStyle(p);
    const isTT = nav.app === "tt" || p.format === "Reel / Short" || p.format === "Video" || p.format === "Live Stream";
    const photo = p.photoImg ? `<img class="ls-photo" src="${p.photoImg}" alt="">` : "";
    const icon = p.photoImg ? "" : `<img src="${p.icon}" alt=""${/islands\//.test(p.icon) ? ' style="object-fit:contain"' : ""}>`;
    const meta = `<span class="ls-tagloc">${ico("pin")} ${esc(p.location || "")}</span><span class="ls-format">${esc(p.format)}</span>`;
    const extra = p.format === "Carousel" ? `<span class="ls-carousel"><i class="on"></i><i></i><i></i></span>` : p.format === "Video" || p.format === "Reel / Short" ? `<span class="ls-playbadge">${ico("play")}</span>` : "";
    const shade = photo ? '<span class="ls-photo-shade"></span>' : "";
    if (isTT && (tall || p.format === "Reel / Short")) return `<div class="ls-img" style="background:${bg};aspect-ratio:9/14">${photo}${shade}${icon}${meta}${extra}</div>`;
    return `<div class="ls-img" style="background:${bg}">${photo}${shade}${icon}${meta}${extra}</div>`;
  }
  function postCard(p, compact) {
    const liked = !!p.liked, saved = !!p.saved, rep = !!p.reposted;
    const who = esc(p.handle || p.author);
    const verified = p.verified || (p.mine ? S().celebrity >= 50 : false);
    const comments = p.comments || [];
    return `<div class="ls-post">
      <div class="ls-ph">
        ${av(p.author)}
        <div class="ls-phmeta"><b>${who}${p.mine ? ' <span class="ls-you">you</span>' : ""}${verified ? ico("verified", "ls-verify") : ""}</b><span>${esc(p.location || "Luxury")} · ${yearNow()}</span></div>
        <span class="ls-ico ls-dots" data-ls="post:${p.id}">${ico("menu")}</span>
      </div>
      <div data-ls="post:${p.id}" style="cursor:pointer">${mediaHTML(p, compact)}</div>
      <div class="ls-actions">
        <span class="ls-act${liked ? " on" : ""}" data-ls="like:${p.id}">${ico(liked ? "heartOn" : "heart")}</span>
        <span class="ls-act" data-ls="comments:${p.id}">${ico("comment")}</span>
        <span class="ls-act${rep ? " on" : ""}" data-ls="repost:${p.id}">${ico("repost")}</span>
        <span class="ls-act" data-ls="share:${p.id}">${ico("share")}</span>
        <span class="ls-right"><span class="ls-act${saved ? " on" : ""}" data-ls="save:${p.id}">${ico(saved ? "bookmarkOn" : "bookmark")}</span></span>
      </div>
      <div class="ls-likes">${fmt(p.likes)} likes · ${fmt(p.views)} views${p.reposts ? ` · ${fmt(p.reposts)} reposts` : ""}</div>
      <div class="ls-cap"><b>${who}</b> ${esc(p.caption)} ${(p.tags || []).map((t) => `<span class="ls-tag">${esc(t)}</span>`).join(" ")}</div>
      ${p.tagged && p.tagged.length ? `<div class="ls-cm">With ${esc(p.tagged.join(", "))}</div>` : ""}
      ${comments.length ? `<div class="ls-cm" data-ls="comments:${p.id}">View all ${fmt(p.commentTotal || comments.length)} comments</div><div class="ls-cm"><b>${esc(comments[0].user)}</b> ${esc(comments[0].text)}</div>` : ""}
      <div class="ls-time">${p.year} · ${p.format}</div>
    </div>`;
  }
  function igHome() {
    const s = S(), queue = storyQueue("ig");
    const storyList = [{ id: "new", author: "Your story", icon: "emoji/1f4f8.png", mine: true }, ...queue];
    const feed = allPosts("ig").filter((p) => p.format !== "Story");
    return `${igHeader()}
      <div class="ls-stories">${storyList.map((st) => {
        const mine = st.id === "new" || st.mine;
        return `<div class="ls-story" data-ls="${mine ? "compose:ig" : "story:" + st.id}"><div class="ls-ring" style="${mine ? "background:#2a2a2a" : ""}"><div><img src="${st.icon || "emoji/1f4f8.png"}" alt=""></div>${mine ? `<span class="ls-addbadge">${ico("plusPlain")}</span>` : ""}</div><small>${esc(st.author)}</small></div>`;
      }).join("")}</div>
      ${feed.length ? feed.map((p) => postCard(p)).join("") : '<div class="ls-empty">No posts yet. Tap + to create one.</div>'}
      <div class="ls-morefeed" data-ls="morefeed">Load more posts · ${fmt(postUniverseCount())} possible combinations</div>`;
  }
  function ttHeader() {
    const f = nav.ttTab === "following";
    return `<div class="ls-top ls-tt-header" aria-label="TikTok"><span class="ls-ico" data-ls="golive" title="LIVE">${ico("live")}</span><div class="ls-tt-tabs"><span class="${f ? "on" : ""}" data-ls="tttab:following">Following</span><span class="${f ? "" : "on"}" data-ls="tttab:foryou">For You</span></div><span class="ls-ico" data-ls="tab:discover">${ico("search")}</span></div>`;
  }
  function ttHome() {
    const all = allPosts("tt");
    const ttTab = nav.ttTab || "foryou";
    let posts = ttTab === "following" ? all.filter((p) => p.mine || S().followed.includes(p.author)) : all;
    if (!posts.length) posts = all;
    if (!posts.length) return `${ttHeader()}<div class="ls-empty">No videos yet. Tap + to post.</div>`;
    if (nav.reelIdx >= posts.length) nav.reelIdx = 0;
    if (nav.reelIdx < 0) nav.reelIdx = posts.length - 1;
    const p = posts[nav.reelIdx];
    const bg = photoStyle(p);
    const comments = p.comments || [];
    return `${ttHeader()}
      <div class="ls-tt-feed">
        <div class="ls-tt-reel-sw"><span data-ls="reel:prev">${ico("back")}</span><span data-ls="reel:next">${ico("back", "", "transform:rotate(180deg)")}</span></div>
        <div class="ls-tt-video" style="background:${bg}">
          <div class="ls-icon"><img src="${p.icon}" alt=""${/islands\//.test(p.icon) ? ' style="object-fit:contain"' : ""}></div>
          <div class="ls-tt-rail">
            <div class="ls-tt-av">${av(p.author)}${S().followed.includes(p.author) || p.mine ? "" : `<span class="ls-followbadge" data-ls="follow:${esc(p.author)}">${ico("plusPlain")}</span>`}</div>
            <div class="ls-tt-act${p.liked ? " liked" : ""}" data-ls="like:${p.id}">${ico(p.liked ? "heartOn" : "heart")}<span class="ls-num">${fmt(p.likes)}</span></div>
            <div class="ls-tt-act" data-ls="comments:${p.id}">${ico("comment")}<span class="ls-num">${fmt(p.commentTotal || comments.length)}</span></div>
            <div class="ls-tt-act${p.saved ? " saved" : ""}" data-ls="save:${p.id}">${ico(p.saved ? "bookmarkOn" : "bookmark")}<span class="ls-num">${fmt(Math.round((p.likes || 0) * 0.04))}</span></div>
            <div class="ls-tt-act" data-ls="share:${p.id}">${ico("share")}<span class="ls-num">${fmt(p.reposts || 0)}</span></div>
            <div class="ls-disc"><img src="${p.icon}" alt=""></div>
          </div>
          <div class="ls-tt-progress"><i style="width:${18 + ((nav.reelIdx || 0) % 6) * 13}%"></i></div>
          <div class="ls-tt-cap"><b>${esc(p.handle || p.author)}</b>${esc(p.caption)} ${(p.tags || []).map((t) => `<span class="ls-tag">${esc(t)}</span>`).join(" ")}<div class="ls-tt-music">${ico("music")}<span>original sound · ${esc(p.author)} · ${fmt(p.views)} views</span></div></div>
        </div>
      </div>
      `;
  }
  function discoverHTML() {
    const names = [...new Set([...NPC_NAMES, ...npcsKnown()])].slice(0, 10);
    const s = S();
    if (nav.app === "ig") {
      const posts = allPosts("ig").filter((p) => p.format !== "Story").slice(0, 15);
      const uniq = posts.length ? posts : seedFeed().filter((p) => postApp(p) === "ig");
      return `<div class="ls-top"><span class="ls-ico" data-ls="tab:home">${ico("back")}</span><div class="ls-searchbar">${ico("search")}<input type="text" placeholder="Search"></div></div>
        <div class="ls-explore-tabs"><span class="on">Explore</span><span>Shop</span><span>Style</span><span>Travel</span></div>
        <div class="ls-grid3">${uniq.slice(0, 15).map((p) => `<div class="ls-cell" style="background:${cellStyle(p)}" data-ls="post:${p.id}">${p.photoImg ? "" : `<img src="${p.icon}" alt=""${/islands\//.test(p.icon) ? ' style="object-fit:contain"' : ""}>`}</div>`).join("")}</div>`;
    }
    return `<div class="ls-top"><span class="ls-ico" data-ls="tab:home">${ico("back")}</span><div class="ls-searchbar">${ico("search")}<input type="text" placeholder="Search accounts and sounds"></div></div>
      <div class="ls-inbox-tabs"><span class="on">Suggested</span><span>Accounts</span><span>Sounds</span><span>LIVE</span></div>
      <div class="ls-sec">Trending hashtags</div>
      <div class="ls-bio">${TAGS_POOL.slice(0, 10).map((t) => `<div style="padding:7px 0;border-bottom:1px solid #161616"><b style="font-size:14px">${t}</b><span style="display:block;color:#a8a8a8;font-size:12px">${fmt(rint(50000, 9000000))} videos</span></div>`).join("")}</div>
      <div class="ls-sec">Suggested accounts</div>
      ${names.map((n) => {
        const f = s.followed.includes(n);
        return `<div class="ls-row"><div class="ls-av">${avatarLetter(n)}</div><div class="ls-t"><b>${esc(n)}</b><span>${fmt(rint(1200, 90000))} followers · ${fmt(rint(10000, 2000000))} likes</span></div><div style="background:${f ? "#262626" : "#fe2c55"};padding:6px 12px;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer;color:#fff" data-ls="follow:${esc(n)}">${f ? "Following" : "Follow"}</div></div>`;
      }).join("")}`;
  }
  function reelsHTML() {
    const posts = allPosts("ig").filter((p) => ["Reel / Short", "Video", "Photo", "Live Stream", "Carousel"].includes(p.format));
    const list = posts.length ? posts : allPosts("ig");
    if (!list.length) return `${igHeader("Reels")}<div class="ls-empty">No reels yet.</div>`;
    const idx = ((nav.reelIdx % list.length) + list.length) % list.length;
    const p = list[idx];
    const bg = photoStyle(p);
    const comments = p.comments || [];
    return `${igHeader("Reels")}
      <div class="ls-tt-feed" style="height:545px">
        <div class="ls-tt-reel-sw"><span data-ls="reel:prev">${ico("back")}</span><span data-ls="reel:next">${ico("back", "", "transform:rotate(180deg)")}</span></div>
        <div class="ls-tt-video" style="background:${bg}">
          <div class="ls-icon"><img src="${p.icon}" alt=""${/islands\//.test(p.icon) ? ' style="object-fit:contain"' : ""}></div>
          <div class="ls-tt-rail">
            <div class="ls-tt-av">${av(p.author)}</div>
            <div class="ls-tt-act${p.liked ? " liked" : ""}" data-ls="like:${p.id}">${ico(p.liked ? "heartOn" : "heart")}<span class="ls-num">${fmt(p.likes)}</span></div>
            <div class="ls-tt-act" data-ls="comments:${p.id}">${ico("comment")}<span class="ls-num">${fmt(p.commentTotal || comments.length)}</span></div>
            <div class="ls-tt-act" data-ls="repost:${p.id}">${ico("repost")}<span class="ls-num">${fmt(p.reposts || 0)}</span></div>
            <div class="ls-tt-act" data-ls="share:${p.id}">${ico("share")}</div>
            <div class="ls-tt-act${p.saved ? " saved" : ""}" data-ls="save:${p.id}">${ico(p.saved ? "bookmarkOn" : "bookmark")}</div>
          </div>
          <div class="ls-tt-cap"><b>${esc(p.handle || p.author)}</b>${esc(p.caption)}<div class="ls-tt-music">${ico("music")}<span>${esc(p.location || "Luxury")} · ${fmt(p.views)} views</span></div></div>
        </div>
      </div>`;
  }
  function dmRowsHTML() {
    return dmContacts().map((name) => {
      const p = dmPreview(name);
      const last = p.last ? (p.last.from === "me" ? "You: " + p.last.text : p.last.text) : "Start a conversation";
      return `<div class="ls-row" data-ls="dm:${esc(name)}"><div class="ls-av">${avatarLetter(name)}</div><div class="ls-t"><b>${esc(name)}${p.unread ? ` <span class="ls-unread">${p.unread}</span>` : ""}</b><span>${esc(last)}</span></div><span class="ls-go">${ch()}</span></div>`;
    }).join("");
  }
  function dmHTML() {
    const name = nav.dmName;
    if (!name) return activityHTML();
    const d = dmFor(name);
    const msgs = d.messages.map((m) => `<div class="ls-dm-msg ${m.from === "me" ? "me" : "them"}">${esc(m.text)}${m.from === "me" ? `<div class="ls-dm-meta">${m.seen ? "Seen" : "Sent"}</div>` : ""}</div>`).join("");
    return `<div class="ls-top"><span class="ls-ico" data-ls="tab:${nav.app === "sc" ? "chat" : "inbox"}">${ico("back")}</span><span style="font-weight:700;font-size:16px;flex:1;text-align:center">${esc(name)}</span><span class="ls-ico"></span></div>
      <div class="ls-dm">${msgs}${d.typing ? `<div class="ls-dm-typing">${esc(name)} is typing…</div>` : ""}</div>
      <div class="ls-inputbar"><input id="lsDm" type="text" placeholder="Message..." maxlength="200"><button data-ls="dm-send">Send</button></div>`;
  }
  function activityHTML() {
    const s = S();
    const list = s.notifications.slice(0, 30);
    const rows = list.length ? list.map((n) => `<div class="ls-row"><img src="${n.icon || "emoji/1f514.png"}" alt=""><div class="ls-t"><b>${esc(n.text)}</b><span>${n.year}</span></div></div>`).join("") : '<div class="ls-empty">No activity yet. Post something!</div>';
    if (nav.app === "ig") return `<div class="ls-top"><span class="ls-ico" data-ls="tab:home">${ico("back")}</span><span style="font-weight:700;font-size:17px;flex:1;text-align:center">Notifications</span><span class="ls-ico">${ico("gear")}</span></div>
      <div class="ls-inbox-tabs"><span class="on">All</span><span>Follows</span><span>Comments</span><span>Likes</span></div>
      <div class="ls-sec">Messages</div>${dmRowsHTML()}
      <div class="ls-sec">Activity</div>${rows}`;
    return `<div class="ls-top"><span class="ls-ico" data-ls="tab:home">${ico("back")}</span><span style="font-weight:700;font-size:17px;flex:1;text-align:center">Inbox</span><span class="ls-ico">${ico("gear")}</span></div>
      <div class="ls-inbox-tabs"><span class="on">All activity</span><span>Likes</span><span>Comments</span><span>Followers</span></div>
      <div class="ls-sec">Messages</div>${dmRowsHTML()}
      <div class="ls-sec">Activity</div>${rows}`;
  }
  function profileHTML() {
    const s = S(), posts = s.posts.slice().reverse().filter((p) => postApp(p) === nav.app);
    const highlights = s.stories.filter((h) => (h.app || "ig") === nav.app).slice(0, 5);
    if (nav.app === "ig") return `${igHeader("profile")}
      <div class="ls-prof">
        <div class="ls-prow"><div class="ls-pav">${avatarLetter(s.name)}</div><div class="ls-stats"><div><b>${fmt(posts.length)}</b><span>Posts</span></div><div><b>${fmt(s.followers)}</b><span>Followers</span></div><div><b>${fmt(s.following)}</b><span>Following</span></div></div></div>
        <div class="ls-bio"><b>${esc(s.name)}</b><br>${esc(s.bio)}<br><span style="color:#a8a8a8">${esc(s.handle)}</span></div>
        <div class="ls-pbtn"><div data-ls="edit">Edit Profile</div><div data-ls="compose:ig">New Post</div><div class="ls-btn-icon" data-ls="tab:search">${ico("grid")}</div></div>
      </div>
      <div class="ls-stories">${highlights.length ? highlights.map((h) => `<div class="ls-story" data-ls="story:${h.id}"><div class="ls-ring"><div><img src="${h.icon}" alt=""></div></div><small>Story</small></div>`).join("") : ""}<div class="ls-story" data-ls="compose:ig"><div class="ls-ring" style="background:#2a2a2a"><div><img src="emoji/1f4f8.png" alt=""></div></div><small>New</small></div></div>
      <div class="ls-prof-tabs"><span class="on" data-ls="tab:home">${ico("grid")}</span><span data-ls="tab:reels">${ico("reels")}</span><span>${ico("tagged")}</span></div>
      ${posts.length ? `<div class="ls-grid3">${posts.map((p) => `<div class="ls-cell" style="background:${cellStyle(p)}" data-ls="post:${p.id}">${p.photoImg ? "" : `<img src="${p.icon}" alt=""${/islands\//.test(p.icon) ? ' style="object-fit:contain"' : ""}>`}</div>`).join("")}</div>` : '<div class="ls-empty">No posts yet. Tap New Post.</div>'}`;
    const gear = classicAccountKey() ? `<span class="ls-ico" data-ls="classic" title="Classic account settings">${ico("gear")}</span>` : "";
    return `<div class="ls-top"><span class="ls-ico"></span><span class="ls-tt-handle">${ico("lock", "ls-lock")} ${esc(s.handle)}</span><span class="ls-topr">${gear}<span class="ls-ico">${ico("menu")}</span></span></div>
      <div class="ls-tt-prof">
        <div class="ls-pav">${avatarLetter(s.name)}</div>
        <div class="ls-tt-name">${esc(s.handle)}</div>
        <div class="ls-tt-stats"><div><b>${fmt(s.following)}</b><span>Following</span></div><div><b>${fmt(s.followers)}</b><span>Followers</span></div><div><b>${fmt(s.likes)}</b><span>Likes</span></div></div>
        <div class="ls-pbtn"><div data-ls="edit">Edit profile</div><div data-ls="compose:tt">New post</div><div class="ls-btn-icon" data-ls="tab:inbox">${ico("bookmark")}</div></div>
        <div class="ls-bio"><b>${esc(s.name)}</b><br>${esc(s.bio)}<br><span style="color:#a8a8a8">${esc(s.handle)}</span></div>
      </div>
      <div class="ls-tt-tabs2"><span class="on">${ico("grid")}</span><span>${ico("lock")}</span></div>
      ${posts.length ? `<div class="ls-grid3">${posts.map((p) => `<div class="ls-cell" style="background:${cellStyle(p)}" data-ls="post:${p.id}">${p.photoImg ? "" : `<img src="${p.icon}" alt=""${/islands\//.test(p.icon) ? ' style="object-fit:contain"' : ""}>`}<span class="ls-views">${ico("play")} ${fmt(p.views)}</span></div>`).join("")}</div>` : '<div class="ls-empty">No posts yet. Tap + to post.</div>'}`;
  }
  function postHTML(id) {
    const p = postById(id);
    if (!p) return appHTML();
    return `<div class="ls-top"><span class="ls-ico" data-ls="back">${ico("back")}</span><span style="font-weight:700;font-size:16px;flex:1;text-align:center">Post</span><span class="ls-ico" data-ls="share:${p.id}">${ico("share")}</span></div>
      ${postCard(p)}
      <div class="ls-sec">Comments</div>
      ${commentListHTML(p)}
      <div class="ls-inputbar"><input id="lsComment" type="text" placeholder="Add a comment..." maxlength="140"><button data-ls="sendcm:${p.id}">Post</button></div>`;
  }
  function commentListHTML(p) {
    const list = (p.comments || []).slice(0, 100);
    const total = p.commentTotal || list.length;
    return list.length
      ? `<div class="ls-cmts"><div class="ls-cm" style="color:#8e8e93">Showing ${list.length} of ${fmt(total)} comments</div>${list.map((c) => `<div class="ls-cm${c.liked ? " liked" : ""}"><div style="flex:1"><b>${esc(c.user)}${c.mine ? " (you)" : ""}</b>${esc(c.text)}<small>${c.likes || 0} likes</small></div><button class="ls-cm-l" style="width:26px;height:26px;display:flex;align-items:center;justify-content:center" data-ls="likecm:${p.id}:${c.id}">${ico(c.liked ? "heartOn" : "heart", "", "width:16px;height:16px")}</button></div>`).join("")}</div>`
      : '<div class="ls-empty">No comments yet.</div>';
  }
  function commentsHTML() {
    const p = postById(nav.postId);
    if (!p) return appHTML();
    return `<div class="ls-top"><span class="ls-ico" data-ls="back">${ico("back")}</span><span class="ls-brand" style="flex:1;text-align:center">Comments</span><span class="ls-ico"></span></div>
      <div class="ls-ph">${av(p.author)}<div><b>${esc(p.handle || p.author)}</b><span>${esc(p.title || "")}</span></div></div>
      ${commentListHTML(p)}
      <div class="ls-inputbar"><input id="lsComment" type="text" placeholder="Add a comment..." maxlength="140"><button data-ls="sendcm:${p.id}">Post</button></div>`;
  }
  function storyHTML() {
    const list = storyQueue(nav.app);
    if (!list.length) list.push({ id: "np0", author: pick(NPC_NAMES), icon: photoFor("vacation", 1) || "emoji/1f4f8.png", photo: pick(PHOTOS).name, text: "Living the luxury life.", mine: false });
    let idx = Number(nav.storyIndex);
    if (!Number.isFinite(idx) || idx < 0 || idx >= list.length) idx = Math.max(0, list.findIndex((x) => x.id === nav.storyId));
    if (idx < 0) idx = 0;
    nav.storyIndex = idx;
    const data = list[idx];
    nav.storyAuthor = data.author;
    const ph = photoOf(data.photo);
    const bars = list.map((_, i) => `<i class="${i <= idx ? "on" : ""}"></i>`).join("");
    return `<div class="ls-storyview" style="background:${ph.bg}">
      <div class="ls-bars">${bars}</div>
      <span class="ls-x" data-ls="back" style="width:28px;height:28px;display:flex;align-items:center;justify-content:center">${ico("close", "", "width:22px;height:22px")}</span>
      ${idx > 0 ? '<span class="ls-story-prev" data-ls="story-prev" title="Previous story"></span>' : ""}
      ${idx < list.length - 1 ? '<span class="ls-story-next" data-ls="story-next" title="Next story"></span>' : ""}
      <div class="ls-storycard"><div class="ls-sh">${av(data.author)} ${esc(data.author)} <small>${yearNow()} · ${idx + 1}/${list.length}</small></div><img src="${data.icon}" alt=""${/islands\//.test(data.icon) ? ' style="object-fit:contain"' : ""}><p>${esc(data.text || "")}</p></div>
      <div class="ls-send"><input id="lsStoryMsg" type="text" placeholder="Send message..." maxlength="200"><button data-ls="story-send">Send</button><span class="ls-ico" data-ls="like-story">${ico("heart")}</span></div>
    </div>`;
  }

  // ------------------------------------------------------------------ binding
  function bind() {
    if (typeof sList === "undefined" || !sList.querySelectorAll) return;
    sList.querySelectorAll("[data-ls]").forEach((el) => {
      el.onclick = (e) => {
        e && e.stopPropagation && e.stopPropagation();
        const raw = el.getAttribute("data-ls") || "",
          parts = raw.split(":");
        const a = parts[0], b = parts[1], c = parts[2];
        snd("choice");
        if (a === "app") {
          openApp(b);
          if (c === "profile") { nav.tab = "profile"; render(); }
        } else if (a === "classic") {
          if (typeof classicOpenAccount === "function") {
            const key = nav.classic || classicAccountKey();
            if (key) classicOpenAccount(key);
          }
        } else if (a === "insights") {
          nav.screen = "insights"; render();
        } else if (a === "accept") {
          acceptInvite(b); render();
        } else if (a === "career") {
          if (b) chooseCareer(b); else nav.screen = "career";
          render();
        } else if (a === "posture") {
          setPosture(b); render();
        } else if (a === "offer") {
          acceptOffer(b); render();
        } else if (a === "decline") {
          declineOffer(b); render();
        } else if (a === "stream") {
          toggleStream(b); render();
        } else if (a === "resolve") {
          resolveControversy(b); render();
        } else if (a === "compose") {
          openCompose(b || nav.app);
        } else if (a === "tttab") {
          nav.ttTab = b;
          nav.screen = "app";
          nav.tab = "home";
          nav.reelIdx = 0;
          render();
        } else if (a === "golive") {
          openCompose("tt");
          if (nav.compose) nav.compose.format = "Live Stream";
          render();
        } else if (a === "tab") {
          nav.screen = "app";
          nav.tab = b;
          nav.reelIdx = 0;
          render();
        } else if (a === "hub") { nav.screen = "hub"; render(); }
        else if (a === "back") { backNav(); }
        else if (a === "post") { nav.screen = "post"; nav.postId = b; render(); }
        else if (a === "like") { toggleLike(b); render(); }
        else if (a === "comments") { nav.screen = "comments"; nav.postId = b; render(); }
        else if (a === "repost") { repostPost(b); }
        else if (a === "save") { toggleSave(b); }
        else if (a === "share") { shareToStory(b); }
        else if (a === "follow") { followAccount(b); }
        else if (a === "edit") { editBio(); }
        else if (a === "story") {
          const list = storyQueue(nav.app);
          nav.storyId = b;
          nav.storyIndex = Math.max(0, list.findIndex((x) => x.id === b));
          nav.storyAuthor = b;
          nav.screen = "story";
          render();
        }
        else if (a === "story-prev" || a === "story-next") {
          const list = storyQueue(nav.app);
          nav.storyIndex = clamp((Number(nav.storyIndex) || 0) + (a === "story-next" ? 1 : -1), 0, Math.max(0, list.length - 1));
          nav.storyId = list[nav.storyIndex] ? list[nav.storyIndex].id : null;
          render();
        }
        else if (a === "story-send") {
          const inp = document.getElementById("lsStoryMsg");
          const txt = inp ? inp.value : "";
          if (!String(txt).trim()) return;
          const name = nav.storyAuthor;
          if (!name || name === S().name) { notify("Story", "This is your story."); return; }
          nav.dmName = name;
          nav.screen = "dm";
          sendDM(txt);
        }
        else if (a === "dm") {
          nav.screen = "dm";
          nav.dmName = b;
          const d = dmFor(b);
          d.unread = 0;
          render();
        }
        else if (a === "dm-send") {
          const inp = document.getElementById("lsDm");
          sendDM(inp ? inp.value : "");
        }
        else if (a === "reel") {
          nav.reelIdx += b === "next" ? 1 : -1;
          render();
        }
        else if (a === "likecm") { likeComment(b, c); render(); }
        else if (a === "sendcm") {
          const inp = document.getElementById("lsComment");
          addComment(b, inp ? inp.value : "");
          render();
        }
        else if (a === "c-app") { nav.compose.app = b; if (b === "sc") nav.compose.format = "Story"; render(); }
        else if (a === "c-format") { nav.compose.format = FORMATS[(FORMATS.indexOf(nav.compose.format) + 1) % FORMATS.length]; render(); }
        else if (a === "c-flex") {
          const i = FLEX.findIndex((f) => f.id === nav.compose.flexId);
          nav.compose.flexId = FLEX[(i + 1) % FLEX.length].id;
          nav.compose.assetIdx = 0;
          render();
        }
        else if (a === "c-asset") {
          const list = currentAssets(nav.compose.flexId);
          nav.compose.assetIdx = list.length ? (nav.compose.assetIdx + 1) % list.length : 0;
          render();
        }
        else if (a === "c-loc") { nav.compose.locIdx = (nav.compose.locIdx + 1) % Math.max(1, places().length); render(); }
        else if (a === "c-idea") {
          const ideas = playerCaptionIdeas(nav.compose.flexId);
          nav.compose.desc = ideas[Number(b)] || nav.compose.desc;
          render();
        }
        else if (a === "c-surprise") {
          const c = nav.compose || (nav.compose = defaultCompose(nav.app));
          c.format = pick(FORMATS);
          const unlocked = FLEX.filter((f) => flexUnlocked(f.id));
          c.flexId = (unlocked.length ? pick(unlocked) : pick(FLEX)).id;
          const list = currentAssets(c.flexId);
          c.assetIdx = list.length ? rint(0, list.length - 1) : 0;
          c.locIdx = rint(0, Math.max(0, places().length - 1));
          c.styleIdx = rint(0, PHOTOS.length - 1);
          c.tags = pick(NPC_TAG_SETS).join(" ");
          c.desc = pick(playerCaptionIdeas(c.flexId));
          c.customLoc = "";
          render();
        }
        else if (a === "morefeed") { loadMoreFeed(12, nav.app); render(); }
        else if (a === "c-photo") { nav.compose.styleIdx = (nav.compose.styleIdx + 1) % PHOTOS.length; render(); }
        else if (a === "c-tag") {
          const list = nav.compose.tagged || (nav.compose.tagged = []);
          const i = list.indexOf(b);
          if (i >= 0) list.splice(i, 1);
          else list.push(b);
          render();
        }
        else if (a === "c-post") {
          const d = document.getElementById("lsDesc"), t = document.getElementById("lsTags"), l = document.getElementById("lsLoc");
          if (d) nav.compose.desc = d.value;
          if (t) nav.compose.tags = t.value;
          if (l) nav.compose.customLoc = l.value;
          if (nav.compose.format === "Live Stream") startLive(nav.compose);
          else {
            const p = publishPost(nav.compose);
            if (!p) return;
            nav.app = p.app || nav.compose.app;
            nav.screen = "app";
            nav.tab = "home";
            render();
          }
        }
        else if (a === "live-end") { endLive(); }
      };
    });
    // TikTok full-screen feed: swipe up/down (touch, mouse drag or wheel) moves to the next/previous post
    const ttFeed = typeof sList.querySelector === "function" ? sList.querySelector(".ls-tt-feed") : null;
    if (ttFeed && typeof ttFeed.addEventListener === "function") {
      let sx = 0, sy = 0, wheelLock = 0;
      const step = (d) => {
        if (nav.screen !== "app") return;
        nav.reelIdx = (nav.reelIdx || 0) + d;
        render();
      };
      ttFeed.addEventListener("touchstart", (e) => {
        const t = e.touches && e.touches[0];
        if (t) { sx = t.clientX; sy = t.clientY; }
      }, { passive: true });
      ttFeed.addEventListener("touchend", (e) => {
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) return;
        const dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dy) < 42 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
        step(dy < 0 ? 1 : -1);
      }, { passive: true });
      ttFeed.addEventListener("wheel", (e) => {
        if (Math.abs(e.deltaY) < 8) return;
        if (e.cancelable) e.preventDefault();
        const now = Date.now();
        if (now - wheelLock < 350) return;
        wheelLock = now;
        step(e.deltaY > 0 ? 1 : -1);
      }, { passive: false });
      let dragging = false;
      ttFeed.addEventListener("mousedown", (e) => {
        if (e.button === 0) { dragging = true; sx = e.clientX; sy = e.clientY; }
      });
      ttFeed.addEventListener("mouseup", (e) => {
        if (!dragging) return;
        dragging = false;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dy) >= 42 && Math.abs(dy) > Math.abs(dx) * 1.2) step(dy < 0 ? 1 : -1);
      });
    }
  }
  function backNav() {
    if (nav.screen === "story" || nav.screen === "comments" || nav.screen === "post") {
      nav.screen = "app";
      nav.storyId = null;
      nav.storyIndex = null;
      render();
    } else if (nav.screen === "dm") { nav.screen = "app"; nav.tab = nav.app === "sc" ? "chat" : "inbox"; nav.dmName = null; render(); }
    else if (nav.screen === "compose") { nav.screen = "app"; render(); }
    else if (nav.screen === "insights" || nav.screen === "career") { nav.screen = "hub"; render(); }
    else openHub();
  }

  // ------------------------------------------------------------------ Activities row + boot
  function ensureRow() {
    let el = document.getElementById("actLuxSocial");
    const s = S();
    if (!el) {
      const html = `<div class="row" id="actLuxSocial"><img src="emoji/1f4f8.png" alt="">            <div class="t"><b>Luxury Social</b><span>Instagram, TikTok, Snapchat & Facebook · ${fmt(s.posts.length)} posts · ${fmt(s.followers)} followers</span></div>${ch()}</div>`;
      const all = [...sList.querySelectorAll(".sec")].find((x) => x.textContent.trim() === "All");
      if (all) all.insertAdjacentHTML("beforebegin", html);
      else sList.insertAdjacentHTML("beforeend", html);
      el = document.getElementById("actLuxSocial");
    }
    if (el)
      el.onclick = () => {
        if (typeof state !== "undefined" && state.dead) return;
        snd("choice");
        openHub();
      };
  }
  function hookActivities() {
    if (typeof window.openActivities !== "function") return false;
    const orig = window.openActivities;
    window.openActivities = function () {
      const r = orig.apply(this, arguments);
      try {
        if (typeof sTitle !== "undefined" && sTitle.textContent === "ACTIVITIES") ensureRow();
      } catch (e) {
        console.warn("[lux-social] activities", e);
      }
      return r;
    };
    return true;
  }
  // ------------------------------------------------------------------ old Social Media screen hooks (Assets > Social Media)
  function addSocialListRow() {
    try {
      if (typeof sList === "undefined" || !sList || !sList.insertAdjacentHTML) return;
      if (typeof sTitle !== "undefined" && !/SOCIAL MEDIA/i.test(String(sTitle.textContent || ""))) return;
      if (document.getElementById("lsFromSocial")) return;
      const s = S();
      const html = `<div class="row" id="lsFromSocial"><img src="emoji/1f4f8.png" alt=""><div class="t"><b>Instagram, TikTok, Snapchat & Facebook · Luxury Social</b><span>New app screens: feed, stories, reels, live, snaps, flexing, career · ${fmt(s.followers)} followers</span></div><span style="margin-left:auto">${ch()}</span></div>`;
      sList.insertAdjacentHTML("afterbegin", html);
      const el = document.getElementById("lsFromSocial");
      if (el) el.onclick = () => { snd("choice"); openHub(); };
    } catch (e) { console.warn("[lux-social] social list row", e); }
  }
  function hookSocialScreens() {
    let ok = false;
    try {
      if (typeof window.openSocialAccount === "function" && !window.openSocialAccount.__lsHooked) {
        const orig = window.openSocialAccount;
        classicOpenAccount = orig;
        const wrapped = function (e) {
          try {
            if (typeof state !== "undefined" && !state.dead) {
              const raw = typeof socBase === "function" ? String(socBase(e) || "") : String(e).split("~")[0];
              const base = raw.toLowerCase();
              const ended = typeof socEnded === "function" && socEnded(e);
              const acct = state.social && state.social[e];
              const appMap = { instagram: "ig", tiktok: "tt", facebook: "fb", snapchat: "sc" };
              if (appMap[base] && !ended && (!acct || !acct.stranger)) {
                snd("choice");
                openApp(appMap[base], e);
                return;
              }
            }
          } catch (err) { console.warn("[lux-social] account hook", err); }
          return orig.apply(this, arguments);
        };
        wrapped.__lsHooked = true;
        window.openSocialAccount = wrapped;
        ok = true;
      }
      if (typeof window.openSocial === "function" && !window.openSocial.__lsHooked) {
        const origSoc = window.openSocial;
        const wrappedSoc = function () {
          const r = origSoc.apply(this, arguments);
          try { addSocialListRow(); } catch (e) {}
          return r;
        };
        wrappedSoc.__lsHooked = true;
        window.openSocial = wrappedSoc;
        ok = true;
      }
      if (typeof document !== "undefined" && document.addEventListener && !window.__lsSocClickHooked) {
        window.__lsSocClickHooked = true;
        document.addEventListener("click", (ev) => {
          try {
            const row = ev.target && ev.target.closest ? ev.target.closest("[data-soc]") : null;
            if (!row) return;
            const key = row.getAttribute("data-soc");
            if (!key || typeof state === "undefined" || state.dead) return;
            const raw = typeof socBase === "function" ? String(socBase(key) || "") : String(key).split("~")[0];
            const base = raw.toLowerCase();
            if (!["instagram", "tiktok", "facebook", "snapchat"].includes(base)) return;
            const ended = typeof socEnded === "function" && socEnded(key);
            const acct = state.social && state.social[key];
            if (ended || (acct && acct.stranger)) return;
            ev.preventDefault();
            ev.stopPropagation();
            if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
            snd("choice");
            openApp({ instagram: "ig", tiktok: "tt", facebook: "fb", snapchat: "sc" }[base], key);
          } catch (err) {}
        }, true);
      }
    } catch (e) { console.warn("[lux-social] hooks", e); }
    return ok;
  }
  function boot() {
    if (typeof state === "undefined" || typeof openActivities !== "function" || typeof sList === "undefined" || !document.getElementById("ageBtn"))
      return setTimeout(boot, 150);
    hookActivities();
    hookSocialScreens();
    try {
      document.getElementById("ageBtn").addEventListener("click", () => setTimeout(() => { try { yearlySocial(); } catch (e) {} }, 1100));
    } catch (e) {}
    console.log("[lux-social] loaded");
  }

  window.FL_LUX_SOCIAL = {
    open: openHub,
    openApp,
    openCompose,
    S,
    FLEX,
    FORMATS,
    PHOTOS,
    PHOTO_POOLS,
    photoFor,
    TAGS_POOL,
    allPosts,
    storyQueue,
    publishPost,
    toggleLike,
    addComment,
    likeComment,
    repostPost,
    toggleSave,
    shareToStory,
    followAccount,
    startLive,
    endLive,
    flexAssets,
    flexUnlocked,
    npcsKnown,
    places,
    seedFeed,
    render,
    trends,
    postQuality,
    acceptInvite,
    maybeInvite,
    yearlySocial,
    CAREERS,
    STREAMS,
    POSTURES,
    careerOf,
    chooseCareer,
    setPosture,
    streamUnlocked,
    toggleStream,
    makeOffer,
    generateLead,
    acceptOffer,
    declineOffer,
    resolveControversy,
    consequences,
    postUniverseCount,
    npcCombinationCount,
    customCombinationCount,
    npcPostAt,
    seedFeed,
    feedGenerate,
    loadMoreFeed,
    playerCaptionIdeas,
    storyQueue,
    dmFor,
    dmPreview,
    sendDM,
    npcReply,
    nav: () => nav,
  };
  boot();
})();
