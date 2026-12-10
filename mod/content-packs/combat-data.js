/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod data] Combat Sports (combat-data.js). Datos de combat-sports.js: deportes, divisiones, promociones,
 * gimnasios, medios por epoca, venues, marcas y nombres de NPC. Solo datos, sin logica.
 * Boxing y MMA siguen viviendo en unsorted/fighter.js (carrera "Fighter"); aqui NO se duplican. */
(() => {
  "use strict";
  if (window.FL_COMBAT_DATA) return;

  const STRIKE_DIV = ["Flyweight", "Bantamweight", "Featherweight", "Lightweight", "Welterweight", "Middleweight", "Light Heavyweight", "Heavyweight"];
  const WEIGHT_DIV = ["Lightweight", "Welterweight", "Middleweight", "Light Heavyweight", "Heavyweight"];
  const AM_DIV = ["57 kg", "65 kg", "74 kg", "86 kg", "97 kg", "125 kg"];
  const JUDO_DIV = ["60 kg", "66 kg", "73 kg", "81 kg", "90 kg", "100 kg", "+100 kg"];
  const FENCING_DIV = ["Foil", "Epee", "Sabre"];

  /* Women's divisions: separate rankings, belts and champions, like the men's list. */
  const W_STRIKE = ["Women's Atomweight", "Women's Strawweight", "Women's Flyweight", "Women's Bantamweight", "Women's Featherweight"];
  const W_WEIGHT = ["Women's Lightweight", "Women's Welterweight", "Women's Middleweight", "Women's Light Heavyweight", "Women's Heavyweight"];
  const W_AM = ["Women's 50 kg", "Women's 57 kg", "Women's 68 kg", "Women's 76 kg"];
  const W_JUDO = ["Women's 52 kg", "Women's 57 kg", "Women's 63 kg", "Women's 70 kg", "Women's 78 kg", "Women's +78 kg"];
  const W_FENCE = ["Women's Foil", "Women's Epee", "Women's Sabre"];

  const SPORTS = {
    kickboxing: {
      n: "Kickboxing",
      ico: "emoji/1f94a.png",
      kind: "combat",
      since: 1970,
      div: STRIKE_DIV.concat(["Super Heavyweight"]),
      wdiv: W_STRIKE,
      rounds: [3, 5],
      outcomes: ["Unanimous decision", "Split decision", "Majority decision", "Knockout", "Referee stoppage", "Disqualification", "Draw"],
      scoring: "three judges, 10-point must",
      w: { tech: 0.26, str: 0.2, agi: 0.18, def: 0.16, cond: 0.2 },
      pro: true,
      base: 60000,
      promos: [
        { n: "Local Kick Nights", since: 1970, c: "nl", pres: 1, base: 600 },
        { n: "Continental Kick Federation", since: 1978, c: "nl", pres: 2, base: 6000 },
        { n: "World Kick Circuit", since: 1988, c: "jp", pres: 3, base: 60000 },
        { n: "Prime Kick", since: 2002, c: "us", pres: 4, base: 250000 },
        { n: "Glory Ring", since: 2012, c: "us", pres: 5, base: 900000 },
      ],
      titles: ["Regional title", "Continental title", "World title"],
    },
    muaythai: {
      n: "Muay Thai",
      ico: "emoji/1f94b.png",
      kind: "combat",
      since: 1930,
      div: STRIKE_DIV.concat(["Super Heavyweight"]),
      wdiv: W_STRIKE,
      rounds: [3, 5],
      outcomes: ["Unanimous decision", "Split decision", "Majority decision", "Referee stoppage", "Knockout", "Disqualification", "Draw"],
      scoring: "five judges, round-by-round",
      w: { tech: 0.24, str: 0.22, agi: 0.18, def: 0.16, cond: 0.2 },
      pro: true,
      base: 25000,
      promos: [
        { n: "Stadium Circuit", since: 1930, c: "th", pres: 1, base: 300 },
        { n: "Lumpini Nights", since: 1956, c: "th", pres: 2, base: 3000 },
        { n: "Siam Fight Series", since: 1995, c: "th", pres: 3, base: 25000 },
        { n: "World Muay Series", since: 2010, c: "us", pres: 4, base: 90000 },
      ],
      titles: ["Stadium title", "National title", "World title"],
      note: "Wai kru before the fight, mongkol and pra jiad are part of the sport, not decoration.",
    },
    prowrestling: {
      n: "Pro Wrestling",
      ico: "emoji/1f93c.png",
      kind: "show",
      since: 1920,
      div: ["Undercard", "Midcard", "Main Event", "Tag Team"],
      wdiv: ["Women's Undercard", "Women's Midcard", "Women's Main Event"],
      rounds: [1, 1],
      outcomes: ["Pinfall", "Submission", "Count-out", "Disqualification", "No contest", "Draw"],
      scoring: "scripted bout",
      w: { tech: 0.2, str: 0.15, agi: 0.2, def: 0.05, cond: 0.15, comp: 0.25 },
      pro: true,
      base: 45000,
      promos: [
        { n: "Traveling Carnival Shows", since: 1920, c: "us", pres: 1, base: 200 },
        { n: "Territory Wrestling", since: 1948, c: "us", pres: 2, base: 2000 },
        { n: "All Star Wrestling", since: 1965, c: "us", pres: 3, base: 20000 },
        { n: "Global Wrestling Entertainment", since: 1983, c: "us", pres: 4, base: 300000 },
        { n: "World Stage Wrestling", since: 2001, c: "us", pres: 5, base: 900000 },
      ],
      titles: ["Tag title", "Territory title", "World title"],
      note: "Scripted entertainment: what matters is the crowd, the character and the box office.",
    },
    wrestling: {
      n: "Wrestling",
      ico: "emoji/1f93c.png",
      kind: "amateur",
      since: 1904,
      div: AM_DIV,
      wdiv: W_AM,
      rounds: [2, 2],
      outcomes: ["Points decision", "Technical fall", "Pin", "Injury default", "Disqualification"],
      scoring: "periods and points",
      w: { tech: 0.22, str: 0.24, agi: 0.18, def: 0.16, cond: 0.2 },
      pro: false,
      base: 0,
      promos: [
        { n: "School and Club League", since: 1904, c: "us", pres: 1, base: 0 },
        { n: "National Federation", since: 1912, c: "us", pres: 3, base: 0 },
        { n: "International Federation", since: 1921, c: "us", pres: 5, base: 0 },
      ],
      titles: ["National champion", "Continental champion", "World champion", "Olympic gold"],
    },
    judo: {
      n: "Judo",
      ico: "emoji/1f938.png",
      kind: "amateur",
      since: 1882,
      div: JUDO_DIV,
      wdiv: W_JUDO,
      rounds: [1, 1],
      outcomes: ["Ippon", "Waza-ari", "Decision", "Disqualification", "Draw"],
      scoring: "ippon and waza-ari",
      w: { tech: 0.3, str: 0.18, agi: 0.18, def: 0.16, comp: 0.18 },
      pro: false,
      base: 0,
      promos: [
        { n: "Dojo Circuit", since: 1882, c: "jp", pres: 1, base: 0 },
        { n: "National Championships", since: 1930, c: "jp", pres: 3, base: 0 },
        { n: "International Judo Series", since: 1956, c: "jp", pres: 5, base: 0 },
      ],
      titles: ["National champion", "World champion", "Olympic gold"],
    },
    karate: {
      n: "Karate",
      ico: "emoji/1f94b.png",
      kind: "amateur",
      since: 1936,
      div: WEIGHT_DIV,
      wdiv: W_WEIGHT,
      rounds: [1, 1],
      outcomes: ["Points decision", "Ippon", "Disqualification", "Draw"],
      scoring: "points on the tatami",
      w: { tech: 0.32, str: 0.14, agi: 0.2, def: 0.18, comp: 0.16 },
      pro: false,
      base: 0,
      promos: [
        { n: "Dojo Tournaments", since: 1936, c: "jp", pres: 1, base: 0 },
        { n: "National Karate Federation", since: 1957, c: "jp", pres: 3, base: 0 },
        { n: "World Karate Series", since: 1970, c: "jp", pres: 5, base: 0 },
      ],
      titles: ["National champion", "World champion", "Olympic medal"],
    },
    taekwondo: {
      n: "Taekwondo",
      ico: "emoji/1f938.png",
      kind: "amateur",
      since: 1955,
      div: WEIGHT_DIV,
      wdiv: W_WEIGHT,
      rounds: [3, 3],
      outcomes: ["Points decision", "Knockout", "Disqualification", "Draw"],
      scoring: "points per round",
      w: { tech: 0.28, str: 0.16, agi: 0.24, def: 0.16, comp: 0.16 },
      pro: false,
      base: 0,
      promos: [
        { n: "National Taekwondo Union", since: 1955, c: "kr", pres: 2, base: 0 },
        { n: "World Taekwondo Series", since: 1973, c: "kr", pres: 5, base: 0 },
      ],
      titles: ["National champion", "World champion", "Olympic medal"],
    },
    bjj: {
      n: "Brazilian Jiu-Jitsu",
      ico: "emoji/1f93c.png",
      kind: "amateur",
      since: 1993,
      div: ["Light", "Medium", "Heavy", "Open class"],
      wdiv: ["Women's Light", "Women's Medium", "Women's Heavy", "Women's Open class"],
      rounds: [1, 1],
      outcomes: ["Submission", "Points decision", "Advantage", "Disqualification", "Draw"],
      scoring: "points, advantages and submissions",
      w: { tech: 0.34, str: 0.12, agi: 0.16, def: 0.16, comp: 0.22 },
      pro: false,
      base: 0,
      promos: [
        { n: "Academy Tournaments", since: 1993, c: "br", pres: 1, base: 0 },
        { n: "National BJJ Federation", since: 1996, c: "br", pres: 3, base: 0 },
        { n: "World BJJ Championship", since: 2000, c: "br", pres: 5, base: 0 },
      ],
      titles: ["National champion", "World champion"],
    },
    sambo: {
      n: "Sambo",
      ico: "emoji/1f93c.png",
      kind: "amateur",
      since: 1938,
      div: WEIGHT_DIV,
      wdiv: W_WEIGHT,
      rounds: [1, 1],
      outcomes: ["Points decision", "Submission", "Pin", "Disqualification", "Draw"],
      scoring: "throws, pins and submissions",
      w: { tech: 0.26, str: 0.22, agi: 0.16, def: 0.16, cond: 0.2 },
      pro: false,
      base: 0,
      promos: [
        { n: "National Sambo League", since: 1938, c: "ru", pres: 2, base: 0 },
        { n: "World Sambo Series", since: 1966, c: "ru", pres: 5, base: 0 },
      ],
      titles: ["National champion", "World champion"],
    },
    fencing: {
      n: "Fencing",
      ico: "emoji/2696-fe0f.png",
      kind: "amateur",
      since: 1896,
      div: FENCING_DIV,
      wdiv: W_FENCE,
      rounds: [1, 1],
      outcomes: ["Points decision", "Disqualification", "Draw"],
      scoring: "touches",
      w: { tech: 0.3, agi: 0.24, comp: 0.2, def: 0.16, cond: 0.1 },
      pro: false,
      base: 0,
      promos: [
        { n: "Club Circuit", since: 1896, c: "fr", pres: 1, base: 0 },
        { n: "National Fencing Federation", since: 1913, c: "fr", pres: 3, base: 0 },
        { n: "World Fencing Series", since: 1937, c: "fr", pres: 5, base: 0 },
      ],
      titles: ["National champion", "World champion", "Olympic medal"],
    },
  };

  /* Media reach by year: [fromYear, label, multiplier]. Used for purses, sponsors and gate. */
  const MEDIA = [
    [1800, "newspapers and posters", 0.5],
    [1920, "radio", 0.9],
    [1950, "television", 1.4],
    [1985, "cable and pay-per-view", 2.2],
    [2000, "the pay-per-view boom", 2.8],
    [2010, "streaming", 3.2],
    [2020, "streaming and social media", 3.6],
  ];

  /* Venues: [fromYear, name, capacity, ticket multiplier] */
  const VENUES = [
    [1800, "a fairground ring", 300, 1],
    [1880, "a music hall", 800, 1.4],
    [1910, "an armory", 2500, 1.8],
    [1930, "a ballroom", 4000, 2.2],
    [1955, "a civic arena", 9000, 2.8],
    [1975, "a sports arena", 15000, 3.4],
    [1995, "a casino arena", 18000, 4],
    [2010, "a stadium", 40000, 5],
    [2020, "a stadium and a streaming card", 60000, 6],
  ];

  /* Gyms: [id, name, quality multiplier, monthly fee, kind] */
  const GYMS = [
    ["local", "Local Boxing Gym", 1.0, 40, "boxing"],
    ["academy", "Professional Boxing Academy", 1.2, 250, "boxing"],
    ["mma", "MMA Gym", 1.2, 220, "mma"],
    ["bjj", "Brazilian Jiu-Jitsu Academy", 1.15, 180, "bjj"],
    ["wrestling", "Wrestling Academy", 1.1, 90, "wrestling"],
    ["kick", "Kickboxing Gym", 1.18, 160, "kickboxing"],
    ["muay", "Muay Thai Gym", 1.18, 150, "muaythai"],
    ["lux", "Luxury Combat Sports Facility", 1.45, 1500, "any"],
    ["perf", "High-Performance Athlete Center", 1.55, 3000, "any"],
    ["intl", "International Martial Arts Academy", 1.5, 2200, "any"],
  ];

  const BRANDS = ["Ironclad Sportswear", "Kombat Gear", "Vantage Nutrition", "Northline Watches", "Redline Motors", "Pulse Fitness", "Elevate Energy", "Sable & Co.", "Apex Technologies", "Crown Financial"];

  /* NPC managers. [title, quality 0-1.5, cut of the purse, note]. Quality moves the purse and the offers. */
  const MANAGERS = [
    ["A local handler", 0.45, 0.1, "Knows every gym in town. Small rooms, small deals."],
    ["A retired fighter", 0.7, 0.14, "Talks to promoters because he used to be one of them."],
    ["A street agent", 0.95, 0.17, "Connected to everyone, honest to almost nobody."],
    ["A contract lawyer", 1.2, 0.2, "Reads the fine print and charges for it."],
    ["A superstar manager", 1.5, 0.25, "Has taken three fighters to the world title."],
  ];

  /* Merchandise lines. [id, name, price, margin, since]. */
  const MERCH = [
    ["posters", "Posters", 15, 0.6, 1800],
    ["tees", "T-shirts", 35, 0.5, 1800],
    ["limits", "Signature gloves", 90, 0.45, 1900],
    ["cards", "Trading cards", 12, 0.6, 1950],
    ["shorts", "Fight shorts", 60, 0.5, 1960],
    ["figures", "Action figures", 45, 0.55, 1980],
    ["supps", "Supplement line", 55, 0.55, 1990],
    ["app", "Training app", 10, 0.7, 2012],
  ];
  const MERCH_TIERS = [
    ["a small online store", 25000, 0.5],
    ["a licensed line", 180000, 1.2],
    ["a global brand", 900000, 2.4],
  ];

  /* Pay-per-view: fights are on PPV from this year on, and the price of a buy changes with the era. */
  const PPV = { since: 1985, prices: [[1985, 22], [1990, 30], [2000, 44], [2010, 59], [2020, 69]] };

  const POST = {
    coach: { n: "Coach", ico: "emoji/1f4aa.png", base: 25000, note: "Train the next generation at your own gym." },
    manager: { n: "Manager", ico: "emoji/1f91d.png", base: 40000, note: "Represent fighters and take a cut of their purses." },
    promoter: { n: "Promoter", ico: "emoji/1f4fa.png", base: 60000, note: "Run your own promotion and build the cards." },
    media: { n: "Broadcast and media", ico: "emoji/1f3a4.png", base: 35000, note: "Commentary, analysis, podcasts and books." },
    business: { n: "Business", ico: "emoji/1f4bc.png", base: 30000, note: "Brands, gyms and sports companies." },
  };

  const FIRST = ["Diego", "Rafael", "Kenta", "Amir", "Tomas", "Nico", "Luca", "Andre", "Kwame", "Ruslan", "Hugo", "Ibrahim", "Mateo", "Ivan", "Jae", "Sami", "Bruno", "Elias", "Nate", "Kenji", "Omar", "Viktor", "Thiago", "Malik", "Jonas"];
  const FIRST_F = ["Nadia", "Lucia", "Mei", "Ayesha", "Zofia", "Rosa", "Chiara", "Fatima", "Amara", "Yelena", "Camila", "Leila", "Hana", "Noor", "Beatriz", "Ingrid", "Shay", "Sakura", "Ada", "Valeria", "Kristina", "Thais", "Imani", "Sofia", "Maeve"];
  const LAST = ["Reyes", "Costa", "Yamada", "Haddad", "Novak", "Ferreira", "Moreau", "Silva", "Mensah", "Volkov", "Torres", "Nasser", "Kovacs", "Petrov", "Ryu", "Aydin", "Alves", "Lindqvist", "Bishop", "Sato", "Diallo", "Sokolov", "Rocha", "Owens", "Bauer"];
  const NICK = ["The Hammer", "Lights Out", "Smooth", "The Truth", "Bad Intentions", "Iron Jaw", "The Natural", "Showtime", "The Snake", "Bulldog", "Lightning", "The Machine", "Kid Dynamite", "The Butcher", "Hurricane"];

  window.FL_COMBAT_DATA = { SPORTS, MEDIA, VENUES, GYMS, BRANDS, POST, MANAGERS, MERCH, MERCH_TIERS, PPV, FIRST, FIRST_F, LAST, NICK, STRIKE_DIV, WEIGHT_DIV, AM_DIV, JUDO_DIV, FENCING_DIV };
})();
