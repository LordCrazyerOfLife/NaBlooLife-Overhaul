/*
 * [mod] Dragon Ball Z: razas, planetas de origen y textos de introduccion.
 *
 * Se carga en el <head> (antes del script principal) porque New Life y el arranque de la vida
 * leen estos datos antes de que exista dbz/dbz.js.
 *
 * Una vida DBZ nace SIEMPRE en el planeta de su raza y en vez de elegir pais se elige ciudad.
 * Por debajo el juego sigue usando el pais "jp" (moneda, trabajos, nombres de NPC), pero lo que
 * se muestra es el planeta (Planet Vegeta, Earth, Planet Namek, Planet Frieza No. 79).
 */
(() => {
  "use strict";
  if (window.FL_DBZ_WORLD) return;

  // especie del juego -> id de raza (los ids son los que usan los eventos de dbz-events.js)
  const SPECIES = { Saiyan: "saiyan", Earthling: "human", Namekian: "namek", "Frost Demon": "frost" };
  window.FL_DBZ_SPECIES = SPECIES;

  const RACES = {
    saiyan: {
      species: "Saiyan",
      planet: "Planet Vegeta",
      lastName: "Saiya",
      places: [
        "Vegeta City",
        "Royal Palace District",
        "Saiyan Barracks",
        "Elite Academy",
        "Scout Station",
        "Frontier Outpost",
        "Training Wasteland",
        "Southern Crater",
      ],
      names: {
        m: ["Bardock", "Turles", "Tarble", "Paragus", "Shugesh", "Cabba", "Borgos", "Totepo", "Panbukin", "Tora", "Beets", "Zorn", "Kabu", "Leek", "Taro"],
        f: ["Gine", "Fasha", "Seripa", "Celipa", "Kale", "Caulifla", "Cress", "Brasica", "Kiwi", "Nira", "Yamo", "Ruda", "Toma", "Lacy", "Sora"],
      },
      stories: [
        "I was born during a space-pod launch window, and the nurse said my cry shook the incubators.",
        "I was classified low class on the first scouter scan, and my father grunted that every legend starts there.",
        "My mother hid me in the barracks while the elite scouts argued about my power level.",
        "I was born the night the sky turned red, and the elders called it a good omen.",
        "I was born two days before my clan was sent to conquer a new planet.",
        "My father said I was the loudest Saiyan he had ever heard, and he meant it as praise.",
      ],
      jobs: ["an elite scout", "a low-class soldier", "a scouter technician", "a space-pod pilot", "a planet-purge captain", "a barracks cook", "a royal guard", "a battle instructor"],
      news: [
        "King Vegeta announced a new wave of planet conquests.",
        "The Frieza Force raised its tribute from the Saiyan people.",
        "A fleet of space pods left Planet Vegeta for a distant world.",
        "The elite scouts reported record power levels in this year's newborns.",
      ],
      title: "A Saiyan Is Born",
      born: (he, place) =>
        `I was born ${he} in ${place}, on Planet Vegeta. The scouter read my power level at birth: 10. Low class, but a warrior's blood runs in me.`,
      story:
        "Planet Vegeta breeds warriors. Your family is Saiyan, your people judge you by your power level, and every fight you survive makes you stronger. Somewhere ahead, a legend is waiting.",
    },
    human: {
      species: "Earthling",
      planet: "Earth",
      lastName: null, // usa un apellido normal del juego
      places: [
        "West City",
        "East City",
        "North City",
        "South City",
        "Satan City",
        "Ginger Town",
        "Papaya Island",
        "Mount Paozu",
        "Fire Mountain Village",
        "Kame House Island",
        "Capsule Corp District",
        "Orange Star Town",
      ],
      names: null,
      stories: [
        "I was born during a thunderstorm, and my mother swears a strange light crossed the sky.",
        "My father said he knew I would be a fighter the first time I kicked.",
        "I was born in a clinic that had no idea what the world was hiding.",
        "My parents argued about my name for three days and then picked the first one they had written down.",
        "I was born the same week a martial arts tournament came to town.",
        "I was born early, and the doctor said I had a very strong grip for a baby.",
      ],
      jobs: ["a martial arts teacher", "a mechanic", "a capsule technician", "a farmer", "a cook", "a bus driver", "a scientist", "a shopkeeper"],
      news: [
        "A new World Martial Arts Tournament was announced.",
        "A strange light was seen crossing the sky.",
        "Capsule Corporation released a new capsule model.",
        "People in the city were talking about a mysterious fighter.",
      ],
      title: "An Earthling Is Born",
      born: (he, place) =>
        `I was born ${he} in ${place}, on Earth. No tail, no armor, no special blood. Just a kid who is not afraid to get stronger.`,
      story:
        "Earth has no warrior race, but it has heart. Your family is human, you learn fast, and with the right master the Kaioken and your hidden potential are within reach.",
    },
    namek: {
      species: "Namekian",
      planet: "Planet Namek",
      lastName: "Namek",
      places: [
        "Ajisa Village",
        "Elder Guru's Village",
        "Nail's Village",
        "Moori's Village",
        "Frontier Village",
        "Dragon Ball Grove",
        "Blue Grass Plains",
        "Ajisa Springs",
      ],
      names: {
        m: ["Nail", "Cargo", "Tsuno", "Dore", "Neiz", "Saonel", "Katas", "Dende", "Guru", "Orin", "Rafa", "Ton"],
        f: ["Moori", "Nera", "Zuni", "Ela", "Niki", "Dala", "Pura", "Mena", "Suri", "Tala", "Oki", "Naya"],
      },
      stories: [
        "I was born from my parent's mouth in the middle of a quiet storm, the way all Namekians are.",
        "The elder blessed me under the green sky and said my ki felt old and calm.",
        "I was born the day the village's Dragon Ball glowed for the first time in years.",
        "My parent drank water for three days and then I appeared, small and already awake.",
        "I was born while the warriors were away, and the whole village came to watch.",
        "The Great Elder said I would be a warrior, and my parent frowned.",
      ],
      jobs: ["a village elder", "a warrior", "a dragon-ball keeper", "a healer", "a water gatherer", "a scout", "a teacher", "a farmer of Ajisa trees"],
      news: [
        "The elders warned of a shadow moving between the stars.",
        "A new Dragon Ball Grove was planted in the plains.",
        "Every village shared water in the yearly gathering.",
        "A warrior from another village visited to trade stories.",
      ],
      title: "A Namekian Is Born",
      born: (he, place) =>
        `I was born ${he} in ${place}, on Planet Namek. Green skies, green grass and a village that drinks only water. I am small, but I heal fast.`,
      story:
        "Planet Namek is peaceful and its people are tough. Your family is Namekian, you regenerate faster than anyone, and fusion is your road to power.",
    },
    frost: {
      species: "Frost Demon",
      planet: "Planet Frieza No. 79",
      lastName: "Cold",
      places: [
        "Frieza Fortress",
        "Cold Citadel",
        "Arcosian Capital",
        "Ice Moon Colony",
        "Cold Tower",
        "Planet Trade Port",
        "Frozen Harbor",
        "Imperial Dock",
      ],
      names: {
        m: ["Cold", "Cooler", "Frost", "Icer", "Kold", "Berg", "Chill", "Sorbet", "Glacio", "Rimer", "Cryo", "Slushy"],
        f: ["Glacia", "Coola", "Kuriza", "Frosta", "Sleet", "Hail", "Snowa", "Ice", "Polara", "Chilla", "Rimea", "Gelata"],
      },
      stories: [
        "I was born in a ship so cold that the medics had to warm my incubator by hand.",
        "I was born in the tower, and the servants bowed before I even opened my eyes.",
        "The family elders measured my power the day I was born, and nobody dared speak.",
        "I was born the week the empire took a new planet, and they named a moon after me.",
        "My father said my first cry could freeze a small lake, and he smiled for the first time in years.",
        "I was born in the capital while the soldiers saluted a far-off victory.",
      ],
      jobs: ["a planet trader", "a Frieza Force officer", "a royal advisor", "a fleet commander", "a ship engineer", "a scientist of the empire", "a palace guard", "a tax collector"],
      news: [
        "The Frieza Force purchased another planet.",
        "A new fleet left the Arcosian capital.",
        "The empire raised the price of a planet.",
        "A rival race refused to pay tribute and lost its moon.",
      ],
      title: "A Frost Demon Is Born",
      born: (he, place) =>
        `I was born ${he} in ${place}, on Planet Frieza No. 79. My family rules whole planets, and my body will grow through forms most beings never see.`,
      story:
        "The Frost Demons rule space. Your family is Arcosian, your ki is huge from the start, and your body grows by stages until you reach the golden form.",
    },
  };

  const raceId = (species) => SPECIES[species] || null;
  const raceOf = (species) => (raceId(species) ? RACES[raceId(species)] : null);

  window.FL_DBZ_WORLD = {
    races: RACES,
    species: SPECIES,
    raceId,
    // datos de la raza de una especie ("Saiyan" -> {...}) o null si no es de DBZ
    of: raceOf,
    isDbz: (species) => !!raceId(species),
    // codigo de pais que usa el juego por debajo (moneda, trabajos, nombres de NPC)
    country: "jp",
    place: (species) => {
      const r = raceOf(species);
      return r ? r.places[Math.floor(Math.random() * r.places.length)] : null;
    },
    name: (species, g) => {
      const r = raceOf(species);
      if (!r || !r.names) return null;
      const list = r.names[g === "f" ? "f" : "m"];
      return list[Math.floor(Math.random() * list.length)];
    },
    // parrafo de historia de nacimiento (en vez de "random Tinder hookup")
    story: (species) => {
      const r = raceOf(species);
      return r ? r.stories[Math.floor(Math.random() * r.stories.length)] : null;
    },
    job: (species) => {
      const r = raceOf(species);
      return r ? r.jobs[Math.floor(Math.random() * r.jobs.length)] : null;
    },
    // noticias del ano de nacimiento, en el universo de DBZ (en vez de las del mundo real)
    newsHtml: (species) => {
      const r = raceOf(species);
      if (!r) return "";
      const list = r.news.slice().sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
      return list.map((t) => `<p class="news">${t}</p>`).join("");
    },
    flag: "dbz/items/item-03.png", // la esfera de 4 estrellas hace de bandera
    banner: "dbz/banner.png",
    // primer parrafo del log de la vida (en vez de "I was born a male in X, Japan.")
    bornLine: (species, gender, place) => {
      const r = raceOf(species);
      return r ? r.born(`a ${gender === "f" ? "female" : "male"}`, place) : null;
    },
  };
})();
