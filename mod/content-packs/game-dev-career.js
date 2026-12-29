/* [mod] Game Dev Career for NaBlooLife (game-dev-career.js).
 * Occupation -> Game Dev. Start at your parents' house, upgrade your facilities,
 * hire employees, research a tree of 160 technologies, release games (platform,
 * budget slider, genre, team, promotion, hype and development style), compete
 * against real studios with their real logos, and answer buyout, investment and
 * publishing offers. Everything is stored in state.gameDev.
 * Debug: window.FL_GAMEDEV.open(), .state(), .techs, .facilities, .rivals
 */
(() => {
  "use strict";
  if (window.FL_GAMEDEV) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const money = (n) => { try { return usd(n); } catch { return "$" + Math.round(n); } };
  const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const chev = () => (typeof CHEV !== "undefined" && CHEV ? CHEV : "›");

  // ------------------------------------------------------------------ Genres
  const GENRES = [
    { id: "action", name: "Action", emoji: "1f4a5", note: "Explosions and fast levels" },
    { id: "rpg", name: "RPG", emoji: "1f52e", note: "Levels, story and loot" },
    { id: "platformer", name: "Platformer", emoji: "1f3c3", note: "Jumping and precise levels" },
    { id: "horror", name: "Horror", emoji: "1f47b", note: "Fear, darkness and survival" },
    { id: "simulation", name: "Simulation", emoji: "1f3d7-fe0f", note: "Build, farm and manage" },
    { id: "puzzle", name: "Puzzle", emoji: "1f9e9", note: "Brains and clever levels" },
    { id: "strategy", name: "Strategy", emoji: "265f-fe0f", note: "Plans and long matches" },
    { id: "sports", name: "Sports", emoji: "26bd", note: "Teams, leagues and matches" },
    { id: "racing", name: "Racing", emoji: "1f3ce-fe0f", note: "Speed, cars and tracks" },
    { id: "fighting", name: "Fighting", emoji: "1f94a", note: "Combos and tournaments" },
    { id: "adventure", name: "Adventure", emoji: "1f5fa-fe0f", note: "Worlds, choices and story" },
    { id: "shooter", name: "Shooter", emoji: "1f52b", note: "Guns, aim and online matches" },
    { id: "mmo", name: "MMO", emoji: "1f310", note: "Online worlds and raids" },
    { id: "sandbox", name: "Sandbox", emoji: "1f333", note: "Open worlds and freedom" },
    { id: "roguelike", name: "Roguelike", emoji: "1f3b2", note: "Runs, random maps and permadeath" },
    { id: "visualnovel", name: "Visual Novel", emoji: "1f4d6", note: "Story, choices and art" },
  ];

  // --------------------------------------------------------------- Platforms
  const PLATFORMS = [
    { id: "console", name: "Console", emoji: "1f3ae", units: 1.25, price: 1.2, cost: 1.25, note: "High quality wins. Big budgets, loyal fans." },
    { id: "pc", name: "PC", emoji: "1f4bb", units: 1.2, price: 1.0, cost: 1.0, note: "Balanced. Good sales and a modding community." },
    { id: "phone", name: "Phone", emoji: "1f4f1", units: 1.8, price: 0.45, cost: 0.75, note: "Huge audience, lower prices, lower quality bar." },
  ];

  // --------------------------------------------------------------- Facilities
  // House and apartment pictures from houses/ describe each step.
  const FACILITIES = [
    { id: "parents", name: "Parents' House Bedroom", emoji: "1f3e0", img: "houses/home-09.png", cost: 0, games: 0, cap: 1, quality: 0, desc: "You work from your bedroom at your parents' house." },
    { id: "homestudio", name: "Home Studio", emoji: "1f3e1", img: "houses/realhome-04.png", cost: 15000, games: 1, cap: 2, quality: 3, desc: "You convert the garage into a small studio." },
    { id: "apartment", name: "Apartment Office", emoji: "1f3d8-fe0f", img: "houses/home-05.png", cost: 60000, games: 3, cap: 4, quality: 7, desc: "A small apartment full of desks and monitors." },
    { id: "office", name: "Starter Office", emoji: "1f3e2", img: "houses/realhome-13.png", cost: 220000, games: 6, cap: 8, quality: 12, desc: "Your first real office with a meeting room." },
    { id: "loft", name: "Studio Loft", emoji: "1f3d7-fe0f", img: "houses/home-16.png", cost: 750000, games: 10, cap: 14, quality: 18, desc: "A modern loft with a motion capture corner." },
    { id: "hq", name: "Big Studio HQ", emoji: "1f3db-fe0f", img: "houses/mansion-01.png", cost: 2200000, games: 16, cap: 22, quality: 25, desc: "A glass headquarters with your logo on the wall." },
    { id: "campus", name: "Studio Campus", emoji: "1f3f0", img: "houses/mansion-08.png", cost: 6500000, games: 24, cap: 32, quality: 33, desc: "A full campus with sound stages and a cinema." },
    { id: "megacampus", name: "Mega Campus & Tower", emoji: "1f5fc", img: "houses/mansion-28.png", cost: 18000000, games: 35, cap: 48, quality: 42, desc: "A global campus with its own tower and park." },
  ];

  // ----------------------------------------------------------- Research tree
  // 16 branches x 10 tiers = 160 technologies. Every tier costs more money and
  // needs more released games. A tier also needs the previous tier of its branch.
  const TIER_COST = [1200, 3500, 8000, 16000, 32000, 60000, 110000, 200000, 350000, 600000];
  const TIER_GAMES = [0, 1, 2, 3, 5, 7, 10, 13, 17, 22];
  const BRANCHES = [
    { id: "graphics", name: "Graphics & Rendering", short: "GRAPHICS", emoji: "1f3a8", names: ["2D Sprite Pipeline", "Tilemap Renderer", "Particle Effects", "Dynamic Lighting", "PBR Shaders", "Volumetric Fog", "Ray Tracing", "Global Illumination", "Path Tracing", "Neural Rendering"] },
    { id: "gameplay", name: "Gameplay & AI", short: "GAMEPLAY", emoji: "1f916", names: ["State Machines", "Pathfinding AI", "Behavior Trees", "Utility AI", "Dynamic Difficulty", "Emergent AI", "Enemy Squad Tactics", "Machine Learning NPCs", "Generative Quests", "Self-Learning Worlds"] },
    { id: "physics", name: "Physics & Simulation", short: "PHYSICS", emoji: "2699-fe0f", names: ["Rigid Body Physics", "Soft Body Physics", "Fluid Simulation", "Cloth Simulation", "Destruction Physics", "Procedural Animation Physics", "Weather Simulation", "Large-Scale Crowd Sim", "Quantum Simulation", "Reality Simulation"] },
    { id: "audio", name: "Audio & Music", short: "AUDIO", emoji: "1f3b5", names: ["Basic Sound Mixer", "3D Positional Audio", "Adaptive Music", "Procedural Music", "Voice Synthesis", "Dynamic Foley", "Spatial Audio", "Interactive Concerts", "AI Composer", "Neural Soundscapes"] },
    { id: "network", name: "Networking & Online", short: "ONLINE", emoji: "1f310", names: ["Local Multiplayer", "Basic Netcode", "Matchmaking", "Dedicated Servers", "Lag Compensation", "Peer-to-Peer Sync", "Cross-Platform Play", "Cloud Saves", "Massive Shards", "Edge Network Multiplayer"] },
    { id: "mobile", name: "Mobile & Touch", short: "MOBILE", emoji: "1f4f1", names: ["Touch Controls", "Mobile UI Kit", "Battery Optimization", "Offline Mode", "Push Notifications", "Ad Mediation", "Localization SDK", "Cloud Streaming", "Cross-Device Sync", "5G Multiplayer"] },
    { id: "tools", name: "Tools & Pipeline", short: "TOOLS", emoji: "1f527", names: ["Level Editor", "Asset Pipeline", "Version Control", "Automated Builds", "Hot Reload", "Automated Testing", "Telemetry", "Bug Triage AI", "Fully Automated Studio", "Self-Building Engine"] },
    { id: "store", name: "Store & Monetization", short: "STORE", emoji: "1f4b0", names: ["Digital Storefront", "DLC Support", "Season Passes", "Microtransactions", "Battle Pass", "Subscription Service", "Regional Pricing", "Dynamic Pricing", "In-Game Marketplace", "Player Economy"] },
    { id: "narrative", name: "Narrative & Writing", short: "STORY", emoji: "1f4d6", names: ["Dialogue Trees", "Branching Quests", "Companion Banter", "Dynamic Storytelling", "Cinematic Direction", "Multiple Endings", "Living World Lore", "AI Co-Writers", "Player-Driven Stories", "Infinite Narratives"] },
    { id: "animation", name: "Animation & Motion", short: "ANIMATION", emoji: "1f3ad", names: ["Keyframe Animation", "Skeletal Rigging", "Motion Capture", "Blend Trees", "IK Systems", "Facial Animation", "Crowd Animation", "Real-Time Performance Capture", "Procedural Motion", "Neural Motion Synthesis"] },
    { id: "world", name: "World & Level Design", short: "WORLD", emoji: "1f5fa-fe0f", names: ["Modular Level Kit", "Open World Streaming", "Procedural Biomes", "Hand-Crafted Cities", "Living NPC Schedules", "Interactive Environments", "Seamless Worlds", "Destructible Worlds", "Procedural Galaxies", "Infinite Universes"] },
    { id: "security", name: "Security & Anti-Cheat", short: "SECURITY", emoji: "1f512", names: ["Basic Anti-Cheat", "Server Validation", "DRM Protection", "Packet Encryption", "Behavior Detection", "Kernel Anti-Cheat", "Honeypot Servers", "Fraud Detection", "Zero-Trust Online", "AI Anti-Cheat"] },
    { id: "cloud", name: "Cloud & Backend", short: "CLOUD", emoji: "1f4be", names: ["Local Save Data", "Cloud Saves", "Account Services", "Login & Friends", "Database Scaling", "Microservices", "Serverless Backend", "Global CDN", "Predictive Scaling", "Autonomous Cloud"] },
    { id: "vr", name: "VR & AR", short: "VR / AR", emoji: "1f576-fe0f", names: ["Motion Controllers", "Room-Scale Tracking", "3D User Interfaces", "Hand Tracking", "Mixed Reality", "Haptic Suits", "Eye Tracking", "Foveated Rendering", "Brain-Computer Input", "Full-Dive VR"] },
    { id: "accessibility", name: "Accessibility & UX", short: "ACCESSIBILITY", emoji: "1f91d", names: ["Colorblind Modes", "Subtitle Systems", "Remappable Controls", "Screen Readers", "Difficulty Options", "Voice Commands", "Customizable UI", "Universal Design", "Neurodiverse Mode", "Adaptive Interfaces"] },
    { id: "data", name: "Data & Analytics", short: "DATA", emoji: "1f4ca", names: ["Player Metrics", "Crash Reporting", "A/B Testing", "Heatmaps", "Retention Models", "Churn Prediction", "Sentiment Analysis", "Market Prediction", "Real-Time Analytics", "Player Digital Twins"] },
  ];
  // What each branch improves. Every tier adds effect.per x tier to its stat.
  const TECH_EFFECTS = {
    graphics: { stat: "quality", per: 0.09 },
    gameplay: { stat: "quality", per: 0.09 },
    physics: { stat: "quality", per: 0.09 },
    audio: { stat: "quality", per: 0.09 },
    narrative: { stat: "quality", per: 0.09 },
    animation: { stat: "quality", per: 0.09 },
    world: { stat: "quality", per: 0.09 },
    tools: { stat: "speed", per: 0.02 },
    cloud: { stat: "speed", per: 0.01 },
    store: { stat: "revenue", per: 0.01 },
    security: { stat: "revenue", per: 0.005 },
    network: { stat: "sales", per: 0.005 },
    mobile: { stat: "phone", per: 0.015 },
    vr: { stat: "sales", per: 0.006 },
    accessibility: { stat: "sales", per: 0.005 },
    data: { stat: "sales", per: 0.007 },
  };
  const STAT_LABEL = { quality: "Quality", speed: "Speed", sales: "Sales", phone: "Phone sales", revenue: "Revenue" };
  const effectText = (eff, amount) =>
    eff.stat === "quality" ? `Quality +${amount.toFixed(2)}` : `${STAT_LABEL[eff.stat]} +${(amount * 100).toFixed(1).replace(/\.0$/, "")}%`;
  const TECHS = [];
  BRANCHES.forEach((b) => {
    b.effect = TECH_EFFECTS[b.id];
    b.techs = b.names.map((name, i) => {
      const tier = i + 1;
      const t = {
        id: b.id + "-" + tier,
        branch: b.id,
        branchName: b.short,
        tier,
        name,
        cost: TIER_COST[i],
        games: TIER_GAMES[i],
        prev: tier > 1 ? b.id + "-" + (tier - 1) : null,
        tech: tier,
        effect: { stat: b.effect.stat, amount: b.effect.per * tier, text: effectText(b.effect, b.effect.per * tier) },
      };
      TECHS.push(t);
      return t;
    });
  });
  const TECH_BY_ID = Object.fromEntries(TECHS.map((t) => [t.id, t]));

  // ------------------------------------------------------------ Promo & styles
  const PROMOS = [
    { id: "none", name: "No Marketing", emoji: "1f6ab", cost: 0, hype: 0, sales: 1, desc: "Word of mouth only." },
    { id: "flyers", name: "Flyers & Posters", emoji: "1f4dd", cost: 1000, hype: 8, sales: 1.05, desc: "Cheap local ads around town." },
    { id: "online", name: "Online Ads", emoji: "1f4bb", cost: 5000, hype: 18, sales: 1.12, desc: "Social media and gaming sites." },
    { id: "billboards", name: "Billboards & TV", emoji: "1f4fa", cost: 20000, hype: 32, sales: 1.22, desc: "Big ads in cities and TV spots." },
    { id: "global", name: "Global Campaign", emoji: "1f30e", cost: 60000, hype: 50, sales: 1.35, desc: "Worldwide launch campaign." },
  ];
  const HYPE_ACTIONS = [
    { id: "devlog", name: "Post Devlogs", emoji: "1f4dd", cost: 0, min: 5, max: 12, q: 0, desc: "Share progress for free." },
    { id: "teaser", name: "Release a Teaser", emoji: "1f3ac", cost: 1500, min: 12, max: 24, q: 0, desc: "A short trailer for the game." },
    { id: "beta", name: "Open Beta Program", emoji: "1f9ea", cost: 4000, min: 20, max: 36, q: 3, desc: "Players test the game. Also improves quality." },
    { id: "streamers", name: "Pay Streamers", emoji: "1f4fa", cost: 8000, min: 25, max: 45, q: 0, desc: "Streamers show the game to their fans." },
  ];
  const STYLES = [
    { id: "normal", name: "Normal Development", emoji: "1f60a", cost: 0, q: 0, sales: 1, time: 1, desc: "Balanced schedule and quality." },
    { id: "polish", name: "Extra Polish", emoji: "2728", cost: 0.15, q: 8, sales: 1, time: 1.25, desc: "More time and tests. Costs 15% more budget." },
    { id: "crunch", name: "Crunch Time", emoji: "26a1", cost: 0, q: -5, sales: 1.1, time: 0.75, desc: "Fast and cheap. Quality drops, sales rise 10%." },
  ];

  // ------------------------------------------------- Real studios and games
  const RIVALS = [
    { id: "valve", name: "Valve", logo: "gamedev/logo-valve.png", games: ["Half-Life", "Portal 2", "Counter-Strike 2", "Dota 2", "Team Fortress 2"] },
    { id: "nintendo", name: "Nintendo", logo: "gamedev/logo-nintendo.png", games: ["Super Mario Bros.", "The Legend of Zelda", "Metroid", "Animal Crossing", "Splatoon"] },
    { id: "rockstar", name: "Rockstar Games", logo: "gamedev/logo-rockstar.png", games: ["Grand Theft Auto V", "Red Dead Redemption 2", "Bully", "Max Payne", "L.A. Noire"] },
    { id: "fromsoftware", name: "FromSoftware", logo: "gamedev/logo-fromsoftware.png", games: ["Dark Souls", "Bloodborne", "Sekiro", "Elden Ring", "Armored Core VI"] },
    { id: "mojang", name: "Mojang Studios", logo: "gamedev/logo-mojang.png", games: ["Minecraft", "Minecraft Dungeons", "Minecraft Legends"] },
    { id: "cdprojekt", name: "CD Projekt Red", logo: "gamedev/logo-cdprojekt.png", games: ["The Witcher 3", "Cyberpunk 2077", "Gwent"] },
    { id: "bethesda", name: "Bethesda Game Studios", logo: "gamedev/logo-bethesda.png", games: ["The Elder Scrolls V: Skyrim", "Fallout 4", "Starfield"] },
    { id: "naughtydog", name: "Naughty Dog", logo: "gamedev/logo-naughtydog.png", games: ["The Last of Us", "Uncharted 4", "Crash Bandicoot", "Jak and Daxter"] },
    { id: "capcom", name: "Capcom", logo: "gamedev/logo-capcom.png", games: ["Resident Evil 4", "Monster Hunter: World", "Street Fighter 6", "Devil May Cry 5"] },
    { id: "epic", name: "Epic Games", logo: "gamedev/logo-epic.png", games: ["Fortnite", "Unreal Tournament", "Gears of War"] },
  ];
  const STORES = ["Steam", "PlayStation Store", "Xbox Store", "Nintendo eShop", "App Store", "Google Play"];
  const INVESTORS = ["Summit Capital", "Pixel Ventures", "Orbit Partners", "Nova Fund", "Redwood Interactive"];
  const STUDIO_ICONS = [
    ["1f3ae", "Game Pad"], ["1f916", "Robot"], ["1f47b", "Ghost"], ["1f680", "Rocket"],
    ["1f525", "Fire"], ["1f4a5", "Boom"], ["1f310", "Globe"], ["1f31f", "Star"],
    ["1f3c6", "Trophy"], ["1f4bb", "Laptop"], ["1f4f1", "Phone"], ["1f9e0", "Brain"],
    ["1f52e", "Crystal Ball"], ["1f3ad", "Stage"], ["1f3a8", "Palette"], ["1f48e", "Gem"],
    ["1f451", "Crown"], ["1f431", "Cat"], ["1f436", "Dog"], ["1f43c", "Panda"],
    ["1f980", "Crab"], ["1f47a", "Alien"],
  ];
  const studioIcon = (d) => (d && d.icon) || "1f3ae";

  const S = () => {
    if (typeof state === "undefined") return null;
    if (!state.gameDev || typeof state.gameDev !== "object") state.gameDev = {};
    const d = state.gameDev;
    d.active ||= false;
    d.studio ||= "New Studio";
    d.icon ||= "1f3ae";
    d.games ||= [];
    d.employees ||= [];
    d.research ||= [];
    d.techs ||= [];
    d.sold ||= [];
    d.tech = num(d.tech);
    d.fans = num(d.fans);
    d.funds = num(d.funds);
    d.year = num(d.year);
    d.facility = clamp(Math.floor(num(d.facility)), 0, FACILITIES.length - 1);
    if (d.project === undefined) d.project = null;
    if (d.investor === undefined) d.investor = null;
    if (d.publisherDeal === undefined) d.publisherDeal = null;
    d.lastOfferAge = d.lastOfferAge || null;
    if (d.project && d.project.started) {
      d.project.progress = clamp(num(d.project.progress), 0, 100);
      d.project.duration = Math.max(0.2, num(d.project.duration) || 1);
      d.project.startAge = num(d.project.startAge) || (typeof state !== "undefined" ? num(state.age) : 0);
      d.project.name = d.project.name || "Untitled Game";
    }
    return d;
  };
  const fac = (d) => FACILITIES[clamp(Math.floor(num(d.facility)), 0, FACILITIES.length - 1)];
  const hasTech = (d, id) => d.techs.includes(id);
  const techCount = (d) => d.techs.length + (d.research ? d.research.length : 0);
  const platformById = (id) => PLATFORMS.find((p) => p.id === id) || PLATFORMS[1];
  const techPoints = (d, branchId) => (d.techs || []).reduce((n, id) => {
    const t = TECH_BY_ID[id];
    return n + (t && t.branch === branchId ? t.tier : 0);
  }, 0);
  function techBonuses(d) {
    const b = { quality: 0, speed: 0, sales: 0, phone: 0, revenue: 0 };
    for (const id of d.techs || []) {
      const t = TECH_BY_ID[id];
      if (!t || !t.effect) continue;
      b[t.effect.stat] += t.effect.amount;
    }
    return b;
  }
  const pctTxt = (v) => `${(v * 100).toFixed(1).replace(/\.0$/, "")}%`;
  function branchBonusText(d, b) {
    const pts = techPoints(d, b.id);
    return effectText(b.effect, pts * b.effect.per);
  }
  function techSummary(d) {
    const b = techBonuses(d);
    return `Quality +${b.quality.toFixed(2)} · Speed +${pctTxt(b.speed)} · Sales +${pctTxt(b.sales + b.phone)} · Revenue +${pctTxt(b.revenue)}`;
  }
  function estimateYears(d, p) {
    const plat = platformById(p && p.platform);
    const team = projectTeam(d, p);
    const skill = team.reduce((n, e) => n + (e.skill || 1), 0);
    const expected = Math.max(1, expectedBudget(d, p));
    const ratio = Math.max(0, num(p && p.budget)) / expected;
    const style = STYLES[clamp(num(p && p.style), 0, STYLES.length - 1)];
    const b = techBonuses(d);
    const base = 0.55 + clamp(ratio, 0, 3) * 0.65;
    const platTime = plat.id === "phone" ? 0.7 : plat.id === "console" ? 1.3 : 1;
    const teamSpeed = 1 + Math.min(0.6, team.length * 0.04 + skill * 0.01);
    const years = (base * platTime * (style.time || 1)) / (teamSpeed * (1 + b.speed));
    return Math.max(0.2, Math.round(years * 100) / 100);
  }
  const projectTeam = (d, p) => {
    const idx = p && Array.isArray(p.team) ? p.team : d.employees.map((_, i) => i);
    return idx.map((i) => d.employees[i]).filter(Boolean);
  };

  // ---------------------------------------------------------------- Quality
  function expectedBudget(d, p) {
    const plat = platformById(p && p.platform);
    const team = projectTeam(d, p);
    return Math.round(2500 * plat.cost * (1 + team.length * 0.35));
  }
  function quality(d, p) {
    const team = projectTeam(d, p);
    const skill = team.reduce((n, e) => n + (e.skill || 1), 0);
    const teamBonus = Math.min(45, (1 + skill * 0.15) * 9);
    const techBonus = Math.min(35, techBonuses(d).quality);
    const fBonus = fac(d).quality || 0;
    const budget = Math.max(0, num(p && p.budget));
    const expected = Math.max(1, expectedBudget(d, p));
    const ratio = budget / expected;
    let q = 22 + teamBonus + techBonus + fBonus + Math.random() * 15;
    q += clamp((ratio - 1) * 12, -20, 20);
    q += Math.min(12, Math.sqrt(budget) / 25);
    if (budget < expected * 0.35) q -= 12;
    return clamp(Math.round(q), 5, 100);
  }
  function budgetMood(d, p) {
    const expected = Math.max(1, expectedBudget(d, p));
    const ratio = Math.max(0, num(p && p.budget)) / expected;
    if (ratio < 0.35) return { text: "Very low budget: slow process and a big quality penalty.", color: "#e74c3c" };
    if (ratio < 0.8) return { text: "Low budget: the process gets hard and quality drops.", color: "#e67e22" };
    if (ratio < 1.4) return { text: "Fair budget: smooth process and normal quality.", color: "#f1c40f" };
    if (ratio < 2.5) return { text: "High budget: better tools and better quality.", color: "#2ecc71" };
    return { text: "Huge budget: top talent and a very polished game.", color: "#1abc9c" };
  }

  // ---------------------------------------------------------------- Screens
  function open() {
    if (typeof sList === "undefined" || !sList) return;
    const d = S();
    if (typeof sTitle !== "undefined") sTitle.textContent = d.active ? d.studio.toUpperCase() : "GAME DEV";
    if (typeof sSub !== "undefined") sSub.style.display = "none";
    if (typeof sBack !== "undefined") {
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
      sBack.onclick = () => { try { openOccupation(); } catch {} };
    }
    if (!d.active) {
      const sold = d.sold.length ? `<div class="sec">Sold Studios</div>` + d.sold.map((s) => `<div class="row dis"><img src="emoji/1f4b0.png"><div class="t"><b>${esc(s.studio)}</b><span>Sold to ${esc(s.buyer)} for ${money(s.amount)} · age ${s.year}</span></div></div>`).join("") : "";
      sList.innerHTML = `<div class="sec">Start a studio</div>` +
        `<div class="row dis"><img src="houses/home-09.png"><div class="t"><b>Start at your parents' house</b><span>You work from your bedroom.</span></div></div>` +
        `<div class="row" data-a="start"><img src="emoji/1f3ae.png"><div class="t"><b>Found a Game Studio</b><span>Free. Requires age 18+.</span></div>${chev()}</div>` + sold;
      sList.querySelector("[data-a='start']").onclick = () => {
        if (state.age < 18) { if (typeof notice === "function") notice("Too young", "You must be 18 to found a studio.", open, !0); return; }
        d.active = true; d.studio = (state.last || state.first || "Player") + " Games"; d.facility = d.facility || 0;
        if (typeof say === "function") say(`I founded ${d.studio} from my parents' house.`);
        open();
      };
      sList.scrollTop = 0; return;
    }
    const f = fac(d);
    const next = FACILITIES[d.facility + 1];
    const hireCost = 3000 + d.employees.length * 1500;
    const proj = d.project;
    const U = window.FL_CAREER_UI;
    const sec = U ? U.sec : (t) => `<div class="sec">${t}</div>`;
    const row = U ? U.row : (a, ic, t, sub) => `<div class="row" ${a}><img src="${ic}" alt=""><div class="t"><b>${t}</b><span>${sub || ""}</span></div>${chev()}</div>`;
    const head = U
      ? U.card({
          icon: f.img,
          kicker: "Studio",
          title: esc(d.studio),
          meta: `${esc(f.name)} · ${d.fans} fans · ${d.games.length} game${d.games.length === 1 ? "" : "s"} · Tech ${d.tech}`,
          next: next ? `Next: ${esc(next.name)} · ${money(next.cost)} · ${next.games} game${next.games === 1 ? "" : "s"}` : "Next: best facility built",
        })
      : `<div class="sec">${esc(d.studio)} · ${d.games.length} game(s) · ${d.fans} fans · Tech ${d.tech}</div><div class="row dis"><img src="${f.img}"><div class="t"><b>${f.name}</b><span>${f.desc}</span></div></div>`;
    const building = !!(proj && proj.started);
    const pct = building ? clamp(Math.round(num(proj.progress)), 0, 100) : 0;
    const yearsLeft = building ? Math.max(0, Math.ceil(num(proj.duration) * (1 - pct / 100))) : 0;
    const barHtml = building ? `<div style="height:8px;background:#2a2f3a;border-radius:4px;overflow:hidden;margin-top:6px"><div style="height:100%;width:${pct}%;background:#4da6ff"></div></div>` : "";
    sList.innerHTML =
      head +
      sec("Work") +
      (building
        ? `<div class="row" data-a="dev"><img src="emoji/1f3ae.png"><div class="t"><b>${esc(proj.name || "Game in Development")}</b><span>${esc(proj.genre || "No genre")} · ${esc(platformById(proj.platform).name)} · ${pct}% · ${yearsLeft} year(s) left${barHtml}</span></div>${chev()}</div>`
        : row('data-a="new"', "emoji/1f3ae.png", "Develop a New Game", "") +
          (proj ? row('data-a="resume"', "emoji/1f3ae.png", "Continue Development", `${esc((proj.genre || "No genre") + " · " + platformById(proj.platform).name + " · Budget " + money(proj.budget || 0))}`) : "")) +
      row('data-a="research"', "emoji/1f52c.png", "Research Technology", `${techCount(d)}/${TECHS.length} researched · ${techSummary(d)}`) +
      sec("Studio") +
      row('data-a="facility"', "emoji/1f3e0.png", "Upgrade Facilities", next ? `Next: ${next.name} · ${money(next.cost)} · needs ${next.games} game(s)` : "Best facility built") +
      row('data-a="hire"', "emoji/1f465.png", "Hire an Employee", `${d.employees.length}/${f.cap} employee(s) · costs ${money(hireCost)}`) +
      row('data-a="profile"', `emoji/${studioIcon(d)}.png`, `${esc(d.studio)} · Studio Profile`, "Change your studio name and icon") +
      sec("Business") +
      row('data-a="offers"', "emoji/1f4bc.png", "Business Offers", `Studio value ${money(valuation(d))}${d.investor ? ` · Investor: ${esc(d.investor.name)} (${d.investor.gamesLeft} game(s))` : ""}${d.publisherDeal ? ` · Publisher: ${esc(d.publisherDeal.name)}` : ""}`) +
      row('data-a="rivals"', "emoji/1f3c6.png", "Rival Studios", `${RIVALS.length} studios`) +
      sec("Your Games") +
      (d.games.length ? d.games.map((g, i) => `<div class="row dis" data-g="${i}"><img src="emoji/1f579-fe0f.png"><div class="t"><b>${esc(g.name)}</b><span>${esc(g.genre)} · ${esc(g.platform)} · Quality ${g.q} · ${money(g.revenue)} revenue</span></div></div>`).slice().reverse().join("") : `<div class="row dis"><div class="t"><b>No games yet</b><span>Develop your first game</span></div></div>`);
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => action(el.dataset.a)));
    sList.scrollTop = 0;
  }
  function action(a) {
    const d = S(); if (!d) return;
    if (a === "new") return newGame(d);
    if (a === "dev") return developmentScreen(d);
    if (a === "profile") return profileScreen(d);
    if (a === "resume") return d.project ? projectMenu(d) : newGame(d);
    if (a === "facility") return facilityScreen(d);
    if (a === "research") return researchScreen(d);
    if (a === "rivals") return rivalsScreen(d);
    if (a === "offers") return offersScreen(d);
    if (a === "hire") {
      const f = fac(d);
      if (d.employees.length >= f.cap) {
        if (typeof notice === "function") notice("No space", `Your facility holds ${f.cap} employee(s). Upgrade your facilities to hire more.`, open, !0);
        return;
      }
      const cost = 3000 + d.employees.length * 1500;
      if (num(state.money) < cost) { if (typeof notice === "function") notice("No money", `You need ${money(cost)} to hire.`, open, !0); return; }
      state.money -= cost;
      const names = ["Alex", "Sam", "Jordan", "Taylor", "Morgan", "Riley", "Casey", "Jamie", "Avery", "Quinn"];
      d.employees.push({ name: names[ri(0, names.length - 1)], skill: ri(1, 5) });
      if (typeof say === "function") say("I hired a game developer.");
      if (typeof renderStats === "function") renderStats();
      open(); return;
    }
  }

  // ------------------------------------------------------------ Studio profile
  function profileScreen(d, draftName, draftIcon) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "STUDIO PROFILE";
    const original = { name: d.studio || "New Studio", icon: studioIcon(d) };
    const chosen = draftIcon || original.icon;
    const shown = draftName != null ? String(draftName) : original.name;
    const U = window.FL_CAREER_UI;
    const cells = STUDIO_ICONS.map(([code, label]) => {
      const sel = code === chosen;
      if (U) return U.iconCell(`data-icon="${code}"`, `emoji/${code}.png`, label, sel);
      return `<div class="row" data-icon="${code}"${sel ? ' style="outline:2px solid var(--blue, #4da6ff)"' : ""}><img src="emoji/${code}.png"><div class="t"><b>${esc(label)}${sel ? " · Selected" : ""}</b></div>${sel ? "" : chev()}</div>`;
    }).join("");
    const sec = U ? U.sec : (t) => `<div class="sec">${t}</div>`;
    const head = U
      ? U.card({ iconHtml: `<img id="gdProfileIcon" src="emoji/${chosen}.png" alt="">`, kicker: "Studio Profile", title: `<span id="gdProfilePreview">${esc(shown.trim() || "New Studio")}</span>` })
      : `<div class="row dis"><img id="gdProfileIcon" src="emoji/${chosen}.png"><div class="t"><b id="gdProfilePreview">${esc(shown.trim() || "New Studio")}</b></div></div>`;
    sList.innerHTML =
      head +
      `<div class="row cax-card"><div class="t"><b>Studio Name</b><span>Up to 28 characters</span><input id="gdName" class="cax-input" maxlength="28" value="${esc(shown)}"></div></div>` +
      sec("Studio Icon") +
      (U ? `<div class="cax-grid">${cells}</div>` : cells) +
      (U ? U.row('data-a="save-profile"', "emoji/2705.png", "Save Name & Icon", "") : `<div class="row" data-a="save-profile"><img src="emoji/2705.png"><div class="t"><b>Save Name & Icon</b></div>${chev()}</div>`);
    const inp = document.getElementById("gdName");
    if (inp) inp.oninput = () => {
      const pv = document.getElementById("gdProfilePreview");
      if (pv) pv.textContent = inp.value.trim() || "New Studio";
    };
    sList.querySelectorAll("[data-icon]").forEach((el) => (el.onclick = () => {
      profileScreen(d, inp ? inp.value : shown, el.dataset.icon);
    }));
    sList.querySelector("[data-a='save-profile']").onclick = () => {
      const raw = inp ? String(inp.value || "").trim() : "";
      d.studio = raw.slice(0, 28) || "New Studio";
      d.icon = chosen || "1f3ae";
      if (typeof say === "function") say(`My studio is now ${d.studio}.`);
      if (typeof notice === "function") notice("Studio Updated", `<b>${esc(d.studio)}</b> has a new name and icon.`, open, !1);
      else open();
    };
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }

  // ------------------------------------------------------------- Facilities
  function facilityScreen(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "STUDIO FACILITIES";
    const cur = d.facility, f = fac(d);
    const rows = FACILITIES.map((x, i) => {
      const img = `<img src="${x.img}">`;
      if (i === cur) return `<div class="row dis" data-fac="${i}" data-can="0">${img}<div class="t"><b>${x.name} · Current</b><span>${x.desc} · Capacity ${x.cap} · Quality +${x.quality}</span></div></div>`;
      if (i < cur) return `<div class="row dis" data-fac="${i}" data-can="0">${img}<div class="t"><b>${x.name} · Built</b><span>Capacity ${x.cap} · Quality +${x.quality}</span></div></div>`;
      const okGames = d.games.length >= x.games;
      const okMoney = num(state.money) >= x.cost;
      const can = i === cur + 1;
      const status = can ? (okGames && okMoney ? `Upgrade for ${money(x.cost)}` : `Needs ${x.games} game(s) and ${money(x.cost)}`) : `Requires ${FACILITIES[i - 1].name}`;
      return `<div class="row${can ? "" : " dis"}" data-fac="${i}" data-can="${can ? "1" : "0"}">${img}<div class="t"><b>${x.name}</b><span>${status} · Capacity ${x.cap} · Quality +${x.quality}</span></div>${can ? chev() : ""}</div>`;
    }).join("");
    sList.innerHTML = `<div class="sec">Current: ${f.name} · Capacity ${f.cap} · Quality +${f.quality} · ${d.games.length} game(s) released</div>` + rows;
    sList.querySelectorAll("[data-fac]").forEach((el) => (el.onclick = () => {
      if (el.dataset.can !== "1") return;
      const i = Number(el.dataset.fac);
      if (i !== d.facility + 1) return;
      const x = FACILITIES[i];
      if (d.games.length < x.games) { if (typeof notice === "function") notice("Not yet", `${x.name} needs ${x.games} released game(s). You have ${d.games.length}.`, () => facilityScreen(d), !0); return; }
      if (num(state.money) < x.cost) { if (typeof notice === "function") notice("No money", `${x.name} costs ${money(x.cost)}.`, () => facilityScreen(d), !0); return; }
      state.money -= x.cost;
      d.facility = i;
      if (typeof say === "function") say(`My studio moved to ${x.name}.`);
      if (typeof renderStats === "function") renderStats();
      if (typeof notice === "function") notice("Facilities Upgraded", `${esc(x.name)} is ready.<br>Employee capacity: ${x.cap}<br>Quality bonus: +${x.quality}`, () => facilityScreen(d), !1);
      else facilityScreen(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }

  // ------------------------------------------------------------- Research
  function researchScreen(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "RESEARCH TECHNOLOGY";
    const rows = BRANCHES.map((b) => {
      const done = b.techs.filter((t) => hasTech(d, t.id)).length;
      return `<div class="row" data-branch="${b.id}"><img src="emoji/${b.emoji}.png"><div class="t"><b>${esc(b.name)}</b><span>${done}/${b.techs.length} researched · ${branchBonusText(d, b)}</span></div>${chev()}</div>`;
    }).join("");
    sList.innerHTML = `<div class="sec">Researched ${techCount(d)}/${TECHS.length} · Tech ${d.tech}<br>${techSummary(d)}</div>` + rows;
    sList.querySelectorAll("[data-branch]").forEach((el) => (el.onclick = () => researchBranch(d, el.dataset.branch)));
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function researchBranch(d, branchId) {
    const b = BRANCHES.find((x) => x.id === branchId);
    if (!b) return researchScreen(d);
    if (typeof sTitle !== "undefined") sTitle.textContent = "TECH TREE · " + b.short;
    const rows = b.techs.map((t, i) => {
      const done = hasTech(d, t.id);
      const prevOk = !t.prev || hasTech(d, t.prev);
      const gamesOk = d.games.length >= t.games;
      const moneyOk = num(state.money) >= t.cost;
      const prefix = i === 0 ? "" : `<span style="opacity:.5">↳ </span>`;
      if (done) {
        return `<div class="row dis" data-tech="${t.id}" data-can="0"><img src="emoji/2705.png"><div class="t"><b>${prefix}T${t.tier} · ${esc(t.name)}</b><span>Researched · ${esc(t.effect.text)} · Tech +${t.tech}</span></div></div>`;
      }
      if (!prevOk) {
        return `<div class="row dis" data-tech="${t.id}" data-can="0"><img src="emoji/1f512.png"><div class="t"><b>${prefix}T${t.tier} · ${esc(t.name)}</b><span>Locked · Research ${esc((TECH_BY_ID[t.prev] || {}).name || "the previous tier")} first · ${esc(t.effect.text)}</span></div></div>`;
      }
      const can = gamesOk && moneyOk;
      const why = !gamesOk ? `Needs ${t.games} game(s) released (you have ${d.games.length}) · ${t.effect.text}` : !moneyOk ? `Costs ${money(t.cost)} · you have ${money(state.money)} · ${t.effect.text}` : `Cost ${money(t.cost)} · ${t.effect.text}`;
      return `<div class="row${can ? "" : " dis"}" data-tech="${t.id}" data-can="${can ? "1" : "0"}"><img src="emoji/${can ? "1f52c" : "1f512"}.png"><div class="t"><b>${prefix}T${t.tier} · ${esc(t.name)}</b><span>${why}</span></div>${can ? chev() : ""}</div>`;
    }).join("");
    sList.innerHTML = `<div class="sec">${esc(b.name)}</div>` + rows;
    sList.querySelectorAll("[data-tech]").forEach((el) => (el.onclick = () => {
      if (el.dataset.can !== "1") return;
      const t = TECH_BY_ID[el.dataset.tech];
      if (!t || hasTech(d, t.id)) return;
      if (d.games.length < t.games || num(state.money) < t.cost) return;
      state.money -= t.cost;
      d.techs.push(t.id);
      d.tech += t.tech;
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`My studio researched ${t.name}.`);
      if (typeof notice === "function") notice("Research Complete", `${esc(t.name)} unlocked.<br>${esc(t.effect.text)}<br>Tech +${t.tech}`, () => researchBranch(d, branchId), !1);
      else researchBranch(d, branchId);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = () => researchScreen(d);
    sList.scrollTop = 0;
  }

  // --------------------------------------------------------------- Rivals
  function rivalsScreen(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "RIVAL STUDIOS";
    sList.innerHTML = `<div class="sec">Studios</div>` + RIVALS.map((r) => `<div class="row dis"><img src="${r.logo}"><div class="t"><b>${esc(r.name)}</b><span>${esc(r.games.join(", "))}</span></div></div>`).join("") +
      `<div class="sec">Stores</div><div class="row dis"><img src="emoji/1f6d2.png"><div class="t"><b>Game Stores</b><span>${esc(STORES.join(", "))}</span></div></div>`;
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }

  // --------------------------------------------------------- Business offers
  function valuation(d) {
    const f = fac(d);
    return Math.round(
      num(d.funds) * 0.35 +
      num(d.fans) * 18 +
      d.games.length * 4000 +
      techCount(d) * 1200 +
      f.cost * 0.6 +
      d.employees.reduce((n, e) => n + (e.skill || 1) * 6000, 0),
    );
  }
  function present(fn, immediate) {
    if (typeof jCard !== "function") return;
    if (immediate) fn();
    else if (typeof queuePopup === "function") { try { queuePopup(fn); } catch { fn(); } }
    else fn();
  }
  function acquisitionOffer(immediate) {
    const d = S(); if (!d || !d.active) return false;
    const rival = RIVALS[ri(0, RIVALS.length - 1)];
    const val = Math.max(15000, valuation(d));
    const amount = Math.round(val * (0.9 + Math.random() * 0.6));
    present(() => {
      jCard({
        tag: "Business Offer",
        iconSrc: rival.logo,
        title: `${rival.name} wants to buy ${d.studio}`,
        lead: `<b>${esc(rival.name)}</b> wants to buy your studio for <b>${money(amount)}</b>. If you sell, you lose the studio, its games and its technology, but you keep the money.`,
        rows: [
          ["Buyer", rival.name],
          ["Studio", d.studio],
          ["Games released", String(d.games.length)],
          ["Fans", String(d.fans)],
          ["Studio value", money(val)],
          ["Offer", money(amount)],
        ],
        choices: [
          ["Accept: sell the studio", () => acceptBuyout(d, rival, amount)],
          ["Refuse: keep the studio", () => refuseOffer(d, rival)],
        ],
      });
    }, immediate);
    return true;
  }
  function acceptBuyout(d, rival, amount) {
    const old = d.studio;
    d.sold.push({ studio: old, buyer: rival.name, amount, year: state.age || 0 });
    state.money = num(state.money) + amount;
    d.active = false;
    d.project = null;
    d.studio = "New Studio";
    d.games = [];
    d.employees = [];
    d.techs = [];
    d.research = [];
    d.tech = 0;
    d.fans = 0;
    d.funds = 0;
    d.facility = 0;
    d.icon = "1f3ae";
    d.investor = null;
    d.publisherDeal = null;
    d.lastOfferAge = null;
    d.lastAskAge = null;
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(`I sold ${old} to ${rival.name} for ${money(amount)}.`);
    if (typeof notice === "function") notice("Studio Sold", `You sold <b>${esc(old)}</b> to <b>${esc(rival.name)}</b> for <b>${money(amount)}</b>.<br>You can start a new studio at your parents' house.`, open, !1);
    else open();
  }
  function refuseOffer(d, rival) {
    if (Math.random() < 0.35) {
      const gain = ri(5, 25);
      d.fans += gain;
      if (typeof say === "function") say(`${rival.name} respected that we said no.`);
      if (typeof notice === "function") notice("Offer Declined", `You refused ${esc(rival.name)}. Fans +${gain}.`, open, !1);
    } else {
      if (typeof say === "function") say(`I refused the offer from ${rival.name}.`);
      if (typeof notice === "function") notice("Offer Declined", `You refused ${esc(rival.name)} and kept your studio.`, open, !1);
    }
  }
  function investmentOffer(immediate) {
    const d = S(); if (!d || !d.active) return false;
    if (d.investor) {
      if (immediate && typeof notice === "function") notice("No offers", `${esc(d.investor.name)} already owns a stake and takes ${Math.round(d.investor.share * 100)}% of revenue for ${d.investor.gamesLeft} more game(s).`, open, !0);
      return false;
    }
    const fund = INVESTORS[ri(0, INVESTORS.length - 1)];
    const amount = Math.max(10000, Math.round(Math.max(15000, valuation(d)) * 0.25));
    const share = 0.15, games = 5;
    present(() => {
      jCard({
        tag: "Business Offer",
        iconSrc: "emoji/1f4bc.png",
        title: `${fund} wants a stake in ${d.studio}`,
        lead: `<b>${esc(fund)}</b> offers <b>${money(amount)}</b> for <b>${Math.round(share * 100)}%</b> of your revenue for the next ${games} games.`,
        rows: [
          ["Investor", fund],
          ["Money now", money(amount)],
          ["Revenue share", Math.round(share * 100) + "%"],
          ["Games covered", String(games)],
        ],
        choices: [
          ["Accept the investment", () => acceptInvestment(d, fund, amount, share, games)],
          ["Refuse", () => { if (typeof notice === "function") notice("Offer Declined", `You refused the offer from ${esc(fund)}.`, open, !0); else open(); }],
        ],
      });
    }, immediate);
    return true;
  }
  function acceptInvestment(d, fund, amount, share, games) {
    state.money = num(state.money) + amount;
    d.investor = { name: fund, share, gamesLeft: games };
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(`${fund} invested ${money(amount)} in my studio.`);
    if (typeof notice === "function") notice("Investment Accepted", `${esc(fund)} put <b>${money(amount)}</b> into ${esc(d.studio)}.<br>They take ${Math.round(share * 100)}% of revenue for the next ${games} games.`, open, !1);
    else open();
  }
  function publisherOffer(immediate) {
    const d = S(); if (!d || !d.active) return false;
    if (d.publisherDeal) { if (immediate && typeof notice === "function") notice("No offers", `${esc(d.publisherDeal.name)} already funds your next game.`, open, !0); return false; }
    const pub = RIVALS[ri(0, RIVALS.length - 1)];
    const advance = Math.max(8000, Math.round(Math.max(12000, valuation(d)) * 0.18));
    present(() => {
      jCard({
        tag: "Publishing Deal",
        iconSrc: pub.logo,
        title: `${pub.name} wants to publish your next game`,
        lead: `<b>${esc(pub.name)}</b> will pay <b>${money(advance)}</b> now and help with your next game (+6 quality). In return they take 35% of that game's revenue.`,
        rows: [
          ["Publisher", pub.name],
          ["Advance now", money(advance)],
          ["Next game bonus", "+6 quality"],
          ["Revenue share", "35% of next game"],
        ],
        choices: [
          ["Accept the deal", () => acceptPublisher(d, pub, advance)],
          ["Refuse", () => { if (typeof notice === "function") notice("Offer Declined", `You refused the publishing deal from ${esc(pub.name)}.`, open, !0); else open(); }],
        ],
      });
    }, immediate);
    return true;
  }
  function acceptPublisher(d, pub, advance) {
    state.money = num(state.money) + advance;
    d.publisherDeal = { name: pub.name, share: 0.35 };
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(`${pub.name} will publish my next game.`);
    if (typeof notice === "function") notice("Publishing Deal Signed", `${esc(pub.name)} paid <b>${money(advance)}</b>.<br>Your next game gets +6 quality and they take 35% of its revenue.`, open, !1);
    else open();
  }
  function maybeEvent(d, force, kind) {
    const x = S(); if (!x || !x.active) return false;
    if (!force && x.games.length < 2) return false;
    if (!force && x.lastOfferAge === state.age) return false;
    x.lastOfferAge = state.age;
    if (!force && Math.random() > 0.25) return false;
    const pick = kind || ["buyout", "invest", "publish"][ri(0, 2)];
    if (pick === "buyout") return acquisitionOffer(!!force);
    if (pick === "invest") return investmentOffer(!!force);
    return publisherOffer(!!force);
  }
  function offersScreen(d) {
    if (typeof sTitle !== "undefined") sTitle.textContent = "BUSINESS OFFERS";
    const asked = d.lastAskAge === state.age;
    const inv = d.investor ? `<div class="row dis"><img src="emoji/1f4bc.png"><div class="t"><b>Investor: ${esc(d.investor.name)}</b><span>${Math.round(d.investor.share * 100)}% of revenue for ${d.investor.gamesLeft} more game(s)</span></div></div>` : "";
    const pub = d.publisherDeal ? `<div class="row dis"><img src="emoji/1f4dc.png"><div class="t"><b>Publisher: ${esc(d.publisherDeal.name)}</b><span>+6 quality on your next game · 35% revenue share</span></div></div>` : "";
    const sold = d.sold.map((s) => `<div class="row dis"><img src="emoji/1f4b0.png"><div class="t"><b>${esc(s.studio)}</b><span>Sold to ${esc(s.buyer)} for ${money(s.amount)}</span></div></div>`).join("");
    sList.innerHTML = `<div class="sec">Studio value ${money(valuation(d))} · ${d.games.length} game(s) · ${d.fans} fans</div>` +
      inv + pub +
      `<div class="row" data-a="ask-offer"><img src="emoji/1f4e2.png"><div class="t"><b>Listen to Offers</b><span>${asked ? "You already asked this year." : d.games.length < 2 ? "Release at least 2 games to get offers" : "Hear a buyout, investment or publishing offer"}</span></div>${chev()}</div>` +
      (sold ? `<div class="sec">Sold Studios</div>` + sold : "");
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "ask-offer") {
        if (d.games.length < 2) { if (typeof notice === "function") notice("No offers yet", "Release at least 2 games to get business offers.", () => offersScreen(d), !0); return; }
        if (asked) { if (typeof notice === "function") notice("No offers", "You already asked this year. Wait for next year or release a game.", () => offersScreen(d), !0); return; }
        d.lastAskAge = state.age;
        maybeEvent(d, true, null);
      }
    }));
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }

  // ----------------------------------------------------- New game flow
  function newGame(d) {
    if (d.project && d.project.started) {
      if (typeof notice === "function") notice("Project in progress", `${esc(d.project.name || "Your game")} is still in development.`, () => developmentScreen(d), !0);
      return;
    }
    d.project = { platform: "pc", budget: null, genre: null, team: d.employees.map((_, i) => i), promote: 0, hype: 0, hypeFlags: [], style: 0, qBonus: 0, started: false };
    platformScreen(d);
  }
  function platformScreen(d) {
    const p = d.project; if (!p) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "NEW GAME · PLATFORM";
    sList.innerHTML = `<div class="sec">Choose a platform</div>` +
      PLATFORMS.map((x) => `<div class="row" data-plat="${x.id}"><img src="emoji/${x.emoji}.png"><div class="t"><b>${x.name}</b><span>${x.note}</span></div>${chev()}</div>`).join("");
    sList.querySelectorAll("[data-plat]").forEach((el) => (el.onclick = () => {
      p.platform = el.dataset.plat;
      budgetScreen(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function budgetScreen(d) {
    const p = d.project; if (!p) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "NEW GAME · BUDGET";
    const max = Math.max(0, Math.floor(num(state.money)));
    const def = clamp(Math.floor(num(p.budget) || Math.min(max, expectedBudget(d, p))), 0, max);
    p.budget = def;
    const step = Math.max(100, Math.round(max / 100));
    const mood = budgetMood(d, p);
    sList.innerHTML = `<div class="sec">${esc(platformById(p.platform).name)} · set your budget</div>` +
      `<div class="row"><div class="t"><b>Development Budget: <span id="gdBudgetOut">${money(def)}</span></b><span><input id="gdBudget" type="range" min="0" max="${max}" step="${step}" value="${def}" style="width:100%"></span></div></div>` +
      `<div class="row dis"><div class="t"><b id="gdBudgetMood" style="color:${mood.color}">${mood.text}</b><span id="gdBudgetExp">Suggested budget for this platform and team: ${money(expectedBudget(d, p))}</span></div></div>` +
      `<div class="row" data-a="budget-ok"><img src="emoji/2705.png"><div class="t"><b>Continue to Project Menu</b></div>${chev()}</div>`;
    const r = document.getElementById("gdBudget");
    if (r) r.oninput = () => {
      p.budget = Number(r.value);
      const out = document.getElementById("gdBudgetOut");
      if (out) out.textContent = money(p.budget);
      const m = budgetMood(d, p), el = document.getElementById("gdBudgetMood");
      if (el) { el.textContent = m.text; el.style.color = m.color; }
    };
    const ok = sList.querySelector("[data-a='budget-ok']");
    if (ok) ok.onclick = () => projectMenu(d);
    if (typeof sBack !== "undefined") sBack.onclick = () => platformScreen(d);
    sList.scrollTop = 0;
  }
  function projectMenu(d) {
    const p = d.project; if (!p) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "NEW GAME · PROJECT";
    const plat = platformById(p.platform);
    const genre = GENRES.find((g) => g.name === p.genre);
    const genreImg = genre ? `emoji/${genre.emoji}.png` : "emoji/1f3b2.png";
    const team = projectTeam(d, p);
    const promo = PROMOS[clamp(p.promote || 0, 0, PROMOS.length - 1)];
    const style = STYLES[clamp(p.style || 0, 0, STYLES.length - 1)];
    const budget = Math.max(0, Math.floor(num(p.budget)));
    const styleCost = Math.round(budget * style.cost);
    const total = budget + promo.cost + styleCost;
    const estYears = estimateYears(d, p);
    const b = techBonuses(d);
    sList.innerHTML = `<div class="sec">${esc(plat.name)} · ${money(budget)} budget · ${esc(fac(d).name)}</div>` +
      `<div class="row" data-a="genre"><img src="${genreImg}"><div class="t"><b>Genre</b><span>${genre ? esc(genre.name) + " · " + esc(genre.note) : "No genre selected"}</span></div>${chev()}</div>` +
      `<div class="row" data-a="team"><img src="emoji/1f465.png"><div class="t"><b>Assign Employees</b><span>${team.length}/${d.employees.length} assigned</span></div>${chev()}</div>` +
      `<div class="row" data-a="promote"><img src="emoji/1f4e2.png"><div class="t"><b>Promote</b><span>${promo.name} · ${money(promo.cost)} · +${promo.hype} hype · sales ×${promo.sales}</span></div>${chev()}</div>` +
      `<div class="row" data-a="hype"><img src="emoji/1f525.png"><div class="t"><b>Hype</b><span>Hype ${p.hype}/100</span></div>${chev()}</div>` +
      `<div class="row" data-a="style"><img src="emoji/1f528.png"><div class="t"><b>Development Style</b><span>${style.name} · ${style.desc}</span></div>${chev()}</div>` +
      `<div class="row dis"><div class="t"><b>Total cost: ${money(total)}</b><span>You have ${money(state.money)}</span></div></div>` +
      `<div class="row dis"><div class="t"><b>Development time: ${estYears <= 0.5 ? "same year" : estYears.toFixed(2) + " year(s)"}</b><span>Quality +${b.quality.toFixed(2)} · Speed +${pctTxt(b.speed)} · Sales +${pctTxt(b.sales + b.phone)} · Revenue +${pctTxt(b.revenue)}</span></div></div>` +
      `<div class="row" data-a="launch"><img src="emoji/1f680.png"><div class="t"><b>Start Development</b></div>${chev()}</div>`;
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "genre") return genreScreen(d);
      if (a === "team") return teamScreen(d);
      if (a === "promote") return promoteScreen(d);
      if (a === "hype") return hypeScreen(d);
      if (a === "style") return styleScreen(d);
      if (a === "launch") return launch(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function genreScreen(d) {
    const p = d.project; if (!p) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "NEW GAME · GENRE";
    sList.innerHTML = `<div class="sec">Pick a genre</div>` +
      GENRES.map((g) => `<div class="row" data-genre="${g.id}"><img src="emoji/${g.emoji}.png"><div class="t"><b>${esc(g.name)}${p.genre === g.name ? " · Selected" : ""}</b><span>${esc(g.note)}</span></div>${p.genre === g.name ? "" : chev()}</div>`).join("");
    sList.querySelectorAll("[data-genre]").forEach((el) => (el.onclick = () => {
      const g = GENRES.find((x) => x.id === el.dataset.genre);
      if (g) p.genre = g.name;
      projectMenu(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = () => projectMenu(d);
    sList.scrollTop = 0;
  }
  function teamScreen(d) {
    const p = d.project; if (!p) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "NEW GAME · TEAM";
    const rows = d.employees.map((e, i) => {
      const on = p.team.includes(i);
      return `<div class="row" data-emp="${i}"><img src="emoji/1f464.png"><div class="t"><b>${esc(e.name)}${on ? " · Assigned" : ""}</b><span>Skill ${e.skill} · ${on ? "Working on this game" : "Not assigned"}</span></div>${on ? "" : chev()}</div>`;
    }).join("");
    sList.innerHTML = `<div class="sec">Assign employees · ${p.team.length}/${d.employees.length} assigned</div>` +
      (d.employees.length
        ? rows +
          `<div class="row" data-a="team-all"><img src="emoji/1f465.png"><div class="t"><b>Assign Everyone</b></div>${chev()}</div>` +
          `<div class="row" data-a="team-none"><img src="emoji/1f464.png"><div class="t"><b>Assign Nobody</b></div>${chev()}</div>`
        : `<div class="row dis"><div class="t"><b>No employees yet</b></div></div>`);
    sList.querySelectorAll("[data-emp]").forEach((el) => (el.onclick = () => {
      const i = Number(el.dataset.emp);
      const at = p.team.indexOf(i);
      if (at >= 0) p.team.splice(at, 1); else p.team.push(i);
      p.team.sort((a, b) => a - b);
      teamScreen(d);
    }));
    sList.querySelectorAll("[data-a]").forEach((el) => (el.onclick = () => {
      const a = el.dataset.a;
      if (a === "team-all") { p.team = d.employees.map((_, i) => i); return teamScreen(d); }
      if (a === "team-none") { p.team = []; return teamScreen(d); }
    }));
    if (typeof sBack !== "undefined") sBack.onclick = () => projectMenu(d);
    sList.scrollTop = 0;
  }
  function promoteScreen(d) {
    const p = d.project; if (!p) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "NEW GAME · PROMOTE";
    sList.innerHTML = `<div class="sec">Marketing for this game</div>` +
      PROMOS.map((m, i) => `<div class="row" data-promo="${i}"><img src="emoji/${m.emoji}.png"><div class="t"><b>${esc(m.name)}${p.promote === i ? " · Selected" : ""}</b><span>${money(m.cost)} · +${m.hype} hype · sales ×${m.sales} · ${esc(m.desc)}</span></div>${p.promote === i ? "" : chev()}</div>`).join("");
    sList.querySelectorAll("[data-promo]").forEach((el) => (el.onclick = () => {
      p.promote = Number(el.dataset.promo);
      projectMenu(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = () => projectMenu(d);
    sList.scrollTop = 0;
  }
  function hypeScreen(d) {
    const p = d.project; if (!p) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "NEW GAME · HYPE";
    const rows = HYPE_ACTIONS.map((h) => {
      const done = p.hypeFlags.includes(h.id);
      const maxed = p.hype >= 100;
      const can = !done && !maxed;
      const why = done ? "Done" : maxed ? "Hype is already at 100" : `${h.cost ? money(h.cost) + " · " : "Free · "}+${h.min} to +${h.max} hype${h.q ? ` · Quality +${h.q}` : ""} · ${h.desc}`;
      return `<div class="row${can ? "" : " dis"}" data-hype="${h.id}" data-can="${can ? "1" : "0"}"><img src="emoji/${h.emoji}.png"><div class="t"><b>${esc(h.name)}${done ? " · Done" : ""}</b><span>${why}</span></div>${can ? chev() : ""}</div>`;
    }).join("");
    sList.innerHTML = `<div class="sec">Hype ${p.hype}/100</div>` + rows;
    sList.querySelectorAll("[data-hype]").forEach((el) => (el.onclick = () => {
      if (el.dataset.can !== "1") return;
      const h = HYPE_ACTIONS.find((x) => x.id === el.dataset.hype);
      if (!h || p.hypeFlags.includes(h.id)) return;
      if (num(state.money) < h.cost) { if (typeof notice === "function") notice("No money", `${h.name} costs ${money(h.cost)}.`, () => hypeScreen(d), !0); return; }
      state.money = num(state.money) - h.cost;
      const gain = ri(h.min, h.max);
      p.hype = Math.min(100, p.hype + gain);
      p.qBonus += h.q || 0;
      p.hypeFlags.push(h.id);
      if (typeof renderStats === "function") renderStats();
      if (typeof say === "function") say(`Hype +${gain}.`);
      hypeScreen(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = () => projectMenu(d);
    sList.scrollTop = 0;
  }
  function styleScreen(d) {
    const p = d.project; if (!p) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "NEW GAME · STYLE";
    sList.innerHTML = `<div class="sec">Development style</div>` +
      STYLES.map((st, i) => `<div class="row" data-style="${i}"><img src="emoji/${st.emoji}.png"><div class="t"><b>${esc(st.name)}${p.style === i ? " · Selected" : ""}</b><span>${esc(st.desc)}${st.cost ? ` · +${Math.round(st.cost * 100)}% budget` : ""}${st.q ? ` · Quality ${st.q > 0 ? "+" : ""}${st.q}` : ""}${st.sales !== 1 ? ` · Sales ×${st.sales}` : ""}</span></div>${p.style === i ? "" : chev()}</div>`).join("");
    sList.querySelectorAll("[data-style]").forEach((el) => (el.onclick = () => {
      p.style = Number(el.dataset.style);
      projectMenu(d);
    }));
    if (typeof sBack !== "undefined") sBack.onclick = () => projectMenu(d);
    sList.scrollTop = 0;
  }
  function makeGameName() {
    return `${["Neon", "Shadow", "Pixel", "Star", "Iron", "Wild", "Sunset", "Echo", "Crimson", "Nova"][ri(0, 9)]} ${["Quest", "Legends", "Rush", "World", "Chronicle", "Arena", "Tactics", "Odyssey", "Rivals", "Frontier"][ri(0, 9)]}`;
  }
  function launch(d) {
    const p = d.project; if (!p) return open();
    if (p.started) { return developmentScreen(d); }
    const genre = GENRES.find((g) => g.name === p.genre);
    if (!genre) { if (typeof notice === "function") notice("Pick a genre", "Choose a genre before you start development.", () => genreScreen(d), !0); return; }
    const plat = platformById(p.platform);
    const promo = PROMOS[clamp(p.promote || 0, 0, PROMOS.length - 1)];
    const style = STYLES[clamp(p.style || 0, 0, STYLES.length - 1)];
    const budget = Math.max(0, Math.floor(num(p.budget)));
    const styleCost = Math.round(budget * style.cost);
    const total = budget + promo.cost + styleCost;
    if (num(state.money) < total) {
      if (typeof notice === "function") notice("No money", `This project costs ${money(total)} (budget ${money(budget)}, promotion ${money(promo.cost)}, style ${money(styleCost)}). You have ${money(state.money)}.<br>Lower the budget or pick a cheaper promotion/style.`, () => budgetScreen(d), !0);
      return;
    }
    state.money = num(state.money) - total;
    p.started = true;
    p.startAge = num(state.age);
    p.duration = estimateYears(d, p);
    p.progress = 0;
    p.name = p.name || makeGameName();
    if (typeof renderStats === "function") renderStats();
    if (p.duration <= 0.5) {
      finishProject(d);
      return;
    }
    if (typeof say === "function") say(`My studio started developing ${p.name}.`);
    const step = Math.round(100 / p.duration);
    if (typeof notice === "function") notice("Development Started", `${esc(p.name)} (${esc(genre.name)}, ${esc(plat.name)})<br>Budget: ${money(budget)}<br>Estimated time: ${p.duration.toFixed(2)} year(s) · +${step}% each year`, () => { open(); maybeEvent(d, false); }, !1);
    else { open(); maybeEvent(d, false); }
  }
  function finishProject(d) {
    const p = d.project;
    if (!p) return;
    const genre = GENRES.find((g) => g.name === p.genre) || GENRES[0];
    const plat = platformById(p.platform);
    const promo = PROMOS[clamp(p.promote || 0, 0, PROMOS.length - 1)];
    const style = STYLES[clamp(p.style || 0, 0, STYLES.length - 1)];
    const budget = Math.max(0, Math.floor(num(p.budget)));
    const partnerShare = (d.investor && d.investor.gamesLeft > 0 ? d.investor.share : 0) + (d.publisherDeal ? d.publisherDeal.share : 0);
    const b = techBonuses(d);
    const salesMult = 1 + b.sales + (plat.id === "phone" ? b.phone : 0);
    const revenueMult = 1 + b.revenue;
    let q = quality(d, p) + style.q + (p.qBonus || 0) + (d.publisherDeal ? 6 : 0);
    q = clamp(Math.round(q), 5, 100);
    const hype = p.hype || 0;
    const fans0 = num(d.fans);
    const units = Math.round((q * 90 + fans0 * 0.7) * plat.units * (1 + hype / 200) * promo.sales * style.sales * salesMult);
    const price = Math.round((5 + q / 12) * plat.price * 100) / 100;
    const gross = Math.round(units * price * revenueMult);
    const revenue = Math.round(gross * (1 - partnerShare));
    const name = p.name || makeGameName();
    const year = state.age || 0;
    d.games.push({ name, genre: genre.name, platform: plat.name, q, units, price, revenue, gross, budget, hype, year, startedYear: num(p.startAge), years: Math.max(0, year - num(p.startAge)) });
    d.fans += Math.round((units / 10) * (1 + hype / 100));
    d.funds = num(d.funds) + revenue;
    state.money = num(state.money) + revenue;
    if (d.investor && d.investor.gamesLeft > 0) {
      d.investor.gamesLeft -= 1;
      if (d.investor.gamesLeft <= 0) d.investor = null;
    }
    if (d.publisherDeal) d.publisherDeal = null;
    d.project = null;
    if (typeof renderStats === "function") renderStats();
    if (typeof say === "function") say(`My studio released ${name} and earned ${money(revenue)}.`);
    const txt = `${esc(name)} (${esc(genre.name)}, ${esc(plat.name)})<br>Quality: ${q}/100<br>Units sold: ${units.toLocaleString()}<br>Budget: ${money(budget)}<br>Hype: ${hype}/100<br>Revenue: ${money(revenue)}${partnerShare ? `<br>Partners took ${Math.round(partnerShare * 100)}% of ${money(gross)}` : ""}`;
    if (typeof notice === "function") notice("Game Released", txt, () => { open(); maybeEvent(d, false); }, !1);
    else open();
  }
  function developmentScreen(d) {
    const p = d.project;
    if (!p || !p.started) return open();
    if (typeof sTitle !== "undefined") sTitle.textContent = "IN DEVELOPMENT";
    const pct = clamp(Math.round(num(p.progress)), 0, 100);
    const plat = platformById(p.platform);
    const b = techBonuses(d);
    const step = Math.round(100 / Math.max(0.2, num(p.duration)));
    sList.innerHTML =
      `<div class="sec">${esc(p.name || "Current Project")}</div>` +
      `<div class="row dis"><div class="t"><b>${pct}% complete</b><span>${esc(p.genre || "No genre")} · ${esc(plat.name)} · Budget ${money(p.budget || 0)}<div style="height:8px;background:#2a2f3a;border-radius:4px;overflow:hidden;margin-top:6px"><div style="height:100%;width:${pct}%;background:#4da6ff"></div></div></span></div></div>` +
      `<div class="row dis"><div class="t"><b>Started at age ${num(p.startAge)}</b><span>Development time ${num(p.duration).toFixed(2)} year(s) · +${step}% each year</span></div></div>` +
      `<div class="row dis"><div class="t"><b>Technology bonuses</b><span>Quality +${b.quality.toFixed(2)} · Speed +${pctTxt(b.speed)} · Sales +${pctTxt(b.sales + b.phone)} · Revenue +${pctTxt(b.revenue)}</span></div></div>`;
    if (typeof sBack !== "undefined") sBack.onclick = open;
    sList.scrollTop = 0;
  }
  function advanceDevelopment(d, years) {
    if (!d || !d.active) return;
    let n = Math.max(0, Math.floor(years));
    while (n-- > 0) {
      const p = d.project;
      if (!p || !p.started) break;
      const dur = Math.max(0.2, num(p.duration) || 1);
      p.progress = Math.min(100, num(p.progress) + 100 / dur);
      if (p.progress >= 100) { finishProject(d); break; }
    }
  }

  // --------------------------------------------------------------- Occupation row
  function injectRow() {
    if (typeof sList === "undefined" || !sList || typeof state === "undefined") return;
    if (document.getElementById("flGdRow")) return;
    if (!sList.querySelector("[data-j]") && !/OCCUPATION|All/i.test((typeof sTitle !== "undefined" && sTitle.textContent) || "")) return;
    const d = S();
    const facName = fac(d).name;
    const html = `<div class="row" id="flGdRow"><img src="emoji/${studioIcon(d)}.png"><div class="t"><b>Game Dev</b><span>${d.active ? `${esc(d.studio)} · ${d.games.length} game(s) · ${esc(facName)}` : "Start at your parents' house and release games"}</span></div>${typeof CHEV !== "undefined" ? CHEV : "›"}</div>`;
    const top = sList.querySelector(".sec");
    if (top) top.insertAdjacentHTML("afterend", html); else sList.insertAdjacentHTML("afterbegin", html);
    const row = document.getElementById("flGdRow");
    if (row) row.onclick = () => { try { if (typeof play === "function") play("choice"); } catch {} open(); };
  }
  let lastAge = null;
  function boot() {
    if (typeof openOccupation !== "function" || typeof state === "undefined") return setTimeout(boot, 150);
    if (!openOccupation.__flGd) {
      const orig = openOccupation;
      const wrapped = function () { const r = orig.apply(this, arguments); try { injectRow(); } catch (e) { console.warn("[game-dev]", e); } return r; };
      wrapped.__flGd = true;
      openOccupation = wrapped;
    }
    if (!boot.__timer) {
      lastAge = state.age;
      boot.__timer = setInterval(() => {
        try {
          if (!state) return;
          if (lastAge === null) { lastAge = state.age; return; }
          if (state.age === lastAge) return;
          const delta = Math.max(1, Math.min(10, Number(state.age) - Number(lastAge) || 1));
          lastAge = state.age;
          const d = S();
          const wasDev = typeof sTitle !== "undefined" && sTitle && (sTitle.textContent === "IN DEVELOPMENT" || (d.studio && sTitle.textContent === String(d.studio).toUpperCase()));
          if (d && d.active) advanceDevelopment(d, delta);
          if (d && d.active && d.project && d.project.started && wasDev) {
            if (sTitle.textContent === "IN DEVELOPMENT") developmentScreen(d); else open();
          }
          if (d && d.active && d.games.length >= 2) maybeEvent(d, false);
        } catch {}
      }, 1500);
    }
  }
  boot();
  window.FL_GAMEDEV = {
    open, state: S, rivals: RIVALS, stores: STORES, genres: GENRES, platforms: PLATFORMS,
    facilities: FACILITIES, branches: BRANCHES, techs: TECHS, promos: PROMOS, hypeActions: HYPE_ACTIONS, styles: STYLES, studioIcons: STUDIO_ICONS,
    valuation, acquisitionOffer, investmentOffer, publisherOffer, event: maybeEvent, quality,
    techBonuses, techPoints, estimateYears, advanceDevelopment, developmentScreen, finishProject,
  };
})();
