/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* NaBlooLife Update Log (update-log.js). Main Menu > "Update Log": que cambio en cada version y que features trae el juego.
 * Dos pantallas: UPDATES (entradas, la mas nueva arriba; las ve en detalle al tocarla) y FEATURES (todos los content packs con su
 * estado Enabled/Disabled; al tocar uno se abre Content Packs). Una insignia NEW avisa de entradas que aun no abriste (localStorage).
 * Para agregar una entrada: poner un objeto al INICIO de UPDATES. Cargado desde game.html despues de content-packs.js. */
(() => {
  "use strict";
  if (window.UPDATE_LOG) return;

  // id unico, date YYYY-MM-DD, title, icon (ruta bajo unsorted/), items: lineas "NEW:", "FIX:" o "CHANGE:"
  const UPDATES = [
    {
      id: "2026-12-14-football-career-overhaul", date: "2026-12-14", title: "Football Career: elite seasons and real squads", icon: "emoji/26bd.png",
      items: [
        "NEW: Real squads for 28 big clubs (471 players), including Real Madrid, Barcelona, Manchester City, Liverpool, Bayern, PSG, Inter, Milan, Flamengo and Inter Miami. The squad screen shows each player's age and marks the real players.",
        "NEW: A living football world. Every summer the squads age, the oldest players retire, young players come in and the elite clubs trade with each other, so Vinicius may leave Real Madrid and Wirtz may arrive there. The news of that summer appears in the season review.",
        "CHANGE: Elite performance. Goals and assists now come from per-90 rates by position, scaled by skill, team quality, minutes, form, fitness and age. A 99 striker at an elite club averages about 50 goals and 20 assists; 100 goal contributions in one season is possible but very rare. A 70 striker at the same club scores a handful.",
        "CHANGE: Minutes matter. A starter who is good enough plays about 33-36 games, not half a season on the bench, and a weak club no longer gives better numbers than an elite one.",
        "CHANGE: Age curve. Teenagers score less than players in their prime, and the decline after 32 now reaches the numbers, not only the skill rating.",
        "NEW: Individual awards are decided by one season ranking: goals, assists, rating, trophies and the level of the league. The season review shows your place in the Ballon d'Or race and the three names above you, all real players from your world.",
        "FIX: Winning the Ballon d'Or twice in a row is possible again. There is no repeat-winner penalty, so four in a row works, like Messi from 2009 to 2012.",
        "NEW: More awards: Ballon d'Or, The Best FIFA Men's Player, UEFA Men's Player of the Year, the continental Player of the Season, European Golden Shoe, league Golden Boot, Assist Leader, league Player of the Season, Kopa Trophy, Yashin Trophy, Golden Glove, Team of the Season and the Puskas Award. Defenders and goalkeepers are scored on their own terms.",
      ],
    },
    {
      id: "2026-12-12-celebrity-world", date: "2026-12-12", title: "Celebrity World", icon: "emoji/1f31f.png",
      items: [
        "NEW: Celebrity World (content pack). A living entertainment industry from 1800 to today. Over 160 simulated celebrities in music, film and TV, fashion, sport, creators, business, comedy, journalism and food. They age, release projects, win awards, date, marry, split up, feud, retire and come back on their own, and new stars appear every year.",
        "NEW: Real stars, facts only. A separate list of 165 real people from 1800 to today (music, film, sport, fashion, business, comedy, books, food and creators) with country, field, birth and death years and one line about what they are known for. They stay out of the simulation: the game never invents stories, relationships or controversies about a real person.",
        "NEW: Paparazzi and photo agencies. Get photographed outside a restaurant, an airport or a hotel, then pose, give a few lines, walk past, ask for privacy or call a lawyer. Agencies offer money for exclusive pictures, and you can pay for a controlled shoot with your own captions.",
        "NEW: Press and controversies. 15 fictional outlets with real founding eras, a news archive with verification status, and stories that move between unverified, disputed, investigating, substantiated and debunked. A rumour is never treated as a fact.",
        "NEW: Rumours, feuds and diss tracks. Relationship, career, business and social rumours with outcomes (confirmed, denied, partially confirmed, debunked, never confirmed). Music rivalries release fictional response tracks with streams, reactions and consequences, and old rivals can make peace.",
        "NEW: Awards, red carpets and parties. Real award institutions respect their founding year (Oscars 1929, Grammys 1959, Cannes 1946, Ballon d'Or 1956 and more), plus fictional ceremonies for older eras. Snubs, refusals, emotional speeches, fashion fights, galas, premieres and private parties with invitations that depend on your fame.",
        "NEW: Social networks by era, fanbases and fan wars. Platforms appear in the years they exist, fanbases have size, reputation, engagement, merchandise demand and mood, and two releases on the same day can start a fan campaign.",
        "NEW: Your own career. Go into music, film, fashion, sport, creators, business, comedy, books or food and build fame that is separate from sentiment, industry respect, media attention, fan loyalty and sponsor confidence, and that changes by region. Post, give interviews, make statements, apologise, ask for corrections, sue over privacy, do charity work, lie low or host a party.",
        "NEW: Press office. Hire a publicist, a talent manager, a social media manager, a crisis consultant, a lawyer and a media advisor. Each one costs a yearly salary and changes what your statements can do.",
        "NEW: Meet famous people as an ordinary person. Ask for a photo, start a conversation, propose a business deal, ask for an endorsement or invite them to your event, with odds that depend on your own standing.",
        "NEW: Celebrity World sits in Activities and runs when you press Age. It is a content pack, so you can turn it off in Mods without touching your save.",
      ],
    },
    {
      id: "2026-12-09-careers-1800s", date: "2026-12-09", title: "Careers, fewer cards and 1800s Life", icon: "emoji/1f4bc.png",
      items: [
        "NEW: 3 to 5 event cards per year. No more 9-12 popups every Age up: extra news goes to your life log, important moments (offers, arrests, births, inheritances) always show. Settings > Quality of life > Fewer event cards.",
        "NEW: Deeper careers for every job. Your boss is a real person, ask for a raise, yearly reviews with raises that follow inflation, bonuses, performance plans, stress and burnout, vacation days, courses and certifications, hybrid work from 2010 and remote from 2020, headhunters with counteroffers, layoffs in real recessions, and Look for Another Job.",
        "NEW: Over 1,500 new career events: 723 written for specific professions, 516 for 1800s and early 1900s jobs (they had none), and 310 for special careers and the big packs (NBA, NFL, soccer, track, cross country, music, modeling, chess, Wall Street).",
        "NEW: Law, Movie Director, Drift, Racer, Judge, Artist, Politician and Zookeeper can now retire with a pension.",
        "NEW: 1800s Life. Your family's trade and class, schooling or child labor, literacy, Society & Leisure (pubs, theatre, fairs, newspapers, libraries, letters, balls), clubs and societies, moving town by coach, rail or steamer, emigrating to America, Australia and more, courtship with family blessings and dowries, cholera years, financial panics, railway mania, strikes, the workhouse, and land or a family business that passes to your heir.",
        "NEW: 1800s trades have promotions now: apprentice to journeyman to master, sailor to ship captain, clerk to office manager.",
        "NEW: Real world news for every year from 1800 to 1989, by country.",
        "CHANGE: Careers only appear when they exist: no NBA before 1946, no NFL before 1920, no astronauts before 1959, no streaming before 2007. Pro sports pay follows the real year.",
        "FIX: Drift, JDM and Body Genes now write their log lines, My Cartel no longer errors, Go Live and minigames have sound again, WW2 Roles choices apply their effects, and the Mod Menu tools work.",
        "FIX: A fast double tap on Withdraw/Deposit/Transfer could run the transaction twice.",
        "FIX: Two work events in the same year, salaries frozen at the hiring wage, proposals at gas stations in 1850, broken icons.",
      ],
    },
    {
      id: "2026-12-09-track-prison-qol", date: "2026-12-09", title: "Track, prison and quality of life", icon: "emoji/1f3c3.png",
      items: [
        "NEW: Track & Field grows up. Real rounds (heats, semifinals, finals), indoor seasons and World Indoors, World Juniors, Continental Games, a high school record, and new events: steeplechase, hammer, cross country, half marathon, 4x800 and the mixed 4x400.",
        "NEW: Coach and agent in Track. Your coach shapes how you grow, you can work private sessions or switch, and a pro agent brings bigger deals for a cut.",
        "NEW: Doping is a real risk. Performance enhancers speed you up, but big meets can test you: bans, stripped medals, lost sponsors, and a lifetime ban on the third offense.",
        "NEW: A second act after Track. Retire and become a coach, TV analyst, meet director or agent.",
        "NEW: Prison overhaul. The prison menu stays open after every action, shows time left and parole eligibility, and has Parole Hearings, Visitors, a Yearly Routine and a Prison Log.",
        "NEW: Good behavior cuts your sentence (bad behavior adds time), juvie moves you to adult prison at 18 and a clean juvie record can be sealed, parole comes with check-ins, and repeat offenders get longer sentences. Relationships suffer while you are inside.",
        "NEW: Settings > Quality of life. A What changed summary after Age up with the reasons, smoother stats, bigger touch rows, skip result screens, and a Diagnostics panel that copies one report.",
        "FIX: Fame no longer shows NaN, the Fame bar tops out properly, a famous person no longer gets followers twice, and accounts that were stuck at 0 followers now grow with your fame. Track fame now also raises your overall Fame and followers.",
        "FIX: Prison Infirmary and Cry are no longer unlimited, appeals have a cap, bribes show their odds, and a bad value can no longer wipe your fame or followers.",
        "FIX: A mod file that fails to load now tells you instead of failing silently, and Track events that stop existing at your level (1600m, 3200m, cross country) turn into their closest event.",
      ],
    },
    {
      id: "2026-12-07-bugfixes", date: "2026-12-07", title: "Bug fix batch", icon: "emoji/1f527.png",
      items: [
        "FIX: Installing mods from the Workshop no longer fails with \"Storage full\". The list of mods is now kept in the game's own database instead of the browser's small storage.",
        "FIX: Every new email said \"already taken\". The chance now depends on the name, so random names are free again.",
        "FIX: Accounts are no longer suspended for not posting.",
        "FIX: You can now take off a \"new hairstyle\" and go back to normal hair, and it stays that way after aging.",
        "FIX: Bank Heist: after grabbing a hostage you could get stuck and unable to move. Swipes and the pad now respond properly, and Abort sits further from Dig in. Same swipe fix for burglary.",
        "FIX: Jewel Heist: in the restroom you can now see shoes under the door of an occupied stall, and the first push on one only warns you instead of calling the police.",
        "FIX: A parent in prison can no longer come out to play golf or go to the beach with you.",
        "FIX: Fame showed up twice on the main screen.",
        "FIX: Boxing/MMA: a fight can no longer freeze the ring, it finishes on its own if something goes wrong.",
        "FIX: Suspect screen (Dexter): the top text no longer overlaps the title.",
        "FIX: Kids no longer get asked for help with a job interview.",
        "CHANGE: Relatives who ask to borrow money ask for a normal amount, not a percentage of your fortune.",
      ],
    },
    {
      id: "2026-12-05-living-world", date: "2026-12-05", title: "Living world", icon: "emoji/1f310.png",
      items: [
        "NEW: Living World. Every birthday the people around you live a year on their own: promotions, layoffs, new businesses, retirement, moving abroad, weddings, babies, school crushes, new hobbies, trips, money trouble and even fame. You hear about it in your log.",
        "NEW: They reach out first. Calls, visits, Sunday dinners, loans, birthday parties, date nights, surprise gifts, jealous fights and apologies, wedding and graduation invitations, family reunions every four years. It depends on their personality, how they feel about you and the memories you share.",
        "NEW: Family drama without you. Relatives fall out over old inheritances, make peace at reunions and start businesses together. A famous relative's last name can open doors for you, and a scandal can close them.",
        "NEW: Spend Time All is a real outing now. Everyone, family only, friends only, your partner or one by one. Pick dinner, movie night, a picnic, shopping, a road trip, game night, camping or the beach. The story changes with who comes.",
        "NEW: Life Journal (Main Menu). Births, marriages, trips, career moments, family gatherings and everything that happens to the people you love, with filters and a list of famous relatives.",
        "NEW: Supernatural Life. Witches and werewolves awaken in your teens, much more often if it runs in your family. Abilities, weaknesses and an Instinct for animal-hybrid species. Join or found a pack, coven or clan with ranks, rivals, missions and duels for the top. Kids inherit bloodlines: hybrids and a rare Tribrid.",
        "NEW: Make a mod (Workshop). Chat with an AI that knows the game's real code, in a design that feels like Instagram DMs. Send photos, files and stickers, pick from 15 models, change the chat theme and wallpaper, install the mod with one tap and publish it to the Workshop.",
        "NEW: My AI mods (Workshop). Turn the mods you made with the AI on or off, or remove them, without leaving the Workshop.",
        "NEW: Community Workshop. Browse, install and upload player-made mods, with ratings, comments and a review queue so nothing goes public unchecked.",
        "NEW: Wallpapers. 10 backgrounds for your life log and menus (Main Menu > Themes). The overlay follows your theme, so text stays readable in light and dark.",
        "NEW: Offline Mode. Download the whole game (about 400 MB) in small packs, with retries, progress and a Check for updates that only re-downloads what changed. It starts when you press Download now.",
        "NEW: Dexter+ and Mod Menu+. More for the Serial Killer career and more switches in the Mod Menu. Plus five new files of adult workplace and career events.",
        "NEW: Boot guard and NaN guard. The game tells you what broke if it hangs on loading, and stops stats and money from turning into NaN.",
        "FIX: Jewelry. Wear up to five rings, one per finger, and ancient rings go on the ring slot.",
        "FIX: Make a mod message box and attachments. The message bar now lives on the screen itself, so typing and attaching photos or files works.",
      ],
    },
    {
      id: "2026-12-04-military", date: "2026-12-04", title: "Military overhaul", icon: "mil/sf-sas.png",
      items: [
        "NEW: Live here. Every property can be lived in, rented out or left empty. The first home you buy is where you live, so a new mansion no longer gets squatters.",
        "NEW: Special Forces World: 18 elite units (SAS, SBS, Spetsnaz, Sayeret Matkal, Foreign Legion, GIGN, SEAL Team 6, Force Recon and more). Each one has its own way in: survivability tests, a loyalty score, an intelligence rating, or coming from another unit. You earn the badge.",
        "NEW: Missions only that unit can do (Entebbe, Neptune Spear, Nimrod, Kolwezi...) played in steps: planning, approach, entry, clearing. Every choice changes noise, hostage risk, intel and casualties.",
        "NEW: 30 three-year campaigns based on real operations. They can happen in any life, in any year. What you do in year one opens or closes options in years two and three.",
        "NEW: A political layer. Standing with the country you work for, offers from foreign services, suspicion if you serve two enemies (Israel and Iran, Russia and the West), blacklists and retaliation. The Legion covers your identity under France.",
        "NEW: Veterans and consequences: unit reunions, nightmares, private contracts, books and NDAs, boards of inquiry, blackmail.",
        "NEW: Military Expanded is a normal switch in Content Packs. The code 06061944 is not needed any more.",
        "NEW: Peacetime Draft, WW2 Roles and Road to Power (off by default) are now Content Packs.",
        "FIX: Money suddenly dropping to 0 when buying something or getting married. A bad calculation could leave your cash as 'not a number' and the game reset it to 0. New Money Guard pack blocks it and keeps your money, and rent can no longer produce a bad value.",
        "FIX: Deployments now send you to a real war when one is going on, instead of a random minefield.",
        "NEW: Horse Farm pack: buy a farm, breed and train horses, hire a trainer and a jockey, race up to the Triple Crown, or become a Horse Trainer for clients.",
        "NEW: Dexter pack (Serial Killer career only): The Code, hunt other killers, a cover job in forensics or the police, a boat you name, a kill room, and a chance of a sympathetic cop or a not-guilty verdict.",
        "NEW: Dragon Ball Z is back, as a Content Pack. New Life > Start Dragon Ball Z: pick your race, be born on its planet with a family of your race, and live as a Ki Warrior.",
        "NEW: Start at 18 (Content Pack). Answer five questions about your childhood and the game lives your first 18 years for you, events included. There is always a Stop button.",
        "NEW: War Front pack. The combat tour is rebuilt: battles in steps, a squad that stays with you, a front that moves every year, command decisions for officers, moral dilemmas and inquiries, leave, homecoming and trauma.",
        "NEW: This Update Log.",
      ],
    },
    {
      id: "2026-12-03-track", date: "2026-12-03", title: "Track & Field, NFL Career, Metals & Minerals", icon: "emoji/1f3c3.png",
      items: [
        "NEW: Track & Field career: training, injuries, the Diamond League Final and Conference Championships.",
        "NEW: NFL Career pack.",
        "NEW: Metals & Minerals pack.",
        "CHANGE: Harder money: a difficulty switch for the economy, homeless survival activities, poverty hiring, gun murders and Business Empire with no cap.",
      ],
    },
    {
      id: "2026-12-02-port", date: "2026-12-02", title: "The overhaul layout", icon: "emoji/1f4e6.png",
      items: [
        "CHANGE: The game is split into small files and Content Packs. Every extra feature is a switch you can turn on or off.",
        "CHANGE: Custom People, Custom Cities and Sports Teams were restyled and follow your theme.",
        "CHANGE: The screen fills sideways without relying on a script.",
      ],
    },
  ];

  const SEEN_KEY = "nablooLife-updatelog-seen";
  const seen = () => { try { return localStorage.getItem(SEEN_KEY) || ""; } catch { return ""; } };
  const markSeen = () => { try { localStorage.setItem(SEEN_KEY, UPDATES[0].id); } catch {} };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const tagOf = (l) => (/^NEW:/.test(l) ? "NEW" : /^FIX:/.test(l) ? "FIX" : /^CHANGE:/.test(l) ? "CHANGE" : "");
  const unseenCount = () => { const s = seen(), i = UPDATES.findIndex((u) => u.id === s); return i === -1 ? UPDATES.length : i; };

  const row = (attr, img, title, sub) =>
    `<div class="row" ${attr}><img src="${img}" style="object-fit:contain"><div class="t"><b>${title}</b>${sub ? `<span>${sub}</span>` : ""}</div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
  const screenOpen = (title, back, html) => {
    sTitle.textContent = title; sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;"; sBack.onclick = back;
    sList.innerHTML = html; sList.scrollTop = 0;
    screen.classList.add("open");
  };

  function openLog() {
    typeof play === "function" && play("choice");
    markSeen();
    const html =
      row('data-ul="features"', "emoji/2728.png", "Features in the game", "Every pack and what it adds") +
      '<div class="sec">Updates</div>' +
      UPDATES.map((u, i) => row(`data-ul="u${i}"`, u.icon, esc(u.title), `${u.date} · ${u.items.length} change${u.items.length > 1 ? "s" : ""}`)).join("") +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Newest on top. Tap an update to read it.</div>';
    screenOpen("UPDATE LOG", typeof openMainMenu === "function" ? openMainMenu : () => screen.classList.remove("open"), html);
    sList.querySelectorAll("[data-ul]").forEach((el) => (el.onclick = () => {
      const k = el.dataset.ul;
      if (k === "features") return openFeatures();
      openEntry(UPDATES[+k.slice(1)]);
    }));
  }
  function openEntry(u) {
    typeof play === "function" && play("choice");
    const lines = u.items.map((l) => { const t = tagOf(l); return `<div style="text-align:left;margin:6px 0"><b>${t}</b> ${esc(t ? l.slice(t.length + 1).trim() : l)}</div>`; }).join("");
    jCard({ tag: u.date, iconSrc: u.icon, title: u.title, close: !0, lead: lines, choices: [["Close", () => {}]] });
  }
  function openFeatures() {
    const CP = window.CONTENT_PACKS, mods = (CP && CP.MODS) || [];
    const html =
      '<div class="sec">Content Packs</div>' +
      (mods.length
        ? mods.map((m) => { const on = CP.isOn ? CP.isOn(m) : true; return row(`data-cp="${esc(m.id)}"`, m.icon || "ui/gear.png", esc(m.name || m.id), `${on ? "Enabled" : "Disabled"}${m.desc ? ` · ${esc(m.desc).slice(0, 140)}${m.desc.length > 140 ? "..." : ""}` : ""}`); }).join("")
        : '<div class="mm-foot" style="padding:10px 14px">Content Packs are not loaded.</div>') +
      '<div class="mm-foot" style="padding:10px 14px;text-align:left">Tap a pack to open Content Packs and switch it on or off.</div>';
    screenOpen("FEATURES", openLog, html);
    sList.querySelectorAll("[data-cp]").forEach((el) => (el.onclick = () => { CP && CP.open && CP.open(); }));
  }

  // fila en el Main Menu (arriba), con insignia NEW si hay entradas sin abrir
  let hooked = false;
  function hookMenu() {
    if (hooked || typeof openMainMenu !== "function") return;
    hooked = true;
    const orig = openMainMenu;
    openMainMenu = function () {
      const r = orig.apply(this, arguments);
      try {
        if (!document.getElementById("ulRow")) {
          const n = unseenCount();
          sList.insertAdjacentHTML("afterbegin", '<div class="sec">What\'s new</div>' + row('id="ulRow"', "emoji/1f4dc.png", `Update Log${n ? ` <em>(${n} new)</em>` : ""}`, "What changed and what the game has"));
          document.getElementById("ulRow").onclick = openLog;
        }
      } catch (e) { console.warn("[update-log] menu", e); }
      return r;
    };
  }
  window.UPDATE_LOG = { UPDATES, open: openLog, unseenCount };
  const boot = () => (typeof openMainMenu === "function" ? hookMenu() : setTimeout(boot, 300));
  boot();
})();
