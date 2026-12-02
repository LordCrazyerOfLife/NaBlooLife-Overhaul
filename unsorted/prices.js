/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [data] Precios y salarios por decada y region, 1900-1979 (prices.js). Solo datos.
 *
 * ESTIMADOS, NUNCA CIFRAS EXACTAS: cada campo es un rango [min, max] en una unidad relativa
 * ("unit") donde 100 = nivel medio de esa region en 1980. Sirve para comparar epocas dentro
 * de una region, no como precio real de un pais concreto.
 *
 * Cada fila: { dec, reg, wage, food, rent, car, house, n }
 *   wage  = salario mensual de un trabajador comun
 *   food  = canasta basica mensual (pan, leche, huevos, carne barata)
 *   rent  = alquiler mensual de una vivienda humilde
 *   car   = coche familiar de segunda mano/barato (null si casi nadie tenia)
 *   house = casa pequena / apartamento modesto
 *   n     = factor aproximado para llevar esa decada al dinero de hoy en la region
 *           (ej. precio_hoy ~ unit * n; solo orientativo)
 * Regiones: west, east, latam, asia, africa, mideast.
 * Uso: FL_PRICES.range(1950, "west", "wage") -> [34, 50]; FL_PRICES.regionOf("fr") -> "west".
 */
(() => {
  "use strict";
  if (window.FL_PRICES) return;

  const P = [
    // ---------------------------------------------------------------- west (Europa occ. + America del Norte + Oceania)
    { dec: 1900, reg: "west", wage: [11, 16], food: [7, 11], rent: [8, 13], car: null, house: [22, 34], n: 20 },
    { dec: 1910, reg: "west", wage: [12, 18], food: [8, 12], rent: [9, 14], car: [260, 520], house: [24, 38], n: 17 },
    { dec: 1920, reg: "west", wage: [16, 24], food: [11, 16], rent: [12, 18], car: [150, 300], house: [30, 46], n: 14 },
    { dec: 1930, reg: "west", wage: [17, 26], food: [10, 15], rent: [13, 20], car: [110, 210], house: [32, 50], n: 13 },
    { dec: 1940, reg: "west", wage: [22, 33], food: [13, 19], rent: [16, 24], car: [95, 180], house: [38, 58], n: 11 },
    { dec: 1950, reg: "west", wage: [34, 50], food: [20, 29], rent: [24, 36], car: [78, 145], house: [52, 78], n: 8 },
    { dec: 1960, reg: "west", wage: [48, 70], food: [27, 38], rent: [33, 49], car: [70, 128], house: [66, 96], n: 6 },
    { dec: 1970, reg: "west", wage: [66, 95], food: [36, 52], rent: [45, 66], car: [62, 112], house: [82, 120], n: 3.4 },

    // ---------------------------------------------------------------- east (Europa del Este / URSS)
    { dec: 1900, reg: "east", wage: [6, 9], food: [4, 7], rent: [4, 7], car: null, house: [13, 20], n: 18 },
    { dec: 1910, reg: "east", wage: [7, 10], food: [4, 7], rent: [4, 7], car: null, house: [14, 22], n: 16 },
    { dec: 1920, reg: "east", wage: [8, 12], food: [5, 8], rent: [5, 8], car: null, house: [16, 24], n: 14 },
    { dec: 1930, reg: "east", wage: [10, 15], food: [6, 10], rent: [6, 10], car: [320, 650], house: [18, 28], n: 13 },
    { dec: 1940, reg: "east", wage: [11, 16], food: [7, 11], rent: [7, 11], car: [240, 480], house: [20, 30], n: 11 },
    { dec: 1950, reg: "east", wage: [16, 24], food: [10, 16], rent: [10, 16], car: [190, 380], house: [26, 40], n: 8.5 },
    { dec: 1960, reg: "east", wage: [26, 40], food: [16, 25], rent: [16, 25], car: [160, 320], house: [36, 56], n: 6.5 },
    { dec: 1970, reg: "east", wage: [55, 78], food: [32, 46], rent: [32, 46], car: [120, 240], house: [64, 95], n: 4 },

    // ---------------------------------------------------------------- latam
    { dec: 1900, reg: "latam", wage: [5, 8], food: [3, 5], rent: [3, 6], car: null, house: [9, 15], n: 30 },
    { dec: 1910, reg: "latam", wage: [5, 8], food: [3, 5], rent: [3, 6], car: null, house: [9, 15], n: 26 },
    { dec: 1920, reg: "latam", wage: [6, 10], food: [4, 6], rent: [4, 7], car: [400, 800], house: [11, 18], n: 22 },
    { dec: 1930, reg: "latam", wage: [7, 11], food: [4, 7], rent: [5, 8], car: [330, 680], house: [12, 20], n: 20 },
    { dec: 1940, reg: "latam", wage: [8, 13], food: [5, 8], rent: [6, 10], car: [280, 580], house: [15, 24], n: 17 },
    { dec: 1950, reg: "latam", wage: [12, 19], food: [8, 12], rent: [9, 14], car: [240, 500], house: [20, 32], n: 13 },
    { dec: 1960, reg: "latam", wage: [18, 28], food: [12, 18], rent: [13, 20], car: [200, 420], house: [28, 44], n: 10 },
    { dec: 1970, reg: "latam", wage: [28, 44], food: [19, 28], rent: [20, 32], car: [170, 350], house: [40, 64], n: 7 },

    // ---------------------------------------------------------------- asia (incluye Japon y el Pacifico)
    { dec: 1900, reg: "asia", wage: [4, 7], food: [3, 5], rent: [3, 5], car: null, house: [8, 13], n: 35 },
    { dec: 1910, reg: "asia", wage: [4, 7], food: [3, 5], rent: [3, 5], car: null, house: [8, 13], n: 30 },
    { dec: 1920, reg: "asia", wage: [5, 8], food: [3, 6], rent: [4, 6], car: null, house: [9, 15], n: 26 },
    { dec: 1930, reg: "asia", wage: [6, 10], food: [4, 7], rent: [5, 8], car: [420, 850], house: [11, 18], n: 24 },
    { dec: 1940, reg: "asia", wage: [6, 10], food: [4, 7], rent: [5, 8], car: [380, 760], house: [12, 20], n: 20 },
    { dec: 1950, reg: "asia", wage: [9, 15], food: [6, 10], rent: [7, 12], car: [320, 640], house: [16, 26], n: 15 },
    { dec: 1960, reg: "asia", wage: [15, 24], food: [10, 16], rent: [11, 18], car: [260, 520], house: [24, 38], n: 11 },
    { dec: 1970, reg: "asia", wage: [26, 42], food: [18, 28], rent: [19, 30], car: [210, 430], house: [36, 58], n: 8 },

    // ---------------------------------------------------------------- africa (subsahariana + Magreb)
    { dec: 1900, reg: "africa", wage: [3, 5], food: [2, 4], rent: [2, 4], car: null, house: [6, 10], n: 35 },
    { dec: 1910, reg: "africa", wage: [3, 6], food: [2, 4], rent: [2, 4], car: null, house: [6, 10], n: 31 },
    { dec: 1920, reg: "africa", wage: [4, 6], food: [3, 5], rent: [3, 5], car: null, house: [7, 12], n: 27 },
    { dec: 1930, reg: "africa", wage: [5, 8], food: [3, 6], rent: [4, 6], car: [500, 1000], house: [9, 15], n: 25 },
    { dec: 1940, reg: "africa", wage: [6, 9], food: [4, 7], rent: [5, 8], car: [450, 900], house: [10, 17], n: 21 },
    { dec: 1950, reg: "africa", wage: [8, 13], food: [6, 10], rent: [7, 11], car: [400, 800], house: [14, 23], n: 16 },
    { dec: 1960, reg: "africa", wage: [13, 21], food: [9, 15], rent: [11, 18], car: [340, 680], house: [20, 33], n: 12 },
    { dec: 1970, reg: "africa", wage: [22, 36], food: [16, 25], rent: [19, 30], car: [280, 560], house: [32, 52], n: 8.5 },

    // ---------------------------------------------------------------- mideast
    { dec: 1900, reg: "mideast", wage: [4, 7], food: [3, 5], rent: [3, 5], car: null, house: [8, 13], n: 30 },
    { dec: 1910, reg: "mideast", wage: [4, 7], food: [3, 5], rent: [3, 5], car: null, house: [8, 13], n: 26 },
    { dec: 1920, reg: "mideast", wage: [5, 8], food: [3, 6], rent: [4, 6], car: null, house: [9, 15], n: 22 },
    { dec: 1930, reg: "mideast", wage: [6, 10], food: [4, 7], rent: [5, 8], car: [450, 900], house: [11, 18], n: 20 },
    { dec: 1940, reg: "mideast", wage: [7, 12], food: [5, 8], rent: [6, 9], car: [400, 800], house: [13, 21], n: 17 },
    { dec: 1950, reg: "mideast", wage: [10, 16], food: [7, 11], rent: [8, 13], car: [350, 700], house: [17, 28], n: 13 },
    { dec: 1960, reg: "mideast", wage: [17, 27], food: [12, 19], rent: [13, 21], car: [290, 580], house: [26, 42], n: 10 },
    { dec: 1970, reg: "mideast", wage: [30, 48], food: [21, 32], rent: [22, 35], car: [230, 470], house: [40, 64], n: 7.5 },
  ];

  // ---------------------------------------------------------------- region de cada pais
  const REGIONS = {
    west: "ad at au be ca ch cy de dk es fi fr gb gr ie is it li lu mc mt nl no nz pt se sm us va",
    east: "al am az ba bg by cz ee ge hr hu kg kz lt lv md me mk pl ro rs ru si sk tj tm ua uz",
    latam: "ag ar aw bb bo br bs bz cl co cr cu dm do ec gd gt gy hn ht jm kn lc mx ni pa pe pr py sr sv tt uy vc ve",
    asia: "af bd bn bt cn fj fm hk id in jp kh ki kp kr la lk mh mm mn mv my np nr pg ph pk pw sb sg th tl to tv tw vn vu ws",
    africa: "ao bf bi bj bw cd cf cg ci cm cv dj dz er et ga gh gm gn gq gw ke km lr ls ly ma mg ml mr mu mw mz na ne ng rw sc sd sl sn so ss st sz td tg tn tz ug za zm zw",
    mideast: "ae bh eg iq il ir jo kw lb om ps qa sa sy tr ye",
  };
  const regionBy = {};
  Object.keys(REGIONS).forEach((reg) => REGIONS[reg].split(" ").forEach((c) => { regionBy[c] = reg; }));

  const find = (dec, reg) => P.find((e) => e.dec === dec && e.reg === reg) || null;

  window.FL_PRICES = {
    all: P,
    regions: Object.keys(REGIONS),
    // rango [lo, hi] del campo pedido, o null si no aplica (ej. coche en 1900)
    range: (dec, reg, key) => {
      const row = find(dec, reg);
      if (!row) return null;
      const v = row[key];
      return Array.isArray(v) ? [v[0], v[1]] : null;
    },
    // factor aproximado para pasar esa decada/region al dinero de hoy
    nowFactor: (dec, reg) => {
      const row = find(dec, reg);
      return row ? row.n : null;
    },
    regionOf: (c) => regionBy[c] || null,
    row: (dec, reg) => find(dec, reg),
  };
})();
