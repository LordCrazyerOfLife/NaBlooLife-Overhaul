/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Start at 18 (start-at-18.js). Pack "start-at-18". Necesita newlife-extras.js.
 * Boton "Start at 18" en New Life. La vida nace normal, pero antes de entrar al juego respondes 5 preguntas sobre tu infancia
 * (escuela, que te gustaba, amigos, lios, hogar) y el juego VIVE esos 18 anos por ti con el piloto automatico: usa el mismo
 * motor de siempre (cada Age up de verdad, con sus eventos, escuela, familia, salud...) y resuelve los eventos con una politica
 * que sale de tus respuestas (el "angel" evita opciones turbias, el "problematico" no). Llegas a los 18 con lo que de verdad paso.
 * Seguridad: boton Stop siempre visible, deteccion de atasco (para y te lo dice) y tope de pasos. Si mueres antes, mueres de verdad.
 * Sin pruebas en navegador (solo Node): la logica pura (politica, preguntas, piloto contra un juego falso) esta en dev/start18_test.js. */
(() => {
  "use strict";
  const NL = window.FL_NEWLIFE;
  if (!NL || window.FL_START18) return;

  const TARGET = 18;
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  // ---------------------------------------------------------------- preguntas: cada opcion = [texto, efectos en stats, riesgo(0-2), linea de log]
  const QUESTIONS = [
    { t: "School", d: "How did school go for you?", o: [
      ["Top of the class", { Smarts: 12, Happiness: -2 }, 0, "I was at the top of my class."],
      ["A solid average student", { Smarts: 3 }, 1, "I got decent grades without killing myself."],
      ["Barely scraped by", { Smarts: -6, Happiness: 3 }, 2, "I barely scraped through school."],
    ] },
    { t: "Passion", d: "What were you into as a teenager?", o: [
      ["Sports", { Health: 10, Happiness: 3 }, 1, "I lived for sports as a teenager."],
      ["Music and art", { Happiness: 7, Smarts: 2 }, 1, "I spent my teens making music and art."],
      ["Games and tech", { Smarts: 7, Health: -4 }, 0, "I disappeared into games and computers."],
      ["Parties", { Happiness: 6, Health: -6 }, 2, "I was always at the party."],
    ] },
    { t: "Friends", d: "What was your social life like?", o: [
      ["Popular, always surrounded", { Happiness: 6, Looks: 3 }, 2, "I was one of the popular kids."],
      ["A few close friends", { Happiness: 5 }, 1, "I had a few friends who mattered."],
      ["A loner", { Happiness: -4, Smarts: 3 }, 0, "I kept to myself."],
    ] },
    { t: "Trouble", d: "How much trouble did you get into?", o: [
      ["None. A model kid", { Happiness: -1 }, 0, "I never got in trouble."],
      ["The odd detention", {}, 1, "I got into trouble now and then."],
      ["Trouble found me constantly", { Happiness: 3, Smarts: -2 }, 2, "I was always in trouble."],
    ] },
    { t: "Home", d: "What was home like?", o: [
      ["Stable and warm", { Happiness: 6 }, 0, "I had a stable home."],
      ["Tight on money but loved", { Happiness: 2, Health: 1 }, 1, "We never had much money, but we had each other."],
      ["Tough", { Happiness: -6, Health: -2 }, 2, "Home life was tough."],
    ] },
  ];

  // ---------------------------------------------------------------- politica del piloto automatico (pura, testeable)
  const RISKY = /\b(steal|shoplift|rob|cheat|fight|punch|hit|hurt|vandal|bully|drug|weed|smoke|vape|drink|alcohol|skip|sneak|lie|run away|ignore|refuse|beat|attack|kill|burn|break in|trespass|spray|graffiti|joyride|hack|blackmail)\b/i;
  /** Elige el indice de una lista de textos de opcion. risk 0 = evita lo turbio siempre; 2 = lo busca a menudo. */
  function choose(labels, risk, rng = Math.random) {
    if (!labels.length) return -1;
    const risky = labels.map((l) => RISKY.test(l)), safe = labels.map((_, i) => i).filter((i) => !risky[i]), bad = labels.map((_, i) => i).filter((i) => risky[i]);
    const wantsBad = bad.length && rng() < [0, 0.18, 0.5][Math.max(0, Math.min(2, risk))];
    const pool = wantsBad ? bad : safe.length ? safe : labels.map((_, i) => i);
    return pool[Math.floor(rng() * pool.length)];
  }
  const policy = (answers) => Math.round(answers.reduce((a, i, qi) => a + QUESTIONS[qi].o[i][2], 0) / answers.length);

  // ---------------------------------------------------------------- piloto
  /** env = { state, evWrap, ev, screen, ageBtn, setInterval, clearInterval, onTick(age), onEnd(reason, age), risk } */
  function autopilot(env) {
    let steps = 0, stuck = 0, lastSig = "", quiet = 0, lastClick = 0;
    const MAX = 9000, STUCK = 70, settle = env.settleMs || 0;
    const timer = env.setInterval(() => {
      const s = env.state;
      if (env.aborted && env.aborted()) return end("stopped");
      if (s.dead) return end("died");
      if (++steps > MAX) return end("limit");
      const open = env.evWrap && env.evWrap.classList.contains("open");
      const sig = s.age + "|" + (open ? env.ev.innerHTML.length : "-");
      if (sig === lastSig) stuck++; else (stuck = 0), (lastSig = sig);
      if (stuck > STUCK) return end("stuck");
      env.onTick && env.onTick(s.age);
      if (open) {
        quiet = 0;
        const btns = [...env.ev.querySelectorAll("[data-c]")].filter((b) => b.dataset.c !== "ok");
        if (btns.length) {
          const i = choose(btns.map((b) => (b.textContent || "").trim()), env.risk);
          return btns[Math.max(0, i)].click();
        }
        const ok = env.ev.querySelector('[data-c="ok"]') || env.ev.querySelector(".ev-surprise") || env.ev.querySelector("#jcX, .jm-x, button");
        if (ok) return ok.click();
        return env.evWrap.classList.remove("open");
      }
      if (env.screen && env.screen.classList.contains("open")) return env.screen.classList.remove("open");
      // start-at-18 fix: let queued popups run and let delayed yearly events fire before pressing Age up again
      if (typeof window !== "undefined" && Number(window.FL_POPUP_QUEUE_LEN) > 0) { quiet = 0; stuck = 0; return; }
      const now = Date.now();
      if (settle && now - lastClick < settle) { quiet = 0; stuck = 0; return; }
      if (s.age >= TARGET) { if (++quiet >= 8) return end("ok"); return; }
      quiet = 0;
      lastClick = now;
      env.ageBtn.click();
    }, env.interval || 90);
    function end(reason) { env.clearInterval(timer); env.onEnd && env.onEnd(reason, env.state.age); }
    return { stop: () => end("stopped") };
  }

  // ---------------------------------------------------------------- flujo en el juego
  function applyAnswers(answers) {
    const s = state.stats, lines = [];
    answers.forEach((i, qi) => {
      const [, fx, , line] = QUESTIONS[qi].o[i];
      for (const [k, v] of Object.entries(fx)) if (s[k] != null) s[k] = Math.max(0, Math.min(100, s[k] + v));
      lines.push(line);
    });
    if (typeof renderStats === "function") renderStats();
    return lines;
  }
  function ask(qi, answers, next) {
    if (qi >= QUESTIONS.length) return next(answers);
    const q = QUESTIONS[qi];
    jCard({
      tag: `Your childhood (${qi + 1}/${QUESTIONS.length})`, iconSrc: "emoji/1f476.png", title: q.t, lead: q.d,
      choices: q.o.map(([t], i) => [t, () => setTimeout(() => ask(qi + 1, answers.concat(i), next), 120)]),
    });
  }
  let bar = null;
  function ui(text, onStop) {
    if (!bar) {
      bar = document.createElement("div");
      bar.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:99999;background:#111d;color:#fff;padding:8px 14px;border-radius:20px;font:600 14px system-ui;display:flex;gap:12px;align-items:center";
      bar.innerHTML = '<span id="s18t"></span><button id="s18x" style="background:#e53935;color:#fff;border:0;border-radius:12px;padding:5px 12px;font-weight:700">Stop</button>';
      document.body.appendChild(bar);
    }
    bar.querySelector("#s18t").textContent = text;
    bar.querySelector("#s18x").onclick = onStop;
  }
  const hideUi = () => { if (bar) { bar.remove(); bar = null; } };

  // al llegar a los 18: todas las stats al 70% y $1,000, con los anos ya vividos
  function arrive18() {
    try {
      if (state.stats) for (const k of Object.keys(state.stats)) state.stats[k] = 70;
      state.money = 1000;
      // Banking Plus: without a bank account the $1,000 lives in cash (state.cash).
      if (typeof window.FL_BANK_PLUS === "undefined" || window.FL_BANK_PLUS.hasBank()) state.cash = 0;
      if (state.start18) { state.start18.living = false; state.start18.done = true; state.start18.doneAge = state.age; }
      if (typeof renderStats === "function") renderStats();
      if (typeof renderAvatar === "function") renderAvatar();
      if (typeof saveLife === "function") saveLife();
    } catch (e) { console.warn("[start18] arrive", e); }
  }

  function begin() {
    // sin preguntas: la infancia se vive normal y automaticamente hasta los 18
    state.start18 = { answers: [], risk: 0, lines: [], living: true, done: false };
    let aborted = false;
    const onTick = (a) => {
      try {
        if (state.stats && state.stats.Health < 25) state.stats.Health = 25;
      } catch {}
      ui("Living your childhood... age " + a, () => (aborted = true));
    };
    ui("Living your childhood... age " + state.age, () => (aborted = true));
    autopilot({
      state, evWrap, ev, screen, ageBtn: document.getElementById("ageBtn"), setInterval: window.setInterval.bind(window), clearInterval: window.clearInterval.bind(window),
      interval: 25,
      settleMs: 800,
      risk: 0, aborted: () => aborted, onTick,
      onEnd: (reason, age) => {
        hideUi();
        if (reason === "ok" || age >= TARGET) return arrive18();
        if (reason === "died" || state.dead) return;
        const msg = { stopped: `You stopped at age ${age}. Keep going by hand.`, stuck: `The autopilot got stuck at age ${age} on a screen it could not close. Keep going by hand.`, limit: `The autopilot stopped at age ${age}.` }[reason];
        notice("Start at 18", msg, null, !0);
      },
    });
  }

  NL.add({
    id: "start18", label: "Start at 18", sub: "Start right at 18, no questions", color: "green",
    run(done) {
      done((pick) => {
        // el nacimiento tiene que permitir llegar a los 18 sin salirse del calendario del juego (1800-2026, sin 1900-1979)
        let y = pick.birthYear;
        if (!(y && y + TARGET <= 2026) && pick.era !== "1800s") y = rint(1982, 2008);
        return { birthYear: y, fx: { start18: { v: 1 } } };
      });
    },
  });

  // al arrancar la vida nueva: si viene con start18, preguntas + piloto
  function boot() {
    try {
      const fx = NL.fx().start18;
      if (!fx || typeof state === "undefined" || typeof jCard !== "function" || !document.getElementById("ageBtn") || typeof evWrap === "undefined") return setTimeout(boot, 300);
      if (state.age !== 0 || state.start18) return;
      setTimeout(begin, 900);
    } catch (e) { console.warn("[start18]", e); }
  }
  if (NL.fx().start18) boot();
  window.FL_START18 = { QUESTIONS, choose, policy, autopilot, applyAnswers };
})();
