/* [mod] Sports Expansion More (sports-expansion-more.js).
 * Sports 2-13: Baseball, F1, MMA, Golf, Hockey, Cricket, Rugby, Volleyball,
 * Swimming, Gymnastics, Cycling and Esports.
 * Uses the same shared career structure as Tennis:
 * Youth > Amateur > Pro > Elite > Retirement > Comeback.
 * Data: unsorted/sports/careers.json (fallback copy below for offline play).
 * Debug: window.FL_SPORTS_MORE.open(id), .state(id), .start(id), .train(id, skill), .compete(id, eventId), .retire(id), .comeback(id)
 */
(() => {
  "use strict";
  if (window.FL_SPORTS_MORE) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const priceOf = (n) => { try { return Math.max(1, Math.round(typeof price === "function" ? price(n) : n)); } catch { return Math.round(n); } };
  const sayIt = (s) => { try { if (typeof say === "function") say(s); } catch (e) {} };
  const noticeIt = (t, m, cb, bad) => { try { if (typeof notice === "function") return notice(t, m, cb || null, !!bad); } catch (e) {} };
  const AVATAR = "emoji/1f465.png";
  const FALLBACK = "emoji/1f3c6.png";
  const ORDER = ["baseball", "f1", "mma", "golf", "hockey", "cricket", "rugby", "volleyball", "swimming", "gymnastics", "cycling", "esports"];
  const DATA = {"sources":[{"name":"Official league and tour sites","url":"https://www.olympics.com/"}],"sports":{"baseball":{"id":"baseball","name":"Baseball","icon":"assets/sports/baseball/baseball.png","tagline":"From the sandlot to the World Series","jobTitle":"Baseball Player","jobCategory":"Pro Baseball","tourName":"MLB","majorTier":"Major","skillLabels":["Power","Contact","Speed","Fielding","Focus","Stamina"],"athletes":[{"name":"Shohei Ohtani","country":"JPN","position":"Two-way","rating":96,"seedRank":1},{"name":"Aaron Judge","country":"USA","position":"Outfield","rating":94,"seedRank":2},{"name":"Mookie Betts","country":"USA","position":"Outfield","rating":92,"seedRank":3},{"name":"Juan Soto","country":"DOM","position":"Outfield","rating":92,"seedRank":4},{"name":"Freddie Freeman","country":"CAN","position":"First base","rating":90,"seedRank":5},{"name":"Paul Skenes","country":"USA","position":"Pitcher","rating":90,"seedRank":6}],"tournaments":[{"id":"worldseries","name":"World Series","tier":"Major","rounds":4,"basePrize":22000,"venue":"MLB"},{"id":"alcs","name":"ALCS","tier":"League","rounds":3,"basePrize":12000,"venue":"American League"},{"id":"nlcs","name":"NLCS","tier":"League","rounds":3,"basePrize":12000,"venue":"National League"},{"id":"wbc","name":"World Baseball Classic","tier":"International","rounds":3,"basePrize":15000,"venue":"World"},{"id":"cws","name":"College World Series","tier":"Amateur","rounds":3,"basePrize":8000,"venue":"NCAA"},{"id":"allstar","name":"MLB All-Star Game","tier":"Showcase","rounds":2,"basePrize":6000,"venue":"MLB"}]},"f1":{"id":"f1","name":"F1","icon":"assets/sports/f1/f1.png","tagline":"From karting to the chequered flag","jobTitle":"F1 Driver","jobCategory":"Motorsport","tourName":"Formula 1","majorTier":"Crown Jewel","skillLabels":["Braking","Cornering","Top speed","Racecraft","Focus","Stamina"],"athletes":[{"name":"Max Verstappen","country":"NED","position":"Driver","rating":96,"seedRank":1},{"name":"Lando Norris","country":"GBR","position":"Driver","rating":94,"seedRank":2},{"name":"Charles Leclerc","country":"MON","position":"Driver","rating":93,"seedRank":3},{"name":"Oscar Piastri","country":"AUS","position":"Driver","rating":92,"seedRank":4},{"name":"George Russell","country":"GBR","position":"Driver","rating":91,"seedRank":5},{"name":"Lewis Hamilton","country":"GBR","position":"Driver","rating":90,"seedRank":6}],"tournaments":[{"id":"monaco","name":"Monaco Grand Prix","tier":"Crown Jewel","rounds":3,"basePrize":30000,"venue":"Monaco"},{"id":"british","name":"British Grand Prix","tier":"Classic","rounds":3,"basePrize":20000,"venue":"Silverstone"},{"id":"italian","name":"Italian Grand Prix","tier":"Classic","rounds":3,"basePrize":20000,"venue":"Monza"},{"id":"singapore","name":"Singapore Grand Prix","tier":"Night Race","rounds":3,"basePrize":18000,"venue":"Marina Bay"},{"id":"japanese","name":"Japanese Grand Prix","tier":"Classic","rounds":3,"basePrize":18000,"venue":"Suzuka"},{"id":"abudhabi","name":"Abu Dhabi Grand Prix","tier":"Finale","rounds":3,"basePrize":18000,"venue":"Yas Marina"}]},"mma":{"id":"mma","name":"MMA","icon":"assets/sports/mma/mma.png","tagline":"From the gym to the world title","jobTitle":"MMA Fighter","jobCategory":"Combat Sports","tourName":"UFC","majorTier":"World Title","skillLabels":["Striking","Grappling","Speed","Durability","Focus","Stamina"],"athletes":[{"name":"Islam Makhachev","country":"RUS","position":"Lightweight","rating":95,"seedRank":1},{"name":"Jon Jones","country":"USA","position":"Heavyweight","rating":94,"seedRank":2},{"name":"Alex Pereira","country":"BRA","position":"Light heavyweight","rating":93,"seedRank":3},{"name":"Ilia Topuria","country":"GEO","position":"Featherweight","rating":93,"seedRank":4},{"name":"Zhang Weili","country":"CHN","position":"Strawweight","rating":92,"seedRank":5},{"name":"Tom Aspinall","country":"GBR","position":"Heavyweight","rating":92,"seedRank":6}],"tournaments":[{"id":"ufcworld","name":"UFC World Championship","tier":"World Title","rounds":3,"basePrize":20000,"venue":"UFC"},{"id":"ifw","name":"UFC International Fight Week","tier":"Numbered Event","rounds":2,"basePrize":12000,"venue":"Las Vegas"},{"id":"fightnight","name":"UFC Fight Night","tier":"Fight Night","rounds":2,"basePrize":8000,"venue":"UFC Apex"},{"id":"pfl","name":"PFL World Championship","tier":"World Title","rounds":3,"basePrize":16000,"venue":"PFL"},{"id":"one","name":"ONE Championship","tier":"World Title","rounds":3,"basePrize":15000,"venue":"Singapore"},{"id":"cage","name":"Cage Warriors","tier":"Regional","rounds":2,"basePrize":6000,"venue":"Europe"}]},"golf":{"id":"golf","name":"Golf","icon":"assets/sports/golf/golf.png","tagline":"From the range to major glory","jobTitle":"Golfer","jobCategory":"Pro Golf","tourName":"PGA Tour","majorTier":"Major","skillLabels":["Driving","Irons","Putting","Short game","Focus","Stamina"],"athletes":[{"name":"Scottie Scheffler","country":"USA","position":"Golfer","rating":96,"seedRank":1},{"name":"Rory McIlroy","country":"NIR","position":"Golfer","rating":94,"seedRank":2},{"name":"Xander Schauffele","country":"USA","position":"Golfer","rating":92,"seedRank":3},{"name":"Jon Rahm","country":"ESP","position":"Golfer","rating":91,"seedRank":4},{"name":"Collin Morikawa","country":"USA","position":"Golfer","rating":90,"seedRank":5},{"name":"Ludvig Åberg","country":"SWE","position":"Golfer","rating":90,"seedRank":6}],"tournaments":[{"id":"masters","name":"Masters Tournament","tier":"Major","rounds":4,"basePrize":22000,"venue":"Augusta"},{"id":"pga","name":"PGA Championship","tier":"Major","rounds":4,"basePrize":21000,"venue":"PGA"},{"id":"usopen","name":"U.S. Open","tier":"Major","rounds":4,"basePrize":21000,"venue":"USGA"},{"id":"theopen","name":"The Open Championship","tier":"Major","rounds":4,"basePrize":21000,"venue":"R&A"},{"id":"players","name":"The Players Championship","tier":"Premier","rounds":3,"basePrize":14000,"venue":"TPC Sawgrass"},{"id":"ryder","name":"Ryder Cup","tier":"Team","rounds":2,"basePrize":10000,"venue":"Europe vs USA"},{"id":"presidents","name":"Presidents Cup","tier":"Team","rounds":2,"basePrize":9000,"venue":"USA vs International"}]},"hockey":{"id":"hockey","name":"Hockey","icon":"assets/sports/hockey/hockey.png","tagline":"From the rink to the Stanley Cup","jobTitle":"Hockey Player","jobCategory":"Pro Hockey","tourName":"NHL","majorTier":"Major","skillLabels":["Skating","Shooting","Passing","Checking","Focus","Stamina"],"athletes":[{"name":"Connor McDavid","country":"CAN","position":"Center","rating":96,"seedRank":1},{"name":"Nathan MacKinnon","country":"CAN","position":"Center","rating":94,"seedRank":2},{"name":"Leon Draisaitl","country":"GER","position":"Center","rating":93,"seedRank":3},{"name":"Cale Makar","country":"CAN","position":"Defense","rating":93,"seedRank":4},{"name":"Auston Matthews","country":"USA","position":"Center","rating":92,"seedRank":5},{"name":"Igor Shesterkin","country":"RUS","position":"Goaltender","rating":92,"seedRank":6},{"name":"David Pastrnak","country":"CZE","position":"Right wing","rating":91,"seedRank":7}],"tournaments":[{"id":"stanley","name":"Stanley Cup Finals","tier":"Major","rounds":4,"basePrize":24000,"venue":"NHL"},{"id":"winter","name":"Winter Classic","tier":"Showcase","rounds":2,"basePrize":9000,"venue":"NHL"},{"id":"worlds","name":"IIHF World Championship","tier":"International","rounds":3,"basePrize":14000,"venue":"IIHF"},{"id":"worldcup","name":"World Cup of Hockey","tier":"International","rounds":3,"basePrize":15000,"venue":"World"},{"id":"juniors","name":"IIHF World Juniors","tier":"Youth","rounds":3,"basePrize":9000,"venue":"IIHF"},{"id":"chl","name":"Champions Hockey League","tier":"Club","rounds":3,"basePrize":10000,"venue":"Europe"}]},"cricket":{"id":"cricket","name":"Cricket","icon":"assets/sports/cricket/cricket.png","tagline":"From the nets to the World Cup","jobTitle":"Cricket Player","jobCategory":"Pro Cricket","tourName":"ICC Circuit","majorTier":"Major","skillLabels":["Batting","Bowling","Fielding","Running","Focus","Stamina"],"athletes":[{"name":"Virat Kohli","country":"IND","position":"Batter","rating":94,"seedRank":1},{"name":"Jasprit Bumrah","country":"IND","position":"Bowler","rating":94,"seedRank":2},{"name":"Pat Cummins","country":"AUS","position":"Bowler","rating":92,"seedRank":3},{"name":"Rohit Sharma","country":"IND","position":"Batter","rating":92,"seedRank":4},{"name":"Travis Head","country":"AUS","position":"Batter","rating":91,"seedRank":5},{"name":"Babar Azam","country":"PAK","position":"Batter","rating":90,"seedRank":6},{"name":"Ben Stokes","country":"ENG","position":"All-rounder","rating":90,"seedRank":7}],"tournaments":[{"id":"cwc","name":"ICC Cricket World Cup","tier":"Major","rounds":4,"basePrize":22000,"venue":"ICC ODI"},{"id":"ashes","name":"Ashes Series","tier":"Rivalry","rounds":3,"basePrize":16000,"venue":"AUS vs ENG"},{"id":"ipl","name":"Indian Premier League","tier":"League","rounds":3,"basePrize":18000,"venue":"India"},{"id":"t20wc","name":"T20 World Cup","tier":"Major","rounds":3,"basePrize":18000,"venue":"ICC T20"},{"id":"champions","name":"ICC Champions Trophy","tier":"Major","rounds":3,"basePrize":16000,"venue":"ICC"},{"id":"bgt","name":"Border-Gavaskar Trophy","tier":"Test","rounds":3,"basePrize":15000,"venue":"AUS vs IND"},{"id":"wtc","name":"World Test Championship","tier":"Major","rounds":4,"basePrize":20000,"venue":"ICC Test"}]},"rugby":{"id":"rugby","name":"Rugby","icon":"assets/sports/rugby/rugby.png","tagline":"From the club to the Rugby World Cup","jobTitle":"Rugby Player","jobCategory":"Pro Rugby","tourName":"World Rugby","majorTier":"Major","skillLabels":["Tackling","Carrying","Kicking","Speed","Focus","Stamina"],"athletes":[{"name":"Antoine Dupont","country":"FRA","position":"Scrum-half","rating":95,"seedRank":1},{"name":"Ardie Savea","country":"NZL","position":"Flanker","rating":92,"seedRank":2},{"name":"Siya Kolisi","country":"RSA","position":"Flanker","rating":92,"seedRank":3},{"name":"Eben Etzebeth","country":"RSA","position":"Lock","rating":92,"seedRank":4},{"name":"Beauden Barrett","country":"NZL","position":"Full-back","rating":91,"seedRank":5},{"name":"Maro Itoje","country":"ENG","position":"Lock","rating":91,"seedRank":6},{"name":"Owen Farrell","country":"ENG","position":"Fly-half","rating":90,"seedRank":7}],"tournaments":[{"id":"rwc","name":"Rugby World Cup","tier":"Major","rounds":4,"basePrize":22000,"venue":"World Rugby"},{"id":"sixnations","name":"Six Nations","tier":"Championship","rounds":3,"basePrize":16000,"venue":"Europe"},{"id":"rugbychamp","name":"The Rugby Championship","tier":"Championship","rounds":3,"basePrize":16000,"venue":"Southern Hemisphere"},{"id":"lions","name":"British & Irish Lions Tour","tier":"Tour","rounds":3,"basePrize":15000,"venue":"Lions"},{"id":"superrugby","name":"Super Rugby","tier":"League","rounds":3,"basePrize":12000,"venue":"Oceania"},{"id":"top14","name":"Top 14","tier":"League","rounds":3,"basePrize":12000,"venue":"France"}]},"volleyball":{"id":"volleyball","name":"Volleyball","icon":"assets/sports/volleyball/volleyball.png","tagline":"From the beach to the world stage","jobTitle":"Volleyball Player","jobCategory":"Pro Volleyball","tourName":"FIVB Tour","majorTier":"Major","skillLabels":["Spiking","Serving","Blocking","Setting","Focus","Stamina"],"athletes":[{"name":"Wilfredo León","country":"POL","position":"Outside hitter","rating":94,"seedRank":1},{"name":"Paola Egonu","country":"ITA","position":"Opposite","rating":94,"seedRank":2},{"name":"Earvin Ngapeth","country":"FRA","position":"Outside hitter","rating":92,"seedRank":3},{"name":"Gabriela Guimarães","country":"BRA","position":"Outside hitter","rating":92,"seedRank":4},{"name":"Simone Giannelli","country":"ITA","position":"Setter","rating":91,"seedRank":5},{"name":"Chiaka Ogbogu","country":"USA","position":"Middle blocker","rating":90,"seedRank":6}],"tournaments":[{"id":"fivbwc","name":"FIVB World Championship","tier":"Major","rounds":4,"basePrize":18000,"venue":"FIVB"},{"id":"olympics","name":"Olympic Games","tier":"Major","rounds":4,"basePrize":22000,"venue":"IOC"},{"id":"vnl","name":"Volleyball Nations League","tier":"League","rounds":3,"basePrize":12000,"venue":"FIVB"},{"id":"cev","name":"CEV Champions League","tier":"Club","rounds":3,"basePrize":14000,"venue":"Europe"},{"id":"superlega","name":"Italian SuperLega","tier":"League","rounds":3,"basePrize":12000,"venue":"Italy"},{"id":"superliga","name":"Brazilian Superliga","tier":"League","rounds":3,"basePrize":11000,"venue":"Brazil"},{"id":"worldcup","name":"FIVB World Cup","tier":"Major","rounds":3,"basePrize":14000,"venue":"FIVB"}]},"swimming":{"id":"swimming","name":"Swimming","icon":"assets/sports/swimming/swimming.png","tagline":"From the lanes to Olympic gold","jobTitle":"Swimmer","jobCategory":"Pro Swimming","tourName":"World Aquatics","majorTier":"Major","skillLabels":["Starts","Turns","Sprint","Endurance","Focus","Stroke"],"athletes":[{"name":"Léon Marchand","country":"FRA","position":"Medley","rating":95,"seedRank":1},{"name":"Katie Ledecky","country":"USA","position":"Freestyle","rating":95,"seedRank":2},{"name":"Summer McIntosh","country":"CAN","position":"Medley","rating":93,"seedRank":3},{"name":"Pan Zhanle","country":"CHN","position":"Freestyle","rating":93,"seedRank":4},{"name":"Mollie O'Callaghan","country":"AUS","position":"Freestyle","rating":92,"seedRank":5},{"name":"Regan Smith","country":"USA","position":"Backstroke","rating":92,"seedRank":6},{"name":"Kyle Chalmers","country":"AUS","position":"Freestyle","rating":91,"seedRank":7}],"tournaments":[{"id":"worlds","name":"World Aquatics Championships","tier":"Major","rounds":3,"basePrize":16000,"venue":"World Aquatics"},{"id":"olympics","name":"Olympic Games","tier":"Major","rounds":4,"basePrize":22000,"venue":"IOC"},{"id":"worldcup","name":"Swimming World Cup","tier":"Circuit","rounds":3,"basePrize":10000,"venue":"World Aquatics"},{"id":"european","name":"European Aquatics Championships","tier":"International","rounds":3,"basePrize":11000,"venue":"Europe"},{"id":"panpac","name":"Pan Pacific Championships","tier":"International","rounds":3,"basePrize":12000,"venue":"Pacific"},{"id":"commonwealth","name":"Commonwealth Games","tier":"Games","rounds":3,"basePrize":10000,"venue":"Commonwealth"},{"id":"shortcourse","name":"World Short Course Championships","tier":"Major","rounds":3,"basePrize":12000,"venue":"World Aquatics"}]},"gymnastics":{"id":"gymnastics","name":"Gymnastics","icon":"assets/sports/gymnastics/gymnastics.png","tagline":"From the gym to the world mat","jobTitle":"Gymnast","jobCategory":"Pro Gymnastics","tourName":"FIG Circuit","majorTier":"Major","skillLabels":["Tumbling","Balance","Flexibility","Strength","Focus","Stamina"],"athletes":[{"name":"Simone Biles","country":"USA","position":"All-around","rating":96,"seedRank":1},{"name":"Rebeca Andrade","country":"BRA","position":"All-around","rating":94,"seedRank":2},{"name":"Daiki Hashimoto","country":"JPN","position":"All-around","rating":93,"seedRank":3},{"name":"Sunisa Lee","country":"USA","position":"Uneven bars","rating":92,"seedRank":4},{"name":"Zhang Boheng","country":"CHN","position":"All-around","rating":92,"seedRank":5},{"name":"Carlos Yulo","country":"PHI","position":"Floor","rating":92,"seedRank":6}],"tournaments":[{"id":"worlds","name":"World Artistic Gymnastics Championships","tier":"Major","rounds":3,"basePrize":16000,"venue":"FIG"},{"id":"olympics","name":"Olympic Games","tier":"Major","rounds":4,"basePrize":22000,"venue":"IOC"},{"id":"worldcup","name":"FIG World Cup Series","tier":"Circuit","rounds":2,"basePrize":8000,"venue":"FIG"},{"id":"european","name":"European Championships","tier":"International","rounds":3,"basePrize":11000,"venue":"Europe"},{"id":"panam","name":"Pan American Championships","tier":"Regional","rounds":2,"basePrize":8000,"venue":"Americas"},{"id":"asian","name":"Asian Championships","tier":"Regional","rounds":2,"basePrize":8000,"venue":"Asia"},{"id":"allaround","name":"FIG All-Around Final","tier":"Premier","rounds":2,"basePrize":12000,"venue":"FIG"}]},"cycling":{"id":"cycling","name":"Cycling","icon":"assets/sports/cycling/cycling.png","tagline":"From the first pedal to the Grand Tour","jobTitle":"Cyclist","jobCategory":"Pro Cycling","tourName":"UCI WorldTour","majorTier":"Grand Tour","skillLabels":["Climbing","Sprinting","Time trial","Descending","Focus","Stamina"],"athletes":[{"name":"Tadej Pogačar","country":"SLO","position":"All-rounder","rating":96,"seedRank":1},{"name":"Jonas Vingegaard","country":"DEN","position":"Climber","rating":94,"seedRank":2},{"name":"Remco Evenepoel","country":"BEL","position":"Time trial","rating":93,"seedRank":3},{"name":"Wout van Aert","country":"BEL","position":"All-rounder","rating":92,"seedRank":4},{"name":"Mathieu van der Poel","country":"NED","position":"Classics","rating":92,"seedRank":5},{"name":"Primož Roglič","country":"SLO","position":"Climber","rating":90,"seedRank":6},{"name":"Egan Bernal","country":"COL","position":"Climber","rating":89,"seedRank":7}],"tournaments":[{"id":"tdf","name":"Tour de France","tier":"Grand Tour","rounds":4,"basePrize":22000,"venue":"France"},{"id":"giro","name":"Giro d'Italia","tier":"Grand Tour","rounds":4,"basePrize":18000,"venue":"Italy"},{"id":"vuelta","name":"Vuelta a España","tier":"Grand Tour","rounds":4,"basePrize":18000,"venue":"Spain"},{"id":"worlds","name":"UCI Road World Championships","tier":"Major","rounds":3,"basePrize":16000,"venue":"UCI"},{"id":"roubaix","name":"Paris-Roubaix","tier":"Monument","rounds":2,"basePrize":14000,"venue":"France"},{"id":"flanders","name":"Tour of Flanders","tier":"Monument","rounds":2,"basePrize":14000,"venue":"Belgium"},{"id":"dauphine","name":"Critérium du Dauphiné","tier":"Prep","rounds":3,"basePrize":9000,"venue":"France"}]},"esports":{"id":"esports","name":"Esports","icon":"assets/sports/esports/esports.png","tagline":"From ranked matches to the world stage","jobTitle":"Esports Player","jobCategory":"Esports","tourName":"Pro Circuit","majorTier":"Major","skillLabels":["Aim","Game sense","Reflexes","Strategy","Focus","Stamina"],"athletes":[{"name":"Faker","country":"KOR","position":"Mid laner","rating":96,"seedRank":1},{"name":"Chovy","country":"KOR","position":"Mid laner","rating":94,"seedRank":2},{"name":"ZywOo","country":"FRA","position":"AWPer","rating":94,"seedRank":3},{"name":"s1mple","country":"UKR","position":"AWPer","rating":92,"seedRank":4},{"name":"TenZ","country":"CAN","position":"Duelist","rating":92,"seedRank":5},{"name":"Nisha","country":"POL","position":"Mid laner","rating":91,"seedRank":6},{"name":"Arteezy","country":"CAN","position":"Carry","rating":90,"seedRank":7}],"tournaments":[{"id":"lolworlds","name":"League of Legends World Championship","tier":"Major","rounds":4,"basePrize":25000,"venue":"Riot Games"},{"id":"msi","name":"Mid-Season Invitational","tier":"Major","rounds":3,"basePrize":18000,"venue":"Riot Games"},{"id":"ti","name":"The International","tier":"Major","rounds":4,"basePrize":25000,"venue":"Dota 2"},{"id":"valorant","name":"Valorant Champions","tier":"Major","rounds":4,"basePrize":20000,"venue":"Riot Games"},{"id":"cs2","name":"CS2 Major","tier":"Major","rounds":4,"basePrize":20000,"venue":"Counter-Strike"},{"id":"evo","name":"EVO Championship","tier":"Fighting","rounds":3,"basePrize":12000,"venue":"Las Vegas"},{"id":"katowice","name":"IEM Katowice","tier":"Premier","rounds":3,"basePrize":15000,"venue":"Poland"}]}}};
  const SKILL_KEYS = ["power", "accuracy", "speed", "agility", "mental", "stamina"];
  const COACHES = [
    { level: 0, name: "No coach (self-training)", cost: 0, mult: 1 },
    { level: 1, name: "Local coach", cost: 40, mult: 1.3 },
    { level: 2, name: "Tour coach", cost: 150, mult: 1.7 },
    { level: 3, name: "Elite coach", cost: 500, mult: 2.2 },
  ];
  let loaded = false;
  let coachBack = null;
  let athleteOpen = null;

  const loadData = () => {
    if (loaded) return;
    loaded = true;
    try {
      if (typeof fetch === "function") fetch("sports/careers.json").then((r) => r.ok ? r.json() : null).then((j) => {
        if (j && j.sports && typeof j.sports === "object") { DATA.sports = j.sports; if (Array.isArray(j.sources)) DATA.sources = j.sources; }
      }).catch(() => {});
    } catch (e) {}
  };
  const defOf = (id) => (DATA.sports || {})[id] || null;
  const sports = () => ORDER.map(defOf).filter(Boolean);
  const coachOf = (c) => COACHES.find((x) => x.level === Number(c.coachLevel)) || COACHES[0];
  const teamName = (def) => {
    try { if (typeof state !== "undefined" && state.country && window.COUNTRIES && window.COUNTRIES[state.country]) return `${window.COUNTRIES[state.country][0]} national ${def.name} team`; } catch (e) {}
    return `National ${def.name} team`;
  };
  const fresh = () => ({
    active: false, retired: false, stage: "Youth", year: -1, sessions: 0, coachLevel: 0, interviewsLeft: 2, lateStart: false,
    stats: { overall: 45, fitness: 55, technique: 45, mentality: 50, form: 60, injuryRisk: 5, power: 40, accuracy: 40, speed: 40, agility: 40, mental: 40, stamina: 45 },
    agent: null, sponsors: [], earnings: 0, prizeTotal: 0, expenses: 0, titles: 0, trophies: [],
    history: [], eventsLog: [], legacy: { hallOfFame: false }, rankPoints: 0, lastResult: null, retiredAt: null,
    pbs: {}, records: { bestRank: null, bestSeasonWins: 0, majors: 0 }, sponsorAskedYear: null,
  });
  const sc = (id) => {
    if (typeof state === "undefined") return null;
    if (!state.sportsCareers || typeof state.sportsCareers !== "object") state.sportsCareers = {};
    const all = state.sportsCareers;
    const c = (all[id] ||= fresh());
    const f = fresh();
    Object.keys(f).forEach((k) => { if (c[k] == null) c[k] = f[k]; });
    if (!c.stats || typeof c.stats !== "object") c.stats = { ...f.stats };
    Object.keys(f.stats).forEach((k) => { if (typeof c.stats[k] !== "number" || !isFinite(c.stats[k])) c.stats[k] = f.stats[k]; });
    if (!Array.isArray(c.sponsors)) c.sponsors = [];
    if (!Array.isArray(c.trophies)) c.trophies = [];
    if (!Array.isArray(c.history)) c.history = [];
    if (!Array.isArray(c.eventsLog)) c.eventsLog = [];
    if (!c.legacy || typeof c.legacy !== "object") c.legacy = { hallOfFame: false };
    if (!c.pbs || typeof c.pbs !== "object") c.pbs = {};
    if (!c.records || typeof c.records !== "object") c.records = { ...f.records };
    if (c.interviewsLeft == null) c.interviewsLeft = 2;
    if (c.rankPoints == null) c.rankPoints = 0;
    return c;
  };
  const overallOf = (s) => Math.round((s.power + s.accuracy + s.speed + s.agility + s.mental + s.stamina + s.fitness + s.technique + s.mentality) / 9);
  const worldRank = (c) => (c.rankPoints > 0 ? Math.max(1, 80 - Math.floor(c.rankPoints / 150)) : null);
  const skillName = (def, key) => def.skillLabels[SKILL_KEYS.indexOf(key)] || key;
  const startStage = () => (state.age <= 17 ? "Youth" : "Amateur");
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "›");

  const show = (title, back, html) => {
    if (typeof sList === "undefined" || !sList) return;
    try { if (typeof syncProfile === "function") syncProfile(); } catch (e) {}
    if (typeof sTitle !== "undefined") sTitle.textContent = title;
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = back || closeSports;
    }
    sList.innerHTML = html;
    sList.scrollTop = 0;
    try { if (typeof screen !== "undefined") screen.classList.add("open"); } catch (e) {}
  };
  const row = (attrs, icon, title, sub, dis) => `<div class="row${dis ? " dis" : ""}" ${attrs}>${icon ? `<img src="${icon}" onerror="this.onerror=null;this.src='${FALLBACK}'" alt="">` : ""}<div class="t"><b>${title}</b><span>${sub || ""}</span></div>${dis ? "" : chev()}</div>`;
  const backRow = (label) => row('data-a="back"', "emoji/1f4cb.png", "Back", label);

  function ensureYear(c, def) {
    if (c.year === state.age) return;
    c.year = state.age;
    c.sessions = 0;
    c.interviewsLeft = 2;
    c.sponsors.forEach((sp) => { const pay = Math.round(priceOf(sp.pay)); state.money = (Number(state.money) || 0) + pay; c.earnings += pay; sayIt(`My sponsor ${sp.name} paid ${money(pay)} this year.`); });
    if (c.agent && Math.random() < 0.15) {
      const cut = Math.max(50, Math.round((Number(state.money) || 0) * 0.03));
      state.money = Math.max(0, (Number(state.money) || 0) - cut);
      c.expenses += cut;
      sayIt(`My agent ${c.agent.name} took an extra ${money(cut)} in hidden fees.`);
    }
    if (c.trophies.length >= 2 && !c.legacy.hallOfFame) {
      c.legacy.hallOfFame = true;
      sayIt(`I was inducted into the ${def.name} Hall of Fame.`);
      noticeIt("Hall of Fame", `Your ${def.name} legacy earned a place in the Hall of Fame.`, null, false);
    }
    syncJob(def.id, c);
  }

  function openSport(id) {
    loadData();
    const def = defOf(id); if (!def) return;
    const c = sc(id);
    ensureYear(c, def);
    if (!c.active && c.retired) return retiredScreen(id);
    if (!c.active) return hub0(id);
    screenHub(id);
  }
  function hub0(id) {
    const def = defOf(id), c = sc(id);
    const late = state.age >= 30;
    const html =
      `<div class="sec">${esc(def.name)}</div>` +
      `<div class="row sm" style="display:block"><b>${esc(def.name)} Career</b><span>${esc(def.tagline)}.</span></div>` +
      row('data-a="begin"', def.icon, `Start a ${esc(def.name)} career`, `Youth and amateur pathway, then the pro tour · age ${state.age} · ${startStage()}${late ? " · late start" : ""}`) +
      (c.retired ? row('data-a="comeback"', def.icon, "Start a Comeback", "Return keeping your history, trophies and earnings") : "") +
      (c.retired ? row('data-a="legacy"', "emoji/1f4dc.png", "Legacy & History", "Trophies, records and Hall of Fame") : "");
    show(`${def.name.toUpperCase()} CAREER`, closeSports, html);
    const begin = sList.querySelector('[data-a="begin"]');
    if (begin) begin.onclick = () => { if (state.age < 12) return noticeIt("Too young", `You can start the ${def.name} pathway at age 12.`, null, true); start(id); };
    const cb = sList.querySelector('[data-a="comeback"]'); if (cb) cb.onclick = () => comeback(id);
    const lg = sList.querySelector('[data-a="legacy"]'); if (lg) lg.onclick = () => legacyScreen(id);
  }
  function start(id) {
    const def = defOf(id), c = sc(id);
    if (!def) return { ok: false, reason: "sport" };
    if (c.active) return openSport(id);
    if (state.prison) { noticeIt(def.name, "You cannot start from prison.", null, true); return { ok: false, reason: "prison" }; }
    if (state.age < 12) { noticeIt("Too young", `You can start the ${def.name} pathway at age 12.`, null, true); return { ok: false, reason: "age" }; }
    const late = state.age >= 30;
    c.active = true; c.retired = false; c.stage = startStage(); c.lateStart = late;
    c.year = state.age; c.sessions = 0; c.interviewsLeft = 2;
    if (late) {
      sayIt(`I started ${def.name} late. The tour is a step faster, so my progress will be harder.`);
      noticeIt("Late start", `At your age the academy doors are closed, but you can still start ${def.name} as an amateur. Progress is slower and the climb is harder.`, null, true);
    } else sayIt(`I started my ${def.name} career in the ${c.stage} stage.`);
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
    openSport(id);
    return { ok: true, stage: c.stage, lateStart: late };
  }
  function screenHub(id) {
    const def = defOf(id), c = sc(id), s = c.stats;
    s.overall = overallOf(s);
    const rk = worldRank(c);
    const html =
      `<div class="sec">${esc(c.stage)} · ${esc(def.tourName)}</div>` +
      `<div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px"><b>${esc(state.first || "Player")} ${esc(state.last || "")}</b><span style="opacity:.75">Overall ${s.overall} · Fitness ${s.fitness}% · Form ${s.form} · Injury risk ${s.injuryRisk}%${rk ? " · World #" + rk : ""}</span><span style="opacity:.6;margin-top:4px">Coach: ${esc(coachOf(c).name)}${c.agent ? " · Agent: " + esc(c.agent.name) : ""} · Earnings ${money(c.earnings)}</span></div>` +
      `<div class="sec">Work</div>` +
      row('data-a="train"', "emoji/1f3cb-fe0f.png", "Training", `${8 - c.sessions} sessions left this year · coach: ${esc(coachOf(c).name)}`) +
      row('data-a="rtrain"', def.icon, "Coach and team", `${esc(coachOf(c).name)} · Team: ${esc(teamName(def))}`) +
      row('data-a="compete"', def.icon, "Tournaments", def.tournaments.slice(0, 3).map((t) => esc(t.name)).join(", ") + " and more") +
      row('data-a="skills"', "emoji/1f4c8.png", "Skills", `Overall ${s.overall} · six ${esc(def.name)} skills`) +
      row('data-a="pbs"', "emoji/1f4ca.png", "Personal bests", `${Object.keys(c.pbs).length} event${Object.keys(c.pbs).length === 1 ? "" : "s"} on record`) +
      row('data-a="records"', "emoji/1f3c6.png", "Records and rankings", `${c.titles} title${c.titles === 1 ? "" : "s"} · ${rk ? "World #" + rk : "Unranked"} · ${c.rankPoints} points`) +
      row('data-a="interview"', "emoji/1f3a4.png", "Interview", c.interviewsLeft > 0 ? `Talk to the press · ${c.interviewsLeft} left this year` : "No interviews left this year") +
      row('data-a="agent"', "emoji/1f4b0.png", "Sponsors", c.sponsors.length ? `${c.sponsors.length} sponsor${c.sponsors.length === 1 ? "" : "s"}${c.agent ? " · agent " + esc(c.agent.name) : ""}` : "Sponsors and agent") +
      row('data-a="legacy"', "emoji/1f4dc.png", "Legacy & History", `${c.history.length} events · ${c.trophies.length} trophies${c.legacy.hallOfFame ? " · Hall of Fame" : ""}`) +
      row('data-a="retire"', "emoji/1f6d1.png", "Retire", "Step away and keep your legacy");
    show(`${def.name.toUpperCase()} CAREER`, closeSports, html);
    const on = (a, fn) => { const el = sList.querySelector(`[data-a="${a}"]`); if (el && !el.classList.contains("dis")) el.onclick = fn; };
    on("train", () => trainScreen(id)); on("compete", () => competeScreen(id)); on("agent", () => agentScreen(id));
    on("rtrain", () => { coachBack = () => screenHub(id); coachScreen(id); }); on("legacy", () => legacyScreen(id));
    on("skills", () => skillsScreen(id)); on("pbs", () => pbsScreen(id)); on("records", () => rankingsScreen(id)); on("interview", () => interview(id));
    on("retire", () => { const r = retire(id); noticeIt("Retired", `You retired from ${def.name}. History, trophies and earnings are kept. Start a comeback anytime.`, () => openSport(id), false); return r; });
  }
  function trainScreen(id) {
    const def = defOf(id), c = sc(id); ensureYear(c, def); const co = coachOf(c);
    const html = `<div class="sec">Training · ${8 - c.sessions} of 8 sessions left · ${esc(co.name)} (x${co.mult}, ${money(priceOf(co.cost))}/session)</div>` +
      SKILL_KEYS.map((k) => row(`data-t="${k}"`, def.icon, esc(skillName(def, k)), `Level ${Math.round(c.stats[k])} · trains ${esc(skillName(def, k).toLowerCase())} and overall`)).join("") +
      `<div class="sec">Overtraining raises injury risk above 6 sessions.</div>` +
      row('data-a="coach"', "emoji/1f3c5.png", "Change Coach", esc(co.name)) +
      row('data-a="back"', "emoji/1f4cb.png", "Back", `${def.name} hub`);
    show(`${def.name.toUpperCase()} TRAINING`, () => screenHub(id), html);
    sList.querySelectorAll("[data-t]").forEach((el) => (el.onclick = () => { const r = train(id, el.dataset.t); if (r && r.ok) return trainScreen(id); }));
    const cg = sList.querySelector('[data-a="coach"]'); if (cg) cg.onclick = () => { coachBack = () => trainScreen(id); coachScreen(id); };
    sList.querySelector('[data-a="back"]').onclick = () => screenHub(id);
  }
  function coachScreen(id) {
    const def = defOf(id), c = sc(id);
    const back = coachBack || (() => screenHub(id));
    const html = `<div class="sec">Coach and team</div>` +
      `<div class="row dis"><div class="t"><b>${esc(teamName(def))}</b><span>${esc(coachOf(c).name)} · gains x${coachOf(c).mult} · ${money(priceOf(coachOf(c).cost))}/session</span></div></div>` +
      `<div class="sec">Coach levels (paid per training session)</div>` +
      COACHES.map((co) => row(`data-c="${co.level}"`, "emoji/1f3c5.png", `${esc(co.name)}${co.level === Number(c.coachLevel) ? " · current" : ""}`, `${money(priceOf(co.cost))}/session · gains x${co.mult}`)).join("") +
      row('data-a="back"', "emoji/1f4cb.png", "Back", `${def.name} hub`);
    show(`${def.name.toUpperCase()} COACH`, back, html);
    sList.querySelectorAll("[data-c]").forEach((el) => (el.onclick = () => { c.coachLevel = Number(el.dataset.c); sayIt(`I set my ${def.name} coach to ${coachOf(c).name}.`); coachScreen(id); }));
    sList.querySelector('[data-a="back"]').onclick = back;
  }
  function train(id, skill) {
    const def = defOf(id), c = sc(id); ensureYear(c, def); const s = c.stats;
    if (!SKILL_KEYS.includes(skill)) return { ok: false, reason: "unknown skill" };
    if (c.sessions >= 8) { noticeIt("Rest", "You already did 8 training sessions this year.", null, true); return { ok: false, reason: "no sessions" }; }
    const co = coachOf(c); const cost = priceOf(co.cost);
    if ((Number(state.money) || 0) < cost) { noticeIt("No money", `You need ${money(cost)} for ${co.name}.`, null, true); return { ok: false, reason: "money" }; }
    state.money = (Number(state.money) || 0) - cost; c.expenses += cost;
    const lateMul = c.lateStart || state.age >= 30 ? 0.6 : 1;
    const gain = Math.max(1, Math.round(ri(2, 5) * co.mult * lateMul));
    const before = s[skill]; s[skill] = clamp(s[skill] + gain, 5, 99);
    s.fitness = clamp(s.fitness + 1, 5, 99); s.technique = clamp(s.technique + Math.max(0, Math.round(gain / 2)), 5, 99);
    c.sessions++;
    let overtrained = false;
    if (c.sessions > 6) {
      s.injuryRisk = clamp(s.injuryRisk + 8, 0, 80); s.form = clamp(s.form - 6, 0, 100);
      if (Math.random() < 0.25) { overtrained = true; s.fitness = clamp(s.fitness - 12, 5, 99); s.form = clamp(s.form - 12, 0, 100); sayIt("I overtrained and picked up a minor injury."); }
    }
    s.overall = overallOf(s);
    sayIt(`I trained ${skillName(def, skill).toLowerCase()}: ${before} → ${s[skill]}.`);
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
    return { ok: true, skill, gain: s[skill] - before, cost, sessionsLeft: 8 - c.sessions, overtrained };
  }
  function skillsScreen(id) {
    const def = defOf(id), c = sc(id), s = c.stats;
    const rows = [...SKILL_KEYS.map((k) => [skillName(def, k), s[k]]), ["Fitness", s.fitness], ["Technique", s.technique], ["Mentality", s.mentality], ["Form", s.form]];
    const bars = rows.map(([nm, val]) => `<div style="display:flex;align-items:center;gap:8px;margin:5px 0"><span style="width:112px">${esc(nm)}</span><div style="flex:1;height:8px;border-radius:4px;background:#2a2e38;overflow:hidden"><div style="height:100%;width:${clamp(val, 0, 100)}%;background:${val >= 80 ? "#1fa34a" : val >= 60 ? "#e0a21b" : "#a33a3a"}"></div></div><b style="width:26px;text-align:right">${Math.round(val)}</b></div>`).join("");
    const html = `<div class="sec">${esc(def.name)} skills · Overall ${overallOf(s)} · Injury risk ${s.injuryRisk}%</div><div class="row" style="flex-direction:column;align-items:stretch;height:auto;padding:10px 14px">${bars}</div>` + backRow(`${def.name} hub`);
    show(`${def.name.toUpperCase()} SKILLS`, () => screenHub(id), html);
    sList.querySelector('[data-a="back"]').onclick = () => screenHub(id);
  }
  function pbsScreen(id) {
    const def = defOf(id), c = sc(id);
    const list = def.tournaments.map((t) => {
      const p = c.pbs[t.id];
      const txt = p ? `${p.final ? "Champion" : "Reached round " + (p.wins + 1)} · ${p.year} · best ${p.wins}/${p.rounds}` : "No result yet";
      return `<div class="row dis"><div class="t"><b>${esc(t.name)}</b><span>${esc(txt)}</span></div></div>`;
    }).join("");
    const html = `<div class="sec">Personal bests</div>${list}<div class="sec">Career records</div>` +
      `<div class="row dis"><div class="t"><b>${esc(def.majorTier)} titles</b><span>${c.records.majors || 0}</span></div></div>` +
      `<div class="row dis"><div class="t"><b>Best season wins</b><span>${c.records.bestSeasonWins || 0}</span></div></div>` + backRow(`${def.name} hub`);
    show(`${def.name.toUpperCase()} PERSONAL BESTS`, () => screenHub(id), html);
    sList.querySelector('[data-a="back"]').onclick = () => screenHub(id);
  }
  function rankingsScreen(id) {
    const def = defOf(id), c = sc(id); const rk = worldRank(c);
    const list = def.athletes.slice().sort((a, b) => a.seedRank - b.seedRank).map((a) => `<div class="row dis"><img src="${AVATAR}" onerror="this.onerror=null;this.src='${FALLBACK}'" alt=""><div class="t"><b>#${a.seedRank} ${esc(a.name)}</b><span>${esc(a.country)} · ${esc(a.position)}</span></div></div>`).join("");
    const html = `<div class="sec">Your ranking</div>` +
      `<div class="row dis"><div class="t"><b>World rank</b><span>${rk ? "#" + rk : "Unranked"} · ${c.rankPoints} points</span></div></div>` +
      `<div class="row dis"><div class="t"><b>Best rank</b><span>${c.records.bestRank ? "#" + c.records.bestRank : "-"}</span></div></div>` +
      `<div class="row dis"><div class="t"><b>Tour titles</b><span>${c.titles} · ${esc(def.majorTier)} ${c.records.majors || 0}</span></div></div>` +
      `<div class="sec">${esc(def.name)} world rankings</div>${list}` + backRow(`${def.name} hub`);
    show("RECORDS AND RANKINGS", () => screenHub(id), html);
    sList.querySelector('[data-a="back"]').onclick = () => screenHub(id);
  }
  function baseEventsFor(def) {
    const id = def.id, n = def.name, c = () => sc(id);
    const ev = (title, lead, choices) => ({ title, lead, choices });
    return {
      media: ev("Media Interview", `A reporter asks about your ${n} season.`, [["Stay humble", () => { c().stats.mentality = clamp(c().stats.mentality + 2, 5, 99); sayIt(`I gave a humble ${n} media interview.`); }], ["Make a bold promise", () => { c().stats.form = clamp(c().stats.form + 5, 0, 100); sayIt("I made a bold promise in a media interview."); }]]),
      rivalry: ev("Rivalry", `A rival calls you out before the next ${n} event.`, [["Answer in competition", () => { c().stats.mentality = clamp(c().stats.mentality + 3, 5, 99); sayIt("I answered my rival in competition."); }], ["Ignore the talk", () => { c().stats.form = clamp(c().stats.form + 3, 0, 100); sayIt("I ignored my rival's talk."); }]]),
      fan: ev("Fan Moment", "A young fan asks for your autograph after practice.", [["Sign it", () => { c().stats.mentality = clamp(c().stats.mentality + 2, 5, 99); sayIt("I signed an autograph for a young fan."); }], ["Walk past", () => { c().stats.form = clamp(c().stats.form - 2, 0, 100); sayIt("I walked past a young fan."); }]]),
      record: ev("Record Broken", `You set a new personal ${n} record!`, [["Celebrate it", () => { c().rankPoints += 150; sayIt("I broke a personal record."); }], ["Stay focused", () => { c().stats.mentality = clamp(c().stats.mentality + 3, 5, 99); sayIt("I stayed focused after breaking a record."); }]]),
      injury: ev("Injury Setback", `A minor injury is limiting your ${n} training. What now?`, [["Rest and recover", () => { c().stats.injuryRisk = clamp(c().stats.injuryRisk - 15, 0, 80); c().stats.fitness = clamp(c().stats.fitness + 4, 5, 99); sayIt("I rested to recover from a minor injury."); }], ["Play through it", () => { c().stats.injuryRisk = clamp(c().stats.injuryRisk + 12, 0, 80); sayIt("I played through the pain."); }]]),
      slump: ev("Slump", `You are in a bad run of ${n} form. What do you do?`, [["Extra practice", () => { c().stats.technique = clamp(c().stats.technique + 3, 5, 99); sayIt("I trained extra to break my slump."); }], ["Take a break", () => { c().stats.form = clamp(c().stats.form + 8, 0, 100); sayIt("I took a short break to reset my form."); }]]),
      callup: ev("National Team Call-Up", `Your country calls you up for the ${n} national team.`, [["Accept the call-up", () => { c().rankPoints += 100; sayIt("I accepted a national team call-up."); }], ["Skip this tie", () => { c().stats.fitness = clamp(c().stats.fitness + 5, 5, 99); sayIt("I skipped the national team tie to rest."); }]]),
      doping: ev("Doping Test", "You are selected for a random doping test.", [["Cooperate", () => { sayIt("I passed a doping test."); }], ["Delay the test", () => { c().stats.form = clamp(c().stats.form - 5, 0, 100); sayIt("I delayed the doping test and it hurt my focus."); }]]),
      rain: ev("Weather Delay in the Final", `Weather stops play in the ${n} final. What do you do?`, [["Stay focused and wait", () => { c().stats.mentality = clamp(c().stats.mentality + 2, 5, 99); sayIt("I stayed focused through the weather delay."); }], ["Complain to the officials", () => { c().stats.form = clamp(c().stats.form - 4, 0, 100); sayIt("I complained about the delay and lost focus."); }]]),
      racket: ev("Fine", `You broke your equipment after a bad moment. The ${n} tour fines you.`, [["Pay the fine", () => { const fine = priceOf(250); state.money = Math.max(0, (Number(state.money) || 0) - fine); c().expenses += fine; sayIt(`I paid a ${money(fine)} fine.`); }], ["Accept extra community work", () => { c().stats.mentality = clamp(c().stats.mentality + 2, 5, 99); sayIt("I accepted community work instead of paying the fine."); }]]),
      wildcard: ev("Wildcard Entry", `A major ${n} event offers you a wildcard entry. Accept?`, [["Accept the wildcard", () => { c().rankPoints += 120; c().stats.form = clamp(c().stats.form + 6, 0, 100); sayIt("I accepted a wildcard entry."); }], ["Decline and prepare", () => { c().stats.fitness = clamp(c().stats.fitness + 4, 5, 99); sayIt("I declined the wildcard to prepare better."); }]]),
      fiveSet: ev("Late Comeback", `You came back from behind to win a dramatic ${n} event!`, [["Celebrate the comeback", () => { c().stats.mentality = clamp(c().stats.mentality + 4, 5, 99); c().rankPoints += 60; sayIt("I celebrated a dramatic comeback win."); }], ["Rest and recover", () => { c().stats.fitness = clamp(c().stats.fitness + 6, 5, 99); sayIt("I rested after a dramatic comeback."); }]]),
    };
  }
  // [Sports Events] 300 new events per sport from sports-events.js (loaded as a dependency).
  const EVENT_CACHE = {};
  function eventsFor(def) {
    const id = def && def.id;
    if (!def || !id) return {};
    if (EVENT_CACHE[id]) return EVENT_CACHE[id];
    const base = baseEventsFor(def);
    try {
      if (window.FL_SPORTS_EVENTS) {
        const cat = FL_SPORTS_EVENTS.build(id, {
          getC: () => sc(id),
          name: def.name,
          skills: SKILL_KEYS,
          skillLabels: def.skillLabels,
          athletes: (def.athletes || []).map((a) => a.name),
          tournaments: (def.tournaments || []).map((t) => t.name),
        });
        if (cat) Object.assign(base, cat);
      }
    } catch (e) { console.warn("[sports-expansion-more] events", e); }
    EVENT_CACHE[id] = base;
    return base;
  }
  function runEvent(id, key, done) {
    const def = defOf(id), c = sc(id); if (!def || !c) return null;
    const pool = eventsFor(def);
    const evKey = pool[key] ? key : pick(Object.keys(pool));
    const ev = pool[evKey];
    c.eventsLog.push({ key: evKey, age: state.age });
    if (c.eventsLog.length > 50) c.eventsLog.shift();
    const choices = ev.choices.map(([label, fn]) => [label, () => { try { fn(); } finally { if (typeof done === "function") done(); } }]);
    if (typeof jCard === "function") jCard({ tag: def.name, title: ev.title, lead: ev.lead, choices });
    else { choices[0][1](); }
    return { key: evKey, title: ev.title };
  }
  function interview(id) {
    const def = defOf(id), c = sc(id); ensureYear(c, def);
    if (c.interviewsLeft <= 0) return noticeIt("Interviews", "The press has moved on for this year.", () => screenHub(id), true);
    c.interviewsLeft--;
    const mediaKeys = ["media", "rivalry", "fan", "record"];
    const newKeys = Object.keys(eventsFor(def)).filter((k) => k.indexOf("sp_") === 0);
    runEvent(id, Math.random() < 0.5 && newKeys.length ? pick(newKeys) : pick(mediaKeys), () => screenHub(id));
  }
  function agentScreen(id) {
    const def = defOf(id), c = sc(id);
    const candidates = [["Marta Vidal", 10], ["Dean Cole", 15], ["Sofia Kim", 20]];
    const sponsors = c.sponsors.length ? c.sponsors.map((sp) => `<div class="row dis"><div class="t"><b>${esc(sp.name)}</b><span>${money(sp.pay)}/year</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No sponsors yet</b><span>Win events to attract sponsors.</span></div></div>`;
    const html = `<div class="sec">Agent</div>` +
      (c.agent ? `<div class="row sm" style="display:block"><b>${esc(c.agent.name)}</b><span>Takes ${c.agent.cut}% of prize money. Agents can find sponsors, but some cheat with hidden fees.</span></div>` + row('data-a="fire"', "emoji/1f6ab.png", "Fire Agent", "Keep 100% of prize money") : `<div class="row dis"><div class="t"><b>No agent</b><span>An agent negotiates sponsors and takes a cut.</span></div></div>`) +
      `<div class="sec">Hire an agent</div>` + candidates.map(([n, cut], i) => row(`data-i="${i}"`, "emoji/1f91d.png", n, `${cut}% of prize money · finds sponsor offers`)).join("") +
      `<div class="sec">Sponsors</div>${sponsors}` +
      row('data-a="sponsor"', "emoji/1f4b0.png", "Look for a Sponsor", "One offer per year") + backRow(`${def.name} hub`);
    show(`${def.name.toUpperCase()} SPONSORS`, () => screenHub(id), html);
    sList.querySelectorAll("[data-i]").forEach((el) => (el.onclick = () => { const [n, cut] = candidates[+el.dataset.i]; c.agent = { name: n, cut }; sayIt(`I hired agent ${n} for ${cut}% of my prize money.`); agentScreen(id); }));
    const fire = sList.querySelector('[data-a="fire"]'); if (fire) fire.onclick = () => { c.agent = null; agentScreen(id); };
    const sp = sList.querySelector('[data-a="sponsor"]');
    if (sp) sp.onclick = () => {
      if (c.sponsorAskedYear === state.age) return noticeIt("Sponsors", "You already looked for a sponsor this year.", () => agentScreen(id), true);
      c.sponsorAskedYear = state.age;
      const pay = ri(1000, 5000) + c.titles * 500;
      const name = pick([`${def.name} Sportswear`, `${def.name} Energy`, "Champions Bank"]);
      const offer = { name, pay };
      if (typeof jCard === "function") jCard({ tag: "Sponsor", title: "Sponsor Offer", lead: `${esc(name)} offers ${money(offer.pay)} per year.`, choices: [["Accept", () => { c.sponsors.push(offer); sayIt(`I signed a sponsor deal with ${name}.`); agentScreen(id); }], ["Decline", () => agentScreen(id)]] });
      else { c.sponsors.push(offer); agentScreen(id); }
    };
    sList.querySelector('[data-a="back"]').onclick = () => screenHub(id);
  }
  function competeScreen(id) {
    const def = defOf(id), c = sc(id); ensureYear(c, def);
    const html = `<div class="sec">Choose an event · ${esc(c.stage)}</div>` +
      def.tournaments.map((t) => row(`data-tr="${t.id}"`, def.icon, `${esc(t.name)} · ${esc(t.tier)}`, `${esc(t.venue)} · ${t.rounds} rounds · base prize ${money(t.basePrize)}`)).join("") + backRow(`${def.name} hub`);
    show(`${def.name.toUpperCase()} TOURNAMENTS`, () => screenHub(id), html);
    sList.querySelectorAll("[data-tr]").forEach((el) => (el.onclick = () => { compete(id, el.dataset.tr); }));
    sList.querySelector('[data-a="back"]').onclick = () => screenHub(id);
  }
  function compete(id, eventId) {
    const def = defOf(id), c = sc(id); ensureYear(c, def);
    const t = def.tournaments.find((x) => x.id === eventId);
    if (!t) return { ok: false, reason: "unknown tournament" };
    const s = c.stats; s.overall = overallOf(s);
    if (!c.active) return { ok: false, reason: "inactive" };
    const late = c.lateStart || state.age >= 30;
    const travel = priceOf(400 + t.rounds * 100);
    if ((Number(state.money) || 0) < travel) { noticeIt("No money", `You need ${money(travel)} for travel and equipment.`, () => competeScreen(id), true); return { ok: false, reason: "money" }; }
    state.money -= travel; c.expenses += travel;
    const skillBonus = (s.power + s.accuracy) * 0.055 + (s.speed + s.agility) * 0.025;
    let wins = 0; const opponents = []; let comeback = false;
    const pool = def.athletes.filter((a) => a.rating >= 85);
    const oppPool = pool.length ? pool : def.athletes;
    for (let r = 0; r < t.rounds; r++) {
      const opp = pick(oppPool);
      const form = (s.form - 50) * 0.18 + skillBonus + (c.stage === "Elite" ? 4 : c.stage === "Pro" ? 2 : 0);
      const chance = clamp(0.32 + (s.overall - opp.rating) * 0.025 + form * 0.02 - s.injuryRisk * 0.004 - (late ? 0.06 : 0), 0.08, 0.9);
      const won = Math.random() < chance;
      opponents.push({ name: opp.name, rating: opp.rating, won });
      if (won) wins++; else break;
      if (t.rounds >= 4 && r === t.rounds - 1 && wins === t.rounds && Math.random() < 0.3) comeback = true;
    }
    const final = wins === t.rounds;
    const prizeBase = Math.round(t.basePrize * (wins / t.rounds) * (final ? 1.5 : 1));
    let prize = prizeBase + Math.round(s.overall * 8);
    if (c.agent) prize = Math.round(prize * (1 - c.agent.cut / 100));
    const tax = Math.round(prize * 0.15);
    const net = Math.max(0, prize - tax);
    state.money = (Number(state.money) || 0) + net;
    c.earnings += net; c.prizeTotal += prize;
    const pts = Math.round((final ? 500 : wins * 80) * (late ? 0.75 : 1));
    c.rankPoints += pts;
    const rkNow = worldRank(c);
    if (rkNow && (!c.records.bestRank || rkNow < c.records.bestRank)) c.records.bestRank = rkNow;
    const prevPb = c.pbs[t.id];
    if (!prevPb || wins > prevPb.wins || (wins === prevPb.wins && final && !prevPb.final)) c.pbs[t.id] = { year: state.age, wins, rounds: t.rounds, final };
    if (final) {
      c.titles++;
      if (t.tier === def.majorTier) c.records.majors = (c.records.majors || 0) + 1;
      c.trophies.push({ name: t.name, year: state.age, tier: t.tier });
      sayIt(`I won ${t.name}!`);
    } else if (wins > 0) sayIt(`I reached round ${wins + 1} at ${t.name}.`);
    else sayIt(`I lost in the first round at ${t.name}.`);
    s.form = clamp(s.form + (final ? 10 : wins ? 4 : -5), 0, 100);
    s.fitness = clamp(s.fitness - t.rounds * 2, 5, 99);
    if (c.stage === "Youth" && c.rankPoints > 300) c.stage = "Amateur";
    else if (c.stage === "Amateur" && c.rankPoints > 800) c.stage = "Pro";
    else if (c.stage === "Pro" && c.titles >= 4) c.stage = "Elite";
    syncJob(id, c);
    const seasonWins = c.history.filter((h) => h.year === state.age).reduce((n, h) => n + h.wins, 0) + wins;
    if (seasonWins > (c.records.bestSeasonWins || 0)) c.records.bestSeasonWins = seasonWins;
    const rec = { sport: id, tournament: t.name, tier: t.tier, venue: t.venue, year: state.age, wins, rounds: t.rounds, final, net, tax, opponents, comeback };
    c.history.push(rec); c.lastResult = rec;
    if (c.history.length > 60) c.history.shift();
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
    let pendingEvent = null;
    if (final && Math.random() < 0.35) pendingEvent = pick(["rain", "fiveSet"]);
    else if (Math.random() < 0.12) pendingEvent = pick(["racket", "wildcard"]);
    if (!pendingEvent && Math.random() < 0.2) pendingEvent = pick(Object.keys(eventsFor(def)).filter((k) => k.indexOf("sp_") === 0));
    const msg = `${opponents.length ? opponents.map((o) => `${o.won ? "W" : "L"} vs ${esc(o.name)}`).join("<br>") : "No rounds played."}<br><br>Prize: ${money(prize)} · Tax: ${money(tax)} · Net: ${money(net)} · Rank points +${pts}${final ? `<br><b>Champion: ${esc(t.name)}</b>` : ""}`;
    const afterResult = () => { if (pendingEvent) runEvent(id, pendingEvent, () => screenHub(id)); else screenHub(id); };
    if (typeof jCard === "function") jCard({ tag: t.tier, title: final ? "Event Win!" : wins ? "Event Run" : "First-Round Exit", lead: msg, choices: [["Continue", afterResult]] });
    else { noticeIt("Event Result", msg, afterResult, !final && !wins); show(`${def.name.toUpperCase()} CAREER`, closeSports, ""); screenHub(id); }
    return { ok: true, wins, final, net, tax, prize, rec };
  }
  function legacyScreen(id) {
    const def = defOf(id), c = sc(id);
    const back = c.retired ? () => retiredScreen(id) : () => screenHub(id);
    const html = `<div class="sec">Legacy · ${c.trophies.length} trophy/trophies · ${c.legacy.hallOfFame ? "Hall of Fame" : "Not in Hall of Fame"} · Earnings ${money(c.earnings)}</div>` +
      `<div class="sec">Trophies</div>` + (c.trophies.length ? c.trophies.map((t) => `<div class="row dis"><img src="emoji/1f3c6.png"><div class="t"><b>${esc(t.name)}</b><span>${t.year} · ${esc(t.tier)}</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No trophies yet</b><span>Win an event to fill the cabinet.</span></div></div>`) +
      `<div class="sec">Recent events</div>` + (c.history.length ? [...c.history].slice(-10).reverse().map((h) => `<div class="row dis"><div class="t"><b>${esc(h.tournament)} · ${h.wins}/${h.rounds}</b><span>Age ${h.year} · ${h.final ? "Champion" : "Eliminated"} · net ${money(h.net)}</span></div></div>`).join("") : `<div class="row dis"><div class="t"><b>No events yet</b><span></span></div></div>`) +
      `<div class="sec">Events</div>` + (c.eventsLog.length ? `<div class="row sm" style="display:block"><span>${c.eventsLog.slice(-8).map((e) => `${e.key} (age ${e.age})`).map(esc).join(" · ")}</span></div>` : `<div class="row dis"><div class="t"><b>No events yet</b><span></span></div></div>`) +
      backRow(`${def.name} hub`);
    show(`${def.name.toUpperCase()} LEGACY`, back, html);
    sList.querySelector('[data-a="back"]').onclick = back;
  }
  function syncJob(id, c) {
    const def = defOf(id); if (!def) return;
    if (!c || !c.active || c.retired || !["Pro", "Elite"].includes(c.stage)) {
      if (state.job && state.job.sport === id) state.job = null;
      return;
    }
    const sal = c.stage === "Elite" ? 250000 : 60000;
    state.job = { t: def.jobTitle, c: def.jobCategory, emp: def.tourName, pay: sal, icon: def.icon, sport: id, athlete: true, perf: clamp(overallOf(c.stats), 10, 99), yrs: state.job && state.job.sport === id ? state.job.yrs || 0 : 0 };
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
  }
  function retire(id) {
    const def = defOf(id), c = sc(id);
    if (!c.active) return { ok: false };
    c.retired = true; c.active = false; c.stage = "Retired"; c.retiredAt = state.age;
    if (state.job && state.job.sport === id) state.job = null;
    sayIt(`I retired from ${def.name} with ${c.trophies.length} title(s) and ${money(c.earnings)} earned.`);
    return { ok: true };
  }
  function retiredScreen(id) {
    const def = defOf(id), c = sc(id);
    const yrs = Math.max(0, (state.age || 0) - (c.retiredAt ?? state.age));
    const html = `<div class="sec">Retired at age ${c.retiredAt ?? state.age} · away ${yrs} year${yrs === 1 ? "" : "s"}</div>` +
      `<div class="row sm" style="display:block"><b>${esc(state.first || "Player")} ${esc(state.last || "")}</b><span>${c.titles} titles · ${c.history.length} events · ${money(c.earnings)} earned${c.legacy.hallOfFame ? " · Hall of Fame" : ""}</span></div>` +
      row('data-a="comeback"', def.icon, "Start a Comeback", "Return keeping history, trophies and earnings. Age lowers stats and form.") +
      row('data-a="legacy"', "emoji/1f4dc.png", "Legacy & History", "Trophies, records and Hall of Fame") +
      row('data-a="back"', "emoji/1f4cb.png", "Go back", "Pro Athlete");
    show(`${def.name.toUpperCase()} — RETIRED`, closeSports, html);
    sList.querySelector('[data-a="comeback"]').onclick = () => comeback(id);
    const lg = sList.querySelector('[data-a="legacy"]'); if (lg) lg.onclick = () => legacyScreen(id);
    sList.querySelector('[data-a="back"]').onclick = closeSports;
  }
  function comeback(id) {
    const def = defOf(id), c = sc(id);
    if (!c.retired) return { ok: false };
    const away = Math.max(0, (state.age || 0) - (c.retiredAt ?? state.age));
    const agePen = Math.max(0, (state.age || 0) - 28);
    const pen = Math.min(30, away * 2 + agePen);
    ["fitness", "form", "power", "speed", "stamina"].forEach((k) => { c.stats[k] = clamp(c.stats[k] - pen, 5, 99); });
    c.stats.injuryRisk = clamp(c.stats.injuryRisk + Math.round(pen / 2), 0, 80);
    c.active = true; c.retired = false; c.stage = agePen > 8 ? "Amateur" : "Pro";
    c.rankPoints = Math.max(0, Math.round(c.rankPoints * 0.5));
    c.year = state.age; c.sessions = 0; c.interviewsLeft = 2;
    syncJob(id, c);
    sayIt(`I came back to ${def.name} in the ${c.stage} stage at age ${state.age}.`);
    openSport(id);
    return { ok: true, stage: c.stage, penalty: pen };
  }
  function appendMoreRows() {
    if (typeof sList === "undefined" || !sList) return;
    sports().forEach((def) => {
      if (sList.querySelector(`[data-n="${def.id}"]`)) return;
      const c = sc(def.id);
      const sub = c.active && !c.retired ? `${c.stage} · ${c.titles} title${c.titles === 1 ? "" : "s"}` : c.retired ? "Retired · comeback available" : def.tagline;
      const html = `<div class="row" data-n="${def.id}" id="flSportRow_${def.id}"><img src="${def.icon}" alt="" style="object-fit:contain" onerror="this.onerror=null;this.src='${FALLBACK}'"><div class="t"><b>${esc(def.name)} Career</b><span>${esc(sub)}</span></div>${chev()}</div>`;
      sList.insertAdjacentHTML("beforeend", html);
      const el = document.getElementById(`flSportRow_${def.id}`);
      if (el) el.onclick = () => { try { if (typeof play === "function") play("choice"); } catch (e) {} openSport(def.id); };
    });
  }
  function openProAthlete() {
    try { if (typeof athleteOpen === "function" && athleteOpen) return athleteOpen(); } catch (e) {}
    try { if (window.FL_FUTBOL && typeof FL_FUTBOL.hub === "function") { FL_FUTBOL.hub(); appendMoreRows(); } } catch (e) {}
  }
  function closeSports() { return openProAthlete(); }
  let lastAge = null;
  function yearlyTick() {
    if (typeof state === "undefined" || !state || state.dead) return;
    sports().forEach((def) => {
      const c = sc(def.id);
      if (!c || !c.active || c.retired) return;
      if (c.year === state.age) return;
      ensureYear(c, def);
      if (Math.random() < 0.35) runEvent(def.id, pick(Object.keys(eventsFor(def))));
    });
  }
  function boot() {
    loadData();
    if (typeof state === "undefined" || typeof openOccupation !== "function") return setTimeout(boot, 150);
    if (!window.FL_SPORTS || !window.FL_FUTBOL || !window.FL_TRACK || !window.FL_NBA || !window.FL_NFL) return setTimeout(boot, 150);
    if (typeof window.openSpecialCareers === "function" && !window.openSpecialCareers.__flMoreMenu) {
      const prevSpecial = window.openSpecialCareers;
      const wrappedSpecial = function () {
        const out = prevSpecial.apply(this, arguments);
        try {
          const pack = sList && sList.querySelector('[data-pack="athlete"]');
          if (pack) {
            const prev = pack.onclick;
            pack.onclick = function () {
              const r = typeof prev === "function" ? prev.apply(this, arguments) : null;
              appendMoreRows();
              return r;
            };
            athleteOpen = pack.onclick;
          }
        } catch (e) { console.warn("[sports-expansion-more] menu", e); }
        return out;
      };
      wrappedSpecial.__flMoreMenu = true;
      window.openSpecialCareers = wrappedSpecial;
    }
    if (typeof window.openJobScreen === "function" && !window.openJobScreen.__flMoreSport) {
      const origJob = window.openJobScreen;
      const wj = function () {
        if (state.job && state.job.sport && defOf(state.job.sport)) return openSport(state.job.sport);
        return origJob.apply(this, arguments);
      };
      wj.__flMoreSport = true;
      window.openJobScreen = wj;
    }
    lastAge = state.age;
    setInterval(() => { try { if (typeof state === "undefined" || !state) return; if (lastAge === null) { lastAge = state.age; return; } if (state.age !== lastAge) { lastAge = state.age; yearlyTick(); } } catch (e) {} }, 1200);
  }
  boot();
  window.FL_SPORTS_MORE = {
    ids: ORDER, open: openSport, state: sc, start, train, compete, retire, comeback, runEvent, syncJob,
    openProAthlete, closeSports, screenHub, data: DATA, skills: SKILL_KEYS, coaches: COACHES, events: eventsFor,
  };
})();
