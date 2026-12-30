/* [mod] Streaming Career for NaBlooLife: Twitch and Kick channels. Subscribers pay to watch without ads
 * (including marathons). Subscriber and follower growth is deliberately hard: low conversion rates and yearly
 * subscriber churn. Ad revenue: Kick pays $100 per hour for every 1,000 ad-supported views (2 hours x 9,000
 * views = $1,800); Twitch pays $3.50 per hour per 1,000 ad-supported views. Subscribers are ad-free so they are
 * excluded from ad views. State: state.stream. */
(() => {
  "use strict";
  if (window.FL_STREAM) return;

  const E = (code) => `emoji/${code}.png`;
  const rnd = () => Math.random();
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const chance = (p) => rnd() < p;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => (typeof usd === "function" ? usd(Math.round(n)) : "$" + Math.round(n).toLocaleString("en-US"));
  const shortN = (n) => {
    try { if (typeof window !== "undefined" && typeof window.fmtN === "function" && window.fmtN !== shortN) return window.fmtN(Math.round(n)); } catch (e) {}
    return Number(n).toLocaleString("en-US");
  };
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const sayIt = (s) => { try { typeof say === "function" && say(s); } catch (e) {} };
  const render = () => { try { typeof renderStats === "function" && renderStats(); } catch (e) {} };
  const save = () => { try { typeof saveLife === "function" && saveLife(); } catch (e) {} };
  const note = (title, text) => { try { typeof notice === "function" && notice(title, text, null, !0); } catch (e) {} };
  const ICON = E("1f3a5");

  const PLATFORMS = {
    twitch: { name: "Twitch", icon: E("1f4fa"), launch: 2011, adRate: 3.5, subShare: 0.5, subPrice: 4.99, desc: "The classic purple streaming site." },
    kick: { name: "Kick", icon: E("1f3ae"), launch: 2022, adRate: 100, subShare: 0.95, subPrice: 4.99, desc: "The green streaming site. Pays $100 per hour per 1,000 ad views." },
  };
  const CATS = {
    gaming: { t: "Gaming", mult: 1.2, icon: E("1f3ae") },
    chatting: { t: "Just Chatting", mult: 1.0, icon: E("1f4ac") },
    music: { t: "Music", mult: 0.95, icon: E("1f3b5") },
    challenge: { t: "Challenges", mult: 1.1, icon: E("1f3c6") },
    irl: { t: "IRL", mult: 0.9, icon: E("1f30e") },
  };
  const HOURS = [1, 2, 4, 8];
  const STREAMS_PER_YEAR = 4;
  // Stream tone: changes audience growth and event risk
  const TONES = {
    chill: { id: "chill", t: "Chill", icon: E("1f3b5"), note: "Relaxed stream. Fewer viewers, more subscribers.", views: 0.95, follow: 1.05, sub: 1.15, risk: 0.8 },
    hype: { id: "hype", t: "Hype", icon: E("1f525"), note: "Non-stop energy. More viewers and followers.", views: 1.15, follow: 1.2, sub: 1.0, risk: 1.2 },
    teach: { id: "teach", t: "Educational", icon: E("1f4d6"), note: "Explain as you play. More subscribers.", views: 0.95, follow: 1.0, sub: 1.25, risk: 1.0 },
    rage: { id: "rage", t: "Rage", icon: E("1f92c"), note: "Hot takes and rage. Bigger audience, riskier events.", views: 1.25, follow: 1.1, sub: 0.85, risk: 1.5 },
  };
  // In-stream events with decisions. Each choice mutates the stream modifiers.
  const STREAM_EVENTS = [
    {
      id: "raid", icon: E("1f4e2"), title: "A big streamer raids your chat",
      text: "A popular streamer sends their viewers to your channel. Your chat fills up in seconds.",
      choices: [
        { label: "Thank them and shout them out", apply: (m) => { m.follow *= 1.08; m.sub *= 1.05; m.notes.push("Raided: you thanked the host (+followers, +subs)."); } },
        { label: "Ignore the raid and keep playing", apply: (m) => { m.notes.push("Raided: you stayed focused."); } },
        { label: "Ask them to host you again", apply: (m) => { m.follow *= 1.04; m.sub *= 1.08; m.notes.push("Raided: you asked for another host (+subs)."); } },
      ],
    },
    {
      id: "clip", icon: E("1f3ac"), title: "A clip of your stream starts going viral",
      text: "Someone cuts a funny moment and the clip spreads fast.",
      choices: [
        { label: "Pin the clip on your channel", apply: (m) => { m.follow *= 1.1; m.notes.push("Viral clip: you pinned it (+followers)."); } },
        { label: "Make a follow-up stream", apply: (m) => { m.views *= 1.15; m.notes.push("Viral clip: you made a follow-up (+views)."); } },
        { label: "Do nothing", apply: (m) => { m.follow *= 1.02; m.notes.push("Viral clip: the clip spread on its own."); } },
      ],
    },
    {
      id: "sponsor", icon: E("1f4bc"), title: "A brand offers a sponsored segment",
      text: "An energy drink brand wants a short ad read in the middle of your stream.",
      choices: [
        { label: "Accept the sponsor", apply: (m) => { m.moneyMult += 0.2; m.follow *= 0.98; m.notes.push("Sponsor accepted (+20% revenue, a few viewers left)."); } },
        { label: "Decline and keep it clean", apply: (m) => { m.sub *= 1.03; m.notes.push("Sponsor declined (viewers liked the honesty)."); } },
      ],
    },
    {
      id: "mic", icon: E("1f3a4"), title: "Your mic cuts out mid-stream",
      text: "Your microphone dies during a big moment and the chat starts spamming.",
      choices: [
        { label: "Joke about it and keep going", apply: (m) => { m.follow *= 1.03; m.views *= 1.05; m.notes.push("Mic issue: you joked about it (+followers, +views)."); } },
        { label: "Fix it quickly", apply: (m) => { m.notes.push("Mic issue: you fixed it fast."); } },
      ],
    },
    {
      id: "trolls", icon: E("1f608"), title: "Trolls flood the chat",
      text: "A group of trolls spams the chat to get a reaction from you.",
      choices: [
        { label: "Ban them and move on", apply: (m) => { m.sub *= 1.02; m.notes.push("Trolls banned (chat stayed clean)."); } },
        { label: "Argue with them on stream", apply: (m) => { m.views *= 1.1; m.follow *= 0.97; m.notes.push("Trolls: you argued with them (+views, -followers)."); } },
      ],
    },
    {
      id: "crash", icon: E("1f4a5"), title: "The game crashes on stream",
      text: "The game freezes after a long run and you lose progress.",
      choices: [
        { label: "Stay calm and restart", apply: (m) => { m.sub *= 1.02; m.notes.push("Game crash: you stayed calm (+subs)."); } },
        { label: "Rage on stream", apply: (m) => { m.views *= 1.12; m.sub *= 0.98; m.notes.push("Game crash: you raged on stream (+views, -subs)."); } },
      ],
    },
    {
      id: "tip", icon: E("1f4b8"), title: "A subscriber sends a big tip",
      text: "A loyal subscriber sends a tip with a message asking you to read it on stream.",
      choices: [
        { label: "Read the tip and thank them", apply: (m) => { m.extraMoney += 50; m.sub *= 1.03; m.notes.push("Big tip: you read it on stream (+$50, +subs)."); } },
        { label: "Keep playing", apply: (m) => { m.extraMoney += 50; m.notes.push("Big tip: you kept playing (+$50)."); } },
      ],
    },
    {
      id: "question", icon: E("1f4ac"), title: "A viewer asks a good question",
      text: "A viewer asks how you got started and the chat wants your answer.",
      choices: [
        { label: "Answer it in detail", apply: (m) => { m.sub *= 1.04; m.follow *= 1.03; m.notes.push("Viewer question: you answered it (+subs, +followers)."); } },
        { label: "Ignore it and keep playing", apply: (m) => { m.notes.push("Viewer question: you ignored it."); } },
      ],
    },
  ];

  function freshChannel(platform, handle) {
    return {
      handle, platform, createdAge: state.age, followers: ri(0, 4), subs: 0, views: 0, hours: 0,
      revenue: 0, adRevenue: 0, subRevenue: 0, category: "chatting",
      yr: { age: state.age, n: 0 }, subAge: state.age, history: [],
    };
  }
  const D = () => {
    if (!state.stream || typeof state.stream !== "object") state.stream = { v: 1, active: false, channels: {}, history: [] };
    const s = state.stream;
    if (s.v !== 1) s.v = 1;
    s.channels ||= {};
    s.active = Object.keys(s.channels).length > 0;
    s.history ||= [];
    return s;
  };
  const yearNow = () => (Number(state.birthYear) + Number(state.age)) || new Date().getFullYear();
  const platformAvailable = (p) => yearNow() >= PLATFORMS[p].launch;
  const availablePlatforms = () => Object.keys(PLATFORMS).filter(platformAvailable);
  const activeChannel = () => {
    const s = D();
    if (s.current && s.channels[s.current] && platformAvailable(s.current)) return s.channels[s.current];
    const k = availablePlatforms().find((p) => s.channels[p]);
    if (k) s.current = k;
    return k ? s.channels[k] : null;
  };

  // ---------------------------------------------------------------- pure math (also used by tests)
  function adPay(platform, hours, views, subs) {
    const P = PLATFORMS[platform];
    if (!P) return 0;
    const adViews = Math.max(0, Math.round(views || 0) - Math.round(subs || 0)); // subscribers watch ad-free
    return Math.round((hours || 0) * (adViews / 1000) * P.adRate);
  }
  function subIncome(platform, subs) {
    const P = PLATFORMS[platform];
    if (!P) return 0;
    return Math.round((subs || 0) * P.subPrice * 12 * P.subShare); // monthly subscribers x 12 months x streamer share
  }
  function streamMath({ platform, followers = 0, subs = 0, hours = 2, category = "chatting", fame = 0, rng = rnd }) {
    const cat = CATS[category] || CATS.chatting;
    const base = 20 + followers * 0.25 + subs * 2.0;
    const hourFactor = Math.pow(Math.max(0.5, hours), 0.6);
    const luckA = 0.55 + rng() * 0.9; // views luck: hard
    const fameBoost = fame >= 20 ? 1 + Math.min(0.15, fame / 400) : 1;
    const views = Math.max(1, Math.round(base * hourFactor * cat.mult * luckA * fameBoost));
    const luckB = rng();
    const followersBefore = followers, subsBefore = subs;
    const followGain = Math.round(views * (0.008 + 0.018 * luckB) * (hours >= 8 ? 1.15 : 1));
    const followersAfter = followersBefore + followGain;
    const luckC = rng();
    const subGain = Math.round(followersAfter * (0.0015 + 0.0025 * luckC) * (hours >= 8 ? 1.25 : 1));
    const newSubs = Math.min(subGain, Math.max(0, Math.round(views * 0.02)));
    const subsAfter = subsBefore + newSubs;
    const adRevenue = adPay(platform, hours, views, subsBefore);
    return { views, adViews: Math.max(0, views - subsBefore), adRevenue, followGain, subGain: newSubs, followersAfter, subsAfter, luck: luckA };
  }

  function churnSubs(platform, subs, rng = rnd) {
    // yearly subscriber churn: viewers unsubscribe often, so keeping subs is hard
    return Math.round((subs || 0) * (0.76 + rng() * 0.12));
  }

  // ---------------------------------------------------------------- screen helpers
  function screenOpen(title, back) {
    if (typeof sList === "undefined" || typeof screen === "undefined") return false;
    sTitle.textContent = title;
    if (typeof sSub !== "undefined" && sSub && sSub.style) sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;";
    sBack.onclick = back || exitStreaming;
    screen.classList.add("open");
    sList.scrollTop = 0;
    return true;
  }
  function exitStreaming() {
    try { if (typeof window.openSpecialCareers === "function") return window.openSpecialCareers(); } catch (e) {}
    try { if (typeof openOccupation === "function") return openOccupation(); } catch (e) {}
    try { screen.classList.remove("open"); } catch (e) {}
  }
  const row = (id, icon, title, sub, dis) => `<div class="row${dis ? " dis" : ""}" data-st="${id}"><img src="${icon}" alt=""><div class="t"><b>${esc(title)}</b><span>${sub || ""}</span></div>${dis ? "" : chev()}</div>`;
  function bind(fnMap) {
    if (typeof sList === "undefined") return;
    sList.querySelectorAll("[data-st]").forEach((el) => {
      const fn = fnMap[el.dataset.st];
      el.onclick = fn ? () => { if (el.classList.contains("dis")) return; if (typeof play === "function") play("choice"); fn(); } : null;
    });
  }
  const backHub = () => open();

  function open() {
    if (typeof state === "undefined" || state.dead) return;
    if (state.prison) return note("Streaming", "You can't stream from prison.", null);
    if (typeof sList === "undefined") return;
    const s = D();
    const avail = availablePlatforms();
    if (!avail.length) return note("Streaming", "Video game streaming does not exist yet in this era. Twitch launches in 2011 and Kick in 2022.", null);
    if (!screenOpen("STREAMING", exitStreaming)) return;
    const U = window.FL_CAREER_UI;
    const sec = U ? U.sec : (t) => `<div class="sec">${t}</div>`;
    const chs = Object.values(s.channels).filter(Boolean);
    const totFol = chs.reduce((n, c) => n + (c.followers || 0), 0);
    const totSubs = chs.reduce((n, c) => n + (c.subs || 0), 0);
    const totRev = chs.reduce((n, c) => n + (c.revenue || 0), 0);
    const head = U
      ? U.card({
          icon: ICON, kicker: "Streaming",
          title: `${shortN(totFol)} followers`,
          meta: `${shortN(totSubs)} subscribers · ${money(totRev)} earned in total`,
          next: chs.length ? `${chs.length} channel${chs.length === 1 ? "" : "s"} · ${avail.map((p) => PLATFORMS[p].name).join(" & ")}` : "Create a channel to start streaming",
        })
      : `<div class="sec">${shortN(totFol)} followers · ${shortN(totSubs)} subs · ${money(totRev)} earned</div>`;
    const platRows = avail.map((p) => {
      const P = PLATFORMS[p], ch = s.channels[p];
      return (U ? U.row : row)(`data-st="${p}"`, P.icon, P.name, ch ? `@${esc(ch.handle)} · ${shortN(ch.followers)} followers · ${shortN(ch.subs)} subs · ${money(ch.revenue)} earned` : `Create your ${P.name} channel`, { cls: p === "twitch" ? "cax-twitch" : "cax-kick" });
    }).join("");
    let rows = head + sec("Channels") + platRows +
      sec("More") +
      (U ? U.row('data-st="history"', E("1f4d6"), "Streaming Records", `${s.history.length} entries`) : row("history", E("1f4d6"), "Streaming Records", `${s.history.length} entries`));
    sList.innerHTML = rows;
    bind({
      twitch: () => openPlatform("twitch"), kick: () => openPlatform("kick"),
      history: () => showHistory(),
    });
  }
  function showHistory() {
    const s = D();
    if (!screenOpen("STREAMING RECORDS", backHub)) return;
    sList.innerHTML = s.history.length ? s.history.slice(0, 30).reverse().map((h) => `<div class="row sm" style="cursor:default"><div class="t"><b>Age ${h.age} · ${esc(h.platform ? PLATFORMS[h.platform].name : "")}</b><span>${esc(h.text)}</span></div></div>`).join("") : '<div class="row sm" style="cursor:default"><div class="t"><b>Nothing yet</b><span>You have not gone live yet.</span></div></div>';
    bind({});
  }
  function makeHandle(platform) {
    const base = String(state.first || "streamer").toLowerCase().replace(/[^a-z0-9]/g, "") || "streamer";
    const suffix = pick(["live", "tv", "gg", "clips", "stream", "plays", "official", String(ri(10, 999))]);
    return `${base}${suffix}`;
  }
  function openPlatform(platform) {
    const P = PLATFORMS[platform];
    if (!P || !platformAvailable(platform)) return note(P ? P.name : "Streaming", "That platform does not exist yet in this era.", null);
    if (state.age < 13) return note(P.name, `You must be at least 13 to stream on ${P.name}.`, null);
    const s = D();
    let ch = s.channels[platform];
    if (!ch) return createChannelScreen(platform);
    s.current = platform;
    if (!screenOpen(P.name.toUpperCase(), open)) return;
    const left = streamsLeft(ch);
    const U = window.FL_CAREER_UI;
    const sec = U ? U.sec : (t) => `<div class="sec">${t}</div>`;
    const accent = platform === "twitch" ? "#9146ff" : "#00e701";
    const head = U
      ? U.card({
          icon: P.icon, kicker: P.name, title: `@${esc(ch.handle)}`,
          meta: `${shortN(ch.followers)} followers · ${shortN(ch.subs)} subs · ${shortN(ch.views)} total views`,
          lines: [`<b>${money(ch.revenue)} earned so far</b> · Ads ${money(ch.adRevenue)} · Subs ${money(ch.subRevenue)}`],
          cls: platform === "twitch" ? "cax-twitch" : "cax-kick",
        })
      : `<div class="sec">@${esc(ch.handle)} · ${shortN(ch.followers)} followers · ${shortN(ch.subs)} subs · ${money(ch.revenue)} earned</div>`;
    sList.innerHTML =
      head +
      sec("This year") +
      (U
        ? U.highlight('data-st="live"', E("1f3a5"), "Go Live", left > 0 ? `${left}/${STREAMS_PER_YEAR} stream(s) left this year` : "No streams left this year", { color: accent, dis: left <= 0 })
        : row("live", E("1f3a5"), "Go Live", left > 0 ? `${left}/${STREAMS_PER_YEAR} stream(s) left this year` : "No streams left this year", left <= 0)) +
      (U ? U.row('data-st="category"', CATS[ch.category].icon, "Content Category", `${CATS[ch.category].t} · audience x${CATS[ch.category].mult}`) : row("category", CATS[ch.category].icon, "Content Category", `${CATS[ch.category].t} · audience x${CATS[ch.category].mult}`, false)) +
      (U ? U.row('data-st="page"', E("1f4ca"), "Channel Page", "") : row("page", E("1f4ca"), "Channel Page", ""));
    bind({ live: () => liveScreen(platform), category: () => categoryScreen(platform), page: () => channelStats(platform) });
  }
  function createChannelScreen(platform) {
    const P = PLATFORMS[platform];
    const handle = makeHandle(platform);
    jCard({
      tag: "Streaming", iconSrc: P.icon, title: `Create a ${P.name} Channel`,
      lead: `Your handle will be <b>@${esc(handle)}</b>.`,
      choices: [
        ["Create @handle", () => {
          const s = D();
          s.channels[platform] = freshChannel(platform, handle);
          s.current = platform;
          D();
          s.history.unshift({ age: state.age, platform, text: `Created ${P.name} channel @${handle}.` });
          sayIt(`I created a ${P.name} channel called @${handle}.`);
          render(); save();
          openPlatform(platform);
        }],
        ["Back", open],
      ],
    });
  }
  function streamsLeft(ch) {
    if (!ch.yr || ch.yr.age !== state.age) ch.yr = { age: state.age, n: 0 };
    return Math.max(0, STREAMS_PER_YEAR - (ch.yr.n || 0));
  }
  function categoryScreen(platform) {
    const ch = D().channels[platform];
    if (!ch) return openPlatform(platform);
    if (typeof jCard !== "function") return;
    jCard({
      tag: PLATFORMS[platform].name, iconSrc: E("1f3b2"), title: "Content Category",
      lead: "",
      choices: [...Object.entries(CATS).map(([k, v]) => [`${v.t}${k === ch.category ? " (Selected)" : ""} · audience x${v.mult}`, () => { ch.category = k; sayIt(`I switched my stream category to ${v.t}.`); save(); openPlatform(platform); }]), ["Back", () => openPlatform(platform)]],
    });
  }
  function liveScreen(platform) {
    const ch = D().channels[platform];
    if (!ch) return openPlatform(platform);
    const left = streamsLeft(ch);
    if (left <= 0) return note(PLATFORMS[platform].name, "You have already streamed the maximum number of times this year. Age up to stream again.", null);
    if (typeof jCard !== "function") return;
    jCard({
      tag: PLATFORMS[platform].name, iconSrc: E("1f3a5"), title: "Go Live · Duration",
      lead: `Current category: ${esc(CATS[ch.category].t)} · ${shortN(ch.followers)} followers · ${shortN(ch.subs)} subs.`,
      choices: [
        ...HOURS.map((h) => [`Stream ${h} hour${h > 1 ? "s" : ""}${h >= 8 ? " (marathon)" : ""}`, () => toneScreen(platform, h)]),
        ["Back", () => openPlatform(platform)],
      ],
    });
  }
  function toneScreen(platform, hours) {
    const ch = D().channels[platform];
    if (!ch) return openPlatform(platform);
    if (typeof jCard !== "function") return;
    jCard({
      tag: PLATFORMS[platform].name, iconSrc: E("1f3b2"), title: `Go Live · ${hours} hour${hours > 1 ? "s" : ""} · Tone`,
      lead: "",
      choices: [
        ...Object.values(TONES).map((t) => [`${t.t} · ${t.note}`, () => beginLive(platform, hours, t.id)]),
        ["Back", () => liveScreen(platform)],
      ],
    });
  }
  // Start a live stream: pick one in-stream event with a decision, then finish the stream.
  function beginLive(platform, hours, toneId) {
    const ch = D().channels[platform];
    if (!ch || state.dead) return null;
    if (streamsLeft(ch) <= 0) { note(PLATFORMS[platform].name, "No streams left this year.", null); return null; }
    const tone = TONES[toneId] || TONES.hype;
    const idx = Math.floor(rnd() * STREAM_EVENTS.length) % STREAM_EVENTS.length;
    const next = { events: [STREAM_EVENTS[idx]], done: 0 };
    return showStreamEvent(platform, hours, tone.id, next);
  }
  function showStreamEvent(platform, hours, toneId, ctx) {
    const ev = ctx.events[ctx.done];
    if (!ev) return finishLive(platform, hours, toneId, ctx);
    if (typeof jCard !== "function") return finishLive(platform, hours, toneId, ctx, {});
    jCard({
      tag: `${PLATFORMS[platform].name} · ${hours}h stream`, iconSrc: ev.icon, title: ev.title,
      lead: esc(ev.text),
      choices: ev.choices.map((c) => [c.label, () => {
        const mods = ctx.mods || (ctx.mods = { views: 1, follow: 1, sub: 1, moneyMult: 1, extraMoney: 0, notes: [] });
        c.apply(mods);
        ctx.done++;
        showStreamEvent(platform, hours, toneId, ctx);
      }]),
    });
    return ev;
  }
  function finishLive(platform, hours, toneId, ctx) {
    const mods = ctx.mods || {};
    return runStream(platform, hours, { tone: toneId, mods, eventNotes: mods.notes || [] });
  }
  function runStream(platform, hours, opts) {
    const P = PLATFORMS[platform], s = D(), ch = s.channels[platform];
    if (!ch || state.dead) return null;
    if (!platformAvailable(platform)) return null;
    const left = streamsLeft(ch);
    if (left <= 0) { note(P.name, "No streams left this year.", null); return null; }
    const fame = (() => { try { return Math.max(state.art && state.art.fameOn ? state.art.fame || 0 : 0, state.creative && state.creative.fame || 0); } catch (e) { return 0; } })();
    const res = streamMath({ platform, followers: ch.followers, subs: ch.subs, hours, category: ch.category, fame });
    const tone = (opts && TONES[opts.tone]) || null;
    const mods = (opts && opts.mods) || {};
    const viewsMult = (tone ? tone.views : 1) * (mods.views || 1);
    const followMult = (tone ? tone.follow : 1) * (mods.follow || 1);
    const subMult = (tone ? tone.sub : 1) * (mods.sub || 1);
    const subsBefore = ch.subs;
    if (viewsMult !== 1 || mods.views) {
      res.views = Math.max(1, Math.round(res.views * viewsMult));
      res.adViews = Math.max(0, res.views - subsBefore);
      res.adRevenue = adPay(platform, hours, res.views, subsBefore);
    }
    res.followGain = Math.round(res.followGain * followMult);
    res.subGain = Math.round(res.subGain * subMult);
    res.followersAfter = ch.followers + res.followGain;
    res.subsAfter = ch.subs + res.subGain;
    if (mods.moneyMult && mods.moneyMult !== 1) res.adRevenue = Math.round(res.adRevenue * mods.moneyMult);
    const bonus = Math.max(0, Math.round(mods.extraMoney || 0));
    if (bonus) res.adRevenue += bonus;
    ch.yr.n = (ch.yr.n || 0) + 1;
    ch.followers = res.followersAfter;
    ch.subs = res.subsAfter;
    ch.views += res.views;
    ch.hours += hours;
    ch.adRevenue += res.adRevenue;
    ch.revenue += res.adRevenue;
    state.money = (state.money || 0) + res.adRevenue;
    const toneTxt = tone ? ` (${tone.t} tone)` : "";
    const notes = (opts && opts.eventNotes) || [];
    const line = `${hours}h stream${toneTxt}: ${shortN(res.views)} views, ${shortN(res.adViews)} ad views, ${money(res.adRevenue)} ad revenue, +${shortN(res.followGain)} followers, +${shortN(res.subGain)} subs.${notes.length ? " " + notes.join(" ") : ""}`;
    ch.history.unshift({ age: state.age, hours, tone: tone ? tone.id : null, views: res.views, adRevenue: res.adRevenue, text: line });
    if (ch.history.length > 30) ch.history.length = 30;
    s.history.unshift({ age: state.age, platform, text: line });
    if (s.history.length > 50) s.history.length = 50;
    sayIt(`I streamed ${hours} hour${hours > 1 ? "s" : ""} on ${P.name} to ${shortN(res.views)} viewers and made ${money(res.adRevenue)} from ads.`);
    render(); save();
    if (typeof jCard === "function") {
      jCard({
        tag: P.name, iconSrc: P.icon, title: res.adRevenue > 0 ? "Stream Complete" : "Stream Complete",
        lead: hours >= 8 ? "You finished a marathon stream. Your subscribers watched the whole thing without ads." : "Your stream has ended.",
        rows: [
          ["Hours streamed", hours],
          ...(tone ? [["Tone", tone.t]] : []),
          ...(notes.length ? [["Stream events", notes.join(" ")]] : []),
          ["Total views", shortN(res.views)],
          ["Ad-supported views", shortN(res.adViews)],
          ["Subscribers (ad-free)", shortN(ch.subs)],
          ["Ad revenue", money(res.adRevenue)],
          ["New followers", `+${shortN(res.followGain)}`],
          ["New subscribers", `+${shortN(res.subGain)}`],
          ["Followers now", shortN(ch.followers)],
          ["Subscribers now", shortN(ch.subs)],
        ],
        choices: [["OK", () => { if (typeof screen !== "undefined" && sTitle && sTitle.textContent === P.name.toUpperCase()) openPlatform(platform); else open(); }]],
      });
    }
    return res;
  }
  function channelStats(platform) {
    const P = PLATFORMS[platform], ch = D().channels[platform];
    if (!ch) return openPlatform(platform);
    if (typeof jCard !== "function") return;
    jCard({
      tag: P.name, iconSrc: P.icon, title: `@${ch.handle}`,
      lead: `${P.desc}`,
      rows: [
        ["Followers", shortN(ch.followers)], ["Subscribers", shortN(ch.subs)], ["Total views", shortN(ch.views)],
        ["Total hours streamed", shortN(ch.hours)], ["Ad revenue", money(ch.adRevenue)], ["Subscription revenue", money(ch.subRevenue)],
        ["Current category", CATS[ch.category].t], ["Estimated sub income / year", money(subIncome(platform, ch.subs))],
      ],
      choices: [["Back", () => openPlatform(platform)]],
    });
  }

  // ---------------------------------------------------------------- yearly tick: subscriber income, churn, availability
  function yearTick() {
    if (typeof state === "undefined" || state.dead) return;
    const s = D();
    if (!s.channels || !Object.keys(s.channels).length) return;
    for (const [platform, ch] of Object.entries(s.channels)) {
      if (!ch) continue;
      if (ch.yr && ch.yr.age !== state.age) ch.yr = { age: state.age, n: 0 };
      if (ch.subAge === state.age) continue;
      ch.subAge = state.age;
      if (ch.subs > 0) {
        const pay = subIncome(platform, ch.subs);
        if (pay > 0) {
          state.money = (state.money || 0) + pay;
          ch.subRevenue += pay; ch.revenue += pay;
          sayIt(`I earned ${money(pay)} from ${shortN(ch.subs)} ${PLATFORMS[platform].name} subscribers this year.`);
          const line = `Subscriptions paid ${money(pay)} from ${shortN(ch.subs)} subscribers.`;
          ch.history.unshift({ age: state.age, text: line });
          s.history.unshift({ age: state.age, platform, text: line });
        }
        const before = ch.subs;
        ch.subs = churnSubs(platform, ch.subs);
        if (ch.subs < before) {
          sayIt(`${shortN(before - ch.subs)} subscribers cancelled their ${PLATFORMS[platform].name} subscription this year.`);
          ch.history.unshift({ age: state.age, text: `${shortN(before - ch.subs)} subscribers churned.` });
        }
      }
    }
    render(); save();
  }

  // ---------------------------------------------------------------- Special Careers row
  function injectRow() {
    try {
      if (typeof sList === "undefined" || !sList || !sList.querySelector) return;
      if (typeof sTitle !== "undefined" && sTitle.textContent !== "SPECIAL CAREERS") return;
      if (sList.querySelector('[data-pack="streaming"]')) return;
      if (yearNow() < 2011) return;
      const html = `<div class="row sp-pack" data-pack="streaming"><img src="${ICON}" alt=""><div class="t"><b>Streaming</b><span>Stream on Twitch and Kick: build a following, earn ad money and subscriber income</span></div>${chev()}</div>`;
      const anchor = sList.querySelector('[data-pack="production-company"]') || sList.querySelector('[data-pack="director"]') || sList.querySelector(".sp-pack");
      anchor ? anchor.insertAdjacentHTML("afterend", html) : sList.insertAdjacentHTML("beforeend", html);
      const el = sList.querySelector('[data-pack="streaming"]');
      if (el) el.onclick = () => { if (typeof play === "function") play("choice"); open(); };
    } catch (e) { console.warn("[stream] menu", e); }
  }
  function boot(tries = 0) {
    if (typeof state === "undefined" || typeof sList === "undefined" || typeof window.openSpecialCareers !== "function" || !document.getElementById("ageBtn")) {
      if (tries < 200) return setTimeout(() => boot(tries + 1), 100);
    }
    if (!boot.installed) {
      boot.installed = true;
      try {
        const orig = window.openSpecialCareers;
        window.openSpecialCareers = function () {
          const out = orig.apply(this, arguments);
          injectRow();
          return out;
        };
      } catch (e) { console.warn("[stream] special careers wrap", e); }
      document.getElementById("ageBtn").addEventListener("click", () => {
        setTimeout(() => { try { yearTick(); } catch (e) { console.warn("[stream] tick", e); } }, 1300);
      });
      window.FL_JOBLINE = window.FL_JOBLINE || [];
      window.FL_JOBLINE.push(function () {
        try { if (state.stream && state.stream.active && !state.job) return [ICON, "Streamer"]; } catch (e) {}
        return null;
      });
    }
    console.log("[streaming] loaded");
  }

  window.FL_STREAM = {
    D, PLATFORMS, CATS, HOURS, STREAMS_PER_YEAR, TONES, STREAM_EVENTS, adPay, subIncome, streamMath, churnSubs, runStream, beginLive, yearTick,
    open, openPlatform, createChannelScreen, categoryScreen, channelStats, liveScreen, toneScreen, availablePlatforms, currentChannel: activeChannel,
    history: () => D().history, channel: (p) => D().channels[p] || null,
  };
  boot();
})();
