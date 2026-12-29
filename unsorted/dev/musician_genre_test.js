// Musician solo audition: pick the music genre instead of getting a random one.
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
(async () => {
  const enabled = {}; for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  for (let i = 0; i < 300; i++) {
    await wait(150);
    if (ev(`typeof lifeLive !== 'undefined' && lifeLive && typeof state !== 'undefined' && !!state.lifeId && !!window.CONTENT_PACKS && window.CONTENT_PACKS.loaded().length >= 164`)) break;
  }
  await wait(600);
  const clear = () => ev(`document.querySelectorAll('.notice-wrap').forEach(n=>n.remove()); try{evWrap.classList.remove('open');}catch(e){} try{screen.classList.remove('open');}catch(e){} true`);
  clear();
  ev(`state.age = 25; state.dead = false; state.prison = null; state.money = 1000; state.job = null; state.music = null; state.stats.Looks = 100; state.stats.Happiness = 60; state.stats.Health = 80; state.mb = Object.assign({}, state.mb || {}, {voice: 100, instr: {}}); true`);
  ev(`openOccupation(); true`);
  await wait(400);
  ok(ev(`!!document.querySelector('[data-pack="musician"]')`), "Musician row exists in Occupation");
  ev(`document.querySelector('[data-pack="musician"]').click(); true`);
  await wait(250);
  ok(ev(`sTitle.textContent === 'MUSICIAN' && !!document.querySelector('[data-mu="solo"]')`), "Musician menu opens");
  ev(`document.querySelector('[data-mu="solo"]').click(); true`);
  await wait(200);
  ok(ev(`!!document.querySelector('#muGenre') && !!document.querySelector('#muRole') && !!document.querySelector('#muLabel')`), "Solo Artist audition card has role, genre and label selectors");
  ok(ev(`document.querySelectorAll('#muGenre option').length === 11 && [...document.querySelectorAll('#muGenre option')].some(o => o.textContent === 'Rock')`), "Genre selector lists all 11 music genres");
  // Pick Singer + Rock + first label, then force a successful audition.
  ev(`document.getElementById('muRole').value = '7'; document.getElementById('muGenre').value = '9'; document.getElementById('muLabel').value = '0'; window.__origRandom = Math.random; Math.random = () => 0.9; document.getElementById('muGo').click(); true`);
  await wait(350);
  ok(ev(`!!document.querySelector('.notice-wrap')`), "Audition result notice appears");
  ev(`document.querySelector('.notice-wrap').click(); true`);
  await wait(600);
  const cardTxt = ev(`((document.querySelector('#evWrap') || {}).textContent || '').replace(/\\s+/g, ' ')`);
  ok(/Record Contract/.test(cardTxt) && /Genre: Rock/.test(cardTxt), "Contract card shows the chosen genre (Rock), not a random one");
  ok(/Singer/.test(cardTxt), "Contract uses the chosen role");
  ev(`document.querySelector('#ev .jcw [data-c="0"]').click(); true`);
  await wait(400);
  ev(`Math.random = window.__origRandom; true`);
  ok(ev(`state.music && state.music.signed === true && state.music.genre === 'Rock' && state.music.role === 'Singer'`), "Signing keeps the chosen genre and role in state.music");
  ok(ev(`state.music.lastGenre === 'Rock'`), "Last chosen genre is remembered for the next audition");
  clear();
  console.log(fails ? "MUSICIAN_GENRE FAILS=" + fails : "MUSICIAN_GENRE TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
