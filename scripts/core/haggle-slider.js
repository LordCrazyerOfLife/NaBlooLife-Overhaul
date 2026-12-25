/* Shared haggling slider card for content packs.
 * FL_HAGGLE.open({ tag, iconSrc, title, lead, asking, maxOff, startOff, money, chance, priceLabel, onDeal, onCancel, rows })
 * chance(offPct, price) returns the acceptance probability (0..1) shown live on the card.
 */
(() => {
  "use strict";
  if (window.FL_HAGGLE) return;

  const defaultMoney = (n) => {
    if (typeof window.usd === "function") return window.usd(Math.round(Number(n) || 0));
    return "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  };
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function ensureCss() {
    if (typeof document === "undefined" || !document.head || typeof document.createElement !== "function") return;
    if (document.getElementById("flHaggleCss")) return;
    const st = document.createElement("style");
    st.id = "flHaggleCss";
    st.textContent =
      ".hag-card{padding-bottom:14px}" +
      ".hag-slider-row{margin:12px 0 6px}" +
      ".hag-slider-row label{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:12.5px;font-weight:700;opacity:.85;margin-bottom:4px}" +
      ".hag-range{display:block;width:100%;height:30px;margin:2px 0 4px;accent-color:#1a6fd1;cursor:pointer}" +
      ".hag-offer{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:18px;font-weight:900;margin:2px 0 4px}" +
      ".hag-offer span{font-size:13px;font-weight:700;opacity:.8}" +
      ".hag-chance{font-size:12.5px;font-weight:600;line-height:1.35;margin-bottom:8px;opacity:.9}" +
      ".hag-chance b{font-weight:800}" +
      ".hag-chance.low b{color:#c0392b}" +
      ".hag-chance.mid b{color:#b8860b}" +
      ".hag-chance.high b{color:#1f8a3b}" +
      ".phone.dark .hag-chance.low b{color:#ff7b6b}" +
      ".phone.dark .hag-chance.mid b{color:#ffd166}" +
      ".phone.dark .hag-chance.high b{color:#5fe08a}" +
      ".phone.gold .hag-chance.low b{color:#a8321f}" +
      ".phone.gold .hag-chance.mid b{color:#8a5a12}" +
      ".phone.gold .hag-chance.high b{color:#237a38}";
    document.head.appendChild(st);
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function open(o) {
    if (!o) return false;
    if (typeof ev === "undefined" || !ev || typeof evWrap === "undefined" || !evWrap) return false;
    ensureCss();
    const money = typeof o.money === "function" ? o.money : defaultMoney;
    const asking = Math.max(1, Math.round(Number(o.asking) || 0));
    const maxOff = clamp(Math.round(Number(o.maxOff) || 30), 1, 80);
    const startOff = clamp(Math.round(Number(o.startOff) || Math.min(10, maxOff)), 0, maxOff);
    const iconSrc = o.iconSrc || "emoji/1f4b0.png";
    const tag = o.tag || "Haggle";
    const tagHtml = typeof o.iconSrcPlaceholder === "string" ? o.iconSrcPlaceholder : `<img src="${esc(iconSrc)}" alt="">`;
    const rowsHtml = Array.isArray(o.rows) && o.rows.length
      ? `<table class="jc"><tbody>${o.rows.map(([k, v]) => `<tr><td><b>${esc(k)}:</b> ${esc(v)}</td></tr>`).join("")}</tbody></table>`
      : "";
    const dealLabel = (price, off) =>
      typeof o.dealLabel === "function"
        ? o.dealLabel(price, off)
        : "Offer " + money(price) + " · " + off + "% off";
    const priceLabel = typeof o.priceLabel === "function" ? o.priceLabel : (p) => money(p);

    ev.innerHTML =
      `<div class="jcw hag-card">` +
      `<div class="jm-tag" style="margin-top:12px">${esc(tag)}</div>` +
      `<h4>${tagHtml}<span>${esc(o.title || "Make an offer")}</span></h4>` +
      (o.lead ? `<div class="lead">${o.lead}</div>` : "") +
      rowsHtml +
      `<div class="hag-slider-row">` +
      `<label><span>Discount you ask for</span><span id="hagOffTxt">${startOff}% off</span></label>` +
      `<input id="hagRange" class="hag-range" type="range" min="0" max="${maxOff}" step="1" value="${startOff}" aria-label="Discount percent">` +
      `</div>` +
      `<div class="hag-offer"><span class="hag-offer-lbl">${esc(o.offerLabel || "Your offer")}</span><b id="hagPrice">${esc(priceLabel(Math.round(asking * (1 - startOff / 100))))}</b></div>` +
      `<div class="hag-chance" id="hagChance"></div>` +
      `<button class="jm-apply ev-btn" data-hag="deal" id="hagDeal">${esc(dealLabel(Math.round(asking * (1 - startOff / 100)), startOff))}</button>` +
      `<button class="jm-apply ev-btn gy" data-hag="cancel" id="hagCancel">${esc(o.cancelLabel || "Cancel")}</button>` +
      `</div>`;
    ev.classList.remove("death18");
    ev.style.overflow = "";
    if (evWrap && evWrap.classList) evWrap.classList.add("open");

    const range = ev.querySelector("#hagRange");
    const offTxt = ev.querySelector("#hagOffTxt");
    const priceEl = ev.querySelector("#hagPrice");
    const chanceEl = ev.querySelector("#hagChance");
    const dealBtn = ev.querySelector("#hagDeal");
    const cancelBtn = ev.querySelector("#hagCancel");

    let offPct = startOff;
    const close = () => {
      if (evWrap && evWrap.classList) evWrap.classList.remove("open");
      ev.innerHTML = "";
      ev.style.overflow = "";
    };
    const read = () => {
      offPct = clamp(Math.round(Number(range ? range.value : offPct) || 0), 0, maxOff);
      const price = Math.round(asking * (1 - offPct / 100));
      if (offTxt) offTxt.textContent = offPct + "% off";
      if (priceEl) priceEl.textContent = priceLabel(price);
      if (dealBtn) dealBtn.textContent = dealLabel(price, offPct);
      if (chanceEl) {
        if (typeof o.chance === "function") {
          let p = 0;
          try { p = Number(o.chance(offPct, price)); } catch (e) { p = 0; }
          if (!Number.isFinite(p)) p = 0;
          p = clamp(p, 0, 1);
          const pct = Math.round(p * 100);
          const cls = pct < 25 ? "low" : pct < 55 ? "mid" : "high";
          chanceEl.className = "hag-chance " + cls;
          chanceEl.innerHTML = `Acceptance chance: <b>${pct}%</b> · a bigger discount is harder to accept.`;
        } else {
          chanceEl.className = "hag-chance";
          chanceEl.textContent = "A bigger discount is harder to accept.";
        }
      }
      return price;
    };
    if (range) {
      range.oninput = read;
      range.onchange = read;
    }
    if (dealBtn)
      dealBtn.onclick = () => {
        const price = read();
        close();
        if (typeof o.onDeal === "function") o.onDeal(price, offPct);
      };
    if (cancelBtn)
      cancelBtn.onclick = () => {
        close();
        if (typeof o.onCancel === "function") o.onCancel();
      };
    read();
    return true;
  }

  window.FL_HAGGLE = { open, ensureCss };
})();
