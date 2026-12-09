/*
Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados.
*/
/* [mod] Gang Life (gang-life.js): cada set del catálogo tiene su propia vida. Tamaño, reputación, cuerpos, pérdidas, aliados y opps.
 * Hacen sus spins, disses, alianzas, treguas, reclutamiento, lives, redadas y caen o crecen solos; las victorias cambian el territorio.
 * Estado (state.gangLife.life): solo los sets que han hecho algo (tope 300). El resto se calcula por hash. */
(() => {
  "use strict";
  if (window.FL_GANG_LIFE) return;
  const T = (en) => en;
  function boot(n) {
    if (window.FL_GANG_SETS && window.FL_GANG_API) return init(window.FL_GANG_SETS, window.FL_GANG_API);
    if ((n || 0) < 200) setTimeout(() => boot((n || 0) + 1), 80);
  }
  boot(0);

  function init(S, X) {
    const { hash } = S;
    const { G, clampN } = X;
    const rr = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const pick = (a) => a[rr(0, a.length - 1)];
    const store = () => (G().life ||= {});
    const key = (c, n) => c + "|" + n;
    const defaults = (c, n) => ({ sz: 6 + Math.floor(hash(key(c, n) + "sz") * 50), rp: Math.floor(hash(key(c, n) + "rp") * 45), kl: 0, lo: 0, al: [], op: [], lg: [], t: 0 });
    const read = (c, n) => store()[key(c, n)] || defaults(c, n);
    const write = (c, n) => {
      const st = store(), k = key(c, n);
      if (!st[k]) {
        st[k] = defaults(c, n);
        const ks = Object.keys(st);
        if (ks.length > 300) {
          ks.sort((a, b) => st[a].t - st[b].t).slice(0, ks.length - 300).forEach((x) => delete st[x]);
        }
      }
      const g = G();
      st[k].t = g.lifeT = (g.lifeT || 0) + 1;
      return st[k];
    };
    const power = (e) => Math.max(1, e.sz) * (1 + e.rp / 150);
    const log = (e, t) => {
      e.lg.unshift(t);
      e.lg.length = Math.min(e.lg.length, 4);
    };
    const add = (arr, n) => {
      if (!arr.includes(n)) arr.push(n);
      if (arr.length > 6) arr.shift();
    };
    const short = (n) => String(n).replace(/\s*\([^)]*\)/g, "");

    // dueños actuales de la ciudad con su cantidad de cuadras
    function owners(c, C) {
      const by = {};
      for (let z = 0; z < C.zonesOf(c); z++) {
        const o = C.owner(c, z);
        if (o) (by[o] ||= []).push(z);
      }
      return by;
    }
    function weighted(list, w) {
      const ws = list.map(w);
      let t = ws.reduce((a, b) => a + b, 0), r = Math.random() * t;
      for (let i = 0; i < list.length; i++) if ((r -= ws[i]) <= 0) return list[i];
      return list[list.length - 1];
    }

    // un paso de la vida de la ciudad: devuelve el evento ({text, kind, z?, from?, to?, mine?}) o null
    function step(c, C) {
      const me = C.me();
      const by = owners(c, C);
      const names = Object.keys(by).filter((n) => !(me && n === me.n));
      if (names.length < 2) return null;
      // sets que caen
      const weak = names.find((n) => read(c, n).sz <= 2 && by[n].length && Math.random() < 0.5);
      if (weak) {
        const e = write(c, weak);
        const heir = pick(names.filter((n) => n !== weak));
        by[weak].forEach((z) => C.setOwner(c, z, heir));
        e.sz = 6;
        e.rp = Math.max(0, e.rp - 20);
        const h = write(c, heir);
        h.rp += 4;
        const text = `${short(weak)} ${T("fell apart. Their blocks went to")} ${short(heir)}.`;
        log(h, text);
        return { c, kind: "fall", text, z: by[weak][0], from: weak, to: heir };
      }
      const a = weighted(names, (n) => power(read(c, n)));
      const A = write(c, a);
      const rel = C.rel;
      const r = Math.random();
      const others = Object.keys(by).filter((n) => n !== a);
      const mkText = (t) => {
        log(A, t);
        return t;
      };
      if (r < 0.4) {
        // SPIN
        const b = weighted(others, (n) => (A.al.includes(n) ? 0.05 : 1 + (A.op.includes(n) ? 4 : 0) + (rel([a, "x"], [n, "x"]) <= -45 ? 3 : 0) + (me && n === me.n && (me.grudges || {})[a] >= 3 ? 5 : 0)));
        const isMe = !!(me && b === me.n);
        const B = isMe ? null : write(c, b);
        const pa = power(A);
        const pb = isMe ? me.size * (1 + 0.2) + 6 : power(B);
        const win = Math.random() < pa / (pa + pb);
        const kills = win ? rr(0, 3) : rr(0, 1);
        const W = win ? A : B, Lz = win ? B : A;
        if (win) {
          A.rp += 3 + kills;
          A.kl += kills;
          if (B) {
            B.sz = Math.max(0, B.sz - kills);
            B.lo += kills;
            add(B.op, a);
          }
          add(A.op, b);
        } else if (B) {
          B.rp += 3;
          B.kl += kills;
          A.sz = Math.max(0, A.sz - kills);
          A.lo += kills;
          add(A.op, b);
        }
        let text, flip = null;
        if (isMe) {
          const fort = Object.keys(me.fort || {}).length ? 6 : 0;
          if (win) {
            me.size = Math.max(0, me.size - kills);
            window.FL_GANG_OWN && window.FL_GANG_OWN.grudge(a, 2);
            text = `${short(a)} ${T("spun on YOUR block")}${kills ? ` ${T("and hit")} ${kills} ${T("of your people")}` : ""}.`;
            const zs = by[b] || [];
            const mine = Object.keys(C.mineZones ? C.mineZones(c) : {});
            const zs2 = C.mineZones ? C.mineZones(c) : [];
            if (zs2.length && Math.random() < 0.5 - fort / 40) flip = pick(zs2);
          } else {
            text = `${short(a)} ${T("spun on your block and got run off.")}`;
            window.FL_GANG_OWN && window.FL_GANG_OWN.addCityRep(c, 2);
          }
        } else if (win) {
          text = pick([
            `${short(a)} ${T("spun on")} ${short(b)}${kills ? ` ${T("and put")} ${kills} ${T("down")}` : ` ${T("but nobody got hit")}`}.`,
            `${short(a)} ${T("rolled through")} ${short(b)}${T("'s block")}${kills ? `. ${kills} ${T("down")}` : ""}.`,
            `${T("Shots on")} ${short(b)}${T("'s block. Everybody is saying it was")} ${short(a)}.`,
          ]);
        } else {
          text = `${short(a)} ${T("spun on")} ${short(b)} ${T("and got run off.")}${kills ? ` ${kills} ${T("of theirs down")}.` : ""}`;
        }
        if (win && kills >= 1 && !isMe && Math.random() < 0.55) {
          const zb = by[b] || [];
          if (zb.length) flip = pick(zb);
        }
        const ev = { c, kind: "spin", text: mkText(text), mine: false };
        if (flip != null && win) {
          const from = b;
          C.setOwner(c, flip, a);
          Object.assign(ev, { z: flip, from, to: a, mine: isMe });
          ev.text += " " + T("The block changed hands.");
          if (isMe && window.FL_GANG_OWN) window.FL_GANG_OWN.lostBlock(c, flip, a);
        }
        if (B) log(B, ev.text);
        return ev;
      }
      if (r < 0.54) {
        const b = pick(others);
        A.rp += 2;
        if (!(me && b === me.n)) add(write(c, b).op, a);
        add(A.op, b);
        return { c, kind: "diss", text: mkText(pick([`${short(a)} ${T("dropped a diss track about")} ${short(b)}.`, `${short(a)} ${T("posted receipts on")} ${short(b)} ${T("online. The comments are on fire.")}`, `${short(a)} ${T("went live on TikTok and roasted")} ${short(b)}.`])) };
      }
      if (r < 0.61) {
        const b = pick(others.filter((n) => !A.op.includes(n)) .concat([]));
        if (!b || (me && b === me.n)) return null;
        add(A.al, b);
        add(write(c, b).al, a);
        A.op = A.op.filter((x) => x !== b);
        return { c, kind: "ally", text: mkText(`${short(a)} ${T("and")} ${short(b)} ${T("are running together now.")}`) };
      }
      if (r < 0.66) {
        if (!A.op.length) return null;
        const b = A.op.shift();
        return { c, kind: "truce", text: mkText(`${short(a)} ${T("and")} ${short(b)} ${T("called a truce after too many funerals.")}`) };
      }
      if (r < 0.82) {
        const n = rr(1, 4);
        A.sz += n;
        A.rp += 1;
        return { c, kind: "recruit", text: mkText(`${short(a)} ${T("put")} ${n} ${T("new youngins on.")}`) };
      }
      if (r < 0.9) {
        const n = rr(1, 3);
        A.sz = Math.max(0, A.sz - n);
        A.rp = Math.max(0, A.rp - 2);
        return { c, kind: "raid", text: mkText(`${T("Police raided")} ${short(a)}. ${n} ${T("arrested")}.`) };
      }
      A.rp += 2;
      return { c, kind: "hype", text: mkText(`${short(a)} ${T("dropped a new song. The block is playing it everywhere.")}`) };
    }

    // fin de año: crecen o se encogen según cómo les fue
    function year(c, C) {
      const by = owners(c, C);
      for (const n of Object.keys(by)) {
        const e = read(c, n);
        if (!store()[key(c, n)] && Math.random() < 0.6) continue;
        const w = write(c, n);
        w.sz = clampN(w.sz + rr(-2, 5) + Math.floor(by[n].length / 3), 0, 400);
        w.rp = clampN(w.rp - 2, 0, 100);
      }
    }

    function profile(c, n) {
      const e = read(c, n);
      const rows = [
        [T("Members"), Math.max(0, e.sz)],
        [T("Rep"), Math.round(e.rp)],
        [T("Bodies"), e.kl],
        [T("Lost"), e.lo],
        [T("Allies"), e.al.map(short).join(", ") || "-"],
        [T("Opps"), e.op.map(short).join(", ") || "-"],
      ];
      return { rows, last: e.lg[0] || null, log: e.lg };
    }

    window.FL_GANG_LIFE = { step, year, profile, read };
  }
})();
