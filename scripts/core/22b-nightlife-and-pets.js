      // Nightlife (clubs, drinks, drugs, rehab) and pets. All relationship, love and marriage code is in 06-relationships-and-love.js.
      const CLUB_NAMES = [
          "Acoustic",
          "Black Rock Lounge",
          "The Diversity",
          "Club Neon",
          "Velvet Room",
          "Pulse",
          "The Warehouse",
          "Echo",
          "Skyline",
          "Bassment",
          "Glow",
          "Club Vortex",
          "Afterlife",
          "Sapphire",
        ],
        CLUB_NIGHTS = [
          () => `You drank ${rint(3, 9)} shots of tequila and danced on a table.`,
          () => `You drank ${rint(4, 12)} beers and lost your voice singing along.`,
          () => `You downed ${rint(3, 7)} vodka sodas and made a dozen new best friends.`,
          () => "You split a bottle of champagne at the bar and stayed until closing.",
          () => "A stranger handed you a pill of ecstasy and you danced all night.",
          () => "Someone in the bathroom offered you cocaine and you took a bump.",
          () => "You took some molly with a group you met on the dance floor.",
          () => "You smoked a joint out back with the bouncer.",
          () => "You ate a few magic mushrooms and the lights started talking to you.",
          () => "You mixed Jägerbombs all night and barely remember getting home.",
        ];
      function openNightlife() {
        if (state.age < 18) return notice("Too Young", "You must be at least 18 to go clubbing.", null, !0);
        jCard({
          tag: "Leisure",
          iconSrc: "night/club.png",
          title: "Clubbing",
          lead: "Which local nightclub will you go to?",
          close: !0,
          choices: (state.clubList ||= [...CLUB_NAMES]
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .sort()).map((e) => [e, () => goClub(e)]),
        });
      }
      function goClub(e) {
        screen.classList.remove("open"),
          state.clubAge !== state.age && ((state.clubAge = state.age), (state.clubNights = 0)),
          state.clubNights++;
        const t = rint(2, 100);
        fx({ Happiness: Math.round((t - 40) / 10), Health: -rint(0, 2) }, ""),
          say(`I went clubbing at ${e}.`);
        notice(
          any(["Cheers!", "Party animal", "Turn up"]),
          `You went clubbing at ${e}.`,
          () => {
            if (state.clubNights <= 4 && chance(0.5)) {
              const t = makeLover({
                g: crushGender() || (chance(0.5) ? "m" : "f"),
                ages: [18, Math.max(25, state.age + 6)],
              });
              return setTimeout(() => hookupCard(t, e), 120);
            }
            return chance(0.25)
              ? setTimeout(clubArgument, 120)
              : chance(0.85)
                ? setTimeout(() => viceCard(), 120)
                : void 0;
          },
          !0,
          `<div class="ev-bars nb"><b>Enjoyment</b><i><u style="width:${t}%;background:${barCol(t)}"></u></i></div>`,
        );
      }
      const DRINKS = [
          ["Gin and Tonic", "drink1"],
          ["Vodka Soda", "drink2"],
          ["Scotch", "drink3"],
          ["Sake", "drink4"],
          ["Old Fashioned", "drink5"],
          ["Red Wine", "drink6"],
          ["Cognac", "drink7"],
          ["Beer", "drink8"],
          ["Whiskey", "drink9"],
          ["Bourbon", "drink10"],
          ["Brandy", "drink11"],
          ["Mimosa", "drink12"],
          ["Blue Lagoon", "drink13"],
          ["Lager", "drink14"],
          ["Negroni", "drink15"],
          ["Margarita", "drink16"],
          ["Irish Coffee", "drink17"],
          ["Vodka Tonic", "drink18"],
          ["Rum and Coke", "drink19"],
          ["Martini", "drink20"],
          ["Sangria", "drink21"],
          ["Mojito", "drink22"],
          ["Gimlet", "drink23"],
          ["Jägerbomb", "drink24"],
          ["Whiskey Smash", "drink25"],
          ["Moscow Mule", "drink26"],
          ["Cosmopolitan", "drink27"],
          ["Manhattan", "drink28"],
          ["Piña Colada", "drink29"],
          ["Bloody Mary", "drink30"],
          ["Appletini", "drink31"],
          ["Limoncello", "drink32"],
          ["Tequila Sunrise", "drink33"],
          ["Mai Tai", "drink34"],
          ["Aperol Spritz", "drink35"],
          ["Strawberry Daiquiri", "drink36"],
          ["Sea Breeze", "drink37"],
          ["Hurricane", "drink38"],
          ["White Russian", "drink39"],
          ["Long Island Iced Tea", "drink"],
        ],
        DRUGS = [
          ["Weed", "vice/weed", "marijuana", [1, 4], 0],
          ["Ecstasy", "night/pill", "ecstasy", [4, 10], 0.02],
          ["Molly", "night/pill", "ecstasy", [4, 10], 0.02],
          ["Fentanyl", "night/syringe", "fentanyl", [12, 25], 0.18],
          ["Heroin", "night/syringe", "heroin", [10, 20], 0.1],
          ["Meth", "night/syringe", "meth", [8, 18], 0.05],
          ["Magic Mushrooms", "night/mushroom", "mushrooms", [2, 6], 0.005],
          ["Xanax", "night/pill", "Xanax", [3, 9], 0.04],
          ["Oxy", "night/pill", "painkillers", [6, 14], 0.06],
          ["Pills", "night/pill", "pills", [4, 10], 0.04],
          ["Sleeping Pills", "night/pill", "sleeping pills", [3, 8], 0.03],
          ["Cigarette", "vice/cigarette", "nicotine", [1, 3], 0],
        ],
        DRINK_SCENES = [
          [
            "Some ballers invite you to drink some {d}s while you are at the club.",
            "Are you feeling it?",
            "Let's ball!",
            "I'm no baller",
          ],
          [
            "While relaxing at a private table in the club, someone randomly orders your group a round of {d}s.",
            "Will you drink it?",
            "Bottoms up!",
            "Seems shady",
          ],
          [
            "A cocktail waitress at the club is pouring shots of {d} using a funnel.",
            "Will you take a funnel shot?",
            "Pour it down!",
            "That's too crazy for me",
          ],
          [
            "While watching a wet T-shirt contest at the nightclub, your friend brings you a {d}.",
            "Will you drink it?",
            "Don't mind if I do",
            "I'm busy",
          ],
          [
            "The DJ shouts out your name and sends a {d} over to you.",
            "Will you drink it?",
            "Cheers to that!",
            "Pass",
          ],
          [
            "A stranger at the bar bets you can't finish a {d} in one gulp.",
            "Will you take the bet?",
            "Watch me",
            "I'm good",
          ],
        ],
        DRUG_SCENES = [
          [
            "While at the club, the bouncer offers you {d}.",
            "What will you do?",
            "Sure thing beefy",
            "No way buffy",
          ],
          ["Someone in the bathroom line offers you some {d}.", "What will you do?", "I'm in", "Hard pass"],
          [
            "A guy in sunglasses on the dancefloor slips you some {d}.",
            "Will you take it?",
            "Why not",
            "Absolutely not",
          ],
          [
            "Your friend pulls you aside and says they scored some {d}.",
            "Will you try it?",
            "Let's do it",
            "I'll sit this one out",
          ],
        ],
        DRINK_SCENES_OUT = [
          [
            "While at an airport bar, a good looking bartender offers you a {d}.",
            "Will you take it?",
            "I'll sip on that!",
            "Just a water please",
          ],
          [
            "Your neighbor invites you over for a {d} on their porch.",
            "Will you have one?",
            "Pour me one",
            "I'll pass",
          ],
          [
            "At a wedding reception, one of the groomsmen hands you a {d}.",
            "Will you drink it?",
            "Cheers to the couple!",
            "Not tonight",
          ],
          [
            "A coworker pours you a {d} at the office holiday party.",
            "Will you drink it?",
            "Bottoms up!",
            "I'm driving",
          ],
          [
            "On a long flight, the flight attendant offers you a complimentary {d}.",
            "Will you take it?",
            "Don't mind if I do",
            "Just pretzels, thanks",
          ],
        ],
        DRUG_SCENES_OUT = [
          [
            "At a music festival, a stranger in a flower crown offers you some {d}.",
            "What will you do?",
            "Peace and love!",
            "No thanks",
          ],
          [
            "Your cousin pulls you aside at a family barbecue and offers you some {d}.",
            "Will you take it?",
            "Why not",
            "Grandma's watching",
          ],
          [
            "A guy at the bus stop offers to sell you some {d} for cheap.",
            "Will you take it?",
            "I'll take it",
            "Keep walking",
          ],
        ],
        addictions = () => (state.addictions ||= []),
        DRUG_FROM = {
          Weed: 1920,
          Ecstasy: 1985,
          Molly: 1990,
          Fentanyl: 2013,
          Heroin: 1898,
          Meth: 1950,
          "Magic Mushrooms": 1957,
          Xanax: 1981,
          Oxy: 1996,
          Pills: 1955,
          "Sleeping Pills": 1950,
          Cigarette: 1880,
        },
        OLD_DRUGS = [
          ["Laudanum", "vice/sizzurp", "laudanum", [3, 8], 0.02, 1800, 1930],
          ["Opium", "night/pill", "opium", [4, 10], 0.03, 1800, 1925],
          ["Morphine", "night/syringe", "morphine", [6, 14], 0.05, 1855, 1960],
          ["Cocaine", "night/pill", "cocaine", [5, 12], 0.04, 1860, 9999],
          ["Hashish", "vice/weed", "hashish", [1, 4], 0, 1800, 1930],
          ["Chloral Hydrate", "night/pill", "chloral", [3, 8], 0.04, 1869, 1950],
          ["Ether", "vice/sizzurp", "ether", [2, 6], 0.01, 1842, 1920],
          ["Snuff", "vice/cigarette", "nicotine", [1, 2], 0, 1800, 1910],
        ],
        OLD_DRINKS = [
          ["Ale", "drink8"],
          ["Whiskey", "drink9"],
          ["Rum", "drink19"],
          ["Gin", "drink1"],
          ["Brandy", "drink11"],
          ["Port Wine", "drink6"],
          ["Bourbon", "drink10"],
          ["Scotch", "drink3"],
          ["Cognac", "drink7"],
          ["Lager", "drink14"],
          ["Hard Cider", "drink8"],
          ["Moonshine", "drink9"],
        ],
        OLD_DRUG_SCENES = [
          [
            "A traveling medicine man swears his bottle of {d} cures whatever ails you.",
            "Will you try it?",
            "Hand it over",
            "No thank you",
          ],
          [
            "In a smoky den down by the docks, a man offers you some {d}.",
            "What will you do?",
            "Just this once",
            "Walk out",
          ],
          [
            "The apothecary slips you some {d} to calm your nerves.",
            "Will you take it?",
            "For my nerves",
            "I'll manage",
          ],
          [
            "A sailor at the tavern offers you some {d} he brought back from abroad.",
            "Will you try it?",
            "Why not",
            "Not for me",
          ],
        ],
        OLD_DRINK_SCENES = [
          ["A cowhand at the saloon buys you a {d}.", "Will you drink it?", "Much obliged", "I'll pass"],
          [
            "At a barn dance, your neighbor passes you a jug of {d}.",
            "Will you take a swig?",
            "Bottoms up",
            "Not tonight",
          ],
          [
            "At a wedding feast, the bride's father pours you a {d}.",
            "Will you drink it?",
            "To the happy couple!",
            "Just water",
          ],
          [
            "A stranger at the tavern bets you can't down a {d} in one go.",
            "Will you take the bet?",
            "Watch me",
            "I'm no fool",
          ],
        ],
        viceYear = () => state.birthYear + state.age,
        drugPool = () => {
          const e = viceYear();
          return [
            ...DRUGS.filter((t) => e >= (DRUG_FROM[t[0]] || 0)),
            ...OLD_DRUGS.filter((t) => e >= t[5] && e < t[6]),
          ];
        },
        isBooze = (e) => /^(ale|wine|whiskey|rum|gin|brandy|cider|beer|mead|port|sherry|moonshine)/.test(e);
      function drankAlcohol(e = 1) {
        (state.booze && state.booze.age === state.age
          ? state.booze
          : (state.booze = { age: state.age, n: 0, streak: (state.booze || {}).streak || 0 })
        ).n += e;
      }
      function viceCard(e) {
        const t = isOldEra(),
          a = drugPool(),
          o = a.length > 0 && chance(0.4),
          [n, s, r, i, l] = o
            ? any(a)
            : [(c = any(t ? OLD_DRINKS : DRINKS))[0], c[1], "alcohol", [1, 5], 0.006];
        var c;
        const d = o && !t && viceYear() >= 1990 && chance(0.12),
          u = d ? "Cough Syrup" : n,
          h = d ? "sizzurp" : n.toLowerCase().replace("lsd", "LSD"),
          [p, m, f, g] = any(
            t
              ? o
                ? OLD_DRUG_SCENES
                : OLD_DRINK_SCENES
              : o || d
                ? e
                  ? DRUG_SCENES_OUT
                  : DRUG_SCENES
                : e
                  ? DRINK_SCENES_OUT
                  : DRINK_SCENES,
          ),
          y = e || t ? "" : " at the club";
        jCard({
          tag: "Vice",
          iconSrc: d ? "vice/sizzurp.png" : o ? `${s}.png` : `vice/${s}.png`,
          title: u,
          lead: `${p.replace("{d}", h)}<br><br>${m}`,
          surprise: !0,
          choices: [
            [
              f,
              () => {
                if (
                  (fx({ Health: -rint(...(d ? [3, 8] : i)), Happiness: +rint(2, 8) }, ""),
                  say(`I ${o || d ? "took" : "drank"} ${o && !d ? "some " : "a "}${h}${y}.`),
                  chance(d ? 0.03 : l))
                )
                  return (
                    say(`I overdosed on ${h}.`),
                    notice("Overdose", `You overdosed on ${h}.`, () => die(`an overdose of ${h}`), !0)
                  );
                o || d || drankAlcohol();
                const e = d ? "cough syrup" : r,
                  t = !addictions().includes(e) && chance("alcohol" === r ? 0.03 : 0.3);
                notice(
                  any(["Cheers!", "Party animal", "Lit"]),
                  `You ${o || d ? "took" : "drank"} ${o && !d ? "some " : "a "}${h}.`,
                  t
                    ? () => {
                        addictions().push(e),
                          say(`I became addicted to ${e}.`),
                          queuePopup(() =>
                            illnessCard(
                              "vice/brain.png",
                              e[0].toUpperCase() + e.slice(1),
                              `You are now addicted to ${e}.`,
                              "Addiction",
                            ),
                          );
                      }
                    : null,
                  !0,
                );
              },
            ],
            [
              g,
              () => {
                say(`I turned down ${o && !d ? "some " : "a "}${h}${y}.`);
              },
            ],
          ],
        });
      }
      document.getElementById("ageBtn").addEventListener("click", () => {
        if (state.dead || !state.booze) return;
        const e = state.booze,
          t = e.age === state.age - 1 ? e.n : 0;
        if (
          (t > 0 &&
            (mindBump(-Math.min(3, Math.ceil(t / 3)), Math.min(6, 1 + Math.floor(t / 2))),
            t >= 3 &&
              chance(0.4) &&
              say(
                pickR([
                  "Drinking took the edge off my worries this year.",
                  "A few drinks helped me forget my troubles this year.",
                  "The bottle kept my nerves steady this year.",
                ]),
              )),
          (e.streak = t >= 3 ? (e.streak || 0) + 1 : Math.max(0, (e.streak || 0) - 1)),
          t >= 3 && !addictions().includes("alcohol"))
        ) {
          const a = state.risk && state.risk.addiction ? 1 + state.risk.addiction : 1;
          chance(Math.min(0.65, (0.04 * (t - 2) + 0.08 * e.streak) * a)) &&
            (addictions().push("alcohol"),
            say("I became addicted to alcohol from drinking so heavily, year after year."),
            queuePopup(() =>
              illnessCard(
                "vice/brain.png",
                "Alcohol",
                "Years of heavy drinking have caught up with you. You are now addicted to alcohol.",
                "Addiction",
              ),
            ));
        }
        state.booze = { age: state.age, n: 0, streak: e.streak };
      });
      const REHAB = [
        ["State-funded program", 0, 0.3, "a state-funded rehab program"],
        ["Outpatient clinic", [2e3, 6e3], 0.5, "an outpatient clinic"],
        ["Residential rehab", [15e3, 3e4], 0.72, "a residential rehab center"],
        ["Luxury rehab resort", [6e4, 12e4], 0.9, "a luxury rehab resort"],
      ];
      function openRehab() {
        if (window.DRUG_USE) return DRUG_USE.openRehab();
        const e = addictions();
        if (!e.length) return notice("Rehab", "You aren't addicted to anything right now.", null, !0);
        const t = REHAB.map(([, e]) =>
          e
            ? "1800s" === state.era
              ? ep(rint(...e))
              : 100 * Math.round((rint(...e) * (PRICE_LVL[state.country] || 1)) / 100)
            : 0,
        );
        ev.classList.remove("death18"),
          (ev.innerHTML = `<div class="jcw"><div class="jm-x" id="rhX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Rehab</div>\n      <h4><img src="vice/brain.png" alt=""><span>Rehab</span></h4>\n      <div class="lead">Get help beating one of your addictions. Better programs cost more but work more often.</div>\n      <label class="hr-lab">Pick your addiction:</label><div class="hr-sel"><select id="rhAdd">${e.map((e, t) => `<option value="${t}">${capFirst(e)}</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your program:</label><div class="hr-sel"><select id="rhProg">${REHAB.map(([e], a) => `<option value="${a}">${e} (${t[a] ? usd(t[a]) : "Free"})</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="rhGo">Check in</button></div>`),
          (ev.style.overflow = "visible");
        const a = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("rhX").onclick = a),
          (document.getElementById("rhGo").onclick = () => {
            const o = e[+document.getElementById("rhAdd").value],
              n = +document.getElementById("rhProg").value,
              [, , s, r] = REHAB[n],
              i = t[n];
            return state.money < i
              ? notice("Flat broke", `You can't afford ${r}.`, null, !1, brokeRows(i))
              : (a(),
                screen.classList.remove("open"),
                i && ((state.money -= i), chaChing()),
                chance(Math.min(0.95, s + state.stats.Smarts / 1e3))
                  ? (e.splice(e.indexOf(o), 1),
                    say(
                      fx(
                        { Health: +rint(4, 10), Happiness: +rint(6, 12) },
                        `I completed ${r} and beat my ${o} addiction!`,
                      ),
                    ),
                    notice("Clean", `You completed ${r} and beat your ${o} addiction!`, null, !0))
                  : (say(
                      fx({ Happiness: -rint(1, 4) }, `I went to ${r} for my ${o} addiction, but I relapsed.`),
                    ),
                    void notice(
                      "Relapse",
                      `You went to ${r} for your ${o} addiction, but you relapsed.<br><br>Don't give up. You can try again.`,
                      null,
                      !0,
                    )));
          }),
          evWrap.classList.add("open");
      }
      document.getElementById("ageBtn").addEventListener("click", () => {
        if (state.dead || !addictions().length) return;
        let e = 0,
          t = 0;
        for (const a of addictions()) (e += rint(1, 4)), (t += rint(0, 3));
        (state.stats.Health = clamp(state.stats.Health - Math.min(e, 7))),
          (state.stats.Happiness = clamp(state.stats.Happiness - Math.min(t, 5)));
        const a = addictions().find(() => chance(0.04));
        a && (addictions().splice(addictions().indexOf(a), 1), say(`I managed to quit ${a} on my own.`)),
          renderStats();
        const o = addictions().find((e) =>
          ["fentanyl", "heroin", "meth", "cocaine", "painkillers"].includes(e),
        );
        o && chance(0.04) && (say(`I overdosed on ${o}.`), setTimeout(() => die(`an overdose of ${o}`), 500));
      });
      const CLUB_FIGHT_MOVES = [
        "Roundhouse Kick",
        "Uppercut",
        "Punch",
        "Slap",
        "Headbutt",
        "Elbow Strike",
        "Body Slam",
        "Haymaker",
        "Karate Chop",
        "Knee Strike",
      ];
      function clubArgument() {
        const e = chance(0.75) ? "m" : "f",
          t = "f" === e ? "her" : "him",
          a = "f" === e ? "She" : "He",
          o = "f" === e ? "Her" : "His";
        jCard({
          tag: "Conflict",
          iconSrc: "emoji/1f92c.png",
          title: "Argument",
          surprise: !0,
          lead: `Someone on the dancefloor started arguing with you because you bumped into ${t}.`,
          choices: [
            [
              `Walk away from ${t}`,
              () => {
                say("I walked away from an argument at the club.");
              },
            ],
            [
              `Attack ${t}`,
              () =>
                setTimeout(() => {
                  ev.classList.remove("death18"),
                    (ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Conflict</div><h4><img src="kid/fist.png" alt=""><span>Attack</span></h4>\n            <div class="lead">How will you attack ${t}?</div>\n            <label class="hr-lab">Pick your move:</label><div class="hr-sel"><select id="cfMove">${CLUB_FIGHT_MOVES.map((e) => `<option>${e}</option>`).join("")}</select></div>\n            <label class="hr-lab">Pick your target:</label><div class="hr-sel"><select id="cfTarget">${ATTACK_TARGETS.map((e) => `<option value="${e}">${o} ${e}</option>`).join("")}</select></div>\n            <button class="jm-apply ev-btn" id="cfGo">Attack ${t}</button></div>`),
                    evWrap.classList.add("open"),
                    (document.getElementById("cfGo").onclick = () => {
                      const t = document.getElementById("cfMove").value.toLowerCase(),
                        o = document.getElementById("cfTarget").value,
                        n = rint(20, 100);
                      evWrap.classList.remove("open"),
                        say("I attacked someone who argued with me at the club."),
                        notice(
                          "Take that",
                          `You delivered a${/^[aeiou]/.test(t) ? "n" : ""} ${t} to ${"f" === e ? "her" : "his"} ${o}!`,
                          () => {
                            chance(0.4) &&
                              (say(`${a} called the cops on me.`),
                              notice(
                                "What a snitch",
                                `${a} called the cops on you!`,
                                () => arrest("assault"),
                                !0,
                              ));
                          },
                          !0,
                          `<div class="ev-bars nb"><b>Damage</b><i><u style="width:${n}%;background:#b3261e"></u></i></div>`,
                        );
                    });
                }, 80),
            ],
            [
              `Argue back to ${t}`,
              () => {
                if (chance(0.3))
                  return (
                    hurt(),
                    fx({ Health: -rint(4, 10) }, ""),
                    say(`I argued with someone at the club and ${"f" === e ? "she" : "he"} punched me.`),
                    notice(
                      "Ouch!",
                      `You argued back and ${"f" === e ? "she" : "he"} punched you in the face!`,
                      null,
                      !0,
                    )
                  );
                say("I argued with someone at the club."),
                  notice(
                    "Heated",
                    "You and the stranger shouted at each other until the bouncer split you up.",
                    null,
                    !0,
                  );
              },
            ],
          ],
        });
      }
      const hit = (e) => {
        const t = (window.LifeEvents && LifeEvents.HAPPY_HIT[e]) || 10;
        return Math.max(1, Math.round(t * (0.8 + 0.2 * Math.random())));
      };
      state.pets = [];
      const PET_NAMES = [
          "Ryleigh",
          "Panther",
          "Zelda",
          "Moneypenny",
          "Dot",
          "Giovanni",
          "Fender",
          "Amaya",
          "Sheila",
          "Odin",
          "Slim",
          "Juju",
          "Christian",
          "Speck",
          "Oro",
          "Federico",
          "Monte",
          "Felix",
          "Biscuit",
          "Luna",
          "Max",
          "Bella",
          "Charlie",
          "Coco",
          "Rocky",
          "Daisy",
          "Milo",
          "Nala",
          "Simba",
          "Oreo",
          "Pepper",
          "Ziggy",
          "Bruno",
          "Mochi",
          "Peanut",
          "Shadow",
          "Ginger",
          "Buster",
          "Rosie",
          "Loki",
          "Tank",
          "Pickles",
          "Waffles",
          "Noodle",
          "Gizmo",
          "Pumpkin",
          "Snickers",
          "Duke",
          "Sasha",
          "Ace",
          "Bandit",
          "Cleo",
          "Kiwi",
          "Sunny",
          "Pip",
          "Hazel",
          "Rex",
          "Zeus",
          "Apollo",
          "Mittens",
          "Smokey",
          "Toffee",
          "Bubbles",
          "Nemo",
          "Scales",
          "Sir Hiss",
          "Chewie",
          "Kong",
        ],
        PET_COLORS = {
          Dog: ["Brown", "Black", "White", "Tan", "Golden", "Gray", "Brindle", "Spotted", "Red", "Cream"],
          Cat: ["Orange", "Black", "White", "Gray", "Calico", "Cream", "Brown", "Tabby"],
          Bird: ["Green", "Yellow", "Blue", "Red", "White", "Gray"],
          Fish: ["Orange", "Red", "Blue", "Purple", "Gold"],
          Snake: ["Brown", "Orange", "Green", "Yellow", "Black", "Striped"],
        },
        petSprite = (e) => `pets/${e.sprite}.png`,
        petWord = (e) =>
          "Mutt" === e.breed ? "mutt" : ("Dog" === e.species || e.species, e.breed.toLowerCase()),
        petAgeLabel = (e) =>
          e.age > 0
            ? `${e.age}-Year Old ${e.species}`
            : "Dog" === e.species
              ? "Puppy"
              : "Cat" === e.species
                ? "Kitten"
                : `Baby ${e.species}`,
        pHim = (e) => ("m" === e.g ? "him" : "her"),
        pHe = (e) => ("m" === e.g ? "He" : "She");
      function makePet(e, t) {
        let a = e;
        if ("Mutt" === e.n) {
          const o = PETS.filter((e) => "Dog" === e.sp && "Mutt" !== e.n && e.w.includes("b"));
          "shelter" === t && chance(0.3) ? (e = a = pickR(o)) : (a = pickR(o));
        }
        const o = chance(0.5) ? "m" : "f",
          n = "Fish" === e.sp ? rint(0, 1) : rint(0, Math.min(12, Math.round(0.6 * e.life)));
        let s = rint(
          { shelter: 40, store: 120, breeder: 600, exotic: 500 }[t],
          { shelter: 350, store: 1500, breeder: 4500, exotic: 3e3 }[t],
        );
        return (
          "exotic" === t &&
            (s =
              {
                "Big Cat": rint(2e4, 12e4),
                Primate: rint(8e3, 6e4),
                Lizard: rint(15e3, 4e4),
                Pangolin: rint(1e4, 3e4),
                Platypus: rint(15e3, 5e4),
                Zebra: rint(3e3, 12e3),
                Sloth: rint(5e3, 15e3),
                Skunk: rint(300, 800),
                Dog: rint(2e3, 9e3),
                Cat: rint(900, 8e3),
                Snake: rint(500, 3e3),
                Bird: rint(1e3, 4e3),
              }[e.sp] || s),
          {
            breed: e.n,
            species: e.sp,
            sprite: a.s + pickR([...a.v]),
            name: pickR(PET_NAMES),
            g: o,
            age: n,
            life: e.life,
            color: pickR(PET_COLORS[e.sp] || ["Brown", "Gray", "Black", "White"]),
            price: s,
            expense: Math.max(15, Math.min(3e3, Math.round(s * (0.08 + 0.05 * Math.random())))),
            health: rint(50, 100),
            happy: rint(45, 100),
            smarts: rint(5, 100),
            crazy: rint(0, 100),
            rel: rint(5, 30),
            exotic: "exotic" === t,
          }
        );
      }
      const petPool = (e) => PETS.filter((t) => [...e].some((e) => t.w.includes(e))),
        shelterList = () =>
          Array.from({ length: rint(9, 15) }, () => makePet(pickR(petPool("d")), "shelter")),
        storeList = () => Array.from({ length: rint(9, 15) }, () => makePet(pickR(petPool("ds")), "store")),
        dogBreeds = () =>
          [...PETS.filter((e) => "Dog" === e.sp && "b" === e.w)]
            .sort(() => Math.random() - 0.5)
            .slice(0, rint(10, 16))
            .sort((e, t) => e.n.localeCompare(t.n)),
        catBreeds = () =>
          [...PETS.filter((e) => "Cat" === e.sp && e.w.includes("b"))]
            .sort(() => Math.random() - 0.5)
            .slice(0, rint(6, 9))
            .sort((e, t) => e.n.localeCompare(t.n));
      function openPets() {
        state.petShop ||
          (state.petShop = {
            shelter: shelterList(),
            store: storeList(),
            dogs: dogBreeds(),
            cats: catBreeds(),
            exotic: makePet(pickR(petPool("x")), "exotic"),
          }),
          (sTitle.textContent = "PETS"),
          (sSub.style.display = "none"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openActivities);
        const e = (e, t, a, o, n, s) =>
          `<div class="row${s ? " dis" : ""}" data-pt="${e}"><img src="pets/${t}.png"><div class="t"><b>${a}</b><span>${o}</span></div>${s ? "" : n}</div>`;
        (sList.innerHTML =
          e("shelter", "ui-shelter", "Animal Shelter", "Rescue an animal in need", CHEV) +
          e("cats", "ui-cat", "Cat Breeders", "Buy a pure bred cat", CHEV) +
          e("dogs", "ui-dog", "Dog Breeders", "Buy a pure bred dog", CHEV) +
          e("exotic", "ui-exotic", "Exotic Pet Dealer", "Look for an exotic pet", DOTS, state.age < 18) +
          (mods.exoticMarket
            ? e(
                "market",
                "ui-exoticpet",
                "Exotic Animal Market",
                "Every exotic animal at real-world prices",
                CHEV,
                state.age < 18,
              )
            : "") +
          e("horse", "ui-horse", "Horse Ranch", "Buy a horse", "", !0) +
          e("store", "ui-store", "Pet Store", "Visit the pet store", CHEV)),
          (sList.scrollTop = 0),
          sList.querySelectorAll("[data-pt]").forEach(
            (e) =>
              (e.onclick = () => {
                const t = e.dataset.pt;
                if (!e.classList.contains("dis"))
                  return "market" === t
                    ? state.age < 18
                      ? notice(
                          "Exotic Animal Market",
                          "You must be at least 18 to buy an exotic pet.",
                          null,
                          !0,
                        )
                      : openExoticMarket()
                    : "shelter" === t
                      ? petListing("ANIMAL SHELTER", state.petShop.shelter, "shelter")
                      : "store" === t
                        ? petListing("PET STORE", state.petShop.store, "store")
                        : "cats" === t
                          ? breedList("CAT BREEDERS", state.petShop.cats, "This Year's Breeds")
                          : "dogs" === t
                            ? breedList("DOG BREEDERS", state.petShop.dogs, "This Year's Breeds")
                            : "exotic" === t
                              ? state.age < 18
                                ? notice(
                                    "Exotic Pet Dealer",
                                    "You must be at least 18 to buy an exotic pet.",
                                    null,
                                    !0,
                                  )
                                : state.petShop.exotic
                                  ? petBuyCard(state.petShop.exotic, "exotic")
                                  : notice(
                                      "Exotic Pet Dealer",
                                      "The exotic pet dealer doesn't have any more animals this year. Check back next year!",
                                      null,
                                      !0,
                                    )
                              : void 0;
              }),
          );
      }
      (state.petShop = null),
        document.getElementById("ageBtn").addEventListener("click", () => {
          state.dead || (state.petShop = null);
        });
      const EXOTIC_REAL_PRICES = {
        Gorilla: 4e5,
        Platypus: 1e5,
        Chimpanzee: 65e3,
        "Komodo Dragon": 5e4,
        Pangolin: 25e3,
        Lion: 15e3,
        "Black Panther": 15e3,
        Leopard: 1e4,
        Jaguar: 8e3,
        "Bengal Tiger": 7500,
        Sloth: 7500,
        Macaque: 6e3,
        Zebra: 6e3,
        "Squirrel Monkey": 5e3,
        Macaw: 4e3,
        Wolf: 3500,
        "Sphynx Cat": 3e3,
        Wildcat: 3e3,
        Parrot: 2500,
        Bobcat: 2500,
        "Mountain Lion": 2500,
        Dingo: 1e3,
        Coyote: 700,
        Skunk: 350,
        "Boa Constrictor": 300,
        "Burmese Python": 250,
      };
      function openExoticMarket() {
        (sTitle.textContent = "EXOTIC MARKET"), (sBack.innerHTML = BACK_ICON), (sBack.onclick = openPets);
        const e = petPool("x")
          .map((e) => [e, EXOTIC_REAL_PRICES[e.n] || 5e3])
          .sort((e, t) => t[1] - e[1]);
        (sList.innerHTML =
          '<div class="sec">Real-World Prices</div>' +
          e
            .map(
              ([e, t], a) =>
                `<div class="row" data-em="${a}"><img src="pets/${e.s}a.png"><div class="t"><b>${e.n}${e.sp !== e.n ? ` <em>(${e.sp})</em>` : ""}</b><span class="sal">${usd(t)}</span></div>${DOTS}</div>`,
            )
            .join("")),
          (sList.scrollTop = 0),
          sList.querySelectorAll("[data-em]").forEach(
            (t) =>
              (t.onclick = () => {
                const [a, o] = e[+t.dataset.em],
                  n = makePet(a, "exotic");
                (n.price = o),
                  (n.expense = Math.max(30, Math.min(8e3, Math.round(0.015 * o + rint(20, 200))))),
                  petBuyCard(n, "market");
              }),
          );
      }
      function petListing(e, t, a) {
        (sTitle.textContent = e),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openPets),
          (sList.innerHTML = t
            .map(
              (e, t) =>
                `<div class="row" data-pi="${t}"><img src="${petSprite(e)}"><div class="t"><b>${e.name} <em>(${e.breed})</em></b><span>${petAgeLabel(e)}</span></div>${DOTS}</div>`,
            )
            .join("")),
          (sList.scrollTop = 0),
          sList
            .querySelectorAll("[data-pi]")
            .forEach((e) => (e.onclick = () => petBuyCard(t[+e.dataset.pi], a, t)));
      }
      function breedList(e, t, a) {
        (sTitle.textContent = e),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openPets),
          (sList.innerHTML =
            (a ? `<div class="sec">${a}</div>` : "") +
            t
              .map(
                (e, t) =>
                  `<div class="row" data-bi="${t}"><img src="pets/${e.s}a.png"><div class="t"><b>${e.n}</b></div>${CHEV}</div>`,
              )
              .join("")),
          (sList.scrollTop = 0),
          sList
            .querySelectorAll("[data-bi]")
            .forEach((e) => (e.onclick = () => petBuyCard(makePet(t[+e.dataset.bi], "breeder"), "breeder")));
      }
      const petHead = (e) =>
          `<div class="ev-tag" style="margin-top:12px"><img class="ev-av" src="${petSprite(e)}" style="object-fit:contain"><span class="who">${e.name}</span><span class="kind">${"Dog" === e.species || "Cat" === e.species ? e.species : "Pet"}</span></div>`,
        petBars = (e, t) =>
          `<div class="ev-bars">${(t ? [["Relationship", e.rel]] : [])
            .concat([
              ["Health", e.health],
              ["Happiness", e.happy],
              ["Smarts", e.smarts],
              ["Craziness", e.crazy, "o"],
            ])
            .map(
              ([e, t, a]) =>
                `<b>${e}</b><i><u style="width:${Math.max(t, 1)}%;background:${barCol(a ? 100 - t : t)}"></u></i>`,
            )
            .join("")}</div>`,
        X_CARD =
          '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
      function petCard(e) {
        (ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${X_CARD}</div>` + e),
          (ev.style.overflow = "visible");
        const t = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        return (document.getElementById("propX").onclick = t), evWrap.classList.add("open"), t;
      }
      function petBuyCard(e, t, a) {
        const o = {
            shelter: "animal shelter",
            store: "pet store",
            breeder: "breeder",
            exotic: "exotic pet dealer",
            market: "exotic animal market",
          }[t],
          n =
            "exotic" === t || "market" === t
              ? "pets/ui-exoticpet.png"
              : "shelter" === t
                ? "pets/ui-shelter.png"
                : "store" === t
                  ? "pets/ui-store.png"
                  : `pets/ui-${"Cat" === e.species ? "cat" : "dog"}.png`,
          s = {
            shelter: "Adoption",
            store: "Pet Store",
            breeder: "Breeder",
            exotic: "Exotic Pet",
            market: "Exotic Pet",
          }[t],
          r = petCard(
            petHead(e) +
              `<h4><img src="${n}"><span>${s}</span></h4>\n      <div class="lead">The ${o} has ${/^[aeiou]/i.test(petWord(e)) ? "an" : "a"} ${petWord(e)} named ${e.name} available for ${usd(e.price)}.</div>\n      <table><tbody>${[
                ["Age", e.age ? `${e.age} Year${e.age > 1 ? "s" : ""}` : petAgeLabel(e)],
                ["Gender", "m" === e.g ? "Male" : "Female"],
                ["Color", e.color],
                ["Price", usd(e.price)],
                ["Monthly Expense", usd(e.expense)],
              ]
                .map(
                  ([e, t]) => `<tr><td style="text-align:center;padding-left:0"><b>${e}:</b> ${t}</td></tr>`,
                )
                .join(
                  "",
                )}</tbody></table>\n      ${petBars(e)}<button class="jm-apply ev-btn" id="petBuy">${"shelter" === t ? "Adopt" : "Buy"} ${pHim(e)}</button>`,
          );
        document.getElementById("petBuy").onclick = () => (
          r(),
          state.age < 15
            ? notice("Too Young", "You must be at least 15 to get a pet of your own.", null, !0)
            : e.exotic && state.age < 18
              ? notice("Too Young", "You must be at least 18 to buy an exotic pet.", null, !0)
              : state.money < e.price
                ? notice("Not enough", `You need ${usd(e.price)} to get ${e.name}.`, null, !0)
                : ((state.money -= e.price),
                  renderStats(),
                  screen.classList.remove("open"),
                  a && a.splice(a.indexOf(e), 1),
                  "exotic" === t && state.petShop && (state.petShop.exotic = null),
                  (e.rel = rint(15, 35)),
                  state.pets.push(e),
                  say(
                    `I ${"shelter" === t ? "adopted" : "bought"} ${/^[aeiou]/i.test(petWord(e)) ? "an" : "a"} ${petWord(e)} named ${e.name} from the ${o}. ${pHe(e)} cost ${usd(e.price)}.`,
                  ),
                  void notice(
                    "True love",
                    `You are now the owner of ${/^[aeiou]/i.test(petWord(e)) ? "an" : "a"} ${petWord(e)} named ${e.name}.`,
                    () => petNameCard(e),
                    !0,
                  ))
        );
      }
      function petNameCard(e) {
        const t = petCard(
            petHead(e) +
              `<h4><img src="pets/ui-name.png"><span>Name</span></h4>\n      <div class="lead">You're thinking about changing your new ${"m" === e.g ? "male" : "female"} ${petWord(e)}'s name.<br><br>What will you do?</div>\n      <table><tbody><tr><td style="text-align:center;padding-left:0"><b>Current Name:</b> ${e.name}</td></tr><tr><td style="text-align:center;padding-left:0"><b>New Name:</b> <span id="petNew">?</span></td></tr></tbody></table>\n      <label class="hr-lab">Name:</label><input class="pet-name-in" id="petIn" maxlength="20" value="${e.name}">\n      <a class="pet-rand" id="petRand">Pick Random</a>\n      <button class="jm-apply ev-btn" id="petGo">Select name</button>`,
          ),
          a = document.getElementById("petIn"),
          o = document.getElementById("petNew");
        (a.oninput = () => (o.textContent = a.value.trim() || "?")),
          (document.getElementById("petRand").onclick = () => {
            (a.value = pickR(PET_NAMES)), a.oninput();
          }),
          (document.getElementById("petGo").onclick = () => {
            const o = a.value.trim();
            t(),
              o && o !== e.name && (say(`I renamed my ${petWord(e)} from ${e.name} to ${o}.`), (e.name = o));
          });
      }
      const PET_TREATS = {
          Dog: ["a bone", "some bacon", "a chew toy", "a peanut butter biscuit"],
          Cat: ["some catnip", "a can of tuna", "a toy mouse", "some salmon"],
          Bird: ["some seeds", "a slice of apple", "a millet spray"],
          Fish: ["some fish flakes", "a bloodworm"],
          Snake: ["a frozen mouse", "a juicy rat"],
          "Big Cat": ["a slab of steak", "a whole chicken"],
          Primate: ["a banana", "some grapes"],
        },
        PET_PASTIMES = {
          Dog: [
            "played catch with",
            "played tug-of-war with",
            "cuddled on the couch with",
            "taught a new trick to",
          ],
          Cat: [
            "played with a laser pointer with",
            "brushed",
            "cuddled with",
            "watched birds out the window with",
          ],
          Bird: ["taught a new word to", "let out of the cage to fly around"],
          Fish: ["watched", "cleaned the tank for"],
        },
        WALK_PLACES = [
          "memory lane",
          "the park",
          "the neighborhood",
          "the beach",
          "a hiking trail",
          "the dog park",
          "downtown",
        ],
        petRelTitle = (e) => pickR([" doesn't judge me", "Best buds", "Quality time", "Good times"]);
      function openPet(e) {
        const t = state.pets[e];
        if (!t) return openRelationships();
        (sTitle.textContent = ("Dog" === t.species || "Cat" === t.species ? t.species : "Pet").toUpperCase()),
          (sSub.style.display = "none"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openRelationships);
        const a = (e, t, a, o) =>
            `<div class="row sm" data-pa="${e}"><img src="pets/ui-${t}.png"><div class="t"><b>${a}</b><span>${o}</span></div>${DOTS}</div>`,
          o = "Dog" === t.species,
          n = [
            "Dog",
            "Cat",
            "Rabbit",
            "Hamster",
            "Gerbil",
            "Guinea Pig",
            "Rat",
            "Primate",
            "Big Cat",
          ].includes(t.species);
        (sList.innerHTML =
          `<div class="row sm" data-pa="prof"><img src="${petSprite(t)}"><div class="t"><b>${t.name} <em>(Age ${t.age})</em></b>${relBar(t.rel)}</div>${DOTS}</div><div class="sec">Activities</div>` +
          (n ? a("bathe", "bathe", "Bathe", `Give ${pHim(t)} a bath`) : "") +
          a("release", "release", "Release", `Release ${pHim(t)} into the wild`) +
          a("sell", "sell", "Sell", `Sell ${pHim(t)}`) +
          a("time", "time", "Spend Time", `Spend time with ${pHim(t)}`) +
          a("treat", "treat", "Treat", `Give ${pHim(t)} a treat`) +
          a("vet", "vet", "Veterinarian", `Take ${pHim(t)} to the vet`) +
          (o ? a("walk", "walk", "Walk", `Take ${pHim(t)} on a walk`) : "")),
          (sList.scrollTop = 0);
        const s = `your ${petWord(t)}, ${t.name}`,
          r =
            (petWord(t),
            t.name,
            (e) =>
              `<div class="ev-bars nb"><b>${"m" === t.g ? "His" : "Her"} Appreciation</b><i><u style="width:${e}%;background:${barCol(e)}"></u></i></div>`),
          i = (e, a) => {
            (t.rel = clamp(t.rel + e)), (t.happy = clamp(t.happy + a));
          },
          l = () => openPet(state.pets.indexOf(t));
        sList.querySelectorAll("[data-pa]").forEach(
          (e) =>
            (e.onclick = () => {
              const a = e.dataset.pa;
              if ("prof" === a) return petProfile(t);
              if ("bathe" === a) {
                const e = clamp(Math.round(80 - 0.6 * t.crazy + rint(-20, 20)));
                return (
                  i(e > 40 ? rint(3, 8) : rint(-3, 2), rint(2, 6)),
                  say(`I gave ${s} a bath.`),
                  void notice("That's better", `You gave ${s}, a bath.`, l, !0, r(e))
                );
              }
              if ("treat" === a) {
                const e = pickR(PET_TREATS[t.species] || ["a tasty snack"]),
                  a = clamp(rint(55, 100));
                return (
                  i(rint(5, 10), rint(4, 9)),
                  say(`I gave ${s}, ${e}.`),
                  void notice("Just for you", `You gave ${s}, ${e}.`, l, !0, r(a))
                );
              }
              if ("time" === a) {
                const e = pickR(PET_PASTIMES[t.species] || ["spent some quality time with"]);
                return (
                  i(rint(5, 12), rint(5, 10)),
                  fx({ Happiness: 3 }, ""),
                  say(`I ${e} ${s}.`),
                  void notice(petRelTitle(t), `You ${e} ${s}.`, l, !0)
                );
              }
              if ("walk" === a) {
                const e = rint(50, 100),
                  a = rint(60, 100);
                return (
                  i(rint(4, 9), rint(5, 10)),
                  (t.health = clamp(t.health + rint(1, 4))),
                  fx({ Health: 2, Happiness: 3 }, ""),
                  say(`I took ${s}, on a walk through ${pickR(WALK_PLACES)}.`),
                  void notice(
                    "We both needed it",
                    `You took ${s}, on a walk through ${pickR(WALK_PLACES)}.`,
                    l,
                    !0,
                    `<div class="ev-bars nb"><b>Your Enjoyment</b><i><u style="width:${e}%;background:${barCol(e)}"></u></i><b>${"m" === t.g ? "His" : "Her"} Enjoyment</b><i><u style="width:${a}%;background:${barCol(a)}"></u></i></div>`,
                  )
                );
              }
              if ("vet" !== a) {
                if ("release" === a)
                  return iosConfirm(
                    "Confirm",
                    `Are you sure you want to release ${s}, into the wild?`,
                    () => {
                      state.pets.splice(state.pets.indexOf(t), 1),
                        say(`I released ${s}, into the wild.`),
                        openRelationships();
                    },
                  );
                if ("sell" !== a);
                else {
                  const e = petCard(
                    petHead(t) +
                      `<h4><img src="pets/ui-sell.png"><span>Sell</span></h4>\n          <div class="lead">You're thinking about ways that you could sell ${s}.<br><br>What will you do?</div>\n          <button class="jm-apply ev-btn" data-s="ad">Post an ad online</button><button class="jm-apply ev-btn" data-s="shelter">Just take ${pHim(t)} to the shelter</button>`,
                  );
                  ev.querySelectorAll("[data-s]").forEach(
                    (a) =>
                      (a.onclick = () => {
                        if ((e(), "shelter" === a.dataset.s))
                          return (
                            state.pets.splice(state.pets.indexOf(t), 1),
                            say(`I took ${s}, to the animal shelter.`),
                            notice("Goodbye", `You dropped ${s}, off at the animal shelter.`, null, !0),
                            openRelationships()
                          );
                        const o = Math.max(5, Math.round(t.price * (0.1 + 0.5 * Math.random()))),
                          n = pickR([
                            "skater",
                            "nurse",
                            "retiree",
                            "college student",
                            "chef",
                            "farmer",
                            "teacher",
                            "trucker",
                          ]),
                          r = uname(chance(0.5) ? "m" : "f");
                        setTimeout(() => {
                          const e = petCard(
                              petHead(t) +
                                `<h4><img src="pets/ui-offer.png"><span>Offer</span></h4>\n            <div class="lead">A ${n} named ${r} responds to your ad and offers to give you ${usd(o)} for ${s}.<br><br>What will you do?</div>\n            <button class="jm-apply ev-btn" data-o="1">Sell ${pHim(t)}</button><button class="jm-apply ev-btn" data-o="0">Never mind</button>\n            <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>`,
                            ),
                            a = (a) => {
                              if ((e(), !a)) return say(`I decided not to sell ${s}.`);
                              state.pets.splice(state.pets.indexOf(t), 1),
                                (state.money += o),
                                renderStats(),
                                say(`I sold ${s}, to a ${n} named ${r} for ${usd(o)}.`),
                                notice(
                                  "Sold",
                                  `You sold ${s}, to a ${n} named ${r} for ${usd(o)}.`,
                                  null,
                                  !0,
                                ),
                                openRelationships();
                            };
                          ev
                            .querySelectorAll("[data-o]")
                            .forEach((e) => (e.onclick = () => a("1" === e.dataset.o))),
                            (ev.querySelector(".ev-surprise").onclick = () => a(chance(0.5)));
                        }, 250);
                      }),
                  );
                }
              } else {
                const e = t.exotic ? rint(400, 2e3) : rint(80, 200),
                  a = petCard(
                    `<div class="jm-tag" style="margin-top:12px">Veterinarian</div><h4><img src="pets/ui-vet.png"><span>${`${pickR(["Swank", "Happy Paws", "Sunny Side", "Furry Friends", "Pine Hill", "Oak Tree"])} Veterinary Clinic`}</span></h4>\n          <div class="lead">Take ${s}, to the local vet today!</div><table><tbody><tr><td style="text-align:center;padding-left:0"><b>Consultation Fee:</b> ${usd(e)}</td></tr></tbody></table>\n          <button class="jm-apply ev-btn" id="petVet">Take ${pHim(t)} to the vet</button>`,
                  );
                document.getElementById("petVet").onclick = () => {
                  if ((a(), state.money < e))
                    return notice("Not enough", `You need ${usd(e)} to take ${t.name} to the vet.`, null, !0);
                  (state.money -= e), renderStats();
                  const o = t.health < 50;
                  (t.health = clamp(t.health + rint(15, 35))),
                    i(rint(-2, 3), rint(0, 4)),
                    say(`I took ${s}, to the vet.`),
                    notice(
                      o ? "On the mend" : "Clean bill of health",
                      o
                        ? `The vet treated ${s}. ${pHe(t)} should feel better soon.`
                        : `The vet says ${s}, is perfectly healthy!`,
                      l,
                      !0,
                    );
                };
              }
            }),
        );
      }
      function petProfile(e) {
        petCard(
          petHead(e) +
            `<h4><img src="act/profile.png"><span>Profile</span></h4>\n      <table><tbody>${[
              ["Type", e.breed],
              ["Age", e.age ? `${e.age} Year${e.age > 1 ? "s" : ""}` : petAgeLabel(e)],
              ["Gender", "m" === e.g ? "Male" : "Female"],
              ["Color", e.color],
              ["Monthly Expense", usd(e.expense)],
            ]
              .map(([e, t]) => `<tr><td style="text-align:center;padding-left:0"><b>${e}:</b> ${t}</td></tr>`)
              .join("")}</tbody></table>${petBars(e, !0)}`,
        );
      }
      function iosConfirm(e, t, a) {
        const o = document.createElement("div");
        (o.className = "ios-wrap"),
          (o.innerHTML = `<div class="ios-box"><h4>${e}</h4><p>${t}</p><button data-y="1">Yes</button><button data-y="0"><b>Cancel</b></button></div>`),
          o.querySelectorAll("button").forEach(
            (e) =>
              (e.onclick = () => {
                o.remove(), "1" === e.dataset.y && a();
              }),
          ),
          document.querySelector(".phone").append(o);
      }
      document.getElementById("ageBtn").addEventListener("click", () => {
        if (state.dead || !state.pets.length || window.PETPLUS) return;
        let e = 0;
        [...state.pets].forEach((t) => {
          t.age++,
            (e += 12 * t.expense),
            (t.happy = clamp(t.happy - rint(0, 8))),
            (t.rel = clamp(t.rel - rint(0, 5))),
            t.age > 0.7 * t.life && (t.health = clamp(t.health - rint(4, 15)));
          const a =
            t.health <= 0
              ? 1
              : t.age >= t.life
                ? 0.35 + 0.15 * (t.age - t.life)
                : t.age > 0.8 * t.life
                  ? 0.06
                  : 0.005;
          chance(a) &&
            (state.pets.splice(state.pets.indexOf(t), 1),
            fx({ Happiness: -rint(5, 12) }, ""),
            say(
              `My ${petWord(t)}, ${t.name}, died of ${t.age >= 0.8 * t.life ? "old age" : pickR(["an illness", "a sudden illness", "heart failure"])}.`,
            ),
            setTimeout(
              () =>
                notice(
                  "Rest in peace",
                  `Your ${petWord(t)}, ${t.name}, has passed away at the age of ${t.age}.`,
                ),
              600,
            ));
        }),
          (state.money = Math.max(0, state.money - e)),
          renderStats();
      });
      const SALON = [
          ["barber", "Barber", "Customize your hairstyle"],
          ["dye", "Dye Job", "Customize your hair color"],
          ["massage", "Massage", "Get a massage"],
          ["nails", "Nail Salon", "Get your nails done"],
          ["shave", "Shave", "Customize your facial hair"],
          ["tanning", "Tanning Salon", "Work on your tan"],
          ["waxing", "Waxing Salon", "Get waxed"],
        ],
        SALON_COLORS = [
          ["Black", "#1c1a1a"],
          ["Dark Brown", "#3b2416"],
          ["Brown", "#6b4226"],
          ["Auburn", "#8c3b1c"],
          ["Ginger", "#c4602a"],
          ["Strawberry Blonde", "#d99a6c"],
          ["Blonde", "#e2c27a"],
          ["Platinum", "#ece4cf"],
          ["Gray", "#9a9a9a"],
          ["White", "#f2f2f2"],
          ["Red", "#e3262b"],
          ["Pink", "#ff5fae"],
          ["Purple", "#8c4fd6"],
          ["Blue", "#2f6fe0"],
          ["Teal", "#1fc2c2"],
          ["Green", "#33c45a"],
          ["Orange", "#ff8a1f"],
        ];
