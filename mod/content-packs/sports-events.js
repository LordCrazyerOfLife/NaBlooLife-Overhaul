/* [mod] Sports Events Catalog for NaBlooLife (sports-events.js).
 * 300 new events per sport for the 13 Sports Expansion careers:
 * Tennis, Baseball, F1, MMA, Golf, Hockey, Cricket, Rugby, Volleyball,
 * Swimming, Gymnastics, Cycling and Esports.
 *
 * Each event has a situation, 2-3 actions (choices), a consequence text and
 * effects/benefits (rank points, money, skills, form, fitness, mentality,
 * technique, injury risk). Loaded as a dependency of sports-expansion and
 * sports-expansion-more.
 * Debug: window.FL_SPORTS_EVENTS.count(id), .keys(id), .raw(id), .build(id, opts)
 */
(() => {
  "use strict";
  if (window.FL_SPORTS_EVENTS) return;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const sayIt = (s) => { try { if (typeof say === "function") say(s); } catch (e) {} };

  const SPORT_IDS = ["tennis", "baseball", "f1", "mma", "golf", "hockey", "cricket", "rugby", "volleyball", "swimming", "gymnastics", "cycling", "esports"];

  // Sport vocabulary: equipment, venue, terms (10 each).
  const VOCAB = {
    tennis: {
      equip: ["racket", "strings", "grip tape", "tennis shoes", "wristband", "training balls", "racket bag", "vibration dampener", "clay shoes", "base layer"],
      venue: ["clay court", "grass court", "hard court", "center court", "indoor arena", "academy court", "roofed stadium", "seaside club", "night session", "practice court"],
      term: ["tiebreak", "five-setter", "second serve", "break point", "Grand Slam", "drop shot", "topspin rally", "match point", "service game", "baseline exchange"],
    },
    baseball: {
      equip: ["glove", "bat", "cleats", "batting gloves", "helmet", "catcher's gear", "pitching rubber", "elbow guard", "batting tee", "equipment bag"],
      venue: ["ballpark", "bullpen", "batting cage", "dugout", "diamond", "minor league stadium", "spring training field", "sandlot", "night game", "clubhouse"],
      term: ["home run", "seventh-inning stretch", "doubleheader", "curveball", "sacrifice bunt", "strikeout", "walk-off", "pickoff move", "bullpen session", "grand slam"],
    },
    f1: {
      equip: ["helmet", "race suit", "steering wheel", "brake pads", "tyre set", "HANS device", "telemetry rig", "gloves", "seat insert", "engine cover"],
      venue: ["street circuit", "pit lane", "simulator room", "grand prix track", "night race", "wet track", "high-speed circuit", "team garage", "grid", "paddock"],
      term: ["pole position", "pit stop", "undercut", "DRS zone", "safety car", "formation lap", "sprint race", "tyre strategy", "qualifying lap", "chequered flag"],
    },
    mma: {
      equip: ["gloves", "mouthguard", "shin guards", "hand wraps", "headgear", "sparring gear", "heavy bag", "groin guard", "training shorts", "cage shoes"],
      venue: ["gym", "octagon", "sparring room", "fight camp", "title arena", "regional show", "weigh-in stage", "recovery room", "dojo", "main card"],
      term: ["takedown", "submission attempt", "ground and pound", "clinch", "knockdown", "decision", "weight cut", "fight week", "title shot", "round card"],
    },
    golf: {
      equip: ["driver", "putter", "irons", "wedges", "golf bag", "rain gloves", "spikes", "rangefinder", "golf balls", "push trolley"],
      venue: ["driving range", "putting green", "links course", "championship course", "clubhouse", "sand trap", "practice bunker", "back nine", "18th green", "tee box"],
      term: ["birdie putt", "eagle chance", "bogey", "tee shot", "chip shot", "long par five", "playoff hole", "sunday leaderboard", "sand save", "course record"],
    },
    hockey: {
      equip: ["stick", "skates", "helmet", "padded gloves", "shoulder pads", "goalie mask", "shin guards", "jersey", "tape roll", "neck guard"],
      venue: ["ice rink", "practice rink", "locker room", "arena", "blue line", "penalty box", "goalie crease", "outdoor rink", "home ice", "press box"],
      term: ["power play", "penalty kill", "overtime winner", "slapshot", "faceoff", "hat trick", "shootout", "line change", "breakaway", "third period"],
    },
    cricket: {
      equip: ["bat", "pads", "helmet", "wicketkeeping gloves", "ball", "batting gloves", "box", "spikes", "abdominal guard", "kit bag"],
      venue: ["cricket ground", "practice nets", "pavilion", "test arena", "outfield", "pitch", "boundary rope", "club ground", "long room", "fielding circle"],
      term: ["cover drive", "wicket", "over", "powerplay", "test match", "run chase", "spin attack", "fielding drill", "maiden over", "last-ball finish"],
    },
    rugby: {
      equip: ["boots", "mouthguard", "scrum cap", "shoulder pads", "training ball", "gum shield", "taping kit", "jersey", "hit shield", "tackle bag"],
      venue: ["training pitch", "scrum machine", "stadium", "club house", "try line", "ruck area", "lineout", "gym", "away ground", "warm-up field"],
      term: ["scrum", "lineout", "conversion kick", "ruck", "maul", "drop goal", "tackle", "kick-off", "try zone", "set piece"],
    },
    volleyball: {
      equip: ["knee pads", "shoes", "volleyball", "ankle braces", "training ball", "setter gloves", "net antenna", "jersey", "taping kit", "ball cart"],
      venue: ["indoor court", "beach court", "training gym", "sports hall", "net", "service line", "back court", "arena", "warm-up area", "club gym"],
      term: ["spike", "set", "dig", "block", "ace serve", "rotation", "tiebreak set", "rally", "serve receive", "match point"],
    },
    swimming: {
      equip: ["goggles", "swimsuit", "cap", "fins", "pull buoy", "kickboard", "paddles", "snorkel", "lane rope", "pool bag"],
      venue: ["50m pool", "practice pool", "aquatics center", "starting block", "long course pool", "warm-up pool", "open water", "pool deck", "training lane", "championship pool"],
      term: ["freestyle final", "butterfly leg", "relay exchange", "flip turn", "personal best", "heat swim", "breath control", "sprint finish", "medley", "touch pad"],
    },
    gymnastics: {
      equip: ["chalk bag", "grips", "leotard", "wrist supports", "floor mat", "balance beam", "uneven bars", "vault table", "trampoline", "ankle wraps"],
      venue: ["gymnasium", "training hall", "apparatus floor", "vault runway", "beam station", "bars area", "competition floor", "warm-up room", "arena", "club gym"],
      term: ["floor routine", "beam dismount", "vault landing", "bars release", "all-around", "balance check", "tumbling pass", "stuck landing", "routine start", "qualification round"],
    },
    cycling: {
      equip: ["helmet", "road bike", "cycling shoes", "kit", "bike computer", "spare wheels", "tires", "bidon", "repair kit", "gloves"],
      venue: ["mountain pass", "velodrome", "training road", "finish line", "team bus", "cobbled sector", "climb", "peloton", "service course", "stage start"],
      term: ["breakaway", "peloton", "time trial", "sprint finish", "climb", "yellow jersey", "lead-out train", "feeding zone", "cobbles", "stage win"],
    },
    esports: {
      equip: ["gaming mouse", "mechanical keyboard", "headset", "monitor", "gaming chair", "mousepad", "controller", "capture card", "PC build", "team jersey"],
      venue: ["LAN center", "online lobby", "tournament stage", "bootcamp", "practice server", "arena", "streaming room", "booth", "finals hall", "team house"],
      term: ["scrim", "patch update", "map veto", "clutch round", "bracket run", "meta pick", "voice comms", "overtime", "playoff stage", "bo3 series"],
    },
  };

  // 30 archetypes x 10 variants = 300 events per sport.
  // fx keys: rp (rank points), money (signed), form, fit (fitness), tech, ment, inj (injury risk), sA/sB (skill boosts).
  const ARCHETYPES = [
    { id: "gear", t: "{eq} Upgrade", l: "Your {eq} is worn out before the {tour} stop. What do you do?", ch: [
      ["Buy the top model", "You bought a new {eq}. Your {sk} feels sharper, but your wallet hurts.", { money: -800, sA: 4, rp: 20 }],
      ["Repair the old one", "You repaired your {eq} for cheap. It works well enough for now.", { money: -120, tech: 2, form: 2 }],
      ["Borrow from a teammate", "You borrowed a {eq} from a teammate. It helps, but the fit is not perfect.", { sA: 2, inj: 4 }],
    ]},
    { id: "recovery", t: "{vn} Recovery Plan", l: "Your body is sore after a long week at the {vn}. Choose your recovery.", ch: [
      ["Book a physio session", "The physio eased your sore muscles at the {vn}.", { money: -250, inj: -12, fit: 5 }],
      ["Rest at home", "You rested at home and skipped the {eq} drills.", { fit: 6, form: 2 }],
      ["Light training only", "You did light drills at the {vn}. You stay sharp but not fully rested.", { sA: 2, inj: 2 }],
    ]},
    { id: "fan", t: "Fans at {vn}", l: "A group of fans waits for you at the {vn} exit after practice.", ch: [
      ["Sign autographs", "You signed autographs for the fans at the {vn}. They loved it.", { rp: 35, ment: 3, fit: -2 }],
      ["Take a quick photo", "You took a quick photo with the fans and moved on.", { rp: 15, form: 2 }],
      ["Walk past", "You walked past the fans at the {vn} without stopping.", { form: -3, fit: 2 }],
    ]},
    { id: "media", t: "Interview after {tm}", l: "A reporter asks you about your {tm} at the {vn}.", ch: [
      ["Stay humble", "You gave a humble answer about your {tm}. The press liked it.", { rp: 25, ment: 2 }],
      ["Make a bold promise", "You promised a big {tm} performance. The headlines are loud, but pressure is on.", { rp: 40, form: 4, tech: -2 }],
      ["No comment", "You walked away from the interview. Simple, but people talked.", { form: -2, ment: 1 }],
    ]},
    { id: "rival", t: "{rv} Calls You Out", l: "{rv} challenges you in public before your next {tour} event.", ch: [
      ["Answer in public", "You fired back at {rv}. The fans are excited for the duel.", { rp: 45, ment: 3, form: -2 }],
      ["Stay silent and focus", "You ignored {rv} and focused on your own training.", { form: 4, tech: 2 }],
      ["Train with {rv}", "You trained with {rv}. It was awkward, but you learned a lot.", { sB: 3, money: -150 }],
    ]},
    { id: "sponsor", t: "Sponsor Deal from {tm}", l: "A {tm} brand wants to sponsor you before the {tour} stop.", ch: [
      ["Sign the deal", "You signed the sponsor deal. The money is good, but shoots take time.", { money: 1500, rp: 20, form: -2 }],
      ["Negotiate for more", "You negotiated hard. The brand paid more, but the talks tired you.", { money: 2200, ment: 2, fit: -2 }],
      ["Decline and train", "You declined the sponsor and kept your focus on {sk}.", { tech: 3, form: 3 }],
    ]},
    { id: "coach", t: "{vn} Coach for {sk}", l: "A respected coach offers to improve your {sk} at the {vn}.", ch: [
      ["Hire the specialist", "You hired the specialist. Your {sk} improved a lot, but the fees were high.", { money: -600, sA: 5 }],
      ["Stay with your team", "You stayed with your current team and kept your routine.", { ment: 2, fit: 2 }],
      ["Group session", "You joined a cheaper group session at the {vn}.", { money: -150, sA: 2, sB: 1 }],
    ]},
    { id: "injury", t: "{eq} Injury Scare", l: "A strange pain shows up while you test your {eq} at the {vn}.", ch: [
      ["Rest fully", "You rested fully. The pain is gone, but you missed a {tour} chance.", { fit: 8, inj: -14, rp: -15 }],
      ["Tape it and push", "You taped it and pushed through. The crowd loved your {tm}, but the pain stayed.", { inj: 10, rp: 30 }],
      ["Cut training load", "You cut your load to protect the {eq} side. Safer, but your form dipped.", { inj: -6, tech: -2 }],
    ]},
    { id: "slump", t: "{sk} Slump at {vn}", l: "Your {sk} is not working at the {vn}. How do you fix it?", ch: [
      ["Extra drill work", "You hammered {sk} drills until it felt right again.", { tech: 4, sA: 3, fit: -4 }],
      ["Study video", "You studied {tm} footage and found the mistake.", { ment: 3, tech: 2 }],
      ["Take a short break", "You took a short break. You came back with a clear head.", { form: 7, fit: 4 }],
    ]},
    { id: "youth", t: "{sp} Youth Camp at {vn}", l: "A {sp} youth camp asks you to visit the {vn} this week.", ch: [
      ["Coach the kids", "You coached the kids at the camp. The federation paid you for it.", { money: 300, ment: 3, rp: 15 }],
      ["Join the camp", "You joined the camp as a mentor and paid the fee.", { money: -200, sA: 3, rp: 25 }],
      ["Skip the camp", "You skipped the camp to rest your {eq}.", { fit: 3 }],
    ]},
    { id: "travel", t: "{vn} Road Trip", l: "You must travel to the {vn} for the {tour}.", ch: [
      ["Fly business class", "You flew comfortably to the {vn}. You arrived fresh.", { money: -900, fit: 3, form: 2 }],
      ["Fly economy", "You flew economy and felt stiff on arrival.", { money: -300, fit: -3, tech: 1 }],
      ["Travel with the team bus", "You rode the team bus with your squad.", { money: -80, ment: 2, fit: 1 }],
    ]},
    { id: "diet", t: "{tm} Nutrition Plan", l: "Your team suggests a new nutrition plan before the {tour}.", ch: [
      ["Hire a nutritionist", "You hired a nutritionist. Your body feels stronger.", { money: -450, fit: 6, form: 3 }],
      ["Cook at home", "You cooked your own meals. Cheap and healthy.", { money: -100, fit: 4 }],
      ["Ignore the plan", "You ignored the plan and ate what you wanted.", { form: -3, money: 120 }],
    ]},
    { id: "study", t: "{eq} Study", l: "You sit down with your team to review {eq} data at the {vn}.", ch: [
      ["Watch replays", "You watched replays at the {vn} and spotted a weakness.", { ment: 3, tech: 2 }],
      ["Test a new move", "You tested a new move with your {eq}. It could be a weapon.", { sB: 4, inj: 5 }],
      ["Review with the team", "You reviewed your {sk} with the whole team.", { rp: 20, sA: 2 }],
    ]},
    { id: "crowd", t: "{vn} Home Crowd", l: "The {vn} is packed and loud for your {tour} event.", ch: [
      ["Feed off the crowd", "You fed off the noise at the {vn}. The energy was unreal.", { form: 5, rp: 25 }],
      ["Stay calm", "You blocked out the noise and stayed calm.", { ment: 3 }],
      ["Shield out noise", "You focused on your {eq} routine and kept things simple.", { fit: 2, tech: 2 }],
    ]},
    { id: "crisis", t: "Headline about {sp} and {tm}", l: "A tabloid writes a bad story about your {sp} career.", ch: [
      ["Apologize publicly", "You apologized on camera. It cost some money, but the story faded.", { money: -200, rp: 10, ment: 1 }],
      ["Deny everything", "You denied the story. Your fans split, but your form stayed up.", { rp: -25, form: 3 }],
      ["Ignore the press", "You ignored the press and kept training.", { ment: 2 }],
    ]},
    { id: "charity", t: "{sp} Charity Day at {vn}", l: "A local charity asks you to help at the {vn}.", ch: [
      ["Join the event", "You spent the day at the charity event. The kids were thrilled.", { rp: 35, ment: 3, money: -100 }],
      ["Donate gear", "You donated your old {eq} to the charity.", { money: -300, rp: 50 }],
      ["Skip it", "You skipped the charity day to train.", { tech: 2, fit: 2 }],
    ]},
    { id: "doping", t: "Random {sp} Test at {vn}", l: "Officials arrive at the {vn} for a random {sp} test.", ch: [
      ["Cooperate at once", "You took the test right away. Clean and professional.", { rp: 20, ment: 2 }],
      ["Delay the test", "You delayed the test. People noticed, and the press talked.", { rp: -40, form: -4 }],
      ["Call your lawyer", "You called your lawyer before the test. Expensive, but careful.", { money: -500, ment: 1 }],
    ]},
    { id: "weather", t: "{vn} Bad Conditions", l: "The weather at the {vn} turns bad before your {tour} round.", ch: [
      ["Adapt your plan", "You changed your {sk} plan to suit the conditions at the {vn}.", { tech: 3, form: 3 }],
      ["Push through it", "You pushed through the bad weather and finished strong.", { fit: -5, rp: 25 }],
      ["Wait it out", "You waited out the weather at the {vn} and rested.", { form: 4, money: -100 }],
    ]},
    { id: "camp", t: "Camp with {rv}'s Team", l: "You are invited to a joint camp with {rv}'s team at the {vn}.", ch: [
      ["Share drills", "You shared drills with {rv}'s team. Everyone learned something.", { sA: 2, sB: 2, ment: 2 }],
      ["Compete hard", "You went all out against {rv}'s squad. It raised your level.", { rp: 35, inj: 4 }],
      ["Watch only", "You watched {rv}'s team train and took notes.", { tech: 1 }],
    ]},
    { id: "academy", t: "{sp} Academy Invitation at {vn}", l: "An elite {sp} academy offers you a spot at their {vn}.", ch: [
      ["Enroll full-time", "You enrolled full-time at the {sp} academy. It cost a lot, but you are improving fast.", { money: -1200, sA: 5, rp: 40 }],
      ["Weekend clinic", "You joined the weekend clinic at the {vn}.", { money: -350, sA: 2, sB: 1 }],
      ["Decline", "You declined the invitation and stayed with your {eq}.", { form: 3 }],
    ]},
    { id: "mental", t: "{tm} Pressure", l: "The pressure of the {tm} is getting to you at the {vn}.", ch: [
      ["Talk to a psychologist", "You talked to a sports psychologist. The pressure feels lighter.", { money: -300, ment: 5, form: 3 }],
      ["Try meditation", "You meditated before your {tm} routine. It helped a little.", { ment: 3 }],
      ["Ignore it", "You ignored the pressure. You played well, but the stress stayed.", { rp: 20, ment: -2 }],
    ]},
    { id: "agent", t: "Agent from {vn}", l: "An agent from {vn} wants to represent your {sp} career.", ch: [
      ["Hear the offer", "You heard the agent out and got a small signing bonus.", { money: 400, rp: 20 }],
      ["Research the agent", "You checked the agent's record before deciding.", { tech: 2, ment: 2 }],
      ["Refuse", "You refused the agent and kept control of your goals.", { sA: 2 }],
    ]},
    { id: "break", t: "{eq} Breaks in Training", l: "Your {eq} breaks in the middle of a {sk} session at the {vn}.", ch: [
      ["Buy a replacement", "You bought a new {eq}. Your {sk} feels solid again.", { money: -500, sA: 1 }],
      ["Fix it yourself", "You fixed your {eq} with tape and patience.", { money: -100, tech: 2 }],
      ["Improvise", "You improvised with spare parts. It worked, but felt risky.", { sB: 2, inj: 3 }],
    ]},
    { id: "record", t: "Personal Best at {vn}", l: "You set a new personal best in {tm} at the {vn}!", ch: [
      ["Celebrate", "You celebrated your new {tm} best at the {vn}.", { rp: 60, form: 4 }],
      ["Stay humble", "You stayed humble after your {tm} best.", { ment: 4 }],
      ["Tell the press", "You told the press about your {tm} record.", { rp: 30, form: 2, tech: -1 }],
    ]},
    { id: "clinic", t: "{sp} Skill Clinic at {vn}", l: "A {sp} clinic at the {vn} chooses you for a {sk} session.", ch: [
      ["Lead the clinic", "You led the {sk} clinic at the {vn} and got paid.", { money: 350, rp: 20, ment: 2 }],
      ["Attend as student", "You attended the clinic and worked on {sk2}.", { money: -250, sB: 4 }],
      ["Watch for free", "You watched the clinic from the back and took notes.", { tech: 2 }],
    ]},
    { id: "party", t: "{vn} Party Invite", l: "There is a big party near the {vn} the night before your {tour} round.", ch: [
      ["Go out", "You went to the party. Fun night, tired morning.", { form: 5, fit: -4, money: -150 }],
      ["Stay in", "You stayed in your room and studied {tm}.", { fit: 3, tech: 2 }],
      ["Show up late", "You showed up late and left early. The photos still made the news.", { rp: 10, fit: -2 }],
    ]},
    { id: "rivalcamp", t: "{rv} Training Camp", l: "{rv} invites you to a hard training camp near the {vn}.", ch: [
      ["Join the camp", "You joined {rv}'s camp. The sessions were brutal but useful.", { money: -700, sA: 4, rp: 40 }],
      ["Send a training partner", "You sent a training partner to learn from {rv}'s camp.", { money: -200, sB: 2 }],
      ["Skip the camp", "You skipped {rv}'s camp and trained at home.", { fit: 2 }],
    ]},
    { id: "tech", t: "{tm} Tech Session", l: "New {tm} tracking gear is available at the {vn}.", ch: [
      ["Buy the tracker", "You bought the tracker. The data shows where you lose time.", { money: -300, fit: 3, form: 3 }],
      ["Use the free app", "You used a free app to track your {sk}.", { fit: 1, tech: 1 }],
      ["Ignore it", "You ignored the gadget and trusted your instincts.", { ment: 1 }],
    ]},
    { id: "surface", t: "{vn} Surface Change", l: "The surface at the {vn} is different from your usual training.", ch: [
      ["Adapt your {eq}", "You adjusted your {eq} for the {vn} surface.", { money: -180, tech: 3, sA: 2 }],
      ["Extra practice", "You did extra practice at the {vn} to learn the surface.", { sB: 3, fit: -2 }],
      ["Complain", "You complained about the surface at the {vn}. It did not help.", { form: -2 }],
    ]},
    { id: "advice", t: "{sp} Career Advice at {vn}", l: "A {sp} legend pulls you aside at the {vn} for some advice.", ch: [
      ["Plan ahead", "You talked about life after {sp}. The advice was worth money.", { ment: 3, money: 200 }],
      ["Focus on the season", "You focused on the current {tour} season.", { rp: 40, form: 3 }],
      ["Ignore the talk", "You nodded and went back to {eq} practice.", { sA: 2, fit: 1 }],
    ]},
  ];

  const fill = (tpl, ctx) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (ctx[k] != null ? ctx[k] : m));
  const rawCache = {};
  const runtimeCache = {};

  const normalize = (id, opts) => {
    const o = opts || {};
    const v = VOCAB[id] || VOCAB.tennis;
    const name = o.name || id.charAt(0).toUpperCase() + id.slice(1);
    const skills = Array.isArray(o.skills) && o.skills.length >= 6 ? o.skills.slice(0, 6) : ["power", "accuracy", "speed", "agility", "mental", "stamina"];
    const labels = Array.isArray(o.skillLabels) && o.skillLabels.length >= 6 ? o.skillLabels.slice(0, 6) : ["Power", "Accuracy", "Speed", "Agility", "Mental", "Stamina"];
    const baseAthletes = Array.isArray(o.athletes) ? o.athletes.slice() : [];
    const athletes = baseAthletes.concat(["your academy rival", "a veteran champion", "a rising rookie", "a former teammate"]);
    const tournaments = Array.isArray(o.tournaments) && o.tournaments.length ? o.tournaments.slice() : [name + " Open"];
    return { v, name, skills, labels, athletes, tournaments, getC: typeof o.getC === "function" ? o.getC : null };
  };

  function rawFor(id, opts, noCache) {
    if (!noCache && rawCache[id]) return rawCache[id];
    const cfg = normalize(id, opts);
    const list = [];
    ARCHETYPES.forEach((ar, ai) => {
      for (let vi = 0; vi < 10; vi++) {
        const ctx = {
          sp: cfg.name,
          eq: cfg.v.equip[vi % cfg.v.equip.length],
          vn: cfg.v.venue[vi % cfg.v.venue.length],
          tm: cfg.v.term[vi % cfg.v.term.length],
          rv: cfg.athletes[vi % cfg.athletes.length],
          sk: cfg.labels[(vi + ai) % cfg.labels.length],
          sk2: cfg.labels[(vi + ai + 3) % cfg.labels.length],
          tour: cfg.tournaments[vi % cfg.tournaments.length],
        };
        const choices = ar.ch.map((c) => ({
          label: fill(c[0], ctx),
          out: fill(c[1], ctx),
          fx: Object.assign({}, c[2]),
        }));
        list.push({
          key: `sp_${id}_${ai}_${vi}`,
          sport: id,
          ai,
          v: vi,
          archetype: ar.id,
          title: fill(ar.t, ctx),
          lead: fill(ar.l, ctx),
          choices,
        });
      }
    });
    if (!noCache) rawCache[id] = list;
    return list;
  }

  function applyFx(fx, cfg, ai, vi) {
    const c = cfg && cfg.getC ? cfg.getC() : null;
    if (!c) return;
    const st = c.stats || (c.stats = {});
    const sc = (n) => {
      const m = Math.max(1, Math.round(Math.abs(n) * (0.8 + ((vi * 3 + ai) % 5) * 0.1)));
      return n < 0 ? -m : m;
    };
    if (fx.rp) c.rankPoints = Math.max(0, (Number(c.rankPoints) || 0) + sc(fx.rp));
    if (fx.money && typeof state !== "undefined" && state) {
      const val = sc(fx.money);
      if (val > 0) {
        state.money = (Number(state.money) || 0) + val;
        c.earnings = (Number(c.earnings) || 0) + val;
      } else {
        const pay = Math.min(Number(state.money) || 0, -val);
        state.money = Math.max(0, (Number(state.money) || 0) - pay);
        c.expenses = (Number(c.expenses) || 0) + pay;
      }
    }
    if (fx.form) st.form = clamp((Number(st.form) || 0) + sc(fx.form), 0, 100);
    if (fx.fit) st.fitness = clamp((Number(st.fitness) || 0) + sc(fx.fit), 5, 99);
    if (fx.tech) st.technique = clamp((Number(st.technique) || 0) + sc(fx.tech), 5, 99);
    if (fx.ment) st.mentality = clamp((Number(st.mentality) || 0) + sc(fx.ment), 5, 99);
    if (fx.inj) st.injuryRisk = clamp((Number(st.injuryRisk) || 0) + sc(fx.inj), 0, 80);
    if (fx.sA && cfg.skills.length) {
      const k = cfg.skills[(vi + ai) % cfg.skills.length];
      st[k] = clamp((Number(st[k]) || 0) + sc(fx.sA), 5, 99);
    }
    if (fx.sB && cfg.skills.length) {
      const k = cfg.skills[(vi + ai + 3) % cfg.skills.length];
      st[k] = clamp((Number(st[k]) || 0) + sc(fx.sB), 5, 99);
    }
    try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
  }

  // Build runtime events in the same format as the sports career event pools:
  // { key: { title, lead, choices: [[label, fn], ...] } }
  function build(id, opts) {
    if (runtimeCache[id]) return runtimeCache[id];
    const cfg = normalize(id, opts);
    const raw = rawFor(id, opts);
    const out = {};
    raw.forEach((ev) => {
      const choices = ev.choices.map((ch) => [
        ch.label,
        () => {
          applyFx(ch.fx, cfg, ev.ai, ev.v);
          sayIt(ch.out);
        },
      ]);
      out[ev.key] = { title: ev.title, lead: ev.lead, choices, key: ev.key, sport: id, archetype: ev.archetype };
    });
    runtimeCache[id] = out;
    return out;
  }

  window.FL_SPORTS_EVENTS = {
    version: 1,
    ids: SPORT_IDS.slice(),
    archetypes: ARCHETYPES.map((a) => a.id),
    keys: (id) => rawFor(id, null, true).map((e) => e.key),
    raw: (id, opts) => rawFor(id, opts, true),
    count: (id) => rawFor(id, null, true).length,
    build,
  };
})();
