// =====================================================================================================
// SETUP AND STATS
// =====================================================================================================
// The very first game file. It boots the page and defines the basics everything else is built on:
//  - the splash screen, the loading-screen snow, and the (switched off) penguin intro
//  - `state`, the one object that holds the whole life, and PICK, the life chosen on the start screen
//  - royalty ranks, currencies, prices and wages for every country and for the 1800s
//  - random first and last names
//  - the stats bar (Happiness, Health, Smarts, Looks, Mental Health, Insanity, Fame, Respect)
//  - the yearly stat drift on "Age", random looks, birth traits (genes) and talents
//
// HOW IT FITS IN
//  - A plain <script> (no modules), loaded by game.html before every other core file.
//    Every top-level name here is visible to the other game files, and almost all of them are used
//    elsewhere (state, PICK, PG, BIO, cur, usd's helpers, localPrice, wage, uname, ulast, renderStats,
//    clamp, mindOf, pickR, randomLook, BT, TALENTS, ...). Search the whole project before renaming one.
//  - Some names used here are defined later, in 02-avatar-and-faces.js (isOldEra, ERA_FX, usd) or in
//    other files (notice, prayCard, ftOn, bankWatch, sadWatch). They are only used inside functions,
//    so they exist by the time the functions run.
//  - 02-avatar-and-faces.js replaces renderStats with a version that also redraws the avatar.
//  - Text the player sees must stay in English exactly as written: the translation system (i18n.js)
//    matches these sentences word for word.
//
// CONTENTS
//   1. Mods, quick reload, and no text selection
//   2. Splash screen and loading-screen snow
//   3. Penguin intro (switched off)
//   4. The game state and the picked life
//   5. Royalty ranks
//   6. Currencies
//   7. Prices and wages by country and era
//   8. Names
//   9. Stat icons and the stats bar
//  10. Mind (Mental Health and Insanity) and the life log
//  11. Yearly stat drift and the Age button
//  12. Small UI helpers
//  13. The avatar canvas and random looks
//  14. Birth traits (genes) and talents
// =====================================================================================================

// =====================================================================================================
// 1. MODS, QUICK RELOAD, AND NO TEXT SELECTION
// =====================================================================================================

const MODS_LOCKED = false;

// The start screen can pick "look mods" for the new life: copy them into the mods setting (or clear it).
try {
  const lookMods = (JSON.parse(localStorage.getItem("bitlifepp-pick") || "null") || {}).lookMods || [];
  if (lookMods.length) {
    localStorage.setItem("bitlifepp-mods", JSON.stringify(Object.fromEntries(lookMods.map((mod) => [mod, true]))));
  } else {
    localStorage.removeItem("bitlifepp-mods");
  }
} catch {}

/** Reloads the page and skips the splash screen. */
window.blReload = () => {
  try {
    sessionStorage.setItem("bitlifepp-quick-reload", "1");
  } catch {}
  location.reload();
};

// Make the page feel like an app: no text selection, no dragging images, no long-press menu on phones.
// Text fields still work normally.
{
  const isTextField = (element) => element && element.closest && element.closest('input, textarea, [contenteditable="true"]');
  document.addEventListener("contextmenu", (event) => {
    const isTouchScreen = window.matchMedia && matchMedia("(pointer: coarse)").matches;
    if (!isTextField(event.target) && isTouchScreen) event.preventDefault();
  });
  document.addEventListener("selectstart", (event) => {
    if (!isTextField(event.target)) event.preventDefault();
  });
  document.addEventListener("dragstart", (event) => {
    if (!isTextField(event.target)) event.preventDefault();
  });
  document.head.insertAdjacentHTML(
    "beforeend",
    '<style>body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,[contenteditable="true"]{-webkit-user-select:text;user-select:text}img{-webkit-user-drag:none}</style>',
  );
}

// =====================================================================================================
// 2. SPLASH SCREEN AND LOADING-SCREEN SNOW
// =====================================================================================================

const SHOW_PENGUIN_INTRO = false;
const SHOW_INTRO_VIDEO = false;

// The splash screen shown while the game loads (skipped after a quick reload).
{
  const splash = document.getElementById("splash");
  let quickReload = false;
  try {
    quickReload = sessionStorage.getItem("bitlifepp-quick-reload") === "1";
    sessionStorage.removeItem("bitlifepp-quick-reload");
  } catch {}
  const INTRO_SEEN_KEY = "bitlifepp-intro-seen";
  let introSeen = true; // not used any more
  try {
    introSeen = localStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {}
  const onSplashDone = () => {};
  const useOldSplash = false;

  // Plays the splash: the new one from freelife.js if it's there, otherwise the old swimming-sperm one.
  function startSplash() {
    if (!useOldSplash && window.FreeLifeSplash) return FreeLifeSplash(splash, onSplashDone);
    const sperm = splash.querySelector(".sp-sperm");
    const frames = [0, 1, 2, 3, 4, 5].map((n) => `splash/sperm${n}.png`);
    frames.forEach((src) => {
      new Image().src = src; // preload
    });
    let frame = 0;
    let frameTimer = 0;
    // [delay in ms, what happens]
    const steps = [
      [400, () => splash.classList.add("s1")],
      [
        2500,
        () => {
          splash.classList.add("s2");
          frameTimer = setInterval(() => {
            frame = (frame + 1) % 6;
            if (sperm) sperm.src = frames[frame];
          }, 70);
        },
      ],
      [
        3500,
        () => {
          clearInterval(frameTimer);
          splash.classList.add("s3");
        },
      ],
    ].map(([delay, step]) => setTimeout(step, delay));
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearInterval(frameTimer);
      steps.forEach(clearTimeout);
      clearTimeout(autoFinish);
      onSplashDone();
      splash.classList.add("out");
      setTimeout(() => splash.remove(), 550);
    };
    const autoFinish = setTimeout(finish, 8600);
    splash.addEventListener("click", finish);
  }

  if (quickReload) {
    splash.remove();
  } else if (!window.NBL_SPLASH_STARTED) {
    // (boot-progress.js normally starts it already, as early as possible)
    startSplash();
  }
}

/** The spinner used by every loading screen. */
window.FL_LOADER_HTML = `<div class="ll-spin">${Array.from({ length: 12 }, (unused, i) => `<i style="transform:rotate(${30 * i}deg);animation-delay:${(0.1 * (i - 12)).toFixed(1)}s"></i>`).join("")}</div>`;

// Falling snow behind every loading screen (any element with class "ll-fl" gets it when it's added).
{
  // one soft white dot, drawn once and stamped for every flake
  const flakeSprite = (() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 32;
    const ctx = canvas.getContext("2d");
    const glow = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "rgba(255,255,255,1)");
    glow.addColorStop(0.45, "rgba(255,255,255,.85)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 32, 32);
    return canvas;
  })();

  const addSnow = (overlay) => {
    if (overlay.__snow) return;
    overlay.__snow = true;
    const canvas = document.createElement("canvas");
    canvas.className = "ll-snow";
    overlay.prepend(canvas);
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let lastTime = performance.now();

    // a new flake at height y (anywhere on screen when y is missing); 35% are big, fast and bright
    const makeFlake = (y) => {
      const big = Math.random() < 0.35;
      return {
        x: Math.random() * width,
        y: y ?? Math.random() * height,
        r: big ? 2.2 + 2.2 * Math.random() : 0.9 + 1.4 * Math.random(),
        v: big ? 38 + 30 * Math.random() : 14 + 16 * Math.random(),
        a: big ? 0.9 : 0.45 + 0.3 * Math.random(),
        ph: 6.3 * Math.random(),
        sw: 8 + 18 * Math.random(),
      };
    };

    const drawFrame = (now) => {
      if (!overlay.isConnected) return;
      // resized (or first frame): fit the canvas and make one flake per 2600 square pixels
      if (overlay.clientWidth !== width || overlay.clientHeight !== height) {
        const pixelRatio = Math.min(2, devicePixelRatio || 1);
        width = overlay.clientWidth;
        height = overlay.clientHeight;
        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        flakes = Array.from({ length: Math.round((width * height) / 2600) }, () => makeFlake());
      }
      const seconds = Math.min(0.05, (now - lastTime) / 1e3);
      lastTime = now;
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.v * seconds;
        flake.ph += seconds;
        if (flake.y > height + 6) Object.assign(flake, makeFlake(-6));
        ctx.globalAlpha = flake.a;
        ctx.drawImage(flakeSprite, flake.x + Math.sin(flake.ph) * flake.sw - 2 * flake.r, flake.y - 2 * flake.r, 4 * flake.r, 4 * flake.r);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(drawFrame);
    };
    requestAnimationFrame(drawFrame);
  };

  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType === 1 && node.classList.contains("ll-fl")) addSnow(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
}

// After switching lives the page reloads behind a loading screen: fade it out once the page is ready.
{
  let fadeIn = false;
  try {
    fadeIn = sessionStorage.getItem("bitlifepp-fl-fadein") === "1";
    sessionStorage.removeItem("bitlifepp-fl-fadein");
  } catch {}
  if (fadeIn) {
    const overlay = document.createElement("div");
    overlay.id = "lifeLoadIn";
    overlay.className = "ll-fl on";
    overlay.innerHTML = FL_LOADER_HTML;
    document.querySelector(".phone").append(overlay);
    const fadeOut = () => {
      overlay.style.transition = "opacity .35s"; // [boot] one short fade once the game is ready
      overlay.classList.add("gone");
      setTimeout(() => overlay.remove(), 400);
    };
    if (window.NBL_BOOT) {
      NBL_BOOT.ready.then(fadeOut); // when the game and its mods have really loaded
    } else if (document.readyState !== "loading") {
      setTimeout(fadeOut, 0);
    } else {
      addEventListener("DOMContentLoaded", fadeOut, { once: true });
    }
  }
}

// =====================================================================================================
// 3. PENGUIN INTRO (SWITCHED OFF)
// =====================================================================================================
// An ASCII-art penguin that gets hit by a snowball, then the credits drip in. Not shown any more
// (SHOW_PENGUIN_INTRO is false), but kept working.

const PENGUIN = [
  "              @@@       @@              ",
  "             @@@@      @@@@             ",
  "      @@@     @@@@    @@@@              ",
  "     @@@@    @@@@@@@@@@@@ ::            ",
  "       @@@@@@@@@@@@@@@@@@........       ",
  "        @@@@@@@@@::...    :........     ",
  "     @@@@ @@............-      .....:   ",
  "   @@@@@ ................-       :....  ",
  "  @@@@  .................-         ...: ",
  " @@@@   .................           ...:",
  "@@@@@   :..............:            :...",
  "@@@@     :............. ::     ...  -...",
  "@@@@       ..........: ....  ...... -...",
  "@@@@      :.......:: ..... ........=:...",
  "@@@@@     ..............:.......... ...:",
  " @@@@@    :...........:...........-:... ",
  "  @@@@@    ..................:...::...  ",
  "    @@@@@   .................-......:   ",
  "      @@@@@@  .............: ......     ",
  "        @@@@@@@@@::.....:    ...:       ",
  "            @@@@@@                      ",
];

/** Counter so every letter wrapped by chs() gets its own animation index. */
let chN = 0;

/** Wraps every letter of text in its own span (spaces stay plain), numbered for staggered animation. */
const chs = (text) =>
  [...text].map((letter) => (letter === " " ? " " : `<span class="ch" style="--i:${chN++}">${letter}</span>`)).join("");

function showPenguin() {
  chN = 0;
  const root = document.createElement("div");
  root.id = "penguin";
  root.innerHTML = `<canvas class="pg-snow"></canvas>\n      <div class="pg-stage"><pre class="pg-ball"></pre><pre class="pg-pow"></pre><pre class="pg-art"></pre></div>\n      <div class="pg-white"></div><div class="pg-cred"><div class="pg-type">${chs("BitLife recreated by Nan089111 and Itzbloodie")}</div>\n      <div class="pg-links"><b>${chs("Please look at READ ME .TXT")}</b></div></div>`;
  document.querySelector(".phone").append(root);
  const art = root.querySelector(".pg-art");
  const snowCanvas = root.querySelector(".pg-snow");
  const snowCtx = snowCanvas.getContext("2d");
  const pixelRatio = window.devicePixelRatio || 1;
  snowCanvas.width = root.clientWidth * pixelRatio;
  snowCanvas.height = root.clientHeight * pixelRatio;

  // --- pink snow in the background
  const makeFlake = (fromTop) => {
    const size = 0.8 + 2.6 * Math.random();
    return {
      x: Math.random() * snowCanvas.width,
      y: fromTop ? -10 * pixelRatio : Math.random() * snowCanvas.height,
      r: size * pixelRatio,
      vy: (0.35 + 0.32 * size) * pixelRatio,
      sway: 6.28 * Math.random(),
      sw: 0.4 + 0.9 * Math.random(),
      a: 0.45 + 0.5 * Math.random(),
    };
  };
  const flakes = Array.from({ length: 90 }, () => makeFlake(false));
  const drawSnow = () => {
    if (!root.isConnected) return;
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    for (const flake of flakes) {
      flake.y += flake.vy;
      flake.sway += 0.02;
      flake.x += Math.sin(flake.sway) * flake.sw * pixelRatio * 0.5;
      if (flake.y > snowCanvas.height + 10) Object.assign(flake, makeFlake(true));
      snowCtx.globalAlpha = flake.a;
      snowCtx.fillStyle = "#ff00ff";
      snowCtx.beginPath();
      snowCtx.arc(flake.x, flake.y, flake.r, 0, 6.283);
      snowCtx.fill();
    }
    requestAnimationFrame(drawSnow);
  };
  requestAnimationFrame(drawSnow);

  // --- the penguin is "typed" in over 2.2 seconds, a diagonal wave of random symbols ahead of it
  const artWidth = Math.max(...PENGUIN.map((row) => row.length));
  const rows = PENGUIN.map((row) => row.padEnd(artWidth));
  const NOISE = ".:-=+*#%@";
  const revealEnd = artWidth + 2 * rows.length;
  const startTime = performance.now();
  let stopped = false;
  let timers = [];
  const drawTimer = setInterval(() => {
    const front = Math.min(1, (performance.now() - startTime) / 2200) * (revealEnd + 8);
    art.textContent = rows
      .map((row, y) =>
        [...row]
          .map((letter, x) => {
            if (letter === " ") return " ";
            const position = x + 2 * y;
            return position < front - 8 ? letter : position < front ? NOISE[Math.floor(9 * Math.random())] : " ";
          })
          .join(""),
      )
      .join("\n");
    if (front >= revealEnd + 8) {
      clearInterval(drawTimer);
      root.classList.add("drawn");
      throwBall();
    }
  }, 33);
  const stage = root.querySelector(".pg-stage");
  const ball = root.querySelector(".pg-ball");
  const pow = root.querySelector(".pg-pow");
  const whiteFlash = root.querySelector(".pg-white");
  ball.textContent = "  *  \n *** \n*****\n * * \n*   *";
  pow.textContent = " .'*'.\n*:@@@:*\n '.*.'";
  const later = (delay, step) => timers.push(setTimeout(step, delay));

  // --- a snowball flies in from the left and hits the penguin, the camera follows it
  const throwBall = () => {
    if (stopped) return;
    const artWidthPx = art.offsetWidth;
    const hitX = 0.12 * artWidthPx;
    const hitY = art.offsetTop + 0.14 * art.offsetHeight;
    const startPos = [0.95 * -artWidthPx, hitY + 150];
    const midPos = [0.45 * -artWidthPx, hitY - 40];
    const hitPos = [hitX, hitY];
    const ballCenterX = ball.offsetLeft + ball.offsetWidth / 2;
    const ballCenterY = ball.offsetTop + ball.offsetHeight / 2;
    const stageCenterX = stage.offsetWidth / 2;
    const stageCenterY = stage.offsetHeight / 2;
    // the stage transform that zooms in on the ball at position [x, y]
    const zoomOn = ([x, y], scale) =>
      `translate(${stageCenterX - (ballCenterX + x) * scale}px, ${stageCenterY - (ballCenterY + y) * scale}px) scale(${scale})`;
    const FLIGHT_MS = 1250;
    later(250, () => {
      ball.style.opacity = 1;
      ball.animate(
        [
          { transform: `translate(${startPos[0]}px, ${startPos[1]}px) rotate(0)` },
          { transform: `translate(${midPos[0]}px, ${midPos[1]}px) rotate(-260deg)` },
          { transform: `translate(${hitPos[0]}px, ${hitPos[1]}px) rotate(-520deg)` },
        ],
        { duration: FLIGHT_MS, easing: "cubic-bezier(.35,.05,.7,1)", fill: "forwards" },
      );
      stage.animate(
        [
          { transform: "translate(0,0) scale(1)" },
          { transform: zoomOn(midPos, 1.7) },
          { transform: zoomOn(hitPos, 3.6) },
        ],
        { duration: FLIGHT_MS, easing: "cubic-bezier(.35,.05,.7,1)", fill: "forwards" },
      );
    });
    // the hit: the ball bursts, a "pow" appears, white flash and a little shake
    later(1500, () => {
      ball.animate([{ transform: `translate(${hitPos[0]}px, ${hitPos[1]}px) rotate(-520deg) scale(1)`, opacity: 1 }, { transform: `translate(${hitPos[0]}px, ${hitPos[1]}px) rotate(-650deg) scale(2.6)`, opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" });
      pow.style.cssText = `opacity:1;transform:translate(${hitX}px, ${hitY}px)`;
      pow.animate(
        [
          { transform: `translate(${hitX}px, ${hitY}px) scale(.4)` },
          { transform: `translate(${hitX}px, ${hitY}px) scale(1.15)` },
          { transform: `translate(${hitX}px, ${hitY}px) scale(1)` },
        ],
        { duration: 260, fill: "forwards" },
      );
      whiteFlash.animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 380, easing: "ease-out" });
      stage.animate(
        [
          { transform: `${zoomOn(hitPos, 3.6)} translate(0,0)` },
          { transform: `${zoomOn(hitPos, 3.6)} translate(-3px,2px)` },
          { transform: `${zoomOn(hitPos, 3.6)} translate(3px,-2px)` },
          { transform: `${zoomOn(hitPos, 3.6)} translate(0,0)` },
        ],
        { duration: 260, fill: "forwards" },
      );
    });
    // zoom back out, then the credits drip in
    later(2150, () =>
      stage.animate([{ transform: zoomOn(hitPos, 3.6) }, { transform: "translate(0,0) scale(1)" }], {
        duration: 1e3,
        easing: "cubic-bezier(.6,0,.3,1)",
        fill: "forwards",
      }),
    );
    later(3200, dripCredits);
  };

  // --- bits of snow fly from the "pow" to each letter of the credits and light it up
  const dripCredits = () => {
    if (stopped) return;
    const rootBox = root.getBoundingClientRect();
    const powBox = pow.getBoundingClientRect();
    const letters = [...root.querySelectorAll(".pg-cred .ch")];
    let longest = 0;
    letters.forEach((letter, index) => {
      const letterBox = letter.getBoundingClientRect();
      const drop = document.createElement("span");
      drop.className = "pg-drip";
      drop.textContent = any([".", ":", "*", "o", "°"]);
      const fromX = powBox.left - rootBox.left + powBox.width * (0.2 + 0.6 * Math.random());
      const fromY = powBox.top - rootBox.top + 0.7 * powBox.height;
      const toX = letterBox.left - rootBox.left + letterBox.width / 2 - 4;
      const toY = letterBox.top - rootBox.top + 0.25 * letterBox.height;
      drop.style.left = fromX + "px";
      drop.style.top = fromY + "px";
      root.append(drop);
      const duration = 650 + 450 * Math.random();
      const delay = 28 * index + 120 * Math.random();
      longest = Math.max(longest, duration + delay);
      const land = () => {
        if (!drop.isConnected) return;
        drop.remove();
        letter.classList.add("on", "frost");
        setTimeout(() => letter.classList.remove("frost"), 70);
      };
      drop.animate(
        [
          { transform: "translate(0,0) scale(.6)", opacity: 0 },
          { transform: `translate(${0.15 * (toX - fromX)}px, 10px) scale(1)`, opacity: 1, offset: 0.15 },
          { transform: `translate(${toX - fromX}px, ${toY - fromY}px) scale(1.2)`, opacity: 1 },
        ],
        { duration: duration, delay: delay, easing: "cubic-bezier(.45,0,1,1)", fill: "both" },
      ).onfinish = land;
      timers.push(setTimeout(land, duration + delay + 80)); // in case onfinish never fires
    });
    pow.animate([{ opacity: 1 }, { opacity: 0 }], { duration: longest, fill: "forwards" });
    timers.push(setTimeout(close, longest + 3600));
  };

  const close = () => {
    if (stopped) return;
    stopped = true;
    clearInterval(drawTimer);
    timers.forEach((timer) => {
      clearTimeout(timer);
      clearInterval(timer);
    });
    root.classList.add("out");
    setTimeout(() => root.remove(), 600);
  };
  root.addEventListener("click", (event) => {
    if (!event.target.closest("a")) close();
  });
}

// =====================================================================================================
// 4. THE GAME STATE AND THE PICKED LIFE
// =====================================================================================================

/**
 * Everything about the current life. These starting numbers are placeholders: the real ones are set
 * a little later (02-avatar-and-faces.js sets age, money and stats when the life is born).
 */
const state = { age: 83, money: 2707641, stats: { Happiness: 59, Health: 97, Smarts: 52, Looks: 88 } };

/** The life chosen on the start screen (gender, name, country, ...), or null. Read once, then removed. */
const PICK = (() => {
  try {
    const pick = JSON.parse(localStorage.getItem("bitlifepp-pick") || "null");
    localStorage.removeItem("bitlifepp-pick");
    return pick;
  } catch {
    return null;
  }
})();

/** True when no life was picked: the start screen (character picker) is showing. */
const PICKING = !PICK;

/** With no new pick, the id of the saved life to resume. */
const RESUME_ID = PICK
  ? null
  : (() => {
      try {
        return localStorage.getItem("bitlifepp-active");
      } catch {
        return null;
      }
    })();

state.gender = PICK && PICK.g === "f" ? "f" : "m";

/** The player's gender now ("m" or "f"). */
const PG = () => state.gender;

/** The player's sex at birth. */
const BIO = () => state.birthGender || state.gender;

// =====================================================================================================
// 5. ROYALTY RANKS
// =====================================================================================================

/** Countries that still have a royal family. */
const ROYAL_LANDS = ["gb", "es", "nl", "be", "dk", "se", "no", "jp", "sa", "th", "ma", "jo", "mc", "kw", "qa", "my", "ae"];

/**
 * Royal and noble ranks, lowest first.
 * m / f = title for a man / woman, pay = yearly allowance, fame = fame level,
 * ico = icon, crown = [crown accessory for a man, for a woman].
 */
const ROY_RANKS = {
  baron: { m: "Baron", f: "Baroness", pay: 15e4, fame: 55, ico: "royal/crest.png", crown: ["headwear100003", "headwear100103"] },
  viscount: { m: "Viscount", f: "Viscountess", pay: 3e5, fame: 60, ico: "royal/crest.png", crown: ["headwear100003", "headwear100103"] },
  earl: { m: "Earl", f: "Countess", pay: 6e5, fame: 65, ico: "royal/crest.png", crown: ["headwear100003", "headwear100103"] },
  marquess: { m: "Marquess", f: "Marchioness", pay: 1e6, fame: 70, ico: "royal/crest.png", crown: ["headwear100003", "headwear100103"] },
  duke: { m: "Duke", f: "Duchess", pay: 2e6, fame: 78, ico: "royal/crown.png", crown: ["headwear100002", "headwear100102"] },
  prince: { m: "Prince", f: "Princess", pay: 45e5, fame: 88, ico: "royal/crown.png", crown: ["headwear100002", "headwear100102"] },
  monarch: { m: "King", f: "Queen", pay: 1e7, fame: 96, ico: "royal/monarch.png", crown: ["headwear100001", "headwear100101"] },
};
const ROY_ORDER = Object.keys(ROY_RANKS);

/** Ranks you can be given (everything but monarch). */
const ROY_PICKABLE = ROY_ORDER.filter((rank) => rank !== "monarch");

/** The title of a rank for a gender: royWord("duke", "f") is "Duchess". */
function royWord(rank, gender) {
  return ROY_RANKS[rank][gender === "f" ? "f" : "m"];
}

// =====================================================================================================
// 6. CURRENCIES
// =====================================================================================================

/** Money symbol for each country code. Countries not listed use "$". */
const CURRENCY = {
  // Latin America, the Caribbean and the remaining countries: local symbol instead of "$"
  us: "$", ca: "C$", mx: "MX$", ar: "AR$", cl: "CL$", co: "COL$", pe: "S/", uy: "$U",
  py: "₲", bo: "Bs ", ve: "Bs.S ", ec: "US$", do: "RD$", cu: "CUP$", pr: "US$", gt: "Q",
  ni: "C$", cr: "₡", pa: "B/.", sv: "US$", ht: "G ", jm: "J$", bs: "B$", bz: "BZ$",
  gy: "G$", aw: "Afl ", au: "A$", nz: "NZ$", hk: "HK$", sg: "S$", tw: "NT$", mn: "₮",
  kz: "₸", ge: "₾", rs: "din ", lb: "LBP ", sy: "SYP ", iq: "IQD ", ir: "IRR ", af: "Af ",
  ao: "Kz ", cd: "FC ", dj: "Fdj ", dz: "DA ", et: "Br ", tn: "DT ", ug: "USh ", zw: "Z$",
  ws: "T$", pg: "K ", gb: "£", jp: "¥", cn: "¥", in: "₹", kr: "₩", ru: "₽",
  ng: "₦", ph: "₱", tr: "₺", il: "₪", ua: "₴", vn: "₫", th: "฿", br: "R$",
  za: "R", ch: "CHF ", se: "kr ", no: "kr ", dk: "kr ", is: "kr ", pl: "zł ", cz: "Kč ",
  hu: "Ft ", ro: "lei ", eg: "E£", sa: "SR ", ae: "AED ", qa: "QR ", kw: "KD ", id: "Rp ",
  my: "RM ", pk: "₨", bd: "৳", lk: "Rs ", np: "Rs ", ke: "KSh ", gh: "₵", ma: "MAD ",
  jo: "JD ", ag: "EC$", al: "L ", am: "֏", az: "₼", ba: "KM ", bb: "Bds$", bf: "FCFA ",
  bg: "лв ", bh: "BD ", bi: "FBu ", bj: "FCFA ", bn: "B$", bt: "Nu ", bw: "P ", by: "Br ",
  cf: "FCFA ", cg: "FCFA ", ci: "FCFA ", cm: "FCFA ", cv: "CVE ", dm: "EC$", er: "Nfk ", fj: "FJ$",
  fm: "$", ga: "FCFA ", gd: "EC$", gm: "D ", gn: "FG ", gq: "FCFA ", gw: "FCFA ", hn: "L ",
  kg: "som ", kh: "៛", ki: "A$", km: "CF ", kn: "EC$", kp: "₩", la: "₭", lc: "EC$",
  li: "CHF ", lr: "L$", ls: "L ", ly: "LD ", md: "L ", mg: "Ar ", mh: "$", mk: "ден ",
  ml: "FCFA ", mm: "K ", mr: "UM ", mu: "Rs ", mv: "Rf ", mw: "MK ", mz: "MT ", na: "N$",
  ne: "FCFA ", nr: "$", om: "OMR ", ps: "₪", pw: "$", rw: "RWF ", sb: "SI$", sc: "SR ",
  sd: "SDG ", sl: "Le ", sn: "FCFA ", so: "Sh ", sr: "SRD ", ss: "SSP ", st: "Db ", sz: "E ",
  td: "FCFA ", tg: "FCFA ", tj: "SM ", tl: "$", tm: "TMT ", to: "T$", tt: "TT$", tv: "A$",
  tz: "TSh ", uz: "som ", vc: "EC$", vu: "VT ", ye: "YR ", zm: "ZK ",
  // the euro countries
  ...Object.fromEntries(
    "at be cy de ee es fi fr gr hr ie it lt lu lv mt nl pt si sk ad mc sm va me xk"
      .split(" ")
      .map((code) => [code, "€"]),
  ),
};

/** The money symbol of the country you live in. */
function cur() {
  return CURRENCY[state.country] || "$";
}

// [content packs] true when the pack is on (or the loader is missing)
function packOn(id) {
  return !window.CONTENT_PACKS || window.CONTENT_PACKS.isOn({ id });
}

// [Local Currency pack] units of local money per US dollar; 1 when the pack is off or missing, and in old eras
function fxRate() {
  const packWorks =
    window.FL_FX &&
    !(typeof isOldEra === "function" && isOldEra()) &&
    !(window.CONTENT_PACKS && !window.CONTENT_PACKS.isOn({ id: "local-currency" }));
  return packWorks ? window.FL_FX.rate(state.country) : 1;
}

// =====================================================================================================
// 7. PRICES AND WAGES BY COUNTRY AND ERA
// =====================================================================================================
// All prices and wages in the game are written in US dollars of 2026 and scaled here:
//  - PRICE_LVL: how expensive everyday things are in each country (US = 1)
//  - WAGE_LVL:  how much jobs pay in each country (US = 1)
//  - ERA_LVL:   in the 1800s era, how much things cost in that year compared to 2026

/** Price level of each country (US = 1). Countries not listed count as 1. */
const PRICE_LVL = {
  us: 1, ad: 0.85, ae: 0.7, af: 0.25, ao: 0.45, ar: 0.4, at: 0.85, au: 0.9, aw: 0.8, bd: 0.3,
  be: 0.85, bo: 0.35, br: 0.5, bs: 0.95, bz: 0.55, ca: 0.85, cd: 0.45, ch: 1.2, cl: 0.55, cn: 0.55,
  co: 0.35, cr: 0.6, cu: 0.4, cz: 0.6, de: 0.85, dj: 0.5, dk: 1.05, do: 0.45, dz: 0.3, ec: 0.45,
  ee: 0.7, eg: 0.2, es: 0.7, et: 0.3, fi: 0.9, fr: 0.85, gb: 0.85, ge: 0.35, gr: 0.65, gt: 0.45,
  gy: 0.45, hk: 0.8, hr: 0.6, ht: 0.55, hu: 0.5, id: 0.3, ie: 0.95, il: 0.95, in: 0.25, iq: 0.4,
  ir: 0.2, it: 0.75, jm: 0.65, jo: 0.5, jp: 0.65, ke: 0.4, kr: 0.7, kw: 0.55, kz: 0.35, lb: 0.5,
  ma: 0.4, mc: 1.1, mn: 0.3, mx: 0.55, my: 0.4, ng: 0.3, ni: 0.4, nl: 0.9, no: 1.1, np: 0.3,
  nz: 0.9, pa: 0.5, pe: 0.45, pg: 0.6, ph: 0.4, pk: 0.25, pl: 0.5, pr: 0.85, pt: 0.65, py: 0.4,
  qa: 0.7, ro: 0.45, rs: 0.45, ru: 0.4, sa: 0.55, se: 0.9, sg: 0.85, sk: 0.6, sv: 0.5, sy: 0.2,
  th: 0.4, tn: 0.3, tr: 0.35, tw: 0.55, ua: 0.3, ug: 0.35, uy: 0.7, ve: 0.45, vn: 0.35, ws: 0.6,
  za: 0.45, zw: 0.5,
};

/** [year, price level] for the 1800s era. Years in between are blended in a straight line. */
const ERA_LVL = [
  [1800, 0.005],
  [1830, 0.0055],
  [1860, 0.006],
  [1870, 0.0065],
  [1899, 0.008],
  [1910, 0.01],
  [1920, 0.02],
  [1940, 0.03],
  [1950, 0.05],
  [1960, 0.08],
  [1970, 0.12],
  [1980, 0.25],
  [1990, 0.4],
  [2e3, 0.55],
  [2010, 0.7],
  [2020, 0.85],
  [2026, 1],
];

/** How expensive things are this year compared to 2026. Always 1 outside the 1800s era. */
function eraLvl() {
  if (state.era !== "1800s") return 1;
  const year = state.birthYear + state.age;
  if (year <= ERA_LVL[0][0]) return ERA_LVL[0][1];
  for (let i = 1; i < ERA_LVL.length; i++) {
    if (year <= ERA_LVL[i][0]) {
      const [prevYear, prevLevel] = ERA_LVL[i - 1];
      const [nextYear, nextLevel] = ERA_LVL[i];
      return prevLevel + ((nextLevel - prevLevel) * (year - prevYear)) / (nextYear - prevYear);
    }
  }
  return 1;
}

/** A modern price turned into an old-era price (and into pounds in Britain). Whole numbers from 20 up, else cents. */
function eraPrice(price) {
  const oldPrice = (price * eraLvl()) / (ERA_FX[cur()] || 1);
  return oldPrice >= 20 ? Math.round(oldPrice) : Math.max(0.01, Math.round(100 * oldPrice) / 100);
}

/** In the 1800s, a positive price turned into an old-era price. Otherwise unchanged. */
const ep = (price) => (state.era === "1800s" && price > 0 ? eraPrice(price) : price);

/** A price in this country: scaled by its price level and rounded to 5 (at least 5). Old-era price in the 1800s. */
const localPrice = (price) =>
  state.era === "1800s" ? eraPrice(price) : Math.max(5, 5 * Math.round((price * (PRICE_LVL[state.country] || 1)) / 5));

/** Wage level of each country (US = 1). Countries not listed use their price level to the power 2.2. */
const WAGE_LVL = {
  us: 1, ad: 0.75, ae: 0.7, af: 0.015, ao: 0.05, ar: 0.12, at: 0.8, au: 0.95, aw: 0.45, bd: 0.03,
  be: 0.85, bo: 0.07, br: 0.13, bs: 0.45, bz: 0.12, ca: 0.8, cd: 0.01, ch: 1.3, cl: 0.17, cn: 0.2,
  co: 0.09, cr: 0.17, cu: 0.015, cz: 0.32, de: 0.85, dj: 0.04, dk: 1, do: 0.1, dz: 0.05, ec: 0.1,
  ee: 0.3, eg: 0.035, es: 0.45, et: 0.012, fi: 0.75, fr: 0.7, gb: 0.75, ge: 0.1, gr: 0.3, gt: 0.08,
  gy: 0.1, hk: 0.65, hr: 0.27, ht: 0.015, hu: 0.25, id: 0.05, ie: 0.9, il: 0.75, in: 0.04, iq: 0.08,
  ir: 0.04, it: 0.55, jm: 0.1, jo: 0.1, jp: 0.55, ke: 0.04, kr: 0.6, kw: 0.7, kz: 0.1, lb: 0.05,
  ma: 0.06, mc: 1.2, mn: 0.07, mx: 0.14, my: 0.15, ng: 0.025, ni: 0.05, nl: 0.85, no: 1.05, np: 0.03,
  nz: 0.7, pa: 0.2, pe: 0.1, pg: 0.05, ph: 0.06, pk: 0.025, pl: 0.3, pr: 0.5, pt: 0.3, py: 0.08,
  qa: 0.85, ro: 0.22, rs: 0.17, ru: 0.15, sa: 0.45, se: 0.7, sg: 0.9, sk: 0.27, sv: 0.07, sy: 0.01,
  th: 0.1, tn: 0.06, tr: 0.15, tw: 0.35, ua: 0.08, ug: 0.015, uy: 0.2, ve: 0.015, vn: 0.07, ws: 0.06,
  za: 0.15, zw: 0.02,
};

/** Wage inflation: 3% a year (or `rate`) from 2026 back to this year. 1 in the 1800s era. */
const inflFx = (rate) => {
  if (state.era === "1800s" || state.birthYear == null) return 1;
  return Math.pow(rate || 1.03, state.birthYear + (state.age || 0) - 2026);
};

/** How much jobs pay in this country (US = 1). */
const wageLvl = () => WAGE_LVL[state.country] ?? (PRICE_LVL[state.country] || 1) ** 2.2;

/** A yearly salary in this country and year: rounded to 100 from 10,000 up, else to whole units (at least 1). */
const wage = (salary) => {
  const local = salary * wageLvl() * inflFx();
  if (local >= 1e4) return 100 * Math.round(local / 100);
  if (local >= 100) return Math.round(local);
  return Math.max(1, Math.round(local));
};

/** An hourly wage in this country and year, in cents (at least 0.01). */
const wageHr = (hourly) => Math.max(0.01, Math.round(hourly * wageLvl() * inflFx() * 100) / 100);

/** Extra car price multiplier in countries with heavy car taxes (or cheap cars). */
const CAR_TAX = {
  sg: 2.6, dk: 1.45, no: 1.2, il: 1.3, br: 1.3, ar: 1.35, tr: 1.3,
  in: 1.1, cn: 1.05, hk: 1.15, ae: 0.9, qa: 0.9, kw: 0.9, sa: 0.9,
};

/** Extra house price multiplier in countries with very expensive (hot) housing markets. */
const HOME_HOT = {
  hk: 2, sg: 1.5, ch: 1.4, gb: 1.25, cn: 1.9, kr: 1.3, mc: 2.5,
  il: 1.4, au: 1.15, nz: 1.15, ca: 1.05, in: 1.4, tw: 1.3,
};

/** Price multiplier for big purchases in this country: "house", "car", or anything else. */
const goodsLvl = (kind) => {
  const level = wageLvl();
  const country = state.country;
  if (kind === "house") return level ** 0.6 * (HOME_HOT[country] || 1);
  if (kind === "car") return level ** 0.35 * (CAR_TAX[country] || 1);
  return level ** 0.4;
};

/** The crown accessory for a rank and gender. */
function royCrown(rank, gender) {
  return ROY_RANKS[rank].crown[gender === "f" ? 1 : 0];
}

// =====================================================================================================
// 8. NAMES
// =====================================================================================================

/** First names already given out in this life, so new people get different names when possible. */
const usedFirst = new Set();

/** The name lists ({ m, f, last }) for a country (default: where you live). */
const namesOf = (country) => (window.NAMES_FOR && NAMES_FOR(country || state.country)) || NAME_POOL;

/** A random first name for gender "m" or "f", one nobody in this life has yet if possible. */
function uname(gender, country) {
  const names = namesOf(country)[gender];
  const unused = names.filter((name) => !usedFirst.has(name));
  const name = unused.length
    ? unused[Math.floor(Math.random() * unused.length)]
    : names[Math.floor(Math.random() * names.length)];
  usedFirst.add(name);
  return name;
}

/** A random last name for a country (default: where you live). */
const ulast = (country) => {
  const lastNames = namesOf(country).last;
  return lastNames[Math.floor(Math.random() * lastNames.length)];
};

// =====================================================================================================
// 9. STAT ICONS AND THE STATS BAR
// =====================================================================================================

/** For each stat: which emoji (file in stat-emoji/) to show for a value from 0 to 100. */
const STAT_EMOJI = {
  Happiness: (value) => {
    if (value >= 90) return "face-xd";
    if (value >= 70) return "face-smile";
    if (value >= 50) return "face-smirk";
    if (value >= 31) return "face-slight-smile";
    if (value >= 13) return "face-sad";
    return "face-sobbing";
  },
  Health: (value) => (value >= 13 ? "heart-red" : "heart-broken"),
  Smarts: (value) => {
    if (value >= 90) return "light-bulb";
    if (value >= 31) return "brain";
    return "face-silly";
  },
  Looks: (value) => {
    if (value >= 90) return "fire";
    if (value >= 50) return "sun";
    if (value >= 31) return "sun-behind-cloud";
    if (value >= 13) return "cloud";
    return "cloud-rain";
  },
  "Mental Health": (value) => {
    if (value >= 80) return "face-halo";
    if (value >= 55) return "face-slight-smile";
    if (value >= 31) return "face-sad-slightly";
    if (value >= 13) return "face-crying";
    return "face-nothing";
  },
  Insanity: (value) => {
    if (value >= 70) return "face-vomit";
    if (value >= 40) return "face-happy-devil";
    if (value >= 15) return "face-silly";
    return "brain";
  },
};

/** The emoji <img> for a stat at a value. */
const statIcon = (stat, value) =>
  `<img src="stat-emoji/${STAT_EMOJI[stat](value)}.png" alt="" style="width:24px;height:24px;vertical-align:middle">`;

/** An <img> of the emoji picture for an emoji character (file name = its code points). */
const apple = (emoji) =>
  `<img src="emoji/${[...emoji].map((char) => char.codePointAt(0).toString(16)).join("-")}.png" alt="${emoji}" style="width:20px;height:20px;vertical-align:middle">`;

/** Money in your main account plus every other bank account. */
function bankTotal() {
  return (state.money || 0) + (state.bankAccts || []).reduce((sum, account) => sum + (account.bal || 0), 0);
}

document.querySelector("#pray span").innerHTML =
  '<img src="stat-emoji/pray.png" alt="" style="width:26px;height:26px;vertical-align:middle">';

const stats = document.getElementById("stats");

/** One stat bar at `percent`, with an extra class for the fill ("low", "crit", "fame", ...). */
const statBar = (percent, fillClass) =>
  `<div class="bar"><div class="bi"><div class="fill ${fillClass}" style="width:${percent}%"><span class="fin${percent >= 75 ? " hi" : ""}">${percent}%</span></div></div><span class="pct${percent >= 75 ? " in" : ""}">${percent}%</span></div>`;

/** Draws the stats bar, the bank balance and cash. (02-avatar-and-faces.js wraps this to also redraw the avatar.) */
function renderStats() {
  // the fill class for a stat value: "crit" under 13, "low" under 31
  const statLevelClass = (value) => (value < 13 ? "crit" : value < 31 ? "low" : "");
  // the label line above a bar, with a warning sign when `warn` is true
  const statLabel = (name, icon, warn) =>
    `<div class="stat-l ${warn ? "warn" : ""}">${warn ? '<img class="w" src="stat-emoji/warning.png">' : ""}${name}<span class="e">${icon}</span></div>`;

  if (typeof bankWatch == "function") bankWatch();
  const balanceLabel = document.querySelector("#money + .lbl");
  if (balanceLabel) balanceLabel.textContent = state.era === "1800s" ? "Savings" : "Bank Balance";

  stats.innerHTML = "";
  for (const [name, value] of Object.entries(state.stats)) {
    const icon = statIcon(name, value);
    // a stat under 31 shows a "Boost!" button (once a year, from age 13, not dead or in prison)
    const canBoost =
      value < 31 && !state.dead && !state.prison && state.age >= 13 && (state.boosts || {})[name] !== state.age;
    let bar = statBar(value, statLevelClass(value));
    if (canBoost) {
      bar = bar.replace(
        '<div class="bar">',
        `<div class="bar boost"><div class="boost-tail" style="left:calc((100% - 44px) * ${Math.max(value, 1) / 100})"></div><img class="boost-btn" src="mkt/boost-btn.png" alt="Boost!" data-boost="${name}">`,
      );
    }
    stats.insertAdjacentHTML("beforeend", `${statLabel(name, icon, value < 13)}\n         ${bar}`);

    // Mental Health and Insanity go right after Health (unless the mental health mod is off)
    if (name === "Health" && !(window.FL_noMH && FL_noMH())) {
      const mind = mindOf();
      const mentalHealth = Math.round(mind.mh);
      const insanity = Math.round(mind.ins);
      stats.insertAdjacentHTML(
        "beforeend",
        statLabel("Mental Health", statIcon("Mental Health", mentalHealth), mentalHealth < 13) +
          statBar(mentalHealth, statLevelClass(mentalHealth)) +
          statLabel("Insanity", statIcon("Insanity", insanity), insanity >= 70) +
          statBar(insanity, "insane"),
      );
    }
  }

  // famous people get a Fame bar
  const famous = !!(state.art && state.art.fameOn);
  document.querySelector(".phone").classList.toggle("famous", famous);
  if (state.art && state.art.fameOn) {
    const fame = Math.min(100, Math.max(state.art.fame, (ftOn() && state.fameFloor) || 0));
    stats.insertAdjacentHTML(
      "beforeend",
      `<div class="stat-l">Fame<span class="e"><img src="stat-emoji/star.png" alt="" style="width:24px;height:24px;vertical-align:middle"></span></div>\n         ${statBar(
        fame,
        "fame",
      )}`,
    );
  }

  // the 1800s have a Respect bar
  if (state.era === "1800s") {
    const respect = Math.round(Math.max(0, Math.min(100, state.respect ?? 40)));
    stats.insertAdjacentHTML(
      "beforeend",
      `<div class="stat-l">Respect<span class="e"><img src="emoji/1f3a9.png" alt="" style="width:24px;height:24px;vertical-align:middle"></span></div>${statBar(respect, "fame")}`,
    );
  }

  // money without the symbol: converted by the Local Currency pack, cents only for small 1800s amounts
  const formatMoney = (amount) => {
    const rate = fxRate();
    if (rate !== 1) amount = Math.round((Number(amount) || 0) * rate * 100) / 100;
    return state.era === "1800s" && Math.abs(amount) < 1e3 && amount % 1
      ? amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : Math.round(amount).toLocaleString("en-US");
  };
  const moneyEl = document.getElementById("money");
  moneyEl.textContent = cur() + formatMoney(bankTotal());
  moneyEl.classList.toggle("zero", !bankTotal());
  const cashEl = document.getElementById("cash");
  if (cashEl) {
    cashEl.textContent = cur() + formatMoney(state.cash || 0);
    cashEl.classList.toggle("zero", !state.cash);
  }
  document.querySelector(".home").style.backgroundPosition = `0 -${stats.offsetHeight}px`;
  if (typeof sadWatch == "function") sadWatch();
}

// =====================================================================================================
// 10. MIND (MENTAL HEALTH AND INSANITY) AND THE LIFE LOG
// =====================================================================================================

/** Keeps a number between 0 and 100. */
const clamp = (value) => Math.max(0, Math.min(100, value));

/** The hidden mind stats { mh: mental health, ins: insanity, low, happy }, created on first use. */
const mindOf = () =>
  (state.mind ||= {
    mh: Math.min(100, ((state.stats && state.stats.Happiness) || 70) + 10),
    ins: 0,
    low: 0,
    happy: 0,
  });

/** Changes insanity and mental health (does nothing when the mental health mod is off). */
const mindBump = (insanityChange, mentalHealthChange = 0) => {
  if (window.FL_noMH && FL_noMH()) return;
  const mind = mindOf();
  mind.ins = clamp(mind.ins + insanityChange);
  mind.mh = clamp(mind.mh + mentalHealthChange);
};

/** The life log (the story of your life on the main screen). */
const log = document.getElementById("log");

// keep the log scrolled to the newest line
new MutationObserver(() => {
  log.scrollTop = log.scrollHeight;
}).observe(log, { childList: true, subtree: true });

// =====================================================================================================
// 11. YEARLY STAT DRIFT AND THE AGE BUTTON
// =====================================================================================================

/**
 * How much each stat changes on its own every year. Health, Smarts and Looks depend on your AGE
 * (the first argument), Happiness pulls a little towards 60. Stats not listed drift by -1 to +1.
 */
const STAT_DRIFT = {
  // young: -1 to +1 ... old: -1 to -4 a year
  Health: (age) => {
    if (age < 30) return Math.floor(3 * Math.random()) - 1;
    if (age < 50) return Math.floor(4 * Math.random()) - 2;
    if (age < 65) return -Math.floor(3 * Math.random());
    if (age < 80) return -Math.floor(4 * Math.random());
    return -1 - Math.floor(4 * Math.random());
  },
  // kids get smarter (-1 to +3), adults -1 to +1, from 70 -2 to +1
  Smarts: (age) => {
    if (age < 22) return Math.floor(5 * Math.random()) - 1;
    if (age < 70) return Math.floor(3 * Math.random()) - 1;
    return Math.floor(4 * Math.random()) - 2;
  },
  Looks: (age) => {
    if (age < 20) return Math.floor(6 * Math.random()) - 2;
    if (age < 40) return Math.floor(5 * Math.random()) - 2;
    if (age < 60) return Math.floor(5 * Math.random()) - 3;
    return -Math.floor(4 * Math.random());
  },
  // -2 to +2, plus a 35% chance of one step towards 60
  Happiness: (age, value) => Math.floor(5 * Math.random()) - 2 + (Math.random() < 0.35 ? Math.sign(60 - value) : 0),
};

// The Age button: one year older, a new year in the log, and the stats drift.
// (Many other files add their own Age button listeners after this one.)
document.getElementById("ageBtn").addEventListener("click", () => {
  state.age++;
  // [Game Features v2 pack] pandemic year check and yearly trip tick
  if (window.FL_CHECK_PANDEMIC_YEAR && packOn("game-features-v2")) window.FL_CHECK_PANDEMIC_YEAR();
  if (window.FL_VISIT_COUNTRY && packOn("game-features-v2")) window.FL_VISIT_COUNTRY._yearTick();
  log.insertAdjacentHTML(
    "beforeend",
    `<div class="year"><h3>Age: ${state.age} years<span class="yr"> (${state.birthYear + state.age})</span></h3></div>`,
  );
  for (const stat in state.stats) {
    const change = STAT_DRIFT[stat] ? STAT_DRIFT[stat](state.age, state.stats[stat]) : Math.floor(3 * Math.random()) - 1;
    state.stats[stat] = clamp(state.stats[stat] + change);
  }
  renderStats();
  log.scrollTop = log.scrollHeight;
});

// =====================================================================================================
// 12. SMALL UI HELPERS
// =====================================================================================================

const toast = document.getElementById("toast");

/** A simple message popup. */
function show(title, text) {
  notice(title, text, null, true);
}

function comingSoon() {
  // [mod] it used to say "Error / Error": it is a placeholder, not a failure
  notice("Coming soon", "This isn't available yet. Check back later!", null, true);
}
window.comingSoon = comingSoon;

// the bottom tabs that aren't made yet
document.querySelectorAll(".tab[data-tab]").forEach((tab) => tab.addEventListener("click", () => comingSoon()));
document.getElementById("pray").addEventListener("click", () => prayCard());

// =====================================================================================================
// 13. THE AVATAR CANVAS AND RANDOM LOOKS
// =====================================================================================================

// the player's face is drawn on a 250x250 canvas (see 02-avatar-and-faces.js)
const avatarImg = document.createElement("canvas");
avatarImg.className = "avatar";
avatarImg.width = avatarImg.height = 250;
document.querySelector(".avatar").replaceWith(avatarImg);

/** A random item of a list. */
const pickR = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * A random look for a person of `gender` and `age`: skin, eye and hair color, a face seed,
 * a beard for half of adult men, and sometimes a hairstyle from the hair pack (xHair):
 * men from 13: 15% a shaggy "west" style (50% in the 1800s); otherwise from age 8: 30% any pack hair.
 * With the Game Features v2 pack, looks depend on the country instead.
 */
const randomLook = (gender = "m", age = 0, country = null, city = null) =>
  window.FL_GET_LOCAL_LOOK && packOn("game-features-v2") // [Game Features v2 pack] country-based looks
    ? window.FL_GET_LOCAL_LOOK(gender, age, country, city)
    : {
        skin: pickR(["#f6d3b3", "#eebd94", "#d9a274", "#b97c50", "#8a5a3a", "#5e3d27"]),
        eyes: pickR(["#6b4226", "#4a2c17", "#3f7fbf", "#4f8a4b", "#8a6a3a", "#5b6b7a"]),
        hair: pickR(["#2a201b", "#5b3a22", "#8a5a2c", "#d8b26a", "#a8471f"]),
        seed: Math.floor(1e3 * Math.random()),
        beard: gender === "m" && age >= 18 && Math.random() < 0.5 ? 1 + Math.floor(13 * Math.random()) : 0,
        ...(gender === "m" && age >= 13 && Math.random() < (state.era === "1800s" ? 0.5 : 0.15)
          ? { xHair: `west${1 + Math.floor(10 * Math.random())}` }
          : state.era !== "1800s" && age >= 8 && Math.random() < 0.3 && typeof HAIR_PACK !== "undefined"
            ? { xHair: pickR(HAIR_PACK)[0] }
            : {}),
      };

// =====================================================================================================
// 14. BIRTH TRAITS (GENES) AND TALENTS
// =====================================================================================================

/**
 * Rare genetic traits you can be born with.
 *  id, name, col (color)     what it is
 *  h                         heritability in percent (used by the family tree)
 *  base                      chance to be born with it (a tenth of that for fOnly traits)
 *  pass                      chance to pass it on
 *  old                       what it's called in the 1800s
 *  fOnly                     almost only women have it
 *  fx                        stat changes when it's revealed
 *  desc, born, life          description, the birth sentence, and things that happened because of it
 */
const BIRTH_TRAITS = [
  {
    id: "rhnull",
    name: "Rh-null Blood",
    col: "#d32f2f",
    h: 90,
    base: 0.05,
    pass: 0.05,
    old: "strange blood",
    desc: '"Golden blood": missing every Rh antigen. Fewer than 50 people on Earth have it, and they can only get blood from another Rh-null donor.',
    born: 'I was born with Rh-null "golden blood", one of the rarest blood types on Earth.',
    life: [
      "banked a supply of blood in case a transfusion was ever needed",
      "got letters from scientists all over the world asking for a sample",
      "stayed extra careful, knowing almost no donor on Earth could help",
    ],
  },
  {
    id: "heterochromia",
    name: "Heterochromia",
    col: "#3f7fbf",
    h: 60,
    base: 0.05,
    pass: 0.05,
    old: "odd eyes",
    fx: { Looks: 5 },
    desc: "Two different colored eyes.",
    born: "I was born with heterochromia: my eyes are two different colors.",
    life: [
      "got asked about the two-colored eyes by almost everyone",
      "heard again and again that the eyes were the best feature",
      'got nicknamed "Odd Eyes" at school',
    ],
  },
  {
    id: "supertaster",
    name: "Super Taster",
    col: "#e91e63",
    h: 70,
    base: 0.05,
    pass: 0.05,
    old: "a picky palate",
    desc: "Extra taste buds: bitter foods like coffee, broccoli and dark chocolate taste far stronger than they do for everyone else.",
    born: "I was born a super taster: flavors hit me much harder than other people.",
    life: [
      "could never stand broccoli, no matter how it was cooked",
      "became the best cook in the family",
      "could taste one wrong ingredient in any dish",
    ],
  },
  {
    id: "chimera",
    name: "Chimera Body",
    col: "#8e24aa",
    h: 5,
    base: 0.01,
    pass: 0.04,
    old: "a monstrous birth",
    desc: "Two sets of DNA in one body, from twin embryos that fused before birth. Here it shows as a second head.",
    born: "I was born a chimera: two sets of DNA in one body, and two heads.",
    life: [
      "turned heads everywhere (with both heads)",
      "had doctors writing papers about the case",
      "got into more arguments with the other head than with anyone else",
    ],
  },
  {
    id: "lrp5",
    name: "LRP5 Super Bones",
    col: "#5c6bc0",
    h: 50,
    base: 0.05,
    pass: 0.05,
    old: "iron bones",
    fx: { Health: 10 },
    desc: "A rare LRP5 gene mutation that makes bones extremely dense and almost impossible to break.",
    born: "I was born with the LRP5 gene: my bones are almost unbreakable.",
    life: [
      "walked away from a fall that should have broken every bone",
      "never broke a single bone, ever",
      "kept sinking straight to the bottom of the swimming pool",
    ],
  },
  {
    id: "hypertrichosis",
    name: "Werewolf Syndrome",
    col: "#795548",
    h: 50,
    base: 0.05,
    pass: 0.05,
    old: "the wolf-man curse",
    fx: { Looks: -15 },
    desc: "Hypertrichosis: thick hair grows all over the face and body.",
    born: "I was born with werewolf syndrome: hair covers my whole face.",
    life: [
      "got stared at in the street every single day",
      "got offered a job in a travelling circus",
      "learned to laugh along with the werewolf jokes",
    ],
  },
  {
    id: "hivimmune",
    name: "HIV Immunity",
    col: "#1e88e5",
    h: 90,
    base: 0.05,
    pass: 0.05,
    old: "a lucky constitution",
    fx: { Health: 3 },
    desc: "Two copies of the CCR5-Δ32 gene, which blocks the main way HIV gets into cells.",
    born: "I was born with two copies of CCR5-Δ32: I'm naturally immune to HIV.",
    life: [
      "got asked to help with HIV research",
      "got a letter from a lab asking for a blood sample",
      "stayed healthy through epidemics that hit everyone else",
    ],
  },
  {
    id: "tetrachromacy",
    name: "Tetrachromacy",
    col: "#00acc1",
    h: 60,
    base: 0.05,
    pass: 0.05,
    old: "a painter's eye",
    fOnly: 1,
    fx: { Smarts: 3 },
    desc: "A fourth kind of color cone in the eyes: sees up to 100 times more colors than most people. Almost always women.",
    born: "I was born a tetrachromat: I can see colors other people can't.",
    life: [
      "could tell apart colors nobody else could see",
      'painted with colors people called "impossible"',
      "won every argument about what color something was",
    ],
  },
  {
    id: "dec2",
    name: "DEC2 Short Sleeper",
    col: "#3949ab",
    h: 80,
    base: 0.05,
    pass: 0.05,
    old: "a restless sleeper",
    fx: { Smarts: 5 },
    desc: "A DEC2 gene mutation that means feeling fully rested after only 4–6 hours of sleep.",
    born: "I was born with the DEC2 gene: I only need about 5 hours of sleep.",
    life: [
      "got up before everyone else and went to bed after them",
      "got twice as much done as everyone else",
      "used the extra hours to read every book in the house",
    ],
  },
];

/** Birth traits by id. */
const BT = Object.fromEntries(BIRTH_TRAITS.map((trait) => [trait.id, trait]));

/** Talents you can be born with (picked on the start screen): name, icon, and stat bonuses at birth. */
const TALENTS = {
  acting: { name: "Acting", ico: "talent/acting.png", fx: { Looks: 5, Happiness: 5 } },
  crime: { name: "Crime", ico: "talent/crime.png", fx: { Smarts: 3 } },
  dealing: { name: "Dealing", ico: "talent/dealing.png", fx: { Smarts: 3 } },
  modeling: { name: "Modeling", ico: "talent/modeling.png", fx: { Looks: 15 } },
  music: { name: "Music", ico: "talent/music.png", fx: { Happiness: 8, Smarts: 4 } },
  sports: { name: "Sports", ico: "talent/sports.png", fx: { Health: 12 } },
};
