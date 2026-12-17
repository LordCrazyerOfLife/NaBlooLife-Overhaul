/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = {
      engine: "sounds/car-engine.mp3",
      door: "sounds/door-open.mp3",
      bugle: "sounds/a16_sndBugle.wav",
      charge: "sounds/a16_sndBugleCharge.wav",
      grad: "sounds/a16_sndBugleSuccess.wav",
      buzz: "sounds/tattoo-buzz.wav",
      thud: "sounds/drop-thud.mp3",
      step1: "sounds/a16_sndFootstep1.wav",
      step2: "sounds/a16_sndFootstep2.wav",
      shot: "sounds/a16_sndGunshot.wav",
      cock: "sounds/a16_sndGunCock.wav",
      wrong: "sounds/a16_sndSimonIncorrect.wav",
      right: "sounds/a16_sndSimonCorrect.wav",
      boom: "sounds/a16_sndMineExplosion.wav",
    },
    t = {},
    o = (o, n = 0.85) => {
      try {
        const a = (t[o] ||= new Audio(e[o])).cloneNode();
        return (a.volume = n), a.play().catch(() => {}), a;
      } catch (e) {
        return null;
      }
    },
    n = () => state.bootCamp,
    a = () => "f" === ("function" == typeof PG ? PG() : state.gender),
    i = (e) =>
      /marine/i.test(e)
        ? L("BOOTCAMP_DRILL_INSTRUCTOR")
        : /navy|coast/i.test(e)
          ? L("BOOTCAMP_RECRUIT_DIVISION_COMMANDER")
          : /air|space/i.test(e)
            ? L("BOOTCAMP_MILITARY_TRAINING_INSTRUCTOR")
            : L("BOOTCAMP_DRILL_SERGEANT"),
    s = (e) => {
      const t = (() => {
        const e = n();
        if (!e.ds) {
          const t = "m";
          e.ds = { last: ulast(state.country), look: randomLook(t, 38), g: t };
        }
        return e.ds;
      })();
      return { name: `${i(n().branch)} ${t.last}`, look: t.look, g: t.g, age: 38, mood: e || "angry" };
    },
    r = (e) => ({
      name: `${state.first} ${SURNAME}`,
      look: state.look,
      g: a() ? "f" : "m",
      age: state.age,
      mood: e || "happy",
    });
  function c({ icon: e, ttl: t, lead: o, body: a, btn: i, onBtn: s }) {
    (ev.innerHTML = `<div class="jm-tag" style="margin-top:12px">${n().branch}</div><h4><img src="${e}" alt=""><span>${t}</span></h4>\n      ${o ? `<div class="lead">${o}</div>` : ""}<div class="bc-box">${a || ""}</div>${i ? `<button class="jm-apply ev-btn" id="bcGo">${i}</button>` : ""}`),
      (ev.style.overflow = ""),
      evWrap.classList.add("open");
    const r = document.getElementById("bcGo");
    r && s && (r.onclick = s);
  }
  document.getElementById("bcCss") ||
    document.head.insertAdjacentHTML(
      "beforeend",
      '<style id="bcCss">\n    #ev .bc-box{margin:10px 2px 6px;text-align:center}\n    #ev .bc-timer{height:8px;border-radius:4px;background:rgba(0,0,0,.18);overflow:hidden;margin:6px 4px}\n    #ev .bc-timer i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#e5534b,#f5b041,#2ea043);transition:width .1s linear}\n    #ev .bc-big{font-size:34px;font-weight:900;margin:4px 0}\n    #ev .bc-pu{display:inline-block;width:72px;height:72px;transition:transform .08s}\n    #ev .bc-pu.dn{transform:translateY(14px) scaleY(.8)}\n    #ev .bc-bar{position:relative;height:30px;border-radius:15px;background:rgba(0,0,0,.2);margin:10px 4px;overflow:hidden}\n    #ev .bc-zone{position:absolute;top:0;bottom:0;background:rgba(46,160,67,.55)}\n    #ev .bc-mark{position:absolute;top:2px;bottom:2px;width:8px;border-radius:4px;background:#fff;box-shadow:0 0 6px #000}\n    #ev .bc-field{position:relative;height:190px;border-radius:10px;margin:8px 2px;overflow:hidden;cursor:crosshair;\n      background:linear-gradient(#7fb3d5 0 35%,#6b8e4e 35% 100%)}\n    #ev .bc-tgt{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;cursor:crosshair;\n      background:radial-gradient(circle,#e53935 0 18%,#fff 18% 36%,#e53935 36% 54%,#fff 54% 72%,#e53935 72% 100%);box-shadow:0 2px 4px rgba(0,0,0,.4);animation:bcPop .15s ease-out}\n    #ev .bc-hit{position:absolute;font-size:22px;font-weight:900;color:#ffeb3b;text-shadow:0 1px 2px #000;pointer-events:none;animation:bcFly .6s ease-out forwards}\n    #ev .bc-cmd{font-size:24px;font-weight:900;letter-spacing:.5px;margin:8px 0;color:inherit}\n    #ev .bc-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 2px}\n    #ev .bc-grid button{margin:0!important}\n    #ev .bc-flash{animation:bcFlash .4s}\n    @keyframes bcPop{0%{transform:scale(.2)}100%{transform:scale(1)}}\n    @keyframes bcFly{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-30px)}}\n    @keyframes bcFlash{0%{background:rgba(229,83,75,.5)}100%{background:transparent}}</style>',
    );
  const d = () => evWrap.classList.remove("open");
  function l(e) {
    jCard({ tag: n().branch, ...e });
  }
  const u = (e) => {
      n().scores.push(Math.max(0, Math.min(1, e)));
    },
    h = (e, t) => {
      Object.entries(e).forEach(([e, t]) => {
        state.stats[e] = clamp(state.stats[e] + t);
      }),
        renderStats(),
        t && say(t);
    },
    b = () => {
      n().step++, setTimeout(() => g(), 350);
    },
    m = (e, t, o) => setTimeout(() => notice(e, t, b, !0), 80),
    p = [
      function () {
        o("engine", 0.7),
          l({
            iconSrc: "emoji/1f68c.png",
            title: L("BOOTCAMP_BUS_TO_BASIC_TRAINING"),
            lead: `${FL_I18N.L("BOOTCAMP_IT_S_3_A_M")}<br><br>${FL_I18N.L("BOOTCAMP_THEN_THE_BUS_STOPS_THE")}`,
            choices: [
              [
                L("BOOTCAMP_GET_OFF_THE_BUS"),
                () => {
                  o("door"), setTimeout(() => o("bugle", 0.7), 500), n().step++, setTimeout(g, 400);
                },
              ],
            ],
          });
      },
      function () {
        l({
          person: s("angry"),
          iconSrc: "emoji/1f4e3.png",
          title: L("BOOTCAMP_WELCOME_TO_BASIC"),
          lead: `${FL_I18N.L("BOOTCAMP_GET_OFF_MY_BUS_MOVE")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: [
            [
              `"Yes, ${i(n().branch)}!"`,
              () => {
                u(1),
                  say(L("BOOTCAMP_I_STOOD_ON_THE_YELLOW")),
                  m(
                    L("BOOTCAMP_GOOD_START"),
                    L("BOOTCAMP_THE_MOVED_ON_TO_SCREAM", { TO_LOWER_CASE: i(n().branch).toLowerCase() }),
                  );
              },
            ],
            [
              L("BOOTCAMP_LOOK_HIM_IN_THE_EYE"),
              () => {
                u(0.2),
                  h({ Happiness: -3 }),
                  m(
                    L("BOOTCAMP_BIG_MISTAKE"),
                    L("BOOTCAMP_ARE_YOU_EYEBALLING_ME_YOU"),
                  );
              },
            ],
            [
              L("BOOTCAMP_ASK_WHERE_THE_BATHROOM_IS"),
              () => {
                u(0.4),
                  m(
                    L("SPEND_EVENTS_NOT_NOW"),
                    L("BOOTCAMP_DID_I_SAY_YOU_COULD"),
                  );
              },
            ],
          ],
        });
      },
      function () {
        const e = a();
        l({
          person: r("sad"),
          iconSrc: "emoji/2702-fe0f.png",
          title: L("BOOTCAMP_THE_BARBER"),
          lead: e
            ? L("BOOTCAMP_THEY_MARCH_YOU_INTO_A")
            : L("BOOTCAMP_THEY_MARCH_YOU_INTO_A_2"),
          choices: [
            [
              L("BOOTCAMP_SIT_IN_THE_CHAIR"),
              () => {
                const t = o("buzz", 0.9);
                c({
                  icon: "emoji/2702-fe0f.png",
                  ttl: "Bzzzzzzzz...",
                  lead: e
                    ? L("BOOTCAMP_SNIP_SNIP_BZZZ_YOUR_HAIR")
                    : L("BOOTCAMP_THE_CLIPPERS_RUN_STRAIGHT_DOWN"),
                  body: '<div class="bc-big" id="bcCut">0%</div><div class="bc-timer"><i id="bcCutBar" style="width:0%"></i></div>',
                });
                let n = 0;
                const a = setInterval(() => {
                  n += 4;
                  const o = document.getElementById("bcCut"),
                    i = document.getElementById("bcCutBar");
                  if (
                    (o && (o.textContent = `${Math.min(100, n)}%`),
                    i && (i.style.width = `${Math.min(100, n)}%`),
                    n >= 100)
                  ) {
                    clearInterval(a);
                    try {
                      t && t.pause();
                    } catch (e) {}
                    (state.mod.xHair = e ? "short2" : "buzz"),
                      (state.mod.style = null),
                      "function" == typeof renderAvatar && renderAvatar(),
                      say(
                        e
                          ? L("BOOTCAMP_THEY_CUT_MY_HAIR_SHORT")
                          : L("BOOTCAMP_THEY_SHAVED_MY_HEAD_ON"),
                      ),
                      d(),
                      setTimeout(
                        () =>
                          l({
                            person: r("sad"),
                            iconSrc: "emoji/1fa96.png",
                            title: e ? L("BOOTCAMP_REGULATION_HAIR") : L("AVATAR_AND_BUZZ_CUT"),
                            lead: e
                              ? L("BOOTCAMP_YOU_BARELY_RECOGNIZE_YOURSELF_IN")
                              : L("BOOTCAMP_YOU_RUN_YOUR_HAND_OVER"),
                            choices: [[L("BOOTCAMP_FALL_IN"), () => b()]],
                          }),
                        250,
                      );
                  }
                }, 110);
              },
            ],
          ],
        });
      },
      function () {
        l({
          person: s("angry"),
          iconSrc: "emoji/1fa96.png",
          title: L("BOOTCAMP_ISSUE_DAY"),
          lead: `${FL_I18N.L("BOOTCAMP_YOU_GET_YOUR_UNIFORMS_BOOTS")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: [
            [
              L("BOOTCAMP_JUMP_OUT_OF_BED_INSTANTLY"),
              () => {
                u(1),
                  m(
                    L("BOOTCAMP_SQUARED_AWAY"),
                    L("BOOTCAMP_YOU_WERE_DRESSED_AND_STANDING"),
                  );
              },
            ],
            [
              L("BOOTCAMP_HIT_SNOOZE_IN_YOUR_HEAD"),
              () => {
                u(0.2),
                  h({ Happiness: -4 }),
                  m(
                    FL_I18N.L("BOOTCAMP_SMOKED"),
                    L("BOOTCAMP_YOU_WERE_THE_LAST_ONE"),
                  );
              },
            ],
            [
              L("BOOTCAMP_HELP_THE_GUY_NEXT_TO"),
              () => {
                u(0.8),
                  m(
                    L("BOOTCAMP_TEAM_PLAYER"),
                    L("BOOTCAMP_YOU_HELPED_YOUR_BUNKMATE_FIND"),
                  );
              },
            ],
          ],
        });
      },
      function () {
        const e = Math.round(18 + (state.stats.Health || 50) / 10);
        c({
          icon: "emoji/1f4aa.png",
          ttl: L("BOOTCAMP_PT_TEST_PUSH_UPS"),
          lead: L("BOOTCAMP_PUSH_UP_POSITION_MOVE_TAP", { E: e }),
          body: `<img class="bc-pu" id="bcPu" src="emoji/1f4aa.png" alt=""><div class="bc-big" id="bcN">0 / ${e}</div><div class="bc-timer"><i id="bcT"></i></div>`,
          btn: FL_I18N.L("HEALTH_AND_START"),
          onBtn: function () {
            o("bugle", 0.5);
            let t = 0,
              n = 100,
              a = !1;
            const i = document.getElementById("bcGo");
            (i.textContent = "PUSH-UP!"),
              (i.onclick = () => {
                if (a) return;
                t++;
                const n = document.getElementById("bcPu");
                n && (n.classList.add("dn"), setTimeout(() => n.classList.remove("dn"), 70)),
                  t % 2 == 0 && o("thud", 0.35);
                const i = document.getElementById("bcN");
                i && (i.textContent = `${t} / ${e}`);
              });
            const s = setInterval(() => {
              n--;
              const o = document.getElementById("bcT");
              o && (o.style.width = (n / 100) * 100 + "%"),
                n <= 0 &&
                  (clearInterval(s),
                  (a = !0),
                  d(),
                  u(t / e),
                  h({ Health: t >= e ? 2 : 0 }),
                  say(L("BOOTCAMP_I_DID_PUSH_UPS_ON", { T: t })),
                  m(
                    t >= e ? FL_I18N.L("ACCOUNT_MARKET_PASSED") : FL_I18N.L("HOUSING_CARS_FAILED"),
                    t >= e
                      ? L("BOOTCAMP_PUSH_UPS_THAT_S_WHAT", { T: t })
                      : L("BOOTCAMP_ONLY_MY_GRANDMOTHER_DOES_MORE", { T: t }),
                  ));
            }, 100);
          },
        });
      },
      function () {
        let e = 0,
          t = 0,
          n = 0,
          a = 1,
          i = 1.6,
          s = 0,
          r = 0;
        function l(e) {
          r || (r = e);
          const t = (e - r) / 16.7;
          (r = e), (n += a * i * t), n >= 98 && ((n = 98), (a = -1)), n <= 0 && ((n = 0), (a = 1));
          const o = document.getElementById("bcMk");
          o && ((o.style.left = `${n}%`), (s = requestAnimationFrame(l)));
        }
        c({
          icon: "emoji/1f3c3.png",
          ttl: L("BOOTCAMP_MORNING_RUN"),
          lead: L("BOOTCAMP_TWO_MILES_IN_FORMATION_KEEP"),
          body: '<div class="bc-bar" id="bcBar"><div class="bc-zone" style="left:40%;width:20%"></div><div class="bc-mark" id="bcMk" style="left:0%"></div></div><div class="bc-big" id="bcR">0 / 6</div>',
          btn: FL_I18N.L("HEALTH_AND_START"),
          onBtn: function () {
            const a = document.getElementById("bcGo");
            (a.textContent = FL_I18N.L("BOOTCAMP_STEP")),
              (s = requestAnimationFrame(l)),
              (a.onclick = () => {
                t++;
                if (n >= 39 && n <= 59) e++, o(e % 2 ? "step1" : "step2", 0.8);
                else {
                  o("wrong", 0.5);
                  const e = document.getElementById("bcBar");
                  e && e.classList.remove("bc-flash"), e && e.offsetWidth, e && e.classList.add("bc-flash");
                }
                i += 0.35;
                const a = document.getElementById("bcR");
                a && (a.textContent = `${e} / 6`),
                  t >= 6 &&
                    (cancelAnimationFrame(s),
                    d(),
                    u(e / 6),
                    h({ Health: rint(1, 3) }),
                    say(L("BOOTCAMP_I_KEPT_PACE_ON_OF", { E: e })),
                    m(
                      e >= 4 ? L("BOOTCAMP_KEPT_PACE") : L("BOOTCAMP_FELL_BACK"),
                      e >= 4
                        ? L("BOOTCAMP_YOU_STAYED_IN_FORMATION_THE")
                        : L("BOOTCAMP_YOU_FELL_OUT_OF_FORMATION"),
                    ));
              });
          },
        });
      },
      function () {
        const e = [
            [L("BOOTCAMP_A_6_FOOT_WALL"), FL_I18N.L("BOOTCAMP_CLIMB")],
            [L("BOOTCAMP_A_MUD_PIT_UNDER_BARBED"), FL_I18N.L("BOOTCAMP_CRAWL")],
            [L("BOOTCAMP_A_ROPE_OVER_A_DITCH"), FL_I18N.L("BOOTCAMP_SWING")],
            [L("BOOTCAMP_A_NARROW_BALANCE_BEAM"), FL_I18N.L("MONEY_AND_BALANCE_2")],
            [L("BOOTCAMP_A_ROW_OF_TIRES"), "High-step"],
            [L("BOOTCAMP_ANOTHER_WALL"), FL_I18N.L("BOOTCAMP_CLIMB")],
          ],
          t = [FL_I18N.L("BOOTCAMP_CLIMB"), FL_I18N.L("BOOTCAMP_CRAWL"), FL_I18N.L("BOOTCAMP_SWING"), FL_I18N.L("MONEY_AND_BALANCE_2"), "High-step"];
        let n = 0,
          a = 0,
          i = null,
          s = 0;
        c({
          icon: "emoji/1f97e.png",
          ttl: L("BOOTCAMP_OBSTACLE_COURSE"),
          lead: L("BOOTCAMP_GET_THROUGH_EACH_OBSTACLE_BEFORE"),
          body: `<div class="bc-big">${FL_I18N.L("BOOTCAMP_READY")}</div>`,
          btn: FL_I18N.L("HEALTH_AND_START"),
          onBtn: function r() {
            if (n >= e.length)
              return (
                d(),
                u(a / e.length),
                h({ Health: rint(1, 3) }),
                say(L("BOOTCAMP_I_CLEARED_OF_OBSTACLES_ON", { A: a, LENGTH: e.length })),
                m(
                  a >= 5 ? L("BOOTCAMP_COURSE_CLEARED") : a >= 3 ? L("BOOTCAMP_MADE_IT_THROUGH") : L("MUSICIAN_ROUGH_DAY"),
                  a >= 5
                    ? L("BOOTCAMP_YOU_FLEW_THROUGH_THE_COURSE")
                    : a >= 3
                      ? L("BOOTCAMP_YOU_GOT_THROUGH_IT_COVERED")
                      : L("BOOTCAMP_YOU_FACE_PLANTED_MORE_THAN"),
                )
              );
            const [l, b] = e[n],
              p = [
                ...new Set([
                  b,
                  ...t
                    .filter((e) => e !== b)
                    .sort(() => Math.random() - 0.5)
                    .slice(0, 3),
                ]),
              ].sort(() => Math.random() - 0.5);
            c({
              icon: "emoji/1f97e.png",
              ttl: L("BOOTCAMP_OBSTACLE_OF", { VALUE: n + 1, LENGTH: e.length }),
              lead: `<b>${l}</b>`,
              body: `<div class="bc-timer"><i id="bcT"></i></div><div class="bc-grid">${p.map((e) => `<button class="jm-apply ev-btn" data-o="${e}">${e}</button>`).join("")}</div>`,
            }),
              (s = 28),
              clearInterval(i),
              (i = setInterval(() => {
                s--;
                const e = document.getElementById("bcT");
                e && (e.style.width = (s / 28) * 100 + "%"),
                  s <= 0 && (clearInterval(i), o("wrong", 0.5), n++, r());
              }, 100)),
              ev.querySelectorAll("[data-o]").forEach(
                (e) =>
                  (e.onclick = () => {
                    clearInterval(i),
                      e.dataset.o === b
                        ? (a++, o("right", 0.5), o(a % 2 ? "step1" : "step2", 0.7))
                        : o("wrong", 0.5),
                      n++,
                      r();
                  }),
              );
          },
        });
      },
      function () {
        l({
          person: s("angry"),
          iconSrc: "emoji/1f4a8.png",
          title: L("MILEV_GENERAL_GAS_CHAMBER"),
          lead: `${FL_I18N.L("BOOTCAMP_YOU_FILE_INTO_A_SMALL")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: [
            [
              L("BOOTCAMP_STAY_CALM_AND_DO_IT"),
              () => {
                u(1),
                  h({ Health: -2 }),
                  say(L("BOOTCAMP_I_MADE_IT_THROUGH_THE")),
                  m(
                    FL_I18N.L("WAR_AND_SURVIVED"),
                    L("BOOTCAMP_YOUR_EYES_AND_NOSE_ARE"),
                  );
              },
            ],
            [
              L("BOOTCAMP_PANIC_AND_RUN_FOR_THE"),
              () => {
                u(0.15),
                  h({ Health: -3, Happiness: -4 }),
                  say(L("BOOTCAMP_I_PANICKED_IN_THE_GAS")),
                  m(FL_I18N.L("BOOTCAMP_PANICKED"), L("BOOTCAMP_YOU_BOLTED_FOR_THE_DOOR"));
              },
            ],
            [
              L("BOOTCAMP_HOLD_YOUR_BREATH_AND_MUMBLE"),
              () => {
                u(0.5),
                  h({ Health: -2 }),
                  m(
                    L("BOOTCAMP_CLOSE_ENOUGH"),
                    L("BOOTCAMP_YOU_MUMBLED_HALF_YOUR_NUMBER"),
                  );
              },
            ],
          ],
        });
      },
      function () {
        const e = 10;
        let t = 0,
          n = 0,
          a = null,
          i = null,
          s = e;
        function r() {
          const e = document.getElementById("bcH");
          e && (e.textContent = L("BOOTCAMP_HITS_ROUNDS", { N: n, S: s }));
        }
        function l() {
          const c = document.getElementById("bcF");
          if (!c) return;
          if ((a && (a.remove(), (a = null)), t >= e || s <= 0)) return b();
          t++;
          const d = document.createElement("div");
          (d.className = "bc-tgt"),
            (d.style.left = 10 + 80 * Math.random() + "%"),
            (d.style.top = 45 + 45 * Math.random() + "%"),
            (d.onclick = (e) => {
              e.stopPropagation(),
                s <= 0 ||
                  (s--,
                  n++,
                  o("shot", 0.6),
                  h(c, d.style.left, d.style.top, "HIT"),
                  d.remove(),
                  (a = null),
                  r(),
                  clearTimeout(i),
                  (i = setTimeout(l, 450)));
            }),
            c.appendChild(d),
            (a = d),
            clearTimeout(i),
            (i = setTimeout(l, Math.max(650, 1300 - 55 * t)));
        }
        function h(e, t, o, n) {
          const a = document.createElement("div");
          (a.className = "bc-hit"),
            (a.textContent = n),
            (a.style.left = t),
            (a.style.top = o),
            e.appendChild(a),
            setTimeout(() => a.remove(), 650);
        }
        function b() {
          clearTimeout(i), d(), u(n / e);
          const t = n >= 9 ? FL_I18N.L("BOOTCAMP_EXPERT") : n >= 7 ? FL_I18N.L("BOOTCAMP_SHARPSHOOTER") : n >= 5 ? FL_I18N.L("BOOTCAMP_MARKSMAN") : null;
          say(
            t
              ? L("BOOTCAMP_I_QUALIFIED_AS_A_ON", { T: t })
              : L("BOOTCAMP_I_FAILED_RIFLE_QUALIFICATION_IN"),
          ),
            m(
              t ? `${t}!` : FL_I18N.L("BOOTCAMP_UNQUALIFIED"),
              t
                ? L("BOOTCAMP_OF_10_TARGETS_YOU_EARNED", { N: n, T: t })
                : L("BOOTCAMP_ONLY_OF_10_YOU_LL", { N: n }),
            );
        }
        c({
          icon: "emoji/1f52b.png",
          ttl: L("MILEV_GENERAL_RIFLE_RANGE"),
          lead: L("BOOTCAMP_QUALIFICATION_DAY_TARGETS_POP_UP"),
          body: `<div class="bc-field" id="bcF"></div><div class="bc-big" id="bcH">${FL_I18N.L("BOOTCAMP_HITS_0_ROUNDS_10")}</div>`,
          btn: L("BOOTCAMP_LOAD_MAGAZINE"),
          onBtn: function () {
            o("cock", 0.8);
            document.getElementById("bcGo").style.display = "none";
            const e = document.getElementById("bcF");
            (e.onclick = (t) => {
              if (s <= 0) return;
              s--, o("shot", 0.6);
              const n = e.getBoundingClientRect();
              h(
                e,
                ((t.clientX - n.left) / n.width) * 100 + "%",
                ((t.clientY - n.top) / n.height) * 100 + "%",
                FL_I18N.L("BOOTCAMP_MISS"),
              ),
                r(),
                s <= 0 && (clearTimeout(i), setTimeout(b, 500));
            }),
              setTimeout(l, 600);
          },
        });
      },
      function () {
        const e = [
          [L("BOOTCAMP_LEFT_FACE"), L("BOOTCAMP_TURN_LEFT")],
          [L("BOOTCAMP_RIGHT_FACE"), L("BOOTCAMP_TURN_RIGHT")],
          [L("BOOTCAMP_ABOUT_FACE"), L("BOOTCAMP_TURN_AROUND")],
          [L("BOOTCAMP_FORWARD_MARCH"), FL_I18N.L("SOCIAL_ACCOUNTS_MARCH")],
          [L("BOOTCAMP_PARADE_REST"), FL_I18N.L("FAMILY_TREE_REST")],
        ];
        let t = 0,
          n = 0,
          a = null,
          i = 0;
        c({
          icon: "emoji/1f396-fe0f.png",
          ttl: L("BOOTCAMP_DRILL_AND_CEREMONY"),
          lead: L("BOOTCAMP_MARCHING_ON_THE_PARADE_FIELD"),
          body: `<div class="bc-big">${FL_I18N.L("BOOTCAMP_READY")}</div>`,
          btn: L("BOOTCAMP_FALL_IN"),
          onBtn: function s() {
            if (t >= 6)
              return (
                d(),
                u(n / 6),
                say(L("BOOTCAMP_I_GOT_OF_6_DRILL", { N: n })),
                m(
                  n >= 5 ? FL_I18N.L("BOOTCAMP_SHARP") : n >= 3 ? L("BOOTCAMP_MOSTLY_RIGHT") : FL_I18N.L("FERTILITY_AND_CHAOS"),
                  n >= 5
                    ? L("BOOTCAMP_YOUR_PLATOON_LOOKED_SHARP_THE")
                    : n >= 3
                      ? L("BOOTCAMP_YOU_TURNED_THE_WRONG_WAY")
                      : L("BOOTCAMP_YOU_TURNED_RIGHT_INTO_THE"),
                )
              );
            const [r, l] = pickR(e);
            t++,
              c({
                icon: "emoji/1f396-fe0f.png",
                ttl: L("BOOTCAMP_COMMAND_OF_6", { T: t }),
                lead: "",
                body: `<div class="bc-cmd">"${r}"</div><div class="bc-timer"><i id="bcT"></i></div><div class="bc-grid">${e.map((e) => `<button class="jm-apply ev-btn" data-o="${e[1]}">${e[1]}</button>`).join("")}</div>`,
              }),
              o("step1", 0.6),
              (i = 22),
              clearInterval(a),
              (a = setInterval(() => {
                i--;
                const e = document.getElementById("bcT");
                e && (e.style.width = (i / 22) * 100 + "%"),
                  i <= 0 && (clearInterval(a), o("wrong", 0.5), s());
              }, 100)),
              ev.querySelectorAll("[data-o]").forEach(
                (e) =>
                  (e.onclick = () => {
                    clearInterval(a),
                      e.dataset.o === l ? (n++, o("step2", 0.8), o("right", 0.4)) : o("wrong", 0.5),
                      s();
                  }),
              );
          },
        });
      },
      function () {
        const e = /marine/i.test(n().branch)
          ? L("BOOTCAMP_THE_CRUCIBLE")
          : /navy/i.test(n().branch)
            ? L("BOOTCAMP_BATTLE_STATIONS")
            : /air/i.test(n().branch)
              ? L("BOOTCAMP_BEAST_WEEK")
              : L("BOOTCAMP_THE_FORGE");
        o("charge", 0.6),
          l({
            person: s("angry"),
            iconSrc: "emoji/1f3d5-fe0f.png",
            title: e,
            lead: `${FL_I18N.L("BOOTCAMP_THE_FINAL_TEST_DAYS_OF", { REPLACE: e.toLowerCase().replace(/^the /, "") })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [
                L("BOOTCAMP_CARRY_HIS_GEAR_AND_KEEP"),
                () => {
                  u(1),
                    h({ Health: -3, Happiness: 3 }),
                    say(L("BOOTCAMP_I_CARRIED_A_SQUADMATE_S", { E: e })),
                    m(
                      FL_I18N.L("MAFIA_LEADER"),
                      L("BOOTCAMP_YOU_CARRIED_TWO_PACKS_TO"),
                    );
                },
              ],
              [
                L("BOOTCAMP_GET_THE_DRILL_SERGEANT"),
                () => {
                  u(0.7),
                    m(
                      L("BOOTCAMP_SMART_CALL"),
                      L("BOOTCAMP_HE_WAS_DEHYDRATED_THEY_GOT"),
                    );
                },
              ],
              [
                L("MILEV_GREENBERETS_KEEP_WALKING"),
                () => {
                  u(0.3),
                    h({ Happiness: -3 }),
                    m(
                      L("BOOTCAMP_FINISHED_ALONE"),
                      L("BOOTCAMP_YOU_MADE_IT_TO_THE"),
                    );
                },
              ],
            ],
          });
      },
      function () {
        const e = n(),
          t = e.scores.reduce((e, t) => e + t, 0) / Math.max(1, e.scores.length),
          a = t >= 0.85;
        o("grad", 0.8),
          state.job && (state.job.perf = clamp(Math.round(40 + 50 * t + (a ? 10 : 0)))),
          h(
            { Health: rint(3, 8), Happiness: rint(2, 6) },
            a
              ? L("BOOTCAMP_I_GRADUATED_BASIC_TRAINING_AS")
              : L("BOOTCAMP_I_GRADUATED_BASIC_TRAINING"),
          ),
          (e.done = !0),
          l({
            person: r("happy"),
            iconSrc: "emoji/1f393.png",
            title: L("BOOTCAMP_GRADUATION_DAY"),
            lead:
              L("BOOTCAMP_TEN_WEEKS_AGO_YOU_GOT") +
              (a
                ? `<br><br>${FL_I18N.L("BOOTCAMP_YOU_WERE_NAMED")} <b>${FL_I18N.L("BOOTCAMP_HONOR_GRADUATE")}</b> ${FL_I18N.L("BOOTCAMP_OF_YOUR_CLASS")}`
                : t >= 0.6
                  ? `<br><br>${FL_I18N.L("BOOTCAMP_YOU_FINISHED_SOLIDLY_IN_THE")}`
                  : `<br><br>${FL_I18N.L("BOOTCAMP_YOU_BARELY_MADE_IT_BUT")}`),
            rows: [
              [L("BOOTCAMP_OVERALL_SCORE"), `${Math.round(100 * t)}%`],
              [FL_I18N.L("JOBS_AND_PERFORMANCE"), `${state.job ? state.job.perf : "-"}%`],
            ],
            choices: [
              [
                L("MY_JOB_REPORT_FOR_DUTY"),
                () => {
                  const t = e.after;
                  (state.bootCamp = null),
                    "function" == typeof t ? t() : window.__bcAfter && window.__bcAfter();
                },
              ],
            ],
          });
      },
    ];
  function g() {
    const e = n();
    if (e && !state.dead && !(e.step >= p.length))
      try {
        p[e.step]();
      } catch (t) {
        e.step++, setTimeout(g, 100);
      }
  }
  (window.BOOTCAMP = {
    start({ branch: e, done: t }) {
      (state.bootCamp = { branch: e || FL_I18N.L("JOBS_ARMY"), step: 0, scores: [] }),
        Object.defineProperty(state.bootCamp, "after", { value: t, enumerable: !1, writable: !0 }),
        say(L("BOOTCAMP_I_ENLISTED_IN_THE_AND", { BRANCH: state.bootCamp.branch })),
        setTimeout(g, 200);
    },
    active: () => !(!state.bootCamp || state.bootCamp.done),
  }),
    setTimeout(() => {
      !state.bootCamp || state.bootCamp.done || state.dead || queuePopup(() => g());
    }, 4e3);
})();
