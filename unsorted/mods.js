/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = {
      "06061944": {
        name: L("MENUS_AND_MILITARY_EXPANDED"),
        icon: "mil/x-combat-helmet.png",
        desc: L("MODS_MOS_CAREERS_SNIPER_MEDIC_PILOT"),
        flags: ["militaryExpanded", "battleScars", "warReunion", "showMedals"],
      },
      24681012: {
        name: L("MODS_EXTENDED_HAIR"),
        icon: "emoji/1f487.png",
        desc: L("MODS_ANY_HAIRSTYLE_AND_COLOR_RAINBOW"),
        flags: ["modHair", "hairPack"],
      },
      13381313: {
        name: FL_I18N.L("MODS_TATTOOS"),
        icon: "tattoo/teardrop.png",
        desc: L("MODS_FACE_TATTOO_PACKS_FOREHEAD_LETTERING"),
        flags: ["gangTats", "pardinosTats", "bloodelTats"],
      },
      18880831: {
        name: L("MENUS_AND_INFAMOUS_KILLERS"),
        icon: "emoji/1f4f0.png",
        desc: L("MODS_GOING_TO_PRISON_FOR_MURDER"),
        flags: ["infamousKillers"],
      },
      77777777: {
        name: L("MENUS_AND_UNLOCK_ALL_THEMES"),
        icon: "menu/moon-crescent.png",
        desc: L("MODS_USE_EVERY_THEME_IN_MAIN"),
        flags: ["allThemes"],
      },
      "01011900": {
        name: L("MODS_FAMILY_PACK"),
        icon: "emoji/1f333.png",
        desc: L("MODS_EXTENDED_FAMILY_GRANDPARENTS_AUNTS_UNCLES"),
        flags: ["extFamily", "familyTree", "lateAncestors"],
      },
      14021402: {
        name: L("MENUS_AND_INFINITE_LOVERS"),
        icon: "love/date.png",
        desc: L("MENUS_AND_DATE_AS_MANY_PEOPLE_AS"),
        flags: ["infiniteLovers"],
      },
      // [mod] carrera especial de pandilla (gang.js)
      13131313: {
        name: L("MODS_GANG_BANG"),
        icon: "special/gangbang.png",
        desc: L("MODS_A_NEW_SPECIAL_CAREER_JOIN"),
        src: "../mod/content-packs/gang.js?v=11",
      },
      // [mod] carrera política (politician.js)
      17760704: {
        name: L("MODS_POLITICAL_CAREER"),
        icon: "special/politician.png",
        desc: L("MODS_RUN_FOR_OFFICE_FROM_SCHOOL"),
        src: "../mod/content-packs/politician.js?v=4",
      },
      // [mod] femboy journey (femboy.js)
      14141414: {
        name: L("MODS_FEMBOY_JOURNEY"),
        icon: "emoji/1f485.png",
        desc: L("MODS_HELP_AN_ADULT_MALE_FRIEND"),
        src: "../mod/content-packs/femboy.js?v=2",
      },
    },
    t = "bitlifepp-ported",
    o = () => {
      try {
        const o = JSON.parse(localStorage.getItem(t) || "[]");
        return Array.isArray(o) ? o.filter((t) => e[t.code]) : [];
      } catch {
        return [];
      }
    },
    n = (e) => {
      try {
        localStorage.setItem(t, JSON.stringify(e));
      } catch {}
    },
    a = new Set(),
    i = (t) => {
      const o = e[t];
      if (!o || a.has(t)) return;
      if (o.flags) return void (window.MOD_FLAGS && MOD_FLAGS.set(o.flags, !0));
      a.add(t);
      const n = document.createElement("script");
      (n.src = o.src), (n.async = !1), document.head.append(n);
    },
    s = (t) => {
      const o = e[t];
      o && o.flags && window.MOD_FLAGS && MOD_FLAGS.set(o.flags, !1);
    };
  o()
    .filter((e) => e.on)
    .forEach((e) => i(e.code));
  const d =
      '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>',
    c = document.createElement("style");
  (c.textContent =
    ".mod-code{display:block;width:100%;height:46px;margin:4px 0 6px;border:1.5px solid #1a6fd1;background:#f2f8ff;color:#222;font:inherit;font-size:24px;font-weight:800;letter-spacing:8px;text-align:center;border-radius:0}\n    .mod-code:focus{outline:none;border-width:2px}\n    .phone.dark .mod-code{background:#36393e;color:#f1f2f4}\n    .mod-err{min-height:20px;color:#d0342c;font-weight:800;font-size:14px;text-align:center;margin-bottom:6px}"),
    document.head.append(c);
  const l = () =>
    window.SETTINGS_UI && SETTINGS_UI.openSettings ? SETTINGS_UI.openSettings() : openActivities();
  function r() {
    evWrap.classList.remove("open"), (ev.style.overflow = "");
  }
  function m() {
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw"><div class="jm-x" id="modX" style="left:-14px;top:-14px">${d}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MENUS_AND_MODS")}</div>
      <h4><img src="emoji/1f9e9.png" alt=""><span>${FL_I18N.L("MODS_PORT_MODS")}</span></h4>
      <div class="lead">${FL_I18N.L("MODS_YOU_NEED_AN_8_DIGIT")}</div>
      <label class="hr-lab">${FL_I18N.L("MODS_ENTER_YOUR_CODE")}</label>
      <input class="mod-code" id="modCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="00000000">
      <div class="mod-err" id="modErr"></div>
      <button class="jm-apply ev-btn" id="modGo">${FL_I18N.L("MODS_PORT_MOD")}</button></div>`),
      (ev.style.overflow = "visible");
    const t = document.getElementById("modCode"),
      a = document.getElementById("modErr");
    (t.oninput = () => {
      (t.value = t.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 8)),
        (a.textContent = "");
    }),
      (t.onkeydown = (e) => {
        "Enter" === e.key && s();
      });
    const s = () => {
      const s = t.value,
        d = (window.REDEEM_CODES || {})[s];
      if (d) {
        const e = d.ok();
        return e ? void (a.textContent = e) : (r(), play("choice"), d.run());
      }
      if (!/^\d{8}$/.test(s)) return void (a.textContent = L("MODS_THAT_CODE_DOESN_T_MATCH"));
      const c = e[s];
      if (!c) return void (a.textContent = L("MODS_THAT_CODE_DOESN_T_MATCH_2"));
      const m = o();
      m.some((e) => e.code === s)
        ? (a.textContent = L("MODS_YOU_ALREADY_PORTED", { NAME: c.name }))
        : (m.push({ code: s, on: !0 }),
          n(m),
          i(s),
          r(),
          play("choice"),
          notice(
            L("MODS_MOD_PORTED"),
            L("MODS_HAS_BEEN_PORTED_AND_ENABLED", { NAME: c.name }),
            l,
            !0,
          ));
    };
    (document.getElementById("modGo").onclick = s),
      (document.getElementById("modX").onclick = r),
      evWrap.classList.add("open"),
      setTimeout(() => t.focus(), 250);
  }
  window.BL_MODS = {
    REGISTRY: e,
    read: o,
    load: i,
    reapply: () =>
      o()
        .filter((e) => e.on)
        .forEach((t) => {
          const o = e[t.code];
          o && o.flags && window.MOD_FLAGS && MOD_FLAGS.set(o.flags, !0);
        }),
    portCard: m,
    settingsRows: function (t) {
      if (!t) return;
      const c = o(),
        p = window.SETTINGS_UI,
        f = p ? p.settings : {},
        u = (e) => ("bitlife" === e ? "NaBlooLife" : "freelife" === e ? "NaBlooLife" : L("MODS_MATCH_THE_THEME"));
      (t.outerHTML =
        `<div class="sec">${FL_I18N.L("MENUS_AND_MODS")}</div><div class="row" id="setWorkshop"><img src="ui/gear.png"><div class="t"><b>${FL_I18N.L("MODS_MOD_WORKSHOP")}</b><span>${FL_I18N.L("MODS_BUILT_IN_GAME_EXTRAS_AND")}</span></div>${CHEV}</div><div class="row" id="setRedeem"><img src="emoji/2b50.png"><div class="t"><b>${FL_I18N.L("MENUS_AND_REDEEM_CODE")}</b><span>${FL_I18N.L("MODS_REDEEM_A_MOD_WITH_AN")}</span></div>${DOTS}</div>` +
        c
          .map((t) => {
            const o = e[t.code];
            return `<div class="row" data-mod="${t.code}"><img src="${o.icon}" style="object-fit:contain"><div class="t"><b>${o.name}</b><span>${t.on ? FL_I18N.L("MODS_ENABLED") : FL_I18N.L("SOCIAL_ACCOUNTS_DISABLED")}</span></div>${DOTS}</div>`;
          })
          .join("") +
        `<div class="sec">${FL_I18N.L("MODS_PACKS")}</div>` +
        `<div class="row" id="pkUi"><img src="ui/navbarNabloo.png" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("MODS_UI_PACK")}</b><span>${FL_I18N.L("MODS_LOOK", { VALUE: f.bitlifeMode ? "NaBlooLife" : "NaBlooLife" })}</span></div>${DOTS}</div>` +
        `<div class="row" id="pkSnd"><img src="settings/sound.png" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("MODS_SOUND_PACK")}</b><span>${FL_I18N.L("MODS_SOUNDS", { U: u(f.soundPack) })}</span></div>${DOTS}</div>` +
        `<div class="row" id="pkIco"><img src="emoji/1f60a.png" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("MODS_ICON_PACK")}</b><span>${FL_I18N.L("MODS_ICONS", { U: u(f.iconPack) })}</span></div>${DOTS}</div>`),
        (document.getElementById("setWorkshop").onclick = () => {
          play("choice"), openModSettings(), (sBack.onclick = l);
        }),
        (document.getElementById("setRedeem").onclick = () => {
          play("choice"), m();
        });
      const g = (e, t, o, n, a) =>
        socSelCard({
          icon: "emoji/1f9e9.png",
          tag: FL_I18N.L("MODS_PACKS"),
          title: e,
          lead: t,
          label: FL_I18N.L("MODS_PACK"),
          opts: o.map(([e, t]) => `${t}${e === n ? " (current)" : ""}`),
          btn: FL_I18N.L("CRIME_AND_APPLY"),
          onGo: (e) => {
            a(o[e][0]), setTimeout(l, 60);
          },
        });
      (document.getElementById("pkUi").onclick = () => {
        play("choice"),
          p &&
            g(
              L("MODS_UI_PACK"),
              L("MODS_THE_WHOLE_LOOK_OF_THE"),
              [
                [!1, L("MODS_NABLOOLIFE_PENGUIN_THEME")],
                [!0, L("MODS_CLASSIC_RED")],
              ],
              !!f.bitlifeMode,
              (e) => p.set("bitlifeMode", e),
            );
      }),
        (document.getElementById("pkSnd").onclick = () => {
          play("choice"),
            p &&
              g(
                L("MODS_SOUND_PACK"),
                L("MODS_WHICH_SOUNDS_THE_GAME_PLAYS"),
                [
                  ["auto", L("MODS_MATCH_THE_THEME")],
                  ["freelife", L("MODS_NABLOOLIFE_SOUNDS")],
                  ["bitlife", L("MODS_CLASSIC_SOUNDS")],
                ],
                f.soundPack || "auto",
                (e) => p.set("soundPack", e),
              );
        }),
        (document.getElementById("pkIco").onclick = () => {
          play("choice"),
            p &&
              g(
                L("MODS_ICON_PACK"),
                L("MODS_WHICH_ICONS_AND_EMOJI_THE"),
                [
                  ["auto", L("MODS_MATCH_THE_THEME")],
                  ["freelife", L("MODS_NABLOOLIFE_APPLE_EMOJI_AND_NABLOOLIFE")],
                  ["bitlife", L("MODS_CLASSIC_ICONS")],
                ],
                f.iconPack || "auto",
                (e) => p.set("iconPack", e),
              );
        }),
        sList.querySelectorAll("[data-mod]").forEach(
          (t) =>
            (t.onclick = () => {
              play("choice"),
                (function (t) {
                  const c = e[t],
                    m = o().find((e) => e.code === t);
                  if (!c || !m) return l();
                  ev.classList.remove("death18"),
                    (ev.innerHTML = `<div class="jcw"><div class="jm-x" id="modX" style="left:-14px;top:-14px">${d}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MENUS_AND_MODS")}</div>
      <h4><img src="${c.icon}" alt=""><span>${c.name}</span></h4>
      <div class="lead">${c.desc}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("MODS_CODE")}</b> ${t}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_STATUS")}</b> ${m.on ? FL_I18N.L("MODS_ENABLED") : FL_I18N.L("SOCIAL_ACCOUNTS_DISABLED")}</td></tr></tbody></table>
      <button class="jm-apply ev-btn${m.on ? "" : " hr-green"}" id="modTog">${m.on ? L("MODS_DISABLE_MOD") : L("MODS_ENABLE_MOD")}</button>
      <button class="jm-apply ev-btn" id="modDel" style="background:#d0342c">${FL_I18N.L("MODS_DELETE_MOD_2")}</button></div>`),
                    (ev.style.overflow = "visible"),
                    (document.getElementById("modX").onclick = r),
                    (document.getElementById("modTog").onclick = () => {
                      const e = o(),
                        d = e.find((e) => e.code === t);
                      if (((d.on = !d.on), n(e), r(), d.on)) {
                        const e = a.has(t);
                        return (
                          i(t),
                          l(),
                          notice(
                            L("MODS_MOD_ENABLED"),
                            e
                              ? L("MODS_WILL_BE_BACK_ON_THE", { NAME: c.name })
                              : L("MODS_IS_NOW_ON", { NAME: c.name }),
                            null,
                            !0,
                          )
                        );
                      }
                      s(t),
                        l(),
                        notice(
                          L("MODS_MOD_DISABLED"),
                          a.has(t)
                            ? L("MODS_WILL_BE_TURNED_OFF_THE", { NAME: c.name })
                            : L("MODS_IS_NOW_OFF", { NAME: c.name }),
                          null,
                          !0,
                        );
                    }),
                    (document.getElementById("modDel").onclick = () =>
                      iosConfirm(
                        L("MODS_DELETE_MOD"),
                        L("MODS_DELETE_YOU_LL_NEED_ITS", { NAME: c.name }),
                        () => {
                          n(o().filter((e) => e.code !== t)),
                            s(t),
                            r(),
                            l(),
                            notice(
                              L("MODS_MOD_DELETED"),
                              L("MODS_WAS_DELETED", { NAME: c.name, VALUE: a.has(t) ? FL_I18N.L("MODS_IT_WILL_BE_FULLY_REMOVED") : "" }),
                              null,
                              !0,
                            );
                        },
                      )),
                    evWrap.classList.add("open");
                })(t.dataset.mod);
            }),
        );
    },
  };
})();
