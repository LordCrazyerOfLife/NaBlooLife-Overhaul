/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
      66.08, 70.71, 64.56, 64.29, 49.11, 69.61, 96.2, 94.35, 58.75, 86.15, 99.05, 81.36, 81.68, 87.87, 78.78,
      54.58, 99.15, 95, 74.38, 82.2, 107.23, 71.95, 81.1, 98.73, 95.52, 120.51, 156.66, 157.2, 202.4, 300,
      248.48, 164.58, 77.9, 59.93, 99.9, 104.04, 144.13, 179.9, 120.85, 154.76, 150.24, 131.13, 110.96, 119.4,
      135.89, 152.32, 192.91, 177.2, 181.16, 177.3, 200.13, 235.41, 269.23, 291.9, 280.9, 404.39, 488.4,
      499.47, 435.69, 583.65, 679.36, 615.89, 731.14, 652.1, 762.95, 874.13, 969.26, 785.69, 905.11, 943.75,
      800.36, 838.92, 890.2, 1020.02, 850.86, 616.24, 852.41, 1004.65, 831.17, 805.01, 838.74, 963.99, 875,
      1046.54, 1258.64, 1211.57, 1546.67, 1895.95, 1938.83, 2168.57, 2753.2, 2633.66, 3168.83, 3301.11,
      3754.09, 3834.44, 5117.12, 6448.27, 7908.25, 9181.43, 11497.12, 10786.85, 10021.5, 8341.63, 10453.92,
      10783.01, 10717.5, 12463.15, 13264.82, 8776.39, 10428.05,
    ],
    t = (t) => (t >= 1900 && t <= 2009 ? e[t - 1899] / e[t - 1900] - 1 : 0.07 + 0.3 * (o("mkt", t) - 0.5));
  function o(e, t) {
    let o = 2166136261;
    for (const s of `${e}|${t}`) o = Math.imul(o ^ s.charCodeAt(0), 16777619);
    return (o ^= o >>> 13), (o = Math.imul(o, 2246822507)), (o ^= o >>> 16), (o >>> 0) / 4294967296;
  }
  const s = (e, t) => (Array.isArray(e) ? (e.filter((e) => e[0] <= t).pop() || e[0])[1] : e),
    n = new Set([
      "ibm",
      "cocacola",
      "ford",
      "exxon",
      "exxon-1999",
      "sears",
      "disney",
      "mcdonalds",
      "walmart",
      "walmart-2008",
      "apple",
      "apple-1998",
      "microsoft",
      "microsoft-2012",
      "intel",
      "intel-2006",
      "cisco",
      "cisco-2016",
      "amazon",
    ]),
    a = [
      [
        "UP",
        "UP",
        FL_I18N.L("STOCKS1900_UNION_PACIFIC"),
        "unionpacific",
        1900,
        0,
        "",
        47,
        1,
        { 1901: 0.6, 1906: 0.3, 1907: -0.35 },
        FL_I18N.L("STOCKS1900_RAILROADS_ARE_THE_STOCK_MARKET"),
        [[1900, 1910]],
      ],
      [
        "PRR",
        [
          [0, "PRR"],
          [1968, "PC"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_PENNSYLVANIA_RAILROAD")],
          [1968, FL_I18N.L("STOCKS1900_PENN_CENTRAL")],
        ],
        "pennrr",
        1900,
        1970,
        "bust",
        66,
        0.8,
        { 1969: -0.4, 1970: -0.85 },
        FL_I18N.L("STOCKS1900_THE_STANDARD_RAILROAD_OF_THE"),
        [[1900, 1910]],
      ],
      [
        "NYC",
        "NYC",
        FL_I18N.L("STOCKS1900_NEW_YORK_CENTRAL"),
        "nycentral",
        1900,
        1968,
        "into:PRR",
        135,
        0.9,
        {},
        FL_I18N.L("STOCKS1900_THE_VANDERBILT_RAILROAD"),
        [[1900, 1910]],
      ],
      [
        "X",
        [
          [0, "X"],
          [1986, "USX"],
          [2001, "X"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_U_S_STEEL")],
          [1986, "USX"],
          [2001, FL_I18N.L("STOCKS1900_U_S_STEEL")],
        ],
        "ussteel",
        1901,
        0,
        "",
        43,
        1.3,
        { 1907: -0.5, 1915: 0.9, 1929: -0.2, 1931: -0.6 },
        FL_I18N.L("STOCKS1900_THE_FIRST_BILLION_DOLLAR_COMPANY"),
        [[1901, 1910]],
      ],
      [
        "SO",
        "SO",
        FL_I18N.L("STOCKS1900_STANDARD_OIL"),
        "standardoil",
        1900,
        1911,
        "into:SOJ",
        700,
        0.6,
        { 1906: 0.1 },
        FL_I18N.L("STOCKS1900_ROCKEFELLER_S_OIL_EMPIRE"),
        [[1900, 1911]],
      ],
      [
        "AMC",
        "AMC",
        FL_I18N.L("STOCKS1900_AMALGAMATED_COPPER"),
        "amalgamated",
        1900,
        1915,
        "cash",
        90,
        1.6,
        { 1901: 0.3, 1903: -0.4, 1907: -0.5 },
        FL_I18N.L("STOCKS1900_COPPER_WIRES_THE_ELECTRIC_AGE"),
        [[1900, 1907]],
      ],
      [
        "T",
        "T",
        "AT&T",
        "att",
        1900,
        0,
        "",
        160,
        0.5,
        {},
        FL_I18N.L("STOCKS1900_THE_TELEPHONE_MONOPOLY_THAT_NEVER"),
        [
          [1900, 1910],
          [1930, 1939],
        ],
      ],
      [
        "GE",
        "GE",
        FL_I18N.L("STOCKS1900_GENERAL_ELECTRIC"),
        "ge",
        1900,
        0,
        "",
        150,
        1.1,
        { 1928: 0.5 },
        FL_I18N.L("STOCKS1900_EDISON_S_ELECTRIC_COMPANY"),
        [
          [1900, 1910],
          [1920, 1929],
        ],
      ],
      [
        "SOJ",
        [
          [0, "SOJ"],
          [1972, "XON"],
          [1999, "XOM"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_STANDARD_OIL_OF_NEW_JERSEY")],
          [1972, FL_I18N.L("INVEST_EXXON")],
          [1999, "ExxonMobil"],
        ],
        [
          [0, "standardoil"],
          [1972, "exxon"],
          [1999, "exxon-1999"],
        ],
        1911,
        0,
        "",
        400,
        0.9,
        { 1973: 0.15, 1974: -0.2, 1979: 0.3, 1980: 0.4 },
        FL_I18N.L("STOCKS1900_THE_BIGGEST_PIECE_OF_THE"),
        [
          [1911, 1919],
          [1973, 1981],
        ],
      ],
      [
        "MOB",
        [
          [0, "SNY"],
          [1966, "MOB"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_STANDARD_OIL_OF_NEW_YORK")],
          [1931, "Socony-Vacuum"],
          [1966, FL_I18N.L("STOCKS1900_MOBIL")],
        ],
        "mobil",
        1911,
        1999,
        "into:SOJ",
        250,
        0.9,
        {},
        FL_I18N.L("STOCKS1900_BORN_FROM_THE_STANDARD_OIL"),
        [[1911, 1919]],
      ],
      [
        "SOC",
        [
          [0, "SOC"],
          [1984, "CHV"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_STANDARD_OIL_OF_CALIFORNIA")],
          [1984, FL_I18N.L("STOCKS1900_CHEVRON")],
        ],
        "chevron",
        1911,
        0,
        "",
        200,
        0.9,
        { 1973: 0.2, 1979: 0.3 },
        FL_I18N.L("STOCKS1900_BORN_FROM_THE_STANDARD_OIL"),
        [[1911, 1919]],
      ],
      [
        "SOI",
        [
          [0, "SOI"],
          [1985, "AN"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_STANDARD_OIL_OF_INDIANA")],
          [1985, FL_I18N.L("STOCKS1900_AMOCO")],
        ],
        "amoco",
        1911,
        1998,
        "cash",
        200,
        0.9,
        {},
        FL_I18N.L("STOCKS1900_BORN_FROM_THE_STANDARD_OIL"),
        [[1911, 1919]],
      ],
      [
        "GM",
        "GM",
        FL_I18N.L("STOCKS1900_GENERAL_MOTORS"),
        "gm",
        1911,
        2009,
        "bust",
        40,
        1.5,
        { 1915: 3.5, 1916: 0.4, 1920: -0.65, 1928: 0.6, 1929: -0.45, 1930: -0.4, 1931: -0.5, 2008: -0.85 },
        FL_I18N.L("STOCKS1900_EVERYONE_WANTS_A_MOTOR_CAR"),
        [
          [1911, 1929],
          [1940, 1945],
        ],
      ],
      [
        "GT",
        "GT",
        FL_I18N.L("STOCKS1900_GOODYEAR"),
        "goodyear",
        1912,
        0,
        "",
        60,
        1.3,
        { 1920: -0.7 },
        FL_I18N.L("STOCKS1900_TIRES_FOR_THE_MOTOR_AGE"),
        [[1912, 1919]],
      ],
      [
        "UR",
        "UR",
        [
          [0, FL_I18N.L("STOCKS1900_U_S_RUBBER")],
          [1967, FL_I18N.L("STOCKS1900_UNIROYAL")],
        ],
        "usrubber",
        1900,
        1985,
        "cash",
        30,
        1.3,
        { 1915: 0.8 },
        FL_I18N.L("STOCKS1900_TIRES_AND_RUBBER_BOOTS"),
        [[1911, 1919]],
      ],
      [
        "BS",
        "BS",
        FL_I18N.L("INVEST_BETHLEHEM_STEEL"),
        "bethlehem",
        1905,
        2001,
        "bust",
        20,
        1.3,
        { 1915: 11, 1916: -0.2, 1917: -0.4 },
        FL_I18N.L("STOCKS1900_A_WWI_WAR_BABY_MAKING"),
        [
          [1914, 1918],
          [1940, 1945],
        ],
      ],
      [
        "DD",
        "DD",
        "DuPont",
        "dupont",
        1915,
        0,
        "",
        120,
        1,
        { 1915: 2.4, 1916: 0.4 },
        FL_I18N.L("STOCKS1900_GUNPOWDER_FOR_THE_GREAT_WAR"),
        [[1914, 1918]],
      ],
      [
        "RCA",
        "RCA",
        FL_I18N.L("STOCKS1900_RADIO_CORPORATION_OF_AMERICA"),
        "rca",
        1920,
        1986,
        "cash",
        2,
        1.6,
        {
          1924: 0.6,
          1925: 0.6,
          1926: 0.2,
          1927: 1,
          1928: 3.6,
          1929: -0.43,
          1930: -0.7,
          1931: -0.65,
          1932: -0.4,
          1933: 0.4,
          1954: 0.5,
          1955: 0.3,
        },
        FL_I18N.L("STOCKS1900_RADIO_IS_THE_HOTTEST_THING"),
        [
          [1924, 1929],
          [1950, 1959],
        ],
      ],
      [
        "S",
        "S",
        FL_I18N.L("INVEST_SEARS_ROEBUCK"),
        "sears",
        1906,
        2018,
        "bust",
        97,
        1.1,
        { 1928: 0.4, 1929: -0.3, 2017: -0.7 },
        FL_I18N.L("STOCKS1900_MAIL_ORDER_SHOPPING_FOR_EVERY"),
        [[1920, 1929]],
      ],
      [
        "MW",
        "MW",
        FL_I18N.L("STOCKS1900_MONTGOMERY_WARD"),
        "montgomeryward",
        1913,
        1976,
        "cash",
        30,
        1.4,
        { 1920: -0.6, 1926: 0.4, 1927: 0.6, 1928: 1.2, 1929: -0.6, 1930: -0.5, 1931: -0.5 },
        FL_I18N.L("STOCKS1900_MAIL_ORDER_SHOPPING_RIVAL_TO"),
        [[1925, 1929]],
      ],
      [
        "IUI",
        "IUI",
        FL_I18N.L("STOCKS1900_INSULL_UTILITY_INVESTMENTS"),
        "insull",
        1928,
        1932,
        "bust",
        30,
        1,
        { 1929: 0.6, 1930: -0.55, 1931: -0.8, 1932: -0.97 },
        FL_I18N.L("STOCKS1900_SAMUEL_INSULL_S_ELECTRIC_UTILITY"),
        [[1928, 1929]],
      ],
      [
        "WRA",
        "WRA",
        FL_I18N.L("STOCKS1900_WRIGHT_AERONAUTICAL"),
        "wright",
        1920,
        1929,
        "cash",
        10,
        1.4,
        { 1927: 2.5, 1928: 1 },
        FL_I18N.L("STOCKS1900_BUILT_THE_ENGINE_ON_LINDBERGH"),
        [[1927, 1929]],
      ],
      [
        FL_I18N.L("STOCKS1900_GSTC"),
        FL_I18N.L("STOCKS1900_GSTC"),
        FL_I18N.L("STOCKS1900_GOLDMAN_SACHS_TRADING_CORP"),
        "goldmansachs",
        1928,
        1933,
        "cash",
        104,
        1,
        { 1929: -0.6, 1930: -0.7, 1931: -0.8, 1932: -0.5 },
        FL_I18N.L("STOCKS1900_AN_INVESTMENT_TRUST_BOUGHT_ON"),
        [[1928, 1929]],
      ],
      [
        "PG",
        "PG",
        FL_I18N.L("STOCKS1900_PROCTER_GAMBLE"),
        "pg",
        1900,
        0,
        "",
        60,
        0.6,
        {},
        FL_I18N.L("STOCKS1900_SOAP_SELLS_IN_GOOD_TIMES"),
        [[1930, 1939]],
      ],
      [
        "KO",
        "KO",
        "Coca-Cola",
        "cocacola",
        1919,
        0,
        "",
        40,
        0.7,
        { 1920: -0.5, 1921: 0.2, 1972: 0.3, 1973: -0.2, 1974: -0.4 },
        FL_I18N.L("STOCKS1900_A_NICKEL_TREAT_EVEN_IN"),
        [
          [1930, 1939],
          [1970, 1973],
        ],
      ],
      [
        "HM",
        "HM",
        FL_I18N.L("STOCKS1900_HOMESTAKE_MINING"),
        "homestake",
        1900,
        2001,
        "cash",
        70,
        0.1,
        {
          1930: 0.3,
          1931: 0.5,
          1932: 0.5,
          1933: 0.9,
          1934: 0.5,
          1974: 0.6,
          1979: 0.8,
          1980: 0.3,
          1981: -0.4,
        },
        FL_I18N.L("STOCKS1900_GOLD_RISES_WHEN_EVERYTHING_ELSE"),
        [
          [1930, 1936],
          [1974, 1980],
        ],
      ],
      [
        "ND",
        "DR",
        FL_I18N.L("STOCKS1900_NATIONAL_DISTILLERS"),
        "distillers",
        1924,
        1989,
        "cash",
        20,
        1,
        { 1932: 0.9, 1933: 1.2, 1934: -0.3 },
        FL_I18N.L("STOCKS1900_READY_FOR_THE_END_OF"),
        [[1932, 1934]],
      ],
      [
        "SH",
        "SH",
        FL_I18N.L("STOCKS1900_SCHENLEY_DISTILLERS"),
        "schenley",
        1933,
        1971,
        "cash",
        15,
        1.1,
        { 1933: 1.5 },
        FL_I18N.L("STOCKS1900_WHISKEY_IS_LEGAL_AGAIN"),
        [[1933, 1937]],
      ],
      [
        "BA",
        "BA",
        [
          [0, FL_I18N.L("STOCKS1900_BOEING_AIRPLANE")],
          [1961, FL_I18N.L("INVEST_BOEING")],
        ],
        "boeing",
        1934,
        0,
        "",
        8,
        1.4,
        { 1939: 0.6, 1940: 0.3, 1945: -0.2, 1958: 0.3 },
        FL_I18N.L("STOCKS1900_BOMBERS_FOR_THE_WAR_JETS"),
        [
          [1939, 1945],
          [1958, 1959],
        ],
      ],
      [
        "LK",
        [
          [0, "LK"],
          [1995, "LMT"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_LOCKHEED")],
          [1995, FL_I18N.L("STOCKS1900_LOCKHEED_MARTIN")],
        ],
        "lockheed",
        1934,
        0,
        "",
        3,
        1.5,
        { 1939: 1, 1940: 0.5, 1970: -0.7, 1971: -0.2 },
        FL_I18N.L("STOCKS1900_WARPLANES_ROLL_OFF_THE_LINE"),
        [[1939, 1945]],
      ],
      [
        "DGL",
        [
          [0, "DGL"],
          [1967, "MD"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_DOUGLAS_AIRCRAFT")],
          [1967, FL_I18N.L("STOCKS1900_MCDONNELL_DOUGLAS")],
        ],
        "douglas",
        1928,
        1997,
        "into:BA",
        20,
        1.4,
        { 1939: 0.6, 1940: 0.4, 1966: -0.4 },
        FL_I18N.L("STOCKS1900_BUILDER_OF_THE_DC_3"),
        [[1939, 1945]],
      ],
      [
        "C",
        "C",
        FL_I18N.L("CARS_CHRYSLER"),
        "chrysler",
        1925,
        1998,
        "cash",
        50,
        1.5,
        { 1928: 0.5, 1929: -0.6, 1979: -0.5, 1980: -0.3, 1982: 1.5, 1983: 1 },
        FL_I18N.L("STOCKS1900_CAR_FACTORIES_TURNED_INTO_TANK"),
        [[1940, 1945]],
      ],
      [
        "ZE",
        "ZE",
        FL_I18N.L("STOCKS1900_ZENITH_RADIO"),
        "zenith",
        1923,
        1999,
        "bust",
        10,
        1.4,
        { 1950: 0.6, 1954: 0.6, 1955: 0.4, 1958: 0.5, 1959: 0.6, 1970: -0.4 },
        FL_I18N.L("STOCKS1900_A_TELEVISION_IN_EVERY_LIVING"),
        [[1950, 1959]],
      ],
      [
        "MOT",
        "MOT",
        FL_I18N.L("EMAIL_POOL_MOTOROLA"),
        "motorola",
        1943,
        0,
        "",
        10,
        1.4,
        { 1954: 0.5, 1959: 0.9, 1999: 0.6, 2e3: -0.6, 2001: -0.3 },
        FL_I18N.L("STOCKS1900_TVS_CAR_RADIOS_AND_TRANSISTORS"),
        [[1950, 1965]],
      ],
      [
        "IBM",
        "IBM",
        "IBM",
        "ibm",
        1916,
        0,
        "",
        50,
        1.2,
        { 1950: 0.3, 1954: 0.6, 1955: 0.5, 1958: 0.6, 1959: 0.3, 1973: -0.2, 1974: -0.35, 1993: -0.15 },
        FL_I18N.L("STOCKS1900_COMPUTERS_ARE_THE_FUTURE"),
        [
          [1955, 1972],
          [1980, 1985],
        ],
      ],
      [
        "TXN",
        "TXN",
        FL_I18N.L("STOCKS1900_TEXAS_INSTRUMENTS"),
        "ti",
        1953,
        0,
        "",
        5,
        1.6,
        { 1955: 1, 1958: 0.9, 1959: 1.4, 1960: 0.2, 1962: -0.5 },
        FL_I18N.L("STOCKS1900_TRANSISTORS_AND_THE_FIRST_CHIPS"),
        [[1955, 1961]],
      ],
      [
        "PRD",
        "PRD",
        FL_I18N.L("INVEST_POLAROID"),
        "polaroid",
        1937,
        2001,
        "bust",
        10,
        1.4,
        { 1957: 0.5, 1958: 0.6, 1959: 0.6, 1960: 0.3, 1972: 0.3, 1973: -0.55, 1974: -0.65 },
        FL_I18N.L("STOCKS1900_INSTANT_PICTURES_IN_SIXTY_SECONDS"),
        [[1955, 1972]],
      ],
      [
        "XRX",
        [
          [0, "HAL"],
          [1961, "XRX"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_HALOID")],
          [1958, FL_I18N.L("STOCKS1900_HALOID_XEROX")],
          [1961, FL_I18N.L("INVEST_XEROX")],
        ],
        "xerox",
        1936,
        0,
        "",
        5,
        1.4,
        { 1959: 1.5, 1960: 0.6, 1961: 1.2, 1963: 0.6, 1964: 0.4, 1973: -0.3, 1974: -0.6 },
        FL_I18N.L("STOCKS1900_THE_COPYING_MACHINE_CHANGES_EVERY"),
        [[1959, 1972]],
      ],
      [
        "F",
        "F",
        FL_I18N.L("INVEST_FORD_MOTOR"),
        "ford",
        1956,
        0,
        "",
        64.5,
        1.3,
        { 2008: -0.6, 2009: 3 },
        FL_I18N.L("STOCKS1900_THE_BIGGEST_IPO_IN_HISTORY"),
        [[1956, 1957]],
      ],
      [
        "ITT",
        "ITT",
        "ITT",
        "itt",
        1920,
        0,
        "",
        20,
        1.3,
        { 1965: 0.4, 1966: 0.2, 1967: 0.6, 1969: -0.3, 1973: -0.4, 1974: -0.5 },
        FL_I18N.L("STOCKS1900_A_CONGLOMERATE_THAT_BUYS_EVERYTHING"),
        [[1963, 1969]],
      ],
      [
        "LTV",
        "LTV",
        "Ling-Temco-Vought",
        "ltv",
        1961,
        1986,
        "bust",
        20,
        1.5,
        { 1965: 0.8, 1966: 0.6, 1967: 1, 1968: 0.1, 1969: -0.65, 1970: -0.7 },
        FL_I18N.L("STOCKS1900_THE_HOTTEST_GO_GO_CONGLOMERATE"),
        [[1963, 1968]],
      ],
      [
        "LIT",
        "LIT",
        FL_I18N.L("STOCKS1900_LITTON_INDUSTRIES"),
        "litton",
        1953,
        2001,
        "cash",
        5,
        1.4,
        { 1958: 0.8, 1960: 0.5, 1962: 0.4, 1965: 0.6, 1966: 0.3, 1968: -0.4, 1969: -0.4 },
        FL_I18N.L("STOCKS1900_DEFENSE_ELECTRONICS_CONGLOMERATE"),
        [[1958, 1967]],
      ],
      [
        "GW",
        [
          [0, "GW"],
          [1989, "PCI"],
        ],
        [
          [0, "Gulf+Western"],
          [1989, FL_I18N.L("STOCKS1900_PARAMOUNT_COMMUNICATIONS")],
        ],
        "gulfwestern",
        1958,
        1994,
        "cash",
        5,
        1.4,
        { 1964: 0.6, 1965: 0.8, 1966: 0.6, 1967: 0.6, 1969: -0.5, 1970: -0.3 },
        FL_I18N.L("STOCKS1900_OWNS_EVERYTHING_FROM_ZINC_TO"),
        [[1964, 1968]],
      ],
      [
        "MCD",
        "MCD",
        "McDonald's",
        "mcdonalds",
        1965,
        0,
        "",
        22.5,
        1.2,
        { 1966: 0.6, 1967: 0.4, 1969: 0.6, 1971: 0.5, 1973: -0.3, 1974: -0.45 },
        FL_I18N.L("STOCKS1900_HAMBURGERS_ACROSS_AMERICA"),
        [[1966, 1973]],
      ],
      [
        "AVP",
        "AVP",
        FL_I18N.L("INVEST_AVON_PRODUCTS"),
        "avon",
        1946,
        0,
        "",
        10,
        1.1,
        { 1972: 0.3, 1973: -0.5, 1974: -0.65 },
        FL_I18N.L("STOCKS1900_ONE_OF_THE_NIFTY_FIFTY"),
        [[1965, 1972]],
      ],
      [
        "DIS",
        "DIS",
        FL_I18N.L("STOCKS1900_WALT_DISNEY_PRODUCTIONS"),
        "disney",
        1957,
        0,
        "",
        14,
        1.3,
        { 1971: 0.6, 1972: 0.3, 1973: -0.4, 1974: -0.55 },
        FL_I18N.L("STOCKS1900_DISNEYLAND_AND_THE_NIFTY_FIFTY"),
        [[1970, 1972]],
      ],
      [
        "SLB",
        "SLB",
        FL_I18N.L("STOCKS1900_SCHLUMBERGER"),
        "schlumberger",
        1962,
        0,
        "",
        30,
        1.1,
        { 1973: 0.5, 1974: 0.15, 1976: 0.4, 1979: 0.9, 1980: 0.5, 1981: -0.3, 1982: -0.35 },
        FL_I18N.L("STOCKS1900_OIL_SERVICES_IN_THE_ENERGY"),
        [[1973, 1981]],
      ],
      [
        "WMT",
        "WMT",
        [
          [0, "Wal-Mart"],
          [2008, FL_I18N.L("INVEST_WALMART")],
        ],
        [
          [0, "walmart"],
          [2008, "walmart-2008"],
        ],
        1970,
        0,
        "",
        16.5,
        1.1,
        { 1975: 0.5, 1976: 0.4, 1980: 0.6, 1982: 0.6, 1983: 0.5, 1985: 0.4, 1986: 0.3 },
        FL_I18N.L("STOCKS1900_DISCOUNT_STORES_SPREADING_ACROSS_THE"),
        [[1980, 1992]],
      ],
      [
        FL_I18N.L("INVEST_INTC"),
        FL_I18N.L("INVEST_INTC"),
        FL_I18N.L("INVEST_INTEL"),
        [
          [0, "intel"],
          [2006, "intel-2006"],
        ],
        1971,
        0,
        "",
        23.5,
        1.5,
        { 1995: 0.8, 1996: 1.3, 1998: 0.7, 1999: 0.4, 2e3: -0.27, 2001: -0.2, 2002: -0.5 },
        FL_I18N.L("STOCKS1900_MICROCHIPS_INSIDE_EVERY_PC"),
        [[1995, 1999]],
      ],
      [
        FL_I18N.L("INVEST_AAPL"),
        FL_I18N.L("INVEST_AAPL"),
        [
          [0, FL_I18N.L("INVEST_APPLE_COMPUTER")],
          [2007, FL_I18N.L("EMAIL_POOL_APPLE")],
        ],
        [
          [0, "apple"],
          [1998, "apple-1998"],
        ],
        1980,
        0,
        "",
        22,
        1.5,
        {
          1981: -0.35,
          1982: 0.6,
          1983: -0.35,
          1986: 0.6,
          1996: -0.35,
          1997: -0.35,
          1998: 2.1,
          1999: 1.5,
          2e3: -0.7,
        },
        FL_I18N.L("STOCKS1900_PERSONAL_COMPUTERS_FOR_EVERYONE"),
        [
          [1980, 1983],
          [1998, 1999],
        ],
      ],
      [
        "DNA",
        "DNA",
        FL_I18N.L("STOCKS1900_GENENTECH"),
        "genentech",
        1980,
        2009,
        "cash",
        35,
        1.4,
        { 1981: -0.2, 1983: 0.3, 1986: 1.2, 1987: -0.3, 1988: -0.4 },
        FL_I18N.L("STOCKS1900_THE_FIRST_BIG_BIOTECH_COMPANY"),
        [[1980, 1983]],
      ],
      [
        FL_I18N.L("INVEST_MSFT"),
        FL_I18N.L("INVEST_MSFT"),
        FL_I18N.L("WEB_AND_MICROSOFT"),
        [
          [0, "microsoft"],
          [2012, "microsoft-2012"],
        ],
        1986,
        0,
        "",
        21,
        1.4,
        { 1990: 0.7, 1991: 1.2, 1995: 0.4, 1996: 0.9, 1997: 0.6, 1998: 1.1, 1999: 0.7, 2e3: -0.6 },
        FL_I18N.L("STOCKS1900_WINDOWS_ON_EVERY_DESK"),
        [[1990, 1999]],
      ],
      [
        FL_I18N.L("STOCKS1900_DELL"),
        FL_I18N.L("STOCKS1900_DELL"),
        FL_I18N.L("STOCKS1900_DELL_COMPUTER"),
        "dell",
        1988,
        2013,
        "cash",
        8.5,
        1.5,
        { 1995: 0.6, 1996: 2, 1997: 2.2, 1998: 2.5, 1999: 0.4, 2e3: -0.65 },
        FL_I18N.L("STOCKS1900_PCS_SOLD_BY_PHONE_AND"),
        [[1995, 1999]],
      ],
      [
        FL_I18N.L("INVEST_CSCO"),
        FL_I18N.L("INVEST_CSCO"),
        FL_I18N.L("INVEST_CISCO_SYSTEMS"),
        [
          [0, "cisco"],
          [2016, "cisco-2016"],
        ],
        1990,
        0,
        "",
        18,
        1.6,
        { 1995: 0.9, 1996: 0.7, 1997: 0.3, 1998: 1.5, 1999: 1.3, 2e3: -0.3, 2001: -0.5, 2002: -0.3 },
        FL_I18N.L("STOCKS1900_THE_PLUMBING_OF_THE_INTERNET"),
        [[1995, 2e3]],
      ],
      [
        FL_I18N.L("STOCKS1900_QCOM"),
        FL_I18N.L("STOCKS1900_QCOM"),
        FL_I18N.L("STOCKS1900_QUALCOMM"),
        "qualcomm",
        1991,
        0,
        "",
        16,
        1.5,
        { 1999: 26, 2e3: -0.5, 2001: -0.4 },
        FL_I18N.L("STOCKS1900_CHIPS_FOR_THE_MOBILE_PHONE"),
        [[1999, 1999]],
      ],
      [
        "AOL",
        [
          [0, FL_I18N.L("STOCKS1900_AMER")],
          [1996, "AOL"],
        ],
        [
          [0, FL_I18N.L("STOCKS1900_AMERICA_ONLINE")],
          [2001, FL_I18N.L("STOCKS1900_AOL_TIME_WARNER")],
        ],
        "aol",
        1992,
        0,
        "",
        8,
        1.5,
        {
          1993: 1.3,
          1994: 0.3,
          1995: 1.6,
          1996: -0.1,
          1997: 2.1,
          1998: 5.3,
          1999: 0.95,
          2e3: -0.55,
          2001: -0.1,
          2002: -0.6,
        },
        FL_I18N.L("STOCKS1900_YOU_VE_GOT_MAIL"),
        [[1995, 1999]],
      ],
      [
        FL_I18N.L("INVEST_NSCP"),
        FL_I18N.L("INVEST_NSCP"),
        FL_I18N.L("EMAIL_POOL_NETSCAPE"),
        "netscape",
        1995,
        1999,
        "into:AOL",
        58,
        1.5,
        { 1996: -0.1, 1997: -0.6, 1998: 1.5 },
        FL_I18N.L("STOCKS1900_THE_BROWSER_THAT_STARTED_THE"),
        [[1995, 1996]],
      ],
      [
        FL_I18N.L("STOCKS1900_YHOO"),
        FL_I18N.L("STOCKS1900_YHOO"),
        FL_I18N.L("STOCKS1900_YAHOO"),
        "yahoo",
        1996,
        2017,
        "cash",
        13,
        1.6,
        { 1997: 4, 1998: 5.8, 1999: 1, 2e3: -0.86, 2001: -0.4 },
        FL_I18N.L("STOCKS1900_THE_FRONT_PAGE_OF_THE"),
        [[1997, 1999]],
      ],
      [
        FL_I18N.L("INVEST_AMZN"),
        FL_I18N.L("INVEST_AMZN"),
        "Amazon.com",
        "amazon",
        1997,
        0,
        "",
        18,
        1.6,
        { 1997: 2.3, 1998: 9.7, 1999: 0.4, 2e3: -0.8, 2001: -0.3, 2002: 0.75 },
        FL_I18N.L("STOCKS1900_AN_ONLINE_BOOKSTORE"),
        [[1998, 1999]],
      ],
    ].map(([e, t, o, s, n, a, r, i, l, c, d, h]) => ({
      key: e,
      tick: t,
      name: o,
      logo: s,
      from: n,
      to: a,
      end: r,
      base: i,
      beta: l,
      ov: c,
      why: d,
      hot: h,
    })),
    r = Object.fromEntries(a.map((e) => [e.key, e])),
    i = {
      X: { 1901: 42, 1907: 25, 1929: 166, 1932: 27 },
      RCA: { 1927: 85, 1928: 386, 1929: 220, 1932: 26 },
      GM: { 1914: 82, 1915: 558 },
      BS: { 1914: 46, 1915: 460 },
      KO: { 1919: 40, 1920: 19.5 },
      AMZN: { 1997: 52, 1998: 321, 1999: 456, 2e3: 93, 2001: 65 },
      GSTC: { 1928: 104, 1932: 2 },
    },
    l = {
      IBM: [1955, 1972, 10],
      MSFT: [1986, 1999, 580],
      WMT: [1970, 1999, 5e3],
      MCD: [1965, 1999, 1300],
      XRX: [1958, 1972, 60],
      KO: [1919, 1999, 6700],
      INTC: [1971, 1999, 1800],
      DELL: [1988, 1999, 1100],
      CSCO: [1990, 1999, 900],
      AAPL: [1980, 1999, 9],
      PRD: [1957, 1972, 20],
      TXN: [1953, 1960, 20],
    },
    c = {};
  function d(e, s) {
    const n = (function (e) {
      if (c[e.key]) return c[e.key];
      const s = e.to || 2040,
        n = [e.base];
      for (let a = e.from + 1; a <= s; a++) {
        let s = null != e.ov[a] ? e.ov[a] : e.beta * t(a) + 0.22 * (o(e.key, a) - 0.5);
        "bust" === e.end && a === e.to && (s = Math.min(s, -0.9)),
          n.push(Math.max(0.01, n[n.length - 1] * (1 + Math.max(-0.97, s))));
      }
      const a = { ...(i[e.key] || {}) },
        r = l[e.key];
      if (r) {
        const t = r[0] - e.from,
          o = r[1] - e.from;
        t >= 0 && o < n.length && ((a[r[0]] ??= n[t]), (a[r[1]] = a[r[0]] * r[2]));
      }
      const d = Object.entries(a)
        .map(([t, o]) => [+t - e.from, o])
        .filter(([e]) => e >= 0 && e < n.length)
        .sort((e, t) => e[0] - t[0]);
      if (!d.length) return (c[e.key] = n);
      const h = d.map(([e, t]) => [e, Math.log(t / n[e])]);
      return (c[e.key] = n.map((e, t) => {
        if (t <= h[0][0]) return e * Math.exp(h[0][1]);
        if (t >= h[h.length - 1][0]) return e * Math.exp(h[h.length - 1][1]);
        const o = h.findIndex(([e]) => e >= t),
          [s, n] = h[o - 1],
          [a, r] = h[o];
        return e * Math.exp(n + ((r - n) * (t - s)) / (a - s));
      }));
    })(e);
    return n[Math.max(0, Math.min(n.length - 1, s - e.from))];
  }
  const h = (e, t) => {
      const o = `s|${e.key}|${t}`;
      if (null != c[o]) return c[o];
      let s = 1;
      for (let o = e.from; o <= t; o++) {
        const t = d(e, o) / s;
        t > 300 && (s *= t > 1500 ? 10 : t > 700 ? 4 : t > 450 ? 3 : 2);
      }
      return (c[o] = s);
    },
    u = () => state.birthYear + state.age,
    m = (e) => a.filter((t) => e >= t.from && (!t.to || e <= t.to)),
    f = (e, t = u()) => eraCash(d(e, t)),
    p = (e, t = u()) => eraCash(d(e, t) / h(e, t)),
    y = (e, t = u()) => s(e.name, t),
    g = (e, t = u()) => s(e.tick, t),
    b = {
      amalgamated: "mining/copper-bars.png",
      homestake: "mining/gold-bars.png",
      distillers: "freelife/apple/1f943.png",
      schenley: "freelife/apple/1f943.png",
    },
    v = (e, t = u()) => {
      const o = s(e.logo, t);
      return b[o] || (n.has(o) ? `freelife/stocks/${o}.png` : `freelife/stocks/old-${o}.png`);
    },
    $ = (e, t = u()) => e.hot.some(([e, o]) => t >= e && t <= o),
    S = () => {
      let e = (state.oldStk ||= {});
      return e.hold || (state.oldStk = e = { hold: e, realized: 0, reports: [], open: 0, flow: 0 }), e;
    },
    k = () => S().hold,
    w = (e, t = k()[e], o = u()) => (t && r[e] ? t.sh * f(r[e], o) : 0),
    M = () => Object.keys(k()).reduce((e, t) => e + w(t), 0),
    C = (e, t = k()[e]) => t.sh * h(r[e], u()),
    T = (e) => `${e >= 0 ? "+" : ""}${(100 * e).toFixed(1)}%`,
    O = (e) => `<span style="color:${e >= 0 ? "#1f9d3a" : "#d0342c"};font-weight:700">${T(e)}</span>`,
    A = (e) => {
      const t = cents(e) || 0;
      return `<span style="color:${t >= 0 ? "#1f9d3a" : "#d0342c"};font-weight:700">${t >= 0 ? "+" : "-"}${usd(Math.abs(t))}</span>`;
    },
    L = (e) =>
      `<table class="inv-nt">${e.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</table>`,
    I = (e) =>
      FL_I18N.L("STOCKS1900_SHARE", { TO_LOCALE_STRING: e >= 100 ? Math.round(e).toLocaleString("en-US") : +(+e).toFixed(2), VALUE: Math.abs(e - 1) < 1e-9 ? "" : "s" }),
    P = (e, t = u(), o = 1) => {
      const s = d(e, Math.max(e.from, t - o));
      return s ? d(e, t) / s - 1 : 0;
    },
    x = (e, t) =>
      window.INVEST && INVEST.chart
        ? `<div style="margin:6px -4px 0">${INVEST.chart(
            ((e, t) => {
              const o = [],
                s = h(e, t);
              for (let n = Math.max(e.from, t - 10); n <= t; n++) o.push(d(e, n) / s);
              return o.length > 1 ? o : [o[0], o[0]];
            })(e, t).map(eraCash),
            FL_I18N.L("STOCKS1900_YEAR_PRICE", { G: g(e, t), MAX: Math.max(1, Math.min(10, t - e.from)) }),
          )}</div>`
        : "",
    B = () => M() - (S().open || 0) - (S().flow || 0),
    R = () => (S().realized || 0) + Object.entries(k()).reduce((e, [t, o]) => e + w(t) - o.cost, 0),
    D = (e) => {
      const t = [
        ...S()
          .reports.slice(-10)
          .map((e) => e.open),
        M(),
      ];
      return window.INVEST && INVEST.chart
        ? `<div style="margin:6px -4px 0">${INVEST.chart(t.length > 1 ? t : [t[0], t[0]], e)}</div>`
        : "";
    },
    E = "emoji/1f4bc.png",
    j = {
      1907: [
        FL_I18N.L("STOCKS1900_THE_PANIC_OF_1907"),
        FL_I18N.L("STOCKS1900_BANK_RUNS_SWEPT_NEW_YORK"),
      ],
      1929: [
        FL_I18N.L("STOCKS1900_BLACK_TUESDAY"),
        FL_I18N.L("STOCKS1900_THE_STOCK_MARKET_CRASHED_IN"),
      ],
      1932: [
        FL_I18N.L("STOCKS1900_THE_BOTTOM"),
        FL_I18N.L("STOCKS1900_STOCKS_HAVE_LOST_NEARLY_90"),
      ],
      1937: [
        FL_I18N.L("STOCKS1900_THE_1937_SLUMP"),
        FL_I18N.L("STOCKS1900_JUST_AS_THE_COUNTRY_WAS"),
      ],
      1974: [
        FL_I18N.L("STOCKS1900_THE_BEAR_MARKET"),
        FL_I18N.L("STOCKS1900_OIL_SHOCKS_AND_INFLATION_CRUSHED"),
      ],
      1987: [
        FL_I18N.L("STOCKS1900_BLACK_MONDAY"),
        FL_I18N.L("STOCKS1900_ON_OCTOBER_19_THE_MARKET"),
      ],
      2e3: [
        FL_I18N.L("STOCKS1900_THE_DOT_COM_CRASH"),
        FL_I18N.L("STOCKS1900_THE_INTERNET_BUBBLE_BURST_COMPANIES"),
      ],
    };
  function N() {
    if (state.dead || !isOldEra()) return;
    const e = u(),
      t = S(),
      o = t.hold,
      s = [],
      n = { v: 0 },
      a = Object.keys(o).length || t.open;
    for (const [a, i] of Object.entries(o)) {
      const l = r[a];
      if (!l || !l.to || e <= l.to) continue;
      const c = i.sh * eraCash(d(l, l.to)),
        h = y(l, l.to);
      if (l.end.startsWith("into:")) {
        const e = r[l.end.slice(5)],
          t = eraCash(d(e, l.to));
        delete o[a];
        const n = (o[e.key] ||= { sh: 0, cost: 0 });
        (n.sh += c / t),
          (n.cost = cents(n.cost + i.cost)),
          say(FL_I18N.L("STOCKS1900_MY_SHARES_BECAME_SHARES", { H: h, Y: y(e, l.to) })),
          s.push(FL_I18N.L("STOCKS1900_MERGED_INTO_YOUR_SHARES_WERE", { H: h, Y: y(e, l.to) }));
      } else
        delete o[a],
          "bust" !== l.end
            ? ((state.money = cents(state.money + c)),
              (t.flow = cents(t.flow - c)),
              (t.realized = cents(t.realized + c - i.cost)),
              (n.v += c),
              say(FL_I18N.L("STOCKS1900_WAS_BOUGHT_OUT_AND_I", { H: h, USD: usd(cents(c)) })),
              s.push(FL_I18N.L("STOCKS1900_WAS_BOUGHT_OUT_YOU_WERE", { H: h, USD: usd(cents(c)) })))
            : ((t.realized = cents(t.realized - i.cost)),
              say(FL_I18N.L("STOCKS1900_WENT_BANKRUPT_AND_MY_SHARES", { H: h })),
              s.push(FL_I18N.L("STOCKS1900_WENT_BANKRUPT_YOUR_SHARES_ARE", { H: h })));
    }
    if (!a) return (t.open = M()), void (t.flow = 0);
    const i = M(),
      l = t.open || 0,
      c = t.flow || 0,
      h = i - l - c,
      m = l + Math.max(0, c),
      f = m > 0 ? h / m : 0,
      p = Object.keys(o)
        .map((t) => [r[t], P(r[t], e)])
        .sort((e, t) => t[1] - e[1]),
      g = {
        age: state.age,
        year: e,
        open: l,
        flow: c,
        gain: h,
        close: i,
        paid: n.v,
        ret: f,
        notes: s,
        best: p[0] ? { name: y(p[0][0], e), r: p[0][1] } : null,
        worst: p.length > 1 ? { name: y(p[p.length - 1][0], e), r: p[p.length - 1][1] } : null,
      };
    if (
      (t.reports.push(g),
      (t.reports = t.reports.slice(-60)),
      (t.open = i),
      (t.flow = 0),
      Math.abs(h) >= 0.01 &&
        say(FL_I18N.L("STOCKS1900_MY_STOCKS_THIS_YEAR", { VALUE: h >= 0 ? "gained" : "lost", USD: usd(cents(Math.abs(h))) })),
      j[e])
    ) {
      const [t, o] = j[e];
      queuePopup(() =>
        jCard({ tag: FL_I18N.L("STOCKS1900_STOCK_MARKET"), iconSrc: "freelife/apple/1f4c9.png", title: t, lead: o, ok: () => {} }),
      );
    }
    queuePopup(() => Y(g));
  }
  function Y(e, t) {
    const o = S(),
      s = e || o.reports[o.reports.length - 1],
      n = M();
    if (!s)
      return (
        jCard({
          tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
          iconSrc: E,
          title: FL_I18N.L("INVEST_PORTFOLIO_REPORT"),
          lead: FL_I18N.L("STOCKS1900_HERE_IS_A_SUMMARY_OF"),
          rows: [
            [FL_I18N.L("INVEST_PORTFOLIO_VALUE"), usd(cents(n))],
            [FL_I18N.L("INVEST_REALIZED_PROFIT"), A(o.realized)],
          ],
          close: t,
          ok: () => t && t(),
        }),
        void ev.querySelector(".jcw").classList.add("invc", "invr")
      );
    const a = s.ret >= 0,
      r = `${(100 * Math.abs(s.ret)).toFixed(0)}%`,
      i = e
        ? `${FL_I18N.L("STOCKS1900_THE_ANNUAL_REPORT_FOR_YOUR")}<br><br>${a ? FL_I18N.L("STOCKS1900_YOUR_STOCKS_RETURNED_THIS_YEAR", { R: r }) : FL_I18N.L("STOCKS1900_IT_WAS_A_ROUGH_YEAR", { R: r })}${s.notes.length ? "<br><br>" + s.notes.join("<br>") : ""}`
        : FL_I18N.L("STOCKS1900_HERE_IS_A_SUMMARY_OF"),
      l = [
        [FL_I18N.L("INVEST_OPENING_VALUE"), usd(cents(s.open))],
        [FL_I18N.L("STOCKS1900_BOUGHT_SOLD"), A(s.flow)],
        [FL_I18N.L("INVEST_MARKET_GAIN"), A(s.gain)],
      ];
    s.paid && l.push([FL_I18N.L("INVEST_PAID_OUT_TO_YOU"), usd(cents(s.paid))]),
      l.push([FL_I18N.L("INVEST_CLOSING_VALUE"), usd(cents(s.close))], [FL_I18N.L("INVEST_RETURN"), O(s.ret)]),
      s.best && l.push([FL_I18N.L("INVEST_BEST_HOLDING"), `${s.best.name} ${T(s.best.r)}`]),
      s.worst && s.worst.name !== s.best.name && l.push([FL_I18N.L("INVEST_WORST_HOLDING"), `${s.worst.name} ${T(s.worst.r)}`]),
      jCard({
        tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
        iconSrc: E,
        title: FL_I18N.L("INVEST_PORTFOLIO_REPORT"),
        lead: i,
        rows: l,
        ok: () => {
          t && t();
        },
        ...(e ? {} : { close: t }),
      }),
      ev.querySelector(".jcw").classList.add("invc", "invr");
    const c = ev.querySelector('[data-c="ok"]') || ev.querySelector(".ev-btn");
    c &&
      c.insertAdjacentHTML("beforebegin", D(FL_I18N.L("STOCKS1900_YOUR_STOCKS", { YEAR: s.year })) + '<div style="height:16px"></div>'),
      e && play("closingBell");
  }
  document.getElementById("ageBtn").addEventListener("click", () => setTimeout(N, 120));
  const H = (e, t) =>
    `<img src="${v(e, t)}" alt="" onerror="this.onerror=null;this.src='freelife/apple/1f4c8.png'" style="object-fit:contain;background:#fff;border-radius:6px">`;
  function G(e) {
    const o = u(),
      s = S(),
      n = s.hold,
      a = m(o),
      i = s.reports[s.reports.length - 1],
      l = () => G(e);
    (sTitle.textContent = FL_I18N.L("STOCKS1900_STOCK_EXCHANGE")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = e || openAssets);
    const c = Object.keys(n).filter((e) => r[e]),
      d = (e, t) => {
        const s = n[e.key] ? ` <em>${FL_I18N.L("INVEST_OWNED")}</em>` : "";
        return `<div class="row inv" ${t}>${H(e, o)}<div class="t"><b>${y(e, o)} <em>(${g(e, o)})</em>${s}</b><span>${FL_I18N.L("STOCKS1900_THIS_YEAR", { USD: usd(cents(p(e, o))), O: O(P(e, o)) })}</span></div>${DOTS}</div>`;
      };
    var h;
    (sList.innerHTML =
      (c.length || s.reports.length
        ? `<div class="row" id="osPort"><img src="${E}"><div class="t"><b>${FL_I18N.L("INVEST_PORTFOLIO")} <em>(${usd(cents(M()))})</em></b><span>${FL_I18N.L("STOCKS1900_THIS_YEAR_2", { VALUE: i ? FL_I18N.L("STOCKS1900_LAST_YEAR_2", { O: O(i.ret) }) : "", A: A(B()) })}</span></div>${CHEV}</div>`
        : "") +
      `<div class="row" id="osStats"><img src="emoji/1f4ca.png"><div class="t"><b>${FL_I18N.L("ERA_ACTIVITIES_STATS")}</b><span>${FL_I18N.L("INVEST_VIEW_YOUR_LIFETIME_PERFORMANCE")}</span></div>${DOTS}</div>` +
      `<div class="sec">${FL_I18N.L("STOCKS1900_THE_MARKET_IN_THIS_YEAR", { O: o, VALUE: ((h = t(o)), `<span style="color:${h >= 0 ? "#2e9a45" : "#c62828"};font-weight:800">${h >= 0 ? "▲" : "▼"} ${Math.abs(100 * h).toFixed(1)}%</span>`) })}</div>` +
      (c.length
        ? `<div class="sec">${FL_I18N.L("STOCKS1900_YOUR_STOCKS_2")}</div>` +
          c
            .map((e) => {
              const t = r[e],
                s = n[e],
                a = w(e);
              return `<div class="row inv" data-oh="${e}">${H(t, o)}<div class="t"><b>${y(t, o)} <em>(${g(t, o)})</em></b><span>${usd(cents(a))} · ${O(s.cost ? a / s.cost - 1 : 0)}</span></div>${DOTS}</div>`;
            })
            .join("")
        : "") +
      `<div class="sec">${FL_I18N.L("STOCKS1900_POPULAR_RIGHT_NOW")}</div>` +
      a
        .filter((e) => $(e, o))
        .map((e) => d(e, `data-os="${e.key}"`))
        .join("") +
      `<div class="sec">${FL_I18N.L("STOCKS1900_ALL_LISTED_COMPANIES")}</div>` +
      a
        .filter((e) => !$(e, o))
        .map((e) => d(e, `data-os="${e.key}"`))
        .join("")),
      (sList.scrollTop = 0);
    const f = document.getElementById("osPort");
    f &&
      (f.onclick = () => {
        play("choice"), W(e);
      }),
      (document.getElementById("osStats").onclick = () => {
        play("choice"),
          (function (e) {
            const t = S(),
              o = t.reports,
              s = o.length ? o.reduce((e, t) => (t.ret > e.ret ? t : e)) : null,
              n = o.length ? o.reduce((e, t) => (t.ret < e.ret ? t : e)) : null,
              a = Object.entries(k()).reduce((e, [t, o]) => e + w(t) - o.cost, 0);
            jCard({
              tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
              iconSrc: E,
              title: FL_I18N.L("INVEST_LIFETIME_STATS"),
              close: e,
              lead: FL_I18N.L("INVEST_YOUR_PERFORMANCE_AS_AN_INVESTOR"),
              rows: [
                [FL_I18N.L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
                [FL_I18N.L("STOCKS1900_STOCKS_VALUE"), usd(cents(M()))],
                [FL_I18N.L("MONEY_AND_LAST_YEAR"), o.length ? T(o[o.length - 1].ret) : "n/a"],
                [FL_I18N.L("INVEST_REALIZED_PROFIT"), A(t.realized)],
                [FL_I18N.L("INVEST_UNREALIZED_PROFIT"), A(a)],
                [FL_I18N.L("STOCKS1900_TOTAL_PROFIT"), A(R())],
                [FL_I18N.L("INVEST_BEST_YEAR"), s ? `${T(s.ret)} (${s.year})` : "n/a"],
                [FL_I18N.L("INVEST_WORST_YEAR"), n ? `${T(n.ret)} (${n.year})` : "n/a"],
                [FL_I18N.L("INVEST_YEARS_INVESTED"), o.length],
              ],
            }),
              ev.querySelector(".jcw").classList.add("invc");
          })(l);
      }),
      sList.querySelectorAll("[data-os]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), z(r[e.dataset.os], l);
          }),
      ),
      sList.querySelectorAll("[data-oh]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), V(e.dataset.oh, l);
          }),
      ),
      screen.classList.add("open");
  }
  function W(e) {
    const t = u(),
      o = S(),
      s = o.hold,
      n = Object.keys(s).filter((e) => r[e]),
      a = () => W(e),
      i = () => G(e);
    if (!n.length && !o.reports.length) return i();
    (sTitle.textContent = FL_I18N.L("INVEST_PORTFOLIO_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = i);
    const l = M() || 1,
      c = o.reports[o.reports.length - 1];
    (sList.innerHTML =
      `<div class="row" id="osTotal"><img src="${E}"><div class="t"><b>${FL_I18N.L("INVEST_TOTAL_PORTFOLIO")} <em>(${usd(cents(M()))})</em></b><span style="display:block">${c ? FL_I18N.L("STOCKS1900_LAST_YEAR", { O: O(c.ret) }) : FL_I18N.L("STOCKS1900_YOUR_YEARLY_REPORT_ARRIVES_EVERY")}</span><span style="display:block">${FL_I18N.L("STOCKS1900_THIS_YEAR_TOTAL_PROFIT", { A: A(B()), A_2: A(R()) })}</span></div>${DOTS}</div><div style="padding:6px 12px 2px">${D(FL_I18N.L("STOCKS1900_YOUR_STOCKS_2"))}</div><div class="sec">${FL_I18N.L("GAME_HTML_ASSETS")}</div>` +
      n
        .map((e) => {
          const o = r[e],
            n = s[e],
            a = w(e);
          return `<div class="row inv" data-oh="${e}">${H(o, t)}<div class="t"><b>${y(o, t)} <em>${FL_I18N.L("STOCKS1900_STOCK")}</em></b><span>${usd(cents(a))} · ${Math.round((a / l) * 100)}% · ${A(a - n.cost)}</span></div>${DOTS}</div>`;
        })
        .join("") +
      (n.length
        ? `<div class="shopbtn" id="osSellAll"><img src="emoji/1f4b8.png" alt=""><span>${FL_I18N.L("INVEST_SELL_EVERYTHING")}</span></div>`
        : "")),
      (sList.scrollTop = 0),
      (document.getElementById("osTotal").onclick = () => {
        play("choice"), Y(null, a);
      }),
      sList.querySelectorAll("[data-oh]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), V(e.dataset.oh, a);
          }),
      );
    const d = document.getElementById("osSellAll");
    d &&
      (d.onclick = () => {
        play("choice");
        const e = cents(M());
        iosConfirm(
          FL_I18N.L("ERA_ACTIVITIES_SELL_EVERYTHING"),
          FL_I18N.L("STOCKS1900_SELL_ALL_STOCK_FOR_ABOUT", { LENGTH: n.length, VALUE: 1 === n.length ? "" : "s", USD: usd(e) }),
          () => {
            let e = 0,
              t = 0;
            for (const o of n) {
              const n = w(o);
              (e += n), (t += n - s[o].cost), delete s[o];
            }
            (e = cents(e)),
              (t = cents(t)),
              (state.money = cents(state.money + e)),
              (o.flow = cents(o.flow - e)),
              (o.realized = cents(o.realized + t)),
              renderStats(),
              say(FL_I18N.L("STOCKS1900_I_SOLD_ALL_OF_MY", { USD: usd(e) })),
              play("coins"),
              notice(
                FL_I18N.L("INVEST_CASHED_OUT"),
                FL_I18N.L("INVEST_YOU_SOLD_EVERYTHING_IN_YOUR"),
                a,
                !0,
                L([
                  [FL_I18N.L("INVEST_PROCEEDS"), usd(e)],
                  [t >= 0 ? FL_I18N.L("INVEST_PROFIT") : FL_I18N.L("INVEST_LOSS"), usd(Math.abs(t))],
                ]),
              );
          },
        );
      }),
      screen.classList.add("open");
  }
  function q(e, { lab: t, max: o, step: s, value: n, fmt: a, preview: r }) {
    e.insertAdjacentHTML(
      "beforebegin",
      `<div class="inv-sl"><div class="lab">${t}<span id="invQty"></span></div>\n      <input type="range" id="invRange" min="0" max="${o}" step="${s}" value="${n}"${o ? "" : " disabled"}></div>\n      <div class="inv-q"><button data-q=".25">25%</button><button data-q=".5">50%</button><button data-q="1">${t.startsWith("Sell") ? FL_I18N.L("JOBS_AND_ALL") : FL_I18N.L("CRIME_AND_MAX")}</button></div>\n      <div class="inv-cost" id="invCost"></div>`,
    );
    const i = document.getElementById("invRange"),
      l = () => {
        const e = +i.value;
        (document.getElementById("invQty").textContent = a(e)),
          (document.getElementById("invCost").innerHTML = r(e));
      };
    return (
      (i.oninput = l),
      l(),
      ev.querySelectorAll("[data-q]").forEach(
        (e) =>
          (e.onclick = () => {
            var t;
            (i.value =
              "1" === e.dataset.q ? o : ((t = o * +e.dataset.q), +(Math.floor(t / s + 1e-9) * s).toFixed(4))),
              l();
          }),
      ),
      () => +i.value
    );
  }
  function z(e, t) {
    const o = u();
    if (!(o >= e.from && (!e.to || o <= e.to)))
      return notice(FL_I18N.L("INVEST_DELISTED"), FL_I18N.L("STOCKS1900_ISN_T_TRADED_ANYMORE", { Y: y(e, o) }), t, !0);
    const s = p(e, o),
      n = state.money / s,
      a = n >= 10 ? 1 : n >= 1 ? 0.1 : 0.01,
      r = Math.max(0, +(Math.floor(n / a + 1e-9) * a).toFixed(2)),
      i = k()[e.key],
      l = [
        [FL_I18N.L("INVEST_STOCK"), `${y(e, o)} (${g(e, o)})`],
        [FL_I18N.L("INVEST_CURRENT_PRICE"), usd(cents(s))],
        [FL_I18N.L("INVEST_1_YR_RETURN"), T(P(e, o))],
        [FL_I18N.L("STOCKS1900_SINCE", { MAX: Math.max(e.from, o - 10) }), T(P(e, o, 10))],
        [
          FL_I18N.L("INVEST_RISK"),
          e.beta >= 1.4
            ? FL_I18N.L("STOCKS1900_HIGH_BIG_SWINGS_WITH_THE")
            : e.beta >= 1
              ? FL_I18N.L("STOCKS1900_MODERATE_MOVES_WITH_THE_MARKET")
              : FL_I18N.L("STOCKS1900_LOWER_STEADIER_THAN_THE_MARKET"),
        ],
      ];
    if (i) {
      const t = w(e.key);
      l.push(
        [FL_I18N.L("TIMBER_METALS_YOU_OWN"), I(C(e.key))],
        [FL_I18N.L("INVEST_HOLDING_VALUE"), usd(cents(t))],
        [FL_I18N.L("INVEST_COST_BASIS"), usd(cents(i.cost))],
        [FL_I18N.L("INVEST_UNREALIZED"), A(t - i.cost)],
      );
    }
    let c = () => 0;
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
      iconSrc: v(e, o),
      title: y(e, o),
      close: t,
      rows: l,
      lead: `${e.why}.${$(e, o) ? FL_I18N.L("STOCKS1900_EVERYONE_IS_TALKING_ABOUT_THIS") : ""}`,
      choices: [
        [
          FL_I18N.L("MILEV_GREENBERETS_BUY_IT"),
          () =>
            (function (e, t, o) {
              if (state.age < 16) return notice(FL_I18N.L("JOBS_AND_TOO_YOUNG_2"), FL_I18N.L("STOCKS1900_YOU_MUST_BE_AT_LEAST"), o, !0);
              const s = u(),
                n = p(e, s),
                a = cents(t * n),
                r = S();
              if (!t) return notice(FL_I18N.L("SPEND_EVENTS_INVESTING"), FL_I18N.L("INVEST_YOU_DIDN_T_PICK_HOW"), o, !0);
              if (a > state.money)
                return notice(FL_I18N.L("INVEST_INSUFFICIENT_FUNDS"), FL_I18N.L("STOCKS1900_YOU_CAN_T_AFFORD_THAT", { Y: y(e, s) }), o, !0);
              iosConfirm(FL_I18N.L("INVEST_CONFIRM_PURCHASE"), FL_I18N.L("STOCKS1900_BUY_OF_FOR", { I: I(t), G: g(e, s), USD: usd(a) }), () => {
                Object.keys(r.hold).length || r.reports.length || (r.open = 0),
                  (state.money = cents(state.money - a)),
                  (r.flow = cents(r.flow + a)),
                  renderStats();
                const i = (r.hold[e.key] ||= { sh: 0, cost: 0 });
                (i.sh += a / f(e, s)),
                  (i.cost = cents(i.cost + a)),
                  play("coins"),
                  say(FL_I18N.L("STOCKS1900_I_BOUGHT_OF_FOR", { I: I(t), Y: y(e, s), USD: usd(a) })),
                  notice(
                    FL_I18N.L("INVEST_SHAREHOLDER"),
                    FL_I18N.L("STOCKS1900_YOU_BOUGHT_OF", { I: I(t), Y: y(e, s) }),
                    o,
                    !0,
                    L([
                      [FL_I18N.L("INVEST_STOCK"), `${y(e, s)} (${g(e, s)})`],
                      [FL_I18N.L("HOUSING_CARS_PRICE"), usd(cents(n))],
                      [FL_I18N.L("ACCOUNT_SECURITY_PAID"), usd(a)],
                      [FL_I18N.L("INVEST_CASH_LEFT"), usd(state.money)],
                      [FL_I18N.L("INVEST_CURRENT_HOLDING"), `${I(C(e.key))} (${usd(cents(w(e.key)))})`],
                    ]),
                  );
              });
            })(e, c(), t),
          "dark",
        ],
      ],
    }),
      ev.querySelector(".jcw").classList.add("invc");
    const d = ev.querySelector(".ev-btn");
    d.insertAdjacentHTML("beforebegin", x(e, o)),
      (c = q(d, {
        lab: g(e, o),
        max: r,
        step: a,
        value: r ? Math.max(a, +(Math.floor(r / 2 / a) * a).toFixed(2)) : 0,
        fmt: (e) => (a < 1 ? "" + +e.toFixed(2) : e.toLocaleString("en-US")),
        preview: (e) =>
          `<b>${FL_I18N.L("RELATIONSHIPS_AND_COST")}</b> ${usd(cents(e * s))}<small>${FL_I18N.L("STOCKS1900_EACH_CASH_LEFT", { USD: usd(cents(s)), USD_2: usd(cents(Math.max(0, state.money - e * s))) })}</small>`,
      }));
  }
  function V(e, t) {
    const o = r[e],
      s = k()[e],
      n = u();
    if (!o || !s) return t && t();
    const a = w(e),
      i = () => V(e, t),
      l = [
        [FL_I18N.L("INVEST_CURRENT_HOLDING"), I(C(e))],
        [FL_I18N.L("INVEST_STOCK"), `${y(o, n)} (${g(o, n)})`],
        [FL_I18N.L("INVEST_CURRENT_PRICE"), usd(cents(p(o, n)))],
        [FL_I18N.L("INVEST_1_YR_RETURN"), T(P(o, n))],
        [FL_I18N.L("INVEST_CURRENT_VALUE"), usd(cents(a))],
        [FL_I18N.L("INVEST_COST_BASIS"), usd(cents(s.cost))],
        [FL_I18N.L("INVEST_UNREALIZED"), A(a - s.cost)],
      ];
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
      iconSrc: v(o, n),
      title: y(o, n),
      close: t,
      rows: l,
      lead: "",
      choices: [
        ...(n <= (o.to || 9999) ? [[FL_I18N.L("STOCKS1900_BUY_MORE_OF_THIS_STOCK"), () => setTimeout(() => z(o, i), 50)]] : []),
        [
          FL_I18N.L("INVEST_SELL_SOME_OF_IT"),
          () =>
            setTimeout(
              () =>
                (function (e, t) {
                  const o = r[e],
                    s = k()[e],
                    n = u(),
                    a = C(e),
                    i = w(e) / a;
                  let l = () => a;
                  jCard({
                    tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
                    iconSrc: v(o, n),
                    title: y(o, n),
                    close: t,
                    lead: FL_I18N.L("STOCKS1900_SELL_SOME_OF_YOUR_SHARES"),
                    rows: [
                      [FL_I18N.L("INVEST_CURRENT_HOLDING"), `${I(a)} (${usd(cents(w(e)))})`],
                      [FL_I18N.L("INVEST_STOCK"), `${y(o, n)} (${g(o, n)})`],
                      [FL_I18N.L("INVEST_CURRENT_PRICE"), usd(cents(p(o, n)))],
                    ],
                    choices: [
                      [
                        FL_I18N.L("MILEV_RAIDERS_SELL_IT"),
                        () =>
                          (function (e, t, o) {
                            const s = r[e],
                              n = k()[e],
                              a = u(),
                              i = C(e);
                            if (!t) return notice(FL_I18N.L("SPEND_EVENTS_INVESTING"), FL_I18N.L("INVEST_YOU_DIDN_T_PICK_HOW_3"), o, !0);
                            const l = t >= i - 0.005,
                              c = l ? 1 : t / i,
                              d = cents(w(e) * c);
                            iosConfirm(
                              FL_I18N.L("INVEST_CONFIRM_SALE"),
                              FL_I18N.L("STOCKS1900_SELL_FOR", { VALUE: l ? FL_I18N.L("INVEST_ALL_OF_YOUR") : I(t) + " of", G: g(s, a), VALUE_2: l ? " shares" : "", USD: usd(d) }),
                              () => {
                                const r = S(),
                                  h = cents(n.cost * c),
                                  u = cents(d - h);
                                l ? delete r.hold[e] : ((n.sh *= 1 - c), (n.cost = cents(n.cost - h))),
                                  (state.money = cents(state.money + d)),
                                  (r.flow = cents(r.flow - d)),
                                  (r.realized = cents(r.realized + u)),
                                  renderStats(),
                                  play("coins"),
                                  say(
                                    l
                                      ? FL_I18N.L("STOCKS1900_I_SOLD_ALL_OF_MY_2", { Y: y(s, a), USD: usd(d) })
                                      : FL_I18N.L("STOCKS1900_I_SOLD_OF_FOR", { I: I(t), Y: y(s, a), USD: usd(d) }),
                                  ),
                                  notice(
                                    l ? FL_I18N.L("INVEST_I_M_OUT") : FL_I18N.L("INVEST_CASHING_OUT"),
                                    l
                                      ? FL_I18N.L("STOCKS1900_YOU_SOLD_ALL_OF_YOUR", { Y: y(s, a) })
                                      : FL_I18N.L("STOCKS1900_YOU_SOLD_OF", { I: I(t), Y: y(s, a) }),
                                    o,
                                    !0,
                                    L([
                                      [FL_I18N.L("INVEST_SOLD_AMOUNT"), `${I(l ? i : t)} (${usd(d)})`],
                                      [FL_I18N.L("INVEST_COST_BASIS_REMOVED"), usd(h)],
                                      [u >= 0 ? FL_I18N.L("INVEST_REALIZED_PROFIT") : FL_I18N.L("INVEST_REALIZED_LOSS"), usd(Math.abs(u))],
                                    ]),
                                  );
                              },
                            );
                          })(e, l(), t),
                        "dark",
                      ],
                    ],
                  }),
                    ev.querySelector(".jcw").classList.add("invc");
                  const c = Number.isInteger(+(+a).toFixed(6)) ? 1 : 0.01,
                    d = 1 === c ? Math.round(a) : +(+a).toFixed(2);
                  l = q(ev.querySelector(".ev-btn"), {
                    lab: FL_I18N.L("STOCKS1900_SELL", { G: g(o, n) }),
                    max: d,
                    step: c,
                    value: d,
                    fmt: (e) => (c < 1 ? "" + +e.toFixed(2) : e.toLocaleString("en-US")),
                    preview: (e) => {
                      const t = Math.min(1, e / a),
                        o = e * i,
                        n = s.cost * t;
                      return `<b>${FL_I18N.L("INVEST_PROCEEDS_2")}</b> ${usd(cents(o))}<small>${FL_I18N.L("INVEST_COST_BASIS_REMOVED_2", { USD: usd(cents(n)), VALUE: o - n >= 0 ? "profit" : "loss", USD_2: usd(cents(Math.abs(o - n))) })}</small>`;
                    },
                  });
                })(e, t),
              50,
            ),
        ],
      ],
    }),
      ev.querySelector(".jcw").classList.add("invc"),
      ev.querySelector(".ev-btn").insertAdjacentHTML("beforebegin", x(o, n));
  }
  window.OLD_STOCKS = { open: G, worth: M, listed: m, priceAt: d, BY: r, year: N };
})();
