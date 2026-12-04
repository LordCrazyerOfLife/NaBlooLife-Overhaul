/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] SF World: campañas encadenadas (sfw-campaigns.js). Pack "sfw-campaigns". Necesita special-forces-world, sfw-ops y sfw-campaigns-data.
 * Una campaña dura 3 años (una fase por Age up). Lo que decides en la fase 1 (infiltrar un informante, robar planos...) deja
 * banderas (flags) que abren o cierran opciones en las fases 2 y 3 y cambian el resultado final. Se basan en operaciones reales
 * pero NO tienen año: se pueden jugar en cualquier epoca (los datos no mencionan fechas ni tecnologia concreta).
 * Datos: FL_SFW_CAMPAIGNS (sfw-campaigns-data.js). Esquema en ese archivo. */
(() => {
  "use strict";
  const W = window.FL_SFWORLD, DATA = window.FL_SFW_CAMPAIGNS;
  if (!W || !Array.isArray(DATA) || W.campaigns) return;
  const { EXT, addRep, coverFor, endMission } = W;
  const pol = W.pol, st = () => state.stats;
  const clamp100 = (v) => Math.max(0, Math.min(100, v));
  const eligible = (u) => {
    const j = state.job, done = pol().campsDone || [];
    return DATA.filter((c) => !done.includes(c.id) && (c.units === "*" || c.units.includes(u.id)) && (j.rank || 0) >= (c.minRank || 0));
  };
  const bar = (n) => "■".repeat(Math.max(0, n)) || "—";

  function start(u, c) {
    const j = state.job;
    j.camp = { id: c.id, phase: 0, last: -1, ctx: { noise: 0, hostage: 0, intel: 0, team: 0, tilt: 0, flags: [], log: [] } };
    say(`I was read into ${c.title}.`);
    runPhase(u, c);
  }
  function runPhase(u, c) {
    const j = state.job, k = j.camp, ctx = k.ctx, i = k.phase, ph = c.phases[i];
    k.last = state.age;
    const opts = ph.c.filter((o) => { const need = o[5]; if (!need) return true; return need.startsWith("!") ? !ctx.flags.includes(need.slice(1)) : ctx.flags.includes(need); });
    jCard({
      tag: u.name, iconSrc: `mil/${u.icon}.png`, title: `${c.title}: ${ph.t} (${i + 1}/${c.phases.length})`, surprise: !0,
      lead: `${i === 0 ? `<small>Inspired by ${c.inspired}.</small><br><br>${c.d}<br><br>` : `<small>${i === 1 ? "A year later." : "A year after that."}</small><br><br>`}${ph.d}${ctx.log.length ? `<br><br><small>Last time: ${ctx.log[ctx.log.length - 1]}</small>` : ""}`,
      rows: [["Where", c.place], ["For", (c.clients && c.clients[u.id]) || c.client], ["Against", c.against], ["Noise", bar(ctx.noise)], ["Intel", bar(ctx.intel)]],
      choices: opts.map(([lab, tag, fx, line, set]) => [lab, () => {
        ctx.noise += fx.noise || 0; ctx.hostage += fx.hostage || 0; ctx.intel += fx.intel || 0; ctx.team += fx.team || 0;
        ctx.tilt += u.style[tag] || 0; ctx.log.push(line); if (set && !ctx.flags.includes(set)) ctx.flags.push(set);
        if (++k.phase < c.phases.length) return setTimeout(() => notice("The operation moves on", `${line}<br><br>Next year the next stage begins.`, null, !0), 80);
        setTimeout(() => finish(u, c), 150);
      }]),
    });
  }
  function finish(u, c) {
    const j = state.job, ctx = j.camp.ctx, client = coverFor((c.clients && c.clients[u.id]) || c.client);
    const surv = Math.round(0.45 * st().Health + 0.35 * st().Happiness + 0.2 * (j.perf ?? 50));
    const p = Math.max(0.08, Math.min(0.95, 0.55 + ctx.tilt / 3 + 0.05 * ctx.intel - 0.06 * Math.max(0, ctx.noise) - 0.03 * Math.max(0, ctx.team) + (surv / 100 - 0.5) * 0.3 + ((j.perf ?? 50) - 50) / 300 - (c.danger || 0.7) * 0.12 - 0.02 * Math.max(0, ctx.hostage) + 0.02 * ctx.flags.length));
    const r = Math.random(), kind = r < p * 0.55 ? "clean" : r < p ? "costly" : "failed";
    const extra = ctx.flags.map((f) => c.extra && c.extra[f]).filter(Boolean);
    const txt = `${c.end[kind]}${extra.length ? "<br><br>" + extra.join(" ") : ""}`;
    const P = pol(); (P.campsDone ||= []).push(c.id); j.camp = null;
    const ms = { t: c.title, place: c.place, client: (c.clients && c.clients[u.id]) || c.client, against: c.against, danger: c.danger || 0.7 };
    if (kind === "clean") {
      j.perf = Math.min(100, j.perf + rint(10, 16)); j.loyaltyAdj = (j.loyaltyAdj || 0) + 5; st().Happiness = clamp100(st().Happiness + rint(4, 9)); renderStats(); addRep(client, rint(16, 24));
      say(`${c.title}: a clean success after three years.`); awardMedal(chance(0.3) ? "Silver Star" : "Bronze Star", { note: c.title });
      endMission(u, ms, "clean", { ctx, campaign: !0 });
      return notice("Campaign complete", `${txt}<br><br>+performance. Standing with ${client} rises a lot.`, null, !0);
    }
    if (kind === "costly") {
      st().Health = Math.max(1, st().Health - rint(8, 25)); j.perf = Math.min(100, j.perf + rint(3, 8)); renderStats(); addRep(client, rint(8, 13));
      const lost = chance(0.4 + 0.1 * Math.max(0, ctx.team)); if (lost) P.lost++; if (ctx.hostage >= 2 && chance(0.5)) P.guilt++;
      say(`${c.title}: it worked, at a cost.`); if (chance(0.45)) awardMedal("Purple Heart", { note: c.title });
      endMission(u, ms, "costly", { ctx, lost, campaign: !0 });
      return notice("Campaign complete, at a cost", `${txt}${lost ? "<br><br>A teammate did not come home." : ""}`, null, !0);
    }
    if (chance(Math.min(0.5, 0.06 * (c.danger || 0.7) * u.drawbacks.riskMul))) return (say(`I was killed during ${c.title}.`), setTimeout(() => die(`${c.title} (${u.name})`), 300));
    st().Health = Math.max(1, st().Health - rint(15, 40)); st().Happiness = clamp100(st().Happiness - rint(6, 14)); j.perf = Math.max(0, j.perf - 8); renderStats(); addRep(client, 1);
    const lost = chance(0.6); if (lost) P.lost++; if (ctx.hostage >= 1 && chance(0.6)) P.guilt++;
    say(`${c.title}: three years of work ended in failure.`);
    endMission(u, ms, "failed", { ctx, lost, campaign: !0 });
    notice("Campaign failed", `${txt}${lost ? "<br><br>A teammate did not come home." : ""}`, null, !0);
  }

  // una campana en curso tiene prioridad sobre misiones sueltas; si no hay, 22% de empezar una
  EXT.priorityUnit.push((u) => {
    const j = state.job, k = j && j.camp;
    if (k) {
      const c = DATA.find((x) => x.id === k.id);
      if (!c || k.last === state.age) { if (!c) j.camp = null; return false; }
      whenClear(() => runPhase(u, c)); return true;
    }
    if (!chance(0.22)) return false;
    const pool = eligible(u); if (!pool.length) return false;
    const c = pool[Math.floor(Math.random() * pool.length)];
    whenClear(() => start(u, c)); return true;
  });
  W.campaigns = { DATA, start, runPhase, finish, eligible };
})();
