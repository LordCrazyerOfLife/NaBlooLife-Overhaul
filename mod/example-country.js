/* Example custom mod: adds a made-up country, Zandoria (code "zz").
 * Add it from Custom Mod Sources. Copy this file and change the values below to make your own country.
 *
 * What it adds while it's on:
 *   - the country and its capital (COUNTRIES), with translations of its name
 *   - its cities (CITIES)
 *   - names for people from there (NAMES_FOR)
 *   - its money: exchange rate, currency and symbol (currency-fx mod and the game's money symbols)
 *   - what people from there look like (demographics mod)
 *   - a flag drawn by the mod (no picture file needed)
 * You can move there (it appears in the list of destinations). You can't be BORN there with a mod: the game
 * picks the birth country while it loads, before custom mods run. For that, add the same values to
 * unsorted/country.js instead.
 */
(() => {
  // ---------------------------------------------------------------- your country
  const CODE = "zz"; // two lowercase letters that no real country uses

  // name and capital, and their translations (languages you leave out show the English)
  const TEXT = {
    en: { ZZ_COUNTRY: "Zandoria", ZZ_CAPITAL: "Port Zand" },
    es: { ZZ_COUNTRY: "Zandoria", ZZ_CAPITAL: "Puerto Zand" },
    de: { ZZ_COUNTRY: "Sandorien", ZZ_CAPITAL: "Zandhafen" },
    fr: { ZZ_COUNTRY: "Zandorie", ZZ_CAPITAL: "Port-Zand" },
  };

  const CITIES = ["Port Zand", "Elmira", "Kostova", "Bayhold", "Redwater", "Marrow Falls"];

  const NAMES = {
    m: ["Aren", "Doran", "Kael", "Mirek", "Tobin", "Varis", "Elan", "Joren", "Halden", "Sorin"],
    f: ["Lira", "Mira", "Tesa", "Anwen", "Ysolde", "Kara", "Niamh", "Selene", "Orla", "Vesna"],
    last: ["Vandor", "Kestrel", "Holm", "Ashgrove", "Marrow", "Teller", "Brask", "Oakhart", "Vell", "Corran"],
  };

  const MONEY = {
    rate: 3.5, // Zandorian zands per 1 US dollar
    currency: "ZND", // currency code, uppercase
    symbol: "Ƶ ", // shown before amounts
    noDecimals: false, // true if prices have no decimals (like yen)
  };

  // population mix, "group:percent" (groups are listed in unsorted/country.js, section 4)
  const LOOKS = "w:55 sw:25 me:12 b:5 ea:3";

  // flag: three stripes, top to bottom
  const FLAG = ["#2b2d6e", "#f2f2f2", "#7a3fd1"];

  // ---------------------------------------------------------------- adding it to the game
  const flagUrl =
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="40" viewBox="0 0 3 3" preserveAspectRatio="none">` +
        FLAG.map((color, i) => `<rect y="${i}" width="3" height="1" fill="${color}"/>`).join("") +
        `</svg>`,
    );
  // the game shows flags as flags/<code>.png; there's no file for a made-up country, so swap in the drawn one
  const onImageError = (event) => {
    const img = event.target;
    if (img.tagName === "IMG" && img.src.endsWith(`flags/${CODE}.png`)) img.src = flagUrl;
  };

  let gameNamesFor = null;

  MOD_SOURCES.register({
    on() {
      for (const [lang, keys] of Object.entries(TEXT)) FL_I18N.loc(lang, keys);
      COUNTRIES[CODE] = [L("ZZ_COUNTRY"), L("ZZ_CAPITAL")];
      window.CITIES[CODE] = CITIES;

      gameNamesFor = window.NAMES_FOR;
      window.NAMES_FOR = (country) => (country === CODE ? NAMES : gameNamesFor(country));

      COUNTRY_DATA.fxRates[CODE] = MONEY.rate;
      COUNTRY_DATA.currencyCode[CODE] = MONEY.currency;
      if (MONEY.noDecimals) COUNTRY_DATA.noDecimals.add(MONEY.currency.toLowerCase());
      if (typeof CURRENCY !== "undefined") CURRENCY[CODE] = MONEY.symbol;
      COUNTRY_DATA.populationMix[CODE] = LOOKS;

      // catches every flag picture that fails to load, now and later
      document.addEventListener("error", onImageError, true);
      for (const img of document.querySelectorAll(`img[src$="flags/${CODE}.png"]`)) img.src = flagUrl;
    },
    off() {
      document.removeEventListener("error", onImageError, true);
      if (gameNamesFor && window.NAMES_FOR !== gameNamesFor) window.NAMES_FOR = gameNamesFor;
      // if you live there right now, the country stays so the game keeps working; it's gone after a new life
      if (typeof state !== "undefined" && state.country === CODE) return;
      delete COUNTRIES[CODE];
      delete window.CITIES[CODE];
      delete COUNTRY_DATA.fxRates[CODE];
      delete COUNTRY_DATA.currencyCode[CODE];
      COUNTRY_DATA.noDecimals.delete(MONEY.currency.toLowerCase());
      if (typeof CURRENCY !== "undefined") delete CURRENCY[CODE];
      delete COUNTRY_DATA.populationMix[CODE];
    },
  });
})();
