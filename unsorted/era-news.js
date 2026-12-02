/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [mod] Noticias historicas 1900-1984 (era-news.js): en vidas de epoca vieja, cada año puede salir una linea en el log
 * con un hecho de FL_TIMELINE (tu pais o mundial). Solo texto. */
(() => {
  "use strict";
  if (window.FL_ERANEWS) return;
  function check() {
    if (!state.dead && isOldEra() && state.birthYear >= 1900 && !state.histWarn) {
      state.histWarn = 1;
      notice("Real history", "This life takes place in the 20th century. Expect wars, repression and persecution, told with care.", null, !0);
    }
    if (state.dead || !window.FL_TIMELINE || !isOldEra() || state.age < 5) return;
    const y = state.birthYear + state.age;
    if (y < 1900 || y > 1984 || !chance(0.6)) return;
    const seen = (state.newsSeen ||= {});
    const list = FL_TIMELINE.eventsAt(y, state.country).filter((e) => e.w >= 3 && !seen[e.y + e.t]);
    if (!list.length) return;
    const e = list[Math.floor(Math.random() * list.length)];
    seen[e.y + e.t] = 1;
    say(`In the news: ${e.t}.`);
  }
  document.getElementById("ageBtn").addEventListener("click", () => setTimeout(check, 200));
  window.FL_ERANEWS = { check };
})();
