(() => {
  "use strict";
  const R = (window.FL_CREATIVE_SC = window.FL_CREATIVE_SC || {});
  const W = (t, f) => ({ t, fx: f || {} });
  const add = (k, a) => ((R[k] = R[k] || []).push(...a));

  add("mod_casting", [
    { t: "Ten Minutes Early", l: "The {agency} open call starts at nine and your mom has you outside at 8:40. Two other girls are already in line with their parents.", min: 14, max: 17, o: [
      ["Stay in line with your mom and check the sign-in sheet", 0.8, W("You're third through the door and the booker writes your name down twice.", { rep: 1, looks: 1 }), W("The line stalls for two hours and your slot gets pushed to the afternoon.", { stress: 2 })],
      ["Walk in early and improvise your walk in front of the booker", 0.45, W("The booker likes the nerve and pulls you in before the crowd.", { fame: 1, rep: 1 }), W("The booker says you cut the line and sends you to the back. Your mom is not happy.", { rep: -1, stress: 3, H: -3 })],
      ["Run next door and print a fresh set of digitals", 0.7, W("The new digitals are sharp and the booker keeps a second copy.", { looks: 1, camera: 1 }), W("The printer jams, you're late, and your only photos are a year old.", { money: -40, stress: 3 }), { cost: 40 }]
    ] },
    { t: "The Fine Print", l: "The {agency} booking sheet has four paragraphs in six-point type. Your mom hands you a pen and the clock is ticking.", min: 15, max: 17, o: [
      ["Read every line out loud to your mom before signing", 0.8, W("Paragraph three hides a two-year renewal. You cross it out and they accept.", { rep: 1, stress: -2 }), W("The room rushes you the whole time and the booker sighs through it.", { stress: 2 })],
      ["Sign it fast to lock the slot", 0.35, W("You get the booking and the job goes great.", { cash: 300, rep: 1 }), W("The contract locks you for two years at a 30% cut. Your mom is furious.", { money: -150, rep: -2, stress: 4 })],
      ["Take the contract home to a lawyer first", 0.7, W("The lawyer kills two bad clauses and the agency accepts the clean version.", { money: -120, rep: 1 }), W("The agency gives your slot away while you wait on the review.", { money: -120, stress: 3 }), { cost: 120 }]
    ] },
    { t: "The Agency That Isn't", l: "A shiny office in {city} wants $600 up front for your 'portfolio package'. The walls are bare and nobody has said the word booking yet.", min: 16, o: [
      ["Walk out and report them to the model's union line", 0.9, W("The complaint gets the office flagged and two other girls walk out with you.", { rep: 2, H: 3 }), W("The report goes nowhere, but you keep your money.", { stress: 1 })],
      ["Pay the $600 for the portfolio package", 0.3, W("The photos are decent and one small brand books you for a test.", { money: -600, looks: 1 }), W("The office is empty two weeks later. No photos, no refund, no contract.", { money: -600, rep: -2, stress: 5 }), { cost: 600 }],
      ["Call one of their 'clients' from the lobby phone", 0.65, W("The client has never heard of them. You leave with proof and warn the others.", { rep: 2, H: 2 }), W("You burn the whole afternoon on hold and miss another casting across town.", { stress: 3 })]
    ] },
    { t: "Open Call, 400 Deep", l: "The line around the {agency} block wraps twice. Four hundred people, two bookers, and a guy selling water for $8.", o: [
      ["Wait it out and study the bookers' taste while you stand", 0.7, W("Three hours later you're one of nine they keep. The waiting paid off.", { rep: 1, looks: 1 }), W("They close the door at 300 people. You spent the day on a sidewalk for nothing.", { stress: 3 })],
      ["Slide into the express line with an intern badge", 0.35, W("Nobody checks and you get seen in ten minutes.", { fame: 1, rep: 1 }), W("The intern spots you and the booker blacklists you for the season.", { rep: -3, stress: 4, H: -3 })],
      ["Leave and email the agency digitals with a short note", 0.75, W("A booker replies that night: come in Thursday, skip the line.", { rep: 2, hype: 2 }), W("The email sits in a full inbox and the season starts without you.", { stress: 1, rep: -1 })]
    ] },
    { t: "The Callback", l: "Second round at {agency}. They want one look and give you forty minutes to decide. Your mom is waiting in the car.", min: 16, max: 17, o: [
      ["Bring the bold look they haven't seen yet", 0.55, W("The room goes quiet in a good way. You're the last name they write down.", { fame: 2, camera: 2 }), W("The bold look reads as a costume and the booker moves on fast.", { rep: -1, stress: 3 })],
      ["Bring the clean, classic look you know works", 0.8, W("Booked. The booker says you're the safest pair of hands in the room.", { rep: 1, cash: 250 }), W("Safe isn't memorable today. They go with somebody louder.", { stress: 2 })],
      ["Ask your mom to grab the belt you left at home", 0.7, W("She's back in twenty minutes with the exact piece the look needed.", { looks: 1, H: 4 }), W("She hits traffic and you walk in with half a look.", { stress: 3, H: -2 })]
    ] },
    { t: "The Hard No", l: "The booker doesn't look up. 'Not this season.' Your mom squeezes your hand and the next girl is already walking in.", min: 14, max: 17, o: [
      ["Ask what would make you ready next season", 0.85, W("She actually answers: fix your walk, come back in March. You leave with a plan.", { rep: 1, walk: 1, H: 3 }), W("She shrugs and repeats herself. You leave with nothing but the walk home.", { stress: 2 })],
      ["Take it public and post about the agency's 'impossible standards'", 0.3, W("The post blows up and a smaller agency slides into your DMs.", { fame: 3, fol: 600 }), W("The industry talks to each other. Two agencies quietly pass on you.", { rep: -3, stress: 4, H: -4 })],
      ["Book a paid portrait session to rebuild your book", 0.65, W("The new photos are stronger than anything the agency had.", { money: -200, looks: 2, camera: 1 }), W("The photographer rushes the shoot and the photos look like a school picture.", { money: -200, stress: 2 }), { cost: 200 }]
    ] },
    { t: "Mom In The Waiting Room", l: "You're sixteen and the casting director says parents wait outside. Your mom is the only one who read the contract.", min: 16, max: 17, o: [
      ["Ask if she can sit in for the contract talk only", 0.75, W("The director allows it and your mom catches a clause nobody else asked about.", { rep: 1, H: 4 }), W("The director says no and the room gets awkward for a second.", { stress: 2 })],
      ["Go in alone and handle it yourself", 0.6, W("You hold your own and the director respects it. Booked for the test.", { rep: 2, cash: 150 }), W("You miss a detail in the deal and sign away your image for a year.", { rep: -2, stress: 4, H: -3 })],
      ["Call {agency} and ask them to send a chaperone", 0.7, W("A booker shows up and everything stays professional. Your mom relaxes.", { rep: 1, stress: -2 }), W("The booker is two hours late and the casting slot is gone.", { stress: 3, rep: -1 })]
    ] }
  ]);

  add("mod_shoot", [
    { t: "The Silent Photographer", l: "Forty frames in and the photographer hasn't said a word. You have no idea if this is going great or falling apart.", o: [
      ["Push through and give them something to react to", 0.55, W("Frame sixty is the one. He finally nods and shows the client.", { camera: 2, looks: 1 }), W("You overdo it and every frame after that gets worse.", { stress: 3, camera: -1 })],
      ["Stop and ask for one specific direction", 0.8, W("He says 'chin down, less smile' and the rest of the shoot flies by.", { camera: 2, rep: 1 }), W("He says 'just keep doing what you're doing' and stays silent.", { stress: 2 })],
      ["Call your agent and ask them to handle it", 0.6, W("The agent calls the studio and the photographer loosens up immediately.", { rep: 1, stress: -3 }), W("The agent is in a meeting and texts back an hour later.", { stress: 3, rep: -1 })]
    ] },
    { t: "Bad Skin, Big Shoot", l: "A campaign day at {brand} and your skin picked today to break out. Makeup has ten minutes and a full schedule.", min: 15, o: [
      ["Tell makeup and let them work with it", 0.85, W("They cover it clean and the client never notices a thing.", { looks: 1, stress: -2 }), W("The cover-up cracks under the lights and retouching eats the budget.", { stress: 3, looks: -1 })],
      ["Slap on a harsh overnight peel you found online", 0.3, W("It stings, but the redness calms down by call time.", { looks: 1, stress: 1 }), W("Your face burns red and makeup can't hide it. The shoot gets cut short.", { He: -5, stress: 6, looks: -2, H: -3 })],
      ["Ask production to shoot the wide shots first", 0.7, W("The schedule bends and by close-up time your skin has calmed down.", { camera: 1, rep: 1 }), W("The client refuses to reshuffle and wants close-ups first.", { stress: 3 })]
    ] },
    { t: "No Water For Miles", l: "The location is a rock quarry an hour outside {city}. No shade, no water station, and the stylist is already dizzy.", min: 16, o: [
      ["Stop the shoot until production brings water and shade", 0.85, W("Production scrambles, the crew thanks you, and the day finishes safely.", { rep: 2, H: 3 }), W("The producer argues, the day runs long, and everybody blames you.", { rep: -1, stress: 4 })],
      ["Tough it out until the last frame", 0.35, W("You get through it and the shots look incredible in that sun.", { camera: 2, looks: 1 }), W("You nearly pass out and the crew has to sit you down in the van.", { He: -4, stress: 5, H: -4 })],
      ["Buy water and shade for the whole crew at the gas station", 0.9, W("Six cases of water and a pop-up tent. The crew loves you forever.", { money: -90, rep: 2, H: 2 }), W("The gas station is sold out and you drive back empty-handed.", { money: -90, stress: 2 }), { cost: 90 }]
    ] },
    { t: "The Sample Size", l: "The look was made for someone else. Wardrobe wants you to 'make it work' and the zipper won't close.", min: 15, o: [
      ["Ask wardrobe to pin and alter it properly", 0.8, W("Forty minutes of pins and the look finally sits right on you.", { looks: 1, rep: 1 }), W("Wardrobe huffs, the pins show on camera, and the look gets dropped.", { stress: 3 })],
      ["Hold your breath and squeeze into it", 0.3, W("You get through the first frames before anyone notices.", { camera: 1, stress: 2 }), W("The seam rips in front of the designer. You can't breathe and the day stops.", { He: -3, rep: -2, stress: 5, H: -3 })],
      ["Tell the client the sample is the wrong size for anybody", 0.7, W("The client agrees, calls in a second look, and the day keeps moving.", { rep: 2, stress: -2 }), W("The client takes it personally and the mood on set goes cold.", { rep: -1, stress: 3 })]
    ] },
    { t: "He Shut The Door", l: "The photographer keeps asking for shots 'just for him' and tells the assistant to close the door. You're sixteen and your chaperone is in the lobby.", min: 16, max: 17, o: [
      ["Walk out and call your mom and the agency right now", 0.9, W("The agency pulls the job and bans him from their sets. You're safe.", { rep: 2, H: 4, stress: -2 }), W("The agency takes a day to respond and you lose the booking.", { stress: 3, rep: -1 })],
      ["End the shoot and report it to the producer", 0.8, W("The producer shuts the studio down and the client backs you completely.", { rep: 2, H: 3 }), W("The producer shrugs it off and you have to leave the set on your own.", { stress: 4, H: -2 })],
      ["Stay quiet and finish the shoot because you need the money", 0.3, W("You get paid and never take a job from him again.", { cash: 300, stress: 4 }), W("It gets worse, the money is short, and you feel awful for a week.", { cash: 300, He: -3, stress: 7, H: -6 })]
    ] },
    { t: "The Session That Sings", l: "Everything clicks. The light, the hair, the music, the mood. You've never felt this good in front of a lens.", o: [
      ["Keep going past the schedule for extra frames", 0.55, W("The last twenty frames end up in the campaign. Nobody complains.", { camera: 2, fame: 1, stress: 2 }), W("You burn out and the final frames are all tired eyes.", { stress: 4, camera: -1 })],
      ["Wrap on time and thank the crew by name", 0.9, W("The crew remembers you. Three of them request you on their next job.", { rep: 2, H: 2 }), W("The client wanted more and says so in the review.", { rep: -1, stress: 2 })],
      ["Ask the photographer for portfolio extras after wrap", 0.7, W("He stays an hour and you leave with the best book shots you've had.", { money: -150, camera: 2, looks: 1 }), W("He's already packed the lights and the studio is booked.", { money: -150, stress: 2 }), { cost: 150 }]
    ] }
  ]);

  add("mod_runway", [
    { t: "Backstage At 8:43", l: "Forty models, one clothing rack, eight minutes to showtime. Somebody just took your second look off the hanger.", min: 16, o: [
      ["Stand by your rack and guard every piece", 0.8, W("Your looks go out in order and the dresser knows your name now.", { walk: 1, rep: 1 }), W("You miss your hair call and go out half-styled.", { stress: 3, looks: -1 })],
      ["Grab whatever's left and roll with it", 0.45, W("The wrong jacket ends up looking right and the designer loves it.", { fame: 1, walk: 1 }), W("You walk in the wrong look and the designer notices on the monitor.", { rep: -2, stress: 4 })],
      ["Tip a dresser to keep an eye on your rack", 0.85, W("She guards your pieces like a bodyguard and everything lands.", { money: -80, rep: 1, walk: 1 }), W("The dresser gets pulled to another line and your look disappears anyway.", { money: -80, stress: 3 }), { cost: 80 }]
    ] },
    { t: "Down On The Runway", l: "Halfway down the runway your heel catches and you're on one knee in front of three hundred people.", o: [
      ["Get up and finish the walk like it was planned", 0.7, W("The crowd claps and the clip goes around the shows the next day.", { fame: 2, rep: 1, hype: 3 }), W("You rush it and the rest of the walk looks rattled.", { stress: 4, rep: -1 })],
      ["Stop, sit down and check your ankle", 0.85, W("Your ankle is swelling. Medical pulls you, but the crew respects you for stopping.", { He: 1, rep: 1, stress: -1 }), W("It's just a bruise and you gave up the finale slot for nothing.", { rep: -1, stress: 3 })],
      ["Kick the shoes off and do the finale barefoot", 0.5, W("Barefoot, chin up, the designer walks out and hugs you.", { fame: 3, walk: 2, hype: 4 }), W("You step on something backstage and the finale becomes a limp.", { He: -3, stress: 5, H: -2 })]
    ] },
    { t: "The Big One", l: "Your first show for a house that flies you to {city}. Thirty seconds of walk and a director counting you down.", min: 17, o: [
      ["Follow the director's count exactly", 0.85, W("Clean, on beat, exactly what they asked for. They book you again.", { walk: 1, rep: 2, cash: 800 }), W("You're so focused on the count that the walk looks stiff.", { stress: 2, walk: -1 })],
      ["Take your time and make the walk your own", 0.5, W("The extra beat gets a gasp from the front row and a clip that travels.", { fame: 3, walk: 2, hype: 5 }), W("You're three counts slow, the next girl walks into you, and the line breaks.", { rep: -3, stress: 5, H: -3 })],
      ["Pay a walk coach for a crash session the night before", 0.75, W("Her notes fix your arms and the walk lands exactly how you pictured.", { money: -180, walk: 2, camera: 1 }), W("The coach's style fights yours and you second-guess every step.", { money: -180, stress: 3 }), { cost: 180 }]
    ] },
    { t: "Three Minutes To Change", l: "The designer pulls your closing look and hands you something two sizes off. The lineup is already moving.", min: 16, o: [
      ["Adapt on the spot and make it work", 0.6, W("You own the change and it reads like a choice, not a mistake.", { walk: 2, fame: 1 }), W("The look swallows you and the closing walk gets lost in fabric.", { rep: -1, stress: 3 })],
      ["Tell the designer it doesn't fit and ask for your look back", 0.75, W("He likes that you said something and gives you the original look.", { rep: 2, stress: -2 }), W("He says 'wear it or don't walk' and you have thirty seconds to decide.", { stress: 4 })],
      ["Ask the dresser to pin it in the wings", 0.7, W("Six pins later it fits and the finale looks sharp.", { rep: 1, walk: 1 }), W("A pin pops mid-walk and you catch the fabric with one hand.", { stress: 3, walk: -1 })]
    ] },
    { t: "The Rival In The Wings", l: "{rival} is standing on your hem in the wings and smiling about it. Your cue is in ten seconds.", min: 16, o: [
      ["Call it out to the dresser and step away", 0.85, W("The dresser moves {rival} to the other side of the line and you walk clean.", { rep: 1, walk: 1 }), W("The dresser is busy and {rival} gets one more shot at your hem.", { stress: 3 })],
      ["Retaliate and step on {rival}'s train", 0.3, W("She trips and you both laugh it off backstage.", { hype: 2, rep: 1 }), W("A camera catches the whole thing. The show bans you both.", { rep: -4, stress: 5, H: -3 })],
      ["Swap into your spare shoes and keep your distance", 0.75, W("You walk clean and nobody can touch your shoes in the wings.", { walk: 1, stress: -2 }), W("Your spare shoes kill your feet by the third walk.", { stress: 3, He: -1 })]
    ] },
    { t: "Four Cities, Four Shows", l: "Two days, four cities, three hours of sleep. Your agent texts a fifth show for tomorrow morning.", min: 17, o: [
      ["Sleep on the plane and skip the afterparty", 0.85, W("You show up rested and the fifth show is your best of the week.", { rep: 2, H: 2, stress: -3 }), W("You wake up puffy and your face needs a full hour of makeup.", { stress: 3, looks: -1 })],
      ["Push through on energy drinks and no sleep", 0.3, W("You make every call time and somehow the photos look great.", { cash: 1200, fame: 1 }), W("You black out in hair and makeup. The agency pulls you from the rest of the week.", { He: -5, stress: 7, money: -300, H: -4 })],
      ["Ask the agency to cut one city", 0.75, W("The agent shuffles the schedule and you keep the best-paying show.", { rep: 1, cash: 500, stress: -2 }), W("The client drops you for 'unreliability' and the agent is annoyed.", { rep: -2, money: -200, stress: 3 })]
    ] }
  ]);

  add("mod_brand", [
    { t: "The National Campaign", l: "{brand} wants you for a campaign across six billboards. Their first offer is low and the shoot is next week.", o: [
      ["Take the offer as it is", 0.85, W("Signed, shot, and on every billboard in {city} by the weekend.", { cash: 2500, fame: 2, rep: 1 }), W("The shoot runs long and the low fee barely covers your week.", { cash: 1200, stress: 3 })],
      ["Counter with a number twice as high", 0.5, W("They don't blink. You sign for more than you asked and they want you again.", { cash: 5000, fame: 3, rep: 1 }), W("They say the budget is fixed and move to the next name on their list.", { rep: -1, stress: 3 })],
      ["Ask for the usage terms and have a lawyer read them", 0.8, W("The lawyer gets you a share of the billboard placements. Worth every cent.", { money: -250, cash: 4200, rep: 2 }), W("The delay costs you the week and the brand goes with someone else.", { money: -250, stress: 3 }), { cost: 250 }]
    ] },
    { t: "Twelve Months, One Brand", l: "{brand} offers a year as their face. Good money, but they want you wearing nothing else, ever.", min: 18, o: [
      ["Sign the full exclusivity deal", 0.55, W("The money hits and your face is on buses, bags and billboards all year.", { cash: 6000, fame: 4, rep: 2 }), W("A better offer lands in month two and you can't touch it.", { cash: 6000, rep: -1, stress: 3 })],
      ["Negotiate it down to one product category only", 0.8, W("They agree. You keep your freedom and most of the money.", { cash: 4000, rep: 2, H: 2 }), W("They cut the fee in half and make you feel small about it.", { cash: 2000, stress: 3 })],
      ["Walk away and keep your options open", 0.6, W("Two weeks later a rival brand offers double for a shorter run.", { cash: 7000, fame: 2 }), W("Nobody else calls for three months and the moment passes.", { rep: -1, money: -300, stress: 3 })]
    ] },
    { t: "Cancelled Over A Post", l: "{brand} sees your post about the strike and wants you gone from the campaign. They're asking for the money back.", min: 18, o: [
      ["Apologize and take the post down", 0.7, W("They keep the campaign and the check clears.", { cash: 1500, rep: -1, H: -2 }), W("They drop you anyway and the post is already gone.", { money: -800, rep: -2, stress: 4 })],
      ["Stand by the post and say it publicly", 0.45, W("The story spreads, people rally, and a brand that shares your values calls.", { fame: 3, fol: 2000, rep: 2 }), W("Two other brands quietly pull their offers.", { money: -1500, rep: -2, stress: 4 })],
      ["Let your lawyer handle the contract terms", 0.8, W("No morality clause covers opinions. They pay you out and move on.", { money: -300, cash: 1800, rep: 1 }), W("The lawyer finds nothing and the brand keeps the advance.", { money: -300, rep: -1, stress: 3 }), { cost: 300 }]
    ] },
    { t: "Name Your Number", l: "The brand asks what you charge for a two-day shoot. You have never said a number out loud before.", o: [
      ["Quote your dream number and hold it", 0.5, W("They say yes without blinking. You should have asked for more.", { cash: 3500, rep: 2 }), W("They laugh and go with the model who quoted half.", { rep: -1, stress: 3 })],
      ["Quote the rate you've seen other models get", 0.85, W("Accepted on the spot with a second day added.", { cash: 2200, rep: 1, hype: 1 }), W("They counter lower and you take it to keep the relationship.", { cash: 1400, stress: 2 })],
      ["Hand the negotiation to your agent", 0.75, W("Your agent gets you above your dream number plus travel.", { cash: 4000, rep: 1 }), W("The agent is slow and the brand books someone else in the meantime.", { rep: -1, stress: 3 })]
    ] },
    { t: "The Invoice That Sits", l: "{brand} owes you for two days of work. The invoice is sixty days old and the emails have stopped being answered.", min: 18, o: [
      ["Send one more polite follow-up with a deadline", 0.7, W("Accounting apologizes and the full amount lands the next morning.", { money: 1800, rep: 1 }), W("Silence. Another month goes by and the invoice grows cold.", { stress: 3 })],
      ["Post the unpaid invoice publicly", 0.35, W("The post goes viral and they pay within a day to stop the noise.", { money: 1800, fame: 2, rep: -1, hype: 4 }), W("Lawyers send you a letter and the brand never works with you again.", { rep: -3, money: -500, stress: 5 })],
      ["Hire a collections lawyer", 0.8, W("The letterhead does the trick. Paid in full plus late fees.", { money: 2100, rep: 1 }), W("The lawyer bills you and the brand still hasn't paid.", { money: -300, stress: 3 }), { cost: 300 }]
    ] },
    { t: "The Exclusivity Trap", l: "A rival brand wants you for a two-week campaign. Your current contract says you can't. {brand} is watching.", min: 18, o: [
      ["Ask {brand} for a written exception", 0.75, W("They agree for a small fee split and everybody stays happy.", { money: -200, cash: 1500, rep: 2 }), W("They say no and remind you what breaking the contract costs.", { rep: -1, stress: 3 })],
      ["Take the rival job and hope nobody checks", 0.3, W("It runs quietly and you pocket both checks.", { cash: 2500, stress: 2 }), W("A client sends both campaigns to your current brand. Legal letter, penalty, cancelled contract.", { money: -3000, rep: -4, stress: 6 })],
      ["Turn the rival brand down and stay loyal", 0.85, W("{brand} hears about it and renews you for another year at a higher rate.", { cash: 3000, rep: 2, H: 2 }), W("The rival brand hires {rival} and the campaign blows up without you.", { rep: -1, stress: 2 })]
    ] }
  ]);

  add("mod_agency", [
    { t: "The Twenty Percent", l: "{agency} will represent you for 20% of everything. The agent slides the pen across the table and smiles.", min: 16, o: [
      ["Sign it and get to work", 0.8, W("Two bookings in three weeks. The 20% stings less when the checks are real.", { cash: 900, rep: 1 }), W("Six weeks, one small booking, and 20% of almost nothing.", { cash: 200, stress: 3 })],
      ["Counter at 15% for the first year", 0.6, W("They meet you at 17% with a review in six months. Respect earned.", { cash: 700, rep: 2 }), W("The agent says 20% or nothing and starts packing up.", { stress: 3, rep: -1 })],
      ["Ask your mom to call a lawyer before you sign", 0.75, W("The lawyer trims the term from five years to two. Worth the fee.", { money: -200, rep: 2, H: 3 }), W("The agent takes the delay as an insult and stops returning calls.", { money: -200, stress: 3 }), { cost: 200 }]
    ] },
    { t: "Five Jobs A Week", l: "Your agent says yes to everything now. Five shoots this week, one at 6AM, and you haven't eaten a real meal since Tuesday.", min: 16, o: [
      ["Push back and set a limit of three jobs a week", 0.8, W("The agent grumbles but respects it. Your work gets sharper and so do the checks.", { rep: 2, cash: 600, stress: -3, H: 3 }), W("The good jobs start going to {rival} and you get the scraps.", { rep: -1, cash: 200, stress: 3 })],
      ["Take every single job and prove you can handle it", 0.3, W("You survive the week and the agency calls you their machine.", { cash: 1500, fame: 1 }), W("You fall asleep standing up mid-shoot. The client complains and the agency pulls you for a week.", { He: -4, stress: 7, money: -400, H: -4 })],
      ["Ask your mom to talk to the agency with you", 0.7, W("Your mom in the room changes the whole tone. Fewer jobs, better jobs.", { rep: 1, stress: -4, H: 4 }), W("The agency says this is normal and your mom leaves angry.", { stress: 3, H: -2 })]
    ] },
    { t: "Going Solo", l: "You've got two brands who book you directly and an agency taking 20% for emails you could send yourself.", min: 18, o: [
      ["Leave and go freelance tomorrow", 0.5, W("You keep every dollar and learn the paperwork in a month. Free.", { cash: 2200, rep: 1, hype: 2 }), W("Your contract has a six-month no-solicit clause. They sue for the bookings.", { money: -1500, rep: -3, stress: 5 })],
      ["Stay and renegotiate the split", 0.8, W("They drop to 12% to keep you and the clients still come through them.", { cash: 1400, rep: 2 }), W("They refuse and remind you who got you the first booking.", { stress: 3 })],
      ["Take the clients to a small lawyer first", 0.75, W("The lawyer gets you a clean exit with no clause broken.", { money: -350, cash: 1800, rep: 2 }), W("The lawyer says the contract holds and you have to wait six months.", { money: -350, stress: 3 }), { cost: 350 }]
    ] },
    { t: "The Switch", l: "Another agency in {city} wants you. They're smaller, hungrier, and they book the editors you actually want.", min: 18, o: [
      ["Leave {agency} and sign with the new one", 0.55, W("Three editorials in two months. The small agency treats you like their only client.", { rep: 2, cash: 1200, fame: 1 }), W("The new agency is all talk. You left a steady book for nothing.", { cash: 200, rep: -2, stress: 4 })],
      ["Stay but ask {agency} for the jobs you actually want", 0.75, W("They finally push you to the bookers who count.", { rep: 2, cash: 800 }), W("They promise and nothing changes for another season.", { stress: 3 })],
      ["Tell {agency} about the offer and use it as leverage", 0.65, W("{agency} ups their game to keep you. The threat did the work.", { rep: 1, cash: 1000, stress: -2 }), W("They tell you to take it and stop calling.", { rep: -2, stress: 4 })]
    ] },
    { t: "The Debt", l: "{agency} says you owe them $2,400 for 'advances and portfolio costs' you don't remember agreeing to.", min: 18, o: [
      ["Ask for an itemized bill with receipts", 0.8, W("Half the charges vanish when they have to produce receipts. You owe $900.", { money: -900, rep: 1, stress: -2 }), W("They send a one-page list with no receipts and start deducting from your checks.", { money: -900, stress: 4 })],
      ["Just pay it and keep the peace", 0.7, W("Debt cleared and your checks come through clean again.", { money: -2400, stress: -2, rep: 1 }), W("You pay and they 'find' another $600 the next month.", { money: -2400, rep: -1, stress: 4 })],
      ["Refuse to pay and get a lawyer involved", 0.55, W("The lawyer finds the charges unenforceable. You owe nothing and walk.", { money: -400, rep: 2, H: 2 }), W("You spend more on the lawyer than the bill was worth.", { money: -1200, stress: 4 }), { cost: 400 }]
    ] },
    { t: "The Mentor", l: "A model whose face you grew up seeing asks if she can walk you into your first big agency meeting. She's retired now and has nothing to gain.", min: 15, o: [
      ["Say yes and listen to everything she tells you", 0.9, W("She fixes your posture, your book and the way you talk money. The meeting goes perfect.", { rep: 3, walk: 1, H: 4 }), W("Her advice is twenty years old and the bookers want something newer.", { stress: 2 })],
      ["Ask her to mentor you for a full season", 0.7, W("She agrees. By the end of the season you're booking the jobs she used to book.", { rep: 3, fame: 2, cash: 1000 }), W("She's traveling all season and the calls stop after two weeks.", { stress: 2 })],
      ["Thank her and do it on your own", 0.6, W("You handle the meeting alone and the bookers respect the nerve.", { rep: 2, cash: 500 }), W("You freeze at the meeting and the bookers move on.", { stress: 4, rep: -1 })]
    ] }
  ]);
})();
