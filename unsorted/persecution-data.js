/* Copyright (c) 2026 LordCrazyerOfLife - NaBlooLife. Todos los derechos reservados. */
/* [data] Persecucion nazi y Gulag sovietico (persecution-data.js). Solo datos.
 *
 * Historia seria, en INGLES, desde la perspectiva de la victima, el testigo, el resistente o el rescatador.
 * Nunca el lado perpetrador. Sin violencia grafica, sin humor, sin recompensas ni puntos, sin simbolos
 * prohibidos, sin dialogos puestos en boca de personas reales. Hechos y fechas verificados; dudas con a:1.
 *
 * REGIMES: [ { id: "nazi" | "gulag", name, trigger: { y: [desde, hasta], by: { pais: prob_anual },
 *             ageMin }, stages: [ { id, y: [desde, hasta], title, text, a?: 1,
 *             choices: [ { t: "boton", fx: { Happiness, Health, Respect, money }, log: "1a persona",
 *                          die: null | { p: 0.02-0.45, cause }, next: "<stageId>" | "end",
 *                          out: "resultado" } ] } ], endText } ]
 * RESCUERS: [ { id, y: [desde, hasta], countries: [..], title, text, choices: [..] } ]
 *   Eventos sueltos sobre ayudar o esconder gente. Sin nombres de personas reales.
 * chance() devuelve la probabilidad ANUAL y chica de caer en el regimen para ese pais y ano.
 * Uso: FL_PERSEC.chance("nazi","de",1935) -> 0.06; FL_PERSEC.stage("gulag","camp") -> objeto.
 */
(() => {
  "use strict";
  if (window.FL_PERSEC) return;

  const REGIMES = [
    // ================================================================= NAZI
    {
      id: "nazi",
      name: "Nazi persecution",
      trigger: {
        y: [1933, 1945],
        by: {
          de: 0.06, at: 0.05, cz: 0.05, pl: 0.08, nl: 0.03, be: 0.03, fr: 0.025,
          hu: 0.05, gr: 0.05, it: 0.012, ro: 0.05, sk: 0.05, hr: 0.04, ua: 0.07,
          ru: 0.05, lt: 0.06, lv: 0.06, ee: 0.05, by: 0.06, rs: 0.04, bg: 0.02,
          dk: 0.008, no: 0.008, se: 0.005, lu: 0.02,
        },
        ageMin: 0,
      },
      stages: [
        {
          id: "laws",
          y: [1933, 1935],
          title: "The laws",
          text:
            "In 1933 the new government begins pushing Jews out of public life. A boycott of Jewish shops is ordered for 1 April, and a law in April bars them from the civil service. In September 1935 the Nuremberg Laws take away citizenship and forbid marriage to non-Jews. No one asks you anything. The ground has moved.",
          choices: [
            {
              t: "Stay at your job and keep quiet",
              fx: { Happiness: -6, Health: -2, Respect: -2, money: -1 },
              log: "I kept my head down and hoped it would pass.",
              die: null,
              next: "exclusion",
              out: "You keep your position for a while. Colleagues stop greeting you in the corridor.",
            },
            {
              t: "Apply to emigrate while the borders are open",
              fx: { Happiness: -2, Health: 0, Respect: 1, money: -6 },
              log: "I started the paperwork before it was too late.",
              die: null,
              next: "emigration",
              out: "The file is thick and the waiting list is long, but your name is on it.",
            },
            {
              t: "Keep the shop open as before",
              fx: { Happiness: -3, Health: -1, Respect: 4, money: -5 },
              log: "I opened the shop every morning as if nothing had changed.",
              die: null,
              next: "exclusion",
              out: "Customers stay away. A crowd gathers outside twice, and both times you are left alone.",
            },
          ],
        },
        {
          id: "exclusion",
          y: [1935, 1938],
          title: "Pushed out",
          text:
            "Benches, cafes and swimming pools are marked for Jews only. Your children are separated at school. Old friends cross the street. In 1938 the pressure grows: more arrests, more confiscations, and talk of war.",
          choices: [
            {
              t: "Sell the business and apply for a visa",
              fx: { Happiness: -2, Health: 0, Respect: 1, money: -7 },
              log: "I sold what I could and joined the queue for a visa.",
              die: null,
              next: "emigration",
              out: "The business goes for a fraction of its value. The queue moves slowly.",
            },
            {
              t: "Move to a bigger city where no one knows you",
              fx: { Happiness: -3, Health: -1, Respect: 0, money: -3 },
              log: "We moved to a city where no one knew our name.",
              die: null,
              next: "kristallnacht",
              out: "Anonymity buys a few months. Then the orders reach you there too.",
            },
            {
              t: "Send the children ahead on a Kindertransport",
              fx: { Happiness: -10, Health: -1, Respect: 4, money: -2 },
              log: "I put the children on a train and stayed behind.",
              die: null,
              next: "emigration",
              out: "The train leaves for Britain. You do not know when you will see them again.",
            },
          ],
        },
        {
          id: "kristallnacht",
          y: [1938, 1939],
          title: "November 1938",
          text:
            "On 9 and 10 November 1938 synagogues are set on fire and Jewish shops are destroyed across Germany and Austria. About 30,000 Jewish men are arrested and sent to Dachau, Buchenwald and Sachsenhausen. Your street is not spared.",
          choices: [
            {
              t: "Hide your son when the arrests begin",
              fx: { Happiness: -8, Health: -3, Respect: 3, money: -2 },
              log: "I hid my son in a neighbour's cellar when they came.",
              die: { p: 0.05, cause: "Beaten during a search of the building" },
              next: "hiding",
              out: "They search the flat, take your brother instead, and leave.",
            },
            {
              t: "Leave the country with the next group of refugees",
              fx: { Happiness: -2, Health: -1, Respect: 0, money: -8 },
              log: "We took one suitcase each and left.",
              die: null,
              next: "emigration",
              out: "The border is still open for a few more months.",
            },
            {
              t: "Stay and rebuild the shop",
              fx: { Happiness: -6, Health: -1, Respect: 2, money: -6 },
              log: "I swept the glass off the pavement and opened again.",
              die: null,
              next: "ghetto",
              out: "You stay. Within a year the war arrives and the rules change completely.",
            },
          ],
        },
        {
          id: "emigration",
          y: [1938, 1941],
          title: "Visas",
          text:
            "The Evian conference in July 1938 ends with no country offering more places. The liner St. Louis is turned away from Cuba and the United States in 1939 and returns to Europe. A few routes remain: Shanghai needs no visa, Britain takes children, and some families reach Palestine.",
          choices: [
            {
              t: "Take the route to Shanghai",
              fx: { Happiness: 2, Health: -4, Respect: 0, money: -9 },
              log: "We sailed for Shanghai with what we could carry.",
              die: null,
              next: "end",
              out: "You reach a foreign city with no language, no money and no way back. You are alive.",
            },
            {
              t: "Wait for a number on the American quota",
              fx: { Happiness: -6, Health: -2, Respect: 0, money: -3 },
              log: "We waited for our number to come up.",
              die: { p: 0.12, cause: "Caught after the borders closed" },
              next: "deportation",
              out: "The number never comes. In 1941 the borders close.",
            },
            {
              t: "Stay behind so the children can go",
              fx: { Happiness: -12, Health: -2, Respect: 6, money: -4 },
              log: "I stayed so the children could leave.",
              die: null,
              next: "ghetto",
              out: "The children go. You move into the closed quarter with the rest of the family.",
            },
          ],
        },
        {
          id: "ghetto",
          y: [1939, 1941],
          title: "Behind the wall",
          text:
            "After the invasion of Poland in September 1939 the Germans force Jews into sealed quarters. The Warsaw ghetto is closed in November 1940 with about 400,000 people inside. Rations fall below 200 calories a day and typhus spreads. A work card decides who eats.",
          choices: [
            {
              t: "Take a place on a labour detail outside the wall",
              fx: { Happiness: -4, Health: -6, Respect: 0, money: 1 },
              log: "I took a work card and left the ghetto each morning.",
              die: null,
              next: "labor",
              out: "The work is heavy and the guards are cruel, but you eat once a day.",
            },
            {
              t: "Smuggle food through the sewers",
              fx: { Happiness: -2, Health: -6, Respect: 5, money: -2 },
              log: "I carried bread through the sewers after curfew.",
              die: { p: 0.08, cause: "Shot by a guard on the Aryan side" },
              next: "resistance",
              out: "Some nights you get through. Some nights you do not.",
            },
            {
              t: "Put the family on the next transport list",
              fx: { Happiness: -10, Health: -2, Respect: -2, money: -1 },
              log: "I wrote our names on the list to keep us together.",
              die: null,
              next: "deportation",
              out: "The list is long. Everyone on it is told to bring one bag.",
            },
            {
              t: "Slip out and find a hiding place",
              fx: { Happiness: -4, Health: -3, Respect: 2, money: -2 },
              log: "I got out through a gap in the wall and did not look back.",
              die: { p: 0.1, cause: "Caught in the street during the escape" },
              next: "hiding",
              out: "A former employee agrees to keep you for a few nights. It becomes years.",
            },
          ],
        },
        {
          id: "hiding",
          y: [1942, 1944],
          title: "In hiding",
          text:
            "You live in a room behind a wardrobe, or in a barn, or in the back of a shop. You cannot go outside in daylight. The people hiding you risk their own lives and their children's lives. Some ask for money. Some ask for nothing.",
          choices: [
            {
              t: "Stay inside for months without daylight",
              fx: { Happiness: -8, Health: -10, Respect: 0, money: -2 },
              log: "I did not see the sun for most of a year.",
              die: { p: 0.06, cause: "Illness in the hiding place" },
              next: "liberation",
              out: "Your body weakens, but the door stays shut and no one finds you.",
            },
            {
              t: "Move to another house with forged papers",
              fx: { Happiness: -2, Health: -4, Respect: 1, money: -3 },
              log: "I moved again with a new name on a false card.",
              die: { p: 0.12, cause: "Stopped on the street and identified" },
              next: "deportation",
              out: "Most moves go well. This one does not.",
            },
            {
              t: "Take in a stranger who has nowhere to go",
              fx: { Happiness: -1, Health: -2, Respect: 8, money: -4 },
              log: "We took in one more person than the room could hold.",
              die: { p: 0.14, cause: "Discovered by a neighbour" },
              next: "liberation",
              out: "Two people in one hiding place make twice the noise. You survive anyway.",
            },
          ],
        },
        {
          id: "resistance",
          y: [1942, 1944],
          title: "Resistance",
          text:
            "Some Jews fight back: the Warsaw ghetto uprising in April 1943, revolts in Treblinka and Sobibor, partisan units in the forests of Poland, Lithuania and Belarus. Others resist by keeping records, forging papers and moving people to safety. Reprisals against civilians are immediate.",
          choices: [
            {
              t: "Carry messages and false papers",
              fx: { Happiness: -3, Health: -4, Respect: 6, money: -1 },
              log: "I carried papers between safe houses.",
              die: { p: 0.12, cause: "Caught with false documents" },
              next: "liberation",
              out: "You are stopped twice and talk your way through both times.",
            },
            {
              t: "Guide a group to the forest",
              fx: { Happiness: -2, Health: -8, Respect: 6, money: -1 },
              log: "I led eight people to the partisans.",
              die: { p: 0.15, cause: "Killed on the way to the forest" },
              next: "liberation",
              out: "Six of the eight reach the camp. The forest is cold and hungry.",
            },
            {
              t: "Stay with those who cannot walk",
              fx: { Happiness: -6, Health: -6, Respect: 8, money: 0 },
              log: "I stayed with the old and the sick.",
              die: { p: 0.2, cause: "Taken in the final round-up of the quarter" },
              next: "deportation",
              out: "You are taken with them. You do not regret staying.",
            },
          ],
        },
        {
          id: "deportation",
          y: [1942, 1944],
          title: "The transport",
          text:
            "Trains leave the ghettos for the camps. People are packed into freight cars without water, toilets or seats. The journey takes hours or days. On arrival a selection separates those fit for work from the rest, and the rest are taken away.",
          choices: [
            {
              t: "Say you are a skilled worker",
              fx: { Happiness: -6, Health: -6, Respect: 0, money: 0 },
              log: "I said I was a mechanic.",
              die: { p: 0.1, cause: "Sent to the gas chamber after the selection" },
              next: "labor",
              out: "A guard writes down a number. You are sent into the camp.",
            },
            {
              t: "Stay with an elderly relative",
              fx: { Happiness: -8, Health: -4, Respect: 4, money: 0 },
              log: "I would not leave her alone on the platform.",
              die: { p: 0.3, cause: "Killed on arrival at the extermination camp" },
              next: "deathcamp",
              out: "You stay together to the end of the selection.",
            },
            {
              t: "Jump from the train in the night",
              fx: { Happiness: -2, Health: -10, Respect: 2, money: 0 },
              log: "I jumped from the moving train.",
              die: { p: 0.35, cause: "Shot during the escape from the train" },
              next: "liberation",
              out: "You land in a field and crawl to a farm. Someone hides you until the army comes.",
            },
          ],
        },
        {
          id: "labor",
          y: [1942, 1945],
          title: "Labour camp",
          text:
            "In the labour camps prisoners work ten to twelve hours a day on construction, in quarries and in factories. Rations are calculated to keep a worker alive, not to make him strong. Disease and exhaustion kill as many people as the guards do.",
          choices: [
            {
              t: "Meet the quota and keep your head down",
              fx: { Happiness: -6, Health: -14, Respect: 0, money: 0 },
              log: "I made the quota every day and said nothing.",
              die: null,
              next: "marches",
              out: "You last two winters. Then the front comes closer.",
            },
            {
              t: "Slow down and damage the work",
              fx: { Happiness: -2, Health: -8, Respect: 4, money: 0 },
              log: "I worked slowly and spoiled what I could.",
              die: { p: 0.2, cause: "Killed as punishment for sabotage" },
              next: "deathcamp",
              out: "You are caught. The punishment is a transfer.",
            },
            {
              t: "Get into the camp infirmary",
              fx: { Happiness: -2, Health: -10, Respect: 0, money: 0 },
              log: "I let my leg be treated so I could stay in the infirmary.",
              die: { p: 0.15, cause: "Died of infection in the camp infirmary" },
              next: "liberation",
              out: "The infirmary is safer than the gang. Not by much.",
            },
          ],
        },
        {
          id: "deathcamp",
          y: [1942, 1945],
          title: "The extermination camps",
          text:
            "Belzec, Sobibor, Treblinka and Chelmno were built only to kill. Auschwitz-Birkenau combined a labour camp with gas chambers. Most people who arrived were dead within hours. A minority were selected for work, and those who worked were replaced every few months.",
          choices: [
            {
              t: "Volunteer for a work commando",
              fx: { Happiness: -8, Health: -14, Respect: 0, money: 0 },
              log: "I raised my hand when they asked for workers.",
              die: null,
              next: "marches",
              out: "You are given a striped uniform and a number. It buys months, not years.",
            },
            {
              t: "Join the group preparing a revolt",
              fx: { Happiness: -1, Health: -6, Respect: 8, money: 0 },
              log: "I joined the men who planned to burn the camp.",
              die: { p: 0.4, cause: "Killed when the revolt was crushed" },
              next: "liberation",
              out: "The revolt is crushed. A few dozen escape; most are caught. You are among the few.",
            },
            {
              t: "Stay with a child who is alone",
              fx: { Happiness: -6, Health: -6, Respect: 6, money: 0 },
              log: "I held a child who had no one.",
              die: { p: 0.45, cause: "Killed with the child on arrival" },
              next: "marches",
              out: "You stay with the child for as long as you can. It costs you something that does not heal.",
            },
          ],
        },
        {
          id: "marches",
          y: [1945, 1945],
          title: "The marches",
          text:
            "As the Soviet army advances in the winter of 1944-45, the camps are emptied and prisoners are forced west on foot. Tens of thousands die of cold, hunger and gunfire along the roads. Those who fall behind are shot.",
          choices: [
            {
              t: "Help a man who cannot walk",
              fx: { Happiness: -2, Health: -14, Respect: 8, money: 0 },
              log: "I put his arm over my shoulder and kept walking.",
              die: { p: 0.25, cause: "Died of cold and exhaustion on the march" },
              next: "liberation",
              out: "You carry him for two days. On the third day a column of trucks passes and stops.",
            },
            {
              t: "Slip away into the woods at night",
              fx: { Happiness: 1, Health: -12, Respect: 2, money: 0 },
              log: "I crawled into the trees when the guards looked away.",
              die: { p: 0.18, cause: "Shot while escaping from the column" },
              next: "liberation",
              out: "You walk for three nights and find a village that hides you.",
            },
            {
              t: "Stay in the camp hospital when the column leaves",
              fx: { Happiness: -3, Health: -14, Respect: 0, money: 0 },
              log: "I hid in the hospital block and waited.",
              die: { p: 0.3, cause: "Died in the abandoned camp before liberation" },
              next: "liberation",
              out: "The column leaves without you. Two days later the first soldiers arrive.",
            },
          ],
        },
        {
          id: "liberation",
          y: [1945, 1948],
          title: "Liberation",
          text:
            "Soviet troops reach Majdanek in July 1944 and Auschwitz in January 1945. British and American troops reach Bergen-Belsen, Buchenwald and Dachau in April 1945. Survivors are often too weak to eat. Many learn that no one in their family is left. Hundreds of thousands spend years in displaced persons camps.",
          choices: [
            {
              t: "Go back to your town and look for the house",
              fx: { Happiness: -4, Health: 0, Respect: 2, money: -2 },
              log: "I went home to see who was left.",
              die: null,
              next: "end",
              out: "The house belongs to someone else. Of the family, no one answers.",
            },
            {
              t: "Stay in the displaced persons camp and search the lists",
              fx: { Happiness: -6, Health: 0, Respect: 3, money: 0 },
              log: "I stayed and read the lists every day.",
              die: null,
              next: "end",
              out: "You find one cousin. It is more than most people find.",
            },
            {
              t: "Emigrate and start again somewhere else",
              fx: { Happiness: 2, Health: 1, Respect: 0, money: -6 },
              log: "I left Europe and did not come back for forty years.",
              die: null,
              next: "end",
              out: "A new language, a new job, a new name for the same life.",
            },
          ],
        },
      ],
      endText:
        "Between 1933 and 1945 the Nazi regime and its collaborators murdered about six million Jews, along with Roma and Sinti, disabled people, Polish civilians, Soviet prisoners of war and others. The ghettos, the mass shootings, the labour camps and the extermination camps were documented by the perpetrators and described by survivors. Those who survived rebuilt their lives in Israel, the Americas, Europe and elsewhere. The record is kept in archives and memorials so that the names are not lost.",
    },

    // ================================================================ GULAG
    {
      id: "gulag",
      name: "Soviet repression and the Gulag",
      trigger: {
        y: [1930, 1953],
        by: {
          ru: 0.06, ua: 0.05, by: 0.05, ge: 0.03, am: 0.03, az: 0.02, kz: 0.04,
          lt: 0.03, lv: 0.03, ee: 0.03, pl: 0.03, md: 0.03, uz: 0.02,
        },
        ageMin: 12,
      },
      stages: [
        {
          id: "denounce",
          y: [1930, 1938],
          title: "A name on a list",
          text:
            "Collectivisation and the deportation of peasant families from 1930 put millions on the road. The secret police keep files on citizens. A careless word at work, a letter from abroad or a quarrel with a neighbour can start a case. Article 58 of the criminal code covers counter-revolutionary activity in a few broad words.",
          choices: [
            {
              t: "Work, stay quiet and avoid attention",
              fx: { Happiness: -4, Health: -1, Respect: -1, money: 0 },
              log: "I kept quiet and did my work.",
              die: null,
              next: "arrest",
              out: "For a while it is enough.",
            },
            {
              t: "Burn letters and photographs",
              fx: { Happiness: -3, Health: -1, Respect: 2, money: 0 },
              log: "I burned everything that could be read against me.",
              die: null,
              next: "arrest",
              out: "The file already exists. The neighbours were asked about you months ago.",
            },
            {
              t: "Warn the family next door that they are on a list",
              fx: { Happiness: -3, Health: -2, Respect: 6, money: 0 },
              log: "I told the family next door to leave that night.",
              die: { p: 0.06, cause: "Arrested after a neighbour reported the warning" },
              next: "arrest",
              out: "They leave. Someone reports that you warned them.",
            },
          ],
        },
        {
          id: "arrest",
          y: [1935, 1941],
          title: "The night arrest",
          text:
            "The arrest usually comes at night. A car stops, men search the flat and take papers, books and letters. You are driven to a prison and put in a cell. Your family is told nothing for weeks.",
          choices: [
            {
              t: "Go quietly",
              fx: { Happiness: -8, Health: -2, Respect: 0, money: 0 },
              log: "I put on my coat and went with them.",
              die: null,
              next: "interrogation",
              out: "No one explains anything. The cell has no window.",
            },
            {
              t: "Ask to see a warrant and refuse to sign anything",
              fx: { Happiness: -6, Health: -4, Respect: 4, money: 0 },
              log: "I asked for a warrant and would not sign.",
              die: { p: 0.08, cause: "Beaten to death during the first night in prison" },
              next: "interrogation",
              out: "They take your belt and your shoes and leave you standing.",
            },
            {
              t: "Run for the back door",
              fx: { Happiness: -4, Health: -6, Respect: 2, money: 0 },
              log: "I ran for the yard.",
              die: { p: 0.25, cause: "Shot while trying to escape arrest" },
              next: "interrogation",
              out: "You are caught before the gate. The beating is worse for it.",
            },
          ],
        },
        {
          id: "interrogation",
          y: [1935, 1941],
          title: "The interrogation",
          text:
            "Interrogations last for hours or days. Prisoners are kept awake, made to stand and beaten. The aim is a signed confession naming others. Most confessions in the files are written in the interrogator's hand and signed by the prisoner.",
          choices: [
            {
              t: "Sign the confession",
              fx: { Happiness: -12, Health: -2, Respect: -4, money: 0 },
              log: "I signed what they put in front of me.",
              die: null,
              next: "sentence",
              out: "The paper is filed. The names in it are not yours.",
            },
            {
              t: "Refuse to sign",
              fx: { Happiness: -8, Health: -12, Respect: 5, money: 0 },
              log: "I did not sign.",
              die: { p: 0.12, cause: "Died under interrogation" },
              next: "sentence",
              out: "They keep you standing for three nights. The sentence is heavier for it.",
            },
            {
              t: "Sign but name no one else",
              fx: { Happiness: -8, Health: -6, Respect: 2, money: 0 },
              log: "I signed for myself and no one else.",
              die: null,
              next: "sentence",
              out: "The interrogator is not satisfied. The file goes to the board anyway.",
            },
          ],
        },
        {
          id: "sentence",
          y: [1936, 1943],
          title: "The sentence",
          text:
            "The case goes to a troika or a special board. There is no defence lawyer and no public. The usual term is five or ten years under Article 58, followed by loss of rights. Some people are sent to exile settlements instead of camps.",
          choices: [
            {
              t: "Accept the sentence and wait for transport",
              fx: { Happiness: -6, Health: -2, Respect: 0, money: 0 },
              log: "I took the paper and said nothing.",
              die: null,
              next: "transport",
              out: "The term is ten years. You are told to be ready in the morning.",
            },
            {
              t: "Ask for a review of the case",
              fx: { Happiness: -2, Health: -1, Respect: 2, money: 0 },
              log: "I asked for the case to be reviewed.",
              die: null,
              next: "transport",
              out: "The request goes into the file. It does not change anything.",
            },
            {
              t: "Hope for exile instead of the camps",
              fx: { Happiness: 1, Health: -2, Respect: 0, money: 0 },
              log: "I asked to be sent to exile rather than the camp.",
              die: null,
              next: "exile",
              out: "A few families are sent to special settlements. You are put on that list.",
            },
          ],
        },
        {
          id: "transport",
          y: [1936, 1943],
          title: "The transport",
          text:
            "Prisoners travel in Stolypin wagons: small compartments with barred windows, a bucket, and bread for the whole journey. The trip to Siberia or the far north takes weeks. Some do not arrive.",
          choices: [
            {
              t: "Give your water to a sick prisoner",
              fx: { Happiness: -1, Health: -4, Respect: 6, money: 0 },
              log: "I gave my water to the man beside me.",
              die: { p: 0.08, cause: "Died of illness during the transport" },
              next: "camp",
              out: "He survives the journey. You arrive weaker.",
            },
            {
              t: "Save your strength and stay still",
              fx: { Happiness: -4, Health: -2, Respect: 0, money: 0 },
              log: "I sat still and counted the days.",
              die: null,
              next: "camp",
              out: "The wagon is unloaded at a siding in the north.",
            },
            {
              t: "Try to escape from the wagon",
              fx: { Happiness: -2, Health: -8, Respect: 2, money: 0 },
              log: "I tried the bars when the guard was asleep.",
              die: { p: 0.35, cause: "Shot while trying to escape the transport" },
              next: "camp",
              out: "The attempt fails. You are put in the punishment car for the rest of the trip.",
            },
          ],
        },
        {
          id: "camp",
          y: [1936, 1953],
          title: "The camp",
          text:
            "The camps are spread from Solovki in the north to Kolyma in the far east. Prisoners cut timber, mine gold and coal, and build roads and canals. Rations depend on output. In winter the temperature falls below minus forty. Thieves and informers divide the barracks.",
          choices: [
            {
              t: "Meet the norm whatever it costs",
              fx: { Happiness: -6, Health: -14, Respect: 0, money: 0 },
              log: "I made the norm every day.",
              die: null,
              next: "hunger",
              out: "Your hands split and your knees give out, but you eat.",
            },
            {
              t: "Help the weakest man in the gang",
              fx: { Happiness: -2, Health: -8, Respect: 6, money: 0 },
              log: "I took part of his work so he would not be shot.",
              die: { p: 0.12, cause: "Died of exhaustion after covering another prisoner's work" },
              next: "hunger",
              out: "He lives another month. So do you.",
            },
            {
              t: "Get a place in the camp hospital",
              fx: { Happiness: -2, Health: -4, Respect: 0, money: 0 },
              log: "I got work in the hospital as an orderly.",
              die: null,
              next: "hunger",
              out: "You carry stretchers and write names. It is easier work and worse work.",
            },
          ],
        },
        {
          id: "hunger",
          y: [1941, 1947],
          title: "Hunger",
          text:
            "During the war rations fall again. The camp records name hunger, typhus and pneumonia as the cause of most deaths. Bread is weighed to the gram and eaten slowly. People trade boots, wedding rings and tools for food.",
          choices: [
            {
              t: "Trade your last belongings for bread",
              fx: { Happiness: -3, Health: -6, Respect: 0, money: -8 },
              log: "I traded my boots for half a loaf.",
              die: null,
              next: "stalin",
              out: "You eat for a week. Your feet freeze for the rest of the winter.",
            },
            {
              t: "Share your ration with a friend",
              fx: { Happiness: 1, Health: -10, Respect: 8, money: 0 },
              log: "We split what we had.",
              die: { p: 0.2, cause: "Died of hunger and disease in the camp" },
              next: "stalin",
              out: "He survives the winter. You nearly do not.",
            },
            {
              t: "Eat only what the camp gives",
              fx: { Happiness: -4, Health: -10, Respect: 0, money: 0 },
              log: "I ate what was given and nothing else.",
              die: null,
              next: "stalin",
              out: "It is not enough. It keeps you alive.",
            },
          ],
        },
        {
          id: "exile",
          y: [1936, 1952],
          title: "The special settlement",
          a: 1,
          text:
            "Not everyone goes to a camp. Whole families are deported to special settlements in Siberia, Kazakhstan and the far north: peasants, border populations, and in 1941-44 entire nations accused of disloyalty. They have no right to leave and must report to a commandant. Exact totals are still debated by historians.",
          choices: [
            {
              t: "Build a dugout and plant what you can",
              fx: { Happiness: -2, Health: -8, Respect: 0, money: -2 },
              log: "I dug a shelter into the ground and planted potatoes.",
              die: null,
              next: "stalin",
              out: "The first winter kills the old and the smallest. The rest hold on.",
            },
            {
              t: "Teach the children in secret",
              fx: { Happiness: 2, Health: -2, Respect: 6, money: 0 },
              log: "I taught the children to read in the evenings.",
              die: { p: 0.05, cause: "Arrested for unauthorised teaching in the settlement" },
              next: "stalin",
              out: "The parents bring you bread for it. The commandant hears about it.",
            },
            {
              t: "Ask the commandant for permission to leave",
              fx: { Happiness: -6, Health: -1, Respect: -2, money: 0 },
              log: "I asked to go back to my village.",
              die: { p: 0.1, cause: "Sent to a camp after being reported at the settlement office" },
              next: "stalin",
              out: "The answer is no, with a warning added to your file.",
            },
          ],
        },
        {
          id: "stalin",
          y: [1953, 1953],
          title: "March 1953",
          text:
            "Stalin dies on 5 March 1953. Within weeks an amnesty releases more than a million people, but most political prisoners are excluded. Over the following years the camps begin to empty and commissions start to review old files.",
          choices: [
            {
              t: "Wait for the commission to reach your case",
              fx: { Happiness: 2, Health: -2, Respect: 0, money: 0 },
              log: "I waited for my name to be called.",
              die: null,
              next: "release",
              out: "Months pass. Then a clerk reads out your name and a date.",
            },
            {
              t: "Write to the authorities and ask for a review",
              fx: { Happiness: -2, Health: -1, Respect: 3, money: 0 },
              log: "I wrote a letter to Moscow.",
              die: null,
              next: "release",
              out: "The answer comes in an envelope with no explanation. You are released.",
            },
            {
              t: "Believe the amnesty includes you",
              fx: { Happiness: 4, Health: -1, Respect: 0, money: 0 },
              log: "I packed my things when I heard about the amnesty.",
              die: null,
              next: "release",
              out: "It does not cover you. You wait two more years.",
            },
          ],
        },
        {
          id: "release",
          y: [1953, 1956],
          title: "Release",
          text:
            "Release comes with a certificate, a travel allowance and a stamp in the passport that limits where you may live. Many are forbidden to return to their home cities. Some are sent straight into exile in the same region.",
          choices: [
            {
              t: "Go home even without permission",
              fx: { Happiness: -2, Health: -2, Respect: 3, money: -1 },
              log: "I went home without permission.",
              die: { p: 0.05, cause: "Arrested again for returning without permission" },
              next: "return",
              out: "You travel three days and arrive at night. The building is still there.",
            },
            {
              t: "Stay in the region where you were released",
              fx: { Happiness: -6, Health: 0, Respect: 0, money: 2 },
              log: "I stayed where they put me.",
              die: null,
              next: "rehab",
              out: "You find work in a timber town. No one asks where you came from, and the file stays open.",
            },
            {
              t: "Look for the family you left",
              fx: { Happiness: -8, Health: -1, Respect: 4, money: -2 },
              log: "I wrote to every address I could remember.",
              die: null,
              next: "return",
              out: "One letter is answered. The rest are returned.",
            },
          ],
        },
        {
          id: "rehab",
          y: [1956, 1960],
          title: "Rehabilitation",
          text:
            "After the 1956 party congress, commissions reexamine thousands of cases. Many people are rehabilitated after they are dead. Families receive a document and sometimes a small payment. Some cases are refused for years.",
          choices: [
            {
              t: "Apply for rehabilitation",
              fx: { Happiness: 2, Health: 0, Respect: 4, money: 0 },
              log: "I applied to have the case reviewed.",
              die: null,
              next: "return",
              out: "Two years later the paper arrives: the sentence was unfounded.",
            },
            {
              t: "Refuse to ask them for anything",
              fx: { Happiness: -6, Health: 0, Respect: 4, money: 0 },
              log: "I did not ask them for anything.",
              die: null,
              next: "return",
              out: "You keep the certificate in a drawer and never show it to anyone.",
            },
            {
              t: "Ask for the truth about what happened",
              fx: { Happiness: -4, Health: 0, Respect: 2, money: 0 },
              log: "I asked who signed the file.",
              die: null,
              next: "return",
              out: "The answer is that the files are closed. You are told to write again later.",
            },
          ],
        },
        {
          id: "return",
          y: [1956, 1970],
          title: "Return",
          text:
            "You come home after ten or twenty years. Children are grown, a spouse has remarried, the flat belongs to someone else. Neighbours are polite and careful. For decades the camps are not discussed in public, and former prisoners are told to be grateful.",
          choices: [
            {
              t: "Tell your story to anyone who will listen",
              fx: { Happiness: -4, Health: 0, Respect: 6, money: 0 },
              log: "I told it to my children first, then to anyone who asked.",
              die: null,
              next: "end",
              out: "Some people turn away. A few listen closely and write it down.",
            },
            {
              t: "Keep silent and start over",
              fx: { Happiness: -2, Health: 2, Respect: 0, money: 0 },
              log: "I said nothing about the camps for thirty years.",
              die: null,
              next: "end",
              out: "You build a quiet life. The silence has its own weight.",
            },
            {
              t: "Look for the person who denounced you",
              fx: { Happiness: -6, Health: -1, Respect: 2, money: 0 },
              log: "I found the man who signed the denunciation.",
              die: null,
              next: "end",
              out: "He is old and frightened. You learn nothing that helps you, and you stop looking.",
            },
          ],
        },
      ],
      endText:
        "Between 1929 and 1953 millions of Soviet citizens passed through the camps, the special settlements and the prison system later known as the Gulag. Historians estimate that several million died there from hunger, cold, disease and executions. After Stalin's death the camps were slowly closed and many victims were rehabilitated, often after their death. Survivors' accounts, collected from the 1960s onward and published abroad, kept the record alive.",
    },
  ];

  // ============================================================== RESCUERS
  const RESCUERS = [
    {
      id: "attic",
      y: [1942, 1944],
      countries: ["nl", "be", "fr"],
      title: "A room behind a wall",
      text:
        "A family asks whether you can keep two people in the attic above your shop. Food has to be carried up after dark. The neighbours can hear footsteps.",
      choices: [
        {
          t: "Take them in",
          fx: { Happiness: -4, Health: -2, Respect: 8, money: -6 },
          log: "I said yes before I had time to think.",
          out: "They stay for two years. You never tell anyone.",
        },
        {
          t: "Find another household that can take them",
          fx: { Happiness: 1, Health: 0, Respect: 4, money: -1 },
          log: "I asked around until I found a safer house.",
          out: "Another family takes them. You keep the address in your head.",
        },
        {
          t: "Refuse, and give them money instead",
          fx: { Happiness: -3, Health: 0, Respect: 1, money: -4 },
          log: "I said no and gave them what I had.",
          out: "They leave in the night. You do not learn what happened to them.",
        },
      ],
    },
    {
      id: "papers",
      y: [1942, 1944],
      countries: ["fr", "nl", "be", "it", "pl"],
      title: "A name on a card",
      text:
        "A forger works in a back room and needs people to carry finished documents across the city. Being caught with them is enough for arrest.",
      choices: [
        {
          t: "Carry the documents",
          fx: { Happiness: -3, Health: -2, Respect: 7, money: -1 },
          log: "I carried a false identity card in my coat lining.",
          die: { p: 0.1, cause: "Arrested with false documents" },
          out: "The tram is checked twice. Both times you pass.",
        },
        {
          t: "Give money for the paper and ink",
          fx: { Happiness: 1, Health: 0, Respect: 3, money: -6 },
          log: "I paid for the paper and kept away from the rest.",
          out: "The workshop produces another twenty cards that month.",
        },
        {
          t: "Learn to make the documents yourself",
          fx: { Happiness: -2, Health: -1, Respect: 5, money: -3 },
          log: "I learned to copy stamps and signatures.",
          die: { p: 0.06, cause: "Caught while forging papers" },
          out: "Your hand is not steady at first. It gets better.",
        },
      ],
    },
    {
      id: "children",
      y: [1942, 1944],
      countries: ["pl", "be", "nl", "fr"],
      title: "Children out of the ghetto",
      text:
        "Children can be moved out of the ghetto through the sewers, the courthouse and the tram depot. Families give them to strangers, and the strangers have to find places for them.",
      choices: [
        {
          t: "Take a child to a convent",
          fx: { Happiness: -1, Health: -2, Respect: 8, money: -2 },
          log: "I walked a girl across the city to a convent door.",
          die: { p: 0.05, cause: "Shot during a round-up on the way" },
          out: "The nuns take her in and change her name.",
        },
        {
          t: "Keep a child in your own home",
          fx: { Happiness: -2, Health: -1, Respect: 7, money: -4 },
          log: "I kept a boy in my flat and told the neighbours he was my nephew.",
          die: { p: 0.05, cause: "Discovered hiding a Jewish child" },
          out: "He stays until the end of the occupation. He calls you by your first name.",
        },
        {
          t: "Pass the child to the next courier",
          fx: { Happiness: 0, Health: 0, Respect: 4, money: 0 },
          log: "I handed her to the next person on the route.",
          out: "The route has four stops. You know only your own.",
        },
      ],
    },
    {
      id: "visas",
      y: [1938, 1940],
      countries: ["lt", "se", "pt", "tr", "ch"],
      title: "A stamp in a passport",
      text:
        "In 1940 a consulate in Kaunas issues transit visas to refugees who have no other way out. The diplomat has no permission to do it. Thousands of people use the papers.",
      choices: [
        {
          t: "Help write and stamp the visas",
          fx: { Happiness: 1, Health: -1, Respect: 8, money: 0 },
          log: "I helped fill in the forms and stamp the passports.",
          out: "The consulate works through the night. The visas are honoured at the border.",
        },
        {
          t: "Guide families to the consulate",
          fx: { Happiness: 0, Health: -1, Respect: 6, money: -1 },
          log: "I brought families to the door before dawn.",
          out: "Some reach Japan, some Shanghai, some nowhere.",
        },
        {
          t: "Keep away and say nothing",
          fx: { Happiness: -2, Health: 0, Respect: 0, money: 0 },
          log: "I stayed away from the queue.",
          out: "The queue is long and the building closes in August 1940.",
        },
      ],
    },
    {
      id: "forest",
      y: [1942, 1944],
      countries: ["by", "pl", "ua", "lt"],
      title: "The forest camp",
      text:
        "Partisan units in the forests shelter civilians as well as fighters: women, children, the old. The camps move constantly and food is short. The surrounding villages are punished for helping.",
      choices: [
        {
          t: "Join the unit and guard the camp",
          fx: { Happiness: -2, Health: -4, Respect: 7, money: 0 },
          log: "I took a rifle and stood watch at night.",
          die: { p: 0.1, cause: "Killed in an anti-partisan operation" },
          out: "The camp moves four times that winter.",
        },
        {
          t: "Carry food from the villages",
          fx: { Happiness: -1, Health: -3, Respect: 6, money: -3 },
          log: "I carried flour and salt into the forest.",
          die: { p: 0.08, cause: "Shot while carrying supplies to the partisans" },
          out: "One village is burned after a raid. You are not there that night.",
        },
        {
          t: "Stay in the village and keep quiet",
          fx: { Happiness: -3, Health: 0, Respect: 2, money: 0 },
          log: "I stayed in the village and said nothing.",
          out: "The unit survives the winter. You hear about it later.",
        },
      ],
    },
    {
      id: "network",
      y: [1942, 1944],
      countries: ["de", "at", "it", "hu"],
      title: "A flat in the city",
      text:
        "A small network hides people in city flats, moves them every few weeks and finds them new papers. Everyone in it knows only two other names.",
      choices: [
        {
          t: "Join the network",
          fx: { Happiness: -2, Health: -2, Respect: 8, money: -2 },
          log: "I joined and was given two names to remember.",
          die: { p: 0.08, cause: "Executed for helping fugitives" },
          out: "Two flats are raided. Yours is not.",
        },
        {
          t: "Offer your flat for one week",
          fx: { Happiness: -1, Health: -1, Respect: 5, money: -1 },
          log: "I gave my flat for a week.",
          out: "A woman and her son sleep in the kitchen and leave before dawn.",
        },
        {
          t: "Give money and stay out of it",
          fx: { Happiness: 1, Health: 0, Respect: 2, money: -5 },
          log: "I gave money and asked no questions.",
          out: "The network buys food and train tickets with it.",
        },
      ],
    },
    {
      id: "parcels",
      y: [1937, 1953],
      countries: ["ru", "ua", "kz"],
      title: "A parcel to the north",
      text:
        "Families of prisoners are allowed to send one parcel and one letter a year, if they can find the camp address. The parcel is limited to a few kilos. Sending one can mark the sender as a relative of an enemy of the people.",
      choices: [
        {
          t: "Send the parcel and sign your name",
          fx: { Happiness: -1, Health: -1, Respect: 6, money: -4 },
          log: "I sent the parcel and wrote my name on the form.",
          out: "Three months later a short letter comes back. It is the first proof he is alive.",
        },
        {
          t: "Send it anonymously",
          fx: { Happiness: 0, Health: 0, Respect: 3, money: -4 },
          log: "I sent the parcel without a name.",
          out: "The parcel arrives. The prisoner never learns who sent it.",
        },
        {
          t: "Stop writing to protect the family",
          fx: { Happiness: -4, Health: 0, Respect: -1, money: 0 },
          log: "I stopped writing so the children would not be marked.",
          out: "The address goes cold. You keep it in a notebook for years.",
        },
      ],
    },
    {
      id: "shelter",
      y: [1930, 1933],
      countries: ["ru", "ua", "by"],
      title: "The deported family",
      text:
        "During collectivisation, peasant families are put on trains to the north with a few hours' notice. Neighbours are told not to help them. Some do anyway: a place in a cart, a sack of flour, a coat.",
      choices: [
        {
          t: "Hide the family for a few nights",
          fx: { Happiness: -2, Health: -1, Respect: 7, money: 0 },
          log: "I hid them in the barn for three nights.",
          die: { p: 0.06, cause: "Shot during a search for deported peasants" },
          out: "They leave before the search party comes.",
        },
        {
          t: "Give them food and a place in the cart",
          fx: { Happiness: 1, Health: 0, Respect: 5, money: -3 },
          log: "I put a sack of flour in their cart.",
          out: "The train leaves in the morning. You never hear from them again.",
        },
        {
          t: "Turn away and lock the door",
          fx: { Happiness: -4, Health: 0, Respect: -2, money: 0 },
          log: "I locked the door and did not answer.",
          out: "The cart leaves without help. The street is quiet afterwards.",
        },
      ],
    },
  ];

  const norm = (c) => String(c || "").toLowerCase();
  const byId = (arr, id) => arr.find((x) => x.id === id) || null;

  window.FL_PERSEC = {
    REGIMES,
    RESCUERS,
    // regimen completo o null
    regime: (id) => byId(REGIMES, id),
    // etapa concreta de ese regimen, o null
    stage: (regimeId, stageId) => {
      const r = byId(REGIMES, regimeId);
      return r ? byId(r.stages, stageId) : null;
    },
    // probabilidad anual de caer en el regimen; 0 si no aplica ese pais o ano
    chance: (regimeId, country, year) => {
      const r = byId(REGIMES, regimeId);
      if (!r) return 0;
      const y = Number(year);
      if (!(y >= r.trigger.y[0] && y <= r.trigger.y[1])) return 0;
      return r.trigger.by[norm(country)] || 0;
    },
    // eventos sueltos de rescate
    rescuers: () => RESCUERS,
  };
})();
