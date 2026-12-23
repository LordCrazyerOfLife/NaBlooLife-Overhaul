/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
/* Drag-to-scroll helper. It used to draw a custom scrollbar ("slider"); now it hides every scrollbar
 * and lets you drag the content up and down with the mouse (touch screens already swipe natively).
 * Keeps the old blScroll(element, style) API: returns an update function that does nothing. */
function blScroll(e, t = "") {
  if (!e) return () => {};
  if (!document.getElementById("blDragCss")) {
    const st = document.createElement("style");
    st.id = "blDragCss";
    st.textContent =
      ".bl-sb{display:none!important}" +
      ".bl-drag{scrollbar-width:thin;scrollbar-color:rgba(120,130,145,.6) transparent;cursor:grab}" +
      ".bl-drag::-webkit-scrollbar{width:7px;height:7px}" +
      ".bl-drag::-webkit-scrollbar-thumb{background:rgba(120,130,145,.55);border-radius:4px}" +
      ".bl-drag::-webkit-scrollbar-track{background:transparent}" +
      ".bl-drag.bl-drag-on{cursor:grabbing;-webkit-user-select:none;user-select:none}" +
      ".bl-drag.bl-drag-on *{-webkit-user-select:none;user-select:none}";
    document.head.appendChild(st);
  }
  e.classList.add("bl-drag");
  if (e._blDrag) return e._blDrag.update;
  let down = false,
    moved = false,
    pid = null,
    sy = 0,
    sx = 0,
    top = 0,
    noClickUntil = 0;
  const BLOCK = "input,textarea,select,[contenteditable],input[type=range],.no-drag";
  const onMove = (ev) => {
    if (!down || ev.pointerId !== pid) return;
    const dy = ev.clientY - sy,
      dx = ev.clientX - sx;
    if (!moved) {
      if (Math.abs(dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        down = false;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        return;
      }
      moved = true;
      e.classList.add("bl-drag-on");
    }
    if (ev.cancelable) ev.preventDefault();
    e.scrollTop = top - dy;
  };
  const onUp = (ev) => {
    if (!down || (ev && ev.pointerId !== pid)) return;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    if (moved) noClickUntil = Date.now() + 250;
    down = false;
    moved = false;
    e.classList.remove("bl-drag-on");
  };
  e.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "touch" || ev.button !== 0) return;
    if (ev.target && ev.target.closest && ev.target.closest(BLOCK)) return;
    if (e.scrollHeight <= e.clientHeight + 1) return;
    down = true;
    moved = false;
    pid = ev.pointerId;
    sy = ev.clientY;
    sx = ev.clientX;
    top = e.scrollTop;
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });
  e.addEventListener(
    "click",
    (ev) => {
      if (Date.now() < noClickUntil) {
        ev.stopPropagation();
        ev.preventDefault();
      }
    },
    true,
  );
  const update = () => {};
  e._blDrag = { update };
  return update;
}
