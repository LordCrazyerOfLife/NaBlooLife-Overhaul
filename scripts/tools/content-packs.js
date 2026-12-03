/* NaBlooLife Content Packs (content-packs.js)
 *
 * Cargado desde game.html despues de mod-switch.js. No usa mods.js.
 * Each entry in MODS is { id, name, icon, src, desc, deps? }; `deps` load before `src`.
 * The mod files live in mod/content-packs/. Paths are relative to unsorted/ (the <base>). To add a mod, add an entry: game.html needs no change.
 * Choices are saved in localStorage["modloader-enabled"] (mods are on by default).
 */
(() => {
  "use strict";

  if (window.CONTENT_PACKS) return;

  const MODS = [
    {
      id: "black-market",
      name: "Black Market",
      icon: "blackmarket/bm-07-oni-mask.png",
      src: "../mod/content-packs/blackmarket.js?v=1",
      desc: "Activities, Black Market (18+): an Antique Peddler, Arms Dealer, Art Thief and Jewel Fencer sell katanas, watches, chains, crowns, masks and more. Dealers have an attitude (prices, haggling), goods can be fakes until you pay for an appraisal, you can sell to a fence, and the police can raid you.",
    },
    {
      id: "rich-life",
      name: "Rich Life",
      icon: "emoji/1f4b8.png",
      src: "../mod/content-packs/rich-life.js?v=2",
      desc: "What comes with money: family and friends asking for loans (say no and they get angry), paparazzi headlines when you buy a mansion or a supercar, scams and break-ins, police heat, fans and critics, and a yearly tax season with audits if you cheat.",
    },
    {
      id: "chess-career",
      name: "Chess Career",
      icon: "emoji/265f-fe0f.png",
      src: "../mod/content-packs/chess.js?v=6",
      deps: ["../mod/content-packs/chess-engine.js?v=2", "../mod/content-packs/chess-puzzles.js?v=2", "../mod/content-packs/chess-events.js?v=2"],
      desc: "Play chess from childhood to the World Championship: FIDE rating, titles from CM to GM, norms, tournaments, coaches, lessons, puzzles and the Pawnder site. Find it in Occupation, Special Careers.",
    },
    {
      id: "gang-bang",
      name: "Gang Bang",
      icon: "special/gangbang.png",
      src: "../mod/content-packs/gang.js?v=12",
      desc: "Join a street gang, rise from Prospect to Boss, hustle, fight for turf and keep the police heat down. Find it in Occupation, Special Careers.",
    },
    {
      id: "drift-boy",
      name: "Drift Boy",
      icon: "emoji/1f3ce-fe0f.png",
      src: "../mod/content-packs/drift.js?v=10",
      deps: ["../mod/content-packs/drift-track.js?v=8"],
      desc: "A new special career: from illegal street runs to the pro league. Tandem battles (you lead, you chase, the judges score Angle, Speed and Line), tuning, a mechanic who may scam you, sponsors, a team and trips to Tokyo, Hakone and Fuji. You can also drive the track yourself in a drift minigame from the Drift Boy menu. Find it in Occupation, Special Careers.",
    },
    {
      id: "jdm-mods",
      name: "JDM Mods",
      icon: "cars/jdm-13.png",
      src: "../mod/content-packs/jdmmods.js?v=2",
      deps: ["../mod/content-packs/jdmmods-data.js?v=1"],
      desc: "A new Shopping store: drift cars (60 JDM models, new and used, a new random selection every year) and 105 performance parts. Parts add rating that Drift Boy counts; a roll cage and a harness make crashes cheaper. Find it in Shopping.",
    },
    {
      id: "femboy",
      name: "Femboy Journey",
      icon: "emoji/1f485.png",
      src: "../mod/content-packs/femboy.js?v=2",
      desc: "Help an adult male friend explore his feminine side: clothes, a new name, coming out, transition, and a few very direct attempts to seduce you. Find it on an adult male friend in Relationships.",
    },
    {
      id: "special-life",
      name: "Special Life: Racer, Judge & Artist",
      icon: "emoji/1f3ce-fe0f.png",
      src: "../mod/content-packs/special-life.js?v=3",
      desc: "Three special careers: illegal street racer with nationwide police heat and an underground exotic-car auction, judge with evidence, sentences, bribes and revenge, and artist with a real drawing canvas whose pieces persist in localStorage.",
    },
    {
      id: "political-career",
      name: "Political Career",
      icon: "special/politician.png",
      src: "../mod/content-packs/politician.js?v=5",
      desc: "Run for office from School Board to President: ranks, powers, campaigns, elections and scandals. Find it in Occupation, Special Careers.",
    },
    {
      id: "nk",
      name: "North Korea Events",
      icon: "emoji/1f575-fe0f.png",
      src: "../mod/content-packs/nk.js?v=1",
      desc: "Country-specific life events for characters born in North Korea: a songbun social class at birth, food rationing, mandatory ideology sessions, the risk of being reported by an informant, and a rare, high-risk chance to attempt leaving the country. Only activates when your country is North Korea.",
    },
    {
      id: "custom-teams",
      name: "Custom Teams",
      icon: "emoji/26bd.png",
      src: "../mod/content-packs/custom-teams.js?v=1",
      deps: ["../mod/content-packs/futbol-data.js?v=1"],
      desc: "Applies your edited and added football clubs (name, reputation, league) on top of the Football Career data before it starts. It only reads clubs saved in localStorage[\"freelife-custom-teams\"]; you create that data in Main Menu, Custom.",
    },
    {
      id: "football-career",
      name: "Football Career",
      icon: "emoji/26bd.png",
      src: "../mod/content-packs/futbol.js?v=32",
      deps: ["../mod/content-packs/futbol-data.js?v=1", "../mod/content-packs/futbol-events.js?v=2", "../mod/content-packs/futbol-events-life.js?v=2"],
      desc: "A full BitLife-style football life: high-school team, academy, first team, league/cup/continental/national-team competitions, key match decisions, transfers, loans, contracts and a permanent trophy cabinet. Find it in Occupation, Special Careers.",
    },
    {
      id: "auction-house",
      name: "Auction House",
      icon: "emoji/1f528.png",
      src: "../mod/content-packs/auctions.js?v=3",
      desc: "Auctions at the end of Shopping: a new catalogue every year with collectible hypercars, exotic cars, watches and chains. Bid live against named rivals with private limits and memories, jump-bid to scare them off, and pay a 10% buyer's premium when you win.",
    },
    {
      id: "licenses",
      name: "Licenses",
      icon: "cars/ui-license.png",
      src: "../mod/content-packs/licenses.js?v=2",
      desc: "License Office in Activities: car, motorcycle, commercial (CDL), boat, private pilot, helicopter and firearm licenses, each with a written exam and a practical test. They unlock sport bikes, boats, planes, helicopters, legal guns and driver jobs.",
    },
    {
      id: "mental-health",
      name: "Mental Health",
      icon: "emoji/1f9e0.png",
      src: "../mod/content-packs/mentalhealth.js?v=7",
      desc: "A serious mental-health layer: depression, anxiety, ADHD, bipolar disorder and PTSD with hidden symptoms, evaluation, therapy, medication with side effects, and real effects on stats, work and relationships. Military combat can cause PTSD. Also adds a sadistic streak as a personality trait (not a disorder) that ties into Melon and Infamous Killers. Find it in Activities.",
    },
    {
      id: "nba-career",
      name: "NBA Career",
      icon: "bball/ball.png",
      src: "../mod/content-packs/nba.js?v=8",
      deps: ["../mod/content-packs/nba-data.js?v=1"],
      desc: "A full NBA life with all 30 teams, coaches, rosters and logos: high school, college offers, the draft lottery, rookie scale and free-agent contracts, playoffs, awards (All-Star, All-NBA, MVP, DPOY, ROY, Finals MVP), sneaker deals, trades, injuries, 25+ events, retirement and the Hall of Fame. Find it in Occupation, Special Careers, Pro Athlete.",
    },
    {
      id: "bball-leagues",
      name: "Basketball Leagues",
      icon: "bball/ball.png",
      src: "../mod/content-packs/bball-leagues.js?v=1",
      deps: ["../mod/content-packs/nba.js?v=8"],
      desc: "Extra basketball leagues and international play: G-League, Euro-style leagues, WNBA route, and Olympics/FIBA tournaments tied to NBA careers.",
    },
    {
      id: "bball-after",
      name: "Basketball After Career",
      icon: "bball/ball.png",
      src: "../mod/content-packs/bball-after.js?v=1",
      deps: ["../mod/content-packs/nba.js?v=8"],
      desc: "Life after basketball: coach, GM, franchise owner, TV analyst, or academy owner.",
    },
    {
      id: "track-career",
      name: "Track & Field",
      icon: "emoji/1f3c3.png",
      src: "../mod/content-packs/track.js?v=3",
      deps: ["../mod/content-packs/track-data.js?v=2", "../mod/content-packs/track-events.js?v=1", "../mod/content-packs/track-mini.js?v=5"],
      desc: "A track and field life: pick up to three of 20 events (100m to the marathon, hurdles, jumps, throws, decathlon / heptathlon). High school regionals and state, college conference and NCAA, then the pro circuit: Diamond League, National Championships or Olympic Trials, national team selection, World Championships and the Olympic Games. Real marks anchored on the world records, personal bests, national and world records, world rankings, rivals, sponsors, a pro contract, 10 career ranks from High School Athlete to Track & Field Legend, event minigames, retirement and the Hall of Fame.",
    },
    {
      id: "commodities",
      name: "Metals & Minerals",
      icon: "mining/gold-bars.png",
      src: "../mod/content-packs/commodities.js?v=1",
      desc: "Assets > Metals & Minerals: buy and sell gold, silver, platinum, palladium, copper, lithium and uranium. Past prices follow real yearly averages; after 2026 they are simulated with a long-run upward drift, news and market shocks, and the same prices feed the old bullion Vault.",
    },
    {
      id: "nfl-career",
      name: "NFL Career",
      icon: "sports/nfl/leagues/nfl.png",
      src: "../mod/content-packs/nfl.js?v=3",
      deps: ["../mod/content-packs/nfl-data.js?v=1", "../mod/content-packs/nfl-events.js?v=1"],
      desc: "A full NFL life with all 32 teams and logos: pick one of 13 positions (your body decides what fits), high school, college and the portal, the combine, the 7-round draft or undrafted free agency, rookie deals, fifth-year options, extensions, the franchise tag and free agency under the salary cap. The real 17-game schedule formula, a 14-team playoff bracket and the Super Bowl (play the final drive), awards (MVP, OPOY, DPOY, rookies, All-Pro, Pro Bowl), injuries by weeks, the concussion protocol, 40+ events, position drills as training minigames, retirement and a Hall of Fame vote five years later.",
    },
    {
      id: "zookeeper",
      name: "Zookeeper",
      icon: "emoji/1f981.png",
      src: "../mod/content-packs/zoo.js?v=4",
      desc: "A zoo career from volunteer to director: care for named animals, run shows, breed viral babies, and handle escapes, bites, a child in the gorilla enclosure, activists and inspections. Dark side: animal trafficking, a private big-cat collection and budget cuts. Also exotic pets at home, plus your own zoo: Assets, Zoo. Buy every species (with its art), build enclosures, set staff and tickets, breed viral babies. The career is in Occupation, Special Careers.",
    },
    {
      id: "bank-heist",
      name: "Bank Heist",
      icon: "emoji/1f3e6.png",
      src: "../mod/content-packs/bank-heist.js?v=19",
      desc: "Replaces the quick Bank Robbery in Crimes with a playable heist: a bank with a main hall, tellers, vault room, offices, roof and service tunnels. Recruit a crew, bring gear, get past guards and cameras, take hostages, face the police standoff and negotiations, then escape. Not available in old eras.",
    },
    {
      id: "armed-cops",
      name: "Armed Cops",
      icon: "emoji/1f46e.png",
      src: "../mod/content-packs/armed-cops.js?v=1",
      desc: "When the police come to arrest you and you are carrying a gun, you can shoot your way out. It is a real fight: your firepower comes from the gun you carry and the number of officers grows with your notoriety and wanted level. Lose and you are shot, disarmed and charged with the gun; win and you become a fugitive, and the courts get harsher. Notoriety drops when you change how you look or your identity. Also used by Bank Heist.",
    },
    {
      id: "body-genes",
      name: "Body Genes",
      icon: "emoji/1f9ec.png",
      src: "../mod/content-packs/body-genes.js?v=3",
      desc: "Height, weight and wingspan are inherited from the family. Every person gets a stable genetic potential, grows into it year by year, and the adult body helps or hurts you in sports. Adds yearly everyday moments about your body and passes your traits on to your children.",
    },
    {
      id: "local-currency",
      name: "Local Currency",
      icon: "emoji/1f4b8.png",
      src: "../mod/content-packs/currency-fx.js?v=1",
      desc: "Every price, salary and balance is still kept in US dollars, but it is shown in the money of the country you live in at an approximate exchange rate, so a $2 car in the Dominican Republic reads RD$118. Switching it off shows plain dollars again straight away.",
    },
    {
      id: "arms-events",
      name: "Arms Events",
      icon: "emoji/1f52b.png",
      src: "../mod/content-packs/arms-events.js?v=1",
      desc: "A yearly chance of an event about the guns you own (28 events), and when you carry a gun, Armed Robbery, Mugging, Home Invasion and the pistol jewel-robbery events gain a \"Pull your gun\" option. Needs the new Gun Dealers.",
    },
    {
      id: "gang-wars",
      name: "Gang Wars",
      icon: "special/gangbang.png",
      src: "../mod/content-packs/gangwars.js?v=5",
      desc: "A war layer for the Gang Bang career: two big alliances plus independent cliques, a relationship with every gang that spreads through the network, blocks of territory with owners, spins that raise your body count, reputation and heat and usually bring retaliation, diss tracks, truces and injunctions or federal cases against bosses. Needs the Gang Bang pack.",
    },
    {
      id: "movie-director",
      name: "Movie Director",
      icon: "director/clap.png",
      src: "../mod/content-packs/director.js?v=12",
      deps: ["../mod/content-packs/director-data.js?v=2"],
      desc: "Special Careers, Movie Director (18+). Write, finance, cast, shoot and release your own films. Pick genre, theme, plot twist and story; fix script problems; get a studio like Sony or Warner to fund and publicize you (or pay for it yourself); hire real actors who age with the years; survive casting, direction and budget problems; then watch Rotten Tomatoes, IMDb, Metacritic, Letterboxd, CinemaScore and the box office rate you. Viral combos, awards, sequels and a rank from Film Student to Hollywood Legend.",
    },
    {
      id: "my-cartel",
      name: "My Cartel",
      icon: "cars/cartel-01.png",
      src: "../mod/content-packs/mycartel.js?v=9",
      desc: "Found your own cartel in Activities: pick a name and a crest PNG from your device, invent your own drugs (the lab rolls the purity and the street price, and you can pay to clean a batch up), recruit lookouts, mules, cooks, sicarios and lieutenants, buy guns and gear for them, and buy the armored cartel trucks (cartel-01 to cartel-12) for your fleet. Move the product with camellos on the corners and with tunnels under the border into the US, where it sells for two to three times as much. 40+ cartel events every year, from rival convoys and DEA planes to snitches, raids, betrayals and people who recognize you in the street. Its income is dirty money and goes through Money Laundering when that mod is on.",
    },
    {
      id: "money-laundering",
      name: "Money Laundering",
      icon: "emoji/1f9fc.png",
      src: "../mod/content-packs/laundering.js?v=2",
      desc: "Dirty money is not spendable money. Proceeds from stolen art, fences and cartel business go to a dirty pool, and you launder them in Crime, Money Laundering through fronts: car wash, laundromat, bar, construction firm, casino, offshore shell company and a crypto mixer, each with its own cut, yearly capacity and audit risk. A legit special career can also front for you. Every dirty payment leaves a paper trail, and investigators may reopen old cases years later. If you switch it off, money already in the dirty pool stays there.",
    },
    {
      id: "lawyers",
      name: "Lawyers",
      icon: "emoji/2696-fe0f.png",
      src: "../mod/content-packs/lawyers.js?v=1",
      desc: "Activities, Lawyers: five local firms from cheap to elite. Keep one on retainer (paid every year when you age up) and they join your Criminal Charges case for free, improve your odds of a not-guilty verdict, shorten your sentence and help in civil lawsuits.",
    },
    {
      id: "law-career",
      name: "Law Career",
      icon: "prison/gavel.png",
      src: "../mod/content-packs/law-career.js?v=2",
      desc: "Occupation, Legal Career: from Law Student through Associate, Partner and Managing Partner to Judge. Each year you get up to three case files built from random parts, choose how to argue them (lean on your evidence, discredit theirs, settle or call a surprise witness), win fees and reputation, appeal losses, open your own firm and, as a Senior Partner, accept a judgeship.",
    },
    {
      id: "perks",
      name: "Perks",
      icon: "emoji/1f381.png",
      src: "../mod/content-packs/perks.js?v=2",
      desc: "Gives the premium marketplace items real effects: a resume or diploma means you are never rejected for a job, the Golden Pacifier lets you pick your baby's sex, the potion blocks STDs, the wrench makes car upkeep free, the blade makes murder always succeed, plus yearly bonuses like interest on your cash, extra Looks and family goodwill. Each perk can be paused from Settings, Perks.",
    },
    {
      id: "demographics",
      name: "Demographics",
      icon: "emoji/1f4ca.png",
      src: "../mod/content-packs/demographics.js?v=1",
      desc: "Every country gets its own population mix, and each group has its own skin, eye and hair colour odds, so 13% of the people you meet in the United States are black, about half have brown eyes and green eyes are around 9%. Family blends their parents' looks.",
    },
    {
      id: "private-islands",
      name: "Private Islands",
      icon: "islands/island-01-modern-villa.png",
      src: "../mod/content-packs/private-islands.js?v=1",
      desc: "Islands with a real size: every year Archipelago Estates lists a handful of islands of 1,000 to 65,000 acres with a price that follows the size ($100M to $10B). Size also sets the number of guests and the yearly upkeep (about 1% of the price).",
    },
    {
      id: "go-live",
      name: "Go Live",
      icon: "emoji/1f4f1.png",
      src: "../mod/content-packs/golive.js?v=3",
      desc: "A live-streaming minigame: pick a platform, answer chat and viewer events for a few seconds each, and watch your viewers, gifts, followers, reputation and police heat move. Roasting a rival gang can get you banned, give away your location or bring retaliation. Used by Gang Wars.",
    },
    {
      id: "zoo-trip",
      name: "Zoo Trip",
      icon: "emoji/1f981.png",
      src: "../mod/content-packs/zoo-trip.js?v=2",
      desc: "Activities > Zoo Trip, once a year: 17 random events (escapes, a monkey bite, a panda birth, a keeper's tour, a viral sloth photo, a heat wave and more) with choices that change happiness, health, smarts, looks, money and relationships.",
    },
    {
      id: "trophies-410",
      name: "410 Trophies",
      icon: "emoji/1f3c6.png",
      src: "../mod/content-packs/trophies-410.js?v=1",
      desc: "410 new achievements across cars, drift, JDM parts, islands, careers, money, relationships, prison, zoo trips and lives. Open them from Main Menu > Achievements.",
    },
    {
      id: "game-features-v2",
      name: "Game Features v2",
      icon: "emoji/1f91d.png",
      src: "../mod/content-packs/game-features-v2.js?v=2",
      desc: "Nine life additions in one pack. Exes: call, gift or have a booty call, with consequences (your partner can find out, and there is a pregnancy risk), and rekindle old relationships. Make Friends at school and after work. Email your family and get contextual replies. Celebrity Life in Activities: write a book (from age 10), TV interviews, commercials and photoshoots, with pay that follows your fame. Currency Exchange in Activities. Visit a Country in Activities: travel abroad for a while without moving, with time off depending on your job. A 2020-2022 pandemic with lockdowns, virtual classes, remote work and closed venues. Armed self-defense when you carry a firearm and get attacked. Country-based skin, eye and hair looks (better with Demographics on).",
    },
    {
      id: "shooter-minigame",
      name: "Shooter Minigame",
      icon: "emoji/1f52b.png",
      src: "../mod/content-packs/minigame-shooter.js?v=2",
      desc: "A top-down pixel-art shooting game with waves of enemies, allies, bosses and three maps (street, warehouse, park), drawn entirely by code. Your gun's power comes from the Gun Dealers. Gang Wars uses it for gang fights; without it those fights are skipped.",
    },
  ];

  // ---------------------------------------------------------------- on/off por mod
  const STORE_KEY = "modloader-enabled";
  const readState = () => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      return s && typeof s === "object" ? s : {};
    } catch {
      return {};
    }
  };
  const writeState = (s) => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(s));
    } catch {}
  };
  const isOn = (m) => {
    const s = readState();
    if (typeof s[m.id] === "boolean") return s[m.id];
    if (typeof s[m.src] === "boolean") return s[m.src]; // formato viejo, por src
    return true; // por defecto: encendido
  };
  const setOn = (m, on) => {
    const s = readState();
    (s[m.id] = on), writeState(s);
  };

  // ---------------------------------------------------------------- carga de scripts
  const loaded = new Set();
  const order = [];
  const addScript = (src, done) => {
    const s = document.createElement("script");
    (s.src = src), (s.async = !1); // async=false keeps the order the tags were added in
    if (done) s.onload = s.onerror = done;
    document.head.append(s);
  };
  function inject(src, id) {
    if (!src || loaded.has(src)) return;
    loaded.add(src);
    order.push(src);
    try {
      MOD_SWITCH.watch(new URL(src, document.baseURI).href, id);
      // runs just before the mod's file, to note the game's functions as they are
      const marker = URL.createObjectURL(new Blob([`MOD_SWITCH.begin(${JSON.stringify(id)})`], { type: "text/javascript" }));
      addScript(marker, () => URL.revokeObjectURL(marker));
      addScript(src, () => MOD_SWITCH.end(id));
      console.log(`[content-packs] loaded "${src}"`);
    } catch (e) {
      console.warn("[content-packs] failed to load", src, e);
    }
  }
  function loadOne(m) {
    if (!m || !m.src || !isOn(m)) return false;
    [...(m.deps || []), m.src].forEach((s) => inject(s, m.id));
    return true;
  }
  const loadAll = () => MODS.forEach(loadOne);
  // switch a mod on or off now, without a reload
  function toggle(m, on) {
    setOn(m, on);
    MOD_SWITCH.set(m.id, on);
    if (on) loadOne(m);
  }

  // ---------------------------------------------------------------- filas con alto flexible
  (() => {
    const css = document.createElement("style");
    css.textContent =
      "[data-cp]{height:auto;min-height:76px;padding:10px 14px;align-items:flex-start}" +
      "[data-cp] img{margin-top:2px}" +
      "[data-cp] .ck{margin-top:2px}";
    document.head.append(css);
  })();

  // ---------------------------------------------------------------- pantalla del loader (standalone, no toca el Workshop)
  function openModLoader() {
    typeof play === "function" && play("choice");
    sList.innerHTML = "";
    (sTitle.textContent = "CONTENT PACKS"), (sSub.style.display = "none");
    (sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;"),
      (sBack.onclick = () => (typeof openMainMenu === "function" ? openMainMenu() : screen.classList.remove("open")));

    const row = (attr, m, on) =>
      `<div class="row" ${attr}><img src="${m.icon || "ui/gear.png"}" style="object-fit:contain"><div class="t"><b>${m.name || m.src}</b>` +
      `<span>${on ? "Enabled" : "Disabled"}${m.desc ? ` · ${m.desc}` : ""}</span></div>` +
      `<img class="ck" src="${modBox(on)}"></div>`;
    sList.innerHTML =
      '<div class="mm-foot" style="padding:8px 14px; text-align:left">Switch mods on or off. It takes effect straight away.</div>' +
      '<div class="sec">Content Packs</div>' +
      MODS.map((m) => row(`data-cp="${m.id}" data-mlr="1"`, m, isOn(m))).join("");
    const click = (el, fn) =>
      (el.onclick = () => {
        typeof play === "function" && play("choice");
        fn();
      });

    sList.querySelectorAll("[data-cp]").forEach((el) => {
      click(el, () => {
        const m = MODS.find((x) => x.id === el.getAttribute("data-cp")),
          nowOn = !isOn(m);
        toggle(m, nowOn);
        el.querySelector(".ck").src = modBox(nowOn);
        const sub = el.querySelector(".t span");
        if (sub) sub.textContent = `${nowOn ? "Enabled" : "Disabled"}${m.desc ? ` · ${m.desc}` : ""}`;
        typeof notice === "function" &&
          notice(
            nowOn ? "Mod Enabled" : "Mod Disabled",
            nowOn
              ? `${m.name || m.src} is on.`
              : `${m.name || m.src} is off. Changes it already made to your life, save or things on screen may stay until you reload.`,
            null,
            !0,
          );
      });
    });
    sList.scrollTop = 0;
  }

  // ---------------------------------------------------------------- menú principal + arranque
  let hooked = false;
  function hookMenu() {
    if (hooked) return;
    hooked = true;
    const orig = openMainMenu;
    openMainMenu = function () {
      const r = orig.apply(this, arguments);
      try {
        MOD_SWITCH.menuRow("cpRow", 2, "Content Packs", "Careers, events and extra content", openModLoader);
      } catch (e) {
        console.warn("[content-packs] menu", e);
      }
      return r;
    };
  }

  function ready() {
    return (
      !!window.MOD_SWITCH &&
      typeof openMainMenu === "function" &&
      typeof sList !== "undefined" &&
      !!sList &&
      typeof modBox === "function" &&
      !!document.querySelector(".phone")
    );
  }
  function boot() {
    if (!ready()) return setTimeout(boot, 60);
    // the game's "Mods" setting (Mod Workshop) turns this whole screen off
    if (typeof mods !== "undefined" && mods && mods.modLoader === false) return;
    hookMenu();
    loadAll();
  }

  window.CONTENT_PACKS = {
    MODS,
    load: loadOne,
    reload: loadAll,
    open: openModLoader,
    loaded: () => order.slice(),
    isOn,
    setOn,
    toggle,
  };
  // loaded from game.html: wait for the rest of the page's scripts first
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
