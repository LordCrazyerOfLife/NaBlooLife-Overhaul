/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Creative World (creative-world.js): el mundo de las carreras creativas. ~200 artistas NPC, 20 sellos, 15 agencias y
 * 40 marcas, TODOS ficticios y calculados por hash (no se guardan). Solo se guarda state.creative.w = {y} (el año del mundo).
 * Da: charts de la ciudad, ofertas de sellos y agencias, marcas, y un feed de titulares. Textos en inglés. */
(() => {
  "use strict";
  if (window.FL_CREATIVE_WORLD) return;

  function boot(n) {
    if (window.FL_CREATIVE) return init(window.FL_CREATIVE);
    if ((n || 0) < 300) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(X) {
    const { C, clampN, news, NAMES } = X;

    // hash determinista (mulberry32 sobre una semilla de texto)
    function seed(s) {
      let h = 1779033703 ^ s.length;
      for (let i = 0; i < s.length; i++) (h = Math.imul(h ^ s.charCodeAt(i), 3432918353)), (h = (h << 13) | (h >>> 19));
      return () => {
        h = Math.imul(h ^ (h >>> 16), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        return ((h ^= h >>> 16) >>> 0) / 4294967296;
      };
    }
    const R = (s) => seed("cw|" + s);
    const pickR = (r, a) => a[Math.floor(r() * a.length)];

    const GENRES = ["hip hop", "trap", "drill", "pop", "R&B", "reggaeton", "rock", "EDM", "latin urban", "country", "indie", "soul"];
    const F1 = ["Kid", "Lil", "Big", "Young", "MC", "DJ", "Saint", "Prince", "Queen", "Baby", "Dr.", "Sir"];
    const F2 = ["Vanta", "Ember", "Halcyon", "Solano", "Reyes", "Monroe", "Delmar", "Blaze", "Voss", "Jay", "Cipher", "Marlow", "Quartz", "Nova", "Onyx", "Ricochet", "Tango", "Sable", "Kismet", "Fenix", "Loko", "Mirage", "Wren", "Zephyr", "Rook", "Indigo", "Cobra", "Lux", "Dusty", "Pico"];
    const F3 = ["", "", "", " Jr.", " the 2nd", " Beats", " Official", " XO", " Wav", " 3000"];

    // ---------------------------------------------------------------- artistas NPC (200)
    const N_NPC = 200;
    const npcs = [];
    for (let i = 0; i < N_NPC; i++) {
      const r = R("a" + i);
      npcs.push({
        id: i,
        name: pickR(r, F1) + " " + pickR(r, F2) + pickR(r, F3),
        genre: pickR(r, GENRES),
        base: Math.pow(r(), 1.7) * 92 + 2, // fama base: pocos famosos, muchos locales
        phase: r() * 6.28,
        amp: 6 + r() * 16,
        label: Math.floor(r() * 20), // índice de sello
        city: Math.floor(r() * 6),
      });
    }
    const fameAt = (a, y) => clampN(Math.round(a.base + Math.sin(a.phase + y * 0.9) * a.amp + (R("w" + a.id + "|" + y)() - 0.5) * 8), 1, 99);
    const yNow = () => ((C().w || {}).y || 0);

    // ---------------------------------------------------------------- sellos (20)
    const LK = [
      ["major", "Big and brutal: huge reach, you keep little.", 2.4, 0.16, true, 5],
      ["indie", "Friendly and small: real support, small checks.", 0.8, 0.5, false, 3],
      ["gang", "Run by people from the neighborhood. Fast money, long memory.", 1.4, 0.3, true, 4],
      ["pop", "A hit factory: they shape your image.", 1.9, 0.2, true, 5],
      ["latin", "Latin urban powerhouse with festival access.", 1.5, 0.3, false, 4],
    ];
    const LN = ["Nightshade Records", "Gold Coast Music", "Blue Static", "Ironwood Entertainment", "Velvet Hour Records", "Rustbelt Sound", "Neon Parish", "Highrise Music Group",
      "Paper Moon Collective", "Slowburn Audio", "Crownline Records", "Underpass Music", "Tidewater Sound", "Black Orchid Records", "Sunday Tape Club", "Skyline Latin Group", "Bando Sound", "Copper Kettle Records", "Echo District", "Lowtide Music"];
    const KIND_OF = [0, 1, 2, 3, 4, 1, 0, 3, 1, 1, 0, 2, 1, 3, 1, 4, 2, 1, 0, 1];
    const labels = LN.map((n, i) => ({ id: i, n, kind: LK[KIND_OF[i]][0], blurb: LK[KIND_OF[i]][1], adv: LK[KIND_OF[i]][2], share: LK[KIND_OF[i]][3], masters: LK[KIND_OF[i]][4], years: LK[KIND_OF[i]][5] }));

    // ---------------------------------------------------------------- agencias (15) y marcas (40)
    const AG = ["Northline Models", "Prism Management", "Velour Agency", "Cedar & Vale", "Apex Faces", "Lantern Talent", "Harbor & Finch", "Silvergate Models", "Moonrise Mgmt", "Citadel Faces", "Orchard Row", "Bluebird Agency", "Halo Collective", "Redwood Talent", "Stone & Lace"];
    const agencies = AG.map((n, i) => ({ id: i, n, tier: i < 3 ? 3 : i < 7 ? 2 : i < 11 ? 1 : 0, cut: [0.15, 0.2, 0.25, 0.3][Math.floor(R("g" + i)() * 4)] }));
    const BC = ["luxury", "sport", "cosmetics", "streetwear", "beauty"];
    const BN = ["Maison Veraux", "Northline Atelier", "Kestrel & Co", "Lumina Beauty", "Atlas Street", "Orchid Lane", "Fable Denim", "Solstice Sport", "Ardent Paris", "Velvetine", "Crest Athletic", "Ember Cosmetics", "Pallas Watches", "Rue Margaux", "Tideline Swim", "Onyx Atelier", "Glasswing", "Hollis & Brook", "Marlow Leather", "Quill Skincare", "Stratus Run", "Vireo Jewelry", "Noor Fragrance", "Cobalt Denim", "Sable & Rose", "Zenith Gear", "Fenwick Tailors", "Lark Cosmetics", "Mosaic Street", "Aurelia House", "Tempo Sportswear", "Briar Beauty", "Ivory Lane", "Dune Streetwear", "Opal Skin", "Kinetic Co", "Palais Royale", "Rook Sneakers", "Saffron Beauty", "Wren & Thread"];
    const brands = BN.map((n, i) => ({ id: i, n, cat: BC[i % 5], budget: 1 + (i % 4), taste: ["young face", "classic look", "fitness", "edgy", "any"][Math.floor(R("b" + i)() * 5)] }));

    // ---------------------------------------------------------------- consultas
    const cityList = () => ["Downtown", "Eastside", "Westside", "Northside", "Southside", "Uptown"];
    function chart(c, o) { // top 10 de la ciudad: NPCs de esta ciudad + tú
      const y = yNow();
      const cityN = (typeof state.city === "string" ? seed("c" + state.city)() : 0.5);
      const mine = Math.floor(cityN * 6);
      const arr = npcs.filter((a) => (a.city + mine) % 3 === 0).map((a) => ({ n: a.name, f: fameAt(a, y), you: false }));
      if (o && o.on) arr.push({ n: (o.name || "You") + " (you)", f: c.fame, you: true });
      arr.sort((a, b) => b.f - a.f);
      const rank = arr.findIndex((e) => e.you) + 1;
      return { top: arr.slice(0, 10), rank, total: arr.length };
    }
    function labelOffer(c, fame) { // ofertas deterministas del año: 1-3 sellos según tu fama
      const y = yNow();
      const r = R("lo" + y + "|" + Math.floor(fame / 10));
      const n = fame < 8 ? 0 : fame < 25 ? 1 : fame < 55 ? 2 : 3;
      const out = [];
      const seen = new Set();
      for (let k = 0; k < n; k++) {
        const L = labels[Math.floor(r() * labels.length)];
        if (seen.has(L.id)) continue;
        seen.add(L.id);
        const adv = Math.round((2000 + fame * fame * 14) * L.adv * (0.7 + r() * 0.6));
        out.push({ id: L.id, n: L.n, kind: L.kind, blurb: L.blurb, adv, share: L.share, masters: L.masters, years: L.years });
      }
      return out;
    }
    function agencyOffer(c, fame) {
      const y = yNow();
      const r = R("ao" + y + "|" + Math.floor(fame / 8));
      const maxTier = fame < 10 ? 0 : fame < 30 ? 1 : fame < 60 ? 2 : 3;
      const pool = agencies.filter((a) => a.tier <= maxTier);
      const out = [];
      const seen = new Set();
      for (let k = 0; k < 3; k++) {
        const a = pool[Math.floor(r() * pool.length)];
        if (!a || seen.has(a.id)) continue;
        seen.add(a.id);
        out.push({ id: a.id, n: a.n, tier: a.tier, cut: a.cut, years: 1 + Math.floor(r() * 3), exclusive: a.tier >= 2 && r() < 0.6 });
      }
      return out;
    }
    function brandJobs(c, fame) { // marcas con trabajo este año, según tu fama
      const y = yNow();
      const r = R("bj" + y);
      const k = fame < 10 ? 2 : fame < 30 ? 3 : 4;
      const out = [];
      const seen = new Set();
      for (let t = 0; t < k + 6 && out.length < k; t++) {
        const b = brands[Math.floor(r() * brands.length)];
        if (b.budget > 1 + Math.floor(fame / 28) || seen.has(b.id)) continue;
        seen.add(b.id);
        out.push(b);
      }
      return out;
    }
    const randNpc = (min, max) => { const y = yNow(); const l = npcs.filter((a) => { const f = fameAt(a, y); return f >= (min || 0) && f <= (max || 100); }); return l.length ? l[Math.floor(Math.random() * l.length)] : npcs[0]; };

    // ---------------------------------------------------------------- tick anual y feed
    const HEADS = [
      (a) => `${a.name} drops a surprise ${a.genre} single`, (a) => `${a.name} goes viral overnight`, (a) => `${a.name} sells out a tour`,
      (a) => `${a.name} signs with ${labels[a.label].n}`, (a) => `${a.name} leaves ${labels[a.label].n} after a fight`, (a) => `${a.name} cancels shows, fans worried`,
      (a) => `${a.name} wins a local award`, (a) => `${a.name} drags a rival on a live stream`, (a) => `${a.name} opens a new studio`, (a) => `${a.name} faces a sample lawsuit`,
    ];
    function tick(c) {
      c.w = c.w || { y: 0 };
      c.w.y++;
      const r = R("t" + c.w.y);
      for (let i = 0; i < 2; i++) { const a = npcs[Math.floor(r() * N_NPC)]; news(pickR(r, HEADS)(a)); }
    }
    function nameOf(k, list) {
      if (k === "rival") return randNpc(0, 100).name;
      if (k === "label") return labels[Math.floor(Math.random() * labels.length)].n;
      if (k === "brand") return brands[Math.floor(Math.random() * brands.length)].n;
      if (k === "agency") return agencies[Math.floor(Math.random() * agencies.length)].n;
      return list[Math.floor(Math.random() * list.length)];
    }

    window.FL_CREATIVE_WORLD = { npcs, labels, agencies, brands, chart, labelOffer, agencyOffer, brandJobs, tick, name: nameOf, randNpc, fameAt, cityList, yNow, GENRES };
    console.log("[creative-world] loaded");
  }
})();
