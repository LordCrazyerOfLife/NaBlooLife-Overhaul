// Streaming Go Live test: duration + tone choice, in-stream event with decisions, effects applied.
// Run from unsorted/: node dev/streaming_events_test.js
const { boot, wait, allModIds } = require("./_audit_env");
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? "  ok   " : "  FAIL ") + m); };
async function ready(g, ms = 30000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (g.ev("typeof lifeLive !== 'undefined' && lifeLive && typeof state !== 'undefined' && !!state.lifeId")) return true;
    await wait(150);
  }
  return false;
}
(async () => {
  const enabled = {};
  for (const id of allModIds()) enabled[id] = true;
  const g = await boot({ modsEnabled: enabled, quiet: true });
  const { ev } = g;
  await ready(g, 30000);
  for (let i = 0; i < 250; i++) {
    await wait(150);
    if (ev("!!(window.FL_STREAM && window.CONTENT_PACKS && CONTENT_PACKS.loaded().length >= 163)")) break;
  }
  await wait(500);
  ok(ev("!!window.FL_STREAM"), "streaming pack loaded");
  ok(ev("!!FL_STREAM.TONES && Object.keys(FL_STREAM.TONES).length >= 3 && !!FL_STREAM.beginLive"), "tone choices and beginLive are exposed");
  ok(ev("!!FL_STREAM.STREAM_EVENTS && FL_STREAM.STREAM_EVENTS.length >= 6 && FL_STREAM.STREAM_EVENTS.every(e => e.choices && e.choices.length >= 2)"), "stream event list has 6+ events with 2+ decisions each");
  ok(ev("FL_STREAM.STREAM_EVENTS.every(e => e.icon && e.icon.indexOf('emoji/') === 0)"), "every stream event has an icon path");

  const clean = async () => {
    for (let i = 0; i < 14; i++) {
      const st = ev("({ q: window.FL_POPUP_QUEUE_LEN || 0, ev: evWrap.classList.contains('open'), notices: document.querySelectorAll('.notice-wrap').length, screen: screen.classList.contains('open'), jm: (typeof jmWrap !== 'undefined' && jmWrap.classList.contains('open')) })");
      if (st.notices) ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
      if (st.ev || st.screen || st.jm) {
        ev("screen.classList.remove('open'); try{evWrap.classList.remove('open');evWrap.classList.remove('ev-closing');}catch(e){} try{jmWrap.classList.remove('open');}catch(e){} try{document.querySelectorAll('.ll-fl').forEach(function(x){x.remove();});}catch(e){} true");
        await wait(550);
        continue;
      }
      if (st.q > 0) { await wait(300); continue; }
      await wait(220);
      const st2 = ev("({ q: window.FL_POPUP_QUEUE_LEN || 0, ev: evWrap.classList.contains('open'), notices: document.querySelectorAll('.notice-wrap').length })");
      if (st2.q === 0 && !st2.ev && !st2.notices) return true;
    }
  };
  const waitCard = async (re, ms = 3000) => {
    const start = Date.now();
    while (Date.now() - start < ms) {
      const hit = ev(`(() => { const w = document.querySelector('#evWrap'); return !!(w && w.classList.contains('open') && ${re}.test(w.textContent || '')); })()`);
      if (hit) return true;
      ev("document.querySelectorAll('.notice-wrap').forEach(function(n){n.remove();}); true");
      await wait(100);
    }
    return false;
  };
  const clickEv = async (re, ms = 3500) => {
    const start = Date.now();
    while (Date.now() - start < ms) {
      const hit = ev(`(() => { const btn = [...document.querySelectorAll('#evWrap [data-c], #evWrap button')].find(b => ${re}.test((b.textContent||'').trim())); if (!btn || btn.disabled) return false; btn.click(); return true; })()`);
      if (hit) { await wait(250); return true; }
      await wait(120);
    }
    return false;
  };
  const closeCards = async () => {
    for (let i = 0; i < 6; i++) {
      ev("try{evWrap.classList.remove('open');}catch(e){} true");
      await wait(80);
    }
  };

  await clean();

  // Create a Kick channel through the UI
  ev("state.age = 25; state.birthYear = 2000; state.dead = false; state.prison = null; state.stream = null; state.money = 0; state.first = 'Test'; true");
  ev("FL_STREAM.openPlatform('kick'); true");
  ok(await waitCard(/Create a Kick Channel/), "Kick channel creation card opens");
  await clickEv("/Create @handle/");
  await wait(300);
  await closeCards();
  ev("state.stream.channels.kick.followers = 5000; state.stream.channels.kick.subs = 400; state.stream.channels.kick.yr = { age: state.age, n: 0 }; state.money = 0; FL_STREAM.openPlatform('kick'); true");
  await wait(250);
  ok(ev("!!document.querySelector('[data-st=\"live\"]') && /Go Live/.test(sList.textContent)"), "platform hub has the Go Live row");
  ok(ev("window.FL_CAREER_UI && !!document.querySelector('.cax-card') && !!document.querySelector('.cax-live')"), "platform hub uses the summary card and the highlighted Go Live row");

  // Go Live: duration
  ev("document.querySelector('[data-st=\"live\"]').click(); true");
  ok(await waitCard(/Go Live · Duration/), "Go Live opens the duration choice");
  ok(ev("/Stream 1 hour/.test(document.querySelector('#evWrap').textContent) && /Stream 8 hours/.test(document.querySelector('#evWrap').textContent)"), "duration card lists 1 to 8 hour streams");
  await clickEv(/Stream 2 hours/);

  // Go Live: tone
  ok(await waitCard(/Go Live · 2 hours · Tone/), "picking a duration opens the tone choice");
  ok(ev("['Chill','Hype','Educational','Rage'].every(t => document.querySelector('#evWrap').textContent.includes(t))"), "tone card lists Chill, Hype, Educational and Rage");
  await clickEv(/^Hype ·/);

  // In-stream event with decision
  ok(await waitCard(/raid|clip|sponsor|mic|Trolls|crash|tip|question/i), "a stream event card appears before the result");
  const evInfo = ev("(() => { const w = document.querySelector('#evWrap'); const titles = FL_STREAM.STREAM_EVENTS.map(e => e.title); const hit = titles.find(t => (w.textContent||'').includes(t)); const btns = [...w.querySelectorAll('[data-c]')]; return { hit: hit || null, choices: btns.length }; })()");
  ok(!!evInfo.hit && evInfo.choices >= 2, "event card shows an event from the list with at least 2 decisions (" + JSON.stringify(evInfo) + ")");
  await wait(200);
  ev("document.querySelector('#evWrap [data-c]').click(); true");
  await wait(300);

  // Result
  ok(await waitCard(/Stream Complete/), "after the decision the Stream Complete card opens");
  const res = ev("(() => { const w = document.querySelector('#evWrap'); const ch = state.stream.channels.kick; const h = ch.history[0] || {}; return { text: w.textContent || '', money: state.money, rev: ch.adRevenue, tone: h.tone, htext: h.text || '', followers: ch.followers }; })()");
  ok(/Tone/.test(res.text) && /Hype/.test(res.text), "result card shows the selected tone");
  ok(/Stream events/.test(res.text), "result card shows the stream event outcome");
  ok(res.tone === "hype" && /\(Hype tone\)/.test(res.htext) && /Raided:|Viral clip:|Sponsor|Mic issue|Trolls|Game crash|Big tip|Viewer question/.test(res.htext), "history stores the tone and the event outcome: " + res.htext.slice(0, 90));
  ok(res.money > 0 && res.rev === res.money, "stream pays ad revenue into money");
  ok(res.followers > 5000, "stream adds followers");
  await closeCards();
  await clean();

  // Tone changes the audience with the same random roll
  const toneInfo = ev(`(() => {
    const old = Math.random; Math.random = function(){ return 0.5; };
    const run = (tone) => {
      state.stream = null; FL_STREAM.openPlatform('twitch'); state.stream.channels.twitch = { handle: 'x', platform: 'twitch', createdAge: 25, followers: 1000, subs: 100, views: 0, hours: 0, revenue: 0, adRevenue: 0, subRevenue: 0, category: 'gaming', yr: { age: 25, n: 0 }, subAge: 25, history: [] };
      const r = FL_STREAM.runStream('twitch', 2, { tone });
      return { views: r.views, follow: r.followGain, sub: r.subGain, rev: r.adRevenue };
    };
    const chill = run('chill'), hype = run('hype'), teach = run('teach'), rage = run('rage');
    const plain = (() => { state.stream = null; state.stream = { v:1, active:false, channels:{ twitch: { handle:'x', platform:'twitch', createdAge:25, followers:1000, subs:100, views:0, hours:0, revenue:0, adRevenue:0, subRevenue:0, category:'gaming', yr:{age:25,n:0}, subAge:25, history:[] } }, history:[] }; return FL_STREAM.runStream('twitch', 2); })();
    Math.random = old;
    return { chill, hype, teach, rage, plain: { views: plain.views, follow: plain.followGain, sub: plain.subGain } };
  })()`);
  ok(toneInfo.hype.views > toneInfo.chill.views && toneInfo.rage.views > toneInfo.hype.views, "Hype and Rage bring more viewers than Chill (" + JSON.stringify(toneInfo) + ")");
  ok(toneInfo.teach.sub > toneInfo.chill.sub && toneInfo.chill.sub > 0, "Educational brings more subscribers than Chill");
  ok(toneInfo.plain.views > 0 && toneInfo.plain.follow > 0, "runStream still works without a tone (old API)");

  console.log(fails ? "STREAMING_EVENTS FAILS=" + fails : "STREAMING_EVENTS TODO OK");
  g.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
