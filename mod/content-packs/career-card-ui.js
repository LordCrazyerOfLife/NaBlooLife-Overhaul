/* [mod] Shared career UI kit (career-card-ui.js).
 * One header card and section layout for career packs (like Track & Field):
 * a summary card on top and rows grouped under section titles.
 * Packs use it through window.FL_CAREER_UI; every helper returns HTML text.
 */
(() => {
  "use strict";
  if (window.FL_CAREER_UI) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chev = () => (typeof CHEV !== "undefined" && CHEV ? CHEV : "›");

  function injectCss() {
    if (typeof document === "undefined" || !document.head || document.getElementById("flcuiCss")) return;
    const st = document.createElement("style");
    st.id = "flcuiCss";
    st.textContent = `
      .cax-card{display:flex!important;flex-direction:column;align-items:stretch!important;height:auto!important;padding:11px 14px!important;gap:4px}
      .cax-head{display:flex;align-items:center;gap:10px;min-width:0}
      .cax-head img{width:34px;height:34px;object-fit:contain;flex:none}
      .cax-title{font-weight:900;font-size:15px;line-height:1.2}
      .cax-meta{font-size:11.5px;opacity:.78;line-height:1.35}
      .cax-next{font-size:11.5px;opacity:.65;margin-top:3px}
      .cax-bars{display:grid;grid-template-columns:64px 1fr 32px;align-items:center;gap:7px;margin-top:5px;font-size:11px}
      .cax-bars b{font-weight:800}
      .cax-bars .bar{height:8px;border-radius:4px;background:rgba(127,127,127,.28);overflow:hidden}
      .cax-bars .bar u{display:block;height:100%;border-radius:4px;text-decoration:none}
      .cax-bars em{font-style:normal;text-align:right;opacity:.85}
      .cax-live{display:flex!important;align-items:center;gap:12px;min-height:58px;border-radius:12px!important;padding:12px 14px!important;color:#fff!important;background:var(--cax-live,#9146ff)!important;box-shadow:0 4px 14px rgba(0,0,0,.28);margin:6px 0}
      .cax-live img{width:28px;height:28px;object-fit:contain;flex:none}
      .cax-live .t b{font-size:16px;font-weight:900;color:#fff!important}
      .cax-live .t span{color:rgba(255,255,255,.85)!important;font-size:11.5px}
      .cax-live.dis{opacity:.5;filter:grayscale(.4)}
      .cax-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:8px;padding:8px 12px 12px}
      .cax-ic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 4px;border-radius:10px;border:2px solid transparent;background:rgba(127,127,127,.12);cursor:pointer;min-height:62px}
      .cax-ic img{width:26px;height:26px;object-fit:contain}
      .cax-ic span{font-size:9.5px;line-height:1.1;text-align:center;opacity:.75;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .cax-ic.on{border-color:var(--cax-sel,#4da6ff);background:rgba(77,166,255,.14)}
      .cax-ic.on span{opacity:1;font-weight:800}
      .cax-input{box-sizing:border-box;width:100%;margin-top:6px;padding:9px 11px;border-radius:9px;border:1px solid rgba(127,127,127,.55);background:rgba(127,127,127,.12);color:inherit;font:inherit;font-size:15px;outline:none}
      .cax-input:focus{border-color:var(--cax-sel,#4da6ff)}
      .cax-kicker{display:block;font-size:10px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;opacity:.6;margin-bottom:2px}
      .cax-head .face,.cax-head canvas{width:38px;height:38px;flex:none;border-radius:50%;object-fit:cover}
      .cax-twitch{border-left:4px solid #9146ff!important}
      .cax-kick{border-left:4px solid #00e701!important}
    `;
    document.head.appendChild(st);
  }
  injectCss();

  const sec = (title) => `<div class="sec">${title}</div>`;

  // Header card: icon + title + meta lines + optional progress bars + "Next: ..." line.
  function card({ icon, iconHtml, title, meta, lines, next, bars, kicker, extra, cls }) {
    const barsHtml = Array.isArray(bars) && bars.length
      ? `<div class="cax-bars">${bars.map(([label, val, color]) => {
          const v = Math.max(0, Math.min(100, Number(val) || 0));
          return `<b>${esc(label)}</b><div class="bar"><u style="width:${Math.max(2, v)}%;background:${color || "#4da6ff"}"></u></div><em>${Math.round(v)}</em>`;
        }).join("")}</div>`
      : "";
    const linesHtml = Array.isArray(lines) ? lines.filter(Boolean).map((l) => `<span class="cax-meta">${l}</span>`).join("") : "";
    return `<div class="row cax-card${cls ? " " + cls : ""}">` +
      `<div class="cax-head">${iconHtml ? iconHtml : icon ? `<img src="${icon}" alt="">` : ""}<div class="t" style="min-width:0">${kicker ? `<span class="cax-kicker">${esc(kicker)}</span>` : ""}<b class="cax-title">${title}</b></div></div>` +
      (meta ? `<span class="cax-meta">${meta}</span>` : "") +
      linesHtml + barsHtml +
      (next ? `<span class="cax-next">${next}</span>` : "") +
      (extra || "") +
      `</div>`;
  }

  // Standard tappable row. attrs is e.g. 'data-a="new"'.
  function row(attrs, icon, title, sub, opts = {}) {
    const dis = !!opts.dis;
    const chevron = dis || opts.noChev ? "" : opts.chev || chev();
    return `<div class="row${dis ? " dis" : ""}${opts.cls ? " " + opts.cls : ""}" ${attrs || ""}>${icon ? `<img src="${icon}" alt="">` : ""}<div class="t"><b>${title}</b><span>${sub || ""}</span></div>${chevron}</div>`;
  }

  // Big highlighted action row (e.g. Go Live).
  function highlight(attrs, icon, title, sub, opts = {}) {
    const dis = !!opts.dis;
    return `<div class="row cax-live${dis ? " dis" : ""}" style="--cax-live:${opts.color || "#9146ff"}" ${attrs || ""}>${icon ? `<img src="${icon}" alt="">` : ""}<div class="t"><b>${title}</b><span>${sub || ""}</span></div>${dis ? "" : chev()}</div>`;
  }

  // Icon grid cell for pickers (Studio Profile icons, etc.).
  function iconCell(attrs, icon, label, selected) {
    return `<div class="cax-ic${selected ? " on" : ""}" ${attrs || ""}><img src="${icon}" alt=""><span>${esc(label)}</span></div>`;
  }

  // Flat (non-tappable) info row.
  const flat = (icon, title, sub) => `<div class="row sm dis">${icon ? `<img src="${icon}" alt="">` : ""}<div class="t"><b>${title}</b><span>${sub || ""}</span></div></div>`;

  window.FL_CAREER_UI = { esc, sec, card, row, highlight, iconCell, flat, injectCss, chev };
})();
