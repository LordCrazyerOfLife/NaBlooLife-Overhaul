/* [mod] Carrera política ("Political Career") para NaBlooLife (mod local).
 * Se activa con el código 17760704 (mods.js). Aparece en Ocupación → Special Careers.
 * No toca game.html: envuelve openSpecialCareers y openJobScreen, y se engancha a #ageBtn.
 * Estado: state.politics (JSON puro, por vida).
 * Textos: T("english", "español", "português"); add_chess_i18n.py los pasa al ui.tsv.
 * REGLA: los textos de T() van entre comillas dobles, sin template literals.
 *
 * La escalera sigue la política estadounidense: junta escolar → concejo municipal →
 * alcalde → Cámara estatal → Senado estatal → gobernador → Cámara federal →
 * Senado federal → presidente. Cada cargo tiene su término, salario y poderes.
 */
(() => {
  "use strict";

  // Puede cargarse desde mods.js (código) o desde modloader.js (por defecto).
  // El guard evita que se enganche dos veces y duplique elecciones o acciones.
  if (window.FL_POLITICS || window.__FL_POLITICIAN_LOADING) return;
  window.__FL_POLITICIAN_LOADING = true;

  const T = (en, es, pt) => en;
  const CAREER = T(L("MODS_POLITICAL_CAREER"), L("POLITICIAN_CARRERA_POLI_TICA"), L("POLITICIAN_CARREIRA_POLI_TICA"));
  const ICON = "special/politician.png";
  const E = (code) => `emoji/${code}.png`;
  const rnd = Math.random;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const money = (n) => (typeof usd === "function" ? usd(n) : "$" + Math.round(n).toLocaleString("en-US"));
  const year = () => state.birthYear + state.age;
  const MAX_ACTS = 4;
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pickN = (arr, n) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  };

  // Partidos ficticios: evita meter nombres de partidos reales en el mod.
  const PARTIES = [
    { name: T(L("POLITICIAN_UNITY_PARTY"), L("POLITICIAN_PARTIDO_UNIDAD"), L("POLITICIAN_PARTIDO_UNIDADE")), icon: E("1f5f3-fe0f") },
    { name: T(L("POLITICIAN_LIBERTY_PARTY"), L("POLITICIAN_PARTIDO_LIBERTAD"), L("POLITICIAN_PARTIDO_LIBERDADE")), icon: E("1f5f3-fe0f") },
    { name: T(FL_I18N.L("PETS_PLUS_INDEPENDENT"), FL_I18N.L("FUTBOL_DATA_INDEPENDIENTE"), FL_I18N.L("GANGWARS_INDEPENDENTE")), icon: E("1f4a5") },
  ];

  // Temas de campaña. Cada acción pide elegir uno; el tema cambia el resultado.
  const TOPICS = [
    { id: "environment", icon: E("1f30d"), t: T(FL_I18N.L("POLITICIAN_ENVIRONMENT"), L("POLITICIAN_MEDIO_AMBIENTE"), L("POLITICIAN_MEIO_AMBIENTE")), appeal: 1, risk: 1 },
    { id: "crime", icon: E("1f6a8"), t: T(FL_I18N.L("SETUP_AND_CRIME"), FL_I18N.L("POLITICIAN_CRIMEN"), FL_I18N.L("SETUP_AND_CRIME")), appeal: 2, risk: 0 },
    { id: "corruption", icon: E("1f4b0"), t: T(FL_I18N.L("DIRECTOR_DATA_CORRUPTION"), "Corrupción", "Corrupção"), appeal: 2, risk: 2 },
    { id: "economy", icon: E("1f4c8"), t: T(FL_I18N.L("POLITICIAN_ECONOMY"), "Economía", FL_I18N.L("POLITICIAN_ECONOMIA")), appeal: 2, risk: 0 },
    { id: "education", icon: E("1f3eb"), t: T(FL_I18N.L("SPEND_EVENTS_EDUCATION"), "Educación", "Educação"), appeal: 1, risk: 0 },
    { id: "healthcare", icon: E("1f3e5"), t: T(FL_I18N.L("HEALTH_AND_HEALTHCARE"), FL_I18N.L("POLITICIAN_SANIDAD"), "Saúde"), appeal: 1, risk: 0 },
    { id: "immigration", icon: E("1f6c2"), t: T(FL_I18N.L("POLITICIAN_IMMIGRATION"), "Inmigración", "Imigração"), appeal: 1, risk: 2 },
    { id: "infrastructure", icon: E("1f309"), t: T(FL_I18N.L("POLITICIAN_INFRASTRUCTURE"), FL_I18N.L("POLITICIAN_INFRAESTRUCTURA"), FL_I18N.L("POLITICIAN_INFRAESTRUTURA")), appeal: 1, risk: 0 },
    { id: "taxes", icon: E("1f4b8"), t: T(FL_I18N.L("SPEND_EVENTS_TAXES"), FL_I18N.L("POLITICIAN_IMPUESTOS"), FL_I18N.L("POLITICIAN_IMPOSTOS")), appeal: 0, risk: 1 },
    { id: "housing", icon: E("1f3e0"), t: T(FL_I18N.L("POLITICIAN_HOUSING"), FL_I18N.L("POLITICIAN_VIVIENDA"), FL_I18N.L("POLITICIAN_MORADIA")), appeal: 1, risk: 1 },
    { id: "jobs", icon: E("1f4bc"), t: T(FL_I18N.L("POLITICIAN_EMPLOYMENT"), FL_I18N.L("POLITICIAN_EMPLEO"), FL_I18N.L("POLITICIAN_EMPREGO")), appeal: 2, risk: 0 },
    { id: "rights", icon: E("2696-fe0f"), t: T(L("POLITICIAN_CIVIL_RIGHTS"), L("POLITICIAN_DERECHOS_CIVILES"), L("POLITICIAN_DIREITOS_CIVIS")), appeal: 1, risk: 1 },
  ];
  const topicRows = (topic) => (topic ? [[T(FL_I18N.L("POLITICIAN_TOPIC"), FL_I18N.L("POLITICIAN_TEMA"), FL_I18N.L("POLITICIAN_TEMA")), topic.t]] : []);
  const appealOf = (topic) => (topic ? topic.appeal || 0 : 0);
  const riskOf = (topic) => (topic ? topic.risk || 0 : 0);
  const campaignLabel = (p) => {
    const name = String(p.campaignName || "").trim();
    if (name) return name;
    const full = `${state.first || ""} ${typeof SURNAME !== "undefined" ? SURNAME : ""}`.trim();
    return full || T(L("POLITICIAN_MY_CAMPAIGN"), L("POLITICIAN_MI_CAMPAN_A"), L("POLITICIAN_MINHA_CAMPANHA"));
  };

  // ---------------------------------------------------------------- la escalera
  // pay = salario anual de referencia (se ajusta con wage() del juego).
  const OFFICES = [
    {
      t: T(L("POLITICIAN_SCHOOL_BOARD_MEMBER"), L("POLITICIAN_MIEMBRO_DE_LA_JUNTA_ESCOLAR"), L("POLITICIAN_MEMBRO_DO_CONSELHO_ESCOLAR")),
      icon: E("1f3eb"),
      pay: 18000,
      term: 4,
      age: 18,
      edu: "hs",
      branch: "leg",
      difficulty: 0,
      fundBase: 5000,
      campaignCost: 1200,
      minApproval: 40,
      emp: T(L("JOBS_SCHOOL_DISTRICT"), L("POLITICIAN_DISTRITO_ESCOLAR"), L("POLITICIAN_DISTRITO_ESCOLAR")),
      powers: [
        T(L("POLITICIAN_SET_SCHOOL_POLICY"), L("POLITICIAN_FIJAR_LA_POLI_TICA_ESCOLAR"), L("POLITICIAN_DEFINIR_A_POLI_TICA_ESCOLAR")),
        T(L("POLITICIAN_APPROVE_THE_CURRICULUM"), L("POLITICIAN_APROBAR_EL_CURRI_CULO"), L("POLITICIAN_APROVAR_O_CURRI_CULO")),
        T(L("POLITICIAN_HIRE_THE_SUPERINTENDENT"), L("POLITICIAN_CONTRATAR_AL_SUPERINTENDENTE"), L("POLITICIAN_CONTRATAR_O_SUPERINTENDENTE")),
      ],
      about: T(
        L("POLITICIAN_THE_FIRST_RUNG_YOU_RUN"),
        L("POLITICIAN_EL_PRIMER_ESCALO_N_MANEJAS"),
        L("POLITICIAN_O_PRIMEIRO_DEGRAU_VOCE_COMANDA"),
      ),
    },
    {
      t: T(L("POLITICIAN_CITY_COUNCILOR"), L("POLITICIAN_CONCEJAL_MUNICIPAL"), FL_I18N.L("POLITICIAN_VEREADOR")),
      icon: E("1f3db-fe0f"),
      pay: 45000,
      term: 4,
      age: 21,
      edu: "hs",
      branch: "leg",
      difficulty: 2,
      fundBase: 15000,
      campaignCost: 3500,
      minApproval: 42,
      emp: T(L("POLITICIAN_CITY_HALL"), FL_I18N.L("POLITICIAN_AYUNTAMIENTO"), FL_I18N.L("POLITICIAN_PREFEITURA")),
      powers: [
        T(L("POLITICIAN_PASS_CITY_ORDINANCES"), L("POLITICIAN_APROBAR_ORDENANZAS_MUNICIPALES"), L("POLITICIAN_APROVAR_ORDENANC_AS_MUNICIPAIS")),
        T(L("POLITICIAN_APPROVE_THE_CITY_BUDGET"), L("POLITICIAN_APROBAR_EL_PRESUPUESTO_MUNICIPAL"), L("POLITICIAN_APROVAR_O_ORC_AMENTO_MUNICIPAL")),
        T(L("POLITICIAN_DECIDE_ZONING"), L("POLITICIAN_DECIDIR_LA_ZONIFICACIO_N"), L("POLITICIAN_DECIDIR_O_ZONEAMENTO")),
      ],
      about: T(
        L("POLITICIAN_YOU_LEGISLATE_FOR_THE_CITY"),
        L("POLITICIAN_LEGISLAS_PARA_LA_CIUDAD_ORDENANZAS"),
        L("POLITICIAN_VOCE_LEGISLA_PARA_A_CIDADE"),
      ),
    },
    {
      t: T(FL_I18N.L("JOBS_MAYOR"), FL_I18N.L("POLITICIAN_ALCALDE"), FL_I18N.L("POLITICIAN_PREFEITO")),
      icon: E("1f3db-fe0f"),
      pay: 90000,
      term: 4,
      age: 25,
      edu: "uni",
      branch: "exec",
      difficulty: 5,
      fundBase: 40000,
      campaignCost: 10000,
      minApproval: 45,
      emp: T(L("POLITICIAN_CITY_HALL"), FL_I18N.L("POLITICIAN_AYUNTAMIENTO"), FL_I18N.L("POLITICIAN_PREFEITURA")),
      powers: [
        T(L("POLITICIAN_VETO_ORDINANCES"), L("POLITICIAN_VETAR_ORDENANZAS"), L("POLITICIAN_VETAR_ORDENANC_AS")),
        T(L("POLITICIAN_ISSUE_EXECUTIVE_ORDERS"), L("POLITICIAN_EMITIR_O_RDENES_EJECUTIVAS"), L("POLITICIAN_EMITIR_ORDENS_EXECUTIVAS")),
        T(L("POLITICIAN_APPOINT_CITY_OFFICIALS"), L("POLITICIAN_NOMBRAR_FUNCIONARIOS_MUNICIPALES"), L("POLITICIAN_NOMEAR_FUNCIONA_RIOS_MUNICIPAIS")),
        T(L("POLITICIAN_RUN_THE_CITY_BUDGET"), L("POLITICIAN_MANEJAR_EL_PRESUPUESTO_MUNICIPAL"), L("POLITICIAN_COMANDAR_O_ORC_AMENTO_MUNICIPAL")),
      ],
      about: T(
        L("POLITICIAN_THE_CITY_S_CHIEF_EXECUTIVE"),
        L("POLITICIAN_EL_JEFE_EJECUTIVO_DE_LA"),
        L("POLITICIAN_O_CHEFE_EXECUTIVO_DA_CIDADE"),
      ),
    },
    {
      t: T(L("POLITICIAN_STATE_REPRESENTATIVE"), L("POLITICIAN_REPRESENTANTE_ESTATAL"), L("POLITICIAN_DEPUTADO_ESTADUAL")),
      icon: E("1f4dc"),
      pay: 70000,
      term: 2,
      age: 21,
      edu: "hs",
      branch: "leg",
      difficulty: 3,
      fundBase: 25000,
      campaignCost: 6000,
      minApproval: 44,
      emp: T(L("POLITICIAN_STATE_ASSEMBLY"), L("POLITICIAN_ASAMBLEA_ESTATAL"), L("POLITICIAN_ASSEMBLEIA_ESTADUAL")),
      powers: [
        T(L("POLITICIAN_FILE_STATE_BILLS"), L("POLITICIAN_PRESENTAR_PROYECTOS_ESTATALES"), L("POLITICIAN_APRESENTAR_PROJETOS_ESTADUAIS")),
        T(L("POLITICIAN_VOTE_ON_STATE_LAWS"), L("POLITICIAN_VOTAR_LAS_LEYES_ESTATALES"), L("POLITICIAN_VOTAR_AS_LEIS_ESTADUAIS")),
        T(L("POLITICIAN_SERVE_ON_COMMITTEES"), L("POLITICIAN_TRABAJAR_EN_COMISIONES"), L("POLITICIAN_ATUAR_EM_COMISSO_ES")),
      ],
      about: T(
        L("POLITICIAN_A_STATE_LEGISLATOR_YOU_FILE"),
        L("POLITICIAN_LEGISLADOR_ESTATAL_PRESENTAS_PROYECTOS_VOTAS"),
        L("POLITICIAN_LEGISLADOR_ESTADUAL_VOCE_APRESENTA_PROJETOS"),
      ),
    },
    {
      t: T(L("POLITICIAN_STATE_SENATOR"), L("POLITICIAN_SENADOR_ESTATAL"), L("POLITICIAN_SENADOR_ESTADUAL")),
      icon: E("1f4dc"),
      pay: 95000,
      term: 4,
      age: 25,
      edu: "uni",
      branch: "leg",
      difficulty: 6,
      fundBase: 50000,
      campaignCost: 15000,
      minApproval: 46,
      emp: T(L("POLITICIAN_STATE_SENATE"), L("POLITICIAN_SENADO_ESTATAL"), L("POLITICIAN_SENADO_ESTADUAL")),
      powers: [
        T(L("POLITICIAN_FILE_STATE_BILLS"), L("POLITICIAN_PRESENTAR_PROYECTOS_ESTATALES"), L("POLITICIAN_APRESENTAR_PROJETOS_ESTADUAIS")),
        T(L("POLITICIAN_VOTE_ON_STATE_LAWS"), L("POLITICIAN_VOTAR_LAS_LEYES_ESTATALES"), L("POLITICIAN_VOTAR_AS_LEIS_ESTADUAIS")),
        T(L("POLITICIAN_CONFIRM_APPOINTMENTS"), L("POLITICIAN_CONFIRMAR_NOMBRAMIENTOS"), L("POLITICIAN_CONFIRMAR_NOMEAC_O_ES")),
        T(FL_I18N.L("POLITICIAN_FILIBUSTER"), L("POLITICIAN_HACER_FILIBUSTERISMO"), L("POLITICIAN_FAZER_OBSTRUC_A_O")),
      ],
      about: T(
        L("POLITICIAN_THE_UPPER_CHAMBER_OF_THE"),
        L("POLITICIAN_LA_CA_MARA_ALTA_DEL"),
        L("POLITICIAN_A_CA_MARA_ALTA_DO"),
      ),
    },
    {
      t: T(FL_I18N.L("JOBS_GOVERNOR"), FL_I18N.L("POLITICIAN_GOBERNADOR"), FL_I18N.L("POLITICIAN_GOVERNADOR")),
      icon: E("1f3db-fe0f"),
      pay: 160000,
      term: 4,
      age: 30,
      edu: "uni",
      branch: "exec",
      difficulty: 9,
      fundBase: 120000,
      campaignCost: 40000,
      minApproval: 48,
      emp: T(L("POLITICIAN_STATE_CAPITOL"), L("POLITICIAN_CAPITOLIO_ESTATAL"), L("POLITICIAN_CAPITO_LIO_ESTADUAL")),
      powers: [
        T(L("POLITICIAN_VETO_STATE_BILLS"), L("POLITICIAN_VETAR_PROYECTOS_ESTATALES"), L("POLITICIAN_VETAR_PROJETOS_ESTADUAIS")),
        T(L("POLITICIAN_ISSUE_EXECUTIVE_ORDERS"), L("POLITICIAN_EMITIR_O_RDENES_EJECUTIVAS"), L("POLITICIAN_EMITIR_ORDENS_EXECUTIVAS")),
        T(L("POLITICIAN_PARDON_CONVICTS"), L("POLITICIAN_INDULTAR_CONVICTOS"), L("POLITICIAN_INDULTAR_CONDENADOS")),
        T(L("POLITICIAN_APPOINT_JUDGES"), L("POLITICIAN_NOMBRAR_JUECES"), L("POLITICIAN_NOMEAR_JUI_ZES")),
      ],
      about: T(
        L("POLITICIAN_YOU_RUN_THE_STATE_VETO"),
        L("POLITICIAN_MANEJAS_EL_ESTADO_VETAS_PROYECTOS"),
        L("POLITICIAN_VOCE_COMANDA_O_ESTADO_VETA"),
      ),
    },
    {
      t: T(L("POLITICIAN_U_S_REPRESENTATIVE"), L("POLITICIAN_REPRESENTANTE_FEDERAL"), L("POLITICIAN_DEPUTADO_FEDERAL")),
      icon: E("1f5f3-fe0f"),
      pay: 174000,
      term: 2,
      age: 25,
      edu: "uni",
      branch: "leg",
      difficulty: 7,
      fundBase: 90000,
      campaignCost: 25000,
      minApproval: 46,
      emp: T(L("POLITICIAN_U_S_HOUSE"), L("POLITICIAN_CA_MARA_DE_REPRESENTANTES"), L("POLITICIAN_CA_MARA_DOS_DEPUTADOS")),
      powers: [
        T(L("POLITICIAN_FILE_FEDERAL_BILLS"), L("POLITICIAN_PRESENTAR_PROYECTOS_FEDERALES"), L("POLITICIAN_APRESENTAR_PROJETOS_FEDERAIS")),
        T(L("POLITICIAN_VOTE_ON_FEDERAL_LAWS"), L("POLITICIAN_VOTAR_LAS_LEYES_FEDERALES"), L("POLITICIAN_VOTAR_AS_LEIS_FEDERAIS")),
        T(L("POLITICIAN_SERVE_ON_COMMITTEES"), L("POLITICIAN_TRABAJAR_EN_COMISIONES"), L("POLITICIAN_ATUAR_EM_COMISSO_ES")),
        T(L("POLITICIAN_VOTE_ON_IMPEACHMENT"), L("POLITICIAN_VOTAR_EL_IMPEACHMENT"), L("POLITICIAN_VOTAR_O_IMPEACHMENT")),
      ],
      about: T(
        L("POLITICIAN_A_SEAT_IN_THE_FEDERAL"),
        L("POLITICIAN_UN_ESCAN_O_EN_LA"),
        L("POLITICIAN_UMA_CADEIRA_NA_CA_MARA"),
      ),
    },
    {
      t: T(L("POLITICIAN_U_S_SENATOR"), L("POLITICIAN_SENADOR_FEDERAL"), L("POLITICIAN_SENADOR_FEDERAL")),
      icon: E("1f5f3-fe0f"),
      pay: 174000,
      term: 6,
      age: 30,
      edu: "uni",
      branch: "leg",
      difficulty: 11,
      fundBase: 200000,
      campaignCost: 60000,
      minApproval: 48,
      emp: T(L("POLITICIAN_U_S_SENATE"), L("POLITICIAN_SENADO_FEDERAL"), L("POLITICIAN_SENADO_FEDERAL")),
      powers: [
        T(L("POLITICIAN_FILE_FEDERAL_BILLS"), L("POLITICIAN_PRESENTAR_PROYECTOS_FEDERALES"), L("POLITICIAN_APRESENTAR_PROJETOS_FEDERAIS")),
        T(L("POLITICIAN_VOTE_ON_FEDERAL_LAWS"), L("POLITICIAN_VOTAR_LAS_LEYES_FEDERALES"), L("POLITICIAN_VOTAR_AS_LEIS_FEDERAIS")),
        T(L("POLITICIAN_CONFIRM_JUDGES_AND_CABINET_PICKS"), L("POLITICIAN_CONFIRMAR_JUECES_Y_MINISTROS"), L("POLITICIAN_CONFIRMAR_JUI_ZES_E_MINISTROS")),
        T(FL_I18N.L("POLITICIAN_FILIBUSTER"), L("POLITICIAN_HACER_FILIBUSTERISMO"), L("POLITICIAN_FAZER_OBSTRUC_A_O")),
      ],
      about: T(
        L("POLITICIAN_THE_UPPER_CHAMBER_OF_CONGRESS"),
        L("POLITICIAN_LA_CA_MARA_ALTA_DEL_2"),
        L("POLITICIAN_A_CA_MARA_ALTA_DO_2"),
      ),
    },
    {
      t: T(FL_I18N.L("JOBS_PRESIDENT"), FL_I18N.L("POLITICIAN_PRESIDENTE"), FL_I18N.L("POLITICIAN_PRESIDENTE")),
      icon: E("1f454"),
      pay: 400000,
      term: 4,
      age: 35,
      edu: "uni",
      branch: "exec",
      difficulty: 14,
      fundBase: 500000,
      campaignCost: 150000,
      minApproval: 50,
      emp: T(L("POLITICIAN_THE_WHITE_HOUSE"), L("POLITICIAN_LA_CASA_BLANCA"), L("POLITICIAN_A_CASA_BRANCA")),
      powers: [
        T(L("POLITICIAN_VETO_FEDERAL_BILLS"), L("POLITICIAN_VETAR_PROYECTOS_FEDERALES"), L("POLITICIAN_VETAR_PROJETOS_FEDERAIS")),
        T(L("POLITICIAN_ISSUE_EXECUTIVE_ORDERS"), L("POLITICIAN_EMITIR_O_RDENES_EJECUTIVAS"), L("POLITICIAN_EMITIR_ORDENS_EXECUTIVAS")),
        T(L("POLITICIAN_PARDON_CONVICTS"), L("POLITICIAN_INDULTAR_CONVICTOS"), L("POLITICIAN_INDULTAR_CONDENADOS")),
        T(L("POLITICIAN_APPOINT_SUPREME_COURT_JUSTICES"), L("POLITICIAN_NOMBRAR_JUECES_DE_LA_CORTE"), L("POLITICIAN_NOMEAR_JUI_ZES_DA_SUPREMA")),
        T(L("POLITICIAN_GIVE_THE_STATE_OF_THE"), L("POLITICIAN_DAR_EL_ESTADO_DE_LA"), L("POLITICIAN_FAZER_O_DISCURSO_DO_ESTADO")),
      ],
      about: T(
        L("POLITICIAN_THE_HIGHEST_OFFICE_YOU_SIGN"),
        L("POLITICIAN_EL_CARGO_MA_S_ALTO"),
        L("POLITICIAN_O_CARGO_MAIS_ALTO_VOCE"),
      ),
    },
  ];

  // ---------------------------------------------------------------- estado
  function freshState() {
    return {
      v: 1,
      active: false,
      candidate: null,
      rank: 0,
      party: 0,
      approval: 50,
      funds: 0,
      termStart: null,
      termEnd: null,
      terms: 0,
      bills: 0,
      laws: 0,
      seek: null,
      yrs: 0,
      committee: 0,
      sotuYear: null,
      lastResult: null,
      majority: rnd() < 0.5 ? 0 : 1,
      campaignName: "",
      history: [],
      eventYear: null,
      eventPending: false,
      eventLog: [],
      yr: null,
    };
  }

  function P() {
    const p = (state.politics ||= {});
    if (!p.v) Object.assign(p, freshState());
    if (p.majority == null) p.majority = rnd() < 0.5 ? 0 : 1;
    if (typeof p.campaignName !== "string") p.campaignName = "";
    if (!Array.isArray(p.history)) p.history = [];
    if (!Array.isArray(p.eventLog)) p.eventLog = [];
    if (p.eventPending == null) p.eventPending = false;
    if (!p.yr || p.yr.age !== state.age) p.yr = { age: state.age, acts: 0 };
    return p;
  }

  const currentOffice = (p) => OFFICES[p.active ? p.rank : p.candidate ? p.candidate.rank : 0];
  const officeSalary = (o) => Math.round(typeof wage === "function" ? wage(o.pay) : o.pay);
  const isElectionSeason = (p) => (p.candidate ? true : p.active && p.termEnd != null && year() >= p.termEnd - 1);

  // ---------------------------------------------------------------- efectos
  function recordHistory(p, kind, title, detail) {
    if (!p || !title) return;
    if (!Array.isArray(p.history)) p.history = [];
    p.history.push({ year: year(), kind, title, detail: detail || "" });
    if (p.history.length > 80) p.history.splice(0, p.history.length - 80);
  }

  function fx(p, f) {
    const rows = [];
    const sign = (n) => (n > 0 ? "+" : "") + Math.round(n);
    if (f.money) {
      const m = Math.round(f.money);
      state.money += m;
      if (m > 0 && typeof chaChing === "function") chaChing();
      rows.push([T(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"), FL_I18N.L("ARMS_EVENTS_DINERO"), FL_I18N.L("ARMS_EVENTS_DINHEIRO")), `${m > 0 ? "+" : "-"}${money(Math.abs(m))}`]);
    }
    if (f.funds) {
      const before = p.funds || 0;
      p.funds = Math.max(0, before + f.funds);
      const d = p.funds - before;
      if (d) rows.push([T(L("POLITICIAN_CAMPAIGN_FUNDS"), L("POLITICIAN_FONDOS_DE_CAMPAN_A"), L("POLITICIAN_FUNDOS_DE_CAMPANHA")), `${d > 0 ? "+" : "-"}${money(Math.abs(d))}`]);
    }
    if (f.approval) {
      const before = p.approval;
      p.approval = clampN(p.approval + f.approval, 0, 100);
      if (p.approval !== before) rows.push([T(FL_I18N.L("CHURCH_APPROVAL"), "Aprobación", "Aprovação"), `${sign(p.approval - before)}%`]);
    }
    if (f.happiness) {
      const before = state.stats.Happiness ?? 50;
      state.stats.Happiness = clampN(before + f.happiness, 0, 100);
      if (state.stats.Happiness !== before) rows.push([T(FL_I18N.L("LIFE_EVENTS_HAPPINESS"), FL_I18N.L("ARMS_EVENTS_FELICIDAD"), FL_I18N.L("ARMS_EVENTS_FELICIDADE")), sign(state.stats.Happiness - before)]);
      if (typeof renderStats === "function") renderStats();
    }
    if (f.laws) {
      p.laws = (p.laws || 0) + f.laws;
      rows.push([T(L("POLITICIAN_LAWS_PASSED"), L("POLITICIAN_LEYES_APROBADAS"), L("POLITICIAN_LEIS_APROVADAS")), p.laws]);
      if (f.lawTitle) recordHistory(p, "law", f.lawTitle, f.lawDetail);
    }
    if (f.bills) {
      p.bills = (p.bills || 0) + f.bills;
      rows.push([T(L("POLITICIAN_BILLS_FILED"), L("POLITICIAN_PROYECTOS_PRESENTADOS"), L("POLITICIAN_PROJETOS_APRESENTADOS")), p.bills]);
    }
    return rows;
  }

  function card(title, lead, rows, after) {
    jCard({
      tag: CAREER,
      iconSrc: ICON,
      title,
      lead,
      rows,
      choices: [[T("OK", FL_I18N.L("GOLIVE_LISTO"), FL_I18N.L("POLITICIAN_CERTO")), after || openPolitics]],
    });
  }

  // ---------------------------------------------------------------- temas y campaña
  function chooseTopic(a, p, o) {
    const topics = pickN(TOPICS, 3);
    jCard({
      tag: CAREER,
      iconSrc: a.icon,
      title: T(L("POLITICIAN_CHOOSE_A_TOPIC"), L("POLITICIAN_ELIGE_UN_TEMA"), L("POLITICIAN_ESCOLHA_UM_TEMA")),
      lead: a.ask || T(L("POLITICIAN_WHAT_WILL_YOU_FOCUS_ON"), L("POLITICIAN_EN_QUE_TE_VAS_A"), L("POLITICIAN_EM_QUE_VOCE_VAI_SE")),
      rows: [[T(FL_I18N.L("RELATIONSHIPS_AND_ACTION"), "Acción", "Ação"), a.t]],
      choices: topics.map((topic) => [
        topic.t,
        () => {
          if (!a.free) p.yr.acts++;
          if (typeof play === "function") play("choice");
          a.run(p, o, topic);
        },
      ]),
    });
  }

  function campaignNameCard(p, next) {
    const current = campaignLabel(p);
    ev.innerHTML =
      `<div class="jm-tag" style="margin-top:12px">${CAREER}</div>` +
      `<h4><img src="${ICON}" alt=""><span>${T(L("POLITICIAN_NAME_YOUR_CAMPAIGN"), L("POLITICIAN_PONLE_NOMBRE_A_TU_CAMPAN"), L("POLITICIAN_DE_UM_NOME_A_SUA"))}</span></h4>` +
      `<div class="lead">${T(L("POLITICIAN_THIS_IS_THE_NAME_VOTERS"), L("POLITICIAN_ESTE_ES_EL_NOMBRE_QUE"), L("POLITICIAN_ESTE_E_O_NOME_QUE"))}</div>` +
      `<label class="hr-lab">${T(L("POLITICIAN_CAMPAIGN_NAME"), L("POLITICIAN_NOMBRE_DE_LA_CAMPAN_A"), L("POLITICIAN_NOME_DA_CAMPANHA"))}</label>` +
      `<div class="hr-sel"><input id="pCampName" maxlength="32" autocomplete="off" spellcheck="false" style="width:100%;padding:9px 11px;border-radius:10px;border:1px solid #c8d1dc;font:inherit;color:#24313f"></div>` +
      `<button class="jm-apply ev-btn" id="pCampGo">${T(L("POLITICIAN_USE_THIS_NAME"), L("POLITICIAN_USAR_ESTE_NOMBRE"), L("POLITICIAN_USAR_ESTE_NOME"))}</button>`;
    ev.style.overflow = "visible";
    evWrap.classList.add("open");
    const input = document.getElementById("pCampName");
    input.value = current;
    const go = () => {
      const v = input.value.trim().slice(0, 32);
      p.campaignName = v || current;
      evWrap.classList.remove("open");
      ev.style.overflow = "";
      if (typeof play === "function") play("choice");
      next();
    };
    document.getElementById("pCampGo").onclick = go;
    input.onkeydown = (e) => {
      if (e.key === "Enter") go();
    };
    setTimeout(() => {
      try {
        input.focus();
        input.select();
      } catch {}
    }, 60);
  }

  function selfFundCard(p) {
    const max = Math.max(0, Math.floor(state.money || 0));
    if (max <= 0) return notice(CAREER, T(L("POLITICIAN_YOU_DON_T_HAVE_ANY"), L("POLITICIAN_NO_TIENES_DINERO_PERSONAL_PARA"), L("POLITICIAN_VOCE_NA_O_TEM_DINHEIRO")), null, true);
    const amounts = [500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000].filter((n) => n < max);
    amounts.push(max);
    const opts = [...new Set(amounts)].sort((a, b) => a - b);
    socSelCard({
      tag: CAREER,
      icon: ICON,
      title: T(L("POLITICIAN_ADD_PERSONAL_FUNDS"), L("POLITICIAN_AN_ADIR_FONDOS_PERSONALES"), L("POLITICIAN_ADICIONAR_FUNDOS_PESSOAIS")),
      lead: `${T(L("POLITICIAN_PERSONAL_MONEY"), L("POLITICIAN_DINERO_PERSONAL"), L("POLITICIAN_DINHEIRO_PESSOAL"))}: ${money(max)}`,
      label: T(L("POLITICIAN_AMOUNT_TO_TRANSFER"), L("POLITICIAN_CANTIDAD_A_TRANSFERIR"), L("POLITICIAN_VALOR_A_TRANSFERIR")),
      opts: opts.map((n) => money(n)),
      btn: T(L("POLITICIAN_TRANSFER_TO_CAMPAIGN"), L("POLITICIAN_TRANSFERIR_A_LA_CAMPAN_A"), L("POLITICIAN_TRANSFERIR_PARA_A_CAMPANHA")),
      onGo: (i) => {
        const amount = opts[i] || 0;
        if (amount <= 0 || amount > (state.money || 0)) return notice(CAREER, T(L("POLITICIAN_YOU_DON_T_HAVE_THAT"), L("POLITICIAN_NO_TIENES_TANTO_DINERO_PERSONAL"), L("POLITICIAN_VOCE_NA_O_TEM_TANTO")), null, true);
        const rows = fx(p, { money: -amount, funds: amount });
        card(T(L("POLITICIAN_CAMPAIGN_FUNDED"), L("POLITICIAN_CAMPAN_A_FINANCIADA"), L("POLITICIAN_CAMPANHA_FINANCIADA")), T(L("POLITICIAN_YOU_MOVED_YOUR_OWN_MONEY"), L("POLITICIAN_MOVISTE_TU_PROPIO_DINERO_A"), L("POLITICIAN_VOCE_MOVEU_SEU_PRO_PRIO")), rows);
      },
    });
  }

  // ---------------------------------------------------------------- elecciones
  function opponent(p) {
    const first = [FL_I18N.L("POLITICIAN_ALAN"), FL_I18N.L("POLITICIAN_BARBARA"), FL_I18N.L("GANG_CURTIS"), FL_I18N.L("POLITICIAN_DIANA"), FL_I18N.L("BUSINESSES_AND_EDWARD"), FL_I18N.L("SPIRITS_AND_GLORIA"), FL_I18N.L("MENUS_AND_HAROLD"), FL_I18N.L("POLITICIAN_IRENE"), FL_I18N.L("BUSINESSES_AND_JAMES"), FL_I18N.L("POLITICIAN_KAREN"), FL_I18N.L("POLITICIAN_LOUIS"), FL_I18N.L("BUSINESSES_AND_MARTHA"), FL_I18N.L("POLITICIAN_NORMAN"), FL_I18N.L("POLITICIAN_OLIVIA"), FL_I18N.L("BUSINESSES_AND_PETER"), FL_I18N.L("MAFIA_ROSA"), FL_I18N.L("BUSINESSES_AND_SAMUEL"), FL_I18N.L("MAFIA_TERESA"), FL_I18N.L("GANG_VICTOR"), FL_I18N.L("POLITICIAN_WENDY")];
    const last = [FL_I18N.L("SIM_SWAPPING_BENNETT"), FL_I18N.L("POLITICIAN_CALDWELL"), FL_I18N.L("POLITICIAN_DALTON"), FL_I18N.L("POLITICIAN_EVERETT"), FL_I18N.L("LANDLORD_FOSTER"), FL_I18N.L("POLITICIAN_GAINES"), FL_I18N.L("VAMPIRE_HOLLOWAY"), FL_I18N.L("POLITICIAN_INGRAM"), FL_I18N.L("POLITICIAN_JENNINGS"), FL_I18N.L("POLITICIAN_KELLER"), FL_I18N.L("POLITICIAN_LAWSON"), FL_I18N.L("DIRECTOR_DATA_MERCER"), FL_I18N.L("POLITICIAN_NORRIS"), FL_I18N.L("POLITICIAN_OSBORNE"), FL_I18N.L("FAMILY_DIVORCE_PRUITT"), FL_I18N.L("CARTEL_QUINTERO"), FL_I18N.L("POLITICIAN_REEVES"), FL_I18N.L("POLITICIAN_SUTTON"), FL_I18N.L("POLITICIAN_THORNTON"), FL_I18N.L("CHESS_VARGAS")];
    const party = p.party === 0 ? 1 : p.party === 1 ? 0 : pick([0, 1]);
    return { name: `${pick(first)} ${pick(last)}`, party: PARTIES[party].name };
  }

  function electionShare(rank, incumbent, p) {
    const o = OFFICES[rank];
    const approval = (p.approval - 50) * 0.6;
    const funds = Math.min(14, Math.sqrt(Math.max(0, p.funds || 0) / o.fundBase) * 4);
    const charisma = (((state.stats.Looks ?? 50) + (state.stats.Smarts ?? 50)) / 2 - 50) * 0.2;
    const party = p.party === 2 ? 1 : p.party === p.majority ? 1 : 0;
    const inc = incumbent ? 4 : 0;
    const noise = ri(-9, 9);
    return clampN(Math.round(50 + approval + funds + charisma + party + inc + noise - o.difficulty), 15, 88);
  }

  function takeOffice(p, rank) {
    const o = OFFICES[rank];
    const same = p.active && p.rank === rank;
    p.active = true;
    p.candidate = null;
    p.rank = rank;
    p.termStart = year();
    p.termEnd = year() + o.term;
    p.terms = same ? (p.terms || 0) + 1 : 1;
    p.seek = null;
    p.committee = 0;
    p.sotuYear = null;
    p.approval = clampN(p.approval + 5, 0, 100);
    p.yrs = 0;
    state.job = {
      t: o.t,
      c: FL_I18N.L("JOBS_GOVERNMENT"),
      emp: o.emp,
      pay: officeSalary(o),
      icon: o.icon,
      politician: true,
      perf: p.approval,
      yrs: 0,
    };
    if (typeof renderStats === "function") renderStats();
  }

  function leaveOffice(p, reason) {
    p.active = false;
    p.candidate = null;
    p.seek = null;
    p.termEnd = null;
    p.lastResult = reason;
    if (state.job && state.job.politician) state.job = null;
  }

  function resolveElection(rank) {
    const p = P();
    const o = OFFICES[rank];
    const incumbent = p.active && p.rank === rank;
    const share = electionShare(rank, incumbent, p);
    const opp = opponent(p);
    const win = share >= 50;
    const rows = [
      [T(L("POLITICIAN_POLITICAL_OFFICE"), L("POLITICIAN_CARGO_POLI_TICO"), L("POLITICIAN_CARGO_POLI_TICO")), o.t],
      [T(FL_I18N.L("POLITICIAN_CAMPAIGN"), "Campaña", FL_I18N.L("POLITICIAN_CAMPANHA")), esc(campaignLabel(p))],
      [T(L("CARTEL_YOUR_SHARE"), L("POLITICIAN_TU_PORCENTAJE"), L("POLITICIAN_SUA_PORCENTAGEM")), `${share}%`],
      [T(FL_I18N.L("PENALTY_OPPONENT"), FL_I18N.L("DRIFT_TRACK_RIVAL"), FL_I18N.L("DRIFT_TRACK_RIVAL")), `${opp.name} (${opp.party})`],
      [T(L("POLITICIAN_OPPONENT_SHARE"), L("POLITICIAN_PORCENTAJE_DEL_RIVAL"), L("POLITICIAN_PORCENTAGEM_DO_RIVAL")), `${100 - share}%`],
    ];
    if (win) {
      takeOffice(p, rank);
      rows.push([T(FL_I18N.L("BASKETBALL_RESULT"), FL_I18N.L("POLITICIAN_RESULTADO"), FL_I18N.L("POLITICIAN_RESULTADO")), T(L("LIFE_STAGES_YOU_WON"), "¡Ganaste!", L("POLITICIAN_VOCE_VENCEU"))]);
      say(`${T(L("POLITICIAN_I_WON_THE_ELECTION_FOR"), L("POLITICIAN_GANE_LA_ELECCIO_N_PARA"), L("POLITICIAN_VENCI_A_ELEIC_A_O"))} ${o.t}.`);
    } else {
      leaveOffice(p, "lost");
      p.approval = clampN(p.approval - 6, 0, 100);
      rows.push([T(FL_I18N.L("BASKETBALL_RESULT"), FL_I18N.L("POLITICIAN_RESULTADO"), FL_I18N.L("POLITICIAN_RESULTADO")), T(L("POLITICIAN_YOU_LOST"), FL_I18N.L("POLITICIAN_PERDISTE"), L("POLITICIAN_VOCE_PERDEU"))]);
      say(`${T(L("POLITICIAN_I_LOST_THE_ELECTION_FOR"), L("POLITICIAN_PERDI_LA_ELECCIO_N_PARA"), L("POLITICIAN_PERDI_A_ELEIC_A_O"))} ${o.t}.`);
    }
    return { o, share, opp, win, rows };
  }

  function showElection(res) {
    jCard({
      tag: CAREER,
      iconSrc: E("1f5f3-fe0f"),
      title: T(L("POLITICIAN_ELECTION_NIGHT"), L("POLITICIAN_NOCHE_DE_ELECCIONES"), L("POLITICIAN_NOITE_DE_ELEIC_O_ES")),
      lead: res.win
        ? T(L("POLITICIAN_THE_RESULTS_ARE_IN_YOU"), L("POLITICIAN_YA_SALIERON_LOS_RESULTADOS_GANASTE"), L("POLITICIAN_OS_RESULTADOS_SAI_RAM_VOCE"))
        : T(L("POLITICIAN_THE_RESULTS_ARE_IN_YOU_2"), L("POLITICIAN_YA_SALIERON_LOS_RESULTADOS_PERDISTE"), L("POLITICIAN_OS_RESULTADOS_SAI_RAM_VOCE_2")),
      rows: res.rows,
      choices: [[T("OK", FL_I18N.L("GOLIVE_LISTO"), FL_I18N.L("POLITICIAN_CERTO")), openPolitics]],
    });
  }

  // ---------------------------------------------------------------- acciones
  const ACTIONS = [
    {
      id: "speech",
      icon: E("1f3a4"),
      t: T(L("POLITICIAN_GIVE_A_SPEECH"), L("POLITICIAN_DAR_UN_DISCURSO"), L("POLITICIAN_FAZER_UM_DISCURSO")),
      s: T(L("POLITICIAN_WIN_OVER_THE_CROWD"), L("POLITICIAN_GANARTE_AL_PU_BLICO"), L("POLITICIAN_CONQUISTAR_O_PU_BLICO")),
      ask: T(L("POLITICIAN_WHAT_WILL_YOUR_SPEECH_BE"), L("POLITICIAN_SOBRE_QUE_VA_A_SER"), L("POLITICIAN_SOBRE_O_QUE_SERA_SEU")),
      run(p, o, topic) {
        const bad = rnd() < 0.1 + riskOf(topic) * 0.02;
        if (bad) {
          const rows = [...topicRows(topic), ...fx(p, { approval: -ri(3, 7) })];
          card(T(L("POLITICIAN_A_BAD_SPEECH"), L("POLITICIAN_UN_MAL_DISCURSO"), L("POLITICIAN_UM_DISCURSO_RUIM")), T(L("POLITICIAN_YOU_STUMBLED_OVER_YOUR_WORDS"), L("POLITICIAN_TE_TRABASTE_Y_EL_CLIP"), L("POLITICIAN_VOCE_TROPEC_OU_NAS_PALAVRAS")), rows);
        } else {
          const rows = [...topicRows(topic), ...fx(p, { approval: ri(2, 6) + appealOf(topic), happiness: 1 })];
          card(T(L("POLITICIAN_GIVE_A_SPEECH"), L("POLITICIAN_DAR_UN_DISCURSO"), L("POLITICIAN_FAZER_UM_DISCURSO")), T(L("POLITICIAN_YOU_GAVE_A_STRONG_SPEECH"), L("POLITICIAN_DISTE_UN_DISCURSO_FUERTE_Y"), L("POLITICIAN_VOCE_FEZ_UM_DISCURSO_FORTE")), rows);
        }
      },
    },
    {
      id: "townhall",
      icon: E("1f91d"),
      t: T(L("POLITICIAN_TOWN_HALL"), L("POLITICIAN_AUDIENCIA_PU_BLICA"), L("POLITICIAN_ASSEMBLEIA_PU_BLICA")),
      s: T(L("POLITICIAN_MEET_YOUR_CONSTITUENTS"), L("POLITICIAN_CONOCE_A_TUS_VOTANTES"), L("POLITICIAN_ENCONTRE_SEUS_ELEITORES")),
      ask: T(L("POLITICIAN_WHAT_WILL_YOU_HEAR_FROM"), L("POLITICIAN_SOBRE_QUE_TE_VAN_A"), L("POLITICIAN_SOBRE_O_QUE_SEUS_ELEITORES")),
      run(p, o, topic) {
        const rows = [...topicRows(topic), ...fx(p, { approval: ri(1, 4) + appealOf(topic), happiness: 2 })];
        card(T(L("POLITICIAN_TOWN_HALL"), L("POLITICIAN_AUDIENCIA_PU_BLICA"), L("POLITICIAN_ASSEMBLEIA_PU_BLICA")), T(L("POLITICIAN_YOU_LISTENED_TO_COMPLAINTS_ABOUT"), L("POLITICIAN_ESCUCHASTE_QUEJAS_SOBRE_BACHES_ESCUELAS"), L("POLITICIAN_VOCE_OUVIU_RECLAMAC_O_ES")), rows);
      },
    },
    {
      id: "fundraise",
      icon: E("1f4b0"),
      t: T(FL_I18N.L("POLITICIAN_FUNDRAISER"), L("POLITICIAN_RECAUDAR_FONDOS"), L("POLITICIAN_ARRECADAR_FUNDOS")),
      s: T(L("POLITICIAN_FILL_THE_CAMPAIGN_WAR_CHEST"), L("POLITICIAN_LLENAR_LA_CAJA_DE_CAMPAN"), L("POLITICIAN_ENCHER_O_CAIXA_DE_CAMPANHA")),
      ask: T(L("POLITICIAN_WHAT_WILL_YOU_PITCH_TO"), L("POLITICIAN_QUE_LES_VAS_A_VENDER"), L("POLITICIAN_O_QUE_VOCE_VAI_APRESENTAR")),
      run(p, o, topic) {
        const raised = Math.round(o.fundBase * (0.7 + rnd() * 0.6 + appealOf(topic) * 0.05));
        const rows = [...topicRows(topic), ...fx(p, { funds: raised, approval: -ri(0, 2) })];
        card(T(FL_I18N.L("POLITICIAN_FUNDRAISER"), L("POLITICIAN_RECAUDAR_FONDOS"), L("POLITICIAN_ARRECADAR_FUNDOS")), T(L("POLITICIAN_DONORS_WROTE_CHECKS_SOME_OF"), L("POLITICIAN_LOS_DONANTES_FIRMARON_CHEQUES_ALGUNOS"), L("POLITICIAN_OS_DOADORES_ASSINARAM_CHEQUES_ALGUNS")), rows);
      },
    },
    {
      id: "press",
      icon: E("1f4e3"),
      t: T(L("POLITICIAN_PRESS_INTERVIEW"), L("POLITICIAN_ENTREVISTA_DE_PRENSA"), L("POLITICIAN_ENTREVISTA_A_IMPRENSA")),
      s: T(L("POLITICIAN_FACE_THE_MEDIA"), L("POLITICIAN_ENFRENTA_A_LOS_MEDIOS"), L("POLITICIAN_ENFRENTE_A_MI_DIA")),
      ask: T(L("POLITICIAN_WHAT_WILL_YOU_TALK_ABOUT"), L("POLITICIAN_DE_QUE_VAS_A_HABLAR"), L("POLITICIAN_SOBRE_O_QUE_VOCE_VAI")),
      run(p, o, topic) {
        const good = rnd() < 0.55 + appealOf(topic) * 0.03 - riskOf(topic) * 0.03;
        if (good) {
          const rows = [...topicRows(topic), ...fx(p, { approval: ri(2, 6) + appealOf(topic) })];
          card(T(L("POLITICIAN_PRESS_INTERVIEW"), L("POLITICIAN_ENTREVISTA_DE_PRENSA"), L("POLITICIAN_ENTREVISTA_A_IMPRENSA")), T(L("POLITICIAN_YOU_HANDLED_THE_QUESTIONS_WELL"), L("POLITICIAN_MANEJASTE_LAS_PREGUNTAS_BIEN_Y"), L("POLITICIAN_VOCE_LIDOU_BEM_COM_AS")), rows);
        } else {
          const rows = [...topicRows(topic), ...fx(p, { approval: -ri(2, 7) })];
          card(T(L("POLITICIAN_PRESS_INTERVIEW"), L("POLITICIAN_ENTREVISTA_DE_PRENSA"), L("POLITICIAN_ENTREVISTA_A_IMPRENSA")), T(L("POLITICIAN_YOU_GOT_DEFENSIVE_AND_THE"), L("POLITICIAN_TE_PUSISTE_A_LA_DEFENSIVA"), L("POLITICIAN_VOCE_FICOU_NA_DEFENSIVA_E")), rows);
        }
      },
    },
    {
      id: "rally",
      icon: E("1f4e2"),
      t: T(L("POLITICIAN_CAMPAIGN_RALLY"), L("POLITICIAN_MITIN_DE_CAMPAN_A"), L("POLITICIAN_COMI_CIO_DE_CAMPANHA")),
      s: T(L("POLITICIAN_SPEND_CAMPAIGN_FUNDS_TO_FIRE"), L("POLITICIAN_GASTA_FONDOS_PARA_ENCENDER_A"), L("POLITICIAN_GASTE_FUNDOS_PARA_ANIMAR_OS")),
      ask: T(L("POLITICIAN_WHAT_WILL_YOUR_RALLY_FOCUS"), L("POLITICIAN_EN_QUE_SE_VA_A"), L("POLITICIAN_EM_QUE_SEU_COMI_CIO")),
      run(p, o, topic) {
        const cost = o.campaignCost;
        if ((p.funds || 0) < cost) {
          const rows = [...topicRows(topic), ...fx(p, { approval: 1 })];
          return card(T(L("POLITICIAN_CAMPAIGN_RALLY"), L("POLITICIAN_MITIN_DE_CAMPAN_A"), L("POLITICIAN_COMI_CIO_DE_CAMPANHA")), T(L("POLITICIAN_YOU_COULDN_T_AFFORD_A"), L("POLITICIAN_NO_TE_ALCANZO_PARA_UN"), L("POLITICIAN_VOCE_NA_O_TINHA_DINHEIRO")), rows);
        }
        const rows = [...topicRows(topic), ...fx(p, { funds: -cost, approval: ri(4, 9) + appealOf(topic), happiness: 1 })];
        card(T(L("POLITICIAN_CAMPAIGN_RALLY"), L("POLITICIAN_MITIN_DE_CAMPAN_A"), L("POLITICIAN_COMI_CIO_DE_CAMPANHA")), T(L("POLITICIAN_THE_RALLY_WAS_PACKED_YOUR"), L("POLITICIAN_EL_MITIN_SE_LLENO_TU"), L("POLITICIAN_O_COMI_CIO_LOTOU_SEU")), rows);
      },
    },
    {
      id: "debate",
      icon: E("1f3a4"),
      t: T(L("POLITICIAN_DEBATE_YOUR_OPPONENT"), L("POLITICIAN_DEBATIR_CON_TU_RIVAL"), L("POLITICIAN_DEBATER_COM_SEU_RIVAL")),
      s: T(L("POLITICIAN_HIGH_RISK_HIGH_REWARD"), L("POLITICIAN_MUCHO_RIESGO_MUCHA_RECOMPENSA"), L("POLITICIAN_MUITO_RISCO_MUITA_RECOMPENSA")),
      topic: false,
      when: (p) => isElectionSeason(p),
      run(p) {
        startDebate(p);
      },
    },
    {
      id: "poll",
      icon: E("1f4ca"),
      free: true,
      topic: false,
      t: T(L("POLITICIAN_CHECK_THE_POLLS"), L("POLITICIAN_VER_LAS_ENCUESTAS"), L("POLITICIAN_VER_AS_PESQUISAS")),
      s: T(L("POLITICIAN_SEE_WHERE_YOU_STAND"), L("POLITICIAN_MIRA_CO_MO_VAS"), L("POLITICIAN_VEJA_COMO_VOCE_ESTA")),
      run(p) {
        const target = p.active ? (p.seek != null ? p.seek : p.rank) : p.candidate.rank;
        const share = electionShare(target, p.active && p.rank === target, p);
        const rows = [
          [T(L("POLITICIAN_POLITICAL_OFFICE"), L("POLITICIAN_CARGO_POLI_TICO"), L("POLITICIAN_CARGO_POLI_TICO")), OFFICES[target].t],
          [T(L("POLITICIAN_PROJECTED_SHARE"), L("POLITICIAN_PORCENTAJE_PROYECTADO"), L("POLITICIAN_PORCENTAGEM_PROJETADA")), `${share}%`],
          [T(FL_I18N.L("CHURCH_APPROVAL"), "Aprobación", "Aprovação"), `${p.approval}%`],
          [T(L("POLITICIAN_CAMPAIGN_FUNDS"), L("POLITICIAN_FONDOS_DE_CAMPAN_A"), L("POLITICIAN_FUNDOS_DE_CAMPANHA")), money(p.funds || 0)],
        ];
        card(T(L("POLITICIAN_THE_POLLS"), L("POLITICIAN_LAS_ENCUESTAS"), L("POLITICIAN_AS_PESQUISAS")), T(L("POLITICIAN_POLLS_ARE_A_SNAPSHOT_NOT"), L("POLITICIAN_LAS_ENCUESTAS_SON_UNA_FOTO"), L("POLITICIAN_AS_PESQUISAS_SA_O_UMA")), rows);
      },
    },
    {
      id: "bill",
      icon: E("1f4dc"),
      branch: "leg",
      t: T(L("POLITICIAN_FILE_A_BILL"), L("POLITICIAN_PRESENTAR_UN_PROYECTO"), L("POLITICIAN_APRESENTAR_UM_PROJETO")),
      s: T(L("POLITICIAN_WRITE_A_LAW_AND_FIGHT"), L("POLITICIAN_ESCRIBE_UNA_LEY_Y_PELEA"), L("POLITICIAN_ESCREVA_UMA_LEI_E_LUTE")),
      ask: T(L("POLITICIAN_WHAT_SHOULD_YOUR_BILL_FOCUS"), L("POLITICIAN_EN_QUE_SE_DEBE_ENFOCAR"), L("POLITICIAN_EM_QUE_SEU_PROJETO_DEVE")),
      run(p, o, topic) {
        const rows = [...topicRows(topic), ...fx(p, { bills: 1 })];
        const bonus = p.committee ? 0.15 : 0;
        p.committee = 0;
        const pass = 0.35 + p.approval / 250 + (p.party === 2 ? 0 : p.party === p.majority ? 0.1 : -0.05) + bonus + appealOf(topic) * 0.02 - riskOf(topic) * 0.02;
        if (rnd() < pass) {
          rows.push(...fx(p, { laws: 1, approval: ri(2, 6), lawTitle: T(FL_I18N.L("POLITICIAN_BILL"), FL_I18N.L("POLITICIAN_PROYECTO"), FL_I18N.L("POLITICIAN_PROJETO")), lawDetail: topic ? topic.t : "" }));
          card(T(L("POLITICIAN_BILL_PASSED"), L("POLITICIAN_PROYECTO_APROBADO"), L("POLITICIAN_PROJETO_APROVADO")), T(L("POLITICIAN_YOUR_BILL_MADE_IT_THROUGH"), L("POLITICIAN_TU_PROYECTO_PASO_TU_NOMBRE"), L("POLITICIAN_SEU_PROJETO_PASSOU_SEU_NOME")), rows);
        } else {
          rows.push(...fx(p, { approval: -ri(0, 3) }));
          card(T(L("POLITICIAN_BILL_FAILED"), L("POLITICIAN_PROYECTO_RECHAZADO"), L("POLITICIAN_PROJETO_REJEITADO")), T(L("POLITICIAN_THE_BILL_DIED_IN_COMMITTEE"), L("POLITICIAN_EL_PROYECTO_MURIO_EN_COMISIO"), L("POLITICIAN_O_PROJETO_MORREU_NA_COMISSA")), rows);
        }
      },
    },
    {
      id: "vote",
      icon: E("1f5f3-fe0f"),
      branch: "leg",
      t: T(L("POLITICIAN_VOTE_ON_A_BILL"), L("POLITICIAN_VOTAR_UN_PROYECTO"), L("POLITICIAN_VOTAR_UM_PROJETO")),
      s: T(L("POLITICIAN_TAKE_A_SIDE_ON_THE"), L("POLITICIAN_TOMA_PARTIDO_EN_EL_PLENO"), L("POLITICIAN_TOME_PARTIDO_NO_PLENA_RIO")),
      ask: T(L("POLITICIAN_WHAT_IS_THE_BILL_ABOUT"), L("POLITICIAN_DE_QUE_TRATA_EL_PROYECTO"), L("POLITICIAN_SOBRE_O_QUE_E_O")),
      run(p, o, topic) {
        jCard({
          tag: CAREER,
          iconSrc: ICON,
          title: T(L("POLITICIAN_VOTE_ON_A_BILL"), L("POLITICIAN_VOTAR_UN_PROYECTO"), L("POLITICIAN_VOTAR_UM_PROJETO")),
          lead: T(L("POLITICIAN_A_CONTROVERSIAL_BILL_IS_ON"), L("POLITICIAN_HAY_UN_PROYECTO_CONTROVERTIDO_EN"), L("POLITICIAN_HA_UM_PROJETO_POLE_MICO")),
          rows: [...topicRows(topic), [T(FL_I18N.L("POLITICIAN_BILL"), FL_I18N.L("POLITICIAN_PROYECTO"), FL_I18N.L("POLITICIAN_PROJETO")), T(L("POLITICIAN_OMNIBUS_REFORM_ACT"), L("POLITICIAN_LEY_DE_REFORMA_O_MNIBUS"), L("POLITICIAN_LEI_DE_REFORMA_ABRANGENTE"))]],
          choices: [
            [T(L("POLITICIAN_VOTE_YES"), L("POLITICIAN_VOTAR_SI"), L("POLITICIAN_VOTAR_SIM")), () => {
              const rows = [...topicRows(topic), ...fx(p, { approval: ri(1, 5) + Math.round(appealOf(topic) / 2), laws: 1, lawTitle: T(L("POLITICIAN_OMNIBUS_REFORM_ACT"), L("POLITICIAN_LEY_DE_REFORMA_O_MNIBUS"), L("POLITICIAN_LEI_DE_REFORMA_ABRANGENTE")), lawDetail: topic ? topic.t : "" })];
              card(T(L("POLITICIAN_VOTE_ON_A_BILL"), L("POLITICIAN_VOTAR_UN_PROYECTO"), L("POLITICIAN_VOTAR_UM_PROJETO")), T(L("POLITICIAN_YOU_VOTED_YES_YOUR_ALLIES"), L("POLITICIAN_VOTASTE_SI_TUS_ALIADOS_ESTA"), L("POLITICIAN_VOCE_VOTOU_SIM_SEUS_ALIADOS")), rows);
            }],
            [T(L("POLITICIAN_VOTE_NO"), L("POLITICIAN_VOTAR_NO"), L("POLITICIAN_VOTAR_NA_O")), () => {
              const rows = [...topicRows(topic), ...fx(p, { approval: -ri(1, 4), happiness: 1 })];
              card(T(L("POLITICIAN_VOTE_ON_A_BILL"), L("POLITICIAN_VOTAR_UN_PROYECTO"), L("POLITICIAN_VOTAR_UM_PROJETO")), T(L("POLITICIAN_YOU_VOTED_NO_SOME_PEOPLE"), L("POLITICIAN_VOTASTE_NO_UNOS_LO_LLAMAN"), L("POLITICIAN_VOCE_VOTOU_NA_O_ALGUNS")), rows);
            }],
          ],
        });
      },
    },
    {
      id: "committee",
      icon: E("1f3db-fe0f"),
      branch: "leg",
      t: T(L("POLITICIAN_COMMITTEE_HEARING"), L("POLITICIAN_AUDIENCIA_EN_COMISIO_N"), L("POLITICIAN_AUDIE_NCIA_NA_COMISSA_O")),
      s: T(L("POLITICIAN_BUILD_SUPPORT_FOR_YOUR_NEXT"), L("POLITICIAN_CONSTRUYE_APOYO_PARA_TU_PRO"), L("POLITICIAN_CONSTRUA_APOIO_PARA_SEU_PRO")),
      ask: T(L("POLITICIAN_WHAT_WILL_THE_HEARING_FOCUS"), L("POLITICIAN_EN_QUE_SE_VA_A_2"), L("POLITICIAN_EM_QUE_A_AUDIE_NCIA")),
      run(p, o, topic) {
        p.committee = 1;
        const rows = [...topicRows(topic), ...fx(p, { approval: ri(0, 3) + appealOf(topic) })];
        card(T(L("POLITICIAN_COMMITTEE_HEARING"), L("POLITICIAN_AUDIENCIA_EN_COMISIO_N"), L("POLITICIAN_AUDIE_NCIA_NA_COMISSA_O")), T(L("POLITICIAN_YOU_QUESTIONED_WITNESSES_AND_MADE"), L("POLITICIAN_INTERROGASTE_TESTIGOS_Y_DEFENDISTE_TU"), L("POLITICIAN_VOCE_QUESTIONOU_TESTEMUNHAS_E_DEFENDEU")), rows);
      },
    },
    {
      id: "filibuster",
      icon: E("1f4e2"),
      branch: "leg",
      when: (p) => p.rank === 4 || p.rank === 7,
      t: T(FL_I18N.L("POLITICIAN_FILIBUSTER"), FL_I18N.L("POLITICIAN_FILIBUSTERISMO"), "Obstrução"),
      s: T(L("POLITICIAN_BLOCK_A_BILL_WITH_YOUR"), L("POLITICIAN_BLOQUEA_UN_PROYECTO_CON_TU"), L("POLITICIAN_BLOQUEIE_UM_PROJETO_COM_SUA")),
      ask: T(L("POLITICIAN_WHAT_WILL_YOU_SPEAK_ABOUT"), L("POLITICIAN_SOBRE_QUE_VAS_A_HABLAR"), L("POLITICIAN_SOBRE_O_QUE_VOCE_VAI_2")),
      run(p, o, topic) {
        const rows = [...topicRows(topic), ...fx(p, { approval: -ri(1, 4), happiness: -1 })];
        card(T(FL_I18N.L("POLITICIAN_FILIBUSTER"), FL_I18N.L("POLITICIAN_FILIBUSTERISMO"), "Obstrução"), T(L("POLITICIAN_YOU_HELD_THE_FLOOR_FOR"), L("POLITICIAN_TE_QUEDASTE_CON_LA_PALABRA"), L("POLITICIAN_VOCE_SEGUROU_O_PLENA_RIO")), rows);
      },
    },
    {
      id: "veto",
      icon: E("1f6e1-fe0f"),
      branch: "exec",
      when: (p) => p.rank >= 2,
      t: T(L("POLITICIAN_VETO_A_BILL"), L("POLITICIAN_VETAR_UN_PROYECTO"), L("POLITICIAN_VETAR_UM_PROJETO")),
      s: T(L("POLITICIAN_KILL_A_LAW_YOU_OPPOSE"), L("POLITICIAN_MATA_UNA_LEY_QUE_TE"), L("POLITICIAN_MATE_UMA_LEI_QUE_VOCE")),
      ask: T(L("POLITICIAN_WHAT_IS_THE_BILL_ABOUT"), L("POLITICIAN_DE_QUE_TRATA_EL_PROYECTO"), L("POLITICIAN_SOBRE_O_QUE_E_O")),
      run(p, o, topic) {
        jCard({
          tag: CAREER,
          iconSrc: ICON,
          title: T(L("POLITICIAN_VETO_A_BILL"), L("POLITICIAN_VETAR_UN_PROYECTO"), L("POLITICIAN_VETAR_UM_PROJETO")),
          lead: T(L("POLITICIAN_THE_LEGISLATURE_PASSED_A_BILL"), L("POLITICIAN_LA_LEGISLATURA_APROBO_UN_PROYECTO"), L("POLITICIAN_A_LEGISLATURA_APROVOU_UM_PROJETO")),
          rows: topicRows(topic),
          choices: [
            [T(L("MILEV_DELTA_VETO_IT"), FL_I18N.L("POLITICIAN_VETARLO"), FL_I18N.L("POLITICIAN_VETAR")), () => {
              const rows = [...topicRows(topic), ...fx(p, { approval: -ri(1, 4), happiness: 1 })];
              card(T(FL_I18N.L("POLITICIAN_VETOED"), FL_I18N.L("POLITICIAN_VETADO"), FL_I18N.L("POLITICIAN_VETADO")), T("You vetoed the bill. Your base cheered; the other side called you a tyrant.", "Vetaste el proyecto. Tu base celebró; el otro lado te llamó tirano.", "Você vetou o projeto. Sua base comemorou; o outro lado chamou você de tirano."), rows);
            }],
            [T(L("MILEV_GENERAL_SIGN_IT"), FL_I18N.L("POLITICIAN_FIRMARLO"), FL_I18N.L("CHESS_EVENTS_ASSINAR")), () => {
              const rows = [...topicRows(topic), ...fx(p, { approval: ri(1, 4), laws: 1, lawTitle: T(L("POLITICIAN_OMNIBUS_REFORM_ACT"), L("POLITICIAN_LEY_DE_REFORMA_O_MNIBUS"), L("POLITICIAN_LEI_DE_REFORMA_ABRANGENTE")), lawDetail: topic ? topic.t : "" })];
              card(T(FL_I18N.L("FIGHTER_SIGNED"), FL_I18N.L("POLITICIAN_FIRMADO"), FL_I18N.L("POLITICIAN_ASSINADO")), T(L("POLITICIAN_YOU_SIGNED_THE_BILL_INTO"), L("POLITICIAN_FIRMASTE_EL_PROYECTO_COMO_LEY"), L("POLITICIAN_VOCE_ASSINOU_O_PROJETO_COMO")), rows);
            }],
          ],
        });
      },
    },
    {
      id: "order",
      icon: E("1f4dc"),
      branch: "exec",
      when: (p) => p.rank >= 2,
      t: T(L("POLITICIAN_EXECUTIVE_ORDER"), L("POLITICIAN_ORDEN_EJECUTIVA"), L("POLITICIAN_ORDEM_EXECUTIVA")),
      s: T(L("POLITICIAN_ACT_WITHOUT_THE_LEGISLATURE"), L("POLITICIAN_ACTU_A_SIN_LA_LEGISLATURA"), L("POLITICIAN_AJA_SEM_A_LEGISLATURA")),
      ask: T(L("POLITICIAN_WHAT_WILL_YOUR_ORDER_DO"), L("POLITICIAN_QUE_VA_A_HACER_TU"), L("POLITICIAN_O_QUE_SUA_ORDEM_VAI")),
      run(p, o, topic) {
        if (rnd() < 0.65 + appealOf(topic) * 0.02 - riskOf(topic) * 0.02) {
          const rows = [...topicRows(topic), ...fx(p, { laws: 1, approval: ri(1, 4), lawTitle: T(L("POLITICIAN_EXECUTIVE_ORDER"), L("POLITICIAN_ORDEN_EJECUTIVA"), L("POLITICIAN_ORDEM_EXECUTIVA")), lawDetail: topic ? topic.t : "" })];
          card(T(L("POLITICIAN_EXECUTIVE_ORDER"), L("POLITICIAN_ORDEN_EJECUTIVA"), L("POLITICIAN_ORDEM_EXECUTIVA")), T(L("POLITICIAN_YOU_SIGNED_AN_ORDER_AND"), L("POLITICIAN_FIRMASTE_UNA_ORDEN_Y_ENTRO"), L("POLITICIAN_VOCE_ASSINOU_UMA_ORDEM_E")), rows);
        } else {
          const rows = [...topicRows(topic), ...fx(p, { approval: -ri(2, 6) })];
          card(T(L("POLITICIAN_EXECUTIVE_ORDER"), L("POLITICIAN_ORDEN_EJECUTIVA"), L("POLITICIAN_ORDEM_EXECUTIVA")), T(L("POLITICIAN_CRITICS_CALLED_IT_AN_ABUSE"), L("POLITICIAN_LOS_CRI_TICOS_LO_LLAMARON"), L("POLITICIAN_OS_CRI_TICOS_CHAMARAM_DE")), rows);
        }
      },
    },
    {
      id: "appoint",
      icon: E("1f91d"),
      branch: "exec",
      when: (p) => p.rank >= 2,
      t: T(L("POLITICIAN_APPOINT_AN_OFFICIAL"), L("POLITICIAN_NOMBRAR_UN_FUNCIONARIO"), L("POLITICIAN_NOMEAR_UM_FUNCIONA_RIO")),
      s: T(L("POLITICIAN_PUT_YOUR_PEOPLE_IN_POWER"), L("POLITICIAN_PON_A_TU_GENTE_EN"), L("POLITICIAN_COLOQUE_SUA_GENTE_NO_PODER")),
      ask: T(L("POLITICIAN_WHAT_POLICY_AREA_WILL_YOUR"), L("POLITICIAN_QUE_A_REA_POLI_TICA"), L("POLITICIAN_QUAL_A_REA_POLI_TICA")),
      run(p, o, topic) {
        const cost = Math.round(o.campaignCost * 0.25);
        if (state.money < cost) {
          return notice(CAREER, T(L("POLITICIAN_YOU_DON_T_HAVE_ENOUGH"), L("POLITICIAN_NO_TIENES_SUFICIENTE_DINERO_PARA"), L("POLITICIAN_VOCE_NA_O_TEM_DINHEIRO_2")), null, true);
        }
        const rows = [...topicRows(topic), ...fx(p, { money: -cost, approval: ri(1, 4) + Math.round(appealOf(topic) / 2) })];
        card(T(L("POLITICIAN_APPOINT_AN_OFFICIAL"), L("POLITICIAN_NOMBRAR_UN_FUNCIONARIO"), L("POLITICIAN_NOMEAR_UM_FUNCIONA_RIO")), T(L("POLITICIAN_YOU_APPOINTED_A_LOYAL_ALLY"), L("POLITICIAN_NOMBRASTE_A_UN_ALIADO_LEAL"), L("POLITICIAN_VOCE_NOMEOU_UM_ALIADO_LEAL")), rows);
      },
    },
    {
      id: "pardon",
      icon: E("2696-fe0f"),
      branch: "exec",
      when: (p) => p.rank >= 5,
      t: T(L("POLITICIAN_PARDON_A_CONVICT"), L("POLITICIAN_INDULTAR_A_UN_CONVICTO"), L("POLITICIAN_INDULTAR_UM_CONDENADO")),
      s: T(L("POLITICIAN_USE_YOUR_CLEMENCY_POWER"), L("POLITICIAN_USA_TU_PODER_DE_CLEMENCIA"), L("POLITICIAN_USE_SEU_PODER_DE_CLEME")),
      ask: T(L("POLITICIAN_WHAT_IS_THE_CLEMENCY_CASE"), L("POLITICIAN_DE_QUE_TRATA_EL_CASO"), L("POLITICIAN_SOBRE_O_QUE_E_O_2")),
      run(p, o, topic) {
        if (rnd() < 0.12) {
          const rows = [...topicRows(topic), ...fx(p, { approval: -ri(6, 12) })];
          card(T(L("POLITICIAN_PARDON_SCANDAL"), L("POLITICIAN_ESCA_NDALO_DE_INDULTO"), L("POLITICIAN_ESCA_NDALO_DE_INDULTO_2")), T(L("POLITICIAN_THE_PERSON_YOU_PARDONED_WAS"), L("POLITICIAN_LA_PERSONA_QUE_INDULTASTE_ESTABA"), L("POLITICIAN_A_PESSOA_QUE_VOCE_INDULTOU")), rows);
        } else {
          const rows = [...topicRows(topic), ...fx(p, { approval: -ri(1, 4), happiness: 2 })];
          card(T(L("POLITICIAN_PARDON_A_CONVICT"), L("POLITICIAN_INDULTAR_A_UN_CONVICTO"), L("POLITICIAN_INDULTAR_UM_CONDENADO")), T(L("POLITICIAN_YOU_GRANTED_CLEMENCY_SOMEONE_GOT"), L("POLITICIAN_CONCEDISTE_CLEMENCIA_ALGUIEN_TUVO_UNA"), L("POLITICIAN_VOCE_CONCEDEU_CLEME_NCIA_ALGUE")), rows);
        }
      },
    },
    {
      id: "budget",
      icon: E("1f4b8"),
      branch: "exec",
      when: (p) => p.rank >= 2,
      t: T(L("POLITICIAN_PRESENT_A_BUDGET"), L("POLITICIAN_PRESENTAR_UN_PRESUPUESTO"), L("POLITICIAN_APRESENTAR_UM_ORC_AMENTO")),
      s: T(L("POLITICIAN_PUT_YOUR_PRIORITIES_IN_THE"), L("POLITICIAN_PON_TUS_PRIORIDADES_EN_LOS"), L("POLITICIAN_COLOQUE_SUAS_PRIORIDADES_NOS_NU")),
      ask: T(L("POLITICIAN_WHAT_WILL_YOUR_BUDGET_PRIORITIZE"), L("POLITICIAN_QUE_VA_A_PRIORIZAR_TU"), L("POLITICIAN_O_QUE_SEU_ORC_AMENTO")),
      run(p, o, topic) {
        const rows = [...topicRows(topic), ...fx(p, { approval: ri(1, 5) + appealOf(topic), happiness: 1 })];
        card(T(FL_I18N.L("ACTING_BUDGET"), FL_I18N.L("POLITICIAN_PRESUPUESTO"), "Orçamento"), T(L("POLITICIAN_YOUR_BUDGET_PASSED_EVERY_NUMBER"), L("POLITICIAN_TU_PRESUPUESTO_PASO_CADA_NU"), L("POLITICIAN_SEU_ORC_AMENTO_PASSOU_CADA")), rows);
      },
    },
    {
      id: "sotu",
      icon: E("1f3a4"),
      branch: "exec",
      when: (p) => p.rank === 8 && p.sotuYear !== year(),
      t: T(L("POLITICIAN_STATE_OF_THE_UNION"), L("POLITICIAN_ESTADO_DE_LA_UNIO_N"), L("POLITICIAN_ESTADO_DA_UNIA_O")),
      s: T(L("POLITICIAN_ADDRESS_THE_NATION_ONCE_A"), L("POLITICIAN_HABLA_AL_PAI_S_UNA"), L("POLITICIAN_FALE_A_NAC_A_O")),
      ask: T(L("POLITICIAN_WHAT_WILL_BE_THE_CENTERPIECE"), L("POLITICIAN_CUA_L_SERA_EL_TEMA"), L("POLITICIAN_QUAL_SERA_O_TEMA_CENTRAL")),
      run(p, o, topic) {
        p.sotuYear = year();
        const rows = [...topicRows(topic), ...fx(p, { approval: ri(3, 8) + appealOf(topic), happiness: 2 })];
        card(T(L("POLITICIAN_STATE_OF_THE_UNION"), L("POLITICIAN_ESTADO_DE_LA_UNIO_N"), L("POLITICIAN_ESTADO_DA_UNIA_O")), T(L("POLITICIAN_YOU_STOOD_BEFORE_CONGRESS_AND"), L("POLITICIAN_TE_PARASTE_FRENTE_AL_CONGRESO"), L("POLITICIAN_VOCE_FICOU_DIANTE_DO_CONGRESSO")), rows);
      },
    },
  ];

  // ---------------------------------------------------------------- eventos anuales y debate
  function eventResult(p, title, lead, effects) {
    const rows = fx(p, effects || {});
    card(title, lead, rows);
  }

  const evChoice = (label, title, lead, effects) => ({
    t: label,
    run(p) {
      eventResult(p, title, lead, effects);
    },
  });

  const DEBATE_QUESTIONS = [
    {
      t: T(L("POLITICIAN_JOBS_AND_THE_ECONOMY"), L("POLITICIAN_EMPLEO_Y_ECONOMI_A"), L("POLITICIAN_EMPREGO_E_ECONOMIA")),
      q: T(L("POLITICIAN_WHAT_IS_YOUR_PLAN_TO"), L("POLITICIAN_CUA_L_ES_TU_PLAN"), L("POLITICIAN_QUAL_E_SEU_PLANO_PARA")),
      a: [
        { t: T(L("POLITICIAN_INVEST_IN_SMALL_BUSINESSES_AND"), L("POLITICIAN_INVERTIR_EN_PEQUEN_AS_EMPRESAS"), L("POLITICIAN_INVESTIR_EM_PEQUENAS_EMPRESAS_E")), s: 3 },
        { t: T(L("POLITICIAN_CUT_TAXES_FOR_THE_WEALTHY"), L("POLITICIAN_BAJAR_IMPUESTOS_A_LOS_RICOS"), L("POLITICIAN_CORTAR_IMPOSTOS_DOS_RICOS_E")), s: 1 },
        { t: T(L("POLITICIAN_JOBS_ARE_A_STATE_ISSUE"), L("POLITICIAN_EL_EMPLEO_ES_UN_TEMA"), L("POLITICIAN_EMPREGO_E_UMA_QUESTA_O")), s: 0 },
      ],
    },
    {
      t: T(FL_I18N.L("POLITICIAN_ENVIRONMENT"), L("POLITICIAN_MEDIO_AMBIENTE"), L("POLITICIAN_MEIO_AMBIENTE")),
      q: T(L("POLITICIAN_HOW_WILL_YOU_ADDRESS_CLIMATE"), L("POLITICIAN_CO_MO_VAS_A_ENFRENTAR"), L("POLITICIAN_COMO_VOCE_VAI_ENFRENTAR_AS")),
      a: [
        { t: T(L("POLITICIAN_CLEAN_ENERGY_INVESTMENTS_AND_STRICTER"), L("POLITICIAN_INVERSIO_N_EN_ENERGI_A"), L("POLITICIAN_INVESTIMENTO_EM_ENERGIA_LIMPA_E")), s: 3 },
        { t: T(L("POLITICIAN_CLIMATE_RULES_KILL_JOBS_SO"), L("POLITICIAN_LAS_REGLAS_CLIMA_TICAS_MATAN"), L("POLITICIAN_REGRAS_CLIMA_TICAS_MATAM_EMPREGOS")), s: 1 },
        { t: T(L("POLITICIAN_I_DON_T_BELIEVE_THE"), L("POLITICIAN_NO_CREO_EN_LA_CIENCIA"), L("POLITICIAN_NA_O_ACREDITO_NA_CIE")), s: 0 },
      ],
    },
    {
      t: T(FL_I18N.L("SETUP_AND_CRIME"), FL_I18N.L("POLITICIAN_CRIMEN"), FL_I18N.L("SETUP_AND_CRIME")),
      q: T(L("POLITICIAN_WHAT_WILL_YOU_DO_ABOUT"), L("POLITICIAN_QUE_VAS_A_HACER_CON"), L("POLITICIAN_O_QUE_VOCE_VAI_FAZER")),
      a: [
        { t: T(L("POLITICIAN_FUND_POLICE_AND_PREVENTION_PROGRAMS"), L("POLITICIAN_FINANCIAR_A_LA_POLICI_A"), L("POLITICIAN_FINANCIAR_A_POLI_CIA_E")), s: 3 },
        { t: T(L("POLITICIAN_BUILD_MORE_PRISONS_AND_CUT"), L("POLITICIAN_CONSTRUIR_MA_S_PRISIONES_Y"), L("POLITICIAN_CONSTRUIR_MAIS_PRISO_ES_E")), s: 1 },
        { t: T(L("POLITICIAN_BLAME_THE_OTHER_PARTY"), L("POLITICIAN_CULPAR_AL_OTRO_PARTIDO"), L("POLITICIAN_CULPAR_O_OUTRO_PARTIDO")), s: 0 },
      ],
    },
    {
      t: T(FL_I18N.L("DIRECTOR_DATA_CORRUPTION"), "Corrupción", "Corrupção"),
      q: T(L("POLITICIAN_A_DONOR_IS_UNDER_INVESTIGATION"), L("POLITICIAN_UN_DONANTE_ESTA_BAJO_INVESTIGACIO"), L("POLITICIAN_UM_DOADOR_ESTA_SOB_INVESTIGAC")),
      a: [
        { t: T(L("POLITICIAN_RETURN_THE_MONEY_AND_COOPERATE"), L("POLITICIAN_DEVOLVER_EL_DINERO_Y_COOPERAR"), L("POLITICIAN_DEVOLVER_O_DINHEIRO_E_COOPERAR")), s: 3 },
        { t: T(L("POLITICIAN_DENY_EVERYTHING_AND_ATTACK_THE"), L("POLITICIAN_NEGARLO_TODO_Y_ATACAR_A"), L("POLITICIAN_NEGAR_TUDO_E_ATACAR_A")), s: 0 },
        { t: T(L("POLITICIAN_SAY_THE_INVESTIGATION_IS_A"), L("POLITICIAN_DECIR_QUE_LA_INVESTIGACIO_N"), L("POLITICIAN_DIZER_QUE_A_INVESTIGAC_A")), s: 1 },
      ],
    },
    {
      t: T(FL_I18N.L("HEALTH_AND_HEALTHCARE"), FL_I18N.L("POLITICIAN_SANIDAD"), "Saúde"),
      q: T(L("POLITICIAN_HOW_WILL_YOU_FIX_RISING"), L("POLITICIAN_CO_MO_VAS_A_ARREGLAR"), L("POLITICIAN_COMO_VOCE_VAI_RESOLVER_O")),
      a: [
        { t: T(L("POLITICIAN_NEGOTIATE_DRUG_PRICES_AND_EXPAND"), L("POLITICIAN_NEGOCIAR_PRECIOS_DE_MEDICAMENTOS_Y"), L("POLITICIAN_NEGOCIAR_PREC_OS_DE_MEDICAMENTOS")), s: 3 },
        { t: T(L("POLITICIAN_LET_THE_MARKET_DECIDE_EVERYTHING"), L("POLITICIAN_DEJAR_QUE_EL_MERCADO_DECIDA"), L("POLITICIAN_DEIXAR_O_MERCADO_DECIDIR_TUDO")), s: 1 },
        { t: T(L("POLITICIAN_REPEAL_COVERAGE_AND_CALL_IT"), L("POLITICIAN_DEROGAR_LA_COBERTURA_Y_LLAMARLO"), L("POLITICIAN_REVOGAR_A_COBERTURA_E_CHAMAR")), s: 0 },
      ],
    },
    {
      t: T(FL_I18N.L("SPEND_EVENTS_EDUCATION"), "Educación", "Educação"),
      q: T(L("POLITICIAN_ARE_PUBLIC_SCHOOLS_GETTING_ENOUGH"), L("POLITICIAN_LAS_ESCUELAS_PU_BLICAS_RECIBEN"), L("POLITICIAN_AS_ESCOLAS_PU_BLICAS_RECEBEM")),
      a: [
        { t: T(L("POLITICIAN_RAISE_TEACHER_PAY_AND_FUND"), L("POLITICIAN_SUBIR_EL_SALARIO_DOCENTE_Y"), L("POLITICIAN_AUMENTAR_O_SALA_RIO_DOS")), s: 3 },
        { t: T(L("POLITICIAN_CUT_TAXES_AND_HOPE_SCHOOLS"), L("POLITICIAN_BAJAR_IMPUESTOS_Y_ESPERAR_QUE"), L("POLITICIAN_CORTAR_IMPOSTOS_E_ESPERAR_QUE")), s: 1 },
        { t: T(L("POLITICIAN_PARENTS_SHOULD_PAY_FOR_PUBLIC"), L("POLITICIAN_LOS_PADRES_DEBERI_AN_PAGAR"), L("POLITICIAN_OS_PAIS_DEVERIAM_PAGAR_PELA")), s: 0 },
      ],
    },
    {
      t: T(FL_I18N.L("POLITICIAN_HOUSING"), FL_I18N.L("POLITICIAN_VIVIENDA"), FL_I18N.L("POLITICIAN_MORADIA")),
      q: T(L("POLITICIAN_RENTS_ARE_OUT_OF_CONTROL"), L("POLITICIAN_LOS_ALQUILERES_ESTA_N_POR"), L("POLITICIAN_OS_ALUGUE_IS_ESTA_O")),
      a: [
        { t: T(L("POLITICIAN_BUILD_MORE_HOUSING_AND_PROTECT"), L("POLITICIAN_CONSTRUIR_MA_S_VIVIENDA_Y"), L("POLITICIAN_CONSTRUIR_MAIS_MORADIAS_E_PROTEGER")), s: 3 },
        { t: T(L("POLITICIAN_DEREGULATE_EVERYTHING_AND_HOPE_PRICES"), L("POLITICIAN_DESREGULAR_TODO_Y_ESPERAR_QUE"), L("POLITICIAN_DESREGULAMENTAR_TUDO_E_ESPERAR_QUE")), s: 1 },
        { t: T(L("POLITICIAN_IT_IS_NOT_MY_PROBLEM"), L("POLITICIAN_NO_ES_MI_PROBLEMA"), L("POLITICIAN_NA_O_E_MEU_PROBLEMA")), s: 0 },
      ],
    },
    {
      t: T(FL_I18N.L("POLITICIAN_INFRASTRUCTURE"), FL_I18N.L("POLITICIAN_INFRAESTRUCTURA"), FL_I18N.L("POLITICIAN_INFRAESTRUTURA")),
      q: T(L("POLITICIAN_HOW_WILL_YOU_FIX_ROADS"), L("POLITICIAN_CO_MO_VAS_A_ARREGLAR_2"), L("POLITICIAN_COMO_VOCE_VAI_CONSERTAR_ESTRADAS")),
      a: [
        { t: T(L("POLITICIAN_A_FUNDED_INFRASTRUCTURE_PLAN_WITH"), L("POLITICIAN_UN_PLAN_DE_INFRAESTRUCTURA_FINANCIADO"), L("POLITICIAN_UM_PLANO_DE_INFRAESTRUTURA_FINANCIADO")), s: 3 },
        { t: T(L("POLITICIAN_WAIT_FOR_THE_FEDERAL_GOVERNMENT"), L("POLITICIAN_ESPERAR_QUE_PAGUE_EL_GOBIERNO"), L("POLITICIAN_ESPERAR_QUE_O_GOVERNO_FEDERAL")), s: 1 },
        { t: T(L("POLITICIAN_TAX_CUTS_WILL_FIX_THE"), L("POLITICIAN_LOS_RECORTES_DE_IMPUESTOS_ARREGLARA"), L("POLITICIAN_CORTES_DE_IMPOSTOS_VA_O")), s: 0 },
      ],
    },
  ];

  const ANNUAL_EVENTS = [
    {
      id: "river",
      icon: E("1f3ed"),
      title: T(L("POLITICIAN_FACTORY_DUMPING"), L("POLITICIAN_VERTIDO_DE_LA_FA_BRICA"), L("POLITICIAN_DESPEJO_DA_FA_BRICA")),
      lead: T(L("POLITICIAN_A_FACTORY_HAS_BEEN_DUMPING"), L("POLITICIAN_UNA_FA_BRICA_HA_ESTADO"), L("POLITICIAN_UMA_FA_BRICA_VEM_DESPEJANDO")),
      choices: [
        evChoice(T(L("POLITICIAN_FUND_A_CLEANUP"), L("POLITICIAN_FINANCIAR_UNA_LIMPIEZA"), L("POLITICIAN_FINANCIAR_UMA_LIMPEZA")), T(L("POLITICIAN_CLEANUP_ANNOUNCED"), L("POLITICIAN_LIMPIEZA_ANUNCIADA"), L("POLITICIAN_LIMPEZA_ANUNCIADA")), T(L("POLITICIAN_YOU_SENT_CREWS_TO_THE"), L("POLITICIAN_ENVIASTE_CUADRILLAS_AL_RI_O"), L("POLITICIAN_VOCE_ENVIOU_EQUIPES_AO_RIO")), { money: -12000, approval: 5, happiness: 2 }),
        evChoice(T(L("POLITICIAN_MAKE_THE_FACTORY_PAY"), L("POLITICIAN_HACER_QUE_LA_FA_BRICA"), L("POLITICIAN_FAZER_A_FA_BRICA_PAGAR")), T(L("POLITICIAN_FACTORY_PAYS"), L("POLITICIAN_LA_FA_BRICA_PAGA"), L("POLITICIAN_A_FA_BRICA_PAGA")), T(L("POLITICIAN_YOU_FORCED_THE_COMPANY_TO"), L("POLITICIAN_OBLIGASTE_A_LA_EMPRESA_A"), L("POLITICIAN_VOCE_FORC_OU_A_EMPRESA")), { funds: 8000, approval: 2 }),
        evChoice(T(L("POLITICIAN_IGNORE_THE_REPORT"), L("POLITICIAN_IGNORAR_EL_INFORME"), L("POLITICIAN_IGNORAR_O_RELATO_RIO")), T(L("POLITICIAN_RIVER_STILL_TOXIC"), L("POLITICIAN_EL_RI_O_SIGUE_TO"), L("POLITICIAN_O_RIO_CONTINUA_TO_XICO")), T(L("POLITICIAN_THE_STORY_GREW_FOR_WEEKS"), L("POLITICIAN_LA_HISTORIA_CRECIO_DURANTE_SEMANAS"), L("POLITICIAN_A_HISTO_RIA_CRESCEU_POR")), { approval: -6, happiness: -2 }),
      ],
    },
    {
      id: "donor",
      icon: E("1f4b0"),
      title: T(L("POLITICIAN_DONOR_INVESTIGATION"), L("POLITICIAN_INVESTIGACIO_N_A_UN_DONANTE"), L("POLITICIAN_INVESTIGAC_A_O_DE_UM")),
      lead: T(L("POLITICIAN_A_MAJOR_DONOR_IS_UNDER"), L("POLITICIAN_UN_GRAN_DONANTE_ESTA_BAJO"), L("POLITICIAN_UM_GRANDE_DOADOR_ESTA_SOB")),
      choices: [
        evChoice(T(L("MILEV_GENERAL_COOPERATE_FULLY"), L("POLITICIAN_COOPERAR_TOTALMENTE"), L("POLITICIAN_COOPERAR_PLENAMENTE")), T(L("POLITICIAN_FULL_COOPERATION"), L("POLITICIAN_COOPERACIO_N_TOTAL"), L("POLITICIAN_COOPERAC_A_O_TOTAL")), T(L("POLITICIAN_YOU_RELEASED_THE_RECORDS_AND"), L("POLITICIAN_PUBLICASTE_LOS_REGISTROS_Y_RESPONDISTE"), L("POLITICIAN_VOCE_DIVULGOU_OS_REGISTROS_E")), { approval: 6, funds: -10000 }),
        evChoice(T(L("PARENT_EVENTS_DENY_EVERYTHING"), L("POLITICIAN_NEGARLO_TODO"), L("POLITICIAN_NEGAR_TUDO")), T(L("POLITICIAN_DENIALS_EVERYWHERE"), L("POLITICIAN_NEGACIONES_POR_TODAS_PARTES"), L("POLITICIAN_NEGAC_O_ES_POR_TODA")), T(L("POLITICIAN_YOUR_DENIALS_HELD_FOR_A"), L("POLITICIAN_TUS_NEGACIONES_DURARON_UN_DI"), L("POLITICIAN_SUAS_NEGAC_O_ES_DURARAM")), { approval: -5, funds: 5000 }),
        evChoice(T(L("POLITICIAN_RETURN_THE_DONATION"), L("POLITICIAN_DEVOLVER_LA_DONACIO_N"), L("POLITICIAN_DEVOLVER_A_DOAC_A_O")), T(L("POLITICIAN_MONEY_RETURNED"), L("POLITICIAN_DINERO_DEVUELTO"), L("POLITICIAN_DINHEIRO_DEVOLVIDO")), T(L("POLITICIAN_YOU_RETURNED_THE_MONEY_AND"), L("POLITICIAN_DEVOLVISTE_EL_DINERO_Y_PEDISTE"), L("POLITICIAN_VOCE_DEVOLVEU_O_DINHEIRO_E")), { approval: 8, funds: -15000 }),
      ],
    },
    {
      id: "crimewave",
      icon: E("1f6a8"),
      title: T(L("POLITICIAN_CRIME_WAVE"), L("POLITICIAN_OLA_DE_CRIMEN"), L("POLITICIAN_ONDA_DE_CRIME")),
      lead: T(L("POLITICIAN_VIOLENT_CRIME_IS_UP_AND"), L("POLITICIAN_EL_CRIMEN_VIOLENTO_AUMENTO_Y"), L("POLITICIAN_O_CRIME_VIOLENTO_AUMENTOU_E")),
      choices: [
        evChoice(T(L("POLITICIAN_HIRE_MORE_POLICE"), L("POLITICIAN_CONTRATAR_MA_S_POLICI_AS"), L("POLITICIAN_CONTRATAR_MAIS_POLICIAIS")), T(L("POLITICIAN_MORE_OFFICERS"), L("POLITICIAN_MA_S_AGENTES"), L("POLITICIAN_MAIS_AGENTES")), T(L("POLITICIAN_YOU_FUNDED_NEW_PATROLS_THE"), L("POLITICIAN_FINANCIASTE_NUEVAS_PATRULLAS_EL_SINDICATO"), L("POLITICIAN_VOCE_FINANCIOU_NOVAS_PATRULHAS_O")), { money: -15000, approval: 5, happiness: -1 }),
        evChoice(T(L("POLITICIAN_FUND_PREVENTION_PROGRAMS"), L("POLITICIAN_FINANCIAR_PROGRAMAS_DE_PREVENCIO_N"), L("POLITICIAN_FINANCIAR_PROGRAMAS_DE_PREVENC_A")), T(L("POLITICIAN_PREVENTION_FIRST"), L("POLITICIAN_PREVENCIO_N_PRIMERO"), L("POLITICIAN_PREVENC_A_O_EM_PRIMEIRO")), T(L("POLITICIAN_YOU_INVESTED_IN_YOUTH_CENTERS"), L("POLITICIAN_INVERTISTE_EN_CENTROS_JUVENILES_Y"), L("POLITICIAN_VOCE_INVESTIU_EM_CENTROS_JUVENIS")), { money: -10000, approval: 4, happiness: 2 }),
        evChoice(T(L("POLITICIAN_BLAME_YOUR_OPPONENT"), L("POLITICIAN_CULPAR_A_TU_RIVAL"), L("POLITICIAN_CULPAR_SEU_RIVAL")), T(L("POLITICIAN_ATTACK_MODE"), L("POLITICIAN_MODO_ATAQUE"), L("POLITICIAN_MODO_ATAQUE")), T(L("POLITICIAN_THE_ATTACK_PLAYED_WELL_ON"), L("POLITICIAN_EL_ATAQUE_FUNCIONO_EN_MEDIOS"), L("POLITICIAN_O_ATAQUE_FUNCIONOU_NA_MI")), { approval: -3, happiness: -1 }),
      ],
    },
    {
      id: "teachers",
      icon: E("1f3eb"),
      title: T(L("POLITICIAN_TEACHERS_STRIKE"), L("POLITICIAN_HUELGA_DE_MAESTROS"), L("POLITICIAN_GREVE_DOS_PROFESSORES")),
      lead: T(L("POLITICIAN_TEACHERS_WALKED_OUT_OVER_PAY"), L("POLITICIAN_LOS_MAESTROS_SE_FUERON_A"), L("POLITICIAN_OS_PROFESSORES_ENTRARAM_EM_GREVE")),
      choices: [
        evChoice(T(L("POLITICIAN_RAISE_TEACHER_PAY"), L("POLITICIAN_SUBIR_EL_SALARIO_DOCENTE"), L("POLITICIAN_AUMENTAR_O_SALA_RIO_DOS_2")), T(L("POLITICIAN_DEAL_REACHED"), L("POLITICIAN_ACUERDO_ALCANZADO"), L("POLITICIAN_ACORDO_ALCANC_ADO")), T(L("POLITICIAN_YOU_FUNDED_A_RAISE_AND"), L("POLITICIAN_FINANCIASTE_UN_AUMENTO_Y_LA"), L("POLITICIAN_VOCE_FINANCIOU_UM_AUMENTO_E")), { money: -18000, approval: 6, happiness: 1 }),
        evChoice(T(L("POLITICIAN_REPLACE_THE_TEACHERS"), L("POLITICIAN_REEMPLAZAR_A_LOS_MAESTROS"), L("POLITICIAN_SUBSTITUIR_OS_PROFESSORES")), T(L("POLITICIAN_CLASSROOMS_EMPTY"), L("POLITICIAN_AULAS_VACI_AS"), L("POLITICIAN_SALAS_VAZIAS")), T(L("POLITICIAN_SUBSTITUTES_COULD_NOT_COVER_THE"), L("POLITICIAN_LOS_SUSTITUTOS_NO_CUBRIERON_EL"), L("POLITICIAN_OS_SUBSTITUTOS_NA_O_COBRIRAM")), { money: -5000, approval: -7, happiness: -2 }),
        evChoice(T(L("MYCARTEL_WAIT_THEM_OUT"), L("POLITICIAN_ESPERAR_A_QUE_SE_RINDAN"), L("POLITICIAN_ESPERAR_QUE_DESISTAM")), T(L("POLITICIAN_STRIKE_DRAGS_ON"), L("POLITICIAN_LA_HUELGA_SE_ALARGA"), L("POLITICIAN_A_GREVE_SE_ARRASTA")), T(L("POLITICIAN_THE_STRIKE_LASTED_THREE_WEEKS"), L("POLITICIAN_LA_HUELGA_DURO_TRES_SEMANAS"), L("POLITICIAN_A_GREVE_DUROU_TRE_S")), { approval: -4, happiness: -2 }),
      ],
    },
    {
      id: "hospital",
      icon: E("1f3e5"),
      title: T(L("POLITICIAN_HOSPITAL_CLOSURE"), L("POLITICIAN_CIERRE_DE_HOSPITAL"), L("POLITICIAN_FECHAMENTO_DE_HOSPITAL")),
      lead: T(L("POLITICIAN_THE_ONLY_HOSPITAL_IN_A"), L("POLITICIAN_EL_U_NICO_HOSPITAL_DE"), L("POLITICIAN_O_U_NICO_HOSPITAL_DE")),
      choices: [
        evChoice(T(L("POLITICIAN_BAIL_OUT_THE_HOSPITAL"), L("POLITICIAN_RESCATAR_EL_HOSPITAL"), L("POLITICIAN_SALVAR_O_HOSPITAL")), T(L("POLITICIAN_HOSPITAL_SAVED"), L("POLITICIAN_HOSPITAL_SALVADO"), L("POLITICIAN_HOSPITAL_SALVO")), T(L("POLITICIAN_YOU_FOUND_THE_MONEY_NURSES"), L("POLITICIAN_ENCONTRASTE_EL_DINERO_LAS_ENFERMERAS"), L("POLITICIAN_VOCE_ENCONTROU_O_DINHEIRO_AS")), { money: -20000, approval: 7, happiness: 2 }),
        evChoice(T(L("POLITICIAN_SELL_IT_TO_A_PRIVATE"), L("POLITICIAN_VENDERLO_A_UN_COMPRADOR_PRIVADO"), L("POLITICIAN_VENDER_A_UM_COMPRADOR_PRIVADO")), T(L("POLITICIAN_PRIVATE_BUYER"), L("POLITICIAN_COMPRADOR_PRIVADO"), L("POLITICIAN_COMPRADOR_PRIVADO")), T(L("POLITICIAN_THE_HOSPITAL_REOPENED_WITH_FEWER"), L("POLITICIAN_EL_HOSPITAL_REABRIO_CON_MENOS"), L("POLITICIAN_O_HOSPITAL_REABRIU_COM_MENOS")), { funds: 12000, approval: -5, happiness: -2 }),
        evChoice(T(L("POLITICIAN_VISIT_FOR_A_PHOTO_OP"), L("POLITICIAN_VISITAR_PARA_UNA_FOTO"), L("POLITICIAN_VISITAR_PARA_UMA_FOTO")), T(L("POLITICIAN_PHOTO_OP"), L("POLITICIAN_FOTO_PARA_LA_PRENSA"), L("POLITICIAN_FOTO_PARA_A_IMPRENSA")), T(L("POLITICIAN_YOU_TOURED_THE_WARD_AND"), L("POLITICIAN_RECORRISTE_LA_SALA_Y_TE"), L("POLITICIAN_VOCE_VISITOU_A_ALA_E")), { approval: 1, happiness: -1 }),
      ],
    },
    {
      id: "storm",
      icon: E("1f32a-fe0f"),
      title: T(L("MILEV_GENERAL_HURRICANE_RELIEF"), L("POLITICIAN_AYUDA_POR_EL_HURACA_N"), L("POLITICIAN_AJUDA_PELO_FURACA_O")),
      lead: T(L("POLITICIAN_A_HURRICANE_FLATTENED_ENTIRE_NEIGHBORHOODS"), L("POLITICIAN_UN_HURACA_N_ARRASO_BARRIOS"), L("POLITICIAN_UM_FURACA_O_ARRASOU_BAIRROS")),
      choices: [
        evChoice(T(L("POLITICIAN_RELEASE_EMERGENCY_FUNDS"), L("POLITICIAN_LIBERAR_FONDOS_DE_EMERGENCIA"), L("POLITICIAN_LIBERAR_FUNDOS_DE_EMERGE_NCIA")), T(L("POLITICIAN_RELIEF_ARRIVES"), L("POLITICIAN_LLEGA_LA_AYUDA"), L("POLITICIAN_A_AJUDA_CHEGA")), T(L("POLITICIAN_YOU_MOVED_FAST_AND_PEOPLE"), L("POLITICIAN_ACTUASTE_RA_PIDO_Y_LA"), L("POLITICIAN_VOCE_AGIU_RA_PIDO_E")), { money: -25000, approval: 8, happiness: 3 }),
        evChoice(T(L("POLITICIAN_VISIT_THE_DAMAGE"), L("POLITICIAN_VISITAR_LOS_DAN_OS"), L("POLITICIAN_VISITAR_OS_DANOS")), T(L("POLITICIAN_ON_THE_GROUND"), L("POLITICIAN_EN_EL_TERRENO"), L("POLITICIAN_NO_LOCAL")), T(L("POLITICIAN_YOU_SPENT_THE_DAY_WITH"), L("POLITICIAN_PASASTE_EL_DI_A_CON"), L("POLITICIAN_VOCE_PASSOU_O_DIA_COM")), { approval: 3, happiness: 1 }),
        evChoice(T(L("POLITICIAN_BLAME_THE_FEDERAL_GOVERNMENT"), L("POLITICIAN_CULPAR_AL_GOBIERNO_FEDERAL"), L("POLITICIAN_CULPAR_O_GOVERNO_FEDERAL")), T(L("POLITICIAN_WASHINGTON_BLAME"), L("POLITICIAN_CULPA_A_WASHINGTON"), L("POLITICIAN_CULPA_A_WASHINGTON")), T(L("POLITICIAN_YOUR_BASE_LIKED_IT_THE"), L("POLITICIAN_A_TU_BASE_LE_GUSTO"), L("POLITICIAN_SUA_BASE_GOSTOU_AS_VI")), { approval: -2, happiness: -1 }),
      ],
    },
    {
      id: "border",
      icon: E("1f6c2"),
      title: T(L("POLITICIAN_BORDER_SURGE"), L("POLITICIAN_AUMENTO_EN_LA_FRONTERA"), L("POLITICIAN_AUMENTO_NA_FRONTEIRA")),
      lead: T(L("POLITICIAN_A_SURGE_AT_THE_BORDER"), L("POLITICIAN_UN_AUMENTO_EN_LA_FRONTERA"), L("POLITICIAN_UM_AUMENTO_NA_FRONTEIRA_DOMINA")),
      choices: [
        evChoice(T(L("POLITICIAN_PASS_A_BORDER_SECURITY_BILL"), L("POLITICIAN_APROBAR_UNA_LEY_DE_SEGURIDAD"), L("POLITICIAN_APROVAR_UMA_LEI_DE_SEGURANC")), T(L("POLITICIAN_SECURITY_BILL"), L("POLITICIAN_LEY_DE_SEGURIDAD"), L("POLITICIAN_LEI_DE_SEGURANC_A")), T(L("POLITICIAN_YOU_PASSED_A_TOUGH_BILL"), L("POLITICIAN_APROBASTE_UNA_LEY_DURA_SATISFIZO"), L("POLITICIAN_VOCE_APROVOU_UMA_LEI_DURA")), { approval: 4, happiness: -1, laws: 1, lawTitle: T(L("POLITICIAN_BORDER_SECURITY_ACT"), L("POLITICIAN_LEY_DE_SEGURIDAD_FRONTERIZA"), L("POLITICIAN_LEI_DE_SEGURANC_A_DA")) }),
        evChoice(T(L("POLITICIAN_FUND_HUMANITARIAN_AID"), L("POLITICIAN_FINANCIAR_AYUDA_HUMANITARIA"), L("POLITICIAN_FINANCIAR_AJUDA_HUMANITA_RIA")), T(L("POLITICIAN_AID_APPROVED"), L("POLITICIAN_AYUDA_APROBADA"), L("POLITICIAN_AJUDA_APROVADA")), T(L("POLITICIAN_YOU_SENT_AID_TO_SHELTERS"), L("POLITICIAN_ENVIASTE_AYUDA_A_REFUGIOS_Y"), L("POLITICIAN_VOCE_ENVIOU_AJUDA_A_ABRIGOS")), { money: -12000, approval: 5, happiness: 2 }),
        evChoice(T(L("POLITICIAN_AVOID_THE_ISSUE"), L("POLITICIAN_EVITAR_EL_TEMA"), L("POLITICIAN_EVITAR_O_ASSUNTO")), T(L("POLITICIAN_NO_COMMENT"), L("POLITICIAN_SIN_COMENTARIOS"), L("POLITICIAN_SEM_COMENTA_RIOS")), T(L("POLITICIAN_THE_SILENCE_BECAME_THE_STORY"), L("POLITICIAN_EL_SILENCIO_SE_CONVIRTIO_EN"), L("POLITICIAN_O_SILE_NCIO_VIROU_A")), { approval: -5, happiness: -1 }),
      ],
    },
    {
      id: "housing",
      icon: E("1f3e0"),
      title: T(L("POLITICIAN_HOUSING_CRISIS"), L("POLITICIAN_CRISIS_DE_VIVIENDA"), L("POLITICIAN_CRISE_DE_MORADIA")),
      lead: T(L("POLITICIAN_RENTS_ARE_RISING_FASTER_THAN"), L("POLITICIAN_LOS_ALQUILERES_SUBEN_MA_S"), L("POLITICIAN_OS_ALUGUE_IS_SOBEM_MAIS")),
      choices: [
        evChoice(T(L("POLITICIAN_CAP_RENTS"), L("POLITICIAN_LIMITAR_LOS_ALQUILERES"), L("POLITICIAN_LIMITAR_OS_ALUGUE_IS")), T(L("POLITICIAN_RENT_CAP_PASSED"), L("POLITICIAN_TOPE_DE_ALQUILER_APROBADO"), L("POLITICIAN_TETO_DE_ALUGUEL_APROVADO")), T(L("POLITICIAN_TENANTS_CELEBRATED_DEVELOPERS_WARNED_OF"), L("POLITICIAN_LOS_INQUILINOS_CELEBRARON_LOS_DESARROLLADORES"), L("POLITICIAN_OS_INQUILINOS_COMEMORARAM_OS_INCORPORADORES")), { approval: 6, funds: -8000, happiness: 1 }),
        evChoice(T(L("POLITICIAN_GIVE_DEVELOPERS_INCENTIVES"), L("POLITICIAN_DAR_INCENTIVOS_A_LOS_DESARROLLADORES"), L("POLITICIAN_DAR_INCENTIVOS_AOS_INCORPORADORES")), T(L("POLITICIAN_BUILDING_BOOM"), L("POLITICIAN_AUGE_DE_CONSTRUCCIO_N"), L("POLITICIAN_BOOM_DE_CONSTRUC_A_O")), T(L("POLITICIAN_NEW_TOWERS_BROKE_GROUND_THE"), L("POLITICIAN_NUEVAS_TORRES_EMPEZARON_A_CONSTRUIRSE"), L("POLITICIAN_NOVAS_TORRES_COMEC_ARAM_A")), { funds: 15000, approval: -4, happiness: -1 }),
        evChoice(T(L("POLITICIAN_CREATE_A_TASK_FORCE"), L("POLITICIAN_CREAR_UN_GRUPO_DE_TRABAJO"), L("POLITICIAN_CRIAR_UMA_FORC_A_TAREFA")), T(L("SERIAL_KILLER_TASK_FORCE"), L("POLITICIAN_GRUPO_DE_TRABAJO"), "Força-tarefa"), T(L("POLITICIAN_THE_TASK_FORCE_WILL_REPORT"), L("POLITICIAN_EL_GRUPO_DE_TRABAJO_PRESENTARA"), L("POLITICIAN_A_FORC_A_TAREFA_VAI")), { money: -3000, approval: 1 }),
      ],
    },
    {
      id: "transit",
      icon: E("1f68c"),
      title: T(L("POLITICIAN_TRANSIT_STRIKE"), L("POLITICIAN_HUELGA_DE_TRANSPORTE"), L("POLITICIAN_GREVE_DO_TRANSPORTE")),
      lead: T(L("POLITICIAN_BUS_AND_TRAIN_WORKERS_ARE"), L("POLITICIAN_LOS_TRABAJADORES_DE_AUTOBUSES_Y"), L("POLITICIAN_OS_TRABALHADORES_DE_O_NIBUS")),
      choices: [
        evChoice(T(L("POLITICIAN_FUND_THE_TRANSIT_AUTHORITY"), L("POLITICIAN_FINANCIAR_LA_AUTORIDAD_DE_TRANSPORTE"), L("POLITICIAN_FINANCIAR_A_AUTORIDADE_DE_TRANSPORTE")), T(L("POLITICIAN_BUSES_ROLL_AGAIN"), L("POLITICIAN_LOS_AUTOBUSES_VUELVEN"), L("POLITICIAN_OS_O_NIBUS_VOLTAM")), T(L("POLITICIAN_YOU_BROKERED_A_DEAL_AND"), L("POLITICIAN_NEGOCIASTE_UN_ACUERDO_Y_EL"), L("POLITICIAN_VOCE_INTERMEDIOU_UM_ACORDO_E")), { money: -14000, approval: 5, happiness: 2 }),
        evChoice(T(L("POLITICIAN_PROMOTE_RIDESHARE"), L("POLITICIAN_PROMOCIONAR_EL_TRANSPORTE_COMPARTIDO"), L("POLITICIAN_PROMOVER_O_TRANSPORTE_COMPARTILHADO")), T(L("POLITICIAN_RIDESHARE_PUSH"), L("POLITICIAN_EMPUJE_AL_TRANSPORTE_COMPARTIDO"), L("POLITICIAN_IMPULSO_AO_TRANSPORTE_COMPARTILHADO")), T(L("POLITICIAN_THE_APP_DISCOUNTS_HELPED_SOME"), L("POLITICIAN_LOS_DESCUENTOS_DE_LA_APP"), L("POLITICIAN_OS_DESCONTOS_DO_APP_AJUDARAM")), { approval: -2, happiness: 1 }),
        evChoice(T(L("POLITICIAN_LET_THEM_STRIKE"), L("POLITICIAN_DEJAR_QUE_SIGAN_EN_HUELGA"), L("POLITICIAN_DEIXAR_QUE_CONTINUEM_EM_GREVE")), T(L("POLITICIAN_CITY_GRIDLOCK"), L("POLITICIAN_CIUDAD_BLOQUEADA"), L("POLITICIAN_CIDADE_PARADA")), T(L("POLITICIAN_TRAFFIC_WAS_A_NIGHTMARE_FOR"), L("POLITICIAN_EL_TRA_FICO_FUE_UNA"), L("POLITICIAN_O_TRA_NSITO_FOI_UM")), { approval: -5, happiness: -3 }),
      ],
    },
    {
      id: "protest",
      icon: E("270a"),
      title: T(L("POLITICIAN_POLICE_PROTEST"), L("POLITICIAN_PROTESTA_POLICIAL"), L("POLITICIAN_PROTESTO_POLICIAL")),
      lead: T(L("POLITICIAN_A_CONTROVERSIAL_POLICE_SHOOTING_HAS"), L("POLITICIAN_UN_TIROTEO_POLICIAL_CONTROVERTIDO_HA"), L("POLITICIAN_UM_TIROTEIO_POLICIAL_CONTROVERSO_PROVOCOU")),
      choices: [
        evChoice(T(L("POLITICIAN_ORDER_AN_INDEPENDENT_REVIEW"), L("POLITICIAN_ORDENAR_UNA_REVISIO_N_INDEPENDIENTE"), L("POLITICIAN_ORDENAR_UMA_REVISA_O_INDEPENDENTE")), T(L("POLITICIAN_INDEPENDENT_REVIEW"), L("POLITICIAN_REVISIO_N_INDEPENDIENTE"), L("POLITICIAN_REVISA_O_INDEPENDENTE")), T(L("POLITICIAN_YOU_CALLED_FOR_A_TRANSPARENT"), L("POLITICIAN_PEDISTE_UNA_INVESTIGACIO_N_TRANSPARENTE"), L("POLITICIAN_VOCE_PEDIU_UMA_INVESTIGAC_A")), { approval: 3, happiness: 2, funds: -5000 }),
        evChoice(T(L("POLITICIAN_BACK_THE_POLICE"), L("POLITICIAN_APOYAR_A_LA_POLICI_A"), L("POLITICIAN_APOIAR_A_POLI_CIA")), T(L("POLITICIAN_BACKING_THE_BLUE"), L("POLITICIAN_APOYO_A_LA_POLICI_A"), L("POLITICIAN_APOIO_A_POLI_CIA")), T(L("POLITICIAN_THE_POLICE_UNION_ENDORSED_YOU"), L("POLITICIAN_EL_SINDICATO_POLICIAL_TE_RESPALDO"), L("POLITICIAN_O_SINDICATO_DA_POLI_CIA")), { approval: 2, happiness: -2 }),
        evChoice(T(L("POLITICIAN_IMPOSE_A_CURFEW"), L("POLITICIAN_IMPONER_UN_TOQUE_DE_QUEDA"), L("POLITICIAN_IMPOR_UM_TOQUE_DE_RECOLHER")), T(FL_I18N.L("PARENT_EVENTS_CURFEW"), L("POLITICIAN_TOQUE_DE_QUEDA"), L("POLITICIAN_TOQUE_DE_RECOLHER")), T(L("POLITICIAN_THE_CURFEW_STOPPED_SOME_MARCHES"), L("POLITICIAN_EL_TOQUE_DE_QUEDA_DETUVO"), L("POLITICIAN_O_TOQUE_DE_RECOLHER_PAROU")), { approval: -4, happiness: -3 }),
      ],
    },
    {
      id: "wildfire",
      icon: E("1f525"),
      title: T(L("POLITICIAN_WILDFIRE_SEASON"), L("POLITICIAN_TEMPORADA_DE_INCENDIOS"), L("POLITICIAN_TEMPORADA_DE_INCE_NDIOS")),
      lead: T(L("POLITICIAN_WILDFIRES_ARE_SPREADING_ACROSS_THE"), L("POLITICIAN_LOS_INCENDIOS_SE_EXTIENDEN_POR"), L("POLITICIAN_OS_INCE_NDIOS_ESTA_O")),
      choices: [
        evChoice(T(L("POLITICIAN_PASS_A_CLIMATE_BILL"), L("POLITICIAN_APROBAR_UNA_LEY_CLIMA_TICA"), L("POLITICIAN_APROVAR_UMA_LEI_CLIMA_TICA")), T(L("POLITICIAN_CLIMATE_BILL"), L("POLITICIAN_LEY_CLIMA_TICA"), L("POLITICIAN_LEI_CLIMA_TICA")), T(L("POLITICIAN_YOU_TIED_RECOVERY_TO_LONG"), L("POLITICIAN_VINCULASTE_LA_RECUPERACIO_N_A"), L("POLITICIAN_VOCE_VINCULOU_A_RECUPERAC_A")), { approval: 6, funds: -7000, laws: 1, lawTitle: T(L("POLITICIAN_CLIMATE_RESILIENCE_ACT"), L("POLITICIAN_LEY_DE_RESILIENCIA_CLIMA_TICA"), L("POLITICIAN_LEI_DE_RESILIE_NCIA_CLIMA")) }),
        evChoice(T(L("POLITICIAN_OPEN_LOGGING_JOBS"), L("POLITICIAN_ABRIR_EMPLEOS_FORESTALES"), L("POLITICIAN_ABRIR_EMPREGOS_FLORESTAIS")), T(L("POLITICIAN_LOGGING_JOBS"), L("POLITICIAN_EMPLEOS_FORESTALES"), L("POLITICIAN_EMPREGOS_FLORESTAIS")), T(L("POLITICIAN_THE_TIMBER_INDUSTRY_PRAISED_YOU"), L("POLITICIAN_LA_INDUSTRIA_MADERERA_TE_ELOGIO"), L("POLITICIAN_A_INDU_STRIA_MADEIREIRA_ELOGIOU")), { money: 8000, approval: -4, happiness: -1 }),
        evChoice(T(L("POLITICIAN_REQUEST_FEDERAL_AID"), L("POLITICIAN_PEDIR_AYUDA_FEDERAL"), L("POLITICIAN_PEDIR_AJUDA_FEDERAL")), T(L("POLITICIAN_FEDERAL_AID"), L("POLITICIAN_AYUDA_FEDERAL"), L("POLITICIAN_AJUDA_FEDERAL")), T(L("POLITICIAN_WASHINGTON_SENT_HELP_YOU_SHARED"), L("POLITICIAN_WASHINGTON_ENVIO_AYUDA_COMPARTISTE_EL"), L("POLITICIAN_WASHINGTON_ENVIOU_AJUDA_VOCE_COMPARTILHOU")), { money: 5000, approval: 4 }),
      ],
    },
    {
      id: "tech",
      icon: E("1f4bb"),
      title: T(L("POLITICIAN_TECH_TAX_BREAK"), L("POLITICIAN_EXENCIO_N_FISCAL_TECNOLO_GICA"), L("POLITICIAN_ISENC_A_O_FISCAL_TECNOLO")),
      lead: T(L("POLITICIAN_A_TECH_GIANT_WANTS_A"), L("POLITICIAN_UN_GIGANTE_TECNOLO_GICO_QUIERE"), L("POLITICIAN_UMA_GIGANTE_DA_TECNOLOGIA_QUER")),
      choices: [
        evChoice(T(L("POLITICIAN_GIVE_THE_BREAK"), L("POLITICIAN_DAR_LA_EXENCIO_N"), L("POLITICIAN_DAR_A_ISENC_A_O")), T(L("POLITICIAN_DEAL_SIGNED"), L("POLITICIAN_ACUERDO_FIRMADO"), L("POLITICIAN_ACORDO_ASSINADO")), T(L("POLITICIAN_THE_CAMPUS_IS_COMING_SO"), L("POLITICIAN_EL_CAMPUS_VIENE_TAMBIE_N"), L("POLITICIAN_O_CAMPUS_ESTA_VINDO_TAMBE")), { funds: 20000, approval: -5 }),
        evChoice(T(L("SIM_SWAPPING_REFUSE_THE_DEAL"), L("POLITICIAN_RECHAZAR_EL_ACUERDO"), L("POLITICIAN_RECUSAR_O_ACORDO")), T(L("POLITICIAN_NO_SPECIAL_DEAL"), L("POLITICIAN_SIN_ACUERDO_ESPECIAL"), L("POLITICIAN_SEM_ACORDO_ESPECIAL")), T(L("POLITICIAN_YOU_SAID_NO_SMALL_BUSINESSES"), L("POLITICIAN_DIJISTE_NO_LAS_PEQUEN_AS"), L("POLITICIAN_VOCE_DISSE_NA_O_AS")), { approval: 4, funds: -5000 }),
        evChoice(T(L("POLITICIAN_NEGOTIATE_TERMS"), L("POLITICIAN_NEGOCIAR_CONDICIONES"), L("POLITICIAN_NEGOCIAR_TERMOS")), T(L("POLITICIAN_NEGOTIATED_DEAL"), L("POLITICIAN_ACUERDO_NEGOCIADO"), L("POLITICIAN_ACORDO_NEGOCIADO")), T(L("POLITICIAN_YOU_TRADED_THE_BREAK_FOR"), L("POLITICIAN_CAMBIASTE_LA_EXENCIO_N_POR"), L("POLITICIAN_VOCE_TROCOU_A_ISENC_A")), { funds: 10000, approval: 1 }),
      ],
    },
    {
      id: "books",
      icon: E("1f4da"),
      title: T(L("POLITICIAN_SCHOOL_BOOK_FIGHT"), L("POLITICIAN_PELEA_POR_UN_LIBRO_ESCOLAR"), L("POLITICIAN_BRIGA_POR_UM_LIVRO_ESCOLAR")),
      lead: T(L("POLITICIAN_A_PARENT_GROUP_WANTS_A"), L("POLITICIAN_UN_GRUPO_DE_PADRES_QUIERE"), L("POLITICIAN_UM_GRUPO_DE_PAIS_QUER")),
      choices: [
        evChoice(T(L("POLITICIAN_BAN_THE_BOOK"), L("POLITICIAN_PROHIBIR_EL_LIBRO"), L("POLITICIAN_PROIBIR_O_LIVRO")), T(L("POLITICIAN_BOOK_BANNED"), L("POLITICIAN_LIBRO_PROHIBIDO"), L("POLITICIAN_LIVRO_PROIBIDO")), T(L("POLITICIAN_THE_GROUP_CELEBRATED_STUDENTS_AND"), L("POLITICIAN_EL_GRUPO_CELEBRO_ESTUDIANTES_Y"), L("POLITICIAN_O_GRUPO_COMEMOROU_ESTUDANTES_E")), { approval: 3, happiness: -2 }),
        evChoice(T(L("POLITICIAN_DEFEND_THE_LIBRARY"), L("POLITICIAN_DEFENDER_LA_BIBLIOTECA"), L("POLITICIAN_DEFENDER_A_BIBLIOTECA")), T(L("POLITICIAN_LIBRARY_DEFENDED"), L("POLITICIAN_BIBLIOTECA_DEFENDIDA"), L("POLITICIAN_BIBLIOTECA_DEFENDIDA")), T(L("POLITICIAN_YOU_STOOD_WITH_LIBRARIANS_AND"), L("POLITICIAN_TE_PUSISTE_DEL_LADO_DE"), L("POLITICIAN_VOCE_FICOU_AO_LADO_DE")), { approval: 2, happiness: 2, funds: -3000 }),
        evChoice(T(L("POLITICIAN_LET_THE_SCHOOL_DECIDE"), L("POLITICIAN_DEJAR_QUE_DECIDA_LA_ESCUELA"), L("POLITICIAN_DEIXAR_A_ESCOLA_DECIDIR")), T(L("POLITICIAN_LOCAL_CONTROL"), L("POLITICIAN_CONTROL_LOCAL"), L("POLITICIAN_CONTROLE_LOCAL")), T(L("POLITICIAN_YOU_LEFT_IT_TO_THE"), L("POLITICIAN_LO_DEJASTE_EN_MANOS_DE"), L("POLITICIAN_VOCE_DEIXOU_PARA_O_CONSELHO")), { approval: 1 }),
      ],
    },
    {
      id: "opioid",
      icon: E("1f48a"),
      title: T(L("POLITICIAN_OPIOID_EPIDEMIC"), L("POLITICIAN_EPIDEMIA_DE_OPIOIDES"), L("POLITICIAN_EPIDEMIA_DE_OPIOIDES")),
      lead: T(L("POLITICIAN_OVERDOSE_DEATHS_ARE_RISING_THE"), L("POLITICIAN_LAS_MUERTES_POR_SOBREDOSIS_AUMENTAN"), L("POLITICIAN_AS_MORTES_POR_OVERDOSE_ESTA")),
      choices: [
        evChoice(T(L("POLITICIAN_FUND_TREATMENT_CENTERS"), L("POLITICIAN_FINANCIAR_CENTROS_DE_TRATAMIENTO"), L("POLITICIAN_FINANCIAR_CENTROS_DE_TRATAMENTO")), T(L("POLITICIAN_TREATMENT_FUNDED"), L("POLITICIAN_TRATAMIENTO_FINANCIADO"), L("POLITICIAN_TRATAMENTO_FINANCIADO")), T(L("POLITICIAN_YOU_EXPANDED_TREATMENT_AND_NALOXONE"), L("POLITICIAN_AMPLIASTE_EL_TRATAMIENTO_Y_EL"), L("POLITICIAN_VOCE_AMPLIOU_O_TRATAMENTO_E")), { money: -16000, approval: 7, happiness: 2 }),
        evChoice(T(L("POLITICIAN_ARREST_THE_DEALERS"), L("POLITICIAN_ARRESTAR_A_LOS_TRAFICANTES"), L("POLITICIAN_PRENDER_OS_TRAFICANTES")), T(FL_I18N.L("POLITICIAN_CRACKDOWN"), FL_I18N.L("POLITICIAN_OPERATIVO"), "Operação"), T(L("POLITICIAN_POLICE_MADE_ARRESTS_FAMILIES_SAID"), L("POLITICIAN_LA_POLICI_A_HIZO_ARRESTOS"), L("POLITICIAN_A_POLI_CIA_FEZ_PRISO")), { approval: 4, happiness: -1 }),
        evChoice(T(L("POLITICIAN_IGNORE_THE_REPORT"), L("POLITICIAN_IGNORAR_EL_INFORME"), L("POLITICIAN_IGNORAR_O_RELATO_RIO")), T(L("POLITICIAN_OVERDOSES_RISE"), L("POLITICIAN_AUMENTAN_LAS_SOBREDOSIS"), L("POLITICIAN_OVERDOSES_AUMENTAM")), T(L("POLITICIAN_THE_DEATH_TOLL_KEPT_CLIMBING"), L("POLITICIAN_EL_NU_MERO_DE_MUERTES"), L("POLITICIAN_O_NU_MERO_DE_MORTES")), { approval: -6, happiness: -2 }),
      ],
    },
    {
      id: "union",
      icon: E("1f91d"),
      title: T(L("POLITICIAN_UNION_ENDORSEMENT"), L("POLITICIAN_RESPALDO_SINDICAL"), L("POLITICIAN_APOIO_SINDICAL")),
      lead: T(L("POLITICIAN_THE_LARGEST_UNION_IN_THE"), L("POLITICIAN_EL_SINDICATO_MA_S_GRANDE"), L("POLITICIAN_O_MAIOR_SINDICATO_DO_ESTADO")),
      choices: [
        evChoice(T(L("POLITICIAN_ACCEPT_THE_ENDORSEMENT"), L("POLITICIAN_ACEPTAR_EL_RESPALDO"), L("POLITICIAN_ACEITAR_O_APOIO")), T(L("POLITICIAN_UNION_ENDORSEMENT"), L("POLITICIAN_RESPALDO_SINDICAL"), L("POLITICIAN_APOIO_SINDICAL")), T(L("POLITICIAN_YOU_ACCEPTED_THE_ENDORSEMENT_AND"), L("POLITICIAN_ACEPTASTE_EL_RESPALDO_Y_PROMETISTE"), L("POLITICIAN_VOCE_ACEITOU_O_APOIO_E")), { funds: 10000, approval: 4, happiness: 1 }),
        evChoice(T(L("ROYALTY_AND_REJECT_IT"), FL_I18N.L("POLITICIAN_RECHAZARLO"), FL_I18N.L("ARMS_EVENTS_RECUSAR")), T(L("POLITICIAN_NO_ENDORSEMENT"), L("POLITICIAN_SIN_RESPALDO"), L("POLITICIAN_SEM_APOIO")), T(L("POLITICIAN_YOU_SAID_YOU_WOULD_NOT"), L("POLITICIAN_DIJISTE_QUE_NO_SERI_AS"), L("POLITICIAN_VOCE_DISSE_QUE_NA_O")), { approval: -2, funds: -2000 }),
        evChoice(T(L("FAMILY_EVENTS_STAY_NEUTRAL"), L("POLITICIAN_MANTENERTE_NEUTRAL"), L("POLITICIAN_MANTER_SE_NEUTRO")), T(L("POLITICIAN_NEUTRAL_GROUND"), L("POLITICIAN_TERRENO_NEUTRAL"), L("POLITICIAN_TERRENO_NEUTRO")), T(L("POLITICIAN_YOU_THANKED_THE_UNION_BUT"), L("POLITICIAN_AGRADECISTE_AL_SINDICATO_PERO_TE"), L("POLITICIAN_VOCE_AGRADECEU_AO_SINDICATO_MAS")), { approval: 0 }),
      ],
    },
    {
      id: "paper",
      icon: E("1f4f0"),
      title: T(L("POLITICIAN_NEWSPAPER_ENDORSEMENT"), L("POLITICIAN_RESPALDO_DEL_PERIO_DICO"), L("POLITICIAN_APOIO_DO_JORNAL")),
      lead: T(L("POLITICIAN_THE_CITY_S_BIGGEST_NEWSPAPER"), L("POLITICIAN_EL_PERIO_DICO_MA_S"), L("POLITICIAN_O_MAIOR_JORNAL_DA_CIDADE")),
      choices: [
        evChoice(T(L("POLITICIAN_ACCEPT_THE_ENDORSEMENT"), L("POLITICIAN_ACEPTAR_EL_RESPALDO"), L("POLITICIAN_ACEITAR_O_APOIO")), T(FL_I18N.L("POLITICIAN_ENDORSED"), FL_I18N.L("POLITICIAN_RESPALDADO"), FL_I18N.L("POLITICIAN_APOIADO")), T(L("POLITICIAN_THE_FRONT_PAGE_CALLED_YOU"), L("POLITICIAN_LA_PRIMERA_PLANA_TE_LLAMO"), L("POLITICIAN_A_PRIMEIRA_PA_GINA_CHAMOU")), { approval: 5 }),
        evChoice(T(L("POLITICIAN_DEMAND_A_RETRACTION"), L("POLITICIAN_EXIGIR_UNA_RETRACTACIO_N"), L("POLITICIAN_EXIGIR_UMA_RETRATAC_A_O")), T(L("POLITICIAN_WAR_WITH_THE_PRESS"), L("POLITICIAN_GUERRA_CON_LA_PRENSA"), L("POLITICIAN_GUERRA_COM_A_IMPRENSA")), T(L("POLITICIAN_THE_PAPER_PUBLISHED_THE_DEMAND"), L("POLITICIAN_EL_PERIO_DICO_PUBLICO_LA"), L("POLITICIAN_O_JORNAL_PUBLICOU_A_EXIGE")), { approval: -3, happiness: -1 }),
        evChoice(T(L("MILEV_GENERAL_IGNORE_IT"), FL_I18N.L("ARMS_EVENTS_IGNORARLO"), FL_I18N.L("ARMS_EVENTS_IGNORAR")), T(L("POLITICIAN_NO_COMMENT"), L("POLITICIAN_SIN_COMENTARIOS"), L("POLITICIAN_SEM_COMENTA_RIOS")), T(L("POLITICIAN_THE_ENDORSEMENT_RAN_WITHOUT_YOUR"), L("POLITICIAN_EL_RESPALDO_SALIO_SIN_TU"), L("POLITICIAN_O_APOIO_SAIU_SEM_SEU")), { approval: 1 }),
      ],
    },
    {
      id: "attackad",
      icon: E("1f4fa"),
      title: T(L("POLITICIAN_ATTACK_AD"), L("POLITICIAN_ANUNCIO_DE_ATAQUE"), L("POLITICIAN_ANU_NCIO_DE_ATAQUE")),
      lead: T(L("POLITICIAN_YOUR_OPPONENT_RELEASED_AN_AD"), L("POLITICIAN_TU_RIVAL_LANZO_UN_ANUNCIO"), L("POLITICIAN_SEU_RIVAL_LANC_OU_UM")),
      choices: [
        evChoice(T(L("POLITICIAN_ANSWER_WITH_YOUR_OWN_AD"), L("POLITICIAN_RESPONDER_CON_TU_PROPIO_ANUNCIO"), L("POLITICIAN_RESPONDER_COM_SEU_PRO_PRIO")), T(L("POLITICIAN_COUNTER_AD"), FL_I18N.L("POLITICIAN_CONTRAANUNCIO"), "Contra-anúncio"), T(L("POLITICIAN_YOUR_AD_HIT_BACK_WITH"), L("POLITICIAN_TU_ANUNCIO_RESPONDIO_CON_PRUEBAS"), L("POLITICIAN_SEU_ANU_NCIO_RESPONDEU_COM")), { funds: -8000, approval: 4 }),
        evChoice(T(L("MILEV_GENERAL_IGNORE_IT"), FL_I18N.L("ARMS_EVENTS_IGNORARLO"), FL_I18N.L("ARMS_EVENTS_IGNORAR")), T(L("MUSICIAN_NO_RESPONSE"), L("POLITICIAN_SIN_RESPUESTA"), L("POLITICIAN_SEM_RESPOSTA")), T(L("POLITICIAN_THE_AD_RAN_UNANSWERED_FOR"), L("POLITICIAN_EL_ANUNCIO_ESTUVO_UNA_SEMANA"), L("POLITICIAN_O_ANU_NCIO_FICOU_UMA")), { approval: -3 }),
        evChoice(T(FL_I18N.L("MILEV_RAIDERS_COUNTERATTACK"), FL_I18N.L("POLITICIAN_CONTRAATACAR"), "Contra-atacar"), T(L("POLITICIAN_ATTACK_POLITICS"), L("POLITICIAN_POLI_TICA_DE_ATAQUE"), L("POLITICIAN_POLI_TICA_DE_ATAQUE")), T("You went personal. Some voters loved it; others were disgusted.", "Te fuiste a lo personal. A algunos votantes les encantó; a otros les dio asco.", "Você partiu para o pessoal. Alguns eleitores adoraram; outros ficaram enojados."), { funds: -5000, approval: -1, happiness: -1 }),
      ],
    },
    {
      id: "leak",
      icon: E("1f3a7"),
      title: T(L("POLITICIAN_LEAKED_AUDIO"), L("POLITICIAN_AUDIO_FILTRADO"), L("POLITICIAN_A_UDIO_VAZADO")),
      lead: T(L("POLITICIAN_A_RECORDING_OF_YOU_COMPLAINING"), L("POLITICIAN_ACABA_DE_APARECER_UNA_GRABACIO"), L("POLITICIAN_ACABOU_DE_SURGIR_UMA_GRAVAC")),
      choices: [
        evChoice(T(FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"), FL_I18N.L("POLITICIAN_DISCULPARTE"), L("ARMS_EVENTS_PEDIR_DESCULPAS")), T(L("POLITICIAN_APOLOGY_ACCEPTED"), L("POLITICIAN_DISCULPA_ACEPTADA"), L("POLITICIAN_DESCULPAS_ACEITAS")), T(L("POLITICIAN_YOU_APOLOGIZED_AND_TOOK_QUESTIONS"), L("POLITICIAN_TE_DISCULPASTE_Y_ACEPTASTE_PREGUNTAS"), L("POLITICIAN_VOCE_PEDIU_DESCULPAS_E_ACEITOU")), { approval: 1, happiness: -1 }),
        evChoice(T(L("MILEV_RANGERS_DENY_IT"), FL_I18N.L("POLITICIAN_NEGARLO"), FL_I18N.L("POLITICIAN_NEGAR")), T(FL_I18N.L("POLITICIAN_DENIAL"), "Negación", "Negação"), T(L("POLITICIAN_THE_AUDIO_WAS_CLEAR_YOUR"), L("POLITICIAN_EL_AUDIO_ERA_CLARO_TU"), L("POLITICIAN_O_A_UDIO_ERA_CLARO")), { approval: -5 }),
        evChoice(T(L("POLITICIAN_BLAME_EDITING"), L("POLITICIAN_CULPAR_A_LA_EDICIO_N"), L("POLITICIAN_CULPAR_A_EDIC_A_O")), T(L("POLITICIAN_EDITED_CLIP"), L("POLITICIAN_CLIP_EDITADO"), L("POLITICIAN_CLIPE_EDITADO")), T(L("POLITICIAN_YOUR_SUPPORTERS_BELIEVED_YOU_EVERYONE"), L("POLITICIAN_TUS_SEGUIDORES_TE_CREYERON_TODOS"), L("POLITICIAN_SEUS_APOIADORES_ACREDITARAM_EM_VOCE")), { approval: -3, happiness: -1 }),
      ],
    },
    {
      id: "drought",
      icon: E("1f33e"),
      title: T(L("POLITICIAN_FARM_DROUGHT"), L("POLITICIAN_SEQUI_A_AGRI_COLA"), L("POLITICIAN_SECA_AGRI_COLA")),
      lead: T(L("POLITICIAN_A_DROUGHT_IS_DESTROYING_CROPS"), L("POLITICIAN_UNA_SEQUI_A_ESTA_DESTRUYENDO"), L("POLITICIAN_UMA_SECA_ESTA_DESTRUINDO_AS")),
      choices: [
        evChoice(T(L("POLITICIAN_AID_THE_FARMERS"), L("POLITICIAN_AYUDAR_A_LOS_AGRICULTORES"), L("POLITICIAN_AJUDAR_OS_AGRICULTORES")), T(L("POLITICIAN_FARM_AID"), L("POLITICIAN_AYUDA_AGRI_COLA"), L("POLITICIAN_AJUDA_AGRI_COLA")), T(L("POLITICIAN_YOU_APPROVED_RELIEF_AND_VISITED"), L("POLITICIAN_APROBASTE_AYUDA_Y_VISITASTE_LOS"), L("POLITICIAN_VOCE_APROVOU_AJUDA_E_VISITOU")), { money: -12000, approval: 5, happiness: 2 }),
        evChoice(T(L("POLITICIAN_ORDER_WATER_RESTRICTIONS"), L("POLITICIAN_ORDENAR_RESTRICCIONES_DE_AGUA"), L("POLITICIAN_ORDENAR_RESTRIC_O_ES_DE")), T(L("POLITICIAN_WATER_RESTRICTIONS"), L("POLITICIAN_RESTRICCIONES_DE_AGUA"), L("POLITICIAN_RESTRIC_O_ES_DE_A")), T(L("POLITICIAN_THE_RESTRICTIONS_HELPED_THE_RESERVOIR"), L("POLITICIAN_LAS_RESTRICCIONES_AYUDARON_AL_EMBALSE"), L("POLITICIAN_AS_RESTRIC_O_ES_AJUDARAM")), { approval: -3, happiness: -1 }),
        evChoice(T(L("LIFE_AND_PRAY_FOR_RAIN"), L("POLITICIAN_REZAR_POR_LLUVIA"), L("POLITICIAN_REZAR_POR_CHUVA")), T(L("POLITICIAN_PRAYERS_FOR_RAIN"), L("POLITICIAN_ORACIONES_POR_LLUVIA"), L("POLITICIAN_ORAC_O_ES_POR_CHUVA")), T(L("POLITICIAN_YOU_HELD_A_PRAYER_SERVICE"), L("POLITICIAN_HICISTE_UN_SERVICIO_DE_ORACIO"), L("POLITICIAN_VOCE_FEZ_UM_CULTO_DE")), { approval: 1, happiness: 1 }),
      ],
    },
    {
      id: "cyber",
      icon: E("1f4bb"),
      title: T(FL_I18N.L("POLITICIAN_CYBERATTACK"), FL_I18N.L("POLITICIAN_CIBERATAQUE"), FL_I18N.L("POLITICIAN_CIBERATAQUE")),
      lead: T(L("POLITICIAN_HACKERS_BREACHED_CITY_COMPUTERS_AND"), L("POLITICIAN_LOS_HACKERS_ENTRARON_A_LAS"), L("POLITICIAN_HACKERS_INVADIRAM_OS_COMPUTADORES_DA")),
      choices: [
        evChoice(T(L("POLITICIAN_INVEST_IN_CYBERSECURITY"), L("POLITICIAN_INVERTIR_EN_CIBERSEGURIDAD"), L("POLITICIAN_INVESTIR_EM_CIBERSEGURANC_A")), T(L("POLITICIAN_SECURITY_UPGRADED"), L("POLITICIAN_SEGURIDAD_MEJORADA"), L("POLITICIAN_SEGURANC_A_MELHORADA")), T(L("POLITICIAN_YOU_FUNDED_A_REBUILD_AND"), L("POLITICIAN_FINANCIASTE_UNA_RECONSTRUCCIO_N_Y"), L("POLITICIAN_VOCE_FINANCIOU_UMA_RECONSTRUC_A")), { money: -10000, approval: 5 }),
        evChoice(T(L("POLITICIAN_COVER_IT_UP"), FL_I18N.L("POLITICIAN_ENCUBRIRLO"), FL_I18N.L("POLITICIAN_ACOBERTAR")), T("Cover-Up", FL_I18N.L("POLITICIAN_ENCUBRIMIENTO"), FL_I18N.L("POLITICIAN_ACOBERTAMENTO")), T(L("POLITICIAN_THE_BREACH_LEAKED_ANYWAY_THE"), L("POLITICIAN_LA_BRECHA_SE_FILTRO_IGUAL"), L("POLITICIAN_A_INVASA_O_VAZOU_DE")), { approval: -7 }),
        evChoice(T(L("ACCOUNT_SECURITY_BLAME_THE_HACKERS"), L("POLITICIAN_CULPAR_A_LOS_HACKERS"), L("POLITICIAN_CULPAR_OS_HACKERS")), T(L("POLITICIAN_HACKERS_BLAMED"), L("POLITICIAN_CULPA_A_LOS_HACKERS"), L("POLITICIAN_CULPA_AOS_HACKERS")), T(L("POLITICIAN_YOU_BLAMED_FOREIGN_HACKERS_IT"), L("POLITICIAN_CULPASTE_A_HACKERS_EXTRANJEROS_FUNCIONO"), L("POLITICIAN_VOCE_CULPOU_HACKERS_ESTRANGEIROS_FUNCIONOU")), { approval: 1 }),
      ],
    },
    {
      id: "homeless",
      icon: E("26fa"),
      title: T(L("POLITICIAN_HOMELESS_CAMP"), L("POLITICIAN_CAMPAMENTO_DE_PERSONAS_SIN_HOGAR"), L("POLITICIAN_ACAMPAMENTO_DE_MORADORES_DE_RUA")),
      lead: T(L("POLITICIAN_A_LARGE_HOMELESS_CAMP_HAS"), L("POLITICIAN_UN_GRAN_CAMPAMENTO_DE_PERSONAS"), L("POLITICIAN_UM_GRANDE_ACAMPAMENTO_DE_MORADORES")),
      choices: [
        evChoice(T(L("POLITICIAN_OPEN_A_SHELTER"), L("POLITICIAN_ABRIR_UN_REFUGIO"), L("POLITICIAN_ABRIR_UM_ABRIGO")), T(L("POLITICIAN_SHELTER_OPENS"), L("POLITICIAN_ABRE_EL_REFUGIO"), L("POLITICIAN_O_ABRIGO_ABRE")), T(L("POLITICIAN_YOU_FUNDED_A_SHELTER_WITH"), L("POLITICIAN_FINANCIASTE_UN_REFUGIO_CON_SERVICIOS"), L("POLITICIAN_VOCE_FINANCIOU_UM_ABRIGO_COM")), { money: -9000, approval: 5, happiness: 2 }),
        evChoice(T(L("POLITICIAN_CLEAR_THE_CAMP"), L("POLITICIAN_DESPEJAR_EL_CAMPAMENTO"), L("POLITICIAN_LIMPAR_O_ACAMPAMENTO")), T(L("POLITICIAN_CAMP_CLEARED"), L("POLITICIAN_CAMPAMENTO_DESPEJADO"), L("POLITICIAN_ACAMPAMENTO_LIMPO")), T(L("POLITICIAN_POLICE_CLEARED_THE_CAMP_THE"), L("POLITICIAN_LA_POLICI_A_DESPEJO_EL"), L("POLITICIAN_A_POLI_CIA_LIMPOU_O")), { approval: -4, happiness: -2 }),
        evChoice(T(L("POLITICIAN_CREATE_A_TASK_FORCE"), L("POLITICIAN_CREAR_UN_GRUPO_DE_TRABAJO"), L("POLITICIAN_CRIAR_UMA_FORC_A_TAREFA")), T(L("SERIAL_KILLER_TASK_FORCE"), L("POLITICIAN_GRUPO_DE_TRABAJO"), "Força-tarefa"), T(L("POLITICIAN_THE_TASK_FORCE_WILL_STUDY"), L("POLITICIAN_EL_GRUPO_DE_TRABAJO_ESTUDIARA"), L("POLITICIAN_A_FORC_A_TAREFA_VAI_2")), { money: -2000, approval: 1 }),
      ],
    },
    {
      id: "wage",
      icon: E("1f4b5"),
      title: T(L("POLITICIAN_MINIMUM_WAGE_PROTEST"), L("POLITICIAN_PROTESTA_POR_EL_SALARIO_MI"), L("POLITICIAN_PROTESTO_PELO_SALA_RIO_MI")),
      lead: T(L("POLITICIAN_WORKERS_ARE_MARCHING_FOR_A"), L("POLITICIAN_LOS_TRABAJADORES_MARCHAN_POR_UN"), L("POLITICIAN_OS_TRABALHADORES_ESTA_O_MARCHANDO")),
      choices: [
        evChoice(T(L("POLITICIAN_RAISE_THE_MINIMUM_WAGE"), L("POLITICIAN_SUBIR_EL_SALARIO_MI_NIMO"), L("POLITICIAN_AUMENTAR_O_SALA_RIO_MI")), T(L("POLITICIAN_WAGE_RAISED"), L("POLITICIAN_SALARIO_AUMENTADO"), L("POLITICIAN_SALA_RIO_AUMENTADO")), T(L("POLITICIAN_YOU_SIGNED_THE_INCREASE_WORKERS"), L("POLITICIAN_FIRMASTE_EL_AUMENTO_LOS_TRABAJADORES"), L("POLITICIAN_VOCE_ASSINOU_O_AUMENTO_OS")), { approval: 6, funds: -6000, happiness: 2 }),
        evChoice(T(L("POLITICIAN_OPPOSE_THE_RAISE"), L("POLITICIAN_OPONERTE_AL_AUMENTO"), L("POLITICIAN_OPOR_SE_AO_AUMENTO")), T(L("POLITICIAN_WAGE_FROZEN"), L("POLITICIAN_SALARIO_CONGELADO"), L("POLITICIAN_SALA_RIO_CONGELADO")), T(L("POLITICIAN_YOU_ARGUED_THE_ECONOMY_COULD"), L("POLITICIAN_ARGUMENTASTE_QUE_LA_ECONOMI_A"), L("POLITICIAN_VOCE_ARGUMENTOU_QUE_A_ECONOMIA")), { approval: -5, funds: 8000, happiness: -1 }),
        evChoice(T(L("POLITICIAN_COMMISSION_A_STUDY"), L("POLITICIAN_ENCARGAR_UN_ESTUDIO"), L("POLITICIAN_ENCOMENDAR_UM_ESTUDO")), T(L("POLITICIAN_STUDY_ORDERED"), L("POLITICIAN_ESTUDIO_ENCARGADO"), L("POLITICIAN_ESTUDO_ENCOMENDADO")), T(L("POLITICIAN_YOU_BOUGHT_TIME_BOTH_SIDES"), L("POLITICIAN_COMPRASTE_TIEMPO_AMBOS_LADOS_LO"), L("POLITICIAN_VOCE_COMPROU_TEMPO_OS_DOIS")), { approval: 1 }),
      ],
    },
  ];

  function chooseAnnualEvent(p) {
    const log = p.eventLog || (p.eventLog = []);
    let pool = ANNUAL_EVENTS.filter((e) => !log.includes(e.id));
    if (!pool.length) {
      log.length = 0;
      pool = ANNUAL_EVENTS.slice();
    }
    const ev = pick(pool);
    log.push(ev.id);
    if (log.length > 10) log.shift();
    return ev;
  }

  function annualEventCard(p, ev) {
    if (!p.active && !p.candidate) {
      p.eventPending = false;
      return;
    }
    p.eventPending = false;
    const office = p.active ? OFFICES[p.rank].t : `${T(L("POLITICIAN_CANDIDATE_FOR"), L("POLITICIAN_CANDIDATO_A"), L("POLITICIAN_CANDIDATO_A"))} ${OFFICES[p.candidate.rank].t}`;
    jCard({
      tag: CAREER,
      iconSrc: ev.icon,
      title: ev.title,
      lead: ev.lead,
      rows: [
        [T(FL_I18N.L("WEB_AND_YEAR"), "Año", FL_I18N.L("POLITICIAN_ANO")), String(year())],
        [T(FL_I18N.L("MAFIA_OFFICE"), FL_I18N.L("LAW_CAREER_CARGO"), FL_I18N.L("LAW_CAREER_CARGO")), office],
      ],
      choices: ev.choices.map((c) => [
        c.t,
        () => {
          if (typeof play === "function") play("choice");
          recordHistory(p, "event", ev.title, c.t);
          c.run(p);
        },
      ]),
    });
  }

  function startDebate(p) {
    const opp = opponent(p);
    debateRound({ p, opp, qs: pickN(DEBATE_QUESTIONS, 3), i: 0, you: 0, them: 0 });
  }

  function debateRound(d) {
    if (d.i >= d.qs.length) return debateResult(d);
    const q = d.qs[d.i];
    const answers = pickN(q.a, q.a.length);
    const rows = [
      [T(FL_I18N.L("FIGHTER_ROUND_2"), FL_I18N.L("POLITICIAN_RONDA"), FL_I18N.L("POLITICIAN_RODADA")), `${d.i + 1}/${d.qs.length}`],
      [T(FL_I18N.L("POLITICIAN_TOPIC"), FL_I18N.L("POLITICIAN_TEMA"), FL_I18N.L("POLITICIAN_TEMA")), q.t],
      [T(FL_I18N.L("PENALTY_OPPONENT"), FL_I18N.L("DRIFT_TRACK_RIVAL"), FL_I18N.L("DRIFT_TRACK_RIVAL")), d.opp.name],
    ];
    if (d.i) rows.push([T(FL_I18N.L("PENALTY_SCORE"), FL_I18N.L("POLITICIAN_MARCADOR"), FL_I18N.L("POLITICIAN_PLACAR")), `${d.you}–${d.them}`]);
    jCard({
      tag: CAREER,
      iconSrc: E("1f3a4"),
      title: `${T(FL_I18N.L("POLITICIAN_DEBATE"), FL_I18N.L("POLITICIAN_DEBATE"), FL_I18N.L("POLITICIAN_DEBATE"))} · ${d.i + 1}/${d.qs.length}`,
      lead: q.q,
      rows,
      choices: answers.map((ans) => [
        ans.t,
        () => {
          if (typeof play === "function") play("choice");
          const smart = (state.stats.Smarts ?? 50) >= 65 ? 1 : 0;
          const mine = clampN(ans.s + smart + (rnd() < 0.12 ? -1 : 0), 0, 3);
          const theirs = ri(0, 3);
          d.you += mine;
          d.them += theirs;
          d.i++;
          debateRound(d);
        },
      ]),
    });
  }

  function debateResult(d) {
    const win = d.you > d.them;
    const tie = d.you === d.them;
    const rows = [
      [T(L("CHESS_FINAL_SCORE"), L("POLITICIAN_MARCADOR_FINAL"), L("POLITICIAN_PLACAR_FINAL")), `${d.you}–${d.them}`],
      [T(FL_I18N.L("PENALTY_OPPONENT"), FL_I18N.L("DRIFT_TRACK_RIVAL"), FL_I18N.L("DRIFT_TRACK_RIVAL")), d.opp.name],
      [T(FL_I18N.L("BASKETBALL_RESULT"), FL_I18N.L("POLITICIAN_RESULTADO"), FL_I18N.L("POLITICIAN_RESULTADO")), win ? T(L("POLITICIAN_YOU_WON_THE_DEBATE"), L("POLITICIAN_GANASTE_EL_DEBATE"), L("POLITICIAN_VOCE_VENCEU_O_DEBATE")) : tie ? T(L("POLITICIAN_THE_DEBATE_WAS_A_DRAW"), L("POLITICIAN_EL_DEBATE_FUE_UN_EMPATE"), L("POLITICIAN_O_DEBATE_FOI_UM_EMPATE")) : T(L("POLITICIAN_YOU_LOST_THE_DEBATE"), L("POLITICIAN_PERDISTE_EL_DEBATE"), L("POLITICIAN_VOCE_PERDEU_O_DEBATE"))],
    ];
    const effects = win ? { approval: ri(5, 10) } : tie ? { approval: ri(1, 3) } : { approval: -ri(3, 8) };
    rows.push(...fx(d.p, effects));
    card(
      T(L("POLITICIAN_DEBATE_RESULT"), L("POLITICIAN_RESULTADO_DEL_DEBATE"), L("POLITICIAN_RESULTADO_DO_DEBATE")),
      win ? T(L("POLITICIAN_YOU_CONTROLLED_THE_ROOM_AND"), L("POLITICIAN_CONTROLASTE_LA_SALA_Y_DISTE"), L("POLITICIAN_VOCE_CONTROLOU_A_SALA_E")) : tie ? T(L("POLITICIAN_NEITHER_SIDE_LANDED_A_DECISIVE"), L("POLITICIAN_NINGU_N_LADO_DIO_UN"), L("POLITICIAN_NENHUM_LADO_DEU_UM_GOLPE")) : T(L("POLITICIAN_YOUR_OPPONENT_WAS_SHARPER_ON"), L("POLITICIAN_TU_RIVAL_ESTUVO_MA_S"), L("POLITICIAN_SEU_RIVAL_FOI_MAIS_AFIADO")),
      rows,
    );
  }

  // ---------------------------------------------------------------- pantallas
  function row(id, icon, title, sub, dis, tail) {
    return `<div class="row${dis ? " dis" : ""}"${id ? ` id="${id}"` : ""}><img src="${icon}"><div class="t"><b>${title}</b><span>${sub}</span></div>${dis ? "" : tail || (typeof DOTS !== "undefined" ? DOTS : "")}</div>`;
  }

  function introScreen(p) {
    const last = p.lastResult
      ? `<div class="sec">${T(L("POLITICIAN_LAST_ELECTION"), L("POLITICIAN_U_LTIMA_ELECCIO_N"), L("POLITICIAN_U_LTIMA_ELEIC_A_O"))}</div>` +
        row("", E("1f4c9"), T(L("POLITICIAN_LAST_RESULT"), L("POLITICIAN_U_LTIMO_RESULTADO"), L("POLITICIAN_U_LTIMO_RESULTADO")), p.lastResult === "resigned" ? T(L("POLITICIAN_YOU_RESIGNED_FROM_OFFICE"), L("POLITICIAN_RENUNCIASTE_AL_CARGO"), L("POLITICIAN_VOCE_RENUNCIOU_AO_CARGO")) : p.lastResult === "otherjob" ? T(L("POLITICIAN_YOU_LEFT_POLITICS_FOR_ANOTHER"), L("POLITICIAN_DEJASTE_LA_POLI_TICA_POR"), L("POLITICIAN_VOCE_DEIXOU_A_POLI_TICA")) : T(L("POLITICIAN_YOU_LOST_YOUR_LAST_ELECTION"), L("POLITICIAN_PERDISTE_TU_U_LTIMA_ELECCIO"), L("POLITICIAN_VOCE_PERDEU_SUA_U_LTIMA")), true)
      : "";
    sList.innerHTML =
      `<div class="sec">${T(FL_I18N.L("POLITICIAN_POLITICS"), "Política", "Política")}</div>` +
      row("pStart", ICON, T(L("POLITICIAN_START_A_POLITICAL_CAREER"), L("POLITICIAN_EMPEZAR_UNA_CARRERA_POLI_TICA"), L("POLITICIAN_COMEC_AR_UMA_CARREIRA_POLI")), T(L("POLITICIAN_RUN_FOR_SCHOOL_BOARD_AND"), L("POLITICIAN_POSTU_LATE_A_LA_JUNTA"), L("POLITICIAN_CANDIDATE_SE_AO_CONSELHO_ESCOLAR"))) +
      row("pLadder", E("1f4dc"), T(L("POLITICIAN_THE_POLITICAL_LADDER"), L("POLITICIAN_LA_ESCALERA_POLI_TICA"), L("POLITICIAN_A_ESCADA_POLI_TICA")), T(L("POLITICIAN_RANKS_POWERS_TERMS_AND_SALARIES"), L("POLITICIAN_RANGOS_PODERES_TE_RMINOS_Y"), L("POLITICIAN_CARGOS_PODERES_MANDATOS_E_SALA"))) +
      row("pHistory", E("1f4d6"), T(L("POLITICIAN_CAREER_HISTORY"), L("POLITICIAN_HISTORIAL_DE_LA_CARRERA"), L("POLITICIAN_HISTO_RICO_DA_CARREIRA")), T(L("POLITICIAN_EVENTS_AND_LAWS_FROM_YOUR"), L("POLITICIAN_EVENTOS_Y_LEYES_DE_TU"), L("POLITICIAN_EVENTOS_E_LEIS_DA_SUA"))) +
      last;
    document.getElementById("pStart").onclick = () => (typeof play === "function" && play("choice"), startCareer());
    document.getElementById("pLadder").onclick = () => (typeof play === "function" && play("choice"), ladderCard());
    document.getElementById("pHistory").onclick = () => (typeof play === "function" && play("choice"), historyCard(p));
    sList.scrollTop = 0;
  }

  function startCareer() {
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(FL_I18N.L("JOBS_POLITICIAN"))) return;
    if (state.prison) return notice(CAREER, T(L("POLITICIAN_YOU_CAN_T_RUN_FOR"), L("POLITICIAN_NO_PUEDES_POSTULARTE_DESDE_LA"), L("POLITICIAN_VOCE_NA_O_PODE_SE")), null, true);
    if (state.age < 18) return notice(CAREER, T(L("POLITICIAN_YOU_MUST_BE_AT_LEAST"), L("POLITICIAN_TIENES_QUE_TENER_AL_MENOS"), L("POLITICIAN_VOCE_PRECISA_TER_PELO_MENOS")), null, true);
    const p = P();
    socSelCard({
      tag: CAREER,
      icon: ICON,
      title: T(L("POLITICIAN_RUN_FOR_OFFICE"), L("POLITICIAN_POSTU_LATE_A_UN_CARGO"), L("POLITICIAN_CANDIDATE_SE_A_UM_CARGO")),
      lead: T(L("POLITICIAN_EVERY_POLITICAL_CAREER_STARTS_SOMEWHERE"), L("POLITICIAN_TODA_CARRERA_POLI_TICA_EMPIEZA"), L("POLITICIAN_TODA_CARREIRA_POLI_TICA_COMEC")),
      label: T(L("POLITICIAN_POLITICAL_PARTY"), L("POLITICIAN_PARTIDO_POLI_TICO"), L("POLITICIAN_PARTIDO_POLI_TICO")),
      opts: PARTIES.map((x) => x.name),
      btn: T(L("POLITICIAN_ANNOUNCE_MY_CANDIDACY"), L("POLITICIAN_ANUNCIAR_MI_CANDIDATURA"), L("POLITICIAN_ANUNCIAR_MINHA_CANDIDATURA")),
      onGo: (i) => {
        const q = P();
        q.party = i;
        q.approval = 50;
        q.funds = 0;
        q.lastResult = null;
        campaignNameCard(q, () => announce(0, q));
      },
    });
  }

  function announce(rank, forced) {
    const p = forced || P();
    const o = OFFICES[rank];
    if (state.age < o.age) return notice(CAREER, `${T(L("POLITICIAN_YOU_MUST_BE_AT_LEAST_2"), L("POLITICIAN_TIENES_QUE_TENER_AL_MENOS_2"), L("POLITICIAN_VOCE_PRECISA_TER_PELO_MENOS_2"))} ${o.age} ${T(L("POLITICIAN_TO_RUN_FOR_THIS_OFFICE"), L("POLITICIAN_PARA_POSTULARTE_A_ESTE_CARGO"), L("POLITICIAN_PARA_SE_CANDIDATAR_A_ESTE"))}`, null, true);
    if (o.edu === "uni" && !(typeof hasUni === "function" && hasUni())) return notice(CAREER, T(L("POLITICIAN_YOU_NEED_A_UNIVERSITY_DEGREE"), L("POLITICIAN_NECESITAS_UN_TI_TULO_UNIVERSITARIO"), L("POLITICIAN_VOCE_PRECISA_DE_UM_DIPLOMA")), null, true);
    p.candidate = { rank, year: year() + 1 };
    p.seek = rank;
    p.approval = clampN(p.approval ?? 50, 0, 100);
    say(`${T(L("POLITICIAN_I_ANNOUNCED_MY_CANDIDACY_FOR"), L("POLITICIAN_ANUNCIE_MI_CANDIDATURA_PARA"), L("POLITICIAN_ANUNCIEI_MINHA_CANDIDATURA_PARA"))} ${o.t}.`);
    jCard({
      tag: CAREER,
      iconSrc: o.icon,
      title: T(FL_I18N.L("MONEY_AND_ANNOUNCEMENT"), FL_I18N.L("POLITICIAN_ANUNCIO"), "Anúncio"),
      lead: T(L("POLITICIAN_YOU_ANNOUNCED_YOUR_CANDIDACY_YOU"), L("POLITICIAN_ANUNCIASTE_TU_CANDIDATURA_TIENES_UN"), L("POLITICIAN_VOCE_ANUNCIOU_SUA_CANDIDATURA_TEM")),
      rows: [
        [T(L("POLITICIAN_POLITICAL_OFFICE"), L("POLITICIAN_CARGO_POLI_TICO"), L("POLITICIAN_CARGO_POLI_TICO")), o.t],
        [T(FL_I18N.L("POLITICIAN_CAMPAIGN"), "Campaña", FL_I18N.L("POLITICIAN_CAMPANHA")), esc(campaignLabel(p))],
        [T(L("POLITICIAN_POLITICAL_PARTY_2"), L("POLITICIAN_PARTIDO_POLI_TICO_2"), L("POLITICIAN_PARTIDO_POLI_TICO_2")), PARTIES[p.party].name],
        [T(FL_I18N.L("SERIAL_KILLER_ELECTION"), "Elección", "Eleição"), String(year() + 1)],
        [T(FL_I18N.L("CHURCH_APPROVAL"), "Aprobación", "Aprovação"), `${p.approval}%`],
      ],
      choices: [[T(L("POLITICIAN_START_CAMPAIGNING"), L("POLITICIAN_EMPEZAR_LA_CAMPAN_A"), L("POLITICIAN_COMEC_AR_A_CAMPANHA")), openPolitics]],
    });
  }

  function ladderCard() {
    jCard({
      tag: CAREER,
      iconSrc: ICON,
      title: T(L("POLITICIAN_THE_POLITICAL_LADDER"), L("POLITICIAN_LA_ESCALERA_POLI_TICA"), L("POLITICIAN_A_ESCADA_POLI_TICA")),
      lead: T(L("POLITICIAN_FROM_LOCAL_SCHOOL_BOARDS_TO"), L("POLITICIAN_DE_LAS_JUNTAS_ESCOLARES_LOCALES"), L("POLITICIAN_DOS_CONSELHOS_ESCOLARES_LOCAIS_A")),
      rows: OFFICES.map((o) => [
        o.t,
        `<span>${T(L("POLITICIAN_TERM_IN_OFFICE"), FL_I18N.L("POLITICIAN_MANDATO"), FL_I18N.L("POLITICIAN_MANDATO"))}</span> <span>${o.term}</span> <span>${T("years", "años", "anos")}</span> · <span>${money(o.pay)}/${T("year", "año", "ano")}</span> · ${o.powers.map((x) => `<span>${x}</span>`).join(" · ")}`,
      ]),
      choices: [[T("OK", FL_I18N.L("GOLIVE_LISTO"), FL_I18N.L("POLITICIAN_CERTO")), openPolitics]],
    });
  }

  function powersCard(p, o) {
    jCard({
      tag: CAREER,
      iconSrc: o.icon,
      title: o.t,
      lead: o.about,
      rows: [
        [T(L("POLITICIAN_TERM_IN_OFFICE"), FL_I18N.L("POLITICIAN_MANDATO"), FL_I18N.L("POLITICIAN_MANDATO")), `${o.term} ${T("years", "años", "anos")}`],
        [T(FL_I18N.L("JOBS_AND_SALARY_2"), FL_I18N.L("POLITICIAN_SALARIO"), "Salário"), `${money(o.pay)}/${T("year", "año", "ano")}`],
        [T(FL_I18N.L("POLITICIAN_POWERS"), FL_I18N.L("POLITICIAN_PODERES"), FL_I18N.L("POLITICIAN_PODERES")), o.powers.map((x) => `<span>${x}</span>`).join(" · ")],
        [T(L("POLITICIAN_NEXT_ELECTION"), L("POLITICIAN_PRO_XIMA_ELECCIO_N"), L("POLITICIAN_PRO_XIMA_ELEIC_A_O")), p.termEnd != null ? String(p.termEnd) : T(L("POLITICIAN_NOT_IN_OFFICE"), L("POLITICIAN_NO_ESTA_S_EN_EL"), L("POLITICIAN_VOCE_NA_O_ESTA_NO"))],
      ],
      choices: [[T("OK", FL_I18N.L("GOLIVE_LISTO"), FL_I18N.L("POLITICIAN_CERTO")), openPolitics]],
    });
  }

  function historyCard(p) {
    const history = (p.history || []).slice(-40).reverse();
    const rows = history.length
      ? history.map((h) => {
          const kind = h.kind === "law" ? T(FL_I18N.L("AVATAR_AND_LAW"), FL_I18N.L("POLITICIAN_LEY"), FL_I18N.L("MAFIA_LEI")) : T(FL_I18N.L("MONEY_AND_EVENT"), FL_I18N.L("POLITICIAN_EVENTO"), FL_I18N.L("POLITICIAN_EVENTO"));
          const label = `<span>${h.year}</span> · <span>${kind}</span>`;
          const value = `<span>${esc(h.title)}</span>${h.detail ? ` · <span>${esc(h.detail)}</span>` : ""}`;
          return [label, value];
        })
      : [[T(L("POLITICIAN_NO_HISTORY_YET"), L("POLITICIAN_TODAVI_A_NO_HAY_HISTORIAL"), L("POLITICIAN_AINDA_NA_O_HA_HISTO")), T(L("POLITICIAN_EVENTS_AND_LAWS_WILL_APPEAR"), L("POLITICIAN_LOS_EVENTOS_Y_LAS_LEYES"), L("POLITICIAN_OS_EVENTOS_E_AS_LEIS"))]];
    jCard({
      tag: CAREER,
      iconSrc: E("1f4d6"),
      title: T(L("POLITICIAN_CAREER_HISTORY"), L("POLITICIAN_HISTORIAL_DE_LA_CARRERA"), L("POLITICIAN_HISTO_RICO_DA_CARREIRA")),
      lead: T(L("POLITICIAN_YOUR_ANNUAL_EVENTS_AND_THE"), L("POLITICIAN_TUS_EVENTOS_ANUALES_Y_LAS"), L("POLITICIAN_SEUS_EVENTOS_ANUAIS_E_AS")),
      rows,
      choices: [[T("OK", FL_I18N.L("GOLIVE_LISTO"), FL_I18N.L("POLITICIAN_CERTO")), openPolitics]],
    });
  }

  function candidateScreen(p) {
    const o = OFFICES[p.candidate.rank];
    const left = MAX_ACTS - p.yr.acts;
    const inYears = Math.max(0, p.candidate.year - year());
    const actions = ACTIONS.filter((a) => !a.branch && (!a.when || a.when(p, o)));
    sList.innerHTML =
      `<div class="sec">${T(L("POLITICIAN_MY_CAMPAIGN"), L("POLITICIAN_MI_CAMPAN_A"), L("POLITICIAN_MINHA_CAMPANHA"))}</div>` +
      row("pCand", o.icon, `${T(L("POLITICIAN_CANDIDATE_FOR"), L("POLITICIAN_CANDIDATO_A"), L("POLITICIAN_CANDIDATO_A"))} ${o.t}`, `${PARTIES[p.party].name} · ${T(FL_I18N.L("CHURCH_APPROVAL"), "Aprobación", "Aprovação")} ${p.approval}%`, false, " ") +
      row("pName", E("1f3f7-fe0f"), T(L("POLITICIAN_CAMPAIGN_NAME_2"), L("POLITICIAN_NOMBRE_DE_LA_CAMPAN_A_2"), L("POLITICIAN_NOME_DA_CAMPANHA_2")), esc(campaignLabel(p)), false, typeof CHEV !== "undefined" ? CHEV : "") +
      row("pFunds", E("1f4b0"), T(L("POLITICIAN_CAMPAIGN_FUNDS_2"), L("POLITICIAN_FONDOS_DE_CAMPAN_A"), L("POLITICIAN_FUNDOS_DE_CAMPANHA")), money(p.funds || 0), false, " ") +
      row("pSelfFund", E("1f4b5"), T(L("POLITICIAN_ADD_PERSONAL_FUNDS"), L("POLITICIAN_AN_ADIR_FONDOS_PERSONALES"), L("POLITICIAN_ADICIONAR_FUNDOS_PESSOAIS")), T(L("POLITICIAN_PUT_YOUR_OWN_MONEY_INTO"), L("POLITICIAN_PON_TU_PROPIO_DINERO_EN"), L("POLITICIAN_COLOQUE_SEU_PRO_PRIO_DINHEIRO")), false, typeof CHEV !== "undefined" ? CHEV : "") +
      row("pElection", E("1f4c5"), T(FL_I18N.L("SERIAL_KILLER_ELECTION"), "Elección", "Eleição"), inYears ? `${T(L("POLITICIAN_ELECTION_IN"), L("POLITICIAN_ELECCIO_N_EN"), L("POLITICIAN_ELEIC_A_O_EM"))} ${inYears} ${inYears === 1 ? T("year", "año", "ano") : T("years", "años", "anos")}` : T(L("POLITICIAN_ELECTION_THIS_YEAR"), L("POLITICIAN_ELECCIO_N_ESTE_AN_O"), L("POLITICIAN_ELEIC_A_O_ESTE_ANO")), false, " ") +
      row("pHistory", E("1f4d6"), T(L("POLITICIAN_CAREER_HISTORY"), L("POLITICIAN_HISTORIAL_DE_LA_CARRERA"), L("POLITICIAN_HISTO_RICO_DA_CARREIRA")), T(L("POLITICIAN_EVENTS_AND_LAWS_FROM_YOUR"), L("POLITICIAN_EVENTOS_Y_LEYES_DE_TU"), L("POLITICIAN_EVENTOS_E_LEIS_DA_SUA")), false, typeof CHEV !== "undefined" ? CHEV : "") +
      `<div class="sec">${T(L("POLITICIAN_CAMPAIGN_ACTIONS"), L("POLITICIAN_ACCIONES_DE_CAMPAN_A"), L("POLITICIAN_AC_O_ES_DE_CAMPANHA"))} (${left} ${T("left", "restantes", "restantes")})</div>` +
      actions.map((a) => row(`pA_${a.id}`, a.icon, a.t, a.free || left > 0 ? a.s : T(L("POLITICIAN_NO_ACTIONS_LEFT_THIS_YEAR"), L("POLITICIAN_NO_TE_QUEDAN_ACCIONES_ESTE"), L("POLITICIAN_NA_O_RESTAM_AC_O")), !a.free && left <= 0)).join("") +
      `<div class="sec">${T(L("GANG_GET_OUT"), FL_I18N.L("POLITICIAN_SALIR"), FL_I18N.L("GANG_SAIR"))}</div>` +
      row("pWithdraw", E("1f6aa"), T(L("POLITICIAN_WITHDRAW_CANDIDACY"), L("POLITICIAN_RETIRAR_LA_CANDIDATURA"), L("POLITICIAN_RETIRAR_A_CANDIDATURA")), T(L("POLITICIAN_END_YOUR_CAMPAIGN"), L("POLITICIAN_TERMINA_TU_CAMPAN_A"), L("POLITICIAN_ENCERRE_SUA_CAMPANHA")));
    for (const a of actions) {
      const el = document.getElementById(`pA_${a.id}`);
      if (el && !el.classList.contains("dis")) el.onclick = () => doAction(a);
    }
    const nameEl = document.getElementById("pName");
    if (nameEl) nameEl.onclick = () => (typeof play === "function" && play("choice"), campaignNameCard(p, openPolitics));
    const selfEl = document.getElementById("pSelfFund");
    if (selfEl) selfEl.onclick = () => (typeof play === "function" && play("choice"), selfFundCard(p));
    const historyEl = document.getElementById("pHistory");
    if (historyEl) historyEl.onclick = () => (typeof play === "function" && play("choice"), historyCard(p));
    document.getElementById("pWithdraw").onclick = () => {
      if (typeof play === "function") play("choice");
      iosConfirm(T(FL_I18N.L("MILEV_DELTA_WITHDRAW"), FL_I18N.L("POLITICIAN_RETIRARTE"), FL_I18N.L("GANG_DESISTIR")), T(L("POLITICIAN_WITHDRAWING_ENDS_YOUR_CAMPAIGN_YOU"), L("POLITICIAN_SI_TE_RETIRAS_TERMINA_TU"), L("POLITICIAN_SE_DESISTIR_SUA_CAMPANHA_TERMINA")), () => {
        p.candidate = null;
        p.seek = null;
        card(T(L("POLITICIAN_CAMPAIGN_OVER"), L("POLITICIAN_CAMPAN_A_TERMINADA"), L("POLITICIAN_CAMPANHA_ENCERRADA")), T(L("POLITICIAN_YOU_WITHDREW_FROM_THE_RACE"), L("POLITICIAN_TE_RETIRASTE_DE_LA_CONTIENDA"), L("POLITICIAN_VOCE_DESISTIU_DA_DISPUTA")), []);
      });
    };
    sList.scrollTop = 0;
  }

  function nextOfficeReason(p) {
    const next = OFFICES[p.rank + 1];
    if (!next) return T(L("POLITICIAN_YOU_ALREADY_HOLD_THE_HIGHEST"), L("POLITICIAN_YA_TIENES_EL_CARGO_MA"), L("POLITICIAN_VOCE_JA_TEM_O_CARGO"));
    if (state.age < next.age) return `${T(L("POLITICIAN_YOU_MUST_BE_AT_LEAST_2"), L("POLITICIAN_TIENES_QUE_TENER_AL_MENOS_2"), L("POLITICIAN_VOCE_PRECISA_TER_PELO_MENOS_2"))} ${next.age}.`;
    if (next.edu === "uni" && !(typeof hasUni === "function" && hasUni())) return T(L("POLITICIAN_YOU_NEED_A_UNIVERSITY_DEGREE_2"), L("POLITICIAN_NECESITAS_UN_TI_TULO_UNIVERSITARIO_2"), L("POLITICIAN_VOCE_PRECISA_DE_UM_DIPLOMA_2"));
    if (p.approval < (next.minApproval || 45)) return `${T(L("POLITICIAN_YOU_NEED_AT_LEAST"), L("POLITICIAN_NECESITAS_AL_MENOS"), L("POLITICIAN_VOCE_PRECISA_DE_PELO_MENOS"))} ${next.minApproval || 45}% ${T("approval.", L("POLITICIAN_DE_APROBACIO_N"), L("POLITICIAN_DE_APROVAC_A_O"))}`;
    return "";
  }

  function officeScreen(p) {
    const o = OFFICES[p.rank];
    if (!o) return introScreen(p);
    const left = MAX_ACTS - p.yr.acts;
    const next = OFFICES[p.rank + 1];
    const electionIn = p.termEnd != null ? Math.max(0, p.termEnd - year()) : 0;
    const actions = ACTIONS.filter((a) => (!a.branch || a.branch === o.branch) && (a.min || 0) <= p.rank && (!a.when || a.when(p, o)));
    const powerPreview = o.powers.slice(0, 2).map((x) => `<em style="font-style:normal">${x}</em>`).join(" · ");
    const electionRows = (() => {
      if (p.seek != null && p.seek !== p.rank) {
        return row("pSeek", E("1f4c8"), `${T(L("POLITICIAN_RUNNING_FOR"), L("POLITICIAN_POSTULADO_A"), L("POLITICIAN_CANDIDATO_A"))} ${OFFICES[p.seek].t}`, `${T(L("POLITICIAN_ELECTION_IN"), L("POLITICIAN_ELECCIO_N_EN"), L("POLITICIAN_ELEIC_A_O_EM"))} ${Math.max(0, p.termEnd - year())} ${T("years", "años", "anos")} · ${T(L("POLITICIAN_TAP_TO_SWITCH_BACK_TO"), L("POLITICIAN_TOCA_PARA_VOLVER_A_LA"), L("POLITICIAN_TOQUE_PARA_VOLTAR_A_REELEIC"))}`, false, typeof CHEV !== "undefined" ? CHEV : "");
      }
      if (isElectionSeason(p)) {
        const reason = next ? nextOfficeReason(p) : "";
        return row("pReelect", E("1f5f3-fe0f"), T(L("POLITICIAN_RUN_FOR_RE_ELECTION"), L("POLITICIAN_POSTU_LATE_A_LA_REELECCIO"), L("POLITICIAN_CANDIDATE_SE_A_REELEIC_A")), T(L("POLITICIAN_ASK_THE_VOTERS_FOR_ANOTHER"), L("POLITICIAN_PI_DELE_A_LOS_VOTANTES"), L("POLITICIAN_PEC_A_AOS_ELEITORES_OUTRO"))) +
          (next ? row("pNext", E("1f4c8"), `${T(L("POLITICIAN_RUN_FOR"), L("POLITICIAN_POSTU_LATE_A"), L("POLITICIAN_CANDIDATE_SE_A"))} ${next.t}`, reason || T(L("POLITICIAN_RISK_YOUR_SEAT_FOR_A"), L("POLITICIAN_ARRIESGA_TU_ESCAN_O_POR"), L("POLITICIAN_ARRISQUE_SEU_ASSENTO_POR_UM")), !!reason) : "");
      }
      return row("", E("1f4c5"), T(L("POLITICIAN_NEXT_ELECTION_2"), L("POLITICIAN_PRO_XIMA_ELECCIO_N"), L("POLITICIAN_PRO_XIMA_ELEIC_A_O")), `${p.termEnd != null ? `${p.termEnd} · ` : ""}${electionIn} ${electionIn === 1 ? T("year", "año", "ano") : T("years", "años", "anos")}`, true);
    })();
    sList.innerHTML =
      `<div class="sec">${T(L("POLITICIAN_MY_OFFICE"), L("POLITICIAN_MI_CARGO"), L("POLITICIAN_MEU_CARGO"))}</div>` +
      row("pOffice", o.icon, o.t, `${PARTIES[p.party].name} · ${T(FL_I18N.L("CHURCH_APPROVAL"), "Aprobación", "Aprovação")} ${p.approval}%`, false, " ") +
      row("pName", E("1f3f7-fe0f"), T(L("POLITICIAN_CAMPAIGN_NAME_2"), L("POLITICIAN_NOMBRE_DE_LA_CAMPAN_A_2"), L("POLITICIAN_NOME_DA_CAMPANHA_2")), esc(campaignLabel(p)), false, typeof CHEV !== "undefined" ? CHEV : "") +
      row("pFunds", E("1f4b0"), T(L("POLITICIAN_CAMPAIGN_FUNDS_2"), L("POLITICIAN_FONDOS_DE_CAMPAN_A"), L("POLITICIAN_FUNDOS_DE_CAMPANHA")), money(p.funds || 0), false, " ") +
      row("pSelfFund", E("1f4b5"), T(L("POLITICIAN_ADD_PERSONAL_FUNDS"), L("POLITICIAN_AN_ADIR_FONDOS_PERSONALES"), L("POLITICIAN_ADICIONAR_FUNDOS_PESSOAIS")), T(L("POLITICIAN_PUT_YOUR_OWN_MONEY_INTO"), L("POLITICIAN_PON_TU_PROPIO_DINERO_EN"), L("POLITICIAN_COLOQUE_SEU_PRO_PRIO_DINHEIRO")), false, typeof CHEV !== "undefined" ? CHEV : "") +
      row("pTerm", E("1f4c5"), T(L("POLITICIAN_TERM_IN_OFFICE"), FL_I18N.L("POLITICIAN_MANDATO"), FL_I18N.L("POLITICIAN_MANDATO")), `${p.termStart || "?"}–${p.termEnd || "?"} · ${electionIn ? `${T(L("POLITICIAN_ELECTION_IN"), L("POLITICIAN_ELECCIO_N_EN"), L("POLITICIAN_ELEIC_A_O_EM"))} ${electionIn} ${electionIn === 1 ? T("year", "año", "ano") : T("years", "años", "anos")}` : T(L("POLITICIAN_ELECTION_THIS_YEAR"), L("POLITICIAN_ELECCIO_N_ESTE_AN_O"), L("POLITICIAN_ELEIC_A_O_ESTE_ANO"))}`, false, " ") +
      row("pPowers", E("1f4dc"), T(L("POLITICIAN_POWERS_OF_THE_OFFICE"), L("POLITICIAN_PODERES_DEL_CARGO"), L("POLITICIAN_PODERES_DO_CARGO")), powerPreview, false, typeof CHEV !== "undefined" ? CHEV : "") +
      row("pHistory", E("1f4d6"), T(L("POLITICIAN_CAREER_HISTORY"), L("POLITICIAN_HISTORIAL_DE_LA_CARRERA"), L("POLITICIAN_HISTO_RICO_DA_CARREIRA")), T(L("POLITICIAN_EVENTS_AND_LAWS_FROM_YOUR"), L("POLITICIAN_EVENTOS_Y_LEYES_DE_TU"), L("POLITICIAN_EVENTOS_E_LEIS_DA_SUA")), false, typeof CHEV !== "undefined" ? CHEV : "") +
      `<div class="sec">${T(FL_I18N.L("FUTBOL_ACTIONS"), FL_I18N.L("POLITICIAN_ACCIONES"), "Ações")} (${left} ${T("left", "restantes", "restantes")})</div>` +
      actions.map((a) => row(`pA_${a.id}`, a.icon, a.t, a.free || left > 0 ? a.s : T(L("POLITICIAN_NO_ACTIONS_LEFT_THIS_YEAR"), L("POLITICIAN_NO_TE_QUEDAN_ACCIONES_ESTE"), L("POLITICIAN_NA_O_RESTAM_AC_O")), !a.free && left <= 0)).join("") +
      `<div class="sec">${T(FL_I18N.L("SERIAL_KILLER_ELECTION"), "Elección", "Eleição")}</div>` + electionRows +
      `<div class="sec">${T(L("POLITICIAN_LEAVE_OFFICE"), L("POLITICIAN_SALIR_DEL_CARGO"), L("POLITICIAN_SAIR_DO_CARGO"))}</div>` +
      row("pResign", E("1f6aa"), T(FL_I18N.L("WAR_AND_RESIGN"), FL_I18N.L("POLITICIAN_RENUNCIAR"), FL_I18N.L("POLITICIAN_RENUNCIAR")), T(L("POLITICIAN_END_YOUR_POLITICAL_CAREER"), L("POLITICIAN_TERMINA_TU_CARRERA_POLI_TICA"), L("POLITICIAN_ENCERRE_SUA_CARREIRA_POLI_TICA")));
    for (const a of actions) {
      const el = document.getElementById(`pA_${a.id}`);
      if (el && !el.classList.contains("dis")) el.onclick = () => doAction(a);
    }
    const nameEl = document.getElementById("pName");
    if (nameEl) nameEl.onclick = () => (typeof play === "function" && play("choice"), campaignNameCard(p, openPolitics));
    const selfEl = document.getElementById("pSelfFund");
    if (selfEl) selfEl.onclick = () => (typeof play === "function" && play("choice"), selfFundCard(p));
    const powers = document.getElementById("pPowers");
    if (powers) powers.onclick = () => (typeof play === "function" && play("choice"), powersCard(p, o));
    const historyEl = document.getElementById("pHistory");
    if (historyEl) historyEl.onclick = () => (typeof play === "function" && play("choice"), historyCard(p));
    const reelect = document.getElementById("pReelect");
    if (reelect) reelect.onclick = () => {
      if (typeof play === "function") play("choice");
      p.seek = p.rank;
      card(T("Re-election", "Reelección", "Reeleição"), T(L("POLITICIAN_YOU_WILL_RUN_FOR_RE"), L("POLITICIAN_VAS_A_IR_A_LA"), L("POLITICIAN_VOCE_VAI_DISPUTAR_A_REELEIC")), [[T(L("POLITICIAN_POLITICAL_OFFICE"), L("POLITICIAN_CARGO_POLI_TICO"), L("POLITICIAN_CARGO_POLI_TICO")), o.t], [T(FL_I18N.L("SERIAL_KILLER_ELECTION"), "Elección", "Eleição"), String(p.termEnd)]]);
    };
    const seekEl = document.getElementById("pSeek");
    if (seekEl) seekEl.onclick = () => {
      if (typeof play === "function") play("choice");
      p.seek = p.rank;
      card(T("Re-election", "Reelección", "Reeleição"), T(L("POLITICIAN_YOU_SWITCHED_BACK_TO_RUNNING"), L("POLITICIAN_VOLVISTE_A_POSTULARTE_A_LA"), L("POLITICIAN_VOCE_VOLTOU_A_DISPUTAR_A")), [[T(L("POLITICIAN_POLITICAL_OFFICE"), L("POLITICIAN_CARGO_POLI_TICO"), L("POLITICIAN_CARGO_POLI_TICO")), o.t]]);
    };
    const nextEl = document.getElementById("pNext");
    if (nextEl && next) nextEl.onclick = () => {
      if (typeof play === "function") play("choice");
      if (nextOfficeReason(p)) return notice(CAREER, nextOfficeReason(p), null, true);
      p.seek = p.rank + 1;
      card(T(L("POLITICIAN_HIGHER_OFFICE"), L("POLITICIAN_CARGO_MA_S_ALTO"), L("POLITICIAN_CARGO_MAIS_ALTO")), T(L("POLITICIAN_YOU_WILL_RUN_FOR_THE"), L("POLITICIAN_VAS_A_POSTULARTE_AL_CARGO"), L("POLITICIAN_VOCE_VAI_DISPUTAR_O_CARGO")), [[T(L("POLITICIAN_POLITICAL_OFFICE"), L("POLITICIAN_CARGO_POLI_TICO"), L("POLITICIAN_CARGO_POLI_TICO")), next.t], [T(FL_I18N.L("SERIAL_KILLER_ELECTION"), "Elección", "Eleição"), String(p.termEnd)]]);
    };
    document.getElementById("pResign").onclick = () => {
      if (typeof play === "function") play("choice");
      iosConfirm(T(FL_I18N.L("WAR_AND_RESIGN"), FL_I18N.L("POLITICIAN_RENUNCIAR"), FL_I18N.L("POLITICIAN_RENUNCIAR")), T(L("POLITICIAN_RESIGNING_ENDS_YOUR_POLITICAL_CAREER"), L("POLITICIAN_SI_RENUNCIAS_TERMINA_TU_CARRERA"), L("POLITICIAN_SE_RENUNCIAR_SUA_CARREIRA_POLI")), () => {
        const old = o.t;
        leaveOffice(p, "resigned");
        say(`${T(L("POLITICIAN_I_RESIGNED_AS"), L("POLITICIAN_RENUNCIE_COMO"), L("POLITICIAN_RENUNCIEI_COMO"))} ${old}.`);
        card(T(FL_I18N.L("WAR_AND_RESIGNED"), FL_I18N.L("POLITICIAN_RENUNCIASTE"), FL_I18N.L("POLITICIAN_RENUNCIOU")), T(L("POLITICIAN_YOU_RESIGNED_FROM_OFFICE"), L("POLITICIAN_RENUNCIASTE_AL_CARGO"), L("POLITICIAN_VOCE_RENUNCIOU_AO_CARGO")), [], () => (typeof openOccupation === "function" ? openOccupation() : null));
      });
    };
    sList.scrollTop = 0;
  }

  function openPolitics() {
    const p = P();
    if (state.prison) return notice(CAREER, T(L("POLITICIAN_YOU_CAN_T_RUN_A"), L("POLITICIAN_NO_PUEDES_MANEJAR_UNA_CARRERA"), L("POLITICIAN_VOCE_NA_O_PODE_TOCAR")), null, true);
    screen.classList.add("open");
    sTitle.textContent = T(FL_I18N.L("POLITICIAN_POLITICS_2"), "POLÍTICA", "POLÍTICA");
    sSub.style.display = "none";
    sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "‹";
    sBack.onclick = () => (typeof openOccupation === "function" ? openOccupation() : screen.classList.remove("open"));
    if (p.active) return officeScreen(p);
    if (p.candidate) return candidateScreen(p);
    return introScreen(p);
  }

  // ---------------------------------------------------------------- motor anual
  function doAction(a) {
    const p = P();
    if (!p.active && !p.candidate) return openPolitics();
    if (!a.free && p.yr.acts >= MAX_ACTS) return notice(CAREER, T(L("POLITICIAN_YOU_HAVE_NO_ACTIONS_LEFT"), L("POLITICIAN_NO_TE_QUEDAN_ACCIONES_ESTE_2"), L("POLITICIAN_NA_O_RESTAM_AC_O_2")), null, true);
    if (a.topic === false) {
      if (!a.free) p.yr.acts++;
      if (typeof play === "function") play("choice");
      return a.run(p, currentOffice(p));
    }
    chooseTopic(a, p, currentOffice(p));
  }

  function yearTick() {
    const p = state.politics;
    if (!p || !p.v || state.dead) return;
    if (p.active && !state.prison && (!state.job || !state.job.politician)) {
      leaveOffice(p, "otherjob");
      say(T(L("POLITICIAN_I_LEFT_POLITICS_TO_TAKE"), L("POLITICIAN_DEJE_LA_POLI_TICA_POR"), L("POLITICIAN_DEIXEI_A_POLI_TICA_POR")));
    }
    if (state.prison) {
      p.yr = { age: state.age, acts: 0 };
      return;
    }
    if (p.active) {
      p.yrs = (p.yrs || 0) + 1;
      if (state.job && state.job.politician) {
        state.job.yrs = (state.job.yrs || 0) + 1;
        state.job.perf = p.approval;
        state.job.pay = officeSalary(OFFICES[p.rank]);
      }
    }
    let due = null;
    if (p.candidate && year() >= p.candidate.year) due = p.candidate.rank;
    else if (p.active && p.termEnd != null && year() >= p.termEnd) due = p.seek != null ? p.seek : p.rank;
    if (due != null) {
      if (p.candidate) p.candidate = null;
      const res = resolveElection(due);
      const q = (fn) => (typeof queuePopup === "function" ? queuePopup(fn) : setTimeout(fn, 600));
      q(() => showElection(res));
    } else {
      let drift = p.yr && p.yr.acts ? 0 : -2;
      if (p.approval < 40) drift += 1;
      if (p.approval > 60) drift -= 1;
      p.approval = clampN(p.approval + drift, 0, 100);
      if (p.active && state.job && state.job.politician) state.job.perf = p.approval;
    }
    p.yr = { age: state.age, acts: 0 };
    if ((p.active || p.candidate) && !p.eventPending && p.eventYear !== year()) {
      p.eventYear = year();
      p.eventPending = true;
      const ev = chooseAnnualEvent(p);
      const q = (fn) => (typeof queuePopup === "function" ? queuePopup(fn) : setTimeout(fn, 600));
      q(() => annualEventCard(p, ev));
    }
    if (typeof renderStats === "function") renderStats();
  }

  // ---------------------------------------------------------------- enganches
  function boot() {
    if (typeof openSpecialCareers !== "function" || typeof openJobScreen !== "function" || !document.getElementById("ageBtn") || typeof sList === "undefined") return setTimeout(boot, 60);
    const origSpecial = window.openSpecialCareers;
    window.openSpecialCareers = function () {
      const result = origSpecial.apply(this, arguments);
      try {
        const p = state.politics;
        const sub = p && p.active
          ? `${OFFICES[p.rank].t} · ${T(FL_I18N.L("CHURCH_APPROVAL"), "Aprobación", "Aprovação")} ${p.approval}%`
          : p && p.candidate
            ? `${T(L("POLITICIAN_CANDIDATE_FOR"), L("POLITICIAN_CANDIDATO_A"), L("POLITICIAN_CANDIDATO_A"))} ${OFFICES[p.candidate.rank].t}`
            : T(L("POLITICIAN_RUN_FOR_OFFICE_AND_CLIMB"), L("POLITICIAN_POSTU_LATE_Y_SUBE_LA"), L("POLITICIAN_CANDIDATE_SE_E_SUBA_A"));
        // Si el juego ya trae la fila "Politician" en Special Careers, la reutilizamos:
        // así el jugador no tiene que buscar una fila nueva y el pack deja de dar el error.
        const base = sList.querySelector('[data-pack="politician"]');
        if (base) {
          base.classList.remove("dis");
          const span = base.querySelector(".t span");
          if (span) span.innerHTML = sub;
          if (typeof CHEV !== "undefined" && !base.querySelector(".chev")) base.insertAdjacentHTML("beforeend", CHEV);
          base.onclick = () => (typeof play === "function" && play("choice"), openPolitics());
        } else {
          const html = `<div class="row sp-pack" id="spPolitician"><img src="${ICON}" alt=""><div class="t"><b>${CAREER}</b><span>${sub}</span></div>${typeof CHEV !== "undefined" ? CHEV : ""}</div>`;
          const first = sList.querySelector(".sp-pack");
          first ? first.insertAdjacentHTML("beforebegin", html) : sList.insertAdjacentHTML("beforeend", html);
          document.getElementById("spPolitician").onclick = () => (typeof play === "function" && play("choice"), openPolitics());
        }
      } catch (err) {
        console.warn("[politician] menu", err);
      }
      return result;
    };
    const origJob = window.openJobScreen;
    window.openJobScreen = function () {
      if (state.job && state.job.politician) return openPolitics();
      return origJob.apply(this, arguments);
    };
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        try {
          yearTick();
        } catch (err) {
          console.warn("[politician] tick", err);
        }
      }, 0),
    );
    window.FL_POLITICS = {
      open: openPolitics,
      state: () => state.politics,
      tick: yearTick,
      election: (rank) => showElection(resolveElection(rank)),
      offices: OFFICES,
      actions: ACTIONS,
      act: doAction,
      start: startCareer,
      announce,
      events: ANNUAL_EVENTS,
      topics: TOPICS,
      debate: startDebate,
      selfFund: selfFundCard,
      rename: campaignNameCard,
      history: historyCard,
    };
  }

  boot();
})();
