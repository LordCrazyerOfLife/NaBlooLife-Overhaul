/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = () => state.serial,
    t = () => !(!state.serial || !state.serial.on),
    o = (e) => `serial/${e}.png`,
    a = (e) => `emoji/${e}.png`,
    n = "#c62828",
    r = "#8e44ad",
    i = (e) => Math.max(0, Math.min(100, Math.round(e))),
    s = (e) =>
      "m" === e
        ? { he: "he", him: "him", his: "his", He: "He", His: FL_I18N.L("WAR_AND_HIS") }
        : { he: "she", him: "her", his: "her", He: FL_I18N.L("LIFE_EVENTS_SHE"), His: FL_I18N.L("WAR_AND_HER") },
    d = (e) => Math.max(0, state.age + e.off),
    l = (e) => `${e.first} ${e.last}`,
    h = (e) => (/^[aeiou]/i.test(e) ? "an" : "a"),
    u = (e, t) => {
      const o = s(t.g);
      return e
        .replace(/\{n\}/g, t.first)
        .replace(/\{full\}/g, l(t))
        .replace(/\{a\}/g, d(t))
        .replace(/\{j\}/g, t.job.toLowerCase())
        .replace(/\{aj\}/g, `${h(t.job)} ${t.job.toLowerCase()}`)
        .replace(/\{he\}/g, o.he)
        .replace(/\{him\}/g, o.him)
        .replace(/\{his\}/g, o.his)
        .replace(/\{He\}/g, o.He)
        .replace(/\{His\}/g, o.His);
    },
    c = (e, t = "happy") => ({ name: l(e), look: e.look, g: e.g, age: d(e), mood: t }),
    y = (e) => jCard({ tag: FL_I18N.L("SERIAL_KILLER_SERIAL_KILLER"), ...e }),
    m = (t) => (e().used || {})[t] === state.age,
    g = (t) => {
      e().notice = i(e().notice + t);
    },
    f = (t) => [...(e().history || [])].reverse().find((e) => e.name === t) || {},
    p = {
      start: "wav",
      hunt: "wav",
      found: "wav",
      execute: "wav",
      kill: "wav",
      fail: "wav",
      lake: "wav",
      house: "mp3",
      bury: "wav",
      bodyfound: "wav",
      famous: "wav",
      detective: "wav",
      interview: "mp3",
      taxidermy: "wav",
      identity: "wav",
      event: "mp3",
      confess: "mp3",
      breakin: "wav",
      cackle: "wav",
    };
  for (const [e, t] of Object.entries(p)) SND[`sk_${e}`] = { src: `serial/sounds/${e}.${t}` };
  const w = (e) => play(`sk_${e}`),
    b = (e, t, o) =>
      `<div class="ev-bars" style="margin:22px 4px 0"><b>${e}</b><i><u style="width:${Math.max(4, i(t))}%;background:${o || barCol(i(t))}"></u></i></div>`,
    k = (e) => b(FL_I18N.L("SERIAL_KILLER_EFFECTIVENESS"), e),
    v = (e, t) => {
      e.sus = i((e.sus || 0) + t);
    },
    I = [
      FL_I18N.L("SERIAL_KILLER_GRIM_REAPER"),
      FL_I18N.L("SERIAL_KILLER_THE_NIGHT_STALKER"),
      FL_I18N.L("SERIAL_KILLER_THE_SHADOW"),
      FL_I18N.L("SMUGGLING_THE_PHANTOM"),
      FL_I18N.L("SERIAL_KILLER_THE_COLLECTOR"),
      FL_I18N.L("FIGHTER_THE_BUTCHER"),
      FL_I18N.L("SMUGGLING_THE_GHOST"),
      FL_I18N.L("SERIAL_KILLER_THE_HUNTER"),
      FL_I18N.L("COUNTERFEIT_THE_ARTIST"),
      FL_I18N.L("SERIAL_KILLER_THE_WATCHER"),
      FL_I18N.L("SERIAL_KILLER_MR_NOBODY"),
      FL_I18N.L("SERIAL_KILLER_THE_PUPPETEER"),
      FL_I18N.L("LIFE_AND_THE_UNDERTAKER"),
      FL_I18N.L("SERIAL_KILLER_THE_RAVEN"),
      FL_I18N.L("SERIAL_KILLER_THE_SURGEON"),
      FL_I18N.L("SERIAL_KILLER_THE_TAILOR"),
      FL_I18N.L("SERIAL_KILLER_THE_GENTLEMAN"),
      FL_I18N.L("SERIAL_KILLER_THE_WOLF"),
      FL_I18N.L("SERIAL_KILLER_THE_SILENT_ONE"),
      FL_I18N.L("SERIAL_KILLER_THE_MIDNIGHT_MAN"),
      FL_I18N.L("SERIAL_KILLER_THE_LULLABY"),
      FL_I18N.L("SERIAL_KILLER_THE_BOGEYMAN"),
      FL_I18N.L("SERIAL_KILLER_THE_TAXIDERMIST"),
      FL_I18N.L("SERIAL_KILLER_THE_CHAMELEON"),
    ],
    T = [
      FL_I18N.L("JOBS_BUTCHER"),
      FL_I18N.L("SERIAL_KILLER_STRANGLER"),
      FL_I18N.L("SERIAL_KILLER_STALKER"),
      FL_I18N.L("SERIAL_KILLER_SLASHER"),
      FL_I18N.L("SERIAL_KILLER_RIPPER"),
      FL_I18N.L("SERIAL_KILLER_PHANTOM"),
      FL_I18N.L("SERIAL_KILLER_REAPER"),
      FL_I18N.L("MARKET_HORSES_SHADOW"),
      FL_I18N.L("SERIAL_KILLER_CREEPER"),
      FL_I18N.L("SERIAL_KILLER_MONSTER"),
      FL_I18N.L("SERIAL_KILLER_KILLER"),
      FL_I18N.L("SERIAL_KILLER_HUNTER"),
    ],
    $ = [
      FL_I18N.L("SERIAL_KILLER_BAY_HARBOR"),
      FL_I18N.L("DEATH_AND_RIVERSIDE"),
      FL_I18N.L("SERIAL_KILLER_GOLDEN_STATE"),
      FL_I18N.L("SERIAL_KILLER_GREEN_RIVER"),
      FL_I18N.L("SERIAL_KILLER_HILLSIDE"),
      FL_I18N.L("SERIAL_KILLER_LAKESHORE"),
      FL_I18N.L("SERIAL_KILLER_MIDTOWN"),
      FL_I18N.L("SERIAL_KILLER_BOARDWALK"),
      FL_I18N.L("ERA_ACTIVITIES_MOONLIGHT"),
      FL_I18N.L("SERIAL_KILLER_WESTSIDE"),
      FL_I18N.L("SERIAL_KILLER_HARBOR_HILL"),
      FL_I18N.L("SERIAL_KILLER_TWIN_OAKS"),
    ],
    Y = [
      [FL_I18N.L("SERIAL_KILLER_THE_STRANGLER"), FL_I18N.L("CRIME_AND_STRANGLE_THEM"), "strangled {v}"],
      [FL_I18N.L("SERIAL_KILLER_THE_BLADE"), FL_I18N.L("CRIME_AND_STAB_THEM"), "stabbed {v}"],
      [FL_I18N.L("SERIAL_KILLER_THE_POISONER"), FL_I18N.L("CRIME_AND_POISON_THEM"), "poisoned {v}"],
      [FL_I18N.L("SERIAL_KILLER_THE_BLUDGEONER"), FL_I18N.L("CRIME_AND_HIT_THEM_WITH_A_BAT"), "beat {v} with a baseball bat"],
      [FL_I18N.L("SERIAL_KILLER_THE_DROWNER"), FL_I18N.L("CRIME_AND_DROWN_THEM"), "drowned {v}"],
      [FL_I18N.L("SERIAL_KILLER_THE_TORCH"), FL_I18N.L("CRIME_AND_BURN_THEM"), "set {v} on fire"],
      [FL_I18N.L("SERIAL_KILLER_THE_DRIVER"), FL_I18N.L("CRIME_AND_RUN_THEM_OVER"), "ran over {v} with a car"],
      [FL_I18N.L("SERIAL_KILLER_THE_TRAPPER"), FL_I18N.L("CRIME_AND_BEAR_TRAP"), "caught {v} in a bear trap"],
      [FL_I18N.L("SERIAL_KILLER_THE_ELECTRICIAN"), FL_I18N.L("CRIME_AND_ELECTROCUTE_THEM"), "electrocuted {v}"],
      [FL_I18N.L("SERIAL_KILLER_THE_PUSHER"), FL_I18N.L("CRIME_AND_PUSH_DOWN_STAIRS"), "pushed {v} down the stairs"],
    ],
    S = [FL_I18N.L("JOBS_DETECTIVE"), FL_I18N.L("JOBS_DETECTIVE"), FL_I18N.L("JOBS_LIEUTENANT"), FL_I18N.L("SERIAL_KILLER_SPECIAL_AGENT"), FL_I18N.L("JOBS_INSPECTOR"), FL_I18N.L("JOBS_SERGEANT")],
    A = [
      FL_I18N.L("SERIAL_KILLER_TRUE_CRIME_WEEKLY"),
      FL_I18N.L("SERIAL_KILLER_THE_MIDNIGHT_MURDERS_PODCAST"),
      FL_I18N.L("SERIAL_KILLER_CHANNEL_7_NEWS"),
      FL_I18N.L("SERIAL_KILLER_THE_DAILY_HERALD"),
      FL_I18N.L("SERIAL_KILLER_A_FAMOUS_CRIME_YOUTUBER"),
      FL_I18N.L("SERIAL_KILLER_UNSOLVED_TONIGHT"),
      FL_I18N.L("SERIAL_KILLER_A_DOCUMENTARY_CREW"),
      FL_I18N.L("SERIAL_KILLER_THE_MORNING_CHRONICLE"),
    ],
    C = [
      "xX_D0c_Xx",
      "ShadowMedic",
      "QuietBuyer99",
      "ColdStorage",
      FL_I18N.L("SERIAL_KILLER_DR_NOQUESTIONS"),
      "Vital_Parts",
      "TheHarvester",
      "Anon7741",
      "NightClinic",
      "SpareParts4U",
    ],
    H = {
      club: {
        t: FL_I18N.L("SERIAL_KILLER_IN_A_CLUB"),
        ages: [18, 38],
        heat: [1, 4],
        find: 0.6,
        jobs: [
          FL_I18N.L("JOBS_BARTENDER"),
          "DJ",
          FL_I18N.L("RELATIONSHIPS_AND_STUDENT"),
          FL_I18N.L("JOBS_NURSE"),
          FL_I18N.L("JOBS_MODEL"),
          FL_I18N.L("JOBS_ACCOUNTANT"),
          FL_I18N.L("JOBS_BARISTA"),
          FL_I18N.L("JOBS_PERSONAL_TRAINER"),
          FL_I18N.L("JOBS_REAL_ESTATE_AGENT"),
          FL_I18N.L("VAMPIRE_WAITER"),
          FL_I18N.L("RELATIONSHIPS_AND_INFLUENCER"),
        ],
        found: [
          "You spot {full}, {aj}, dancing alone near the speakers.",
          "{full}, {aj}, keeps buying shots for strangers at the bar.",
          "{full}, {aj}, stumbles out of the bathroom and asks you for a ride home.",
          "{full}, {aj}, storms away from {his} friends and heads out the back exit.",
          "You lock eyes with {full}, {aj}, across the VIP section.",
          "{full}, {aj}, lost {his} friends and is wandering around the club alone.",
        ],
        empty: [
          FL_I18N.L("SERIAL_KILLER_THE_CLUB_WAS_PACKED_BUT"),
          FL_I18N.L("SERIAL_KILLER_THE_MUSIC_WAS_DEAFENING_AND"),
          FL_I18N.L("SERIAL_KILLER_EVERYONE_AT_THE_CLUB_CAME"),
          FL_I18N.L("SERIAL_KILLER_THE_CLUB_GOT_SHUT_DOWN"),
        ],
      },
      streets: {
        t: FL_I18N.L("SERIAL_KILLER_ON_THE_STREETS"),
        ages: [18, 80],
        heat: [2, 5],
        find: 0.55,
        jobs: [
          FL_I18N.L("JOBS_CASHIER"),
          FL_I18N.L("JOBS_JANITOR"),
          FL_I18N.L("RELATIONSHIPS_AND_STUDENT"),
          FL_I18N.L("HOUSING_CARS_MECHANIC"),
          FL_I18N.L("JOBS_TEACHER"),
          FL_I18N.L("JOBS_CONSTRUCTION_WORKER"),
          FL_I18N.L("JOBS_AND_DELIVERY_DRIVER"),
          FL_I18N.L("FAMILY_EVENTS_RETIRED"),
          FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED"),
          FL_I18N.L("JOBS_SECURITY_GUARD"),
          FL_I18N.L("JOBS_NURSE"),
        ],
        found: [
          "You notice {full}, {aj}, walking home alone with {his} earbuds in.",
          "{full}, {aj}, is waiting at an empty bus stop past midnight.",
          "{full}, {aj}, jogs the same route through the park every single night.",
          "{full}, {aj}, is walking a tiny dog down a dark side street.",
          "You see {full}, {aj}, struggling to change a flat tire on a quiet road.",
          "{full}, {aj}, is taking a shortcut through an empty parking garage.",
        ],
        empty: [
          FL_I18N.L("SERIAL_KILLER_THE_STREETS_WERE_COMPLETELY_EMPTY"),
          FL_I18N.L("SERIAL_KILLER_THERE_WERE_POLICE_PATROLS_ON"),
          FL_I18N.L("SERIAL_KILLER_IT_STARTED_POURING_RAIN_AND"),
          FL_I18N.L("SERIAL_KILLER_A_NEIGHBORHOOD_WATCH_GROUP_WAS"),
        ],
      },
      job: {
        t: FL_I18N.L("SERIAL_KILLER_AT_YOUR_JOB"),
        ages: [18, 66],
        heat: [3, 7],
        find: 0.7,
        jobs: null,
        found: [
          "Your coworker {full}, {aj}, always stays late after everyone else leaves.",
          "{full}, {aj}, took credit for your work in today's meeting.",
          "The new hire, {full}, just moved to town and doesn't know anybody yet.",
          "{full}, {aj}, keeps microwaving fish in the break room.",
          "{full}, {aj}, has been bragging that {he} is getting the promotion you wanted.",
        ],
        empty: [
          FL_I18N.L("SERIAL_KILLER_EVERYONE_AT_WORK_WENT_HOME"),
          FL_I18N.L("SERIAL_KILLER_YOUR_BOSS_KEPT_YOU_BUSY"),
          FL_I18N.L("SERIAL_KILLER_HR_WAS_WALKING_THE_FLOOR"),
        ],
      },
      police: {
        t: FL_I18N.L("SERIAL_KILLER_AT_THE_POLICE_STATION"),
        ages: [22, 60],
        heat: [8, 15],
        find: 0.45,
        cop: !0,
        jobs: [
          FL_I18N.L("HOUSING_CARS_POLICE_OFFICER"),
          FL_I18N.L("HOUSING_CARS_POLICE_OFFICER"),
          FL_I18N.L("JOBS_DETECTIVE"),
          FL_I18N.L("MY_JOB_DESK_SERGEANT"),
          FL_I18N.L("SERIAL_KILLER_POLICE_DISPATCHER"),
          FL_I18N.L("JOBS_CRIME_SCENE_TECHNICIAN"),
        ],
        found: [
          "{full}, {aj}, is filling out paperwork alone at the front desk.",
          "You spot {full}, {aj}, smoking alone behind the station.",
          "{full}, {aj}, is bragging that the department will catch the killer any day now.",
          "{full}, {aj}, walks out alone to an unmarked car in the far corner of the lot.",
        ],
        empty: [
          FL_I18N.L("SERIAL_KILLER_THE_STATION_WAS_SWARMING_WITH"),
          FL_I18N.L("SERIAL_KILLER_NOBODY_AT_THE_STATION_WAS"),
          FL_I18N.L("SERIAL_KILLER_A_DETECTIVE_LOOKED_RIGHT_AT"),
        ],
      },
    },
    L = {
      club: {
        t: FL_I18N.L("SERIAL_KILLER_IN_A_SALOON"),
        ages: [18, 50],
        heat: [1, 4],
        find: 0.6,
        jobs: [
          FL_I18N.L("SERIAL_KILLER_COWHAND"),
          FL_I18N.L("SERIAL_KILLER_GAMBLER"),
          FL_I18N.L("SERIAL_KILLER_SALOON_GIRL"),
          FL_I18N.L("VAMPIRE_MINER"),
          FL_I18N.L("SERIAL_KILLER_DRIFTER"),
          FL_I18N.L("SERIAL_KILLER_BARKEEP"),
          FL_I18N.L("SERIAL_KILLER_CARD_SHARP"),
          FL_I18N.L("SERIAL_KILLER_RAILROAD_MAN"),
          FL_I18N.L("SERIAL_KILLER_TRAPPER"),
          FL_I18N.L("JOBS_BLACKSMITH"),
        ],
        found: [
          "{full}, {aj}, has been drinking alone at the end of the bar all night.",
          "{full}, {aj}, lost every coin at the faro table and stumbles out into the dark.",
          "{full}, {aj}, asks you to walk {him} back to the boarding house.",
          "{full}, {aj}, picks a fight with the barkeep and gets thrown out the back door.",
          "You catch the eye of {full}, {aj}, over a hand of poker.",
          "{full}, {aj}, is too drunk to find {his} way home.",
        ],
        empty: [
          FL_I18N.L("SERIAL_KILLER_THE_SALOON_WAS_FULL_OF"),
          FL_I18N.L("SERIAL_KILLER_THE_SHERIFF_WAS_PLAYING_CARDS"),
          FL_I18N.L("SERIAL_KILLER_A_BRAWL_BROKE_OUT_AND"),
          FL_I18N.L("SERIAL_KILLER_THE_SALOON_CLOSED_EARLY_AFTER"),
        ],
      },
      streets: {
        t: FL_I18N.L("SERIAL_KILLER_ON_THE_STREETS"),
        ages: [16, 80],
        heat: [2, 5],
        find: 0.55,
        jobs: [
          FL_I18N.L("AVATAR_AND_WASHERWOMAN"),
          FL_I18N.L("JOBS_CHIMNEY_SWEEP"),
          FL_I18N.L("SERIAL_KILLER_PEDDLER"),
          FL_I18N.L("AVATAR_AND_LAMPLIGHTER"),
          FL_I18N.L("AVATAR_AND_FARM_HAND"),
          FL_I18N.L("AVATAR_AND_SEAMSTRESS"),
          FL_I18N.L("AVATAR_AND_DOCK_WORKER"),
          FL_I18N.L("AVATAR_AND_NEWSBOY"),
          FL_I18N.L("SERIAL_KILLER_BEGGAR"),
          FL_I18N.L("SERIAL_KILLER_NIGHT_WATCHMAN"),
        ],
        found: [
          "You notice {full}, {aj}, walking home alone under the gaslights.",
          "{full}, {aj}, takes a shortcut down a dark alley every night.",
          "{full}, {aj}, is lighting the street lamps alone at dusk.",
          "{full}, {aj}, sleeps in a doorway near the market.",
          "You see {full}, {aj}, driving a lonely wagon down the county road.",
          "{full}, {aj}, walks along the river path every evening.",
        ],
        empty: [
          FL_I18N.L("SERIAL_KILLER_A_THICK_FOG_ROLLED_IN"),
          FL_I18N.L("SERIAL_KILLER_THE_NIGHT_WATCHMAN_WAS_MAKING"),
          FL_I18N.L("SERIAL_KILLER_IT_POURED_RAIN_AND_EVERYONE"),
          FL_I18N.L("SERIAL_KILLER_A_TORCH_LIT_SEARCH_PARTY"),
        ],
      },
      job: {
        t: FL_I18N.L("SERIAL_KILLER_AT_YOUR_JOB"),
        ages: [16, 66],
        heat: [3, 7],
        find: 0.7,
        jobs: null,
        found: [
          "{full}, {aj}, always stays late after everyone else leaves.",
          "{full}, {aj}, took credit for your work with the boss.",
          "The new hand, {full}, just arrived in town and doesn't know anybody yet.",
          "{full}, {aj}, has been bragging that {he} will get the foreman job you wanted.",
        ],
        empty: [
          FL_I18N.L("SERIAL_KILLER_EVERYONE_WENT_HOME_AT_SUNDOWN"),
          FL_I18N.L("SERIAL_KILLER_THE_FOREMAN_KEPT_YOU_BUSY"),
          FL_I18N.L("SERIAL_KILLER_THE_BOSS_WAS_WATCHING_EVERYONE"),
        ],
      },
      police: {
        t: FL_I18N.L("SERIAL_KILLER_AT_THE_SHERIFF_S_OFFICE"),
        ages: [22, 60],
        heat: [8, 15],
        find: 0.45,
        cop: !0,
        jobs: [FL_I18N.L("SERIAL_KILLER_DEPUTY"), FL_I18N.L("SERIAL_KILLER_DEPUTY"), FL_I18N.L("SERIAL_KILLER_SHERIFF"), FL_I18N.L("SERIAL_KILLER_JAILER"), FL_I18N.L("AVATAR_AND_CONSTABLE"), FL_I18N.L("SERIAL_KILLER_MARSHAL")],
        found: [
          "{full}, {aj}, is dozing at the desk in front of the jail cells.",
          "You spot {full}, {aj}, rolling a cigarette alone behind the jailhouse.",
          "{full}, {aj}, is boasting that the town will hang the killer any day now.",
          "{full}, {aj}, rides out alone on patrol every night.",
        ],
        empty: [
          FL_I18N.L("SERIAL_KILLER_THE_OFFICE_WAS_FULL_OF"),
          FL_I18N.L("SERIAL_KILLER_A_POSSE_WAS_GATHERING_OUTSIDE"),
          FL_I18N.L("SERIAL_KILLER_THE_SHERIFF_LOOKED_RIGHT_AT"),
        ],
      },
    },
    M = () => ("1800s" === state.era ? L : H),
    x = [
      FL_I18N.L("SERIAL_KILLER_THE_POLICE_GAZETTE"),
      FL_I18N.L("SERIAL_KILLER_THE_DAILY_HERALD"),
      FL_I18N.L("SERIAL_KILLER_THE_MORNING_CHRONICLE"),
      FL_I18N.L("SERIAL_KILLER_THE_EVENING_STAR"),
      FL_I18N.L("SERIAL_KILLER_THE_ILLUSTRATED_POLICE_NEWS"),
      FL_I18N.L("SERIAL_KILLER_THE_COUNTY_NEWSPAPER"),
    ],
    B = [
      {
        k: "lake",
        t: FL_I18N.L("FERTILITY_AND_LAKE"),
        s: FL_I18N.L("SERIAL_KILLER_DUMP_USING_BOAT"),
        ico: a("26f5"),
        find: 0.18,
        heat: [2, 5],
        snd: () => w("lake"),
        hide: [
          "You rowed out to the middle of the lake under the cover of darkness and let {n} sink into the deep water.",
          "You weighed {n} down and dropped the body off the side of a rented boat.",
        ],
        found: [
          "A fisherman snagged something heavy on his line. Police divers recovered {n}'s body from the lake.",
          "A drought lowered the lake and {n}'s body washed up on the shore.",
        ],
      },
      {
        k: "house",
        t: FL_I18N.L("SERIAL_KILLER_ABANDONED_HOUSE"),
        s: FL_I18N.L("SERIAL_KILLER_HIDE_THE_BODY_INSIDE"),
        ico: a("1f3da-fe0f"),
        find: 0.3,
        heat: [3, 6],
        snd: () => w("house"),
        hide: [
          "You hid {n} in the basement of a crumbling house that nobody has lived in for decades.",
          "You stashed {n} under the floorboards of an abandoned farmhouse outside town.",
        ],
        found: [
          "A group of teenagers exploring the abandoned house found {n}'s body.",
          "A demolition crew found {n}'s body while tearing the old house down.",
        ],
      },
      {
        k: "burn",
        t: FL_I18N.L("LIFE_AND_BURN"),
        s: FL_I18N.L("SERIAL_KILLER_DESTROY_ALL_EVIDENCE"),
        ico: a("1f525"),
        find: 0.08,
        heat: [1, 3],
        burn: 0.12,
        snd: () => {
          new Audio("sounds/a16sfx_Camping_Start.wav").play().catch(() => {});
        },
        hide: [
          "You burned the body and everything else that could tie you to {n}. Nothing is left.",
          "You built a fire in the middle of nowhere and destroyed every trace of {n}.",
        ],
        found: ["Someone reported the smoke. Investigators found what was left of {n} in the ashes."],
      },
      {
        k: "bury",
        t: FL_I18N.L("SERIAL_KILLER_BURY"),
        s: FL_I18N.L("SERIAL_KILLER_BURY_IT_IN_A_REMOTE"),
        ico: o("pickaxe"),
        find: 0.15,
        heat: [2, 4],
        snd: () => w("bury"),
        hide: [
          "You dug a deep grave in the woods and buried {n} where nobody will ever look.",
          "You buried {n} in a remote field miles from the nearest road.",
        ],
        found: [
          "A hiker's dog started digging and uncovered {n}'s body.",
          "Heavy rains washed away the soil and exposed {n}'s grave.",
        ],
      },
      {
        k: "road",
        t: FL_I18N.L("SERIAL_KILLER_DUMP_ON_ROAD"),
        s: FL_I18N.L("SERIAL_KILLER_LEAVE_IT_SOMEWHERE_RANDOM"),
        ico: o("road"),
        find: 0.75,
        heat: [6, 12],
        fame: 6,
        snd: () => crimeSnd(FL_I18N.L("SPEND_EVENTS_CAR")),
        hide: ["You dumped {n} on a lonely back road and drove off. Somehow, nobody has noticed yet."],
        found: [
          "A trucker spotted {n}'s body on the side of the highway.",
          "Commuters found {n}'s body on the side of the road during rush hour.",
        ],
      },
      {
        k: "trash",
        t: FL_I18N.L("SERIAL_KILLER_TRASH_DISPOSAL"),
        s: FL_I18N.L("SERIAL_KILLER_DISPOSE_WITH_GARBAGE"),
        ico: a("1f5d1-fe0f"),
        find: 0.25,
        heat: [3, 6],
        snd: () => crimeSnd(FL_I18N.L("SERIAL_KILLER_BULLDOZE")),
        hide: [
          "You dropped {n} into a dumpster right before the garbage truck came by.",
          "You split {n} into heavy-duty trash bags and left them out on garbage day.",
        ],
        found: [
          "A sanitation worker found {n}'s body at the landfill.",
          FL_I18N.L("SERIAL_KILLER_A_RACCOON_TORE_OPEN_ONE"),
        ],
      },
    ],
    j = [
      ["exec", a("1f52a"), FL_I18N.L("ROYALTY_AND_EXECUTE"), FL_I18N.L("SERIAL_KILLER_CARRY_OUT_THE_PLAN")],
      ["invest", o("magnifier"), FL_I18N.L("MILEV_GENERAL_INVESTIGATE"), FL_I18N.L("SERIAL_KILLER_LEARN_THEIR_ROUTINE")],
      ["manip", a("1f3ad"), FL_I18N.L("SERIAL_KILLER_MANIPULATE"), FL_I18N.L("SERIAL_KILLER_GAIN_THEIR_TRUST_AND_CONTROL")],
      ["cover", a("1f9f9"), FL_I18N.L("SERIAL_KILLER_COVER_TRACKS"), FL_I18N.L("SERIAL_KILLER_REMOVE_ALL_EVIDENCE")],
      ["break", a("1f512"), FL_I18N.L("SERIAL_KILLER_BREAK_IN"), FL_I18N.L("SERIAL_KILLER_ENTER_UNNOTICED")],
      ["plant", a("1f4dc"), FL_I18N.L("SERIAL_KILLER_PLANT_EVIDENCE"), FL_I18N.L("SERIAL_KILLER_LEAVE_FALSE_CLUES")],
    ];
  let N = null;
  const P = () => {
      N && screen.classList.contains("open") && !state.dead && !state.prison && N();
    },
    F = (e, t, o = "") => {
      renderStats(), notice(e, t, () => q(), !0, o), P();
    },
    E = () => !!state.prison && (notice(FL_I18N.L("VAMPIRE_BEHIND_BARS"), FL_I18N.L("VAMPIRE_YOU_CAN_T_DO_THAT"), null, !0), !0);
  function D() {
    const e = state.city && chance(0.5) ? state.city : any($),
      t = e[0].toUpperCase(),
      o = T.filter((e) => e[0] === t);
    return `${e} ${o.length && chance(0.7) ? any(o) : any(T)}`;
  }
  function W(t) {
    const o = e();
    (o.fame = i(o.fame + t)),
      o.revealed && state.art && ((state.art.fameOn = !0), (state.art.fame = clamp(state.art.fame + t)));
  }
  const R = renderStats;
  (renderStats = function () {
    R.apply(this, arguments);
    const t = e();
    if (!t || !t.on || state.dead) return;
    state.prison && !t.revealed && murderCount(state.prison.crime) && (t.jailed = !0);
    const o = [...stats.querySelectorAll(".stat-l")].find((e) => /^\s*Fame/.test(e.textContent));
    if (!t.revealed && t.fame > 0) {
      const e = Math.max(t.fame, state.art && state.art.fameOn ? state.art.fame : 0),
        a = statBar(Math.min(100, e), "fame");
      o
        ? (o.nextElementSibling.outerHTML = a)
        : stats.insertAdjacentHTML(
            "beforeend",
            `<div class="stat-l">${FL_I18N.L("SETUP_AND_FAME")}<span class="e"><img src="stat-emoji/star.png" alt="" style="width:24px;height:24px;vertical-align:middle"></span></div>${a}`,
          );
    }
    stats.insertAdjacentHTML(
      "beforeend",
      `<div class="stat-l">${FL_I18N.L("CRIME_AND_NOTORIETY")}<span class="e"><img src="emoji/1f608.png" alt="" style="width:24px;height:24px;vertical-align:middle"></span></div>${statBar(t.notice, "sknot")}`,
    ),
      (document.querySelector(".home").style.backgroundPosition = `0 -${stats.offsetHeight}px`);
  }),
    document.head.insertAdjacentHTML("beforeend", `<style>.fill.sknot{background:${r}}</style>`);
  const O = 5;
  function q() {
    st();
    const t = e();
    !t ||
      t.famous ||
      t.kills < O ||
      state.dead ||
      ((t.famous = !0),
      (t.media = D()),
      (t.fame = Math.max(t.fame, 20 + 2 * t.kills)),
      t.revealed &&
        state.art &&
        ((state.art.fameOn = !0), (state.art.fame = Math.max(state.art.fame, t.fame))),
      renderStats(),
      w("famous"),
      say(
        FL_I18N.L("SERIAL_KILLER_AFTER_MURDERS_I_BECAME_AN", { KILLS: t.kills, MEDIA: t.media }),
      ),
      setTimeout(
        () =>
          jCard({
            tag: FL_I18N.L("SETUP_AND_FAME"),
            iconSrc: a("1f31f"),
            title: FL_I18N.L("FAMILY_TREE_FAMOUS"),
            lead: FL_I18N.L("SERIAL_KILLER_AFTER_MURDERS_YOU_ARE_NOW", { TO_LOWER_CASE: NUM_WORDS[t.kills] ? NUM_WORDS[t.kills].toLowerCase() : t.kills, MEDIA: t.media, VALUE: t.revealed ? "" : "<br><br>Nobody knows it's you. Yet." }),
            bars: [[FL_I18N.L("SETUP_AND_FAME"), t.revealed && state.art ? state.art.fame : t.fame, "#e8b500"]],
            ok: () => P(),
          }),
        300,
      ));
  }
  function G(t) {
    const o = e(),
      a = o.unsolved,
      n = a ? counts(a, "murder") : t || FL_I18N.L("CRIME_AND_CONSPIRACY_TO_COMMIT_MURDER");
    a && (CHARGES[n] = [Math.min(60, 12 + 6 * a), Math.min(99, 25 + 12 * a), !0]),
      o.arrests++,
      (o.unsolved = 0),
      (o.notice = rint(5, 15)),
      (o.targets = []),
      (o.body = null),
      (o.inv = []),
      o.eaten && !o.cannibal && (o.cannibalPending = !0),
      a && (W(8 + 3 * a), o.famous && say(FL_I18N.L("SERIAL_KILLER_THE_POLICE_REVEALED_THAT_I", { MEDIA: o.media }))),
      state.record++,
      (N = null),
      screen.classList.remove("open"),
      (o.trial = n),
      arrest(n);
  }
  function K() {
    y({
      iconSrc: o("skull"),
      title: FL_I18N.L("SERIAL_KILLER_DARK_THOUGHTS"),
      surprise: !0,
      lead: `${FL_I18N.L("SERIAL_KILLER_YOU_VE_BEEN_HAVING_DARK")}<br><br>${FL_I18N.L("SERIAL_KILLER_A_VOICE_IN_YOUR_HEAD")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          FL_I18N.L("SERIAL_KILLER_EMBRACE_THE_DARKNESS"),
          () => {
            (state.serial = {
              on: !0,
              since: state.age,
              nick: any(I),
              media: null,
              famous: !1,
              fame: 0,
              notice: 4,
              sig: null,
              sigUses: 0,
              kills: 0,
              unsolved: 0,
              found: 0,
              inv: [],
              sold: 0,
              earned: 0,
              arrests: 0,
              ids: 0,
              interviews: 0,
              targets: [],
              trophies: [],
              stored: [],
              body: null,
              history: [],
              used: {},
              hunts: null,
            }),
              w("start"),
              renderStats(),
              say(FL_I18N.L("SERIAL_KILLER_I_EMBRACED_THE_DARKNESS_AND")),
              notice(
                FL_I18N.L("SERIAL_KILLER_SERIAL_KILLER"),
                `${FL_I18N.L("SERIAL_KILLER_YOU_VE_EMBRACED_THE_DARKNESS")}<br><br>${FL_I18N.L("SERIAL_KILLER_YOUR_KILLER_NICKNAME_IS_GO", { NICK: e().nick })}`,
                () => U(),
                !0,
              );
          },
        ],
        [
          FL_I18N.L("SERIAL_KILLER_PUSH_THE_THOUGHTS_AWAY"),
          () => {
            say(FL_I18N.L("SERIAL_KILLER_I_PUSHED_MY_DARK_THOUGHTS")),
              notice(FL_I18N.L("LIFE_AND_NOT_TODAY"), FL_I18N.L("SERIAL_KILLER_YOU_PUSHED_THE_DARK_THOUGHTS"), null, !0);
          },
        ],
        [
          "1800s" === state.era ? FL_I18N.L("SERIAL_KILLER_CONFESS_TO_THE_PRIEST") : FL_I18N.L("SERIAL_KILLER_TALK_TO_A_THERAPIST"),
          () => {
            const e = chance(0.6),
              t = "1800s" === state.era;
            (state.stats.Happiness = clamp(state.stats.Happiness + (e ? 6 : -3))),
              renderStats(),
              say(
                t
                  ? e
                    ? FL_I18N.L("SERIAL_KILLER_I_CONFESSED_MY_DARK_THOUGHTS")
                    : FL_I18N.L("SERIAL_KILLER_I_CONFESSED_MY_DARK_THOUGHTS_2")
                  : e
                    ? FL_I18N.L("SERIAL_KILLER_I_TALKED_TO_A_THERAPIST")
                    : FL_I18N.L("SERIAL_KILLER_I_TALKED_TO_A_THERAPIST_2"),
              ),
              notice(
                t ? FL_I18N.L("MONEY_AND_CONFESSION") : FL_I18N.L("ACCOUNT_MARKET_THERAPY"),
                t
                  ? e
                    ? FL_I18N.L("SERIAL_KILLER_THE_PRIEST_PRAYED_WITH_YOU")
                    : FL_I18N.L("SERIAL_KILLER_THE_PRIEST_TOLD_YOU_TO")
                  : e
                    ? FL_I18N.L("SERIAL_KILLER_YOUR_THERAPIST_HELPED_YOU_WORK")
                    : FL_I18N.L("SERIAL_KILLER_YOUR_THERAPIST_JUST_NODDED_AND"),
                null,
                !0,
              );
          },
        ],
      ],
    });
  }
  const z = (e) =>
      `<div class="rel">${FL_I18N.L("CRIME_AND_NOTORIETY")} <i><u style="width:${Math.max(e, 3)}%;background:${r}"></u></i></div>`,
    V = (e, t, o, a, n = DOTS, r = !1) =>
      `<div class="row${r ? " dis" : ""}" ${e}><img src="${t}"><div class="t"><b>${o}</b>${a.startsWith("<") ? a : `<span>${a}</span>`}</div>${r ? "" : n}</div>`;
  function U() {
    if (!t() || state.dead) return;
    if (state.prison) return E();
    const n = e();
    (N = U),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_SERIAL_KILLER_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        (N = null), openCrime();
      });
    const r = wo().length,
      i = "1800s" === state.era;
    sList.innerHTML =
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div><div class="row" data-sk="me"><canvas class="face" width="250" height="250"></canvas><div class="t"><b>${FL_I18N.L("SERIAL_KILLER_YOU", { NICK: n.nick })}</b>${z(n.notice)}</div>${DOTS}</div>` +
      V('data-sk="hunt"', o("magnifier"), FL_I18N.L("VAMPIRE_HUNT"), FL_I18N.L("SERIAL_KILLER_SEARCH_NEW_VICTIMS")) +
      V('data-sk="known"', a("1f465"), FL_I18N.L("SERIAL_KILLER_SOMEONE_YOU_KNOW"), FL_I18N.L("SERIAL_KILLER_STALK_FAMILY_FRIENDS_PARTNERS_OR")) +
      V(
        'data-sk="sig"',
        o("dagger"),
        FL_I18N.L("SERIAL_KILLER_SIGNATURE_STYLE"),
        null == n.sig ? FL_I18N.L("SERIAL_KILLER_CHOOSE_YOUR_SIGNATURE_KILLING_METHOD") : `${Y[n.sig][0]} (${Y[n.sig][1]})`,
      ) +
      V(
        'data-sk="giveup"',
        a("1f46e"),
        FL_I18N.L("KID_EVENTS_GIVE_UP"),
        i ? FL_I18N.L("SERIAL_KILLER_TURN_YOURSELF_IN_TO_THE") : FL_I18N.L("SERIAL_KILLER_GIVE_YOURSELF_IN_TO_POLICE"),
      ) +
      (i
        ? ""
        : V(
            'data-sk="organs"',
            a("1fac0"),
            FL_I18N.L("SERIAL_KILLER_SELL_ORGANS"),
            r
              ? FL_I18N.L("SERIAL_KILLER_ORGAN_READY_TO_SELL_ON", { R: r, VALUE: r > 1 ? "s" : "" })
              : FL_I18N.L("SERIAL_KILLER_PROFIT_OFF_YOUR_VICTIMS_ON"),
          )) +
      V(
        'data-sk="eat"',
        o("mouth"),
        FL_I18N.L("SERIAL_KILLER_CANNIBALISM"),
        r || n.body || (n.stored || []).length ? FL_I18N.L("SERIAL_KILLER_EAT_YOUR_VICTIMS") : FL_I18N.L("SERIAL_KILLER_KILL_SOMEONE_FIRST"),
      ) +
      V(
        'data-sk="identity"',
        o("earth"),
        FL_I18N.L("SERIAL_KILLER_CHANGE_IDENTITY"),
        i ? FL_I18N.L("SERIAL_KILLER_FLEE_ABROAD_BY_SHIP_UNDER") : FL_I18N.L("SERIAL_KILLER_ESCAPE_TO_A_RANDOM_COUNTRY"),
        CHEV,
      ) +
      V('data-sk="rename"', a("270d-fe0f"), FL_I18N.L("COUNTERFEIT_RENAME"), FL_I18N.L("SERIAL_KILLER_CHANGE_YOUR_KILLER_NICKNAME")) +
      V(
        'data-sk="trophy"',
        o("mummy"),
        FL_I18N.L("SERIAL_KILLER_TAXIDERMIES"),
        n.trophies.length
          ? FL_I18N.L("SERIAL_KILLER_VIEW_TAXIDERMIES_OF_YOUR_VICTIMS", { LENGTH: n.trophies.length })
          : FL_I18N.L("SERIAL_KILLER_VIEW_TAXIDERMIES_OF_YOUR_VICTIMS_2"),
        CHEV,
      ) +
      V(
        'data-sk="interview"',
        i ? a("270d-fe0f") : o("mic"),
        i ? FL_I18N.L("SERIAL_KILLER_LETTER_TO_THE_PRESS") : FL_I18N.L("SERIAL_KILLER_INTERVIEW"),
        m("interview")
          ? i
            ? FL_I18N.L("SERIAL_KILLER_YOU_ALREADY_WROTE_TO_THE")
            : FL_I18N.L("SERIAL_KILLER_YOU_ALREADY_GAVE_AN_INTERVIEW")
          : i
            ? FL_I18N.L("SERIAL_KILLER_SEND_THE_NEWSPAPERS_AN_ANONYMOUS")
            : FL_I18N.L("SERIAL_KILLER_ANONYMOUS_INTERVIEW_TO_BOOST_FAME"),
        CHEV,
        m("interview"),
      ) +
      V(
        'data-sk="sleep"',
        o("bed"),
        FL_I18N.L("WAR_EVENTS_SLEEP"),
        tt()
          ? FL_I18N.L("SERIAL_KILLER_SLEEP_THROUGH_THE_DAY_SO")
          : FL_I18N.L("SERIAL_KILLER_YOU_CAN_T_SLEEP_ANY"),
        DOTS,
        !tt(),
      ) +
      (n.body
        ? `<div class="sec">${FL_I18N.L("SPIRITS_AND_BODY")}</div>` +
          V(
            'data-sk="body"',
            o("coffin"),
            FL_I18N.L("SERIAL_KILLER_DISPOSE_OF_THE_BODY"),
            FL_I18N.L("SERIAL_KILLER_NEEDS_TO_DISAPPEAR_BEFORE_SOMEONE", { L: l(n.body) }),
            CHEV,
          )
        : "") +
      (Ke().length
        ? `<div class="sec">${FL_I18N.L("HOUSING_CARS_YOUR_HOME")}</div>` +
          V(
            'data-sk="home"',
            a("1f3e0"),
            FL_I18N.L("SERIAL_KILLER_HIDDEN_BODIES"),
            (1 === Ke().length ? FL_I18N.L("SERIAL_KILLER_A_BODY_IS") : FL_I18N.L("SERIAL_KILLER_BODIES_ARE", { LENGTH: Ke().length })) + FL_I18N.L("SERIAL_KILLER_HIDDEN_AT_HOME_3"),
            CHEV,
          )
        : "") +
      (n.targets.length
        ? `<div class="sec">${FL_I18N.L("SERIAL_KILLER_VICTIMS")}</div>` +
          n.targets
            .map(
              (e, t) =>
                `<div class="row" data-tg="${t}"><i class="skf" data-i="${t}"></i><div class="t"><b>${l(e)} <em>(Age ${d(e)})</em></b>${sBar(FL_I18N.L("SERIAL_KILLER_PLAN"), e.prep)}</div>${DOTS}</div>`,
            )
            .join("")
        : "");
    const s = sList.querySelector("canvas.face"),
      h = document.querySelector(".phone > .profile canvas.avatar");
    s && h && s.getContext("2d").drawImage(h, 0, 0),
      sList.querySelectorAll("i.skf").forEach((e) => {
        const t = n.targets[+e.dataset.i];
        e.replaceWith(npcFace(t.look, t.g, d(t), "happy", "face"));
      }),
      (sList.scrollTop = 0);
    const u = {
      me: J,
      hunt: _,
      known: Ut,
      sig: co,
      giveup: mo,
      organs: Yo,
      identity: Ao,
      rename: yo,
      trophy: Co,
      interview: Ho,
      body: $e,
      home: Je,
      sleep: at,
      eat: Fe,
    };
    sList.querySelectorAll("[data-sk]").forEach(
      (e) =>
        (e.onclick = () => {
          e.classList.contains("dis") || (play("choice"), u[e.dataset.sk]());
        }),
    ),
      sList.querySelectorAll("[data-tg]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), X(n.targets[+e.dataset.tg]);
          }),
      );
  }
  function J() {
    const t = e();
    y({
      iconSrc: o("skull"),
      title: FL_I18N.L("SERIAL_KILLER_YOU", { NICK: t.nick }),
      close: !0,
      lead: t.famous
        ? FL_I18N.L("SERIAL_KILLER_THE_MEDIA_CALLS_YOU_THE", { MEDIA: t.media })
        : FL_I18N.L("SERIAL_KILLER_THE_MEDIA_HASN_T_NOTICED", { VALUE: O - t.kills == 1 ? FL_I18N.L("SERIAL_KILLER_ONE_MORE_KILL") : FL_I18N.L("SERIAL_KILLER_MORE_KILLS", { CAP_FIRST: capFirst((NUM_WORDS[O - t.kills] || String(O - t.kills)).toLowerCase()) }) }),
      rows: [
        [FL_I18N.L("MAFIA_NICKNAME"), t.nick],
        [FL_I18N.L("SERIAL_KILLER_MEDIA_NAME"), t.media || FL_I18N.L("BANKING_AND_NONE_YET")],
        [FL_I18N.L("SERIAL_KILLER_SIGNATURE_STYLE_2"), null == t.sig ? FL_I18N.L("JOBS_NONE") : Y[t.sig][0]],
        [FL_I18N.L("SERIAL_KILLER_VICTIMS"), t.kills],
        [FL_I18N.L("SERIAL_KILLER_UNSOLVED_MURDERS"), t.unsolved],
        [FL_I18N.L("SERIAL_KILLER_BODIES_FOUND"), t.found],
        [FL_I18N.L("SERIAL_KILLER_TAXIDERMIES"), t.trophies.length],
        ...("1800s" === state.era ? [] : [[FL_I18N.L("SERIAL_KILLER_ORGANS_SOLD"), `${t.sold} (${usd(t.earned)})`]]),
        [FL_I18N.L("SERIAL_KILLER_ORGANS_EATEN"), t.eaten || 0],
        [FL_I18N.L("CRIME_AND_TIMES_ARRESTED"), t.arrests],
        [FL_I18N.L("SERIAL_KILLER_POLICE_SKETCH"), t.sketch ? FL_I18N.L("CRIME_AND_RELEASED") : FL_I18N.L("JOBS_NONE")],
        ["1800s" === state.era ? FL_I18N.L("SERIAL_KILLER_ON_WANTED_POSTERS") : FL_I18N.L("ARTTHEFT_FBI_MOST_WANTED"), t.fbi ? FL_I18N.L("WAR_AND_YES") : FL_I18N.L("WAR_AND_NO")],
        [FL_I18N.L("SERIAL_KILLER_KILLER_SINCE"), FL_I18N.L("SERIAL_KILLER_AGE", { SINCE: t.since })],
      ],
      bars: [
        [FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r],
        [FL_I18N.L("SETUP_AND_FAME"), t.fame, "#e8b500"],
      ],
    });
  }
  function _() {
    const t = e();
    return t.hunts && t.hunts.age === state.age && t.hunts.n >= 3
      ? notice(FL_I18N.L("COUNTERFEIT_LAY_LOW"), FL_I18N.L("SERIAL_KILLER_YOU_VE_ALREADY_GONE_HUNTING"), null, !0)
      : t.targets.length >= 5
        ? notice(
            FL_I18N.L("SERIAL_KILLER_TOO_MANY_VICTIMS"),
            FL_I18N.L("SERIAL_KILLER_YOU_RE_ALREADY_STALKING_5"),
            null,
            !0,
          )
        : void y({
            iconSrc: o("magnifier"),
            title: FL_I18N.L("SERIAL_KILLER_HUNTING_TIME"),
            surprise: !0,
            close: !0,
            lead: `${FL_I18N.L("SERIAL_KILLER_YOU_NEED_TO_FIND_A")}<br><br>${FL_I18N.L("SERIAL_KILLER_WHERE_WILL_YOU_LOOK_FOR")}`,
            choices: Object.entries(M()).map(([t, n]) => [
              n.t,
              () =>
                (function (t) {
                  const n = e(),
                    r = M()[t];
                  if ("job" === t && !state.job)
                    return notice(FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED"), FL_I18N.L("SERIAL_KILLER_YOU_DON_T_HAVE_A"), null, !0);
                  (n.hunts =
                    n.hunts && n.hunts.age === state.age
                      ? { age: state.age, n: n.hunts.n + 1 }
                      : { age: state.age, n: 1 }),
                    g(rint(...r.heat)),
                    w("hunt");
                  const i = Math.random();
                  if (i < r.find) {
                    const e = (function (e) {
                        const t = M()[e],
                          o = person(t.ages[0], t.ages[1]),
                          a =
                            "job" === e
                              ? state.job && state.job.t
                                ? FL_I18N.L("SERIAL_KILLER_COWORKER", { T: state.job.t })
                                : FL_I18N.L("WAR_AND_COWORKER")
                              : o.age >= 67 && chance(0.6)
                                ? FL_I18N.L("FAMILY_EVENTS_RETIRED")
                                : any(t.jobs);
                        return {
                          first: o.first,
                          last: o.last,
                          g: o.g,
                          off: o.age - state.age,
                          look: o.look,
                          job: a,
                          where: e,
                          cop: !!t.cop,
                          prep: 0,
                          trust: rint(0, 12),
                          evidence: rint(0, 8),
                          broke: !1,
                          planted: !1,
                          did: {},
                        };
                      })(t),
                      a = u(any(r.found), e);
                    return (
                      say(FL_I18N.L("SERIAL_KILLER_I_WENT_HUNTING_AND_FOUND", { TO_LOWER_CASE: r.t.toLowerCase(), L: l(e) })),
                      setTimeout(() => {
                        w("found"),
                          y({
                            person: c(e),
                            iconSrc: o("magnifier"),
                            title: FL_I18N.L("SERIAL_KILLER_POTENTIAL_VICTIM"),
                            surprise: !0,
                            lead: `${a}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                            rows: [
                              [FL_I18N.L("WAR_AND_NAME"), l(e)],
                              [FL_I18N.L("WAR_AND_GENDER_2"), "m" === e.g ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
                              [FL_I18N.L("GAME_HTML_AGE"), d(e)],
                              [FL_I18N.L("GAME_HTML_OCCUPATION"), e.job],
                            ],
                            choices: [
                              [
                                FL_I18N.L("SERIAL_KILLER_START_STALKING_THEM"),
                                () => {
                                  n.targets.push(e),
                                    say(FL_I18N.L("SERIAL_KILLER_I_STARTED_STALKING", { L: l(e) })),
                                    F(
                                      FL_I18N.L("SERIAL_KILLER_NEW_VICTIM"),
                                      `${FL_I18N.L("SERIAL_KILLER_YOU_VE_STARTED_STALKING", { L: l(e) })}<br><br>${FL_I18N.L("SERIAL_KILLER_LEARN_ROUTINE_BEFORE_YOU_MAKE", { HIS: s(e.g).his })}`,
                                    );
                                },
                              ],
                              [
                                FL_I18N.L("CARTEL_LET_THEM_GO"),
                                () => {
                                  say(FL_I18N.L("SERIAL_KILLER_I_DECIDED_TO_LET_GO", { L: l(e) })), P();
                                },
                              ],
                            ],
                          });
                      }, 250)
                    );
                  }
                  if (i < r.find + 0.22)
                    return (
                      say(FL_I18N.L("SERIAL_KILLER_I_WENT_HUNTING_BUT_COULDN", { TO_LOWER_CASE: r.t.toLowerCase() })),
                      F(FL_I18N.L("RELATIONSHIPS_AND_NO_LUCK"), any(r.empty))
                    );
                  !(function (t) {
                    e();
                    const n = state.stats.Smarts,
                      r = state.stats.Looks,
                      i = (e, t = FL_I18N.L("LIFE_AND_CLOSE_CALL"), o = -2) => {
                        g(o), say(e), F(t, e);
                      },
                      s = (e, t, o) => {
                        g(o), say(e), F(t, e);
                      },
                      d = {
                        club: {
                          t: FL_I18N.L("JOBS_BOUNCER"),
                          ico: a("1f378"),
                          lead: FL_I18N.L("SERIAL_KILLER_A_BOUNCER_NOTICED_YOU_STARING"),
                          choices: [
                            [
                              FL_I18N.L("SERIAL_KILLER_BUY_HIM_A_DRINK"),
                              () =>
                                chance(0.6)
                                  ? i(FL_I18N.L("SERIAL_KILLER_I_BOUGHT_THE_BOUNCER_A"))
                                  : s(
                                      FL_I18N.L("SERIAL_KILLER_THE_BOUNCER_REFUSED_MY_DRINK"),
                                      FL_I18N.L("DEATH_AND_KICKED_OUT"),
                                      rint(4, 8),
                                    ),
                            ],
                            [
                              FL_I18N.L("DEATH_AND_LEAVE_IMMEDIATELY"),
                              () => s(FL_I18N.L("SERIAL_KILLER_I_LEFT_THE_CLUB_BEFORE"), FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), 2),
                            ],
                            [
                              FL_I18N.L("SERIAL_KILLER_STARE_BACK"),
                              () => {
                                if (chance(0.35))
                                  return (
                                    (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                                    hurt(),
                                    s(
                                      FL_I18N.L("SERIAL_KILLER_I_STARED_DOWN_THE_BOUNCER"),
                                      FL_I18N.L("SERIAL_KILLER_THROWN_OUT"),
                                      rint(6, 10),
                                    )
                                  );
                                i(
                                  FL_I18N.L("SERIAL_KILLER_I_STARED_DOWN_THE_BOUNCER_2"),
                                  FL_I18N.L("SERIAL_KILLER_INTIMIDATING"),
                                  1,
                                );
                              },
                            ],
                          ],
                        },
                        streets: {
                          t: FL_I18N.L("SERIAL_KILLER_PATROL_CAR"),
                          ico: a("1f6a8"),
                          lead: FL_I18N.L("SERIAL_KILLER_A_PATROL_CAR_SLOWS_DOWN"),
                          choices: [
                            [
                              FL_I18N.L("SERIAL_KILLER_SAY_YOU_RE_OUT_FOR"),
                              () =>
                                chance(0.45 + n / 250)
                                  ? i(
                                      FL_I18N.L("SERIAL_KILLER_I_TOLD_THE_OFFICER_I"),
                                    )
                                  : s(
                                      FL_I18N.L("SERIAL_KILLER_THE_OFFICER_DIDN_T_BELIEVE"),
                                      FL_I18N.L("SERIAL_KILLER_NAME_TAKEN"),
                                      rint(6, 12),
                                    ),
                            ],
                            [
                              FL_I18N.L("SCHOOL_EVENTS_RUN"),
                              () => {
                                if (chance(0.25))
                                  return (
                                    say(FL_I18N.L("SERIAL_KILLER_I_RAN_FROM_A_PATROL")),
                                    notice(
                                      FL_I18N.L("MY_JOB_CAUGHT"),
                                      FL_I18N.L("SERIAL_KILLER_THE_OFFICER_CHASED_YOU_DOWN"),
                                      null,
                                      !0,
                                    ),
                                    busted("trespassing")
                                  );
                                s(
                                  FL_I18N.L("SERIAL_KILLER_I_RAN_FROM_A_PATROL_2"),
                                  FL_I18N.L("MARKET_HORSES_GOT_AWAY"),
                                  rint(8, 14),
                                );
                              },
                            ],
                            [
                              FL_I18N.L("SERIAL_KILLER_ASK_FOR_DIRECTIONS"),
                              () =>
                                i(
                                  FL_I18N.L("SERIAL_KILLER_I_ASKED_THE_OFFICER_FOR"),
                                  FL_I18N.L("SERIAL_KILLER_DIRECTIONS"),
                                  -1,
                                ),
                            ],
                          ],
                        },
                        job: {
                          t: FL_I18N.L("WAR_AND_COWORKER"),
                          ico: a("1f4bc"),
                          lead: FL_I18N.L("SERIAL_KILLER_A_COWORKER_CAUGHT_YOU_GOING"),
                          choices: [
                            [
                              FL_I18N.L("SERIAL_KILLER_SAY_YOU_WERE_LOOKING_FOR"),
                              () =>
                                chance(0.5 + n / 300)
                                  ? i(FL_I18N.L("SERIAL_KILLER_I_TOLD_MY_COWORKER_I"))
                                  : s(
                                      FL_I18N.L("SERIAL_KILLER_MY_COWORKER_DIDN_T_BUY"),
                                      FL_I18N.L("WAR_AND_REPORTED"),
                                      rint(6, 10),
                                    ),
                            ],
                            [
                              FL_I18N.L("SERIAL_KILLER_BRIBE_THEM_TO_STAY_QUIET"),
                              () => {
                                const e = 100 * rint(2, 8);
                                if (state.money < e)
                                  return s(
                                    FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_BRIBE_MY"),
                                    FL_I18N.L("CRIME_AND_BROKE"),
                                    rint(5, 9),
                                  );
                                (state.money -= e),
                                  chaChing(),
                                  i(FL_I18N.L("SERIAL_KILLER_I_PAID_MY_COWORKER_TO", { USD: usd(e) }), FL_I18N.L("HOUSING_CARS_PAID_OFF"), -3);
                              },
                            ],
                            [
                              FL_I18N.L("SERIAL_KILLER_FLIRT_YOUR_WAY_OUT_OF"),
                              () =>
                                chance(r / 140)
                                  ? i(FL_I18N.L("SERIAL_KILLER_I_FLIRTED_MY_WAY_OUT"), FL_I18N.L("CRIME_AND_SMOOTH"))
                                  : s(
                                      FL_I18N.L("SERIAL_KILLER_MY_COWORKER_WAS_CREEPED_OUT"),
                                      FL_I18N.L("SERIAL_KILLER_HR_COMPLAINT"),
                                      rint(5, 9),
                                    ),
                            ],
                          ],
                        },
                        police: {
                          t: FL_I18N.L("MY_JOB_DESK_SERGEANT"),
                          ico: o("detective"),
                          lead: FL_I18N.L("SERIAL_KILLER_THE_DESK_SERGEANT_LOOKS_UP"),
                          choices: [
                            [
                              FL_I18N.L("SERIAL_KILLER_REPORT_A_LOST_WALLET"),
                              () =>
                                i(
                                  FL_I18N.L("SERIAL_KILLER_I_TOLD_THE_DESK_SERGEANT"),
                                  FL_I18N.L("SERIAL_KILLER_PAPERWORK"),
                                  -2,
                                ),
                            ],
                            [
                              FL_I18N.L("SERIAL_KILLER_ASK_ABOUT_THE_SERIAL_KILLER"),
                              () => {
                                W(2),
                                  chance(0.5)
                                    ? s(
                                        FL_I18N.L("SERIAL_KILLER_I_ASKED_THE_DESK_SERGEANT"),
                                        FL_I18N.L("SERIAL_KILLER_TOO_CURIOUS"),
                                        rint(8, 15),
                                      )
                                    : i(
                                        FL_I18N.L("SERIAL_KILLER_I_ASKED_ABOUT_THE_SERIAL"),
                                        FL_I18N.L("SERIAL_KILLER_NO_LEADS"),
                                        -1,
                                      );
                              },
                            ],
                            [
                              FL_I18N.L("MILEV_GREENBERETS_WALK_OUT"),
                              () => s(FL_I18N.L("SERIAL_KILLER_I_TURNED_AROUND_AND_WALKED"), FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), 3),
                            ],
                          ],
                        },
                      }[t];
                    say(FL_I18N.L("SERIAL_KILLER_I_WENT_HUNTING_AND_RAN", { TO_LOWER_CASE: M()[t].t.toLowerCase() })),
                      setTimeout(
                        () =>
                          y({
                            iconSrc: d.ico,
                            title: d.t,
                            surprise: !0,
                            lead: `${d.lead}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                            choices: d.choices,
                          }),
                        250,
                      );
                  })(t);
                })(t),
            ]),
          });
  }
  const Q = (e) =>
    `<div class="rel">${FL_I18N.L("CRIME_AND_SUSPICION")} <i><u style="width:${Math.max(e.sus || 0, 2)}%;background:${n}"></u></i></div>`;
  function X(t) {
    const r = e();
    if (!r.targets.includes(t)) return U();
    (N = () => X(t)),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_VICTIMS_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => U()),
      (sList.innerHTML =
        `<div class="row" data-vi="info" style="height:auto;min-height:76px;padding-top:8px;padding-bottom:8px"><i class="skf"></i><div class="t"><b>${l(t)} <em>(Age ${d(t)})</em></b>${t.knows ? `<span style="color:${n};font-weight:800">${FL_I18N.L("SERIAL_KILLER_KNOWS_IT_S_YOU")}</span>` : ""}${sBar(FL_I18N.L("SERIAL_KILLER_PLAN"), t.prep)}${sBar(FL_I18N.L("FIRST_DATE_TRUST"), t.trust)}${Q(t)}</div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
        j
          .map(([e, o, a, n]) => {
            if ("exec" === e) {
              const r = ye(t);
              return V(
                `data-va="${e}"`,
                o,
                a,
                r || (ge(t).length > 1 ? FL_I18N.L("SERIAL_KILLER_YOU_HAVE_A_PLAN_PICK") : n),
                DOTS,
                !!r,
              );
            }
            const r = t.did[e] === state.age;
            return V(`data-va="${e}"`, o, a, r ? FL_I18N.L("SERIAL_KILLER_ALREADY_DONE_THIS_YEAR") : n, DOTS, r);
          })
          .join("") +
        V('data-va="free"', a("1f6aa"), FL_I18N.L("SERIAL_KILLER_LET_THEM_GO"), FL_I18N.L("SERIAL_KILLER_STOP_STALKING_THEM"))),
      sList
        .querySelector("i.skf")
        .replaceWith(
          npcFace(t.look, t.g, d(t), (t.sus || 0) >= 50 ? "angry" : t.trust < 25 ? "sad" : "happy", "face"),
        ),
      (sList.scrollTop = 0),
      (sList.querySelector("[data-vi]").onclick = () => {
        play("choice"),
          (function (e) {
            y({
              person: c(e),
              iconSrc: o("magnifier"),
              title: l(e),
              close: !0,
              rows: [
                [FL_I18N.L("GAME_HTML_AGE"), d(e)],
                [FL_I18N.L("WAR_AND_GENDER_2"), "m" === e.g ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
                [FL_I18N.L("GAME_HTML_OCCUPATION"), e.job],
                [FL_I18N.L("MINING_AND_FOUND"), e.known ? FL_I18N.L("ACCOUNT_MARKET_YOUR", { TO_LOWER_CASE: e.known.title.toLowerCase() }) : M()[e.where].t],
                [FL_I18N.L("SERIAL_KILLER_ROUTINE_LEARNED"), et(e) ? FL_I18N.L("WAR_AND_YES") : FL_I18N.L("WAR_AND_NO")],
                [FL_I18N.L("SERIAL_KILLER_BEEN_INSIDE_THEIR_HOME"), e.broke ? FL_I18N.L("WAR_AND_YES") : FL_I18N.L("WAR_AND_NO")],
                [FL_I18N.L("SERIAL_KILLER_FALSE_CLUES_PLANTED"), e.planted ? FL_I18N.L("WAR_AND_YES") : FL_I18N.L("WAR_AND_NO")],
                [
                  FL_I18N.L("SERIAL_KILLER_WHAT_YOU_KNOW"),
                  re(e).length
                    ? re(e)
                        .map((t) => u(t.short, e))
                        .join("<br>")
                    : FL_I18N.L("SERIAL_KILLER_NOTHING_YET_BREAK_IN_AND"),
                ],
              ],
              bars: [
                [FL_I18N.L("SERIAL_KILLER_PLAN"), e.prep],
                [FL_I18N.L("FIRST_DATE_TRUST"), e.trust],
                [FL_I18N.L("INVEST_INTEL"), ie(e)],
                [FL_I18N.L("CRIME_AND_SUSPICION"), e.sus || 0, n],
                [FL_I18N.L("SERIAL_KILLER_EVIDENCE_LEFT"), e.evidence, n],
              ],
            });
          })(t);
      });
    const h = {
      exec: () => pe(t),
      invest: () =>
        (function (t) {
          e();
          const o = state.stats.Smarts / 100;
          ee(t, "invest", FL_I18N.L("MILEV_GENERAL_INVESTIGATE"), [
            [
              0.55 + 0.15 * o,
              () => {
                const e = rint(18, 32);
                (t.prep = i(t.prep + e)), g(1), v(t, rint(6, 12));
                const o = u(
                  any([
                    "You followed {n} for a week and learned {his} entire routine.",
                    "You found out {n} lives alone and goes to bed early every night.",
                    "You learned exactly which nights {n} walks home alone.",
                    "You went through {n}'s social media and found out where {he} goes every weekend.",
                    "You figured out that {n} always takes the same shortcut home.",
                    "You learned that {n}'s roommate works night shifts.",
                  ]),
                  t,
                );
                say(o.replace(/^You/, "I").replace(/ you /g, " I ")), F(FL_I18N.L("MILEV_RANGERS_INVESTIGATION"), o, k(45 + 1.6 * e));
              },
            ],
            [
              0.2,
              () => {
                (t.prep = i(t.prep + 5)), v(t, 4);
                const e = u(
                  any([
                    "You followed {n} around for days, but didn't learn much.",
                    "{n} stayed home all week. You learned nothing.",
                  ]),
                  t,
                );
                say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_LEARN_S", { L: l(t) })),
                  F(FL_I18N.L("MILEV_RANGERS_INVESTIGATION"), e, k(rint(15, 30)));
              },
            ],
            [
              1,
              () => {
                (t.trust = i(t.trust - rint(10, 20))),
                  (t.evidence = i(t.evidence + rint(8, 15))),
                  g(rint(5, 10)),
                  v(t, rint(15, 25));
                const e = u(
                  any([
                    "{n} noticed you following {him} and took a photo of you!",
                    "{n}'s neighbor asked why you keep parking outside {his} house.",
                    "{n} turned around and asked why you keep showing up everywhere {he} goes.",
                  ]),
                  t,
                );
                say(FL_I18N.L("SERIAL_KILLER_NOTICED_ME_STALKING", { L: l(t), HIM: s(t.g).him })), F(FL_I18N.L("SERIAL_KILLER_SPOTTED"), e, k(rint(0, 10)));
              },
            ],
          ]);
        })(t),
      manip: () =>
        (function (e) {
          if (e.knows)
            return notice(
              FL_I18N.L("SERIAL_KILLER_MANIPULATE"),
              u(
                any([
                  "{n} knows exactly what you tried to do. {He} won't let you anywhere near {him}.",
                  "{n} crossed the street the second {he} saw you coming.",
                  "{n} blocked your number, your email and every one of your accounts.",
                ]),
                e,
              ),
              null,
              !0,
            );
          if (e.known)
            return (function (e) {
              const t = eo[to(e)] || eo.relative,
                o = (e.usedKnown ||= []);
              let n = t.filter((e) => !o.includes(e[0]));
              n.length < 3 && ((e.usedKnown = []), (n = t));
              const r = n
                  .slice()
                  .sort(() => Math.random() - 0.5)
                  .slice(0, 3),
                s = re(e)
                  .filter((t) => !(e.usedIntel || []).includes(t.id))
                  .slice(0, 1);
              y({
                person: c(e),
                iconSrc: a("1f3ad"),
                title: FL_I18N.L("SERIAL_KILLER_MANIPULATE"),
                surprise: !0,
                close: !0,
                lead: u(
                  `You know {n} better than almost anyone. Your ${e.known.title.toLowerCase()} would never see it coming.<br><br>${FL_I18N.L("SERIAL_KILLER_HOW_WILL_YOU_GET_CLOSER")}`,
                  e,
                ),
                bars: [[FL_I18N.L("SERIAL_KILLER_THEIR_TRUST_IN_YOU"), e.trust]],
                choices: [
                  ...r.map((t) => [
                    u(t[0], e),
                    () =>
                      (function (e, [t, o, a]) {
                        (e.usedKnown ||= []).push(t);
                        const n = Math.min(0.9, 0.7 + 0.002 * e.trust);
                        ee(e, "manip", FL_I18N.L("SERIAL_KILLER_MANIPULATE"), [
                          [
                            n,
                            () => {
                              const t = rint(15, 28);
                              (e.trust = i(e.trust + t)),
                                (e.prep = i(e.prep + rint(6, 12))),
                                v(e, -rint(6, 12)),
                                say(FL_I18N.L("SERIAL_KILLER_I_GOT_CLOSER_TO_MY", { TO_LOWER_CASE: e.known.title.toLowerCase(), L: l(e) })),
                                F(FL_I18N.L("SERIAL_KILLER_CLOSER"), u(o, e), k(60 + t));
                            },
                          ],
                          [
                            0.85 * (1 - n),
                            () => {
                              (e.trust = i(e.trust + rint(2, 6))),
                                v(e, rint(1, 4)),
                                say(FL_I18N.L("SERIAL_KILLER_IT_WAS_A_LITTLE_WEIRD", { L: l(e) })),
                                F(
                                  FL_I18N.L("SERIAL_KILLER_A_LITTLE_WEIRD"),
                                  `${u(a, e)}<br><br>${u("{He} knows you. {He} let it slide.", e)}`,
                                  k(rint(35, 50)),
                                );
                            },
                          ],
                          [
                            1,
                            () => {
                              (e.trust = i(e.trust - rint(4, 8))),
                                v(e, rint(10, 16)),
                                say(
                                  FL_I18N.L("SERIAL_KILLER_MY_THOUGHT_I_WAS_ACTING", { TO_LOWER_CASE: e.known.title.toLowerCase(), L: l(e) }),
                                ),
                                F(
                                  FL_I18N.L("SERIAL_KILLER_ACTING_STRANGE"),
                                  u(
                                    any([
                                      "{n} said you've been acting really strange lately and asked if you're okay.",
                                      '{n} told someone else in the family you\'ve been "off" lately.',
                                    ]),
                                    e,
                                  ),
                                  k(rint(5, 15)),
                                );
                            },
                          ],
                        ]);
                      })(e, t),
                  ]),
                  ...s.map((t) => [u(t.opt, e), () => se(e, t)]),
                  [FL_I18N.L("SERIAL_KILLER_JUST_BE_CHARMING"), () => de(e)],
                ],
              });
            })(e);
          const t = re(e).filter((t) => !(e.usedIntel || []).includes(t.id));
          if (!t.length) return de(e);
          y({
            person: c(e),
            iconSrc: a("1f3ad"),
            title: FL_I18N.L("SERIAL_KILLER_MANIPULATE"),
            surprise: !0,
            close: !0,
            lead: `${FL_I18N.L("SERIAL_KILLER_YOU_KNOW_A_FEW_THINGS", { FIRST: e.first, HE: s(e.g).he })}<br><br>${FL_I18N.L("SERIAL_KILLER_HOW_WILL_YOU_GET_CLOSE", { HIM: s(e.g).him })}`,
            choices: [
              ...t.slice(0, 4).map((t) => [u(t.opt, e), () => se(e, t)]),
              [FL_I18N.L("SERIAL_KILLER_JUST_BE_CHARMING"), () => de(e)],
            ],
          });
        })(t),
      cover: () =>
        (function (e) {
          ee(e, "cover", FL_I18N.L("SERIAL_KILLER_COVER_TRACKS"), [
            [
              0.65 + state.stats.Smarts / 400,
              () => {
                const t = rint(15, 30),
                  o = rint(4, 9);
                (e.evidence = i(e.evidence - t)), g(-o);
                const a = u(
                  any([
                    "You wiped your fingerprints off everything you've touched near {n}.",
                    "You deleted every message you ever sent {n}.",
                    "You burned the clothes you wore while following {n}.",
                    "You swapped your car's license plates and changed your route past {n}'s house.",
                  ]),
                  e,
                );
                say(FL_I18N.L("SERIAL_KILLER_I_COVERED_MY_TRACKS_AROUND", { L: l(e) })), F(FL_I18N.L("SERIAL_KILLER_TRACKS_COVERED"), a, k(55 + t));
              },
            ],
            [
              0.2,
              () => {
                (e.evidence = i(e.evidence - 5)),
                  say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_COVER_MY")),
                  F(
                    FL_I18N.L("SERIAL_KILLER_NOT_SURE"),
                    FL_I18N.L("SERIAL_KILLER_YOU_TRIED_TO_CLEAN_UP"),
                    k(rint(25, 40)),
                  );
              },
            ],
            [
              1,
              () => {
                g(rint(5, 10)),
                  v(e, rint(5, 10)),
                  say(FL_I18N.L("SERIAL_KILLER_A_NEIGHBOR_SAW_ME_CARRYING")),
                  F(
                    FL_I18N.L("SERIAL_KILLER_SEEN"),
                    FL_I18N.L("SERIAL_KILLER_A_NEIGHBOR_WATCHED_YOU_CARRY"),
                    k(rint(5, 15)),
                  );
              },
            ],
          ]);
        })(t),
      break: () =>
        (function (t) {
          const o = s(t.g);
          Z(t, "break"), (t.acts = (t.acts || 0) + 1);
          const r = ae
              .slice()
              .sort(() => Math.random() - 0.5)
              .slice(0, rint(3, 5))
              .map(([e, t, o]) => ({ type: e, name: t, src: o })),
            h = {
              occ: t.first,
              home: FL_I18N.L("SERIAL_KILLER_S_HOME", { FIRST: t.first }),
              w: 0.5,
              tier: 1,
              owner: chance((t.sus || 0) >= 40 ? 0.7 : 0.4),
              g: t.g,
              age: d(t),
              look: t.look,
              dogs: t.secure ? 2 : chance(0.45) ? 1 : 0,
              maze: rint(0, BURGLARY_MAZES.length - 1),
              wall: rint(0, 2),
              poodle: chance(0.4),
              flip: chance(0.5),
              rot: chance(0.5),
              cops: 1e9,
              cops2: 1,
            };
          (N = null),
            say(FL_I18N.L("SERIAL_KILLER_I_BROKE_INTO_S_HOME", { L: l(t) })),
            w("breakin"),
            setTimeout(
              () =>
                burglaryGame(h, null, {
                  tag: FL_I18N.L("SERIAL_KILLER_SERIAL_KILLER"),
                  icon: a("1f512"),
                  title: FL_I18N.L("SERIAL_KILLER_BREAK_IN"),
                  gotLabel: FL_I18N.L("SERIAL_KILLER_EVIDENCE_FOUND"),
                  lead: FL_I18N.L("SERIAL_KILLER_SEARCH_S_HOME_FOR_ANYTHING", { FIRST: t.first, HIM: o.him, VALUE: h.owner ? `<br><br>${o.He} might be home.` : "" }),
                  items: r,
                  pickup: () => crimeSnd("BookPageFlip"),
                  done: (o, r, d) =>
                    (function (t, o, r, d) {
                      const h = s(t.g),
                        m = e();
                      if (r && !mods.neverCaught)
                        return "dog" === r.type
                          ? ((state.stats.Health = clamp(state.stats.Health - rint(5, 15))),
                            renderStats(),
                            v(t, 10),
                            (t.evidence = i(t.evidence + 10)),
                            say(FL_I18N.L("SERIAL_KILLER_S_DOG_CAUGHT_ME_AND", { L: l(t) })),
                            notice(
                              FL_I18N.L("SERIAL_KILLER_DOG"),
                              u(
                                any([
                                  "{n}'s dog bit your leg! You dropped everything and limped out the back door.",
                                  "{n}'s dog tackled you in the hallway. You dropped everything you found and ran.",
                                ]),
                                t,
                              ),
                              () => le(t),
                              !0,
                              k(rint(0, 10)),
                            ))
                          : "cop" === r.type
                            ? (v(t, 20),
                              say(FL_I18N.L("SERIAL_KILLER_THE_POLICE_CAUGHT_ME_INSIDE", { L: l(t) })),
                              notice(
                                FL_I18N.L("CRIME_AND_BUSTED"),
                                u(
                                  "The dog's barking brought the police, and they caught you inside {n}'s home!",
                                  t,
                                ),
                                null,
                                !0,
                              ),
                              busted("burglary"))
                            : (v(t, 30),
                              (t.trust = i(t.trust - 25)),
                              (t.evidence = i(t.evidence + 20)),
                              w("detective"),
                              say(FL_I18N.L("SERIAL_KILLER_CAUGHT_ME_INSIDE_HOME", { L: l(t), HIS: h.his })),
                              y({
                                person: c(t, "angry"),
                                iconSrc: a("1f512"),
                                title: FL_I18N.L("SERIAL_KILLER_CAUGHT_INSIDE"),
                                surprise: !0,
                                lead: `${u(any(["{n} walked into the room and found you standing next to {his} bed!", '{n} flipped on the lights and screamed. "WHAT ARE YOU DOING IN MY HOUSE?!"', '{n} caught you halfway out the window. "I know your face!"', '{n} grabbed a lamp and backed against the wall. "Get out! I\'m calling the police!"']), t)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                                choices: [
                                  [
                                    FL_I18N.L("SERIAL_KILLER_KILL_THEM_RIGHT_HERE"),
                                    () => {
                                      (t.broke = !0), pe(t, !0);
                                    },
                                  ],
                                  [
                                    FL_I18N.L("KID_SOCIAL_RUN_FOR_IT"),
                                    () => (
                                      g(rint(8, 14)),
                                      !mods.neverCaught && chance(0.3)
                                        ? (say(
                                            FL_I18N.L("SERIAL_KILLER_CALLED_THE_POLICE_AND_THEY", { L: l(t), HIS: h.his }),
                                          ),
                                          notice(
                                            FL_I18N.L("CRIME_AND_BUSTED"),
                                            FL_I18N.L("SERIAL_KILLER_THE_POLICE_CAUGHT_YOU_A"),
                                            null,
                                            !0,
                                          ),
                                          busted("burglary"))
                                        : chance(0.5)
                                          ? (m.targets.splice(m.targets.indexOf(t), 1),
                                            say(FL_I18N.L("SERIAL_KILLER_GOT_A_RESTRAINING_ORDER_AGAINST", { L: l(t) })),
                                            notice(
                                              FL_I18N.L("SERIAL_KILLER_RESTRAINING_ORDER"),
                                              u(
                                                "{n} reported the break-in and got a restraining order against you.",
                                                t,
                                              ),
                                              () => U(),
                                              !0,
                                            ))
                                          : (say(FL_I18N.L("SERIAL_KILLER_I_RAN_FROM_S_HOUSE", { L: l(t) })),
                                            void notice(
                                              FL_I18N.L("MARKET_HORSES_GOT_AWAY"),
                                              FL_I18N.L("SERIAL_KILLER_YOU_SPRINTED_OUT_THE_DOOR"),
                                              () => le(t),
                                              !0,
                                              b(FL_I18N.L("CRIME_AND_SUSPICION"), t.sus, n),
                                            ))
                                    ),
                                  ],
                                  [
                                    FL_I18N.L("LIFE_AND_MAKE_UP_AN_EXCUSE"),
                                    () => {
                                      if (chance(0.3 + state.stats.Smarts / 300))
                                        return (
                                          v(t, -15),
                                          say(FL_I18N.L("SERIAL_KILLER_I_CONVINCED_I_HAD_THE", { L: l(t) })),
                                          notice(
                                            FL_I18N.L("SERIAL_KILLER_WRONG_HOUSE"),
                                            u(
                                              any([
                                                "You said you were the locksmith the landlord sent. {n} apologized for screaming.",
                                                "You swore you thought it was your friend's house. {n} let you leave, shaken.",
                                              ]),
                                              t,
                                            ),
                                            () => le(t),
                                            !0,
                                            b(FL_I18N.L("CRIME_AND_SUSPICION"), t.sus, n),
                                          )
                                        );
                                      v(t, 15),
                                        g(rint(5, 10)),
                                        say(FL_I18N.L("SERIAL_KILLER_DIDN_T_BELIEVE_MY_EXCUSE", { L: l(t) })),
                                        notice(
                                          FL_I18N.L("MAFIA_NOT_BUYING_IT"),
                                          u(
                                            "{n} didn't believe a word of it and chased you out with the lamp.",
                                            t,
                                          ),
                                          () => le(t),
                                          !0,
                                          b(FL_I18N.L("CRIME_AND_SUSPICION"), t.sus, n),
                                        );
                                    },
                                  ],
                                ],
                              }));
                      if (((t.broke = !0), !d.length))
                        return (
                          (t.prep = i(t.prep + 4)),
                          say(FL_I18N.L("SERIAL_KILLER_I_BROKE_INTO_S_HOME_2", { L: l(t) })),
                          notice(
                            FL_I18N.L("SERIAL_KILLER_BREAK_IN"),
                            u("You got in and out of {n}'s home, but didn't find anything useful.", t),
                            () => le(t),
                            !0,
                            k(rint(10, 20)),
                          )
                        );
                      let f = 0;
                      const p = (e) => {
                        if (e >= d.length)
                          return (
                            say(
                              f
                                ? FL_I18N.L("SERIAL_KILLER_I_LEARNED_ABOUT_FROM_WHAT", { VALUE: 1 === f ? "something" : "a lot", L: l(t), HIS: h.his })
                                : FL_I18N.L("SERIAL_KILLER_I_DIDN_T_LEARN_ANYTHING", { L: l(t) }),
                            ),
                            notice(
                              FL_I18N.L("SERIAL_KILLER_BREAK_IN"),
                              u(
                                f
                                  ? f >= 3
                                    ? "You know {n} better than {his} own family does now."
                                    : "You learned a lot about {n}."
                                  : "Nothing you found told you anything new about {n}.",
                                t,
                              ),
                              () => le(t),
                              !0,
                              k(f ? 35 + 20 * f : 15) + b(FL_I18N.L("INVEST_INTEL"), ie(t)),
                            )
                          );
                        const o = d[e],
                          a = any(te.filter((e) => e.type === o.type && !(t.intel || []).includes(e.id)));
                        a
                          ? ((t.intel ||= []).push(a.id), f++, (t.prep = i(t.prep + rint(10, 15))))
                          : (t.prep = i(t.prep + 3)),
                          y({
                            iconSrc: o.src,
                            title: o.name,
                            ok: () => p(e + 1),
                            lead: `${u(any(ne[o.type]), t)}<br><br>${a ? u(a.found, t) : FL_I18N.L("SERIAL_KILLER_THERE_WAS_NOTHING_ON_IT")}`,
                            rows: a ? [[FL_I18N.L("SERIAL_KILLER_YOU_LEARNED"), u(a.short, t)]] : [],
                          });
                      };
                      p(0);
                    })(t, 0, o, r),
                }),
              250,
            );
        })(t),
      plant: () =>
        (function (t) {
          e();
          ee(t, "plant", FL_I18N.L("SERIAL_KILLER_PLANT_EVIDENCE"), [
            [
              0.6 + state.stats.Smarts / 500,
              () => {
                const e = rint(8, 16);
                (t.planted = !0), (t.evidence = i(t.evidence - 10)), g(-e), v(t, rint(2, 6));
                const o = u(
                  any([
                    "You planted evidence that points straight at {n}'s ex.",
                    FL_I18N.L("SERIAL_KILLER_YOU_LEFT_A_STRANGER_S"),
                    FL_I18N.L("SERIAL_KILLER_YOU_FRAMED_A_LOCAL_DRIFTER"),
                    "You planted a fake diary full of threats in {n}'s neighbor's trash.",
                  ]),
                  t,
                );
                say(FL_I18N.L("SERIAL_KILLER_I_PLANTED_FALSE_EVIDENCE_TO")),
                  F(FL_I18N.L("SERIAL_KILLER_EVIDENCE_PLANTED"), o, k(55 + 2.5 * e));
              },
            ],
            [
              1,
              () => {
                const e = rint(8, 14);
                (t.evidence = i(t.evidence + 15)), g(e), v(t, 10);
                const o = any([
                  FL_I18N.L("SERIAL_KILLER_THE_EVIDENCE_YOU_PLANTED_HAD"),
                  FL_I18N.L("SERIAL_KILLER_A_SECURITY_CAMERA_CAUGHT_YOU"),
                  FL_I18N.L("SERIAL_KILLER_THE_PERSON_YOU_TRIED_TO"),
                ]);
                say(FL_I18N.L("SERIAL_KILLER_MY_ATTEMPT_TO_PLANT_EVIDENCE")), F(FL_I18N.L("WAR_AND_BACKFIRED"), o, k(rint(0, 12)));
              },
            ],
          ]);
        })(t),
      free: () => {
        r.targets.splice(r.targets.indexOf(t), 1),
          say(FL_I18N.L("SERIAL_KILLER_I_STOPPED_STALKING", { L: l(t) })),
          notice(FL_I18N.L("ACCOUNT_MARKET_FREE"), FL_I18N.L("SERIAL_KILLER_YOU_DECIDED_TO_LEAVE_ALONE", { L: l(t) }), null, !0),
          U();
      },
    };
    sList.querySelectorAll("[data-va]").forEach(
      (e) =>
        (e.onclick = () => {
          e.classList.contains("dis") || (play("choice"), h[e.dataset.va]());
        }),
    );
  }
  const Z = (e, t) => {
    e.did[t] = state.age;
  };
  function ee(e, t, o, a) {
    if (
      (Z(e, t),
      (e.acts = (e.acts || 0) + 1),
      (function (e) {
        const t = (e.sus || 0) / 220 + 0.07 * Math.max(0, (e.acts || 0) - 3) - e.trust / 500;
        return chance(Math.max(0, Math.min(0.85, t)));
      })(e))
    )
      return (function (e) {
        (N = null),
          screen.classList.remove("open"),
          say(FL_I18N.L("SERIAL_KILLER_CAUGHT_ON_THAT_I_WAS", { L: l(e), HIM: s(e.g).him })),
          setTimeout(() => ce(e), 350);
      })(e);
    const n = Math.random();
    let r = 0;
    for (const [e, t] of a) if (((r += e), n < r)) return t();
    return a[a.length - 1][1]();
  }
  const te = (window.SK_CLUES || []).map(([e, t, o, a, n, r, i, s]) => ({
      id: e,
      type: t,
      short: o,
      found: a,
      opt: n,
      win: r,
      fail: i,
      opp: s,
    })),
    oe = window.SK_OPPS || {},
    ae = [
      ["photo", FL_I18N.L("SERIAL_KILLER_PHOTOS"), a("1f5bc-fe0f")],
      ["phone", FL_I18N.L("SPEND_EVENTS_PHONE"), a("1f4f1")],
      ["pc", FL_I18N.L("SERIAL_KILLER_COMPUTER"), "crime/burglary/imac.png"],
      ["pc", FL_I18N.L("SERIAL_KILLER_LAPTOP"), "crime/burglary/laptop.png"],
      ["diary", FL_I18N.L("MONEY_AND_DIARY"), a("1f4d4")],
      ["calendar", FL_I18N.L("SERIAL_KILLER_CALENDAR"), a("1f4c5")],
      ["mail", FL_I18N.L("SERIAL_KILLER_LETTERS"), a("1f48c")],
      ["pills", FL_I18N.L("SERIAL_KILLER_PILL_BOTTLE"), a("1f48a")],
    ],
    ne = {
      photo: [
        "You flipped through the framed photos around {n}'s living room.",
        "You looked through a shoebox of old photos under {n}'s bed.",
        "You studied every photo stuck to {n}'s fridge.",
      ],
      phone: [
        "You found {n}'s old phone in a drawer and guessed the passcode on the first try: 1234.",
        "{n} left a tablet charging on the counter. It wasn't locked.",
        "{n}'s spare phone was synced to everything. You scrolled for ages.",
      ],
      pc: [
        "You logged into {n}'s computer. {He} never set a password.",
        FL_I18N.L("SERIAL_KILLER_THE_COMPUTER_WAS_ASLEEP_NOT"),
        "{n}'s password was on a sticky note under the keyboard.",
      ],
      diary: [
        "You found {n}'s diary hidden under the mattress.",
        "A diary with a broken lock was sitting on {n}'s nightstand.",
        "You found {n}'s journal tucked behind some books.",
      ],
      calendar: [
        "You flipped through {n}'s calendar.",
        "You took photos of every page of {n}'s calendar.",
        "You read every note on {n}'s calendar.",
      ],
      mail: [
        "You went through the pile of mail on {n}'s kitchen table.",
        "You found a stack of letters in {n}'s desk drawer.",
        "You dug through the envelopes in {n}'s recycling bin.",
      ],
      pills: [
        "You read the labels on {n}'s pill bottles.",
        "You went through every bottle in {n}'s medicine cabinet.",
        "You found a pill bottle in {n}'s bag.",
      ],
    },
    re = (e) => te.filter((t) => (e.intel || []).includes(t.id)),
    ie = (e) => Math.min(100, 14 * (e.intel || []).length);
  function se(e, t) {
    const o = () => {
        (e.usedIntel ||= []).push(t.id);
      },
      a = Math.min(0.92, 0.6 + 0.002 * e.trust + 0.0015 * state.stats.Smarts);
    ee(e, "manip", 0, [
      [
        a,
        () => {
          o(), (e.won ||= []).push(t.id);
          const a = rint(28, 42);
          (e.trust = i(e.trust + a)),
            (e.prep = i(e.prep + rint(8, 14))),
            v(e, -rint(8, 14)),
            say(FL_I18N.L("SERIAL_KILLER_I_USED_WHAT_I_LEARNED", { L: l(e), HIS: s(e.g).his })),
            F(
              FL_I18N.L("SERIAL_KILLER_TRUST_GAINED"),
              u(t.win, e) +
                (t.opp && oe[t.opp]
                  ? `<br><br>${u("This gives you a perfect chance to get {n} alone.", e)}`
                  : ""),
              k(60 + a),
            );
        },
      ],
      [
        0.6 * (1 - a),
        () => {
          o(),
            (e.trust = i(e.trust + 4)),
            v(e, 5),
            say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_USE_WHAT", { L: l(e) })),
            F(FL_I18N.L("SERIAL_KILLER_DIDN_T_LAND"), u(t.fail, e), k(rint(15, 30)));
        },
      ],
      [
        1,
        () => {
          v(e, rint(20, 30)),
            (e.trust = i(e.trust - rint(10, 18))),
            g(rint(3, 6)),
            say(FL_I18N.L("SERIAL_KILLER_I_LET_SLIP_SOMETHING_ABOUT", { L: l(e) })),
            F(
              FL_I18N.L("SERIAL_KILLER_TOO_MUCH"),
              u(
                any([
                  '{n} went pale. "I never told you that. How do you know that?"',
                  '{n} stopped smiling. "Wait. Have you been in my house?"',
                ]),
                e,
              ),
              k(rint(0, 8)),
            );
        },
      ],
    ]);
  }
  function de(e) {
    const t = state.stats.Looks / 100,
      o = state.stats.Smarts / 100;
    ee(e, "manip", 0, [
      [
        0.4 + 0.15 * t + 0.1 * o,
        () => {
          const t = rint(20, 38);
          (e.trust = i(e.trust + t)), (e.prep = i(e.prep + rint(5, 12))), v(e, -rint(3, 8));
          const o = u(
            any([
              "You befriended {n} at {his} favorite coffee shop. {He} trusts you completely.",
              "You and {n} have been texting every day. {He} thinks you're a great friend.",
              "You helped {n} carry {his} groceries, and now {he} invites you over all the time.",
              "You told {n} a sad story about your childhood. {He} feels a real connection with you.",
              "You took {n} out on a date. {He} had the time of {his} life.",
            ]),
            e,
          );
          say(FL_I18N.L("SERIAL_KILLER_I_GAINED_S_TRUST", { L: l(e) })), F(FL_I18N.L("SERIAL_KILLER_TRUST_GAINED"), o, k(40 + 1.5 * t));
        },
      ],
      [
        0.2,
        () => {
          (e.trust = i(e.trust + 4)),
            v(e, 5),
            say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_GET_CLOSE", { L: l(e), HE: s(e.g).he, HIS: s(e.g).his })),
            F(FL_I18N.L("SERIAL_KILLER_GUARDED"), u("{n} was polite but kept {his} distance.", e), k(rint(20, 35)));
        },
      ],
      [
        1,
        () => {
          (e.trust = i(e.trust - rint(12, 25))),
            (e.evidence = i(e.evidence + rint(6, 14))),
            g(rint(3, 8)),
            v(e, rint(15, 25));
          const t = u(
            any([
              "{n} said you give {him} the creeps and told all {his} friends about you.",
              "{n} introduced you to {his} roommate, who now knows your face.",
              '{n} blocked your number and posted about "a creepy stalker" online.',
            ]),
            e,
          );
          say(FL_I18N.L("SERIAL_KILLER_MY_ATTEMPT_TO_MANIPULATE_BACKFIRED", { L: l(e) })), F(FL_I18N.L("WAR_AND_BACKFIRED"), t, k(rint(0, 10)));
        },
      ],
    ]);
  }
  const le = (t) => {
    e().targets.includes(t) ? (screen.classList.add("open"), X(t)) : U();
  };
  const he = [
      '{n} spun around on the sidewalk and shouted, "Why are you following me? I\'ve seen you three times this week!"',
      '{n} knocked on your car window. "I know you\'ve been parked outside my place every night. Stop it."',
      '{n} cornered you in the grocery store. "You need to stop following me. I mean it."',
      '{n} pointed at you in front of a crowd and yelled, "This creep has been stalking me!"',
      "{n} sent you a furious text: \"I KNOW it's you outside my window. Leave me alone or I'm calling the cops.\"",
      '{n} confronted you at {his} front door. "Were you in my house? Things have been moved around."',
      "{n} snapped a photo of you. \"I'm keeping this for the police if you don't back off.\"",
      '{n} walked straight up to your table at the coffee shop. "Every day. Every single day you\'re here when I am. Why?"',
      "{n}'s friends surrounded you outside the bar while {n} yelled, \"That's the one who keeps following me!\"",
      '{n} found you on the bench across from {his} work again. "Do you even have a life? Stop following me!"',
      '{n} stopped jogging and turned around. "You\'ve been behind me for two miles. What do you want?"',
      '{n} spotted your car in {his} rear-view mirror and pulled over. "Get out and explain yourself!"',
      '{n} slammed {his} hand on your table. "My neighbor saw you going through my trash. What is wrong with you?"',
      '{n} confronted you in the parking garage. "I changed my route home twice, and you still found me."',
      '{n} marched over to you at the gym. "You don\'t even work out. You just stand there and watch me."',
      '{n} posted your photo online asking "Has anyone seen this person following me?" and then messaged you: "Stay away."',
      '{n} caught you looking through {his} window and threw the door open. "I\'m calling 911 right now!"',
      '{n} found a note you dropped with {his} entire schedule on it. "Why do you have my schedule?!"',
      '{n}\'s dog started barking at you, and {n} came outside. "You again? Get off my street!"',
      '{n} grabbed your arm in the hallway. "I don\'t know what your problem is, but you need to stop."',
      '{n} met you at the front desk of {his} job. "Security has your picture now. Don\'t come back here."',
      "{n} called you from a blocked number. \"I know what you're doing. Stop following me or you'll regret it.\"",
      '{n} turned around at the crosswalk. "Are you following me? Be honest with me."',
      '{n} stopped you by the mailboxes. "Why was my mail opened? I saw you hanging around here."',
      '{n} pointed you out to a security guard. "That person has been following me all night!"',
      '{n} showed up at YOUR door. "Now you know how it feels. Stop following me."',
      '{n} said, {his} voice shaking, "I\'ve been sleeping with the lights on because of you. Please just stop."',
      '{n} cornered you at a party. "Everyone says you\'ve been asking about me. Why?"',
      '{n} confronted you at the bus stop. "You take this bus every time I do. That\'s not a coincidence."',
      '{n} filmed you on {his} phone while yelling, "Say hi to the internet, stalker!"',
    ],
    ue = {
      calm: [
        "{n} glared at you for a long time, then accepted your apology and walked away.",
        '{n} sighed. "Fine. Just... give me some space, okay?"',
        '{n} seemed relieved. "Okay. Sorry for yelling. It\'s been a weird week."',
        '{n} laughed nervously. "I guess I\'m just paranoid. Forget it."',
      ],
      unconvinced: [
        '{n} didn\'t buy a single word. "Stay away from me."',
        "{n} shook {his} head. \"I don't believe you, and I'm telling my friends about you.\"",
        "{n} backed away slowly without taking {his} eyes off you.",
      ],
      report: [
        "{n} went straight to the police and filed a report about you.",
        "{n} got a restraining order. You legally can't go anywhere near {him} anymore.",
        "{n} gave the police your description and license plate number.",
      ],
      denyOk: [
        "You said it was a small town and you just keep running into each other. {n} bought it.",
        "You acted completely confused. {n} apologized for accusing you.",
        "You said you've never seen {him} before in your life. {n} started doubting {him}self.",
      ],
      denyBad: [
        "{n} pulled out photos of you outside {his} house. Your story fell apart.",
        '{n} laughed in your face. "You\'re a terrible liar."',
        "{n} recorded your whole excuse and said {he}'s sending it to the police.",
      ],
      flirtOk: [
        "You told {n} you've had a crush on {him} for months. {He} blushed and gave you {his} number.",
        '{n} was flattered. "Why didn\'t you just say hi?"',
        "You turned on the charm. {n} agreed to get coffee with you sometime.",
      ],
      flirtBad: [
        '{n} slapped you across the face. "That\'s even creepier!"',
        '{n} looked disgusted. "Absolutely not. Stay away from me."',
        "{n} threw {his} drink in your face and stormed off.",
      ],
      scared: [
        "{n} went pale and nodded. {He} won't be telling anyone.",
        '{n} started shaking. "Okay. Okay. I won\'t say anything."',
        "{n} ran inside and locked the door. {He} hasn't told anyone. Yet.",
      ],
      fight: [
        "{n} shoved you into a wall and started swinging!",
        "{n} pulled out pepper spray and emptied the whole can on you.",
        "{n} hit you with {his} bag and ran off.",
      ],
      walk: [
        "You walked away without saying a word. {n} watched you the whole way.",
        "You turned around and left. {n} yelled after you, but you didn't look back.",
      ],
      posted: [
        "{n} posted a video of you online. It's getting a lot of views.",
        "{n} warned everyone in the neighborhood group chat about you.",
      ],
    };
  function ce(t) {
    const a = e();
    if (!a || !a.targets.includes(t) || state.dead || state.prison) return;
    const r = (e, o = t) => u(any(ue[e]), o),
      d = () => {
        a.targets.includes(t) && a.targets.splice(a.targets.indexOf(t), 1);
      },
      h = (e, t, o = "") => {
        renderStats(), notice(e, t, () => q(), !0, o);
      },
      m = () => b(FL_I18N.L("CRIME_AND_SUSPICION"), t.sus || 0, n),
      f = () => {
        const e = chance(0.5);
        if ((g(rint(8, 14)), (t.evidence = i(t.evidence + 15)), e))
          return (
            d(),
            say(FL_I18N.L("SERIAL_KILLER_GOT_A_RESTRAINING_ORDER_AGAINST", { L: l(t) })),
            h(FL_I18N.L("SERIAL_KILLER_RESTRAINING_ORDER"), u(ue.report[1], t))
          );
        v(t, 20),
          say(FL_I18N.L("SERIAL_KILLER_REPORTED_ME_TO_THE_POLICE", { L: l(t) })),
          h(FL_I18N.L("WAR_AND_REPORTED"), u(any([ue.report[0], ue.report[2]]), t), m());
      };
    w("detective"),
      y({
        person: c(t, "angry"),
        iconSrc: o("magnifier"),
        title: FL_I18N.L("SERIAL_KILLER_CAUGHT_STALKING"),
        surprise: !0,
        lead: `${u(any(he), t)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            FL_I18N.L("SERIAL_KILLER_APOLOGIZE_AND_BACK_OFF"),
            () => {
              const e = Math.random();
              return e < 0.55
                ? (v(t, -rint(15, 25)),
                  (t.trust = i(t.trust - 5)),
                  say(FL_I18N.L("SERIAL_KILLER_I_APOLOGIZED_TO_FOR_FOLLOWING", { L: l(t), HIM: s(t.g).him })),
                  h(FL_I18N.L("SERIAL_KILLER_APOLOGY"), r("calm"), m()))
                : e < 0.85
                  ? (v(t, -5),
                    (t.trust = i(t.trust - 10)),
                    say(FL_I18N.L("SERIAL_KILLER_I_APOLOGIZED_TO_BUT_DIDN", { L: l(t), HE: s(t.g).he })),
                    h(FL_I18N.L("SERIAL_KILLER_NOT_CONVINCED"), r("unconvinced"), m()))
                  : void f();
            },
          ],
          [
            FL_I18N.L("PARENT_EVENTS_DENY_EVERYTHING"),
            () =>
              chance(0.35 + state.stats.Smarts / 250)
                ? (v(t, -rint(10, 20)),
                  say(FL_I18N.L("SERIAL_KILLER_I_CONVINCED_I_WASN_T", { L: l(t), HIM: s(t.g).him })),
                  h(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), r("denyOk"), m()))
                : (v(t, 15),
                  (t.trust = i(t.trust - 15)),
                  say(FL_I18N.L("SERIAL_KILLER_DIDN_T_BELIEVE_MY_DENIAL", { L: l(t) })),
                  chance(0.35) ? f() : void h(FL_I18N.L("WAR_AND_BUSTED"), r("denyBad"), m())),
          ],
          [
            FL_I18N.L("CRIME_AND_FLIRT_WITH_THEM"),
            () => {
              if (chance(state.stats.Looks / 160))
                return (
                  v(t, -20),
                  (t.trust = i(t.trust + 15)),
                  say(FL_I18N.L("SERIAL_KILLER_I_FLIRTED_MY_WAY_OUT_2", { L: l(t) })),
                  h(FL_I18N.L("CRIME_AND_SMOOTH"), r("flirtOk"), m())
                );
              v(t, 20),
                (t.trust = i(t.trust - 20)),
                (state.stats.Happiness = clamp(state.stats.Happiness - 4)),
                say(
                  FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_FLIRT_WITH", { L: l(t), HE: s(t.g).he, HIM: s(t.g).him }),
                ),
                h(FL_I18N.L("LIFE_EVENTS_REJECTED"), r("flirtBad"), m());
            },
          ],
          [
            FL_I18N.L("DRUGS_THREATEN_THEM"),
            () => {
              const e = Math.random();
              return e < 0.4
                ? (v(t, -10),
                  (t.trust = 0),
                  g(3),
                  say(FL_I18N.L("SERIAL_KILLER_I_THREATENED_INTO_KEEPING_QUIET", { L: l(t) })),
                  h(FL_I18N.L("MAFIA_SILENCED"), r("scared"), m()))
                : e < 0.75
                  ? !mods.neverCaught && chance(0.25)
                    ? (say(FL_I18N.L("SERIAL_KILLER_CALLED_THE_POLICE_AFTER_I", { L: l(t), HIM: s(t.g).him })),
                      d(),
                      notice(
                        FL_I18N.L("POOR_FAMILY_ARRESTED"),
                        u("{n} called the police, and they arrested you for stalking!", t),
                        null,
                        !0,
                      ),
                      busted("stalking"))
                    : f()
                  : ((state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                    hurt(),
                    v(t, 20),
                    g(5),
                    say(FL_I18N.L("SERIAL_KILLER_FOUGHT_BACK_WHEN_I_THREATENED", { L: l(t), HIM: s(t.g).him })),
                    void h(FL_I18N.L("SERIAL_KILLER_FIGHT"), r("fight"), m()));
            },
          ],
          [FL_I18N.L("SERIAL_KILLER_KILL_THEM_RIGHT_HERE"), () => pe(t, !0)],
          [
            FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"),
            () => {
              if (
                (v(t, 5),
                (t.trust = i(t.trust - 10)),
                say(FL_I18N.L("SERIAL_KILLER_I_WALKED_AWAY_FROM_WITHOUT", { L: l(t) })),
                chance(0.3))
              )
                return g(rint(4, 8)), h(FL_I18N.L("SERIAL_KILLER_EXPOSED"), r("posted"), m());
              h(FL_I18N.L("ACCOUNT_SECURITY_WALKED_AWAY"), r("walk"), m());
            },
          ],
        ],
      });
  }
  function ye(e) {
    return e.did.exec === state.age
      ? FL_I18N.L("SERIAL_KILLER_YOU_NEED_TO_LAY_LOW")
      : !e.knows && e.prep < 30 && re(e).length < 2
        ? FL_I18N.L("SERIAL_KILLER_NOT_READY_LEARN_MORE_ABOUT")
        : "";
  }
  CHARGES.stalking = CHARGES.stalking || [1, 3];
  const me = ["date", "visit", "ride", "party"];
  function ge(e) {
    const t = new Set(e.won || []),
      o = [],
      a = new Set(),
      n = (t, n = 0) => {
        const r = oe[t];
        !r ||
          a.has(t) ||
          (e.knows && me.includes(t)) ||
          (a.add(t), o.push({ key: t, ...r, bonus: r.bonus + n }));
      };
    for (const o of re(e)) o.opp && n(o.opp, re(e).some((e) => e.opp === o.opp && t.has(e.id)) ? 0.1 : 0);
    return (
      e.broke && n("key", -0.06),
      e.trust >= 60 && n("visit", -0.04),
      o.sort((e, t) => t.bonus - e.bonus),
      et(e) &&
        o.push({
          key: "follow",
          t: "Follow {him} and wait for a chance",
          bonus: 0.06,
          ok: [
            "You followed {n} for hours until {he} finally turned down an empty street.",
            "You knew {n}'s routine by heart. You were waiting exactly where {he}'d be.",
          ],
          bad: [
            "{n} kept glancing over {his} shoulder. {He} spotted you.",
            "Too many people were around every place {n} went.",
          ],
        }),
      o.push({
        key: "any",
        t: "Wherever you can catch {him} alone",
        bonus: 0,
        ok: [
          "You caught {n} alone at the end of a long day.",
          FL_I18N.L("SERIAL_KILLER_AN_EMPTY_PARKING_LOT_NOBODY"),
        ],
        bad: [
          "{n} was never alone for more than a minute.",
          "You picked the wrong moment and {n} saw you coming.",
        ],
      }),
      o
    );
  }
  const fe = {
    key: "now",
    t: FL_I18N.L("SERIAL_KILLER_RIGHT_HERE_RIGHT_NOW"),
    bonus: -0.12,
    ok: [FL_I18N.L("SERIAL_KILLER_THERE_WAS_NO_PLAN_YOU"), FL_I18N.L("SERIAL_KILLER_PURE_INSTINCT_TOOK_OVER")],
    bad: [
      FL_I18N.L("SERIAL_KILLER_WITH_NO_PLAN_YOU_HESITATED"),
      FL_I18N.L("SERIAL_KILLER_YOU_LUNGED_WITHOUT_THINKING_AND"),
    ],
  };
  function pe(t, o) {
    e();
    if (!o) {
      const e = ye(t);
      if (e) return notice(FL_I18N.L("ROYALTY_AND_EXECUTE"), `${e}.`, null, !0);
    }
    if (o) return setTimeout(() => we(t, fe, !0), 250);
    const n = ge(t);
    setTimeout(() => {
      w("execute"),
        y({
          person: c(t),
          iconSrc: a("1f52a"),
          title: FL_I18N.L("SERIAL_KILLER_PLAN_THE_ATTACK"),
          close: !0,
          lead: `${re(t).length ? u("You know a lot about {n} now. Use it.", t) : u("You've been watching {n} for a while.", t)}<br><br>${FL_I18N.L("SERIAL_KILLER_WHERE_AND_WHEN_WILL_YOU")}`,
          bars: [
            [FL_I18N.L("SERIAL_KILLER_PLAN"), t.prep],
            [FL_I18N.L("FIRST_DATE_TRUST"), t.trust],
            [FL_I18N.L("INVEST_INTEL"), ie(t)],
          ],
          choices: n.slice(0, 6).map((e) => [u(e.t, t), () => we(t, e, !1)]),
        });
    }, 250);
  }
  function we(t, o, n) {
    const r = e(),
      i = Y.map((e, t) => t)
        .filter((e) => e !== r.sig)
        .sort(() => Math.random() - 0.5)
        .slice(0, null == r.sig ? 4 : 3),
      s = (null == r.sig ? [] : [[FL_I18N.L("SERIAL_KILLER_SIGNATURE", { Y: Y[r.sig][1] }), () => Ie(t, r.sig, n, o)]]).concat(
        i.map((e) => [Y[e][1], () => Ie(t, e, n, o)]),
      );
    setTimeout(() => {
      n && w("execute"),
        y({
          person: c(t),
          iconSrc: a("1f52a"),
          title: FL_I18N.L("ROYALTY_AND_EXECUTE"),
          surprise: !0,
          close: !n,
          lead: `${n ? FL_I18N.L("SERIAL_KILLER_THERE_S_NO_PLAN_YOU") : u(FL_I18N.L("SERIAL_KILLER_THE_PLAN", { VALUE: o.t.charAt(0).toLowerCase() + o.t.slice(1) }), t)}<br><br>${FL_I18N.L("SERIAL_KILLER_HOW_WILL_YOU_DO_IT")}`,
          choices: s,
        });
    }, 250);
  }
  const be = [
      "{n} twisted free and ran screaming into the street.",
      "{n} kicked you hard and sprinted for the nearest house.",
      "{n} got away and locked {him}self in a gas station bathroom.",
      "{n} was faster than you expected. Much faster.",
      "{n} broke free and flagged down a passing car.",
      "{n} slipped out of {his} jacket and left you holding it.",
      "{n} dove behind a parked car, then ran.",
      "{n} ran and didn't stop until {he} reached a crowded street.",
    ],
    ke = [
      "{n} fought back like a wild animal and left you bleeding.",
      "{n} smashed a bottle over your head and ran.",
      "{n} knew self-defense. You didn't.",
      "{n} grabbed the closest thing {he} could find and swung it at your face.",
      "{n} bit your hand to the bone and got away.",
      "{n} hit you so hard you saw stars, then ran.",
      "{n} pepper-sprayed you point-blank and kicked you while you were down.",
      "{n} wrestled the weapon away from you and threw it into the dark.",
    ],
    ve = [
      FL_I18N.L("SERIAL_KILLER_HEADLIGHTS_SWEPT_ACROSS_YOU_JUST"),
      FL_I18N.L("SERIAL_KILLER_A_DOG_STARTED_BARKING_AND"),
      FL_I18N.L("SERIAL_KILLER_SOMEONE_SHOUTED_HEY_FROM_A"),
      FL_I18N.L("SERIAL_KILLER_A_POLICE_SIREN_WAILED_NEARBY"),
      "{n}'s phone rang, and {he} answered it screaming your name.",
      FL_I18N.L("SERIAL_KILLER_A_GROUP_OF_TEENAGERS_CAME"),
    ];
  function Ie(t, a, c, m) {
    const p = e(),
      k = s(t.g),
      v = d(t),
      I = a === p.sig,
      [, , T] = Y[a],
      $ = v >= 18 && v <= 45 ? 0.08 : v > 70 ? -0.08 : 0;
    let S =
      0.18 +
      (c ? 0 : 0.003 * t.prep) +
      0.0015 * t.trust +
      m.bonus +
      Math.min(0.1, 0.015 * (t.intel || []).length) +
      (t.broke ? 0.04 : 0) +
      (I ? 0.05 + Math.min(0.1, 0.01 * p.sigUses) : 0) -
      $ -
      (t.cop ? 0.08 : 0) -
      (t.knows ? 0.15 : 0) -
      (t.armed ? 0.1 : 0);
    if (
      ((S = Math.max(0.08, Math.min(0.95, S))),
      mods.neverCaught && (S = Math.max(S, 0.85)),
      (t.did.exec = state.age),
      mischief(),
      screen.classList.add("open"),
      chance(S))
    ) {
      p.unsolved || (p.caseSince = state.age),
        p.kills++,
        p.unsolved++,
        I && p.sigUses++,
        p.targets.splice(p.targets.indexOf(t), 1),
        (function (e) {
          const t = e.known;
          if (!t) return;
          if ("family" === t.kind || "friend" === t.kind) {
            const e = victims().find((e) => e.name === t.name && e.title === t.title);
            e &&
              (e.kill(),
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
              setTimeout(showDeaths, 1200));
          } else if ("lover" === t.kind) {
            const e = (state.lovers || []).find((e) => `${e.first} ${e.last}` === t.name);
            e &&
              ((e.dead = !0),
              (e.diedAt = state.age),
              state.lovers.splice(state.lovers.indexOf(e), 1),
              state.spouse &&
                `${state.spouse.first} ${state.spouse.last}` === t.name &&
                (state.spouse.dead = !0),
              deathQueue.push({
                name: t.name,
                title: t.title,
                age: loverAge(e),
                look: e.look,
                g: e.g,
                rel: e.rel,
                parent: !1,
                murdered: !0,
              }),
              setTimeout(showDeaths, 1200));
          } else if ("coworker" === t.kind) {
            const e = state.job;
            e &&
              (e.boss && `${e.boss.first} ${e.boss.last}` === t.name
                ? (e.boss = null)
                : (e.coworkers = (e.coworkers || []).filter((e) => `${e.first} ${e.last}` !== t.name)));
          }
          g(rint(6, 12)), say(FL_I18N.L("SERIAL_KILLER_THE_POLICE_ARE_QUESTIONING_EVERYONE", { NAME: t.name }));
        })(t),
        (p.lastKill = state.age);
      const n = Math.max(
        3,
        rint(4, 9) +
          Math.round(t.evidence / 10) -
          Math.round((c ? 0 : t.prep) / 25) +
          (t.cop ? 8 : 0) -
          (t.planted ? 4 : 0) -
          (m.bonus >= 0.2 ? 2 : 0),
      );
      g(n),
        W(rint(3, 6) + (I ? 2 : 0) + (t.cop ? 4 : 0)),
        (state.stats.Happiness = clamp(state.stats.Happiness + rint(-6, 6))),
        renderStats(),
        p.history.push({
          name: l(t),
          first: t.first,
          g: t.g,
          age: v,
          job: t.job,
          how: Y[a][1],
          did: Y[a][2],
          at: state.age,
          known: t.known ? t.known.title : null,
          cop: !!t.cop,
          opp: m.key,
        }),
        (p.body = {
          first: t.first,
          last: t.last,
          g: t.g,
          off: t.off,
          look: t.look,
          job: t.job,
          age: v,
          how: Y[a][1],
          at: state.age,
        }),
        w("kill"),
        setTimeout(() => crimeSnd(FL_I18N.L("FAMILY_EVENTS_SCREAM")), 500),
        say(
          `I ${T.replace("{v}", t.known ? `my ${t.job.toLowerCase()}, ${l(t)}` : l(t))}${t.known ? "" : `, ${h(t.job)} ${t.job.toLowerCase()}`}.${I ? FL_I18N.L("SERIAL_KILLER_IT_WAS_MY_SIGNATURE") : ""}`,
        ),
        1 === p.kills &&
          "function" == typeof showAchievement &&
          setTimeout(
            () => showAchievement(FL_I18N.L("SERIAL_KILLER_FIRST_BLOOD"), FL_I18N.L("SERIAL_KILLER_COMMIT_YOUR_FIRST_MURDER_AS")),
            700,
          ),
        10 === p.kills &&
          "function" == typeof showAchievement &&
          setTimeout(() => showAchievement(FL_I18N.L("SERIAL_KILLER_BODY_COUNT"), FL_I18N.L("SERIAL_KILLER_KILL_10_VICTIMS_AS_A")), 700);
      const r = `${u(any(m.ok), t)}<br><br>${FL_I18N.L("SERIAL_KILLER_YOU_2", { REPLACE: T.replace("{v}", t.first), L: I ? FL_I18N.L("SERIAL_KILLER_YOUR_SIGNATURE") : "" })}`;
      return !mods.neverCaught && chance(p.notice / 900 + t.evidence / 500)
        ? notice(FL_I18N.L("SERIAL_KILLER_WITNESS"), `${r}<br><br>${FL_I18N.L("SERIAL_KILLER_BUT_A_WITNESS_SAW_EVERYTHING")}`, () => G(), !0)
        : notice(
            FL_I18N.L("ROYALTY_AND_EXECUTE"),
            r,
            () =>
              (function () {
                const t = e(),
                  a = t.body;
                if (!a) return;
                y({
                  person: { name: l(a), look: a.look, g: a.g, age: a.age, mood: "sad" },
                  iconSrc: o("coffin"),
                  title: FL_I18N.L("SERIAL_KILLER_THE_BODY"),
                  lead: `${FL_I18N.L("SERIAL_KILLER_IS_DEAD", { L: l(a) })}<br><br>${FL_I18N.L("SERIAL_KILLER_WHAT_WILL_YOU_DO_WITH")}`,
                  choices: [
                    [FL_I18N.L("MILEV_RANGERS_DUMP_IT"), () => $e()],
                    ...("1800s" === state.era ? [] : [[FL_I18N.L("SERIAL_KILLER_HARVEST_ORGANS_FIRST"), () => vo()]]),
                    [FL_I18N.L("SERIAL_KILLER_EAT_PART_OF_IT"), () => Fe(a)],
                    [FL_I18N.L("SERIAL_KILLER_HIDE_IT_AT_HOME"), () => Ue()],
                    [
                      FL_I18N.L("SERIAL_KILLER_PRESERVE_IT_AS_A_TAXIDERMY"),
                      () => {
                        if (!Oe()) return Ve();
                        t.trophies.push({ ...a }),
                          (t.body = null),
                          (f(l(a)).taxidermy = !0),
                          g(rint(4, 8)),
                          w("taxidermy"),
                          say(FL_I18N.L("SERIAL_KILLER_I_PRESERVED_AND_ADDED_TO", { L: l(a), HIM: s(a.g).him })),
                          F(
                            FL_I18N.L("LIFE_AND_TAXIDERMY"),
                            `${FL_I18N.L("SERIAL_KILLER_YOU_PRESERVED_AND_ADDED_TO", { L: l(a), HIM: s(a.g).him })}<br><br>${FL_I18N.L("SERIAL_KILLER_LET_S_HOPE_NOBODY_EVER")}`,
                          );
                      },
                    ],
                  ],
                });
              })(),
            !0,
          );
    }
    w("fail"),
      (t.knows = !0),
      (t.trust = 0),
      (t.sus = 100),
      t.known && Jt(t.known),
      (t.prep = Math.round(t.prep / 2)),
      (t.evidence = i(t.evidence + 20)),
      (p.spotted = (p.spotted || 0) + 1),
      p.spotted >= 3 && !p.sketch && queuePopup(() => it());
    const A = u(any(m.bad), t),
      C = u("<br><br>{n} saw your face. {He} knows it's you now.", t),
      H = Math.random();
    if (H < 0.4) {
      g(rint(10, 18)), W(1);
      const e = `${chance(0.5) ? `${A} ${u("{n} got away.", t)}` : u(any(be), t)}${C}`;
      return (
        say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_KILL_BUT", { L: l(t), HE: k.he, HE_2: k.He })),
        !mods.neverCaught && chance(0.3)
          ? (g(rint(8, 14)),
            chance(0.45)
              ? (notice(
                  FL_I18N.L("MARKET_HORSES_ESCAPED"),
                  `${e}<br><br>${u("{He} went straight to the police with your name.", t)}`,
                  null,
                  !0,
                ),
                busted(FL_I18N.L("CRIME_AND_ATTEMPTED_MURDER")))
              : F(
                  FL_I18N.L("MARKET_HORSES_ESCAPED"),
                  `${e}<br><br>${u("{He} filed a police report, but {he} has no proof. Yet.", t)}`,
                  b(FL_I18N.L("CRIME_AND_NOTORIETY"), p.notice, r),
                ))
          : F(FL_I18N.L("MARKET_HORSES_ESCAPED"), e, b(FL_I18N.L("CRIME_AND_SUSPICION"), t.sus, n))
      );
    }
    return H < 0.7
      ? (g(rint(8, 14)),
        (state.stats.Health = clamp(state.stats.Health - rint(15, 40) - (t.armed ? 15 : 0))),
        hurt(),
        renderStats(),
        state.stats.Health <= 0
          ? (say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_KILL_BUT_2", { L: l(t), HE: k.he })),
            notice(
              FL_I18N.L("CRIME_AND_FOUGHT_BACK"),
              `${u(any(ke), t)}<br><br>${FL_I18N.L("SERIAL_KILLER_YOU_DIDN_T_GET_BACK")}`,
              () => die(FL_I18N.L("SERIAL_KILLER_FIGHTING_BACK_AGAINST", { L: l(t) })),
              !0,
            ))
          : (say(
              FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_KILL_BUT_3", { L: l(t), HE: k.he, HE_2: k.He }),
            ),
            F(FL_I18N.L("CRIME_AND_FOUGHT_BACK"), `${u(any(ke), t)}${C}`, b(FL_I18N.L("KID_EVENTS_HEALTH"), state.stats.Health))))
      : (g(rint(10, 16)),
        say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_KILL_BUT_4", { L: l(t), HE: k.He })),
        !mods.neverCaught && chance(0.2)
          ? (notice(FL_I18N.L("SERIAL_KILLER_INTERRUPTED"), `${u(any(ve), t)}<br><br>${FL_I18N.L("SERIAL_KILLER_A_WITNESS_CALLED_THE_POLICE")}`, null, !0),
            busted(FL_I18N.L("CRIME_AND_ATTEMPTED_MURDER")))
          : void F(FL_I18N.L("SERIAL_KILLER_INTERRUPTED"), `${u(any(ve), t)}${C}`, b(FL_I18N.L("CRIME_AND_SUSPICION"), t.sus, n)));
  }
  function Te(t) {
    const o = e(),
      n = s(t.g),
      i = Math.random(),
      d = () => {
        o.targets.includes(t) && o.targets.splice(o.targets.indexOf(t), 1);
      };
    return i < 0.18
      ? (d(),
        say(FL_I18N.L("SERIAL_KILLER_MOVED_AWAY_TO_GET_AWAY", { L: l(t) })),
        notice(
          FL_I18N.L("SOCIAL_ACCOUNTS_GONE"),
          u(
            any([
              "{n} packed up and moved across the country in the middle of the night.",
              "{n} changed {his} name and disappeared.",
              "{n} moved in with family three states away.",
            ]),
            t,
          ),
          null,
          !0,
        ))
      : i < 0.34
        ? (g(rint(10, 16)),
          say(FL_I18N.L("SERIAL_KILLER_WENT_TO_THE_POLICE_ABOUT", { L: l(t) })),
          !mods.neverCaught && chance(0.25)
            ? (notice(
                FL_I18N.L("ACCOUNT_SECURITY_POLICE"),
                u("{n} gave the police enough to arrest you for attempted murder!", t),
                null,
                !0,
              ),
              busted(FL_I18N.L("CRIME_AND_ATTEMPTED_MURDER")))
            : notice(
                FL_I18N.L("ACCOUNT_SECURITY_POLICE"),
                u(
                  any([
                    "{n} told the police everything. They don't have enough to arrest you, yet.",
                    "{n} filed a report naming you. A detective is looking into it.",
                  ]),
                  t,
                ),
                null,
                !0,
                b(FL_I18N.L("CRIME_AND_NOTORIETY"), o.notice, r),
              ))
        : i < 0.48
          ? ((t.armed = !0),
            say(FL_I18N.L("SERIAL_KILLER_BOUGHT_A_GUN", { L: l(t) })),
            notice(
              FL_I18N.L("SERIAL_KILLER_ARMED"),
              u(
                any([
                  "{n} bought a gun and carries it everywhere now.",
                  "{n} has been at the shooting range every day since that night.",
                ]),
                t,
              ),
              null,
              !0,
            ))
          : i < 0.6
            ? ((t.secure = !0),
              (t.prep = Math.round(0.7 * t.prep)),
              say(FL_I18N.L("SERIAL_KILLER_INSTALLED_A_SECURITY_SYSTEM", { L: l(t) })),
              notice(
                FL_I18N.L("SERIAL_KILLER_LOCKED_DOWN"),
                u(
                  any([
                    "{n} installed cameras, motion lights and three new locks.",
                    "{n} got a huge guard dog and new locks on every door.",
                  ]),
                  t,
                ),
                null,
                !0,
              ))
            : i < 0.72
              ? (g(rint(5, 9)),
                say(FL_I18N.L("SERIAL_KILLER_POSTED_MY_PHOTO_ONLINE_AS", { L: l(t) })),
                notice(
                  FL_I18N.L("SERIAL_KILLER_WARNING"),
                  u(
                    any([
                      '{n} posted your photo online: "If you see this person, call the police."',
                      "{n} put up flyers with your face all over {his} neighborhood.",
                    ]),
                    t,
                  ),
                  null,
                  !0,
                ))
              : i < 0.86
                ? y({
                    person: c(t, "angry"),
                    iconSrc: a("1f52a"),
                    title: FL_I18N.L("FAMILY_TREE_REVENGE"),
                    surprise: !0,
                    lead: `${u(any(["{n} is waiting outside your house with a baseball bat.", "{n} followed you home. Now {he}'s the one hunting you.", '{n} cornered you in a parking garage. "You thought I\'d just let it go?"']), t)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                    choices: [
                      [
                        FL_I18N.L("KID_EVENTS_FIGHT_BACK"),
                        () =>
                          chance(0.5)
                            ? ((t.knows = !0),
                              say(FL_I18N.L("SERIAL_KILLER_I_FOUGHT_OFF_WHEN_CAME", { L: l(t), HE: n.he })),
                              notice(
                                FL_I18N.L("SERIAL_KILLER_FOUGHT_OFF"),
                                u("You overpowered {n}. {He} ran, but {he}'ll be back.", t),
                                null,
                                !0,
                              ))
                            : ((state.stats.Health = clamp(state.stats.Health - rint(20, 40))),
                              hurt(),
                              renderStats(),
                              state.stats.Health <= 0
                                ? notice(
                                    FL_I18N.L("FAMILY_TREE_REVENGE"),
                                    u("{n} got {his} revenge.", t),
                                    () => die(FL_I18N.L("SERIAL_KILLER_REVENGE_FROM", { L: l(t) })),
                                    !0,
                                  )
                                : (say(FL_I18N.L("SERIAL_KILLER_BEAT_ME_BADLY", { L: l(t) })),
                                  void notice(
                                    FL_I18N.L("MAFIA_BEATEN"),
                                    u("{n} beat you badly and walked away.", t),
                                    null,
                                    !0,
                                    b(FL_I18N.L("KID_EVENTS_HEALTH"), state.stats.Health),
                                  ))),
                      ],
                      [
                        FL_I18N.L("SCHOOL_EVENTS_RUN"),
                        () => {
                          say(FL_I18N.L("SERIAL_KILLER_I_RAN_FROM", { L: l(t) })),
                            notice(FL_I18N.L("CARTEL_RAN"), u("You ran. {n} watched you go.", t), null, !0);
                        },
                      ],
                      [FL_I18N.L("SERIAL_KILLER_FINISH_WHAT_YOU_STARTED"), () => pe(t, !0)],
                    ],
                  })
                : void y({
                    person: c(t, "sad"),
                    iconSrc: a("1f4f1"),
                    title: FL_I18N.L("SERIAL_KILLER_BEGGING"),
                    surprise: !0,
                    lead: `${u(any(['{n} sent you a message: "Please. I won\'t tell anyone. Just leave me alone."', '{n} left a note on your car: "I\'m begging you. Stop."']), t)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                    choices: [
                      [
                        FL_I18N.L("SERIAL_KILLER_LEAVE_THEM_ALONE_FOR_GOOD"),
                        () => {
                          d(),
                            (state.stats.Happiness = clamp(state.stats.Happiness + 3)),
                            say(FL_I18N.L("SERIAL_KILLER_I_DECIDED_TO_LEAVE_ALONE", { L: l(t) })),
                            notice(
                              FL_I18N.L("MAFIA_SPARED"),
                              u("You let {n} go. {He}'ll never know how close {he} came twice.", t),
                              null,
                              !0,
                            );
                        },
                      ],
                      [
                        FL_I18N.L("SERIAL_KILLER_LIE_AND_SAY_IT_S"),
                        () => {
                          (t.sus = 60),
                            (t.trust = 15),
                            (t.knows = !1),
                            t.known && Jt(t.known, !1),
                            say(FL_I18N.L("SERIAL_KILLER_I_CONVINCED_IT_WAS_ALL", { L: l(t) })),
                            notice(
                              FL_I18N.L("SERIAL_KILLER_MISUNDERSTANDING"),
                              u(
                                "You convinced {n} it was all a terrible misunderstanding. {He} wants to believe you.",
                                t,
                              ),
                              null,
                              !0,
                            );
                        },
                      ],
                      [
                        FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
                        () => {
                          say(FL_I18N.L("SERIAL_KILLER_I_IGNORED_S_MESSAGE", { L: l(t) })),
                            notice(FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_YOU_DIDN_T_REPLY"), null, !0);
                        },
                      ],
                    ],
                  });
  }
  function $e() {
    if (!e().body) return U();
    (N = $e),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_DUMP_BODIES")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => (Oe() ? U() : Ve(() => $e()))),
      (sList.innerHTML =
        ("1800s" === state.era
          ? ""
          : V('data-hvr="1"', go("heart.png"), FL_I18N.L("SERIAL_KILLER_HARVEST_ORGANS"), FL_I18N.L("SERIAL_KILLER_TAKE_WHAT_YOU_CAN_SELL"), CHEV)) +
        V(
          'data-hhm="1"',
          a("1f3e0"),
          FL_I18N.L("SERIAL_KILLER_HIDE_IT_AT_HOME_2"),
          Oe() ? FL_I18N.L("SERIAL_KILLER_KEEP_IT_OUT_OF_SIGHT") : FL_I18N.L("SERIAL_KILLER_YOU_DON_T_OWN_A"),
          CHEV,
        ) +
        `<div class="sec">${FL_I18N.L("SERIAL_KILLER_GET_RID_OF_IT")}</div>` +
        B.map((e, t) => V(`data-dp="${t}"`, e.ico, e.t, e.s, CHEV)).join("")),
      (sList.scrollTop = 0);
    const t = sList.querySelector("[data-hvr]");
    t &&
      (t.onclick = () => {
        play("choice"), vo();
      }),
      (sList.querySelector("[data-hhm]").onclick = () => {
        play("choice"), Ue();
      }),
      sList.querySelectorAll("[data-dp]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"),
              (function (t) {
                const o = e(),
                  a = o.body;
                if (!a) return U();
                (o.body = null), (N = U), t.snd(), (f(l(a)).dump = t.k);
                const n = !!t.burn && chance(t.burn);
                n && ((state.stats.Health = clamp(state.stats.Health - rint(10, 25))), hurt(), renderStats());
                const i = Math.min(0.95, t.find + o.notice / 400 + 0.015 * (a.cut || 0));
                if (chance(i)) {
                  (f(l(a)).found = !0), o.found++;
                  const e = rint(...t.heat) + 4,
                    n = (t.fame || 0) + rint(3, 6);
                  return (
                    o.eaten && a.taken && Object.keys(a.taken).length && chance(0.5) && We("found", a),
                    g(e),
                    W(n),
                    setTimeout(() => w("bodyfound"), 900),
                    say(FL_I18N.L("SERIAL_KILLER_I_DUMPED_S_BODY_IT", { L: l(a), TO_LOWER_CASE: t.t.toLowerCase() })),
                    notice(
                      FL_I18N.L("SERIAL_KILLER_BODY_FOUND"),
                      `${u(any(t.found), a)}<br><br>${FL_I18N.L("SERIAL_KILLER_THE_MURDER_IS_ALL_OVER")}`,
                      () => {
                        q(), P(), o.notice >= 85 && !mods.neverCaught && chance(0.35) && G();
                      },
                      !1,
                      b(FL_I18N.L("CRIME_AND_NOTORIETY"), o.notice, r),
                    )
                  );
                }
                g(rint(...t.heat) - 3),
                  say(FL_I18N.L("SERIAL_KILLER_I_GOT_RID_OF_S", { L: l(a), TO_LOWER_CASE: t.t.toLowerCase() })),
                  F(
                    t.t,
                    `${u(any(t.hide), a)}${n ? `<br><br>${FL_I18N.L("SERIAL_KILLER_THE_FLAMES_FLARED_UP_AND")}` : ""}<br><br>${FL_I18N.L("SERIAL_KILLER_MAY_NEVER_BE_FOUND", { L: l(a) })}`,
                  );
              })(B[+t.dataset.dp]);
          }),
      );
  }
  const Ye = {
    Kuru: { cost: [4e3, 2e4], cure: 0.02, fatal: 0.9, drain: [8, 15] },
    "Creutzfeldt-Jakob Disease": { cost: [5e3, 25e3], cure: 0.01, fatal: 0.85, drain: [10, 18] },
    Trichinosis: { cost: [200, 900], cure: 0.85, drain: [2, 5] },
    "E. coli Infection": { cost: [150, 700], cure: 0.9, drain: [2, 4] },
    Salmonella: { cost: [100, 500], cure: 0.9, drain: [1, 3] },
    Tapeworm: { cost: [150, 600], cure: 0.85, drain: [1, 3] },
  };
  for (const [e, t] of Object.entries(Ye)) MED[e] || (MED[e] = t), null == ILLS[e] && (ILLS[e] = t.cost[1]);
  Object.assign(ILL_WORDS, {
    Kuru: "kuru",
    "Creutzfeldt-Jakob Disease": FL_I18N.L("SERIAL_KILLER_CREUTZFELDT_JAKOB_DISEASE"),
    "E. coli Infection": FL_I18N.L("SERIAL_KILLER_E_COLI"),
    Tapeworm: "a tapeworm",
  });
  const Se = {
      brain: [
        [FL_I18N.L("SERIAL_KILLER_KURU"), 0.35, !0],
        [FL_I18N.L("SERIAL_KILLER_CREUTZFELDT_JAKOB_DISEASE_2"), 0.12, !0],
      ],
      marrow: [
        [FL_I18N.L("SERIAL_KILLER_CREUTZFELDT_JAKOB_DISEASE_2"), 0.15, !0],
        [FL_I18N.L("SERIAL_KILLER_SALMONELLA"), 0.2],
      ],
      heart: [
        [FL_I18N.L("SERIAL_KILLER_TRICHINOSIS"), 0.3],
        [FL_I18N.L("SPIRITS_AND_TAPEWORM"), 0.15],
      ],
      lungs: [
        [FL_I18N.L("SERIAL_KILLER_TUBERCULOSIS"), 0.1],
        [FL_I18N.L("SPIRITS_AND_E_COLI_INFECTION"), 0.2],
      ],
      liver: [
        [FL_I18N.L("SERIAL_KILLER_HEPATITIS_B"), 0.15],
        [FL_I18N.L("SPIRITS_AND_E_COLI_INFECTION"), 0.3],
      ],
      kidney: [
        [FL_I18N.L("SPIRITS_AND_E_COLI_INFECTION"), 0.3],
        [FL_I18N.L("SERIAL_KILLER_SALMONELLA"), 0.2],
      ],
      eye: [[FL_I18N.L("SERIAL_KILLER_SALMONELLA"), 0.15]],
      blood: [
        [FL_I18N.L("SERIAL_KILLER_HEPATITIS_B"), 0.25],
        ["HIV", 0.05],
      ],
    },
    Ae = {
      Kuru: FL_I18N.L("SERIAL_KILLER_YOUR_HANDS_WON_T_STOP"),
      "Creutzfeldt-Jakob Disease":
        FL_I18N.L("SERIAL_KILLER_YOU_KEEP_FORGETTING_WHERE_YOU"),
    },
    Ce = {
      Trichinosis: FL_I18N.L("SERIAL_KILLER_YOUR_MUSCLES_ACHE_YOUR_FACE"),
      "E. coli Infection": FL_I18N.L("SERIAL_KILLER_YOU_VE_HAD_TERRIBLE_STOMACH"),
      Salmonella: FL_I18N.L("SERIAL_KILLER_YOU_VE_BEEN_THROWING_UP"),
      "Food Poisoning": FL_I18N.L("SERIAL_KILLER_YOU_VE_BEEN_THROWING_UP_2"),
      Tapeworm: FL_I18N.L("SERIAL_KILLER_YOU_RE_ALWAYS_HUNGRY_BUT"),
      "Hepatitis B": FL_I18N.L("HEALTH_AND_YOUR_SKIN_AND_EYES_HAVE"),
      Tuberculosis: FL_I18N.L("SERIAL_KILLER_YOU_CAN_T_STOP_COUGHING"),
      HIV: FL_I18N.L("SERIAL_KILLER_YOU_DON_T_FEEL_ANY"),
    },
    He = [
      {
        t: FL_I18N.L("SERIAL_KILLER_EAT_IT_RAW"),
        germs: 1.6,
        happy: [4, 10],
        lines: [
          "You ate the {o} raw, standing over the kitchen sink.",
          "You didn't bother cooking the {o}. You couldn't wait.",
        ],
      },
      {
        t: FL_I18N.L("SERIAL_KILLER_COOK_IT_WELL_DONE"),
        germs: 0.25,
        happy: [2, 6],
        lines: [
          "You cooked the {o} until it was well done and ate it at the kitchen table.",
          "You grilled the {o} with salt and pepper. It tasted like nothing you've ever had.",
        ],
      },
      {
        t: FL_I18N.L("SERIAL_KILLER_MAKE_A_FANCY_DINNER"),
        germs: 0.4,
        happy: [6, 12],
        cost: [80, 400],
        lines: [
          "You set the table with candles and fine wine, and served the {o} with fava beans.",
          "You prepared the {o} like a five-star chef and ate alone by candlelight.",
        ],
      },
    ],
    Le = (e) => state.age - (e.at ?? e.storedAt ?? state.age),
    Me = (e) => 1 === Le(e),
    xe = (e) => Le(e) >= 2,
    Be = (e) => !!e.rotten || state.age - (e.at ?? state.age) >= 1,
    je = (e) =>
      xe(e) ? [] : fo.filter((t) => t.max - ((e.taken || {})[t.k] || 0) - ((e.ruined || {})[t.k] || 0) > 0),
    Ne = (e, t) =>
      e.replaceWith(
        xe(t)
          ? Object.assign(document.createElement("img"), { src: o("skull"), className: "face" })
          : npcFace(t.look, t.g, t.age, "sad", "face"),
      ),
    Pe = (e) => (xe(e) ? FL_I18N.L("SERIAL_KILLER_JUST_A_SKELETON_NOW") : Me(e) ? FL_I18N.L("SERIAL_KILLER_ROTTING") : FL_I18N.L("SERIAL_KILLER_STILL_FRESH"));
  function Fe(t) {
    const a = e(),
      r = wo();
    if (
      ((N = () => Fe(t)),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_CANNIBALISM_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => (t ? Fe() : U())),
      t)
    ) {
      const e = je(t);
      return (
        (sList.innerHTML =
          `<div class="row" style="height:auto;min-height:76px;padding-top:8px;padding-bottom:8px"><i class="skf"></i><div class="t"><b>${l(t)} <em>(Age ${t.age})</em></b><span>${xe(t) ? FL_I18N.L("SERIAL_KILLER_NOTHING_LEFT_BUT_BONES") : Me(t) ? FL_I18N.L("SERIAL_KILLER_IT_S_STARTING_TO_ROT") : FL_I18N.L("SERIAL_KILLER_STILL_FRESH_2")}</span></div></div><div class="sec">${FL_I18N.L("SERIAL_KILLER_WHAT_S_LEFT")}</div>` +
          (e.length
            ? e
                .map((e) =>
                  V(`data-eo="${e.k}"`, e.ico, e.t, Me(t) ? FL_I18N.L("SERIAL_KILLER_ROTTEN_YOU_WILL_GET_SICK") : FL_I18N.L("ERA_ACTIVITIES_FRESH"), DOTS),
                )
                .join("")
            : `<div class="row dis"><img src="${o(xe(t) ? "skull" : "plate")}"><div class="t"><b>${xe(t) ? FL_I18N.L("SERIAL_KILLER_JUST_A_SKELETON") : FL_I18N.L("SERIAL_KILLER_NOTHING_LEFT")}</b><span>${xe(t) ? FL_I18N.L("SERIAL_KILLER_TIME_TOOK_THE_REST_THERE") : FL_I18N.L("SERIAL_KILLER_THERE_S_NOTHING_LEFT_ON")}</span></div></div>`)),
        Ne(sList.querySelector("i.skf"), t),
        (sList.scrollTop = 0),
        void sList.querySelectorAll("[data-eo]").forEach(
          (e) =>
            (e.onclick = () => {
              play("choice"),
                Ee({
                  k: e.dataset.eo,
                  q: Me(t) ? rint(20, 45) : rint(60, 95),
                  from: l(t),
                  age: t.age,
                  body: t,
                  rot: Me(t),
                });
            }),
        )
      );
    }
    const i = [...(a.body ? [a.body] : []), ...Ke()];
    (sList.innerHTML =
      `<div class="row" style="height:auto;padding:10px 16px"><img src="${o("mouth")}"><div class="t"><span>${FL_I18N.L("SERIAL_KILLER_SOME_OF_THIS_CAN_MAKE")}</span></div></div>` +
      (i.length
        ? `<div class="sec">${FL_I18N.L("SERIAL_KILLER_BODIES")}</div>` +
          i
            .map(
              (e, t) =>
                `<div class="row" data-eb="${t}"><i class="skf" data-i="${t}"></i><div class="t"><b>${l(e)} <em>(Age ${e.age})</em></b><span>${e === a.body ? FL_I18N.L("SERIAL_KILLER_THE_BODY_YOU_JUST_KILLED") : FL_I18N.L("SERIAL_KILLER_HIDDEN_AT_HOME", { PE: Pe(e) })}${xe(e) ? "" : FL_I18N.L("SERIAL_KILLER_PART_LEFT", { LENGTH: je(e).length, VALUE: 1 === je(e).length ? "" : "s" })}</span></div>${CHEV}</div>`,
            )
            .join("")
        : "") +
      (r.length
        ? `<div class="sec">${FL_I18N.L("SERIAL_KILLER_ON_ICE")}</div>` +
          r
            .map((e, t) => {
              const o = po(e.k);
              return `<div class="row" data-eat="${t}"><img src="${o.ico}"><div class="t"><b>${o.t} <em>(from ${e.from})</em></b>${Be(e) ? `<span style="color:${n}">${FL_I18N.L("SERIAL_KILLER_ROTTEN_YOU_WILL_GET_SICK")}</span>` : sBar(FL_I18N.L("HOUSING_CARS_QUALITY"), e.q)}</div>${DOTS}</div>`;
            })
            .join("")
        : "") +
      (i.length || r.length
        ? ""
        : `<div class="row dis"><img src="${o("plate")}"><div class="t"><b>${FL_I18N.L("SERIAL_KILLER_NOTHING_TO_EAT")}</b><span>${a.targets.length ? FL_I18N.L("SERIAL_KILLER_YOUR_VICTIMS_ARE_STILL_ALIVE") : FL_I18N.L("SERIAL_KILLER_KILL_SOMEONE_FIRST_THEN_COME")}</span></div></div>`)),
      sList.querySelectorAll("i.skf").forEach((e) => Ne(e, i[+e.dataset.i])),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-eb]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Fe(i[+e.dataset.eb]);
          }),
      ),
      sList.querySelectorAll("[data-eat]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Ee(wo()[+e.dataset.eat]);
          }),
      );
  }
  function Ee(t) {
    const a = po(t.k);
    y({
      iconSrc: o("mouth"),
      title: FL_I18N.L("SERIAL_KILLER_CANNIBALISM"),
      close: !0,
      surprise: !0,
      lead: `${t.body ? FL_I18N.L("SERIAL_KILLER_YOU_RE_ABOUT_TO_EAT", { L: l(t.body), TO_LOWER_CASE: a.t.toLowerCase(), VALUE: t.rot ? FL_I18N.L("SERIAL_KILLER_AND_IT_S_BEEN_ROTTING") : "" }) : FL_I18N.L("SERIAL_KILLER_YOU_HAVE_FROM_ON_ICE", { H: h(a.t), TO_LOWER_CASE: a.t.toLowerCase(), FROM: t.from, VALUE: Be(t) ? FL_I18N.L("SERIAL_KILLER_BUT_IT_S_GONE_ROTTEN") : "" })}<br><br>${FL_I18N.L("SERIAL_KILLER_HOW_WILL_YOU_PREPARE_IT", { VALUE: t.rot || (!t.body && Be(t)) ? `${FL_I18N.L("SERIAL_KILLER_NO_AMOUNT_OF_COOKING_WILL")}<br><br>` : "" })}`,
      choices: He.map((o) => [
        o.t,
        () =>
          (function (t, o) {
            const a = e(),
              n = po(t.k),
              r = n.t.toLowerCase();
            if (o.cost) {
              const e = rint(...o.cost);
              if (state.money < e)
                return notice(
                  FL_I18N.L("CRIME_AND_BROKE"),
                  FL_I18N.L("SERIAL_KILLER_YOU_CAN_T_AFFORD_THE"),
                  null,
                  !0,
                );
              state.money -= e;
            }
            if (t.body) {
              const e = (t.body.taken ||= {});
              e[t.k] = (e[t.k] || 0) + 1;
            } else So(t);
            (a.eaten = (a.eaten || 0) + 1),
              (a.ate ||= []).push(t.from),
              (f(t.from).eaten ||= []).push(n.t),
              (state.stats.Happiness = clamp(state.stats.Happiness + rint(...o.happy))),
              g(1),
              renderStats(),
              say(FL_I18N.L("SERIAL_KILLER_I_ATE_FROM", { H: h(n.t), R: r, FROM: t.from }));
            const i = [],
              s = [],
              d = t.rot || (!t.body && Be(t));
            for (const [e, n, r] of Se[t.k] || [])
              hasIll(e) ||
                (a.later || []).some((t) => t.name === e) ||
                (chance(Math.min(0.9, n * (r ? 1 : o.germs * (d ? 1.6 : 1)))) && (r ? s : i).push(e));
            if (d && !i.length) {
              const e = [
                ...(Se[t.k] || []).filter((e) => !e[2]).map((e) => e[0]),
                FL_I18N.L("MY_JOB_FOOD_POISONING"),
                FL_I18N.L("SERIAL_KILLER_SALMONELLA"),
                FL_I18N.L("SPIRITS_AND_E_COLI_INFECTION"),
              ].filter((e) => !hasIll(e));
              e.length && i.push(e[0]);
            }
            for (const e of s) (a.later ||= []).push({ name: e, at: state.age + rint(2, 6) });
            for (const e of i)
              ills().push({
                name: e,
                drain: rint(...(MED[e].drain || [1, 3])),
                known: !0,
                since: state.age,
                heal: MED[e].fatal || MED[e].chronic ? null : state.age + rint(1, 2),
              });
            1 === a.eaten &&
              "function" == typeof showAchievement &&
              setTimeout(() => showAchievement(FL_I18N.L("SERIAL_KILLER_ACQUIRED_TASTE"), FL_I18N.L("SERIAL_KILLER_EAT_A_PART_OF_ONE")), 700);
            F(FL_I18N.L("KID_EVENTS_DINNER"), any(o.lines).replace(/\{o\}/g, r), b(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness)),
              i.forEach((e) =>
                queuePopup(() => {
                  (state.stats.Health = clamp(state.stats.Health - rint(3, 10))),
                    renderStats(),
                    say(FL_I18N.L("SERIAL_KILLER_I_GOT_FROM_EATING_HUMAN", { ILL_WORD: illWord(e) })),
                    illnessCard(
                      "health/face-sick.png",
                      e,
                      `${Ce[e] || FL_I18N.L("SERIAL_KILLER_YOU_FEEL_AWFUL")}<br><br>${FL_I18N.L("HEALTH_AND_YOU_ARE_SUFFERING_FROM", { ILL_WORD: illWord(e), VALUE: MED[e].fatal >= 0.5 ? `<br><br>${FL_I18N.L("HEALTH_AND_THIS_IS_SERIOUS_YOU_SHOULD")}` : "" })}`,
                    );
                }),
              );
          })(t, o),
      ]),
    });
  }
  function De() {
    const t = e(),
      o = (t.later || []).filter((e) => state.age >= e.at);
    if (o.length) {
      t.later = t.later.filter((e) => !o.includes(e));
      for (const { name: e } of o)
        hasIll(e) ||
          (ills().push({
            name: e,
            drain: rint(...MED[e].drain),
            known: !0,
            warned: !0,
            since: state.age,
            heal: null,
          }),
          (state.stats.Health = clamp(state.stats.Health - rint(8, 15))),
          renderStats(),
          say(FL_I18N.L("SERIAL_KILLER_I_WAS_DIAGNOSED_WITH_YEARS", { ILL_WORD: illWord(e) })),
          queuePopup(() =>
            illnessCard(
              "health/face-sick.png",
              e,
              `${Ae[e]}<br><br>${FL_I18N.L("SERIAL_KILLER_YOU_ARE_SUFFERING_FROM_IT", { ILL_WORD: illWord(e) })}<br><br>${FL_I18N.L("SERIAL_KILLER_THERE_IS_ALMOST_NO_CURE")}`,
            ),
          ));
    }
  }
  function We(t, a) {
    const n = e();
    if (!n || n.cannibal || !n.eaten || state.dead) return;
    (n.cannibal = !0), (n.cannibalPending = !1);
    const i = n.media;
    (n.media = chance(0.5)
      ? FL_I18N.L("SERIAL_KILLER_THE_CANNIBAL", { CITY: state.city || any($) })
      : any([FL_I18N.L("SERIAL_KILLER_THE_CANNIBAL_KILLER"), FL_I18N.L("SERIAL_KILLER_THE_HUNGRY_KILLER"), FL_I18N.L("SERIAL_KILLER_THE_DINNER_PARTY_KILLER"), FL_I18N.L("SERIAL_KILLER_THE_CANNIBAL_2")])),
      (n.famous = !0),
      g(15),
      W(12),
      renderStats(),
      w("bodyfound"),
      say(FL_I18N.L("SERIAL_KILLER_THE_MEDIA_STARTED_CALLING_ME", { MEDIA: n.media }));
    const s =
      "arrest" === t
        ? FL_I18N.L("SERIAL_KILLER_AFTER_YOUR_ARREST_INVESTIGATORS_FOUND")
        : "raid" === t
          ? FL_I18N.L("SERIAL_KILLER_THE_POLICE_FOUND_MORE_THAN")
          : FL_I18N.L("SERIAL_KILLER_INVESTIGATORS_FOUND_ORGANS_MISSING_FROM", { L: a ? l(a) : "a victim" });
    queuePopup(() =>
      y({
        tag: FL_I18N.L("CRIME_AND_BREAKING_NEWS"),
        iconSrc: o("newspaper"),
        title: FL_I18N.L("SERIAL_KILLER_CANNIBAL_KILLER"),
        lead: `${s}<br><br>${FL_I18N.L("SERIAL_KILLER_THE_MEDIA_IS_CALLING_YOU", { VALUE: i ? FL_I18N.L("SERIAL_KILLER_THE_HAS_A_NEW_NAME", { I: i }) : "", MEDIA: n.media })}`,
        bars: [
          [FL_I18N.L("CRIME_AND_NOTORIETY"), n.notice, r],
          [FL_I18N.L("SETUP_AND_FAME"), n.fame, "#e8b500"],
        ],
        ok: () => P(),
      }),
    );
  }
  const Re = () => (state.props || []).filter((e) => !e.country || e.country === state.country),
    Oe = () => Re().length > 0,
    qe = () => {
      const e = Re()[0];
      return e ? FL_I18N.L("SERIAL_KILLER_YOUR_AT", { TO_LOWER_CASE: e.name.toLowerCase(), ADDR: e.addr }) : FL_I18N.L("SERIAL_KILLER_YOUR_HOME");
    },
    Ge = () => (state.props || []).some((e) => e.country && e.country !== state.country),
    Ke = () => (e().stored ||= []),
    ze = () => Ke().length + e().trophies.length;
  function Ve(e) {
    w("fail"),
      notice(
        FL_I18N.L("SERIAL_KILLER_NOWHERE_TO_HIDE_IT"),
        (Ge()
          ? FL_I18N.L("SERIAL_KILLER_YOUR_HOUSE_IS_IN_ANOTHER")
          : any([
              FL_I18N.L("SERIAL_KILLER_YOU_DON_T_OWN_A_2"),
              FL_I18N.L("SERIAL_KILLER_YOU_DON_T_HAVE_A_2"),
              FL_I18N.L("SERIAL_KILLER_WITHOUT_A_HOUSE_OF_YOUR"),
            ])) + `<br><br>${FL_I18N.L("SERIAL_KILLER_YOU_HAVE_NO_CHOICE_BUT")}`,
        e || (() => $e()),
        !0,
      );
  }
  function Ue() {
    const t = e(),
      o = t.body;
    return o
      ? Oe()
        ? (Ke().push({ ...o, storedAt: state.age, country: state.country }),
          (t.body = null),
          (f(l(o)).home = !0),
          g(rint(2, 4)),
          w("house"),
          say(FL_I18N.L("SERIAL_KILLER_I_HID_S_BODY_AT", { L: l(o), QE: qe() })),
          void F(
            FL_I18N.L("SERIAL_KILLER_HIDDEN_AT_HOME_2"),
            u(
              any([
                "You wrapped {n} in plastic and hid {him} in the basement.",
                "You stuffed {n} into the chest freezer in the garage.",
                "{n} is under the floorboards now.",
                "You sealed {n} inside the crawl space and covered the entrance with boxes.",
                "You hid {n} behind a fake wall in the closet.",
              ]),
              o,
            ) + `<br><br>${FL_I18N.L("SERIAL_KILLER_AS_LONG_AS_NOBODY_COMES")}`,
            b(FL_I18N.L("SERIAL_KILLER_RAID_RISK"), Math.min(100, 20 + 8 * ze()), n),
          ))
        : Ve()
      : U();
  }
  function Je() {
    const t = e();
    (N = Je),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_YOUR_HOME_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => U());
    const a = Ke();
    (sList.innerHTML =
      `<div class="row" style="height:auto;padding:10px 16px"><div class="t"><span>${FL_I18N.L("SERIAL_KILLER_EVERY_YEAR_A_BODY_STAYS", { QE: qe() })}</span></div></div>` +
      (a.length
        ? `<div class="sec">${FL_I18N.L("SERIAL_KILLER_HIDDEN_BODIES")}</div>` +
          a
            .map(
              (e, t) =>
                `<div class="row" data-hb="${t}"><i class="skf" data-i="${t}"></i><div class="t"><b>${l(e)} <em>(Age ${e.age})</em></b><span>${FL_I18N.L("SERIAL_KILLER_HIDDEN", { L: state.age - e.storedAt == 0 ? FL_I18N.L("WAR_AND_THIS_YEAR") : FL_I18N.L("SERIAL_KILLER_YEAR_AGO", { VALUE: state.age - e.storedAt, VALUE_2: state.age - e.storedAt > 1 ? "s" : "" }), PE: Pe(e) })}</span></div>${CHEV}</div>`,
            )
            .join("")
        : "") +
      (t.trophies.length
        ? `<div class="sec">${FL_I18N.L("SERIAL_KILLER_TAXIDERMIES")}</div>` +
          V(
            'data-sk2="trophy"',
            o("mummy"),
            FL_I18N.L("SERIAL_KILLER_TAXIDERMIES"),
            FL_I18N.L("SERIAL_KILLER_ON_DISPLAY_THE_POLICE_WOULD", { LENGTH: t.trophies.length }),
            CHEV,
          )
        : "")),
      sList.querySelectorAll("i.skf").forEach((e) => Ne(e, a[+e.dataset.i])),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-hb]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice");
            const o = a[+e.dataset.hb];
            return t.body
              ? notice(FL_I18N.L("SERIAL_KILLER_ONE_AT_A_TIME"), FL_I18N.L("SERIAL_KILLER_DEAL_WITH_FIRST", { L: l(t.body) }), null, !0)
              : o.country && o.country !== state.country
                ? notice(
                    FL_I18N.L("RELATIONSHIPS_AND_TOO_FAR_AWAY"),
                    FL_I18N.L("SERIAL_KILLER_IS_HIDDEN_AT_YOUR_OLD", { L: l(o), COUNTRIES: (COUNTRIES[o.country] || [o.country])[0] }),
                    null,
                    !0,
                  )
                : (a.splice(a.indexOf(o), 1),
                  (t.body = { ...o }),
                  say(FL_I18N.L("SERIAL_KILLER_I_DUG_S_BODY_BACK", { L: l(o) })),
                  void $e());
          }),
      );
    const n = sList.querySelector("[data-sk2]");
    n &&
      (n.onclick = () => {
        play("choice"), Co();
      });
  }
  const _e = [
      FL_I18N.L("SERIAL_KILLER_A_NEIGHBOR_CALLED_IN_A"),
      FL_I18N.L("SERIAL_KILLER_THE_PEOPLE_NEXT_DOOR_REPORTED"),
      FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBOR_TOLD_THE_POLICE"),
      FL_I18N.L("SERIAL_KILLER_A_MAIL_CARRIER_REPORTED_FLIES"),
      FL_I18N.L("SERIAL_KILLER_A_KID_ON_YOUR_STREET"),
      FL_I18N.L("SERIAL_KILLER_THE_GAS_COMPANY_REPORTED_A"),
      FL_I18N.L("SERIAL_KILLER_AN_ANONYMOUS_TIP_LINE_CALLER"),
      FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBOR_S_DOG_WON"),
      FL_I18N.L("SERIAL_KILLER_A_WELLNESS_CHECK_WAS_CALLED"),
      FL_I18N.L("SERIAL_KILLER_THE_POLICE_GOT_A_SEARCH"),
      FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBORS_REPORTED_SCREAMING_COMING"),
      FL_I18N.L("SERIAL_KILLER_A_DELIVERY_DRIVER_SMELLED_SOMETHING"),
      FL_I18N.L("SERIAL_KILLER_A_HOME_INSPECTOR_FOR_THE"),
      FL_I18N.L("SERIAL_KILLER_YOUR_EX_CALLED_THE_POLICE"),
    ],
    Qe = [
      FL_I18N.L("SERIAL_KILLER_THE_OFFICERS_FOUND_EVERYTHING_YOU"),
      FL_I18N.L("SERIAL_KILLER_A_CADAVER_DOG_WENT_STRAIGHT"),
      FL_I18N.L("SERIAL_KILLER_AN_OFFICER_PULLED_UP_THE"),
      FL_I18N.L("SERIAL_KILLER_THEY_OPENED_THE_CHEST_FREEZER"),
      FL_I18N.L("SERIAL_KILLER_ONE_OF_THE_OFFICERS_THREW"),
    ];
  function Xe() {
    const t = e(),
      o = ze();
    if (!o || state.prison || state.dead) return;
    const i = rint(3, 9),
      s = () => {
        const e = o,
          a = Math.max(t.unsolved, e);
        (t.stored = []),
          (t.trophies = []),
          (t.unsolved = a),
          (t.cannibalWhy = "raid"),
          g(30),
          W(6 + 3 * e),
          setTimeout(() => crimeSnd(FL_I18N.L("FAMILY_EVENTS_SCREAM")), 300),
          say(FL_I18N.L("SERIAL_KILLER_THE_POLICE_RAIDED_MY_HOME", { VALUE: 1 === e ? "a body" : `${e} bodies` })),
          notice(
            FL_I18N.L("SERIAL_KILLER_BODIES_FOUND"),
            `${any(Qe)}<br><br>${FL_I18N.L("SERIAL_KILLER_THEY_FOUND_AT", { VALUE: 1 === e ? "a body" : `${e} bodies`, QE: qe() })}`,
            () => G(),
            !0,
          );
      },
      d = (e) => {
        g(rint(10, 18)),
          say(e),
          F(
            FL_I18N.L("SERIAL_KILLER_NOTHING_FOUND"),
            e.replace(/^I /, "You ").replace(/ my /g, " your "),
            b(FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r),
          );
      };
    crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
      y({
        iconSrc: a("1f6a8"),
        title: FL_I18N.L("SERIAL_KILLER_POLICE_RAID"),
        surprise: !0,
        lead: `${any(_e)}<br><br>${FL_I18N.L("SERIAL_KILLER_OFFICERS_ARE_AT_YOUR_DOOR", { NUM_WORDS: NUM_WORDS[i], QE: qe() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        bars: [[FL_I18N.L("SERIAL_KILLER_BODIES_AT_HOME"), Math.min(100, 20 * o), n]],
        choices: [
          [
            FL_I18N.L("SERIAL_KILLER_LET_THEM_SEARCH"),
            () => {
              if (mods.neverCaught || chance(0.12))
                return d(FL_I18N.L("SERIAL_KILLER_THE_POLICE_SEARCHED_MY_HOUSE"));
              s();
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_STALL_THEM_AT_THE_DOOR"),
            () => {
              if (chance(0.35))
                return (
                  (t.stored = t.stored.slice(0, Math.max(0, t.stored.length - 1))),
                  d(FL_I18N.L("SERIAL_KILLER_I_STALLED_THE_POLICE_LONG"))
                );
              say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_STALL_THE")),
                notice(
                  FL_I18N.L("SERIAL_KILLER_PUSHED_PAST"),
                  FL_I18N.L("SERIAL_KILLER_THE_OFFICERS_SHOVED_YOU_ASIDE"),
                  () => (mods.neverCaught ? d(FL_I18N.L("SERIAL_KILLER_THE_POLICE_SEARCHED_EVERYWHERE_BUT")) : s()),
                  !0,
                );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_RUN_OUT_THE_BACK"),
            () => {
              if (chance(0.3))
                return (
                  g(25),
                  say(FL_I18N.L("SERIAL_KILLER_I_RAN_OUT_THE_BACK")),
                  void notice(
                    FL_I18N.L("CARTEL_RAN"),
                    `${FL_I18N.L("SERIAL_KILLER_YOU_SPRINTED_OUT_THE_BACK")}<br><br>${FL_I18N.L("SERIAL_KILLER_THE_POLICE_FOUND_WHAT_WAS")}`,
                    () => {
                      mods.neverCaught || s();
                    },
                    !0,
                  )
                );
              say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_RUN_FROM")),
                notice(
                  FL_I18N.L("CRIME_AND_TACKLED"),
                  FL_I18N.L("SERIAL_KILLER_AN_OFFICER_TACKLED_YOU_BEFORE"),
                  () => (mods.neverCaught ? d(FL_I18N.L("SERIAL_KILLER_SOMEHOW_THE_POLICE_FOUND_NOTHING")) : s()),
                  !0,
                );
            },
          ],
          [
            FL_I18N.L("COUNTERFEIT_BURN_THE_EVIDENCE"),
            () => {
              if (chance(0.4))
                return (
                  (t.stored = []),
                  (t.trophies = []),
                  d(
                    FL_I18N.L("SERIAL_KILLER_I_SET_THE_BASEMENT_ON"),
                  )
                );
              (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                hurt(),
                renderStats(),
                say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_BURN_THE")),
                notice(
                  FL_I18N.L("SERIAL_KILLER_PUT_OUT"),
                  FL_I18N.L("SERIAL_KILLER_THE_FIRE_DEPARTMENT_PUT_OUT"),
                  () => (mods.neverCaught ? d(FL_I18N.L("SERIAL_KILLER_THE_FIREFIGHTERS_MISSED_IT_ALL")) : s()),
                  !0,
                );
            },
          ],
        ],
      });
  }
  const Ze = 5,
    et = (e) => !(!e.learned && null == e.did.invest),
    tt = () => {
      const t = e().sleeps;
      return Ze - (t && t.age === state.age ? t.n : 0);
    },
    ot = [
      FL_I18N.L("SERIAL_KILLER_YOU_DREAMED_ABOUT_YOUR_FIRST"),
      FL_I18N.L("SERIAL_KILLER_YOU_DREAMED_SOMEONE_WAS_STANDING"),
      FL_I18N.L("SERIAL_KILLER_YOU_DREAMED_THE_POLICE_WERE"),
      FL_I18N.L("SERIAL_KILLER_YOU_SLEPT_LIKE_A_BABY"),
      FL_I18N.L("SERIAL_KILLER_YOU_DREAMED_ABOUT_ALL_THE"),
      FL_I18N.L("SERIAL_KILLER_YOU_WOKE_UP_IN_A"),
      FL_I18N.L("SERIAL_KILLER_YOU_DREAMED_YOU_WERE_BEING"),
      FL_I18N.L("SERIAL_KILLER_YOU_DIDN_T_DREAM_AT"),
      FL_I18N.L("SERIAL_KILLER_YOU_DREAMED_ABOUT_THE_SOUND"),
      FL_I18N.L("SERIAL_KILLER_YOU_WOKE_UP_FEELING_RESTED"),
    ];
  function at() {
    const t = e();
    if (!tt())
      return notice(
        FL_I18N.L("SERIAL_KILLER_WIDE_AWAKE"),
        FL_I18N.L("SERIAL_KILLER_YOU_VE_ALREADY_SLEPT_THROUGH", { ZE: Ze }),
        null,
        !0,
      );
    const a = t.sleeps && t.sleeps.age === state.age ? t.sleeps : { age: state.age, n: 0 };
    a.n++, (t.sleeps = a);
    for (const e of t.targets)
      null != e.did.invest && (e.learned = !0), (e.did = null != e.did.exec ? { exec: e.did.exec } : {});
    (state.stats.Health = clamp(state.stats.Health + rint(0, 2))),
      (state.stats.Happiness = clamp(state.stats.Happiness + rint(0, 3))),
      g(-rint(0, 2)),
      renderStats(),
      say(FL_I18N.L("SERIAL_KILLER_I_SLEPT_THROUGH_THE_DAY")),
      y({
        iconSrc: o("zzz"),
        title: FL_I18N.L("WAR_EVENTS_SLEEP"),
        lead: `${FL_I18N.L("SERIAL_KILLER_YOU_SLEPT_THROUGH_THE_DAY")}<br><br>${any(ot)}<br><br>${FL_I18N.L("SERIAL_KILLER_IT_S_A_NEW_DAY")}`,
        rows: [[FL_I18N.L("SERIAL_KILLER_DAYS_LEFT_THIS_YEAR"), tt()]],
        ok: () => P(),
      });
  }
  document.head.insertAdjacentHTML(
    "beforeend",
    "<style>.sk-sketch{display:block;width:150px;height:150px;margin:4px auto 14px;filter:grayscale(1) contrast(1.7) brightness(1.15);background:#f4f1ea;border:3px solid #3b3b3b;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,.25)}</style>",
  );
  const nt = '<canvas class="sk-sketch" width="250" height="250"></canvas>',
    rt = () =>
      setTimeout(() => {
        const e = ev.querySelector("canvas.sk-sketch"),
          t = document.querySelector(".phone > .profile canvas.avatar");
        if (e && t) {
          const o = e.getContext("2d");
          (o.fillStyle = "#f4f1ea"), o.fillRect(0, 0, 250, 250), o.drawImage(t, 0, 0);
        }
      }, 30);
  function it() {
    const t = e();
    t.sketch ||
      state.dead ||
      state.prison ||
      ((t.sketch = !0),
      g(rint(12, 18)),
      renderStats(),
      w("bodyfound"),
      say(FL_I18N.L("SERIAL_KILLER_THE_POLICE_RELEASED_A_SKETCH")),
      y({
        iconSrc: o("pencil"),
        title: FL_I18N.L("SERIAL_KILLER_POLICE_SKETCH"),
        lead: `${FL_I18N.L("SERIAL_KILLER_SURVIVED_AND_THEY_ALL_WENT", { NT: nt, L: t.spotted >= 4 ? FL_I18N.L("SERIAL_KILLER_YOUR_VICTIMS") : FL_I18N.L("SERIAL_KILLER_THREE_OF_YOUR_VICTIMS") })}<br><br>${FL_I18N.L("SERIAL_KILLER_THE_POLICE_PUT_TOGETHER_A")}`,
        rows: [[FL_I18N.L("SERIAL_KILLER_SURVIVORS_WHO_TALKED"), t.spotted || 3]],
        bars: [[FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r]],
        ok: () => P(),
      }),
      rt());
  }
  function st() {
    const t = e();
    if (!t || t.fbi || state.dead || state.prison) return;
    if (((t.fbiAt ||= rint(10, 30)), t.kills < t.fbiAt)) return;
    (t.fbi = !0), (t.sketch = !0), (t.notice = Math.max(t.notice, 60)), W(15), renderStats();
    const a = 1e4 * rint(10, 100);
    say(FL_I18N.L("SERIAL_KILLER_AFTER_MURDERS_THE_FBI_ADDED", { KILLS: t.kills })),
      queuePopup(() => {
        w("detective"),
          setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 600),
          y({
            tag: "FBI",
            iconSrc: o("detective"),
            title: FL_I18N.L("SERIAL_KILLER_TEN_MOST_WANTED"),
            lead: `${FL_I18N.L("SERIAL_KILLER_AFTER_MURDERS_THE_FBI_HAS", { NT: nt, KILLS: t.kills })}<br><br>${FL_I18N.L("SERIAL_KILLER_YOUR_SKETCH_IS_ON_EVERY")}`,
            rows: [
              [FL_I18N.L("SERIAL_KILLER_WANTED_FOR"), FL_I18N.L("SERIAL_KILLER_COUNTS_OF_MURDER", { KILLS: t.kills })],
              [FL_I18N.L("SERIAL_KILLER_ALIAS"), t.media || t.nick],
              [FL_I18N.L("VAMPIRE_REWARD"), usd(a)],
            ],
            bars: [[FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r]],
            ok: () => P(),
          }),
          rt();
      });
  }
  const dt = verdict;
  verdict = function (t, o) {
    const a = e();
    return a && a.on && a.trial && t.crime === a.trial && !mods.alwaysWinCourt
      ? (function (t, o) {
          const a = e(),
            n = Math.max(1, murderCount(t.crime));
          if (
            ((a.trial = null),
            say(
              "guilty" === o ? FL_I18N.L("CRIME_AND_I_PLEAD_GUILTY") : "nc" === o ? FL_I18N.L("CRIME_AND_I_PLEAD_NO_CONTEST") : FL_I18N.L("CRIME_AND_I_PLEAD_NOT_GUILTY"),
            ),
            crimeSnd(FL_I18N.L("BUSINESSES_AND_STAMP")),
            "not" === o && chance(Math.min(0.1, 0.15 * (t.q + t.lean))))
          )
            return (
              say(FL_I18N.L("SERIAL_KILLER_SOMEHOW_I_WAS_FOUND_NOT", { CRIME: t.crime })),
              setTimeout(
                () =>
                  jCard({
                    iconSrc: "prison/gavel.png",
                    title: FL_I18N.L("CRIME_AND_NOT_GUILTY"),
                    lead: `${FL_I18N.L("SERIAL_KILLER_AGAINST_ALL_ODDS_THE_JURY", { CRIME: t.crime })}<br><br>${FL_I18N.L("SERIAL_KILLER_THE_WHOLE_COUNTRY_IS_OUTRAGED")}`,
                    ok: () => {
                      g(20), W(10), renderStats();
                    },
                  }),
                350,
              )
            );
          (a.cannibalChecked = !0),
            say(
              "guilty" === o
                ? FL_I18N.L("SERIAL_KILLER_THE_JUDGE_ACCEPTED_MY_GUILTY")
                : FL_I18N.L("SERIAL_KILLER_THE_JURY_FOUND_ME_GUILTY", { CRIME: t.crime }),
            );
          const i = t.mood || { d: 0, out: 0 },
            s = () => {
              const s = "guilty" === o ? 0.85 : "nc" === o ? 0.92 : 1,
                d = t.dp
                  ? Math.max(
                      0,
                      Math.min(
                        0.95,
                        (0.4 + 0.08 * n + a.notice / 400 + (a.cannibal ? 0.1 : 0) + (a.fbi ? 0.1 : 0)) *
                          s *
                          (1 - 0.3 * t.q) *
                          (t.pd ? 1.1 : 1) +
                          i.d,
                      ),
                    )
                  : 0,
                l = chance(d),
                h = !l && chance(Math.max(0, 0.03 + ("guilty" === o ? 0.03 : 0) + 0.04 * t.q - i.d / 2)),
                u = l ? 99 : h ? Math.max(15, rint(t.lo, t.lo + 10)) : 99,
                c = {
                  crime: t.crime,
                  years: u,
                  served: 0,
                  name: FL_I18N.L("SERIAL_KILLER_MAX_SECURITY_PRISON", { ANY: any(PRISON_WORDS) }),
                  sec: FL_I18N.L("CRIME_AND_MAXIMUM"),
                  juv: !1,
                  behavior: rint(40, 65),
                  respect: rint(85, 98),
                  gang: null,
                  job: null,
                  did: {},
                  killer: !0,
                  death: l ? { age: state.age + rint(2, 6), how: any(EXEC_METHODS) } : null,
                };
              W(Math.min(60, 5 * n + Math.round(a.notice / 3)));
              const m = l
                ? FL_I18N.L("CRIME_AND_DEATH_BY", { TO_LOWER_CASE: c.death.how.toLowerCase() })
                : u >= 99
                  ? FL_I18N.L("SERIAL_KILLER_LIFE_IN_PRISON_WITHOUT_PAROLE")
                  : FL_I18N.L("CRIME_AND_IN_PRISON", { YRS: yrs(u) });
              say(FL_I18N.L("SERIAL_KILLER_I_HAVE_BEEN_SENTENCED_TO", { M: m })),
                setTimeout(
                  () =>
                    (function (t, o, a, n) {
                      const r = e(),
                        i = [
                          r.cannibal
                            ? FL_I18N.L("SERIAL_KILLER_IN_THIRTY_YEARS_ON_THE")
                            : FL_I18N.L("SERIAL_KILLER_YOU_HAVE_SHOWN_THIS_COURT"),
                          a.d >= 0.1
                            ? FL_I18N.L("SERIAL_KILLER_YOUR_BEHAVIOR_IN_THIS_COURTROOM")
                            : a.d < 0
                              ? FL_I18N.L("SERIAL_KILLER_I_NOTED_YOUR_APOLOGY_IT")
                              : FL_I18N.L("SERIAL_KILLER_YOU_SAT_THERE_WHILE_THESE"),
                          t.death
                            ? FL_I18N.L("SERIAL_KILLER_THE_STATE_WILL_CARRY_OUT")
                            : t.years >= 99
                              ? FL_I18N.L("SERIAL_KILLER_YOU_WILL_DIE_IN_PRISON")
                              : FL_I18N.L("SERIAL_KILLER_I_AM_BOUND_BY_THE"),
                        ];
                      y({
                        tag: FL_I18N.L("SERIAL_KILLER_SENTENCING"),
                        iconSrc: "prison/gavel.png",
                        title: FL_I18N.L("SERIAL_KILLER_THE_JUDGE"),
                        lead: `"${i.join(" ")}"<br><br>${FL_I18N.L("SERIAL_KILLER_THE_JUDGE_SENTENCED_YOU_TO", { O: o })}`,
                        ok: () => {
                          crimeSnd(FL_I18N.L("BUSINESSES_AND_STAMP")), n();
                        },
                      });
                    })(c, m, i, () =>
                      (function (t, o, a) {
                        const n = e();
                        Math.max(1, murderCount(t.crime));
                        n.media || (n.media = D());
                        const i = n.nickFound ?? (n.nickFound = chance((n.interviews || 0) > 0 ? 0.7 : 0.2));
                        let s = null;
                        n.eaten &&
                          (n.cannibal ||
                            n.cannibalChecked ||
                            !chance(0.6) ||
                            ((n.cannibal = !0),
                            (n.media = chance(0.5)
                              ? FL_I18N.L("SERIAL_KILLER_THE_CANNIBAL", { CITY: state.city || any($) })
                              : FL_I18N.L("SERIAL_KILLER_THE_CANNIBAL_KILLER")),
                            g(10),
                            W(10)),
                          (n.cannibalPending = !1),
                          (s = [
                            FL_I18N.L("SERIAL_KILLER_CANNIBALISM"),
                            n.cannibal ? FL_I18N.L("SERIAL_KILLER_DISCOVERED_THE_WHOLE_WORLD_KNOWS") : FL_I18N.L("SERIAL_KILLER_THEY_NEVER_FOUND_OUT"),
                          ]),
                          (n.cannibalChecked = !1));
                        const d = [
                            [
                              FL_I18N.L("CRIME_AND_SENTENCE"),
                              o.death
                                ? FL_I18N.L("CRIME_AND_DEATH_2", { HOW: o.death.how })
                                : o.years >= 99
                                  ? FL_I18N.L("SERIAL_KILLER_LIFE_WITHOUT_PAROLE")
                                  : yrs(o.years),
                            ],
                            ...(o.death ? [[FL_I18N.L("CRIME_AND_EXECUTION_DATE"), FL_I18N.L("CRIME_AND_BIRTHDAY", { ORD_N: ordN(o.death.age) })]] : []),
                            [FL_I18N.L("CRIME_AND_PRISON"), o.name],
                            [FL_I18N.L("SERIAL_KILLER_CHARGED_WITH"), capFirst(t.crime)],
                            [FL_I18N.L("SERIAL_KILLER_TOTAL_VICTIMS"), n.kills],
                            [FL_I18N.L("SERIAL_KILLER_BODIES_NEVER_FOUND"), Math.max(0, n.kills - n.found)],
                            ...(n.sold ? [[FL_I18N.L("SERIAL_KILLER_ORGANS_TRAFFICKED"), n.sold]] : []),
                            ...(n.eaten ? [[FL_I18N.L("SERIAL_KILLER_ORGANS_EATEN"), n.eaten]] : []),
                            ...(s ? [s] : []),
                            [FL_I18N.L("SERIAL_KILLER_PUBLIC_NICKNAME"), `"${n.media}"`],
                            [FL_I18N.L("SERIAL_KILLER_YOUR_NICKNAME"), i ? FL_I18N.L("SERIAL_KILLER_POLICE_FOUND_IT", { NICK: n.nick }) : FL_I18N.L("SERIAL_KILLER_NEVER_DISCOVERED")],
                          ],
                          l = `${FL_I18N.L("SERIAL_KILLER_YOU_HAVE_BEEN_CONVICTED_OF", { CRIME: t.crime, A: a })}<br><br>${FL_I18N.L("SERIAL_KILLER_THE_PUBLIC_KNOWS_YOU_AS", { VALUE: i ? FL_I18N.L("SERIAL_KILLER_INVESTIGATORS_FOUND_OUT_YOU_CALLED", { NICK: n.nick }) : FL_I18N.L("SERIAL_KILLER_THE_POLICE_NEVER_LEARNED_THAT", { NICK: n.nick }), MEDIA: n.media })}`;
                        jCard({
                          brick: !0,
                          iconSrc: "prison/sentence.png",
                          title: FL_I18N.L("CRIME_AND_GUILTY"),
                          lead: l,
                          rows: d,
                          bars: [
                            [FL_I18N.L("SETUP_AND_FAME"), n.fame, "#e8b500"],
                            [FL_I18N.L("CRIME_AND_NOTORIETY"), n.notice, r],
                          ],
                          ok: () => {
                            goToPrison(o),
                              say(FL_I18N.L("SERIAL_KILLER_EVERY_INMATE_IN_KNOWS_WHO", { NAME: o.name })),
                              setTimeout(xt, 900);
                          },
                        });
                      })(t, c, m),
                    ),
                  300,
                );
            };
          setTimeout(
            () =>
              y({
                tag: FL_I18N.L("BUSINESSES_AND_COURT"),
                iconSrc: "prison/gavel.png",
                title: "guilty" === o ? FL_I18N.L("SERIAL_KILLER_GUILTY_PLEA") : FL_I18N.L("SERIAL_KILLER_VERDICT"),
                lead: `${"guilty" === o ? FL_I18N.L("SERIAL_KILLER_THE_JUDGE_ACCEPTED_YOUR_GUILTY") : FL_I18N.L("SERIAL_KILLER_THE_JURY_FOREPERSON_STOOD_UP")}<br><br>${i.d >= 0.1 ? FL_I18N.L("SERIAL_KILLER_NOBODY_IN_THE_COURTROOM_HAS") : FL_I18N.L("SERIAL_KILLER_THE_COURTROOM_GOES_SILENT_AS")}`,
                rows: [[FL_I18N.L("SERIAL_KILLER_CHARGES"), capFirst(t.crime)]],
                ok: s,
              }),
            350,
          );
        })(t, o)
      : dt.apply(this, arguments);
  };
  const lt = plea;
  plea = function (t) {
    const o = e();
    if (!o || !o.on || !o.trial || t.crime !== o.trial || t.heard || mods.alwaysWinCourt)
      return lt.apply(this, arguments);
    (t.heard = !0),
      (t.mood = { d: 0, out: 0 }),
      !o.eaten ||
        o.cannibal ||
        o.cannibalChecked ||
        ((o.cannibalChecked = !0),
        chance(0.6) &&
          ((o.cannibal = !0),
          (o.media = chance(0.5) ? FL_I18N.L("SERIAL_KILLER_THE_CANNIBAL", { CITY: state.city || any($) }) : FL_I18N.L("SERIAL_KILLER_THE_CANNIBAL_KILLER")),
          g(10),
          W(10))),
      (o.cannibalChecked = !0);
    const a = ht(Math.max(1, murderCount(t.crime)));
    say(FL_I18N.L("SERIAL_KILLER_MY_TRIAL_BEGAN_WITH_STATEMENTS")),
      y({
        tag: FL_I18N.L("BUSINESSES_AND_COURT"),
        iconSrc: "prison/gavel.png",
        title: FL_I18N.L("SERIAL_KILLER_COURT_IS_IN_SESSION"),
        lead: `${FL_I18N.L("SERIAL_KILLER_THE_COURTROOM_IS_PACKED_REPORTERS")}<br><br>${FL_I18N.L("SERIAL_KILLER_BEFORE_YOU_ENTER_YOUR_PLEA")}`,
        rows: [
          [FL_I18N.L("SERIAL_KILLER_CHARGES"), capFirst(t.crime)],
          [FL_I18N.L("SERIAL_KILLER_FAMILIES_SPEAKING"), a.length],
        ],
        ok: () => gt(a, 0, t.mood, () => setTimeout(() => lt(t), 250)),
      });
  };
  const ht = (t) => {
      const o = (e().history || []).slice(-t).reverse();
      return o.length
        ? o.slice(0, 6)
        : [{ name: FL_I18N.L("SERIAL_KILLER_YOUR_VICTIM"), first: "them", g: "f", how: FL_I18N.L("CRIME_AND_STAB_THEM"), did: "killed {v}" }];
    },
    ut = {
      f: [FL_I18N.L("KID_SOCIAL_MOTHER"), FL_I18N.L("KID_SOCIAL_FATHER"), FL_I18N.L("LIFE_AND_SISTER"), FL_I18N.L("LIFE_AND_BROTHER"), FL_I18N.L("RELATIONSHIPS_AND_HUSBAND"), FL_I18N.L("HOUSING_CARS_DAUGHTER"), FL_I18N.L("HOUSING_CARS_SON"), FL_I18N.L("RELATIONSHIPS_AND_BEST_FRIEND")],
      m: [FL_I18N.L("KID_SOCIAL_MOTHER"), FL_I18N.L("KID_SOCIAL_FATHER"), FL_I18N.L("LIFE_AND_SISTER"), FL_I18N.L("LIFE_AND_BROTHER"), FL_I18N.L("RELATIONSHIPS_AND_WIFE"), FL_I18N.L("HOUSING_CARS_DAUGHTER"), FL_I18N.L("HOUSING_CARS_SON"), FL_I18N.L("RELATIONSHIPS_AND_BEST_FRIEND")],
    },
    ct = {
      Mother: [
        "I carried {n} for nine months. I held {him} the day {he} was born. And I identified {his} body because of you.",
        "I'm {n}'s mother. I still set a place for {him} at the table. I don't know how to stop.",
      ],
      Father: [
        "I taught {n} how to ride a bike, how to drive, how to stand up for {him}self. I never taught {him} how to survive someone like you.",
        "I'm {n}'s father. I used to think I could protect my family from anything.",
      ],
      Sister: [
        "{n} was my little {sib}. We shared a room until we were sixteen. Now I sleep with the lights on.",
        "{n} was the first person I called about everything. I still pick up my phone to call {him}.",
      ],
      Brother: [
        "{n} was supposed to be the best man at my wedding. I left that spot empty.",
        "I'm {n}'s brother. I keep replaying the last time I saw {him}. I didn't even say goodbye.",
      ],
      Husband: [
        "{n} was my wife. We had plans. A house, kids, a dog. You took all of it in one night.",
        "I wake up every morning and reach for {n}. Every morning, the bed is empty.",
      ],
      Wife: [
        "{n} was my husband. Our kids ask me when Daddy is coming home. What am I supposed to tell them?",
        FL_I18N.L("SERIAL_KILLER_WE_WERE_MARRIED_FOR_ELEVEN"),
      ],
      Daughter: [
        "{n} was my {par}. {He} was supposed to walk me down the aisle.",
        "My {par} never got to meet my children. They only know {him} from photographs.",
      ],
      Son: [
        "{n} was my {par}. I was twelve when you took {him}. I'm an adult now, and I still don't understand why.",
        FL_I18N.L("SERIAL_KILLER_EVERY_MILESTONE_IN_MY_LIFE"),
      ],
      "Best Friend": [
        "{n} was my best friend since the second grade. There is a hole in my life that will never close.",
        "I was supposed to meet {n} that night. I canceled. I will carry that forever.",
      ],
    },
    yt = {
      method: {
        "Strangle Them": "You strangled {him} with your bare hands. {He} must have been so scared.",
        "Stab Them": "You stabbed {him} and left {him} alone.",
        "Poison Them": "You poisoned {him}. {He} trusted you enough to eat what you gave {him}.",
        "Hit Them With a Bat": "You beat {him} so badly we needed dental records to be sure it was {him}.",
        "Drown Them": "You drowned {him}. {He} was afraid of water {his} whole life.",
        "Burn Them": "You set {him} on fire. There wasn't enough left to have an open casket.",
        "Run Them Over": "You ran {him} down with a car and kept driving.",
        "Bear Trap": "You caught {him} in a trap like an animal.",
        "Electrocute Them": "You electrocuted {him}. The coroner said it wasn't quick.",
        "Push Down Stairs": "You pushed {him} down a flight of stairs and watched.",
      },
      lake: "You dumped {him} in a lake like garbage. The divers searched for nine days.",
      house: "You left {him} to rot in an abandoned house. Kids found {him}.",
      burn: "You burned {his} body so we'd have nothing left to bury.",
      bury: "You buried {him} in a hole in the middle of nowhere, and let us search for months.",
      road: "You left {him} on the side of the road for strangers to find.",
      trash: "You threw {him} out with the trash. My {sp} ended up in a landfill.",
      unfound:
        "We still don't know where {he} is. You know. You've always known. Please. Tell us where {he} is.",
      home: "You kept {him} in your house. For months, you lived with {him} like {he} was furniture.",
      taxidermy: "You preserved {him}. You turned my {sp} into a trophy. I can't even say the word out loud.",
      organs:
        "You cut {him} open and sold pieces of {him} to strangers on the internet. {His} {organ} is inside someone else right now.",
      eaten:
        "And you ate {him}. You ate my {sp}. I have tried to find another word for it, and there isn't one.",
      known: "And {he} loved you. {He} trusted you. You sat at our table at Thanksgiving.",
      cop: "{He} was a police officer. {He} spent {his} life protecting people like you from people like you.",
    },
    mt = [
      "I hope you spend every second of the rest of your life thinking about {n}.",
      FL_I18N.L("SERIAL_KILLER_I_WILL_NEVER_FORGIVE_YOU"),
      "I forgive you. Not for you. For me. So I can finally let {n} go.",
      FL_I18N.L("SERIAL_KILLER_I_WANT_YOU_TO_LOOK"),
      FL_I18N.L("SERIAL_KILLER_YOUR_HONOR_I_AM_ASKING"),
      FL_I18N.L("SERIAL_KILLER_I_HOPE_YOU_ARE_NEVER"),
      "You will be forgotten. {n} will not.",
      FL_I18N.L("SERIAL_KILLER_I_PRAY_FOR_YOU_I"),
      FL_I18N.L("SERIAL_KILLER_THERE_IS_NO_SENTENCE_LONG"),
      "I don't have anything else to say to you. I just wanted you to see {his} face one more time.",
    ];
  function gt(t, o, a, n) {
    if (o >= t.length || state.dead) return n();
    const r = t[o],
      i = (function (t) {
        const o = t.g || "f",
          a = s(o),
          n = ut["m" === o ? "m" : "f"],
          r = (t.organs || []).filter((e) => !(t.eaten || []).includes(e)),
          i = t.known ? any([FL_I18N.L("RELATIONSHIPS_AND_BEST_FRIEND"), ...n.slice(0, 4)]) : any(n),
          d = [any(ct[i])];
        return (
          yt.method[t.how] && d.push(yt.method[t.how]),
          t.known && d.push(yt.known),
          t.cop && d.push(yt.cop),
          r.length && d.push(yt.organs),
          t.eaten && t.eaten.length && e().cannibal && d.push(yt.eaten),
          t.taxidermy
            ? d.push(yt.taxidermy)
            : t.home
              ? d.push(yt.home)
              : t.dump && t.found
                ? d.push(yt[t.dump])
                : t.dump && !t.found && d.push(yt.unfound),
          d.push(any(mt)),
          {
            rel: i,
            text: d
              .map((e) =>
                e
                  .replace(/\{n\}/g, t.first || t.name)
                  .replace(/\{he\}/g, a.he)
                  .replace(/\{He\}/g, a.He)
                  .replace(/\{him\}/g, a.him)
                  .replace(/\{his\}/g, a.his)
                  .replace(/\{His\}/g, a.His)
                  .replace(/\{sib\}/g, "m" === o ? "brother" : "sister")
                  .replace(/\{par\}/g, "m" === o ? "father" : "mother")
                  .replace(
                    /\{sp\}/g,
                    {
                      Mother: "m" === o ? "son" : "daughter",
                      Father: "m" === o ? "son" : "daughter",
                      Sister: "m" === o ? "brother" : "sister",
                      Brother: "m" === o ? "brother" : "sister",
                      Husband: "wife",
                      Wife: "husband",
                      Daughter: "m" === o ? "father" : "mother",
                      Son: "m" === o ? "father" : "mother",
                      "Best Friend": FL_I18N.L("LIFE_AND_BEST_FRIEND"),
                    }[i],
                  )
                  .replace(/\{organ\}/g, (r.length ? any(r) : "heart").toLowerCase()),
              )
              .join(" "),
            speaker: person(25, 70),
          }
        );
      })(r),
      d =
        (s(r.g || "f"),
        /Mother|Sister|Wife|Daughter/.test(i.rel)
          ? "f"
          : /Father|Brother|Husband|Son/.test(i.rel)
            ? "m"
            : i.speaker.g),
      l = d === i.speaker.g ? i.speaker.look : randomLook(d, i.speaker.age),
      h =
        (e, r, i = 0) =>
        () => {
          (a.d += e), i && W(i), say(r), setTimeout(() => gt(t, o + 1, a, n), 250);
        };
    w("confess"),
      y({
        tag: FL_I18N.L("SERIAL_KILLER_VICTIM_IMPACT_STATEMENT"),
        person: {
          name: `${r.first || r.name}'s ${i.rel.toLowerCase()}`,
          look: l,
          g: d,
          age: i.speaker.age,
          mood: "sad",
        },
        iconSrc: "prison/scale.png",
        title: r.name,
        lead: `"${i.text}"<br><br>${FL_I18N.L("SERIAL_KILLER_HOW_DO_YOU_REACT")}`,
        rows: [
          [FL_I18N.L("VAMPIRE_VICTIM"), `${r.name}${r.age ? `, ${r.age}` : ""}`],
          ...(r.how ? [[FL_I18N.L("SERIAL_KILLER_HOW_THEY_DIED"), r.how.replace(" Them", "").replace("Them", "")]] : []),
        ],
        choices: [
          [
            FL_I18N.L("SERIAL_KILLER_LOOK_DOWN_AT_THE_TABLE"),
            h(0, FL_I18N.L("SERIAL_KILLER_I_LOOKED_DOWN_WHILE_S", { FIRST: r.first || FL_I18N.L("SERIAL_KILLER_MY_VICTIM"), TO_LOWER_CASE: i.rel.toLowerCase() })),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_SHOW_NO_EMOTION"),
            h(
              0.02,
              FL_I18N.L("SERIAL_KILLER_I_SHOWED_NO_EMOTION_WHILE", { FIRST: r.first || FL_I18N.L("SERIAL_KILLER_MY_VICTIM"), TO_LOWER_CASE: i.rel.toLowerCase() }),
              1,
            ),
          ],
          [
            FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
            () => {
              if (chance(0.6))
                return (
                  (a.d -= 0.05),
                  say(FL_I18N.L("SERIAL_KILLER_I_APOLOGIZED_TO_S_FAMILY", { FIRST: r.first || FL_I18N.L("SERIAL_KILLER_MY_VICTIM") })),
                  notice(
                    FL_I18N.L("SERIAL_KILLER_APOLOGY"),
                    FL_I18N.L("SERIAL_KILLER_S_STARED_AT_YOU_FOR", { FIRST: r.first || FL_I18N.L("SERIAL_KILLER_YOUR_VICTIM_2"), TO_LOWER_CASE: i.rel.toLowerCase(), ANY: any([FL_I18N.L("SERIAL_KILLER_I_HOPE_YOU_MEAN_THAT"), FL_I18N.L("SERIAL_KILLER_IT_DOESN_T_BRING_THEM"), FL_I18N.L("SERIAL_KILLER_THANK_YOU_I_NEEDED_TO")]) }),
                    () => gt(t, o + 1, a, n),
                    !0,
                  )
                );
              (a.d += 0.02),
                say(FL_I18N.L("SERIAL_KILLER_MY_APOLOGY_TO_S_FAMILY", { FIRST: r.first || FL_I18N.L("SERIAL_KILLER_MY_VICTIM") })),
                notice(
                  FL_I18N.L("LIFE_EVENTS_REJECTED"),
                  FL_I18N.L("SERIAL_KILLER_DON_T_YOU_DARE_APOLOGIZE", { VALUE: "f" === d ? "she" : "he" }),
                  () => gt(t, o + 1, a, n),
                  !0,
                );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_SMIRK_AT_THEM"),
            () => {
              (a.d += 0.07),
                W(3),
                g(3),
                say(FL_I18N.L("SERIAL_KILLER_I_SMIRKED_AT_S_FAMILY", { FIRST: r.first || FL_I18N.L("SERIAL_KILLER_MY_VICTIM") })),
                notice(
                  FL_I18N.L("SERIAL_KILLER_OUTRAGE"),
                  `${any([FL_I18N.L("SERIAL_KILLER_THE_COURTROOM_ERUPTED_A_BAILIFF"), FL_I18N.L("SERIAL_KILLER_SOMEONE_IN_THE_GALLERY_SCREAMED"), FL_I18N.L("SERIAL_KILLER_A_REPORTER_IN_THE_FRONT")])}`,
                  () => gt(t, o + 1, a, n),
                  !0,
                );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_INTERRUPT_THEM"),
            () => {
              if ((a.out++, (a.d += 0.08), g(4), a.out >= 2))
                return (
                  say(FL_I18N.L("SERIAL_KILLER_I_WAS_REMOVED_FROM_THE")),
                  (a.d += 0.05),
                  notice(
                    FL_I18N.L("SERIAL_KILLER_REMOVED"),
                    FL_I18N.L("SERIAL_KILLER_THE_JUDGE_HAD_YOU_REMOVED"),
                    () => n(),
                    !0,
                  )
                );
              say(FL_I18N.L("SERIAL_KILLER_I_INTERRUPTED_S_FAMILY_IN", { FIRST: r.first || FL_I18N.L("SERIAL_KILLER_MY_VICTIM") })),
                notice(
                  FL_I18N.L("SERIAL_KILLER_ORDER"),
                  FL_I18N.L("SERIAL_KILLER_ONE_MORE_OUTBURST_AND_YOU"),
                  () => gt(t, o + 1, a, n),
                  !0,
                );
            },
          ],
        ],
      });
  }
  const ft = [
      '{n} slammed your lunch tray onto the floor. "You\'re sick. You know that? Sick."',
      '{n} keeps yelling "{media}" at you across the cell block.',
      '{n} spat at you in the shower line. "People like you don\'t deserve to breathe."',
      "Somebody wrote MONSTER on your cell door. {n} is grinning at you from across the hall.",
      "{n} told the whole yard what you did to your victims, and added a few things you didn't.",
      '{n} says he wants to be the one who takes down "{media}."',
      '{n} shoved you into the wall. "My cousin was one of your victims."',
      "{n} won't stop staring at you through the bars at night.",
      '{n} cornered you in the library. "Do you even feel bad? Even a little?"',
      '{n} put a dead rat in your bunk with a note that says "a snack for you."',
      "{n} asked for your autograph, then tore it up in your face.",
      '{n} started a chant in the cafeteria: "SICK! SICK! SICK!"',
    ],
    pt = [
      '{n} slid you a raw hamburger and the whole table burst out laughing. "Hungry?"',
      '{n} asked if you wanted to "grab a bite" and pointed at his arm.',
      '{n} hid all the forks in the cafeteria. "Just in case."',
      "{n} keeps asking what people taste like.",
    ];
  function wt() {
    const t = e(),
      o = state.prison;
    if (!o || state.dead || o.juv) return;
    o.inmates ||= yardCrowd();
    const a = any(o.inmates),
      n = "f" === a.g ? "she" : "he",
      r = "f" === a.g ? "her" : "him",
      i = any([...ft, ...(t.cannibal ? pt : [])])
        .replace(/\{n\}/g, a.name)
        .replace(/\{media\}/g, t.media || t.nick),
      s = (e, t, a) => {
        say(a), renderStats(), notice(e, t, null, !0, b(FL_I18N.L("SETUP_AND_RESPECT"), o.respect));
      };
    crimeSnd(FL_I18N.L("CRIME_AND_RIOT")),
      jCard({
        tag: FL_I18N.L("CRIME_AND_PRISON"),
        person: { name: a.name, look: a.look, g: a.g, age: inmateAge(a), mood: "angry" },
        iconSrc: "prison/yard.png",
        title: FL_I18N.L("SERIAL_KILLER_INMATE"),
        surprise: !0,
        lead: `${i}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        rows: [[FL_I18N.L("SETUP_AND_CRIME"), a.crime]],
        bars: [[FL_I18N.L("SERIAL_KILLER_YOUR_RESPECT"), o.respect]],
        choices: [
          [
            FL_I18N.L("KID_EVENTS_IGNORE_THEM"),
            () => {
              if (((o.respect = clamp(o.respect - rint(0, 3))), chance(0.4)))
                return (
                  (state.stats.Health = clamp(state.stats.Health - rint(5, 15))),
                  hurt(),
                  s(
                    FL_I18N.L("SERIAL_KILLER_ESCALATED"),
                    FL_I18N.L("SERIAL_KILLER_YOU_IGNORED_SO_JUMPED_YOU", { NAME: a.name, N: n }),
                    FL_I18N.L("SERIAL_KILLER_ATTACKED_ME_AFTER_I_IGNORED", { NAME: a.name, R: r }),
                  )
                );
              s(
                FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
                FL_I18N.L("SERIAL_KILLER_YOU_IGNORED_GOT_BORED_AND", { NAME: a.name, CAP_FIRST: capFirst(n) }),
                FL_I18N.L("SERIAL_KILLER_I_IGNORED", { NAME: a.name }),
              );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_STARE_THEM_DOWN"),
            () => {
              if (chance(o.respect / 115))
                return (
                  (o.respect = clamp(o.respect + 2)),
                  s(
                    FL_I18N.L("SERIAL_KILLER_BACKED_OFF"),
                    FL_I18N.L("SERIAL_KILLER_YOU_STARED_AT_UNTIL_LOOKED", { NAME: a.name, N: n }),
                    FL_I18N.L("SERIAL_KILLER_I_STARED_DOWN", { NAME: a.name }),
                  )
                );
              (o.fights = (o.fights || 0) + 1),
                (state.stats.Health = clamp(state.stats.Health - rint(10, 25))),
                hurt(),
                s(
                  FL_I18N.L("SERIAL_KILLER_FIGHT"),
                  FL_I18N.L("SERIAL_KILLER_WASN_T_SCARED_OF_YOU", { NAME: a.name, CAP_FIRST: capFirst(n) }),
                  FL_I18N.L("SERIAL_KILLER_FOUGHT_ME_AFTER_I_TRIED", { NAME: a.name, R: r }),
                );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_FIGHT_THEM"),
            () => (
              (o.fights = (o.fights || 0) + 1),
              (o.behavior = clamp(o.behavior - 8)),
              crimeSnd("GangWar"),
              chance(0.45 + o.respect / 300 - (a.size || 50) / 300)
                ? ((o.respect = clamp(o.respect + rint(3, 6))),
                  s(
                    FL_I18N.L("SERIAL_KILLER_WON"),
                    FL_I18N.L("SERIAL_KILLER_YOU_BEAT_SO_BADLY_THE", { NAME: a.name, R: r }),
                    FL_I18N.L("SERIAL_KILLER_I_BEAT_UP_IN_PRISON", { NAME: a.name }),
                  ))
                : ((state.stats.Health = clamp(state.stats.Health - rint(15, 35))),
                  hurt(),
                  state.stats.Health <= 0
                    ? (say(FL_I18N.L("SERIAL_KILLER_KILLED_ME_IN_A_PRISON", { NAME: a.name })),
                      notice(
                        FL_I18N.L("DRUGS_KILLED"),
                        FL_I18N.L("SERIAL_KILLER_GOT_REVENGE", { NAME: a.name, BT: bt(a) }),
                        () => die(FL_I18N.L("SERIAL_KILLER_A_PRISON_FIGHT_WITH", { NAME: a.name })),
                        !0,
                      ))
                    : void s(
                        FL_I18N.L("MINING_AND_LOST"),
                        FL_I18N.L("SERIAL_KILLER_BEAT_YOU_BADLY_THE_GUARDS", { NAME: a.name }),
                        FL_I18N.L("SERIAL_KILLER_BEAT_ME_UP_IN_PRISON", { NAME: a.name }),
                      ))
            ),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_TELL_THEM_EXACTLY_WHAT_YOU"),
            () => {
              if (chance(0.7))
                return (
                  (o.respect = clamp(o.respect + rint(2, 5))),
                  s(
                    FL_I18N.L("SERIAL_KILLER_TERRIFIED"),
                    FL_I18N.L("SERIAL_KILLER_YOU_DESCRIBED_ONE_OF_YOUR", { NAME: a.name, CAP_FIRST: capFirst(n) }),
                    FL_I18N.L("SERIAL_KILLER_I_TOLD_ABOUT_ONE_OF", { NAME: a.name, CAP_FIRST: capFirst(n) }),
                  )
                );
              (o.behavior = clamp(o.behavior - 10)),
                s(
                  FL_I18N.L("FAMILY_DRAMA_OVERHEARD"),
                  FL_I18N.L("SERIAL_KILLER_A_GUARD_OVERHEARD_YOU_DESCRIBING"),
                  FL_I18N.L("SERIAL_KILLER_A_PRISON_GUARD_OVERHEARD_ME"),
                );
            },
          ],
        ],
      });
  }
  const bt = (e) => ("f" === e.g ? "her" : "his"),
    kt = {
      fan: [
        FL_I18N.L("SERIAL_KILLER_I_VE_FOLLOWED_YOUR_CASE"),
        "Dear {me}, I have every newspaper article about you in a binder. Is it true about the {detail}? You can tell me. I won't tell anyone.",
        FL_I18N.L("SERIAL_KILLER_I_NAMED_MY_CAT_AFTER"),
        FL_I18N.L("SERIAL_KILLER_EVERYONE_AT_WORK_THINKS_I"),
        FL_I18N.L("SERIAL_KILLER_I_WATCHED_THE_DOCUMENTARY_ABOUT"),
        "Hi {me}! I run a fan page about you with 40,000 followers. Would you answer a few questions for us?",
        FL_I18N.L("SERIAL_KILLER_I_DROVE_SIX_HOURS_JUST"),
        FL_I18N.L("SERIAL_KILLER_YOU_RE_MY_FAVORITE_SORRY"),
        FL_I18N.L("SERIAL_KILLER_I_GOT_A_TATTOO_OF"),
        FL_I18N.L("SERIAL_KILLER_I_DON_T_CONDONE_WHAT"),
        FL_I18N.L("SERIAL_KILLER_CAN_YOU_SIGN_THE_PHOTO"),
        FL_I18N.L("SERIAL_KILLER_I_M_WRITING_A_SONG"),
        FL_I18N.L("SERIAL_KILLER_DO_THEY_LET_YOU_WATCH"),
        FL_I18N.L("SERIAL_KILLER_I_VE_SENT_YOU_A"),
      ],
      love: [
        FL_I18N.L("SERIAL_KILLER_I_KNOW_THIS_IS_CRAZY"),
        FL_I18N.L("SERIAL_KILLER_WILL_YOU_MARRY_ME_PEOPLE"),
        FL_I18N.L("SERIAL_KILLER_I_CAN_T_STOP_THINKING"),
        FL_I18N.L("SERIAL_KILLER_I_THINK_WE_RE_SOULMATES"),
        FL_I18N.L("SERIAL_KILLER_I_VE_PUT_MONEY_IN"),
        FL_I18N.L("SERIAL_KILLER_EVERY_NIGHT_I_PRAY_THEY"),
        FL_I18N.L("SERIAL_KILLER_I_MOVED_TO_THE_TOWN"),
        FL_I18N.L("SERIAL_KILLER_I_VE_WRITTEN_YOU_A"),
        FL_I18N.L("SERIAL_KILLER_THEY_CALL_YOU_A_MONSTER"),
        FL_I18N.L("SERIAL_KILLER_I_KNOW_YOU_COULD_NEVER"),
      ],
      hate: [
        FL_I18N.L("SERIAL_KILLER_I_HOPE_YOU_ROT_IN"),
        FL_I18N.L("SERIAL_KILLER_YOU_RE_NOT_A_LEGEND"),
        FL_I18N.L("SERIAL_KILLER_I_HOPE_EVERY_INMATE_IN"),
        FL_I18N.L("SERIAL_KILLER_PEOPLE_LIKE_YOU_SHOULD_NEVER"),
        FL_I18N.L("SERIAL_KILLER_I_WROTE_THIS_LETTER_JUST"),
        FL_I18N.L("SERIAL_KILLER_MY_LITTLE_SISTER_IS_SCARED"),
        FL_I18N.L("SERIAL_KILLER_YOU_RE_PATHETIC_THE_ONLY"),
        FL_I18N.L("SERIAL_KILLER_I_HOPE_THE_GUARDS_LOSE"),
      ],
      writer: [
        FL_I18N.L("SERIAL_KILLER_I_M_A_TRUE_CRIME"),
        FL_I18N.L("SERIAL_KILLER_I_M_A_JOURNALIST_WITH"),
        FL_I18N.L("SERIAL_KILLER_I_M_PRODUCING_A_PODCAST"),
        FL_I18N.L("SERIAL_KILLER_I_M_A_SCREENWRITER_THE"),
        FL_I18N.L("SERIAL_KILLER_I_M_WRITING_MY_CRIMINOLOGY"),
      ],
      faith: [
        FL_I18N.L("SERIAL_KILLER_I_M_PRAYING_FOR_YOUR"),
        FL_I18N.L("SERIAL_KILLER_GOD_HASN_T_GIVEN_UP"),
        FL_I18N.L("SERIAL_KILLER_I_VOLUNTEER_WITH_A_PRISON"),
        FL_I18N.L("SERIAL_KILLER_I_FORGIVE_YOU_EVEN_THOUGH"),
        FL_I18N.L("SERIAL_KILLER_THERE_S_STILL_GOOD_IN"),
      ],
      family: [
        FL_I18N.L("SERIAL_KILLER_YOU_TOOK_MY_BROTHER_FROM"),
        FL_I18N.L("SERIAL_KILLER_I_VE_SPENT_YEARS_HATING"),
        FL_I18N.L("SERIAL_KILLER_I_M_THE_COUSIN_OF"),
        FL_I18N.L("SERIAL_KILLER_I_DON_T_FORGIVE_YOU"),
      ],
      student: [
        FL_I18N.L("SERIAL_KILLER_I_M_A_PSYCHOLOGY_STUDENT"),
        FL_I18N.L("SERIAL_KILLER_MY_PROFESSOR_SAYS_YOU_RE"),
        FL_I18N.L("SERIAL_KILLER_I_WANT_TO_BE_AN"),
        FL_I18N.L("SERIAL_KILLER_FOR_MY_CRIMINAL_JUSTICE_CLASS"),
      ],
      weird: [
        FL_I18N.L("SERIAL_KILLER_I_THINK_I_M_YOUR"),
        FL_I18N.L("SERIAL_KILLER_CAN_YOU_SEND_ME_A"),
        FL_I18N.L("SERIAL_KILLER_I_M_STARTING_A_CHURCH"),
        FL_I18N.L("SERIAL_KILLER_I_WANT_TO_RECREATE_YOUR"),
        FL_I18N.L("SERIAL_KILLER_I_BOUGHT_YOUR_CHILDHOOD_HOME"),
        FL_I18N.L("SERIAL_KILLER_I_THINK_ALIENS_MADE_YOU"),
      ],
    },
    vt = [
      ["fan", 30],
      ["love", 18],
      ["hate", 12],
      ["writer", 8],
      ["faith", 7],
      ["family", 5],
      ["student", 7],
      ["weird", 8],
    ],
    It = {
      fan: [40, 60],
      love: [55, 75],
      hate: [3, 12],
      writer: [25, 40],
      faith: [30, 45],
      family: [5, 20],
      student: [25, 40],
      weird: [40, 60],
    },
    Tt = [
      FL_I18N.L("JOBS_NURSE"),
      FL_I18N.L("JOBS_CASHIER"),
      FL_I18N.L("JOBS_TEACHER"),
      FL_I18N.L("JOBS_ACCOUNTANT"),
      FL_I18N.L("HOUSING_CARS_HAIRSTYLIST"),
      FL_I18N.L("JOBS_BARISTA"),
      FL_I18N.L("AVATAR_AND_TRUCK_DRIVER"),
      FL_I18N.L("JOBS_LIBRARIAN"),
      FL_I18N.L("RELATIONSHIPS_AND_STUDENT"),
      FL_I18N.L("SERIAL_KILLER_WAITRESS"),
      FL_I18N.L("HOUSING_CARS_MECHANIC"),
      FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED"),
      FL_I18N.L("FAMILY_EVENTS_RETIRED"),
      FL_I18N.L("SERIAL_KILLER_OFFICE_CLERK"),
      FL_I18N.L("AVATAR_AND_DOG_GROOMER"),
    ],
    $t = ["basement", "shovel", "lake", "signature", "nickname", FL_I18N.L("SERIAL_KILLER_LAST_VICTIM"), "organs", FL_I18N.L("SERIAL_KILLER_DINNER_PARTIES")],
    Yt = [
      FL_I18N.L("SERIAL_KILLER_THEIR_FAVORITE_MOVIES"),
      FL_I18N.L("SERIAL_KILLER_YOUR_CHILDHOOD"),
      FL_I18N.L("SERIAL_KILLER_THEIR_JOB"),
      FL_I18N.L("RELATIONSHIPS_AND_THE_NEWS"),
      FL_I18N.L("SERIAL_KILLER_THE_BOOKS_YOU_VE_BEEN"),
      FL_I18N.L("DEATH_AND_THEIR_FAMILY"),
      FL_I18N.L("SERIAL_KILLER_WHAT_THEY_D_DO_IF"),
      FL_I18N.L("SERIAL_KILLER_YOUR_CASE"),
      "religion",
      "music",
      FL_I18N.L("DEATH_AND_THEIR_PETS"),
      FL_I18N.L("SERIAL_KILLER_THE_FOOD_IN_PRISON"),
      FL_I18N.L("SERIAL_KILLER_WHAT_FREEDOM_FEELS_LIKE"),
      FL_I18N.L("DEATH_AND_THEIR_DREAMS"),
    ],
    St = {
      fan: FL_I18N.L("SERIAL_KILLER_FAN"),
      love: FL_I18N.L("SERIAL_KILLER_ADMIRER"),
      hate: FL_I18N.L("ACTING_HATER"),
      writer: FL_I18N.L("JOBS_WRITER"),
      faith: FL_I18N.L("SERIAL_KILLER_BELIEVER"),
      family: FL_I18N.L("SERIAL_KILLER_VICTIM_S_FAMILY"),
      student: FL_I18N.L("RELATIONSHIPS_AND_STUDENT"),
      weird: FL_I18N.L("SERIAL_KILLER_WEIRDO"),
    },
    At = () => (e().pens ||= []),
    Ct = () => (e().mail ||= []),
    Ht = () => {
      const t = e(),
        o = state.prison;
      return !!(t && t.on && o && o.killer && (t.famous || t.fame >= 15 || t.notice >= 25));
    },
    Lt = () => e().media || `${state.first} ${SURNAME}`;
  function Mt() {
    let e = Math.random() * vt.reduce((e, t) => e + t[1], 0);
    const t = (vt.find((t) => (e -= t[1]) <= 0) || vt[0])[0],
      o = person(19, 70),
      a = any(kt[t])
        .replace(/\{me\}/g, Lt())
        .replace(/\{detail\}/g, any($t));
    return {
      first: o.first,
      last: o.last,
      g: o.g,
      off: o.age - state.age,
      look: o.look,
      job: o.age > 66 ? FL_I18N.L("FAMILY_EVENTS_RETIRED") : any(Tt),
      city: any($),
      kind: t,
      text: a,
      at: state.age,
    };
  }
  function xt() {
    if (!Ht()) return;
    const t = e(),
      o = Math.min(6, rint(1, 2) + Math.floor(t.fame / 30) + Math.floor(t.notice / 50));
    for (let e = 0; e < o; e++) Ct().push(Mt());
    (t.mail = Ct().slice(-12)),
      say(FL_I18N.L("SERIAL_KILLER_I_GOT_FROM_PEOPLE_WHO", { VALUE: 1 === o ? "a letter" : `${o} letters` })),
      queuePopup(() =>
        notice(
          FL_I18N.L("MY_JOB_MAIL_CALL"),
          FL_I18N.L("SERIAL_KILLER_A_GUARD_DROPPED_ON_YOUR", { VALUE: 1 === o ? "a letter" : `${o} letters` }),
          null,
          !0,
        ),
      );
  }
  let Bt = null;
  const jt = () => {
      Bt && state.prison && screen.classList.contains("open") && Bt();
    },
    Nt = (e, t, o = "") => {
      renderStats(), notice(e, t, null, !0, o), jt();
    },
    Pt = (e) => sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), e);
  function Ft() {
    (Bt = Ft),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_LETTERS_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        (Bt = null), openPrison();
      });
    const e = Ct(),
      t = At();
    (sList.innerHTML =
      `<div class="sec">${FL_I18N.L("SERIAL_KILLER_NEW_LETTERS")}</div>` +
      (e.length
        ? e
            .map(
              (e, t) =>
                `<div class="row" data-ml="${t}"><img src="${a("1f48c")}"><div class="t"><b>${e.first} ${e.last} <em>(${St[e.kind]})</em></b><span>${e.text.slice(0, 54)}...</span></div>${DOTS}</div>`,
            )
            .join("")
        : `<div class="row dis"><img src="${a("1f4ec")}"><div class="t"><b>${FL_I18N.L("SERIAL_KILLER_NO_NEW_LETTERS")}</b><span>${FL_I18N.L("SERIAL_KILLER_MORE_WILL_COME_NEXT_YEAR")}</span></div></div>`) +
      `<div class="sec">${FL_I18N.L("SERIAL_KILLER_PEN_PALS")}</div>` +
      (t.length
        ? t
            .map(
              (e, t) =>
                `<div class="row" data-pp="${t}"><i class="pf" data-i="${t}"></i><div class="t"><b>${e.first} ${e.last} <em>(${e.jailed ? FL_I18N.L("SERIAL_KILLER_IN_PRISON_WITH_YOU") : St[e.kind]})</em></b>${Pt(e.rel)}</div>${CHEV}</div>`,
            )
            .join("")
        : `<div class="row dis"><img src="${a("270d-fe0f")}"><div class="t"><b>${FL_I18N.L("SERIAL_KILLER_NO_PEN_PALS_YET")}</b><span>${FL_I18N.L("SERIAL_KILLER_WRITE_BACK_TO_SOMEONE")}</span></div></div>`)),
      sList.querySelectorAll("i.pf").forEach((e) => {
        const o = t[+e.dataset.i];
        e.replaceWith(npcFace(o.look, o.g, d(o), o.rel < 25 ? "sad" : "happy", "face"));
      }),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-ml]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"),
              (function (e) {
                const t = () => {
                  const t = Ct();
                  t.includes(e) && t.splice(t.indexOf(e), 1);
                };
                jCard({
                  tag: FL_I18N.L("CRIME_AND_LETTER"),
                  person: {
                    name: `${e.first} ${e.last}`,
                    look: e.look,
                    g: e.g,
                    age: d(e),
                    mood: "hate" === e.kind || "family" === e.kind ? "angry" : "happy",
                  },
                  iconSrc: a("1f48c"),
                  title: St[e.kind],
                  close: !0,
                  lead: `"${e.text}"<br><br>- ${e.first}`,
                  rows: [
                    [FL_I18N.L("SERIAL_KILLER_FROM"), `${e.first} ${e.last}, ${d(e)}`],
                    [FL_I18N.L("GAME_HTML_OCCUPATION"), e.job],
                    [FL_I18N.L("MENUS_AND_CITY"), e.city],
                  ],
                  choices: [
                    [
                      FL_I18N.L("MILEV_RANGERS_WRITE_BACK"),
                      () => {
                        t();
                        const o = { ...e, rel: rint(...It[e.kind]), letters: 2, did: {} };
                        delete o.text,
                          At().push(o),
                          say(FL_I18N.L("SERIAL_KILLER_I_WROTE_BACK_TO_WHO", { FIRST: e.first, LAST: e.last })),
                          Nt(
                            FL_I18N.L("KID_SOCIAL_PEN_PAL"),
                            FL_I18N.L("SERIAL_KILLER_YOU_WROTE_BACK_TO", { FIRST: e.first, VALUE: "hate" === e.kind ? FL_I18N.L("SERIAL_KILLER_YOU_RE_NOT_SURE_WHY") : ("m" === e.g ? "He" : "She") + FL_I18N.L("SERIAL_KILLER_S_GOING_TO_BE_THRILLED") }),
                            Pt(o.rel),
                          );
                      },
                    ],
                    [
                      FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
                      () => {
                        t(), say(FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_LETTER_FROM", { FIRST: e.first, LAST: e.last })), jt();
                      },
                    ],
                    [
                      FL_I18N.L("FAMILY_DRAMA_TEAR_IT_UP"),
                      () => {
                        t(),
                          (state.prison.respect = clamp(state.prison.respect + 1)),
                          say(FL_I18N.L("SERIAL_KILLER_I_TORE_UP_A_LETTER", { FIRST: e.first, LAST: e.last })),
                          jt();
                      },
                    ],
                  ],
                });
              })(Ct()[+e.dataset.ml]);
          }),
      ),
      sList.querySelectorAll("[data-pp]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Et(At()[+e.dataset.pp]);
          }),
      );
  }
  function Et(t) {
    (Bt = () => Et(t)),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_PEN_PAL")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => Ft());
    const o = (e) => t.did[e] === state.age,
      n = (e, t, a, n, r = !1) =>
        V(`data-pa="${e}"`, t, a, o(e) ? FL_I18N.L("SERIAL_KILLER_ALREADY_DONE_THIS_YEAR") : n, DOTS, o(e) || r);
    (sList.innerHTML =
      `<div class="row" data-pa="profile" style="height:auto;min-height:76px;padding-top:8px;padding-bottom:8px"><i class="pf"></i><div class="t"><b>${t.first} ${t.last} <em>(Age ${d(t)})</em></b><span>${t.jailed ? FL_I18N.L("SERIAL_KILLER_IN_PRISON_WITH_YOU") : FL_I18N.L("SERIAL_KILLER_FROM_2", { JOB: t.job, CITY: t.city })}</span>${Pt(t.rel)}</div>${DOTS}</div><div class="sec">${FL_I18N.L("SERIAL_KILLER_WRITE_TO_THEM")}</div>` +
      (t.jailed
        ? `<div class="row dis"><img src="prison/yard.png"><div class="t"><b>${FL_I18N.L("SERIAL_KILLER_LOCKED_UP")}</b><span>${FL_I18N.L("SERIAL_KILLER_IS_IN_HERE_WITH_YOU", { FIRST: t.first, VALUE: "m" === t.g ? "him" : "her" })}</span></div></div>`
        : n("talk", a("1f4ac"), FL_I18N.L("WARD_TALK"), FL_I18N.L("SERIAL_KILLER_WRITE_ABOUT_ANYTHING")) +
          n("compliment", a("1f60d"), FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), FL_I18N.L("SERIAL_KILLER_SAY_SOMETHING_NICE")) +
          n("manip", a("1f3ad"), FL_I18N.L("SERIAL_KILLER_MANIPULATE"), FL_I18N.L("SERIAL_KILLER_MAKE_THEM_NEED_YOU")) +
          n("money", a("1f4b5"), FL_I18N.L("RELATIONSHIPS_AND_ASK_FOR_MONEY"), FL_I18N.L("SERIAL_KILLER_HAVE_THEM_PUT_MONEY_ON")) +
          n(
            "break",
            a("1f6aa"),
            FL_I18N.L("SERIAL_KILLER_BREAK_OUT"),
            t.rel >= 85 ? FL_I18N.L("SERIAL_KILLER_CONVINCE_THEM_TO_BREAK_YOU") : FL_I18N.L("SERIAL_KILLER_THEY_NEED_TO_TRUST_YOU"),
            t.rel < 85,
          ) +
          V('data-pa="stop"', a("1f6ab"), FL_I18N.L("SERIAL_KILLER_STOP_WRITING"), FL_I18N.L("SERIAL_KILLER_CUT_THEM_OFF")))),
      sList
        .querySelector("i.pf")
        .replaceWith(npcFace(t.look, t.g, d(t), t.rel < 25 ? "sad" : "happy", "face")),
      (sList.scrollTop = 0);
    const r = {
      profile: () =>
        (function (e) {
          jCard({
            tag: FL_I18N.L("KID_SOCIAL_PEN_PAL"),
            person: { name: `${e.first} ${e.last}`, look: e.look, g: e.g, age: d(e), mood: "happy" },
            iconSrc: a("1f48c"),
            title: `${e.first} ${e.last}`,
            close: !0,
            rows: [
              [FL_I18N.L("GAME_HTML_AGE"), d(e)],
              [FL_I18N.L("WAR_AND_GENDER_2"), "m" === e.g ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
              [FL_I18N.L("GAME_HTML_OCCUPATION"), e.job],
              [FL_I18N.L("MENUS_AND_CITY"), e.city],
              [FL_I18N.L("SERIAL_KILLER_WROTE_TO_YOU_AS"), St[e.kind]],
              [FL_I18N.L("SERIAL_KILLER_LETTERS_EXCHANGED"), e.letters],
            ],
            bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), e.rel]],
          });
        })(t),
      talk: () =>
        (function (e) {
          Dt(e, "talk");
          const t = rint(2, 8);
          (e.rel = clamp(e.rel + t)),
            say(FL_I18N.L("SERIAL_KILLER_I_WROTE_TO_ABOUT", { FIRST: e.first, ANY: any(Yt) })),
            Nt(
              FL_I18N.L("CRIME_AND_LETTER"),
              FL_I18N.L("SERIAL_KILLER_YOU_WROTE_A_LONG_LETTER", { FIRST: e.first, ANY: any(Yt), VALUE: "m" === e.g ? "He" : "She" }),
              Pt(e.rel),
            );
        })(t),
      compliment: () =>
        (function (e) {
          if ((Dt(e, "compliment"), chance(0.8)))
            return (
              (e.rel = clamp(e.rel + rint(4, 10))),
              say(FL_I18N.L("SERIAL_KILLER_I_COMPLIMENTED_MY_PEN_PAL", { FIRST: e.first })),
              Nt(
                FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"),
                any([
                  "{n} said nobody has ever said anything that nice to them.",
                  "{n} framed your letter.",
                  "{n} wrote back with three pages of compliments for you.",
                ]).replace(/\{n\}/g, e.first),
                Pt(e.rel),
              )
            );
          (e.rel = clamp(e.rel - rint(2, 6))),
            say(FL_I18N.L("SERIAL_KILLER_MY_COMPLIMENT_TO_CAME_OUT", { FIRST: e.first })),
            Nt(FL_I18N.L("SERIAL_KILLER_CREEPY"), FL_I18N.L("SERIAL_KILLER_SAID_YOUR_COMPLIMENT_WAS_A", { FIRST: e.first }), Pt(e.rel));
        })(t),
      manip: () =>
        (function (e) {
          if ((Dt(e, "manip"), chance(0.45 + state.stats.Smarts / 300 + e.rel / 400))) {
            const t = rint(10, 20);
            return (
              (e.rel = clamp(e.rel + t)),
              say(FL_I18N.L("SERIAL_KILLER_I_MANIPULATED_MY_PEN_PAL", { FIRST: e.first })),
              Nt(
                FL_I18N.L("SERIAL_KILLER_WRAPPED_AROUND_YOUR_FINGER"),
                any([
                  "You told {n} they're the only person who truly understands you. They believe it.",
                  "You made {n} feel guilty for not writing more. Now they write every day.",
                  "You hinted that you might be innocent. {n} is starting a campaign to free you.",
                  "You told {n} the other pen pals mean nothing to you. They cried reading it.",
                ]).replace(/\{n\}/g, e.first),
                k(60 + t),
              )
            );
          }
          if (chance(0.3))
            return (
              At().splice(At().indexOf(e), 1),
              say(FL_I18N.L("SERIAL_KILLER_SAW_RIGHT_THROUGH_ME_AND", { FIRST: e.first })),
              notice(
                FL_I18N.L("SERIAL_KILLER_SAW_THROUGH_IT"),
                FL_I18N.L("SERIAL_KILLER_SAW_RIGHT_THROUGH_YOU_AND", { FIRST: e.first, VALUE: "m" === e.g ? "He" : "She" }),
                null,
                !0,
              ),
              g(4),
              Ft()
            );
          (e.rel = clamp(e.rel - rint(5, 10))),
            say(FL_I18N.L("SERIAL_KILLER_MY_ATTEMPT_TO_MANIPULATE_FELL", { FIRST: e.first })),
            Nt(FL_I18N.L("SERIAL_KILLER_FELL_FLAT"), FL_I18N.L("SERIAL_KILLER_DIDN_T_TAKE_THE_BAIT", { FIRST: e.first }), Pt(e.rel));
        })(t),
      money: () =>
        (function (e) {
          if ((Dt(e, "money"), chance(e.rel / 110))) {
            const t = Math.round(rint(50, 300) * (1 + e.rel / 40) * ("love" === e.kind ? 2 : 1));
            return (
              (state.money += t),
              chaChing(),
              say(FL_I18N.L("SERIAL_KILLER_MY_PEN_PAL_PUT_ON", { FIRST: e.first, USD: usd(t) })),
              Nt(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"), FL_I18N.L("SERIAL_KILLER_PUT_ON_YOUR_COMMISSARY_ACCOUNT", { FIRST: e.first, USD: usd(t) }), Pt(e.rel))
            );
          }
          (e.rel = clamp(e.rel - rint(3, 8))),
            say(FL_I18N.L("SERIAL_KILLER_REFUSED_TO_SEND_ME_MONEY", { FIRST: e.first })),
            Nt(
              FL_I18N.L("MONEY_AND_NO_MONEY"),
              FL_I18N.L("SERIAL_KILLER_SAID_CAN_T_AFFORD_IT", { FIRST: e.first, VALUE: "m" === e.g ? "he" : "she" }),
              Pt(e.rel),
            );
        })(t),
      break: () =>
        (function (t) {
          const o = state.prison,
            n = s(t.g);
          jCard({
            tag: FL_I18N.L("SERIAL_KILLER_BREAK_OUT"),
            iconSrc: a("1f6aa"),
            title: FL_I18N.L("SERIAL_KILLER_BREAK_OUT"),
            person: { name: `${t.first} ${t.last}`, look: t.look, g: t.g, age: d(t), mood: "happy" },
            close: !0,
            lead: `${FL_I18N.L("SERIAL_KILLER_WOULD_DO_ANYTHING_FOR_YOU", { FIRST: t.first, HIM: n.him })}<br><br>${FL_I18N.L("SERIAL_KILLER_IF_THIS_GOES_WRONG_YOU", { FIRST: t.first })}`,
            bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), t.rel]],
            choices: [
              [
                FL_I18N.L("SERIAL_KILLER_ASK_THEM_TO_BREAK_YOU"),
                () => {
                  if (
                    ((t.did.break = state.age),
                    t.letters++,
                    chance(0.1 + t.rel / 1e3 + state.stats.Smarts / 1500))
                  )
                    return (
                      say(FL_I18N.L("SERIAL_KILLER_MY_PEN_PAL_BROKE_ME", { FIRST: t.first, LAST: t.last, NAME: o.name })),
                      (e().notice = 100),
                      W(15),
                      (e().fugitive = !0),
                      At().splice(At().indexOf(t), 1),
                      notice(
                        FL_I18N.L("SERIAL_KILLER_BROKEN_OUT"),
                        `${any(Rt).replace(/\{n\}/g, t.first)}<br><br>${FL_I18N.L("SERIAL_KILLER_YOU_RE_FREE_AND_EVERY")}`,
                        () =>
                          release(
                            FL_I18N.L("SERIAL_KILLER_I_ESCAPED_FROM_WITH_HELP", { NAME: o.name, FIRST: t.first }),
                            FL_I18N.L("CRIME_AND_ESCAPED"),
                          ),
                        !0,
                      )
                    );
                  const a = rint(15, 40);
                  o.death || (o.years = Math.min(99, o.years + a)),
                    (o.behavior = clamp(o.behavior - 30)),
                    (t.jailed = !0),
                    (o.inmates ||= yardCrowd()),
                    o.inmates.push({
                      name: `${t.first} ${t.last}`,
                      g: t.g,
                      ageOffset: t.off,
                      look: t.look,
                      rel: 90,
                      crazy: rint(30, 80),
                      size: rint(20, 60),
                      respect: rint(10, 30),
                      sexuality: any(SEXUALITIES),
                      gang: null,
                      crime: FL_I18N.L("SERIAL_KILLER_AIDING_A_PRISON_ESCAPE"),
                      penpal: !0,
                    }),
                    say(
                      FL_I18N.L("SERIAL_KILLER_MY_ESCAPE_PLAN_WITH_FAILED", { FIRST: t.first, LAST: t.last, VALUE: o.death ? FL_I18N.L("SERIAL_KILLER_SENT_BACK_TO_DEATH_ROW") : FL_I18N.L("SERIAL_KILLER_MORE_YEARS", { A: a }) }),
                    ),
                    crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
                    notice(
                      FL_I18N.L("MY_JOB_CAUGHT"),
                      `${any(Wt).replace(/\{n\}/g, t.first)}<br><br>${FL_I18N.L("SERIAL_KILLER_WAS_ARRESTED_FOR_HELPING_YOU", { L: o.death ? FL_I18N.L("SERIAL_KILLER_YOU_WERE_DRAGGED_BACK_TO") : FL_I18N.L("SERIAL_KILLER_YEARS_WERE_ADDED_TO_YOUR", { A: a }), FIRST: t.first })}`,
                      () => {
                        (Bt = null), openPrison();
                      },
                      !0,
                      b(FL_I18N.L("CRIME_AND_BEHAVIOR"), o.behavior),
                    );
                },
              ],
              [FL_I18N.L("ACCOUNT_MARKET_NOT_YET"), () => {}],
            ],
          });
        })(t),
      stop: () => {
        At().splice(At().indexOf(t), 1),
          say(FL_I18N.L("SERIAL_KILLER_I_STOPPED_WRITING_TO", { FIRST: t.first, LAST: t.last })),
          notice(FL_I18N.L("SERIAL_KILLER_STOPPED_WRITING"), FL_I18N.L("SERIAL_KILLER_YOU_STOPPED_ANSWERING_S_LETTERS", { FIRST: t.first }), null, !0),
          Ft();
      },
    };
    sList.querySelectorAll("[data-pa]").forEach(
      (e) =>
        (e.onclick = () => {
          e.classList.contains("dis") || (play("choice"), r[e.dataset.pa]());
        }),
    );
  }
  const Dt = (e, t) => {
    (e.did[t] = state.age), e.letters++;
  };
  const Wt = [
      "{n} tried to smuggle a hacksaw in a birthday cake. The guard who cut the cake found it.",
      "{n} hired a helicopter, but the pilot recognized your name and called the FBI.",
      "{n} bribed a guard who turned out to be wearing a wire.",
      "You squeezed through the air vent {n} told you about, and dropped straight into the warden's office.",
      "{n} was waiting in the getaway car, parked in a tow-away zone right outside the prison.",
      "The tunnel {n} helped you dig for months collapsed halfway through.",
      "{n} posted about the plan on social media. The police read it before you even got the message.",
      "{n} smuggled in a laundry worker uniform, but you forgot to take off your prison ID badge.",
      "You made it over the wall, but {n} drove the getaway car straight into a police checkpoint.",
      "A guard dog caught your scent in the drainage pipe {n} found on a map.",
    ],
    Rt = [
      "You climbed into a laundry cart and {n} drove the truck straight out the front gate.",
      "{n} cut the fence at 3 AM and had a car running on the other side.",
      "{n} got a job in the prison kitchen and smuggled you out in a food delivery truck.",
    ];
  const Ot = [
      ["self", "Self-Portrait", 450, FL_I18N.L("SERIAL_KILLER_A_PENCIL_PORTRAIT_OF_YOURSELF")],
      ["victim", FL_I18N.L("SERIAL_KILLER_PORTRAIT_OF_A_VICTIM"), 1100, FL_I18N.L("SERIAL_KILLER_A_SOFT_DETAILED_DRAWING_OF")],
      ["clown", FL_I18N.L("SERIAL_KILLER_CLOWN_PAINTING"), 900, FL_I18N.L("SERIAL_KILLER_A_SMILING_CLOWN_SOMETHING_IS")],
      ["cell", FL_I18N.L("SERIAL_KILLER_YOUR_CELL"), 250, FL_I18N.L("SERIAL_KILLER_THE_FOUR_WALLS_YOU_STARE")],
      ["skull", FL_I18N.L("SERIAL_KILLER_SKULL"), 350, FL_I18N.L("SERIAL_KILLER_A_SKULL_SHADED_WITH_A")],
      ["chair", FL_I18N.L("SERIAL_KILLER_THE_ELECTRIC_CHAIR"), 600, FL_I18N.L("SERIAL_KILLER_THE_CHAIR_DRAWN_FROM_MEMORY")],
      ["flower", FL_I18N.L("SERIAL_KILLER_A_FLOWER"), 150, FL_I18N.L("SERIAL_KILLER_A_SINGLE_ROSE_NOBODY_EXPECTS")],
      ["weapon", FL_I18N.L("SERIAL_KILLER_YOUR_WEAPON"), 950, FL_I18N.L("SERIAL_KILLER_YOUR_SIGNATURE_WEAPON_DRAWN_IN")],
      ["fan", FL_I18N.L("SERIAL_KILLER_PORTRAIT_OF_A_FAN"), 400, FL_I18N.L("SERIAL_KILLER_ONE_OF_YOUR_PEN_PALS")],
      [
        "map",
        FL_I18N.L("SERIAL_KILLER_MYSTERIOUS_MAP"),
        2200,
        FL_I18N.L("SERIAL_KILLER_A_HAND_DRAWN_MAP_WITH"),
      ],
      ["scene", FL_I18N.L("SERIAL_KILLER_CRIME_SCENE_SKETCH"), 1500, FL_I18N.L("SERIAL_KILLER_A_QUIET_ROOM_NOBODY_KNOWS")],
      ["abstract", FL_I18N.L("SERIAL_KILLER_ABSTRACT_ART"), 200, FL_I18N.L("SERIAL_KILLER_RED_SCRIBBLES_LOTS_OF_RED")],
    ],
    qt = [
      [FL_I18N.L("SMUGGLING_A_PRIVATE_COLLECTOR"), 1],
      [FL_I18N.L("SERIAL_KILLER_A_TRUE_CRIME_SUPERFAN"), 0.8],
      [FL_I18N.L("SERIAL_KILLER_THE_MUSEUM_OF_DEATH"), 1.3],
      [FL_I18N.L("SERIAL_KILLER_AN_ANONYMOUS_BIDDER"), 1.1],
      [FL_I18N.L("SERIAL_KILLER_AN_ART_GALLERY_OWNER"), 1.2],
      [FL_I18N.L("SERIAL_KILLER_A_PODCAST_HOST"), 0.9],
      [FL_I18N.L("SERIAL_KILLER_A_HORROR_MOVIE_DIRECTOR"), 1.25],
    ],
    Gt = (t, o) => {
      const a = e().fame;
      return Math.max(50, 10 * Math.round((t * (0.4 + o / 100) * (1 + (a / 100) ** 1.6 * 28)) / 10));
    };
  function Kt() {
    const t = state.prison;
    (t.art ||= []),
      (Bt = Kt),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_DRAWINGS")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => {
        (Bt = null), openPrison();
      });
    const o = 3 - (t.drew && t.drew.age === state.age ? t.drew.n : 0);
    (sList.innerHTML =
      `<div class="row" style="height:auto;padding:10px 16px"><img src="${a("1f3a8")}"><div class="t"><span>${FL_I18N.L("SERIAL_KILLER_YOU_CAN_DRAW_MORE_THIS", { L: e().fame >= 40 ? FL_I18N.L("SERIAL_KILLER_COLLECTORS_PAY_A_FORTUNE_FOR") : e().fame >= 15 ? FL_I18N.L("SERIAL_KILLER_PEOPLE_WILL_PAY_DECENT_MONEY") : FL_I18N.L("SERIAL_KILLER_HARDLY_ANYONE_KNOWS_YOUR_NAME"), O: o })}</span></div></div>` +
      (t.art.length
        ? `<div class="sec">${FL_I18N.L("SERIAL_KILLER_YOUR_DRAWINGS")}</div>` +
          t.art
            .map((e, t) =>
              V(`data-sa="${t}"`, a("1f5bc-fe0f"), e.t, FL_I18N.L("SERIAL_KILLER_WORTH_ABOUT", { USD: usd(Gt(e.base, e.q)) }), DOTS),
            )
            .join("")
        : "") +
      `<div class="sec">${FL_I18N.L("SERIAL_KILLER_DRAW_SOMETHING")}</div>` +
      Ot.map(([e, t, n, r]) =>
        V(`data-dw="${e}"`, a("270f-fe0f"), t, o > 0 ? r : FL_I18N.L("SERIAL_KILLER_YOU_RE_OUT_OF_PAPER"), DOTS, o <= 0),
      ).join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-dw]").forEach(
        (e) =>
          (e.onclick = () => {
            e.classList.contains("dis") ||
              (play("choice"),
              (function ([e, t, o]) {
                const a = state.prison;
                a.drew =
                  a.drew && a.drew.age === state.age
                    ? { age: state.age, n: a.drew.n + 1 }
                    : { age: state.age, n: 1 };
                const n = clamp(rint(25, 75) + Math.round(state.stats.Smarts / 5) + rint(-10, 15));
                a.art.push({ k: e, t: t, base: o, q: n }),
                  (state.stats.Happiness = clamp(state.stats.Happiness + rint(1, 4))),
                  say(FL_I18N.L("SERIAL_KILLER_I_DREW_IN_MY_CELL", { H: h(t), TO_LOWER_CASE: t.toLowerCase() })),
                  Nt(
                    FL_I18N.L("SERIAL_KILLER_DRAWING"),
                    FL_I18N.L("SERIAL_KILLER_YOU_SPENT_DAYS_ON_YOUR", { TO_LOWER_CASE: t.toLowerCase(), VALUE: n >= 80 ? FL_I18N.L("SERIAL_KILLER_HONESTLY_BEAUTIFUL") : n >= 50 ? FL_I18N.L("SERIAL_KILLER_PRETTY_GOOD") : FL_I18N.L("SERIAL_KILLER_ROUGH_BUT_IT_HAS_SOMETHING") }),
                    b(FL_I18N.L("HOUSING_CARS_QUALITY"), n),
                  );
              })(Ot.find((t) => t[0] === e.dataset.dw)));
          }),
      ),
      sList.querySelectorAll("[data-sa]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"),
              (function (t) {
                const o = qt
                    .slice()
                    .sort(() => Math.random() - 0.5)
                    .slice(0, 2),
                  n = Gt(t.base, t.q),
                  r = o.map(([e, t]) => [e, 10 * Math.round((n * t * (0.85 + 0.4 * Math.random())) / 10)]);
                jCard({
                  tag: FL_I18N.L("KID_EVENTS_ART"),
                  iconSrc: a("1f5bc-fe0f"),
                  title: t.t,
                  close: !0,
                  lead: `${FL_I18N.L("SERIAL_KILLER_TWO_BUYERS_WANT_YOUR", { TO_LOWER_CASE: t.t.toLowerCase() })}<br><br>${FL_I18N.L("SERIAL_KILLER_WHO_WILL_YOU_SELL_IT")}`,
                  rows: r.map(([e, t]) => [e, usd(t)]),
                  bars: [
                    [FL_I18N.L("HOUSING_CARS_QUALITY"), t.q],
                    [FL_I18N.L("RENTALS_YOUR_FAME"), e().fame, "#e8b500"],
                  ],
                  choices: [
                    ...r.map(([e, o]) => [
                      FL_I18N.L("SERIAL_KILLER_SELL_TO", { REPLACE: e.replace(/^(A|An|The) /, (e) => e.toLowerCase()) }),
                      () => {
                        const a = state.prison;
                        a.art.splice(a.art.indexOf(t), 1),
                          (state.money += o),
                          chaChing(),
                          W(1),
                          say(
                            FL_I18N.L("SERIAL_KILLER_I_SOLD_MY_FROM_PRISON", { TO_LOWER_CASE: t.t.toLowerCase(), TO_LOWER_CASE_2: e.toLowerCase(), USD: usd(o) }),
                          ),
                          Nt(FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), FL_I18N.L("SERIAL_KILLER_BOUGHT_YOUR_FOR", { E: e, TO_LOWER_CASE: t.t.toLowerCase(), USD: usd(o) }));
                      },
                    ]),
                    [FL_I18N.L("FAMILY_EVENTS_KEEP_IT"), () => {}],
                  ],
                });
              })(state.prison.art[+t.dataset.sa]);
          }),
      );
  }
  const zt = openPrison;
  openPrison = function () {
    const t = zt.apply(this, arguments);
    Bt = null;
    const o = state.prison;
    if (!(o && o.killer && e() && e().on)) return t;
    const n = Ct().length,
      r =
        V(
          'data-skp="letters"',
          a("1f48c"),
          FL_I18N.L("SERIAL_KILLER_LETTERS"),
          n
            ? FL_I18N.L("SERIAL_KILLER_NEW_LETTER_FROM_PEOPLE_WHO", { N: n, VALUE: 1 === n ? "" : "s" })
            : FL_I18N.L("SERIAL_KILLER_PEN_PAL_2", { LENGTH: At().length, VALUE: 1 === At().length ? "" : "s" }),
          CHEV,
        ) + V('data-skp="draw"', a("1f3a8"), FL_I18N.L("SERIAL_KILLER_DRAWINGS_2"), FL_I18N.L("SERIAL_KILLER_DRAW_AND_SELL_YOUR_ART"), CHEV),
      i = [...sList.querySelectorAll(".sec")].find((e) => /Activities/.test(e.textContent));
    return (
      i ? i.insertAdjacentHTML("afterend", r) : sList.insertAdjacentHTML("afterbegin", r),
      (sList.querySelector('[data-skp="letters"]').onclick = () => {
        play("choice"), Ft();
      }),
      (sList.querySelector('[data-skp="draw"]').onclick = () => {
        play("choice"), Kt();
      }),
      t
    );
  };
  const Vt = [
    ["family", FL_I18N.L("KID_EVENTS_FAMILY")],
    ["friend", FL_I18N.L("KID_EVENTS_FRIENDS")],
    ["lover", FL_I18N.L("JOBS_AND_PARTNERS")],
    ["coworker", FL_I18N.L("CARTEL_COWORKERS")],
  ];
  function Ut() {
    e();
    const t = (function () {
      const t = [],
        o = new Set(
          e()
            .targets.filter((e) => e.known)
            .map((e) => e.known.name),
        ),
        a = (e, a, n, r, i, s, d) => {
          !o.has(a) &&
            i &&
            s >= 12 &&
            t.push({ kind: e, name: a, title: n, g: r, look: i, age: s, rel: d ?? 50 });
        };
      for (const e of victims())
        a("Friend" === e.title ? "friend" : "family", e.name, e.title, e.g, e.look, e.age, e.love);
      for (const e of state.lovers || [])
        e.dead || a("lover", `${e.first} ${e.last}`, loverTitle(e), e.g, e.look, loverAge(e), e.rel);
      const n = state.job;
      return (
        n &&
          [n.boss, ...(n.coworkers || [])]
            .filter(Boolean)
            .forEach((e) =>
              a(
                "coworker",
                `${e.first} ${e.last}`,
                e === n.boss ? FL_I18N.L("SERIAL_KILLER_BOSS") : FL_I18N.L("WAR_AND_COWORKER"),
                e.g,
                e.look,
                e.age || 35,
                e.rel,
              ),
            ),
        t
      );
    })();
    (N = Ut),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_PEOPLE_YOU_KNOW")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => U()),
      (sList.innerHTML =
        `<div class="row" style="height:auto;padding:10px 16px"><div class="t"><span>${FL_I18N.L("SERIAL_KILLER_THEY_ALREADY_TRUST_YOU_AND")}</span></div></div>` +
        (t.length
          ? Vt.map(([e, o]) => {
              const a = t.filter((t) => t.kind === e);
              return a.length
                ? `<div class="sec">${o}</div>` +
                    a
                      .map(
                        (e) =>
                          `<div class="row" data-kn="${t.indexOf(e)}"><i class="kf" data-i="${t.indexOf(e)}"></i><div class="t"><b>${e.name} <em>(${e.title})</em></b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), e.rel)}</div>${DOTS}</div>`,
                      )
                      .join("")
                : "";
            }).join("")
          : `<div class="row dis"><img src="${o("magnifier")}"><div class="t"><b>${FL_I18N.L("SERIAL_KILLER_NOBODY_TO_STALK")}</b><span>${FL_I18N.L("SERIAL_KILLER_YOU_DON_T_KNOW_ANYONE")}</span></div></div>`)),
      sList.querySelectorAll("i.kf").forEach((e) => {
        const o = t[+e.dataset.i];
        e.replaceWith(npcFace(o.look, o.g, o.age, o.rel < 25 ? "sad" : "happy", "face"));
      }),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-kn]").forEach(
        (a) =>
          (a.onclick = () => {
            play("choice"),
              (function (t) {
                const a = e();
                if (a.targets.length >= 5)
                  return notice(
                    FL_I18N.L("SERIAL_KILLER_TOO_MANY_VICTIMS"),
                    FL_I18N.L("SERIAL_KILLER_YOU_RE_ALREADY_STALKING_5_2"),
                    null,
                    !0,
                  );
                const [n, ...r] = t.name.split(" "),
                  i = t.title.toLowerCase();
                y({
                  person: { name: t.name, look: t.look, g: t.g, age: t.age, mood: "happy" },
                  iconSrc: o("magnifier"),
                  title: FL_I18N.L("SERIAL_KILLER_SOMEONE_YOU_KNOW"),
                  close: !0,
                  lead: `${FL_I18N.L("SERIAL_KILLER_YOU_RE_THINKING_ABOUT_ADDING", { I: i, N: n })}<br><br>${any([FL_I18N.L("SERIAL_KILLER_THEY_WOULD_NEVER_SUSPECT_YOU"), FL_I18N.L("SERIAL_KILLER_YOU_ALREADY_KNOW_WHERE_THEY"), FL_I18N.L("SERIAL_KILLER_THEY_TRUST_YOU_COMPLETELY_THAT")])}`,
                  rows: [
                    [FL_I18N.L("WAR_AND_RELATIONSHIP"), t.title],
                    [FL_I18N.L("GAME_HTML_AGE"), t.age],
                  ],
                  bars: [[FL_I18N.L("SERIAL_KILLER_THEIR_TRUST_IN_YOU"), t.rel]],
                  choices: [
                    [
                      FL_I18N.L("SERIAL_KILLER_START_STALKING_THEM"),
                      () => {
                        const e = {
                          first: n,
                          last: r.join(" ") || SURNAME,
                          g: t.g,
                          off: t.age - state.age,
                          look: t.look,
                          job: t.title,
                          where: "known",
                          cop: !1,
                          prep: rint(30, 40),
                          trust: clamp(Math.max(55, t.rel + 15)),
                          evidence: rint(3, 8),
                          sus: 0,
                          broke: !1,
                          planted: !1,
                          did: {},
                          known: { kind: t.kind, name: t.name, title: t.title },
                        };
                        a.targets.push(e),
                          say(FL_I18N.L("SERIAL_KILLER_I_STARTED_SECRETLY_STALKING_MY", { I: i, NAME: t.name })),
                          F(
                            FL_I18N.L("SERIAL_KILLER_NEW_VICTIM"),
                            `${FL_I18N.L("SERIAL_KILLER_YOU_VE_STARTED_WATCHING_YOUR", { I: i, N: n })}<br><br>${t.rel >= 60 ? FL_I18N.L("SERIAL_KILLER_THEY_HAVE_NO_IDEA") : FL_I18N.L("SERIAL_KILLER_YOU_TWO_AREN_T_CLOSE")}`,
                            b(FL_I18N.L("SERIAL_KILLER_THEIR_TRUST"), e.trust),
                          );
                      },
                    ],
                    [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => P()],
                  ],
                });
              })(t[+a.dataset.kn]);
          }),
      );
  }
  function Jt(e, t = !0) {
    const o = (function (e) {
      return (
        (e &&
          (state.parents.find((t) => `${t.first} ${SURNAME}` === e.name && !t.dead) ||
            (state.family || []).find((t) => `${t.first} ${t.last}` === e.name && !t.dead) ||
            (state.friends || []).find((t) => `${t.first} ${t.last}` === e.name) ||
            (state.lovers || []).find((t) => `${t.first} ${t.last}` === e.name && !t.dead))) ||
        null
      );
    })(e);
    o && ((o.skFear = t), (o.rel = t ? 0 : Math.max(o.rel || 0, 15)));
  }
  const _t = [
    '{n} backed away from you, shaking. "Stay away from me. I\'m calling the police."',
    "{n} grabbed {his} phone the second {he} saw you. \"Don't come any closer. I swear I'll call 911.\"",
    '{n} slammed the door in your face. Through the door you hear {him} dialing. "Yes, police? He\'s here." ',
    '"I know what you did," {n} whispered. "I know what you are. I\'m calling the police right now."',
    '{n} started screaming the moment you walked in. "Somebody call the police!"',
    '{n} pulled out {his} phone and held up the screen. 9-1-1 is already typed in. "Leave. Now."',
  ];
  function Qt(t, o, n) {
    const i = s(t.g || t.gender || "f"),
      d = (o && o.name) || `${t.first} ${t.last || SURNAME}`,
      l = t.first,
      h = any(_t)
        .replace(/\{n\}/g, l)
        .replace(/\{he\}/g, i.he)
        .replace(/\{him\}/g, i.him)
        .replace(/\{his\}/g, i.his)
        .replace("He's here", ("f" === state.gender ? FL_I18N.L("LIFE_EVENTS_SHE") : "He") + "'s here"),
      u = (o && o.age) || (null != t.ageAtBirth ? t.ageAtBirth + state.age : 40);
    w("detective"),
      jCard({
        tag: (o && o.role) || FL_I18N.L("WAR_AND_RELATIONSHIP"),
        person: { name: d, look: t.look, g: t.g || t.gender, age: u, mood: "angry" },
        iconSrc: a("1f4de"),
        title: FL_I18N.L("SERIAL_KILLER_CALLING_THE_POLICE"),
        lead: `${h}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), 0]],
        choices: [
          [
            FL_I18N.L("MILEV_SEALS_LEAVE"),
            () => {
              if (chance(0.5))
                return (
                  g(rint(8, 14)),
                  say(FL_I18N.L("SERIAL_KILLER_CALLED_THE_POLICE_AFTER_I_2", { D: d })),
                  !mods.neverCaught && chance(0.15)
                    ? (notice(
                        FL_I18N.L("ACCOUNT_SECURITY_POLICE"),
                        FL_I18N.L("SERIAL_KILLER_CALLED_THE_POLICE_AND_THEY_2", { L: l }),
                        null,
                        !0,
                      ),
                      busted(FL_I18N.L("CRIME_AND_ATTEMPTED_MURDER")))
                    : notice(
                        FL_I18N.L("ACCOUNT_SECURITY_POLICE"),
                        FL_I18N.L("SERIAL_KILLER_YOU_LEFT_BUT_CALLED_THE", { L: l }),
                        n,
                        !0,
                        b(FL_I18N.L("CRIME_AND_NOTORIETY"), e().notice, r),
                      )
                );
              say(FL_I18N.L("SERIAL_KILLER_I_LEFT_BEFORE_COULD_CALL", { D: d })),
                notice(FL_I18N.L("CRIME_AND_LEFT"), FL_I18N.L("SERIAL_KILLER_YOU_LEFT_BEFORE_COULD_FINISH", { L: l }), n, !0);
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_KILL_THEM"),
            () => {
              const e = (function (e, t, o) {
                const a = victims().find((e) => e.name === t);
                return (
                  a ||
                  ((state.lovers || []).includes(e)
                    ? {
                        name: t,
                        rel: `your ${((o && o.role) || "partner").toLowerCase()}`,
                        title: (o && o.role) || FL_I18N.L("JOBS_PARTNER"),
                        g: e.g,
                        look: e.look,
                        age: loverAge(e),
                        love: e.rel,
                        kill: () => {
                          (e.dead = !0),
                            (e.diedAt = state.age),
                            state.lovers.splice(state.lovers.indexOf(e), 1),
                            state.spouse &&
                              `${state.spouse.first} ${state.spouse.last}` === t &&
                              (state.spouse.dead = !0);
                        },
                      }
                    : null)
                );
              })(t, d, o);
              if (!e) return notice(FL_I18N.L("FAMILY_DRAMA_TOO_LATE"), FL_I18N.L("SERIAL_KILLER_IS_GONE", { L: l }), n, !0);
              screen.classList.remove("open"), murderCard([e]);
            },
          ],
        ],
      });
  }
  const Xt = bindRelActs;
  bindRelActs = function (e, t, o) {
    Xt.apply(this, arguments),
      e &&
        e.skFear &&
        sList.querySelectorAll("[data-a]").forEach((a) => {
          "edit" !== a.dataset.a &&
            (a.onclick = () => {
              play("choice"), Qt(e, t, o);
            });
        });
  };
  const Zt = parentAction;
  parentAction = function (e, t, o, a) {
    return e && e.skFear
      ? Qt(e, a || { name: `${e.first} ${SURNAME}`, role: e.role, age: e.ageAtBirth + state.age }, o)
      : Zt.apply(this, arguments);
  };
  const eo = {
      parent: [
        [
          "Bring up {his} favorite childhood story about you",
          "You asked {n} to tell the story about you as a baby again. {He} told it twice and hugged you at the end.",
          '{n} squinted at you. "Since when do you want to hear that story?" Then {he} told it anyway.',
        ],
        [
          "Help with chores around {his} house",
          "You fixed the leaky faucet and cleaned the gutters. {n} told all {his} friends what a good kid {he} raised.",
          '{n} watched you clean the gutters with a confused look. "Are you dying or something?"',
        ],
        [
          "Ask for {his} famous recipe",
          "{n} spent the afternoon teaching you {his} recipe. {He} said it was the best day {he}'d had in years.",
          '{n} laughed. "You never cooked a day in your life." But {he} wrote it down for you anyway.',
        ],
        [
          "Thank {him} for everything {he} did for you",
          '{n} teared up. "I always hoped you\'d understand one day."',
          '{n} looked at you for a long time. "Are you in some kind of trouble?" You laughed it off.',
        ],
        [
          FL_I18N.L("SERIAL_KILLER_LOOK_THROUGH_OLD_FAMILY_PHOTO"),
          "You and {n} spent hours laughing at old photos. {He} keeps one of you on {his} fridge now.",
          "{n} noticed you lingering on a photo a little too long, but shrugged it off.",
        ],
        [
          "Take {him} out to {his} favorite restaurant",
          "You took {n} to the restaurant {he} loves. {He} told the waiter you were {his} favorite child.",
          '"What did you break?" {n} asked. You both laughed, and {he} ordered dessert.',
        ],
        [
          "Ask about {his} health",
          "{n} told you all about {his} doctor appointments. {He} loves that you care.",
          '{n} raised an eyebrow. "You never ask about that." But {he} answered every question.',
        ],
        [
          FL_I18N.L("SERIAL_KILLER_PROMISE_TO_VISIT_MORE_OFTEN"),
          '{n} hugged you at the door. "I\'d love that."',
          '"You always say that," {n} said, but {he} was smiling.',
        ],
      ],
      sibling: [
        [
          FL_I18N.L("SERIAL_KILLER_BRING_UP_AN_INSIDE_JOKE"),
          "You and {n} laughed until you cried. Just like old times.",
          '{n} gave you a weird look, then cracked up anyway. "I forgot about that."',
        ],
        [
          "Cover for {him} with Mom and Dad",
          "You covered for {n} with your parents. {He} said {he} owes you big time.",
          '"Why are you being so nice?" {n} asked, but {he} took the help.',
        ],
        [
          "Offer to help {him} move",
          "You spent the whole weekend helping {n} move. {He} gave you a spare key to the new place.",
          "{n} was suspicious that you volunteered, but {he} let you carry the couch.",
        ],
        [
          FL_I18N.L("SERIAL_KILLER_SETTLE_AN_OLD_FIGHT"),
          "You apologized for that thing from years ago. {n} hugged you for the first time in years.",
          '"You remember that?" {n} said, confused. But {he} accepted the apology.',
        ],
        [
          "Take {his} side against the family",
          'You backed up {n} at the family dinner. {He} texted you "thank you" with ten hearts.',
          "{n} was surprised you took {his} side, but {he} isn't complaining.",
        ],
        [
          FL_I18N.L("SERIAL_KILLER_PLAN_A_SIBLING_TRIP"),
          "{n} loved the idea. You're going camping, just the two of you.",
          '"Since when do you want to hang out with me?" {n} asked, but {he} said yes.',
        ],
        [
          "Lend {him} money",
          "You lent {n} money and told {him} not to worry about paying it back. {He} trusts you completely now.",
          "{n} looked at the money, then at you. \"What's the catch?\" There wasn't one. {He} took it.",
        ],
        [
          "Babysit {his} kids",
          "{n} got a night off for the first time in months. {He} thinks you're the best.",
          "{n} called twice to check on the kids. Then {he} relaxed.",
        ],
      ],
      child: [
        [
          "Bring up {his} favorite memory with you",
          '{n} smiled and hugged you. "I love you."',
          '{n} gave you a funny look. "Why are you being so sentimental?" Then {he} hugged you anyway.',
        ],
        [
          "Give {him} money for something {he} wants",
          "{n} couldn't stop thanking you.",
          '"Is this a bribe?" {n} asked. You laughed. {He} kept the money.',
        ],
        [
          "Take {him} on a trip",
          "You and {n} had the best week together.",
          "{n} wondered why you suddenly wanted to spend time together, but had fun anyway.",
        ],
        [
          "Tell {him} how proud you are",
          '{n} got quiet, then said "Thanks. That means a lot."',
          '{n} looked at you strangely. "Are you okay?" You said you were fine.',
        ],
        [
          "Help {him} with {his} problems",
          "You listened to {n} for hours. {He} said you're the only one who gets {him}.",
          "{n} was surprised you were paying attention, but {he} opened up.",
        ],
        [
          "Teach {him} something you know",
          "You spent the weekend teaching {n} a skill. {He} loved it.",
          "{n} rolled {his} eyes at first, but by the end {he} was having fun.",
        ],
      ],
      relative: [
        [
          FL_I18N.L("SERIAL_KILLER_BRING_UP_AN_OLD_FAMILY"),
          "You and {n} talked about that one holiday for hours. {He} invited you to the next one.",
          "{n} didn't remember it the way you do, but {he} laughed along.",
        ],
        [
          FL_I18N.L("SERIAL_KILLER_ASK_ABOUT_THE_FAMILY_TREE"),
          "{n} pulled out old photos and told you every story. {He} loved it.",
          "{n} wondered why you suddenly cared, but kept talking.",
        ],
        [
          "Send {him} a birthday card",
          '{n} called to thank you. "Nobody else remembered."',
          "{n} was surprised you knew {his} birthday, but happy about it.",
        ],
        [
          "Help {him} with something around the house",
          "You spent the day helping {n}. {He} told the whole family about it.",
          '"You didn\'t have to do that," {n} said, a little confused, but grateful.',
        ],
        [
          FL_I18N.L("SERIAL_KILLER_GOSSIP_ABOUT_THE_REST_OF"),
          "You and {n} gossiped for hours. You're {his} favorite relative now.",
          '{n} said "I shouldn\'t say this, but..." and kept going.',
        ],
        [
          "Visit {him} out of the blue",
          "{n} was thrilled to see you.",
          '"What are you doing here?" {n} asked, then put the kettle on.',
        ],
      ],
      lover: [
        [
          "Plan a surprise date at {his} favorite place",
          '{n} cried when {he} saw where you took {him}. "You remembered."',
          "{n} wondered what you did wrong, but loved every second.",
        ],
        [
          "Write {him} a love letter",
          "{n} keeps your letter in {his} wallet now.",
          '{n} read it twice. "This is a little intense... but I love it."',
        ],
        [
          FL_I18N.L("SERIAL_KILLER_TALK_ABOUT_YOUR_FUTURE_TOGETHER"),
          "{n} lit up talking about the house and the kids you'll have.",
          '{n} was surprised you brought it up, but {he} said "I want that too."',
        ],
        [
          "Cook {his} favorite meal",
          "{n} came home to dinner on the table. {He} said you're perfect.",
          '"Who are you and what did you do with my partner?" {n} joked, then ate two plates.',
        ],
        [
          FL_I18N.L("SERIAL_KILLER_ASK_TO_MOVE_IN_TOGETHER"),
          "{n} said yes before you even finished asking.",
          '{n} hesitated, then smiled. "Okay. Yeah. Let\'s do it."',
        ],
        [
          "Tell {him} {he}'s the only one who understands you",
          "{n} held your hand all night. {He} trusts you with {his} life.",
          "{n} said you've been acting different lately, but {he} likes it.",
        ],
        [
          "Surprise {him} with a gift",
          "{n} wears your gift every single day.",
          '"What\'s the occasion?" {n} asked. "No occasion," you said. {He} loved it.',
        ],
        [
          "Isolate {him} from {his} friends",
          "You convinced {n} {his} friends don't really care about {him}. Now {he} only has you.",
          "{n} said you were being a little jealous, but {he} stayed home with you anyway.",
        ],
      ],
      friend: [
        [
          FL_I18N.L("SERIAL_KILLER_BRING_UP_THE_CRAZIEST_NIGHT"),
          "You and {n} laughed about that night for an hour. Best friends forever.",
          "{n} remembered it a little differently, but laughed anyway.",
        ],
        [
          "Help {him} through a breakup",
          "You stayed up all night with {n}. {He} said {he}'d be lost without you.",
          "\"You hated my ex, didn't you?\" {n} asked. You didn't deny it. {He} laughed.",
        ],
        [
          FL_I18N.L("SERIAL_KILLER_PLAN_A_WEEKEND_TRIP_TOGETHER"),
          "{n} is already counting down the days.",
          "{n} was surprised you planned it, but {he}'s in.",
        ],
        [
          "Go to {his} favorite band's concert",
          "You and {n} screamed every song. {He} said it was the best night of {his} life.",
          '"I didn\'t know you even liked them," {n} said. You do now.',
        ],
        [
          "Keep {his} biggest secret",
          "You promised to take {n}'s secret to the grave. {He} believes you.",
          "{n} looked nervous after telling you, but {he} trusts you.",
        ],
        [
          "Help {him} move apartments",
          "You hauled boxes all day. {n} gave you a spare key.",
          "{n} kept asking why you were being so helpful, but accepted the help.",
        ],
        [
          "Defend {him} when someone talks trash",
          "You stood up for {n} in front of everyone. {He} won't forget it.",
          "{n} was surprised you went that far for {him}, but {he} was grateful.",
        ],
        [
          "Tell {him} {he}'s your best friend",
          "{n} said \"you're mine too.\" You're inseparable now.",
          '{n} laughed. "Are you drunk?" But {he} said it back.',
        ],
      ],
      coworker: [
        [
          "Cover {his} shift",
          "{n} said you saved {his} life. {He} owes you.",
          "{n} was surprised you offered, but took the day off.",
        ],
        [
          FL_I18N.L("SERIAL_KILLER_GRAB_LUNCH_TOGETHER_EVERY_DAY"),
          "You and {n} are lunch buddies now. {He} tells you everything about {his} life.",
          "{n} wondered why you suddenly want to hang out, but {he} likes the company.",
        ],
        [
          "Help {him} with a big project",
          "You helped {n} finish the project on time. {He} got the credit and thanked you for it.",
          "{n} was suspicious you wanted to help, but {he} was desperate.",
        ],
        [
          FL_I18N.L("SERIAL_KILLER_COMPLAIN_ABOUT_THE_BOSS_TOGETHER"),
          "You and {n} bonded over hating the boss. You're on the same team now.",
          "{n} looked around nervously, then agreed with everything you said.",
        ],
        [
          "Offer {him} a ride home",
          "{n} gets a ride home from you every night now.",
          '{n} hesitated, then said "Sure, why not."',
        ],
        [
          "Remember {his} birthday at work",
          "You brought {n} a cake. {He} said nobody at work ever remembers.",
          "{n} asked how you knew. You said it was on the calendar. {He} believed it.",
        ],
        [
          "Keep a secret about {his} mistake at work",
          "You covered up {n}'s mistake. {He} trusts you completely now.",
          "{n} looked nervous that you knew, but thanked you.",
        ],
      ],
    },
    to = (e) => {
      const t = e.known && e.known.kind,
        o = ((e.known && e.known.title) || "").toLowerCase();
      return "lover" === t
        ? "lover"
        : "friend" === t
          ? "friend"
          : "coworker" === t
            ? "coworker"
            : /mother|father|mom|dad/.test(o)
              ? "parent"
              : /brother|sister|sibling/.test(o)
                ? "sibling"
                : /son|daughter|child/.test(o)
                  ? "child"
                  : "relative";
    };
  const oo = release;
  function ao(t, o) {
    const a = e(),
      n = a.fugitiveP || {};
    a.fugitive = !1;
    const r = {
      crime: /escaping prison/.test(n.crime || "") ? n.crime : FL_I18N.L("CRIME_AND_AND_ESCAPING_PRISON", { CRIME: n.crime || "murder" }),
      years: n.death ? 99 : Math.min(99, (n.years || 30) + o),
      served: n.served || 0,
      name: FL_I18N.L("SERIAL_KILLER_MAX_SECURITY_PRISON", { ANY: any(PRISON_WORDS) }),
      sec: FL_I18N.L("CRIME_AND_MAXIMUM"),
      juv: !1,
      behavior: rint(10, 30),
      respect: clamp((n.respect || 90) + 5),
      gang: null,
      job: null,
      did: {},
      killer: !0,
      death: n.death ? { age: Math.max(state.age + 1, n.death.age), how: n.death.how } : null,
    };
    crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")),
      W(8),
      say(FL_I18N.L("SERIAL_KILLER_I_WAS_CAPTURED_AND_SENT")),
      jCard({
        tag: FL_I18N.L("FERTILITY_AND_JUSTICE"),
        brick: !0,
        iconSrc: "prison/police.png",
        title: FL_I18N.L("SERIAL_KILLER_CAPTURED"),
        lead: `${t}<br><br>${r.death ? FL_I18N.L("SERIAL_KILLER_YOU_WERE_SENT_STRAIGHT_BACK") : FL_I18N.L("SERIAL_KILLER_YEARS_WERE_ADDED_TO_YOUR_2", { O: o })}`,
        rows: [
          [
            FL_I18N.L("CRIME_AND_SENTENCE"),
            r.death ? FL_I18N.L("CRIME_AND_DEATH_2", { HOW: r.death.how }) : r.years >= 99 ? FL_I18N.L("SERIAL_KILLER_LIFE_WITHOUT_PAROLE") : yrs(r.years),
          ],
          [FL_I18N.L("CRIME_AND_PRISON"), r.name],
        ],
        ok: () => goToPrison(r),
      });
  }
  function no(t) {
    const o = e();
    (o.evaded = (o.evaded || 0) + 1),
      W(4),
      g(-rint(2, 6)),
      say(FL_I18N.L("SERIAL_KILLER_I_ESCAPED_THE_POLICE_AGAIN")),
      notice(FL_I18N.L("SERIAL_KILLER_STILL_FREE"), `${t}<br><br>${FL_I18N.L("SERIAL_KILLER_YOU_RE_STILL_ON_THE")}`, null, !0, b(FL_I18N.L("CRIME_AND_NOTORIETY"), o.notice, r));
  }
  release = function (t, o) {
    const a = state.prison,
      n = e();
    return (
      a &&
        a.killer &&
        n &&
        /Escap/i.test(o || "") &&
        ((n.fugitive = !0), (n.fugitiveP = { ...a }), (n.notice = 100), (n.evaded = 0)),
      oo.apply(this, arguments)
    );
  };
  const ro = (e, t, o, a, n = [10, 20]) => [e, () => (chance(t) ? no(o) : ao(a, rint(...n)))],
    io = (e, t, o, a, n) => [
      e,
      () =>
        chance(t)
          ? (function (e, t) {
              crimeSnd(FL_I18N.L("WAR_AND_GUNSHOT")),
                setTimeout(() => crimeSnd(FL_I18N.L("WAR_AND_GUNSHOT")), 350),
                hurt(),
                say(FL_I18N.L("SERIAL_KILLER_I_WAS_SHOT_AND_KILLED", { T: t })),
                notice(FL_I18N.L("BASKETBALL_SHOT"), `${e}`, () => die(FL_I18N.L("SERIAL_KILLER_BEING_SHOT_BY_WHILE_ON", { T: t })), !0);
            })(a, n)
          : chance(0.4)
            ? no(o)
            : void ao(FL_I18N.L("SERIAL_KILLER_BUT_THEY_CAUGHT_YOU_A", { SPLIT: o.split(".")[0] }), rint(20, 35)),
    ],
    so = (e, t) => [e, () => ao(t, rint(5, 10))],
    lo = [
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_SWAT_TEAM"),
        ico: a("1f6a8"),
        lead: FL_I18N.L("SERIAL_KILLER_YOU_HEAR_BOOTS_ON_THE"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_CLIMB_OUT_THE_BATHROOM_WINDOW"),
            0.35,
            FL_I18N.L("SERIAL_KILLER_YOU_SQUEEZED_THROUGH_THE_BATHROOM"),
            FL_I18N.L("SERIAL_KILLER_A_SWAT_OFFICER_WAS_WAITING"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_BARRICADE_THE_DOOR_AND_FIGHT"),
            0.7,
            FL_I18N.L("SERIAL_KILLER_YOU_HELD_THEM_OFF_LONG"),
            FL_I18N.L("SERIAL_KILLER_THE_DOOR_EXPLODED_INWARD_THE"),
            FL_I18N.L("SERIAL_KILLER_A_SWAT_TEAM"),
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_HIDE_IN_THE_CEILING"),
            0.25,
            FL_I18N.L("SERIAL_KILLER_YOU_HID_ABOVE_THE_CEILING"),
            FL_I18N.L("SERIAL_KILLER_A_K9_DOG_STARTED_BARKING"),
          ),
          so(
            FL_I18N.L("SERIAL_KILLER_OPEN_THE_DOOR_WITH_YOUR"),
            FL_I18N.L("SERIAL_KILLER_YOU_OPENED_THE_DOOR_WITH"),
          ),
        ],
      }),
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_CHECKPOINT"),
        ico: a("1f697"),
        lead: FL_I18N.L("SERIAL_KILLER_YOU_TURN_A_CORNER_AND"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_MAKE_A_U_TURN"),
            0.45,
            FL_I18N.L("SERIAL_KILLER_YOU_WHIPPED_THE_CAR_AROUND"),
            FL_I18N.L("SERIAL_KILLER_THREE_PATROL_CARS_BOXED_YOU"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_FLOOR_IT_THROUGH_THE_BARRICADE"),
            0.55,
            FL_I18N.L("SERIAL_KILLER_YOU_SMASHED_THROUGH_THE_BARRICADE"),
            FL_I18N.L("SERIAL_KILLER_OFFICERS_OPENED_FIRE_ON_YOUR"),
            FL_I18N.L("SERIAL_KILLER_POLICE_AT_A_ROADBLOCK"),
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_BLUFF_YOUR_WAY_THROUGH"),
            0.3,
            FL_I18N.L("SERIAL_KILLER_YOU_SMILED_SHOWED_A_FAKE"),
            FL_I18N.L("SERIAL_KILLER_THE_OFFICER_LOOKED_AT_YOUR"),
          ),
          so(FL_I18N.L("SERIAL_KILLER_PULL_OVER_AND_SURRENDER"), FL_I18N.L("SERIAL_KILLER_YOU_PULLED_OVER_AND_PUT")),
        ],
      }),
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_U_S_MARSHALS"),
        ico: o("detective"),
        lead: FL_I18N.L("SERIAL_KILLER_YOU_RE_EATING_AT_A"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_SLIP_OUT_THROUGH_THE_KITCHEN"),
            0.45,
            FL_I18N.L("SERIAL_KILLER_YOU_WALKED_THROUGH_THE_KITCHEN"),
            FL_I18N.L("SERIAL_KILLER_A_THIRD_MARSHAL_WAS_WAITING"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_GRAB_A_STEAK_KNIFE"),
            0.65,
            FL_I18N.L("SERIAL_KILLER_YOU_FOUGHT_YOUR_WAY_OUT"),
            FL_I18N.L("SERIAL_KILLER_BOTH_MARSHALS_DREW_THEIR_GUNS"),
            FL_I18N.L("SERIAL_KILLER_U_S_MARSHALS"),
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_STAY_CALM_AND_FINISH_YOUR"),
            0.4,
            FL_I18N.L("SERIAL_KILLER_THEY_ATE_THEIR_PANCAKES_AND"),
            FL_I18N.L("SERIAL_KILLER_ONE_OF_THEM_FINISHED_HIS"),
          ),
          so(
            FL_I18N.L("SERIAL_KILLER_WALK_OVER_AND_GIVE_YOURSELF"),
            FL_I18N.L("SERIAL_KILLER_YOU_SAT_DOWN_NEXT_TO"),
          ),
        ],
      }),
      () => ({
        t: FL_I18N.L("AVATAR_AND_HELICOPTER"),
        ico: a("1f681"),
        lead: FL_I18N.L("SERIAL_KILLER_A_POLICE_HELICOPTER_S_SPOTLIGHT"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_RUN_FOR_THE_TREE_LINE"),
            0.4,
            FL_I18N.L("SERIAL_KILLER_YOU_MADE_IT_INTO_THE"),
            FL_I18N.L("SERIAL_KILLER_THE_SPOTLIGHT_LOCKED_ONTO_YOU"),
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_LIE_FLAT_IN_THE_TALL"),
            0.35,
            FL_I18N.L("SERIAL_KILLER_YOU_LAY_STILL_FOR_TWO"),
            FL_I18N.L("SERIAL_KILLER_THE_THERMAL_CAMERA_SAW_RIGHT"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_SHOOT_AT_THE_HELICOPTER"),
            0.8,
            FL_I18N.L("SERIAL_KILLER_THE_HELICOPTER_PULLED_AWAY_AND"),
            FL_I18N.L("SERIAL_KILLER_THE_GROUND_TEAM_FOLLOWED_THE"),
            FL_I18N.L("SERIAL_KILLER_A_POLICE_TACTICAL_TEAM"),
          ),
          so(FL_I18N.L("SERIAL_KILLER_STAND_UP_WITH_YOUR_HANDS"), FL_I18N.L("SERIAL_KILLER_YOU_STOOD_UP_IN_THE")),
        ],
      }),
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_MOTEL_RAID"),
        ico: a("1f6cf-fe0f"),
        lead: FL_I18N.L("SERIAL_KILLER_YOU_RE_HIDING_IN_A"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_SNEAK_OUT_THROUGH_THE_ROOM"),
            0.35,
            FL_I18N.L("SERIAL_KILLER_YOU_BROKE_THROUGH_THE_CONNECTING"),
            FL_I18N.L("SERIAL_KILLER_THE_ROOM_NEXT_DOOR_WAS"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_TAKE_THE_MOTEL_CLERK_HOSTAGE"),
            0.75,
            FL_I18N.L("SERIAL_KILLER_YOU_HELD_THE_CLERK_LONG"),
            FL_I18N.L("SERIAL_KILLER_A_SNIPER_ACROSS_THE_STREET"),
            FL_I18N.L("SERIAL_KILLER_A_POLICE_SNIPER"),
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_HIDE_IN_THE_LAUNDRY_ROOM"),
            0.25,
            FL_I18N.L("SERIAL_KILLER_YOU_HID_IN_A_LAUNDRY"),
            FL_I18N.L("SERIAL_KILLER_A_MAID_SCREAMED_WHEN_SHE"),
          ),
          so(
            FL_I18N.L("SERIAL_KILLER_TURN_ON_THE_TV_AND"),
            FL_I18N.L("SERIAL_KILLER_YOU_TURNED_ON_THE_NEWS"),
          ),
        ],
      }),
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_BORDER_CROSSING"),
        ico: o("earth"),
        lead: FL_I18N.L("SERIAL_KILLER_YOU_RE_IN_LINE_AT"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_STAY_IN_LINE_AND_HOPE"),
            0.35,
            FL_I18N.L("SERIAL_KILLER_THE_AGENT_STAMPED_YOUR_PASSPORT"),
            FL_I18N.L("SERIAL_KILLER_THE_AGENT_SCANNED_YOUR_FACE"),
            [15, 25],
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_LEAVE_THE_LINE_AND_TRY"),
            0.3,
            FL_I18N.L("SERIAL_KILLER_YOU_CROSSED_THE_RIVER_AT"),
            FL_I18N.L("SERIAL_KILLER_BORDER_PATROL_FOUND_YOU_HALFWAY"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_RUSH_THE_GATE"),
            0.8,
            FL_I18N.L("SERIAL_KILLER_YOU_RAN_THE_GATE_AND"),
            FL_I18N.L("SERIAL_KILLER_BORDER_AGENTS_OPENED_FIRE"),
            FL_I18N.L("SERIAL_KILLER_BORDER_AGENTS"),
          ),
          so(
            FL_I18N.L("SERIAL_KILLER_TURN_YOURSELF_IN_TO_THE_2"),
            FL_I18N.L("SERIAL_KILLER_YOU_HANDED_THE_AGENT_YOUR"),
          ),
        ],
      }),
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_RECOGNIZED"),
        ico: a("1f441-fe0f"),
        lead: FL_I18N.L("SERIAL_KILLER_A_CASHIER_AT_THE_GROCERY"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_LEAVE_EVERYTHING_AND_WALK_OUT"),
            0.55,
            FL_I18N.L("SERIAL_KILLER_YOU_LEFT_YOUR_CART_AND"),
            FL_I18N.L("SERIAL_KILLER_POLICE_WERE_ALREADY_PULLING_INTO"),
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_PAY_AND_ACT_NATURAL"),
            0.4,
            FL_I18N.L("SERIAL_KILLER_YOU_PAID_IN_CASH_AND"),
            FL_I18N.L("SERIAL_KILLER_SHE_CALLED_THE_POLICE_THE"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_THREATEN_HER"),
            0.5,
            FL_I18N.L("SERIAL_KILLER_SHE_WAS_TOO_SCARED_TO"),
            FL_I18N.L("SERIAL_KILLER_AN_OFF_DUTY_COP_IN"),
            FL_I18N.L("SERIAL_KILLER_AN_OFF_DUTY_POLICE_OFFICER"),
          ),
          so(FL_I18N.L("COUNTERFEIT_WAIT_FOR_THE_POLICE"), FL_I18N.L("SERIAL_KILLER_YOU_SAT_DOWN_ON_THE")),
        ],
      }),
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_K9_UNIT"),
        ico: a("1f415"),
        lead: FL_I18N.L("SERIAL_KILLER_YOU_RE_HIDING_IN_THE"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_RUN_THROUGH_THE_CREEK_TO"),
            0.45,
            FL_I18N.L("SERIAL_KILLER_YOU_WADED_DOWNSTREAM_FOR_AN"),
            FL_I18N.L("SERIAL_KILLER_THE_DOGS_PICKED_UP_YOUR"),
          ),
          ro(
            FL_I18N.L("DANGER_EVENTS_CLIMB_A_TREE"),
            0.3,
            FL_I18N.L("SERIAL_KILLER_THE_DOGS_RAN_RIGHT_UNDER"),
            FL_I18N.L("SERIAL_KILLER_THE_DOGS_CIRCLED_YOUR_TREE"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_FIGHT_THE_DOGS_OFF"),
            0.55,
            FL_I18N.L("SERIAL_KILLER_YOU_FOUGHT_OFF_THE_DOGS"),
            FL_I18N.L("SERIAL_KILLER_THE_HANDLERS_CAUGHT_UP_AND"),
            FL_I18N.L("SERIAL_KILLER_POLICE_K9_HANDLERS"),
          ),
          so(
            FL_I18N.L("SERIAL_KILLER_COME_OUT_WITH_YOUR_HANDS"),
            FL_I18N.L("SERIAL_KILLER_YOU_WALKED_OUT_OF_THE"),
          ),
        ],
      }),
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_BUS_STATION"),
        ico: a("1f68c"),
        lead: FL_I18N.L("SERIAL_KILLER_YOU_RE_AT_A_BUS"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_BOARD_EARLY_THROUGH_THE_BACK"),
            0.45,
            FL_I18N.L("SERIAL_KILLER_YOU_SLIPPED_ONTO_THE_BUS"),
            FL_I18N.L("SERIAL_KILLER_THE_DRIVER_CALLED_THE_COPS"),
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_HIDE_IN_THE_BATHROOM_UNTIL"),
            0.4,
            FL_I18N.L("SERIAL_KILLER_THEY_CHECKED_EVERY_FACE_IN"),
            FL_I18N.L("SERIAL_KILLER_ONE_OF_THEM_KICKED_OPEN"),
          ),
          io(
            FL_I18N.L("SERIAL_KILLER_MAKE_A_RUN_FOR_IT"),
            0.5,
            FL_I18N.L("SERIAL_KILLER_YOU_DISAPPEARED_INTO_THE_CROWD"),
            FL_I18N.L("SERIAL_KILLER_ONE_OFFICER_DREW_HIS_WEAPON"),
            FL_I18N.L("SERIAL_KILLER_TRANSIT_POLICE"),
          ),
          so(FL_I18N.L("SERIAL_KILLER_WALK_UP_TO_THE_OFFICERS"), FL_I18N.L("SERIAL_KILLER_YOU_WALKED_UP_TO_THE")),
        ],
      }),
      () => ({
        t: FL_I18N.L("SERIAL_KILLER_SURROUNDED"),
        ico: a("1f3e0"),
        lead: FL_I18N.L("SERIAL_KILLER_YOU_RE_HIDING_OUT_IN"),
        c: [
          ro(
            FL_I18N.L("SERIAL_KILLER_ESCAPE_THROUGH_THE_ROOT_CELLAR"),
            0.3,
            FL_I18N.L("SERIAL_KILLER_THE_OLD_ROOT_CELLAR_HAD"),
            FL_I18N.L("SERIAL_KILLER_AGENTS_WERE_WAITING_AT_THE"),
          ),
          io(
            FL_I18N.L("MILEV_GREENBERETS_FIGHT_IT_OUT"),
            0.9,
            FL_I18N.L("SERIAL_KILLER_YOU_SOMEHOW_MADE_IT_INTO"),
            FL_I18N.L("SERIAL_KILLER_THE_FBI_BREACHED_THE_CABIN"),
            FL_I18N.L("SERIAL_KILLER_FBI_AGENTS"),
          ),
          ro(
            FL_I18N.L("SERIAL_KILLER_SET_THE_CABIN_ON_FIRE"),
            0.25,
            FL_I18N.L("SERIAL_KILLER_YOU_SLIPPED_AWAY_IN_THE"),
            FL_I18N.L("SERIAL_KILLER_AGENTS_TACKLED_YOU_AS_YOU"),
            [20, 35],
          ),
          so(
            FL_I18N.L("SERIAL_KILLER_WALK_OUT_WITH_YOUR_HANDS"),
            FL_I18N.L("SERIAL_KILLER_YOU_WALKED_OUT_ONTO_THE"),
          ),
        ],
      }),
    ];
  function ho() {
    const t = e();
    if (!t || !t.fugitive || state.prison || state.dead) return;
    const o = (t.huntSeen ||= []),
      a = lo.map((e, t) => t).filter((e) => !o.includes(e)),
      n = any(a.length ? a : lo.map((e, t) => t));
    o.push(n), o.length > 7 && o.shift();
    const i = lo[n]();
    w("detective"),
      y({
        tag: FL_I18N.L("SERIAL_KILLER_MANHUNT"),
        iconSrc: i.ico,
        title: i.t,
        surprise: !0,
        lead: `${i.lead}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        bars: [[FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r]],
        choices: i.c,
      });
  }
  function uo({ icon: e, title: t, lead: o, label: a, opts: n, def: r = 0, btn: i, onGo: s }) {
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw"><div class="jm-x" id="skX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SERIAL_KILLER_SERIAL_KILLER")}</div>
      <h4><img src="${e}" alt=""><span>${t}</span></h4><div class="lead">${o}</div>
      <label class="hr-lab">${a}</label><div class="hr-sel"><select id="skSel">${n.map((e, t) => `<option value="${t}"${t === r ? " selected" : ""}>${e}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="skGo">${i}</button></div>`),
      (ev.style.overflow = "visible");
    const d = () => {
      evWrap.classList.remove("open"), (ev.style.overflow = "");
    };
    (document.getElementById("skX").onclick = () => {
      play("dismiss"), d();
    }),
      (document.getElementById("skGo").onclick = () => {
        const e = +document.getElementById("skSel").value;
        d(), s(e);
      }),
      evWrap.classList.add("open");
  }
  function co() {
    const t = e();
    uo({
      icon: o("dagger"),
      title: FL_I18N.L("SERIAL_KILLER_SIGNATURE_STYLE_2"),
      label: FL_I18N.L("SERIAL_KILLER_PICK_YOUR_SIGNATURE"),
      btn: FL_I18N.L("SERIAL_KILLER_MAKE_IT_MY_SIGNATURE"),
      def: t.sig ?? 0,
      lead: FL_I18N.L("SERIAL_KILLER_EVERY_GREAT_KILLER_HAS_A"),
      opts: Y.map(([e, t]) => `${e} (${t})`),
      onGo: (e) => {
        if (e === t.sig) return;
        const o = null != t.sig;
        (t.sig = e),
          (t.sigUses = o ? Math.floor(t.sigUses / 2) : 0),
          say(FL_I18N.L("SERIAL_KILLER_I_MADE_MY_SIGNATURE_KILLING", { Y: Y[e][1] })),
          F(
            FL_I18N.L("SERIAL_KILLER_SIGNATURE_STYLE_2"),
            FL_I18N.L("SERIAL_KILLER_YOUR_SIGNATURE_IS_NOW", { Y: Y[e][0], TO_LOWER_CASE: Y[e][1].toLowerCase(), VALUE: o ? "<br><br>Switching styles cost you some of your experience." : "" }),
          );
      },
    });
  }
  function yo() {
    const t = e(),
      o = I.filter((e) => e !== t.nick);
    uo({
      icon: a("270d-fe0f"),
      title: FL_I18N.L("COUNTERFEIT_RENAME"),
      label: FL_I18N.L("SERIAL_KILLER_PICK_YOUR_NEW_NICKNAME"),
      btn: FL_I18N.L("SERIAL_KILLER_CHANGE_MY_NICKNAME"),
      lead: FL_I18N.L("SERIAL_KILLER_YOUR_CURRENT_KILLER_NICKNAME_IS", { NICK: t.nick }),
      opts: o,
      onGo: (e) => {
        const a = t.nick;
        (t.nick = o[e]),
          say(FL_I18N.L("SERIAL_KILLER_I_CHANGED_MY_KILLER_NICKNAME", { A: a, NICK: t.nick })),
          F(FL_I18N.L("COUNTERFEIT_RENAME"), FL_I18N.L("SERIAL_KILLER_YOU_NOW_CALL_YOURSELF", { NICK: t.nick }));
      },
    });
  }
  function mo() {
    const t = e();
    if (!t.kills)
      return notice(FL_I18N.L("KID_EVENTS_GIVE_UP"), FL_I18N.L("SERIAL_KILLER_YOU_HAVEN_T_KILLED_ANYONE"), null, !0);
    const o = t.unsolved;
    y({
      iconSrc: a("1f46e"),
      title: FL_I18N.L("DRUGS_GIVE_UP"),
      close: !0,
      lead: o
        ? `${FL_I18N.L("SERIAL_KILLER_YOU_RE_THINKING_ABOUT_WALKING", { L: "1800s" === state.era ? FL_I18N.L("SERIAL_KILLER_SHERIFF_S_OFFICE") : FL_I18N.L("ARSON_EVENTS_POLICE_STATION"), L_2: 1 === o ? FL_I18N.L("SERIAL_KILLER_YOUR_MURDER") : FL_I18N.L("SERIAL_KILLER_ALL_OF_YOUR_UNSOLVED_MURDERS", { O: o }) })}<br><br>${FL_I18N.L("SERIAL_KILLER_YOU_WILL_BE_CHARGED_WITH", { COUNTS: counts(o, "murder") })}`
        : FL_I18N.L("SERIAL_KILLER_THE_POLICE_HAVE_ALREADY_CONVICTED"),
      choices: o
        ? [
            [
              FL_I18N.L("SERIAL_KILLER_TURN_MYSELF_IN"),
              () => {
                say(FL_I18N.L("SERIAL_KILLER_I_TURNED_MYSELF_IN_AND", { COUNTS: counts(o, "murder") })),
                  W(5),
                  w("confess"),
                  notice(
                    FL_I18N.L("MONEY_AND_CONFESSION"),
                    FL_I18N.L("SERIAL_KILLER_YOU_WALKED_INTO_THE_AND", { VALUE: "1800s" === state.era ? FL_I18N.L("SERIAL_KILLER_SHERIFF_S_OFFICE") : FL_I18N.L("ARSON_EVENTS_POLICE_STATION"), VALUE_2: t.famous ? `<br><br>The whole world now knows that you are the "${t.media}."` : "" }),
                    () => G(),
                    !0,
                  );
              },
            ],
            [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => P()],
          ]
        : [["OK", () => P()]],
    });
  }
  const go = (e) => `serial/organs/${e}`,
    fo = [
      { k: "heart", t: FL_I18N.L("AVATAR_AND_HEART"), ico: go("heart.png"), max: 1, price: [14e4, 26e4], diff: 0.32 },
      { k: "lungs", t: FL_I18N.L("SERIAL_KILLER_LUNGS"), ico: go("lungs.png"), max: 1, price: [11e4, 19e4], diff: 0.28 },
      { k: "liver", t: FL_I18N.L("SERIAL_KILLER_LIVER"), ico: go("liver.png"), max: 1, price: [95e3, 17e4], diff: 0.24 },
      { k: "kidney", t: FL_I18N.L("SERIAL_KILLER_KIDNEY"), ico: go("kidney.png"), max: 2, price: [65e3, 13e4], diff: 0.18 },
      { k: "eye", t: FL_I18N.L("SERIAL_KILLER_CORNEA"), ico: go("eye.png"), max: 2, price: [18e3, 45e3], diff: 0.2 },
      { k: "marrow", t: FL_I18N.L("SERIAL_KILLER_BONE_MARROW"), ico: go("bone.png"), max: 1, price: [25e3, 6e4], diff: 0.15 },
      { k: "blood", t: FL_I18N.L("SERIAL_KILLER_BLOOD"), ico: go("blood.png"), max: 1, price: [5e3, 14e3], diff: 0.06 },
      { k: "brain", t: FL_I18N.L("SERIAL_KILLER_BRAIN"), ico: go("brain.png"), max: 1, price: [45e3, 95e3], diff: 0.3, odd: !0 },
    ],
    po = (e) => fo.find((t) => t.k === e),
    wo = () => {
      const t = e();
      if (!t.inv) {
        t.inv = [];
        for (let e = 0; e < (t.organs || 0); e++) t.inv.push({ k: "kidney", q: 70, from: FL_I18N.L("SERIAL_KILLER_AN_OLD_VICTIM") });
        t.organs = 0;
      }
      for (const e of t.inv) null == e.at && (e.at = state.age);
      return t.inv;
    },
    bo = [
      "You packed the {o} into a cooler full of ice.",
      "The {o} came out perfect. You sealed it in a cooler.",
      "You worked carefully and got the {o} on ice in time.",
      "You wrapped the {o} in plastic and buried it in ice.",
      "Your hands were steady. The {o} is in great shape.",
    ],
    ko = [
      "Your hands were shaking and you ruined the {o}.",
      "You took too long. The {o} is useless now.",
      "The {o} was too damaged to sell.",
      "You dropped the {o} on the floor. Nobody is buying that.",
      "Something went wrong. The {o} is ruined.",
    ];
  function vo() {
    const t = e().body;
    if (!t) return U();
    (t.taken ||= {}),
      (t.ruined ||= {}),
      (N = vo),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_HARVEST")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => $e());
    const a = t.age < 35 ? 1.2 : t.age < 55 ? 1 : 0.7,
      n = xe(t),
      r = Me(t);
    (sList.innerHTML =
      `<div class="row" style="height:auto;min-height:76px;padding-top:8px;padding-bottom:8px"><i class="skf"></i><div class="t"><b>${l(t)} <em>(Age ${t.age})</em></b><span>${n ? FL_I18N.L("SERIAL_KILLER_JUST_A_SKELETON_THERE_S") : r ? FL_I18N.L("SERIAL_KILLER_IT_S_ROTTING_NOTHING_YOU") : t.age < 35 ? FL_I18N.L("SERIAL_KILLER_YOUNG_AND_HEALTHY_TOP_DOLLAR") : t.age < 55 ? FL_I18N.L("SERIAL_KILLER_DECENT_CONDITION") : FL_I18N.L("SERIAL_KILLER_OLDER_ORGANS_SELL_FOR_LESS")}</span></div></div><div class="sec">${FL_I18N.L("SERIAL_KILLER_ORGANS")}</div>` +
      fo
        .map((e) => {
          const o = n ? 0 : e.max - (t.taken[e.k] || 0) - (t.ruined[e.k] || 0),
            i = Math.round((e.price[0] * a) / 1e3),
            s = Math.round((e.price[1] * a) / 1e3),
            d = n
              ? FL_I18N.L("SOCIAL_ACCOUNTS_GONE")
              : o > 0
                ? r
                  ? FL_I18N.L("SERIAL_KILLER_ROTTEN_WORTH_NOTHING")
                  : FL_I18N.L("SERIAL_KILLER_WORTH_TO", { USD: usd(1e3 * i), USD_2: usd(1e3 * s), VALUE: e.max > 1 ? ` · ${o} left` : "" })
                : t.taken[e.k]
                  ? FL_I18N.L("DRUGS_HARVESTED")
                  : FL_I18N.L("SERIAL_KILLER_RUINED");
          return V(`data-hv="${e.k}"`, e.ico, e.t, d, DOTS, o <= 0);
        })
        .join("") +
      `<div class="sec">${FL_I18N.L("INSTRUMENTS_FINISH")}</div>` +
      V('data-hv="done"', o("coffin"), FL_I18N.L("SERIAL_KILLER_DONE_HARVESTING"), FL_I18N.L("SERIAL_KILLER_GET_RID_OF_THE_BODY"), CHEV)),
      Ne(sList.querySelector("i.skf"), t),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-hv]").forEach(
        (t) =>
          (t.onclick = () => {
            t.classList.contains("dis") ||
              (play("choice"),
              "done" === t.dataset.hv
                ? $e()
                : (function (t) {
                    const o = e(),
                      a = o.body,
                      n = Math.min(0.2, 0.02 * (o.hskill || 0));
                    if (((a.cut = (a.cut || 0) + 1), g(1), chance(Math.max(0.03, t.diff - n))))
                      return (
                        (a.ruined[t.k] = (a.ruined[t.k] || 0) + 1),
                        w("fail"),
                        say(FL_I18N.L("SERIAL_KILLER_I_RUINED_S_TRYING_TO", { L: l(a), TO_LOWER_CASE: t.t.toLowerCase() })),
                        F(FL_I18N.L("SERIAL_KILLER_RUINED"), any(ko).replace(/\{o\}/g, t.t.toLowerCase()), k(rint(0, 10)))
                      );
                    const r = Math.min(
                      100,
                      rint(55, 90) + Math.round(50 * n) + (a.age < 35 ? 8 : a.age > 60 ? -12 : 0),
                    );
                    (a.taken[t.k] = (a.taken[t.k] || 0) + 1),
                      (o.hskill = (o.hskill || 0) + 1),
                      (f(l(a)).organs ||= []).push(t.t),
                      wo().push({
                        k: t.k,
                        q: Me(a) ? rint(10, 30) : r,
                        from: l(a),
                        age: a.age,
                        at: state.age,
                        rotten: Me(a) || void 0,
                      }),
                      crimeSnd("BookPageFlip"),
                      say(FL_I18N.L("SERIAL_KILLER_I_HARVESTED_S", { L: l(a), TO_LOWER_CASE: t.t.toLowerCase() })),
                      F(FL_I18N.L("DRUGS_HARVESTED"), any(bo).replace(/\{o\}/g, t.t.toLowerCase()), b(FL_I18N.L("HOUSING_CARS_QUALITY"), r));
                  })(po(t.dataset.hv)));
          }),
      );
  }
  const Io = [
      [
        FL_I18N.L("SERIAL_KILLER_A_HOSPITAL_LOADING_DOCK_AT"),
        [
          FL_I18N.L("SERIAL_KILLER_THE_BUYER_PULLED_UP_IN"),
          FL_I18N.L("SERIAL_KILLER_A_MAN_IN_SCRUBS_TOOK"),
        ],
      ],
      [
        FL_I18N.L("SERIAL_KILLER_AN_ABANDONED_PARKING_GARAGE"),
        [
          FL_I18N.L("SERIAL_KILLER_THE_BUYER_FLASHED_THEIR_HEADLIGHTS"),
          FL_I18N.L("SERIAL_KILLER_YOU_MET_ON_THE_TOP"),
        ],
      ],
      [
        FL_I18N.L("SERIAL_KILLER_A_MOTEL_ROOM_OFF_THE"),
        [
          FL_I18N.L("SERIAL_KILLER_ROOM_14_THE_BUYER_OPENED"),
          FL_I18N.L("SERIAL_KILLER_THE_BUYER_WAS_ALREADY_WAITING"),
        ],
      ],
      [
        FL_I18N.L("SERIAL_KILLER_BEHIND_A_TRUCK_STOP_DINER"),
        [
          FL_I18N.L("SERIAL_KILLER_A_TRUCKER_TOOK_THE_COOLER"),
          FL_I18N.L("SERIAL_KILLER_THE_BUYER_PAID_YOU_IN"),
        ],
      ],
      [
        FL_I18N.L("SERIAL_KILLER_THE_MARINA_AFTER_DARK"),
        [
          FL_I18N.L("SERIAL_KILLER_THE_BUYER_PULLED_UP_IN_2"),
          FL_I18N.L("SERIAL_KILLER_YOU_HANDED_OFF_THE_COOLER"),
        ],
      ],
      [
        FL_I18N.L("SERIAL_KILLER_AN_UNDERGROUND_NIGHTCLUB"),
        [
          FL_I18N.L("SERIAL_KILLER_THE_BUYER_MET_YOU_IN"),
          FL_I18N.L("SERIAL_KILLER_IN_THE_BACK_OF_THE"),
        ],
      ],
    ],
    To = [
      FL_I18N.L("SERIAL_KILLER_THE_BUYER_OPENED_THE_COOLER"),
      FL_I18N.L("SERIAL_KILLER_FLOODLIGHTS_BLINDED_YOU_FEDERAL_AGENTS"),
      FL_I18N.L("SERIAL_KILLER_THE_VAN_DOORS_FLEW_OPEN"),
      FL_I18N.L("SERIAL_KILLER_THE_BUYER_WAS_WEARING_A"),
      FL_I18N.L("SERIAL_KILLER_UNDERCOVER_COPS_HAD_BEEN_WATCHING"),
      FL_I18N.L("SERIAL_KILLER_A_HELICOPTER_SPOTLIGHT_HIT_YOU"),
    ],
    $o = [
      FL_I18N.L("SERIAL_KILLER_THE_BUYER_PULLED_A_GUN"),
      FL_I18N.L("SERIAL_KILLER_TWO_GUYS_JUMPED_YOU_FROM"),
      FL_I18N.L("SERIAL_KILLER_THE_BUYER_PISTOL_WHIPPED_YOU"),
    ];
  function Yo() {
    e();
    const t = wo();
    (N = Yo),
      screen.classList.add("open"),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_DARK_WEB")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => U()),
      (sList.innerHTML = t.length
        ? `<div class="sec">${FL_I18N.L("SERIAL_KILLER_YOUR_ORGANS_ON_ICE")}</div>` +
          t
            .map((e, t) => {
              const o = po(e.k),
                a = Be(e);
              return `<div class="row${a ? " dis" : ""}" data-mk="${t}"><img src="${o.ico}"><div class="t"><b>${o.t} <em>(from ${e.from})</em></b>${a ? `<span>${FL_I18N.L("SERIAL_KILLER_ROTTEN_NOBODY_WILL_BUY_IT")}</span>` : sBar(FL_I18N.L("HOUSING_CARS_QUALITY"), e.q)}</div>${a ? "" : DOTS}</div>`;
            })
            .join("") +
          `<div class="row" style="height:auto;padding:10px 16px"><div class="t"><span>${FL_I18N.L("SERIAL_KILLER_ORGANS_ROT_AFTER_A_YEAR")}</span></div></div>`
        : `<div class="row dis"><img src="${go("ice.png")}"><div class="t"><b>${FL_I18N.L("ACCOUNT_MARKET_NOTHING_TO_SELL")}</b><span>${FL_I18N.L("SERIAL_KILLER_HARVEST_ORGANS_FROM_A_VICTIM")}</span></div></div>`),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-mk]").forEach(
        (t) =>
          (t.onclick = () => {
            if (t.classList.contains("dis"))
              return notice(FL_I18N.L("SERIAL_KILLER_ROTTEN"), FL_I18N.L("SERIAL_KILLER_NO_BUYER_ON_THE_DARK"), null, !0);
            play("choice"),
              (function (t) {
                const o = po(t.k),
                  n =
                    rint(o.price[0], o.price[1]) *
                    (t.q / 100) *
                    (t.age && t.age < 35 ? 1.15 : t.age > 60 ? 0.75 : 1),
                  [r, i] = [...C].sort(() => Math.random() - 0.5),
                  s = [
                    [r, 100 * Math.round(n / 100), !1],
                    [i, 100 * Math.round((n * rint(125, 150)) / 1e4), !0],
                  ];
                hackSnd("ComputerAccessSuccess"),
                  y({
                    iconSrc: o.ico,
                    title: o.t,
                    close: !0,
                    surprise: !0,
                    lead: `${FL_I18N.L("SERIAL_KILLER_ANSWERED_YOUR_LISTING_FOR", { L: o.odd ? FL_I18N.L("SERIAL_KILLER_A_VERY_STRANGE_COLLECTOR") : FL_I18N.L("SERIAL_KILLER_TWO_ANONYMOUS_BUYERS"), H: h(o.t), TO_LOWER_CASE: o.t.toLowerCase() })}<br><br>${FL_I18N.L("SERIAL_KILLER_IS_OFFERING_MORE_BUT_HAS", { S: s[1][0], S_2: s[1][0] })}<br><br>${FL_I18N.L("SERIAL_KILLER_WHO_WILL_YOU_SELL_TO")}`,
                    rows: s.map(([e, t]) => [e, usd(t)]),
                    bars: [[FL_I18N.L("HOUSING_CARS_QUALITY"), t.q]],
                    choices: [
                      ...s.map(([o, n, r]) => [
                        FL_I18N.L("SERIAL_KILLER_SELL_TO_2", { O: o }),
                        () =>
                          (function (t, o, n, r) {
                            const i = Io.slice()
                              .sort(() => Math.random() - 0.5)
                              .slice(0, 3);
                            setTimeout(
                              () =>
                                y({
                                  iconSrc: a("1f91d"),
                                  title: FL_I18N.L("SERIAL_KILLER_THE_HANDOFF"),
                                  surprise: !0,
                                  lead: `${FL_I18N.L("SERIAL_KILLER_WANTS_TO_MEET_IN_PERSON", { O: o, USD: usd(n) })}<br><br>${FL_I18N.L("SERIAL_KILLER_OR_YOU_CAN_SHIP_IT")}`,
                                  choices: [
                                    ...i.map(([a, i]) => [
                                      a,
                                      () =>
                                        (function (t, o, a, n, r, i) {
                                          const s = e(),
                                            d = po(t.k),
                                            l = Math.random();
                                          if (
                                            (crimeSnd(chance(0.5) ? "Footstep1" : "Footstep2"),
                                            l < 0.3 && !mods.neverCaught)
                                          )
                                            return (
                                              So(t),
                                              setTimeout(() => crimeSnd(FL_I18N.L("ACCOUNT_SECURITY_COPS")), 400),
                                              say(
                                                FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_SELL_TO", { H: h(d.t), TO_LOWER_CASE: d.t.toLowerCase(), O: o, TO_LOWER_CASE_2: r.toLowerCase() }),
                                              ),
                                              notice(
                                                FL_I18N.L("DRUGS_STING"),
                                                `${r}.<br><br>${any(To)}<br><br>${FL_I18N.L("SERIAL_KILLER_THE_ORGAN_WAS_TRACED_BACK", { FROM: t.from })}`,
                                                () =>
                                                  (function () {
                                                    const t = e(),
                                                      o = Math.max(1, t.unsolved),
                                                      a = 1 + wo().length,
                                                      n = FL_I18N.L("SERIAL_KILLER_AND", { COUNTS: counts(o, "murder"), COUNTS_2: counts(a, FL_I18N.L("SERIAL_KILLER_ORGAN_TRAFFICKING")) });
                                                    (CHARGES[n] = [
                                                      Math.min(90, 35 + 10 * o + 4 * a),
                                                      99,
                                                      !0,
                                                    ]),
                                                      t.arrests++,
                                                      (t.unsolved = 0),
                                                      (t.notice = rint(10, 20)),
                                                      (t.targets = []),
                                                      (t.body = null),
                                                      (t.inv = []),
                                                      t.eaten && !t.cannibal && (t.cannibalPending = !0);
                                                    W(10 + 3 * o),
                                                      t.famous &&
                                                        say(
                                                          FL_I18N.L("SERIAL_KILLER_THE_POLICE_REVEALED_THAT_I", { MEDIA: t.media }),
                                                        );
                                                    state.record++,
                                                      (N = null),
                                                      screen.classList.remove("open"),
                                                      (t.trial = n),
                                                      arrest(n);
                                                  })(),
                                                !0,
                                              )
                                            );
                                          if (l < 0.3 + (n ? 0.18 : 0.06))
                                            return (
                                              So(t),
                                              (state.stats.Health = clamp(state.stats.Health - rint(5, 20))),
                                              hurt(),
                                              renderStats(),
                                              say(
                                                FL_I18N.L("SERIAL_KILLER_ROBBED_ME_AT_AND_TOOK", { O: o, TO_LOWER_CASE: r.toLowerCase(), TO_LOWER_CASE_2: d.t.toLowerCase() }),
                                              ),
                                              F(
                                                FL_I18N.L("JEWEL_ROBBERY_ROBBED"),
                                                `${r}.<br><br>${any($o)}`,
                                                b(FL_I18N.L("KID_EVENTS_HEALTH"), state.stats.Health),
                                              )
                                            );
                                          So(t),
                                            s.sold++,
                                            (s.earned += a),
                                            (state.money += a),
                                            chaChing(),
                                            g(rint(2, 5)),
                                            renderStats(),
                                            say(
                                              FL_I18N.L("SERIAL_KILLER_I_SOLD_TO_AT_FOR", { H: h(d.t), TO_LOWER_CASE: d.t.toLowerCase(), O: o, TO_LOWER_CASE_2: r.toLowerCase(), USD: usd(a) }),
                                            ),
                                            F(
                                              FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
                                              `${r}.<br><br>${any(i)}<br><br>${FL_I18N.L("SERIAL_KILLER_YOU_MADE", { USD: usd(a) })}`,
                                              k(Math.min(100, 40 + t.q / 2)),
                                            );
                                        })(t, o, n, r, a, i),
                                    ]),
                                    [
                                      FL_I18N.L("SERIAL_KILLER_SHIP_IT", { USD: usd(100 * Math.round((0.55 * n) / 100)) }),
                                      () =>
                                        (function (t, o, a) {
                                          const n = e(),
                                            r = po(t.k),
                                            i = Math.random();
                                          if ((So(t), i < 0.15))
                                            return (
                                              say(
                                                FL_I18N.L("SERIAL_KILLER_I_SHIPPED_TO_BUT_NEVER", { H: h(r.t), TO_LOWER_CASE: r.t.toLowerCase(), O: o }),
                                              ),
                                              F(
                                                FL_I18N.L("SOCIAL_ACCOUNTS_SCAMMED"),
                                                FL_I18N.L("SERIAL_KILLER_SAYS_THE_COOLER_NEVER_ARRIVED", { O: o }),
                                                k(rint(0, 10)),
                                              )
                                            );
                                          if (i < 0.22 && !mods.neverCaught)
                                            return (
                                              g(rint(10, 16)),
                                              say(
                                                FL_I18N.L("SERIAL_KILLER_A_PACKAGE_I_SHIPPED_WITH", { H: h(r.t), TO_LOWER_CASE: r.t.toLowerCase() }),
                                              ),
                                              (CHARGES[counts(1, FL_I18N.L("SERIAL_KILLER_ORGAN_TRAFFICKING"))] = [8, 25]),
                                              notice(
                                                FL_I18N.L("SERIAL_KILLER_INTERCEPTED"),
                                                FL_I18N.L("SERIAL_KILLER_A_POSTAL_INSPECTOR_OPENED_YOUR"),
                                                () => {
                                                  state.record++,
                                                    (N = null),
                                                    screen.classList.remove("open"),
                                                    arrest(counts(1, FL_I18N.L("SERIAL_KILLER_ORGAN_TRAFFICKING")));
                                                },
                                                !0,
                                              )
                                            );
                                          n.sold++,
                                            (n.earned += a),
                                            (state.money += a),
                                            chaChing(),
                                            g(1),
                                            renderStats(),
                                            say(
                                              FL_I18N.L("SERIAL_KILLER_I_SHIPPED_TO_FOR", { H: h(r.t), TO_LOWER_CASE: r.t.toLowerCase(), O: o, USD: usd(a) }),
                                            ),
                                            F(
                                              FL_I18N.L("SERIAL_KILLER_SHIPPED"),
                                              FL_I18N.L("SERIAL_KILLER_GOT_THE_COOLER_AND_PAID", { O: o, USD: usd(a) }),
                                              k(Math.min(100, 25 + t.q / 3)),
                                            );
                                        })(t, o, 100 * Math.round((0.55 * n) / 100)),
                                    ],
                                  ],
                                }),
                              250,
                            );
                          })(t, o, n, r),
                      ]),
                      [FL_I18N.L("ACCOUNT_MARKET_NOT_YET"), () => P()],
                    ],
                  });
              })(wo()[+t.dataset.mk]);
          }),
      );
  }
  const So = (e) => {
    const t = wo();
    t.includes(e) && t.splice(t.indexOf(e), 1);
  };
  function Ao() {
    const t = e(),
      a = Object.keys(COUNTRIES)
        .filter((e) => e !== state.country)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2),
      n = (e) => {
        const t = window.CITIES && CITIES[e];
        return [t && t.length ? any(t) : COUNTRIES[e][1], COUNTRIES[e][0]];
      },
      s = a.map((e) => [e, ...n(e)]),
      d = Math.round(1e3 * rint(15, 45) * (1 + 0.5 * t.ids));
    y({
      iconSrc: o("earth"),
      title: FL_I18N.L("SERIAL_KILLER_CHANGE_IDENTITY_2"),
      surprise: !0,
      close: !0,
      lead:
        "1800s" === state.era
          ? `${FL_I18N.L("SERIAL_KILLER_A_FORGER_CAN_GET_YOU")}<br><br>${FL_I18N.L("LIFE_AND_WHERE_WOULD_YOU_LIKE_TO")}`
          : `${FL_I18N.L("SERIAL_KILLER_A_FORGER_CAN_GET_YOU_2")}<br><br>${FL_I18N.L("LIFE_AND_WHERE_WOULD_YOU_LIKE_TO")}`,
      rows: [
        [FL_I18N.L("JOBS_AND_COST"), usd(d)],
        [FL_I18N.L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
      ],
      choices: [
        ...s.map((e) => [
          `${e[1]}, ${e[2]}`,
          () =>
            (([e, o, a]) => {
              if (state.money < d)
                return notice(
                  FL_I18N.L("HOUSING_CARS_FLAT_BROKE"),
                  FL_I18N.L("SERIAL_KILLER_A_FORGER_WANTS_FOR_A", { USD: usd(d) }),
                  null,
                  !0,
                  brokeRows(d),
                );
              if (
                ((state.money -= d),
                chaChing(),
                renderStats(),
                !mods.neverCaught && chance((t.notice >= 60 ? 0.18 : 0.08) + (t.fbi ? 0.1 : 0)))
              )
                return (
                  say(FL_I18N.L("SERIAL_KILLER_THE_FORGER_I_HIRED_TO")),
                  notice(
                    FL_I18N.L("SERIAL_KILLER_INFORMANT"),
                    "1800s" === state.era
                      ? FL_I18N.L("SERIAL_KILLER_THE_FORGER_YOU_HIRED_SOLD")
                      : FL_I18N.L("SERIAL_KILLER_THE_FORGER_YOU_HIRED_WAS"),
                    () => G(FL_I18N.L("SERIAL_KILLER_IDENTITY_FRAUD")),
                    !0,
                  )
                );
              const n = `${state.first} ${SURNAME}`;
              leaveCountry(),
                (state.country = e),
                (state.city = o),
                (SURNAME = any(LAST)),
                (state.first = uname(PG())),
                (document.getElementById("pname").textContent = `${state.first} ${SURNAME}`);
              const s = document.querySelector(".phone > .profile .pflag");
              s && ((s.src = `flags/${e}.png`), (s.alt = a)),
                state.job &&
                  (say(FL_I18N.L("SERIAL_KILLER_I_LOST_MY_JOB_AS", { H: h(state.job.t), T: state.job.t })),
                  (state.job = null),
                  "function" == typeof updateDockTab && updateDockTab());
              const l = rint(45, 70);
              (t.notice = i(t.notice - l)),
                (t.targets = []),
                t.ids++,
                renderAvatar(),
                renderStats(),
                syncProfile(),
                w("identity"),
                say(
                  FL_I18N.L("SERIAL_KILLER_I_PAID_A_FORGER_AND", { USD: usd(d), O: o, A: a, N: n, FIRST: state.first, SURNAME: SURNAME }),
                ),
                F(
                  FL_I18N.L("MAFIA_NEW_IDENTITY"),
                  FL_I18N.L("SERIAL_KILLER_YOU_ARE_NOW_LIVING_IN", { FIRST: state.first, SURNAME: SURNAME, O: o, A: a }),
                  b(FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r),
                );
            })(e),
        ]),
        [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => P()],
      ],
    });
  }
  function Co() {
    const t = e();
    (N = Co),
      (sTitle.textContent = FL_I18N.L("SERIAL_KILLER_TAXIDERMIES_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => U()),
      (sList.innerHTML = t.trophies.length
        ? t.trophies
            .map(
              (e, t) =>
                `<div class="row" data-tr="${t}"><i class="skf" data-i="${t}"></i><div class="t"><b>${l(e)} <em>(Age ${e.age})</em></b><span>${e.job} · ${e.how}</span></div>${DOTS}</div>`,
            )
            .join("")
        : `<div class="row dis"><img src="${o("mummy")}"><div class="t"><b>${FL_I18N.L("SERIAL_KILLER_NO_TAXIDERMIES")}</b><span>${FL_I18N.L("SERIAL_KILLER_PRESERVE_A_VICTIM_S_BODY")}</span></div></div>`),
      sList.querySelectorAll("i.skf").forEach((e) => {
        const o = t.trophies[+e.dataset.i];
        e.replaceWith(npcFace(o.look, o.g, o.age, "sad", "face"));
      }),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-tr]").forEach(
        (a) =>
          (a.onclick = () => {
            play("choice"),
              (function (t) {
                const a = e();
                y({
                  person: { name: l(t), look: t.look, g: t.g, age: t.age, mood: "sad" },
                  iconSrc: o("mummy"),
                  title: FL_I18N.L("LIFE_AND_TAXIDERMY"),
                  close: !0,
                  rows: [
                    [FL_I18N.L("WAR_AND_NAME"), l(t)],
                    [FL_I18N.L("SERIAL_KILLER_AGE_AT_DEATH"), t.age],
                    [FL_I18N.L("GAME_HTML_OCCUPATION"), t.job],
                    [FL_I18N.L("CRIME_AND_METHOD"), t.how],
                    [FL_I18N.L("DRUGS_KILLED"), FL_I18N.L("SERIAL_KILLER_WHEN_YOU_WERE", { AT: t.at })],
                  ],
                  choices: [
                    [
                      FL_I18N.L("SERIAL_KILLER_ADMIRE_IT"),
                      () => {
                        w("taxidermy"),
                          (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6))),
                          renderStats(),
                          say(FL_I18N.L("SERIAL_KILLER_I_ADMIRED_MY_TAXIDERMY_OF", { L: l(t) })),
                          F(FL_I18N.L("SERIAL_KILLER_ADMIRE"), FL_I18N.L("SERIAL_KILLER_YOU_SPENT_THE_EVENING_ADMIRING", { L: l(t) }));
                      },
                    ],
                    [
                      FL_I18N.L("HEALTH_AND_GET_RID_OF_IT"),
                      () => {
                        a.trophies.splice(a.trophies.indexOf(t), 1),
                          g(-3),
                          say(FL_I18N.L("SERIAL_KILLER_I_GOT_RID_OF_MY", { L: l(t) })),
                          F(FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), FL_I18N.L("SERIAL_KILLER_YOU_GOT_RID_OF_ONE", { L: l(t) }));
                      },
                    ],
                  ],
                });
              })(t.trophies[+a.dataset.tr]);
          }),
      );
  }
  function Ho() {
    const t = e();
    if (m("interview")) return notice(FL_I18N.L("SERIAL_KILLER_INTERVIEW"), FL_I18N.L("SERIAL_KILLER_YOU_ALREADY_GAVE_AN_INTERVIEW_2"), null, !0);
    if (!t.kills)
      return notice(FL_I18N.L("SERIAL_KILLER_INTERVIEW"), FL_I18N.L("SERIAL_KILLER_NOBODY_WANTS_TO_INTERVIEW_A"), null, !0);
    const n = "1800s" === state.era,
      r = any(n ? x : A),
      i = n ? FL_I18N.L("SERIAL_KILLER_SENT_AN_ANONYMOUS_LETTER") : FL_I18N.L("SERIAL_KILLER_GAVE_AN_ANONYMOUS_INTERVIEW"),
      s = (o, a, s, d) => {
        var l;
        if (
          ((l = "interview"),
          ((e().used ||= {})[l] = state.age),
          t.interviews++,
          !mods.neverCaught && chance(s + t.notice / 500))
        )
          return (
            g(rint(15, 25)),
            W(o),
            say(FL_I18N.L("SERIAL_KILLER_I_TO_BUT_TRACED_IT", { I: i, R: r, VALUE: n ? FL_I18N.L("SERIAL_KILLER_THE_SHERIFF") : FL_I18N.L("SERIAL_KILLER_THE_POLICE") })),
            notice(
              FL_I18N.L("SERIAL_KILLER_TRACED"),
              n
                ? FL_I18N.L("SERIAL_KILLER_HANDED_YOUR_LETTER_TO_THE", { CAP_FIRST: capFirst(r) })
                : FL_I18N.L("SERIAL_KILLER_WAS_WORKING_WITH_THE_POLICE", { CAP_FIRST: capFirst(r) }),
              () =>
                chance(0.4)
                  ? G()
                  : F(
                      FL_I18N.L("LIFE_AND_CLOSE_CALL"),
                      FL_I18N.L("SERIAL_KILLER_YOU_GOT_AWAY_BEFORE_ARRIVED", { VALUE: n ? FL_I18N.L("SERIAL_KILLER_THE_POSSE") : FL_I18N.L("SERIAL_KILLER_THE_POLICE") }),
                    ),
              !0,
            )
          );
        W(o),
          g(a),
          say(`I ${i} to ${r}. ${d}`),
          F(n ? FL_I18N.L("SERIAL_KILLER_LETTER_TO_THE_PRESS") : FL_I18N.L("SERIAL_KILLER_INTERVIEW"), `${FL_I18N.L("SERIAL_KILLER_YOU_TO", { I: i, R: r })}<br><br>${d}`, k(20 + 6 * o));
      };
    w("interview"),
      y({
        iconSrc: n ? a("270d-fe0f") : o("mic"),
        title: n ? FL_I18N.L("SERIAL_KILLER_LETTER_TO_THE_PRESS") : FL_I18N.L("SERIAL_KILLER_INTERVIEW"),
        surprise: !0,
        close: !0,
        lead: n
          ? `${FL_I18N.L("SERIAL_KILLER_YOU_COULD_SEND_AN_ANONYMOUS", { R: r, VALUE: t.famous ? `the "${t.media}"` : FL_I18N.L("SERIAL_KILLER_THE_KILLER_EVERYONE_IS_TALKING") })}<br><br>${FL_I18N.L("SERIAL_KILLER_WHAT_WILL_YOU_WRITE")}`
          : `${FL_I18N.L("SERIAL_KILLER_WANTS_TO_DO_AN_ANONYMOUS", { CAP_FIRST: capFirst(r), VALUE: t.famous ? `the "${t.media}"` : FL_I18N.L("SERIAL_KILLER_THE_KILLER_EVERYONE_IS_TALKING") })}<br><br>${FL_I18N.L("ROYALTY_AND_WHAT_WILL_YOU_SAY")}`,
        choices: [
          [
            FL_I18N.L("SERIAL_KILLER_BRAG_ABOUT_YOUR_KILLS"),
            () =>
              s(
                rint(5, 9),
                rint(4, 8),
                0.08,
                n ? FL_I18N.L("SERIAL_KILLER_THE_LETTER_WAS_PRINTED_ON") : FL_I18N.L("SERIAL_KILLER_THE_INTERVIEW_WENT_VIRAL"),
              ),
          ],
          [
            n ? FL_I18N.L("SERIAL_KILLER_TAUNT_THE_SHERIFF") : FL_I18N.L("SERIAL_KILLER_TAUNT_THE_POLICE"),
            () => {
              s(
                rint(8, 14),
                rint(8, 14),
                0.15,
                n
                  ? FL_I18N.L("SERIAL_KILLER_THE_SHERIFF_SWORE_IN_A")
                  : FL_I18N.L("SERIAL_KILLER_THE_POLICE_CHIEF_CALLED_A"),
              );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_LEAVE_A_CRYPTIC_RIDDLE"),
            () =>
              s(
                rint(4, 8),
                rint(2, 5),
                0.05,
                n
                  ? FL_I18N.L("SERIAL_KILLER_EVERY_TAVERN_IN_TOWN_IS")
                  : FL_I18N.L("SERIAL_KILLER_INTERNET_SLEUTHS_ARE_OBSESSED_WITH"),
              ),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_CLAIM_TO_BE_A_COPYCAT"),
            () => s(rint(1, 3), -rint(3, 7), 0.04, FL_I18N.L("SERIAL_KILLER_DETECTIVES_ARE_NOW_CHASING_A")),
          ],
        ],
      });
  }
  function Lo() {
    const t = e(),
      n = person(30, 60),
      i = `${any(S)} ${n.last}`,
      d = s(n.g),
      l = state.stats.Smarts / 100,
      h = t.history[t.history.length - 1],
      u = h ? FL_I18N.L("SERIAL_KILLER_THE_DEATH_OF", { NAME: h.name }) : FL_I18N.L("SERIAL_KILLER_A_STRING_OF_DISAPPEARANCES");
    t.detAt = state.age;
    const c = (e) =>
        e
          .replace(/\{d\}/g, i)
          .replace(/\{he\}/g, d.he)
          .replace(/\{He\}/g, d.He)
          .replace(/\{him\}/g, d.him)
          .replace(/\{his\}/g, d.his)
          .replace(/\{about\}/g, u),
      m = (e, o, a, n, i, s = 0) => [
        e,
        () => {
          if (s) {
            if (state.money < s) return notice(FL_I18N.L("CRIME_AND_BROKE"), FL_I18N.L("LIFE_AND_YOU_CAN_T_AFFORD_IT"), null, !0);
            (state.money -= s), chaChing();
          }
          return chance(Math.max(0.05, Math.min(0.92, o)))
            ? (g(-rint(6, 14)), say(c(n[1])), F(n[0], c(n[1]), b(FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r)))
            : !mods.neverCaught && chance(a)
              ? (say(c(i[1])),
                notice(
                  FL_I18N.L("POOR_FAMILY_ARRESTED"),
                  `${c(i[1])}<br><br>${c(any(["{d} put the handcuffs on you personally.", "{d} read you your rights.", "This time, {he} had enough."]))}`,
                  () => G(),
                  !0,
                ))
              : (g(rint(8, 16)), say(c(i[1])), void F(i[0], c(i[1]), b(FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r)));
        },
      ],
      f = t.notice / 300,
      p = 1e3 * rint(2, 6),
      k = [
        {
          t: FL_I18N.L("JOBS_DETECTIVE"),
          ico: o("detective"),
          lead: "{d} knocked on your door and wants to ask you a few questions about {about}.",
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_ANSWER_CALMLY"),
              0.45 + 0.4 * l - f,
              0.8 * f,
              [FL_I18N.L("MINING_AND_CLEARED"), "{d} wrote a few notes, thanked you and crossed you off the list."],
              [FL_I18N.L("MAFIA_SUSPICIOUS"), "Your story had holes. {d} didn't like your answers."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_ASK_FOR_A_LAWYER", { USD: usd(p) }),
              0.7 - f,
              0.05,
              [FL_I18N.L("SERIAL_KILLER_NOTHING_SAID"), "Your lawyer did all the talking. {d} left with nothing."],
              [FL_I18N.L("SERIAL_KILLER_LAWYERED_UP"), "{d} is convinced an innocent person wouldn't need a lawyer."],
              p,
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_GIVE_A_FAKE_ALIBI"),
              0.45,
              0.3,
              [FL_I18N.L("SERIAL_KILLER_ALIBI_HELD"), "{d} checked your alibi and it held up."],
              [FL_I18N.L("SERIAL_KILLER_ALIBI_FELL_APART"), "{d} checked your alibi. It didn't hold up."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_SLAM_THE_DOOR"),
              0.25,
              1.5 * f,
              [FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), "{d} left a business card in your mailbox and drove away."],
              [FL_I18N.L("SERIAL_KILLER_WARRANT"), "{d} came back two hours later with a warrant."],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_STATION_INTERVIEW"),
          ico: a("1f6a8"),
          lead: 'You were asked to come down to the station for a "routine chat" about {about}.',
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_GO_IN_AND_CHARM_THEM"),
              0.4 + 0.45 * l - f,
              f,
              [FL_I18N.L("SERIAL_KILLER_CHARMED"), "You joked with the officers and brought donuts. {d} walked you out personally."],
              [FL_I18N.L("SERIAL_KILLER_TOO_SMOOTH"), '{d} said you were "way too comfortable" for an innocent person.'],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_BRING_A_LAWYER", { USD: usd(p) }),
              0.72 - f,
              0.04,
              [FL_I18N.L("SERIAL_KILLER_SHORT_VISIT"), FL_I18N.L("SERIAL_KILLER_YOU_WERE_IN_AND_OUT")],
              [FL_I18N.L("SERIAL_KILLER_NOTED"), '{d} noted that you showed up with a lawyer to a "routine chat."'],
              p,
            ),
            m(
              FL_I18N.L("KID_SOCIAL_REFUSE_TO_GO"),
              0.35,
              0.1,
              [FL_I18N.L("WAR_AND_DROPPED"), "{d} never followed up."],
              [FL_I18N.L("SERIAL_KILLER_FOLLOWED_UP"), "{d} started parking outside your house every night."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_SKIP_TOWN_FOR_A_WEEK"),
              0.5,
              0.15,
              [FL_I18N.L("SERIAL_KILLER_BLEW_OVER"), FL_I18N.L("SERIAL_KILLER_BY_THE_TIME_YOU_GOT")],
              [FL_I18N.L("SERIAL_KILLER_RUNNING"), '{d} told the press a "person of interest" fled the city.'],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_AT_YOUR_JOB_2"),
          ico: a("1f4bc"),
          lead: "{d} showed up at your job and asked your boss and coworkers about you.",
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_ACT_COMPLETELY_NORMAL"),
              0.5 + 0.3 * l - f,
              0.5 * f,
              [FL_I18N.L("AVATAR_AND_NORMAL"), "Your coworkers told {d} you're the nicest person in the office."],
              [FL_I18N.L("SYNDROMES_WHISPERS"), FL_I18N.L("SERIAL_KILLER_NOW_EVERYONE_AT_WORK_IS")],
            ),
            m(
              "Confront {d} in the lobby",
              0.3,
              0.15,
              [FL_I18N.L("SERIAL_KILLER_BACKED_OFF"), '{d} apologized for "the inconvenience" and left.'],
              [FL_I18N.L("SERIAL_KILLER_SCENE"), FL_I18N.L("SERIAL_KILLER_YOU_MADE_A_SCENE_IN")],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_CALL_IN_SICK_FOR_A"),
              0.55,
              0.08,
              [FL_I18N.L("CRIME_AND_LAYING_LOW"), FL_I18N.L("SERIAL_KILLER_BY_THE_TIME_YOU_CAME")],
              [FL_I18N.L("SERIAL_KILLER_MISSING"), "{d} noticed you stopped showing up to work."],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_TRAFFIC_STOP"),
          ico: a("1f697"),
          lead: 'A patrol car pulled you over for a "broken taillight." {d} is in the passenger seat and wants to look in your trunk.',
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_LET_THEM_SEARCH"),
              e().body || (e().stored || []).length ? 0.45 : 0.8,
              0.3,
              [FL_I18N.L("22B_NIGHTLIFE_CLEAN"), "Your trunk was spotless. {d} looked disappointed."],
              [FL_I18N.L("SERIAL_KILLER_SOMETHING"), "{d} found something in your trunk that you couldn't explain."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_SAY_THEY_NEED_A_WARRANT"),
              0.55,
              0.1,
              [FL_I18N.L("SERIAL_KILLER_FREE_TO_GO"), FL_I18N.L("SERIAL_KILLER_THEY_WROTE_YOU_A_TICKET")],
              [FL_I18N.L("SERIAL_KILLER_TOWED"), FL_I18N.L("SERIAL_KILLER_THEY_TOWED_YOUR_CAR_FOR")],
            ),
            m(
              FL_I18N.L("MILEV_DELTA_FLOOR_IT"),
              0.2,
              0.45,
              [FL_I18N.L("SERIAL_KILLER_LOST_THEM"), FL_I18N.L("SERIAL_KILLER_YOU_LOST_THEM_ON_THE")],
              [FL_I18N.L("MONEY_AND_CHASE"), FL_I18N.L("SERIAL_KILLER_THEY_CHASED_YOU_FOR_TWENTY")],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_POLYGRAPH"),
          ico: a("1f4c8"),
          lead: '{d} asked you to take a lie detector test about {about} to "clear things up."',
          c: [
            m(
              FL_I18N.L("HOUSING_CARS_TAKE_THE_TEST"),
              0.35 + 0.5 * l - f,
              0.7 * f,
              [FL_I18N.L("ACCOUNT_MARKET_PASSED"), "You passed. {d} couldn't believe it."],
              [FL_I18N.L("HOUSING_CARS_FAILED"), FL_I18N.L("SERIAL_KILLER_THE_NEEDLE_WENT_WILD_ON")],
            ),
            m(
              FL_I18N.L("MILEV_GENERAL_REFUSE"),
              0.5,
              0.05,
              [FL_I18N.L("SERIAL_KILLER_YOUR_RIGHT"), "You can't be forced to take one. {d} dropped it."],
              [FL_I18N.L("SERIAL_KILLER_GUILTY_LOOK"), "{d} told the press you refused a polygraph."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_TAKE_IT_AFTER_PRACTICING_ALL"),
              0.45 + 0.5 * l - f,
              0.5 * f,
              [FL_I18N.L("BASKETBALL_ICE_COLD"), FL_I18N.L("SERIAL_KILLER_YOUR_HEART_RATE_DIDN_T")],
              [FL_I18N.L("FIGHTER_EXHAUSTED"), FL_I18N.L("SERIAL_KILLER_YOU_WERE_SO_TIRED_YOU")],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_DNA_SWAB"),
          ico: a("1f9ec"),
          lead: '{d} wants a voluntary DNA sample, just to "rule you out" of {about}.',
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_AGREE_TO_THE_SWAB"),
              0.3 - f,
              0.55,
              [FL_I18N.L("SERIAL_KILLER_NO_MATCH"), FL_I18N.L("SERIAL_KILLER_SOMEHOW_THE_LAB_CAME_BACK")],
              [FL_I18N.L("RELATIONSHIPS_AND_MATCH"), FL_I18N.L("SERIAL_KILLER_YOUR_DNA_MATCHED_EVIDENCE_FROM")],
            ),
            m(
              FL_I18N.L("MILEV_GENERAL_REFUSE"),
              0.55,
              0.08,
              [FL_I18N.L("ACCOUNT_SECURITY_REFUSED"), FL_I18N.L("SERIAL_KILLER_WITHOUT_A_WARRANT_THEY_COULDN")],
              [FL_I18N.L("SERIAL_KILLER_TRASH_PULL"), "{d} pulled a coffee cup out of your trash and sent it to the lab anyway."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_SWAB_WITH_SOMEONE_ELSE_S"),
              0.5,
              0.25,
              [FL_I18N.L("INVEST_SWAPPED"), FL_I18N.L("SERIAL_KILLER_THE_SAMPLE_CAME_BACK_AS")],
              [FL_I18N.L("SERIAL_KILLER_CONTAMINATED"), FL_I18N.L("SERIAL_KILLER_THE_LAB_NOTICED_THE_SAMPLE")],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_LINEUP"),
          ico: a("1f465"),
          lead: "A witness has agreed to look at a police lineup. {d} wants you to stand in it.",
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_STAND_IN_THE_LINEUP"),
              0.55 - f,
              0.35,
              [FL_I18N.L("SERIAL_KILLER_NOT_PICKED"), FL_I18N.L("SERIAL_KILLER_THE_WITNESS_PICKED_A_MAN")],
              [FL_I18N.L("BASKETBALL_PICKED"), FL_I18N.L("SERIAL_KILLER_THE_WITNESS_POINTED_STRAIGHT_AT")],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_CHANGE_YOUR_LOOK_FIRST"),
              0.7 - f,
              0.2,
              [
                FL_I18N.L("SERIAL_KILLER_UNRECOGNIZABLE"),
                FL_I18N.L("SERIAL_KILLER_NEW_HAIRCUT_NEW_GLASSES_TEN"),
              ],
              [FL_I18N.L("SERIAL_KILLER_STILL_YOU"), FL_I18N.L("SERIAL_KILLER_THE_WITNESS_HESITATED_ON_YOU")],
            ),
            m(
              FL_I18N.L("MILEV_GENERAL_REFUSE"),
              0.45,
              0.1,
              [FL_I18N.L("ACCOUNT_SECURITY_REFUSED"), FL_I18N.L("SERIAL_KILLER_THEY_COULDN_T_MAKE_YOU")],
              [FL_I18N.L("SERIAL_KILLER_PHOTO_LINEUP"), FL_I18N.L("SERIAL_KILLER_THEY_USED_YOUR_DRIVER_S")],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_2_AM_PHONE_CALL"),
          ico: a("1f4de"),
          lead: "Your phone rang at 2 AM. It was {d}. \"I know it's you. I just can't prove it yet.\"",
          c: [
            m(
              FL_I18N.L("SALON_SURGERY_HANG_UP"),
              0.7,
              0.02,
              [FL_I18N.L("SERIAL_KILLER_CLICK"), FL_I18N.L("SERIAL_KILLER_YOU_HUNG_UP_AND_WENT")],
              [FL_I18N.L("SERIAL_KILLER_AGAIN"), "{d} called back every night for a week."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_TAUNT_THEM"),
              0.45,
              0.12,
              [FL_I18N.L("SERIAL_KILLER_RATTLED"), "{d} went quiet, then hung up. You could hear {him} breathing hard."],
              [FL_I18N.L("SERIAL_KILLER_RECORDED"), "{d} recorded the whole call."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_STAY_SILENT_AND_LISTEN"),
              0.6,
              0.03,
              [FL_I18N.L("ERA_ACTIVITIES_FISHING"), "{d} talked for ten minutes. {He} doesn't have anything. {He}'s fishing."],
              [FL_I18N.L("SERIAL_KILLER_BREATHING"), '{d} heard you breathing and said, "I\'ll see you soon."'],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_SEARCH_WARRANT"),
          ico: a("1f4cb"),
          lead: "{d} showed up with a warrant to search your car and your garage.",
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_LET_THEM_SEARCH"),
              (e().stored || []).length ? 0.35 : 0.7,
              0.35,
              [FL_I18N.L("SERIAL_KILLER_NOTHING_FOUND_2"), FL_I18N.L("SERIAL_KILLER_THEY_TORE_YOUR_GARAGE_APART")],
              [FL_I18N.L("MAFIA_EVIDENCE"), FL_I18N.L("SERIAL_KILLER_THEY_BAGGED_A_FEW_THINGS")],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_STALL_WHILE_YOU_HIDE_THINGS"),
              0.45,
              0.3,
              [FL_I18N.L("SERIAL_KILLER_STALLED"), FL_I18N.L("SERIAL_KILLER_YOU_BOUGHT_ENOUGH_TIME_TO")],
              [FL_I18N.L("SERIAL_KILLER_CAUGHT_STALLING"), FL_I18N.L("SERIAL_KILLER_AN_OFFICER_CAUGHT_YOU_SNEAKING")],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_CALL_YOUR_LAWYER", { USD: usd(p) }),
              0.6,
              0.1,
              [FL_I18N.L("SERIAL_KILLER_THROWN_OUT"), FL_I18N.L("SERIAL_KILLER_YOUR_LAWYER_FOUND_A_MISTAKE")],
              [FL_I18N.L("SERIAL_KILLER_VALID"), FL_I18N.L("SERIAL_KILLER_THE_WARRANT_WAS_VALID_THEY")],
              p,
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_FRIENDLY_STRANGER"),
          ico: a("1f37a"),
          lead: "A friendly stranger at the bar keeps buying you drinks and asking about the murders. You're pretty sure it's {d}, off duty.",
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_PLAY_ALONG_WITH_FAKE_STORIES"),
              0.4 + 0.4 * l,
              0.1,
              [FL_I18N.L("SERIAL_KILLER_WILD_GOOSE_CHASE"), 'You fed {d} a story about a "weird guy" from your gym. {He} bought it.'],
              [FL_I18N.L("SERIAL_KILLER_TOO_DRUNK"), FL_I18N.L("SERIAL_KILLER_YOU_HAD_ONE_DRINK_TOO")],
            ),
            m(
              FL_I18N.L("MILEV_SEALS_LEAVE"),
              0.75,
              0.02,
              [FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), FL_I18N.L("SERIAL_KILLER_YOU_PAID_YOUR_TAB_AND")],
              [FL_I18N.L("SERIAL_KILLER_FOLLOWED"), "{d} followed you home."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_GET_THEM_DRUNK_INSTEAD"),
              0.5,
              0.05,
              [FL_I18N.L("SERIAL_KILLER_LOOSE_LIPS"), "{d} got drunk and told you everything the police have. It's not much."],
              [FL_I18N.L("SERIAL_KILLER_IRON_LIVER"), "{d} drank you under the table."],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_CANVASSING"),
          ico: a("1f3e0"),
          lead: "{d} is going door to door asking your neighbors about your schedule.",
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_TALK_TO_THE_NEIGHBORS_FIRST"),
              0.55,
              0.08,
              [FL_I18N.L("SERIAL_KILLER_GOOD_NEIGHBOR"), "Your neighbors told {d} you're quiet, polite and always wave."],
              [FL_I18N.L("SERIAL_KILLER_TOO_EAGER"), "A neighbor told {d} you came by first asking what to say."],
            ),
            m(
              "Invite {d} in for coffee",
              0.4 + 0.4 * l - f,
              0.15,
              [FL_I18N.L("SERIAL_KILLER_COFFEE"), "{d} left convinced you were just a lonely, harmless neighbor."],
              [FL_I18N.L("SERIAL_KILLER_LOOKED_AROUND"), "{d} took a long look around your living room."],
            ),
            m(
              FL_I18N.L("JEWEL_ROBBERY_HIDE_UNTIL_THEY_LEAVE"),
              0.5,
              0.05,
              [FL_I18N.L("ACCOUNT_SECURITY_HIDDEN"), "{d} skipped your house."],
              [FL_I18N.L("SERIAL_KILLER_NOTED"), "A neighbor told {d} your lights went off the second {he} pulled up."],
            ),
          ],
        },
        {
          t: FL_I18N.L("LIFE1900_OLD_FRIEND"),
          ico: a("1f465"),
          lead: "{d} tracked down your childhood best friend and interviewed them about you.",
          c: [
            m(
              FL_I18N.L("SERIAL_KILLER_CALL_YOUR_OLD_FRIEND"),
              0.55,
              0.06,
              [FL_I18N.L("SERIAL_KILLER_COVERED"), "Your friend told {d} you were a sweet, quiet kid."],
              [FL_I18N.L("SERIAL_KILLER_STORIES"), "Your friend told {d} about the animals you hurt as a kid."],
            ),
            m(
              FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
              0.5,
              0.04,
              [FL_I18N.L("ACCOUNT_MARKET_NOTHING"), FL_I18N.L("SERIAL_KILLER_YOUR_FRIEND_BARELY_REMEMBERED_YOU")],
              [FL_I18N.L("SERIAL_KILLER_REMEMBERED"), FL_I18N.L("SERIAL_KILLER_YOUR_FRIEND_REMEMBERED_A_LOT")],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_THREATEN_YOUR_OLD_FRIEND"),
              0.4,
              0.3,
              [FL_I18N.L("MAFIA_SILENCED"), "Your friend stopped returning {d}'s calls."],
              [FL_I18N.L("WAR_AND_REPORTED"), "Your friend went straight to {d} with the threat."],
            ),
          ],
        },
        {
          t: FL_I18N.L("SERIAL_KILLER_GARBAGE_DAY"),
          ico: a("1f5d1-fe0f"),
          lead: "You caught {d} going through your trash at 5 AM.",
          c: [
            m(
              FL_I18N.L("SALON_SURGERY_CONFRONT_THEM"),
              0.4,
              0.08,
              [FL_I18N.L("SPIRITS_AND_CAUGHT_RED_HANDED"), "{d} dropped the bag and drove off, embarrassed."],
              [FL_I18N.L("SERIAL_KILLER_ALREADY_GONE"), "{d} already had what {he} needed."],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_BURN_YOUR_TRASH_FROM_NOW"),
              0.7,
              0.03,
              [FL_I18N.L("SERIAL_KILLER_ASHES"), FL_I18N.L("SERIAL_KILLER_FROM_NOW_ON_NOTHING_LEAVES")],
              [FL_I18N.L("MAFIA_SUSPICIOUS"), FL_I18N.L("SERIAL_KILLER_THE_NEIGHBORS_ARE_ASKING_WHY")],
            ),
            m(
              FL_I18N.L("SERIAL_KILLER_PLANT_FAKE_EVIDENCE_IN_THE"),
              0.5,
              0.15,
              [FL_I18N.L("SERIAL_KILLER_WRONG_DIRECTION"), "Your fake receipts sent {d} chasing a suspect in another state."],
              [FL_I18N.L("SERIAL_KILLER_TOO_OBVIOUS"), '{d} realized the "evidence" was planted for {him} to find.'],
            ),
          ],
        },
      ],
      v = (t.detSeen ||= []),
      I = k.filter((e) => !v.includes(e.t)),
      T = any(I.length ? I : k);
    v.push(T.t),
      v.length > 8 && v.shift(),
      w("detective"),
      y({
        person: { name: i, look: n.look, g: n.g, age: n.age, mood: "angry" },
        iconSrc: T.ico,
        title: T.t,
        surprise: !0,
        lead: `${c(T.lead)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        bars: [[FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r]],
        choices: T.c.map(([e, t]) => [c(e), t]),
      });
  }
  const Mo = [
      () => ({
        ico: o("newspaper"),
        t: FL_I18N.L("CRIME_AND_BREAKING_NEWS"),
        d: FL_I18N.L("SERIAL_KILLER_THE_EVENING_NEWS_IS_RUNNING", { VALUE: e().famous ? `the "${e().media}"` : FL_I18N.L("SERIAL_KILLER_A_KILLER_ON_THE_LOOSE") }),
        c: [
          [
            FL_I18N.L("SERIAL_KILLER_WATCH_IT_PROUDLY"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 8))),
                say(FL_I18N.L("SERIAL_KILLER_I_PROUDLY_WATCHED_A_NEWS")),
                F(FL_I18N.L("FERTILITY_AND_PROUD"), FL_I18N.L("SERIAL_KILLER_YOU_WATCHED_EVERY_SECOND_OF"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_CALL_IN_A_FAKE_TIP"),
            () =>
              chance(0.6)
                ? (g(-rint(6, 12)),
                  say(FL_I18N.L("SERIAL_KILLER_I_CALLED_IN_A_FAKE")),
                  F(FL_I18N.L("SERIAL_KILLER_FAKE_TIP"), FL_I18N.L("SERIAL_KILLER_THE_POLICE_ARE_NOW_CHASING")))
                : (g(rint(8, 12)),
                  say(FL_I18N.L("SERIAL_KILLER_I_CALLED_IN_A_FAKE_2")),
                  F(FL_I18N.L("SERIAL_KILLER_RECORDED"), FL_I18N.L("SERIAL_KILLER_THE_HOTLINE_RECORDS_EVERY_CALL"))),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_CHANGE_THE_CHANNEL"),
            () => {
              say(FL_I18N.L("SERIAL_KILLER_I_CHANGED_THE_CHANNEL")), P();
            },
          ],
        ],
      }),
      () => ({
        ico: o("skull"),
        t: FL_I18N.L("FAMILY_EVENTS_COPYCAT"),
        d: FL_I18N.L("SERIAL_KILLER_SOMEBODY_IS_COPYING_YOUR_MURDERS"),
        c: [
          [
            FL_I18N.L("SERIAL_KILLER_HUNT_DOWN_THE_COPYCAT"),
            () => {
              if (chance(0.5))
                return (
                  W(rint(6, 10)),
                  e().kills++,
                  e().unsolved++,
                  say(FL_I18N.L("SERIAL_KILLER_I_HUNTED_DOWN_THE_COPYCAT")),
                  F(
                    FL_I18N.L("SERIAL_KILLER_NO_MORE_COPYCAT"),
                    FL_I18N.L("SERIAL_KILLER_YOU_TRACKED_DOWN_THE_COPYCAT"),
                  )
                );
              (state.stats.Health = clamp(state.stats.Health - rint(15, 30))),
                hurt(),
                g(rint(5, 10)),
                say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_HUNT_DOWN")),
                F(FL_I18N.L("SERIAL_KILLER_AMBUSHED"), FL_I18N.L("SERIAL_KILLER_THE_COPYCAT_WAS_WAITING_FOR"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_LET_THEM_TAKE_THE_CREDIT"),
            () => {
              g(-rint(10, 18)),
                W(-rint(3, 6)),
                say(FL_I18N.L("SERIAL_KILLER_I_LET_A_COPYCAT_KILLER")),
                F(
                  FL_I18N.L("SERIAL_KILLER_CREDIT_STOLEN"),
                  FL_I18N.L("SERIAL_KILLER_THE_POLICE_ARE_CHASING_THE"),
                );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_WRITE_TO_THE_POLICE_TO"),
            () => {
              W(rint(5, 9)),
                g(rint(6, 12)),
                say(FL_I18N.L("SERIAL_KILLER_I_WROTE_AN_ANONYMOUS_LETTER")),
                F(
                  FL_I18N.L("CRIME_AND_LETTER"),
                  FL_I18N.L("SERIAL_KILLER_YOUR_LETTER_WAS_PUBLISHED_IN"),
                );
            },
          ],
        ],
      }),
      () => ({
        ico: a("1f441-fe0f"),
        t: FL_I18N.L("LIFE_AND_WITNESS"),
        d: FL_I18N.L("SERIAL_KILLER_A_NEIGHBOR_TOLD_A_REPORTER"),
        c: [
          [
            FL_I18N.L("SERIAL_KILLER_PAY_THEM_TO_FORGET"),
            () => {
              const e = 1e3 * rint(5, 20);
              if (state.money < e)
                return (
                  g(rint(8, 14)),
                  say(FL_I18N.L("SERIAL_KILLER_I_COULDN_T_AFFORD_TO")),
                  F(FL_I18N.L("CRIME_AND_BROKE"), FL_I18N.L("SERIAL_KILLER_YOU_COULDN_T_AFFORD_TO"))
                );
              (state.money -= e),
                chaChing(),
                g(-rint(8, 14)),
                say(FL_I18N.L("SERIAL_KILLER_I_PAID_A_WITNESS_TO", { USD: usd(e) })),
                F(FL_I18N.L("LIFE_EVENTS_FORGOTTEN"), FL_I18N.L("SERIAL_KILLER_LATER_THE_WITNESS_CAN_T", { USD: usd(e) }));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_SCARE_THEM_INTO_SILENCE"),
            () =>
              chance(0.55)
                ? (g(-rint(5, 10)),
                  say(FL_I18N.L("SERIAL_KILLER_I_SCARED_A_WITNESS_INTO")),
                  F(FL_I18N.L("MAFIA_SILENCED"), FL_I18N.L("SERIAL_KILLER_THE_WITNESS_TOOK_BACK_THEIR")))
                : (g(rint(12, 20)),
                  say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_SCARE_A")),
                  F(
                    FL_I18N.L("WAR_AND_REPORTED"),
                    FL_I18N.L("SERIAL_KILLER_THE_WITNESS_WENT_STRAIGHT_TO"),
                  )),
          ],
          [
            FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
            () => {
              g(rint(5, 9)),
                say(FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_WITNESS_REPORT")),
                F(FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_THE_WITNESS_REPORT_IS_NOW"));
            },
          ],
        ],
      }),
      () => ({
        ico: a("1f4fa"),
        t: FL_I18N.L("SERIAL_KILLER_GRIEVING_FAMILY"),
        d: FL_I18N.L("SERIAL_KILLER_THE_FAMILY_OF_WENT_ON", { NAME: e().history.length ? any(e().history).name : FL_I18N.L("SERIAL_KILLER_ONE_OF_YOUR_VICTIMS") }),
        c: [
          [
            FL_I18N.L("SERIAL_KILLER_FEEL_REMORSE"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness - rint(5, 12))),
                say(FL_I18N.L("SERIAL_KILLER_I_FELT_REMORSE_WATCHING_MY")),
                F(FL_I18N.L("SERIAL_KILLER_REMORSE"), FL_I18N.L("SERIAL_KILLER_FOR_THE_FIRST_TIME_YOU"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_SEND_THEM_AN_ANONYMOUS_LETTER"),
            () => {
              W(rint(4, 7)),
                g(rint(6, 12)),
                say(FL_I18N.L("SERIAL_KILLER_I_SENT_AN_ANONYMOUS_LETTER")),
                F(
                  FL_I18N.L("CRIME_AND_LETTER"),
                  FL_I18N.L("SERIAL_KILLER_THE_FAMILY_HANDED_YOUR_LETTER"),
                );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_FEEL_NOTHING"),
            () => {
              say(FL_I18N.L("SERIAL_KILLER_I_FELT_NOTHING_WATCHING_MY")), P();
            },
          ],
        ],
      }),
      () => ({
        any: !0,
        ico: a("1f9e0"),
        t: FL_I18N.L("SERIAL_KILLER_DARK_URGES"),
        d:
          null != e().lastKill && state.age - e().lastKill >= 2
            ? FL_I18N.L("SERIAL_KILLER_IT_S_BEEN_A_LONG")
            : FL_I18N.L("SERIAL_KILLER_THE_VOICE_IN_YOUR_HEAD"),
        c: [
          [FL_I18N.L("SERIAL_KILLER_GO_HUNTING"), () => _()],
          [
            FL_I18N.L("SERIAL_KILLER_RESIST_THE_URGES"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness - rint(6, 12))),
                g(-rint(3, 6)),
                say(FL_I18N.L("SERIAL_KILLER_I_RESISTED_MY_DARK_URGES")),
                F(FL_I18N.L("VAMPIRE_RESISTED"), FL_I18N.L("SERIAL_KILLER_YOU_RESISTED_THE_URGES_YOU"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_TAKE_UP_A_HOBBY_INSTEAD"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 5))),
                say(
                  FL_I18N.L("SERIAL_KILLER_I_TOOK_UP_TO_DISTRACT", { ANY: any(["woodworking", "fishing", "knitting", "gardening", "birdwatching", "chess"]) }),
                ),
                F(FL_I18N.L("KID_EVENTS_HOBBY"), FL_I18N.L("SERIAL_KILLER_IT_HELPED_A_LITTLE"));
            },
          ],
        ],
      }),
      () =>
        e().sketch
          ? {
              ico: o("pencil"),
              t: FL_I18N.L("SERIAL_KILLER_POLICE_SKETCH"),
              d: FL_I18N.L("SERIAL_KILLER_YOUR_POLICE_SKETCH_IS_BACK"),
              c: [
                [
                  FL_I18N.L("SERIAL_KILLER_CHANGE_YOUR_LOOK"),
                  () => {
                    g(-rint(8, 14)),
                      say(FL_I18N.L("SERIAL_KILLER_I_CHANGED_MY_LOOK_AFTER")),
                      F(FL_I18N.L("SALON_SURGERY_NEW_LOOK"), FL_I18N.L("SERIAL_KILLER_NEW_HAIRCUT_NEW_GLASSES_NOBODY"));
                  },
                ],
                [
                  FL_I18N.L("SERIAL_KILLER_STAY_INSIDE_FOR_A_WHILE"),
                  () => {
                    g(-rint(4, 8)),
                      (state.stats.Happiness = clamp(state.stats.Happiness - 4)),
                      say(FL_I18N.L("SERIAL_KILLER_I_STAYED_INSIDE_AFTER_A")),
                      F(FL_I18N.L("SERIAL_KILLER_HIDING"), FL_I18N.L("SERIAL_KILLER_YOU_DIDN_T_LEAVE_THE"));
                  },
                ],
                [
                  FL_I18N.L("SERIAL_KILLER_GO_OUT_LIKE_NORMAL"),
                  () => {
                    if (!mods.neverCaught && chance(0.12 + e().notice / 500))
                      return (
                        say(FL_I18N.L("SERIAL_KILLER_SOMEONE_RECOGNIZED_ME_FROM_THE")),
                        notice(
                          FL_I18N.L("SERIAL_KILLER_RECOGNIZED"),
                          FL_I18N.L("SERIAL_KILLER_A_CASHIER_RECOGNIZED_YOU_FROM"),
                          () => G(),
                          !0,
                        )
                      );
                    g(rint(4, 8)),
                      say(FL_I18N.L("SERIAL_KILLER_I_WENT_OUT_LIKE_NORMAL")),
                      F(FL_I18N.L("SERIAL_KILLER_BOLD"), FL_I18N.L("SERIAL_KILLER_NOBODY_SAID_ANYTHING_A_FEW"));
                  },
                ],
              ],
            }
          : null,
      () => ({
        ico: o("tombstone"),
        t: FL_I18N.L("SERIAL_KILLER_SEARCH_PARTY"),
        d: FL_I18N.L("SERIAL_KILLER_VOLUNTEERS_ARE_ORGANIZING_A_SEARCH"),
        c: [
          [
            FL_I18N.L("SERIAL_KILLER_JOIN_THE_SEARCH"),
            () => {
              if (chance(0.5))
                return (
                  g(-rint(5, 10)),
                  W(2),
                  say(FL_I18N.L("SERIAL_KILLER_I_JOINED_THE_SEARCH_PARTY")),
                  F(
                    FL_I18N.L("MILEV_GREENBERETS_VOLUNTEER"),
                    FL_I18N.L("SERIAL_KILLER_YOU_LED_THE_SEARCH_PARTY"),
                  )
                );
              g(rint(10, 16)),
                say(FL_I18N.L("SERIAL_KILLER_I_JOINED_THE_SEARCH_PARTY_2")),
                F(FL_I18N.L("SERIAL_KILLER_TOO_HELPFUL"), FL_I18N.L("SERIAL_KILLER_A_DETECTIVE_NOTICED_YOU_SEEMED"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_MOVE_THE_BODY"),
            () =>
              chance(0.6)
                ? (g(-rint(4, 8)),
                  say(FL_I18N.L("SERIAL_KILLER_I_MOVED_A_BODY_BEFORE")),
                  F(FL_I18N.L("SERIAL_KILLER_MOVED"), FL_I18N.L("SERIAL_KILLER_YOU_MOVED_THE_BODY_THE")))
                : (e().found++,
                  g(rint(12, 18)),
                  W(rint(3, 6)),
                  say(FL_I18N.L("SERIAL_KILLER_I_TRIED_TO_MOVE_A")),
                  F(FL_I18N.L("MINING_AND_FOUND"), FL_I18N.L("SERIAL_KILLER_THE_SEARCH_PARTY_FOUND_THE"))),
          ],
          [
            FL_I18N.L("LIFE_AND_STAY_FAR_AWAY"),
            () => {
              const t = chance(0.35);
              t && (e().found++, g(rint(6, 10)), W(rint(2, 5))),
                say(t ? FL_I18N.L("SERIAL_KILLER_THE_SEARCH_PARTY_FOUND_ONE") : FL_I18N.L("SERIAL_KILLER_THE_SEARCH_PARTY_CAME_UP")),
                F(
                  t ? FL_I18N.L("MINING_AND_FOUND") : FL_I18N.L("ACCOUNT_MARKET_NOTHING"),
                  t
                    ? FL_I18N.L("SERIAL_KILLER_THE_SEARCH_PARTY_FOUND_ONE_2")
                    : FL_I18N.L("SERIAL_KILLER_THE_SEARCH_PARTY_CAME_UP"),
                );
            },
          ],
        ],
      }),
      () =>
        ze()
          ? {
              ico: o("mummy"),
              t: FL_I18N.L("SERIAL_KILLER_NOSY_NEIGHBOR"),
              d: FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBOR_SAYS_THERE_S"),
              c: [
                [
                  FL_I18N.L("SERIAL_KILLER_BLAME_A_DEAD_RACCOON"),
                  () =>
                    chance(0.65)
                      ? (say(FL_I18N.L("SERIAL_KILLER_I_TOLD_MY_NEIGHBOR_A")),
                        F(FL_I18N.L("SERIAL_KILLER_RACCOON"), FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBOR_BOUGHT_IT_AND")))
                      : (g(rint(8, 14)),
                        say(FL_I18N.L("SERIAL_KILLER_MY_NEIGHBOR_DIDN_T_BELIEVE")),
                        F(FL_I18N.L("MAFIA_SUSPICIOUS"), FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBOR_DIDN_T_BELIEVE"))),
                ],
                [
                  FL_I18N.L("SERIAL_KILLER_INVITE_THEM_IN"),
                  () => {
                    if (chance(0.4))
                      return (
                        g(rint(20, 30)),
                        say(FL_I18N.L("SERIAL_KILLER_MY_NEIGHBOR_FOUND_MY_TAXIDERMY")),
                        notice(
                          FL_I18N.L("SERIAL_KILLER_DISCOVERED"),
                          FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBOR_OPENED_THE_WRONG"),
                          () => (mods.neverCaught ? P() : G()),
                          !0,
                        )
                      );
                    say(FL_I18N.L("SERIAL_KILLER_I_INVITED_MY_NEIGHBOR_IN")),
                      F(FL_I18N.L("CRIME_AND_PHEW"), FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBOR_HAD_A_COFFEE"));
                  },
                ],
                [
                  FL_I18N.L("SERIAL_KILLER_SLAM_THE_DOOR"),
                  () => {
                    g(rint(4, 8)),
                      say(FL_I18N.L("SERIAL_KILLER_I_SLAMMED_THE_DOOR_ON")),
                      F(FL_I18N.L("FERTILITY_AND_RUDE"), FL_I18N.L("SERIAL_KILLER_YOUR_NEIGHBOR_IS_TELLING_EVERYONE"));
                  },
                ],
              ],
            }
          : null,
      () => ({
        ico: o("detective"),
        t: FL_I18N.L("SERIAL_KILLER_FBI_PROFILER"),
        d: FL_I18N.L("SERIAL_KILLER_THE_FBI_BROUGHT_IN_A"),
        c: [
          [
            FL_I18N.L("SERIAL_KILLER_ACT_THE_OPPOSITE"),
            () => {
              g(-rint(5, 10)),
                say(FL_I18N.L("SERIAL_KILLER_I_STARTED_ACTING_THE_OPPOSITE")),
                F(
                  FL_I18N.L("SERIAL_KILLER_OPPOSITE"),
                  FL_I18N.L("SERIAL_KILLER_YOU_STARTED_VOLUNTEERING_AND_SMILING"),
                );
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_SEND_THE_PROFILER_A_TAUNT"),
            () => {
              W(rint(6, 10)),
                g(rint(10, 15)),
                say(FL_I18N.L("SERIAL_KILLER_I_SENT_THE_FBI_PROFILER")),
                F(FL_I18N.L("SERIAL_KILLER_TAUNT"), FL_I18N.L("SERIAL_KILLER_THE_PROFILER_READ_YOUR_LETTER"));
            },
          ],
          [
            FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
            () => {
              g(rint(2, 5)), say(FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_FBI_PROFILER")), P();
            },
          ],
        ],
      }),
      () => ({
        ico: a("1f4f1"),
        t: FL_I18N.L("SERIAL_KILLER_TRUE_CRIME_FANS"),
        d: FL_I18N.L("SERIAL_KILLER_A_TRUE_CRIME_PODCAST_WITH", { VALUE: e().famous ? `the "${e().media}"` : FL_I18N.L("SERIAL_KILLER_YOUR_MURDERS") }),
        c: [
          [
            FL_I18N.L("SERIAL_KILLER_BINGE_EVERY_EPISODE"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 8))),
                W(2),
                say(FL_I18N.L("SERIAL_KILLER_I_BINGED_A_PODCAST_ABOUT")),
                F(FL_I18N.L("SERIAL_KILLER_BINGE"), FL_I18N.L("SERIAL_KILLER_THEY_GOT_A_LOT_OF"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_LEAVE_ANONYMOUS_COMMENTS"),
            () => {
              W(rint(3, 6)),
                chance(0.3)
                  ? (g(rint(10, 15)),
                    say(FL_I18N.L("SERIAL_KILLER_THE_POLICE_TRACED_AN_ANONYMOUS")),
                    F(FL_I18N.L("SERIAL_KILLER_TRACED_2"), FL_I18N.L("SERIAL_KILLER_THE_POLICE_TRACED_ONE_OF")))
                  : (g(rint(1, 3)),
                    say(FL_I18N.L("SERIAL_KILLER_I_LEFT_ANONYMOUS_COMMENTS_ON")),
                    F(FL_I18N.L("SERIAL_KILLER_COMMENTER"), FL_I18N.L("SERIAL_KILLER_YOUR_COMMENTS_STARTED_A_WILD")));
            },
          ],
          [
            FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
            () => {
              say(FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_TRUE_CRIME")), P();
            },
          ],
        ],
      }),
      () => ({
        ico: a("1f4b0"),
        t: FL_I18N.L("SERIAL_KILLER_REWARD_OFFERED"),
        d: FL_I18N.L("SERIAL_KILLER_THE_CITY_IS_OFFERING_A", { USD: usd(1e4 * rint(5, 50)) }),
        c: [
          [
            FL_I18N.L("COUNTERFEIT_LAY_LOW"),
            () => {
              g(-rint(3, 6)),
                say(FL_I18N.L("SERIAL_KILLER_I_LAID_LOW_AFTER_A")),
                F(FL_I18N.L("CRIME_AND_LAYING_LOW"), FL_I18N.L("SERIAL_KILLER_YOU_KEPT_YOUR_HEAD_DOWN"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_FRAME_SOMEONE_FOR_THE_REWARD"),
            () =>
              chance(0.4)
                ? (g(-rint(12, 20)),
                  say(FL_I18N.L("SERIAL_KILLER_I_FRAMED_SOMEONE_AND_ALMOST")),
                  F(FL_I18N.L("FAMILY_DRAMA_FRAMED"), FL_I18N.L("SERIAL_KILLER_THE_POLICE_ARRESTED_THE_WRONG")))
                : (g(rint(10, 15)),
                  say(FL_I18N.L("SERIAL_KILLER_MY_ATTEMPT_TO_FRAME_SOMEONE")),
                  F(
                    FL_I18N.L("SERIAL_KILLER_FELL_APART"),
                    FL_I18N.L("SERIAL_KILLER_THE_PERSON_YOU_FRAMED_HAD"),
                  )),
          ],
          [
            FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
            () => {
              g(rint(1, 4)), say(FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_REWARD")), P();
            },
          ],
        ],
      }),
      () => ({
        ico: a("1f9ea"),
        t: FL_I18N.L("SERIAL_KILLER_FORENSICS_BREAKTHROUGH"),
        d: FL_I18N.L("SERIAL_KILLER_A_NEW_DNA_TECHNOLOGY_IS"),
        c: [
          [
            FL_I18N.L("SERIAL_KILLER_DESTROY_ANYTHING_WITH_YOUR_DNA"),
            () => {
              g(-rint(6, 12)),
                say(FL_I18N.L("SERIAL_KILLER_I_DESTROYED_EVERYTHING_THAT_COULD")),
                F(FL_I18N.L("SERIAL_KILLER_DESTROYED"), FL_I18N.L("SERIAL_KILLER_YOU_BURNED_YOUR_HAIRBRUSH_TOOTHBRUSH"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_DELETE_YOUR_ANCESTRY_ACCOUNT"),
            () => {
              g(-rint(3, 7)),
                say(FL_I18N.L("SERIAL_KILLER_I_DELETED_MY_DNA_ANCESTRY")),
                F(FL_I18N.L("BANKING_AND_DELETED"), FL_I18N.L("SERIAL_KILLER_YOU_DELETED_YOUR_ANCESTRY_ACCOUNT"));
            },
          ],
          [
            FL_I18N.L("SERIAL_KILLER_DON_T_WORRY_ABOUT_IT"),
            () => {
              if (!mods.neverCaught && chance(0.08 + e().notice / 600))
                return (
                  say(FL_I18N.L("SERIAL_KILLER_A_DNA_MATCH_TIED_ME")),
                  notice(
                    FL_I18N.L("SERIAL_KILLER_DNA_MATCH"),
                    FL_I18N.L("SERIAL_KILLER_A_DISTANT_COUSIN_UPLOADED_THEIR"),
                    () => G(),
                    !0,
                  )
                );
              g(rint(3, 7)),
                say(FL_I18N.L("SERIAL_KILLER_I_DIDN_T_WORRY_ABOUT")),
                F(FL_I18N.L("ERA_ACTIVITIES_FINE"), FL_I18N.L("SERIAL_KILLER_NOTHING_HAPPENED_YET"));
            },
          ],
        ],
      }),
    ],
    xo = () => (e().media ? `"${e().media}"` : FL_I18N.L("SERIAL_KILLER_THE_KILLER")),
    Bo = () => (e().history.length ? any(e().history).name : FL_I18N.L("SERIAL_KILLER_ONE_OF_YOUR_VICTIMS")),
    jo = (t, o, a, n) => [
      t,
      () => {
        const t = e();
        if (!n || chance(o)) {
          const [e, o, n = 0, i = 0, s] = a;
          return (
            W(n),
            g(i),
            say(s || o),
            renderStats(),
            F(e, o, n > 0 ? b(FL_I18N.L("SETUP_AND_FAME"), t.fame, "#e8b500") : i ? b(FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r) : "")
          );
        }
        const [i, s, d = 0, l = 0, h] = n;
        if ((g(d), say(h || s), renderStats(), l && !mods.neverCaught && chance(l)))
          return notice(i, `${s}<br><br>${FL_I18N.L("SERIAL_KILLER_THE_POLICE_ARE_ALREADY_ON")}`, () => G(), !0);
        F(i, s, b(FL_I18N.L("CRIME_AND_NOTORIETY"), t.notice, r));
      },
    ],
    No = (e, t, o, a, n = 0.7) => [
      e,
      () => {
        if (state.money < t) return notice(FL_I18N.L("CRIME_AND_BROKE"), FL_I18N.L("MY_JOB_YOU_DON_T_HAVE", { USD: usd(t) }), null, !0);
        (state.money -= t), chaChing(), jo(e, n, o, a)[1]();
      },
    ];
  Mo.push(
    () => ({
      ico: o("newspaper"),
      t: FL_I18N.L("SERIAL_KILLER_NOSY_REPORTER"),
      d: FL_I18N.L("SERIAL_KILLER_A_CRIME_REPORTER_PUBLISHED_A"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_FEED_HER_A_FALSE_LEAD"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_FALSE_LEAD"),
            FL_I18N.L("SERIAL_KILLER_SHE_RAN_A_WHOLE_STORY"),
            2,
            -8,
            FL_I18N.L("SERIAL_KILLER_I_FED_A_REPORTER_A"),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_TRACED_2"),
            FL_I18N.L("SERIAL_KILLER_SHE_TRACED_YOUR_BURNER_PHONE"),
            12,
            0.1,
            FL_I18N.L("SERIAL_KILLER_A_REPORTER_TRACED_MY_FAKE"),
          ],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_SEND_HER_AN_ANONYMOUS_WARNING"),
          0.5,
          [
            FL_I18N.L("SERIAL_KILLER_SCARED_OFF"),
            FL_I18N.L("SERIAL_KILLER_SHE_STOPPED_WRITING_ABOUT_THE"),
            6,
            5,
            FL_I18N.L("SERIAL_KILLER_I_SENT_A_REPORTER_AN"),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_HANDED_OVER"),
            FL_I18N.L("SERIAL_KILLER_SHE_HANDED_YOUR_NOTE_STRAIGHT"),
            15,
            0.15,
            FL_I18N.L("SERIAL_KILLER_A_REPORTER_GAVE_MY_WARNING"),
          ],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
          FL_I18N.L("SERIAL_KILLER_YOU_IGNORED_THE_ARTICLE_HOPEFULLY"),
          0,
          3,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_REPORTER_S"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f4b0"),
      t: FL_I18N.L("SERIAL_KILLER_MURDERABILIA"),
      d: FL_I18N.L("SERIAL_KILLER_AN_ONLINE_COLLECTOR_IS_PAYING", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_SELL_SOMETHING_FROM", { BO: Bo() }),
          0.6,
          [
            FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
            FL_I18N.L("SERIAL_KILLER_THE_COLLECTOR_PAID_YOU_IN"),
            6,
            6,
            FL_I18N.L("SERIAL_KILLER_I_SOLD_SOMETHING_THAT_BELONGED"),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_STING"),
            FL_I18N.L("SERIAL_KILLER_THE_COLLECTOR_WAS_AN_FBI"),
            15,
            0.4,
            FL_I18N.L("SERIAL_KILLER_THE_MURDERABILIA_COLLECTOR_I_SOLD"),
          ],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_SELL_A_FAKE"),
          0.75,
          [
            FL_I18N.L("SERIAL_KILLER_SCAMMED_THEM"),
            FL_I18N.L("SERIAL_KILLER_YOU_SOLD_A_CHEAP_KNIFE"),
            2,
            0,
            FL_I18N.L("SERIAL_KILLER_I_SOLD_A_FAKE_MURDER"),
          ],
          [FL_I18N.L("SERIAL_KILLER_CALLED_OUT"), FL_I18N.L("SERIAL_KILLER_THE_COLLECTOR_POSTED_THAT_YOU"), 2, 0],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
          FL_I18N.L("SERIAL_KILLER_YOU_IGNORED_THE_OFFER"),
          0,
          0,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_MURDERABILIA_COLLECTOR"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f3a8"),
      t: FL_I18N.L("SERIAL_KILLER_MURAL"),
      d: FL_I18N.L("SERIAL_KILLER_SOMEONE_SPRAY_PAINTED_A_HUGE", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_GO_SEE_IT_IN_PERSON"),
          0.8,
          [
            FL_I18N.L("SERIAL_KILLER_ADMIRED_IT"),
            FL_I18N.L("SERIAL_KILLER_YOU_STOOD_IN_FRONT_OF"),
            3,
            2,
            FL_I18N.L("SERIAL_KILLER_I_WENT_TO_SEE_THE"),
          ],
          [FL_I18N.L("SERIAL_KILLER_RECOGNIZED"), FL_I18N.L("SERIAL_KILLER_A_MAN_LOOKED_FROM_THE"), 10, 0.1],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_POST_A_SELFIE_WITH_IT"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_VIRAL"),
            FL_I18N.L("SERIAL_KILLER_YOUR_FACELESS_SELFIE_WENT_VIRAL"),
            9,
            10,
            FL_I18N.L("SERIAL_KILLER_MY_ANONYMOUS_SELFIE_WITH_THE"),
          ],
          [
            FL_I18N.L("CHURCH_REFLECTION"),
            FL_I18N.L("SERIAL_KILLER_YOUR_FACE_WAS_VISIBLE_IN"),
            18,
            0.2,
            FL_I18N.L("SERIAL_KILLER_MY_FACE_SHOWED_UP_IN"),
          ],
        ),
        jo(FL_I18N.L("SPEND_EVENTS_STAY_AWAY"), 1, [
          FL_I18N.L("SERIAL_KILLER_STAYED_AWAY"),
          FL_I18N.L("SERIAL_KILLER_YOU_STAYED_FAR_AWAY_FROM"),
          0,
          -2,
          FL_I18N.L("SERIAL_KILLER_I_STAYED_AWAY_FROM_THE"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f383"),
      t: FL_I18N.L("KID_EVENTS_HALLOWEEN"),
      d: FL_I18N.L("SERIAL_KILLER_KIDS_ALL_OVER_TOWN_ARE", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_HAND_OUT_CANDY_IN_THE"),
          0.7,
          [
            FL_I18N.L("SERIAL_KILLER_TRICK_OR_TREAT"),
            FL_I18N.L("SERIAL_KILLER_YOU_HANDED_OUT_CANDY_DRESSED"),
            5,
            3,
            FL_I18N.L("SERIAL_KILLER_I_HANDED_OUT_HALLOWEEN_CANDY"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TOO_REALISTIC"), FL_I18N.L("SERIAL_KILLER_A_PARENT_RECOGNIZED_THE_WEAPON"), 14, 0.2],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_WRITE_TO_THE_PAPER_THAT"),
          0.9,
          [
            FL_I18N.L("SERIAL_KILLER_LETTER_PRINTED"),
            FL_I18N.L("SERIAL_KILLER_THE_PAPER_PRINTED_YOUR_LETTER"),
            0,
            -5,
            FL_I18N.L("SERIAL_KILLER_I_WROTE_TO_THE_PAPER"),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_HANDWRITING"),
            FL_I18N.L("SERIAL_KILLER_A_HANDWRITING_EXPERT_SAID_YOUR"),
            15,
            0.15,
          ],
        ),
        jo(FL_I18N.L("SERIAL_KILLER_ENJOY_THE_SHOW"), 1, [
          FL_I18N.L("FERTILITY_AND_PROUD"),
          FL_I18N.L("SERIAL_KILLER_YOU_WATCHED_DOZENS_OF_LITTLE"),
          2,
          0,
          FL_I18N.L("SERIAL_KILLER_I_ENJOYED_SEEING_KIDS_DRESSED"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f52e"),
      t: FL_I18N.L("SERIAL_KILLER_TV_PSYCHIC"),
      d: FL_I18N.L("SERIAL_KILLER_A_TV_PSYCHIC_CLAIMS_SHE"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_CALL_IN_TO_THE_SHOW"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_ON_AIR"),
            FL_I18N.L("SERIAL_KILLER_YOU_CALLED_IN_AND_TOLD"),
            7,
            8,
            FL_I18N.L("SERIAL_KILLER_I_CALLED_IN_TO_A"),
          ],
          [FL_I18N.L("SERIAL_KILLER_VOICE_MATCH"), FL_I18N.L("SERIAL_KILLER_A_DETECTIVE_MATCHED_YOUR_VOICE"), 15, 0.2],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_SEND_HER_A_PREDICTION_OF"),
          0.55,
          [
            FL_I18N.L("SALON_SURGERY_SPOOKY"),
            FL_I18N.L("SERIAL_KILLER_YOU_MAILED_HER_A_PREDICTION"),
            10,
            12,
            FL_I18N.L("SERIAL_KILLER_I_MAILED_A_TV_PSYCHIC"),
          ],
          [FL_I18N.L("SERIAL_KILLER_POSTMARK"), FL_I18N.L("SERIAL_KILLER_THE_POSTMARK_LED_POLICE_TO"), 14, 0.15],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_MARKET_NOTHING"),
          FL_I18N.L("SERIAL_KILLER_SHE_GUESSED_A_DENTIST_FROM"),
          0,
          0,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_TV_PSYCHIC"),
        ]),
      ],
    }),
    () => ({
      ico: o("detective"),
      t: FL_I18N.L("SERIAL_KILLER_DETECTIVE_PODCAST"),
      d: FL_I18N.L("SERIAL_KILLER_THE_LEAD_DETECTIVE_ON_YOUR"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_LEAVE_A_TAUNTING_VOICEMAIL"),
          0.55,
          [
            FL_I18N.L("SERIAL_KILLER_EPISODE_12"),
            FL_I18N.L("SERIAL_KILLER_THEY_PLAYED_YOUR_VOICEMAIL_ON"),
            10,
            14,
            FL_I18N.L("SERIAL_KILLER_I_LEFT_A_TAUNTING_VOICEMAIL"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TRACED_2"), FL_I18N.L("SERIAL_KILLER_THE_VOICEMAIL_WAS_TRACED_TO"), 18, 0.2],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_LISTEN_TO_EVERY_EPISODE"),
          0.9,
          [
            FL_I18N.L("SERIAL_KILLER_STUDIED"),
            FL_I18N.L("SERIAL_KILLER_YOU_LEARNED_EXACTLY_WHAT_THE"),
            0,
            -6,
            FL_I18N.L("SERIAL_KILLER_I_LISTENED_TO_A_PODCAST"),
          ],
          [FL_I18N.L("22B_NIGHTLIFE_SPOTTED"), FL_I18N.L("SERIAL_KILLER_YOU_REALIZED_THEY_RE_CLOSER"), 8, 0],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
          FL_I18N.L("SERIAL_KILLER_YOU_DIDN_T_LISTEN"),
          0,
          2,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_DETECTIVE_S"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f3a5"),
      t: FL_I18N.L("SERIAL_KILLER_DOCUMENTARY_CREW"),
      d: FL_I18N.L("SERIAL_KILLER_A_DOCUMENTARY_CREW_IS_INTERVIEWING"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_GIVE_AN_INTERVIEW_AS_A"),
          0.7,
          [
            FL_I18N.L("SERIAL_KILLER_SCREEN_TIME"),
            FL_I18N.L("SERIAL_KILLER_YOU_TOLD_THE_CAMERA_YOU"),
            6,
            4,
            FL_I18N.L("SERIAL_KILLER_I_GAVE_AN_INTERVIEW_TO"),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_TOO_MUCH_DETAIL"),
            FL_I18N.L("SERIAL_KILLER_YOU_KNEW_DETAILS_THAT_WERE"),
            16,
            0.25,
          ],
        ),
        jo(FL_I18N.L("SERIAL_KILLER_HIDE_INSIDE_UNTIL_THEY_LEAVE"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_HIDDEN"),
          FL_I18N.L("SERIAL_KILLER_YOU_KEPT_YOUR_CURTAINS_CLOSED"),
          0,
          -3,
          FL_I18N.L("SERIAL_KILLER_I_HID_FROM_A_DOCUMENTARY"),
        ]),
        jo(
          FL_I18N.L("SERIAL_KILLER_SLASH_THEIR_VAN_TIRES"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_DELAYED"),
            FL_I18N.L("SERIAL_KILLER_THE_CREW_LEFT_TOWN_TO"),
            2,
            3,
            FL_I18N.L("SERIAL_KILLER_I_SLASHED_A_DOCUMENTARY_CREW"),
          ],
          [FL_I18N.L("SERIAL_KILLER_ON_CAMERA"), FL_I18N.L("SERIAL_KILLER_THEIR_DASH_CAM_CAUGHT_YOU"), 14, 0.25],
        ),
      ],
    }),
    () => ({
      ico: a("1f37f"),
      t: FL_I18N.L("SERIAL_KILLER_MOVIE_DEAL"),
      d: FL_I18N.L("SERIAL_KILLER_A_BIG_HOLLYWOOD_STUDIO_ANNOUNCED", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_SEND_THE_STUDIO_CORRECTIONS"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_REWRITE"),
            FL_I18N.L("SERIAL_KILLER_THE_STUDIO_REWROTE_THE_SCRIPT"),
            12,
            12,
            FL_I18N.L("SERIAL_KILLER_I_SENT_A_MOVIE_STUDIO"),
          ],
          [FL_I18N.L("MAFIA_EVIDENCE"), FL_I18N.L("SERIAL_KILLER_THE_STUDIO_HANDED_YOUR_LETTER"), 16, 0.15],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_GET_HIRED_AS_AN_EXTRA"),
          0.65,
          [
            FL_I18N.L("SERIAL_KILLER_BACKGROUND"),
            FL_I18N.L("SERIAL_KILLER_YOU_RE_IN_THE_BACKGROUND"),
            6,
            3,
            FL_I18N.L("SERIAL_KILLER_I_GOT_HIRED_AS_AN"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TOO_ACCURATE"), FL_I18N.L("SERIAL_KILLER_THE_DIRECTOR_ASKED_WHY_YOU"), 10, 0.08],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
          FL_I18N.L("SERIAL_KILLER_YOU_LL_WATCH_IT_WHEN"),
          2,
          0,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_MOVIE_ABOUT"),
        ]),
      ],
    }),
    () => ({
      ico: o("detective"),
      t: FL_I18N.L("SERIAL_KILLER_WRONG_MAN"),
      d: FL_I18N.L("SERIAL_KILLER_THE_POLICE_ARRESTED_AN_INNOCENT"),
      c: [
        jo(FL_I18N.L("SERIAL_KILLER_LET_HIM_TAKE_THE_FALL"), 1, [
          FL_I18N.L("SERIAL_KILLER_OFF_THE_HOOK"),
          FL_I18N.L("SERIAL_KILLER_THE_CASE_IS_CLOSED_THE"),
          -4,
          -18,
          FL_I18N.L("SERIAL_KILLER_AN_INNOCENT_MAN_WAS_ARRESTED"),
        ]),
        jo(
          FL_I18N.L("SERIAL_KILLER_SEND_PROOF_IT_WASN_T"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_FREED"),
            FL_I18N.L("SERIAL_KILLER_HE_WAS_RELEASED_AND_THE"),
            12,
            14,
            FL_I18N.L("SERIAL_KILLER_I_SENT_THE_POLICE_PROOF"),
          ],
          [FL_I18N.L("SERIAL_KILLER_FINGERPRINT"), FL_I18N.L("SERIAL_KILLER_THERE_WAS_A_PARTIAL_FINGERPRINT"), 18, 0.2],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_KILL_AGAIN_WHILE_HE_S"),
          0.5,
          [
            FL_I18N.L("SERIAL_KILLER_PROOF"),
            FL_I18N.L("SERIAL_KILLER_HE_WAS_RELEASED_THE_NEXT"),
            14,
            18,
            FL_I18N.L("SERIAL_KILLER_I_KILLED_AGAIN_WHILE_AN"),
          ],
          [FL_I18N.L("COUNTERFEIT_SLOPPY"), FL_I18N.L("SERIAL_KILLER_YOU_RUSHED_IT_AND_LEFT"), 20, 0.25],
        ),
      ],
    }),
    () => ({
      ico: a("1f56f-fe0f"),
      t: FL_I18N.L("SERIAL_KILLER_VIGIL"),
      d: FL_I18N.L("SERIAL_KILLER_THE_TOWN_IS_HOLDING_A", { BO: Bo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_ATTEND_THE_VIGIL"),
          0.75,
          [
            FL_I18N.L("ARTTHEFT_CANDLE"),
            FL_I18N.L("SERIAL_KILLER_YOU_HELD_A_CANDLE_AND"),
            4,
            2,
            FL_I18N.L("SERIAL_KILLER_I_ATTENDED_A_CANDLELIGHT_VIGIL"),
          ],
          [FL_I18N.L("SERIAL_KILLER_WATCHED"), FL_I18N.L("SERIAL_KILLER_UNDERCOVER_DETECTIVES_WERE_PHOTOGRAPHING_EVERY"), 14, 0.1],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_LEAVE_FLOWERS_ANONYMOUSLY"),
          0.85,
          [
            FL_I18N.L("CRYPTO_RICH_FLOWERS"),
            FL_I18N.L("SERIAL_KILLER_YOUR_FLOWERS_MADE_THE_NEWS"),
            6,
            6,
            FL_I18N.L("SERIAL_KILLER_I_LEFT_FLOWERS_AT_A"),
          ],
          [FL_I18N.L("MAFIA_FLORIST"), FL_I18N.L("SERIAL_KILLER_THE_POLICE_TRACKED_DOWN_THE"), 12, 0.1],
        ),
        jo(FL_I18N.L("KID_EVENTS_STAY_HOME"), 1, [
          FL_I18N.L("SERIAL_KILLER_STAYED_HOME"),
          FL_I18N.L("SERIAL_KILLER_YOU_WATCHED_IT_ON_THE"),
          0,
          0,
          FL_I18N.L("SERIAL_KILLER_I_WATCHED_A_VIGIL_FOR"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f4d6"),
      t: FL_I18N.L("SERIAL_KILLER_TRUE_CRIME_BOOK"),
      d: FL_I18N.L("SERIAL_KILLER_AN_AUTHOR_PUBLISHED_A_BESTSELLING", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_POST_A_REBUTTAL_ONLINE"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_REBUTTAL"),
            FL_I18N.L("SERIAL_KILLER_YOUR_POST_WENT_VIRAL_FANS"),
            8,
            10,
            FL_I18N.L("SERIAL_KILLER_I_POSTED_A_REBUTTAL_TO"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TOO_ACCURATE"), FL_I18N.L("SERIAL_KILLER_POLICE_NOTICED_YOUR_POST_HAD"), 16, 0.2],
        ),
        No(FL_I18N.L("SERIAL_KILLER_BUY_EVERY_COPY_IN_TOWN"), 800, [
          FL_I18N.L("SERIAL_KILLER_BOUGHT_OUT"),
          FL_I18N.L("SERIAL_KILLER_YOU_BOUGHT_EVERY_COPY_IN"),
          2,
          0,
          FL_I18N.L("SERIAL_KILLER_I_BOUGHT_EVERY_COPY_OF"),
        ]),
        jo(FL_I18N.L("SERIAL_KILLER_READ_IT_FOR_FUN"), 1, [
          FL_I18N.L("SERIAL_KILLER_FICTION"),
          FL_I18N.L("SERIAL_KILLER_IT_WAS_LIKE_READING_ABOUT"),
          0,
          0,
          FL_I18N.L("SERIAL_KILLER_I_READ_A_TRUE_CRIME"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f4bb"),
      t: FL_I18N.L("SERIAL_KILLER_INTERNET_DARE"),
      d: FL_I18N.L("SERIAL_KILLER_AN_ONLINE_FORUM_DARED_THE"),
      c: [
        jo(
          FL_I18N.L("LIFE_AND_TAKE_THE_DARE"),
          0.55,
          [
            FL_I18N.L("SERIAL_KILLER_PROVED_IT"),
            FL_I18N.L("SERIAL_KILLER_YOU_DID_IT_ON_THE"),
            14,
            18,
            FL_I18N.L("SERIAL_KILLER_I_TOOK_AN_ONLINE_DARE"),
          ],
          [FL_I18N.L("SERIAL_KILLER_EXPECTED"), FL_I18N.L("SERIAL_KILLER_THE_POLICE_WERE_WAITING_NEAR"), 20, 0.25],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_POST_FAKE_PROOF"),
          0.7,
          [
            FL_I18N.L("SERIAL_KILLER_BELIEVERS"),
            FL_I18N.L("SERIAL_KILLER_HALF_THE_FORUM_BELIEVES_YOU"),
            4,
            4,
            FL_I18N.L("SERIAL_KILLER_I_POSTED_FAKE_PROOF_ON"),
          ],
          [FL_I18N.L("SERIAL_KILLER_IP_ADDRESS"), FL_I18N.L("SERIAL_KILLER_A_MODERATOR_HANDED_YOUR_IP"), 12, 0.12],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
          FL_I18N.L("SERIAL_KILLER_YOU_DON_T_TAKE_ORDERS"),
          -2,
          0,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_AN_INTERNET_DARE"),
        ]),
      ],
    }),
    () => ({
      ico: o("detective"),
      t: FL_I18N.L("AVATAR_AND_BOUNTY_HUNTER"),
      d: FL_I18N.L("SERIAL_KILLER_A_FAMOUS_BOUNTY_HUNTER_ANNOUNCED"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_SET_A_TRAP_FOR_HIM"),
          0.5,
          [
            FL_I18N.L("SOCIAL_ACCOUNTS_GONE"),
            FL_I18N.L("SERIAL_KILLER_THE_BOUNTY_HUNTER_VANISHED_THE"),
            12,
            15,
            FL_I18N.L("SERIAL_KILLER_I_DEALT_WITH_A_BOUNTY"),
          ],
          [FL_I18N.L("SERIAL_KILLER_AMBUSHED"), FL_I18N.L("SERIAL_KILLER_HE_WAS_READY_FOR_YOU"), 15, 0.3],
        ),
        No(FL_I18N.L("SERIAL_KILLER_SKIP_TOWN_FOR_A_WHILE"), 3e3, [
          FL_I18N.L("CRIME_AND_LAYING_LOW"),
          FL_I18N.L("SERIAL_KILLER_YOU_SPENT_THE_YEAR_IN"),
          0,
          -12,
          FL_I18N.L("SERIAL_KILLER_I_SKIPPED_TOWN_TO_AVOID"),
        ]),
        jo(
          FL_I18N.L("CHURCH_IGNORE_HIM"),
          0.8,
          [FL_I18N.L("ACCOUNT_MARKET_NOTHING"), FL_I18N.L("SERIAL_KILLER_HE_WENT_AFTER_THE_WRONG"), 2, 0, FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_BOUNTY_HUNTER")],
          [FL_I18N.L("SERIAL_KILLER_FOUND_YOU"), FL_I18N.L("SERIAL_KILLER_HE_FOUND_YOUR_HOUSE"), 14, 0.2],
        ),
      ],
    }),
    () => ({
      ico: a("1f4de"),
      t: FL_I18N.L("SERIAL_KILLER_TIP_LINE"),
      d: FL_I18N.L("SERIAL_KILLER_THE_POLICE_SET_UP_A"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_FLOOD_IT_WITH_FAKE_TIPS"),
          0.65,
          [
            FL_I18N.L("SERIAL_KILLER_SWAMPED"),
            FL_I18N.L("SERIAL_KILLER_THE_TIP_LINE_IS_DROWNING"),
            2,
            -10,
            FL_I18N.L("SERIAL_KILLER_I_FLOODED_THE_POLICE_TIP"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TRACED_2"), FL_I18N.L("SERIAL_KILLER_ONE_OF_THE_CALLS_WAS"), 14, 0.12],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_CALL_IN_A_TIP_ABOUT"),
          0.5,
          [
            FL_I18N.L("SERIAL_KILLER_TAUNT"),
            FL_I18N.L("SERIAL_KILLER_YOU_DESCRIBED_YOURSELF_PERFECTLY_THEN"),
            12,
            16,
            FL_I18N.L("SERIAL_KILLER_I_CALLED_THE_POLICE_TIP"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TOO_CLOSE"), FL_I18N.L("SERIAL_KILLER_THEY_TRACED_THE_CALL_BEFORE"), 20, 0.3],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_YOU_DIDN_T_CALL"), 0, 2, FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_POLICE_TIP")]),
      ],
    }),
    () => ({
      ico: a("1f48c"),
      t: FL_I18N.L("SERIAL_KILLER_SUPERFAN"),
      d: FL_I18N.L("SERIAL_KILLER_SOMEONE_ONLINE_SAYS_THEY_RE", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_MEET_THEM"),
          0.5,
          [
            FL_I18N.L("SERIAL_KILLER_SUPERFAN"),
            FL_I18N.L("SERIAL_KILLER_THEY_CRIED_WHEN_THEY_REALIZED"),
            8,
            6,
            FL_I18N.L("SERIAL_KILLER_I_MET_MY_BIGGEST_FAN"),
          ],
          [FL_I18N.L("ACTING_UNDERCOVER"), FL_I18N.L("SERIAL_KILLER_THE_SUPERFAN_WAS_AN_UNDERCOVER"), 15, 0.5],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_SEND_THEM_A_SIGNED_NOTE"),
          0.75,
          [
            FL_I18N.L("SERIAL_KILLER_TREASURE"),
            FL_I18N.L("SERIAL_KILLER_THEY_POSTED_YOUR_NOTE_ONLINE"),
            8,
            8,
            FL_I18N.L("SERIAL_KILLER_I_SENT_A_SIGNED_NOTE"),
          ],
          [FL_I18N.L("SERIAL_KILLER_HANDWRITING"), FL_I18N.L("SERIAL_KILLER_POLICE_COMPARED_YOUR_HANDWRITING_TO"), 12, 0.12],
        ),
        jo(FL_I18N.L("SERIAL_KILLER_BLOCK_THEM"), 1, [FL_I18N.L("ACCOUNT_SECURITY_BLOCKED"), FL_I18N.L("SERIAL_KILLER_YOU_BLOCKED_THEM"), 0, 0, FL_I18N.L("SERIAL_KILLER_I_BLOCKED_A_SUPERFAN")]),
      ],
    }),
    () => ({
      ico: o("pencil"),
      t: FL_I18N.L("SERIAL_KILLER_NEW_SKETCH"),
      d: FL_I18N.L("SERIAL_KILLER_THE_POLICE_RELEASED_A_BRAND"),
      c: [
        jo(FL_I18N.L("MILEV_GENERAL_LAUGH_IT_OFF"), 1, [
          FL_I18N.L("SERIAL_KILLER_SAFE"),
          FL_I18N.L("SERIAL_KILLER_YOU_RE_IN_THE_CLEAR"),
          0,
          -6,
          FL_I18N.L("SERIAL_KILLER_THE_POLICE_RELEASED_A_SKETCH_2"),
        ]),
        jo(
          FL_I18N.L("SERIAL_KILLER_MAIL_THEM_A_CORRECTION"),
          0.5,
          [
            FL_I18N.L("SERIAL_KILLER_MOCKED"),
            FL_I18N.L("SERIAL_KILLER_THE_POLICE_CHIEF_READ_YOUR"),
            12,
            14,
            FL_I18N.L("SERIAL_KILLER_I_MAILED_THE_POLICE_A"),
          ],
          ["Self-portrait", FL_I18N.L("SERIAL_KILLER_YOUR_CORRECTION_WAS_A_LITTLE"), 20, 0.2],
        ),
        jo(FL_I18N.L("SERIAL_KILLER_CHANGE_YOUR_LOOK_ANYWAY"), 1, [
          FL_I18N.L("SALON_SURGERY_NEW_LOOK"),
          FL_I18N.L("SERIAL_KILLER_BETTER_SAFE_THAN_SORRY"),
          0,
          -4,
          FL_I18N.L("SERIAL_KILLER_I_CHANGED_MY_LOOK_JUST"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f5f3-fe0f"),
      t: FL_I18N.L("SERIAL_KILLER_ELECTION"),
      d: FL_I18N.L("SERIAL_KILLER_A_LOCAL_POLITICIAN_IS_PROMISING"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_SEND_THEM_A_THREATENING_LETTER"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_HEADLINES"),
            FL_I18N.L("SERIAL_KILLER_YOUR_LETTER_MADE_NATIONAL_NEWS"),
            10,
            12,
            FL_I18N.L("SERIAL_KILLER_I_SENT_A_THREATENING_LETTER"),
          ],
          [FL_I18N.L("SERIAL_KILLER_SECRET_SERVICE"), FL_I18N.L("SERIAL_KILLER_FEDERAL_AGENTS_ARE_NOW_INVOLVED"), 18, 0.2],
        ),
        No(FL_I18N.L("SERIAL_KILLER_DONATE_TO_THEIR_OPPONENT"), 1e3, [
          FL_I18N.L("SERIAL_KILLER_UPSET"),
          FL_I18N.L("SERIAL_KILLER_THEIR_OPPONENT_WON_THE_INVESTIGATION"),
          2,
          -10,
          FL_I18N.L("SERIAL_KILLER_I_DONATED_TO_THE_OPPONENT"),
        ]),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
          FL_I18N.L("SERIAL_KILLER_POLITICIANS_ALWAYS_PROMISE_THINGS"),
          0,
          2,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_POLITICIAN_S"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f415"),
      t: FL_I18N.L("LIFE1900_STRAY_DOG"),
      d: FL_I18N.L("SERIAL_KILLER_S_DOG_KEEPS_SHOWING_UP", { BO: Bo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_ADOPT_IT"),
          0.8,
          [
            FL_I18N.L("SERIAL_KILLER_NEW_BEST_FRIEND"),
            FL_I18N.L("SERIAL_KILLER_THE_DOG_SLEEPS_AT_THE"),
            0,
            2,
            FL_I18N.L("SERIAL_KILLER_I_ADOPTED_MY_VICTIM_S"),
          ],
          [FL_I18N.L("SERIAL_KILLER_MICROCHIP"), FL_I18N.L("SERIAL_KILLER_A_VET_SCANNED_ITS_MICROCHIP"), 15, 0.2],
        ),
        jo(
          FL_I18N.L("MILEV_GENERAL_TAKE_IT_TO_A_SHELTER"),
          0.9,
          [FL_I18N.L("SERIAL_KILLER_SHELTER"), FL_I18N.L("SERIAL_KILLER_YOU_DROPPED_IT_OFF_ANONYMOUSLY"), 0, 0, FL_I18N.L("SERIAL_KILLER_I_TOOK_A_STRAY_DOG")],
          [FL_I18N.L("SERIAL_KILLER_CAMERAS"), FL_I18N.L("SERIAL_KILLER_THE_SHELTER_S_CAMERA_GOT"), 10, 0.08],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [FL_I18N.L("SOCIAL_ACCOUNTS_GONE"), FL_I18N.L("SERIAL_KILLER_EVENTUALLY_IT_STOPPED_COMING_BACK"), 0, 3, FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_STRAY_DOG")]),
      ],
    }),
    () => ({
      ico: a("1f4bc"),
      t: FL_I18N.L("COWORKER_EVENTS_OFFICE_GOSSIP"),
      d: FL_I18N.L("SERIAL_KILLER_YOUR_COWORKERS_WON_T_STOP", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_SHARE_YOUR_THEORIES"),
          0.7,
          [
            FL_I18N.L("SERIAL_KILLER_OFFICE_EXPERT"),
            FL_I18N.L("SERIAL_KILLER_EVERYONE_THINKS_YOU_RE_A"),
            3,
            3,
            FL_I18N.L("SERIAL_KILLER_I_SHARED_MY_THEORIES_ABOUT"),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_SLIP_OF_THE_TONGUE"),
            FL_I18N.L("SERIAL_KILLER_YOU_MENTIONED_A_DETAIL_THAT"),
            14,
            0.15,
          ],
        ),
        jo(FL_I18N.L("MILEV_DELTA_CHANGE_THE_SUBJECT"), 1, [
          FL_I18N.L("SERIAL_KILLER_SMALL_TALK"),
          FL_I18N.L("SERIAL_KILLER_YOU_TALKED_ABOUT_THE_WEATHER"),
          0,
          -2,
          FL_I18N.L("SERIAL_KILLER_I_CHANGED_THE_SUBJECT_WHEN"),
        ]),
        jo(
          FL_I18N.L("SERIAL_KILLER_REPORT_A_COWORKER_AS_SUSPICIOUS"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_DISTRACTION"),
            FL_I18N.L("SERIAL_KILLER_THE_POLICE_QUESTIONED_YOUR_COWORKER"),
            2,
            -12,
            FL_I18N.L("SERIAL_KILLER_I_REPORTED_A_COWORKER_TO"),
          ],
          [
            FL_I18N.L("WAR_AND_BACKFIRED"),
            FL_I18N.L("SERIAL_KILLER_YOUR_COWORKER_HAD_AN_ALIBI"),
            14,
            0.12,
          ],
        ),
      ],
    }),
    () => ({
      ico: a("1f4fa"),
      t: FL_I18N.L("SERIAL_KILLER_LATE_NIGHT_JOKE"),
      d: FL_I18N.L("SERIAL_KILLER_A_LATE_NIGHT_TALK_SHOW", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_CALL_THE_SHOW"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_LIVE_TV"),
            FL_I18N.L("SERIAL_KILLER_YOU_GOT_THROUGH_AND_THE"),
            10,
            10,
            FL_I18N.L("SERIAL_KILLER_I_CALLED_A_LATE_NIGHT"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TRACED_2"), FL_I18N.L("SERIAL_KILLER_THE_NETWORK_GAVE_THE_CALL"), 16, 0.15],
        ),
        jo(FL_I18N.L("PARENT_EVENTS_LAUGH_ALONG"), 1, [
          FL_I18N.L("FAMILY_TREE_FUNNY"),
          FL_I18N.L("SERIAL_KILLER_HONESTLY_SOME_OF_THE_JOKES"),
          1,
          0,
          FL_I18N.L("SERIAL_KILLER_I_LAUGHED_AT_A_TALK"),
        ]),
        jo(
          FL_I18N.L("SERIAL_KILLER_SEND_THE_HOST_A_GIFT"),
          0.5,
          [
            FL_I18N.L("SERIAL_KILLER_TERRIFIED"),
            FL_I18N.L("SERIAL_KILLER_THE_HOST_ANNOUNCED_ON_AIR"),
            14,
            16,
            FL_I18N.L("SERIAL_KILLER_I_SENT_A_TALK_SHOW"),
          ],
          [FL_I18N.L("SERIAL_KILLER_RETURN_ADDRESS"), FL_I18N.L("SERIAL_KILLER_THERE_WAS_A_FINGERPRINT_ON"), 20, 0.2],
        ),
      ],
    }),
    () => ({
      ico: a("1f9ea"),
      t: FL_I18N.L("SERIAL_KILLER_CRIME_SHOW"),
      d: FL_I18N.L("SERIAL_KILLER_A_FORENSIC_TV_SHOW_RECONSTRUCTED"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_CORRECT_THEM_ONLINE"),
          0.55,
          [
            FL_I18N.L("SERIAL_KILLER_FACT_CHECK"),
            FL_I18N.L("SERIAL_KILLER_FANS_ARE_CALLING_YOUR_POST"),
            8,
            12,
            FL_I18N.L("SERIAL_KILLER_I_CORRECTED_A_FORENSIC_TV"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TOO_ACCURATE"), FL_I18N.L("SERIAL_KILLER_THE_POLICE_WONDERED_HOW_YOU"), 16, 0.15],
        ),
        jo(FL_I18N.L("SERIAL_KILLER_FEEL_RELIEVED"), 1, [
          FL_I18N.L("SERIAL_KILLER_RELIEVED"),
          FL_I18N.L("SERIAL_KILLER_IF_THAT_S_WHAT_THEY"),
          0,
          -5,
          FL_I18N.L("SERIAL_KILLER_A_CRIME_SHOW_GOT_MY"),
        ]),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_YOU_TURNED_IT_OFF"), 0, 0, FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_CRIME_SHOW")]),
      ],
    }),
    () => ({
      ico: a("1f52a"),
      t: FL_I18N.L("SERIAL_KILLER_CREEK_DISCOVERY"),
      d: FL_I18N.L("SERIAL_KILLER_KIDS_POSTED_A_VIDEO_OF"),
      c: [
        No(
          FL_I18N.L("SERIAL_KILLER_BUY_IT_FROM_THEM"),
          500,
          [
            FL_I18N.L("MARKET_HORSES_BOUGHT"),
            FL_I18N.L("SERIAL_KILLER_YOU_TOLD_THE_KIDS_YOU"),
            0,
            -6,
            FL_I18N.L("SERIAL_KILLER_I_BOUGHT_MY_OLD_WEAPON"),
          ],
          [FL_I18N.L("SERIAL_KILLER_REMEMBERED"), FL_I18N.L("SERIAL_KILLER_ONE_OF_THE_KIDS_PARENTS"), 14, 0.2],
          0.7,
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_COMMENT_THAT_IT_S_A"),
          0.6,
          [
            FL_I18N.L("KID_EVENTS_PRANK"),
            FL_I18N.L("SERIAL_KILLER_EVERYONE_BELIEVED_IT_WAS_FAKE"),
            0,
            -4,
            FL_I18N.L("SERIAL_KILLER_I_CONVINCED_PEOPLE_A_VIDEO"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TURNED_IN"), FL_I18N.L("SERIAL_KILLER_THE_KIDS_TURNED_IT_IN"), 12, 0.12],
        ),
        jo(
          FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
          0.5,
          [FL_I18N.L("MINING_AND_LOST"), FL_I18N.L("SERIAL_KILLER_THE_KIDS_LOST_IT_IN"), 0, 0, FL_I18N.L("SERIAL_KILLER_I_IGNORED_A_VIDEO_OF")],
          [FL_I18N.L("MAFIA_EVIDENCE"), FL_I18N.L("SERIAL_KILLER_THE_POLICE_COLLECTED_IT_FOR"), 14, 0.15],
        ),
      ],
    }),
    () => ({
      ico: a("1f4f8"),
      t: FL_I18N.L("SERIAL_KILLER_OLD_YEARBOOK"),
      d: FL_I18N.L("SERIAL_KILLER_AN_OLD_CLASSMATE_POSTED_YOUR"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_GET_IT_TAKEN_DOWN"),
          0.8,
          [
            FL_I18N.L("BANKING_AND_DELETED"),
            FL_I18N.L("SERIAL_KILLER_YOU_REPORTED_IT_AND_THE"),
            0,
            -2,
            FL_I18N.L("SERIAL_KILLER_I_GOT_AN_OLD_YEARBOOK"),
          ],
          [
            FL_I18N.L("SERIAL_KILLER_SCREENSHOTS"),
            FL_I18N.L("SERIAL_KILLER_PEOPLE_ALREADY_TOOK_SCREENSHOTS_AND"),
            12,
            0.1,
          ],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_MESSAGE_THE_CLASSMATE"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_FRIENDLY"),
            FL_I18N.L("SERIAL_KILLER_YOU_LAUGHED_IT_OFF_WITH"),
            0,
            -2,
            FL_I18N.L("SERIAL_KILLER_I_MESSAGED_AN_OLD_CLASSMATE"),
          ],
          [FL_I18N.L("SERIAL_KILLER_CREEPED_OUT"), FL_I18N.L("SERIAL_KILLER_THEY_SAID_YOU_GAVE_THEM"), 6, 0],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
          FL_I18N.L("SERIAL_KILLER_NOBODY_CARES_ABOUT_OLD_YEARBOOK"),
          0,
          1,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_AN_OLD_YEARBOOK"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f47b"),
      t: FL_I18N.L("SERIAL_KILLER_GHOST_TOUR"),
      d: FL_I18N.L("SERIAL_KILLER_A_LOCAL_GHOST_TOUR_NOW"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_JOIN_THE_TOUR"),
          0.8,
          [
            FL_I18N.L("SERIAL_KILLER_TOURIST"),
            FL_I18N.L("SERIAL_KILLER_THE_GUIDE_GOT_ALMOST_EVERYTHING"),
            3,
            2,
            FL_I18N.L("SERIAL_KILLER_I_JOINED_A_GHOST_TOUR"),
          ],
          [FL_I18N.L("SERIAL_KILLER_RECOGNIZED"), FL_I18N.L("SERIAL_KILLER_SOMEONE_ON_THE_TOUR_KEPT"), 10, 0.08],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_CORRECT_THE_TOUR_GUIDE"),
          0.55,
          [
            FL_I18N.L("BOOTCAMP_EXPERT"),
            FL_I18N.L("SERIAL_KILLER_THE_TOUR_GROUP_WAS_AMAZED"),
            8,
            10,
            FL_I18N.L("SERIAL_KILLER_I_CORRECTED_A_TOUR_GUIDE"),
          ],
          [FL_I18N.L("SERIAL_KILLER_TOO_MUCH"), FL_I18N.L("SERIAL_KILLER_A_RETIRED_COP_ON_THE"), 16, 0.2],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_YOU_AVOIDED_THAT_PART_OF"), 0, 0, FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_GHOST_TOUR")]),
      ],
    }),
    () => ({
      ico: a("1f4ec"),
      t: FL_I18N.L("SERIAL_KILLER_FAN_MAIL"),
      d: FL_I18N.L("SERIAL_KILLER_LETTERS_ADDRESSED_TO_KEEP_SHOWING", { XO: xo() }),
      c: [
        jo(FL_I18N.L("SERIAL_KILLER_READ_THEM_ALL"), 1, [
          FL_I18N.L("SERIAL_KILLER_FAN_MAIL_2"),
          FL_I18N.L("SERIAL_KILLER_HUNDREDS_OF_LETTERS_SOME_OF"),
          3,
          0,
          FL_I18N.L("SERIAL_KILLER_I_READ_MY_FAN_MAIL"),
        ]),
        jo(
          FL_I18N.L("SERIAL_KILLER_WRITE_BACK_TO_ONE"),
          0.6,
          [FL_I18N.L("SERIAL_KILLER_PEN_PAL_3"), FL_I18N.L("SERIAL_KILLER_YOUR_REPLY_WAS_POSTED_ONLINE"), 9, 10, FL_I18N.L("SERIAL_KILLER_I_WROTE_BACK_TO_A")],
          [FL_I18N.L("SERIAL_KILLER_STAKEOUT"), FL_I18N.L("SERIAL_KILLER_THE_POLICE_WERE_WATCHING_THE"), 15, 0.3],
        ),
        jo(FL_I18N.L("SERIAL_KILLER_CLOSE_THE_P_O_BOX"), 1, [
          FL_I18N.L("MONEY_AND_CLOSED"),
          FL_I18N.L("SERIAL_KILLER_BETTER_NOT_TO_LEAVE_A"),
          0,
          -6,
          FL_I18N.L("SERIAL_KILLER_I_CLOSED_MY_P_O"),
        ]),
      ],
    }),
    () => ({
      ico: o("detective"),
      t: FL_I18N.L("MILEV_RANGERS_RETIREMENT"),
      d: FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_WHO_HAS_CHASED"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_SEND_A_RETIREMENT_CARD"),
          0.55,
          [
            FL_I18N.L("SERIAL_KILLER_CARD"),
            FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_HELD_UP_YOUR"),
            10,
            12,
            FL_I18N.L("SERIAL_KILLER_I_SENT_THE_DETECTIVE_CHASING"),
          ],
          [FL_I18N.L("SERIAL_KILLER_LAST_CASE"), FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_USED_THE_CARD"), 18, 0.25],
        ),
        jo(FL_I18N.L("WALMART_ROLE_CELEBRATE"), 1, [
          FL_I18N.L("SERIAL_KILLER_CELEBRATED"),
          FL_I18N.L("SERIAL_KILLER_YOU_OPENED_A_BOTTLE_OF"),
          0,
          -8,
          FL_I18N.L("SERIAL_KILLER_I_CELEBRATED_THE_RETIREMENT_OF"),
        ]),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
          FL_I18N.L("SERIAL_KILLER_A_NEW_DETECTIVE_WILL_TAKE"),
          0,
          0,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_DETECTIVE_S"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f3ab"),
      t: FL_I18N.L("SERIAL_KILLER_TRUE_CRIME_CONVENTION"),
      d: FL_I18N.L("SERIAL_KILLER_A_TRUE_CRIME_CONVENTION_IS", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_ATTEND_IN_DISGUISE"),
          0.75,
          [
            FL_I18N.L("SERIAL_KILLER_INCOGNITO"),
            FL_I18N.L("SERIAL_KILLER_YOU_SAT_IN_THE_FRONT"),
            5,
            3,
            FL_I18N.L("SERIAL_KILLER_I_WENT_TO_A_TRUE"),
          ],
          [FL_I18N.L("SERIAL_KILLER_FACIAL_RECOGNITION"), FL_I18N.L("SERIAL_KILLER_THE_CONVENTION_CENTER_HAD_FACIAL"), 14, 0.2],
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_ASK_THE_PANEL_A_QUESTION"),
          0.55,
          [
            FL_I18N.L("BASKETBALL_MIC_DROP"),
            FL_I18N.L("SERIAL_KILLER_YOU_ASKED_A_QUESTION_ONLY"),
            12,
            16,
            FL_I18N.L("SERIAL_KILLER_I_ASKED_A_PANEL_ABOUT"),
          ],
          [FL_I18N.L("SERIAL_KILLER_DETAINED"), FL_I18N.L("SERIAL_KILLER_SECURITY_HELD_YOU_UNTIL_THE"), 18, 0.35],
        ),
        jo(FL_I18N.L("KID_EVENTS_STAY_HOME"), 1, [
          FL_I18N.L("SERIAL_KILLER_STAYED_HOME"),
          FL_I18N.L("SERIAL_KILLER_YOU_WATCHED_THE_LIVESTREAM"),
          1,
          0,
          FL_I18N.L("SERIAL_KILLER_I_WATCHED_A_TRUE_CRIME"),
        ]),
      ],
    }),
    () => ({
      ico: a("1f9ec"),
      t: FL_I18N.L("SERIAL_KILLER_COLD_CASE_LAB"),
      d: FL_I18N.L("SERIAL_KILLER_A_CRIME_LAB_IS_RETESTING"),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_BREAK_INTO_THE_LAB"),
          0.45,
          [
            FL_I18N.L("SERIAL_KILLER_DESTROYED"),
            FL_I18N.L("SERIAL_KILLER_YOU_DESTROYED_THE_EVIDENCE_THE"),
            4,
            -20,
            FL_I18N.L("SERIAL_KILLER_I_BROKE_INTO_A_CRIME"),
          ],
          [FL_I18N.L("ARTTHEFT_CAUGHT_ON_CAMERA"), FL_I18N.L("SERIAL_KILLER_LAB_SECURITY_CAUGHT_YOU_ON"), 20, 0.4],
        ),
        No(
          FL_I18N.L("SERIAL_KILLER_BRIBE_A_LAB_TECH"),
          5e3,
          [
            FL_I18N.L("SERIAL_KILLER_CONTAMINATED"),
            FL_I18N.L("SERIAL_KILLER_THE_LAB_TECH_ACCIDENTALLY_CONTAMINATED"),
            0,
            -15,
            FL_I18N.L("SERIAL_KILLER_I_BRIBED_A_LAB_TECH"),
          ],
          [FL_I18N.L("COWORKER_EVENTS_SNITCH"), FL_I18N.L("SERIAL_KILLER_THE_LAB_TECH_REPORTED_THE"), 16, 0.3],
          0.6,
        ),
        jo(
          FL_I18N.L("SERIAL_KILLER_WAIT_AND_HOPE"),
          0.7,
          [
            FL_I18N.L("SERIAL_KILLER_INCONCLUSIVE"),
            FL_I18N.L("SERIAL_KILLER_THE_RESULTS_WERE_INCONCLUSIVE"),
            0,
            0,
            FL_I18N.L("SERIAL_KILLER_THE_LAB_RETEST_ON_MY"),
          ],
          [FL_I18N.L("RELATIONSHIPS_AND_MATCH"), FL_I18N.L("SERIAL_KILLER_THE_DNA_MATCHED_SOMEONE_IN"), 18, 0.2],
        ),
      ],
    }),
    () => ({
      ico: a("1f3a4"),
      t: FL_I18N.L("SERIAL_KILLER_FAKE_CONFESSION"),
      d: FL_I18N.L("SERIAL_KILLER_A_RANDOM_ATTENTION_SEEKER_WENT", { XO: xo() }),
      c: [
        jo(
          FL_I18N.L("SERIAL_KILLER_EXPOSE_THEM"),
          0.6,
          [
            FL_I18N.L("SERIAL_KILLER_THE_REAL_ONE"),
            FL_I18N.L("SERIAL_KILLER_YOU_SENT_PROOF_ONLY_THE"),
            12,
            12,
            FL_I18N.L("SERIAL_KILLER_I_EXPOSED_SOMEONE_FALSELY_CLAIMING"),
          ],
          [FL_I18N.L("SERIAL_KILLER_PROOF"), FL_I18N.L("SERIAL_KILLER_THE_PROOF_YOU_SENT_GAVE"), 16, 0.15],
        ),
        jo(FL_I18N.L("SERIAL_KILLER_LET_THEM_TAKE_THE_CREDIT"), 1, [
          FL_I18N.L("SERIAL_KILLER_CREDIT_STOLEN"),
          FL_I18N.L("SERIAL_KILLER_THE_POLICE_WASTED_MONTHS_ON"),
          -6,
          -12,
          FL_I18N.L("SERIAL_KILLER_I_LET_SOMEONE_FALSELY_CLAIM"),
        ]),
        jo(
          FL_I18N.L("SERIAL_KILLER_MOCK_THEM_ONLINE"),
          0.8,
          [FL_I18N.L("SERIAL_KILLER_ROASTED"), FL_I18N.L("SERIAL_KILLER_YOUR_POST_MOCKING_THE_IMPOSTOR"), 4, 4, FL_I18N.L("SERIAL_KILLER_I_MOCKED_AN_IMPOSTOR_ONLINE")],
          [FL_I18N.L("SERIAL_KILLER_TRACED_2"), FL_I18N.L("SERIAL_KILLER_YOUR_ACCOUNT_WAS_TRACED"), 10, 0.08],
        ),
      ],
    }),
    () => ({
      ico: a("1f382"),
      t: FL_I18N.L("LIFE1900_ANNIVERSARY"),
      d: FL_I18N.L("SERIAL_KILLER_THE_ANNIVERSARY_OF_YOUR_FIRST"),
      c: [
        jo(FL_I18N.L("SERIAL_KILLER_CELEBRATE_QUIETLY"), 1, [
          FL_I18N.L("LIFE1900_ANNIVERSARY"),
          FL_I18N.L("SERIAL_KILLER_YOU_LIT_A_SINGLE_CANDLE"),
          1,
          0,
          FL_I18N.L("SERIAL_KILLER_I_QUIETLY_CELEBRATED_THE_ANNIVERSARY"),
        ]),
        jo(
          FL_I18N.L("SERIAL_KILLER_LEAVE_A_CALLING_CARD_AT"),
          0.55,
          [
            FL_I18N.L("SERIAL_KILLER_CALLING_CARD"),
            FL_I18N.L("SERIAL_KILLER_THE_POLICE_FOUND_YOUR_CARD"),
            14,
            16,
            FL_I18N.L("SERIAL_KILLER_I_LEFT_A_CALLING_CARD"),
          ],
          [FL_I18N.L("SERIAL_KILLER_STAKEOUT"), FL_I18N.L("SERIAL_KILLER_DETECTIVES_WERE_WATCHING_THE_SCENE"), 20, 0.3],
        ),
        jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
          FL_I18N.L("SERIAL_KILLER_JUST_ANOTHER_DAY"),
          FL_I18N.L("SERIAL_KILLER_YOU_WENT_TO_WORK_LIKE"),
          0,
          -2,
          FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_ANNIVERSARY_OF"),
        ]),
      ],
    }),
  );
  const Po = () => {
      const t = e();
      return t.unsolved
        ? (null == t.caseSince && (t.caseSince = t.lastKill ?? state.age), state.age - t.caseSince)
        : -1;
    },
    Fo = () => {
      const e = Po();
      return e <= 1 ? "a year" : FL_I18N.L("SERIAL_KILLER_YEARS", { E: e });
    },
    Eo = [
      {
        min: 1,
        f: () => ({
          ico: o("detective"),
          t: FL_I18N.L("SERIAL_KILLER_TASK_FORCE"),
          d: FL_I18N.L("SERIAL_KILLER_THE_POLICE_FORMED_A_SPECIAL", { XO: xo() }),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_STUDY_THE_TASK_FORCE"),
              0.75,
              [
                FL_I18N.L("SERIAL_KILLER_KNOW_YOUR_ENEMY"),
                FL_I18N.L("SERIAL_KILLER_YOU_LEARNED_EVERY_DETECTIVE_S"),
                2,
                -6,
                FL_I18N.L("SERIAL_KILLER_I_STUDIED_THE_TASK_FORCE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_NOTICED"), FL_I18N.L("SERIAL_KILLER_A_DETECTIVE_NOTICED_YOU_HANGING"), 12, 0.1],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_THEM_A_WELCOME_LETTER"),
              0.55,
              [
                FL_I18N.L("ACCOUNT_MARKET_WELCOME_2"),
                FL_I18N.L("SERIAL_KILLER_THE_TASK_FORCE_LEADER_READ"),
                10,
                12,
                FL_I18N.L("SERIAL_KILLER_I_SENT_THE_NEW_TASK"),
              ],
              [FL_I18N.L("SERIAL_KILLER_FINGERPRINT"), FL_I18N.L("SERIAL_KILLER_THEY_PULLED_A_PRINT_OFF"), 16, 0.18],
            ),
            jo(FL_I18N.L("COUNTERFEIT_LAY_LOW"), 1, [
              FL_I18N.L("CRIME_AND_LAYING_LOW"),
              FL_I18N.L("SERIAL_KILLER_YOU_STAYED_OUT_OF_SIGHT"),
              0,
              -4,
              FL_I18N.L("SERIAL_KILLER_I_LAID_LOW_AFTER_A_2"),
            ]),
          ],
        }),
      },
      {
        min: 1,
        f: () => ({
          ico: a("1f4de"),
          t: FL_I18N.L("SERIAL_KILLER_HOTLINE_OVERLOAD"),
          d: FL_I18N.L("SERIAL_KILLER_THE_TIP_LINE_FOR_YOUR"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_ADD_A_FEW_MORE_USELESS"),
              0.7,
              [
                FL_I18N.L("FERTILITY_AND_NOISE"),
                FL_I18N.L("SERIAL_KILLER_YOUR_FAKE_TIPS_DISAPPEARED_IN"),
                1,
                -6,
                FL_I18N.L("SERIAL_KILLER_I_CALLED_IN_FAKE_TIPS"),
              ],
              [FL_I18N.L("SERIAL_KILLER_VOICE_MATCH"), FL_I18N.L("SERIAL_KILLER_AN_ANALYST_FLAGGED_YOUR_VOICE"), 12, 0.1],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_CALL_IN_A_REAL_CLUE"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_TEASING"),
                FL_I18N.L("SERIAL_KILLER_YOU_GAVE_THEM_ONE_TINY"),
                10,
                12,
                FL_I18N.L("SERIAL_KILLER_I_GAVE_THE_HOTLINE_A"),
              ],
              [FL_I18N.L("SERIAL_KILLER_TOO_REAL"), FL_I18N.L("SERIAL_KILLER_THEY_TRACED_THE_CALL"), 18, 0.25],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
              FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
              FL_I18N.L("SERIAL_KILLER_LET_THEM_DROWN_IN_CALLS"),
              0,
              0,
              FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_TIP_LINE"),
            ]),
          ],
        }),
      },
      {
        min: 1,
        f: () => ({
          ico: a("1f4cb"),
          t: FL_I18N.L("SERIAL_KILLER_PROFILE_LEAKED"),
          d: FL_I18N.L("SERIAL_KILLER_THE_FBI_S_SECRET_PROFILE"),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_CHANGE_EVERYTHING_IT_SAYS_ABOUT"), 1, [
              FL_I18N.L("SERIAL_KILLER_NEW_HABITS"),
              FL_I18N.L("SERIAL_KILLER_YOU_CHANGED_YOUR_CAR_YOUR"),
              0,
              -8,
              FL_I18N.L("SERIAL_KILLER_I_CHANGED_MY_HABITS_AFTER"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_POST_A_REVIEW_OF_IT"),
              0.55,
              [
                "3 stars",
                FL_I18N.L("SERIAL_KILLER_YOUR_REVIEW_OF_THE_PROFILE"),
                10,
                12,
                FL_I18N.L("SERIAL_KILLER_I_POSTED_A_REVIEW_OF"),
              ],
              [FL_I18N.L("SERIAL_KILLER_TRACED_2"), FL_I18N.L("SERIAL_KILLER_THE_FBI_TRACED_THE_POST"), 16, 0.2],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_IT_S_JUST_PAPER"), 0, 2, FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_LEAKED_FBI")]),
          ],
        }),
      },
      {
        min: 2,
        f: () => ({
          ico: a("1f4b8"),
          t: FL_I18N.L("SERIAL_KILLER_FUNDING_CUT"),
          d: FL_I18N.L("SERIAL_KILLER_THE_CITY_CUT_FUNDING_FOR"),
          c: [
            jo(FL_I18N.L("WALMART_ROLE_CELEBRATE"), 1, [
              FL_I18N.L("SERIAL_KILLER_CHAMPAGNE"),
              FL_I18N.L("SERIAL_KILLER_FEWER_DETECTIVES_MORE_FREEDOM"),
              0,
              -10,
              FL_I18N.L("SERIAL_KILLER_THE_TASK_FORCE_HUNTING_ME"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_STRIKE_AGAIN_TO_EMBARRASS_THE"),
              0.5,
              [
                FL_I18N.L("FAMILY_EVENTS_EMBARRASSED"),
                FL_I18N.L("SERIAL_KILLER_THE_MAYOR_RESTORED_THE_FUNDING"),
                12,
                16,
                FL_I18N.L("SERIAL_KILLER_I_STRUCK_AGAIN_RIGHT_AFTER"),
              ],
              [FL_I18N.L("COUNTERFEIT_SLOPPY"), FL_I18N.L("SERIAL_KILLER_YOU_RUSHED_IT"), 20, 0.2],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_THE_MAYOR_A_THANK"),
              0.55,
              [
                FL_I18N.L("SERIAL_KILLER_THANK_YOU"),
                FL_I18N.L("SERIAL_KILLER_THE_MAYOR_S_OFFICE_LEAKED"),
                10,
                10,
                FL_I18N.L("SERIAL_KILLER_I_SENT_THE_MAYOR_A"),
              ],
              [FL_I18N.L("SERIAL_KILLER_HANDWRITING"), FL_I18N.L("SERIAL_KILLER_YOUR_HANDWRITING_IS_NOW_IN"), 14, 0.12],
            ),
          ],
        }),
      },
      {
        min: 2,
        f: () => ({
          ico: o("detective"),
          t: FL_I18N.L("SERIAL_KILLER_OBSESSED_DETECTIVE"),
          d: FL_I18N.L("SERIAL_KILLER_THE_LEAD_DETECTIVE_ON_YOUR_2"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_FLOWERS_TO_THEIR_SPOUSE"),
              0.55,
              [
                FL_I18N.L("VAMPIRE_MIND_GAMES"),
                FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_BROKE_DOWN_ON"),
                10,
                12,
                FL_I18N.L("SERIAL_KILLER_I_SENT_FLOWERS_TO_THE"),
              ],
              [FL_I18N.L("CRIME_AND_DELIVERY"), FL_I18N.L("SERIAL_KILLER_THE_FLORIST_REMEMBERED_YOU"), 16, 0.2],
            ),
            jo(FL_I18N.L("SERIAL_KILLER_FEEL_A_LITTLE_SORRY_FOR"), 1, [
              FL_I18N.L("SERIAL_KILLER_PITY"),
              FL_I18N.L("SERIAL_KILLER_FOR_A_SECOND_YOU_ALMOST"),
              0,
              0,
              FL_I18N.L("SERIAL_KILLER_I_FELT_SORRY_FOR_THE"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_STUDY_THEIR_ROUTINE"),
              0.7,
              [
                FL_I18N.L("SERIAL_KILLER_ADVANTAGE"),
                FL_I18N.L("SERIAL_KILLER_YOU_KNOW_WHERE_THEY_EAT"),
                2,
                -4,
                FL_I18N.L("SERIAL_KILLER_I_STUDIED_THE_ROUTINE_OF"),
              ],
              [FL_I18N.L("22B_NIGHTLIFE_SPOTTED"), FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_SPOTTED_YOU_WATCHING"), 14, 0.15],
            ),
          ],
        }),
      },
      {
        min: 2,
        f: () => ({
          ico: a("1f4b0"),
          t: FL_I18N.L("SERIAL_KILLER_BILLBOARD"),
          d: FL_I18N.L("SERIAL_KILLER_S_FAMILY_PUT_UP_A", { BO: Bo() }),
          c: [
            jo(FL_I18N.L("MILEV_GENERAL_TAKE_A_DIFFERENT_ROUTE"), 1, [
              FL_I18N.L("SERIAL_KILLER_DETOUR"),
              FL_I18N.L("SERIAL_KILLER_YOU_AVOID_THAT_HIGHWAY_NOW"),
              0,
              -2,
              FL_I18N.L("SERIAL_KILLER_I_STARTED_AVOIDING_THE_BILLBOARD"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_VANDALIZE_THE_BILLBOARD"),
              0.55,
              [
                FL_I18N.L("SERIAL_KILLER_DEFACED"),
                FL_I18N.L("SERIAL_KILLER_PHOTOS_OF_THE_VANDALIZED_BILLBOARD"),
                8,
                10,
                FL_I18N.L("SERIAL_KILLER_I_VANDALIZED_A_BILLBOARD_ABOUT"),
              ],
              [FL_I18N.L("SERIAL_KILLER_CAMERA"), FL_I18N.L("SERIAL_KILLER_A_TRAFFIC_CAMERA_CAUGHT_YOUR"), 16, 0.2],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_CALL_THE_NUMBER_ON_IT"),
              0.5,
              [
                FL_I18N.L("KID_EVENTS_PRANK"),
                FL_I18N.L("SERIAL_KILLER_YOU_DESCRIBED_THE_KILLER_AS"),
                2,
                -6,
                FL_I18N.L("SERIAL_KILLER_I_CALLED_THE_REWARD_NUMBER"),
              ],
              [FL_I18N.L("SERIAL_KILLER_RECORDED"), FL_I18N.L("SERIAL_KILLER_THE_FAMILY_S_PRIVATE_INVESTIGATOR"), 12, 0.1],
            ),
          ],
        }),
      },
      {
        min: 3,
        f: () => ({
          ico: a("1f9ca"),
          t: FL_I18N.L("SERIAL_KILLER_CASE_GOES_COLD"),
          d: FL_I18N.L("SERIAL_KILLER_AFTER_THE_POLICE_OFFICIALLY_DECLARED", { FO: Fo() }),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_RELAX_FOR_THE_FIRST_TIME"), 1, [
              FL_I18N.L("CRIME_FAMILY_COLD"),
              FL_I18N.L("SERIAL_KILLER_YOU_SLEPT_THROUGH_THE_NIGHT"),
              0,
              -14,
              FL_I18N.L("SERIAL_KILLER_THE_POLICE_DECLARED_MY_CASE"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_REMIND_THEM_YOU_RE_STILL"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_STILL_HERE"),
                FL_I18N.L("SERIAL_KILLER_THE_CASE_WAS_REOPENED_THE"),
                14,
                18,
                FL_I18N.L("SERIAL_KILLER_I_REMINDED_THE_POLICE_I"),
              ],
              [FL_I18N.L("SERIAL_KILLER_CLUE"), FL_I18N.L("SERIAL_KILLER_YOUR_REMINDER_GAVE_THEM_A"), 20, 0.2],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
              FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
              FL_I18N.L("SERIAL_KILLER_COLD_IS_GOOD"),
              -2,
              -6,
              FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_NEWS_THAT"),
            ]),
          ],
        }),
      },
      {
        min: 3,
        f: () => ({
          ico: o("detective"),
          t: FL_I18N.L("SERIAL_KILLER_DETECTIVE_TRANSFERRED"),
          d: FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_WHO_HAS_HUNTED"),
          c: [
            jo(FL_I18N.L("WALMART_ROLE_CELEBRATE"), 1, [
              FL_I18N.L("SOCIAL_ACCOUNTS_GONE"),
              FL_I18N.L("SERIAL_KILLER_THE_NEW_DETECTIVE_DOESN_T"),
              0,
              -10,
              FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_HUNTING_ME_WAS"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_THE_OLD_DETECTIVE_A"),
              0.5,
              [
                FL_I18N.L("RELATIONSHIPS_AND_GOODBYE"),
                FL_I18N.L("SERIAL_KILLER_THE_OLD_DETECTIVE_FRAMED_YOUR"),
                10,
                10,
                FL_I18N.L("SERIAL_KILLER_I_SENT_THE_TRANSFERRED_DETECTIVE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_REASSIGNED"), FL_I18N.L("SERIAL_KILLER_YOUR_GIFT_GOT_THEM_PUT"), 18, 0.15],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_SIZE_UP_THE_NEW_DETECTIVE"),
              0.7,
              [
                FL_I18N.L("SERIAL_KILLER_ROOKIE"),
                FL_I18N.L("SERIAL_KILLER_THE_NEW_DETECTIVE_IS_YOUNG"),
                0,
                -5,
                FL_I18N.L("SERIAL_KILLER_I_SIZED_UP_THE_NEW"),
              ],
              [FL_I18N.L("BOOTCAMP_SHARP"), FL_I18N.L("SERIAL_KILLER_THE_NEW_DETECTIVE_IS_SHARPER"), 10, 0],
            ),
          ],
        }),
      },
      {
        min: 3,
        f: () => ({
          ico: a("1f4fa"),
          t: FL_I18N.L("SERIAL_KILLER_ANNIVERSARY_SPECIAL"),
          d: FL_I18N.L("SERIAL_KILLER_A_NEWS_CHANNEL_AIRED_A", { XO: xo() }),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_WATCH_IT_WITH_POPCORN"), 1, [
              FL_I18N.L("FIGHTER_SHOWTIME"),
              FL_I18N.L("SERIAL_KILLER_THEY_USED_THE_WRONG_PHOTO"),
              2,
              0,
              FL_I18N.L("SERIAL_KILLER_I_WATCHED_AN_ANNIVERSARY_SPECIAL"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_CALL_IN_LIVE"),
              0.5,
              [
                FL_I18N.L("MONEY_AND_LIVE"),
                FL_I18N.L("SERIAL_KILLER_THE_ANCHOR_S_FACE_WENT"),
                12,
                14,
                FL_I18N.L("SERIAL_KILLER_I_CALLED_IN_LIVE_DURING"),
              ],
              [FL_I18N.L("SERIAL_KILLER_TRACED_2"), FL_I18N.L("SERIAL_KILLER_THE_NETWORK_TRACED_THE_CALL"), 18, 0.25],
            ),
            jo(FL_I18N.L("FIRST_DATE_TURN_IT_OFF"), 1, [
              FL_I18N.L("INVEST_OFF"),
              FL_I18N.L("WARD_YOU_WENT_TO_BED_EARLY"),
              0,
              0,
              FL_I18N.L("SERIAL_KILLER_I_TURNED_OFF_THE_ANNIVERSARY"),
            ]),
          ],
        }),
      },
      {
        min: 3,
        f: () => ({
          ico: a("1f4cb"),
          t: FL_I18N.L("SERIAL_KILLER_SUSPECT_LIST_LEAKED"),
          d: FL_I18N.L("SERIAL_KILLER_A_LIST_OF_SUSPECTS_IN"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_GET_AHEAD_OF_IT_PUBLICLY"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_VICTIM_OF_THE_INTERNET"),
                FL_I18N.L("SERIAL_KILLER_YOU_GAVE_AN_INTERVIEW_ABOUT"),
                4,
                -10,
                FL_I18N.L("SERIAL_KILLER_I_GAVE_AN_INTERVIEW_ABOUT"),
              ],
              [FL_I18N.L("SERIAL_KILLER_TOO_REHEARSED"), FL_I18N.L("SERIAL_KILLER_DETECTIVES_SAID_YOUR_INTERVIEW_SOUNDED"), 16, 0.15],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_LAY_VERY_LOW"),
              0.8,
              [
                FL_I18N.L("CRIME_AND_QUIET"),
                FL_I18N.L("SERIAL_KILLER_NOBODY_PAID_ATTENTION_TO_THE"),
                0,
                -2,
                FL_I18N.L("SERIAL_KILLER_I_LAID_LOW_AFTER_MY"),
              ],
              [FL_I18N.L("SERIAL_KILLER_DOXXED"), FL_I18N.L("SERIAL_KILLER_INTERNET_SLEUTHS_POSTED_YOUR_HOME"), 12, 0.05],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_SUE_WHOEVER_LEAKED_IT"),
              0.55,
              [
                FL_I18N.L("SERIAL_KILLER_SETTLED"),
                FL_I18N.L("SERIAL_KILLER_THE_CITY_SETTLED_OUT_OF"),
                2,
                -4,
                FL_I18N.L("SERIAL_KILLER_I_SUED_OVER_A_LEAKED"),
              ],
              [FL_I18N.L("CARS_DISCOVERY"), FL_I18N.L("SERIAL_KILLER_THE_LAWSUIT_FORCED_YOU_TO"), 14, 0.15],
            ),
          ],
        }),
      },
      {
        min: 4,
        f: () => ({
          ico: o("magnifier"),
          t: FL_I18N.L("SERIAL_KILLER_MISSING_PERSONS"),
          d: FL_I18N.L("SERIAL_KILLER_POLICE_ARE_NOW_LINKING_OLD"),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_LET_THEM_THINK_IT_WAS"), 1, [
              FL_I18N.L("MUSICIAN_LEGEND"),
              FL_I18N.L("SERIAL_KILLER_YOUR_BODY_COUNT_KEEPS_GROWING"),
              12,
              8,
              FL_I18N.L("SERIAL_KILLER_POLICE_STARTED_BLAMING_ME_FOR"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_PROOF_THE_EXTRAS_WEREN"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_CORRECTED"),
                FL_I18N.L("SERIAL_KILLER_THE_POLICE_HAD_TO_ADMIT"),
                6,
                8,
                FL_I18N.L("SERIAL_KILLER_I_SENT_THE_POLICE_PROOF_2"),
              ],
              [FL_I18N.L("SERIAL_KILLER_DETAIL"), FL_I18N.L("SERIAL_KILLER_YOUR_PROOF_INCLUDED_A_DETAIL"), 16, 0.2],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
              FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
              FL_I18N.L("SERIAL_KILLER_MORE_SUSPECTS_MEANS_MORE_CONFUSION"),
              2,
              -4,
              FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_MISSING_PERSONS"),
            ]),
          ],
        }),
      },
      {
        min: 4,
        f: () => ({
          ico: a("1f4bb"),
          t: FL_I18N.L("SERIAL_KILLER_INTERNET_SLEUTHS"),
          d: FL_I18N.L("SERIAL_KILLER_A_HUGE_ONLINE_GROUP_OF"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_JOIN_THE_GROUP_UNDERCOVER"),
              0.65,
              [
                FL_I18N.L("SERIAL_KILLER_MOD"),
                FL_I18N.L("SERIAL_KILLER_YOU_BECAME_A_MODERATOR_AND"),
                4,
                -12,
                FL_I18N.L("SERIAL_KILLER_I_JOINED_AN_ONLINE_GROUP"),
              ],
              [FL_I18N.L("SERIAL_KILLER_UNMASKED"), FL_I18N.L("SERIAL_KILLER_ANOTHER_MEMBER_TRACED_YOUR_ACCOUNT"), 16, 0.2],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_POST_A_CRYPTIC_CLUE"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_OBSESSED"),
                FL_I18N.L("SERIAL_KILLER_THE_GROUP_WENT_INTO_A"),
                10,
                12,
                FL_I18N.L("SERIAL_KILLER_I_POSTED_A_CRYPTIC_CLUE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_DECODED"), FL_I18N.L("SERIAL_KILLER_THEY_DECODED_IT_IN_A"), 18, 0.2],
            ),
            jo(
              FL_I18N.L("KID_EVENTS_IGNORE_THEM"),
              0.7,
              [FL_I18N.L("SERIAL_KILLER_GAVE_UP"), FL_I18N.L("SERIAL_KILLER_THE_GROUP_FELL_APART_OVER"), 0, 0, FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_INTERNET_SLEUTHS")],
              [FL_I18N.L("SERIAL_KILLER_CLOSE"), FL_I18N.L("SERIAL_KILLER_THEY_POSTED_A_THEORY_THAT"), 14, 0.08],
            ),
          ],
        }),
      },
      {
        min: 5,
        f: () => ({
          ico: a("1f9ea"),
          t: FL_I18N.L("SERIAL_KILLER_COLD_CASE_UNIT"),
          d: FL_I18N.L("SERIAL_KILLER_AFTER_A_COLD_CASE_UNIT", { FO: Fo() }),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_DESTROY_ANYTHING_LEFT_OVER"), 1, [
              FL_I18N.L("SERIAL_KILLER_CLEAN_SLATE"),
              FL_I18N.L("SERIAL_KILLER_YOU_BURNED_THE_LAST_FEW"),
              0,
              -10,
              FL_I18N.L("SERIAL_KILLER_I_DESTROYED_MY_LAST_SOUVENIRS"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_WATCH_THEM_FROM_A_DISTANCE"),
              0.7,
              [
                FL_I18N.L("SERIAL_KILLER_WATCHING"),
                FL_I18N.L("SERIAL_KILLER_THEY_DON_T_HAVE_ANYTHING"),
                0,
                -3,
                FL_I18N.L("SERIAL_KILLER_I_WATCHED_THE_COLD_CASE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_SEEN"), FL_I18N.L("SERIAL_KILLER_A_COLD_CASE_DETECTIVE_NOTICED"), 12, 0.12],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_LEAVE_THEM_A_SOUVENIR"),
              0.45,
              [
                FL_I18N.L("SERIAL_KILLER_TAUNTED"),
                FL_I18N.L("SERIAL_KILLER_THEY_FOUND_A_SOUVENIR_FROM"),
                14,
                18,
                FL_I18N.L("SERIAL_KILLER_I_LEFT_A_SOUVENIR_FOR"),
              ],
              [FL_I18N.L("MAFIA_EVIDENCE"), FL_I18N.L("SERIAL_KILLER_THE_SOUVENIR_HAD_YOUR_DNA"), 20, 0.3],
            ),
          ],
        }),
      },
      {
        min: 5,
        f: () => ({
          ico: a("1f4e6"),
          t: FL_I18N.L("SERIAL_KILLER_EVIDENCE_LOST"),
          d: FL_I18N.L("SERIAL_KILLER_REPORTERS_FOUND_OUT_THE_POLICE"),
          c: [
            jo(FL_I18N.L("WALMART_ROLE_CELEBRATE"), 1, [
              FL_I18N.L("MINING_AND_LOST"),
              FL_I18N.L("SERIAL_KILLER_WHATEVER_WAS_IN_THAT_BOX"),
              2,
              -12,
              FL_I18N.L("SERIAL_KILLER_THE_POLICE_LOST_A_BOX"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_MAIL_THEM_A_REPLACEMENT_CLUE"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_MOCKED"),
                FL_I18N.L("SERIAL_KILLER_THE_POLICE_CHIEF_RESIGNED_IN"),
                12,
                12,
                FL_I18N.L("SERIAL_KILLER_I_MAILED_THE_POLICE_A_2"),
              ],
              [FL_I18N.L("SERIAL_KILLER_USEFUL"), FL_I18N.L("SERIAL_KILLER_YOUR_CLUE_WAS_MORE_USEFUL"), 16, 0.2],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
              FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
              FL_I18N.L("SERIAL_KILLER_GOOD_NEWS_IS_GOOD_NEWS"),
              0,
              -4,
              FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_LOST_EVIDENCE"),
            ]),
          ],
        }),
      },
      {
        min: 5,
        f: () => ({
          ico: o("detective"),
          t: FL_I18N.L("SERIAL_KILLER_RETIRED_COP"),
          d: FL_I18N.L("SERIAL_KILLER_A_RETIRED_COP_HAS_SPENT"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_FIND_OUT_WHAT_HE_HAS"),
              0.55,
              [
                FL_I18N.L("ACCOUNT_MARKET_NOTHING"),
                FL_I18N.L("SERIAL_KILLER_HIS_BASEMENT_WALL_IS_FULL"),
                0,
                -6,
                FL_I18N.L("SERIAL_KILLER_I_FOUND_OUT_WHAT_THE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_YOUR_PHOTO"), FL_I18N.L("SERIAL_KILLER_YOUR_PHOTO_IS_PINNED_IN"), 16, 0.15],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_PAY_HIM_A_VISIT"),
              0.45,
              [
                FL_I18N.L("SERIAL_KILLER_GONE_QUIET"),
                FL_I18N.L("SERIAL_KILLER_HE_STOPPED_POSTING_ABOUT_THE"),
                8,
                12,
                FL_I18N.L("SERIAL_KILLER_I_PAID_A_VISIT_TO"),
              ],
              [FL_I18N.L("SERIAL_KILLER_RECOGNIZED"), FL_I18N.L("SERIAL_KILLER_HE_RECOGNIZED_YOU_THE_SECOND"), 20, 0.35],
            ),
            jo(
              FL_I18N.L("CHURCH_IGNORE_HIM"),
              0.8,
              [
                FL_I18N.L("SERIAL_KILLER_HARMLESS"),
                FL_I18N.L("SERIAL_KILLER_HE_S_JUST_AN_OLD"),
                0,
                0,
                FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_RETIRED_COP"),
              ],
              [FL_I18N.L("WARD_BREAKTHROUGH"), FL_I18N.L("SERIAL_KILLER_HE_SENT_THE_POLICE_A"), 12, 0.1],
            ),
          ],
        }),
      },
      {
        min: 6,
        f: () => ({
          ico: a("1f9ec"),
          t: FL_I18N.L("SERIAL_KILLER_GENEALOGY_SEARCH"),
          d: FL_I18N.L("SERIAL_KILLER_INVESTIGATORS_UPLOADED_CRIME_SCENE_DNA"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_CONVINCE_YOUR_RELATIVES_TO_DELETE"),
              0.55,
              [
                FL_I18N.L("SERIAL_KILLER_BRANCH_CUT"),
                FL_I18N.L("SERIAL_KILLER_YOUR_COUSINS_DELETED_THEIR_ACCOUNTS"),
                0,
                -12,
                FL_I18N.L("SERIAL_KILLER_I_CONVINCED_MY_RELATIVES_TO"),
              ],
              [FL_I18N.L("SERIAL_KILLER_SUSPICIOUS_COUSIN"), FL_I18N.L("SERIAL_KILLER_A_COUSIN_ASKED_WHY_YOU"), 12, 0.1],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_UPLOAD_FAKE_FAMILY_DNA"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_WRONG_TREE"),
                FL_I18N.L("SERIAL_KILLER_INVESTIGATORS_ARE_NOW_HUNTING_A"),
                4,
                -10,
                FL_I18N.L("SERIAL_KILLER_I_UPLOADED_FAKE_DNA_TO"),
              ],
              [FL_I18N.L("SERIAL_KILLER_TRACED_2"), FL_I18N.L("SERIAL_KILLER_THE_SITE_TRACED_THE_FAKE"), 18, 0.25],
            ),
            jo(
              FL_I18N.L("MILEV_GENERAL_HOPE_FOR_THE_BEST"),
              0.6,
              [FL_I18N.L("ACCOUNT_SECURITY_DEAD_END"), FL_I18N.L("SERIAL_KILLER_THE_SEARCH_HIT_A_DEAD"), 0, 0, FL_I18N.L("SERIAL_KILLER_A_GENEALOGY_SEARCH_FOR_ME")],
              [FL_I18N.L("SERIAL_KILLER_CLOSE_RELATIVE"), FL_I18N.L("SERIAL_KILLER_THEY_FOUND_YOUR_SECOND_COUSIN"), 18, 0.2],
            ),
          ],
        }),
      },
      {
        min: 6,
        f: () => ({
          ico: a("1f4d6"),
          t: FL_I18N.L("SERIAL_KILLER_DETECTIVE_S_BOOK"),
          d: FL_I18N.L("SERIAL_KILLER_THE_LEAD_DETECTIVE_WROTE_A"),
          c: [
            jo(FL_I18N.L("SPIRITS_AND_READ_IT"), 1, [
              FL_I18N.L("SERIAL_KILLER_RESEARCH"),
              FL_I18N.L("SERIAL_KILLER_YOU_NOW_KNOW_EVERY_MISTAKE"),
              2,
              -6,
              FL_I18N.L("SERIAL_KILLER_I_READ_THE_DETECTIVE_S"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_LEAVE_A_REVIEW"),
              0.55,
              [
                FL_I18N.L("MONEY_AND_REVIEW"),
                FL_I18N.L("SERIAL_KILLER_YOUR_ONE_STAR_REVIEW_CALLED"),
                12,
                14,
                FL_I18N.L("SERIAL_KILLER_I_LEFT_A_REVIEW_OF"),
              ],
              [FL_I18N.L("SERIAL_KILLER_TOO_ACCURATE"), FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_HANDED_YOUR_REVIEW"), 16, 0.2],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_GO_TO_THEIR_BOOK_SIGNING"),
              0.5,
              [
                FL_I18N.L("FIGHTER_SIGNED"),
                FL_I18N.L("SERIAL_KILLER_THEY_SIGNED_YOUR_COPY_TO"),
                8,
                6,
                FL_I18N.L("SERIAL_KILLER_I_GOT_THE_DETECTIVE_S"),
              ],
              [FL_I18N.L("SERIAL_KILLER_RECOGNIZED"), FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_STARED_AT_YOU"), 18, 0.25],
            ),
          ],
        }),
      },
      {
        min: 7,
        f: () => ({
          ico: a("1f441-fe0f"),
          t: FL_I18N.L("SERIAL_KILLER_WITNESS_RECANTS"),
          d: FL_I18N.L("SERIAL_KILLER_THE_ONLY_WITNESS_IN_YOUR"),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_BREATHE_EASY"), 1, [
              FL_I18N.L("SERIAL_KILLER_RELIEF"),
              FL_I18N.L("SERIAL_KILLER_THE_CASE_JUST_LOST_ITS"),
              0,
              -12,
              FL_I18N.L("SERIAL_KILLER_THE_ONLY_WITNESS_IN_MY"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_THEM_FLOWERS"),
              0.5,
              [
                FL_I18N.L("WARD_THANKS"),
                FL_I18N.L("SERIAL_KILLER_THE_WITNESS_MOVED_AWAY_THE"),
                4,
                4,
                FL_I18N.L("SERIAL_KILLER_I_SENT_FLOWERS_TO_THE_2"),
              ],
              [FL_I18N.L("SYNDROMES_FRIGHTENED"), FL_I18N.L("SERIAL_KILLER_THE_WITNESS_TOOK_YOUR_FLOWERS"), 16, 0.2],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_ONE_LESS_PROBLEM"), 0, -6, FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_WITNESS_RECANTING")]),
          ],
        }),
      },
      {
        min: 7,
        f: () => ({
          ico: a("1f6cf-fe0f"),
          t: FL_I18N.L("SERIAL_KILLER_DEATHBED_CONFESSION"),
          d: FL_I18N.L("SERIAL_KILLER_A_DYING_MAN_CONFESSED_TO", { XO: xo() }),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_LET_HIM_TAKE_IT_TO"), 1, [
              FL_I18N.L("TIMBER_METALS_CASE_CLOSED"),
              FL_I18N.L("SERIAL_KILLER_THE_POLICE_HAPPILY_CLOSED_THE"),
              -8,
              -20,
              FL_I18N.L("SERIAL_KILLER_A_DYING_MAN_FALSELY_CONFESSED"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_PROVE_HE_WAS_LYING"),
              0.55,
              [
                FL_I18N.L("SERIAL_KILLER_NOT_HIM"),
                FL_I18N.L("SERIAL_KILLER_YOU_PROVED_HE_WAS_LYING"),
                14,
                16,
                FL_I18N.L("SERIAL_KILLER_I_PROVED_THAT_A_MAN"),
              ],
              [FL_I18N.L("SERIAL_KILLER_DETAIL"), FL_I18N.L("SERIAL_KILLER_YOUR_PROOF_HANDED_THE_POLICE"), 18, 0.2],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_VISIT_HIM_IN_THE_HOSPITAL"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_LAST_WORDS"),
                FL_I18N.L("SERIAL_KILLER_HE_LOOKED_AT_YOU_AND"),
                4,
                2,
                FL_I18N.L("SERIAL_KILLER_I_VISITED_THE_DYING_MAN"),
              ],
              [FL_I18N.L("SERIAL_KILLER_TOLD_THE_NURSE"), FL_I18N.L("SERIAL_KILLER_HE_POINTED_AT_YOU_AND"), 18, 0.3],
            ),
          ],
        }),
      },
      {
        min: 8,
        f: () => ({
          ico: a("1f3a5"),
          t: FL_I18N.L("SERIAL_KILLER_DOCUMENTARY_REBOOT"),
          d: FL_I18N.L("SERIAL_KILLER_A_STREAMING_SERVICE_IS_MAKING", { XO: xo() }),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_SUBMIT_AN_ANONYMOUS_INTERVIEW"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_HEADLINER"),
                FL_I18N.L("SERIAL_KILLER_YOUR_ANONYMOUS_VOICE_IS_THE"),
                14,
                14,
                FL_I18N.L("SERIAL_KILLER_I_GAVE_AN_ANONYMOUS_INTERVIEW"),
              ],
              [FL_I18N.L("SERIAL_KILLER_VOICE_ANALYSIS"), FL_I18N.L("SERIAL_KILLER_A_VOICE_ANALYST_ON_THE"), 18, 0.2],
            ),
            jo(FL_I18N.L("SCHOOL_EVENTS_WATCH_IT"), 1, [
              FL_I18N.L("SERIAL_KILLER_BINGE"),
              FL_I18N.L("SERIAL_KILLER_IT_S_GOOD_MOSTLY_WRONG"),
              3,
              0,
              FL_I18N.L("SERIAL_KILLER_I_WATCHED_THE_NEW_DOCUMENTARY"),
            ]),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
              FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
              FL_I18N.L("SERIAL_KILLER_YOU_VE_SEEN_ENOUGH_OF"),
              0,
              0,
              FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_NEW_DOCUMENTARY"),
            ]),
          ],
        }),
      },
      {
        min: 8,
        f: () => ({
          ico: o("detective"),
          t: FL_I18N.L("SERIAL_KILLER_SECOND_GENERATION"),
          d: FL_I18N.L("SERIAL_KILLER_THE_ORIGINAL_DETECTIVE_S_DAUGHTER"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_WATCH_HER_CAREFULLY"),
              0.7,
              [
                FL_I18N.L("SERIAL_KILLER_INEXPERIENCED"),
                FL_I18N.L("SERIAL_KILLER_SHE_S_SMART_BUT_SHE"),
                0,
                -4,
                FL_I18N.L("SERIAL_KILLER_I_STARTED_WATCHING_THE_NEW"),
              ],
              [FL_I18N.L("SERIAL_KILLER_BETTER_THAN_HER_FATHER"), FL_I18N.L("SERIAL_KILLER_SHE_FOUND_SOMETHING_HER_FATHER"), 14, 0.1],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_HER_A_MESSAGE_ABOUT"),
              0.45,
              [
                FL_I18N.L("SERIAL_KILLER_RATTLED"),
                FL_I18N.L("SERIAL_KILLER_SHE_WENT_ON_TV_IN"),
                12,
                14,
                FL_I18N.L("SERIAL_KILLER_I_SENT_THE_DETECTIVE_A"),
              ],
              [FL_I18N.L("SERIAL_KILLER_FUEL"), FL_I18N.L("SERIAL_KILLER_SHE_USED_YOUR_MESSAGE_TO"), 18, 0.25],
            ),
            jo(
              FL_I18N.L("MILEV_RAIDERS_IGNORE_HER"),
              0.7,
              [FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_SHE_S_JUST_ANOTHER_COP"), 0, 0, FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_NEW_DETECTIVE")],
              [FL_I18N.L("SERIAL_KILLER_PERSISTENT"), FL_I18N.L("SERIAL_KILLER_SHE_WON_T_STOP_DIGGING"), 10, 0],
            ),
          ],
        }),
      },
      {
        min: 9,
        f: () => ({
          ico: a("1f697"),
          t: FL_I18N.L("SERIAL_KILLER_OLD_CAR_FOUND"),
          d: FL_I18N.L("SERIAL_KILLER_YOUR_OLD_CAR_TURNED_UP"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_GET_TO_THE_JUNKYARD_FIRST"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_CRUSHED"),
                FL_I18N.L("SERIAL_KILLER_YOU_PAID_THE_JUNKYARD_OWNER"),
                0,
                -12,
                FL_I18N.L("SERIAL_KILLER_I_HAD_MY_OLD_CAR"),
              ],
              [FL_I18N.L("SERIAL_KILLER_CAUGHT_THERE"), FL_I18N.L("SERIAL_KILLER_INVESTIGATORS_WERE_ALREADY_AT_THE"), 20, 0.35],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_REPORT_IT_STOLEN_YEARS_AGO"),
              0.6,
              [
                FL_I18N.L("SERIAL_KILLER_ALIBI"),
                FL_I18N.L("SERIAL_KILLER_YOUR_STOLEN_CAR_REPORT_CONFUSED"),
                0,
                -6,
                FL_I18N.L("SERIAL_KILLER_I_CLAIMED_MY_OLD_CAR"),
              ],
              [FL_I18N.L("SERIAL_KILLER_NO_REPORT"), FL_I18N.L("SERIAL_KILLER_THERE_S_NO_RECORD_OF"), 14, 0.15],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_HOPE_NOTHING_S_LEFT"),
              0.55,
              [FL_I18N.L("22B_NIGHTLIFE_CLEAN"), FL_I18N.L("SERIAL_KILLER_YEARS_OF_RAIN_WASHED_EVERYTHING"), 0, 0, FL_I18N.L("SERIAL_KILLER_MY_OLD_CAR_TURNED_UP")],
              [FL_I18N.L("HAIR_AND_HAIR"), FL_I18N.L("SERIAL_KILLER_THEY_FOUND_A_STRAND_OF"), 18, 0.25],
            ),
          ],
        }),
      },
      {
        min: 10,
        f: () => ({
          ico: a("1f382"),
          t: FL_I18N.L("SERIAL_KILLER_TEN_YEARS"),
          d: FL_I18N.L("SERIAL_KILLER_TEN_YEARS_AFTER_YOUR_FIRST"),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_CELEBRATE_THE_ANNIVERSARY"), 1, [
              FL_I18N.L("SERIAL_KILLER_A_DECADE"),
              FL_I18N.L("SERIAL_KILLER_TEN_YEARS_NOBODY_HAS_CAUGHT"),
              6,
              2,
              FL_I18N.L("SERIAL_KILLER_I_CELEBRATED_TEN_YEARS_OF"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_THE_MEDIA_A_10"),
              0.45,
              [
                FL_I18N.L("BASKETBALL_ICONIC"),
                FL_I18N.L("SERIAL_KILLER_YOUR_LETTER_IS_THE_BIGGEST"),
                18,
                18,
                FL_I18N.L("SERIAL_KILLER_I_SENT_THE_MEDIA_A"),
              ],
              [FL_I18N.L("SERIAL_KILLER_FINAL_CLUE"), FL_I18N.L("SERIAL_KILLER_YOUR_LETTER_GAVE_THEM_THE"), 20, 0.3],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
              FL_I18N.L("SERIAL_KILLER_JUST_ANOTHER_YEAR"),
              FL_I18N.L("SERIAL_KILLER_YOU_WENT_TO_WORK_LIKE"),
              2,
              0,
              FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_TEN_YEAR"),
            ]),
          ],
        }),
      },
      {
        min: 10,
        f: () => ({
          ico: o("detective"),
          t: FL_I18N.L("SERIAL_KILLER_ALL_GROWN_UP"),
          d: FL_I18N.L("SERIAL_KILLER_S_CHILD_GREW_UP_AND", { BO: Bo() }),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_WATCH_THEM_CAREFULLY"),
              0.7,
              [
                FL_I18N.L("SERIAL_KILLER_WATCHED"),
                FL_I18N.L("SERIAL_KILLER_THEY_RE_DRIVEN_BUT_THEY"),
                0,
                -3,
                FL_I18N.L("SERIAL_KILLER_I_STARTED_WATCHING_MY_VICTIM"),
              ],
              [FL_I18N.L("SERIAL_KILLER_DRIVEN"), FL_I18N.L("SERIAL_KILLER_THEY_FOUND_SOMETHING_NEW"), 14, 0.12],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_THEM_AN_ANONYMOUS_APOLOGY"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_SHAKEN"),
                FL_I18N.L("SERIAL_KILLER_THEY_READ_YOUR_APOLOGY_ON"),
                12,
                10,
                FL_I18N.L("SERIAL_KILLER_I_SENT_MY_VICTIM_S"),
              ],
              [FL_I18N.L("SERIAL_KILLER_FINGERPRINT"), FL_I18N.L("SERIAL_KILLER_THERE_WAS_A_PRINT_ON"), 16, 0.2],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
              FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
              FL_I18N.L("SERIAL_KILLER_YOU_DON_T_LOOK_BACK"),
              0,
              0,
              FL_I18N.L("SERIAL_KILLER_I_IGNORED_MY_VICTIM_S"),
            ]),
          ],
        }),
      },
      {
        min: 12,
        f: () => ({
          ico: o("tombstone"),
          t: FL_I18N.L("SERIAL_KILLER_EXHUMATION"),
          d: FL_I18N.L("SERIAL_KILLER_INVESTIGATORS_EXHUMED_S_BODY_FOR", { BO: Bo() }),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_HOPE_TIME_ERASED_EVERYTHING"),
              0.6,
              [
                FL_I18N.L("ACCOUNT_MARKET_NOTHING"),
                FL_I18N.L("SERIAL_KILLER_THE_NEW_TESTS_FOUND_NOTHING"),
                0,
                -4,
                FL_I18N.L("SERIAL_KILLER_AN_EXHUMATION_OF_ONE_OF"),
              ],
              [FL_I18N.L("SERIAL_KILLER_FIBER"), FL_I18N.L("SERIAL_KILLER_THEY_FOUND_A_FIBER_FROM"), 18, 0.2],
            ),
            jo(FL_I18N.L("SERIAL_KILLER_GET_RID_OF_ANYTHING_THAT"), 1, [
              FL_I18N.L("SERIAL_KILLER_PURGED"),
              FL_I18N.L("SERIAL_KILLER_YOU_BURNED_YOUR_OLD_CLOTHES"),
              0,
              -8,
              FL_I18N.L("SERIAL_KILLER_I_DESTROYED_ANYTHING_THAT_COULD"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_WATCH_FROM_THE_CEMETERY"),
              0.55,
              [
                FL_I18N.L("SERIAL_KILLER_WATCHING"),
                FL_I18N.L("SERIAL_KILLER_NOBODY_NOTICED_ONE_MORE_MOURNER"),
                2,
                2,
                FL_I18N.L("SERIAL_KILLER_I_WATCHED_THE_EXHUMATION_OF"),
              ],
              [FL_I18N.L("SERIAL_KILLER_PHOTOGRAPHED"), FL_I18N.L("SERIAL_KILLER_A_DETECTIVE_PHOTOGRAPHED_EVERYONE_AT"), 14, 0.15],
            ),
          ],
        }),
      },
      {
        min: 12,
        f: () => ({
          ico: o("skull"),
          t: FL_I18N.L("SERIAL_KILLER_NEW_GENERATION"),
          d: FL_I18N.L("SERIAL_KILLER_A_NEW_GENERATION_OF_TEENAGERS", { XO: xo() }),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_ENJOY_THE_ATTENTION"), 1, [
              FL_I18N.L("SERIAL_KILLER_ICON"),
              FL_I18N.L("SERIAL_KILLER_YOU_RE_A_LEGEND_TO"),
              10,
              4,
              FL_I18N.L("SERIAL_KILLER_A_NEW_GENERATION_BECAME_OBSESSED"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_POST_ANONYMOUS_ADVICE_ONLINE"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_GURU"),
                FL_I18N.L("SERIAL_KILLER_YOUR_POSTS_GOT_MILLIONS_OF"),
                14,
                16,
                FL_I18N.L("SERIAL_KILLER_I_POSTED_ANONYMOUS_MESSAGES_FOR"),
              ],
              ["FBI", FL_I18N.L("SERIAL_KILLER_THE_FBI_TRACKED_THE_POSTS"), 20, 0.25],
            ),
            jo(FL_I18N.L("KID_EVENTS_IGNORE_THEM"), 1, [FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_KIDS_THESE_DAYS"), 0, 0, FL_I18N.L("SERIAL_KILLER_I_IGNORED_MY_YOUNG_FANS")]),
          ],
        }),
      },
      {
        min: 15,
        f: () => ({
          ico: a("1f47b"),
          t: FL_I18N.L("SERIAL_KILLER_URBAN_LEGEND"),
          d: FL_I18N.L("SERIAL_KILLER_YOU_VE_BECOME_AN_URBAN", { XO: xo() }),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_LIVE_UP_TO_THE_LEGEND"),
              0.5,
              [FL_I18N.L("MUSICIAN_LEGEND"), FL_I18N.L("SERIAL_KILLER_THE_STORIES_GOT_EVEN_SCARIER"), 14, 14, FL_I18N.L("SERIAL_KILLER_I_LIVED_UP_TO_MY")],
              [FL_I18N.L("SERIAL_KILLER_TOO_REAL"), FL_I18N.L("SERIAL_KILLER_SOMEONE_MATCHED_THE_LEGEND_TO"), 18, 0.2],
            ),
            jo(FL_I18N.L("SERIAL_KILLER_ENJOY_BEING_A_MYTH"), 1, [
              FL_I18N.L("MUSICIAN_MYTH"),
              FL_I18N.L("SERIAL_KILLER_HALF_THE_TOWN_DOESN_T"),
              4,
              -10,
              FL_I18N.L("SERIAL_KILLER_I_BECAME_AN_URBAN_LEGEND"),
            ]),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [FL_I18N.L("ACCOUNT_SECURITY_IGNORED"), FL_I18N.L("SERIAL_KILLER_JUST_STORIES"), 0, -4, FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_URBAN_LEGEND")]),
          ],
        }),
      },
      {
        min: 15,
        f: () => ({
          ico: a("1f48c"),
          t: FL_I18N.L("SERIAL_KILLER_DYING_DETECTIVE"),
          d: FL_I18N.L("SERIAL_KILLER_THE_ORIGINAL_DETECTIVE_ON_YOUR"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_SEND_THEM_AN_ANONYMOUS_CONFESSION"),
              0.5,
              [
                FL_I18N.L("SERIAL_KILLER_PEACE"),
                FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_DIED_WITH_YOUR"),
                16,
                14,
                FL_I18N.L("SERIAL_KILLER_I_SENT_THE_DYING_DETECTIVE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_SHARED"), FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_GAVE_YOUR_LETTER"), 20, 0.25],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_VISIT_THEM_IN_HOSPICE"),
              0.45,
              [
                FL_I18N.L("SERIAL_KILLER_FINAL_MEETING"),
                FL_I18N.L("SERIAL_KILLER_THEY_SQUEEZED_YOUR_HAND_AND"),
                8,
                4,
                FL_I18N.L("SERIAL_KILLER_I_VISITED_THE_DYING_DETECTIVE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_LAST_WORDS"), FL_I18N.L("SERIAL_KILLER_WITH_THEIR_LAST_BREATH_THEY"), 20, 0.4],
            ),
            jo(FL_I18N.L("SERIAL_KILLER_LET_THEM_DIE_WONDERING"), 1, [
              FL_I18N.L("SERIAL_KILLER_UNSOLVED"),
              FL_I18N.L("SERIAL_KILLER_THEY_DIED_NEVER_KNOWING_FOR"),
              2,
              -8,
              FL_I18N.L("SERIAL_KILLER_THE_DETECTIVE_WHO_HUNTED_ME"),
            ]),
          ],
        }),
      },
      {
        min: 20,
        f: () => ({
          ico: a("1f570-fe0f"),
          t: FL_I18N.L("SERIAL_KILLER_TWENTY_YEARS"),
          d: FL_I18N.L("SERIAL_KILLER_TWENTY_YEARS_HAVE_PASSED_SINCE"),
          c: [
            jo(FL_I18N.L("SERIAL_KILLER_FEEL_UNTOUCHABLE"), 1, [
              FL_I18N.L("MENUS_AND_UNTOUCHABLE"),
              FL_I18N.L("SERIAL_KILLER_TWENTY_YEARS_YOU_RE_A"),
              6,
              -10,
              FL_I18N.L("SERIAL_KILLER_TWENTY_YEARS_PASSED_AND_MY"),
            ]),
            jo(
              FL_I18N.L("SERIAL_KILLER_GIVE_THE_WORLD_ONE_LAST"),
              0.45,
              [
                FL_I18N.L("SPIRITS_AND_MYSTERY"),
                FL_I18N.L("SERIAL_KILLER_THE_COUNTRY_IS_OBSESSED_WITH"),
                18,
                18,
                FL_I18N.L("SERIAL_KILLER_I_GAVE_THE_WORLD_ONE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_THE_END"), FL_I18N.L("SERIAL_KILLER_THE_LAST_CLUE_WAS_ONE"), 20, 0.35],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), 1, [
              FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
              FL_I18N.L("SERIAL_KILLER_YOU_RE_OLDER_NOW_QUIETER"),
              0,
              -4,
              FL_I18N.L("SERIAL_KILLER_I_IGNORED_THE_TWENTIETH_ANNIVERSARY"),
            ]),
          ],
        }),
      },
      {
        min: 20,
        f: () => ({
          ico: o("tombstone"),
          t: FL_I18N.L("SERIAL_KILLER_MEMORIAL"),
          d: FL_I18N.L("SERIAL_KILLER_THE_CITY_BUILT_A_MEMORIAL"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_VISIT_THE_MEMORIAL"),
              0.7,
              [
                FL_I18N.L("SERIAL_KILLER_NAMES"),
                FL_I18N.L("SERIAL_KILLER_YOU_READ_EVERY_NAME_YOU"),
                2,
                0,
                FL_I18N.L("SERIAL_KILLER_I_VISITED_THE_MEMORIAL_FOR"),
              ],
              [FL_I18N.L("SERIAL_KILLER_WATCHED"), FL_I18N.L("SERIAL_KILLER_UNDERCOVER_OFFICERS_WERE_WATCHING_THE"), 14, 0.15],
            ),
            jo(
              FL_I18N.L("SERIAL_KILLER_LEAVE_SOMETHING_AT_THE_MEMORIAL"),
              0.5,
              [
                FL_I18N.L("MAIL_SCAMS_MESSAGE"),
                FL_I18N.L("SERIAL_KILLER_THE_OBJECT_YOU_LEFT_MADE"),
                14,
                14,
                FL_I18N.L("SERIAL_KILLER_I_LEFT_SOMETHING_AT_THE"),
              ],
              [FL_I18N.L("SERIAL_KILLER_PRINTS"), FL_I18N.L("SERIAL_KILLER_THEY_LIFTED_PRINTS_OFF_IT"), 18, 0.25],
            ),
            jo(FL_I18N.L("SPEND_EVENTS_STAY_AWAY"), 1, [
              FL_I18N.L("SERIAL_KILLER_AWAY"),
              FL_I18N.L("SERIAL_KILLER_YOU_NEVER_WENT"),
              0,
              -2,
              FL_I18N.L("SERIAL_KILLER_I_STAYED_AWAY_FROM_THE_2"),
            ]),
          ],
        }),
      },
      {
        min: 25,
        f: () => ({
          ico: a("1f4f0"),
          t: FL_I18N.L("LIFE_EVENTS_FORGOTTEN"),
          d: FL_I18N.L("SERIAL_KILLER_THE_MEDIA_HAS_MOVED_ON"),
          c: [
            jo(
              FL_I18N.L("SERIAL_KILLER_REMIND_THEM_WHO_YOU_ARE"),
              0.45,
              [
                FL_I18N.L("SERIAL_KILLER_REMEMBERED"),
                FL_I18N.L("SERIAL_KILLER_YOUR_NAME_IS_TRENDING_FOR"),
                20,
                18,
                FL_I18N.L("SERIAL_KILLER_I_REMINDED_THE_WORLD_WHO"),
              ],
              [FL_I18N.L("SERIAL_KILLER_TOO_OLD_FOR_THIS"), FL_I18N.L("SERIAL_KILLER_YOU_MADE_A_MISTAKE_YOU"), 20, 0.3],
            ),
            jo(FL_I18N.L("MILEV_GENERAL_ACCEPT_IT"), 1, [
              FL_I18N.L("LIFE_EVENTS_FORGOTTEN"),
              FL_I18N.L("SERIAL_KILLER_BEING_FORGOTTEN_IS_THE_BEST"),
              -10,
              -20,
              FL_I18N.L("SERIAL_KILLER_I_ACCEPTED_THAT_THE_WORLD"),
            ]),
            jo(FL_I18N.L("SERIAL_KILLER_WRITE_YOUR_MEMOIR_IN_SECRET"), 1, [
              FL_I18N.L("SERIAL_KILLER_MEMOIR"),
              FL_I18N.L("SERIAL_KILLER_YOU_WROTE_EVERYTHING_DOWN_AND"),
              4,
              0,
              FL_I18N.L("SERIAL_KILLER_I_SECRETLY_WROTE_MY_MEMOIR"),
            ]),
          ],
        }),
      },
    ];
  function Do() {
    const t = e(),
      o = Po();
    if (o < 1) return !1;
    const a = (t.coldSeen ||= []),
      n = Eo.filter((e) => e.min <= o),
      r = n.filter((e) => !a.includes(Eo.indexOf(e))),
      i = r.length ? any(r) : null;
    if (!i) return !1;
    a.push(Eo.indexOf(i));
    const s = i.f();
    return (
      w("event"),
      queuePopup(() =>
        y({
          tag: FL_I18N.L("SERIAL_KILLER_COLD_CASE"),
          iconSrc: s.ico,
          title: s.t,
          surprise: !0,
          lead: `${s.d}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          rows: [[FL_I18N.L("SERIAL_KILLER_CASE_OPEN_FOR"), Fo()]],
          choices: s.c,
        }),
      ),
      !0
    );
  }
  function Wo() {
    const t = e(),
      o = Mo.map((e) => e())
        .filter(Boolean)
        .filter((e) => (t.kills > 0 ? !e.pre : e.any)),
      a = (t.evSeen ||= []),
      n = o.filter((e) => !a.includes(e.t)),
      r = any(n.length ? n : o);
    r && (a.push(r.t), a.length > 15 && a.shift()),
      r &&
        (w("event"),
        y({
          iconSrc: r.ico,
          title: r.t,
          surprise: !0,
          lead: `${r.d}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: r.c,
        }));
  }
  Mo.push(
    () => ({
      any: !0,
      pre: !0,
      ico: a("1f4fa"),
      t: FL_I18N.L("SERIAL_KILLER_MORBID_CURIOSITY"),
      d: FL_I18N.L("SERIAL_KILLER_YOU_STAYED_UP_ALL_NIGHT"),
      c: [
        [
          FL_I18N.L("FAMILY_EVENTS_TAKE_NOTES"),
          () => {
            (state.stats.Smarts = clamp(state.stats.Smarts + rint(1, 3))),
              say(FL_I18N.L("SERIAL_KILLER_I_TOOK_NOTES_WHILE_WATCHING")),
              F(FL_I18N.L("SERIAL_KILLER_NOTES"), FL_I18N.L("SERIAL_KILLER_YOU_FILLED_A_WHOLE_NOTEBOOK"));
          },
        ],
        [
          FL_I18N.L("SERIAL_KILLER_FEEL_SICK_AND_TURN_IT"),
          () => {
            (state.stats.Happiness = clamp(state.stats.Happiness - 3)),
              say(FL_I18N.L("SERIAL_KILLER_I_TURNED_OFF_A_SERIAL")),
              F(FL_I18N.L("INVEST_OFF"), FL_I18N.L("SERIAL_KILLER_YOU_TURNED_IT_OFF_HALFWAY"));
          },
        ],
        [
          FL_I18N.L("SERIAL_KILLER_BURN_THE_NOTEBOOK"),
          () => {
            g(-2),
              say(FL_I18N.L("SERIAL_KILLER_I_BURNED_MY_NOTEBOOK_FULL")),
              F(FL_I18N.L("CLIQUES_BURNED"), FL_I18N.L("SERIAL_KILLER_NO_EVIDENCE_NOT_THAT_THERE"));
          },
        ],
      ],
    }),
    () => ({
      any: !0,
      pre: !0,
      ico: a("1f441-fe0f"),
      t: FL_I18N.L("SERIAL_KILLER_STARING"),
      d: FL_I18N.L("SERIAL_KILLER_SOMEONE_AT_THE_GROCERY_STORE"),
      c: [
        [
          FL_I18N.L("SERIAL_KILLER_SMILE_AND_WAVE"),
          () =>
            chance(0.6)
              ? (say(FL_I18N.L("SERIAL_KILLER_I_SMILED_AT_A_STRANGER")),
                F(FL_I18N.L("WAR_AND_AWKWARD"), FL_I18N.L("SERIAL_KILLER_THEY_SMILED_BACK_A_LITTLE")))
              : (g(2),
                say(FL_I18N.L("SERIAL_KILLER_A_STRANGER_COMPLAINED_TO_THE")),
                F(FL_I18N.L("WARD_COMPLAINT"), FL_I18N.L("SERIAL_KILLER_THEY_TOLD_THE_STORE_MANAGER"))),
        ],
        [
          FL_I18N.L("SERIAL_KILLER_LOOK_AWAY_FAST"),
          () => {
            say(FL_I18N.L("SERIAL_KILLER_I_LOOKED_AWAY_WHEN_A")),
              F(FL_I18N.L("SERIAL_KILLER_LOOKED_AWAY"), FL_I18N.L("SERIAL_KILLER_YOUR_HEART_WAS_POUNDING_THE"));
          },
        ],
        [
          FL_I18N.L("SERIAL_KILLER_KEEP_STARING"),
          () => {
            g(rint(2, 4)),
              say(FL_I18N.L("SERIAL_KILLER_I_KEPT_STARING_AT_A")),
              F(FL_I18N.L("SERIAL_KILLER_UNSETTLING"), FL_I18N.L("SERIAL_KILLER_THEY_ABANDONED_THEIR_CART_AND"));
          },
        ],
      ],
    }),
    () => ({
      any: !0,
      pre: !0,
      ico: a("1f9e0"),
      t: FL_I18N.L("SERIAL_KILLER_SLEEPLESS_NIGHTS"),
      d: FL_I18N.L("SERIAL_KILLER_YOU_HAVEN_T_SLEPT_PROPERLY"),
      c: [
        [
          FL_I18N.L("SERIAL_KILLER_GO_FOR_A_WALK_AT"),
          () => {
            say(FL_I18N.L("SERIAL_KILLER_I_WALKED_THE_EMPTY_STREETS")),
              F(FL_I18N.L("SERIAL_KILLER_NIGHT_WALK"), FL_I18N.L("SERIAL_KILLER_THE_STREETS_ARE_SO_QUIET"));
          },
        ],
        [
          FL_I18N.L("SERIAL_KILLER_TRY_SLEEPING_PILLS"),
          () => {
            (state.stats.Health = clamp(state.stats.Health + 2)),
              say(FL_I18N.L("SERIAL_KILLER_I_TOOK_SLEEPING_PILLS_TO")),
              F(FL_I18N.L("SERIAL_KILLER_OUT_COLD"), FL_I18N.L("SERIAL_KILLER_YOU_SLEPT_FOR_FOURTEEN_HOURS"));
          },
        ],
        [
          FL_I18N.L("SERIAL_KILLER_CALL_A_CRISIS_LINE"),
          () => {
            (state.stats.Happiness = clamp(state.stats.Happiness + 4)),
              say(FL_I18N.L("SERIAL_KILLER_I_CALLED_A_CRISIS_LINE")),
              F(FL_I18N.L("SERIAL_KILLER_TALKED_IT_OUT"), FL_I18N.L("SERIAL_KILLER_YOU_HUNG_UP_FEELING_A"));
          },
        ],
      ],
    }),
  ),
    CRIMES.splice(CRIMES.findIndex((e) => "porch" === e[0]) + 1, 0, [
      "serial",
      "../serial/skull",
      FL_I18N.L("SERIAL_KILLER_SERIAL_KILLER"),
      FL_I18N.L("SERIAL_KILLER_HUNT_KILL_AND_BECOME_INFAMOUS"),
      18,
    ]);
  const Ro = crimeEvent;
  (crimeEvent = function (e) {
    if (e && "serial" === e[0]) {
      if (E()) return;
      return t() ? U() : K();
    }
    return Ro.apply(this, arguments);
  }),
    ageBtnEl.addEventListener("click", () => {
      const t = e();
      if (state.dead || !t || !t.on) return;
      if ((De(), t.cannibalPending && queuePopup(() => We(t.cannibalWhy || "arrest")), state.prison))
        return (
          murderCount(state.prison.crime) && !t.revealed && (t.jailed = !0),
          state.prison.killer && chance(0.65) && queuePopup(wt),
          void xt()
        );
      if (
        (t.jailed &&
          !t.revealed &&
          (function () {
            const t = e();
            !t.revealed &&
              state.art &&
              ((t.revealed = !0),
              (state.art.fameOn = !0),
              (state.art.fame = Math.max(state.art.fame || 0, t.fame, 25)),
              say(FL_I18N.L("SERIAL_KILLER_NOW_THAT_I_M_OUT")),
              queuePopup(() =>
                jCard({
                  tag: FL_I18N.L("SETUP_AND_FAME"),
                  iconSrc: a("1f31f"),
                  title: FL_I18N.L("CRIME_AND_INFAMOUS"),
                  lead: `${FL_I18N.L("SERIAL_KILLER_YOU_RE_OUT_OF_PRISON", { L: t.media ? FL_I18N.L("SERIAL_KILLER_YOU_RE_THE", { MEDIA: t.media }) : "" })}<br><br>${FL_I18N.L("SERIAL_KILLER_TRUE_CRIME_FANS_ARE_FOLLOWING")}`,
                  bars: [[FL_I18N.L("SETUP_AND_FAME"), state.art.fame, "#e8b500"]],
                  ok: () => renderStats(),
                }),
              ));
          })(),
        t.fugitive && chance(Math.min(0.8, 0.45 + (t.fbi ? 0.1 : 0) + 0.05 * (t.evaded || 0))))
      )
        return queuePopup(ho);
      (N = null), (t.notice = i(t.notice - rint(3, 8)));
      const o = wo().filter((e) => !e.rotten && state.age - e.at == 1).length,
        n = wo().filter((e) => state.age - e.at >= 2).length;
      o && say(FL_I18N.L("SERIAL_KILLER_THE_I_HAD_ON_ICE", { VALUE: 1 === o ? "organ" : `${o} organs` })),
        n &&
          (say(FL_I18N.L("SERIAL_KILLER_I_THREW_OUT", { VALUE: 1 === n ? FL_I18N.L("SERIAL_KILLER_A_ROTTEN_ORGAN") : FL_I18N.L("SERIAL_KILLER_ROTTEN_ORGANS", { N: n }) })),
          (t.inv = wo().filter((e) => state.age - e.at < 2))),
        (t.targets = t.targets.filter(
          (e) => !chance(0.06) || (say(FL_I18N.L("SERIAL_KILLER_A_PERSON_I_WAS_STALKING", { L: l(e) })), !1),
        )),
        t.targets.forEach((e) => {
          (e.sus = i((e.sus || 0) - rint(8, 15))), (e.acts = Math.max(0, (e.acts || 0) - 2));
        });
      for (const e of [
        ...state.parents,
        ...(state.family || []),
        ...(state.friends || []),
        ...(state.lovers || []),
      ])
        e.skFear && (e.rel = Math.min(e.rel || 0, 3));
      if (
        ze() &&
        (Ke().some((e) => e.storedAt < state.age) || t.trophies.length) &&
        chance(Math.min(0.6, 0.2 + 0.05 * (ze() - 1) + (t.fbi ? 0.1 : 0)))
      )
        return queuePopup(Xe);
      if (t.body && Oe()) {
        const e = t.body;
        (t.body = null),
          Ke().push({ ...e, storedAt: state.age, country: state.country }),
          say(FL_I18N.L("SERIAL_KILLER_I_NEVER_GOT_RID_OF", { L: l(e) }));
      }
      if (t.body) {
        const e = t.body;
        return (
          (t.body = null),
          t.found++,
          setTimeout(() => w("bodyfound"), 1200),
          g(rint(18, 28)),
          W(rint(5, 9)),
          say(FL_I18N.L("SERIAL_KILLER_SOMEONE_FOUND_S_BODY_BEFORE", { L: l(e) })),
          void queuePopup(() =>
            notice(
              FL_I18N.L("SERIAL_KILLER_BODY_FOUND"),
              FL_I18N.L("SERIAL_KILLER_YOU_NEVER_GOT_RID_OF", { L: l(e) }),
              () => {
                q(), !mods.neverCaught && chance(0.3) && G();
              },
            ),
          )
        );
      }
      t.fbi && (t.notice = Math.max(t.notice, 40));
      const r = Math.min(0.5, (t.notice >= 70 ? 0.35 : t.notice / 260) + (t.fbi ? 0.12 : 0));
      if (t.unsolved > 0 && state.age - (t.detAt ?? -9) >= 2 && chance(r)) return queuePopup(Lo);
      if (t.unsolved > 0 && chance(0.35) && Do()) return;
      !t.famous && t.kills >= O && queuePopup(q);
      const s = t.targets.find((e) => e.knows && chance(0.55));
      if (s) return queuePopup(() => Te(s));
      const d = t.targets.find((e) => !e.knows && (e.sus || 0) >= 50 && chance(0.35));
      if (d) return queuePopup(() => ce(d));
      chance(0.4) && queuePopup(Wo);
    }),
    (window.SERIAL = {
      openSerial: U,
      huntCard: _,
      detectiveCard: Lo,
      yearlyEvent: Wo,
      skArrest: G,
      start: K,
      confront: ce,
      knowsEvent: Te,
      raidCard: Xe,
      sketchCard: it,
      fbiCheck: st,
      cannibalNews: We,
      prionCheck: De,
      inmateTaunt: wt,
      prisonMail: xt,
      coldEvent: Do,
      manhuntCard: ho,
    });
})();
