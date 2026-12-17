/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) =>
    /^bondflag-/.test(e) && "function" == typeof c && c() ? `flags/${e.slice(9)}.png` : `invest/${e}.png`;
  Object.assign(CHARGES, { "tax evasion": [1, 5] }),
    (SND.closingBell = new Audio("sounds/a16_sndClosingBell.wav"));
  const t = {
      newsAccuracy: 0.65,
      friendAccuracy: [0.45, 0.62],
      taxRate: 0.111,
      cryptoShown: 30, /* [mod] all 30 real coins */
      crypto: {
        normal: {
          next: [
            ["normal", 0.77],
            ["rally", 0.14],
            ["crash", 0.08],
            ["failed", 0.01],
          ],
          ret: [-0.25, 0.35],
          trend: 40,
        },
        rally: {
          next: [
            ["normal", 0.35],
            ["rally", 0.35],
            ["mania", 0.15],
            ["crash", 0.15],
          ],
          ret: [0.25, 1.5],
          trend: 75,
        },
        mania: {
          next: [
            ["normal", 0.2],
            ["mania", 0.3],
            ["crash", 0.5],
          ],
          ret: [2, 5],
          trend: 95,
        },
        crash: {
          next: [
            ["normal", 0.35],
            ["crash", 0.15],
            ["recovery", 0.48],
            ["failed", 0.02],
          ],
          ret: [-0.95, -0.4],
          trend: 12,
        },
        recovery: {
          next: [
            ["normal", 0.45],
            ["rally", 0.25],
            ["crash", 0.1],
            ["recovery", 0.2],
          ],
          ret: [-0.1, 0.9],
          trend: 55,
        },
        failed: { next: [["failed", 1]], ret: [-1, -1], trend: 0 },
      },
      styles: {
        Conservative: { stocks: 0.1, funds: 0.35, bonds: 0.5, crypto: 0.05 },
        Balanced: { stocks: 0.35, funds: 0.35, bonds: 0.2, crypto: 0.1 },
        Aggressive: { stocks: 0.4, funds: 0.2, bonds: 0.05, crypto: 0.35 },
      },
      candidates: 4,
      feeRange: [0.05, 0.2],
      resignRel: 15,
      advUpside: 0.1,
      advUpCap: 0.25,
    },
    n = [
      ["bonds", FL_I18N.L("INVEST_BONDS"), "bonds", FL_I18N.L("INVEST_MARKET_HEALTH"), FL_I18N.L("INVEST_BOND_MARKET")],
      ["crypto", FL_I18N.L("SPEND_EVENTS_CRYPTO"), "crypto", FL_I18N.L("INVEST_INVEST_IN_CRYPTOCURRENCY"), FL_I18N.L("INVEST_CRYPTOCURRENCIES")],
      ["funds", FL_I18N.L("INVEST_FUNDS"), "funds", FL_I18N.L("INVEST_SHOP_FOR_ATTRACTIVE_FUNDS"), FL_I18N.L("INVEST_FUNDS_2")],
      ["penny", FL_I18N.L("INVEST_PENNY_STOCKS"), "penny-stocks", FL_I18N.L("INVEST_INVEST_IN_LOCAL_COMPANIES"), FL_I18N.L("INVEST_PENNY_STOCKS_2")],
      ["stocks", FL_I18N.L("TIMBER_METALS_STOCKS"), "stocks", FL_I18N.L("INVEST_MARKET_HEALTH"), FL_I18N.L("INVEST_STOCKS")],
    ],
    a = Object.fromEntries(n.map(([e, t]) => [e, t])),
    o = Object.fromEntries(n.map((e) => [e[0], e[4]])),
    s = { stocks: FL_I18N.L("INVEST_STOCK"), penny: FL_I18N.L("SOCIAL_ACCOUNTS_COMPANY"), crypto: FL_I18N.L("INVEST_CRYPTOCURRENCY"), funds: FL_I18N.L("INVEST_FUND") },
    i = {
      stocks: FL_I18N.L("INVEST_MODERATE_MOVES_WITH_THE_MARKET"),
      penny: FL_I18N.L("INVEST_VERY_HIGH_SMALL_LOCAL_COMPANIES"),
      crypto: FL_I18N.L("INVEST_EXTREME_BOOMS_CRASHES_AND_COINS"),
      funds: FL_I18N.L("INVEST_LOWER_SPREAD_ACROSS_MANY_COMPANIES"),
      bonds: FL_I18N.L("INVEST_LOW_TO_HIGH_DEPENDING_ON"),
    },
    r = {
      RNG: ["BTC", FL_I18N.L("BANKING_AND_BITCOIN")],
      TETA: ["ETH", FL_I18N.L("BANKING_AND_ETHEREUM")],
      BALZ: ["SOL", FL_I18N.L("BANKING_AND_SOLANA")],
      HUMP: ["LTC", FL_I18N.L("INVEST_LITECOIN")],
      STFU: [FL_I18N.L("INVEST_DOGE"), FL_I18N.L("BANKING_AND_DOGECOIN")],
      BRUH: ["XRP", "XRP"],
      TOKE: ["ADA", FL_I18N.L("INVEST_CARDANO")],
      ZERO: ["BNB", "BNB"],
      BBD: ["DOT", FL_I18N.L("INVEST_POLKADOT")],
      BTCH: [FL_I18N.L("INVEST_AVAX"), FL_I18N.L("INVEST_AVALANCHE")],
      BUM: ["TRX", FL_I18N.L("INVEST_TRON")],
      BUSN: [FL_I18N.L("INVEST_LINK"), FL_I18N.L("INVEST_CHAINLINK")],
      BUST: ["XLM", FL_I18N.L("INVEST_STELLAR")],
      CAKE: [FL_I18N.L("INVEST_SHIB"), FL_I18N.L("PETS_SHIBA_INU")],
      DANK: [FL_I18N.L("INVEST_PEPE"), FL_I18N.L("INVEST_PEPE_2")],
    },
    c = () => {
      const e = document.querySelector(".phone");
      return !!e && e.classList.contains("flui");
    },
    d = {
      BTC: [
        2009, 8e-4, 0.3, 4.7, 13.5, 750, 320, 430, 960, 14e3, 3700, 7200, 29e3, 46e3, 16500, 42e3, 93e3, 88e3,
      ],
      ETH: [2015, 0.93, 8, 750, 133, 130, 735, 3700, 1200, 2300, 3330, 2970],
      SOL: [2020, 1.5, 170, 10, 101, 189, 125],
      LTC: [2011, 0.1, 0.05, 24, 2.7, 3.5, 4.3, 230, 30, 41, 125, 147, 70, 73, 103, 78],
      DOGE: [2013, 56e-5, 18e-5, 13e-5, 22e-5, 0.0089, 0.0023, 0.002, 0.0047, 0.17, 0.07, 0.09, 0.32, 0.13],
      XRP: [2013, 0.026, 0.024, 0.006, 0.0065, 2.3, 0.35, 0.19, 0.22, 0.83, 0.34, 0.62, 2.08, 1.85],
      ADA: [2017, 0.72, 0.04, 0.033, 0.18, 1.31, 0.25, 0.59, 0.85, 0.35],
      BNB: [2017, 8.7, 6.1, 13.7, 37, 512, 246, 313, 702, 860],
      DOT: [2020, 9.2, 27, 4.4, 8.6, 6.6, 1.8],
      AVAX: [2020, 3.6, 108, 11, 39, 35, 12],
      TRX: [2017, 0.045, 0.019, 0.013, 0.027, 0.076, 0.055, 0.108, 0.25, 0.28],
      LINK: [2017, 0.74, 0.29, 1.78, 11.6, 19.6, 5.6, 15, 20, 12.5],
      XLM: [2014, 0.0027, 0.0018, 0.0023, 0.36, 0.11, 0.045, 0.13, 0.27, 0.072, 0.13, 0.33, 0.21],
      SHIB: [2020, 3e-9, 34e-6, 82e-7, 104e-7, 213e-7, 73e-7],
      PEPE: [2023, 14e-7, 19e-6, 4e-6],
      TON: [2021, 3.3, 2.3, 2.4, 5.5, 1.6],
      SUI: [2023, 0.75, 4.2, 1.45],
      BCH: [2017, 2500, 165, 205, 343, 433, 97, 255, 440, 560],
      HBAR: [2019, 0.0105, 0.036, 0.29, 0.039, 0.077, 0.28, 0.11],
      NEAR: [2020, 1.25, 14, 1.25, 3.6, 5, 1.5],
      APT: [2022, 3.6, 9.5, 8.8, 1.6],
      UNI: [2020, 5.1, 17, 5.2, 6.3, 13.2, 5.8],
      ATOM: [2019, 3.9, 5.7, 31, 9.4, 10.7, 6.4, 2],
      XMR: [2014, 0.45, 0.48, 13.8, 350, 46, 46, 157, 247, 147, 166, 196, 420],
      ETC: [2016, 1.4, 31, 4.6, 4.4, 5.7, 34, 15.6, 20.6, 25.6, 12],
      POL: [2019, 0.015, 0.018, 2.6, 0.77, 0.97, 0.46, 0.11],
      ARB: [2023, 1.35, 0.72, 0.2],
      BONK: [2022, 16e-8, 136e-7, 19e-6, 79e-7],
      WIF: [2023, 0.31, 1.85, 0.35],
      PENGU: [2024, 0.03, 0.012],
    },
    l = (e) => d[((e) => (r[e.id.slice(1)] ? r[e.id.slice(1)][0] : e.tick))(e)] || null,
    u = (e, t) => (t >= e[0] && t - e[0] + 1 < e.length ? e[t - e[0] + 1] : null),
    p = (e) => {
      const t = l(e);
      return t ? t[0] : 2021;
    },
    h = () => state.birthYear + state.age,
    m = (e) => "crypto" === e.type && h() >= p(e),
    f = (e) => (e > 1 ? "mania" : e > 0.25 ? "rally" : e < -0.4 ? "crash" : "normal"),
    y = (e, t) => (Array.isArray(e) ? (e.filter((e) => e[0] <= t).pop() || e[0])[1] : e),
    v = {
      BRKN: ["F", FL_I18N.L("INVEST_FORD_MOTOR"), "ford"],
      FIZZ: ["KO", "Coca-Cola", "cocacola"],
      GLDR: ["DAL", FL_I18N.L("INVEST_DELTA_AIR_LINES"), "delta"],
      HMBR: ["MCD", "McDonald's", "mcdonalds"],
      MEGA: [
        "WMT",
        [
          [0, "Wal-Mart"],
          [2008, FL_I18N.L("INVEST_WALMART")],
        ],
        "walmart",
      ],
      NOVA: ["PFE", FL_I18N.L("INVEST_PFIZER"), "pfizer"],
      PXL: ["IBM", "IBM", "ibm"],
      QNTM: [FL_I18N.L("INVEST_INTC"), FL_I18N.L("INVEST_INTEL"), "intel"],
      SOLR: [
        [
          [0, "XON"],
          [1999, "XOM"],
        ],
        [
          [0, FL_I18N.L("INVEST_EXXON")],
          [1999, "ExxonMobil"],
        ],
        "exxon",
      ],
      TRND: ["NKE", FL_I18N.L("INVEST_NIKE"), "nike"],
      VAPR: ["DIS", FL_I18N.L("INVEST_DISNEY"), "disney"],
      ZOOM: [FL_I18N.L("INVEST_CMCSA"), FL_I18N.L("INVEST_COMCAST"), "comcast"],
    },
    g = {
      delta: [2007],
      walmart: [2008],
      pfizer: [2021],
      intel: [2006, 2020],
      exxon: [1999],
      comcast: [2012],
      apple: [1998],
      microsoft: [2012],
      cisco: [2016],
      google: [2015],
      facebook: [2021],
      zoom: [2022],
      roblox: [2022],
      gamestop: [2012, 2021],
      blackberry: [2013],
      nokia: [2023],
      siriusxm: [2023],
      kodak: [2006, 2016],
      radioshack: [2e3, 2013],
    },
    b = (e) => {
      const t = (g[e] || []).filter((e) => e <= h()).pop();
      return `../freelife/stocks/${e}${t ? `-${t}` : ""}`;
    },
    $ = [
      ...[
        [FL_I18N.L("INVEST_BRKN"), FL_I18N.L("INVEST_BROKENHURST_MOTORS")],
        [FL_I18N.L("INVEST_FIZZ"), FL_I18N.L("INVEST_FIZZCO_BEVERAGES")],
        [FL_I18N.L("INVEST_GLDR"), FL_I18N.L("INVEST_GLIDER_AIRLINES")],
        [FL_I18N.L("INVEST_HMBR"), FL_I18N.L("INVEST_HAMBURGER_PLANET")],
        [FL_I18N.L("INVEST_MEGA"), "MegaMart"],
        [FL_I18N.L("INVEST_NOVA"), FL_I18N.L("INVEST_NOVA_BIOTECH")],
        ["PXL", FL_I18N.L("INVEST_PIXELWORKS_SOFTWARE")],
        [FL_I18N.L("INVEST_QNTM"), FL_I18N.L("INVEST_QUANTUM_CHIPS")],
        [FL_I18N.L("INVEST_SOLR"), FL_I18N.L("INVEST_SOLARIS_ENERGY")],
        [FL_I18N.L("INVEST_TRND"), FL_I18N.L("INVEST_TRENDY_APPAREL")],
        [FL_I18N.L("INVEST_VAPR"), FL_I18N.L("INVEST_VAPORWAVE_MEDIA")],
        [FL_I18N.L("INVEST_ZOOM"), FL_I18N.L("INVEST_ZOOMER_SOCIAL")],
      ].map(([e, t]) => ({
        id: e,
        get name() {
          return y(v[e][1], h()); /* [mod] real company in every mode */
        },
        get tick() {
          return y(v[e][0], h());
        },
        get icon() {
          return b(v[e][2]);
        },
        type: "stocks",
        mkt: "stock",
        beta: 1,
        vol: [0.12, 0.32],
        base: [8, 420],
      })),
      ...[
        [
          1980,
          FL_I18N.L("INVEST_AAPL"),
          [
            [0, FL_I18N.L("INVEST_APPLE_COMPUTER")],
            [2007, FL_I18N.L("EMAIL_POOL_APPLE")],
          ],
          "apple",
        ],
        [1980, "BA", FL_I18N.L("INVEST_BOEING"), "old-boeing"], /* [mod] 30th real stock */
        [1981, "HD", FL_I18N.L("INVEST_THE_HOME_DEPOT"), "homedepot"],
        [1985, FL_I18N.L("INVEST_COST"), FL_I18N.L("INVEST_COSTCO"), "costco"],
        [1986, FL_I18N.L("INVEST_MSFT"), FL_I18N.L("WEB_AND_MICROSOFT"), "microsoft"],
        [1986, FL_I18N.L("INVEST_ORCL"), FL_I18N.L("INVEST_ORACLE"), "oracle"],
        [1990, FL_I18N.L("INVEST_CSCO"), FL_I18N.L("INVEST_CISCO_SYSTEMS"), "cisco"],
        [1997, FL_I18N.L("INVEST_AMZN"), FL_I18N.L("EMAIL_POOL_AMAZON"), "amazon"],
        [1999, FL_I18N.L("INVEST_NVDA"), FL_I18N.L("INVEST_NVIDIA"), "nvidia"],
        [2002, FL_I18N.L("INVEST_NFLX"), FL_I18N.L("EMAIL_POOL_NETFLIX"), "netflix"],
        [
          2004,
          [
            [0, FL_I18N.L("INVEST_GOOG")],
            [2015, FL_I18N.L("INVEST_GOOGL")],
          ],
          [
            [0, FL_I18N.L("EMAIL_POOL_GOOGLE")],
            [2015, FL_I18N.L("INVEST_ALPHABET")],
          ],
          "google",
        ],
        [
          2010,
          FL_I18N.L("INVEST_TSLA"),
          [
            [0, FL_I18N.L("INVEST_TESLA_MOTORS")],
            [2017, FL_I18N.L("CARS_TESLA")],
          ],
          "tesla",
        ],
        [
          2012,
          [
            [0, "FB"],
            [2022, FL_I18N.L("INVEST_META")],
          ],
          [
            [0, FL_I18N.L("EMAIL_POOL_FACEBOOK")],
            [2021, FL_I18N.L("INVEST_META_PLATFORMS")],
          ],
          "facebook",
        ],
        [2018, FL_I18N.L("INVEST_SPOT"), FL_I18N.L("EMAIL_POOL_SPOTIFY"), "spotify"],
        [2019, FL_I18N.L("INVEST_UBER"), FL_I18N.L("EMAIL_POOL_UBER"), "uber"],
        [2019, "ZM", FL_I18N.L("INVEST_ZOOM_VIDEO"), "zoom"],
        [2020, FL_I18N.L("INVEST_ABNB"), FL_I18N.L("INVEST_AIRBNB"), "airbnb"],
        [2021, FL_I18N.L("INVEST_RBLX"), FL_I18N.L("EMAIL_POOL_ROBLOX"), "roblox"],
      ].map(([e, t, n, a]) => ({
        id: "SX" + a,
        ipo: e,
        flOnly: !0,
        real: !0,
        get name() {
          return y(n, h());
        },
        get tick() {
          return y(t, h());
        },
        get icon() {
          return b(a);
        },
        type: "stocks",
        mkt: "stock",
        beta: 1.15,
        vol: [0.15, 0.4],
        base: [10, 420],
      })),
      ...[
        FL_I18N.L("INVEST_BOB_S_BAIT_TACKLE"),
        FL_I18N.L("INVEST_SUNRISE_LAUNDROMAT"),
        FL_I18N.L("INVEST_MAIN_STREET_PIZZA"),
        FL_I18N.L("INVEST_LUCKY_LOTTO_KIOSK"),
        FL_I18N.L("INVEST_GLOW_TAN_SALON"),
        FL_I18N.L("INVEST_CORNER_COMICS"),
        FL_I18N.L("INVEST_TINY_TOTS_DAYCARE"),
        FL_I18N.L("INVEST_HILLTOP_CAR_WASH"),
        FL_I18N.L("INVEST_SWAMP_GAS_ENERGY"),
        FL_I18N.L("INVEST_MOM_POP_HARDWARE"),
      ].map((e, t) => ({
        id: "P" + t,
        name: e,
        icon: "stock-general-pink",
        type: "penny",
        mkt: "stock",
        beta: 0.6,
        vol: [0.55, 0.95],
        base: [0.05, 4.5],
        bust: 0.06,
        moon: 0.05,
      })),
      ...[
        [1980, 2023, "RAD", FL_I18N.L("INVEST_RITE_AID"), "riteaid"],
        [
          1980,
          0,
          [
            [0, "EK"],
            [2013, FL_I18N.L("INVEST_KODK")],
          ],
          FL_I18N.L("INVEST_EASTMAN_KODAK"),
          "kodak",
        ],
        [
          1980,
          2018,
          [
            [0, "S"],
            [2005, FL_I18N.L("INVEST_SHLD")],
          ],
          [
            [0, FL_I18N.L("INVEST_SEARS_ROEBUCK")],
            [2005, FL_I18N.L("INVEST_SEARS_HOLDINGS")],
          ],
          "sears",
        ],
        [
          1980,
          2015,
          [
            [0, "TAN"],
            [2e3, "RSH"],
          ],
          [
            [0, FL_I18N.L("INVEST_TANDY")],
            [2e3, "RadioShack"],
          ],
          "radioshack",
        ],
        [1980, 2020, "PIR", FL_I18N.L("INVEST_PIER_1_IMPORTS"), "pier1"],
        [1980, 2005, "TOY", FL_I18N.L("INVEST_TOYS_R_US"), "toysrus"],
        [1994, 0, "NOK", FL_I18N.L("INVEST_NOKIA"), "nokia"],
        [
          1999,
          0,
          [
            [0, FL_I18N.L("INVEST_RIMM")],
            [2013, "BB"],
          ],
          [
            [0, FL_I18N.L("INVEST_RESEARCH_IN_MOTION")],
            [2013, "BlackBerry"],
          ],
          "blackberry",
        ],
        [1999, 0, FL_I18N.L("INVEST_PLUG"), FL_I18N.L("INVEST_PLUG_POWER"), "plugpower"],
        [1999, 2010, "BBI", FL_I18N.L("EMAIL_POOL_BLOCKBUSTER"), "blockbuster"],
        [2002, 0, "GME", "GameStop", "gamestop"],
        [2008, 0, FL_I18N.L("INVEST_SIRI"), FL_I18N.L("INVEST_SIRIUS_XM"), "siriusxm"],
        [2013, 0, "AMC", FL_I18N.L("INVEST_AMC_ENTERTAINMENT"), "amc"],
        [2017, 2023, FL_I18N.L("INVEST_APRN"), FL_I18N.L("INVEST_BLUE_APRON"), "blueapron"],
        [2020, 2025, FL_I18N.L("INVEST_NKLA"), FL_I18N.L("INVEST_NIKOLA"), "nikola"],
        /* [mod] 15 more real penny stocks (30 total): fallen giants and famous busts. old-* art comes from the old-era set. */
        [1980, 2001, "PRD", FL_I18N.L("INVEST_POLAROID"), "old-polaroid"],
        [1980, 2003, "BS", FL_I18N.L("INVEST_BETHLEHEM_STEEL"), "old-bethlehem"],
        [1980, 2001, "LTV", FL_I18N.L("INVEST_LTV_CORP"), "old-ltv"],
        [1980, 1999, "ZE", FL_I18N.L("INVEST_ZENITH_ELECTRONICS"), "old-zenith"],
        [1995, 1999, FL_I18N.L("INVEST_NSCP"), FL_I18N.L("EMAIL_POOL_NETSCAPE"), "old-netscape"],
        [1980, 0, "XRX", FL_I18N.L("INVEST_XEROX"), "old-xerox"],
        [1980, 2020, "AVP", FL_I18N.L("INVEST_AVON_PRODUCTS"), "old-avon"],
        [1985, 2001, "ENE", FL_I18N.L("INVEST_ENRON"), "stock-general-pink"],
        [1989, 2002, FL_I18N.L("INVEST_WCOM"), "WorldCom", "stock-general-pink"],
        [1994, 2008, "LEH", FL_I18N.L("INVEST_LEHMAN_BROTHERS"), "stock-general-pink"],
        [1980, 2009, "CC", FL_I18N.L("INVEST_CIRCUIT_CITY"), "stock-general-pink"],
        [1995, 2011, "BGP", FL_I18N.L("INVEST_BORDERS_GROUP"), "stock-general-pink"],
        [1999, 2000, FL_I18N.L("INVEST_IPET"), "Pets.com", "stock-general-pink"],
        [1999, 2001, FL_I18N.L("INVEST_WBVN"), FL_I18N.L("INVEST_WEBVAN"), "stock-general-pink"],
        [1992, 2023, FL_I18N.L("INVEST_BBBY"), FL_I18N.L("INVEST_BED_BATH_BEYOND"), "stock-general-pink"],
      ].map(([e, t, n, a, o]) => ({
        id: "PX" + o,
        ipo: e,
        end: t,
        flOnly: !0,
        real: !0,
        get name() {
          return y(a, h());
        },
        get tick() {
          return y(n, h());
        },
        get icon() {
          return /^stock-general/.test(o) ? o : b(o);
        },
        type: "penny",
        mkt: "stock",
        beta: 0.6,
        vol: [0.55, 0.95],
        base: [0.05, 4.5],
        bust: 0.04,
        moon: 0.06,
      })),
      /* [mod] real coins only: the made-up parody coins are gone. The ids (CRNG, CTETA...) stay so old saves and
         the username market keep working. */
      ...["RNG", FL_I18N.L("INVEST_TETA"), FL_I18N.L("INVEST_BALZ"), FL_I18N.L("INVEST_HUMP"), FL_I18N.L("INVEST_STFU"), FL_I18N.L("INVEST_BRUH"), FL_I18N.L("INVEST_TOKE"), FL_I18N.L("INVEST_ZERO"), "BBD", FL_I18N.L("INVEST_BTCH"), "BUM", FL_I18N.L("INVEST_BUSN"), FL_I18N.L("INVEST_BUST"), FL_I18N.L("INVEST_CAKE"), FL_I18N.L("INVEST_DANK")].map((e) => ({
        id: "C" + e,
        name: r[e][1],
        tick: r[e][0],
        icon: `../freelife/crypto/${r[e][0].toLowerCase()}`,
        type: "crypto",
        mkt: null,
        beta: 0,
        vol: [0.6, 1.2],
        base: [5e-4, 900],
      })),
      ...[
        ["TON", FL_I18N.L("INVEST_TONCOIN")],
        ["SUI", FL_I18N.L("INVEST_SUI")],
        ["BCH", FL_I18N.L("INVEST_BITCOIN_CASH")],
        [FL_I18N.L("INVEST_HBAR"), FL_I18N.L("INVEST_HEDERA")],
        [FL_I18N.L("INVEST_NEAR"), FL_I18N.L("INVEST_NEAR_PROTOCOL")],
        ["APT", FL_I18N.L("INVEST_APTOS")],
        ["UNI", FL_I18N.L("INVEST_UNISWAP")],
        [FL_I18N.L("INVEST_ATOM"), FL_I18N.L("INVEST_COSMOS")],
        ["XMR", FL_I18N.L("INVEST_MONERO")],
        ["ETC", FL_I18N.L("INVEST_ETHEREUM_CLASSIC")],
        ["POL", FL_I18N.L("INVEST_POLYGON")],
        ["ARB", FL_I18N.L("INVEST_ARBITRUM")],
        [FL_I18N.L("INVEST_BONK"), FL_I18N.L("INVEST_BONK_2")],
        ["WIF", "dogwifhat"],
        [FL_I18N.L("INVEST_PENGU"), FL_I18N.L("INVEST_PUDGY_PENGUINS"), "pngu"],
      ].map(([e, t, i]) => ({
        id: "CX" + e,
        name: t,
        tick: e,
        icon: `../freelife/crypto/${i || e.toLowerCase()}`,
        type: "crypto",
        mkt: null,
        beta: 0,
        vol: [0.6, 1.2],
        base: [5e-4, 900],
      })),
      /* [mod] 30 real funds. The first 14 keep their old ids (saves). ipo = inception year; real = shown in every mode. */
      ...[
        ["index", FL_I18N.L("INVEST_VANGUARD_500_INDEX_VFIAX"), "stock", 0.9, 1976, "index"],
        ["total-stock", FL_I18N.L("INVEST_VANGUARD_TOTAL_STOCK_MARKET_VTSAX"), "stock", 1, 1992, "total-stock"],
        ["total-international", FL_I18N.L("INVEST_VANGUARD_TOTAL_INTERNATIONAL_VTIAX"), "stock", 0.8, 1996, "total-international"],
        ["emerging-market", FL_I18N.L("INVEST_VANGUARD_EMERGING_MARKETS_VEMAX"), "stock", 1.3, 1994, "emerging-market"],
        ["managed", FL_I18N.L("INVEST_FIDELITY_CONTRAFUND_FCNTX"), "stock", 1.1, 1967, "managed"],
        ["total-bond", FL_I18N.L("INVEST_VANGUARD_TOTAL_BOND_MARKET_VBTLX"), "bond", 1, 1986, "total-bond"],
        ["sector-technology", FL_I18N.L("INVEST_TECHNOLOGY_SELECT_SECTOR_SPDR_XLK"), "stock", 1.4, 1998, "sector-technology"],
        ["sector-healthcare", FL_I18N.L("INVEST_HEALTH_CARE_SELECT_SECTOR_SPDR"), "stock", 0.8, 1998, "sector-healthcare"],
        ["sector-energy", FL_I18N.L("INVEST_ENERGY_SELECT_SECTOR_SPDR_XLE"), "stock", 1.2, 1998, "sector-energy"],
        ["sector-financials", FL_I18N.L("INVEST_FINANCIAL_SELECT_SECTOR_SPDR_XLF"), "stock", 1.1, 1998, "sector-financials"],
        ["sector-consumer", FL_I18N.L("INVEST_CONSUMER_STAPLES_SELECT_SECTOR_SPDR"), "stock", 0.9, 1998, "sector-consumer"],
        ["sector-industrials", FL_I18N.L("INVEST_INDUSTRIAL_SELECT_SECTOR_SPDR_XLI"), "stock", 1, 1998, "sector-industrials"],
        ["sector-materials", FL_I18N.L("INVEST_MATERIALS_SELECT_SECTOR_SPDR_XLB"), "stock", 1.1, 1998, "sector-materials"],
        ["sector-communication", FL_I18N.L("INVEST_COMMUNICATION_SERVICES_SELECT_SECTOR_SPDR"), "stock", 1, 2018, "sector-communication"],
        ["spy", FL_I18N.L("INVEST_SPDR_S_P_500_ETF"), "stock", 1, 1993, "index"],
        ["qqq", FL_I18N.L("INVEST_INVESCO_QQQ_QQQ"), "stock", 1.3, 1999, "sector-technology"],
        ["vti", FL_I18N.L("INVEST_VANGUARD_TOTAL_STOCK_MARKET_ETF"), "stock", 1, 2001, "total-stock"],
        ["voo", FL_I18N.L("INVEST_VANGUARD_S_P_500_ETF"), "stock", 1, 2010, "index"],
        ["iwm", FL_I18N.L("INVEST_ISHARES_RUSSELL_2000_ETF_IWM"), "stock", 1.2, 2000, "general"],
        ["dia", FL_I18N.L("INVEST_SPDR_DOW_JONES_INDUSTRIAL_AVERAGE"), "stock", 0.9, 1998, "index"],
        ["vug", FL_I18N.L("INVEST_VANGUARD_GROWTH_ETF_VUG"), "stock", 1.2, 2004, "managed"],
        ["schd", FL_I18N.L("INVEST_SCHWAB_U_S_DIVIDEND_EQUITY"), "stock", 0.8, 2011, "general"],
        ["vnq", FL_I18N.L("INVEST_VANGUARD_REAL_ESTATE_ETF_VNQ"), "stock", 1.1, 2004, "sector-financials"],
        ["arkk", FL_I18N.L("INVEST_ARK_INNOVATION_ETF_ARKK"), "stock", 1.8, 2014, "sector-technology"],
        ["gld", FL_I18N.L("INVEST_SPDR_GOLD_SHARES_GLD"), "stock", 0.4, 2004, "sector-materials"],
        ["tlt", FL_I18N.L("INVEST_ISHARES_20_YEAR_TREASURY_BOND"), "bond", 1, 2002, "total-bond"],
        ["agg", FL_I18N.L("INVEST_ISHARES_CORE_U_S_AGGREGATE"), "bond", 1, 2003, "total-bond"],
        ["eem", FL_I18N.L("INVEST_ISHARES_MSCI_EMERGING_MARKETS_ETF"), "stock", 1.3, 2003, "emerging-market"],
        ["efa", FL_I18N.L("INVEST_ISHARES_MSCI_EAFE_ETF_EFA"), "stock", 0.9, 2001, "total-international"],
        ["jepi", FL_I18N.L("INVEST_JPMORGAN_EQUITY_PREMIUM_INCOME_ETF"), "stock", 0.6, 2020, "general"],
      ].map(([e, t, n, a, o, i]) => ({
        id: "F" + e,
        name: t,
        icon: "fund-" + i,
        type: "funds",
        mkt: n,
        beta: a,
        ipo: o,
        real: !0,
        vol: "bond" === n ? [0.02, 0.04] : [0.06, 0.2],
        base: [20, 320],
      })),
    ],
    k = Object.fromEntries($.map((e) => [e.id, e])),
    w = [
      ["us", "US"],
      ["de", FL_I18N.L("INVEST_GERMAN")],
      ["fr", FL_I18N.L("INVEST_FRENCH")],
      ["gb", FL_I18N.L("INVEST_BRITISH")],
      ["jp", FL_I18N.L("INVEST_JAPANESE")],
      ["cn", FL_I18N.L("INVEST_CHINESE")],
      ["ca", FL_I18N.L("INVEST_CANADIAN")],
      ["au", FL_I18N.L("INVEST_AUSTRALIAN")],
      ["it", FL_I18N.L("INVEST_ITALIAN")],
      ["es", FL_I18N.L("INVEST_SPANISH")],
      ["ch", FL_I18N.L("INVEST_SWISS")],
      ["se", FL_I18N.L("SALON_SURGERY_SWEDISH")],
      ["no", FL_I18N.L("INVEST_NORWEGIAN")],
      ["dk", FL_I18N.L("INVEST_DANISH")],
      ["nl", FL_I18N.L("MARKET_HORSES_DUTCH")],
      ["be", FL_I18N.L("INVEST_BELGIAN")],
      ["at", FL_I18N.L("INVEST_AUSTRIAN")],
      ["ie", FL_I18N.L("INVEST_IRISH")],
      ["pt", FL_I18N.L("INVEST_PORTUGUESE")],
      ["gr", FL_I18N.L("INVEST_GREEK")],
      ["mc", FL_I18N.L("INVEST_MONACAN")],
      ["sk", FL_I18N.L("INVEST_SLOVAK")],
      ["pl", FL_I18N.L("INVEST_POLISH")],
      ["br", FL_I18N.L("INVEST_BRAZILIAN")],
      ["mx", FL_I18N.L("INVEST_MEXICAN")],
      ["ar", FL_I18N.L("INVEST_ARGENTINE")],
      ["in", FL_I18N.L("INVEST_INDIAN")],
      ["kr", FL_I18N.L("INVEST_SOUTH_KOREAN")],
      ["sg", FL_I18N.L("INVEST_SINGAPOREAN")],
      ["nz", FL_I18N.L("INVEST_NEW_ZEALAND")],
      ["za", FL_I18N.L("INVEST_SOUTH_AFRICAN")],
      ["tr", FL_I18N.L("INVEST_TURKISH")],
      ["ru", FL_I18N.L("INVEST_RUSSIAN")],
      ["eg", FL_I18N.L("INVEST_EGYPTIAN")],
      ["ng", FL_I18N.L("INVEST_NIGERIAN")],
      ["fi", FL_I18N.L("INVEST_FINNISH")],
      ["cz", FL_I18N.L("INVEST_CZECH")],
      ["hu", FL_I18N.L("INVEST_HUNGARIAN")],
      ["il", FL_I18N.L("INVEST_ISRAELI")],
      ["ae", FL_I18N.L("INVEST_EMIRATI")],
      ["sa", FL_I18N.L("INVEST_SAUDI")],
    ],
    M = [
      FL_I18N.L("INVEST_HOLISTICS"),
      FL_I18N.L("INVEST_MANDYWRITER"),
      FL_I18N.L("JOBS_AND_PHILADELPHIA"),
      FL_I18N.L("INVEST_PROGRESSIVE"),
      FL_I18N.L("INVEST_SPUNKY"),
      FL_I18N.L("INVEST_STALLION"),
      FL_I18N.L("FAMILY_TREE_QUANTUM"),
      FL_I18N.L("JOBS_AND_GOLDEN"),
      FL_I18N.L("INVEST_BLUEBIRD"),
      FL_I18N.L("MARKET_HORSES_IRON"),
      FL_I18N.L("FAMILY_TREE_VELVET"),
      FL_I18N.L("INVEST_ROCKET"),
      FL_I18N.L("AVATAR_AND_SILVERLINE"),
      FL_I18N.L("JOBS_AND_HAPPY"),
      FL_I18N.L("FAMILY_TREE_NORTHERN"),
      FL_I18N.L("FAMILY_TREE_CRIMSON"),
      FL_I18N.L("KID_EVENTS_LUCKY"),
      FL_I18N.L("ACCOUNT_MARKET_ATLAS"),
      FL_I18N.L("INVEST_PIONEER"),
      FL_I18N.L("FAMILY_TREE_BRIGHT"),
      FL_I18N.L("MARKET_HORSES_THUNDER"),
      FL_I18N.L("JOBS_AND_MAPLE"),
    ],
    x = [
      FL_I18N.L("INVEST_INC"),
      FL_I18N.L("INVEST_EDITORIAL_GROUP"),
      FL_I18N.L("INVEST_BLOODWORKS"),
      FL_I18N.L("INVEST_DONUTS"),
      FL_I18N.L("INVEST_DATA"),
      FL_I18N.L("WEB_AND_INTERNATIONAL"),
      FL_I18N.L("HOUSING_CARS_LOGISTICS"),
      FL_I18N.L("INVEST_PHARMACEUTICALS"),
      FL_I18N.L("HOUSING_CARS_MOTORS"),
      FL_I18N.L("INVEST_FOODS"),
      FL_I18N.L("AVATAR_AND_HOLDINGS"),
      FL_I18N.L("MINING_AND_MINING_2"),
      FL_I18N.L("HOUSING_CARS_AIRLINES"),
      FL_I18N.L("INVEST_TEXTILES"),
      FL_I18N.L("INVEST_ROBOTICS"),
      FL_I18N.L("RELATIONSHIPS_AND_MEDIA"),
      FL_I18N.L("RELATIONSHIPS_AND_ENERGY"),
      FL_I18N.L("INVEST_BREWING"),
      FL_I18N.L("INVEST_HOTELS"),
      FL_I18N.L("INVEST_TOYS"),
    ],
    S = [
      FL_I18N.L("INVEST_CHICAGO"),
      FL_I18N.L("MARKET_HORSES_NEW_YORK"),
      FL_I18N.L("FAMILY_TREE_LOS_ANGELES"),
      FL_I18N.L("INVEST_HOUSTON"),
      FL_I18N.L("INVEST_PHOENIX"),
      FL_I18N.L("JOBS_AND_PHILADELPHIA"),
      FL_I18N.L("INVEST_SAN_ANTONIO"),
      FL_I18N.L("INVEST_DALLAS"),
      FL_I18N.L("INVEST_AUSTIN"),
      FL_I18N.L("INVEST_SEATTLE"),
      FL_I18N.L("INVEST_DENVER"),
      FL_I18N.L("JOBS_AND_BOSTON"),
      FL_I18N.L("INVEST_MIAMI"),
    ],
    C = (e, ...t) => {
      return (
        (n = ((e) => {
          let t = 2166136261;
          for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
          return t >>> 0;
        })([e.seed, ...t].join("|"))),
        () => {
          n = (n + 1831565813) | 0;
          let e = Math.imul(n ^ (n >>> 15), 1 | n);
          return (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296;
        }
      );
      var n;
    },
    A = (e, [t, n]) => t + (n - t) * e(),
    T = (e) => {
      let t = 0,
        n = 0;
      for (; !t; ) t = e();
      for (; !n; ) n = e();
      return Math.sqrt(-2 * Math.log(t)) * Math.cos(2 * Math.PI * n);
    },
    L = (e, t) => t[Math.floor(e() * t.length)],
    I = (e, t) => {
      const n = [...t];
      for (let t = n.length - 1; t > 0; t--) {
        const a = Math.floor(e() * (t + 1));
        [n[t], n[a]] = [n[a], n[t]];
      }
      return n;
    },
    B = (e, t, n) => t + Math.floor(e() * (n - t + 1)),
    E = (e, t) => {
      let n = e();
      for (const [e, a] of t) if ((n -= a) < 0) return e;
      return t[t.length - 1][0];
    },
    P = () => PRICE_LVL[state.country] || 1,
    j = [
      0.5, 26.9, -8.7, 22.8, 16.5, 12.5, -10.1, 24, 11.1, -8.5, 4, 14.3, 19, -14.7, -26.5, 37.2, 23.8, -7.2,
      6.6, 18.4, 32.4, -4.9, 21.4, 22.5, 6.3, 32.2, 18.5, 5.2, 16.8, 31.5, -3.1, 30.5, 7.6, 10.1, 1.3, 37.6,
      23, 33.4, 28.6, 21, -9.1, -11.9, -22.1, 28.7, 10.9, 4.9, 15.8, 5.5, -37, 26.5, 15.1, 2.1, 16, 32.4,
      13.7, 1.4, 12, 21.8, -4.4, 31.5, 18.4, 28.7, -18.1, 26.3, 25, 17.9,
    ],
    R = [
      -3, 8.2, 32.8, 3.2, 13.7, 25.7, 24.3, -5, 8.2, 17.7, 6.2, 15, 9.4, 14.2, -8, 23.5, 1.4, 9.9, 14.9, -8.3,
      16.7, 5.6, 15.1, 0.4, 4.5, 2.9, 2, 10.2, 20.1, -11.1, 8.5, 16, 3, -9.1, 10.7, 1.3, 0.7, 2.8, 0, 9.6,
      11.3, -4.4, -17.8, 3.9, -1.6, 7,
    ],
    F = (e, t) => {
      if (!c()) return null;
      const [n, a] = "stock" === e ? [j, 1960] : [R, 1980],
        o = n[t - a];
      return null == o ? null : o / 100;
    },
    O = (e, t) => clamp(Math.round(50 + t * ("stock" === e ? 140 : 220)));
  function H(e, t) {
    const n = h(),
      a = F("stock", n),
      o = F("bond", n),
      s = (n, a) =>
        t
          ? rint(35, 85)
          : clamp(
              Math.round(
                0.4 * a +
                  0.6 *
                    O(
                      n,
                      ((t) => {
                        const n = $.filter(
                          (n) => n.mkt === t && !n.flOnly && !(n.real && h() < n.ipo) && e.sec[n.id] && !e.sec[n.id].dead,
                        );
                        return n.length
                          ? n.reduce((t, n) => t + Math.max(-0.9, Math.min(2, e.sec[n.id].last || 0)), 0) /
                              n.length
                          : 0;
                      })(n) - ("stock" === n ? 0.06 : 0.03),
                    ) +
                  rint(-6, 6),
              ),
            );
    (e.stockHealth = null != a ? O("stock", a) : s("stock", e.stockHealth ?? 50)),
      (e.bondHealth = null != o ? O("bond", o) : s("bond", e.bondHealth ?? 50)),
      (e.realYr = n);
  }
  const Y = () => {
      let e = 0,
        t = 0;
      for (; !e; ) e = Math.random();
      for (; !t; ) t = Math.random();
      return Math.sqrt(-2 * Math.log(e)) * Math.cos(2 * Math.PI * t);
    },
    D = () => localPrice(1e3),
    N = (e = z()) => D() * (1 + (e.bondHealth - 50) / 1e3),
    z = () => {
      if (
        (state.inv &&
          !state.inv.coins &&
          ((state.money += Math.round(state.inv.hold.reduce((e, t) => e + t.cost, 0))), (state.inv = null)),
        state.inv)
      ) {
        const e = (function (e) {
          if (2 === e.v) return e;
          (e.v = 2),
            (e.seed ??= Math.floor(Math.random() * 2 ** 31)),
            (e.mYear ??= 0),
            (e.procAge ??= state.age),
            (e.realized ??= 0),
            (e.flow ??= 0),
            (e.reports ??= []),
            $.forEach((t) => {
              const n = e.sec[t.id];
              n &&
                "crypto" === t.type &&
                ((n.state ??= n.trend >= 70 ? "rally" : n.trend <= 15 ? "crash" : "normal"),
                (n.tj ??= 0),
                delete n.plan,
                (n.nstate ??=
                  n.next >= 2 ? "mania" : n.next >= 0.25 ? "rally" : n.next <= -0.4 ? "crash" : "normal"));
            }),
            e.hold.forEach((t) => {
              t.uid ??= ++e.uid;
            }),
            (e.open = e.hold.reduce((t, n) => t + Q(n, e), 0)),
            (e.news && e.news.items) || Xe(e);
          return e;
        })(state.inv);
        return (
          $.forEach((t) => {
            e.sec[t.id] || W(e, t);
          }),
          e.hold.some((h) => !h.bond && !k[h.id]) &&
            ((state.money += Math.round(e.hold.filter((h) => !h.bond && !k[h.id]).reduce((n, h) => n + Q(h, e), 0))),
            (e.hold = e.hold.filter((h) => h.bond || k[h.id]))), /* [mod] removed coins */
          (e.coins = (e.coins || []).filter((i) => k[i])),
          e.procAge === state.age && q(e),
          e
        );
      }
      const e = (state.inv = {
        v: 2,
        seed: Math.floor(Math.random() * 2 ** 31),
        mYear: 0,
        procAge: state.age,
        stockHealth: rint(35, 85),
        bondHealth: rint(35, 85),
        sec: {},
        hold: [],
        used: {},
        asked: {},
        uid: 0,
        realized: 0,
        open: 0,
        flow: 0,
        reports: [],
      });
      return H(e, !0), $.forEach((t) => W(e, t)), K(e), q(e), e;
    };
  function q(e) {
    /* [mod] real crypto price history in every mode (it used to be Free Life UI only) */
    const t = h(),
      n = P();
    $.forEach((a) => {
      if ("crypto" !== a.type) return;
      const o = e.sec[a.id],
        s = l(a);
      if (!s)
        return void (
          t >= 2021 &&
          null == o.flYr &&
          ((o.flYr = t), (o.dead = !1), (o.hist = V(0.4 * o.price, o.price, o.vol)))
        );
      if (o.flYr === t) return;
      const i = s.length - 2 + s[0],
        r = u(s, Math.min(t, i));
      if (t > i && null != o.flYr && o.flYr >= i)
        return (
          (o.flYr = t),
          void (
            (o.dead || "failed" === o.nstate) &&
            ((o.dead = !1),
            (o.price ||= r * n * 0.2),
            (o.anchor = o.price),
            (o.walk = 0),
            (o.nstate = "crash"),
            (o.next = -0.5))
          )
        );
      if (((o.flYr = t), (o.dead = !1), t < s[0])) return;
      const c = u(s, Math.min(t, i) - 1);
      (o.price = r * n),
        (o.anchor = o.price),
        (o.walk = 0),
        (o.last = c ? r / c - 1 : 0),
        (o.state = f(o.last)),
        (o.tj = 0);
      const d = u(s, t + 1);
      null != d
        ? ((o.next = d / r - 1), (o.nstate = f(o.next)))
        : ("failed" === o.nstate || o.next <= -1) && ((o.nstate = "crash"), (o.next = -0.5));
      const p = Math.max(s[0], Math.min(state.birthYear, Math.min(t, i) - 1));
      let h = [u(s, p) * n];
      for (let e = p; e < Math.min(t, i); e++)
        h = [...h, ...V(u(s, e) * n, u(s, e + 1) * n, Math.max(0.3, o.vol))];
      h.length < 2 && (h = [0.5 * o.price, ...V(0.5 * o.price, o.price, o.vol)]), (o.hist = h);
    });
  }
  function W(e, t) {
    const n = C(e, "init", t.id),
      a = "crypto" === t.type ? Math.exp(A(n, [Math.log(t.base[0]), Math.log(t.base[1])])) : A(n, t.base),
      o = (e.sec[t.id] = { price: a * P(), vol: A(n, t.vol), last: 0, next: 0 });
    (o.anchor = o.price),
      "crypto" === t.type &&
        ((o.state = E(n, [
          ["normal", 0.7],
          ["rally", 0.15],
          ["recovery", 0.15],
        ])),
        (o.tj = B(n, -8, 8))),
      (o.last = U(t, e, e.mYear)),
      (o.next = U(t, e, e.mYear + 1)),
      (o.hist = (function (e) {
        const t = e.price / (1 + e.last),
          n = [t],
          a = e.vol / Math.sqrt(12);
        for (let e = 0; e < 47; e++) n.unshift(n[0] / Math.exp(a * Y()));
        return [...n, ...V(t, e.price, e.vol)];
      })(o));
  }
  /* [mod] coins that are too big to simply vanish: after the real history ends they crash and recover, never fail */
  const BIGCAP = new Set(["BTC", "ETH", "BNB", "XRP", "SOL", "ADA", FL_I18N.L("INVEST_DOGE"), "LTC", "TRX", FL_I18N.L("INVEST_LINK"), "XLM", "BCH", "DOT", FL_I18N.L("INVEST_AVAX"), "TON", "XMR", "ETC", "UNI", FL_I18N.L("INVEST_ATOM"), FL_I18N.L("INVEST_HBAR"), FL_I18N.L("INVEST_NEAR"), FL_I18N.L("INVEST_SHIB")]);
  /* [mod] after the real history ends the big coins keep swinging up and down, but inside a believable band around their
     real all-time high: manias fade near 15x the peak and crashes soften near 2% of it. */
  const coinLimits = (sec) => {
    const L = l(sec);
    if (!L) return null;
    const peak = Math.max(...L.slice(1));
    return { hi: peak * 15, lo: peak * 0.02 };
  };
  const softLimits = (x, p, m) => {
    if (!m || !(p > 0)) return x;
    if (x > 0 && p > m.hi * 0.1) return x * Math.max(0.05, 1 - (p / m.hi - 0.1) / 0.9);
    if (x < 0 && p < m.lo * 5) return x * Math.max(0.15, p / (m.lo * 5));
    return x;
  };
  function U(e, n, a) {
    const o = n.sec[e.id],
      bigCap = BIGCAP.has(e.tick),
      lim = bigCap ? coinLimits(e) : null,
      s = C(n, a, e.id, "ret");
    if ("crypto" === e.type) {
      const e = o.dead ? "failed" : 0 === a ? o.state : o.nstate || o.state,
        n0 = E(s, t.crypto[e].next),
        n = "failed" === n0 && bigCap ? "crash" : n0;
      return (
        a > 0 ? (o.nstate = n) : (o.state = n),
        "failed" === n ? -1 : softLimits(((e, [t, n]) => t + ((n - t) * (e() + e() + e())) / 3)(s, t.crypto[n].ret), o.price / P(), lim)
      );
    }
    const i = "stock" === e.mkt ? n.stockHealth : "bond" === e.mkt ? n.bondHealth : 50,
      r = e.mkt && a === n.mYear + 1 ? F(e.mkt, h()) : null,
      c =
        null != r
          ? r * ("bond" === e.mkt ? 1 : e.beta)
          : ((i - 50) / ("bond" === e.mkt ? 600 : 220)) * e.beta + ("bond" === e.mkt ? 0.03 : 0.06);
    return e.bust && s() < e.bust
      ? -A(s, [0.82, 0.97])
      : e.moon && s() < e.moon
        ? A(s, [1.5, 9])
        : Math.max(-0.95, c + o.vol * T(s));
  }
  const G = (e) => (e.dead ? 0 : clamp(t.crypto[e.state || "normal"].trend + (e.tj || 0)));
  function V(e, t, n) {
    if (!t) return Array.from({ length: 12 }, (t, n) => (n < 11 ? e * (1 - (n + 1) / 12) : 0));
    const a = (n / Math.sqrt(12)) * 0.6,
      o = Math.log(t / e),
      s = [0];
    for (let e = 1; e <= 12; e++) s.push(s[e - 1] + a * Y());
    return s.slice(1).map((t, n) => e * Math.exp((o * (n + 1)) / 12 + t - ((n + 1) / 12) * s[12]));
  }
  function K(e) {
    const n = C(e, e.mYear, "listings"),
      a = () => "B" + ++e.uid,
      o = [],
      s = w.find((e) => e[0] === state.country),
      i = (e) =>
        I(n, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30])
          .slice(0, e)
          .sort((e, t) => t - e),
      r = I(
        n,
        w.filter((e) => e !== s),
      ).slice(0, s ? 3 : 4);
    s && r.push(s),
      r.forEach(([e, t]) => {
        const s = A(n, [0.02, 0.09]);
        i(B(n, 1, 5)).forEach((n) =>
          o.push({
            id: a(),
            kind: "gov",
            name: FL_I18N.L("INVEST_GOVERNMENT_BOND", { T: t }),
            term: n,
            cpn: s + 0.0015 * n,
            icon: `bondflag-${e}`,
            def: 0.15 * Math.max(0, s - 0.06),
          }),
        );
      });
    const c =
      window.CITIES && CITIES[state.country] && CITIES[state.country].length >= 2 ? CITIES[state.country] : S;
    I(n, c)
      .slice(0, 2)
      .forEach((e) => {
        const t = A(n, [0.025, 0.05]);
        i(B(n, 2, 3)).forEach((n) =>
          o.push({
            id: a(),
            kind: "local",
            name: FL_I18N.L("INVEST_MUNICIPAL_BOND", { E: e }),
            term: n,
            cpn: t + 0.002 * n,
            icon: "bond-local",
            def: 0.003 + 0.1 * Math.max(0, t - 0.04),
          }),
        );
      });
    const d = new Set();
    for (; d.size < 6; ) d.add(`${L(n, M)} ${L(n, x)}`);
    [...d].forEach((e) => {
      const t = L(n, [3, 4, 5, 7, 10, 20]),
        s = A(n, [0.07, 0.34]);
      o.push({
        id: a(),
        kind: "corp",
        name: FL_I18N.L("INVEST_BOND", { E: e }),
        term: t,
        cpn: s,
        icon: "bond-corporate",
        def: 0.35 * s,
      });
    });
    const l = { gov: 0, local: 1, corp: 2 };
    (e.bonds = o.sort((e, t) => l[e.kind] - l[t.kind] || e.name.localeCompare(t.name) || t.term - e.term)),
      (e.coins = I(
        n,
        $.filter((t) => "crypto" === t.type && !t.flOnly && !e.sec[t.id].dead),
      )
        .slice(0, t.cryptoShown)
        .map((e) => e.id)),
      (e.order = Object.fromEntries(
        ["stocks", "penny", "funds"].map((e) => [
          e,
          I(
            n,
            $.filter((t) => t.type === e),
          ).map((e) => e.id),
        ]),
      )),
      Xe(e);
  }
  const X = (e) => e.bond || k[e.id],
    Z = (e) => (e.bond ? "bonds" : k[e.id].type),
    _ = (e, t = !1) => z().hold.filter((n) => n.id === e && !!n.adv === t),
    Q = (e, t = z()) => (e.bond ? e.units * N(t) : e.units * t.sec[e.id].price),
    J = (e) => {
      const t = z(),
        n = $.filter((e) => m(e) && !t.sec[e.id].dead); /* [mod] real coins by year in every mode */
      if ("bonds" === e) return c() ? t.bonds.filter((e) => "gov" === e.kind) : t.bonds;
      if ("crypto" === e) return n.sort((e, n) => G(t.sec[n.id]) - G(t.sec[e.id]));
      const a = t.order[e].map((e) => k[e]).filter(Boolean);
      return (
        a.push(...$.filter((n) => n.type === e && !t.order[e].includes(n.id))),
        c() &&
          a.forEach((e) => {
            e.end && h() > e.end && !t.sec[e.id].dead && (t.sec[e.id].dead = !0);
          }),
        a.filter(ee)
      );
    },
    ee = (e) =>
      e.real
        ? h() >= e.ipo && (!e.end || h() <= e.end) && !z().sec[e.id].dead
        : c()
        ? e.flOnly
          ? h() >= e.ipo && (!e.end || h() <= e.end) && !z().sec[e.id].dead
          : "penny" !== e.type
        : !e.flOnly,
    te = () => z().adv,
    ne = () => (te() && te().cash) || 0,
    ae = (e) => re() - (e.open || 0) - (e.flow || 0),
    oe = (e) => e.realized + e.hold.reduce((e, t) => e + Q(t) - t.cost, 0),
    se = (e) => !e.bond && "crypto" === (k[e.id] || {}).type,
    ie = (e) => (e.cryptoReal || 0) + e.hold.filter(se).reduce((e, t) => e + Q(t) - t.cost, 0),
    re = () => z().hold.reduce((e, t) => e + Q(t), 0) + ne(),
    ce = () =>
      z()
        .hold.filter((e) => e.adv)
        .reduce((e, t) => e + Q(t), 0) + ne(),
    de = (e) =>
      cur() +
      (e >= 1
        ? e.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : e >= 0.01
          ? e.toFixed(3)
          : e > 0
            ? e.toFixed(5)
            : "0.00"),
    le = (e, t = !0) => `${t && e >= 0 ? "+" : ""}${(100 * e).toFixed(1)}%`,
    ue = (e) => `<span style="color:${e >= 0 ? "#1f9d3a" : "#d0342c"};font-weight:700">${le(e)}</span>`,
    pe = (e) => {
      const t = Math.round(e) || 0;
      return `<span style="color:${t >= 0 ? "#1f9d3a" : "#d0342c"};font-weight:700">${t >= 0 ? "+" : "-"}${usd(Math.abs(t))}</span>`;
    },
    he = (e) => +(100 * e).toFixed(1) + "%",
    me = (e) =>
      e.kind ? `${e.name} <em>(${e.term}-Yr)</em>` : e.tick ? `${e.name} <em>(${e.tick})</em>` : e.name,
    fe = (e) => (e >= 30 ? "#2ea043" : "#f57c00"),
    ye = (e, t, n) =>
      `<div class="rel">${e} <i><u style="width:${Math.max(2, t)}%;background:${n || barCol(t)}"></u></i></div>`,
    ve = (e) => {
      const t = (e && e.type, 13);
      return (
        state.age < t &&
        (notice(
          FL_I18N.L("INVEST_INVESTMENTS"),
          FL_I18N.L("INVEST_YOU_MUST_BE_AT_LEAST", { T: t, VALUE: e && "crypto" === e.type ? FL_I18N.L("INVEST_BUY_CRYPTO") : "invest" }),
          null,
          !0,
        ),
        !0)
      );
    },
    ge = (e) =>
      e >= 1e6
        ? `${cur()}${+(e / 1e6).toFixed(1)}M`
        : e >= 1e3
          ? `${cur()}${+(e / 1e3).toFixed(1)}k`
          : e >= 1
            ? "" + +e.toFixed(e >= 10 ? 0 : 1)
            : "" + +e.toPrecision(2);
  document.getElementById("invCss") ||
    document.head.insertAdjacentHTML(
      "beforeend",
      '<style id="invCss">\n    .jcw.invc h4{margin:26px 0 16px;font-size:21px}\n    .jcw.invc h4 img{width:26px;height:26px}\n    .jcw.invc .lead{font-size:14.5px;margin-bottom:18px}\n    .jcw.invc table.jc{font-size:14px;margin:0 0 24px}\n    .jcw.invc table.jc td{text-align:left!important;padding:3px 0 3px 24px!important;font-weight:500}\n    .jcw.invc .ev-bars{margin:0 0 22px}\n    .jcw.invc .ev-bars b{font-size:14.5px;padding-right:12px}\n    .jcw.invc .ev-bars i{height:16px}\n    .inv-ch-h{text-align:center;font-weight:600;font-size:13px;margin:0 0 4px}\n    .inv-chart{margin:0 -6px 0 -10px}\n    .inv-chart svg{display:block;width:100%;height:auto}\n    .inv-sl{margin:20px 0 0}\n    .inv-sl .lab{display:flex;justify-content:space-between;font-weight:800;color:#1662a8;font-size:14.5px;margin-bottom:6px}\n    .inv-sl .lab span{color:#2b2b2b;font-weight:500;font-size:15px}\n    .inv-sl input{-webkit-appearance:none;appearance:none;display:block;width:100%;height:16px;margin:0;background:transparent;outline:none;border:none}\n    .inv-sl input::-webkit-slider-runnable-track{height:1.5px;background:#3c3c3c;border:none}\n    .inv-sl input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:13px;height:13px;border-radius:50%;background:#1a7ed6;border:none;margin-top:-5.75px}\n    .inv-sl input::-moz-range-track{height:1.5px;background:#3c3c3c;border:none}\n    .inv-sl input::-moz-range-progress{background:transparent}\n    .inv-sl input::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:#1a7ed6;border:none}\n    .inv-sl input:disabled::-webkit-slider-thumb{background:#9aa5b1}\n    .inv-q{display:flex;gap:8px;margin:12px 0 0}\n    .inv-q button{flex:1;font:inherit;font-weight:800;font-size:13px;color:#1662a8;background:#e6eef7;border:none;border-radius:8px;padding:6px 0;cursor:pointer}\n    .inv-q button:active{background:#d3e2f2}\n    .inv-cost{background:#ebebe8;text-align:center;padding:4px 6px;margin:22px 0 26px;color:#1f9d3a;font-weight:800;font-size:14px;line-height:1.45}\n    .inv-cost b{color:#1f9d3a}\n    .inv-cost small{display:block;color:#5b6470;font-weight:600;font-size:12.5px}\n    .phone.dark .inv-sl .lab{color:#7fc3ff}.phone.dark .inv-sl .lab span{color:#d3e3f5}\n    .phone.dark .inv-sl input::-webkit-slider-runnable-track{background:#8a9bb2}.phone.dark .inv-sl input::-moz-range-track{background:#8a9bb2}\n    .phone.dark .inv-cost{background:#1f2b40;color:#4ade80;box-shadow:0 0 0 1px #2c3b55}.phone.dark .inv-cost b{color:#4ade80}.phone.dark .inv-cost small{color:#93a4bb}\n    @media (max-height:860px){ .jcw.invc h4{margin:16px 0 10px} .jcw.invc .lead{margin-bottom:12px} .jcw.invc table.jc{margin-bottom:14px}\n      .jcw.invc .ev-bars{margin-bottom:12px} .inv-sl{margin-top:12px} .inv-cost{margin:14px 0 16px} .inv-chart svg{max-height:22vh} }\n    .row.inv .t b{white-space:normal;line-height:1.15}\n    .row.inv .t em.mg{color:#7a5ab8;font-style:normal;font-weight:700}\n    .notice .inv-nt{width:100%;border-collapse:collapse;margin:22px 0 0;text-align:left;font-size:16px;color:#1d3a6e}\n    .notice .inv-nt tr:nth-child(odd){background:#eceae6}\n    .notice .inv-nt td{padding:4px 14px;line-height:1.3}\n    .notice .inv-nt b{font-weight:800;color:#1d3a6e}\n    .phone.dark .notice .inv-nt{color:#d3e3f5}.phone.dark .notice .inv-nt b{color:#8cc8ff}.phone.dark .notice .inv-nt tr:nth-child(odd){background:rgba(60,100,150,.28)}\n    .jcw.invr table.jc td{text-align:center!important;padding-left:0!important}\n    .row .ffc-adv,.row canvas.face{flex:none}\n    .phone .row.inv.fl-hot{background:#fff7d6 url(fame/stars.png) 0 0/104px 104px repeat!important;box-shadow:inset 4px 0 0 #f2b705}\n    .phone.dark .row.inv.fl-hot{background:#03182b url(fame/stars-dm.png) 0 0/104px 104px repeat!important}\n    .row.inv .t em.fl-top{color:#d99a00;font-style:normal;font-weight:800;font-size:.8em;white-space:nowrap}\n    img[src*="freelife/stocks/"]{object-fit:contain;background:#fff;border-radius:7px;padding:2px;box-sizing:border-box}\n  </style>',
    );
  const be = () => {
    const e = document.querySelector(".phone").classList.contains("dark");
    return {
      dk: e,
      gr: e ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.18)",
      tx: e ? "#9fb0c6" : "#8a8a8a",
      ax: e ? "#8a9bb2" : "#555",
    };
  };
  function $e(e, t) {
    const n = 20,
      a = e[e.length - 1] >= e[0],
      o = be().dk,
      s = a ? (o ? "#4ade80" : "#2f9e44") : o ? "#ff6a4a" : "#e8401c",
      i = a ? (o ? "#2f7a46" : "#b9e3bf") : o ? "#a8462f" : "#f5ab98",
      r = a ? (o ? "#173a2a" : "#e6f4e7") : o ? "#3a1f22" : "#fbe4dd",
      c = Math.max(...e, 1e-9),
      d = Math.pow(10, Math.floor(Math.log10(c))),
      l = Math.ceil((1.05 * c) / d) * d || 1,
      u = (t) => n + (250 * t) / (e.length - 1),
      p = (e) => 4 + 130 * (1 - e / l),
      h = e.map((e, t) => `${u(t).toFixed(1)},${p(e).toFixed(1)}`).join(" "),
      m = [0, 1, 2, 3, 4, 5]
        .map((e) => {
          const t = (l * e) / 5,
            n = p(t).toFixed(1);
          return (
            (e
              ? `<line x1="20" x2="270" y1="${n}" y2="${n}" stroke="${be().gr}" stroke-dasharray="1.5,2" stroke-width=".6"/>`
              : "") +
            `<text x="16" y="${+n + 2.5}" font-size="7" text-anchor="end" fill="${be().tx}">${5 === e ? cur() + ge(t).replace(cur(), "") : ge(t)}</text>`
          );
        })
        .join(""),
      f = Math.floor((e.length - 1) / 12),
      y = Math.ceil(f / 12) || 1,
      v = (
        t
          ? Array.from({ length: Math.max(0, f - 1) }, (e, t) => t + 1)
              .filter((e) => e % y == 0)
              .map((e) => 12 * e)
          : [11, 23, 35, 47, 59]
      )
        .map(
          (e) =>
            `<line x1="${u(e)}" x2="${u(e)}" y1="134" y2="137.5" stroke="${be().ax}" stroke-width=".7"/>`,
        )
        .join("");
    return `<div class="inv-ch-h" style="color:#3a8f3f">${t || FL_I18N.L("INVEST_5_YEAR_PERFORMANCE")}</div><div class="inv-chart"><svg viewBox="0 0 270 150">\n      <rect x="20" y="4" width="250" height="130" fill="${r}"/>${m}\n      <polygon points="${u(0)},134 ${h} ${u(e.length - 1)},134" fill="${i}"/><polyline points="${h}" fill="none" stroke="${s}" stroke-width="1.6" stroke-linejoin="round"/>\n      <line x1="20" x2="270" y1="134" y2="134" stroke="${be().ax}" stroke-width=".7"/>${v}</svg></div>`;
  }
  let ke = 0;
  function we() {
    if ((clearInterval(ke), !c())) return;
    const t = [...sList.querySelectorAll("img.inv-cyc")]
      .map((t) => {
        let n;
        try {
          n = [
            ...new Set(
              J(t.dataset.cyc).map((t) => {
                return (n = e(t.icon)), window.flImgSrc ? window.flImgSrc(n, !0) : n;
                var n;
              }),
            ),
          ];
        } catch {
          n = [];
        }
        return { im: t, L: n.sort(() => Math.random() - 0.5), i: 0 };
      })
      .filter((e) => e.L.length > 1);
    t.length &&
      (t.forEach((e) => {
        e.im.src = e.L[0];
      }),
      (ke = setInterval(() => {
        if (!t.some((e) => e.im.isConnected)) return clearInterval(ke);
        t.forEach((e) => {
          (e.i = (e.i + 1) % e.L.length), (e.im.src = e.L[e.i]);
        });
      }, 3e3)));
  }
  function Me() {
    const t = z();
    syncProfile(),
      t.realYr !== h() && null != F("stock", h()) && H(t, !1),
      (sTitle.textContent = FL_I18N.L("INVEST_INVESTMENTS_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openAssets);
    const a = (t, n, a, o) =>
        `<div class="row" data-tool="${t}"><img src="${e(n)}"><div class="t"><b>${a}</b><span>${o}</span></div>${DOTS}</div>`,
      o = t.adv,
      s = t.reports[t.reports.length - 1];
    (sList.innerHTML =
      (t.hold.length || ne()
        ? `<div class="row" id="invPort"><img src="emoji/1f4bc.png"><div class="t"><b>${FL_I18N.L("INVEST_PORTFOLIO")} <em data-live="total" data-v="${re()}">(${usd(Math.round(re()))})</em></b><span data-live="day">${jt(t, s ? FL_I18N.L("INVEST_LAST_YEAR", { LE: le(s.ret) }) : FL_I18N.L("INVEST_MANAGE_YOUR_INVESTMENT_PORTFOLIO"))}</span></div>${CHEV}</div>`
        : "") +
      `<div class="row" id="invStats"><img src="${e("investments")}"><div class="t"><b>${FL_I18N.L("ERA_ACTIVITIES_STATS")}</b><span>${FL_I18N.L("INVEST_VIEW_YOUR_LIFETIME_PERFORMANCE")}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("MINING_AND_TOOLS")}</div>` +
      (o
        ? `<div class="row" id="invAdv"><i class="ffc-adv"></i><div class="t"><b>${o.p.first} ${o.p.last} <em>${FL_I18N.L("INVEST_FINANCIAL_ADVISOR_2")}</em></b>${ye(FL_I18N.L("CRIME_AND_REPUTATION"), o.rep, "#2ea043")}</div>${CHEV}</div>`
        : a("advisor", "advisor", FL_I18N.L("JOBS_FINANCIAL_ADVISOR"), FL_I18N.L("INVEST_HIRE_A_FINANCIAL_ADVISOR"))) +
      a("news", "news", FL_I18N.L("INVEST_FINANCIAL_NEWS"), FL_I18N.L("INVEST_PICK_UP_A_NEWSPAPER")) +
      a("opinion", "opinion", FL_I18N.L("MONEY_AND_OPINION"), FL_I18N.L("INVEST_SEE_WHAT_SOMEONE_ELSE_HAS")) +
      `<div class="sec">${FL_I18N.L("INVEST_INVESTMENT_TYPES")}</div>` +
      n
        .map(([n, a, o, s]) => {
          if ("crypto" === n && c() && h() < d.BTC[0])
            return `<div class="row dis"><img src="${e(o)}" style="filter:grayscale(1)"><div class="t"><b>${a} <em>${FL_I18N.L("INVEST_LOCKED")}</em></b><span>${FL_I18N.L("INVEST_NOT_INVENTED_YET_BITCOIN_ARRIVES", { BTC: d.BTC[0] })}</span></div></div>`;
          const i = "bonds" === n ? t.bondHealth : "stocks" === n ? t.stockHealth : null,
            r = t.hold.filter((e) => Z(e) === n).length;
          return `<div class="row" data-type="${n}"><img class="inv-cyc" data-cyc="${n}" src="${e(o)}"><div class="t"><b>${a}${r ? ` <em>(${r} owned)</em>` : ""}</b>${null != i ? ye(FL_I18N.L("INVEST_MARKET_HEALTH"), i) : `<span>${s}</span>`}</div>${CHEV}</div>`;
        })
        .join("")),
      (sList.scrollTop = 0),
      we(),
      o &&
        (sList.querySelector("i.ffc-adv").replaceWith(ct("face")),
        (document.getElementById("invAdv").onclick = () => {
          play("choice"), St(Me);
        }));
    const i = document.getElementById("invPort");
    i &&
      (i.onclick = () => {
        play("choice"), Se();
      }),
      (document.getElementById("invStats").onclick = () => {
        play("choice"),
          (function () {
            const t = z(),
              n = t.reports,
              a = n.length ? n.reduce((e, t) => (t.ret > e.ret ? t : e)) : null,
              o = n.length ? n.reduce((e, t) => (t.ret < e.ret ? t : e)) : null,
              s = t.hold.reduce((e, t) => e + Q(t) - t.cost, 0),
              i = n.reduce((e, t) => e + t.fees, 0) + (t.feeYear || 0);
            jCard({
              tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
              iconSrc: e("investments"),
              title: FL_I18N.L("INVEST_LIFETIME_STATS"),
              close: !0,
              lead: FL_I18N.L("INVEST_YOUR_PERFORMANCE_AS_AN_INVESTOR"),
              rows: [
                [FL_I18N.L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
                [FL_I18N.L("INVEST_INVESTMENT_VALUE"), usd(Math.round(re()))],
                [FL_I18N.L("MONEY_AND_LAST_YEAR"), n.length ? le(n[n.length - 1].ret) : "n/a"],
                [FL_I18N.L("INVEST_REALIZED_PROFIT"), pe(t.realized)],
                [FL_I18N.L("INVEST_UNREALIZED_PROFIT"), pe(s)],
                [FL_I18N.L("INVEST_ADVISOR_FEES_PAID"), usd(Math.round(i))],
                [FL_I18N.L("INVEST_BEST_YEAR"), a ? FL_I18N.L("INVEST_AGE", { LE: le(a.ret), AGE: a.age }) : "n/a"],
                [FL_I18N.L("INVEST_WORST_YEAR"), o ? FL_I18N.L("INVEST_AGE", { LE: le(o.ret), AGE: o.age }) : "n/a"],
                [FL_I18N.L("INVEST_YEARS_INVESTED"), n.length],
              ],
            }),
              ev.querySelector(".jcw").classList.add("invc");
          })();
      }),
      sList.querySelectorAll("[data-tool]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Tt[e.dataset.tool]();
          }),
      ),
      sList.querySelectorAll("[data-type]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Le(e.dataset.type);
          }),
      ),
      screen.classList.add("open");
  }
  const xe = { crypto: FL_I18N.L("SPEND_EVENTS_CRYPTO"), stocks: FL_I18N.L("INVEST_STOCK"), penny: FL_I18N.L("INVEST_PENNY_STOCK"), funds: FL_I18N.L("INVEST_FUND"), bonds: FL_I18N.L("INVEST_BOND_2") };
  function Se() {
    const t = z();
    if ((syncProfile(), !t.hold.length && !ne())) return Me();
    (sTitle.textContent = FL_I18N.L("INVEST_PORTFOLIO_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = Me);
    const n = re() || 1;
    (sList.innerHTML =
      `<div class="row" id="invTotal"><img src="emoji/1f4bc.png"><div class="t"><b>${FL_I18N.L("INVEST_TOTAL_PORTFOLIO")} <em data-live="total" data-v="${re()}">(${usd(Math.round(re()))})</em></b><span data-live="dayp" style="display:block">${jt(t, t.reports.length ? FL_I18N.L("INVEST_LAST_YEAR_2", { UE: ue(t.reports[t.reports.length - 1].ret) }) : FL_I18N.L("INVEST_EVERY_5_SECONDS_IS_A"))}</span><span style="display:block">${FL_I18N.L("TIMBER_METALS_THIS_YEAR")} <i class="pf" data-live="yr" data-v="${ae(t)}">${pe(ae(t))}</i> ${FL_I18N.L("INVEST_TOTAL_PROFIT")} <i class="pf" data-live="tp" data-v="${oe(t)}">${pe(oe(t))}</i></span></div>${DOTS}</div><div class="inv-live" data-live="chart" style="padding:6px 12px 2px">${Pt(t)}</div><div class="sec">${FL_I18N.L("GAME_HTML_ASSETS")}</div>` +
      t.hold
        .map((t, a) => {
          const o = X(t),
            s = Q(t);
          return `<div class="row inv" data-ph="${a}"><img src="${e(o.icon)}"><div class="t"><b>${o.name} <em>(${xe[Z(t)]})</em>${t.adv ? ` <em class="mg">${FL_I18N.L("INVEST_MANAGED")}</em>` : ""}</b><span${t.bond ? "" : ` data-live="h:${t.uid}" data-mode="port" data-v="${s}"`}>${usd(Math.round(s))} · ${Math.round((s / n) * 100)}% · ${pe(s - t.cost)}</span></div>${DOTS}</div>`;
        })
        .join("") +
      (ne() >= 1
        ? `<div class="row inv"><img src="${e("advisor")}"><div class="t"><b>${FL_I18N.L("INVEST_ADVISOR_CASH")} <em class="mg">${FL_I18N.L("INVEST_MANAGED")}</em></b><span>${usd(Math.round(ne()))} · ${Math.round((ne() / n) * 100)}%</span></div></div>`
        : "") +
      (t.hold.length
        ? `<div class="shopbtn" id="invSellAll"><img src="emoji/1f4b8.png" alt=""><span>${FL_I18N.L("INVEST_SELL_EVERYTHING")}</span></div>`
        : "")),
      (sList.scrollTop = 0),
      (document.getElementById("invTotal").onclick = () => {
        play("choice"), Te(null, Se);
      }),
      sList.querySelectorAll("[data-ph]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"),
              Ne(t.hold[+e.dataset.ph], () => {
                screen.classList.add("open"), Se();
              });
          }),
      );
    const a = document.getElementById("invSellAll");
    a &&
      (a.onclick = () => {
        play("choice"),
          (function () {
            const e = z(),
              t = Math.round(e.hold.reduce((e, t) => e + Q(t), 0));
            iosConfirm(
              FL_I18N.L("ERA_ACTIVITIES_SELL_EVERYTHING"),
              FL_I18N.L("INVEST_SELL_ALL_HOLDING_FOR_ABOUT", { LENGTH: e.hold.length, VALUE: 1 === e.hold.length ? "" : "s", USD: usd(t), VALUE_2: e.adv ? " Managed holdings are included; your advisor keeps any uninvested cash." : "" }),
              () => {
                let t = 0,
                  n = 0;
                [...e.hold].forEach((a) => {
                  const o = Math.round(Q(a));
                  (t += o),
                    (n += o - a.cost),
                    se(a) && (e.cryptoReal = (e.cryptoReal || 0) + o - a.cost),
                    se(a) && window.SIMSWAP && SIMSWAP.cashed(a.id, a.units, o);
                }),
                  (e.hold = []),
                  (state.money += t),
                  (e.flow -= t),
                  (e.realized += n),
                  renderStats(),
                  say(FL_I18N.L("INVEST_I_SOLD_MY_ENTIRE_INVESTMENT", { USD: usd(t) })),
                  chaChing();
                notice(
                  FL_I18N.L("INVEST_CASHED_OUT"),
                  FL_I18N.L("INVEST_YOU_SOLD_EVERYTHING_IN_YOUR"),
                  n > 0 ? () => Ge({ name: FL_I18N.L("INVEST_YOUR_PORTFOLIO") }, 0, t, Math.round(n), Se) : Se,
                  !0,
                  Pe([
                    [FL_I18N.L("INVEST_PROCEEDS"), usd(t)],
                    [n >= 0 ? FL_I18N.L("INVEST_PROFIT") : FL_I18N.L("INVEST_LOSS"), usd(Math.abs(Math.round(n)))],
                  ]),
                );
              },
            );
          })();
      }),
      screen.classList.add("open");
  }
  function Ce() {
    const e = z();
    if (!e.hold.length) return null;
    let t = 0,
      n = 0;
    return (
      [...e.hold].forEach((a) => {
        const o = Math.round(Q(a));
        (t += o),
          (n += o - a.cost),
          se(a) && (e.cryptoReal = (e.cryptoReal || 0) + o - a.cost),
          se(a) && window.SIMSWAP && SIMSWAP.cashed(a.id, a.units, o);
      }),
      (e.hold = []),
      (state.money += t),
      (e.flow -= t),
      (e.realized += n),
      renderStats(),
      say(FL_I18N.L("INVEST_I_SOLD_MY_ENTIRE_INVESTMENT", { USD: usd(t) })),
      n > 0 && queuePopup(() => Ge({ name: FL_I18N.L("INVEST_YOUR_PORTFOLIO") }, 0, t, Math.round(n), () => {})),
      { total: t, gain: n }
    );
  }
  function Ae(e, t = FL_I18N.L("INVEST_YOUR_PORTFOLIO_2")) {
    e.length < 2 && (e = [e[0] || 0, ...e]);
    const n = 26,
      a = be(),
      o = Math.max(...e, 1),
      s = Math.min(...e),
      i = Math.max(o - s, 0.02 * o, 1),
      r = Math.max(0, s - 0.25 * i),
      c = (o + 0.1 * i - r) / 5,
      d = Math.pow(10, Math.floor(Math.log10(c))),
      l = [1, 2, 2.5, 5, 10].map((e) => e * d).find((e) => e >= c),
      u = Math.floor(r / l) * l,
      p = u + 5 * l,
      h = (t) => n + (244 * t) / (e.length - 1),
      m = (e) => 4 + 130 * (1 - (e - u) / (p - u)),
      f = [0, 1, 2, 3, 4, 5]
        .map((e) => {
          const t = u + l * e,
            n = m(t).toFixed(1);
          return (
            (e
              ? `<line x1="26" x2="270" y1="${n}" y2="${n}" stroke="${a.gr}" stroke-dasharray="1.5,2" stroke-width=".6"/>`
              : "") +
            `<text x="22" y="${+n + 2.5}" font-size="7" text-anchor="end" fill="${a.tx}">${5 === e ? cur() : ""}${((e) => (e >= 1e6 ? +(e / 1e6).toFixed(1) + "M" : e >= 1e3 ? +(e / 1e3).toFixed(1) + "k" : e >= 10 ? `${Math.round(e)}` : e >= 1 ? "" + +e.toFixed(2) : e > 0 ? "" + +e.toPrecision(2) : "0"))(t)}</text>`
          );
        })
        .join(""),
      y = "#d0342c",
      v = e
        .slice(1)
        .map((t, n) => {
          const o = e[n],
            s = t >= o ? "#3c9a46" : y,
            i = h(n).toFixed(1),
            r = h(n + 1).toFixed(1),
            c = m(o).toFixed(1),
            d = m(t).toFixed(1);
          return `<polygon points="${i},134 ${i},${c} ${r},${d} ${r},134" fill="${s}" fill-opacity="${a.dk ? 0.38 : 0.25}"/><line x1="${i}" y1="${c}" x2="${r}" y2="${d}" stroke="${s}" stroke-width="1.6" stroke-linecap="round"/>`;
        })
        .join("");
    return `<div class="inv-ch-h" style="color:${e[e.length - 1] >= e[0] ? "#3a8f3f" : y};font-weight:700">${t}</div><div class="inv-chart"><svg viewBox="0 0 270 150">\n      <rect x="26" y="4" width="244" height="130" fill="${a.dk ? "#162434" : "#eef3f7"}"/>${f}${v}\n      <line x1="26" x2="270" y1="134" y2="134" stroke="${a.ax}" stroke-width=".7"/></svg></div>`;
  }
  function Te(t, n) {
    const a = z(),
      o = t || a.reports[a.reports.length - 1],
      s = Math.round(re()),
      i = [...a.reports.slice(-11).map((e) => e.open), s];
    if (!o)
      return (
        jCard({
          tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
          iconSrc: e("investments"),
          title: FL_I18N.L("INVEST_PORTFOLIO_REPORT"),
          lead: FL_I18N.L("INVEST_HERE_IS_A_SUMMARY_OF"),
          rows: [
            [FL_I18N.L("INVEST_PORTFOLIO_VALUE"), usd(s)],
            [FL_I18N.L("INVEST_REALIZED_PROFIT"), pe(a.realized)],
          ],
          close: n,
          ok: () => n && n(),
        }),
        void ev.querySelector(".jcw").classList.add("invc", "invr")
      );
    const r = o.ret >= 0,
      c = `${(100 * Math.abs(o.ret)).toFixed(0)}%`,
      d = t
        ? `${FL_I18N.L("INVEST_THE_ANNUAL_REPORT_FOR_YOUR")}<br><br>${r ? FL_I18N.L("INVEST_YOUR_INVESTMENT_PORTFOLIO_ACCRUED_IN", { C: c }) : FL_I18N.L("INVEST_IT_WAS_A_ROUGH_YEAR", { C: c })}${o.notes.length ? "<br><br>" + o.notes.join("<br>") : ""}`
        : FL_I18N.L("INVEST_HERE_IS_A_SUMMARY_OF"),
      l = [
        [FL_I18N.L("INVEST_OPENING_VALUE"), usd(Math.round(o.open))],
        [FL_I18N.L("INVEST_DEPOSITS_WITHDRAWALS"), pe(o.flow)],
        [FL_I18N.L("INVEST_MARKET_GAIN"), pe(o.gain)],
      ];
    o.fees && l.push([FL_I18N.L("INVEST_ADVISOR_FEES"), usd(Math.round(o.fees))]),
      o.paid && l.push([FL_I18N.L("INVEST_PAID_OUT_TO_YOU"), usd(Math.round(o.paid))]),
      l.push([FL_I18N.L("INVEST_CLOSING_VALUE"), usd(Math.round(o.close))], [FL_I18N.L("INVEST_RETURN_AFTER_FEES"), ue(o.ret)]),
      o.best && l.push([FL_I18N.L("INVEST_BEST_HOLDING"), `${o.best.name} ${le(o.best.r)}`]),
      o.worst && o.worst !== o.best && l.push([FL_I18N.L("INVEST_WORST_HOLDING"), `${o.worst.name} ${le(o.worst.r)}`]),
      jCard({
        tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
        iconSrc: e("investments"),
        title: FL_I18N.L("INVEST_PORTFOLIO_REPORT"),
        lead: d,
        rows: l,
        ok: () => {
          n && n();
        },
        ...(t ? {} : { close: n }),
      }),
      ev.querySelector(".jcw").classList.add("invc", "invr");
    const u = o.path && o.path.length > 2 ? o.path : null;
    ev
      .querySelector('[data-c="ok"]')
      .insertAdjacentHTML(
        "beforebegin",
        (u ? Ae(u, FL_I18N.L("INVEST_YOUR_PORTFOLIO_AGE") + (o.age - 1)) : Ae(i)) + '<div style="height:16px"></div>',
      ),
      t && play("closingBell");
  }
  function Le(t) {
    const n = z();
    syncProfile(),
      (sTitle.textContent = o[t]),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = Me);
    const s = n.hold.filter((e) => Z(e) === t),
      i = J(t),
      r = { gov: FL_I18N.L("JOBS_GOVERNMENT"), local: FL_I18N.L("INVEST_LOCAL"), corp: FL_I18N.L("JOBS_CORPORATE") },
      d = { crypto: 0, stocks: 0.3, penny: 0.5 }[t],
      l = new Set(
        null != d && c()
          ? i
              .filter((e) => n.sec[e.id].last > d)
              .sort((e, t) => n.sec[t.id].last - n.sec[e.id].last)
              .slice(0, 3)
              .map((e) => e.id)
          : [],
      );
    let u = null;
    (sList.innerHTML =
      (s.length
        ? `<div class="sec">${FL_I18N.L("INVEST_YOUR", { A: a[t] })}</div>` +
          s
            .map((t) => {
              const a = X(t),
                o = Q(t),
                s = !t.bond && n.sec[t.id].dead;
              return `<div class="row inv" data-hold="${n.hold.indexOf(t)}"><img src="${e(a.icon)}"${s ? ' style="filter:grayscale(1)"' : ""}><div class="t"><b>${me(a)}${t.adv ? ` <em class="mg">${FL_I18N.L("INVEST_MANAGED")}</em>` : ""}</b><span${s || t.bond ? "" : ` data-live="h:${t.uid}" data-mode="typ" data-v="${o}"`}>${s ? FL_I18N.L("INVEST_FAILED_WORTHLESS") : `${usd(Math.round(o))} · ${ue(t.cost ? o / t.cost - 1 : 0)}`}${t.bond ? FL_I18N.L("INVEST_MATURES_AT_AGE", { MAT: t.mat }) : ""}</span></div>${DOTS}</div>`;
            })
            .join("")
        : "") +
      i
        .map((t) => {
          const a = t.kind
            ? t.kind !== u
              ? `<div class="sec">${r[t.kind]}</div>`
              : ""
            : null === u && s.length
              ? `<div class="sec">${FL_I18N.L("ACCOUNT_MARKET_MARKET")}</div>`
              : "";
          u = t.kind || "m";
          const o = !t.kind && n.hold.some((e) => e.id === t.id) ? ` <em>${FL_I18N.L("INVEST_OWNED")}</em>` : "",
            i = l.has(t.id) ? ` <em class="fl-top">${FL_I18N.L("INVEST_TOP_GAINER")}</em>` : "";
          return `${a}<div class="row inv${l.has(t.id) ? " fl-hot" : ""}" data-sec="${t.id}"><img src="${e(t.icon)}"><div class="t"><b>${me(t)}${o}${i}</b>${((e) => (e.kind ? `<span>${FL_I18N.L("INVEST_COUPON_YR_TERM", { HE: he(e.cpn), TERM: e.term })}</span>` : "crypto" === e.type ? `<span data-live="p:${e.id}" data-v="${n.sec[e.id].price}">${It(n.sec[e.id])}</span>${ye(FL_I18N.L("INVEST_TRENDINESS"), G(n.sec[e.id]), fe(G(n.sec[e.id])))}` : `<span data-live="p:${e.id}" data-v="${n.sec[e.id].price}">${It(n.sec[e.id])}</span>`))(t)}</div>${DOTS}</div>`;
        })
        .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-sec]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Ee(i.find((t) => t.id === e.dataset.sec));
          }),
      ),
      sList.querySelectorAll("[data-hold]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Ne(n.hold[+e.dataset.hold]);
          }),
      );
  }
  const Ie = (e) => () => {
    screen.classList.add("open"), Le(e);
  };
  function Be(e, { lab: t, max: n, step: a, value: o, fmt: s, preview: i }) {
    e.insertAdjacentHTML(
      "beforebegin",
      `<div class="inv-sl"><div class="lab">${t}<span id="invQty"></span></div>\n      <input type="range" id="invRange" min="0" max="${n}" step="${a}" value="${o}"${n ? "" : " disabled"}></div>\n      <div class="inv-q"><button data-q=".25">25%</button><button data-q=".5">50%</button><button data-q="1">${t.startsWith("Sell") ? FL_I18N.L("JOBS_AND_ALL") : FL_I18N.L("CRIME_AND_MAX")}</button></div>\n      <div class="inv-cost" id="invCost"></div>`,
    );
    const r = document.getElementById("invRange"),
      c = () => {
        const e = +r.value;
        (document.getElementById("invQty").textContent = s(e)),
          (document.getElementById("invCost").innerHTML = i(e));
      };
    return (
      (r.oninput = c),
      c(),
      ev.querySelectorAll("[data-q]").forEach(
        (e) =>
          (e.onclick = () => {
            var t;
            (r.value =
              "1" === e.dataset.q ? n : ((t = n * +e.dataset.q), +(Math.floor(t / a + 1e-9) * a).toFixed(4))),
              c();
          }),
      ),
      () => +r.value
    );
  }
  function Ee(t) {
    const n = z(),
      a = !!t.kind,
      o = a ? "bonds" : t.type,
      r = a ? null : n.sec[t.id];
    if (r && r.dead) return notice(FL_I18N.L("HOUSING_CARS_FAILED"), FL_I18N.L("INVEST_HAS_FAILED_AND_CAN_NO", { NAME: t.name }), Ie(o), !0);
    if ("crypto" === t.type && !m(t))
      return notice(FL_I18N.L("AVATAR_AND_NOT_INVENTED_YET"), FL_I18N.L("INVEST_DOESN_T_EXIST_UNTIL", { NAME: t.name, P: p(t) }), Ie(o), !0);
    if (t.ipo && ((!c() && !t.real) || h() < t.ipo))
      return notice(FL_I18N.L("INVEST_NOT_PUBLIC_YET"), FL_I18N.L("INVEST_DOESN_T_GO_PUBLIC_UNTIL", { NAME: t.name, IPO: t.ipo }), Ie(o), !0);
    if (t.end && h() > t.end) return notice(FL_I18N.L("INVEST_DELISTED"), FL_I18N.L("INVEST_ISN_T_TRADED_ANYMORE", { NAME: t.name }), Ie(o), !0);
    const d = a ? N() : r.price,
      l = state.money / d,
      u = a || l >= 10 ? 1 : l >= 1 ? 0.1 : 0.01,
      f = Math.max(0, +(Math.floor(l / u + 1e-9) * u).toFixed(2)),
      y = a ? null : _(t.id)[0],
      v = a
        ? [
            [FL_I18N.L("INVEST_BOND_2"), `${t.name} (${t.term}-Yr)`],
            [FL_I18N.L("INVEST_COUPON"), FL_I18N.L("INVEST_A_YEAR_PER_BOND", { HE: he(t.cpn), USD: usd(Math.round(D() * t.cpn)) })],
            [FL_I18N.L("BANKING_AND_TERM"), FL_I18N.L("INVEST_YEARS_PRINCIPAL_BACK_AT_MATURITY", { TERM: t.term })],
            [FL_I18N.L("INVEST_PRICE_PER_BOND"), usd(d)],
            [
              FL_I18N.L("INVEST_RISK"),
              "corp" === t.kind ? FL_I18N.L("INVEST_HIGHER_COMPANIES_CAN_DEFAULT") : "local" === t.kind ? FL_I18N.L("MY_JOB_LOW") : FL_I18N.L("MY_JOB_VERY_LOW"),
            ],
          ]
        : [
            [s[t.type], t.tick ? `${t.name} (${t.tick})` : t.name],
            [FL_I18N.L("INVEST_CURRENT_PRICE"), de(d)],
            [FL_I18N.L("INVEST_1_YR_RETURN"), le(r.last)],
            [FL_I18N.L("INVEST_RISK"), i[t.type]],
          ];
    if (y) {
      const e = Q(y);
      v.push(
        [FL_I18N.L("TIMBER_METALS_YOU_OWN"), je(y.units, t)],
        [FL_I18N.L("INVEST_HOLDING_VALUE"), usd(Math.round(e))],
        [FL_I18N.L("INVEST_COST_BASIS"), usd(Math.round(y.cost))],
        [FL_I18N.L("INVEST_UNREALIZED"), pe(e - y.cost)],
      );
    }
    const g = a
      ? [[FL_I18N.L("SOCIAL_ACCOUNTS_SAFETY"), Math.round(100 - Math.min(95, 700 * t.def))]]
      : "crypto" === t.type
        ? [[FL_I18N.L("INVEST_TRENDINESS"), G(r), fe(G(r))]]
        : [];
    let b = () => 0;
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
      iconSrc: e(t.icon),
      title: t.name,
      close: Ie(o),
      rows: v,
      bars: g,
      lead: FL_I18N.L("INVEST_INVEST_IN_THE_TODAY", { NAME: t.name, VALUE: a ? "" : "crypto" === t.type ? " cryptocurrency" : "funds" === t.type ? "" : " stock" }),
      choices: [
        [
          FL_I18N.L("MILEV_GREENBERETS_BUY_IT"),
          () =>
            (function (e, t) {
              if (ve(e)) return;
              const n = z(),
                a = !!e.kind,
                o = a ? "bonds" : e.type,
                s = a ? N() : n.sec[e.id].price,
                i = Math.round(t * s);
              if (!t) return notice(FL_I18N.L("SPEND_EVENTS_INVESTING"), FL_I18N.L("INVEST_YOU_DIDN_T_PICK_HOW"), Ie(o), !0);
              if (i > state.money)
                return notice(FL_I18N.L("INVEST_INSUFFICIENT_FUNDS"), FL_I18N.L("INVEST_YOU_CAN_T_AFFORD_THAT", { NAME: e.name }), Ie(o), !0);
              const r = a
                ? `${t} ${e.name}${1 === t ? "" : "s"}`
                : `${(+(+t).toFixed(4)).toLocaleString("en-US")} ${e.tick || e.name}`;
              iosConfirm(FL_I18N.L("INVEST_CONFIRM_PURCHASE"), FL_I18N.L("INVEST_BUY_FOR", { R: r, USD: usd(i) }), () => {
                (state.money -= i), (n.flow += i), renderStats();
                const r = Oe(e, t, i);
                "crypto" === e.type && Ye("bought", e, t, i, s),
                  play("choice"),
                  say(FL_I18N.L("INVEST_I_BOUGHT_FOR", { JE: je(t, e, !0), USD: usd(i) })),
                  notice(
                    Fe[o],
                    FL_I18N.L("INVEST_YOU_BOUGHT", { JE: je(t, e, !0) }),
                    Ie(o),
                    !0,
                    Pe([
                      Re(e),
                      [a ? FL_I18N.L("INVEST_PRICE_PER_BOND") : FL_I18N.L("HOUSING_CARS_PRICE"), a ? usd(s) : de(s)],
                      [FL_I18N.L("ACCOUNT_SECURITY_PAID"), usd(i)],
                      [FL_I18N.L("INVEST_CASH_LEFT"), usd(state.money)],
                      [FL_I18N.L("INVEST_CURRENT_HOLDING"), `${je(r.units, e)} (${usd(Math.round(Q(r)))})`],
                    ]),
                  );
              });
            })(t, b()),
          "dark",
        ],
        ...(a ? [] : [[FL_I18N.L("INVEST_LIVE_CHART"), () => setTimeout(() => Et(t, () => Ee(t)), 50)]]),
        ...("crypto" === t.type
          ? [
              [FL_I18N.L("INVEST_COPY_WALLET_ADDRESS"), () => setTimeout(() => Xt(t, () => Ee(t)), 50)],
              [FL_I18N.L("INVEST_VIEW_SEED_PHRASE"), () => setTimeout(() => Qt(t, () => Ee(t)), 50)],
            ]
          : []),
        [FL_I18N.L("INVEST_ASK_FOR_SOMEONE_S_OPINION"), () => setTimeout(() => nt(t), 50)],
      ],
    }),
      ev.querySelector(".jcw").classList.add("invc");
    const $ = ev.querySelector(".ev-btn");
    a ||
      $.insertAdjacentHTML(
        "beforebegin",
        $e(
          r.hist,
          "crypto" === t.type
            ? FL_I18N.L("INVEST_PRICE_SINCE", { MAX: Math.max(p(t), Math.min(state.birthYear, h() - 1)) })
            : null,
        ),
      );
    const k = a ? t.name.replace(/ Bond$/, " Bonds") : t.tick || t.name;
    b = Be($, {
      lab: k,
      max: f,
      step: u,
      value: f ? Math.max(u, +(Math.floor(f / 2 / u) * u).toFixed(2)) : 0,
      fmt: (e) => (u < 1 ? "" + +e.toFixed(2) : e.toLocaleString("en-US")),
      preview: (e) =>
        `<b>${FL_I18N.L("RELATIONSHIPS_AND_COST")}</b> ${usd(Math.round(e * d))}<small>${FL_I18N.L("INVEST_EACH_CASH_LEFT", { DE: de(d), USD: usd(Math.max(0, state.money - Math.round(e * d))) })}</small>`,
    });
  }
  const Pe = (e) =>
      `<table class="inv-nt">${e.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</table>`,
    je = (e, t, n) => {
      const a = e >= 100 ? Math.round(e).toLocaleString("en-US") : +(+e).toFixed(4);
      return t.kind
        ? `${a} ${t.name}${1 === e ? "" : "s"}`
        : "crypto" === t.type
          ? `${a} ${t.name} ${n ? "token" : FL_I18N.L("INVEST_TOKEN")}${1 === e ? "" : "s"}`
          : FL_I18N.L("INVEST_SHARE_OF", { A: a, VALUE: 1 === e ? "" : "s", NAME: t.name });
    },
    Re = (e) =>
      e.kind ? [FL_I18N.L("INVEST_BOND_2"), `${e.name} (${e.term}-Yr)`] : [s[e.type], e.tick ? `${e.name} (${e.tick})` : e.name],
    Fe = {
      crypto: FL_I18N.L("INVEST_COINS_DOLLARS"),
      stocks: FL_I18N.L("INVEST_SHAREHOLDER"),
      penny: FL_I18N.L("INVEST_SMALL_TIME_INVESTOR"),
      funds: FL_I18N.L("INVEST_DIVERSIFIED"),
      bonds: FL_I18N.L("INVEST_SAFE_AND_SOUND"),
    };
  function Oe(e, t, n, a, o) {
    const s = z();
    if (e.kind) {
      const o = {
        uid: ++s.uid,
        id: e.id,
        bond: { ...e },
        units: t,
        cost: n,
        mat: state.age + e.term,
        cpn: e.cpn,
        ...(a ? { adv: !0 } : {}),
      };
      return s.hold.push(o), o;
    }
    "crypto" !== e.type ||
      a ||
      o ||
      (s.cryptoBuys ||= []).push({ age: state.age, yr: h(), amt: n, id: e.id, early: De(e) });
    let i = _(e.id, !!a)[0];
    return (
      i
        ? ((i.units += t), (i.cost += n))
        : s.hold.push((i = { uid: ++s.uid, id: e.id, units: t, cost: n, ...(a ? { adv: !0 } : {}) })),
      i
    );
  }
  function He(e, t) {
    const n = z(),
      a = t >= 1 - 1e-9,
      o = Math.round(Q(e) * (a ? 1 : t)),
      s = e.cost * (a ? 1 : t);
    return (
      a ? n.hold.splice(n.hold.indexOf(e), 1) : ((e.units *= 1 - t), (e.cost -= s)), { got: o, gain: o - s }
    );
  }
  function Ye(e, t, n, a, o) {
    const s = state.birthYear + state.age,
      i =
        s < 2012
          ? FL_I18N.L("INVEST_MT_GOX")
          : s < 2014
            ? [FL_I18N.L("INVEST_MT_GOX"), FL_I18N.L("EMAIL_POOL_COINBASE")][Math.floor(2 * Math.random())]
            : s < 2017
              ? FL_I18N.L("EMAIL_POOL_COINBASE")
              : [FL_I18N.L("EMAIL_POOL_COINBASE"), FL_I18N.L("INVEST_BINANCE"), FL_I18N.L("EMAIL_POOL_KRAKEN")][Math.floor(3 * Math.random())],
      r = +(+n).toPrecision(5),
      c = t.tick || t.name;
    if ("bought" === e) {
      const e = { BTC: 2013, ETH: 2016, SOL: 2020, DOGE: 2016 }[c];
      e && s <= e && (state.cryptoEarly = !0);
    }
    window.MAIL_MAIN &&
      window.MAIL_MAIN(
        i,
        FL_I18N.L("INVEST_YOUR_RECEIPT", { VALUE: "bought" === e ? "purchase" : "sale", R: r, C: c }),
        `${FL_I18N.L("INVEST_YOU_AT_EACH", { E: e, R: r, NAME: t.name, C: c, DE: de(o) })}<br><b>${FL_I18N.L("INVEST_TOTAL")}</b> ${usd(Math.round(a))}<br><b>${FL_I18N.L("INVEST_ORDER_ID")}</b> ${Math.random().toString(36).slice(2, 10).toUpperCase()}<br><br>${FL_I18N.L("INVEST_THANK_YOU_FOR_TRADING_WITH", { I: i })}`,
        `no-reply@${i.toLowerCase().replace(/[^a-z]/g, "")}.com`,
      );
  }
  function De(e) {
    return c() ? h() <= p(e) + 4 : h() < 2017;
  }
  function Ne(t, n = Ie(Z(t))) {
    const a = z(),
      o = X(t),
      s = Z(t),
      i = Q(t),
      r = !t.bond && a.sec[t.id].dead,
      c = { crypto: "cryptocurrency", stocks: "stock", penny: "stock", funds: "fund", bonds: "bond" }[s],
      d = [[FL_I18N.L("INVEST_CURRENT_HOLDING"), je(t.units, o)], Re(o)];
    if (t.bond)
      d.push(
        [FL_I18N.L("INVEST_COUPON"), FL_I18N.L("INVEST_A_YEAR", { HE: he(t.cpn), USD: usd(Math.round(t.units * D() * t.cpn)) })],
        [FL_I18N.L("INVEST_MATURES"), FL_I18N.L("INVEST_AGE_2", { MAT: t.mat })],
      );
    else {
      const e = a.sec[t.id];
      d.push(
        [FL_I18N.L("INVEST_CURRENT_PRICE"), `<span data-live="pp:${t.id}" data-v="${e.price}">${de(e.price)}</span>`],
        [FL_I18N.L("INVEST_TODAY"), `<span data-live="pd:${t.id}">${ue(e.prevDay ? e.price / e.prevDay - 1 : 0)}</span>`],
        [FL_I18N.L("INVEST_1_YR_RETURN"), le(e.last)],
      );
    }
    const l = (e, n) =>
      t.bond || r ? n : `<span data-live="${e}:${t.uid}" data-v="${"hu" === e ? i - t.cost : i}">${n}</span>`;
    d.push(
      [FL_I18N.L("INVEST_CURRENT_VALUE"), l("hv", usd(Math.round(i)))],
      [FL_I18N.L("INVEST_COST_BASIS"), usd(Math.round(t.cost))],
      [FL_I18N.L("INVEST_UNREALIZED"), l("hu", pe(i - t.cost))],
    ),
      t.adv && d.push([FL_I18N.L("INVEST_MANAGED_BY"), `${a.adv ? a.adv.p.first : FL_I18N.L("INVEST_YOUR_ADVISOR")}`]);
    const u = t.bond
        ? [[FL_I18N.L("SOCIAL_ACCOUNTS_SAFETY"), Math.round(100 - Math.min(95, 700 * t.bond.def))]]
        : "crypto" === s
          ? [[FL_I18N.L("INVEST_TRENDINESS"), G(a.sec[t.id]), fe(G(a.sec[t.id]))]]
          : [],
      p = t.bond ? a.bonds.find((e) => e.id === t.id) : r ? null : o;
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
      iconSrc: e(o.icon),
      title: o.name,
      close: n,
      rows: d,
      bars: u,
      lead: r ? FL_I18N.L("INVEST_FAILED_THE_COINS_ARE_WORTHLESS", { NAME: o.name }) : "",
      choices: [
        ...(t.bond || r ? [] : [[FL_I18N.L("INVEST_LIVE_CHART"), () => setTimeout(() => Et(o, () => Ne(t, n)), 50)]]),
        ...(p && !t.adv ? [[FL_I18N.L("INVEST_BUY_MORE_OF_THIS", { C: c }), () => setTimeout(() => Ee(p), 50)]] : []),
        ...("crypto" !== s || r
          ? []
          : [
              [FL_I18N.L("INVEST_COPY_WALLET_ADDRESS"), () => setTimeout(() => Xt(o, () => Ne(t, n)), 50)],
              [FL_I18N.L("INVEST_VIEW_SEED_PHRASE"), () => setTimeout(() => Qt(o, () => Ne(t, n)), 50)],
            ]),
        ...("crypto" !== s || r || t.adv
          ? []
          : [
              [
                FL_I18N.L("INVEST_SWAP_TO_ANOTHER_CRYPTO"),
                () =>
                  setTimeout(
                    () =>
                      (function (t, n) {
                        const a = z(),
                          o = X(t),
                          s = Q(t) / t.units,
                          i = J("crypto").filter(
                            (e) => e.id !== t.id && a.sec[e.id] && !a.sec[e.id].dead && a.sec[e.id].price > 0,
                          );
                        if (!i.length)
                          return notice(
                            FL_I18N.L("INVEST_SWAP"),
                            FL_I18N.L("INVEST_THERE_ARE_NO_OTHER_CRYPTOCURRENCIES"),
                            n,
                            !0,
                          );
                        const r = window.SIMSWAP && SIMSWAP.trail(t.id);
                        let c = () => t.units;
                        jCard({
                          tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
                          iconSrc: e(o.icon),
                          title: FL_I18N.L("INVEST_SWAP_2", { NAME: o.name }),
                          close: n,
                          lead: FL_I18N.L("INVEST_TRADE_SOME_OF_YOUR_FOR", { NAME: o.name, VALUE: r ? "<br><br>Moving stolen coins from one cryptocurrency to another makes them harder to trace." : "" }),
                          rows: [
                            [FL_I18N.L("INVEST_CURRENT_HOLDING"), `${je(t.units, o)} (${usd(Math.round(Q(t)))})`],
                            [FL_I18N.L("INVEST_EXCHANGE_FEE"), "0.5%"],
                            ...(r ? [[FL_I18N.L("INVEST_TRACEABILITY"), r]] : []),
                          ],
                          choices: [
                            [
                              FL_I18N.L("INVEST_SWAP_IT"),
                              () =>
                                (function (e, t, n, a) {
                                  const o = z(),
                                    s = X(e),
                                    i = k[n];
                                  if (!t)
                                    return notice(FL_I18N.L("SPEND_EVENTS_INVESTING"), FL_I18N.L("INVEST_YOU_DIDN_T_PICK_HOW_2"), a, !0);
                                  if (!i || !o.sec[n] || o.sec[n].dead)
                                    return notice(
                                      FL_I18N.L("INVEST_SWAP"),
                                      FL_I18N.L("INVEST_THAT_CRYPTOCURRENCY_IS_NOT_TRADING"),
                                      a,
                                      !0,
                                    );
                                  const r = t >= e.units - 0.005,
                                    c = r ? e.units : t;
                                  iosConfirm(
                                    FL_I18N.L("INVEST_CONFIRM_SWAP"),
                                    FL_I18N.L("INVEST_SWAP_FOR", { VALUE: r ? FL_I18N.L("INVEST_ALL_OF_YOUR") : (+(+c).toFixed(4)).toLocaleString("en-US"), TICK: s.tick || s.name, TICK_2: i.tick || i.name }),
                                    () => {
                                      const t = e.cost * (r ? 1 : c / e.units),
                                        { got: d } = He(e, r ? 1 : c / e.units),
                                        l = 0.995 * d,
                                        u = l / o.sec[n].price,
                                        p = Oe(i, u, t, !1, !0);
                                      window.SIMSWAP && SIMSWAP.moved(e.id, n, c, u),
                                        renderStats(),
                                        play("choice"),
                                        say(FL_I18N.L("INVEST_I_SWAPPED_FOR", { JE: je(c, s, !0), JE_2: je(u, i, !0) })),
                                        notice(
                                          FL_I18N.L("INVEST_SWAPPED"),
                                          FL_I18N.L("INVEST_YOU_SWAPPED_FOR", { JE: je(c, s, !0), JE_2: je(u, i, !0) }),
                                          a,
                                          !0,
                                          Pe([
                                            [FL_I18N.L("INVEST_SWAPPED_OUT"), `${je(c, s)} (${usd(d)})`],
                                            [FL_I18N.L("INVEST_EXCHANGE_FEE"), usd(Math.round(d - l))],
                                            [FL_I18N.L("INVEST_RECEIVED"), `${je(u, i)} (${usd(Math.round(l))})`],
                                            [FL_I18N.L("INVEST_NEW_HOLDING"), `${je(p.units, i)}`],
                                          ]),
                                        );
                                    },
                                  );
                                })(t, c(), document.getElementById("swapTo").value, n),
                              "dark",
                            ],
                          ],
                        }),
                          ev.querySelector(".jcw").classList.add("invc");
                        const d = ev.querySelector(".ev-btn");
                        d.insertAdjacentHTML(
                          "beforebegin",
                          `<label class="hr-lab">${FL_I18N.L("INVEST_SWAP_INTO")}</label><div class="hr-sel"><select id="swapTo">${i.map((e) => `<option value="${e.id}">${qe(e)}</option>`).join("")}</select></div>`,
                        );
                        const l = Number.isInteger(+(+t.units).toFixed(6)) ? 1 : 0.01,
                          u = 1 === l ? Math.round(t.units) : +(+t.units).toFixed(2),
                          p = (e) => (l < 1 ? "" + +e.toFixed(2) : e.toLocaleString("en-US"));
                        (c = Be(d, {
                          lab: FL_I18N.L("INVEST_SWAP_3", { TICK: o.tick || o.name }),
                          max: u,
                          step: l,
                          value: u,
                          fmt: p,
                          preview: (e) => {
                            const t = k[document.getElementById("swapTo").value],
                              n = e * s * 0.995;
                            return `<b>${FL_I18N.L("INVEST_YOU_GET")}</b> ${+(n / a.sec[t.id].price).toPrecision(6)} ${t.tick || t.name}<small>${FL_I18N.L("INVEST_WORTH_AFTER_THE_FEE", { USD: usd(Math.round(n)) })}</small>`;
                          },
                        })),
                          (document.getElementById("swapTo").onchange = () =>
                            document.getElementById("invRange").dispatchEvent(new Event("input")));
                      })(t, n),
                    50,
                  ),
              ],
            ]),
        [r ? FL_I18N.L("INVEST_WRITE_IT_OFF") : FL_I18N.L("INVEST_SELL_SOME_OF_IT"), () => setTimeout(() => ze(t, n), 50)],
      ],
    });
    const h = "crypto" === s && !r && window.SIMSWAP && SIMSWAP.trail(t.id);
    h &&
      ev
        .querySelector("table")
        .insertAdjacentHTML("beforeend", `<tr><td><b>${FL_I18N.L("INVEST_TRACEABILITY_2")}</b> ${h}</td></tr>`),
      ev.querySelector(".jcw").classList.add("invc"),
      t.bond || r || ev.querySelector(".ev-btn").insertAdjacentHTML("beforebegin", $e(a.sec[t.id].hist));
  }
  function ze(t, n) {
    const a = X(t),
      o = Z(t),
      s = Q(t) / t.units,
      i = { crypto: "cryptocurrency", bonds: "bonds", funds: FL_I18N.L("INVEST_FUND_SHARES") }[o] || "shares";
    let r = () => t.units;
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
      iconSrc: e(a.icon),
      title: a.name,
      close: n,
      lead: FL_I18N.L("INVEST_SELL_SOME_OF_YOUR_TODAY", { I: i, VALUE: t.adv ? "<br><br>This holding is managed by your advisor. Selling it takes the money out of their account." : "" }),
      rows: [
        [FL_I18N.L("INVEST_CURRENT_HOLDING"), `${je(t.units, a)} (${usd(Math.round(Q(t)))})`],
        Re(a),
        ...(t.bond ? [] : [[FL_I18N.L("INVEST_CURRENT_PRICE"), de(z().sec[t.id].price)]]),
      ],
      choices: [
        [
          FL_I18N.L("MILEV_RAIDERS_SELL_IT"),
          () =>
            (function (e, t, n) {
              z();
              const a = X(e);
              if (!t) return notice(FL_I18N.L("SPEND_EVENTS_INVESTING"), FL_I18N.L("INVEST_YOU_DIDN_T_PICK_HOW_3"), n, !0);
              const o = t >= e.units - 0.005,
                s = o ? e.units : t;
              iosConfirm(
                FL_I18N.L("INVEST_CONFIRM_SALE"),
                FL_I18N.L("INVEST_SELL_FOR", { VALUE: o ? FL_I18N.L("INVEST_ALL_OF_YOUR") : (+(+s).toFixed(4)).toLocaleString("en-US"), TICK: a.tick || a.name, VALUE_2: o ? " holding" : "", USD: usd(Math.round((Q(e) * s) / e.units)) }),
                () => We(e, s, o, n),
              );
            })(t, r(), n),
          "dark",
        ],
        [FL_I18N.L("INVEST_ASK_FOR_SOMEONE_S_OPINION"), () => setTimeout(() => nt(a, () => ze(t, n)), 50)],
      ],
    }),
      ev.querySelector(".jcw").classList.add("invc");
    const c = Number.isInteger(+(+t.units).toFixed(6)) ? 1 : 0.01,
      d = 1 === c ? Math.round(t.units) : +(+t.units).toFixed(2);
    r = Be(ev.querySelector(".ev-btn"), {
      lab: FL_I18N.L("INVEST_SELL", { TICK: a.tick || (a.kind ? "bonds" : "shares") }),
      max: d,
      step: c,
      value: d,
      fmt: (e) => (c < 1 ? "" + +e.toFixed(2) : e.toLocaleString("en-US")),
      preview: (e) => {
        const n = Math.min(1, e / t.units),
          a = Math.round(e * s),
          o = t.cost * n;
        return `<b>${FL_I18N.L("INVEST_PROCEEDS_2")}</b> ${usd(a)}<small>${FL_I18N.L("INVEST_COST_BASIS_REMOVED_2", { USD: usd(Math.round(o)), VALUE: a - o >= 0 ? "profit" : "loss", USD_2: usd(Math.abs(Math.round(a - o))) })}</small>`;
      },
    });
  }
  const qe = (e) => `${e.name}${e.tick ? ` (${e.tick})` : ""}`;
  function We(e, t, n, a) {
    const o = z(),
      s = X(e);
    {
      const { got: i, gain: r } = He(e, n ? 1 : t / e.units),
        c = Math.round(r);
      (state.money += i),
        (o.flow -= i),
        (o.realized += c),
        renderStats(),
        "crypto" === s.type && (o.cryptoReal = (o.cryptoReal || 0) + c),
        "crypto" === s.type && Ye("sold", s, t, i, i / Math.max(t, 1e-12)),
        "crypto" === s.type && window.SIMSWAP && SIMSWAP.cashed(s.id, t, i),
        say(
          n
            ? FL_I18N.L("INVEST_I_SOLD_OFF_MY_ENTIRE", { NAME: s.name, USD: usd(i) })
            : FL_I18N.L("INVEST_I_SOLD_FOR", { JE: je(t, s, !0), USD: usd(i) }),
        );
      const d = s.kind ? "bonds" : "crypto" === s.type ? "tokens" : "shares",
        l = c > 0 ? () => Ge(s, t, i, c, a) : a;
      notice(
        n ? FL_I18N.L("INVEST_I_M_OUT") : FL_I18N.L("INVEST_CASHING_OUT"),
        n
          ? FL_I18N.L("INVEST_YOU_SOLD_ALL_OF_YOUR", { NAME: s.name, D: d })
          : FL_I18N.L("INVEST_YOU_SOLD_OF_YOUR", { TO_LOCALE_STRING: (+(+t).toFixed(4)).toLocaleString("en-US"), NAME: s.name, D: d }),
        l,
        !0,
        Pe([
          [FL_I18N.L("INVEST_SOLD_AMOUNT"), `${je(t, s)} (${usd(i)})`],
          [FL_I18N.L("INVEST_COST_BASIS_REMOVED"), usd(Math.round(i - c))],
          [c >= 0 ? FL_I18N.L("INVEST_REALIZED_PROFIT") : FL_I18N.L("INVEST_REALIZED_LOSS"), usd(Math.abs(c))],
        ]),
      ),
        c > 0 && chaChing();
    }
  }
  const Ue = () => {
    const e = w.find((e) => e[0] === state.country);
    return e ? FL_I18N.L("INVEST_GOVERNMENT", { VALUE: "us" === e[0] ? FL_I18N.L("INVEST_AMERICAN") : e[1] }) : "government";
  };
  function Ge(n, a, o, s, i) {
    const r = Math.max(1, Math.round(s * t.taxRate)),
      c = n.kind ? "bond" : "crypto" === n.type ? "crypto" : "investment";
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
      iconSrc: e("taxes"),
      title: FL_I18N.L("SPEND_EVENTS_TAXES"),
      surprise: !0,
      lead: `${FL_I18N.L("INVEST_YOU_MADE_A_PROFIT_ON", { NAME: n.name, UE: Ue(), USD: usd(r) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [
        [FL_I18N.L("INVEST_SOLD_FOR"), usd(o)],
        [FL_I18N.L("INVEST_EARNINGS"), usd(s)],
        [FL_I18N.L("INVEST_TAX_DUE"), usd(r)],
      ],
      choices: [
        [
          FL_I18N.L("INVEST_REPORT_THE_SALE_AND_PAY"),
          () => {
            (state.money = Math.max(0, state.money - r)),
              renderStats(),
              say(FL_I18N.L("INVEST_I_REPORTED_MY_EARNINGS_AND", { C: c, USD: usd(r) })),
              ("crypto" === c && window.SIMSWAP && SIMSWAP.taxed(n.id, a, o)) || (i && i());
          },
        ],
        [
          FL_I18N.L("INVEST_DON_T_REPORT_THE_SALE"),
          () => {
            (z().evaded ||= []).push({ age: state.age, gain: s, tax: r, name: n.name, kind: c }),
              say(FL_I18N.L("INVEST_I_DECIDED_NOT_TO_REPORT", { C: c })),
              i && i();
          },
        ],
      ],
    });
  }
  const Ve = [
      "{n} expected to have a strong year",
      "Analysts bullish on {n}",
      "{n} unveils hot new product",
      "Insiders snapping up {n}",
      "Retail demand strengthens for {n}",
    ],
    Ke = [
      "Analysts question {n}'s outlook",
      "Analysts bearish on {n}",
      "{n} CEO under investigation",
      "Investors flee {n}",
      "Is the bubble about to burst for {n}?",
    ];
  function Xe(e) {
    const n = C(e, e.mYear, "news"),
      a = I(n, [
        ...e.order.stocks.filter((e) => k[e] && ee(k[e])).slice(0, 8),
        ...e.order.penny.filter((e) => k[e] && ee(k[e])).slice(0, 3),
        ...e.order.funds.slice(0, 4),
        ...e.coins.filter((t) => !e.sec[t].dead),
      ])
        .slice(0, 4)
        .map((a) => {
          const o = e.sec[a].next >= 0,
            s = n() < t.newsAccuracy === o ? 1 : -1;
          return {
            subj: a,
            dir: s,
            horizon: 1,
            rel: t.newsAccuracy,
            year: e.mYear,
            text: L(n, s > 0 ? Ve : Ke).replace("{n}", k[a].name),
          };
        }),
      o =
        e.stockHealth >= 60
          ? FL_I18N.L("INVEST_ECONOMISTS_PREDICT_A_STRONG_YEAR")
          : e.stockHealth <= 40
            ? FL_I18N.L("INVEST_RECESSION_FEARS_GRIP_THE_STOCK")
            : FL_I18N.L("INVEST_STOCK_MARKET_EXPECTED_TO_HOLD"),
      s =
        e.bondHealth >= 60
          ? FL_I18N.L("INVEST_GOVERNMENT_BOND_OUTLOOK_IMPROVES")
          : e.bondHealth <= 40
            ? FL_I18N.L("INVEST_GOVERNMENT_BOND_OUTLOOK_WEAKENS")
            : FL_I18N.L("INVEST_BOND_MARKETS_QUIET");
    e.news = {
      year: e.mYear,
      items: [
        { subj: "market", dir: e.stockHealth >= 50 ? 1 : -1, text: o },
        { subj: "bonds", dir: e.bondHealth >= 50 ? 1 : -1, text: s },
        ...a,
      ],
      bought: !1,
    };
  }
  const Ze = (e) => {
    const t = z().news,
      n = t && t.items.find((t) => t.subj === e);
    return n ? n.dir : 0;
  };
  const _e = (e) => () =>
      setTimeout(() => {
        screen.classList.add("open"), Le(e.type), Ee(e);
      }, 50),
    Qe = () => [
      ...aliveParents().map((e) => [e, `your ${e.role.toLowerCase()}, ${e.first}`]),
      ...(state.friends || []).map((e) => [e, FL_I18N.L("RELATIONSHIPS_AND_YOUR_FRIEND", { FIRST: e.first })]),
      ...(state.lovers || [])
        .filter((e) => e.main)
        .map((e) => [e, `your ${loverTitle(e).toLowerCase()}, ${e.first}`]),
    ],
    Je = [
      FL_I18N.L("INVEST_A_GUY_AT_THE_GYM"),
      FL_I18N.L("INVEST_YOUR_BARBER"),
      FL_I18N.L("INVEST_A_STRANGER_ON_THE_BUS"),
      FL_I18N.L("INVEST_YOUR_MAIL_CARRIER"),
      FL_I18N.L("INVEST_A_CRYPTO_BRO_AT_A"),
    ];
  function et(e) {
    const n = z(),
      a = `${e.id}|${n.mYear}`,
      o = (n.asked[a] ||= {});
    if (o.who) return o;
    const s = Qe(),
      i = C(n, n.mYear, "ask", e.id),
      r = s.length && i() < 0.8 ? L(i, s) : null,
      c = r ? r[1] : L(i, Je),
      d = r ? (r[0].finKnow ??= A(Math.random, t.friendAccuracy)) : 0.5,
      l = e.kind ? e.def < 0.04 : n.sec[e.id].next > 0;
    return Object.assign(o, { who: c, says: i() < d ? l : !l, conf: Math.round(A(i, [35, 95])) });
  }
  function tt(e, t) {
    return e.kind
      ? t
        ? FL_I18N.L("INVEST_BONDS_ARE_AS_SAFE_AS", { REPLACE: e.name.replace(/ Bond$/, "") })
        : FL_I18N.L("INVEST_IS_GOING_TO_DEFAULT_MARK", { REPLACE: e.name.replace(/ Bond$/, "") })
      : t
        ? FL_I18N.L("INVEST_IS_GOING_TO_THE_MOON", { NAME: e.name })
        : FL_I18N.L("INVEST_IS_ABOUT_TO_CRASH", { NAME: e.name });
  }
  function nt(t, n = () => Ee(t)) {
    const a = et(t);
    a.logged || ((a.logged = !0), say(FL_I18N.L("INVEST_I_ASKED_ABOUT", { REPLACE: a.who.replace(/^your/, "my"), NAME: t.name }))),
      jCard({
        tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
        iconSrc: e("opinion"),
        title: FL_I18N.L("MONEY_AND_OPINION"),
        lead: `${FL_I18N.L("INVEST_YOU_ASKED_ABOUT", { WHO: a.who, VALUE: a.who.includes(",") ? "," : "", NAME: t.name })}<br><br>${FL_I18N.L("INVEST_THEY_SAID", { TT: tt(t, a.says) })}`,
        bars: [[FL_I18N.L("SALON_SURGERY_CONFIDENCE"), a.conf]],
        choices: [["OK", () => setTimeout(n, 50)]],
      });
  }
  const at = [
      FL_I18N.L("INVEST_FORMER_HEDGE_FUND_ANALYST_WHO"),
      FL_I18N.L("INVEST_BUILT_A_CLIENT_LIST_ONE"),
      FL_I18N.L("INVEST_SWEARS_BY_LOW_COST_INDEX"),
      FL_I18N.L("INVEST_LOVES_A_GOOD_TURNAROUND_STORY"),
      FL_I18N.L("INVEST_CLAIMS_TO_HAVE_CALLED_THE"),
      FL_I18N.L("INVEST_NIGHT_SCHOOL_MBA_DAY_ONE"),
      FL_I18N.L("INVEST_THIRD_GENERATION_MONEY_MANAGER"),
      FL_I18N.L("INVEST_GOT_INTO_FINANCE_AFTER_WINNING"),
      FL_I18N.L("INVEST_READS_EVERY_ANNUAL_REPORT_COVER"),
      FL_I18N.L("INVEST_BELIEVES_CRYPTO_IS_THE_FUTURE"),
    ],
    ot = [
      FL_I18N.L("HOUSING_CARS_A_RETIRED_DENTIST"),
      FL_I18N.L("INVEST_TWO_PRO_BOWLERS"),
      FL_I18N.L("INVEST_A_MINOR_TV_CHEF"),
      FL_I18N.L("INVEST_A_LOCAL_CAR_DEALER"),
      FL_I18N.L("ROYALTY_AND_A_LOTTERY_WINNER"),
      FL_I18N.L("INVEST_A_FAMOUS_MAGICIAN"),
      FL_I18N.L("INVEST_THREE_ORTHODONTISTS"),
      FL_I18N.L("INVEST_A_REALITY_SHOW_RUNNER_UP"),
      FL_I18N.L("INVEST_A_POP_STAR_S_ACCOUNTANT"),
      FL_I18N.L("INVEST_A_MINOR_LEAGUE_COACH"),
      FL_I18N.L("INVEST_A_CAT_FOOD_HEIRESS"),
      FL_I18N.L("INVEST_A_WEATHER_ANCHOR"),
    ],
    st = (e) => (e.risk < 0.35 ? FL_I18N.L("INVEST_CONSERVATIVE") : e.risk > 0.68 ? FL_I18N.L("INVEST_AGGRESSIVE") : FL_I18N.L("INVEST_BALANCED"));
  function it() {
    const e = z();
    if (e.cands && e.cands.age === state.age) return e.cands.list;
    const n = C(e, e.mYear, "cands", state.age),
      a = Array.from({ length: t.candidates }, (e, a) => {
        const o = person(30, 64),
          s = n(),
          i = n(),
          r = B(n, 2, Math.max(3, o.age - 24)),
          c = clamp(Math.round(60 * s + Math.min(20, r) + 12 * T(n))),
          d =
            ((l = t.feeRange[0] + ((t.feeRange[1] - t.feeRange[0]) * clamp(c + B(n, -15, 15))) / 100),
            Math.round(100 * l) / 100);
        var l;
        const u = Math.round(localPrice([1e3, 5e3, 1e4, 25e3, 5e4][Math.min(4, Math.floor(c / 21))]));
        return {
          id: `${state.age}-${a}`,
          p: {
            first: o.first,
            last: o.last,
            g: o.g,
            look: o.look,
            ageOffset: o.age - state.age,
            rel: B(n, 45, 75),
          },
          skill: s,
          risk: i,
          exp: r,
          rep: c,
          fee: d,
          min: u,
          style: st({ risk: i }),
          bio: L(n, at),
          clients: I(n, ot).slice(0, 3),
        };
      });
    return (e.cands = { age: state.age, list: a }), a;
  }
  const rt = (e) => state.age + e.p.ageOffset,
    ct = (e, t = te()) => npcFace(t.p.look, t.p.g, rt(t), moodOf(t.p.rel), e),
    dt = (e) => ("f" === e.p.g ? "her" : "him"),
    lt = (e) => ("f" === e.p.g ? "she" : "he"),
    ut = (e) => FL_I18N.L("INVEST_AND", { CLIENTS: e.clients[0], CLIENTS_2: e.clients[1], CLIENTS_3: e.clients[2] });
  function pt() {
    if (ve()) return;
    if (te()) return St(Me);
    const t = it();
    (sTitle.textContent = FL_I18N.L("INVEST_FINANCIAL_ADVISORS")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = Me),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("INVEST_AVAILABLE_THIS_YEAR")}</div>` +
        t
          .map(
            (e, t) =>
              `<div class="row" data-cand="${t}"><i class="cand-f" data-cf="${t}"></i><div class="t"><b>${e.p.first} ${e.p.last} <em>(${e.style})</em></b>${ye(FL_I18N.L("CRIME_AND_REPUTATION"), e.rep, "#2ea043")}<span>${FL_I18N.L("INVEST_COMMISSION_YRS_EXPERIENCE", { ROUND: Math.round(100 * e.fee), EXP: e.exp })}</span></div>${CHEV}</div>`,
          )
          .join("")),
      sList.querySelectorAll("i.cand-f").forEach((e) => {
        const n = t[+e.dataset.cf];
        e.replaceWith(npcFace(n.p.look, n.p.g, state.age + n.p.ageOffset, "happy", "face"));
      }),
      sList.querySelectorAll("[data-cand]").forEach(
        (n) =>
          (n.onclick = () => {
            play("choice"),
              (function (t) {
                const n = `${t.p.first} ${t.p.last}`;
                jCard({
                  tag: FL_I18N.L("INVEST_ADVISOR"),
                  person: { name: n, look: t.p.look, g: t.p.g, age: state.age + t.p.ageOffset },
                  iconSrc: e("advisor"),
                  title: FL_I18N.L("INVEST_CANDIDATE"),
                  close: pt,
                  lead: `"${t.bio}"`,
                  rows: [
                    [FL_I18N.L("GAME_HTML_AGE"), state.age + t.p.ageOffset],
                    [FL_I18N.L("INVEST_EXPERIENCE"), FL_I18N.L("INVEST_YEARS", { EXP: t.exp })],
                    [FL_I18N.L("INVEST_INVESTMENT_STYLE"), t.style],
                    [FL_I18N.L("JOBS_AND_COMMISSION"), FL_I18N.L("INVEST_OF_NET_REALIZED_GAINS", { ROUND: Math.round(100 * t.fee) })],
                    [FL_I18N.L("INVEST_MINIMUM_BALANCE"), usd(t.min)],
                    [FL_I18N.L("INVEST_CLIENTS"), FL_I18N.L("INVEST_AND", { CLIENTS: t.clients[0], CLIENTS_2: t.clients[1], CLIENTS_3: t.clients[2] })],
                  ],
                  bars: [[FL_I18N.L("CRIME_AND_REPUTATION"), t.rep]],
                  choices: [
                    [
                      FL_I18N.L("INVEST_HIRE", { FIRST: t.p.first }),
                      () =>
                        setTimeout(
                          () =>
                            (function (e) {
                              const t = "f" === e.p.g ? "she" : "he";
                              iosConfirm(
                                FL_I18N.L("INVEST_HIRE_ADVISOR"),
                                FL_I18N.L("INVEST_CHARGES_OF_THE_NET_PROFITS", { FIRST: e.p.first, ROUND: Math.round(100 * e.fee), T: t, FIRST_2: e.p.first, USD: usd(e.min) }),
                                () => ht({ c: e, first: !0 }),
                              );
                            })(t),
                          50,
                        ),
                      "dark",
                    ],
                  ],
                }),
                  ev.querySelector(".jcw").classList.add("invc");
              })(t[+n.dataset.cand]);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function ht({ c: e, first: t }) {
    const n = e || te(),
      a = `${n.p.first} ${n.p.last}`,
      o = t ? n.min : 1,
      s = Math.floor(state.money);
    if (s < o)
      return notice(
        FL_I18N.L("JOBS_AND_NOT_ENOUGH"),
        t
          ? FL_I18N.L("INVEST_ONLY_TAKES_CLIENTS_WITH_AT", { FIRST: n.p.first, USD: usd(o) })
          : FL_I18N.L("RELATIONSHIPS_AND_YOU_DON_T_HAVE_ANY"),
        t ? pt : null,
        !0,
      );
    let i = () => 0;
    jCard({
      tag: t ? FL_I18N.L("INVEST_ADVISOR") : FL_I18N.L("JOBS_FINANCIAL_ADVISOR"),
      person: { name: a, look: n.p.look, g: n.p.g, age: state.age + n.p.ageOffset },
      iconSrc: "emoji/1f91d.png",
      title: FL_I18N.L("JOBS_FINANCIAL_ADVISOR"),
      close: t ? pt : () => St(),
      lead: FL_I18N.L("INVEST_HOW_MUCH_MONEY_DO_YOU", { FIRST: n.p.first }),
      choices: [
        [
          FL_I18N.L("INVEST_GIVE_IT_TO") + ("f" === n.p.g ? "her" : "him"),
          () => {
            const a = i();
            if (a < o) return notice(FL_I18N.L("INVEST_TOO_LITTLE"), FL_I18N.L("INVEST_NEEDS_AT_LEAST", { FIRST: n.p.first, USD: usd(o) }), null, !0);
            t
              ? (function (e, t) {
                  const n = z();
                  (n.cands.list = n.cands.list.filter((t) => t !== e)),
                    (n.adv = {
                      ...e,
                      since: state.age,
                      cash: 0,
                      lossCarry: 0,
                      feesPaid: 0,
                      auto: 0,
                      gainsYear: 0,
                      ledger: [],
                      warn: 0,
                      lowYears: 0,
                      opinion: null,
                    }),
                    (n.adv.p.seenAt = state.age),
                    say(
                      FL_I18N.L("INVEST_I_HIRED_AS_MY_FINANCIAL", { FIRST: e.p.first, LAST: e.p.last, VALUE: "f" === e.p.g ? "her" : "him", USD: usd(t) }),
                    ),
                    mt(t, !0);
                })(e, a)
              : mt(a);
          },
          "dark",
        ],
      ],
    }),
      (i = Be(ev.querySelector(".ev-btn"), {
        lab: FL_I18N.L("RELATIONSHIPS_AND_AMOUNT"),
        max: s,
        step: 1,
        value: Math.max(o, Math.round(s / 2)),
        fmt: (e) => usd(e),
        preview: (e) => `<b>${FL_I18N.L("INVEST_TO_INVEST")}</b> ${usd(e)}<small>${FL_I18N.L("INVEST_STAYS_IN_YOUR_BANK_ACCOUNT", { USD: usd(s - e) })}</small>`,
      }));
  }
  function mt(e, t) {
    const n = z(),
      a = n.adv;
    (state.money -= e),
      (a.cash += e),
      (n.flow += e),
      renderStats(),
      wt(n, a),
      t || say(FL_I18N.L("INVEST_I_GAVE_MY_FINANCIAL_ADVISOR", { FIRST: a.p.first, USD: usd(e) })),
      chaChing(),
      notice(FL_I18N.L("INVEST_INVESTED"), FL_I18N.L("INVEST_INVESTED_ON_YOUR_BEHALF", { FIRST: a.p.first, USD: usd(e) }), () => St(), !0, Pe(Mt(n, a)));
  }
  function ft() {
    const t = z(),
      n = t.adv,
      a = Math.floor(ce());
    if (a < 1)
      return notice(FL_I18N.L("INVEST_NOTHING_TO_WITHDRAW"), FL_I18N.L("INVEST_ISN_T_MANAGING_ANY_MONEY", { FIRST: n.p.first }), () => St(), !0);
    let o = () => 0;
    jCard({
      tag: FL_I18N.L("JOBS_FINANCIAL_ADVISOR"),
      person: { name: `${n.p.first} ${n.p.last}`, look: n.p.look, g: n.p.g, age: rt(n) },
      iconSrc: e("advisor"),
      title: FL_I18N.L("MILEV_DELTA_WITHDRAW"),
      close: () => St(),
      lead: FL_I18N.L("INVEST_HOW_MUCH_DO_YOU_WANT", { FIRST: n.p.first, AT: At(lt(n)) }),
      choices: [
        [
          FL_I18N.L("INVEST_WITHDRAW_IT"),
          () => {
            const e = o();
            e &&
              (function (e, t, n) {
                let a = n - Math.min(t.cash, n);
                if (((t.cash -= n - a), a > 0)) {
                  const n = e.hold.filter((e) => e.adv),
                    o = n.reduce((e, t) => e + Q(t), 0),
                    s = Math.min(1, a / o);
                  n.forEach((n) => {
                    const { got: a, gain: o } = He(n, s);
                    (t.cash += a), (t.gainsYear += o), (e.realized += o);
                  });
                  const i = Math.min(t.cash, a);
                  t.cash -= i;
                }
                (state.money += n),
                  (e.flow -= n),
                  renderStats(),
                  say(FL_I18N.L("INVEST_I_WITHDREW_FROM_MY_MANAGED", { USD: usd(n) })),
                  notice(
                    FL_I18N.L("INVEST_WITHDRAWN"),
                    FL_I18N.L("INVEST_SENT_BACK_TO_YOUR_BANK", { FIRST: t.p.first, USD: usd(n) }),
                    () => St(),
                    !0,
                  );
              })(t, n, e);
          },
          "dark",
        ],
      ],
    }),
      (o = Be(ev.querySelector(".ev-btn"), {
        lab: FL_I18N.L("RELATIONSHIPS_AND_AMOUNT"),
        max: a,
        step: 1,
        value: Math.round(a / 2),
        fmt: (e) => usd(e),
        preview: (e) => `<b>${FL_I18N.L("INVEST_TO_YOU")}</b> ${usd(e)}<small>${FL_I18N.L("INVEST_STAYS_INVESTED", { USD: usd(a - e) })}</small>`,
      }));
  }
  const yt = { stocks: ["stocks", "penny"], funds: ["funds"], crypto: ["crypto"] },
    vt = (e, n) => (n ? Math.min(0.75, 0.15 + 0.6 * e.skill ** 1.2) : 0.05 + t.advUpside * e.skill ** 1.2),
    gt = (e) => Math.max(0, Math.min(0.85, 0.9 - 1.4 * e.skill)),
    bt = (e) => 0.08 * Math.max(0, 0.5 - e.skill);
  function $t(e, n, a) {
    const o = e.sec[a.id],
      s = C(e, e.mYear, "see", n.id, a.id),
      i = Math.max(-1, Math.min(t.advUpCap, o.next)),
      r = s() < vt(n, o.next <= -0.3),
      c = s() < gt(n);
    return { see: r, flip: c, view: r ? (c ? -i : i) : null };
  }
  function kt(e, n) {
    const a = C(e, e.mYear, "adv", n.id, n.style),
      o = n.skill,
      s = t.styles[n.style],
      i = {},
      r = {},
      c = (t) => {
        const s = e.sec[t.id],
          i = $t(e, n, t);
        i.see && (r[t.id] = i);
        return (
          (i.see ? 1.5 * i.view : Math.max(-1, Math.min(2, s.last)) * (0.6 - 0.4 * o) + 0.25 * Ze(t.id) * o) -
          s.vol * (1 - n.risk) * 0.3 +
          T(a) * (1.1 - o) * 0.45
        );
      };
    Object.entries(yt).forEach(([e, t]) => {
      const a = t
          .flatMap((e) => ("penny" === e && n.risk < 0.6 ? [] : J(e)))
          .map((e) => [e, c(e)])
          .sort((e, t) => t[1] - e[1]),
        r = a.slice(
          0,
          Math.min(
            a.length,
            ((d = e), Math.max(1, Math.round(("stocks" === d ? 1.5 : 0.8) + 2 * o + (1 - n.risk)))),
          ),
        );
      var d;
      r.forEach(([t]) => (i[t.id] = s[e] / r.length));
    });
    const d = [...e.bonds]
      .map((e) => [e, e.cpn * (0.5 + n.risk) - e.def * (2 + 8 * o) + 0.01 * T(a) * (1.1 - o)])
      .sort((e, t) => t[1] - e[1])
      .slice(0, o > 0.5 ? 2 : 1);
    return (
      e.hold
        .filter((e) => e.adv && !e.bond)
        .forEach((t) => {
          const a = $t(e, n, k[t.id]);
          a.see && a.view <= -0.3 && (delete i[t.id], (r[t.id] = a));
        }),
      { secs: i, bonds: d.map(([e]) => e), bondShare: s.bonds, seen: r }
    );
  }
  function wt(e, t) {
    const n = kt(e, t),
      a = ce();
    let o = [];
    e.hold
      .filter((e) => e.adv && !e.bond)
      .forEach((s) => {
        const i = (n.secs[s.id] || 0) * a,
          r = Q(s);
        if (e.sec[s.id].dead || r <= i + 1) return;
        const { got: c, gain: d } = He(s, i <= 0 ? 1 : (r - i) / r);
        (t.cash += c), (t.gainsYear += d), (e.realized += d);
        const l = n.seen[s.id];
        i <= 0 &&
          c > 0 &&
          o.push(
            l && l.view <= -0.3 && !l.flip
              ? FL_I18N.L("INVEST_PULLED_OUT_OF_AHEAD_OF", { NAME: k[s.id].name, VALUE: e.sec[s.id].next <= -0.99 ? FL_I18N.L("INVEST_ITS_COLLAPSE") : "a crash" })
              : `sold ${k[s.id].name}`,
          );
      });
    const s = (function (e, t) {
      const n = t.gainsYear - t.lossCarry;
      let a = 0;
      n > 0
        ? ((a = Math.round(Math.min(t.cash, n * t.fee))), (t.cash -= a), (t.feesPaid += a), (t.lossCarry = 0))
        : (t.lossCarry = -n);
      (t.gainsYear || a) &&
        t.ledger.push({
          age: state.age,
          gains: Math.round(t.gainsYear),
          carried: Math.round(t.lossCarry),
          rate: t.fee,
          fee: a,
        });
      return (t.ledger = t.ledger.slice(-12)), (t.gainsYear = 0), (e.feeYear = (e.feeYear || 0) + a), a;
    })(e, t);
    Object.entries(n.secs).forEach(([s, i]) => {
      const r = k[s],
        c = _(s, !0)[0],
        d = c ? Q(c) : 0,
        l = Math.min(t.cash, Math.floor(i * a - d));
      l < 1 ||
        ((t.cash -= l),
        Oe(r, (l / e.sec[s].price) * (1 - bt(t)), l, !0),
        c ||
          o.push(
            n.seen[s] && n.seen[s].view >= 0.5 && !n.seen[s].flip
              ? FL_I18N.L("INVEST_MOVED_MONEY_INTO", { NAME: r.name })
              : `bought ${r.name}`,
          ));
    });
    const i = e.hold.filter((e) => e.adv && e.bond).reduce((e, t) => e + Q(t), 0),
      r = Math.round(N(e));
    let c = Math.min(t.cash, n.bondShare * a - i);
    return (
      n.bonds.forEach((e, a) => {
        const s = Math.floor(c / (n.bonds.length - a) / r);
        s < 1 || ((t.cash -= s * r), (c -= s * r), Oe(e, s, s * r, !0), o.push(FL_I18N.L("INVEST_BOUGHT_S", { NAME: e.name })));
      }),
      { notes: o, fee: s }
    );
  }
  function Mt(e, t) {
    const n = ce() || 1,
      a = { Stocks: 0, Funds: 0, Bonds: 0, Crypto: 0 };
    return (
      e.hold
        .filter((e) => e.adv)
        .forEach((e) => {
          const t = Z(e);
          a["bonds" === t ? FL_I18N.L("INVEST_BONDS") : "crypto" === t ? FL_I18N.L("SPEND_EVENTS_CRYPTO") : "funds" === t ? FL_I18N.L("INVEST_FUNDS") : FL_I18N.L("TIMBER_METALS_STOCKS")] += Q(e);
        }),
      [
        [FL_I18N.L("INVEST_MANAGED_VALUE"), usd(Math.round(n))],
        ...Object.entries(a).map(([e, t]) => [e, `${Math.round((t / n) * 100)}%`]),
        [FL_I18N.L("GAME_HTML_CASH"), usd(Math.round(t.cash))],
      ]
    );
  }
  let xt = null;
  function St(n) {
    const a = z().adv;
    if (!a) return Me();
    n && (xt = n);
    const o = dt(a),
      s = `${a.p.first} ${a.p.last}`,
      i = rt(a),
      r = () => St();
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("INVEST_ADVISOR_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = xt || Me);
    const c = (e, t, n, a) =>
      `<div class="row sm" data-a="${e}"><img src="${t}"><div class="t"><b>${n}</b><span>${a}</span></div>${DOTS}</div>`;
    (sList.innerHTML =
      `<div class="row" data-a="prof"><i class="adv-f"></i><div class="t"><b>${s} <em>${FL_I18N.L("INVEST_FINANCIAL_ADVISOR_2")}</em></b>${ye(FL_I18N.L("WAR_AND_RELATIONSHIP"), a.p.rel)}${ye(FL_I18N.L("CRIME_AND_REPUTATION"), a.rep, "#2ea043")}</div>${DOTS}</div>
       <div class="sec">${FL_I18N.L("INVEST_PROFESSIONAL")}</div>` +
      c("invest", e("investments"), FL_I18N.L("FAMILY_EVENTS_INVEST"), FL_I18N.L("INVEST_GIVE_MONEY_TO_INVEST", { O: o })) +
      c("withdraw", "emoji/1f4b8.png", FL_I18N.L("MILEV_DELTA_WITHDRAW"), FL_I18N.L("INVEST_TAKE_MONEY_OUT_MANAGED", { USD: usd(Math.round(ce())) })) +
      c("perf", "emoji/1f4c8.png", FL_I18N.L("INVEST_DISCUSS_PERFORMANCE"), FL_I18N.L("INVEST_SEE_HOW_S_DOING", { VALUE: "her" === o ? "she" : "he" })) +
      c("risk", "emoji/1f3b2.png", FL_I18N.L("INVEST_RISK_PREFERENCE"), FL_I18N.L("INVEST_CURRENTLY", { STYLE: a.style })) +
      c(
        "auto",
        "emoji/1f501.png",
        FL_I18N.L("INVEST_AUTOMATIC_CONTRIBUTIONS"),
        a.auto ? FL_I18N.L("INVEST_OF_YOUR_BANK_BALANCE_EACH", { ROUND: Math.round(100 * a.auto) }) : FL_I18N.L("INVEST_OFF"),
      ) +
      c("opinion", e("opinion"), FL_I18N.L("MONEY_AND_OPINION"), FL_I18N.L("INVEST_ASK_ABOUT_AN_INVESTMENT", { O: o })) +
      c("fire", "love/exes.png", FL_I18N.L("MILEV_RANGERS_FIRE"), FL_I18N.L("INVEST_FIRE", { O: o })) +
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      relActRows(
        o,
        state.age >= 18 && i >= 18 ? [["hookup", "occ/cw-hookup.png", FL_I18N.L("WAR_AND_HOOK_UP"), FL_I18N.L("INVEST_HOOK_UP_WITH", { O: o })]] : [],
      )),
      sList.querySelector("i.adv-f").replaceWith(ct("face")),
      (sList.scrollTop = 0);
    const d = { role: FL_I18N.L("JOBS_FINANCIAL_ADVISOR"), name: s, g: a.p.g, age: i },
      l = {
        prof: () =>
          (function (e) {
            const t = (e, t) => `<tr><td><b>${e}:</b> ${t}</td></tr>`,
              n = (e, t) =>
                `<b>${e}</b><i><u style="width:${Math.max(t, 1)}%;background:${barCol(t)}"></u></i>`;
            (ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>
      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${e.p.first} ${e.p.last}</span><span class="kind">${FL_I18N.L("INVEST_ADVISOR")}</span></div>
      <h4><img src="act/profile.png"><span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
      <table class="prof"><tbody>${t(FL_I18N.L("WAR_AND_RELATIONSHIP"), FL_I18N.L("JOBS_FINANCIAL_ADVISOR"))}${t(FL_I18N.L("GAME_HTML_AGE"), rt(e))}${t(FL_I18N.L("ACTING_YEARS_OF_EXPERIENCE"), e.exp + (state.age - e.since))}${t(FL_I18N.L("INVEST_YEARS_WITH_YOU"), state.age - e.since)}
        ${t(FL_I18N.L("JOBS_AND_COMMISSION"), `${(100 * e.fee).toFixed(1)}%`)}${t(FL_I18N.L("INVEST_INVESTMENT_STYLE"), e.style)}${t(FL_I18N.L("ACTING_FAMOUS_CLIENTS"), ut(e))}</tbody></table>
      <div class="ev-bars">${n(FL_I18N.L("WAR_AND_RELATIONSHIP"), e.p.rel)}${n(FL_I18N.L("CRIME_AND_REPUTATION"), e.rep)}</div>`),
              ev.querySelector(".ev-av").replaceWith(ct("ev-av", e)),
              (ev.style.overflow = "visible"),
              (document.getElementById("propX").onclick = () => {
                evWrap.classList.remove("open"), (ev.style.overflow = "");
              }),
              evWrap.classList.add("open");
          })(a),
        invest: () => ht({}),
        withdraw: ft,
        perf: () =>
          (function (e) {
            const t = z(),
              n = t.reports.filter((t) => t.age > e.since),
              a = n[n.length - 1],
              o = e.ledger[e.ledger.length - 1];
            jCard({
              tag: FL_I18N.L("INVEST_ADVISOR"),
              person: {
                name: `${e.p.first} ${e.p.last}`,
                look: e.p.look,
                g: e.p.g,
                age: rt(e),
                mood: moodOf(e.p.rel),
              },
              iconSrc: "emoji/1f4c8.png",
              title: FL_I18N.L("JOBS_AND_PERFORMANCE"),
              close: () => St(),
              lead: a
                ? FL_I18N.L("INVEST_LAST_YEAR_YOUR_WHOLE_PORTFOLIO", { LE: le(a.ret) })
                : FL_I18N.L("INVEST_GIVE_IT_A_YEAR_MARKETS"),
              rows: [
                ...Mt(t, e),
                [FL_I18N.L("INVEST_FEES_PAID_TOTAL"), usd(Math.round(e.feesPaid))],
                [FL_I18N.L("INVEST_REALIZED_GAINS_LAST"), o ? pe(o.gains) : "n/a"],
                [FL_I18N.L("INVEST_LOSSES_CARRIED_FORWARD"), usd(Math.round(e.lossCarry))],
                [FL_I18N.L("INVEST_FEE_RATE"), FL_I18N.L("INVEST_OF_NET_REALIZED_GAINS_2", { TO_FIXED: (100 * e.fee).toFixed(1) })],
                [FL_I18N.L("INVEST_FEE_CHARGED_LAST"), o ? usd(o.fee) : usd(0)],
              ],
            }),
              ev.querySelector(".jcw").classList.add("invc");
          })(a),
        risk: () =>
          (function (e) {
            jCard({
              tag: FL_I18N.L("INVEST_ADVISOR"),
              person: { name: `${e.p.first} ${e.p.last}`, look: e.p.look, g: e.p.g, age: rt(e) },
              iconSrc: "emoji/1f3b2.png",
              title: FL_I18N.L("INVEST_RISK_PREFERENCE"),
              close: () => St(),
              lead: FL_I18N.L("INVEST_HOW_SHOULD_INVEST_YOUR_MONEY", { FIRST: e.p.first }),
              choices: Object.entries(t.styles).map(([t, n]) => [
                `${t} (${Math.round(100 * n.stocks)}/${Math.round(100 * n.funds)}/${Math.round(100 * n.bonds)}/${Math.round(100 * n.crypto)})`,
                () => {
                  if (t === e.style) return St();
                  e.style = t;
                  const { notes: n } = wt(z(), e);
                  say(
                    FL_I18N.L("INVEST_I_ASKED_MY_FINANCIAL_ADVISOR", { FIRST: e.p.first, TO_LOWER_CASE: t.toLowerCase() }).replace(
                      "balancedly",
                      "in a balanced way",
                    ),
                  ),
                    notice(
                      FL_I18N.L("INVEST_RISK_PREFERENCE"),
                      FL_I18N.L("INVEST_SWITCHED_YOUR_ACCOUNT_TO_A", { FIRST: e.p.first, TO_LOWER_CASE: t.toLowerCase(), VALUE: n.length ? ` and ${n.slice(0, 3).join(", ")}` : "" }),
                      () => St(),
                      !0,
                      Pe(Mt(z(), e)),
                    );
                },
              ]),
            });
          })(a),
        auto: () =>
          (function (e) {
            jCard({
              tag: FL_I18N.L("INVEST_ADVISOR"),
              iconSrc: "emoji/1f501.png",
              title: FL_I18N.L("INVEST_AUTOMATIC_CONTRIBUTIONS"),
              close: () => St(),
              lead: FL_I18N.L("INVEST_EACH_YEAR_MOVE_PART_OF", { FIRST: e.p.first, AT: At(lt(e)) }),
              choices: [
                [0, FL_I18N.L("INVEST_OFF")],
                [0.05, FL_I18N.L("INVEST_5_EACH_YEAR")],
                [0.1, FL_I18N.L("INVEST_10_EACH_YEAR")],
                [0.25, FL_I18N.L("INVEST_25_EACH_YEAR")],
              ].map(([t, n]) => [
                n,
                () => {
                  (e.auto = t),
                    say(
                      t
                        ? FL_I18N.L("INVEST_I_SET_UP_AUTOMATIC_CONTRIBUTIONS", { ROUND: Math.round(100 * t) })
                        : FL_I18N.L("INVEST_I_TURNED_OFF_AUTOMATIC_CONTRIBUTIONS"),
                    ),
                    St();
                },
              ]),
            });
          })(a),
        opinion: () =>
          (function (t) {
            const n = z();
            if (!t.opinion || t.opinion.year !== n.mYear) {
              const e = C(n, n.mYear, "advop", t.id),
                a = [...J("stocks"), ...J("funds"), ...J("crypto")],
                o = L(e, a),
                s = 0.5 + 0.35 * t.skill,
                i = n.sec[o.id].next > 0,
                r = e() < s ? i : !i,
                c =
                  "crypto" === o.type && e() < 0.35
                    ? FL_I18N.L("INVEST_DESPITE_HOW_MUCH_S_READ", { LT: lt(t), LT_2: lt(t) })
                    : L(
                        e,
                        r
                          ? [
                              FL_I18N.L("INVEST_LOOKS_UNDERVALUED_RIGHT_NOW", { NAME: o.name }),
                              FL_I18N.L("INVEST_D_BUY_IF_WERE_YOU", { LT: lt(t), NAME: o.name, LT_2: lt(t) }),
                              FL_I18N.L("INVEST_SHOULD_HAVE_A_STRONG_YEAR", { NAME: o.name }),
                            ]
                          : [
                              FL_I18N.L("INVEST_D_STAY_AWAY_FROM", { LT: lt(t), NAME: o.name }),
                              FL_I18N.L("INVEST_LOOKS_OVERPRICED", { NAME: o.name }),
                              FL_I18N.L("INVEST_IS_DUE_FOR_A_PULLBACK", { NAME: o.name }),
                            ],
                      );
              (t.opinion = {
                year: n.mYear,
                id: o.id,
                line: c,
                conf: Math.round(clamp(t.rep + B(e, -20, 15))),
              }),
                say(FL_I18N.L("INVEST_I_ASKED_MY_FINANCIAL_ADVISOR_2", { FIRST: t.p.first, NAME: o.name }));
            }
            const a = k[t.opinion.id];
            jCard({
              tag: FL_I18N.L("INVEST_ADVISOR"),
              person: { name: `${t.p.first} ${t.p.last}`, look: t.p.look, g: t.p.g, age: rt(t) },
              iconSrc: e("opinion"),
              title: FL_I18N.L("MONEY_AND_OPINION"),
              lead: `${FL_I18N.L("INVEST_YOU_ASKED_YOUR_FINANCIAL_ADVISOR", { FIRST: t.p.first, VALUE: "f" === t.p.g ? "her" : "his", VALUE_2: "crypto" === a.type ? FL_I18N.L("INVEST_BUYING_THE") + a.name + " cryptocurrency" : a.name })}<br><br>${FL_I18N.L("INVEST_SAID", { AT: At(lt(t)), LINE: t.opinion.line })}`,
              ok: () => St(),
            });
          })(a),
        fire: () =>
          (function (e) {
            iosConfirm(
              FL_I18N.L("INVEST_FIRE_ADVISOR"),
              FL_I18N.L("INVEST_FIRE_YOUR_MANAGED_HOLDINGS_STAY", { FIRST: e.p.first, USD: usd(Math.round(e.cash)) }),
              () => {
                Ct(z(), e),
                  say(FL_I18N.L("INVEST_I_FIRED_MY_FINANCIAL_ADVISOR", { FIRST: e.p.first, LAST: e.p.last })),
                  notice(
                    FL_I18N.L("WAR_AND_FIRED"),
                    FL_I18N.L("INVEST_YOU_FIRED_YOU_NOW_MANAGE", { FIRST: e.p.first }),
                    Me,
                    !0,
                  );
              },
            );
          })(a),
        hookup: () => hookUpWith(a.p, s, FL_I18N.L("INVEST_FINANCIAL_ADVISOR"), i),
        switch: () => confirmSwitch(a.p, i),
      };
    sList.querySelectorAll("[data-a]").forEach(
      (e) =>
        (e.onclick = () => {
          const t = e.dataset.a;
          if (
            (play("choice"),
            ["compliment", "talk", "gift", "time", "movie", "givemoney"].includes(t) &&
              (a.p.seenAt = state.age),
            l[t])
          )
            return l[t]();
          parentAction(a.p, t, r, d);
        }),
    ),
      screen.classList.add("open");
  }
  function Ct(e, t) {
    e.hold.forEach((e) => {
      delete e.adv;
    });
    const n = [];
    e.hold.forEach((e) => {
      const t = !e.bond && n.find((t) => !t.bond && t.id === e.id);
      t ? ((t.units += e.units), (t.cost += e.cost)) : n.push(e);
    }),
      (e.hold = n),
      (state.money += Math.round(t.cash)),
      (e.flow -= Math.round(t.cash)),
      (e.adv = null),
      renderStats();
  }
  const At = (e) => e.charAt(0).toUpperCase() + e.slice(1),
    Tt = {
      advisor: pt,
      news: function () {
        if (ve()) return;
        const t = Math.max(1, Math.round(2 * P())),
          n = z();
        if (!n.news.bought) {
          if (state.money < t) return notice(FL_I18N.L("INVEST_FINANCIAL_NEWS"), FL_I18N.L("INVEST_YOU_CAN_T_AFFORD_A"), null, !0);
          (state.money -= t),
            renderStats(),
            (n.news.bought = !0),
            say(FL_I18N.L("INVEST_I_PICKED_UP_A_NEWSPAPER"));
        }
        const a = n.news.items;
        jCard({
          tag: FL_I18N.L("INVEST_INVESTMENTS"),
          iconSrc: e("news"),
          title: FL_I18N.L("INVEST_FINANCIAL_NEWS"),
          close: !0,
          lead: FL_I18N.L("INVEST_TODAY_S_FINANCIAL_HEADLINES"),
          rows: a.map((e, t) => [FL_I18N.L("INVEST_HEADLINE", { VALUE: t + 1 }), e.text]),
          choices: [
            ...a
              .filter((e) => k[e.subj])
              .slice(0, 2)
              .map((e) => [FL_I18N.L("INVEST_LOOK_AT", { NAME: k[e.subj].name }), _e(k[e.subj])]),
            [FL_I18N.L("MAFIA_DONE"), () => {}],
          ],
        });
      },
      opinion: function () {
        if (ve()) return;
        const t = z(),
          n = [...J("stocks"), ...J("penny"), ...J("funds"), ...J("crypto")],
          a = L(C(t, t.mYear, "opinion"), n),
          o = et(a);
        o.logged || ((o.logged = !0), say(FL_I18N.L("INVEST_I_ASKED_FOR_INVESTMENT_ADVICE", { REPLACE: o.who.replace(/^your/, "my") }))),
          jCard({
            tag: FL_I18N.L("INVEST_INVESTMENTS"),
            iconSrc: e("opinion"),
            title: FL_I18N.L("MONEY_AND_OPINION"),
            close: !0,
            lead: `${FL_I18N.L("INVEST_YOU_ASKED_FOR_INVESTMENT_ADVICE", { WHO: o.who, VALUE: o.who.includes(",") ? "," : "" })}<br><br>${FL_I18N.L("INVEST_THEY_SAID", { TT: tt(a, o.says) })}`,
            bars: [[FL_I18N.L("SALON_SURGERY_CONFIDENCE"), o.conf]],
            choices: [[FL_I18N.L("INVEST_LOOK_AT", { NAME: a.name }), _e(a)]],
          });
      },
    },
    Lt = 365;
  document.getElementById("invLiveCss") ||
    document.head.insertAdjacentHTML(
      "beforeend",
      '<style id="invLiveCss">\n    .lv-up{animation:lvUp 1.1s ease}.lv-dn{animation:lvDn 1.1s ease}\n    @keyframes lvUp{0%{background:rgba(46,160,67,.35)}100%{background:transparent}}\n    @keyframes lvDn{0%{background:rgba(208,52,44,.35)}100%{background:transparent}}\n    .row .t i.pf{font-style:normal;display:inline;padding:0 2px;border-radius:4px}\n    .inv-live .inv-chart{margin:0}.inv-live .inv-chart svg{max-height:none!important;height:160px;width:100%}</style>',
    );
  const It = (e, t = e.price) =>
      FL_I18N.L("INVEST_LAST_YEAR_3", { DE: de(t), VALUE: e.prevDay ? ` · today ${ue(t / e.prevDay - 1)}` : "", UE: ue(e.last) }),
    Bt = (e, t) => {
      const n = (e.px || {})[t] || [];
      return n.length >= 2
        ? Ae(
            n.slice(-120),
            (e.day || 0) >= Lt
              ? FL_I18N.L("INVEST_MARKET_CLOSED_AGE_UP_TO")
              : FL_I18N.L("INVEST_LIVE_PRICE_DAY_365", { DAY: e.day || 0 }),
          )
        : `<div class="inv-ch-h" style="font-weight:700;opacity:.7">${FL_I18N.L("INVEST_LIVE_PRICE_CHART_STARTS_ON")}</div>`;
    };
  function Et(t, n) {
    const a = z(),
      o = a.sec[t.id],
      s = _(t.id)[0] || _(t.id, !0)[0],
      i = [
        [FL_I18N.L("HOUSING_CARS_PRICE"), `<span data-live="pp:${t.id}" data-v="${o.price}">${de(o.price)}</span>`],
        [FL_I18N.L("INVEST_TODAY"), `<span data-live="pd:${t.id}">${ue(o.prevDay ? o.price / o.prevDay - 1 : 0)}</span>`],
        [FL_I18N.L("TIMBER_METALS_THIS_YEAR"), `<span data-live="py:${t.id}">${ue(o.anchor ? o.price / o.anchor - 1 : 0)}</span>`],
      ];
    s &&
      i.push(
        [FL_I18N.L("INVEST_YOUR_HOLDING"), `<span data-live="hv:${s.uid}" data-v="${Q(s)}">${usd(Math.round(Q(s)))}</span>`],
        [FL_I18N.L("INVEST_UNREALIZED"), `<span data-live="hu:${s.uid}" data-v="${Q(s) - s.cost}">${pe(Q(s) - s.cost)}</span>`],
      );
    const r = _(t.id)[0];
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
      iconSrc: e(t.icon),
      title: FL_I18N.L("INVEST_LIVE", { NAME: t.name }),
      close: n,
      rows: i,
      lead: FL_I18N.L("INVEST_EVERY_5_SECONDS_IS_A_2"),
      choices: [
        ...(r
          ? [
              [
                FL_I18N.L("INVEST_SELL_ALL_NOW"),
                () => {
                  play("choice"),
                    setTimeout(
                      () =>
                        We(r, r.units, !0, () => {
                          screen.classList.add("open"), Se();
                        }),
                      50,
                    );
                },
                "dark",
              ],
            ]
          : []),
        [FL_I18N.L("WAR_AND_BACK"), () => setTimeout(n, 50)],
      ],
    }),
      ev.querySelector(".jcw").classList.add("invc"),
      ev
        .querySelector(".ev-btn")
        .insertAdjacentHTML(
          "beforebegin",
          `<div class="inv-live" data-live="pc:${t.id}">${Bt(a, t.id)}</div>`,
        );
  }
  const Pt = (e) => {
      const t = [...((e.open || 0) > 0 ? [Math.round(e.open)] : []), ...(e.dayVals || [])];
      return t.length >= 2
        ? Ae(
            t.slice(-120),
            (e.day || 0) >= Lt ? FL_I18N.L("INVEST_MARKET_CLOSED_AGE_UP_TO") : FL_I18N.L("INVEST_LIVE_DAY_365", { DAY: e.day || 0 }),
          )
        : `<div class="inv-ch-h" style="font-weight:700;opacity:.7">${FL_I18N.L("INVEST_LIVE_CHART_STARTS_ON_THE")}</div>`;
    },
    jt = (e, t) =>
      (e.day || 0) >= Lt
        ? `<b style="color:#f5b041">${FL_I18N.L("INVEST_MARKET_CLOSED_DAY_365_365")}</b> ${FL_I18N.L("INVEST_AGE_UP_TO_KEEP_TRADING")}`
        : e.day
          ? FL_I18N.L("INVEST_DAY_365_ON_THE_LAST", { DAY: e.day, PE: pe(e.dayGain || 0) })
          : t;
  function Rt(e, t) {
    if ((e.day || 0) >= Lt) return t ? null : Ot(e);
    const n = re(),
      a = Lt - (e.day || 0);
    $.forEach((t) => {
      const n = e.sec[t.id];
      if (!n || n.dead || !(n.price > 0)) return;
      n.anchor > 0 || ((n.anchor = n.price), (n.walk = 0));
      const o = Math.log(Math.max(0.02, 1 + (n.next || 0))),
        s = ((n.vol || 0.3) / Math.sqrt(Lt)) * 0.8,
        i = n.walk || 0,
        r = (o * (Lt - a + 1)) / Lt;
      n.prevDay = n.price;
      const c = a > 30 ? ("crypto" === t.type ? 0.004 : "penny" === t.type ? 0.002 : 0) : 0;
      if (!n.pd && c) {
        const e = Math.random();
        if (e < c) {
          let e = 1;
          for (; e < 14 && Math.random() < 0.75; ) e++;
          n.pd = {
            up: e,
            rate: 0.08 + 0.17 * Math.random(),
            down: rint(2, 5),
            drop: 0.25 + 0.3 * Math.random(),
          };
        } else if (e < 3 * c) {
          const e = Math.random() < 0.7 ? 1 : 2,
            t = 0.08 + 0.17 * Math.random(),
            a = rint(1, 3),
            o = 0.8 + 0.15 * Math.random();
          n.pd = { up: e, rate: t, down: a, drop: 1 - Math.pow(o / Math.pow(1 + t, e), 1 / a) };
        }
      }
      let d = 0;
      n.pd &&
        a > 1 &&
        (n.pd.up > 0
          ? (n.pd.up--, (d = Math.log(1 + n.pd.rate)))
          : n.pd.down > 0 && (n.pd.down--, (d = Math.log(1 - n.pd.drop))),
        n.pd.up || n.pd.down || delete n.pd);
      let l = a > 1 ? i + (o - i) / a + s * Y() * Math.sqrt((a - 1) / a) * (d ? 0.4 : 1) + d : o;
      a > 1 && !d && (l += 0.03 * (r - l)),
        (n.walk = Math.max(Math.min(0, o) - 3.5, Math.min(Math.max(0, o) + 3, l))),
        (n.price = Math.max("crypto" === t.type ? 1e-6 : 0.01, n.anchor * Math.exp(n.walk)));
    }),
      (e.day = (e.day || 0) + 1),
      (e.dayGain = re() - n);
    const o = (e.px ||= {}),
      s = (e) => +e.toPrecision(5);
    $.forEach((t) => {
      const n = e.sec[t.id];
      if (!n || n.dead || !(n.price > 0)) return;
      const a = (o[t.id] ||= [s(n.anchor || n.prevDay || n.price)]);
      a.push(s(n.price)), a.length > 120 && (o[t.id] = a.filter((e, t) => t % 2 == 0 || t === a.length - 1));
    }),
      (e.hold.length || ne()) &&
        ((e.dayVals ||= []).push(Math.round(re())),
        e.dayVals.length > 400 && (e.dayVals = e.dayVals.filter((e, t) => t % 2 == 0))),
      t || Ot(e);
  }
  function Ft(e, t, n) {
    const a = null != e.dataset.v ? +e.dataset.v : t;
    (e.dataset.v = t),
      e.classList.remove("lv-up", "lv-dn"),
      e.offsetWidth,
      Math.abs(t - a) > 1e-9 && e.classList.add(t > a ? "lv-up" : "lv-dn");
    const o = performance.now(),
      s = (i) => {
        const r = Math.min(1, (i - o) / 900),
          c = 1 - Math.pow(1 - r, 3);
        (e.innerHTML = n(a + (t - a) * c)), r < 1 && e.isConnected && requestAnimationFrame(s);
      };
    requestAnimationFrame(s);
  }
  function Ot(e) {
    [
      ...(screen.classList.contains("open") ? sList.querySelectorAll("[data-live]") : []),
      ...(evWrap.classList.contains("open") ? ev.querySelectorAll("[data-live]") : []),
    ].forEach((t) => {
      const [n, a] = t.dataset.live.split(":");
      if ("pp" !== n)
        if ("pd" !== n)
          if ("pc" !== n)
            if ("py" !== n) {
              if ("hv" === n || "hu" === n) {
                const o = e.hold.find((e) => String(e.uid) === a);
                if (!o || o.bond) return;
                const s = Q(o);
                return "hv" === n ? Ft(t, s, (e) => usd(Math.round(e))) : Ft(t, s - o.cost, (e) => pe(e));
              }
              if ("total" === n) return Ft(t, re(), (e) => `(${usd(Math.round(e))})`);
              if ("day" !== n)
                if ("chart" !== n)
                  if ("dayp" !== n) {
                    if ("yr" === n) return Ft(t, ae(e), (e) => pe(e));
                    if ("tp" === n) return Ft(t, oe(e), (e) => pe(e));
                    if ("h" === n) {
                      const n = e.hold.find((e) => String(e.uid) === a);
                      if (!n || n.bond) return;
                      const o = "port" === t.dataset.mode,
                        s = re() || 1;
                      return Ft(t, Q(n), (e) =>
                        o
                          ? `${usd(Math.round(e))} · ${Math.round((e / s) * 100)}% · ${pe(e - n.cost)}`
                          : `${usd(Math.round(e))} · ${ue(n.cost ? e / n.cost - 1 : 0)}`,
                      );
                    }
                    if ("p" === n) {
                      const n = e.sec[a];
                      if (!n || n.dead) return;
                      return Ft(t, n.price, (e) => It(n, e));
                    }
                  } else e.day && (t.innerHTML = jt(e, ""));
                else t.innerHTML = Pt(e);
              else t.innerHTML = jt(e, t.innerHTML);
            } else {
              const n = e.sec[a];
              n && (t.innerHTML = ue(n.anchor ? n.price / n.anchor - 1 : 0));
            }
          else t.innerHTML = Bt(e, a);
        else {
          const n = e.sec[a];
          n && (t.innerHTML = ue(n.prevDay ? n.price / n.prevDay - 1 : 0));
        }
      else {
        const n = e.sec[a];
        n && !n.dead && Ft(t, n.price, (e) => de(e));
      }
    });
  }
  setInterval(function () {
    const e = document.querySelector(".phone");
    !state.inv ||
      state.dead ||
      document.hidden ||
      !e ||
      e.classList.contains("picking") ||
      e.classList.contains("bl-locked") ||
      Rt(z());
  }, 5e3),
    ageBtnEl.addEventListener("click", () => {
      if (state.dead || !state.inv) return;
      2 !== state.inv.v && (state.inv.procAge ??= state.age - 1);
      const n = z();
      if (n.procAge === state.age) return;
      (n.procAge = state.age), n.mYear++, (n.day = 0), (n.dayGain = 0), (n.px = {});
      const a = n.open || 0,
        o = n.flow || 0,
        s = n.feeYear || 0,
        i = [],
        r = n.adv,
        d = Object.fromEntries(n.hold.filter((e) => !e.bond).map((e) => [e.uid, Q(e)]));
      $.forEach((e) => {
        const t = n.sec[e.id];
        if (t.dead) return void (t.last = 0);
        const a = t.anchor ?? t.price,
          o = Math.max(0, a * (1 + t.next));
        "crypto" === e.type &&
          ((t.state = t.nstate || t.state),
          ("failed" === t.state || o <= 0) && ((t.dead = !0), (t.price = 0))),
          (t.hist = [...t.hist, ...V(a, t.dead ? 0 : o, t.vol)].slice(
            "crypto" === e.type ? -720 : -60,
          )),
          (t.last = t.next),
          t.dead || (t.price = "crypto" === e.type ? Math.max(1e-6, o) : Math.max(0.01, o)),
          (t.anchor = t.price),
          (t.walk = 0),
          (t.prevDay = t.price),
          delete t.pd,
          t.dead &&
            n.hold
              .filter((t) => t.id === e.id)
              .forEach(() => i.push(FL_I18N.L("INVEST_FAILED_THOSE_COINS_ARE_NOW", { NAME: e.name })));
      });
      C(n, n.mYear, "mkt");
      H(n, !1),
        $.forEach((e) => {
          n.sec[e.id].next = n.sec[e.id].dead ? 0 : U(e, n, n.mYear + 1);
        }),
        q(n);
      let l = 0;
      [...n.hold].forEach((e) => {
        if (!e.bond) return;
        if (C(n, n.mYear, "def", e.uid)() < e.bond.def)
          return (
            n.hold.splice(n.hold.indexOf(e), 1),
            i.push(FL_I18N.L("INVEST_THE_DEFAULTED", { NAME: e.bond.name })),
            void say(FL_I18N.L("INVEST_THE_DEFAULTED_I_LOST_THE", { NAME: e.bond.name, USD: usd(Math.round(e.cost)) }))
          );
        const t = Math.round(e.units * D() * e.cpn),
          a = state.age >= e.mat,
          o = a ? e.units * D() : 0;
        e.adv && r ? (r.cash += t + o) : ((state.money += t + o), (l += t + o)),
          a &&
            (n.hold.splice(n.hold.indexOf(e), 1),
            e.adv || say(FL_I18N.L("INVEST_MY_MATURED_PAYING_BACK", { NAME: e.bond.name, USD: usd(o) })));
      }),
        l && say(FL_I18N.L("INVEST_MY_BONDS_PAID_ME", { USD: usd(l) }));
      const u = re() + l - a - o + s,
        p = n.hold
          .filter((e) => !e.bond && d[e.uid] > 0)
          .map((e) => ({ name: k[e.id].name, r: Q(e) / d[e.uid] - 1 })),
        h = p.length ? p.reduce((e, t) => (t.r > e.r ? t : e)) : null,
        m = p.length ? p.reduce((e, t) => (t.r < e.r ? t : e)) : null;
      K(n);
      let f = 0;
      if (r) {
        const { notes: e } = wt(n, r);
        e.length && i.push(`${r.p.first} ${e.slice(0, 3).join(", ")}.`),
          e
            .filter((e) => e.startsWith("pulled out"))
            .forEach((e) => say(FL_I18N.L("INVEST_MY_FINANCIAL_ADVISOR", { FIRST: r.p.first, E: e }))),
          r.auto &&
            state.money > 0 &&
            ((f = Math.floor(state.money * r.auto)),
            (state.money -= f),
            (r.cash += f),
            wt(n, r),
            say(FL_I18N.L("INVEST_I_AUTOMATICALLY_SENT_TO_MY", { USD: usd(f) }))),
          state.age - (r.p.seenAt ?? r.since) >= 2 && (r.p.rel = clamp(r.p.rel - rint(1, 4))),
          (r.lowYears = ce() < r.min ? r.lowYears + 1 : 0);
        const a = r.p.rel < t.resignRel || r.lowYears >= 2;
        if (a && r.warn) {
          const e = `${r.p.first} ${r.p.last}`;
          Ct(n, r),
            i.push(FL_I18N.L("INVEST_RESIGNED_AS_YOUR_ADVISOR_YOUR", { E: e })),
            say(FL_I18N.L("INVEST_MY_FINANCIAL_ADVISOR_QUIT", { E: e }));
        } else
          a
            ? ((r.warn = state.age),
              i.push(
                FL_I18N.L("INVEST_WARNED_THAT_MAY_DROP_YOU", { FIRST: r.p.first, LT: lt(r), VALUE: r.lowYears >= 2 ? " unless your balance gets back above " + usd(r.min) : "" }),
              ))
            : (r.warn = 0);
      }
      const y = n.feeYear || 0,
        v = re(),
        g = a + Math.max(0, o),
        b = [...(a > 0 ? [a] : []), ...(n.dayVals || []), v].map((e) => Math.round(e));
      n.dayVals = [];
      const w = {
        age: state.age,
        open: a,
        flow: o + f,
        gain: u,
        fees: y,
        paid: l,
        close: v,
        ret: g > 0 ? (u - y) / g : 0,
        best: h,
        worst: m,
        notes: i,
        path:
          b.length > 2
            ? b.filter(
                (e, t, n) => n.length <= 120 || t % Math.ceil(n.length / 120) == 0 || t === n.length - 1,
              )
            : null,
      };
      (n.open = v),
        (n.flow = 0),
        (n.feeYear = 0),
        (a > 0 || o > 0) &&
          (n.reports.push(w),
          (n.reports = n.reports.slice(-40)),
          say(
            u - y >= 0
              ? FL_I18N.L("INVEST_MY_INVESTMENT_PORTFOLIO_RETURNED_LAST", { LE: le(w.ret), USD: usd(Math.round(u - y)) })
              : FL_I18N.L("INVEST_MY_INVESTMENT_PORTFOLIO_LOST_LAST", { TO_FIXED: (100 * Math.abs(w.ret)).toFixed(1), USD: usd(Math.round(y - u)) }),
          ),
          h && h.r >= 1 && say(FL_I18N.L("INVEST_MY_INVESTMENT_ROSE", { NAME: h.name, ROUND: Math.round(100 * h.r) })),
          (n.hold.length || ne()) &&
            queuePopup(() => {
              state.dead || state.prison || Te(w);
            }));
      const M = (n.evaded || []).filter((e) => state.age - e.age <= 7);
      if (((n.evaded = M), M.length && !state.prison && chance(Math.min(0.6, 0.12 * M.length)))) {
        const t = M.reduce((e, t) => e + t.tax, 0),
          a = M.reduce((e, t) => e + t.gain, 0),
          o = M[0];
        (n.evaded = []),
          say(FL_I18N.L("INVEST_THE_GOVERNMENT_AUDITED_MY_FINANCES", { USD: usd(a) })),
          queuePopup(() => {
            state.dead ||
              state.prison ||
              jCard({
                tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
                iconSrc: e("taxes"),
                title: FL_I18N.L("INVEST_TAX_FRAUD"),
                lead: `${FL_I18N.L("INVEST_THE_AUDITED_YOUR_FINANCES_AND", { UE: Ue(), NAME: o.name, VALUE: M.length > 1 ? FL_I18N.L("INVEST_AND_OTHER_INVESTMENT", { VALUE: M.length - 1, VALUE_2: M.length > 2 ? "s" : "" }) : "" })}<br><br>${FL_I18N.L("INVEST_YOU_RE_BEING_CHARGED_WITH")}`,
                rows: [
                  [FL_I18N.L("INVEST_UNREPORTED_EARNINGS"), usd(a)],
                  [FL_I18N.L("INVEST_TAXES_OWED"), usd(t)],
                ],
                choices: [
                  [
                    FL_I18N.L("FIRST_DATE_UH_OH"),
                    () => {
                      (state.money = Math.max(0, state.money - t)), renderStats(), arrest(FL_I18N.L("CRIME_AND_TAX_EVASION"));
                    },
                  ],
                ],
              });
          });
      }
      window.investBrag && investBrag(n, oe(n)), window.cryptoRich && cryptoRich(n, ie(n), oe(n));
      const x = n.hold.filter((e) => !e.bond);
      window.investPressure &&
        investPressure(n, {
          value: x.reduce((e, t) => e + Q(t), 0),
          cost: x.reduce((e, t) => e + t.cost, 0),
          ret: w.ret,
          sell: Ce,
        }),
        renderStats();
    });
  const Ht = window.openAssets;
  window.openAssets = function () {
    const t = Ht.apply(this, arguments);
    if ("ASSETS" !== sTitle.textContent) return t;
    const n = sList.querySelector('[data-soon="Zoo"]'),
      a = `<div class="row" id="invRow"><img src="${"1800s" === state.era ? "mining/gold-bars.png" : e("investments")}"><div class="t"><b>${FL_I18N.L("INVEST_INVESTMENTS")}</b><span>${"1800s" === state.era ? (state.birthYear + state.age >= 1900 ? FL_I18N.L("INVEST_STOCKS_GOLD_AND_SILVER") : FL_I18N.L("INVEST_GOLD_AND_SILVER_COINS_AND")) : FL_I18N.L("INVEST_MANAGE_YOUR_INVESTMENT_PORTFOLIO")}</span></div>${CHEV}</div>`;
    return (
      n ? n.insertAdjacentHTML("afterend", a) : sList.insertAdjacentHTML("afterbegin", a),
      (document.getElementById("invRow").onclick = () => {
        if ((play("choice"), "1800s" === state.era && window.openMetals)) return openMetals();
        Me();
      }),
      state.age < 13 &&
        !(state.inv && state.inv.hold && state.inv.hold.length) &&
        window.lockAssetRow &&
        lockAssetRow(document.getElementById("invRow")),
      t
    );
  };
  const Yt = window.openRelationships;
  window.openRelationships = function () {
    const e = Yt.apply(this, arguments),
      t = state.inv && state.inv.adv;
    if (!t || "RELATIONSHIPS" !== sTitle.textContent) return e;
    const n = `<div class="sec">${FL_I18N.L("INVEST_PROFESSIONALS")}</div><div class="row sm" id="relAdv"><i class="adv-rf"></i><div class="t"><b>${t.p.first} ${t.p.last} <em>${FL_I18N.L("INVEST_FINANCIAL_ADVISOR_2")}</em></b>${ye(FL_I18N.L("WAR_AND_RELATIONSHIP"), t.p.rel)}</div>${CHEV}</div>`,
      a = document.getElementById("spendAll");
    return (
      a ? a.insertAdjacentHTML("beforebegin", n) : sList.insertAdjacentHTML("beforeend", n),
      sList.querySelector("i.adv-rf").replaceWith(ct("face", t)),
      (document.getElementById("relAdv").onclick = () => {
        play("choice"), St(window.openRelationships);
      }),
      e
    );
  };
  const Dt = () => (state.inv ? re() : 0);
  const Nt = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",
    zt = "qpzry9x8gf2tvdw0s3jn54khce6mua7l",
    qt = "0123456789abcdef",
    Wt = (e, t) => Array.from({ length: t }, () => e[Math.floor(Math.random() * e.length)]).join("");
  function Ut(e) {
    const t = (state.wallets ||= {});
    return t[e] ? t[e] : (t[e] = Gt(e));
  }
  function Gt(e) {
    const t = k[e],
      n = String((t && t.tick) || "").toUpperCase(),
      a = h();
    return "BTC" === n || "BCH" === n
      ? a >= 2017 && "BTC" === n
        ? "bc1q" + Wt(zt, 38)
        : "1" + Wt(Nt, 33)
      : "LTC" === n
        ? "L" + Wt(Nt, 33)
        : "DOGE" === n
          ? "D" + Wt(Nt, 33)
          : "XMR" === n
            ? "4" + Wt(Nt, 94)
            : "XRP" === n
              ? "r" + Wt(Nt, 33)
              : "SOL" === n
                ? Wt(Nt, 44)
                : "ADA" === n
                  ? "addr1q" + Wt(zt, 52)
                  : "0x" + Wt(qt, 40);
  }
  function Vt(e) {
    try {
      if (navigator.clipboard && window.isSecureContext)
        return navigator.clipboard.writeText(e).catch(() => Kt(e));
    } catch (e) {}
    Kt(e);
  }
  function Kt(e) {
    const t = document.createElement("textarea");
    (t.value = e),
      t.setAttribute("readonly", ""),
      (t.style.cssText = "position:fixed;left:-9999px;top:0"),
      document.body.appendChild(t),
      t.select();
    try {
      document.execCommand("copy");
    } catch (e) {}
    t.remove();
  }
  function Xt(t, n) {
    const a = Ut(t.id);
    Vt(a),
      play("choice"),
      notice(
        `<img class="nt-ico" src="${e(t.icon)}" alt="">${t.name} Wallet`,
        `${FL_I18N.L("INVEST_YOUR_WALLET_ADDRESS_WAS_COPIED", { NAME: t.name, TICK: t.tick || t.name })}<br><br><b style="word-break:break-all;user-select:all">${a}</b><br><br>${FL_I18N.L("INVEST_PASTE_IT_IN_AN_EMAIL", { TICK: t.tick || t.name })}`,
        n,
        !0,
      );
  }
  const Zt =
    FL_I18N.L("INVEST_ABANDON_ABILITY_ABSORB_ACCIDENT_ACID").split(
      " ",
    );
  function _t(e) {
    const t = (state.seeds ||= {});
    if (!t[e]) {
      const n = new Set();
      for (; n.size < 12; ) n.add(Zt[Math.floor(Math.random() * Zt.length)]);
      t[e] = [...n];
    }
    return t[e];
  }
  function Qt(t, n) {
    const a = _t(t.id),
      o = (state.seedLeak || {})[t.id];
    Vt(a.join(" ")), play("choice");
    const s = `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0">${a.map((e, t) => `<span style="background:rgba(127,127,127,.15);border-radius:6px;padding:5px 4px;font-size:13px"><small style="opacity:.55">${t + 1}.</small> <b style="user-select:all">${e}</b></span>`).join("")}</div>`;
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
      iconSrc: e(t.icon),
      title: FL_I18N.L("INVEST_SEED_PHRASE"),
      close: n,
      lead: FL_I18N.L("INVEST_THESE_12_WORDS_CONTROL_YOUR", { NAME: t.name, S: s, VALUE: o ? `<b>${o.by} has your seed phrase.</b> Anyone with these words can still move your ${t.tick || t.name}. Make a new wallet to lock them out.` : FL_I18N.L("INVEST_ANYONE_WHO_HAS_THESE_WORDS", { TICK: t.tick || t.name }) }),
      choices: [
        ...(o
          ? [
              [
                FL_I18N.L("INVEST_MAKE_A_NEW_WALLET"),
                () => {
                  ((state.wallets ||= {})[t.id] = Gt(t.id)),
                    delete state.seeds[t.id],
                    delete state.seedLeak[t.id],
                    _t(t.id),
                    say(FL_I18N.L("INVEST_I_MADE_A_NEW_WALLET", { NAME: t.name })),
                    setTimeout(
                      () =>
                        notice(
                          FL_I18N.L("INVEST_NEW_WALLET"),
                          FL_I18N.L("INVEST_YOUR_WALLET_HAS_A_NEW", { NAME: t.name }),
                          n,
                          !0,
                        ),
                      50,
                    );
                },
                "dark",
              ],
            ]
          : []),
        [FL_I18N.L("MAFIA_DONE"), n],
      ],
    });
  }
  function Jt(e, t) {
    const n = state.inv ? z() : null,
      a = n ? n.hold.filter((t) => t.id === e && !t.adv && !t.bond) : [];
    let o = 0,
      s = 0;
    a.forEach((e) => {
      const t = Q(e);
      (o += e.units),
        (s += t),
        (n.realized -= e.cost),
        (n.cryptoReal = (n.cryptoReal || 0) - e.cost),
        n.hold.splice(n.hold.indexOf(e), 1);
    });
    const i = (state.seedLeak ||= {});
    return (
      (i[e] ||= { by: t, addr: Gt(e) }),
      (n && !n.sec[e]?.dead) || (s = 0),
      o > 0 &&
        window.MAIL_MAIN &&
        window.MAIL_MAIN(
          FL_I18N.L("ACCOUNT_SECURITY_WALLET", { NAME: k[e].name }),
          FL_I18N.L("INVEST_SENT", { VALUE: +o.toPrecision(5), TICK: k[e].tick || k[e].name }),
          `${FL_I18N.L("INVEST_WAS_SENT_FROM_YOUR_WALLET", { VALUE: +o.toPrecision(5), TICK: k[e].tick || k[e].name, UT: Ut(e) })}<br><br><b>${FL_I18N.L("MAIL_REPLY_TO")}</b> ${i[e].addr}<br><b>${FL_I18N.L("FERTILITY_AND_VALUE")}</b> ${usd(Math.round(s))}<br><br>${FL_I18N.L("INVEST_THIS_TRANSACTION_WAS_SIGNED_WITH")}`,
          "no-reply@wallet.app",
        ),
      { units: o, value: s, addr: i[e].addr, name: k[e].name, tick: k[e].tick || k[e].name }
    );
  }
  document.getElementById("ageBtn").addEventListener("click", () =>
    setTimeout(() => {
      const e = state.seedLeak;
      if (e && !state.dead && state.inv)
        for (const t in e) {
          if (!k[t] || !(en(t) > 0) || Math.random() > 0.7) continue;
          const n = Jt(t, e[t].by);
          say(FL_I18N.L("INVEST_SOMEONE_USED_MY_OLD_SEED", { NAME: n.name }));
          const a = () =>
            notice(
              FL_I18N.L("MAIL_REPLY_WALLET_EMPTIED"),
              `${FL_I18N.L("INVEST_EVERY_IN_YOUR_WALLET_WAS", { TICK: n.tick, NAME: n.name })} <b style="word-break:break-all">${n.addr}</b>.<br><br>${FL_I18N.L("INVEST_STILL_HAS_YOUR_SEED_PHRASE", { BY: e[t] ? e[t].by : "Someone" })}`,
              null,
              !0,
            );
          "function" == typeof queuePopup ? queuePopup(a) : a();
        }
    }, 0),
  );
  const en = (e) =>
    state.inv
      ? z()
          .hold.filter((t) => t.id === e && !t.adv && !z().sec[e].dead)
          .reduce((e, t) => e + Q(t), 0)
      : 0;
  function tn(e, t) {
    const n = z();
    let a = t;
    for (const t of n.hold.filter((t) => t.id === e && !t.adv)) {
      const e = Q(t);
      if (e <= 0 || a <= 0) continue;
      const o = Math.min(1, a / e),
        s = t.cost * o;
      (n.realized += e * o - s), (t.units *= 1 - o), (t.cost -= s), (a -= e * o);
    }
    return (
      (n.hold = n.hold.filter((e) => e.bond || e.units > 1e-9)),
      (n.flow -= t - Math.max(0, a)),
      t - Math.max(0, a)
    );
  }
  window.INVEST = {
    open: Me,
    openType: Le,
    investCard: Ee,
    openAdvisor: St,
    state: z,
    list: J,
    worth: Dt,
    takeValue: function (e) {
      const t = Dt();
      if (t <= 0 || e <= 0) return 0;
      const n = Math.min(1, e / t),
        a = z();
      return (
        [...a.hold].forEach((e) => {
          (e.units *= 1 - n),
            (e.cost *= 1 - n),
            (e.units <= 1e-9 || n >= 1) && a.hold.splice(a.hold.indexOf(e), 1);
        }),
        a.adv && (a.adv.cash *= 1 - n),
        (a.open = Math.max(0, (a.open || 0) * (1 - n))),
        Math.round(t * n)
      );
    },
    CFG: t,
    plan: kt,
    coinInfo: (t) => ({
      id: t,
      name: k[t].name,
      tick: k[t].tick,
      price: state.inv ? z().sec[t].price : 0,
      held: en(t),
      icon: e(k[t].icon),
      live: !!state.inv && !z().sec[t].dead && z().sec[t].price > 0 && (!(c() || "crypto" === k[t].type) || m(k[t])),
    }),
    spendCoin: tn,
    receiveCoin: function (e, t, n) {
      const a = z(),
        o = a.sec[e];
      if (!o || o.dead || o.price <= 0 || t <= 0) return 0;
      const s = t / o.price;
      return Oe(k[e], s, n ? 0 : t, !1, !0), (a.flow += t), s;
    },
    cryptoWorth: () =>
      state.inv
        ? z()
            .hold.filter((e) => !e.bond && k[e.id] && "crypto" === k[e.id].type)
            .reduce((e, t) => e + Q(t), 0)
        : 0,
    cryptoCost: () =>
      state.inv
        ? z()
            .hold.filter((e) => !e.bond && !e.adv && k[e.id] && "crypto" === k[e.id].type)
            .reduce((e, t) => e + t.cost, 0)
        : 0,
    walletFor: Ut,
    walletMatch: (e) => {
      const t = state.wallets || {},
        n = String(e || ""),
        a = Object.keys(t).find((e) => t[e] && n.includes(t[e]) && k[e]);
      return a ? { id: a, addr: t[a], name: k[a].name, tick: k[a].tick || k[a].name } : null;
    },
    seedMatch: (e) => {
      const t = state.seeds || {},
        n =
          String(e || "")
            .toLowerCase()
            .match(/[a-z]+/g) || [],
        a = Object.keys(t).find((e) => {
          const a = t[e];
          if (!a || !k[e]) return !1;
          let o = 0;
          for (const e of n) e === a[o] && o++;
          return o >= 10;
        });
      return a ? { id: a, name: k[a].name, tick: k[a].tick || k[a].name } : null;
    },
    stealSeed: Jt,
    payOut: function (e) {
      const t = Math.max(0, Math.min(Math.floor(state.money || 0), e));
      state.money -= t;
      let n = e - t;
      const a = [];
      if (n > 0 && state.inv) {
        const e = z(),
          t = [
            ...new Set(
              e.hold.filter((t) => !t.bond && !t.adv && k[t.id] && !e.sec[t.id].dead).map((e) => e.id),
            ),
          ].sort((e, t) => ("crypto" === k[t].type) - ("crypto" === k[e].type) || en(t) - en(e));
        for (const e of t) {
          if (n <= 0) break;
          const t = tn(e, Math.min(n, en(e)));
          t > 0 && ((n -= t), a.push(k[e].tick || k[e].name));
        }
      }
      return (
        "function" == typeof renderStats && renderStats(),
        { total: Math.round(e - Math.max(0, n)), cash: t, sent: a }
      );
    },
    advanceDays: function (t) {
      if (!state.inv || state.dead) return null;
      const n = z(),
        a = re(),
        o = {},
        s = {};
      $.forEach((e) => {
        const t = n.sec[e.id];
        t && !t.dead && (o[e.id] = t.price);
      }),
        n.hold
          .filter((e) => !e.bond)
          .forEach((e) => {
            s[e.uid] = Q(e);
          });
      let i = 0;
      for (; i < t && (n.day || 0) < Lt; i++) Rt(n, !0);
      Ot(n);
      const r = (e) => {
          const t = n.sec[e],
            a = o[e];
          return t && a > 0 ? { from: a, to: t.price, pct: t.price / a - 1 } : null;
        },
        c = n.hold
          .filter((e) => !e.bond && null != s[e.uid])
          .map((t) => {
            const n = k[t.id];
            return {
              name: n.name,
              tick: n.tick || "",
              type: n.type,
              icon: e(n.icon),
              from: s[t.uid],
              to: Q(t),
              ...r(t.id),
            };
          }),
        d = J("crypto")
          .map((t) => ({ name: t.name, tick: t.tick || "", icon: e(t.icon), ...r(t.id) }))
          .filter((e) => null != e.pct);
      return {
        days: i,
        day: n.day || 0,
        closed: (n.day || 0) >= Lt,
        worth: { from: a, to: re() },
        held: c,
        coins: d,
      };
    },
    weekCard: function ({ n: t, pay: n, lead: a, onDone: o }) {
      if (!state.inv || state.dead || !(z().hold || []).length) return !1;
      const s = z(),
        i = Math.round(re()),
        r = [i],
        c = {},
        d = {};
      $.forEach((e) => {
        const t = s.sec[e.id];
        t && !t.dead && (c[e.id] = t.price);
      }),
        s.hold
          .filter((e) => !e.bond)
          .forEach((e) => {
            d[e.uid] = Q(e);
          });
      const l = [FL_I18N.L("INVEST_MON"), FL_I18N.L("INVEST_TUE"), FL_I18N.L("INVEST_WED"), FL_I18N.L("INVEST_THU"), FL_I18N.L("INVEST_FRI"), FL_I18N.L("INVEST_SAT"), FL_I18N.L("INVEST_SUN")];
      let u = 0,
        p = !1,
        h = null;
      const m =
        state.weekChart && state.weekChart.age === state.age
          ? state.weekChart
          : (state.weekChart = { age: state.age, vals: [i], marks: [] });
      m.marks.push(m.vals.length - 1);
      const f = new Set(s.hold.filter((e) => !e.bond).map((e) => e.id)),
        y = {},
        v = () => {
          const t = J("crypto")
            .map((e) => ({ d: e, s: s.sec[e.id] }))
            .filter((e) => e.s && !e.s.dead && c[e.d.id] > 0)
            .sort(
              (e, t) =>
                f.has(t.d.id) - f.has(e.d.id) ||
                Math.abs(t.s.price / c[t.d.id] - 1) - Math.abs(e.s.price / c[e.d.id] - 1),
            )
            .slice(0, 5);
          return t.length
            ? `<div class="wk-coins"><div class="wk-h">${FL_I18N.L("INVEST_CRYPTO_THIS_WEEK")}</div>${t
                .map(({ d: t, s: n }) => {
                  const a = n.price / c[t.id] - 1,
                    o = y[t.id],
                    s = null == o ? "" : n.price > o ? "wk-up" : n.price < o ? "wk-dn" : "";
                  y[t.id] = n.price;
                  const i = Math.min(100, 200 * Math.abs(a));
                  return `<div class="wk-c ${s}"><img src="${e(t.icon)}" alt=""><b>${t.tick || t.name}</b><span class="wk-p">${de(n.price)}</span>\n          <span class="wk-bar"><i style="width:${i.toFixed(0)}%;background:${a >= 0 ? "#2ea043" : "#e5534b"};${a >= 0 ? "left:50%" : "right:50%"}"></i></span>\n          <span class="wk-pct" style="color:${a >= 0 ? "#3fd06a" : "#ff6b62"}">${a >= 0 ? "▲" : "▼"} ${(100 * Math.abs(a)).toFixed(1)}%</span></div>`;
                })
                .join("")}</div>`
            : "";
        },
        g = () => {
          const a = document.getElementById("wkBox");
          if (!a) return;
          const o = p
            ? FL_I18N.L("INVEST_YOUR_PORTFOLIO_WEEKS_1", { T: t })
            : FL_I18N.L("INVEST_WEEK_DAY_7", { T: t, L: l[Math.min(6, Math.max(0, u - 1))], U: u });
          a.innerHTML =
            Ae(m.vals.length > 1 ? m.vals : r, o) +
            v() +
            (() => {
              const e = Math.round(re()),
                t = e - i,
                a = i > 0 ? t / i : 0,
                o = [
                  [FL_I18N.L("INVEST_OPENING_VALUE"), usd(i)],
                  [FL_I18N.L("INVEST_MARKET_GAIN"), pe(t)],
                  [FL_I18N.L("INVEST_CLOSING_VALUE"), usd(e)],
                  [FL_I18N.L("INVEST_RETURN"), ue(a)],
                ];
              return (
                n && o.push([FL_I18N.L("INVEST_PAYCHECK_1_WEEK"), usd(n)]),
                s.hold
                  .filter((e) => !e.bond && null != d[e.uid])
                  .map((e) => ({ h: e, d: k[e.id], dv: Q(e) - d[e.uid] }))
                  .sort((e, t) => Math.abs(t.dv) - Math.abs(e.dv))
                  .slice(0, 5)
                  .forEach(({ h: e, d: t, dv: n }) => {
                    const a = c[e.id],
                      i = s.sec[e.id];
                    o.push([t.tick || t.name, `${a > 0 && i ? ue(i.price / a - 1) : ""} · ${pe(n)}`]);
                  }),
                `<table class="jc"><tbody>${o.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</tbody></table>`
              );
            })();
          const h = ev.querySelector("h4 img");
          h && (h.src = e("investments"));
        },
        b = () => {
          const e = Math.round(re());
          r.push(e),
            m.vals.push(e),
            m.vals.length > 400 && (m.vals = m.vals.filter((e, t) => t % 2 == 0 || t === m.vals.length - 1));
        };
      document.getElementById("wkCss") ||
        document.head.insertAdjacentHTML(
          "beforeend",
          '<style id="wkCss">\n      .wk-coins{margin:8px 4px 4px;color:#fff}.wk-h{font-weight:800;font-size:13px;text-align:center;margin-bottom:4px;color:#fff}\n      .wk-c{display:grid;grid-template-columns:22px 52px 1fr 70px 64px;align-items:center;gap:6px;padding:4px 6px;border-radius:8px;font-size:12.5px;color:#fff}\n      .wk-c img{width:20px;height:20px;object-fit:contain}.wk-c b{color:#fff}.wk-p{color:#dfe7ef;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n      .wk-bar{position:relative;height:6px;background:rgba(255,255,255,.12);border-radius:3px;overflow:hidden}.wk-bar i{position:absolute;top:0;bottom:0;max-width:50%;transition:width .35s ease}\n      .wk-pct{text-align:right;font-weight:800;white-space:nowrap}\n      .wk-up{animation:wkUp .5s ease}.wk-dn{animation:wkDn .5s ease}\n      @keyframes wkUp{0%{background:rgba(46,160,67,.45);transform:translateY(-2px)}100%{background:transparent;transform:none}}\n      @keyframes wkDn{0%{background:rgba(229,83,75,.45);transform:translateY(2px)}100%{background:transparent;transform:none}}</style>',
        );
      const w = () =>
          (s.day || 0) >= Lt || u >= 7
            ? M()
            : (Rt(s, !0), u++, b(), g(), u >= 7 || (s.day || 0) >= Lt ? M() : void (h = setTimeout(w, 420))),
        M = () => {
          if (p) return;
          (p = !0), clearTimeout(h), Ot(s), g(), play("closingBell");
          const e = Math.round(re()) - i;
          say(
            FL_I18N.L("INVEST_WEEK_MY_INVESTMENTS_THIS_WEEK", { T: t, VALUE: n ? `I got paid ${usd(n)}. ` : "", VALUE_2: e >= 0 ? FL_I18N.L("INVEST_WENT_UP") : FL_I18N.L("INVEST_WENT_DOWN"), USD: usd(Math.abs(e)) }),
          );
        },
        x = (s.day || 0) >= Lt;
      return (
        jCard({
          tag: FL_I18N.L("SPEND_EVENTS_INVESTING"),
          iconSrc: e("investments"),
          title: FL_I18N.L("INVEST_WEEK_OF_52", { T: t }),
          lead: x
            ? `${a}<br><br>${FL_I18N.L("INVEST_THE_MARKETS_ARE_CLOSED_FOR")}`
            : a,
          ok: () => {
            (() => {
              for (; !p; ) {
                if ((s.day || 0) >= Lt || u >= 7) {
                  M();
                  break;
                }
                Rt(s, !0), u++, b(), u >= 7 && M();
              }
            })(),
              o && o();
          },
        }),
        ev.querySelector(".jcw").classList.add("invc", "invr"),
        ev
          .querySelector('[data-c="ok"]')
          .insertAdjacentHTML("beforebegin", '<div id="wkBox"></div><div style="height:16px"></div>'),
        x
          ? ((p = !0), g(), n && say(FL_I18N.L("INVEST_WEEK_I_GOT_PAID", { T: t, USD: usd(n) })), !0)
          : (g(), (h = setTimeout(w, 500)), !0)
      );
    },
    cryptoBuys: () => (state.inv && state.inv.cryptoBuys) || [],
    chart: $e,
    summary: () => {
      if (!state.inv) return null;
      const e = z();
      return {
        rows: e.hold
          .filter((t) => !t.bond && k[t.id] && e.sec[t.id])
          .map((t) => ({
            name: k[t.id].name,
            tick: k[t.id].tick || "",
            type: k[t.id].type,
            units: t.units,
            value: Q(t),
            cost: t.cost,
            dead: !!e.sec[t.id].dead,
          })),
        worth: re(),
        total: oe(e),
        crypto: ie(e),
        realized: e.realized || 0,
        cash: ne(),
      };
    },
  };
})();
