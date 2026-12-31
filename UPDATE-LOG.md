NaBlooLife · December 30, 2026 (Military career upgrade and entry games)

Military career upgrade without adding new units: corrected crests, unique entry mini-games for all 25 elite units, operations board, named squad, owned loadout, MOS mini-games, full aftermath and boot camp review.

+ FIX: Corrected the three swapped unit crests. Spetsnaz GRU now shows the GRU bat badge, Sayeret Matkal the Hebrew Sayeret crest and the Foreign Legion the Legion Etrangere crest. Every unit-to-icon mapping was checked across the 18 international units and the 7 US special forces units.
+ NEW: Every one of the 25 elite units now has its own entry mini-game with a unique name and mechanic, inspired by the military boot camp. US units: Green Berets (Hearts & Minds), Rangers (First to the Fight), Delta Force (Hostage House), Navy SEALs (Surf Passage), Marine Raiders (Boat Gap), Pararescue (Guardian Angel) and Rescue Swimmers (Man Overboard). International units: SAS (Fan Dance), SBS (Rebreather), Maroon Berets (Trainasium), 13e RDP (Drop Zone), Commandos Marine (Beach Landing), Spetsnaz GRU (Dark Cell), Alpha Group (Stack Up), Sayeret Matkal (Odd One Out), Unit 269 (Cover Identity), Foreign Legion (March in Step), GIGN (Negotiation), DEVGRU (Compound Map), Force Recon (Count the Patrol), Shayetet 13 (Silent Dive), KSK (Alpine Ascent), JTF2 (Tactical Shooting), SASR (Grid Bearing) and Naval Spetsnaz (Ice Hole). Each card shows its entry game name and instruction.
+ NEW: Entry game difficulty uses Health for physical tests and Smarts for mental tests. The tryout can still be withdrawn, failed (RTU / washed out), cause a medical injury, and be retried next year. The old automatic fallback is kept for tests and non-DOM environments.
+ NEW: Operations Board for the current unit. Named operations show the country, place, objective, risk percentage and three phases with real choices. Operations differ by unit type: sea raids for Navy SEALs, Marine Raiders, SBS and Shayetet 13; hostage rescue for SAS, Delta Force, GIGN and similar units; mountain rescue and CSAR for Pararescue and Rescue Swimmers; plus recon, unconventional warfare and direct action.
+ NEW: Named squad of four or five teammates with roles (Team Leader, Breacher, Medic, Sniper, Comms, Pilot) and loyalty. Loyalty changes mission odds. Teammates can be wounded or killed during operations; the fallen go to a memorial list.
+ NEW: Mission loadout uses owned weapons and attachments from the Gun Dealers workbench: choose your own gun (or the unit rifle), and up to two owned attachments such as red dot, suppressor, Glock switch or auto sear. Weapon power, optics, suppressor and firepower change mission odds, noise, sniper assistance and assault assistance. Legacy owned weapons are accepted.
+ NEW: MOS matters. Sniper gets a moving-reticle shot mini-game, Medic treats wounded teammates in a timing mini-game, Sapper defuses a charge in a wire-cutting mini-game and Pilot flies an extraction approach mini-game. Success raises mission odds; a successful Medic prevents deaths and can heal wounded squad members.
+ NEW: Aftermath after every operation: medals (Bronze Star, Silver Star, Purple Heart), injuries, promotions through the rank ladder, fallen squad members and a Military Service Record screen with operations, medals, injuries, promotions and memorial.
+ CHANGE: Added the `military-career` content pack (loaded as a dependency of Special Forces World and also listed separately) and bumped `special-forces-world.js` to v8 and `military-career.js` to v2. Old saves work without migration: new data lives in optional `state.milCareer` and `job.squad` fields and is created when first needed.
+ FIX: Reviewed the standard military boot camp. The post-graduation callback is now restored after a save/reload during boot camp, so the welcome notice and the MOS/parents-house flow still continue. Bumped `bootcamp.js` to v2.
+ CHANGE: Rebuilt `offline-manifest.json` and updated the Node/jsdom tests (`military_career_test.js` and `military_career_ui_test.js`). All 25 entry mini-games were also played to a pass with jsdom. No visual browser test was possible in this environment.

NaBlooLife · December 30, 2026 (Store robbery, boxing buttons, sports circuit and Artist overhaul)

A robbery in Stores & Gas, new boxing buttons, a shared sports circuit for Swimming and Esports, and a full Artist career rework.

+ NEW: Rob the Store in Stores & Gas is now a short interactive robbery scene. Pick your approach and mask, handle the clerk's reaction in a timed choice, choose between the register and the safe, watch the police meter, and escape if you can. A robbery without a mask can be identified next year, and the charges use your carried gun or knife.
+ NEW: Boxing career buttons use 12 new icons cut from `botones boxeo.webp`: movement, four punches, guard, hit, kick and open. The fight controls use eight of them, and the incoming-punch warning shows the guard icon.
+ CHANGE: In Combat Sports, the Boxing row now opens the Boxing Career instead of the old generic sport. The start menu offers "Boxing (Boxing Career)" and keeps MMA as a separate choice; the row subtitle shows the active boxing record.
+ NEW: Shared sports circuit for Swimming and Esports. Each sport has 120 generated events across local, regional, national, international and elite tiers, with entry requirements, prize tables, an annual limit of 10 events, invitations, championship qualification and calendars.
+ NEW: Swimming circuit adds stroke and distance focus, personal-best times, national team selection and Olympic events every four years.
+ NEW: Esports circuit adds game and role choices, team contracts, scrims, roster moves, yearly patches and a streaming limit.
+ CHANGE: Only Swimming and Esports use the new circuit. The other ten sports keep their old screens and events.
+ NEW: Artist career overhaul, keeping the real drawing canvas. Artworks are now saved inside the character save and tied to that character, not to one device. Old device gallery pieces are imported once into the character save with a backup, and heirs inherit the artist's remaining works. A near-empty canvas scores low, and price now depends on fame, quality, size, medium and yearly trends.
+ NEW: Artist creation lets you title the piece and choose medium, style, theme and size, with a limit of eight pieces per year and larger sizes unlocked by fame.
+ NEW: Artist venues unlock by fame: street stall, café wall, online shop, local gallery, art fair, auction house and museum. Beginners sell on the street, online or in cafés; museums only buy high-quality work from established artists.
+ NEW: Artist career systems include commissions with briefs and deadlines, solo exhibitions, critics with reviews, agents, art school, rivals with paint-offs, grants and forgery accusations.
+ NEW: Artist events include auction bidding wars, stolen paintings with recovery choices, a buyer who wants to launder money, and posthumous value jumps for inherited works.
+ CHANGE: The Artist gallery shows framed pieces with their owner, quality, value and price history. Old saves keep working.
+ CHANGE: Rebuilt the offline manifest and added tests for the new systems. No visual browser test was possible in this environment.

NaBlooLife · December 29, 2026 (Game Dev research, tutorial cleanup and Stores & Gas redesign)

Game Dev research now changes real stats, games take years with a progress bar, tutorial blocks are removed from the UI, and Stores & Gas has a new card layout with events.

+ NEW: Game Dev research technologies now improve real stats: graphics, gameplay, physics, audio, narrative, animation and world raise Quality; tools and cloud raise Speed; store and security raise Revenue; network, VR, accessibility and data raise Sales; mobile raises phone sales. Each technology and branch shows its effect.
+ NEW: Game Dev projects now take time. Development duration depends on budget, platform, style, team speed and research. Small games can release the same year; longer games show a yearly progress bar, save progress in state and release automatically when complete.
+ NEW: Stores & Gas redesign. A header card shows the persistent clerk (name, face and relationship that grows with visits), the clerk bond bar, addiction totals and the current vehicle fuel level. The five existing actions are cards under Store, and a new Today at QuickStop section shows a rotating event with choices.
+ NEW: Stores & Gas events: broke regular on credit with a tab that must be paid back next year, robbery in line (intervene, record, leave), fan photo when the player is famous, winning scratch card on the floor (keep or return), bad gas station hot dog, leaving without paying for gas, and a shady parking lot offer. Each choice changes money, stats, relationship, fuel or legal record.
+ CHANGE: Removed tutorial and explainer text blocks across Indie Games/Game Dev, Celebrity World, Production and Streaming, plus magic, Dexter, Wall Street investor, football, astronaut, restaurant, horse farm, school life and other screens. Gameplay info (prices, requirements, stats, warnings and labels) stays. Removed the old football life guide card and unused translation strings.
+ CHANGE: Bumped content pack and core script versions and rebuilt i18n files.
+ FIX: Stores & Gas fuel display now matches the gas action for vehicles without a fuel value, tab payments refresh the money bar, and malformed store saves are repaired on open.
+ FIX: Removed remaining helper lines on Astronaut public appearances and records, Magic targets/expelled coven/Tome, and Restaurant empty venues.
+ NEW: Stores & Gas now sells individual items from the new sprite art: 20 snacks, 40 drinks, 12 cigarette packs and 12 alcoholic drinks (plus vape and whiskey). Buy Snacks & Drinks opens a picker grouped into Snacks and Drinks; the adult card opens a picker for Cigarettes, Vapes and Alcohol with the existing age gate.
+ CHANGE: Every item has its own stat gains and penalties. The shelf and the purchase notice list the exact changes to Health, Happiness, Smarts and Looks; cigarettes and vapes raise nicotine, alcohol raises alcohol addiction. Buying updates money, stats, visits and clerk relationship and returns to the shelf.
+ NEW: Money amounts now use short suffixes: $1K, $1.5M, $2B, $3.4T and higher (Qa, Qi, Sx, ...) instead of long digit strings. Amounts under $1K keep cents and separators, and negative values and local currencies keep the sign and symbol.
+ CHANGE: Classic AR rifles with a fixed carry handle (CAR-15, Colt RO635, Diemaco C7, M16A2, M16A1 and XM16E1) no longer accept optics. Their placements and default layouts have no sight.
+ NEW: 12 new AK drum magazines from AK drums.webp: ribbed black, gunmetal, tan and windowed styles in compact, standard and large sizes. They are back-layer drum magazines with the shared AK placement and only work on AK rifles that accept drums; Saigas still exclude all drums.
+ NEW: 24 AR grip attachments from Backgrip AR.webp and front grip ar.webp: 12 pistol grips (classic, grooved, beavertail and stippled styles) and 12 foregrips (vertical, angled and stubby). They are optional front-layer attachments for AR-family rifles only; the workbench and anchor editor now list Front Grip and Back Grip slots, with no grip selected by default.
+ NEW: 12 Glock switches from Glock switches.webp: crown, skull, flame, fox, heart, dollar, butterfly, star, rose, spider, smiley and lightning plates. They are optional front-layer attachments for Glock-family pistols only; the workbench and anchor editor now list a Switch slot, with no switch selected by default.
+ CHANGE: The anchor editor Save JSON button now exports only the attachments that were moved or rescaled (weapons-moved.json), with the weapon data and attachment data (anchor, scale, kind, types) so the moved ones can be used as references for the other weapons. The counter shows how many attachments are moved.

NaBlooLife · December 28, 2026 (Boxing fixes, new careers, crime, family, social, spy and banking)

Boxing fixes, new playable careers, prison overhaul, family and social updates, crime additions and banking fixes.

+ CHANGE: Family & Life options now appear inside Relationships. Open your wife/husband to see spouse income, Change Money Agreement and Divorce with Custody Battle. Open your girlfriend/boyfriend to see the money agreement (spouse income and divorce apply after marriage). Open a child (18+) to see College, and a child (12+) to see Ask Who They Want to Live With. The Relationships main screen has Ask About Job Relocation. The Family & Life row in Activities and its overview screen still work.
+ CHANGE: Change Money Agreement is now a negotiation screen. Pick Shared Half, All Income or Separate Money. Your spouse or partner can accept (relationship up), make a counter-offer (Shared Half, or keep pushing), start a money argument, or refuse flatly (relationship down). Acceptance depends on relationship, who earns more and marriage. You can also pick Discuss Finances: a good talk raises relationship and can give you a shared bonus; a bad talk starts an argument.
+ NEW: Sports Events Catalog: 300 new events for each of the 13 Sports Expansion careers (Tennis, Baseball, F1, MMA, Golf, Hockey, Cricket, Rugby, Volleyball, Swimming, Gymnastics, Cycling and Esports), 3,900 events in total. Every event has a situation, 2-3 actions, a consequence text and benefits or penalties: rank points, money, skill training, form, fitness, mentality, technique and injury risk. New events appear in yearly ticks, interviews and after tournaments. Find it in `mod/content-packs/sports-events.js` (dependency of both sports packs).
+ NEW: Twelve more sports careers in Occupation > Pro Athlete: Baseball, F1, MMA, Golf, Hockey, Cricket, Rugby, Volleyball, Swimming, Gymnastics, Cycling and Esports. Same structure as Tennis: Training, Coach and team, Tournaments, Skills, Personal bests, Records and rankings, Interview, Sponsors, Legacy & History, Retire and Comeback. Start at 23 as Amateur, Youth available at the right age, 30+ adults get a Late start warning and slower progress. Current sports job appears in Your Job and is not duplicated in Special Careers. No info screen and no real athletes outside rankings, tournaments and results.
+ FIX: Removed the "How football works" row from Pro Athlete.
+ CHANGE: Banking Plus is now cash-first. Until you have a bank account, ALL money goes to Cash instead of the bank, no matter where it comes from (jobs, events, prizes, sales). The top bar shows a single Cash column and the bank stays at $0. Old saves with money and no bank account move that money to Cash automatically. After opening a bank account, the bank starts at $0 and your Cash stays with you to deposit in Assets > Bank.
+ CHANGE: Shopping now needs a bank account (Assets > Shopping and Activities > Shopping, including cars, homes, jewelry and stores inside). Small cash purchases (store snacks, gas station) still work with Cash.
+ NEW: Banking Plus Cards is complete: Debit card ON/OFF, Credit card ON/OFF with a limit based on your credit score, and Overdraft protection ON/OFF. Savings Goal has its own screen with preset goals and progress. The "No bank account" row in Banking Plus opens the bank application.
+ FIX: Start at 18 no longer loses the $1,000 starting money when Banking Plus routes money to Cash.
+ NEW: Boxing Career playable pack. Create a boxer (nickname, stance, style, block, fighter style, height, reach, weight, muscle), train, manage weight and divisions from Strawweight to Heavyweight, climb from #20 to champion, defend the belt, hire coaches and a manager, and fight with keyboard or touch controls.
+ NEW: Boxing fights now use UFL Fight Night-style visuals in a boxing ring: two fighters with heads and gloves, movement, knockback, screen flash, health bars and stamina bars under health, with up/down/in/out and jab, cross, hook and uppercut controls.
+ FIX: Boxing Go back and the < button now return to Occupation instead of the striking sports list.
+ NEW: Boxing retirement and comeback. Retire from the hub, keep record, earnings and fame, and start a comeback later with age penalties and a lower starting ranking.
+ FIX: Boxing setup no longer shows raw code for the nickname; the life log and setup use the actual nickname.
+ NEW: Expanded Indie Music with more studios, mixtapes, samples, streaming stats and money, shows and random risk events.
+ NEW: Royalty Expansion with title progression, approval, duties, court events, legacy and dynasty tree.
+ FIX: Murder lists firearms first, license rows show 0/7, demand payouts include hack losses, Gmail is available after three failed tries, and account hacking can create lawsuits.
+ NEW: Train Robbery in Crime Extra and Mafia now uses your carried gun for better odds but a worse charge if caught. Gang Spin the Block gun use was verified.
+ FIX: Event budget counts Age-up cards even after opening menus and blocks duplicate auto cards in the same year.
+ NEW: Prison Overhaul with reputation, inmate interactions and memory, protective custody, random events, and craftable/tradable weapons with durability, hiding and shakedowns.
+ CHANGE: Game Dev Career is much bigger now. Found your studio for free in your parents' house bedroom and upgrade your facilities in 8 steps: Home Studio, Apartment Office, Starter Office, Studio Loft, Big Studio HQ, Studio Campus and Mega Campus & Tower. Each facility uses a real house or estate picture, raises employee capacity and adds a quality bonus.
+ NEW: Research Technology is now a tree of 160 technologies in 16 branches (Graphics, Gameplay & AI, Physics, Audio, Online, Mobile, Tools, Store, Story, Animation, World, Security, Cloud, VR & AR, Accessibility and Data). Every tier costs more money and needs more released games, and each tier needs the previous tier of its branch.
+ NEW: Real rival studio logos from Wikimedia (Valve, Nintendo, Rockstar Games, FromSoftware, Mojang Studios, CD Projekt Red, Bethesda Game Studios, Naughty Dog, Capcom and Epic Games) in the Rival Studios screen and in business offer cards.
+ NEW: Business offers. Rivals can offer to buy your studio (accept to sell everything for the money, or refuse), funds can buy a 15% revenue stake for the next 5 games, and publishers can pay an advance for your next game (+6 quality, 35% of that game's revenue). Offers arrive after releases, each year, or from Business Offers > Listen to Offers.
+ CHANGE: Develop a New Game is now a full flow. First pick the platform (Console, PC or Phone). Then set the development budget with a slider from $0 to all your money; low budgets make the process hard and lower quality, high budgets improve both. Then open the Project Menu: Genre (16 genres, each with an emoji), Assign Employees (pick who works on the game), Promote (5 marketing tiers), Hype (4 free and paid hype actions that raise sales and fans), Development Style (Normal, Extra Polish or Crunch Time) and Start Development.
+ CHANGE: Game quality now depends on the assigned team, researched technology, facility bonus, development budget and the random roll. New facilities, research and offers use emoji icons on every option.
+ NEW: Studio Profile. Open your studio profile to type your own studio name (up to 28 characters) and pick a studio icon from 22 emojis. The name and icon show in the studio hub, the Occupation row, offers and results.
+ CHANGE: When you audition as a Solo Artist at a record label, you now pick your music genre (11 genres) instead of getting a random one. The chosen genre is used in the contract card, the signed career, label renewal offers and the next audition.
+ NEW: Life Endings gallery in Activities.
+ FIX: Love appears above Parents/Family in Relationships. Hookups are 18+ only. Pregnancy can trigger after an existing baby, rolls every unprotected attempt and shows clear results. Law Career no longer duplicates the Occupation header. Old bank saves are repaired.
+ NEW: Banking Plus with loans, credit score, cards, overdraft, savings goal, payment app transfer and fraud alerts.
+ NEW: Family and Life Update with spouse income, custody battles, older kids choosing a parent, college costs split with the other parent, job relocation and funerals abroad.
+ NEW: Social and Vacation Update with Ex Friends and playable vacations, random events and Return Home.
+ NEW: Spy Career in Occupation with entry checks, three paths, five ranks, eight skills, cover suspicion, three-step missions, sources, double agent, capture and endings.
+ NEW: Stores and Gas Stations with snacks, adult products, lottery, fuel, store robbery and regular customer memory.
+ NEW: Street Safety and Self-Defense with muggings and chain snatchings.
+ CHANGE: All content packs registered (164 files, 164 referenced). Added jsdom flow tests for boxing fixes, registration, partial packs, event budget and pregnancy.
+ NEW: Sports Expansion shared system and Tennis. Career stages Youth to Amateur, Pro, Elite, Retirement and comeback; training, coach levels, agent, sponsors, real tournaments (Australian Open, Roland Garros, Wimbledon, US Open, ATP/WTA 1000, Davis Cup, Billie Jean King Cup), prize money, taxes, expenses, unique tennis events, general events, legacy and Hall of Fame. Data in sports/tennis.json with sources and CREDITS.md.

NaBlooLife · December 26, 2026 (Money laundering, studios, acting and a new engine)

Dirty cash, business fronts, a production company, a full acting career and a new engine under every year.

+ NEW: Money Laundering overhaul. Stolen and dirty money is now on-hand dirty cash, shown in red in the header. You can spend it in cash, but depositing cash in a bank can get you arrested (30% chance).
+ NEW: Business fronts in Crime > Money Laundering. Buy and run a Car Wash, Laundromat, Neighborhood Bar, Construction Firm, Casino Chips, Offshore Shell Company or Crypto Mixer. Each has legitimate income, upkeep, upgrades, a manager, expansion and business events. Laundering through a business is a separate action limited by its size and yearly capacity.
+ NEW: Career-based businesses for laundering: your film studio, record label and pro sports contract. They have bigger capacity and friendlier cuts.
+ NEW: Audits are now investigations. An audit opens a five-stage review (irregularity detected, investigation opened, funds held, legal notice, ready for resolution) that can take years. You can cooperate, contest the findings, hire legal counsel or fight in court. A case can close with a fine or criminal charges instead of an automatic arrest.
+ NEW: Cash purchases. Spend cash (including dirty cash) on a prepaid phone, a night out, a gold chain, designer clothes, a luxury watch or a used car.
+ FIX: Bank deposits now check dirty cash before you deposit it, and laundering risk depends on heat, open investigations and open cases.
+ NEW: Production Company content pack (Occupation > Special Careers, also from Acting > Career Development). Found your own studio and grow from Independent Studio to Established Studio to Major Production Company. Greenlight feature films, TV series, limited series and streaming movies; choose the script, director, budget, cast, your role, financing and distribution; hire seven staff roles, buy scripts and sign actors; make investor, studio, streaming, catalogue and marketing deals; visit sets, walk premieres, launch marketing and release or cancel projects; sell distribution, renew series, browse your filmography and expand the company. Yearly company events include investors, stars, rivals, festivals and awards.
+ NEW: Movie Director sequels. After a film you can make a Direct Sequel, a Prequel, a Spin-off or a Reboot, each with its own title, story and review effects. Reboots that miss the mark get bad reviews.
+ NEW: Movie Director frequent collaborators. Actors you worked with three or more times are marked as Frequent Collaborators, are easier to cast and appear in a special casting list. Film details show the sequel type.
+ NEW: More Movie Director events. A new event pack adds 152 production events (set problems, actors, weather, permits, unions, leaks and more) and 16 post-release events (rights, festivals, streaming deals, awards, remakes, piracy, restoration and more).
+ NEW: Acting career expansion. Adults get Career & Celebrity menus: Opportunities (casting director invitations, exclusive studio contract, international representation and projects, replacement roles, franchise roles, career comeback), Celebrity Life (magazine covers, talk shows, endorsements, brand ambassador, charity events, galas and franchise face) and Career Development (genre specialization, method acting, acting coach, publicist, stage name, international representation and a shortcut to your Production Company).
+ NEW: Acting offers and on-set life. Auditions for Lead, Supporting or high-quality roles go to a callback; you can ask for a higher salary or a larger role during an offer; a Premiere Night card opens after a movie release; adult on-set events play with your co-stars; reputation grows from good rolls; old colleagues recommend you for new offers; coworker relationships stay after a production ends.
+ NEW: New central game engine. Every year runs in six steps: advance the year, simulate the world, update the player, collect old events, pick new events and show results. Saves, mods and error diagnostics now use the same engine.
+ NEW: Yearly event scheduler. Events are ordered by priority and weight, respect cooldowns, are grouped by type and do not conflict with each other in the same year. Essential events such as deaths are never blocked.
+ NEW: Safer saves. Each save now has a format version and older lives migrate automatically when they load. A save is locked while it writes, skipped when nothing changed, backed up before writing and checked when it loads.
+ NEW: Real family structure. Every relative has a unique ID. Parents, children, siblings, grandparents, aunts and uncles, cousins, nieces and nephews are linked as real people. Links show biological, adoptive and step relationships, and new babies are recorded with their full family data.
+ CHANGE: Family deaths are now simulated separately for each person and no longer use the event odds modifier, so one setting cannot wipe out a whole family in the same year.
+ NEW: Mod lifecycle. Mods can install, start, stop and dispose; declare an API version, dependencies and permissions; and keep their own storage separate from other mods. Mod Loader switches use this system, and older mods keep working as before.
+ FIX: Error guards for NaN values and QoL crashes now react to important moments such as a new year, loading a life and saving, with a backup check every 15 seconds.
+ CHANGE: Five new test suites cover the engine, year phases, family structure and family deaths, plus a 500-life, 80-year simulation. The full automatic battery now has 118 passing tests.
+ CHANGE: Web, iOS and desktop builds now wait for the test job before they publish, so a broken build does not go out.
+ CHANGE: The duplicate Painting row was removed from the Occupation menu; painting stays available in its own career screen.

NaBlooLife · December 25, 2026 (Risky Moves, Hotel & Resort Empire and Investor Hub)

A hotel empire, an Investor Hub, risky choices in seven careers and a haggle slider for prices.

+ NEW: Hotel & Resort Empire content pack. Found a hotel company, buy hotels for sale, connect buildings from Land & Development, set room rates, services and staff, handle yearly events, compete with rival chains and grow into a global brand. Find it in Activities > Business and in Occupation > Special Careers.
+ NEW: Investor Hub inside Wall Street. Pick a portfolio strategy (Conservative, Balanced, Growth, Aggressive), see analyst ratings, build company influence and use the boardroom, face corporate scandals, keep insider relationships, run your own investment fund, follow economic cycles and leave a financial legacy.
+ NEW: Risky Moves in Land & Development, Indie Artist, Model, Horse Farm, Cross Country, Astronaut and Investor Hub. Take a fast gain now and face a possible consequence next year: bribed permits, lawsuits, designer vetoes, copied designs, injured racers, overtraining, protocol leaks and more.
+ NEW: Haggle slider to negotiate prices for zoo land, horse farms and hotel purchases.
+ CHANGE: Boxing and MMA are part of Combat Sports now. Fighter is no longer a duplicate row in the careers list or Global Search; the Combat Sports screen opens it from the sport picker.
+ CHANGE: Track & Field explains that you can run up to three events and change them later. Director, NBA, Special Life and Crime Life cards use the new row layout.
+ FIX: Hotel & Resort Empire buttons and rows now respond when you tap them. Hotel tabs are real tabs, text follows the theme in dark, light and gold, and rivals, executives, managers and owners show real game faces.
+ FIX: Hotels now use 120 designs and 12 award trophies. You can pick a design when you build, buy a Signature design for a fee and change the design later. Hotel news go to the world ticker.
+ FIX: Duplicating or exporting a saved life in Settings Hub no longer fails on circular family links. Exported JSON is safe to import again.
+ FIX: Crime Life shared events only happen to adult members of a criminal organization, never to babies or children.
+ NEW: Modern country tax profiles. Denmark has high brackets (top rate 56%), Monaco and the UAE have 0% income tax, and the rest of the countries use their own top rate, contributions, deduction and credit. Taxes screens show your country profile and top rate.
+ NEW: Offshore bank accounts in Assets > Bank. Open an account in one of 10 tax havens, move money in and out and close the account. Offshore money is not taxed, does not count in declared wealth and is safe from hackers. A large balance or a criminal record can trigger a yearly tax authority audit with choices to settle, fight in court or refuse.
+ FIX: Saving works again after a life is restored. If a save lost its life ID, the game repairs it from the saved record. Switching lives is cancelled when the current life cannot be saved.
+ FIX: The yearly log always receives new entries. An empty or damaged log now creates the current year block instead of failing silently.
+ FIX: The balance on the top bar shows spendable money. Savings accounts are shown in the bank and in the tax summary, so the amount you see matches what shopping can use.
+ FIX: Switching to a grandparent, aunt or uncle, cousin, half or step sibling, stepparent or niece or nephew now builds the correct family tree. The chosen person keeps their job and education.
+ FIX: NPCs without their own look no longer copy the player's face. The chimera trait is only inherited from a parent who has it. A pregnancy is recorded as soon as it is detected, so the baby is born even if the Pregnancy card never appears.
+ FIX: The tutorial only shows on the first life. Country travel (Visit a Country) keeps your home, job and residence while you are away.
+ FIX: Crime Network, Police Options and other content pack screens no longer overlap text or show black text in dark theme. Rows grow with their text.
+ CHANGE: December now turns on the festive red and gold theme automatically. Christmas Mode and Christmas Dark Mode were removed from the theme list.
+ CHANGE: Long screen titles no longer touch the back and search buttons. Rows grow with their text and lists have room at the bottom for floating buttons.

+ NEW: Android launcher (app version 2.1.0). It loads from nabloolife.com/launcher, keeps a cached copy and a packaged fallback, checks for updates and still opens when you are offline.
+ NEW: Weapon mods editor (weapon-mod-editor.html) and weapon-mods.js to place attachments on weapon images with anchors and masks.
+ FIX: Mod Loader switches that use several flags now work. Family Pack, Military Expanded and Extended Hairstyles can be turned on and off again.
+ CHANGE: Mod from a file now has a visible Choose a .js file button, with no file type filter that hides .js files on Android or iOS.
+ CHANGE: Smoother minigames. Football penalty, basketball shot, drift, track, horse racing and the shooter now reuse cached sprites and backgrounds, lower resolution on weaker devices, and stop drawing while a popup is open or the tab is hidden.
+ CHANGE: The sports hub, Combat Sports, the zoo and other menus use cleaner cards and menus. The global search has one Fighter entry inside Combat Sports.

NaBlooLife · December 23, 2026 (Switch Lives, mods and social fixes)

Switch lives keeps your family the same, mods stay saved, and social screens tell the truth.

+ FIX: Switching lives no longer changes your dad's hair color, skin color or job. Looks, jobs and family data stay the same.
+ FIX: Born famous: New Life has a Start famous button to choose your family's fame level. Famous parents now get the right job in the log.
+ NEW: Favorite Activities in the Main Menu. Pick the activities you use often and they show at the top of Activities, in the order you pick them.
+ CHANGE: Scrollbars are visible again in menus and lists.
+ CHANGE: Mod Loader > Mods has a Game Features section. You can turn Famous Life, Extended Hairstyles, Family Pack, Genetic Traits, Expanded Jobs and Military Expanded on or off. The hair pack switch now works.
+ CHANGE: Social Life is its own screen. It shows real family titles and jobs, and one Social Life row in Relationships opens it.
+ FIX: Living World now uses the real job of each person, does not repeat the same news within 3 years, and does not send trips to North Korea or the country you live in.
+ FIX: Celebrity World now matches your sport. A footballer stays a footballer instead of becoming an MMA fighter.
+ FIX: Family gifts now include a random gift option, and partners appear in the list.
+ FIX: Make Love is available for all adult partners.
+ FIX: Faces and hair no longer change after marriage or when you open the family tree.
+ FIX: Player mods now persist across game updates and crashes that delete lives, using IndexedDB, localStorage and OPFS copies with merge and recovery.

NaBlooLife · December 23, 2026 (Babies can be born with disabilities)

Children can now be born with congenital disabilities, and the game shows and remembers it.

+ NEW: Your child can be born with a congenital disability: Down syndrome, autism, cerebral palsy, blindness, deafness, spina bifida, cystic fibrosis, sickle cell disease, muscular dystrophy, epilepsy, a cleft lip or a limb difference. The chance is 7% per baby.
+ NEW: The Baby card says 'He was born with ...' or 'She was born blind / deaf'. The birth notice and the log also mention it, and the disability is saved on the child.
+ NEW: The child's screen (SON / DAUGHTER) shows a dedicated row with the disability and 'Born with this disability'. The Children list in Relationships and the Profile also show it.
+ CHANGE: The doctor checkup for a child with a disability now says how the child is doing instead of 'perfectly healthy'.

NaBlooLife · December 23, 2026 (Smart UI: search, remembered positions and bulk actions)

Global search from any screen, remembered scroll/tabs/filters and bulk actions for your things.

+ NEW: Global Search from any screen: press Ctrl+K on PC or tap the small magnifier in the top bar or screen header. Press Esc to close. Search Gym, Hospital, School, University, careers and activities, people in your life, properties, vehicles, businesses, collectibles and settings; choosing a result opens its screen and highlights the row.
+ NEW: Remember Last Position. Every screen returns to the scroll position, tab, sort and filters you left it on, including after an event or after closing and reopening the screen.
+ NEW: Bulk Actions. Use Select / Done on Assets, Properties, Painting and Garage to select several vehicles, properties, paintings or heirlooms at once. Bulk actions sell vehicles at 90% of market value (rented cars are excluded), list or take properties off the market, sell properties (the mortgage is paid off first), sell paintings and sell heirlooms. Every important action asks for confirmation first.
+ CHANGE: Smart UI is a new content pack, enabled by default. You can turn it off in Content Packs.

Update log
YOURLIFE — UPDATE LOG
NaBlooLife · December 22, 2026 (Bug fixes and improvements)

Small fixes and improvements: body display, astronaut UI, socializing, addictions and crime UI.

+ FIX: Body chip in the stats bar now shows height and wingspan in inches and displays the full text without truncation.
+ FIX: Removed the tutorial description text from the Space Agency screen (Astronaut career).
+ CHANGE: Socializing (talk, visit, gifts, etc.) can now be done infinitely each year. The yearly energy limit was removed.
+ FIX: Addictions no longer trigger automatically just because they run in the family. Addictions now only form from actual drug or alcohol use.
+ FIX: Crime update UI now shows faction options directly inside each crime path tab (mafia, gang bang, cartel) instead of a separate multitab.
+ FIX: Removed tutorial/description text from crime screens (Crime Network, Gang Bang Operations, Mafia Operations, faction options, safe houses).
+ NEW: iPhone screen size detection. The game now detects the actual device viewport width (covering all iPhone models from iPhone 4 to iPhone 18 Pro Max) and adjusts the phone frame width to match.

NaBlooLife · December 22, 2026 (Astronaut career and Crime update)

A new Astronaut career, a Crime update with crimes, prison and safe houses, and fixes for Gmail and the Username Market.

+ NEW: Astronaut career pack. Apply to the Space Agency, train, fly missions, walk in space, land on the Moon and Mars, get promoted and retire with a pension.
+ NEW: Crime update. A shared engine for Gang Bang, My Cartel and Mafia with police attention, evidence, wanted status, reputation, loyalty and rivalry stats, delayed consequences, shared events and options.
+ NEW: Crime update UI. Options, safe house upgrades, a crime life screen, prison menu, prison events and prison data.
+ NEW: Crime update safe houses. Buy and upgrade safe houses to lower heat and evidence.
+ NEW: Crime update prison. Overhauled prison with time left, parole hearings, visitors, a yearly routine and a prison log.
+ FIX: Creating a Gmail account with a username and password now works.
+ FIX: Buying usernames in the Username Market now works.
+ FIX: Various small fixes across jobs, prison, love and pets, salon and surgery, health, menus and saves, death and school, spirits and mind body, social life, setup and stats, avatar and faces, and social accounts.

NaBlooLife · December 21, 2026 (Export, import, saves, birth and screen ratio fixes)

Export and import work again, saves show the right data, due babies arrive and the screen keeps its real ratio.

+ FIX: Export Save no longer fails with "Could not read the save". Linked people (spouse, family) are written to a safe JSON file.
+ FIX: Imported saves take name, age, money and look from the save itself, and sets like seen events are restored.
+ FIX: My Lives and Export refresh age, name and look when the life loads.
+ FIX: A due baby is queued once and arrives on the Baby card for both genders. A double click, other popups or a reload do not lose or double the baby.
+ FIX: Living World no longer sends wedding invitations to children, and under-18 lovers no longer show Propose, Wedding or Elope.
+ FIX: Display Fix no longer shrinks the phone to 85%, so the game fills the screen with the correct ratio.

NaBlooLife · December 20, 2026 (Heist performance and birth fix)

Faster heists and a birth fix that works for both genders.

+ FIX: Bank Heist, Art Theft and Jewel Heist no longer lag when you enter a room. Guard and camera vision cones reuse cached gradients, the HUD only writes when a value changes, and drawing stops while the tab is hidden.
+ FIX: A baby that is due now arrives for both a female player and a male player's partner. The birth check runs on a capture listener, so it still fires if another age-up listener blocks the click.
+ FIX: The Android app now locks to portrait, and the iOS app only shows portrait.

NaBlooLife · December 19, 2026 (Gun Crimes)

Use the guns you buy in the crime minigames, and face a court that adds your murders to the charge.

+ NEW: Gun Crimes pack. Use the gun you carry from Gun Dealers in Burglary, Art Theft, Jewel Heist and Bank Heist.
+ NEW: When a guard, cop, owner or dog catches you in Burglary, Art Theft or Jewel Heist, you can shoot your way out. Win and you escape. Lose and you take damage and get caught.
+ NEW: Bank Heist uses the gun you carry. The action bar has new Shoot the guard and Shoot a civilian buttons.
+ NEW: Every person you shoot counts as a pending murder. The next arrest adds them to your charge: "N counts of murder and <crime>", with more years in prison.
+ NEW: When you are caught with pending murders, you can claim self-defense in court. Win and you walk free. Lose and you are charged with the murders and the other crimes.
+ CHANGE: Carrying a gun from Gun Dealers now counts for armed self-defense in robberies, muggings, home invasions and jewel robberies.

NaBlooLife · December 19, 2026 (Restaurateur Art)

Restaurateur now has its own images.

+ CHANGE: Restaurateur now has 225 own images: 16 cuisines, venues for each size, chefs, dishes, drinks, desserts, trophies and menu icons.

NaBlooLife · December 19, 2026 (Soccer Striker Scavenger Hunt)

Find 11 badges from the 2026 World Cup event.

+ NEW: Live Events row in the Main Menu with the Soccer Striker Scavenger Hunt: 11 badges from the 2026 World Cup event.
+ NEW: Each badge has its official hint: be a football captain, be born in Argentina, give to charity, marry a celebrity, become a model, go to the gym, move to Spain, get promoted, name your dog Poker, name your son Cristiano or own a Gulfstream jet.
+ NEW: Find all 11 badges to get the golden striker cosmetic on your profile.

NaBlooLife · December 19, 2026 (Magic Mode)

Spells, potions, a familiar and covens.

+ NEW: Magic Mode pack. Learn 32 spells over 3 levels and use them on family, friends, partners, bosses and coworkers. Spells can backfire or come back to you next year.
+ NEW: 17 ingredients and 15 potions in 3 levels. Drink them yourself or try them on someone.
+ NEW: A familiar (cat, owl or toad) that finds ingredients. Its chance is better as your bond grows.
+ NEW: 6 covens (3 good, 3 evil). Pass the yearly test to gain standing and power. Fail and low standing gets you kicked out.
+ NEW: Ranks: Normie, Adept and Supreme. Higher ranks give more spells per year and a higher spell level.
+ NEW: Your spell book passes to your oldest child (18 or older). A new life with the same last name gets 60% of the power back.

NaBlooLife · December 19, 2026 (Restaurateur)

Run a cafe, a bar or a restaurant, from the first local to a five-place chain.

+ NEW: Restaurateur pack. Open a cafe, a bar or a restaurant and grow it into up to five places.
+ NEW: 16 cuisines and 433 dishes across starters, mains, desserts and drinks. Cooking classes at 10, a recipe book with three levels and a chef with skill from 0 to 100.
+ NEW: 14 foodie trends, 10 amenities, 2 expansions and 3 suppliers with five-year contracts.
+ NEW: Awards: up to 3 Michelin stars, the Pinnacle for bars and the Golden Bean for cafes.
+ NEW: Yearly events: opening night, health inspector, critic, supplier, viral dish and trend alert.
+ NEW: Your oldest child (18 or older) can inherit the restaurant with the same last name.
+ CHANGE: Restaurants are sold when you move to another country, lost in prison, and bars are blocked where alcohol is illegal.

NaBlooLife · December 17, 2026 (Luxury Events, Settings and Save Fixes)

Luxury cards now have story events, and settings, saves and several careers got fixes.

+ CHANGE: Emigrate now asks which city you will live in, with city photos. You can also move to another city inside your current country from the same screen.
+ CHANGE: Every city and US state now has its own image. Cities show a photo (unsorted/city/) and US states show their flag (unsorted/flags/states/) in New Life, Gang Sets, Gang Turf, your gang and Land Development.
+ CHANGE: Cities without a photo keep using the country flag.
+ CHANGE: Nightlife and Luxury Travel cards now open a story event with an enjoyment bar and 2-3 choices.
+ CHANGE: Added 58 luxury events. Each of the 17 Nightlife cards and 12 Travel cards has at least 2 events of its own.
+ CHANGE: Enjoyment is saved for each card and shown as a bar and percentage on the card.
+ FIX: Experience cards no longer show the same Enjoyed! or Bon voyage! popup every time.
+ FIX: Luxury invitations now only appear after you open Luxury Living, and less often.
+ CHANGE: Removed tutorial-like helper texts across the game, including Luxury Living and special careers (Football, Drift, Street Racer, Artist).
+ CHANGE: Bigger Text now enlarges the life log, year cards and event text.
+ CHANGE: Settings now has a Font Family picker with local fonts and a Reduced Motion switch.
+ CHANGE: Removed the Accessibility row from Settings.
+ CHANGE: Reduced Motion now follows the game's own switch. The device setting alone no longer turns off animations, and the news ticker keeps moving.
+ CHANGE: Status bars now use five color levels from red to dark green. Phone tabs have colored icons and no divider lines, and screens use the full width.
+ CHANGE: Special career icons in Occupation and the Content Packs list now use the game emoji icons instead of missing images.
+ FIX: Special career rows no longer show broken image icons.
+ CHANGE: Removed the Cheat Menu from the Mod Menu. The Mod Menu stays.
+ CHANGE: Mod Loader now has Mods, Install and Switches tabs. Built-in content switches stay on in the game, and only real cheats remain in Switches.
+ CHANGE: Custom Mod Sources moved to Mod Loader > Install.
+ FIX: A custom mod with a syntax error is rejected before saving and shows a Syntax Error message.
+ FIX: A custom mod that fails at runtime now shows a Mod Error message instead of failing silently.
+ FIX: New lives now start with cash and no bank account. The top bar shows Cash until you open an account.
+ FIX: Bank-only actions (car and property loans, mortgages, and selling cars or property) now ask you to open a bank account first.
+ FIX: Old saves without bank data now start with cash and no bank instead of a hidden custodial account.
+ CHANGE: Each payment app now has its own action once per age: shop online, split a bill, tap to pay for a coffee, send cash, buy groceries, redeem rewards, request money and buy an app.
+ FIX: Wedding Select plan now works and opens the summary with the cost.
+ FIX: Military missions and medals no longer duplicate on a fast double tap. War campaign missions no longer repeat either.
+ FIX: Fast double taps on event card choices no longer run the action twice.
+ FIX: Starting a special career while already in another now tells you to quit the current career first.
+ FIX: Opening the Politician career while already in politics now returns to the politics screen, and special career navigation no longer breaks after the redirect.
+ CHANGE: Hair and appearance previews update faster in New Life and the salon.
+ FIX: Starting a new life in the same tab now applies your chosen look mods and default game data correctly.
+ FIX: An old automatic Low-End preset is cleared on a PC that is not weak.
+ FIX: Saving now works when IndexedDB is blocked (private mode or iPhone) by keeping a backup in localStorage. A hung or blocked database open gives up after 5 seconds and uses the backup.
+ FIX: Saves made while the app is suspended now keep a synchronous copy first, and loading picks the newer copy.
+ FIX: A failed save removes its temporary backup so it cannot look saved later.
+ FIX: A life in another tab or a locked game no longer marks itself saved. The save error now says the real reason (inactive tab, locked game, or blocked or full storage).
+ FIX: The Save the game now button in Save & System now reports Not saved with the reason instead of always saying Saved.
+ FIX: The game no longer marks itself inactive at startup, so single-tab saves work normally.
+ FIX: Old or damaged saves with missing arrays or objects (parents, family, friends, lovers, pets, properties, cars, bank data, stats, look, accessories, mods, social, art, shops, listings, job board and seen flags) now load safely instead of crashing Age Up, the main menu or the avatar.
+ FIX: Backup saves now handle circular family links instead of failing.
+ FIX: Realized profit from managed advisor accounts no longer counts cash twice.

NaBlooLife · December 16, 2026 (Partial Sell Fix)

Selling part of a crypto holding now works.

+ FIX: Selling part of a crypto holding now sells only the amount you choose, not the whole position.
+ FIX: Small crypto holdings now use finer slider steps and more decimals, so you can sell a partial amount.
+ FIX: You can now buy small fractions of expensive crypto and stocks, such as $300 of Bitcoin, instead of the buy slider rounding to 0.
+ FIX: Trades that cost less than $1, and partial sells that would pay less than $1, are now blocked instead of giving away coins for $0.
+ FIX: Failed coins now use a Write it off action with the right text.
+ FIX: The Swap slider's 100% button now says All, not Max.
+ FIX: Spending crypto now updates realized profit, crypto profit and the values on screen.
+ FIX: Sell All Now in the live chart now asks for confirmation before selling.
+ FIX: The portfolio now refreshes after a sale, including when you report the sale for taxes.
+ FIX: Receiving crypto (username sales, payments, SIM swaps) and losing a wallet to a stolen seed phrase now update your money and portfolio values right away.
+ FIX: Bond defaults now count as a realized loss in your lifetime stats.
+ FIX: Advisor crypto sales, advisor withdrawals and divorce settlements now count in realized crypto profit and portfolio performance.
+ FIX: Buying a username with crypto no longer takes your coins if the price moved and you cannot pay in full.
+ FIX: Selling a small part of a metals holding for less than $1 is now blocked instead of giving it away for $0.
+ FIX: Surgery results and botched-surgery choices now refresh your money and stats on screen right away.

NaBlooLife · December 16, 2026 (Light WebView Apps)

Small WebView apps for Android and iOS.

+ NEW: Android APK and iOS IPA apps under 20 MB that open the live game.
+ NEW: Offline Mode starts by itself inside the app and shows how much is downloaded (packs and MB saved).
+ CHANGE: Offline packs download the game code first, then the translated event text, then images and sounds.

NaBlooLife · December 16, 2026 (Full Translations)

Every language now covers the whole game.

+ NEW: Spanish, Portuguese, French and Indonesian now translate the whole game, including events, careers, mods and menus.

NaBlooLife · December 16, 2026 (Pregnancy and Birth Control)

Pregnancy rules are clearer and can happen.

+ CHANGE: Unprotected sex now has a 45% base chance of pregnancy.
+ FIX: Partners no longer start with hidden birth control, so you can get pregnant or get someone pregnant.

NaBlooLife · December 15, 2026 (Luxury Property Fixes)

Small fixes for luxury properties.

+ FIX: Amenities no longer count their value twice on old saves.
+ FIX: Selling the luxury home clears the home flag.
+ FIX: Old or empty amenity data loads safely.
+ FIX: Construction dates always show a valid year.

NaBlooLife · December 15, 2026 (Luxury Property Options)

Luxury houses now work more like normal houses.

+ NEW: Luxury houses have Party, Renovate, Live here, Ask someone to move in and Sell.
+ NEW: Amenities have their own tab inside each luxury property.
+ NEW: Some amenities take 1 or 2 years to build. You pay now and they add value when they are ready.
+ NEW: Throw parties, invite friends to live there and make the property your home.

NaBlooLife · December 15, 2026 (Luxury Assets)

Luxury houses and luxury purchases now show in Assets.

+ NEW: Assets has a Luxury Properties row. It shows how many luxury houses you own and what they are worth.
+ NEW: Assets has a Luxury Collection row for collectibles, memberships and household staff.
+ FIX: Luxury houses and other luxury purchases are easy to find after you buy them.

NaBlooLife · December 15, 2026 (Car Rental)

Rent cars by the day, week or month, in different cities and countries.

+ NEW: Car Rental (content pack, Activities > Car Rental). Rent economy, SUV, sedan, sports and luxury cars by day, week or month.
+ NEW: Four rental companies with branches in different cities and countries. Pick the pickup city and country before you browse.
+ NEW: Rental requirements: minimum driving age, a valid driving license, enough money for the fee and deposit, and age 25+ for premium companies.
+ NEW: Pay the rental fee and a deposit. Luxury cars ask for a higher deposit.
+ NEW: Extend a rental, refuel it, or return it early or late. Late returns charge 1.5x the daily rate for each extra day.
+ NEW: Mileage limits by car class, extra-mile fees, three insurance options and three fuel policies.
+ NEW: Vehicle availability by company and car, plus a rental history screen.
+ NEW: Every rented car appears in Garage and Assets marked as RENTED. You can open it, drive it, refuel it or return it, but you cannot sell, gift, scrap or abandon it.

NaBlooLife · December 15, 2026

A better save system, Luxury Properties, Luxury Living, redesigned Instagram, TikTok, Snapchat and Facebook apps with more than 408 million post combinations, and fixes for 2026, iPhone and smuggling.

+ NEW: Save & System menu (content pack). Main Menu > Save & System keeps all save, performance and appearance options in one place.
+ NEW: Manual Save, Autosave on or off, and Autosave Frequency (10, 20, 30, 60, 120 or 300 seconds).
+ NEW: Save Slots. Keep up to 5 saved snapshots of your lives, load them, rename them or delete them.
+ NEW: Rename Saves. Give any saved life a custom name; My Lives shows the new name.
+ NEW: Backup Saves. Make a copy of all your saved lives on this device and restore or delete it later.
+ NEW: Export Save and Import Save. Download a life as a JSON file and load it back on any device.
+ NEW: Delete Save with confirmation, Reset Settings (does not delete lives) and Storage Information (space used, saved lives, slots and backups).
+ NEW: Performance options: Performance Mode, Background Simulation, Animation Quality, Rendering Quality, Reduced Visual Effects, Memory Optimization (clears the avatar cache) and Low-End Device Mode (turns on automatically on slow devices).
+ NEW: Appearance options: Theme (Dark, Light, System), Accent Color, Font Size, Font Family, Interface Density, Animations, Reduced Motion, Compact Mode, Sidebar Position, UI Scaling, Number Formatting (1,000,000 or 1.000.000) and Date Format (DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD).
+ NEW: Luxury Properties (content pack, Activities > Luxury Properties). 11 luxury categories with their own sellers and 12+ properties: mansions, penthouses, beachfront villas, private islands, luxury apartments, mountain estates, country estates, lake houses, historic mansions, ski chalets and luxury vacation homes.
+ NEW: Every year each property category picks up to 10 properties at random for sale. Sold ones do not return that same year. Each category has its own sellers.
+ NEW: Properties can include amenities: swimming, indoor and infinity pools, private cinema, home gym, wine cellar, private garage, game room, personal library, tennis and basketball courts, guest house, private security, smart home systems, and interior design and renovations. Missing ones can be added later for value + 15%.
+ NEW: Multi-property ownership plans: Duo, Family, Global and Dynasty, with setup fee, yearly management, rent bonus and 20% lower maintenance.
+ NEW: Luxury Living (content pack, Activities > Luxury Living). Nightlife and experiences (yacht parties, beach clubs, fine dining, Michelin restaurants, wine tastings, spa retreats, golf, ski, island vacations, VIP concerts, fashion shows, sporting events, galas, art auctions, cruises, five-star hotels) and luxury travel (first class, private jets, presidential suites, villas, resorts, safaris, world cruises and more).
+ NEW: Luxury memberships (golf, yacht, country, fitness, social, aviation, hotel, VIP casino and beach clubs) that unlock experiences and introduce exclusive NPCs, plus personal staff and household packages (assistant, chef, housekeeper, chauffeur, gardener, manager, trainer, stylist, nanny, household manager, event planner).
+ NEW: Collectibles market: rare watches, fine art, sculptures, antique furniture, rare automobiles, jewelry, wine, fashion, historical artifacts and limited-edition items. Values go up or down every year.
+ NEW: Wealth, status and rankings: Lifestyle Rating, Social Status, Public Recognition, Exclusive Invitations, Elite Connections, Luxury Collection, profile and Luxury Lifestyle Rankings. NPCs at clubs and events remember you, invite you to private events and can bring opportunities.
+ NEW: Post photos and videos of your luxury life, properties and collections on all your social networks to gain likes, comments and followers. Clothes and accessories boost social situations; businesses help fund the lifestyle; age, era and country limit what luxuries exist.
+ NEW: The rich life costs money every year: property tax, vehicle maintenance, yacht maintenance, aircraft operating costs, insurance, staff salaries, club memberships, security, luxury shopping care and vacation expenses.
+ NEW: Luxury Social (content pack, Activities > Luxury Social). Flex about new cars, mansions, penthouses, private jet trips, yacht vacations, designer outfits, expensive watches, jewelry, shopping sprees, luxury restaurants, exclusive parties, exotic vacations, gifts, achievements and net worth milestones.
+ NEW: Post formats: Photo, Carousel, Story, Video, Reel / Short, Live Stream, Check-in and Achievement. Each post can use real owned assets, visited places, a location, a description, tags and tagged NPCs.
+ NEW: Instagram-style app screen (stories, feed, reels, search, activity, profile with grid) and TikTok-style app screen (Following/For You, full-screen videos, profile grid, inbox, discover, live streams). Like, comment, view comments, repost, save, share to story, follow and edit your bio.
+ NEW: Snapchat-style app screen with a yellow camera, capture button, Chats, Stories, Spotlight and Profile. Take a Snap, add it to My Story, watch friends' stories and reply to chats.
+ NEW: Facebook-style app screen with a blue feed, stories row, Create post box, Videos, Friends, Messages, Notifications and Profile. Post, like, comment, repost and add friends.
+ CHANGE: Workshop credits now show FlyingRaptorz made thi,s goat‼
+ CHANGE: Each app now has its own feed, stories and posts. Instagram, TikTok, Snapchat and Facebook no longer share the same content.
+ NEW: Live Stream creates a real time viewer count and live comments, then stores the replay as a post. Tagged NPCs comment, remember you and raise your relationships. Posting also grows your followers and your in-game Instagram or TikTok accounts.
+ NEW: Social growth is no longer automatic. Posts now change followers gained and lost, likes, comments, shares, engagement rate, social influence, online popularity, celebrity status and brand recognition. Content quality, earlier popularity, posting activity, format, tagged people, trending tags and repeated posts change the result.
+ NEW: Insights & Invitations screen in Luxury Social. It shows all social metrics, the trending tags of the year, recent reactions and your pending invitations.
+ NEW: NPC social dynamics. Friends and family congratulate your purchases, NPCs ask about your lifestyle, wealthy NPCs compete and post rival flexes, some people become jealous, former classmates react, celebrities interact, fans ask for photos, people discuss your purchases and influencers imitate your style. Online behavior changes relationships.
+ NEW: Popularity brings invitations to private parties, celebrity events, yacht invitations, exclusive galas and paid brand collaborations. Accept them for followers, status, money and new memories.
+ NEW: Influencer Career (Luxury Social). Choose from Lifestyle, Fashion, Travel, Automotive, Fitness, Gaming, Luxury Content, Celebrity Personality and Social Media Entrepreneur. Posts that fit your career give bonus quality and career XP.
+ NEW: Nine income sources: sponsored posts, brand partnerships, affiliate deals, advertising revenue, paid appearances, exclusive subscriptions, merchandise, personal brands and product collaborations. Brands send offers based on audience, reputation, content and engagement. Accept or decline them.
+ NEW: Yearly income streams with requirements and toggles, paid brand partnership contracts, career earnings history and a yearly income payment.
+ NEW: Flexing consequences: accusations of showing off, negative comments, online controversies, fake lifestyle accusations, envy from friends, public criticism of expensive purchases, privacy problems, reputational damage and tabloids. You can address controversies publicly to recover reputation.
+ NEW: Public image choice: show off constantly, keep a discrete profile or build a professional image. Each changes reach, growth, brand offers, reputation risk and follower losses.
+ FIX: Opening Instagram or TikTok from Assets > Social Media (or Activities > Social Media) now opens the new Instagram-style and TikTok-style app screens. The old Social Media list also gets a direct row for Luxury Social. A gear button in the app header opens the classic account settings.
+ CHANGE: Instagram and TikTok screens redesigned to look 1:1 like the real apps. All emoji glyphs replaced by vector icons and the game's own asset icons (home, search, reels, plus, heart, comment, share, bookmark, profile, live, music, pin, verified badge and more). Instagram now has the script wordmark, stories, 4:5 dark posts, red likes, bookmark, profile highlights and 3-column grid. TikTok has the full-screen vertical feed, Following/For You tabs, right action rail, spinning sound disc, white create button with cyan and pink edges, profile with stats and 3-column grid.
+ NEW: NPC feed and player posts upgraded. A combinatorial generator mixes 24 NPC authors, 20 luxury places, 15 flex types, 2 subjects each, 12 caption openers, 6 lines per flex, 8 formats, 6 photo styles and 12 tag sets: about 398 million possible NPC posts plus about 10 million custom combinations (over 408 million total). The feed starts with 24 varied NPC posts and a Load more posts button adds new unique ones each time.
+ NEW: Custom player posts: type your own place, pick from caption ideas that fit each flex, use Surprise me to roll a full combination (format, flex, asset, place, style, caption and tags), keep your own tags and text. Posts now interleave with NPC posts, and NPC posts show verified badges, carousel dots, video play badges and pre-filled comments.
+ CHANGE: Instagram and TikTok icons replaced by real downloaded SVG icons (Lucide, ISC license) and official-style brand marks (Simple Icons: Instagram, TikTok) saved in social/ui. Filled states for home, heart, bookmark, user and play; TikTok follow badge hides when following, spinning sound disc, 1px progress bar and real rail order.
+ FIX: Land & Development permits no longer stay pending forever. The year now continues past 2026 (it was clamped to 2026), so the 2-year permit review and building work advance when you age up.
+ FIX: Special Forces missions and ongoing wars no longer end in 2026. Missions that ended in 2026 now stay open after 2026, and the ongoing wars in the war timeline also continue past 2026. Checked all other packs: they do not stop at 2026.
+ CHANGE: Autosave now follows its settings: it can be paused and its interval can change without reloading.
+ FIX: On iPhone, the time, WiFi and battery area no longer covers the top buttons (menu, Settings, New Life). The game now stays below the status bar in phone mode and in PC mode.
+ CHANGE: "Fewer event cards" is now on by default. A new setting key is used, so an old saved Off value no longer turns it off.
+ FIX: Smuggling by plane no longer freezes on the Radar sweep step. The next card (Searched or They Found It) now opens correctly.
+ FIX: Instagram and TikTok screens now resize correctly when you change the browser tab zoom or size. The app stays in a centered phone-width column and its heights adapt to the screen.
+ FIX: Instagram and TikTok showed two bottom navigation bars. Now one shared bottom bar is rendered once for the app screens.
+ FIX: TikTok feed now moves to the next or previous post by swiping up or down (touch, mouse drag or wheel), and the "Load more posts" row was removed from TikTok.
+ NEW: 328 transparent PNGs cut from the supplied grid sheets: 168 luxury property photos, 112 amenity photos and 48 supercars. The black and gray backgrounds were removed.
+ CHANGE: Luxury property listings, owned homes, amenities and ownership plans now use the new art. The 48 new supercars are in the luxury dealership.
+ CHANGE: Social posts now use real game photos instead of gradient placeholders: luxury homes, supercars, jets, yachts, watches, jewelry, restaurants and trophies. Player posts use the photo of the owned asset, and the default captions are natural sentences.
+ NEW: Direct messages with NPCs. Write to them, see Sent or Seen, watch the typing indicator, and get a reply about what you wrote (cars, houses, yachts, parties, dinner, money and more). Some messages stay on Seen.
+ NEW: Story navigation. Tap the left or right side to move through every story, with a progress bar and a counter like 2/5. You can also reply to a story from its message box.
+ CHANGE: Posts now show thousands of comments in total, but only the first 100 are visible. Added animations for likes, comments, reels/TikTok swipes, share and save.
+ CHANGE: The Workshop publishable key is scrambled instead of plain text. Right click, F12, Ctrl+Shift+I/J/C/K/M/E, Ctrl+U/S/P, Shift+F10 and image dragging are blocked. This stops casual access only; it cannot hide client-side keys from a determined user.
+ FIX: Likes, reposts, saves and comments no longer jump the feed back to the top. The screen keeps your place; only a new tab or screen starts at the top.


Update log
YOURLIFE — UPDATE LOG
NaBlooLife · December 14, 2026 (3)

Football that finally feels elite.

+ NEW: Real squads for 28 big clubs (471 players): Real Madrid, Barcelona, Atlético, Manchester City, Liverpool, Arsenal, Chelsea, Manchester United, Tottenham, Bayern, Dortmund, Leverkusen, Leipzig, PSG, Inter, Milan, Juventus, Napoli, Benfica, Sporting, Porto, Ajax, Galatasaray, Flamengo, Palmeiras, River Plate, Boca Juniors, Inter Miami and Club América. The squad screen shows every player's age and marks the real ones.
+ NEW: A living football world. Every summer the squads age, the oldest players retire, young players come in and the elite clubs trade with each other. Vinícius can leave Real Madrid and Wirtz can arrive there; the moves of that summer appear in the season review.
+ CHANGE: Elite performance. Goals and assists now come from per-90 rates by position, scaled by skill, team quality, minutes, form, fitness and age. A 99 striker at an elite club averages about 50 goals and 20 assists. 100 goal contributions in a season is possible but very rare. A 70 striker at the same club scores a handful.
+ CHANGE: Minutes matter. A starter who is good enough plays about 33 to 36 games, not half a season on the bench, and a weak club no longer gives better numbers than an elite one.
+ CHANGE: Age curve. Teenagers score less than players in their prime, and the decline after 32 now reaches the numbers, not only the skill rating.
+ NEW: Individual awards are decided by one season ranking: goals, assists, rating, trophies and the level of the league. The season review shows your place in the Ballon d'Or race and the three names above you, all real players from your world.
+ FIX: Winning the Ballon d'Or twice in a row is possible again. There is no repeat-winner penalty, so four in a row works, like Messi from 2009 to 2012.
+ NEW: More awards: Ballon d'Or, The Best FIFA Men's Player, UEFA Men's Player of the Year, the continental Player of the Season, European Golden Shoe, league Golden Boot, Assist Leader, league Player of the Season, Kopa Trophy, Yashin Trophy, Golden Glove, Team of the Season and the Puskás Award. Defenders and goalkeepers are scored on their own terms.
+ CHANGE: Football career now loads futbol-squads.js. Turn the pack off and the old 22-word squad generator comes back.


Update log
YOURLIFE — UPDATE LOG
NaBlooLife · December 14, 2026

New hair, a bigger school life and a few fixes.

+ NEW: Six new hairstyles for girls in the barber. They sit at the end of the list as New Hair 1 to New Hair 6, so your old favourites keep their place.
+ NEW: School Calendar — every year of school now has its own events: Opening Ceremony, Awards Ceremony, Science & Arts Exhibition, School Sports Day, Homecoming (1980 and later), the Inter-School Championship and the Annual School Rankings. Each event happens once a year and gives you something to do.
+ NEW: Prefects & Duties — apply in High School with 55 Academic and 55 Discipline. If you get in, you take four duties a year that raise your Leadership and Discipline and pay a small reward.
+ NEW: Social Life — School Dance, School Trip, House Party (1990 and later) and the Online School Festival (2020 and later). They raise your popularity, cost money and can make you a rival. The screen also shows your social circle, built from your six school reputations.
+ NEW: School Paper — write articles, do interviews, become editor-in-chief after two articles, and make the yearbook. The paper changes with the times: print, desktop, digital, online.
+ NEW: School Rankings — a table of every school you have been to, sorted by average reputation, saved between lives.
+ NEW: Fifteen real trophies — the school awards now have their own art: Student of the Year, Graduation Awards, Academic Excellence, Honor Roll, Academic Medal, Best Classmate, Best Reader, Most Improved Student, Perfect Attendance, Outstanding Effort, Best Performance, Leadership Award, Inspirational Student, Sportsmanship Award and Science Fair Winner. You win them against your classmates every year at the Awards Ceremony and collect them in a Trophy Case, newest first, with the year and the name of the school.
+ NEW: Class Representative — primary and middle school students (age 9 and up) can now run for class rep. The student council is still High School only.
+ CHANGE: Face images are now grouped by part and stage, so the game loads fewer files at once.
+ CHANGE: All the illness tables live in one file now. Same illnesses, same medicine, easier to keep in order.
+ FIX: Followers and monetization money could vanish for a whole year. One bad social account stopped the yearly social update; it now skips the bad account and pays you the rest.
+ FIX: An old save could break Age Up. Saves are now checked before they load, so a missing list no longer stops the year.

A LOT MORE UNDER THE HOOD, CHECK IT INGAME MY BABYS


Update log
YOURLIFE — UPDATE LOG
NaBlooLife · December 14, 2026 (2)

A childhood that can change.

+ NEW: Child Protective Services — a report can come from your teacher, a neighbour, a doctor, a school counsellor or the police. A caseworker visits, looks at your home and your school work, and talks to you alone. You can answer honestly or protect your parents, and the outcome changes: no action, family support with money for bills, ongoing monitoring, a temporary placement or a protective removal.
+ NEW: Kinship care — when you cannot stay at home, the agency looks at your family first: grandparents, aunts, uncles, adult brothers and sisters, cousins. Good relationships and a younger guardian help; age and distance count against them. Siblings usually go with you.
+ NEW: Foster families — each one has its own children, space, money, warmth and rules, and each one changes how you grow up. A warm home raises your happiness and grades; a cold one wears you down. Foster families that take one child are remembered between lives.
+ NEW: Children's homes — when no family fit is found, you go to a residential home with shared bedrooms and a fixed routine. It is a last choice, not the default.
+ NEW: Visits and brothers and sisters — you see your parents with a caseworker watching, and you see siblings placed in another home. Enough visits and a sibling can move in with you.
+ NEW: Reunification — a parent who finishes treatment or gets out of prison and finds stable housing can get you back. The case closes and you go home.
+ NEW: Adoption — after two good years with a foster family they may ask to adopt you. Say yes and they become your legal parents; your birth family stays in your case file forever.
+ NEW: Aging out — at 18 the system lets go. Depending on your grades, your former foster family and the year, you get money, education support and help with a first place to live.
+ NEW: Your home and your school can change. If you move to another district you change school, but your grades and records go with you, and your old schools stay in the file.
+ NEW: A case file for your life — Family > Home & Case File shows your home, your guardian, the open case, your placements, your brothers and sisters, your birth family and a dated record of everything that happened.
+ NEW: The agency has a different name by country — Department of Children and Family Services in the US, Social Services in the UK, Jugendamt in Germany, Oranga Tamariki in New Zealand and more — and in the 1970s it is the Children's Aid Society, with almost no programmes to help you leave care.
+ NEW: Classmates in care too — NPC students can move in with a grandma, go to a foster family, come back or get adopted. The town keeps moving with or without you.

A LOT MORE UNDER THE HOOD, CHECK IT INGAME MY BABYS
+ NEW: Shared career layout (`career-card-ui.js`) with one summary card on top and rows grouped under section titles. Used by Game Dev, Celebrity World, Production Company and Streaming; the Back rows are gone (use the top arrow).
+ CHANGE: Game Dev hub shows a studio card (facility, fans, games, Tech and the next facility) with Work, Studio, Business and Your Games sections. Studio Profile has a dark-theme name input and an icon grid. Rival Studios text is now "See who you're up against". New studios no longer default to "Indie Games".
+ CHANGE: Celebrity World hub has a Public image card with Fame, Sentiment and Respect bars, the Front page with two headlines at the top, and You, Drama and Industry sections. "Real stars" no longer shows developer notes.
+ CHANGE: Production Company hub has the Company Overview card on top and Projects and Company sections.
+ CHANGE: Streaming hub shows total followers, subscribers and earnings, and each platform keeps followers and earnings in one card. Go Live is a large highlighted button (purple on Twitch, green on Kick) and ad-rate text only names the platforms available in that year.
+ FIX: Start a Comeback in Boxing now returns to the boxing hub after the career turns back on.
+ FIX: A new life in place now clears the old bank account fields.
+ NEW: Streaming Go Live now asks for a duration (1, 2, 4 or 8 hours) and a tone (Chill, Hype, Educational or Rage). The tone changes viewers, followers, subscribers and event risk. Each stream triggers an in-stream event with 2 or 3 decisions (raid, viral clip, sponsor, mic issue, trolls, game crash, big tip, viewer question); the choice changes views, followers, subscribers, revenue or tips. The tone and event result show on the Stream Complete card and in the channel history. `streaming_events_test.js`: STREAMING_EVENTS TODO OK.
+ FIX: Broken emoji icons in content packs. Replaced missing emoji files with existing ones in streaming, Celebrity World, Production Company, Game Dev, Parole, Royalty Expansion, Indie Music, Politician, Futbol, Drift, Arms Events, Gang Turf, Land Development, Magic Mode, Zoo, Hotel Empire, Restaurant, Astronaut UI, Crime Update packs, Laundering, Smart UI, Body Genes and Game Features v2. The Career Card UI registry icon now exists. Back rows in production, parole, royalty and music use an inline arrow image. `icons_audit_test.js`: ICONS_AUDIT TODO OK (0 missing).
+ CHANGE: Job relocation now applies only to some professions and sectors. Corporate, Airline, Engineering Firm, Bank, Law Firm, University, Hospital, media and fashion studios can transfer staff; officers and titles like engineer, pilot, doctor, professor, actor, model, designer and trucker can also be moved. Local, entry-level, part-time and freelance jobs (cashier, waiter, barista, janitor, etc.) stay in town and show why. The yearly relocation offer only appears for eligible jobs, and the per-year limit is fixed.
+ CHANGE: Job relocation now looks and works like an event. The move offer opens as a normal event card with a title, the job and sector, the new location, the reason and two choices: Accept the Move or Decline, plus the Surprise me option. Accepting moves you and lowers family relationships; declining can cost the job or a promotion. The yearly offer also pops up as a normal event. Local jobs show a notice that no relocation is needed. `family_life_relationships_test.js`: FAMILY_LIFE_REL TODO OK.
+ NEW: Weapon Attachments system. Sheets copied to `weapon-sheets/` (AK, AR, Glocks, pistols, Glock sights, AK/AR/Glock/custom Glock mags, optics). `scripts/tools/weapon-attachments/extract_sheets.py` cuts every grid cell, removes the green (and magenta for Sights) background without halo and saves one transparent PNG per item, named by looking at the image (orders in `weapon-sheets/sheets.json`). `build_weapons_json.py` builds `weapons.json` (120 weapons, 69 attachments) with anchors (mag, stock, optic), accepted types and `segura`/`motivo`; `weapons-data.js` mirrors it for the game. `unsorted/weapon-attachments.js` places attachments by matching anchors, filters only compatible ones, draws pistol mags on the front layer over the basepad and exposes `FL_WEAPON_ATTACH`. New content pack Weapon Attachments (Activities) shows a workbench using the same renderer. `anchor-check.html` lists all assembled weapons (unsafe first, filterable), lets you drag/scale attachments, save the JSON and mark weapons as safe. Assembled review sheets in `weapon-sheets/_assembled/`. 38 safe, 82 unsafe, 0 missing. `icons_audit_test.js` OK.
+ CHANGE: Weapon names and PNG files now use the real weapon names (AKM, AKS-74U, AK-74M, AK-105, M4A1, M4A1 URG-I, MK18, HK416, Glock 17, Glock 19 Gen 4, Beretta 92FS, Colt Rail Gun, S&W M&P9 and others). The old generic ids and names (ak74-classic, ar15-mlok, ak-tactical, m4-two-tone, sw-mp9, etc.) were replaced by their real model designations in `weapons.json`, `weapons-data.js`, the PNG files in `unsorted/guns/` and `sheets.json`; the mapping is in `weapon-sheets/real-names.json` and `rename_real_names.py` applies it. 112 safe, 8 unsafe (cargador dibujado en el sprite o anclaje dudoso), 0 missing; assembled images and review sheets regenerated.
+ CHANGE: Each magazine and sight now has its own separate placement in `weapons.json`: `weapons[arma].placements[attachment] = {x, y, size:[w,h], scale}` (position, size and scale independent per weapon and attachment, 2256 entries). `anchor-check.html` drag and scale sliders edit that entry; the renderer, the game workbench and the assembled previews read it. `build_weapons_json.py` keeps your edits when it rebuilds.
+ CHANGE: Saiga weapons (`saiga-mk`, `saiga-12`, `saiga-5-45`) no longer accept drum magazines (`exclude` list in `weapons.json`; renderer filters them out in `compatible`/`resolve`).
+ CHANGE: Magazine layering fixed: ALL magazines (AK, AR, Glocks, pistols, drums) use layer `back` and are drawn BEHIND the gun sprite; the renderer also forces `kind === "mag"` to `back`, so the grip/magwell hides the top of the mag. Sights stay in front.
+ CHANGE: Default magazine placements recalculated from each gun silhouette so the top of the mag tucks inside the grip/magwell (no gap) and extended mags/drums protrude below the grip. Hand-adjusted placements and scales are preserved (only values equal to the old default formula are recomputed); build prints gap/leak report (currently 0 gaps, 0 leaks across 1680 mag placements).
+ CHANGE: `anchor-check.html` now saves marks (segura/motivo) and placement/scale edits in localStorage, restores them on reload, includes them in "Guardar JSON", updates cards in place when marking (no full rebuild/jump), and has "Borrar cambios locales"; `build_weapons_json.py` respects a saved user mark instead of forcing non-safe again, and adds reset button restoring the shipped placement.
+ CHANGE: All AK-family weapons now share the Zastava M70 magazine placement: AK 20-round mags scale 0.46, 30-round mags scale 0.50, 40-round mags scale 0.54 and drums 0.34, positioned at the same offset from the weapon's mag anchor (near x 81.5, y 31 on standard AK sprites). `build_weapons_json.py` applies this template to every AK with magazine placements; other families keep their own placements. `anchor-check.html` now uses localStorage key `fl-weapon-anchor-edits-v2` and migrates old v1 data (keeps safe marks and non-AK placements, drops old AK placements so the new positions show).
+ CHANGE: Armalite AR-10 now uses the high-resolution `armalite-ar-10.webp` sprite (without the drawn magazine) and its own 12 AR-10 magazines from `mags para armalite-ar-10.webp` (20/25/30-round in metal, polymer, FDE and smoke, layer back). `armalite-ar-10` accepts only type `ar10`; other AR weapons keep using the `ar556` AR-15 magazines.
+ CHANGE: All AR weapons now share fixed placements for the AR-15 20/30/40-round magazines and drums and for the 9 optics: drum x113 y54 (73×112 at 0.45), 40 x124 y55 (0.49), 30 x125 y54 (0.47), 20 x128 y63 (0.45), red-dot x84 y-12 (0.32), ACOG 4x x75 y-16 (0.26), 4x rail x71 y-14 (0.25), Holo 512 x85 y-12 (0.22), Holo XPS x75 y-9 (0.22), DMR x63 y-11 (0.25), LPVO x54 y-9 (0.35), scope 3-9x40 x60 y-3 (0.35), scope 6-24x50 x63 y-8 (0.35). Sizes follow each sprite × scale (variants differ by 1–5 px). AR-10 magazines keep their own placement. `anchor-check.html` storage key now v3 and drops old AK/AR placement overrides.
+ CHANGE: Weapon attachments now apply the placements saved in `NO TOCAR - ASSETS/weapons (6).json`: the 545 moved placements (mags, optics, grips, switches, Glock mags, AK drums) stay exact and the rest of the matching attachments copy the median anchor shift and scale factor of that weapon, or the global median per attachment type/subtype when the weapon had no moved pieces. New `weapon-sheets/placement-references.json` stores the moved placements and the local/global medians; `build_weapons_json.py` applies them over the default placements on every build. AR optics move up/right, AR front grips shift 56 px, AR back grips scale 1.08, Glock mags around 2x, Glock switches shift left and 1.21x, AK drums move up 12.8 px. Data version v5.
+ CHANGE: Boxing fight redesigned for phone: the opponent now telegraphs every punch with a red warning bar and windup (0.46-0.95 s) before throwing, waits 1.7-3 s between attacks (was 0.4-0.8 s), and steps in/out with footwork instead of standing still. Fight UI uses a full-width phone layout with big touch buttons, hold-to-move in/out, dodge buttons, immediate pointerdown response, knockback/step/hit animations, and a combo counter. The pack version is v5.

+ NEW: Weapon Attachments Ghost shop, rebuilt gun dealers and customizer (`mod/content-packs/weapon-attachments.js?v=11`). All 4,029 placements now match `weapons (6).json` with the 318 later overrides from `weapons-moved.json`, and the renderer uses each saved placement x/y/scale and size. The separate full-screen customizer overlay was removed: My Arsenal rows and gun detail header/info show the new `weapons.json` PNG and name, the detail preview is transparent, and tapping Optic, Magazine, Switch, Backgrip or Front Grip opens a screen inside the main UI that lists only owned compatible parts to equip or remove. Lil Ray sells the 12 new Glocks; Gun Store sells the 12 new Glocks and 12 new pistols; Mr. Ortiz sells the 48 new AKs; Viper sells the 48 new ARs. All use the new `weapons.json` PNGs and names and no longer show old guns, magazines, attachments or Ready-Made kits; attachments are sold only by Ghost. Every attachment in `weapons.json`/`weapons-data.js` (129) is sold by Ghost (Gun Dealers > Ghost) with its PNG, price, power bonus and compatible-gun note, grouped by kind; Ghost's old arms.js magazines/parts rows are removed so only the new catalog shows; buying uses the normal confirmation card. The Attachment Shop row/tab was removed. Each gun detail (My Arsenal) shows only the slots that weapon accepts (Glock: Optic, Magazine, Switch; AR: Optic, Backgrip, Front Grip, Magazine; AK/pistols: Magazine), with PNG rows, live power total, assembled-gun canvas preview, and Review & Customize. The customizer only installs owned parts (Equip/Remove; unowned parts say they are sold by Ghost). Every equipped part adds power; `FL_ARMS.power()`, `carried()` and `stats()` include the bonus so carried guns hit harder in gang/crime events. Old duplicate attachment/magazine rows on mapped guns are hidden. No change to `arms.js`.
+ CHANGE: Weapon placements updated from `NO TOCAR - ASSETS/weapons-moved.json`: `weapon-sheets/placement-references.json` now stores the 318 moved placements from 102 weapons plus fresh local and global medians; `weapons.json` and `weapons-data.js` were updated (309 placements changed across 102 weapons, moved placements exact). Renderer workbench now loads renderer v6/data v6.
+ CHANGE: Fighter career removed from Special Careers and from `game.html` (`fighter.js` no longer loaded); `scripts/core/03-jobs-and-hiring.js?v=7` drops the Fighter entry. Boxing is now inside Combat Sports (`combat-sports.js?v=9`): the sport picker has Boxing (opens the playable Boxing career), has no MMA/Fighter option, and an active boxer opens the Boxing hub from the Combat Sports row. `boxing-career.js?v=7` no longer injects a separate Boxing row or waits for `window.FIGHTER`.
+ TESTS: `weapon_attachments_shop_test.js`: WEAPON_ATTACHMENTS_SHOP OK (129 PNGs, prices, bonuses, buying, equip rules, Glock/AR/AK slots, gun-detail injection, shop overlay, unsupported gun); `weapon_attachments_test.js`: WEAPON_ATTACHMENTS TODO OK; `combat_sports_test.js`: combat sports: OK; `boxing_test.js`: BOXING TODO OK; full jsdom boot check with real `FL_ARMS`: power 0.06 -> 0.13 after equipping a switch, 129 shop cards. Not viewed in a real browser or phone.

+ NEW: Twelve custom AR-15 magazines added from `NO TOCAR - ASSETS/ar15 mags.webp` (`weapon-sheets/ar15 mags.webp`, magenta grid 4×3 cut to `unsorted/guns/attachments/ar-mags/`): Crusader, Floral, Military and Leather, each in standard, Ranger and Compact versions (`ar-mag-30-*`). All 12 are AR-556 back-layer magazines sold by Ghost and equip on every AR-15-family weapon. Their placements follow the normal `ar-mag-30-metal` placement of each of the 45 AR weapons, using the new `weapons-moved.json` (bcm-recce-16) as reference: the six tuned mags apply the same x/y offset and size/scale proportion relative to the normal 30-round mag on every weapon, and the other six copy the normal 30-round mag placement; `build_weapons_json.py` keeps that rule on rebuild. Catalog is now 141 attachments; `weapons-data.js` bumped to v12 and content pack to v12. Tests: `weapon_attachments_test.js` and `weapon_attachments_shop_test.js` OK. Not viewed in a real browser or phone.

+ NEW: Military Career upgrade for special forces (`military-career.js?v=3`). Some missions of every one of the 25 elite units now include timed quick reaction events: a sudden situation appears with options, you have 8 seconds to react, and the result can be success, an injury, or death; freezing can also kill you. Missions with quick events are marked on the Operations Board and the aftermath lists them. Joining an elite unit now gives a service weapon (M4A1 or HK416 for tier-one units) with normal attachments (red dot, back grip, front grip and 30-round magazine), marked as owned and selected in the mission loadout. Tests: `military_career_test.js` and `military_career_ui_test.js` OK. Not viewed in a real browser or phone.

+ FIX: Weapon attachment fit review across all 120 weapons and 141 attachments. Rendered contact sheets in headless Chromium (Playwright, limited to the review) and ran a pixel-contact check of all 4,029 placements: every magazine (2,751), optic (522), back grip (576), front grip (576) and Glock switch (144) now touches its weapon (0 floating pieces). All 12 Glocks and all 12 pistols use the same automatic placement for magazines, sights and switches (no more oversized drums, sights or ~2x magazines); every new AK drum uses the same 0.5 scale and mouth on every AK (the AK-101 polymer drum no longer floats, AK-19 20-round polymer mag back to normal scale); 20-round AR mags on M4A1 URG-I and SIG516 follow the same offset as their 30-round mag (no gap); black front grip on M16A3 and FN-15 sits on the handguard like the other grips. `build_weapons_json.py` adds `normalize_placements` for these rules. Bump: `weapons-data.js?v=13`, weapon-attachments pack v13, `content-packs.js?v=204`, `anchor-check.html` data v13. Tests: `weapon_attachments_test.js` and `weapon_attachments_shop_test.js` OK (new fit regression checks included). Not viewed in the real game UI or on a phone.

+ CHANGE: Glock magazine redo (pilot on `glock-17`). The 24 Glock 17 magazine placements were rebuilt from scratch with uniform scale (no stretching or squashing), no rotation, and the magazine behind the gun with its top hidden inside the grip: short and standard magazines show only the baseplate flush with the grip base, extended magazines hang lower (about 55% of grip height, scale ~0.90), drum magazines hang complete with the neck hidden and without covering the trigger guard, and the 12 special skins (gold damascus, chrome, black damascus, red dragon, blue flames, galaxy, snakeskin, skulls, dominican, dollar bills, cyberpunk, white diamond) now use a long visible stick/Vector-style body (about 54% of grip height below the grip) so the skin art shows. Only `glock-17` was changed; the other 11 Glock models keep the old placements until approval. Preview sheets: `weapon-fit-preview/glock-17-mags-redo.png`, `-zoom.png`, `.html` (real renderer, headless Chromium). No gun or magazine PNG was changed. Tests: `weapon_attachments_test.js` still has 1 expected failure (old Glock scale check) until the change is applied to the other 11 Glocks. Not viewed in the real game UI or on a phone.
