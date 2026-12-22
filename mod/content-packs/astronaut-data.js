/* Astronaut career data: ranks, training, missions, mission events and career events. */
(() => {
  "use strict";
  if (window.FL_ASTRONAUT_DATA) return;
  const RANKS = [
    { t: "Astronaut Cadet", pay: 62351, train: 0, missions: 0, perf: 0 },
    { t: "Astronaut", pay: 81178, train: 35, missions: 1, perf: 50 },
    { t: "Astronaut Captain", pay: 105000, train: 60, missions: 3, perf: 55 },
    { t: "Astronaut Major", pay: 135000, train: 80, missions: 6, perf: 60 },
    { t: "Astronaut General", pay: 170000, train: 95, missions: 10, perf: 65 },
  ];
  const TRAINING = [
    { id: "gym", name: "Physical training", icon: "emoji/1f3cb-fe0f.png", d: "Weights, running and endurance drills in the astronaut gym.", gain: 8, fx: { health: 3, happy: -1 }, risk: 0.03, riskFx: { health: -8 } },
    { id: "sim", name: "Flight simulator", icon: "emoji/1f4bb.png", d: "Hours in the simulator practising launches, docking and aborts.", gain: 10, fx: { smarts: 2, happy: -1 }, risk: 0.02, riskFx: { health: -4 } },
    { id: "zero", name: "Zero-G flight", icon: "emoji/1f680.png", d: "Parabolic flights to get used to floating and moving in weightlessness.", gain: 9, fx: { happy: 3 }, risk: 0.04, riskFx: { health: -7 } },
    { id: "water", name: "Water survival", icon: "emoji/1f30a.png", d: "Splashdown drills in the pool inside a mock capsule.", gain: 8, fx: { health: 2, happy: -1 }, risk: 0.03, riskFx: { health: -6 } },
    { id: "eva", name: "Spacewalk practice", icon: "special/astronaut.png", d: "Suit runs in the neutral buoyancy lab. Heavy, slow and precise.", gain: 11, fx: { smarts: 1, happy: -1 }, risk: 0.04, riskFx: { health: -7 }, minRank: 1 },
    { id: "science", name: "Science and engineering", icon: "emoji/1f52c.png", d: "Orbital mechanics, robotics and the experiments flying on the next mission.", gain: 9, fx: { smarts: 3 }, risk: 0 },
    { id: "medical", name: "Flight medicine", icon: "emoji/1fa7a.png", d: "First aid and how the body changes in space.", gain: 7, fx: { smarts: 2, health: 2 }, risk: 0 },
    { id: "comms", name: "Language and comms", icon: "emoji/1f4e3.png", d: "Mission control phrases, checklists and public speaking under pressure.", gain: 7, fx: { smarts: 1, happy: 1 }, risk: 0 },
  ];
  const MISSIONS = [
    { id: "suborbital", name: "Suborbital test flight", icon: "emoji/1f680.png", d: "Ride a test capsule above the atmosphere and come straight back down.", tags: ["generic"], rank: 0, train: 0, missions: 0, risk: 0.06, reward: [5000, 15000], fame: 2, prestige: 2, days: 0.2, perf: 3 },
    { id: "satellite", name: "Satellite repair (LEO)", icon: "special/astronaut.png", d: "Catch a failing satellite in low orbit and fix it by remote arm.", tags: ["leo"], rank: 0, train: 10, missions: 0, risk: 0.09, reward: [8000, 18000], fame: 3, prestige: 3, days: 3, perf: 4 },
    { id: "station", name: "Space station rotation", icon: "special/astronaut.png", d: "Live and work on the station for three months of experiments and maintenance.", tags: ["station"], rank: 1, train: 30, missions: 1, risk: 0.1, reward: [15000, 30000], fame: 6, prestige: 5, days: 90, perf: 6 },
    { id: "eva", name: "Spacewalk (EVA)", icon: "special/astronaut.png", d: "Go outside the station in a suit to replace a failed unit.", tags: ["eva"], rank: 1, train: 40, missions: 2, risk: 0.14, reward: [20000, 40000], fame: 8, prestige: 8, days: 1, perf: 7, spacewalk: true },
    { id: "telescope", name: "Orbital telescope service", icon: "emoji/1f52e.png", d: "Reach a deep-space telescope and repair its instruments in orbit.", tags: ["eva", "leo"], rank: 2, train: 55, missions: 3, risk: 0.15, reward: [25000, 50000], fame: 9, prestige: 10, days: 7, perf: 8, spacewalk: true },
    { id: "lunar_orbit", name: "Lunar orbit", icon: "emoji/1f319.png", d: "Fly around the far side of the Moon and map the surface from orbit.", tags: ["moon"], rank: 2, train: 60, missions: 4, risk: 0.18, reward: [40000, 80000], fame: 12, prestige: 14, days: 8, perf: 9 },
    { id: "moonwalk", name: "Moon landing", icon: "emoji/1f319.png", d: "Land on the Moon, walk on the surface and bring samples home.", tags: ["moon"], rank: 2, train: 70, missions: 5, risk: 0.2, reward: [60000, 120000], fame: 25, prestige: 25, days: 6, perf: 12, moon: true, needSpacewalk: 1 },
    { id: "lunar_base", name: "Lunar base stay", icon: "emoji/1f3d5-fe0f.png", d: "Spend a month in the first lunar outpost running experiments and repairs.", tags: ["moon"], rank: 3, train: 80, missions: 7, risk: 0.22, reward: [90000, 160000], fame: 20, prestige: 22, days: 30, perf: 12, moon: true, needMoon: true },
    { id: "mars_orbit", name: "Mars orbital mission", icon: "emoji/1f30e.png", d: "The long flight to Mars, a stay in orbit and the burn back home.", tags: ["mars"], rank: 3, train: 85, missions: 8, risk: 0.26, reward: [150000, 280000], fame: 30, prestige: 30, days: 200, perf: 14 },
    { id: "mars_land", name: "Mars landing", icon: "emoji/1f30e.png", d: "Land on Mars, walk on another planet and plant the agency flag.", tags: ["mars"], rank: 4, train: 95, missions: 10, risk: 0.3, reward: [250000, 500000], fame: 50, prestige: 50, days: 500, perf: 20, mars: true, needMoon: true },
    { id: "deep_space", name: "Deep space test flight", icon: "emoji/1f680.png", d: "Take the new long-range craft past the Moon and back on a solo test.", tags: ["deep"], rank: 4, train: 100, missions: 12, risk: 0.32, reward: [300000, 650000], fame: 40, prestige: 45, days: 700, perf: 18 },
  ];
  const PRE_FLIGHT = [
    { t: "A fault on the pad", d: "A sensor on the launch tower is reading wrong and the clock is counting down.", c: [
      { l: "Delay and inspect it", b: 0.06, text: "The crew found a loose connector and fixed it before launch." },
      { l: "Launch on schedule", b: -0.03, fx: { fame: 1 }, text: "The count went on. The faulty sensor kept blinking all the way up." },
      { l: "Let the flight director decide", b: 0.03, text: "The flight director held the clock for twenty minutes and cleared it." },
    ] },
    { t: "Weather over the coast", d: "A line of storms is moving toward the launch site and the window is short.", c: [
      { l: "Wait for clear skies", b: 0.05, text: "The storm passed and the sky opened a few hours later." },
      { l: "Fly around the weather", b: -0.02, fx: { happy: -1 }, text: "The capsule punched through the edge of the storm and the ride was rough." },
      { l: "Ask for a new window", b: 0.04, fx: { happy: -1 }, text: "You waited a week, but the launch went clean." },
    ] },
    { t: "Suit check fails", d: "Your pressure suit has a slow leak at the wrist seal minutes before boarding.", c: [
      { l: "Change the seal and re-test", b: 0.05, text: "A new seal held the pressure and the suit passed." },
      { l: "Tape it and go", b: -0.05, fx: { fame: 1 }, text: "You went up with a strip of tape on your wrist and a story you could sell." },
      { l: "Let the suit techs take their time", b: 0.03, text: "The suit techs replaced the whole glove assembly." },
    ] },
    { t: "A nervous family", d: "Your family is at the launch site and asks you to promise you will come home.", c: [
      { l: "Promise and hold them", b: 0.02, fx: { happy: 3 }, text: "You held them tight and promised to come home." },
      { l: "Make a joke about the rocket", b: 0.01, fx: { happy: 1, fame: 1 }, text: "They laughed, and the tension loosened." },
      { l: "Go straight to the crew quarters", b: 0.03, fx: { happy: -2 }, text: "You kept your focus and did not look back." },
    ] },
    { t: "A last-minute experiment", d: "A scientist asks you to carry an extra experiment that was never tested.", c: [
      { l: "Take it and check it on board", b: -0.02, fx: { fame: 1 }, text: "The extra experiment flew. It was more weight and less time." },
      { l: "Say no to the extra weight", b: 0.02, fx: { prestige: 1 }, text: "You followed the manifest. The scientists were not happy." },
      { l: "Run a quick bench test first", b: 0.04, fx: { smarts: 1 }, text: "The bench test passed and the experiment earned its place." },
    ] },
  ];
  const FLIGHT_EVENTS = [
    { tag: "generic", t: "An alarm in the cabin", d: "A warning light comes on in the capsule and the checklist runs long.", c: [
      { l: "Follow the checklist", b: 0.06, text: "You ran the checklist line by line and the alarm stopped." },
      { l: "Ask mission control", b: 0.04, text: "Mission control talked you through it from the ground." },
      { l: "Improvise", b: -0.04, fx: { fame: 2 }, text: "You fixed it your own way. It worked, and the room on the ground held its breath." },
    ] },
    { tag: "leo", t: "Debris on the radar", d: "A fragment of an old satellite is drifting toward your orbit.", c: [
      { l: "Fire the thrusters early", b: 0.05, text: "You raised the orbit and the debris passed underneath." },
      { l: "Wait and watch", b: -0.03, text: "It missed, but close enough to rattle the whole crew." },
      { l: "Shield the windows and carry on", b: 0.01, fx: { prestige: 1 }, text: "You carried on with the mission while the fragment went by." },
    ] },
    { tag: "station", t: "A coolant leak", d: "The station starts losing pressure in one of the lab modules.", c: [
      { l: "Isolate the module", b: 0.06, text: "You sealed the module off before the pressure dropped." },
      { l: "Find the leak first", b: 0.02, fx: { fame: 1 }, text: "You found a cracked line and patched it with the crew." },
      { l: "Wake everyone and search together", b: 0.04, fx: { happy: -1 }, text: "The whole crew searched the station and sealed the leak." },
    ] },
    { tag: "eva", t: "The tether catches", d: "Your safety tether snags on a piece of the station while you are outside.", c: [
      { l: "Free it carefully", b: 0.06, text: "You worked the tether loose without spinning away from the station." },
      { l: "Use the backup line", b: 0.02, text: "The backup line held and a crewmate pulled you in." },
      { l: "Cut the snag and float free", b: -0.07, fx: { fame: 3 }, text: "You cut the tether and jetpacked back to the airlock. It looked amazing and it was one mistake from the end." },
    ] },
    { tag: "moon", t: "Dust in the engine", d: "Lunar dust gets into a fuel valve and one engine starts to run rough.", c: [
      { l: "Shut down the engine and burn on the rest", b: 0.05, text: "You flew on the remaining engines and kept the mission on track." },
      { l: "Clear it with a manual cycle", b: 0.02, fx: { smarts: 1 }, text: "A manual cycle cleared the dust and the engine steadied." },
      { l: "Ignore it and push on", b: -0.06, fx: { fame: 1 }, text: "The rough burn cost you fuel and scared the crew." },
    ] },
    { tag: "mars", t: "The long silence", d: "The signal to Earth takes minutes each way and the crew is running on little sleep.", c: [
      { l: "Stick to the schedule and rest", b: 0.05, fx: { happy: 2 }, text: "You slept on schedule and the crew stayed sharp." },
      { l: "Keep working through the night", b: -0.03, fx: { prestige: 1, happy: -2 }, text: "You worked until your hands shook and gained a day on the schedule." },
      { l: "Play music over the comms", b: 0.02, fx: { happy: 3, fame: 1 }, text: "The whole crew sang along and the long silence felt shorter." },
    ] },
    { tag: "deep", t: "The far side of the Moon", d: "The craft goes behind the Moon and you lose contact with Earth for the first time.", c: [
      { l: "Trust the automatic systems", b: 0.04, text: "The craft flew itself through the silence and came out on the other side." },
      { l: "Fly it by hand", b: 0.01, fx: { prestige: 2 }, text: "You flew it by hand through the far side and the ground cheered when the signal returned." },
      { l: "Stay on the radio even with no answer", b: -0.02, fx: { fame: 1 }, text: "You kept talking into the static. The silence got into your head." },
    ] },
    { tag: "generic", t: "A camera catches fire", d: "A small camera outside the capsule starts to smoke.", c: [
      { l: "Power it down", b: 0.04, text: "You cut the power and the smoke stopped." },
      { l: "Leave it and film the mission", b: -0.02, fx: { fame: 2 }, text: "The camera came back online later and the footage was on every screen on Earth." },
      { l: "Turn the whole craft to face away", b: 0.01, text: "You turned the craft and the camera burned out against the hull." },
    ] },
    { tag: "generic", t: "A personal message", d: "Mission control patches through a message from home in the middle of the flight.", c: [
      { l: "Listen and answer", b: 0.02, fx: { happy: 4 }, text: "You heard a familiar voice and answered with a grin." },
      { l: "Answer later after the work", b: 0.03, fx: { happy: -1 }, text: "You finished the checklist first and answered the message afterwards." },
      { l: "Ask them to read it to the crew", b: 0.01, fx: { happy: 2, fame: 1 }, text: "The whole crew listened and clapped." },
    ] },
    { tag: "generic", t: "A sensor reads high", d: "One temperature sensor jumps past the red line and drops back again.", c: [
      { l: "Log it and keep watching", b: 0.03, text: "The sensor stayed normal and the flight went on." },
      { l: "Replace the sensor reading", b: 0.02, fx: { smarts: 1 }, text: "You switched to the backup sensor and the readings matched." },
      { l: "Assume it is a glitch", b: -0.04, text: "It was a glitch, but you spent the rest of the flight waiting for it to happen again." },
    ] },
  ];
  const CAREER_EVENTS = [
    { t: "Budget cuts at the agency", d: "The agency has to cut flights and the training budget. The director asks for volunteers to speak for the corps.", c: [
      { l: "Testify before the committee", fx: { prestige: 4, fame: 3, happy: -1 }, text: "You spoke before the committee and the agency kept its flight budget." },
      { l: "Keep your head down", fx: { perf: -2, happy: 1 }, text: "You stayed out of the hearing. The cuts were smaller than feared." },
      { l: "Offer to lead a public campaign", fx: { fame: 5, happy: -2, perf: 2 }, text: "You led a public campaign for the space budget and became a familiar face." },
    ] },
    { t: "A school visit", d: "A school in your hometown asks you to speak to the students.", c: [
      { l: "Go and talk with them", fx: { fame: 2, happy: 3 }, text: "You talked to the students and answered every question they had." },
      { l: "Send a video message", fx: { fame: 1, happy: 1 }, text: "You sent a video and the class watched it twice." },
      { l: "Decline and train", fx: { training: 2, happy: -1 }, text: "You stayed at the training centre and sent your regrets." },
    ] },
    { t: "A rival in the corps", d: "Another astronaut is competing with you for every seat on the next flight.", c: [
      { l: "Train together", fx: { training: 3, happy: 1 }, text: "You trained alongside your rival and both of you got better." },
      { l: "Compete on every test", fx: { perf: 3, happy: -2 }, text: "You turned every drill into a contest and came out ahead." },
      { l: "Stay out of it", fx: { happy: 1, perf: -1 }, text: "You kept your focus on your own work." },
    ] },
    { t: "A book offer", d: "A publisher wants your life story, written with a ghostwriter.", c: [
      { l: "Write the book", fx: { money: 18000, fame: 5, happy: -1 }, text: "Your book came out and went straight onto the bestseller list." },
      { l: "Wait until after the next mission", fx: { happy: 1 }, text: "You told them to ask again when you have a bigger story." },
      { l: "Turn it down", fx: { happy: 1 }, text: "You said no and kept your story to yourself." },
    ] },
    { t: "A family strain", d: "Training has eaten every weekend and someone at home is tired of waiting.", c: [
      { l: "Take a week off with them", fx: { happy: 5, health: 2, training: -1 }, text: "You took a week with the people you love." },
      { l: "Keep training and promise later", fx: { training: 2, happy: -3 }, text: "You promised later and went back to the simulators." },
      { l: "Bring them to the base for a tour", fx: { happy: 3, fame: 1 }, text: "They toured the base, met the crew and understood a little better." },
    ] },
    { t: "A fault found in the fleet", d: "Engineers found a weld problem in a component on every capsule.", c: [
      { l: "Back the engineers publicly", fx: { prestige: 3, perf: 1 }, text: "You backed the engineers and the whole fleet got inspected." },
      { l: "Ask for the details first", fx: { smarts: 1, perf: 1 }, text: "You read the report and asked the right questions." },
      { l: "Dismiss it as paperwork", fx: { perf: -3, happy: -1 }, text: "You called it paperwork. It turned out to be a real crack." },
    ] },
    { t: "A medical check-up", d: "The flight surgeon says your last check-up was not perfect.", c: [
      { l: "Follow the new regimen", fx: { health: 4, training: 1 }, text: "You changed your diet, slept more and passed the next check-up." },
      { l: "Argue that you are fit", fx: { health: -3, perf: -1 }, text: "You argued your way into a shorter medical leave." },
      { l: "Ask for a second opinion", fx: { money: -600, health: 1 }, text: "The second doctor agreed with the first and put you on light duty." },
    ] },
    { t: "A new space telescope", d: "The agency wants a volunteer to help design the next orbital telescope.", c: [
      { l: "Join the design team", fx: { smarts: 3, training: 2, happy: -1 }, text: "You spent nights on the telescope design and learned more than you expected." },
      { l: "Stay with flight training", fx: { training: 2 }, text: "You stayed with flight training and left the design to the engineers." },
      { l: "Suggest a different design", fx: { prestige: 2, fame: 1 }, text: "Your suggestion made it into the final design." },
    ] },
    { t: "A failure in the press", d: "A newspaper story blames an astronaut for a mission delay.", c: [
      { l: "Respond calmly in public", fx: { fame: 2, prestige: 1 }, text: "You answered the story calmly and the next article corrected it." },
      { l: "Ignore the story", fx: { happy: -1 }, text: "You ignored the story until it went away." },
      { l: "Go on television", fx: { fame: 4, money: 2000, happy: -1 }, text: "You told your side on television and the anchor ended the interview smiling." },
    ] },
  ];
  window.FL_ASTRONAUT_DATA = { RANKS, TRAINING, MISSIONS, PRE_FLIGHT, FLIGHT_EVENTS, CAREER_EVENTS };
})();
