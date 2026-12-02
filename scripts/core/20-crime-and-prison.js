      /* ============================================================================================
       * CRIME, JUSTICE AND PRISON
       * ============================================================================================
       * Everything about breaking the law, in one file (moved here from 19, 20 and 21):
       *   1. The Crime menu, victims, murder and hiring a hitman
       *   2. Charges and sentences (how long each crime can put you away)
       *   3. Arrest, lawyers, plea, verdict, executions and infamy
       *   4. Prison: going in, getting out, the Prison menu and its activities
       *   5. Prison minigames: escape maze, yard fights, riot; prison events and parole
       *   6. The crimes themselves: hacking, car theft, burglary, arson, kidnapping, drugs,
       *      vandalism, bank robbery, identity theft, and the random crime events
       * Loaded right after 19-fertility-and-art.js. Many names here are used by other files
       * (arrest, goToPrison, release, openCrime, CHARGES, crimeSnd, ...): search before renaming.
       * Player-facing text must stay exactly as written (the translations match it word for word).
       * ============================================================================================ */

      // =============================================================================================
      // 1. THE CRIME MENU, VICTIMS, MURDER AND HITMEN
      // =============================================================================================
      const CRIMES = [
        ["arson", "fire", "Arson", "Light up a fire", 12],
        ["bank", "bank", "Bank Robbery", "Rob a bank", 16],
        ["burglary", "raccoon", "Burglary", "Burgle a home", 10],
        ["buydrugs", "pill", "Buy Drugs", "Buy drugs for yourself", 14],
        ["embezzle", "money-flying", "Embezzle", "Embezzle funds from work", 16],
        ["gta", "car-front", "Grand Theft Auto", "Steal a car", 14],
        ["hack", "laptop", "Hack", "Hack into someone's computer", 13],
        ["hitman", "hitman", "Hitman", "Arrange a contract killing", 18],
        ["kidnap", "chains", "Kidnapping", "Kidnap someone", 18],
        ["mischief", "mischief", "Mischief", "Engage in some mischief", 8],
        ["murder", "knife", "Murder", "Kill someone", 14],
        ["pickpocket", "jeans", "Pickpocket", "Pickpocket a stranger", 8],
        ["porch", "jolly-roger", "Porch Pirate", "Steal a neighbor's mail", 8],
        ["shoplift", "shopbags", "Shoplifting", "Steal merchandise from a store", 8],
        ["vandal", "palette", "Vandalism", "Deface someone's property", 8],
        ["jewel", "jewel", "Jewel Heist", "Attempt a jewelry store heist", 16],
        ["art", "artframe", "Art Theft", "Steal a valuable masterpiece", 18],
        ["counterfeit", "counterfeit", "Counterfeiting", "Deal in fake currency", 0],
        ["identity", "idcard.png", "Identity Theft", "Assume a stolen identity", 16],
        ["fraud", "fraud", "Fraud", "Run a dishonest scheme", 0],
        ["smuggle", "smuggle", "Smuggling", "Move forbidden goods", 0],
        ["launder", "launder", "Money Laundering", "Conceal illicit profits", 0],
        ["betting", "betting", "Illegal Betting", "Wager in an underground ring", 0],
        ["trespass", "trespass", "Trespassing", "Enter a restricted property", 0],
        ["streetrace", "streetrace", "Street Racing", "Enter an illegal street race", 0],
        ["drugs", "pill", "Sell Drugs", "Sell drugs on the black market", 13],
        ["train", "locomotive", "Train Robbery", "Rob a train", 16],
      ];
      state.record = 0;
      const CRIMES_OFF = new Set(["train"]),
        CRIMES_TAB_ONLY = new Set(["fraud", "launder", "betting", "trespass", "streetrace"]),
        CRIME_MODS = { drugs: "crimeDrugs" };
      function openCrime() {
        (sTitle.textContent = "CRIME"),
          (sSub.style.display = "none"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openActivities),
          (sList.innerHTML = CRIMES.filter(
            ([e]) =>
              (!CRIME_MODS[e] || mods[CRIME_MODS[e]]) && !(isOldEra() && ("gta" === e || "streetrace" === e)),
          )
            .map(([e, t, a, o, n]) => {
              const s =
                CRIMES_OFF.has(e) ||
                state.age < n ||
                ("embezzle" === e && !state.job) ||
                (isOldEra() && /^(launder|identity|art|counterfeit|jewel)$/.test(e));
              return `<div class="row${s ? " dis" : ""}" data-cr="${e}"><img src="crime/${/\.(png|svg|webp)$/.test(t) ? t : t + ".png"}"><div class="t"><b>${a}</b><span>${o}</span></div>${s ? "" : DOTS}</div>`;
            })
            .join("")),
          (sList.scrollTop = 0),
          sList.querySelectorAll("[data-cr]").forEach(
            (e) =>
              (e.onclick = () => {
                if (isOldEra() && /^(launder|identity|art|counterfeit|jewel)$/.test(e.dataset.cr))
                  return notice(
                    "Not available",
                    `${CRIMES.find((t) => t[0] === e.dataset.cr)[2]} isn't available in the 1800s.`,
                    null,
                    !0,
                  );
                if (CRIMES_OFF.has(e.dataset.cr))
                  return notice(
                    "Error",
                    `${CRIMES.find((t) => t[0] === e.dataset.cr)[2]} is not available right now.`,
                    null,
                    !0,
                  );
                if (e.classList.contains("dis") || CRIMES_TAB_ONLY.has(e.dataset.cr)) return;
                const t = CRIMES.find((t) => t[0] === e.dataset.cr);
                return "buydrugs" === t[0] && state.age >= t[4] && window.DRUG_USE
                  ? (play("choice"), DRUG_USE.open())
                  : state.age < t[4]
                    ? notice(t[2], `You're too young to ${t[3][0].toLowerCase() + t[3].slice(1)}.`)
                    : (play("choice"), void crimeEvent(t));
              }),
          );
      }
      function busted(e) {
        state.record++, arrest(e);
      }
      const attempt = (e, t, a, o) =>
          chance(e) ? t() : (busted(a, o), `I tried to commit ${a}, but I got caught.`),
        victims = () => [
          ...state.parents
            .filter((e) => !e.dead)
            .map((e) => ({
              name: `${e.first} ${SURNAME}`,
              rel: `your ${e.role.toLowerCase()}`,
              title: e.role,
              g: e.gender,
              look: e.look,
              age: e.ageAtBirth + state.age,
              love: e.rel,
              parent: !0,
              kill: () => {
                (e.dead = !0), (e.diedAt = state.age);
              },
            })),
          ...state.family
            .filter((e) => !e.dead && relAge(e) >= 1 && famOn(e))
            .map((e) => ({
              name: `${e.first} ${e.last}`,
              rel: `your ${relLabel(e)}`,
              title: relTitle(e),
              g: e.g,
              look: e.look,
              age: relAge(e),
              love: e.rel,
              kill: () => {
                (e.dead = !0), (e.diedAt = state.age), (e.diedAge = relAge(e));
              },
            })),
          ...state.friends.map((e) => ({
            name: `${e.first} ${e.last}`,
            rel: "your friend",
            title: "Friend",
            g: e.g,
            look: e.look,
            age: friendAge(e),
            love: e.rel,
            kill: () => state.friends.splice(state.friends.indexOf(e), 1),
          })),
        ],
        MURDER_METHODS = [
          ["Drive-By", "performed a drive-by shooting on {v}"],
          ["Electrocute Them", "electrocuted {v}"],
          ["Burn Them", "set {v} on fire"],
          ["Push Down Stairs", "pushed {v} down the stairs"],
          ["Bear Trap", "caught {v} in a bear trap"],
          ["Strangle Them", "strangled {v}"],
          ["Poison Them", "poisoned {v}"],
          ["Stab Them", "stabbed {v}"],
          ["Drown Them", "drowned {v}"],
          ["Run Them Over", "ran over {v} with a car"],
          ["Hit Them With a Bat", "beat {v} with a baseball bat"],
        ];
      function victimDies(e, t) {
        return (
          e.kill(),
          [...state.parents, ...state.family, ...state.friends].forEach((e) => {
            e.dead || (e.rel = rint(0, 3));
          }),
          renderStats(),
          deathQueue.push({
            name: e.name,
            title: e.title,
            age: e.age,
            look: e.look,
            g: e.g,
            rel: e.love,
            parent: e.parent,
            murdered: !0,
          }),
          setTimeout(showDeaths, 400),
          t
        );
      }
      function tagCard({
        tag: e = "Crime",
        iconSrc: t,
        title: a,
        lead: o,
        rows: n = [],
        choices: s,
        surprise: r = !0,
      }) {
        ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${e}</div>\n      <h4><img src="${t}" alt=""><span>${a}</span></h4>\n      <div class="lead">${o}</div>\n      ${n.length ? `<table class="jc"><tbody>${n.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${s.map((e, t) => `<button class="jm-apply ev-btn" data-c="${t}">${e[0]}</button>`).join("")}\n      ${r ? '<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>' : ""}</div>`;
        const i = (e) => {
          evWrap.classList.remove("open"), s[e][1]();
        };
        ev.querySelectorAll("[data-c]").forEach((e) => (e.onclick = () => i(+e.dataset.c)));
        const l = ev.querySelector(".ev-surprise");
        l && (l.onclick = () => i(rint(0, s.length - 1))), evWrap.classList.add("open");
      }
      const HITMEN = [
          ["Al Capone", "m"],
          ["Shao Kahn", "m"],
          ["Jango Fett", "m"],
          ["Arya Stark", "f"],
          ["Jane Smith", "f"],
          ["John Wick", "m"],
          ["Agent 47", "m"],
          ["Boba Fett", "m"],
          ["Anton Chigurh", "m"],
          ["Elektra", "f"],
          ["The Bride", "f"],
          ["Leon", "m"],
          ["Mr. Smith", "m"],
          ["Villanelle", "f"],
          ["Hanzo", "m"],
          ["La Femme Nikita", "f"],
          ["Deadshot", "m"],
          ["Black Widow", "f"],
        ],
        HIT_WEAPONS = [
          "a bow & arrow",
          "a sniper rifle",
          "a sickle",
          "a poison dart",
          "a katana",
          "piano wire",
          "a car bomb",
          "a crossbow",
          "a chainsaw",
          "a pencil",
          "a frying pan",
          "a pillow",
          "a nail gun",
          "a garden hoe",
          "a golf club",
        ];
      function hitmanCard(e) {
        (ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/hitman.png" alt=""><span>Hitman</span></h4>\n      <div class="lead">You're thinking about hiring a hitman to take care of someone.</div>\n      <label class="hr-lab">Pick your victim:</label>\n      <div class="hr-sel"><select id="hVictim">${e.map((e, t) => `<option value="${t}">${e.name} (${e.title})</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="hGo">Look for a hitman</button>`),
          (ev.style.overflow = "visible");
        const t = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("propX").onclick = t),
          (document.getElementById("hGo").onclick = () => {
            const a = e[+document.getElementById("hVictim").value];
            t(), screen.classList.remove("open");
            const [o, n] = pickR(HITMEN),
              s = "f" === n ? "She" : "He",
              r = "f" === n ? "her" : "him",
              i = 1e3 * rint(10, 45) + 100 * rint(0, 9),
              l = a.name.split(" ")[0],
              c = a.rel.replace("your ", "my ");
            say(
              `I contacted a hitman named ${o} to explore the possibility of whacking out ${c}, ${l}. ${s} quoted me ${usd(i)} to get the job done.`,
            ),
              setTimeout(
                () =>
                  tagCard({
                    iconSrc: "crime/hitman.png",
                    title: o,
                    lead: `You found a hitman going by the name of ${o} who is willing to pull off the hit on ${a.rel}, ${l}.<br><br>What will you do?`,
                    rows: [["Cost", usd(i)]],
                    choices: [
                      [`Hire ${r}`, () => hireHitman(a, o, n, i)],
                      ["Actually, never mind", () => say(`I decided not to hire ${o}.`)],
                    ],
                  }),
                250,
              );
          }),
          evWrap.classList.add("open");
      }
      function hireHitman(e, t, a, o) {
        if (state.money < o)
          return (
            say(`I couldn't afford to hire ${t}.`),
            notice(
              "Not enough",
              `You don't have enough money to hire ${t}.<br><br>You are ${usd(o - state.money)} short.`,
            )
          );
        (state.money -= o), renderStats(), say("I agreed to go through with it.");
        const n = "f" === a ? "her" : "him",
          s = "f" === a ? "Her" : "His",
          r = Math.random();
        if (r < 0.55) {
          const a = pickR(HIT_WEAPONS);
          return (
            say(`${t} pulled off the hit on ${e.rel.replace("your ", "my ")} using ${a}!`),
            victimDies(e, ""),
            chance(0.12) && setTimeout(() => arrest("arranging a contract killing"), 900),
            notice("Job done", `Your hitman, ${t}, pulled off the hit on ${e.rel} using ${a}!`)
          );
        }
        if (r < 0.7)
          return (
            say(`${t} ran off with my money!`),
            notice(
              "Call the cops!",
              `Your hitman, ${t}, ran off with your money without pulling off the hit on ${e.rel}!`,
            )
          );
        if (r < 0.85)
          return (
            say(`${t} turned out to be an undercover cop!`),
            notice("Killer cop", `Your hitman, ${t}, turned out to be an undercover cop!`),
            busted("conspiracy to commit murder", 4)
          );
        const i = 1e3 * rint(3, 12) + 100 * rint(0, 9),
          l = pickR(HIT_WEAPONS);
        setTimeout(
          () =>
            tagCard({
              iconSrc: "crime/hitman.png",
              title: t,
              lead: `Your hitman, ${t}, is now threatening to kill you with ${l} too unless you pay ${n} another ${usd(i)}!<br><br>What will you do?`,
              choices: [
                [
                  `Tell ${n} a deal is a deal`,
                  () => {
                    if (chance(0.5))
                      return (
                        say(`I told ${t} a deal is a deal. ${s} threat was a bluff.`),
                        victimDies(e, ""),
                        notice("Job done", `${t} backed down and pulled off the hit on ${e.rel}!`)
                      );
                    (state.stats.Health = clamp(state.stats.Health - rint(20, 40))),
                      renderStats(),
                      hurt(),
                      say(`${t} attacked me with ${l}!`),
                      notice("Attacked!", `${t} attacked you with ${l}! You barely escaped with your life.`);
                  },
                ],
                [
                  "Call the police",
                  () => {
                    say(`I called the police on my hitman, ${t}.`),
                      notice("Call the cops!", `The police arrested ${t}… and questioned you about the hit.`),
                      chance(0.5) && busted("arranging a contract killing", 4);
                  },
                ],
                [
                  "Run for my life",
                  () => {
                    say(`I ran for my life from my hitman, ${t}.`),
                      notice(
                        "Run!",
                        `You ran for your life and ${t} lost track of you. ${She2(a)} also kept your money.`,
                      );
                  },
                ],
                [
                  `Pay ${n} the extra ${usd(i)}`,
                  () => {
                    if (state.money < i)
                      return notice("Not enough", `You can't afford to pay ${t} ${usd(i)}!`);
                    (state.money -= i), renderStats();
                    const a = pickR(HIT_WEAPONS);
                    say(`I paid ${t} another ${usd(i)}. ${t} pulled off the hit using ${a}!`),
                      victimDies(e, ""),
                      notice("Job done", `Your hitman, ${t}, pulled off the hit on ${e.rel} using ${a}!`);
                  },
                ],
              ],
            }),
          250,
        );
      }
      const She2 = (e) => ("f" === e ? "She" : "He"),
        ATTACK_WEAPONS = [
          "a baseball bat",
          "a kitchen knife",
          "a hammer",
          "a frying pan",
          "a crowbar",
          "a golf club",
          "a lamp",
          "a wrench",
          "a broken bottle",
          "a chair",
          "a fire poker",
          "a shovel",
          "their bare hands",
          "a tire iron",
        ];
      function survivorAttack(e) {
        const t = pickR(ATTACK_WEAPONS),
          a = (e.g, e.rel.replace("your ", "my ")),
          o = () => (
            hurt(),
            chance(0.5)
              ? (setTimeout(() => die(`injuries from being attacked by ${a}, ${e.name}, with ${t}`), 900),
                `${e.name} attacked me with ${t}.`)
              : ((state.stats.Health = clamp(state.stats.Health - rint(35, 60))),
                (state.stats.Happiness = clamp(state.stats.Happiness - 10)),
                renderStats(),
                `${e.name} attacked me with ${t}! I was seriously injured.`)
          );
        openEvent({
          kind: e.title,
          make: () => ({
            who: e.name,
            av: "1f4a5",
            icon: "1f4a5",
            title: "Attacked!",
            feedback: !0,
            angry: !0,
            person: { look: e.look, g: e.g, age: e.age },
            desc: `${e.rel[0].toUpperCase() + e.rel.slice(1)}, ${e.name.split(" ")[0]}, survived your attack and is coming after you with ${t}!<br><br>What will you do?`,
            choices: [
              ["Fight back", o],
              ["Try to run", o],
              ["Beg for mercy", o],
            ],
          }),
        });
      }
      function murderCard(e) {
        (ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/knife.png" alt=""><span>Murder</span></h4>\n      <div class="lead">You're really feeling like you shouldn't be doing this.</div>\n      <label class="hr-lab">Pick your victim:</label>\n      <div class="hr-sel"><select id="mVictim">${e.map((e, t) => `<option value="${t}">${e.name} (${e.title})</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your method:</label>\n      <div class="hr-sel"><select id="mMethod">${MURDER_METHODS.map(([e], t) => `<option value="${t}">${e}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="mGo">Commit the murder</button>`),
          (ev.style.overflow = "visible");
        const t = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("propX").onclick = t),
          (document.getElementById("mGo").onclick = () => {
            const a = e[+document.getElementById("mVictim").value],
              [, o] = MURDER_METHODS[+document.getElementById("mMethod").value],
              n = "f" === a.g ? "She" : "He",
              s = a.rel.replace("your ", "my ");
            t(), screen.classList.remove("open"), mischief();
            const blade = !!(window.FL_PERKS && FL_PERKS.owns("blade")), // [Perks pack]
              r = blade ? 0 : mods.neverCaught ? 0.85 * Math.random() : Math.random();
            return r < 0.45
              ? (say(`I ${o.replace("{v}", s)}! ${n} died.`),
                (state.stats.Happiness = clamp(state.stats.Happiness - 8)),
                victimDies(a, ""),
                !mods.neverCaught && chance(0.3) && setTimeout(() => arrest("murder"), 900),
                notice("Don't tell a soul", `You ${o.replace("{v}", a.rel)}!<br><br>${n} died.`))
              : r < 0.85
                ? (say(`I tried to murder ${s}, ${a.name}, but ${n.toLowerCase()} survived.`),
                  notice("Botched", `You ${o.replace("{v}", a.rel)}, but ${n.toLowerCase()} survived!`),
                  queuePopup(() => survivorAttack(a)))
                : (say(`I tried to murder ${s}, ${a.name}.`), void busted("attempted murder", 4));
          }),
          evWrap.classList.add("open");
      }

      // =============================================================================================
      // 2. CHARGES AND SENTENCES: [min years, max years, death penalty possible]
      // =============================================================================================
      const CHARGES = {
          murder: [15, 40, !0],
          "attempted murder": [6, 18],
          "arranging a contract killing": [12, 30, !0],
          "conspiracy to commit murder": [8, 20],
          "bank robbery": [5, 15],
          "train robbery": [6, 16],
          "grand theft auto": [2, 6],
          burglary: [1, 5],
          embezzlement: [2, 8],
          hacking: [1, 4],
          shoplifting: [1, 2],
          arson: [2, 10],
          kidnapping: [8, 25],
          "drug dealing": [2, 10],
          vandalism: [1, 2],
          "identity theft": [1, 6],
          pickpocketing: [1, 2],
          "mail theft": [1, 2],
          trespassing: [1, 1],
          "making prank calls": [1, 1],
          extortion: [1, 5],
          racketeering: [5, 20],
          "escaping prison": [3, 8],
          assault: [1, 6],
          desertion: [2, 5],
          "selling a Medal of Honor": [1, 1],
          "dereliction of duty": [1, 3],
          "disobeying orders": [1, 4],
          "starting a prison riot": [2, 5],
          "account theft": [1, 4],
          "drug possession": [1, 2],
          "making threats": [1, 4],
          "making terroristic threats": [2, 10],
          "wire fraud": [1, 5],
          bribery: [1, 5],
          blackmail: [1, 6],
          robbery: [2, 8],
          "solicitation of murder": [5, 20],
        },
        CHARGES_1800 = {
          murder: [20, 40, "cap"],
          "attempted murder": [5, 15],
          "arranging a contract killing": [15, 30, "cap"],
          "conspiracy to commit murder": [7, 20],
          "solicitation of murder": [5, 15],
          "bank robbery": [10, 25, "west"],
          "train robbery": [10, 30, "west"],
          robbery: [5, 15, "west"],
          burglary: [2, 10],
          embezzlement: [3, 10],
          shoplifting: [1, 2],
          arson: [5, 20, "rare"],
          kidnapping: [10, 30, "rare"],
          vandalism: [1, 1],
          pickpocketing: [1, 3],
          "mail theft": [2, 5],
          trespassing: [1, 1],
          extortion: [2, 7],
          blackmail: [2, 7],
          bribery: [1, 5],
          "escaping prison": [3, 8],
          assault: [1, 5],
          desertion: [2, 5, "mil"],
          "disobeying orders": [1, 4, "mil"],
          "dereliction of duty": [1, 3],
          "horse theft": [5, 15, "west"],
          "cattle rustling": [3, 10, "west"],
          counterfeiting: [5, 15],
          "starting a prison riot": [2, 6],
          "making threats": [1, 3],
        },
        DP_ODDS_1800 = { cap: 0.5, west: 0.07, mil: 0.15, rare: 0.04 },
        PRISONS_1800 = () =>
          "us" === state.country
            ? [
                ["Eastern State Penitentiary", 1829],
                ["Sing Sing Prison", 1826],
                ["Auburn State Prison", 1817],
                ["Joliet Penitentiary", 1858],
                ["San Quentin State Prison", 1852],
                ["Yuma Territorial Prison", 1876],
                ["Huntsville State Penitentiary", 1849],
                ["Newgate State Prison", 1800],
              ]
            : [
                ["Newgate Prison", 1800],
                ["Pentonville Prison", 1842],
                ["Dartmoor Prison", 1809],
                ["Millbank Penitentiary", 1816],
                ["Wandsworth Prison", 1851],
              ],
        LAW_FIRMS = [
          "Wright & Associates",
          "Phelps & Associates",
          "Lukes & Williamson",
          "Ito & Matsuda",
          "Castillo Law Group",
          "Hammond & Pierce",
          "Goldberg Legal",
        ],
        PRISON_WORDS = [
          "Glacier",
          "Iron Ridge",
          "Blackwater",
          "Red Rock",
          "Stonegate",
          "Pine Hollow",
          "Dusty Creek",
          "Granite Falls",
          "Shadow Valley",
          "Coldwater",
          "Riverbend",
          "Eagle Peak",
        ],
        EXEC_METHODS = ["Electric Chair", "Lethal Injection", "Firing Squad", "Gas Chamber", "Hanging"];

      // =============================================================================================
      // 3. ARREST, LAWYERS, PLEA, VERDICT, EXECUTIONS AND INFAMY
      // =============================================================================================
      const brokeRows = (e) =>
          `<div class="brk"><div><b>Cost:</b> ${usd(e)}</div><div><b>Bank Balance:</b> ${usd(state.money)}</div></div>`,
        mischief = () => {
          achSeen.has("Mischief Managed") ||
            setTimeout(() => showAchievement("Mischief Managed", "Commit a crime"), 700);
        };
      function arrest(e, t) {
        if (state.dead || state.prison) return;
        const a = isOldEra(),
          [o, n, s] = t || (a && CHARGES_1800[e]) || CHARGES[e] || [1, 4],
          r = a ? (!0 === s ? "cap" : s || null) : null,
          i = {
            crime: e,
            lo: o,
            hi: n,
            dp: a
              ? !!r && ("west" !== r || "us" === state.country) && state.age >= 16
              : !!s && state.age >= 18,
            dpKind: r,
            lean: 0,
          };
        state.age < 18 && ((i.hi = Math.min(i.hi, 3)), (i.lo = Math.min(i.lo, i.hi))),
          say(`I was arrested for ${e}!`),
          whenClear(() => {
            a ? play("gunCock") : crimeSnd("Cops");
            const t = rint(2, 12),
              o = rint(0, 6),
              n = rint(25, 95),
              s = "us" === state.country ? "sheriff" : "constable",
              r = `${o} detective${o > 1 ? "s" : ""}`,
              l = i.dp
                ? `${NUM_WORDS[t]} police officers${o ? `, ${r}, ` : " "}and the chief of police are all on the scene.`
                : `${NUM_WORDS[t]} police officers${o ? ` and ${r}` : ""} are all on the scene.`,
              c = a
                ? pickR([
                    `The ${s} levels a revolver at you and tells you to raise your hands.`,
                    `The ${s} clamps a pair of iron shackles on your wrists.`,
                    `Two deputies drag you toward the ${"sheriff" === s ? "jailhouse" : "lockup"}.`,
                    `A crowd gathers to watch the ${s} haul you off.`,
                  ])
                : i.dp && chance(0.5)
                  ? l
                  : pickR([
                      "An officer tells you to put your hands behind your back.",
                      "An officer slaps a pair of handcuffs on your wrists.",
                      "Two officers pin you against the squad car.",
                      l,
                    ]),
              d = () =>
                jCard({
                  iconSrc: "prison/police.png",
                  title: a ? `The ${capFirst(s)}` : "Police",
                  surprise: !0,
                  lead: a
                    ? `You are being arrested by the ${s}!<br><br>${c}<br><br>How will you behave?`
                    : `You are being arrested by the police!<br><br>${c}<br><br>How will you behave?`,
                  rows: [["Crime", capFirst(e)]],
                  bars: [["Their Professionalism", n]],
                  choices: [
                    [
                      "Cooperate with them",
                      () => {
                        say("I cooperated with the police during my arrest."), (i.lean += 0.08), charges(i);
                      },
                    ],
                    [
                      "Flirt with them",
                      () => {
                        if (chance((100 - n) / 300))
                          return (
                            say("I flirted with the arresting officer, who let me go!"),
                            notice(
                              "Smooth criminal",
                              "You flirted with the arresting officer, who decided to let you go!",
                            )
                          );
                        say("I flirted with the police during my arrest. It did not work."),
                          (i.lean -= 0.04),
                          notice("Not amused", "The officers were not amused by your flirting.", () =>
                            charges(i),
                          );
                      },
                    ],
                    [
                      "Run for it",
                      () => {
                        if (chance(0.18))
                          return (
                            say("I ran from the police and got away!"),
                            notice("Got away!", "You outran the police and got away!")
                          );
                        say("I tried to run from the police, but they tackled me."),
                          (i.lean -= 0.08),
                          i.lo++,
                          (i.hi += 2),
                          notice(
                            "Tackled",
                            "You tried to run, but the officers tackled you to the ground. Resisting arrest won't look good in court.",
                            () => charges(i),
                          );
                      },
                    ],
                    ["Try to bribe them", () => setTimeout(u, 50)],
                    ...(state.royal && !state.royal.abdicated
                      ? [
                          [
                            "Disregard with royal power",
                            () => {
                              const t = state.royal;
                              say(`I used my royal power to get out of being arrested for ${e}.`);
                              const a = chance(i.dp ? 0.4 : 0.15);
                              a &&
                                (royRespect(-rint(2, 5)),
                                royFame(-rint(1, 3)),
                                say("The story of my royal get-out-of-jail card leaked to the press.")),
                                notice(
                                  "Royal privilege",
                                  `"${t.honorific || "Your highness"}," the officer says, stepping back. The police recognized the ${t.title} and let you go.${a ? "<br><br>Word of it leaked to the press, and people are not impressed." : ""}`,
                                  null,
                                  !0,
                                );
                            },
                            "gold",
                          ],
                        ]
                      : []),
                  ],
                }),
              u = () => {
                const e = a ? 1 : 100,
                  t = a
                    ? Math.max(eraCash(300), Math.ceil(state.money))
                    : Math.max(5e4, 100 * Math.round(state.money / 100)),
                  o = a
                    ? Math.max(1, Math.min(Math.round(state.money / 2), t) || eraCash(20))
                    : Math.max(100, Math.min(100 * Math.round(state.money / 2 / 100), t) || 5e3);
                ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Justice</div>\n          <h4><img src="prison/bribe.png" alt=""><span>Bribe</span></h4>\n          <div class="lead">How much will you offer the police as a bribe to let you go?</div>\n          <div class="gm-row"><span class="hr-lab" style="margin:0">Bribe</span><b id="brAmt">${usd(o)}</b></div>\n          <input type="range" class="gm-range" id="brRange" min="${e}" max="${t}" step="${e}" value="${o}">\n          <button class="jm-apply ev-btn" id="brGo">Offer the bribe</button><button class="jm-apply ev-btn" id="brNo">Actually, never mind</button>\n          <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div></div>`;
                const s = document.getElementById("brRange");
                s.oninput = () => (document.getElementById("brAmt").textContent = usd(+s.value));
                const r = () => evWrap.classList.remove("open"),
                  l = (e) => {
                    r();
                    const t =
                      (a ? eraCash(i.dp ? 600 : 40 * i.hi) : i.dp ? 6e4 : 4e3 * i.hi) * (0.4 + n / 100);
                    return state.money < e
                      ? (say("I tried to bribe the police with money I didn't have."),
                        (i.lean -= 0.06),
                        notice(
                          "Broke",
                          "You don't have that kind of money. The officers laughed at you.",
                          () => charges(i),
                        ))
                      : chance(Math.min(0.85, (e / t) * (1.1 - n / 100)))
                        ? ((state.money -= e),
                          renderStats(),
                          chaChing(),
                          say(`I bribed the police ${usd(e)} to let me go.`),
                          notice("Money talks", `You bribed the police ${usd(e)}. They let you go!`))
                        : (say(`I tried to bribe the police ${usd(e)}, but they arrested me anyway.`),
                          (i.lean -= 0.1),
                          void notice(
                            "Now they wanna be righteous",
                            `You tried to bribe the police ${usd(e)}!<br><br>They arrested you anyway!`,
                            () => charges(i),
                          ));
                  };
                (document.getElementById("brGo").onclick = () => l(+s.value)),
                  (document.getElementById("brNo").onclick = () => {
                    r(), setTimeout(d, 50);
                  }),
                  (ev.querySelector(".ev-surprise").onclick = () =>
                    chance(0.5) ? l(rint(1, Math.max(1, t / e)) * e) : (r(), setTimeout(d, 50))),
                  evWrap.classList.add("open");
              };
            d();
          });
      }
      function charges(e) {
        if (!e.opts && isOldEra()) {
          const t = e.dp ? 150 : 10 + 6 * e.hi,
            a = ulast(state.country),
            o = ulast(state.country),
            n = ulast(state.country);
          e.opts = [
            [`Squire ${a}, Country Lawyer`, eraCash(t * (0.6 + 0.4 * Math.random())), 0.3],
            [`${o} & ${n}, Trial Lawyers`, eraCash(t * (4 + 3 * Math.random())), 0.58],
            e.dp ? ["Court-Appointed Counsel", 0, 0.14] : ["Defend yourself", 0, 0.07],
          ];
        }
        if (!e.opts) {
          const [t, a] = [...LAW_FIRMS].sort(() => Math.random() - 0.5),
            o = e.dp ? 45e3 : 1200 * e.hi,
            n = 10 * Math.round((o * (0.8 + 0.6 * Math.random())) / 10),
            s = 10 * Math.round((n * (5 + 6 * Math.random())) / 10);
          e.opts = [
            [t, ep(n), 0.33],
            [a, ep(s), 0.6],
            ["Public Defender", 0, 0.12],
          ];
        }
        // [Lawyers pack] a retained lawyer joins the case for free
        if (!isOldEra() && !e.retainerOpt && window.FL_LAWYERS && FL_LAWYERS.retained && FL_LAWYERS.retained()) {
          const lw = FL_LAWYERS.retained();
          e.retainerOpt = !0;
          e.opts.unshift([`${lw.name} (on retainer)`, 0, Math.min(0.86, 0.42 + lw.skill / 250)]);
        }
        const t = state.fugitive;
        e.said ||
          ((e.said = !0),
          say(`I was charged with ${e.crime}!`),
          t && say(`The police identified me as an escaped convict from ${t.from}.`));
        const a = isOldEra()
            ? e.dp
              ? "could " + ("mil" === e.dpKind ? "face a firing squad" : "hang for it")
              : `are facing up to ${yrs(e.hi)} of hard labor in ${state.age < 18 ? "a reform school" : "the penitentiary"}`
            : e.dp
              ? "are facing the death penalty"
              : `are facing up to ${yrs(e.hi)} in ${state.age < 18 ? "juvenile detention" : "prison"}`,
          o = t
            ? `<br><br>The police also identified you as an escaped convict. ${t.death ? "You still have a death sentence" : `You still owe ${yrs(t.left)}`} for ${t.crime}, plus extra time for escaping.`
            : "";
        jCard({
          iconSrc: "prison/scale.png",
          title: "Criminal Charges",
          lead: `You've been charged with ${e.crime} and ${a}!${o}<br><br>${isOldEra() ? "Who will speak for you before the judge and a jury of twelve?" : "Which local law firm will you hire to defend you in court?"}`,
          rows: e.opts.map(([e, t]) => [e, usd(t)]),
          choices: e.opts.map(([t, a, o]) => [
            t,
            () => {
              if (state.money < a)
                return notice(
                  "Flat broke",
                  `You don't have enough money to hire ${t}.<br><br>${state.money ? "You can't afford them." : "You are broke."}`,
                  () => charges(e),
                  !1,
                  brokeRows(a),
                );
              a && ((state.money -= a), renderStats(), chaChing()),
                (e.q = o),
                (e.pd = !a),
                say(
                  a
                    ? `I hired ${t} to represent me in court.`
                    : "Defend yourself" === t
                      ? "I decided to defend myself in court."
                      : isOldEra()
                        ? "The court appointed a lawyer to defend me."
                        : "I hired a public defender to represent me in court.",
                ),
                plea(e);
            },
          ]),
        });
      }
      function plea(e) {
        jCard({
          iconSrc: "prison/scale.png",
          title: "Plea",
          surprise: !0,
          lead: `The judge has asked you to make a plea surrounding your charge for ${e.crime}. If you plead guilty, you may receive a shorter sentence than if you are convicted in a trial.<br><br>How will you plea?`,
          rows: [
            ["Possible Sentence", e.dp ? "Death" : yrs(e.hi)],
            ...(state.fugitive
              ? [["Escaped Sentence", state.fugitive.death ? "Death" : yrs(state.fugitive.left)]]
              : []),
          ],
          choices: [
            ["Guilty", () => verdict(e, "guilty")],
            ["Not guilty", () => verdict(e, "not")],
            ["No contest", () => verdict(e, "nc")],
          ],
        });
      }
      function verdict(e, t) {
        say("guilty" === t ? "I plead guilty." : "nc" === t ? "I plead no contest." : "I plead not guilty."),
          crimeSnd("Stamp");
        const a = state.fugitive,
          o = a ? rint(2, 5) : 0;
        let n = null;
        if (mods.alwaysWinCourt || ("not" === t && chance(Math.max(0.03, Math.min(0.9, e.q + e.lean + (window.FL_LAWYERS && FL_LAWYERS.bonus ? FL_LAWYERS.bonus() : 0)))))) {
          const o = "not" !== t;
          if (
            (say(o ? `The judge dismissed my ${e.crime} case!` : `I was found not guilty of ${e.crime}!`), !a)
          )
            return setTimeout(
              () =>
                jCard({
                  iconSrc: "prison/gavel.png",
                  title: o ? "Case Dismissed" : "Not Guilty",
                  lead: o
                    ? `The judge threw out your ${e.crime} case and dropped all charges!<br><br>You are free to go.`
                    : `The jury found you not guilty of ${e.crime}!<br><br>You are free to go.`,
                  ok: () => {},
                }),
              350,
            );
          n = o ? "Case Dismissed" : "Not Guilty";
        }
        let s = 0,
          r = !1;
        const i = state.age < 18;
        n ||
          ((s = rint(e.lo, e.hi)),
          "guilty" === t ? (s *= 0.6) : "nc" === t && (s *= 0.75),
          (s = Math.max(1, Math.round(s * (1 - 0.35 * e.q - e.lean - (window.FL_LAWYERS && FL_LAWYERS.sentenceCut ? FL_LAWYERS.sentenceCut() : 0))))),
          (r =
            e.dp &&
            chance(
              (isOldEra()
                ? (DP_ODDS_1800[e.dpKind] || 0.05) * ("not" === t ? 1 : "nc" === t ? 0.8 : 0.6)
                : "not" === t
                  ? 0.08
                  : "nc" === t
                    ? 0.06
                    : 0.05) *
                (e.pd ? 1.4 : 1) *
                (1 - 0.5 * e.q),
            )),
          i && (s = Math.min(s, rint(1, 3))));
        const l = s;
        a && ((s = Math.min(99, s + a.left + o)), a.death && (r = !0));
        const c = r || s >= 15 ? "Maximum" : s >= 5 || a ? "Medium" : "Minimum",
          d = state.birthYear + state.age,
          u = isOldEra(),
          h = u
            ? i
              ? d >= 1825
                ? `${state.city || "the County"} House of Refuge`
                : "the County Workhouse"
              : s <= 1 && !r
                ? `the ${ulast(state.country)} County ${"us" === state.country ? "Jail" : "Gaol"}`
                : pickR(
                    PRISONS_1800()
                      .filter(([, e]) => d >= e)
                      .map(([e]) => e),
                  )
            : i
              ? `${state.city || any(PRISON_WORDS)} Juvenile Detention Facility`
              : `${any(PRISON_WORDS)} ${"Maximum" === c ? "Max" : c} Security Prison`,
          p = u
            ? "mil" === e.dpKind || ("us" === state.country && chance(0.1))
              ? "Firing Squad"
              : "Hanging"
            : any(EXEC_METHODS),
          m = {
            crime: a ? `${n ? a.crime : e.crime} and escaping prison` : e.crime,
            years: s,
            served: 0,
            name: h,
            sec: c,
            juv: i,
            behavior: rint(a ? 20 : 45, a ? 45 : 70),
            respect: rint(4, 20),
            gang: null,
            job: null,
            recap: !!n,
            death: r
              ? a && a.death
                ? { age: Math.max(state.age + 1, a.death.age), how: a.death.how }
                : { age: state.age + (u ? 1 : rint(2, 6)), how: p }
              : null,
            did: {},
          },
          f = ["zero", "one", "two", "three", "four", "five"],
          g = r
            ? u
              ? "Hanging" === m.death.how
                ? "hang by the neck until dead"
                : "death by firing squad"
              : `death by ${m.death.how.toLowerCase()}`
            : i
              ? u
                ? `${f[s] || s} year${s > 1 ? "s" : ""} in ${h}`
                : `${f[s] || s} year${s > 1 ? "s" : ""} at a juvenile detention center`
              : u
                ? `${yrs(s)} of hard labor at ${h}`
                : `${yrs(s)} in prison`;
        say(
          n
            ? `As an escaped convict, I was sent back to prison to serve ${g}.`
            : `I have been convicted of ${e.crime} and sentenced to ${g}!`,
        );
        const y = r
          ? [
              ["Execution Date", `${ordN(m.death.age)} Birthday`],
              ["Sentence", `Death (${m.death.how})`],
            ]
          : [["Sentence", i ? `${s} Year${s > 1 ? "s" : ""}` : yrs(s)]];
        a &&
          !r &&
          (n || y.push([capFirst(e.crime), yrs(l)]),
          y.push(["Escaped Sentence", yrs(a.left)], ["Escape Penalty", yrs(o)])),
          y.push(["Prison", h]),
          i || y.push(["Prison Security", c]);
        const b = state.school ? state.school.level.toLowerCase() : null,
          v = a
            ? "<br><br>" +
              (a.death
                ? `Your death sentence for ${a.crime} still stands.`
                : `That includes the ${yrs(a.left)} you still owed for ${a.crime} and ${yrs(o)} for escaping prison.`)
            : "",
          w = n
            ? `${"Case Dismissed" === n ? `The judge threw out your ${e.crime} case` : `The jury found you not guilty of ${e.crime}`}, but you're still an escaped convict from ${a.from}.<br><br>You've been sent back to serve ${g}.${v}`
            : `You have been convicted of ${e.crime} and sentenced to ${g}!${v}`;
        setTimeout(
          () =>
            jCard({
              brick: !0,
              iconSrc: n ? "prison/gavel.png" : "prison/sentence.png",
              title: n ? "Back to Prison" : "Guilty",
              lead: `${w}${b ? `<br><br>You have been forced to drop out of ${b}.` : ""}`,
              rows: y,
              ok: () => {
                goToPrison(m), window.crimeFamily && crimeFamily(e.crime, m);
              },
            }),
          350,
        );
      }
      function executionScene(e) {
        const t = "Hanging" === e.death.how,
          a = e.name.replace(/^the /, ""),
          o = (e, a) => {
            say(e),
              evWrap.classList.remove("open"),
              t
                ? (play("trapdoor"),
                  setTimeout(() => play("ropeCreak"), 250),
                  setTimeout(() => play("crowdJeer"), 1100))
                : [0, 60, 110, 170, 240, 330].forEach((e) => setTimeout(() => play("gunshot"), e)),
              setTimeout(
                () => {
                  (state.prison = null), die(a);
                },
                t ? 3200 : 1600,
              );
          };
        if (t)
          return (
            play("crowdJeer"),
            jCard({
              brick: !0,
              tag: "The Gallows",
              iconSrc: "prison/sentence.png",
              title: "Hanging Day",
              lead: `A crowd has packed the yard at ${a} to watch you hang. Pie sellers shout over the noise, children sit on their fathers' shoulders, and the hangman checks the knot on the noose.<br><br>You climb the thirteen steps to the trapdoor.`,
              choices: [
                [
                  "Say your last words",
                  () => o(`I said my last words on the gallows at ${a} as the crowd jeered.`, "hanging"),
                ],
                [
                  "Pray for forgiveness",
                  () => o(`I prayed for forgiveness on the gallows at ${a}.`, "hanging"),
                ],
                ["Curse the crowd", () => o(`I cursed the crowd from the gallows at ${a}.`, "hanging")],
                ["Stand in silence", () => o(`I stood in silence on the gallows at ${a}.`, "hanging")],
              ],
            })
          );
        play("gunCock"),
          jCard({
            brick: !0,
            tag: "Firing Squad",
            iconSrc: "prison/sentence.png",
            title: "Execution at Dawn",
            lead: `At dawn you are marched into the yard at ${a} and tied to a wooden post. Six riflemen stand in a line. One of them has a blank, so none of them will ever know who fired the fatal shot.<br><br>"Ready! Aim!"`,
            choices: [
              [
                "Refuse the blindfold",
                () => o(`I refused the blindfold and faced the firing squad at ${a}.`, "a firing squad"),
              ],
              [
                "Accept the blindfold",
                () => o(`I was blindfolded and shot by a firing squad at ${a}.`, "a firing squad"),
              ],
              [
                "Shout your last words",
                () => o(`I shouted my last words at the firing squad at ${a}.`, "a firing squad"),
              ],
            ],
          });
      }
      function murderCount(e) {
        const t = String(e || "");
        if (/attempted murder/i.test(t) && !/\d+ counts? of murder/i.test(t)) return 0;
        const a = t.match(/(\d+) counts? of murder/i);
        return a ? +a[1] : /murder|contract killing/i.test(t) ? 1 : 0;
      }
      function infamyFromConviction(e) {
        const t = murderCount(e);
        if (!mods.infamousKillers || !t) return;
        const a = (state.infamy ||= { kills: 0, level: 0, hold: 0, floor: 0 });
        a.kills += t;
        const o = a.kills,
          n = Math.min(100, o <= 2 ? 16 + 4 * o : 24 + 6 * (o - 2));
        (a.level = Math.max(a.level, n)),
          (a.floor = Math.max(a.floor, Math.min(35, 4 + 2 * o))),
          o >= 15
            ? (a.hold = Math.max(a.hold, state.age + rint(3, 5)))
            : o >= 8 && (a.hold = Math.max(a.hold, state.age + rint(1, 2)));
        const s = state.art,
          r = !s.fameOn;
        (s.fameOn = !0),
          (a.extra = r
            ? Math.max(0, (s.fame || 0) - a.level)
            : Math.max(0, (a.extra || 0) + (s.fame - (a.shown ?? s.fame)))),
          (s.fame = clamp(a.level + (a.extra || 0))),
          (a.shown = s.fame),
          renderStats(),
          say(
            r
              ? "My murder conviction made headlines and I became infamous."
              : "My latest murder conviction made me even more infamous.",
          ),
          setTimeout(
            () =>
              whenClear(() =>
                notice(
                  "Infamous",
                  r
                    ? "Your murder conviction made headlines across the country.<br><br>Everyone knows your name now."
                    : "Your latest conviction put your name back in every headline.",
                  null,
                  !0,
                ),
              ),
            900,
          );
      }

      // =============================================================================================
      // 4. PRISON: GOING IN, GETTING OUT, THE PRISON MENU AND ACTIVITIES
      // =============================================================================================
      function goToPrison(e) {
        (state.prison = e),
          (e.inmates = null),
          (state.fugitive = null),
          e.recap || infamyFromConviction(e.crime),
          (state.felony ||= { crime: e.crime, age: state.age }),
          state.job &&
            (say(`I lost my job as ${/^[aeiou]/i.test(state.job.t) ? "an" : "a"} ${state.job.t}.`),
            (state.job = null)),
          state.partJob &&
            (say(
              `I lost my part-time job as ${/^[aeiou]/i.test(state.partJob.t) ? "an" : "a"} ${state.partJob.t}.`,
            ),
            (state.partJob = null)),
          state.school &&
            ((e.prevSchool = { type: state.school.type, grades: state.school.grades }),
            (state.school = null)),
          say(
            `They sent me to ${e.name}, a ${e.sec.toLowerCase()} security ${e.juv ? "facility" : "prison"}.`,
          ),
          phoneEl.classList.contains("flui") &&
            setTimeout(() => new Audio("freelife/sounds/jail-bars.wav").play().catch(() => {}), 150),
          jailUI();
      }
      function jailUI() {
        phoneEl.classList.toggle("jailed", !!state.prison), updateDockTab(), renderAvatar(), renderStats();
      }
      function release(e, t = "Released") {
        const a = state.prison;
        a && (state.prisonYears = (state.prisonYears || 0) + (a.served || 0)),
          a &&
            /Escap/i.test(t) &&
            (state.fugitive = {
              crime: a.crime.replace(/ and escaping prison$/i, ""),
              left: Math.max(1, a.years - a.served),
              death: a.death,
              from: a.name,
            }),
          (state.prison = null),
          say(e);
        let o = "";
        if (state.age < 18 && !state.school && !state.droppedOut && levelFor(state.age)) {
          const e = newSchool(a && a.prevSchool ? a.prevSchool.type : null);
          e &&
            ((state.school = e),
            a && a.prevSchool && (e.grades = clamp(a.prevSchool.grades - rint(3, 10))),
            say(`I went back to school at ${e.name}.`),
            (o = `<br><br>You're back in school at ${e.name}.`));
        }
        jailUI(), screen.classList.remove("open"), notice(t, toYou(e) + o);
      }
      document.getElementById("ageBtn").addEventListener("click", () =>
        setTimeout(() => {
          const e = state.infamy,
            t = state.art;
          if (state.dead || !e || !mods.infamousKillers || !t.fameOn) return;
          state.age >= e.hold && (e.level = Math.max(e.floor, e.level - rint(2, 5)));
          const a = t.fame - (e.shown ?? t.fame);
          a > 6 && (e.extra = (e.extra || 0) + a),
            (t.fame = clamp(e.level + (e.extra || 0))),
            (e.shown = t.fame),
            renderStats();
        }, 60),
      );
      const PRISON_JOBS = [
          ["Boiler Room Maintenance", "j-wrench", 4],
          ["Commissary Stocker", "j-can", 3],
          ["Highway Sign Maker", "j-sign", 3],
          ["License Plate Maker", "j-car", 3],
          ["Line Server", "j-plate", 3],
          ["Military Shoe Maker", "j-boot", 3],
          ["Military Uniform Maker", "j-guard", 3],
          ["Plumber", "j-toilet", 4],
          ["Sanitation Worker", "j-trash", 3],
          ["Tutor", "j-tutor", 4],
        ],
        GANGS = [
          [
            "Bitizen Mafia",
            "gang-1mf",
            "An elite gang",
            92,
            "You must be extremely well-respected to join this gang.",
          ],
          [
            "Killbillies",
            "gang-3m",
            "A violent gang",
            85,
            "You must have a proven track record of violence to join this gang.",
            () => state.prison.fights >= 2,
          ],
          [
            "Hecks Angels",
            "gang-9m",
            "A feared gang",
            78,
            "You must be well-respected and feared to join this gang.",
          ],
          [
            "Cash Money Wreckers",
            "gang-7mf",
            "A wealthy gang",
            68,
            "You must be rich to join this gang.",
            () => state.money >= 1e5,
          ],
          ["Blue Ball Bulls", "gang-8m", "A vicious gang", 60, "You must be vicious to join this gang."],
          [
            "Illegal Jailiens",
            "gang-6m",
            "A foreigner gang",
            50,
            "You must be from another country to join this gang.",
          ],
          [
            "Brain Brothas",
            "gang-5m",
            "An intelligent gang",
            42,
            "You must be smart to join this gang.",
            () => state.stats.Smarts >= 70,
          ],
          [
            "Beefcake Bandits",
            "gang-4m",
            "A good-looking gang",
            34,
            "You must be good-looking to join this gang.",
            () => state.stats.Looks >= 70,
          ],
          [
            "Wrinkly Sneaks",
            "gang-2m",
            "A senior gang",
            20,
            "You must be a senior citizen to join this gang.",
            () => state.age >= 60,
          ],
          [
            "Tattletale Squad",
            "gang-10m",
            "An unfeared gang",
            5,
            "Anyone can join this gang. Nobody wants to.",
          ],
        ],
        INMATE_ADJ = [
          "Jizzy",
          "Fresh",
          "Simple",
          "Eager",
          "Lil",
          "Big",
          "Crazy",
          "Slim",
          "Smooth",
          "Dirty",
          "Sleepy",
          "Mad",
          "Shady",
          "Lucky",
          "Quiet",
          "Tiny",
        ],
        INMATE_NICK = [
          "Loads",
          "Snoop",
          "Crash",
          "Pierre",
          "Cameron",
          "Bones",
          "Tank",
          "Chopper",
          "Rocco",
          "Ghost",
          "Spider",
          "Biscuit",
          "Moose",
          "Knuckles",
          "Dice",
          "Razor",
        ],
        SEXUALITIES = ["Straight", "Straight", "Straight", "Gay", "Bisexual"],
        JUV_CRIMES = [
          "Keying a Car",
          "Shoplifting",
          "Vandalism",
          "Graffiti",
          "Assault",
          "Underage Drinking",
          "Joyriding",
          "Arson",
          "Burglary",
          "Pickpocketing",
          "Breaking and Entering",
          "Petty Theft",
          "Car Theft",
          "Bullying",
          "Trespassing",
          "Possession",
          "Setting Off Fireworks",
          "Egging a Police Car",
        ],
        inmateAge = (e) =>
          e.juv ? Math.max(12, Math.min(17, state.age + e.ageOffset)) : Math.max(18, state.age + e.ageOffset);
      function newInmate() {
        if (state.prison && state.prison.juv) {
          const e = "m",
            t = Math.max(12, Math.min(17, state.age + rint(-3, 3)));
          return {
            name: `${uname(e)} ${ulast()}`,
            g: e,
            juv: !0,
            ageOffset: t - state.age,
            look: randomLook(e, t),
            rel: rint(0, 10),
            crazy: rint(5, 98),
            size: rint(10, 80),
            respect: rint(5, 70),
            sexuality: any(SEXUALITIES),
            gang: null,
            crime: any(JUV_CRIMES),
          };
        }
        const e = Math.max(18, state.age + rint(-12, 25)),
          t = uname("m");
        return {
          name: chance(0.35) ? any(INMATE_NICK) : chance(0.5) ? `${any(INMATE_ADJ)} ${t}` : t,
          g: "m",
          ageOffset: e - state.age,
          look: randomLook("m", e),
          rel: rint(2, 12),
          crazy: rint(5, 98),
          size: rint(10, 95),
          respect: rint(5, 90),
          sexuality: any(SEXUALITIES),
          gang: chance(0.6) ? any(GANGS.filter((t) => e >= 60 || "Wrinkly Sneaks" !== t[0]))[0] : null,
          crime: capFirst(
            any([
              "voluntary manslaughter",
              "armed robbery",
              "murder",
              "arson",
              "drug trafficking",
              "grand theft auto",
              "burglary",
              "assault",
              "fraud",
              "kidnapping",
              "tax evasion",
              "extortion",
            ]),
          ),
        };
      }
      const yardCrowd = () => {
        const e = [];
        for (; e.length < 11; ) {
          const t = newInmate();
          e.some((e) => e.name === t.name) || e.push(t);
        }
        return e;
      };
      function openPrison() {
        const e = state.prison;
        if (!e) return;
        syncProfile(),
          (sTitle.textContent = e.juv ? "JUVIE" : "PRISON"),
          (sSub.style.display = "none"),
          (sBack.innerHTML = X_ICON),
          (sBack.onclick = () => screen.classList.remove("open"));
        const t = (state.lovers || []).find((e) => !e.dead),
          a = (e, t, a, o, n = DOTS, s) =>
            `<div class="row${s ? " dis locked" : ""}" data-p="${e}"><img src="prison/${t}.png"><div class="t"><b>${a}</b>${o}</div>${s ? "" : n}</div>`,
          o = (e) => `<span>${e}</span>`;
        (sList.innerHTML =
          a("sentence", "sentence", "Sentence", sBar("Behavior", e.behavior)) +
          (state.jailCardUsed
            ? ""
            : a("card", "card", "Get Out Of Jail Free Card", o("Get out of jail whenever you want!"))) +
          '<div class="sec">Activities</div>' +
          a("appeal", "appeal", "Appeal", o("Appeal your sentence")) +
          a("bribe", "bribe", "Bribe", o("Bribe the guards")) +
          (e.juv
            ? ""
            : a("conjugal", "conjugal", "Conjugal Visit", o("Arrange a conjugal visit"), DOTS, !t)) +
          a("cry", "cry", "Cry", o("Let it all out")) +
          a("escape", "escape", "Escape", o("Attempt to escape")) +
          a("gangs", "gangs", "Gangs", o(e.gang ? `Member of the ${e.gang}` : "Join a gang"), CHEV) +
          a("infirmary", "infirmary", "Infirmary", o("Seek medical attention")) +
          a("letter", "letter", "Letter", o("Send someone a letter"), CHEV) +
          a("mind", "mind", "Mind & Body", o("Pass some time productively"), CHEV) +
          a("jobs", "jobs", "Prison Jobs", o(e.job ? e.job[0] : "Get a prison job"), CHEV) +
          a("yard", "yard", "Prison Yard", sBar("Respect", e.respect), CHEV) +
          a("riot", "riot", "Riot", o("Start a riot")) +
          a("tm", "tm", "Time Machine", o("Travel back in time")) +
          '<div class="act-surrender" id="prSurrender"><img src="prison/surrender.png" alt=""><span>Surrender...</span></div>'),
          sList.querySelectorAll("[data-p]").forEach(
            (e) =>
              (e.onclick = () => {
                e.classList.contains("dis") || prisonAction(e.dataset.p);
              }),
          ),
          (document.getElementById("prSurrender").onclick = () =>
            tagCard({
              tag: "Surrender",
              iconSrc: "prison/surrender.png",
              title: "Surrender",
              lead: "Are you sure you want to give up on this life?",
              surprise: !1,
              choices: [
                [
                  "Surrender",
                  () => {
                    screen.classList.remove("open"), die("surrender");
                  },
                ],
                ["Never mind", () => {}],
              ],
            })),
          (sList.scrollTop = 0),
          screen.classList.add("open");
      }
      const prRes = (e, t, a) => {
        a && say(a), screen.classList.remove("open"), renderStats(), notice(e, t);
      };
      function prisonAction(e) {
        const t = state.prison,
          a = state.stats,
          o = (e) => t.did[e] !== state.age && ((t.did[e] = state.age), !0);
        if ("sentence" === e)
          return jCard({
            tag: "Prison",
            brick: !0,
            iconSrc: "prison/sentence.png",
            title: "Sentence",
            close: !0,
            rows: [
              ["Crime", capFirst(t.crime)],
              ["Sentence", t.death ? `Death (${t.death.how})` : yrs(t.years)],
              ["Time Served", yrs(t.served)],
              t.death
                ? ["Execution Date", `${ordN(t.death.age)} Birthday`]
                : ["Time Left", yrs(Math.max(1, t.years - t.served))],
              ["Prison", t.name],
              ["Prison Security", t.sec],
            ],
            bars: [["Behavior", t.behavior]],
          });
        if ("card" === e)
          return iosConfirm(
            "Get Out Of Jail Free",
            "Use your Get Out Of Jail Free Card to walk out of prison right now?",
            () => {
              (state.jailCardUsed = !0),
                release("I used my Get Out Of Jail Free Card and walked out of prison!", "Freedom!");
            },
          );
        if ("appeal" === e) {
          if (t.did.appeal === state.age)
            return prRes("Appeal", "You've already appealed your sentence this year.");
          const e = Math.max(1e3, 400 * (t.death ? 30 : t.years)),
            a = [...LAW_FIRMS].sort(() => Math.random() - 0.5).slice(0, 3),
            o = [
              [a[0], ep(Math.round(e * (0.8 + 0.4 * Math.random()))), 0.1],
              [a[1], ep(Math.round(e * (3 + Math.random()))), 0.2],
              [a[2], ep(Math.round(e * (20 + 10 * Math.random()))), 0.38],
            ];
          return jCard({
            tag: "Prison",
            brick: !0,
            iconSrc: "prison/appeal.png",
            title: "Appeal",
            close: !0,
            lead: "Which local law firm will you hire to appeal your sentence?",
            rows: o.map(([e, t]) => [e, usd(t)]),
            choices: o.map(([e, a, o]) => [
              e,
              () =>
                state.money < a
                  ? notice(
                      "Flat broke",
                      `You don't have enough money to hire ${e}.<br><br>${state.money ? "You can't afford them." : "You are broke."}`,
                      null,
                      !1,
                      brokeRows(a),
                    )
                  : ((state.money -= a),
                    (t.did.appeal = state.age),
                    chaChing(),
                    crimeSnd("Stamp"),
                    chance(o + (t.behavior - 50) / 400)
                      ? t.death
                        ? ((t.death = null),
                          (t.years = t.served + rint(15, 30)),
                          (t.sec = "Maximum"),
                          prRes(
                            "Sentence commuted",
                            `${e} got your death sentence commuted to ${yrs(t.years - t.served)} in prison!`,
                            "My death sentence was commuted on appeal.",
                          ))
                        : (addSuit({
                            name: `${state.city || COUNTRIES[state.country][1]} Police Department`,
                            who: "Police Department",
                            reason: "wrongful imprisonment",
                            org: !0,
                            strength: 0.5,
                            scale: localPrice(Math.max(5e4, 6e4 * t.served)),
                          }),
                          void release(
                            `I hired ${e} to appeal my sentence, and my conviction was overturned!`,
                            "Appeal granted",
                          ))
                      : prRes(
                          "Appeal denied",
                          `${e} appealed your sentence, but the judge denied it.`,
                          `I hired ${e} to appeal my sentence. It was denied.`,
                        )),
            ]),
          });
        }
        if ("bribe" === e) {
          if (t.death)
            return prRes(
              "Bribe",
              "The guards on death row laughed at your bribe.",
              "I tried to bribe a guard on death row. He laughed at me.",
            );
          const e = Math.max(5e4, 100 * Math.round(state.money / 100)),
            a = Math.max(100, Math.min(100 * Math.round(state.money / 2 / 100), e) || 5e3);
          ev.innerHTML = `<div class="jcw"><div class="jm-tag brick" style="margin-top:12px">Prison</div>\n        <h4><img src="prison/bribe.png" alt=""><span>Bribe</span></h4>\n        <div class="lead">How much will you offer the guards as a bribe to let you go?</div>\n        <div class="gm-row"><span class="hr-lab" style="margin:0">Bribe</span><b id="brAmt">${usd(a)}</b></div>\n        <input type="range" class="gm-range" id="brRange" min="100" max="${e}" step="100" value="${a}">\n        <button class="jm-apply ev-btn" id="brGo">Offer the bribe</button><button class="jm-apply ev-btn" id="brNo">Actually, never mind</button>\n        <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div></div>`;
          const o = document.getElementById("brRange");
          o.oninput = () => (document.getElementById("brAmt").textContent = usd(+o.value));
          const n = () => evWrap.classList.remove("open"),
            s = (e) => {
              if ((n(), state.money < e))
                return prRes(
                  "Broke",
                  "You don't have that kind of money. The guards laughed at you.",
                  "I tried to bribe a prison guard with money I didn't have.",
                );
              const a = { Minimum: 5e3, Medium: 4e4, Maximum: 2e5 }[t.sec] * (t.years / 5 + 0.5);
              if (chance(0.7 * Math.min(0.85, e / a)))
                return (
                  (state.money -= e),
                  chaChing(),
                  crimeSnd("BribeReleaseJailedCartelMember"),
                  release(`I bribed a guard with ${usd(e)} and walked out of prison!`, "Bribe accepted")
                );
              (t.behavior = clamp(t.behavior - 15)),
                (t.years += chance(0.5) ? 1 : 0),
                prRes(
                  "Now they wanna be righteous",
                  `You tried to bribe the guards ${usd(e)}!<br><br>They reported you to the warden!`,
                  `I tried to bribe a prison guard with ${usd(e)}, but I was reported.`,
                );
            };
          return (
            (document.getElementById("brGo").onclick = () => s(+o.value)),
            (document.getElementById("brNo").onclick = n),
            (ev.querySelector(".ev-surprise").onclick = () =>
              chance(0.5) ? s(100 * rint(1, Math.max(1, e / 100))) : n()),
            evWrap.classList.add("open")
          );
        }
        if ("conjugal" === e) {
          const e = (state.lovers || []).find((e) => !e.dead);
          return o("conjugal")
            ? ((a.Happiness = clamp(a.Happiness + rint(8, 15))),
              prRes(
                "Conjugal Visit",
                `You had a conjugal visit with ${e.first}. You feel a lot better.`,
                `I had a conjugal visit with ${e.first}.`,
              ))
            : prRes("Conjugal Visit", "You've already had a conjugal visit this year.");
        }
        if ("cry" === e)
          return (
            (a.Happiness = clamp(a.Happiness + rint(1, 4))),
            (t.respect = clamp(t.respect - rint(0, 4))),
            prRes(
              "Cry",
              any([
                "You cried yourself to sleep in your cell.",
                "You sobbed into your pillow. A few inmates heard you.",
                "You let it all out. You feel a little better.",
              ]),
              "I cried in my prison cell.",
            )
          );
        if ("escape" === e)
          return o("escape")
            ? escapeGame()
            : prRes(
                "Escape",
                "You've already tried to escape this year. The guards are watching you closely.",
              );
        if ("gangs" === e) return openGangs();
        if ("infirmary" === e) {
          const e = a.Health < 80;
          return (
            e && (a.Health = clamp(a.Health + rint(5, 15))),
            prRes(
              "Infirmary",
              e
                ? "The prison doctor patched you up. You feel a little better."
                : "The prison doctor said there is nothing wrong with you and sent you back to your cell.",
              "I went to the prison infirmary.",
            )
          );
        }
        return "letter" === e
          ? openLetter()
          : "mind" === e
            ? openMindBody()
            : "jobs" === e
              ? openPrisonJobs()
              : "yard" === e
                ? openYard()
                : "riot" === e
                  ? iosConfirm("Confirm", "Are you sure you want to try to start a riot?", () => {
                      if (!o("riot"))
                        return prRes("Riot", "The prison is still on lockdown from your last riot.");
                      riotGame();
                    })
                  : "tm" === e
                    ? (screen.classList.remove("open"), openTimeMachine())
                    : void 0;
      }

      // =============================================================================================
      // 5. PRISON MINIGAMES (ESCAPE, YARD FIGHTS, RIOT), PRISON EVENTS AND PAROLE
      // =============================================================================================
      function makeMaze(e) {
        for (let t = 0; t < 400; t++) {
          const t = Array.from({ length: e }, () => Array(e).fill(!1)),
            a = Array.from({ length: e }, () => Array(e).fill(!1)),
            o = Math.round(e * e * (0.3 + 0.12 * Math.random()));
          for (let n = 0; n < o; n++) {
            const o = chance(0.5),
              n = rint(1, 3);
            let s = rint(0, e - 1),
              r = rint(0, e - 1);
            for (let i = 0; i < n; i++)
              o ? (r < e - 1 && s < e && (t[s][r] = !0), s++) : (s < e - 1 && r < e && (a[s][r] = !0), r++);
          }
          const n = rint(0, 3),
            s = chance(0.5) ? 0 : e - 1,
            r =
              0 === n
                ? { r: 0, c: s, dr: -1, dc: 0 }
                : 1 === n
                  ? { r: e - 1, c: s, dr: 1, dc: 0 }
                  : 2 === n
                    ? { r: s, c: 0, dr: 0, dc: -1 }
                    : { r: s, c: e - 1, dr: 0, dc: 1 },
            i = { N: e, vW: t, hW: a, ex: r },
            l = { r: rint(0, e - 1), c: rint(0, e - 1) },
            c = { r: rint(0, e - 1), c: rint(0, e - 1) };
          if (
            Math.abs(l.r - r.r) + Math.abs(l.c - r.c) < e - 1 ||
            Math.abs(l.r - c.r) + Math.abs(l.c - c.c) < 3
          )
            continue;
          const d = solveMaze(i, l, c);
          if (d && d >= e + 1 && d <= 4 * e) return { ...i, p: l, g: c };
        }
        return null;
      }
      const mzBlocked = (e, t, a, o, n) => {
          const s = t + o,
            r = a + n;
          return (
            s < 0 || r < 0 || s >= e.N || r >= e.N || (n ? e.vW[t][Math.min(a, r)] : e.hW[Math.min(t, s)][a])
          );
        },
        guardStep = (e, t, a) => {
          if (t.c !== a.c) {
            const o = a.c > t.c ? 1 : -1;
            if (!mzBlocked(e, t.r, t.c, 0, o)) return { r: t.r, c: t.c + o };
          }
          if (t.r !== a.r) {
            const o = a.r > t.r ? 1 : -1;
            if (!mzBlocked(e, t.r, t.c, o, 0)) return { r: t.r + o, c: t.c };
          }
          return t;
        };
      function solveMaze(e, t, a) {
        const o = (e, t) => `${e.r},${e.c},${t.r},${t.c}`,
          n = new Set([o(t, a)]);
        let s = [[t, a]],
          r = 0;
        for (; s.length && r < 80; ) {
          r++;
          const t = [];
          for (const [a, i] of s)
            for (const [s, l] of [
              [-1, 0],
              [1, 0],
              [0, -1],
              [0, 1],
            ]) {
              if (a.r === e.ex.r && a.c === e.ex.c && s === e.ex.dr && l === e.ex.dc) return r;
              if (mzBlocked(e, a.r, a.c, s, l)) continue;
              const c = { r: a.r + s, c: a.c + l };
              if (c.r === i.r && c.c === i.c) continue;
              let d = guardStep(e, i, c);
              if (d.r === c.r && d.c === c.c) continue;
              if (((d = guardStep(e, d, c)), d.r === c.r && d.c === c.c)) continue;
              const u = o(c, d);
              n.has(u) || (n.add(u), t.push([c, d]));
            }
          s = t;
        }
        return 0;
      }
      function escapeGame() {
        const e = state.prison,
          t = e.juv ? 6 : { Minimum: 6, Medium: 7, Maximum: 8 }[e.sec] + (e.death, 0),
          a = makeMaze(t);
        if (!a) return prRes("Escape", "The guards are on high alert. There is no way out this year.");
        let o = { ...a.p },
          n = { ...a.g },
          s = !1,
          r = !1;
        screen.classList.remove("open");
        const i = phoneEl.classList.contains("dark");
        (ev.innerHTML = `<div class="jcw esc">\n      <div class="jm-tag brick" style="margin-top:12px">Prison</div>\n      <h4><img src="prison/sentence.png" alt=""><span>Escape</span></h4>\n      <div class="lead">The guard moves twice for every move you make! He will only make moves towards you and will try to walk horizontally first.</div>\n      <canvas class="esc-board" width="640" height="640"></canvas>\n      <div class="esc-pad" style="background-image:url(prison/esc/${i ? "pad-dm" : "pad"}.png)">\n        <img data-d="up" src="prison/esc/btn-up.png" alt="Up"><img data-d="left" src="prison/esc/btn-left.png" alt="Left">\n        <img data-d="right" src="prison/esc/btn-right.png" alt="Right"><img data-d="down" src="prison/esc/btn-down.png" alt="Down"></div>\n      <div class="esc-give">Surrender</div></div>`),
          ev.classList.remove("death18"),
          (ev.style.overflow = "");
        const l = ev.querySelector(".esc-board").getContext("2d"),
          c = 640 / (t + 1.9),
          d = 0.95 * c,
          u = { exit: new Image(), guard: new Image() };
        (u.exit.src = "prison/esc/Exit.png"), (u.guard.src = "prison/police.png");
        const h = document.querySelector(".phone > .profile canvas.avatar"),
          p = (e) => d + e * c,
          m = (e) => d + e * c;
        function f(e) {
          l.clearRect(0, 0, 640, 640);
          const s = a.ex,
            r = p(s.c) + s.dc * c,
            i = m(s.r) + s.dr * c;
          (l.fillStyle = "#b4c8d3"),
            l.fillRect(r + (s.dc ? 0 : 4), i + (s.dr ? 0 : 4), c - (s.dc ? 0 : 8), c - (s.dr ? 0 : 8));
          for (let e = 0; e < t; e++)
            for (let a = 0; a < t; a++)
              (l.fillStyle = (e + a) % 2 ? "#7f8d9a" : "#b4c8d3"), l.fillRect(p(a), m(e), c, c);
          (l.strokeStyle = "rgba(255,255,255,.75)"), (l.lineWidth = 2);
          for (let e = 1; e < t; e++)
            l.beginPath(),
              l.moveTo(p(e), m(0)),
              l.lineTo(p(e), m(t)),
              l.stroke(),
              l.beginPath(),
              l.moveTo(p(0), m(e)),
              l.lineTo(p(t), m(e)),
              l.stroke();
          (l.strokeStyle = "#111"), (l.lineWidth = 6), (l.lineCap = "square");
          const d = (e, t, a, o) => {
            l.beginPath(), l.moveTo(e, t), l.lineTo(a, o), l.stroke();
          };
          for (let e = 0; e < t; e++)
            (-1 === s.dr && s.c === e) || d(p(e), m(0), p(e + 1), m(0)),
              (1 === s.dr && s.c === e) || d(p(e), m(t), p(e + 1), m(t)),
              (-1 === s.dc && s.r === e) || d(p(0), m(e), p(0), m(e + 1)),
              (1 === s.dc && s.r === e) || d(p(t), m(e), p(t), m(e + 1));
          if (((l.lineWidth = 3), s.dr)) {
            const e = s.dr < 0 ? m(0) - c : m(t) + c;
            d(p(s.c) + 4, m(s.dr < 0 ? 0 : t), p(s.c) + 4, e),
              d(p(s.c + 1) - 4, m(s.dr < 0 ? 0 : t), p(s.c + 1) - 4, e),
              d(p(s.c) + 4, e, p(s.c + 1) - 4, e);
          } else {
            const e = s.dc < 0 ? p(0) - c : p(t) + c;
            d(p(s.dc < 0 ? 0 : t), m(s.r) + 4, e, m(s.r) + 4),
              d(p(s.dc < 0 ? 0 : t), m(s.r + 1) - 4, e, m(s.r + 1) - 4),
              d(e, m(s.r) + 4, e, m(s.r + 1) - 4);
          }
          l.lineWidth = 6;
          for (let e = 0; e < t; e++)
            for (let o = 0; o < t; o++)
              o < t - 1 && a.vW[e][o] && d(p(o + 1), m(e), p(o + 1), m(e + 1)),
                e < t - 1 && a.hW[e][o] && d(p(o), m(e + 1), p(o + 1), m(e + 1));
          u.exit.complete && l.drawImage(u.exit, r + 0.18 * c, i + 0.18 * c, 0.64 * c, 0.64 * c),
            (l.fillStyle = e ? "#d9372b" : "#3fb549"),
            l.fillRect(p(o.c) + 3, m(o.r) + 3, c - 6, c - 6),
            h && l.drawImage(h, p(o.c) + 0.1 * c, m(o.r) + 0.1 * c, 0.8 * c, 0.8 * c),
            u.guard.complete &&
              l.drawImage(u.guard, p(n.c) + 0.14 * c, m(n.r) + 0.14 * c, 0.72 * c, 0.72 * c);
        }
        (u.exit.onload = u.guard.onload = () => f()), f();
        const g = (t) => {
            (r = !0),
              document.removeEventListener("keydown", b),
              setTimeout(
                () => {
                  if ((evWrap.classList.remove("open"), t))
                    return (
                      (e.respect = clamp(e.respect + 30)),
                      crimeSnd("Footstep1"),
                      release(`I escaped from ${e.name}! I'm free.`, "Escaped!")
                    );
                  crimeSnd("Cops"),
                    (e.years += rint(1, 3)),
                    (e.behavior = clamp(e.behavior - 25)),
                    prRes(
                      "Caught",
                      "The guard caught you trying to escape! Your sentence has been extended.",
                      "I tried to escape from prison, but a guard caught me. My sentence was extended.",
                    );
                },
                t ? 250 : 650,
              );
          },
          y = (e) => {
            if (s || r) return;
            const [t, i] = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[e];
            if (o.r === a.ex.r && o.c === a.ex.c && t === a.ex.dr && i === a.ex.dc)
              return (o = { r: o.r + t, c: o.c + i }), f(), g(!0);
            if (!mzBlocked(a, o.r, o.c, t, i)) {
              if (((o = { r: o.r + t, c: o.c + i }), play("choice"), o.r === n.r && o.c === n.c))
                return f(!0), g(!1);
              (s = !0),
                f(),
                setTimeout(() => {
                  if (((n = guardStep(a, n, o)), f(n.r === o.r && n.c === o.c), n.r === o.r && n.c === o.c))
                    return (s = !1), g(!1);
                  setTimeout(() => {
                    n = guardStep(a, n, o);
                    const e = n.r === o.r && n.c === o.c;
                    f(e), (s = !1), e && g(!1);
                  }, 170);
                }, 170);
            }
          },
          b = (e) => {
            const t = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[e.key];
            t && evWrap.classList.contains("open") && (e.preventDefault(), y(t));
          };
        document.addEventListener("keydown", b),
          ev.querySelectorAll(".esc-pad img").forEach((e) => (e.onclick = () => y(e.dataset.d))),
          (ev.querySelector(".esc-give").onclick = () => {
            r ||
              ((r = !0),
              document.removeEventListener("keydown", b),
              evWrap.classList.remove("open"),
              prRes(
                "Surrendered",
                "You gave up on your escape and went back to your cell.",
                "I tried to escape from prison, but I gave up.",
              ));
          }),
          evWrap.classList.add("open");
      }
      function openGangs() {
        const e = state.prison;
        (sTitle.textContent = "GANGS"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openPrison),
          (sList.innerHTML = GANGS.map(
            ([t, a, o], n) =>
              `<div class="row" data-g="${n}"><img class="gang" src="prison/${a}.png"><div class="t"><b>${t}</b><span>${e.gang === t ? "Your gang" : o}</span></div>${DOTS}</div>`,
          ).join("")),
          sList.querySelectorAll("[data-g]").forEach(
            (t) =>
              (t.onclick = () => {
                const [a, o, , n, s, r] = GANGS[+t.dataset.g];
                if (e.gang === a)
                  return jCard({
                    tag: "Prison",
                    brick: !0,
                    iconSrc: `prison/${o}.png`,
                    title: a,
                    close: !0,
                    lead: `You are a member of the ${a}.`,
                    choices: [
                      [
                        `Leave the ${a}`,
                        () => {
                          (e.gang = null),
                            (e.respect = clamp(e.respect - 10)),
                            prRes("Left", `You left the ${a}.`, `I left the ${a} prison gang.`);
                        },
                      ],
                    ],
                  });
                jCard({
                  tag: "Prison",
                  brick: !0,
                  iconSrc: `prison/${o}.png`,
                  title: a,
                  close: !0,
                  lead: `Attempt to join the ${a} today!<br><br>${s}`,
                  bars: [["Notoriety", n, barCol(100 - n)]],
                  choices: [
                    [
                      `Join the ${a}`,
                      () => {
                        if (e.respect + rint(-4, 4) < n || (r && !r()))
                          return prRes(
                            "Rejected",
                            `The ${a} rejected you. You aren't ${n >= 60 ? "respected" : "impressive"} enough to join.`,
                            `I tried to join the ${a} prison gang, but they rejected me.`,
                          );
                        (e.gang = a),
                          (e.respect = clamp(e.respect + 8)),
                          crimeSnd("GangWar"),
                          prRes(
                            "Welcome",
                            `You are now a member of the ${a}!`,
                            `I joined the ${a} prison gang.`,
                          );
                      },
                    ],
                  ],
                });
              }),
          ),
          (sList.scrollTop = 0);
      }
      function openPrisonJobs() {
        const e = state.prison;
        (sTitle.textContent = "PRISON JOBS"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openPrison),
          (sList.innerHTML = PRISON_JOBS.map(
            ([t, a, o], n) =>
              `<div class="row" data-j="${n}"><img src="prison/${a}.png"><div class="t"><b>${t}</b><span class="pj-pay">${e.job && e.job[0] === t ? "Your job · " : ""}${cur()}${o}/day</span></div>${DOTS}</div>`,
          ).join("")),
          sList.querySelectorAll("[data-j]").forEach(
            (t) =>
              (t.onclick = () => {
                const a = PRISON_JOBS[+t.dataset.j];
                if (e.job && e.job[0] === a[0])
                  return jCard({
                    tag: "Prison",
                    brick: !0,
                    iconSrc: `prison/${a[1]}.png`,
                    title: a[0],
                    close: !0,
                    rows: [["Salary", `${cur()}${a[2]}/day`]],
                    choices: [
                      [
                        "Quit",
                        () => {
                          (e.job = null),
                            prRes(
                              "Quit",
                              `You quit your prison job as ${/^[aeiou]/i.test(a[0]) ? "an" : "a"} ${a[0].toLowerCase()}.`,
                              "I quit my prison job.",
                            );
                        },
                      ],
                    ],
                  });
                jCard({
                  tag: "Prison",
                  brick: !0,
                  iconSrc: `prison/${a[1]}.png`,
                  title: a[0],
                  close: !0,
                  lead: `Apply for a job as ${/^[aeiou]/i.test(a[0]) ? "an" : "a"} ${a[0].toLowerCase()}?`,
                  rows: [["Salary", `${cur()}${a[2]}/day`]],
                  choices: [
                    [
                      "Apply",
                      () =>
                        "Tutor" === a[0] && state.stats.Smarts < 60
                          ? prRes("Rejected", "You aren't smart enough to tutor other inmates.")
                          : chance(0.35 + e.behavior / 160)
                            ? ((e.job = a),
                              (e.behavior = clamp(e.behavior + 5)),
                              void prRes(
                                "Hired",
                                `You got the job! You are now a prison ${a[0].toLowerCase()}.`,
                                `I got a prison job as ${/^[aeiou]/i.test(a[0]) ? "an" : "a"} ${a[0].toLowerCase()}.`,
                              ))
                            : prRes(
                                "Rejected",
                                `The warden rejected your application for the ${a[0].toLowerCase()} job.`,
                                `I applied to be a prison ${a[0].toLowerCase()}, but I was rejected.`,
                              ),
                    ],
                  ],
                });
              }),
          ),
          (sList.scrollTop = 0);
      }
      function openMindBody() {
        (sTitle.textContent = "MIND & BODY"), (sBack.innerHTML = BACK_ICON), (sBack.onclick = openPrison);
        (sList.innerHTML = [
          ["library", "m-book", "Library", "Read a book"],
          ["gym", "m-weights", "Workout", "Lift weights in the yard"],
          ["meditate", "mind", "Meditate", "Find inner peace"],
          ["pray", "m-pray", "Pray", "Talk to a higher power"],
        ]
          .map(
            ([e, t, a, o]) =>
              `<div class="row" data-m="${e}"><img src="prison/${t}.png"><div class="t"><b>${a}</b><span>${o}</span></div>${DOTS}</div>`,
          )
          .join("")),
          sList.querySelectorAll("[data-m]").forEach(
            (e) =>
              (e.onclick = () => {
                const t = state.stats,
                  a = state.prison,
                  o = e.dataset.m;
                return a.did["m" + o] === state.age
                  ? prRes(e.querySelector("b").textContent, "You've already done that this year.")
                  : ((a.did["m" + o] = state.age),
                    "library" === o
                      ? ((t.Smarts = clamp(t.Smarts + rint(2, 6))),
                        prRes(
                          "Library",
                          `You read ${any(["a mystery novel", "a law textbook", "a book about birds", "an encyclopedia", "a self-help book"])} in the prison library.`,
                          "I read a book in the prison library.",
                        ))
                      : "gym" === o
                        ? ((t.Health = clamp(t.Health + rint(2, 6))),
                          (t.Looks = clamp(t.Looks + rint(0, 3))),
                          (a.respect = clamp(a.respect + rint(1, 5))),
                          prRes(
                            "Workout",
                            "You pumped iron in the prison yard. The other inmates noticed.",
                            "I worked out in the prison yard.",
                          ))
                        : "meditate" === o
                          ? ((t.Happiness = clamp(t.Happiness + rint(3, 8))),
                            prRes(
                              "Meditate",
                              "You meditated in your cell and found a little peace.",
                              "I meditated in my prison cell.",
                            ))
                          : ((t.Happiness = clamp(t.Happiness + rint(1, 5))),
                            void prRes(
                              "Pray",
                              "You prayed in your cell. You feel a little more at peace.",
                              "I prayed in my prison cell.",
                            )));
              }),
          ),
          (sList.scrollTop = 0);
      }
      function openLetter() {
        (sTitle.textContent = "LETTER"), (sBack.innerHTML = BACK_ICON), (sBack.onclick = openPrison);
        const e = victims();
        (sList.innerHTML = e.length
          ? e
              .map(
                (e, t) =>
                  `<div class="row" data-l="${t}"><img src="prison/letter.png"><div class="t"><b>${e.name}</b><span>${e.title}</span></div>${DOTS}</div>`,
              )
              .join("")
          : '<div class="row"><div class="t"><b>Nobody to write to</b><span>You have no one left on the outside.</span></div></div>'),
          sList.querySelectorAll("[data-l]").forEach(
            (t) =>
              (t.onclick = () => {
                const a = e[+t.dataset.l];
                (state.stats.Happiness = clamp(state.stats.Happiness + rint(1, 3))),
                  prRes(
                    "Letter",
                    `You sent a letter from prison to ${a.rel}, ${a.name.split(" ")[0]}.`,
                    `I sent a letter to ${a.rel.replace("your ", "my ")}, ${a.name.split(" ")[0]}.`,
                  );
              }),
          ),
          (sList.scrollTop = 0);
      }
      function openYard() {
        const e = state.prison;
        (e.inmates ||= yardCrowd()),
          (sTitle.textContent = "PRISON YARD"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openPrison);
        const t = inmateAge;
        (sList.innerHTML = e.inmates
          .map(
            (e, t) =>
              `<div class="row" data-y="${t}"><div class="inmate" data-f="${t}"><img src="prison/bars.png" alt=""></div><div class="t"><b>${e.name}</b>${sBar("Relationship", e.rel)}</div>${DOTS}</div>`,
          )
          .join("")),
          sList.querySelectorAll(".inmate").forEach((a) => {
            const o = e.inmates[+a.dataset.f];
            a.prepend(npcFace(o.look, o.g, t(o), moodOf(o.rel)));
          }),
          sList
            .querySelectorAll("[data-y]")
            .forEach((t) => (t.onclick = () => inmateCard(e.inmates[+t.dataset.y]))),
          (sList.scrollTop = 0);
      }
      function inmateCard(e) {
        const t = state.prison,
          a = state.stats,
          o = inmateAge(e),
          n = "f" === e.g ? "her" : "him",
          s = "f" === e.g ? "She" : "He",
          r = e.juv
            ? [
                ["Name", e.name],
                ["Age", o],
                ["Crime", e.crime],
              ]
            : [
                ["Name", e.name],
                ["Age", o],
                ["Sexuality", e.sexuality],
              ];
        e.juv || (e.gang && r.push(["Gang", e.gang]), r.push(["Crime", e.crime]));
        const i = (e, t, a) => {
          prRes(e, t, a);
        };
        jCard({
          tag: "Prisoner",
          brick: !0,
          person: { name: e.name, look: e.look, g: e.g, age: o, mood: moodOf(e.rel) },
          iconSrc: "prison/profile.png",
          title: "Profile",
          close: !0,
          rows: r,
          bars: e.juv
            ? [
                ["Relationship", e.rel],
                ["Craziness", e.crazy, barCol(100 - e.crazy)],
                ["Respect", e.respect],
              ]
            : [
                ["Relationship", e.rel],
                ["Craziness", e.crazy, barCol(100 - e.crazy)],
                ["Size", e.size],
                ["Respect", e.respect],
              ],
          choices: [
            [
              `Mess with ${n}`,
              () => {
                if (chance(e.crazy / 140))
                  return (
                    (a.Health = clamp(a.Health - rint(5, 20))),
                    hurt(),
                    (e.rel = Math.max(0, e.rel - 10)),
                    i(
                      "Bad idea",
                      `You messed with ${e.name}, who snapped and beat you up!`,
                      `I messed with ${e.name} in the prison yard. ${s} beat me up.`,
                    )
                  );
                (t.respect = clamp(t.respect + rint(1, 5))),
                  (e.rel = Math.max(0, e.rel - 5)),
                  i(
                    "Gotcha",
                    `You ${any(["stole the pudding off the tray of", "tripped", "spat in the soup of", "hid the slippers of"])} ${e.name}. The other inmates laughed.`,
                    `I messed with ${e.name} in the prison yard.`,
                  );
              },
            ],
            [
              `Compliment ${n}`,
              () => {
                e.rel = Math.min(100, e.rel + rint(4, 12));
                const t = "f" === e.g ? "her" : "his",
                  a = "f" === e.g ? "she" : "he";
                i(
                  "Compliment",
                  `You told ${e.name} that ${any([`${t} tattoos are sick`, `${a} has a nice smile`, `${a} looks strong`, `${a} is a great cellmate`])}.`,
                  `I complimented ${e.name}.`,
                );
              },
            ],
            [
              `Attack ${n}`,
              () =>
                setTimeout(
                  () =>
                    iosConfirm("Confirm", `Are you sure you want to attack ${e.name}?`, () => yardAttack(e)),
                  60,
                ),
            ],
            [
              `Insult ${n}`,
              () => {
                (e.rel = Math.max(0, e.rel - rint(5, 15))),
                  (t.respect = clamp(t.respect + rint(0, 3))),
                  i(
                    "Insult",
                    `You called ${e.name} ${any(["a sad excuse for a criminal", "a snitch", "a waste of space", "a pathetic loser", "ugly"])}.`,
                    `I insulted ${e.name}.`,
                  );
              },
            ],
          ],
        });
      }
      const GANG_HITS = [
        "They snapped your adam's apple.",
        "They whacked your ankle.",
        "They cracked your ribs.",
        "They broke your nose.",
        "They stomped on your hand.",
        "They knocked out two of your teeth.",
        "They slammed your head into the wall.",
        "They kicked you in the kidneys.",
        "They dislocated your shoulder.",
      ];
      function yardAttack(e) {
        const t = state.prison,
          a = state.stats,
          o = "f" === e.g ? "her" : "him",
          n = "f" === e.g ? "Her" : "His",
          s = "f" === e.g ? "she" : "he";
        ev.classList.remove("death18"),
          (ev.innerHTML = `<div class="jcw"><div class="jm-tag brick" style="margin-top:12px">Prison</div><h4><img src="kid/fist.png" alt=""><span>Attack</span></h4>\n      <div class="lead">How will you attack ${e.name}?</div>\n      <label class="hr-lab">Pick your move:</label><div class="hr-sel"><select id="yaMove">${CLUB_FIGHT_MOVES.map((e) => `<option>${e}</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your target:</label><div class="hr-sel"><select id="yaTarget">${ATTACK_TARGETS.map((e) => `<option value="${e}">${n} ${e}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="yaGo">Attack ${o}</button></div>`),
          evWrap.classList.add("open"),
          (document.getElementById("yaGo").onclick = () => {
            const o = document.getElementById("yaMove").value.toLowerCase(),
              n = document.getElementById("yaTarget").value;
            if (
              (evWrap.classList.remove("open"),
              screen.classList.remove("open"),
              crimeSnd("GangWar"),
              (t.fights = (t.fights || 0) + 1),
              (t.behavior = clamp(t.behavior - 8)),
              e.gang && chance(0.35))
            ) {
              const o = [...GANG_HITS].sort(() => Math.random() - 0.5).slice(0, rint(2, 3));
              return (
                (a.Health = clamp(a.Health - rint(30, 60))),
                (t.respect = clamp(t.respect - rint(3, 8))),
                renderStats(),
                [0, 380, 760].forEach((e) => setTimeout(hurt, e)),
                say(`I attacked ${e.name} and got beaten by the ${e.gang} gang.`),
                setTimeout(
                  () =>
                    notice(
                      "Takes a whole gang, huh?",
                      `You have been beaten by the ${e.gang} gang for messing with one of their members!<br><br>${o.join("<br>")}`,
                      () => {
                        (a.Health <= 0 || chance(0.4)) && die(`a beating from the ${e.gang} gang`);
                      },
                      !0,
                    ),
                  900,
                )
              );
            }
            if (chance(0.3))
              return (
                say(`I tried to ${o} ${e.name} but missed.`),
                notice("You missed", `You tried to ${o} ${e.name} but missed!`, null, !0)
              );
            if (chance(Math.max(0.1, Math.min(0.9, 0.5 + (a.Health - e.size) / 200 + (t.gang ? 0.1 : 0))))) {
              const a = rint(30, 100);
              return (
                (t.respect = clamp(t.respect + rint(6, 14) + Math.round(e.respect / 15))),
                (e.rel = 0),
                say(`I attacked ${e.name} in the prison yard and won.`),
                notice(
                  "Take that",
                  `You delivered a${/^[aeiou]/.test(o) ? "n" : ""} ${o} to ${e.name}'s ${n}!`,
                  null,
                  !0,
                  `<div class="ev-bars nb"><b>Damage</b><i><u style="width:${a}%;background:#b3261e"></u></i></div>`,
                )
              );
            }
            (a.Health = clamp(a.Health - rint(10, 30))),
              hurt(),
              (t.respect = clamp(t.respect - rint(3, 8))),
              renderStats(),
              say(`I attacked ${e.name} in the prison yard and lost.`),
              notice("Defeat", `You attacked ${e.name}, but ${s} beat you to a pulp!`, null, !0);
          });
      }
      function riotGame() {
        const e = state.prison;
        screen.classList.remove("open"),
          ev.classList.remove("death18"),
          (ev.innerHTML =
            '<div class="jcw riot"><div class="jm-tag brick" style="margin-top:12px">Prison</div><h4><img src="prison/riot.png" alt=""><span>Prison Riot</span></h4>\n      <div class="lead">Recruit as many prisoners as you can to join the riot! Don\'t run into the walls, the guards, or your chain of prisoners.<br><br>Move your mouse (or swipe) to change directions!</div>\n      <div class="riot-count">Prisoners recruited: <span id="rtN">0</span>/10</div><canvas class="riot-board" width="600" height="600"></canvas></div>'),
          evWrap.classList.add("open");
        const t = ev.querySelector(".riot-board"),
          a = t.getContext("2d"),
          o = 600,
          n = 40,
          s = new Image();
        s.src = "prison/snake-bg.png";
        const r = document.querySelector(".phone > .profile canvas.avatar"),
          i = new Image();
        i.src = `prison/officer-${PG()}.png`;
        const l = () => {
            const e = newInmate();
            return npcFace(e.look, e.g, inmateAge(e), "angry");
          },
          c = (e, t) => ({ x: 20 + (e + 0.5) * n, y: 20 + (t + 0.5) * n });
        let d = [{ c: 7, r: 9 }],
          u = [{ c: 7, r: 9 }],
          h = { c: 0, r: -1 },
          p = null,
          m = !1,
          f = !1,
          g = 0,
          y = 0;
        const b = [],
          v = [],
          w = (e, t) =>
            d.some((a) => a.c === e && a.r === t) ||
            v.some((a) => a.c === e && a.r === t) ||
            ($ && $.c === e && $.r === t),
          k = () => {
            let e;
            do {
              e = { c: rint(1, 12), r: rint(1, 12) };
            } while (w(e.c, e.r) || Math.abs(e.c - d[0].c) + Math.abs(e.r - d[0].r) < 4);
            return e;
          };
        let $ = null;
        ($ = { ...k(), f: l() }), v.push(k());
        const S = (e) => {
          m = !0;
          const a = t.getBoundingClientRect(),
            n = ((e.clientX - a.left) / a.width) * o,
            s = ((e.clientY - a.top) / a.height) * o,
            r = c(d[0].c, d[0].r),
            i = n - r.x,
            l = s - r.y;
          if (Math.abs(i) < 16 && Math.abs(l) < 16) return;
          const u = Math.abs(i) > Math.abs(l) ? { c: Math.sign(i), r: 0 } : { c: 0, r: Math.sign(l) };
          (u.c === -h.c && u.r === -h.r) || (p = u);
        };
        t.addEventListener("pointermove", S),
          t.addEventListener("pointerdown", S),
          (t._riot = {
            get food() {
              return $;
            },
            get got() {
              return g;
            },
            get head() {
              return d[0];
            },
            get snake() {
              return d;
            },
            get over() {
              return f;
            },
            guards: v,
            cell: c,
          });
        const x = (e, t, o, s = 0.92 * n) => a.drawImage(e, t - s / 2, o - s / 2, s, s),
          C = (e) => {
            s.complete ? a.drawImage(s, 0, 0, o, o) : ((a.fillStyle = "#8c8c8c"), a.fillRect(0, 0, o, o));
            for (const e of v) {
              const t = c(e.c, e.r);
              x(i, t.x, t.y);
            }
            const t = c($.c, $.r);
            x($.f, t.x, t.y);
            for (let t = d.length - 1; t >= 0; t--) {
              const o = c(u[t].c, u[t].r),
                s = c(d[t].c, d[t].r),
                i = o.x + (s.x - o.x) * e,
                l = o.y + (s.y - o.y) * e;
              0 === t
                ? ((a.fillStyle = "#21c43a"), a.fillRect(i - 20, l - 20, n, n), r && x(r, i, l))
                : x(b[t - 1], i, l);
            }
          },
          I = (t) => {
            (f = !0),
              C(1),
              hurt(),
              (e.behavior = clamp(e.behavior - 10)),
              say("I tried to start a prison riot, but it failed."),
              setTimeout(() => {
                evWrap.classList.remove("open"), notice("Riot unsuccessful", t, null, !0);
              }, 900);
          },
          T = () => {
            p && ((h = p), (p = null));
            const t = { c: d[0].c + h.c, r: d[0].r + h.r };
            if (((u = d.map((e) => ({ ...e }))), t.c < 0 || t.r < 0 || t.c >= 14 || t.r >= 14))
              return I("You ran into a wall. The guards broke up your riot before it started.");
            if (v.some((e) => e.c === t.c && e.r === t.r))
              return I("You ran right into a guard. The guards broke up your riot before it started.");
            if (d.some((e, a) => a < d.length - 1 && e.c === t.c && e.r === t.r))
              return I("You crashed into your own crew. The guards broke up your riot.");
            if ((d.unshift(t), t.c === $.c && t.r === $.r)) {
              if (
                (b.push($.f),
                u.push({ ...d[d.length - 1] }),
                g++,
                (document.getElementById("rtN").textContent = g),
                g >= 10)
              )
                return (
                  C(1),
                  (() => {
                    (f = !0), crimeSnd("Riot");
                    const t = 300,
                      l = 300,
                      u = d.map((e, t) => c(e.c, e.r)),
                      h = performance.now(),
                      p = setInterval(() => {
                        const e = performance.now() - h;
                        s.complete && a.drawImage(s, 0, 0, o, o);
                        for (const e of v) {
                          const t = c(e.c, e.r);
                          x(i, t.x, t.y);
                        }
                        u.forEach((o, s) => {
                          (o.x += 0.08 * (t - o.x) + (e > 700 ? rint(-6, 6) : 0)),
                            (o.y += 0.08 * (l - o.y) + (e > 700 ? rint(-6, 6) : 0)),
                            0 === s
                              ? ((a.fillStyle = "#21c43a"),
                                a.fillRect(o.x - 20, o.y - 20, n, n),
                                r && x(r, o.x, o.y))
                              : x(b[s - 1], o.x, o.y);
                        }),
                          e > 2600 && (clearInterval(p), m());
                      }, 16),
                      m = () => {
                        evWrap.classList.remove("open"),
                          (e.respect = clamp(e.respect + rint(10, 20))),
                          (e.behavior = clamp(e.behavior - 20)),
                          chance(0.5) && (e.years += 1),
                          say("I started a prison riot!"),
                          notice(
                            "Riot!",
                            "You started a riot in the prison! The other inmates respect you more now.",
                            null,
                            !0,
                          );
                      };
                  })()
                );
              crimeSnd("Riot"), ($ = { ...k(), f: l() }), g % 3 == 0 && v.push(k());
            } else d.pop();
            (u = u.slice(0, d.length)), (u[0] = u[0] || d[0]), (y = performance.now());
          },
          A = setInterval(() => {
            if (f) return clearInterval(A);
            if (!evWrap.classList.contains("open")) return (f = !0), clearInterval(A);
            if (!m) return C(0);
            ((performance.now() - y) / 230 >= 1 && (T(), f)) || C(Math.min(1, (performance.now() - y) / 230));
          }, 16);
      }
      function prisonEvent(e, t) {
        const a = t.juv ? "Juvie" : "Prison",
          o = t.juv ? "juvie" : "prison",
          n = state.stats,
          s = (e) => {
            e.h && (n.Happiness = clamp(n.Happiness + e.h)),
              e.he && ((n.Health = clamp(n.Health + e.he)), e.he < -5 && hurt()),
              e.r && (t.respect = clamp(t.respect + e.r)),
              e.b && (t.behavior = clamp(t.behavior + e.b)),
              e.y && (t.years += e.y),
              renderStats();
          },
          r = (e, t, a) => {
            say(a), notice(e, t, null, !0);
          };
        return "transfer" === e.special
          ? ((t.name = `${any(PRISON_WORDS)} ${"Maximum" === t.sec ? "Max" : t.sec} Security Prison`),
            (t.inmates = null),
            r(
              "Transfer",
              `You have been transferred to ${t.name} to finish your sentence.`,
              `I was transferred to ${t.name}.`,
            ))
          : "deal" === e.special
            ? jCard({
                tag: a,
                brick: !0,
                iconSrc: "emoji/2696-fe0f.png",
                title: "Release Deal",
                lead: "The warden says he will release you if you give him information about another inmate.<br><br>What will you do?",
                surprise: !0,
                choices: [
                  [
                    "Tell him everything",
                    () => {
                      if (((t.respect = clamp(t.respect - 25)), chance(0.45)))
                        return release(
                          "I gave the warden information about another inmate in exchange for my release.",
                          "Released",
                        );
                      r(
                        "Played",
                        "You told the warden everything, but he decided to keep you locked up anyway. Word got around that you talked.",
                        "I snitched to the warden, but he did not release me.",
                      );
                    },
                  ],
                  [
                    "I ain't no snitch",
                    () => {
                      (t.respect = clamp(t.respect + 8)),
                        r(
                          "Loyal",
                          "You refused to say a word. The other inmates respect that.",
                          "I refused to snitch to the warden.",
                        );
                    },
                  ],
                ],
              })
            : void jCard({
                tag: a,
                brick: !0,
                iconSrc: /\//.test(e.ico) ? e.ico : `emoji/${e.ico}.png`,
                title: e.t,
                lead: `${e.d}<br><br>What will you do?`,
                surprise: !0,
                choices: e.c.map(([t, a, n, i, l]) => [
                  t,
                  () => {
                    if (l && chance(l[0])) return s(l[1]), r(e.t, l[2], l[3].replace(/\bprison\b/g, o));
                    s(a), r(e.t, n, i.replace(/\bprison\b/g, o));
                  },
                ]),
              });
      }
      function paroleBoard(e) {
        const t = window.PAROLE_QUESTIONS || [];
        if (!t.length) return;
        const [a, o] = any(t),
          n = o
            .slice()
            .sort(() => Math.random() - 0.5)
            .slice(0, 4);
        jCard({
          tag: e.juv ? "Juvie" : "Prison",
          brick: !0,
          iconSrc: "emoji/2696-fe0f.png",
          title: "Parole Board",
          lead: `You are standing in front of the parole board.<br><br>"${a}"`,
          surprise: !0,
          choices: n.map(([t, a]) => [
            t,
            () => {
              const o = Math.max(
                0.03,
                Math.min(0.92, e.behavior / 160 + 0.12 * a + (e.respect > 70 ? -0.05 : 0)),
              );
              if (chance(o)) return release(`I was granted parole after serving ${yrs(e.served)}.`, "Parole");
              say(`I was denied parole after serving ${yrs(e.served)}.`),
                notice(
                  "Parole Denied",
                  `The parole board did not like your answer: "${t}"<br><br>Your parole was denied and your sentence will continue.`,
                  null,
                  !0,
                );
            },
          ]),
        });
      }
      document.getElementById("ageBtn").addEventListener("click", () => {
        const e = state.prison;
        if (!e || state.dead) return;
        if (
          (e.served++,
          e.job && ((state.money += 365 * e.job[2]), renderStats()),
          (e.behavior = clamp(e.behavior + rint(-4, 6) + (e.job ? 3 : 0))),
          e.inmates &&
            e.inmates.forEach((t, a) => {
              if (chance(0.15)) {
                const t = newInmate();
                e.inmates.some((e) => e.name === t.name) || (e.inmates[a] = t);
              }
            }),
          e.death)
        ) {
          if (state.age >= e.death.age) {
            const t = e.death.how.toLowerCase();
            return /^(Hanging|Firing Squad)$/.test(e.death.how)
              ? setTimeout(() => whenClear(() => executionScene(e)), 400)
              : (say(`I was executed by ${t} at ${e.name}.`),
                setTimeout(
                  () =>
                    whenClear(() =>
                      jCard({
                        brick: !0,
                        tag: "Prison",
                        iconSrc: "prison/sentence.png",
                        title: "Execution",
                        lead: `Today is your execution date.<br><br>You have been executed by ${t} at ${e.name}.`,
                        ok: () => {
                          (state.prison = null), die(`execution by ${t}`);
                        },
                      }),
                    ),
                  400,
                ));
          }
          if (isOldEra() && !e.death.commuteTried && chance(0.08))
            return (
              (e.death.commuteTried = !0),
              (e.death = null),
              (e.years = Math.max(e.served + 15, 20)),
              say("The governor commuted my death sentence to life at hard labor."),
              void setTimeout(
                () =>
                  whenClear(() =>
                    notice(
                      "Commuted",
                      "The governor has commuted your death sentence. You will spend the rest of your days at hard labor instead.",
                      null,
                      !0,
                    ),
                  ),
                400,
              )
            );
          if (!e.death.postponed && state.age >= e.death.age - 1 && chance(0.25)) {
            const t = rint(1, 4);
            (e.death.age += t),
              (e.death.postponed = !0),
              say(`My execution was postponed by ${yrs(t)}.`),
              setTimeout(
                () =>
                  whenClear(() =>
                    notice(
                      "Postponement",
                      `Your scheduled execution has been postponed by ${yrs(t)}.`,
                      null,
                      !0,
                    ),
                  ),
                400,
              );
          }
          return;
        }
        if (e.served >= e.years)
          return setTimeout(
            () => release(`I was released from ${e.name} after serving ${yrs(e.served)}.`),
            400,
          );
        if (e.served >= Math.ceil(e.years / 2) && e.paroleAt !== state.age && chance(0.4))
          return (e.paroleAt = state.age), setTimeout(() => whenClear(() => paroleBoard(e)), 450);
        if (prisonGift(e)) return;
        const t = (e.evSeen ||= {}),
          a = (window.PRISON_EVENTS || []).filter((t) => !e.juv || t.juv),
          o = [
            ["yard", 1],
            ...a.map((e) => [e.k, 0]),
            ...(e.juv
              ? [
                  ["call", 0],
                  ["bully", 0],
                ]
              : []),
          ].filter(([e, a]) => a || !t[e]);
        if (!chance(0.45) || !o.length) return;
        const [n] = any(o);
        t[n] = state.age;
        const s = a.find((e) => e.k === n);
        return s
          ? setTimeout(() => whenClear(() => prisonEvent(s, e)), 450)
          : "yard" !== n
            ? setTimeout(() => whenClear(() => prisonMoment(n, e)), 450)
            : void setTimeout(
                () =>
                  whenClear(() => {
                    e.inmates ||= yardCrowd();
                    const t = any(e.inmates);
                    jCard({
                      tag: "Prison",
                      brick: !0,
                      person: { name: t.name, look: t.look, g: t.g, age: inmateAge(t), mood: "angry" },
                      iconSrc: "prison/riot.png",
                      title: "Yard Fight",
                      lead: `${t.name} is picking a fight with you in the prison yard!<br><br>What will you do?`,
                      surprise: !0,
                      choices: [
                        [
                          "Fight back",
                          () => {
                            if (chance(0.5 + (state.stats.Health - t.size) / 200))
                              return (
                                (e.respect = clamp(e.respect + rint(6, 12))),
                                say(`${t.name} picked a fight with me. I won.`),
                                notice("Victory", `You beat ${t.name} in the fight!`)
                              );
                            (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                              hurt(),
                              renderStats(),
                              say(`${t.name} picked a fight with me and beat me up.`),
                              notice("Defeat", `${t.name} beat you up.`);
                          },
                        ],
                        [
                          "Walk away",
                          () => {
                            (e.respect = clamp(e.respect - rint(3, 8))),
                              say(`I walked away from a fight with ${t.name}.`),
                              notice("Walked away", "You walked away. Some inmates think you are soft.");
                          },
                        ],
                        [
                          "Tell a guard",
                          () => {
                            (e.behavior = clamp(e.behavior + 6)),
                              (e.respect = clamp(e.respect - 12)),
                              say(`I snitched on ${t.name} to a guard.`),
                              notice(
                                "Snitch",
                                `You told a guard about ${t.name}. The other inmates are calling you a snitch.`,
                              );
                          },
                        ],
                      ],
                    });
                  }),
                450,
              );
      });
      const PRISON_GIFTS = [
        "a care package",
        "a stack of books",
        "some homemade cookies",
        "a warm blanket",
        "a photo album",
        "a bag of snacks",
        "some new socks",
        "a crossword puzzle book",
        "a soft pillow",
        "a deck of cards",
        "a family photo",
        "a sketchbook and some pencils",
        "a handwritten letter and some stamps",
        "a box of candy",
      ];
      function prisonGift(e) {
        const t = [
          ...state.parents
            .filter((e) => !e.dead)
            .map((e) => ({
              p: e,
              first: e.first,
              last: SURNAME,
              g: e.gender,
              look: e.look,
              age: e.ageAtBirth + state.age,
              rel: e.role.toLowerCase(),
            })),
          ...state.family
            .filter((e) => !e.dead && /sibling/.test(e.kind || "") && relAge(e) >= 8)
            .map((e) => ({
              p: e,
              first: e.first,
              last: e.last,
              g: e.g,
              look: e.look,
              age: relAge(e),
              rel: relLabel(e).toLowerCase(),
            })),
        ].filter((e) => (e.p.rel ?? 50) >= 25);
        if (!t.length || e.giftAt === state.age || !chance(0.25)) return !1;
        e.giftAt = state.age;
        const a = any(t),
          o = any(PRISON_GIFTS),
          n = `my ${a.rel}, ${a.first}`,
          s = `your ${a.rel}, ${a.first}`,
          r = "f" === a.g ? "She" : "He",
          i = "f" === a.g ? "her" : "him",
          l = (e) => {
            a.p.rel = clamp((a.p.rel ?? 50) + e);
          },
          c = (e, t, a) => {
            say(a), renderStats(), notice(e, t, null, !0);
          },
          d = (t) => {
            if (chance(e.respect < 30 ? 0.25 + (30 - e.respect) / 50 : 0))
              return (
                (state.stats.Happiness = clamp(state.stats.Happiness - rint(5, 10))),
                t && l(rint(3, 6)),
                c(
                  "Confiscated",
                  `The guards confiscated ${o.replace(/^(a|an|some) /, "the ")} from ${s}, at mail call.${t ? `<br><br>You still sent ${i} a thank-you note.` : ""}<br><br>Nobody respects you enough in here to keep it off limits.`,
                  `${capFirst(n)}, sent me ${o} in ${e.juv ? "juvie" : "prison"}, but the guards confiscated it.`,
                )
              );
            (state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 10))),
              l(t ? rint(6, 12) : rint(2, 5)),
              c(
                "Gift",
                `You accepted ${o} from ${s}.${t ? `<br><br>You wrote ${i} a heartfelt thank-you note. ${r} was really touched.` : ""}`,
                `${capFirst(n)}, sent me ${o} in ${e.juv ? "juvie" : "prison"}.${t ? ` I sent ${i} a thank-you note.` : ""}`,
              );
          };
        return (
          setTimeout(
            () =>
              whenClear(() =>
                jCard({
                  tag: e.juv ? "Juvie" : "Prison",
                  brick: !0,
                  person: { name: `${a.first} ${a.last}`, look: a.look, g: a.g, age: a.age },
                  iconSrc: "emoji/1f381.png",
                  title: "Gift",
                  lead: `${capFirst(s)}, sent you ${o}.<br><br>What will you do?`,
                  surprise: !0,
                  choices: [
                    ["Accept it", () => d(!1)],
                    [
                      "Send it back",
                      () => {
                        l(-rint(5, 12)),
                          (state.stats.Happiness = clamp(state.stats.Happiness - rint(0, 2))),
                          c(
                            "Returned",
                            `You sent ${o.replace(/^(a|an|some) /, "the ")} back to ${s}. ${r} was hurt.`,
                            `I sent back ${o} that ${n} mailed me in ${e.juv ? "juvie" : "prison"}.`,
                          );
                      },
                    ],
                    ["Send a thank-you note", () => d(!0)],
                  ],
                }),
              ),
            450,
          ),
          !0
        );
      }
      function prisonMoment(e, t) {
        const a = t.juv ? "juvie" : "prison",
          o = (e, a, o, n) =>
            jCard({
              tag: t.juv ? "Juvie" : "Prison",
              brick: !0,
              iconSrc: LEV + e,
              title: a,
              lead: `${o}<br><br>What will you do?`,
              surprise: !0,
              choices: n,
            }),
          n = (e, t, a) => {
            say(a), renderStats(), notice(e, t, null, !0);
          };
        return "brawl" === e
          ? o(
              "big-brawl.png",
              "Big Brawl",
              `Rival gangs just started a huge brawl in the ${t.juv ? "rec room" : "prison yard"}.`,
              [
                [
                  "Watch",
                  () => {
                    if (chance(0.25))
                      return (
                        (state.stats.Health = clamp(state.stats.Health - rint(4, 10))),
                        hurt(),
                        n(
                          "Caught in it",
                          "You got hit by a flying tray while watching the brawl.",
                          "I got hurt watching a gang brawl.",
                        )
                      );
                    n(
                      "Ringside seat",
                      "You watched the brawl from a safe distance.",
                      `I watched a gang brawl in ${a}.`,
                    );
                  },
                ],
                [
                  "Report it to a guard",
                  () => {
                    (t.behavior = clamp(t.behavior + 6)),
                      (t.respect = clamp(t.respect - 10)),
                      n(
                        "Snitch",
                        "The guards broke up the brawl. Some inmates saw you talking to them.",
                        "I reported a gang brawl to the guards.",
                      );
                  },
                ],
                [
                  "Leave",
                  () =>
                    n(
                      "Walked away",
                      "You slipped away before anyone noticed you.",
                      `I walked away from a gang brawl in ${a}.`,
                    ),
                ],
              ],
            )
          : "fiend" === e
            ? o(
                "fiending.png",
                "Fiending Freakshow",
                `Your ${t.juv ? "roommate" : "cellmate"} is going through withdrawal and acting really disturbing, screaming and clawing at the walls all night.`,
                [
                  [
                    "Cry",
                    () => {
                      (state.stats.Happiness = clamp(state.stats.Happiness - rint(3, 7))),
                        n("Rough night", "You cried yourself to sleep.", `I cried myself to sleep in ${a}.`);
                    },
                  ],
                  [
                    "Help them",
                    () => {
                      (t.respect = clamp(t.respect + 4)),
                        (state.stats.Happiness = clamp(state.stats.Happiness + 2)),
                        n(
                          "Good deed",
                          "You calmed them down and got them some water.",
                          `I helped my ${t.juv ? "roommate" : "cellmate"} through withdrawal.`,
                        );
                    },
                  ],
                  [
                    "Retaliate",
                    () => {
                      (t.respect = clamp(t.respect + 3)),
                        (t.behavior = clamp(t.behavior - 8)),
                        n(
                          "Lights out",
                          "You shoved them back into their bunk. A guard wrote you up.",
                          `I got written up for shoving my ${t.juv ? "roommate" : "cellmate"}.`,
                        );
                    },
                  ],
                ],
              )
            : "call" === e
              ? o("prank-call.png", "Prank Call", "You've been given your weekly phone call.", [
                  [
                    "Prank call someone",
                    () => {
                      if (chance(0.4))
                        return (
                          (t.behavior = clamp(t.behavior - 6)),
                          n(
                            "Busted",
                            "A guard caught you prank calling and took away your phone privileges.",
                            "I got caught making a prank call in juvie.",
                          )
                        );
                      (state.stats.Happiness = clamp(state.stats.Happiness + 4)),
                        n(
                          "Gotcha",
                          "You prank called a pizza place. It was hilarious.",
                          "I made a prank call from juvie.",
                        );
                    },
                  ],
                  [
                    "Report myself missing",
                    () => {
                      (t.behavior = clamp(t.behavior - 10)),
                        n(
                          "Not funny",
                          "The police were not amused. Neither were the guards.",
                          "I called the police and reported myself missing from juvie.",
                        );
                    },
                  ],
                  [
                    "Order food",
                    () => {
                      (state.stats.Happiness = clamp(state.stats.Happiness + 3)),
                        n(
                          "Delivery",
                          "Somehow, a pizza actually showed up.",
                          "I used my phone call to order a pizza to juvie.",
                        );
                    },
                  ],
                ])
              : "bully" === e
                ? o(
                    "breakfast-bully.png",
                    "Breakfast Bully",
                    "A bigger kid in the cafeteria says you have to hand over your breakfast, or else.",
                    [
                      [
                        "Comply",
                        () => {
                          (t.respect = clamp(t.respect - 6)),
                            (state.stats.Happiness = clamp(state.stats.Happiness - 2)),
                            n(
                              "Hungry",
                              "You handed over your breakfast and went hungry.",
                              "I gave my breakfast to a bully in juvie.",
                            );
                        },
                      ],
                      [
                        "Walk away",
                        () => {
                          if (chance(0.35))
                            return (
                              (state.stats.Health = clamp(state.stats.Health - rint(3, 8))),
                              hurt(),
                              n(
                                "Jumped",
                                "The bully jumped you when you walked away.",
                                "A bully jumped me in the juvie cafeteria.",
                              )
                            );
                          (t.respect = clamp(t.respect + 3)),
                            n(
                              "Stood your ground",
                              "You walked away, and the bully left you alone.",
                              "I walked away from a bully in the juvie cafeteria.",
                            );
                        },
                      ],
                    ],
                  )
                : void 0;
      }
      const HACK_RANDOM = [
          ["A random club promoter", 300, 6e3],
          ["A random pimp", 500, 9e3],
          ["A random porn star", 1e3, 15e3],
          ["A random venture capitalist", 5e3, 6e4],
          ["A random drug dealer", 800, 12e3],
          ["A random lawyer", 2e3, 25e3],
          ["A random celebrity", 1e4, 9e4],
        ],
        HACK_COLORS = ["#eb4333", "#37a557", "#4186f5", "#fabd05"],
        hackSnd = (e) => {
          new Audio(`hack/${e}.wav`).play().catch(() => {});
        },
        hackImg = {};
      ["bend", "border", "circle", "cell", "line", "small", "tutorial"].forEach((e) => {
        (hackImg[e] = new Image()), (hackImg[e].src = `hack/${e}.png`);
      });
      const tintCache = {};
      function tinted(e, t) {
        const a = e + t;
        if (tintCache[a]) return tintCache[a];
        const o = hackImg[e],
          n = document.createElement("canvas");
        (n.width = o.naturalWidth), (n.height = o.naturalHeight);
        const s = n.getContext("2d");
        return (
          s.drawImage(o, 0, 0),
          (s.globalCompositeOperation = "source-in"),
          (s.fillStyle = t),
          s.fillRect(0, 0, n.width, n.height),
          (tintCache[a] = n)
        );
      }

      // =============================================================================================
      // 6. THE CRIMES: HACKING, CAR THEFT, BURGLARY, ARSON, KIDNAPPING, DRUGS, BANK ROBBERY, ID THEFT
      // =============================================================================================
      function hackPuzzle() {
        for (let e = 0; e < 500; e++) {
          const e = new Set(),
            t = [];
          let a = !0;
          for (let o = 0; o < 4 && a; o++) {
            const o = [];
            for (let t = 0; t < 25; t++) e.has(t) || o.push(t);
            let n = null;
            for (let t = 0; t < 40 && !n; t++) {
              const t = [pickR(o)],
                a = rint(3, 7),
                s = new Set(t);
              for (; t.length < a; ) {
                const a = t[t.length - 1],
                  o = (a / 5) | 0,
                  n = a % 5,
                  r = [
                    [o - 1, n],
                    [o + 1, n],
                    [o, n - 1],
                    [o, n + 1],
                  ]
                    .filter(([e, t]) => e >= 0 && e < 5 && t >= 0 && t < 5)
                    .map(([e, t]) => 5 * e + t)
                    .filter((t) => !e.has(t) && !s.has(t));
                if (!r.length) break;
                const i = pickR(r);
                t.push(i), s.add(i);
              }
              const r = t[0],
                i = t[t.length - 1];
              t.length >= 3 &&
                Math.abs(((r / 5) | 0) - ((i / 5) | 0)) + Math.abs((r % 5) - (i % 5)) > 1 &&
                (n = t);
            }
            if (!n) {
              a = !1;
              break;
            }
            n.forEach((t) => e.add(t)), t.push([n[0], n[n.length - 1]]);
          }
          if (a) return t;
        }
        return [
          [0, 4],
          [5, 24],
          [10, 13],
          [20, 22],
        ];
      }
      function hackCard() {
        const e = [
          ...victims()
            .slice(0, 6)
            .map((e) => ({ ...e, range: [100, 2500] })),
          ...HACK_RANDOM.map(([e, t, a]) => ({ name: e, random: !0, range: [t, a] })),
        ];
        (ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/laptop.png" alt=""><span>Hack</span></h4>\n      <div class="lead">You're thinking about hacking into someone's bank account.</div>\n      <label class="hr-lab">Pick your victim:</label>\n      <div class="hr-sel"><select id="hkVictim">${e.map((e, t) => `<option value="${t}">${e.random ? e.name : `${e.name} (${e.title})`}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="hkGo">Begin hack</button>`),
          (ev.style.overflow = "visible");
        const t = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("propX").onclick = t),
          (document.getElementById("hkGo").onclick = () => {
            const a = e[+document.getElementById("hkVictim").value];
            t(), screen.classList.remove("open"), hackSnd("Keyboard"), setTimeout(() => hackGame(a), 250);
          }),
          evWrap.classList.add("open");
      }
      function hackGame(e) {
        e.__stages = hackStages(e);
        e.__stage = 1;
        ev.innerHTML =
          `<div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><span>Hack</span></h4>\n      <div class="lead">You have encountered a firewall!<br><br>Reconfigure the computer\'s logic pathways to bypass it before the system kicks you out.<br><br><b>Stage 1 of ${e.__stages}</b></div>\n      <div class="hk-time" id="hkTime">Time remaining: 15 seconds</div>\n      <canvas class="hk-board" id="hkBoard" width="1010" height="1010"></canvas>`;
        const t = document.getElementById("hkBoard"),
          a = t.getContext("2d"),
          o = document.getElementById("hkTime"),
          n = (e) => [5 + (e % 5) * 200 + 100, 5 + 200 * ((e / 5) | 0) + 100];
        let s = [
            [4, 7],
            [5, 8],
            [0, 13],
            [20, 24],
          ],
          r = [[4, 3, 2, 7], [5, 10, 15, 16, 17, 18, 19, 14, 9, 8], [0, 1, 6, 11], []],
          i = !1,
          l = !1,
          c = 15,
          d = null,
          u = -1;
        const h = (e) => {
            for (let t = 0; t < 4; t++) if (s[t].includes(e)) return t;
            return -1;
          },
          p = (e) => {
            const t = r[e];
            return (
              t.length > 1 &&
              s[e].includes(t[0]) &&
              s[e].includes(t[t.length - 1]) &&
              t[0] !== t[t.length - 1]
            );
          };
        function m() {
          a.clearRect(0, 0, 1010, 1010), (a.fillStyle = "#16171b"), a.fillRect(5, 5, 1e3, 1e3);
          for (let e = 0; e < 25; e++) {
            const [t, o] = n(e);
            a.drawImage(tinted("cell", "#44464a"), t - 100, o - 100, 200, 200);
          }
          a.drawImage(tinted("border", "#444444"), 0, 0, 1010, 1010),
            r.forEach((e, t) => {
              const o = HACK_COLORS[t];
              e.forEach((t, s) => {
                const [r, i] = n(t),
                  l = [e[s - 1], e[s + 1]]
                    .filter((e) => void 0 !== e)
                    .map((e) => (e === t - 5 ? 0 : e === t + 1 ? 1 : e === t + 5 ? 2 : 3));
                if ((a.save(), a.translate(r, i), 2 === l.length)) {
                  const [e, t] = l.sort();
                  if ((e + 2) % 4 === t)
                    a.rotate(e % 2 ? Math.PI / 2 : 0), a.drawImage(tinted("line", o), -35, -100, 70, 200);
                  else {
                    const n = { "01": 0, 12: 1, 23: 2, "03": 3 }[`${e}${t}`];
                    a.rotate((n * Math.PI) / 2), a.drawImage(tinted("bend", o), -35, -100, 135, 135);
                  }
                } else
                  1 === l.length &&
                    (a.rotate((l[0] * Math.PI) / 2),
                    a.drawImage(tinted("line", o), -35, -100, 70, 100),
                    h(t) < 0 && a.drawImage(tinted("small", o), -35, -35, 70, 70));
                a.restore();
              });
            }),
            s.forEach((e, t) =>
              e.forEach((e) => {
                const [o, s] = n(e);
                a.drawImage(tinted("circle", HACK_COLORS[t]), o - 62.5, s - 62.5, 125, 125),
                  (a.fillStyle = "#fff"),
                  (a.font = '900 60px "Avenir Next", Mulish, sans-serif'),
                  (a.textAlign = "center"),
                  (a.textBaseline = "middle"),
                  a.fillText(t + 1, o, s + 3);
              }),
            ),
            i || l || a.drawImage(hackImg.tutorial, 225, 467, 562, 496);
        }
        !(function e() {
          [...Object.values(hackImg)].every((e) => e.complete) ? m() : setTimeout(e, 50);
        })();
        const f = () => {
          o.textContent = `Time remaining: ${c} second${1 === c ? "" : "s"}`;
        };
        function g(t) {
          (l = !0), clearInterval(d), m(), hackSnd(t ? "FirewallBreachSuccess" : "FirewallBreachFailure");
          if (!t) return finishHack(e, false);
          hackNextStage(e);
        }
        const y = (e) => {
          const a = t.getBoundingClientRect(),
            o = ((e.clientX - a.left) / a.width) * 1010 - 5,
            n = ((e.clientY - a.top) / a.height) * 1010 - 5;
          return o < 0 || n < 0 || o >= 1e3 || n >= 1e3 ? -1 : 5 * ((n / 200) | 0) + ((o / 200) | 0);
        };
        function b(e, t) {
          const a = r[e],
            o = a.indexOf(t);
          if (o >= 0) return (a.length = o + 1), !0;
          if (p(e)) return !1;
          const n = h(t);
          if (n >= 0 && n !== e) return !1;
          if (n === e && t === a[0]) return !1;
          for (let a = 0; a < 4; a++) {
            if (a === e) continue;
            const o = r[a].indexOf(t);
            o >= 0 && ((r[a].length = o), hackSnd("NumberlinkGameLineBroken"));
          }
          return (
            a.push(t),
            p(e) && (hackSnd("NumberlinkGameLineCompleted"), r.every((e, t) => p(t)) && ((u = -1), g(!0))),
            !0
          );
        }
        (t.onpointerdown = (e) => {
          if (l) return;
          if (!i)
            return (
              (i = !0),
              (s = hackPuzzle()),
              (r = [[], [], [], []]),
              f(),
              (d = setInterval(() => {
                c--, f(), c <= 0 && ((u = -1), g(!1));
              }, 1e3)),
              m()
            );
          const a = y(e);
          if (a < 0) return;
          const o = h(a);
          if (o >= 0) (r[o] = [a]), (u = o), hackSnd("NumberlinkGameLineStarted");
          else {
            const e = r.findIndex((e) => e.includes(a));
            if (e < 0) return;
            (r[e].length = r[e].indexOf(a) + 1), (u = e);
          }
          t.setPointerCapture(e.pointerId), m();
        }),
          (t.onpointermove = (e) => {
            if (u < 0 || l) return;
            const t = y(e),
              a = r[u];
            if (t < 0 || t === a[a.length - 1]) return;
            let o = 0;
            for (; a[a.length - 1] !== t && o++ < 10; ) {
              const e = a[a.length - 1],
                o = ((t / 5) | 0) - ((e / 5) | 0),
                r = (t % 5) - (e % 5),
                i = Math.abs(o) >= Math.abs(r) ? e + 5 * Math.sign(o) : e + Math.sign(r);
              if (
                ((n = e),
                (s = i),
                (5 !== Math.abs(n - s) && (1 !== Math.abs(n - s) || ((n / 5) | 0) != ((s / 5) | 0))) ||
                  !b(u, i))
              )
                break;
              if (l) break;
            }
            var n, s;
            m();
          }),
          (t.onpointerup = t.onpointercancel =
            () => {
              u = -1;
            }),
          evWrap.classList.add("open");
      }
      function hackStages(e) {
        const max = Number(e && e.range && e.range[1]) || 0;
        return max >= 50000 ? 3 : max >= 12000 ? 2 : 1;
      }
      function hackNextStage(e) {
        if (!e || e.__stage >= e.__stages) return finishHack(e, true);
        e.__stage++;
        evWrap.classList.remove("open");
        setTimeout(() => {
          if (e.__stage === 2) hackDots(e);
          else hackQuestion(e);
        }, 260);
      }
      function finishHack(e, ok) {
        if (!e) return;
        const a = e.random ? "" : e.name.split(" ")[0],
          o = e.random ? `${e.name[0].toLowerCase() + e.name.slice(1)}'s` : `${e.rel}, ${a}'s,`,
          n = o.replace(/^your /, "my ");
        setTimeout(() => {
          evWrap.classList.remove("open");
          if (ok) {
            const stages = Math.max(1, Number(e.__stages) || 1);
            const t = Math.round(rint(...e.range) * (1 + 0.35 * (stages - 1)));
            state.money += t;
            renderStats();
            say(`I hacked into ${n} bank account and stole ${usd(t)}.`);
            hackSnd("ComputerAccessSuccess");
            notice("Access Granted", `You successfully hacked into ${o} bank account and stole ${usd(t)}.`);
          } else {
            say(`I tried to hack into ${n} bank account, but the firewall kicked me out.`);
            hackSnd("ComputerAccessFailure");
            notice("Access Denied", `The system kicked you out before you could get into ${o} bank account.`);
            chance(0.3) && busted("hacking", 2);
          }
        }, 700);
      }
      function hackDots(e) {
        ev.innerHTML =
          `<div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><span>Hack</span></h4>\n      <div class="lead">The firewall has a second lock.<br><br>Connect the dots in order, from 1 to ${8}, before the trace completes.<br><br><b>Stage ${e.__stage} of ${e.__stages}</b></div>\n      <div class="hk-time" id="hkDotsTime">Time remaining: 12 seconds</div>\n      <canvas id="hkDots" width="640" height="420" style="display:block;width:100%;max-width:620px;margin:8px auto;border:2px solid #2b2f36;border-radius:8px;background:#16171b;touch-action:none"></canvas>`;
        const cv = document.getElementById("hkDots"),
          g = cv.getContext("2d"),
          tm = document.getElementById("hkDotsTime"),
          pts = [
            [80, 330],
            [165, 120],
            [295, 235],
            [395, 80],
            [545, 175],
            [455, 330],
            [320, 365],
            [225, 255],
          ];
        let at = 0,
          left = 12,
          timer = null,
          done = false;
        const paint = () => {
          g.fillStyle = "#16171b";
          g.fillRect(0, 0, cv.width, cv.height);
          g.strokeStyle = "#5d6673";
          g.lineWidth = 1;
          for (let x = 40; x < cv.width; x += 40) {
            g.beginPath();
            g.moveTo(x, 0);
            g.lineTo(x, cv.height);
            g.stroke();
          }
          for (let y = 40; y < cv.height; y += 40) {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(cv.width, y);
            g.stroke();
          }
          g.strokeStyle = "#37d67a";
          g.lineWidth = 4;
          g.beginPath();
          pts.slice(0, at).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
          pts.forEach(([x, y], i) => {
            g.beginPath();
            g.arc(x, y, i === at ? 17 : 11, 0, Math.PI * 2);
            g.fillStyle = i < at ? "#37d67a" : i === at ? "#ffd45a" : "#4186f5";
            g.fill();
            g.strokeStyle = "#fff";
            g.lineWidth = 2;
            g.stroke();
            g.fillStyle = "#fff";
            g.font = '800 14px "Avenir Next", Mulish, sans-serif';
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText(String(i + 1), x, y + 1);
          });
          tm.textContent = `Time remaining: ${left} second${left === 1 ? "" : "s"}`;
        };
        const fail = () => {
          if (done) return;
          done = true;
          clearInterval(timer);
          finishHack(e, false);
        };
        paint();
        evWrap.classList.add("open");
        timer = setInterval(() => {
          left--;
          paint();
          if (left <= 0) fail();
        }, 1000);
        cv.onpointerdown = (evt) => {
          if (done) return;
          const r = cv.getBoundingClientRect(),
            x = ((evt.clientX - r.left) / r.width) * cv.width,
            y = ((evt.clientY - r.top) / r.height) * cv.height;
          const hit = pts.findIndex(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < 38 ** 2);
          if (hit < 0) return;
          if (hit !== at) {
            left = Math.max(0, left - 2);
            hackSnd("NumberlinkGameLineBroken");
            paint();
            if (left <= 0) fail();
            return;
          }
          at++;
          hackSnd("NumberlinkGameLineCompleted");
          paint();
          if (at >= pts.length) {
            done = true;
            clearInterval(timer);
            hackSnd("ComputerAccessSuccess");
            hackNextStage(e);
          }
        };
      }
      function hackQuestion(e) {
        const bank = [
          { q: "Which protocol encrypts traffic between a browser and a website?", a: ["HTTPS", "FTP", "SMTP"], ok: 0 },
          { q: "What does 2FA stand for?", a: ["Two-Factor Authentication", "Second Firewall Access", "Two-File Archive"], ok: 0 },
          { q: "Which port is used by HTTPS by default?", a: ["21", "443", "8080"], ok: 1 },
          { q: "What is the safest way to store a password?", a: ["On a sticky note", "In a password manager", "In a group chat"], ok: 1 },
          { q: "What does a firewall do?", a: ["Filters network traffic", "Makes the CPU faster", "Backs up files"], ok: 0 },
        ];
        const q = bank[Math.floor(Math.random() * bank.length)];
        ev.innerHTML =
          `<div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><span>Hack</span></h4>\n      <div class="lead">The last lock is a security question.<br><br><b>${q.q}</b><br><br><b>Stage ${e.__stage} of ${e.__stages}</b></div>\n      <div class="hk-time" id="hkQTime">Time remaining: 12 seconds</div>\n      <div id="hkAnswers" style="display:flex;flex-direction:column;gap:8px;margin:12px 0">${q.a.map((a, i) => `<button class="jm-apply ev-btn gy" data-hkq="${i}">${a}</button>`).join("")}</div>`;
        let left = 12,
          done = false;
        const tm = document.getElementById("hkQTime");
        const timer = setInterval(() => {
          left--;
          tm.textContent = `Time remaining: ${left} second${left === 1 ? "" : "s"}`;
          if (left <= 0) {
            done = true;
            clearInterval(timer);
            finishHack(e, false);
          }
        }, 1000);
        ev.querySelectorAll("[data-hkq]").forEach((b) => {
          b.onclick = () => {
            if (done) return;
            done = true;
            clearInterval(timer);
            if (Number(b.dataset.hkq) === q.ok) {
              hackSnd("ComputerAccessSuccess");
              hackNextStage(e);
            } else finishHack(e, false);
          };
        });
        evWrap.classList.add("open");
      }
      const GTA_WITNESSES = [
          "a construction worker",
          "a jogger",
          "an old lady",
          "a mailman",
          "a nosy neighbor",
          "a security guard",
          "a dog walker",
          "a cab driver",
        ],
        crimeSnd = (e) => {
          if ("MineExplosion" === e) {
            return void new Audio("sounds/explosion-real.ogg#t=0.55").play().catch(() => {});
          }
          new Audio(`sounds/a16_snd${e}.wav`).play().catch(() => {});
        };
      function gtaCard() {
        if (
          (state.gtaYear !== state.age && ((state.gtaYear = state.age), (state.gtaCount = 0)),
          !mods.infiniteGTA && state.gtaCount >= 4)
        )
          return notice(
            "Laying low",
            "You've already stolen 4 cars this year. Every cop in town is looking for you, so lay low until next year.",
            null,
            !0,
          );
        const e = new Set(),
          t = [];
        for (; t.length < 5; ) {
          const a = makeCar(pickR(carPool()), !1);
          e.has(carName(a)) || (e.add(carName(a)), t.push(a));
        }
        (ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/car-front.png" alt=""><span>Grand Theft Auto</span></h4>\n      <div class="lead">You see some vulnerable cars.</div>\n      <label class="hr-lab">Pick your vehicle:</label>\n      <div class="hr-sel"><select id="gtaCar">${t.map((e, t) => `<option value="${t}">${carName(e)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="gtaGo">Steal it</button>`),
          (ev.style.overflow = "visible");
        const a = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("propX").onclick = a),
          (document.getElementById("gtaGo").onclick = () => {
            const e = t[+document.getElementById("gtaCar").value],
              o = carName(e);
            a(), state.gtaCount++, screen.classList.remove("open"), say("I prowled the streets.");
            const n = () => {
                (e.stolen = !0),
                  state.cars.push(e),
                  renderStats(),
                  crimeSnd("Car"),
                  say(`I stole a ${o}!`),
                  notice("Let's go", `You successfully stole the ${o}!`);
              },
              s = () => {
                if (mods.neverCaught) return n();
                crimeSnd("Cops"),
                  say(`I tried to steal a ${o} but the cops arrived before I could get it started!`),
                  notice(
                    "Yikes",
                    `You tried to steal the ${o} but ${pickR(GTA_WITNESSES)} saw you and called the cops before you could get it started!`,
                  ),
                  busted("grand theft auto", 3);
              },
              r = Math.random();
            return r < 0.45
              ? setTimeout(n, 250)
              : r < 0.65
                ? setTimeout(s, 250)
                : void setTimeout(
                    () =>
                      tagCard({
                        iconSrc: "emoji/1f975.png",
                        title: "Grand Theft Auto",
                        lead: `You're having a hard time getting the ${o} started and are beginning to get nervous.<br><br>What will you do?`,
                        choices: [
                          ["Keep trying", () => (chance(0.5) ? n() : s())],
                          [
                            "Flee the scene",
                            () => {
                              say(`I fled the scene before I could steal the ${o}.`),
                                notice(
                                  "Phew",
                                  `You fled the scene before anyone saw you trying to steal the ${o}.`,
                                );
                            },
                          ],
                        ],
                      }),
                    250,
                  );
          }),
          evWrap.classList.add("open");
      }
      const BURGLE_ITEMS = [
          ["TV", "tv", 150, 4e3],
          ["watch", "watch", 60, 25e3],
          ["diamond", "diamond", 800, 6e4],
          ["computer", "imac", 250, 3500],
          ["laptop", "laptop", 200, 3200],
          ["guitar", "guitar", 80, 6e3],
          ["teddy bear", "teddy", 5, 90],
          ["stack of cash", "dollar-bill", 40, 9e3],
        ],
        BURGLE_OWNERS = [
          ["nut picker", 0.2],
          ["DJ", 0.55],
          ["bus driver", 0.25],
          ["hipster", 0.35],
          ["local politician", 0.8],
          ["retired teacher", 0.3],
          ["plastic surgeon", 0.95],
          ["college student", 0.1],
          ["dentist", 0.75],
          ["real estate agent", 0.6],
          ["nurse", 0.45],
          ["construction worker", 0.35],
          ["lawyer", 0.85],
          ["librarian", 0.3],
          ["influencer", 0.65],
          ["tech entrepreneur", 0.9],
          ["pastor", 0.3],
          ["dog walker", 0.2],
          ["mail carrier", 0.3],
          ["pro athlete", 1],
          ["fry cook", 0.15],
          ["stockbroker", 0.9],
          ["yoga instructor", 0.4],
          ["bounty hunter", 0.5],
          ["mime", 0.1],
          ["crossing guard", 0.2],
          ["dermatologist", 0.8],
        ],
        BURGLARY_MAZES = [
          {
            ex: 4,
            rows: [
              ".............",
              ".###.###.###.",
              ".#.........#.",
              ".#.###.###.#.",
              "...#.#.#.#...",
              ".#.#.###.#.#.",
              ".#.........#.",
              ".###.###.###.",
              ".............",
            ],
          },
          {
            ex: 10,
            rows: [
              "...........",
              ".##.###.##.",
              ".#...#...#.",
              "...#...#.#.",
              ".###.#.#.#.",
              "...#.#.#.#.",
              ".#.......#.",
              ".#.#####.#.",
              "...........",
            ],
          },
        ],
        BURGLARY_WALLS = [
          ["#5f5f5f", "#233433"],
          ["#02549d", "#002c53"],
          ["#b3241c", "#5a0d09"],
        ],
        BG_EXIT = new Image();
      BG_EXIT.src = "crime/burglary/Exit.png";
      const listAnd = (e) =>
          e.length < 2
            ? e.join("")
            : 2 === e.length
              ? e.join(" and ")
              : `${e.slice(0, -1).join(", ")}, and ${e[e.length - 1]}`,
        anArt = (e) => (/^[aeiou]/i.test(e) ? "an " : "a ") + e;
      function burgleHomes() {
        if (
          state.burgleHomes &&
          state.burgleHomes.age === state.age &&
          state.burgleHomes.homes.every((e) => e.home && null != e.tier)
        )
          return state.burgleHomes.homes;
        const e = new Set(),
          t = [];
        for (let a = rint(3, 5); a > 0; a--) {
          let a, o;
          do {
            [a, o] = pickR(BURGLE_OWNERS);
          } while (e.has(a));
          e.add(a);
          const n = chance(0.5) ? "m" : "f",
            s = rint(25, 80),
            r = Math.max(0, Math.min(2, Math.floor(3 * o + 0.8 * Math.random() - 0.4)));
          t.push({
            occ: a,
            home: `the ${a}'s home`,
            w: o,
            tier: r,
            owner: r > 0 || chance(0.5),
            g: n,
            age: s,
            look: randomLook(n, s),
            dogs: 2 === r ? 2 : 1,
            maze: rint(0, BURGLARY_MAZES.length - 1),
            wall: r,
            poodle: chance(0.4),
            flip: chance(0.5),
            rot: chance(0.5),
            cops: rint(18, 30),
            cops2: chance(o) ? 2 : 1,
          });
        }
        return (state.burgleHomes = { age: state.age, homes: t }), t;
      }
      function burglaryCard(e) {
        const t = burgleHomes();
        if (!t.length) return notice("Burglary", "You are unable to find any homes to burgle.", null, !0);
        (ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${X_RED}</div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/raccoon.png" alt=""><span>Burglary</span></h4>\n      <div class="lead">You're thinking about burgling a home.</div>\n      <label class="hr-lab">Pick a home:</label>\n      <div class="hr-sel"><select id="bgHome">${t.map((e, t) => `<option value="${t}">${capFirst(e.home)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="bgGo">Burgle the home</button>`),
          ev.classList.remove("death18"),
          (ev.style.overflow = "visible");
        const a = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("propX").onclick = a),
          (document.getElementById("bgGo").onclick = () => {
            const o = t[+document.getElementById("bgHome").value];
            a(), setTimeout(() => burglaryGame(o, e), 200);
          }),
          evWrap.classList.add("open");
      }
      function burglaryGame(e, t, a = {}) {
        screen.classList.remove("open");
        const o = state.burgleHomes ? state.burgleHomes.homes : [];
        o.includes(e) && o.splice(o.indexOf(e), 1);
        const n = `I decided to burgle ${e.home}!`,
          s = BURGLARY_MAZES[e.maze],
          [r, i] = BURGLARY_WALLS[e.wall];
        let l = s.rows.slice(),
          c = s.ex;
        const d = l[0].length,
          u = l.length;
        e.flip && ((l = l.map((e) => [...e].reverse().join(""))), (c = d - 1 - c));
        const h = !e.rot;
        e.rot && ((l = l.reverse().map((e) => [...e].reverse().join(""))), (c = d - 1 - c));
        const p = h ? -1 : u,
          m = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] },
          f = (e, t, [a, o]) =>
            ((e, t) => (e === p ? t === c : e >= 0 && t >= 0 && e < u && t < d && "." === l[e][t]))(
              e + a,
              t + o,
            ),
          g = {},
          y = [[p, c]];
        for (g[`${p},${c}`] = 0; y.length; ) {
          const [e, t] = y.shift();
          for (const a of Object.values(m)) {
            const o = `${e + a[0]},${t + a[1]}`;
            f(e, t, a) && !(o in g) && ((g[o] = g[`${e},${t}`] + 1), y.push([e + a[0], t + a[1]]));
          }
        }
        const b = new Set([`${p},${c}`]),
          v = (e) => {
            const t = Object.keys(g).filter((t) => !b.has(t) && e(g[t])),
              a = pickR(t) || pickR(Object.keys(g).filter((e) => !b.has(e)));
            return b.add(a), a.split(",").map(Number);
          },
          w = a.items
            ? a.items.map((e) => {
                const [t, a] = v((e) => e >= 4),
                  o = new Image();
                return (o.src = e.src), { ...e, r: t, c: a, v: 0, im: o };
              })
            : BURGLE_ITEMS.slice()
                .sort(() => Math.random() - 0.5)
                .slice(0, rint(3, 5))
                .map(([t, a, o, n]) => {
                  const [s, r] = v((e) => e >= 4),
                    i = Math.max(5, 5 * Math.round((o + (n - o) * e.w * (0.5 + 0.7 * Math.random())) / 5)),
                    l = new Image();
                  return (l.src = `crime/burglary/${a}.png`), { name: t, r: s, c: r, v: i, im: l };
                }),
          k = document.querySelector(".phone > .profile canvas.avatar"),
          $ = (e, [t, a], o) => ({
            type: e,
            r: t,
            c: a,
            tr: t,
            tc: a,
            t: 1,
            dir: null,
            aware: "cop" === e,
            bark: 0,
            ...o,
          }),
          S = [];
        e.owner &&
          S.push(
            $(
              "owner",
              v((e) => e >= 10),
              { dur: 330, chase: "follow", face: npcFace(e.look, e.g, e.age), home: [h ? u - 1 : 0, 0] },
            ),
          );
        for (let t = 0; t < e.dogs; t++)
          S.push(
            $(
              "dog",
              v((e) => e >= 6),
              { dur: 290, chase: "ambush", home: [h ? u - 1 : 0, d - 1] },
            ),
          );
        const x = new Image();
        x.src = `crime/burglary/${e.poodle ? "poodle" : "dog"}.png`;
        const C = new Image();
        C.src = "crime/burglary/policeman.png";
        const I = { r: p, c: c, tr: p, tc: c, t: 1, dir: null, want: null, dur: 230, out: 0, inside: !1 },
          T = [];
        let A = !1,
          M = !1,
          L = 0,
          E = performance.now(),
          H = 0,
          R = 0,
          B = 0;
        const O = [
          ["scatter", 3],
          ["chase", 9],
          ["scatter", 3],
          ["chase", 12],
          ["scatter", 2],
          ["chase", 1e9],
        ];
        let P = 0,
          Y = 0;
        (ev.innerHTML = `<div class="jcw bgl"><div class="jm-tag" style="margin-top:12px">${a.tag || "Crime"}</div>\n      <h4><img src="${a.icon || "crime/raccoon.png"}" alt=""><span>${a.title || "Burglary"}</span></h4>\n      <div class="lead">${a.lead || `Steal as many items as you can from ${e.home} and escape without being caught!`}<br><br>Swipe to change directions!</div>\n      <canvas class="bgl-board"></canvas>\n      <div class="bgl-got"><b>${a.gotLabel || "Collected items:"}</b><span id="bgGot"></span></div></div>`),
          ev.classList.remove("death18"),
          (ev.style.overflow = "");
        const N = ev.querySelector(".bgl-board"),
          j = N.getContext("2d"),
          D = 60,
          _ = h ? 84 : 6;
        (N.width = d * D + 12), (N.height = u * D + 78 + 12);
        const F = (e) => 6 + e * D,
          G = (e) => _ + e * D,
          W = (e) => {
            const t = Math.min(1, e.t);
            return { x: F(e.c + (e.tc - e.c) * t), y: G(e.r + (e.tr - e.r) * t) };
          },
          q = (e, t, a, o) => {
            e && (e.width || e.naturalWidth) && j.drawImage(e, t + (D - o) / 2, a + (D - o) / 2, o, o);
          },
          z = (e, t, a, o) => {
            j.beginPath(), j.moveTo(e, t), j.lineTo(a, o), j.stroke();
          };
        function U() {
          j.clearRect(0, 0, N.width, N.height);
          const e = F(c),
            t = G(0),
            a = G(u),
            o = F(0),
            n = F(d),
            s = h ? t - 78 : a;
          (j.fillStyle = "#faf8d3"),
            j.fillRect(o, t, d * D, u * D),
            j.fillRect(e, s, D, 78),
            (j.strokeStyle = "#e6e4bd"),
            (j.lineWidth = 2);
          for (let e = 1; e < d; e++) z(F(e), t, F(e), a);
          for (let e = 1; e < u; e++) z(o, G(e), n, G(e));
          z(e, h ? t : a, e + D, h ? t : a), (j.fillStyle = r);
          for (let e = 0; e < u; e++)
            for (let t = 0; t < d; t++) "#" === l[e][t] && j.fillRect(F(t) - 0.5, G(e) - 0.5, 61, 61);
          (j.lineCap = "square"), (j.strokeStyle = "rgba(160,170,168,.6)"), (j.lineWidth = 9);
          const p = () => {
            const r = h ? t : a,
              i = h ? s + 2 : s + 78 - 2;
            j.beginPath(),
              j.moveTo(e, r),
              j.lineTo(o, r),
              j.lineTo(o, h ? a : t),
              j.lineTo(n, h ? a : t),
              j.lineTo(n, r),
              j.lineTo(e + D, r),
              j.lineTo(e + D, i),
              j.stroke(),
              j.beginPath(),
              j.moveTo(e, r),
              j.lineTo(e, i),
              j.stroke();
          };
          p(),
            (j.strokeStyle = i),
            (j.lineWidth = 4),
            p(),
            (j.strokeStyle = "#c9cfcc"),
            (j.lineWidth = 2),
            z(e + 2, h ? s + 2 : s + 78 - 2, e + D - 2, h ? s + 2 : s + 78 - 2),
            BG_EXIT.complete &&
              BG_EXIT.naturalWidth &&
              j.drawImage(BG_EXIT, e + 17.4, h ? s + 0.06 * D : s + 78 - 0.48 * D, 25.2, 25.2);
          for (const e of w) e.got || q(e.im, F(e.c), G(e.r), 37.2);
          const m = W(I);
          q(k, m.x, m.y + I.out * (h ? -60 : D), 48);
          for (const e of S) {
            const t = W(e);
            q(
              "owner" === e.type ? e.face : "dog" === e.type ? x : C,
              t.x,
              t.y,
              D * ("dog" === e.type ? 0.7 : 0.8),
            ),
              e.seen &&
                performance.now() - e.seen < 900 &&
                ((j.fillStyle = "#e2401f"),
                (j.font = "900 25.2px sans-serif"),
                (j.textAlign = "center"),
                j.fillText("!", t.x + 0.82 * D, t.y + 0.34 * D));
          }
          H && ((j.fillStyle = `rgba(217,55,43,${0.45 * H})`), j.fillRect(0, 0, N.width, N.height));
        }
        const V = (e, t) =>
            !f(e.r, e.c, t) || (e.type && "cop" !== e.type && e.r + t[0] === p && e.c + t[1] === c),
          K = (e, t, a) => e.r === t && e.c === a;
        function X() {
          const e = w.find((e) => !e.got && K(I, e.r, e.c));
          if (e) {
            (e.got = !0), T.push(e), a.pickup ? a.pickup(e) : chaChing();
            const t = document.createElement("img");
            (t.src = e.im.src), document.getElementById("bgGot").appendChild(t);
          }
          if (K(I, p, c)) {
            if (I.inside)
              return (
                (A = !0),
                ce(),
                (I.dir = null),
                void oe(
                  260,
                  (e) => {
                    (I.out = e), U();
                  },
                  () => setTimeout(() => se(null), 150),
                )
              );
          } else I.inside = !0;
          const t = I.want && m[I.want];
          if ((t && !V(I, t) && (I.dir = I.want), !I.dir || V(I, m[I.dir]))) return void (I.dir = null);
          const o = m[I.dir];
          (I.tr = I.r + o[0]), (I.tc = I.c + o[1]), (I.t = 0), crimeSnd(B++ % 2 ? "Footstep2" : "Footstep1");
        }
        let J = !1;
        function Q(t) {
          if (
            "cop" === t.type ||
            !((e) => {
              if (e.r !== I.r && e.c !== I.c) return !1;
              const t = e.r === I.r ? [0, Math.sign(I.c - e.c)] : [Math.sign(I.r - e.r), 0];
              let a = e.r,
                o = e.c;
              for (; a !== I.r || o !== I.c; ) {
                if (!f(a, o, t)) return !1;
                (a += t[0]), (o += t[1]);
              }
              return !0;
            })(t)
          )
            return;
          const a = performance.now();
          "dog" === t.type
            ? (a - t.bark > 2500 && ((t.bark = a), crimeSnd("Bark")),
              J ||
                A ||
                ((J = !0),
                R ||
                  setTimeout(() => {
                    R || (te(), e.cops2 > 1 && setTimeout(te, 1600));
                  }, 3500)))
            : t.aware || crimeSnd("Scream"),
            (t.aware = !0),
            (t.seen = a);
        }
        function Z(e) {
          const t = Object.entries(m).filter(([t, a]) => !V(e, a)),
            a = e.dir && Object.keys(m).find((t) => m[t][0] === -m[e.dir][0] && m[t][1] === -m[e.dir][1]);
          let o,
            n = t.filter(([e]) => e !== a);
          n.length || (n = t),
            e.aware
              ? "scatter" === O[P][0] && "cop" !== e.type
                ? (o = e.home)
                : ((o = [I.tr, I.tc]),
                  "ambush" === e.chase && I.dir && (o = [I.tr + 2 * m[I.dir][0], I.tc + 2 * m[I.dir][1]]))
              : (o = null);
          const s = o
            ? n.reduce((t, a) => {
                const n = (e.r + t[1][0] - o[0]) ** 2 + (e.c + t[1][1] - o[1]) ** 2;
                return (e.r + a[1][0] - o[0]) ** 2 + (e.c + a[1][1] - o[1]) ** 2 < n ? a : t;
              })
            : pickR(n);
          (e.dir = s[0]), (e.tr = e.r + s[1][0]), (e.tc = e.c + s[1][1]), (e.t = 0);
        }
        function ee(e, t, a) {
          if (e.t >= 1) return a(e);
          (e.t += t / e.dur), e.t >= 1 && ((e.r = e.tr), (e.c = e.tc), (e.t = 1), a(e));
        }
        const te = () => {
          if (A) return;
          crimeSnd("Cops"), R++;
          const e = $("cop", [p, c], { dur: 250, chase: "follow" });
          (e.dir = h ? "down" : "up"), S.push(e);
        };
        function ae() {
          const t = performance.now();
          if (A) return;
          if (!evWrap.classList.contains("open")) return (A = !0), void ce();
          const a = Math.min(50, t - E);
          if (((E = t), M)) {
            const o = (t - L) / 1e3;
            if (((Y += a / 1e3), Y >= O[P][1])) {
              (Y = 0), (P = Math.min(P + 1, O.length - 1));
              for (const e of S)
                if (e.aware && e.t < 1 && "cop" !== e.type) {
                  ([e.r, e.tr] = [e.tr, e.r]), ([e.c, e.tc] = [e.tc, e.c]), (e.t = 1 - e.t);
                  const t = m[e.dir];
                  e.dir = Object.keys(m).find((e) => m[e][0] === -t[0] && m[e][1] === -t[1]);
                }
            }
            !R && o >= e.cops && (te(), e.cops2 > 1 && setTimeout(te, 1600)), ee(I, a, X);
            for (const e of S) ee(e, a, Z), Q(e);
            const n = W(I),
              s = S.find((e) => {
                const t = W(e);
                return Math.hypot(t.x - n.x, t.y - n.y) < 36;
              });
            if (s)
              return (function (e) {
                (A = !0),
                  ce(),
                  hurt(),
                  oe(
                    700,
                    (e) => {
                      (H = e < 1 ? Math.abs(Math.sin(e * Math.PI * 3)) : 0), U();
                    },
                    () => se(e),
                  );
              })(s);
          }
          U();
        }
        const oe = (e, t, a) => {
          const o = performance.now(),
            n = setInterval(() => {
              const s = Math.min(1, (performance.now() - o) / e);
              t(s), s >= 1 && (clearInterval(n), a());
            }, 16);
        };
        function ne(e) {
          if (A || I.out) return;
          M || ((M = !0), (L = performance.now())), (I.want = e);
          const t = m[e];
          if (I.t < 1 && I.dir && m[I.dir][0] === -t[0] && m[I.dir][1] === -t[1])
            return (
              ([I.r, I.tr] = [I.tr, I.r]), ([I.c, I.tc] = [I.tc, I.c]), (I.t = 1 - I.t), void (I.dir = e)
            );
          I.t >= 1 && X();
        }
        function se(o) {
          if ((evWrap.classList.remove("open"), a.done)) return a.done(o, T, J);
          const s = listAnd(T.map((e) => anArt(e.name))),
            r = T.reduce((e, t) => e + t.v, 0);
          if (!o || mods.neverCaught)
            return T.length
              ? ((state.housesBurgled = (state.housesBurgled || 0) + 1),
                (state.burgleLoot = (state.burgleLoot || 0) + r),
                t
                  ? (say(`${n} I stole ${s}.`), t(r, s, e))
                  : ((state.money += r),
                    renderStats(),
                    say(`${n} I stole ${s}, and the pawn shop gave me ${usd(r)} for it.`),
                    notice(
                      "Burglary",
                      `You burgled ${e.home} and stole ${s}!<br><br>The pawn shop gave you ${usd(r)} for the loot.`,
                      null,
                      !0,
                    )))
              : (say(`${n} I escaped without stealing anything.`),
                notice(
                  "Burglary",
                  `You escaped from ${e.home} without stealing anything or being caught.`,
                  null,
                  !0,
                ));
          if ("dog" === o.type && chance(0.5))
            return (
              (state.stats.Health = clamp(state.stats.Health - rint(4, 12))),
              renderStats(),
              say(`${n} Their dog caught me, but I managed to flee before the cops arrived.`),
              notice(
                "Burglary",
                `The ${e.occ}'s dog caught you!<br><br>You managed to flee before the cops arrived.`,
                null,
                !0,
              )
            );
          const i =
            "owner" === o.type
              ? "The homeowner caught you and turned you into the cops!"
              : "dog" === o.type
                ? `The ${e.occ}'s dog caught you and drew the attention of the cops!`
                : J
                  ? `The ${e.occ}'s dog barked and alerted the police!<br><br>The police officer caught you!`
                  : "The police officer caught you!";
          say(
            `${n} ${"owner" === o.type ? "The homeowner" : "dog" === o.type ? "Their dog" : "A police officer"} caught me in the act.`,
          ),
            notice("Busted!", i, null, !0),
            state.record++,
            arrest("burglary");
        }
        let re = 0,
          ie = 0;
        (N.onpointerdown = (e) => {
          (re = e.clientX), (ie = e.clientY);
        }),
          (N.onpointerup = (e) => {
            const t = e.clientX - re,
              a = e.clientY - ie;
            Math.max(Math.abs(t), Math.abs(a)) < 18 ||
              ne(Math.abs(t) > Math.abs(a) ? (t > 0 ? "right" : "left") : a > 0 ? "down" : "up");
          });
        const le = (e) => {
            const t = {
              ArrowUp: "up",
              ArrowDown: "down",
              ArrowLeft: "left",
              ArrowRight: "right",
              w: "up",
              s: "down",
              a: "left",
              d: "right",
            }[e.key];
            t && evWrap.classList.contains("open") && (e.preventDefault(), ne(t));
          },
          ce = () => document.removeEventListener("keydown", le);
        document.addEventListener("keydown", le),
          (N._bgl = {
            P: I,
            catchers: S,
            items: w,
            steer: ne,
            get over() {
              return A;
            },
            exR: p,
            exC: c,
            exitTop: h,
            open: (e, t, a) => f(e, t, m[a]),
          }),
          evWrap.classList.add("open"),
          (E = performance.now());
        const de = setInterval(() => {
          ae(), A && clearInterval(de);
        }, 16);
      }
      function crimePickCard({ icon: e, title: t, lead: a, picks: o, btn: n, go: s, sel: r = [] }) {
        (ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${X_RED}</div>\n      <div class="jm-tag" style="margin-top:12px">Crime</div>\n      <h4><img src="crime/${/\.(png|svg|webp)$/.test(e) ? e : e + ".png"}" alt=""><span>${t}</span></h4>\n      <div class="lead">${a}</div>\n      ${o.map(([e, t], a) => `<label class="hr-lab">${e}</label>\n      <div class="hr-sel"><select data-pk="${a}">${t.map((e, t) => `<option value="${t}"${r[a] === t ? " selected" : ""}>${e}</option>`).join("")}</select></div>`).join("")}\n      <button class="jm-apply ev-btn" id="cpGo">${n}</button>`),
          ev.classList.remove("death18"),
          (ev.style.overflow = "visible");
        const i = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("propX").onclick = i),
          (document.getElementById("cpGo").onclick = () => {
            const e = [...ev.querySelectorAll("[data-pk]")].map((e) => +e.value);
            i(), screen.classList.remove("open"), setTimeout(() => s(...e), 250);
          }),
          evWrap.classList.add("open");
      }
      const ARSON_CAUGHT = [
          "A neighbor saw you setting the {n} on fire and called the cops!",
          "A security camera caught you setting the {n} on fire!",
          "A firefighter spotted you running away from the burning {n}!",
          "A passerby recognized you near the {n} and called the police!",
          "The smell of gasoline on your clothes gave you away when the police arrived at the {n}.",
          "An off-duty cop saw you light up the {n} and tackled you!",
        ],
        ARSON_ODDS = [
          [0.55, 0.1, 0.1],
          [0.5, 0.25, 0.02],
          [0.35, 0.05, 0.05],
        ],
        ARSON_TIER = {
          car: 0,
          dumpster: 0,
          treehouse: 0,
          playground: 0,
          "wheat-field": 0,
          excavator: 0,
          "box-truck": 0,
          apartments: 2,
          school: 2,
          hospital: 2,
          mall: 2,
          hotel: 2,
          subway: 2,
          airplane: 2,
          university: 2,
          "cargo-ship": 2,
          forest: 2,
          helicopter: 2,
          "police-station": 3,
          courthouse: 3,
          lighthouse: 3,
          "power-station": 3,
          stadium: 3,
          prison: 3,
        },
        ARSON_FX = [
          { dmg: [800, 6e4], inj: [0.1, 1], kill: [0.02, 1], noto: [2, 4], odds: 0.1 },
          { dmg: [4e4, 9e5], inj: [0.3, 3], kill: [0.1, 2], noto: [5, 8], odds: 0 },
          { dmg: [5e5, 25e6], inj: [0.7, 25], kill: [0.45, 12], noto: [10, 16], odds: -0.08 },
          { dmg: [5e6, 12e7], inj: [0.6, 15], kill: [0.35, 8], noto: [16, 25], odds: -0.15 },
        ],
        ARSON_OPTIONS = [
          { tier: 0, t: "Small Fire", s: "Torch a car, a dumpster or a field", ico: "trash-can", need: 0 },
          { tier: 1, t: "Building Fire", s: "Burn down a home or a business", ico: "house", need: 0 },
          {
            tier: 2,
            t: "Big Blaze",
            s: "Torch somewhere packed with people",
            ico: "office-building",
            need: 25,
          },
          {
            tier: 3,
            t: "Infamous Landmark",
            s: "Burn a famous landmark to the ground",
            ico: "classical-building",
            need: 60,
          },
          { tier: -1, t: "Random Fire", s: "Let fate pick a target", ico: "fire", need: 0 },
        ],
        ARSON_NICKS = [
          "The Midnight Torch",
          "The Firebug",
          "The Matchstick Menace",
          "The Inferno",
          "The Phantom Arsonist",
          "The Blaze",
          "Captain Kindling",
          "The Human Torch",
        ],
        arsonRec = () =>
          (state.arsonRec ||= {
            fires: 0,
            dmg: 0,
            kills: 0,
            inj: 0,
            arrests: 0,
            noto: 0,
            nick: null,
            pend: { fires: 0, kills: 0, inj: 0 },
          }),
        counts = (e, t) => `${e} ${1 === e ? "count" : "counts"} of ${t}`,
        people = (e, t) => `${e} ${1 === e ? "person" : "people"} ${t}`;
      function openArson() {
        const e = arsonRec();
        (sTitle.textContent = "ARSON"),
          (sSub.style.display = "none"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openCrime);
        const t = (e) => `crime/arson/ui/${e}.png`,
          a = (e, t, a) =>
            `<div class="row arson-stat"><img src="${e}"><div class="t"><b>${t}</b><span>${a}</span></div></div>`;
        (sList.innerHTML =
          `<div class="sec">Reputation</div><div class="row arson-stat"><img src="${t("fire")}"><div class="t"><b>Notoriety</b>${sBar("", e.noto)}</div></div>` +
          a(
            t("newspaper"),
            "Media Nickname",
            e.nick || (e.noto >= 30 ? "" : "The media has not noticed you yet"),
          ) +
          '<div class="sec">Arson Record</div>' +
          a(t("fire-truck"), "Fires Set", e.fires.toLocaleString("en-US")) +
          a(t("money-flying"), "Estimated Damage", usd(e.dmg)) +
          a(t("skull"), "Kills", e.kills.toLocaleString("en-US")) +
          a(t("ambulance"), "Injuries", e.inj.toLocaleString("en-US")) +
          a(t("siren"), "Times Arrested", e.arrests) +
          '<div class="sec">Light a Fire</div>' +
          ARSON_OPTIONS.map((a, o) => {
            const n = e.noto < a.need;
            return `<div class="row${n ? " dis" : ""}" data-ar="${o}"><img src="${t(a.ico)}"><div class="t"><b>${a.t}</b><span>${n ? `Requires ${a.need}% notoriety` : a.s}</span></div>${n ? "" : DOTS}</div>`;
          }).join("")),
          (sList.scrollTop = 0),
          sList.querySelectorAll("[data-ar]").forEach(
            (e) =>
              (e.onclick = () => {
                e.classList.contains("dis") || (play("choice"), arsonCard(ARSON_OPTIONS[+e.dataset.ar].tier));
              }),
          );
      }
      function arsonArrest() {
        const e = arsonRec(),
          t = e.pend,
          a = Math.max(1, t.fires + 1),
          o = [counts(a, "arson")];
        t.kills && o.push(counts(t.kills, "murder")), t.inj && o.push(counts(t.inj, "aggravated assault"));
        const n = o.length > 2 ? `${o.slice(0, -1).join(", ")}, and ${o[o.length - 1]}` : o.join(" and ");
        (CHARGES[n] = [
          Math.min(60, 1 + a + 12 * t.kills + t.inj),
          Math.min(99, 6 + 3 * a + 25 * t.kills + 3 * t.inj),
          t.kills > 0,
        ]),
          e.arrests++,
          (e.pend = { fires: 0, kills: 0, inj: 0 }),
          (e.noto = Math.max(0, e.noto - 10)),
          state.record++,
          arrest(n);
      }
      function arsonCard(e = -1) {
        const t = window.ARSON_EVENTS || [],
          a = (state.arsonSeen ||= []),
          o = arsonRec(),
          n = t.filter((t) => e < 0 || (ARSON_TIER[t.img] ?? 1) === e),
          s = n.filter((e) => !a.includes(t.indexOf(e))),
          r = pickR(s.length ? s : n),
          i = t.indexOf(r);
        a.push(i), a.length > 40 && a.shift();
        const l = `the ${r.n}`,
          c = ARSON_TIER[r.img] ?? 1,
          d = ARSON_FX[c],
          u = (e) => {
            if (3 === e)
              return (
                say(`I decided not to set ${l} on fire.`),
                notice("Arson", `You decided to leave ${l} alone.`, null, !0)
              );
            crimeSnd("FlashlightOn");
            const [t, a, n] = ARSON_ODDS[e],
              s = Math.max(0.1, t + d.odds - 0.002 * o.noto),
              i = Math.random();
            if (i < s || (mods.neverCaught && i >= s + a + n)) {
              const t = 1 === e ? 1.6 : 1,
                a = 100 * Math.round((rint(d.dmg[0], d.dmg[1]) * t) / 100),
                n = chance(Math.min(0.95, d.inj[0] * t)) ? rint(1, d.inj[1]) : 0,
                s = chance(Math.min(0.9, d.kill[0] * t)) ? rint(1, d.kill[1]) : 0;
              o.fires++,
                (o.dmg += a),
                (o.kills += s),
                (o.inj += n),
                o.pend.fires++,
                (o.pend.kills += s),
                (o.pend.inj += n);
              const i = o.noto;
              (o.noto = clamp(o.noto + rint(...d.noto) + (2 === e ? 3 : 0) + Math.min(10, s))),
                (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 5) + (2 === e ? 4 : 0))),
                renderStats();
              const u = () => {
                new Audio("sounds/a16sfx_Camping_Start.wav").play().catch(() => {});
              };
              c >= 2 || 1 === e
                ? (setTimeout(() => crimeSnd("MineExplosion"), 120), setTimeout(u, 650))
                : setTimeout(u, 120),
                (s || n) && setTimeout(() => crimeSnd("Scream"), 900);
              const h =
                s && n
                  ? `${people(n, 1 === n ? "was" : "were")} injured and ${people(s, 1 === s ? "was" : "were")} killed in the fire.`
                  : s
                    ? `${people(s, 1 === s ? "was" : "were")} killed in the fire.`
                    : n
                      ? `${people(n, 1 === n ? "was" : "were")} injured in the fire.`
                      : "";
              say(
                `I set ${l} on fire${1 === e ? " and poured more fuel on it" : 2 === e ? " and stayed to watch it burn" : ""}.${h ? " " + h : ""}`,
              );
              const p =
                1 === e
                  ? "<br><br>The extra fuel made the fire even bigger."
                  : 2 === e
                    ? "<br><br>You stayed and watched it burn."
                    : "";
              return (
                openArson(),
                notice(
                  "Arson",
                  `${r.ok}${p}<br><br>The fire caused an estimated ${usd(a)} in damage.${h ? "<br><br>" + h : ""}`,
                  null,
                  !0,
                ),
                void (!o.nick && o.noto >= 30
                  ? ((o.nick = pickR(ARSON_NICKS)),
                    notice(
                      "Breaking News",
                      `The media has started calling you "${o.nick}" after your string of fires.`,
                      () => {
                        crimeSnd("Stamp"), openArson();
                      },
                    ))
                  : ((i < 25 && o.noto >= 25) || (i < 60 && o.noto >= 60)) &&
                    notice(
                      "Notoriety",
                      "Your notoriety as an arsonist is growing. Bigger targets are now within reach.",
                      () => openArson(),
                    ))
              );
            }
            return i < s + a
              ? ((state.stats.Health = clamp(state.stats.Health - rint(15, 35))),
                hurt(),
                renderStats(),
                state.stats.Health <= 0
                  ? (say(`I burned to death trying to set ${l} on fire.`),
                    notice(
                      "Arson",
                      `The flames flared up and engulfed you while you were setting ${l} on fire!`,
                      () => die(`burns from setting ${l} on fire`),
                      !0,
                    ))
                  : (say(`I badly burned myself trying to set ${l} on fire.`),
                    notice(
                      "Ouch",
                      `The flames flared up and you badly burned yourself trying to set ${l} on fire!`,
                      null,
                      !0,
                    )))
              : i < s + a + n
                ? (say(`I tried to set ${l} on fire, but it would not catch.`),
                  notice("Arson", `You tried to set ${l} on fire, but it just would not catch.`, null, !0))
                : (say(`I was caught trying to set ${l} on fire.`),
                  notice("Busted!", pickR(ARSON_CAUGHT).replace("{n}", r.n), null, !0),
                  screen.classList.remove("open"),
                  void arsonArrest());
          };
        tagCard({
          iconSrc: "crime/fire.png",
          title: "Arson",
          lead: `${r.d}<br><br>What will you do?`,
          choices: [
            [`Set ${l} on fire`, () => u(0)],
            ["Pour more fuel on it", () => u(1)],
            ["Watch it burn", () => u(2)],
            ["Leave it alone", () => u(3)],
          ],
        });
      }
      function kidnapCard() {
        const e = victims()
          .filter((e) => e.age >= 1)
          .slice(0, 8);
        crimePickCard({
          icon: "chains",
          title: "Kidnapping",
          lead: "You're thinking about kidnapping someone and holding them for ransom.",
          picks: [["Pick your victim:", [...e.map((e) => `${e.name} (${e.title})`), "A random stranger"]]],
          btn: "Kidnap them",
          go: (t) => {
            const a = e[t],
              o = a ? a.name.split(" ")[0] : "a stranger",
              n = a ? `${a.rel.replace("your ", "my ")}, ${o},` : "a stranger",
              s = a ? `${a.rel}, ${o},` : "a stranger",
              r = a ? a.age : rint(18, 60),
              i = a ? a.g : chance(0.5) ? "m" : "f",
              l = "f" === i ? "She" : "He",
              c = "f" === i ? "her" : "him",
              d = a ? capFirst(s) : "The stranger",
              u = a ? o : "the stranger",
              h = Math.random();
            if (h >= 0.45 && h < 0.75) {
              const e = r >= 16 && r <= 60,
                t = (e ? 0.25 : 0.06) + (state.stats.Health < 40 ? 0.15 : 0);
              if (chance(t))
                return (
                  say(
                    `I tried to kidnap ${n.replace(/,$/, "")}, but ${l.toLowerCase()} fought back and killed me.`,
                  ),
                  notice(
                    "Fought back",
                    `${d} fought back while you tried to kidnap ${c}!<br><br>${l} overpowered you and beat you to death.`,
                    () => die(`a beating from ${u} during a botched kidnapping`),
                    !0,
                  )
                );
              const o = e ? rint(30, 60) : rint(12, 30);
              if (
                ((state.stats.Health = clamp(state.stats.Health - o)),
                hurt(),
                renderStats(),
                state.stats.Health <= 0)
              )
                return (
                  say(
                    `I tried to kidnap ${n.replace(/,$/, "")}, but ${l.toLowerCase()} fought back and killed me.`,
                  ),
                  notice(
                    "Fought back",
                    `${d} fought back and left you with fatal injuries!`,
                    () => die("injuries from a botched kidnapping"),
                    !0,
                  )
                );
              if (a) {
                const e = [...state.parents, ...state.family, ...state.friends].find(
                  (e) => `${e.first} ${e.last || SURNAME}` === a.name,
                );
                e && (e.rel = rint(0, 5));
              }
              return chance(0.5) && !mods.neverCaught
                ? (say(
                    `I tried to kidnap ${n.replace(/,$/, "")}, but ${l.toLowerCase()} fought back, badly injured me, and called the police.`,
                  ),
                  notice(
                    "Fought back",
                    `${d} fought back while you tried to kidnap ${c}!<br><br>${l} badly injured you and called the police.`,
                    null,
                    !0,
                  ),
                  state.record++,
                  arrest("kidnapping"))
                : (say(
                    `I tried to kidnap ${n.replace(/,$/, "")}, but ${l.toLowerCase()} fought back and badly injured me. I fled before the police arrived.`,
                  ),
                  notice(
                    "Fought back",
                    `${d} fought back while you tried to kidnap ${c}!<br><br>${l} badly injured you, but you managed to get away.`,
                    null,
                    !0,
                  ));
            }
            if (h < 0.45 || mods.neverCaught) {
              if (a) {
                const e = [...state.parents, ...state.family, ...state.friends].find(
                  (e) => `${e.first} ${e.last || SURNAME}` === a.name,
                );
                e && (e.rel = rint(0, 10));
              }
              const e = 1e3 * rint(5, 120);
              return chance(0.6)
                ? ((state.money += e),
                  renderStats(),
                  chaChing(),
                  say(`I kidnapped ${n} and collected a ${usd(e)} ransom before letting them go.`),
                  notice(
                    "Kidnapping",
                    `You kidnapped ${s} and demanded ${usd(e)} for their safe return.<br><br>The ransom was paid and you let them go!`,
                    null,
                    !0,
                  ))
                : (say(`I kidnapped ${a ? n : "a stranger,"} but nobody paid the ransom so I let them go.`),
                  notice(
                    "Kidnapping",
                    `You kidnapped ${s} and demanded ${usd(e)}, but nobody paid the ransom.<br><br>You let them go.`,
                    null,
                    !0,
                  ));
            }
            say(`I bungled the kidnapping of ${n.replace(/,$/, "")}.`),
              notice("Busted!", `You bungled the kidnapping of ${s} and the cops showed up!`, null, !0),
              state.record++,
              arrest("kidnapping");
          },
        });
      }
      const STREET_DRUGS = [
        ["weed", 20, 120],
        ["cocaine", 80, 600],
        ["ecstasy", 25, 200],
        ["meth", 60, 450],
        ["heroin", 90, 700],
        ["LSD", 20, 150],
        ["shrooms", 25, 160],
      ];
      function drugsCard() {
        const e = victims()
          .filter((e) => e.age >= 13)
          .slice(0, 8);
        crimePickCard({
          icon: "pill",
          title: "Sell Drugs",
          lead: "You're thinking about selling drugs.",
          picks: [
            ["Pick a buyer:", [...e.map((e) => `${e.name} (${e.title})`), "A stranger on the street"]],
            ["Pick a drug:", STREET_DRUGS.map((e) => capFirst(e[0]))],
          ],
          btn: "Make the deal",
          go: (t, a) => {
            const o = e[t],
              [n, s, r] = STREET_DRUGS[a],
              i = rint(s, r) * rint(1, 5),
              l = o ? `${o.rel}, ${o.name.split(" ")[0]}` : "a stranger",
              c = o ? l + "," : l,
              d = !o && chance(0.25),
              u = Math.random();
            return d && !mods.neverCaught
              ? (say(`I tried to sell ${n} to an undercover cop.`),
                notice("Busted!", `The stranger you tried to sell ${n} to was an undercover cop!`, null, !0),
                state.record++,
                arrest("drug dealing"))
              : u < 0.65 || mods.neverCaught
                ? ((state.money += i),
                  renderStats(),
                  chaChing(),
                  say(`I sold ${n} to ${c.replace("your ", "my ")} for ${usd(i)}.`),
                  notice("Sell Drugs", `You sold some ${n} to ${c} for ${usd(i)}!`, null, !0))
                : u < 0.85 || !o
                  ? (say(
                      `I tried to sell ${n} to ${l.replace("your ", "my ")}, but they weren't interested.`,
                    ),
                    notice(
                      "Sell Drugs",
                      `You offered to sell some ${n} to ${l}, but they weren't interested.`,
                      null,
                      !0,
                    ))
                  : (say(
                      `${capFirst(c.replace("your ", "my "))} reported me to the police for trying to sell them ${n}.`,
                    ),
                    notice(
                      "Busted!",
                      `${capFirst(c)} reported you to the police for trying to sell them ${n}!`,
                      null,
                      !0,
                    ),
                    state.record++,
                    void arrest("drug dealing"));
          },
        });
      }
      const VANDAL_TARGETS = [
          "a convenience store",
          "your school",
          "a neighbor's car",
          "a park bench",
          "a bus stop",
          "a police car",
          "a church",
          "the town hall",
        ],
        VANDAL_METHODS = [
          ["Spray paint graffiti on it", "spray-painted graffiti on", 0.65],
          ["Smash the windows", "smashed the windows of", 0.45],
          ["Egg it", "egged", 0.75],
          ["Toilet paper it", "toilet-papered", 0.7],
          ["Key it", "keyed", 0.55],
          ["Kick it until it breaks", "kicked in", 0.5],
        ];
      function vandalCard() {
        const e = VANDAL_TARGETS.slice()
          .sort(() => Math.random() - 0.5)
          .slice(0, 5);
        crimePickCard({
          icon: "vandalism",
          title: "Vandalism",
          lead: "You're thinking about vandalizing something.",
          picks: [
            ["Pick a target:", e.map(capFirst)],
            ["Pick a method:", VANDAL_METHODS.map((e) => e[0])],
          ],
          btn: "Vandalize it",
          go: (t, a) => {
            const o = e[t],
              [, n, s] = VANDAL_METHODS[a];
            if (chance(s - ("a police car" === o ? 0.3 : 0)) || mods.neverCaught)
              return (
                (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6))),
                renderStats(),
                say(`I ${n} ${o.replace("your ", "my ")}.`),
                notice("Vandalism", `You ${n} ${o} and got away with it!`, null, !0)
              );
            say(`I got caught vandalizing ${o.replace("your ", "my ")}.`),
              busted("vandalism", "a police car" === o ? 3 : 1);
          },
        });
      }
      const BANK_WEAPONS = [
          ["Sickle", "a sickle"],
          ["BB gun", "a BB gun"],
          ["Toy gun", "a toy gun"],
          ["Stun gun", "a stun gun"],
          ["Machete", "a machete"],
          ["Katana", "a katana"],
          ["Cleaver", "a cleaver"],
          ["Golf club", "a golf club"],
          ["Molotov cocktail", "a Molotov cocktail"],
          ["Silly string", "silly string"],
          ["Sharp acrylic nails", "sharp acrylic nails"],
          ["Unravelled paperclip", "an unravelled paperclip"],
          ["Pistol", "a pistol"],
          ["Baseball bat", "a baseball bat"],
          ["Banana in my pocket", "a banana in your pocket"],
          ["Fake bomb", "a fake bomb"],
        ],
        BANK_DISGUISES = [
          ["Purge mask", "in a Purge mask"],
          ["Guy Fawkes mask", "in a Guy Fawkes mask"],
          ["Furry suit", "in a furry suit"],
          ["Shrek costume", "in a Shrek costume"],
          ["Willy Wonka costume", "in a Willy Wonka costume"],
          ["Batman suit", "in a Batman suit"],
          ["Santa Claus costume", "as Santa Claus"],
          ["Police officer", "as a police officer"],
          ["Homeless person", "as a homeless person"],
          ["Ski mask", "in a ski mask"],
          ["Clown makeup", "in clown makeup"],
          ["Pantyhose over my face", "with pantyhose over your face"],
        ],
        BANK_GETAWAYS = [
          ["Bus", "on a bus"],
          ["Taxi", "in a taxi"],
          ["Subway", "on the subway"],
          ["Train", "on a train"],
          ["Pogo stick", "on a pogo stick"],
          ["Roller skates", "on roller skates"],
          ["Electric scooter", "on an electric scooter"],
          ["Hoverboard", "on a hoverboard"],
          ["Stolen car", "in a stolen car"],
          ["Bicycle", "on a bicycle"],
          ["On foot", "on foot"],
        ],
        bankLoot = () => {
          const e = Math.random();
          return localPrice(e < 0.85 ? rint(5e3, 25e4) : e < 0.98 ? rint(250001, 2e6) : rint(2000001, 2e7));
        };
      function bankOdds(e) {
        let t = 0.28;
        return (
          "crime" === state.talent && (t += 0.1),
          e && (t += 0.03),
          (t -= Math.min(0.1, 0.02 * (state.bankBusts || 0))),
          Math.max(0.08, Math.min(0.6, t))
        );
      }
      function bankRobberyCard(e) {
        const t = state.city || COUNTRIES[state.country][1],
          a = COUNTRIES[state.country][0],
          o = pickUnique(
            [
              (e) => `${e} Community Bank`,
              () => `${t} Credit Union`,
              (e) => `${e} Savings & Loan`,
              () => `First National Bank of ${t}`,
              (e) => `${e} Trust`,
              () => `Bank of ${a}`,
              (e) => `${e} Federal Credit Union`,
            ],
            4,
          ).map((e) => e(any(LAST))),
          n = pickUnique(BANK_WEAPONS, 5),
          s = pickUnique(BANK_DISGUISES, 5),
          r = (state.cars || []).find((e) => !e.stolen),
          i = [
            ...pickUnique(BANK_GETAWAYS, r ? 4 : 5),
            ...(r ? [[`My ${carName(r)}`, `in your ${carName(r)}`, !0]] : []),
          ];
        crimePickCard({
          icon: "bank",
          title: "Bank Robbery",
          lead: "You are planning a bank robbery. Choose wisely.",
          btn: "Rob it",
          picks: [
            ["Pick your bank:", o],
            ["Pick your weapon:", n.map((e) => e[0])],
            ["Pick your disguise:", s.map((e) => e[0])],
            ["Pick your getaway:", i.map((e) => e[0])],
          ],
          go: (t, a, r, l) => {
            const c = o[t],
              [, d] = n[a],
              [, u] = s[r],
              [, h, p] = i[l];
            if ((mischief(), chance(bankOdds(p)) || mods.neverCaught)) {
              const t = bankLoot();
              return (
                chaChing(),
                say(
                  `I robbed ${c} using ${d.replace("your", "my")} while disguised ${u.replace("your", "my")}, and escaped ${h.replace("your", "my")} with ${usd(t)}!`,
                ),
                notice(
                  "Successful heist!",
                  `You successfully robbed ${c} using ${d} while disguised ${u}!<br><br>You escaped ${h} and made off with ${usd(t)}!`,
                  () => {
                    if (e) return e(t, c);
                    (state.money += t), renderStats();
                  },
                  !0,
                )
              );
            }
            (state.bankBusts = (state.bankBusts || 0) + 1),
              crimeSnd("Cops"),
              say(`I was caught trying to rob ${c}.`),
              notice(
                "Horrible heist",
                `You were caught trying to rob ${c} using ${d} while disguised ${u}!<br><br>The police have arrived to arrest you.`,
                () => busted("bank robbery"),
                !0,
              );
          },
        });
      }
      const ID_JOBS = [
          ["Cashier", "Barista", "Janitor", "Bus Driver", "Student", "Retired Mail Carrier"],
          ["Accountant", "Nurse", "Teacher", "Electrician", "Real Estate Agent", "Retired Teacher"],
          ["Surgeon", "Lawyer", "Investment Banker", "Software Engineer", "Dentist", "Retired CEO"],
        ],
        ID_TAGS = [
          "An ordinary face. An extraordinary risk.",
          "Nobody checks the signature anyway.",
          "Same height, same hair. Close enough?",
          "A spotless credit score, for now.",
          "They never shred their mail.",
          "Their password is probably their dog's name.",
        ],
        riskOf = (e) =>
          e < 35 ? ["Low", "#2fa03b"] : e < 65 ? ["Moderate", "#f5841f"] : ["High", "#d32f2f"],
        idSkill = () =>
          clamp(
            Math.round(
              0.6 * state.stats.Smarts +
                ("crime" === state.talent ? 25 : 0) +
                Math.min(15, 3 * (state.idThefts || 0)),
            ),
          );
      function idCandidates() {
        const e = PG();
        return [0, 1, 2].map(() => {
          const t = any([0, 1, 1, 2]),
            a = 0 === t && chance(0.4) ? rint(65, 80) : rint(20, 62),
            o = any(
              a >= 65
                ? ID_JOBS[t].filter((e) => /Retired/.test(e))
                : ID_JOBS[t].filter((e) => !/Retired/.test(e)),
            ),
            n = [rint(8, 35), rint(35, 70), rint(70, 97)][t],
            s = clamp(Math.round(1.4 * Math.abs(a - state.age) + rint(5, 25)));
          return {
            first: uname(e),
            last: ulast(),
            g: e,
            age: a,
            job: o,
            wealth: n,
            diff: s,
            look: randomLook(e, a),
            edu: 2 === t ? "Graduate School" : t ? "University" : "High School",
            marital: any(["Single", "Married", "Divorced", a > 65 ? "Widowed" : "Married"]),
            tag: any(ID_TAGS),
            risk: clamp(Math.round(0.55 * n + 0.35 * s + rint(0, 12))),
          };
        });
      }
      const idHead = () =>
          `<div class="jm-x" id="idtX" style="left:-14px;top:-14px">${X_RED}</div>\n    <div class="ev-tag" style="margin-top:12px"><i class="idt-me"></i><span class="who">${state.first} ${SURNAME}</span><span class="kind">You</span></div>`,
        idBar = (e, t, a) =>
          `<b>${e}</b><i><u style="width:${Math.max(3, t)}%;background:${a || barCol(t)}"></u></i>`;
      function idOpen(e, t) {
        ev.classList.remove("death18"),
          (ev.innerHTML = `<div class="jcw idt">${idHead()}${e}</div>`),
          (ev.style.overflow = "visible"),
          ev.querySelector(".idt-me").replaceWith(npcFace(state.look, PG(), state.age, "happy", "ev-av")),
          ev.querySelectorAll("[data-face]").forEach((e) => {
            const t = JSON.parse(e.dataset.face);
            e.replaceWith(npcFace(t.look, t.g, t.age, "happy", e.className));
          });
        const a = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("idtX").onclick = () => {
          play("dismiss"), a();
        }),
          t(a),
          evWrap.classList.add("open"),
          queueMicrotask(() => {
            const e = document.getElementById("idtX");
            !e ||
              ev.scrollHeight <= ev.clientHeight + 2 ||
              (ev.style.setProperty("overflow", "auto", "important"),
              (e.style.left = "6px"),
              (e.style.top = "6px"));
          });
      }
      const faceTag = (e, t) =>
          `<i class="${t}" data-face='${JSON.stringify({ look: e.look, g: e.g, age: e.age }).replace(/'/g, "&#39;")}'></i>`,
        ID_METHODS = [
          ["Phishing email", 0.05, 1],
          ["Steal their mail", 0.02, 0.8],
          ["Dig through their trash", 0.08, 0.6],
          ["Card skimmer at a gas station", -0.03, 1.1],
          ["Pretend to be their bank on the phone", 0.02, 1.2],
          ["Hack their social media", -0.08, 1.4],
        ];
      function identityTheftCard(e = idCandidates(), t = [0, 0]) {
        crimePickCard({
          icon: "idcard.png",
          title: "Identity Theft",
          lead: "You're thinking about stealing someone's identity.",
          btn: "View identity",
          sel: t,
          picks: [
            ["Pick your target:", e.map((e) => `${e.first} ${e.last} (${e.job}, ${e.age})`)],
            ["Pick your method:", ID_METHODS.map((e) => e[0])],
          ],
          go: (t, a) => identityProfile(e, t, a),
        });
      }
      function identityProfile(e, t, a) {
        const o = e[t],
          n = state.city || COUNTRIES[state.country][1],
          [s, r] = riskOf(o.risk);
        idOpen(
          `<h4><img src="act/profile.png" alt=""><span>Identity Profile</span></h4>\n      <div class="idt-who">${faceTag(o, "idt-face")}<div><b>${o.first} ${o.last}</b><span>Risk: <em style="color:${r}">${s}</em></span></div></div>\n      <table class="jc idt-tb"><tbody>${[
            ["Age", o.age],
            ["Occupation", o.job],
            ["Education", o.edu],
            ["Marital status", o.marital],
            ["Location", n],
            ["Method", ID_METHODS[a][0]],
          ]
            .map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`)
            .join(
              "",
            )}</tbody></table>\n      <div class="ev-bars">${idBar("Wealth", o.wealth)}${idBar("Suspicion", o.risk, r)}${idBar("Difficulty", o.diff, riskOf(o.diff)[1])}${idBar("Your crime skill", idSkill(), "#2fa03b")}</div>\n      <div class="idt-tag">${o.tag}</div>\n      <button class="jm-apply ev-btn" id="idtGo">Attempt identity theft</button><button class="jm-apply ev-btn" id="idtBack">Choose someone else</button>`,
          (n) => {
            (document.getElementById("idtGo").onclick = () => {
              play("choice"), n(), identityAttempt(o, a);
            }),
              (document.getElementById("idtBack").onclick = () => {
                play("choice"), n(), setTimeout(() => identityTheftCard(e, [t, a]), 120);
              });
          },
        );
      }
      function identityAttempt(e, t = 0) {
        const [, a, o] = ID_METHODS[t],
          n = `${e.first} ${e.last}`,
          s = Math.max(0.1, Math.min(0.9, 0.85 - e.risk / 120 + idSkill() / 300 + a));
        if ((mischief(), (state.idThefts = (state.idThefts || 0) + 1), chance(s) || mods.neverCaught)) {
          const t = localPrice(
              Math.round((rint(e.wealth * e.wealth * 3, e.wealth * e.wealth * 10) + rint(200, 2e3)) * o),
            ),
            a = rint(1, 6);
          return (
            (state.money += t),
            renderStats(),
            chaChing(),
            say(
              `I stole ${n}'s identity, opened ${a} credit card${a > 1 ? "s" : ""} in ${"f" === e.g ? "her" : "his"} name and took ${usd(t)}.`,
            ),
            idOpen(
              `<h4><img src="crime/idcard.png" alt=""><span>Identity Stolen</span></h4>\n        <div class="idt-who">${faceTag(e, "idt-face")}<b>${n}</b></div>\n        <div class="lead">You passed as ${n}, opened credit cards in ${"f" === e.g ? "her" : "his"} name and drained the accounts. Nobody suspects a thing.</div>\n        <table class="jc idt-tb"><tbody><tr><td><b>Money taken:</b> ${usd(t)}</td></tr><tr><td><b>Credit cards opened:</b> ${a}</td></tr></tbody></table>\n        <button class="jm-apply ev-btn hr-green" id="idtOk">Continue</button>`,
              (e) => {
                document.getElementById("idtOk").onclick = () => {
                  play("choice"), e();
                };
              },
            )
          );
        }
        crimeSnd("Cops"),
          say(`I was caught trying to steal ${n}'s identity.`),
          idOpen(
            `<img class="idt-cop" src="emoji/1f46e.png" alt=""><h4 class="idt-caught"><span>Caught in the Act!</span></h4>\n      <div class="lead">Your attempt to impersonate ${n} raised suspicion at the bank. The police have been notified.</div>\n      <div class="idt-cons"><p>Consequences</p><div class="ev-bars nb">${idBar("Identity attempt: Failed", 85, "#d32f2f")}${idBar("Reputation: Decreased", 60, "#f5841f")}${idBar("Police attention: High", 85, "#d32f2f")}</div></div>\n      <button class="jm-apply ev-btn" id="idtOk">Continue</button>`,
            (e) => {
              document.getElementById("idtOk").onclick = () => {
                play("choice"), e(), screen.classList.remove("open"), busted("identity theft");
              };
            },
          );
      }
      function crimeEvent([e, t, a]) {
        if ("hack" === e) return hackCard();
        if ("identity" === e) return identityTheftCard();
        if ("art" === e && window.ART_THEFT) return ART_THEFT.open();
        if ("jewel" === e && window.ART_THEFT) return ART_THEFT.jewelHeist();
        if ("counterfeit" === e && window.COUNTERFEIT) return COUNTERFEIT.open();
        if ("smuggle" === e && window.SMUGGLING) return SMUGGLING.open();
        if ("arson" === e) return openArson();
        if ("kidnap" === e) return kidnapCard();
        if ("drugs" === e) return window.DRUG_EMPIRE ? DRUG_EMPIRE.open() : drugsCard();
        if ("vandal" === e) return vandalCard();
        const o = (e) =>
            openEvent({
              kind: "Crime",
              make: () => ({ who: a, av: "1f47a", icon: "1f47a", title: a, feedback: !0, ...e }),
            }),
          n = (e, t) => ((state.money += e), renderStats(), t);
        if ("mischief" === e)
          return o({
            desc: "What kind of mischief do you want to get into?",
            choices: [
              [
                "Egg a house",
                () =>
                  attempt(
                    0.75,
                    () => fx({ Happiness: 5 }, "I egged a house in my neighborhood."),
                    "vandalism",
                    1,
                  ),
              ],
              [
                "Make a prank call",
                () =>
                  attempt(
                    0.85,
                    () => fx({ Happiness: 4 }, "I made a prank call to a random number. They fell for it!"),
                    "making prank calls",
                    1,
                  ),
              ],
              [
                "Spray graffiti",
                () =>
                  attempt(
                    0.6,
                    () => fx({ Happiness: 6 }, "I spray-painted graffiti on a wall downtown."),
                    "vandalism",
                    1,
                  ),
              ],
              [
                "Ding dong ditch",
                () =>
                  attempt(
                    0.8,
                    () => fx({ Happiness: 4 }, "I played ding dong ditch on my neighbors."),
                    "trespassing",
                    1,
                  ),
              ],
            ],
          });
        if ("shoplift" === e)
          return o({
            desc: "Which store do you want to steal from?",
            choices: [
              [
                "A grocery store",
                () =>
                  attempt(
                    0.7,
                    () => fx({ Happiness: 3 }, "I shoplifted a candy bar from a grocery store."),
                    "shoplifting",
                    1,
                  ),
              ],
              [
                "A clothing store",
                () =>
                  attempt(
                    0.55,
                    () => n(rint(40, 200), "I shoplifted a jacket from a clothing store and sold it."),
                    "shoplifting",
                    1,
                  ),
              ],
              [
                "An electronics store",
                () =>
                  attempt(
                    0.4,
                    () =>
                      n(
                        rint(300, 1200),
                        "I shoplifted a pair of headphones from an electronics store and sold them.",
                      ),
                    "shoplifting",
                    2,
                  ),
              ],
            ],
          });
        if ("pickpocket" === e) {
          const e = person(18, 80);
          return o({
            who: e.full,
            person: e,
            av: e.av,
            angry: !1,
            desc: `You spot ${e.first}, a ${e.age}-year-old ${e.kid}, with a wallet sticking out of ${"he" === e.he ? "his" : "her"} back pocket.`,
            choices: [
              [
                "Grab the wallet",
                () =>
                  attempt(
                    0.6,
                    () => n(rint(5, 400), `I pickpocketed ${e.first} and got away with some cash.`),
                    "pickpocketing",
                    1,
                  ),
              ],
              ["Back out", () => `I chickened out of pickpocketing ${e.first}.`],
            ],
          });
        }
        if ("porch" === e)
          return o({
            desc: "There's a package sitting on your neighbor's porch.",
            choices: [
              [
                "Steal it",
                () =>
                  attempt(
                    0.75,
                    () => {
                      const [e, t] = pickR([
                        ["a pair of sneakers", 90],
                        ["a phone case", 15],
                        ["a smart speaker", 60],
                        ["a box of dog food", 30],
                        ["a designer handbag", 400],
                        ["a gaming console", 450],
                        ["a bag of socks", 8],
                      ]);
                      return n(t, `I stole a package off my neighbor's porch. It had ${e} inside.`);
                    },
                    "mail theft",
                    1,
                  ),
              ],
              ["Leave it alone", () => "I left my neighbor's package alone."],
            ],
          });
        if ("burglary" === e) return burglaryCard();
        if ("gta" === e) return gtaCard();
        if ("bank" === e && window.BANK_HEIST && !isOldEra()) return BANK_HEIST.open(); // [Bank Heist pack]
        if ("bank" === e) return bankRobberyCard();
        if ("train" === e)
          return o({
            desc: "A cargo train full of valuables is passing through town.",
            choices: [
              [
                "Rob it",
                () =>
                  attempt(
                    0.2,
                    () => n(rint(1e5, 2e6), "I robbed a train and got away with a fortune!"),
                    "train robbery",
                    4,
                  ),
              ],
              ["Back out", () => "I chickened out of robbing a train."],
            ],
          });
        if ("embezzle" === e) {
          const e = state.job.pay || 3e4,
            t = (e, t) =>
              attempt(
                t,
                () => n(e, `I embezzled ${usd(e)} from ${state.job.emp || "work"}.`),
                "embezzlement",
                3,
              );
          return o({
            desc: `How much do you want to embezzle from ${state.job.emp || "your employer"}?`,
            choices: [
              [usd(Math.round(0.05 * e)), () => t(Math.round(0.05 * e), 0.75)],
              [usd(Math.round(0.25 * e)), () => t(Math.round(0.25 * e), 0.5)],
              [usd(Math.round(e)), () => t(Math.round(e), 0.25)],
            ],
          });
        }
        const s = victims().slice(0, 6);
        return s.length
          ? "murder" === e
            ? murderCard(s)
            : "hitman" === e
              ? hitmanCard(s)
              : void 0
          : notice(a, "There is nobody in your life to target.");
      }
