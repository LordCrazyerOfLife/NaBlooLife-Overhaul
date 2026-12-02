/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [data] Partidos y movimientos politicos reales 1900-1979 (parties.js). Solo datos: nadie lo usa todavia.
 *
 * Cada fila: { c: pais (codigo de countries.js), n: nombre en ingles, i: ideologia, f: desde, t: hasta,
 *              ty: "legal" | "illegal" | "single", a: 1 si la fecha es dudosa }
 * Ideologias usadas: fascist, communist, socialist, liberal, conservative, nationalist, monarchist,
 *   religious, agrarian, anarchist, republican.
 * ty: legal = permitido; illegal = prohibido/perseguido; single = partido unico en el poder.
 * Cobertura 1900-1979: las fechas se recortan a esa ventana (f nunca < 1900, t nunca > 1979), asi que un
 *   partido fundado antes de 1900 empieza en 1900 y uno que sigue vivo despues termina en 1979.
 * Un partido puede tener varias filas cuando cambia de estatus (p. ej. legal -> prohibido -> legal).
 * Sin simbolos ni iconos; solo nombres. Sin vida privada ni dialogos puestos en boca de nadie.
 * Uso: FL_PARTIES.at("de", 1935) -> filas vigentes ese ano; FL_PARTIES.byType("es", 1940, "single").
 */
(() => {
  "use strict";
  if (window.FL_PARTIES) return;

  // alias de codigos viejos o de uso comun -> codigo de countries.js
  const ALIAS = { su: "ru", urss: "ru", yu: "rs", uk: "gb", usa: "us", brd: "de", gdr: "de" };
  const norm = (c) => ALIAS[c] || c;

  const P = [
    // ---------------------------------------------------------------- Alemania (de)
    { c: "de", n: "Social Democratic Party of Germany (SPD)", i: "socialist", f: 1900, t: 1933, ty: "legal" },
    { c: "de", n: "Social Democratic Party of Germany (SPD)", i: "socialist", f: 1933, t: 1945, ty: "illegal" },
    { c: "de", n: "Social Democratic Party of Germany (SPD)", i: "socialist", f: 1945, t: 1979, ty: "legal" },
    { c: "de", n: "Centre Party (Zentrum)", i: "religious", f: 1900, t: 1933, ty: "legal" },
    { c: "de", n: "German National People's Party (DNVP)", i: "conservative", f: 1918, t: 1933, ty: "legal" },
    { c: "de", n: "Communist Party of Germany (KPD)", i: "communist", f: 1919, t: 1933, ty: "legal" },
    { c: "de", n: "Communist Party of Germany (KPD)", i: "communist", f: 1933, t: 1945, ty: "illegal" },
    { c: "de", n: "National Socialist German Workers' Party (NSDAP)", i: "fascist", f: 1920, t: 1933, ty: "legal" },
    { c: "de", n: "National Socialist German Workers' Party (NSDAP)", i: "fascist", f: 1933, t: 1945, ty: "single" },
    { c: "de", n: "Christian Democratic Union (CDU)", i: "conservative", f: 1945, t: 1979, ty: "legal" },
    { c: "de", n: "Free Democratic Party (FDP)", i: "liberal", f: 1948, t: 1979, ty: "legal" },
    { c: "de", n: "Socialist Unity Party of Germany (SED)", i: "communist", f: 1946, t: 1979, ty: "single" },

    // ---------------------------------------------------------------- Rusia / URSS (ru)
    { c: "ru", n: "Russian Social Democratic Labour Party", i: "socialist", f: 1900, t: 1912, ty: "illegal" },
    { c: "ru", n: "Bolshevik Party (RSDLP(b))", i: "communist", f: 1912, t: 1917, ty: "illegal" },
    { c: "ru", n: "Russian Communist Party (Bolsheviks)", i: "communist", f: 1917, t: 1952, ty: "single" },
    { c: "ru", n: "Communist Party of the Soviet Union (CPSU)", i: "communist", f: 1952, t: 1979, ty: "single" },
    { c: "ru", n: "Socialist Revolutionary Party (SR)", i: "agrarian", f: 1901, t: 1917, ty: "illegal" },
    { c: "ru", n: "Socialist Revolutionary Party (SR)", i: "agrarian", f: 1917, t: 1918, ty: "legal" },
    { c: "ru", n: "Socialist Revolutionary Party (SR)", i: "agrarian", f: 1918, t: 1921, ty: "illegal" },
    { c: "ru", n: "Constitutional Democratic Party (Kadets)", i: "liberal", f: 1905, t: 1917, ty: "legal" },
    { c: "ru", n: "Union of the Russian People", i: "nationalist", f: 1905, t: 1917, ty: "legal", a: 1 },
    { c: "ru", n: "Octobrist Party", i: "conservative", f: 1905, t: 1917, ty: "legal" },

    // ---------------------------------------------------------------- Italia (it)
    { c: "it", n: "Italian Socialist Party (PSI)", i: "socialist", f: 1900, t: 1926, ty: "legal" },
    { c: "it", n: "Italian Communist Party (PCI)", i: "communist", f: 1921, t: 1926, ty: "legal" },
    { c: "it", n: "Italian Communist Party (PCI)", i: "communist", f: 1926, t: 1944, ty: "illegal" },
    { c: "it", n: "Italian Communist Party (PCI)", i: "communist", f: 1944, t: 1979, ty: "legal" },
    { c: "it", n: "National Fascist Party (PNF)", i: "fascist", f: 1921, t: 1926, ty: "legal" },
    { c: "it", n: "National Fascist Party (PNF)", i: "fascist", f: 1926, t: 1943, ty: "single" },
    { c: "it", n: "Christian Democracy (DC)", i: "conservative", f: 1943, t: 1979, ty: "legal" },
    { c: "it", n: "Italian Liberal Party (PLI)", i: "liberal", f: 1944, t: 1979, ty: "legal" },
    { c: "it", n: "Italian Social Movement (MSI)", i: "nationalist", f: 1946, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Espana (es)
    { c: "es", n: "Liberal Party", i: "liberal", f: 1900, t: 1923, ty: "legal", a: 1 },
    { c: "es", n: "Conservative Party", i: "conservative", f: 1900, t: 1923, ty: "legal", a: 1 },
    { c: "es", n: "Spanish Socialist Workers' Party (PSOE)", i: "socialist", f: 1900, t: 1923, ty: "legal" },
    { c: "es", n: "Spanish Socialist Workers' Party (PSOE)", i: "socialist", f: 1923, t: 1931, ty: "illegal" },
    { c: "es", n: "Spanish Socialist Workers' Party (PSOE)", i: "socialist", f: 1931, t: 1939, ty: "legal" },
    { c: "es", n: "Spanish Socialist Workers' Party (PSOE)", i: "socialist", f: 1939, t: 1977, ty: "illegal" },
    { c: "es", n: "Spanish Socialist Workers' Party (PSOE)", i: "socialist", f: 1977, t: 1979, ty: "legal" },
    { c: "es", n: "National Confederation of Labour (CNT)", i: "anarchist", f: 1910, t: 1939, ty: "legal", a: 1 },
    { c: "es", n: "National Confederation of Labour (CNT)", i: "anarchist", f: 1939, t: 1979, ty: "illegal" },
    { c: "es", n: "Falange Espanola / FET y de las JONS", i: "fascist", f: 1933, t: 1939, ty: "legal", a: 1 },
    { c: "es", n: "Falange Espanola / FET y de las JONS", i: "fascist", f: 1939, t: 1977, ty: "single" },
    { c: "es", n: "Communist Party of Spain (PCE)", i: "communist", f: 1921, t: 1939, ty: "legal" },
    { c: "es", n: "Communist Party of Spain (PCE)", i: "communist", f: 1939, t: 1977, ty: "illegal" },
    { c: "es", n: "Communist Party of Spain (PCE)", i: "communist", f: 1977, t: 1979, ty: "legal" },
    { c: "es", n: "Union of the Democratic Centre (UCD)", i: "conservative", f: 1977, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Francia (fr)
    { c: "fr", n: "Republican, Radical and Radical-Socialist Party", i: "liberal", f: 1901, t: 1979, ty: "legal" },
    { c: "fr", n: "French Section of the Workers' International (SFIO)", i: "socialist", f: 1905, t: 1969, ty: "legal" },
    { c: "fr", n: "French Communist Party (PCF)", i: "communist", f: 1920, t: 1939, ty: "legal" },
    { c: "fr", n: "French Communist Party (PCF)", i: "communist", f: 1939, t: 1944, ty: "illegal" },
    { c: "fr", n: "French Communist Party (PCF)", i: "communist", f: 1944, t: 1979, ty: "legal" },
    { c: "fr", n: "Republican Federation", i: "conservative", f: 1900, t: 1936, ty: "legal", a: 1 },
    { c: "fr", n: "Popular Republican Movement (MRP)", i: "religious", f: 1944, t: 1967, ty: "legal" },
    { c: "fr", n: "Rally of the French People (RPF)", i: "nationalist", f: 1947, t: 1955, ty: "legal" },
    { c: "fr", n: "Gaullist Union (UNR-UDR)", i: "conservative", f: 1958, t: 1979, ty: "legal", a: 1 },
    { c: "fr", n: "National Front (FN)", i: "nationalist", f: 1972, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Reino Unido (gb)
    { c: "gb", n: "Conservative Party", i: "conservative", f: 1900, t: 1979, ty: "legal" },
    { c: "gb", n: "Liberal Party", i: "liberal", f: 1900, t: 1979, ty: "legal" },
    { c: "gb", n: "Labour Party", i: "socialist", f: 1900, t: 1979, ty: "legal" },
    { c: "gb", n: "Communist Party of Great Britain", i: "communist", f: 1920, t: 1979, ty: "legal" },
    { c: "gb", n: "Scottish National Party (SNP)", i: "nationalist", f: 1934, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Estados Unidos (us)
    { c: "us", n: "Democratic Party", i: "liberal", f: 1900, t: 1979, ty: "legal", a: 1 },
    { c: "us", n: "Republican Party", i: "conservative", f: 1900, t: 1979, ty: "legal" },
    { c: "us", n: "Socialist Party of America", i: "socialist", f: 1901, t: 1972, ty: "legal" },
    { c: "us", n: "Communist Party USA", i: "communist", f: 1919, t: 1979, ty: "legal" },
    { c: "us", n: "Progressive Party", i: "liberal", f: 1912, t: 1913, ty: "legal", a: 1 },
    { c: "us", n: "American Independent Party", i: "conservative", f: 1967, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Japon (jp)
    { c: "jp", n: "Rikken Seiyukai", i: "conservative", f: 1900, t: 1940, ty: "legal" },
    { c: "jp", n: "Rikken Minseito", i: "liberal", f: 1927, t: 1940, ty: "legal" },
    { c: "jp", n: "Imperial Rule Assistance Association", i: "fascist", f: 1940, t: 1945, ty: "single" },
    { c: "jp", n: "Japan Socialist Party", i: "socialist", f: 1945, t: 1979, ty: "legal", a: 1 },
    { c: "jp", n: "Liberal Democratic Party (LDP)", i: "conservative", f: 1955, t: 1979, ty: "legal" },
    { c: "jp", n: "Japanese Communist Party", i: "communist", f: 1922, t: 1945, ty: "illegal" },
    { c: "jp", n: "Japanese Communist Party", i: "communist", f: 1945, t: 1979, ty: "legal" },
    { c: "jp", n: "Komeito", i: "religious", f: 1964, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- China (cn)
    { c: "cn", n: "Tongmenghui (Revolutionary Alliance)", i: "nationalist", f: 1905, t: 1912, ty: "illegal" },
    { c: "cn", n: "Kuomintang (Nationalist Party)", i: "nationalist", f: 1912, t: 1928, ty: "legal" },
    { c: "cn", n: "Kuomintang (Nationalist Party)", i: "nationalist", f: 1928, t: 1949, ty: "single" },
    { c: "cn", n: "Kuomintang (Nationalist Party)", i: "nationalist", f: 1949, t: 1979, ty: "single" },
    { c: "cn", n: "Chinese Communist Party", i: "communist", f: 1921, t: 1927, ty: "legal" },
    { c: "cn", n: "Chinese Communist Party", i: "communist", f: 1927, t: 1949, ty: "illegal" },
    { c: "cn", n: "Chinese Communist Party", i: "communist", f: 1949, t: 1979, ty: "single" },
    { c: "cn", n: "China Democratic League", i: "liberal", f: 1941, t: 1949, ty: "legal", a: 1 },

    // ---------------------------------------------------------------- Turquia (tr)
    { c: "tr", n: "Committee of Union and Progress (CUP)", i: "nationalist", f: 1900, t: 1918, ty: "single", a: 1 },
    { c: "tr", n: "Republican People's Party (CHP)", i: "nationalist", f: 1923, t: 1950, ty: "single" },
    { c: "tr", n: "Republican People's Party (CHP)", i: "nationalist", f: 1950, t: 1979, ty: "legal" },
    { c: "tr", n: "Democrat Party", i: "conservative", f: 1946, t: 1960, ty: "legal" },
    { c: "tr", n: "Justice Party", i: "conservative", f: 1961, t: 1979, ty: "legal" },
    { c: "tr", n: "National Salvation Party", i: "religious", f: 1972, t: 1979, ty: "legal" },
    { c: "tr", n: "Communist Party of Turkey", i: "communist", f: 1920, t: 1979, ty: "illegal" },

    // ---------------------------------------------------------------- Polonia (pl)
    { c: "pl", n: "Polish Socialist Party (PPS)", i: "socialist", f: 1900, t: 1948, ty: "legal" },
    { c: "pl", n: "National Democracy (Endecja)", i: "nationalist", f: 1900, t: 1939, ty: "legal" },
    { c: "pl", n: "Polish People's Party (PSL)", i: "agrarian", f: 1900, t: 1947, ty: "legal", a: 1 },
    { c: "pl", n: "Communist Party of Poland (KPP)", i: "communist", f: 1918, t: 1938, ty: "illegal" },
    { c: "pl", n: "Polish United Workers' Party (PZPR)", i: "communist", f: 1948, t: 1979, ty: "single" },
    { c: "pl", n: "United People's Party (ZSL)", i: "agrarian", f: 1949, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Hungria (hu)
    { c: "hu", n: "Party of Independence and '48", i: "liberal", f: 1900, t: 1918, ty: "legal", a: 1 },
    { c: "hu", n: "Party of National Work", i: "conservative", f: 1910, t: 1918, ty: "legal", a: 1 },
    { c: "hu", n: "Social Democratic Party of Hungary", i: "socialist", f: 1900, t: 1948, ty: "legal" },
    { c: "hu", n: "Hungarian Communist Party", i: "communist", f: 1918, t: 1919, ty: "legal" },
    { c: "hu", n: "Hungarian Communist Party", i: "communist", f: 1919, t: 1944, ty: "illegal" },
    { c: "hu", n: "Hungarian Communist Party", i: "communist", f: 1944, t: 1948, ty: "legal" },
    { c: "hu", n: "Hungarian Working People's Party (MDP)", i: "communist", f: 1948, t: 1956, ty: "single" },
    { c: "hu", n: "Arrow Cross Party", i: "fascist", f: 1935, t: 1945, ty: "illegal", a: 1 },
    { c: "hu", n: "Independent Smallholders' Party (FKgP)", i: "agrarian", f: 1930, t: 1949, ty: "legal" },
    { c: "hu", n: "Hungarian Socialist Workers' Party (MSZMP)", i: "communist", f: 1956, t: 1979, ty: "single" },

    // ---------------------------------------------------------------- Rumania (ro)
    { c: "ro", n: "National Liberal Party (PNL)", i: "liberal", f: 1900, t: 1947, ty: "legal", a: 1 },
    { c: "ro", n: "Conservative Party", i: "conservative", f: 1900, t: 1926, ty: "legal", a: 1 },
    { c: "ro", n: "National Peasants' Party (PNT)", i: "agrarian", f: 1926, t: 1947, ty: "legal" },
    { c: "ro", n: "Iron Guard (Legion of the Archangel Michael)", i: "fascist", f: 1927, t: 1941, ty: "illegal" },
    { c: "ro", n: "Romanian Communist Party (PCR)", i: "communist", f: 1921, t: 1944, ty: "illegal" },
    { c: "ro", n: "Romanian Communist Party (PCR)", i: "communist", f: 1944, t: 1948, ty: "legal" },
    { c: "ro", n: "Romanian Communist Party (PCR)", i: "communist", f: 1948, t: 1979, ty: "single" },

    // ---------------------------------------------------------------- Bulgaria (bg)
    { c: "bg", n: "Bulgarian Agrarian National Union", i: "agrarian", f: 1900, t: 1947, ty: "legal" },
    { c: "bg", n: "Democratic Party", i: "liberal", f: 1900, t: 1934, ty: "legal", a: 1 },
    { c: "bg", n: "Bulgarian Communist Party", i: "communist", f: 1923, t: 1934, ty: "illegal" },
    { c: "bg", n: "Bulgarian Communist Party", i: "communist", f: 1944, t: 1948, ty: "legal" },
    { c: "bg", n: "Bulgarian Communist Party", i: "communist", f: 1948, t: 1979, ty: "single" },
    { c: "bg", n: "Zveno (Military League)", i: "nationalist", f: 1930, t: 1944, ty: "legal", a: 1 },

    // ---------------------------------------------------------------- Grecia (gr)
    { c: "gr", n: "Liberal Party", i: "liberal", f: 1910, t: 1961, ty: "legal" },
    { c: "gr", n: "People's Party", i: "conservative", f: 1915, t: 1958, ty: "legal", a: 1 },
    { c: "gr", n: "Communist Party of Greece (KKE)", i: "communist", f: 1918, t: 1936, ty: "legal" },
    { c: "gr", n: "Communist Party of Greece (KKE)", i: "communist", f: 1936, t: 1974, ty: "illegal" },
    { c: "gr", n: "Communist Party of Greece (KKE)", i: "communist", f: 1974, t: 1979, ty: "legal" },
    { c: "gr", n: "National Radical Union (ERE)", i: "conservative", f: 1955, t: 1967, ty: "legal" },
    { c: "gr", n: "Panhellenic Socialist Movement (PASOK)", i: "socialist", f: 1974, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Portugal (pt)
    { c: "pt", n: "Portuguese Republican Party", i: "republican", f: 1900, t: 1926, ty: "legal", a: 1 },
    { c: "pt", n: "Democratic Party", i: "liberal", f: 1912, t: 1926, ty: "legal", a: 1 },
    { c: "pt", n: "National Union", i: "nationalist", f: 1930, t: 1974, ty: "single" },
    { c: "pt", n: "Portuguese Communist Party (PCP)", i: "communist", f: 1921, t: 1926, ty: "legal" },
    { c: "pt", n: "Portuguese Communist Party (PCP)", i: "communist", f: 1926, t: 1974, ty: "illegal" },
    { c: "pt", n: "Portuguese Communist Party (PCP)", i: "communist", f: 1974, t: 1979, ty: "legal" },
    { c: "pt", n: "Socialist Party (PS)", i: "socialist", f: 1973, t: 1979, ty: "legal" },
    { c: "pt", n: "Social Democratic Party (PSD)", i: "conservative", f: 1974, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Argentina (ar)
    { c: "ar", n: "National Autonomist Party", i: "conservative", f: 1900, t: 1916, ty: "legal" },
    { c: "ar", n: "Radical Civic Union (UCR)", i: "liberal", f: 1900, t: 1979, ty: "legal", a: 1 },
    { c: "ar", n: "Socialist Party", i: "socialist", f: 1900, t: 1979, ty: "legal" },
    { c: "ar", n: "Communist Party of Argentina", i: "communist", f: 1918, t: 1979, ty: "legal" },
    { c: "ar", n: "Peronist Party (Justicialist)", i: "nationalist", f: 1946, t: 1955, ty: "legal" },
    { c: "ar", n: "Peronist Party (Justicialist)", i: "nationalist", f: 1973, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Brasil (br)
    { c: "br", n: "Paulista Republican Party", i: "conservative", f: 1900, t: 1930, ty: "legal" },
    { c: "br", n: "Brazilian Communist Party (PCB)", i: "communist", f: 1922, t: 1948, ty: "legal", a: 1 },
    { c: "br", n: "Brazilian Communist Party (PCB)", i: "communist", f: 1948, t: 1979, ty: "illegal" },
    { c: "br", n: "Social Democratic Party (PSD)", i: "conservative", f: 1945, t: 1965, ty: "legal" },
    { c: "br", n: "Brazilian Labour Party (PTB)", i: "socialist", f: 1945, t: 1965, ty: "legal" },
    { c: "br", n: "National Democratic Union (UDN)", i: "conservative", f: 1945, t: 1965, ty: "legal" },
    { c: "br", n: "National Renewal Alliance (ARENA)", i: "conservative", f: 1966, t: 1979, ty: "legal" },
    { c: "br", n: "Brazilian Democratic Movement (MDB)", i: "liberal", f: 1966, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Chile (cl)
    { c: "cl", n: "Radical Party", i: "liberal", f: 1900, t: 1979, ty: "legal" },
    { c: "cl", n: "Liberal Party", i: "liberal", f: 1900, t: 1966, ty: "legal", a: 1 },
    { c: "cl", n: "Conservative Party", i: "conservative", f: 1900, t: 1966, ty: "legal", a: 1 },
    { c: "cl", n: "Socialist Party of Chile", i: "socialist", f: 1933, t: 1973, ty: "legal" },
    { c: "cl", n: "Socialist Party of Chile", i: "socialist", f: 1973, t: 1979, ty: "illegal" },
    { c: "cl", n: "Communist Party of Chile", i: "communist", f: 1922, t: 1948, ty: "legal" },
    { c: "cl", n: "Communist Party of Chile", i: "communist", f: 1948, t: 1958, ty: "illegal" },
    { c: "cl", n: "Communist Party of Chile", i: "communist", f: 1958, t: 1973, ty: "legal" },
    { c: "cl", n: "Communist Party of Chile", i: "communist", f: 1973, t: 1979, ty: "illegal" },
    { c: "cl", n: "Christian Democratic Party", i: "religious", f: 1957, t: 1979, ty: "legal" },
    { c: "cl", n: "National Party", i: "conservative", f: 1966, t: 1973, ty: "legal" },

    // ---------------------------------------------------------------- Mexico (mx)
    { c: "mx", n: "Liberal Party", i: "liberal", f: 1900, t: 1911, ty: "legal", a: 1 },
    { c: "mx", n: "National Revolutionary Party (PNR)", i: "nationalist", f: 1929, t: 1938, ty: "single" },
    { c: "mx", n: "Party of the Mexican Revolution (PRM)", i: "nationalist", f: 1938, t: 1946, ty: "single" },
    { c: "mx", n: "Institutional Revolutionary Party (PRI)", i: "nationalist", f: 1946, t: 1979, ty: "single" },
    { c: "mx", n: "National Action Party (PAN)", i: "conservative", f: 1939, t: 1979, ty: "legal" },
    { c: "mx", n: "Mexican Communist Party", i: "communist", f: 1919, t: 1979, ty: "illegal", a: 1 },

    // ---------------------------------------------------------------- Cuba (cu)
    { c: "cu", n: "Liberal Party", i: "liberal", f: 1900, t: 1952, ty: "legal", a: 1 },
    { c: "cu", n: "Conservative Party", i: "conservative", f: 1900, t: 1933, ty: "legal", a: 1 },
    { c: "cu", n: "Communist Party of Cuba", i: "communist", f: 1925, t: 1952, ty: "legal", a: 1 },
    { c: "cu", n: "Communist Party of Cuba", i: "communist", f: 1952, t: 1959, ty: "illegal" },
    { c: "cu", n: "Communist Party of Cuba", i: "communist", f: 1959, t: 1979, ty: "single" },
    { c: "cu", n: "Orthodox Party", i: "nationalist", f: 1947, t: 1952, ty: "legal" },

    // ---------------------------------------------------------------- Corea (kp, kr)
    { c: "kp", n: "Workers' Party of Korea", i: "communist", f: 1949, t: 1979, ty: "single", a: 1 },
    { c: "kp", n: "Korean Social Democratic Party", i: "socialist", f: 1945, t: 1979, ty: "legal" },
    { c: "kp", n: "Chondoist Chongu Party", i: "religious", f: 1946, t: 1979, ty: "legal" },
    { c: "kr", n: "Liberal Party", i: "conservative", f: 1951, t: 1960, ty: "legal" },
    { c: "kr", n: "Democratic Party", i: "liberal", f: 1955, t: 1963, ty: "legal", a: 1 },
    { c: "kr", n: "Democratic Republican Party", i: "conservative", f: 1963, t: 1979, ty: "legal" },
    { c: "kr", n: "New Democratic Party", i: "liberal", f: 1967, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Vietnam (vn)
    { c: "vn", n: "Indochinese Communist Party", i: "communist", f: 1930, t: 1945, ty: "illegal" },
    { c: "vn", n: "Workers' Party of Vietnam (Lao Dong)", i: "communist", f: 1951, t: 1976, ty: "single" },
    { c: "vn", n: "Communist Party of Vietnam", i: "communist", f: 1976, t: 1979, ty: "single" },
    { c: "vn", n: "Vietnamese Nationalist Party (VNQDD)", i: "nationalist", f: 1927, t: 1975, ty: "illegal", a: 1 },
    { c: "vn", n: "Dai Viet Party", i: "nationalist", f: 1938, t: 1975, ty: "legal", a: 1 },
    { c: "vn", n: "National Liberation Front (Viet Cong)", i: "communist", f: 1960, t: 1975, ty: "illegal" },

    // ---------------------------------------------------------------- Egipto (eg)
    { c: "eg", n: "Wafd Party", i: "liberal", f: 1919, t: 1952, ty: "legal" },
    { c: "eg", n: "Liberal Constitutional Party", i: "conservative", f: 1922, t: 1952, ty: "legal" },
    { c: "eg", n: "Muslim Brotherhood", i: "religious", f: 1928, t: 1948, ty: "legal", a: 1 },
    { c: "eg", n: "Muslim Brotherhood", i: "religious", f: 1948, t: 1979, ty: "illegal", a: 1 },
    { c: "eg", n: "Arab Socialist Union", i: "socialist", f: 1962, t: 1978, ty: "single" },
    { c: "eg", n: "National Democratic Party", i: "conservative", f: 1978, t: 1979, ty: "single" },
    { c: "eg", n: "Communist Party of Egypt", i: "communist", f: 1921, t: 1924, ty: "illegal", a: 1 },

    // ---------------------------------------------------------------- Iran (ir)
    { c: "ir", n: "Democrat Party", i: "liberal", f: 1909, t: 1919, ty: "legal", a: 1 },
    { c: "ir", n: "Tudeh Party", i: "communist", f: 1941, t: 1953, ty: "legal" },
    { c: "ir", n: "Tudeh Party", i: "communist", f: 1953, t: 1979, ty: "illegal" },
    { c: "ir", n: "National Front", i: "nationalist", f: 1949, t: 1979, ty: "legal", a: 1 },
    { c: "ir", n: "Rastakhiz Party", i: "conservative", f: 1975, t: 1979, ty: "single" },
    { c: "ir", n: "Islamic Republican Party", i: "religious", f: 1979, t: 1979, ty: "single" },

    // ---------------------------------------------------------------- Irak (iq)
    { c: "iq", n: "Iraqi Communist Party", i: "communist", f: 1934, t: 1979, ty: "illegal", a: 1 },
    { c: "iq", n: "Ba'ath Party (Iraqi branch)", i: "nationalist", f: 1947, t: 1968, ty: "illegal" },
    { c: "iq", n: "Ba'ath Party (Iraqi branch)", i: "nationalist", f: 1968, t: 1979, ty: "single" },
    { c: "iq", n: "National Democratic Party", i: "liberal", f: 1946, t: 1963, ty: "legal" },
    { c: "iq", n: "Islamic Dawa Party", i: "religious", f: 1957, t: 1979, ty: "illegal" },

    // ---------------------------------------------------------------- India (in)
    { c: "in", n: "Indian National Congress", i: "nationalist", f: 1900, t: 1979, ty: "legal" },
    { c: "in", n: "All-India Muslim League", i: "religious", f: 1906, t: 1947, ty: "legal" },
    { c: "in", n: "Hindu Mahasabha", i: "nationalist", f: 1915, t: 1979, ty: "legal", a: 1 },
    { c: "in", n: "Communist Party of India", i: "communist", f: 1925, t: 1979, ty: "legal", a: 1 },
    { c: "in", n: "Bharatiya Jana Sangh", i: "conservative", f: 1951, t: 1977, ty: "legal" },
    { c: "in", n: "Swatantra Party", i: "conservative", f: 1959, t: 1974, ty: "legal" },
    { c: "in", n: "Janata Party", i: "liberal", f: 1977, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Sudafrica (za)
    { c: "za", n: "South African Party", i: "liberal", f: 1911, t: 1934, ty: "legal", a: 1 },
    { c: "za", n: "National Party", i: "nationalist", f: 1914, t: 1979, ty: "legal" },
    { c: "za", n: "United Party", i: "liberal", f: 1934, t: 1977, ty: "legal" },
    { c: "za", n: "African National Congress (ANC)", i: "nationalist", f: 1912, t: 1960, ty: "legal" },
    { c: "za", n: "African National Congress (ANC)", i: "nationalist", f: 1960, t: 1979, ty: "illegal" },
    { c: "za", n: "Communist Party of South Africa", i: "communist", f: 1921, t: 1950, ty: "illegal" },
    { c: "za", n: "Progressive Party", i: "liberal", f: 1959, t: 1979, ty: "legal" },

    // ---------------------------------------------------------------- Yugoslavia (rs)
    { c: "rs", n: "People's Radical Party", i: "liberal", f: 1900, t: 1929, ty: "legal", a: 1 },
    { c: "rs", n: "Democratic Party", i: "liberal", f: 1919, t: 1929, ty: "legal", a: 1 },
    { c: "rs", n: "Croatian Peasant Party", i: "agrarian", f: 1904, t: 1941, ty: "legal" },
    { c: "rs", n: "Communist Party of Yugoslavia", i: "communist", f: 1919, t: 1921, ty: "legal" },
    { c: "rs", n: "Communist Party of Yugoslavia", i: "communist", f: 1921, t: 1945, ty: "illegal" },
    { c: "rs", n: "Communist Party of Yugoslavia", i: "communist", f: 1945, t: 1952, ty: "single" },
    { c: "rs", n: "League of Communists of Yugoslavia", i: "communist", f: 1952, t: 1979, ty: "single" },
  ];

  const at = (c, y) => {
    const k = norm(c);
    return P.filter((p) => p.c === k && y >= p.f && y <= p.t);
  };

  window.FL_PARTIES = {
    all: P,
    at,
    // filas vigentes de ese pais y ano con ese estatus ("legal" | "illegal" | "single")
    byType: (c, y, ty) => at(c, y).filter((p) => p.ty === ty),
    // ideologias presentes en ese pais y ano
    types: (c, y) => [...new Set(at(c, y).map((p) => p.i))],
    countries: () => [...new Set(P.map((p) => p.c))],
  };
})();
