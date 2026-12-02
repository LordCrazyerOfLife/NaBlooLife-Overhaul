      // Hair mods and color pickers (crime code moved to 20-crime-and-prison.js).
      let modHairBack = null;
      function openModHair(e) {
        "function" == typeof e && (modHairBack = e),
          (sTitle.textContent = modLooksName().toUpperCase()),
          (sSub.style.display = "none"),
          (sBack.innerHTML = BACK_ICON),
          (sBack.onclick = modHairBack || openActivities);
        const t = stage(state.age),
          a = hairList(t).length,
          o = (e, t, a, o) =>
            `<div class="row" id="${e}"><img src="emoji/${t}.png"><div class="t"><b>${a}</b><span>${o}</span></div>${CHEV}</div>`;
        sList.innerHTML =
          (mods.modHair
            ? '<div class="sec">Hair</div>' +
              o(
                "modStyle",
                "1f487",
                "Hairstyle",
                packHair(state.mod.xHair)
                  ? packHairName(state.mod.xHair)
                  : null == state.mod.style
                    ? "Your own hair"
                    : `Style ${(state.mod.style % a) + 1} of ${a}`,
              ) +
              o("modColor", "1f3a8", "Hair Color", colorLabel("hair"))
            : "") +
          (mods.modSkin
            ? '<div class="sec">Eyes</div>' +
              o("modEyeColor", "1f441-fe0f", "Eye Color", colorLabel("eye")) +
              o("modEyeFx", "1f308", "Eye Effects", fxName(state.mod.eyeFx)) +
              '<div class="sec">Skin</div>' +
              o("modSkinColor", "270b", "Skin Color", colorLabel("skin")) +
              o("modSkinFx", "1f308", "Skin Effects", fxName(state.mod.skinFx))
            : "") +
          (mods.modHair
            ? '<div class="sec">Hair Effects</div>' +
              HAIR_FX.map(
                ([e, t, a], o) =>
                  (16 === o ? '<div class="sec">Custom Styles (100)</div>' : "") +
                  `<div class="row" data-fx="${e}"><img src="emoji/${e === state.mod.effect ? "2705" : "2728"}.png"><div class="t"><b>${t}</b><span>${a}</span></div>${e === state.mod.effect ? "" : DOTS}</div>`,
              ).join("")
            : "");
        const n = (e, t) => {
          const a = document.getElementById(e);
          a && (a.onclick = t);
        };
        n("modStyle", hairPicker),
          n("modColor", () => colorPicker("hair")),
          n("modEyeColor", () => colorPicker("eye")),
          n("modSkinColor", () => colorPicker("skin")),
          n("modEyeFx", () => {
            play("choice"), openColorFx("eye");
          }),
          n("modSkinFx", () => {
            play("choice"), openColorFx("skin");
          }),
          sList.querySelectorAll("[data-fx]").forEach(
            (e) =>
              (e.onclick = () => {
                (state.mod.effect = e.dataset.fx), renderAvatar(), openModHair();
              }),
          );
      }
      const COLOR_FX_KEYS = [
          "none",
          "rainbow",
          "lava",
          "water",
          "gold",
          "neon",
          "galaxy",
          "frozen",
          "glitch",
        ],
        fxName = (e) => ("none" === e ? "Normal" : (HAIR_FX.find((t) => t[0] === e) || [, e])[1]);
      function openColorFx(e) {
        const t = "eye" === e ? "eyeFx" : "skinFx",
          a = "eye" === e ? "eyes" : "skin";
        (sTitle.textContent = "eye" === e ? "EYE EFFECTS" : "SKIN EFFECTS"),
          (sBack.onclick = () => openModHair());
        const o = HAIR_FX.filter((e) => COLOR_FX_KEYS.includes(e[0]) || e[0].startsWith("c:"));
        (sList.innerHTML = o
          .map(
            ([e, o, n], s) =>
              (s === COLOR_FX_KEYS.length ? '<div class="sec">Custom Styles (100)</div>' : "") +
              `<div class="row" data-cfx="${e}"><img src="emoji/${e === state.mod[t] ? "2705" : "2728"}.png"><div class="t"><b>${o}</b><span>${"none" === e ? `Your normal ${a}` : n.replace(/\bhair(do)?\b/gi, a)}</span></div>${e === state.mod[t] ? "" : DOTS}</div>`,
          )
          .join("")),
          sList.querySelectorAll("[data-cfx]").forEach(
            (a) =>
              (a.onclick = () => {
                (state.mod[t] = a.dataset.cfx), play("choice"), renderAvatar();
                const o = sList.scrollTop;
                openColorFx(e), (sList.scrollTop = o);
              }),
          ),
          (sList.scrollTop = 0);
      }
      const HAIR_COLORS = [
          ["Jet Black", "#0e0b0a"],
          ["Soft Black", "#2a201b"],
          ["Dark Brown", "#3b2416"],
          ["Chocolate", "#5b3a22"],
          ["Chestnut", "#7a4527"],
          ["Light Brown", "#8a5a2c"],
          ["Caramel", "#a8743f"],
          ["Honey", "#c48e48"],
          ["Dirty Blonde", "#b89a62"],
          ["Golden Blonde", "#d8b26a"],
          ["Platinum", "#ece4cf"],
          ["Strawberry", "#c9733f"],
          ["Auburn", "#a8471f"],
          ["Copper", "#c25a1c"],
          ["Ginger", "#d9692a"],
          ["Silver", "#c9c9c9"],
          ["Gray", "#8c8c8c"],
          ["White", "#f4f4f4"],
          ["Cherry Red", "#c1121f"],
          ["Fire Red", "#ff2a1a"],
          ["Burgundy", "#6d1028"],
          ["Hot Pink", "#ff3fa4"],
          ["Pastel Pink", "#ffb3d6"],
          ["Rose Gold", "#e8a08f"],
          ["Magenta", "#d6168f"],
          ["Purple", "#7b2fbe"],
          ["Lavender", "#b79cf0"],
          ["Violet", "#5a1a9c"],
          ["Electric Blue", "#1e6bff"],
          ["Navy", "#1a2a6c"],
          ["Sky Blue", "#7cc6ff"],
          ["Teal", "#119c9c"],
          ["Turquoise", "#2fd8c8"],
          ["Mint", "#8ff0c4"],
          ["Emerald", "#0f9d58"],
          ["Lime", "#9be22d"],
          ["Neon Green", "#39ff14"],
          ["Forest Green", "#2d5a27"],
          ["Yellow", "#ffe14a"],
          ["Lemon", "#fff59a"],
          ["Orange", "#ff8a1f"],
          ["Peach", "#ffb38a"],
          ["Coral", "#ff6f61"],
          ["Gold", "#d4a017"],
          ["Bronze", "#9c6b30"],
        ],
        EYE_COLORS = [
          ["Dark Brown", "#4a2c17"],
          ["Brown", "#6b4226"],
          ["Light Brown", "#8a5a2c"],
          ["Amber", "#c98a1c"],
          ["Hazel", "#8a6a3a"],
          ["Olive", "#6b7a2c"],
          ["Green", "#4f8a4b"],
          ["Emerald", "#0f9d58"],
          ["Jade", "#3fb98a"],
          ["Gray", "#5b6b7a"],
          ["Steel", "#8a9aaa"],
          ["Blue", "#3f7fbf"],
          ["Sky Blue", "#7cc6ff"],
          ["Ice Blue", "#c8ecff"],
          ["Navy", "#1a2a6c"],
          ["Teal", "#119c9c"],
          ["Turquoise", "#2fd8c8"],
          ["Violet", "#7b2fbe"],
          ["Lavender", "#b79cf0"],
          ["Pink", "#ff6fb5"],
          ["Red", "#d01020"],
          ["Blood Red", "#7a0010"],
          ["Orange", "#ff8a1f"],
          ["Gold", "#f5c518"],
          ["Yellow", "#ffe14a"],
          ["Lime", "#9be22d"],
          ["Neon Green", "#39ff14"],
          ["White", "#f4f4f4"],
          ["Silver", "#c9c9c9"],
          ["Black", "#0e0b0a"],
        ],
        SKIN_COLORS = [
          ["Porcelain", "#fde7d6"],
          ["Fair", "#f6d3b3"],
          ["Light", "#f1c6a0"],
          ["Beige", "#eebd94"],
          ["Warm Beige", "#e3a97c"],
          ["Tan", "#d9a274"],
          ["Olive", "#c69564"],
          ["Honey", "#b97c50"],
          ["Caramel", "#a26a40"],
          ["Brown", "#8a5a3a"],
          ["Chestnut", "#714630"],
          ["Dark Brown", "#5e3d27"],
          ["Espresso", "#43291a"],
          ["Ebony", "#2e1c12"],
          ["Sunburnt", "#f08a72"],
          ["Alien Green", "#8fdc6a"],
          ["Hulk Green", "#3f9a2c"],
          ["Smurf Blue", "#5aa8ff"],
          ["Avatar Blue", "#3a7bd5"],
          ["Ice", "#d8f3ff"],
          ["Lavender", "#c7a6ff"],
          ["Purple", "#8e44ad"],
          ["Bubblegum", "#ffb3d6"],
          ["Hot Pink", "#ff5fb0"],
          ["Devil Red", "#d8322a"],
          ["Orange", "#ff9a3c"],
          ["Lemon", "#ffe873"],
          ["Gold", "#e6b422"],
          ["Zombie", "#9aa87a"],
          ["Gray", "#9a9a9a"],
          ["Silver", "#d0d4d9"],
          ["Ghost White", "#f7f7f7"],
          ["Charcoal", "#3a3a3a"],
          ["Midnight", "#1a1f5e"],
          ["Teal", "#1fa3a3"],
        ],
        COLOR_KINDS = {
          hair: {
            prop: "color",
            list: HAIR_COLORS,
            title: "Hair Color",
            ico: "1f3a8",
            lead: "Dye your hair any color you want!",
            btn: "Dye my hair",
            natural: () => state.look.hair,
          },
          eye: {
            prop: "eyeColor",
            list: EYE_COLORS,
            title: "Eye Color",
            ico: "1f441-fe0f",
            lead: "Pick any eye color you want!",
            btn: "Change my eyes",
            natural: () => state.look.eyes,
          },
          skin: {
            prop: "skinColor",
            list: SKIN_COLORS,
            title: "Skin Color",
            ico: "270b",
            lead: "Pick any skin color you want!",
            btn: "Change my skin",
            natural: () => state.look.skin,
          },
        },
        colorLabel = (e) => {
          const t = COLOR_KINDS[e],
            a = state.mod[t.prop];
          return a ? `${(t.list.find((e) => e[1] === a) || ["Custom"])[0]} ${a}` : "Your natural color";
        };
      function colorPicker(e) {
        const t = COLOR_KINDS[e],
          a = stage(state.age),
          o = state.stats.Happiness,
          n = o < 25 ? "sad" : o < 40 ? "angry" : "happy";
        let s = state.mod[t.prop];
        ev.innerHTML = `\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Modded Hair</div>\n      <h4><img src="emoji/${t.ico}.png" alt=""><span>${t.title}</span></h4>\n      <div class="lead">${t.lead}</div>\n      <div class="acc-prev"><canvas width="250" height="250" id="accCv"></canvas></div>\n      <div class="acc-name" id="accName"></div>\n      <div class="hc-grid">\n        <button class="hc-sw hc-nat" data-c="" title="Natural">Natural</button>\n        ${t.list.map(([e, t]) => `<button class="hc-sw" data-c="${t}" title="${e}" style="background:${t}"></button>`).join("")}\n        <label class="hc-sw hc-any" title="Any color"><input type="color" id="hcAny" value="${s || t.natural()}"></label>\n      </div>\n      <button class="jm-apply ev-btn" id="accPick">${t.btn}</button>`;
        const r = document.getElementById("accCv").getContext("2d"),
          i = () => {
            ev
              .querySelectorAll(".hc-sw")
              .forEach((e) =>
                e.classList.toggle(
                  "on",
                  null != e.dataset.c ? e.dataset.c === (s || "") : !!s && !t.list.some((e) => e[1] === s),
                ),
              ),
              (document.getElementById("accName").textContent = s
                ? `${(t.list.find((e) => e[1] === s) || ["Custom"])[0]} (${s})`
                : "Your natural color");
            const e = state.mod[t.prop],
              o = s;
            state.mod[t.prop] = s;
            const i =
              "dye" + a + n + moddedHairNum(a) + JSON.stringify(state.acc) + state.look.beard + dyeKey();
            (previewCache[i] ||= composeFace(a, n, state.look, PG(), state.acc, {
              hair: moddedHairNum(a),
            })).then((e) => {
              s === o && (r.clearRect(0, 0, 250, 250), r.drawImage(e, 0, 0));
            }),
              (state.mod[t.prop] = e);
          };
        ev.querySelectorAll(".hc-sw[data-c]").forEach(
          (e) =>
            (e.onclick = () => {
              (s = e.dataset.c || null), play("choice"), i();
            }),
        ),
          (document.getElementById("hcAny").oninput = (e) => {
            (s = e.target.value), i();
          }),
          (document.getElementById("propX").onclick = () => evWrap.classList.remove("open")),
          (document.getElementById("accPick").onclick = () => {
            (state.mod[t.prop] = s), evWrap.classList.remove("open"), renderAvatar(), openModHair();
          }),
          i(),
          evWrap.classList.add("open");
      }
      function hairPicker() {
        const e = stage(state.age),
          t = hairList(e),
          a = hairPackList().map((e) => e[0]),
          o = t.length + 1 + a.length,
          n = state.stats.Happiness,
          s = n < 25 ? "sad" : n < 40 ? "angry" : "happy";
        let r = packHair(state.mod.xHair)
          ? t.length + 1 + a.indexOf(state.mod.xHair)
          : null == state.mod.style
            ? 0
            : (state.mod.style % t.length) + 1;
        ev.innerHTML =
          '\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Modded Hair</div>\n      <h4><img src="emoji/2699-fe0f.png" alt=""><span>Hairstyle</span></h4>\n      <div class="lead">Pick any hairstyle in BitLife!</div>\n      <div class="acc-prev"><span class="acc-arrow l" id="accL"></span><canvas width="250" height="250" id="accCv"></canvas><span class="acc-arrow r" id="accR"></span></div>\n      <div class="acc-name" id="accName"></div>\n      <button class="jm-apply ev-btn" id="accPick">Select this look</button>';
        const i = document.getElementById("accCv").getContext("2d"),
          l = () => {
            const o = r > t.length ? a[r - t.length - 1] : null,
              n = 0 === r || o ? null : t[r - 1],
              l = r;
            document.getElementById("accName").textContent =
              0 === r ? "Your own hair" : o ? packHairName(o) : `Style ${r} of ${t.length}`;
            const c = 0 === r ? packHair(state.look.xHair) : o,
              d = "pick" + e + s + n + c + JSON.stringify(state.acc) + state.look.beard + dyeKey();
            (previewCache[d] ||= composeFace(e, s, state.look, PG(), state.acc, { hair: n, xHair: c })).then(
              (e) => {
                r === l && (i.clearRect(0, 0, 250, 250), i.drawImage(e, 0, 0));
              },
            );
          };
        (document.getElementById("accL").onclick = () => {
          (r = (r - 1 + o) % o), play("choice"), l();
        }),
          (document.getElementById("accR").onclick = () => {
            (r = (r + 1) % o), play("choice"), l();
          }),
          (document.getElementById("propX").onclick = () => evWrap.classList.remove("open")),
          (document.getElementById("accPick").onclick = () => {
            const e = r > t.length ? a[r - t.length - 1] : null;
            (state.mod.style = 0 === r || e ? null : r - 1),
              (state.mod.xHair = e),
              evWrap.classList.remove("open"),
              renderAvatar(),
              openModHair();
          }),
          l(),
          evWrap.classList.add("open");
      }
      state.lovers = [];
