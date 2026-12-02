/* [data] Dictator mod - paths, decrees, events, endings, fates, names, legacy. Text in English.
 * Serious tone: repression and war carry real weight. No humor, no gore, no glorification,
 * no prohibited symbols, no dialogue put in the mouths of real people. The player is a
 * fictional character who rises to power. History may diverge (alternate history).
 */
(() => {
  "use strict";
  if (window.FL_DICT_DATA) return;

  const FX = ["army", "elite", "popular", "treasury", "stability", "foreign", "terror"];
  const END_TYPES = ["overthrown", "revolution", "invaded", "assassinated", "died", "retired", "exile", "trial"];

  const PATHS = {
    coup: {
      name: "Military Coup",
      intro: "You are a fictional officer in a restless army. The government is weak, the barracks are divided, and history is watching.",
      steps: [
        { id:"coup_01", title:"The Barracks", text:"As a junior officer, you learn which commanders complain in private and which ones still believe in the chain of command.", era:["any"],
          choices:[
            { t:"Listen quietly and map loyalties", prog:8, fx:{army:6,elite:1,popular:0,treasury:0,stability:-1,foreign:0,terror:0}, log:"I kept my mouth shut and learned who could be trusted.", risk:null, scar:null, out:"You build a quiet picture of the officer corps." },
            { t:"Speak openly against corruption", prog:4, fx:{army:2,elite:-2,popular:3,treasury:0,stability:-2,foreign:0,terror:0}, log:"I said what others only whispered.", risk:null, scar:null, out:"A few soldiers respect you, but your name reaches the wrong desk." },
            { t:"Stay out of politics", prog:-5, fx:{army:-2,elite:1,popular:0,treasury:1,stability:1,foreign:0,terror:0}, log:"I chose caution over ambition.", risk:null, scar:null, out:"You remain safe, but the moment passes you by." }
          ]},
        { id:"coup_02", title:"A Trusted Circle", text:"You begin gathering a small circle of officers who believe the country needs order, whatever the cost.", era:["any"],
          choices:[
            { t:"Recruit only proven veterans", prog:10, fx:{army:8,elite:2,popular:-1,treasury:0,stability:-1,foreign:0,terror:1}, log:"I chose men who had already seen blood and duty.", risk:null, scar:null, out:"The circle is small, but disciplined." },
            { t:"Bring in younger officers too", prog:7, fx:{army:5,elite:0,popular:1,treasury:0,stability:-1,foreign:0,terror:0}, log:"I wanted energy as much as experience.", risk:null, scar:null, out:"The group grows, though not everyone is tested." },
            { t:"Test loyalties with a risky rumor", prog:5, fx:{army:4,elite:-1,popular:0,treasury:0,stability:-3,foreign:0,terror:2}, log:"I let a rumor travel and watched who carried it.", risk:{p:0.08,end:"arrested",cause:"arrested during a loyalty probe"}, scar:null, out:"You learn who talks, but the probe leaves traces." }
          ]},
        { id:"coup_03", title:"Supplies and Favors", text:"No move is possible without fuel, vehicles, and quiet favors from the quartermaster.", era:["any"],
          choices:[
            { t:"Divert supplies through loyal channels", prog:9, fx:{army:6,elite:-1,popular:-2,treasury:-4,stability:-2,foreign:0,terror:2}, log:"I moved what we needed before anyone counted it twice.", risk:null, scar:{text:"Diverted military supplies to prepare the coup.",cost:1}, out:"The stockpiles grow, and so does the paper trail." },
            { t:"Court a wealthy patron", prog:8, fx:{army:3,elite:6,popular:-1,treasury:5,stability:0,foreign:-1,terror:0}, log:"I accepted money with strings attached.", risk:null, scar:null, out:"Funding arrives, but the patron will expect repayment." },
            { t:"Work with what you have", prog:3, fx:{army:2,elite:0,popular:0,treasury:0,stability:1,foreign:0,terror:0}, log:"I refused to owe anyone before the first step.", risk:null, scar:null, out:"Your preparations are slower but cleaner." }
          ]},
        { id:"coup_04", title:"The General's Ear", text:"A senior general is tired of the civilian government. He may back you, or he may use you.", era:["any"],
          choices:[
            { t:"Promise him a place in the new order", prog:12, fx:{army:8,elite:5,popular:-2,treasury:0,stability:-1,foreign:0,terror:1}, log:"I offered him power to buy his support.", risk:null, scar:null, out:"The general nods. You are no longer alone." },
            { t:"Keep him at arm's length", prog:5, fx:{army:2,elite:-2,popular:1,treasury:0,stability:0,foreign:0,terror:0}, log:"I did not trust a man who changed loyalties so easily.", risk:null, scar:null, out:"You keep your independence, but lose a powerful shield." },
            { t:"Gather evidence against him as insurance", prog:6, fx:{army:3,elite:-3,popular:0,treasury:0,stability:-2,foreign:0,terror:2}, log:"I kept a file on everyone, including allies.", risk:{p:0.06,end:"arrested",cause:"arrested after being denounced by a rival officer"}, scar:{text:"Kept blackmail files on fellow officers.",cost:1}, out:"The file may protect you, or destroy you." }
          ]},
        { id:"coup_05", title:"A Crisis in the Streets", text:"Protests and shortages shake the capital. The government hesitates. Your fellow officers ask whether this is the moment.", era:["any"],
          choices:[
            { t:"Use the crisis as cover to move units", prog:14, fx:{army:7,elite:2,popular:-4,treasury:-2,stability:-6,foreign:-2,terror:3}, log:"I gave orders while the city was distracted.", risk:{p:0.1,end:"killed",cause:"killed during a failed troop movement"}, scar:{text:"Used civil unrest as cover for military maneuvers.",cost:1}, out:"Units move into place under the noise of the crisis." },
            { t:"Wait for the government to weaken further", prog:6, fx:{army:1,elite:1,popular:1,treasury:0,stability:2,foreign:0,terror:0}, log:"I waited while others demanded action.", risk:null, scar:null, out:"The crisis passes, but the government looks weaker." },
            { t:"Publicly call for calm", prog:2, fx:{army:-1,elite:2,popular:4,treasury:0,stability:3,foreign:1,terror:-1}, log:"I spoke for order, not for a coup.", risk:null, scar:null, out:"The public notices you, but conspirators doubt you." }
          ]},
        { id:"coup_06", title:"The Radio Station", text:"Control of the message matters as much as control of the barracks. The state radio station is lightly guarded tonight.", era:["early","mid"],
          choices:[
            { t:"Seize the station at dawn", prog:15, fx:{army:5,elite:0,popular:-3,treasury:-1,stability:-5,foreign:-2,terror:3}, log:"I wanted the country to hear our voice first.", risk:{p:0.12,end:"arrested",cause:"arrested during the raid on the radio station"}, scar:{text:"Ordered the seizure of a civilian radio station.",cost:1}, out:"The transmitter is yours, at least for the night." },
            { t:"Plant a sympathetic officer inside", prog:8, fx:{army:3,elite:1,popular:-1,treasury:0,stability:-1,foreign:0,terror:1}, log:"I preferred a door left open to a door kicked in.", risk:null, scar:null, out:"When the time comes, someone inside will hesitate to resist." },
            { t:"Ignore the media and focus on troops", prog:4, fx:{army:4,elite:0,popular:-2,treasury:0,stability:-1,foreign:0,terror:0}, log:"I believed soldiers mattered more than speeches.", risk:null, scar:null, out:"Your military plan is stronger, your public story weaker." }
          ]},
        { id:"coup_07", title:"The Night Before", text:"The plan is set. Some officers want to strike tonight. Others warn that one loyal unit could ruin everything.", era:["any"],
          choices:[
            { t:"Give the order to move tonight", prog:18, fx:{army:6,elite:0,popular:-5,treasury:-2,stability:-8,foreign:-3,terror:4}, log:"I decided the waiting had become more dangerous than action.", risk:{p:0.15,end:"killed",cause:"killed when loyalist units resisted the coup"}, scar:{text:"Launched a coup that plunged the capital into violence.",cost:2}, out:"Engines start in the dark. There is no turning back." },
            { t:"Delay 48 hours to confirm loyalties", prog:6, fx:{army:2,elite:1,popular:0,treasury:0,stability:1,foreign:0,terror:-1}, log:"I risked losing momentum to avoid losing everything.", risk:{p:0.05,end:"arrested",cause:"arrested after the coup plot was exposed"}, scar:null, out:"The delay buys certainty, but rumors spread." },
            { t:"Narrow the plan to key targets only", prog:12, fx:{army:4,elite:1,popular:-2,treasury:-1,stability:-4,foreign:-1,terror:2}, log:"I cut the plan down to what we could actually hold.", risk:{p:0.08,end:"arrested",cause:"arrested after a key target held out"}, scar:null, out:"The plan is leaner and harder to detect." }
          ]},
        { id:"coup_08", title:"Seizing the Capital", text:"At dawn, armored vehicles move toward government buildings. Some soldiers freeze. Some follow. The city wakes to uncertainty.", era:["any"],
          choices:[
            { t:"Take ministries quickly and avoid bloodshed", prog:16, fx:{army:6,elite:3,popular:-2,treasury:-2,stability:-5,foreign:-2,terror:2}, log:"I ordered speed and restraint, hoping both were possible.", risk:{p:0.1,end:"killed",cause:"killed during the seizure of the capital"}, scar:null, out:"Key buildings fall with limited resistance." },
            { t:"Crack down hard on any resistance", prog:14, fx:{army:8,elite:2,popular:-8,treasury:-3,stability:-8,foreign:-4,terror:8}, log:"I chose force because I feared hesitation.", risk:{p:0.07,end:"killed",cause:"killed in fighting during the crackdown"}, scar:{text:"Ordered a violent crackdown during the takeover.",cost:2}, out:"Resistance collapses, and the streets remember." },
            { t:"Negotiate the president's surrender", prog:12, fx:{army:3,elite:5,popular:1,treasury:-1,stability:-2,foreign:-1,terror:1}, log:"I offered an exit to avoid a battle I could not control.", risk:{p:0.05,end:"arrested",cause:"arrested when negotiations collapsed"}, scar:null, out:"The surrender is quiet, but not everyone accepts it." }
          ]},
        { id:"coup_09", title:"The Last Loyalists", text:"A pocket of loyalist officers holds a command post outside the capital. If they rally, the coup becomes a civil war.", era:["any"],
          choices:[
            { t:"Offer amnesty in exchange for surrender", prog:14, fx:{army:4,elite:2,popular:2,treasury:-1,stability:4,foreign:1,terror:-1}, log:"I chose a deal over a second battle.", risk:null, scar:null, out:"Most loyalists stand down. A few never forgive you." },
            { t:"Surround and force their surrender", prog:12, fx:{army:6,elite:1,popular:-3,treasury:-2,stability:-2,foreign:-2,terror:4}, log:"I tightened the ring until they had no choice.", risk:{p:0.08,end:"killed",cause:"killed by loyalist holdouts"}, scar:{text:"Besieged loyalist officers to secure power.",cost:1}, out:"The holdout ends, but the cost is visible." },
            { t:"Attack before they organize", prog:10, fx:{army:7,elite:0,popular:-6,treasury:-3,stability:-6,foreign:-3,terror:6}, log:"I struck first because I feared what they could become.", risk:{p:0.13,end:"killed",cause:"killed in the assault on loyalist holdouts"}, scar:{text:"Ordered an assault on loyalist holdouts.",cost:2}, out:"The command post falls. The survivors call it a massacre." }
          ]},
        { id:"coup_10", title:"The Proclamation", text:"The old government is gone. The cameras, the officers, and the frightened public wait to hear what kind of ruler you intend to be.", era:["any"],
          choices:[
            { t:"Promise order and a return to civilian rule", prog:20, fx:{army:3,elite:3,popular:4,treasury:0,stability:5,foreign:2,terror:-2}, log:"I promised restraint, knowing power rarely gives it back.", risk:null, scar:null, out:"The country exhales, uncertain but hopeful." },
            { t:"Declare emergency rule and suspend institutions", prog:20, fx:{army:6,elite:2,popular:-5,treasury:-1,stability:2,foreign:-4,terror:6}, log:"I said emergency rule was temporary.", risk:null, scar:{text:"Suspended civilian institutions after taking power.",cost:2}, out:"The emergency begins. No one knows when it ends." },
            { t:"Blame foreign enemies and demand unity", prog:20, fx:{army:5,elite:1,popular:-1,treasury:0,stability:1,foreign:-6,terror:4}, log:"I pointed outward to keep eyes off the palace.", risk:null, scar:{text:"Built early rule on fear of foreign enemies.",cost:1}, out:"The crowd answers, and foreign capitals take note." }
          ]}
      ]
    },

    party: {
      name: "Party / Revolution",
      intro: "You are a fictional organizer in a political movement. You start with leaflets, meetings, and a cause that can become a machine.",
      steps: [
        { id:"party_01", title:"The Cell", text:"You join a small political cell that meets in back rooms and speaks carefully. Everyone has a reason to be angry.", era:["any"],
          choices:[
            { t:"Listen and learn the movement's language", prog:8, fx:{army:0,elite:-1,popular:5,treasury:0,stability:-1,foreign:0,terror:0}, log:"I learned the words before I tried to lead.", risk:null, scar:null, out:"You become useful without becoming visible." },
            { t:"Challenge the local leader's ideas", prog:5, fx:{army:0,elite:-2,popular:3,treasury:0,stability:-2,foreign:0,terror:0}, log:"I pushed back, even when it cost me.", risk:null, scar:null, out:"Some members admire you. The leader does not." },
            { t:"Report the meeting to authorities", prog:-10, fx:{army:1,elite:2,popular:-6,treasury:2,stability:2,foreign:1,terror:1}, log:"I chose safety over belief.", risk:null, scar:{text:"Betrayed a political cell to authorities.",cost:2}, out:"You gain protection, but the movement closes its doors to you." }
          ]},
        { id:"party_02", title:"The Pamphlet", text:"The cell needs a message. A pamphlet can spread hope, anger, or both.", era:["any"],
          choices:[
            { t:"Write about wages and daily hardship", prog:10, fx:{army:0,elite:-2,popular:7,treasury:-1,stability:-1,foreign:0,terror:0}, log:"I wrote about the things people felt every day.", risk:null, scar:null, out:"The pamphlet spreads through workplaces." },
            { t:"Write a fiery call against the ruling class", prog:8, fx:{army:-1,elite:-4,popular:6,treasury:-1,stability:-3,foreign:-1,terror:2}, log:"I chose anger because anger traveled faster.", risk:null, scar:null, out:"The message spreads, and so does the risk." },
            { t:"Keep the message moderate and legal", prog:4, fx:{army:0,elite:1,popular:3,treasury:-1,stability:1,foreign:0,terror:-1}, log:"I tried to change minds without provoking a crackdown.", risk:null, scar:null, out:"You gain respectability, but less urgency." }
          ]},
        { id:"party_03", title:"The Strike", text:"Workers in a key industry are ready to stop. The party can lead them, or watch from the sidelines.", era:["any"],
          choices:[
            { t:"Lead the strike publicly", prog:12, fx:{army:-1,elite:-5,popular:8,treasury:-2,stability:-4,foreign:0,terror:1}, log:"I stood in front and took the risk.", risk:{p:0.07,end:"arrested",cause:"arrested while leading a strike"}, scar:null, out:"The crowd knows your name now." },
            { t:"Support from behind the scenes", prog:7, fx:{army:0,elite:-2,popular:5,treasury:-1,stability:-2,foreign:0,terror:0}, log:"I helped without giving the police an easy target.", risk:null, scar:null, out:"The strike grows and your hands stay clean." },
            { t:"Oppose the strike to avoid repression", prog:-2, fx:{army:1,elite:3,popular:-5,treasury:1,stability:2,foreign:0,terror:-1}, log:"I told them to wait, and they heard cowardice.", risk:null, scar:null, out:"The party fractures over your caution." }
          ]},
        { id:"party_04", title:"Party Discipline", text:"The movement is growing, but factions are forming. Some want elections, others want revolution.", era:["any"],
          choices:[
            { t:"Impose strict discipline", prog:10, fx:{army:1,elite:-2,popular:2,treasury:0,stability:2,foreign:0,terror:3}, log:"I demanded unity, even when it felt like control.", risk:null, scar:{text:"Imposed harsh discipline inside the movement.",cost:1}, out:"The party becomes sharper and colder." },
            { t:"Build a broad coalition", prog:9, fx:{army:0,elite:1,popular:6,treasury:0,stability:-1,foreign:0,terror:0}, log:"I made room for people I did not fully trust.", risk:null, scar:null, out:"The coalition grows, but its direction blurs." },
            { t:"Purge rival faction leaders", prog:8, fx:{army:0,elite:-3,popular:1,treasury:0,stability:-3,foreign:0,terror:5}, log:"I removed rivals before they could remove me.", risk:{p:0.06,end:"killed",cause:"killed in an internal party feud"}, scar:{text:"Purged rivals inside the political movement.",cost:2}, out:"The party is quieter. Fear helped." }
          ]},
        { id:"party_05", title:"The Election Question", text:"An election is announced. The party can contest it, boycott it, or use it as cover for something else.", era:["any"],
          choices:[
            { t:"Run in the election", prog:12, fx:{army:0,elite:2,popular:5,treasury:-3,stability:1,foreign:1,terror:-1}, log:"I wanted legitimacy, not just slogans.", risk:null, scar:null, out:"The campaign gives the movement a public face." },
            { t:"Boycott and denounce the system", prog:7, fx:{army:-1,elite:-4,popular:4,treasury:-1,stability:-3,foreign:-1,terror:2}, log:"I called the election a mask for the same power.", risk:null, scar:null, out:"Supporters cheer, but you lose the ballot box." },
            { t:"Use the campaign to build a secret network", prog:9, fx:{army:1,elite:-1,popular:3,treasury:-2,stability:-2,foreign:-1,terror:3}, log:"I smiled for voters while building something else.", risk:{p:0.05,end:"arrested",cause:"arrested for illegal political organizing"}, scar:{text:"Used a legal campaign as cover for clandestine organizing.",cost:1}, out:"The network grows under the campaign posters." }
          ]},
        { id:"party_06", title:"The Crackdown", text:"The government raids offices and arrests organizers. The movement must decide whether to bend, hide, or fight.", era:["any"],
          choices:[
            { t:"Go underground and keep the structure alive", prog:11, fx:{army:0,elite:-2,popular:3,treasury:-2,stability:-2,foreign:0,terror:2}, log:"We disappeared to survive.", risk:{p:0.08,end:"arrested",cause:"arrested during a political crackdown"}, scar:null, out:"The movement survives, smaller and harder." },
            { t:"Call mass protests against the arrests", prog:10, fx:{army:-2,elite:-4,popular:7,treasury:-2,stability:-5,foreign:-1,terror:3}, log:"I answered repression with people in the streets.", risk:{p:0.1,end:"killed",cause:"killed during protest violence"}, scar:{text:"Called mass protests that led to violent clashes.",cost:1}, out:"The streets fill. The state answers with force." },
            { t:"Negotiate legal recognition", prog:6, fx:{army:0,elite:3,popular:1,treasury:0,stability:2,foreign:1,terror:-1}, log:"I chose a seat at the table over a cell underground.", risk:null, scar:null, out:"Some comrades call it compromise. Others call it survival." }
          ]},
        { id:"party_07", title:"Arms or Ballots", text:"The old regime is weakening. Your inner circle asks the final question: take power by force, or by vote.", era:["any"],
          choices:[
            { t:"Prepare an armed uprising", prog:15, fx:{army:3,elite:-5,popular:2,treasury:-4,stability:-7,foreign:-3,terror:6}, log:"I chose the path that could not be undone.", risk:{p:0.14,end:"killed",cause:"killed during an armed uprising"}, scar:{text:"Prepared an armed uprising against the state.",cost:2}, out:"Weapons move in secret. The point of no return is near." },
            { t:"Push for a decisive election victory", prog:13, fx:{army:0,elite:2,popular:6,treasury:-3,stability:1,foreign:1,terror:-1}, log:"I wanted to win in daylight.", risk:null, scar:null, out:"The party turns its machine toward the ballot box." },
            { t:"Combine street pressure with negotiations", prog:11, fx:{army:1,elite:0,popular:5,treasury:-2,stability:-2,foreign:0,terror:1}, log:"I wanted leverage before I wanted victory.", risk:null, scar:null, out:"You keep both doors open, at a cost." }
          ]},
        { id:"party_08", title:"The Old Regime Breaks", text:"Ministers resign, the police hesitate, and the ruler loses control. Your movement fills the vacuum.", era:["any"],
          choices:[
            { t:"Seize government buildings with party militias", prog:16, fx:{army:2,elite:-4,popular:3,treasury:-2,stability:-6,foreign:-3,terror:5}, log:"I sent our people in before anyone else could.", risk:{p:0.1,end:"killed",cause:"killed during the seizure of power"}, scar:{text:"Used party militias to seize state buildings.",cost:2}, out:"The buildings fall, but the country is shaken." },
            { t:"Form an emergency coalition cabinet", prog:14, fx:{army:1,elite:3,popular:4,treasury:-1,stability:2,foreign:2,terror:-1}, log:"I took power with a hand extended, at least for now.", risk:null, scar:null, out:"The transition is messy, but less bloody." },
            { t:"Demand the ruler's resignation on live radio", prog:12, fx:{army:0,elite:1,popular:6,treasury:0,stability:-1,foreign:1,terror:0}, log:"I wanted the country to hear the old order end.", risk:{p:0.05,end:"arrested",cause:"arrested after the regime held on"}, scar:null, out:"Your voice carries. The answer is not guaranteed." }
          ]},
        { id:"party_09", title:"The One-Party Question", text:"You have power. Your allies ask whether rival parties will be allowed to exist next year.", era:["any"],
          choices:[
            { t:"Ban rival parties and centralize control", prog:16, fx:{army:2,elite:2,popular:-5,treasury:0,stability:2,foreign:-4,terror:7}, log:"I called it unity and made it permanent.", risk:null, scar:{text:"Banned rival parties after taking power.",cost:2}, out:"Opposition becomes illegal. Order becomes fragile." },
            { t:"Allow limited opposition under strict rules", prog:12, fx:{army:1,elite:3,popular:2,treasury:0,stability:3,foreign:2,terror:1}, log:"I allowed rivals I could control.", risk:null, scar:null, out:"The system breathes, but only a little." },
            { t:"Protect pluralism and accept the risk", prog:8, fx:{army:-1,elite:1,popular:6,treasury:0,stability:1,foreign:3,terror:-2}, log:"I chose the harder form of power.", risk:null, scar:null, out:"You gain legitimacy, but your hold weakens." }
          ]},
        { id:"party_10", title:"The New Order", text:"The party is now the state. The promises that brought you here will either guide you or haunt you.", era:["any"],
          choices:[
            { t:"Rule through the party and promise reform", prog:20, fx:{army:2,elite:3,popular:3,treasury:-1,stability:3,foreign:1,terror:2}, log:"I told myself the party would stay clean.", risk:null, scar:null, out:"The new order begins with applause and suspicion." },
            { t:"Create a security apparatus to protect the revolution", prog:20, fx:{army:4,elite:1,popular:-4,treasury:-2,stability:2,foreign:-3,terror:8}, log:"I built a shield that could also be a weapon.", risk:null, scar:{text:"Built a security apparatus to defend the regime.",cost:2}, out:"The revolution survives. Its enemies multiply." },
            { t:"Share power with institutions and rivals", prog:20, fx:{army:0,elite:4,popular:4,treasury:0,stability:4,foreign:3,terror:-2}, log:"I tried to make power larger than myself.", risk:null, scar:null, out:"The transition is calmer than most expected." }
          ]}
      ]
    },

    legal: {
      name: "Legal to Authoritarian",
      intro: "You are a fictional politician in a fragile democracy. You rise by votes, then decide how much power is enough.",
      steps: [
        { id:"legal_01", title:"Local Office", text:"You win a small local office on promises of competence and reform. People want results, not speeches.", era:["any"],
          choices:[
            { t:"Deliver visible public services", prog:10, fx:{army:0,elite:2,popular:6,treasury:-2,stability:2,foreign:0,terror:-1}, log:"I fixed what people could see.", risk:null, scar:null, out:"Your reputation grows on practical work." },
            { t:"Build alliances with party bosses", prog:8, fx:{army:0,elite:5,popular:1,treasury:-1,stability:1,foreign:0,terror:0}, log:"I learned that votes were not the only currency.", risk:null, scar:null, out:"Doors open inside the party." },
            { t:"Attack corruption loudly", prog:6, fx:{army:0,elite:-3,popular:5,treasury:0,stability:-1,foreign:0,terror:0}, log:"I made enemies by naming what everyone knew.", risk:null, scar:null, out:"The public listens. The elite takes notes." }
          ]},
        { id:"legal_02", title:"The Campaign Machine", text:"A national campaign needs money, media, and loyal organizers. Every favor has a price.", era:["any"],
          choices:[
            { t:"Build a grassroots donor network", prog:9, fx:{army:0,elite:0,popular:6,treasury:-1,stability:1,foreign:0,terror:0}, log:"I asked ordinary people to fund a long shot.", risk:null, scar:null, out:"The campaign feels alive, if underfunded." },
            { t:"Accept support from powerful business interests", prog:11, fx:{army:0,elite:7,popular:0,treasury:4,stability:1,foreign:0,terror:0}, log:"I took the money and told myself I would stay independent.", risk:null, scar:{text:"Accepted major campaign support from business elites.",cost:1}, out:"The war chest fills. Expectations come with it." },
            { t:"Run a lean, disciplined campaign", prog:6, fx:{army:0,elite:1,popular:3,treasury:1,stability:2,foreign:0,terror:0}, log:"I kept the campaign small and controlled.", risk:null, scar:null, out:"You survive the race, but with less reach." }
          ]},
        { id:"legal_03", title:"A National Crisis", text:"A crisis hits during the campaign: prices rise, protests grow, and voters want someone who sounds certain.", era:["any"],
          choices:[
            { t:"Promise firm emergency measures", prog:12, fx:{army:2,elite:3,popular:2,treasury:-1,stability:1,foreign:-1,terror:2}, log:"I offered certainty when people were afraid.", risk:null, scar:null, out:"Your polls rise among voters tired of chaos." },
            { t:"Promise dialogue and compromise", prog:7, fx:{army:0,elite:1,popular:5,treasury:0,stability:2,foreign:1,terror:-1}, log:"I refused to turn fear into a platform.", risk:null, scar:null, out:"You look responsible, but less decisive." },
            { t:"Blame institutions and demand sweeping powers", prog:10, fx:{army:1,elite:1,popular:4,treasury:0,stability:-2,foreign:-2,terror:3}, log:"I told voters the system itself was the enemy.", risk:null, scar:{text:"Campained on dismantling institutional limits.",cost:1}, out:"The message lands hard. Democracies hear it too." }
          ]},
        { id:"legal_04", title:"Election Night", text:"The votes are counted. The margin is close enough to be contested, close enough to win.", era:["any"],
          choices:[
            { t:"Accept the result and build a mandate", prog:12, fx:{army:0,elite:3,popular:5,treasury:0,stability:4,foreign:2,terror:-1}, log:"I treated the result as a responsibility.", risk:null, scar:null, out:"The transition is legitimate and calm." },
            { t:"Challenge irregularities aggressively", prog:9, fx:{army:0,elite:1,popular:2,treasury:-1,stability:-3,foreign:-1,terror:1}, log:"I fought for every ballot, loudly.", risk:null, scar:null, out:"You keep pressure on, but trust erodes." },
            { t:"Quietly trade favors for decisive support", prog:11, fx:{army:1,elite:6,popular:-2,treasury:-2,stability:-1,foreign:0,terror:2}, log:"I won the margin in rooms no voter ever saw.", risk:{p:0.05,end:"arrested",cause:"arrested in an election fraud scandal"}, scar:{text:"Secured victory through backroom favors.",cost:1}, out:"The result holds. The debt remains." }
          ]},
        { id:"legal_05", title:"The First Cabinet", text:"You take office legally. Now you choose who sits near the levers of power.", era:["any"],
          choices:[
            { t:"Appoint independent professionals", prog:10, fx:{army:0,elite:2,popular:4,treasury:1,stability:4,foreign:2,terror:-1}, log:"I wanted competence more than loyalty.", risk:null, scar:null, out:"The government works, but it is not fully yours." },
            { t:"Fill key posts with loyalists", prog:13, fx:{army:2,elite:4,popular:-1,treasury:-1,stability:1,foreign:-1,terror:2}, log:"I chose people who owed me their careers.", risk:null, scar:{text:"Packed the cabinet with loyalists.",cost:1}, out:"The state becomes easier to steer." },
            { t:"Balance rivals to keep them weak", prog:8, fx:{army:1,elite:3,popular:1,treasury:0,stability:0,foreign:0,terror:1}, log:"I kept rivals close enough to watch.", risk:null, scar:null, out:"The cabinet is stable, for now." }
          ]},
        { id:"legal_06", title:"Emergency Powers", text:"A security crisis gives you a chance to ask for temporary emergency powers. Temporary is a flexible word.", era:["any"],
          choices:[
            { t:"Request limited powers with a sunset clause", prog:11, fx:{army:2,elite:2,popular:1,treasury:-1,stability:3,foreign:1,terror:1}, log:"I promised the powers would expire.", risk:null, scar:null, out:"Parliament agrees, cautiously." },
            { t:"Push for broad powers and silence critics", prog:15, fx:{army:4,elite:3,popular:-4,treasury:-2,stability:1,foreign:-3,terror:6}, log:"I called dissent a luxury the country could not afford.", risk:null, scar:{text:"Used an emergency to expand executive power.",cost:2}, out:"The laws bend. The opposition shrinks." },
            { t:"Refuse emergency powers and absorb the blame", prog:4, fx:{army:-1,elite:-1,popular:3,treasury:0,stability:-1,foreign:1,terror:-1}, log:"I took the political hit rather than take the powers.", risk:null, scar:null, out:"Your restraint is praised and exploited." }
          ]},
        { id:"legal_07", title:"The Courts", text:"The courts block one of your key decrees. Your supporters demand you act.", era:["any"],
          choices:[
            { t:"Respect the ruling and rewrite the law", prog:8, fx:{army:-1,elite:1,popular:3,treasury:-1,stability:3,foreign:2,terror:-1}, log:"I accepted the limit, publicly.", risk:null, scar:null, out:"It costs time, but preserves legitimacy." },
            { t:"Pack the courts with friendly judges", prog:14, fx:{army:2,elite:4,popular:-3,treasury:-1,stability:1,foreign:-3,terror:4}, log:"I changed the referees instead of the play.", risk:null, scar:{text:"Packed the courts with loyal judges.",cost:2}, out:"Future rulings become more predictable." },
            { t:"Attack the judges in the media", prog:9, fx:{army:1,elite:0,popular:1,treasury:0,stability:-3,foreign:-2,terror:3}, log:"I turned the courts into an enemy the public could hate.", risk:null, scar:{text:"Undermined judicial independence through public attacks.",cost:1}, out:"Supporters rally, institutions weaken." }
          ]},
        { id:"legal_08", title:"The Press", text:"Independent newspapers investigate your inner circle. The stories are damaging, and some are true.", era:["any"],
          choices:[
            { t:"Answer with transparency and dismissals", prog:9, fx:{army:0,elite:-1,popular:4,treasury:-1,stability:2,foreign:2,terror:-1}, log:"I cut off the scandal before it cut me.", risk:null, scar:null, out:"The crisis hurts, but credibility survives." },
            { t:"Restrict media access and threaten licenses", prog:13, fx:{army:2,elite:2,popular:-5,treasury:0,stability:0,foreign:-4,terror:6}, log:"I called it national stability.", risk:null, scar:{text:"Restricted independent media after critical coverage.",cost:2}, out:"The headlines soften. The silence feels heavy." },
            { t:"Flood the public with friendly outlets", prog:11, fx:{army:1,elite:3,popular:-1,treasury:-2,stability:1,foreign:-2,terror:3}, log:"I drowned the story in noise.", risk:null, scar:{text:"Built a friendly media machine to control the narrative.",cost:1}, out:"The narrative shifts, but trust thins." }
          ]},
        { id:"legal_09", title:"The Referendum", text:"You propose a referendum to extend your term and reshape the constitution. The legal path narrows into something else.", era:["any"],
          choices:[
            { t:"Hold a fair referendum with observers", prog:12, fx:{army:0,elite:2,popular:3,treasury:-2,stability:3,foreign:3,terror:-1}, log:"I gambled on legitimacy.", risk:null, scar:null, out:"The vote is close, but accepted." },
            { t:"Tilt the rules and control the count", prog:16, fx:{army:3,elite:4,popular:-4,treasury:-2,stability:-2,foreign:-5,terror:5}, log:"I made sure the result would not surprise me.", risk:{p:0.08,end:"overthrown",cause:"overthrown after a disputed referendum"}, scar:{text:"Manipulated a referendum to extend power.",cost:2}, out:"The result is announced. The protests begin." },
            { t:"Withdraw the referendum under pressure", prog:5, fx:{army:-1,elite:-2,popular:2,treasury:0,stability:1,foreign:2,terror:-1}, log:"I stepped back before the line was crossed.", risk:null, scar:null, out:"You keep your office, but lose momentum." }
          ]},
        { id:"legal_10", title:"The New Constitution", text:"The final vote passes. The constitution now gives you powers no ordinary leader should hold for long.", era:["any"],
          choices:[
            { t:"Promise restraint and institutional safeguards", prog:20, fx:{army:2,elite:4,popular:2,treasury:0,stability:4,foreign:1,terror:1}, log:"I promised the powers would protect the republic.", risk:null, scar:null, out:"The republic survives on paper, thinner than before." },
            { t:"Centralize authority in the executive", prog:20, fx:{army:4,elite:3,popular:-5,treasury:-1,stability:2,foreign:-4,terror:6}, log:"I called centralization efficiency.", risk:null, scar:{text:"Centralized executive authority through constitutional change.",cost:2}, out:"The state answers to you more quickly now." },
            { t:"Use the mandate to crush organized opposition", prog:20, fx:{army:5,elite:2,popular:-7,treasury:-2,stability:1,foreign:-6,terror:9}, log:"I treated opposition as a threat to be removed.", risk:null, scar:{text:"Used constitutional powers to crush organized opposition.",cost:3}, out:"The chamber is quiet. The country is not." }
          ]}
      ]
    },

    dynasty: {
      name: "Dynasty",
      intro: "You are a fictional heir in a ruling family. Power is close, but so are rivals, courtiers, and the weight of inheritance.",
      steps: [
        { id:"dyn_01", title:"Born Near the Throne", text:"You grow up watching power from inside the palace. Every kindness has an audience, every mistake a witness.", era:["any"],
          choices:[
            { t:"Study statecraft and law", prog:9, fx:{army:1,elite:4,popular:2,treasury:1,stability:2,foreign:1,terror:0}, log:"I learned how the state worked before I tried to own it.", risk:null, scar:null, out:"The court sees you as serious." },
            { t:"Build loyalty among guards and servants", prog:8, fx:{army:4,elite:2,popular:1,treasury:0,stability:1,foreign:0,terror:1}, log:"I learned names the powerful ignored.", risk:null, scar:null, out:"You gain quiet allies in the halls." },
            { t:"Live publicly and charm the crowds", prog:6, fx:{army:0,elite:1,popular:6,treasury:-2,stability:0,foreign:0,terror:0}, log:"I let people see me before they were told to fear me.", risk:null, scar:null, out:"The public likes you, but the court doubts you." }
          ]},
        { id:"dyn_02", title:"The Favorite", text:"The ruler favors you over another relative. The court smiles, and starts counting.", era:["any"],
          choices:[
            { t:"Accept the favor openly", prog:10, fx:{army:2,elite:4,popular:1,treasury:0,stability:-1,foreign:0,terror:0}, log:"I took my place in the light.", risk:null, scar:null, out:"Your position rises, and so do jealous eyes." },
            { t:"Pretend humility while building support", prog:9, fx:{army:2,elite:3,popular:3,treasury:0,stability:1,foreign:0,terror:0}, log:"I bowed in public and planned in private.", risk:null, scar:null, out:"You gain support without alarming everyone." },
            { t:"Refuse special treatment", prog:4, fx:{army:0,elite:1,popular:4,treasury:0,stability:1,foreign:0,terror:-1}, log:"I tried to stand outside the family game.", risk:null, scar:null, out:"Some respect it. The succession does not wait." }
          ]},
        { id:"dyn_03", title:"A Rival Heir", text:"Another heir gathers supporters in the court. The family calls it a misunderstanding. It is not.", era:["any"],
          choices:[
            { t:"Outmaneuver them through alliances", prog:11, fx:{army:1,elite:5,popular:1,treasury:-1,stability:-1,foreign:0,terror:1}, log:"I won rooms before I won anything else.", risk:null, scar:null, out:"The rival loses ground in the court." },
            { t:"Expose their corruption", prog:9, fx:{army:0,elite:2,popular:4,treasury:0,stability:-2,foreign:0,terror:1}, log:"I put their secrets in the open.", risk:{p:0.05,end:"killed",cause:"killed in a palace feud"}, scar:null, out:"The scandal works, but makes the feud deadly." },
            { t:"Send them away on a diplomatic post", prog:8, fx:{army:1,elite:3,popular:0,treasury:-1,stability:2,foreign:2,terror:0}, log:"I removed the rival without making a martyr.", risk:null, scar:null, out:"Distance cools the rivalry, for now." }
          ]},
        { id:"dyn_04", title:"The Ruler's Illness", text:"The ruler falls ill. The court whispers about succession before the doctors finish speaking.", era:["any"],
          choices:[
            { t:"Appear at the bedside and project continuity", prog:12, fx:{army:2,elite:5,popular:2,treasury:0,stability:2,foreign:1,terror:0}, log:"I made myself look inevitable.", risk:null, scar:null, out:"The court begins to prepare for you." },
            { t:"Take control of daily decisions quietly", prog:10, fx:{army:3,elite:4,popular:-1,treasury:-1,stability:1,foreign:0,terror:2}, log:"I ruled before I had the title.", risk:null, scar:{text:"Assumed power during the ruler's illness.",cost:1}, out:"The machine answers to you, unofficially." },
            { t:"Wait respectfully for recovery", prog:4, fx:{army:0,elite:1,popular:3,treasury:0,stability:2,foreign:0,terror:-1}, log:"I refused to circle the bed like a vulture.", risk:null, scar:null, out:"Your patience is noted, but others move faster." }
          ]},
        { id:"dyn_05", title:"The Council of Elders", text:"The elders of the court demand assurances. They want a ruler they can influence.", era:["any"],
          choices:[
            { t:"Promise to respect their privileges", prog:11, fx:{army:1,elite:7,popular:-2,treasury:-1,stability:2,foreign:0,terror:0}, log:"I bought their support with the future.", risk:null, scar:null, out:"The elders back you, at a price." },
            { t:"Promise reforms that limit their power", prog:7, fx:{army:1,elite:-4,popular:6,treasury:0,stability:-2,foreign:1,terror:0}, log:"I told them the court would no longer rule itself.", risk:null, scar:null, out:"The public likes it. The elders do not." },
            { t:"Divide them with private deals", prog:10, fx:{army:2,elite:5,popular:-1,treasury:-2,stability:0,foreign:0,terror:2}, log:"I gave each elder a different promise.", risk:null, scar:{text:"Bought court factions with conflicting promises.",cost:1}, out:"The council fractures in your favor." }
          ]},
        { id:"dyn_06", title:"The Succession Crisis", text:"The ruler dies or disappears from public life. The succession is unclear, and the capital holds its breath.", era:["any"],
          choices:[
            { t:"Claim the mandate immediately", prog:15, fx:{army:4,elite:4,popular:1,treasury:-1,stability:-2,foreign:0,terror:2}, log:"I stepped forward before anyone else could.", risk:{p:0.09,end:"killed",cause:"killed during a succession struggle"}, scar:null, out:"Your claim is loud. So is the resistance." },
            { t:"Seek a formal coronation or appointment", prog:12, fx:{army:2,elite:5,popular:2,treasury:-2,stability:3,foreign:2,terror:0}, log:"I wanted the crown to look heavier than my ambition.", risk:null, scar:null, out:"The ceremony gives you legitimacy." },
            { t:"Rule as regent while consolidating power", prog:10, fx:{army:3,elite:3,popular:0,treasury:-1,stability:1,foreign:1,terror:1}, log:"I took the power first and the title later.", risk:null, scar:null, out:"The arrangement buys time and suspicion." }
          ]},
        { id:"dyn_07", title:"The Palace Guard", text:"The guard can make a ruler or bury one. Their commander asks where your loyalty lies.", era:["any"],
          choices:[
            { t:"Raise their pay and status", prog:11, fx:{army:6,elite:-1,popular:-1,treasury:-4,stability:2,foreign:0,terror:1}, log:"I paid for loyalty in coin and ceremony.", risk:null, scar:null, out:"The guard stands closer to your side." },
            { t:"Replace the commander with your own", prog:13, fx:{army:7,elite:-2,popular:-2,treasury:-2,stability:-1,foreign:0,terror:3}, log:"I wanted no one between me and the guns.", risk:{p:0.07,end:"killed",cause:"killed during a palace guard mutiny"}, scar:{text:"Purged the palace guard command.",cost:1}, out:"The guard obeys, but remembers." },
            { t:"Keep the commander but limit his reach", prog:8, fx:{army:3,elite:2,popular:0,treasury:-1,stability:1,foreign:0,terror:0}, log:"I trimmed power without challenging it outright.", risk:null, scar:null, out:"The balance holds, uneasily." }
          ]},
        { id:"dyn_08", title:"The People's Heir", text:"Crowds gather outside the palace. They want to know whether the new ruler is a person or just a surname.", era:["any"],
          choices:[
            { t:"Make public appearances and promises", prog:12, fx:{army:0,elite:1,popular:7,treasury:-2,stability:2,foreign:1,terror:-1}, log:"I went to the balcony and let them see me.", risk:null, scar:null, out:"The crowd cheers. Promises are easy there." },
            { t:"Keep distance and project authority", prog:9, fx:{army:2,elite:4,popular:-2,treasury:0,stability:2,foreign:0,terror:2}, log:"I chose mystery over warmth.", risk:null, scar:null, out:"The court feels safer. The street feels farther away." },
            { t:"Fund bread and public works", prog:11, fx:{army:0,elite:2,popular:6,treasury:-5,stability:3,foreign:0,terror:-1}, log:"I bought goodwill with something tangible.", risk:null, scar:null, out:"The people feel the change in their pockets." }
          ]},
        { id:"dyn_09", title:"A Rival Branch", text:"A distant branch of the family claims the right to rule. Foreign patrons may be whispering behind them.", era:["any"],
          choices:[
            { t:"Negotiate a settlement and titles", prog:11, fx:{army:1,elite:3,popular:1,treasury:-2,stability:3,foreign:2,terror:0}, log:"I gave them honor instead of a throne.", risk:null, scar:null, out:"The rival claim fades, for a price." },
            { t:"Exile the rival branch", prog:13, fx:{army:2,elite:2,popular:-2,treasury:-1,stability:1,foreign:-2,terror:3}, log:"I removed them from the country and from the story.", risk:{p:0.06,end:"overthrown",cause:"overthrown by a rival branch of the dynasty"}, scar:{text:"Exiled members of a rival dynastic branch.",cost:1}, out:"The palace is quieter. Exile breeds patience." },
            { t:"Arrest the claimants", prog:10, fx:{army:3,elite:1,popular:-4,treasury:-1,stability:-1,foreign:-3,terror:6}, log:"I turned blood into a security matter.", risk:{p:0.09,end:"assassinated",cause:"assassinated in revenge for a dynastic purge"}, scar:{text:"Arrested rival claimants within the ruling family.",cost:2}, out:"The claim ends. The resentment does not." }
          ]},
        { id:"dyn_10", title:"The Crown Secured", text:"The rivals are gone or subdued. The court waits for you to define what your dynasty will mean.", era:["any"],
          choices:[
            { t:"Rule as a reforming monarch", prog:20, fx:{army:2,elite:3,popular:5,treasury:-2,stability:4,foreign:2,terror:-1}, log:"I wanted the dynasty to survive by changing.", risk:null, scar:null, out:"The old throne learns new language." },
            { t:"Rule through fear and court loyalty", prog:20, fx:{army:5,elite:4,popular:-5,treasury:-1,stability:2,foreign:-3,terror:7}, log:"I made loyalty the only safe habit.", risk:null, scar:{text:"Secured the dynasty through fear and purges.",cost:2}, out:"The court bows lower. The palace grows colder." },
            { t:"Share power with a civilian council", prog:20, fx:{army:1,elite:4,popular:3,treasury:0,stability:5,foreign:3,terror:-1}, log:"I kept the crown, but not all the hands on it.", risk:null, scar:null, out:"The dynasty survives by giving some power away." }
          ]}
      ]
    },

    puppet: {
      name: "Foreign Puppet",
      intro: "You are a fictional local figure chosen by a foreign power. They offer you a throne made of debt, troops, and conditions.",
      steps: [
        { id:"puppet_01", title:"The Offer", text:"A foreign envoy meets you in private. They need a local face for a government they can trust.", era:["any"],
          choices:[
            { t:"Accept and ask for guarantees", prog:10, fx:{army:2,elite:3,popular:-3,treasury:4,stability:1,foreign:8,terror:0}, log:"I took the hand that offered power.", risk:null, scar:{text:"Accepted foreign backing to pursue power.",cost:1}, out:"The guarantee is clear: you rise, but not alone." },
            { t:"Pretend to refuse while negotiating", prog:7, fx:{army:1,elite:2,popular:-1,treasury:2,stability:0,foreign:5,terror:0}, log:"I made them think I was harder to buy than I was.", risk:null, scar:null, out:"You gain leverage, but the tie is already forming." },
            { t:"Refuse the offer", prog:-8, fx:{army:0,elite:-1,popular:4,treasury:0,stability:1,foreign:-4,terror:0}, log:"I walked away from a throne I did not want to owe.", risk:null, scar:null, out:"You keep your conscience. The foreign power finds someone else." }
          ]},
        { id:"puppet_02", title:"Local Allies", text:"Foreign support means nothing without local partners. You need officials, business figures, or officers willing to stand beside you.", era:["any"],
          choices:[
            { t:"Recruit compromised elites", prog:11, fx:{army:1,elite:6,popular:-4,treasury:2,stability:0,foreign:4,terror:1}, log:"I gathered people who needed protection as much as I did.", risk:null, scar:{text:"Built a ruling circle from compromised elites.",cost:1}, out:"Your circle is loyal, because it has nowhere else to go." },
            { t:"Seek respected technocrats", prog:8, fx:{army:0,elite:4,popular:1,treasury:1,stability:2,foreign:3,terror:0}, log:"I wanted competence to hide the strings.", risk:null, scar:null, out:"The government looks more credible." },
            { t:"Promise local autonomy in public", prog:6, fx:{army:0,elite:2,popular:3,treasury:0,stability:1,foreign:1,terror:0}, log:"I told the public I would not be anyone's puppet.", risk:null, scar:null, out:"The words help, but the foreign envoy hears them too." }
          ]},
        { id:"puppet_03", title:"Foreign Troops", text:"The foreign power offers troops to secure the transition. Their presence would protect you and expose you.", era:["any"],
          choices:[
            { t:"Accept visible foreign troops", prog:13, fx:{army:5,elite:2,popular:-7,treasury:2,stability:2,foreign:7,terror:3}, log:"I accepted protection everyone could see.", risk:null, scar:{text:"Allowed foreign troops to secure your rise.",cost:2}, out:"The streets calm down. Resentment grows." },
            { t:"Ask for advisors and equipment only", prog:9, fx:{army:3,elite:2,popular:-2,treasury:2,stability:1,foreign:5,terror:1}, log:"I wanted the help without the parade.", risk:null, scar:null, out:"The support is quieter, but still real." },
            { t:"Refuse foreign troops", prog:4, fx:{army:-1,elite:0,popular:4,treasury:0,stability:-1,foreign:-3,terror:0}, log:"I refused to let foreign boots define my rule.", risk:{p:0.08,end:"arrested",cause:"arrested after losing foreign backing"}, scar:null, out:"The public approves. Your patrons hesitate." }
          ]},
        { id:"puppet_04", title:"The First Debt", text:"Loans, weapons, and advisors arrive. So does the bill, written in future obedience.", era:["any"],
          choices:[
            { t:"Sign the agreements quickly", prog:11, fx:{army:3,elite:3,popular:-2,treasury:6,stability:1,foreign:6,terror:1}, log:"I signed before I read every line.", risk:null, scar:{text:"Signed dependence-making agreements with a foreign power.",cost:1}, out:"The state has cash. You have obligations." },
            { t:"Negotiate harder terms", prog:8, fx:{army:2,elite:2,popular:0,treasury:3,stability:1,foreign:3,terror:0}, log:"I tried to keep some room to breathe.", risk:null, scar:null, out:"The terms improve slightly. The dependence remains." },
            { t:"Divert some funds to local projects", prog:9, fx:{army:1,elite:1,popular:4,treasury:2,stability:2,foreign:2,terror:0}, log:"I used their money to buy local patience.", risk:{p:0.05,end:"arrested",cause:"removed by foreign sponsors for disobedience"}, scar:null, out:"People notice the projects. So do your sponsors." }
          ]},
        { id:"puppet_05", title:"A Managed Election", text:"The foreign power wants a clean image. They propose an election you are meant to win.", era:["mid","modern","any"],
          choices:[
            { t:"Accept a managed victory", prog:13, fx:{army:2,elite:4,popular:-5,treasury:1,stability:0,foreign:6,terror:3}, log:"I wore legitimacy like a borrowed suit.", risk:null, scar:{text:"Won office through a foreign-managed election.",cost:2}, out:"The result is announced with international praise." },
            { t:"Insist on a competitive election", prog:7, fx:{army:0,elite:1,popular:3,treasury:-1,stability:1,foreign:-2,terror:-1}, log:"I wanted to win without being handed the country.", risk:{p:0.07,end:"arrested",cause:"abandoned by foreign sponsors after an electoral loss"}, scar:null, out:"You gain respect, but risk losing everything." },
            { t:"Cancel the election for security reasons", prog:10, fx:{army:4,elite:2,popular:-7,treasury:0,stability:-2,foreign:4,terror:5}, log:"I called off the vote and called it security.", risk:null, scar:{text:"Canceled an election under foreign-backed emergency rule.",cost:2}, out:"Power is secured. Legitimacy is not." }
          ]},
        { id:"puppet_06", title:"The Occupation Contract", text:"A new agreement formalizes foreign bases, resource access, or military cooperation. Your signature will be remembered.", era:["any"],
          choices:[
            { t:"Sign and secure your position", prog:12, fx:{army:4,elite:4,popular:-6,treasury:5,stability:1,foreign:8,terror:2}, log:"I gave them what they wanted and kept the chair.", risk:null, scar:{text:"Signed away strategic concessions to a foreign power.",cost:2}, out:"The foreign power is satisfied. The public is not." },
            { t:"Renegotiate for better public terms", prog:9, fx:{army:2,elite:3,popular:-1,treasury:3,stability:1,foreign:4,terror:1}, log:"I tried to make dependence look like partnership.", risk:null, scar:null, out:"The deal is softer on paper." },
            { t:"Leak the terms to gain public sympathy", prog:5, fx:{army:0,elite:-2,popular:5,treasury:-1,stability:-2,foreign:-5,terror:0}, log:"I exposed the deal to save myself from it.", risk:{p:0.1,end:"killed",cause:"killed after breaking with foreign sponsors"}, scar:null, out:"The public rallies, but your protectors are furious." }
          ]},
        { id:"puppet_07", title:"Local Resistance", text:"A resistance movement grows, calling you a foreign instrument. Some of them are violent. Many are not.", era:["any"],
          choices:[
            { t:"Crack down with foreign intelligence support", prog:13, fx:{army:4,elite:2,popular:-8,treasury:-2,stability:-3,foreign:5,terror:8}, log:"I let foreign hands help me tighten the grip.", risk:{p:0.08,end:"assassinated",cause:"assassinated by resistance fighters"}, scar:{text:"Used foreign-backed repression against local resistance.",cost:3}, out:"The resistance suffers. Its cause grows." },
            { t:"Offer amnesty and limited reforms", prog:10, fx:{army:0,elite:1,popular:4,treasury:-2,stability:3,foreign:-1,terror:-2}, log:"I tried to pull the ground out from under the resistance.", risk:null, scar:null, out:"Some lay down arms. Your sponsors call it weakness." },
            { t:"Blame foreign influence and change course", prog:8, fx:{army:1,elite:0,popular:5,treasury:-1,stability:-1,foreign:-6,terror:0}, log:"I tried to cut the strings in public.", risk:{p:0.12,end:"overthrown",cause:"overthrown after losing foreign support"}, scar:null, out:"The crowd responds. The foreign power recalculates." }
          ]},
        { id:"puppet_08", title:"The Sponsor's War", text:"Your foreign sponsor asks you to support their war: bases, troops, or silence. Neutrality will be remembered as betrayal.", era:["mid","modern","any"],
          choices:[
            { t:"Provide full support", prog:12, fx:{army:5,elite:3,popular:-6,treasury:3,stability:-2,foreign:8,terror:3}, log:"I gave them what they asked for and called it alliance.", risk:{p:0.09,end:"assassinated",cause:"assassinated for serving foreign war aims"}, scar:{text:"Dragged the country into a foreign sponsor's war.",cost:2}, out:"The sponsor is pleased. The country pays." },
            { t:"Offer quiet logistical help only", prog:9, fx:{army:2,elite:2,popular:-2,treasury:2,stability:-1,foreign:4,terror:1}, log:"I helped just enough to keep the relationship alive.", risk:null, scar:{text:"Provided covert support for a foreign war.",cost:1}, out:"The support stays deniable, barely." },
            { t:"Refuse and declare neutrality", prog:6, fx:{army:-1,elite:-1,popular:5,treasury:-1,stability:-1,foreign:-7,terror:-1}, log:"I chose my country over my sponsor, too late.", risk:{p:0.13,end:"overthrown",cause:"overthrown after defying a foreign sponsor"}, scar:null, out:"The public approves. Your protection weakens." }
          ]},
        { id:"puppet_09", title:"Cutting the Strings", text:"You have enough local power to bargain. The foreign power reminds you how easily they can replace you.", era:["any"],
          choices:[
            { t:"Renegotiate from a position of strength", prog:13, fx:{army:2,elite:3,popular:2,treasury:1,stability:2,foreign:-1,terror:1}, log:"I pulled the strings gently, hoping they would not snap.", risk:null, scar:null, out:"You gain room to govern, but not freedom." },
            { t:"Expel foreign advisors", prog:11, fx:{army:1,elite:1,popular:7,treasury:-2,stability:-3,foreign:-8,terror:2}, log:"I sent them home and waited for the consequences.", risk:{p:0.16,end:"overthrown",cause:"overthrown after expelling foreign advisors"}, scar:{text:"Broke openly with foreign sponsors.",cost:1}, out:"The crowds celebrate. The palace prepares for impact." },
            { t:"Accept deeper dependence for protection", prog:10, fx:{army:4,elite:4,popular:-5,treasury:3,stability:2,foreign:8,terror:3}, log:"I chose survival over pride.", risk:null, scar:{text:"Deepened foreign dependence to stay in power.",cost:2}, out:"Your seat is safer. Your country is not." }
          ]},
        { id:"puppet_10", title:"The Throne of Debts", text:"You are in power. The flag behind you is local, but the shadow over it is not entirely yours.", era:["any"],
          choices:[
            { t:"Rule as a loyal partner and promise stability", prog:20, fx:{army:3,elite:4,popular:-3,treasury:3,stability:4,foreign:7,terror:2}, log:"I called dependence a partnership.", risk:null, scar:{text:"Consolidated power as a foreign-backed ruler.",cost:2}, out:"The government stabilizes under a foreign shadow." },
            { t:"Turn inward and build a national base", prog:20, fx:{army:2,elite:2,popular:4,treasury:-1,stability:1,foreign:-3,terror:1}, log:"I tried to become more than the person they installed.", risk:null, scar:null, out:"You begin the slow work of owning your rule." },
            { t:"Use foreign backing to crush dissent", prog:20, fx:{army:5,elite:3,popular:-8,treasury:2,stability:1,foreign:6,terror:9}, log:"I kept power by making resistance expensive.", risk:null, scar:{text:"Used foreign backing to crush domestic dissent.",cost:3}, out:"The regime holds. The debt is measured in lives." }
          ]}
      ]
    }
  };
  const DECREES = [
    { id:"dec_propaganda", name:"State Propaganda Office", desc:"Fund newspapers, radio, and posters that praise the regime and bury bad news.", fx:{army:1,elite:2,popular:2,treasury:-3,stability:2,foreign:-1,terror:1}, scar:null, minTerror:null },
    { id:"dec_secret_police", name:"Secret Police", desc:"Create a security service with broad powers to monitor, detain, and intimidate opponents.", fx:{army:2,elite:1,popular:-6,treasury:-4,stability:3,foreign:-4,terror:8}, scar:{text:"Created a secret police apparatus.",cost:2}, minTerror:null },
    { id:"dec_purge", name:"Purge Officials", desc:"Remove officers, officials, or party figures suspected of disloyalty.", fx:{army:-2,elite:-3,popular:-2,treasury:-1,stability:-2,foreign:-2,terror:7}, scar:{text:"Ordered purges of officials suspected of disloyalty.",cost:2}, minTerror:20 },
    { id:"dec_econ_plan", name:"Economic Plan", desc:"Launch a state-directed economic plan to control prices, production, and wages.", fx:{army:1,elite:1,popular:1,treasury:-5,stability:1,foreign:-1,terror:1}, scar:null, minTerror:null },
    { id:"dec_rationing", name:"Rationing System", desc:"Introduce ration cards and state distribution to manage scarcity.", fx:{army:1,elite:-1,popular:-2,treasury:-2,stability:2,foreign:0,terror:2}, scar:{text:"Imposed rationing that deepened daily hardship.",cost:1}, minTerror:null },
    { id:"dec_land_reform", name:"Land Reform", desc:"Redistribute land from large owners to peasants or state farms.", fx:{army:0,elite:-5,popular:6,treasury:-3,stability:-2,foreign:-1,terror:2}, scar:{text:"Carried out coercive land reform.",cost:1}, minTerror:null },
    { id:"dec_alliance", name:"Foreign Alliance", desc:"Seek a treaty with a foreign power for security, trade, or recognition.", fx:{army:3,elite:2,popular:0,treasury:2,stability:2,foreign:8,terror:0}, scar:null, minTerror:null },
    { id:"dec_war", name:"War Mobilization", desc:"Mobilize the nation for war and place the economy under military priority.", fx:{army:8,elite:2,popular:-5,treasury:-8,stability:-4,foreign:-6,terror:5}, scar:{text:"Mobilized the nation for war.",cost:2}, minTerror:null },
    { id:"dec_isolation", name:"Isolation Policy", desc:"Close borders, restrict trade, and reduce dependence on foreign powers.", fx:{army:1,elite:-1,popular:-1,treasury:-4,stability:1,foreign:-8,terror:2}, scar:null, minTerror:null },
    { id:"dec_amnesty", name:"Political Amnesty", desc:"Release selected prisoners and invite exiles to return under strict conditions.", fx:{army:-1,elite:-1,popular:5,treasury:-1,stability:2,foreign:3,terror:-4}, scar:null, minTerror:null },
    { id:"dec_censorship", name:"Press Censorship", desc:"Control newspapers, radio, and public speech through censorship laws.", fx:{army:1,elite:2,popular:-5,treasury:-1,stability:3,foreign:-3,terror:5}, scar:{text:"Imposed systematic press censorship.",cost:1}, minTerror:null },
    { id:"dec_electoral_reform", name:"Controlled Electoral Reform", desc:"Rewrite election rules to preserve a civilian facade while limiting real opposition.", fx:{army:1,elite:3,popular:-2,treasury:-1,stability:2,foreign:-2,terror:3}, scar:{text:"Manipulated electoral rules to retain power.",cost:1}, minTerror:null },
    { id:"dec_construction", name:"Public Works Program", desc:"Build roads, housing, and infrastructure to create jobs and visibility.", fx:{army:0,elite:2,popular:5,treasury:-6,stability:3,foreign:1,terror:-1}, scar:null, minTerror:null },
    { id:"dec_social_aid", name:"Social Aid Program", desc:"Expand food aid, clinics, and relief for the poor to ease unrest.", fx:{army:0,elite:-1,popular:7,treasury:-5,stability:3,foreign:1,terror:-2}, scar:null, minTerror:null },
    { id:"dec_nationalize", name:"Nationalization", desc:"Take strategic industries under state control, alienating owners and foreign investors.", fx:{army:1,elite:-6,popular:4,treasury:3,stability:-2,foreign:-5,terror:4}, scar:{text:"Nationalized key industries by force of law.",cost:1}, minTerror:null },
    { id:"dec_judges", name:"Pack the Courts", desc:"Replace independent judges with loyalists to secure favorable rulings.", fx:{army:1,elite:3,popular:-4,treasury:-1,stability:2,foreign:-3,terror:5}, scar:{text:"Subordinated the courts to the regime.",cost:2}, minTerror:null },
    { id:"dec_martial_law", name:"Martial Law", desc:"Suspend civil liberties and place security forces in direct control of daily life.", fx:{army:5,elite:1,popular:-8,treasury:-3,stability:4,foreign:-5,terror:9}, scar:{text:"Imposed martial law and suspended civil liberties.",cost:3}, minTerror:30 },
    { id:"dec_open_borders", name:"Open Diplomacy", desc:"Ease travel restrictions, invite observers, and signal a limited opening.", fx:{army:-1,elite:1,popular:3,treasury:-1,stability:1,foreign:6,terror:-3}, scar:null, minTerror:null }
  ];
  const EVENTS = [
    { id:"ev_coup_rumor", title:"Whispers in the Barracks", text:"Officers are meeting after midnight. Someone close to you may be testing loyalties for a coup.", era:["any"], war:null, when:{meter:"army", max:45},
      choices:[
        { t:"Rotate commanders and reward loyalty", fx:{army:5,elite:-1,popular:-1,treasury:-2,stability:2,foreign:0,terror:2}, log:"I reshuffled the command before it reshuffled me.", scar:null, end:null, out:"The plot loses momentum, but resentment spreads." },
        { t:"Arrest suspected ringleaders", fx:{army:-2,elite:-2,popular:-3,treasury:-1,stability:-1,foreign:-1,terror:6}, log:"I struck first and asked questions later.", scar:{text:"Arrested officers on suspicion of conspiracy.",cost:1}, end:{type:"overthrown",p:0.08,cause:"overthrown by officers after preemptive arrests"}, out:"The arrests scare some conspirators and radicalize others." },
        { t:"Confront the generals privately", fx:{army:2,elite:1,popular:0,treasury:0,stability:1,foreign:0,terror:0}, log:"I looked them in the eye and dared them to blink.", scar:null, end:null, out:"The room calms down, but nothing is truly settled." }
      ]},
    { id:"ev_coup_attempt", title:"Attempted Coup", text:"Armored units move toward the capital before dawn. Radios carry conflicting orders.", era:["any"], war:null, when:{meter:"army", max:35},
      choices:[
        { t:"Rally loyal units to defend the palace", fx:{army:4,elite:1,popular:-2,treasury:-3,stability:-5,foreign:-2,terror:4}, log:"I called every loyal commander I had.", scar:{text:"Survived a military coup attempt.",cost:1}, end:{type:"overthrown",p:0.18,cause:"overthrown in a military coup"}, out:"The fighting is brief but leaves scars on the capital." },
        { t:"Negotiate safe passage for the plotters", fx:{army:-3,elite:2,popular:1,treasury:-1,stability:2,foreign:1,terror:-1}, log:"I bought survival with compromise.", scar:{text:"Negotiated with coup plotters to remain in power.",cost:1}, end:null, out:"You stay in office, weaker and visibly negotiable." },
        { t:"Flee the capital temporarily", fx:{army:-5,elite:-3,popular:-2,treasury:-2,stability:-6,foreign:-2,terror:0}, log:"I left before the palace became a trap.", scar:null, end:{type:"exile",p:0.2,cause:"forced into exile during a coup attempt"}, out:"Your absence saves your life, not your authority." }
      ]},
    { id:"ev_general_rival", title:"The Popular General", text:"A general returns from the border with victories, medals, and a crowd. The applause lasts too long.", era:["any"], war:null, when:{meter:"army", max:50},
      choices:[
        { t:"Promote him and keep him close", fx:{army:3,elite:2,popular:1,treasury:-1,stability:1,foreign:0,terror:0}, log:"I gave him honor where I could watch it.", scar:null, end:null, out:"He accepts the promotion, but the crowd still chants his name." },
        { t:"Send him abroad as military attache", fx:{army:-1,elite:1,popular:0,treasury:-1,stability:2,foreign:2,terror:0}, log:"I put an ocean between him and my chair.", scar:null, end:null, out:"Distance reduces the threat, not the ambition." },
        { t:"Fabricate charges and remove him", fx:{army:-4,elite:-2,popular:-2,treasury:-1,stability:-2,foreign:-1,terror:6}, log:"I chose to destroy him before he could test me.", scar:{text:"Removed a popular general through fabricated charges.",cost:2}, end:{type:"assassinated",p:0.06,cause:"assassinated by loyalists of a purged general"}, out:"The general is gone. His friends remain." }
      ]},
    { id:"ev_border_war", title:"Border Incident", text:"Shots are fired at the border. A small incident can become a war if you want it to.", era:["any"], war:null, when:null,
      choices:[
        { t:"Seek de-escalation through back channels", fx:{army:-1,elite:1,popular:1,treasury:-1,stability:2,foreign:4,terror:0}, log:"I chose a quiet call over a loud flag.", scar:null, end:null, out:"The border cools, and hardliners call you weak." },
        { t:"Order a limited retaliatory strike", fx:{army:4,elite:2,popular:-1,treasury:-4,stability:-3,foreign:-5,terror:2}, log:"I answered force with force.", scar:{text:"Ordered a retaliatory strike over a border incident.",cost:1}, end:{type:"invaded",p:0.07,cause:"killed when a border conflict escalated into invasion"}, out:"The strike restores pride and risks escalation." },
        { t:"Use the incident to demand emergency powers", fx:{army:2,elite:2,popular:-3,treasury:-1,stability:0,foreign:-2,terror:4}, log:"I turned a border flare into a political weapon.", scar:{text:"Used a border incident to expand emergency powers.",cost:1}, end:null, out:"The crisis strengthens your hand at home." }
      ]},
    { id:"ev_protest_workers", title:"Workers in the Square", text:"Workers fill the central square demanding wages, bread, and dignity. The police wait for your signal.", era:["any"], war:null, when:{meter:"popular", max:40},
      choices:[
        { t:"Meet a delegation and concede wages", fx:{army:0,elite:-2,popular:6,treasury:-4,stability:3,foreign:1,terror:-2}, log:"I chose to hear them before I had to fear them.", scar:null, end:null, out:"The square empties slowly, with cautious relief." },
        { t:"Send in police to clear the square", fx:{army:1,elite:1,popular:-8,treasury:-1,stability:-3,foreign:-2,terror:6}, log:"I ordered the square cleared.", scar:{text:"Ordered police to break up a workers' protest.",cost:2}, end:{type:"revolution",p:0.07,cause:"overthrown after protest repression sparked revolt"}, out:"The square clears. The anger does not." },
        { t:"Promise reforms and delay action", fx:{army:0,elite:1,popular:2,treasury:-1,stability:0,foreign:0,terror:0}, log:"I promised tomorrow what I could not give today.", scar:null, end:null, out:"The crowd disperses, unconvinced." }
      ]},
    { id:"ev_student_protest", title:"Students March", text:"Students march from the university with banners and names of prisoners. Their youth makes the crackdown look worse.", era:["any"], war:null, when:{meter:"popular", max:45},
      choices:[
        { t:"Allow the march and monitor it", fx:{army:0,elite:-1,popular:3,treasury:0,stability:-1,foreign:1,terror:-1}, log:"I let them march and watched carefully.", scar:null, end:null, out:"The march ends peacefully, but the message spreads." },
        { t:"Close the university temporarily", fx:{army:1,elite:1,popular:-5,treasury:-2,stability:-1,foreign:-2,terror:3}, log:"I shut the doors to quiet the noise.", scar:{text:"Closed universities to suppress student dissent.",cost:1}, end:null, out:"The campus falls silent. The resentment moves elsewhere." },
        { t:"Arrest organizers", fx:{army:1,elite:0,popular:-7,treasury:-1,stability:-2,foreign:-3,terror:6}, log:"I took the organizers off the street.", scar:{text:"Arrested student protest organizers.",cost:2}, end:{type:"revolution",p:0.05,cause:"overthrown after student arrests ignited unrest"}, out:"The march ends, and parents start asking questions." }
      ]},
    { id:"ev_hunger", title:"Empty Shelves", text:"Food prices climb and shelves empty. People are no longer asking for ideology; they are asking for bread.", era:["any"], war:null, when:{meter:"treasury", max:35},
      choices:[
        { t:"Import emergency food at high cost", fx:{army:0,elite:1,popular:6,treasury:-7,stability:3,foreign:2,terror:-1}, log:"I paid for bread before I paid for pride.", scar:null, end:null, out:"The lines shorten. The treasury bleeds." },
        { t:"Seize grain from large landowners", fx:{army:1,elite:-6,popular:4,treasury:-1,stability:-2,foreign:-1,terror:4}, log:"I took food where it was stored.", scar:{text:"Seized private grain reserves during a hunger crisis.",cost:1}, end:null, out:"The hungry eat, and the owners remember." },
        { t:"Blame hoarders and tighten control", fx:{army:1,elite:0,popular:-2,treasury:0,stability:-1,foreign:-1,terror:5}, log:"I gave the hunger an enemy.", scar:{text:"Used scapegoats during a hunger crisis.",cost:1}, end:{type:"revolution",p:0.08,cause:"overthrown by hunger riots"}, out:"The narrative shifts, but stomachs remain empty." }
      ]},
    { id:"ev_corruption_scandal", title:"Corruption Scandal", text:"Documents leak showing your inner circle diverted state funds. The evidence is hard to deny.", era:["any"], war:null, when:{meter:"elite", max:45},
      choices:[
        { t:"Sacrifice a scapegoat and promise reform", fx:{army:0,elite:1,popular:2,treasury:-1,stability:1,foreign:1,terror:0}, log:"I gave the public a name to hate.", scar:{text:"Protected the inner circle by sacrificing a scapegoat.",cost:1}, end:null, out:"The scandal fades, but everyone learns the lesson." },
        { t:"Deny everything and punish the leakers", fx:{army:1,elite:0,popular:-5,treasury:0,stability:-2,foreign:-2,terror:5}, log:"I attacked the truth instead of the crime.", scar:{text:"Covered up a corruption scandal and punished leakers.",cost:2}, end:null, out:"The leak stops. The suspicion spreads." },
        { t:"Return funds and prosecute allies", fx:{army:0,elite:-4,popular:5,treasury:-2,stability:-1,foreign:2,terror:-1}, log:"I cut into my own circle to save the regime.", scar:null, end:null, out:"The public approves, and your allies feel exposed." }
      ]},
    { id:"ev_assassination_plot", title:"Assassination Plot", text:"Security services uncover a plot against your life. The trail may be real, or convenient.", era:["any"], war:null, when:{meter:"stability", max:35},
      choices:[
        { t:"Increase security and investigate quietly", fx:{army:1,elite:0,popular:0,treasury:-2,stability:2,foreign:0,terror:2}, log:"I hardened the palace without feeding panic.", scar:null, end:null, out:"The investigation finds fragments, not certainty." },
        { t:"Stage public trials", fx:{army:1,elite:-2,popular:-2,treasury:-1,stability:1,foreign:-2,terror:6}, log:"I turned fear into a spectacle.", scar:{text:"Staged public trials after an alleged assassination plot.",cost:2}, end:{type:"assassinated",p:0.05,cause:"assassinated despite heightened security"}, out:"The trials reassure supporters and terrify everyone else." },
        { t:"Dismiss it as rumor", fx:{army:-1,elite:0,popular:1,treasury:0,stability:-1,foreign:0,terror:-1}, log:"I refused to live inside a conspiracy.", scar:null, end:{type:"assassinated",p:0.12,cause:"assassinated after ignoring security warnings"}, out:"Life goes on, under a shadow." }
      ]},
    { id:"ev_earthquake", title:"Earthquake", text:"An earthquake shatters a provincial city. The disaster is natural; the response is political.", era:["any"], war:null, when:null,
      choices:[
        { t:"Mobilize army and relief funds", fx:{army:2,elite:1,popular:6,treasury:-6,stability:3,foreign:2,terror:-1}, log:"I sent help before I sent speeches.", scar:null, end:null, out:"Rescue efforts save lives and buy trust." },
        { t:"Prioritize loyal regions first", fx:{army:1,elite:2,popular:-5,treasury:-3,stability:-2,foreign:-1,terror:2}, log:"I helped the people I could count on.", scar:{text:"Politicized disaster relief after an earthquake.",cost:1}, end:null, out:"Your base is protected. The rest remembers." },
        { t:"Downplay the damage", fx:{army:0,elite:0,popular:-6,treasury:0,stability:-3,foreign:-2,terror:1}, log:"I tried to make the ruins invisible.", scar:null, end:null, out:"Survivors fill the silence with anger." }
      ]},
    { id:"ev_flood", title:"Floods", text:"Rivers break their banks and villages disappear under water. Refugees arrive in the capital.", era:["any"], war:null, when:null,
      choices:[
        { t:"Open emergency shelters and grain stores", fx:{army:1,elite:0,popular:5,treasury:-5,stability:2,foreign:1,terror:-1}, log:"I opened the doors before the water did more damage.", scar:null, end:null, out:"The shelters are crowded, but lives are saved." },
        { t:"Use the army to control movement", fx:{army:3,elite:1,popular:-3,treasury:-2,stability:1,foreign:-1,terror:3}, log:"I treated refugees as a security problem.", scar:{text:"Militarized the response to a natural disaster.",cost:1}, end:null, out:"Order holds, compassion does not." },
        { t:"Appeal for foreign aid", fx:{army:0,elite:1,popular:2,treasury:2,stability:1,foreign:4,terror:-1}, log:"I asked for help I could not provide alone.", scar:null, end:null, out:"Aid arrives with cameras and conditions." }
      ]},
    { id:"ev_drought", title:"Drought", text:"A long drought ruins harvests. Rural anger moves toward the cities.", era:["any"], war:null, when:{meter:"treasury", max:40},
      choices:[
        { t:"Subsidize water and food transport", fx:{army:0,elite:0,popular:5,treasury:-6,stability:2,foreign:0,terror:-1}, log:"I moved water and food before I moved blame.", scar:null, end:null, out:"The crisis eases, at heavy cost." },
        { t:"Force peasants to deliver quotas", fx:{army:1,elite:-2,popular:-7,treasury:2,stability:-4,foreign:-1,terror:6}, log:"I demanded harvests from dry land.", scar:{text:"Enforced brutal quotas during a drought.",cost:2}, end:{type:"revolution",p:0.06,cause:"overthrown by rural revolt during famine"}, out:"The quotas are met on paper. The countryside hardens." },
        { t:"Import grain and cut other spending", fx:{army:-1,elite:-1,popular:3,treasury:-4,stability:1,foreign:1,terror:0}, log:"I fed the country by starving other plans.", scar:null, end:null, out:"People eat, but the army grumbles." }
      ]},
    { id:"ev_elite_split", title:"Elite Split", text:"Your coalition of elites fractures over succession, money, and fear. Private dinners become conspiracies.", era:["any"], war:null, when:{meter:"elite", max:40},
      choices:[
        { t:"Buy loyalty with contracts and posts", fx:{army:0,elite:6,popular:-2,treasury:-5,stability:2,foreign:0,terror:1}, log:"I paid for unity.", scar:{text:"Bought elite loyalty with state patronage.",cost:1}, end:null, out:"The coalition holds, expensively." },
        { t:"Purge the disloyal faction", fx:{army:1,elite:-5,popular:-1,treasury:-1,stability:-2,foreign:-1,terror:6}, log:"I cut out the faction before it cut me out.", scar:{text:"Purged a faction of the ruling elite.",cost:2}, end:{type:"overthrown",p:0.07,cause:"overthrown by elite conspirators"}, out:"The palace is quieter and more dangerous." },
        { t:"Make concessions and share power", fx:{army:0,elite:3,popular:2,treasury:-1,stability:3,foreign:1,terror:-1}, log:"I gave up ground to keep the chair.", scar:null, end:null, out:"The split heals, but your authority shrinks." }
      ]},
    { id:"ev_foreign_aid", title:"Foreign Aid Offer", text:"A foreign power offers aid with few public conditions and many private ones.", era:["any"], war:null, when:{meter:"treasury", max:35},
      choices:[
        { t:"Accept the aid package", fx:{army:1,elite:2,popular:2,treasury:7,stability:2,foreign:4,terror:0}, log:"I took the help and the invisible strings.", scar:{text:"Accepted foreign aid with hidden conditions.",cost:1}, end:null, out:"The budget breathes. Independence narrows." },
        { t:"Reject it publicly", fx:{army:0,elite:-1,popular:3,treasury:-2,stability:-1,foreign:-4,terror:0}, log:"I said no with a crowd watching.", scar:null, end:null, out:"Pride rises. Resources do not." },
        { t:"Accept only humanitarian aid", fx:{army:0,elite:1,popular:3,treasury:3,stability:1,foreign:2,terror:-1}, log:"I took what I could defend in public.", scar:null, end:null, out:"The compromise keeps some dignity intact." }
      ]},
    { id:"ev_spy_scandal", title:"Spy Scandal", text:"A foreign spy network is uncovered inside your ministry. Or at least, someone says it is.", era:["any"], war:null, when:{meter:"foreign", max:45},
      choices:[
        { t:"Expel diplomats and harden security", fx:{army:2,elite:1,popular:2,treasury:-2,stability:1,foreign:-4,terror:3}, log:"I made a show of sovereignty.", scar:null, end:null, out:"The public approves, foreign capitals fume." },
        { t:"Handle it quietly", fx:{army:1,elite:1,popular:-1,treasury:-1,stability:1,foreign:2,terror:1}, log:"I kept the scandal out of the newspapers.", scar:null, end:null, out:"The problem shrinks, but so does accountability." },
        { t:"Use it to justify a wider purge", fx:{army:1,elite:-3,popular:-2,treasury:-1,stability:-1,foreign:-3,terror:7}, log:"I turned a spy case into a weapon.", scar:{text:"Used a spy scandal to justify a wider purge.",cost:2}, end:null, out:"Fear spreads faster than evidence." }
      ]},
    { id:"ev_refugees", title:"Refugee Crisis", text:"War and hunger beyond your borders push refugees toward your cities. The public is divided between fear and compassion.", era:["any"], war:null, when:null,
      choices:[
        { t:"Open camps and request aid", fx:{army:-1,elite:0,popular:2,treasury:-4,stability:1,foreign:3,terror:-1}, log:"I chose the harder mercy.", scar:null, end:null, out:"The camps strain resources but save lives." },
        { t:"Close the border", fx:{army:2,elite:1,popular:-1,treasury:-1,stability:1,foreign:-4,terror:3}, log:"I shut the gate and called it order.", scar:{text:"Closed the border to refugees.",cost:1}, end:null, out:"The border holds. The reputation suffers." },
        { t:"Allow entry but restrict movement", fx:{army:1,elite:1,popular:-2,treasury:-2,stability:0,foreign:-1,terror:3}, log:"I offered shelter with a fence around it.", scar:{text:"Restricted refugees' movement and rights.",cost:1}, end:null, out:"The crisis is contained, not solved." }
      ]},
    { id:"ev_currency_crash", title:"Currency Crash", text:"The currency loses value in days. Savings vanish, and every shop becomes a political argument.", era:["any"], war:null, when:{meter:"treasury", max:30},
      choices:[
        { t:"Freeze prices and control exchange", fx:{army:0,elite:-2,popular:2,treasury:-2,stability:1,foreign:-2,terror:3}, log:"I put a lid on the panic.", scar:{text:"Imposed harsh controls after a currency crash.",cost:1}, end:null, out:"The panic slows, but markets distort." },
        { t:"Seek emergency foreign loans", fx:{army:0,elite:3,popular:-1,treasury:5,stability:1,foreign:3,terror:0}, log:"I borrowed breath at high interest.", scar:{text:"Took emergency loans that deepened dependence.",cost:1}, end:null, out:"The currency steadies, the debt grows." },
        { t:"Do nothing and blame global forces", fx:{army:0,elite:-1,popular:-5,treasury:-1,stability:-4,foreign:-1,terror:1}, log:"I explained the collapse while people lived inside it.", scar:null, end:{type:"revolution",p:0.05,cause:"overthrown amid economic collapse"}, out:"Confidence drains away." }
      ]},
    { id:"ev_general_strike", title:"General Strike", text:"Transport stops, shops close, and the city falls silent. A general strike can break a government or harden it.", era:["any"], war:null, when:{meter:"stability", max:35},
      choices:[
        { t:"Negotiate with strike leaders", fx:{army:0,elite:-2,popular:5,treasury:-3,stability:3,foreign:1,terror:-2}, log:"I treated the strike as a warning, not a war.", scar:null, end:null, out:"The country restarts, slowly and grudgingly." },
        { t:"Declare the strike illegal and arrest organizers", fx:{army:2,elite:1,popular:-8,treasury:-1,stability:-2,foreign:-3,terror:7}, log:"I tried to force the country back to work.", scar:{text:"Criminalized a general strike and arrested organizers.",cost:2}, end:{type:"revolution",p:0.1,cause:"overthrown during a general strike"}, out:"Some return to work. Many radicalize." },
        { t:"Wait it out and conserve force", fx:{army:0,elite:1,popular:-2,treasury:-2,stability:-2,foreign:0,terror:0}, log:"I gambled that exhaustion would do my work for me.", scar:null, end:null, out:"The strike fades, leaving deep resentment." }
      ]},
    { id:"ev_prison_riot", title:"Prison Riot", text:"A prison riot exposes overcrowding and abuse. The public wants answers you do not want to give.", era:["any"], war:null, when:{meter:"terror", min:25},
      choices:[
        { t:"Allow inspectors and reduce overcrowding", fx:{army:-1,elite:-1,popular:4,treasury:-3,stability:2,foreign:2,terror:-3}, log:"I opened the doors just enough to let truth in.", scar:null, end:null, out:"Conditions improve slightly. Reports are damning." },
        { t:"Crush the riot by force", fx:{army:2,elite:1,popular:-6,treasury:-1,stability:-1,foreign:-3,terror:6}, log:"I restored control at any cost.", scar:{text:"Ordered a violent suppression of a prison riot.",cost:2}, end:null, out:"The prison is quiet again. The stories leak out." },
        { t:"Blame outside agitators", fx:{army:1,elite:1,popular:-2,treasury:0,stability:0,foreign:-1,terror:2}, log:"I blamed the riot on invisible hands.", scar:null, end:null, out:"The explanation convinces no one who has a relative inside." }
      ]},
    { id:"ev_military_parade", title:"The Parade", text:"A military parade is planned to display strength. It can also expose how fragile loyalty really is.", era:["any"], war:null, when:{meter:"army", max:55},
      choices:[
        { t:"Go ahead and reward loyal units", fx:{army:5,elite:1,popular:1,treasury:-3,stability:2,foreign:-1,terror:1}, log:"I put loyalty on display and paid for it.", scar:null, end:null, out:"The parade projects strength." },
        { t:"Cancel it for security reasons", fx:{army:-2,elite:0,popular:-1,treasury:0,stability:-1,foreign:0,terror:0}, log:"I read the risk and swallowed the embarrassment.", scar:null, end:null, out:"The cancellation feeds rumors of weakness." },
        { t:"Use the parade to arrest disloyal officers", fx:{army:-1,elite:-1,popular:-2,treasury:-1,stability:-2,foreign:-1,terror:6}, log:"I turned ceremony into a trap.", scar:{text:"Used a military parade to arrest suspected officers.",cost:2}, end:{type:"assassinated",p:0.07,cause:"assassinated during a purge at a military parade"}, out:"Some officers vanish from the stands. Others watch carefully." }
      ]},
    { id:"ev_foreign_insult", title:"Foreign Insult", text:"A foreign leader publicly insults your regime. Your supporters want a response; your diplomats want calm.", era:["any"], war:null, when:null,
      choices:[
        { t:"Respond with measured diplomacy", fx:{army:0,elite:1,popular:-1,treasury:0,stability:1,foreign:3,terror:0}, log:"I refused to make policy out of pride.", scar:null, end:null, out:"The crisis passes without dignity, but without damage." },
        { t:"Answer with a fiery speech", fx:{army:1,elite:0,popular:4,treasury:0,stability:-1,foreign:-4,terror:1}, log:"I gave the crowd the anger it wanted.", scar:null, end:null, out:"Supporters cheer. Diplomats scramble." },
        { t:"Expel the ambassador", fx:{army:1,elite:0,popular:2,treasury:-1,stability:-1,foreign:-5,terror:2}, log:"I made the insult expensive.", scar:null, end:null, out:"The gesture feels strong and costs real leverage." }
      ]},
    { id:"ev_subsidy_cut", title:"Subsidy Cuts", text:"The treasury is bleeding. Your advisors recommend cutting fuel or bread subsidies.", era:["any"], war:null, when:{meter:"treasury", max:35},
      choices:[
        { t:"Cut subsidies gradually with compensation", fx:{army:0,elite:2,popular:-2,treasury:4,stability:1,foreign:1,terror:0}, log:"I tried to make the medicine small enough to swallow.", scar:null, end:null, out:"The budget improves, slowly." },
        { t:"Cut subsidies immediately", fx:{army:0,elite:3,popular:-8,treasury:6,stability:-4,foreign:1,terror:2}, log:"I chose the treasury over the street.", scar:{text:"Cut essential subsidies abruptly, triggering hardship.",cost:1}, end:{type:"revolution",p:0.08,cause:"overthrown by riots after subsidy cuts"}, out:"The numbers improve. The streets explode." },
        { t:"Print money instead", fx:{army:0,elite:-1,popular:2,treasury:2,stability:-2,foreign:-2,terror:0}, log:"I hid the crisis in the currency.", scar:null, end:null, out:"Relief comes now, inflation later." }
      ]},
    { id:"ev_paramilitary", title:"Paramilitary Violence", text:"A paramilitary group loyal to the regime is terrorizing opponents. They are useful, and they are becoming uncontrollable.", era:["any"], war:null, when:{meter:"terror", min:30},
      choices:[
        { t:"Rein them in and prosecute abuses", fx:{army:1,elite:-1,popular:3,treasury:-1,stability:1,foreign:2,terror:-4}, log:"I tried to put the leash back on.", scar:null, end:null, out:"Violence drops, and hardliners accuse you of betrayal." },
        { t:"Secretly encourage them", fx:{army:1,elite:1,popular:-7,treasury:-1,stability:-2,foreign:-3,terror:7}, log:"I let fear do work I did not want to sign.", scar:{text:"Tolerated paramilitary violence by loyalist groups.",cost:2}, end:{type:"trial",p:0.04,cause:"placed on trial for sponsoring paramilitary violence"}, out:"Opponents retreat. The blood is on your hands anyway." },
        { t:"Absorb them into formal security forces", fx:{army:3,elite:1,popular:-4,treasury:-2,stability:1,foreign:-2,terror:5}, log:"I gave violence a uniform.", scar:{text:"Absorbed paramilitaries into state security forces.",cost:2}, end:null, out:"The chain of command becomes clearer, not cleaner." }
      ]},
    { id:"ev_university_purge", title:"University Purge", text:"Professors and students are accused of disloyalty. Your advisors want to clean the universities.", era:["any"], war:null, when:{meter:"terror", min:35},
      choices:[
        { t:"Protect academic autonomy", fx:{army:-1,elite:-1,popular:4,treasury:0,stability:1,foreign:2,terror:-2}, log:"I refused to turn classrooms into courts.", scar:null, end:null, out:"The universities breathe, and critics remain." },
        { t:"Dismiss and blacklist dissidents", fx:{army:1,elite:1,popular:-6,treasury:-1,stability:1,foreign:-3,terror:6}, log:"I cleaned the campus by emptying it.", scar:{text:"Purged universities of dissident voices.",cost:2}, end:null, out:"The lectures become safer for the regime and poorer for the country." },
        { t:"Install loyal administrators", fx:{army:1,elite:2,popular:-3,treasury:-1,stability:1,foreign:-2,terror:4}, log:"I put loyalty above scholarship.", scar:{text:"Installed loyalists to control universities.",cost:1}, end:null, out:"The institutions obey, and learning narrows." }
      ]},
    { id:"ev_minor_war", title:"A Small War", text:"A neighboring conflict offers a chance to show strength, distract the public, or gain territory. It also offers graves.", era:["any"], war:null, when:{meter:"stability", max:45},
      choices:[
        { t:"Stay out of it", fx:{army:-1,elite:0,popular:2,treasury:1,stability:2,foreign:2,terror:-1}, log:"I refused to buy popularity with blood.", scar:null, end:null, out:"The country stays out, and hardliners sneer." },
        { t:"Intervene with limited force", fx:{army:4,elite:2,popular:-2,treasury:-5,stability:-2,foreign:-3,terror:2}, log:"I sent soldiers to a war I promised would be small.", scar:{text:"Intervened in a neighboring conflict.",cost:1}, end:{type:"invaded",p:0.05,cause:"killed when a limited war escalated"}, out:"The intervention boosts pride and drains resources." },
        { t:"Fund proxies instead", fx:{army:2,elite:1,popular:-1,treasury:-3,stability:-1,foreign:-4,terror:3}, log:"I kept my hands clean by using others'.", scar:{text:"Funded armed proxies in a neighboring conflict.",cost:2}, end:null, out:"Influence grows in the shadows." }
      ]},
    { id:"ev_peace_deal", title:"Peace Offer", text:"An enemy offers negotiations after months of tension. Peace may look like weakness to your hardliners.", era:["any"], war:null, when:{meter:"foreign", max:40},
      choices:[
        { t:"Take the deal and claim victory", fx:{army:-1,elite:2,popular:4,treasury:3,stability:3,foreign:5,terror:-1}, log:"I chose peace and dressed it as strength.", scar:null, end:null, out:"The guns quiet down. The hardliners grumble." },
        { t:"Reject the deal", fx:{army:3,elite:1,popular:-2,treasury:-3,stability:-2,foreign:-5,terror:2}, log:"I refused to shake the hand I had demonized.", scar:null, end:null, out:"The conflict hardens." },
        { t:"Negotiate secretly", fx:{army:0,elite:2,popular:1,treasury:1,stability:1,foreign:3,terror:0}, log:"I spoke peace where no one could accuse me of it.", scar:null, end:null, out:"A path opens, carefully." }
      ]},
    { id:"ev_arms_deal", title:"Arms Deal", text:"A foreign supplier offers weapons at a discount. The price includes political alignment.", era:["any"], war:null, when:null,
      choices:[
        { t:"Buy the weapons", fx:{army:7,elite:1,popular:-1,treasury:-6,stability:1,foreign:2,terror:1}, log:"I bought security in steel.", scar:null, end:null, out:"The army is pleased. The budget is not." },
        { t:"Refuse and invest at home", fx:{army:-1,elite:0,popular:3,treasury:-2,stability:2,foreign:-1,terror:-1}, log:"I chose roads over rifles this time.", scar:null, end:null, out:"The public benefits, the generals frown." },
        { t:"Take the deal and hide the terms", fx:{army:6,elite:2,popular:-2,treasury:-4,stability:0,foreign:1,terror:2}, log:"I buried the cost in classified lines.", scar:{text:"Concealed the terms of a foreign arms deal.",cost:1}, end:null, out:"The arsenal grows. So does suspicion." }
      ]},
    { id:"ev_coup_ideologue", title:"The Ideologue", text:"A charismatic ideologue inside your movement denounces your compromises. The faithful listen.", era:["any"], war:null, when:{meter:"elite", max:45},
      choices:[
        { t:"Debate him publicly", fx:{army:0,elite:0,popular:2,treasury:0,stability:-1,foreign:0,terror:0}, log:"I let the argument play out in the open.", scar:null, end:null, out:"You win some minds and expose the split." },
        { t:"Expel him from the movement", fx:{army:0,elite:2,popular:-2,treasury:0,stability:1,foreign:0,terror:2}, log:"I cut the branch before it grew.", scar:{text:"Expelled a charismatic rival from the movement.",cost:1}, end:null, out:"The movement is quieter, and smaller." },
        { t:"Arrest him for subversion", fx:{army:1,elite:1,popular:-5,treasury:-1,stability:-1,foreign:-2,terror:6}, log:"I made an example of conviction.", scar:{text:"Arrested an ideological rival for subversion.",cost:2}, end:{type:"assassinated",p:0.05,cause:"assassinated by radical supporters of a jailed ideologue"}, out:"The man disappears. His words spread." }
      ]},
    { id:"ev_foreign_election", title:"Foreign-Backed Opposition", text:"An opposition figure returns from abroad with foreign funding and media attention.", era:["mid","modern"], war:null, when:{meter:"foreign", max:40},
      choices:[
        { t:"Allow them to campaign under surveillance", fx:{army:0,elite:-1,popular:1,treasury:-1,stability:-1,foreign:2,terror:2}, log:"I let them speak and watched every step.", scar:null, end:null, out:"The campaign energizes the opposition." },
        { t:"Ban foreign funding and restrict them", fx:{army:1,elite:2,popular:-3,treasury:0,stability:1,foreign:-3,terror:4}, log:"I drew a line around the ballot box.", scar:{text:"Restricted opposition under the pretext of foreign interference.",cost:1}, end:null, out:"The opposition weakens, legitimacy too." },
        { t:"Expose their ties and discredit them", fx:{army:0,elite:1,popular:2,treasury:-1,stability:0,foreign:-1,terror:1}, log:"I fought their story with my own.", scar:null, end:null, out:"Some supporters drift away from them." }
      ]},
    { id:"ev_health_crisis", title:"Health Crisis", text:"A disease outbreak spreads through crowded districts. Hospitals fill, and rumors fill faster.", era:["any"], war:null, when:null,
      choices:[
        { t:"Fund emergency care and public information", fx:{army:0,elite:0,popular:5,treasury:-5,stability:3,foreign:1,terror:-1}, log:"I chose doctors over denials.", scar:null, end:null, out:"The response is imperfect, but visible." },
        { t:"Impose quarantines with force", fx:{army:2,elite:1,popular:-4,treasury:-2,stability:2,foreign:-1,terror:5}, log:"I contained the disease by containing people.", scar:{text:"Imposed coercive quarantines during a health crisis.",cost:1}, end:null, out:"The outbreak slows. Resentment grows." },
        { t:"Hide the numbers to avoid panic", fx:{army:0,elite:1,popular:-5,treasury:0,stability:-3,foreign:-2,terror:2}, log:"I treated the truth as a contagion.", scar:{text:"Concealed the scale of a public health crisis.",cost:1}, end:null, out:"The quiet breaks when the graves appear." }
      ]},
    { id:"ev_port_strike", title:"Port Strike", text:"Dockworkers shut down the main port. Food, fuel, and exports pile up behind a picket line.", era:["any"], war:null, when:{meter:"treasury", max:45},
      choices:[
        { t:"Negotiate a settlement", fx:{army:0,elite:-1,popular:4,treasury:-3,stability:3,foreign:1,terror:-1}, log:"I paid to reopen the country.", scar:null, end:null, out:"The port moves again." },
        { t:"Send troops to run the port", fx:{army:3,elite:1,popular:-6,treasury:-2,stability:-2,foreign:-2,terror:6}, log:"I put rifles where cranes should be.", scar:{text:"Militarized a port strike.",cost:2}, end:null, out:"Goods move, but the cost is bitter." },
        { t:"Divert trade through smaller routes", fx:{army:0,elite:1,popular:-1,treasury:-2,stability:0,foreign:0,terror:1}, log:"I worked around the strike instead of through it.", scar:null, end:null, out:"The pressure eases, slowly." }
      ]},
    { id:"ev_inflation", title:"Inflation Spiral", text:"Prices jump every week. Your speeches buy less than they did yesterday.", era:["any"], war:null, when:{meter:"treasury", max:40},
      choices:[
        { t:"Impose price controls", fx:{army:0,elite:-3,popular:3,treasury:-2,stability:1,foreign:-1,terror:3}, log:"I ordered prices to stop climbing.", scar:{text:"Imposed harsh price controls during inflation.",cost:1}, end:null, out:"Shops comply, then empty." },
        { t:"Cut spending and raise taxes", fx:{army:-1,elite:-1,popular:-4,treasury:5,stability:-1,foreign:2,terror:0}, log:"I asked a tired country to pay more.", scar:null, end:null, out:"The books improve. The mood darkens." },
        { t:"Protect the army and let civilians absorb it", fx:{army:4,elite:1,popular:-6,treasury:-1,stability:-2,foreign:-1,terror:2}, log:"I fed the guns first.", scar:{text:"Protected the military while civilians bore inflation.",cost:1}, end:null, out:"The army stays loyal. The markets do not." }
      ]},

    { id:"ev_teacher_strike", title:"Teachers Strike", text:"Teachers refuse to return to classrooms until salaries and freedoms are restored. Parents join them.", era:["any"], war:null, when:{meter:"popular", max:45},
      choices:[
        { t:"Raise salaries and reopen dialogue", fx:{army:0,elite:-1,popular:5,treasury:-4,stability:2,foreign:1,terror:-1}, log:"I paid for classrooms to open again.", scar:null, end:null, out:"Schools reopen with cautious trust." },
        { t:"Replace them with loyal staff", fx:{army:1,elite:1,popular:-5,treasury:-2,stability:-1,foreign:-2,terror:4}, log:"I traded education for obedience.", scar:{text:"Replaced striking teachers with loyal staff.",cost:1}, end:null, out:"The classrooms fill, but learning suffers." },
        { t:"Threaten dismissals", fx:{army:1,elite:1,popular:-6,treasury:-1,stability:-2,foreign:-1,terror:5}, log:"I answered chalk with threats.", scar:{text:"Threatened teachers to break a strike.",cost:1}, end:null, out:"Some return. Resentment stays." }
      ]},
    { id:"ev_journalist_disappears", title:"A Journalist Vanishes", text:"A well-known journalist disappears after publishing an investigation. The question hangs in every room.", era:["any"], war:null, when:{meter:"terror", min:30},
      choices:[
        { t:"Order a credible investigation", fx:{army:-1,elite:-1,popular:3,treasury:-1,stability:0,foreign:2,terror:-2}, log:"I promised answers, knowing they could implicate me.", scar:null, end:null, out:"The investigation buys time, not trust." },
        { t:"Deny involvement and attack rumors", fx:{army:1,elite:1,popular:-5,treasury:0,stability:-1,foreign:-3,terror:4}, log:"I called the disappearance a story.", scar:{text:"Denied responsibility for a disappeared journalist.",cost:2}, end:null, out:"The denial spreads further than the facts." },
        { t:"Produce the journalist in custody", fx:{army:1,elite:0,popular:-3,treasury:-1,stability:0,foreign:-2,terror:4}, log:"I turned a disappearance into a detention.", scar:{text:"Detained a journalist after critical reporting.",cost:2}, end:null, out:"The worst fear is confirmed." }
      ]},
    { id:"ev_mining_accident", title:"Mining Disaster", text:"A mine collapses and dozens are trapped. Safety warnings had been ignored for years.", era:["any"], war:null, when:null,
      choices:[
        { t:"Fund rescue and compensation", fx:{army:0,elite:-1,popular:5,treasury:-5,stability:2,foreign:1,terror:-1}, log:"I sent everything I could to the mine.", scar:null, end:null, out:"Rescuers save some. The country watches." },
        { t:"Blame local managers only", fx:{army:0,elite:2,popular:-3,treasury:-1,stability:-1,foreign:-1,terror:2}, log:"I found small men to carry a big failure.", scar:{text:"Deflected blame for a deadly mining disaster.",cost:1}, end:null, out:"The mine reopens under the same shadow." },
        { t:"Nationalize the mine in response", fx:{army:0,elite:-4,popular:3,treasury:-2,stability:-1,foreign:-2,terror:2}, log:"I took the mine from the men who let it rot.", scar:{text:"Used a disaster to justify nationalization.",cost:1}, end:null, out:"The public cheers, investors flee." }
      ]},
    { id:"ev_food_riot", title:"Food Riot", text:"A market riot turns violent after bread prices double overnight.", era:["any"], war:null, when:{meter:"popular", max:30},
      choices:[
        { t:"Distribute emergency rations", fx:{army:0,elite:-1,popular:5,treasury:-5,stability:2,foreign:0,terror:-1}, log:"I put food in hands before speeches in mouths.", scar:null, end:null, out:"The riot cools." },
        { t:"Use live ammunition warnings and force", fx:{army:2,elite:1,popular:-9,treasury:-1,stability:-4,foreign:-3,terror:8}, log:"I answered hunger with gunfire.", scar:{text:"Used lethal force against food rioters.",cost:3}, end:{type:"revolution",p:0.12,cause:"overthrown after food riots were crushed"}, out:"The street clears. The country recoils." },
        { t:"Arrest market organizers", fx:{army:1,elite:1,popular:-5,treasury:-1,stability:-1,foreign:-1,terror:5}, log:"I punished the nearest faces.", scar:{text:"Arrested organizers after food riots.",cost:1}, end:null, out:"The market reopens under fear." }
      ]},
    { id:"ev_prestige_project", title:"Prestige Project", text:"Advisors propose an expensive prestige project: a dam, monument, or showcase city. It will inspire some and starve others.", era:["mid","modern"], war:null, when:null,
      choices:[
        { t:"Fund the project", fx:{army:1,elite:3,popular:2,treasury:-7,stability:1,foreign:2,terror:0}, log:"I wanted the future to carry my name.", scar:null, end:null, out:"The project lifts national pride and drains the budget." },
        { t:"Cancel it and fund basic needs", fx:{army:0,elite:-2,popular:5,treasury:1,stability:2,foreign:-1,terror:-1}, log:"I chose bread over glory.", scar:null, end:null, out:"People feel the difference, quietly." },
        { t:"Build a cheaper symbolic version", fx:{army:0,elite:1,popular:2,treasury:-3,stability:1,foreign:1,terror:0}, log:"I bought the image of ambition.", scar:null, end:null, out:"The ceremony looks impressive enough." }
      ]},
    { id:"ev_exile_return", title:"The Exile Returns", text:"A former rival returns from exile, greeted by a crowd that remembers another era.", era:["any"], war:null, when:{meter:"popular", max:50},
      choices:[
        { t:"Allow the return and monitor closely", fx:{army:0,elite:-1,popular:2,treasury:-1,stability:-1,foreign:2,terror:1}, log:"I let him come home and watched every hand he shook.", scar:null, end:null, out:"The return passes peacefully, but the crowd has a new hero." },
        { t:"Arrest him at the border", fx:{army:1,elite:1,popular:-6,treasury:-1,stability:-2,foreign:-3,terror:6}, log:"I stopped the story before it started.", scar:{text:"Arrested a returning political exile.",cost:2}, end:{type:"revolution",p:0.05,cause:"overthrown after arresting a popular exile"}, out:"The arrest makes him larger than life." },
        { t:"Offer him a powerless post", fx:{army:0,elite:2,popular:1,treasury:-1,stability:1,foreign:1,terror:0}, log:"I brought him inside where I could dull his edge.", scar:null, end:null, out:"The rival accepts, cautiously." }
      ]},
    { id:"ev_foreign_loan", title:"Loan Conditions", text:"International lenders offer relief, but demand austerity, oversight, and political concessions.", era:["mid","modern"], war:null, when:{meter:"treasury", max:30},
      choices:[
        { t:"Accept the conditions", fx:{army:-1,elite:3,popular:-4,treasury:7,stability:1,foreign:4,terror:0}, log:"I sold pieces of sovereignty for breathing room.", scar:{text:"Accepted foreign loans with harsh political conditions.",cost:1}, end:null, out:"The treasury stabilizes. The public pays." },
        { t:"Reject the deal", fx:{army:0,elite:-2,popular:3,treasury:-3,stability:-2,foreign:-3,terror:1}, log:"I refused the leash.", scar:null, end:null, out:"Pride holds. The budget cracks." },
        { t:"Negotiate partial terms", fx:{army:0,elite:1,popular:-1,treasury:4,stability:0,foreign:2,terror:0}, log:"I took half the help and half the blame.", scar:null, end:null, out:"The compromise buys time." }
      ]},
    { id:"ev_arms_cache", title:"Arms Cache Found", text:"Police discover an arms cache in a warehouse. Someone is preparing for more than protests.", era:["any"], war:null, when:{meter:"stability", max:40},
      choices:[
        { t:"Investigate quietly and map the network", fx:{army:1,elite:0,popular:0,treasury:-2,stability:2,foreign:0,terror:2}, log:"I followed the weapons before I followed the headlines.", scar:null, end:null, out:"The network becomes clearer." },
        { t:"Launch sweeping raids", fx:{army:2,elite:-1,popular:-5,treasury:-2,stability:1,foreign:-2,terror:6}, log:"I tore through neighborhoods looking for the next gun.", scar:{text:"Ordered sweeping raids after an arms cache was found.",cost:2}, end:null, out:"Weapons are seized. Innocents are swept up." },
        { t:"Publicize it to justify emergency powers", fx:{army:2,elite:2,popular:-2,treasury:-1,stability:1,foreign:-1,terror:4}, log:"I turned the cache into a mandate.", scar:{text:"Used a security scare to justify emergency powers.",cost:1}, end:null, out:"The public accepts tighter control, uneasily." }
      ]},

    { id:"ev_war_align_allies", title:"Choose a Side", text:"War spreads across the world. Foreign diplomats demand to know where your country stands.", era:["mid"], war:[1939,1945], when:null,
      choices:[
        { t:"Align with the Allies", fx:{army:3,elite:2,popular:1,treasury:-3,stability:-1,foreign:6,terror:1}, log:"I chose the side I believed would win, and hoped it was right.", scar:null, end:null, out:"Allied envoys welcome you. The enemy takes note." },
        { t:"Align with the Axis powers", fx:{army:4,elite:2,popular:-2,treasury:-2,stability:-2,foreign:4,terror:3}, log:"I chose power over principle.", scar:{text:"Aligned the country with an aggressive war bloc.",cost:2}, end:{type:"invaded",p:0.08,cause:"overthrown after backing the losing side in war"}, out:"The alliance brings weapons and moral weight." },
        { t:"Declare neutrality", fx:{army:-1,elite:1,popular:3,treasury:-1,stability:2,foreign:1,terror:0}, log:"I tried to keep the war at arm's length.", scar:null, end:null, out:"Neutrality buys time, not safety." }
      ]},
    { id:"ev_war_pressure_axis", title:"Pressure from a Warring Power", text:"A powerful belligerent demands transit rights, resources, and public support. Refusal may be treated as hostility.", era:["mid"], war:[1939,1945], when:{meter:"foreign", max:45},
      choices:[
        { t:"Grant limited concessions", fx:{army:1,elite:1,popular:-3,treasury:2,stability:-1,foreign:3,terror:1}, log:"I gave them just enough to keep them away.", scar:{text:"Made concessions to a warring power.",cost:1}, end:null, out:"The pressure eases, for now." },
        { t:"Refuse and fortify borders", fx:{army:3,elite:1,popular:2,treasury:-4,stability:-1,foreign:-4,terror:1}, log:"I said no and prepared for the cost.", scar:null, end:{type:"invaded",p:0.12,cause:"killed during an invasion after refusing foreign demands"}, out:"The border hardens. So does the threat." },
        { t:"Secretly aid their enemy", fx:{army:1,elite:0,popular:0,treasury:-2,stability:-2,foreign:-2,terror:2}, log:"I chose a side in the dark.", scar:{text:"Covertly aided one side in a global war.",cost:1}, end:{type:"invaded",p:0.1,cause:"invaded after covert wartime support was exposed"}, out:"The aid flows quietly. Secrets rarely stay buried." }
      ]},
    { id:"ev_war_occupation", title:"Occupation", text:"Foreign troops occupy parts of your territory. Your government still exists, but its sovereignty is thin.", era:["mid"], war:[1939,1945], when:{meter:"stability", max:40},
      choices:[
        { t:"Cooperate to limit civilian harm", fx:{army:-2,elite:2,popular:-6,treasury:1,stability:1,foreign:2,terror:3}, log:"I cooperated and hated the taste of it.", scar:{text:"Cooperated with occupying forces.",cost:2}, end:null, out:"Some lives are spared. Your name is stained." },
        { t:"Support resistance networks", fx:{army:2,elite:-1,popular:5,treasury:-3,stability:-4,foreign:-3,terror:4}, log:"I chose resistance knowing what it would cost civilians.", scar:{text:"Supported resistance under occupation.",cost:1}, end:{type:"assassinated",p:0.09,cause:"assassinated during resistance to occupation"}, out:"The resistance grows, and reprisals follow." },
        { t:"Flee to form a government in exile", fx:{army:-3,elite:-2,popular:-1,treasury:-2,stability:-5,foreign:1,terror:0}, log:"I left to keep a claim alive.", scar:null, end:{type:"exile",p:0.25,cause:"forced into exile by occupying forces"}, out:"You keep a title. The country keeps its suffering." }
      ]},
    { id:"ev_war_rationing", title:"War Rationing", text:"The war drains food, fuel, and metal. Civilians are asked to endure shortages for the national cause.", era:["mid"], war:[1939,1945], when:null,
      choices:[
        { t:"Impose fair rationing and crack down on black markets", fx:{army:1,elite:-1,popular:-2,treasury:-1,stability:2,foreign:0,terror:3}, log:"I made scarcity a system.", scar:{text:"Imposed harsh wartime rationing.",cost:1}, end:null, out:"The system works, barely." },
        { t:"Protect elites and army supplies first", fx:{army:4,elite:3,popular:-7,treasury:-1,stability:-2,foreign:-1,terror:3}, log:"I fed the war machine before the people.", scar:{text:"Privileged elites and the army during wartime rationing.",cost:2}, end:null, out:"The front holds. The home front seethes." },
        { t:"Seek humanitarian imports", fx:{army:0,elite:1,popular:4,treasury:-5,stability:2,foreign:3,terror:-1}, log:"I asked for help rather than pretend scarcity was virtue.", scar:null, end:null, out:"Relief arrives slowly through dangerous routes." }
      ]},
    { id:"ev_war_bombing", title:"Bombing Raids", text:"Enemy bombers strike cities and factories. Sirens, rubble, and funerals become routine.", era:["mid"], war:[1939,1945], when:null,
      choices:[
        { t:"Disperse industry and build shelters", fx:{army:1,elite:0,popular:4,treasury:-6,stability:2,foreign:0,terror:-1}, log:"I spent what we had to keep people alive.", scar:null, end:null, out:"The shelters fill. Production slows but survives." },
        { t:"Keep production concentrated at all costs", fx:{army:3,elite:1,popular:-6,treasury:2,stability:-3,foreign:-1,terror:2}, log:"I chose output over safety.", scar:{text:"Kept civilians exposed to bombing to maintain war production.",cost:2}, end:null, out:"Factories run, and so do funeral processions." },
        { t:"Move the government to a safer city", fx:{army:0,elite:2,popular:-2,treasury:-3,stability:-1,foreign:0,terror:0}, log:"I moved the seat of power away from the fire.", scar:null, end:null, out:"The government survives. The people feel abandoned." }
      ]},
    { id:"ev_war_resistance", title:"Resistance Cells", text:"Resistance cells sabotage rail lines and assassinate collaborators. They help the war effort and threaten your control.", era:["mid"], war:[1939,1945], when:{meter:"stability", max:45},
      choices:[
        { t:"Quietly support them", fx:{army:2,elite:-2,popular:4,treasury:-2,stability:-3,foreign:-2,terror:2}, log:"I fed a fire I could not fully control.", scar:{text:"Supported clandestine resistance cells.",cost:1}, end:null, out:"Sabotage increases. Reprisals follow." },
        { t:"Crush them to preserve order", fx:{army:1,elite:2,popular:-6,treasury:-2,stability:1,foreign:2,terror:6}, log:"I chose order over resistance.", scar:{text:"Crushed wartime resistance movements.",cost:2}, end:{type:"assassinated",p:0.07,cause:"assassinated by resistance fighters"}, out:"The raids succeed, and martyrs multiply." },
        { t:"Try to bring them under state command", fx:{army:2,elite:0,popular:1,treasury:-1,stability:0,foreign:-1,terror:2}, log:"I tried to turn rebels into soldiers.", scar:null, end:null, out:"Some join you. Others distrust the uniform." }
      ]},
    { id:"ev_war_refugees", title:"War Refugees", text:"Columns of refugees arrive from occupied regions. They carry stories the regime cannot control.", era:["mid"], war:[1939,1945], when:null,
      choices:[
        { t:"Accept them and organize relief", fx:{army:-1,elite:0,popular:3,treasury:-5,stability:1,foreign:3,terror:-1}, log:"I made room for people the war had uprooted.", scar:null, end:null, out:"The camps are strained but humane." },
        { t:"Seal the border", fx:{army:2,elite:1,popular:-2,treasury:-1,stability:1,foreign:-4,terror:3}, log:"I closed the border while the war burned outside it.", scar:{text:"Turned away war refugees at the border.",cost:1}, end:null, out:"The border holds. The stories still cross." },
        { t:"Intern them as security risks", fx:{army:2,elite:1,popular:-5,treasury:-3,stability:0,foreign:-3,terror:6}, log:"I treated desperation as a threat.", scar:{text:"Interned war refugees as security risks.",cost:2}, end:null, out:"The camps become prisons with another name." }
      ]},
    { id:"ev_war_surrender", title:"Demand for Surrender", text:"The war turns against you. Enemy commanders demand surrender to avoid further destruction.", era:["mid"], war:[1939,1945], when:{meter:"army", max:30},
      choices:[
        { t:"Surrender to spare the population", fx:{army:-6,elite:-2,popular:2,treasury:-2,stability:2,foreign:4,terror:-2}, log:"I chose lives over pride.", scar:{text:"Surrendered in wartime to limit further destruction.",cost:1}, end:{type:"trial",p:0.08,cause:"placed on trial after wartime surrender"}, out:"The guns stop. Judgment begins." },
        { t:"Fight on", fx:{army:2,elite:1,popular:-4,treasury:-5,stability:-5,foreign:-4,terror:4}, log:"I refused to end it on their terms.", scar:{text:"Prolonged a losing war.",cost:2}, end:{type:"invaded",p:0.2,cause:"killed when the capital fell"}, out:"The war continues, and the ruins grow." },
        { t:"Seek an armistice through neutrals", fx:{army:-2,elite:1,popular:1,treasury:-2,stability:1,foreign:3,terror:-1}, log:"I looked for a door out before the roof collapsed.", scar:null, end:null, out:"Talks begin under fire." }
      ]},
    { id:"ev_war_neutral_trade", title:"Neutral Trade", text:"As a neutral state, you can trade with both sides. Every shipment is a political act.", era:["mid"], war:[1939,1945], when:null,
      choices:[
        { t:"Trade with both sides carefully", fx:{army:1,elite:3,popular:1,treasury:6,stability:1,foreign:-1,terror:1}, log:"I sold to everyone and trusted no one.", scar:{text:"Profited from trade with warring powers.",cost:1}, end:null, out:"The treasury grows, and so do accusations." },
        { t:"Cut trade to avoid entanglement", fx:{army:-1,elite:-2,popular:-1,treasury:-4,stability:0,foreign:2,terror:0}, log:"I chose safety over profit.", scar:null, end:null, out:"You stay cleaner, and poorer." },
        { t:"Secretly favor one side", fx:{army:2,elite:1,popular:0,treasury:3,stability:-1,foreign:-3,terror:2}, log:"I pretended neutrality while tilting the scale.", scar:{text:"Violated neutrality through covert wartime trade.",cost:1}, end:{type:"invaded",p:0.07,cause:"invaded after neutrality collapsed"}, out:"The profits arrive with risk." }
      ]},
    { id:"ev_war_spies", title:"Wartime Espionage", text:"Foreign spies flood the capital. Every ministry leaks, or seems to.", era:["mid"], war:[1939,1945], when:{meter:"foreign", max:40},
      choices:[
        { t:"Expand counterintelligence", fx:{army:2,elite:1,popular:-2,treasury:-3,stability:2,foreign:1,terror:5}, log:"I hunted shadows with shadows.", scar:{text:"Expanded wartime counterintelligence powers.",cost:1}, end:null, out:"Leaks slow. Fear spreads." },
        { t:"Feed false information to both sides", fx:{army:1,elite:1,popular:0,treasury:-1,stability:0,foreign:2,terror:2}, log:"I lied professionally.", scar:null, end:null, out:"The deception buys room to maneuver." },
        { t:"Arrest suspects broadly", fx:{army:1,elite:-1,popular:-5,treasury:-2,stability:-1,foreign:-2,terror:7}, log:"I cast a wide net and called it security.", scar:{text:"Ordered broad wartime arrests on suspicion of espionage.",cost:2}, end:null, out:"The cells fill with suspects and innocents." }
      ]},
    { id:"ev_war_industry", title:"War Industry", text:"The war demands factories, labor, and raw materials. The economy becomes a weapon.", era:["mid"], war:[1939,1945], when:null,
      choices:[
        { t:"Convert civilian industry to war production", fx:{army:5,elite:2,popular:-3,treasury:-2,stability:-1,foreign:-1,terror:2}, log:"I turned the economy into a supply line.", scar:{text:"Converted civilian life to wartime production.",cost:1}, end:null, out:"Output rises. Civilian life shrinks." },
        { t:"Protect civilian production", fx:{army:-2,elite:0,popular:4,treasury:-1,stability:2,foreign:1,terror:-1}, log:"I refused to make every factory a target.", scar:null, end:null, out:"People breathe easier, generals complain." },
        { t:"Use forced labor to meet quotas", fx:{army:4,elite:1,popular:-8,treasury:3,stability:-2,foreign:-4,terror:8}, log:"I met quotas by breaking people.", scar:{text:"Used forced labor for wartime production.",cost:3}, end:{type:"trial",p:0.06,cause:"placed on trial for wartime forced labor"}, out:"Production surges. The cost is human." }
      ]},
    { id:"ev_war_partisans", title:"Partisan War", text:"Partisans strike from forests and mountains. Retaliation against civilians threatens to create more enemies.", era:["mid"], war:[1939,1945], when:{meter:"stability", max:40},
      choices:[
        { t:"Offer amnesty for surrender", fx:{army:-1,elite:0,popular:3,treasury:-1,stability:2,foreign:1,terror:-2}, log:"I tried to end the cycle instead of winning it.", scar:null, end:null, out:"Some fighters come down from the hills." },
        { t:"Launch brutal reprisals", fx:{army:3,elite:1,popular:-9,treasury:-2,stability:-3,foreign:-5,terror:9}, log:"I answered ambush with terror.", scar:{text:"Ordered brutal reprisals against partisan regions.",cost:3}, end:{type:"revolution",p:0.08,cause:"overthrown by partisan-led revolt"}, out:"Villages burn. The resistance hardens." },
        { t:"Secure key routes only", fx:{army:2,elite:1,popular:-1,treasury:-2,stability:0,foreign:0,terror:2}, log:"I chose control over revenge.", scar:null, end:null, out:"The main roads hold, the countryside does not." }
      ]},
    { id:"ev_war_liberation", title:"Liberation Advances", text:"Foreign armies push the front toward your capital. Some call them liberators, others invaders.", era:["mid"], war:[1939,1945], when:{meter:"stability", max:35},
      choices:[
        { t:"Negotiate a transition", fx:{army:-3,elite:1,popular:2,treasury:-1,stability:2,foreign:4,terror:-2}, log:"I tried to survive the end of the war.", scar:null, end:{type:"trial",p:0.1,cause:"arrested after liberation and placed on trial"}, out:"The transition begins, with your fate uncertain." },
        { t:"Call for total resistance", fx:{army:2,elite:0,popular:-5,treasury:-4,stability:-6,foreign:-5,terror:5}, log:"I asked a broken country to fight one more time.", scar:{text:"Ordered futile resistance during liberation.",cost:2}, end:{type:"invaded",p:0.25,cause:"killed during the fall of the capital"}, out:"The fighting continues among ruins." },
        { t:"Flee with loyalists", fx:{army:-4,elite:-2,popular:-3,treasury:-2,stability:-5,foreign:-1,terror:0}, log:"I ran before the gates closed.", scar:null, end:{type:"exile",p:0.3,cause:"fled into exile as liberation forces arrived"}, out:"You escape. The regime does not." }
      ]},
    { id:"ev_war_peace_table", title:"The Peace Table", text:"The war ends. The victors invite talks, and your crimes, compromises, and survival are all on the table.", era:["mid"], war:[1939,1945], when:null,
      choices:[
        { t:"Accept harsh terms for peace", fx:{army:-3,elite:-1,popular:3,treasury:-3,stability:3,foreign:5,terror:-2}, log:"I accepted humiliation to stop the bleeding.", scar:{text:"Accepted harsh postwar terms.",cost:1}, end:null, out:"Peace returns at a heavy price." },
        { t:"Stall and bargain for leverage", fx:{army:-1,elite:1,popular:0,treasury:-1,stability:0,foreign:1,terror:1}, log:"I tried to bargain with the aftermath.", scar:null, end:{type:"trial",p:0.07,cause:"arrested during postwar negotiations"}, out:"You gain small concessions and dangerous delays." },
        { t:"Refuse occupation terms", fx:{army:1,elite:0,popular:-3,treasury:-2,stability:-3,foreign:-6,terror:2}, log:"I said no when no was almost all I had left.", scar:null, end:{type:"invaded",p:0.18,cause:"removed by force after rejecting peace terms"}, out:"The talks collapse. Forces gather." }
      ]},
    { id:"ev_riot_police", title:"Police Violence", text:"A video of police beating a detainee spreads through the city. The uniform now carries your shadow.", era:["any"], war:null, when:{meter:"terror",min:25},
      choices:[
        { t:"Suspend officers and open inquiry", fx:{army:-1,elite:-1,popular:4,treasury:-1,stability:1,foreign:1,terror:-2}, log:"I suspended them before the crowd decided I was them.", scar:null, end:null, out:"The inquiry calms some anger, but trust is thin." },
        { t:"Defend the police publicly", fx:{army:3,elite:1,popular:-6,treasury:0,stability:-2,foreign:-2,terror:4}, log:"I backed the force because I needed it.", scar:{text:"Defended abusive security forces publicly.",cost:1}, end:null, out:"The police feel protected. The public feels targeted." },
        { t:"Quietly transfer the officers", fx:{army:1,elite:0,popular:-2,treasury:0,stability:0,foreign:-1,terror:2}, log:"I moved them out of sight.", scar:{text:"Shielded abusive officers from accountability.",cost:1}, end:null, out:"The faces change. The problem does not." }
      ]},
    { id:"ev_border_closure", title:"Border Closure", text:"Smuggling, refugees, and enemy agents are all blamed on the open border. Your advisors want it shut.", era:["any"], war:null, when:null,
      choices:[
        { t:"Close the border completely", fx:{army:2,elite:1,popular:-3,treasury:-2,stability:2,foreign:-4,terror:3}, log:"I sealed the country and called it safety.", scar:{text:"Closed borders and isolated the country.",cost:1}, end:null, out:"Smuggling slows. Trade and families suffer." },
        { t:"Increase checks but keep it open", fx:{army:1,elite:1,popular:-1,treasury:-2,stability:1,foreign:-1,terror:1}, log:"I tightened control without slamming the door.", scar:null, end:null, out:"The border becomes slower and more tense." },
        { t:"Keep borders open", fx:{army:-1,elite:0,popular:2,treasury:-1,stability:-1,foreign:3,terror:-1}, log:"I refused to turn fear into a wall.", scar:null, end:null, out:"Commerce continues, and critics call you naive." }
      ]},
    { id:"ev_coup_young_officers", title:"Young Officers", text:"A group of young officers circulate a manifesto against corruption and your rule. They are idealistic and dangerous.", era:["any"], war:null, when:{meter:"army",max:45},
      choices:[
        { t:"Promote and co-opt their leader", fx:{army:3,elite:1,popular:1,treasury:-1,stability:1,foreign:0,terror:0}, log:"I gave ambition a uniform and a desk.", scar:null, end:null, out:"The leader accepts, but the manifesto lives on." },
        { t:"Arrest the group", fx:{army:-2,elite:-1,popular:-3,treasury:-1,stability:-2,foreign:-1,terror:6}, log:"I put the manifesto on trial.", scar:{text:"Arrested young officers for dissent.",cost:1}, end:{type:"overthrown",p:0.09,cause:"overthrown by young officers after arrests"}, out:"The cells fill, and the barracks go quiet." },
        { t:"Ignore them as harmless", fx:{army:-2,elite:0,popular:0,treasury:0,stability:-1,foreign:0,terror:-1}, log:"I dismissed them as children with grievances.", scar:null, end:{type:"overthrown",p:0.11,cause:"overthrown by a young officers movement"}, out:"The manifesto spreads under your silence." }
      ]},
    { id:"ev_state_media", title:"State Media Takeover", text:"Your advisors propose turning the last independent broadcaster into a state channel.", era:["any"], war:null, when:null,
      choices:[
        { t:"Take control of the broadcaster", fx:{army:1,elite:2,popular:-5,treasury:-2,stability:2,foreign:-3,terror:5}, log:"I made the news sound like me.", scar:{text:"Seized control of independent broadcasting.",cost:2}, end:null, out:"The message becomes clear. Reality becomes optional." },
        { t:"Leave it independent but pressure editors", fx:{army:1,elite:1,popular:-2,treasury:-1,stability:1,foreign:-1,terror:3}, log:"I kept the facade and applied the pressure.", scar:{text:"Intimidated independent media outlets.",cost:1}, end:null, out:"Coverage softens without a formal takeover." },
        { t:"Tolerate criticism", fx:{army:-1,elite:-1,popular:3,treasury:0,stability:-1,foreign:2,terror:-2}, log:"I let them speak, even when it hurt.", scar:null, end:null, out:"Criticism stings, but legitimacy grows." }
      ]},
    { id:"ev_coup_palace", title:"Palace Intrigue", text:"Members of your inner circle are quietly measuring support for your removal. The palace smiles too carefully.", era:["any"], war:null, when:{meter:"elite",max:35},
      choices:[
        { t:"Reshuffle the inner circle", fx:{army:1,elite:2,popular:-1,treasury:-1,stability:1,foreign:0,terror:2}, log:"I moved chairs before they moved against me.", scar:null, end:null, out:"The plot slows, but loyalty thins." },
        { t:"Arrest your closest advisor", fx:{army:0,elite:-4,popular:-2,treasury:0,stability:-2,foreign:-1,terror:6}, log:"I cut out the person nearest to me.", scar:{text:"Arrested a close advisor during a palace purge.",cost:2}, end:{type:"assassinated",p:0.06,cause:"assassinated in revenge for a palace purge"}, out:"Fear works, until it does not." },
        { t:"Pretend not to notice", fx:{army:0,elite:-1,popular:0,treasury:0,stability:-2,foreign:0,terror:-1}, log:"I watched them watch me.", scar:null, end:{type:"overthrown",p:0.1,cause:"overthrown in a palace conspiracy"}, out:"The silence gives them room." }
      ]},
    { id:"ev_diplomat_hostage", title:"Diplomats Taken", text:"Militants take foreign diplomats hostage and demand prisoners be released. The world is watching.", era:["any"], war:null, when:null,
      choices:[
        { t:"Negotiate quietly", fx:{army:0,elite:1,popular:1,treasury:-2,stability:2,foreign:3,terror:-1}, log:"I talked in the dark to save lives in the light.", scar:null, end:null, out:"The hostages are released after tense days." },
        { t:"Refuse and authorize a raid", fx:{army:3,elite:1,popular:-2,treasury:-2,stability:-2,foreign:-2,terror:3}, log:"I chose force over concessions.", scar:{text:"Authorized a risky raid that endangered hostages.",cost:1}, end:{type:"assassinated",p:0.04,cause:"killed in retaliation after a hostage raid"}, out:"The raid succeeds, but the consequences linger." },
        { t:"Meet the demands", fx:{army:-2,elite:-2,popular:2,treasury:0,stability:-1,foreign:-2,terror:-2}, log:"I paid the price to bring them home.", scar:{text:"Released prisoners under militant pressure.",cost:1}, end:null, out:"The hostages live. Your authority shrinks." }
      ]},
    { id:"ev_grain_seizure", title:"Grain Seizure", text:"Officials propose seizing grain from farms to feed the cities and the army. The countryside will remember.", era:["any"], war:null, when:{meter:"treasury",max:40},
      choices:[
        { t:"Seize the grain", fx:{army:2,elite:-4,popular:-5,treasury:3,stability:-3,foreign:-1,terror:6}, log:"I took the harvest by force.", scar:{text:"Seized grain from rural communities by force.",cost:2}, end:{type:"revolution",p:0.07,cause:"overthrown by rural uprising after grain seizures"}, out:"The cities eat. The countryside hardens." },
        { t:"Buy grain at market price", fx:{army:0,elite:1,popular:3,treasury:-5,stability:2,foreign:1,terror:-1}, log:"I paid for food instead of stealing it.", scar:null, end:null, out:"The burden falls on the treasury, not the peasants." },
        { t:"Ration cities tightly", fx:{army:1,elite:0,popular:-3,treasury:-1,stability:1,foreign:0,terror:2}, log:"I spread hunger more evenly.", scar:null, end:null, out:"The crisis becomes managed misery." }
      ]},
    { id:"ev_factory_fire", title:"Factory Fire", text:"A state factory burns down. Workers blame neglect; officials blame sabotage.", era:["any"], war:null, when:null,
      choices:[
        { t:"Compensate workers and rebuild", fx:{army:0,elite:0,popular:4,treasury:-5,stability:2,foreign:0,terror:-1}, log:"I rebuilt what the fire took.", scar:null, end:null, out:"The factory returns, slowly." },
        { t:"Blame saboteurs and arrest suspects", fx:{army:1,elite:1,popular:-4,treasury:-1,stability:-1,foreign:-1,terror:5}, log:"I found enemies in the ashes.", scar:{text:"Used a factory fire to justify arrests.",cost:1}, end:null, out:"Fear rises faster than the new walls." },
        { t:"Force workers to rebuild without pay raises", fx:{army:1,elite:-1,popular:-5,treasury:-2,stability:-2,foreign:0,terror:4}, log:"I demanded loyalty from people standing in smoke.", scar:{text:"Forced workers to rebuild after an industrial disaster.",cost:1}, end:null, out:"The factory reopens under resentment." }
      ]},
    { id:"ev_ambassador_bribe", title:"The Bribe Offer", text:"A foreign company offers a secret payment for a resource contract. Your treasury needs it.", era:["any"], war:null, when:{meter:"treasury",max:40},
      choices:[
        { t:"Take the bribe", fx:{army:0,elite:3,popular:-2,treasury:6,stability:0,foreign:1,terror:2}, log:"I took the money and called it pragmatism.", scar:{text:"Accepted a secret foreign bribe for a state contract.",cost:2}, end:null, out:"The treasury fills. The rot spreads." },
        { t:"Refuse and expose the offer", fx:{army:0,elite:-1,popular:4,treasury:-1,stability:1,foreign:2,terror:-1}, log:"I turned the bribe into a public line.", scar:null, end:null, out:"Your reputation improves, your budget does not." },
        { t:"Negotiate a public deal instead", fx:{army:0,elite:2,popular:1,treasury:3,stability:1,foreign:2,terror:0}, log:"I brought the deal into the open.", scar:null, end:null, out:"The contract is cleaner, if still costly." }
      ]},
    { id:"ev_army_pay", title:"Unpaid Soldiers", text:"Soldiers have not been paid in months. Their loyalty is becoming a budget question.", era:["any"], war:null, when:{meter:"army",max:40},
      choices:[
        { t:"Pay them immediately by cutting social spending", fx:{army:7,elite:-1,popular:-5,treasury:-4,stability:1,foreign:0,terror:1}, log:"I bought the army first.", scar:{text:"Cut social spending to appease the military.",cost:1}, end:null, out:"The soldiers calm down. The public does not." },
        { t:"Promise back pay and delay", fx:{army:-2,elite:0,popular:-1,treasury:-1,stability:-2,foreign:0,terror:0}, log:"I asked armed men to wait.", scar:null, end:{type:"overthrown",p:0.12,cause:"overthrown by unpaid soldiers"}, out:"The promise buys days, not loyalty." },
        { t:"Purge the loudest complainers", fx:{army:-4,elite:-1,popular:-1,treasury:0,stability:-3,foreign:-1,terror:6}, log:"I answered complaints with fear.", scar:{text:"Punished soldiers for demanding back pay.",cost:2}, end:{type:"overthrown",p:0.15,cause:"overthrown after punishing unpaid soldiers"}, out:"The barracks go quiet in a dangerous way." }
      ]},
    { id:"ev_party_congress", title:"Party Congress", text:"The party congress demands a speech. Every faction will read between your lines.", era:["any"], war:null, when:{meter:"elite",max:50},
      choices:[
        { t:"Promise unity and moderate reform", fx:{army:1,elite:3,popular:3,treasury:-1,stability:2,foreign:1,terror:-1}, log:"I gave them words that sounded like bridges.", scar:null, end:null, out:"The applause is polite and careful." },
        { t:"Threaten dissenters", fx:{army:2,elite:2,popular:-4,treasury:0,stability:1,foreign:-2,terror:5}, log:"I reminded them what unity costs.", scar:{text:"Threatened dissenters at a party congress.",cost:1}, end:null, out:"The hall falls silent." },
        { t:"Let factions fight it out", fx:{army:0,elite:-2,popular:0,treasury:0,stability:-3,foreign:0,terror:1}, log:"I watched the party reveal its fractures.", scar:null, end:{type:"overthrown",p:0.06,cause:"overthrown after party factions turned on you"}, out:"The congress ends without a clear winner." }
      ]},
    { id:"ev_secret_ballot", title:"Secret Ballot Demand", text:"A coalition demands a secret ballot in parliament. It is procedure, but also a test.", era:["any"], war:null, when:{meter:"elite",max:45},
      choices:[
        { t:"Allow the secret ballot", fx:{army:-1,elite:-1,popular:4,treasury:0,stability:1,foreign:2,terror:-1}, log:"I let the vote happen and held my breath.", scar:null, end:{type:"overthrown",p:0.07,cause:"removed by a secret parliamentary vote"}, out:"The result is close, but legitimacy survives." },
        { t:"Block the vote procedurally", fx:{army:1,elite:2,popular:-3,treasury:0,stability:-1,foreign:-2,terror:3}, log:"I buried the vote in rules.", scar:{text:"Blocked a secret ballot to protect your position.",cost:1}, end:null, out:"You survive the day, not the suspicion." },
        { t:"Buy key votes", fx:{army:0,elite:3,popular:-2,treasury:-4,stability:1,foreign:-1,terror:2}, log:"I purchased certainty.", scar:{text:"Bought parliamentary votes to survive.",cost:1}, end:null, out:"The vote passes in your favor, at a price." }
      ]},
    { id:"ev_religious_procession", title:"Religious Procession", text:"A massive religious procession turns political. Chants mix prayer with demands.", era:["any"], war:null, when:{meter:"popular",max:45},
      choices:[
        { t:"Respect the procession", fx:{army:0,elite:1,popular:4,treasury:0,stability:1,foreign:1,terror:-2}, log:"I let faith fill the street.", scar:null, end:null, out:"The procession passes peacefully." },
        { t:"Ban it as a security threat", fx:{army:2,elite:0,popular:-6,treasury:-1,stability:-2,foreign:-2,terror:5}, log:"I treated prayer as provocation.", scar:{text:"Banned a religious procession for political reasons.",cost:1}, end:null, out:"The streets empty, anger remains." },
        { t:"Send loyal clergy to lead it", fx:{army:0,elite:2,popular:1,treasury:-1,stability:1,foreign:0,terror:2}, log:"I tried to steer the sacred.", scar:{text:"Politicized a religious procession.",cost:1}, end:null, out:"The message softens, but believers notice." }
      ]},
    { id:"ev_power_struggle", title:"Power Struggle", text:"Two of your closest allies stop speaking to each other. Both demand you choose a side.", era:["any"], war:null, when:{meter:"elite",max:50},
      choices:[
        { t:"Side with the military ally", fx:{army:5,elite:-2,popular:-1,treasury:0,stability:0,foreign:0,terror:1}, log:"I chose the guns.", scar:null, end:null, out:"The army is pleased, civilians worry." },
        { t:"Side with the civilian ally", fx:{army:-2,elite:5,popular:2,treasury:-1,stability:1,foreign:1,terror:0}, log:"I chose the administrator.", scar:null, end:null, out:"The bureaucracy steadies, the barracks grumble." },
        { t:"Remove both from key posts", fx:{army:-1,elite:-3,popular:1,treasury:0,stability:-2,foreign:0,terror:3}, log:"I cut both branches to save the trunk.", scar:{text:"Removed powerful allies during an internal power struggle.",cost:1}, end:null, out:"You gain room, and loneliness." }
      ]},
    { id:"ev_sabotage_factory", title:"Sabotage", text:"A key factory is sabotaged overnight. Production halts and rumors point in every direction.", era:["any"], war:null, when:{meter:"stability",max:40},
      choices:[
        { t:"Investigate carefully", fx:{army:0,elite:0,popular:1,treasury:-2,stability:2,foreign:0,terror:-1}, log:"I looked for evidence, not convenient enemies.", scar:null, end:null, out:"The truth is slow, but useful." },
        { t:"Blame dissidents and raid neighborhoods", fx:{army:1,elite:0,popular:-6,treasury:-2,stability:-2,foreign:-1,terror:6}, log:"I turned sabotage into an excuse.", scar:{text:"Used sabotage as pretext for collective punishment.",cost:2}, end:null, out:"The raids produce fear, not answers." },
        { t:"Harden security at all strategic sites", fx:{army:2,elite:1,popular:-1,treasury:-3,stability:2,foreign:0,terror:3}, log:"I guarded steel with more steel.", scar:null, end:null, out:"Security improves at civilian cost." }
      ]},
    { id:"ev_youth_conscription", title:"Youth Conscription", text:"The army demands more recruits. Families fear their sons will not return.", era:["any"], war:null, when:{meter:"army",max:45},
      choices:[
        { t:"Expand conscription", fx:{army:6,elite:-1,popular:-6,treasury:-2,stability:-2,foreign:-1,terror:3}, log:"I filled the ranks by emptying homes.", scar:{text:"Expanded conscription despite public resistance.",cost:1}, end:null, out:"The army grows. Grief spreads." },
        { t:"Offer bonuses for volunteers only", fx:{army:2,elite:0,popular:1,treasury:-4,stability:1,foreign:0,terror:0}, log:"I paid for volunteers instead of taking sons.", scar:null, end:null, out:"Recruitment rises slowly." },
        { t:"Refuse the army demand", fx:{army:-4,elite:1,popular:3,treasury:1,stability:1,foreign:0,terror:-1}, log:"I told the generals no.", scar:null, end:{type:"overthrown",p:0.08,cause:"overthrown by the army after refusing conscription demands"}, out:"Families are relieved. The generals are not." }
      ]},
    { id:"ev_black_market", title:"Black Market", text:"A black market keeps the city alive and your officials rich. Everyone knows, nobody admits it.", era:["any"], war:null, when:{meter:"treasury",max:45},
      choices:[
        { t:"Crack down hard", fx:{army:1,elite:0,popular:-3,treasury:-1,stability:2,foreign:-1,terror:4}, log:"I raided the markets people depended on.", scar:{text:"Cracked down on black markets during scarcity.",cost:1}, end:null, out:"Prices spike and anger grows." },
        { t:"Tax it quietly through corruption", fx:{army:0,elite:2,popular:-2,treasury:4,stability:0,foreign:-1,terror:3}, log:"I let the crime pay rent.", scar:{text:"Profited from black-market corruption.",cost:2}, end:null, out:"The treasury gains, legitimacy rots." },
        { t:"Legalize and regulate parts of it", fx:{army:0,elite:1,popular:3,treasury:2,stability:2,foreign:1,terror:-1}, log:"I pulled the shadow into the law.", scar:null, end:null, out:"Supply improves, old patrons complain." }
      ]},
    { id:"ev_public_trial", title:"Public Trial", text:"A public trial of dissidents is prepared. Your advisors say it will deter enemies.", era:["any"], war:null, when:{meter:"terror",min:30},
      choices:[
        { t:"Proceed with the trial", fx:{army:1,elite:1,popular:-6,treasury:-1,stability:1,foreign:-3,terror:6}, log:"I made fear public.", scar:{text:"Staged public trials of dissidents.",cost:2}, end:{type:"trial",p:0.04,cause:"later placed on trial for political persecutions"}, out:"The verdict is predictable. The message is clear." },
        { t:"Cancel and release them quietly", fx:{army:-1,elite:-1,popular:4,treasury:0,stability:0,foreign:2,terror:-3}, log:"I stepped back from the spectacle.", scar:null, end:null, out:"Hardliners fume, families weep with relief." },
        { t:"Hold closed trials", fx:{army:1,elite:1,popular:-4,treasury:-1,stability:1,foreign:-2,terror:5}, log:"I hid the injustice behind doors.", scar:{text:"Used secret trials against dissidents.",cost:2}, end:null, out:"The public sees less, but suspects more." }
      ]},
    { id:"ev_famine_aid", title:"Aid Convoy", text:"An aid convoy is ready at the border, but accepting it means admitting failure.", era:["any"], war:null, when:{meter:"popular",max:35},
      choices:[
        { t:"Accept the convoy publicly", fx:{army:0,elite:0,popular:5,treasury:2,stability:2,foreign:3,terror:-2}, log:"I chose food over pride.", scar:null, end:null, out:"The convoy rolls in under foreign flags." },
        { t:"Accept secretly and take credit", fx:{army:0,elite:1,popular:2,treasury:2,stability:1,foreign:1,terror:1}, log:"I let help arrive and changed the label.", scar:{text:"Took credit for foreign aid during a crisis.",cost:1}, end:null, out:"People eat. The lie spreads." },
        { t:"Refuse the convoy", fx:{army:0,elite:1,popular:-6,treasury:0,stability:-3,foreign:-4,terror:2}, log:"I protected my image while stomachs emptied.", scar:null, end:{type:"revolution",p:0.06,cause:"overthrown after refusing famine aid"}, out:"The border stays closed. Hunger does not." }
      ]},
    { id:"ev_city_fire", title:"City Fire", text:"A massive fire tears through a poor district. The response will be remembered longer than the flames.", era:["any"], war:null, when:null,
      choices:[
        { t:"Send relief and rebuild housing", fx:{army:1,elite:0,popular:6,treasury:-5,stability:3,foreign:1,terror:-1}, log:"I put the state beside the survivors.", scar:null, end:null, out:"The district mourns, but sees help." },
        { t:"Blame arsonists and crack down", fx:{army:2,elite:1,popular:-4,treasury:-1,stability:-1,foreign:-1,terror:4}, log:"I looked for someone to punish.", scar:{text:"Used a city fire to justify repression.",cost:1}, end:null, out:"Arrests follow, answers do not." },
        { t:"Offer token aid only", fx:{army:0,elite:0,popular:-3,treasury:-1,stability:-2,foreign:0,terror:1}, log:"I did too little, too late.", scar:null, end:null, out:"The ashes remain a political wound." }
      ]},
    { id:"ev_foreign_base", title:"Foreign Base Request", text:"A foreign power asks to build a military base on your soil. Security comes with a flag.", era:["any"], war:null, when:{meter:"foreign",max:50},
      choices:[
        { t:"Approve the base", fx:{army:4,elite:2,popular:-5,treasury:4,stability:1,foreign:6,terror:2}, log:"I traded land for protection.", scar:{text:"Allowed a foreign military base on national soil.",cost:2}, end:null, out:"The base is built quickly. Protests follow." },
        { t:"Reject the request", fx:{army:-1,elite:0,popular:4,treasury:0,stability:0,foreign:-5,terror:-1}, log:"I kept foreign soldiers off our soil.", scar:null, end:null, out:"National pride rises. Security risks remain." },
        { t:"Allow a small advisory mission", fx:{army:2,elite:1,popular:-1,treasury:2,stability:1,foreign:3,terror:1}, log:"I accepted help in smaller uniform.", scar:null, end:null, out:"The presence is limited, but visible." }
      ]},
    { id:"ev_students_abroad", title:"Students Abroad", text:"Students returning from abroad bring new ideas and dangerous comparisons.", era:["mid","modern"], war:null, when:null,
      choices:[
        { t:"Welcome them into public service", fx:{army:0,elite:1,popular:4,treasury:-2,stability:2,foreign:2,terror:-1}, log:"I tried to bring their energy home.", scar:null, end:null, out:"Some return and work within the system." },
        { t:"Blacklist activists", fx:{army:1,elite:1,popular:-5,treasury:-1,stability:1,foreign:-3,terror:5}, log:"I treated education as a threat.", scar:{text:"Blacklisted returning students for political activism.",cost:1}, end:null, out:"The message is clear: learn, but not too much." },
        { t:"Monitor them quietly", fx:{army:1,elite:0,popular:-1,treasury:-1,stability:1,foreign:-1,terror:3}, log:"I let them return under a shadow.", scar:null, end:null, out:"The state watches, the students know it." }
      ]},
    { id:"ev_civil_war_threat", title:"Civil War Threat", text:"Armed factions in the countryside threaten open civil war unless you negotiate.", era:["any"], war:null, when:{meter:"stability",max:30},
      choices:[
        { t:"Negotiate a ceasefire", fx:{army:-1,elite:1,popular:3,treasury:-2,stability:4,foreign:2,terror:-2}, log:"I chose talks over a war I might lose.", scar:null, end:null, out:"The ceasefire holds, fragile as glass." },
        { t:"Launch a military campaign", fx:{army:5,elite:-1,popular:-6,treasury:-6,stability:-5,foreign:-2,terror:6}, log:"I sent the army into our own country.", scar:{text:"Launched a military campaign against internal factions.",cost:2}, end:{type:"revolution",p:0.1,cause:"overthrown during civil conflict"}, out:"The campaign gains ground and creates graves." },
        { t:"Arm loyal militias", fx:{army:3,elite:-2,popular:-4,treasury:-3,stability:-4,foreign:-1,terror:5}, log:"I answered armed factions with more armed men.", scar:{text:"Armed loyalist militias, deepening internal conflict.",cost:2}, end:null, out:"The countryside becomes a patchwork of guns." }
      ]},
    { id:"ev_currency_reform", title:"Currency Reform", text:"Economists propose a sharp currency reform. It may stabilize prices or destroy savings.", era:["any"], war:null, when:{meter:"treasury",max:45},
      choices:[
        { t:"Implement the reform", fx:{army:0,elite:2,popular:-2,treasury:4,stability:1,foreign:2,terror:0}, log:"I cut deep and hoped the patient survived.", scar:null, end:null, out:"Prices stabilize slowly. Savings take a hit." },
        { t:"Delay reform", fx:{army:0,elite:-1,popular:1,treasury:-2,stability:-1,foreign:-1,terror:0}, log:"I delayed the pain and kept the disease.", scar:null, end:null, out:"The crisis waits, growing." },
        { t:"Confiscate old currency from elites first", fx:{army:0,elite:-4,popular:3,treasury:5,stability:-2,foreign:-1,terror:3}, log:"I made the rich pay first.", scar:{text:"Used currency reform to punish elite rivals.",cost:1}, end:null, out:"The public cheers, elites plot." }
      ]},
    { id:"ev_hospital_collapse", title:"Hospital Collapse", text:"Hospitals run out of medicine and staff. People die in corridors while officials make speeches.", era:["any"], war:null, when:{meter:"popular",max:40},
      choices:[
        { t:"Emergency medical funding", fx:{army:0,elite:0,popular:6,treasury:-6,stability:3,foreign:1,terror:-1}, log:"I put money where the suffering was.", scar:null, end:null, out:"The wards recover slowly." },
        { t:"Blame foreign sanctions", fx:{army:0,elite:1,popular:-2,treasury:0,stability:-1,foreign:-2,terror:2}, log:"I pointed outward from the sickbeds.", scar:null, end:null, out:"Some believe it. The shortage remains." },
        { t:"Prioritize military hospitals", fx:{army:3,elite:1,popular:-7,treasury:-2,stability:-2,foreign:-1,terror:3}, log:"I treated soldiers first and called it strategy.", scar:{text:"Prioritized military care over civilian hospitals.",cost:2}, end:null, out:"The army is cared for. Civilians are not." }
      ]},
    { id:"ev_bridge_collapse", title:"Bridge Collapse", text:"A newly built bridge collapses. The ribbon-cutting photo becomes evidence.", era:["any"], war:null, when:null,
      choices:[
        { t:"Investigate corruption publicly", fx:{army:0,elite:-2,popular:4,treasury:-2,stability:1,foreign:1,terror:-1}, log:"I let the investigation climb the ladder.", scar:null, end:null, out:"The truth costs allies and buys trust." },
        { t:"Arrest a contractor and move on", fx:{army:0,elite:1,popular:-1,treasury:-1,stability:0,foreign:0,terror:2}, log:"I found one man to carry the concrete.", scar:{text:"Scapegoated a contractor for systemic corruption.",cost:1}, end:null, out:"The case closes too neatly." },
        { t:"Censor coverage of the collapse", fx:{army:0,elite:1,popular:-4,treasury:0,stability:-1,foreign:-2,terror:4}, log:"I tried to bury the rubble in silence.", scar:{text:"Censored coverage of an infrastructure disaster.",cost:1}, end:null, out:"People still drive past the missing bridge." }
      ]},
    { id:"ev_judges_resign", title:"Judges Resign", text:"Senior judges resign in protest over political interference. The courts look hollow.", era:["any"], war:null, when:{meter:"terror",min:25},
      choices:[
        { t:"Accept resignations and appoint loyalists", fx:{army:1,elite:3,popular:-4,treasury:-1,stability:1,foreign:-3,terror:4}, log:"I filled the bench with friendly faces.", scar:{text:"Replaced independent judges with loyalists.",cost:2}, end:null, out:"The courts move faster, in one direction." },
        { t:"Promise judicial independence", fx:{army:0,elite:1,popular:3,treasury:0,stability:2,foreign:3,terror:-2}, log:"I promised distance I had not given before.", scar:null, end:null, out:"Some judges return. Skepticism remains." },
        { t:"Threaten remaining judges", fx:{army:1,elite:2,popular:-5,treasury:0,stability:0,foreign:-4,terror:6}, log:"I reminded the courts who ruled.", scar:{text:"Intimidated judges to secure compliant rulings.",cost:2}, end:null, out:"Rulings become predictable and feared." }
      ]},
    { id:"ev_oil_strike", title:"Oil Field Strike", text:"Workers at a strategic oil field strike for safety and pay. The treasury feels it immediately.", era:["any"], war:null, when:{meter:"treasury",max:45},
      choices:[
        { t:"Meet their demands", fx:{army:0,elite:-1,popular:4,treasury:-4,stability:2,foreign:1,terror:-1}, log:"I paid for safety because the alternative was worse.", scar:null, end:null, out:"Production resumes with less anger." },
        { t:"Send security forces", fx:{army:2,elite:1,popular:-7,treasury:-1,stability:-3,foreign:-2,terror:6}, log:"I protected the oil with force.", scar:{text:"Used force against strategic-sector strikers.",cost:2}, end:{type:"revolution",p:0.06,cause:"overthrown after violent suppression of oil workers"}, out:"The wells run, the country boils." },
        { t:"Bring in replacement workers", fx:{army:1,elite:0,popular:-3,treasury:-2,stability:-1,foreign:-1,terror:3}, log:"I replaced the workers and kept the wound open.", scar:{text:"Broke a strategic strike with replacement workers.",cost:1}, end:null, out:"Output returns, trust does not." }
      ]},
    { id:"ev_mass_grave_rumor", title:"Mass Grave Rumors", text:"Rumors spread about a mass grave near a military base. The story may be true, false, or both.", era:["any"], war:null, when:{meter:"terror",min:45},
      choices:[
        { t:"Allow an international investigation", fx:{army:-2,elite:-2,popular:3,treasury:-1,stability:-2,foreign:4,terror:-4}, log:"I opened the ground to outside eyes.", scar:null, end:{type:"trial",p:0.08,cause:"placed on trial after abuses were uncovered"}, out:"The investigation brings truth and danger." },
        { t:"Seal the area and deny access", fx:{army:2,elite:1,popular:-7,treasury:-1,stability:1,foreign:-5,terror:7}, log:"I put soldiers around the rumor.", scar:{text:"Blocked investigation into alleged mass abuses.",cost:3}, end:null, out:"The site stays closed. The story grows." },
        { t:"Blame enemies and forge a report", fx:{army:1,elite:1,popular:-4,treasury:-1,stability:0,foreign:-3,terror:5}, log:"I manufactured certainty.", scar:{text:"Falsified reports about alleged atrocities.",cost:2}, end:null, out:"The report convinces no one who matters." }
      ]},
    { id:"ev_breadline", title:"Breadlines", text:"Breadlines stretch around the block. People wait quietly, which is worse than shouting.", era:["any"], war:null, when:{meter:"popular",max:35},
      choices:[
        { t:"Subsidize bread immediately", fx:{army:0,elite:0,popular:5,treasury:-5,stability:2,foreign:0,terror:-1}, log:"I fed the line before it became a crowd.", scar:null, end:null, out:"The lines shorten." },
        { t:"Blame merchants and arrest them", fx:{army:1,elite:0,popular:-3,treasury:1,stability:-1,foreign:-1,terror:4}, log:"I gave hunger a culprit.", scar:{text:"Scapegoated merchants during a food shortage.",cost:1}, end:null, out:"The stalls close, and bread gets scarcer." },
        { t:"Do nothing and wait for harvest", fx:{army:0,elite:0,popular:-5,treasury:0,stability:-3,foreign:0,terror:1}, log:"I asked hungry people to be patient.", scar:null, end:{type:"revolution",p:0.05,cause:"overthrown after food shortages ignited unrest"}, out:"Patience runs out before the harvest." }
      ]},
    { id:"ev_road_blockade", title:"Road Blockades", text:"Protesters block the main highway with trucks and stones. Supplies stop moving.", era:["any"], war:null, when:{meter:"stability",max:40},
      choices:[
        { t:"Negotiate and clear the road", fx:{army:0,elite:-1,popular:3,treasury:-2,stability:3,foreign:1,terror:-1}, log:"I sent negotiators instead of soldiers.", scar:null, end:null, out:"The road reopens after concessions." },
        { t:"Send riot police to break the blockade", fx:{army:2,elite:1,popular:-6,treasury:-1,stability:-3,foreign:-2,terror:5}, log:"I cleared the road by force.", scar:{text:"Used force to break road blockades.",cost:1}, end:{type:"revolution",p:0.05,cause:"overthrown after violent dispersal of blockades"}, out:"Traffic moves. Anger spreads." },
        { t:"Wait them out", fx:{army:0,elite:0,popular:-1,treasury:-2,stability:-2,foreign:0,terror:0}, log:"I let the blockade exhaust itself.", scar:null, end:null, out:"The blockade ends, but shortages worsen." }
      ]},
    { id:"ev_radio_free", title:"Pirate Radio", text:"An illegal radio station broadcasts stories of corruption and torture. People listen in kitchens.", era:["any"], war:null, when:{meter:"terror",min:20},
      choices:[
        { t:"Jam the signal", fx:{army:1,elite:1,popular:-2,treasury:-2,stability:1,foreign:-1,terror:3}, log:"I filled the air with noise.", scar:null, end:null, out:"The signal weakens, the curiosity grows." },
        { t:"Hunt the broadcasters", fx:{army:2,elite:1,popular:-5,treasury:-2,stability:-1,foreign:-2,terror:6}, log:"I sent men to find the voices.", scar:{text:"Hunted underground broadcasters.",cost:1}, end:null, out:"One station falls, another appears." },
        { t:"Ignore it", fx:{army:0,elite:0,popular:1,treasury:0,stability:-1,foreign:1,terror:-1}, log:"I refused to chase ghosts on the airwaves.", scar:null, end:null, out:"The broadcasts continue, becoming routine." }
      ]},
    { id:"ev_arms_factory_blast", title:"Arms Factory Explosion", text:"An explosion at an arms factory kills workers and exposes dangerous conditions.", era:["any"], war:null, when:null,
      choices:[
        { t:"Compensate families and inspect sites", fx:{army:-1,elite:0,popular:4,treasury:-4,stability:2,foreign:0,terror:-1}, log:"I answered the blast with accountability.", scar:null, end:null, out:"Safety improves, slowly." },
        { t:"Call it enemy sabotage", fx:{army:1,elite:1,popular:-2,treasury:0,stability:-1,foreign:-2,terror:3}, log:"I blamed an enemy because the truth was mine.", scar:{text:"Covered up negligence after an arms factory explosion.",cost:1}, end:null, out:"The story holds for a week." },
        { t:"Reopen quickly to maintain supply", fx:{army:2,elite:1,popular:-4,treasury:-1,stability:-1,foreign:0,terror:2}, log:"I chose production over mourning.", scar:{text:"Forced reopening of an unsafe arms factory.",cost:1}, end:null, out:"The line restarts under fear." }
      ]},
    { id:"ev_tribal_conflict", title:"Communal Violence", text:"Violence erupts between communities. Both sides expect the state to favor them.", era:["any"], war:null, when:{meter:"stability",max:40},
      choices:[
        { t:"Deploy neutral peacekeepers and mediate", fx:{army:1,elite:0,popular:3,treasury:-3,stability:4,foreign:1,terror:-1}, log:"I put the state between neighbors.", scar:null, end:null, out:"The violence cools, uneasily." },
        { t:"Back one side for loyalty", fx:{army:2,elite:2,popular:-7,treasury:-1,stability:-4,foreign:-2,terror:5}, log:"I chose a side and called it order.", scar:{text:"Backed one community in communal violence.",cost:2}, end:{type:"revolution",p:0.07,cause:"overthrown amid communal civil conflict"}, out:"One side cheers. The other arms itself." },
        { t:"Impose curfew and mass arrests", fx:{army:2,elite:0,popular:-5,treasury:-2,stability:-1,foreign:-1,terror:6}, log:"I treated everyone as a suspect.", scar:{text:"Imposed collective punishment during communal violence.",cost:2}, end:null, out:"The streets empty. The hatred remains." }
      ]},
    { id:"ev_university_occupation", title:"University Occupation", text:"Students occupy the main university and declare a free zone. The symbolism is dangerous.", era:["any"], war:null, when:{meter:"popular",max:45},
      choices:[
        { t:"Negotiate a peaceful end", fx:{army:0,elite:-1,popular:4,treasury:-1,stability:2,foreign:1,terror:-1}, log:"I spoke to them instead of storming them.", scar:null, end:null, out:"The occupation ends without blood." },
        { t:"Send police to clear the campus", fx:{army:2,elite:1,popular:-7,treasury:-2,stability:-3,foreign:-3,terror:6}, log:"I reclaimed the campus by force.", scar:{text:"Ordered a violent raid on an occupied university.",cost:2}, end:{type:"revolution",p:0.06,cause:"overthrown after a campus crackdown"}, out:"The buildings clear. The movement spreads." },
        { t:"Cut utilities and wait", fx:{army:1,elite:0,popular:-3,treasury:-1,stability:0,foreign:-1,terror:3}, log:"I tried to starve the protest of comfort.", scar:null, end:null, out:"The occupation weakens after days." }
      ]},
    { id:"ev_foreign_journalist", title:"Foreign Journalist Arrested", text:"A foreign journalist is arrested for filming a protest. Embassies demand answers.", era:["any"], war:null, when:{meter:"foreign",max:45},
      choices:[
        { t:"Release them immediately", fx:{army:-1,elite:-1,popular:2,treasury:0,stability:0,foreign:4,terror:-2}, log:"I let them go before the story grew.", scar:null, end:null, out:"The diplomatic damage is limited." },
        { t:"Charge them with espionage", fx:{army:1,elite:2,popular:-4,treasury:-1,stability:1,foreign:-6,terror:5}, log:"I turned a camera into a crime.", scar:{text:"Jailed a foreign journalist on fabricated charges.",cost:2}, end:null, out:"The case becomes an international scandal." },
        { t:"Deport them quietly", fx:{army:0,elite:1,popular:-1,treasury:0,stability:0,foreign:-2,terror:2}, log:"I removed the witness without a trial.", scar:null, end:null, out:"The journalist leaves. The footage remains." }
      ]},
    { id:"ev_power_plant", title:"Power Plant Failure", text:"The main power plant fails. The capital goes dark, and with it your authority.", era:["any"], war:null, when:{meter:"stability",max:35},
      choices:[
        { t:"Emergency repairs and transparent updates", fx:{army:0,elite:0,popular:4,treasury:-5,stability:3,foreign:1,terror:-1}, log:"I told the truth and paid for repairs.", scar:null, end:null, out:"Power returns in stages." },
        { t:"Ration electricity and enforce curfew", fx:{army:1,elite:1,popular:-4,treasury:-2,stability:2,foreign:-1,terror:4}, log:"I managed darkness with control.", scar:{text:"Used a blackout to impose curfews.",cost:1}, end:null, out:"The city is dark and quiet." },
        { t:"Blame sabotage by enemies", fx:{army:1,elite:1,popular:-2,treasury:0,stability:-1,foreign:-2,terror:3}, log:"I blamed shadows in the dark.", scar:null, end:null, out:"The claim buys little comfort." }
      ]},
    { id:"ev_veterans_protest", title:"Veterans Protest", text:"War veterans march for pensions and recognition. They know how to organize, and they are not afraid.", era:["any"], war:null, when:{meter:"army",max:50},
      choices:[
        { t:"Grant pensions and honors", fx:{army:2,elite:1,popular:5,treasury:-5,stability:2,foreign:0,terror:-1}, log:"I paid the debt we owed them.", scar:null, end:null, out:"The veterans go home with dignity." },
        { t:"Offer symbolic honors only", fx:{army:1,elite:1,popular:-2,treasury:-1,stability:0,foreign:0,terror:1}, log:"I gave them medals instead of money.", scar:null, end:null, out:"The applause is thin." },
        { t:"Break up the march", fx:{army:-2,elite:0,popular:-7,treasury:-1,stability:-3,foreign:-2,terror:5}, log:"I turned on the men who once served.", scar:{text:"Repressed a veterans protest.",cost:2}, end:{type:"overthrown",p:0.07,cause:"overthrown after alienating veterans"}, out:"The march ends in bitterness." }
      ]},
    { id:"ev_market_bomb", title:"Market Bombing", text:"A bomb explodes in a crowded market. Panic spreads faster than facts.", era:["any"], war:null, when:{meter:"stability",max:35},
      choices:[
        { t:"Visit survivors and fund recovery", fx:{army:0,elite:0,popular:4,treasury:-4,stability:2,foreign:1,terror:-1}, log:"I went to the smoke instead of hiding from it.", scar:null, end:null, out:"The response is human, not enough, but human." },
        { t:"Declare martial law in the district", fx:{army:3,elite:1,popular:-5,treasury:-2,stability:1,foreign:-2,terror:6}, log:"I answered terror with blanket control.", scar:{text:"Imposed martial law after a market bombing.",cost:2}, end:null, out:"The district locks down under fear." },
        { t:"Blame a minority group without evidence", fx:{army:1,elite:1,popular:-6,treasury:0,stability:-3,foreign:-3,terror:6}, log:"I chose a scapegoat before a suspect.", scar:{text:"Scapegoated a minority group after a bombing.",cost:3}, end:{type:"revolution",p:0.05,cause:"overthrown amid sectarian backlash"}, out:"Violence spreads beyond the market." }
      ]},
    { id:"ev_housing_evictions", title:"Forced Evictions", text:"A development project requires clearing a poor neighborhood. The bulldozers are ready.", era:["any"], war:null, when:null,
      choices:[
        { t:"Cancel the evictions", fx:{army:0,elite:-1,popular:4,treasury:-2,stability:1,foreign:0,terror:-1}, log:"I stopped the machines.", scar:null, end:null, out:"Families stay, the project stalls." },
        { t:"Evict with compensation", fx:{army:0,elite:2,popular:0,treasury:-4,stability:1,foreign:0,terror:1}, log:"I paid people to leave their homes.", scar:null, end:null, out:"The project moves, resentment lingers." },
        { t:"Evict by force", fx:{army:1,elite:2,popular:-7,treasury:-1,stability:-3,foreign:-2,terror:6}, log:"I sent bulldozers with guards.", scar:{text:"Ordered forced evictions for a state project.",cost:2}, end:null, out:"The neighborhood vanishes under dust." }
      ]},
    { id:"ev_dam_break", title:"Dam Failure", text:"A dam fails after years of neglected maintenance. Villages downstream are swept away.", era:["any"], war:null, when:null,
      choices:[
        { t:"Lead a national rescue effort", fx:{army:1,elite:0,popular:5,treasury:-6,stability:2,foreign:2,terror:-1}, log:"I put the state to work saving lives.", scar:null, end:null, out:"Rescue teams reach survivors in time for some." },
        { t:"Minimize reports and control the narrative", fx:{army:0,elite:1,popular:-5,treasury:0,stability:-2,foreign:-2,terror:3}, log:"I tried to control the flood on paper.", scar:{text:"Covered up negligence after a dam failure.",cost:2}, end:null, out:"The water recedes. The anger does not." },
        { t:"Blame local officials only", fx:{army:0,elite:1,popular:-2,treasury:-1,stability:-1,foreign:0,terror:2}, log:"I found someone small to blame for a huge failure.", scar:{text:"Deflected responsibility for a deadly dam failure.",cost:1}, end:null, out:"The public sees through it." }
      ]},
    { id:"ev_scientists_flee", title:"Brain Drain", text:"Scientists, doctors, and engineers are leaving the country. The future is boarding planes.", era:["mid","modern"], war:null, when:{meter:"terror",min:20},
      choices:[
        { t:"Offer incentives to stay", fx:{army:0,elite:1,popular:4,treasury:-4,stability:2,foreign:2,terror:-2}, log:"I tried to give talent a reason to remain.", scar:null, end:null, out:"Some stay, others keep packing." },
        { t:"Restrict exit permits", fx:{army:1,elite:0,popular:-5,treasury:-1,stability:-1,foreign:-4,terror:5}, log:"I made leaving harder than living here.", scar:{text:"Restricted emigration of professionals.",cost:2}, end:null, out:"The airports quiet down. Resentment grows." },
        { t:"Ignore the exodus", fx:{army:0,elite:0,popular:-2,treasury:0,stability:-2,foreign:-1,terror:0}, log:"I watched the skilled leave and called it temporary.", scar:null, end:null, out:"Hospitals and labs feel the absence." }
      ]},
    { id:"ev_coup_radio", title:"Midnight Broadcast", text:"A rebel faction captures a radio station and declares you deposed. For an hour, nobody knows who rules.", era:["any"], war:null, when:{meter:"stability",max:30},
      choices:[
        { t:"Retake the station by force", fx:{army:3,elite:0,popular:-3,treasury:-2,stability:-4,foreign:-2,terror:4}, log:"I took back the microphone with guns.", scar:{text:"Used force to suppress a rebel broadcast.",cost:1}, end:{type:"overthrown",p:0.12,cause:"overthrown after losing control of the capital"}, out:"The signal returns, damaged but yours." },
        { t:"Broadcast your own calm message", fx:{army:1,elite:2,popular:3,treasury:-1,stability:3,foreign:2,terror:-1}, log:"I answered panic with a steady voice.", scar:null, end:null, out:"The lie of your fall collapses." },
        { t:"Cut all broadcasts nationwide", fx:{army:1,elite:1,popular:-4,treasury:-1,stability:0,foreign:-3,terror:4}, log:"I silenced everything to silence them.", scar:{text:"Shut down national broadcasts during a coup scare.",cost:1}, end:null, out:"Silence creates its own rumors." }
      ]},
    { id:"ev_tax_revolt", title:"Tax Revolt", text:"Merchants and farmers refuse to pay taxes, calling your rule theft. The treasury empties.", era:["any"], war:null, when:{meter:"treasury",max:35},
      choices:[
        { t:"Negotiate lower rates temporarily", fx:{army:0,elite:2,popular:3,treasury:-3,stability:2,foreign:1,terror:-1}, log:"I took less to avoid losing everything.", scar:null, end:null, out:"Payments resume, grudgingly." },
        { t:"Seize assets from defaulters", fx:{army:2,elite:-2,popular:-5,treasury:4,stability:-2,foreign:-1,terror:5}, log:"I collected by force.", scar:{text:"Seized assets from tax resisters.",cost:1}, end:{type:"revolution",p:0.06,cause:"overthrown by a tax revolt"}, out:"The treasury recovers. The resentment deepens." },
        { t:"Offer amnesty for back taxes", fx:{army:0,elite:1,popular:2,treasury:-1,stability:2,foreign:0,terror:-1}, log:"I traded punishment for cash flow.", scar:null, end:null, out:"Money returns, slowly." }
      ]},
    { id:"ev_succession_rumor", title:"Succession Rumor", text:"Rumors spread that you are choosing a successor. Every ally becomes a rival.", era:["any"], war:null, when:{meter:"stability",max:45},
      choices:[
        { t:"Name a successor publicly", fx:{army:0,elite:2,popular:-1,treasury:0,stability:2,foreign:1,terror:0}, log:"I ended the guessing game.", scar:null, end:null, out:"The court adjusts to a new future." },
        { t:"Deny everything and punish rumor-mongers", fx:{army:1,elite:1,popular:-3,treasury:0,stability:-1,foreign:-1,terror:4}, log:"I made rumor a crime.", scar:{text:"Punished officials for succession rumors.",cost:1}, end:null, out:"The whispers go underground." },
        { t:"Keep everyone guessing", fx:{army:0,elite:-1,popular:0,treasury:0,stability:-2,foreign:0,terror:1}, log:"I let uncertainty protect me.", scar:null, end:null, out:"Rivals watch each other instead of you, for now." }
      ]},
    { id:"ev_military_accident", title:"Military Accident", text:"A military exercise goes wrong and shells hit a village. The army calls it an accident.", era:["any"], war:null, when:null,
      choices:[
        { t:"Apologize and compensate families", fx:{army:-1,elite:0,popular:4,treasury:-4,stability:2,foreign:1,terror:-1}, log:"I took responsibility before the anger hardened.", scar:null, end:null, out:"The apology cannot undo it, but it matters." },
        { t:"Cover it up", fx:{army:1,elite:1,popular:-5,treasury:0,stability:-2,foreign:-2,terror:4}, log:"I buried the truth under uniforms.", scar:{text:"Covered up a deadly military accident.",cost:2}, end:null, out:"Survivors know what they saw." },
        { t:"Discipline a low-ranking officer", fx:{army:0,elite:1,popular:-2,treasury:-1,stability:0,foreign:0,terror:2}, log:"I offered a small punishment for a large mistake.", scar:{text:"Scapegoated a junior officer for a military disaster.",cost:1}, end:null, out:"The army closes ranks." }
      ]},
    { id:"ev_cultural_ban", title:"Cultural Ban", text:"Advisors urge you to ban books, music, or languages associated with dissent.", era:["any"], war:null, when:{meter:"terror",min:20},
      choices:[
        { t:"Enforce the ban", fx:{army:1,elite:1,popular:-6,treasury:-1,stability:1,foreign:-3,terror:5}, log:"I outlawed culture to control memory.", scar:{text:"Banned cultural expression associated with dissent.",cost:2}, end:null, out:"The banned works become more precious." },
        { t:"Refuse the ban", fx:{army:0,elite:-1,popular:4,treasury:0,stability:1,foreign:2,terror:-2}, log:"I left the songs alone.", scar:null, end:null, out:"Artists breathe, critics still speak." },
        { t:"Censor selectively", fx:{army:1,elite:1,popular:-3,treasury:-1,stability:1,foreign:-1,terror:3}, log:"I allowed culture with a leash.", scar:{text:"Imposed selective cultural censorship.",cost:1}, end:null, out:"The line keeps moving." }
      ]},
    { id:"ev_prison_escape", title:"Prison Escape", text:"A prominent political prisoner escapes. The failure embarrasses your security apparatus.", era:["any"], war:null, when:{meter:"terror",min:20},
      choices:[
        { t:"Hunt them down quietly", fx:{army:1,elite:0,popular:-1,treasury:-2,stability:0,foreign:-1,terror:3}, log:"I sent men to fix the embarrassment.", scar:null, end:null, out:"The search spreads fear in the shadows." },
        { t:"Punish prison officials publicly", fx:{army:0,elite:1,popular:-1,treasury:0,stability:1,foreign:0,terror:2}, log:"I made the guards pay for the breach.", scar:null, end:null, out:"Discipline improves, morale drops." },
        { t:"Pretend it never happened", fx:{army:-1,elite:0,popular:-2,treasury:0,stability:-2,foreign:-2,terror:1}, log:"I denied the empty cell.", scar:null, end:null, out:"The escaped prisoner becomes a legend." }
      ]},
    { id:"ev_flood_aid_theft", title:"Aid Theft", text:"Relief supplies for flood victims are stolen by officials. The theft is filmed by a bystander.", era:["any"], war:null, when:null,
      choices:[
        { t:"Prosecute the officials publicly", fx:{army:0,elite:-2,popular:5,treasury:-1,stability:2,foreign:2,terror:-1}, log:"I punished the thieves where everyone could see.", scar:null, end:null, out:"Some trust returns." },
        { t:"Suppress the video and protect officials", fx:{army:0,elite:2,popular:-5,treasury:0,stability:-2,foreign:-2,terror:4}, log:"I protected my people instead of the victims.", scar:{text:"Covered up theft of disaster relief.",cost:2}, end:null, out:"The video still circulates." },
        { t:"Replace supplies quietly", fx:{army:0,elite:1,popular:2,treasury:-3,stability:1,foreign:0,terror:0}, log:"I fixed the damage without admitting the crime.", scar:null, end:null, out:"Victims get help, accountability does not." }
      ]},
    { id:"ev_arms_embargo", title:"Arms Embargo", text:"A foreign arms embargo leaves your military short of parts and ammunition.", era:["mid","modern"], war:null, when:{meter:"foreign",max:35},
      choices:[
        { t:"Develop domestic production", fx:{army:2,elite:1,popular:0,treasury:-5,stability:1,foreign:-1,terror:1}, log:"I tried to build what I could no longer buy.", scar:null, end:null, out:"The effort is costly but strategic." },
        { t:"Smuggle parts through intermediaries", fx:{army:3,elite:1,popular:-1,treasury:-3,stability:0,foreign:-3,terror:3}, log:"I found middlemen with no questions.", scar:{text:"Smuggled arms parts through shadow networks.",cost:1}, end:null, out:"The army stays supplied, barely." },
        { t:"Accept the limits and negotiate", fx:{army:-2,elite:0,popular:2,treasury:-1,stability:2,foreign:4,terror:-1}, log:"I traded military pride for diplomacy.", scar:null, end:null, out:"Relations improve, generals complain." }
      ]},
    { id:"ev_independence_day", title:"Independence Day", text:"The national holiday approaches. You can stage unity, or expose how divided the country is.", era:["any"], war:null, when:null,
      choices:[
        { t:"Hold a modest, inclusive ceremony", fx:{army:0,elite:1,popular:4,treasury:-2,stability:2,foreign:2,terror:-1}, log:"I chose a ceremony that felt like the country, not me.", scar:null, end:null, out:"The day passes with quiet dignity." },
        { t:"Stage a massive military parade", fx:{army:4,elite:2,popular:1,treasury:-5,stability:1,foreign:-1,terror:2}, log:"I put power on display.", scar:null, end:null, out:"The parade impresses and intimidates." },
        { t:"Ban gatherings due to security fears", fx:{army:1,elite:0,popular:-5,treasury:-1,stability:-2,foreign:-2,terror:4}, log:"I canceled the holiday in the name of safety.", scar:{text:"Banned public gatherings on a national holiday.",cost:1}, end:null, out:"The streets stay empty and bitter." }
      ]},
    { id:"ev_land_occupations", title:"Land Occupations", text:"Landless families occupy large estates. Landowners demand eviction; families demand justice.", era:["any"], war:null, when:{meter:"popular",max:45},
      choices:[
        { t:"Negotiate a land reform deal", fx:{army:0,elite:-2,popular:5,treasury:-3,stability:1,foreign:0,terror:0}, log:"I tried to turn occupation into policy.", scar:null, end:null, out:"A tense compromise takes shape." },
        { t:"Evict the families by force", fx:{army:2,elite:2,popular:-7,treasury:-1,stability:-3,foreign:-1,terror:5}, log:"I sent the state to defend property.", scar:{text:"Evicted landless families by force.",cost:2}, end:null, out:"The estates are cleared. The anger moves." },
        { t:"Support the occupations", fx:{army:0,elite:-5,popular:6,treasury:-2,stability:-2,foreign:-1,terror:3}, log:"I sided with the poor against the owners.", scar:{text:"Encouraged land seizures against landowners.",cost:1}, end:null, out:"The poor cheer. The elite prepares revenge." }
      ]},
    { id:"ev_bank_run", title:"Bank Run", text:"Rumors of insolvency trigger a bank run. Lines form before dawn.", era:["any"], war:null, when:{meter:"treasury",max:35},
      choices:[
        { t:"Guarantee deposits and freeze withdrawals", fx:{army:0,elite:1,popular:-2,treasury:-4,stability:2,foreign:1,terror:2}, log:"I stopped the bleeding by closing the wound.", scar:{text:"Froze bank withdrawals during a financial panic.",cost:1}, end:null, out:"The panic slows, trust does not return." },
        { t:"Let weak banks fail", fx:{army:0,elite:-2,popular:-4,treasury:2,stability:-3,foreign:-1,terror:0}, log:"I let the market take its victims.", scar:null, end:{type:"revolution",p:0.04,cause:"overthrown after economic collapse"}, out:"The system survives on paper. People lose everything." },
        { t:"Secure emergency foreign liquidity", fx:{army:0,elite:2,popular:-1,treasury:5,stability:1,foreign:3,terror:0}, log:"I borrowed confidence from abroad.", scar:{text:"Accepted emergency foreign financial control.",cost:1}, end:null, out:"The banks reopen, under watch." }
      ]},
    { id:"ev_secret_police_scandal", title:"Secret Police Scandal", text:"A defector leaks files showing the secret police surveilled judges, generals, and even your allies.", era:["any"], war:null, when:{meter:"terror",min:35},
      choices:[
        { t:"Admit limited abuses and reform", fx:{army:-1,elite:-2,popular:4,treasury:-2,stability:0,foreign:3,terror:-4}, log:"I sacrificed a piece of the machine to save the rest.", scar:null, end:null, out:"The reform is real but incomplete." },
        { t:"Deny and discredit the defector", fx:{army:1,elite:2,popular:-5,treasury:0,stability:-1,foreign:-3,terror:4}, log:"I attacked the messenger.", scar:{text:"Covered up secret police abuses after leaks.",cost:2}, end:null, out:"The files keep circulating." },
        { t:"Expand the secret police powers", fx:{army:2,elite:1,popular:-7,treasury:-2,stability:-1,foreign:-4,terror:8}, log:"I answered exposure with more darkness.", scar:{text:"Expanded secret police powers after a scandal.",cost:3}, end:{type:"overthrown",p:0.06,cause:"overthrown by insiders fearing the secret police"}, out:"The machine grows. Everyone feels watched." }
      ]},
    { id:"ev_port_explosion", title:"Port Explosion", text:"An explosion at the main port destroys food and fuel supplies. Accident or attack, the effect is the same.", era:["any"], war:null, when:null,
      choices:[
        { t:"Declare emergency and distribute reserves", fx:{army:1,elite:1,popular:3,treasury:-5,stability:2,foreign:1,terror:1}, log:"I opened reserves before panic took hold.", scar:null, end:null, out:"The shortage is harsh but managed." },
        { t:"Blame foreign saboteurs", fx:{army:1,elite:1,popular:-1,treasury:0,stability:-1,foreign:-4,terror:3}, log:"I pointed outward into the smoke.", scar:{text:"Used a port explosion to inflame foreign tensions.",cost:1}, end:null, out:"The crowd gets an enemy, not an explanation." },
        { t:"Militarize the port and ration goods", fx:{army:3,elite:1,popular:-4,treasury:-2,stability:1,foreign:-1,terror:5}, log:"I put guns around the ruins.", scar:{text:"Militarized disaster response at the port.",cost:1}, end:null, out:"Order returns. Prices do not." }
      ]},
    { id:"ev_peaceful_march", title:"Peaceful March", text:"A peaceful march crosses the capital with candles and photographs of the missing.", era:["any"], war:null, when:{meter:"terror",min:25},
      choices:[
        { t:"Let it proceed and meet families", fx:{army:-1,elite:-1,popular:5,treasury:-1,stability:2,foreign:3,terror:-3}, log:"I faced the candles instead of banning them.", scar:null, end:null, out:"The march ends peacefully, heavy with grief." },
        { t:"Block it with police lines", fx:{army:1,elite:1,popular:-5,treasury:-1,stability:-1,foreign:-2,terror:4}, log:"I stopped the candles with shields.", scar:{text:"Blocked a peaceful march by families of the missing.",cost:1}, end:null, out:"The march stops. The images travel." },
        { t:"Infiltrate and discredit organizers", fx:{army:1,elite:1,popular:-3,treasury:-1,stability:0,foreign:-1,terror:4}, log:"I tried to dirty what was clean.", scar:{text:"Infiltrated a peaceful victims march.",cost:1}, end:null, out:"The march loses shape, not meaning." }
      ]},
    { id:"ev_rival_tv", title:"Rival Broadcast", text:"A rival leader appears on foreign television calling for your resignation.", era:["any"], war:null, when:{meter:"popular",max:45},
      choices:[
        { t:"Ignore the broadcast", fx:{army:0,elite:0,popular:-1,treasury:0,stability:0,foreign:0,terror:0}, log:"I refused to answer a ghost.", scar:null, end:null, out:"The broadcast circulates anyway." },
        { t:"Jam foreign channels and denounce interference", fx:{army:1,elite:1,popular:-3,treasury:-1,stability:0,foreign:-3,terror:4}, log:"I tried to shut the window.", scar:{text:"Censored foreign broadcasts for political control.",cost:1}, end:null, out:"The signal dies. Curiosity grows." },
        { t:"Invite them back for dialogue under terms", fx:{army:-1,elite:1,popular:2,treasury:-1,stability:1,foreign:2,terror:-1}, log:"I offered a controlled return.", scar:null, end:null, out:"The gesture surprises supporters and opponents." }
      ]},
    { id:"ev_famine_relief_corruption", title:"Relief Theft Scandal", text:"An audit shows famine relief was stolen by officials close to you.", era:["any"], war:null, when:{meter:"popular",max:35},
      choices:[
        { t:"Prosecute everyone involved", fx:{army:0,elite:-3,popular:5,treasury:-2,stability:1,foreign:2,terror:-2}, log:"I cut into my own circle.", scar:null, end:null, out:"Justice is partial, but visible." },
        { t:"Bury the audit", fx:{army:0,elite:2,popular:-6,treasury:0,stability:-2,foreign:-3,terror:5}, log:"I protected thieves because they were mine.", scar:{text:"Buried evidence of famine relief theft.",cost:2}, end:{type:"revolution",p:0.05,cause:"overthrown after famine relief corruption was exposed"}, out:"The audit leaks anyway." },
        { t:"Blame a few low officials", fx:{army:0,elite:0,popular:-2,treasury:-1,stability:0,foreign:0,terror:2}, log:"I offered small names for a big crime.", scar:{text:"Scapegoated minor officials for relief theft.",cost:1}, end:null, out:"Nobody believes the story is complete." }
      ]},
    { id:"ev_train_strike", title:"Rail Strike", text:"Rail workers strike, freezing movement of food and coal. Winter makes it deadly.", era:["any"], war:null, when:{meter:"stability",max:40},
      choices:[
        { t:"Meet core demands", fx:{army:0,elite:-1,popular:4,treasury:-4,stability:3,foreign:1,terror:-1}, log:"I paid to keep the country moving.", scar:null, end:null, out:"Trains run again." },
        { t:"Criminalize the strike", fx:{army:2,elite:1,popular:-7,treasury:-1,stability:-3,foreign:-2,terror:6}, log:"I treated a strike like sabotage.", scar:{text:"Criminalized a rail strike during a crisis.",cost:2}, end:{type:"revolution",p:0.06,cause:"overthrown after criminalizing a rail strike"}, out:"The lines stay still, anger moves." },
        { t:"Use military drivers", fx:{army:3,elite:1,popular:-4,treasury:-3,stability:-1,foreign:0,terror:3}, log:"I put soldiers in the cabs.", scar:{text:"Militarized rail transport during a strike.",cost:1}, end:null, out:"Some trains move under armed guard." }
      ]},

  ];

  const ENDINGS = {
    overthrown: [
      { title:"Overthrown by Force", text:"The gates fell before dawn. The same officers, party men, or guards who once saluted you now controlled the radios and the roads. Your rule ended not as a theory, but as a transfer of force." },
      { title:"The Palace Emptied", text:"Your allies vanished one by one, and by the time the soldiers reached your office the orders no longer carried your name. Power left you the way it arrived: through people who decided you were no longer useful." },
      { title:"Seized in the Capital", text:"The capital changed hands in hours. Some called it restoration, others called it another coup. What remained clear was the cost paid by civilians caught between rival claims to authority." }
    ],
    revolution: [
      { title:"Swept Away by the Crowd", text:"The crowds you dismissed as noise became a force you could not command. When the streets finally broke through, your decrees, speeches, and threats had no one left to enforce them." },
      { title:"The People Broke Through", text:"Years of fear, hunger, and humiliation gathered into a single uprising. Your regime fell to people who had been told to wait, obey, and endure until they refused." },
      { title:"No More Fear", text:"The revolution did not erase the damage your rule had done. It ended your power, but the prisons, graves, and broken institutions remained as evidence of what fear had built." }
    ],
    invaded: [
      { title:"The Borders Collapsed", text:"Foreign forces crossed the border and your promises of strength collapsed with it. War exposed how much of your power depended on fear, and how little on loyalty." },
      { title:"Occupation", text:"The capital fell under foreign control. Whether people called it liberation, conquest, or punishment, your rule ended in the ruins of a war you could not contain." },
      { title:"Defeated at the Gates", text:"Your final orders were swallowed by gunfire and retreat. The invasion ended your regime, but the heaviest price was paid by civilians whose lives had become part of your strategy." }
    ],
    assassinated: [
      { title:"Killed by a Close Hand", text:"The violence you normalized eventually found you. An assassin's bullet, bomb, or blade ended your rule in an instant, leaving behind a country shaped by the fear you had cultivated." },
      { title:"The Final Attack", text:"You survived plots, purges, and rumors until you did not. Your death solved nothing by itself; it only exposed how fragile a regime built on enemies can become." },
      { title:"A Violent End", text:"The attack was sudden, but not unimaginable. In a system where life had been made cheap for others, your own end arrived with the same brutality." }
    ],
    died: [
      { title:"Death in Office", text:"You died still holding power, leaving behind decrees, prisons, and unfinished wars. The state you built carried your habits forward, even before anyone chose your successor." },
      { title:"The Chair Became Empty", text:"Illness ended your rule where enemies could not. Your death closed a chapter, but it did not repair the institutions and lives bent around your will." },
      { title:"A Quiet End, A Heavy Record", text:"Your body failed before your grip on power did. The silence after your death was not peace; it was the country taking stock of what your rule had cost." }
    ],
    retired: [
      { title:"Stepped Down", text:"You left office alive, which is rarer than you made it seem. Retirement did not cleanse the record: the laws, scars, and silences of your years in power remained behind you." },
      { title:"A Controlled Exit", text:"You chose to leave before the palace, the streets, or the army chose for you. The transition was quieter than most, but quiet is not the same as justice." },
      { title:"The Long Shadow", text:"You walked away from power, but power did not walk away from the country. Your legacy lived on in the people who benefited, the people who obeyed, and the people who never recovered." }
    ],
    exile: [
      { title:"Flight into Exile", text:"You crossed the border with whatever loyalty and wealth you could carry. Behind you remained a country forced to live with the consequences of the regime you left unfinished." },
      { title:"The Road Out", text:"Exile saved your life, not your legacy. From afar, your name became an argument: to some a fallen leader, to others a reminder of fear and loss." },
      { title:"Alive, Elsewhere", text:"You escaped the final reckoning, but not the record. In exile, comfort could not erase the memory of the people who had no road out." }
    ],
    trial: [
      { title:"Judgment", text:"The court read the charges in a plain room, without banners or applause. For once, the state spoke in the language of evidence, and your power could not answer back." },
      { title:"The Record on Trial", text:"You were forced to hear your rule described as acts, dates, and victims. The trial did not undo the damage, but it refused to let it disappear into silence." },
      { title:"Accounted For", text:"The verdict mattered less than the reckoning. A court placed your decisions in the public record, where they could no longer hide behind necessity or fear." }
    ]
  };

  const FATES = [
    { id:"fate_natural", text:"{name} died in office of natural causes, leaving the succession uncertain." },
    { id:"fate_illness", text:"{name} fell ill over months and died before naming a clear successor." },
    { id:"fate_accident", text:"{name} was killed in an accident, and the official story never satisfied everyone." },
    { id:"fate_heart", text:"{name} suffered a sudden heart failure during a public ceremony." },
    { id:"fate_poison", text:"{name} died after a suspected poisoning, though no proof ever became public." },
    { id:"fate_assassinated", text:"{name} was assassinated by attackers who were never fully identified." },
    { id:"fate_coup", text:"{name} was removed in a military coup and held incommunicado." },
    { id:"fate_overthrown", text:"{name} was overthrown by senior officials after losing the army's support." },
    { id:"fate_revolt", text:"{name} was forced from power by a popular revolt that spread faster than the security forces could contain it." },
    { id:"fate_trial", text:"{name} was arrested, tried by a new authority, and removed from public life." },
    { id:"fate_exile", text:"{name} fled into exile under cover of night with a small circle of loyalists." },
    { id:"fate_prison", text:"{name} was imprisoned after the old guard turned against him." },
    { id:"fate_resigned", text:"{name} resigned under pressure and disappeared from politics." },
    { id:"fate_disappeared", text:"{name} vanished during a crisis, and no confirmed account of his fate emerged." },
    { id:"fate_house_arrest", text:"{name} was placed under house arrest while rivals divided the state." },
    { id:"fate_killed_guard", text:"{name} was killed during a failed arrest by his own guards." },
    { id:"fate_foreign_pressure", text:"{name} stepped down after foreign pressure made his position untenable." },
    { id:"fate_civil_war", text:"{name} was killed while fleeing as the country slid into civil conflict." }
  ];

  const NAMES = {
    first: [
      "Adrian","Aleksar","Amir","Anton","Arman","Bastien","Bruno","Camilo","Darius","Emil",
      "Farid","Felix","Goran","Hassan","Idris","Ivan","Jamal","Karim","Levon","Luca",
      "Marek","Mateo","Mikhail","Nadir","Nikolai","Omar","Pavel","Rafael","Rami","Samir",
      "Sergio","Tariq","Tomas","Viktor","Yusuf","Zahir","Hector","Julian","Roman","Stefan"
    ],
    last: [
      "Ardent","Beltran","Corvin","Daru","Eskar","Ferran","Gavril","Hadad","Ibarra","Jovan",
      "Kade","Lazaro","Marek","Navarro","Orlov","Petren","Quint","Radev","Salek","Tarlan",
      "Umarov","Varek","Wexler","Yashin","Zoric","Brenner","Castel","Delmar","Kostin","Morel",
      "Sable","Voss","Khalin","Mercer","Rostov","Dain","Varela","Soren","Malik","Graves"
    ],
    titles: {
      dictatorship: "Supreme Leader",
      "one-party": "Party Chairman",
      junta: "Chairman of the Junta",
      monarchy: "Sovereign",
      authoritarian: "National Leader"
    }
  };

  const LEGACY = {
    tiers: [
      { min: 0, title: "Ruined Legacy", text: "Your rule left behind broken institutions, deep fear, and wounds that outlasted your name. Whatever order you claimed to build was paid for by others." },
      { min: 20, title: "Feared Ruler", text: "You held power through pressure and punishment. Some remembered stability, but many more remembered what it cost to speak, dissent, or simply live." },
      { min: 40, title: "Hard-Handed Leader", text: "Your time in power brought moments of control and moments of damage. The record is mixed, but the scars are impossible to ignore." },
      { min: 60, title: "Controlling Statesman", text: "You kept the state together and avoided the worst collapse, but your methods narrowed public life and left a heavy civic debt." },
      { min: 80, title: "Enduring Strongman", text: "You lasted, shaped institutions, and left a clear mark on the country. Even your achievements carry the shadow of the choices that secured them." },
      { min: 95, title: "Calculated Survivor", text: "You navigated crisis after crisis and preserved your rule with unusual skill. Yet survival is not absolution, and the human cost remains part of the record." }
    ],
    note: "This legacy remembers the human cost of power: fear, loss, silence, and the lives changed by every decree."
  };

  window.FL_DICT_DATA = { PATHS, DECREES, EVENTS, ENDINGS, FATES, NAMES, LEGACY };
})();
