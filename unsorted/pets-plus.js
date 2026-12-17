/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = window.PET_DIALOGS;
  window.PETPLUS = !0;
  const t = (e) => Math.max(0, Math.min(100, Math.round(e)));
  [
    [FL_I18N.L("MARKET_HORSES_THOROUGHBRED"), "horse1", "abcdefghi"],
    [FL_I18N.L("PETS_PLUS_ARABIAN_HORSE"), "horse2", "abcdefg"],
    [FL_I18N.L("PETS_PLUS_QUARTER_HORSE"), "horse3", "abcdefghi"],
    [FL_I18N.L("MARKET_HORSES_APPALOOSA"), "horse4", "abcdefghi"],
    [FL_I18N.L("PETS_PLUS_CLYDESDALE"), "horse5", "abcdefghi"],
  ].forEach(([e, t, a]) => PETS.push({ n: e, sp: FL_I18N.L("FERTILITY_AND_HORSE"), s: t, v: a, w: "h", life: 28 })),
    PETS.push(
      { n: FL_I18N.L("PETS_PLUS_LLAMA"), sp: FL_I18N.L("PETS_PLUS_LLAMA"), s: "llama1", v: "abcdefg", w: "h", life: 20 },
      { n: FL_I18N.L("PETS_PLUS_ALPACA"), sp: FL_I18N.L("PETS_PLUS_LLAMA"), s: "llama2", v: "abcdefg", w: "h", life: 20 },
    );
  const a = {
      Dog: "dog",
      Cat: "cat",
      "Big Cat": "bigcat",
      Rabbit: "rabbit",
      Hamster: "rodent",
      Gerbil: "rodent",
      "Guinea Pig": "rodent",
      Rat: "rodent",
      Bird: "bird",
      Snake: "reptile",
      Turtle: "reptile",
      Lizard: "reptile",
      Fish: "fish",
      Horse: "horse",
      Zebra: "horse",
      Llama: "llama",
      Primate: "primate",
      Sloth: "exotic",
      Skunk: "exotic",
      Pangolin: "exotic",
      Platypus: "exotic",
    },
    i = (e) => a[e.species] || "exotic",
    s = ["dog", "cat", "bigcat", "rabbit", "rodent", "horse", "llama", "primate", "exotic"],
    r = {
      Macaw: 50,
      Cockatoo: 45,
      Parrot: 40,
      Cockatiel: 18,
      Lovebird: 13,
      Parakeet: 9,
      Canary: 11,
      Finch: 7,
      Hamster: 3,
      Gerbil: 4,
      Rat: 3,
      "Guinea Pig": 6,
      Goldfish: 10,
      "Betta Fish": 4,
      Turtle: 40,
      Chihuahua: 16,
      "Great Dane": 9,
      Mastiff: 9,
      "Bernese Mountain Dog": 8,
      "Saint Bernard": 9,
    },
    n = {
      fish: 0,
      rodent: 1,
      bird: 1,
      rabbit: 1,
      reptile: 2,
      cat: 2,
      exotic: 2,
      dog: 3,
      primate: 3,
      llama: 4,
      horse: 5,
      bigcat: 5,
    },
    o = (e) =>
      /Python|Boa|Komodo/.test(e.breed) || /Wolf|Mastiff|Great Dane|Rottweiler/.test(e.breed)
        ? 4
        : /Chihuahua|Yorkshire|Pomeranian|Maltese|Papillon/.test(e.breed)
          ? 1
          : n[i(e)],
    c = { bigcat: 70, primate: 40, exotic: 15, reptile: 10 },
    l = (e) => (c[i(e)] || 0) + (/Wolf|Komodo|Python|Gorilla|Chimpanzee|Coyote/.test(e.breed) ? 30 : 0),
    m = (e) => ({ Dog: "dog", Cat: "cat", Horse: "horse" })[e.species] || e.breed.toLowerCase(),
    d = {
      dog: FL_I18N.L("PETS_DOG"),
      cat: FL_I18N.L("PETS_CAT"),
      bird: FL_I18N.L("PETS_BIRD"),
      fish: FL_I18N.L("PETS_FISH"),
      rodent: FL_I18N.L("PETS_PLUS_SMALL"),
      rabbit: FL_I18N.L("PETS_PLUS_SMALL"),
      reptile: FL_I18N.L("PETS_PLUS_REPTILE"),
      horse: FL_I18N.L("FERTILITY_AND_HORSE"),
      llama: FL_I18N.L("FERTILITY_AND_HORSE"),
    },
    h = {
      dog: ["a bone", FL_I18N.L("22B_NIGHTLIFE_A_PEANUT_BUTTER_BISCUIT"), FL_I18N.L("PETS_PLUS_A_PIECE_OF_CHICKEN"), FL_I18N.L("PETS_PLUS_A_CHEW_STICK")],
      cat: [FL_I18N.L("22B_NIGHTLIFE_SOME_CATNIP"), FL_I18N.L("PETS_PLUS_A_SPOONFUL_OF_TUNA"), FL_I18N.L("PETS_PLUS_A_SALMON_TREAT"), FL_I18N.L("PETS_PLUS_A_FREEZE_DRIED_CHICKEN_BITE")],
      bird: [FL_I18N.L("22B_NIGHTLIFE_A_MILLET_SPRAY"), FL_I18N.L("22B_NIGHTLIFE_A_SLICE_OF_APPLE"), FL_I18N.L("PETS_PLUS_SOME_SUNFLOWER_SEEDS")],
      fish: [FL_I18N.L("PETS_PLUS_SOME_BLOODWORMS"), FL_I18N.L("PETS_PLUS_A_PINCH_OF_BRINE_SHRIMP")],
      rodent: [FL_I18N.L("PETS_PLUS_A_SLIVER_OF_CARROT"), FL_I18N.L("PETS_PLUS_A_TIMOTHY_HAY_CUBE"), FL_I18N.L("PETS_PLUS_A_FEW_SEEDS")],
      rabbit: [FL_I18N.L("PETS_PLUS_A_CARROT_TOP"), FL_I18N.L("PETS_PLUS_A_SPRIG_OF_PARSLEY"), FL_I18N.L("PETS_PLUS_A_HANDFUL_OF_FRESH_HAY")],
      horse: [FL_I18N.L("PETS_PLUS_AN_APPLE"), "a carrot", FL_I18N.L("PETS_PLUS_A_SUGAR_CUBE")],
      llama: [FL_I18N.L("PETS_PLUS_A_HANDFUL_OF_ALFALFA"), FL_I18N.L("22B_NIGHTLIFE_A_SLICE_OF_APPLE")],
      bigcat: [FL_I18N.L("22B_NIGHTLIFE_A_SLAB_OF_STEAK"), FL_I18N.L("22B_NIGHTLIFE_A_WHOLE_CHICKEN")],
      primate: ["a banana", FL_I18N.L("22B_NIGHTLIFE_SOME_GRAPES")],
      exotic: [FL_I18N.L("PETS_PLUS_A_BOWL_OF_MEALWORMS"), FL_I18N.L("PETS_PLUS_SOME_FRESH_LEAVES")],
      reptile: ["a cricket", FL_I18N.L("22B_NIGHTLIFE_A_FROZEN_MOUSE"), "a strawberry"],
    },
    p = (e) => [FL_I18N.L("PETS_DOG"), FL_I18N.L("PETS_PLUS_LLAMA")].includes(e.species),
    u = (e) => !["fish", "horse", "llama"].includes(i(e)),
    g = [
      FL_I18N.L("PETS_PLUS_AFFECTIONATE"),
      FL_I18N.L("INVEST_AGGRESSIVE"),
      FL_I18N.L("PETS_PLUS_ANXIOUS"),
      FL_I18N.L("PETS_PLUS_ENERGETIC"),
      FL_I18N.L("CEMETERY_LAZY"),
      FL_I18N.L("PETS_PLUS_INTELLIGENT"),
      FL_I18N.L("PETS_PLUS_TERRITORIAL"),
      FL_I18N.L("CRIME_AND_LOYAL"),
      FL_I18N.L("PETS_PLUS_INDEPENDENT"),
      FL_I18N.L("PETS_PLUS_PLAYFUL"),
      FL_I18N.L("PETS_PLUS_TIMID"),
      FL_I18N.L("FAMILY_TREE_MISCHIEVOUS"),
      FL_I18N.L("LIFE_AND_STUBBORN"),
      FL_I18N.L("PETS_PLUS_SOCIABLE"),
      FL_I18N.L("PETS_PLUS_FEARFUL"),
    ],
    y = (e, t) => (e.traits || []).includes(t),
    f = [...s, "bird", "reptile", "fish"],
    b = [
      [
        "leukemia",
        FL_I18N.L("PETS_PLUS_LEUKEMIA"),
        s,
        "cancer",
        3,
        { sym: ["lethargy", "weight", "appetite"], w: 0.6, age: 0.3, cure: 0.3 },
      ],
      [
        "cancer",
        FL_I18N.L("PETS_PLUS_CANCER"),
        [...s, "bird", "reptile"],
        "cancer",
        3,
        { sym: ["lump", "weight", "lethargy"], w: 0.8, age: 0.5, cure: 0.35 },
      ],
      [
        "heartworm",
        FL_I18N.L("PETS_PLUS_HEARTWORM_DISEASE"),
        ["dog", "cat", "bigcat"],
        "parasite",
        3,
        { sym: ["cough", "breathing", "lethargy"], w: 0.8, cure: 0.55, fatal: !0 },
      ],
      [
        "fiv",
        "FIV",
        ["cat", "bigcat"],
        "incurable",
        2,
        { sym: ["weight", "appetite", "sneeze"], w: 0.5, chronic: !0, fatal: !0, slow: !0 },
      ],
      [
        "kidneyfail",
        FL_I18N.L("PETS_PLUS_KIDNEY_FAILURE"),
        [...s, "bird", "reptile"],
        "organ",
        3,
        { sym: ["thirst", "weight", "vomit", "lethargy"], w: 0.7, age: 0.55, cure: 0.2, fatal: !0 },
      ],
      [
        "rabies",
        FL_I18N.L("PETS_PLUS_RABIES"),
        ["dog", "cat", "bigcat", "primate", "exotic", "horse", "llama"],
        "incurable",
        4,
        { sym: ["aggression", "drool", "unsteady"], w: 0.15, fatal: !0, rabies: !0 },
      ],
    ],
    $ = [
      [
        "parvo",
        FL_I18N.L("PETS_PLUS_CANINE_PARVOVIRUS"),
        ["dog"],
        "infection",
        3,
        { sym: ["vomit", "diarrhea", "lethargy"], young: 0.2, contagious: !0, cure: 0.65, fatal: !0 },
      ],
      [
        "distemper",
        FL_I18N.L("PETS_PLUS_CANINE_DISTEMPER"),
        ["dog"],
        "infection",
        3,
        { sym: ["cough", "eyes", "seizure"], contagious: !0, cure: 0.45, fatal: !0 },
      ],
      [
        "kennelcough",
        FL_I18N.L("PETS_PLUS_KENNEL_COUGH"),
        ["dog"],
        "infection",
        1,
        { sym: ["cough"], contagious: !0, recover: 0.5, cure: 0.9, w: 1.5 },
      ],
      [
        "canineflu",
        FL_I18N.L("PETS_PLUS_CANINE_INFLUENZA"),
        ["dog"],
        "infection",
        1,
        { sym: ["cough", "sneeze", "lethargy"], contagious: !0, recover: 0.4, cure: 0.85 },
      ],
      [
        "arthritis",
        FL_I18N.L("HEALTH_AND_ARTHRITIS"),
        ["dog", "cat", "horse", "llama", "rabbit", "primate"],
        "chronic",
        1,
        { sym: ["limp", "stairs"], age: 0.55, w: 1.6 },
      ],
      ["hipdys", FL_I18N.L("PETS_PLUS_HIP_DYSPLASIA"), ["dog"], "chronic", 2, { sym: ["limp", "stairs"], only: (e) => o(e) >= 3 }],
      [
        "elbowdys",
        FL_I18N.L("PETS_PLUS_ELBOW_DYSPLASIA"),
        ["dog"],
        "chronic",
        1,
        { sym: ["limp"], only: (e) => o(e) >= 3, w: 0.6 },
      ],
      [
        "kidneydis",
        FL_I18N.L("PETS_PLUS_KIDNEY_DISEASE"),
        ["dog", "cat", "rabbit", "reptile", "horse", "exotic", "primate"],
        "chronic",
        2,
        { sym: ["thirst", "weight", "lethargy"], age: 0.5, next: "kidneyfail", fatal: !0, w: 1.2 },
      ],
      [
        "liver",
        FL_I18N.L("PETS_PLUS_LIVER_DISEASE"),
        ["dog", "cat", "bird"],
        "organ",
        2,
        { sym: ["vomit", "appetite", "lethargy"], age: 0.4, cure: 0.45, fatal: !0 },
      ],
      [
        "heartdis",
        FL_I18N.L("PETS_PLUS_HEART_DISEASE"),
        ["dog", "cat", "primate", "exotic"],
        "chronic",
        2,
        { sym: ["cough", "breathing"], age: 0.55, next: "chf", fatal: !0 },
      ],
      [
        "chf",
        FL_I18N.L("PETS_PLUS_CONGESTIVE_HEART_FAILURE"),
        ["dog", "cat", "primate"],
        "organ",
        3,
        { sym: ["breathing", "cough", "weak"], age: 0.6, cure: 0.2, fatal: !0, w: 0.5 },
      ],
      [
        "diabetes",
        FL_I18N.L("PETS_PLUS_DIABETES_MELLITUS"),
        ["dog", "cat"],
        "chronic",
        2,
        { sym: ["thirst", "weight"], age: 0.35, fatal: !0 },
      ],
      [
        "diabetesHam",
        FL_I18N.L("PETS_PLUS_DIABETES_MELLITUS"),
        ["rodent"],
        "chronic",
        2,
        { sym: ["thirst", "weight"], only: (e) => "Hamster" === e.breed, w: 0.5, fatal: !0 },
      ],
      [
        "earinf",
        FL_I18N.L("HEALTH_AND_EAR_INFECTION"),
        ["dog", "cat"],
        "infection",
        1,
        { sym: ["ears"], recover: 0.3, cure: 0.9, w: 1.4 },
      ],
      [
        "dental",
        FL_I18N.L("PETS_PLUS_DENTAL_DISEASE"),
        ["dog", "cat", "horse", "llama", "primate", "exotic"],
        "condition",
        1,
        { sym: ["breath", "teeth"], age: 0.3, cure: 0.8, w: 1.3 },
      ],
      [
        "mange",
        FL_I18N.L("PETS_PLUS_MANGE"),
        ["dog", "bigcat", "exotic"],
        "parasite",
        1,
        { sym: ["itch"], contagious: !0, cure: 0.85 },
      ],
      [
        "ringworm",
        FL_I18N.L("HEALTH_AND_RINGWORM"),
        ["dog", "cat", "rodent", "rabbit", "horse"],
        "infection",
        1,
        { sym: ["itch"], contagious: !0, zoon: FL_I18N.L("HEALTH_AND_RINGWORM"), recover: 0.3, cure: 0.85 },
      ],
      [
        "fleas",
        FL_I18N.L("PETS_PLUS_FLEA_INFESTATION"),
        ["dog", "cat", "rabbit", "rodent"],
        "parasite",
        1,
        { sym: ["itch"], contagious: !0, recover: 0.2, cure: 0.95, w: 1.8 },
      ],
      [
        "ticks",
        FL_I18N.L("PETS_PLUS_TICK_INFESTATION"),
        ["dog", "cat", "horse"],
        "parasite",
        1,
        { sym: ["itch"], next: "lyme", cure: 0.95 },
      ],
      [
        "lyme",
        FL_I18N.L("PETS_PLUS_LYME_DISEASE"),
        ["dog", "horse"],
        "infection",
        2,
        { sym: ["limp", "lethargy"], cure: 0.75, w: 0.4 },
      ],
      [
        "lepto",
        FL_I18N.L("PETS_PLUS_LEPTOSPIROSIS"),
        ["dog", "rodent", "horse", "exotic"],
        "infection",
        3,
        { sym: ["vomit", "thirst", "lethargy"], cure: 0.6, fatal: !0, zoon: FL_I18N.L("PETS_PLUS_LEPTOSPIROSIS"), w: 0.5 },
      ],
      [
        "pancreatitis",
        FL_I18N.L("PETS_PLUS_PANCREATITIS"),
        ["dog", "cat"],
        "organ",
        2,
        { sym: ["vomit", "appetite"], cure: 0.65, fatal: !0 },
      ],
      [
        "bloat",
        FL_I18N.L("PETS_PLUS_GASTRIC_DILATATION_VOLVULUS_BLOAT"),
        ["dog"],
        "emergency",
        4,
        { sym: ["swelling", "vomit"], only: (e) => o(e) >= 3, cure: 0.55, w: 0.4 },
      ],
      [
        "uti",
        FL_I18N.L("PETS_PLUS_URINARY_TRACT_INFECTION"),
        ["dog", "cat"],
        "infection",
        1,
        { sym: ["urine"], recover: 0.25, cure: 0.9 },
      ],
      [
        "pneumonia",
        FL_I18N.L("HEALTH_AND_PNEUMONIA"),
        [...s, "bird", "reptile"],
        "infection",
        2,
        { sym: ["cough", "breathing", "lethargy"], cure: 0.7, fatal: !0 },
      ],
      [
        "cataracts",
        FL_I18N.L("HEALTH_AND_CATARACTS"),
        ["dog", "cat", "horse"],
        "chronic",
        1,
        { sym: ["eyes"], age: 0.6, cure: 0.6, nonfatal: !0 },
      ],
      ["epilepsy", FL_I18N.L("PETS_PLUS_EPILEPSY"), ["dog", "cat"], "chronic", 2, { sym: ["seizure"], w: 0.5 }],
      [
        "lymphoma",
        FL_I18N.L("PETS_PLUS_LYMPHOMA"),
        ["dog", "cat", "bigcat"],
        "cancer",
        3,
        { sym: ["lump", "lethargy", "weight"], age: 0.4, cure: 0.35 },
      ],
      [
        "bonecancer",
        FL_I18N.L("PETS_PLUS_BONE_CANCER"),
        ["dog"],
        "cancer",
        4,
        { sym: ["limp", "swelling"], age: 0.5, only: (e) => o(e) >= 3, cure: 0.2, w: 0.4 },
      ],
      [
        "skincancer",
        FL_I18N.L("PETS_PLUS_SKIN_CANCER"),
        ["dog", "cat", "horse"],
        "cancer",
        2,
        { sym: ["lump"], age: 0.5, cure: 0.6 },
      ],
      [
        "obesity",
        FL_I18N.L("PETS_PLUS_OBESITY"),
        ["dog", "cat", "rabbit", "rodent", "reptile"],
        "condition",
        1,
        { sym: ["stairs", "lethargy"], recover: 0.25, cure: 0.6, w: 1.2 },
      ],
      [
        "heatstroke",
        FL_I18N.L("PETS_PLUS_HEATSTROKE"),
        ["dog", "rabbit", "rodent"],
        "emergency",
        3,
        { sym: ["breathing", "weak"], cure: 0.7, w: 0.5 },
      ],
      [
        "dehydration",
        FL_I18N.L("HEALTH_AND_DEHYDRATION"),
        f.filter((e) => "fish" !== e),
        "emergency",
        2,
        { sym: ["weak", "lethargy"], cure: 0.9, w: 0.6 },
      ],
      [
        "felv",
        FL_I18N.L("PETS_PLUS_FELINE_LEUKEMIA_VIRUS_FELV"),
        ["cat"],
        "incurable",
        3,
        {
          sym: ["weight", "appetite", "lethargy"],
          contagious: !0,
          chronic: !0,
          next: "leukemia",
          fatal: !0,
          w: 0.6,
        },
      ],
      [
        "fip",
        FL_I18N.L("PETS_PLUS_FELINE_INFECTIOUS_PERITONITIS_FIP"),
        ["cat"],
        "incurable",
        4,
        { sym: ["swelling", "weight", "lethargy"], young: 0.3, fatal: !0, w: 0.35 },
      ],
      [
        "panleuk",
        FL_I18N.L("PETS_PLUS_FELINE_PANLEUKOPENIA"),
        ["cat"],
        "infection",
        3,
        { sym: ["vomit", "diarrhea", "lethargy"], young: 0.2, contagious: !0, cure: 0.5, fatal: !0 },
      ],
      [
        "uri",
        FL_I18N.L("PETS_PLUS_UPPER_RESPIRATORY_INFECTION"),
        ["cat"],
        "infection",
        1,
        { sym: ["sneeze", "eyes"], contagious: !0, recover: 0.4, cure: 0.9, w: 1.5 },
      ],
      ["hyperthyroid", FL_I18N.L("PETS_PLUS_HYPERTHYROIDISM"), ["cat"], "chronic", 2, { sym: ["weight", "thirst"], age: 0.6 }],
      [
        "hcm",
        FL_I18N.L("PETS_PLUS_HYPERTROPHIC_CARDIOMYOPATHY"),
        ["cat", "bigcat"],
        "chronic",
        3,
        { sym: ["breathing", "weak"], fatal: !0, w: 0.5 },
      ],
      [
        "blockage",
        FL_I18N.L("PETS_PLUS_URINARY_OBSTRUCTION"),
        ["cat"],
        "emergency",
        4,
        { sym: ["urine"], male: !0, cure: 0.7, w: 0.5 },
      ],
      ["gingivitis", FL_I18N.L("HEALTH_AND_GINGIVITIS"), ["cat"], "condition", 1, { sym: ["breath"], cure: 0.85, recover: 0.15 }],
      [
        "earmites",
        FL_I18N.L("PETS_PLUS_EAR_MITES"),
        ["cat", "rabbit", "rodent"],
        "parasite",
        1,
        { sym: ["ears"], contagious: !0, cure: 0.95 },
      ],
      [
        "toxo",
        FL_I18N.L("PETS_PLUS_TOXOPLASMOSIS"),
        ["cat"],
        "infection",
        1,
        { sym: ["lethargy"], zoon: FL_I18N.L("PETS_PLUS_TOXOPLASMOSIS"), recover: 0.4, cure: 0.8, w: 0.5 },
      ],
      ["asthma", FL_I18N.L("HEALTH_AND_ASTHMA"), ["cat"], "chronic", 2, { sym: ["cough", "breathing"] }],
      [
        "mammary",
        FL_I18N.L("PETS_PLUS_MAMMARY_CANCER"),
        ["cat", "dog", "rodent"],
        "cancer",
        3,
        { sym: ["lump"], female: !0, age: 0.5, cure: 0.4, w: 0.5 },
      ],
      [
        "gistasis",
        FL_I18N.L("PETS_PLUS_GASTROINTESTINAL_STASIS"),
        ["rabbit", "rodent"],
        "emergency",
        3,
        { sym: ["appetite"], only: (e) => "Rabbit" === e.species || "Guinea Pig" === e.breed, cure: 0.7 },
      ],
      [
        "myxo",
        FL_I18N.L("PETS_PLUS_MYXOMATOSIS"),
        ["rabbit"],
        "incurable",
        4,
        { sym: ["eyes", "swelling"], contagious: !0, fatal: !0, w: 0.4 },
      ],
      [
        "rhd",
        FL_I18N.L("PETS_PLUS_RABBIT_HEMORRHAGIC_DISEASE"),
        ["rabbit"],
        "incurable",
        4,
        { sym: ["lethargy"], contagious: !0, fatal: !0, w: 0.3 },
      ],
      [
        "dentalover",
        FL_I18N.L("PETS_PLUS_DENTAL_OVERGROWTH"),
        ["rabbit", "rodent"],
        "condition",
        2,
        { sym: ["teeth", "appetite"], cure: 0.85, w: 1.3 },
      ],
      [
        "respinf",
        FL_I18N.L("PETS_PLUS_RESPIRATORY_INFECTION"),
        ["rabbit", "rodent", "bird", "reptile", "horse"],
        "infection",
        2,
        { sym: ["sneeze", "breathing"], contagious: !0, cure: 0.75, fatal: !0 },
      ],
      [
        "pasteurella",
        FL_I18N.L("PETS_PLUS_PASTEURELLOSIS"),
        ["rabbit"],
        "infection",
        2,
        { sym: ["sneeze", "eyes"], contagious: !0, cure: 0.55, chronic: !0 },
      ],
      [
        "parasites",
        FL_I18N.L("PETS_PLUS_PARASITE_INFESTATION"),
        ["rabbit", "rodent", "bird", "reptile", "horse", "llama", "primate", "exotic", "bigcat"],
        "parasite",
        1,
        { sym: ["weight", "diarrhea"], cure: 0.9, w: 1.3 },
      ],
      [
        "wettail",
        FL_I18N.L("PETS_PLUS_WET_TAIL"),
        ["rodent"],
        "emergency",
        3,
        { sym: ["diarrhea", "lethargy"], only: (e) => "Hamster" === e.breed, young: 0.5, cure: 0.5 },
      ],
      ["tumors", FL_I18N.L("PETS_PLUS_TUMORS"), ["rodent", "rabbit"], "cancer", 2, { sym: ["lump"], age: 0.4, cure: 0.5, w: 1.2 }],
      [
        "nutrition",
        FL_I18N.L("PETS_PLUS_NUTRITIONAL_DEFICIENCY"),
        ["rodent", "rabbit", "bird", "reptile", "fish", "exotic", "primate"],
        "condition",
        1,
        { sym: ["weak", "weight"], recover: 0.2, cure: 0.9 },
      ],
      [
        "avianpox",
        FL_I18N.L("PETS_PLUS_AVIAN_POX"),
        ["bird"],
        "infection",
        2,
        { sym: ["eyes", "appetite"], contagious: !0, recover: 0.3, cure: 0.5 },
      ],
      [
        "avianflu",
        FL_I18N.L("PETS_PLUS_AVIAN_INFLUENZA"),
        ["bird"],
        "infection",
        4,
        { sym: ["breathing", "lethargy"], contagious: !0, cure: 0.2, fatal: !0, w: 0.2 },
      ],
      [
        "psittacosis",
        FL_I18N.L("PETS_PLUS_PSITTACOSIS"),
        ["bird"],
        "infection",
        2,
        { sym: ["sneeze", "lethargy"], zoon: FL_I18N.L("PETS_PLUS_PSITTACOSIS"), cure: 0.75 },
      ],
      [
        "pbfd",
        FL_I18N.L("PETS_PLUS_PSITTACINE_BEAK_AND_FEATHER_DISEASE"),
        ["bird"],
        "incurable",
        3,
        {
          sym: ["plucking", "weak"],
          only: (e) => /Parrot|Cockatoo|Cockatiel|Lovebird|Parakeet|Macaw/.test(e.breed),
          chronic: !0,
          fatal: !0,
          w: 0.3,
        },
      ],
      [
        "aspergillosis",
        FL_I18N.L("PETS_PLUS_ASPERGILLOSIS"),
        ["bird"],
        "infection",
        3,
        { sym: ["breathing", "quiet"], cure: 0.4, fatal: !0 },
      ],
      [
        "eggbind",
        FL_I18N.L("PETS_PLUS_EGG_BINDING"),
        ["bird", "reptile"],
        "emergency",
        3,
        { sym: ["swelling", "perch"], female: !0, cure: 0.7, w: 0.6 },
      ],
      [
        "plucking",
        FL_I18N.L("PETS_PLUS_FEATHER_PLUCKING"),
        ["bird"],
        "behavior",
        1,
        { sym: ["plucking"], recover: 0.2, cure: 0.5 },
      ],
      [
        "vita",
        FL_I18N.L("PETS_PLUS_VITAMIN_A_DEFICIENCY"),
        ["bird", "reptile"],
        "condition",
        1,
        { sym: ["sneeze", "eyes"], cure: 0.85 },
      ],
      [
        "metal",
        FL_I18N.L("PETS_PLUS_METAL_POISONING"),
        ["bird"],
        "emergency",
        3,
        { sym: ["unsteady", "vomit", "perch"], cure: 0.6, w: 0.4 },
      ],
      ["mbd", FL_I18N.L("PETS_PLUS_METABOLIC_BONE_DISEASE"), ["reptile"], "chronic", 2, { sym: ["weak", "limp"], fatal: !0 }],
      ["mouthrot", FL_I18N.L("PETS_PLUS_MOUTH_ROT"), ["reptile"], "infection", 2, { sym: ["appetite"], cure: 0.8 }],
      [
        "ibd",
        FL_I18N.L("PETS_PLUS_INCLUSION_BODY_DISEASE"),
        ["reptile"],
        "incurable",
        4,
        { sym: ["unsteady"], only: (e) => /Boa|Python/.test(e.breed), fatal: !0, w: 0.3 },
      ],
      [
        "scalerot",
        FL_I18N.L("PETS_PLUS_SCALE_ROT"),
        ["reptile"],
        "infection",
        2,
        { sym: ["itch"], only: (e) => "Turtle" !== e.species, cure: 0.8 },
      ],
      [
        "shellrot",
        FL_I18N.L("PETS_PLUS_SHELL_ROT"),
        ["reptile"],
        "infection",
        2,
        { sym: ["shell"], only: (e) => "Turtle" === e.species, cure: 0.8 },
      ],
      [
        "shedding",
        FL_I18N.L("PETS_PLUS_SHEDDING_PROBLEMS"),
        ["reptile"],
        "condition",
        1,
        { sym: ["shed"], only: (e) => "Turtle" !== e.species, recover: 0.4, cure: 0.9 },
      ],
      [
        "fungal",
        FL_I18N.L("PETS_PLUS_FUNGAL_INFECTION"),
        ["reptile", "primate", "exotic", "bigcat"],
        "infection",
        2,
        { sym: ["itch"], cure: 0.7 },
      ],
      [
        "ich",
        FL_I18N.L("PETS_PLUS_ICH"),
        ["fish"],
        "parasite",
        2,
        { sym: ["fins"], contagious: !0, cure: 0.8, fatal: !0, w: 1.4 },
      ],
      ["finrot", FL_I18N.L("PETS_PLUS_FIN_ROT"), ["fish"], "infection", 1, { sym: ["fins"], recover: 0.2, cure: 0.85 }],
      [
        "swimbladder",
        FL_I18N.L("PETS_PLUS_SWIM_BLADDER_DISORDER"),
        ["fish"],
        "condition",
        1,
        { sym: ["float"], recover: 0.3, cure: 0.7 },
      ],
      ["dropsy", FL_I18N.L("PETS_PLUS_DROPSY"), ["fish"], "organ", 4, { sym: ["swelling"], cure: 0.15, fatal: !0, w: 0.5 }],
      ["fishfungus", FL_I18N.L("PETS_PLUS_FUNGAL_INFECTION"), ["fish"], "infection", 1, { sym: ["fins"], cure: 0.8 }],
      [
        "fishbact",
        FL_I18N.L("PETS_PLUS_BACTERIAL_INFECTION"),
        ["fish"],
        "infection",
        2,
        { sym: ["fins", "lethargy"], cure: 0.7, fatal: !0 },
      ],
      [
        "ammonia",
        FL_I18N.L("PETS_PLUS_AMMONIA_POISONING"),
        ["fish"],
        "emergency",
        3,
        { sym: ["breathing", "lethargy"], cure: 0.7 },
      ],
      ["gill", FL_I18N.L("PETS_PLUS_GILL_DISEASE"), ["fish"], "infection", 2, { sym: ["breathing"], cure: 0.7, fatal: !0 }],
      ["fishpara", FL_I18N.L("PETS_PLUS_PARASITIC_INFESTATION"), ["fish"], "parasite", 1, { sym: ["fins", "weight"], cure: 0.85 }],
      [
        "colic",
        FL_I18N.L("MARKET_HORSES_COLIC"),
        ["horse", "llama"],
        "emergency",
        4,
        { sym: ["appetite", "swelling"], cure: 0.6, w: 0.8 },
      ],
      ["laminitis", FL_I18N.L("PETS_PLUS_LAMINITIS"), ["horse"], "chronic", 3, { sym: ["hoof", "limp"], fatal: !0 }],
      [
        "eqflu",
        FL_I18N.L("PETS_PLUS_EQUINE_INFLUENZA"),
        ["horse"],
        "infection",
        2,
        { sym: ["cough", "lethargy"], contagious: !0, recover: 0.4, cure: 0.85 },
      ],
      [
        "strangles",
        FL_I18N.L("MARKET_HORSES_STRANGLES"),
        ["horse"],
        "infection",
        2,
        { sym: ["swelling", "cough"], contagious: !0, cure: 0.75 },
      ],
      [
        "eia",
        FL_I18N.L("PETS_PLUS_EQUINE_INFECTIOUS_ANEMIA"),
        ["horse"],
        "incurable",
        3,
        { sym: ["weak", "weight"], chronic: !0, fatal: !0, w: 0.3 },
      ],
      [
        "lameness",
        FL_I18N.L("PETS_PLUS_LAMENESS"),
        ["horse", "llama"],
        "condition",
        2,
        { sym: ["limp"], recover: 0.3, cure: 0.7 },
      ],
      ["hoofinf", FL_I18N.L("PETS_PLUS_HOOF_INFECTION"), ["horse"], "infection", 1, { sym: ["hoof"], cure: 0.9 }],
      [
        "ems",
        FL_I18N.L("PETS_PLUS_EQUINE_METABOLIC_SYNDROME"),
        ["horse"],
        "chronic",
        2,
        { sym: ["weight", "hoof"], next: "laminitis" },
      ],
      [
        "cushings",
        FL_I18N.L("PETS_PLUS_EQUINE_CUSHING_S_DISEASE_PPID"),
        ["horse"],
        "chronic",
        2,
        { sym: ["thirst", "weight"], age: 0.6 },
      ],
      [
        "skininf",
        FL_I18N.L("PETS_PLUS_SKIN_INFECTION"),
        ["horse", "llama"],
        "infection",
        1,
        { sym: ["itch"], cure: 0.9, recover: 0.3 },
      ],
      [
        "tb",
        FL_I18N.L("SERIAL_KILLER_TUBERCULOSIS"),
        ["primate", "bigcat", "exotic"],
        "infection",
        3,
        { sym: ["cough", "weight"], zoon: FL_I18N.L("SERIAL_KILLER_TUBERCULOSIS"), cure: 0.45, fatal: !0, w: 0.5 },
      ],
      [
        "malnutrition",
        FL_I18N.L("PETS_PLUS_MALNUTRITION"),
        ["primate", "bigcat", "exotic", "reptile"],
        "condition",
        2,
        { sym: ["weight", "weak"], cure: 0.85 },
      ],
      [
        "herpesb",
        FL_I18N.L("PETS_PLUS_HERPES_B_VIRUS"),
        ["primate"],
        "incurable",
        2,
        { sym: ["lethargy"], only: (e) => "Macaque" === e.breed, chronic: !0, zoon: FL_I18N.L("PETS_PLUS_HERPES_B"), w: 0.5 },
      ],
    ],
    w = {};
  for (const [e, t, a, i, s, r] of [...b.map((e) => [...e.slice(0, 5), { ...e[5], orig: !0 }]), ...$])
    w[e] = {
      id: e,
      name: t,
      groups: a,
      kind: i,
      sev: s,
      ...r,
      fatal: !r.nonfatal && (r.fatal ?? s >= 3),
      cure: r.cure ?? ("incurable" === i ? 0 : 0.7),
    };
  const v = [
      [FL_I18N.L("PETS_PLUS_AVIAN_POX"), ["bird"]],
      [FL_I18N.L("PETS_PLUS_BIRD_FLU"), ["bird"]],
      [FL_I18N.L("PETS_PLUS_CANINE_INFLUENZA"), ["canid"]],
      [FL_I18N.L("PETS_PLUS_CHRONIC_HALITOSIS"), ["mammal"]],
      [FL_I18N.L("HEALTH_AND_DEPRESSION"), ["primate", "mammal"]],
      [FL_I18N.L("PETS_PLUS_FOOT_ROT"), ["ungulate"]],
      [FL_I18N.L("PETS_PLUS_FUNGAL_DISEASE"), ["reptile", "amphibian", "mammal"]],
      [FL_I18N.L("PETS_PLUS_HEARTWORMS"), ["canid", "felid"]],
      [FL_I18N.L("PETS_PLUS_HERPES_B_VIRUS"), ["primate"]],
      [FL_I18N.L("PETS_PLUS_INCLUSION_BODY_DISEASE"), ["reptile"]],
      [FL_I18N.L("PETS_PLUS_LEPTOSPIROSIS"), ["mammal"]],
      [FL_I18N.L("PETS_PLUS_MALARIA"), ["bird", "primate"]],
      [FL_I18N.L("PETS_PLUS_MOUTH_ROT"), ["reptile"]],
      [FL_I18N.L("PETS_PLUS_PARASITES"), ["any"]],
      [FL_I18N.L("PETS_PLUS_PARASITIC_FLUKES"), ["ungulate", "fish"]],
      [FL_I18N.L("PETS_PLUS_PARASITIC_INFECTION"), ["any"]],
      [FL_I18N.L("PETS_PLUS_PARROT_FEVER"), ["bird"]],
      [FL_I18N.L("HEALTH_AND_PNEUMONIA"), ["mammal", "bird", "reptile"]],
      [FL_I18N.L("PETS_PLUS_SALMONELLOSIS"), ["reptile", "bird"]],
      [FL_I18N.L("PETS_PLUS_SWINE_FLU"), ["ungulate"]],
      [FL_I18N.L("PETS_PLUS_TRICHOMONIASIS"), ["bird", "ungulate"]],
      [FL_I18N.L("SERIAL_KILLER_TUBERCULOSIS"), ["mammal", "primate"]],
      [FL_I18N.L("PETS_PLUS_WEST_NILE_VIRUS"), ["bird", "ungulate"]],
      [FL_I18N.L("PETS_PLUS_HANTAVIRUS"), ["rodent"], { reported: !0, unverified: !0 }],
    ].map(([e, t, a]) => ({ name: e, types: t, ...(a || {}) })),
    k = (e) => {
      const t = i(e),
        a = e.age / e.lifeSpan;
      return Object.values(w).filter(
        (i) =>
          (i.orig || mods.petDiseases) &&
          i.groups.includes(t) &&
          (!i.only || i.only(e)) &&
          (!i.female || "f" === e.g) &&
          (!i.male || "m" === e.g) &&
          (!i.age || a >= i.age) &&
          (!i.young || a <= i.young) &&
          !(e.diseases || []).some((e) => e.id === i.id),
      );
    },
    M = [
      [15, FL_I18N.L("PETS_PLUS_INCUBATING")],
      [35, FL_I18N.L("DRUG_USE_MILD")],
      [60, FL_I18N.L("MY_JOB_MODERATE")],
      [85, FL_I18N.L("PETS_PLUS_SEVERE")],
      [101, FL_I18N.L("PETS_PLUS_CRITICAL")],
    ],
    S = (e) => (e.recovering ? FL_I18N.L("PETS_PLUS_RECOVERING") : e.remission ? FL_I18N.L("PETS_PLUS_REMISSION") : M.find(([t]) => e.prog < t)[1]),
    P = (e) => {
      const t = w[e.id],
        a = S(e);
      return "Recovering" === a || "Remission" === a
        ? a
        : ("incurable" === t.kind && t.fatal && e.prog >= 60) || ("cancer" === t.kind && e.prog >= 85)
          ? FL_I18N.L("PETS_PLUS_TERMINAL")
          : ("chronic" === t.kind || t.chronic) && e.managedTo >= state.age
            ? FL_I18N.L("PETS_PLUS_CHRONIC_MANAGED")
            : a;
    },
    C = {
      dog: 1,
      cat: 1,
      rabbit: 0.9,
      rodent: 0.6,
      bird: 1.2,
      reptile: 1.4,
      fish: 0.4,
      horse: 3,
      llama: 2.2,
      primate: 4,
      bigcat: 6,
      exotic: 3,
    },
    x = {
      infection: 300,
      parasite: 180,
      chronic: 450,
      organ: 1100,
      cancer: 3500,
      emergency: 2800,
      incurable: 600,
      condition: 220,
      behavior: 150,
    },
    I = (e, t) =>
      localPrice(x[w[t.id].kind] * (1 + 0.25 * w[t.id].sev) * (C[i(e)] || 1) * (t.prog >= 60 ? 1.4 : 1)),
    R = (e) => localPrice(rint(60, 140) * (C[i(e)] || 1));
  function T(e) {
    if (2 === e._v) return e;
    if (
      ((e.id ||= "pet" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      (e.owner ||= "player"),
      (e.status ||= "home"),
      (e.acquired ??= state.age - (e.ownedYears || 0)),
      (e.lifeSpan ||= Math.round((r[e.breed] || e.life || 12) * (0.8 + 0.45 * Math.random()) * 10) / 10),
      !e.traits)
    ) {
      const t = [...g],
        a = [];
      for (
        ("bigcat" === i(e) || l(e) >= 40) && a.push(pickR([FL_I18N.L("INVEST_AGGRESSIVE"), FL_I18N.L("PETS_PLUS_TERRITORIAL")]));
        a.length < 2;

      ) {
        const e = pickR(t);
        a.includes(e) || a.push(e);
      }
      e.traits = a;
    }
    return (
      (e.aggr ??= t(0.5 * e.crazy + l(e) + (y(e, FL_I18N.L("INVEST_AGGRESSIVE")) ? 25 : 0) + rint(0, 20))),
      (e.diseases ||= []),
      (e.medHist ||= []),
      (e.vet ||= []),
      (e.injuries ||= []),
      (e.behavior ||= []),
      (e.spent ||= 0),
      (e.lines ||= []),
      (e.happy ??= rint(45, 100)),
      (e.health ??= rint(60, 100)),
      (e.smarts ??= rint(5, 100)),
      (e.crazy ??= rint(0, 100)),
      (e.rel ??= rint(10, 30)),
      (e._v = 2),
      e
    );
  }
  const H = () => (state.pets ||= []).map(T),
    L = () => (state.petsLate ||= []),
    A = () => (state.petsMissing ||= []),
    D = () => (state.petsGone ||= []),
    N = (e) =>
      "m" === e.g
        ? { he: "he", him: "him", his: "his", He: "He", His: FL_I18N.L("WAR_AND_HIS"), himself: "himself" }
        : { he: "she", him: "her", his: "her", He: FL_I18N.L("LIFE_EVENTS_SHE"), His: FL_I18N.L("WAR_AND_HER"), himself: "herself" };
  function z(e, t, a = {}) {
    const i = N(t),
      s = {
        petName: t.name,
        petSpecies: m(t),
        petBreed: t.breed.toLowerCase(),
        petAge: t.age,
        ownerName: state.first,
        ...i,
        ...a,
      };
    return e.replace(/\{(\w+)\}/g, (e, t) => s[t] ?? e);
  }
  function B(e, t, a) {
    const i = (state.petLinesUsed ||= {});
    let s = e.filter((e) => !i[e]);
    s.length || (e.forEach((e) => delete i[e]), (s = e));
    const r = pickR(s);
    return (i[r] = 1), z(r, t, a);
  }
  const E = (e) =>
    e
      .replace(/\b[Yy]ou were\b/g, "I was")
      .replace(/\b[Yy]ou are\b/g, "I am")
      .replace(/\b[Yy]ou're\b/g, "I'm")
      .replace(
        /\b[Yy]ou (own|have|had|want|wanted|can|did|do|need|left|came|held|took|gave|found|surprised|hid|brushed|built|let|watched|cleaned|taught|played|dangled|chased|sat|spent|fed|whistled|lathered|managed|tried|ended)\b/g,
        "I $1",
      )
      .replace(/\byourself\b/g, "myself")
      .replace(/\byour\b/g, "my")
      .replace(/\bYour\b/g, "My")
      .replace(/\bYou\b/g, "I")
      .replace(/\byou\b/g, "me");
  function F() {
    const e = [];
    return (
      state.age < 18
        ? (state.parents
            .filter((e) => !e.dead)
            .forEach((t) =>
              e.push({ p: t, name: t.first, role: "Mother" === t.role ? "mom" : "dad", g: t.gender }),
            ),
          (state.family || [])
            .filter((e) => /sibling$/.test(e.kind) && !e.dead && relAge(e) >= 3)
            .forEach((t) => e.push({ p: t, name: t.first, role: relLabel(t), g: t.g })))
        : ((state.lovers || [])
            .filter((e) => e.main)
            .forEach((t) => e.push({ p: t, name: t.first, role: loverTitle(t).toLowerCase(), g: t.g })),
          (state.family || [])
            .filter((e) => "child" === e.kind && !e.dead && relAge(e) >= 3 && relAge(e) < 18)
            .forEach((t) => e.push({ p: t, name: t.first, role: relLabel(t), g: t.g }))),
      e
    );
  }
  function Y(
    e,
    {
      icon: t = "pets/ui-time.png",
      title: a,
      lead: i = "",
      rows: s = [],
      bars: r = "",
      buttons: n = [],
      ok: o,
      tag: c,
    },
  ) {
    const l = petCard(
      (c ? `<div class="jm-tag" style="margin-top:12px">${c}</div>` : petHead(e)) +
        `<h4><img src="${t}"><span>${a}</span></h4>` +
        (i ? `<div class="lead">${i}</div>` : "") +
        (s.length
          ? `<table><tbody>${s.map(([e, t]) => `<tr><td style="text-align:center;padding-left:0"><b>${e}:</b> ${t}</td></tr>`).join("")}</tbody></table>`
          : "") +
        r +
        n.map(([e], t) => `<button class="jm-apply ev-btn" data-pb="${t}">${e}</button>`).join("") +
        (o ? '<button class="jm-apply ev-btn hr-green" data-pb="ok">OK</button>' : ""),
    );
    return (
      ev.querySelectorAll("[data-pb]").forEach(
        (e) =>
          (e.onclick = () => {
            if ((l(), "ok" === e.dataset.pb)) return "function" == typeof o && o();
            n[+e.dataset.pb][1]();
          }),
      ),
      n.length && !c && X(e),
      l
    );
  }
  const O = (e, t, a) =>
      `<div class="ev-bars nb"><b>${e}</b><i><u style="width:${Math.max(t, 2)}%;background:${barCol(a ? 100 - t : t)}"></u></i></div>`,
    q = (e, t, a = "") => {
      screen.classList.remove("open"), renderStats(), notice(e, t, null, !0, a);
    },
    G = (e, a, i) => {
      (e.rel = t(e.rel + a)), (e.happy = t(e.happy + i));
    },
    j = (e, t) => {
      (state.stats.Health = clamp(state.stats.Health - e)), t && say(t), renderStats();
    };
  function V(e) {
    if (!e.diseases.find((e) => "rabies" === e.id && e.prog >= 15) || !chance(0.4)) return "";
    const t = (state.ills ||= []);
    return (
      t.some((e) => "Rabies" === e.name) ||
        (t.push({ name: FL_I18N.L("PETS_PLUS_RABIES"), drain: rint(15, 25), known: !1 }), (state.rabiesFrom = e.name)),
      say(FL_I18N.L("PETS_PLUS_I_WAS_BITTEN_BY_MY", { M: m(e), NAME: e.name })),
      ""
    );
  }
  const W = (e, t = 0.08) => {
    for (const a of e.diseases) {
      const i = w[a.id];
      if (i.zoon && a.prog >= 15 && !a.recovering && chance(t)) {
        const t = (state.ills ||= []);
        t.some((e) => e.name === i.zoon) ||
          (t.push({ name: i.zoon, drain: rint(1, 5), known: !1 }),
          say(FL_I18N.L("PETS_PLUS_I_CAUGHT_FROM_MY", { TO_LOWER_CASE: i.zoon.toLowerCase(), M: m(e), NAME: e.name })));
      }
    }
  };
  function _(t, a, i, s = {}) {
    if ("dead" === t.status) return;
    const r = state.pets.indexOf(t);
    r >= 0 && state.pets.splice(r, 1);
    const n = A().indexOf(t);
    n >= 0 && A().splice(n, 1),
      (t.status = "dead"),
      (t.diedAt = state.age),
      (t.ageAtDeath = t.age),
      (t.cause = i),
      t.diseases.forEach((e) => t.medHist.push({ id: e.id, from: e.since, to: state.age, end: "died" })),
      (t.diseases = []),
      L().push(t);
    const o = Math.max(0, state.age - (t.acquired ?? state.age)),
      c = Math.round(3 + t.rel / 12 + Math.min(8, o));
    if (((state.stats.Happiness = clamp(state.stats.Happiness - c)), s.quiet)) return renderStats();
    const l = B(e.death[a] || e.death.disease, t, { causeOfDeath: i.toLowerCase(), ...s });
    say(E(l.replace(/^Your /, "My ")));
    const d = F();
    if (d.length && o >= 3 && chance(0.5)) {
      const a = pickR(d);
      say(
        z(pickR(e.family.mourn), t, { familyMemberName: `${a.role}, ${a.name},` }).replace(/^Your /, "My "),
      );
    }
    queuePopup(() =>
      (function (e, t, a) {
        const i = N(e),
          s = (e.breed || m(e)).toLowerCase(),
          r = e.ageAtDeath ?? e.age,
          n =
            "old" === t
              ? FL_I18N.L("PETS_PLUS_DIED_PEACEFULLY_OF_OLD_AGE", { HE: i.He })
              : "euthanasia" === t
                ? FL_I18N.L("PETS_PLUS_WAS_PUT_TO_SLEEP_BECAUSE", { HE: i.He, TO_LOWER_CASE: a.replace(/ \(euthanized\)$/, "").toLowerCase() })
                : FL_I18N.L("PETS_PLUS_DIED_FROM_UNTREATED", { HE: i.He, HIS: i.his, TO_LOWER_CASE: String(a).toLowerCase() });
        openEvent({
          kind: FL_I18N.L("KID_EVENTS_PET"),
          make: () => ({
            who: e.name,
            avSrc: petSprite(e),
            icon: "2620-fe0f",
            title: FL_I18N.L("CRIME_AND_DEATH"),
            feedback: !0,
            desc: `${FL_I18N.L("PETS_PLUS_YOUR_DIED_AT_THE_AGE", { S: s, NAME: e.name, R: r })}<br><br>${n}`,
            choices: [
              [
                FL_I18N.L("PETS_PLUS_MOURN_DEATH", { HIS: i.his }),
                () => (
                  (state.stats.Happiness = clamp(state.stats.Happiness - rint(1, 4))),
                  renderStats(),
                  FL_I18N.L("PETS_PLUS_I_MOURNED_THE_DEATH_OF", { S: s, NAME: e.name })
                ),
              ],
              [
                FL_I18N.L("LIFE_AND_HAVE_TAXIDERMIED", { HIM: i.him }),
                () => ((e.taxidermied = !0), FL_I18N.L("PETS_PLUS_I_HAD_MY_TAXIDERMIED", { S: s, NAME: e.name })),
              ],
            ],
          }),
        });
      })(t, a, i),
    ),
      renderStats();
  }
  function U(e, t) {
    const a = { 1: 18, 2: 28, 3: 38, 4: 55 }[t.sev] + rint(0, 10) - ("emergency" === t.kind ? -30 : 0),
      i = {
        id: t.id,
        prog:
          "emergency" === t.kind ? Math.max(60, a) : chance(0.35) && "emergency" !== t.kind ? rint(5, 14) : a,
        since: state.age,
        known: !1,
        treatedAt: null,
        managedTo: -1,
      };
    return e.diseases.push(i), i;
  }
  function K(a, i) {
    if ((a.age++, "family" === a.owner && 18 === state.age))
      return (
        state.pets.splice(state.pets.indexOf(a), 1),
        (a.status = FL_I18N.L("PETS_PLUS_WITH_FAMILY")),
        D().push(a),
        void say(FL_I18N.L("PETS_PLUS_I_LEFT_OUR_FAMILY_WITH", { M: m(a), NAME: a.name }))
      );
    const s = a.age / a.lifeSpan;
    let r = [];
    for (const n of [...a.diseases]) {
      const o = w[n.id];
      if (!o) {
        a.diseases.splice(a.diseases.indexOf(n), 1);
        continue;
      }
      if (n.recovering) {
        a.diseases.splice(a.diseases.indexOf(n), 1),
          a.medHist.push({ id: n.id, from: n.since, to: state.age, end: "recovered" }),
          i.push(B(e.progress.recovered, a, { diseaseName: o.name.toLowerCase() }));
        continue;
      }
      if (n.remission) {
        chance("leukemia" === o.id ? 0.3 : 0.2) &&
          ((n.remission = !1),
          (n.prog = 45),
          i.push(B(e.progress.worse, a, { diseaseName: o.name.toLowerCase() })));
        continue;
      }
      const c = n.managedTo >= state.age - 1;
      if (o.recover && n.prog < 60 && !c && chance(o.recover)) {
        n.recovering = !0;
        continue;
      }
      const l =
          "emergency" === o.kind
            ? 60
            : o.rabies
              ? 45
              : o.slow
                ? 6
                : {
                    infection: [0, 8, 14, 22, 35],
                    parasite: [0, 10, 14, 20, 30],
                    chronic: [0, 5, 7, 10, 14],
                    organ: [0, 12, 15, 20, 28],
                    cancer: [0, 14, 20, 26, 34],
                    incurable: [0, 10, 15, 22, 35],
                    condition: [0, 5, 8, 10, 12],
                    behavior: [0, 4, 6, 8, 10],
                  }[o.kind][o.sev],
        m = S(n);
      n.prog = Math.min(
        100,
        n.prog + Math.round(l * (c ? 0.25 : 1) * (s > 1 ? 1.3 : 1) * (0.7 + 0.6 * Math.random())),
      );
      const d = S(n),
        h = { Incubating: [0, 1], Mild: [2, 5], Moderate: [5, 10], Severe: [10, 18], Critical: [18, 30] }[
          d
        ] || [0, 2];
      if (
        ((a.health = t(a.health - Math.round(rint(...h) * (c ? 0.4 : 1)))),
        "Incubating" !== d && (a.happy = t(a.happy - rint(0, 4))),
        o.next &&
          w[o.next] &&
          n.prog >= 75 &&
          !a.diseases.some((e) => e.id === o.next) &&
          chance(0.35) &&
          (w[o.next].orig || mods.petDiseases) &&
          ((U(a, w[o.next]).prog = 45),
          i.push(B(e.progress.worse, a, { diseaseName: o.name.toLowerCase() }))),
        "Incubating" !== d)
      ) {
        const t = "Severe" === d || "Critical" === d ? 2 : 1,
          s = [...o.sym].sort(() => Math.random() - 0.5).slice(0, t);
        n.symSaid ||
          ((n.symSaid = !0),
          s.slice(0, 1).forEach((t) => e.symptom[t] && i.push({ sym: B(e.symptom[t], a), p: a, d: o }))),
          m === d || ("Severe" !== d && "Critical" !== d) || n.treatedAt
            ? c && d === m && i.push(B(e.progress.stable, a, { diseaseName: o.name.toLowerCase() }))
            : i.push(B(e.progress.worse, a, { diseaseName: o.name.toLowerCase() }));
      }
      if (o.fatal && null == n.treatedAt && !c) {
        const e =
          {
            Incubating: 0,
            Mild: 0.005,
            Moderate: 0.03,
            Severe: 0.12,
            Critical: "emergency" === o.kind ? 0.55 : 0.35,
          }[d] * (o.rabies && n.prog >= 60 ? 2.5 : 1);
        r.push([e, "untreated", o.name]);
      }
    }
    if (!a.diseases.some((e) => "emergency" === w[e.id].kind)) {
      const e = 0.06 + 0.25 * Math.max(0, s - 0.4) + (a.health < 40 ? 0.05 : 0) + (a.happy < 25 ? 0.03 : 0);
      if (chance(e)) {
        const e = k(a);
        if (e.length) {
          const t = e.reduce((e, t) => e + (t.w ?? 1), 0);
          let i = Math.random() * t;
          const s = e.find((e) => (i -= e.w ?? 1) <= 0) || e[0];
          U(a, s);
        }
      }
    }
    s > 0.7
      ? (a.health = t(a.health - rint(2, 8) - (s > 1 ? rint(3, 10) : 0)))
      : a.diseases.length || (a.health = t(a.health + rint(0, 5))),
      (a.happy = t(a.happy - rint(0, 6))),
      (a.rel = t(a.rel - rint(0, 4))),
      y(a, FL_I18N.L("PETS_PLUS_ENERGETIC")) && a.walkedAt !== state.age - 1 && p(a) && (a.happy = t(a.happy - rint(1, 4)));
    const n = s < 0.85 ? 0 : s < 1 ? 0.05 + 0.6 * (s - 0.85) : Math.min(0.9, 0.25 + 1.1 * (s - 1));
    n && r.push([n, "old", null]);
    const o = a.diseases.find((e) => w[e.id] && null == e.treatedAt && e.managedTo < state.age - 1);
    a.health <= 0 && o
      ? r.push([0.55, "untreated", w[o.id].name])
      : a.health <= 0 && s >= 0.85 && r.push([0.55, "old", null]);
    const c = r.reduce((e, [t]) => e * (1 - Math.min(0.97, t)), 1);
    if (chance(1 - c)) {
      const e = r.reduce((e, [t]) => e + t, 0);
      let t = Math.random() * e;
      const [, i, s] = r.find(([e]) => (t -= e) <= 0) || r[0];
      _(a, i, "old" === i ? FL_I18N.L("22B_NIGHTLIFE_OLD_AGE") : s);
    } else;
  }
  function Z() {
    const e = H().filter((e) => "home" === e.status);
    let t = 1;
    if (e.length >= 2 && t && chance(0.12)) {
      const a = e
          .filter((e) => u(e) && (e.aggr >= 55 || l(e) >= 40 || (y(e, FL_I18N.L("PETS_PLUS_TERRITORIAL")) && chance(0.4))))
          .sort((e, t) => t.aggr - e.aggr)[0],
        i = a && pickR(e.filter((e) => e !== a && u(e) && "home" === e.status));
      a && i && chance(0.35 + a.aggr / 300) && (t--, queuePopup(() => te(a, i)));
    }
    const a = e.filter(
      (e) =>
        ((e) => e.rel < 50 && state.age - (e.lastMisbehave ?? -99) >= 3)(e) &&
        chance(
          0.1 + (50 - e.rel) / 250 + e.crazy / 900 + (y(e, FL_I18N.L("FAMILY_TREE_MISCHIEVOUS")) ? 0.05 : 0) + 0.03 * (e.habit || 0),
        ),
    );
    if (a.length && t) {
      t--;
      const e = pickR(a);
      queuePopup(() => J(e));
    }
    if (t && chance(0.22)) {
      const e = ne();
      e && (t--, queuePopup(e));
    }
  }
  function J(a) {
    if ("home" !== a.status) return;
    const s = F(),
      r = e.misbehave.filter(
        (e) =>
          (!e.g || e.g.includes(i(a))) &&
          (!e.fam || s.length) &&
          (!e.pets || H().filter((e) => "home" === e.status).length >= 2),
      );
    if (!r.length) return;
    const n = (state.petMisUsed ||= {});
    let o = r.filter((e) => !n[e.t]);
    o.length || (r.forEach((e) => delete n[e.t]), (o = r));
    const c = pickR(o),
      l = c.fam ? pickR(s) : null;
    (n[c.t] = 1), (a.lastMisbehave = state.age);
    const d = z(c.t, a, { familyMemberName: l ? `your ${l.role} ${l.name}` : "" });
    if (c.cost && state.age >= 18) {
      const e = localPrice(rint(...c.cost));
      state.money = Math.max(0, state.money - e);
    }
    c.hurt && (a.health = t(a.health - c.hurt)),
      c.bite && (j(rint(2, 8)), V(a)),
      l && (l.p.rel = clamp((l.p.rel ?? 50) - rint(1, 5))),
      a.behavior.push({ age: state.age, t: c.t.slice(0, 40) }),
      c.escape || say(E(d.replace(new RegExp(`^${a.name}`), `My ${m(a)}, ${a.name},`))),
      c.escape ? ae(a, d) : ee(a, d + "", FL_I18N.L("PETS_PLUS_MISBEHAVING"));
  }
  ageBtnEl.addEventListener("click", () => {
    if (state.dead) return;
    const e = [];
    let t = 0;
    for (const a of [...H()]) state.age >= 18 && !state.prison && (t += 12 * a.expense), K(a, e);
    const a = H().filter((e) => "home" === e.status);
    for (const e of a)
      for (const t of e.diseases) {
        const s = w[t.id];
        s.contagious &&
          t.prog >= 15 &&
          !t.recovering &&
          a
            .filter(
              (t) =>
                t !== e &&
                i(t) === i(e) &&
                !t.diseases.some((e) => e.id === s.id) &&
                (s.orig || mods.petDiseases),
            )
            .forEach((e) => {
              chance(0.3) && U(e, s);
            });
      }
    for (const e of [...A()]) ie(e);
    for (const e of D().filter(
      (e) => "released" === e.status && state.age - e.goneAt <= 3 && !e.returnOffered && !state.prison,
    ))
      if (chance(0.12)) {
        (e.returnOffered = !0), queuePopup(() => se(e));
        break;
      }
    e.forEach((e) => {
      "string" == typeof e
        ? say(e)
        : (say(e.sym),
          mods.petSymptomPopups &&
            queuePopup(() => notice(FL_I18N.L("HEALTH_AND_SOMETHING_S_WRONG"), e.sym.replace(/^My /, "Your "))));
    }),
      t && (state.money = Math.max(0, state.money - t)),
      state.dead || state.prison || Z(),
      renderStats();
  });
  const Q = {
      dog: "sounds/a16_sndPetDog.wav",
      cat: "sounds/a16_sndPetCat.wav",
      bigcat: "sounds/a16_sndPetBigCat.wav",
      bird: "sounds/a16_sndPetBird.wav",
      horse: "sounds/a16_sndPetHorse.wav",
      primate: "sounds/a16_sndPetPrimate.wav",
    },
    X = (e) => {
      const t = "Snake" === e.species ? "sounds/a16_sndPetSnake.wav" : Q[i(e)];
      t && new Audio(sndSrc({ src: t })).play().catch(() => {});
    };
  function ee(e, a, i, s) {
    const r = N(e);
    Y(e, {
      icon: s ? "lifeev/pet-killer.png" : "pets/ui-treat.png",
      title: i,
      lead: `${a}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      buttons: [
        ...(s
          ? [
              [
                FL_I18N.L("PETS_PLUS_GET_RID_OF_THE_PET"),
                () => {
                  const t = state.pets.indexOf(e);
                  t >= 0 && state.pets.splice(t, 1),
                    (e.status = FL_I18N.L("PETS_PLUS_GIVEN_AWAY")),
                    (e.goneAt = state.age),
                    D().push(e),
                    say(FL_I18N.L("PETS_PLUS_I_GOT_RID_OF_MY", { M: m(e), NAME: e.name })),
                    q(FL_I18N.L("PETS_PLUS_REHOMED"), FL_I18N.L("PETS_PLUS_YOU_FOUND_A_NEW_HOME", { NAME: e.name }));
                },
              ],
            ]
          : []),
        [
          FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
          () => {
            (e.habit = (e.habit || 0) + (chance(0.5) ? 1 : 0)),
              say(FL_I18N.L("PETS_PLUS_I_IGNORED_MY_S_BAD", { M: m(e) })),
              q(FL_I18N.L("LIFE_AND_WHATEVER"), FL_I18N.L("PETS_PLUS_YOU_IGNORED_IT_WILL_PROBABLY", { HE: r.He }));
          },
        ],
        [
          FL_I18N.L("LIFE_AND_YELL_AT", { HIM: r.him }),
          () => {
            if (((e.rel = t(e.rel - rint(3, 10))), (e.aggr > 60 || e.crazy > 75) && chance(0.4)))
              return (
                j(rint(3, 12)),
                V(e),
                say(FL_I18N.L("PETS_PLUS_I_YELLED_AT_MY_WHO", { M: m(e), NAME: e.name })),
                q(FL_I18N.L("CRIME_AND_BAD_IDEA"), FL_I18N.L("PETS_PLUS_DIDN_T_TAKE_KINDLY_TO", { NAME: e.name }))
              );
            say(FL_I18N.L("PETS_PLUS_I_YELLED_AT_MY", { M: m(e), NAME: e.name })),
              q(FL_I18N.L("PETS_PLUS_SCOLDED"), FL_I18N.L("PETS_PLUS_SLUNK_AWAY_WITH_TAIL_BETWEEN", { NAME: e.name, HIS: r.his, HIS_2: r.his }));
          },
        ],
        [
          FL_I18N.L("PETS_PLUS_TRAIN", { HIM: r.him }),
          () => {
            const a =
              0.2 +
              e.smarts / 220 +
              e.rel / 320 -
              e.crazy / 260 +
              (y(e, FL_I18N.L("PETS_PLUS_INTELLIGENT")) ? 0.15 : 0) -
              (y(e, FL_I18N.L("LIFE_AND_STUBBORN")) ? 0.15 : 0) -
              l(e) / 300;
            if (chance(Math.max(0.05, Math.min(0.92, a))))
              return (
                (e.crazy = t(e.crazy - rint(4, 12))),
                (e.aggr = t(e.aggr - rint(3, 10))),
                (e.habit = 0),
                G(e, rint(2, 6), 0),
                say(FL_I18N.L("PETS_PLUS_I_TRAINED_MY_TO_BEHAVE", { M: m(e), NAME: e.name })),
                q(
                  FL_I18N.L("PETS_PLUS_GOOD_BOY").replace("boy", "m" === e.g ? "boy" : "girl"),
                  FL_I18N.L("PETS_PLUS_YOUR_TRAINING_WORKED_SEEMS_TO", { NAME: e.name, HIS: r.his }),
                  O(FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), e.crazy, 1),
                )
              );
            (e.crazy = t(e.crazy + rint(0, 3))),
              (e.rel = t(e.rel - rint(0, 3))),
              say(FL_I18N.L("PETS_PLUS_I_TRIED_TO_TRAIN_MY", { M: m(e), NAME: e.name })),
              q(FL_I18N.L("PETS_PLUS_UNTRAINABLE"), FL_I18N.L("PETS_PLUS_IGNORED_EVERY_SINGLE_COMMAND", { NAME: e.name }), O(FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), e.crazy, 1));
          },
        ],
        [
          FL_I18N.L("LIFE_AND_REWARD", { HIM: r.him }),
          () => {
            G(e, rint(2, 6), rint(4, 9)),
              (e.habit = (e.habit || 0) + 2),
              (e.crazy = t(e.crazy + rint(1, 4))),
              say(FL_I18N.L("PETS_PLUS_I_REWARDED_MY_FOR_MISBEHAVING", { M: m(e), NAME: e.name })),
              q(
                FL_I18N.L("PETS_PLUS_POSITIVE_REINFORCEMENT"),
                FL_I18N.L("PETS_PLUS_LOVED_THE_REWARD_WILL_DEFINITELY", { NAME: e.name, HE: r.He }),
              );
          },
        ],
      ],
    });
  }
  function te(e, a) {
    if ("home" !== e.status || "home" !== a.status) return;
    const i = o(e) - o(a),
      s = Math.random() < (i >= 2 ? 0.85 : i >= 0 ? 0.75 : 0.45);
    return s && (a.health <= 35 || chance(i >= 2 ? 0.3 : i >= 1 ? 0.1 : 0.02))
      ? (_(a, "killed", FL_I18N.L("PETS_PLUS_KILLED_BY", { NAME: e.name }), { quiet: !0 }),
        say(FL_I18N.L("PETS_PLUS_MY_KILLED_MY", { M: m(e), NAME: e.name, M_2: m(a), NAME_2: a.name })),
        ee(e, FL_I18N.L("PETS_PLUS_YOUR_ATTACKED_AND_KILLED_YOUR", { M: m(e), NAME: e.name, M_2: m(a), NAME_2: a.name }), FL_I18N.L("PETS_PLUS_PET_KILLER"), !0))
      : s
        ? ((a.health = t(a.health - rint(15, 35))),
          a.injuries.push({ age: state.age, by: e.name }),
          (a.rel = t(a.rel - 2)),
          say(FL_I18N.L("PETS_PLUS_MY_ATTACKED_MY_AND_INJURED", { M: m(e), NAME: e.name, M_2: m(a), NAME_2: a.name, HIM: N(a).him })),
          ee(e, FL_I18N.L("PETS_PLUS_ATTACKED_AND_LEFT_INJURED", { NAME: e.name, NAME_2: a.name, HIM: N(a).him }), FL_I18N.L("PETS_PLUS_PET_FIGHT")))
        : (say(FL_I18N.L("PETS_PLUS_MY_AND_MY_GOT_INTO", { M: m(e), NAME: e.name, M_2: m(a), NAME_2: a.name })),
          void ee(
            e,
            FL_I18N.L("PETS_PLUS_AND_GOT_INTO_A_NOISY", { NAME: e.name, NAME_2: a.name }),
            FL_I18N.L("PETS_PLUS_PET_FIGHT"),
          ));
  }
  function ae(e, t) {
    const a = state.pets.indexOf(e);
    a >= 0 && state.pets.splice(a, 1),
      (e.status = "missing"),
      (e.missingSince = state.age),
      A().push(e),
      say(FL_I18N.L("PETS_PLUS_MY_RAN_AWAY", { M: m(e), NAME: e.name })),
      q(FL_I18N.L("SERIAL_KILLER_MISSING"), `${t}<br><br>${FL_I18N.L("PETS_PLUS_IS_MISSING", { NAME: e.name })}`);
  }
  function ie(e) {
    const a = state.age - e.missingSince,
      i = Math.random(),
      s = (a) => {
        A().splice(A().indexOf(e), 1),
          (e.status = "home"),
          state.pets.push(e),
          (e.health = t(e.health - rint(0, 15))),
          say(a),
          queuePopup(() => notice(FL_I18N.L("PETS_PLUS_WELCOME_HOME"), a.replace(/^My /, "Your ").replace(/\bme\b/g, "you")));
      };
    if (i < 0.25)
      return s(FL_I18N.L("PETS_PLUS_MY_CAME_HOME_ON_OWN", { M: m(e), NAME: e.name, HIS: N(e).his, A: a, VALUE: 1 === a ? "" : "s" }));
    if (i < 0.4) return s(FL_I18N.L("PETS_PLUS_A_STRANGER_FOUND_MY_AND", { M: m(e), NAME: e.name, HIM: N(e).him }));
    if (i < 0.5) {
      const t = state.age >= 18 ? localPrice(rint(50, 200)) : 0;
      return (
        (state.money = Math.max(0, state.money - t)), s(FL_I18N.L("PETS_PLUS_ANIMAL_CONTROL_RETURNED_MY", { M: m(e), NAME: e.name }))
      );
    }
    a >= 5 &&
      (A().splice(A().indexOf(e), 1),
      (e.status = "lost"),
      (e.goneAt = state.age),
      D().push(e),
      say(FL_I18N.L("PETS_PLUS_I_GAVE_UP_HOPE_OF", { M: m(e), NAME: e.name })));
  }
  function se(a) {
    const i = uname(chance(0.5) ? "m" : "f");
    Y(a, {
      icon: "pets/ui-release.png",
      title: FL_I18N.L("MINING_AND_FOUND"),
      lead: z(pickR(e.family.returned), a, { familyMemberName: i }),
      buttons: [
        [
          FL_I18N.L("PETS_PLUS_TAKE_BACK", { HIM: N(a).him }),
          () => {
            D().splice(D().indexOf(a), 1),
              (a.status = "home"),
              (a.rel = t(a.rel + 10)),
              state.pets.push(a),
              say(FL_I18N.L("PETS_PLUS_A_STRANGER_RETURNED_MY_WHOM", { M: m(a), NAME: a.name })),
              q(FL_I18N.L("RELATIONSHIPS_AND_REUNITED"), FL_I18N.L("PETS_PLUS_IS_HOME_AGAIN", { NAME: a.name }));
          },
        ],
        [
          FL_I18N.L("PETS_PLUS_LET_KEEP", { I: i, HIM: N(a).him }),
          () => {
            (a.status = FL_I18N.L("PETS_PLUS_ADOPTED_BY_A_STRANGER")),
              say(FL_I18N.L("PETS_PLUS_I_LET_A_STRANGER_KEEP", { M: m(a), NAME: a.name })),
              q(FL_I18N.L("PETS_PLUS_NEW_HOME"), FL_I18N.L("PETS_PLUS_WILL_TAKE_GOOD_CARE_OF", { I: i, NAME: a.name }));
          },
        ],
      ],
    });
  }
  window.PET_SOUND = X;
  const re = (e, t) => {
    const a = pickR(e),
      i = makePet(a, t);
    return (i.rel = rint(30, 55)), T(i);
  };
  function ne() {
    const a = F(),
      s = state.parents.find((e) => "Mother" === e.role && !e.dead),
      r = state.parents.find((e) => "Father" === e.role && !e.dead),
      n = H().filter((e) => "home" === e.status),
      o = [],
      c = s || r,
      d = (state.petFamUsed ||= {}),
      h = (e, t, a) => {
        (null != d[e] && (!t || state.age - d[e] < t)) ||
          o.push(() => {
            (d[e] = state.age), a();
          });
      };
    state.age >= 1 &&
      state.age <= 10 &&
      c &&
      !state.familyPetGiven &&
      chance(0.4) &&
      o.push(() => {
        state.familyPetGiven = !0;
        const t = re(
          petPool("d").filter((e) => "Dog" === e.sp || "Cat" === e.sp),
          "shelter",
        );
        (t.owner = "family"), (t.acquired = state.age), (t.rel = rint(50, 75)), state.pets.push(t);
        const a = z(pickR(e.family.familyPet), t, { familyMemberName: "Mother" === c.role ? "mom" : "dad" });
        say(E(a.replace(/^Your /, "My "))), notice(FL_I18N.L("PETS_PLUS_NEW_FAMILY_PET"), a);
      }),
      state.age >= 5 &&
        state.age <= 14 &&
        c &&
        !n.some((e) => "player" === e.owner) &&
        h("beg", 0, () => {
          jCard({
            tag: FL_I18N.L("RELATIONSHIPS_AND_PETS"),
            iconSrc: "pets/ui-shelter.png",
            title: FL_I18N.L("PETS_PLUS_PET_PLEASE"),
            lead: `${pickR(e.family.beg).replace("{familyMemberName}", "Mother" === c.role ? "mom" : "dad")}<br><br>${FL_I18N.L("PETS_PLUS_WHO_WILL_YOU_ASK")}`,
            choices: [
              ...[s, r].filter(Boolean).map((t) => [
                FL_I18N.L("PETS_PLUS_ASK_MY") + ("Mother" === t.role ? "mom" : "dad"),
                () => {
                  const a = "Mother" === t.role ? "mom" : "dad",
                    i = profileOf(t, t.ageAtBirth + state.age);
                  if (chance(0.2 + t.rel / 250 + Math.min(0.2, moneyPct(i.money) / 400))) {
                    const t = re(
                      petPool("ds").filter((e) => ![FL_I18N.L("PETS_FISH")].includes(e.sp)),
                      "store",
                    );
                    (t.acquired = state.age), state.pets.push(t);
                    const i = z(pickR(e.family.yes), t, { familyMemberName: a });
                    return (
                      say(E(i.replace(/^Your /, "My "))), notice(FL_I18N.L("PETS_PLUS_BEST_DAY_EVER"), i, () => petNameCard(t), !0)
                    );
                  }
                  (t.rel = clamp(t.rel - rint(0, 3))),
                    say(FL_I18N.L("PETS_PLUS_MY_SAID_NO_TO_GETTING", { A: a })),
                    notice(FL_I18N.L("PETS_PLUS_NO_PETS"), pickR(e.family.no).replace("{familyMemberName}", a), null, !0);
                },
              ]),
              [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
            ],
          });
        });
    const p = n.find((e) => "player" === e.owner && (e.exotic || l(e) >= 40));
    p &&
      c &&
      state.age < 30 &&
      h("exotic", 6, () => {
        c.rel = clamp(c.rel - rint(3, 8));
        const t = z(pickR(e.family.exotic), p, { familyMemberName: "Mother" === c.role ? "mom" : "dad" });
        say(
          E(t.replace(/^Your /, "My "))
            .replace(/that you own/, "that I own")
            .replace(/with you/, "with me"),
        ),
          notice(FL_I18N.L("PETS_PLUS_NOT_UNDER_MY_ROOF"), t);
      });
    const g = (state.lovers || []).find((e) => e.main);
    g &&
      n.length >= 3 &&
      h("tooMany", 6, () => {
        g.rel = clamp(g.rel - rint(3, 8));
        const t = z(pickR(e.family.tooMany), n[0], {
          familyMemberName: `${loverTitle(g).toLowerCase()}, ${g.first}`,
          petCount: n.length,
          he3: "f" === g.g ? "she" : "he",
        });
        say(E(t.replace(/^Your /, "My "))), notice(FL_I18N.L("PETS_PLUS_TOO_MANY_PETS"), t);
      });
    const y = n.find((e) => l(e) >= 40);
    g &&
      y &&
      h("scared", 8, () => {
        g.rel = clamp(g.rel - rint(2, 6));
        const t = z(pickR(e.family.scared), y, {
          familyMemberName: `${loverTitle(g).toLowerCase()}, ${g.first},`,
        });
        say(E(t.replace(/^Your /, "My "))), notice(FL_I18N.L("PETS_PLUS_SCAREDY_CAT"), t);
      });
    const f = a.find((e) => /brother|sister/.test(e.role) && !/^(ex-|step)/.test(e.role)),
      b = n.find((e) => ["dog", "cat"].includes(i(e)));
    f &&
      b &&
      h("sibling", 6, () => {
        b.rel = t(b.rel + 2);
        const a = z(pickR(e.family.sibling), b, { familyMemberName: `${f.role}, ${f.name},` });
        say(E(a.replace(/^Your /, "My "))), notice(FL_I18N.L("PETS_PLUS_BEST_FRIENDS"), a);
      });
    const $ =
      state.age >= 25 &&
      (state.family || []).find((e) => "child" === e.kind && !e.dead && relAge(e) >= 5 && relAge(e) <= 14);
    $ &&
      !n.some((e) => "Dog" === e.species) &&
      h(`childBeg:${$.first}`, 0, () => {
        const t = z(
          pickR(e.family.childBeg),
          { name: "", g: $.g, breed: "", age: 0, species: "" },
          { familyMemberName: `${relLabel($)}, ${$.first},` },
        );
        jCard({
          tag: FL_I18N.L("RELATIONSHIPS_AND_PETS"),
          iconSrc: "pets/ui-dog.png",
          title: FL_I18N.L("PETS_PLUS_PUPPY_PLEASE"),
          lead: `${t}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          choices: [
            [
              FL_I18N.L("PETS_PLUS_GET_A_PUPPY"),
              () => {
                const e = re(
                  petPool("d").filter((e) => "Dog" === e.sp),
                  "shelter",
                );
                if (((e.age = 0), (e.price = localPrice(rint(80, 300))), state.money < e.price))
                  return notice(FL_I18N.L("JOBS_AND_NOT_ENOUGH"), FL_I18N.L("PETS_PLUS_YOU_CAN_T_AFFORD_A"), null, !0);
                (state.money -= e.price),
                  (e.acquired = state.age),
                  state.pets.push(e),
                  ($.rel = clamp($.rel + rint(8, 15))),
                  renderStats(),
                  say(FL_I18N.L("PETS_PLUS_I_GOT_MY_A_PUPPY", { REL_LABEL: relLabel($), FIRST: $.first, NAME: e.name })),
                  notice(
                    FL_I18N.L("PETS_PLUS_PUPPY_LOVE"),
                    FL_I18N.L("PETS_PLUS_IS_OVER_THE_MOON_ABOUT", { FIRST: $.first, NAME: e.name }),
                    () => petNameCard(e),
                    !0,
                  );
              },
            ],
            [
              FL_I18N.L("KID_EVENTS_SAY_NO_2"),
              () => {
                ($.rel = clamp($.rel - rint(3, 8))),
                  say(FL_I18N.L("PETS_PLUS_I_TOLD_MY_THAT_WE", { REL_LABEL: relLabel($), FIRST: $.first })),
                  notice(
                    FL_I18N.L("SERIAL_CLUES_HEARTBROKEN"),
                    FL_I18N.L("PETS_PLUS_SULKED_IN_ROOM_ALL_DAY", { FIRST: $.first, VALUE: "f" === $.g ? "her" : "his" }),
                    null,
                    !0,
                  );
              },
            ],
          ],
        });
      });
    const v = n.find((e) => "family" === e.owner),
      k = a.find((e) => "mom" !== e.role && "dad" !== e.role) || a[0];
    v &&
      k &&
      state.age < 18 &&
      h("neglect", 5, () => {
        (v.happy = t(v.happy - rint(5, 15))), (v.health = t(v.health - rint(0, 6)));
        const a = z(pickR(e.family.neglect), v, { familyMemberName: `${k.role}, ${k.name},` });
        say(E(a.replace(/^Your /, "My "))), notice(FL_I18N.L("CRIME_AND_HUNGRY"), a);
      });
    const M = n.find(
        (e) =>
          u(e) && (e.aggr >= 60 || e.crazy >= 80) && e.rel < 50 && state.age - (e.lastMisbehave ?? -99) >= 3,
      ),
      S = pickR(a);
    return (
      M &&
        S &&
        o.push(() => {
          (M.lastMisbehave = state.age), (S.p.rel = clamp((S.p.rel ?? 50) - rint(4, 10)));
          const t = z(pickR(e.family.bitFam), M, { familyMemberName: `${S.role}, ${S.name}` });
          say(FL_I18N.L("PETS_PLUS_MY_BIT_MY", { M: m(M), NAME: M.name, ROLE: S.role, NAME_2: S.name })), ee(M, t, FL_I18N.L("PETS_PLUS_BITING"));
        }),
      state.age >= 6 &&
        state.age - (state.lastStray ?? -99) >= 10 &&
        chance(0.2) &&
        o.push(() => {
          state.lastStray = state.age;
          const t = re(
            petPool("d").filter((e) => "Dog" === e.sp || "Cat" === e.sp),
            "shelter",
          );
          (t.age = rint(1, 6)), (t.health = rint(35, 75)), (t.from = "stray"), chance(0.04) && U(t, w.rabies);
          const a = z(pickR(e.family.stray), t);
          Y(t, {
            icon: "pets/ui-shelter.png",
            title: FL_I18N.L("PETS_PLUS_STRAY"),
            lead: `${a}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            bars: petBars(t),
            buttons: [
              [
                FL_I18N.L("PETS_PLUS_TAKE_IN", { HIM: N(t).him }),
                () => {
                  (state.age < 15 && !state.parents.some((e) => !e.dead)) ||
                    ((t.acquired = state.age),
                    (t.price = 0),
                    (t.rel = rint(20, 45)),
                    state.age < 15 && (t.owner = "family"),
                    state.pets.push(t),
                    say(
                      FL_I18N.L("PETS_PLUS_I_TOOK_IN_A_STRAY", { M: m(t), VALUE: state.age < 15 ? " and my parents let me keep it" : "" }),
                    ),
                    notice(
                      FL_I18N.L("ACTING_NEW_FRIEND"),
                      FL_I18N.L("PETS_PLUS_YOU_TOOK_THE_STRAY_HOME", { M: m(t) }),
                      () => "player" === t.owner && petNameCard(t),
                      !0,
                    ));
                },
              ],
              [
                FL_I18N.L("PETS_PLUS_TAKE_IT_TO_THE_SHELTER"),
                () => {
                  say(FL_I18N.L("PETS_PLUS_I_TOOK_A_STRAY_TO", { M: m(t) })),
                    notice(FL_I18N.L("CRIME_AND_GOOD_DEED"), FL_I18N.L("PETS_PLUS_YOU_DROPPED_THE_STRAY_OFF", { M: m(t) }), null, !0);
                },
              ],
              [
                FL_I18N.L("WORK_EVENTS_SHOO_IT_AWAY"),
                () => {
                  say(FL_I18N.L("PETS_PLUS_I_SHOOED_AWAY_A_STRAY", { M: m(t) })),
                    notice(FL_I18N.L("PETS_PLUS_SHOO"), FL_I18N.L("PETS_PLUS_THE_STRAY_SLUNK_AWAY", { M: m(t) }), null, !0);
                },
              ],
            ],
          });
        }),
      o.length ? pickR(o) : null
    );
  }
  function oe(a) {
    const i = R(a),
      s = "family" === a.owner && state.age < 18,
      r = FL_I18N.L("22B_NIGHTLIFE_VETERINARY_CLINIC", { PICK_R: pickR(["Swank", FL_I18N.L("22B_NIGHTLIFE_HAPPY_PAWS"), FL_I18N.L("22B_NIGHTLIFE_SUNNY_SIDE"), FL_I18N.L("22B_NIGHTLIFE_FURRY_FRIENDS"), FL_I18N.L("22B_NIGHTLIFE_PINE_HILL"), FL_I18N.L("22B_NIGHTLIFE_OAK_TREE")]) });
    Y(a, {
      tag: FL_I18N.L("JOBS_VETERINARIAN"),
      icon: "pets/ui-vet.png",
      title: r,
      lead: FL_I18N.L("PETS_PLUS_TAKE_YOUR_TO_THE_LOCAL", { M: m(a), NAME: a.name }),
      rows: [[FL_I18N.L("HEALTH_AND_CONSULTATION_FEE"), usd(i)]],
      buttons: [
        [
          FL_I18N.L("PETS_PLUS_TAKE_TO_THE_VET", { HIM: N(a).him }),
          () => {
            if (!s) {
              if (state.money < i) return q(FL_I18N.L("JOBS_AND_NOT_ENOUGH"), FL_I18N.L("22B_NIGHTLIFE_YOU_NEED_TO_TAKE_TO", { USD: usd(i), NAME: a.name }));
              (state.money -= i), (a.spent += i);
            }
            a.vet.push({ age: state.age, fee: i }), screen.classList.remove("open"), renderStats();
            const r = [],
              n = [];
            for (const e of a.diseases)
              e.recovering ||
                e.remission ||
                (chance("Incubating" === S(e) ? 0.3 : 0.92) &&
                  (!e.known && chance(0.07) ? ((e.suspected = !0), n.push(e)) : ((e.known = !0), r.push(e))));
            if (!r.length && !n.length)
              return (
                (a.health = t(a.health + rint(0, 4))),
                say(FL_I18N.L("PETS_PLUS_I_TOOK_MY_TO_THE", { M: m(a), NAME: a.name })),
                notice(FL_I18N.L("22B_NIGHTLIFE_CLEAN_BILL_OF_HEALTH"), B(e.vet.healthy, a), null, !0)
              );
            say(FL_I18N.L("PETS_PLUS_I_TOOK_MY_TO_THE_2", { M: m(a), NAME: a.name }));
            const o = [
              ...r.map((e) => () => ce(a, e, o)),
              ...(n.length ? [() => notice("Hmm…", B(e.vet.unknown, a), c, !0)] : []),
            ];
            function c() {
              const e = o.shift();
              e && setTimeout(e, 200);
            }
            (o.next = c), c();
          },
        ],
      ],
    });
  }
  function ce(t, a, i) {
    const s = w[a.id],
      r = N(t),
      n = chance(0.5) ? "he" : "she",
      o = s.name.toLowerCase().replace(/fiv|felv|fip|ppid/gi, (e) => e.toUpperCase()),
      c = "family" === t.owner && state.age < 18,
      l = I(t, a),
      d = () => i.next(),
      h = B(e.vet.diagnosed, t, { diseaseName: o, he2: n }),
      p = [
        [FL_I18N.L("HEALTH_AND_DIAGNOSIS"), s.name],
        [FL_I18N.L("PETS_PLUS_STAGE"), P(a)],
        [FL_I18N.L("PETS_PLUS_TREATMENT_COST"), c ? FL_I18N.L("PETS_PLUS_PAID_BY_YOUR_PARENTS") : usd(l)],
      ],
      u = () =>
        Y(t, {
          icon: "pets/ui-vet.png",
          title: FL_I18N.L("PETS_PLUS_EUTHANASIA"),
          lead: B(e.vet.euthanasia, t),
          buttons: [
            [
              FL_I18N.L("MILEV_DELTA_AGREE"),
              () => {
                _(t, "euthanasia", FL_I18N.L("PETS_PLUS_EUTHANIZED", { NAME: s.name })), renderStats();
              },
            ],
            [
              FL_I18N.L("MILEV_GENERAL_REFUSE"),
              () => {
                say(FL_I18N.L("PETS_PLUS_I_REFUSED_TO_HAVE_MY", { M: m(t), NAME: t.name })),
                  notice(
                    FL_I18N.L("PETS_PLUS_NOT_GIVING_UP"),
                    FL_I18N.L("PETS_PLUS_YOU_TOOK_HOME_YOU_LL", { NAME: t.name, HIM: r.him }),
                    d,
                    !0,
                  );
              },
            ],
          ],
        });
    if (s.rabies)
      return Y(t, {
        icon: "pets/ui-vet.png",
        title: FL_I18N.L("PETS_PLUS_RABIES"),
        lead: `${h}<br><br>${FL_I18N.L("PETS_PLUS_THERE_IS_NO_TREATMENT_FOR")}`,
        rows: p.slice(0, 2),
        buttons: [[FL_I18N.L("PETS_PLUS_HEAR_THE_VET_OUT"), u]],
      });
    if ("Terminal" === P(a) || (s.fatal && "Critical" === S(a) && s.cure < 0.25))
      return Y(t, {
        icon: "pets/ui-vet.png",
        title: FL_I18N.L("PETS_PLUS_TERMINAL"),
        lead: `${h}<br><br>${B(e.vet.terminal, t, { diseaseName: o })}`,
        rows: p.slice(0, 2),
        buttons: [
          [
            FL_I18N.L("PETS_PLUS_CONTINUE_CARING_FOR_MY_PET"),
            () => {
              (a.managedTo = state.age),
                (a.treatedAt = state.age),
                say(FL_I18N.L("PETS_PLUS_I_CHOSE_TO_KEEP_CARING", { M: m(t), NAME: t.name, HIS: r.his, O: o })),
                notice(FL_I18N.L("PETS_PLUS_COMFORT_CARE"), FL_I18N.L("PETS_PLUS_WILL_GET_THE_BEST_CARE", { NAME: t.name, HIM: r.him }), d, !0);
            },
          ],
          [FL_I18N.L("PETS_PLUS_CONSIDER_EUTHANASIA"), u],
        ],
      });
    const g = "chronic" === s.kind || "incurable" === s.kind ? FL_I18N.L("PETS_PLUS_MANAGE_IT") : FL_I18N.L("PETS_PLUS_TREAT", { HIM: r.him });
    Y(t, {
      icon: "pets/ui-vet.png",
      title: FL_I18N.L("HEALTH_AND_DIAGNOSIS"),
      lead: h,
      rows: p,
      buttons: [
        [`${g}${c ? "" : ` (${usd(l)})`}`, () => le(t, a, l, c, d)],
        [
          FL_I18N.L("KID_EVENTS_DO_NOTHING"),
          () => {
            (a.declined = state.age),
              say(FL_I18N.L("PETS_PLUS_I_DECIDED_NOT_TO_TREAT", { M: m(t), NAME: t.name, O: o })),
              notice(FL_I18N.L("PETS_PLUS_NO_TREATMENT"), FL_I18N.L("PETS_PLUS_YOU_TOOK_HOME_WITHOUT_TREATMENT", { NAME: t.name }), d, !0);
          },
        ],
      ],
    });
  }
  function le(a, i, s, r, n) {
    const o = w[i.id],
      c = N(a),
      l = o.name.toLowerCase().replace(/fiv|felv|fip|ppid/gi, (e) => e.toUpperCase());
    if (i.treatedAt === state.age)
      return notice(
        FL_I18N.L("PETS_PLUS_ALREADY_TREATED"),
        FL_I18N.L("PETS_PLUS_IS_STILL_ON_TREATMENT_FROM", { NAME: a.name, HIS: c.his }),
        n,
        !0,
      );
    if (!r) {
      if (state.money < s)
        return (
          (i.declined = state.age),
          say(FL_I18N.L("PETS_PLUS_I_COULDN_T_AFFORD_TREATMENT", { M: m(a), NAME: a.name })),
          notice(FL_I18N.L("HOUSING_CARS_FLAT_BROKE"), B(e.vet.broke, a, { treatmentCost: usd(s), diseaseName: l }), n, !0)
        );
      (state.money -= s), (a.spent += s), renderStats();
    }
    i.treatedAt = state.age;
    const d = { Incubating: 1.1, Mild: 1, Moderate: 0.85, Severe: 0.6, Critical: 0.35 }[S(i)] || 0.8,
      h = o.cure * d * (a.age / a.lifeSpan > 0.85 ? 0.8 : 1) * (a.health < 25 ? 0.8 : 1),
      p = chance(h),
      u = !p && chance(0.5),
      g = (e, t) => {
        a.medHist.push({ id: i.id, age: state.age, treat: t }), say(e);
      };
    return "chronic" === o.kind || "incurable" === o.kind
      ? p || u
        ? ((i.managedTo = state.age + 1),
          (i.prog = Math.max(15, i.prog - rint(5, 15))),
          (a.health = t(a.health + rint(4, 10))),
          g(FL_I18N.L("PETS_PLUS_MY_STARTED_LONG_TERM_TREATMENT", { M: m(a), NAME: a.name, L: l }), "managed"),
          notice(FL_I18N.L("PETS_PLUS_UNDER_CONTROL"), B(e.vet.managed, a, { diseaseName: l }), n, !0))
        : (g(FL_I18N.L("PETS_PLUS_TREATMENT_FOR_MY_S_DIDN", { M: m(a), NAME: a.name, L: l }), "failed"),
          notice(
            FL_I18N.L("HEALTH_AND_NO_IMPROVEMENT"),
            B(e.vet.fail, a, { diseaseName: l, he2: chance(0.5) ? "he" : "she" }),
            n,
            !0,
          ))
      : "cancer" === o.kind
        ? p
          ? ((i.remission = !0),
            (i.prog = 20),
            (a.health = t(a.health + rint(8, 18))),
            g(FL_I18N.L("PETS_PLUS_MY_S_WENT_INTO_REMISSION", { M: m(a), NAME: a.name, L: l }), "remission"),
            notice(
              FL_I18N.L("PETS_PLUS_REMISSION"),
              B(e.progress.remission, a, { diseaseName: l }).replace(/^My /, "Your "),
              n,
              !0,
            ))
          : u
            ? ((i.prog = Math.max(20, i.prog - rint(10, 25))),
              g(FL_I18N.L("PETS_PLUS_TREATMENT_SLOWED_MY_S", { M: m(a), NAME: a.name, L: l }), "partial"),
              notice(FL_I18N.L("PETS_PLUS_SOME_PROGRESS"), B(e.vet.partial, a, { diseaseName: l }), n, !0))
            : (g(FL_I18N.L("PETS_PLUS_TREATMENT_FOR_MY_S_FAILED", { M: m(a), NAME: a.name, L: l }), "failed"),
              notice(FL_I18N.L("HEALTH_AND_TREATMENT_FAILED"), B(e.vet.fail, a, { diseaseName: l, he2: "they" }), n, !0))
        : p
          ? ((i.recovering = !0),
            (a.health = t(a.health + rint(8, 20))),
            g(FL_I18N.L("PETS_PLUS_THE_VET_TREATED_MY_S", { M: m(a), NAME: a.name, L: l }), "cured"),
            notice(FL_I18N.L("22B_NIGHTLIFE_ON_THE_MEND"), B(e.vet.success, a, { diseaseName: l }), n, !0))
          : u
            ? ((i.prog = Math.max(10, i.prog - rint(15, 30))),
              (a.health = t(a.health + rint(2, 8))),
              g(FL_I18N.L("PETS_PLUS_TREATMENT_IMPROVED_MY_S", { M: m(a), NAME: a.name, L: l }), "partial"),
              notice(FL_I18N.L("PETS_PLUS_IMPROVING"), B(e.vet.partial, a, { diseaseName: l }), n, !0))
            : (g(FL_I18N.L("PETS_PLUS_TREATMENT_FOR_MY_S_DIDN_2", { M: m(a), NAME: a.name, L: l }), "failed"),
              void notice(
                FL_I18N.L("PETS_PLUS_STILL_SICK"),
                B(e.vet.fail, a, { diseaseName: l, he2: chance(0.5) ? "he" : "she" }),
                n,
                !0,
              ));
  }
  openPet = function (e) {
    const t = state.pets[e] && T(state.pets[e]);
    if (!t || "home" !== t.status) return openRelationships();
    const a = N(t),
      i = "family" === t.owner;
    (sTitle.textContent = (
      "Dog" === t.species || "Cat" === t.species ? t.species : "Horse" === t.species ? FL_I18N.L("FERTILITY_AND_HORSE") : FL_I18N.L("KID_EVENTS_PET")
    ).toUpperCase()),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openRelationships);
    const s = (e, t, a, i, s = !0) =>
      `<div class="row sm${s ? "" : " dis"}"${s ? ` data-pa="${e}"` : ""}><img src="${t.includes("/") ? t : `pets/ui-${t}.png`}"><div class="t"><b>${a}</b><span>${i}</span></div>${s ? DOTS : ""}</div>`;
    (sList.innerHTML =
      `<div class="row sm" data-pa="prof"><img src="${petSprite(t)}"><div class="t"><b>${t.name} <em>(Age ${t.age}${i ? FL_I18N.L("PETS_PLUS_FAMILY_PET") : ""})</em></b>${relBar(t.rel)}</div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      (((e) => [FL_I18N.L("PETS_DOG"), FL_I18N.L("PETS_CAT"), FL_I18N.L("PETS_BIG_CAT"), FL_I18N.L("PETS_PRIMATE"), FL_I18N.L("FERTILITY_AND_HORSE"), FL_I18N.L("PETS_ZEBRA"), FL_I18N.L("PETS_PLUS_LLAMA")].includes(e.species))(t)
        ? s("bathe", "bathe", FL_I18N.L("22B_NIGHTLIFE_BATHE"), FL_I18N.L("PETS_PLUS_GIVE_A_BATH", { HIM: a.him }))
        : "") +
      s("records", "emoji/1f4cb.png", FL_I18N.L("PETS_PLUS_MEDICAL_RECORDS"), FL_I18N.L("PETS_PLUS_S_HEALTH_HISTORY", { NAME: t.name })) +
      s("release", "release", FL_I18N.L("22B_NIGHTLIFE_RELEASE"), FL_I18N.L("PETS_PLUS_RELEASE_INTO_THE_WILD", { HIM: a.him }), !i) +
      (i ? "" : s("rename", "name", FL_I18N.L("COUNTERFEIT_RENAME"), FL_I18N.L("PETS_PLUS_GIVE_A_NEW_NAME", { HIM: a.him }))) +
      ("shelter" !== t.from || i
        ? ""
        : s("return", "shelter", FL_I18N.L("PETS_PLUS_RETURN_TO_SHELTER"), FL_I18N.L("PETS_PLUS_TAKE_BACK_TO_THE_SHELTER", { HIM: a.him }))) +
      (((e) => [FL_I18N.L("FERTILITY_AND_HORSE"), FL_I18N.L("PETS_ZEBRA"), FL_I18N.L("PETS_PLUS_LLAMA")].includes(e.species) && state.age >= 6)(t)
        ? s("ride", "emoji/1f3c7.png", FL_I18N.L("BIKES_RIDE"), FL_I18N.L("PETS_PLUS_GO_FOR_A_RIDE_ON", { HIM: a.him }))
        : "") +
      s("sell", "sell", FL_I18N.L("HOUSING_CARS_SELL"), i ? FL_I18N.L("PETS_PLUS_FAMILY_PETS_CAN_T_BE") : FL_I18N.L("PETS_PLUS_SELL", { HIM: a.him }), !i) +
      s("time", "time", FL_I18N.L("WAR_AND_SPEND_TIME"), FL_I18N.L("PETS_PLUS_SPEND_TIME_WITH", { HIM: a.him })) +
      s("treat", "treat", FL_I18N.L("22B_NIGHTLIFE_TREAT"), FL_I18N.L("PETS_PLUS_GIVE_A_TREAT", { HIM: a.him })) +
      s("vet", "vet", FL_I18N.L("JOBS_VETERINARIAN"), FL_I18N.L("PETS_PLUS_TAKE_TO_THE_VET", { HIM: a.him })) +
      (p(t) ? s("walk", "walk", FL_I18N.L("22B_NIGHTLIFE_WALK"), FL_I18N.L("PETS_PLUS_TAKE_ON_A_WALK", { HIM: a.him })) : "")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-pa]").forEach(
        (e) =>
          (e.onclick = () => {
            const a = e.dataset.pa;
            if ("home" !== t.status) return openRelationships();
            de[a] && de[a](t);
          }),
      );
  };
  const me = (e) => e.diseases.some((e) => !e.recovering && !e.remission && "Incubating" !== S(e)),
    de = {
      prof: (e) => petProfile(e),
      records(e) {
        const t = e.diseases
            .filter((e) => e.known || e.suspected)
            .map((e) => [e.suspected && !e.known ? FL_I18N.L("PETS_PLUS_UNKNOWN_ILLNESS") : w[e.id].name, P(e)]),
          a = e.medHist
            .filter((e) => e.end)
            .map((e) => [
              w[e.id] ? w[e.id].name : e.id,
              "recovered" === e.end ? FL_I18N.L("PETS_PLUS_RECOVERED_AGE", { TO: e.to }) : e.end,
            ]);
        Y(e, {
          icon: "emoji/1f4cb.png",
          title: FL_I18N.L("PETS_PLUS_MEDICAL_RECORDS"),
          lead: t.length ? "" : FL_I18N.L("PETS_PLUS_HAS_NO_KNOWN_HEALTH_CONDITIONS", { NAME: e.name }),
          rows: [
            ...t,
            ...a.slice(-4),
            [FL_I18N.L("PETS_PLUS_VET_VISITS"), e.vet.length],
            [FL_I18N.L("PETS_PLUS_MEDICAL_EXPENSES"), usd(e.spent)],
            [FL_I18N.L("CRIME_AND_INJURIES"), e.injuries.length],
          ],
          ok: !0,
        });
      },
      rename(e) {
        petNameCard(e);
      },
      bathe(a) {
        const i = N(a),
          s =
            60 +
            0.3 * a.rel +
            0.2 * a.happy -
            0.6 * a.crazy -
            (y(a, FL_I18N.L("PETS_PLUS_ANXIOUS")) || y(a, FL_I18N.L("PETS_PLUS_FEARFUL")) ? 20 : 0) +
            (y(a, FL_I18N.L("PETS_PLUS_AFFECTIONATE")) ? 10 : 0) -
            (me(a) ? 10 : 0) -
            l(a) / 3 +
            rint(-20, 20);
        let r = s > 70 ? "good" : s > 55 ? "splash" : s > 40 ? "escape" : s > 25 ? "irritated" : "bite";
        const n = B(e.bath[r], a);
        "good" === r
          ? G(a, rint(3, 8), rint(2, 6))
          : "splash" === r
            ? G(a, rint(1, 4), rint(1, 4))
            : "escape" === r
              ? G(a, rint(-2, 1), 0)
              : "irritated" === r
                ? G(a, -rint(2, 6), -rint(1, 4))
                : (G(a, -rint(4, 10), -rint(2, 5)),
                  j(l(a) >= 60 ? rint(12, 30) : rint(2, 8)),
                  V(a),
                  W(a, 0.15)),
          say(
            FL_I18N.L("PETS_PLUS_I_GAVE_MY_A_BATH", { M: m(a), NAME: a.name, VALUE: "bite" === r ? ` ${i.He} attacked me.` : "escape" === r ? ` ${i.He} escaped halfway through.` : "" }),
          ),
          q(
            "bite" === r ? FL_I18N.L("22B_NIGHTLIFE_OUCH") : "good" === r ? FL_I18N.L("22B_NIGHTLIFE_THAT_S_BETTER") : FL_I18N.L("PETS_PLUS_BATH_TIME"),
            n,
            O(FL_I18N.L("LIFE_AND_APPRECIATION", { HIS: i.His }), t(s)),
          );
      },
      walk(a) {
        const i = N(a),
          s = a.age / a.lifeSpan > 0.8,
          r = a.diseases.some(
            (e) => ["arthritis", "hipdys", "elbowdys"].includes(e.id) && "Incubating" !== S(e),
          ),
          n = pickR(WALK_PLACES),
          o = pickR([
            "a squirrel",
            "a pigeon",
            "a cat",
            FL_I18N.L("VAMPIRE_A_GOLDEN_RETRIEVER"),
            "a rabbit",
            "a duck",
            "a poodle",
            "a goose",
          ]),
          c = pickR([
            FL_I18N.L("PETS_PLUS_AN_OLD_TENNIS_BALL"),
            FL_I18N.L("PETS_PLUS_A_DEAD_BIRD"),
            FL_I18N.L("PETS_PLUS_A_CHICKEN_BONE"),
            FL_I18N.L("PETS_PLUS_A_LOST_WALLET"),
            FL_I18N.L("PETS_PLUS_A_RUSTY_KEY"),
            "a frisbee",
            FL_I18N.L("PETS_PLUS_A_SINGLE_SHOE"),
          ]),
          l = Math.random(),
          d =
            (s || r || me(a)) && l < 0.45
              ? "tired"
              : y(a, FL_I18N.L("CEMETERY_LAZY")) && l < 0.2
                ? "refuse"
                : a.aggr > 60 && l < 0.12
                  ? "attack"
                  : l < 0.04 + a.crazy / 1e3
                    ? "escape"
                    : l < 0.2
                      ? "meet"
                      : l < 0.3
                        ? "chase"
                        : l < 0.38
                          ? "find"
                          : l < 0.43
                            ? "refuse"
                            : "good",
          h = B(e.walk[d], a, { place: n, animal: o, object: c });
        if (((a.walkedAt = state.age), "escape" === d))
          return say(FL_I18N.L("PETS_PLUS_MY_ESCAPED_DURING_A_WALK", { M: m(a), NAME: a.name })), ae(a, h);
        if ("attack" === d) {
          G(a, 0, rint(0, 3));
          const e = localPrice(rint(100, 600));
          return (
            (state.money = Math.max(0, state.money - e)),
            say(FL_I18N.L("PETS_PLUS_MY_ATTACKED_ANOTHER_ANIMAL_DURING", { M: m(a), NAME: a.name })),
            ee(a, h, FL_I18N.L("CRIME_AND_ATTACK_2"))
          );
        }
        "good" === d || "meet" === d || "find" === d
          ? (G(a, rint(4, 9), rint(5, 10)),
            (a.health = t(a.health + (s ? 0 : rint(1, 4)))),
            fx({ Health: 2, Happiness: 3 }, ""))
          : "tired" === d
            ? (G(a, rint(1, 3), -rint(0, 3)), (a.health = t(a.health - rint(0, 3))))
            : G(a, rint(0, 3), rint(0, 4)),
          say(FL_I18N.L("PETS_PLUS_I_TOOK_MY_FOR_A", { M: m(a), NAME: a.name, N: n }));
        const p = rint(40, 100),
          u = "tired" === d ? rint(10, 45) : rint(55, 100);
        q(
          "good" === d ? FL_I18N.L("22B_NIGHTLIFE_WE_BOTH_NEEDED_IT") : "tired" === d ? FL_I18N.L("PETS_PLUS_SLOWING_DOWN") : FL_I18N.L("PETS_PLUS_WALKIES"),
          h,
          `<div class="ev-bars nb"><b>${FL_I18N.L("RELATIONSHIPS_AND_YOUR_ENJOYMENT")}</b><i><u style="width:${p}%;background:${barCol(p)}"></u></i><b>${FL_I18N.L("PETS_PLUS_ENJOYMENT", { HIS: i.His })}</b><i><u style="width:${u}%;background:${barCol(u)}"></u></i></div>`,
        );
      },
      ride(t) {
        const a =
            55 +
            0.3 * t.rel -
            0.5 * t.crazy -
            (me(t) ? 20 : 0) +
            (y(t, FL_I18N.L("LIFE_AND_STUBBORN")) ? -15 : 0) +
            rint(-25, 25),
          i = pickR([FL_I18N.L("PETS_PLUS_THE_COUNTRYSIDE"), FL_I18N.L("PETS_PLUS_A_FOREST_TRAIL"), FL_I18N.L("RELATIONSHIPS_AND_THE_BEACH"), FL_I18N.L("PETS_PLUS_THE_RANCH"), FL_I18N.L("PETS_PLUS_A_MOUNTAIN_PATH")]),
          s = a > 45 ? "good" : a > 20 ? "refuse" : "fall",
          r = B(e.ride[s], t, { place: i });
        "good" === s
          ? (G(t, rint(3, 8), rint(3, 8)), fx({ Happiness: 4 }, ""))
          : "refuse" === s
            ? G(t, -rint(0, 3), 0)
            : (j(rint(5, 18)), G(t, -rint(2, 5), 0)),
          say(
            FL_I18N.L("PETS_PLUS_I_WENT_FOR_A_RIDE", { M: m(t), NAME: t.name, VALUE: "fall" === s ? ` ${N(t).He} threw me off.` : "" }),
          ),
          q("good" === s ? FL_I18N.L("PETS_PLUS_GIDDY_UP") : "fall" === s ? FL_I18N.L("PETS_PLUS_THROWN_OFF") : FL_I18N.L("LIFE_AND_NOT_TODAY"), r);
      },
      time(t) {
        const a = Math.random(),
          s =
            me(t) && a < 0.3
              ? ((t) => {
                  const a = t.diseases.find((e) => !e.recovering && !e.remission && "Incubating" !== S(e));
                  if (!a) return null;
                  const i = pickR(w[a.id].sym);
                  return e.symptom[i] ? z(pickR(e.symptom[i]), t).replace(/^My /, "Your ") : null;
                })(t)
              : null,
          r = s
            ? null
            : (y(t, FL_I18N.L("PETS_PLUS_INDEPENDENT")) && a < 0.25) || a < 0.08
              ? "ignore"
              : (t.age / t.lifeSpan > 0.8 || y(t, FL_I18N.L("CEMETERY_LAZY"))) && a < 0.3
                ? "sleep"
                : (t.aggr > 65 || y(t, FL_I18N.L("INVEST_AGGRESSIVE"))) && a < 0.3
                  ? "agitated"
                  : null,
          n = s
            ? `${FL_I18N.L("PETS_PLUS_YOU_SPENT_TIME_WITH_BUT", { NAME: t.name })}<br><br>${s}`
            : B(r ? e.time[r] : e.time[d[i(t)] || FL_I18N.L("PETS_PLUS_EXOTIC")], t);
        "ignore" === r
          ? G(t, rint(0, 2), 0)
          : "agitated" === r
            ? (G(t, -rint(1, 4), -rint(0, 3)), chance(0.3) && (j(rint(1, 6)), V(t)))
            : (G(t, rint(5, 12), rint(4, 10)), fx({ Happiness: 3 }, "")),
          u(t) && W(t, 0.06),
          say(FL_I18N.L("PETS_PLUS_I_SPENT_TIME_WITH_MY", { M: m(t), NAME: t.name })),
          q(petRelTitle(t), n);
      },
      treat(t) {
        const a = N(t),
          s = ((e) =>
            "Snake" === e.species
              ? FL_I18N.L("22B_NIGHTLIFE_A_FROZEN_MOUSE")
              : "Turtle" === e.species
                ? "a strawberry"
                : pickR(h[i(e)] || [FL_I18N.L("22B_NIGHTLIFE_A_TASTY_SNACK")]))(t),
          r = t.diseases.some((e) => w[e.id].sym.includes("appetite") && "Incubating" !== S(e)),
          n = Math.random(),
          o = r ? "sick" : n < 0.6 - t.crazy / 400 ? "good" : n < 0.85 ? "neutral" : "bad",
          c = B(e.treat[o], t, { treat: s }),
          l = "good" === o ? rint(65, 100) : "neutral" === o ? rint(30, 65) : rint(5, 35);
        "good" === o
          ? G(t, rint(5, 10), rint(4, 9))
          : "neutral" === o
            ? G(t, rint(1, 4), rint(1, 3))
            : "bad" === o && (G(t, rint(-2, 2), 0), /nipped|growled/.test(c) && j(rint(0, 2))),
          say(FL_I18N.L("PETS_PLUS_I_GAVE_MY", { M: m(t), NAME: t.name, S: s })),
          q(FL_I18N.L("22B_NIGHTLIFE_JUST_FOR_YOU"), c, O(FL_I18N.L("LIFE_AND_APPRECIATION", { HIS: a.His }), l));
      },
      vet: (e) => oe(e),
      release: (e) =>
        iosConfirm(
          FL_I18N.L("JOBS_AND_CONFIRM"),
          FL_I18N.L("PETS_PLUS_ARE_YOU_SURE_YOU_WANT", { M: m(e), NAME: e.name }),
          () => {
            const t = state.pets.indexOf(e);
            t >= 0 && state.pets.splice(t, 1),
              (e.status = "released"),
              (e.goneAt = state.age),
              D().push(e),
              say(FL_I18N.L("PETS_PLUS_I_RELEASED_MY_INTO_THE", { M: m(e), NAME: e.name })),
              q(FL_I18N.L("PETS_PLUS_BE_FREE"), FL_I18N.L("PETS_PLUS_YOU_RELEASED_INTO_THE_WILD", { NAME: e.name }));
          },
        ),
      return: (e) =>
        iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("PETS_PLUS_ARE_YOU_SURE_YOU_WANT_2", { NAME: e.name }), () => {
          const t = state.pets.indexOf(e);
          t >= 0 && state.pets.splice(t, 1),
            (e.status = "returned"),
            (e.goneAt = state.age),
            D().push(e),
            (state.shelterReturned = state.age),
            say(FL_I18N.L("PETS_PLUS_I_RETURNED_MY_TO_THE", { M: m(e), NAME: e.name })),
            q(FL_I18N.L("RELATIONSHIPS_AND_GOODBYE"), FL_I18N.L("PETS_PLUS_YOU_RETURNED_TO_THE_ANIMAL", { NAME: e.name }));
        }),
      sell(e) {
        if ("family" === e.owner)
          return q(FL_I18N.L("PETS_PLUS_NOT_YOURS"), FL_I18N.L("PETS_PLUS_BELONGS_TO_THE_WHOLE_FAMILY", { NAME: e.name, HIM: N(e).him }));
        const t = N(e),
          a = e.age / e.lifeSpan,
          i = e.diseases.some((e) => e.known && !e.recovering),
          s = Math.max(
            5,
            Math.round(
              (e.price || localPrice(150)) *
                (e.health / 100) *
                Math.max(0.15, 1 - 0.7 * a) *
                (i ? 0.4 : 1) *
                (0.4 + 0.6 * Math.random()),
            ),
          ),
          r = pickR([
            "skater",
            "nurse",
            "retiree",
            FL_I18N.L("JOBS_AND_COLLEGE_STUDENT"),
            "chef",
            "farmer",
            "teacher",
            "trucker",
          ]),
          n = uname(chance(0.5) ? "m" : "f");
        Y(e, {
          icon: "pets/ui-offer.png",
          title: FL_I18N.L("WAR_AND_OFFER"),
          lead: `${FL_I18N.L("PETS_PLUS_A_NAMED_RESPONDS_TO_YOUR", { R: r, N: n, USD: usd(s), M: m(e), NAME: e.name })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          buttons: [
            [
              FL_I18N.L("PETS_PLUS_SELL", { HIM: t.him }),
              () => {
                const t = state.pets.indexOf(e);
                t >= 0 && state.pets.splice(t, 1),
                  (e.status = "sold"),
                  (e.goneAt = state.age),
                  D().push(e),
                  (state.money += s),
                  say(FL_I18N.L("PETS_PLUS_I_SOLD_MY_TO_A", { M: m(e), NAME: e.name, R: r, N: n, USD: usd(s) })),
                  q(FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), FL_I18N.L("PETS_PLUS_YOU_SOLD_TO_A_NAMED", { NAME: e.name, R: r, N: n, USD: usd(s) }));
              },
            ],
            [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => say(FL_I18N.L("PETS_PLUS_I_DECIDED_NOT_TO_SELL", { M: m(e), NAME: e.name }))],
          ],
        });
      },
    };
  petProfile = function (e) {
    T(e);
    const t = e.diseases.filter((e) => e.known).map((e) => `${w[e.id].name} (${P(e)})`);
    petCard(
      petHead(e) +
        `<h4><img src="act/profile.png"><span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
      <table><tbody>${[
          [FL_I18N.L("WAR_AND_NAME"), e.name],
          [FL_I18N.L("MENUS_AND_SPECIES"), e.species],
          [FL_I18N.L("MINING_AND_TYPE"), e.breed],
          [FL_I18N.L("WAR_AND_GENDER_2"), "m" === e.g ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
          [FL_I18N.L("GAME_HTML_AGE"), e.age ? FL_I18N.L("HOUSING_CARS_YEAR", { AGE: e.age, VALUE: e.age > 1 ? "s" : "" }) : petAgeLabel(e)],
          [FL_I18N.L("ACCOUNT_SECURITY_OWNER"), "family" === e.owner ? FL_I18N.L("PETS_PLUS_FAMILY_PET_2") : FL_I18N.L("JOBS_AND_YOU")],
          [FL_I18N.L("MONEY_AND_STATUS_2"), FL_I18N.L("RELATIONSHIPS_AND_LIVES_WITH_YOU")],
          [FL_I18N.L("FAMILY_TREE_PERSONALITY"), e.traits.join(", ")],
          [FL_I18N.L("ACCOUNT_MARKET_CONDITIONS"), t.length ? t.join(", ") : FL_I18N.L("PETS_PLUS_NONE_KNOWN")],
          [FL_I18N.L("HOUSING_CARS_MONTHLY_EXPENSE"), usd(e.expense)],
        ]
          .map(([e, t]) => `<tr><td style="text-align:center;padding-left:0"><b>${e}:</b> ${t}</td></tr>`)
          .join("")}</tbody></table>${petBars(e, !0)}`,
    );
  };
  const he = petBuyCard;
  petBuyCard = function (e, t, a) {
    return "shelter" === t && null != state.shelterReturned
      ? notice(
          FL_I18N.L("LIFE_EVENTS_REJECTED"),
          FL_I18N.L("PETS_PLUS_THE_ANIMAL_SHELTER_HAS_YOU"),
          null,
          !0,
        )
      : ((e.from = t), (e.acquired = state.age), T(e), he.apply(this, arguments));
  };
  const pe = openPets;
  (openPets = function () {
    pe.apply(this, arguments);
    const e = sList.querySelector('[data-pt="horse"]');
    if (!e) return;
    if (!(state.props || []).some((e) => /\bfarm\b/i.test(e.name || "")))
      return (
        (e.querySelector("span").textContent = FL_I18N.L("PETS_PLUS_YOU_NEED_A_FARM_HOUSE")),
        void (e.onclick = (e) => {
          e.stopImmediatePropagation(),
            notice(FL_I18N.L("22B_NIGHTLIFE_HORSE_RANCH"), FL_I18N.L("PETS_PLUS_YOU_NEED_A_FARM_HOUSE_2"), null, !0);
        })
      );
    e.classList.remove("dis"),
      (e.querySelector("span").textContent = FL_I18N.L("PETS_PLUS_BUY_A_HORSE_OR_A")),
      e.insertAdjacentHTML("beforeend", CHEV),
      (e.onclick = (e) => {
        e.stopImmediatePropagation(),
          (function () {
            (sTitle.textContent = FL_I18N.L("PETS_PLUS_HORSE_RANCH")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = openPets);
            const e =
              state.ranchStock && state.ranchStock.age === state.age
                ? state.ranchStock.list
                : (state.ranchStock = {
                    age: state.age,
                    list: PETS.filter((e) => "h" === e.w).map((e) => {
                      const t = makePet(e, "breeder");
                      return (
                        (t.age = rint(2, 12)),
                        (t.price = "Llama" === e.sp ? rint(1500, 6e3) : rint(4e3, 45e3)),
                        (t.expense = Math.round(0.02 * t.price + rint(150, 400))),
                        t
                      );
                    }),
                  }).list;
            (sList.innerHTML =
              `<div class="sec">${FL_I18N.L("ROYALTY_AND_FOR_SALE")}</div>` +
              e
                .map(
                  (e, t) =>
                    `<div class="row" data-hr="${t}"><img src="${petSprite(e)}"><div class="t"><b>${e.name} <em>(${e.breed})</em></b><span class="sal">${usd(e.price)}</span></div>${DOTS}</div>`,
                )
                .join("")),
              (sList.scrollTop = 0),
              sList
                .querySelectorAll("[data-hr]")
                .forEach((t) => (t.onclick = () => petBuyCard(e[+t.dataset.hr], "breeder", e)));
          })();
      });
  }),
    (window.petExtraRows = () =>
      A()
        .map(
          (e) =>
            `<div class="row sm locked dis"><img src="${petSprite(e)}" style="opacity:.5"><div class="t"><b>${e.name} <em>(${e.breed}, missing)</em></b><span>${FL_I18N.L("PETS_PLUS_MISSING_FOR_YEAR", { MAX: Math.max(0, state.age - e.missingSince), VALUE: state.age - e.missingSince == 1 ? "" : "s" })}</span></div></div>`,
        )
        .join("") +
      L()
        .map((e) => {
          const t = state.age - e.diedAt;
          return `<div class="row sm locked dead"><img src="ui/skull-and-bones.png" alt=""><div class="t"><b>${e.name} <em>(${e.breed})</em></b><span>${FL_I18N.L("WAR_AND_DIED", { L: 0 === t ? FL_I18N.L("WAR_AND_THIS_YEAR") : 1 === t ? FL_I18N.L("WAR_AND_1_YEAR_AGO") : FL_I18N.L("PETS_PLUS_YEARS_AGO", { T: t }) })}</span></div></div>`;
        })
        .join("")),
    (window.PET_MED = {
      DIS: w,
      ZOO: v,
      ORIGINAL: b.map((e) => e[0]),
      eligible: k,
      newIllness: U,
      stageOf: S,
      label: P,
      migrate: T,
      killPet: _,
      yearFor: K,
      vetVisit: oe,
      misbehave: J,
      petFight: te,
      escape: ae,
      familyEvent: ne,
      treat: le,
      diagnose: ce,
      treatCost: I,
      examFee: R,
      grp: i,
      missing: A,
      late: L,
      gone: D,
    });
})();
