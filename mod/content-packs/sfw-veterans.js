/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] SF World: veteranos y consecuencias (sfw-veterans.js). Pack "sfw-veterans". Necesita special-forces-world.
 * - Veteranos (state.veteran, ya fuera del servicio): reuniones de unidad, pesadillas ligadas a lo que viviste en mision
 *   (state.sfPol.lost = companeros perdidos, .guilt = culpa), contratos privados (PMC), consultoria y NDA, un veterano en problemas,
 *   homenaje a un companero caido, condecoracion tardia, pension de la Legion.
 * - Consecuencias: investigacion tras una operacion que sale mal, chantaje si vendiste secretos, represalia de los paises que te quemaron.
 * Un evento por ano como mucho; todo sale de la bitacora real (state.sfPol.log / .served). */
(() => {
  "use strict";
  const W = window.FL_SFWORLD;
  if (!W || W.vets) return;
  const { EXT, addRep, rep } = W;
  const P = () => W.pol(), st = () => state.stats;
  const money = (n) => { if (typeof state.money === "number") state.money += n; };
  const usd = (n) => (typeof window.usd === "function" ? window.usd(Math.round(n)) : "$" + Math.round(n).toLocaleString());
  const lastUnit = () => { const s = P().served; return s.length ? W.UNITS.find((u) => u.id === s[s.length - 1].id) : null; };
  const unitName = () => { const u = lastUnit(); return u ? u.name : (state.veteran && state.veteran.branch) || "the service"; };
  const icon = () => { const u = lastUnit(); return u ? `mil/${u.icon}.png` : "mil/medal-military.png"; };
  const isVet = () => !!state.veteran && !isMil() && (!state.job || !state.job.sfw);
  const lastOp = () => { const l = P().log; return l.length ? l[l.length - 1] : null; };
  const fx = (o) => { for (const [k, v] of Object.entries(o)) st()[k] = Math.max(0, Math.min(100, st()[k] + v)); renderStats(); };
  const done = () => {};

  // ---------------------------------------------------------------- veteranos
  const VET = [
    { id: "reunion", w: 3, ok: () => P().served.length > 0, run: () => {
      const op = lastOp();
      jCard({ tag: unitName(), iconSrc: icon(), title: "Unit reunion", surprise: !0,
        lead: `Men from the ${unitName()} are meeting in a pub with no sign on the door.${op ? ` Somebody brings up ${op.t}. The table goes quiet, then someone raises a glass.` : ""}`,
        choices: [["Go and stay until closing", () => { fx({ Happiness: rint(6, 12) }); say("I met the old unit for a drink."); notice("Old friends", "You laughed more than you have in years, and a few things you could never tell anyone else were said out loud.", null, !0); }],
          ["Send a card and skip it", () => { fx({ Happiness: -rint(0, 3) }); say("I skipped the unit reunion."); }]] });
    } },
    { id: "nightmares", w: 4, ok: () => P().lost > 0 || P().guilt > 0, run: () => {
      const p = P(), why = p.lost > 0 ? "the teammate you could not bring home" : "the hostages you could not protect";
      jCard({ tag: "Veteran", iconSrc: "mil/x-ambulance.png", title: "Nightmares", surprise: !0,
        lead: `You wake at 3 a.m., soaked in sweat, and you were back in ${lastOp() ? lastOp().place : "the field"}. It was ${why}.`,
        choices: [
          ["See a therapist who works with veterans", () => { money(-rint(500, 2000)); fx({ Happiness: rint(4, 10) }); p.guilt = Math.max(0, p.guilt - 1); say("I started seeing a veterans' therapist."); notice("It helps", "It takes months to say any of it. Then it gets a little lighter.", null, !0); }],
          ["Call a friend from the unit", () => { fx({ Happiness: rint(2, 7) }); say("I called a friend from the unit at 3 a.m."); notice("He picks up", "He does not say much. He does not need to.", null, !0); }],
          ["Drink until it goes away", () => { fx({ Health: -rint(3, 9), Happiness: -rint(2, 6) }); say("I drank to get through the night."); notice("It comes back", "It is quiet until morning. Then it starts again.", null, !0); }]] });
    } },
    { id: "pmc", w: 2, ok: () => P().served.length > 0 && state.age < 58, run: () => {
      const gold = rint(80, 220) * 1000;
      jCard({ tag: "Offer", iconSrc: "mil/x-gun.png", title: "A private contract", surprise: !0,
        lead: `A man in a rented suite offers ${usd(gold)} for six months of work protecting a convoy in a country you have to look up. Your unit's name is on his file. The contract says nothing about who the client is.`,
        choices: [["Take the contract", () => { money(gold); fx({ Health: -rint(0, 10), Happiness: -rint(0, 5) }); addRep("France", 0); if (chance(0.08)) return (say("I was killed on a private contract."), setTimeout(() => die("a private security contract abroad"), 300)); if (chance(0.25)) { P().guilt++; setTimeout(() => notice("Questions", "The client turns out to be someone you would not have worked for. Your name is on the paperwork.", null, !0), 100); } say("I took a private security contract."); notice("Paid", `Six months later you are home with ${usd(gold)}.`, null, !0); }],
          ["Turn it down", () => { say("I turned down a private contract."); }]] });
    } },
    { id: "consult", w: 2, ok: () => P().served.length > 0, run: () => {
      const gold = rint(15, 60) * 1000, u = lastUnit(), secret = u ? u.drawbacks.secrecy : 1;
      jCard({ tag: "Offer", iconSrc: "mil/x-laptop.png", title: "Book, film or consultant", surprise: !0,
        lead: `A publisher wants your story. A studio wants a technical adviser for a film about the ${unitName()}. You signed a secrecy agreement. Both are offering ${usd(gold)}.`,
        choices: [
          ["Tell the real story", () => { if (chance(0.3 + 0.2 * secret)) { money(-rint(20, 80) * 1000); fx({ Happiness: -4 }); say("I was sued for breaking my secrecy agreement."); return notice("Sued", "Your old unit's lawyers read the book before the public did. You lose the advance and pay costs.", null, !0); } money(gold); fx({ Happiness: 5 }); say("I published a book about my service."); notice("A bestseller", "The unit's name is on every shelf. Nobody sues.", null, !0); }],
          ["Advise the film and say nothing real", () => { money(Math.round(gold * 0.5)); say("I advised a film about my unit."); notice("Cut and print", "The film gets everything wrong on purpose and you take the cheque.", null, !0); }],
          ["Decline both", () => { fx({ Happiness: 1 }); }]] });
    } },
    { id: "vetinneed", w: 2, ok: () => true, run: () => {
      jCard({ tag: "Veteran", iconSrc: "mil/x-tent.png", title: "A veteran in trouble", surprise: !0,
        lead: `You find out that a man who served with you has been sleeping in his car outside the city. He has not asked for help and he will not.`,
        choices: [["Drive out and bring him home", () => { money(-rint(500, 3000)); fx({ Happiness: rint(4, 9) }); say("I took a fellow veteran in off the street."); notice("He stays a month", "He finds work and a flat. He sends you a postcard.", null, !0); }],
          ["Send money and a number", () => { money(-rint(100, 500)); fx({ Happiness: rint(0, 3) }); say("I sent money to a veteran in trouble."); }],
          ["Look the other way", () => { fx({ Happiness: -rint(3, 8) }); P().guilt++; say("I did not help a veteran in trouble."); notice("You hear later", "He did not make it through the winter.", null, !0); }]] });
    } },
    { id: "memorial", w: 3, ok: () => P().lost > 0, run: () => {
      jCard({ tag: unitName(), iconSrc: "mil/tombstone.png", title: "Memorial", surprise: !0,
        lead: `It is the anniversary of the day you lost a man on ${lastOp() ? lastOp().t : "an operation"}. His family sent a note: they would like to meet the people who were there.`,
        choices: [["Go and meet the family", () => { fx({ Happiness: -rint(0, 4) }); P().guilt = Math.max(0, P().guilt - 1); say("I met the family of a teammate I lost."); notice("What you say", "You tell them what he was like. His mother holds your hand for a long time.", null, !0); }],
          ["Send flowers", () => { fx({ Happiness: -2 }); say("I sent flowers to the family of a teammate I lost."); }]] });
    } },
    { id: "medal", w: 1, ok: () => (state.medals || []).length > 0, run: () => {
      jCard({ tag: "Military", iconSrc: "mil/medal-silverstar.png", title: "A medal, late", surprise: !0,
        lead: `The ministry writes: after a review of the files from ${lastOp() ? lastOp().t : "your service"}, they would like to present you with a decoration in person.`,
        choices: [["Attend the ceremony", () => { awardMedal("Army Commendation Medal", { note: "late honour" }); fx({ Happiness: rint(4, 9) }); say("I received a decoration for my old service."); notice("Pinned on", "A general you do not know pins it on. Your old unit is there in the back row.", null, !0); }],
          ["Decline", () => { say("I declined a late decoration."); }]] });
    } },
    { id: "legionpension", w: 3, ok: () => P().served.some((s) => s.id === "legion") && !P().pensionLegion, run: () => {
      P().pensionLegion = !0; const pay = rint(8, 20) * 1000;
      jCard({ tag: "Foreign Legion", iconSrc: "mil/sf-legion.png", title: "Pension de la Légion", surprise: !0,
        lead: "A letter from Aubagne: a legionnaire who served five years is owed a retirement grant, and a place at the Legion's home for veterans if he ever needs one.",
        choices: [["Claim it", () => { money(pay); say("I claimed my Legion pension."); notice("Merci", `You receive ${usd(pay)}.`, null, !0); }]] });
    } },
  ];
  function vetYearly() {
    if (!isVet() || state.age < 25 || !chance(0.38)) return;
    const pool = VET.filter((e) => e.ok());
    if (!pool.length) return;
    const total = pool.reduce((a, e) => a + e.w, 0); let r = Math.random() * total, pick = pool[0];
    for (const e of pool) { if ((r -= e.w) <= 0) { pick = e; break; } }
    whenClear(pick.run);
  }

  // ---------------------------------------------------------------- consecuencias
  function inquiry(u, ms, result, extra) {
    const bad = result === "failed" || (result === "costly" && extra.lost);
    if (!bad || !chance(0.55)) return;
    setTimeout(() => whenClear(() => jCard({
      tag: u.name, iconSrc: "mil/x-radio.png", title: "Board of inquiry", surprise: !0,
      lead: `Two officers you do not know ask you to walk them through ${ms.t}, minute by minute. They say it is routine. It never is.`,
      choices: [
        ["Take responsibility for what you decided", () => { const j = state.job; if (j) { j.perf = Math.max(0, j.perf - 8); j.loyaltyAdj = (j.loyaltyAdj || 0) + 4; } P().guilt = Math.max(0, P().guilt - 1); renderStats(); say(`I took responsibility at the inquiry into ${ms.t}.`); notice("Noted", "They write down what you said. Your honesty is in the report.", null, !0); }],
        ["Blame the intelligence", () => { if (chance(0.55)) { say("I blamed the intelligence at the inquiry."); return notice("Cleared", "The intelligence officer takes the weight. You never speak again.", null, !0); } const j = state.job; if (j) { j.perf = Math.max(0, j.perf - 20); j.loyaltyAdj = (j.loyaltyAdj || 0) - 12; } renderStats(); say("The inquiry caught me blaming someone else."); notice("They checked", "The intelligence was fine. Your career just got a lot slower.", null, !0); }],
        ["Say you cannot remember", () => { const j = state.job; if (j) j.loyaltyAdj = (j.loyaltyAdj || 0) - 5; notice("Inconclusive", "They close the file and mark it.", null, !0); }]] })), 900);
  }
  function blackmail() {
    const p = P(); if (!p.sold.length || !chance(0.3)) return false;
    const s = p.sold[p.sold.length - 1], j = state.job;
    jCard({ tag: "Threat", iconSrc: "mil/x-skull-and-bones.png", title: "An old friend", surprise: !0,
      lead: `The man who paid you ${usd(s.gold)} in ${s.year} sends a one-line message: a copy of the transfer, and a request. He has been patient. He would like more.`,
      choices: [
        ["Give him what he wants", () => { addRep(s.to, 15); if (j) j.loyaltyAdj = (j.loyaltyAdj || 0) - 20; say(`I gave ${s.to} more secrets.`); notice("It never ends", "The next request comes faster than this one.", null, !0); }],
        ["Go to security and confess", () => { if (j) { j.perf = Math.max(0, j.perf - 25); j.loyaltyAdj = (j.loyaltyAdj || 0) + 6; } p.sold = []; addRep(s.to, -30); renderStats(); say("I confessed to security that I had sold secrets."); notice("A hard year", "You keep your uniform, barely. They put you on a short leash for the rest of your career.", null, !0); }],
        ["Refuse and wait", () => { p.sold = []; addRep(s.to, -10); say("I refused to be blackmailed."); if (chance(0.5)) { if (j) { j.perf = Math.max(0, j.perf - 15); } return notice("It comes out", "A copy of the transfer reaches your commander. It is a bad week.", null, !0); } notice("Nothing", "Nothing comes of it. For now.", null, !0); }]] });
    return true;
  }
  function retaliation() {
    const p = P(); if (!p.burned.length || !chance(0.2)) return false;
    const who = p.burned[Math.floor(Math.random() * p.burned.length)];
    jCard({ tag: "Threat", iconSrc: "mil/x-skull-and-bones.png", title: `${who} has not forgotten`, surprise: !0,
      lead: `You were burned with ${who}. A letter arrives with no stamp and no sender: it names your street, your car and your usual coffee shop.`,
      choices: [
        ["Move and change your routine", () => { money(-rint(2000, 9000)); fx({ Happiness: -rint(2, 6) }); say(`I moved after threats from ${who}.`); notice("Gone quiet", "A few months later it stops.", null, !0); }],
        ["Go to the police and your old unit", () => { fx({ Happiness: -1 }); say(`I reported threats from ${who}.`); notice("Protection", "Two plainclothes officers look after you for a month.", null, !0); }],
        ["Ignore it", () => { if (chance(0.12)) return (say(`I was killed by agents of ${who}.`), setTimeout(() => die(`a targeted killing by agents of ${who}`), 300)); fx({ Health: -rint(0, 8), Happiness: -rint(2, 6) }); notice("A near miss", "Someone has been in your flat. Nothing is taken.", null, !0); }]] });
    return true;
  }
  EXT.afterMission.push(inquiry);
  EXT.yearlyUnit.push(() => { if (!blackmail()) retaliation(); });
  EXT.offDuty.push(() => { if (isVet()) vetYearly(); if (!state.dead && !retaliation()) blackmail(); });

  // la oferta extranjera aceptada deja huella (para el chantaje): el pack principal la llama via W.noteSold
  W.noteSold = (to, gold) => P().sold.push({ to, gold, year: W.yr() });
  W.vets = { VET, vetYearly, inquiry, blackmail, retaliation };
})();
