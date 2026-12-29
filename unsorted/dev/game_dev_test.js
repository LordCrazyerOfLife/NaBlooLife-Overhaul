// Game Dev Career: facilities, 160-tech tree, rival logos, new game flow and business offers.
const fs = require("fs");
const path = require("path");
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (ev(`!!(window.FL_GAMEDEV && window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 164)`)) break;
  }
  await wait(500);
  const clear = () => ev(`document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} try{jmWrap.classList.remove('open');}catch(e){} true`);
  clear();
  ev(`state.age = 25; state.dead = false; state.prison = null; state.money = 100000; state.cash = 0; state.stats.Health = 80; true`);

  // 1) Static data
  ok(ev(`FL_GAMEDEV.techs.length >= 150`), "Tech tree has 150+ technologies (" + ev(`FL_GAMEDEV.techs.length`) + ")");
  ok(ev(`FL_GAMEDEV.branches.length === 16 && FL_GAMEDEV.branches.every(b => b.techs.length === 10)`), "Tech tree has 16 branches of 10 tiers");
  ok(ev(`FL_GAMEDEV.techs.every(t => !t.prev || (t.cost > FL_GAMEDEV.techs.find(x => x.id === t.prev).cost && t.games > FL_GAMEDEV.techs.find(x => x.id === t.prev).games))`), "Every tech tier costs more money and needs more released games");
  ok(ev(`FL_GAMEDEV.rivals.length === 10 && FL_GAMEDEV.rivals.every(r => /gamedev\\/logo-/.test(r.logo))`), "Every rival studio has a logo path");
  const logos = ev(`FL_GAMEDEV.rivals.map(r => r.logo)`);
  const missing = logos.filter((l) => !fs.existsSync(path.resolve(__dirname, "..", l)));
  ok(missing.length === 0, "All rival logo files exist on disk" + (missing.length ? " (missing: " + missing.join(", ") + ")" : ""));
  ok(ev(`FL_GAMEDEV.facilities.length >= 6 && FL_GAMEDEV.facilities.every(f => f.img)`), "Facilities tiers use house/apartment images");
  const facMissing = ev(`FL_GAMEDEV.facilities.map(f => f.img)`).filter((p) => !fs.existsSync(path.resolve(__dirname, "..", p)));
  ok(facMissing.length === 0, "All facility images exist on disk" + (facMissing.length ? " (missing: " + facMissing.join(", ") + ")" : ""));
  ok(ev(`FL_GAMEDEV.genres.length === 16 && FL_GAMEDEV.genres.every(x => x.emoji)`), "All 16 genres have an emoji");
  const emojiMissing = ev(`FL_GAMEDEV.genres.map(g => 'emoji/' + g.emoji + '.png').concat(FL_GAMEDEV.platforms.map(p => 'emoji/' + p.emoji + '.png'))`).filter((p) => !fs.existsSync(path.resolve(__dirname, "..", p)));
  ok(emojiMissing.length === 0, "All genre and platform emojis exist" + (emojiMissing.length ? " (missing: " + emojiMissing.join(", ") + ")" : ""));
  const studioIconMissing = ev(`FL_GAMEDEV.studioIcons.map(x => 'emoji/' + x[0] + '.png')`).filter((p) => !fs.existsSync(path.resolve(__dirname, "..", p)));
  ok(studioIconMissing.length === 0 && ev(`FL_GAMEDEV.studioIcons.length >= 20`), "Studio icon choices exist as emoji files" + (studioIconMissing.length ? " (missing: " + studioIconMissing.join(", ") + ")" : ""));

  // 2) Start at parents' house
  ev(`FL_GAMEDEV.open(); true`);
  ok(ev(`sTitle.textContent === 'GAME DEV' && !!document.querySelector('[data-a="start"]')`), "Game Dev start screen opens");
  ev(`document.querySelector('[data-a="start"]').click(); true`);
  await wait(150);
  ok(ev(`state.gameDev.active && state.gameDev.facility === 0 && FL_GAMEDEV.facilities[0].name.includes('Parents')`), "Studio starts at the parents' house");
  ok(ev(`sList.innerHTML.includes('houses/') && sList.textContent.includes('Parents')`), "Studio hub shows the facility image and name");
  ok(ev(`!!document.querySelector('[data-a="facility"]') && !!document.querySelector('[data-a="research"]') && !!document.querySelector('[data-a="rivals"]') && !!document.querySelector('[data-a="offers"]') && !!document.querySelector('[data-a="profile"]')`), "Studio hub has facilities, research, rivals, offers and studio profile");
  // Studio name and icon
  ev(`document.querySelector('[data-a="profile"]').click(); true`);
  await wait(100);
  ok(ev(`sTitle.textContent === 'STUDIO PROFILE' && !!document.getElementById('gdName') && document.querySelectorAll('[data-icon]').length >= 20`), "Studio profile screen opens with a name input and emoji icons");
  ev(`var inp=document.getElementById('gdName'); inp.value='Nebula Works'; inp.dispatchEvent(new Event('input')); document.querySelector('[data-icon="1f680"]').click(); true`);
  await wait(80);
  ok(ev(`document.getElementById('gdProfilePreview').textContent === 'Nebula Works' && document.getElementById('gdProfileIcon').getAttribute('src').endsWith('1f680.png')`), "Typing a name and picking an icon updates the preview");
  ev(`document.querySelector('[data-a="save-profile"]').click(); true`);
  await wait(150);
  ok(ev(`state.gameDev.studio === 'Nebula Works' && state.gameDev.icon === '1f680'`), "Saving sets the studio name and icon");
  ok(ev(`!!document.querySelector('.notice-wrap') && /Studio Updated/.test(document.querySelector('.notice-wrap').textContent)`), "Studio profile change shows a notice");
  clear();
  ev(`FL_GAMEDEV.open(); true`);
  await wait(80);
  ok(ev(`!!document.querySelector('[data-a="profile"] img[src*="1f680.png"]') && /Nebula Works/.test(sList.textContent)`), "Studio hub shows the new name and icon");
  clear();

  // 3) Facilities: blocked without games, then upgrade
  ev(`document.querySelector('[data-a="facility"]').click(); true`);
  await wait(120);
  ok(ev(`sTitle.textContent === 'STUDIO FACILITIES' && document.querySelectorAll('[data-fac]').length >= 6 && document.querySelectorAll('[data-fac] img').length >= 6`), "Facilities screen lists all tiers with images");
  ev(`document.querySelector('[data-fac="1"]').click(); true`);
  await wait(150);
  ok(ev(`state.gameDev.facility === 0`), "Upgrade is blocked without the required released games");
  clear();
  ev(`state.gameDev.games.push({name:'Test', genre:'Action', platform:'PC', q:50, revenue:1000, year:24}); state.money = 100000; FL_GAMEDEV.open(); document.querySelector('[data-a="facility"]').click(); true`);
  await wait(120);
  ev(`document.querySelector('[data-fac="1"]').click(); true`);
  await wait(160);
  ok(ev(`state.gameDev.facility === 1 && state.money < 100000`), "Facility upgrade costs money and raises the tier");
  ok(ev(`!!document.querySelector('.notice-wrap')`), "Facility upgrade shows a notice");
  clear();
  ev(`state.gameDev.games = []; state.gameDev.facility = 0; state.money = 100000; FL_GAMEDEV.open(); true`);
  await wait(60);

  // 4) Tech tree: research tier 1, tier 2 locked by games, more games unlock it
  ev(`document.querySelector('[data-a="research"]').click(); true`);
  await wait(100);
  ok(ev(`sTitle.textContent === 'RESEARCH TECHNOLOGY' && document.querySelectorAll('[data-branch]').length === 16`), "Research screen lists 16 branches");
  ev(`document.querySelector('[data-branch="graphics"]').click(); true`);
  await wait(100);
  ok(ev(`/TECH TREE/.test(sTitle.textContent) && document.querySelectorAll('[data-tech]').length === 10`), "Branch shows its 10-tier tech tree");
  ok(ev(`document.querySelector('[data-tech="graphics-2"]').dataset.can === '0'`), "Tier 2 is locked before tier 1");
  ev(`document.querySelector('[data-tech="graphics-1"]').click(); true`);
  await wait(150);
  ok(ev(`state.gameDev.techs.includes('graphics-1') && state.gameDev.tech === 1 && state.gameDev.techs.length === 1`), "Researching tier 1 adds tech and deducts money");
  clear();
  ev(`FL_GAMEDEV.open(); document.querySelector('[data-a="research"]').click(); document.querySelector('[data-branch="graphics"]').click(); true`);
  await wait(100);
  ok(ev(`document.querySelector('[data-tech="graphics-2"]').dataset.can === '0'`), "Tier 2 still needs 1 released game");
  ev(`state.gameDev.games.push({name:'Test', genre:'Action', platform:'PC', q:50, revenue:1000, year:24}); FL_GAMEDEV.open(); document.querySelector('[data-a="research"]').click(); document.querySelector('[data-branch="graphics"]').click(); true`);
  await wait(100);
  ok(ev(`document.querySelector('[data-tech="graphics-2"]').dataset.can === '1'`), "Tier 2 unlocks after releasing a game");
  ev(`window.__m = state.money; document.querySelector('[data-tech="graphics-2"]').click(); true`);
  await wait(120);
  ok(ev(`state.gameDev.techs.includes('graphics-2') && state.money === window.__m - 3500 && state.gameDev.tech === 3`), "Researching tier 2 costs more and adds more tech");
  clear();
  ev(`state.gameDev.games = []; state.money = 100000; state.gameDev.techs = []; state.gameDev.tech = 0; state.gameDev.facility = 1; FL_GAMEDEV.open(); true`);
  await wait(60);

  // 5) Rivals with logos
  ev(`document.querySelector('[data-a="rivals"]').click(); true`);
  await wait(100);
  ok(ev(`sTitle.textContent === 'RIVAL STUDIOS' && document.querySelectorAll('img[src*="gamedev/logo-"]').length === 10`), "Rival screen shows the real logo image for all 10 studios");
  clear();
  ev(`FL_GAMEDEV.open(); true`);
  await wait(60);

  // 6) New game flow: platform, budget slider, menu, genre, team, promote, hype, style, launch
  ev(`state.money = 100000; FL_GAMEDEV.open(); document.querySelector('[data-a="new"]').click(); true`);
  await wait(100);
  ok(ev(`sTitle.textContent === 'NEW GAME · PLATFORM' && document.querySelectorAll('[data-plat]').length === 3`), "Develop a Game opens the platform choice (Console, PC, Phone)");
  ok(ev(`document.querySelectorAll('[data-plat] img').length === 3 && ['1f3ae.png','1f4bb.png','1f4f1.png'].every(e => [...document.querySelectorAll('[data-plat] img')].some(i => (i.getAttribute('src') || '').endsWith(e)))`), "Platform options show emojis");
  ev(`document.querySelector('[data-plat="phone"]').click(); true`);
  await wait(100);
  ok(ev(`sTitle.textContent === 'NEW GAME · BUDGET' && !!document.getElementById('gdBudget')`), "Platform choice opens the budget slider");
  ok(ev(`document.getElementById('gdBudget').type === 'range' && document.getElementById('gdBudget').min === '0' && document.getElementById('gdBudget').max === '100000'`), "Budget slider goes from 0 to all your money");
  ev(`var r=document.getElementById('gdBudget'); r.value='25000'; r.dispatchEvent(new Event('input')); true`);
  ok(ev(`state.gameDev.project.budget === 25000 && document.getElementById('gdBudgetOut').textContent.includes('25')`), "Budget slider updates the budget value");
  // Quality: high budget is better than an empty budget with the same random roll.
  ev(`window.__origRandom = Math.random; Math.random = () => 0.5; window.__qLo = FL_GAMEDEV.quality(state.gameDev, {platform:'pc', budget:0, team:[]}); window.__qHi = FL_GAMEDEV.quality(state.gameDev, {platform:'pc', budget:80000, team:[]}); Math.random = window.__origRandom; true`);
  ok(ev(`window.__qHi > window.__qLo`), "Higher budget improves game quality (" + ev(`window.__qLo + ' -> ' + window.__qHi`) + ")");
  ev(`document.querySelector('[data-a="budget-ok"]').click(); true`);
  await wait(100);
  ok(ev(`sTitle.textContent === 'NEW GAME · PROJECT' && !!document.querySelector('[data-a="genre"]') && !!document.querySelector('[data-a="team"]') && !!document.querySelector('[data-a="promote"]') && !!document.querySelector('[data-a="hype"]') && !!document.querySelector('[data-a="style"]')`), "Project menu has genre, employees, promote, hype and style");
  ev(`document.querySelector('[data-a="genre"]').click(); true`);
  await wait(100);
  ok(ev(`document.querySelectorAll('[data-genre]').length === 16 && document.querySelectorAll('[data-genre] img').length === 16`), "Genre screen lists 16 genres with emojis");
  ev(`document.querySelector('[data-genre="horror"]').click(); true`);
  await wait(100);
  ok(ev(`state.gameDev.project.genre === 'Horror'`), "Picking a genre saves it to the project");
  // Employees
  ev(`state.gameDev.employees = [{name:'Alex', skill:3},{name:'Sam', skill:5}]; state.gameDev.project.team = [0, 1]; FL_GAMEDEV.open(); document.querySelector('[data-a="resume"]').click(); true`);
  await wait(100);
  ev(`document.querySelector('[data-a="team"]').click(); true`);
  await wait(100);
  ok(ev(`document.querySelectorAll('[data-emp]').length === 2`), "Assign Employees screen lists employees");
  ev(`document.querySelector('[data-emp="1"]').click(); true`);
  await wait(80);
  ok(ev(`state.gameDev.project.team.length === 1 && state.gameDev.project.team[0] === 0`), "Employee assignment toggles off");
  ev(`document.querySelector('[data-emp="1"]').click(); true`);
  await wait(80);
  ok(ev(`state.gameDev.project.team.length === 2`), "Employee assignment toggles on again");
  ev(`sBack.click(); true`);
  await wait(80);
  // Promote
  ev(`document.querySelector('[data-a="promote"]').click(); true`);
  await wait(80);
  ok(ev(`document.querySelectorAll('[data-promo]').length === 5`), "Promote screen lists marketing options");
  ev(`document.querySelector('[data-promo="2"]').click(); true`);
  await wait(80);
  ok(ev(`state.gameDev.project.promote === 2`), "Promotion tier is saved");
  // Hype
  ev(`document.querySelector('[data-a="hype"]').click(); true`);
  await wait(80);
  ok(ev(`document.querySelectorAll('[data-hype]').length === 4`), "Hype screen lists hype actions");
  ev(`document.querySelector('[data-hype="devlog"]').click(); true`);
  await wait(80);
  ok(ev(`state.gameDev.project.hype > 0 && state.gameDev.project.hypeFlags.includes('devlog')`), "Free hype action raises hype");
  ev(`window.__hm = state.money; document.querySelector('[data-hype="teaser"]').click(); true`);
  await wait(80);
  ok(ev(`state.gameDev.project.hypeFlags.includes('teaser') && state.money === window.__hm - 1500`), "Paid hype action costs money and adds hype");
  ev(`sBack.click(); true`);
  await wait(80);
  // Style
  ev(`document.querySelector('[data-a="style"]').click(); true`);
  await wait(80);
  ok(ev(`document.querySelectorAll('[data-style]').length === 3`), "Development style screen lists styles");
  ev(`document.querySelector('[data-style="0"]').click(); true`);
  await wait(80);
  // Launch: multi-year project
  ev(`window.__mBefore = state.money; window.__gBefore = state.gameDev.games.length; document.querySelector('[data-a="launch"]').click(); true`);
  await wait(200);
  ok(ev(`state.gameDev.project && state.gameDev.project.started && state.gameDev.games.length === window.__gBefore`), "Start Development begins a multi-year project");
  ok(ev(`state.gameDev.project.progress === 0 && state.gameDev.project.duration > 0.5`), "Project starts at 0% with a duration");
  ok(ev(`!!document.querySelector('.notice-wrap') && /Development Started/.test(document.querySelector('.notice-wrap').textContent)`), "Starting development shows a notice");
  clear();
  ev(`window.__years = 0; while (state.gameDev.project && window.__years < 20) { window.__years++; state.age += 1; FL_GAMEDEV.advanceDevelopment(state.gameDev, 1); } true`);
  await wait(100);
  ok(ev(`state.gameDev.games.length === window.__gBefore + 1 && state.gameDev.project === null`), "Project releases when its progress reaches 100%");
  ok(ev(`state.gameDev.games[state.gameDev.games.length-1].platform === 'Phone' && state.gameDev.games[state.gameDev.games.length-1].genre === 'Horror'`), "Released game keeps the chosen platform and genre");
  ok(ev(`state.gameDev.games[state.gameDev.games.length-1].revenue > 0 && state.money !== window.__mBefore`), "Released game earns revenue");
  ok(ev(`!!document.querySelector('.notice-wrap') && /Game Released/.test(document.querySelector('.notice-wrap').textContent)`), "Release shows a result notice");
  clear();
  ev(`FL_GAMEDEV.open(); true`);
  await wait(80);

  // 7) Business offers: buyout, investment, publishing
  ev(`state.gameDev.games.push({name:'G2', genre:'Action', platform:'PC', q:60, revenue:5000, year:25}); state.gameDev.fans = 1500; state.gameDev.lastOfferAge = state.age; state.money = 100000; FL_GAMEDEV.open(); document.querySelector('[data-a="offers"]').click(); true`);
  await wait(100);
  ok(ev(`sTitle.textContent === 'BUSINESS OFFERS' && !!document.querySelector('[data-a="ask-offer"]')`), "Business Offers screen opens");
  ok(ev(`FL_GAMEDEV.valuation(state.gameDev) > 0`), "Studio has a valuation");
  // Buyout offer
  ev(`FL_GAMEDEV.acquisitionOffer(true); true`);
  await wait(600);
  ok(ev(`!!document.querySelector('#ev .jcw') && /wants to buy/.test(document.querySelector('#ev .jcw').textContent)`), "Acquisition event card appears");
  ok(ev(`!!document.querySelector('#ev .jcw img[src*="gamedev/logo-"]')`), "Acquisition card shows the buyer logo");
  ev(`window.__mOffer = state.money; document.querySelector('#ev .jcw [data-c="0"]').click(); true`);
  await wait(900);
  ok(ev(`!state.gameDev.active && state.gameDev.sold.length === 1 && state.money > window.__mOffer`), "Accepting the buyout sells the studio and pays the offer");
  clear();
  await wait(200);
  // Restart studio and test investment + publishing
  ev(`FL_GAMEDEV.open(); document.querySelector('[data-a="start"]').click(); state.gameDev.games = [{name:'G1',genre:'Action',platform:'PC',q:60,revenue:5000,year:25}]; state.gameDev.fans = 800; state.gameDev.lastOfferAge = state.age; state.money = 100000; FL_GAMEDEV.open(); true`);
  await wait(600);
  ev(`FL_GAMEDEV.investmentOffer(true); true`);
  await wait(200);
  ok(ev(`!!document.querySelector('#ev .jcw') && /wants a stake/.test(document.querySelector('#ev .jcw').textContent)`), "Investment event card appears");
  ev(`window.__mInv = state.money; document.querySelector('#ev .jcw [data-c="0"]').click(); true`);
  await wait(900);
  ok(ev(`state.gameDev.investor && state.money > window.__mInv`), "Accepting the investment adds money and creates the investor share");
  clear();
  await wait(300);
  ev(`FL_GAMEDEV.open(); true`);
  await wait(600);
  ev(`FL_GAMEDEV.publisherOffer(true); true`);
  await wait(200);
  ok(ev(`!!document.querySelector('#ev .jcw') && /wants to publish/.test(document.querySelector('#ev .jcw').textContent)`), "Publishing deal card appears");
  ev(`window.__mPub = state.money; document.querySelector('#ev .jcw [data-c="0"]').click(); true`);
  await wait(900);
  ok(ev(`state.gameDev.publisherDeal && state.money > window.__mPub`), "Accepting the publishing deal adds an advance and the next-game bonus");
  clear();

  console.log(fails ? "GAME_DEV FAILS=" + fails : "GAME_DEV TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
