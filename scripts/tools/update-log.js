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
      id: "2026-12-28-boxing-careers-crime-family-social-spy-and-banking", date: "2026-12-28", title: "Boxing fixes, new careers, crime, family, social, spy and banking", icon: "emoji/1f94a.png",
      items: [
        "NEW: Boxing Career playable pack. Create a boxer (nickname, stance, style, block, fighter style, height, reach, weight, muscle), train, manage weight and divisions from Strawweight to Heavyweight, climb from #20 to champion, defend the belt, hire coaches and a manager, and fight with keyboard or touch controls.",
        "NEW: Boxing fights now use UFL Fight Night-style visuals in a boxing ring: two fighters with heads and gloves, movement, knockback, screen flash, health bars and stamina bars under health, with up/down/in/out and jab, cross, hook and uppercut controls.",
        "FIX: Boxing Go back and the < button now return to Occupation instead of the striking sports list.",
        "NEW: Boxing retirement and comeback. Retire from the hub, keep record, earnings and fame, and start a comeback later with age penalties and a lower starting ranking.",
        "FIX: Boxing setup no longer shows raw code for the nickname; the life log and setup use the actual nickname.",
        "NEW: Expanded Indie Music with more studios, mixtapes, samples, streaming stats and money from Spotify, Apple Music, YouTube Music and SoundCloud, general shows, Drill/hip hop shows and random risk events without the Risky Moves menu.",
        "NEW: Royalty Expansion. Progress from commoner to knight, baron, viscount, earl, marquess, duke, prince/princess and unique king/queen, with approval, yearly duties, court events, a 350-year legacy and a dynasty tree.",
        "FIX: Murder now lists firearms first, license rows show 0/7 licenses, demand payouts include hack losses, Gmail is available after three failed tries, and account hacking can create lawsuits.",
        "NEW: Train Robbery in Crime Extra and the Mafia version now includes your carried gun: better success odds, but a much worse charge and sentence if caught.",
        "CHANGE: Gang Spin the Block already required and used your carried gun, gun power, heat and firearm charges; verified and kept.",
        "FIX: Event budget now counts cards queued by Age up even if you open Assets, Occupation or another menu first, and blocks duplicate auto cards in the same year so events do not repeat five more times.",
        "NEW: Prison Overhaul. Prison reputation (respected, feared, despised, ignored), inmate interactions with memory, protective custody, random yearly prison events with choices, and craftable/tradable prison weapons with damage, durability, hiding and shakedown searches that can add sentence time.",
        "NEW: Prison weapons use the 12-weapon sprite sheet and include toothbrush shank, razor comb, sharpened spoon, steel shank, zip gun, broken bottle, padlock sock, sharpened comb, brass knuckles, scissors, ruler blade and wooden shank.",
        "NEW: Game Dev Career in Occupation. Found a studio, hire employees, research technology, develop and release games by genre and platform with quality, sales and revenue, build fans, and browse real rival studios and their games.",
        "NEW: Life Endings gallery in Activities with unlockable endings and achievements from family, wealth, fame, career, crime, royalty and the spy career.",
        "NEW: Relationships Plus keeps arranged marriages, political marriages, matchmaker, cutting contact, sibling actions, stalkers, deeper divorce and partner arguments. Love now appears above Parents and Family in Relationships.",
        "FIX: Love ordering and hookups: Love is moved to the top of Relationships, and hookups are blocked for anyone under 18.",
        "FIX: Pregnancy event no longer gets blocked by an existing baby, rolls each unprotected attempt independently, clearly says You're expecting a baby!, opens the Pregnancy card directly and logs the last roll.",
        "FIX: Law Career no longer adds a second stacked Legal Career header over the Occupation All header.",
        "FIX: Banking old saves with account data but no bankOpen flag are repaired, so the header balance and Bank screen no longer disagree with No bank account.",
        "NEW: Banking Plus in Activities: loans, credit score, debit/credit card controls, overdraft, savings goal, payment app transfer and fraud alerts.",
        "NEW: Family and Life Update in Activities: spouse income helps pay household expenses based on job and money agreement and losing it hits the budget; divorce with custody battles and lawyers; older kids choose a parent based on relationship; college after divorce can be asked from the other parent (accept, refuse or split); job relocation with home and family consequences; funerals abroad with fly back, watch online or skip.",
        "NEW: Social and Vacation Update. Lost friends go to an Ex Friends list where you can text, apologize, send a $50 gift or ask to meet, with success based on reason, time and tries. Vacations are now playable with monuments, famous restaurants, beaches, shopping, nightlife, locals, adult-only hookups, random scam/lost passport/food poisoning/romance events and an always-visible Return Home button.",
        "NEW: Spy Career in Occupation. Apply with checks and tests, choose Analyst, Field Agent or Handler, climb Trainee to Director, train eight skills, build a cover identity with suspicion, run three-step missions, recruit sources, accept or refuse a foreign agency as a double agent, survive capture and reach spy endings.",
        "NEW: Stores and Gas Stations in Activities. Buy random snacks and drinks with health/happiness and food poisoning risk, adult-only cigarettes, vapes and alcohol with addiction, scratch tickets and lottery, refuel vehicles, and rob stores as an adult with gun odds, worse sentences, multiple outcomes and clerk memory of regulars.",
        "NEW: Street Safety and Self-Defense. Random muggings and chain snatchings let you hand things over, fight back, pull a gun if you have one, or run, with wounds, charges and worse outcomes when a gun is involved.",
        "CHANGE: All content packs, including Banking Plus and Street Safety, are registered. The registry audit reports 164 files and 164 referenced packs.",
        "CHANGE: Added jsdom flow tests for boxing fixes, content-pack registration, partial packs, event budget and pregnancy, plus existing boxing and music/royalty suites.",
        "NEW: Sports Expansion shared system and Tennis. Shared career stages Youth to Amateur, Pro, Elite, Retirement and comeback; training, coach levels, agent, sponsors, real tournaments (Australian Open, Roland Garros, Wimbledon, US Open, ATP/WTA 1000, Davis Cup, Billie Jean King Cup), prize money, taxes, expenses, unique tennis events, general events, legacy and Hall of Fame. Data in sports/tennis.json with sources and CREDITS.md.",
      ],
    },
    {
      id: "2026-12-26-money-laundering-studios-acting-and-engine", date: "2026-12-26", title: "Money laundering, studios, acting and a new engine", icon: "emoji/1f3ac.png",
      items: [
        "NEW: Money Laundering overhaul. Stolen and dirty money is now on-hand dirty cash, shown in red in the header. You can spend it in cash, but depositing cash in a bank can get you arrested (30% chance).",
        "NEW: Business fronts in Crime > Money Laundering. Buy and run a Car Wash, Laundromat, Neighborhood Bar, Construction Firm, Casino Chips, Offshore Shell Company or Crypto Mixer. Each has legitimate income, upkeep, upgrades, a manager, expansion and business events. Laundering through a business is a separate action limited by its size and yearly capacity.",
        "NEW: Career-based businesses for laundering: your film studio, record label and pro sports contract. They have bigger capacity and friendlier cuts.",
        "NEW: Audits are now investigations. An audit opens a five-stage review (irregularity detected, investigation opened, funds held, legal notice, ready for resolution) that can take years. You can cooperate, contest the findings, hire legal counsel or fight in court. A case can close with a fine or criminal charges instead of an automatic arrest.",
        "NEW: Cash purchases. Spend cash (including dirty cash) on a prepaid phone, a night out, a gold chain, designer clothes, a luxury watch or a used car.",
        "FIX: Bank deposits now check dirty cash before you deposit it, and laundering risk depends on heat, open investigations and open cases.",
        "NEW: Production Company content pack (Occupation > Special Careers, also from Acting > Career Development). Found your own studio and grow from Independent Studio to Established Studio to Major Production Company. Greenlight feature films, TV series, limited series and streaming movies; choose the script, director, budget, cast, your role, financing and distribution; hire seven staff roles, buy scripts and sign actors; make investor, studio, streaming, catalogue and marketing deals; visit sets, walk premieres, launch marketing and release or cancel projects; sell distribution, renew series, browse your filmography and expand the company. Yearly company events include investors, stars, rivals, festivals and awards.",
        "NEW: Movie Director sequels. After a film you can make a Direct Sequel, a Prequel, a Spin-off or a Reboot, each with its own title, story and review effects. Reboots that miss the mark get bad reviews.",
        "NEW: Movie Director frequent collaborators. Actors you worked with three or more times are marked as Frequent Collaborators, are easier to cast and appear in a special casting list. Film details show the sequel type.",
        "NEW: More Movie Director events. A new event pack adds 152 production events (set problems, actors, weather, permits, unions, leaks and more) and 16 post-release events (rights, festivals, streaming deals, awards, remakes, piracy, restoration and more).",
        "NEW: Acting career expansion. Adults get Career & Celebrity menus: Opportunities (casting director invitations, exclusive studio contract, international representation and projects, replacement roles, franchise roles, career comeback), Celebrity Life (magazine covers, talk shows, endorsements, brand ambassador, charity events, galas and franchise face) and Career Development (genre specialization, method acting, acting coach, publicist, stage name, international representation and a shortcut to your Production Company).",
        "NEW: Acting offers and on-set life. Auditions for Lead, Supporting or high-quality roles go to a callback; you can ask for a higher salary or a larger role during an offer; a Premiere Night card opens after a movie release; adult on-set events play with your co-stars; reputation grows from good rolls; old colleagues recommend you for new offers; coworker relationships stay after a production ends.",
        "NEW: New central game engine. Every year runs in six steps: advance the year, simulate the world, update the player, collect old events, pick new events and show results. Saves, mods and error diagnostics now use the same engine.",
        "NEW: Yearly event scheduler. Events are ordered by priority and weight, respect cooldowns, are grouped by type and do not conflict with each other in the same year. Essential events such as deaths are never blocked.",
        "NEW: Safer saves. Each save now has a format version and older lives migrate automatically when they load. A save is locked while it writes, skipped when nothing changed, backed up before writing and checked when it loads.",
        "NEW: Real family structure. Every relative has a unique ID. Parents, children, siblings, grandparents, aunts and uncles, cousins, nieces and nephews are linked as real people. Links show biological, adoptive and step relationships, and new babies are recorded with their full family data.",
        "CHANGE: Family deaths are now simulated separately for each person and no longer use the event odds modifier, so one setting cannot wipe out a whole family in the same year.",
        "NEW: Mod lifecycle. Mods can install, start, stop and dispose; declare an API version, dependencies and permissions; and keep their own storage separate from other mods. Mod Loader switches use this system, and older mods keep working as before.",
        "FIX: Error guards for NaN values and QoL crashes now react to important moments such as a new year, loading a life and saving, with a backup check every 15 seconds.",
        "CHANGE: Five new test suites cover the engine, year phases, family structure and family deaths, plus a 500-life, 80-year simulation. The full automatic battery now has 118 passing tests.",
        "CHANGE: Web, iOS and desktop builds now wait for the test job before they publish, so a broken build does not go out.",
        "CHANGE: The duplicate Painting row was removed from the Occupation menu; painting stays available in its own career screen.",
      ],
    },
    {
      id: "2026-12-25-risk-moves-hotel-empire-and-investor-hub", date: "2026-12-25", title: "Risky Moves, Hotel & Resort Empire and Investor Hub", icon: "emoji/1f575-fe0f.png",
      items: [
        "NEW: Hotel & Resort Empire content pack. Found a hotel company, buy hotels for sale, connect buildings from Land & Development, set room rates, services and staff, handle yearly events, compete with rival chains and grow into a global brand. Find it in Activities > Business.",
        "NEW: Investor Hub inside Wall Street. Pick a portfolio strategy (Conservative, Balanced, Growth, Aggressive), see analyst ratings, build company influence and use the boardroom, face corporate scandals, keep insider relationships, run your own investment fund, follow economic cycles and leave a financial legacy.",
        "NEW: Risky Moves in Land & Development, Indie Artist, Model, Horse Farm, Cross Country, Astronaut and Investor Hub. Take a fast gain now and face a possible consequence next year: bribed permits, lawsuits, designer vetoes, copied designs, injured racers, overtraining, protocol leaks and more.",
        "NEW: Haggle slider to negotiate prices for zoo land, horse farms and hotel purchases.",
        "CHANGE: Boxing and MMA are part of Combat Sports now. Fighter is no longer a duplicate row in the careers list or Global Search; the Combat Sports screen opens it from the sport picker.",
        "CHANGE: Track & Field explains that you can run up to three events and change them later. Director, NBA, Special Life and Crime Life cards use the new row layout.",
        "FIX: Duplicating or exporting a saved life in Settings Hub no longer fails on circular family links. Exported JSON is safe to import again.",
        "FIX: Crime Life shared events only happen to adult members of a criminal organization, never to babies or children.",
      ],
    },
    {
      id: "2026-12-25-taxes-offshore-saves-log-money-and-ui", date: "2026-12-25", title: "Country taxes, offshore accounts, saves and money fixes", icon: "emoji/1f3e6.png",
      items: [
        "NEW: Modern country tax profiles. Denmark has high brackets (top rate 56%), Monaco and the UAE have 0% income tax, and the rest of the countries use their own top rate, contributions, deduction and credit. Taxes screens show your country profile and top rate.",
        "NEW: Offshore bank accounts in Assets > Bank. Open an account in one of 10 tax havens, move money in and out and close the account. Offshore money is not taxed, does not count in declared wealth and is safe from hackers. A large balance or a criminal record can trigger a yearly tax authority audit with choices to settle, fight in court or refuse.",
        "FIX: Saving works again after a life is restored. If a save lost its life ID, the game repairs it from the saved record. Switching lives is cancelled when the current life cannot be saved.",
        "FIX: The yearly log always receives new entries. An empty or damaged log now creates the current year block instead of failing silently.",
        "FIX: The balance on the top bar shows spendable money. Savings accounts are shown in the bank and in the tax summary, so the amount you see matches what shopping can use.",
        "FIX: Switching to a grandparent, aunt or uncle, cousin, half or step sibling, stepparent or niece or nephew now builds the correct family tree. The chosen person keeps their job and education.",
        "FIX: NPCs without their own look no longer copy the player's face. The chimera trait is only inherited from a parent who has it. A pregnancy is recorded as soon as it is detected, so the baby is born even if the Pregnancy card never appears.",
        "FIX: The tutorial only shows on the first life. Country travel (Visit a Country) keeps your home, job and residence while you are away.",
        "CHANGE: December now turns on the festive red and gold theme automatically. Christmas Mode and Christmas Dark Mode were removed from the theme list.",
        "CHANGE: Long screen titles no longer touch the back and search buttons. Rows grow with their text and lists have room at the bottom for floating buttons.",
      ],
    },
    {
      id: "2026-12-25-android-launcher-mod-loader-and-performance", date: "2026-12-25", title: "Android launcher, mod loader and smoother minigames", icon: "emoji/1f4f1.png",
      items: [
        "NEW: Android launcher (app version 2.1.0). It loads from nabloolife.com/launcher, keeps a cached copy and a packaged fallback, checks for updates and still opens when you are offline.",
        "NEW: Weapon mods editor (weapon-mod-editor.html) and weapon-mods.js to place attachments on weapon images with anchors and masks.",
        "FIX: Mod Loader switches that use several flags now work. Family Pack, Military Expanded and Extended Hairstyles can be turned on and off again.",
        "CHANGE: Mod from a file now has a visible Choose a .js file button, with no file type filter that hides .js files on Android or iOS.",
        "CHANGE: Smoother minigames. Football penalty, basketball shot, drift, track, horse racing and the shooter now reuse cached sprites and backgrounds, lower resolution on weaker devices, and stop drawing while a popup is open or the tab is hidden.",
        "CHANGE: The sports hub, Combat Sports, the zoo and other menus use cleaner cards and menus. The global search has one Fighter entry inside Combat Sports.",
      ],
    },
    {
      id: "2026-12-23-switch-lives-mods-and-social-fixes", date: "2026-12-23", title: "Switch Lives, mods and social fixes", icon: "emoji/1f527.png",
      items: [
        "FIX: Switching lives no longer changes your dad's hair color, skin color or job. Looks, jobs and family data stay the same.",
        "FIX: Born famous: New Life has a Start famous button to choose your family's fame level. Famous parents now get the right job in the log.",
        "NEW: Favorite Activities in the Main Menu. Pick the activities you use often and they show at the top of Activities, in the order you pick them.",
        "CHANGE: Scrollbars are visible again in menus and lists.",
        "CHANGE: Mod Loader > Mods has a Game Features section. You can turn Famous Life, Extended Hairstyles, Family Pack, Genetic Traits, Expanded Jobs and Military Expanded on or off. The hair pack switch now works.",
        "CHANGE: Social Life is its own screen. It shows real family titles and jobs, and one Social Life row in Relationships opens it.",
        "FIX: Living World now uses the real job of each person, does not repeat the same news within 3 years, and does not send trips to North Korea or the country you live in.",
        "FIX: Celebrity World now matches your sport. A footballer stays a footballer instead of becoming an MMA fighter.",
        "FIX: Family gifts now include a random gift option, and partners appear in the list.",
        "FIX: Make Love is available for all adult partners.",
        "FIX: Faces and hair no longer change after marriage or when you open the family tree.",
        "FIX: Player mods now persist across game updates and crashes that delete lives, using IndexedDB, localStorage and OPFS copies with merge and recovery.",
      ],
    },
    {
      id: "2026-12-23-babies-born-with-disabilities", date: "2026-12-23", title: "Babies can be born with disabilities", icon: "emoji/1f476.png",
      items: [
        "NEW: Your child can be born with a congenital disability: Down syndrome, autism, cerebral palsy, blindness, deafness, spina bifida, cystic fibrosis, sickle cell disease, muscular dystrophy, epilepsy, a cleft lip or a limb difference. The chance is 7% per baby.",
        "NEW: The Baby card says 'He was born with ...' or 'She was born blind / deaf'. The birth notice and the log also mention it, and the disability is saved on the child.",
        "NEW: The child's screen (SON / DAUGHTER) shows a dedicated row with the disability and 'Born with this disability'. The Children list in Relationships and the Profile also show it.",
        "CHANGE: The doctor checkup for a child with a disability now says how the child is doing instead of 'perfectly healthy'.",
      ],
    },
    {
      id: "2026-12-23-smart-ui-search-memory-bulk", date: "2026-12-23", title: "Smart UI: search, remembered positions and bulk actions", icon: "emoji/1f4a1.png",
      items: [
        "NEW: Global Search from any screen: press Ctrl+K on PC or tap the small magnifier in the top bar or screen header. Press Esc to close. Search Gym, Hospital, School, University, careers and activities, people in your life, properties, vehicles, businesses, collectibles and settings; choosing a result opens its screen and highlights the row.",
        "NEW: Remember Last Position. Every screen returns to the scroll position, tab, sort and filters you left it on, including after an event or after closing and reopening the screen.",
        "NEW: Bulk Actions. Use Select / Done on Assets, Properties, Painting and Garage to select several vehicles, properties, paintings or heirlooms at once. Bulk actions sell vehicles at 90% of market value (rented cars are excluded), list or take properties off the market, sell properties (the mortgage is paid off first), sell paintings and sell heirlooms. Every important action asks for confirmation first.",
        "CHANGE: Smart UI is a new content pack, enabled by default. You can turn it off in Content Packs.",
      ],
    },
    {
      id: "2026-12-21-export-import-saves-wedding-screen-ratio", date: "2026-12-21", title: "Export, import, saves, birth and screen ratio fixes", icon: "emoji/1f4be.png",
      items: [
        "FIX: Export Save no longer fails with 'Could not read the save'. Saves with linked people (spouse, family) are written to a safe JSON file.",
        "FIX: Imported saves now show the real name, age, money and look from the save, and sets like the events you have seen are restored.",
        "FIX: Saved lives in My Lives and Export refresh their age, name and look when the life loads.",
        "FIX: A due baby is queued once, arrives on the Baby card for both genders, and is not lost or doubled when other popups are open or on reload.",
        "FIX: Children no longer get wedding invitations from Living World, and under-18 lovers no longer show Propose, Wedding or Elope rows.",
        "FIX: Display Fix no longer shrinks the phone to 85%, so the game fills the screen with the correct ratio.",
      ],
    },
    {
      id: "2026-12-20-heist-perf-and-birth-fix", date: "2026-12-20", title: "Heist performance and birth fix", icon: "emoji/1f3e6.png",
      items: [
        "FIX: Bank Heist, Art Theft and Jewel Heist no longer lag when you enter a room. Guard and camera vision cones reuse cached gradients, the HUD only writes when a value changes, and drawing stops while the tab is hidden.",
        "FIX: A baby that is due now arrives for both a female player and a male player's partner. The birth check runs on a capture listener, so it still fires if another age-up listener blocks the click.",
        "FIX: The Android app now locks to portrait, and the iOS app only shows portrait.",
      ],
    },
    {
      id: "2026-12-19-gun-crimes", date: "2026-12-19", title: "Gun Crimes", icon: "emoji/1f52b.png",
      items: [
        "NEW: Gun Crimes pack. Use the gun you carry from Gun Dealers in Burglary, Art Theft, Jewel Heist and Bank Heist.",
        "NEW: When a guard, cop, owner or dog catches you in Burglary, Art Theft or Jewel Heist, you can shoot your way out. Win and you escape. Lose and you take damage and get caught.",
        "NEW: Bank Heist uses the gun you carry. The action bar has new Shoot the guard and Shoot a civilian buttons.",
        "NEW: Every person you shoot counts as a pending murder. The next arrest adds them to your charge: \"N counts of murder and <crime>\", with more years in prison.",
        "NEW: When you are caught with pending murders, you can claim self-defense in court. Win and you walk free. Lose and you are charged with the murders and the other crimes.",
        "CHANGE: Carrying a gun from Gun Dealers now counts for armed self-defense in robberies, muggings, home invasions and jewel robberies.",
      ],
    },
    {
      id: "2026-12-19-restaurateur-art", date: "2026-12-19", title: "Restaurateur Art", icon: "restaurant/restaurateur.png",
      items: [
        "CHANGE: Restaurateur now has 225 own images: 16 cuisines, venues for each size, chefs, dishes, drinks, desserts, trophies and menu icons.",
      ],
    },
    {
      id: "2026-12-19-soccer-striker-scavenger-hunt", date: "2026-12-19", title: "Soccer Striker Scavenger Hunt", icon: "emoji/26bd.png",
      items: [
        "NEW: Live Events row in the Main Menu with the Soccer Striker Scavenger Hunt: 11 badges from the 2026 World Cup event.",
        "NEW: Each badge has its official hint: be a football captain, be born in Argentina, give to charity, marry a celebrity, become a model, go to the gym, move to Spain, get promoted, name your dog Poker, name your son Cristiano or own a Gulfstream jet.",
        "NEW: Find all 11 badges to get the golden striker cosmetic on your profile.",
      ],
    },
    {
      id: "2026-12-19-magic-mode", date: "2026-12-19", title: "Magic Mode", icon: "emoji/1fa84.png",
      items: [
        "NEW: Magic Mode pack. Learn 32 spells over 3 levels and use them on family, friends, partners, bosses and coworkers. Spells can backfire or come back to you next year.",
        "NEW: 17 ingredients and 15 potions in 3 levels. Drink them yourself or try them on someone.",
        "NEW: A familiar (cat, owl or toad) that finds ingredients. Its chance is better as your bond grows.",
        "NEW: 6 covens (3 good, 3 evil). Pass the yearly test to gain standing and power. Fail and low standing gets you kicked out.",
        "NEW: Ranks: Normie, Adept and Supreme. Higher ranks give more spells per year and a higher spell level.",
        "NEW: Your spell book passes to your oldest child (18 or older). A new life with the same last name gets 60% of the power back.",
      ],
    },
    {
      id: "2026-12-19-restaurateur", date: "2026-12-19", title: "Restaurateur", icon: "emoji/1f373.png",
      items: [
        "NEW: Restaurateur pack. Open a cafe, a bar or a restaurant and grow it into up to five places.",
        "NEW: 16 cuisines and 433 dishes across starters, mains, desserts and drinks. Cooking classes at 10, a recipe book with three levels and a chef with skill from 0 to 100.",
        "NEW: 14 foodie trends, 10 amenities, 2 expansions and 3 suppliers with five-year contracts.",
        "NEW: Awards: up to 3 Michelin stars, the Pinnacle for bars and the Golden Bean for cafes.",
        "NEW: Yearly events: opening night, health inspector, critic, supplier, viral dish and trend alert.",
        "NEW: Your oldest child (18 or older) can inherit the restaurant with the same last name.",
        "CHANGE: Restaurants are sold when you move to another country, lost in prison, and bars are blocked where alcohol is illegal.",
      ],
    },
    {
      id: "2026-12-17-luxury-events-and-fixes", date: "2026-12-17", title: "Luxury Events, Settings and Save Fixes", icon: "emoji/1f37e.png",
      items: [
        "CHANGE: Emigrate now asks which city you will live in, with city photos. You can also move to another city inside your current country from the same screen.",
        "CHANGE: Every city and US state now has its own image. Cities show a photo (unsorted/city/) and US states show their flag (unsorted/flags/states/) in New Life, Gang Sets, Gang Turf, your gang and Land Development.",
        "CHANGE: Cities without a photo keep using the country flag.",
        "CHANGE: Nightlife and Luxury Travel cards now open a story event with an enjoyment bar and 2-3 choices.",
        "CHANGE: Added 58 luxury events. Each of the 17 Nightlife cards and 12 Travel cards has at least 2 events of its own.",
        "CHANGE: Enjoyment is saved for each card and shown as a bar and percentage on the card.",
        "FIX: Experience cards no longer show the same Enjoyed! or Bon voyage! popup every time.",
        "FIX: Luxury invitations now only appear after you open Luxury Living, and less often.",
        "CHANGE: Removed tutorial-like helper texts across the game, including Luxury Living and special careers (Football, Drift, Street Racer, Artist).",
        "CHANGE: Bigger Text now enlarges the life log, year cards and event text.",
        "CHANGE: Settings now has a Font Family picker with local fonts and a Reduced Motion switch.",
        "CHANGE: Removed the Accessibility row from Settings.",
        "CHANGE: Reduced Motion now follows the game's own switch. The device setting alone no longer turns off animations, and the news ticker keeps moving.",
        "CHANGE: Status bars now use five color levels from red to dark green. Phone tabs have colored icons and no divider lines, and screens use the full width.",
        "CHANGE: Special career icons in Occupation and the Content Packs list now use the game emoji icons instead of missing images.",
        "FIX: Special career rows no longer show broken image icons.",
        "CHANGE: Removed the Cheat Menu from the Mod Menu. The Mod Menu stays.",
        "CHANGE: Mod Loader now has Mods, Install and Switches tabs. Built-in content switches stay on in the game, and only real cheats remain in Switches.",
        "CHANGE: Custom Mod Sources moved to Mod Loader > Install.",
        "FIX: A custom mod with a syntax error is rejected before saving and shows a Syntax Error message.",
        "FIX: A custom mod that fails at runtime now shows a Mod Error message instead of failing silently.",
        "FIX: New lives now start with cash and no bank account. The top bar shows Cash until you open an account.",
        "FIX: Bank-only actions (car and property loans, mortgages, and selling cars or property) now ask you to open a bank account first.",
        "FIX: Old saves without bank data now start with cash and no bank instead of a hidden custodial account.",
        "CHANGE: Each payment app now has its own action once per age: shop online, split a bill, tap to pay for a coffee, send cash, buy groceries, redeem rewards, request money and buy an app.",
        "FIX: Wedding Select plan now works and opens the summary with the cost.",
        "FIX: Military missions and medals no longer duplicate on a fast double tap. War campaign missions no longer repeat either.",
        "FIX: Fast double taps on event card choices no longer run the action twice.",
        "FIX: Starting a special career while already in another now tells you to quit the current career first.",
        "FIX: Opening the Politician career while already in politics now returns to the politics screen, and special career navigation no longer breaks after the redirect.",
        "CHANGE: Hair and appearance previews update faster in New Life and the salon.",
        "FIX: Starting a new life in the same tab now applies your chosen look mods and default game data correctly.",
        "FIX: An old automatic Low-End preset is cleared on a PC that is not weak.",
        "FIX: Saving now works when IndexedDB is blocked (private mode or iPhone) by keeping a backup in localStorage. A hung or blocked database open gives up after 5 seconds and uses the backup.",
        "FIX: Saves made while the app is suspended now keep a synchronous copy first, and loading picks the newer copy.",
        "FIX: A failed save removes its temporary backup so it cannot look saved later.",
        "FIX: A life in another tab or a locked game no longer marks itself saved. The save error now says the real reason (inactive tab, locked game, or blocked or full storage).",
        "FIX: The Save the game now button in Save & System now reports Not saved with the reason instead of always saying Saved.",
        "FIX: The game no longer marks itself inactive at startup, so single-tab saves work normally.",
        "FIX: Old or damaged saves with missing arrays or objects (parents, family, friends, lovers, pets, properties, cars, bank data, stats, look, accessories, mods, social, art, shops, listings, job board and seen flags) now load safely instead of crashing Age Up, the main menu or the avatar.",
        "FIX: Backup saves now handle circular family links instead of failing.",
        "FIX: Realized profit from managed advisor accounts no longer counts cash twice.",
      ],
    },
    {
      id: "2026-12-16-partial-sell-fix", date: "2026-12-16", title: "Partial Sell Fix", icon: "emoji/1f4b8.png",
      items: [
        "FIX: Selling part of a crypto holding now sells only the amount you choose, not the whole position.",
        "FIX: Small crypto holdings now use finer slider steps and more decimals, so you can sell a partial amount.",
        "FIX: You can now buy small fractions of expensive crypto and stocks, such as $300 of Bitcoin, instead of the buy slider rounding to 0.",
        "FIX: Trades that cost less than $1, and partial sells that would pay less than $1, are now blocked instead of giving away coins for $0.",
        "FIX: Failed coins now use a Write it off action with the right text.",
        "FIX: The Swap slider's 100% button now says All, not Max.",
        "FIX: Spending crypto now updates realized profit, crypto profit and the values on screen.",
        "FIX: Sell All Now in the live chart now asks for confirmation before selling.",
        "FIX: The portfolio now refreshes after a sale, including when you report the sale for taxes.",
        "FIX: Receiving crypto (username sales, payments, SIM swaps) and losing a wallet to a stolen seed phrase now update your money and portfolio values right away.",
        "FIX: Bond defaults now count as a realized loss in your lifetime stats.",
        "FIX: Advisor crypto sales, advisor withdrawals and divorce settlements now count in realized crypto profit and portfolio performance.",
        "FIX: Buying a username with crypto no longer takes your coins if the price moved and you cannot pay in full.",
        "FIX: Selling a small part of a metals holding for less than $1 is now blocked instead of giving it away for $0.",
        "FIX: Surgery results and botched-surgery choices now refresh your money and stats on screen right away.",
      ],
    },
    {
      id: "2026-12-16-light-webview-apps", date: "2026-12-16", title: "Light WebView Apps", icon: "emoji/1f4f1.png",
      items: [
        "NEW: Android APK and iOS IPA apps under 20 MB that open the live game.",
        "NEW: Offline Mode starts by itself inside the app and shows how much is downloaded (packs and MB saved).",
        "CHANGE: Offline packs download the game code first, then the translated event text, then images and sounds.",
      ],
    },
    {
      id: "2026-12-16-full-translations", date: "2026-12-16", title: "Full Translations", icon: "emoji/1f310.png",
      items: [
        "NEW: Spanish, Portuguese, French and Indonesian now translate the whole game, including events, careers, mods and menus.",
      ],
    },
    {
      id: "2026-12-16-pregnancy-chance", date: "2026-12-16", title: "Pregnancy and Birth Control", icon: "love2/pregnant.png",
      items: [
        "CHANGE: Unprotected sex now has a 45% base chance of pregnancy.",
        "FIX: Partners no longer start with hidden birth control, so you can get pregnant or get someone pregnant.",
      ],
    },
    {
      id: "2026-12-15-luxury-property-fixes", date: "2026-12-15", title: "Luxury Property Fixes", icon: "emoji/1f527.png",
      items: [
        "FIX: Amenities no longer count their value twice on old saves.",
        "FIX: Selling the luxury home clears the home flag.",
        "FIX: Old or empty amenity data loads safely.",
        "FIX: Construction dates always show a valid year.",
      ],
    },
    {
      id: "2026-12-15-luxury-property-options", date: "2026-12-15", title: "Luxury Property Options and Amenities", icon: "ghost/party.png",
      items: [
        "NEW: Luxury houses now have the same options as normal houses: Party, Renovate, Live here, Ask someone to move in and Sell.",
        "NEW: Amenities have their own tab inside each luxury property.",
        "NEW: Some amenities take 1 or 2 years to build. You pay now and they add value when they are ready.",
        "NEW: Throw parties at your luxury house, invite friends to live there and make it your home.",
      ],
    },
    {
      id: "2026-12-15-luxury-assets", date: "2026-12-15", title: "Luxury Purchases in Assets", icon: "islands/island-01-modern-villa.png",
      items: [
        "NEW: Assets now has a Luxury Properties row. It shows how many luxury houses you own and what they are worth.",
        "NEW: Assets now has a Luxury Collection row for collectibles, memberships and household staff.",
        "FIX: Luxury houses and other luxury purchases are easy to find after you buy them.",
      ],
    },
    {
      id: "2026-12-15-car-rental", date: "2026-12-15", title: "Car Rental System", icon: "cars/ui-car-side.png",
      items: [
        "NEW: Car Rental (content pack, Activities > Car Rental). Rent economy, SUV, sedan, sports and luxury cars by day, week or month.",
        "NEW: Four rental companies with branches in different cities and countries. Pick the pickup city and country before you browse.",
        "NEW: Rental requirements: minimum driving age, a valid driving license, enough money for the fee and deposit, and age 25+ for premium companies.",
        "NEW: Pay the rental fee and a deposit. Luxury cars ask for a higher deposit.",
        "NEW: Extend a rental, refuel it, or return it early or late. Late returns charge 1.5x the daily rate for each extra day.",
        "NEW: Mileage limits by car class, extra-mile fees, three insurance options and three fuel policies.",
        "NEW: Vehicle availability by company and car, plus a rental history screen.",
        "NEW: Every rented car appears in Garage and Assets marked as RENTED. You can open it, drive it, refuel it or return it, but you cannot sell, gift, scrap or abandon it.",
      ],
    },
    {
      id: "2026-12-15-save-system-and-luxury-catalog", date: "2026-12-15", title: "Save & System, Luxury Properties, Luxury Living and Luxury Social", icon: "emoji/1f4be.png",
      items: [
        "NEW: Save & System menu (content pack). Main Menu > Save & System keeps all save, performance and appearance options in one place.",
        "NEW: Manual Save, Autosave on or off, and Autosave Frequency (10, 20, 30, 60, 120 or 300 seconds).",
        "NEW: Save Slots. Keep up to 5 saved snapshots of your lives, load them, rename them or delete them.",
        "NEW: Rename Saves. Give any saved life a custom name; My Lives shows the new name.",
        "NEW: Backup Saves. Make a copy of all your saved lives on this device and restore or delete it later.",
        "NEW: Export Save and Import Save. Download a life as a JSON file and load it back on any device.",
        "NEW: Delete Save with confirmation, Reset Settings (does not delete lives) and Storage Information (space used, saved lives, slots and backups).",
        "NEW: Performance options: Performance Mode, Background Simulation, Animation Quality, Rendering Quality, Reduced Visual Effects, Memory Optimization (clears the avatar cache) and Low-End Device Mode (turns on automatically on slow devices).",
        "NEW: Appearance options: Theme (Dark, Light, System), Accent Color, Font Size, Font Family, Interface Density, Animations, Reduced Motion, Compact Mode, Sidebar Position, UI Scaling, Number Formatting (1,000,000 or 1.000.000) and Date Format (DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD).",
        "NEW: Luxury Properties (content pack, Activities > Luxury Properties). 11 luxury categories with their own sellers and 12+ properties: mansions, penthouses, beachfront villas, private islands, luxury apartments, mountain estates, country estates, lake houses, historic mansions, ski chalets and luxury vacation homes.",
        "NEW: Every year each property category picks up to 10 properties at random for sale. Sold ones do not return that same year. Each category has its own sellers.",
        "NEW: Properties can include amenities: swimming, indoor and infinity pools, private cinema, home gym, wine cellar, private garage, game room, personal library, tennis and basketball courts, guest house, private security, smart home systems, and interior design and renovations. Missing ones can be added later for value + 15%.",
        "NEW: Multi-property ownership plans: Duo, Family, Global and Dynasty, with setup fee, yearly management, rent bonus and 20% lower maintenance.",
        "NEW: Luxury Living (content pack, Activities > Luxury Living). Nightlife and experiences (yacht parties, beach clubs, fine dining, Michelin restaurants, wine tastings, spa retreats, golf, ski, island vacations, VIP concerts, fashion shows, sporting events, galas, art auctions, cruises, five-star hotels) and luxury travel (first class, private jets, presidential suites, villas, resorts, safaris, world cruises and more).",
        "NEW: Luxury memberships (golf, yacht, country, fitness, social, aviation, hotel, VIP casino and beach clubs) that unlock experiences and introduce exclusive NPCs, plus personal staff and household packages (assistant, chef, housekeeper, chauffeur, gardener, manager, trainer, stylist, nanny, household manager, event planner).",
        "NEW: Collectibles market: rare watches, fine art, sculptures, antique furniture, rare automobiles, jewelry, wine, fashion, historical artifacts and limited-edition items. Values go up or down every year.",
        "NEW: Wealth, status and rankings: Lifestyle Rating, Social Status, Public Recognition, Exclusive Invitations, Elite Connections, Luxury Collection, profile and Luxury Lifestyle Rankings. NPCs at clubs and events remember you, invite you to private events and can bring opportunities.",
        "NEW: Post photos and videos of your luxury life, properties and collections on all your social networks to gain likes, comments and followers. Clothes and accessories boost social situations; businesses help fund the lifestyle; age, era and country limit what luxuries exist.",
        "NEW: The rich life costs money every year: property tax, vehicle maintenance, yacht maintenance, aircraft operating costs, insurance, staff salaries, club memberships, security, luxury shopping care and vacation expenses.",
        "NEW: Luxury Social (content pack, Activities > Luxury Social). Flex about new cars, mansions, penthouses, private jet trips, yacht vacations, designer outfits, expensive watches, jewelry, shopping sprees, luxury restaurants, exclusive parties, exotic vacations, gifts, achievements and net worth milestones.",
        "NEW: Post formats: Photo, Carousel, Story, Video, Reel / Short, Live Stream, Check-in and Achievement. Each post can use real owned assets, visited places, a location, a description, tags and tagged NPCs.",
        "NEW: Instagram-style app screen (stories, feed, reels, search, activity, profile with grid) and TikTok-style app screen (Following/For You, full-screen videos, profile grid, inbox, discover, live streams). Like, comment, view comments, repost, save, share to story, follow and edit your bio.",
        "NEW: Snapchat-style app screen with a yellow camera, capture button, Chats, Stories, Spotlight and Profile. Take a Snap, add it to My Story, watch friends' stories and reply to chats.",
        "NEW: Facebook-style app screen with a blue feed, stories row, Create post box, Videos, Friends, Messages, Notifications and Profile. Post, like, comment, repost and add friends.",
        "CHANGE: Workshop credits now show FlyingRaptorz made thi,s goat‼",
        "CHANGE: Each app now has its own feed, stories and posts. Instagram, TikTok, Snapchat and Facebook no longer share the same content.",
        "NEW: Live Stream creates a real time viewer count and live comments, then stores the replay as a post. Tagged NPCs comment, remember you and raise your relationships. Posting also grows your followers and your in-game Instagram or TikTok accounts.",
        "NEW: Social growth is no longer automatic. Posts now change followers gained and lost, likes, comments, shares, engagement rate, social influence, online popularity, celebrity status and brand recognition. Content quality, earlier popularity, posting activity, format, tagged people, trending tags and repeated posts change the result.",
        "NEW: Insights & Invitations screen in Luxury Social. It shows all social metrics, the trending tags of the year, recent reactions and your pending invitations.",
        "NEW: NPC social dynamics. Friends and family congratulate your purchases, NPCs ask about your lifestyle, wealthy NPCs compete and post rival flexes, some people become jealous, former classmates react, celebrities interact, fans ask for photos, people discuss your purchases and influencers imitate your style. Online behavior changes relationships.",
        "NEW: Popularity brings invitations to private parties, celebrity events, yacht invitations, exclusive galas and paid brand collaborations. Accept them for followers, status, money and new memories.",
        "NEW: Influencer Career (Luxury Social). Choose from Lifestyle, Fashion, Travel, Automotive, Fitness, Gaming, Luxury Content, Celebrity Personality and Social Media Entrepreneur. Posts that fit your career give bonus quality and career XP.",
        "NEW: Nine income sources: sponsored posts, brand partnerships, affiliate deals, advertising revenue, paid appearances, exclusive subscriptions, merchandise, personal brands and product collaborations. Brands send offers based on audience, reputation, content and engagement. Accept or decline them.",
        "NEW: Yearly income streams with requirements and toggles, paid brand partnership contracts, career earnings history and a yearly income payment.",
        "NEW: Flexing consequences: accusations of showing off, negative comments, online controversies, fake lifestyle accusations, envy from friends, public criticism of expensive purchases, privacy problems, reputational damage and tabloids. You can address controversies publicly to recover reputation.",
        "NEW: Public image choice: show off constantly, keep a discrete profile or build a professional image. Each changes reach, growth, brand offers, reputation risk and follower losses.",
        "FIX: Opening Instagram or TikTok from Assets > Social Media (or Activities > Social Media) now opens the new Instagram-style and TikTok-style app screens. The old Social Media list also gets a direct row for Luxury Social. A gear button in the app header opens the classic account settings.",
        "CHANGE: Instagram and TikTok screens redesigned to look 1:1 like the real apps. All emoji glyphs replaced by vector icons and the game's own asset icons (home, search, reels, plus, heart, comment, share, bookmark, profile, live, music, pin, verified badge and more). Instagram now has the script wordmark, stories, 4:5 dark posts, red likes, bookmark, profile highlights and 3-column grid. TikTok has the full-screen vertical feed, Following/For You tabs, right action rail, spinning sound disc, white create button with cyan and pink edges, profile with stats and 3-column grid.",
        "NEW: NPC feed and player posts upgraded. A combinatorial generator mixes 24 NPC authors, 20 luxury places, 15 flex types, 2 subjects each, 12 caption openers, 6 lines per flex, 8 formats, 6 photo styles and 12 tag sets: about 398 million possible NPC posts plus about 10 million custom combinations (over 408 million total). The feed starts with 24 varied NPC posts and a Load more posts button adds new unique ones each time.",
        "NEW: Custom player posts: type your own place, pick from caption ideas that fit each flex, use Surprise me to roll a full combination (format, flex, asset, place, style, caption and tags), keep your own tags and text. Posts now interleave with NPC posts, and NPC posts show verified badges, carousel dots, video play badges and pre-filled comments.",
        "CHANGE: Instagram and TikTok icons replaced by real downloaded SVG icons (Lucide, ISC license) and official-style brand marks (Simple Icons: Instagram, TikTok) saved in social/ui. Filled states for home, heart, bookmark, user and play; TikTok follow badge hides when following, spinning sound disc, 1px progress bar and real rail order.",
        "FIX: Land & Development permits no longer stay pending forever. The year now continues past 2026 (it was clamped to 2026), so the 2-year permit review and building work advance when you age up.",
        "FIX: Special Forces missions and ongoing wars no longer end in 2026. Missions that ended in 2026 now stay open after 2026, and the ongoing wars in the war timeline also continue past 2026. Checked all other packs: they do not stop at 2026.",
        "CHANGE: Autosave now follows its settings: it can be paused and its interval can change without reloading.",
        "FIX: On iPhone, the time, WiFi and battery area no longer covers the top buttons (menu, Settings, New Life). The game now stays below the status bar in phone mode and in PC mode.",
        "CHANGE: \"Fewer event cards\" is now on by default. A new setting key is used, so an old saved Off value no longer turns it off.",
        "FIX: Smuggling by plane no longer freezes on the Radar sweep step. The next card (Searched or They Found It) now opens correctly.",
        "FIX: Instagram and TikTok screens now resize correctly when you change the browser tab zoom or size. The app stays in a centered phone-width column and its heights adapt to the screen.",
        "FIX: Instagram and TikTok showed two bottom navigation bars. Now one shared bottom bar is rendered once for the app screens.",
        "FIX: TikTok feed now moves to the next or previous post by swiping up or down (touch, mouse drag or wheel), and the \"Load more posts\" row was removed from TikTok.",
        "NEW: 328 transparent PNGs cut from the supplied grid sheets: 168 luxury property photos, 112 amenity photos and 48 supercars. The black and gray backgrounds were removed.",
        "CHANGE: Luxury property listings, owned homes, amenities and ownership plans now use the new art. The 48 new supercars are in the luxury dealership.",
        "CHANGE: Social posts now use real game photos instead of gradient placeholders: luxury homes, supercars, jets, yachts, watches, jewelry, restaurants and trophies. Player posts use the photo of the owned asset, and the default captions are natural sentences.",
        "NEW: Direct messages with NPCs. Write to them, see Sent or Seen, watch the typing indicator, and get a reply about what you wrote (cars, houses, yachts, parties, dinner, money and more). Some messages stay on Seen.",
        "NEW: Story navigation. Tap the left or right side to move through every story, with a progress bar and a counter like 2/5. You can also reply to a story from its message box.",
        "CHANGE: Posts now show thousands of comments in total, but only the first 100 are visible. Added animations for likes, comments, reels/TikTok swipes, share and save.",
        "CHANGE: The Workshop publishable key is scrambled instead of plain text. Right click, F12, Ctrl+Shift+I/J/C/K/M/E, Ctrl+U/S/P, Shift+F10 and image dragging are blocked. This stops casual access only; it cannot hide client-side keys from a determined user.",
        "FIX: Likes, reposts, saves and comments no longer jump the feed back to the top. The screen keeps your place; only a new tab or screen starts at the top.",
      ],
    },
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
