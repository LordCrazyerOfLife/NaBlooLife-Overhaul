      function openFertility() {
        (sTitle.textContent = "FERTILITY"),
          (sSub.style.display = "none"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = openActivities);
        const e = "f" === BIO(),
          t = (e, t, a) =>
            `<div class="row" data-fe="${e}"><img src="fertility/${e}.png"><div class="t"><b>${t}</b><span>${a}</span></div>${DOTS}</div>`;
        (sList.innerHTML =
          t(
            "donate",
            e ? "Donate Eggs" : "Donate Sperm",
            `Give your ${e ? "eggs" : "sperm"} to someone in need`,
          ) +
          t("ivf", "IVF", "Get in-vitro fertilization") +
          t("surrogate", e ? "Sperm Donor" : "Surrogate", e ? "Find a sperm donor" : "Hire a surrogate") +
          t("sterilize", e ? "Tubal Ligation" : "Vasectomy", "Get sterilized")),
          (sList.scrollTop = 0),
          sList.querySelectorAll("[data-fe]").forEach(
            (e) =>
              (e.onclick = () => {
                if ((play("choice"), "surrogate" !== e.dataset.fe)) return comingSoon();
                screen.classList.remove("open"), withLoading(openSurrogates);
              }),
          ),
          screen.classList.add("open");
      }
      function openSurrogates() {
        syncProfile();
        const e = "f" === BIO();
        (sTitle.textContent = e ? "SPERM DONORS" : "SURROGATES"),
          (sSub.style.display = "none"),
          (sBack.innerHTML = X_ICON),
          (sBack.onclick = () => screen.classList.remove("open"));
        const t = Array.from({ length: 6 }, () => {
          const t = makeLover({ g: e ? "m" : "f", ages: e ? [21, 45] : [21, 38] });
          return (
            (t.cost = localPrice(
              e ? 1e3 * rint(2, 25) + 100 * rint(0, 9) : 1e3 * rint(45, 125) + 100 * rint(0, 9),
            )),
            (t.edu = t.prof.edu),
            t
          );
        });
        (sList.innerHTML = t
          .map(
            (e, t) =>
              `<div class="row" data-sg="${t}"><i class="face" data-sgf="${t}"></i><div class="t"><b>${e.first} ${e.last} <em>(Age ${loverAge(e)})</em></b><span>${usd(e.cost)}</span></div>${DOTS}</div>`,
          )
          .join("")),
          sList.querySelectorAll("i[data-sgf]").forEach((e) => {
            const a = t[+e.dataset.sgf];
            e.replaceWith(npcFace(a.look, a.g, loverAge(a), "happy", "face"));
          }),
          sList.querySelectorAll("[data-sg]").forEach(
            (e) =>
              (e.onclick = () => {
                play("choice"), surrogateCard(t[+e.dataset.sg]);
              }),
          ),
          (sList.scrollTop = 0),
          screen.classList.add("open");
      }
      const sgFace = (e, t) =>
          t.querySelector("img").replaceWith(npcFace(e.look, e.g, loverAge(e), "happy", "sg-face")),
        sgRole = (e) => ("m" === e.g ? "sperm donor" : "surrogate");
      function surrogateCard(e) {
        jCard({
          tag: "Fertility",
          iconSrc: "emoji/1f469.png",
          title: `${e.first} ${e.last}`,
          close: !0,
          lead: `Approach ${e.first} ${e.last} to be your ${sgRole(e)} today!`,
          rows: [
            ["Cost", usd(e.cost)],
            ["Age", loverAge(e)],
            ["Education", e.edu],
            ["Occupation", e.job],
          ],
          bars: [
            ["Looks", e.looks],
            ["Smarts", e.smarts],
            ["Craziness", e.crazy, barCol(100 - e.crazy)],
          ],
          choices: [[`Select ${herOf(e)}`, () => setTimeout(() => surrogateDonors(e), 80)]],
        }),
          sgFace(e, ev.querySelector("h4"));
      }
      const fertPartner = () =>
        (state.spouse && !state.spouse.dead ? state.spouse : null) || mainLover() || null;
      function surrogateDonors(e) {
        const t = fertPartner(),
          a = { first: state.first, last: SURNAME, g: PG(), you: !0 },
          o = "m" === e.g,
          n = sgRole(e),
          s = herOf(e),
          r = o ? [a] : [...("f" === BIO() ? [a] : []), ...(t && "f" === t.g ? [t] : []), e],
          i = o ? [e] : [...("m" === BIO() ? [a] : []), ...(t && "m" === t.g ? [t] : [])];
        i.length || i.push({ first: "Anonymous", last: "Donor", g: "m", anon: !0 });
        const l = (t) =>
          t
            .map(
              (t, a) =>
                `<option value="${a}">${t.first} ${t.last} (${((t) => (t.you ? "You" : t === e ? capWords(n) : t.anon ? "Anonymous" : loverTitle(t)))(t)})</option>`,
            )
            .join("");
        ev.classList.remove("death18"),
          (ev.innerHTML = `<div class="jcw"><div class="jm-x" id="sgX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Fertility</div>\n      <h4><img src="emoji/1f469.png" alt=""><span>${e.first} ${e.last}</span></h4>\n      <div class="lead">Ask ${e.first} ${e.last} to be your ${n} today!</div>\n      <table class="jc"><tbody><tr><td><b>Cost:</b> ${usd(e.cost)}</td></tr></tbody></table>\n      <label class="hr-lab">Pick your egg donor:</label><div class="hr-sel"><select id="sgEgg">${l(r)}</select></div>\n      <label class="hr-lab">Pick your sperm donor:</label><div class="hr-sel"><select id="sgSperm">${l(i)}</select></div>\n      <button class="jm-apply ev-btn" data-c="1">Ask ${s}</button><button class="jm-apply ev-btn" data-c="0">Actually, never mind</button>\n      <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div></div>`),
          sgFace(e, ev.querySelector("h4")),
          (ev.style.overflow = "visible");
        const c = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        document.getElementById("sgX").onclick = () => {
          play("dismiss"), c();
        };
        const d = (a) => {
          const o = r[+document.getElementById("sgEgg").value],
            s = i[+document.getElementById("sgSperm").value];
          if ((c(), !a)) return;
          if (state.money < e.cost)
            return notice(
              "Flat broke",
              `You can't afford to hire ${e.first} as your ${n}.`,
              null,
              !1,
              brokeRows(e.cost),
            );
          screen.classList.remove("open");
          const l = () => askSurrogate(e, o, s);
          if (!t || chance(clamp(t.rel) / 160)) return l();
          const d = loverTitle(t).toLowerCase(),
            u = "f" === t.g ? "She" : "He",
            h = "f" === t.g ? "her" : "him";
          setTimeout(
            () =>
              jCard({
                tag: loverTitle(t),
                person: { name: `${t.first} ${t.last}`, look: t.look, g: t.g, age: loverAge(t) },
                iconSrc: "fertility/surrogate.png",
                title: "Surrogate",
                lead: `Your ${d}, ${t.first}, is not interested in using a ${n}.<br><br>What will you do?`,
                surprise: !0,
                choices: [
                  [
                    `Argue with ${h}`,
                    () => {
                      if (((t.rel = clamp(t.rel - rint(5, 12))), chance(0.4)))
                        return (
                          say(
                            `I argued with my ${d}, ${t.first}, about using a ${n}. ${u} eventually came around.`,
                          ),
                          l()
                        );
                      say(`I argued with my ${d}, ${t.first}, about using a ${n}.`),
                        notice(
                          "Shut down",
                          `You argued with ${t.first}, but ${u.toLowerCase()} still doesn't want a ${n}.`,
                          null,
                          !0,
                        );
                    },
                  ],
                  [
                    "Proceed anyway",
                    () => {
                      (t.rel = clamp(t.rel - rint(10, 20))), (t.sgGrudge = !0), l();
                    },
                  ],
                  [
                    "Never mind then",
                    () => say(`I decided not to use a ${n} because my ${d}, ${t.first}, wasn't interested.`),
                  ],
                ],
              }),
            80,
          );
        };
        ev.querySelectorAll("[data-c]").forEach((e) => (e.onclick = () => d("1" === e.dataset.c))),
          (ev.querySelector(".ev-surprise").onclick = () => d(chance(0.5))),
          evWrap.classList.add("open");
      }
      const SG_NO = {
        health: [
          ["Not a chance", "{She}'s worried you won't live long enough to raise a child."],
          ["Bad omen", "{She} thinks you look way too sickly to be a parent."],
        ],
        age: [
          ["Too old", "{She} thinks you're too old to be starting a family."],
          ["No way", "{She} says you'd be mistaken for the kid's great-grandparent."],
        ],
        looks: [
          ["{She} was weird anyways", "{She} thinks you're a little too creepy to be parenting a child."],
          ["Rude", "{She} took one look at you and laughed."],
        ],
        any: [
          ["No money for you then", "{She} doesn't like your attitude."],
          ["Changed {her} mind", "{She} decided {she} isn't ready to help you have a child."],
          ["Not happening", "{She} got a bad vibe from you."],
        ],
      };
      function askSurrogate(e, t, a) {
        const o = state.stats.Health,
          n = state.stats.Looks,
          s = state.age,
          r = `${e.first} ${e.last}`,
          i = Math.max(
            0.05,
            Math.min(
              0.92,
              0.55 + (o - 50) / 160 + (n - 50) / 180 - 0.018 * Math.max(0, s - 40) - e.crazy / 600,
            ),
          );
        if (!chance(i)) {
          const t =
              o < 35 && chance(0.6)
                ? "health"
                : s > 55 && chance(0.6)
                  ? "age"
                  : n < 35 && chance(0.6)
                    ? "looks"
                    : "any",
            a = prOf(e),
            i = (e) =>
              e
                .replace(/\{She\}/g, a.He)
                .replace(/\{she\}/g, a.he)
                .replace(/\{her\}/g, a.his),
            [l, c] = pickR(SG_NO[t]).map(i);
          return (
            say(`I asked ${r} to be my ${sgRole(e)}, but ${a.he} refused.`),
            setTimeout(
              () => notice(l, `${r} has refused to be your ${sgRole(e)}.<br><br>${c}`, sgGrudge, !0),
              80,
            )
          );
        }
        if (((state.money -= e.cost), renderStats(), "m" === e.g))
          return (
            (state.babies ||= []).push({
              due: state.age + 1,
              keep: !0,
              role: "sperm donor",
              other: { first: e.first, last: e.last, g: "m", look: e.look },
            }),
            say(`I paid ${r} ${usd(e.cost)} to be my sperm donor. I'm now pregnant!`),
            fx({ Happiness: +rint(4, 9) }, ""),
            setTimeout(
              () =>
                notice(
                  "Pregnant!",
                  `${r} agreed to be your sperm donor.<br><br>You are now pregnant!`,
                  sgGrudge,
                  !0,
                ),
              80,
            )
          );
        const l = t.you || t === e ? (a.you || a.anon ? e : a) : t;
        (state.babies ||= []).push({
          due: state.age + 1,
          keep: !0,
          surrogate: { first: e.first, last: e.last },
          role: "surrogate",
          other: { first: l.first, last: l.last, g: l.g, look: l.look },
        }),
          say(`I paid ${r} ${usd(e.cost)} to be my surrogate. She's now pregnant with my baby!`),
          fx({ Happiness: +rint(4, 9) }, ""),
          setTimeout(
            () =>
              notice(
                "Pregnant!",
                `${r} agreed to be your surrogate and is now pregnant with your baby!`,
                sgGrudge,
                !0,
              ),
            80,
          );
      }
      function sgGrudge() {
        const e = fertPartner();
        if (!e || !e.sgGrudge) return;
        delete e.sgGrudge;
        const t = loverTitle(e).toLowerCase(),
          a = "f" === e.g ? "her" : "him",
          o = "f" === e.g ? "her" : "his",
          n = "f" === e.g ? "She" : "He";
        queuePopup(() =>
          jCard({
            tag: loverTitle(e),
            person: { name: `${e.first} ${e.last}`, look: e.look, g: e.g, age: loverAge(e), mood: "angry" },
            iconSrc: "emoji/1f92c.png",
            title: "Argument",
            lead: `Your ${t}, ${e.first}, is arguing with you because you went to a fertility clinic against ${o} wishes.<br><br>What will you do?`,
            surprise: !0,
            choices: [
              [
                `Apologize to ${a}`,
                () => {
                  (e.rel = clamp(e.rel + rint(3, 8))),
                    say(
                      `I apologized to my ${t}, ${e.first}, for going to a fertility clinic against ${o} wishes.`,
                    );
                },
              ],
              [
                `Argue back to ${a}`,
                () => {
                  if (((e.rel = clamp(e.rel - rint(8, 15))), e.rel < 20 && chance(0.5)))
                    return (
                      toEx(e),
                      say(
                        `My ${t}, ${e.first}, broke up with me after we argued about the fertility clinic.`,
                      ),
                      notice("Dumped", `${n} broke up with you!`, null, !0)
                    );
                  say(`I argued with my ${t}, ${e.first}, about the fertility clinic.`);
                },
              ],
            ],
          }),
        );
      }
      const modLooksName = () =>
          mods.modHair && mods.modSkin ? "Modded Looks" : mods.modSkin ? "Modded Skin & Eyes" : "Modded Hair",
        ART_SUBJECTS = {
          Landscape: [401, 411, 428, 429, 430, 431, 435, 439],
          Portrait: [403, 404, 405, 409, 410, 412, 416, 418, 425, 433],
          "Still Life": [400, 402, 421, 426, 427, 436],
          Abstract: [414, 417, 419, 423, 424, 434, 437, 438, 440],
          Animal: [413, 420, 422],
        },
        ART_MEDIUMS = {
          Oil: [60, 1.3],
          Acrylic: [30, 1],
          Watercolor: [25, 0.9],
          Charcoal: [10, 0.7],
          "Spray Paint": [40, 0.85],
        },
        ART_WORDS = {
          Landscape: [
            ["Sunset", "Morning", "Silent", "Golden", "Misty", "Distant", "Autumn", "Frozen"],
            ["Hills", "Harbor", "Valley", "Meadow", "Shore", "Forest", "Lake", "Fields"],
          ],
          Portrait: [
            ["Lady", "Old Man", "Stranger", "Dancer", "Sailor", "Girl", "Boy", "Widow"],
            [
              "in Blue",
              "with a Hat",
              "at the Window",
              "Smiling",
              "in Red",
              "Dreaming",
              "with Pearls",
              "Alone",
            ],
          ],
          "Still Life": [
            ["Bowl of", "Vase of", "Plate of", "Basket of", "Jar of", "Table of"],
            ["Lemons", "Sunflowers", "Pears", "Roses", "Apples", "Shells", "Candles", "Grapes"],
          ],
          Abstract: [
            ["Fractured", "Electric", "Silent", "Infinite", "Broken", "Liquid", "Neon", "Burning"],
            ["Thoughts", "Noise", "Geometry", "Echoes", "Memory", "Chaos", "Rhythm", "Static"],
          ],
          Animal: [
            ["Sleeping", "Wild", "Lonely", "Proud", "Curious", "Old", "Little", "Midnight"],
            ["Fox", "Dog", "Wolf", "Horse", "Cat", "Owl", "Stag", "Rabbit"],
          ],
        };
      state.art = {
        skill: rint(0, 12),
        fame: 0,
        fans: 0,
        sold: 0,
        fameOn: !1,
        made: {},
        classAge: -1,
        showAge: -1,
      };
      const FAME_AT = 100;
      function addFans(e) {
        const t = state.art;
        (t.fans += e),
          !t.fameOn &&
            t.fans >= FAME_AT &&
            ((t.fameOn = !0),
            (t.fame = Math.max(t.fame, 5)),
            renderStats(),
            say("People are starting to recognize me for my paintings."),
            setTimeout(
              () =>
                notice("Fame unlocked!", "So many people love your paintings that you are becoming famous!"),
              0,
            ));
      }
      const PRICE_TIERS = [
        [1, 0, "Market value"],
        [1.25, 25, "+25%"],
        [1.5, 100, "+50%"],
        [2, 300, "Double"],
        [3, 1e3, "Triple"],
      ];
      state.paintings = [];
      const artValue = (e) => {
          const t = Math.max(0, state.age - e.made),
            [, a] = ART_MEDIUMS[e.medium],
            o =
              (40 + (e.quality / 100) ** 2 * 9e3) *
              (1 + state.art.fame / 12) *
              (1 + Math.min(state.art.fans, 2e3) / 2e3) *
              a *
              1.07 ** t *
              (e.quality >= 95 ? 3 : 1);
          return 10 * Math.round(o / 10);
        },
        artStars = (e) => (e >= 95 ? "Masterpiece" : e >= 70 ? "High" : e >= 40 ? "Medium" : "Low"),
        artImg = (e) => `art/art-${e.sprite}.png`;
      let paintBack = null;
      function openPainting(e) {
        e && (paintBack = e);
        const t = state.art,
          a = t.made[state.age] || 0;
        (sTitle.textContent = "PAINTING"),
          (sSub.style.display = "none"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = paintBack || openOccupation);
        const o = (e, t, a, o, n = DOTS, s) =>
          `<div class="row${s ? " dis" : ""}" data-pa="${e}"><img src="${t}"><div class="t"><b>${a}</b><span>${o}</span></div>${s ? "" : n}</div>`;
        (sList.innerHTML =
          `<div class="row"><img src="art/ui-palette.png"><div class="t"><b>${t.fame >= 60 ? "Famous Painter" : t.fameOn ? "Known Painter" : "Painter"} <em>(${t.fans.toLocaleString("en-US")} fans)</em></b>${sBar("Painting Skill", t.skill)}${t.fameOn ? sBar("Fame", t.fame) : sBar(`Fans (${Math.min(t.fans, FAME_AT)}/${FAME_AT} to Fame)`, Math.min(100, t.fans))}</div></div><div class="sec">Activities</div>` +
          o(
            "paint",
            "art/ui-palette.png",
            "Paint",
            `Create a new painting (${a}/3 this year)`,
            DOTS,
            a >= 3,
          ) +
          o(
            "class",
            "emoji/1f9d1-200d-1f3eb.png",
            "Art Class",
            t.classAge === state.age ? "Already took one this year" : `Improve your technique (${usd(150)})`,
            DOTS,
            t.classAge === state.age,
          ) +
          o(
            "show",
            "art/art-411.png",
            "Exhibition",
            t.showAge === state.age ? "Already held one this year" : "Show your paintings at a gallery",
            DOTS,
            t.showAge === state.age,
          ) +
          (state.paintings.length
            ? '<div class="sec">Your Paintings</div>' +
              state.paintings
                .map(
                  (e, t) =>
                    `<div class="row" data-art="${t}"><img src="${artImg(e)}"><div class="t"><b>"${e.title}" <em>(${e.medium} ${e.subject})</em></b><span class="sal">${usd(artValue(e))}</span></div>${CHEV}</div>`,
                )
                .join("")
            : "")),
          (sList.scrollTop = 0),
          sList
            .querySelectorAll("[data-art]")
            .forEach(
              (e) => (e.onclick = () => artCard(state.paintings[+e.dataset.art], () => openPainting())),
            ),
          sList.querySelectorAll("[data-pa]").forEach(
            (e) =>
              (e.onclick = () => {
                if (e.classList.contains("dis")) return;
                const a = e.dataset.pa;
                if ((play("choice"), "paint" === a)) return paintCard();
                if ("class" === a) {
                  const e = state.age < 18;
                  if (!e && state.money < 150)
                    return notice("Not enough", `You need ${usd(150)} for an art class.`);
                  e || (state.money -= 150);
                  const a = rint(4, 9);
                  return (
                    (t.skill = clamp(t.skill + a)),
                    (t.classAge = state.age),
                    renderStats(),
                    say(`I took an art class${e ? " (my parents paid for it)" : ""}.`),
                    notice(
                      "Art Class",
                      `You took an art class and learned new techniques.<br><br>Painting skill +${a}`,
                    ),
                    openPainting()
                  );
                }
                if ("show" === a) {
                  const e = state.paintings;
                  if (!e.length)
                    return notice("Exhibition", "You need at least one painting to hold an exhibition.");
                  const a = e.reduce((e, t) => e + t.quality, 0) / e.length,
                    o = a < 30 ? rint(0, 5) : Math.round(a / 2 + rint(5, 30)),
                    n = `${pickR(["The Velvet", "Blue Door", "Northside", "Gilded Frame", "Little Brick", "Modern Muse"])} Gallery`,
                    s = t.fameOn && a >= 30 ? rint(1, 4) : 0;
                  return (
                    (t.showAge = state.age),
                    (t.fame = clamp(t.fame + s)),
                    (state.stats.Happiness = clamp(state.stats.Happiness + (a >= 30 ? 6 : -3))),
                    renderStats(),
                    say(`I held an art exhibition at ${n}.`),
                    notice(
                      "Exhibition",
                      (a < 30
                        ? `Critics hated your exhibition at ${n}.`
                        : `Your exhibition at ${n} drew a big crowd!`) +
                        `<br><br>+${o} fans${s ? ` · Fame +${s}` : ""}`,
                    ),
                    addFans(o),
                    openPainting()
                  );
                }
              }),
          );
      }
      function paintCard() {
        (ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Art</div>\n      <h4><img src="art/ui-palette.png" alt=""><span>Paint</span></h4>\n      <div class="lead">What do you want to paint?</div>\n      <label class="hr-lab">Pick your subject:</label>\n      <div class="hr-sel"><select id="pSubj">${Object.keys(
          ART_SUBJECTS,
        )
          .map((e) => `<option>${e}</option>`)
          .join(
            "",
          )}</select></div>\n      <label class="hr-lab">Pick your medium:</label>\n      <div class="hr-sel"><select id="pMed">${Object.entries(
          ART_MEDIUMS,
        )
          .map(([e, [t]]) => `<option value="${e}">${e}${state.age >= 18 ? ` (${usd(t)})` : ""}</option>`)
          .join("")}</select></div>\n      <button class="jm-apply ev-btn" id="pGo">Start painting</button>`),
          (ev.style.overflow = "visible");
        const e = () => {
          evWrap.classList.remove("open"), (ev.style.overflow = "");
        };
        (document.getElementById("propX").onclick = e),
          (document.getElementById("pGo").onclick = () => {
            const t = document.getElementById("pSubj").value,
              a = document.getElementById("pMed").value,
              o = state.age >= 18 ? ART_MEDIUMS[a][0] : 0;
            if ((e(), state.money < o))
              return notice("Not enough", `You need ${usd(o)} for ${a.toLowerCase()} supplies.`);
            state.money -= o;
            const n = state.art,
              s = clamp(Math.round(0.75 * n.skill + rint(-15, 25) + state.stats.Smarts / 10));
            (n.skill = clamp(n.skill + (n.skill > 80 ? rint(0, 2) : rint(1, 4)))),
              (n.made[state.age] = (n.made[state.age] || 0) + 1);
            const [r, i] = ART_WORDS[t],
              l = `${pickR(r)} ${pickR(i)}`,
              c = {
                title: l,
                subject: t,
                medium: a,
                quality: s,
                made: state.age,
                sprite: pickR(ART_SUBJECTS[t]),
              };
            state.paintings.push(c), renderStats();
            const d = `${/^[aeiou]/i.test(a) ? "an" : "a"} ${a.toLowerCase()} ${t.toLowerCase()}`;
            say(`I painted "${l}", ${d}.`),
              notice(
                s >= 95 ? "Masterpiece!" : "New Painting",
                `You painted "${l}", ${d}.<br><br>Quality: ${artStars(s)}<br>Worth about ${usd(artValue(c))}`,
              ),
              openPainting();
          }),
          evWrap.classList.add("open");
      }
      function artCard(e, t) {
        const a = artValue(e),
          o = state.age - e.made;
        ev.innerHTML = `\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Art</div>\n      <h4><img src="${artImg(e)}" alt=""><span>"${e.title}"</span></h4>\n      <div class="lead">Your ${e.medium.toLowerCase()} ${e.subject.toLowerCase()} painting.</div>\n      <table><tbody>\n        <tr><td><b>Value:</b> ${usd(a)}</td></tr>\n        <tr><td><b>Quality:</b> ${artStars(e.quality)}</td></tr>\n        <tr><td><b>Subject:</b> ${e.subject}</td></tr>\n        <tr><td><b>Medium:</b> ${e.medium}</td></tr>\n        <tr><td><b>Painted:</b> ${0 === o ? "This year" : `${o} year${o > 1 ? "s" : ""} ago`}</td></tr>\n        <tr><td><b>Your Fans:</b> ${state.art.fans.toLocaleString("en-US")}${state.art.fameOn ? ` · Fame ${state.art.fame}%` : ""}</td></tr>\n      </tbody></table>\n      <div class="ev-bars"><b>Quality</b><i><u style="width:${Math.max(2, e.quality)}%;background:${barCol(e.quality)}"></u></i></div>\n      <label class="hr-lab">Pick your list price:</label>\n      <div class="hr-sel"><select id="artPrice">${PRICE_TIERS.map(([e], t) => `<option value="${t}">${usd(10 * Math.round((a * e) / 10))}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" data-p="sell">${e.triedAge === state.age ? "No buyers until next year" : "Sell it"}</button>`;
        const n = () => evWrap.classList.remove("open");
        (document.getElementById("propX").onclick = n),
          (ev.querySelector('[data-p="sell"]').onclick = () => {
            if (e.triedAge === state.age) return;
            const o = +document.getElementById("artPrice").value,
              [s, r] = PRICE_TIERS[o];
            n();
            const i = 0 === o ? 0.95 : Math.min(0.9, 0.2 + (0.7 * state.art.fans) / r);
            if (!chance(i))
              return (
                (e.triedAge = state.age),
                say(
                  `I tried to sell my painting "${e.title}" for ${usd(10 * Math.round((a * s) / 10))}, but nobody bought it.`,
                ),
                notice(
                  "No buyers",
                  `Nobody was willing to pay ${usd(10 * Math.round((a * s) / 10))} for "${e.title}".<br><br>Try again next year. It'll be worth more by then.`,
                ),
                void (t && t())
              );
            const l = 10 * Math.round((a * s * (0.97 + 0.06 * Math.random())) / 10),
              c = Math.max(1, Math.round(e.quality / 4 + rint(0, 10))),
              d = state.art.fameOn ? Math.max(1, Math.round(e.quality / 30)) : 0;
            (state.money += l),
              state.art.sold++,
              (state.art.fame = clamp(state.art.fame + d)),
              state.paintings.splice(state.paintings.indexOf(e), 1),
              renderStats(),
              say(`I sold my painting "${e.title}" for ${usd(l)}.`),
              notice(
                "Sold!",
                `A collector bought your painting "${e.title}" for ${usd(l)}!<br><br>+${c} fans${d ? ` · Fame +${d}` : ""}`,
              ),
              addFans(c),
              t && t();
          }),
          evWrap.classList.add("open");
      }
      function sellPainting(e) {
        const t = artValue(e),
          a = Math.max(1, Math.round(e.quality / 2 + rint(5, 15)));
        return (
          (state.money += t),
          state.art.sold++,
          state.art.fameOn &&
            (state.art.fame = clamp(state.art.fame + Math.max(1, Math.round(e.quality / 30)))),
          state.paintings.splice(state.paintings.indexOf(e), 1),
          addFans(a),
          t
        );
      }
      document.getElementById("ageBtn").addEventListener("click", () => {
        const e = state.art;
        !state.dead &&
          e.fameOn &&
          ((e.fame = clamp(e.fame + rint(1, 3) + Math.floor(e.fans / 500))), renderStats());
      });
      // Shared helpers used by many files (numbers in words, the jCard popup, ...).
      const NUM_WORDS = [
          "No",
          "One",
          "Two",
          "Three",
          "Four",
          "Five",
          "Six",
          "Seven",
          "Eight",
          "Nine",
          "Ten",
          "Eleven",
          "Twelve",
        ],
        ordN = (e) => e + (e % 100 >= 11 && e % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][e % 10] || "th"),
        capFirst = (e) => e[0].toUpperCase() + e.slice(1),
        yrs = (e) => `${e} year${1 === e ? "" : "s"}`,
        X_RED =
          '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>',
        whenClear = (e) =>
          overlayOpen() || deathQueue.length || state.funeralPending
            ? setTimeout(() => whenClear(e), 450)
            : e();
      function jCard({
        tag: e = "Justice",
        brick: t,
        green: a,
        person: o,
        iconSrc: n,
        title: s,
        lead: r,
        rows: i = [],
        barsTitle: l,
        bars: c = [],
        choices: d = [],
        surprise: u,
        close: h,
        ok: p,
      }) {
        if (state.dead) return;
        if (runPopupQueue.auto && isModernText([e, s, r, ...d.map((e) => e[0])].join(" "))) return;
        const m = o
          ? `<div class="ev-tag${t ? " brick" : ""}" style="margin-top:12px"><img class="ev-av" src="emoji/1f464.png"><span class="who">${o.name}</span><span class="kind">${e}</span></div>`
          : `<div class="jm-tag${t ? " brick" : ""}" style="margin-top:12px">${e}</div>`;
        (ev.innerHTML = `<div class="jcw"${a ? " data-green" : ""}>${h ? `<div class="jm-x" id="jcX" style="left:-14px;top:-14px">${X_RED}</div>` : ""}${m}\n      <h4><img src="${n}" alt=""><span>${s}</span></h4>\n      ${r ? `<div class="lead">${r}</div>` : ""}\n      ${i.length ? `<table class="jc"><tbody>${i.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${l ? `<div class="ev-bars-h">${l}</div>` : ""}\n      ${c.length ? `<div class="ev-bars${c.some((e) => e[3]) ? " pct" : ""}">${c.map(([e, t, a, o]) => `<b>${e}</b><i><u style="width:${Math.max(t, 3)}%;background:${a || barCol(t)}"></u></i>${o ? `<em>${o}</em>` : ""}`).join("")}</div>` : ""}\n      ${d.map((e, t) => `<button class="jm-apply ev-btn${"gold" === e[2] ? " gd" : "green" === e[2] ? " hr-green" : "dark" === e[2] ? " dk" : "gray" === e[2] ? " gy" : "tgreen" === e[2] ? " tg" : "tyellow" === e[2] ? " ty" : "tred" === e[2] ? " tr" : ""}" data-c="${t}">${e[0]}</button>`).join("")}\n      ${p ? '<button class="jm-apply ev-btn hr-green" data-c="ok">OK</button>' : ""}\n      ${u ? '<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>' : ""}</div>`),
          o &&
            ev.querySelector(".ev-av").replaceWith(npcFace(o.look, o.g, o.age, o.mood || "happy", "ev-av")),
          ev.classList.remove("death18"),
          (ev.style.overflow = h ? "visible" : "");
        const f = () => {
            evWrap.classList.remove("open"), (ev.style.overflow = "");
          },
          g = (t) => {
            f(),
              "ok" !== t &&
                d[t] &&
                window.noteChoice &&
                noteChoice({ tag: e, title: s, lead: r, person: o, choice: d[t][0] }),
              ("ok" === t ? p : d[t][1])();
          };
        ev.querySelectorAll("[data-c]").forEach(
          (e) => (e.onclick = () => g("ok" === e.dataset.c ? "ok" : +e.dataset.c)),
        );
        const y = ev.querySelector(".ev-surprise");
        y && (y.onclick = () => g(rint(0, d.length - 1))),
          h &&
            (document.getElementById("jcX").onclick = () => {
              play("dismiss"), f(), "function" == typeof h && h();
            }),
          evWrap.classList.add("open"),
          h &&
            queueMicrotask(() => {
              const e = document.getElementById("jcX");
              !e ||
                ev.scrollHeight <= ev.clientHeight + 2 ||
                (ev.style.setProperty("overflow", "auto", "important"),
                (e.style.left = "6px"),
                (e.style.top = "6px"));
            });
      }
