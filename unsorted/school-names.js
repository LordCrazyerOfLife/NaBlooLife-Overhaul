/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
/* Per-country school and college names.
   Every country gets at least 100 different names, in its own language style.
   API: SCHOOL_NAMES_FOR(country, level?) -> array of names
        pickSchoolName(country, level?)   -> one name
        UNI_NAMES_FOR(country) / pickUniName(country) */
(() => {
  const LEVELS = ["Elementary School", "Middle School", "High School"],
    S = {
      en: {
        p: ["Riverside", "Oak Grove", "Maple Ridge", "Lakeview", "Hillcrest", "Westwood", "Pinecrest", "Fairview"],
        w: ["Academy", "Preparatory", "Grammar"],
        l: ["Elementary School", "Middle School", "High School"],
        f: ["{p} {l}", "{s} {l}", "{p} {w}", "{s} {w}", "{w} of {p}"],
        u: ["{p} University", "{p} State University", "University of {p}", "{s} University"],
      },
      es: {
        p: ["San Martín", "Santa Rosa", "El Mirador", "Los Pinos", "San José", "El Carmen", "Villa Nueva", "Monte Verde"],
        w: ["Escuela", "Colegio", "Instituto", "Liceo"],
        l: ["Escuela Primaria", "Escuela Secundaria", "Bachillerato"],
        f: ["{w} {p}", "{w} {s}", "{l} {p}", "{w} {c}"],
        u: ["Universidad de {p}", "Universidad Nacional de {s}", "Instituto Politécnico {p}"],
      },
      pt: {
        p: ["São Jorge", "Santa Cruz", "Boa Vista", "Monte Alto", "Vila Nova", "Santa Luzia", "São Bento", "Rio Verde"],
        w: ["Escola", "Colégio", "Instituto", "Liceu"],
        l: ["Escola Primária", "Escola Básica", "Colégio"],
        f: ["{w} {p}", "{w} {s}", "{l} {p}", "{w} {c}"],
        u: ["Universidade de {p}", "Universidade Federal de {s}", "Instituto Politécnico {p}"],
      },
      fr: {
        p: ["Sainte-Marie", "Saint-Denis", "Les Tilleuls", "Bellevue", "Le Parc", "République", "Jean Moulin", "Victor Hugo"],
        w: ["École", "Collège", "Lycée", "Institut"],
        l: ["École Primaire", "Collège", "Lycée"],
        f: ["{w} {p}", "{w} {s}", "{l} {p}", "{w} de {c}"],
        u: ["Université de {p}", "Université Nationale de {s}", "Institut Polytechnique de {p}"],
      },
      de: {
        p: ["Goethe", "Schiller", "Lindenberg", "Stadtpark", "Rosenweg", "Humboldt", "Lessing", "Sonnenberg"],
        w: ["Schule", "Gymnasium", "Realschule", "Institut"],
        l: ["Grundschule", "Mittelschule", "Gymnasium"],
        f: ["{w} {p}", "{w} {s}", "{l} {p}", "{w} {c}"],
        u: ["Universität {p}", "Technische Universität {p}", "Hochschule {p}"],
      },
      it: {
        p: ["Dante Alighieri", "Leonardo da Vinci", "Galileo Galilei", "San Marco", "Monte Grappa", "Verdi", "Marconi", "Leopardi"],
        w: ["Scuola", "Liceo", "Istituto", "Collegio"],
        l: ["Scuola Primaria", "Scuola Media", "Liceo"],
        f: ["{w} {p}", "{w} {s}", "{l} {p}", "{w} di {c}"],
        u: ["Università di {p}", "Politecnico di {p}", "Istituto Universitario {s}"],
      },
      nl: {
        p: ["Oranje", "Wilhelmina", "De Linde", "Zonnebloem", "Erasmus", "Rembrandt", "Vondel", "Maurits"],
        w: ["School", "Lyceum", "College", "Instituut"],
        l: ["Basisschool", "Middelbare School", "Lyceum"],
        f: ["{w} {p}", "{w} {s}", "{l} {p}", "{w} {c}"],
        u: ["Universiteit {p}", "Technische Universiteit {p}", "Hogeschool {p}"],
      },
      nordic: {
        p: ["Solvang", "Bjørkheim", "Lærkeskogen", "Nordlys", "Vikingsborg", "Fjordheim", "Rosengård", "Lindholm"],
        w: ["Skola", "Skole", "Gymnasium"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      fi: {
        p: ["Kaleva", "Sivistys", "Pohjola", "Metsola", "Rantakylä", "Aurora", "Kalevala", "Rautatie"],
        w: ["Koulu", "Lukio", "Yläaste"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      balt: {
        p: ["Nemunas", "Tautos", "Šviesa", "Saulė", "Jūra", "Vilties", "Daina", "Rasa"],
        w: ["Mokykla", "Skola", "Gimnazija"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      pl: {
        p: ["Kopernik", "Mickiewicz", "Słowacki", "Chopin", "Nad Wisłą", "Jagiellońskie", "Sienkiewicz", "Rej"],
        w: ["Szkoła", "Liceum", "Gimnazjum"],
        l: ["Szkoła Podstawowa", "Gimnazjum", "Liceum"],
        f: ["{w} {p}", "{w} {s}", "{l} {p}", "{w} {c}"],
      },
      cs: {
        p: ["Komenský", "Národní", "Jana Husa", "Palacký", "Masaryk", "U Lesa", "Havlíček", "Vinohrady"],
        w: ["Škola", "Gymnázium", "Liceum"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      ru: {
        p: ["Pushkin", "Tolstoy", "Gagarin", "Lomonosov", "Nadezhda", "Rodina", "Zvezda", "Beryozka"],
        w: ["Shkola", "Gimnaziya", "Litsey"],
        l: ["Nachalnaya Shkola", "Srednyaya Shkola", "Gimnaziya"],
        f: ["{p} {w}", "{s} {w}", "{l} {p}", "{w} {c}"],
        u: ["Universitet {p}", "Gosudarstvenny Universitet {p}", "Institut {p}"],
      },
      south: {
        p: ["Vuk Karadžić", "Sveti Sava", "Ivo Andrić", "Kralj Petar", "Zrinski", "Njegoš", "Bratstvo", "Sloboda"],
        w: ["Škola", "Gimnazija", "Uchilishte"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      ro: {
        p: ["Mihai Eminescu", "Caragiale", "Dacia", "Stefan cel Mare", "Avram Iancu", "Brâncoveanu", "Traian", "Bălcescu"],
        w: ["Școală", "Liceu", "Gimnaziu"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      hu: {
        p: ["Petőfi", "Kossuth", "Széchenyi", "Arany János", "József Attila", "Mátyás király", "Ady Endre", "Dózsa György"],
        w: ["Iskola", "Gimnázium", "Líceum"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      el: {
        p: ["Platon", "Aristotelis", "Sokratis", "Omirou", "Dimotiko", "Patrida", "Elpida", "Athina"],
        w: ["Scholeio", "Gymnasio", "Lykeio"],
        f: ["{w} {p}", "{s} {w}", "{w} {c}"],
        u: ["Panepistimio {p}", "Techniko Panepistimio {p}", "Institouto {p}"],
      },
      tr: {
        p: ["Atatürk", "Fatih", "Cumhuriyet", "İnönü", "Mehmet Akif", "Barbaros", "Yunus Emre", "Mimar Sinan"],
        w: ["Okulu", "Lisesi", "Ortaokulu"],
        l: ["İlkokulu", "Ortaokulu", "Lisesi"],
        f: ["{p} {w}", "{s} {w}", "{p} {l}"],
        u: ["{p} Üniversitesi", "Teknik Üniversite {p}", "Yüksek Okulu {p}"],
      },
      ar: {
        p: ["Al-Noor", "Al-Fajr", "Al-Amal", "Ibn Sina", "Al-Rashid", "Al-Azhar", "Al-Manar", "Al-Salam"],
        w: ["Madrasa", "Thanawiya", "Ibtidaiya"],
        l: ["Madrasa Ibtidaiya", "Madrasa Mutawassita", "Madrasa Thanawiya"],
        f: ["{w} {p}", "{w} {s}", "{l} {p}", "{w} {c}"],
        u: ["Jamia {p}", "Jamia {s}", "Maahad {p}"],
      },
      fa: {
        p: ["Ferdowsi", "Hafez", "Saadi", "Ibn Sina", "Danesh", "Alborz", "Zagros", "Setareh"],
        w: ["Dabestan", "Dabirestan", "Honarestan"],
        f: ["{w} {p}", "{w} {s}", "{w} {c}"],
      },
      he: {
        p: ["Herzl", "Bialik", "Ahad Ha'am", "Weizmann", "Shalom", "Tikva", "Negev", "Galil"],
        w: ["Beit Sefer", "Tichon", "Yesodi"],
        f: ["{w} {p}", "{w} {s}", "{w} {c}"],
      },
      indian: {
        p: ["Saraswati", "Vivekananda", "Tagore", "Gandhi", "Nehru", "Gyan", "Vidya", "Bharat"],
        w: ["Vidyalaya", "Vidya Mandir", "Mahavidyalaya"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      paki: {
        p: ["Iqbal", "Jinnah", "Al-Noor", "Gulshan", "Shalimar", "Model", "Crescent", "Hilal"],
        w: ["Model School", "High School", "Madrasa"],
        f: ["{p} {w}", "{s} {w}", "{w} {c}"],
      },
      cn: {
        p: ["Jinan", "Xinhua", "Zhongshan", "Renmin", "Wenhua", "Dongfang", "Changjiang", "Huanghe"],
        w: ["Xiaoxue", "Zhongxue", "Gaozhong"],
        l: ["Xiaoxue", "Chuzhong", "Gaozhong"],
        f: ["{p} {w}", "{s} {w}", "{p} {l}", "{w} {c}"],
        u: ["{p} Daxue", "{p} Gongye Daxue", "Shifan Daxue {p}"],
      },
      jp: {
        p: ["Sakura", "Hikari", "Asahi", "Midori", "Fuji", "Komei", "Yamato", "Nishiki"],
        w: ["Gakuen", "Shogakko", "Chugakko", "Kotogakko"],
        l: ["Shogakko", "Chugakko", "Kotogakko"],
        f: ["{p} {w}", "{s} {w}", "{p} {l}", "{w} {c}"],
        u: ["{p} Daigaku", "{p} Kogyo Daigaku", "{p} Kyoshoku Daigaku"],
      },
      kr: {
        p: ["Hangang", "Saebyeok", "Hanul", "Mirae", "Sejong", "Gyeongbok", "Cheongsu", "Daehan"],
        w: ["Hakgyo", "Chodeung Hakgyo", "Godeung Hakgyo"],
        l: ["Chodeung Hakgyo", "Junghakgyo", "Godeung Hakgyo"],
        f: ["{p} {w}", "{s} {w}", "{p} {l}", "{w} {c}"],
        u: ["{p} Daehakgyo", "{p} Gwahak Daehakgyo", "{p} Gyoyuk Daehakgyo"],
      },
      vn: {
        p: ["Bình Minh", "Hồng Hà", "Lê Lợi", "Nguyễn Trãi", "Trần Phú", "Hòa Bình", "Sao Mai", "Thăng Long"],
        w: ["Trường", "Trung Học", "Tiểu Học"],
        f: ["{w} {p}", "{w} {s}", "{w} {c}"],
        u: ["Đại Học {p}", "Đại Học Quốc Gia {p}", "Cao Đẳng {p}"],
      },
      th: {
        p: ["Sarasas", "Rattanakosin", "Chao Phraya", "Sukhothai", "Wat Pho", "Bang Rak", "Lanna", "Pattana"],
        w: ["Rongrian", "Wittayalai", "Anuban"],
        f: ["{w} {p}", "{w} {s}", "{w} {c}"],
      },
      ph: {
        p: ["Bagong Silang", "Mabini", "Rizal", "Sampaguita", "Bagong Diwa", "San Isidro", "Magiting", "Kalayaan"],
        w: ["Paaralan", "Eskwela", "Mataas na Paaralan"],
        f: ["{w} {p}", "{w} {s}", "{w} {c}"],
      },
      ms: {
        p: ["Budi Utomo", "Kartini", "Merdeka", "Cendekia", "Harapan", "Sinar", "Kebangsaan", "Mulia"],
        w: ["Sekolah", "Madrasah", "Pesantren"],
        f: ["{w} {p}", "{w} {s}", "{w} {c}"],
      },
      mn: {
        p: ["Altai", "Erdene", "Nairamdal", "Ulaanbaatar", "Steppe", "Tenger", "Khural", "Bolovsrol"],
        w: ["Surguuli", "Dund Surguuli", "Ikh Surguuli"],
        f: ["{p} {w}", "{s} {w}", "{w} {p}", "{w} {c}"],
      },
      kh: {
        p: ["Angkor", "Sala", "Sovann", "Preah", "Mekong", "Khemara", "Serei", "Borei"],
        w: ["Sala Rian", "Vithyalay", "Anuvat"],
        f: ["{w} {p}", "{w} {s}", "{w} {c}"],
      },
    },
    REP = {
      en: "us", es: "mx", pt: "br", fr: "fr", de: "de", it: "it", nl: "nl", nordic: "se", fi: "fi",
      balt: "pl", pl: "pl", cs: "cz", ru: "ru", south: "rs", ro: "it", hu: "de", el: "gr", tr: "tr",
      ar: "eg", fa: "ir", he: "il", indian: "in", paki: "pk", cn: "cn", jp: "jp", kr: "kr", vn: "vn",
      th: "th", ph: "ph", ms: "id", mn: "mn", kh: "vn",
    },
    C2S = {
      ad: "es", ae: "ar", af: "fa", ag: "en", al: "south", am: "ru", ao: "pt", ar: "es", at: "de",
      au: "en", aw: "nl", az: "tr", ba: "south", bb: "en", bd: "paki", be: "fr", bf: "fr", bg: "south",
      bh: "ar", bi: "fr", bj: "fr", bn: "ms", bo: "es", br: "pt", bs: "en", bt: "en", bw: "en", by: "ru",
      bz: "en", ca: "en", cd: "fr", cf: "fr", cg: "fr", ch: "de", ci: "fr", cl: "es", cm: "fr", cn: "cn",
      co: "es", cr: "es", cu: "es", cv: "pt", cy: "el", cz: "cs", de: "de", dj: "ar", dk: "nordic",
      dm: "en", do: "es", dz: "ar", ec: "es", ee: "fi", eg: "ar", er: "en", es: "es", et: "en", fi: "fi",
      fj: "en", fm: "en", fr: "fr", ga: "fr", gb: "en", gd: "en", ge: "ru", gh: "en", gm: "en",
      gn: "fr", gq: "es", gr: "el", gt: "es", gw: "pt", gy: "en", hk: "cn", hn: "es", hr: "south",
      ht: "fr", hu: "hu", id: "ms", ie: "en", il: "he", in: "indian", iq: "ar", ir: "fa", is: "nordic",
      it: "it", jm: "en", jo: "ar", jp: "jp", ke: "en", kg: "ru", kh: "kh", ki: "en", km: "ar", kn: "en",
      kp: "kr", kr: "kr", kw: "ar", kz: "ru", la: "kh", lb: "ar", lc: "en", li: "de", lk: "en", lr: "en",
      ls: "en", lt: "balt", lu: "fr", lv: "balt", ly: "ar", ma: "ar", mc: "fr", md: "ro", me: "south",
      mg: "fr", mh: "en", mk: "south", ml: "fr", mm: "kh", mn: "mn", mr: "ar", mt: "en", mu: "en",
      mv: "indian", mw: "en", mx: "es", my: "ms", mz: "pt", na: "en", ne: "fr", ng: "en", ni: "es",
      nl: "nl", no: "nordic", np: "indian", nr: "en", nz: "en", om: "ar", pa: "es", pe: "es", pg: "en",
      ph: "ph", pk: "paki", pl: "pl", pr: "es", ps: "ar", pt: "pt", pw: "en", py: "es", qa: "ar",
      ro: "ro", rs: "south", ru: "ru", rw: "en", sa: "ar", sb: "en", sc: "en", sd: "ar", se: "nordic",
      sg: "cn", si: "south", sk: "cs", sl: "en", sm: "it", sn: "fr", so: "ar", sr: "nl", ss: "en",
      st: "pt", sv: "es", sy: "ar", sz: "en", td: "fr", tg: "fr", th: "th", tj: "ru", tl: "pt",
      tm: "ru", tn: "ar", to: "en", tr: "tr", tt: "en", tv: "en", tz: "en", ua: "ru", ug: "en",
      us: "en", uy: "es", uz: "ru", va: "it", vc: "en", ve: "es", vn: "vn", vu: "en", ws: "en",
      ye: "ar", za: "en", zm: "en", zw: "en",
    },
    cache = new Map(),
    rnd = (a) => a[Math.floor(Math.random() * a.length)],
    pool = (country, style) => {
      const own = (window.NAMES_FOR && NAMES_FOR(country)) || (window.NAMES_FOR && NAMES_FOR("us")) || {};
      let last = (own.last || []).slice();
      if (last.length < 20 && window.NAMES_FOR) {
        const ref = NAMES_FOR(REP[style] || "us");
        if (ref && ref.last)
          ref.last.forEach((e) => {
            if (!last.includes(e)) last.push(e);
          });
      }
      return last.length ? last : (window.NAME_POOL && NAME_POOL.last) || ["Smith"];
    },
    capital = (country) => {
      const c = window.COUNTRIES && COUNTRIES[country];
      return (c && c[1]) || "Central";
    },
    fill = (pat, cfg, country, surnamePool, levels) => {
      const out = [];
      let pats = [pat];
      if (pat.indexOf("{w}") >= 0) pats = cfg.w.map((w) => pat.replace(/\{w\}/g, w));
      pats.forEach((p) => {
        const lv = p.indexOf("{l}") >= 0;
        (lv ? levels : [null]).forEach((level, li) => {
          let t = p;
          if (lv) t = t.replace(/\{l\}/g, (cfg.l && cfg.l[li]) || level);
          if (t.indexOf("{p}") >= 0) cfg.p.forEach((e) => out.push([t.replace(/\{p\}/g, e), li]));
          else if (t.indexOf("{s}") >= 0) surnamePool.forEach((e) => out.push([t.replace(/\{s\}/g, e), li]));
          else if (t.indexOf("{c}") >= 0) out.push([t.replace(/\{c\}/g, capital(country)), li]);
          else out.push([t, li]);
        });
      });
      return out;
    },
    build = (country) => {
      const c = String(country || "us").toLowerCase(),
        style = C2S[c] || "en",
        cfg = S[style] || S.en,
        surnames = pool(c, style),
        seen = new Set(),
        all = [],
        byLevel = {};
      LEVELS.forEach((e) => (byLevel[e] = []));
      cfg.f.forEach((pat) => {
        fill(pat, cfg, c, surnames, LEVELS).forEach(([name, li]) => {
          if (!name || seen.has(name)) return;
          seen.add(name);
          all.push(name);
          LEVELS.forEach((lv, i) => {
            if (li === 0 && pat.indexOf("{l}") < 0) byLevel[lv].push(name);
            else if (lv === LEVELS[li]) byLevel[lv].push(name);
          });
        });
      });
      return { all, byLevel };
    },
    uniCache = new Map(),
    buildUni = (country) => {
      const c = String(country || "us").toLowerCase(),
        style = C2S[c] || "en",
        cfg = S[style] || S.en,
        pats = cfg.u || ["{p} University", "University of {p}", "{s} University"],
        surnames = pool(c, style),
        all = [];
      pats.forEach((pat) => {
        let list = [pat];
        if (pat.indexOf("{w}") >= 0) list = cfg.w.map((w) => pat.replace(/\{w\}/g, w));
        list.forEach((p) => {
          if (p.indexOf("{p}") >= 0) cfg.p.forEach((e) => all.push(p.replace(/\{p\}/g, e)));
          else if (p.indexOf("{s}") >= 0) surnames.forEach((e) => all.push(p.replace(/\{s\}/g, e)));
          else if (p.indexOf("{c}") >= 0) all.push(p.replace(/\{c\}/g, capital(c)));
          else all.push(p);
        });
      });
      return [...new Set(all)].filter(Boolean);
    };
  window.SCHOOL_NAMES_FOR = (country, level) => {
    const c = String(country || "us").toLowerCase();
    if (!cache.has(c)) cache.set(c, build(c));
    const d = cache.get(c);
    return level && d.byLevel[level] ? d.byLevel[level].slice() : d.all.slice();
  };
  window.pickSchoolName = (country, level) => {
    const list = window.SCHOOL_NAMES_FOR(country, level);
    return list.length ? rnd(list) : null;
  };
  window.UNI_NAMES_FOR = (country) => {
    const c = String(country || "us").toLowerCase();
    if (!uniCache.has(c)) uniCache.set(c, buildUni(c));
    return uniCache.get(c).slice();
  };
  window.pickUniName = (country) => {
    const list = window.UNI_NAMES_FOR(country);
    return list.length ? rnd(list) : null;
  };
})();
