/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */

// =====================================================================================================
// COUNTRIES
// =====================================================================================================
// Everything about every country, one block per country: its name, capital, cities, the names and looks of
// its people, and its money.
//
// HOW IT FITS IN
//  - A plain <script>, loaded by game.html before the game's own scripts. At the bottom, the builder turns the
//    blocks into the tables the rest of the game reads:
//      COUNTRIES     code -> [name, capital]
//      CITIES        code -> [cities]
//      NAMES_FOR     code -> { m: boys' names, f: girls' names, last: surnames } (or null)
//      COUNTRY_DATA  money (rates, currency codes, symbols) and looks (population mix, regions) for the
//                    Local Currency and Demographics packs; COUNTRY_DATA.symbol is the game's CURRENCY table
//  - The order of the countries matters: a random birth country is picked by its place in this list.
//  - Names and capitals go through localisation keys (L("KEY"), English in
//    localisation/english/country_l_english.yml) so they show translated. City and people's names stay as they are.
//
// ADDING A COUNTRY
//   Copy a block in section 1 and change it. The code is the country's two lowercase letters (ISO 3166-1),
//   and needs a flag picture: unsorted/flags/<code>.png.
//     name, capital   L("KEY") with the English in country_l_english.yml, or plain "text" (then not translated)
//     cities          the places people live
//     people.names    a shared list from section 2 ("arabic", "nordic", ...), "english" for the game's main
//                     list, or the country's own { boys, girls, surnames }. Leave it out for the general names.
//     people.looks    what share of people come from each group (see LOOK GROUPS in section 4); the numbers
//                     don't have to add up to 100. Leave it out to use the region's mix.
//     people.region   one of the regions in section 3
//     money           currency: ISO code, symbol: shown before amounts, perDollar: local money for 1 US dollar,
//                     decimals: false when prices have no cents (yen, won, ...). Leave it out for US dollars.
//
// CONTENTS
//   1. The countries
//   2. Shared name lists
//   3. Regions
//   4. The builder

// =====================================================================================================
// 1. THE COUNTRIES
// =====================================================================================================
window.COUNTRY_LIST = {
  // ---- Andorra -----------------------------------------------------------------------------------------
  ad: {
    name: "Andorra",
    capital: L("COUNTRIES_ANDORRA_LA_VELLA"),
    cities: [
      "Andorra la Vella", "Canillo", "Encamp", "Escaldes-Engordany", "La Massana", "Ordino", "Sant Julià de Lòria",
    ],
    people: {
      names: "hispanic",
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- United Arab Emirates ----------------------------------------------------------------------------
  ae: {
    name: L("COUNTRIES_UNITED_ARAB_EMIRATES"),
    capital: L("COUNTRIES_ABU_DHABI"),
    cities: [
      "Abu Dhabi", "Ajman", "Al Ain", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah", "Umm Al Quwain",
    ],
    people: {
      names: "arabic",
      looks: { southAsian: 40, middleEastern: 20, southeastAsian: 15, eastAsian: 10, african: 5, northernEuropean: 10 },
      region: "Middle East & North Africa",
    },
    money: { currency: "AED", symbol: "\u2068د.إ\u2069 ", perDollar: 3.67 },
  },

  // ---- Afghanistan -------------------------------------------------------------------------------------
  af: {
    name: "Afghanistan",
    capital: "Kabul",
    cities: ["Herat", "Jalalabad", "Kabul", "Kandahar", "Kunduz", "Mazar-i-Sharif"],
    people: {
      names: "persian",
      looks: { middleEastern: 45, southAsian: 40, centralAsian: 12, african: 2, eastAsian: 1 },
      region: "South Asia",
    },
    money: { currency: "AFN", symbol: "\u2068؋\u2069 ", perDollar: 70 },
  },

  // ---- Antigua and Barbuda -----------------------------------------------------------------------------
  ag: {
    name: L("COUNTRIES_ANTIGUA_AND_BARBUDA"),
    capital: L("COUNTRIES_ST_JOHN_S"),
    cities: ["All Saints", "Liberta", "Parham", "St. John's"],
    people: {
      names: {
        boys: ["Andre", "Devon", "Jamal", "Kevon", "Marcus", "Tyrone"],
        girls: ["Alicia", "Darlene", "Keisha", "Monique", "Naomi", "Tricia"],
        surnames: ["Browne", "Charles", "Francis", "Joseph", "Lewis", "Richards"],
      },
      looks: { african: 88, mestizo: 5, northernEuropean: 5, southAsian: 1, pacificIslander: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "XCD", symbol: "EC$", perDollar: 2.7 },
  },

  // ---- Albania -----------------------------------------------------------------------------------------
  al: {
    name: "Albania",
    capital: "Tirana",
    cities: ["Durres", "Fier", "Shkoder", "Tirana", "Vlore"],
    people: {
      names: {
        boys: ["Arben", "Agron", "Besnik", "Dritan", "Edi", "Fatos", "Gentian", "Ilir"],
        girls: ["Aferdita", "Ardita", "Blerta", "Dafina", "Elira", "Fatlinda", "Genta", "Luljeta"],
        surnames: ["Berisha", "Dervishi", "Gashi", "Hoxha", "Krasniqi", "Prifti", "Shehu", "Zogu"],
      },
      looks: { southernEuropean: 88, middleEastern: 4, african: 2, eastAsian: 2, southAsian: 2 },
      region: "Eastern Europe",
    },
    money: { currency: "ALL", symbol: "L ", perDollar: 92 },
  },

  // ---- Armenia -----------------------------------------------------------------------------------------
  am: {
    name: "Armenia",
    capital: "Yerevan",
    cities: ["Gyumri", "Vagharshapat", "Vanadzor", "Yerevan"],
    people: {
      names: {
        boys: ["Armen", "Artur", "Davit", "Gor", "Hayk", "Narek", "Tigran", "Vardan"],
        girls: ["Anahit", "Ani", "Gayane", "Lusine", "Mariam", "Naira", "Tatevik"],
        surnames: ["Grigoryan", "Harutyunyan", "Hovhannisyan", "Khachatryan", "Petrosyan", "Sargsyan"],
      },
      looks: { centralAsian: 92, middleEastern: 4, southernEuropean: 2, eastAsian: 1, african: 1 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "AMD", symbol: "֏", perDollar: 390 },
  },

  // ---- Angola ------------------------------------------------------------------------------------------
  ao: {
    name: "Angola",
    capital: "Luanda",
    cities: ["Benguela", "Cabinda", "Huambo", "Lobito", "Luanda", "Lubango", "Malanje"],
    people: {
      names: "congolese",
      region: "Sub-Saharan Africa",
    },
    money: { currency: "AOA", symbol: "Kz ", perDollar: 830 },
  },

  // ---- Argentina ---------------------------------------------------------------------------------------
  ar: {
    name: "Argentina",
    capital: L("COUNTRIES_BUENOS_AIRES"),
    cities: [
      "Bahía Blanca", "Buenos Aires", "Córdoba", "La Plata", "Mar del Plata", "Mendoza", "Rosario", "Salta",
      "San Miguel de Tucumán", "Santa Fe", "Ushuaia",
    ],
    people: {
      names: "hispanic",
      looks: { northernEuropean: 55, mestizo: 40, indigenous: 2, african: 1, middleEastern: 1, eastAsian: 1 },
      region: "South America",
    },
    money: { currency: "ARS", symbol: "AR$", perDollar: 1000 },
  },

  // ---- Austria -----------------------------------------------------------------------------------------
  at: {
    name: "Austria",
    capital: "Vienna",
    cities: ["Graz", "Innsbruck", "Klagenfurt", "Linz", "Salzburg", "Sankt Pölten", "Vienna", "Villach"],
    people: {
      names: "german",
      looks: { northernEuropean: 85, mestizo: 2, middleEastern: 5, african: 2, southAsian: 2, eastAsian: 2 },
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Australia ---------------------------------------------------------------------------------------
  au: {
    name: "Australia",
    capital: "Canberra",
    cities: [
      "Adelaide", "Brisbane", "Cairns", "Canberra", "Darwin", "Gold Coast", "Hobart", "Melbourne", "Newcastle",
      "Perth", "Sydney", "Townsville", "Wollongong",
    ],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { northernEuropean: 75, eastAsian: 10, southAsian: 5, indigenous: 3, southeastAsian: 3, middleEastern: 2, african: 2, pacificIslander: 2 },
      region: "Oceania",
    },
    money: { currency: "AUD", symbol: "A$", perDollar: 1.52 },
  },

  // ---- Aruba -------------------------------------------------------------------------------------------
  aw: {
    name: "Aruba",
    capital: "Oranjestad",
    cities: ["Noord", "Oranjestad", "Paradera", "San Nicolaas", "Santa Cruz", "Savaneta"],
    people: {
      names: "dutch",
      looks: { mestizo: 55, african: 20, northernEuropean: 15, southAsian: 5, eastAsian: 3, middleEastern: 2 },
      region: "Central America & Caribbean",
    },
    money: { currency: "AWG", symbol: "Afl ", perDollar: 1.79 },
  },

  // ---- Azerbaijan --------------------------------------------------------------------------------------
  az: {
    name: "Azerbaijan",
    capital: "Baku",
    cities: ["Baku", "Ganja", "Mingachevir", "Sumqayit"],
    people: {
      names: {
        boys: ["Ali", "Elvin", "Farid", "Kamran", "Murad", "Nurlan", "Rashad", "Tural"],
        girls: ["Aysel", "Gunel", "Leyla", "Nigar", "Sabina", "Sevinj", "Turkan"],
        surnames: ["Aliyev", "Huseynov", "Mammadov", "Mustafayev", "Rahimov", "Suleymanov"],
      },
      looks: { centralAsian: 88, middleEastern: 6, southAsian: 2, southernEuropean: 2, eastAsian: 1, african: 1 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "AZN", symbol: "₼", perDollar: 1.7 },
  },

  // ---- Bosnia and Herzegovina --------------------------------------------------------------------------
  ba: {
    name: L("WARS_BOSNIA_AND_HERZEGOVINA"),
    capital: "Sarajevo",
    cities: ["Banja Luka", "Mostar", "Sarajevo", "Tuzla", "Zenica"],
    people: {
      names: {
        boys: ["Adnan", "Amar", "Damir", "Edin", "Emir", "Haris", "Kenan", "Tarik"],
        girls: ["Amra", "Emina", "Lejla", "Maja", "Medina", "Selma"],
        surnames: ["Hadzic", "Hodzic", "Imamovic", "Kovacevic", "Mujic", "Salihovic"],
      },
      looks: { northernEuropean: 88, middleEastern: 3, african: 3, eastAsian: 2, southAsian: 2 },
      region: "Eastern Europe",
    },
    money: { currency: "BAM", symbol: "KM ", perDollar: 1.8 },
  },

  // ---- Barbados ----------------------------------------------------------------------------------------
  bb: {
    name: "Barbados",
    capital: "Bridgetown",
    cities: ["Bridgetown", "Holetown", "Oistins", "Speightstown"],
    people: {
      names: {
        boys: ["Andre", "Dario", "Jamal", "Kemar", "Marlon", "Rashid"],
        girls: ["Alicia", "Darlene", "Keisha", "Monique", "Naomi", "Tricia"],
        surnames: ["Alleyne", "Brathwaite", "Clarke", "Griffith", "Holder", "Marshall"],
      },
      looks: { african: 80, mestizo: 10, northernEuropean: 8, southAsian: 1, middleEastern: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "BBD", symbol: "Bds$", perDollar: 2 },
  },

  // ---- Bangladesh --------------------------------------------------------------------------------------
  bd: {
    name: "Bangladesh",
    capital: "Dhaka",
    cities: [
      "Barisal", "Chittagong", "Comilla", "Dhaka", "Khulna", "Mymensingh", "Rajshahi", "Rangpur", "Sylhet",
    ],
    people: {
      names: "southasianmuslim",
      looks: { southAsian: 95, southeastAsian: 3, african: 1, eastAsian: 1 },
      region: "South Asia",
    },
    money: { currency: "BDT", symbol: "৳", perDollar: 118 },
  },

  // ---- Belgium -----------------------------------------------------------------------------------------
  be: {
    name: "Belgium",
    capital: "Brussels",
    cities: ["Antwerp", "Bruges", "Brussels", "Charleroi", "Ghent", "Leuven", "Liège", "Mechelen", "Namur"],
    people: {
      names: "french",
      looks: { northernEuropean: 75, mestizo: 2, middleEastern: 6, african: 4, southAsian: 3, eastAsian: 2, southeastAsian: 2 },
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Burkina Faso ------------------------------------------------------------------------------------
  bf: {
    name: L("COUNTRIES_BURKINA_FASO"),
    capital: "Ouagadougou",
    cities: ["Bobo-Dioulasso", "Koudougou", "Ouagadougou", "Ouahigouya"],
    people: {
      names: {
        boys: ["Abdoulaye", "Boukary", "Cheick", "Issouf", "Moussa", "Oumar"],
        girls: ["Aissata", "Aminata", "Fatoumata", "Kadiatou", "Mariam", "Salimata"],
        surnames: ["Compaore", "Kabore", "Nikiema", "Ouedraogo", "Sawadogo", "Traore"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XOF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Bulgaria ----------------------------------------------------------------------------------------
  bg: {
    name: "Bulgaria",
    capital: "Sofia",
    cities: ["Burgas", "Plovdiv", "Ruse", "Sofia", "Varna"],
    people: {
      names: {
        boys: ["Aleksandar", "Dimitar", "Georgi", "Ivan", "Kaloyan", "Nikolay", "Petar", "Stefan"],
        girls: ["Desislava", "Elena", "Gergana", "Ivana", "Maria", "Radoslava", "Teodora"],
        surnames: ["Dimitrov", "Georgiev", "Ivanov", "Kostov", "Petrov", "Stoyanov"],
      },
      looks: { northernEuropean: 82, mestizo: 2, middleEastern: 6, african: 3, eastAsian: 2, southAsian: 3 },
      region: "Eastern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Bahrain -----------------------------------------------------------------------------------------
  bh: {
    name: "Bahrain",
    capital: "Manama",
    cities: ["Hamad Town", "Manama", "Muharraq", "Riffa"],
    people: {
      names: {
        boys: ["Ahmed", "Ali", "Hassan", "Hussain", "Khalid", "Mohammed", "Salman", "Yusuf"],
        girls: ["Aisha", "Fatima", "Huda", "Layla", "Mariam", "Noor", "Sara", "Zainab"],
        surnames: ["Al-Khalifa", "Al-Mahmood", "Al-Noaimi", "Al-Sayed", "Fakhro", "Kanoo"],
      },
      looks: { middleEastern: 40, southAsian: 35, southeastAsian: 13, african: 7, northernEuropean: 5 },
      region: "Middle East & North Africa",
    },
    money: { currency: "BHD", symbol: "\u2068د.ب\u2069 ", perDollar: 0.376 },
  },

  // ---- Burundi -----------------------------------------------------------------------------------------
  bi: {
    name: "Burundi",
    capital: "Gitega",
    cities: ["Bujumbura", "Gitega", "Muyinga", "Ngozi"],
    people: {
      names: {
        boys: ["Alain", "Bosco", "Dieudonne", "Emile", "Jean", "Pacifique"],
        girls: ["Aline", "Claudine", "Diane", "Esperance", "Francine", "Solange"],
        surnames: ["Bizimana", "Habimana", "Hakizimana", "Manirakiza", "Niyonzima", "Nkurunziza"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "BIF", symbol: "FBu ", perDollar: 2900 },
  },

  // ---- Benin -------------------------------------------------------------------------------------------
  bj: {
    name: "Benin",
    capital: "Cotonou",
    cities: ["Cotonou", "Djougou", "Parakou", "Porto-Novo"],
    people: {
      names: {
        boys: ["Abdoulaye", "Boubacar", "Chabi", "Dossou", "Issiaka", "Koffi"],
        girls: ["Abibatou", "Chantal", "Fatou", "Honorine", "Mariam", "Rachidatou"],
        surnames: ["Adja", "Akplogan", "Dossou", "Hounkpe", "Kouassi", "Soglo"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XOF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Brunei ------------------------------------------------------------------------------------------
  bn: {
    name: "Brunei",
    capital: L("COUNTRIES_BANDAR_SERI_BEGAWAN"),
    cities: ["Bandar Seri Begawan", "Kuala Belait", "Seria", "Tutong"],
    people: {
      names: {
        boys: ["Abdul", "Akmal", "Amirul", "Hafiz", "Haji", "Mohamad", "Nazir", "Zulfadli"],
        girls: ["Amal", "Fatin", "Hazirah", "Norazlin", "Siti", "Zainab"],
        surnames: ["Abdullah", "Hassan", "Ibrahim", "Ismail", "Omar", "Rahman"],
      },
      region: "Southeast Asia",
    },
    money: { currency: "BND", symbol: "B$", perDollar: 1.34 },
  },

  // ---- Bolivia -----------------------------------------------------------------------------------------
  bo: {
    name: "Bolivia",
    capital: L("COUNTRIES_LA_PAZ"),
    cities: [
      "Cochabamba", "El Alto", "La Paz", "Oruro", "Potosí", "Santa Cruz de la Sierra", "Sucre", "Tarija",
    ],
    people: {
      names: "hispanic",
      looks: { indigenous: 45, mestizo: 40, northernEuropean: 14, eastAsian: 1 },
      region: "South America",
    },
    money: { currency: "BOB", symbol: "Bs ", perDollar: 6.9 },
  },

  // ---- Brazil ------------------------------------------------------------------------------------------
  br: {
    name: "Brazil",
    capital: "Brasília",
    cities: [
      "Belém", "Belo Horizonte", "Brasília", "Curitiba", "Fortaleza", "Manaus", "Porto Alegre", "Recife",
      "Rio de Janeiro", "Salvador", "São Paulo",
    ],
    people: {
      names: "brazilian",
      looks: { northernEuropean: 43, mestizo: 45, african: 10, eastAsian: 1.1, indigenous: 0.4, southAsian: 0.5 },
      region: "South America",
    },
    money: { currency: "BRL", symbol: "R$", perDollar: 5.4 },
  },

  // ---- Bahamas -----------------------------------------------------------------------------------------
  bs: {
    name: "Bahamas",
    capital: "Nassau",
    cities: ["Andros Town", "Freeport", "George Town", "Marsh Harbour", "Nassau"],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { african: 85, mestizo: 8, northernEuropean: 5, southAsian: 1, pacificIslander: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "BSD", symbol: "B$", perDollar: 1 },
  },

  // ---- Bhutan ------------------------------------------------------------------------------------------
  bt: {
    name: "Bhutan",
    capital: "Thimphu",
    cities: ["Paro", "Phuntsholing", "Punakha", "Thimphu"],
    people: {
      names: {
        boys: ["Chencho", "Dorji", "Jigme", "Karma", "Kinley", "Tshering"],
        girls: ["Choden", "Dechen", "Kinley", "Pema", "Sonam", "Tshering"],
        surnames: ["Dorji", "Gurung", "Phuntsho", "Rai", "Sherpa", "Wangchuk"],
      },
      region: "South Asia",
    },
    money: { currency: "BTN", symbol: "Nu ", perDollar: 84 },
  },

  // ---- Botswana ----------------------------------------------------------------------------------------
  bw: {
    name: "Botswana",
    capital: "Gaborone",
    cities: ["Francistown", "Gaborone", "Maun", "Molepolole"],
    people: {
      names: {
        boys: ["Boago", "Dikgang", "Kabelo", "Kagiso", "Lebogang", "Thabo"],
        girls: ["Boitumelo", "Gorata", "Kealeboga", "Lesego", "Lorato", "Neo"],
        surnames: ["Dikgole", "Kgosiemang", "Kgosi", "Masire", "Molefe", "Sebina"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "BWP", symbol: "P ", perDollar: 13.6 },
  },

  // ---- Belarus -----------------------------------------------------------------------------------------
  by: {
    name: "Belarus",
    capital: "Minsk",
    cities: ["Gomel", "Grodno", "Minsk", "Mogilev", "Vitebsk"],
    people: {
      names: {
        boys: ["Aliaksandr", "Andrei", "Dzmitry", "Ivan", "Maksim", "Siarhei"],
        girls: ["Alena", "Darya", "Hanna", "Karyna", "Maryna", "Natallia"],
        surnames: ["Ivanou", "Kazlou", "Kavalchuk", "Novikau", "Piatrou", "Sidarovich"],
      },
      looks: { northernEuropean: 88, middleEastern: 3, african: 2, eastAsian: 3, southAsian: 2 },
      region: "Eastern Europe",
    },
    money: { currency: "BYN", symbol: "Br ", perDollar: 3.27 },
  },

  // ---- Belize ------------------------------------------------------------------------------------------
  bz: {
    name: "Belize",
    capital: "Belmopan",
    cities: [
      "Belize City", "Belmopan", "Dangriga", "Orange Walk", "Punta Gorda", "San Ignacio", "San Pedro",
    ],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { mestizo: 50, african: 25, indigenous: 11, northernEuropean: 6, southAsian: 4, eastAsian: 2, middleEastern: 2 },
      region: "Central America & Caribbean",
    },
    money: { currency: "BZD", symbol: "BZ$", perDollar: 2 },
  },

  // ---- Canada ------------------------------------------------------------------------------------------
  ca: {
    name: "Canada",
    capital: "Ottawa",
    cities: [
      "Calgary", "Edmonton", "Halifax", "Hamilton", "Montreal", "Ottawa", "Quebec City", "Regina", "Saskatoon",
      "St. John's", "Toronto", "Vancouver", "Victoria", "Winnipeg",
    ],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { northernEuropean: 63, mestizo: 3.5, african: 4.3, indigenous: 5, eastAsian: 6.5, southAsian: 7, southeastAsian: 3.5, middleEastern: 2, pacificIslander: 1 },
      region: "North America",
    },
    money: { currency: "CAD", symbol: "C$", perDollar: 1.37 },
  },

  // ---- DR Congo ----------------------------------------------------------------------------------------
  cd: {
    name: L("WARS_DR_CONGO"),
    capital: "Kinshasa",
    cities: ["Bukavu", "Goma", "Kananga", "Kinshasa", "Kisangani", "Lubumbashi", "Matadi", "Mbuji-Mayi"],
    people: {
      names: "congolese",
      region: "Sub-Saharan Africa",
    },
    money: { currency: "CDF", symbol: "FC ", perDollar: 2800 },
  },

  // ---- Central African Republic ------------------------------------------------------------------------
  cf: {
    name: L("COUNTRIES_CENTRAL_AFRICAN_REPUBLIC"),
    capital: "Bangui",
    cities: ["Bambari", "Bangui", "Berberati", "Bimbo"],
    people: {
      names: {
        boys: ["Ange", "Blaise", "Cyrille", "Dieudonne", "Faustin", "Jean"],
        girls: ["Aimee", "Clarisse", "Estelle", "Felicite", "Gisele", "Marie"],
        surnames: ["Boganda", "Dacko", "Koyamba", "Massi", "Ndara", "Yakite"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XAF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Republic of the Congo ---------------------------------------------------------------------------
  cg: {
    name: L("COUNTRIES_REPUBLIC_OF_THE_CONGO"),
    capital: "Brazzaville",
    cities: ["Brazzaville", "Dolisie", "Nkayi", "Pointe-Noire"],
    people: {
      names: {
        boys: ["Arsene", "Blaise", "Christian", "Dieudonne", "Emmanuel", "Jean"],
        girls: ["Ange", "Clarisse", "Dorine", "Estelle", "Gisele", "Laure"],
        surnames: ["Bemba", "Lissouba", "Mavoungou", "Nguesso", "Samba", "Tchicaya"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XAF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Switzerland -------------------------------------------------------------------------------------
  ch: {
    name: "Switzerland",
    capital: "Bern",
    cities: [
      "Basel", "Bern", "Geneva", "Lausanne", "Lucerne", "Lugano", "St. Gallen", "Winterthur", "Zurich",
    ],
    people: {
      names: "german",
      looks: { northernEuropean: 78, mestizo: 2, middleEastern: 5, african: 3, southAsian: 3, eastAsian: 3, southeastAsian: 2 },
      region: "Northern Europe",
    },
    money: { currency: "CHF", symbol: "CHF ", perDollar: 0.91 },
  },

  // ---- Côte d'Ivoire -----------------------------------------------------------------------------------
  ci: {
    name: L("COUNTRIES_CO_TE_D_IVOIRE"),
    capital: "Abidjan",
    cities: ["Abidjan", "Bouake", "Daloa", "San-Pedro", "Yamoussoukro"],
    people: {
      names: {
        boys: ["Abdoulaye", "Adama", "Bakary", "Ibrahim", "Mamadou", "Sekou"],
        girls: ["Aissata", "Aminata", "Fatoumata", "Kadiatou", "Mariam", "Rokia"],
        surnames: ["Bamba", "Coulibaly", "Diabate", "Kone", "Kouassi", "Toure"],
      },
      looks: { african: 92, mestizo: 3, northernEuropean: 1, southAsian: 2, eastAsian: 1 },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XOF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Chile -------------------------------------------------------------------------------------------
  cl: {
    name: "Chile",
    capital: "Santiago",
    cities: [
      "Antofagasta", "Concepción", "Iquique", "La Serena", "Puerto Montt", "Punta Arenas", "Santiago", "Temuco",
      "Valparaíso", "Viña del Mar",
    ],
    people: {
      names: "hispanic",
      looks: { northernEuropean: 45, mestizo: 45, indigenous: 8, african: 1, middleEastern: 1 },
      region: "South America",
    },
    money: { currency: "CLP", symbol: "CL$", perDollar: 950, decimals: false },
  },

  // ---- Cameroon ----------------------------------------------------------------------------------------
  cm: {
    name: "Cameroon",
    capital: "Yaounde",
    cities: ["Bamenda", "Douala", "Garoua", "Yaounde"],
    people: {
      names: {
        boys: ["Alain", "Bertrand", "Emile", "Fabrice", "Jean", "Serge"],
        girls: ["Aicha", "Clarisse", "Danielle", "Estelle", "Honorine", "Solange"],
        surnames: ["Abanda", "Biya", "Fouda", "Kamga", "Mbarga", "Ngono"],
      },
      looks: { african: 92, mestizo: 3, northernEuropean: 1, southAsian: 2, middleEastern: 2 },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XAF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- China -------------------------------------------------------------------------------------------
  cn: {
    name: "China",
    capital: "Beijing",
    cities: [
      "Beijing", "Chengdu", "Chongqing", "Guangzhou", "Hangzhou", "Harbin", "Nanjing", "Shanghai", "Shenzhen",
      "Tianjin", "Wuhan", "Xi'an",
    ],
    people: {
      names: "chinese",
      looks: { eastAsian: 98, mestizo: 1, african: 1 },
      region: "East Asia",
    },
    money: { currency: "CNY", symbol: "¥", perDollar: 7.24 },
  },

  // ---- Colombia ----------------------------------------------------------------------------------------
  co: {
    name: "Colombia",
    capital: "Bogotá",
    cities: [
      "Barranquilla", "Bogotá", "Bucaramanga", "Cali", "Cartagena", "Cúcuta", "Manizales", "Medellín", "Pereira",
      "Santa Marta",
    ],
    people: {
      names: "hispanic",
      looks: { mestizo: 55, northernEuropean: 25, african: 12, indigenous: 3, middleEastern: 2, eastAsian: 1, southAsian: 1 },
      region: "South America",
    },
    money: { currency: "COP", symbol: "COL$", perDollar: 4000, decimals: false },
  },

  // ---- Costa Rica --------------------------------------------------------------------------------------
  cr: {
    name: L("FUTBOL_COSTA_RICA"),
    capital: L("COUNTRIES_SAN_JOSE"),
    cities: ["Alajuela", "Cartago", "Heredia", "Liberia", "Limón", "Puntarenas", "San José"],
    people: {
      names: "hispanic",
      looks: { mestizo: 55, northernEuropean: 30, indigenous: 6, african: 6, eastAsian: 2, middleEastern: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "CRC", symbol: "₡", perDollar: 510 },
  },

  // ---- Cuba --------------------------------------------------------------------------------------------
  cu: {
    name: "Cuba",
    capital: "Havana",
    cities: [
      "Camagüey", "Cienfuegos", "Havana", "Holguín", "Matanzas", "Santa Clara", "Santiago de Cuba", "Trinidad",
    ],
    people: {
      names: "hispanic",
      looks: { mestizo: 40, northernEuropean: 35, african: 22, eastAsian: 1, middleEastern: 1, southAsian: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "CUP", symbol: "$MN ", perDollar: 24 },
  },

  // ---- Cabo Verde --------------------------------------------------------------------------------------
  cv: {
    name: L("COUNTRIES_CABO_VERDE"),
    capital: "Praia",
    cities: ["Assomada", "Espargos", "Mindelo", "Praia"],
    people: {
      names: {
        boys: ["Adilson", "Carlos", "Dany", "Edson", "Helder", "Nuno"],
        girls: ["Ana", "Carla", "Djamila", "Edna", "Isabel", "Soraia"],
        surnames: ["Almeida", "Brito", "Cardoso", "Fernandes", "Gomes", "Tavares"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "CVE", symbol: "Esc ", perDollar: 100 },
  },

  // ---- Cyprus ------------------------------------------------------------------------------------------
  cy: {
    name: "Cyprus",
    capital: "Nicosia",
    cities: ["Larnaca", "Limassol", "Nicosia", "Paphos"],
    people: {
      names: {
        boys: ["Andreas", "Christos", "Costas", "Dimitris", "George", "Nikos"],
        girls: ["Andriana", "Christina", "Eleni", "Georgia", "Katerina", "Maria"],
        surnames: ["Andreou", "Christou", "Georgiou", "Ioannou", "Nikolaou", "Papadopoulos"],
      },
      region: "Southern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Czech Republic ----------------------------------------------------------------------------------
  cz: {
    name: L("FUTBOL_CZECH_REPUBLIC"),
    capital: "Prague",
    cities: [
      "Brno", "České Budějovice", "Hradec Králové", "Liberec", "Olomouc", "Ostrava", "Pilsen", "Prague",
    ],
    people: {
      names: "polish",
      looks: { northernEuropean: 93, middleEastern: 2, african: 1.5, eastAsian: 1, southAsian: 1 },
      region: "Eastern Europe",
    },
    money: { currency: "CZK", symbol: "Kč ", perDollar: 23 },
  },

  // ---- Germany -----------------------------------------------------------------------------------------
  de: {
    name: "Germany",
    capital: "Berlin",
    cities: [
      "Berlin", "Bremen", "Cologne", "Dortmund", "Dresden", "Düsseldorf", "Frankfurt", "Hamburg", "Hanover",
      "Leipzig", "Munich", "Nuremberg", "Stuttgart",
    ],
    people: {
      names: "german",
      looks: { northernEuropean: 80, middleEastern: 5.5, eastAsian: 2.5, southAsian: 2, african: 2, mestizo: 3, southeastAsian: 1.5 },
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Djibouti ----------------------------------------------------------------------------------------
  dj: {
    name: "Djibouti",
    capital: L("COUNTRIES_DJIBOUTI_CITY"),
    cities: ["Ali Sabieh", "Arta", "Dikhil", "Djibouti City", "Obock", "Tadjourah"],
    people: {
      names: "arabic",
      region: "Sub-Saharan Africa",
    },
    money: { currency: "DJF", symbol: "Fdj ", perDollar: 177 },
  },

  // ---- Denmark -----------------------------------------------------------------------------------------
  dk: {
    name: "Denmark",
    capital: "Copenhagen",
    cities: ["Aalborg", "Aarhus", "Copenhagen", "Esbjerg", "Kolding", "Odense", "Randers", "Roskilde"],
    people: {
      names: "nordic",
      looks: { northernEuropean: 84, middleEastern: 3, african: 3, eastAsian: 3, southAsian: 3, southeastAsian: 2 },
      region: "Northern Europe",
    },
    money: { currency: "DKK", symbol: "kr ", perDollar: 6.8 },
  },

  // ---- Dominica ----------------------------------------------------------------------------------------
  dm: {
    name: "Dominica",
    capital: "Roseau",
    cities: ["Berekua", "Marigot", "Portsmouth", "Roseau"],
    people: {
      names: {
        boys: ["Andre", "Devon", "Jamal", "Kevon", "Marlon", "Rashid"],
        girls: ["Alicia", "Darlene", "Keisha", "Monique", "Naomi", "Tricia"],
        surnames: ["Alexander", "Charles", "Francis", "Joseph", "Lewis", "Mitchell"],
      },
      looks: { african: 85, mestizo: 8, northernEuropean: 5, indigenous: 1, pacificIslander: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "XCD", symbol: "EC$", perDollar: 2.7 },
  },

  // ---- Dominican Republic ------------------------------------------------------------------------------
  do: {
    name: L("FUTBOL_DOMINICAN_REPUBLIC"),
    capital: L("COUNTRIES_SANTO_DOMINGO"),
    cities: [
      "La Romana", "La Vega", "Puerto Plata", "Punta Cana", "San Cristóbal", "San Pedro de Macorís",
      "Santiago de los Caballeros", "Santo Domingo",
    ],
    people: {
      names: "dominican",
      looks: { mestizo: 45, african: 30, northernEuropean: 20, eastAsian: 1, middleEastern: 1, southAsian: 3 },
      region: "Central America & Caribbean",
    },
    money: { currency: "DOP", symbol: "RD$", perDollar: 59 },
  },

  // ---- Algeria -----------------------------------------------------------------------------------------
  dz: {
    name: "Algeria",
    capital: "Algiers",
    cities: ["Algiers", "Annaba", "Batna", "Blida", "Constantine", "Oran", "Sétif", "Tlemcen"],
    people: {
      names: "arabic",
      looks: { middleEastern: 78, southernEuropean: 5, african: 13, southAsian: 3, eastAsian: 1 },
      region: "Middle East & North Africa",
    },
    money: { currency: "DZD", symbol: "\u2068د.ج\u2069 ", perDollar: 134 },
  },

  // ---- Ecuador -----------------------------------------------------------------------------------------
  ec: {
    name: "Ecuador",
    capital: "Quito",
    cities: ["Ambato", "Cuenca", "Guayaquil", "Loja", "Machala", "Manta", "Portoviejo", "Quito"],
    people: {
      names: "hispanic",
      looks: { mestizo: 60, northernEuropean: 15, indigenous: 15, african: 7, eastAsian: 1, middleEastern: 1 },
      region: "South America",
    },
    money: { currency: "USD", symbol: "US$", perDollar: 1 },
  },

  // ---- Estonia -----------------------------------------------------------------------------------------
  ee: {
    name: "Estonia",
    capital: "Tallinn",
    cities: ["Kuressaare", "Narva", "Pärnu", "Rakvere", "Tallinn", "Tartu", "Viljandi"],
    people: {
      names: "finnish",
      looks: { northernEuropean: 88, middleEastern: 2, african: 2, eastAsian: 3, southAsian: 3 },
      region: "Eastern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Egypt -------------------------------------------------------------------------------------------
  eg: {
    name: "Egypt",
    capital: "Cairo",
    cities: [
      "Alexandria", "Aswan", "Cairo", "Giza", "Hurghada", "Luxor", "Port Said", "Sharm El Sheikh", "Suez",
    ],
    people: {
      names: "arabic",
      looks: { middleEastern: 85, southernEuropean: 5, african: 8, southAsian: 2 },
      region: "Middle East & North Africa",
    },
    money: { currency: "EGP", symbol: "E£", perDollar: 48 },
  },

  // ---- Eritrea -----------------------------------------------------------------------------------------
  er: {
    name: "Eritrea",
    capital: "Asmara",
    cities: ["Asmara", "Assab", "Keren", "Massawa"],
    people: {
      names: {
        boys: ["Aman", "Dawit", "Filmon", "Ghirmay", "Henok", "Yohannes"],
        girls: ["Almaz", "Bethlehem", "Eden", "Freweini", "Helen", "Selam"],
        surnames: ["Abraham", "Gebre", "Kidane", "Mengistu", "Tesfay", "Yohannes"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "ERN", symbol: "Nfk ", perDollar: 15 },
  },

  // ---- Spain -------------------------------------------------------------------------------------------
  es: {
    name: "Spain",
    capital: "Madrid",
    cities: [
      "Barcelona", "Bilbao", "Granada", "Málaga", "Madrid", "Murcia", "Palma", "Seville", "Valencia", "Valladolid",
      "Zaragoza",
    ],
    people: {
      names: "hispanic",
      looks: { southernEuropean: 82, mestizo: 12, middleEastern: 3, african: 1.2, eastAsian: 1, southAsian: 0.4 },
      region: "Southern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Ethiopia ----------------------------------------------------------------------------------------
  et: {
    name: "Ethiopia",
    capital: L("COUNTRIES_ADDIS_ABABA"),
    cities: ["Addis Ababa", "Bahir Dar", "Dire Dawa", "Gondar", "Hawassa", "Jimma", "Mekelle"],
    people: {
      names: "ethiopian",
      looks: { african: 92, middleEastern: 5, southAsian: 2, indigenous: 1 },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "ETB", symbol: "Br ", perDollar: 57 },
  },

  // ---- Finland -----------------------------------------------------------------------------------------
  fi: {
    name: "Finland",
    capital: "Helsinki",
    cities: [
      "Espoo", "Helsinki", "Jyväskylä", "Kuopio", "Lahti", "Oulu", "Rovaniemi", "Tampere", "Turku", "Vantaa",
    ],
    people: {
      names: "finnish",
      looks: { northernEuropean: 90, middleEastern: 2, african: 2, eastAsian: 2, southAsian: 2, southeastAsian: 1 },
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Fiji --------------------------------------------------------------------------------------------
  fj: {
    name: "Fiji",
    capital: "Suva",
    cities: ["Labasa", "Lautoka", "Nadi", "Suva"],
    people: {
      names: {
        boys: ["Apenisa", "Eroni", "Jone", "Manoa", "Peni", "Ratu"],
        girls: ["Adi", "Ana", "Lavenia", "Litia", "Mere", "Salote"],
        surnames: ["Bale", "Cakau", "Koroi", "Matai", "Naidu", "Reddy"],
      },
      region: "Oceania",
    },
    money: { currency: "FJD", symbol: "FJ$", perDollar: 2.25 },
  },

  // ---- Micronesia --------------------------------------------------------------------------------------
  fm: {
    name: "Micronesia",
    capital: "Palikir",
    cities: ["Kolonia", "Palikir", "Tofol", "Weno"],
    people: {
      names: {
        boys: ["Alik", "Berson", "Danny", "Kerson", "Marcus", "Ricky"],
        girls: ["Anita", "Emelia", "Joana", "Maria", "Nena", "Rosel"],
        surnames: ["Aisake", "Falcam", "Hezel", "Killion", "Muritok", "Primo"],
      },
      region: "Pacific Islands",
    },
    money: { currency: "USD", symbol: "$", perDollar: 1 },
  },

  // ---- France ------------------------------------------------------------------------------------------
  fr: {
    name: "France",
    capital: "Paris",
    cities: [
      "Bordeaux", "Lille", "Lyon", "Marseille", "Montpellier", "Nantes", "Nice", "Paris", "Rennes", "Strasbourg",
      "Toulouse",
    ],
    people: {
      names: "french",
      looks: { northernEuropean: 74, mestizo: 4, middleEastern: 9, african: 6.5, eastAsian: 2.2, southAsian: 2, southeastAsian: 1.5 },
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Gabon -------------------------------------------------------------------------------------------
  ga: {
    name: "Gabon",
    capital: "Libreville",
    cities: ["Franceville", "Libreville", "Oyem", "Port-Gentil"],
    people: {
      names: {
        boys: ["Alain", "Brice", "Christian", "Didier", "Emmanuel", "Jean"],
        girls: ["Aimee", "Clarisse", "Dorothee", "Estelle", "Gisele", "Marie"],
        surnames: ["Bongo", "Mba", "Moussavou", "Ndong", "Nguema", "Ondimba"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XAF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- United Kingdom ----------------------------------------------------------------------------------
  gb: {
    name: L("COUNTRIES_UNITED_KINGDOM"),
    capital: "London",
    cities: [
      "Belfast", "Birmingham", "Bristol", "Cardiff", "Edinburgh", "Glasgow", "Leeds", "Liverpool", "London",
      "Manchester", "Newcastle", "Nottingham", "Sheffield",
    ],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { northernEuropean: 82, african: 3.5, southAsian: 5.5, mestizo: 2.5, eastAsian: 2.2, middleEastern: 2, southeastAsian: 1.5, pacificIslander: 0.3 },
      region: "Northern Europe",
    },
    money: { currency: "GBP", symbol: "£", perDollar: 0.79 },
  },

  // ---- Grenada -----------------------------------------------------------------------------------------
  gd: {
    name: "Grenada",
    capital: L("COUNTRIES_ST_GEORGE_S"),
    cities: ["Gouyave", "Grenville", "Hillsborough", "St. George's"],
    people: {
      names: {
        boys: ["Andre", "Devon", "Jamal", "Kevon", "Marlon", "Rashid"],
        girls: ["Alicia", "Darlene", "Keisha", "Monique", "Naomi", "Tricia"],
        surnames: ["Alexander", "Charles", "Francis", "Joseph", "Lewis", "Mitchell"],
      },
      looks: { african: 85, mestizo: 9, northernEuropean: 4, southAsian: 1, pacificIslander: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "XCD", symbol: "EC$", perDollar: 2.7 },
  },

  // ---- Georgia -----------------------------------------------------------------------------------------
  ge: {
    name: "Georgia",
    capital: "Tbilisi",
    cities: ["Batumi", "Gori", "Kutaisi", "Poti", "Rustavi", "Tbilisi", "Zugdidi"],
    people: {
      names: "georgian",
      looks: { centralAsian: 90, middleEastern: 5, southernEuropean: 3, eastAsian: 1, african: 1 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "GEL", symbol: "₾", perDollar: 2.7 },
  },

  // ---- Ghana -------------------------------------------------------------------------------------------
  gh: {
    name: "Ghana",
    capital: "Accra",
    cities: ["Accra", "Kumasi", "Sekondi-Takoradi", "Tamale"],
    people: {
      names: {
        boys: ["Kofi", "Kwabena", "Kwaku", "Kwame", "Kojo", "Yaw"],
        girls: ["Abena", "Adwoa", "Akosua", "Ama", "Efua", "Yaa"],
        surnames: ["Adjei", "Agyemang", "Asante", "Boateng", "Mensah", "Osei"],
      },
      looks: { african: 95, mestizo: 2, northernEuropean: 2, southAsian: 1 },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "GHS", symbol: "₵", perDollar: 15 },
  },

  // ---- The Gambia --------------------------------------------------------------------------------------
  gm: {
    name: L("COUNTRIES_THE_GAMBIA"),
    capital: "Banjul",
    cities: ["Bakau", "Banjul", "Brikama", "Serekunda"],
    people: {
      names: {
        boys: ["Abdoulie", "Alieu", "Bakary", "Ebrima", "Lamin", "Momodou"],
        girls: ["Awa", "Fatou", "Isatou", "Kaddijatou", "Mariama", "Ramatoulie"],
        surnames: ["Bah", "Camara", "Ceesay", "Jallow", "Jammeh", "Touray"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "GMD", symbol: "D ", perDollar: 70 },
  },

  // ---- Guinea ------------------------------------------------------------------------------------------
  gn: {
    name: "Guinea",
    capital: "Conakry",
    cities: ["Conakry", "Kankan", "Kindia", "Nzerekore"],
    people: {
      names: {
        boys: ["Abdoulaye", "Alpha", "Boubacar", "Ibrahima", "Mamadou", "Moussa"],
        girls: ["Aissata", "Aminata", "Fatoumata", "Kadiatou", "Mariama", "Rokia"],
        surnames: ["Bah", "Barry", "Camara", "Conde", "Diallo", "Toure"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "GNF", symbol: "FG ", perDollar: 8600, decimals: false },
  },

  // ---- Equatorial Guinea -------------------------------------------------------------------------------
  gq: {
    name: L("COUNTRIES_EQUATORIAL_GUINEA"),
    capital: "Malabo",
    cities: ["Bata", "Ebeiyin", "Malabo", "Mongomo"],
    people: {
      names: {
        boys: ["Baltasar", "Benito", "Constantino", "Esteban", "Joaquin", "Teodoro"],
        girls: ["Ana", "Beatriz", "Esperanza", "Felicidad", "Ines", "Maria"],
        surnames: ["Asumu", "Mangue", "Ndong", "Nguema", "Obiang", "Ondo"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XAF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Greece ------------------------------------------------------------------------------------------
  gr: {
    name: "Greece",
    capital: "Athens",
    cities: [
      "Athens", "Heraklion", "Ioannina", "Larissa", "Patras", "Piraeus", "Rhodes", "Thessaloniki", "Volos",
    ],
    people: {
      names: "greek",
      looks: { southernEuropean: 88, mestizo: 2, middleEastern: 4, african: 2, eastAsian: 1, southAsian: 2 },
      region: "Southern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Guatemala ---------------------------------------------------------------------------------------
  gt: {
    name: "Guatemala",
    capital: L("COUNTRIES_GUATEMALA_CITY"),
    cities: [
      "Antigua Guatemala", "Chichicastenango", "Cobán", "Escuintla", "Flores", "Guatemala City", "Huehuetenango",
      "Quetzaltenango",
    ],
    people: {
      names: "hispanic",
      looks: { mestizo: 45, indigenous: 40, northernEuropean: 12, african: 2, eastAsian: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "GTQ", symbol: "Q", perDollar: 7.7 },
  },

  // ---- Guinea-Bissau -----------------------------------------------------------------------------------
  gw: {
    name: "Guinea-Bissau",
    capital: "Bissau",
    cities: ["Bafata", "Bissau", "Bissora", "Gabu"],
    people: {
      names: {
        boys: ["Abdu", "Bacar", "Braima", "Carlos", "Ibraima", "Mamadu"],
        girls: ["Aissatu", "Aminata", "Binta", "Fatu", "Mariama", "Sani"],
        surnames: ["Balde", "Djalo", "Embalo", "Mane", "Sa", "Vieira"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XOF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Guyana ------------------------------------------------------------------------------------------
  gy: {
    name: "Guyana",
    capital: "Georgetown",
    cities: ["Anna Regina", "Bartica", "Georgetown", "Lethem", "Linden", "New Amsterdam"],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { southAsian: 40, african: 30, mestizo: 20, indigenous: 10 },
      region: "South America",
    },
    money: { currency: "GYD", symbol: "G$", perDollar: 209 },
  },

  // ---- Hong Kong ---------------------------------------------------------------------------------------
  hk: {
    name: L("COUNTRIES_HONG_KONG"),
    capital: L("COUNTRIES_HONG_KONG"),
    cities: ["Aberdeen", "Hong Kong", "Kowloon", "Sha Tin", "Tsuen Wan", "Tuen Mun", "Yuen Long"],
    people: {
      names: "chinese",
      looks: { eastAsian: 92, southeastAsian: 5, pacificIslander: 1, mestizo: 2 },
      region: "East Asia",
    },
    money: { currency: "HKD", symbol: "HK$", perDollar: 7.8 },
  },

  // ---- Honduras ----------------------------------------------------------------------------------------
  hn: {
    name: "Honduras",
    capital: "Tegucigalpa",
    cities: ["Choloma", "La Ceiba", "San Pedro Sula", "Tegucigalpa"],
    people: {
      names: {
        boys: ["Carlos", "Daniel", "Edwin", "Jose", "Juan", "Luis"],
        girls: ["Ana", "Carmen", "Gabriela", "Karen", "Maria", "Rosa"],
        surnames: ["Aguilar", "Castillo", "Flores", "Garcia", "Hernandez", "Martinez"],
      },
      looks: { mestizo: 60, northernEuropean: 20, indigenous: 15, african: 3, eastAsian: 1, middleEastern: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "HNL", symbol: "L ", perDollar: 24.7 },
  },

  // ---- Croatia -----------------------------------------------------------------------------------------
  hr: {
    name: "Croatia",
    capital: "Zagreb",
    cities: ["Dubrovnik", "Osijek", "Pula", "Rijeka", "Šibenik", "Split", "Zadar", "Zagreb"],
    people: {
      names: "southslavic",
      looks: { northernEuropean: 88, middleEastern: 3, african: 3, eastAsian: 2, southAsian: 2 },
      region: "Eastern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Haiti -------------------------------------------------------------------------------------------
  ht: {
    name: "Haiti",
    capital: "Port-au-Prince",
    cities: ["Cap-Haïtien", "Gonaïves", "Jacmel", "Jérémie", "Les Cayes", "Port-au-Prince", "Saint-Marc"],
    people: {
      names: "caribbean",
      looks: { african: 92, mestizo: 6, northernEuropean: 2 },
      region: "Central America & Caribbean",
    },
    money: { currency: "HTG", symbol: "G ", perDollar: 132 },
  },

  // ---- Hungary -----------------------------------------------------------------------------------------
  hu: {
    name: "Hungary",
    capital: "Budapest",
    cities: ["Budapest", "Debrecen", "Eger", "Győr", "Miskolc", "Pécs", "Szeged", "Székesfehérvár"],
    people: {
      names: "romanian",
      looks: { northernEuropean: 92, middleEastern: 2, african: 2, eastAsian: 1, southAsian: 1 },
      region: "Eastern Europe",
    },
    money: { currency: "HUF", symbol: "Ft ", perDollar: 360 },
  },

  // ---- Indonesia ---------------------------------------------------------------------------------------
  id: {
    name: "Indonesia",
    capital: "Jakarta",
    cities: [
      "Bandung", "Bekasi", "Denpasar", "Jakarta", "Makassar", "Medan", "Palembang", "Semarang", "Surabaya",
      "Yogyakarta",
    ],
    people: {
      names: "malay",
      looks: { southeastAsian: 88, eastAsian: 8, mestizo: 2, southAsian: 1, african: 1 },
      region: "Southeast Asia",
    },
    money: { currency: "IDR", symbol: "Rp ", perDollar: 15800, decimals: false },
  },

  // ---- Ireland -----------------------------------------------------------------------------------------
  ie: {
    name: "Ireland",
    capital: "Dublin",
    cities: ["Cork", "Drogheda", "Dublin", "Galway", "Kilkenny", "Limerick", "Sligo", "Waterford"],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { northernEuropean: 92, mestizo: 2, african: 1, southAsian: 1.5, eastAsian: 1.5, middleEastern: 1, southeastAsian: 0.5 },
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Israel ------------------------------------------------------------------------------------------
  il: {
    name: "Israel",
    capital: "Jerusalem",
    cities: [
      "Ashdod", "Be'er Sheva", "Eilat", "Haifa", "Jerusalem", "Netanya", "Rishon LeZion", "Tel Aviv",
    ],
    people: {
      names: "hebrew",
      looks: { southernEuropean: 30, middleEastern: 25, northernEuropean: 25, african: 9, centralAsian: 5, eastAsian: 4, southAsian: 1 },
      region: "Middle East & North Africa",
    },
    money: { currency: "ILS", symbol: "₪", perDollar: 3.7 },
  },

  // ---- India -------------------------------------------------------------------------------------------
  in: {
    name: "India",
    capital: L("COUNTRIES_NEW_DELHI"),
    cities: [
      "Ahmedabad", "Bangalore", "Chennai", "Hyderabad", "Jaipur", "Kolkata", "Lucknow", "Mumbai", "New Delhi",
      "Pune", "Surat",
    ],
    people: {
      names: "indian",
      looks: { southAsian: 82, middleEastern: 6, african: 5, southeastAsian: 4, eastAsian: 2, northernEuropean: 1 },
      region: "South Asia",
    },
    money: { currency: "INR", symbol: "₹", perDollar: 84 },
  },

  // ---- Iraq --------------------------------------------------------------------------------------------
  iq: {
    name: "Iraq",
    capital: "Baghdad",
    cities: ["Baghdad", "Basra", "Erbil", "Karbala", "Kirkuk", "Mosul", "Najaf", "Sulaymaniyah"],
    people: {
      names: "arabic",
      looks: { middleEastern: 70, southAsian: 8, centralAsian: 10, african: 8, eastAsian: 2 },
      region: "Middle East & North Africa",
    },
    money: { currency: "IQD", symbol: "\u2068ع.د\u2069 ", perDollar: 1310 },
  },

  // ---- Iran --------------------------------------------------------------------------------------------
  ir: {
    name: "Iran",
    capital: "Tehran",
    cities: ["Isfahan", "Karaj", "Mashhad", "Qom", "Shiraz", "Tabriz", "Tehran", "Yazd"],
    people: {
      names: "persian",
      looks: { middleEastern: 60, centralAsian: 30, southernEuropean: 5, southAsian: 3, african: 1, eastAsian: 1 },
      region: "Middle East & North Africa",
    },
    money: { currency: "IRR", symbol: "\u2068﷼\u2069 ", perDollar: 42000, decimals: false },
  },

  // ---- Iceland -----------------------------------------------------------------------------------------
  is: {
    name: "Iceland",
    capital: "Reykjavik",
    cities: ["Akureyri", "Hafnarfjordur", "Kopavogur", "Reykjavik"],
    people: {
      names: {
        boys: ["Aron", "Bjorn", "Einar", "Gunnar", "Jon", "Magnus"],
        girls: ["Anna", "Elin", "Gudrun", "Helga", "Kristin", "Sigridur"],
        surnames: ["Bjornsson", "Einarsson", "Gunnarsson", "Jonsson", "Magnusson", "Olafsson"],
      },
      looks: { northernEuropean: 92, middleEastern: 2, african: 1, eastAsian: 2, southAsian: 1, southeastAsian: 1 },
      region: "Northern Europe",
    },
    money: { currency: "ISK", symbol: "kr ", perDollar: 138 },
  },

  // ---- Italy -------------------------------------------------------------------------------------------
  it: {
    name: "Italy",
    capital: "Rome",
    cities: [
      "Bari", "Bologna", "Florence", "Genoa", "Milan", "Naples", "Palermo", "Rome", "Turin", "Venice", "Verona",
    ],
    people: {
      names: "italian",
      looks: { southernEuropean: 85, mestizo: 6, middleEastern: 4, african: 2, eastAsian: 1.5, southAsian: 1 },
      region: "Southern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Jamaica -----------------------------------------------------------------------------------------
  jm: {
    name: "Jamaica",
    capital: "Kingston",
    cities: [
      "Kingston", "Mandeville", "May Pen", "Montego Bay", "Negril", "Ocho Rios", "Port Antonio", "Spanish Town",
    ],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { african: 88, mestizo: 5, southAsian: 3, eastAsian: 1, northernEuropean: 1, middleEastern: 1, pacificIslander: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "JMD", symbol: "J$", perDollar: 157 },
  },

  // ---- Jordan ------------------------------------------------------------------------------------------
  jo: {
    name: "Jordan",
    capital: "Amman",
    cities: ["Amman", "Aqaba", "Irbid", "Jerash", "Madaba", "Salt", "Zarqa"],
    people: {
      names: "arabic",
      looks: { middleEastern: 80, centralAsian: 5, african: 6, southAsian: 5, eastAsian: 2 },
      region: "Middle East & North Africa",
    },
    money: { currency: "JOD", symbol: "\u2068د.ا\u2069 ", perDollar: 0.71 },
  },

  // ---- Japan -------------------------------------------------------------------------------------------
  jp: {
    name: "Japan",
    capital: "Tokyo",
    cities: [
      "Fukuoka", "Hiroshima", "Kobe", "Kyoto", "Nagoya", "Naha", "Osaka", "Sapporo", "Sendai", "Tokyo", "Yokohama",
    ],
    people: {
      names: "japanese",
      looks: { eastAsian: 97, african: 1, pacificIslander: 1, southeastAsian: 1 },
      region: "East Asia",
    },
    money: { currency: "JPY", symbol: "¥", perDollar: 156, decimals: false },
  },

  // ---- Kenya -------------------------------------------------------------------------------------------
  ke: {
    name: "Kenya",
    capital: "Nairobi",
    cities: ["Eldoret", "Kisumu", "Lamu", "Malindi", "Mombasa", "Nairobi", "Nakuru", "Thika"],
    people: {
      names: "eastafrican",
      looks: { african: 92, mestizo: 3, southAsian: 3, northernEuropean: 1, eastAsian: 1 },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "KES", symbol: "KSh ", perDollar: 129 },
  },

  // ---- Kyrgyzstan --------------------------------------------------------------------------------------
  kg: {
    name: "Kyrgyzstan",
    capital: "Bishkek",
    cities: ["Bishkek", "Jalal-Abad", "Karakol", "Osh"],
    people: {
      names: {
        boys: ["Azamat", "Bakyt", "Dastan", "Erlan", "Kubanychbek", "Nurlan"],
        girls: ["Aigerim", "Aizada", "Chinara", "Gulnara", "Meerim", "Zarina"],
        surnames: ["Abdrakhmanov", "Isakov", "Japarov", "Mambetov", "Osmonov", "Ryskulov"],
      },
      looks: { centralAsian: 82, middleEastern: 8, eastAsian: 6, southAsian: 2, northernEuropean: 2 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "KGS", symbol: "сом ", perDollar: 87 },
  },

  // ---- Cambodia ----------------------------------------------------------------------------------------
  kh: {
    name: "Cambodia",
    capital: L("COUNTRIES_PHNOM_PENH"),
    cities: ["Battambang", "Phnom Penh", "Siem Reap", "Sihanoukville"],
    people: {
      names: {
        boys: ["Borey", "Chan", "Dara", "Kim", "Makara", "Rithy", "Sothea", "Vichet"],
        girls: ["Bopha", "Chamroeun", "Dany", "Kunthea", "Maly", "Sophea"],
        surnames: ["Chan", "Chea", "Heng", "Khun", "Kim", "Sok"],
      },
      region: "Southeast Asia",
    },
    money: { currency: "KHR", symbol: "៛", perDollar: 4100, decimals: false },
  },

  // ---- Kiribati ----------------------------------------------------------------------------------------
  ki: {
    name: "Kiribati",
    capital: L("COUNTRIES_SOUTH_TARAWA"),
    cities: ["Betio", "Bikenibeu", "South Tarawa", "Tabwakea"],
    people: {
      names: {
        boys: ["Alik", "Ben", "David", "John", "Marcus", "Peter"],
        girls: ["Anita", "Emelia", "Joana", "Maria", "Nena", "Rosel"],
        surnames: ["Atani", "Berina", "Iote", "Kaiea", "Maamau", "Tito"],
      },
      region: "Pacific Islands",
    },
    money: { currency: "AUD", symbol: "A$", perDollar: 1.5 },
  },

  // ---- Comoros -----------------------------------------------------------------------------------------
  km: {
    name: "Comoros",
    capital: "Moroni",
    cities: ["Domoni", "Fomboni", "Moroni", "Mutsamudu"],
    people: {
      names: {
        boys: ["Abdou", "Ahmed", "Ali", "Anzoumane", "Ibrahim", "Said"],
        girls: ["Amina", "Fatima", "Hadidja", "Mariama", "Nafissata", "Salama"],
        surnames: ["Abdallah", "Ahmed", "Ali", "Hassani", "Madi", "Mohamed"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "KMF", symbol: "CF ", perDollar: 450, decimals: false },
  },

  // ---- Saint Kitts and Nevis ---------------------------------------------------------------------------
  kn: {
    name: L("COUNTRIES_SAINT_KITTS_AND_NEVIS"),
    capital: "Basseterre",
    cities: ["Basseterre", "Cayon", "Charlestown", "Sandy Point Town"],
    people: {
      names: {
        boys: ["Andre", "Devon", "Jamal", "Kevon", "Marlon", "Rashid"],
        girls: ["Alicia", "Darlene", "Keisha", "Monique", "Naomi", "Tricia"],
        surnames: ["Browne", "Charles", "Francis", "Joseph", "Lewis", "Richards"],
      },
      looks: { african: 88, mestizo: 6, northernEuropean: 4, southAsian: 1, pacificIslander: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "XCD", symbol: "EC$", perDollar: 2.7 },
  },

  // ---- North Korea -------------------------------------------------------------------------------------
  kp: {
    name: L("MAIL_SCAMS_NORTH_KOREA"),
    capital: "Pyongyang",
    cities: ["Chongjin", "Hamhung", "Nampo", "Pyongyang", "Wonsan"],
    people: {
      names: {
        boys: ["Chol", "Hyon", "Il-sung", "Jong", "Kwang", "Min", "Ryong", "Sung"],
        girls: ["Hye", "Jong", "Mi", "Ok", "Su", "Yong"],
        surnames: ["Choe", "Han", "Jang", "Kim", "Pak", "Ri"],
      },
      looks: { eastAsian: 99, southeastAsian: 1 },
      region: "East Asia",
    },
    money: { currency: "KPW", symbol: "₩", perDollar: 900 },
  },

  // ---- South Korea -------------------------------------------------------------------------------------
  kr: {
    name: L("FUTBOL_SOUTH_KOREA"),
    capital: "Seoul",
    cities: ["Busan", "Daegu", "Daejeon", "Gwangju", "Incheon", "Jeju", "Seoul", "Suwon", "Ulsan"],
    people: {
      names: "korean",
      looks: { eastAsian: 97, african: 1, pacificIslander: 1, southeastAsian: 1 },
      region: "East Asia",
    },
    money: { currency: "KRW", symbol: "₩", perDollar: 1330, decimals: false },
  },

  // ---- Kuwait ------------------------------------------------------------------------------------------
  kw: {
    name: "Kuwait",
    capital: L("COUNTRIES_KUWAIT_CITY"),
    cities: ["Ahmadi", "Fahaheel", "Hawalli", "Jahra", "Kuwait City", "Salmiya"],
    people: {
      names: "arabic",
      looks: { middleEastern: 38, southAsian: 35, southeastAsian: 14, african: 6, northernEuropean: 7 },
      region: "Middle East & North Africa",
    },
    money: { currency: "KWD", symbol: "\u2068د.ك\u2069 ", perDollar: 0.31 },
  },

  // ---- Kazakhstan --------------------------------------------------------------------------------------
  kz: {
    name: "Kazakhstan",
    capital: "Astana",
    cities: ["Aktobe", "Almaty", "Astana", "Atyrau", "Karaganda", "Pavlodar", "Shymkent", "Taraz"],
    people: {
      names: "russian",
      looks: { centralAsian: 65, northernEuropean: 20, eastAsian: 10, southAsian: 3, middleEastern: 2 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "KZT", symbol: "₸", perDollar: 480 },
  },

  // ---- Laos --------------------------------------------------------------------------------------------
  la: {
    name: "Laos",
    capital: "Vientiane",
    cities: ["Luang Prabang", "Pakse", "Savannakhet", "Vientiane"],
    people: {
      names: {
        boys: ["Bounthavy", "Khamla", "Phan", "Seng", "Somchai", "Thong"],
        girls: ["Bounmy", "Chan", "Keo", "Maly", "Noy", "Vieng"],
        surnames: ["Bounyaseng", "Keomany", "Phommasone", "Sayaseng", "Sisombath", "Vongphachanh"],
      },
      region: "Southeast Asia",
    },
    money: { currency: "LAK", symbol: "₭", perDollar: 21000, decimals: false },
  },

  // ---- Lebanon -----------------------------------------------------------------------------------------
  lb: {
    name: "Lebanon",
    capital: "Beirut",
    cities: ["Baalbek", "Beirut", "Byblos", "Jounieh", "Sidon", "Tripoli", "Tyre", "Zahle"],
    people: {
      names: "arabic",
      looks: { middleEastern: 65, southernEuropean: 10, southAsian: 5, centralAsian: 5, african: 5, eastAsian: 5 },
      region: "Middle East & North Africa",
    },
    money: { currency: "LBP", symbol: "L£", perDollar: 89500, decimals: false },
  },

  // ---- Saint Lucia -------------------------------------------------------------------------------------
  lc: {
    name: L("COUNTRIES_SAINT_LUCIA"),
    capital: "Castries",
    cities: ["Castries", "Gros Islet", "Soufriere", "Vieux Fort"],
    people: {
      names: {
        boys: ["Andre", "Devon", "Jamal", "Kevon", "Marlon", "Rashid"],
        girls: ["Alicia", "Darlene", "Keisha", "Monique", "Naomi", "Tricia"],
        surnames: ["Alexander", "Charles", "Francis", "Joseph", "Lewis", "Mitchell"],
      },
      looks: { african: 82, mestizo: 10, northernEuropean: 5, southAsian: 2, pacificIslander: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "XCD", symbol: "EC$", perDollar: 2.7 },
  },

  // ---- Liechtenstein -----------------------------------------------------------------------------------
  li: {
    name: "Liechtenstein",
    capital: "Vaduz",
    cities: ["Balzers", "Schaan", "Triesen", "Vaduz"],
    people: {
      names: {
        boys: ["Andreas", "Christoph", "Daniel", "Fabian", "Lukas", "Markus"],
        girls: ["Andrea", "Claudia", "Daniela", "Julia", "Katharina", "Laura"],
        surnames: ["Frick", "Hasler", "Kindle", "Marxer", "Meier", "Vogt"],
      },
      region: "Northern Europe",
    },
    money: { currency: "CHF", symbol: "CHF ", perDollar: 0.91 },
  },

  // ---- Sri Lanka ---------------------------------------------------------------------------------------
  lk: {
    name: L("COUNTRIES_SRI_LANKA"),
    capital: "Colombo",
    cities: ["Colombo", "Galle", "Jaffna", "Kandy", "Kotte"],
    people: {
      names: {
        boys: ["Ashan", "Dinesh", "Kasun", "Lakshan", "Nuwan", "Ruwan"],
        girls: ["Anusha", "Dilani", "Ishara", "Kaushalya", "Nadeesha", "Sanduni"],
        surnames: ["Bandara", "Dissanayake", "Fernando", "Jayasuriya", "Perera", "Silva"],
      },
      looks: { southAsian: 82, middleEastern: 8, african: 8, southeastAsian: 1, northernEuropean: 1 },
      region: "South Asia",
    },
    money: { currency: "LKR", symbol: "Rs ", perDollar: 300 },
  },

  // ---- Liberia -----------------------------------------------------------------------------------------
  lr: {
    name: "Liberia",
    capital: "Monrovia",
    cities: ["Buchanan", "Gbarnga", "Kakata", "Monrovia"],
    people: {
      names: {
        boys: ["Abraham", "Emmanuel", "Francis", "George", "James", "Samuel"],
        girls: ["Abigail", "Comfort", "Esther", "Grace", "Josephine", "Mary"],
        surnames: ["Bility", "Cooper", "Doe", "Freeman", "Johnson", "Kollie"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "LRD", symbol: "L$", perDollar: 190 },
  },

  // ---- Lesotho -----------------------------------------------------------------------------------------
  ls: {
    name: "Lesotho",
    capital: "Maseru",
    cities: ["Hlotse", "Mafeteng", "Maseru", "Teyateyaneng"],
    people: {
      names: {
        boys: ["Katleho", "Lebohang", "Molapo", "Nkosi", "Thabo", "Tseliso"],
        girls: ["Kelebohile", "Lerato", "Nthabiseng", "Palesa", "Refiloe", "Thato"],
        surnames: ["Letsie", "Mahlangu", "Mofolo", "Mokhele", "Moshoeshoe", "Seboka"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "LSL", symbol: "L ", perDollar: 18 },
  },

  // ---- Lithuania ---------------------------------------------------------------------------------------
  lt: {
    name: "Lithuania",
    capital: "Vilnius",
    cities: ["Kaunas", "Klaipeda", "Siauliai", "Vilnius"],
    people: {
      names: {
        boys: ["Andrius", "Dainius", "Darius", "Gediminas", "Jonas", "Mantas"],
        girls: ["Austeja", "Gabija", "Ieva", "Jurate", "Kristina", "Ruta"],
        surnames: ["Jankauskas", "Kazlauskas", "Petrauskas", "Stankevicius", "Vasiliauskas", "Zukauskas"],
      },
      looks: { northernEuropean: 94, middleEastern: 2, african: 1, eastAsian: 1, southAsian: 1 },
      region: "Eastern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Luxembourg --------------------------------------------------------------------------------------
  lu: {
    name: "Luxembourg",
    capital: L("COUNTRIES_LUXEMBOURG_CITY"),
    cities: ["Differdange", "Dudelange", "Esch-sur-Alzette", "Luxembourg City"],
    people: {
      names: {
        boys: ["Antoine", "Claude", "Jean", "Laurent", "Marc", "Nicolas"],
        girls: ["Anne", "Claire", "Isabelle", "Laura", "Marie", "Sophie"],
        surnames: ["Hoffmann", "Muller", "Schmit", "Schroeder", "Wagner", "Weber"],
      },
      looks: { northernEuropean: 70, mestizo: 2, middleEastern: 6, african: 4, southAsian: 5, eastAsian: 5, southeastAsian: 3 },
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Latvia ------------------------------------------------------------------------------------------
  lv: {
    name: "Latvia",
    capital: "Riga",
    cities: ["Daugavpils", "Jelgava", "Liepaja", "Riga"],
    people: {
      names: {
        boys: ["Andris", "Arturs", "Gints", "Janis", "Kaspars", "Martins"],
        girls: ["Agnese", "Dace", "Ilze", "Inese", "Liene", "Zane"],
        surnames: ["Berzins", "Kalnins", "Ozols", "Rozitis", "Silins", "Vanags"],
      },
      looks: { northernEuropean: 88, middleEastern: 2, african: 2, eastAsian: 3, southAsian: 3 },
      region: "Eastern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Libya -------------------------------------------------------------------------------------------
  ly: {
    name: "Libya",
    capital: "Tripoli",
    cities: ["Benghazi", "Misrata", "Sabha", "Tripoli"],
    people: {
      names: {
        boys: ["Ahmed", "Ali", "Hassan", "Ibrahim", "Khalid", "Mohammed"],
        girls: ["Aisha", "Fatima", "Huda", "Layla", "Mariam", "Noor"],
        surnames: ["al-Barasi", "al-Gaddafi", "al-Misrati", "Gaddafi", "Haftar", "Senussi"],
      },
      looks: { middleEastern: 72, southernEuropean: 4, african: 20, southAsian: 3, eastAsian: 1 },
      region: "Middle East & North Africa",
    },
    money: { currency: "LYD", symbol: "\u2068ل.د\u2069 ", perDollar: 4.8 },
  },

  // ---- Morocco -----------------------------------------------------------------------------------------
  ma: {
    name: "Morocco",
    capital: "Rabat",
    cities: [
      "Agadir", "Casablanca", "Chefchaouen", "Fez", "Marrakesh", "Meknes", "Rabat", "Tangier", "Tetouan",
    ],
    people: {
      names: "arabic",
      looks: { middleEastern: 78, southernEuropean: 4, african: 14, southAsian: 3, eastAsian: 1 },
      region: "Middle East & North Africa",
    },
    money: { currency: "MAD", symbol: "\u2068د.م.\u2069 ", perDollar: 9.9 },
  },

  // ---- Monaco ------------------------------------------------------------------------------------------
  mc: {
    name: "Monaco",
    capital: "Monaco",
    cities: ["La Condamine", "Monaco", "Monte Carlo", "Fontvieille", "Moneghetti"],
    people: {
      names: "french",
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Moldova -----------------------------------------------------------------------------------------
  md: {
    name: "Moldova",
    capital: "Chisinau",
    cities: ["Balti", "Cahul", "Chisinau", "Tiraspol"],
    people: {
      names: {
        boys: ["Alexandru", "Andrei", "Constantin", "Ion", "Mihai", "Sergiu"],
        girls: ["Ana", "Cristina", "Elena", "Irina", "Maria", "Tatiana"],
        surnames: ["Ceban", "Ciobanu", "Grosu", "Lungu", "Munteanu", "Rusu"],
      },
      looks: { northernEuropean: 85, mestizo: 3, middleEastern: 2, african: 2, eastAsian: 2, southAsian: 4 },
      region: "Eastern Europe",
    },
    money: { currency: "MDL", symbol: "L ", perDollar: 18 },
  },

  // ---- Montenegro --------------------------------------------------------------------------------------
  me: {
    name: "Montenegro",
    capital: "Podgorica",
    cities: ["Budva", "Herceg Novi", "Niksic", "Podgorica"],
    people: {
      names: {
        boys: ["Aleksandar", "Andrija", "Bojan", "Dejan", "Ivan", "Nikola"],
        girls: ["Ana", "Ivana", "Jelena", "Katarina", "Maja", "Sara"],
        surnames: ["Djukanovic", "Ivanovic", "Jovanovic", "Knezevic", "Markovic", "Vukovic"],
      },
      region: "Eastern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Madagascar --------------------------------------------------------------------------------------
  mg: {
    name: "Madagascar",
    capital: "Antananarivo",
    cities: ["Antananarivo", "Antsirabe", "Fianarantsoa", "Toamasina"],
    people: {
      names: {
        boys: ["Andry", "Fetra", "Hery", "Jean", "Lova", "Mamy"],
        girls: ["Aina", "Fanja", "Hasina", "Lalaina", "Miora", "Nomena"],
        surnames: ["Andrianarisoa", "Rakoto", "Randrianasolo", "Rasoanaivo", "Razafindrakoto"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "MGA", symbol: "Ar ", perDollar: 4600, decimals: false },
  },

  // ---- Marshall Islands --------------------------------------------------------------------------------
  mh: {
    name: L("COUNTRIES_MARSHALL_ISLANDS"),
    capital: "Majuro",
    cities: ["Ebeye", "Jaluit", "Majuro", "Wotje"],
    people: {
      names: {
        boys: ["Alik", "Bok", "Jemi", "Lometo", "Markus", "Riklon"],
        girls: ["Aib", "Ebon", "Jini", "Lejinta", "Maria", "Nelly"],
        surnames: ["Aisek", "Kaisha", "Kamkam", "Milne", "Reimers", "Saimon"],
      },
      region: "Pacific Islands",
    },
    money: { currency: "USD", symbol: "$", perDollar: 1 },
  },

  // ---- North Macedonia ---------------------------------------------------------------------------------
  mk: {
    name: L("COUNTRIES_NORTH_MACEDONIA"),
    capital: "Skopje",
    cities: ["Bitola", "Kumanovo", "Ohrid", "Skopje"],
    people: {
      names: {
        boys: ["Aleksandar", "Andrej", "Dimitar", "Goran", "Ilija", "Nikola"],
        girls: ["Ana", "Biljana", "Elena", "Ivana", "Katerina", "Marija"],
        surnames: ["Angelovski", "Dimitrov", "Ivanovski", "Jovanov", "Kostov", "Petrov"],
      },
      looks: { northernEuropean: 85, middleEastern: 4, african: 4, eastAsian: 2, southAsian: 3 },
      region: "Eastern Europe",
    },
    money: { currency: "MKD", symbol: "ден ", perDollar: 56 },
  },

  // ---- Mali --------------------------------------------------------------------------------------------
  ml: {
    name: "Mali",
    capital: "Bamako",
    cities: ["Bamako", "Mopti", "Segou", "Sikasso"],
    people: {
      names: {
        boys: ["Abdoulaye", "Boubacar", "Cheick", "Ibrahima", "Mamadou", "Moussa"],
        girls: ["Aissata", "Aminata", "Fatoumata", "Kadiatou", "Mariam", "Oumou"],
        surnames: ["Cisse", "Coulibaly", "Diarra", "Keita", "Konate", "Toure"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XOF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Myanmar -----------------------------------------------------------------------------------------
  mm: {
    name: "Myanmar",
    capital: "Yangon",
    cities: ["Mandalay", "Mawlamyine", "Naypyidaw", "Yangon"],
    people: {
      names: {
        boys: ["Aung", "Hlaing", "Kyaw", "Min", "Myint", "Soe"],
        girls: ["Aye", "Hla", "Khin", "May", "Moe", "Thandar"],
        surnames: ["Aung", "Hlaing", "Khine", "Kyaw", "Maung", "Win"],
      },
      region: "Southeast Asia",
    },
    money: { currency: "MMK", symbol: "K ", perDollar: 2100, decimals: false },
  },

  // ---- Mongolia ----------------------------------------------------------------------------------------
  mn: {
    name: "Mongolia",
    capital: "Ulaanbaatar",
    cities: ["Choibalsan", "Darkhan", "Erdenet", "Khovd", "Mörön", "Ulaanbaatar"],
    people: {
      names: "mongolian",
      looks: { eastAsian: 85, centralAsian: 8, northernEuropean: 5, african: 1 },
      region: "East Asia",
    },
    money: { currency: "MNT", symbol: "₮", perDollar: 3400 },
  },

  // ---- Mauritania --------------------------------------------------------------------------------------
  mr: {
    name: "Mauritania",
    capital: "Nouakchott",
    cities: ["Kiffa", "Nouadhibou", "Nouakchott", "Rosso"],
    people: {
      names: {
        boys: ["Ahmed", "Brahim", "Cheikh", "Mohamed", "Moustapha", "Saleh"],
        girls: ["Aicha", "Aminetou", "Fatimetou", "Khadijetou", "Mariem", "Zeinebou"],
        surnames: ["Abdallahi", "Brahim", "Cheikh", "Mohamed", "Saleh", "Sidya"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "MRU", symbol: "UM ", perDollar: 40 },
  },

  // ---- Malta -------------------------------------------------------------------------------------------
  mt: {
    name: "Malta",
    capital: "Valletta",
    cities: ["Birkirkara", "Mosta", "Sliema", "Valletta"],
    people: {
      names: {
        boys: ["Aaron", "Andrea", "Clayton", "Daniel", "Joseph", "Luke"],
        girls: ["Abigail", "Chantelle", "Elena", "Francesca", "Maria", "Rachel"],
        surnames: ["Abela", "Attard", "Borg", "Camilleri", "Farrugia", "Vella"],
      },
      region: "Southern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Mauritius ---------------------------------------------------------------------------------------
  mu: {
    name: "Mauritius",
    capital: L("COUNTRIES_PORT_LOUIS"),
    cities: ["Beau Bassin-Rose Hill", "Curepipe", "Port Louis", "Vacoas-Phoenix"],
    people: {
      names: {
        boys: ["Arvin", "Deepak", "Jean", "Kevin", "Naresh", "Rajesh"],
        girls: ["Anju", "Asha", "Marie", "Nalini", "Priya", "Reshma"],
        surnames: ["Appadoo", "Bhujun", "Gopal", "Kistnen", "Mootoo", "Ramkissoon"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "MUR", symbol: "Rs ", perDollar: 46 },
  },

  // ---- Maldives ----------------------------------------------------------------------------------------
  mv: {
    name: "Maldives",
    capital: "Male",
    cities: ["Addu City", "Fuvahmulah", "Kulhudhuffushi", "Male"],
    people: {
      names: {
        boys: ["Ahmed", "Ali", "Hassan", "Ibrahim", "Ismail", "Mohamed"],
        girls: ["Aishath", "Aminath", "Fathimath", "Mariyam", "Nazima", "Zeenath"],
        surnames: ["Abdul", "Adam", "Hassan", "Ibrahim", "Latheef", "Moosa"],
      },
      region: "South Asia",
    },
    money: { currency: "MVR", symbol: "Rf ", perDollar: 15.4 },
  },

  // ---- Malawi ------------------------------------------------------------------------------------------
  mw: {
    name: "Malawi",
    capital: "Lilongwe",
    cities: ["Blantyre", "Lilongwe", "Mzuzu", "Zomba"],
    people: {
      names: {
        boys: ["Blessings", "Chikondi", "Davie", "Gift", "Isaac", "Madalitso"],
        girls: ["Alinafe", "Chikondi", "Grace", "Kondwani", "Mercy", "Thandiwe"],
        surnames: ["Banda", "Chirwa", "Kamanga", "Mhango", "Mwale", "Phiri"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "MWK", symbol: "MK ", perDollar: 1750 },
  },

  // ---- Mexico ------------------------------------------------------------------------------------------
  mx: {
    name: "Mexico",
    capital: L("FAMILY_TREE_MEXICO_CITY"),
    cities: [
      "Acapulco", "Cancún", "Guadalajara", "León", "Mérida", "Mexico City", "Monterrey", "Oaxaca", "Puebla",
      "Tijuana", "Veracruz",
    ],
    people: {
      names: "hispanic",
      looks: { mestizo: 60, indigenous: 20, northernEuropean: 15, african: 2, eastAsian: 1, middleEastern: 1, southAsian: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "MXN", symbol: "MX$", perDollar: 18.5 },
  },

  // ---- Malaysia ----------------------------------------------------------------------------------------
  my: {
    name: "Malaysia",
    capital: L("COUNTRIES_KUALA_LUMPUR"),
    cities: [
      "George Town", "Ipoh", "Johor Bahru", "Kota Kinabalu", "Kuala Lumpur", "Kuching", "Malacca", "Shah Alam",
    ],
    people: {
      names: "malay",
      looks: { southeastAsian: 65, eastAsian: 22, southAsian: 7, african: 3, indigenous: 2, northernEuropean: 1 },
      region: "Southeast Asia",
    },
    money: { currency: "MYR", symbol: "RM ", perDollar: 4.7 },
  },

  // ---- Mozambique --------------------------------------------------------------------------------------
  mz: {
    name: "Mozambique",
    capital: "Maputo",
    cities: ["Beira", "Maputo", "Matola", "Nampula"],
    people: {
      names: {
        boys: ["Alberto", "Armando", "Carlos", "Domingos", "Fernando", "Pedro"],
        girls: ["Ana", "Celia", "Esperanca", "Isabel", "Lucia", "Maria"],
        surnames: ["Chissano", "Macamo", "Machava", "Mondlane", "Nhaca", "Sitoe"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "MZN", symbol: "MT ", perDollar: 64 },
  },

  // ---- Namibia -----------------------------------------------------------------------------------------
  na: {
    name: "Namibia",
    capital: "Windhoek",
    cities: ["Oshakati", "Swakopmund", "Walvis Bay", "Windhoek"],
    people: {
      names: {
        boys: ["Andreas", "David", "Erastus", "Johannes", "Lukas", "Martin"],
        girls: ["Anna", "Elizabeth", "Hilma", "Maria", "Martha", "Selma"],
        surnames: ["Amutenya", "Hamutenya", "Iipinge", "Kaapama", "Nangolo", "Shilongo"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "NAD", symbol: "N$", perDollar: 18 },
  },

  // ---- Niger -------------------------------------------------------------------------------------------
  ne: {
    name: "Niger",
    capital: "Niamey",
    cities: ["Agadez", "Maradi", "Niamey", "Zinder"],
    people: {
      names: {
        boys: ["Abdoulaye", "Boubacar", "Hamidou", "Ibrahim", "Issoufou", "Moussa"],
        girls: ["Aissata", "Aminata", "Fatima", "Hadiza", "Mariama", "Zeinabou"],
        surnames: ["Abdou", "Hamani", "Issoufou", "Mahamadou", "Oumarou", "Salifou"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XOF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Nigeria -----------------------------------------------------------------------------------------
  ng: {
    name: "Nigeria",
    capital: "Abuja",
    cities: ["Abuja", "Benin City", "Enugu", "Ibadan", "Kaduna", "Kano", "Lagos", "Port Harcourt"],
    people: {
      names: "nigerian",
      looks: { african: 96, mestizo: 1, northernEuropean: 1, eastAsian: 1, southAsian: 1 },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "NGN", symbol: "₦", perDollar: 1600 },
  },

  // ---- Nicaragua ---------------------------------------------------------------------------------------
  ni: {
    name: "Nicaragua",
    capital: "Managua",
    cities: ["Bluefields", "Chinandega", "Estelí", "Granada", "León", "Managua", "Masaya", "Matagalpa"],
    people: {
      names: "hispanic",
      looks: { mestizo: 60, northernEuropean: 20, indigenous: 15, african: 3, eastAsian: 1, middleEastern: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "NIO", symbol: "C$", perDollar: 36.8 },
  },

  // ---- Netherlands -------------------------------------------------------------------------------------
  nl: {
    name: "Netherlands",
    capital: "Amsterdam",
    cities: [
      "Amsterdam", "Eindhoven", "Groningen", "Haarlem", "Maastricht", "Nijmegen", "Rotterdam", "The Hague",
      "Utrecht",
    ],
    people: {
      names: "dutch",
      looks: { northernEuropean: 76, mestizo: 2, middleEastern: 5, african: 4, southAsian: 3, eastAsian: 3, southeastAsian: 3 },
      region: "Northern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Norway ------------------------------------------------------------------------------------------
  no: {
    name: "Norway",
    capital: "Oslo",
    cities: ["Bergen", "Bodø", "Drammen", "Kristiansand", "Oslo", "Stavanger", "Tromsø", "Trondheim"],
    people: {
      names: "nordic",
      looks: { northernEuropean: 85, middleEastern: 3, african: 2, eastAsian: 3, southAsian: 3, southeastAsian: 2 },
      region: "Northern Europe",
    },
    money: { currency: "NOK", symbol: "kr ", perDollar: 10.6 },
  },

  // ---- Nepal -------------------------------------------------------------------------------------------
  np: {
    name: "Nepal",
    capital: "Kathmandu",
    cities: ["Bharatpur", "Biratnagar", "Birgunj", "Butwal", "Kathmandu", "Lalitpur", "Pokhara"],
    people: {
      names: "indian",
      looks: { southAsian: 70, eastAsian: 15, indigenous: 8, middleEastern: 3, african: 2, southeastAsian: 2 },
      region: "South Asia",
    },
    money: { currency: "NPR", symbol: "Rs ", perDollar: 133 },
  },

  // ---- Nauru -------------------------------------------------------------------------------------------
  nr: {
    name: "Nauru",
    capital: "Yaren",
    cities: ["Aiwo", "Anabar", "Denigomodu", "Yaren"],
    people: {
      names: {
        boys: ["Alik", "Baron", "David", "Jarden", "Markus", "Peter"],
        girls: ["Ana", "Elisa", "Jini", "Maria", "Nena", "Rosel"],
        surnames: ["Adam", "Dowiyogo", "Harris", "Keke", "Kun", "Scotty"],
      },
      region: "Pacific Islands",
    },
    money: { currency: "AUD", symbol: "A$", perDollar: 1.5 },
  },

  // ---- New Zealand -------------------------------------------------------------------------------------
  nz: {
    name: L("INVEST_NEW_ZEALAND"),
    capital: "Wellington",
    cities: [
      "Auckland", "Christchurch", "Dunedin", "Hamilton", "Napier", "Nelson", "Queenstown", "Rotorua", "Tauranga",
      "Wellington",
    ],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { northernEuropean: 70, indigenous: 17, eastAsian: 12, southAsian: 4, pacificIslander: 3, southeastAsian: 2, african: 2, middleEastern: 1 },
      region: "Oceania",
    },
    money: { currency: "NZD", symbol: "NZ$", perDollar: 1.66 },
  },

  // ---- Oman --------------------------------------------------------------------------------------------
  om: {
    name: "Oman",
    capital: "Muscat",
    cities: ["Muscat", "Nizwa", "Salalah", "Sohar"],
    people: {
      names: {
        boys: ["Ahmed", "Ali", "Hamad", "Hassan", "Khalid", "Mohammed"],
        girls: ["Aisha", "Fatima", "Huda", "Layla", "Mariam", "Noor"],
        surnames: ["al-Balushi", "al-Harthy", "al-Hinai", "al-Lawati", "al-Maskari", "al-Saadi"],
      },
      looks: { middleEastern: 45, southAsian: 35, southeastAsian: 10, african: 6, northernEuropean: 4 },
      region: "Middle East & North Africa",
    },
    money: { currency: "OMR", symbol: "\u2068ر.ع.\u2069 ", perDollar: 0.385 },
  },

  // ---- Panama ------------------------------------------------------------------------------------------
  pa: {
    name: "Panama",
    capital: L("COUNTRIES_PANAMA_CITY"),
    cities: [
      "Bocas del Toro", "Chitré", "Colón", "David", "La Chorrera", "Panama City", "Santiago de Veraguas",
    ],
    people: {
      names: "hispanic",
      looks: { mestizo: 55, northernEuropean: 25, indigenous: 8, african: 8, eastAsian: 3, southAsian: 1 },
      region: "Central America & Caribbean",
    },
    money: { currency: "USD", symbol: "B/. ", perDollar: 1 },
  },

  // ---- Peru --------------------------------------------------------------------------------------------
  pe: {
    name: "Peru",
    capital: "Lima",
    cities: ["Arequipa", "Chiclayo", "Cusco", "Huancayo", "Iquitos", "Lima", "Piura", "Puno", "Trujillo"],
    people: {
      names: "hispanic",
      looks: { mestizo: 48, indigenous: 30, northernEuropean: 12, african: 4, eastAsian: 1, middleEastern: 1, southAsian: 2 },
      region: "South America",
    },
    money: { currency: "PEN", symbol: "S/ ", perDollar: 3.75 },
  },

  // ---- Papua New Guinea --------------------------------------------------------------------------------
  pg: {
    name: L("COUNTRIES_PAPUA_NEW_GUINEA"),
    capital: L("COUNTRIES_PORT_MORESBY"),
    cities: ["Alotau", "Goroka", "Kokopo", "Lae", "Madang", "Mount Hagen", "Port Moresby", "Wewak"],
    people: {
      names: "pacific",
      region: "Oceania",
    },
    money: { currency: "PGK", symbol: "K ", perDollar: 3.9 },
  },

  // ---- Philippines -------------------------------------------------------------------------------------
  ph: {
    name: "Philippines",
    capital: "Manila",
    cities: [
      "Bacolod", "Baguio", "Cagayan de Oro", "Cebu City", "Davao City", "Iloilo City", "Manila", "Quezon City",
      "Zamboanga City",
    ],
    people: {
      names: "filipino",
      looks: { southeastAsian: 92, eastAsian: 3, mestizo: 3, northernEuropean: 1, pacificIslander: 1 },
      region: "Southeast Asia",
    },
    money: { currency: "PHP", symbol: "₱", perDollar: 57 },
  },

  // ---- Pakistan ----------------------------------------------------------------------------------------
  pk: {
    name: "Pakistan",
    capital: "Islamabad",
    cities: [
      "Faisalabad", "Hyderabad", "Islamabad", "Karachi", "Lahore", "Multan", "Peshawar", "Quetta", "Rawalpindi",
    ],
    people: {
      names: "southasianmuslim",
      looks: { southAsian: 85, middleEastern: 8, centralAsian: 5, african: 2 },
      region: "South Asia",
    },
    money: { currency: "PKR", symbol: "₨", perDollar: 278 },
  },

  // ---- Poland ------------------------------------------------------------------------------------------
  pl: {
    name: "Poland",
    capital: "Warsaw",
    cities: [
      "Białystok", "Gdańsk", "Katowice", "Kraków", "Łódź", "Lublin", "Poznań", "Szczecin", "Warsaw", "Wrocław",
    ],
    people: {
      names: "polish",
      looks: { northernEuropean: 94, middleEastern: 2, african: 1, eastAsian: 1, southAsian: 1 },
      region: "Eastern Europe",
    },
    money: { currency: "PLN", symbol: "zł ", perDollar: 4 },
  },

  // ---- Puerto Rico -------------------------------------------------------------------------------------
  pr: {
    name: L("COUNTRIES_PUERTO_RICO"),
    capital: L("BIZEMPIRE_SAN_JUAN"),
    cities: ["Arecibo", "Bayamón", "Caguas", "Carolina", "Guaynabo", "Mayagüez", "Ponce", "San Juan"],
    people: {
      names: "hispanic",
      looks: { mestizo: 35, northernEuropean: 32, african: 25, eastAsian: 1, middleEastern: 1, southAsian: 6 },
      region: "Central America & Caribbean",
    },
    money: { currency: "USD", symbol: "US$", perDollar: 1 },
  },

  // ---- Palestine ---------------------------------------------------------------------------------------
  ps: {
    name: "Palestine",
    capital: "Ramallah",
    cities: ["Bethlehem", "Gaza City", "Hebron", "Nablus", "Ramallah"],
    people: {
      names: {
        boys: ["Ahmed", "Ali", "Hassan", "Ibrahim", "Khalil", "Mohammed"],
        girls: ["Aisha", "Fatima", "Huda", "Layla", "Mariam", "Noor"],
        surnames: ["Abbas", "Barghouti", "Hamdan", "Haniyeh", "Ibrahim", "Khalil"],
      },
      looks: { middleEastern: 90, african: 5, centralAsian: 3, southAsian: 1, eastAsian: 1 },
      region: "Middle East & North Africa",
    },
    money: { currency: "ILS", symbol: "₪", perDollar: 3.75 },
  },

  // ---- Portugal ----------------------------------------------------------------------------------------
  pt: {
    name: "Portugal",
    capital: "Lisbon",
    cities: ["Aveiro", "Braga", "Coimbra", "Faro", "Funchal", "Guimarães", "Lisbon", "Porto", "Setúbal"],
    people: {
      names: "portuguese",
      looks: { southernEuropean: 84, mestizo: 4, african: 6, eastAsian: 1, southAsian: 2, middleEastern: 2 },
      region: "Southern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Palau -------------------------------------------------------------------------------------------
  pw: {
    name: "Palau",
    capital: "Ngerulmud",
    cities: ["Airai", "Koror", "Meyungs", "Ngerulmud"],
    people: {
      names: {
        boys: ["Alik", "Ben", "Jemi", "Marcus", "Ricky", "Sione"],
        girls: ["Anita", "Emelia", "Joana", "Maria", "Nena", "Rosel"],
        surnames: ["Adelbai", "Etpison", "Iechad", "Kloulchad", "Remengesau", "Saburo"],
      },
      region: "Pacific Islands",
    },
    money: { currency: "USD", symbol: "$", perDollar: 1 },
  },

  // ---- Paraguay ----------------------------------------------------------------------------------------
  py: {
    name: "Paraguay",
    capital: "Asunción",
    cities: [
      "Asunción", "Ciudad del Este", "Concepción", "Encarnación", "Luque", "Pedro Juan Caballero", "San Lorenzo",
    ],
    people: {
      names: "hispanic",
      looks: { mestizo: 70, northernEuropean: 20, indigenous: 5, african: 2, eastAsian: 1 },
      region: "South America",
    },
    money: { currency: "PYG", symbol: "₲", perDollar: 7300, decimals: false },
  },

  // ---- Qatar -------------------------------------------------------------------------------------------
  qa: {
    name: "Qatar",
    capital: "Doha",
    cities: ["Al Khor", "Al Rayyan", "Al Wakrah", "Doha", "Dukhan", "Lusail", "Mesaieed"],
    people: {
      names: "arabic",
      looks: { middleEastern: 40, southAsian: 35, southeastAsian: 12, african: 6, northernEuropean: 7 },
      region: "Middle East & North Africa",
    },
    money: { currency: "QAR", symbol: "\u2068ر.ق\u2069 ", perDollar: 3.64 },
  },

  // ---- Romania -----------------------------------------------------------------------------------------
  ro: {
    name: "Romania",
    capital: "Bucharest",
    cities: [
      "Brașov", "Bucharest", "Cluj-Napoca", "Constanța", "Craiova", "Iași", "Oradea", "Sibiu", "Timișoara",
    ],
    people: {
      names: "romanian",
      looks: { northernEuropean: 88, mestizo: 2, middleEastern: 2, african: 2, eastAsian: 2, southAsian: 2 },
      region: "Eastern Europe",
    },
    money: { currency: "RON", symbol: "lei ", perDollar: 4.6 },
  },

  // ---- Serbia ------------------------------------------------------------------------------------------
  rs: {
    name: "Serbia",
    capital: "Belgrade",
    cities: ["Belgrade", "Kragujevac", "Niš", "Novi Sad", "Subotica", "Zrenjanin"],
    people: {
      names: "southslavic",
      looks: { northernEuropean: 85, middleEastern: 3, african: 3, eastAsian: 3, southAsian: 3 },
      region: "Eastern Europe",
    },
    money: { currency: "RSD", symbol: "дин. ", perDollar: 108 },
  },

  // ---- Russia ------------------------------------------------------------------------------------------
  ru: {
    name: "Russia",
    capital: "Moscow",
    cities: [
      "Kazan", "Moscow", "Nizhny Novgorod", "Novosibirsk", "Omsk", "Saint Petersburg", "Samara", "Sochi",
      "Vladivostok", "Yekaterinburg",
    ],
    people: {
      names: "russian",
      looks: { northernEuropean: 80, centralAsian: 6, middleEastern: 3, african: 2, eastAsian: 2, indigenous: 2, southeastAsian: 1 },
      region: "Eastern Europe",
    },
    money: { currency: "RUB", symbol: "₽", perDollar: 92 },
  },

  // ---- Rwanda ------------------------------------------------------------------------------------------
  rw: {
    name: "Rwanda",
    capital: "Kigali",
    cities: ["Butare", "Gisenyi", "Kigali", "Ruhengeri"],
    people: {
      names: {
        boys: ["Bosco", "Claude", "Emmanuel", "Eric", "Jean", "Samuel"],
        girls: ["Aline", "Claudine", "Diane", "Esperance", "Francine", "Solange"],
        surnames: ["Habimana", "Hakizimana", "Kagame", "Mugisha", "Niyonzima", "Uwimana"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "RWF", symbol: "FRw ", perDollar: 1350, decimals: false },
  },

  // ---- Saudi Arabia ------------------------------------------------------------------------------------
  sa: {
    name: L("COUNTRIES_SAUDI_ARABIA"),
    capital: "Riyadh",
    cities: ["Abha", "Dammam", "Jeddah", "Khobar", "Mecca", "Medina", "Riyadh", "Tabuk", "Taif"],
    people: {
      names: "arabic",
      looks: { middleEastern: 68, southAsian: 22, african: 8, eastAsian: 2 },
      region: "Middle East & North Africa",
    },
    money: { currency: "SAR", symbol: "\u2068ر.س\u2069 ", perDollar: 3.75 },
  },

  // ---- Solomon Islands ---------------------------------------------------------------------------------
  sb: {
    name: L("COUNTRIES_SOLOMON_ISLANDS"),
    capital: "Honiara",
    cities: ["Auki", "Gizo", "Honiara", "Kirakira"],
    people: {
      names: {
        boys: ["Alik", "Ben", "David", "John", "Marcus", "Peter"],
        girls: ["Anita", "Emelia", "Joana", "Maria", "Nena", "Rosel"],
        surnames: ["Akao", "Boso", "Dakei", "Hou", "Kiko", "Sogavare"],
      },
      region: "Oceania",
    },
    money: { currency: "SBD", symbol: "SI$", perDollar: 8.5 },
  },

  // ---- Seychelles --------------------------------------------------------------------------------------
  sc: {
    name: "Seychelles",
    capital: "Victoria",
    cities: ["Anse Boileau", "Beau Vallon", "Takamaka", "Victoria"],
    people: {
      names: {
        boys: ["Alain", "Daryl", "Jean", "Kevin", "Michel", "Patrick"],
        girls: ["Angele", "Chantal", "Danielle", "Marie", "Nadine", "Patricia"],
        surnames: ["Adeline", "Bonne", "Camille", "Estrale", "Hoareau", "Payet"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "SCR", symbol: "SR ", perDollar: 13.5 },
  },

  // ---- Sudan -------------------------------------------------------------------------------------------
  sd: {
    name: "Sudan",
    capital: "Khartoum",
    cities: ["Khartoum", "Nyala", "Omdurman", "Port Sudan"],
    people: {
      names: {
        boys: ["Ahmed", "Ali", "Hassan", "Ibrahim", "Khalid", "Mohammed"],
        girls: ["Aisha", "Fatima", "Huda", "Layla", "Mariam", "Noor"],
        surnames: ["Abdelrahman", "al-Bashir", "al-Mahdi", "Hassan", "Ibrahim", "Osman"],
      },
      looks: { african: 55, middleEastern: 30, southAsian: 8, eastAsian: 4, northernEuropean: 3 },
      region: "Middle East & North Africa",
    },
    money: { currency: "SDG", symbol: "£SD", perDollar: 600 },
  },

  // ---- Sweden ------------------------------------------------------------------------------------------
  se: {
    name: "Sweden",
    capital: "Stockholm",
    cities: [
      "Gothenburg", "Helsingborg", "Jönköping", "Linköping", "Malmö", "Örebro", "Stockholm", "Umeå", "Uppsala",
      "Västerås",
    ],
    people: {
      names: "nordic",
      looks: { northernEuropean: 80, middleEastern: 4, african: 2, eastAsian: 3, southAsian: 3, southeastAsian: 4 },
      region: "Northern Europe",
    },
    money: { currency: "SEK", symbol: "kr ", perDollar: 10.5 },
  },

  // ---- Singapore ---------------------------------------------------------------------------------------
  sg: {
    name: "Singapore",
    capital: "Singapore",
    cities: ["Ang Mo Kio", "Bedok", "Jurong", "Sentosa", "Singapore", "Tampines", "Woodlands"],
    people: {
      names: "chinese",
      looks: { eastAsian: 72, southeastAsian: 15, southAsian: 9, northernEuropean: 2, african: 1, middleEastern: 1 },
      region: "Southeast Asia",
    },
    money: { currency: "SGD", symbol: "S$", perDollar: 1.34 },
  },

  // ---- Slovenia ----------------------------------------------------------------------------------------
  si: {
    name: "Slovenia",
    capital: "Ljubljana",
    cities: ["Celje", "Kranj", "Ljubljana", "Maribor"],
    people: {
      names: {
        boys: ["Andrej", "Bojan", "Gregor", "Janez", "Luka", "Marko"],
        girls: ["Ana", "Eva", "Katarina", "Maja", "Nina", "Sara"],
        surnames: ["Horvat", "Kovac", "Kranjc", "Novak", "Oblak", "Zagar"],
      },
      looks: { northernEuropean: 88, middleEastern: 3, african: 3, eastAsian: 2, southAsian: 2 },
      region: "Eastern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Slovakia ----------------------------------------------------------------------------------------
  sk: {
    name: "Slovakia",
    capital: "Bratislava",
    cities: ["Banská Bystrica", "Bratislava", "Košice", "Nitra", "Prešov", "Trenčín", "Trnava", "Žilina"],
    people: {
      names: "polish",
      looks: { northernEuropean: 93, middleEastern: 1, african: 1, eastAsian: 2, southAsian: 1 },
      region: "Eastern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Sierra Leone ------------------------------------------------------------------------------------
  sl: {
    name: L("COUNTRIES_SIERRA_LEONE"),
    capital: "Freetown",
    cities: ["Bo", "Freetown", "Kenema", "Makeni"],
    people: {
      names: {
        boys: ["Abdul", "Alhaji", "Alpha", "Ibrahim", "Mohamed", "Musa"],
        girls: ["Adama", "Aminata", "Fatmata", "Isatu", "Kadiatu", "Mariama"],
        surnames: ["Bangura", "Conteh", "Kamara", "Kargbo", "Koroma", "Sesay"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "SLE", symbol: "Le ", perDollar: 22 },
  },

  // ---- San Marino --------------------------------------------------------------------------------------
  sm: {
    name: L("COUNTRIES_SAN_MARINO"),
    capital: L("COUNTRIES_CITY_OF_SAN_MARINO"),
    cities: ["Borgo Maggiore", "City of San Marino", "Domagnano", "Serravalle"],
    people: {
      names: {
        boys: ["Alessandro", "Andrea", "Francesco", "Giovanni", "Lorenzo", "Marco"],
        girls: ["Alessia", "Anna", "Chiara", "Elena", "Francesca", "Giulia"],
        surnames: ["Belluzzi", "Casali", "Fattori", "Guidi", "Marani", "Rossi"],
      },
      region: "Southern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Senegal -----------------------------------------------------------------------------------------
  sn: {
    name: "Senegal",
    capital: "Dakar",
    cities: ["Dakar", "Saint-Louis", "Thies", "Touba"],
    people: {
      names: {
        boys: ["Abdoulaye", "Cheikh", "Ibrahima", "Mamadou", "Moussa", "Ousmane"],
        girls: ["Aissata", "Aminata", "Fatou", "Khady", "Mariama", "Ndeye"],
        surnames: ["Ba", "Cisse", "Diagne", "Diop", "Faye", "Ndiaye"],
      },
      looks: { african: 93, mestizo: 4, northernEuropean: 1, middleEastern: 2 },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XOF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Somalia -----------------------------------------------------------------------------------------
  so: {
    name: "Somalia",
    capital: "Mogadishu",
    cities: ["Bosaso", "Hargeisa", "Kismayo", "Mogadishu"],
    people: {
      names: {
        boys: ["Abdi", "Ahmed", "Ali", "Hassan", "Ibrahim", "Mohamed"],
        girls: ["Aisha", "Fadumo", "Halima", "Hodan", "Maryan", "Safia"],
        surnames: ["Abdi", "Ahmed", "Ali", "Farah", "Hassan", "Omar"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "SOS", symbol: "Sh ", perDollar: 570, decimals: false },
  },

  // ---- Suriname ----------------------------------------------------------------------------------------
  sr: {
    name: "Suriname",
    capital: "Paramaribo",
    cities: ["Lelydorp", "Moengo", "Nieuw Nickerie", "Paramaribo"],
    people: {
      names: {
        boys: ["Arvind", "Dennis", "Jair", "Krish", "Rajen", "Ricky"],
        girls: ["Anita", "Chandni", "Devika", "Karishma", "Maya", "Priya"],
        surnames: ["Amatsoerdi", "Bhagwanbali", "Jagdewsing", "Kartodikromo", "Mijnals", "Ramdhan"],
      },
      looks: { southAsian: 27, african: 37, mestizo: 13, indigenous: 3, eastAsian: 1, northernEuropean: 1 },
      region: "South America",
    },
    money: { currency: "SRD", symbol: "Sr$", perDollar: 35 },
  },

  // ---- South Sudan -------------------------------------------------------------------------------------
  ss: {
    name: L("COUNTRIES_SOUTH_SUDAN"),
    capital: "Juba",
    cities: ["Juba", "Malakal", "Wau", "Yei"],
    people: {
      names: {
        boys: ["Akech", "Deng", "Gatluak", "James", "John", "Majak"],
        girls: ["Achan", "Adut", "Ajak", "Atong", "Mary", "Rebecca"],
        surnames: ["Deng", "Garang", "Kiir", "Machar", "Maker", "Mayardit"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "SSP", symbol: "SS£", perDollar: 1300 },
  },

  // ---- Sao Tome and Principe ---------------------------------------------------------------------------
  st: {
    name: L("COUNTRIES_SAO_TOME_AND_PRINCIPE"),
    capital: L("COUNTRIES_SAO_TOME"),
    cities: ["Neves", "Santo Antonio", "Sao Tome", "Trindade"],
    people: {
      names: {
        boys: ["Adilson", "Carlos", "Edson", "Helder", "Joao", "Luis"],
        girls: ["Ana", "Celia", "Isabel", "Maria", "Rosa", "Sandra"],
        surnames: ["Almeida", "Carvalho", "Fernandes", "Lima", "Martins", "Santos"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "STN", symbol: "Db ", perDollar: 22.5 },
  },

  // ---- El Salvador -------------------------------------------------------------------------------------
  sv: {
    name: L("FUTBOL_EL_SALVADOR"),
    capital: L("COUNTRIES_SAN_SALVADOR"),
    cities: ["La Libertad", "San Miguel", "San Salvador", "Santa Ana", "Santa Tecla", "Sonsonate"],
    people: {
      names: "hispanic",
      looks: { mestizo: 60, northernEuropean: 20, indigenous: 15, african: 3, eastAsian: 2 },
      region: "Central America & Caribbean",
    },
    money: { currency: "USD", symbol: "US$", perDollar: 1 },
  },

  // ---- Syria -------------------------------------------------------------------------------------------
  sy: {
    name: "Syria",
    capital: "Damascus",
    cities: ["Aleppo", "Damascus", "Deir ez-Zor", "Hama", "Homs", "Latakia", "Raqqa", "Tartus"],
    people: {
      names: "arabic",
      looks: { middleEastern: 70, southAsian: 5, centralAsian: 10, african: 10, eastAsian: 2 },
      region: "Middle East & North Africa",
    },
    money: { currency: "SYP", symbol: "£S", perDollar: 13000, decimals: false },
  },

  // ---- Eswatini ----------------------------------------------------------------------------------------
  sz: {
    name: "Eswatini",
    capital: "Mbabane",
    cities: ["Lobamba", "Manzini", "Mbabane", "Siteki"],
    people: {
      names: {
        boys: ["Bheki", "Bongani", "Mandla", "Sibusiso", "Sipho", "Thabo"],
        girls: ["Gugu", "Lindiwe", "Nomvula", "Nothando", "Phindile", "Thandiwe"],
        surnames: ["Dlamini", "Kunene", "Magagula", "Mamba", "Maseko", "Ndlovu"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "SZL", symbol: "E ", perDollar: 18 },
  },

  // ---- Chad --------------------------------------------------------------------------------------------
  td: {
    name: "Chad",
    capital: "N'Djamena",
    cities: ["Abeche", "Moundou", "N'Djamena", "Sarh"],
    people: {
      names: {
        boys: ["Abakar", "Ahmat", "Brahim", "Idriss", "Mahamat", "Moussa"],
        girls: ["Ache", "Aisha", "Fatime", "Halima", "Khadija", "Mariam"],
        surnames: ["Abakar", "Deby", "Idriss", "Mahamat", "Nour", "Oumar"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XAF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Togo --------------------------------------------------------------------------------------------
  tg: {
    name: "Togo",
    capital: "Lome",
    cities: ["Kara", "Kpalime", "Lome", "Sokode"],
    people: {
      names: {
        boys: ["Abdoulaye", "Atsu", "Koffi", "Komi", "Kossi", "Sena"],
        girls: ["Abra", "Akosua", "Ama", "Edwige", "Kadiatou", "Sika"],
        surnames: ["Agbo", "Akakpo", "Dossou", "Kpodar", "Mensah", "Soglo"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "XOF", symbol: "FCFA ", perDollar: 600, decimals: false },
  },

  // ---- Thailand ----------------------------------------------------------------------------------------
  th: {
    name: "Thailand",
    capital: "Bangkok",
    cities: [
      "Bangkok", "Chiang Mai", "Chiang Rai", "Hat Yai", "Khon Kaen", "Krabi", "Nakhon Ratchasima", "Pattaya",
      "Phuket",
    ],
    people: {
      names: "thai",
      looks: { southeastAsian: 85, eastAsian: 10, mestizo: 2, african: 2, southAsian: 1 },
      region: "Southeast Asia",
    },
    money: { currency: "THB", symbol: "฿", perDollar: 34 },
  },

  // ---- Tajikistan --------------------------------------------------------------------------------------
  tj: {
    name: "Tajikistan",
    capital: "Dushanbe",
    cities: ["Bokhtar", "Dushanbe", "Khujand", "Kulob"],
    people: {
      names: {
        boys: ["Farid", "Firuz", "Jamshed", "Khurshed", "Mirzo", "Rustam"],
        girls: ["Dilnoza", "Farzona", "Gulnora", "Madina", "Manizha", "Zarina"],
        surnames: ["Ghafurov", "Karimov", "Nazarov", "Rahimov", "Saidov", "Sharipov"],
      },
      looks: { centralAsian: 85, middleEastern: 6, eastAsian: 5, southAsian: 2, northernEuropean: 2 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "TJS", symbol: "SM ", perDollar: 10.9 },
  },

  // ---- Timor-Leste -------------------------------------------------------------------------------------
  tl: {
    name: "Timor-Leste",
    capital: "Dili",
    cities: ["Baucau", "Dili", "Maliana", "Suai"],
    people: {
      names: {
        boys: ["Agostinho", "Antonio", "Domingos", "Francisco", "Joao", "Jose"],
        girls: ["Ana", "Celia", "Domingas", "Esperanca", "Isabel", "Maria"],
        surnames: ["Alves", "Belo", "Cabral", "Fernandes", "Guterres", "Lopes"],
      },
      region: "Southeast Asia",
    },
    money: { currency: "USD", symbol: "$", perDollar: 1 },
  },

  // ---- Turkmenistan ------------------------------------------------------------------------------------
  tm: {
    name: "Turkmenistan",
    capital: "Ashgabat",
    cities: ["Ashgabat", "Dasoguz", "Mary", "Turkmenabat"],
    people: {
      names: {
        boys: ["Azat", "Batyr", "Dovlet", "Gurbanguly", "Merdan", "Serdar"],
        girls: ["Ayna", "Bahar", "Gulnar", "Jeren", "Leyli", "Shirin"],
        surnames: ["Annayev", "Berdiyev", "Gurbannazarov", "Hojayev", "Muradov", "Orazov"],
      },
      looks: { centralAsian: 85, middleEastern: 8, eastAsian: 3, southAsian: 2, northernEuropean: 2 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "TMT", symbol: "TMT ", perDollar: 3.5 },
  },

  // ---- Tunisia -----------------------------------------------------------------------------------------
  tn: {
    name: "Tunisia",
    capital: "Tunis",
    cities: ["Bizerte", "Gabès", "Kairouan", "Monastir", "Sfax", "Sousse", "Tozeur", "Tunis"],
    people: {
      names: "arabic",
      looks: { middleEastern: 80, southernEuropean: 4, african: 12, southAsian: 3, eastAsian: 1 },
      region: "Middle East & North Africa",
    },
    money: { currency: "TND", symbol: "\u2068د.ت\u2069 ", perDollar: 3.1 },
  },

  // ---- Tonga -------------------------------------------------------------------------------------------
  to: {
    name: "Tonga",
    capital: "Nukualofa",
    cities: ["Haveluloto", "Neiafu", "Nukualofa", "Pangai"],
    people: {
      names: {
        boys: ["Aisea", "Folau", "Manu", "Penisimani", "Salesi", "Semisi"],
        girls: ["Ana", "Lupe", "Mele", "Salote", "Seini", "Sela"],
        surnames: ["Faleafa", "Fifita", "Finau", "Fonua", "Halapua", "Latu"],
      },
      region: "Oceania",
    },
    money: { currency: "TOP", symbol: "T$", perDollar: 2.4 },
  },

  // ---- Turkey ------------------------------------------------------------------------------------------
  tr: {
    name: "Turkey",
    capital: "Ankara",
    cities: [
      "Adana", "Ankara", "Antalya", "Bodrum", "Bursa", "Gaziantep", "Istanbul", "Izmir", "Konya", "Trabzon",
    ],
    people: {
      names: "turkish",
      looks: { centralAsian: 60, middleEastern: 20, southernEuropean: 12, southAsian: 3, african: 3, eastAsian: 1 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "TRY", symbol: "₺", perDollar: 33 },
  },

  // ---- Trinidad and Tobago -----------------------------------------------------------------------------
  tt: {
    name: L("COUNTRIES_TRINIDAD_AND_TOBAGO"),
    capital: L("COUNTRIES_PORT_OF_SPAIN"),
    cities: ["Arima", "Chaguanas", "Port of Spain", "San Fernando"],
    people: {
      names: {
        boys: ["Andre", "Darren", "Jamal", "Keon", "Marlon", "Shane"],
        girls: ["Alicia", "Darlene", "Keisha", "Monique", "Naomi", "Tricia"],
        surnames: ["Ali", "Baptiste", "Charles", "Mohammed", "Persad", "Singh"],
      },
      looks: { african: 40, southAsian: 25, mestizo: 20, northernEuropean: 10, eastAsian: 3, middleEastern: 2 },
      region: "Central America & Caribbean",
    },
    money: { currency: "TTD", symbol: "TT$", perDollar: 6.8 },
  },

  // ---- Tuvalu ------------------------------------------------------------------------------------------
  tv: {
    name: "Tuvalu",
    capital: "Funafuti",
    cities: ["Asau", "Funafuti", "Nanumea", "Vaiaku"],
    people: {
      names: {
        boys: ["Alik", "Ben", "Jemi", "Marcus", "Peter", "Sione"],
        girls: ["Anita", "Emelia", "Joana", "Maria", "Nena", "Rosel"],
        surnames: ["Alefaio", "Falani", "Ielemia", "Kofe", "Pita", "Telavi"],
      },
      region: "Pacific Islands",
    },
    money: { currency: "AUD", symbol: "A$", perDollar: 1.5 },
  },

  // ---- Taiwan ------------------------------------------------------------------------------------------
  tw: {
    name: "Taiwan",
    capital: "Taipei",
    cities: [
      "Hsinchu", "Hualien", "Kaohsiung", "Keelung", "New Taipei", "Taichung", "Tainan", "Taipei", "Taoyuan",
    ],
    people: {
      names: "chinese",
      looks: { eastAsian: 95, southeastAsian: 3, pacificIslander: 1, mestizo: 1 },
      region: "East Asia",
    },
    money: { currency: "TWD", symbol: "NT$", perDollar: 32 },
  },

  // ---- Tanzania ----------------------------------------------------------------------------------------
  tz: {
    name: "Tanzania",
    capital: L("COUNTRIES_DAR_ES_SALAAM"),
    cities: ["Arusha", "Dar es Salaam", "Dodoma", "Mwanza"],
    people: {
      names: {
        boys: ["Baraka", "Daudi", "Emmanuel", "Hamisi", "Juma", "Musa"],
        girls: ["Amina", "Asha", "Fatuma", "Grace", "Neema", "Rehema"],
        surnames: ["Hassan", "Juma", "Kilasa", "Mushi", "Mwinyi", "Saidi"],
      },
      looks: { african: 94, mestizo: 3, southAsian: 2, northernEuropean: 1 },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "TZS", symbol: "TSh ", perDollar: 2700, decimals: false },
  },

  // ---- Ukraine -----------------------------------------------------------------------------------------
  ua: {
    name: "Ukraine",
    capital: "Kyiv",
    cities: ["Dnipro", "Kharkiv", "Kyiv", "Lviv", "Mykolaiv", "Odesa", "Vinnytsia", "Zaporizhzhia"],
    people: {
      names: "russian",
      looks: { northernEuropean: 88, middleEastern: 4, african: 1, eastAsian: 3, southAsian: 2 },
      region: "Eastern Europe",
    },
    money: { currency: "UAH", symbol: "₴", perDollar: 41 },
  },

  // ---- Uganda ------------------------------------------------------------------------------------------
  ug: {
    name: "Uganda",
    capital: "Kampala",
    cities: ["Entebbe", "Fort Portal", "Gulu", "Jinja", "Kampala", "Lira", "Mbale", "Mbarara"],
    people: {
      names: "eastafrican",
      region: "Sub-Saharan Africa",
    },
    money: { currency: "UGX", symbol: "USh ", perDollar: 3700, decimals: false },
  },

  // ---- United States -----------------------------------------------------------------------------------
  us: {
    name: L("MY_JOB_UNITED_STATES"),
    capital: L("COUNTRIES_WASHINGTON_D_C"),
    cities: [
      "Anchorage", "Atlanta", "Austin", "Baltimore", "Biloxi", "Boston", "Brooklyn", "Charlotte", "Chicago",
      "Cleveland", "Dallas", "Denver", "Detroit", "Honolulu", "Houston", "Indianapolis", "Jacksonville",
      "Kansas City", "Las Vegas", "Los Angeles", "Louisville", "Memphis", "Miami", "Milwaukee", "Minneapolis",
      "Nashville", "New Orleans", "New York City", "Oklahoma City", "Omaha", "Orlando", "Philadelphia", "Phoenix",
      "Pittsburgh", "Portland", "Salt Lake City", "San Antonio", "San Diego", "San Francisco", "Seattle",
      "St. Louis", "Tampa", "Washington, D.C.",
    ],
    people: {
      names: "english", // the game's main list (names.js)
      looks: { northernEuropean: 57.8, mestizo: 18.7, african: 12.6, eastAsian: 5.5, southAsian: 1.7, southeastAsian: 1.6, middleEastern: 1.2, indigenous: 1 },
      region: "North America",
    },
    money: { currency: "USD", symbol: "$", perDollar: 1 },
  },

  // ---- Uruguay -----------------------------------------------------------------------------------------
  uy: {
    name: "Uruguay",
    capital: "Montevideo",
    cities: [
      "Colonia del Sacramento", "Las Piedras", "Maldonado", "Montevideo", "Paysandú", "Punta del Este", "Rivera",
      "Salto",
    ],
    people: {
      names: "hispanic",
      looks: { northernEuropean: 80, mestizo: 12, african: 6, indigenous: 1, eastAsian: 1 },
      region: "South America",
    },
    money: { currency: "UYU", symbol: "$U", perDollar: 40 },
  },

  // ---- Uzbekistan --------------------------------------------------------------------------------------
  uz: {
    name: "Uzbekistan",
    capital: "Tashkent",
    cities: ["Andijan", "Bukhara", "Namangan", "Samarkand", "Tashkent"],
    people: {
      names: {
        boys: ["Aziz", "Bekzod", "Dilmurod", "Jasur", "Otabek", "Sardor"],
        girls: ["Aziza", "Dilnoza", "Gulnora", "Madina", "Malika", "Sevara"],
        surnames: ["Abdullayev", "Karimov", "Nazarov", "Rahimov", "Saidov", "Tursunov"],
      },
      looks: { centralAsian: 80, middleEastern: 8, eastAsian: 5, southAsian: 4, northernEuropean: 3 },
      region: "Central Asia & Caucasus",
    },
    money: { currency: "UZS", symbol: "soʻm ", perDollar: 12700 },
  },

  // ---- Vatican City ------------------------------------------------------------------------------------
  va: {
    name: L("CHURCH_VATICAN_CITY"),
    capital: L("CHURCH_VATICAN_CITY"),
    cities: ["Vatican City"],
    people: {
      names: {
        boys: ["Angelo", "Carlo", "Francesco", "Giovanni", "Lorenzo", "Marco"],
        girls: ["Angela", "Chiara", "Elena", "Francesca", "Giulia", "Maria"],
        surnames: ["Bianchi", "Colombo", "Esposito", "Ferrari", "Romano", "Rossi"],
      },
      region: "Southern Europe",
    },
    money: { currency: "EUR", symbol: "€", perDollar: 0.92 },
  },

  // ---- Saint Vincent and the Grenadines ----------------------------------------------------------------
  vc: {
    name: L("COUNTRIES_SAINT_VINCENT_AND_THE_GRENADINES"),
    capital: "Kingstown",
    cities: ["Barrouallie", "Georgetown", "Kingstown", "Port Elizabeth"],
    people: {
      names: {
        boys: ["Andre", "Devon", "Jamal", "Kevon", "Marlon", "Rashid"],
        girls: ["Alicia", "Darlene", "Keisha", "Monique", "Naomi", "Tricia"],
        surnames: ["Browne", "Charles", "Francis", "Joseph", "Lewis", "Richards"],
      },
      looks: { african: 70, mestizo: 15, northernEuropean: 8, southAsian: 5, indigenous: 2 },
      region: "Central America & Caribbean",
    },
    money: { currency: "XCD", symbol: "EC$", perDollar: 2.7 },
  },

  // ---- Venezuela ---------------------------------------------------------------------------------------
  ve: {
    name: "Venezuela",
    capital: "Caracas",
    cities: [
      "Barcelona", "Barquisimeto", "Caracas", "Ciudad Guayana", "Maracaibo", "Maracay", "Maturín", "Mérida",
      "Valencia",
    ],
    people: {
      names: "hispanic",
      looks: { mestizo: 52, northernEuropean: 28, african: 11, indigenous: 4, middleEastern: 2, eastAsian: 1, southAsian: 1 },
      region: "South America",
    },
    money: { currency: "VES", symbol: "Bs. ", perDollar: 40 },
  },

  // ---- Vietnam -----------------------------------------------------------------------------------------
  vn: {
    name: "Vietnam",
    capital: "Hanoi",
    cities: [
      "Can Tho", "Da Lat", "Da Nang", "Haiphong", "Hanoi", "Ho Chi Minh City", "Hue", "Nha Trang", "Vung Tau",
    ],
    people: {
      names: "vietnamese",
      looks: { southeastAsian: 92, eastAsian: 5, mestizo: 1, african: 1, southAsian: 1 },
      region: "Southeast Asia",
    },
    money: { currency: "VND", symbol: "₫", perDollar: 25400, decimals: false },
  },

  // ---- Vanuatu -----------------------------------------------------------------------------------------
  vu: {
    name: "Vanuatu",
    capital: L("COUNTRIES_PORT_VILA"),
    cities: ["Isangel", "Lakatoro", "Luganville", "Port Vila"],
    people: {
      names: {
        boys: ["Alik", "Ben", "David", "John", "Marcus", "Peter"],
        girls: ["Anita", "Emelia", "Joana", "Maria", "Nena", "Rosel"],
        surnames: ["Bule", "Kalotiti", "Kalsakau", "Lini", "Molisa", "Natuman"],
      },
      region: "Oceania",
    },
    money: { currency: "VUV", symbol: "VT ", perDollar: 120 },
  },

  // ---- Samoa -------------------------------------------------------------------------------------------
  ws: {
    name: "Samoa",
    capital: "Apia",
    cities: ["Apia", "Asau", "Faleolo", "Leulumoega", "Mulifanua", "Salelologa"],
    people: {
      names: "pacific",
      region: "Oceania",
    },
    money: { currency: "WST", symbol: "WS$", perDollar: 2.7 },
  },

  // ---- Yemen -------------------------------------------------------------------------------------------
  ye: {
    name: "Yemen",
    capital: "Sanaa",
    cities: ["Aden", "Al Hudaydah", "Sanaa", "Taiz"],
    people: {
      names: {
        boys: ["Ahmed", "Ali", "Hassan", "Ibrahim", "Khalid", "Mohammed"],
        girls: ["Aisha", "Fatima", "Huda", "Layla", "Mariam", "Noor"],
        surnames: ["al-Ahdal", "al-Houthi", "al-Saleh", "Ali", "Hassan", "Saleh"],
      },
      looks: { middleEastern: 75, southAsian: 10, african: 12, eastAsian: 2 },
      region: "Middle East & North Africa",
    },
    money: { currency: "YER", symbol: "\u2068﷼\u2069 ", perDollar: 530 },
  },

  // ---- South Africa ------------------------------------------------------------------------------------
  za: {
    name: L("COUNTRIES_SOUTH_AFRICA"),
    capital: "Pretoria",
    cities: [
      "Bloemfontein", "Cape Town", "Durban", "East London", "Johannesburg", "Kimberley", "Port Elizabeth",
      "Pretoria", "Soweto",
    ],
    people: {
      names: "southafrican",
      looks: { african: 79, northernEuropean: 8, mestizo: 9, southAsian: 2, eastAsian: 1, indigenous: 1 },
    },
    money: { currency: "ZAR", symbol: "R", perDollar: 18 },
  },

  // ---- Zambia ------------------------------------------------------------------------------------------
  zm: {
    name: "Zambia",
    capital: "Lusaka",
    cities: ["Kitwe", "Livingstone", "Lusaka", "Ndola"],
    people: {
      names: {
        boys: ["Bwalya", "Chanda", "Emmanuel", "Gift", "Joseph", "Mwansa"],
        girls: ["Chanda", "Grace", "Mary", "Mwansa", "Natasha", "Ruth"],
        surnames: ["Banda", "Chanda", "Lungu", "Mumba", "Mwansa", "Phiri"],
      },
      region: "Sub-Saharan Africa",
    },
    money: { currency: "ZMW", symbol: "ZK ", perDollar: 27 },
  },

  // ---- Zimbabwe ----------------------------------------------------------------------------------------
  zw: {
    name: "Zimbabwe",
    capital: "Harare",
    cities: [
      "Bulawayo", "Chitungwiza", "Gweru", "Harare", "Kwekwe", "Masvingo", "Mutare", "Victoria Falls",
    ],
    people: {
      names: "eastafrican",
      region: "Sub-Saharan Africa",
    },
    money: { currency: "ZWL", symbol: "Z$", perDollar: 360 },
  },
};

// =====================================================================================================
// 2. SHARED NAME LISTS
// =====================================================================================================
// Lists used by several countries with the same language or culture (people.names: "arabic", ...).
const COUNTRY_NAME_LISTS = {
  hispanic: {
    boys: [
      "Santiago", "Mateo", "Sebastian", "Diego", "Alejandro", "Miguel", "Jose", "Juan", "Carlos", "Luis", "Javier",
      "Fernando", "Ricardo", "Andres", "Emiliano", "Leonardo", "Daniel", "Gabriel", "Rafael", "Eduardo", "Jorge",
      "Pablo", "Antonio", "Manuel", "Francisco", "Rodrigo", "Hector", "Arturo", "Raul", "Ivan",
    ],
    girls: [
      "Sofia", "Valentina", "Camila", "Isabella", "Ximena", "Mariana", "Valeria", "Daniela", "Lucia", "Gabriela",
      "Paula", "Fernanda", "Andrea", "Natalia", "Regina", "Renata", "Victoria", "Alejandra", "Carolina", "Elena",
      "Guadalupe", "Carmen", "Rosa", "Ana", "Maria", "Luciana", "Paola", "Adriana", "Veronica", "Monica",
    ],
    surnames: [
      "Hernandez", "Garcia", "Martinez", "Lopez", "Gonzalez", "Rodriguez", "Perez", "Sanchez", "Ramirez", "Cruz",
      "Flores", "Gomez", "Morales", "Vazquez", "Reyes", "Jimenez", "Torres", "Diaz", "Gutierrez", "Ruiz",
      "Mendoza", "Aguilar", "Ortiz", "Moreno", "Castillo", "Romero", "Alvarez", "Mendez", "Chavez", "Rivera",
      "Juarez", "Dominguez", "Herrera", "Medina", "Castro", "Vargas", "Guzman", "Salazar", "Rojas", "Navarro",
    ],
  },
  portuguese: {
    boys: [
      "Joao", "Pedro", "Lucas", "Gabriel", "Rafael", "Mateus", "Gustavo", "Felipe", "Thiago", "Bruno", "Rodrigo",
      "Diogo", "Tiago", "Andre", "Ricardo", "Leonardo", "Eduardo", "Caio", "Vinicius", "Henrique", "Miguel",
      "Davi", "Arthur", "Bernardo", "Samuel", "Enzo", "Murilo", "Rui", "Nuno", "Paulo",
    ],
    girls: [
      "Ana", "Maria", "Beatriz", "Mariana", "Juliana", "Camila", "Fernanda", "Larissa", "Leticia", "Gabriela",
      "Isabela", "Carolina", "Rafaela", "Bruna", "Amanda", "Leonor", "Ines", "Matilde", "Laura", "Helena", "Alice",
      "Manuela", "Luiza", "Valentina", "Clara", "Sofia", "Joana", "Rita", "Catarina", "Vitoria",
    ],
    surnames: [
      "Silva", "Santos", "Oliveira", "Souza", "Pereira", "Costa", "Rodrigues", "Almeida", "Nascimento", "Lima",
      "Araujo", "Fernandes", "Carvalho", "Gomes", "Martins", "Rocha", "Ribeiro", "Alves", "Monteiro", "Mendes",
      "Barros", "Freitas", "Barbosa", "Pinto", "Moura", "Cavalcanti", "Dias", "Castro", "Campos", "Cardoso",
      "Teixeira", "Correia", "Lopes", "Ferreira", "Sousa",
    ],
  },
  brazilian: {
    boys: [
      "Joao", "Pedro", "Lucas", "Gabriel", "Rafael", "Mateus", "Gustavo", "Felipe", "Thiago", "Bruno", "Rodrigo",
      "Diogo", "Tiago", "Andre", "Ricardo", "Leonardo", "Eduardo", "Caio", "Vinicius", "Henrique", "Miguel",
      "Davi", "Arthur", "Bernardo", "Samuel", "Enzo", "Murilo", "Paulo", "Jose", "Francisco", "Wellington",
      "Everton", "Fabio", "Marcio", "Sergio", "Marcelo",
    ],
    girls: [
      "Ana", "Maria", "Beatriz", "Mariana", "Juliana", "Camila", "Fernanda", "Larissa", "Leticia", "Gabriela",
      "Isabela", "Carolina", "Rafaela", "Bruna", "Amanda", "Laura", "Helena", "Alice", "Manuela", "Luiza",
      "Valentina", "Clara", "Sofia", "Vitoria", "Bianca", "Jessica", "Patricia", "Renata", "Tatiane", "Aline",
      "Debora", "Elaine",
    ],
    surnames: [
      "Silva", "Santos", "Oliveira", "Souza", "Pereira", "Costa", "Rodrigues", "Almeida", "Nascimento", "Lima",
      "Araujo", "Fernandes", "Carvalho", "Gomes", "Martins", "Rocha", "Ribeiro", "Alves", "Monteiro", "Mendes",
      "Barros", "Freitas", "Barbosa", "Pinto", "Moura", "Cavalcanti", "Dias", "Castro", "Campos", "Cardoso",
      "Teixeira", "Correia", "Lopes", "Ferreira", "Sousa", "Moreira", "Vieira", "Batista", "Fonseca", "Duarte",
    ],
  },
  dominican: {
    boys: [
      "Jose", "Juan", "Luis", "Carlos", "Miguel", "Angel", "Rafael", "Ramon", "Francisco", "Pedro", "Manuel",
      "Yoel", "Yonathan", "Wander", "Starling", "Elian", "Jhonatan", "Erick", "Kelvin", "Brayan", "Wilkin",
      "Jairo", "Nestor", "Emmanuel", "Samuel", "Adrian", "Cristian", "Joel", "Felix", "Braulio",
    ],
    girls: [
      "Maria", "Ana", "Carmen", "Rosa", "Yudelka", "Yohanna", "Massiel", "Yinet", "Altagracia", "Mercedes",
      "Josefina", "Katerin", "Dahiana", "Yaritza", "Nicauris", "Esmeralda", "Lisandra", "Wendy", "Yaneris",
      "Rosanna", "Clara", "Milagros", "Alexandra", "Paola", "Yoselin",
    ],
    surnames: [
      "Rodriguez", "Perez", "Martinez", "Garcia", "Reyes", "Santos", "Ramirez", "Sanchez", "Diaz", "Nunez",
      "Guzman", "Jimenez", "De la Cruz", "Pena", "Castillo", "Tejada", "Bautista", "Encarnacion", "Mercedes",
      "Sosa", "Almonte", "Polanco", "Urena", "Ventura", "Brito", "Beltre", "Marte", "Severino", "Paulino",
      "Cedeno",
    ],
  },
  french: {
    boys: [
      "Louis", "Gabriel", "Arthur", "Jules", "Hugo", "Lucas", "Leo", "Raphael", "Adam", "Paul", "Nathan", "Theo",
      "Antoine", "Maxime", "Thomas", "Nicolas", "Pierre", "Julien", "Mathis", "Baptiste", "Victor", "Clement",
      "Etienne", "Olivier", "Mathieu", "Alexandre", "Romain", "Quentin", "Florian", "Benoit",
    ],
    girls: [
      "Louise", "Jade", "Emma", "Alice", "Chloe", "Lina", "Lea", "Manon", "Camille", "Juliette", "Ines", "Zoe",
      "Lucie", "Margaux", "Clara", "Sarah", "Pauline", "Mathilde", "Amelie", "Charlotte", "Eloise", "Elodie",
      "Celine", "Aurelie", "Sophie", "Claire", "Marion", "Agathe", "Oceane", "Anais",
    ],
    surnames: [
      "Martin", "Bernard", "Thomas", "Petit", "Robert", "Richard", "Durand", "Dubois", "Moreau", "Laurent",
      "Simon", "Michel", "Lefebvre", "Leroy", "Roux", "David", "Bertrand", "Morel", "Fournier", "Girard", "Bonnet",
      "Dupont", "Lambert", "Fontaine", "Rousseau", "Vincent", "Muller", "Lefevre", "Faure", "Andre", "Mercier",
      "Blanc", "Guerin", "Boyer", "Garnier", "Chevalier",
    ],
  },
  german: {
    boys: [
      "Lukas", "Leon", "Finn", "Jonas", "Paul", "Elias", "Ben", "Noah", "Felix", "Maximilian", "Luis", "Moritz",
      "Jakob", "Tim", "Niklas", "Jan", "Florian", "Tobias", "Sebastian", "Johannes", "Stefan", "Matthias",
      "Michael", "Andreas", "Markus", "Thomas", "Dominik", "Fabian", "Philipp", "Emil",
    ],
    girls: [
      "Mia", "Emma", "Hannah", "Sophia", "Lea", "Lena", "Anna", "Marie", "Leonie", "Lina", "Johanna", "Clara",
      "Laura", "Katharina", "Julia", "Sarah", "Lisa", "Nina", "Sabine", "Petra", "Ursula", "Greta", "Frieda",
      "Ida", "Mila", "Charlotte", "Paula", "Amelie", "Franziska", "Annika",
    ],
    surnames: [
      "Muller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann",
      "Schafer", "Koch", "Bauer", "Richter", "Klein", "Wolf", "Schroder", "Neumann", "Schwarz", "Zimmermann",
      "Braun", "Kruger", "Hofmann", "Hartmann", "Lange", "Schmitt", "Werner", "Krause", "Meier", "Lehmann",
      "Huber", "Gruber", "Steiner", "Keller", "Vogel",
    ],
  },
  italian: {
    boys: [
      "Leonardo", "Francesco", "Alessandro", "Lorenzo", "Mattia", "Andrea", "Gabriele", "Riccardo", "Tommaso",
      "Edoardo", "Matteo", "Giuseppe", "Antonio", "Marco", "Luca", "Giovanni", "Davide", "Federico", "Simone",
      "Stefano", "Paolo", "Roberto", "Salvatore", "Vincenzo", "Giorgio", "Fabio", "Enrico", "Pietro", "Nicola",
      "Massimo",
    ],
    girls: [
      "Sofia", "Giulia", "Aurora", "Alice", "Ginevra", "Emma", "Giorgia", "Greta", "Beatrice", "Anna", "Chiara",
      "Francesca", "Martina", "Sara", "Elena", "Valentina", "Federica", "Alessia", "Silvia", "Paola", "Laura",
      "Rosa", "Lucia", "Bianca", "Vittoria", "Ludovica", "Camilla", "Matilde", "Noemi", "Serena",
    ],
    surnames: [
      "Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci", "Marino", "Greco", "Bruno",
      "Gallo", "Conti", "De Luca", "Mancini", "Costa", "Giordano", "Rizzo", "Lombardi", "Moretti", "Barbieri",
      "Fontana", "Santoro", "Mariani", "Rinaldi", "Caruso", "Ferrara", "Galli", "Martini", "Leone", "Longo",
      "Gentile", "Martinelli", "Vitale", "Serra",
    ],
  },
  dutch: {
    boys: [
      "Daan", "Sem", "Lucas", "Levi", "Finn", "Bram", "Milan", "Thijs", "Jesse", "Ruben", "Lars", "Stijn",
      "Jasper", "Sven", "Bas", "Joris", "Koen", "Pieter", "Willem", "Jan", "Hendrik", "Maarten", "Niels", "Thomas",
      "Tim", "Gijs", "Sander", "Wouter", "Joost", "Rik",
    ],
    girls: [
      "Emma", "Julia", "Tess", "Sophie", "Mila", "Sara", "Lotte", "Anna", "Fleur", "Isa", "Eva", "Noor", "Lisa",
      "Femke", "Sanne", "Anouk", "Iris", "Roos", "Maud", "Lieke", "Esmee", "Jasmijn", "Marieke", "Inge", "Anke",
      "Ilse", "Fenna", "Saskia", "Mirjam", "Nina",
    ],
    surnames: [
      "de Jong", "Jansen", "de Vries", "van den Berg", "van Dijk", "Bakker", "Janssen", "Visser", "Smit", "Meijer",
      "de Boer", "Mulder", "de Groot", "Bos", "Vos", "Peters", "Hendriks", "van Leeuwen", "Dekker", "Brouwer",
      "de Wit", "Dijkstra", "Smits", "de Graaf", "van der Meer", "van der Linden", "Kok", "Jacobs", "de Haan",
      "Vermeulen",
    ],
  },
  nordic: {
    boys: [
      "Lars", "Erik", "Anders", "Johan", "Nils", "Magnus", "Henrik", "Oskar", "Axel", "Emil", "William", "Liam",
      "Elias", "Hugo", "Lucas", "Filip", "Isak", "Jonas", "Mathias", "Kristian", "Sondre", "Sander", "Jakob",
      "Rasmus", "Mikkel", "Frederik", "Viktor", "Gustav", "Olav", "Bjorn",
    ],
    girls: [
      "Astrid", "Ingrid", "Freja", "Saga", "Maja", "Elsa", "Alma", "Ebba", "Wilma", "Alva", "Selma", "Linnea",
      "Ida", "Nora", "Emma", "Sofie", "Ingeborg", "Sigrid", "Karin", "Sanna", "Hanna", "Malin", "Frida", "Thea",
      "Liv", "Signe", "Kristin", "Mette", "Line", "Camilla",
    ],
    surnames: [
      "Andersson", "Johansson", "Karlsson", "Nilsson", "Eriksson", "Larsson", "Olsson", "Persson", "Svensson",
      "Gustafsson", "Hansen", "Johansen", "Olsen", "Larsen", "Andersen", "Pedersen", "Nilsen", "Kristiansen",
      "Jensen", "Nielsen", "Christensen", "Rasmussen", "Jorgensen", "Madsen", "Berg", "Lindberg", "Lund", "Holm",
      "Bakken", "Haugen",
    ],
  },
  finnish: {
    boys: [
      "Eino", "Onni", "Leo", "Elias", "Oliver", "Veeti", "Aatu", "Juho", "Mikko", "Matti", "Jukka", "Antti",
      "Ville", "Jari", "Timo", "Kari", "Pekka", "Lauri", "Tuomas", "Joonas", "Rasmus", "Andres", "Kristjan",
      "Martin", "Markus", "Siim", "Toomas", "Juhani", "Ilmari", "Otto",
    ],
    girls: [
      "Aino", "Eevi", "Sofia", "Helmi", "Ella", "Emilia", "Venla", "Aada", "Lilja", "Siiri", "Anni", "Laura",
      "Johanna", "Maria", "Tiina", "Sanna", "Riikka", "Minna", "Hanna", "Elina", "Kaisa", "Liisa", "Maarja",
      "Kertu", "Kristiina", "Triin", "Katariina", "Ilona", "Pihla", "Noora",
    ],
    surnames: [
      "Korhonen", "Virtanen", "Makinen", "Nieminen", "Makela", "Hamalainen", "Laine", "Heikkinen", "Koskinen",
      "Jarvinen", "Lehtonen", "Lehtinen", "Saarinen", "Salminen", "Heinonen", "Niemi", "Heikkila", "Kinnunen",
      "Salonen", "Turunen", "Tamm", "Saar", "Sepp", "Magi", "Kask", "Kukk", "Rebane", "Ilves", "Parn", "Koiv",
    ],
  },
  polish: {
    boys: [
      "Jakub", "Jan", "Antoni", "Szymon", "Filip", "Kacper", "Mateusz", "Michal", "Piotr", "Pawel", "Tomasz",
      "Krzysztof", "Marcin", "Lukasz", "Adam", "Wojciech", "Bartosz", "Dawid", "Kamil", "Grzegorz", "Tomas",
      "Jiri", "Petr", "Ondrej", "Lukas", "Martin", "Vojtech", "Marek", "Peter", "Juraj",
    ],
    girls: [
      "Zuzanna", "Julia", "Maja", "Zofia", "Hanna", "Lena", "Alicja", "Maria", "Amelia", "Oliwia", "Natalia",
      "Agnieszka", "Katarzyna", "Malgorzata", "Magdalena", "Joanna", "Anna", "Ewa", "Karolina", "Aleksandra",
      "Tereza", "Eliska", "Adela", "Klara", "Lucie", "Petra", "Jana", "Veronika", "Barbora", "Katarina",
    ],
    surnames: [
      "Nowak", "Kowalski", "Wisniewski", "Wojcik", "Kowalczyk", "Kaminski", "Lewandowski", "Zielinski",
      "Szymanski", "Wozniak", "Dabrowski", "Kozlowski", "Jankowski", "Mazur", "Kwiatkowski", "Krawczyk",
      "Piotrowski", "Grabowski", "Novak", "Svoboda", "Novotny", "Dvorak", "Cerny", "Prochazka", "Kucera", "Vesely",
      "Horak", "Nemec", "Kovac", "Horvath",
    ],
  },
  russian: {
    boys: [
      "Alexander", "Dmitri", "Maxim", "Ivan", "Artem", "Mikhail", "Nikita", "Sergei", "Andrei", "Alexei",
      "Vladimir", "Yuri", "Pavel", "Nikolai", "Igor", "Oleg", "Roman", "Kirill", "Egor", "Timur", "Bogdan",
      "Taras", "Mykola", "Oleksandr", "Viktor", "Anatoly", "Arman", "Nursultan", "Daniyar", "Yerlan",
    ],
    girls: [
      "Anastasia", "Maria", "Sofia", "Anna", "Daria", "Polina", "Alisa", "Ekaterina", "Olga", "Tatiana", "Natalia",
      "Irina", "Svetlana", "Elena", "Yulia", "Ksenia", "Valentina", "Oksana", "Viktoria", "Kristina", "Alina",
      "Vera", "Lyudmila", "Galina", "Nadia", "Larisa", "Aigerim", "Dana", "Aruzhan", "Kamila",
    ],
    surnames: [
      "Ivanov", "Smirnov", "Kuznetsov", "Popov", "Vasiliev", "Petrov", "Sokolov", "Mikhailov", "Novikov",
      "Fedorov", "Morozov", "Volkov", "Alekseev", "Lebedev", "Semenov", "Egorov", "Pavlov", "Kozlov", "Stepanov",
      "Nikolaev", "Orlov", "Shevchenko", "Kovalenko", "Bondarenko", "Tkachenko", "Kravchenko", "Melnyk", "Boyko",
      "Nazarbayev", "Akhmetov",
    ],
  },
  southslavic: {
    boys: [
      "Luka", "Marko", "Stefan", "Nikola", "Milos", "Aleksandar", "Ivan", "Petar", "Filip", "Dusan", "Nemanja",
      "Vuk", "Matej", "Josip", "Ante", "Tomislav", "Dario", "Goran", "Zoran", "Dragan", "Bojan", "Milan", "Jovan",
      "Lazar", "Mihajlo", "Ognjen", "Darko", "Vladimir", "Srdjan", "Ivo",
    ],
    girls: [
      "Milica", "Ana", "Jelena", "Marija", "Sara", "Mia", "Lana", "Ivana", "Teodora", "Katarina", "Nina", "Dunja",
      "Petra", "Lucija", "Ema", "Iva", "Tamara", "Jovana", "Snezana", "Dragana", "Vesna", "Maja", "Mila",
      "Andjela", "Kristina", "Martina", "Tea", "Sanja", "Bojana", "Gordana",
    ],
    surnames: [
      "Jovanovic", "Petrovic", "Nikolic", "Markovic", "Djordjevic", "Stojanovic", "Ilic", "Stankovic", "Pavlovic",
      "Milosevic", "Horvat", "Kovacevic", "Babic", "Maric", "Juric", "Novak", "Kovacic", "Knezevic", "Vukovic",
      "Markovic", "Tomic", "Popovic", "Lukic", "Bozic", "Radic", "Simic", "Mitrovic", "Zivkovic", "Kostic",
      "Saric",
    ],
  },
  romanian: {
    boys: [
      "Andrei", "Alexandru", "Stefan", "David", "Matei", "Mihai", "Ionut", "Gabriel", "Florin", "Adrian",
      "Cristian", "Bogdan", "Razvan", "Vlad", "Marius", "Dragos", "Sorin", "Catalin", "Radu", "Tudor", "Bence",
      "Mate", "Levente", "Daniel", "Adam", "Balazs", "Gergo", "Laszlo", "Zoltan", "Istvan",
    ],
    girls: [
      "Maria", "Elena", "Ioana", "Andreea", "Alexandra", "Ana", "Bianca", "Diana", "Gabriela", "Mihaela",
      "Cristina", "Roxana", "Raluca", "Simona", "Irina", "Daria", "Sofia", "Antonia", "Larisa", "Teodora", "Hanna",
      "Anna", "Zsofia", "Luca", "Reka", "Eszter", "Viktoria", "Noemi", "Kata", "Petra",
    ],
    surnames: [
      "Popescu", "Ionescu", "Popa", "Pop", "Radu", "Dumitru", "Stan", "Stoica", "Gheorghe", "Matei", "Ciobanu",
      "Rusu", "Munteanu", "Constantin", "Moldovan", "Nagy", "Kovacs", "Toth", "Szabo", "Horvath", "Varga", "Kiss",
      "Molnar", "Nemeth", "Farkas", "Balogh", "Papp", "Takacs", "Juhasz", "Lakatos",
    ],
  },
  greek: {
    boys: [
      "Georgios", "Konstantinos", "Dimitrios", "Ioannis", "Nikolaos", "Panagiotis", "Christos", "Vasileios",
      "Athanasios", "Evangelos", "Michail", "Spyridon", "Alexandros", "Stavros", "Andreas", "Petros", "Theodoros",
      "Emmanouil", "Kostas", "Nikos", "Giorgos", "Yannis", "Stelios", "Thanos", "Lefteris", "Manolis", "Achilleas",
      "Antonis", "Pavlos", "Leonidas",
    ],
    girls: [
      "Maria", "Eleni", "Aikaterini", "Vasiliki", "Sofia", "Angeliki", "Georgia", "Dimitra", "Konstantina",
      "Paraskevi", "Christina", "Eirini", "Anastasia", "Panagiota", "Ioanna", "Despina", "Athina", "Zoe", "Chrysa",
      "Kalliopi", "Theodora", "Stavroula", "Fotini", "Evangelia", "Niki", "Marina", "Danai", "Ariadni", "Myrto",
      "Iliana",
    ],
    surnames: [
      "Papadopoulos", "Papadakis", "Georgiou", "Nikolaidis", "Dimitriou", "Konstantinidis", "Ioannidis", "Vlachos",
      "Papageorgiou", "Karagiannis", "Oikonomou", "Antoniou", "Christodoulou", "Pappas", "Makris", "Alexiou",
      "Athanasiou", "Stavrou", "Michailidis", "Angelopoulos", "Kostopoulos", "Theodorou", "Vasileiou",
      "Panagiotou", "Zervas", "Galanis", "Raptis", "Kyriakou", "Lambrou", "Economou",
    ],
  },
  georgian: {
    boys: [
      "Giorgi", "Luka", "Nikoloz", "Davit", "Lasha", "Levan", "Irakli", "Zurab", "Tornike", "Sandro", "Mikheil",
      "Saba", "Vakhtang", "Giga", "Otar", "Beka", "Tamaz", "Shota", "Archil", "Nika",
    ],
    girls: [
      "Nino", "Mariam", "Ana", "Tamar", "Elene", "Salome", "Natia", "Ketevan", "Eka", "Lika", "Mari", "Sopho",
      "Nana", "Teona", "Nutsa", "Barbare", "Tamta", "Maka", "Lela", "Khatia",
    ],
    surnames: [
      "Beridze", "Kapanadze", "Gelashvili", "Maisuradze", "Giorgadze", "Lomidze", "Tsiklauri", "Bolkvadze",
      "Kvaratskhelia", "Nozadze", "Shengelia", "Gvaramia", "Abashidze", "Japaridze", "Chkheidze", "Khutsishvili",
      "Dolidze", "Gogoladze", "Kiknadze", "Mikeladze",
    ],
  },
  turkish: {
    boys: [
      "Yusuf", "Eymen", "Omer", "Mustafa", "Ahmet", "Mehmet", "Emir", "Ali", "Kerem", "Burak", "Emre", "Murat",
      "Hakan", "Serkan", "Can", "Cem", "Baris", "Deniz", "Ozan", "Kaan", "Arda", "Efe", "Hasan", "Huseyin",
      "Ibrahim", "Ismail", "Selim", "Tolga", "Volkan", "Onur",
    ],
    girls: [
      "Zeynep", "Elif", "Defne", "Ecrin", "Azra", "Nehir", "Asel", "Eylul", "Ayse", "Fatma", "Emine", "Hatice",
      "Merve", "Esra", "Busra", "Seda", "Gizem", "Ebru", "Derya", "Ozge", "Yasemin", "Selin", "Irem", "Damla",
      "Melis", "Ceren", "Pinar", "Sibel", "Tugba", "Nur",
    ],
    surnames: [
      "Yilmaz", "Kaya", "Demir", "Sahin", "Celik", "Yildiz", "Yildirim", "Ozturk", "Aydin", "Ozdemir", "Arslan",
      "Dogan", "Kilic", "Aslan", "Cetin", "Kara", "Koc", "Kurt", "Ozkan", "Simsek", "Polat", "Ozcan", "Korkmaz",
      "Cakir", "Erdogan", "Yavuz", "Can", "Acar", "Sen", "Aktas",
    ],
  },
  arabic: {
    boys: [
      "Mohammed", "Ahmed", "Ali", "Omar", "Youssef", "Khalid", "Hassan", "Hussein", "Ibrahim", "Abdullah",
      "Mahmoud", "Mustafa", "Karim", "Tariq", "Faisal", "Hamza", "Bilal", "Samir", "Rami", "Nabil", "Ziad",
      "Walid", "Fahad", "Saeed", "Majid", "Adel", "Amir", "Sultan", "Rashid", "Yasser",
    ],
    girls: [
      "Fatima", "Aisha", "Maryam", "Noor", "Layla", "Sara", "Hana", "Amira", "Yasmin", "Rania", "Lina", "Dalia",
      "Huda", "Salma", "Mona", "Reem", "Nadia", "Zainab", "Rana", "Leila", "Jana", "Malak", "Farah", "Lamar",
      "Dana", "Ghada", "Samira", "Khadija", "Amal", "Nour",
    ],
    surnames: [
      "Al-Sayed", "Hassan", "Ali", "Ibrahim", "Mahmoud", "Mansour", "Haddad", "Khalil", "Nasser", "Saleh",
      "Abdullah", "Al-Farsi", "Al-Rashid", "Al-Mansouri", "Al-Qahtani", "Al-Harbi", "Al-Otaibi", "Al-Zahrani",
      "Khoury", "Aziz", "Farouk", "Hamdan", "Darwish", "Najjar", "Saad", "Youssef", "Bakr", "Benali", "Bouzid",
      "Belkacem",
    ],
  },
  persian: {
    boys: [
      "Ali", "Mohammad", "Reza", "Hossein", "Amir", "Mehdi", "Hamid", "Saeed", "Arash", "Babak", "Dariush", "Kian",
      "Kourosh", "Omid", "Parsa", "Farhad", "Navid", "Behzad", "Siavash", "Ahmad", "Mustafa", "Wahid", "Hamid",
      "Javad", "Shahram", "Bijan", "Payam", "Pouya", "Sina", "Ehsan",
    ],
    girls: [
      "Fatemeh", "Zahra", "Maryam", "Sara", "Narges", "Leila", "Parisa", "Shirin", "Nazanin", "Mahsa", "Niloufar",
      "Roya", "Yasaman", "Azadeh", "Hasti", "Ava", "Setareh", "Golnaz", "Taraneh", "Elham", "Farzaneh", "Soraya",
      "Mina", "Laleh", "Bahar", "Zainab", "Fariba", "Shabnam", "Tahmina", "Mitra",
    ],
    surnames: [
      "Mohammadi", "Hosseini", "Ahmadi", "Rezaei", "Moradi", "Karimi", "Jafari", "Rahimi", "Hashemi", "Sadeghi",
      "Mousavi", "Ghasemi", "Kazemi", "Ebrahimi", "Najafi", "Tehrani", "Shirazi", "Esfahani", "Amini", "Bagheri",
      "Nazari", "Akbari", "Rostami", "Safavi", "Farahani", "Popal", "Durrani", "Karzai", "Wardak", "Noori",
    ],
  },
  hebrew: {
    boys: [
      "David", "Yosef", "Ariel", "Noam", "Itai", "Eitan", "Daniel", "Amit", "Omer", "Yonatan", "Moshe", "Avraham",
      "Yitzhak", "Yaakov", "Shlomo", "Uri", "Gal", "Tal", "Roi", "Lior", "Ido", "Yuval", "Nadav", "Asaf", "Eyal",
      "Ofer", "Gil", "Ron", "Ben", "Elad",
    ],
    girls: [
      "Noa", "Tamar", "Maya", "Yael", "Shira", "Talia", "Avigail", "Michal", "Sarah", "Rivka", "Leah", "Rachel",
      "Hila", "Neta", "Adi", "Shir", "Gali", "Noga", "Dana", "Inbar", "Keren", "Orly", "Liat", "Efrat", "Ayelet",
      "Tali", "Yarden", "Hadas", "Roni", "Lihi",
    ],
    surnames: [
      "Cohen", "Levi", "Mizrahi", "Peretz", "Biton", "Dahan", "Avraham", "Friedman", "Malka", "Azoulay", "Katz",
      "Yosef", "David", "Amar", "Ohana", "Hadad", "Gabay", "Ben-David", "Shapiro", "Goldberg", "Rosen", "Weiss",
      "Klein", "Levin", "Ashkenazi", "Segal", "Kaplan", "Ben-Ami", "Golan", "Navon",
    ],
  },
  indian: {
    boys: [
      "Aarav", "Vihaan", "Arjun", "Aditya", "Reyansh", "Krishna", "Ishaan", "Rohan", "Rahul", "Amit", "Vikram",
      "Sanjay", "Rajesh", "Anil", "Suresh", "Ravi", "Karan", "Nikhil", "Pranav", "Siddharth", "Aryan", "Dev",
      "Harsh", "Manish", "Deepak", "Prakash", "Bikash", "Sagar", "Bishal", "Sunil",
    ],
    girls: [
      "Aadhya", "Ananya", "Diya", "Saanvi", "Priya", "Pooja", "Neha", "Kavya", "Anjali", "Divya", "Shreya", "Riya",
      "Isha", "Meera", "Lakshmi", "Sunita", "Anita", "Kiran", "Nisha", "Aishwarya", "Sneha", "Swati", "Deepika",
      "Radha", "Sita", "Gita", "Asha", "Pallavi", "Tanvi", "Kritika",
    ],
    surnames: [
      "Sharma", "Verma", "Patel", "Gupta", "Singh", "Kumar", "Reddy", "Iyer", "Nair", "Rao", "Joshi", "Mehta",
      "Shah", "Desai", "Kapoor", "Malhotra", "Chopra", "Agarwal", "Bansal", "Mishra", "Pandey", "Tiwari",
      "Chauhan", "Yadav", "Pillai", "Menon", "Banerjee", "Chatterjee", "Shrestha", "Thapa",
    ],
  },
  southasianmuslim: {
    boys: [
      "Muhammad", "Ahmed", "Ali", "Hassan", "Hamza", "Usman", "Bilal", "Imran", "Faisal", "Zain", "Ayaan",
      "Rayyan", "Arif", "Kamran", "Asif", "Tanvir", "Rakib", "Sakib", "Rahim", "Karim", "Fahim", "Nasir", "Shahid",
      "Junaid", "Waqar", "Saad", "Adnan", "Danish", "Tahir", "Rafiq",
    ],
    girls: [
      "Ayesha", "Fatima", "Zainab", "Maryam", "Hira", "Sana", "Mahnoor", "Aiman", "Iqra", "Amna", "Sadia",
      "Nusrat", "Farzana", "Tasnim", "Sumaiya", "Nadia", "Rabia", "Saima", "Shabnam", "Rukhsana", "Anika",
      "Tahmina", "Sharmin", "Mehwish", "Areeba", "Hafsa", "Laiba", "Noor", "Bushra", "Samina",
    ],
    surnames: [
      "Khan", "Ahmed", "Hussain", "Ali", "Malik", "Qureshi", "Chaudhry", "Butt", "Sheikh", "Raza", "Siddiqui",
      "Akhtar", "Iqbal", "Rahman", "Islam", "Hossain", "Chowdhury", "Uddin", "Begum", "Sarkar", "Mia", "Haque",
      "Alam", "Mahmud", "Karim", "Bhuiyan", "Javed", "Abbasi", "Mirza", "Shah",
    ],
  },
  chinese: {
    boys: [
      "Wei", "Jun", "Hao", "Yi", "Ming", "Lei", "Jie", "Tao", "Qiang", "Chen", "Bo", "Yang", "Zhen", "Kai", "Jian",
      "Feng", "Long", "Hui", "Xiang", "Yu", "Zihan", "Haoran", "Yuxuan", "Junjie", "Kelvin", "Jason", "Ryan",
      "Marcus", "Ethan", "Alvin",
    ],
    girls: [
      "Mei", "Li", "Xin", "Jing", "Yan", "Hua", "Ling", "Ying", "Fang", "Lan", "Xiu", "Ting", "Na", "Min", "Qing",
      "Yue", "Zixuan", "Yutong", "Xinyi", "Shu", "Hui", "Rui", "Wen", "Ya", "Jia", "Grace", "Michelle", "Vivian",
      "Rachel", "Cheryl",
    ],
    surnames: [
      "Wang", "Li", "Zhang", "Liu", "Chen", "Yang", "Huang", "Zhao", "Wu", "Zhou", "Xu", "Sun", "Ma", "Zhu", "Hu",
      "Guo", "He", "Lin", "Gao", "Luo", "Zheng", "Liang", "Tan", "Lim", "Ng", "Wong", "Chan", "Lee", "Lau", "Tsai",
    ],
  },
  japanese: {
    boys: [
      "Haruto", "Sota", "Yuto", "Riku", "Haruki", "Hinata", "Ren", "Kaito", "Takumi", "Daiki", "Hiroshi",
      "Takeshi", "Kenji", "Satoshi", "Yuki", "Shota", "Kazuki", "Ryota", "Kenta", "Daisuke", "Akira", "Makoto",
      "Naoki", "Tatsuya", "Yusuke", "Kota", "Sora", "Minato", "Itsuki", "Taiga",
    ],
    girls: [
      "Yui", "Hina", "Sakura", "Mio", "Aoi", "Rin", "Yuna", "Himari", "Akari", "Haruka", "Yuki", "Ayaka", "Misaki",
      "Nanami", "Saki", "Mai", "Emi", "Kana", "Riko", "Miyu", "Kaori", "Naomi", "Keiko", "Yoko", "Tomoko", "Mei",
      "Hana", "Koharu", "Tsumugi", "Aiko",
    ],
    surnames: [
      "Sato", "Suzuki", "Takahashi", "Tanaka", "Watanabe", "Ito", "Yamamoto", "Nakamura", "Kobayashi", "Kato",
      "Yoshida", "Yamada", "Sasaki", "Yamaguchi", "Matsumoto", "Inoue", "Kimura", "Hayashi", "Shimizu", "Yamazaki",
      "Mori", "Abe", "Ikeda", "Hashimoto", "Ishikawa", "Ogawa", "Fujita", "Okada", "Goto", "Hasegawa",
    ],
  },
  korean: {
    boys: [
      "Min-jun", "Seo-jun", "Do-yun", "Ye-jun", "Si-woo", "Ha-jun", "Ji-ho", "Jun-seo", "Hyun-woo", "Ji-hoon",
      "Sung-min", "Dong-hyun", "Jae-won", "Tae-yang", "Woo-jin", "Seung-ho", "Jin-woo", "Kyung-soo", "Sang-hoon",
      "Young-ho", "Joon-ho", "Min-ho", "Jae-hyun", "Hyun-jin", "Yoon-ho", "Eun-woo", "Chan-yeol", "Tae-hyun",
      "Jung-ho", "Seok-jin",
    ],
    girls: [
      "Seo-yeon", "Ha-eun", "Ji-woo", "Seo-yun", "Min-seo", "Ha-yoon", "Ji-yoo", "Chae-won", "Su-ah", "Ji-min",
      "Soo-jin", "Hye-jin", "Eun-ji", "Yu-na", "Da-eun", "Ye-jin", "Min-ji", "Su-bin", "Na-yeon", "Ji-eun",
      "Hyun-joo", "Mi-young", "Eun-young", "So-yeon", "Jin-ah", "Seul-gi", "Yeon-woo", "Ga-eun", "Bo-ra",
      "Hye-won",
    ],
    surnames: [
      "Kim", "Lee", "Park", "Choi", "Jung", "Kang", "Cho", "Yoon", "Jang", "Lim", "Han", "Oh", "Seo", "Shin",
      "Kwon", "Hwang", "Ahn", "Song", "Jeon", "Hong", "Yoo", "Ko", "Moon", "Yang", "Son", "Bae", "Baek", "Heo",
      "Nam", "Noh",
    ],
  },
  vietnamese: {
    boys: [
      "Minh", "Anh", "Duc", "Huy", "Khoa", "Long", "Nam", "Phuc", "Quang", "Tuan", "Thanh", "Hieu", "Hoang", "Bao",
      "Dung", "Hai", "Kiet", "Loc", "Nhat", "Phong", "Quoc", "Son", "Tai", "Thang", "Trung", "Viet", "Vinh", "Dat",
      "Khang", "Hung",
    ],
    girls: [
      "Linh", "Ngoc", "Lan", "Mai", "Huong", "Thao", "Trang", "Phuong", "Hoa", "Hanh", "Nhung", "Yen", "Thu", "Vy",
      "Anh", "Chi", "Ha", "My", "Nga", "Quynh", "Tam", "Thuy", "Uyen", "Van", "Xuan", "Diep", "Giang", "Khanh",
      "Nhi", "Tram",
    ],
    surnames: [
      "Nguyen", "Tran", "Le", "Pham", "Hoang", "Huynh", "Phan", "Vu", "Vo", "Dang", "Bui", "Do", "Ho", "Ngo",
      "Duong", "Ly", "Truong", "Dinh", "Lam", "Mai", "Trinh", "Luong", "Cao", "Ta", "Thai", "Vuong", "Ha", "Kieu",
      "Tang", "Chau",
    ],
  },
  thai: {
    boys: [
      "Somchai", "Somsak", "Anan", "Chaiwat", "Kittisak", "Nattapong", "Prasert", "Sakda", "Thanawat", "Wichai",
      "Apichat", "Chatchai", "Kasem", "Narong", "Pichit", "Sombat", "Suriya", "Thawatchai", "Worawut", "Yuthana",
      "Krit", "Phakin", "Pongsak", "Rattana", "Sarawut", "Teerawat", "Arthit", "Boonmee", "Chanin", "Ekachai",
    ],
    girls: [
      "Somsri", "Malee", "Siriporn", "Ratana", "Kanya", "Nong", "Pranee", "Sumalee", "Wanida", "Araya", "Chalisa",
      "Duangjai", "Jintana", "Kanokwan", "Lalita", "Nattaya", "Orathai", "Pimchanok", "Ploy", "Rungnapa",
      "Supaporn", "Thida", "Wipada", "Yupin", "Achara", "Busaba", "Chompoo", "Jarunee", "Napat", "Sasithorn",
    ],
    surnames: [
      "Saetang", "Srisuk", "Chaiyaporn", "Wongsawat", "Rattanakorn", "Kongsuk", "Thongdee", "Phromma", "Boonyarat",
      "Sukprasert", "Jaidee", "Chantharasorn", "Kaewmanee", "Sangthong", "Suwannarat", "Inthasorn", "Panyawong",
      "Wattanakul", "Sirikul", "Charoenpol", "Thepsiri", "Pattanapong", "Siriwat", "Somboon", "Rungrueang",
      "Kittikun", "Ngamsiri", "Prasertsuk", "Thammasat", "Yodsuwan",
    ],
  },
  filipino: {
    boys: [
      "Jose", "Juan", "Mark", "John Paul", "Christian", "Angelo", "Carlo", "Paolo", "Miguel", "Gabriel", "Rafael",
      "Joshua", "Jericho", "Kenneth", "Ramon", "Rodrigo", "Antonio", "Emmanuel", "Jayson", "Bong", "Jun", "Nonoy",
      "Ferdinand", "Arnel", "Rogelio", "Dante", "Efren", "Manny", "Ronaldo", "Joel",
    ],
    girls: [
      "Maria", "Angel", "Kristine", "Princess", "Mary Joy", "Jasmine", "Andrea", "Nicole", "Camille", "Bea",
      "Patricia", "Rosalie", "Marites", "Lourdes", "Corazon", "Imelda", "Teresa", "Josephine", "Rowena", "Maricel",
      "Jennylyn", "Lea", "Regine", "Kathryn", "Liza", "Charmaine", "Joanna", "Divina", "Gemma", "Ligaya",
    ],
    surnames: [
      "Santos", "Reyes", "Cruz", "Bautista", "Ocampo", "Garcia", "Mendoza", "Torres", "Tomas", "Andrada",
      "Castillo", "Flores", "Villanueva", "Ramos", "Castro", "Rivera", "Aquino", "Navarro", "Salazar", "Mercado",
      "Dela Cruz", "De Leon", "Pascual", "Aguilar", "Manalo", "Gonzales", "Lopez", "Soriano", "Dizon", "Macaraeg",
    ],
  },
  malay: {
    boys: [
      "Muhammad", "Ahmad", "Adam", "Aiman", "Arif", "Budi", "Agus", "Bambang", "Dedi", "Eko", "Fajar", "Hadi",
      "Irfan", "Joko", "Rizky", "Rudi", "Slamet", "Wahyu", "Yusuf", "Hafiz", "Faris", "Danial", "Amir", "Haziq",
      "Iskandar", "Razak", "Syafiq", "Zulkifli", "Hakim", "Imran",
    ],
    girls: [
      "Siti", "Nur", "Aisyah", "Putri", "Dewi", "Sri", "Ayu", "Fitri", "Indah", "Rina", "Wulan", "Ratna", "Intan",
      "Kartika", "Mega", "Nurul", "Farah", "Aina", "Hana", "Sofea", "Zulaikha", "Aminah", "Balqis", "Damia",
      "Liyana", "Nadia", "Qistina", "Syafiqah", "Yasmin", "Zahra",
    ],
    surnames: [
      "Wijaya", "Santoso", "Saputra", "Hidayat", "Pratama", "Kusuma", "Setiawan", "Gunawan", "Susanto", "Nugroho",
      "Halim", "Siregar", "Sihombing", "Lubis", "Harahap", "Rahman", "Abdullah", "Ismail", "Hassan", "Ibrahim",
      "Othman", "Yusof", "Razak", "Hamid", "Salleh", "Aziz", "Ahmad", "Bakar", "Latif", "Ariffin",
    ],
  },
  mongolian: {
    boys: [
      "Bat-Erdene", "Batbayar", "Ganbaatar", "Enkhbayar", "Temuulen", "Tumur", "Bold", "Chinggis", "Erdene",
      "Munkh-Erdene", "Sukhbaatar", "Ganzorig", "Tsogt", "Altangerel", "Bilguun", "Temuujin", "Dorj",
      "Naranbaatar", "Otgonbayar", "Khuyag",
    ],
    girls: [
      "Oyunchimeg", "Enkhjargal", "Altantsetseg", "Sarnai", "Bolormaa", "Khulan", "Narantsetseg", "Anu", "Solongo",
      "Tsetseg", "Nomin", "Uyanga", "Gerel", "Saruul", "Delger", "Ariunaa", "Odval", "Tuya", "Maral", "Zaya",
    ],
    surnames: [
      "Batbold", "Ganbold", "Enkhbold", "Bayar", "Dorj", "Tseren", "Erdene", "Sukh", "Gantulga", "Purev", "Damdin",
      "Lkhagva", "Tumen", "Ochir", "Baatar", "Jargal", "Munkh", "Nyam", "Altan", "Batsaikhan",
    ],
  },
  nigerian: {
    boys: [
      "Chinedu", "Emeka", "Oluwaseun", "Tunde", "Ade", "Babajide", "Chukwuemeka", "Ifeanyi", "Obinna", "Segun",
      "Femi", "Kunle", "Musa", "Ibrahim", "Abubakar", "Uche", "Kelechi", "Nnamdi", "Tobi", "Dayo", "Kwame", "Kofi",
      "Yaw", "Kwabena", "Chidi", "Olumide", "Yusuf", "Sani", "Ikenna", "Damilola",
    ],
    girls: [
      "Chiamaka", "Ngozi", "Adaeze", "Funmilayo", "Folake", "Yetunde", "Aisha", "Amina", "Blessing", "Chioma",
      "Ifeoma", "Nneka", "Oluwakemi", "Titilayo", "Zainab", "Halima", "Bukola", "Kemi", "Temitope", "Adeola",
      "Abena", "Akosua", "Ama", "Efua", "Esi", "Precious", "Grace", "Nkechi", "Uju", "Ronke",
    ],
    surnames: [
      "Okafor", "Okonkwo", "Adeyemi", "Ogunleye", "Balogun", "Eze", "Nwosu", "Obi", "Okeke", "Ibrahim", "Bello",
      "Abubakar", "Adebayo", "Olawale", "Chukwu", "Nwachukwu", "Onyeka", "Akinola", "Afolabi", "Oyelaran",
      "Mensah", "Boateng", "Owusu", "Asante", "Danjuma", "Yusuf", "Lawal", "Ogbonna", "Uzor", "Ojo",
    ],
  },
  eastafrican: {
    boys: [
      "Brian", "Kevin", "Dennis", "Collins", "Joseph", "David", "Samuel", "Peter", "John", "Daniel", "George",
      "Stephen", "Francis", "Charles", "Felix", "Victor", "Baraka", "Juma", "Hassan", "Musa", "Ronald", "Ivan",
      "Isaac", "Moses", "Emmanuel", "Patrick", "Tendai", "Farai", "Tatenda", "Tinashe",
    ],
    girls: [
      "Faith", "Mercy", "Grace", "Joy", "Esther", "Ruth", "Wanjiku", "Akinyi", "Atieno", "Nyokabi", "Njeri",
      "Achieng", "Zawadi", "Amani", "Neema", "Rehema", "Halima", "Sarah", "Brenda", "Sharon", "Patience", "Gloria",
      "Florence", "Rudo", "Chipo", "Nyasha", "Tsitsi", "Rumbidzai", "Vimbai", "Tariro",
    ],
    surnames: [
      "Otieno", "Odhiambo", "Ochieng", "Mwangi", "Kamau", "Njoroge", "Kariuki", "Wanjiru", "Kiprono", "Kipchoge",
      "Cheruiyot", "Mutua", "Musyoka", "Nyambura", "Okello", "Mukasa", "Ssemakula", "Nakato", "Kato", "Byaruhanga",
      "Moyo", "Ncube", "Sibanda", "Dube", "Ndlovu", "Chikwanha", "Mutasa", "Banda", "Phiri", "Mlambo",
    ],
  },
  southafrican: {
    boys: [
      "Thabo", "Sipho", "Lwazi", "Bongani", "Mandla", "Themba", "Sizwe", "Kagiso", "Lethabo", "Tshepo", "Karabo",
      "Neo", "Musa", "Johan", "Pieter", "Willem", "Hendrik", "Ruan", "Dewald", "Francois", "Liam", "Ethan",
      "Jayden", "Lunga", "Siyabonga", "Andile", "Mpho", "Tumelo", "Vusi", "Xolani",
    ],
    girls: [
      "Nomvula", "Thandiwe", "Lerato", "Palesa", "Zanele", "Nandi", "Ayanda", "Naledi", "Lindiwe", "Busisiwe",
      "Khanyisile", "Mbali", "Precious", "Refilwe", "Boitumelo", "Anel", "Marike", "Elize", "Annelie", "Chantelle",
      "Megan", "Kayla", "Amahle", "Lesedi", "Nokuthula", "Sibongile", "Thandeka", "Kgomotso", "Dineo", "Zinhle",
    ],
    surnames: [
      "Nkosi", "Dlamini", "Ndlovu", "Khumalo", "Mkhize", "Zulu", "Sithole", "Mahlangu", "Mokoena", "Molefe",
      "Mthembu", "Ngcobo", "Naidoo", "Botha", "van der Merwe", "Pretorius", "du Plessis", "Smit", "Venter",
      "Steyn", "Coetzee", "Nel", "Joubert", "Fourie", "Kruger", "Maseko", "Shabalala", "Radebe", "Tshabalala",
      "Mabaso",
    ],
  },
  ethiopian: {
    boys: [
      "Abebe", "Dawit", "Yohannes", "Tesfaye", "Getachew", "Mulugeta", "Kebede", "Bekele", "Haile", "Solomon",
      "Tewodros", "Yonas", "Biniam", "Henok", "Mesfin", "Girma", "Alemayehu", "Ermias", "Fikru", "Samuel", "Ahmed",
      "Ali", "Abdi", "Hassan", "Omar", "Mohamed", "Yusuf", "Ismail", "Ibrahim", "Mahad",
    ],
    girls: [
      "Almaz", "Tigist", "Selam", "Hiwot", "Meron", "Bethlehem", "Mekdes", "Rahel", "Tsion", "Hana", "Liya",
      "Eden", "Saba", "Yordanos", "Kidist", "Marta", "Aster", "Genet", "Mahlet", "Ruth", "Fadumo", "Hodan",
      "Amina", "Hawa", "Asha", "Khadra", "Sahra", "Ifrah", "Nimco", "Deeqa",
    ],
    surnames: [
      "Tesfaye", "Bekele", "Haile", "Kebede", "Alemu", "Getachew", "Tadesse", "Mekonnen", "Girma", "Wolde",
      "Abebe", "Desta", "Mengistu", "Ayele", "Gebre", "Assefa", "Lemma", "Tefera", "Worku", "Yilma", "Abdi",
      "Ahmed", "Farah", "Hassan", "Mohamed", "Osman", "Warsame", "Ali", "Guelleh", "Dirie",
    ],
  },
  congolese: {
    boys: [
      "Jean", "Pierre", "Patrick", "Joseph", "Christian", "Didier", "Fiston", "Kabila", "Mbala", "Tshibola",
      "Junior", "Gloire", "Merveille", "Exauce", "Dieudonne", "Fabrice", "Cedric", "Emmanuel", "Olivier", "Serge",
      "Antonio", "Mateus", "Joao", "Manuel", "Paulo", "Adilson", "Edson", "Helder", "Nelson", "Wilson",
    ],
    girls: [
      "Marie", "Grace", "Esther", "Sarah", "Mireille", "Nadine", "Chantal", "Josephine", "Fatou", "Benedicte",
      "Gracia", "Divine", "Merveille", "Ornella", "Rachel", "Ruth", "Prisca", "Christelle", "Sandrine", "Patience",
      "Ana", "Maria", "Joana", "Teresa", "Isabel", "Luisa", "Marta", "Rosa", "Fernanda", "Celeste",
    ],
    surnames: [
      "Kabongo", "Mbuyi", "Tshimanga", "Kasongo", "Ilunga", "Mukendi", "Kalala", "Mbala", "Nkulu", "Lukusa",
      "Mutombo", "Kabila", "Tshisekedi", "Lumumba", "Makiadi", "Mavinga", "Nzuzi", "Ngoy", "Kalonji", "Banza",
      "Dos Santos", "Fernandes", "Neto", "Lourenco", "Domingos", "Cabral", "Mendes", "Sebastiao", "Manuel",
      "Pedro",
    ],
  },
  caribbean: {
    boys: [
      "Jean", "Pierre", "Jacques", "Emmanuel", "Ricardo", "Wilson", "Junior", "Kervens", "Mackenson", "Stanley",
      "Ronald", "Frantz", "Jude", "Fritz", "Andre", "Garry", "Joel", "Lesly", "Marc", "Reginald",
    ],
    girls: [
      "Marie", "Rose", "Nadege", "Fabienne", "Guerline", "Magalie", "Rachelle", "Edeline", "Mirlande", "Widline",
      "Dieula", "Nathalie", "Sabine", "Roselaure", "Esther", "Mireille", "Christela", "Yveline", "Bertha",
      "Lourdie",
    ],
    surnames: [
      "Jean-Baptiste", "Pierre", "Joseph", "Louis", "Charles", "Francois", "Jean-Louis", "Paul", "Etienne",
      "Saint-Fleur", "Desir", "Augustin", "Delva", "Toussaint", "Celestin", "Baptiste", "Noel", "Dorval",
      "Florestal", "Bien-Aime",
    ],
  },
  pacific: {
    boys: [
      "Sione", "Tavita", "Ioane", "Malakai", "Faleolo", "Tama", "Pita", "Lui", "Mose", "Tui", "Peter", "John",
      "Michael", "David", "Joseph", "Kila", "Gabriel", "Simon", "Paul", "James",
    ],
    girls: [
      "Mele", "Losa", "Lagi", "Ana", "Sina", "Fetu", "Mere", "Talia", "Vai", "Ofa", "Mary", "Grace", "Rose",
      "Ruth", "Esther", "Kila", "Joy", "Hannah", "Sarah", "Martha",
    ],
    surnames: [
      "Tuilagi", "Faleolo", "Leavasa", "Sapolu", "Toleafoa", "Aiono", "Fuimaono", "Seiuli", "Tauiliili", "Paepae",
      "Kila", "Namaliu", "Somare", "Kapi", "Waigani", "Tau", "Morea", "Aisi", "Wari", "Kapa",
    ],
  },
};

// =====================================================================================================
// 3. REGIONS
// =====================================================================================================
// people.region in a country block. A country without looks of its own uses its region's looks.
const COUNTRY_REGIONS = {
  "Northern Europe": { code: "neu", looks: { northernEuropean: 84, african: 3, southAsian: 3, eastAsian: 2, middleEastern: 2, mestizo: 2, southeastAsian: 1.5, pacificIslander: 0.5 } },
  "Southern Europe": { code: "seu", looks: { southernEuropean: 84, mestizo: 5, middleEastern: 3, african: 2, eastAsian: 2, southAsian: 2, southeastAsian: 1, pacificIslander: 1 } },
  "Eastern Europe": { code: "eeu", looks: { northernEuropean: 88, middleEastern: 3, african: 2, centralAsian: 3, eastAsian: 2, southAsian: 2 } },
  "North America": { code: "nam" },
  "Central America & Caribbean": { code: "cam", looks: { mestizo: 55, african: 18, northernEuropean: 12, indigenous: 10, eastAsian: 0.5, southAsian: 1, middleEastern: 1, pacificIslander: 1.5 } },
  "South America": { code: "sam", looks: { mestizo: 45, northernEuropean: 35, indigenous: 10, african: 8, eastAsian: 1, southAsian: 0.5, middleEastern: 0.5 } },
  "Middle East & North Africa": { code: "mena", looks: { middleEastern: 75, southernEuropean: 8, african: 6, southAsian: 6, centralAsian: 4, eastAsian: 1 } },
  "Sub-Saharan Africa": { code: "ssa", looks: { african: 88, mestizo: 4, middleEastern: 4, northernEuropean: 1.5, southAsian: 1.5, eastAsian: 1 } },
  "East Asia": { code: "eas", looks: { eastAsian: 94, mestizo: 1, african: 1, southeastAsian: 2, northernEuropean: 1, southAsian: 0.5, middleEastern: 0.5 } },
  "Southeast Asia": { code: "seas", looks: { southeastAsian: 70, eastAsian: 15, mestizo: 5, southAsian: 5, african: 3, northernEuropean: 1, middleEastern: 1 } },
  "South Asia": { code: "sas", looks: { southAsian: 85, middleEastern: 5, eastAsian: 3, southeastAsian: 3, african: 2, northernEuropean: 2 } },
  "Central Asia & Caucasus": { code: "cas", looks: { centralAsian: 55, middleEastern: 15, northernEuropean: 15, eastAsian: 5, southAsian: 5, african: 3 } },
  "Oceania": { code: "oce", looks: { northernEuropean: 70, eastAsian: 12, indigenous: 8, southAsian: 4, southeastAsian: 3, pacificIslander: 2, african: 1 } },
  "Pacific Islands": { code: "pac", looks: { pacificIslander: 70, eastAsian: 10, southeastAsian: 8, northernEuropean: 8, indigenous: 2, southAsian: 1, african: 1 } },
};

// =====================================================================================================
// 4. THE BUILDER
// =====================================================================================================
// Turns the blocks above into the tables the game and the packs read. You don't need to change anything here
// to add a country.
(() => {
  // LOOK GROUPS: people.looks names -> the short codes the Demographics pack uses
  const LOOK_GROUPS = {
    northernEuropean: "w",
    southernEuropean: "sw",
    african: "b",
    mestizo: "m",
    indigenous: "i",
    eastAsian: "ea",
    southeastAsian: "sea",
    southAsian: "sa",
    middleEastern: "me",
    centralAsian: "ca",
    pacificIslander: "p",
  };
  const looksText = (looks) =>
    Object.entries(looks)
      .map(([group, percent]) => {
        if (!LOOK_GROUPS[group]) throw new Error("country.js: unknown looks group " + group);
        return LOOK_GROUPS[group] + ":" + percent;
      })
      .join(" ");
  const regionOf = (name) => {
    if (!COUNTRY_REGIONS[name]) throw new Error("country.js: unknown region " + name);
    return COUNTRY_REGIONS[name];
  };

  const countries = {}, cities = {};
  const fxRates = {}, currencyCode = {}, symbol = {}, noDecimals = new Set();
  const populationMix = {}, region = {}, regionMix = {};
  const namePools = {}, poolForCountry = {}, usesEnglishPool = new Set();
  for (const [name, list] of Object.entries(COUNTRY_NAME_LISTS)) namePools[name] = { m: list.boys, f: list.girls, last: list.surnames };
  for (const area of Object.values(COUNTRY_REGIONS)) if (area.looks) regionMix[area.code] = looksText(area.looks);

  for (const [code, country] of Object.entries(window.COUNTRY_LIST)) {
    countries[code] = [country.name, country.capital];
    cities[code] = country.cities;
    const people = country.people || {};
    if (people.names === "english") usesEnglishPool.add(code);
    else if (typeof people.names === "string") poolForCountry[code] = people.names;
    else if (people.names) {
      namePools[code] = { m: people.names.boys, f: people.names.girls, last: people.names.surnames };
      poolForCountry[code] = code;
    }
    if (people.looks) populationMix[code] = looksText(people.looks);
    if (people.region) region[code] = regionOf(people.region).code;
    const money = country.money;
    if (money) {
      if (money.currency) currencyCode[code] = money.currency;
      if (money.symbol != null) symbol[code] = money.symbol;
      if (money.perDollar != null) fxRates[code] = money.perDollar;
      if (money.decimals === false) noDecimals.add(money.currency.toLowerCase());
    }
  }

  window.COUNTRIES = countries;
  window.CITIES = cities;
  window.COUNTRY_DATA = { fxRates, currencyCode, symbol, noDecimals, populationMix, regionMix, region };

  // Hungary has its own first names (surnames come from its list)
  const HUNGARIAN_FIRST_NAMES = {
    m: [
      "Bence", "Mate", "Levente", "Daniel", "Adam", "Balazs", "Gergo", "Laszlo", "Zoltan", "Istvan", "Peter",
      "Tamas", "Attila", "Gabor", "Krisztian",
    ],
    f: [
      "Hanna", "Anna", "Zsofia", "Luca", "Reka", "Eszter", "Viktoria", "Noemi", "Kata", "Petra", "Zsuzsanna",
      "Erzsebet", "Judit", "Agnes", "Dora",
    ],
  };
  let englishPool = null; // built the first time it's needed

  window.NAMES_FOR = (country) => {
    if (usesEnglishPool.has(country) && window.NAME_POOL) {
      if (!englishPool) {
        // the main list ends with Latin American surnames, starting at "Silva": leave those out
        const lastNames = NAME_POOL.last;
        const latinStart = lastNames.indexOf("Silva");
        englishPool = { m: NAME_POOL.m, f: NAME_POOL.f, last: latinStart > 0 ? lastNames.slice(0, latinStart) : lastNames };
      }
      return englishPool;
    }
    const poolName = poolForCountry[country];
    if (!poolName) return null;
    const pool = namePools[poolName];
    // Hungary: its own first names, and its list's surnames after the first 15
    if (country === "hu") return { m: HUNGARIAN_FIRST_NAMES.m, f: HUNGARIAN_FIRST_NAMES.f, last: pool.last.slice(15) };
    // Romania: only the first 20 first names and the first 15 surnames of its list
    if (country === "ro") return { m: pool.m.slice(0, 20), f: pool.f.slice(0, 20), last: pool.last.slice(0, 15) };
    return pool;
  };
})();
