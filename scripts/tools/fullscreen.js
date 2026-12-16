// Full screen: the top-bar button turns it on and off. Nothing goes full screen on its own.
// iPhone and iPad pages have no Fullscreen API (iPad has it since 16.4, iPhone does not), so there the
// button only explains the one way to get a real full screen: add the game to the Home Screen.
(() => {
  const root = document.documentElement;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  const button = document.getElementById("fsBtn");
  if (!button) return;

  // Phones: hide the system status bar (time, wifi, battery) so it never covers the game buttons.
  const isIOS =
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isMobile = /Android/i.test(navigator.userAgent) || isIOS;
  // iOS Safari has no way to hide the status bar. It can cover the top bar in browser and Home Screen mode:
  // if the safe-area value comes back as 0, reserve a small gap below it so the settings button stays clickable.
  const padIosStatusBar = () => {
    if (!isIOS) return;
    try {
      const C = window.Capacitor;
      if (C && typeof C.isNativePlatform === "function" && C.isNativePlatform()) return;
      const probe = document.createElement("div");
      probe.style.cssText =
        "position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none";
      (document.body || document.documentElement).appendChild(probe);
      const inset = parseFloat(getComputedStyle(probe).paddingTop) || 0;
      probe.remove();
      if (inset > 0) return;
      const h = Math.min(64, Math.max(44, Math.round(((window.screen && screen.height) || window.innerHeight || 800) * 0.062)));
      root.style.setProperty("--safe-top", h + "px");
      const bar = document.getElementById("topSafeBar");
      if (bar) bar.style.height = h + "px";
    } catch {}
  };
  if (isIOS) {
    padIosStatusBar();
    document.addEventListener("DOMContentLoaded", padIosStatusBar);
    window.addEventListener("resize", padIosStatusBar);
    window.addEventListener("orientationchange", () => setTimeout(padIosStatusBar, 250));
  }
  const hideNativeBars = () => {
    try {
      const C = window.Capacitor;
      const native = C && typeof C.isNativePlatform === "function" && C.isNativePlatform();
      if (!native) return;
      const sb = (C.Plugins && C.Plugins.StatusBar) || window.StatusBar || null;
      if (sb && typeof sb.hide === "function") {
        const r = sb.hide();
        if (r && r.catch) r.catch(() => {});
      }
      if (sb && typeof sb.setOverlaysWebView === "function") {
        const r = sb.setOverlaysWebView({ overlay: false });
        if (r && r.catch) r.catch(() => {});
      }
    } catch {}
  };
  if (isMobile) {
    hideNativeBars();
    document.addEventListener("DOMContentLoaded", hideNativeBars);
    setTimeout(hideNativeBars, 600);
    // browsers need a tap before they allow full screen; do it once on the first tap
    window.addEventListener(
      "pointerdown",
      function once() {
        window.removeEventListener("pointerdown", once);
        hideNativeBars();
        try {
          if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            const rq = root.requestFullscreen || root.webkitRequestFullscreen;
            if (rq) {
              const r = rq.call(root, { navigationUI: "hide" });
              if (r && r.catch) r.catch(() => {});
            }
          }
        } catch {}
      },
      { passive: true },
    );
  }
  // inside the Android/iOS app the window is already full screen, so the button is useless there
  if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
    button.hidden = true;
    return;
  }
  const standalone =
    navigator.standalone === true ||
    (!!window.matchMedia && matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches);
  const apple =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  // one small hint card, never twice in the same browser
  const hint = () => {
    try {
      if (localStorage.getItem("fl-fs-hint")) return;
      localStorage.setItem("fl-fs-hint", "1");
    } catch (e) {}
    if (document.getElementById("flFsHint")) return;
    const d = document.createElement("div");
    d.id = "flFsHint";
    d.style.cssText =
      "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483646;" +
      "background:#16233d;color:#fff;border-radius:14px;padding:14px 40px 14px 14px;text-align:left;" +
      "font:700 13.5px/1.4 system-ui,sans-serif;box-shadow:0 8px 26px rgba(0,0,0,.45)";
    d.innerHTML =
      "<b style='display:block;font-size:15px;margin-bottom:4px'>Full screen on iPhone and iPad</b>" +
      "A web page cannot hide the browser bars there. Add the game to the Home Screen and open it from that icon: " +
      "tap <b>Share</b>, then <b>Add to Home Screen</b>. In Chrome on iOS use Safari for this step.";
    const x = document.createElement("button");
    x.type = "button";
    x.setAttribute("aria-label", "Close");
    x.textContent = "\u00d7";
    x.style.cssText =
      "position:absolute;top:4px;right:6px;border:0;background:none;color:#fff;padding:4px 6px;" +
      "font:400 22px/1 system-ui;cursor:pointer";
    x.onclick = () => d.remove();
    d.appendChild(x);
    (document.body || root).appendChild(d);
    setTimeout(() => d.remove(), 15000);
  };

  if (!request) {
    // no Fullscreen API: keep a small icon on iPhone/iPad that shows the hint, hide it everywhere else
    if (!apple || standalone) {
      button.hidden = true;
      return;
    }
    button.classList.add("fs-icon");
    button.innerHTML =
      "<svg viewBox='0 0 24 24' width='16' height='16' aria-hidden='true'>" +
      "<path d='M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5' fill='none' stroke='#fff' stroke-width='2.4' stroke-linecap='round'/></svg>";
    button.setAttribute("aria-label", "Full screen");
    button.addEventListener("click", hint);
    return;
  }

  const active = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const quietly = (fn) => {
    try {
      const p = fn();
      if (p) p.catch(() => {});
    } catch {}
  };
  button.addEventListener("click", () => {
    if (!active()) quietly(() => request.call(root, { navigationUI: "hide" }));
    else if (exit) quietly(() => exit.call(document));
  });
  const label = () => {
    button.querySelector("b").textContent = active() ? "EXIT FULL" : "FULL SCREEN";
  };
  ["fullscreenchange", "webkitfullscreenchange"].forEach((t) => document.addEventListener(t, label));
  label();
})();
