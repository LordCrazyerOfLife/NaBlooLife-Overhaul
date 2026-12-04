/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [data] Servicio militar obligatorio por pais y anos, 1900-hoy (conscription.js). Solo datos.
 *
 * Cada fila: { c: pais (codigo de countries.js), f: desde, t: hasta (null = sigue hoy),
 *              a: edad minima de llamada, m: edad maxima (reserva incluida), s: "male" | "all",
 *              x: opciones tipicas legales/ilegales en esa epoca ("objection", "exile", "exemption"),
 *              a1: 1 si las fechas son dudosas, k: nota corta en ingles }
 * Uso: FL_DRAFT.at("fr", 1980) -> fila vigente o null; FL_DRAFT.isCompulsory("kr", 2020, "male") -> true;
 *      FL_DRAFT.range("us", 1968) -> { min: 18, max: 26 }.
 * Solo hay fila donde el servicio era/ es obligatorio: si devuelve null, era voluntario (o no habia ejercito propio).
 * Fechas dudosas marcadas con a1:1. Notas neutrales, sin juicios ni detalle inventado.
 */
(() => {
  "use strict";
  if (window.FL_DRAFT) return;

  const D = [
    // ---------------------------------------------------------------- Europa occidental
    { c: "fr", f: 1900, t: 1913, a: 21, m: 45, s: "male", x: ["exemption"], k: "3 years active, then reserve", a1: 1 },
    { c: "fr", f: 1914, t: 1918, a: 20, m: 45, s: "male", x: ["exemption"], k: "WW1: classes called up to the depot" },
    { c: "fr", f: 1919, t: 1938, a: 21, m: 30, s: "male", x: ["exemption"], k: "Interwar: 1-2 years depending on year" },
    { c: "fr", f: 1939, t: 1945, a: 20, m: 45, s: "male", x: ["exemption"], k: "WW2 and occupation; Vichy and Free France both drafted" },
    { c: "fr", f: 1946, t: 1969, a: 21, m: 27, s: "male", x: ["objection", "exemption"], k: "Service national; objection recognized from 1963" },
    { c: "fr", f: 1970, t: 1996, a: 18, m: 25, s: "male", x: ["objection", "exemption"], k: "Ended 1997-2001; now a professional army" },

    { c: "de", f: 1900, t: 1918, a: 20, m: 45, s: "male", x: ["exemption"], k: "Empire: 2-3 years active plus reserve", a1: 1 },
    { c: "de", f: 1935, t: 1945, a: 18, m: 45, s: "male", x: ["exemption"], k: "Wehrmacht draft; Volkssturm called men 16-60 in 1944-45" },
    { c: "de", f: 1956, t: 2010, a: 18, m: 23, s: "male", x: ["objection", "exemption"], k: "West Germany; East Germany drafted 1962-1990. Suspended July 2011", a1: 1 },

    { c: "gb", f: 1916, t: 1918, a: 18, m: 41, s: "male", x: ["objection", "exemption"], k: "WW1 Military Service Act; objectors faced tribunals" },
    { c: "gb", f: 1939, t: 1960, a: 18, m: 26, s: "male", x: ["objection", "exemption"], k: "WW2 then National Service; last men left in 1963" },

    { c: "es", f: 1900, t: 1984, a: 21, m: 30, s: "male", x: ["exemption", "exile"], k: "Quintas; length varied, 18 months in the 1970s", a1: 1 },
    { c: "es", f: 1985, t: 2001, a: 18, m: 30, s: "male", x: ["objection", "exemption"], k: "Ended 2001; professional army from 2002", a1: 1 },

    { c: "it", f: 1900, t: 2004, a: 20, m: 32, s: "male", x: ["objection", "exemption"], k: "Suspended 2005; 12 months at the end", a1: 1 },
    { c: "pt", f: 1900, t: 2003, a: 20, m: 35, s: "male", x: ["exemption"], k: "Abolished 2004", a1: 1 },
    { c: "nl", f: 1900, t: 1996, a: 18, m: 35, s: "male", x: ["objection", "exemption"], k: "Suspended 1997", a1: 1 },
    { c: "be", f: 1900, t: 1993, a: 19, m: 30, s: "male", x: ["objection", "exemption"], k: "Abolished 1994", a1: 1 },
    { c: "lu", f: 1900, t: 1966, a: 20, m: 30, s: "male", x: ["exemption"], k: "Abolished 1967", a1: 1 },
    { c: "ch", f: 1900, t: null, a: 19, m: 34, s: "male", x: ["exemption"], k: "Militia army; refresher courses into the 40s", a1: 1 },

    { c: "at", f: 1900, t: 1918, a: 21, m: 42, s: "male", x: ["exemption"], k: "Austro-Hungarian levy" },
    { c: "at", f: 1938, t: 1945, a: 18, m: 45, s: "male", x: ["exemption"], k: "Anschluss: drafted into the Wehrmacht" },
    { c: "at", f: 1955, t: null, a: 18, m: 35, s: "male", x: ["objection", "exemption"], k: "6 months since 2006" },

    { c: "se", f: 1901, t: 2009, a: 19, m: 47, s: "male", x: ["exemption"], k: "Peacetime training, then reserve", a1: 1 },
    { c: "se", f: 2018, t: null, a: 18, m: 30, s: "all", x: ["exemption"], k: "Selective, gender-neutral since 2018" },

    { c: "no", f: 1900, t: 2014, a: 19, m: 44, s: "male", x: ["objection", "exemption"], k: "12 months plus refresher exercises" },
    { c: "no", f: 2015, t: null, a: 19, m: 44, s: "all", x: ["objection", "exemption"], k: "Gender-neutral since 2015" },

    { c: "dk", f: 1900, t: null, a: 18, m: 32, s: "male", x: ["objection", "exemption"], k: "4-12 months depending on service", a1: 1 },
    { c: "fi", f: 1900, t: 1917, a: 21, m: 40, s: "male", x: ["exemption"], k: "Russian imperial levy" },
    { c: "fi", f: 1918, t: null, a: 18, m: 30, s: "male", x: ["objection", "exemption"], k: "6-12 months, plus reserve refreshers" },
    { c: "gr", f: 1900, t: null, a: 18, m: 45, s: "male", x: ["objection", "exemption"], k: "9-12 months; reserve obligations to 45", a1: 1 },
    { c: "cy", f: 1964, t: null, a: 18, m: 50, s: "male", x: ["exemption"], k: "National Guard; reserves to 50", a1: 1 },

    // ---------------------------------------------------------------- Europa del Este / URSS
    { c: "ru", f: 1900, t: 1917, a: 21, m: 43, s: "male", x: ["exemption"], k: "Imperial levy; WW1 mass call-up" },
    { c: "ru", f: 1918, t: 1991, a: 18, m: 50, s: "male", x: ["exile", "exemption"], k: "Soviet draft: call-up 18-27, full mobilization wider" },
    { c: "ru", f: 1993, t: null, a: 18, m: 27, s: "male", x: ["objection", "exile", "exemption"], k: "12 months; upper age raised to 30 from 2024", a1: 1 },

    { c: "pl", f: 1919, t: 1939, a: 21, m: 40, s: "male", x: ["exemption"], k: "Second Polish Republic" },
    { c: "pl", f: 1945, t: 2008, a: 18, m: 28, s: "male", x: ["objection", "exemption"], k: "People's Republic then Third Republic; abolished 2009", a1: 1 },

    { c: "cz", f: 1918, t: 2003, a: 18, m: 28, s: "male", x: ["objection", "exemption"], k: "Czechoslovakia; Czech Republic ended it in 2004", a1: 1 },
    { c: "sk", f: 1939, t: 1944, a: 20, m: 40, s: "male", x: ["exemption"], k: "Wartime Slovak state" },
    { c: "sk", f: 1993, t: 2005, a: 18, m: 28, s: "male", x: ["objection", "exemption"], k: "Abolished 2006", a1: 1 },

    { c: "hu", f: 1900, t: 2004, a: 18, m: 30, s: "male", x: ["objection", "exemption"], k: "Abolished 2005", a1: 1 },
    { c: "ro", f: 1900, t: 2006, a: 20, m: 35, s: "male", x: ["exemption"], k: "Suspended 2007", a1: 1 },
    { c: "bg", f: 1900, t: 2007, a: 18, m: 30, s: "male", x: ["exemption"], k: "Abolished 2008", a1: 1 },
    { c: "al", f: 1900, t: 2009, a: 18, m: 30, s: "male", x: ["exemption"], k: "Abolished 2010", a1: 1 },

    { c: "hr", f: 1991, t: 2007, a: 18, m: 30, s: "male", x: ["objection", "exemption"], k: "Abolished 2008", a1: 1 },
    { c: "si", f: 1991, t: 2002, a: 18, m: 30, s: "male", x: ["objection", "exemption"], k: "Abolished 2003", a1: 1 },
    { c: "rs", f: 1991, t: 2010, a: 18, m: 30, s: "male", x: ["objection", "exemption"], k: "Serbia abolished it in 2011", a1: 1 },
    { c: "ba", f: 1992, t: 2005, a: 18, m: 30, s: "male", x: ["exemption"], k: "Abolished 2006", a1: 1 },
    { c: "mk", f: 1991, t: 2005, a: 18, m: 30, s: "male", x: ["exemption"], k: "Abolished 2006", a1: 1 },
    { c: "me", f: 1991, t: 2006, a: 18, m: 30, s: "male", x: ["exemption"], k: "Abolished after independence", a1: 1 },

    { c: "ua", f: 1991, t: 2013, a: 18, m: 27, s: "male", x: ["objection", "exemption"], k: "Suspended 2014" },
    { c: "ua", f: 2015, t: null, a: 18, m: 27, s: "male", x: ["objection", "exemption"], k: "Reinstated during the war in Donbas", a1: 1 },
    { c: "by", f: 1992, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "12-18 months", a1: 1 },
    { c: "md", f: 1992, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "12 months", a1: 1 },

    { c: "lt", f: 1990, t: 2007, a: 19, m: 26, s: "male", x: ["exemption"], k: "Abolished 2008" },
    { c: "lt", f: 2015, t: null, a: 19, m: 26, s: "male", x: ["exemption"], k: "Reinstated 2015; 6-9 months", a1: 1 },
    { c: "lv", f: 1991, t: 2005, a: 19, m: 27, s: "male", x: ["exemption"], k: "Abolished 2006" },
    { c: "lv", f: 2023, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "Reinstated 2023", a1: 1 },
    { c: "ee", f: 1991, t: null, a: 18, m: 27, s: "male", x: ["objection", "exemption"], k: "8-11 months" },

    // ---------------------------------------------------------------- Turquia y Asia
    { c: "tr", f: 1900, t: 1918, a: 20, m: 45, s: "male", x: ["exemption"], k: "Ottoman levy" },
    { c: "tr", f: 1923, t: null, a: 20, m: 41, s: "male", x: ["exemption", "exile"], k: "12-18 months; paid exemption existed for decades", a1: 1 },

    { c: "cn", f: 1955, t: null, a: 18, m: 22, s: "male", x: ["exemption"], k: "Law on the books; selective in practice", a1: 1 },
    { c: "jp", f: 1900, t: 1945, a: 20, m: 40, s: "male", x: ["exemption"], k: "Imperial army; abolished under US occupation" },
    { c: "kr", f: 1949, t: null, a: 18, m: 35, s: "male", x: ["exemption"], k: "18-21 months; reserves to 35", a1: 1 },
    { c: "kp", f: 1950, t: null, a: 17, m: 30, s: "all", x: ["exemption"], k: "About 10 years of service; women also liable", a1: 1 },
    { c: "tw", f: 1949, t: null, a: 18, m: 36, s: "male", x: ["exemption"], k: "4 months of training since 2018; reserves to 36", a1: 1 },
    { c: "mn", f: 1921, t: null, a: 18, m: 25, s: "male", x: ["exemption"], k: "12 months", a1: 1 },

    { c: "kz", f: 1992, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "12 months", a1: 1 },
    { c: "uz", f: 1992, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "12 months", a1: 1 },
    { c: "kg", f: 1992, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "9-12 months", a1: 1 },
    { c: "tj", f: 1992, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "2 years", a1: 1 },
    { c: "tm", f: 1992, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "2 years", a1: 1 },
    { c: "az", f: 1992, t: null, a: 18, m: 35, s: "male", x: ["exemption"], k: "18 months; reserves to 35", a1: 1 },
    { c: "am", f: 1992, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "2 years", a1: 1 },
    { c: "ge", f: 1992, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "12 months", a1: 1 },

    { c: "mm", f: 2010, t: null, a: 18, m: 35, s: "male", x: ["exile", "exemption"], k: "2010 law enforced from 2024", a1: 1 },
    { c: "th", f: 1900, t: null, a: 21, m: 30, s: "male", x: ["exemption"], k: "Conscription lottery; 2 years", a1: 1 },
    { c: "sg", f: 1967, t: null, a: 18, m: 40, s: "male", x: ["exemption", "exile"], k: "2 years; reserves to 40", a1: 1 },
    { c: "vn", f: 1960, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "North Vietnam first; 2 years nationwide after 1975", a1: 1 },
    { c: "la", f: 1975, t: null, a: 18, m: 27, s: "male", x: ["exemption"], k: "2 years", a1: 1 },

    // ---------------------------------------------------------------- Medio Oriente
    { c: "il", f: 1949, t: null, a: 18, m: 29, s: "all", x: ["objection", "exemption"], k: "Men 3 years, women 2; reserves to 40+" },
    { c: "ir", f: 1925, t: null, a: 18, m: 30, s: "male", x: ["exemption", "exile"], k: "18-24 months", a1: 1 },
    { c: "iq", f: 1930, t: 2003, a: 18, m: 40, s: "male", x: ["exemption"], k: "Monarchy then Baath; lapsed after 2003", a1: 1 },
    { c: "sy", f: 1946, t: null, a: 18, m: 30, s: "male", x: ["exemption", "exile"], k: "18-24 months, often extended", a1: 1 },
    { c: "jo", f: 1946, t: 1991, a: 18, m: 40, s: "male", x: ["exemption"], k: "Ended 1992", a1: 1 },
    { c: "lb", f: 1945, t: 2005, a: 18, m: 30, s: "male", x: ["exemption"], k: "Abolished 2006", a1: 1 },
    { c: "ye", f: 1990, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "Unified Yemen; often unenforced", a1: 1 },
    { c: "af", f: 1978, t: 1992, a: 18, m: 40, s: "male", x: ["exile", "exemption"], k: "PDPA mass draft during the Soviet war", a1: 1 },
    { c: "eg", f: 1952, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "12-36 months depending on education", a1: 1 },

    // ---------------------------------------------------------------- Africa
    { c: "dz", f: 1963, t: null, a: 19, m: 30, s: "male", x: ["exemption"], k: "12 months", a1: 1 },
    { c: "ma", f: 1966, t: 2006, a: 18, m: 30, s: "male", x: ["exemption"], k: "Suspended 2007" },
    { c: "ma", f: 2018, t: null, a: 19, m: 25, s: "male", x: ["exemption"], k: "Reinstated 2018; 12 months", a1: 1 },
    { c: "tn", f: 1956, t: null, a: 20, m: 30, s: "male", x: ["exemption"], k: "12 months", a1: 1 },
    { c: "ly", f: 1970, t: null, a: 18, m: 35, s: "male", x: ["exemption"], k: "On paper; enforcement varies", a1: 1 },
    { c: "sd", f: 1990, t: null, a: 18, m: 33, s: "male", x: ["exile", "exemption"], k: "2 years", a1: 1 },
    { c: "ss", f: 2011, t: null, a: 18, m: 33, s: "male", x: ["exile", "exemption"], k: "Civil-war era draft", a1: 1 },
    { c: "et", f: 1976, t: 1991, a: 18, m: 40, s: "male", x: ["exile", "exemption"], k: "Derg mass conscription" },
    { c: "er", f: 1995, t: null, a: 18, m: 40, s: "all", x: ["exile", "exemption"], k: "National service, often extended indefinitely", a1: 1 },
    { c: "so", f: 1960, t: null, a: 18, m: 40, s: "male", x: ["exemption"], k: "On paper; state capacity varies", a1: 1 },
    { c: "sn", f: 1960, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "2 years", a1: 1 },
    { c: "ao", f: 1975, t: 2002, a: 18, m: 40, s: "male", x: ["exile", "exemption"], k: "Draft during the civil war", a1: 1 },
    { c: "mz", f: 1975, t: 1992, a: 18, m: 40, s: "male", x: ["exile", "exemption"], k: "Draft during the civil war", a1: 1 },
    { c: "za", f: 1967, t: 1993, a: 18, m: 25, s: "male", x: ["objection", "exile", "exemption"], k: "White men; 9-12 months, ended 1994" },

    // ---------------------------------------------------------------- Americas
    { c: "us", f: 1917, t: 1918, a: 21, m: 31, s: "male", x: ["objection", "exemption"], k: "WW1 Selective Service" },
    { c: "us", f: 1940, t: 1945, a: 18, m: 45, s: "male", x: ["objection", "exemption"], k: "WW2; 18-45 from 1942" },
    { c: "us", f: 1948, t: 1973, a: 18, m: 26, s: "male", x: ["objection", "exile", "exemption"], k: "Cold War draft; ended 1973. Registration only after 1980" },

    { c: "ca", f: 1917, t: 1918, a: 20, m: 45, s: "male", x: ["objection", "exemption"], k: "Conscription crisis; limited overseas service" },
    { c: "ca", f: 1940, t: 1945, a: 18, m: 45, s: "male", x: ["objection", "exemption"], k: "Home defence; overseas only by volunteer", a1: 1 },

    { c: "mx", f: 1940, t: null, a: 18, m: 40, s: "male", x: ["exemption"], k: "National service on paper; mostly a lottery/ceremonial", a1: 1 },
    { c: "gt", f: 1900, t: null, a: 18, m: 40, s: "male", x: ["exemption"], k: "Obligatory on paper", a1: 1 },
    { c: "sv", f: 1900, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "Obligatory on paper", a1: 1 },
    { c: "hn", f: 1900, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "Obligatory on paper", a1: 1 },
    { c: "ni", f: 1900, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "Obligatory on paper", a1: 1 },
    { c: "pa", f: 1900, t: 1990, a: 18, m: 30, s: "male", x: ["exemption"], k: "Ended after 1989", a1: 1 },
    { c: "cu", f: 1963, t: null, a: 17, m: 28, s: "male", x: ["exemption"], k: "2 years", a1: 1 },
    { c: "do", f: 1900, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "Rarely enforced", a1: 1 },

    { c: "co", f: 1900, t: null, a: 18, m: 50, s: "male", x: ["exemption"], k: "12-24 months; reserves to 50", a1: 1 },
    { c: "ve", f: 1900, t: null, a: 18, m: 45, s: "male", x: ["exemption"], k: "On paper; enforcement varies", a1: 1 },
    { c: "ec", f: 1900, t: null, a: 18, m: 35, s: "male", x: ["exemption"], k: "12 months", a1: 1 },
    { c: "pe", f: 1900, t: 1998, a: 18, m: 30, s: "male", x: ["exemption"], k: "Voluntary since 1999", a1: 1 },
    { c: "bo", f: 1900, t: null, a: 18, m: 49, s: "male", x: ["exemption"], k: "12 months", a1: 1 },
    { c: "br", f: 1908, t: null, a: 18, m: 45, s: "male", x: ["exemption"], k: "Alistamento militar; 12 months", a1: 1 },
    { c: "py", f: 1900, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "12 months", a1: 1 },
    { c: "uy", f: 1900, t: 1990, a: 18, m: 30, s: "male", x: ["exemption"], k: "Voluntary after 1991", a1: 1 },
    { c: "ar", f: 1901, t: 1994, a: 20, m: 45, s: "male", x: ["objection", "exemption"], k: "Ley Riccheri 1901; ended 1995", a1: 1 },
    { c: "cl", f: 1900, t: null, a: 18, m: 30, s: "male", x: ["exemption"], k: "12-24 months", a1: 1 },

    // ---------------------------------------------------------------- Oceania
    { c: "au", f: 1911, t: 1915, a: 18, m: 26, s: "male", x: ["exemption"], k: "Compulsory cadet training; overseas service stayed volunteer", a1: 1 },
    { c: "au", f: 1939, t: 1945, a: 18, m: 45, s: "male", x: ["objection", "exemption"], k: "WW2; militia limited to home defence until 1943" },
    { c: "au", f: 1951, t: 1959, a: 18, m: 26, s: "male", x: ["exemption"], k: "National Service" },
    { c: "au", f: 1965, t: 1972, a: 20, m: 26, s: "male", x: ["objection", "exile", "exemption"], k: "Vietnam-era birthday ballot", a1: 1 },
    { c: "nz", f: 1916, t: 1918, a: 20, m: 45, s: "male", x: ["objection", "exemption"], k: "WW1 ballot" },
    { c: "nz", f: 1940, t: 1945, a: 18, m: 45, s: "male", x: ["objection", "exemption"], k: "WW2" },
    { c: "nz", f: 1949, t: 1972, a: 18, m: 26, s: "male", x: ["objection", "exemption"], k: "Compulsory military training; ended 1972" },
  ];

  const find = (c, y) => {
    if (typeof y !== "number") return null;
    const row = D.find((e) => e.c === c && y >= e.f && (e.t === null || y <= e.t));
    return row || null;
  };

  window.FL_DRAFT = {
    all: D,
    at: find,
    // servicio obligatorio en ese pais/ano; s:"male" solo llama a hombres, s:"all" a ambos
    isCompulsory: (c, y, sex) => {
      const row = find(c, y);
      if (!row) return false;
      return row.s === "all" || sex !== "female";
    },
    range: (c, y) => {
      const row = find(c, y);
      return row ? { min: row.a, max: row.m } : null;
    },
    countries: () => [...new Set(D.map((e) => e.c))],
  };
})();
