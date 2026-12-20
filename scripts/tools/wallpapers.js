/* [tool] Wallpapers (wallpapers.js). Adds a "Wallpaper" section to Main Menu > Themes: pick one of the images in unsorted/wallpapers/
 * as the background of the main life log and the menu screens. Chosen wallpaper is kept in localStorage (fl-wallpaper). window.FL_WALLPAPERS = { list, get, set }. */
(() => {
  "use strict";
  if (window.FL_WALLPAPERS) return;
  const KEY = "fl-wallpaper";
  const F = [["wallpaper1", "Hands", "jpg"], ["wallpaper2", "Wallpaper 2", "jpg"], ["wallpaper3", "Wallpaper 3", "jpg"], ["wallpaper4", "Blossom", "jpg"], ["wallpaper5", "Wallpaper 5", "jpg"], ["android-1", "Clouds", "png"], ["android-2", "Phone 2", "png"], ["android-3", "Phone 3", "png"], ["white-1", "Stone (white)", "jpg"], ["white-2", "White 2", "jpg"]];
  const LIST = F.map(([id, name, ext]) => ({ id, name, src: "wallpapers/" + id + "." + ext }));
  // overlay follows the THEME (not the picture), so the text stays readable in light and dark
  const isDark = () => !!document.querySelector(".phone.dark");
  const overlay = (dark) => (dark ? "rgba(0,0,0,.5)" : "rgba(255,255,255,.62)");
  const get = () => {
    try {
      const v = localStorage.getItem(KEY);
      return LIST.some((w) => w.id === v) ? v : "";
    } catch {
      return "";
    }
  };
  function paint() {
    let st = document.getElementById("flWpCss");
    const w = LIST.find((x) => x.id === get());
    if (!w) return st && st.remove();
    if (!st) (st = document.createElement("style")), (st.id = "flWpCss"), document.head.append(st);
    const ov = overlay(isDark());
    const css = `#screen,#log{background-image:linear-gradient(${ov},${ov}),url("${w.src}")!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important}`;
    // paint() runs on every .phone class change; skip the DOM write when the CSS did not change
    if (st.textContent !== css) st.textContent = css;
  }
  function set(id) {
    try {
      id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY);
    } catch {}
    paint();
  }
  window.FL_WALLPAPER_OVERLAY = overlay;
  let hooked = false;
  function hook() {
    if (hooked) return;
    hooked = true;
    const orig = openThemes;
    openThemes = function () {
      const r = orig.apply(this, arguments);
      try {
        const cur = get();
        const row = (k, img, t, s) =>
          `<div class="row th" data-wp="${k}"><img src="${img}" style="object-fit:cover;border-radius:6px"><div class="t"><b>${t}</b><span>${s}</span></div>${k === cur ? "&#10003;" : ""}</div>`;
        sList.insertAdjacentHTML(
          "beforeend",
          '<div class="sec">Wallpaper</div>' + row("", "ui/gear.png", "No wallpaper", "Plain theme background") + LIST.map((w) => row(w.id, w.src, w.name, "Use as game background")).join(""),
        );
        sList.querySelectorAll("[data-wp]").forEach(
          (e) =>
            (e.onclick = () => {
              typeof play === "function" && play("choice");
              set(e.dataset.wp);
              openThemes();
            }),
        );
      } catch (e) {
        console.warn("[wallpapers]", e);
      }
      return r;
    };
  }
  function boot() {
    if (typeof openThemes !== "function" || typeof sList === "undefined" || !sList) return setTimeout(boot, 120);
    paint();
    hook();
    const ph = document.querySelector(".phone");
    ph && new MutationObserver(paint).observe(ph, { attributes: true, attributeFilter: ["class"] });
  }
  window.FL_WALLPAPERS = { list: LIST, get, set };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
