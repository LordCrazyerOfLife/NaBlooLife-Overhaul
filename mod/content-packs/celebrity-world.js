/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Celebrity World (celebrity-world.js): la industria del entretenimiento viva.
 * Famosos simulados que envejecen, trabajan, se enamoran, se pelean, ganan premios,
 * se retiran y vuelven. Trae prensa (medios ficticios con su epoca), paparazzi,
 * rumores, controversias con estado de verificacion, fans y guerras de fans,
 * plataformas sociales de cada era, premios, alfombra roja, fiestas privadas,
 * filtraciones, momentos virales y oficina de prensa.
 *
 * El jugador puede vivir de famoso o tratar con famosos como persona normal.
 * Estado en state.celeb (JSON puro). Textos en ingles (i18n lo hace freebuff).
 */
(() => {
  "use strict";
  if (window.FL_CELEB) return;

  // ---------------------------------------------------------------- utilidades
  const rnd = Math.random;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const rf = (a, b) => a + rnd() * (b - a);
  const cl = (v, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 100 : b, v));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>\"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const ICON = (c) => `emoji/${c}.png`;
  const CHEV = () => (typeof CHEV_ === "function" ? CHEV_() : "");
  const DOTS = () => (typeof DOTS_ === "function" ? DOTS_() : "");
  const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  const fmt = (n) =>
    !n ? "0" : n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + "K" : String(Math.round(n));
  let CLOCK = 0; // reloj de simulacion (tests y avance rapido)
  const yearNow = () => CLOCK || (state.birthYear || 2026 - (state.age || 0)) + (state.age || 0);
  const alive = (c) => c && !c.dead;

  // ---------------------------------------------------------------- datos base
  const REGIONS = [
    ["na", "North America"],
    ["latam", "Latin America"],
    ["eu", "Europe"],
    ["af", "Africa"],
    ["me", "Middle East"],
    ["asia", "Asia"],
    ["oce", "Oceania"],
  ];
  const REGION_NAME = Object.fromEntries(REGIONS);

  const COUNTRIES = [
    { n: "USA", r: "na", c: "anglo" }, { n: "Canada", r: "na", c: "anglo" },
    { n: "Mexico", r: "latam", c: "latin" }, { n: "Brazil", r: "latam", c: "latin" }, { n: "Colombia", r: "latam", c: "latin" },
    { n: "Argentina", r: "latam", c: "latin" }, { n: "Puerto Rico", r: "latam", c: "latin" }, { n: "Chile", r: "latam", c: "latin" },
    { n: "UK", r: "eu", c: "anglo" }, { n: "Ireland", r: "eu", c: "anglo" },
    { n: "France", r: "eu", c: "euro" }, { n: "Italy", r: "eu", c: "latin" }, { n: "Spain", r: "eu", c: "latin" },
    { n: "Germany", r: "eu", c: "euro" }, { n: "Sweden", r: "eu", c: "euro" }, { n: "Netherlands", r: "eu", c: "euro" },
    { n: "Nigeria", r: "af", c: "afro" }, { n: "South Africa", r: "af", c: "afro" }, { n: "Ghana", r: "af", c: "afro" }, { n: "Kenya", r: "af", c: "afro" },
    { n: "UAE", r: "me", c: "arab" }, { n: "Saudi Arabia", r: "me", c: "arab" }, { n: "Lebanon", r: "me", c: "arab" },
    { n: "Turkey", r: "me", c: "arab" }, { n: "Israel", r: "me", c: "arab" },
    { n: "Japan", r: "asia", c: "asian" }, { n: "South Korea", r: "asia", c: "asian" }, { n: "China", r: "asia", c: "asian" },
    { n: "India", r: "asia", c: "desi" }, { n: "Philippines", r: "asia", c: "asian" }, { n: "Thailand", r: "asia", c: "asian" },
    { n: "Indonesia", r: "asia", c: "asian" },
    { n: "Australia", r: "oce", c: "anglo" }, { n: "New Zealand", r: "oce", c: "anglo" },
  ];
  const CITIES = {
    na: ["New York", "Los Angeles", "Atlanta", "Toronto", "Miami", "Chicago", "Nashville"],
    latam: ["Mexico City", "Sao Paulo", "Bogota", "Buenos Aires", "San Juan", "Medellin", "Santiago"],
    eu: ["London", "Paris", "Milan", "Berlin", "Madrid", "Stockholm", "Amsterdam", "Rome"],
    af: ["Lagos", "Johannesburg", "Accra", "Nairobi", "Cape Town"],
    me: ["Dubai", "Riyadh", "Beirut", "Istanbul", "Abu Dhabi", "Tel Aviv"],
    asia: ["Tokyo", "Seoul", "Shanghai", "Mumbai", "Manila", "Bangkok", "Jakarta"],
    oce: ["Sydney", "Melbourne", "Auckland"],
  };

  const NAMES = {
    anglo: {
      m: ["James", "Ethan", "Noah", "Liam", "Marcus", "Owen", "Dylan", "Caleb", "Tyler", "Nathan", "Elliot", "Riley", "Logan", "Grant", "Miles", "Dean", "Cole", "Reid"],
      f: ["Ava", "Chloe", "Maya", "Emma", "Ruby", "Nora", "Ella", "Sienna", "Paige", "Zoe", "Lily", "Hazel", "Tara", "Dana", "Ivy", "June", "Skye", "Willa"],
      l: ["Hayes", "Bennett", "Carter", "Ellis", "Monroe", "Parker", "Reeves", "Sutton", "Walker", "Kingsley", "Holt", "Vance", "Brooks", "Dalton", "Foster", "Hayden"],
    },
    latin: {
      m: ["Mateo", "Diego", "Luis", "Andres", "Rafael", "Javier", "Emilio", "Santiago", "Julian", "Bruno", "Thiago", "Nicolas"],
      f: ["Sofia", "Valentina", "Camila", "Isabela", "Lucia", "Gabriela", "Renata", "Mariana", "Daniela", "Paloma", "Bianca", "Ximena"],
      l: ["Morales", "Vargas", "Reyes", "Salazar", "Duarte", "Castillo", "Lopez", "Mendoza", "Ferreira", "Navarro", "Ortiz", "Silva"],
    },
    euro: {
      m: ["Lukas", "Matteo", "Henrik", "Emil", "Pierre", "Niklas", "Alessio", "Jasper", "Soren", "Claude", "Milan", "Fabian"],
      f: ["Elise", "Frieda", "Amelie", "Anouk", "Lena", "Giulia", "Margot", "Ingrid", "Therese", "Clara", "Nadia", "Svea"],
      l: ["Vogel", "Moreau", "Bianchi", "Lindqvist", "Vermeer", "Keller", "Rossi", "Dahl", "Blom", "Marchand", "Berger", "Falk"],
    },
    afro: {
      m: ["Kwame", "Chidi", "Tunde", "Sibusiso", "Kofi", "Jomo", "Ayo", "Emeka", "Thabo", "Obi", "Kelechi", "Mosi"],
      f: ["Zola", "Amara", "Nia", "Thandi", "Ayana", "Ife", "Simi", "Lerato", "Adaeze", "Makena", "Nandi", "Yara"],
      l: ["Okafor", "Mensah", "Adeyemi", "Mbeki", "Nkosi", "Diallo", "Achebe", "Owusu", "Kamara", "Balogun", "Dube", "Abara"],
    },
    arab: {
      m: ["Omar", "Karim", "Yusuf", "Rami", "Tariq", "Hadi", "Sami", "Bilal", "Nabil", "Faisal", "Zaid", "Adnan"],
      f: ["Layla", "Yasmin", "Noor", "Amal", "Rania", "Salma", "Dana", "Hiba", "Mariam", "Sana", "Farah", "Lina"],
      l: ["Haddad", "Rahman", "Nasser", "Khoury", "Aziz", "Saleh", "Mansour", "Khalil", "Farsi", "Demir", "Aydin", "Karim"],
    },
    asian: {
      m: ["Kenji", "Hiro", "Jun", "Minho", "Ren", "Takeshi", "Jae", "Wei", "Arjun", "Ravi", "Niran", "Donghyun"],
      f: ["Yuna", "Hana", "Sora", "Mina", "Rin", "Airi", "Soojin", "Mei", "Priya", "Anaya", "Linh", "Kanya"],
      l: ["Tanaka", "Sato", "Kim", "Park", "Chen", "Wong", "Yamada", "Nguyen", "Sharma", "Patel", "Lim", "Nakamura"],
    },
    desi: {
      m: ["Arjun", "Rohit", "Aditya", "Vikram", "Kabir", "Rahul", "Dev", "Aryan"],
      f: ["Priya", "Ananya", "Meera", "Kavya", "Nisha", "Aditi", "Riya", "Tara"],
      l: ["Sharma", "Mehta", "Kapoor", "Rao", "Iyer", "Chopra", "Bose", "Nair"],
    },
  };

  const STAGE_A = ["Velvet", "Neon", "Midnight", "Golden", "Crimson", "Electric", "Silver", "Static", "Paper", "Lunar", "Crystal", "Wild", "Blue", "Dark", "Sunset", "Cherry"];
  const STAGE_B = ["Static", "Kane", "Nova", "Riot", "Echo", "Saint", "Halo", "Theory", "Motive", "Boulevard", "Empire", "Fever", "Mirage", "Atlas", "Crown", "Venom"];
  const STAGE_SOLO = ["Kyro", "Zaya", "Nyx", "Volt", "Juno", "Kaz", "Raze", "Nova", "Zeal", "Sable", "Orion", "Echo"];

  const INDS = [
    { id: "music", n: "Music", icon: "1f3b5", since: 1800, profs: ["Singer", "Rapper", "Music artist", "Record producer", "DJ"], tier: [25, 100] },
    { id: "film", n: "Film & TV", icon: "1f3ac", since: 1895, profs: ["Actor", "Actress", "Film director", "Television personality"], tier: [20, 95] },
    { id: "fashion", n: "Fashion & Modeling", icon: "1f457", since: 1850, profs: ["Model", "Fashion designer", "Fashion entrepreneur"], tier: [15, 85] },
    { id: "sport", n: "Sport", icon: "1f3c6", since: 1800, profs: ["Footballer", "Basketball player", "Boxer", "MMA fighter", "Racing driver", "Tennis player", "Golfer"], tier: [25, 95] },
    { id: "creator", n: "Creators", icon: "1f4f1", since: 2005, profs: ["Influencer", "Streamer", "YouTuber", "Podcaster"], tier: [10, 100] },
    { id: "business", n: "Business", icon: "1f4b0", since: 1800, profs: ["Business founder", "Billionaire", "Fashion entrepreneur"], tier: [20, 90] },
    { id: "comedy", n: "Comedy", icon: "1f3ad", since: 1850, profs: ["Comedian", "Television presenter", "Podcaster"], tier: [15, 90] },
    { id: "words", n: "Words & Journalism", icon: "1f4f0", since: 1800, profs: ["Author", "Journalist", "Podcaster"], tier: [10, 80] },
    { id: "food", n: "Food", icon: "1f373", since: 1850, profs: ["Celebrity chef", "Restaurateur"], tier: [10, 80] },
  ];
  const IND_NAME = Object.fromEntries(INDS.map((i) => [i.id, i.n]));
  const indOf = (id) => INDS.find((i) => i.id === id) || INDS[0];

  const OUTLETS = [
    { id: "register", n: "The Society Register", c: "USA", since: 1800, cat: "society", aud: 3, rep: 70, freq: "weekly", tone: "formal, discreet" },
    { id: "telegraph", n: "The Gossip Telegraph", c: "USA", since: 1878, cat: "gossip", aud: 9, rep: 41, freq: "daily", tone: "scandal-hungry" },
    { id: "variety", n: "Stage & Screen Gazette", c: "USA", since: 1905, cat: "industry", aud: 14, rep: 74, freq: "daily", tone: "trade, measured" },
    { id: "globalent", n: "Global Entertainment News", c: "USA", since: 1922, cat: "news", aud: 38, rep: 66, freq: "hourly", tone: "straight news" },
    { id: "insider", n: "Hollywood Insider", c: "USA", since: 1934, cat: "film", aud: 31, rep: 58, freq: "daily", tone: "insider, chatty" },
    { id: "stardaily", n: "StarDaily", c: "USA", since: 1974, cat: "celebrity", aud: 62, rep: 44, freq: "hourly", tone: "loud, photo-first" },
    { id: "brits", n: "The London Spotlight", c: "UK", since: 1961, cat: "celebrity", aud: 22, rep: 63, freq: "daily", tone: "dry, witty" },
    { id: "musicscope", n: "MusicScope", c: "USA", since: 1962, cat: "music", aud: 19, rep: 71, freq: "daily", tone: "chart-obsessed" },
    { id: "popwire", n: "PopWire", c: "USA", since: 1998, cat: "celebrity", aud: 74, rep: 55, freq: "minute-by-minute", tone: "fast, cheeky" },
    { id: "redcarpet", n: "Red Carpet Daily", c: "France", since: 1994, cat: "fashion", aud: 27, rep: 60, freq: "daily", tone: "stylish, catty" },
    { id: "famewatch", n: "FameWatch", c: "UK", since: 1989, cat: "gossip", aud: 33, rep: 38, freq: "hourly", tone: "rumour mill" },
    { id: "scenenow", n: "SceneNow", c: "USA", since: 2011, cat: "creator", aud: 45, rep: 49, freq: "minute-by-minute", tone: "meme-literate" },
    { id: "viralscene", n: "ViralScene", c: "USA", since: 2015, cat: "viral", aud: 58, rep: 34, freq: "minute-by-minute", tone: "algorithm-brained" },
    { id: "spotlight", n: "The Spotlight", c: "India", since: 1952, cat: "film", aud: 41, rep: 68, freq: "daily", tone: "star-worshipping" },
    { id: "reporter", n: "The Celebrity Report", c: "USA", since: 2004, cat: "analysis", aud: 24, rep: 72, freq: "weekly", tone: "long-form, careful" },
  ];
  const outletsNow = (y) => OUTLETS.filter((o) => o.since <= y);

  const NEWS_CATS = [
    ["breaking", "Breaking News"], ["paparazzi", "Paparazzi Photos"], ["romance", "Relationships"],
    ["controversy", "Controversies"], ["music", "Music"], ["film", "Film & TV"], ["fashion", "Fashion"],
    ["sport", "Sports"], ["creator", "Creators"], ["viral", "Viral Moments"], ["awards", "Awards"],
    ["wealth", "Billionaire Lifestyle"], ["business", "Celebrity Business"], ["statement", "Public Statements"],
    ["reunion", "Reunions"], ["retire", "Retirements"], ["leak", "Leaks & Privacy"],
  ];
  const CAT_NAME = Object.fromEntries(NEWS_CATS);

  const PLATFORMS = [
    { id: "society", n: "Society Pages", since: 1800, kind: "print", handle: "column", reach: 0.4 },
    { id: "radio", n: "Radio Hour", since: 1920, kind: "broadcast", handle: "show", reach: 0.6 },
    { id: "tv", n: "Television", since: 1939, kind: "broadcast", handle: "series", reach: 0.8 },
    { id: "forum", n: "FanForum", since: 1995, kind: "forum", handle: "username", reach: 0.5 },
    { id: "streamtube", n: "StreamTube", since: 2005, kind: "video", handle: "channel", reach: 1.0 },
    { id: "chatter", n: "Chatter", since: 2006, kind: "micro", handle: "@", reach: 1.1 },
    { id: "castit", n: "CastIt", since: 2008, kind: "streaming", handle: "channel", reach: 0.7 },
    { id: "snapframe", n: "SnapFrame", since: 2010, kind: "photo", handle: "@", reach: 1.2 },
    { id: "loop", n: "Loop", since: 2017, kind: "short", handle: "@", reach: 1.4 },
    { id: "fandom", n: "FandomHub", since: 2001, kind: "fan", handle: "page", reach: 0.6 },
  ];
  const PLATFORM_NAME = Object.fromEntries(PLATFORMS.map((p) => [p.id, p.n]));
  const platformsNow = (y) => PLATFORMS.filter((p) => p.since <= y);
  const platformOf = (id) => PLATFORMS.find((p) => p.id === id) || PLATFORMS[0];

  const AWARDS = [
    { id: "oscars", n: "the Academy Awards", since: 1929, ind: "film", region: "na", prestige: 97 },
    { id: "grammys", n: "the Grammy Awards", since: 1959, ind: "music", region: "na", prestige: 95 },
    { id: "emmys", n: "the Emmy Awards", since: 1949, ind: "film", region: "na", prestige: 88 },
    { id: "globes", n: "the Golden Globes", since: 1944, ind: "film", region: "na", prestige: 84 },
    { id: "vmas", n: "the Video Music Awards", since: 1984, ind: "music", region: "na", prestige: 80 },
    { id: "brits", n: "the BRIT Awards", since: 1977, ind: "music", region: "eu", prestige: 76 },
    { id: "cannes", n: "the Cannes Film Festival", since: 1946, ind: "film", region: "eu", prestige: 92 },
    { id: "fashionawards", n: "the Fashion Awards", since: 1989, ind: "fashion", region: "eu", prestige: 72 },
    { id: "espys", n: "the ESPY Awards", since: 1993, ind: "sport", region: "na", prestige: 70 },
    { id: "ballondor", n: "the Ballon d'Or", since: 1956, ind: "sport", region: "eu", prestige: 90 },
    { id: "laureus", n: "the Laureus Awards", since: 2000, ind: "sport", region: "eu", prestige: 74 },
    { id: "booker", n: "the Booker Prize", since: 1969, ind: "words", region: "eu", prestige: 80 },
    { id: "jamesbeard", n: "the James Beard Awards", since: 1990, ind: "food", region: "na", prestige: 68 },
    { id: "streamys", n: "the Creator Awards", since: 2009, ind: "creator", region: "na", prestige: 58 },
    { id: "goldenquill", n: "the Golden Quill", since: 1800, ind: "words", region: "eu", prestige: 60 },
    { id: "grandstage", n: "the Grand Stage Prize", since: 1800, ind: "comedy", region: "eu", prestige: 62 },
    { id: "silverlens", n: "the Silver Lens Awards", since: 1910, ind: "film", region: "eu", prestige: 66 },
    { id: "worldstage", n: "the World Stage Awards", since: 1950, ind: "comedy", region: "asia", prestige: 64 },
  ];
  const awardsNow = (y) => AWARDS.filter((a) => a.since <= y);

  const AGENCIES = [
    { id: "lenswork", n: "Lenswork Pictures", c: "USA", since: 1955, rep: 62, desc: "old-school photo desk, sells to everyone" },
    { id: "flashpoint", n: "Flashpoint Media", c: "USA", since: 1978, rep: 48, desc: "fast, aggressive, always first" },
    { id: "nightshift", n: "Nightshift Press", c: "UK", since: 1989, rep: 41, desc: "night streets and hotel doors" },
    { id: "studio55", n: "Studio 55", c: "Italy", since: 1958, rep: 66, desc: "careful with the big names" },
    { id: "exposure", n: "Exposure Bureau", c: "France", since: 1972, rep: 55, desc: "negotiates exclusives by the hour" },
    { id: "snapdesk", n: "SnapDesk", c: "USA", since: 2004, rep: 36, desc: "phone pictures, no questions" },
    { id: "goldframe", n: "Gold Frame Agency", c: "Japan", since: 1968, rep: 58, desc: "polite, well paid, hard to reach" },
  ];
  const agenciesNow = (y) => AGENCIES.filter((a) => a.since <= y);
  const BRANDS = ["Aurelle", "Von Brandt", "Kestrel Sport", "Nova Motors", "Lumiere Beauty", "Halcyon Air", "Mercer & Vale", "Pulse Audio", "Verdant Water", "Titan Athletics", "Etoile Fashion", "Solstice Watches", "Bright Cellars", "Northwind Bank"];
  const VENUES = ["The Ivy Room", "Marble Hall", "Club Marchetti", "The Regent", "Maison Bleu", "the Grand Marina Hotel", "Skyline Rooftop", "the Old Theatre", "Villa Rosa", "Ninth Street Studio", "the Peninsula Lounge", "the Riviera Club"];
  const OUTFITS = ["a floor-length emerald gown", "an oversized leather coat", "a sheer black suit", "a vintage fur-trimmed cape", "a cropped silver jacket", "a hand-embroidered couture dress", "a plain white tee with diamond earrings", "a full sequin catsuit", "a tailored ivory tuxedo"];
  const REACTIONS_POS = ["Fans flooded the comments with support", "The replies were mostly warm", "Supporters called it a classy move", "The fanbase celebrated loudly", "Comment sections filled with praise"];
  const REACTIONS_NEG = ["The replies turned hostile within minutes", "Fans demanded an explanation", "The comment section split fast", "Critics called it tone-deaf", "Angry threads trended for hours"];
  const REACTIONS_MIX = ["Opinion split almost down the middle", "Some defended it, many did not", "Reactions were sharply divided", "The fanbase argued with itself for days"];

  const TRAITS = ["charming", "guarded", "ambitious", "private", "outspoken", "generous", "volatile", "disciplined", "eccentric", "warm", "ruthless", "shy", "witty", "stubborn", "romantic", "cynical", "loyal", "competitive", "spiritual", "workaholic"];
  const IMAGES = ["wholesome", "edgy", "mysterious", "glamorous", "relatable", "controversial", "serious artist", "party star", "family figure", "industry rebel"];

  const EVENT_STATUS = [
    ["unverified", "Unverified rumour"],
    ["allegation", "Public allegation"],
    ["disputed", "Disputed allegation"],
    ["investigating", "Under investigation"],
    ["substantiated", "Substantiated"],
    ["resolved", "Officially resolved"],
    ["debunked", "False or debunked"],
    ["ongoing", "Ongoing controversy"],
  ];
  const STATUS_NAME = Object.fromEntries(EVENT_STATUS);
  const RUMOUR_OUT_NAME = { confirmed: "Confirmed", denied: "Denied", partial: "Partially confirmed", debunked: "Debunked", unverified: "Never confirmed", ongoing: "Ongoing story" };
  // ---------------------------------------------------------------- estado
  const S = () => {
    if (!state.celeb || state.celeb.v !== 1) {
      const old = state.celeb || {};
      state.celeb = Object.assign(
        {
          v: 1, n: 0, y0: 0, tickAge: -9, p: {}, news: [], rum: {}, con: {}, feud: {}, viral: {},
          awards: [], invites: [], seen: {}, pl: null,
        },
        old,
      );
      state.celeb.v = 1;
    }
    const s = state.celeb;
    s.p = s.p || {};
    s.news = s.news || [];
    s.rum = s.rum || {};
    s.con = s.con || {};
    s.feud = s.feud || {};
    s.viral = s.viral || {};
    s.awards = s.awards || [];
    s.invites = s.invites || [];
    s.seen = s.seen || {};
    s.pl = s.pl || {
      ind: null, prof: "", fame: 0, sent: 50, rep: 30, fan: 0, media: 0, sponsor: 50, infl: 20,
      reg: {}, followers: {}, staff: {}, contro: [], rum: [], invites: [], noms: [], wins: [],
      paps: [], act: {}, lastPost: 0, layLow: 0, deals: [], hist: [],
    };
    s.pl.reg = s.pl.reg || {};
    s.pl.followers = s.pl.followers || {};
    s.pl.staff = s.pl.staff || {};
    s.pl.act = s.pl.act || {};
    s.pl.deals = s.pl.deals || [];
    s.pl.hist = s.pl.hist || [];
    return s;
  };
  const P = () => S().pl;
  const fresh = () => (S().y0 = yearNow());

  // ---------------------------------------------------------------- fama del jugador desde las carreras creativas
  // modelaje, indie y productor guardan su fama en FL_CREATIVE (0-100); sin esto, aqui segia en 0 aunque fueras Supermodel
  const CREATIVE_IND = { model: "fashion", indie: "music", prod: "music" };
  const MODEL_LEVEL = ["New face", "Local model", "Regional model", "National model", "International model", "Supermodel"];
  function creativeCareer() {
    try {
      const FC = window.FL_CREATIVE;
      if (!FC || typeof FC.C !== "function") return null;
      const c = FC.C();
      for (const id of ["model", "indie", "prod"]) {
        const o = c[id];
        if (!o || !o.on) continue;
        const lv = typeof FC.levelOf === "function" ? FC.levelOf(c.fame || 0) : { i: 0 };
        return { id: id, ind: CREATIVE_IND[id], fame: Math.round(c.fame || 0), level: lv.i || 0 };
      }
    } catch (e) { /* sin carreras creativas */ }
    return null;
  }
  // Acting career (unsorted/acting.js) and Celebrity World share one fame value and industry.
  function actingCareer() {
    try {
      if (typeof state === "undefined" || !state || !window.ACTING) return null;
      const a = state.acting;
      if (!a) return null;
      const job = !!(state.job && state.job.acting);
      const works = Array.isArray(a.films) && a.films.length > 0;
      const awards = Array.isArray(a.awards) && a.awards.length > 0;
      if (!job && !works && !awards) return null;
      const art = state.art || {};
      const fame = art.fameOn ? Math.max(0, Math.min(100, Math.round(Number(art.fame) || 0))) : 0;
      return { id: "acting", ind: "film", fame, prof: state.gender === "f" ? "Actress" : "Actor" };
    } catch (e) { return null; }
  }
  function syncCareer() {
    const p = P(), ac = actingCareer(), cc = creativeCareer();
    if (ac) {
      if (!p.ind) p.ind = "film";
      if (!p.prof || /^(actor|actress)$/i.test(p.prof) || p.ind === "film") p.prof = ac.prof;
      if (ac.fame > (p.fame || 0)) p.fame = cl(ac.fame, 0, 100);
      else if (typeof state !== "undefined" && state.art && state.art.fameOn && (p.fame || 0) > ac.fame) state.art.fame = cl(p.fame, 0, 100);
      return ac;
    }
    if (!cc) {
      // Other fame sources (books, celebrity activities) share the same fame meter too.
      if (typeof state !== "undefined" && state && state.art && state.art.fameOn) {
        const af = cl(Number(state.art.fame) || 0, 0, 100);
        if (af > (p.fame || 0)) p.fame = af;
      }
      return null;
    }
    if (!p.ind) p.ind = cc.ind;
    if (cc.id === "model") p.prof = MODEL_LEVEL[cc.level] || p.prof || "Model";
    else if (!p.prof) p.prof = indOf(cc.ind).profs[0];
    if (cc.fame > (p.fame || 0)) p.fame = cl(cc.fame, 0, 100);
    return cc;
  }
  // Called by acting.js whenever acting fame changes, so both screens show the same number immediately.
  function syncActingFame() {
    const p = P(), ac = actingCareer();
    if (!ac) return null;
    if (!p.ind) p.ind = "film";
    if (!p.prof || /^(actor|actress)$/i.test(p.prof) || p.ind === "film") p.prof = ac.prof;
    if (ac.fame > (p.fame || 0)) p.fame = cl(ac.fame, 0, 100);
    else if (typeof state !== "undefined" && state.art && state.acting && state.art.fameOn && (p.fame || 0) > ac.fame) state.art.fame = cl(p.fame, 0, 100);
    return p;
  }
  function pushActingFame(p) {
    if (typeof state === "undefined" || !state || !state.art || !state.acting) return;
    const active = !!(state.job && state.job.acting) || (Array.isArray(state.acting.films) && state.acting.films.length > 0);
    if (!active) return;
    const f = cl(p.fame || 0, 0, 100);
    if (f >= 10) state.art.fameOn = true;
    if (state.art.fameOn) state.art.fame = f;
  }

  // ---------------------------------------------------------------- nombres
  const pickCountry = () => pick(COUNTRIES);
  const pickName = (c, g) => {
    const pool = NAMES[c.c] || NAMES.anglo;
    return { first: pick(g === "m" ? pool.m : pool.f), last: pick(pool.l) };
  };
  const stageName = () => (rnd() < 0.5 ? `${pick(STAGE_A)} ${pick(STAGE_B)}` : pick(STAGE_SOLO));

  const celebrityId = () => "c" + ++S().n;
  const nameOf = (c) => (c && (c.stage || `${c.first} ${c.last}`)) || "someone";
  const ageOf = (c) => (c ? Math.max(0, yearNow() - c.by) : 0);
  const followersOf = (c) => (c ? Object.values(c.fol || {}).reduce((a, b) => a + b, 0) : 0);
  const fameOf = (c) => (c ? Math.round(c.fame) : 0);
  const regionFame = (c, r) => (c && c.fame && (c.fame[0] || 0) ? c.rf[r] : 0);
  const notMinor = (a, b) => !!(a && b && ageOf(a) >= 18 && ageOf(b) >= 18);
  const toArr = (o) => Object.keys(o || {}).map((k) => o[k]);

  function pickIndustry(y, want) {
    const pool = INDS.filter((i) => i.since <= y && (!want || i.id === want));
    const weights = pool.map((i) => (i.id === "music" ? 3 : i.id === "film" ? 3 : i.id === "sport" ? 2 : i.id === "creator" ? 2 : 1.2));
    let t = weights.reduce((a, b) => a + b, 0);
    let x = rnd() * t;
    for (let i = 0; i < pool.length; i++) {
      x -= weights[i];
      if (x <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function addPlatformFans(c, y) {
    c.fol = c.fol || {};
    for (const p of platformsNow(y)) {
      if (rnd() > 0.55) continue;
      const base = Math.pow(c.fame / 100, 2.2) * 420000 * p.reach * rf(0.15, 1.7);
      if (base > 40) c.fol[p.id] = Math.round(base);
    }
    c.acc = Object.keys(c.fol).map((id) => ({ p: id, h: handleOf(c, id), since: Math.max(platformOf(id).since, y - ri(0, 12)) }));
  }
  function handleOf(c, pid) {
    const base = (c.stage || c.first).toLowerCase().replace(/[^a-z0-9]/g, "");
    return (platformOf(pid).handle === "@" ? "@" : "") + base + (rnd() < 0.4 ? ri(1, 99) : "");
  }

  function makeCeleb(y, opt) {
    opt = opt || {};
    const co = opt.country ? COUNTRIES.find((x) => x.n === opt.country) || pickCountry() : pickCountry();
    const g = opt.g || (rnd() < 0.5 ? "m" : "f");
    const nm = pickName(co, g);
    const ind = opt.ind ? indOf(opt.ind) : pickIndustry(y);
    const profPool = ind.profs.filter((p) => (g === "f" ? p !== "Actor" : p !== "Actress"));
    const prof = opt.prof || pick(profPool);
    const age = opt.age || ri(19, 46);
    const by = y - age;
    const tier = ind.tier;
    let fame = opt.fame != null ? opt.fame : cl(tier[0] + Math.pow(rnd(), 1.7) * (tier[1] - tier[0]), 3, 99);
    if (age < 23) fame *= rf(0.35, 0.75);
    const c = {
      id: celebrityId(), first: nm.first, last: nm.last, g, by, nat: co.n, reg: co.r,
      loc: pick(CITIES[co.r] || CITIES.na), ind: ind.id, prof,
      stage: ind.id === "music" && rnd() < 0.6 ? stageName() : null,
      fame: Math.round(fame), rf: {}, sent: cl(ri(35, 72) + (rnd() < 0.2 ? ri(-25, 20) : 0)), rep: cl(ri(25, 70)),
      infl: cl(ri(20, 75)), sponsor: cl(ri(35, 80)), media: cl(ri(25, 75)), fan: cl(ri(30, 75)),
      traits: [pick(TRAITS), pick(TRAITS), pick(TRAITS)].filter((v, i, a) => a.indexOf(v) === i),
      image: pick(IMAGES), wealth: 0, income: 0, fol: {}, acc: [],
      career: [], awards: [], noms: [], rel: { st: "single" }, friends: [], enemies: [],
      biz: [], props: [], cars: [], sponsors: [], contro: [], mediaH: [], retired: 0, dead: 0,
    };
    if (opt.stage) c.stage = opt.stage;
    // fama regional: no todos son famosos en todas partes
    for (const [r] of REGIONS) c.rf[r] = cl(Math.round(c.fame * (r === c.reg ? rf(0.75, 1.1) : rf(0.05, 0.85))));
    // dinero segun industria y fama
    const mult = ind.id === "business" ? rf(30, 220) : ind.id === "sport" ? rf(4, 26) : ind.id === "creator" ? rf(0.4, 5) : rf(0.6, 9);
    c.wealth = Math.round(Math.pow(fame / 10, 2.6) * mult * 1e4 + ri(20, 400) * 1000);
    if (prof === "Billionaire") c.wealth = Math.round(rf(1.2e9, 6.2e10));
    c.income = Math.round(c.wealth * rf(0.03, 0.14) + 12000);
    addPlatformFans(c, y);
    // carrera previa
    if (age > 21) c.career.push({ y: y - ri(1, Math.max(1, age - 18)), t: `Started out as a ${prof.toLowerCase()} in ${c.loc}` });
    if (c.fame > 45) c.career.push({ y: y - ri(0, Math.max(1, Math.min(12, age - 19))), t: `Broke through to a wider audience` });
    // premios y nominaciones pasadas
    const aw = awardsNow(y).filter((a) => a.ind === ind.id || (ind.id === "creator" && a.ind === "film"));
    for (let i = 0; i < ri(0, c.fame > 70 ? 4 : 2) && aw.length; i++) {
      const a = pick(aw);
      const win = rnd() < 0.3 + c.fame / 220;
      const e = { y: y - ri(1, Math.max(1, Math.min(25, age - 19))), a: a.id, n: a.n, win };
      (win ? c.awards : c.noms).push(e);
    }
    // negocios, propiedades, coches, patrocinios
    if (c.wealth > 2e6) {
      c.biz = [{ n: `${c.last !== undefined ? c.first : "The"} ${pick(["Label", "House", "Studio", "Group", "Brand"])}`, y: y - ri(1, 10), share: ri(10, 100) }];
      c.props = [{ n: `a place in ${pick(CITIES[c.reg] || CITIES.na)}`, y: y - ri(0, 10), v: Math.round(c.wealth * rf(0.05, 0.3)) }];
      c.cars = [{ n: pick(["a black coupe", "a vintage roadster", "a silver SUV", "a custom sports car"]), y: y - ri(0, 8) }];
    }
    if (c.fame > 35) c.sponsors = [{ b: pick(BRANDS), y: y - ri(0, 6), v: Math.round(c.income * rf(0.05, 0.4)), on: 1 }];
    return c;
  }

  function populate(y) {
    const s = S();
    s.y0 = y;
    if (Object.keys(s.p).length) return;
    const total = 132;
    const seeded = [];
    // base: cobertura amplia de industrias y generos
    for (const ind of INDS) {
      if (ind.since > y) continue;
      const n = Math.max(5, Math.round((total / 9) * (ind.id === "music" || ind.id === "film" ? 1.6 : ind.id === "sport" ? 1.2 : 1)));
      for (let i = 0; i < n; i++) {
        const c = makeCeleb(y, { ind: ind.id, age: ri(19, 68), g: i % 2 ? "f" : "m" });
        s.p[c.id] = c;
        seeded.push(c);
      }
    }
    // un par de estrellas grandes y leyendas
    for (let i = 0; i < 10; i++) {
      const ind = pickIndustry(y);
      const c = makeCeleb(y, { ind: ind.id, fame: ri(88, 99), age: ri(24, 55) });
      s.p[c.id] = c;
      seeded.push(c);
    }
    // parejas, amistades y enemistades iniciales
    const list = seeded.filter(alive);
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (!a.rel || a.rel.st !== "single") continue;
      if (rnd() < 0.32) {
        const b = pick(list.filter((x) => x !== a && notMinor(a, x) && (!x.rel || x.rel.st === "single") && x.g !== a.g));
        if (b) {
          a.rel = { st: rnd() < 0.5 ? "dating" : "married", w: b.id, since: y - ri(0, 8), pub: rnd() < 0.6 };
          b.rel = { st: a.rel.st, w: a.id, since: a.rel.since, pub: a.rel.pub };
        }
      }
      if (rnd() < 0.5) {
        const f = pick(list.filter((x) => x !== a && !a.friends.includes(x.id)));
        if (f) a.friends.push(f.id);
      }
      if (rnd() < 0.3) {
        const e = pick(list.filter((x) => x !== a && !a.enemies.includes(x.id) && !a.friends.includes(x.id)));
        if (e) a.enemies.push(e.id);
      }
    }
    for (const c of list) if (!c.career.length) c.career.push({ y: y - 1, t: `Working steadily as a ${c.prof.toLowerCase()}` });
  }

  // ---------------------------------------------------------------- lecturas
  const people = () => toArr(S().p).filter(alive);
  const celeb = (id) => S().p[id] || null;
  const byIndustry = (ind) => people().filter((c) => c.ind === ind);
  const topStars = (n) => people().sort((a, b) => b.fame - a.fame).slice(0, n || 10);
  const outletOf = (id) => OUTLETS.find((o) => o.id === id) || OUTLETS[0];
  const articles = () => S().news;
  const article = (id) => S().news.find((a) => a.id === id) || null;
  const followerGrowth = (c, delta) => {
    if (!c.fol || !delta) return;
    const keys = Object.keys(c.fol);
    if (!keys.length) return;
    for (const k of keys) c.fol[k] = Math.max(0, Math.round(c.fol[k] * (1 + delta / 100)));
  };
  const wealthGrow = (c, pct) => (c.wealth = Math.max(0, Math.round(c.wealth * (1 + pct / 100))));
  const nudge = (c, k, d) => (c[k] = cl((c[k] || 0) + d));
  const relText = (c) => {
    if (!c.rel || c.rel.st === "single") return "Single";
    const p = celeb(c.rel.w);
    const who = p ? nameOf(p) : "someone out of the spotlight";
    return `${cap(c.rel.st)} ${who}${c.rel.pub ? "" : " (kept private)"}`;
  };
  // ---------------------------------------------------------------- prensa
  function pickOutlet(cat, y) {
    const pool = outletsNow(y);
    const match = pool.filter((o) => o.cat === cat || (cat === "breaking" && o.cat === "news"));
    return pick(match.length ? match : pool);
  }
  function addArticle(o) {
    const s = S();
    const a = {
      id: "a" + (s.aseq = (s.aseq || 0) + 1),
      y: o.y != null ? o.y : yearNow(),
      out: (o.out || pickOutlet(o.cat, o.y != null ? o.y : yearNow())).id,
      cat: o.cat || "breaking",
      head: o.head,
      sum: o.sum || "",
      who: o.who || [],
      st: o.st || "reported",
      re: o.re || { p: ri(20, 60), n: ri(5, 35) },
      v: o.v || ri(20000, 900000),
      rel: o.rel || [],
      tag: o.tag || "",
    };
    s.news.unshift(a);
    if (s.news.length > 380) s.news.length = 380;
    for (const id of a.who) {
      const c = celeb(id);
      if (c) {
        c.mediaH.unshift(a.id);
        if (c.mediaH.length > 30) c.mediaH.length = 30;
      }
    }
    return a;
  }
  const seenOnce = (key) => {
    const s = S();
    if (s.seen[key]) return false;
    s.seen[key] = yearNow();
    return true;
  };

  // ---------------------------------------------------------------- rumores
  function makeRumor(o) {
    const s = S();
    const r = {
      id: "r" + (s.rseq = (s.rseq || 0) + 1),
      y: yearNow(), cat: o.cat || "romance", who: o.who, txt: o.txt,
      st: "unverified", hits: cl(ri(20, 70)), out: (o.out || pickOutlet(o.cat, yearNow())).id,
    };
    s.rum[r.id] = r;
    return r;
  }
  function resolveRumor(r, out, y) {
    const s = S();
    r.st = out;
    r.ry = y;
    if (out === "confirmed" || out === "partial") {
      for (const id of r.who) {
        const c = celeb(id);
        if (c) {
          nudge(c, "media", 6);
          nudge(c, "fame", 1);
          followerGrowth(c, ri(2, 9));
        }
      }
    }
    if (out === "denied" || out === "debunked") r.hits = Math.round(r.hits * 0.6);
    return r;
  }
  function stepRumors(y) {
    const s = S();
    for (const r of toArr(s.rum)) {
      if (r.st !== "unverified" && r.st !== "ongoing") continue;
      const ageY = y - r.y;
      if (ageY < 1) continue;
      if (rnd() < 0.32 + ageY * 0.14) {
        const roll = rnd();
        const out = roll < 0.22 ? "confirmed" : roll < 0.38 ? "partial" : roll < 0.56 ? "denied" : roll < 0.68 ? "debunked" : roll < 0.85 ? "unverified" : "ongoing";
        resolveRumor(r, out, y);
        if (out === "confirmed" && r.who.length === 2) {
          const a = celeb(r.who[0]), b = celeb(r.who[1]);
          if (a && b && notMinor(a, b)) {
            a.rel = { st: "dating", w: b.id, since: y, pub: 1 };
            b.rel = { st: "dating", w: a.id, since: y, pub: 1 };
          }
        }
      }
    }
    // no guardar miles de rumores viejos
    const old = toArr(s.rum).filter((r) => y - r.y > 30);
    for (const r of old) delete s.rum[r.id];
  }
  const rumor = (id) => S().rum[id] || null;

  // ---------------------------------------------------------------- controversias
  function makeContro(c, kind, sev, cred) {
    const s = S();
    const k = {
      id: "k" + (s.kseq = (s.kseq || 0) + 1),
      y: yearNow(), who: c.id, kind, sev: cl(sev, 5, 100), cred: cl(cred, 5, 100),
      st: "unverified", resp: [], apol: [], brands: [], legal: 0, endY: 0, dmg: 0,
    };
    s.con[k.id] = k;
    c.contro.unshift(k.id);
    if (c.contro.length > 12) c.contro.length = 12;
    return k;
  }
  function controStep(k, y) {
    const c = celeb(k.who);
    if (!c) return;
    const ageY = y - k.y;
    const intensity = (k.sev + k.cred) / 2;
    if (k.st === "unverified" && ageY >= 0) {
      k.st = intensity > 60 ? "allegation" : rnd() < 0.5 ? "allegation" : "disputed";
    } else if (k.st === "allegation" && ageY >= 1) {
      const roll = rnd() * 100;
      if (roll < intensity * 0.5) k.st = "investigating";
      else if (roll < intensity * 0.7) k.st = "disputed";
      else if (roll < intensity * 0.85) k.st = "substantiated";
      else k.st = "debunked";
    } else if (k.st === "investigating" && ageY >= 2) {
      k.st = intensity > 55 ? "substantiated" : rnd() < 0.4 ? "resolved" : "disputed";
    } else if (k.st === "disputed" && ageY >= 2) {
      k.st = rnd() < 0.45 ? "resolved" : rnd() < 0.5 ? "debunked" : "ongoing";
    } else if (k.st === "substantiated" && ageY >= 3) {
      k.st = "resolved";
      k.endY = y;
    }
    // consecuencias segun estado
    if (k.st === "substantiated" && !k.dmg) {
      k.dmg = Math.round(k.sev * 0.5);
      nudge(c, "sent", -k.dmg);
      nudge(c, "rep", -Math.round(k.dmg * 0.5));
      nudge(c, "sponsor", -Math.round(k.dmg * 0.6));
      followerGrowth(c, -Math.round(k.sev / 6));
      for (const sp of c.sponsors) if (sp.on && rnd() < k.sev / 160) { sp.on = 0; k.brands.push(sp.b); }
      wealthGrow(c, -k.sev / 22);
      addArticle({ cat: "controversy", who: [c.id], head: `${nameOf(c)} faces consequences after ${k.kind} finding`, sum: `Several partners reviewed their deals with ${nameOf(c)}. The story is now marked as substantiated by the outlet that first reported it.`, st: "substantiated", re: { p: 14, n: 76 }, tag: "contro" });
    } else if (k.st === "debunked" && !k.dmg) {
      k.dmg = 1;
      nudge(c, "sent", 3);
      addArticle({ cat: "controversy", who: [c.id], head: `Claims against ${nameOf(c)} collapse as story is debunked`, sum: `What began as a viral accusation ended without evidence. ${nameOf(c)} has not commented.`, st: "debunked", re: { p: 55, n: 22 }, tag: "contro" });
    } else if (k.st === "substantiated" && ageY > 10) {
      k.st = "resolved";
    }
    if (k.st === "confirmed") k.st = "substantiated";
  }
  function controRecover(c, amount) {
    nudge(c, "sent", amount);
    nudge(c, "rep", Math.round(amount * 0.6));
  }

  // ---------------------------------------------------------------- peleas
  function makeFeud(a, b, cause) {
    const s = S();
    const f = { id: "f" + (s.fseq = (s.fseq || 0) + 1), y: yearNow(), a: a.id, b: b.id, cause, heat: cl(ri(25, 70)), st: "open", diss: [], out: "" };
    s.feud[f.id] = f;
    if (!a.enemies.includes(b.id)) a.enemies.push(b.id);
    if (!b.enemies.includes(a.id)) b.enemies.push(a.id);
    return f;
  }
  const feud = (id) => S().feud[id] || null;
  const DISS_TITLES = ["Quiet Money", "Paper Crown", "Second Verse", "Cold Receipt", "The Reply", "No Names", "Studio Hours", "Copy That", "Fresh Wound", "Overdue"];
  function dissTrack(f, from, to, y) {
    const t = {
      y, by: from.id, to: to.id,
      title: `${pick(DISS_TITLES)}`,
      views: Math.round(rf(2, 90) * Math.pow(fameOf(from) / 10, 2) * 10000),
      react: pick(["Fans dissected every line", "Clips spread within hours", "Radio hosts argued about it", "The reply trended all week"]),
      resp: rnd() < 0.55 ? "answer" : "silence",
    };
    f.diss.push(t);
    nudge(from, "fame", 2);
    followerGrowth(from, ri(1, 7));
    nudge(from, "sent", rnd() < 0.5 ? 2 : -2);
    addArticle({ cat: "music", who: [from.id, to.id], head: `${nameOf(from)} drops a response track aimed at ${nameOf(to)}`, sum: `"${t.title}" arrived without warning. ${t.react}. ${to === undefined ? "" : nameOf(to)} has ${t.resp === "answer" ? "promised an answer" : "stayed quiet"}.`, tag: "beef" });
    return t;
  }
  function feudStep(f, y) {
    const a = celeb(f.a), b = celeb(f.b);
    if (!a || !b) return;
    f.heat = cl(f.heat + ri(-6, 9));
    if (f.st === "open" && a.ind === "music" && b.ind === "music" && rnd() < 0.22) dissTrack(f, a, b, y);
    if (f.st === "open" && y - f.y > 2 && rnd() < 0.2 + (100 - f.heat) / 300) {
      f.st = "reconciled";
      f.out = "The two settled it in private";
      a.enemies = a.enemies.filter((x) => x !== b.id);
      b.enemies = b.enemies.filter((x) => x !== a.id);
      addArticle({ cat: "reunion", who: [a.id, b.id], head: `${nameOf(a)} and ${nameOf(b)} publicly reconcile`, sum: `After ${y - f.y} years of tension over ${f.cause}, the two appeared together and called it done.`, tag: "beef" });
    } else if (f.st === "open" && y - f.y > 6 && rnd() < 0.2) {
      f.st = "quiet";
      f.out = "The feud cooled off without a resolution";
    } else if (f.st === "open" && rnd() < 0.12) {
      addArticle({ cat: "controversy", who: [a.id, b.id], head: `${nameOf(a)} and ${nameOf(b)} trade public jabs again`, sum: `The old argument over ${f.cause} resurfaced in a pair of interviews. Neither side offered a truce.`, tag: "beef" });
    }
  }

  // ---------------------------------------------------------------- viral
  function makeViral(c, kind, head, sum) {
    const s = S();
    const mine = c && c.id === "you";
    const base = mine ? P().fame || 0 : fameOf(c);
    const v = { id: "v" + (s.vseq = (s.vseq || 0) + 1), y: yearNow(), who: c.id, kind, head, sum, views: Math.round(rf(1, 40) * Math.pow(Math.max(10, base) / 12, 2.4) * 1e5), dur: ri(1, 6), sent: ri(30, 80) };
    s.viral[v.id] = v;
    if (mine) {
      const p = P();
      p.fame = cl(p.fame + ri(2, 6));
      p.media = cl(p.media + ri(4, 12));
      const f = { fol: p.followers };
      followerGrowth(f, ri(4, 15));
      p.followers = f.fol;
      p.act.last = yearNow();
    } else {
      followerGrowth(c, ri(2, 18));
      nudge(c, "fame", ri(1, 4));
    }
    addArticle({ cat: "viral", who: mine ? [] : [c.id], head, sum, re: { p: ri(40, 85), n: ri(3, 25) }, tag: mine ? "you" : "viral" });
    return v;
  }
  function viralStep(y) {
    for (const v of toArr(S().viral)) {
      v.views = Math.round(v.views * (1 + rf(-0.25, 0.4)));
      if (y - v.y > v.dur + 3 && v.views < 50000) delete S().viral[v.id];
    }
  }

  // ---------------------------------------------------------------- premios
  function runAwards(y, quiet) {
    const s = S();
    const pool = awardsNow(y).filter((a) => a.since <= y && people().some((c) => c.ind === a.ind));
    if (!pool.length) return null;
    const aw = pick(pool);
    const cands = people().filter((c) => c.ind === aw.ind && !c.retired && ageOf(c) >= 18);
    if (cands.length < 2) return null;
    const score = (c) => c.fame * 0.4 + c.rep * 0.45 + c.sent * 0.15 + rf(-18, 18);
    const sorted = cands.slice().sort((a, b) => score(b) - score(a));
    const win = sorted[0];
    const snub = sorted[1];
    win.awards.unshift({ y, a: aw.id, n: aw.n, win: true });
    for (const c of sorted.slice(1, 5)) c.noms.unshift({ y, a: aw.id, n: aw.n, win: false });
    nudge(win, "rep", 3); nudge(win, "fame", 2); followerGrowth(win, ri(1, 6));
    const re = { p: ri(45, 85), n: ri(8, 30) };
    const art = addArticle({
      cat: "awards", out: OUTLETS.find((o) => o.cat === "industry") || pickOutlet("awards", y), who: [win.id, snub.id],
      head: `${nameOf(win)} wins ${aw.n}`, sum: `The ${cap(aw.ind)} category went to ${nameOf(win)} over ${nameOf(snub)}, a result the room met with ${pick(["a long ovation", "visible surprise", "a few audible gasps", "loud cheering from the floor"])}.`, re, tag: "awards",
    });
    const rec = { y, a: aw.id, n: aw.n, win: win.id, snub: snub.id, art: art.id };
    s.awards.unshift(rec);
    if (s.awards.length > 40) s.awards.length = 40;
    if (!quiet) return art;
    return art;
  }

  // ---------------------------------------------------------------- famoso: un anio de vida
  function celebYear(c, y) {
    if (!c) return;
    const age = ageOf(c);
    // deriva de fama y sentimiento
    const drift = c.fame > 60 ? -rf(0.4, 2.2) : rf(-1.2, 2.6);
    nudge(c, "fame", drift);
    nudge(c, "sent", rf(-3, 3));
    nudge(c, "rep", rf(-1.4, 1.6));
    nudge(c, "media", rf(-4, 4));
    nudge(c, "fan", rf(-2.5, 2.5));
    if (c.fame > 45) wealthGrow(c, rf(-2, 7));
    followerGrowth(c, rf(-4, 8));
    for (const [r] of REGIONS) {
      c.rf[r] = cl(Math.round(c.rf[r] + (r === c.reg ? rf(-3, 5) : rf(-3, 3))));
    }
    if (c.fame < 12) c.image = "forgotten";
    // retirada / regreso / muerte
    if (!c.retired && age >= 36 && (rnd() < 0.045 || (c.fame < 22 && rnd() < 0.12))) {
      c.retired = y;
      addArticle({ cat: "retire", who: [c.id], head: `${nameOf(c)} announces a step back from ${IND_NAME[c.ind].toLowerCase()}`, sum: `After ${y - (c.career[0] ? c.career[0].y : y - 8)} years in the public eye, ${nameOf(c)} says the next chapter will be quieter.`, re: { p: ri(45, 80), n: ri(5, 25) }, tag: "retire" });
    } else if (c.retired && rnd() < 0.07 && y - c.retired > 2) {
      c.retired = 0;
      nudge(c, "fame", 6);
      addArticle({ cat: "reunion", who: [c.id], head: `${nameOf(c)} returns after time away`, sum: `A short statement confirmed a comeback project. Fans who remember the peak years responded immediately.`, tag: "comeback" });
    }
    if (age > 76 && rnd() < 0.05) {
      c.dead = y;
      addArticle({ cat: "breaking", who: [c.id], head: `${nameOf(c)} dies at ${age}`, sum: `The ${c.prof.toLowerCase()} was remembered across the industry. Tributes came from collaborators and rivals alike.`, re: { p: 82, n: 4 }, tag: "death" });
      const p = c.rel && c.rel.w ? celeb(c.rel.w) : null;
      if (p) p.rel = { st: "widowed", w: "", since: 0, pub: 0 };
    }
    // pareja
    if (!c.dead && (!c.rel || c.rel.st === "single" || c.rel.st === "divorced" || c.rel.st === "widowed")) {
      if (age >= 18 && rnd() < 0.09) {
        const b = pick(people().filter((x) => x !== c && notMinor(c, x) && (!x.rel || x.rel.st === "single") && x.g !== c.g && x.fame > 10));
        if (b) {
          c.rel = { st: rnd() < 0.85 ? "dating" : "married", w: b.id, since: y, pub: rnd() < 0.5 };
          b.rel = { st: c.rel.st, w: c.id, since: y, pub: c.rel.pub };
          if (c.rel.pub) addArticle({ cat: "romance", who: [c.id, b.id], head: `${nameOf(c)} and ${nameOf(b)} are together`, sum: `After weeks of speculation, both camps confirmed the relationship. Neither gave details about how long it has been going on.`, tag: "romance" });
        }
      }
    } else if (!c.dead && c.rel && c.rel.st !== "single" && rnd() < 0.06) {
      const b = celeb(c.rel.st === "widowed" ? "" : c.rel.w);
      const wasWed = c.rel.st === "married";
      if (b && notMinor(c, b)) b.rel = { st: wasWed ? "divorced" : "single", w: "", since: 0, pub: 0 };
      c.rel = { st: wasWed ? "divorced" : "single", w: "", since: 0, pub: 0 };
      addArticle({ cat: "romance", who: b ? [c.id, b.id] : [c.id], head: `${nameOf(c)}${b ? " and " + nameOf(b) : ""} ${wasWed ? "divorce" : "split"}`, sum: `The ${wasWed ? "marriage" : "relationship"} ended quietly, according to people close to them. Public statements asked for privacy.`, tag: "romance" });
    }
    // proyecto del anio
    if (!c.retired && !c.dead && rnd() < 0.34) {
      const t = pick(PROJECTS[c.ind] || PROJECTS.music);
      const ttl = typeof t === "function" ? t(c) : t;
      c.career.unshift({ y, t: ttl });
      if (c.career.length > 14) c.career.length = 14;
      if (c.fame > 30) {
        addArticle({ cat: c.ind === "music" ? "music" : c.ind === "film" ? "film" : c.ind === "sport" ? "sport" : c.ind === "fashion" ? "fashion" : "business", who: [c.id], head: ttl, sum: `${nameOf(c)} confirmed the news this week. The announcement drew ${pick(["a wave of speculation", "immediate attention from fans", "measured coverage", "a fast burst of online chatter"])}, and details are still limited.`, tag: "project", re: { p: ri(35, 75), n: ri(5, 30) } });
      }
    }
    // patrocinios
    if (!c.retired && c.fame > 35 && rnd() < 0.2) {
      const b = pick(BRANDS);
      if (!c.sponsors.some((s) => s.b === b)) {
        c.sponsors.unshift({ b, y, v: Math.round(c.income * rf(0.05, 0.5)), on: 1 });
        if (c.sponsors.length > 6) c.sponsors.length = 6;
      }
    }
  }

  const PROJECTS = {
    music: [(c) => `${nameOf(c)} announces a new album`, (c) => `${nameOf(c)} releases a surprise single`, (c) => `${nameOf(c)} adds dates to a world tour`, (c) => `${nameOf(c)} signs a new label deal`, (c) => `${nameOf(c)} teases a collaboration`],
    film: [(c) => `${nameOf(c)} lands a lead role in a new production`, (c) => `${nameOf(c)} wraps filming on a long-awaited project`, (c) => `${nameOf(c)} joins the cast of an international series`, (c) => `${nameOf(c)} will direct for the first time`],
    fashion: [(c) => `${nameOf(c)} fronts a new campaign`, (c) => `${nameOf(c)} unveils a new collection`, (c) => `${nameOf(c)} covers an international magazine`],
    sport: [(c) => `${nameOf(c)} signs a new contract`, (c) => `${nameOf(c)} returns from injury`, (c) => `${nameOf(c)} wins a major event`, (c) => `${nameOf(c)} announces a transfer`],
    creator: [(c) => `${nameOf(c)} launches a new channel format`, (c) => `${nameOf(c)} announces a live tour`, (c) => `${nameOf(c)} starts a production company`],
    business: [(c) => `${nameOf(c)} closes a new investment round`, (c) => `${nameOf(c)} launches a new brand`, (c) => `${nameOf(c)} buys a stake in a startup`],
    comedy: [(c) => `${nameOf(c)} announces a new tour`, (c) => `${nameOf(c)} lands a streaming special`],
    words: [(c) => `${nameOf(c)} announces a new book`, (c) => `${nameOf(c)} joins a major publication`],
    food: [(c) => `${nameOf(c)} opens a new restaurant`, (c) => `${nameOf(c)} releases a cookbook`],
  };
  // ---------------------------------------------------------------- base de eventos
  // Cada plantilla: cat (categoria), ind (industria que encaja), min (fama minima),
  // w (peso), two (necesita dos famosos), since (epoca), head/sum (texto), after (efectos).
  const CTX = () => ({
    v: pick(VENUES), city: pick(CITIES[pick(REGIONS)[0]]), b: pick(BRANDS), o: pick(OUTFITS),
    pos: pick(REACTIONS_POS), neg: pick(REACTIONS_NEG), mix: pick(REACTIONS_MIX),
    amt: pick([2.4e6, 5.5e6, 9.2e6, 1.4e7, 2.8e7, 4.1e7]),
  });

  const TPS = [
    // ---------------- paparazzi
    { cat: "paparazzi", w: 5, min: 25, head: (c, d, x) => `${nameOf(c)} photographed leaving ${x.v}`, sum: (c, d, x) => `Photographers caught ${nameOf(c)} at the door shortly after midnight. The ${c.prof.toLowerCase()} did not stop for questions.`, after: (c) => { nudge(c, "media", 5); followerGrowth(c, 3); } },
    { cat: "paparazzi", w: 4, min: 30, head: (c, d, x) => `${nameOf(c)} spotted at ${x.city} airport with family`, sum: (c, d, x) => `A long-lens shot showed ${nameOf(c)} pushing a luggage cart, hood up, with two relatives behind. The picture ran on three sites within an hour.`, after: (c) => nudge(c, "media", 4) },
    { cat: "paparazzi", w: 4, min: 35, head: (c, d, x) => `${nameOf(c)} attends a fashion show in ${x.o}`, sum: (c, d, x) => `The outfit did most of the talking. Photographers at the entrance called it ${pick(["the look of the night", "a risky choice", "a quiet flex", "an instant talking point"])}.`, after: (c) => { nudge(c, "media", 6); followerGrowth(c, 4); } },
    { cat: "paparazzi", w: 3, min: 20, head: (c, d, x) => `${nameOf(c)} leaves a private party at ${x.v}`, sum: (c, d, x) => `Guests were asked to hand in their phones. One photographer still got the shot.`, after: (c) => nudge(c, "media", 3) },
    { cat: "paparazzi", w: 3, min: 45, two: "pair", head: (c, d, x) => `${nameOf(c)} and ${nameOf(d)} photographed together in ${x.city}`, sum: (c, d, x) => `The two left ${x.v} through the same door. Neither has explained the meeting, and outlets are already guessing.`, after: (c, d) => { makeRumor({ cat: "romance", who: [c.id, d.id], txt: `${nameOf(c)} and ${nameOf(d)} were seen together twice in one week` }); nudge(c, "media", 4); nudge(d, "media", 4); } },
    { cat: "paparazzi", w: 3, min: 55, head: (c, d, x) => `${nameOf(c)} makes a surprise appearance at ${x.v}`, sum: (c, d, x) => `No announcement preceded it. The room reportedly went quiet, then loud.`, after: (c) => { nudge(c, "fame", 1); followerGrowth(c, 5); } },
    { cat: "paparazzi", w: 3, min: 40, ind: "fashion", head: (c, d, x) => `${nameOf(c)} attends an exclusive gala in ${x.city}`, sum: (c, d, x) => `The arrival line took forty minutes. ${nameOf(c)} posed twice and skipped the press room.`, after: (c) => nudge(c, "media", 5) },
    { cat: "paparazzi", w: 2, min: 35, head: (c, d, x) => `The outfit ${nameOf(c)} wore to ${x.v} is already copied`, sum: (c, d, x) => `Within a day, fast-fashion versions appeared online. The designer has not commented.`, after: (c) => { nudge(c, "infl", 3); followerGrowth(c, 6); } },
    { cat: "paparazzi", w: 2, min: 50, two: "couple", head: (c, d, x) => `${nameOf(c)} and ${nameOf(d)} step out for the first time in months`, sum: (c, d, x) => `The couple arrived at ${x.v} holding hands, which is more than their teams have said all year.`, after: (c, d) => { nudge(c, "media", 3); nudge(d, "media", 3); } },
    { cat: "paparazzi", w: 2, min: 30, head: (c, d, x) => `${nameOf(c)} asks a photo agency to correct a caption`, sum: (c, d, x) => `The agency had described ${nameOf(c)} as "unrecognisable". Lawyers sent a short letter, and the caption changed.`, after: (c) => { addArticle({ cat: "statement", who: [c.id], head: `${nameOf(c)}'s team requests a correction`, sum: `The request was narrow: fix the caption, not the photo.`, st: "reported" }); } },
    { cat: "paparazzi", w: 2, min: 25, ind: "sport", head: (c, d, x) => `${nameOf(c)} photographed at a fashion week front row`, sum: (c, d, x) => `A rare off-field appearance drew more cameras than the runway.`, after: (c) => nudge(c, "media", 4) },
    { cat: "paparazzi", w: 2, min: 40, ind: "music", head: (c, d, x) => `${nameOf(c)} arrives at a luxury car event`, sum: (c, d, x) => `The event was invitation-only. The photos were everywhere by morning.`, after: (c) => nudge(c, "media", 3) },
    { cat: "paparazzi", w: 2, min: 45, head: (c, d, x) => `${nameOf(c)} leaves a hotel in ${x.city} before dawn`, sum: (c, d, x) => `The reason for the early exit is unclear. The photos are not.`, after: (c) => nudge(c, "media", 2) },
    { cat: "paparazzi", w: 2, min: 20, head: (c, d, x) => `${nameOf(c)} buys a new property in ${x.city}`, sum: (c, d, x) => `Public records show the sale closed last month. The price was not disclosed, but the listing was not cheap.`, after: (c, d, x) => { c.props.push({ n: `a place in ${x.city}`, y: yearNow(), v: Math.round(c.wealth * 0.15) }); nudge(c, "media", 3); } },
    { cat: "paparazzi", w: 1, min: 60, two: "pair", head: (c, d, x) => `Rival photographers clash over a ${nameOf(c)} picture`, sum: (c, d, x) => `Two agencies claim the same frame. The bidding reportedly reached six figures before anyone published it.`, after: () => {} },
    { cat: "paparazzi", w: 1, min: 35, head: (c, d, x) => `${nameOf(c)} photographed shopping alone in ${x.city}`, sum: (c, d, x) => `No entourage, no statement, no drama. It still made the front page of two outlets.`, after: (c) => nudge(c, "media", 2) },

    // ---------------- musica
    { cat: "music", w: 4, ind: "music", min: 20, head: (c) => `${nameOf(c)} announces a surprise album`, sum: (c) => `The release date is ${pick(["next Friday", "in three weeks", "unconfirmed but soon", "already this weekend"])}. No tracklist has been shared.`, after: (c) => { nudge(c, "fame", 3); followerGrowth(c, 7); } },
    { cat: "music", w: 4, ind: "music", min: 30, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} announce a collaboration`, sum: (c, d) => `Both camps confirmed a joint single. Fans of each artist immediately began arguing about who would carry the chorus.`, after: (c, d) => { nudge(c, "fame", 2); nudge(d, "fame", 2); followerGrowth(c, 5); followerGrowth(d, 5); makeRumor({ cat: "career", who: [c.id, d.id], txt: `${nameOf(c)} and ${nameOf(d)} are working on more than one song` }); } },
    { cat: "music", w: 3, ind: "music", min: 25, head: (c) => `${nameOf(c)}'s label delays the album`, sum: (c) => `The stated reason was "production". People close to the project describe disagreements about the tracklist.`, after: (c) => nudge(c, "sent", -3) },
    { cat: "music", w: 3, ind: "music", min: 40, head: (c) => `${nameOf(c)} earns an international award nomination`, sum: (c) => `It is the ${pick(["first", "second", "third"])} nomination of ${nameOf(c)}'s career, and the first in a category usually reserved for older acts.`, after: (c) => { nudge(c, "rep", 3); nudge(c, "media", 5); } },
    { cat: "music", w: 3, ind: "music", min: 35, head: (c) => `New single from ${nameOf(c)} becomes a worldwide hit`, sum: (c) => `Streaming numbers doubled in a week. Radio added it late, then could not stop playing it.`, after: (c) => { nudge(c, "fame", 4); nudge(c, "sent", 4); followerGrowth(c, 12); wealthGrow(c, 6); } },
    { cat: "music", w: 3, ind: "music", min: 30, head: (c) => `${nameOf(c)} announces a tour`, sum: (c) => `Dates cover ${pick(["North America and Europe", "three continents", "arenas only", "small theatres first"])}. Tickets go on sale Friday.`, after: (c) => { nudge(c, "fame", 2); c.income = Math.round(c.income * 1.08); } },
    { cat: "music", w: 2, ind: "music", min: 35, head: (c) => `${nameOf(c)} sells out every date on the tour`, sum: (c) => `The promoter added two shows and those went too.`, after: (c) => { wealthGrow(c, 9); nudge(c, "fame", 3); } },
    { cat: "music", w: 2, ind: "music", min: 40, head: (c) => `Music video from ${nameOf(c)} breaks a viewership record`, sum: (c) => `The video passed the previous mark in under a week, according to the platform.`, after: (c) => { followerGrowth(c, 10); nudge(c, "media", 8); } },
    { cat: "music", w: 2, ind: "music", min: 25, head: (c) => `${nameOf(c)} signs a major recording contract`, sum: (c) => `Terms were not disclosed. The deal includes ${pick(["three albums", "a joint venture", "full ownership of the masters", "a touring agreement"])}.`, after: (c) => { wealthGrow(c, 12); nudge(c, "rep", 3); } },
    { cat: "music", w: 2, ind: "music", min: 55, head: (c) => `${nameOf(c)} says the next album may be the last`, sum: (c) => `The remark came in a radio interview and was not walked back.`, after: (c) => { nudge(c, "media", 6); makeRumor({ cat: "career", who: [c.id], txt: `${nameOf(c)} is planning to retire from recording` }); } },
    { cat: "music", w: 2, ind: "music", min: 30, head: (c) => `Two artists release albums on the same day`, sum: (c, d) => `The release calendars collided. Fanbases organised streaming campaigns within hours, and the charts became a scoreboard.`, after: (c, d) => { if (d) { makeFeud(c, d, "two albums on the same day"); nudge(c, "fame", 2); nudge(d, "fame", 2); } } },
    { cat: "music", w: 2, ind: "music", min: 20, head: (c) => `${nameOf(c)} announces a break from touring`, sum: (c) => `The statement mentions health and family, and asks for privacy.`, after: (c) => { c.retired = yearNow(); nudge(c, "sent", 3); } },
    { cat: "music", w: 2, ind: "music", min: 45, head: (c) => `${nameOf(c)} performs an unexpected cover at a festival`, sum: (c) => `The crowd knew every word. The original artist posted a short clip with no caption.`, after: (c) => { makeViral(c, "performance", `${nameOf(c)}'s surprise cover becomes the clip of the festival`, `Filmed from the fifth row, the performance spread far beyond the festival audience.`); } },
    { cat: "music", w: 2, ind: "music", min: 25, head: (c) => `${nameOf(c)} denies a retirement rumour`, sum: (c) => `A short post said the story was "not true". That was all.`, after: (c) => { makeRumor({ cat: "career", who: [c.id], txt: `Rumours about the future of ${nameOf(c)}'s career are circulating` }); } },

    // ---------------- cine y television
    { cat: "film", w: 4, ind: "film", min: 25, head: (c) => `${nameOf(c)} lands a lead role in a major film`, sum: (c) => `The production begins shooting ${pick(["next spring", "in the autumn", "overseas", "in three months"])}. The studio confirmed the casting after weeks of speculation.`, after: (c) => { nudge(c, "fame", 4); nudge(c, "rep", 3); wealthGrow(c, 8); } },
    { cat: "film", w: 3, ind: "film", min: 30, head: (c) => `${nameOf(c)} joins the cast of an international series`, sum: (c) => `The role is described as a recurring part in the second season.`, after: (c) => { nudge(c, "media", 5); nudge(c, "fame", 2); } },
    { cat: "film", w: 3, ind: "film", min: 35, head: (c, d, x) => `Premiere of ${nameOf(c)}'s new film draws a long red carpet`, sum: (c, d, x) => `The cast arrived late and stayed for the photographs. Early reactions range from ${pick(["enthusiastic", "respectful", "divided", "surprisingly warm"])}.`, after: (c) => { nudge(c, "media", 6); if (rnd() < 0.5) makeViral(c, "redcarpet", `${nameOf(c)}'s premiere look dominates social media`, `The images travelled faster than the reviews.`); } },
    { cat: "film", w: 3, ind: "film", min: 30, head: (c) => `Director ${nameOf(c)} announces a new production`, sum: (c) => `The project has no title yet, only a logline and a budget.`, after: (c) => { nudge(c, "rep", 4); nudge(c, "media", 5); } },
    { cat: "film", w: 3, ind: "film", min: 25, head: (c) => `Series starring ${nameOf(c)} is unexpectedly renewed`, sum: (c) => `The network had not committed to another season. The announcement surprised the cast as much as the fans.`, after: (c) => { nudge(c, "fame", 3); nudge(c, "sent", 4); followerGrowth(c, 6); } },
    { cat: "film", w: 3, ind: "film", min: 40, head: (c) => `${nameOf(c)} earns a major award nomination`, sum: (c) => `The nomination is the first for ${nameOf(c)} in this category.`, after: (c) => { nudge(c, "rep", 5); nudge(c, "media", 6); } },
    { cat: "film", w: 2, ind: "film", min: 35, head: (c) => `Production of ${nameOf(c)}'s film faces a public dispute`, sum: (c) => `Crew members described scheduling problems. The studio called the report exaggerated.`, after: (c) => { makeContro(c, "a contract dispute on set", ri(20, 45), ri(20, 55)); } },
    { cat: "film", w: 2, ind: "film", min: 30, head: (c) => `${nameOf(c)} appears in an international campaign`, sum: (c) => `The brand booked ${nameOf(c)} for a two-year run across ${pick(["television and print", "three markets", "digital only", "airports"])}.`, after: (c) => { nudge(c, "sponsor", 5); wealthGrow(c, 6); } },
    { cat: "film", w: 2, ind: "film", min: 45, head: (c) => `${nameOf(c)} returns to screens after years away`, sum: (c) => `The comeback role is small on purpose, according to the actor's own account.`, after: (c) => { c.retired = 0; nudge(c, "fame", 4); nudge(c, "media", 8); } },
    { cat: "film", w: 2, ind: "film", min: 30, head: (c) => `${nameOf(c)} launches a production company`, sum: (c) => `The company will develop ${pick(["two features", "a documentary slate", "television first", "regional stories"])}.`, after: (c) => { c.biz.push({ n: `${c.last} Pictures`, y: yearNow(), share: ri(30, 100) }); nudge(c, "rep", 3); } },
    { cat: "film", w: 2, ind: "film", min: 50, head: (c) => `Cast of ${nameOf(c)}'s film reunites in public`, sum: (c) => `The reunion was not planned. It still produced the most-shared photo of the week.`, after: (c) => { makeViral(c, "photo", `${nameOf(c)} and former co-stars reunite at a dinner`, `A single group photo set off a wave of nostalgia posts.`); } },
    { cat: "film", w: 1, ind: "film", min: 35, head: (c) => `${nameOf(c)} pulls out of a project mid-production`, sum: (c) => `The studio cited "scheduling". The crew was told on a Friday.`, after: (c) => { makeContro(c, "leaving a production early", ri(15, 40), ri(30, 70)); } },

    // ---------------- moda
    { cat: "fashion", w: 3, ind: "fashion", min: 20, head: (c) => `${nameOf(c)} appears on an international magazine cover`, sum: (c) => `The cover was shot in ${pick(["Milan", "Paris", "New York", "an empty studio", "the desert"])} and hits newsstands next month.`, after: (c) => { nudge(c, "fame", 3); nudge(c, "media", 6); } },
    { cat: "fashion", w: 3, ind: "fashion", min: 30, head: (c) => `${nameOf(c)} reveals a new collection`, sum: (c) => `The show ran twenty minutes late. Reviews are already ${pick(["positive", "split", "cautious", "loud"])}.`, after: (c) => { nudge(c, "rep", 3); nudge(c, "media", 5); wealthGrow(c, 5); } },
    { cat: "fashion", w: 2, ind: "fashion", min: 25, head: (c) => `Luxury house signs ${nameOf(c)} as the face of a new line`, sum: (c) => `The contract covers campaigns in ${pick(["Asia and Europe", "North America", "five markets", "two seasons"])}.`, after: (c) => { nudge(c, "sponsor", 6); wealthGrow(c, 9); c.sponsors.unshift({ b: pick(BRANDS), y: yearNow(), v: Math.round(c.income * 0.4), on: 1 }); } },
    { cat: "fashion", w: 2, ind: "fashion", min: 35, head: (c) => `${nameOf(c)} opens a flagship store in ${c.loc}`, sum: (c) => `The opening drew a line around the block and a few protests about pricing.`, after: (c) => { wealthGrow(c, 7); nudge(c, "media", 4); } },
    { cat: "fashion", w: 2, min: 30, two: "pair", head: (c, d) => `${nameOf(c)} is seated next to ${nameOf(d)} at a fashion show`, sum: (c, d) => `The seating plan became the story. Nobody has confirmed whether the pairing was deliberate.`, after: (c, d) => { makeRumor({ cat: "social", who: [c.id, d.id], txt: `Are ${nameOf(c)} and ${nameOf(d)} working together?` }); } },
    { cat: "fashion", w: 2, ind: "fashion", min: 40, head: (c) => `${nameOf(c)} is accused of copying a design`, sum: (c) => `The comparison images spread quickly. The house says the resemblance is coincidental.`, after: (c) => { makeContro(c, "a plagiarism accusation", ri(30, 60), ri(35, 75)); } },
    { cat: "fashion", w: 2, ind: "fashion", min: 25, head: (c) => `${nameOf(c)} launches a beauty line`, sum: (c) => `The first drop sold out in ${pick(["hours", "two days", "minutes"])}.`, after: (c) => { wealthGrow(c, 10); nudge(c, "sponsor", 4); } },
    { cat: "fashion", w: 2, min: 35, head: (c, d) => `${nameOf(c)}'s outfit at ${pick(VENUES)} starts a trend`, sum: (c) => `By morning, searches for the piece had risen sharply and a dozen copies were listed online.`, after: (c) => { nudge(c, "infl", 4); followerGrowth(c, 6); } },
    { cat: "fashion", w: 1, ind: "fashion", min: 30, head: (c) => `A model agency drops ${nameOf(c)} after a dispute`, sum: (c) => `The agency called it a mutual decision. ${nameOf(c)} said nothing.`, after: (c) => { makeContro(c, "a public dispute with an agency", ri(20, 45), ri(20, 50)); } },
    { cat: "fashion", w: 1, ind: "fashion", min: 25, head: (c) => `${nameOf(c)} walks the runway for a heritage house`, sum: (c) => `It was a single look, and it closed the show.`, after: (c) => { nudge(c, "media", 7); nudge(c, "fame", 2); } },
  ];
  TPS.push(
    // ---------------- deporte
    { cat: "sport", w: 4, ind: "sport", min: 25, head: (c) => `${nameOf(c)} wins a major event`, sum: (c) => `The ${c.prof.toLowerCase()} took the final ${pick(["in straight sets", "on the last lap", "by two points", "on a split decision"])} and thanked the crowd first.`, after: (c) => { nudge(c, "fame", 4); nudge(c, "sent", 5); wealthGrow(c, 8); } },
    { cat: "sport", w: 3, ind: "sport", min: 25, head: (c) => `${nameOf(c)} signs a new contract`, sum: (c) => `The deal runs ${pick(["three years", "four years", "two years with an option"])} and makes ${nameOf(c)} one of the better-paid names in the sport.`, after: (c) => { wealthGrow(c, 15); nudge(c, "media", 6); } },
    { cat: "sport", w: 3, ind: "sport", min: 25, head: (c) => `${nameOf(c)} returns from injury`, sum: (c) => `The comeback came ${pick(["earlier than expected", "after two surgeries", "with a new coach", "in a low-pressure match"])}.`, after: (c) => nudge(c, "sent", 4) },
    { cat: "sport", w: 3, ind: "sport", min: 30, head: (c) => `Rumours link ${nameOf(c)} with a transfer`, sum: (c) => `Two clubs are named in the reports. Neither has commented.`, after: (c) => { makeRumor({ cat: "career", who: [c.id], txt: `${nameOf(c)} could be moving clubs` }); nudge(c, "media", 6); } },
    { cat: "sport", w: 2, ind: "sport", min: 35, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} renew a sporting rivalry`, sum: (c, d) => `They have met before, and it has never been friendly. The build-up was mostly conducted through short answers.`, after: (c, d) => { if (d) { makeFeud(c, d, "a long sporting rivalry"); nudge(c, "media", 5); nudge(d, "media", 5); } } },
    { cat: "sport", w: 2, ind: "sport", min: 30, head: (c) => `${nameOf(c)}'s celebration becomes an internet meme`, sum: (c) => `The clip has been looped, edited and set to music. The athlete seems amused.`, after: (c) => { makeViral(c, "sport", `${nameOf(c)}'s celebration is everywhere`, `One camera angle turned a ten-second gesture into a template.`); nudge(c, "infl", 4); } },
    { cat: "sport", w: 2, ind: "sport", min: 30, head: (c) => `${nameOf(c)} opens a sports academy`, sum: (c) => `The academy is aimed at teenagers from the region ${nameOf(c)} grew up in.`, after: (c) => { nudge(c, "rep", 5); nudge(c, "sent", 4); } },
    { cat: "sport", w: 2, ind: "sport", min: 35, head: (c) => `${nameOf(c)} criticises the league's schedule`, sum: (c) => `The comments were direct and drew support from several other athletes.`, after: (c) => { nudge(c, "media", 6); makeContro(c, "a public dispute with league officials", ri(15, 35), ri(40, 70)); } },
    { cat: "sport", w: 2, ind: "sport", min: 40, head: (c) => `${nameOf(c)} announces retirement from competition`, sum: (c) => `The announcement came at a press conference, not on social media, which was noted.`, after: (c) => { c.retired = yearNow(); nudge(c, "sent", 4); } },
    { cat: "sport", w: 1, ind: "sport", min: 30, head: (c) => `Sponsor drops ${nameOf(c)} after a public argument`, sum: (c) => `The brand ended the deal within a day. ${nameOf(c)} responded with two lines.`, after: (c) => { for (const s of c.sponsors) if (s.on && rnd() < 0.5) s.on = 0; nudge(c, "sponsor", -8); } },

    // ---------------- negocios y dinero
    { cat: "wealth", w: 3, ind: "business", min: 25, head: (c) => `${nameOf(c)}'s company is valued at ${money(pick([8e8, 1.4e9, 2.2e9, 3.6e9, 5.1e9]))}`, sum: (c) => `The valuation follows a funding round led by investors who rarely speak publicly.`, after: (c) => { wealthGrow(c, 12); nudge(c, "rep", 4); } },
    { cat: "wealth", w: 3, min: 40, head: (c, d, x) => `${nameOf(c)} buys a new property for ${money(x.amt)}`, sum: (c, d, x) => `The house sits on ${pick(["four acres", "a private beach", "a hill above the city", "a gated street"])} and includes ${pick(["a recording studio", "a garage for eight cars", "a helipad", "a vineyard"])}.`, after: (c) => { c.props.push({ n: "a large new estate", y: yearNow(), v: Math.round(c.wealth * 0.2) }); nudge(c, "media", 5); } },
    { cat: "wealth", w: 2, min: 45, head: (c) => `${nameOf(c)} adds a rare car to the collection`, sum: (c) => `Only ${pick(["twelve", "forty", "six"])} were ever built. The auction lasted nine minutes.`, after: (c) => { c.cars.push({ n: "a rare collector car", y: yearNow() }); nudge(c, "media", 4); } },
    { cat: "business", w: 3, min: 30, head: (c) => `${nameOf(c)} founds a new company`, sum: (c) => `The venture will focus on ${pick(["beauty", "sportswear", "media production", "hospitality", "software", "beverages"])}.`, after: (c) => { c.biz.push({ n: `${c.first} ${pick(["Group", "Ventures", "Labs", "Studio"])}`, y: yearNow(), share: ri(20, 100) }); nudge(c, "rep", 3); } },
    { cat: "business", w: 2, min: 35, head: (c) => `${nameOf(c)} is rumoured to be buying a stake in a football club`, sum: (c) => `Sources disagree about the size of the stake. The club said only that talks are not confirmed.`, after: (c) => { makeRumor({ cat: "business", who: [c.id], txt: `${nameOf(c)} is in talks to buy a stake in a football club` }); } },
    { cat: "business", w: 2, min: 30, head: (c) => `${nameOf(c)} launches a fashion label`, sum: (c) => `The first collection has ${pick(["twelve pieces", "a capsule of six", "forty looks", "two lines"])} and ships in the autumn.`, after: (c) => { wealthGrow(c, 7); nudge(c, "infl", 3); c.sponsors = c.sponsors; } },
    { cat: "business", w: 2, min: 35, head: (c) => `Business dispute between ${nameOf(c)} and a former partner becomes public`, sum: (c) => `Court filings describe a disagreement over ${pick(["ownership", "royalties", "control of a brand", "an unpaid loan"])}.`, after: (c) => { makeContro(c, "a public business dispute", ri(25, 50), ri(40, 75)); } },
    { cat: "wealth", w: 2, min: 50, head: (c) => `${nameOf(c)} joins a billionaire wealth ranking`, sum: (c) => `The estimate is based on public holdings, which means it is probably wrong in both directions.`, after: (c) => { nudge(c, "fame", 3); nudge(c, "media", 7); } },
    { cat: "business", w: 2, min: 30, head: (c) => `${nameOf(c)} sells a company in a deal worth ${money(pick([4.5e8, 1.1e9, 2.7e9]))}`, sum: (c) => `The buyer is a larger group that has been consolidating the sector for two years.`, after: (c) => { wealthGrow(c, 20); nudge(c, "rep", 5); } },
    { cat: "business", w: 1, min: 35, head: (c) => `${nameOf(c)} faces criticism over a misleading advertisement`, sum: (c) => `The campaign claimed results the product cannot support. The brand pulled the ad and blamed a translation error.`, after: (c) => { makeContro(c, "a misleading advertisement", ri(20, 45), ri(45, 85)); nudge(c, "sponsor", -5); } },

    // ---------------- relaciones
    { cat: "romance", w: 3, min: 25, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} confirm their relationship`, sum: (c, d) => `The confirmation was a single photo with no caption. It did more than a press release would have.`, after: (c, d) => { if (!notMinor(c, d)) { c.rel = { st: "dating", w: d.id, since: yearNow(), pub: 1 }; d.rel = { st: "dating", w: c.id, since: yearNow(), pub: 1 }; nudge(c, "sent", 5); nudge(d, "sent", 5); } } },
    { cat: "romance", w: 3, min: 30, head: (c) => `${nameOf(c)} announces an engagement`, sum: (c) => `The ring was visible in a photograph posted by a friend, not by either partner.`, after: (c) => { if (c.rel && sob(c)) { c.rel.st = "engaged"; const p = celeb(c.rel.w); if (p) p.rel.st = "engaged"; } nudge(c, "media", 6); } },
    { cat: "romance", w: 3, min: 25, head: (c) => `${nameOf(c)} announces a separation`, sum: (c) => `The statement asks for privacy and mentions no reasons. Both parties signed it.`, after: (c) => { const p = c.rel ? celeb(c.rel.w) : null; if (p) p.rel = { st: "single", w: "", since: 0, pub: 0 }; c.rel = { st: "single", w: "", since: 0, pub: 0 }; } },
    { cat: "romance", w: 2, min: 35, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} attend the same event after years`, sum: (c, d) => `They arrived twenty minutes apart and did not pose together. That did not stop the coverage.`, after: (c, d) => { makeRumor({ cat: "romance", who: [c.id, d.id], txt: `Are ${nameOf(c)} and ${nameOf(d)} back in contact?` }); } },
    { cat: "romance", w: 2, min: 25, two: "pair", head: (c, d) => `Photos fuel rumours about ${nameOf(c)} and ${nameOf(d)}`, sum: (c, d) => `The pair were seen at ${pick(VENUES)} twice. Neither has said anything publicly.`, after: (c, d) => makeRumor({ cat: "romance", who: [c.id, d.id], txt: `New relationship rumours around ${nameOf(c)} and ${nameOf(d)}` }) },
    { cat: "romance", w: 2, min: 30, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} publicly reconcile`, sum: (c, d) => `The old falling-out was never fully explained. A joint appearance ended it anyway.`, after: (c, d) => { c.enemies = c.enemies.filter((i) => i !== d.id); d.enemies = d.enemies.filter((i) => i !== c.id); } },
    { cat: "romance", w: 2, min: 30, head: (c) => `${nameOf(c)} announces a private wedding`, sum: (c) => `The ceremony took place ${pick(["abroad", "at home", "on a beach", "with twelve guests"])}. Photos arrived a week later.`, after: (c) => { if (c.rel && sob(c)) { c.rel.st = "married"; const p = celeb(c.rel.w); if (p) p.rel.st = "married"; } nudge(c, "sent", 6); } },
    { cat: "romance", w: 2, min: 30, head: (c) => `${nameOf(c)} marks a relationship anniversary in public`, sum: (c) => `The post was short and unexpectedly sentimental.`, after: (c) => nudge(c, "sent", 3) },
    { cat: "romance", w: 2, min: 30, head: (c) => `${nameOf(c)}'s family announces a milestone`, sum: (c) => `The news was shared with a single photograph and no details.`, after: (c) => { nudge(c, "sent", 4); followerGrowth(c, 3); } },
    { cat: "romance", w: 2, min: 25, head: (c) => `${nameOf(c)} introduces a new partner at a public event`, sum: (c) => `The partner is not famous, and the request for privacy was explicit.`, after: (c) => { if (!c.rel || c.rel.st === "single") c.rel = { st: "dating", w: "", since: yearNow(), pub: 1 }; } },
    { cat: "romance", w: 2, min: 40, two: "pair", head: (c, d) => `Rumours say ${nameOf(c)} and ${nameOf(d)} have ended their friendship`, sum: (c, d) => `Neither has unfollowed the other, which is being read as evidence in both directions.`, after: (c, d) => makeRumor({ cat: "social", who: [c.id, d.id], txt: `${nameOf(c)} and ${nameOf(d)} are said to be no longer speaking` }) },
    { cat: "romance", w: 2, min: 35, head: (c) => `Former partners of ${nameOf(c)} speak out years later`, sum: (c) => `The interview avoided specifics but described the period as difficult.`, after: (c) => makeContro(c, "old relationship details resurfacing", ri(20, 40), ri(30, 60)) },
    { cat: "romance", w: 1, min: 25, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} are seen leaving the same hotel`, sum: (c, d) => `Different exits, same morning. The photos were published together.`, after: (c, d) => makeRumor({ cat: "romance", who: [c.id, d.id], txt: `What is going on between ${nameOf(c)} and ${nameOf(d)}?` }) },
    { cat: "romance", w: 1, min: 30, head: (c) => `${nameOf(c)} says they are not dating anyone`, sum: (c) => `The clarification was prompted by a tabloid cover. It closed nothing.`, after: (c) => nudge(c, "media", 3) },
    { cat: "romance", w: 1, min: 30, head: (c) => `${nameOf(c)} celebrates a public anniversary with a joint statement`, sum: (c) => `The statement thanked fans for "respecting the quiet parts".`, after: (c) => nudge(c, "sent", 3) },
    { cat: "romance", w: 1, min: 25, ind: "creator", two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} make a joint video`, sum: (c, d) => `The collaboration was announced as a one-off. Comments immediately asked for more.`, after: (c, d) => { followerGrowth(c, 6); followerGrowth(d, 6); makeRumor({ cat: "romance", who: [c.id, d.id], txt: `Fans think ${nameOf(c)} and ${nameOf(d)} are more than collaborators` }); } },
  );
  const sob = (c) => !!(c && c.rel && c.rel.w);

  TPS.push(
    // ---------------- controversias
    { cat: "controversy", w: 4, min: 25, head: (c) => `Old posts from ${nameOf(c)} resurface`, sum: (c) => `The screenshots are dated ${yearNow() - ri(6, 15)}. ${nameOf(c)} has not deleted them.`, after: (c) => makeContro(c, "old social media posts resurfacing", ri(30, 70), ri(50, 90)) },
    { cat: "controversy", w: 4, min: 30, head: (c) => `${nameOf(c)} criticised after an interview`, sum: (c) => `The remark was brief and widely clipped. A longer version of the interview exists but was not shared by the outlet.`, after: (c) => makeContro(c, "an insensitive interview answer", ri(30, 60), ri(55, 90)) },
    { cat: "controversy", w: 4, min: 35, head: (c, d, x) => `Sponsor reviews its partnership with ${nameOf(c)}`, sum: (c) => `The brand called the review "routine". It is the third such review this year across the industry.`, after: (c) => { makeContro(c, "a sponsor reviewing its partnership", ri(25, 55), ri(35, 70)); nudge(c, "sponsor", -4); } },
    { cat: "controversy", w: 3, min: 35, head: (c) => `${nameOf(c)}'s acceptance speech sparks debate`, sum: (c) => `The speech ran long and named people the broadcast had not planned for.`, after: (c) => { makeContro(c, "an acceptance speech that divided opinion", ri(15, 40), ri(50, 80)); nudge(c, "media", 6); } },
    { cat: "controversy", w: 3, min: 30, head: (c) => `${nameOf(c)} publishes a public clarification`, sum: (c) => `The statement was two paragraphs long and did not apologise. It asked for context to be considered.`, after: (c) => { nudge(c, "sent", 2); addArticle({ cat: "statement", who: [c.id], head: `${nameOf(c)} clarifies earlier remarks`, sum: `The statement was posted without a caption and stayed up.`, st: "reported" }); } },
    { cat: "controversy", w: 3, min: 25, ind: "creator", head: (c) => `${nameOf(c)} faces criticism for misleading advertising`, sum: (c) => `The video promoted a product with claims the label does not support. It has since been edited.`, after: (c) => makeContro(c, "misleading advertising", ri(25, 50), ri(60, 90)) },
    { cat: "controversy", w: 3, min: 30, head: (c) => `${nameOf(c)} accused of plagiarism`, sum: (c) => `Two writers posted comparisons. ${nameOf(c)}'s team says the work was developed independently.`, after: (c) => makeContro(c, "a plagiarism accusation", ri(30, 65), ri(30, 65)) },
    { cat: "controversy", w: 3, min: 30, head: (c) => `Contract dispute between ${nameOf(c)} and a collaborator goes public`, sum: (c) => `The dispute concerns ${pick(["unpaid royalties", "a cancelled tour", "credit on a project", "a broken exclusivity clause"])}.`, after: (c) => makeContro(c, "a public contract dispute", ri(25, 55), ri(45, 80)) },
    { cat: "controversy", w: 3, min: 30, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} exchange public criticism`, sum: (c, d) => `It started with one line in an interview and ended with three statements in two days.`, after: (c, d) => { makeFeud(c, d, "public criticism"); nudge(c, "sent", -3); nudge(d, "sent", -3); } },
    { cat: "controversy", w: 2, min: 35, head: (c) => `New evidence emerges in the ${nameOf(c)} story`, sum: (c) => `The new material does not settle the question. It complicates it.`, after: (c) => makeContro(c, "an allegation receiving new evidence", ri(35, 70), ri(45, 85)) },
    { cat: "controversy", w: 2, min: 30, head: (c) => `${nameOf(c)} accused of disrespecting fans`, sum: (c) => `A short video shows a refused photograph at an airport. The fan posted it with a long caption.`, after: (c) => makeContro(c, "an argument with fans", ri(15, 40), ri(55, 85)) },
    { cat: "controversy", w: 2, min: 30, head: (c) => `${nameOf(c)} and a brand end their deal early`, sum: (c) => `The announcement used the word "mutual" four times.`, after: (c) => { for (const s of c.sponsors) if (s.on && rnd() < 0.6) s.on = 0; nudge(c, "sponsor", -6); } },
    { cat: "controversy", w: 2, min: 35, head: (c) => `Award organisers face questions over ${nameOf(c)}`, sum: (c) => `The nomination process was described as opaque by three separate outlets.`, after: (c) => makeContro(c, "an awards controversy", ri(20, 45), ri(45, 80)) },
    { cat: "controversy", w: 2, min: 30, head: (c) => `${nameOf(c)} makes a political statement on stage`, sum: (c) => `The crowd reacted in three different ways within ten seconds.`, after: (c) => { makeContro(c, "a political statement", ri(20, 50), ri(55, 90)); nudge(c, "media", 8); } },
    { cat: "controversy", w: 2, min: 35, head: (c) => `Workplace conduct allegations against ${nameOf(c)}`, sum: (c) => `Two former employees described the environment. ${nameOf(c)}'s representatives deny the account.`, after: (c) => { const k = makeContro(c, "workplace conduct allegations", ri(45, 85), ri(25, 60)); k.st = "allegation"; } },
    { cat: "controversy", w: 2, min: 25, head: (c) => `${nameOf(c)} argues with a journalist on camera`, sum: (c) => `The exchange lasted forty seconds and was published in full.`, after: (c) => { makeContro(c, "a public argument with a journalist", ri(15, 35), ri(50, 80)); nudge(c, "media", 5); } },
    { cat: "controversy", w: 2, min: 30, head: (c) => `${nameOf(c)} issues a public apology`, sum: (c) => `The apology was specific about the harm and vague about the details.`, after: (c) => { controRecover(c, ri(3, 9)); addArticle({ cat: "statement", who: [c.id], head: `${nameOf(c)} apologises publicly`, sum: `The statement did not include a timeline of events, which some readers noted.`, st: "reported" }); } },
    { cat: "controversy", w: 2, min: 35, head: (c) => `${nameOf(c)} accused of unprofessional behaviour on set`, sum: (c) => `The report cites unnamed crew members and a delayed schedule.`, after: (c) => makeContro(c, "unprofessional behaviour on set", ri(30, 55), ri(35, 65)) },
    { cat: "controversy", w: 2, min: 35, two: "pair", head: (c, d) => `Disagreement between ${nameOf(c)} and ${nameOf(d)} becomes public`, sum: (c, d) => `Both were booked for the same event and only one arrived on time.`, after: (c, d) => { makeFeud(c, d, "a scheduling disagreement"); } },
    { cat: "controversy", w: 1, min: 30, head: (c) => `${nameOf(c)} denies an allegation`, sum: (c) => `The denial was immediate and legalistic. It did not end the story.`, after: (c) => makeContro(c, "a disputed allegation", ri(30, 60), ri(25, 55)) },
    { cat: "controversy", w: 1, min: 40, head: (c) => `Support campaign for ${nameOf(c)} grows online`, sum: (c) => `Fans organised a hashtag and a petition. Two brands quietly returned.`, after: (c) => { controRecover(c, ri(2, 6)); nudge(c, "fan", 4); } },
    { cat: "controversy", w: 1, min: 25, head: (c) => `${nameOf(c)} loses followers after a statement`, sum: (c) => `The drop was measurable within a day, and the replies were not kind.`, after: (c) => { followerGrowth(c, -ri(2, 7)); makeContro(c, "backlash over a public statement", ri(20, 45), ri(55, 85)); } },

    // ---------------- peleas y beefs
    { cat: "controversy", w: 3, min: 30, two: "pair", head: (c, d) => `${nameOf(c)} takes a public shot at ${nameOf(d)}`, sum: (c, d) => `The comment was made in an interview and was not a joke.`, after: (c, d) => { makeFeud(c, d, "public comments"); nudge(c, "media", 5); } },
    { cat: "controversy", w: 2, min: 35, two: "pair", head: (c, d) => `${nameOf(d)} answers ${nameOf(c)} in an interview`, sum: (c, d) => `The reply was calm, which made it worse.`, after: (c, d) => { const f = makeFeud(c, d, "a public exchange"); f.heat = cl(f.heat + 12); } },
    { cat: "controversy", w: 2, min: 30, two: "sameInd", head: (c, d) => `Competition between ${nameOf(c)} and ${nameOf(d)} turns personal`, sum: (c, d) => `Both are up for the same recognition, and neither has been subtle about it.`, after: (c, d) => makeFeud(c, d, "professional competition") },
    { cat: "controversy", w: 2, min: 40, two: "rival", head: (c, d) => `Old rivalry between ${nameOf(c)} and ${nameOf(d)} resurfaces`, sum: (c, d) => `An old clip was reposted and both sides responded.`, after: (c, d) => { const f = makeFeud(c, d, "an old rivalry"); f.heat = cl(f.heat + 18); } },
    { cat: "reunion", w: 2, min: 35, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} collaborate after years of tension`, sum: (c, d) => `The announcement surprised people who remember how it ended.`, after: (c, d) => { c.enemies = c.enemies.filter((i) => i !== d.id); d.enemies = d.enemies.filter((i) => i !== c.id); } },
    { cat: "controversy", w: 1, min: 30, two: "pair", head: (c, d) => `${nameOf(c)} and ${nameOf(d)} stop working together`, sum: (c, d) => `The joint project was announced last year and is now off.`, after: (c, d) => makeFeud(c, d, "a cancelled collaboration") },

    // ---------------- creadores y redes
    { cat: "creator", w: 4, ind: "creator", min: 15, head: (c) => `${nameOf(c)}'s video passes ${fmt(pick([4e6, 1.2e7, 3.4e7, 8e7]))} views`, sum: (c) => `The format is simple and has already been copied by a dozen accounts.`, after: (c) => { makeViral(c, "creator", `${nameOf(c)}'s new video keeps climbing`, `The upload gained more viewers overnight than the channel's previous month combined.`); followerGrowth(c, 10); } },
    { cat: "creator", w: 3, ind: "creator", min: 20, head: (c) => `${nameOf(c)} announces a live tour`, sum: (c) => `The dates are in ${pick(["six cities", "two countries", "arenas", "small venues"])} and sold fast.`, after: (c) => { wealthGrow(c, 8); nudge(c, "fame", 3); } },
    { cat: "creator", w: 3, ind: "creator", min: 20, head: (c) => `${nameOf(c)} hits ${fmt(pick([1e6, 5e6, 1e7, 2.5e7]))} followers`, sum: (c) => `The milestone arrived ${pick(["ahead of schedule", "after five years", "on the back of one video", "with no announcement"])}.`, after: (c) => { nudge(c, "fame", 3); nudge(c, "infl", 4); } },
    { cat: "creator", w: 3, min: 25, head: (c) => `Fan communities of ${nameOf(c)} clash with another fandom`, sum: (c, d) => `A comparison post turned into a week of arguments across three platforms.`, after: (c) => { nudge(c, "fan", 3); nudge(c, "sent", -2); addArticle({ cat: "viral", who: [c.id], head: `Fan wars flare up around ${nameOf(c)}`, sum: `The argument was about numbers, then about everything else.`, re: { p: 30, n: 55 } }); } },
    { cat: "viral", w: 3, min: 20, head: (c) => `An old clip of ${nameOf(c)} becomes a meme`, sum: (c) => `The clip is eight years old and was not funny at the time.`, after: (c) => { makeViral(c, "meme", `${nameOf(c)} is the face of a new meme`, `The image has been edited into dozens of formats in three days.`); nudge(c, "infl", 5); } },
    { cat: "viral", w: 3, min: 25, head: (c) => `${nameOf(c)} starts a viral challenge`, sum: (c) => `The rules are simple enough to copy badly, which is why it spread.`, after: (c) => { nudge(c, "infl", 6); followerGrowth(c, 8); } },
    { cat: "viral", w: 2, min: 30, head: (c) => `Interview with ${nameOf(c)} becomes a meme`, sum: (c) => `One sentence, one expression, and a week of edits.`, after: (c) => makeViral(c, "meme", `${nameOf(c)}'s interview line is everywhere`, `The clip has been used in contexts the interviewee could not have predicted.`) },
    { cat: "creator", w: 2, ind: "creator", min: 20, head: (c) => `${nameOf(c)} faces platform restrictions`, sum: (c) => `The account was limited for ${pick(["a week", "48 hours", "one post"])}. The reason given was vague.`, after: (c) => nudge(c, "sent", -3) },
    { cat: "creator", w: 2, ind: "creator", min: 20, head: (c) => `${nameOf(c)} changes platform and takes the audience along`, sum: (c) => `The first upload on the new platform outperformed the old one.`, after: (c) => { followerGrowth(c, 6); nudge(c, "infl", 3); } },
    { cat: "viral", w: 2, min: 25, head: (c) => `${nameOf(c)}'s reaction to an award becomes a clip`, sum: (c) => `The camera caught the exact second the name was read.`, after: (c) => nudge(c, "media", 5) },
    { cat: "creator", w: 2, ind: "creator", min: 20, head: (c) => `${nameOf(c)} apologises for an old video`, sum: (c) => `The clip resurfaced with a large audience attached to it.`, after: (c) => { makeContro(c, "old content resurfacing", ri(25, 50), ri(60, 90)); controRecover(c, 2); } },
    { cat: "viral", w: 2, min: 30, head: (c) => `${nameOf(c)} announces something and says nothing else`, sum: (c) => `Three words, no context. The replies are doing the work.`, after: (c) => makeRumor({ cat: "career", who: [c.id], txt: `What is ${nameOf(c)} announcing?` }) },
    { cat: "creator", w: 2, min: 20, head: (c) => `Fan campaign pushes ${nameOf(c)} back into the charts`, sum: (c) => `A coordinated streaming day put an old record back in the top ten.`, after: (c) => { nudge(c, "fan", 5); followerGrowth(c, 5); } },
    { cat: "viral", w: 2, min: 20, head: (c) => `${nameOf(c)} posts a single photo and breaks the internet`, sum: (c) => `The post had no caption and no context. It still became the most-shared image of the week.`, after: (c) => { makeViral(c, "photo", `${nameOf(c)}'s one-photo post sets a new record`, `No caption, no explanation, enormous reach.`); } },

    // ---------------- filtraciones y privacidad
    { cat: "leak", w: 3, min: 30, head: (c) => `Private messages attributed to ${nameOf(c)} appear online`, sum: (c) => `The screenshots are unverified. ${nameOf(c)}'s team says the account was accessed without permission.`, after: (c) => { const k = makeContro(c, "private messages published without consent", ri(25, 55), ri(25, 55)); k.st = "unverified"; } },
    { cat: "leak", w: 3, min: 35, head: (c) => `${nameOf(c)}'s company documents reported by the press`, sum: (c) => `The documents describe ${pick(["an unannounced deal", "internal pay disputes", "a shelved project", "a planned acquisition"])}.`, after: (c) => { addArticle({ cat: "business", who: [c.id], head: `Leaked papers describe ${nameOf(c)}'s next move`, sum: `The outlet says it verified the documents. The company has not confirmed them.`, st: "reported" }); makeContro(c, "confidential documents published", ri(15, 40), ri(30, 60)); } },
    { cat: "leak", w: 2, min: 30, head: (c) => `${nameOf(c)}'s social account appears compromised`, sum: (c) => `Two strange posts appeared and were deleted within minutes.`, after: (c) => { nudge(c, "sent", -2); addArticle({ cat: "statement", who: [c.id], head: `${nameOf(c)}'s team says the account was compromised`, sum: `The posts are gone. Screenshots are not.`, st: "confirmed" }); } },
    { cat: "leak", w: 2, min: 30, head: (c) => `Someone is impersonating ${nameOf(c)} online`, sum: (c) => `The fake account ran a payment link before it was removed.`, after: (c) => { nudge(c, "sent", -2); addArticle({ cat: "statement", who: [c.id], head: `${nameOf(c)} warns about an impersonation scam`, sum: `Fans were asked to report the account and not to send money.`, st: "confirmed" }); } },
    { cat: "leak", w: 2, min: 35, head: (c) => `Personal information about ${nameOf(c)} is published online`, sum: (c) => `The outlet involved removed the details after a legal request.`, after: (c) => { makeContro(c, "a privacy violation", ri(30, 60), ri(60, 90)); nudge(c, "sent", -4); } },
    { cat: "leak", w: 2, min: 30, head: (c) => `An audio recording said to feature ${nameOf(c)} circulates`, sum: (c) => `The audio has not been authenticated, and two experts disagree about it.`, after: (c) => { const k = makeContro(c, "an unverified audio recording", ri(35, 70), ri(20, 50)); k.st = "unverified"; makeRumor({ cat: "career", who: [c.id], txt: `Is the recording attributed to ${nameOf(c)} real?` }); } },
    { cat: "leak", w: 1, min: 35, head: (c) => `${nameOf(c)} files a privacy complaint`, sum: (c) => `The complaint names a publisher and a photographer. No amount is mentioned.`, after: (c) => { nudge(c, "sent", 3); addArticle({ cat: "statement", who: [c.id], head: `${nameOf(c)} takes legal steps over privacy`, sum: `The filing argues the images were taken in a private setting.`, st: "reported" }); } },
    { cat: "leak", w: 1, min: 30, head: (c) => `Unreleased ${nameOf(c)} material appears online`, sum: (c) => `Demos, in low quality, spread through fan channels before being taken down.`, after: (c) => { makeRumor({ cat: "career", who: [c.id], txt: `When will the leaked ${nameOf(c)} material be released officially?` }); followerGrowth(c, 4); } },

    // ---------------- premios y alfombra roja
    { cat: "awards", w: 3, min: 30, head: (c) => `${nameOf(c)} is snubbed in award nominations`, sum: (c) => `The performance was widely praised and is not on the list. Outlets called it the biggest omission of the morning.`, after: (c) => { nudge(c, "sent", -3); nudge(c, "media", 5); } },
    { cat: "awards", w: 3, min: 30, head: (c) => `Unexpected winner upsets ${nameOf(c)}`, sum: (c) => `The room reacted before the broadcast cut away.`, after: (c) => { nudge(c, "sent", -2); nudge(c, "media", 4); } },
    { cat: "awards", w: 3, min: 30, head: (c, d, x) => `${nameOf(c)}'s red carpet arrival stops the photographers`, sum: (c, d, x) => `The look was ${x.o}. It took four minutes to get from the car to the door.`, after: (c) => { nudge(c, "media", 7); nudge(c, "infl", 4); } },
    { cat: "awards", w: 2, min: 35, head: (c) => `${nameOf(c)} refuses a nomination`, sum: (c) => `The reason given was the event's rules, not the category.`, after: (c) => { makeContro(c, "refusing a nomination", ri(15, 35), ri(55, 85)); nudge(c, "rep", 2); } },
    { cat: "awards", w: 2, min: 30, head: (c) => `Fashion controversy on the red carpet over ${nameOf(c)}`, sum: (c) => `The outfit was praised and criticised in equal measure before the ceremony started.`, after: (c) => makeContro(c, "a red carpet fashion controversy", ri(10, 30), ri(60, 90)) },
    { cat: "awards", w: 2, min: 30, head: (c, d) => `${nameOf(c)} and ${nameOf(d)} reunite on stage at an awards show`, sum: (c, d) => `The pairing was not announced in advance and got the loudest reaction of the night.`, after: (c, d) => { makeViral(c, "awards", `${nameOf(c)} and ${nameOf(d)} on stage together`, `The moment lasted thirty seconds and ran all week.`); if (d) makeFeud(c, d, "an award season disagreement"); } },
    { cat: "awards", w: 2, min: 40, head: (c) => `${nameOf(c)} delivers an emotional acceptance speech`, sum: (c) => `The speech named a teacher, a parent and a collaborator who died last year.`, after: (c) => { nudge(c, "sent", 6); makeViral(c, "awards", `${nameOf(c)}'s acceptance speech moves the room`, `The clip is being shared by people who did not watch the ceremony.`); } },
    { cat: "awards", w: 1, min: 35, head: (c) => `${nameOf(c)} wins a historic award`, sum: (c) => `It is the first time the category has gone to ${pick(["a solo artist from the region", "someone under thirty", "an independent act", "a debut project"])}.`, after: (c) => { nudge(c, "rep", 6); nudge(c, "fame", 4); followerGrowth(c, 8); } },

    // ---------------- fiestas y eventos exclusivos
    { cat: "paparazzi", w: 3, min: 25, head: (c, d, x) => `${nameOf(c)} hosts a private party at ${x.v}`, sum: (c, d, x) => `The guest list was not shared, but the cars outside were enough to identify most of it.`, after: (c) => { nudge(c, "infl", 3); nudge(c, "media", 5); } },
    { cat: "breaking", w: 2, min: 25, head: (c, d, x) => `Guests arrive for ${nameOf(c)}'s birthday at ${x.v}`, sum: (c, d, x) => `The party ran until four. Nobody posted anything from inside.`, after: (c) => nudge(c, "sent", 3) },
    { cat: "paparazzi", w: 2, min: 25, head: (c, d, x) => `${nameOf(c)} hosts a charity gala in ${x.city}`, sum: (c, d, x) => `The evening raised ${money(pick([1.2e6, 3.4e6, 7.5e6]))} according to the organisers.`, after: (c) => { nudge(c, "rep", 4); nudge(c, "sent", 4); } },
    { cat: "paparazzi", w: 2, min: 30, head: (c, d, x) => `Afterparty for ${nameOf(c)}'s premiere spills onto the street`, sum: (c, d, x) => `Neighbours complained. The photographs were excellent.`, after: (c) => { nudge(c, "media", 5); if (rnd() < 0.4) makeContro(c, "noise complaints at a private party", ri(5, 20), ri(50, 80)); } },
    { cat: "paparazzi", w: 2, min: 30, head: (c, d, x) => `${nameOf(c)} attends a luxury brand dinner at ${x.v}`, sum: (c, d, x) => `The seating chart put three rival camps at one table.`, after: (c) => nudge(c, "infl", 3) },
    { cat: "paparazzi", w: 2, min: 35, head: (c, d, x) => `${nameOf(c)} rents a yacht for a week in ${x.city}`, sum: (c, d, x) => `The boat sleeps twelve. Fifteen people were seen on deck.`, after: (c) => { wealthGrow(c, -2); nudge(c, "media", 4); } },
    { cat: "paparazzi", w: 2, min: 25, head: (c, d, x) => `${nameOf(c)} launches a product at ${x.v}`, sum: (c, d, x) => `The launch was short. The queue outside was not.`, after: (c) => { nudge(c, "sponsor", 4); wealthGrow(c, 5); } },
    { cat: "breaking", w: 1, min: 30, head: (c, d, x) => `Three celebrities leave the same party within minutes of each other`, sum: (c, d, x) => `Nothing about the exits was coordinated. The coverage treated it as a story anyway.`, after: (c) => nudge(c, "media", 4) },

    // ---------------- carrera y declaraciones
    { cat: "statement", w: 2, min: 30, head: (c) => `${nameOf(c)} issues a statement about privacy`, sum: (c) => `The statement asked outlets to stop using photographs taken outside a school.`, after: (c) => { nudge(c, "sent", 4); nudge(c, "rep", 3); } },
    { cat: "retire", w: 2, min: 40, head: (c) => `${nameOf(c)} says a break is not a retirement`, sum: (c) => `The clarification followed a week of headlines the artist did not write.`, after: (c) => makeRumor({ cat: "career", who: [c.id], txt: `Is ${nameOf(c)} really stepping away?` }) },
    { cat: "reunion", w: 2, min: 30, head: (c, d) => `Former collaborators of ${nameOf(c)} reunite for one night`, sum: (c, d) => `The setlist included two songs nobody had played live in a decade.`, after: (c) => { nudge(c, "fame", 2); nudge(c, "sent", 4); } },
    { cat: "breaking", w: 2, min: 30, head: (c) => `${nameOf(c)} announces a new management team`, sum: (c) => `The change follows ${pick(["a quiet year", "a public dispute", "a change in direction", "a single bad month"])}.`, after: (c) => nudge(c, "media", 4) },
    { cat: "retire", w: 1, min: 45, head: (c) => `${nameOf(c)} gives a rare interview about leaving the industry`, sum: (c) => `The interview is long and careful, and it contains one line everyone is quoting.`, after: (c) => { nudge(c, "rep", 4); makeViral(c, "interview", `${nameOf(c)}'s one line about fame is everywhere`, `The quote was pulled from the eleventh paragraph.`); } },
  );
  // ---------------------------------------------------------------- eventos
  const CAT_SINCE = { creator: 2005, viral: 1990 };
  const availableTps = (y) =>
    TPS.filter(
      (t) =>
        (!t.since || t.since <= y) &&
        y >= (CAT_SINCE[t.cat] || 0) &&
        (!t.ind || INDS.find((i) => i.id === t.ind).since <= y),
    );

  function candidatesFor(t, y) {
    return people().filter((c) => !c.dead && c.fame >= (t.min || 0) && (!t.ind || c.ind === t.ind) && ageOf(c) >= 18 && (!t.two || true));
  }
  function secondFor(t, a, y) {
    if (!t.two) return null;
    let pool = people().filter((c) => c !== a && !c.dead && ageOf(c) >= 18 && c.fame >= (t.min || 0) * 0.6);
    if (t.two === "sameInd") pool = pool.filter((c) => c.ind === a.ind);
    if (t.two === "pair") pool = pool.filter((c) => c.g !== a.g);
    if (t.two === "couple") pool = pool.filter((c) => c.id === (a.rel && a.rel.w));
    if (t.two === "rival") pool = pool.filter((c) => a.enemies.includes(c.id));
    if (!pool.length) return null;
    return pick(pool);
  }

  function runEvent(y, forceCat) {
    const pool = availableTps(y).filter((t) => !forceCat || t.cat === forceCat);
    if (!pool.length) return null;
    // elegir plantilla por peso, descartando las que no tengan famosos disponibles
    let t = null, c = null, d = null;
    for (let i = 0; i < 12 && !t; i++) {
      const cands = pool.filter((x) => !x.two || candidatesFor(x, y).length >= 2);
      if (!cands.length) return null;
      const total = cands.reduce((a, b) => a + (b.w || 1), 0);
      let n = rnd() * total;
      let sel = cands[cands.length - 1];
      for (const x of cands) if ((n -= x.w || 1) <= 0) { sel = x; break; }
      const c2 = candidatesFor(sel, y);
      if (c2.length) { t = sel; c = pick(c2); }
    }
    if (!t || !c) return null;
    d = secondFor(t, c, y);
    if (t.two && !d) return null;
    if (t.two && !notMinor(c, d)) return null;
    const x = CTX();
    const head = t.head(c, d, x);
    const sum = t.sum(c, d, x);
    if (!head) return null;
    const re = { p: ri(20, 70), n: ri(5, 40) };
    const art = addArticle({ cat: t.cat, who: d ? [c.id, d.id] : [c.id], head, sum, re, tag: t.cat });
    try {
      if (t.after) t.after(c, d, x, art);
    } catch (e) {
      console.warn("[celeb] event", t.cat, e);
    }
    return art;
  }

  function spawnCeleb(y) {
    const ind = pickIndustry(y);
    const c = makeCeleb(y, { ind: ind.id, age: ri(18, 24), fame: ri(8, 32) });
    S().p[c.id] = c;
    addArticle({ cat: "breaking", who: [c.id], head: `New name to watch: ${nameOf(c)}`, sum: `${nameOf(c)} is ${ageOf(c)} and already getting attention as a ${c.prof.toLowerCase()} from ${c.nat}.`, tag: "new" });
    return c;
  }

  function runYear(y) {
    const s = S();
    if (!Object.keys(s.p).length) populate(y);
    const ppl = people();
    for (const c of ppl) {
      try { celebYear(c, y); } catch (e) { console.warn("[celeb] year", e); }
    }
    stepRumors(y);
    viralStep(y);
    for (const k of toArr(s.con)) controStep(k, y);
    for (const f of toArr(s.feud)) feudStep(f, y);
    const n = ri(10, 17);
    for (let i = 0; i < n; i++) runEvent(y);
    if (rnd() < 0.75) runAwards(y);
    // relevo generacional
    if (people().length < 158 && rnd() < 0.75) spawnCeleb(y);
    if (rnd() < 0.18) spawnCeleb(y);
    // limpieza de controversias y peleas muy viejas
    for (const k of toArr(s.con)) if (y - k.y > 45 && k.st === "resolved") delete s.con[k.id];
    for (const f of toArr(s.feud)) if (y - f.y > 40) delete s.feud[f.id];
    s.yr = y;
  }

  function tick() {
    const y = yearNow();
    const s = S();
    if (!Object.keys(s.p).length) {
      populate(y);
      return;
    }
    if (s.tickAge === state.age) return;
    s.tickAge = state.age;
    runYear(y);
    playerYear(y);
    try {
      const head = s.news[0];
      const line = `${nameOf(celeb(head.who[0])) || "The industry"}: ${head.head}`;
      // A rotating front-page headline is background news, not a life event: keep it in the life log.
      if (window.FL_EVENTS && typeof FL_EVENTS.logLow === "function") FL_EVENTS.logLow("Celebrity World", line);
      else notice("Celebrity World", line, null, false);
    } catch (e) { /* sin titular */ }
  }

  // ---------------------------------------------------------------- jugador: fama
  const myFame = () => P().fame || 0;
  const playerIsAdult = () => (state.age || 0) >= 18;
  const IND_JOB = [
    ["music", /singer|rapper|musician|producer|dj|band/i],
    ["film", /actor|actress|director|television/i],
    ["sport", /athlete|player|boxer|fighter|driver|golfer|football|basket|tennis/i],
    ["fashion", /model|fashion|designer/i],
    ["creator", /influencer|streamer|youtuber|creator|podcast|blogger/i],
    ["business", /founder|billionaire|entrepreneur|ceo/i],
    ["comedy", /comedian|presenter|host/i],
    ["words", /author|writer|journalist/i],
    ["food", /chef|restaurateur/i],
  ];
  const playerJobText = () => {
    const j = state.job;
    if (!j) return "";
    if (typeof j === "string") return j;
    if (typeof j === "object") return [j.t, j.title, j.name, j.career].filter(Boolean).join(" ");
    return String(j);
  };
  // match the sport the player already plays, so a footballer does not turn into an MMA fighter
  function playerSportJob() {
    const job = playerJobText(), c = state.job && state.job.c ? String(state.job.c) : "", all = `${job} ${c}`;
    const hit = [
      [/football(er)?|soccer|striker|quarterback|nfl player|practice squad/i, /nfl|football|soccer/i, "Footballer"],
      [/basketball|nba player|two-way player/i, /basketball|nba/i, "Basketball player"],
      [/box(er|ing)/i, /box/i, "Boxer"],
      [/mma|mixed martial|fighter/i, /combat|mma/i, "MMA fighter"],
      [/racing|driver|nascar|formula|drift/i, /motor|racing|formula/i, "Racing driver"],
      [/tennis/i, /tennis/i, "Tennis player"],
      [/golf(er)?/i, /golf/i, "Golfer"],
    ].find(([reJob, reC, prof]) => reJob.test(job) || (c && reC.test(all)));
    return hit ? hit[2] : null;
  }
  function guessIndustry() {
    if ((state.job && state.job.acting) || (state.acting && ((state.acting.films && state.acting.films.length) || (state.acting.awards && state.acting.awards.length)))) return "film";
    const job = playerJobText();
    if (playerSportJob()) return "sport";
    const hit = IND_JOB.find(([id, re]) => re.test(job));
    return hit ? hit[0] : null;
  }
  function chooseIndustry(id) {
    const p = P();
    if (p.ind) return;
    p.ind = id;
    p.prof = id === "sport" ? playerSportJob() || pick(indOf(id).profs) : pick(indOf(id).profs);
    p.fame = Math.max(p.fame, 12);
    notice("Celebrity", `You are now working as a ${p.prof.toLowerCase()}. Fame starts small: ${p.fame}.`, null, true);
  }

  function playerYear(y) {
    const p = P();
    if (!p.ind) {
      const gi = guessIndustry();
      if (gi) {
        p.ind = gi;
        if (!p.prof) p.prof = gi === "sport" ? playerSportJob() || pick(indOf(gi).profs) : pick(indOf(gi).profs);
      }
    }
    if (state.dead) return;
    syncCareer();
    // la fama se enfría si no haces nada
    const active = y - (p.act.last || 0) <= 1;
    if (p.fame) {
      p.fame = cl(p.fame + (active ? rf(0.5, 2.6) : -rf(1.5, 5.5)), 0, 100);
      p.sent = cl(p.sent + rf(-4, 4) + (active ? 1 : -1.5));
      p.media = cl(p.media + (active ? rf(-2, 6) : -rf(2, 7)));
      p.fan = cl(p.fan + (p.fame > 40 && active ? rf(-1, 3) : rf(-3, 2)));
      p.sponsor = cl(p.sponsor + (p.sent > 60 ? 1.5 : -1));
      followerGrowth({ fol: p.followers }, p.fame > 40 ? rf(-3, 7) : rf(-5, 4));
      p.infl = cl(p.infl + (p.fame > 50 ? rf(0, 3) : rf(-2, 2)));
    }
    // la carrera creativa siempre manda: si eres Supermodel, la fama no baja de ahi
    syncCareer();
    // sueldos del equipo de prensa
    let cost = 0;
    for (const k of Object.keys(STAFF)) if (p.staff[k]) cost += STAFF[k].pay;
    if (cost) {
      if ((state.money || 0) >= cost) state.money -= cost;
      else {
        const k = Object.keys(STAFF).find((x) => p.staff[x]);
        p.staff[k] = 0;
        notice("Celebrity", `You could not pay the ${STAFF[k].n.toLowerCase()} and they left.`, null, true);
      }
    }
    // recuperacion lenta de reputacion
    if (p.sent < 45) p.rep = cl(p.rep + 1);
    // invitaciones y paparazzi
    rollInvites(y);
    rollPaparazzi(y);
    rollPhotoOffers(y);
    // nominaciones si tiene industria
    if (p.ind && p.fame > 45 && rnd() < 0.22) {
      const aw = pick(awardsNow(y).filter((a) => a.ind === p.ind));
      if (aw) {
        p.noms.unshift({ y, n: aw.n, id: aw.id, win: false });
        if (p.noms.length > 12) p.noms.pop();
        const n = p.noms[0];
        if (rnd() < 0.22 + p.rep / 300) {
          n.win = true;
          p.wins.unshift({ y, n: aw.n, id: aw.id });
          p.fame = cl(p.fame + 6);
          p.rep = cl(p.rep + 6);
          p.sent = cl(p.sent + 5);
          followerGrowth({ fol: p.followers }, 8);
          addArticle({ cat: "awards", who: [], head: `${state.first || "The newcomer"} wins ${aw.n}`, sum: `The result was called ${pick(["a surprise", "well deserved", "a close call"])} in the room.`, re: { p: 65, n: 18 }, tag: "awards" });
        } else {
          addArticle({ cat: "awards", who: [], head: `${state.first || "The newcomer"} nominated at ${aw.n}`, sum: `The nomination surprised the industry, and the player's own circle.`, re: { p: 55, n: 20 }, tag: "awards" });
        }
      }
    }
    try { pushActingFame(p); } catch (e) { /* sin carrera de actor */ }
  }

  const rollPaparazzi = (y) => {
    const p = P();
    if (p.fame < 22 || y - p.layLow < 1) return;
    if (rnd() > Math.min(0.85, p.fame / 120 + 0.15)) return;
    const k = pick(["restaurant", "airport", "shopping", "hotel", "event", "gym"]);
    if (p.paps.some((e) => !e.done)) return;
    p.paps.unshift({ id: "p" + (new Date().getTime() % 1e7), y, k, done: 0 });
    p.paps = p.paps.slice(0, 4);
  };
  // ---------------------------------------------------------------- equipo de prensa
  const eraMoney = (v, y) => Math.max(80, Math.round(v * (y < 1850 ? 0.002 : y < 1900 ? 0.006 : y < 1950 ? 0.02 : y < 2000 ? 0.15 : 1)));
  const STAFF = {
    publicist: { n: "Publicist", icon: "1f4e3", pay: 60000, desc: "Places statements and manages the press" },
    manager: { n: "Talent manager", icon: "1f4bc", pay: 90000, desc: "Finds projects and negotiates deals" },
    social: { n: "Social media manager", icon: "1f4f1", pay: 40000, desc: "Runs accounts and posts" },
    crisis: { n: "Crisis consultant", icon: "1f6a8", pay: 70000, desc: "Cuts the damage when a story breaks" },
    lawyer: { n: "Lawyer", icon: "2696", pay: 55000, desc: "Legal letters, corrections and privacy claims" },
    advisor: { n: "Media advisor", icon: "1f4ca", pay: 45000, desc: "Reads the room before you speak" },
  };
  const staffPay = (y) => Object.fromEntries(Object.keys(STAFF).map((k) => [k, eraMoney(STAFF[k].pay, y)]));
  const hasStaff = (k) => !!P().staff[k];
  const staffPower = () => Object.keys(STAFF).reduce((n, k) => n + (hasStaff(k) ? 1 : 0), 0);

  function hireStaff(k) {
    const p = P(), y = yearNow();
    const pay = staffPay(y)[k];
    if (p.staff[k]) return { ok: false, msg: "You already have one." };
    if ((state.money || 0) < pay) return { ok: false, msg: `You need ${money(pay)} in the bank first.` };
    p.staff[k] = 1;
    notice("Celebrity", `You hired a ${STAFF[k].n.toLowerCase()} for ${money(pay)} a year.`, null, true);
    return { ok: true, msg: `Hired: ${STAFF[k].n}.` };
  }
  function fireStaff(k) {
    const p = P();
    if (!p.staff[k]) return { ok: false, msg: "Nobody in that job." };
    p.staff[k] = 0;
    return { ok: true, msg: `You let the ${STAFF[k].n.toLowerCase()} go.` };
  }

  // ---------------------------------------------------------------- acciones del jugador
  function bump(map) {
    const p = P();
    for (const k of Object.keys(map)) p[k] = cl((p[k] || 0) + map[k]);
    // la fama regional crece despacio, y solo donde hay publico
    p.reg = p.reg || {};
    const home = (COUNTRIES.find((c) => c.n === state.country) || COUNTRIES[0]).r;
    for (const [r] of REGIONS) p.reg[r] = cl((p.reg[r] || 0) + (r === home ? rf(0.5, 2.5) : rf(0, 1.4)) * (0.4 + (map.fame || 0) / 3));
    p.act.last = yearNow();
  }
  function logAct(txt) {
    const p = P();
    p.hist.unshift({ y: yearNow(), t: txt });
    if (p.hist.length > 40) p.hist.pop();
  }
  const openContros = () => Object.keys(S().con).map((k) => S().con[k]).filter((k) => k.who === "you" && k.st !== "resolved" && k.st !== "debunked");

  function playerBacklash(kind, sev) {
    const p = P();
    const k = {
      id: "k" + (S().kseq = (S().kseq || 0) + 1),
      y: yearNow(), who: "you", kind, sev: cl(sev, 5, 100), cred: ri(30, 80),
      st: "allegation", resp: [], apol: [], brands: [], legal: 0, endY: 0, dmg: 0,
    };
    S().con[k.id] = k;
    p.contro.unshift(k.id);
    p.contro = p.contro.slice(0, 12);
    const cut = hasStaff("crisis") ? 0.6 : 1;
    p.sent = cl(p.sent - Math.round(sev * 0.35 * cut));
    p.sponsor = cl(p.sponsor - Math.round(sev * 0.3 * cut));
    const f = { fol: p.followers };
    followerGrowth(f, -Math.round(sev / 8));
    p.followers = f.fol;
    addArticle({ cat: "controversy", who: [], head: `${state.first || "The newcomer"} faces backlash over ${kind}`, sum: `Public reaction is divided. ${hasStaff("crisis") ? "A crisis consultant put out a short statement within the hour." : "No statement has been issued yet."}`, st: "allegation", tag: "you" });
    return k;
  }

  function playerAction(kind, arg) {
    const p = P();
    const y = yearNow();
    if (state.dead) return { ok: false, msg: "Not from here." };
    if (p.fame < 5 && !["enter", "post"].includes(kind)) return { ok: false, msg: "Nobody is watching yet. Build some fame first." };
    if (kind === "enter") {
      chooseIndustry(arg || "creator");
      return { ok: true, msg: `You are in. Profession: ${p.prof}.` };
    }
    if (kind === "post") {
      if (y === p.lastPost) return { ok: false, msg: "You already posted this year." };
      if (!p.ind) return { ok: false, msg: "Pick a field first." };
      const plats = platformsNow(y).filter((x) => !["print", "broadcast"].includes(x.kind));
      if (!plats.length) return { ok: false, msg: "No social platforms exist yet in this era." };
      const pid = arg || plats[plats.length - 1].id;
      dataFans(pid);
      const gain = Math.round(rf(1, 6) * (1 + p.fame / 30) * (hasStaff("social") ? 1.5 : 1));
      p.followers[pid] = Math.round((p.followers[pid] || 0) * (1 + gain / 100) + rf(20, 300));
      p.lastPost = y;
      bump({ media: 3, fan: 2, infl: 1 });
      if (rnd() < 0.12) makeViral({ id: "you" }, "post", `Your post on ${PLATFORM_NAME[pid]} gets noticed`, `The post travelled further than expected.`);
      logAct(`Posted on ${PLATFORM_NAME[pid]}.`);
      return { ok: true, msg: `Posted on ${PLATFORM_NAME[pid]}. Followers are up.` };
    }
    if (kind === "interview") {
      bump({ media: 8, fame: 2, sent: rnd() < 0.75 ? 2 : -4 });
      logAct("Gave an interview.");
      if (rnd() < 0.15) playerBacklash("an interview answer", ri(15, 40));
      return { ok: true, msg: "The interview ran this week." };
    }
    if (kind === "statement") {
      const t = arg || "clarify";
      const crisp = hasStaff("publicist") || hasStaff("advisor");
      const good = rnd() < (crisp ? 0.78 : 0.5);
      if (t === "apologise") {
        bump({ sent: good ? 7 : -3, rep: good ? 3 : 0 });
        p.reg = p.reg;
        for (const id of p.contro) {
          const k = S().con[id];
          if (k && k.who === "you" && k.st !== "resolved") { k.apol.push(y); k.sev = Math.max(5, k.sev - (good ? 12 : 3)); }
        }
        logAct("Apologised publicly.");
        addArticle({ cat: "statement", who: [], head: `${state.first || "The newcomer"} issues a public apology`, sum: `The apology ${good ? "was specific and well received" : "was read as too general"}.`, st: "reported", tag: "you" });
        return { ok: true, msg: good ? "The apology helped. Not everything is fixed." : "The apology did not land well." };
      }
      if (t === "deny") {
        bump({ sent: rnd() < 0.45 ? 3 : -5, rep: 1 });
        logAct("Denied the story.");
        return { ok: true, msg: "You denied it. The story continues." };
      }
      if (t === "correct") {
        const win = rnd() < (hasStaff("lawyer") ? 0.7 : 0.4);
        if (win) bump({ sent: 4, rep: 2 });
        logAct("Asked for a correction.");
        return { ok: true, msg: win ? "The outlet published a correction." : "The outlet declined to correct it." };
      }
      bump({ sent: crisp ? 3 : 1, media: 4 });
      logAct("Issued a statement.");
      return { ok: true, msg: "Your statement is out." };
    }
    if (kind === "legal") {
      const cost = eraMoney(40000, y);
      if ((state.money || 0) < cost) return { ok: false, msg: `A lawyer needs ${money(cost)} up front.` };
      state.money -= cost;
      const win = rnd() < (hasStaff("lawyer") ? 0.55 : 0.25) + p.rep / 400;
      if (win) bump({ sent: 6, rep: 3 });
      logAct("Took legal action over a privacy claim.");
      addArticle({ cat: "leak", who: [], head: `${state.first || "The newcomer"} takes legal action over privacy`, sum: `The filing argues that images were taken in a private setting. ${win ? "The publisher has removed them." : "The publisher is contesting it."}`, st: "reported", tag: "you" });
      return { ok: true, msg: win ? "The publisher removed the material." : "The case is going ahead." };
    }
    if (kind === "laylow") {
      p.layLow = y;
      bump({ media: -12, sent: 2 });
      logAct("Stayed out of the press for a year.");
      return { ok: true, msg: "You kept a low profile. Fewer cameras, fewer stories." };
    }
    if (kind === "charity") {
      const cost = eraMoney(25000, y);
      if ((state.money || 0) < cost) return { ok: false, msg: `A proper charity appearance costs ${money(cost)}.` };
      state.money -= cost;
      bump({ sent: 5, rep: 4, fan: 3 });
      logAct("Made a charity appearance.");
      addArticle({ cat: "breaking", who: [], head: `${state.first || "The newcomer"} turns up for a charity event`, sum: `No cameras were invited. Two showed up anyway.`, re: { p: 70, n: 8 }, tag: "you" });
      return { ok: true, msg: "Good press, quietly earned." };
    }
    if (kind === "party") return hostParty();
    return { ok: false, msg: "Nothing happened." };
  }
  const dataFans = (pid) => {
    const p = P();
    if (!p.followers[pid]) p.followers[pid] = Math.round(rf(50, 400) * (1 + p.fame / 20));
  };

  // ---------------------------------------------------------------- paparazzi
  const PAP_KINDS = {
    restaurant: "outside a restaurant",
    airport: "at the airport",
    shopping: "while shopping",
    hotel: "outside your hotel",
    event: "at a public event",
    gym: "leaving the gym",
  };
  function papAction(id, choice) {
    const p = P();
    const e = p.paps.find((x) => x.id === id);
    if (!e || e.done) return { ok: false, msg: "That moment is over." };
    e.done = 1;
    e.choice = choice;
    if (choice === "pose") {
      bump({ media: 6, fame: 2, sent: 1 });
      followerGrowth({ fol: p.followers }, 3);
      return { ok: true, msg: "You posed. The photos ran everywhere." };
    }
    if (choice === "interview") {
      bump({ media: 9, fame: 3 });
      if (rnd() < 0.2) playerBacklash("a rushed doorstep interview", ri(10, 30));
      return { ok: true, msg: "You gave a few lines on the street. They were quoted out of context." };
    }
    if (choice === "ignore") {
      bump({ media: 3, sent: -1 });
      return { ok: true, msg: "You walked past. The photos ran anyway." };
    }
    if (choice === "privacy") {
      bump({ sent: 2, rep: 1 });
      p.layLow = yearNow();
      return { ok: true, msg: "You asked for privacy. Most outlets respected it." };
    }
    if (choice === "statement") {
      bump({ media: 5, sent: 1 });
      if (rnd() < 0.3 + (hasStaff("publicist") ? 0.25 : 0)) bump({ sent: 3 });
      return { ok: true, msg: "Your team put out a short statement." };
    }
    if (choice === "legal") return playerAction("legal");
    return { ok: false, msg: "Nothing happened." };
  }

  // ---------------------------------------------------------------- agencias de fotos
  const photoOffers = () => (P().offers = P().offers || []);
  function rollPhotoOffers(y) {
    const p = P();
    if (p.fame < 28) return;
    if (photoOffers().filter((o) => !o.done).length >= 2) return;
    if (rnd() > 0.42) return;
    const ag = pick(agenciesNow(y));
    if (!ag) return;
    const amt = Math.round(eraMoney(1500, y) * (1 + p.fame / 8) * rf(0.5, 2.4));
    photoOffers().unshift({
      id: "o" + (new Date().getTime() % 1e7), y, ag: ag.id, amt, done: 0,
      story: pick(["pictures from a private dinner", "a set taken on holiday", "candid photos from a night out", "exclusive pictures from a family event"]),
    });
    p.offers = photoOffers().slice(0, 5);
  }
  function photoDeal(id, sell) {
    const p = P();
    const o = photoOffers().find((x) => x.id === id);
    if (!o || o.done) return { ok: false, msg: "That offer expired." };
    o.done = 1;
    const ag = AGENCIES.find((a) => a.id === o.ag) || AGENCIES[0];
    if (!sell) {
      bump({ sent: 2, media: -2 });
      logAct(`Turned down an exclusive from ${ag.n}.`);
      return { ok: true, msg: `${ag.n} went away empty-handed.` };
    }
    state.money = (state.money || 0) + o.amt;
    bump({ media: 9, fame: 2, sent: p.fame > 55 ? -3 : -1 });
    logAct(`Sold an exclusive to ${ag.n} for ${money(o.amt)}.`);
    addArticle({ cat: "paparazzi", who: [], head: `${ag.n} runs an exclusive set of ${state.first || "a public figure"}`, sum: `The agency paid for ${o.story} and sold the rights to ${pick(outletsNow(yearNow()).map((x) => x.n))} within hours.`, re: { p: 40, n: 30 }, tag: "you" });
    return { ok: true, msg: `${ag.n} paid ${money(o.amt)}. The pictures are everywhere.` };
  }
  function paidShoot() {
    const p = P();
    const y = yearNow();
    const cost = eraMoney(30000, y);
    if ((state.money || 0) < cost) return { ok: false, msg: `A controlled shoot costs ${money(cost)}.` };
    if (!agenciesNow(y).length) return { ok: false, msg: "No photo agencies exist yet." };
    state.money -= cost;
    bump({ media: 6, sent: 2, infl: 2 });
    logAct("Paid for a controlled photo session.");
    addArticle({ cat: "paparazzi", who: [], head: `${state.first || "A public figure"} releases careful photos on their own terms`, sum: `A licensed shoot, approved captions and a single outlet. The pictures are flattering, which some readers found boring.`, re: { p: 55, n: 12 }, tag: "you" });
    return { ok: true, msg: "The photos ran with your captions." };
  }

  // ---------------------------------------------------------------- invitaciones
  const EVENT_TYPES = [
    { id: "gala", n: "Charity gala", fame: 25, cost: 0, icon: "1f942", gain: { rep: 4, sent: 3, infl: 2 } },
    { id: "premiere", n: "Film premiere", fame: 30, cost: 0, icon: "1f3ac", gain: { media: 6, fame: 2 } },
    { id: "afterparty", n: "Award show afterparty", fame: 45, cost: 0, icon: "1f389", gain: { infl: 4, media: 5 } },
    { id: "fashion", n: "Fashion week party", fame: 35, cost: 0, icon: "1f457", gain: { infl: 3, media: 4 } },
    { id: "mansion", n: "Private mansion party", fame: 55, cost: 0, icon: "1f3e0", gain: { infl: 5, media: 4 } },
    { id: "yacht", n: "Yacht gathering", fame: 60, cost: eraMoney(20000, 2026), icon: "1f6a2", gain: { infl: 4, rep: 2 } },
    { id: "launch", n: "Product launch", fame: 30, cost: 0, icon: "1f4e6", gain: { sponsor: 4, media: 3 } },
    { id: "label", n: "Music industry night", fame: 40, cost: 0, icon: "1f3b5", gain: { infl: 3, media: 3 } },
    { id: "dinner", n: "Exclusive dinner", fame: 50, cost: 0, icon: "1f37d", gain: { infl: 3, rep: 3 } },
  ];
  function rollInvites(y) {
    const p = P();
    if (p.fame < 20) return;
    if (p.invites.filter((i) => !i.done).length >= 3) return;
    if (rnd() > 0.55) return;
    const opts = EVENT_TYPES.filter((e) => p.fame >= e.fame);
    if (!opts.length) return;
    const ev = pick(opts);
    const host = pick(people().filter((c) => c.fame > 35 && (!ev.id || true)));
    p.invites.unshift({ id: "i" + (new Date().getTime() % 1e7), y, ev: ev.id, host: host ? host.id : "", done: 0 });
    p.invites = p.invites.slice(0, 6);
  }
  function attendInvite(id) {
    const p = P();
    const inv = p.invites.find((i) => i.id === id);
    if (!inv || inv.done) return { ok: false, msg: "That invitation expired." };
    inv.done = 1;
    const ev = EVENT_TYPES.find((e) => e.id === inv.ev) || EVENT_TYPES[0];
    if (ev.cost && (state.money || 0) < ev.cost) return { ok: false, msg: `That one costs ${money(ev.cost)}.` };
    if (ev.cost) state.money -= ev.cost;
    for (const k of Object.keys(ev.gain)) p[k] = cl((p[k] || 0) + ev.gain[k]);
    p.act.last = yearNow();
    // conocer a gente
    const host = celeb(inv.host);
    if (host) {
      p.known = p.known || {};
      p.known[host.id] = (p.known[host.id] || 0) + ri(1, 3);
      nudge(host, "media", 2);
    }
    if (rnd() < 0.18) {
      makeViral({ id: "you" }, "party", `You are photographed at ${ev.n.toLowerCase()}`, `The picture appeared next to far bigger names, which is the point.`);
    }
    if (rnd() < 0.1 && p.fame > 40) playerBacklash(`behaviour at a ${ev.n.toLowerCase()}`, ri(10, 30));
    logAct(`Attended ${ev.n}.`);
    return { ok: true, msg: `${ev.n} done. ${host ? "You spoke with " + nameOf(host) + "." : ""}` };
  }
  function hostParty() {
    const p = P();
    const y = yearNow();
    const cost = eraMoney(150000, y);
    if ((state.money || 0) < cost) return { ok: false, msg: `A party worth the invitation list costs ${money(cost)}.` };
    state.money -= cost;
    const guests = people().filter((c) => c.fame > 30 && c.fame < p.fame + 50).slice(0, 5);
    for (const g of guests) { p.known = p.known || {}; p.known[g.id] = (p.known[g.id] || 0) + ri(1, 2); }
    bump({ infl: 8, media: 6, rep: 2, fame: 3 });
    addArticle({ cat: "paparazzi", who: [], head: `Inside ${state.first || "a newcomer"}'s private party`, sum: `The guest list included ${guests.map(nameOf).slice(0, 3).join(", ") || "mostly unknowns"}. Nobody posted from inside.`, tag: "you" });
    logAct("Hosted a private party.");
    return { ok: true, msg: "The party happened. The right people came." };
  }

  // ---------------------------------------------------------------- tratar con famosos
  function knownWith(c) {
    const p = P();
    return (p.known && p.known[c.id]) || 0;
  }
  function meetCeleb(c, kind) {
    if (!c || c.dead) return { ok: false, msg: "They are not around." };
    const p = P();
    const social = typeof FL_SOCIAL !== "undefined" && FL_SOCIAL.stats ? FL_SOCIAL.stats().rep.soc : 30;
    const pull = p.fame * 0.5 + p.infl * 0.3 + social * 0.2;
    if (kind === "photo") {
      if (rnd() < 0.25 + pull / 200) { bump({ media: 1, fan: 1 }); return { ok: true, msg: `${nameOf(c)} stopped for the photo.` }; }
      return { ok: false, msg: `${nameOf(c)}'s security waved you off.` };
    }
    if (kind === "talk") {
      const ok = rnd() < 0.2 + pull / 160;
      if (ok) {
        p.known = p.known || {};
        p.known[c.id] = (p.known[c.id] || 0) + 1;
        bump({ infl: 2, media: 1 });
        return { ok: true, msg: `${nameOf(c)} talked to you for a minute and took your name.` };
      }
      return { ok: false, msg: `${nameOf(c)} was polite and gone in ten seconds.` };
    }
    if (kind === "business") {
      const need = 50;
      if (knownWith(c) < 2 && p.fame < 50) return { ok: false, msg: "Their people will not take a meeting from a stranger." };
      const cost = eraMoney(75000, yearNow());
      if ((state.money || 0) < cost) return { ok: false, msg: `A serious proposal needs ${money(cost)} behind it.` };
      if (rnd() < 0.5 + p.infl / 200) {
        state.money -= cost;
        nudge(c, "wealth", 0);
        c.biz.push({ n: `${state.first || "Your"} venture`, y: yearNow(), share: ri(5, 25) });
        p.deals.push({ with: c.id, y: yearNow(), kind: "business" });
        bump({ rep: 4, infl: 5 });
        return { ok: true, msg: `${nameOf(c)} came in on the deal.` };
      }
      return { ok: false, msg: "They passed on it." };
    }
    if (kind === "endorse") {
      if (p.fame < 40) return { ok: false, msg: "They endorse people with a bigger audience." };
      if (rnd() < 0.45) {
        const v = Math.round(p.fame * 12000 * rf(1, 3));
        state.money = (state.money || 0) + v;
        p.deals.push({ with: c.id, y: yearNow(), kind: "endorse", v });
        bump({ sponsor: 5, rep: 2 });
        return { ok: true, msg: `${nameOf(c)} will front your brand for ${money(v)}.` };
      }
      return { ok: false, msg: "Not this year." };
    }
    if (kind === "invite") {
      if (knownWith(c) < 1 && p.fame < 30) return { ok: false, msg: "You do not know them well enough to invite them." };
      if (rnd() < 0.5) {
        bump({ infl: 3, fame: 1 });
        p.deals.push({ with: c.id, y: yearNow(), kind: "guest" });
        return { ok: true, msg: `${nameOf(c)} said yes to your event.` };
      }
      return { ok: false, msg: `${nameOf(c)} is booked that week.` };
    }
    return { ok: false, msg: "Nothing happened." };
  }
  // ---------------------------------------------------------------- interfaz
  const BACK_ = (fn) => {
    if (typeof sBack === "undefined" || !sBack) return;
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "";
    sBack.onclick = fn;
  };
  function show(title, backFn, html) {
    if (typeof sTitle === "undefined" || !sList) return null;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub) sSub.style.display = "none";
    BACK_(backFn);
    sList.innerHTML = html;
    try { screen.classList.add("open"); } catch (e) { /* sin shell */ }
    return sList;
  }
  // tu cara en las pantallas: el canvas se cambia por el retrato real despues de pintar la lista
  const myName = () => [state.first, state.last].filter(Boolean).join(" ") || "You";
  const ME = '<canvas class="face cw-me"></canvas>';
  function paintMe() {
    if (typeof npcFace !== "function" || !sList) return;
    sList.querySelectorAll("canvas.cw-me").forEach((cv) => {
      try { cv.replaceWith(npcFace(state.look, PG(), state.age, "happy", "face")); } catch (e) { /* sin cara */ }
    });
  }
  const ROW = (attr, val, icon, title, sub) => `<div class="row" data-${attr}="${esc(val)}"><img src="${ICON(icon)}"><div class="t"><b>${title}</b><span>${sub}</span></div>${CHEV()}</div>`;
  const SEC = (t) => `<div class="sec">${t}</div>`;
  const EMPTY = (t, s) => `<div class="row sm dis"><div class="t"><b>${t}</b><span>${s || ""}</span></div></div>`;
  const bar = (label, v) => `<div class="row sm"><div class="t"><b>${label}: ${Math.round(v)}</b><span>${v > 75 ? "Very high" : v > 55 ? "High" : v > 35 ? "Moderate" : v > 20 ? "Low" : "Very low"}</span></div></div>`;
  const bind = (sel, fn) => sList.querySelectorAll(sel).forEach((r) => (r.onclick = () => fn(r.dataset)));

  const mount = () => {
    if (typeof sList === "undefined" || !sList || typeof screen === "undefined") return false;
    return true;
  };

  function open() {
    if (!mount()) return setTimeout(open, 150);
    const s = S();
    const y = yearNow();
    if (!Object.keys(s.p).length) populate(y);
    const p = P();
    syncCareer();
    if (!p.ind) {
      const gi = guessIndustry();
      if (gi) {
        p.ind = gi;
        if (!p.prof) p.prof = gi === "sport" ? playerSportJob() || pick(indOf(gi).profs) : pick(indOf(gi).profs);
      }
    }
    const top = s.news.slice(0, 4);
    const paps = p.paps.filter((e) => !e.done);
    const invs = p.invites.filter((i) => !i.done);
    const html =
      SEC("Public image") +
      `<div class="row sm">${ME}<div class="t"><b>${esc(myName())}</b><span>${p.ind ? esc(p.prof) + " · " + esc(IND_NAME[p.ind]) : "Not in the industry yet"}</span></div></div>` +
      `<div class="row sm"><img src="${ICON("1f31f")}"><div class="t"><b>Fame ${Math.round(p.fame)}</b><span>${p.fame > 80 ? "Household name" : p.fame > 55 ? "Well known" : p.fame > 30 ? "Recognisable" : p.fame > 10 ? "Local name" : "Nobody yet"}${p.ind ? " · " + esc(p.prof) : ""}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Sentiment ${Math.round(p.sent)} · Industry respect ${Math.round(p.rep)}</b><span>Fan loyalty ${Math.round(p.fan)} · Media attention ${Math.round(p.media)} · Sponsor confidence ${Math.round(p.sponsor)}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>${fmt(Object.values(p.followers).reduce((a, b) => a + b, 0))} followers</b><span>${platformsNow(y).filter((x) => !["print", "broadcast"].includes(x.kind)).map((x) => x.n).join(" · ") || "No social platforms in this era"}</span></div></div>` +
      (paps.length ? SEC("Paparazzi") + paps.map((e) => ROW("pp", e.id, "1f4f8", "You have been spotted " + (PAP_KINDS[e.k] || "in public"), "Decide how to handle it")).join("") : "") +
      (invs.length ? SEC("Invitations") + invs.slice(0, 3).map((i) => ROW("iv", i.id, "1f48c", (EVENT_TYPES.find((e) => e.id === i.ev) || {}).n || "Event", (celeb(i.host) ? "Hosted by " + nameOf(celeb(i.host)) : "You are on the list"))).join("") : "") +
      SEC("The industry") +
      ROW("nav", "news", "1f4f0", "Entertainment news", `${s.news.length} stories archived · ${outletsNow(y).length} outlets publishing`) +
      ROW("nav", "stars", "1f31f", "Celebrities", `${people().length} famous people · ${people().filter((c) => !c.retired).length} active`) +
      ROW("nav", "real", "1f464", "Real stars (facts only)", `${realByYear(y).length} real people active in ${y} · no simulated stories`) +
      ROW("nav", "rum", "1f5e3", "Rumours", `${Object.keys(s.rum).length} open or recent`) +
      ROW("nav", "scandal", "1f525", "Controversies", `${tallyContro()} tracked, ${tallyContro("substantiated")} substantiated`) +
      ROW("nav", "feud", "26a1", "Feuds and diss tracks", `${Object.keys(s.feud).length} rivalries`) +
      ROW("nav", "awards", "1f3c6", "Awards and red carpet", `${s.awards.length} ceremonies recorded`) +
      ROW("nav", "party", "1f389", "Parties and galas", `${invs.length} invitation${invs.length === 1 ? "" : "s"} waiting`) +
      ROW("nav", "photos", "1f4f7", "Paparazzi and photo agencies", `${photoOffers().filter((o) => !o.done).length} offers · ${agenciesNow(y).length} agencies working`) +
      (p.ind ? ROW("nav", "career", "1f4c8", "My career", `${esc(p.prof)} · fame ${Math.round(p.fame)}`) : ROW("nav", "career", "1f4c8", "Go into show business", "Music, film, sport, fashion, creators and more")) +
      ROW("nav", "pr", "1f4e3", "Press office", `${Object.keys(STAFF).filter((k) => p.staff[k]).length} staff hired · statements, apologies, lawyers`) +
      SEC("Front page") +
      (top.length ? top.map((a) => ROW("nw", a.id, "1f4f0", esc(a.head), `${esc(outletOf(a.out).n)} · ${a.y} · ${CAT_NAME[a.cat] || a.cat}`)).join("") : EMPTY("No news yet", "Advance a year and the industry starts moving"));
    show("CELEBRITY WORLD", () => screen.classList.remove("open"), html);
    paintMe();
    bind("[data-nav]", (d) => nav(d.nav));
    bind("[data-pp]", (d) => papScreen(d.pp));
    bind("[data-iv]", (d) => inviteScreen(d.iv));
    bind("[data-nw]", (d) => articleScreen(d.nw));
    if (typeof play === "function") play("choice");
  }

  function nav(to) {
    if (to === "news") return newsScreen();
    if (to === "stars") return starsScreen();
    if (to === "real") return realScreen();
    if (to === "rum") return rumourScreen();
    if (to === "scandal") return controScreen();
    if (to === "feud") return feudScreen();
    if (to === "awards") return awardsScreen();
    if (to === "party") return partyScreen();
    if (to === "photos") return photoScreen();
    if (to === "career") return careerScreen();
    if (to === "pr") return prScreen();
    open();
  }
  const tallyContro = (st) => Object.keys(S().con).map((k) => S().con[k]).filter((k) => !st || k.st === st).length;

  // ---------------------------------------------------------------- prensa
  function newsScreen(cat) {
    const s = S();
    const y = yearNow();
    const list = s.news.filter((a) => !cat || a.cat === cat).slice(0, 30);
    const cats = NEWS_CATS.filter((c) => s.news.some((a) => a.cat === c[0])).slice(0, 10);
    const html =
      SEC(cat ? CAT_NAME[cat] || cat : "All coverage") +
      (list.length
        ? list.map((a) => ROW("nw", a.id, "1f4f0", esc(a.head), `${esc(outletOf(a.out).n)} · ${a.y} · ${CAT_NAME[a.cat] || a.cat}${a.st !== "reported" ? " · " + (STATUS_NAME[a.st] || a.st) : ""}`)).join("")
        : EMPTY("Nothing filed yet", "This category is empty for now")) +
      SEC("Browse") +
      ROW("ncat", "all", "1f5c2", "Everything", `${s.news.length} stories in the archive`) +
      cats.map((c) => ROW("ncat", c[0], "1f4f0", c[1], `${s.news.filter((a) => a.cat === c[0]).length} stories`)).join("") +
      SEC("Outlets") +
      outletsNow(y).slice(-8).map((o) => `<div class="row sm"><div class="t"><b>${esc(o.n)}</b><span>${o.c} · since ${o.since} · reputation ${o.rep} · ${o.tone}</span></div></div>`).join("");
    show("NEWS", open, html);
    bind("[data-nw]", (d) => articleScreen(d.nw));
    bind("[data-ncat]", (d) => (d.ncat === "all" ? newsScreen() : newsScreen(d.ncat)));
  }

  function articleScreen(id) {
    const a = article(id);
    if (!a) return newsScreen();
    const o = outletOf(a.out);
    const who = a.who.map(celeb).filter(Boolean);
    const related = S().news.filter((x) => x.id !== a.id && (x.cat === a.cat || x.who.some((w) => a.who.includes(w)))).slice(0, 4);
    const html =
      `<div class="row sm"><img src="${ICON("1f4f0")}"><div class="t"><b>${esc(o.n)}</b><span>${esc(CAT_NAME[a.cat] || a.cat)} · ${a.y} · ${esc(o.c)} · published ${esc(o.freq)}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>${esc(a.head)}</b><span>${esc(a.sum)}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Verification: ${esc(STATUS_NAME[a.st] || a.st)}</b><span>${a.st === "reported" ? "Reported by the outlet. Not independently confirmed." : a.st === "substantiated" ? "The outlet says it reviewed the evidence." : a.st === "debunked" ? "The claim did not hold up." : "The outlet stands by the reporting."}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Public reaction</b><span>${a.re.p}% positive · ${a.re.n}% negative · ${fmt(a.v)} views and shares</span></div></div>` +
      (who.length ? SEC("People involved") + who.map((c) => ROW("cw", c.id, "1f31f", esc(nameOf(c)), `${esc(c.prof)} · ${esc(IND_NAME[c.ind])} · ${esc(c.nat)}`)).join("") : "") +
      (related.length ? SEC("Related coverage") + related.map((r) => ROW("nw", r.id, "1f4f0", esc(r.head), `${esc(outletOf(r.out).n)} · ${r.y}`)).join("") : "");
    show("STORY", () => newsScreen(a.cat), html);
    bind("[data-nw]", (d) => articleScreen(d.nw));
    bind("[data-cw]", (d) => starScreen(d.cw));
  }

  // ---------------------------------------------------------------- famosos
  function starsScreen(ind) {
    const y = yearNow();
    const list = (ind ? people().filter((c) => c.ind === ind) : people()).slice().sort((a, b) => b.fame - a.fame).slice(0, 40);
    const html =
      SEC(ind ? IND_NAME[ind] : "Most famous right now") +
      list.map((c) => ROW("cs", c.id, "1f31f", `${esc(nameOf(c))}${c.retired ? " <em>(retired)</em>" : ""}`, `${esc(c.prof)} · ${ageOf(c)} · ${esc(c.nat)} · fame ${fameOf(c)}${c.rel && c.rel.st !== "single" ? " · " + esc(relText(c)) : ""}`)).join("") +
      SEC("By industry") +
      INDS.filter((i) => i.since <= y).map((i) => ROW("cind", i.id, i.icon, i.n, `${people().filter((c) => c.ind === i.id).length} names`)).join("") +
      (ind ? ROW("cind", "all", "1f30d", "Everyone", `${people().length} famous people`) : "");
    show("CELEBRITIES", open, html);
    bind("[data-cs]", (d) => starScreen(d.cs));
    bind("[data-cind]", (d) => (d.cind === "all" ? starsScreen() : starsScreen(d.cind)));
  }

  function starScreen(id) {
    const c = celeb(id);
    if (!c) return starsScreen();
    const y = yearNow();
    const fan = fansOf(c);
    const html =
      `<div class="row sm"><img src="${ICON("1f31f")}"><div class="t"><b>${esc(nameOf(c))}${c.stage ? " <em>(" + esc(c.first + " " + c.last) + ")</em>" : ""}</b><span>${esc(c.prof)} · ${ageOf(c)} · ${esc(c.nat)} · lives in ${esc(c.loc)}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Fame ${fameOf(c)} · Sentiment ${Math.round(c.sent)} · Industry respect ${Math.round(c.rep)}</b><span>Image: ${esc(c.image)} · ${esc(c.traits.join(", "))}${c.retired ? " · retired " + c.retired : ""}${c.dead ? " · died " + c.dead : ""}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Net worth ${money(c.wealth)}</b><span>Reported income ${money(c.income)} a year · media attention ${Math.round(c.media)} · sponsor confidence ${Math.round(c.sponsor)}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>${fmt(followersOf(c))} followers</b><span>${Object.keys(c.fol).map((k) => PLATFORM_NAME[k] + " " + fmt(c.fol[k])).join(" · ") || "No accounts in this era"}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Relationships</b><span>${esc(relText(c))}${c.friends.length ? " · friends with " + c.friends.map((f) => nameOf(celeb(f))).slice(0, 3).join(", ") : ""}${c.enemies.length ? " · rivals: " + c.enemies.map((f) => nameOf(celeb(f))).slice(0, 3).join(", ") : ""}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Fame by region</b><span>${REGIONS.map(([r, n]) => n.split(" ")[0] + " " + Math.round(c.rf[r] || 0)).join(" · ")}</span></div></div>` +
      SEC("Career") +
      (c.career.length ? c.career.slice(0, 6).map((e) => `<div class="row sm"><div class="t"><b>${e.y}</b><span>${esc(e.t)}</span></div></div>`).join("") : EMPTY("No record", "")) +
      (c.awards.length ? SEC("Awards") + c.awards.slice(0, 4).map((a) => `<div class="row sm"><div class="t"><b>${a.y} ${esc(a.n)}</b><span>Winner</span></div></div>`).join("") : "") +
      (c.noms.length ? SEC("Nominations") + c.noms.slice(0, 3).map((a) => `<div class="row sm"><div class="t"><b>${a.y} ${esc(a.n)}</b><span>Nominated</span></div></div>`).join("") : "") +
      (c.sponsors.length ? SEC("Sponsorships") + c.sponsors.map((s) => `<div class="row sm"><div class="t"><b>${esc(s.b)}</b><span>${s.on ? "Active" : "Ended"} · since ${s.y} · ${money(s.v)}</span></div></div>`).join("") : "") +
      (c.biz.length ? SEC("Business") + c.biz.map((b) => `<div class="row sm"><div class="t"><b>${esc(b.n)}</b><span>${b.share}% stake · since ${b.y}</span></div></div>`).join("") : "") +
      (c.props.length ? SEC("Properties") + c.props.map((b) => `<div class="row sm"><div class="t"><b>${esc(b.n)}</b><span>${b.v ? money(b.v) : ""} · ${b.y}</span></div></div>`).join("") : "") +
      (fan
        ? SEC("Fanbase") +
          `<div class="row sm"><div class="t"><b>${esc(fan.name)}</b><span>${fmt(fan.size)} members · reputation ${fan.rep} · engagement ${fan.engagement}%</span></div></div>` +
          `<div class="row sm"><div class="t"><b>${fan.young}% under 25</b><span>Merchandise demand ${fan.merch}/100 · ${fan.events} fan events a year · ${esc(fan.mood)}</span></div></div>`
        : "") +
      (c.contro.length ? SEC("Controversies") + c.contro.slice(0, 4).map((k) => { const kk = S().con[k]; return kk ? `<div class="row sm"><div class="t"><b>${kk.y} ${esc(cap(kk.kind))}</b><span>${esc(STATUS_NAME[kk.st] || kk.st)} · severity ${kk.sev}</span></div></div>` : ""; }).join("") : "") +
      (c.mediaH.length ? SEC("Press history") + c.mediaH.slice(0, 5).map((aid) => { const a = article(aid); return a ? ROW("nw", a.id, "1f4f0", esc(a.head), `${esc(outletOf(a.out).n)} · ${a.y}`) : ""; }).join("") : "") +
      SEC("Approach") +
      ROW("sa", "photo", "1f4f8", "Ask for a photo", c.fame > 70 ? "Their security decides" : "Worth a try") +
      ROW("sa", "talk", "1f5e8", "Introduce yourself", "A short conversation") +
      ROW("sa", "business", "1f4bc", "Propose a business deal", "Needs some standing") +
      ROW("sa", "endorse", "1f4b0", "Ask them to front your brand", "For established players only") +
      ROW("sa", "invite", "1f48c", "Invite them to your event", "Fame and contacts help");
    show(nameOf(c).toUpperCase(), () => starsScreen(c.ind), html);
    bind("[data-sa]", (d) => {
      const r = meetCeleb(c, d.sa);
      notice("Celebrity", r.msg, null, r.ok);
      starScreen(c.id);
    });
    bind("[data-nw]", (d) => articleScreen(d.nw));
  }
  function fansOf(c) {
    const s = S();
    s.fanbase = s.fanbase || {};
    if (s.fanbase[c.id]) return s.fanbase[c.id];
    if (c.fame < 20) return null;
    const fb = {
      id: c.id, name: pick(["the ", ""]) + nameOf(c).split(" ")[0] + pick([" Army", " Nation", " Society", " Club", " Fam"]),
      size: Math.round(followersOf(c) * rf(0.05, 0.4) + c.fame * 1000), rep: cl(ri(20, 85)), engagement: ri(2, 18),
      young: ri(25, 70), merch: ri(10, 90), events: ri(0, 12),
      mood: pick(["loyal through scandals", "quick to turn", "protective of the artist", "split on everything", "mostly quiet"]),
    };
    s.fanbase[c.id] = fb;
    return fb;
  }
  // ---------------------------------------------------------------- rumores
  function rumourScreen() {
    const s = S();
    const list = toArr(s.rum).slice(-40).reverse();
    const html =
      SEC("Rumour mill") +
      (list.length
        ? list.map((r) => ROW("rm", r.id, "1f5e3", esc(r.txt), `${esc(outletOf(r.out).n)} · since ${r.y} · ${esc(RUMOUR_OUT_NAME[r.st] || r.st)}`)).join("")
        : EMPTY("Quiet week", "Rumours start when people are seen together")) +
      SEC("Open questions") +
      list.filter((r) => r.st === "unverified" || r.st === "ongoing").slice(0, 5).map((r) => `<div class="row sm"><div class="t"><b>${esc(r.txt)}</b><span>Nobody has confirmed this. It may never be confirmed.</span></div></div>`).join("");
    show("RUMOURS", open, html);
    bind("[data-rm]", (d) => rumourDetail(d.rm));
  }
  function rumourDetail(id) {
    const r = rumor(id);
    if (!r) return rumourScreen();
    const who = r.who.map(celeb).filter(Boolean);
    const html =
      `<div class="row sm"><div class="t"><b>${esc(r.txt)}</b><span>First reported by ${esc(outletOf(r.out).n)} in ${r.y}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Status: ${esc(RUMOUR_OUT_NAME[r.st] || r.st)}</b><span>${r.st === "unverified" ? "No evidence has been published." : r.st === "ongoing" ? "Still developing." : "The parties or outlets have responded."}</span></div></div>` +
      (who.length ? SEC("Involved") + who.map((c) => ROW("cw", c.id, "1f31f", esc(nameOf(c)), `${esc(c.prof)} · fame ${fameOf(c)}`)).join("") : "") +
      SEC("Related stories") +
      (S().news.filter((a) => a.who.some((w) => r.who.includes(w))).slice(0, 4).map((a) => ROW("nw", a.id, "1f4f0", esc(a.head), `${esc(outletOf(a.out).n)} · ${a.y}`)).join("") || EMPTY("Nothing else", ""));
    show("RUMOUR", rumourScreen, html);
    bind("[data-cw]", (d) => starScreen(d.cw));
    bind("[data-nw]", (d) => articleScreen(d.nw));
  }

  // ---------------------------------------------------------------- controversias
  function controScreen() {
    const s = S();
    const list = toArr(s.con).slice(-40).reverse();
    const mine = list.filter((k) => k.who === "you");
    const html =
      SEC("Your own record") +
      (mine.length
        ? mine.map((k) => ROW("kn", k.id, "1f525", esc(cap(k.kind)), `${esc(STATUS_NAME[k.st] || k.st)} · since ${k.y} · severity ${k.sev}`)).join("")
        : EMPTY("Nothing on you", "Keep it that way")) +
      SEC("Industry controversies") +
      (list.length
        ? list.map((k) => ROW("kn", k.id, "1f525", `${esc(nameOf(celeb(k.who)) || "A public figure")}: ${esc(cap(k.kind))}`, `${esc(STATUS_NAME[k.st] || k.st)} · ${k.y} · credibility ${k.cred}`)).join("")
        : EMPTY("No open stories", "")) +
      SEC("How to read this") +
      `<div class="row sm"><div class="t"><b>An allegation is not a fact</b><span>Statuses move from unverified to allegation, investigating, substantiated or debunked. The game never treats a rumour as proof.</span></div></div>`;
    show("CONTROVERSIES", open, html);
    bind("[data-kn]", (d) => controDetail(d.kn));
  }
  function controDetail(id) {
    const k = S().con[id];
    if (!k) return controScreen();
    const c = k.who === "you" ? null : celeb(k.who);
    const html =
      `<div class="row sm"><div class="t"><b>${esc(cap(k.kind))}</b><span>${c ? esc(nameOf(c)) : "You"} · first reported ${k.y}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Status: ${esc(STATUS_NAME[k.st] || k.st)}</b><span>Severity ${k.sev} · credibility of the claims ${k.cred}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Consequences so far</b><span>${k.dmg ? "Reputation and partnerships took a measurable hit." : k.st === "debunked" ? "The claim collapsed and the figure regained some ground." : "Nothing confirmed yet. Sponsors are watching."}</span></div></div>` +
      (k.brands.length ? `<div class="row sm"><div class="t"><b>Partnerships ended</b><span>${esc(k.brands.join(", "))}</span></div></div>` : "") +
      (k.apol.length ? `<div class="row sm"><div class="t"><b>Public apologies</b><span>${k.apol.join(", ")}</span></div></div>` : "") +
      (k.who === "you" ? SEC("Respond") + ROW("ka", "apologise", "1f64f", "Apologise publicly", "Specific apologies work better than broad ones") + ROW("ka", "deny", "1f6ab", "Deny the story", "Risky if the story is true") + ROW("ka", "correct", "1f4dd", "Ask for a correction", "A lawyer helps") + ROW("ka", "legal", "2696", "Take legal action", "Costs money, may work") : "") +
      (c ? SEC("Their side") + ROW("cw", c.id, "1f31f", esc(nameOf(c)), "Open their profile") : "");
    show("STORY FILE", controScreen, html);
    bind("[data-ka]", (d) => {
      const r = d.ka === "legal" ? playerAction("legal") : playerAction("statement", d.ka);
      notice("Press", r.msg, null, r.ok);
      controDetail(id);
    });
    bind("[data-cw]", (d) => starScreen(d.cw));
  }

  // ---------------------------------------------------------------- peleas
  function feudScreen() {
    const s = S();
    const list = toArr(s.feud).reverse();
    const html =
      SEC("Rivalries") +
      (list.length
        ? list.map((f) => {
            const a = celeb(f.a), b = celeb(f.b);
            const art = f.diss.length ? f.diss[f.diss.length - 1] : null;
            return ROW("fd", f.id, "26a1", `${esc(nameOf(a))} vs ${esc(nameOf(b))}`, `${esc(f.cause)} · heat ${f.heat} · ${f.st === "reconciled" ? "reconciled" : f.st === "quiet" ? "gone quiet" : "still open"}${art ? " · last track: " + esc(art.title) : ""}`);
          }).join("")
        : EMPTY("No feuds on file", "They start with a comment, a contract or a chart week")) +
      SEC("Diss tracks") +
      (list.filter((f) => f.diss.length).length
        ? list.filter((f) => f.diss.length).map((f) => f.diss.map((t) => `<div class="row sm"><div class="t"><b>"${esc(t.title)}" — ${esc(nameOf(celeb(t.by)))}</b><span>${t.y} · ${fmt(t.views)} streams · ${esc(t.react)} · rival ${t.resp === "answer" ? "answered" : "did not answer"}</span></div></div>`).join("")).join("")
        : EMPTY("No tracks released", "Only music rivalries produce them"));
    show("FEUDS", open, html);
    bind("[data-fd]", (d) => feudDetail(d.fd));
  }
  function feudDetail(id) {
    const f = feud(id);
    if (!f) return feudScreen();
    const a = celeb(f.a), b = celeb(f.b);
    const html =
      `<div class="row sm"><img src="${ICON("26a1")}"><div class="t"><b>${esc(nameOf(a))} and ${esc(nameOf(b))}</b><span>Started ${f.y} over ${esc(f.cause)} · heat ${f.heat}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>State: ${esc(f.st)}</b><span>${esc(f.out || "No resolution yet. Both sides are still working.")}</span></div></div>` +
      (f.diss.length ? SEC("Tracks") + f.diss.map((t) => `<div class="row sm"><div class="t"><b>"${esc(t.title)}" (${t.y})</b><span>${fmt(t.views)} streams · ${esc(t.react)}</span></div></div>`).join("") : "") +
      SEC("People") + ROW("cw", a.id, "1f31f", esc(nameOf(a)), esc(a.prof)) + ROW("cw", b.id, "1f31f", esc(nameOf(b)), esc(b.prof)) +
      SEC("Coverage") +
      (S().news.filter((n) => n.who.includes(a.id) && n.who.includes(b.id)).slice(0, 5).map((n) => ROW("nw", n.id, "1f4f0", esc(n.head), `${esc(outletOf(n.out).n)} · ${n.y}`)).join("") || EMPTY("No stories yet", ""));
    show("FEUD", feudScreen, html);
    bind("[data-cw]", (d) => starScreen(d.cw));
    bind("[data-nw]", (d) => articleScreen(d.nw));
  }

  // ---------------------------------------------------------------- premios
  function awardsScreen() {
    const s = S();
    const y = yearNow();
    const p = P();
    syncCareer();
    const html =
      SEC("Awards season") +
      awardsNow(y).slice(0, 10).map((a) => {
        const last = s.awards.find((r) => r.a === a.id);
        const w = last ? celeb(last.win) : null;
        return `<div class="row sm"><img src="${ICON("1f3c6")}"><div class="t"><b>${esc(cap(a.n))}</b><span>Since ${a.since} · ${esc(IND_NAME[a.ind])} · ${esc(REGION_NAME[a.region])}${w ? " · last winner: " + esc(nameOf(w)) : ""}</span></div></div>`;
      }).join("") +
      SEC("Recent ceremonies") +
      (s.awards.length ? s.awards.slice(0, 12).map((r) => ROW("aw", r.art, "1f3c6", `${r.y} ${esc(cap(r.n))}`, `Won by ${esc(nameOf(celeb(r.win)))} · ${esc(nameOf(celeb(r.snub)))} was the favourite`)).join("") : EMPTY("No ceremonies yet", "They start running once the industry has names")) +
      SEC("You") +
      `<div class="row sm">${ME}<div class="t"><b>${esc(myName())}</b><span>${p.ind ? esc(p.prof) + " · fame " + Math.round(p.fame) + " · " + p.wins.length + " win" + (p.wins.length === 1 ? "" : "s") : "Pick a career first"}</span></div></div>` +
      (p.noms.length ? p.noms.slice(0, 6).map((n) => `<div class="row sm"><img src="${ICON("1f3c6")}"><div class="t"><b>${n.y} ${esc(n.n)}</b><span>${n.win ? "Winner" : "Nominated"}</span></div></div>`).join("") : EMPTY("No nominations yet", p.ind ? "Fame above 45 gets you noticed" : "Pick a career first"));
    show("AWARDS", open, html);
    paintMe();
    bind("[data-aw]", (d) => articleScreen(d.aw));
  }

  // ---------------------------------------------------------------- oficina de prensa
  function prScreen() {
    const p = P();
    const y = yearNow();
    const pay = staffPay(y);
    const html =
      SEC("Your team") +
      Object.keys(STAFF).map((k) => ROW("ph", k, STAFF[k].icon, `${hasStaff(k) ? "✓ " : ""}${STAFF[k].n}`, `${STAFF[k].desc} · ${money(pay[k])} a year${hasStaff(k) ? " · hired" : ""}`)).join("") +
      SEC("Actions") +
      ROW("pa", "statement", "1f4e3", "Issue a public statement", "Calm, factual, short") +
      ROW("pa", "statement:apologise", "1f64f", "Apologise publicly", "Only helps if it is specific") +
      ROW("pa", "statement:deny", "1f6ab", "Deny a story", "Does not end the story by itself") +
      ROW("pa", "statement:correct", "1f4dd", "Ask for a correction", "A lawyer doubles the odds") +
      ROW("pa", "interview", "1f3a4", "Schedule an interview", "Attention, with risk") +
      ROW("pa", "charity", "1f49d", "Charity appearance", "Slow, real reputation work") +
      ROW("pa", "laylow", "1f319", "Reduce media appearances", "Fewer cameras for a year") +
      ROW("pa", "legal", "2696", "Legal action over privacy", "Costs money") +
      SEC("How recovery works") +
      `<div class="row sm"><div class="t"><b>No quick fix</b><span>Reputation comes back through consistent behaviour, real accountability, good work and time. One apology never guarantees it.</span></div></div>` +
      (p.hist.length ? SEC("Recent moves") + p.hist.slice(0, 5).map((h) => `<div class="row sm"><div class="t"><b>${h.y}</b><span>${esc(h.t)}</span></div></div>`).join("") : "");
    show("PRESS OFFICE", open, html);
    bind("[data-ph]", (d) => {
      const r = hasStaff(d.ph) ? fireStaff(d.ph) : hireStaff(d.ph);
      notice("Press office", r.msg, null, r.ok);
      prScreen();
    });
    bind("[data-pa]", (d) => {
      const parts = d.pa.split(":");
      const r = playerAction(parts[0], parts[1]);
      notice("Press office", r.msg, null, r.ok);
      prScreen();
    });
  }

  // ---------------------------------------------------------------- fiestas
  function partyScreen() {
    const p = P();
    const invs = p.invites.filter((i) => !i.done);
    const html =
      SEC("Invitations") +
      (invs.length
        ? invs.map((i) => {
            const ev = EVENT_TYPES.find((e) => e.id === i.ev) || EVENT_TYPES[0];
            const h = celeb(i.host);
            return ROW("iv", i.id, ev.icon, ev.n, `${h ? "Hosted by " + esc(nameOf(h)) : "On the list"} · fame needed ${ev.fame}${ev.cost ? " · " + money(ev.cost) : ""}`);
          }).join("")
        : EMPTY("No invitations", p.fame < 20 ? "Fame above 20 gets you on lists" : "Nothing arrived this year")) +
      SEC("Host") +
      ROW("pact", "party", "1f389", "Throw a private party", "Costs money · builds influence") +
      SEC("Past invitations") +
      (p.invites.filter((i) => i.done).slice(0, 6).map((i) => { const ev = EVENT_TYPES.find((e) => e.id === i.ev) || EVENT_TYPES[0]; return `<div class="row sm"><div class="t"><b>${ev.n}</b><span>${i.y} · attended</span></div></div>`; }).join("") || EMPTY("Nothing yet", ""));
    show("PARTIES", open, html);
    bind("[data-iv]", (d) => inviteScreen(d.iv));
    bind("[data-pact]", () => {
      const r = playerAction("party");
      notice("Party", r.msg, null, r.ok);
      partyScreen();
    });
  }
  function inviteScreen(id) {
    const p = P();
    const inv = p.invites.find((i) => i.id === id);
    if (!inv) return partyScreen();
    const ev = EVENT_TYPES.find((e) => e.id === inv.ev) || EVENT_TYPES[0];
    const h = celeb(inv.host);
    const html =
      `<div class="row sm"><img src="${ICON(ev.icon)}"><div class="t"><b>${esc(ev.n)}</b><span>${inv.y}${h ? " · hosted by " + esc(nameOf(h)) : ""}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>What you get</b><span>${Object.keys(ev.gain).map((k) => k + " +" + ev.gain[k]).join(" · ")}</span></div></div>` +
      (ev.cost ? `<div class="row sm"><div class="t"><b>Cost ${money(ev.cost)}</b><span>Dress code enforced by the host, not the game.</span></div></div>` : "") +
      (h ? SEC("Host") + ROW("cw", h.id, "1f31f", esc(nameOf(h)), `${esc(h.prof)} · fame ${fameOf(h)}`) : "") +
      SEC("Decide") +
      ROW("ia", "go", "2705", "Attend", "You will be seen") +
      ROW("ia", "skip", "274c", "Stay home", "No one will notice, probably");
    show(ev.n.toUpperCase(), partyScreen, html);
    bind("[data-ia]", (d) => {
      if (d.ia === "go") {
        const r = attendInvite(id);
        notice("Party", r.msg, null, r.ok);
      } else {
        inv.done = 1;
        notice("Party", "You skipped it.", null, true);
      }
      partyScreen();
    });
    bind("[data-cw]", (d) => starScreen(d.cw));
  }

  // ---------------------------------------------------------------- carrera del jugador
  function careerScreen() {
    syncCareer();
    const p = P();
    const y = yearNow();
    const plats = platformsNow(y).filter((x) => !["print", "broadcast"].includes(x.kind));
    const html =
      (p.ind
        ? SEC("Your career") +
          `<div class="row sm">${ME}<div class="t"><b>${esc(p.prof)}</b><span>${esc(IND_NAME[p.ind])} · fame ${Math.round(p.fame)} · sentiment ${Math.round(p.sent)}</span></div></div>` +
          `<div class="row sm"><div class="t"><b>Fame by region</b><span>${REGIONS.map(([r, n]) => n.split(" ")[0] + " " + Math.round(p.reg[r] || 0)).join(" · ")}</span></div></div>` +
          `<div class="row sm"><div class="t"><b>Followers</b><span>${Object.keys(p.followers).map((k) => PLATFORM_NAME[k] + " " + fmt(p.followers[k])).join(" · ") || "No accounts yet"}</span></div></div>`
        : SEC("Get in") +
          `<div class="row sm"><div class="t"><b>You are not famous yet</b><span>Pick a field. Fame starts small and takes years.</span></div></div>` +
          INDS.filter((i) => i.since <= y).map((i) => ROW("cj", i.id, i.icon, i.n, i.profs.slice(0, 3).join(" · "))).join("")) +
      (p.ind
        ? SEC("Work") +
          (window.ACTING && state.acting && ((state.job && state.job.acting) || (state.acting.films && state.acting.films.length) || (state.acting.awards && state.acting.awards.length))
            ? ROW("act", "open", "1f3ac", "Acting career", "Auditions, contracts, filmography") : "") +
          ROW("ca", "post", "1f4f1", "Post something", plats.length ? "Picks your newest platform · once a year" : "No platforms in this era") +
          ROW("ca", "interview", "1f3a4", "Do an interview", "Attention, some risk") +
          ROW("ca", "charity", "1f49d", "Charity appearance", "Reputation, slowly") +
          ROW("ca", "laylow", "1f319", "Lie low for a year", "Fewer cameras and stories") +
          ROW("ca", "party", "1f389", "Host a party", "Influence and contacts") +
          SEC("Deals") +
          (p.deals.length ? p.deals.slice(0, 6).map((d) => `<div class="row sm"><div class="t"><b>${esc(d.kind)} — ${esc(nameOf(celeb(d.with)))}</b><span>${d.y}${d.v ? " · " + money(d.v) : ""}</span></div></div>`).join("") : EMPTY("No deals yet", "Fame above 40 brings offers")) +
          SEC("Public record") +
          (p.contro.length ? p.contro.slice(0, 5).map((k) => { const kk = S().con[k]; return kk ? ROW("kn", kk.id, "1f525", esc(cap(kk.kind)), esc(STATUS_NAME[kk.st] || kk.st)) : ""; }).join("") : EMPTY("Clean sheet", "")) +
          (p.hist.length ? p.hist.slice(0, 5).map((h) => `<div class="row sm"><div class="t"><b>${h.y}</b><span>${esc(h.t)}</span></div></div>`).join("") : "")
        : "");
    show("MY CAREER", open, html);
    paintMe();
    bind("[data-cj]", (d) => {
      playerAction("enter", d.cj);
      if (d.cj === "film" && window.ACTING && typeof ACTING.open === "function") { try { ACTING.open(); return; } catch (e) {} }
      careerScreen();
    });
    bind("[data-ca]", (d) => {
      const r = playerAction(d.ca);
      notice("Career", r.msg, null, r.ok);
      careerScreen();
    });
    bind("[data-act]", () => {
      if (window.ACTING && typeof ACTING.open === "function") ACTING.open();
    });
    bind("[data-kn]", (d) => controDetail(d.kn));
  }

  // ---------------------------------------------------------------- paparazzi
  function photoScreen() {
    const p = P();
    const y = yearNow();
    const offers = photoOffers().filter((o) => !o.done);
    const html =
      SEC("Offers on your pictures") +
      (offers.length
        ? offers.map((o) => {
            const ag = AGENCIES.find((a) => a.id === o.ag) || AGENCIES[0];
            return ROW("po", o.id, "1f4f7", `${esc(ag.n)} offers ${money(o.amt)}`, `${esc(o.story)} · reputation ${ag.rep}`);
          }).join("")
        : EMPTY("No offers right now", p.fame < 28 ? "Agencies pay for pictures of people with fame above 28" : "They will come back")) +
      SEC("Do it yourself") +
      ROW("pact2", "shoot", "1f4f8", "Pay for a controlled shoot", "Your captions, your outlet") +
      SEC("Agencies working") +
      agenciesNow(y).map((a) => `<div class="row sm"><div class="t"><b>${esc(a.n)}</b><span>${a.c} · since ${a.since} · reputation ${a.rep} · ${esc(a.desc)}</span></div></div>`).join("") +
      SEC("Latest photo stories") +
      (S().news.filter((a) => a.cat === "paparazzi").slice(0, 6).map((a) => ROW("nw", a.id, "1f4f7", esc(a.head), `${esc(outletOf(a.out).n)} · ${a.y}`)).join("") || EMPTY("Nothing yet", ""));
    show("PHOTO AGENCIES", open, html);
    bind("[data-po]", (d) => photoOfferScreen(d.po));
    bind("[data-pact2]", () => {
      const r = paidShoot();
      notice("Pictures", r.msg, null, r.ok);
      photoScreen();
    });
    bind("[data-nw]", (d) => articleScreen(d.nw));
  }
  function photoOfferScreen(id) {
    const o = photoOffers().find((x) => x.id === id);
    if (!o) return photoScreen();
    const ag = AGENCIES.find((a) => a.id === o.ag) || AGENCIES[0];
    const html =
      `<div class="row sm"><img src="${ICON("1f4f7")}"><div class="t"><b>${esc(ag.n)}</b><span>${o.story} · ${money(o.amt)} offered · ${o.y}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>What happens if you sell</b><span>Money now, attention now, and a few fans will call it selling out. The agency keeps the rights.</span></div></div>` +
      SEC("Decide") +
      ROW("pd", "sell", "1f4b0", `Sell for ${money(o.amt)}`, "Fast money, less control") +
      ROW("pd", "refuse", "1f512", "Turn it down", "Privacy has a price too");
    show("OFFER", photoScreen, html);
    bind("[data-pd]", (d) => {
      const r = photoDeal(id, d.pd === "sell");
      notice("Pictures", r.msg, null, r.ok);
      photoScreen();
    });
  }
  function papScreen(id) {
    const p = P();
    const e = p.paps.find((x) => x.id === id);
    if (!e || e.done) return open();
    const html =
      `<div class="row sm"><img src="${ICON("1f4f8")}"><div class="t"><b>You have been spotted ${esc(PAP_KINDS[e.k] || "in public")}</b><span>Two photographers and a camera phone. Whatever you do next becomes a story.</span></div></div>` +
      SEC("Decide") +
      ROW("pp2", "pose", "1f60e", "Pose for the photo", "Attention, mostly harmless") +
      ROW("pp2", "interview", "1f3a4", "Give a few lines", "More coverage, more risk") +
      ROW("pp2", "ignore", "1f6b6", "Walk past", "They publish anyway") +
      ROW("pp2", "privacy", "1f512", "Ask for privacy", "Calm and firm") +
      ROW("pp2", "statement", "1f4e3", "Let your team handle it", "Needs a publicist to work well") +
      ROW("pp2", "legal", "2696", "Legal action", "Costs money, may remove the photos");
    show("PAPARAZZI", open, html);
    bind("[data-pp2]", (d) => {
      const r = papAction(id, d.pp2 === "legal" ? "legal" : d.pp2);
      notice("Paparazzi", r.msg, null, r.ok);
      open();
    });
  }
  // ------------------------------------------------ famosos reales (ficha factual, sin drama)
  // Solo datos publicos: nombre, pais, campo, anio de nacimiento y de muerte si ya no vive,
  // y una linea de "conocido por". No se les aplica ningun evento simulado, romance,
  // escandalo, rumor ni noticia: son solo fichas de consulta.
  const REAL = [
    { n: "Johann Strauss II", nat: "Austria", reg: "eu", ind: "music", prof: "Composer", by: 1825, dy: 1899, known: "Waltz composer of the 19th century." },
    { n: "Franz Liszt", nat: "Hungary", reg: "eu", ind: "music", prof: "Composer", by: 1811, dy: 1886, known: "Pianist and composer, famous across Europe." },
    { n: "Giuseppe Verdi", nat: "Italy", reg: "eu", ind: "music", prof: "Composer", by: 1813, dy: 1901, known: "Composer of Italian opera." },
    { n: "Maria Callas", nat: "USA", reg: "eu", ind: "music", prof: "Singer", by: 1923, dy: 1977, known: "Opera soprano of the mid-20th century." },
    { n: "Luciano Pavarotti", nat: "Italy", reg: "eu", ind: "music", prof: "Singer", by: 1935, dy: 2007, known: "Opera tenor who also reached pop audiences." },
    { n: "Louis Armstrong", nat: "USA", reg: "na", ind: "music", prof: "Music artist", by: 1901, dy: 1971, known: "Jazz trumpeter and singer." },
    { n: "Ella Fitzgerald", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1917, dy: 1996, known: "Jazz singer known for her songbook recordings." },
    { n: "Miles Davis", nat: "USA", reg: "na", ind: "music", prof: "Music artist", by: 1926, dy: 1991, known: "Jazz trumpeter and bandleader." },
    { n: "Frank Sinatra", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1915, dy: 1998, known: "Singer and actor of the swing era." },
    { n: "Elvis Presley", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1935, dy: 1977, known: "Singer and actor called the King of Rock and Roll." },
    { n: "Johnny Cash", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1932, dy: 2003, known: "Country singer and songwriter." },
    { n: "Bob Marley", nat: "Jamaica", reg: "latam", ind: "music", prof: "Singer", by: 1945, dy: 1981, known: "Reggae singer and songwriter." },
    { n: "Aretha Franklin", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1942, dy: 2018, known: "Soul singer called the Queen of Soul." },
    { n: "David Bowie", nat: "UK", reg: "eu", ind: "music", prof: "Singer", by: 1947, dy: 2016, known: "Singer and actor known for changing personas." },
    { n: "Freddie Mercury", nat: "UK", reg: "eu", ind: "music", prof: "Singer", by: 1946, dy: 1991, known: "Lead singer of Queen." },
    { n: "Michael Jackson", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1958, dy: 2009, known: "Singer and dancer behind Thriller." },
    { n: "Prince", nat: "USA", reg: "na", ind: "music", prof: "Music artist", by: 1958, dy: 2016, known: "Singer, songwriter and multi-instrumentalist." },
    { n: "Whitney Houston", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1963, dy: 2012, known: "Singer and actress, known for The Bodyguard." },
    { n: "Madonna", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1958, known: "Pop singer and one of the defining stars of the 1980s." },
    { n: "Bob Dylan", nat: "USA", reg: "na", ind: "music", prof: "Music artist", by: 1941, known: "Singer-songwriter and Nobel laureate in literature (2016)." },
    { n: "Stevie Wonder", nat: "USA", reg: "na", ind: "music", prof: "Music artist", by: 1950, known: "Singer, songwriter and multi-instrumentalist." },
    { n: "Elton John", nat: "UK", reg: "eu", ind: "music", prof: "Music artist", by: 1947, known: "Singer and pianist with a long chart run." },
    { n: "Bruce Springsteen", nat: "USA", reg: "na", ind: "music", prof: "Music artist", by: 1949, known: "Rock singer-songwriter." },
    { n: "Beyonce", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1981, known: "Singer who started in Destiny's Child and later worked solo." },
    { n: "Jay-Z", nat: "USA", reg: "na", ind: "music", prof: "Rapper", by: 1969, known: "Rapper and music executive." },
    { n: "Rihanna", nat: "Barbados", reg: "latam", ind: "music", prof: "Singer", by: 1988, known: "Singer who later built a beauty business." },
    { n: "Adele", nat: "UK", reg: "eu", ind: "music", prof: "Singer", by: 1988, known: "Singer known for ballad albums." },
    { n: "Taylor Swift", nat: "USA", reg: "na", ind: "music", prof: "Singer", by: 1989, known: "Singer-songwriter with a long run of hit albums." },
    { n: "Drake", nat: "Canada", reg: "na", ind: "music", prof: "Rapper", by: 1986, known: "Rapper and singer." },
    { n: "Kendrick Lamar", nat: "USA", reg: "na", ind: "music", prof: "Rapper", by: 1987, known: "Rapper and Pulitzer Prize winner (2018)." },
    { n: "Shakira", nat: "Colombia", reg: "latam", ind: "music", prof: "Singer", by: 1977, known: "Colombian singer with a career in Spanish and English." },
    { n: "Bad Bunny", nat: "Puerto Rico", reg: "latam", ind: "music", prof: "Rapper", by: 1994, known: "Rapper and singer in Spanish." },
    { n: "David Guetta", nat: "France", reg: "eu", ind: "music", prof: "DJ", by: 1967, known: "DJ and producer." },
    { n: "Calvin Harris", nat: "UK", reg: "eu", ind: "music", prof: "DJ", by: 1984, known: "DJ and producer with many chart singles." },
    { n: "Tiesto", nat: "Netherlands", reg: "eu", ind: "music", prof: "DJ", by: 1969, known: "DJ and producer." },
    { n: "Avicii", nat: "Sweden", reg: "eu", ind: "music", prof: "DJ", by: 1989, dy: 2018, known: "DJ and producer." },
    { n: "Steve Aoki", nat: "USA", reg: "na", ind: "music", prof: "DJ", by: 1977, known: "DJ, producer and label owner." },
    { n: "Peggy Gou", nat: "South Korea", reg: "asia", ind: "music", prof: "DJ", by: 1991, known: "DJ and producer based in Europe." },
    { n: "Black Coffee", nat: "South Africa", reg: "af", ind: "music", prof: "DJ", by: 1976, known: "DJ and producer." },
    { n: "Deadmau5", nat: "Canada", reg: "na", ind: "music", prof: "DJ", by: 1981, known: "DJ and producer." },
    { n: "Charlie Chaplin", nat: "UK", reg: "eu", ind: "film", prof: "Actor", by: 1889, dy: 1977, known: "Actor and director of silent comedy." },
    { n: "Sarah Bernhardt", nat: "France", reg: "eu", ind: "film", prof: "Actress", by: 1844, dy: 1923, known: "Stage actress of the 19th century." },
    { n: "Alfred Hitchcock", nat: "UK", reg: "eu", ind: "film", prof: "Film director", by: 1899, dy: 1980, known: "Director of suspense films." },
    { n: "Akira Kurosawa", nat: "Japan", reg: "asia", ind: "film", prof: "Film director", by: 1910, dy: 1998, known: "Director of Japanese films that shaped world cinema." },
    { n: "Marilyn Monroe", nat: "USA", reg: "na", ind: "film", prof: "Actress", by: 1926, dy: 1962, known: "Actress and 1950s film star." },
    { n: "Marlon Brando", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1924, dy: 2004, known: "Actor of theatre and film." },
    { n: "Audrey Hepburn", nat: "UK", reg: "eu", ind: "film", prof: "Actress", by: 1929, dy: 1993, known: "Actress of the 1950s and 1960s." },
    { n: "Sidney Poitier", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1927, dy: 2022, known: "Actor and the first Black winner of the Best Actor Oscar (1964)." },
    { n: "Jack Nicholson", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1937, known: "Actor with a long career in American film." },
    { n: "Martin Scorsese", nat: "USA", reg: "na", ind: "film", prof: "Film director", by: 1942, known: "Director known for crime films and film history work." },
    { n: "Steven Spielberg", nat: "USA", reg: "na", ind: "film", prof: "Film director", by: 1946, known: "Director and producer of blockbuster films." },
    { n: "Robert De Niro", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1943, known: "Actor known for crime dramas." },
    { n: "Al Pacino", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1940, known: "Actor of film and theatre." },
    { n: "Meryl Streep", nat: "USA", reg: "na", ind: "film", prof: "Actress", by: 1949, known: "Actress nominated for many major awards." },
    { n: "Pedro Almodovar", nat: "Spain", reg: "eu", ind: "film", prof: "Film director", by: 1949, known: "Director and screenwriter from Spain." },
    { n: "Denzel Washington", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1954, known: "Actor of film and stage." },
    { n: "Tom Hanks", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1956, known: "Actor known for drama and comedy roles." },
    { n: "Jackie Chan", nat: "China", reg: "asia", ind: "film", prof: "Actor", by: 1954, known: "Actor and martial artist known for action comedy." },
    { n: "Shah Rukh Khan", nat: "India", reg: "asia", ind: "film", prof: "Actor", by: 1965, known: "Actor of Hindi cinema." },
    { n: "Nicole Kidman", nat: "Australia", reg: "oce", ind: "film", prof: "Actress", by: 1967, known: "Actress of film and television." },
    { n: "Will Smith", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1968, known: "Actor and rapper." },
    { n: "Viola Davis", nat: "USA", reg: "na", ind: "film", prof: "Actress", by: 1965, known: "Actress of film, television and stage." },
    { n: "Cate Blanchett", nat: "Australia", reg: "oce", ind: "film", prof: "Actress", by: 1969, known: "Actress of film and theatre." },
    { n: "Bong Joon-ho", nat: "South Korea", reg: "asia", ind: "film", prof: "Film director", by: 1969, known: "Director of Parasite, the first non-English film to win Best Picture (2020)." },
    { n: "Leonardo DiCaprio", nat: "USA", reg: "na", ind: "film", prof: "Actor", by: 1974, known: "Actor and environmental campaigner." },
    { n: "Jennifer Lawrence", nat: "USA", reg: "na", ind: "film", prof: "Actress", by: 1990, known: "Actress of the 2010s." },
    { n: "Zendaya", nat: "USA", reg: "na", ind: "film", prof: "Actress", by: 1996, known: "Actress and singer of the 2010s and 2020s." },
    { n: "Judi Dench", nat: "UK", reg: "eu", ind: "film", prof: "Actress", by: 1934, known: "Actress of stage and screen." },
    { n: "Pelé", nat: "Brazil", reg: "latam", ind: "sport", prof: "Footballer", by: 1940, dy: 2022, known: "Footballer and three-time World Cup winner." },
    { n: "Muhammad Ali", nat: "USA", reg: "na", ind: "sport", prof: "Boxer", by: 1942, dy: 2016, known: "Boxer and public figure." },
    { n: "Diego Maradona", nat: "Argentina", reg: "latam", ind: "sport", prof: "Footballer", by: 1960, dy: 2020, known: "Footballer who led Argentina to the 1986 World Cup." },
    { n: "Ayrton Senna", nat: "Brazil", reg: "latam", ind: "sport", prof: "Racing driver", by: 1960, dy: 1994, known: "Formula racing driver and three-time world champion." },
    { n: "Mike Tyson", nat: "USA", reg: "na", ind: "sport", prof: "Boxer", by: 1966, known: "Heavyweight boxer." },
    { n: "Michael Jordan", nat: "USA", reg: "na", ind: "sport", prof: "Basketball player", by: 1963, known: "Basketball player of the 1990s." },
    { n: "Wayne Gretzky", nat: "Canada", reg: "na", ind: "sport", prof: "Hockey player", by: 1961, known: "Ice hockey player and record holder." },
    { n: "Kobe Bryant", nat: "USA", reg: "na", ind: "sport", prof: "Basketball player", by: 1978, dy: 2020, known: "Basketball player of the 2000s and 2010s." },
    { n: "Tom Brady", nat: "USA", reg: "na", ind: "sport", prof: "Footballer", by: 1977, known: "American football quarterback." },
    { n: "Serena Williams", nat: "USA", reg: "na", ind: "sport", prof: "Tennis player", by: 1981, known: "Tennis player with many major titles." },
    { n: "Roger Federer", nat: "Switzerland", reg: "eu", ind: "sport", prof: "Tennis player", by: 1981, known: "Tennis player with many major titles." },
    { n: "LeBron James", nat: "USA", reg: "na", ind: "sport", prof: "Basketball player", by: 1984, known: "Basketball player active from the 2000s." },
    { n: "Cristiano Ronaldo", nat: "Portugal", reg: "eu", ind: "sport", prof: "Footballer", by: 1985, known: "Footballer and long-time national team captain." },
    { n: "Lewis Hamilton", nat: "UK", reg: "eu", ind: "sport", prof: "Racing driver", by: 1985, known: "Formula racing driver and world champion." },
    { n: "Michael Phelps", nat: "USA", reg: "na", ind: "sport", prof: "Swimmer", by: 1985, known: "Swimmer with the most Olympic medals." },
    { n: "Usain Bolt", nat: "Jamaica", reg: "latam", ind: "sport", prof: "Athlete", by: 1986, known: "Sprinter and world record holder." },
    { n: "Rafael Nadal", nat: "Spain", reg: "eu", ind: "sport", prof: "Tennis player", by: 1986, known: "Tennis player with many major titles." },
    { n: "Marta", nat: "Brazil", reg: "latam", ind: "sport", prof: "Footballer", by: 1986, known: "Footballer and six-time world player of the year." },
    { n: "Lionel Messi", nat: "Argentina", reg: "latam", ind: "sport", prof: "Footballer", by: 1987, known: "Footballer and World Cup winner in 2022." },
    { n: "Simone Biles", nat: "USA", reg: "na", ind: "sport", prof: "Athlete", by: 1997, known: "Gymnast and Olympic champion." },
    { n: "Coco Chanel", nat: "France", reg: "eu", ind: "fashion", prof: "Fashion designer", by: 1883, dy: 1971, known: "Fashion designer who changed women's clothing." },
    { n: "Christian Dior", nat: "France", reg: "eu", ind: "fashion", prof: "Fashion designer", by: 1905, dy: 1957, known: "Fashion designer of the post-war New Look." },
    { n: "Vivienne Westwood", nat: "UK", reg: "eu", ind: "fashion", prof: "Fashion designer", by: 1941, dy: 2022, known: "Designer linked to punk fashion." },
    { n: "Yves Saint Laurent", nat: "France", reg: "eu", ind: "fashion", prof: "Fashion designer", by: 1936, dy: 2008, known: "Fashion designer and founder of his own house." },
    { n: "Karl Lagerfeld", nat: "Germany", reg: "eu", ind: "fashion", prof: "Fashion designer", by: 1933, dy: 2019, known: "Designer who led several major fashion houses." },
    { n: "Giorgio Armani", nat: "Italy", reg: "eu", ind: "fashion", prof: "Fashion designer", by: 1934, known: "Designer and founder of a fashion group." },
    { n: "Ralph Lauren", nat: "USA", reg: "na", ind: "fashion", prof: "Fashion designer", by: 1939, known: "Designer and founder of a global brand." },
    { n: "Anna Wintour", nat: "UK", reg: "eu", ind: "fashion", prof: "Journalist", by: 1949, known: "Magazine editor known for Vogue." },
    { n: "Donatella Versace", nat: "Italy", reg: "eu", ind: "fashion", prof: "Fashion designer", by: 1955, known: "Designer and head of the Versace house." },
    { n: "Cindy Crawford", nat: "USA", reg: "na", ind: "fashion", prof: "Model", by: 1966, known: "Model of the 1980s and 1990s." },
    { n: "Naomi Campbell", nat: "UK", reg: "eu", ind: "fashion", prof: "Model", by: 1970, known: "Model of the 1990s and after." },
    { n: "Kate Moss", nat: "UK", reg: "eu", ind: "fashion", prof: "Model", by: 1974, known: "Model of the 1990s." },
    { n: "Gisele Bundchen", nat: "Brazil", reg: "latam", ind: "fashion", prof: "Model", by: 1980, known: "Model of the 2000s." },
    { n: "Steve Jobs", nat: "USA", reg: "na", ind: "business", prof: "Business founder", by: 1955, dy: 2011, known: "Co-founder of Apple." },
    { n: "Bill Gates", nat: "USA", reg: "na", ind: "business", prof: "Business founder", by: 1955, known: "Co-founder of Microsoft and a major philanthropist." },
    { n: "Warren Buffett", nat: "USA", reg: "na", ind: "business", prof: "Billionaire", by: 1930, known: "Investor and head of Berkshire Hathaway." },
    { n: "Richard Branson", nat: "UK", reg: "eu", ind: "business", prof: "Business founder", by: 1950, known: "Founder of the Virgin group." },
    { n: "Bernard Arnault", nat: "France", reg: "eu", ind: "business", prof: "Billionaire", by: 1949, known: "Head of the LVMH luxury group." },
    { n: "Jeff Bezos", nat: "USA", reg: "na", ind: "business", prof: "Business founder", by: 1964, known: "Founder of Amazon." },
    { n: "Jack Ma", nat: "China", reg: "asia", ind: "business", prof: "Business founder", by: 1964, known: "Co-founder of Alibaba." },
    { n: "Elon Musk", nat: "USA", reg: "na", ind: "business", prof: "Billionaire", by: 1971, known: "Founder or leader of several technology companies." },
    { n: "Mark Zuckerberg", nat: "USA", reg: "na", ind: "business", prof: "Business founder", by: 1984, known: "Co-founder of Facebook." },
    { n: "Lucille Ball", nat: "USA", reg: "na", ind: "comedy", prof: "Television presenter", by: 1911, dy: 1989, known: "Comedian and star of 1950s television." },
    { n: "George Carlin", nat: "USA", reg: "na", ind: "comedy", prof: "Comedian", by: 1937, dy: 2008, known: "Stand-up comedian." },
    { n: "David Letterman", nat: "USA", reg: "na", ind: "comedy", prof: "Television presenter", by: 1947, known: "Late-night television host." },
    { n: "Oprah Winfrey", nat: "USA", reg: "na", ind: "comedy", prof: "Television presenter", by: 1954, known: "Talk show host and media owner." },
    { n: "Whoopi Goldberg", nat: "USA", reg: "na", ind: "comedy", prof: "Comedian", by: 1955, known: "Comedian and actress." },
    { n: "Ellen DeGeneres", nat: "USA", reg: "na", ind: "comedy", prof: "Television presenter", by: 1958, known: "Comedian and daytime talk show host." },
    { n: "Ricky Gervais", nat: "UK", reg: "eu", ind: "comedy", prof: "Comedian", by: 1961, known: "Comedian and creator of television comedy series." },
    { n: "Chris Rock", nat: "USA", reg: "na", ind: "comedy", prof: "Comedian", by: 1965, known: "Stand-up comedian and actor." },
    { n: "Dave Chappelle", nat: "USA", reg: "na", ind: "comedy", prof: "Comedian", by: 1973, known: "Stand-up comedian." },
    { n: "Trevor Noah", nat: "South Africa", reg: "af", ind: "comedy", prof: "Comedian", by: 1984, known: "Comedian and former late-night host." },
    { n: "Jane Austen", nat: "UK", reg: "eu", ind: "words", prof: "Author", by: 1775, dy: 1817, known: "Novelist of the early 19th century." },
    { n: "Victor Hugo", nat: "France", reg: "eu", ind: "words", prof: "Author", by: 1802, dy: 1885, known: "Novelist and poet." },
    { n: "Charles Dickens", nat: "UK", reg: "eu", ind: "words", prof: "Author", by: 1812, dy: 1870, known: "Novelist of the Victorian era." },
    { n: "Charlotte Bronte", nat: "UK", reg: "eu", ind: "words", prof: "Author", by: 1816, dy: 1855, known: "Novelist, author of Jane Eyre." },
    { n: "Leo Tolstoy", nat: "Russia", reg: "eu", ind: "words", prof: "Author", by: 1828, dy: 1910, known: "Novelist, author of War and Peace." },
    { n: "Fyodor Dostoevsky", nat: "Russia", reg: "eu", ind: "words", prof: "Author", by: 1821, dy: 1881, known: "Novelist of 19th-century Russia." },
    { n: "Mark Twain", nat: "USA", reg: "na", ind: "words", prof: "Author", by: 1835, dy: 1910, known: "Writer and humourist." },
    { n: "Oscar Wilde", nat: "Ireland", reg: "eu", ind: "words", prof: "Author", by: 1854, dy: 1900, known: "Writer and playwright." },
    { n: "Jorge Luis Borges", nat: "Argentina", reg: "latam", ind: "words", prof: "Author", by: 1899, dy: 1986, known: "Writer of short stories and essays." },
    { n: "Ernest Hemingway", nat: "USA", reg: "na", ind: "words", prof: "Author", by: 1899, dy: 1961, known: "Novelist and short story writer." },
    { n: "Gabriel Garcia Marquez", nat: "Colombia", reg: "latam", ind: "words", prof: "Author", by: 1927, dy: 2014, known: "Novelist of Latin American literature." },
    { n: "Maya Angelou", nat: "USA", reg: "na", ind: "words", prof: "Author", by: 1928, dy: 2014, known: "Writer and poet." },
    { n: "Toni Morrison", nat: "USA", reg: "na", ind: "words", prof: "Author", by: 1931, dy: 2019, known: "Novelist and Nobel laureate in literature (1993)." },
    { n: "Stephen King", nat: "USA", reg: "na", ind: "words", prof: "Author", by: 1947, known: "Novelist of horror and suspense." },
    { n: "Haruki Murakami", nat: "Japan", reg: "asia", ind: "words", prof: "Author", by: 1949, known: "Novelist whose books sell widely abroad." },
    { n: "J.K. Rowling", nat: "UK", reg: "eu", ind: "words", prof: "Author", by: 1965, known: "Author of the Harry Potter books." },
    { n: "Chimamanda Ngozi Adichie", nat: "Nigeria", reg: "af", ind: "words", prof: "Author", by: 1977, known: "Novelist and essayist." },
    { n: "Julia Child", nat: "USA", reg: "na", ind: "food", prof: "Celebrity chef", by: 1912, dy: 2004, known: "Cook and television teacher of French cooking." },
    { n: "Alice Waters", nat: "USA", reg: "na", ind: "food", prof: "Celebrity chef", by: 1944, known: "Chef linked to seasonal local cooking." },
    { n: "Wolfgang Puck", nat: "Austria", reg: "eu", ind: "food", prof: "Celebrity chef", by: 1949, known: "Chef and restaurateur." },
    { n: "Ferran Adria", nat: "Spain", reg: "eu", ind: "food", prof: "Celebrity chef", by: 1962, known: "Chef known for experimental cooking." },
    { n: "Massimo Bottura", nat: "Italy", reg: "eu", ind: "food", prof: "Celebrity chef", by: 1962, known: "Chef and restaurateur." },
    { n: "Gordon Ramsay", nat: "UK", reg: "eu", ind: "food", prof: "Celebrity chef", by: 1966, known: "Chef and television presenter." },
    { n: "Jose Andres", nat: "Spain", reg: "eu", ind: "food", prof: "Celebrity chef", by: 1969, known: "Chef and founder of a disaster relief kitchen group." },
    { n: "PewDiePie", nat: "Sweden", reg: "eu", ind: "creator", prof: "YouTuber", by: 1989, known: "One of the earliest video creators to reach a very large audience." },
    { n: "Markiplier", nat: "USA", reg: "na", ind: "creator", prof: "YouTuber", by: 1989, known: "Video creator known for game commentary." },
    { n: "KSI", nat: "UK", reg: "eu", ind: "creator", prof: "YouTuber", by: 1993, known: "Creator, boxer and music artist." },
    { n: "Marques Brownlee", nat: "USA", reg: "na", ind: "creator", prof: "YouTuber", by: 1993, known: "Technology reviewer." },
    { n: "Logan Paul", nat: "USA", reg: "na", ind: "creator", prof: "YouTuber", by: 1995, known: "Creator and wrestler." },
    { n: "MrBeast", nat: "USA", reg: "na", ind: "creator", prof: "YouTuber", by: 1998, known: "Creator known for large-scale challenge videos." },
    { n: "Emma Chamberlain", nat: "USA", reg: "na", ind: "creator", prof: "Influencer", by: 2001, known: "Creator and fashion collaborator." },
    { n: "Charli D'Amelio", nat: "USA", reg: "na", ind: "creator", prof: "Influencer", by: 2004, known: "Short-video creator of the late 2010s." },
  ];

  // personas reales activas en el anio del juego (nacidas y no fallecidas)
  const realAll = () => REAL.map((r, i) => Object.assign({ rid: "r" + i }, r));
  const realByYear = (y) => realAll().filter((r) => r.by + 16 <= y && (!r.dy || r.dy >= y));
  const realOf = (id) => realAll().find((r) => r.rid === id) || null;
  const realLabel = (r) => `${r.n} (${r.by}${r.dy ? "-" + r.dy : ""})`;

  function realScreen(ind) {
    const y = yearNow();
    const list = realByYear(y).filter((r) => !ind || r.ind === ind);
    const shown = list.slice(0, 80);
    const html =
      SEC(ind ? IND_NAME[ind] + " — real people" : "Real people in " + y) +
      `<div class="row sm"><div class="t"><b>Facts only</b><span>These profiles are real and stay out of the simulation. No scandals, romances, rumours or invented awards are attached to them.</span></div></div>` +
      (shown.length
        ? shown.map((r) => ROW("rc", r.rid, "1f464", esc(realLabel(r)), `${esc(r.prof)} · ${esc(r.nat)} · ${esc(r.known)}`)).join("")
        : EMPTY("Nobody listed for this year", "Real profiles cover the years they were active")) +
      SEC("By field") +
      INDS.map((i) => ROW("rind", i.id, i.icon, i.n, `${realByYear(y).filter((r) => r.ind === i.id).length} real names`)).join("");
    show("REAL STARS", open, html);
    bind("[data-rc]", (d) => realStarScreen(d.rc));
    bind("[data-rind]", (d) => realScreen(d.rind));
  }
  function realStarScreen(id) {
    const r = realOf(id);
    if (!r) return realScreen();
    const html =
      `<div class="row sm"><img src="${ICON("1f464")}"><div class="t"><b>${esc(r.n)}</b><span>${esc(r.prof)} · ${esc(r.nat)} · ${esc(IND_NAME[r.ind])}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Born ${r.by}${r.dy ? " · died " + r.dy : ""}</b><span>${REGION_NAME[r.reg] || r.reg}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Known for</b><span>${esc(r.known)}</span></div></div>` +
      `<div class="row sm"><div class="t"><b>Factual profile</b><span>This is a real person. The game keeps them out of the simulated industry: no stories, relationships or controversies are generated about them.</span></div></div>`;
    show(r.n.toUpperCase(), () => realScreen(r.ind), html);
  }

  // ---------------------------------------------------------------- enganches
  function ensure() {
    const s = S();
    if (!Object.keys(s.p).length) populate(yearNow());
    return s;
  }
  function sim(n) {
    ensure();
    const base = yearNow();
    for (let i = 1; i <= n; i++) {
      CLOCK = base + i;
      try {
        runYear(base + i);
        playerYear(base + i);
      } catch (e) {
        console.warn("[celeb] sim", e);
      }
    }
    CLOCK = 0;
    return S();
  }

  function celebRow() {
    const s = S();
    const p = P();
    const openPaps = p.paps.filter((e) => !e.done).length;
    const invs = p.invites.filter((i) => !i.done).length;
    const head = s.news[0];
    const sub = openPaps
      ? `${openPaps} paparazzi moment${openPaps === 1 ? "" : "s"} waiting · press, stars and scandals`
      : invs
        ? `${invs} invitation${invs === 1 ? "" : "s"} · the industry moved this year`
        : head
          ? `${esc(outletOf(head.out).n)}: ${esc(head.head).slice(0, 60)}`
          : "Celebrities, paparazzi, rumours, awards and the press";
    return `<div class="row sp-pack" id="spCeleb"><img src="${ICON("1f31f")}"><div class="t"><b>Celebrity World</b><span>${sub}</span></div>${CHEV()}</div>`;
  }
  // the row lives in Occupation > Special Careers
  function addRow() {
    try {
      if (!sList || document.getElementById("spCeleb")) return;
      const first = sList.querySelector(".sp-pack");
      if (first) first.insertAdjacentHTML("beforebegin", celebRow());
      else sList.insertAdjacentHTML("beforeend", celebRow());
      const row = document.getElementById("spCeleb");
      if (row) row.onclick = open;
    } catch (e) { /* otra pantalla */ }
  }

  function boot() {
    if (typeof state === "undefined" || typeof openActivities !== "function" || typeof sList === "undefined" || !document.getElementById("ageBtn")) {
      return setTimeout(boot, 150);
    }
    const orig = window.openSpecialCareers;
    if (typeof orig === "function")
      window.openSpecialCareers = function () {
        const r = orig.apply(this, arguments);
        setTimeout(addRow, 0);
        return r;
      };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try { tick(); } catch (e) { console.warn("[celeb] tick", e); }
      }, 900),
    );
    // la poblacion se genera al abrir el pack, no al cargar el juego (guardados livianos)
    console.log("[celeb] loaded");
  }

  // ---------------------------------------------------------------- API
  window.FL_CELEB = {
    open, ensure, tick, sim, state: S, player: P, openCareer: careerScreen,
    syncCareer, syncFame: syncActingFame,
    people, celeb, articles, article, outlets: outletsNow, platforms: platformsNow,
    newsScreen, articleScreen, starsScreen, starScreen, rumourScreen, controScreen, feudScreen,
    awardsScreen, prScreen, partyScreen, careerScreen, papScreen, photoScreen, photoDeal, paidShoot,
    agencies: agenciesNow,
    action: playerAction, hire: hireStaff, fire: fireStaff, attend: attendInvite, meet: meetCeleb,
    pap: papAction, events: runEvent, awards: runAwards, makeViral, makeContro, makeRumor, makeFeud,
    fameOf, ageOf, nameOf, followersOf, fansOf, staffCost: staffPay,
    realAll, realByYear, realOf, realScreen, realStarScreen, REAL,
    DATA: { REGIONS, REGION_NAME, INDS, IND_NAME, OUTLETS, NEWS_CATS, CAT_NAME, PLATFORMS, AWARDS, TPS, STAFF, EVENT_TYPES, EVENT_STATUS, STATUS_NAME, RUMOUR_OUT_NAME, PAP_KINDS },
  };

  boot();
})();
