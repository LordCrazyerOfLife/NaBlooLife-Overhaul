/* old-ladders.js: promotions for the 1800s / early 1900s trades (OLD_JOBS in scripts/core/02).
 * Before this every old job had a one-rung ladder ([itself]), so a blacksmith stayed "Blacksmith" for 50 years.
 * Rank 0 keeps the original title (so OLD_JOB_TO, OLD_EMP, OLD_REQ and the 1800s job events still match).
 * Left out on purpose: jobs whose title drives another system (Coal Miner / Cave Miner -> mining, Lumberjack -> timber,
 * Soldier, Bounty Hunter, Midwife, Farmer, Fisherman) and the self-employed (Shopkeeper, Merchant, Tavern Keeper).
 * Test: node dev/old_ladders_test.js */
(() => {
  "use strict";
  const L = {
    Washerwoman: [["Laundress", 1.3], ["Laundry Forewoman", 1.7]],
    "Chimney Sweep": [["Master Sweep", 1.8]],
    Seamstress: [["Dressmaker", 1.5], ["Master Dressmaker", 2.2]],
    Housemaid: [["Head Housemaid", 1.3], ["Housekeeper", 1.8]],
    Servant: [["Footman", 1.3], ["Under-Butler", 1.7], ["Butler", 2.3]],
    "Farm Hand": [["Head Farm Hand", 1.3], ["Farm Overseer", 1.8], ["Estate Steward", 2.6]],
    Shepherd: [["Head Shepherd", 1.4]],
    "Stable Hand": [["Groom", 1.3], ["Head Groom", 1.7], ["Stable Master", 2.3]],
    "Dock Worker": [["Stevedore Gang Boss", 1.5], ["Wharf Master", 2.4]],
    Carpenter: [["Journeyman Carpenter", 1.4], ["Master Carpenter", 2], ["Master Builder", 3]],
    "Factory Worker": [["Machine Operator", 1.3], ["Foreman", 1.8], ["Mill Superintendent", 3]],
    Baker: [["Journeyman Baker", 1.35], ["Master Baker", 1.9]],
    Tailor: [["Journeyman Tailor", 1.35], ["Master Tailor", 2]],
    Blacksmith: [["Journeyman Blacksmith", 1.35], ["Master Blacksmith", 2]],
    Cobbler: [["Journeyman Cobbler", 1.3], ["Master Cobbler", 1.8]],
    Printer: [["Journeyman Printer", 1.35], ["Master Printer", 1.9], ["Print Shop Foreman", 2.4]],
    Schoolteacher: [["Head Teacher", 1.5], ["Headmaster", 2.2]],
    Constable: [["Police Sergeant", 1.4], ["Police Inspector", 2], ["Chief Constable", 3]],
    Clerk: [["Senior Clerk", 1.4], ["Chief Clerk", 2], ["Office Manager", 2.8]],
    Priest: [["Parish Priest", 1.4], ["Monsignor", 2]],
    Clergyman: [["Rector", 1.5], ["Archdeacon", 2.2]],
    Doctor: [["Senior Physician", 1.5], ["Chief Physician", 2.2]],
    Surgeon: [["Senior Surgeon", 1.4], ["Chief of Surgery", 2]],
    Lawyer: [["Senior Lawyer", 1.5], ["Senior Partner", 2.3]],
    Banker: [["Bank Manager", 1.6], ["Bank Director", 2.6]],
    "Railway Worker": [["Brakeman", 1.3], ["Locomotive Engineer", 1.9], ["Station Master", 2.6]],
    Sailor: [["Able Seaman", 1.3], ["Boatswain", 1.7], ["First Mate", 2.4], ["Ship Captain", 4]],
    "Civil Engineer": [["Senior Engineer", 1.4], ["Chief Engineer", 2]],
    Scientist: [["Senior Scientist", 1.4], ["Research Director", 2]],
    Surveyor: [["Senior Surveyor", 1.4], ["Chief Surveyor", 1.9]],
    Architect: [["Senior Architect", 1.4], ["Principal Architect", 2]],
    Dentist: [["Senior Dentist", 1.4]],
    Pharmacist: [["Head Pharmacist", 1.4]],
    "Veterinary Surgeon": [["Senior Veterinary Surgeon", 1.4]],
    Lecturer: [["Senior Lecturer", 1.4], ["Reader", 1.8]],
    Chemist: [["Senior Chemist", 1.4], ["Chief Chemist", 1.9]],
    "Agricultural Specialist": [["Senior Agricultural Specialist", 1.4]],
    Historian: [["Senior Historian", 1.4]],
    Tutor: [["Senior Tutor", 1.3]],
  };
  function apply() {
    let list;
    try { list = OLD_JOBS; } catch { return false; } // eslint-disable-line no-undef
    let n = 0;
    for (const e of list) {
      const rungs = L[e.t];
      if (!rungs || (e.ladder && e.ladder.length > 1)) continue;
      // plain copies only: state.job.ladder must not point back at itself (saves / clones)
      const plain = (o) => { const c = { ...o }; delete c.ladder; delete c.rank; return c; };
      const ladder = [plain(e), ...rungs.map(([t, m]) => ({ ...plain(e), t, pay: Math.round(e.pay * m) }))];
      e.ladder = ladder; e.rank = 0;
      n++;
    }
    window.FL_OLD_LADDERS = { L, applied: n };
    return true;
  }
  // repair a job taken before this file existed: give it the new ladder on load
  function fixCurrent() {
    try {
      const j = state.job;
      if (!j || j.ladder && j.ladder.length > 1) return;
      const base = OLD_JOBS.find((e) => e.t === j.t && e.ladder && e.ladder.length > 1);
      if (base) { j.ladder = base.ladder; j.rank = 0; }
    } catch {}
  }
  apply();
  setTimeout(fixCurrent, 1200);
})();
