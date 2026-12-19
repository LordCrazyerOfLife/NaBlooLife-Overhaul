/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Gang Turf (gang-turf.js): territorio visible y en vivo. País > estado > ciudad > cuadras.
 * Cada ciudad del catálogo tiene hasta 24 cuadras. El dueño base de cada cuadra sale de una regla (hash), no se guarda:
 * en el save (state.gangLife.turf) solo caen las cuadras que cambiaron de dueño. Mientras el mapa está abierto,
 * cada ~1.8 s ocurre una escaramuza entre cuadras vecinas (tiempo real). Al pasar el año se simulan varias más. */
(() => {
  "use strict";
  if (window.FL_GANG_TURF) return;
  const T = (en) => en;

  function boot(n) {
    const S = window.FL_GANG_SETS;
    if (S && window.FL_GANG_API && typeof sList !== "undefined" && typeof jCard === "function") {
      try {
        return init(S, window.FL_GANG_API);
      } catch (e) {
        return console.warn("[gang-turf] init", e);
      }
    }
    if ((n || 0) < 200) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(S, X) {
    const { SETS, rel, hash, TYPES, regionOf, frame, tap, REGIONS } = S;
    const { G, E, card, clampN } = X;
    const cImg = (c, cc) => (window.FL_CITY_IMG && c ? FL_CITY_IMG.cityImg(c, cc || "us") : E("1f3e0"));
    const sImg = (r) => (window.FL_CITY_IMG && r && r !== "all" ? FL_CITY_IMG.stateImg(r) : E("1f5fa-fe0f"));
    const COLS = 5;
    const COLOR = { c: "#3b6fd8", b: "#d8423b", s: "#8a8f98", e: "#c9ccd3", n: "#8a55d8", x: "#d89a2a", f: "#2f4fa8", p: "#b3282f", me: "#ffd23a", none: "#3a3f4b" };
    const COORD = {
      "Los Angeles": [34.05, -118.24], "New York City": [40.71, -74.0], Brooklyn: [40.65, -73.95], Chicago: [41.88, -87.63],
      Carson: [33.83, -118.28], Watts: [33.94, -118.24], Anaheim: [33.84, -117.91], "San Diego": [32.72, -117.16], "Santa Ana": [33.75, -117.87],
      "Long Beach": [33.77, -118.19], "San Bernardino": [34.11, -117.29], Palmdale: [34.58, -118.12], Lancaster: [34.7, -118.14],
      "Moreno Valley": [33.94, -117.23], Riverside: [33.95, -117.4], Rialto: [34.11, -117.37], Fontana: [34.09, -117.43], Pomona: [34.06, -117.75],
      Oxnard: [34.2, -119.18], Ventura: [34.27, -119.23], "Santa Barbara": [34.42, -119.7], Oceanside: [33.2, -117.38], "Chula Vista": [32.64, -117.08],
      Pasadena: [34.15, -118.14], "Santa Monica": [34.02, -118.5], Burbank: [34.18, -118.31], Glendale: [34.14, -118.26], Torrance: [33.84, -118.34],
      Whittier: [33.98, -118.03], Norwalk: [33.9, -118.08], Downey: [33.94, -118.13], "El Monte": [34.07, -118.03], Corona: [33.88, -117.57],
      Hemet: [33.75, -116.97], Perris: [33.78, -117.23], Ontario: [34.06, -117.65], "Santa Clarita": [34.39, -118.54], Hawthorne: [33.92, -118.35],
      Gardena: [33.89, -118.31], Lynwood: [33.93, -118.21], "South Gate": [33.95, -118.21], Compton: [33.9, -118.22],
    };
    const coord = (c) => {
      if (COORD[c]) return COORD[c];
      const h1 = hash(c + "lat"), h2 = hash(c + "lng");
      return regionOf(c) === "NY" ? [40.6 + h1 * 0.2, -74.1 + h2 * 0.2] : [33.5 + h1 * 1.0, -118.7 + h2 * 1.8];
    };
    const zonesOf = (c) => clampN(Math.round((S.setsOf(c) || []).length / 3), 16, 30);
    const tstate = () => {
      const g = G();
      return (g.turf ||= {});
    };
    const me = () => window.FL_GANG_OWN && window.FL_GANG_OWN.get();

    const ORD = {};
    function owner(c, z) {
      const d = tstate()[c];
      if (d && d[z] != null) return d[z];
      const list = S.setsOf(c) || [];
      if (!list.length) return null;
      // reparto: cada set tiene su turno (orden por hash) y reparte 1-2 cuadras, así se ven 15-20 sets distintos
      const ord = (ORD[c] ||= list.map((_, i) => i).sort((a, b) => hash(c + "o" + a) - hash(c + "o" + b)));
      return list[ord[z % ord.length]][0];
    }
    function typeOf(c, name) {
      const o = me();
      if (o && o.n === name) return "me";
      const f = S.setsOf(c).find((x) => x[0] === name);
      return f ? f[1] : "none";
    }
    const colorOf = (name) => {
      const o = me();
      if (o && o.n === name) return COLOR.me;
      if (!name) return COLOR.none;
      return "hsl(" + Math.round(hash("col" + name) * 360) + ",58%,46%)";
    };
    const label = (name) => {
      const w = String(name || "").replace(/s*([^)]*)/g, "").split(/s+/).filter(Boolean), out = [];
      let cur = "";
      for (const x of w) {
        if ((cur + " " + x).trim().length > 11 && cur) (out.push(cur), (cur = x));
        else cur = (cur + " " + x).trim();
      }
      if (cur) out.push(cur);
      return out.length > 3 ? [out[0], out[1], out[2] + "…"] : out.length ? out : [""];
    };
    function setOwner(c, z, name) {
      const t = tstate();
      (t[c] ||= {})[z] = name;
    }
    function count(c) {
      const n = zonesOf(c), by = {};
      for (let z = 0; z < n; z++) {
        const nm = owner(c, z) || "-";
        by[nm] = (by[nm] || 0) + 1;
      }
      const o = me();
      const mine = o ? by[o.n] || 0 : 0;
      let best = null, bv = 0;
      for (const k in by) if ((!o || k !== o.n) && by[k] > bv) ((best = k), (bv = by[k]));
      return { n, by, mine, dom: mine * 2 >= n && o ? o.n : best };
    }
    const nbrs = (c, z) => {
      const n = zonesOf(c), r = [];
      if (z % COLS > 0) r.push(z - 1);
      if (z % COLS < COLS - 1 && z + 1 < n) r.push(z + 1);
      if (z - COLS >= 0) r.push(z - COLS);
      if (z + COLS < n) r.push(z + COLS);
      return r;
    };

    // ---- una escaramuza entre cuadras vecinas (la misma regla para tiempo real y para el año)
    function skirmish(c) {
      const LF = window.FL_GANG_LIFE;
      if (LF) return LF.step(c, { zonesOf, owner, setOwner, nbrs, me, rel, mineZones: (cc) => { const o = me(); const r = []; for (let z = 0; z < zonesOf(cc); z++) if (o && owner(cc, z) === o.n) r.push(z); return r; } });
      const n = zonesOf(c);
      const z = Math.floor(Math.random() * n);
      const ns = nbrs(c, z);
      const z2 = ns[Math.floor(Math.random() * ns.length)];
      const a = owner(c, z), b = owner(c, z2);
      if (!a || !b || a === b) return null;
      const o = me();
      if (rel([a, "x"], [b, "x"]) > -10 && Math.random() < 0.7) return null;
      // el defensor gana más seguido; tu set se defiende con su tamaño
      if (o && b === o.n) return null; // tu set no expande sola: las órdenes las das tú
      const fort = o && o.fort && o.fort[c + ":" + z] ? 10 : 0;
      const def = o && a === o.n ? Math.min(0.85, 0.45 + (o.size + fort) / 120) : 0.5;
      if (Math.random() < def) return null;
      setOwner(c, z, b);
      const flipped = { c, z, from: a, to: b, mine: !!(o && a === o.n) };
      if (o && a === o.n) {
        window.FL_GANG_OWN && window.FL_GANG_OWN.lostBlock(c, z, b);
      }
      return flipped;
    }

    // ---- fin de año: unas cuantas escaramuzas en las ciudades que importan
    function yearSim() {
      const o = me();
      const cities = new Set([state.city, o && o.c, ...((o && o.branches) || [])].filter(Boolean));
      for (const c of cities) {
        window.FL_GANG_LIFE && window.FL_GANG_LIFE.year(c, { zonesOf, owner, setOwner, me, rel });
        for (let i = 0; i < 14; i++) skirmish(c);
      }
      // tope de lo guardado
      const t = tstate();
      for (const c in t) {
        const ks = Object.keys(t[c]);
        if (ks.length > 30) ks.slice(30).forEach((k) => delete t[c][k]);
      }
    }

    // ---- UI: mapa de ciudad (cuadras)
    let timer = null;
    let LMAP = null;
    const stop = () => {
      timer && (clearInterval(timer), (timer = null));
      if (LMAP) {
        try {
          LMAP.remove();
        } catch (e) {}
        LMAP = null;
      }
    };
    const CW = 74, CH = 58, gap = 6;
    function gridSVG(c) {
      const n = zonesOf(c), rows = Math.ceil(n / COLS);
      const W = COLS * (CW + gap) + gap, H = rows * (CH + gap) + gap;
      let svg = `<svg id="gtGrid" viewBox="0 0 ${W} ${H}" style="width:100%;max-width:520px;display:block;margin:6px auto;background:#14171d;border-radius:12px">`;
      svg += `<path d="M0 ${H * 0.55} C ${W * 0.3} ${H * 0.35}, ${W * 0.6} ${H * 0.8}, ${W} ${H * 0.45}" stroke="#1f3a52" stroke-width="10" fill="none" opacity=".55"/>`;
      for (let z = 0; z < n; z++) {
        const x = gap + (z % COLS) * (CW + gap), y = gap + Math.floor(z / COLS) * (CH + gap);
        svg += zoneRect(c, z, x, y);
      }
      return svg + "</svg>";
    }
    function zoneRect(c, z, x, y) {
      const nm = owner(c, z), mine = !!(me() && me().n === nm);
      const [l1, l2] = label(nm);
      return `<g data-z="${z}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="9" fill="${colorOf(nm)}" stroke="${mine ? "#fff" : "rgba(0,0,0,.4)"}" stroke-width="${mine ? 3 : 1}"/><text x="${x + CW / 2}" y="${y + CH / 2 - (l2 ? 3 : -3)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff" style="paint-order:stroke;stroke:rgba(0,0,0,.55);stroke-width:2px;pointer-events:none">${esc(l1)}</text>${l2 ? `<text x="${x + CW / 2}" y="${y + CH / 2 + 9}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff" style="paint-order:stroke;stroke:rgba(0,0,0,.55);stroke-width:2px;pointer-events:none">${esc(l2)}</text>` : ""}<title>${esc(nm || "")}</title></g>`;
    }
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const pct = (a, b) => Math.round((a / Math.max(1, b)) * 100);

    function legend(c) {
      const k = count(c);
      return Object.keys(k.by).sort((a, b) => k.by[b] - k.by[a]).slice(0, 14).map((nm) => `<div style="display:inline-block;margin:3px 10px 3px 0;font-size:13px"><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${colorOf(nm)};margin-right:5px;vertical-align:-1px"></i>${esc(nm)} · ${pct(k.by[nm], k.n)}%</div>`).join("");
    }

    function openCityGrid(c, back) {
      stop();
      const o = me();
      frame(c, back || openCountry);
      const k = count(c);
      sList.innerHTML =
        `<div style="padding:8px 14px">${gridSVG(c)}<div style="margin:6px 0" id="gtLegend">${legend(c)}</div>` +
        `<div style="font-size:12px;opacity:.75;margin:4px 0">${T("Tap a block. Live: skirmishes happen while this map is open.")}</div>` +
        `<div id="gtNews" style="font-size:13px;line-height:1.5;min-height:60px"></div></div>`;
      sList.scrollTop = 0;
      const svg = document.getElementById("gtGrid");
      svg.onclick = (e) => {
        const r = e.target.closest && e.target.closest("g[data-z]");
        if (r) (tap(), openZone(c, +r.getAttribute("data-z")));
      };
      const feed = [];
      timer = setInterval(() => {
        const g = document.getElementById("gtGrid");
        if (!g) return stop();
        const f = skirmish(c);
        if (!f) return;
        const gz = g.querySelector(`g[data-z="${f.z}"]`);
        if (gz) {
          const zi = f.z, x = gap + (zi % COLS) * (CW + gap), y = gap + Math.floor(zi / COLS) * (CH + gap);
          gz.outerHTML = zoneRect(c, zi, x, y);
          const ng = g.querySelector(`g[data-z="${zi}"] rect`);
          if (ng) {
            ng.setAttribute("stroke", "#fff");
            setTimeout(() => ng && ng.setAttribute("stroke", "rgba(0,0,0,.4)"), 700);
          }
        }
        feed.unshift(`${f.mine ? "⚠ " : ""}${esc(f.text || (f.to + " " + T("took a block from") + " " + f.from + "."))}`);
        feed.length = Math.min(feed.length, 5);
        const nn = document.getElementById("gtNews"), lg = document.getElementById("gtLegend");
        if (nn) nn.innerHTML = feed.map((x) => `<div>${x}</div>`).join("");
        if (lg) lg.innerHTML = legend(c);
      }, 1800);
    }

    // ================== mapa 2D real (Leaflet + teselas CARTO/OSM). Sin internet cae al mapa de bloques.
    let leafP = null;
    function loadLeaflet() {
      if (window.L && window.L.map) return Promise.resolve();
      if (leafP) return leafP;
      leafP = new Promise((res, rej) => {
        const css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
        document.head.append(css);
        const st = document.createElement("style");
        st.textContent = ".gt-lbl{background:none!important;border:0!important;box-shadow:none!important;font:700 10px/1.1 sans-serif;color:#111;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 2px #fff;text-align:center;white-space:nowrap}.gt-lbl:before{display:none!important}";
        document.head.append(st);
        const sc = document.createElement("script");
        sc.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
        sc.onload = () => res();
        sc.onerror = () => ((leafP = null), rej(new Error("leaflet")));
        document.head.append(sc);
        setTimeout(() => rej(new Error("timeout")), 9000);
      });
      return leafP;
    }
    const GEO_SUFFIX = { CA: ", California, USA", NY: ", New York, USA", IL: ", Illinois, USA" };
    function geocode(c) {
      if (COORD[c]) return Promise.resolve(COORD[c]);
      let cache = {};
      try {
        cache = JSON.parse(localStorage.getItem("fl_gang_geo") || "{}");
      } catch (e) {}
      if (cache[c]) return Promise.resolve(cache[c]);
      const q = c + (S.SETS[c] ? GEO_SUFFIX[regionOf(c)] || "" : "");
      return fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(q))
        .then((r) => r.json())
        .then((j) => {
          if (!j[0]) throw new Error("nogeo");
          const v = [+j[0].lat, +j[0].lon];
          cache[c] = v;
          try {
            localStorage.setItem("fl_gang_geo", JSON.stringify(cache));
          } catch (e) {}
          return v;
        });
    }
    // Voronoi por recorte de semiplanos (n <= 24 semillas)
    function voronoi(seeds, box) {
      return seeds.map((s, i) => {
        let poly = [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]];
        for (let j = 0; j < seeds.length && poly.length; j++) {
          if (j === i) continue;
          const t = seeds[j], mx = (s[0] + t[0]) / 2, my = (s[1] + t[1]) / 2, nx = t[0] - s[0], ny = t[1] - s[1], out = [];
          for (let k = 0; k < poly.length; k++) {
            const a = poly[k], b = poly[(k + 1) % poly.length];
            const da = (a[0] - mx) * nx + (a[1] - my) * ny, db = (b[0] - mx) * nx + (b[1] - my) * ny;
            if (da <= 0) out.push(a);
            if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
              const tt = da / (da - db);
              out.push([a[0] + (b[0] - a[0]) * tt, a[1] + (b[1] - a[1]) * tt]);
            }
          }
          poly = out;
        }
        return poly;
      });
    }
    // el mapa se llena de territorios: semillas en una cuadrícula con jitter sobre un rectángulo ancho (como el visor)
    const extent = (n) => {
      const R = clampN(4 + n * 0.5, 6, 14);
      return { W: R * 2.7, H: R * 1.35 }; // km
    };
    function cityPolys(c, ll) {
      const n = zonesOf(c), { W, H } = extent(n);
      const cols = Math.ceil(Math.sqrt((n * W) / H)), rows = Math.ceil(n / cols);
      const cw = W / cols, ch = H / rows, seeds = [];
      for (let z = 0; z < n; z++) {
        const gx = z % cols, gy = Math.floor(z / cols);
        seeds.push([-W / 2 + (gx + 0.5) * cw + (hash(c + "x" + z) - 0.5) * cw * 0.7, -H / 2 + (gy + 0.5) * ch + (hash(c + "y" + z) - 0.5) * ch * 0.7]);
      }
      const kx = 111 * Math.cos((ll[0] * Math.PI) / 180);
      // cada territorio es una mancha orgánica y separada (con espacio entre una y otra), no una malla
      return seeds.map(([x0, y0], z) => {
        const r = Math.min(cw, ch) * (0.3 + hash(c + "r" + z) * 0.16), p1 = hash(c + "a" + z) * 6.28, p2 = hash(c + "b" + z) * 6.28, p3 = hash(c + "d" + z) * 6.28;
        const pts = [];
        for (let k = 0; k < 28; k++) {
          const th = (k / 28) * 2 * Math.PI;
          const rad = r * (1 + 0.24 * Math.sin(2 * th + p1) + 0.16 * Math.sin(3 * th + p2) + 0.09 * Math.sin(5 * th + p3));
          pts.push([ll[0] + (y0 + rad * Math.sin(th) * 0.9) / 111, ll[1] + (x0 + rad * Math.cos(th) * 1.15) / kx]);
        }
        return pts;
      });
    }
    function openCity(c, back) {
      stop();
      frame(c, back || openCountry);
      sList.innerHTML = `<div style="padding:14px;opacity:.8">${T("Loading the map...")}</div>`;
      const mine = () => String(sTitle.textContent).toUpperCase() === String(c).toUpperCase();
      Promise.all([loadLeaflet(), geocode(c)])
        .then(([, ll]) => mine() && buildMap(c, ll, back))
        .catch((e) => (window.__gtErr = e, mine() && openCityGrid(c, back)));
    }
    function buildMap(c, ll, back) {
      stop();
      const n = zonesOf(c);
      sList.innerHTML =
        `<div style="padding:8px 14px"><div id="gtMap" class="gt-map" style="height:440px;border-radius:12px;position:relative;z-index:0;isolation:isolate;background:#e8e8e8"></div>` +
        `<div id="gtLegend" style="margin:6px 0;color:#e8e8e8">${legend(c)}</div>` +
        `<div style="font-size:12px;opacity:.75;margin:4px 0">${T("Tap a territory. Live: the map updates as sets fight.")}</div>` +
        `<div id="gtNews" style="font-size:13px;line-height:1.5;min-height:60px;color:#e8e8e8"></div></div>`;
      sList.scrollTop = 0;
      const polys = cityPolys(c, ll);
      LMAP = L.map("gtMap", { zoomSnap: 0.25, attributionControl: true });
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", { maxZoom: 16, attribution: "Tiles &copy; Esri" }).addTo(LMAP);
      const lbl = (nm) => label(nm).filter(Boolean).map((x) => esc(x.slice(0, 12))).join("<br>");
      const style = (nm) => {
        const mine = !!(me() && me().n === nm);
        return { color: mine ? "#fff" : "#1a1a1a", weight: mine ? 3 : 1, fillColor: colorOf(nm), fillOpacity: 0.5, opacity: 0.9 };
      };
      const layers = [];
      let all = [];
      for (let z = 0; z < n; z++) {
        if (!polys[z] || polys[z].length < 3) continue;
        const nm = owner(c, z);
        const pg = L.polygon(polys[z], style(nm)).addTo(LMAP);
        pg.bindTooltip(lbl(nm), { permanent: true, direction: "center", className: "gt-lbl" });
        pg.on("click", () => (tap(), openZone(c, z)));
        layers[z] = pg;
        all = all.concat(polys[z]);
      }
      LMAP.invalidateSize();
      const bounds = L.latLngBounds(all);
      const ex = extent(n);
      const wpx = Math.max(280, (document.getElementById("gtMap").clientWidth || 600) - 16), hpx = 424;
      const mpp = (px, km) => Math.log2((156543 * Math.cos((ll[0] * Math.PI) / 180) * px) / (km * 1000));
      const zoom = Math.max(8, Math.min(15, Math.floor(Math.min(mpp(wpx, ex.W), mpp(hpx, ex.H)) * 4) / 4));
      LMAP.setView(ll, zoom);
      [120, 400].forEach((ms) => setTimeout(() => LMAP && (LMAP.invalidateSize(), LMAP.setView(ll, zoom)), ms));
      const feed = [];
      timer = setInterval(() => {
        if (!document.getElementById("gtMap") || !LMAP) return stop();
        const f = skirmish(c);
        if (!f) return;
        const pg = layers[f.z];
        if (pg) {
          pg.setStyle({ ...style(f.to), weight: 5, color: "#fff" });
          pg.setTooltipContent(lbl(f.to));
          setTimeout(() => pg && pg.setStyle(style(f.to)), 800);
        }
        feed.unshift(`${f.mine ? "⚠ " : ""}${esc(f.text || (f.to + " " + T("took a block from") + " " + f.from + "."))}`);
        feed.length = Math.min(feed.length, 5);
        const nn = document.getElementById("gtNews"), lg = document.getElementById("gtLegend");
        if (nn) nn.innerHTML = feed.map((x) => `<div>${x}</div>`).join("");
        if (lg) lg.innerHTML = legend(c);
      }, 1800);
    }

    function openZone(c, z) {
      stop();
      const o = me();
      const nm = owner(c, z), t = typeOf(c, nm), mine = !!(o && o.n === nm);
      const done = () => openCity(c);
      const rows = [[T("Block"), `${c} #${z + 1}`], [T("Owner"), nm || "-"], [T("Type"), mine ? T("Your set") : (TYPES[t] || { t: "Set" }).t]];
      const prof = !mine && nm && window.FL_GANG_LIFE ? window.FL_GANG_LIFE.profile(c, nm) : null;
      if (prof) rows.push(...prof.rows);
      const ch = [];
      if (o && !mine) ch.push([T("Take this block"), () => takeBlock(c, z, nm, done)]);
      if (o && mine) {
        ch.push([T("Collect rent"), () => rent(c, z, done)]);
        ch.push([T("Fortify"), () => fortify(c, z, done)]);
      }
      if (!o) rows.push([T("Tip"), T("Found your own set to claim blocks.")]);
      ch.push([T("Back"), done]);
      jCard({ tag: "Gang Turf", iconSrc: E(mine ? "1f3f4" : "1f5fa-fe0f"), title: nm || T("Empty block"), lead: mine ? T("This block is yours.") : prof && prof.last ? T("Lately:") + " " + prof.last : T("A block run by") + " " + (nm || "nobody") + ".", rows, choices: ch });
    }

    function takeBlock(c, z, nm, done) {
      const OWN = window.FL_GANG_OWN, o = me();
      if (o.size < 4) return card("Turf", T("You need at least 4 members to take a block."), [], done);
      if (!window.FL_GANG_SCENES) return card("Turf", T("Not available."), [], done);
      // varias cuadras: cada una pide gente para sostenerla y hay tope de ataques por año (no gasta tus órdenes)
      if (!o.tk || o.tk.yr !== state.age) o.tk = { yr: state.age, n: 0 };
      const cap = 2 + Math.floor(o.size / 8), held = count(c).mine, hold = Math.floor(o.size / 3) + 1;
      if (o.tk.n >= cap) return card("Turf", T("Your people can't launch more attacks this year.") + " (" + o.tk.n + "/" + cap + ")", [], done);
      if (held >= hold) return card("Turf", T("You hold") + " " + held + " " + T("blocks and need more members to hold another. Recruit first.") + " (" + (hold) + " max)", [], done);
      o.tk.n++;
      window.FL_GANG_SCENES.run("block", done, { foeName: nm, turf: { c, z }, free: true });
    }
    function rent(c, z, done) {
      const OWN = window.FL_GANG_OWN, o = me(), g = G();
      o.rent = o.rent || {};
      const key = c + ":" + z;
      if (o.rent[key] === state.age) return card(o.n, T("You already collected from this block this year."), [], done);
      o.rent[key] = state.age;
      const got = 300 + Math.round(Math.random() * 1200);
      o.cash += got;
      card(o.n, T("The block paid its rent."), [...X.fx(g, { heat: 4 }), [T("Into the box"), "+" + X.money(got)]], done);
    }
    function fortify(c, z, done) {
      const OWN = window.FL_GANG_OWN, o = me(), g = G();
      const cost = 1500;
      if (o.cash + state.money < cost) return card(o.n, T("You can't afford to fortify."), [], done);
      const box = Math.min(o.cash, cost);
      o.cash -= box;
      state.money -= cost - box;
      (o.fort ||= {})[c + ":" + z] = true;
      card(o.n, T("Lookouts and a locked stash. This block will be harder to take."), [], done);
    }

    // ---- mapa de región (ciudades como puntos) y país (hubs)
    function openRegion(rg) {
      stop();
      frame((REGIONS[rg] || rg) + " " + T("map"), openCountry);
      const cs = S.cityKeys.filter((k) => regionOf(k) === rg);
      const pts = cs.map((k) => [k, ...coord(k)]);
      const la = pts.map((p) => p[1]), ln = pts.map((p) => p[2]);
      const [a0, a1] = [Math.min(...la) - 0.1, Math.max(...la) + 0.1], [b0, b1] = [Math.min(...ln) - 0.1, Math.max(...ln) + 0.1];
      const W = 360, H = 270, px = (v) => 16 + ((v - b0) / (b1 - b0 || 1)) * (W - 32), py = (v) => H - 16 - ((v - a0) / (a1 - a0 || 1)) * (H - 32);
      const biggest = new Set(cs.slice().sort((x, y) => SETS[y].length - SETS[x].length).slice(0, 10));
      let svg = `<svg id="gtReg" viewBox="0 0 ${W} ${H}" style="width:100%;max-width:520px;display:block;margin:6px auto;background:#222833;border-radius:12px">`;
      for (const [k, la2, ln2] of pts) {
        const kk = count(k), r = 5 + Math.min(10, SETS[k].length / 18);
        svg += `<g data-c="${esc(k)}" style="cursor:pointer"><circle id="gtD_${esc(k).replace(/\W/g, "_")}" cx="${px(ln2).toFixed(1)}" cy="${py(la2).toFixed(1)}" r="${r.toFixed(1)}" fill="${colorOf(kk.dom)}" stroke="#fff" stroke-width="${kk.mine ? 3 : 1}" opacity=".92"/>${biggest.has(k) ? `<text x="${(px(ln2) + r + 2).toFixed(1)}" y="${(py(la2) + 4).toFixed(1)}" font-size="9" fill="#fff">${esc(k)}</text>` : ""}</g>`;
      }
      svg += "</svg>";
      sList.innerHTML = `<div style="padding:8px 14px">${svg}<div style="font-size:12px;opacity:.75">${T("Dot color: who controls most of the city. Gold: you. Tap a city. Live: the map updates while open.")}</div><div id="gtRNews" style="font-size:13px;line-height:1.5;min-height:60px;margin-top:6px"></div></div>`;
      sList.scrollTop = 0;
      document.getElementById("gtReg").onclick = (e) => {
        const gEl = e.target.closest && e.target.closest("g[data-c]");
        if (gEl) (tap(), openCity(gEl.getAttribute("data-c"), () => openRegion(rg)));
      };
      const feed = [];
      timer = setInterval(() => {
        if (!document.getElementById("gtReg")) return stop();
        const c = cs[Math.floor(Math.random() * cs.length)];
        const f = skirmish(c);
        if (!f) return;
        const d = document.getElementById("gtD_" + c.replace(/\W/g, "_"));
        if (d) {
          d.setAttribute("fill", colorOf(count(c).dom));
          d.setAttribute("stroke-width", "4");
          setTimeout(() => d && d.setAttribute("stroke-width", count(c).mine ? "3" : "1"), 700);
        }
        feed.unshift(`${esc(c)}: ${esc(f.text || "")}`);
        feed.length = Math.min(feed.length, 6);
        const nn = document.getElementById("gtRNews");
        if (nn) nn.innerHTML = feed.map((x) => `<div>${x}</div>`).join("");
      }, 1500);
    }

    function openCountry() {
      stop();
      frame(T("Territory"), () => X.openGang());
      const chev = typeof CHEV !== "undefined" ? CHEV : "";
      const regs = Object.keys(REGIONS).filter((k) => k !== "all");
      let html = `<div class="sec">${T("United States")}</div>`;
      for (const rg of regs) {
        const cs = S.cityKeys.filter((k) => regionOf(k) === rg);
        let blocks = 0, mine = 0;
        cs.forEach((k) => {
          const x = count(k);
          blocks += x.n;
          mine += x.mine;
        });
        html += X.row("gtR_" + rg, sImg(rg), REGIONS[rg], `${cs.length} ${T("cities")} · ${blocks} ${T("blocks")} · ${T("You")} ${pct(mine, blocks)}%`, false, chev);
      }
      html += `<div class="sec">${T("More")}</div>` + X.row("gtHome", cImg(state.city, state.country), T("My city"), state.city || "-", !state.city, chev);
      sList.innerHTML = html;
      regs.forEach((rg) => (document.getElementById("gtR_" + rg).onclick = () => (tap(), openRegion(rg))));
      const h = document.getElementById("gtHome");
      if (h && !h.classList.contains("dis")) h.onclick = () => (tap(), openCity(state.city, openCountry));
    }

    window.FL_GANG_TURF = { openCityGrid, colorOf, openCountry, openCity, openRegion, count, owner, skirmish, yearSim, setOwner, zonesOf, stop, COLOR };
  }
})();
