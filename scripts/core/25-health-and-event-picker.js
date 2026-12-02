// Random life events for the phone game: the event picker, danger events (accidents), the eyesight
// test, childhood events, classmates and crushes, breakups, attacks on a partner, illnesses (serious,
// common, STDs, inherited, symptoms), depression, doctors and medical bills, sounds (including the
// 2018 sound pack), achievement popups, heirlooms and the mod settings.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. EVENT PICKER (line 33)
//  2. DANGER EVENTS (line 74)
//  3. CHILDHOOD EVENTS (line 184)
//  4. EYESIGHT AND THE HEALTH CARD (line 312)
//  5. CLASSMATES, CRUSHES AND BREAKUPS (line 480)
//  6. ATTACKING A PARTNER (line 729)
//  7. ILLNESS CARDS AND THE AGE CHECK (line 815)
//  8. DEPRESSION (line 876)
//  9. ILLNESS DATA AND MEDICAL BILLS (line 945)
//  10. CATCHING ILLNESSES (line 1437)
//  11. SYMPTOMS AND ILLNESS STATE (line 1635)
//  12. INHERITED ILLNESSES (line 1730)
//  13. ANXIETY, SYMPTOMS AND ASTHMA (line 1856)
//  14. DOCTORS (line 1925)
//  15. DOCTOR VISITS AND DIAGNOSIS (line 1971)
//  16. DOCTOR MENU, EMERGENCY ROOM AND ALTERNATIVE CARE (line 2162)
//  17. LOVE, SHARK RESCUE AND FAMILY TIME (line 2358)
//  18. SOUNDS (line 2628)
//  19. ACHIEVEMENTS (line 3110)
//  20. HEIRLOOMS (line 3248)
//  21. MOD SETTINGS AND HEIRLOOM COOLDOWN (line 3682)

// =================================================================================================
// 1. EVENT PICKER
// =================================================================================================
function pickEvent(events) {
  if (!events.length) {
    return null;
  }
  const buckets = {};
  events.forEach((ev) => (buckets[evBucket(ev)] ||= []).push(ev));
  let bucketNames = Object.keys(buckets);
  if (bucketNames.length > 1) {
    bucketNames = bucketNames.filter(
      (bucketName) => bucketName !== state.lastEvBucket || bucketName === "requested",
    );
  }
  const bucket = pickW(
    bucketNames.map((bucketName) => [
      bucketName,
      (BUCKET_W[bucketName] || 1) * Math.min(1, buckets[bucketName].length / 4),
    ]),
  );
  let pool = buckets[bucket];
  const fresh = pool.filter((ev) => ev.kind !== state.lastEvKind);
  if (fresh.length) {
    pool = fresh;
  }
  const picked = pickW(pool.map((ev) => [ev, ev.w || 1]));
  state.lastEvBucket = bucket;
  state.lastEvKind = picked.kind;
  return picked;
}
function pickW(options) {
  let total = Math.random() * options.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [item, weight] of options) {
    if ((total -= weight) < 0) {
      return item;
    }
  }
  return options[options.length - 1][0];
}
state.nextDanger = 18 + rnd(8, 20);
// =================================================================================================
// 2. DANGER EVENTS
// =================================================================================================
const dangerEvent = (danger) => ({
  min: 18,
  max: 200,
  kind: "Danger",
  key: "danger:" + danger.t,
  make() {
    const card = {
      who: danger.t,
      av: danger.i,
      icon: danger.i,
      title: danger.t,
      desc: danger.d,
      feedback: true,
    };
    const choices = [
      [danger.ok[0], () => fx(toFx(danger.ok[1]), danger.ok[2])],
      ...danger.bad.map(([label, cause, text]) => [
        label,
        () => {
          if (chance(state.stats.Health < 30 ? 0.4 : 0.25)) {
            card.then = () => die(cause);
            return text;
          }
          hurt();
          return fx(
            {
              Health: -rint(15, 35),
              Happiness: -rint(3, 8),
            },
            `${text} I was badly hurt, but I survived.`,
          );
        },
      ]),
    ];
    if (window.FL_IS_ARMED && packOn("game-features-v2") && window.FL_IS_ARMED()) {
      // [Game Features v2 pack] armed self-defense
      choices.unshift([
        "Shoot and defend myself with my firearm",
        () => {
          if (typeof playSnd == "function") {
            playSnd("buzzer");
          }
          return fx(
            {
              Happiness: 15,
            },
            "I drew my firearm and fired at the attacker in self-defense! They panicked and fled the scene.",
          );
        },
      ]);
    }
    card.choices = choices.sort(() => Math.random() - 0.5);
    return card;
  },
});
const BROKEN_THINGS = [
  "chainsaw",
  "cell phone",
  "TV remote",
  "laptop",
  "flower vase",
  "reading lamp",
  "coffee maker",
  "blender",
  "sunglasses",
  "favorite mug",
  "picture frame",
  "garden hose",
  "lawn mower",
  "leaf blower",
  "tablet",
  "game console",
  "camera",
  "wristwatch",
  "headphones",
  "printer",
  "microwave",
  "toaster",
  "vacuum cleaner",
  "hair dryer",
  "electric drill",
  "bathroom mirror",
  "record player",
  "guitar",
  "keyboard",
  "fishing rod",
  "umbrella",
  "car keys",
  "smoke detector",
  "wall clock",
  "bookshelf",
  "ceiling fan",
  "snow globe",
  "jewelry box",
  "telescope",
  "antique clock",
  "kitchen scale",
  "rice cooker",
  "bicycle",
  "computer monitor",
  "Wi-Fi router",
  "electric kettle",
  "flat-screen TV",
  "hedge trimmer",
  "air fryer",
  "robot vacuum",
];
// =================================================================================================
// 3. CHILDHOOD EVENTS
// =================================================================================================
const parentsAlive = () => (state.parents || []).filter((adult) => !adult.dead);
const kidCard = (kind, iconSrc, title, desc, choices) =>
  openEvent({
    kind: kind,
    make: () => ({
      plain: true,
      iconSrc: iconSrc,
      title: title,
      desc: desc,
      choices: choices,
    }),
  });
function teethingEvent() {
  const mother = parentsAlive().find((adult) => adult.role === "Mother");
  kidCard(
    "Childhood",
    "kid/tooth.png",
    "Teething",
    "Your gums hurt, and you're looking for something within reach to chew on to make them feel better.<br><br>What will you grab?",
    [
      [
        mother ? "My mother's cell phone" : "My father's cell phone",
        () => {
          const target = mother || parentsAlive()[0];
          if (target) {
            target.rel = clamp(target.rel - rint(1, 3));
          }
          return fx(
            {
              Happiness: 2,
            },
            `I chewed on my ${mother ? "mother" : "father"}'s cell phone. ${mother ? "She" : "He"} was not happy about the drool.`,
          );
        },
      ],
      [
        "The TV remote",
        () =>
          fx(
            {
              Happiness: 2,
            },
            "I chewed on the TV remote until it was covered in drool.",
          ),
      ],
      [
        "A Sharpie marker",
        () =>
          fx(
            {
              Health: -3,
              Happiness: -1,
            },
            "I chewed on a Sharpie marker and my whole mouth turned black.",
          ),
      ],
      [
        "Rubber chew ring",
        () =>
          fx(
            {
              Happiness: 5,
            },
            "I chewed on a rubber chew ring. My gums felt much better.",
          ),
      ],
    ],
  );
}
function integrityEvent() {
  const broken = any(BROKEN_THINGS);
  const parents = parentsAlive();
  const who =
    parents.length > 1
      ? "parents"
      : parents[0]
        ? parents[0].role === "Mother"
          ? "mother"
          : "father"
        : "parents";
  const possessive = who === "parents" ? "my parents'" : `my ${who}'s`;
  kidCard(
    "Childhood",
    "kid/face-flushed.png",
    "Integrity",
    `You broke ${who === "parents" ? "your parents'" : `your ${who}'s`} ${broken} while you were playing.<br><br>What will you do?`,
    [
      [
        "Admit that I broke it",
        () => {
          parents.forEach((adult) => (adult.rel = clamp(adult.rel + rint(0, 2))));
          const pronoun = who === "parents" ? "their" : parents[0].gender === "f" ? "her" : "his";
          return fx(
            {
              Happiness: -2,
            },
            `I admitted to ${who === "parents" ? "my parents" : `my ${who}`} that I broke ${pronoun} ${broken}. ${who === "parents" ? "They were" : parents[0].gender === "f" ? "She was" : "He was"} glad I told the truth.`,
          );
        },
      ],
      [
        "It wasn't me",
        () => {
          const caught = chance(0.55);
          parents.forEach((adult) => (adult.rel = clamp(adult.rel - (caught ? rint(8, 15) : rint(2, 5)))));
          if (caught) {
            return fx(
              {
                Happiness: -4,
              },
              `I lied about breaking ${possessive} ${broken}, but they figured out it was me. They're disappointed in me.`,
            );
          } else {
            return fx(
              {
                Happiness: -1,
              },
              `I lied about breaking ${possessive} ${broken}. They didn't believe me and trust me a little less now.`,
            );
          }
        },
      ],
    ],
  );
}
// =================================================================================================
// 4. EYESIGHT AND THE HEALTH CARD
// =================================================================================================
const EYE_PAIRS = [
  ["E", "F"],
  ["O", "Q"],
  ["8", "B"],
  ["P", "R"],
  ["C", "G"],
  ["M", "N"],
  ["5", "S"],
  ["1", "I"],
  ["V", "Y"],
  ["3", "8"],
  ["U", "V"],
  ["0", "O"],
];
const healthCard = (item) => {
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Healthcare</div>${item}</div>`;
  if (!evWrap.classList.contains("open")) {
    play("scenario");
  }
  evWrap.classList.add("open");
};
function eyesightIntro() {
  state.eyeExam = state.age;
  const mother = parentsAlive().find((adult) => adult.role === "Mother");
  const guardian = mother || parentsAlive()[0];
  notice(
    "Eyesight",
    `${guardian ? `Your ${guardian.role === "Mother" ? "mother" : "father"} is` : "Your teacher is"} concerned with your eyesight and is taking you for an eye exam at the optometrist.`,
    () => setTimeout(eyeExam, 250),
    true,
  );
}
function eyeExam() {
  state.eyeExam = state.age;
  healthCard(
    `<h4><img src="kid/eye.png" alt=""><span>Eye Exam</span></h4>\n      <div class="lead">Start the test and then tap the letter or number that's different than the others before time runs out!</div>\n      <div class="eye-grid">${"<span>?</span>".repeat(169)}</div><div class="eye-time"></div>\n      <button class="jm-apply ev-btn hr-green" id="eyeGo">Start</button><div class="eye-skip" id="eyeSkip">Forget it, I need glasses</div>`,
  );
  const grid = ev.querySelector(".eye-grid");
  const cells = [...grid.children];
  const timeLabel = ev.querySelector(".eye-time");
  let timer = 0;
  let answered = false;
  const finish = () => {
    clearInterval(timer);
    evWrap.classList.remove("open");
  };
  const choose = (correct, cell) => {
    if (!answered) {
      answered = true;
      clearInterval(timer);
      play(correct ? "ding" : "buzzer");
      grid.classList.add("over");
      cells[answerIndex].classList.add("right");
      if (cell && !correct) {
        cell.classList.add("wrong");
      }
      setTimeout(
        () => {
          finish();
          if (correct) {
            say("I passed my eye exam with perfect vision.");
            notice("Eagle eyes", "You passed your eye exam with flying colors!");
          } else {
            say("I failed my eye exam and got a prescription for glasses.");
            notice(
              "Blind as a bat",
              "You failed your eye exam and have been issued a prescription for eyeglasses!",
              optometrist,
            );
          }
        },
        correct ? 500 : 1300,
      );
    }
  };
  let answerIndex = 0;
  document.getElementById("eyeGo").onclick = () => {
    const [wrongPair, rightPair] = any(EYE_PAIRS);
    answerIndex = rint(0, 168);
    cells.forEach((cell, index) => {
      cell.textContent = index === answerIndex ? rightPair : wrongPair;
      cell.onclick = () => choose(index === answerIndex, cell);
    });
    grid.classList.add("live");
    document.getElementById("eyeGo").remove();
    let secondsLeft = 5;
    const tick = () => {
      timeLabel.textContent = `Time remaining: ${secondsLeft} second${secondsLeft === 1 ? "" : "s"}`;
    };
    tick();
    timer = setInterval(() => {
      if (--secondsLeft <= 0) {
        timeLabel.textContent = "Time remaining: 0 seconds";
        choose(false);
      } else {
        tick();
      }
    }, 1000);
  };
  document.getElementById("eyeSkip").onclick = () => {
    if (!answered) {
      answered = true;
      finish();
      say("I gave up on the eye exam and got a prescription for glasses.");
      setTimeout(optometrist, 250);
    }
  };
}
function optometrist() {
  const ageStage = stage(state.age);
  const layers = (PG() === "f" ? FACE_LAYERS_F : FACE_LAYERS)[ageStage].glasses || [];
  if (!layers.length) {
    return;
  }
  let layerIndex = 0;
  const mood = state.stats.Happiness < 25 ? "sad" : state.stats.Happiness < 40 ? "angry" : "happy";
  healthCard(
    '<h4><img src="kid/eye.png" alt=""><span>Optometrist</span></h4><div class="lead">Pick out some glasses today!</div>\n      <div class="acc-prev"><span class="acc-arrow l" id="optL"></span><canvas width="250" height="250" id="optCv"></canvas><span class="acc-arrow r" id="optR"></span></div>\n      <button class="jm-apply ev-btn" id="optGo">Select this look</button>',
  );
  ev.style.overflow = "visible";
  const ctx = document.getElementById("optCv").getContext("2d");
  const draw = () => {
    const prev = layerIndex;
    composeFace(
      ageStage,
      mood,
      state.look,
      PG(),
      {
        ...state.acc,
        eyewear: null,
      },
      {
        glasses: layers[layerIndex],
        hair: moddedHairNum(ageStage),
      },
    ).then((img) => {
      if (layerIndex === prev) {
        ctx.clearRect(0, 0, 250, 250);
        ctx.drawImage(img, 0, 0);
      }
    });
  };
  document.getElementById("optL").onclick = () => {
    layerIndex = (layerIndex - 1 + layers.length) % layers.length;
    play("choice");
    draw();
  };
  document.getElementById("optR").onclick = () => {
    layerIndex = (layerIndex + 1) % layers.length;
    play("choice");
    draw();
  };
  document.getElementById("optGo").onclick = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
    state.look.glasses = layers[layerIndex];
    state.glasses = true;
    renderAvatar();
    say("I picked out some glasses at the optometrist.");
    notice("Should I get transitions?", "You picked out some glasses at the optometrist.");
  };
  draw();
}
// =================================================================================================
// 5. CLASSMATES, CRUSHES AND BREAKUPS
// =================================================================================================
const CM_ACTIVITY = [
  "Magic Club",
  "Drama Club",
  "Band",
  "Chess Club",
  "Debate Team",
  "Soccer",
  "Basketball",
  "Cheerleading",
  "Student Council",
  "Art Club",
  "Robotics Club",
  "Choir",
  "Yearbook",
  "Track & Field",
  "Swim Team",
  "Science Club",
  "Gaming Club",
  "Volleyball",
];
const CM_CLIQUE = {
  f: [
    "Mean Girls",
    "Nerds",
    "Goths",
    "Preps",
    "Band Geeks",
    "Theater Kids",
    "Popular Kids",
    "Artsy Kids",
    "Loners",
  ],
  m: [
    "Jocks",
    "Nerds",
    "Goths",
    "Preps",
    "Band Geeks",
    "Skaters",
    "Theater Kids",
    "Gamers",
    "Popular Kids",
    "Loners",
  ],
};
const crushGender = () =>
  state.sexuality === "Gay" ? PG() : state.sexuality === "Bisexual" ? null : PG() === "m" ? "f" : "m";
function loveInterestEvent() {
  const school = state.school;
  const wantGender = crushGender();
  if (!school) {
    return;
  }
  const candidates = school.classmates.filter(
    (mate) =>
      (!wantGender || mate.g === wantGender) &&
      canDate(personAge(mate)) &&
      !state.lovers.some((person) => person.first === mate.first && person.last === mate.last),
  );
  if (!candidates.length) {
    return;
  }
  const classmate = any(candidates);
  const age = personAge(classmate);
  const objPronoun = classmate.g === "f" ? "her" : "him";
  classmate.looks ??= rint(5, 100);
  classmate.pop ??= rint(5, 100);
  classmate.grades ??= rint(5, 100);
  classmate.activity ??= any(CM_ACTIVITY);
  classmate.clique ??= any(CM_CLIQUE[classmate.g]);
  openEvent({
    kind: "Classmate",
    make: () => ({
      who: `${classmate.first} ${classmate.last}`,
      av: "1f464",
      person: {
        look: classmate.look,
        g: classmate.g,
        age: age,
      },
      iconSrc: "emoji/2764-fe0f.png",
      title: "Love Interest",
      desc: `Your classmate, ${classmate.first}, has asked you out.`,
      table: [
        ["Name", `${classmate.first} ${classmate.last}`],
        ["Gender", classmate.g === "f" ? "Female" : "Male"],
        ["Age", age],
        ["Activity", classmate.activity],
        ["Clique", classmate.clique],
      ],
      bars: [
        ["Looks", classmate.looks],
        ["Grades", classmate.grades],
        ["Popularity", classmate.pop],
      ],
      choices: [
        [
          `Start going out with ${objPronoun}`,
          () => {
            const newLover = {
              first: classmate.first,
              last: classmate.last,
              g: classmate.g,
              gLabel: classmate.g,
              ageOffset: age - state.age,
              look: classmate.look,
              rel: rint(55, 80),
              sexuality: "Straight",
              job: "Student",
              house: "Lives with parents",
              celeb: false,
              looks: classmate.looks,
              smarts: rint(5, 100),
              crazy: rint(0, 100),
              money: 0,
              prof: {
                money: 0,
                relig: rint(0, 100),
                gen: rint(0, 100),
                edu: eduFor(age),
                job: "Student",
                marital: "Single",
              },
            };
            classmate.rel = clamp(classmate.rel + 15);
            const added = addLover(newLover);
            return {
              msg: `My classmate, ${classmate.first}, asked me out. I started going out with ${objPronoun}.`,
              title: "Class mating",
              text: `You are now going out with your classmate, ${classmate.first} ${classmate.last}.${added}`,
            };
          },
        ],
        [
          `Reject ${objPronoun}`,
          () => {
            classmate.rel = clamp(classmate.rel - rint(5, 15));
            return fx(
              {
                Happiness: -1,
              },
              `My classmate, ${classmate.first}, asked me out. I rejected ${objPronoun}.`,
            );
          },
        ],
      ],
    }),
  });
}
function breakupEvent(lover, extra = "") {
  if (!state.lovers.includes(lover)) {
    return;
  }
  const possessive = herOf(lover);
  const subject = sheOf(lover);
  const subjectLower = subject.toLowerCase();
  const pronoun = lover.g === "f" ? "her" : "his";
  const loverKind = loverTitle(lover);
  const stayOdds = Math.max(0.05, Math.min(0.85, 0.2 + lover.rel * 0.005 - (lover.willpower ?? 50) * 0.003));
  openEvent({
    kind: loverKind,
    make: () => ({
      who: `${lover.first} ${lover.last}`,
      av: "1f464",
      person: {
        look: lover.look,
        g: lover.g,
        age: loverAge(lover),
      },
      iconSrc: "emoji/1f494.png",
      title: "Break Up",
      desc: `Your ${loverKind.toLowerCase()}, ${lover.first}, wants to break up with you.${extra ? `<br><br>${extra}` : ""}<br><br>What will you do?`,
      angry: true,
      choices: [
        [
          `Wish ${possessive} well`,
          () => {
            toEx(lover);
            fx(
              {
                Happiness: -hit("breakup"),
              },
              "",
            );
            return {
              msg: `${lover.first} broke up with me. I wished ${possessive} well.`,
              title: "Moving on",
              text: `You wished ${lover.first} well.<br><br>You two are no longer together.`,
            };
          },
        ],
        [
          `Beg ${possessive} to stay`,
          () => {
            if (chance(stayOdds)) {
              lover.rel = clamp(lover.rel + 5);
              lover.neglectYears = 0;
              return {
                msg: `I begged ${lover.first} to stay with me. ${subject} changed ${pronoun} mind.`,
                title: "No shame",
                text: `You begged ${lover.first} to stay with you.<br><br>${subject} decided to stay with you.`,
              };
            }
            toEx(lover);
            fx(
              {
                Happiness: -hit("breakup"),
              },
              "",
            );
            return {
              msg: `I begged ${lover.first} to stay with me, but ${subjectLower} left me anyway.`,
              title: "No shame",
              text: `You begged ${lover.first} to stay with you.<br><br>${subject} left you anyway.`,
            };
          },
        ],
        [
          `Insult ${possessive} one last time`,
          () => {
            toEx(lover);
            fx(
              {
                Happiness: -Math.round(hit("breakup") * 0.7),
              },
              "",
            );
            const insult = pickR(INSULTS);
            return {
              msg: `${lover.first} broke up with me. I called ${possessive} ${insult} on the way out.`,
              title: "Parting words",
              text: `You called ${lover.first} ${insult} one last time.`,
            };
          },
        ],
        [
          `Lunge at ${possessive}`,
          () => {
            setTimeout(() => attackPartner(lover, loverKind.toLowerCase()), 80);
            return `${lover.first} wanted to break up with me.`;
          },
        ],
      ],
    }),
  });
}
// =================================================================================================
// 6. ATTACKING A PARTNER
// =================================================================================================
const ATTACK_MOVES = [
  "Uppercut",
  "Punch",
  "Slap",
  "Kick",
  "Karate kick",
  "Headbutt",
  "Elbow strike",
  "Body slam",
  "Haymaker",
  "Knee strike",
  "Choke slam",
];
const ATTACK_TARGETS = [
  "throat",
  "toes",
  "skull",
  "stomach",
  "foot",
  "face",
  "nose",
  "bladder",
  "groin",
  "ribs",
  "back",
  "knee",
  "ear",
  "jaw",
  "shin",
];
const ATTACK_FOLLOW = [
  "Then you karate kicked {his} bladder, making {him} pee {himself}!",
  "Then you stomped on {his} toes!",
  "Then you slapped {him} across the face!",
  "Then you shoved {him} into a bookshelf!",
  "Then you pulled {his} hair!",
  "Then you bit {his} arm!",
  "Then you threw a shoe at {him}!",
];
function attackPartner(partner, relation) {
  const possessive = herOf(partner);
  const capPossessive = partner.g === "f" ? "Her" : "His";
  const subject = sheOf(partner);
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Conflict</div><h4><img src="kid/fist.png" alt=""><span>Attack</span></h4>\n      <div class="lead">How will you attack your ${relation}, ${partner.first}?</div>\n      <label class="hr-lab">Pick your move:</label><div class="hr-sel"><select id="atMove">${ATTACK_MOVES.map((name) => `<option>${name}</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your target:</label><div class="hr-sel"><select id="atTarget">${ATTACK_TARGETS.map((name) => `<option value="${name}">${capPossessive} ${name}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="atGo">Attack ${possessive}</button></div>`;
  evWrap.classList.add("open");
  document.getElementById("atGo").onclick = () => {
    const move = document.getElementById("atMove").value;
    const targetName = document.getElementById("atTarget").value;
    const damage = rint(35, 100);
    evWrap.classList.remove("open");
    toEx(partner);
    fx(
      {
        Happiness: -3,
      },
      "",
    );
    const article = /^[aeiou]/i.test(move) ? "an" : "a";
    const followUp = chance(0.6)
      ? " " +
        any(ATTACK_FOLLOW)
          .replace(/\{his\}/g, partner.g === "f" ? "her" : "his")
          .replace(/\{him\}/g, possessive)
          .replace(/\{himself\}/g, partner.g === "f" ? "herself" : "himself")
      : "";
    say(
      `I attacked my ${relation}, ${partner.first}, after ${partner.g === "f" ? "she" : "he"} tried to break up with me.`,
    );
    notice(
      "More where that came from",
      `You delivered ${article} ${move.toLowerCase()} to your ${relation}, ${partner.first}'s, ${targetName}!${followUp}`,
      () => {
        if (chance(0.5)) {
          say(`${partner.first} called the cops on me.`);
          notice("What a snitch", `${subject} called the cops on you!`, () => arrest("assault"));
        }
      },
      false,
      `<div class="ev-bars nb"><b>Damage</b><i><u style="width:${damage}%;background:#b3261e"></u></i></div>`,
    );
  };
}
// =================================================================================================
// 7. ILLNESS CARDS AND THE AGE CHECK
// =================================================================================================
function illnessCard(icon, title, lead, tag = "Illness") {
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw" data-green><div class="jm-tag" style="margin-top:12px">${tag}</div><h4>${icon.startsWith("<") ? icon : `<img src="${icon}" alt="">`}<span>${title}</span></h4>\n      <div class="lead">${lead}</div><button class="jm-apply ev-btn hr-green" id="illOk">OK</button></div>`;
  document.getElementById("illOk").onclick = () => evWrap.classList.remove("open");
  evWrap.classList.add("open");
}
function curedCard(lead, tag = "Illness") {
  snapClose();
  play("boost");
  illnessCard("found/dove.png", "Cured", lead, tag);
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || state.prison) {
    return;
  }
  const age = state.age;
  const parentCount = parentsAlive().length;
  const options = [];
  if (
    age >= 11 &&
    age <= 17 &&
    state.school &&
    isSingle() &&
    age - (state.loveIntAt ?? -9) >= 3 &&
    chance(looksDraw() * 0.15)
  ) {
    options.push(() => {
      if (isSingle()) {
        state.loveIntAt = age;
        loveInterestEvent();
      }
    });
  }
  if (age >= 1 && age <= 3 && state.teethed == null && chance(0.45)) {
    options.push(() => {
      state.teethed = age;
      teethingEvent();
    });
  }
  if (age >= 4 && age <= 14 && parentCount && state.lastIntegrity == null && chance(0.08)) {
    options.push(() => {
      state.lastIntegrity = age;
      integrityEvent();
    });
  }
  state.eyeAge ??= chance(0.25) ? rint(6, 17) : -1;
  if (age !== state.eyeAge || state.eyeExam != null || state.glasses) {
    if (options.length) {
      queueRoll(() => any(options)());
    }
  } else {
    queuePopup(() => {
      if (!state.dead && state.age === age) {
        eyesightIntro();
      }
    });
  }
});
// =================================================================================================
// 8. DEPRESSION
// =================================================================================================
let sadT = null;
function sadWatch() {
  clearTimeout(sadT);
  sadT = setTimeout(() => {
    try {
      if (state.dead || state.prison || state.age < 5) {
        return;
      }
      const happiness = state.stats.Happiness;
      const mind = mindOf();
      if (!state.depressed && (happiness < 20 || mind.mh < 15) && state.sadDep !== state.age) {
        state.sadDep = state.age;
        if (chance(0.7)) {
          state.depressed = {
            since: state.age,
            famYears: [],
          };
          say("I was diagnosed with depression.");
          queuePopup(() =>
            illnessCard("kid/face-crying.png", "Depression", "You are suffering from depression."),
          );
        }
      }
      if (
        state.age >= 8 &&
        !hasIll("Anxiety") &&
        (happiness < 25 || mind.mh < 20 || mind.ins >= 65) &&
        state.sadAnx !== state.age
      ) {
        state.sadAnx = state.age;
        if (chance(0.55)) {
          queuePopup(anxietyEvent);
        }
      }
    } catch {}
  }, 400);
}
const depressionCheck = () => {
  if (state.dead || state.age < 5) {
    return;
  }
  const level = Math.min(state.stats.Happiness, mindOf().mh + 5);
  if (state.depressed) {
    if (level >= 60) {
      return recoverDepression("I got my happiness back and recovered from depression.");
    } else {
      state.stats.Happiness = clamp(state.stats.Happiness - rint(1, 4));
      renderStats();
      return;
    }
  }
  if (level < 20 || (level < 30 && chance(0.4))) {
    state.depressed = {
      since: state.age,
      famYears: [],
    };
    say("I was diagnosed with depression.");
    queuePopup(() => illnessCard("kid/face-crying.png", "Depression", "You are suffering from depression."));
  }
};
function recoverDepression(reason) {
  state.depressed = null;
  say(reason);
  queuePopup(() => curedCard("You are no longer suffering from depression."));
}
document.getElementById("ageBtn").addEventListener("click", () => setTimeout(depressionCheck, 200));
// =================================================================================================
// 9. ILLNESS DATA AND MEDICAL BILLS
// =================================================================================================
const ILLS = {
  "Sleep Apnea": 468,
  ADHD: 350,
  Insomnia: 220,
  Bronchitis: 310,
  Pneumonia: 920,
  Allergies: 120,
  "Food Poisoning": 150,
  "Stomach Flu": 180,
  Ulcer: 640,
  Flu: 140,
  Infection: 260,
  Migraines: 290,
  Anxiety: 300,
  Asthma: 240,
  Anemia: 160,
  Tonsillitis: 220,
  "Strep Throat": 180,
  "Common Cold": 60,
  Chickenpox: 120,
  "Ear Infection": 150,
  "Pink Eye": 90,
  Mono: 260,
  Shingles: 380,
  "Kidney Stones": 1200,
  Gout: 450,
  Bronchiolitis: 200,
  Sinusitis: 170,
  Arthritis: 520,
  "High Blood Pressure": 380,
  Osteoporosis: 600,
  Cataracts: 900,
  "Hearing Loss": 700,
  Schizophrenia: 950,
  Depression: 450,
  "Persistent Low Mood": 350,
  "Seasonal Depression": 250,
  "Bipolar Disorder": 900,
  "Mood Swings": 400,
  "Panic Disorder": 380,
  "Social Anxiety": 320,
  "Borderline Personality": 850,
  "Anger Issues": 300,
  OCD: 600,
  Dissociation: 550,
  PTSD: 700,
  "Eating Disorder": 750,
  "Paranoid Personality Disorder": 800,
  "Schizoid Personality Disorder": 750,
  "Schizotypal Personality Disorder": 850,
  "Antisocial Personality Disorder": 900,
  "Histrionic Personality Disorder": 750,
  "Narcissistic Personality Disorder": 800,
  "Avoidant Personality Disorder": 700,
  "Dependent Personality Disorder": 700,
};
const STDS = {
  Chlamydia: {
    odds: 0.07,
    cost: [75, 350],
    cure: 0.9,
    fatal: 0,
    drain: [1, 2],
    sym: "It burns when you pee.",
  },
  Gonorrhea: {
    odds: 0.05,
    cost: [100, 500],
    cure: 0.85,
    fatal: 0,
    drain: [1, 3],
    sym: "You have a strange discharge and it burns when you pee.",
  },
  Syphilis: {
    odds: 0.025,
    cost: [150, 700],
    cure: 0.8,
    fatal: 0.01,
    drain: [2, 4],
    sym: "You found a painless sore and a rash on your hands.",
  },
  Herpes: {
    odds: 0.04,
    cost: [100, 400],
    cure: 0,
    fatal: 0,
    drain: [0, 1],
    chronic: true,
    sym: "You have painful blisters down there.",
  },
  "Hepatitis B": {
    odds: 0.015,
    cost: [300, 1500],
    cure: 0.3,
    fatal: 0.02,
    drain: [2, 4],
    chronic: true,
    sym: "Your skin and eyes have turned a little yellow.",
  },
  HIV: {
    odds: 0.012,
    cost: [500, 2500],
    cure: 0.005,
    fatal: 0.07,
    drain: [2, 5],
    chronic: true,
    silent: true,
  },
};
const MED = {
  "Common Cold": {
    cost: [20, 100],
    cure: 0.95,
  },
  Flu: {
    cost: [40, 180],
    cure: 0.9,
  },
  Acne: {
    cost: [30, 150],
    cure: 0.85,
  },
  "Pink Eye": {
    cost: [30, 125],
    cure: 0.9,
  },
  Tonsillitis: {
    cost: [75, 250],
    cure: 0.9,
  },
  Chickenpox: {
    cost: [50, 200],
    cure: 0.9,
  },
  "Food Poisoning": {
    cost: [50, 200],
    cure: 0.9,
  },
  Diarrhea: {
    cost: [25, 125],
    cure: 0.9,
  },
  Ringworm: {
    cost: [30, 150],
    cure: 0.9,
  },
  "Athlete's Foot": {
    cost: [25, 120],
    cure: 0.9,
  },
  Lice: {
    cost: [30, 150],
    cure: 0.9,
  },
  Hives: {
    cost: [40, 180],
    cure: 0.85,
  },
  "Ear Infection": {
    cost: [75, 250],
    cure: 0.9,
  },
  Bronchitis: {
    cost: [100, 350],
    cure: 0.85,
  },
  Pneumonia: {
    cost: [200, 900],
    cure: 0.8,
    heals: [1, 2],
  },
  Tuberculosis: {
    cost: [300, 1200],
    cure: 0.85,
    fatal: 0.35,
    drain: [4, 8],
    w: 1,
    ages: [15, 120],
  },
  "Scarlet Fever": {
    cost: [150, 600],
    cure: 0.9,
    drain: [4, 8],
    w: 2,
    ages: [2, 15],
    heals: [1, 2],
  },
  Malaria: {
    cost: [250, 1000],
    cure: 0.8,
    fatal: 0.8,
    drain: [8, 15],
    w: 0.6,
    ages: [1, 120],
  },
  Measles: {
    cost: [100, 500],
    cure: 0.9,
    drain: [4, 8],
    w: 3,
    ages: [1, 14],
    heals: [1, 2],
  },
  "Whooping Cough": {
    cost: [150, 600],
    cure: 0.9,
    drain: [3, 7],
    w: 2,
    ages: [1, 12],
    heals: [1, 2],
  },
  "Staph Infection": {
    cost: [200, 1000],
    cure: 0.8,
    drain: [2, 4],
    w: 1,
    ages: [5, 120],
    heals: [1, 2],
  },
  "Kidney Stones": {
    cost: [300, 1800],
    cure: 0.85,
  },
  "Hepatitis A": {
    cost: [200, 800],
    cure: 0.9,
    drain: [2, 4],
    w: 1,
    ages: [5, 120],
    heals: [1, 3],
  },
  "Lyme Disease": {
    cost: [200, 850],
    cure: 0.8,
    drain: [2, 5],
    w: 1,
    ages: [5, 120],
    heals: [1, 3],
  },
  Appendicitis: {
    cost: [800, 3500],
    cure: 0.9,
    fatal: 0.6,
    drain: [8, 15],
    w: 2,
    ages: [8, 45],
  },
  Ebola: {
    cost: [1500, 8000],
    cure: 0.5,
    fatal: 0.65,
    drain: [15, 25],
    w: 0.15,
    ages: [1, 120],
  },
  "Bubonic Plague": {
    cost: [500, 2500],
    cure: 0.85,
    fatal: 0.8,
    drain: [12, 20],
    w: 0.2,
    ages: [1, 120],
  },
  Rabies: {
    cost: [700, 3500],
    cure: 0.85,
    fatal: 0.8,
    drain: [10, 20],
    w: 0.3,
    ages: [3, 120],
  },
  "Yellow Fever": {
    cost: [1000, 5000],
    cure: 0,
    fatal: 0.85,
    drain: [12, 20],
    w: 0.15,
    ages: [1, 120],
  },
  "Mad Cow Disease": {
    cost: [1500, 7500],
    cure: 0.01,
    fatal: 0.8,
    drain: [12, 20],
    w: 0.15,
    ages: [10, 120],
  },
  Lupus: {
    cost: [600, 3000],
    cure: 0.02,
    fatal: 0.75,
    drain: [8, 15],
    w: 0.4,
    ages: [15, 55],
  },
  "Heart Disease": {
    cost: [1000, 6000],
    cure: 0.45,
    fatal: 0.6,
    drain: [6, 12],
    chronic: true,
    w: 3,
    ages: [45, 120],
  },
  "Hepatitis C": {
    cost: [750, 4000],
    cure: 0.45,
    fatal: 0.25,
    drain: [3, 6],
    chronic: true,
    w: 0.5,
    ages: [18, 120],
  },
  "Sickle Cell Disease": {
    cost: [500, 3000],
    cure: 0.005,
    fatal: 0.12,
    drain: [3, 6],
    chronic: true,
    w: 0.1,
    ages: [1, 40],
  },
  Diabetes: {
    cost: [150, 900],
    cure: 0,
    fatal: 0.09,
    drain: [2, 4],
    chronic: true,
    w: 2,
    ages: [25, 120],
  },
  "Alzheimer's Disease": {
    cost: [500, 3000],
    cure: 0,
    fatal: 0.16,
    drain: [3, 6],
    chronic: true,
    w: 3,
    ages: [65, 120],
  },
  "High Blood Pressure": {
    cost: [100, 600],
    cure: 0.08,
    fatal: 0.16,
    chronic: true,
    alt: 0.45,
  },
  Epilepsy: {
    cost: [300, 1800],
    cure: 0.1,
    fatal: 0.03,
    drain: [1, 3],
    chronic: true,
    w: 0.5,
    ages: [1, 120],
  },
  Leukemia: {
    cost: [2000, 12000],
    cure: 0.15,
    fatal: 0.5,
    drain: [10, 18],
    w: 0.5,
    ages: [2, 120],
  },
  Cancer: {
    cost: [2000, 15000],
    cure: 0.12,
    fatal: 0.55,
    drain: [8, 16],
    w: 3,
    ages: [30, 120],
  },
  Migraines: {
    cure: 0.55,
    alt: 0.45,
  },
  Insomnia: {
    cure: 0.55,
    alt: 0.45,
  },
  Arthritis: {
    cure: 0.3,
    chronic: true,
    alt: 0.4,
  },
};
for (const [illName, info] of Object.entries(STDS)) {
  MED[illName] = {
    cost: info.cost,
    cure: info.cure,
    fatal: info.fatal,
    chronic: info.chronic,
  };
}
const FREE_HEALTHCARE = [
  "au",
  "at",
  "ca",
  "dk",
  "ec",
  "fi",
  "fr",
  "de",
  "gr",
  "hk",
  "ie",
  "il",
  "it",
  "jp",
  "kw",
  "nl",
  "nz",
  "no",
  "pt",
  "sg",
  "kr",
  "es",
  "se",
  "ch",
  "tw",
  "ae",
  "gb",
];
const HEALTHCARE = {
  consult: [100, 250],
  er: [400, 1500],
  alt: [80, 300],
  witch: [20, 120],
  doctorRepMult: (rep) => 0.75 + rep / 200,
};
const freeCare = () => FREE_HEALTHCARE.includes(state.country);
const parentsPay = () => state.age < 18 && parentsAlive().length > 0;
const ILL_WORDS = {
  HIV: "HIV",
  "Hepatitis A": "hepatitis A",
  "Hepatitis B": "hepatitis B",
  "Hepatitis C": "hepatitis C",
  "Lyme Disease": "Lyme disease",
  "Alzheimer's Disease": "Alzheimer's disease",
  ADHD: "ADHD",
  OCD: "OCD",
  PTSD: "PTSD",
  Mono: "mono",
};
const illWord = (name) => ILL_WORDS[name] || name.toLowerCase();
const med = () =>
  (state.med ||= {
    lifetime: 0,
    thisYear: 0,
  });
function treatmentPrice(ill) {
  if (ill.gene) {
    return GENE_TREAT[ill.gene][1];
  }
  const medRow = MED[ill.name];
  if (medRow && medRow.cost) {
    return rint(...medRow.cost);
  } else {
    return ILLS[ill.name] || 200;
  }
}
function payMedical(fromParents, ledger) {
  if (!fromParents || freeCare() || parentsPay()) {
    if (fromParents && parentsPay() && !freeCare()) {
      med().byParents = (med().byParents || 0) + fromParents;
    }
    return 0;
  } else {
    state.money -= fromParents;
    med().lifetime += fromParents;
    med().thisYear += fromParents;
    if (ledger) {
      ledger.spent = (ledger.spent || 0) + fromParents;
    }
    renderStats();
    return fromParents;
  }
}
const billLabel = (amount) => (freeCare() ? "Free (public healthcare)" : usd(amount));
const canPay = (amount) => !amount || freeCare() || parentsPay() || state.money >= amount;
function cantAffordCard(ill, cost) {
  say(`I couldn't afford treatment for my ${illWord(ill.name)}.`);
  notice(
    "Medical Treatment",
    `Your doctor has recommended treatment for your ${illWord(ill.name)}.<br><br><b>Treatment Cost:</b> ${usd(cost)}<br><b>Available Balance:</b> ${usd(state.money)}<br><br>You cannot afford this medical treatment.`,
    null,
    true,
  );
}
// =================================================================================================
// 10. CATCHING ILLNESSES
// =================================================================================================
function seriousIllnessEvent() {
  const age = state.age;
  const medEntries = Object.entries(MED).filter(
    ([name, detail]) => detail.w && age >= detail.ages[0] && age <= detail.ages[1] && !hasIll(name),
  );
  if (!medEntries.length) {
    return;
  }
  const weightOf = (name, detail) =>
    detail.w * (/^(Cancer|Heart Disease)$/.test(name) ? 1 + Math.max(0, age - 50) / 15 : 1);
  let roll = Math.random() * medEntries.reduce((sum, [name, detail]) => sum + weightOf(name, detail), 0);
  const [illName, info] =
    medEntries.find(([name, detail]) => (roll -= weightOf(name, detail)) <= 0) || medEntries[0];
  ills().push({
    name: illName,
    drain: rint(...(info.drain || [1, 3])),
    known: true,
    warned: true,
    since: age,
    heal: info.heals ? age + rint(...info.heals) : null,
  });
  state.stats.Health = clamp(state.stats.Health - rint(3, 10));
  renderStats();
  say(`I was diagnosed with ${illWord(illName)}.`);
  illnessCard(
    "health/face-sick.png",
    illName,
    `You are suffering from ${illWord(illName)}.${info.fatal >= 0.5 ? "<br><br>This is serious. You should see a doctor right away." : ""}`,
  );
}
function catchSTDs(safe) {
  if (window.FL_PERKS && FL_PERKS.owns("potion")) {
    return [];
  } // [Perks pack]
  const stds = [];
  for (const [std, info] of Object.entries(STDS)) {
    if (!hasIll(std) && (std !== "HIV" || !(state.genes || []).includes("hivimmune"))) {
      if (chance(info.odds * (safe ? 0.05 : 1))) {
        ills().push({
          name: std,
          drain: rint(...info.drain),
          known: false,
          std: true,
          since: state.age,
        });
        stds.push(std);
      }
    }
  }
  return stds;
}
const COMMON_ILLS = [
  ["Common Cold", 1, 120, 10, [0, 1], 1, 60],
  ["Flu", 1, 120, 8, [1, 3], 1, 140],
  ["Strep Throat", 3, 60, 4, [1, 3], 1, 180],
  ["Tonsillitis", 3, 40, 3, [1, 3], 2, 220],
  ["Ear Infection", 1, 12, 5, [1, 2], 1, 150],
  ["Pink Eye", 2, 120, 4, [0, 1], 1, 90],
  ["Chickenpox", 1, 14, 6, [1, 2], 1, 120],
  ["Bronchiolitis", 1, 3, 3, [1, 3], 1, 200],
  ["Croup", 1, 6, 3, [1, 2], 1, 140],
  ["Rotavirus", 1, 5, 3, [1, 3], 1, 160],
  ["Hand, Foot and Mouth Disease", 1, 8, 3, [1, 2], 1, 120],
  ["Impetigo", 2, 12, 2, [0, 1], 1, 110],
  ["Lice", 3, 14, 4, [0, 1], 1, 60],
  ["Pinworms", 3, 12, 2, [0, 1], 1, 70],
  ["Mumps", 2, 14, 1, [1, 3], 1, 200],
  ["Rubella", 1, 12, 1, [1, 2], 1, 180],
  ["Fifth Disease", 2, 12, 2, [0, 1], 1, 90],
  ["Nosebleeds", 4, 14, 2, [0, 1], 1, 50],
  ["Sleepwalking", 4, 14, 1, [0, 1], 3, 150],
  ["Bedwetting", 3, 10, 2, [0, 0], 2, 90],
  ["Acne", 12, 30, 6, [0, 1], 4, 150],
  ["Mono", 13, 30, 2, [2, 4], 2, 260],
  ["Sinusitis", 10, 120, 3, [1, 2], 2, 170],
  ["Norovirus", 1, 120, 4, [1, 3], 1, 120],
  ["Laryngitis", 8, 120, 2, [0, 1], 1, 90],
  ["Cold Sores", 5, 120, 3, [0, 1], 1, 80],
  ["Warts", 5, 60, 3, [0, 0], 2, 120],
  ["Stye", 5, 120, 2, [0, 0], 1, 60],
  ["Hives", 2, 120, 2, [0, 1], 1, 120],
  ["Ringworm", 3, 120, 2, [0, 1], 1, 100],
  ["Athlete's Foot", 10, 120, 3, [0, 0], 1, 70],
  ["Scabies", 5, 120, 1, [0, 1], 1, 140],
  ["Swimmer's Ear", 5, 40, 2, [0, 1], 1, 90],
  ["Motion Sickness", 5, 30, 2, [0, 0], 3, 60],
  ["Sunburn", 5, 120, 3, [0, 1], 1, 40],
  ["Dehydration", 5, 120, 2, [1, 2], 1, 150],
  ["Heat Stroke", 10, 120, 1, [2, 4], 1, 600],
  ["Frostbite", 10, 120, 1, [1, 3], 1, 500],
  ["Sprained Ankle", 8, 80, 3, [0, 1], 1, 200],
  ["Broken Arm", 5, 90, 2, [1, 2], 1, 1500],
  ["Concussion", 6, 90, 1, [1, 3], 1, 800],
  ["Food Allergy", 1, 120, 2, [0, 1], 0, 250],
  ["Hay Fever", 5, 120, 3, [0, 1], 0, 150],
  ["Eczema", 1, 120, 2, [0, 1], 0, 200],
  ["Cavities", 5, 120, 4, [0, 0], 1, 200],
  ["Toothache", 5, 120, 3, [0, 1], 1, 150],
  ["Gingivitis", 15, 120, 2, [0, 1], 2, 180],
  ["Vitamin D Deficiency", 10, 120, 2, [0, 1], 2, 60],
  ["UTI", 15, 120, 3, [1, 2], 1, 120],
  ["Yeast Infection", 15, 80, 2, [0, 1], 1, 90],
  ["Kidney Infection", 18, 120, 1, [2, 4], 1, 700],
  ["Cellulitis", 10, 120, 1, [1, 3], 1, 500],
  ["Acid Reflux", 20, 120, 3, [0, 1], 0, 200],
  ["IBS", 15, 120, 2, [0, 1], 0, 300],
  ["Lactose Intolerance", 5, 120, 2, [0, 0], 0, 80],
  ["Celiac Disease", 5, 120, 1, [0, 1], 0, 400],
  ["Back Pain", 25, 120, 4, [0, 1], 2, 250],
  ["Tendinitis", 20, 120, 2, [0, 1], 2, 300],
  ["Carpal Tunnel", 25, 120, 2, [0, 1], 0, 900],
  ["Sciatica", 30, 120, 2, [1, 2], 2, 600],
  ["Plantar Fasciitis", 30, 120, 2, [0, 1], 2, 300],
  ["Hemorrhoids", 25, 120, 2, [0, 1], 2, 250],
  ["Gallstones", 30, 120, 1, [1, 3], 1, 2500],
  ["Hernia", 30, 120, 1, [1, 2], 0, 3000],
  ["Psoriasis", 15, 120, 1, [0, 1], 0, 500],
  ["Rosacea", 30, 120, 1, [0, 0], 0, 250],
  ["Migraines", 12, 120, 2, [0, 1], 0, 290],
  ["Insomnia", 15, 120, 2, [1, 2], 2, 220],
  ["Vertigo", 30, 120, 1, [0, 1], 1, 300],
  ["Tinnitus", 20, 120, 1, [0, 0], 0, 400],
  ["Hypothyroidism", 30, 120, 1, [0, 1], 0, 300],
  ["Fibromyalgia", 25, 70, 1, [1, 2], 0, 800],
  ["Varicose Veins", 35, 120, 1, [0, 0], 0, 700],
  ["Bursitis", 35, 120, 1, [0, 1], 2, 300],
  ["Frozen Shoulder", 40, 120, 1, [0, 1], 2, 500],
  ["Restless Leg Syndrome", 40, 120, 1, [0, 1], 0, 250],
  ["Shingles", 50, 120, 2, [2, 4], 1, 380],
  ["Kidney Stones", 25, 120, 2, [3, 6], 1, 1200],
  ["Gout", 40, 120, 2, [1, 3], 0, 450],
  ["Arthritis", 50, 120, 3, [1, 3], 0, 520],
  ["High Blood Pressure", 50, 120, 3, [2, 4], 0, 380],
  ["Osteoporosis", 55, 120, 2, [2, 4], 0, 600],
  ["Cataracts", 60, 120, 2, [1, 2], 0, 900],
  ["Glaucoma", 50, 120, 1, [0, 1], 0, 800],
  ["Dry Eye", 40, 120, 2, [0, 0], 0, 100],
  ["Hearing Loss", 60, 120, 2, [0, 1], 0, 700],
];
const ILL_INFO = Object.fromEntries(COMMON_ILLS.map((entry) => [entry[0], entry]));
function illnessEvent() {
  const eligible = COMMON_ILLS.filter(
    ([name, minAge, maxAge]) =>
      state.age >= minAge && state.age <= maxAge && !hasIll(name) && (name !== "Chickenpox" || !state.hadPox),
  );
  if (!eligible.length) {
    return;
  }
  let roll = Math.random() * eligible.reduce((sum, odds) => sum + odds[3], 0);
  const [picked, , , , [lo, hi], delay] = eligible.find((ill) => (roll -= ill[3]) <= 0) || eligible[0];
  const word = illWord(picked);
  const drain = rint(lo, hi);
  ills().push({
    name: picked,
    drain: drain,
    known: true,
    since: state.age,
    heal: delay ? state.age + delay : null,
  });
  if (picked === "Chickenpox") {
    state.hadPox = true;
    renderAvatar();
  }
  if (picked === "Pink Eye") {
    renderAvatar();
  }
  state.stats.Health = clamp(state.stats.Health - rint(1, 4));
  renderStats();
  say(
    delay
      ? `I came down with ${word.replace(/^(common cold|flu)$/, (name) => "the " + name)}.`
      : `I developed ${word}.`,
  );
  illnessCard("health/face-sick.png", picked, `You are suffering from ${word}.`);
}
COMMON_ILLS.forEach(([name, , , , , medInfo, base]) => {
  ILLS[name] ??= base;
  MED[name] ||= medInfo
    ? {
        cost: [Math.round(base * 0.6), base],
        cure: 0.85,
      }
    : {
        cost: [Math.round(base * 0.6), base],
        cure: 0.25,
        chronic: true,
        alt: 0.3,
      };
});
Object.assign(ILL_WORDS, {
  IBS: "IBS",
  UTI: "a UTI",
  "Vitamin D Deficiency": "vitamin D deficiency",
  "Hand, Foot and Mouth Disease": "hand, foot and mouth disease",
});
// =================================================================================================
// 11. SYMPTOMS AND ILLNESS STATE
// =================================================================================================
const SYMPTOMS = [
  [
    "Difficulty Concentrating",
    "health/brain.png",
    "While doing some research, you try to concentrate but just can't seem to stay focused.<br><br>What will you do?",
    ["Sleep Apnea", "ADHD", "Insomnia"],
  ],
  [
    "Persistent Cough",
    "health/cough-syrup.png",
    "You've had a nagging cough for weeks now and it just won't go away.<br><br>What will you do?",
    ["Bronchitis", "Pneumonia", "Allergies"],
  ],
  [
    "Nausea",
    "health/worried.png",
    "You've been feeling queasy and nauseous for days.<br><br>What will you do?",
    ["Food Poisoning", "Stomach Flu", "Ulcer"],
  ],
  [
    "Cold Sweats",
    "health/sweat.png",
    "You keep waking up drenched in cold sweats.<br><br>What will you do?",
    ["Flu", "Infection", "Insomnia"],
  ],
  [
    "Headaches",
    "health/worried.png",
    "You've been getting pounding headaches every afternoon.<br><br>What will you do?",
    ["Migraines", "Sleep Apnea", "Flu"],
  ],
  [
    "Chest Tightness",
    "xc/shocked.png",
    "Your chest has become progressively more tight over the last few days. You've also been struggling with getting a good night's rest lately.<br><br>What will you do?",
    ["Asthma", "Bronchitis", "Pneumonia"],
  ],
  [
    "Dizziness",
    "xc/dizzy.png",
    "You've been feeling dizzy every time you stand up too fast.<br><br>What will you do?",
    ["Anemia", "Flu", "Migraines"],
  ],
  [
    "Upset Stomach",
    "xc/sick.png",
    "Your stomach has been churning for a week and you can barely keep food down.<br><br>What will you do?",
    ["Food Poisoning", "Ulcer", "Stomach Flu"],
  ],
];
const DOC_LAST = [
  "Tickle",
  "Patel",
  "Nguyen",
  "Hart",
  "Ramirez",
  "Klein",
  "Okafor",
  "Brooks",
  "Sato",
  "Moreau",
  "Fisher",
  "Lindqvist",
  "Abbott",
  "Cruz",
  "Feldman",
  "Kowalski",
];
const ills = () => (state.ills ||= []);
const hasIll = (name) => ills().some((ill) => ill.name === name);
const ACUTE_HEAL = {
  Bronchitis: [1, 2],
  "Food Poisoning": [1, 1],
  "Stomach Flu": [1, 1],
  Flu: [1, 1],
  Infection: [1, 2],
  Ulcer: [2, 5],
  Pneumonia: [1, 2],
};
const catchIll = (name) => {
  if (!hasIll(name)) {
    ills().push({
      name: name,
      drain: name === "Anxiety" ? 0 : rint(1, 4),
      known: false,
      since: state.age,
      heal: ACUTE_HEAL[name] ? state.age + rint(...ACUTE_HEAL[name]) : null,
    });
  }
};
const MINOR_FLOOR = 25;
const seriousIll = (ill) => !!MED[ill.name] && !!MED[ill.name].fatal;
// =================================================================================================
// 12. INHERITED ILLNESSES
// =================================================================================================
const INH_ADD = {
  addiction: "alcohol",
  nicotine: "cigarettes",
  vaping: "vaping",
  cannabis: "weed",
  cocaine: "cocaine",
  meth: "meth",
  opioid: "painkillers",
  pills: "pills",
  shrooms: "shrooms",
  lsd: "LSD",
  gambling: "gambling",
  caffeine: "caffeine",
  gaming: "video games",
  internet: "social media",
};
const INH_ICON = {
  depression: "kid/face-crying.png",
  anxiety: "health/anxious.png",
  insomnia: "health/worried.png",
  adhd: "health/brain.png",
};
function inheritedCheck() {
  if (state.dead || state.prison || !mods.familyTree) {
    return;
  }
  if (!!state.conds && !state.conds.length && !state.condsRerolled) {
    state.condsRerolled = true;
    delete state.conds;
    delete state.risk;
  }
  if (!state.conds) {
    try {
      ftInheritAll(ftSetup(), ftCtx());
    } catch (err) {
      return;
    }
  }
  const done = (state.inhDone ||= {});
  for (const trait of state.conds || []) {
    const cond = FT_COND[trait.id];
    if (!cond || cond.grp === "gene" || done[trait.id] || state.age < cond.onset || !chance(0.35)) {
      continue;
    }
    done[trait.id] = true;
    const relatives = (trait.par || []).filter((adult) => adult && adult.first);
    const family = relatives.length
      ? relatives
          .map((relative) => `your ${(relative.role || "relative").toLowerCase()} ${relative.first}`)
          .join(" and ")
      : "your family";
    const pic = cond.img ? ftGenePic(cond, 30) : cond.spr && FT_SPR[cond.spr] ? ftSpr(cond.spr, 30) : null;
    const text = trait.general
      ? `Addiction runs in ${family === "your family" ? "your family" : `the family (${family})`}.`
      : `It runs in the family: you inherited it from ${family}.`;
    if (cond.grp === "add") {
      const habit = INH_ADD[trait.id] || cond.name.toLowerCase();
      if (!addictions().includes(habit)) {
        addictions().push(habit);
      }
      say(`I became addicted to ${habit}, just like ${family.replace(/\byour\b/g, "my")}.`);
      queuePopup(() =>
        illnessCard(
          pic || "vice/brain.png",
          cond.name,
          `You are now addicted to ${habit}.<br><br>${text}`,
          "Addiction",
        ),
      );
    } else if (trait.id === "depression") {
      state.depressed ||= {
        since: state.age,
        famYears: [],
      };
      inheritIll(cond, trait.id);
      state.stats.Happiness = clamp(state.stats.Happiness - rint(10, 20));
      renderStats();
      say("I was diagnosed with depression, which runs in my family.");
      queuePopup(() =>
        illnessCard(
          pic || INH_ICON.depression,
          "Depression",
          `You are suffering from depression.<br><br>${text}`,
        ),
      );
    } else {
      inheritIll(cond, trait.id);
      state.stats.Happiness = clamp(state.stats.Happiness - rint(4, 12));
      state.stats.Health = clamp(state.stats.Health - rint(2, 6));
      renderStats();
      say(`I developed ${cond.name}, which runs in my family.`);
      queuePopup(() =>
        illnessCard(
          pic || INH_ICON[trait.id] || "health/brain.png",
          cond.name,
          `You are suffering from ${cond.name}.<br><br>${text}`,
          "Ailment",
        ),
      );
    }
  }
}
function inheritIll(ill, name) {
  if (!hasIll(ill.name)) {
    ills().push({
      name: ill.name,
      drain: rint(1, 4),
      known: true,
    });
  }
  const existing = ills().find((match) => match.name === ill.name);
  Object.assign(existing, {
    known: true,
    inherited: true,
    mood: rint(1, 4),
  });
  if (name === "schizophrenia" && existing.cureLeft == null) {
    existing.cureLeft = rint(20, 40);
  } else if (/pd$/.test(name) && name !== "bpd" && existing.cureLeft == null) {
    existing.cureLeft = rint(5, 12);
  }
  return existing;
}
// =================================================================================================
// 13. ANXIETY, SYMPTOMS AND ASTHMA
// =================================================================================================
function anxietyEvent() {
  catchIll("Anxiety");
  ills().find((ill) => ill.name === "Anxiety").known = true;
  say("I started suffering from anxiety.");
  illnessCard("health/anxious.png", "Anxiety", "You are suffering from anxiety.", "Ailment");
}
function symptomEvent() {
  const [symptom, icon, lead, related] = any(SYMPTOMS);
  const illName = any(related);
  const symptomLower = symptom.toLowerCase();
  catchIll(illName);
  jCard({
    tag: "Symptom",
    green: true,
    iconSrc: icon,
    title: symptom,
    lead: lead,
    bars: [["Your Concern", rint(15, 90), "#b3261e"]],
    surprise: true,
    choices: [
      ["Go to the doctor", () => setTimeout(doctorCard, 80)],
      ["It doesn't bother me", () => say(`I ignored my ${symptomLower}.`)],
      [
        "Chug some water",
        () => {
          if (chance(0.25)) {
            state.ills = ills().filter((ill) => ill.name !== illName);
            fx(
              {
                Health: 2,
              },
              `I chugged some water and my ${symptomLower} went away.`,
            );
            return notice("Hydrated", `You chugged some water and your ${symptomLower} went away!`);
          }
          say(`I chugged some water, but it didn't help my ${symptomLower}.`);
          notice(
            "Still there",
            `You chugged a whole bottle of water, but your ${symptomLower} didn't go away.`,
          );
        },
      ],
      [
        "Search the web",
        () => {
          const otherLower = chance(0.4)
            ? illName
            : any(Object.keys(ILLS).filter((name) => name !== illName && name !== "Anxiety"));
          say(`I searched the web about my ${symptomLower}.`);
          notice(
            "Web search",
            `According to the internet, your ${symptomLower} is a sign of ${otherLower.toLowerCase()}. Or cancer. The internet always says cancer.`,
          );
        },
      ],
    ],
  });
}
function asthmaEvent() {
  catchIll("Asthma");
  const asthma = ills().find((ill) => ill.name === "Asthma");
  asthma.known = true;
  asthma.drain = rint(1, 2);
  say("I started suffering from asthma.");
  illnessCard("xc/grimace.png", "Asthma", "You are suffering from asthma.", "Ailment");
}
// =================================================================================================
// 14. DOCTORS
// =================================================================================================
function doctorCard() {
  const [nameA, nameB] = [...DOC_LAST].sort(() => Math.random() - 0.5);
  const doctors = [
    {
      name: `Dr. ${nameA}`,
      rep: rint(10, 100),
    },
    {
      name: `Dr. ${nameB}`,
      rep: rint(10, 100),
    },
  ];
  const consult = ep(rint(...HEALTHCARE.consult));
  jCard({
    tag: "Healthcare",
    iconSrc: "health/doctor.png",
    title: "Doctor",
    lead: "Which local doctor will you schedule an appointment to see?",
    surprise: true,
    rows: [["Consultation Fee", billLabel(consult)]],
    bars: doctors.map((doc) => [`${doc.name}'s Reputation`, doc.rep, doc.rep < 13 ? "#b3261e" : "#2fa03b"]),
    choices: [
      ...doctors.map((doc) => [
        doc.name,
        () => {
          if (!canPay(consult)) {
            return notice(
              "Flat broke",
              "You can't afford the consultation fee.",
              null,
              false,
              brokeRows(consult),
            );
          }
          payMedical(consult);
          setTimeout(() => visitDoctor(doc), 80);
        },
      ]),
      ["Actually, never mind", () => {}],
    ],
  });
}
document.getElementById("ageBtn").addEventListener("click", () => setTimeout(inheritedCheck, 260));
// =================================================================================================
// 15. DOCTOR VISITS AND DIAGNOSIS
// =================================================================================================
const GENE_TREAT = {
  hypertrichosis: [0.55, 2500, "laser hair removal"],
  heterochromia: [0.6, 900, "tinted contact lenses"],
  chimera: [0.3, 60000, "a separation surgery"],
  rhnull: [0.05, 8000, "experimental gene therapy"],
  hivimmune: [0.05, 8000, "experimental gene therapy"],
  lrp5: [0.08, 6000, "bone-density treatment"],
  tetrachromacy: [0.1, 3000, "a vision treatment"],
  supertaster: [0.15, 1200, "taste bud therapy"],
  dec2: [0.1, 3500, "a sleep program"],
};
function visitDoctor(doc) {
  const illList = ills();
  const genes = btShow
    ? (state.genes || [])
        .filter((gene) => BT[gene])
        .map((gene) => ({
          name: BT[gene].name,
          gene: gene,
          known: true,
        }))
    : [];
  const shown = [...illList.filter((ill) => ill.known || chance(0.4 + doc.rep / 180)), ...genes];
  if (shown.length) {
    shown.forEach((ill) => (ill.known = true));
    return diagnosisCard(doc, shown);
  }
  say(`I visited ${doc.name}, who said I was perfectly healthy.`);
  if (!illList.length) {
    fx(
      {
        Health: rint(0, 3),
      },
      "",
    );
  }
  notice("Clean bill of health", `${doc.name} says you're as healthy as a horse!`);
}
function diagnosisCard(doc, list) {
  const names = list.map((ill) => illWord(ill.name));
  const prices = list.map(treatmentPrice);
  const joined =
    names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0];
  say(`${doc.name} diagnosed me with ${joined}.`);
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Healthcare</div><h4><img src="health/pill-green.png" alt=""><span>Diagnosis</span></h4>\n      <div class="lead">${doc.name} has diagnosed you with ${joined}. Select a treatment today!</div>\n      <label class="hr-lab">Pick your treatment:</label><div class="hr-sel"><select id="dxSel">${list.map((ill, index) => `<option value="${index}">${ill.name} (${freeCare() ? "Free" : usd(prices[index])})</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="dxGo">Treat me</button><button class="jm-apply ev-btn" id="dxNo">I'll pass for now</button>\n      <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div></div>`;
  evWrap.classList.add("open");
  const onPick = (index) => {
    evWrap.classList.remove("open");
    const ill = list[index];
    const cost = prices[index];
    const word = illWord(ill.name);
    if (!canPay(cost)) {
      return cantAffordCard(ill, cost);
    }
    payMedical(cost, ill);
    ill.attempts = (ill.attempts || 0) + 1;
    if (ill.gene) {
      const [odds, , treatment] = GENE_TREAT[ill.gene];
      const geneInfo = BT[ill.gene];
      if (ill.gene === "chimera" && chance(0.08)) {
        say(`I died during ${treatment} for my chimera body.`);
        return setTimeout(() => die("complications from a separation surgery"), 300);
      }
      if (chance(odds + doc.rep / 1000)) {
        state.genes = state.genes.filter((gene) => gene !== ill.gene);
        state.conds = (state.conds || []).filter((stat) => stat.id !== ill.gene);
        for (const [stat, change] of Object.entries(geneInfo.fx || {})) {
          state.stats[stat] = clamp(state.stats[stat] - change);
        }
        geneLook(state.look, state.genes);
        renderStats();
        renderAvatar();
        say(`${doc.name} treated my ${word} with ${treatment}.`);
        return setTimeout(
          () =>
            curedCard(
              `${doc.name} treated your ${word} with ${treatment}. You no longer have ${word}.`,
              "Ailment",
            ),
          80,
        );
      }
      say(`${doc.name} tried to treat my ${word} with ${treatment}, but it didn't work.`);
      return notice(
        "Treatment failed",
        `${doc.name} tried ${treatment}, but your ${word} is still there. It's written in your DNA.`,
      );
    }
    if (MED[ill.name] && ill.cureLeft == null && !ill.inherited) {
      const medInfo = MED[ill.name];
      const log = (result) =>
        (ill.history ||= []).push({
          age: state.age,
          doctor: doc.name,
          cost: cost,
          result: result,
        });
      ill.treatedAt = state.age;
      const riskTable = {
        Cancer: [0.12, 0.3, 0.5, 0.6],
        Leukemia: [0.15, 0.35, 0.55, 0.65],
        "Heart Disease": [0.45, 0.5, 0.6, 0.65],
        "Hepatitis C": [0.45, 0.45, 0.6, 0.9],
      }[ill.name];
      const year = state.birthYear + state.age;
      const risk = riskTable
        ? riskTable[year < 1970 ? 0 : year < 1995 ? 1 : year < 2015 ? 2 : 3]
        : medInfo.cure;
      if (chance(Math.min(0.95, risk * HEALTHCARE.doctorRepMult(doc.rep)))) {
        log("cured");
        ill.lastResult = "cured";
        state.ills = ills().filter((other) => other !== ill);
        if (ill.name === "Depression") {
          state.depressed = null;
        }
        (state.medHistory ||= []).push({
          name: ill.name,
          from: ill.since ?? null,
          cured: state.age,
          spent: ill.spent || 0,
          attempts: ill.attempts,
        });
        fx(
          {
            Health: rint(4, 12),
          },
          `${doc.name} successfully treated my ${word}.`,
        );
        return setTimeout(() => curedCard(`You are no longer suffering from ${word}.`, "Ailment"), 80);
      } else if (medInfo.chronic || chance(0.4)) {
        log("improved");
        ill.lastResult = "improved";
        ill.drain = Math.max(0, (ill.drain || 0) - 1);
        fx(
          {
            Health: rint(2, 6),
          },
          `${doc.name} treated my ${word}. It's still there, but I feel a bit better.`,
        );
        return notice(
          "Some improvement",
          `${doc.name} couldn't cure your ${word}, but the treatment helped you feel a bit better.${medInfo.chronic ? " Keep up your treatment to slow it down." : ""}`,
        );
      } else {
        log("failed");
        ill.lastResult = "failed";
        say(`${doc.name} tried to treat my ${word}, but it didn't work.`);
        return notice("Treatment failed", `${doc.name}'s treatment for your ${word} didn't work.`);
      }
    }
    if (ill.cureLeft != null && --ill.cureLeft > 0) {
      say(`${doc.name} treated my ${word}, but I'm still suffering from it.`);
      return notice(
        "Treatment failed",
        `${doc.name}'s treatment helped a little, but you are still suffering from ${word}. This is going to take a lot more treatment.`,
      );
    } else if (ill.cureLeft != null || chance(Math.min(0.95, HEALTHCARE.doctorRepMult(doc.rep) * 0.55))) {
      state.ills = ills().filter((other) => other !== ill);
      if (ill.name === "Depression") {
        state.depressed = null;
      }
      fx(
        ill.name === "Anxiety"
          ? {
              Health: 2,
              Happiness: rint(5, 12),
            }
          : {
              Health: rint(4, 12),
            },
        `${doc.name} successfully treated my ${word}.`,
      );
      return setTimeout(() => curedCard(`You are no longer suffering from ${word}.`, "Ailment"), 80);
    } else {
      say(`${doc.name} tried to treat my ${word}, but it didn't work.`);
      notice("Treatment failed", `${doc.name}'s treatment for your ${word} didn't work.`);
      return;
    }
  };
  document.getElementById("dxGo").onclick = () => onPick(+document.getElementById("dxSel").value);
  document.getElementById("dxNo").onclick = () => {
    evWrap.classList.remove("open");
    say(`I passed on treatment for my ${joined}.`);
  };
  ev.querySelector(".ev-surprise").onclick = () =>
    chance(0.5) ? onPick(rint(0, list.length - 1)) : document.getElementById("dxNo").onclick();
}
// =================================================================================================
// 16. DOCTOR MENU, EMERGENCY ROOM AND ALTERNATIVE CARE
// =================================================================================================
function openDoctorMenu() {
  sTitle.textContent = "DOCTOR";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const row = (key, title, desc) =>
    `<div class="row" data-dm="${key}"><img src="health/${key}.png"><div class="t"><b>${title}</b><span>${desc}</span></div>${DOTS}</div>`;
  sList.innerHTML =
    row("medical-doctor", "Medical Doctor", "Visit a medical doctor") +
    row("emergency-room", "Emergency Room", "Visit the emergency room") +
    row("alternative-doctor", "Alternative Doctor", "Try an alternative treatment") +
    row("witch-doctor", "Witch Doctor", "Visit the witch doctor");
  sList.scrollTop = 0;
  const handlers = {
    "medical-doctor": doctorCard,
    "emergency-room": emergencyRoom,
    "alternative-doctor": alternativeDoctor,
    "witch-doctor": witchDoctor,
  };
  sList.querySelectorAll("[data-dm]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        handlers[button.dataset.dm]();
      }),
  );
  screen.classList.add("open");
}
const knownIlls = () => ills().filter((ill) => ill.known);
function emergencyRoom() {
  const fee = ep(rint(...HEALTHCARE.er));
  jCard({
    tag: "Healthcare",
    iconSrc: "health/emergency-room.png",
    title: "Emergency Room",
    lead: "Rush to the emergency room to get checked out and stabilized?",
    close: true,
    rows: [["Cost", billLabel(fee)]],
    bars: [["Your Health", state.stats.Health]],
    choices: [
      [
        "Go to the ER",
        () => {
          if (!canPay(fee)) {
            return notice("Flat broke", "You can't afford the emergency room.", null, false, brokeRows(fee));
          }
          payMedical(fee);
          screen.classList.remove("open");
          const known = ills().filter((ill) => MED[ill.name] && MED[ill.name].fatal);
          known.forEach((ill) => {
            ill.known = true;
            ill.treatedAt = state.age;
          });
          fx(
            {
              Health: rint(5, 15),
            },
            known.length
              ? `The ER stabilized my ${illWord(known[0].name)}.`
              : "I went to the emergency room to get checked out.",
          );
          notice(
            "Emergency Room",
            known.length
              ? `The ER doctors stabilized your ${known.map((ill) => illWord(ill.name)).join(" and ")} and sent you home. You should still see a medical doctor.`
              : "The ER doctors checked you over, patched you up and sent you home.",
            null,
            true,
          );
        },
      ],
    ],
  });
}
const ALT_TREATMENTS = ["Acupuncture", "Herbal Medicine", "Chiropractor", "Reiki", "Hypnotherapy"];
function alternativeDoctor() {
  const knownList = knownIlls();
  if (!knownList.length) {
    return notice(
      "Alternative Doctor",
      "You don't have any known illnesses to treat. Visit a medical doctor to get diagnosed first.",
      null,
      true,
    );
  }
  const fee = ep(rint(...HEALTHCARE.alt));
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="altX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Healthcare</div>\n      <h4><img src="health/alternative-doctor.png" alt=""><span>Alternative Doctor</span></h4>\n      <div class="lead">Try an alternative treatment for one of your ailments.</div>\n      <table class="jc"><tbody><tr><td><b>Cost:</b> ${usd(fee)}</td></tr></tbody></table>\n      <label class="hr-lab">Pick your ailment:</label><div class="hr-sel"><select id="altIll">${knownList.map((ill, index) => `<option value="${index}">${ill.name}</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your treatment:</label><div class="hr-sel"><select id="altKind">${ALT_TREATMENTS.map((name) => `<option>${name}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="altGo">Try it</button></div>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("altX").onclick = close;
  document.getElementById("altGo").onclick = () => {
    const ill = knownList[+document.getElementById("altIll").value];
    const kind = document.getElementById("altKind").value;
    const word = illWord(ill.name);
    close();
    if (!parentsPay() && state.money < fee) {
      return notice("Flat broke", `You can't afford ${kind.toLowerCase()}.`, null, false, brokeRows(fee));
    }
    if (!parentsPay()) {
      state.money -= fee;
      med().lifetime += fee;
      med().thisYear += fee;
      ill.spent = (ill.spent || 0) + fee;
      renderStats();
    }
    screen.classList.remove("open");
    const altMed = MED[ill.name] || {};
    if (chance(altMed.alt || 0.03)) {
      state.ills = ills().filter((other) => other !== ill);
      fx(
        {
          Health: rint(3, 8),
        },
        `I tried ${kind.toLowerCase()} and it cured my ${word}!`,
      );
      return setTimeout(() => curedCard(`${kind} cured your ${word}!`, "Ailment"), 80);
    }
    say(`I tried ${kind.toLowerCase()} for my ${word}, but it didn't help.`);
    notice("No improvement", `${kind} didn't do anything for your ${word}.`, null, true);
  };
  evWrap.classList.add("open");
}
function witchDoctor() {
  const fee = ep(rint(...HEALTHCARE.witch));
  jCard({
    tag: "Healthcare",
    iconSrc: "health/witch-doctor.png",
    title: "Witch Doctor",
    close: true,
    lead: "A witch doctor offers to cure whatever ails you with an ancient remedy. Results are not guaranteed.",
    rows: [["Cost", usd(fee)]],
    choices: [
      [
        "Let the witch doctor treat me",
        () => {
          if (state.money < fee) {
            return notice("Flat broke", "You can't afford the witch doctor.", null, false, brokeRows(fee));
          }
          state.money -= fee;
          med().lifetime += fee;
          med().thisYear += fee;
          renderStats();
          screen.classList.remove("open");
          const roll = Math.random();
          const known = ills();
          if (roll < 0.03) {
            say("I drank a potion from a witch doctor.");
            return setTimeout(() => die("a witch doctor's potion"), 300);
          }
          if (roll < 0.15 && known.length) {
            const pick = any(known);
            state.ills = known.filter((other) => other !== pick);
            fx(
              {
                Health: rint(2, 8),
              },
              `A witch doctor somehow cured my ${illWord(pick.name)}!`,
            );
            return setTimeout(
              () => curedCard(`Somehow, the witch doctor cured your ${illWord(pick.name)}!`, "Ailment"),
              80,
            );
          }
          if (roll < 0.45) {
            fx(
              {
                Health: -rint(5, 20),
              },
              "A witch doctor's remedy made me sick.",
            );
            return notice(
              "That was a mistake",
              "The witch doctor's remedy made you violently ill.",
              null,
              true,
            );
          }
          say("I visited a witch doctor, but nothing happened.");
          notice(
            "Nothing happened",
            "The witch doctor chanted and waved some feathers around. You feel exactly the same.",
            null,
            true,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 17. LOVE, SHARK RESCUE AND FAMILY TIME
// =================================================================================================
const isSingle = () =>
  !(state.lovers || []).length &&
  (!state.spouse || !!state.spouse.dead) &&
  !(state.exes || []).some((ex) => ex.exAt === state.age);
function loveInTheAir() {
  jCard({
    tag: "Love",
    iconSrc: "health/heart.png",
    title: "Love in the Air",
    lead: "You're noticing that everyone you know is coupled up with someone, but you're not.",
    choices: [
      [
        "Help me find a date",
        () =>
          setTimeout(() => {
            openActivities();
            openLove();
            screen.classList.add("open");
          }, 80),
      ],
      [
        "I'm okay with that, actually",
        () => {
          fx(
            {
              Happiness: 2,
            },
            "I decided I was fine being single.",
          );
        },
      ],
    ],
  });
}
function sharkBait() {
  const job = state.job;
  const rank = `${any(["Petty Officer", "Seaman", "Chief Petty Officer"])} ${any(DOC_LAST)}`;
  jCard({
    tag: "Job",
    iconSrc: "health/boat.png",
    title: "Shark Bait",
    lead: "Your commanding officer informs the team of a life-threatening rescue mission in shark-infested waters and is asking for volunteers. What will you do?",
    choices: [
      [
        "Volunteer a fellow guardsman",
        () => {
          job.perf = clamp((job.perf ?? 50) - 3);
          if (chance(0.35)) {
            say(`I volunteered ${rank} for a rescue mission. A shark bit them.`);
            return notice(
              "Shark bait",
              `You volunteered ${rank} for the mission. A shark took a chunk out of their leg, and they haven't spoken to you since.`,
            );
          }
          say(`I volunteered ${rank} for a rescue mission in shark-infested waters.`);
          notice("Volunteered", `You volunteered ${rank}. They completed the rescue and got all the credit.`);
        },
      ],
      [
        "Hide in the latrine",
        () => {
          job.perf = clamp((job.perf ?? 50) - rint(8, 15));
          say("I hid in the latrine to avoid a dangerous rescue mission.");
          notice(
            "Caught",
            "Your commanding officer found you hiding in the latrine. They were not impressed.",
          );
        },
      ],
      [
        "Volunteer",
        () => {
          const roll = Math.random();
          if (roll < 0.04) {
            say("I volunteered for a rescue mission and was eaten by a shark.");
            return die("shark attack");
          }
          if (roll < 0.25) {
            job.perf = clamp((job.perf ?? 50) + 8);
            fx(
              {
                Health: -rint(15, 40),
                Happiness: -5,
              },
              "I was bitten by a shark during a rescue mission!",
            );
            return notice(
              "Shark attack!",
              "A shark bit you during the rescue, but you still got everyone out of the water.",
            );
          }
          const count = rint(2, 9);
          job.perf = clamp((job.perf ?? 50) + rint(10, 18));
          fx(
            {
              Happiness: 6,
            },
            `I volunteered for a rescue mission and saved ${count} people from shark-infested waters.`,
          );
          notice(
            "Hero",
            `You rescued ${NUM_WORDS[count] || count} people from shark-infested waters without a scratch!`,
          );
        },
      ],
    ],
  });
}
function depressedFamilyTime() {
  const depressed = state.depressed;
  if (!depressed) {
    return null;
  }
  depressed.timeAt ??= {};
  if ((depressed.timeAt[state.age] = (depressed.timeAt[state.age] || 0) + 1) > 2) {
    return "still down";
  } else {
    if (!depressed.famYears.includes(state.age)) {
      depressed.famYears.push(state.age);
    }
    if (depressed.famYears.includes(state.age - 1)) {
      setTimeout(
        () => recoverDepression("Spending time with my family helped me recover from depression."),
        600,
      );
      return "cured";
    } else {
      return "helped";
    }
  }
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || state.prison) {
    return;
  }
  for (const ill of ills()) {
    if (ill.heal == null && ACUTE_HEAL[ill.name]) {
      ill.heal = state.age + rint(...ACUTE_HEAL[ill.name]);
    }
    if (ill.drain) {
      const hp = state.stats.Health;
      state.stats.Health = clamp(
        seriousIll(ill) ? hp - ill.drain : Math.max(Math.min(hp, 25), hp - ill.drain),
      );
    }
    if (ill.name === "Anxiety") {
      state.stats.Happiness = clamp(state.stats.Happiness - rint(1, 4));
    } else if (ill.inherited) {
      state.stats.Happiness = clamp(state.stats.Happiness - (ill.mood || 2) - rint(0, 2));
    }
  }
  const healable = ills().filter((ill) => ill.heal != null && state.age >= ill.heal);
  if (healable.length) {
    state.ills = ills().filter((name) => !healable.includes(name));
    if (healable.some((ill) => ill.name === "Chickenpox" || ill.name === "Pink Eye")) {
      renderAvatar();
    }
    healable.forEach((ill) =>
      say(
        `I recovered from ${/^(Mono|Gout|Chickenpox)$/.test(ill.name) ? ill.name : ill.name.toLowerCase()}.`,
      ),
    );
  }
  if (ills().length) {
    renderStats();
  }
  med().thisYear = 0;
  let found = false;
  for (const ill of ills()) {
    const info = MED[ill.name];
    if (!info) {
      continue;
    }
    const recent = ill.treatedAt != null && state.age - ill.treatedAt <= 1;
    const hpNow = state.stats.Health;
    if (
      (ill.name === "High Blood Pressure" || ill.name === "Heart Disease") &&
      ill.warned &&
      state.age >= 35 &&
      chance(recent ? 0.002 : 0.005)
    ) {
      const cause = chance(0.5) ? "a massive heart attack" : "a stroke";
      say(`I suffered ${cause}.`);
      setTimeout(() => die(cause), 300);
      return;
    }
    if (info.heals && ill.heal == null) {
      ill.heal = state.age + rint(...info.heals);
    }
    if (info.fatal && ill.heal == null && state.age > (ill.since ?? state.age - 1)) {
      if (ill.warned && ill.warnedAt == null) {
        ill.warnedAt = state.age;
      }
      if (ill.known && ill.warned) {
        if (
          state.age - (ill.warnedAt ?? state.age) >= 2 &&
          (state.age >= 25 || hpNow < 20) &&
          chance(info.fatal * 0.25 * (recent ? 0.3 : 1) * (hpNow < 30 ? 1.25 : hpNow > 80 ? 0.85 : 1))
        ) {
          say(`My ${illWord(ill.name)} got worse.`);
          setTimeout(() => die(ill.name === "HIV" ? "complications from AIDS" : illWord(ill.name)), 300);
          return;
        }
      } else {
        const unknown = !ill.known;
        ill.known = true;
        ill.warned = true;
        ill.warnedAt = state.age;
        if (unknown) {
          say(`I found out I have ${illWord(ill.name)}.`);
          if (!found) {
            found = true;
            queuePopup(() =>
              illnessCard(
                "health/face-sick.png",
                ill.name,
                `You've been feeling awful, and you found out you have ${illWord(ill.name)}.<br><br>See a doctor before it gets worse.`,
              ),
            );
          }
        }
      }
    }
    const stdInfo = ill.std && STDS[ill.name];
    if (stdInfo && !ill.known && !stdInfo.silent && !ill.symShown && state.age > ill.since) {
      ill.symShown = true;
      say("Something didn't feel right down there.");
      queuePopup(() => notice("Something's wrong", `${stdInfo.sym}<br><br>You should see a doctor.`));
    }
  }
  const age = state.age;
  const pool = [];
  if (age >= 3 && !hasIll("Asthma") && chance(0.025)) {
    pool.push(asthmaEvent);
  }
  const health = state.stats.Health;
  const healthFactor = 1 + Math.max(0, 50 - health) / 25;
  const ageRisk = age >= 50 ? Math.min(0.3, (age - 50) * 0.006 + 0.05) : 0;
  const canCatch = ills().length < (age >= 50 ? 5 : 3) + (health < 30 ? 2 : 0);
  if (age >= 6 && canCatch && chance((0.07 + ageRisk) * healthFactor)) {
    pool.push(symptomEvent);
  }
  if (age >= 1 && canCatch && chance(Math.min(0.6, (0.12 + ageRisk) * healthFactor))) {
    pool.push(illnessEvent);
  }
  if (
    age >= 1 &&
    canCatch &&
    chance((age < 40 ? 0.01 : age < 60 ? 0.02 : 0.04) * (1 + Math.max(0, 50 - health) / 50))
  ) {
    pool.push(seriousIllnessEvent);
  }
  if (age >= 18 && isSingle() && age - (state.loveAirAt ?? -9) >= 3 && chance(looksDraw() * 0.05)) {
    pool.push(() => {
      if (isSingle()) {
        state.loveAirAt = age;
        loveInTheAir();
      }
    });
  }
  if (age >= 18 && isMil() && state.job.c === "Coast Guard" && chance(0.12)) {
    pool.push(sharkBait);
  }
  if (pool.length) {
    queueRoll(() => any(pool)());
  }
});
// =================================================================================================
// 18. SOUNDS
// =================================================================================================
const SND = {
  age: new Audio("sounds/a16_sndAgeButton.wav"),
  dismiss: new Audio("sounds/a16_sndDismissButton.wav"),
  choice: new Audio("sounds/a16_sndChoiceButton.wav"),
  buzzer: new Audio("sounds/a16_sndSimonIncorrect.wav"),
  ding: new Audio("sounds/a16_sndSimonCorrect.wav"),
  atm: new Audio("freelife/sounds/atm.wav"),
  churchBell: new Audio("sounds/church-bells.wav?v=2"),
  tavern: new Audio("sounds/tavern-chatter.wav?v=2"),
  gunshot: new Audio("sounds/a16_sndGunshot.wav"),
  gunCock: new Audio("sounds/a16_sndGunCock.wav"),
  horseNeigh: new Audio("sounds/a16_sndPetHorse.wav"),
  gallop: new Audio("sounds/gallop.wav?v=2"),
  rockBreak: new Audio("sounds/rock-break.wav"),
  coins: new Audio("sounds/coins-change.mp3"),
  fishReel: new Audio("sounds/fishing-reel.wav"),
  fishSplash: new Audio("sounds/fish-splash.wav"),
  wolfHowl: new Audio("sounds/wolf-howl.wav"),
  birdCall: new Audio("sounds/a16_sndPetBird.wav"),
  axeChop: new Audio("sounds/axe-chop.wav"),
  treeFall: new Audio("sounds/tree-fall.wav"),
  sawStroke: new Audio("sounds/saw-stroke.wav"),
  crowdJeer: new Audio("sounds/crowd-jeer.wav"),
  trapdoor: new Audio("sounds/trapdoor.wav"),
  ropeCreak: new Audio("sounds/rope-creak.wav"),
  fireCrackle: new Audio("sounds/fire-crackle.wav"),
  anvilHammer: new Audio("sounds/anvil-hammer.wav"),
  riot: new Audio("sounds/a16_sndRiot.wav"),
  storeBell: new Audio("sounds/store-bell.mp3"),
};
document.addEventListener(
  "click",
  (click) => {
    const inList = document.querySelector(".phone").classList.contains("y2018");
    if (inList && click.target.closest("#sList .row:not(.dis)")) {
      old18(click.target.closest("#sList .row").querySelector(".chev") ? "Sublist" : "TableCellButton");
    } else if (
      click.target.closest(
        '#sList .row:not(.dis):not([data-late]):not([data-k="all"]):not(#ftRow), #jmApply, .ev-btn, .ev-surprise',
      )
    ) {
      play("choice");
    }
    if (click.target.closest(".tab[data-tab]:not(.locked)")) {
      if (inList) {
        old18("ToolbarButton");
      }
      play("toList");
    }
    if (inList && click.target.closest("a[href], .pet-rand, .ev-surprise")) {
      old18("HyperlinkButton");
    }
  },
  true,
);
document.addEventListener(
  "pointerdown",
  (click) => {
    if (
      click.target.closest(".hr-sel select") &&
      document.querySelector(".phone").classList.contains("y2018")
    ) {
      old18("DropDownMenu");
    }
  },
  true,
);
const old18 = (id) => {
  new Audio(`sounds2018/a16_snd${id}.wav`).play().catch(() => {});
};
SND.toList = new Audio("sounds/a16_sndMainScreenToList.wav");
const OLD_SND = new Set([
  "a16_sndAchievement",
  "a16_sndAgeButton",
  "a16_sndBaby",
  "a16_sndChoiceButton",
  "a16_sndDamageFemale",
  "a16_sndDamageMale",
  "a16_sndDeath",
  "a16_sndDismissButton",
  "a16_sndFeedbackScenarioAppears",
  "a16_sndFeedbackScenarioDismissed",
  "a16_sndMainScreenToList",
  "a16_sndMenuButton",
  "a16_sndScenarioAppears",
]);
const SOUND_PACKS = {
  bitlife: {},
  freelife: {
    a16_sndChoiceButton: "freelife/sounds/ui-click.wav",
    a16_sndMainScreenToList: "freelife/sounds/ui-click.wav",
    a16_sndDismissButton: "freelife/sounds/ui-exit.mp3",
    a16_sndMenuButton: "freelife/dry-pop-up-notification-alert.wav",
    a16_sndFeedbackScenarioAppears: "freelife/sounds/dialog-pop.mp3",
    a16_sndScenarioAppears: "freelife/sounds/dialog-pop.mp3",
    a16_sndBaby: "freelife/sounds/baby-cry2.wav",
    a16_sndHookupMale: "freelife/sounds/oh-yeah.wav",
    a16_sndDamageMale: "freelife/sounds/ow.wav",
    a16_sndScream: "freelife/sounds/girl-scream.wav",
    a16_sndBark: "freelife/sounds/dog-bark.wav",
    a16_sndCops: "freelife/sounds/police-siren.wav?v=2",
    a16_sndPetCat: "freelife/sounds/cat-meow.wav",
    a16_sndPetDog: "freelife/sounds/pet-dog.wav",
    a16_sndThunder: "freelife/sounds/thunder.wav",
    a16_sndStopMan: "freelife/kenney/voice-male-hold.ogg",
    "scream-f": "freelife/sounds/girl-scream.wav",
    "scream-m": "freelife/sounds/man-scream.wav",
    "vampire/snd-encounter": "freelife/sounds/monster-growl.wav",
    "vampire/snd-conversion": "freelife/sounds/monster-bite.wav",
    "vampire/snd-bat": "freelife/sounds/bat-chirp.wav",
    a16_SFX_UFM_BettingFightEnds: "freelife/kenney/impact-impactBell_heavy_000.ogg",
    a16_SFX_UFM_ReadyToRumble: "freelife/kenney/fighter-fight.ogg",
    a16_SFX_UFM_BlockedHit: "freelife/kenney/impact-impactSoft_heavy_000.ogg",
    a16_SFX_UFM_BlockedHit_2: "freelife/kenney/impact-impactSoft_heavy_001.ogg",
    a16_SFX_UFM_BlockedHit_3: "freelife/kenney/impact-impactSoft_heavy_002.ogg",
    a16_SFX_UFM_Hit: "freelife/kenney/impact-impactPunch_medium_000.ogg",
    a16_SFX_UFM_Hit_2: "freelife/kenney/impact-impactPunch_medium_001.ogg",
    a16_SFX_UFM_Hit_3: "freelife/kenney/impact-impactPunch_medium_002.ogg",
    a16_SFX_UFM_Hit_4: "freelife/kenney/impact-impactPunch_medium_003.ogg",
    a16_SFX_UFM_HitDouble: "freelife/kenney/impact-impactPunch_heavy_000.ogg",
    a16_SFX_UFM_Knockout: "freelife/kenney/impact-impactPunch_heavy_001.ogg",
    a16_SFX_UFM_Knockout_2: "freelife/kenney/impact-impactPunch_heavy_002.ogg",
    a16_SFX_UFM_Knockout_3: "freelife/kenney/impact-impactPunch_heavy_003.ogg",
    a16_SFX_UFM_PlaceFightBet: "freelife/kenney/casino-chips-stack-1.ogg",
    a16_SFX_UFM_PostKnockoutWallImpact: "freelife/kenney/impact-impactSoft_heavy_003.ogg",
    a16_SFX_UFM_PostKnockoutWallImpact_2: "freelife/kenney/impact-impactPlank_medium_000.ogg",
    a16_sndCasinoCardFlip: "freelife/kenney/casino-card-place-1.ogg",
    a16_sndCasinoCardFlipFast: "freelife/kenney/casino-card-place-2.ogg",
    a16_sndCasinoCardSwap: "freelife/kenney/casino-card-slide-1.ogg",
    a16_sndCasinoDraw: "freelife/kenney/casino-card-shove-1.ogg",
    a16_sndCasinoOpen: "freelife/kenney/casino-chips-handle-1.ogg",
    a16_sndCasinoWin1: "freelife/kenney/jingles-jingles_NES01.ogg",
    a16_sndCasinoWin2: "freelife/kenney/voice-you_win.ogg",
    a16_sndCasinoLose1: "freelife/kenney/digital-lowDown.ogg",
    a16_sndCasinoLose2: "freelife/kenney/voice-you_lose.ogg",
    a16_sndChaChing: "freelife/kenney/rpg-handleCoins.ogg",
    a16_sndLuxuryPurchaseAsset: "freelife/kenney/rpg-handleCoins2.ogg",
    a16_sndPortfolio: "freelife/kenney/casino-chips-handle-2.ogg",
    a16_sndPortfolioUp: "freelife/kenney/digital-powerUp2.ogg",
    a16_sndSuccessfulShakedown: "freelife/kenney/casino-chips-collide-2.ogg",
    a16_sndBankruptcy: "freelife/kenney/digital-phaserDown1.ogg",
    a16_sndClosingBell: "freelife/kenney/impact-impactBell_heavy_001.ogg",
    a16_sndAchievement: "freelife/sounds/achievement.mp3",
    a16_sndAgeButton: "freelife/sounds/age-up.mp3",
    a16_sndBoost: "freelife/kenney/interface-confirmation_001.ogg",
    a16_sndRewardReveal: "freelife/sounds/heirloom-reveal.mp3",
    a16_sndFeedbackScenarioDismissed: "freelife/kenney/interface-drop_001.ogg",
    a16_sndFlashlightOn: "freelife/sounds/flashlight.mp3",
    a16_sndBookPageFlip: "freelife/kenney/rpg-bookFlip1.ogg",
    a16_sndStamp: "freelife/kenney/impact-impactSoft_medium_000.ogg",
    a16_sndFootstep1: "freelife/kenney/impact-footstep_concrete_000.ogg",
    a16_sndFootstep2: "freelife/kenney/impact-footstep_concrete_001.ogg",
    a16_sndAmenityRenovation: "freelife/kenney/impact-impactWood_heavy_000.ogg",
    a16_sndBulldoze: "freelife/kenney/scifi-explosionCrunch_000.ogg",
    a16_sndMineExplosion: "freelife/kenney/scifi-explosionCrunch_001.ogg",
    a16_sndCar: "freelife/sounds/car-horn.wav",
    a16_sndBribeReleaseJailedCartelMember: "freelife/kenney/rpg-doorOpen_1.ogg",
    a16_sndGunCock: "freelife/kenney/rpg-metalLatch.ogg",
    a16_sndJoiningCartelFeedback: "freelife/kenney/jingles-jingles_HIT06.ogg",
    a16_sndDeath: "freelife/kenney/jingles-jingles_SAX07.ogg",
    a16_sndPray: "freelife/kenney/jingles-jingles_STEEL01.ogg",
    a16sfx_Camping_Start: "freelife/kenney/jingles-jingles_PIZZI01.ogg",
    a16_sndGhost: "freelife/kenney/scifi-forceField_000.ogg",
    a16_sndParanormal: "freelife/kenney/scifi-forceField_001.ogg",
    a16_sndCurse: "freelife/kenney/scifi-lowFrequency_explosion_000.ogg",
    a16_sndSimonButton1: "freelife/kenney/digital-pepSound1.ogg",
    a16_sndSimonButton2: "freelife/kenney/digital-pepSound2.ogg",
    a16_sndSimonButton3: "freelife/kenney/digital-pepSound3.ogg",
    a16_sndSimonButton4: "freelife/kenney/digital-pepSound4.ogg",
    a16_sndSimonCorrect: "freelife/kenney/voice-correct.ogg",
    a16_sndSimonIncorrect: "freelife/sounds/buzzer.wav",
    a16_sndSaxophone: "freelife/kenney/jingles-jingles_SAX00.ogg",
    a16_sndHarmonica: "freelife/kenney/jingles-jingles_SAX02.ogg",
    a16_sndTrombone: "freelife/kenney/jingles-jingles_SAX11.ogg",
    a16_sndTuba: "freelife/kenney/jingles-jingles_SAX12.ogg",
    a16_sndSteelDrum: "freelife/kenney/jingles-jingles_STEEL00.ogg",
    a16_sndAccordion: "freelife/kenney/jingles-jingles_PIZZI02.ogg",
    a16_sndBanjo: "freelife/kenney/jingles-jingles_PIZZI05.ogg",
    a16_sndCello: "freelife/kenney/jingles-jingles_PIZZI06.ogg",
    a16_sndGuitarChorus: "freelife/kenney/jingles-jingles_PIZZI07.ogg",
    a16_sndHarp: "freelife/kenney/jingles-jingles_PIZZI08.ogg",
    a16_sndPiano: "freelife/kenney/jingles-jingles_PIZZI09.ogg",
    a16_sndViolin: "freelife/kenney/jingles-jingles_PIZZI10.ogg",
    a16_sndFlute: "freelife/kenney/jingles-jingles_NES06.ogg",
    a16_sndGuitarElectric: "freelife/kenney/jingles-jingles_NES07.ogg",
    a16_sndPanFlute: "freelife/kenney/jingles-jingles_NES08.ogg",
    a16_sndDidgeridoo: "freelife/kenney/scifi-spaceEngineLow_000.ogg",
    a16_sndDrumSet: "freelife/kenney/jingles-jingles_HIT05.ogg",
    a16_sndTrumpet: "freelife/kenney/jingles-jingles_HIT08.ogg",
    a16_sndRoyalTrumpet: "freelife/kenney/jingles-jingles_HIT07.ogg",
    a16_sndBugle: "freelife/kenney/jingles-jingles_HIT01.ogg",
    a16_sndBugleCharge: "freelife/kenney/jingles-jingles_HIT02.ogg",
    a16_sndBugleSuccess: "freelife/kenney/jingles-jingles_HIT03.ogg",
    a16_sndBugleDeath: "freelife/kenney/jingles-jingles_SAX05.ogg",
    "bb-award": "freelife/kenney/jingles-jingles_NES02.ogg",
    "bb-champion": "freelife/kenney/voice-congratulations.ogg",
    "bb-hof": "freelife/kenney/jingles-jingles_STEEL02.ogg",
    "bb-season": "freelife/kenney/jingles-jingles_NES04.ogg",
    SFX_MusicProducer_BangerAward: "freelife/kenney/jingles-jingles_STEEL03.ogg",
    SFX_MusicProducer_ClubTakeover: "freelife/kenney/jingles-jingles_NES05.ogg",
    SFX_MusicProducer_LabelSign: "freelife/kenney/interface-scratch_001.ogg",
    SFX_MusicProducer_MIDIInstrument: "freelife/kenney/digital-threeTone1.ogg",
    SFX_MusicProducer_NewArtist: "freelife/kenney/interface-confirmation_002.ogg",
    SFX_MusicProducer_NewTrack_Collab: "freelife/kenney/interface-confirmation_003.ogg",
    "hack/ComputerAccessFailure": "freelife/kenney/interface-error_001.ogg",
    "hack/ComputerAccessSuccess": "freelife/kenney/interface-confirmation_004.ogg",
    "hack/FirewallBreachFailure": "freelife/kenney/interface-error_002.ogg",
    "hack/FirewallBreachSuccess": "freelife/kenney/digital-powerUp3.ogg",
    "hack/NumberlinkGameLineBroken": "freelife/kenney/interface-glitch_001.ogg",
    "hack/NumberlinkGameLineCompleted": "freelife/kenney/interface-select_001.ogg",
    "hack/NumberlinkGameLineStarted": "freelife/kenney/interface-tick_001.ogg",
    "vampire/snd-contribute": "freelife/kenney/casino-chips-stack-3.ogg",
    "vampire/snd-curse-lifted": "freelife/kenney/digital-powerUp6.ogg",
    "vampire/snd-curse": "freelife/kenney/scifi-lowFrequency_explosion_001.ogg",
    "vampire/snd-hunt": "freelife/kenney/scifi-forceField_002.ogg",
    "vampire/snd-hunter": "freelife/kenney/rpg-drawKnife1.ogg",
    "vampire/snd-hypnotize": "freelife/kenney/digital-phaserUp1.ogg",
    "vampire/snd-kill": "freelife/kenney/rpg-knifeSlice.ogg",
    "vampire/snd-property": "freelife/kenney/rpg-creak1.ogg",
  },
};
const soundPack = () => {
  const pack = window.SETTINGS_UI && SETTINGS_UI.settings.soundPack;
  return SOUND_PACKS[
    pack === "bitlife" || pack === "freelife"
      ? pack
      : document.querySelector(".phone").classList.contains("flui")
        ? "freelife"
        : "bitlife"
  ];
};
{
  const nameRe = /Bit[Ll]ife(\+\+)?/g;
  const titleRe = /BitLife (Mode|Loading Theme)|classic (red )?BitLife|inspired by BitLife/i;
  const inPhone = () => document.querySelector(".phone")?.classList.contains("flui");
  const fixNode = (node) => {
    if (node.nodeType === 3) {
      const text = node.nodeValue;
      if (text && nameRe.test(text) && !titleRe.test(text)) {
        nameRe.lastIndex = 0;
        node.nodeValue = text.replace(nameRe, "FreeLife");
      }
      nameRe.lastIndex = 0;
      return;
    }
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(node.nodeName)) {
      return;
    }
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let current;
    while ((current = walker.nextNode())) {
      fixNode(current);
    }
  };
  new MutationObserver((mutations) => {
    if (inPhone()) {
      for (const record of mutations) {
        if (record.type === "characterData") {
          fixNode(record.target);
        } else {
          record.addedNodes.forEach(fixNode);
        }
      }
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  const scan = () => {
    if (inPhone()) {
      fixNode(document.body);
      if (/BitLife/.test(document.title)) {
        document.title = document.title.replace(nameRe, "FreeLife");
      }
    }
  };
  setTimeout(scan, 0);
  new MutationObserver(scan).observe(document.querySelector(".phone"), {
    attributes: true,
    attributeFilter: ["class"],
  });
}
const _mediaPlay = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () {
  const phone = document.querySelector(".phone");
  const match = (this.getAttribute("src") || this.src || "").match(
    /(?:^|\/)(sounds|vampire|hack)\/([\w-]+)\.(?:wav|mp3)(?:\?|$)/,
  );
  const replacement =
    match &&
    phone &&
    !phone.classList.contains("y2018") &&
    soundPack()[match[1] === "sounds" ? match[2] : `${match[1]}/${match[2]}`];
  if (replacement) {
    const saved = this.src;
    this.src = replacement;
    this.addEventListener(
      "error",
      () => {
        this.src = saved;
        _mediaPlay.call(this).catch(() => {});
      },
      {
        once: true,
      },
    );
  }
  return _mediaPlay.apply(this, arguments);
};
const sndSrc = (el) => {
  const match = el.src.match(/sounds\/(a16_snd\w+)\.wav$/);
  if (document.querySelector(".phone").classList.contains("y2018")) {
    if (match && OLD_SND.has(match[1])) {
      return `sounds2018/${match[1]}.wav`;
    } else {
      return el.src;
    }
  } else {
    return (match && soundPack()[match[1]]) || el.src;
  }
};
const AC = window.AudioContext ? new AudioContext() : null;
const clips = new Map();
const clip = (url) => {
  if (!clips.has(url)) {
    clips.set(
      url,
      fetch(url)
        .then((res) => {
          if (!res.ok) {
            throw res.status;
          }
          return res.arrayBuffer();
        })
        .then((bytes) => AC.decodeAudioData(bytes)),
    );
  }
  return clips.get(url);
};
const htmlPlay = (src, fallback) => {
  const audio = new Audio(src);
  if (fallback) {
    audio.onerror = () => {
      new Audio(fallback).play().catch(() => {});
    };
  }
  audio.play().catch(() => {});
};
const play = (name) => {
  const src = sndSrc(SND[name]);
  const alt = src !== SND[name].src && /^freelife\//.test(src) ? SND[name].src : null;
  if (!AC) {
    return htmlPlay(src, alt);
  }
  if (!window.SETTINGS_UI || !!window.SETTINGS_UI.settings.sound) {
    if (AC.state === "suspended") {
      AC.resume();
    }
    clip(src).then(
      (buffer) => {
        const source = AC.createBufferSource();
        source.buffer = buffer;
        source.connect(AC.destination);
        source.start();
      },
      () => htmlPlay(alt || src),
    );
  }
};
const warmSounds = () => {
  for (const name in SND) {
    clip(sndSrc(SND[name])).catch(() => {});
  }
};
if (AC) {
  document.addEventListener(
    "pointerdown",
    () => {
      if (AC.state === "suspended") {
        AC.resume();
      }
      warmSounds();
    },
    true,
  );
  setTimeout(warmSounds, 1500);
}
document.getElementById("ageBtn").addEventListener("click", () => play("age"));
document.addEventListener(
  "click",
  (click) => {
    const backBtn = click.target.closest("#sBack");
    if (backBtn && backBtn.innerHTML.includes("M2 2l12 12")) {
      return play(document.querySelector(".phone").classList.contains("flui") ? "dismiss" : "menu");
    }
    if (backBtn || click.target.closest("#jmX, #propX, #toast button")) {
      play("dismiss");
    }
  },
  true,
);
SND.statUp = new Audio("freelife/sounds/stat-up.mp3");
SND.statDown = new Audio("freelife/sounds/stat-down.mp3");
{
  let lastStats = null;
  let lastAge = null;
  let quietUntil = 0;
  new MutationObserver(() => {
    const phone = document.querySelector(".phone");
    const stats = {
      ...state.stats,
    };
    const age = state.age;
    const prev = lastStats;
    const sameAge = age === lastAge;
    lastStats = stats;
    lastAge = age;
    if (
      !prev ||
      !sameAge ||
      state.dead ||
      !phone.classList.contains("flui") ||
      phone.classList.contains("y2018") ||
      performance.now() < quietUntil
    ) {
      return;
    }
    let gained = 0;
    let lost = 0;
    let changes = 0;
    for (const key in stats) {
      const diff = (stats[key] ?? 0) - (prev[key] ?? 0);
      if (diff) {
        changes++;
      }
      if (diff > 0) {
        gained += diff;
      } else {
        lost -= diff;
      }
    }
    if ((!!gained || !!lost) && (changes !== Object.keys(stats).length || !(gained + lost > 60))) {
      quietUntil = performance.now() + 300;
      play(gained >= lost ? "statUp" : "statDown");
    }
  }).observe(stats, {
    childList: true,
  });
}
SND.menu = new Audio("sounds/a16_sndMenuButton.wav");
SND.tattoo = new Audio("sounds/tattoo-buzz.wav");
SND.feedbackIn = new Audio("sounds/a16_sndFeedbackScenarioAppears.wav");
SND.feedbackOut = new Audio("sounds/a16_sndFeedbackScenarioDismissed.wav");
SND.scenario = new Audio("sounds/a16_sndScenarioAppears.wav");
for (const badge of document.querySelectorAll(".ev-wrap, .jm-wrap")) {
  const badgeIcon = badge.firstElementChild;
  const addBadgeClass = badge.classList.add.bind(badge.classList);
  badge.classList.add = (...classes) => {
    addBadgeClass(...classes);
    if (classes.includes("open")) {
      badgeIcon.style.animation = "none";
      badgeIcon.offsetWidth;
      badgeIcon.style.animation = "";
    }
  };
}
new MutationObserver(() => {
  const isOpen = evWrap.classList.contains("open");
  if (isOpen && !evWrap.dataset.wasOpen && ev.querySelector(".ev-surprise, #eduOk")) {
    play("scenario");
  }
  evWrap.dataset.wasOpen = isOpen ? "1" : "";
}).observe(evWrap, {
  attributes: true,
  attributeFilter: ["class"],
});
SND.achievement = new Audio("sounds/a16_sndAchievement.wav");
SND.damage = new Audio("sounds/a16_sndDamageMale.wav");
// =================================================================================================
// 19. ACHIEVEMENTS
// =================================================================================================
const ACH_KEY = "bitlifepp-ach";
const achAll = new Set(
  (() => {
    try {
      return JSON.parse(localStorage.getItem(ACH_KEY) || "[]");
    } catch {
      return [];
    }
  })(),
);
const saveAchAll = () => {
  try {
    localStorage.setItem(ACH_KEY, JSON.stringify([...achAll]));
  } catch {}
};
const achSeen = new Set(achAll);
const FIGHT_RX =
  /\bI (got into an? (bar |fist |club |street )?fight|picked a fight|fought|tried to fight|started an? (bar |fist )?fight|knocked out|attacked|punched|beat up|beat [^.!?]{1,40}? (up|in a fight)|won (a|the) fight|lost (a|the) fight)\b|\b(beat me up|punched me)\b/;
const NOT_FIGHT_RX =
  /food fight|snowball|pillow|tickle|water (balloon )?fight|family fight|thanksgiving|break up|broke up|walked away|stop fight|stay(ed)? out|watched|reported|told|lied|cleaned|hid |ducked|who attacked/i;
const isFight = (text) =>
  text.split(/(?<=[.!?])\s+/).some((word) => FIGHT_RX.test(word) && !NOT_FIGHT_RX.test(word));
const LOG_EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;
const stripLogEmoji = (root) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const strip = (node) => {
    if (LOG_EMOJI.test(node.nodeValue)) {
      LOG_EMOJI.lastIndex = 0;
      node.nodeValue = node.nodeValue
        .replace(LOG_EMOJI, "")
        .replace(/ {2,}/g, " ")
        .replace(/ ([.,!?])/g, "$1");
    }
    LOG_EMOJI.lastIndex = 0;
  };
  if (root.nodeType === 3) {
    return strip(root);
  }
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    strip(node);
  }
};
new MutationObserver((mutations) => {
  for (const record of mutations) {
    record.addedNodes.forEach(stripLogEmoji);
  }
}).observe(document.getElementById("log"), {
  childList: true,
  subtree: true,
});
new MutationObserver((mutations) => {
  if (!achSeen.has("Fight Club")) {
    for (const record of mutations) {
      for (const node of record.addedNodes) {
        const text = node.nodeType === 1 ? node.textContent : "";
        if (text && isFight(text)) {
          setTimeout(() => {
            if (!achSeen.has("Fight Club")) {
              showAchievement("Fight Club", "Get into a fight");
            }
          }, 600);
          return;
        }
      }
    }
  }
}).observe(document.getElementById("log"), {
  childList: true,
  subtree: true,
});
const achQueue = [];
function showAchievement(key, text) {
  achSeen.add(key);
  if (!achAll.has(key)) {
    achAll.add(key);
    saveAchAll();
    achQueue.push([key, text]);
    if (achQueue.length === 1) {
      showAchievementNow(key, text);
    }
  }
}
function achievementDone() {
  achQueue.shift();
  if (achQueue.length) {
    setTimeout(() => showAchievementNow(...achQueue[0]), 150);
  }
}
function showAchievementNow(title, text) {
  const achBox = document.getElementById("ach");
  achTitle.textContent = title;
  achText.textContent = text;
  achBox.classList.remove("leave", "show");
  achBox.offsetWidth;
  achBox.classList.add("show");
  SND.achievement.currentTime = 0;
  SND.achievement.play().catch(() =>
    document.addEventListener(
      "pointerdown",
      () => {
        if (achBox.classList.contains("show") && !achBox.classList.contains("leave")) {
          play("achievement");
        }
      },
      {
        once: true,
      },
    ),
  );
  clearTimeout(showAchievement.t);
  showAchievement.t = setTimeout(() => {
    achBox.classList.add("leave");
    setTimeout(achievementDone, 650);
  }, 5000);
}
(() => {
  let first = true;
  try {
    first = !!localStorage.getItem("bitlifepp-welcomed");
    localStorage.setItem("bitlifepp-welcomed", "1");
  } catch {}
  if (!first) {
    setTimeout(() => showAchievement("BITLIFE RECODED", "BitLife Recoded, enjoy and expect bugs!"), 400);
  }
})();
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead && !achSeen.has("We All Started Somewhere")) {
    setTimeout(() => showAchievement("We All Started Somewhere", "Age up for the first time"), 500);
  }
});
SND.flashlight = new Audio("sounds/a16_sndFlashlightOn.wav");
SND.reveal = new Audio("sounds/a16_sndRewardReveal.wav");
SND.pray = new Audio("sounds/a16_sndPray.wav");
prayBtn.addEventListener("click", () => play("pray"));
state.heirlooms = [];
// =================================================================================================
// 20. HEIRLOOMS
// =================================================================================================
const hlWrap = document.getElementById("hlWrap");
const hl = document.getElementById("hl");
const heirBtn = document.getElementById("heirBtn");
const HL_RARITY = ["common", "rare", "very rare", "super rare"];
const HL_BADGE = [null, "ui-tableHeirloomRare", "ui-tableHeirloomVeryRare", "ui-tableHeirloomSuperRare"];
const hlImg = (path) => `heirloom/${path.replace(/[^A-Za-z0-9-]/g, "").toLowerCase()}.png`;
const hlMoney = (amount) =>
  cur() +
  (amount >= 1000000000
    ? +(amount / 1000000000).toFixed(1) + "b"
    : amount >= 1000000
      ? +(amount / 1000000).toFixed(1) + "M"
      : amount >= 1000
        ? +(amount / 1000).toFixed(1) + "k"
        : amount);
function pickHeirloom() {
  const roll = Math.random() * 100;
  const tier = roll < 72 ? 0 : roll < 94 ? 1 : roll < 99 ? 2 : 3;
  const tierList = HEIRLOOMS.filter((item) => item[2] === tier);
  const weights = tierList.map((item) => 1 / Math.sqrt(item[3]));
  let target = Math.random() * weights.reduce((sum, weight) => sum + weight, 0);
  let index = 0;
  while ((target -= weights[index]) > 0 && index < tierList.length - 1) {
    index++;
  }
  const [heir, sprite, rarity, value] = tierList[index];
  return {
    name: heir,
    sprite: sprite,
    rarity: rarity,
    value: value,
  };
}
const HL_HEAD =
  '<div class="jm-x" id="hlX"><svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12" stroke="#e2401f" stroke-width="3" stroke-linecap="round"/></svg></div>\n    <div class="jm-tag">Heirloom</div>\n    <h4 style="justify-content:center"><img src="heirloom/ui-emoji-flashlight.png"><span>Find Heirloom</span></h4>';
const HL_SPOTS = [
  [55, 17.6],
  [64, 17.6],
  [60, 24.7],
  [71, 24.7],
  [88, 39.5],
  [88, 48],
  [88, 56.5],
  [37, 38.8],
  [51, 38.8],
  [19, 50.5],
  [9, 54.3],
  [10, 73.5],
  [44, 62],
  [70, 80],
  [87, 92],
  [30, 91],
  [58, 94],
  [68, 56],
  [36, 57],
  [24, 64],
];
function openHeirloom(after) {
  if (state.dead) {
    return;
  }
  const heirloom = pickHeirloom();
  const [spotX, spotY] = any(HL_SPOTS);
  hl.innerHTML = `${HL_HEAD}<div class="lead">Drag the flashlight around the attic to discover your next heirloom!</div>\n      <div class="hl-scene off" id="hlScene">\n        <img class="bg" src="heirloom/ui-heirloomScene.png">\n        <img class="item" src="${hlImg(heirloom.sprite)}" style="left:${spotX}%;top:${spotY}%">\n        <img class="ring" src="heirloom/ui-heirloomRing.png" style="left:50%;top:50%">\n        <div class="dark"></div>\n        <img class="frame" src="heirloom/ui-heirloomFrame.png">      </div>\n      <div class="hl-tray"><img class="hl-torch" id="hlTorch" src="heirloom/ui-heirloomFlashlight.png" draggable="false"></div>`;
  hlWrap.classList.add("open");
  play("scenario");
  const scene = hl.querySelector("#hlScene");
  const ring = scene.querySelector(".ring");
  let found = false;
  let timer = 0;
  let lastPoint = null;
  const setRing = (pointer) => {
    if (found || scene.classList.contains("off")) {
      return;
    }
    lastPoint = {
      clientX: pointer.clientX,
      clientY: pointer.clientY,
    };
    const rect = scene.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((pointer.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((pointer.clientY - rect.top) / rect.height) * 100));
    ring.style.left = xPct + "%";
    ring.style.top = yPct + "%";
    if (Math.hypot(xPct - spotX, yPct - (spotY - 6)) < 6) {
      timer ||= setTimeout(onFound, 500);
    } else {
      clearTimeout(timer);
      timer = 0;
    }
  };
  const onFound = () => {
    found = true;
    lit = false;
    clearTimeout(timer);
    scene.classList.add("found");
    chaChing();
    if (lastPoint) {
      torch.classList.remove("gone");
      torch.classList.add("drag", "fall");
      setTorch(lastPoint);
    }
    setTimeout(
      () => hlWrap.classList.contains("open") && hl.contains(scene) && showHeirloom(heirloom, after, scene),
      1650,
    );
  };
  const torch = hl.querySelector("#hlTorch");
  let lit = false;
  const setTorch = (pointer) => {
    torch.style.left = pointer.clientX + "px";
    torch.style.top = pointer.clientY + "px";
  };
  const onMove = (pointer) => {
    if (!found) {
      if (scene.classList.contains("off")) {
        setTorch(pointer);
        if (
          ((touch) => {
            const rect = scene.getBoundingClientRect();
            return (
              touch.clientX >= rect.left &&
              touch.clientX <= rect.right &&
              touch.clientY >= rect.top &&
              touch.clientY <= rect.bottom
            );
          })(pointer)
        ) {
          scene.classList.remove("off");
          torch.classList.add("gone");
          play("flashlight");
          setRing(pointer);
        }
      } else if (((touch) => touch.clientY > scene.getBoundingClientRect().bottom)(pointer)) {
        scene.classList.add("off");
        clearTimeout(timer);
        timer = 0;
        torch.classList.remove("gone");
        torch.classList.add("drag");
        play("flashlight");
        setTorch(pointer);
      } else {
        setRing(pointer);
      }
    }
  };
  const bindDrag = (el, ev) => {
    ev.preventDefault();
    lit = true;
    el.setPointerCapture(ev.pointerId);
  };
  const onRelease = () => {
    if (lit) {
      lit = false;
      torch.classList.remove("drag");
      torch.style.left = torch.style.top = "";
    }
  };
  const frame = torch.parentElement;
  frame.addEventListener("pointerdown", (pointer) => {
    if (!found && scene.classList.contains("off")) {
      bindDrag(frame, pointer);
      torch.classList.add("drag");
      setTorch(pointer);
    }
  });
  scene.addEventListener("pointerdown", (pointer) => {
    if (!found && !scene.classList.contains("off")) {
      bindDrag(scene, pointer);
      setRing(pointer);
    }
  });
  [frame, scene].forEach((el) => {
    el.addEventListener("pointermove", (pointer) => (lit ? onMove(pointer) : setRing(pointer)));
    el.addEventListener("pointerup", onRelease);
    el.addEventListener("pointercancel", onRelease);
  });
  hl.querySelector("#hlX").onclick = closeHeirloom;
}
function heirHistory(heirloom) {
  const year = state.birthYear + state.age;
  heirloom.found ??= year;
  if (heirloom.since == null) {
    heirloom.since =
      heirloom.found -
      rint(
        ...[
          [5, 60],
          [20, 110],
          [40, 160],
          [80, 300],
        ][heirloom.rarity],
      );
  }
  if (!heirloom.from) {
    const held = heirloom.found - heirloom.since;
    const great = chance(0.5);
    heirloom.from =
      held <= 40
        ? great
          ? "grandmother"
          : "grandfather"
        : held <= 70
          ? great
            ? "great-grandmother"
            : "great-grandfather"
          : held <= 100
            ? great
              ? "great-great-grandmother"
              : "great-great-grandfather"
            : "distant ancestors";
  }
  return heirloom;
}
const hlName = (heirloom) => heirloom.name[0].toUpperCase() + heirloom.name.slice(1);
const hlRound = (amount) => (amount >= 100 ? Math.round(amount / 10) * 10 : Math.max(1, Math.round(amount)));
function hlSold(heirloom, amount, where) {
  const index = state.heirlooms.indexOf(heirloom);
  if (index >= 0) {
    state.heirlooms.splice(index, 1);
  }
  state.money += amount;
  renderStats();
  chaChing();
  screen.classList.remove("open");
  say(`I sold my family's ${heirloom.name} ${where} for ${usd(amount)}.`);
  notice("Done deal", `You sold your family's ${heirloom.name} ${where} for ${usd(amount)}.`);
}
const hlTitle = (heirloom) =>
  heirloom.name.replace(/(^|\s)(\S)/g, (prefix, rest, head) => rest + head.toUpperCase());
const hlRemove = (heirloom) => {
  const index = state.heirlooms.indexOf(heirloom);
  if (index >= 0) {
    state.heirlooms.splice(index, 1);
  }
};
function openHeirloomScreen(heirloom) {
  heirHistory(heirloom);
  sTitle.textContent = "HEIRLOOM";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openAssets;
  const button = (icon, label, note, action) =>
    `<div class="row" data-ha="${action}"><img src="${icon}"><div class="t"><b>${label}</b><span>${note}</span></div>${DOTS}</div>`;
  sList.innerHTML = `<div class="row" data-ha="view"><img src="${hlImg(heirloom.sprite)}"><div class="t"><b>${hlTitle(heirloom)}</b><span>View your heirloom</span></div>${DOTS}</div><div class="sec">Activities</div>${button("cars/ui-sign-litter.png", "Discard", "Get rid of it", "discard")}${button("stat-emoji/face-halo.png", "Donate", "Donate it to charity", "donate")}${button("job-emoji/juggler.png", "Play", "Play with it", "play")}${button("cars/ui-hand-waving.png", "Sell", "Sell it", "sell")}`;
  sList.scrollTop = 0;
  const finish = (title, text, msg) => {
    if (msg) {
      say(msg);
    }
    screen.classList.remove("open");
    renderStats();
    notice(title, text);
  };
  sList.querySelectorAll("[data-ha]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const action = btn.dataset.ha;
        play("choice");
        if (action === "view") {
          return heirloomCard(heirloom);
        } else if (action === "sell") {
          return sellHeirloomCard(heirloom);
        } else if (action === "discard") {
          hlRemove(heirloom);
          return finish(
            "Discarded",
            `You threw out your family's ${heirloom.name}. Your ${heirloom.from} would be heartbroken.`,
            `I threw out my family's ${heirloom.name}.`,
          );
        } else if (action === "donate") {
          hlRemove(heirloom);
          state.stats.Happiness = clamp(state.stats.Happiness + rint(3, 8));
          return finish(
            "Donated",
            `You donated your family's ${heirloom.name} to charity. It was worth about ${usd(heirloom.value)}.`,
            `I donated my family's ${heirloom.name} to charity.`,
          );
        } else if (action === "play") {
          if (heirloom.played === state.age) {
            return finish("Play", `You already played with your ${heirloom.name} this year.`);
          } else {
            heirloom.played = state.age;
            state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6));
            return finish(
              "Play",
              `You played with your family's ${heirloom.name}. ${pickR(["You had a great time.", "It brought back old family memories.", "You wondered who else in the family played with it.", "It was more fun than you expected."])}`,
              `I played with my family's ${heirloom.name}.`,
            );
          }
        } else {
          return undefined;
        }
      }),
  );
  screen.classList.add("open");
}
function heirloomCard(heirloom) {
  heirHistory(heirloom);
  const years = state.birthYear + state.age - heirloom.since;
  const rarityInfo = HL_RARITY[heirloom.rarity];
  jCard({
    tag: "Heirloom",
    iconSrc: hlImg(heirloom.sprite),
    title: hlTitle(heirloom),
    close: true,
    lead: `This ${rarityInfo} heirloom has been in your family for ${years} year${years === 1 ? "" : "s"}. It was passed down from your ${heirloom.from}, and you found it in the attic in ${heirloom.found}.`,
    rows: [
      ["In the Family Since", heirloom.since],
      ["Years in the Family", years],
      ["Rarity", rarityInfo[0].toUpperCase() + rarityInfo.slice(1)],
      ["Estimated Value", usd(heirloom.value)],
    ],
  });
}
function sellHeirloomCard(heirloom) {
  jCard({
    tag: "Heirloom",
    iconSrc: hlImg(heirloom.sprite),
    title: hlTitle(heirloom),
    close: true,
    lead: `Try to sell your family's ${heirloom.name} today!`,
    rows: [
      ["In the Family Since", heirloom.since],
      ["Estimated Value", usd(heirloom.value)],
    ],
    choices: [
      [
        "Sell it to a pawn shop",
        () => hlSold(heirloom, hlRound(heirloom.value * (0.3 + Math.random() * 0.3)), "to a pawn shop"),
      ],
      ["Put it up for auction", () => setTimeout(() => auctionHeirloom(heirloom), 50)],
    ],
  });
}
function auctionHeirloom(heirloom) {
  const factors = [
    ...new Set([0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.5].map((factor) => hlRound(heirloom.value * factor))),
  ];
  const base = factors[Math.min(3, factors.length - 1)];
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n      <div class="jm-tag" style="margin-top:12px">Heirloom</div>\n      <h4><img src="${hlImg(heirloom.sprite)}" alt=""><span>${hlName(heirloom)}</span></h4>\n      <div class="lead">Put your family's ${heirloom.name} up for auction!</div>\n      <table class="jc"><tbody><tr><td><b>In the Family Since:</b> ${heirloom.since}</td></tr><tr><td><b>Estimated Value:</b> ${usd(heirloom.value)}</td></tr></tbody></table>\n      <label class="hr-lab">Pick your starting price:</label>\n      <div class="hr-sel"><select id="hlList">${factors.map((mult) => `<option value="${mult}"${mult === base ? " selected" : ""}>${usd(mult)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="hlGo">Auction it off</button></div>`;
  ev.style.overflow = "visible";
  const dismiss = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = dismiss;
  document.getElementById("hlGo").onclick = () => {
    const factor = +document.getElementById("hlList").value;
    const ratio = factor / heirloom.value;
    const buyer = pickR([
      "an antiques dealer",
      "a wealthy collector",
      "a museum curator",
      "a TV antiques appraiser",
      "a history buff",
      "a celebrity memorabilia hunter",
    ]);
    dismiss();
    screen.classList.remove("open");
    say(`I put my family's ${heirloom.name} up for auction at ${usd(factor)}.`);
    if (!chance(Math.max(0.08, Math.min(0.95, 1.45 - ratio)))) {
      return notice(
        "No bids",
        `Nobody bid on your ${heirloom.name}${ratio > 1.15 ? `. ${usd(factor)} might be too much` : ""}.`,
      );
    }
    if (chance(0.3 / Math.max(0.6, ratio))) {
      return hlSold(heirloom, factor, `at auction to ${buyer}`);
    }
    const sale = hlRound(factor * (0.7 + Math.random() * 0.2));
    jCard({
      tag: "Heirloom",
      iconSrc: hlImg(heirloom.sprite),
      title: "Offer",
      surprise: true,
      lead: `${buyer[0].toUpperCase() + buyer.slice(1)} has offered you ${usd(sale)} for your ${heirloom.name}.<br><br>What will you do?`,
      rows: [
        ["Offer", usd(sale)],
        ["Starting Price", usd(factor)],
      ],
      choices: [
        ["Take the offer", () => hlSold(heirloom, sale, `at auction to ${buyer}`)],
        [
          `Insist on ${usd(factor)}`,
          () => {
            if (chance(Math.max(0.15, 0.65 - (ratio - 1) * 1.2))) {
              return hlSold(heirloom, factor, `at auction to ${buyer}`);
            }
            say(`I insisted on ${usd(factor)} for my ${heirloom.name}, but the buyer backed out.`);
            return notice("No deal", `You insisted on ${usd(factor)}, but ${buyer} backed out.`);
          },
        ],
        ["Never mind, keep it in the family", () => say(`I decided to keep my family's ${heirloom.name}.`)],
      ],
    });
  };
  evWrap.classList.add("open");
}
function showHeirloom(heirloom, after, scene) {
  state.heirlooms.push(heirHistory(heirloom));
  const article = /^[aeiou]/i.test(heirloom.name) ? "an" : "a";
  log.lastElementChild.insertAdjacentHTML(
    "beforeend",
    `<p>I found ${heirloom.name[0] === heirloom.name[0].toUpperCase() ? "the " + heirloom.name : article + " " + heirloom.name} in the attic!</p>`,
  );
  log.scrollTop = log.scrollHeight;
  const fromRect = scene && scene.querySelector(".item").getBoundingClientRect();
  hl.innerHTML = `${HL_HEAD}<div class="lead">Drag the flashlight around the attic to discover your next heirloom!</div>\n      <div class="hl-stage"><div class="hl-res">\n        <div class="panel"><div class="txt"><b>${heirloom.name[0].toUpperCase() + heirloom.name.slice(1)}</b>\n          <p>The average value for this ${HL_RARITY[heirloom.rarity]} item is ${hlMoney(heirloom.value)}.</p></div></div>\n        <img class="burst" src="heirloom/ui-heirloomResultsBurst.png">\n        <img class="item" src="${hlImg(heirloom.sprite)}">\n        ${HL_BADGE[heirloom.rarity] ? `<img class="badge grow" src="heirloom/${HL_BADGE[heirloom.rarity]}.png">` : ""}\n      </div>\n      <div class="hl-btnrow"><button class="jm-apply hl-more" id="hlMore"><img src="heirloom/ui-video.png"><span>Get another heirloom now!</span></button></div></div>`;
  if (scene) {
    hl.querySelector(".hl-stage").append(scene);
    scene.classList.add("shrink");
    scene.querySelector(".bg").addEventListener("animationend", () => scene.remove(), {
      once: true,
    });
    const result = hl.querySelector(".hl-res .item");
    const toRect = result.getBoundingClientRect();
    const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
    const dy = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
    result.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${fromRect.width / toRect.width})`;
    result.offsetWidth;
    result.classList.add("fly");
    result.style.transform = "";
    setTimeout(() => play("reveal"), 290);
  }
  hl.querySelector("#hlX").onclick = closeHeirloom;
  hl.querySelector("#hlMore").onclick = () => {
    play("choice");
    openHeirloom(true);
  };
}
// =================================================================================================
// 21. MOD SETTINGS AND HEIRLOOM COOLDOWN
// =================================================================================================
const MODS_KEY = "bitlifepp-mods";
const GITHUB_URL = "https://github.com/";
const mods = Object.assign(
  {
    keepHeirloom: false,
    expandedJobs: true,
    modHair: false,
    hairPack: true,
    gangTats: true,
    pardinosTats: true,
    bloodelTats: true,
    modSkin: false,
    allAccessories: false,
    extFamily: true,
    familyTree: true,
    lateAncestors: true,
    famousLife: true,
    birthTraits: true,
    allThemes: false,
    painting: false,
    showYear: false,
    showMoney: true,
    unlimitedGive: false,
    exoticMarket: false,
    infiniteLovers: false,
    crimeArson: false,
    crimeKidnap: false,
    crimeVandal: false,
    crimeDrugs: false,
    infiniteGTA: false,
    militaryExpanded: true,
    battleScars: true,
    warReunion: true,
    showMedals: true,
    alwaysWinCourt: false,
    neverCaught: false,
    accurateCars: false,
    extendedCars: false,
    goldenNeko: false,
    noMentalHealth: false,
    modLoader: true,
  },
  (() => {
    try {
      return JSON.parse(localStorage.getItem(MODS_KEY)) || {};
    } catch {
      return {};
    }
  })(),
);
if (btShow) {
  mods.birthTraits = true;
}
try {
  if (!localStorage.getItem("bitlifepp-expjobs-default")) {
    mods.expandedJobs = true;
    localStorage.setItem("bitlifepp-expjobs-default", "1");
    localStorage.setItem(MODS_KEY, JSON.stringify(mods));
  }
} catch {}
if (PICK && Array.isArray(PICK.lookMods)) {
  for (const key of PICK.lookMods) {
    if (key in mods) {
      mods[key] = true;
    }
  }
}
const lockMods = () => {
  window.BL_MODS?.reapply?.();
};
lockMods();
btShow = !!mods.birthTraits;
const saveMods = () => {
  try {
    localStorage.setItem(MODS_KEY, JSON.stringify(mods));
  } catch {}
  document.querySelector(".phone").classList.toggle("show-year", !!mods.showYear);
};
try {
  if (
    !JSON.parse(localStorage.getItem("bitlifepp-settings") || "{}").bitlifeMode &&
    !localStorage.getItem("bitlifepp-showyear-default")
  ) {
    mods.showYear = true;
    localStorage.setItem("bitlifepp-showyear-default", "1");
    saveMods();
  }
} catch {}
document.querySelector(".phone").classList.toggle("show-year", !!mods.showYear);
window.MOD_FLAGS = {
  get: (name) => !!mods[name],
  set(names, on) {
    for (const mod of names) {
      mods[mod] = !!on;
      if (!on && mod === "modHair") {
        Object.assign(state.mod, {
          style: null,
          xHair: null,
          effect: "none",
          color: null,
        });
      }
    }
    if (names.includes("allThemes")) {
      try {
        applyTheme(liveTheme());
      } catch {}
    }
    try {
      renderAvatar();
    } catch {}
  },
};
const HL_COOKIE = "bitlifepp_heirloom_next";
const HL_COOLDOWN = 86400000;
const heirNext = () =>
  +((document.cookie.match(new RegExp("(?:^|; )" + HL_COOKIE + "=(\\d+)")) || [])[1] || 0);
function heirReady() {
  return mods.keepHeirloom || Date.now() >= heirNext();
}
function syncHeirBtn() {
  if (!state.prayOffer) {
    heirBtn.classList.toggle("hide", !heirReady());
  }
}
function closeHeirloom() {
  play("dismiss");
  hlWrap.classList.remove("open");
  if (!mods.keepHeirloom) {
    const until = Date.now() + HL_COOLDOWN;
    document.cookie = `${HL_COOKIE}=${until}; expires=${new Date(until).toUTCString()}; path=/; SameSite=Lax`;
    heirBtn.classList.add("hide");
  }
}
