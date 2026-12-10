/* career-events-pro-data2.js: life-around-the-career events for the big packs
 * (nba, nfl, futbol, track, xc, indie, producer, model, chess, wallstreet).
 * Own seasons, results and retirement live in their own packs; these are the
 * agents, money, family, media, coaches and rehab decisions around the job.
 * Format: { t, i: emoji code (emoji/<i>.png), d, min?, max?: level gate,
 *   c: [[label, fx, log, chance?, failFx?, failLog?]] }
 * fx: m money, h happiness, he health, s smarts, l looks, rep (sports packs'
 * fame), fame (state.art.fame). Loaded by career-events-pro.js. */
(() => {
  "use strict";
  window.FL_PRO_EVENTS = Object.assign(window.FL_PRO_EVENTS || {}, {
    nba: [
      { t: "The Summer Circuit", i: "1f3c0", max: 1, d: "A traveling summer team wants me for twenty games in six weeks. My high school coach says the mileage will wear out my knees and my grades are already slipping.", c: [
        ["Play the circuit and chase the scouts", { m: 800, rep: 4, h: -2, he: -2 }, "I played the circuit and a college scout wrote my name down.", 0.65, { m: 800, rep: -2, h: -2, he: -3 }, "I played the circuit, my knees swelled, and the scouts watched someone else."],
        ["Stay with my school team and keep my grades", { m: 0, rep: 1, s: 3, h: 2 }, "I stayed home, kept my grades, and finished the season healthy."],
        ["Play half the circuit and train with my coach", { m: 400, rep: 2, he: -1, h: 1 }, "I split the summer and nobody was happy, but I stayed in shape.", 0.7, { m: 400, rep: 0, h: -1, he: -1 }, "I split the summer and got worse at both."],
      ] },
      { t: "The Booster's Envelope", i: "1f4b5", max: 1, d: "A man who owns three car dealerships slides an envelope across the table and says it is for my family. He wants me to sign with the school he loves.", c: [
        ["Take the envelope and say nothing", { m: 1500, rep: -2, h: -1 }, "I took the envelope and my family paid the rent that month."],
        ["Turn it in to the school", { m: 0, rep: 5, h: 2 }, "I turned the envelope in and the school opened an investigation.", 0.7, { m: 0, rep: -3, h: -2 }, "I reported it and the dealer told everyone I tried to shake him down."],
        ["Leave it on the table and walk out", { m: 0, rep: 2, h: 1 }, "I walked out without the money and without a story."],
      ] },
      { t: "The Fifth Visit", i: "1f3eb", max: 1, d: "I have one official visit left and three schools calling. The smallest one has the coach who taught me to shoot; the biggest one has the cameras.", c: [
        ["Take the visit to the big school", { m: 500, rep: 5, h: -1 }, "I took the visit and the arena was louder than anything I knew.", 0.6, { m: 500, rep: -2, h: -2 }, "I took the visit and spent the weekend on the bench of a scrimmage."],
        ["Choose the coach who knows my game", { m: 200, rep: 2, h: 3, s: 2 }, "I chose the small school and the coach who had watched me for two years."],
        ["Stay home and let the phone ring", { m: 0, rep: -1, h: 2 }, "I stayed home and let the phone ring until it stopped."],
      ] },
      { t: "One and Done", i: "1f3e2", min: 1, max: 1, d: "My college coach wants four years. My family wants the money now. The scouts say I am a late first-round pick if I leave this spring.", c: [
        ["Declare for the draft", { m: 1800, rep: 6, h: -2 }, "I declared and the scouts moved me up a round.", 0.55, { m: 800, rep: -5, h: -3 }, "I declared, went undrafted, and had no school to go back to."],
        ["Stay four years and build the resume", { m: 500, rep: 2, s: 3, h: 2 }, "I stayed and became the player the offense ran through."],
        ["Test the waters and return", { m: 300, rep: 3, h: -1 }, "I tested the waters and came back with a list of things to fix.", 0.7, { m: 0, rep: -2, h: -2 }, "I tested the waters, got a bad report, and the locker room read it."],
      ] },
      { t: "The Tutor's Essay", i: "1f4dd", min: 1, max: 1, d: "I am two credits short of eligible and the team tutor offers to write the paper for me. The professor never reads them closely.", c: [
        ["Let her write it", { m: 0, rep: 3, h: -1, s: -2 }, "I handed in her paper and played on Saturday.", 0.6, { m: 0, rep: -8, h: -4, s: -2 }, "The professor recognized the writing and the athletic department opened a case."],
        ["Write it myself in two nights", { m: 0, s: 5, h: -3, he: -2 }, "I wrote it myself on no sleep and passed by two points.", 0.75, { m: 0, s: 2, h: -2, rep: -2 }, "I wrote it myself and missed eligibility by a point."],
        ["Take an incomplete and miss the game", { m: 0, rep: -2, s: 3, h: 2 }, "I took the incomplete and watched the game from the library."],
      ] },
      { t: "The Runner's Loan", i: "1f4b8", min: 2, d: "An agent I have never signed with offers my mother a loan against my first contract. He only wants a handshake that I will let him represent me.", c: [
        ["Take the loan and sign with him", { m: 90000, rep: 2, h: -2 }, "I took the loan and signed with a man I barely knew.", 0.6, { m: 20000, rep: -6, h: -3 }, "I took the loan, fired him, and he kept a third of my first check."],
        ["Take the loan and sign with a real agent", { m: 40000, rep: -4, h: -3 }, "I took the money, signed with a licensed agent, and lost a friend."],
        ["Refuse the loan", { m: 0, rep: 3, h: 1 }, "I told my mother no and we got by on my scholarship money."],
      ] },
      { t: "The Rookie Deal", i: "1f4dd", min: 2, d: "The team offers a four-year deal with the last two years unguaranteed. My agent wants me to bet on myself with a short contract.", c: [
        ["Take the long deal", { m: 1800000, rep: 2, h: 2 }, "I signed the long deal and my family stopped worrying."],
        ["Bet on yourself with a short deal", { m: 900000, rep: 6, h: -2 }, "I signed short and played for the next contract.", 0.5, { m: 300000, rep: -5, h: -4, he: -3 }, "I signed short, got hurt, and the market forgot me."],
        ["Sign long but demand a trade kicker", { m: 1600000, rep: 4, h: -1 }, "I got the kicker and the team grumbled through camp."],
      ] },
      { t: "The House for the Family", i: "1f3e0", min: 2, d: "My mother wants a house, my cousin wants a recording studio, and my uncle has a business plan on a napkin. My first big check clears Friday.", c: [
        ["Buy the house and nothing else", { m: -180000, h: 4, rep: 1 }, "I bought my mother a house and told the rest of them no."],
        ["Fund all of it", { m: -350000, h: -4, rep: 2 }, "I funded all of it and became the family bank.", 0.5, { m: -350000, h: -6, rep: -3 }, "I funded all of it and the business plan lasted four months."],
        ["Put the money in a trust and pay myself a salary", { m: -100000, h: 2, s: 3 }, "I set up a trust, paid myself a salary, and the cousins stopped calling."],
      ] },
      { t: "The Restaurant", i: "1f37d-fe0f", min: 2, d: "A friend from the old neighborhood wants my name and my money in a restaurant. He has the recipes, the location, and no numbers.", c: [
        ["Invest big and put your name on the door", { m: -220000, rep: 2, h: -1 }, "I put my money and my name on the door.", 0.4, { m: -220000, rep: -5, h: -3 }, "The restaurant closed in a year and the papers ran a photo of the empty room."],
        ["Invest small and stay quiet", { m: -60000, h: 1 }, "I put in a little money and no name."],
        ["Say no and pay for his business course", { m: -15000, h: 4, s: 2 }, "I paid for the course and kept my money."],
      ] },
      { t: "Load Management", i: "1f6cf-fe0f", min: 2, d: "The team wants me to sit out a nationally televised game to rest my knee. The sponsor paying me wants me on the floor. The trainers say one wrong landing ends my season.", c: [
        ["Sit and protect the knee", { m: -40000, rep: -3, h: 3, he: 4 }, "I sat and my knee thanked me; the sponsor did not."],
        ["Play and take the risk", { m: 60000, rep: 5, he: -5, h: -1 }, "I played, we won, and my knee needed draining after.", 0.55, { m: 20000, rep: -2, he: -8, h: -3 }, "I played, landed wrong, and the season ended in the second quarter."],
        ["Play limited minutes and say why", { m: 0, rep: 2, he: 1, h: 1 }, "I played twelve minutes and both sides got half a loaf."],
      ] },
      { t: "The Trade Request", i: "1f4e3", min: 2, d: "My agent says the team will trade me if I ask out loud. The city loves me, my kids are in school here, and the coach has stopped calling my number.", c: [
        ["Ask for the trade", { m: 120000, rep: 3, h: -3 }, "I asked out and got moved to a team that wanted me.", 0.6, { m: 0, rep: -6, h: -4 }, "I asked out and the team kept me, and the fans heard about it."],
        ["Stay and fight for minutes", { m: 40000, rep: 5, h: 1 }, "I stayed and won my minutes back in practice."],
        ["Leak it to the press and force their hand", { m: 60000, rep: -4, h: -2 }, "I leaked it and the front office hated me for it.", 0.5, { m: 0, rep: -8, h: -4 }, "The leak traced back to me and the locker room turned."],
      ] },
      { t: "The Old Photograph", i: "1f4f7", min: 2, d: "A magazine found a photograph from my freshman year, a party, a gesture I barely remember. They want to run it with a quote I never gave.", c: [
        ["Apologize before it prints", { m: 0, rep: 4, h: -1 }, "I apologized first and the story lost its teeth.", 0.75, { m: 0, rep: -4, h: -3 }, "I apologized and the magazine printed it anyway with a worse headline."],
        ["Fight it with lawyers", { m: -30000, rep: 2, h: -2 }, "I sent a letter and the magazine backed off the quote.", 0.6, { m: -30000, rep: -6, h: -3 }, "The lawyers made it a bigger story."],
        ["Ignore it and let the season answer", { m: 0, rep: 1, h: 2 }, "I said nothing and the story died in a week."],
      ] },
      { t: "The Knee, Again", i: "1f9bb", min: 2, d: "The cartilage is gone and the surgeon offers two roads: rebuild it and miss a year, or clean it out and play through pain for maybe two more seasons.", c: [
        ["Rebuild it and miss the year", { m: -60000, he: 8, h: -3, rep: -2 }, "I had the rebuild and spent the year in the pool."],
        ["Clean it out and play", { m: 90000, he: -6, h: 1, rep: 3 }, "I played through it and made the playoffs.", 0.5, { m: -20000, he: -8, rep: -4, h: -3 }, "I played through it and the knee gave out in March."],
        ["Get a second opinion abroad", { m: -25000, he: 3, s: 2, h: 1 }, "I flew for a second opinion and it changed the plan.", 0.7, { m: -25000, he: -2, h: -1 }, "The second opinion cost money and told me nothing new."],
      ] },
      { t: "The Shoe Deal", i: "1f45f", min: 2, d: "A shoe company offers real money but wants an exclusivity clause: their shoes every game, their camps every summer, and no political opinions in public.", c: [
        ["Sign all of it", { m: 900000, rep: 3, h: -2 }, "I signed and the money was life-changing."],
        ["Sign half and keep my voice", { m: 500000, rep: 5, h: 2 }, "I got them to drop the camp clause and kept my voice."],
        ["Walk away", { m: 0, rep: 6, h: 3 }, "I walked away and wore what I wanted.", 0.6, { m: 0, rep: 2, h: -1 }, "I walked away and the company signed my rival instead."],
      ] },
      { t: "The Last Contract", i: "1f3d6-fe0f", min: 2, d: "I am thirty-six, the knees are loud, and the team offers one more year at the minimum. A team overseas offers double and a house by the sea.", c: [
        ["Take the minimum and stay", { m: 320000, rep: 3, h: 2 }, "I stayed, played a smaller role, and finished where I started."],
        ["Go overseas", { m: 700000, rep: -1, h: 3, he: -2 }, "I took the overseas money and learned a new league at thirty-six."],
        ["Retire and take the front-office job", { m: 150000, rep: 5, h: 4 }, "I retired and the team handed me a desk."],
      ] },
    ],
    nfl: [
      { t: "Two-Way Friday", i: "1f3c8", max: 1, d: "My coach wants me at running back, safety, and both return teams on Friday nights. The trainer says a body that takes that many hits at seventeen does not forgive it.", c: [
        ["Play every snap", { m: 0, rep: 5, h: -2, he: -3 }, "I played every snap and we won by a field goal.", 0.6, { m: 0, rep: 2, he: -6, h: -3 }, "I played every snap and left the field on a cart."],
        ["Pick one side of the ball", { m: 0, rep: 2, he: 3, h: 2 }, "I picked defense and became good at one thing."],
        ["Tell the coach to play the younger kids", { m: 0, rep: 1, h: 3, s: 2 }, "I gave up carries to the sophomores and the room respected it."],
      ] },
      { t: "The Official Visit", i: "1f3eb", max: 1, d: "The host player at my official visit has a car, a watch, and a wallet full of cash. He says nobody gets in trouble and the coaches look the other way.", c: [
        ["Take the ride and the night out", { m: 600, rep: 2, h: 2 }, "I had the night of my life and signed with the school.", 0.55, { m: 0, rep: -6, h: -3 }, "The school heard about the night and my recruitment fell apart."],
        ["Go back to the hotel early", { m: 0, rep: 3, s: 2, h: 1 }, "I went to bed early and the host called me boring."],
        ["Report the host to the school", { m: 0, rep: 4, h: -2 }, "I reported him and the school opened a file nobody wanted."],
      ] },
      { t: "The Eligibility Scare", i: "1f4cb", min: 1, max: 1, d: "The registrar says one of my summer-school credits never transferred. Without it I am ineligible for the opener, and the opener is the only game the scouts are coming to.", c: [
        ["Appeal and sit the opener", { m: 0, rep: -1, s: 4, h: -1 }, "I appealed, sat the opener, and got the credit in October.", 0.7, { m: 0, rep: -4, s: 2, h: -3 }, "The appeal failed and I lost half the season."],
        ["Take a heavier course load and play", { m: 0, rep: 4, s: 2, h: -3, he: -2 }, "I carried twenty-one credits and played every game.", 0.5, { m: 0, rep: 1, s: 1, h: -4, he: -3 }, "I carried the load and my body and grades both dipped."],
        ["Ask the coach to redshirt me", { m: 0, rep: -2, h: 2, s: 2 }, "I took the redshirt year and got my academics straight."],
      ] },
      { t: "The Playbook", i: "1f4d4", min: 1, max: 1, d: "I left the team playbook on a table in the union. A kid from a rival school offers to give it back for two hundred dollars and a promise I never tell the coaches.", c: [
        ["Pay him and keep it quiet", { m: -200, rep: -3, h: -2 }, "I paid him and told nobody.", 0.65, { m: -200, rep: -8, h: -4 }, "He took the money and told his whole campus."],
        ["Tell the coach immediately", { m: 0, rep: 5, h: -1 }, "I told the coach and he changed every signal that week."],
        ["Lie and say it was stolen", { m: 0, rep: -4, h: 1 }, "I said it was stolen and the coach believed me, mostly."],
      ] },
      { t: "The Concussion", i: "1f9e0", min: 1, max: 1, d: "I saw stars on the second-quarter hit and the trainer asks me to count backwards from ten. It is rivalry week and the whole town is in the stands.", c: [
        ["Tell the truth and come out", { m: 0, rep: 1, he: 5, h: -2 }, "I came out and watched the second half from the locker room."],
        ["Hide it and finish the game", { m: 0, rep: 4, he: -7, h: 1 }, "I finished the game and did not remember the fourth quarter.", 0.5, { m: 0, rep: -2, he: -9, h: -4 }, "I finished the game and woke up in a hospital bed."],
        ["Hide it, finish, and tell the doctor after", { m: 0, rep: 2, he: -3, s: 2 }, "I played, then told the doctor after the final whistle."],
      ] },
      { t: "The Agent's Advance", i: "1f4b8", min: 2, d: "The agent I want to sign with offers a monthly allowance now against my signing bonus later. No paper, just an understanding.", c: [
        ["Take the allowance", { m: 60000, rep: 2, h: 1 }, "I took the money and signed with him in the spring.", 0.6, { m: 20000, rep: -5, h: -2 }, "I took the money and he signed three other guys and forgot me."],
        ["Sign a real contract with another agent", { m: 0, rep: 3, h: 2 }, "I signed with a stranger who had a license and an office."],
        ["Borrow from a bank against the future", { m: 100000, rep: -2, s: 2, h: -1 }, "I borrowed from a bank and kept every agent at arm's length."],
      ] },
      { t: "The Holdout", i: "23f3", min: 2, d: "I am the best player on a bad team and my contract is three years old. Training camp starts Monday and my agent says stay home.", c: [
        ["Hold out", { m: 400000, rep: 4, h: -2 }, "I held out and they paid me.", 0.5, { m: -60000, rep: -5, h: -3 }, "I held out, they fined me, and I reported in week three."],
        ["Report and play it out", { m: 120000, rep: 3, h: 2 }, "I reported and let my play do the talking."],
        ["Report and ask for a trade privately", { m: 180000, rep: 5, h: -1 }, "I reported and asked for a trade behind closed doors.", 0.6, { m: 60000, rep: -2, h: -2 }, "I asked quietly and the front office leaked it."],
      ] },
      { t: "Family on the Payroll", i: "1f468-200d-1f467", min: 2, d: "My brother wants a job on my training staff. He has no training, a temper, and my mother on his side.", c: [
        ["Give him the job", { m: -50000, rep: -2, h: 2 }, "I put him on the payroll and he was gone by November."],
        ["Pay for his schooling instead", { m: -30000, h: 4, s: 2 }, "I paid for the certification and he never finished it."],
        ["Say no and let it be awkward", { m: 0, rep: 2, h: -2 }, "I said no and Thanksgiving was quiet.", 0.7, { m: 0, rep: -1, h: -4 }, "I said no and he told the family I forgot where I came from."],
      ] },
      { t: "The Position Switch", i: "1f4ca", min: 2, d: "The new coach wants me to move from the position I have played since I was nine. The man in front of me is younger and faster and the money is the same either way.", c: [
        ["Make the switch", { m: 40000, rep: 4, h: -2 }, "I learned a new position at twenty-seven and kept my job.", 0.6, { m: 0, rep: -4, h: -3 }, "I could not learn it in time and lost the job anyway."],
        ["Refuse and fight for my spot", { m: 60000, rep: 5, h: -1 }, "I refused and beat him out in camp.", 0.5, { m: -20000, rep: -5, h: -3 }, "I refused, lost the battle, and spent the year on the bench."],
        ["Ask for a trade to a team that needs my position", { m: 80000, rep: 2, h: 1 }, "I asked out and landed somewhere that wanted me.", 0.6, { m: 20000, rep: -3, h: -2 }, "No one traded for me and the coach knew I asked."],
      ] },
      { t: "The Statement", i: "1f4e3", min: 2, d: "A reporter asks me about a killing in my hometown, the kind that never makes the news outside it. The team's owner would rather I talk about the game.", c: [
        ["Speak and wear the name on my cleats", { m: -40000, rep: 7, h: 2 }, "I said his name on camera and the town heard it.", 0.6, { m: -60000, rep: -4, h: -3 }, "I spoke and the owner fined me for the cleats."],
        ["Answer only about football", { m: 30000, rep: 2, h: -2 }, "I talked about the game and hated myself a little."],
        ["Organize the team to speak together", { m: -20000, rep: 9, h: 3 }, "I got twelve teammates to stand with me.", 0.55, { m: -20000, rep: 3, h: -2 }, "Three teammates backed out and the story became about the split."],
      ] },
      { t: "The Painkiller", i: "1f48a", min: 2, d: "The team doctor will inject my shoulder before every game so I can play. He says everyone does it. My own doctor says the joint will be gone by forty.", c: [
        ["Take the injections and play", { m: 90000, rep: 4, he: -7, h: 1 }, "I played every week and did not feel my shoulder until February."],
        ["Play only when it matters most", { m: 30000, rep: 2, he: -3, h: 2 }, "I picked my games and the coaches noticed."],
        ["Refuse and go on injured reserve", { m: -40000, rep: -3, he: 7, h: 1 }, "I went on the list and came back in December with a real shoulder."],
      ] },
      { t: "The Backup", i: "1f464", min: 2, d: "The rookie they drafted behind me is faster, cheaper, and the owner's favorite. The coach says it is an open competition and the press has already picked a winner.", c: [
        ["Mentor him and keep the job", { m: 40000, rep: 6, h: 3 }, "I taught him the offense and still started.", 0.55, { m: 0, rep: -3, h: -3 }, "I taught him everything and he took the job in October."],
        ["Freeze him out", { m: 20000, rep: -4, h: 1 }, "I would not help him and the room felt it."],
        ["Ask to be traded to a team without a rookie", { m: 90000, rep: 2, h: -1 }, "I asked out and got a fresh start.", 0.6, { m: 20000, rep: -4, h: -2 }, "Nobody wanted my contract and I stayed to watch him play."],
      ] },
      { t: "The Foundation", i: "1f3e5", min: 2, d: "My foundation's director wants to host a gala that costs more than it raises. My accountant wants me to close the whole thing and stop the bleeding.", c: [
        ["Throw the gala", { m: -80000, rep: 6, h: 2 }, "The gala raised less than it cost but the room was full of people who wrote checks later.", 0.5, { m: -80000, rep: -3, h: -3 }, "The gala lost money and the paper called it a party."],
        ["Close it and give to a shelter directly", { m: -30000, rep: 3, h: 4 }, "I closed it and wrote a check to a shelter that already knew what it was doing."],
        ["Hire a real director and cut the overhead", { m: -50000, rep: 5, h: 1, s: 2 }, "I hired someone who ran it like a business."],
      ] },
      { t: "The Restructure", i: "1f4dd", min: 2, d: "The team is over the cap and asks me to move money into a later year so they can sign a left tackle. My agent says it protects nobody but me if I get hurt.", c: [
        ["Restructure and help the team", { m: -100000, rep: 6, h: 2 }, "I moved the money and they signed the tackle."],
        ["Refuse and take every dollar now", { m: 200000, rep: -3, h: 1 }, "I took the money and the line got worse."],
        ["Restructure only if they guarantee next year", { m: 50000, rep: 4, h: 3 }, "I signed the restructure with a guarantee and slept fine."],
      ] },
      { t: "The Last Season", i: "1f3d6-fe0f", min: 2, d: "The body says one more year at most. A network offers a seat on the pregame show, and my old high school offers a coaching job that pays almost nothing.", c: [
        ["Take the network job", { m: 160000, rep: 4, h: 3 }, "I took the camera job and stayed close to the game."],
        ["Take the high school job", { m: 20000, rep: 6, h: 5 }, "I went back to the field where I started."],
        ["Play one more year", { m: 220000, rep: 3, he: -5, h: -1 }, "I played one more and it hurt every Monday.", 0.55, { m: 60000, rep: -2, he: -8, h: -3 }, "I played one more and finished it on crutches."],
      ] },
    ],
    futbol: [
      { t: "The Academy Letter", i: "26bd", max: 1, d: "A big club's academy writes to my parents: a place in their residence, away from home, starting at fourteen. The local school says I could still make the first team here.", c: [
        ["Go to the academy", { m: 0, rep: 5, h: -2, s: 2 }, "I left home at fourteen and learned the game at a different speed.", 0.6, { m: 0, rep: -2, h: -4, he: -2 }, "I went and was cut in eighteen months, half a country from home."],
        ["Stay and finish school", { m: 0, rep: 1, s: 4, h: 3 }, "I stayed, finished school, and played for the town."],
        ["Go only if they let me finish school there", { m: -500, rep: 3, s: 2, h: 1 }, "They agreed to the school and my mother agreed to let me go.", 0.7, { m: -500, rep: 1, h: -2 }, "They agreed on paper and the school arrangements never happened."],
      ] },
      { t: "Boots for Exclusivity", i: "1f45f", max: 1, d: "A boot company offers a boy of sixteen free boots for every match, if he wears nothing else and says nothing about the money.", c: [
        ["Take the boots", { m: 300, rep: 2, h: 2 }, "I wore their boots and the free pair meant my family ate better."],
        ["Take the boots and tell my coach", { m: 200, rep: 3, s: 2 }, "I told my coach and he read the small print for me."],
        ["Refuse and keep my old pair", { m: 0, rep: 1, h: 1 }, "I kept my worn pair and the company moved on."],
      ] },
      { t: "Exams or Trials", i: "1f4d6", max: 1, d: "The national youth trial is the same week as my final exams. My father says school; my coach says a trial like this comes once.", c: [
        ["Go to the trial", { m: 0, rep: 5, h: -1, s: -2 }, "I went to the trial and the coach remembered my name.", 0.6, { m: 0, rep: -2, s: -3, h: -2 }, "I went to the trial, did not make the cut, and failed two exams."],
        ["Sit the exams", { m: 0, rep: -1, s: 4, h: 2 }, "I sat my exams and the trial went on without me."],
        ["Ask the school to move the exams", { m: 0, rep: 2, s: 2, h: 1 }, "The headmaster moved my exams and I did both.", 0.6, { m: 0, rep: 0, s: 1, h: -1 }, "The school said no and I did neither well."],
      ] },
      { t: "The Agent's Cut", i: "1f4bc", min: 2, d: "The agent who found me wants fifteen percent of everything, forever, and a fee every time my name appears in a transfer rumor. He found me when I was fifteen.", c: [
        ["Sign his terms", { m: 80000, rep: 2, h: 1 }, "I signed and he kept finding me clubs."],
        ["Renegotiate to a fair cut", { m: 120000, rep: 4, h: -1 }, "I got him to ten percent and he stopped taking my calls for a month.", 0.6, { m: 40000, rep: -3, h: -2 }, "He refused and reminded me who paid for my first boots."],
        ["Leave him for a bigger agency", { m: 200000, rep: 3, h: -2 }, "I left for an agency with lawyers.", 0.5, { m: 20000, rep: -6, h: -4 }, "The new agency lost me two transfers and the old one told the press."],
      ] },
      { t: "The Transfer Saga", i: "1f4e3", min: 2, d: "A bigger club bids for me. My club says no and tells the press I am happy here. My agent says if I make noise, the bid comes back bigger.", c: [
        ["Stay quiet and play", { m: 40000, rep: 4, h: 2 }, "I said nothing and played the best half-season of my life."],
        ["Make noise in the press", { m: 250000, rep: -4, h: -2 }, "I said I wanted the move and the club sold me in August.", 0.55, { m: 40000, rep: -7, h: -4 }, "The club kept me and the supporters turned on me."],
        ["Hand in a transfer request privately", { m: 150000, rep: 2, h: -1 }, "I handed in the request and the club let me go quietly.", 0.6, { m: 30000, rep: -2, h: -2 }, "The request leaked and both clubs used it against me."],
      ] },
      { t: "The Diving Reputation", i: "1f440", min: 2, d: "The press calls me a diver and the referees have started to believe it. Last week I stayed on my feet and got nothing, and we lost by one.", c: [
        ["Play honest and take the hits", { m: 30000, rep: 5, he: -2, h: 1 }, "I stopped going down and won a penalty in March the hard way."],
        ["Go down easily when it matters", { m: 60000, rep: -4, h: -1 }, "I won the penalty and the other bench screamed.", 0.6, { m: 20000, rep: -6, h: -2 }, "The referee booked me for simulation and the clip ran everywhere."],
        ["Complain to the referees' board", { m: 0, rep: 3, h: -2 }, "I wrote to the board and got a letter back that said nothing."],
      ] },
      { t: "Two Flags", i: "1f30e", min: 2, d: "Two national teams call the same week: the country where I was born, and the one my grandparents left. My father has not told me which he would choose.", c: [
        ["Choose the country of my birth", { m: 100000, rep: 6, h: 1 }, "I chose home and my father cried at the anthem."],
        ["Choose my grandparents' country", { m: 150000, rep: 5, h: 2 }, "I chose the country of my grandparents and my grandmother put the shirt on her wall."],
        ["Wait and choose neither for now", { m: 0, rep: -3, h: 2 }, "I waited and both coaches stopped calling.", 0.7, { m: 0, rep: -5, h: -1 }, "I waited too long and neither team picked me again."],
      ] },
      { t: "Wages in Arrears", i: "1f4b8", min: 2, d: "The club has not paid wages in three months. The owner drives a new car, the captain says we should strike, and the lawyers say the contract still binds us.", c: [
        ["Strike with the squad", { m: -40000, rep: 6, h: 1 }, "We refused to train and the owner found a check."],
        ["Keep playing and sue quietly", { m: 0, rep: 3, h: -2 }, "I played and my lawyer sent letters nobody answered.", 0.6, { m: -20000, rep: -2, h: -3 }, "I played, the club folded, and the letters died with it."],
        ["Leave on a free and lose the money", { m: -30000, rep: 4, h: 3 }, "I tore up the contract and walked, and slept again."],
      ] },
      { t: "The Knee Abroad", i: "1f9bb", min: 2, d: "The knee needs surgery and the club wants me to have it in their country, with their doctor, on their schedule. A surgeon I trust is somewhere else.", c: [
        ["Have it their way", { m: 0, he: 4, rep: 1, h: -1 }, "I had the surgery at home and was back for preseason."],
        ["Fly to my own surgeon", { m: -80000, he: 7, rep: 3, h: 2 }, "I paid for the surgeon I trusted and the rehab was mine.", 0.7, { m: -80000, he: 2, rep: -2, h: -2 }, "I paid for the trip and the recovery went wrong anyway."],
        ["Rehab without surgery", { m: 0, he: -4, rep: 2, h: 1 }, "I rehabbed it and came back early, half a step slow.", 0.55, { m: 0, he: -7, rep: -4, h: -3 }, "I came back early and tore it worse."],
      ] },
      { t: "The Ultras at the Gate", i: "1f6a8", min: 2, d: "Fifty supporters are outside the training ground because of a rumor about me and a teammate's wife. The rumor is false and the cameras are already there.", c: [
        ["Walk out and face them", { m: 0, rep: 6, h: -3 }, "I walked out and told them the truth to their faces.", 0.6, { m: 0, rep: -5, h: -4 }, "I walked out and the shouting drowned me."],
        ["Drive past and say nothing", { m: 0, rep: -3, h: 1 }, "I drove past and let the club handle it."],
        ["Sue the paper that started it", { m: -40000, rep: 3, h: -2 }, "I sued the paper and it printed a correction in small type.", 0.6, { m: -40000, rep: -4, h: -3 }, "The case dragged and every hearing made the rumor new."],
      ] },
      { t: "The Man with the Envelope", i: "1f4b0", min: 2, d: "A stranger offers me more than a year's wages to have a quiet game in a cup tie. He says the money is already in an account with my cousin's name on it.", c: [
        ["Take it and play badly", { m: 180000, rep: -12, h: -6 }, "I took the money and my own teammates looked at me differently.", 0.35, { m: -60000, rep: -15, h: -8 }, "The fix was noticed and my name went through a hearing."],
        ["Report it to the club", { m: 0, rep: 8, h: -1 }, "I reported him and the club called the authorities."],
        ["Pretend I never heard it", { m: 0, rep: -2, h: 2 }, "I said nothing and played the game straight.", 0.6, { m: 0, rep: -5, h: -3 }, "The approach came out later and my silence looked like guilt."],
      ] },
      { t: "The Cold Country", i: "2744-fe0f", min: 2, d: "My first season abroad is eight months of rain, a language I do not speak, and a flat where the telephone rarely rings. The club is happy with me.", c: [
        ["Stay, learn the language, and bring my family", { m: -30000, rep: 4, h: 4, s: 2 }, "I hired a tutor, learned the language, and the city became mine."],
        ["Go home every break and never settle", { m: -20000, rep: 1, h: -2, he: -2 }, "I flew home at every chance and never unpacked.", 0.6, { m: -20000, rep: -3, h: -4, he: -2 }, "The flying wore me down and I played like a visitor."],
        ["Ask the club to sell me back home", { m: 0, rep: -3, h: 3 }, "I asked to go home and the club let me leave.", 0.65, { m: 0, rep: -5, h: -2 }, "The club refused and I spent the rest of the year unhappy."],
      ] },
      { t: "The Charity Match", i: "1f3e5", min: 3, d: "My old neighborhood wants a charity match for a boy who lost his legs in a fire. The club says insurance will not cover me playing in a park.", c: [
        ["Play anyway and pay the insurance myself", { m: -50000, rep: 8, h: 4 }, "I played on the dirt pitch and the whole street came."],
        ["Send money and stay away", { m: -80000, rep: 3, h: 1 }, "I sent money and the family was grateful and the street noticed I was not there."],
        ["Bring the whole squad and make it official", { m: -60000, rep: 10, h: 5 }, "I brought twelve players and the club ended up covering it.", 0.7, { m: -60000, rep: 5, h: 2 }, "Half the squad pulled out and the event shrank."],
      ] },
      { t: "The Release Clause", i: "1f4dd", min: 2, d: "My contract has a release clause worth less than I am worth. A rich club has noticed and my club wants me to sign a new deal without it.", c: [
        ["Sign the new deal and remove the clause", { m: 400000, rep: 3, h: 1 }, "I signed and doubled my wages and lost my way out."],
        ["Keep the clause and stay", { m: 0, rep: 4, h: 2 }, "I kept my clause and stayed loyal."],
        ["Let the rich club trigger it", { m: 800000, rep: 5, h: 2 }, "They paid the clause and I moved to a bigger stage.", 0.6, { m: 200000, rep: -3, h: -3 }, "They triggered the clause and then would not agree on personal terms."],
      ] },
      { t: "The Last Contract", i: "1f3d6-fe0f", min: 3, d: "At thirty-five the legs go first and the phone goes quiet. The club offers a year as a player-coach, and a club in a warmer league offers twice the money.", c: [
        ["Take the player-coach year", { m: 250000, rep: 6, h: 3 }, "I stayed and started teaching the game I loved."],
        ["Take the money abroad", { m: 700000, rep: -1, h: 2, he: -2 }, "I took the money and played two more winters in the sun."],
        ["Retire and buy a share of my hometown club", { m: -300000, rep: 7, h: 4 }, "I bought into the club where I started and sat in the stands.", 0.6, { m: -300000, rep: 0, h: -3 }, "I bought into a club with debts and spent two years paying them."],
      ] },
    ],
    track: [
      { t: "Three Events", i: "1f3c3", max: 1, d: "The state meet is in two weeks and my coach has entered me in three events plus a relay. My shins have hurt since the district meet.", c: [
        ["Run all four", { m: 0, rep: 6, h: -2, he: -4 }, "I ran four events and won two.", 0.5, { m: 0, rep: 2, he: -7, h: -3 }, "I ran four events and pulled up in the 200."],
        ["Drop to two events", { m: 0, rep: 3, he: 2, h: 1 }, "I dropped to two events and ran personal bests in both."],
        ["Drop everything and rest", { m: 0, rep: -2, he: 4, h: 2 }, "I rested the shins and watched the meet from the stands."],
      ] },
      { t: "The Scholarship", i: "1f393", max: 1, d: "The best program in the state offers a partial scholarship. The smaller school offers a full ride and a coach who has put two runners on the Olympic team.", c: [
        ["Take the big program", { m: 1500, rep: 5, h: -1 }, "I went to the biggest program and finished eighth in the conference.", 0.55, { m: 500, rep: -3, h: -3 }, "I went and spent four years injured, watching faster people."],
        ["Take the full ride", { m: 2000, rep: 3, h: 3, s: 2 }, "I took the full ride and the coach built me from the ground up."],
        ["Walk on where I fit and pay my way", { m: -1500, rep: 2, s: 2, h: 2 }, "I paid my way at the school I liked and ran for a coach who saw me."],
      ] },
      { t: "The Supplement", i: "1f48a", min: 1, max: 1, d: "A trainer at the college offers a supplement that will help me recover faster. It has no label and he says the testers do not look for it.", c: [
        ["Take it", { m: 0, rep: 4, he: -2, h: 1 }, "I took it and my recovery was unreal.", 0.35, { m: 0, rep: -10, h: -4, he: -2 }, "The test caught it and my season and scholarship were gone."],
        ["Refuse and report the trainer", { m: 0, rep: 6, h: -1 }, "I reported him and the athletic director closed his office."],
        ["Refuse and say nothing", { m: 0, rep: 2, h: 2 }, "I said no and kept my mouth shut."],
      ] },
      { t: "The Relay Handoff", i: "1f3c5", min: 1, max: 1, d: "The 4x100 relay is one handoff away from a school record. The third leg is a senior who has never warmed up on time, and the coach wants me to anchor a tired team.", c: [
        ["Anchor and carry the team", { m: 500, rep: 5, h: -1, he: -2 }, "I anchored and we broke the record by a tenth.", 0.6, { m: 0, rep: -3, h: -2 }, "I anchored and the third leg dropped the baton."],
        ["Tell the coach to swap the senior out", { m: 0, rep: -2, h: 1 }, "I told the coach and the senior heard it."],
        ["Move to the third leg and fix the handoff", { m: 0, rep: 4, s: 2 }, "I moved to the third leg and made the safest handoff of the year.", 0.7, { m: 0, rep: 1, h: -1 }, "I moved and the rhythm broke."],
      ] },
      { t: "The Agent's Advance", i: "1f4bc", min: 2, d: "An agent offers a monthly retainer against my future appearance fees. He has one client on the circuit and a phone with a cracked screen.", c: [
        ["Sign with him", { m: 30000, rep: 2, h: 1 }, "I signed and he found me two meets in Europe.", 0.55, { m: 8000, rep: -4, h: -2 }, "He took his fee and found me nothing."],
        ["Sign with a big agency", { m: 20000, rep: 3, h: 1 }, "I signed with a real agency and got lost in their client list."],
        ["Represent myself", { m: 50000, rep: 1, s: 2, h: -2 }, "I answered my own phone and booked my own meets.", 0.6, { m: 10000, rep: -3, h: -2 }, "I booked myself into meets that did not pay."],
      ] },
      { t: "The Appearance Fee", i: "1f4b5", min: 2, d: "A meet in another country offers a flat fee for me to run one race. The trip is six flights in five days and the race is four days before my national championships.", c: [
        ["Take the money", { m: 90000, rep: 2, he: -4, h: -1 }, "I took the fee and finished third in a tired field.", 0.6, { m: 90000, rep: -3, he: -5, h: -2 }, "I took the fee and had nothing left for the championships."],
        ["Skip the meet and train", { m: -5000, rep: 4, he: 2, h: 2 }, "I stayed home and put the four days into my legs."],
        ["Take the money and skip the championships", { m: 120000, rep: 1, h: 1 }, "I took the money and let the championships happen without me."],
      ] },
      { t: "The Event Change", i: "1f4c8", min: 2, d: "My coach wants me to move up a distance and race over more laps. I have been the same racer for ten years and my finish has stopped improving.", c: [
        ["Make the move", { m: 20000, rep: 5, h: -2, he: -2 }, "I moved up and the longer race made sense of my strength.", 0.55, { m: 0, rep: -4, h: -3 }, "I moved up and got beaten by kids I used to lap."],
        ["Stay and sharpen the finish", { m: 40000, rep: 3, h: 1 }, "I stayed and finally won at my own distance."],
        ["Try the move for one season", { m: 30000, rep: 4, h: 1 }, "I tried it for a season and kept what worked.", 0.7, { m: 10000, rep: 0, h: -1 }, "I tried it and split my training badly."],
      ] },
      { t: "The Missed Test", i: "1f514", min: 2, d: "The testing officials knock at seven in the morning and I am not home. I was at my sister's wedding two hours away and I forgot to say so.", c: [
        ["Accept the suspension", { m: -30000, rep: -6, h: -3 }, "I accepted the suspension and missed the season."],
        ["Appeal and bring the wedding photographs", { m: -10000, rep: 2, h: -1 }, "The panel saw the photographs and cut the ban in half.", 0.5, { m: -30000, rep: -8, h: -4 }, "The panel said the photographs proved where I was, not that I had told them."],
        ["Blame my agent and fight it publicly", { m: -20000, rep: -4, h: 1 }, "I blamed my agent and the story turned into a circus.", 0.3, { m: -40000, rep: -10, h: -4 }, "The public fight made the ban longer."],
      ] },
      { t: "The Achilles", i: "1fa7a", min: 2, d: "The Achilles has been sending warning shots for a month. The surgeon says a small repair now costs the season; waiting means it could tear in a race I need.", c: [
        ["Have the surgery now", { m: -30000, he: 7, rep: -3, h: -1 }, "I had the repair and missed the year, and the tendon was clean."],
        ["Race through the season", { m: 90000, rep: 5, he: -7, h: 1 }, "I raced all summer and won twice.", 0.5, { m: -20000, he: -9, rep: -5, h: -4 }, "It tore in the final and I heard it across the track."],
        ["Race indoors and operate after", { m: 40000, rep: 3, he: -3, h: 1 }, "I raced indoors and went under the knife in March."],
      ] },
      { t: "The Medal Clause", i: "1f3c5", min: 2, d: "My shoe contract pays a bonus for a medal, and the meet I need is two weeks before the world final. My coach says racing that close is a gamble.", c: [
        ["Race for the bonus", { m: 140000, rep: 4, he: -3, h: -1 }, "I raced, medalled, and the bonus cleared.", 0.55, { m: 20000, rep: -4, he: -5, h: -3 }, "I raced, came third, and had nothing left for the final."],
        ["Skip it and protect the final", { m: 20000, rep: 6, he: 3, h: 2 }, "I skipped the meet and made the final fresh."],
        ["Race one round only and travel early", { m: 60000, rep: 3, he: -1, h: 1 }, "I ran one round and left on the first plane.", 0.65, { m: 20000, rep: -1, he: -2, h: -1 }, "The travel went wrong and I arrived late anyway."],
      ] },
      { t: "The Rival's Accusation", i: "1f4e3", min: 2, d: "The runner who has finished second to me all year tells a magazine I have been cheating. There is no proof and every meet now wants a statement.", c: [
        ["Ignore it and keep winning", { m: 40000, rep: 5, h: -1 }, "I said nothing and beat him again in front of everyone.", 0.6, { m: 10000, rep: -3, h: -3 }, "I ignored it and the story grew a life of its own."],
        ["Sue him for libel", { m: -40000, rep: 3, h: -2 }, "I sued and he apologized in a settlement nobody read.", 0.55, { m: -40000, rep: -5, h: -4 }, "The case kept the story alive for two years."],
        ["Ask for a test in front of the press", { m: -5000, rep: 8, h: 2 }, "I took a test in front of the cameras and it came back clean."],
      ] },
      { t: "The Father Coach", i: "1f468", min: 2, d: "My father has coached me since I was eight. He still writes my workouts, and my new club has a coach who wants to take over the whole program.", c: [
        ["Keep my father and tell the club no", { m: -20000, rep: 2, h: 3 }, "I kept my father and the club coach stopped speaking to me."],
        ["Hand the program to the club coach", { m: 30000, rep: 4, h: -3 }, "I gave the workouts to the club and my father watched from the fence.", 0.6, { m: 10000, rep: -2, h: -4 }, "The club program broke me and my father said nothing, which was worse."],
        ["Split the year between them", { m: 10000, rep: 3, h: -1 }, "I split the year and both men learned to live with it.", 0.65, { m: 5000, rep: 0, h: -2 }, "I split it and neither plan fit together."],
      ] },
      { t: "The Kids' Clinic", i: "1f3eb", min: 2, d: "A school in my old district asks me to spend a Saturday teaching forty kids to run. The sponsor who pays my rent wants me at a photo shoot the same day.", c: [
        ["Go to the clinic", { m: -5000, rep: 7, h: 4 }, "I spent the day with forty kids and came home hoarse."],
        ["Go to the shoot", { m: 25000, rep: 2, h: -1 }, "I did the shoot and the sponsor was happy."],
        ["Do the clinic at six and the shoot at noon", { m: 15000, rep: 5, h: 1, he: -1 }, "I did both and was useless by dinner.", 0.7, { m: 15000, rep: 2, h: -1, he: -2 }, "I did both badly and arrived late to the shoot."],
      ] },
      { t: "The Fast Money Meet", i: "1f4b0", min: 2, d: "A private meet offers real money to a handful of runners, no crowd, no cameras, just a fast track and a clock. My federation says it is not a sanctioned competition.", c: [
        ["Run it", { m: 120000, rep: 3, h: 1 }, "I ran it and the time was the fastest of my life.", 0.6, { m: 40000, rep: -5, h: -2 }, "I ran it and the federation suspended me for a month."],
        ["Skip it and stay sanctioned", { m: 0, rep: 4, h: 2 }, "I skipped it and kept my federation happy."],
        ["Run it and give the money to my training group", { m: 60000, rep: 6, h: 3 }, "I ran it and split the money with the group.", 0.6, { m: 20000, rep: 2, h: 1 }, "I ran it and the money was smaller than promised."],
      ] },
      { t: "The Last Lap", i: "1f3d6-fe0f", min: 2, d: "I am thirty-three and my best years are behind me. A college offers an assistant coaching job, and a shoe company offers a farewell tour with a good fee.", c: [
        ["Take the coaching job", { m: 40000, rep: 5, h: 4 }, "I took the whistle and started building someone else's career."],
        ["Take the farewell tour", { m: 150000, rep: 4, h: 1, he: -2 }, "I ran one last lap in eight cities and said goodbye properly."],
        ["Keep racing with no plan", { m: 30000, rep: -2, he: -4, h: -1 }, "I kept racing and the times kept getting slower.", 0.5, { m: 5000, rep: -4, he: -6, h: -3 }, "I kept racing and got hurt in a meet nobody watched."],
      ] },
    ],
    xc: [
      { t: "The Mud Course", i: "1f327-fe0f", max: 1, d: "The district course turns to mud every year and my coach wants me in spikes two sizes too big so I can kick them off. My feet are already blistered.", c: [
        ["Run in the big spikes", { m: 0, fame: 3, h: -1, he: -2 }, "I ran in the big spikes and finished fourth in the mud.", 0.6, { m: 0, fame: 1, he: -4, h: -2 }, "I lost a spike in the first mile and ran the rest on one shoe."],
        ["Run in my own shoes", { m: 0, fame: 2, he: 2, h: 1 }, "I ran in my own shoes and stayed upright."],
        ["Train in the mud all week", { m: 0, fame: 4, s: 1, he: -1 }, "I trained in the mud all week and the course felt normal."],
      ] },
      { t: "Summer Miles", i: "2600-fe0f", max: 1, d: "My coach hands me a summer plan that doubles my weekly miles. My father wants me working at the store, and my knees are sixteen years old.", c: [
        ["Run the full plan", { m: 400, fame: 4, he: -3, h: -1 }, "I ran every mile and came back in the best shape of my life.", 0.5, { m: 400, fame: 1, he: -6, h: -2 }, "I ran the miles and spent August with ice on both shins."],
        ["Work the store and run at night", { m: 1200, fame: 1, he: 1, h: 2 }, "I worked days and ran at night and had money in my pocket."],
        ["Tell the coach the plan is too much", { m: 0, fame: 2, s: 3, h: 2 }, "I told him no and he respected it more than I expected."],
      ] },
      { t: "The Redshirt", i: "1f4c5", min: 1, max: 1, d: "The college coach wants to redshirt me: a year of training, no races, four years of eligibility left. I came here to race.", c: [
        ["Take the redshirt", { m: 0, fame: 1, he: 3, h: -1, s: 1 }, "I sat the year and my legs were fresh in the spring."],
        ["Refuse and race now", { m: 0, fame: 5, h: -2, he: -2 }, "I raced as a freshman and finished all-conference.", 0.55, { m: 0, fame: 1, he: -4, h: -3 }, "I raced, got hurt, and lost the year anyway."],
        ["Take the redshirt and race unattached", { m: 0, fame: 3, he: 1, h: 1 }, "I sat the season and ran two open races on my own.", 0.7, { m: 0, fame: 0, he: 1, h: -1 }, "The coach found out about the open races and was not pleased."],
      ] },
      { t: "The Team Captain", i: "1f465", min: 1, max: 1, d: "The team votes for captain next week. The seniors want the loudest man in the room, and the freshmen have been asking me questions all season.", c: [
        ["Run for captain", { m: 0, fame: 4, h: 1 }, "I ran and won the vote by one.", 0.6, { m: 0, fame: 0, h: -2 }, "I ran and lost and had to congratulate him."],
        ["Support the senior and keep training", { m: 0, fame: 2, h: 2 }, "I backed the senior and stayed out of it."],
        ["Ask the coach to appoint me", { m: 0, fame: 1, h: -1 }, "I asked and the coach said the team decides.", 0.7, { m: 0, fame: -2, h: -2 }, "The coach told the team I asked."],
      ] },
      { t: "The Training Group", i: "1f3d4-fe0f", min: 2, d: "A famous training group in the mountains will take me for a season. It costs money, it is far from home, and everyone there is faster than me.", c: [
        ["Go and pay my own way", { m: -20000, fame: 5, he: 2, h: -1 }, "I went to the mountains and got dropped every day for a month.", 0.6, { m: -20000, fame: 1, he: -2, h: -3 }, "I went and got sick in the altitude and came home early."],
        ["Stay home with my old coach", { m: 0, fame: 2, h: 3 }, "I stayed home and ran the roads I knew."],
        ["Go for two weeks and see", { m: -8000, fame: 3, he: 1, h: 1 }, "I tried two weeks and learned what the group did.", 0.7, { m: -8000, fame: 1, h: -1 }, "Two weeks told me I was not ready."],
      ] },
      { t: "The Shoe Contract", i: "1f45f", min: 2, d: "A small shoe company offers a contract with a bonus per personal best and a discount for my training partners. The big company has never called.", c: [
        ["Sign the small contract", { m: 40000, fame: 3, h: 2 }, "I signed and every personal best came with a check."],
        ["Hold out for the big company", { m: 0, fame: 1, h: -1 }, "I waited and nothing came.", 0.4, { m: 20000, fame: -2, h: -2 }, "The big company signed someone else and the small offer expired."],
        ["Sign and negotiate gear for the whole group", { m: 25000, fame: 5, h: 3 }, "I signed and got shoes for everyone.", 0.6, { m: 15000, fame: 2, h: 1 }, "They gave me shoes and forgot the group."],
      ] },
      { t: "The Travel Budget", i: "2708-fe0f", min: 2, d: "The European cross season is where the money and the competition are. My federation pays for the championships and nothing else, and the flights are mine.", c: [
        ["Pay my own way to three races", { m: -15000, fame: 5, h: -1 }, "I paid for three races and came back with a top ten.", 0.55, { m: -15000, fame: 1, h: -2 }, "I paid, raced badly, and came home with nothing."],
        ["Stay home and train through the winter", { m: 5000, fame: 2, h: 2 }, "I stayed home and built a base nobody saw."],
        ["Find a sponsor for the trip", { m: 10000, fame: 3, h: 1, s: 2 }, "A local business paid for the flights.", 0.6, { m: 0, fame: 0, h: -1 }, "The sponsor backed out and I missed the races."],
      ] },
      { t: "The Altitude Camp", i: "1f5fa-fe0f", min: 2, d: "The national team invites me to a three-week camp at altitude. My club wants me at a lucrative road race the same three weeks.", c: [
        ["Go to the camp", { m: -5000, fame: 4, he: 2, h: 1 }, "I went to the camp and came down flying."],
        ["Run the road race", { m: 30000, fame: 2, h: 1 }, "I took the road money and skipped the camp."],
        ["Ask the club to move the race", { m: 10000, fame: 3, h: -1 }, "The club moved the race and everyone grumbled.", 0.65, { m: 5000, fame: 1, h: -2 }, "The club refused and the national coach marked me down."],
      ] },
      { t: "The Stress Fracture", i: "1fa7a", min: 2, d: "The scan shows a hairline crack in my foot. Six weeks off now or tape it and race the season, and the season is the only reason anyone knows my name.", c: [
        ["Rest it properly", { m: -10000, fame: -1, he: 6, h: 1 }, "I rested six weeks and the foot healed clean."],
        ["Tape it and race", { m: 40000, fame: 5, he: -6, h: 1 }, "I raced taped and made the national team.", 0.5, { m: 0, fame: -3, he: -8, h: -3 }, "It broke through in the last race and the season was over."],
        ["Race the big ones only", { m: 20000, fame: 3, he: -3, h: 4 }, "I raced three times and rested everything else.", 0.65, { m: 5000, fame: 0, he: -5, h: -1 }, "Even the big ones hurt and I ran badly."],
      ] },
      { t: "The Sponsor Bonus", i: "1f4b0", min: 2, d: "My sponsor will pay a bonus if I break a fast time at a specific race. The national championships are the next weekend and I cannot do both at full effort.", c: [
        ["Chase the time", { m: 35000, fame: 3, he: -3, h: -1 }, "I broke the time and the bonus cleared.", 0.55, { m: 5000, fame: -2, he: -4, h: -2 }, "I chased the time, missed it by four seconds, and had nothing left for the championships."],
        ["Run the championships", { m: 10000, fame: 5, h: 2, he: 1 }, "I ran the championships and finished fifth."],
        ["Run the time trial and skip the championships", { m: 45000, fame: 1, h: 1 }, "I took the money and the championship field went on without me."],
      ] },
      { t: "The Rival", i: "1f3c1", min: 2, d: "The man who has beaten me six times in a row tells a reporter I will never beat him because I train too carefully. He is probably right.", c: [
        ["Train harder and risk the season", { m: 5000, fame: 4, he: -3, h: -1 }, "I doubled my volume and beat him in November.", 0.5, { m: 0, fame: 1, he: -5, h: -2 }, "I doubled the volume and broke down in October."],
        ["Stick to the plan and wait", { m: 15000, fame: 3, h: 2 }, "I stuck to my plan and beat him when it counted."],
        ["Say nothing and finish behind him", { m: 0, fame: -2, h: 1 }, "I said nothing and he beat me again.", 0.6, { m: 0, fame: -4, h: -2 }, "I said nothing, finished behind him, and the press wrote it up."],
      ] },
      { t: "The Clinic", i: "1f3eb", min: 2, d: "The school district asks me to coach a free running club for kids on Saturdays. My own training wants that morning and the kids have no one else.", c: [
        ["Take the club", { m: -3000, fame: 6, h: 4, he: -1 }, "I coached the club and forty kids learned to run a hill."],
        ["Skip it and train", { m: 5000, fame: 1, h: 1, he: 1 }, "I trained and the club never happened."],
        ["Hand it to a teammate and pay for their time", { m: -8000, fame: 4, h: 3 }, "I paid a teammate to coach it and the club kept going."],
      ] },
      { t: "The Move", i: "1f3d5-fe0f", min: 2, d: "A coach in another country offers a place in his group and a small stipend. My family is here, and the trails are better there.", c: [
        ["Move", { m: 10000, fame: 4, he: 2, h: -3 }, "I moved and the trails made me a different runner.", 0.6, { m: 0, fame: 0, he: -1, h: -4 }, "I moved, hated it, and came back in six months."],
        ["Stay and build here", { m: 15000, fame: 3, h: 3 }, "I stayed and made the local hills work."],
        ["Move for one season with a return ticket", { m: 5000, fame: 3, h: -1 }, "I moved for one season and kept the ticket.", 0.7, { m: 0, fame: 1, h: -2 }, "One season ended and I stayed longer than I meant to."],
      ] },
      { t: "The Profile", i: "1f4f0", min: 2, d: "A magazine wants a long profile: my family, my money, the year I nearly quit. My mother does not want her illness in print.", c: [
        ["Tell the whole story", { m: 8000, fame: 7, h: -2 }, "I told it all and the piece was beautiful and my mother did not call for a month.", 0.7, { m: 8000, fame: 3, h: -4 }, "The writer used the worst parts and left out the running."],
        ["Do it without the family details", { m: 5000, fame: 4, h: 2 }, "I kept my family out of it and the writer made do."],
        ["Decline the profile", { m: 0, fame: -1, h: 3 }, "I declined and the magazine found someone else."],
      ] },
      { t: "The Last Race", i: "1f3d6-fe0f", min: 2, d: "The body has one more cross season in it and the federation offers me a youth coaching post after. A trail racing team offers real money to keep going.", c: [
        ["Take the coaching post", { m: 20000, fame: 4, h: 4 }, "I took the post and started with a dozen teenagers on a muddy hill."],
        ["Join the trail team", { m: 60000, fame: 3, h: 2, he: -2 }, "I went to the mountains and raced trails for money.", 0.6, { m: 10000, fame: 0, he: -4, h: -2 }, "The trails beat me up and the money was small."],
        ["Race one last cross season", { m: 15000, fame: 5, h: 1, he: -2 }, "I raced one last winter and went out on my own terms."],
      ] },
    ],
    indie: [
      { t: "The First Gig", i: "1f3a4", max: 1, d: "The bar will let me play three songs on a Tuesday. They pay in drinks and a cut of the door, and my boss at the warehouse wants me at six the next morning.", c: [
        ["Play the gig", { m: 80, fame: 4, h: 3, he: -1 }, "I played three songs to eleven people and one of them listened.", 0.65, { m: 20, fame: 1, h: 1, he: -2 }, "I played to four people and the sound man left halfway."],
        ["Skip it and keep the paycheck", { m: 250, fame: 0, s: 2, h: 1 }, "I worked the shift and kept the money."],
        ["Play and call in sick the next day", { m: 60, fame: 3, h: 2, he: -1 }, "I played and lost the job and did not care.", 0.7, { m: 20, fame: 1, h: -1, he: -1 }, "I played, lost the job, and could not pay rent."],
      ] },
      { t: "The Demo", i: "1f399-fe0f", max: 1, d: "A studio offers eight hours for the price of four if I record at night. My band wants to record live in one take and keep the mistakes.", c: [
        ["Pay for the studio night", { m: -700, fame: 4, h: 1 }, "We recorded at night and the tape sounded like a band.", 0.7, { m: -700, fame: 1, h: -1 }, "The night session was rushed and the tape sounded like a basement."],
        ["Record live in one take", { m: -100, fame: 3, h: 3 }, "We recorded it live and the mistakes became the charm."],
        ["Record at home on borrowed gear", { m: 0, fame: 2, s: 3, h: 2 }, "We recorded at home and it took four months.", 0.6, { m: 0, fame: 0, s: 2, h: -1 }, "The machine broke and the tapes were lost."],
      ] },
      { t: "The Manager", i: "1f4bc", min: 1, d: "A man who managed one band that almost made it offers to manage me for twenty percent and a contract that lasts five years. He has a car, a phone, and a way of talking.", c: [
        ["Sign the five years", { m: 1000, fame: 4, h: -1 }, "I signed and he got me into rooms I could not reach.", 0.6, { m: 0, fame: 1, h: -3 }, "He signed me and then signed two other bands and forgot me."],
        ["Sign a one-year deal", { m: 800, fame: 3, h: 2 }, "I signed for a year and kept my options."],
        ["Manage myself", { m: 1500, fame: 2, s: 3, h: -2 }, "I answered my own mail and learned the business the hard way."],
      ] },
      { t: "The Label Offer", i: "1f4dd", min: 2, d: "A label offers a contract: a big advance, but they own the recordings, the publishing, and the right to change my sound. My lawyer says the advance is a loan.", c: [
        ["Sign it", { m: 30000, fame: 7, h: -2 }, "I signed and the advance paid for a year of nothing but music.", 0.65, { m: 15000, fame: 4, h: -3 }, "I signed, the record did nothing, and I owed the advance back."],
        ["Negotiate to keep the publishing", { m: 15000, fame: 5, h: 1, s: 2 }, "I kept my publishing and gave up the advance.", 0.6, { m: 5000, fame: 2, h: -2 }, "The label walked and my lawyer billed me for the month."],
        ["Stay independent", { m: 0, fame: 3, h: 3 }, "I stayed independent and pressed the record myself."],
      ] },
      { t: "The Opening Slot", i: "1f3ab", min: 2, d: "A bigger act offers twenty minutes opening for them on a tour of small halls. No pay, but I travel in their van and play to rooms of eight hundred.", c: [
        ["Take the tour", { m: -3000, fame: 8, h: -2, he: -3 }, "I opened every night and by the last show people knew the words.", 0.6, { m: -3000, fame: 3, h: -3, he: -3 }, "I opened every night to a room waiting for someone else."],
        ["Take only five dates", { m: -500, fame: 4, h: 1 }, "I played five dates and kept my job."],
        ["Skip it and headline small clubs", { m: 4000, fame: 2, h: 2 }, "I stayed home and played my own rooms."],
      ] },
      { t: "The Sync", i: "1f4fa", min: 2, d: "A brand wants to use my song in a commercial, but they want different words and a longer chorus. The money is more than I made all year.", c: [
        ["Sell it and let them rewrite", { m: 20000, fame: 6, h: -2 }, "I let them rewrite it and heard my song in every living room.", 0.6, { m: 20000, fame: 3, h: -3 }, "They used it and my own fans called it a sellout."],
        ["Sell it with the words intact", { m: 12000, fame: 4, h: 2 }, "I kept the words and the money."],
        ["Say no", { m: 0, fame: 2, h: 3 }, "I said no and the song stayed mine."],
      ] },
      { t: "The Bandmate", i: "1f3b8", min: 2, d: "My bass player wants an equal share of everything, including the songs I wrote before we met. He has been with me through the empty rooms.", c: [
        ["Give him the equal share", { m: -5000, fame: 3, h: 4 }, "I gave him the share and the band became a real band."],
        ["Offer a smaller share and a salary", { m: 0, fame: 2, h: -2 }, "I offered him a salary and he took it and stopped talking at rehearsal.", 0.6, { m: 0, fame: 1, h: -3 }, "He took the offer and left at the end of the tour."],
        ["Let him walk", { m: 0, fame: 1, h: -1 }, "I let him walk and played with a session man.", 0.55, { m: 0, fame: -2, h: -3 }, "The band lost its spine and the record sounded thin."],
      ] },
      { t: "The Review", i: "1f4f0", min: 2, d: "The biggest critic in the city calls my record boring but honest. His last line says the singer should find something to be angry about.", c: [
        ["Write an angry record", { m: 0, fame: 5, h: -2 }, "I wrote the angry record and it was the best thing I have done.", 0.6, { m: 0, fame: 1, h: -4 }, "I forced the anger and it sounded like a costume."],
        ["Stay honest and ignore him", { m: 5000, fame: 3, h: 2 }, "I kept writing what I write and the next review was better."],
        ["Write to him and ask for a drink", { m: 0, fame: 4, h: 2 }, "We drank and he told me what he meant, and he was right.", 0.7, { m: 0, fame: 0, h: -1 }, "He printed my letter and made me look desperate."],
      ] },
      { t: "The Bootleg", i: "1f4be", min: 2, d: "Someone is selling bootleg copies of my record outside every show. The bootlegger is a kid from the neighborhood and the money is paying his brother's school.", c: [
        ["Shut him down", { m: -2000, fame: 2, h: -1 }, "I had him shut down and the crowd outside got angry."],
        ["Let him sell", { m: 0, fame: 4, h: 3 }, "I let him sell and he became my best promoter."],
        ["Hire him", { m: -3000, fame: 5, h: 2, s: 2 }, "I hired him to run my merch and he doubled it.", 0.65, { m: -3000, fame: 2, h: 0 }, "I hired him and the money went missing."],
      ] },
      { t: "The Tour Van", i: "1f697", min: 2, d: "The van dies outside a town where nobody knows my name. The gig is in four hours, the repair is most of the night's pay, and the band is looking at me.", c: [
        ["Pay for the repair", { m: -5000, fame: 3, h: 1 }, "I paid the mechanic and we made the gig.", 0.7, { m: -5000, fame: 0, h: -2 }, "The repair took two days and we missed three shows."],
        ["Hitchhike with the guitars and leave the van", { m: -1000, fame: 4, h: -1, he: -2 }, "We hitched with the amps and played the show."],
        ["Cancel the run and go home", { m: 0, fame: -2, h: 2 }, "I cancelled the run and slept in my own bed."],
      ] },
      { t: "The Fan at the Door", i: "1f3e0", min: 2, d: "A fan found my mother's address and has been standing outside with a gift and a notebook. My mother is scared and the fan thinks we are friends.", c: [
        ["Invite him in for coffee", { m: 0, fame: 4, h: -1 }, "I gave him coffee and a record and he left happy.", 0.6, { m: 0, fame: -2, h: -4 }, "He came back every day for a week."],
        ["Tell him to leave and call someone", { m: 0, fame: 1, h: 2 }, "I told him to leave and my mother slept that night."],
        ["Move my mother to a new place", { m: -12000, fame: 2, h: 4 }, "I moved her and paid the deposit and did not tell anyone."],
      ] },
      { t: "The Advance", i: "1f4b5", min: 3, d: "A bigger label offers a serious advance to make the next record in their studio with their producer. My own studio is a shed and my producer is my friend.", c: [
        ["Take the advance and the studio", { m: 60000, fame: 6, h: -1 }, "I took the money and made a record that sounded rich.", 0.6, { m: 20000, fame: 2, h: -3 }, "The record cost the advance and did not sound like me."],
        ["Take the advance and keep my producer", { m: 45000, fame: 5, h: 2 }, "I took the money and brought my friend with me.", 0.65, { m: 15000, fame: 3, h: -1 }, "They let him come and then replaced him halfway."],
        ["Stay independent and self-release", { m: -3000, fame: 4, h: 3 }, "I stayed independent and built the record slowly."],
      ] },
      { t: "The Charity Show", i: "1f3e5", min: 2, d: "A benefit wants me to headline for a hospital fund. The organizers have no money for a fee and the hall holds three thousand people.", c: [
        ["Headline for free", { m: -4000, fame: 6, h: 4 }, "I played for free and the hall sang the last song with me."],
        ["Ask for expenses only", { m: -500, fame: 4, h: 3 }, "I took expenses and nothing more."],
        ["Charge my usual fee", { m: 15000, fame: 0, h: -1 }, "I charged and the organizers paid and the papers wrote about it.", 0.6, { m: 15000, fame: -3, h: -2 }, "They paid and told a reporter how much."],
      ] },
      { t: "The Hit", i: "1f3b6", min: 4, d: "The label wants one song written to a formula: a hook they can hum, a length that fits a radio slot, and nothing that makes anybody think. My best songs have never done that.", c: [
        ["Write the formula song", { m: 120000, fame: 9, h: -3 }, "I wrote the hit and it played everywhere for a year.", 0.6, { m: 40000, fame: 3, h: -3 }, "I wrote it and it sounded like a song written to a formula."],
        ["Refuse and follow my own record", { m: 30000, fame: 5, h: 3 }, "I made the record I wanted and it sold a fraction.", 0.6, { m: 10000, fame: 2, h: 1 }, "I made it and the label stopped returning calls."],
        ["Write both and let them choose", { m: 90000, fame: 7, h: -1 }, "I wrote both and they released the one I liked less."],
      ] },
      { t: "The Last Tour", i: "1f3d6-fe0f", min: 4, d: "I have been on the road for twenty years. A promoter offers a farewell tour with a big fee, and the label offers money for the catalog outright.", c: [
        ["Do the farewell tour", { m: 150000, fame: 6, h: -1, he: -3 }, "I played the farewell tour and cried at the last show."],
        ["Sell the catalog", { m: 200000, fame: 3, h: 2 }, "I sold the catalog and it felt like selling a house I still lived in."],
        ["Keep the catalog and announce nothing", { m: 0, fame: 2, h: 4 }, "I kept everything and went home."],
      ] },
    ],
    producer: [
      { t: "The Beat Sale", i: "1f3b9", max: 1, d: "A rapper from the next town wants to buy a beat. He offers a flat fee for exclusive rights, or a smaller fee for a lease and a point on the record.", c: [
        ["Take the flat fee", { m: 400, fame: 3, h: 2 }, "I took the flat fee and he paid in cash."],
        ["Take the lease and the point", { m: 100, fame: 5, h: 1 }, "I took the point and the song went to the radio.", 0.5, { m: 100, fame: 1, h: 3 }, "I took the point and the song sold nothing."],
        ["Give it free for the credit", { m: 0, fame: 6, h: 2 }, "I gave it to him free and my name was on the record.", 0.65, { m: 0, fame: 2, h: -1 }, "He took the beat and put his name on the production."],
      ] },
      { t: "The Ghost", i: "1f464", min: 1, d: "A famous producer wants me to make eight beats and sign them over so he can sell them as his own. He pays well and his name opens doors.", c: [
        ["Take the ghost deal", { m: 4000, fame: 2, h: -2 }, "I made the beats and he sold them and I stayed invisible."],
        ["Take the deal and ask for a credit somewhere", { m: 2500, fame: 5, h: 1 }, "I got a small credit on the sleeve.", 0.6, { m: 2500, fame: 2, h: -2 }, "He gave me the credit and then took it off the next one."],
        ["Refuse and build my own name", { m: 0, fame: 4, h: 2 }, "I refused and kept every beat for me."],
      ] },
      { t: "The Studio Hours", i: "1f3a5", min: 1, d: "A real studio sells me a block of hours at midnight for cheap. My setup at home is a broken chair and a pair of headphones.", c: [
        ["Buy the midnight block", { m: -1500, fame: 4, h: 1, he: -2 }, "I worked nights in the big room and the low end finally sounded real.", 0.7, { m: -1500, fame: 1, h: -1, he: -2 }, "The room was booked over me twice and I got four hours total."],
        ["Keep working at home", { m: 0, fame: 2, s: 3, h: 2 }, "I stayed home and learned my own room."],
        ["Trade a beat for the hours", { m: 0, fame: 3, h: 2 }, "I traded a beat to the studio owner for time."],
      ] },
      { t: "The Manager", i: "1f4bc", min: 2, d: "A manager who has never broken an artist wants twenty percent of everything. He has a list of phone numbers and the confidence of a man who has already made it.", c: [
        ["Sign with him", { m: 2000, fame: 4, h: 1 }, "I signed and he got me in a room with a label.", 0.55, { m: 0, fame: 1, h: -2 }, "He signed me and his phone numbers stopped answering."],
        ["Sign only for the artist work, not the beats", { m: 1500, fame: 3, h: 2 }, "I kept my beats out of the deal and the manager agreed."],
        ["Walk away", { m: 0, fame: 1, h: 2 }, "I walked and kept my own list."],
      ] },
      { t: "The Platinum Record", i: "1f3b5", min: 2, d: "A record I produced goes gold and the paperwork has my name misspelled on the split sheet. The artist's manager says it is a typo and to sign the corrected sheet.", c: [
        ["Sign and get paid late", { m: 8000, fame: 3, h: 1 }, "I signed and the money came six months late."],
        ["Demand a proper audit", { m: 15000, fame: 5, h: -2 }, "I hired an accountant and the number tripled.", 0.6, { m: 3000, fame: 1, h: -3 }, "The audit cost more than it found."],
        ["Take it public", { m: 5000, fame: 6, h: -1 }, "I told the story to a magazine and got my money.", 0.5, { m: 5000, fame: -3, h: -3 }, "The press called me difficult and the phone stopped ringing."],
      ] },
      { t: "The Same Beat", i: "1f3a7", min: 2, d: "The biggest artist in the city wants another record that sounds exactly like the last one. I have made that beat two hundred times and I am starting to hate it.", c: [
        ["Make the same beat again", { m: 25000, fame: 4, h: -3 }, "I made it again and the check cleared and I felt nothing."],
        ["Make something new", { m: 5000, fame: 6, h: 2 }, "I sent something new and the artist trusted it.", 0.6, { m: 0, fame: 2, h: -1 }, "The artist heard it and went back to the other producer."],
        ["Keep the sound but change one thing that matters", { m: 20000, fame: 5, h: 1 }, "I kept the sound and slipped my own idea into the bridge."],
      ] },
      { t: "The Sample", i: "1f4dc", min: 2, d: "The record I produced uses a sample I never cleared. The song is getting played and the rights holder wants a number that is three times what I have.", c: [
        ["Pay the number", { m: -20000, fame: 3, h: -2 }, "I paid the rights holder and kept the song alive."],
        ["Take the song down and re-record", { m: -5000, fame: 1, h: 2 }, "I took it down and rebuilt the part myself."],
        ["Ignore the letter and keep the plays", { m: 10000, fame: -6, h: -4 }, "The letter turned into a lawsuit.", 0.4, { m: 10000, fame: 2, h: -2 }, "The letter was a bluff and nothing happened."],
      ] },
      { t: "The Intern", i: "1f9e0", min: 2, d: "My intern has been in the room for a year and has started sending my unfinished beats to artists under his own name. One of them is about to be a single.", c: [
        ["Fire him and take it back", { m: -3000, fame: 2, h: -1 }, "I fired him and the artist got a call from my lawyer."],
        ["Let him keep it but tell the artist the truth", { m: 5000, fame: 4, h: 1 }, "I told the artist and he paid us both.", 0.6, { m: 0, fame: 1, h: -2 }, "The artist believed the intern and stopped calling me."],
        ["Give him a real credit and a cut", { m: 10000, fame: 5, h: 2 }, "I gave him a real credit and he stayed and worked twice as hard."],
      ] },
      { t: "The Label Deal", i: "1f4dd", min: 3, d: "A label offers me a house producer deal: a salary, a room, first choice of their artists, and the right to make my own solo record only if they approve it.", c: [
        ["Sign the deal", { m: 40000, fame: 5, h: -1 }, "I signed and had a room with my name on it.", 0.6, { m: 15000, fame: 2, h: -3 }, "I signed and spent the year making songs that nobody released."],
        ["Negotiate my solo record out of it", { m: 30000, fame: 6, h: 2 }, "I kept my solo record and took the salary.", 0.65, { m: 12000, fame: 3, h: -1 }, "They agreed and then buried the solo record."],
        ["Stay independent and license to them", { m: 20000, fame: 4, h: 3 }, "I stayed independent and licensed one album."],
      ] },
      { t: "The Rival Producer", i: "1f3a4", min: 2, d: "Another producer has been telling artists my beats are stolen and that I cannot program a drum machine. He has a louder voice than mine right now.", c: [
        ["Answer with a beat battle in public", { m: 5000, fame: 7, h: 2 }, "We played to the crowd and I took it easily.", 0.6, { m: 0, fame: -4, h: -2 }, "The battle was rigged for the hometown crowd and I lost."],
        ["Ignore him and keep working", { m: 10000, fame: 3, h: 2 }, "I kept making records and his voice faded."],
        ["Sue him for defamation", { m: -6000, fame: 0, h: -2 }, "I sued and the case swallowed a year.", 0.5, { m: -6000, fame: -3, h: -3 }, "The case made his story bigger than mine."],
      ] },
      { t: "The Fire", i: "1f525", min: 2, d: "A fire in the building took my monitors, my drives, and the only copy of two albums. The insurance company wants receipts I never kept.", c: [
        ["Fight the insurance company", { m: 8000, fame: 2, h: -2 }, "I found enough photos and they paid half.", 0.55, { m: -5000, fame: 0, h: -3 }, "The claim was denied and I lost the drives."],
        ["Rebuild from memory and the mess", { m: -12000, fame: 4, h: 2, s: 2 }, "I rebuilt the albums from what survived and they were better."],
        ["Take a job at a studio and stop for a while", { m: 15000, fame: 1, h: 3 }, "I took the job and did not make a beat for a year."],
      ] },
      { t: "The Charity Session", i: "1f3eb", min: 2, d: "A youth center asks me to teach a Saturday class. The kids have a broken laptop and more talent than most of the people I work with.", c: [
        ["Teach every Saturday", { m: -2000, fame: 6, h: 4 }, "I taught every week and one of them is going to be better than me."],
        ["Donate gear and stop by once", { m: -5000, fame: 4, h: 2 }, "I gave them my old gear and came back twice."],
        ["Say no and keep working", { m: 5000, fame: 0, h: -1 }, "I said no and the session never happened."],
      ] },
      { t: "The Deadline", i: "23f3", min: 2, d: "The album is due Monday. The artist has recorded nothing usable and wants five beats in three days, all of them different, all of them hits.", c: [
        ["Make five beats in three days", { m: 8000, fame: 5, h: -4, he: -3 }, "I made five and two of them made the album.", 0.6, { m: 3000, fame: 2, h: -4, he: -3 }, "I made five and the artist used none of them."],
        ["Give three and say that is the truth", { m: 5000, fame: 4, h: 1 }, "I gave three and they were better than five."],
        ["Bring in two other producers", { m: 3000, fame: 3, h: 2, s: 1 }, "I brought help and we finished on the last night."],
      ] },
      { t: "The Film Score", i: "1f3ac", min: 4, d: "A director wants me to score a whole film, with an orchestra, in a room full of people who have done this for forty years. I have never written for strings.", c: [
        ["Take it and learn everything", { m: 80000, fame: 8, h: -1, he: -2 }, "I took it and wrote for strings at four in the morning.", 0.55, { m: 30000, fame: 3, h: -3 }, "The orchestra saved me and the score was not mine."],
        ["Take it and bring a real arranger", { m: 60000, fame: 6, h: 2 }, "I brought an arranger and we made something honest.", 0.7, { m: 30000, fame: 4, h: 1 }, "The arranger took over and the director thanked him more than me."],
        ["Decline and keep making records", { m: 15000, fame: 3, h: 3 }, "I declined and the film got a composer from the old school."],
      ] },
      { t: "The Catalog", i: "1f4b0", min: 4, d: "A company offers a fortune for every beat I have ever made. I would still work, but nothing I made would be mine.", c: [
        ["Sell the catalog", { m: 180000, fame: 3, h: 2 }, "I sold it, paid off everything I owed, and sat in an empty room."],
        ["Keep it and license what they want", { m: 60000, fame: 5, h: 3 }, "I kept the catalog and licensed a few songs at a time."],
        ["Refuse and start a label instead", { m: -30000, fame: 6, h: 4 }, "I put the money I had into a label and signed three young producers.", 0.6, { m: -30000, fame: 2, h: -3 }, "The label lost money and I learned what an advance really is."],
      ] },
    ],
    model: [
      { t: "The Open Call", i: "1f3a9", max: 1, d: "An agency open call wants two hundred dollars for portfolio photos, cash only, and promises work in the city. My mother says it looks like a scam.", c: [
        ["Pay the fee", { m: -200, fame: 3, h: 1 }, "I paid and they took photos and sent me to one casting.", 0.4, { m: -200, fame: -2, h: -3 }, "I paid and the office was empty the next week."],
        ["Walk away and find a photographer", { m: 0, fame: 2, s: 2, h: 1 }, "I walked and found a photographer who shot me for free."],
        ["Pay and bring my mother", { m: -200, fame: 2, h: 2 }, "My mother asked the questions and they stopped promising work."],
      ] },
      { t: "The Test Shoot", i: "1f4f7", max: 1, d: "A photographer offers a free test shoot that will build my book. He also asks me to sign a release that lets him sell the photos anywhere for ten years.", c: [
        ["Sign the release", { m: 200, fame: 4, h: -1 }, "I signed and the photos went places I did not expect.", 0.6, { m: 200, fame: 0, h: -3 }, "I signed and the photos turned up in an ad I never agreed to."],
        ["Shoot but limit the release to one year", { m: 0, fame: 3, h: 2, s: 2 }, "He agreed to one year and we shot all day."],
        ["Skip it", { m: 0, fame: 0, h: 2 }, "I skipped it and my book stayed thin."],
      ] },
      { t: "The Measurements", i: "1f4cf", max: 1, d: "My agency says I am two inches too wide for the season and the designer's sample is one size smaller than me. They want that size by next month.", c: [
        ["Lose the weight fast", { m: 0, fame: 4, he: -6, h: -2 }, "I lost it, got the show, and felt faint on the runway.", 0.6, { m: 0, fame: 1, he: -8, h: -3 }, "I lost the weight, got sick, and lost the show."],
        ["Say no and keep my body", { m: 0, fame: 1, he: 3, h: 3 }, "I said no and the agency put me up for different work."],
        ["Find a designer who cuts for me", { m: 0, fame: 3, h: 2, s: 1 }, "I found a designer who wanted the size I am.", 0.65, { m: 0, fame: 0, h: 1 }, "The designer cancelled the fitting and I had no show."],
      ] },
      { t: "The Contract", i: "1f4dd", min: 1, d: "The agency offers an exclusive three-year contract with a buyout clause that costs more than my family makes in a year. They say everyone signs it.", c: [
        ["Sign the exclusive deal", { m: 1000, fame: 4, h: -1 }, "I signed and they sent me to three castings a week.", 0.6, { m: 0, fame: 1, h: -3 }, "I signed and they sent me to nothing and I could not leave."],
        ["Negotiate one year with no buyout", { m: 500, fame: 3, h: 2 }, "I got a year and a clean way out."],
        ["Sign with a smaller agency instead", { m: 800, fame: 2, h: 2, s: 2 }, "I signed small and the bookers knew my name."],
      ] },
      { t: "The Runway", i: "1f457", min: 2, d: "The shoes for the finale are a size too small and the designer wants them worn without complaint. The runway is marble and my feet are already bleeding.", c: [
        ["Wear them and walk", { m: 2000, fame: 5, he: -3, h: -1 }, "I walked the marble in the wrong size and the photos were worth it."],
        ["Ask for the right size", { m: 1000, fame: 3, h: 2 }, "They found a size up and the designer sighed."],
        ["Refuse and wear my own", { m: 0, fame: -2, h: 3 }, "I wore my own and the designer noticed.", 0.6, { m: 0, fame: -4, h: 1 }, "The designer pulled me from the finale."],
      ] },
      { t: "The Photographer's Room", i: "1f512", min: 2, d: "The photographer locks the door and says the best work comes from trust. It is a small studio, the shoot is for a magazine, and my driver is outside.", c: [
        ["Say the shoot is over and leave", { m: 0, fame: 4, h: 2 }, "I walked out and told my agency.", 0.7, { m: 0, fame: 1, h: -2 }, "I walked and the magazine used someone else and the story went nowhere."],
        ["Keep the door open and keep shooting", { m: 2000, fame: 3, h: -1 }, "I opened the door and finished the shoot."],
        ["Call my driver into the room", { m: 0, fame: 2, h: 3 }, "My driver stood in the corner and the photographer behaved."],
      ] },
      { t: "The Location", i: "1f30a", min: 2, d: "The shoot is on a beach with no lifeguard and no permits. The tide comes in at four and the crew has one boat.", c: [
        ["Shoot anyway", { m: 3000, fame: 4, he: -2, h: -1 }, "We shot until the water reached the lights and the photos were perfect.", 0.6, { m: 1000, fame: 1, he: -4, h: -3 }, "The tide took the equipment and we ran."],
        ["Ask for a permit and a lifeguard", { m: -1000, fame: 2, h: 2, s: 1 }, "We got the permit and shot a day later."],
        ["Leave and lose the job", { m: 0, fame: -1, h: 3 }, "I left and the client used another model."],
      ] },
      { t: "The Campaign", i: "1f4fa", min: 2, d: "A big brand wants my face on a campaign, with a morality clause: anything they decide is embarrassing and they can drop me and keep the money.", c: [
        ["Sign it", { m: 40000, fame: 5, h: -2 }, "I signed and the campaign was on every wall in the city.", 0.65, { m: 15000, fame: 2, h: -3 }, "They dropped me over a newspaper photo and kept the fee."],
        ["Negotiate the clause down", { m: 25000, fame: 4, h: 2 }, "I got the clause limited to actual violations.", 0.6, { m: 10000, fame: 2, h: -1 }, "They refused and gave it to someone who signed."],
        ["Turn it down", { m: 0, fame: 0, h: 2 }, "I turned it down and kept my name mine."],
      ] },
      { t: "The Rival", i: "1f465", min: 2, d: "Another model in the same agency has been telling clients I am difficult and that my last show was a favor. She has the bigger book and the booker's ear.", c: [
        ["Confront her in the office", { m: 0, fame: 3, h: -2 }, "I said it to her face and she backed down in front of the booker.", 0.5, { m: 0, fame: -3, h: -3 }, "She cried and the booker believed her."],
        ["Outwork her", { m: 5000, fame: 5, h: 1 }, "I took every job she did not want and booked more than her."],
        ["Tell the booker what she is doing", { m: 0, fame: 2, h: 1 }, "The booker listened and did nothing.", 0.6, { m: 0, fame: -2, h: -2 }, "The booker told her what I said."],
      ] },
      { t: "The Story", i: "1f4f0", min: 2, d: "A paper is going to run a story about my private life, with a photograph from a party and the name of someone I was seeing. My family has not heard any of it.", c: [
        ["Call my family first", { m: 0, fame: 3, h: 3 }, "I called home and told them everything before the paper did."],
        ["Deny everything", { m: 0, fame: -4, h: -2 }, "I denied it and the photograph ran anyway.", 0.3, { m: 0, fame: -2, h: -1 }, "My denial held and the story faded."],
        ["Give the paper an interview and control it", { m: 8000, fame: 6, h: -1 }, "I told the story myself and the paper printed my words.", 0.55, { m: 3000, fame: 2, h: -3 }, "They printed the parts I did not say."],
      ] },
      { t: "The Body", i: "1f957", min: 2, d: "I have been dizzy at three castings in a row and the doctor says my iron is low. The season starts in five weeks and the clothes are cut for a body I do not have right now.", c: [
        ["Follow the doctor and miss the season", { m: -5000, fame: 1, he: 7, h: 3 }, "I ate properly, missed the season, and could stand up without the room moving."],
        ["Push through the season", { m: 10000, fame: 4, he: -6, h: -1 }, "I got through the season and fainted backstage once.", 0.5, { m: 3000, fame: 1, he: -8, h: -3 }, "I collapsed at a fitting and the agency sent me home."],
        ["Do half the season and see a specialist", { m: 3000, fame: 3, he: 4, h: 2 }, "I did half the season and got my blood back."],
      ] },
      { t: "The Charity Show", i: "1f3e5", min: 2, d: "A charity wants a runway show for a children's hospital and has no budget for fees. The same night a brand pays real money for a private show at a hotel.", c: [
        ["Walk the charity show", { m: -2000, fame: 6, h: 4 }, "I walked for the hospital and the kids had the front row."],
        ["Take the brand's money", { m: 20000, fame: 2, h: -1 }, "I took the brand's check and the charity found someone else."],
        ["Ask the brand to sponsor the charity night", { m: 10000, fame: 5, h: 3 }, "The brand wrote a check to the hospital and I walked both shows.", 0.6, { m: 5000, fame: 3, h: 1 }, "The brand said no and I chose the charity."],
      ] },
      { t: "The Agency Fee", i: "1f4b8", min: 2, d: "The agency invoice takes twenty percent of my rate and another fifteen for expenses I never saw. The booker says every model pays it and the contract says he is right.", c: [
        ["Pay it and stay quiet", { m: -3000, fame: 1, h: -1 }, "I paid it and kept working."],
        ["Ask for an itemized statement", { m: 2000, fame: 3, h: 2, s: 2 }, "I asked for the statement and the expenses shrank.", 0.6, { m: 0, fame: 1, h: 1 }, "The statement arrived and proved nothing."],
        ["Leave for an agency that charges less", { m: 5000, fame: 4, h: -1 }, "I moved and the new agency treated me like a client.", 0.55, { m: 0, fame: 0, h: -3 }, "The new agency was smaller and had fewer calls."],
      ] },
      { t: "The Acting Offer", i: "1f3ac", min: 3, d: "A director wants me for a small role in a film: three scenes, a real script, and a coach who says I have no idea what I am doing.", c: [
        ["Take it and train for months", { m: 25000, fame: 7, h: -1, he: -2 }, "I trained for months and the three scenes were mine.", 0.55, { m: 10000, fame: 3, h: -2 }, "I trained and the reviews said I was a model standing in a room."],
        ["Take it and play myself", { m: 40000, fame: 5, h: 1 }, "I played a version of myself and the film was fine."],
        ["Turn it down and stay in fashion", { m: 15000, fame: 2, h: 3 }, "I turned it down and kept my season."],
      ] },
      { t: "The Last Walk", i: "1f3d6-fe0f", min: 4, d: "I am thirty-four and the new season is full of girls who were born after my first cover. A magazine offers a farewell shoot, and an agency offers me a job teaching new faces.", c: [
        ["Do the farewell shoot", { m: 30000, fame: 6, h: 2 }, "I did the shoot and the magazine called it the end of an era."],
        ["Take the teaching job", { m: 20000, fame: 3, h: 4, s: 2 }, "I started teaching and found I was good at it."],
        ["Keep walking and refuse to age out", { m: 10000, fame: 2, h: -2 }, "I kept walking and the calls got rarer every year.", 0.5, { m: 0, fame: -4, h: -3 }, "I kept walking and one season there were no calls at all."],
      ] },
    ],
    chess: [
      { t: "The Club Entry", i: "265f-fe0f", max: 1, d: "The city club charges an entry fee for its weekend tournament. The prize is small, the room is full of old men who have played for fifty years, and I have never faced a clock.", c: [
        ["Pay the fee and play", { m: -100, fame: 4, s: 2, h: 1 }, "I paid and lost two games and won one against a man who congratulated me.", 0.6, { m: -100, fame: 1, h: -1 }, "I paid and lost every game before the lunch break."],
        ["Play the park hustlers for money instead", { m: 300, fame: 3, s: 1, h: 2 }, "I played in the park and learned more in an afternoon than in a year."],
        ["Study for a month and skip this one", { m: 0, fame: 1, s: 4, h: 1 }, "I studied and came back the next month and won the under-section."],
      ] },
      { t: "The Coach", i: "1f4d6", max: 2, d: "A strong player offers lessons at twenty a session. A stack of old tournament books costs the same and never says a word.", c: [
        ["Take the lessons", { m: -800, fame: 4, s: 3, h: 2 }, "I took the lessons and he found the holes in my game in an hour."],
        ["Buy the books", { m: -800, fame: 2, s: 4, h: 1 }, "I bought the books and worked through them alone."],
        ["Split the money between both", { m: -800, fame: 3, s: 3 }, "I bought two books and paid for four sessions.", 0.7, { m: -800, fame: 2, s: 2 }, "I got half of each and neither was enough."],
      ] },
      { t: "The Clock", i: "23f1-fe0f", min: 2, d: "My opponent's flag falls but he claims he made his move before it did. There is no arbiter watching our board and the result decides who wins the section.", c: [
        ["Insist the flag fell", { m: 500, fame: 4, h: -1 }, "I called the arbiter and the game was awarded to me.", 0.6, { m: 200, fame: -2, h: -2 }, "The arbiter believed him and I lost the point."],
        ["Offer a draw", { m: 200, fame: 5, h: 2 }, "I offered the draw and he took it and we both moved on."],
        ["Let it go and play on", { m: 0, fame: 2, h: 3 }, "I let it go and played the position instead of the clock."],
      ] },
      { t: "The Notebook", i: "1f4dc", min: 2, d: "A second offers to sell me his opening notebook, pages of analysis on the players in my next tournament. He wants more than the first prize.", c: [
        ["Buy the notebook", { m: -3000, fame: 2, h: -1 }, "I bought it and the lines held up for two rounds.", 0.6, { m: -3000, fame: 4, h: 1 }, "I bought it and half the pages were wrong."],
        ["Refuse and prepare myself", { m: 0, fame: 3, s: 3, h: 1 }, "I refused and spent the month with my own board."],
        ["Buy it and share it with the field", { m: -3000, fame: 6, h: 3 }, "I bought it and gave copies to the younger players."],
      ] },
      { t: "The Tournament Fees", i: "1f4b5", min: 2, d: "The strong open is across the country and the flight costs more than winning it pays. My job will not give me the week.", c: [
        ["Go and take the week unpaid", { m: -2500, fame: 5, s: 2, h: 1 }, "I went and finished in the top ten and learned what the level felt like."],
        ["Stay home and play the local open", { m: 800, fame: 2, h: 2 }, "I stayed and won the local open against weaker fields."],
        ["Find a sponsor to send me", { m: -500, fame: 4, h: 1, s: 2 }, "A club member paid for the flight and I brought back a report.", 0.55, { m: -2500, fame: 1, h: -1 }, "Nobody sponsored me and I missed the event."],
      ] },
      { t: "The Draw", i: "1f91d", min: 3, d: "In the last round a draw wins me the tournament. My opponent, who needs a win, offers to split the prize money if I agree to a short draw.", c: [
        ["Take the split and the draw", { m: 4000, fame: 3, h: 2 }, "We drew in twelve moves and split the money."],
        ["Refuse and play for the win", { m: 8000, fame: 6, h: -2 }, "I refused and played for the win.", 0.55, { m: 1500, fame: -3, h: -3 }, "I overpressed and lost and the money went with the game."],
        ["Take the draw and report the offer", { m: 5000, fame: 7, h: -1 }, "I took the draw and told the arbiter about the offer.", 0.7, { m: 4000, fame: 4, h: 1 }, "I reported it and the arbiter gave us both a talking-to."],
      ] },
      { t: "The Sponsor", i: "1f4bc", min: 3, d: "A businessman offers to sponsor my year on the circuit: travel, entry fees, and a small salary, in exchange for his name on my jacket and my time at his club.", c: [
        ["Take the sponsorship", { m: 25000, fame: 4, h: 1 }, "I took it and played a full calendar for the first time."],
        ["Take it and negotiate fewer appearances", { m: 18000, fame: 5, h: 3 }, "I got the money and kept my weekends.", 0.65, { m: 12000, fame: 3, h: 1 }, "He agreed and then called in every favor anyway."],
        ["Stay independent", { m: 0, fame: 2, h: 3 }, "I stayed independent and played two events instead of ten."],
      ] },
      { t: "The Rival", i: "1f3c6", min: 3, d: "The player who has beaten me four times in a row gives an interview saying my rating is inflated and my results are against tired men.", c: [
        ["Challenge him to a match", { m: 6000, fame: 7, h: -1 }, "We played a six-game match and I won it in the last game.", 0.5, { m: 1000, fame: -4, h: -3 }, "He beat me again and the interview got funnier."],
        ["Ignore him and keep playing opens", { m: 4000, fame: 3, h: 2 }, "I ignored him and my rating did its own talking."],
        ["Answer in an interview of my own", { m: 1000, fame: 5, h: -1 }, "I answered and the chess press loved it.", 0.6, { m: 0, fame: 2, h: -2 }, "I answered and sounded bitter in print."],
      ] },
      { t: "The Blindfold Exhibition", i: "1f9d1", min: 3, d: "A club offers money for a blindfold exhibition against twenty players at once. I have never played more than six without sight of the board.", c: [
        ["Take the exhibition", { m: 8000, fame: 7, h: -2, he: -2 }, "I played twenty and won eighteen and the room stood up."],
        ["Take it with twelve boards", { m: 5000, fame: 5, h: 1 }, "I played twelve and won all of them.", 0.7, { m: 5000, fame: 4, h: 1 }, "I played twelve and lost to a child in the back row."],
        ["Decline", { m: 0, fame: 1, h: 3 }, "I declined and watched someone else do it."],
      ] },
      { t: "The Accusation", i: "1f4f0", min: 4, d: "A magazine prints that I receive signals from the crowd. There is no proof, the organizer wants a statement, and every opponent is now watching my eyes.", c: [
        ["Ignore it and play", { m: 5000, fame: 4, h: -2 }, "I played and won and the story faded.", 0.6, { m: 2000, fame: -3, h: -3 }, "I played badly and the story stuck."],
        ["Sue the magazine", { m: -15000, fame: 3, h: -2 }, "I sued and got an apology on page nine.", 0.5, { m: -15000, fame: -4, h: -3 }, "The case kept the accusation on every chess page."],
        ["Invite the organizers to search me and my corner", { m: -1000, fame: 8, h: 2 }, "They searched everything and found nothing and printed that."],
      ] },
      { t: "The Kid", i: "1f466", min: 2, d: "A nine-year-old in the open beats me in thirty moves. His father wants to know if I will coach him, and the whole hall is watching me shake his hand.", c: [
        ["Offer to coach him", { m: -1000, fame: 6, h: 3 }, "I offered and his father cried and I started teaching him on Sundays."],
        ["Congratulate him and move on", { m: 1000, fame: 3, h: 1 }, "I congratulated him and went home and studied the game."],
        ["Study him and prepare a rematch", { m: 500, fame: 4, s: 2, h: -1 }, "I studied his games and beat him in the rematch."],
      ] },
      { t: "The Clinic", i: "1f3eb", min: 2, d: "A school asks me to teach chess to a class of twelve-year-olds once a week. The fee is small and the drive is an hour each way.", c: [
        ["Take the class", { m: -500, fame: 6, h: 4 }, "I taught the class and one of them beat her father by Christmas."],
        ["Send them boards and a book instead", { m: -1500, fame: 3, h: 2 }, "I sent boards and books and never met them."],
        ["Say no and keep playing", { m: 2000, fame: 0, h: -1 }, "I said no and played another open."],
      ] },
      { t: "The Federation", i: "1f3db-fe0f", min: 4, d: "The national federation is voting for a new president. One candidate wants to spend the money on junior chess, the other on the national team and his friends.", c: [
        ["Back the junior candidate publicly", { m: -2000, fame: 6, h: 2 }, "I backed the juniors and the candidate won by two votes."],
        ["Stay out of it", { m: 5000, fame: 1, h: 2 }, "I stayed out and the other man won and remembered who helped him."],
        ["Run for the board yourself", { m: -5000, fame: 5, h: -2 }, "I ran and lost and learned how the money moved.", 0.45, { m: -5000, fame: 8, h: 3 }, "I ran and won a seat and spent two years in meetings."],
      ] },
      { t: "The Title Match", i: "1f3c5", min: 4, d: "The world championship is within reach and the preparation costs money and months. My second wants a full team, my family wants me at home, and the champion is better than me.", c: [
        ["Hire a full team and prepare for months", { m: -30000, fame: 9, h: -2 }, "I hired the team and we found the cracks in his opening.", 0.5, { m: -30000, fame: 3, h: -4 }, "We prepared and he played something nobody had seen."],
        ["Prepare alone and save the money", { m: -5000, fame: 5, h: 2 }, "I prepared alone and arrived fresh and underprepared."],
        ["Ask the federation to fund the prep", { m: 20000, fame: 6, h: 1 }, "The federation paid and wanted a say in everything.", 0.55, { m: -20000, fame: 4, h: -1 }, "The federation said no and I paid for half of it myself."],
      ] },
      { t: "The Last Board", i: "1f3b2", min: 5, d: "I have been at the top for fifteen years and the young players are faster with the same ideas. The federation offers a coaching post and a newspaper offers a column.", c: [
        ["Take the coaching post", { m: 25000, fame: 5, h: 4 }, "I took the post and started building a team of young players."],
        ["Take the column and keep playing", { m: 40000, fame: 6, h: 2 }, "I took the column and played a smaller calendar."],
        ["Keep playing full time", { m: 10000, fame: 2, h: -2 }, "I kept playing and the ratings kept finding younger men.", 0.5, { m: 2000, fame: -4, h: -3 }, "I kept playing and fell out of the top fifty."],
      ] },
    ],
    wallstreet: [
      { t: "The First Bonus", i: "1f4b5", d: "The envelope has more money in it than my father made in three years. Half the desk is already talking about cars, and my rent is due.", c: [
        ["Save most of it", { m: 60000, s: 2, h: 1 }, "I saved most of the bonus and slept on a mattress I already owned."],
        ["Spend it on the car and the suit", { m: -20000, fame: 3, h: 3 }, "I bought the car and the suit and looked like I belonged."],
        ["Put it into the market", { m: 40000, fame: 2, h: -1 }, "I put the bonus into my own ideas.", 0.5, { m: -40000, fame: -2, h: -3 }, "I put the bonus into my own ideas and the market disagreed."],
      ] },
      { t: "The Tip", i: "1f4c8", d: "A friend at a competitor tells me his firm is about to be bought. He says it is a sure thing and nobody will ever know where I heard it.", c: [
        ["Trade on it", { m: 80000, fame: -3, h: -1 }, "I traded on it and the money came in a week.", 0.45, { m: -50000, fame: -8, h: -5 }, "The trade was flagged and I spent a month explaining myself."],
        ["Report it to compliance", { m: 0, fame: 5, h: 1 }, "I reported it and compliance opened a file on my friend."],
        ["Do nothing and keep the friendship", { m: 0, fame: 2, h: 3 }, "I did nothing and my friend never knew what I almost did."],
      ] },
      { t: "The Boss's Error", i: "1f4cb", d: "The managing director's model has a formula pointing at the wrong cell. The report goes to the client tomorrow and he does not want to hear about it in front of the room.", c: [
        ["Fix it quietly and tell him after", { m: 10000, fame: 4, h: 1 }, "I fixed it and told him after and he pretended he already knew."],
        ["Show him the error now, in private", { m: 5000, fame: 5, h: -1 }, "I showed him the error and he thanked me with his jaw tight."],
        ["Say nothing and let the report go", { m: 20000, fame: -5, h: -2 }, "I let it go and the client found the error three weeks later.", 0.4, { m: 20000, fame: 2, h: 1 }, "The client never noticed and the boss was pleased."],
      ] },
      { t: "The Client's Money", i: "1f9fe", d: "An old widow wants her savings in something safe. The commission on the fund I am told to sell is ten times the commission on the boring option.", c: [
        ["Sell her the fund", { m: 25000, fame: 2, h: -2 }, "I sold her the fund and the commission paid my rent."],
        ["Put her in the boring option", { m: 4000, fame: 6, h: 3 }, "I put her in the boring option and she called me a good boy."],
        ["Sell half and explain both", { m: 12000, fame: 4, h: 1 }, "I split her money and explained the difference in plain words.", 0.7, { m: 12000, fame: 5, h: 2 }, "I split it and she told every friend about me."],
      ] },
      { t: "The Layoff", i: "1f4c9", d: "The crash takes the firm and the list goes up Friday. My name is not on it. Two people on my team are, and one of them has a baby coming.", c: [
        ["Keep your head down", { m: 30000, fame: -1, h: -2 }, "I kept my head down and survived and hated the elevator."],
        ["Offer to take a pay cut to save a job", { m: -30000, fame: 6, h: 4 }, "I offered the cut and they kept him and cut me instead a little."],
        ["Help the two of them find work", { m: -5000, fame: 5, h: 3, s: 1 }, "I called every number I had and found them both something."],
      ] },
      { t: "The Startup Offer", i: "1f4bc", d: "A friend from business school wants me to run finance at his new fund. The salary is half, the equity is paper, and my bonus is due in eight weeks.", c: [
        ["Leave and take the equity", { m: -20000, fame: 4, h: 2 }, "I left and the fund was real for about a year.", 0.4, { m: 120000, fame: 6, h: 3 }, "I left and the fund sold for more than anyone expected."],
        ["Stay and collect the bonus", { m: 80000, fame: 2, h: -1 }, "I stayed and collected and watched the fund from the outside."],
        ["Stay and invest your own money instead", { m: -30000, fame: 3, h: 1 }, "I stayed and put my own money in his fund.", 0.55, { m: 60000, fame: 4, h: 2 }, "I stayed and my money went with the year."],
      ] },
      { t: "The Charity Gala", i: "1f3e5", d: "The firm's charity gala needs a chairman and a check. The partner who chairs it gets the credit and the room; the check comes out of my bonus.", c: [
        ["Chair it and write the check", { m: -40000, fame: 7, h: 3 }, "I chaired it and the room knew my name by dessert."],
        ["Write a smaller check and stay home", { m: -10000, fame: 1, h: 2 }, "I wrote a small check and stayed home."],
        ["Get the firm to match your check", { m: -20000, fame: 5, h: 2 }, "The firm matched it and the charity got twice the money."],
      ] },
      { t: "The Attestation", i: "1f4dd", d: "Compliance wants my signature on a statement that the trade records are complete. I know two of them were altered by a senior trader last quarter.", c: [
        ["Sign it", { m: 20000, fame: -6, h: -3 }, "I signed and the statement went into the file with my name on it.", 0.5, { m: 20000, fame: -10, h: -6 }, "I signed and the examiners found the alteration six months later."],
        ["Refuse to sign and say why", { m: -30000, fame: 7, h: 1 }, "I refused and wrote my reason in a memo to the general counsel."],
        ["Ask the trader to correct the records first", { m: 5000, fame: 4, h: 2 }, "I asked him to correct them and he did, quietly.", 0.5, { m: -20000, fame: -4, h: -3 }, "He refused and told me to sign or leave."],
      ] },
      { t: "The Family Loan", i: "1f91d", d: "My brother wants fifty thousand for a restaurant. He has the lease, the menu, and no experience, and my mother is asking me to help him.", c: [
        ["Lend him the money", { m: -50000, h: -1, fame: 1 }, "I lent him the money and he opened in the spring.", 0.4, { m: -50000, h: -4, fame: -1 }, "I lent him the money and the restaurant closed in a year."],
        ["Offer to buy a share instead of a loan", { m: -50000, h: 3, s: 2 }, "I bought a share and read the numbers every month."],
        ["Say no and offer help with the business plan", { m: 0, h: 2, s: 2 }, "I said no and spent a weekend on the plan with him."],
      ] },
      { t: "The Reporter", i: "1f4f0", d: "A reporter calls about a deal the firm did last year. She has a document she should not have and a question that could end a partner's career.", c: [
        ["Answer honestly", { m: 0, fame: 6, h: -1 }, "I answered honestly and the story was fair to the firm and hard on the partner."],
        ["Say nothing and hang up", { m: 10000, fame: -2, h: 1 }, "I said nothing and the story ran with someone else's quotes."],
        ["Call the partner and warn him", { m: -10000, fame: -3, h: 2 }, "I warned him and he was grateful and the story got worse."],
      ] },
      { t: "The Margin Call", i: "1f6a8", d: "My personal account is leveraged three to one and the market is down for the fourth day. The broker wants money by noon or he sells everything.", c: [
        ["Put in more money and hold", { m: -50000, h: -3, fame: -1 }, "I put in the money and held and the market came back."],
        ["Sell and take the loss", { m: -30000, h: 1, s: 2 }, "I sold and took the loss and slept that night."],
        ["Borrow from a friend and double down", { m: -50000, h: -2, fame: -2 }, "I borrowed and doubled down and the market kept falling.", 0.35, { m: 80000, h: 3, fame: 2 }, "I borrowed and doubled down and the market turned on the last day."],
      ] },
      { t: "The Regulator", i: "1f3db-fe0f", d: "The examiner wants to interview me about a product I sold two years ago. My boss says the firm's lawyer will sit with me and that I should keep it simple.", c: [
        ["Bring my own lawyer", { m: -20000, fame: 5, h: 1 }, "I brought my own lawyer and the interview went slowly and cleanly."],
        ["Go in with the firm's lawyer", { m: 0, fame: -2, h: -1 }, "I went in with the firm's lawyer and said what the firm needed me to say."],
        ["Cooperate fully and volunteer what you know", { m: -10000, fame: 7, h: -1 }, "I told them everything and the firm was not happy.", 0.6, { m: -30000, fame: 3, h: -3 }, "I told them everything and it went badly for me."],
      ] },
      { t: "The Promotion", i: "1f3c6", d: "There is one managing director seat and two candidates: me and the man who has been my friend since the analyst class. The partners want a decision by Monday.", c: [
        ["Campaign for the seat", { m: 100000, fame: 5, h: -2 }, "I campaigned and got the seat and he stopped calling."],
        ["Split the seat's duties with him", { m: 60000, fame: 4, h: 4 }, "We split the duties and the partners hated it and we both got a piece."],
        ["Withdraw and back him", { m: 30000, fame: 6, h: 3 }, "I backed him and he got the seat and I got the next one."],
      ] },
      { t: "The Divorce", i: "1f494", d: "My marriage has been over for two years and neither of us said it out loud. The lawyers want to divide everything, including the apartment and the retirement account.", c: [
        ["Settle quickly and give more than your share", { m: -50000, fame: 3, h: 4 }, "I settled fast and gave her the apartment and slept again."],
        ["Fight for every dollar", { m: -30000, fame: -3, h: -4 }, "I fought and won most of it and lost the rest of the year."],
        ["Try one last honest conversation", { m: -50000, fame: 4, h: 2 }, "We talked for a night and settled without the lawyers.", 0.5, { m: -45000, h: -4, fame: 2 }, "We talked and it turned into the worst argument of the marriage."],
      ] },
      { t: "The Exit", i: "1f3d6-fe0f", d: "I have enough to stop. A rival fund offers me a partnership, and a small college offers to teach the course I never took as a student.", c: [
        ["Take the partnership", { m: 200000, fame: 5, h: -1 }, "I took the partnership and the money got bigger and the hours stayed the same."],
        ["Take the teaching job", { m: 30000, fame: 6, h: 5 }, "I took the teaching job and taught nineteen-year-olds about risk."],
        ["Start your own fund", { m: -50000, fame: 7, h: 2 }, "I started my own fund and raised it on my name.", 0.5, { m: 150000, fame: 8, h: 1 }, "I started it and the first year was better than the firm's best."],
      ] },
    ],
  });
})();
