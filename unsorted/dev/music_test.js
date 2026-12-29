// Phase 2 test: Music expansion in indie-music.js.
// Run from unsorted/: node dev/music_test.js
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function ready(g, ms = 30000) {
  const start = Date.now();
  while (Date.now() - start < ms) { if (g.ev("typeof lifeLive !== 'undefined' && lifeLive && typeof state !== 'undefined' && !!state.lifeId")) return true; await wait(150); }
  return false;
}
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  await ready(g, 30000);
  for (let i = 0; i < 250; i++) { await wait(150); if (ev("!!(window.FL_INDIE && window.FL_CREATIVE && CONTENT_PACKS.loaded().length >= 164)")) break; }
  await wait(650);
  ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); try{evWrap.classList.remove('open');}catch(e){} true");
  ok(ev("!!window.FL_INDIE"), "indie music pack loaded");
  ok(ev("FL_INDIE.STUDIOS.length === 5 && FL_INDIE.STUDIOS.map(s=>s.t).join('|') === 'BandLab|Soundtrap|FL Studio|Local studio|Top studio'"), "five studios: BandLab, Soundtrap, FL Studio, Local studio, Top studio");
  ok(ev("FL_INDIE.STUDIOS.every((s,i,a)=> i===0 || s.pay > a[i-1].pay) && FL_INDIE.STUDIOS.every((s,i,a)=> i===0 || s.bonus > a[i-1].bonus)"), "each studio has its own price and quality level");
  ok(ev("FL_INDIE.SAMPLES.length === 4 && FL_INDIE.SAMPLES[0] === '0:00–0:07'"), "sample fragments are available");
  ok(ev("Object.keys(FL_INDIE.PLATS).join('|') === 'spotify|apple|ytmusic|soundcloud' && FL_INDIE.PLATS.spotify.t === 'Spotify' && FL_INDIE.PLATS.apple.t === 'Apple Music' && FL_INDIE.PLATS.ytmusic.t === 'YouTube Music' && FL_INDIE.PLATS.soundcloud.t === 'SoundCloud'"), "platform stats for Spotify, Apple Music, YouTube Music and SoundCloud");
  ok(ev("FL_INDIE.YT_GENERAL.length === 5 && FL_INDIE.YT_HIPHOP.length === 10"), "YouTube shows: 5 general and 10 Drill / hip hop");
  ok(ev("FL_INDIE.YT_SHOWS.every(s => typeof s.fame === 'number' && s.pay > 0 && s.desc && (s.fameG >= 0) && (s.fol > 0)) && FL_INDIE.YT_HIPHOP.every(s => /drill/i.test(s.desc))"), "every YouTube show has fame requirement, genre and its own reward");
  ok(ev("FL_INDIE.isHipHop('drill') && FL_INDIE.isHipHop('hip hop') && FL_INDIE.isHipHop('trap') && !FL_INDIE.isHipHop('pop') && !FL_INDIE.isHipHop('rock')"), "Drill / hip hop genre gate works");
  ev("state.age = 24; state.dead = false; state.prison = null; state.money = 5000; state.art = state.art || {fame:0,fans:0}; state.creative = state.creative || {}; FL_CREATIVE.startCareer('indie', {name:'Test Artist', genre:'pop', skill:60, hype:5, catalog:[], deal:null, imprint:null, albums:0, tours:0, awards:0, ms:{}, drafts:[], merch:0}); true");
  ev("FL_INDIE.open(); true");
  await wait(750);
  console.log("DBG hub", ev("({title:sTitle.textContent,hasMix:!!document.getElementById('iMix'),hasPerf:!!document.getElementById('iPerf'),hasRisk:!!document.getElementById('iRisk'),hasNot:!!document.getElementById('iNot'),open:screen.classList.contains('open'),ev:evWrap?evWrap.classList.contains('open'):null,txt:sList.textContent.slice(0,200)})"));
  ok(ev("sTitle.textContent.toUpperCase() === 'INDIE ARTIST' && !!document.getElementById('iMix') && !!document.getElementById('iPerf') && !document.getElementById('iRisk') && !!document.getElementById('iNot')"), "hub has Mixtape and YouTube Perform, removes Risky Moves menu and shows Risk Watch");
  // write flow studios + sample selection
  ev("FL_INDIE.writeFlow(); true");
  await wait(650);
  const wtxt = ev("document.querySelector('#evWrap').textContent");
  ok(/BandLab/.test(wtxt) && /Soundtrap/.test(wtxt) && /FL Studio/.test(wtxt) && /Local studio/.test(wtxt) && /Top studio/.test(wtxt), "Write & Record offers all 5 studios");
  ev("FL_INDIE.fightDummy = true; document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); try{evWrap.classList.remove('open');}catch(e){} true");
  // mixtape
  ev("FL_INDIE.mixtapeFlow(); true");
  await wait(650);
  const mtxt = ev("document.querySelector('#evWrap').textContent");
  ok(/Mixtape/.test(mtxt) && /50%/.test(mtxt) && /25/.test(mtxt.replace(/,/g,'')), "mixtape is low cost with visible rough-production risk");
  ev("try{evWrap.classList.remove('open');}catch(e){} true");
  // produce a draft with sample via direct flow helper not easy; chooseSample UI
  ev("FL_INDIE.chooseSample(function(s){ window.__sampled = s; }); true");
  await wait(650);
  const stxt = ev("document.querySelector('#evWrap').textContent");
  ok(/0:00/.test(stxt) && /0:08/.test(stxt) && /0:16/.test(stxt) && /0:25/.test(stxt) && /No sample/.test(stxt), "sample selector shows fragments and no-sample option");
  ev("try{evWrap.classList.remove('open');}catch(e){} true");
  // song platform stats
  ev("window.__c = FL_CREATIVE.C(); window.__o = FL_INDIE.state(); __o.catalog = [{id:1,title:'Hit',q:80,genre:'pop',y:state.age-1,out:true,streams:0,plat:'stream'}]; __o.drafts=[]; __o.risky=[]; __o.lastRiskAge=state.age; true");
  ev("Math.random = function(){return 0.99;}; state.money = 0; FL_CREATIVE.CAREERS.indie.yearly(__o, __c); true");
  const st = ev("({pl: __o.catalog[0].platforms, rev: __o.catalog[0].totalRev, streams: __o.catalog[0].streams, rate: __o.catalog[0].rating, chart: __o.catalog[0].chartPos, money: state.money})");
  ok(st.streams > 0 && st.rev > 0 && st.pl && st.pl.spotify.plays > 0 && st.pl.apple.plays > 0 && st.pl.ytmusic.plays > 0 && st.pl.soundcloud.plays > 0, "yearly plays and earnings are split across the 4 platforms");
  const sumPlays = Object.values(st.pl).reduce((n, p) => n + p.plays, 0);
  ok(sumPlays === st.streams, "platform plays add up to total streams");
  ok(st.rate >= 1 && st.rate <= 5 && st.chart === 1, "song gets a rating and chart position");
  ok(st.money > 0, "platform revenue pays the artist");
  // catalog + detail UI
  ev("FL_INDIE.catalog(); true");
  await wait(650);
  console.log("DBG cat", ev("({title:sTitle.textContent,txt:sList.textContent.slice(0,300),open:screen.classList.contains('open')})"));
  ok(ev("sTitle.textContent.toUpperCase() === 'CATALOG' && sList.textContent.includes('$') && /#1/.test(sList.textContent)"), "catalog shows earnings and chart position");
  ev("FL_INDIE.songDetail(1); true");
  await wait(650);
  console.log("DBG det", ev("({title:sTitle.textContent,txt:sList.textContent.slice(0,300)})"));
  ok(ev("sTitle.textContent.toUpperCase() === 'SONG STATS' && /Spotify/.test(sList.textContent) && /Apple Music/.test(sList.textContent) && /YouTube Music/.test(sList.textContent) && /SoundCloud/.test(sList.textContent)"), "song detail shows stats and money for each platform");
  // perform shows
  ev("__o.genre='pop'; __c.fame=60; document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); FL_INDIE.perform(); true");
  await wait(650);
  const pinfo = ev("({ txt: sList.textContent, dis: document.querySelectorAll('#sList .row.dis').length, ids: [...document.querySelectorAll('#sList .row')].map(r=>r.id).filter(x=>x.startsWith('yt_')) })");
  ok(pinfo.ids.length === 15 && /General shows/.test(pinfo.txt) && /Drill/.test(pinfo.txt) && /hip hop shows/.test(pinfo.txt), "Perform screen lists 5 general and 10 drill/hip hop shows");
  ok(pinfo.dis >= 10, "pop artist cannot pick Drill / hip hop shows");
  ev("__o.genre='drill'; __o.ytShows={}; __c.fame=10; FL_INDIE.perform(); true");
  await wait(650);
  ok(ev("!document.getElementById('yt_block').classList.contains('dis') && document.getElementById('yt_mahogany').classList.contains('dis')"), "drill artist sees hip hop show unlocked, low-fame general show locked");
  ev("__c.fame=60; FL_INDIE.perform(); true");
  await wait(650);
  ok(ev("!document.getElementById('yt_mahogany').classList.contains('dis') && !document.getElementById('yt_block').classList.contains('dis')"), "high-fame drill artist can pick both general and drill shows");
  ev("__o.yr.age = state.age - 1; __o.yr.acts = 0; document.getElementById('yt_block').click(); true");
  await wait(750);
  ok(ev("!!__o.ytShows.block && /Fame/.test(document.querySelector('#evWrap').textContent) && /Followers/.test(document.querySelector('#evWrap').textContent)"), "performing a YouTube show grants its rewards");
  ev("try{evWrap.classList.remove('open');}catch(e){} document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
  // risk events
  ev("screen.classList.remove('open'); try{evWrap.classList.remove('open');}catch(e){} document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
  await wait(700);
  for (const k of ["beef", "leak", "sampleLawsuit", "arrest", "viral", "scandal"]) {
    ev("FL_INDIE.riskEvent('" + k + "'); true");
    await wait(1500);
    console.log("DBG risk", k, ev("({q:window.FL_POPUP_QUEUE_LEN||0,ev:evWrap.classList.contains('open'),scr:screen.classList.contains('open'),txt:(document.querySelector('#evWrap')||{textContent:''}).textContent.slice(0,160),btns:document.querySelectorAll('#evWrap [data-c], #evWrap button').length})"));
    const hasChoices = ev("document.querySelectorAll('#evWrap [data-c], #evWrap .jc-choice').length >= 2 || /How do you respond|What now|Settle or fight|How do you handle|what you do next|Apologize|Deny/.test(document.querySelector('#evWrap').textContent)");
    ok(hasChoices, "risk event '" + k + "' appears and asks the player how to respond");
    ev("try{evWrap.classList.remove('open');}catch(e){} document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
    await wait(650);
  }
  console.log(fails ? `MUSIC FAILS: ${fails}` : "MUSIC TODO OK");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
