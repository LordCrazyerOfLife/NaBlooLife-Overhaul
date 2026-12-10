/* Job events for 1800s / early-1900s professional careers. Added on top of the generic family events.
 * Key: "1800s:<job title>" (see dev/job_events_1800s_test.js for the full title list).
 * Event shape: { t, s (image in jobev/, no .png), d, p? "cw"|"cust", c: [[label, fx, logLine, chance?, failFx?, failLog?], ...] }
 * fx keys: h he s l m w r hit fire. r only with p. chance needs failFx+failLog.
 * Placeholders: {emp} {first} {him} {his} {His} {himself} {He} {he} (non-emp only with p). */
(() => {
  "use strict";
  const JE = (window.JOB_EVENTS ||= {});
  const put = (title, list) => {
    const k = "1800s:" + title;
    const have = (JE[k] ||= []);
    const known = new Set(have.map((e) => e.t));
    for (const e of list) if (!known.has(e.t)) have.push(e);
  };

  // ── Batch 1: medicine, church, engineering, science ──
  put("Surgeon", [
    {
      t: "An Amputation Without Ether", s: "knife", p: "cw",
      d: "A carter's leg is crushed under a dray wheel and the theatre at {emp} has nothing to dull the pain but a strap and a leather gag. {first} holds the lamp and looks ready to faint.",
      c: [
        ["Take the leg off in three minutes flat", { w: 6, he: -4, h: -3, m: 120 }, "I took a crushed leg off in three minutes at {emp} before the man's strength ran out."],
        ["Dose him with laudanum and wait", { he: 2, w: -3, h: 2, m: 40 }, "I dosed the carter with laudanum at {emp} and waited for his courage to come back."],
        ["Send him to the infirmary instead", { h: 3, w: -6, m: -40 }, "I refused the case at {emp} and sent the carter to the infirmary."],
      ],
    },
    {
      t: "The Carbolic Argument", s: "hospital",
      d: "A young house surgeon back from Edinburgh insists on carbolic acid on hands, instruments, and even the air of the ward. The senior men at {emp} call it a fad and a waste of acid.",
      c: [
        ["Try his carbolic spray on your next case", { w: 4, s: 2, h: 2, m: 40 }, "I used a carbolic spray on a wound at {emp} and the ward noticed.", 0.65, { w: -4, h: -3, m: -40 }, "I tried the carbolic spray at {emp}, soaked my gown through, and the wound went bad anyway."],
        ["Keep the old clean-lint dressing", { w: 3, he: 1, h: -1 }, "I kept to the old lint dressing at {emp} and let the young man argue alone."],
        ["Write down every case and count the fevers", { s: 2, h: 1, w: 1 }, "I began counting fevers against dressings at {emp}, which the senior men found tiresome."],
      ],
    },
    {
      t: "A Subject From the Churchyard", s: "skull", p: "cust",
      d: "A resurrectionist offers {first} a fresh subject from the churchyard, still in the sack, and wants paying before the anatomy school at {emp} opens its doors.",
      c: [
        ["Buy it and ask nothing", { m: -60, s: 2, h: -3 }, "I bought a churchyard subject at {emp} and never asked where it came from."],
        ["Refuse and send for the constable", { h: 4, w: 2, r: -2 }, "I turned a resurrectionist away from {emp} and sent for the constable."],
        ["Take it and split the cost with the students", { m: -20, w: 3, h: -2 }, "I took the subject for {emp} and made the students pay their share of it."],
      ],
    },
    {
      t: "Two Dozen in the Gallery", s: "theatre-logo",
      d: "Students and a few fashionable ladies crowd the gallery to watch you cut at {emp}. The bigger the crowd, the faster they expect your knife to move.",
      c: [
        ["Give them a swift, showy incision", { w: 5, h: -2, m: 40 }, "I gave the gallery at {emp} a swift and showy piece of cutting.", 0.55, { w: -5, h: -4, m: -20 }, "I cut too fast for the gallery at {emp} and had to repair my own work in front of them."],
        ["Ask the gallery to clear the room", { h: 3, w: -2, m: -10 }, "I cleared the gallery at {emp} so I could work in peace."],
        ["Talk the students through every step", { s: 2, w: 2, m: 10 }, "I talked a room of students through the whole operation at {emp}."],
      ],
    },
    {
      t: "A Midnight Call to a Great House", s: "bag-money",
      d: "A titled family at {emp} sends its carriage to have you bleed a gouty grandfather, and the fee would cover a month of the charity ward.",
      c: [
        ["Take the carriage and the fee", { m: 400, w: -2, h: -2 }, "I rode to a great house at midnight and took a fat fee from a gouty old man."],
        ["Stay with the charity cases and send apologies", { h: 4, w: 3, m: -100 }, "I stayed with the charity cases at {emp} and sent my apologies to the great house."],
        ["Go to the house, then come back to the ward", { m: 220, he: -3, h: 1 }, "I bled a lord at midnight and still came back to the ward at {emp} before dawn."],
      ],
    },
    {
      t: "Fever in the Female Ward", s: "bed-person",
      d: "Three women in the ward at {emp} have gone hot and delirious after surgery, and the matron blames the new dressings you ordered.",
      c: [
        ["Open the windows, scrub the boards, boil the linen", { w: 2, he: -3, h: 2 }, "I had the ward at {emp} scrubbed, boiled, and aired out after the fevers.", 0.7, { w: -3, h: -3 }, "I scrubbed the ward at {emp} and two more women still went into fever."],
        ["Shut the ward and lose the beds", { w: -2, h: 3, m: -60 }, "I shut the fever ward at {emp} and lost the beds for a fortnight."],
        ["Dose them with brandy and sit up with them", { he: 2, h: -2, w: 1 }, "I sat up with the fevered women at {emp} and kept them dosed with brandy."],
      ],
    },
  ]);

  put("Clergyman", [
    {
      t: "A Sermon on the New Geology", s: "book",
      d: "A copy of Lyell has reached the rectory at {emp}, and the young men of the parish want to know how the earth can be older than the Bible allows.",
      c: [
        ["Preach that the rocks are God's slow handwriting", { s: 2, h: 1, w: 1 }, "I preached at {emp} that the rocks were God's slow handwriting."],
        ["Preach hard against the geologists", { w: 3, h: -2, s: -1 }, "I preached against the geologists at {emp} and pleased the older farmers."],
        ["Say nothing and hope the talk dies down", { h: -1, w: -2 }, "I kept my mouth shut about the new geology at {emp} and lost the young men's respect."],
      ],
    },
    {
      t: "Darwin in the Parish", s: "old-person-male", p: "cust",
      d: "{first} has read the new book on species and waits for you after service at {emp} with red eyes, asking whether {he} still has a soul.",
      c: [
        ["Sit down and talk it through with {him}", { he: -2, h: 3, w: 1 }, "I sat an hour with {first} after service at {emp} and talked about the soul."],
        ["Tell {him} to burn the book", { w: 2, h: -3, r: -2 }, "I told {first} to burn the book and was not gentle about it."],
        ["Lend {him} your own books and let {him} judge", { s: 1, h: 2, w: 1 }, "I lent {first} my own books and let {him} make up {his} own mind."],
      ],
    },
    {
      t: "The Bishop's Visitation", s: "church",
      d: "The bishop comes to {emp} and finds the pews half empty, the roof leaking over the pulpit, and the parish clerk drunk in the vestry.",
      c: [
        ["Blame the parish and ask him for funds", { m: 100, w: -2, h: -1 }, "I blamed the parish and coaxed a little money for the roof at {emp}."],
        ["Take the blame yourself and ask for nothing", { h: 3, w: 1, m: -20 }, "I took the blame for the empty pews at {emp} and asked the bishop for nothing."],
        ["Hide the clerk and patch the roof before he arrives", { m: -70, w: 3, h: -1 }, "I hid the drunken clerk and patched the roof at {emp} before the bishop saw either.", 0.6, { w: -3, h: -2 }, "I hid the clerk at {emp} and the bishop found him asleep behind the organ anyway."],
      ],
    },
    {
      t: "Cholera in the Courts", s: "latin-cross",
      d: "Cholera has come to the courts behind the chapel at {emp}. The parish officers call it a judgement on the poor; the families say it is the water pump.",
      c: [
        ["Visit the dying whatever the risk", { h: 4, he: -4, w: 2 }, "I went into the cholera courts at {emp} and prayed beside the dying."],
        ["Preach that it is a judgement and stay home", { h: -4, he: 2, w: 2 }, "I preached judgement on the cholera courts at {emp} and stayed home that week."],
        ["Help carry water from the far pump", { h: 3, he: -2, w: 3 }, "I carried water from the far pump into the cholera courts at {emp}.", 0.7, { he: -4, h: 2 }, "I carried water through the cholera courts at {emp} and came home shaking."],
      ],
    },
    {
      t: "A Living Too Small", s: "bag-money",
      d: "The stipend at {emp} has not risen in twenty years and there are five children in the vicarage, all of them growing out of their boots.",
      c: [
        ["Take paying pupils into the house", { m: 130, he: -2, w: 2 }, "I took two paying pupils into the vicarage at {emp} to make ends meet."],
        ["Ask the squire for an increase", { m: 60, h: -1, w: -1 }, "I asked the squire for a better stipend at {emp} and got a little.", 0.5, { h: -2, w: -2 }, "I asked the squire for more and got a lecture on the sins of the age."],
        ["Live on less and give the rest away", { h: 4, m: -90 }, "I gave most of a small stipend to the poor box at {emp}."],
      ],
    },
    {
      t: "A Chapel at the End of the Parish", s: "shrine",
      d: "A Methodist preacher has opened a chapel at the end of your parish at {emp}, and half the congregation has walked down the lane to hear him.",
      c: [
        ["Preach harder against him", { w: 2, h: -2 }, "I preached against the Methodist chapel at {emp} and kept the older families."],
        ["Go and listen to him yourself", { s: 2, h: 1, w: -1 }, "I slipped in the back of the chapel at {emp} and listened to the other man preach."],
        ["Propose a shared service on feast days", { h: 3, w: -2 }, "I proposed a shared service with the chapel at {emp}.", 0.4, { h: -1, w: -3 }, "I proposed a shared service at {emp} and both congregations took offence."],
      ],
    },
  ]);
  // ── Batch 2: engineering, science, surveying, architecture ──
  put("Civil Engineer", [
    {
      t: "A Bridge That Will Not Hold", s: "bridge",
      d: "The first test train is due over your iron bridge at {emp} in a week, and the contractor has rolled a lighter section than the drawings call for.",
      c: [
        ["Condemn the span and order it rebuilt", { m: -600, w: 5, h: 3 }, "I condemned my own iron bridge at {emp} and made the contractor rebuild the span."],
        ["Load it with a dead weight of rails first", { w: 3, h: 1, m: -140, s: 1 }, "I piled rails on the bridge at {emp} and watched the deflection by candlelight.", 0.6, { w: -3, h: -2, m: -300 }, "I piled rails on the bridge at {emp} and watched a girder sag further than any drawing allowed."],
        ["Pass it and trust the margin", { m: 320, w: 2, h: -4 }, "I passed the new bridge at {emp} on the margin and signed my name to it."],
      ],
    },
    {
      t: "The Cutting Through the Hill", s: "roadwork",
      d: "The canal company wants the cutting at {emp} deeper by four feet to save a lock, which means moving a hillside of clay with men, barrows, and gunpowder.",
      c: [
        ["Deepen it and pay the navvies for the extra work", { m: -450, w: 4, h: 2 }, "I deepened the cutting at {emp} and paid the navvies what the extra clay was worth."],
        ["Keep the shallower line and argue for two locks", { m: 150, w: -1, h: 1 }, "I kept a shallower cutting at {emp} and argued the company into a second lock."],
        ["Set the men to it day and night", { m: 200, he: -4, h: -3, w: 3 }, "I ran the cutting at {emp} day and night and brought the clay down fast."],
      ],
    },
    {
      t: "Blasting the Tunnel", s: "fire",
      d: "The tunnel at {emp} is through hard rock and the powder men are short of fuses. Every charge you fire is a guess about how far the rock will fall.",
      c: [
        ["Fire the charges yourself with the men", { w: 5, he: -4, h: -2, m: 180 }, "I fired the charges in the tunnel at {emp} alongside the powder men."],
        ["Wait for proper fuses to arrive", { w: -3, h: 2, m: -200 }, "I halted the blasting at {emp} until proper fuses came up from the town."],
        ["Time the shots by the sound of the last one", { w: 2, h: -1, m: 90 }, "I timed the shots in the tunnel at {emp} by ear and got the rock down cheap.", 0.55, { w: -5, he: -3, m: -250 }, "I mistimed a charge in the tunnel at {emp} and brought half the roof down early."],
      ],
    },
    {
      t: "A Shed of Iron and Glass", s: "classical-building",
      d: "The committee for the Great Exhibition at {emp} cannot agree. One party wants a brick hall that will last; a gardener has drawn a palace of iron and glass that can be taken down again.",
      c: [
        ["Back the gardener's iron and glass", { w: 4, s: 2, h: 1, m: 200 }, "I backed the iron and glass design for the exhibition at {emp} against the brick men."],
        ["Design the brick hall the committee expects", { m: 300, w: -1, h: 1 }, "I drew a solid brick exhibition hall at {emp} that nobody would remember."],
        ["Refuse to sign either and keep your name clean", { h: 3, w: -4, m: -150 }, "I refused to put my name to either exhibition design at {emp}."],
      ],
    },
    {
      t: "The Directors Want It Cheap", s: "ledger",
      d: "The railway directors at {emp} want the embankment narrowed and the culverts cut in number. It would save thousands and it would also save nothing when the spring rains come.",
      c: [
        ["Sign the cheaper plan and note your objection in writing", { m: 500, w: 1, h: -2 }, "I signed the cheaper plan for {emp} and put my objection in writing where nobody would read it."],
        ["Refuse and threaten to resign", { w: 4, h: 3, m: -200 }, "I threatened to resign over the cheap embankment at {emp} and won the culverts back."],
        ["Build it their way but double the drainage quietly", { m: 250, w: 2, h: 2, he: -2 }, "I built the embankment at {emp} their way and doubled the drainage on my own account."],
      ],
    },
    {
      t: "The Embankment Washed Out", s: "cloud-rain",
      d: "Three days of rain have taken fifty yards of the new embankment at {emp} into the river, and the morning mail train is already on the line.",
      c: [
        ["Telegraph back to stop the train", { m: -300, w: 4, h: 3 }, "I had the line telegraphed clear back to stop the mail train short of the washout at {emp}."],
        ["Lay a temporary road of sleepers and flag it through", { w: 3, h: -2, m: 120 }, "I laid a road of sleepers over the washout at {emp} and flagged the mail through.", 0.6, { w: -4, h: -3, m: -800 }, "I flagged a train over the washout at {emp} and it very nearly went into the river."],
        ["Walk the bank alone to see how bad it is", { h: 1, he: -2, w: 2, s: 1 }, "I walked the washed-out bank at {emp} alone in the rain to measure the damage."],
      ],
    },
  ]);

  put("Scientist", [
    {
      t: "The Aniline Stain", s: "test-tube",
      d: "A dirty flask in the laboratory at {emp} has left a violet stain on the bench that will not wash out. The professor calls it a ruined experiment.",
      c: [
        ["Follow the stain and see what makes the colour", { s: 3, w: 2, h: 1, m: 60 }, "I followed a violet stain across the bench at {emp} instead of washing it away."],
        ["Wash the flask and get back to the real work", { w: 2, h: 1, m: 30 }, "I washed out the stained flask at {emp} and went back to the work I was paid for."],
        ["Take the stained cloth to a dyer in town", { s: 2, m: 150, w: -1 }, "I carried a stained cloth from {emp} to a dyer and asked what he thought of the colour."],
      ],
    },
    {
      t: "Specimens for the Museum", s: "outdoor-mammoth-tusk",
      d: "A gravel pit near {emp} has given up a tusk and a jaw that no one can name. The museum will pay for good specimens, and the pit owner wants them gone by Friday.",
      c: [
        ["Buy the lot and catalogue it properly", { m: -120, s: 3, h: 1 }, "I bought a tusk and jaw out of a gravel pit near {emp} and catalogued them properly."],
        ["Take only what you can carry and leave the rest", { s: 1, m: 10, w: 1 }, "I carried off what I could from the gravel pit at {emp} and left the rest to the weather."],
        ["Pay the pit men to watch for more", { m: -60, s: 1, w: 2 }, "I paid the pit men near {emp} to set aside anything strange they turned up."],
      ],
    },
    {
      t: "The Microscope and the Germ", s: "microscope",
      d: "Under the new lens at {emp} the broth is full of moving specks. Half the men in the room say they are animals that breed; the other half say they are produced by the broth itself.",
      c: [
        ["Seal the flasks and see what grows", { s: 3, w: 2, he: -2 }, "I sealed a row of flasks at {emp} to see what the broth would grow."],
        ["Publish the observation as it stands", { s: 2, w: 1, h: -1 }, "I published the moving specks from {emp} without waiting to know what they were."],
        ["Leave the question to better men", { h: 2, w: -2 }, "I put the lens away at {emp} and left the specks for better men to argue over."],
      ],
    },
    {
      t: "A Grant of Two Hundred Pounds", s: "receipt",
      d: "The society has a little money for apparatus this year and three men want it. Your rival at {emp} has friends on the committee and a louder voice.",
      c: [
        ["Write a careful case and wait your turn", { h: 2, s: 1, m: 180 }, "I wrote a careful case for apparatus money at {emp} and got a share of it."],
        ["Court the committee men at dinner", { m: 220, w: 2, h: -1 }, "I dined the committee men at {emp} until the apparatus money came my way."],
        ["Buy the apparatus out of your own pocket", { m: -150, s: 2, h: 2 }, "I bought my own apparatus at {emp} rather than ask the committee twice."],
      ],
    },
    {
      t: "The Rival Publishes First", s: "book",
      d: "A journal has arrived at {emp} with your own result in it, set out neatly, under another man's name and six weeks ahead of your paper.",
      c: [
        ["Write at once and claim your notes are older", { w: 3, s: 1, h: -1 }, "I wrote to the journal at once to prove my notes from {emp} were older."],
        ["Let it go and turn to the next question", { h: 3, s: 1, w: -2 }, "I let the other man have the result and turned to the next question at {emp}."],
        ["Call on him and propose to work together", { s: 2, h: 2, w: -1 }, "I called on my rival and proposed we work the next question at {emp} together.", 0.5, { h: -2, w: -3 }, "I called on my rival and was received very coldly at his door."],
      ],
    },
    {
      t: "A Specimen That Proves You Wrong", s: "fossilized-scat",
      d: "A layer in the quarry at {emp} has produced a specimen that sits badly with the paper you published last winter.",
      c: [
        ["Publish the correction yourself", { h: 3, s: 2, w: -1 }, "I published my own correction over the quarry specimen at {emp}."],
        ["Bury it in a drawer and say nothing", { h: -3, w: 2 }, "I put the awkward specimen from {emp} in a drawer and said nothing about it."],
        ["Send it to a rival and ask what he makes of it", { s: 1, w: 1, h: 1 }, "I sent the awkward specimen from {emp} to a rival and asked his opinion."],
      ],
    },
  ]);

  put("Surveyor", [
    {
      t: "The Chain in the Bog", s: "chains",
      d: "The line at {emp} runs straight into a bog, and every chain you lay sinks a hand's width overnight. The company wants the figures by Monday.",
      c: [
        ["Drive stakes and measure the true ground", { w: 3, he: -3, h: 1, m: 40 }, "I drove stakes through the bog at {emp} and measured the true ground underneath."],
        ["Take the reading at the surface and move on", { w: 2, m: 80, h: -2 }, "I took the bog at {emp} at surface level and sent the figures up to the company."],
        ["Report that the line cannot be run there", { h: 2, w: -2, m: -50 }, "I reported that no honest line could be run across the bog at {emp}."],
      ],
    },
    {
      t: "A Boundary Between Two Squires", s: "map",
      d: "Two landowners at {emp} both claim the same strip of meadow, and each has an old map that puts the hedge in a different place.",
      c: [
        ["Survey from the oldest markers you can find", { s: 2, w: 2, he: -2, m: 120 }, "I surveyed the disputed meadow at {emp} from the oldest markers in the ground."],
        ["Take the side that pays the larger fee", { m: 200, w: -2, h: -2 }, "I surveyed the meadow at {emp} for the squire with the larger purse."],
        ["Refuse the work and send them to the courts", { h: 3, m: -60 }, "I refused the disputed meadow at {emp} and told both men to go to the courts."],
      ],
    },
    {
      t: "The Line Through the Park", s: "compass",
      d: "Your railway line at {emp} would cut a corner of a great house's park. The owner will pay well to have it moved; the company will pay well to keep it straight.",
      c: [
        ["Keep the line straight and let the company pay you", { m: 200, w: 2, h: -2 }, "I kept the railway line straight through the park at {emp} and took the company's fee."],
        ["Bend the line around the deer park", { m: 120, w: 1, h: 2 }, "I bent the line at {emp} around the deer park and made an enemy of the engineer."],
        ["Show both parties what the curve would cost", { s: 2, h: 2, w: 1, m: 40 }, "I laid both routes before the parties at {emp} and let the figures argue."],
      ],
    },
    {
      t: "Reading by Candlelight", s: "candle",
      d: "The theodolite will not settle in the wind at {emp} and the only light is a candle in a horn lantern. The book must be finished tonight.",
      c: [
        ["Work the figures through the night", { w: 4, he: -3, h: -2, m: 60 }, "I worked the survey book for {emp} through the night by candle."],
        ["Rough it out and finish in the morning", { he: 1, w: -1, h: 1 }, "I roughed out the survey book for {emp} and finished it in daylight."],
        ["Lodge in the village and wait for clear weather", { he: 2, m: -40, w: -2 }, "I lodged a night in the village below {emp} and waited for clear weather."],
      ],
    },
    {
      t: "Beyond the Pass", s: "mountain",
      d: "The trigonometrical survey wants a station on the far side of the pass above {emp}, and no one has carried a chain up there before.",
      c: [
        ["Go up with the local guides", { w: 4, s: 2, he: -4, h: -1, m: 100 }, "I carried the chain over the pass above {emp} with local guides and set the station."],
        ["Send two men and keep to the valley", { w: 1, m: 60, h: 1 }, "I sent two men over the pass above {emp} and kept my own work in the valley."],
        ["Declare the station impossible", { h: 1, w: -3, m: -80 }, "I declared the mountain station above {emp} impossible and lost the contract."],
      ],
    },
    {
      t: "A Plan That Will Not Close", s: "clipboard",
      d: "Your traverse at {emp} comes back a foot and a half out of agreement, and the client is waiting at the inn for the plan.",
      c: [
        ["Walk the whole traverse again", { w: 2, he: -3, h: 2, s: 1 }, "I walked the whole traverse at {emp} again and found the error in the last leg."],
        ["Adjust the closing line and hand it in", { m: 80, w: 1, h: -2, s: -1 }, "I adjusted the closing line at {emp} and handed the plan in on time."],
        ["Tell the client the ground is bad and ask for a week", { h: 2, m: -60, w: 1 }, "I told the client at {emp} the ground was bad and asked for a week to do it right."],
      ],
    },
  ]);

  put("Architect", [
    {
      t: "The Client's Wife Has Opinions", s: "classical-building",
      d: "The man paying for the house at {emp} wants a plain classical front. His wife has seen a picture of a Gothic abbey and will not be moved.",
      c: [
        ["Draw them a house that does both", { w: 3, s: 2, he: -3, m: 400 }, "I drew a house at {emp} with a classical front and a Gothic conscience behind it."],
        ["Give the lady her Gothic and charge for the drawings", { m: 700, w: 1, h: -1 }, "I gave the lady at {emp} her Gothic and charged twice for the drawings."],
        ["Tell the man to settle it with his wife", { h: 2, w: -2, m: -200 }, "I told the client at {emp} to settle the style with his wife and lost the commission."],
      ],
    },
    {
      t: "A Roof That Must Not Leak", s: "clapboard",
      d: "The slate roof at {emp} is drawn with a shallow pitch to please the eye, and the clerk of works says it will leak before the first winter is out.",
      c: [
        ["Raise the pitch and fight the client over it", { w: 3, h: 2, m: -200 }, "I raised the roof pitch at {emp} against the client's wishes and it stayed dry."],
        ["Keep the shallow pitch and lay a lead gutter behind it", { m: 250, w: 2, s: 1 }, "I kept the shallow roof at {emp} and hid a lead gutter where it would not show."],
        ["Sign the drawing as it is and let the builder worry", { m: 300, h: -3 }, "I signed the shallow roof at {emp} and left the builder to answer for it."],
      ],
    },
    {
      t: "The Competition for the Town Hall", s: "cityscape",
      d: "The town at {emp} has opened a competition for a new hall. The prize is a hundred guineas, the judging is political, and the mayor's cousin has entered.",
      c: [
        ["Enter with your best design whatever the politics", { w: 3, s: 2, m: 200 }, "I entered the town hall competition at {emp} with a design I believed in.", 0.5, { w: -2, h: -1, m: -100 }, "I entered the town hall competition at {emp} and the mayor's cousin took the prize."],
        ["Court the mayor before you put pen to paper", { m: 600, w: -1, h: -2 }, "I courted the mayor before drawing a line for the hall at {emp}."],
        ["Stay out of it and keep your practice respectable", { h: 2, w: -1, m: 100 }, "I stayed out of the town hall competition at {emp} and kept to my own work."],
      ],
    },
    {
      t: "Gothic or Classical", s: "museum-main-wing",
      d: "The committee at {emp} cannot decide whether the new museum should look like a Greek temple or a cathedral. Both sides have read a great deal and neither has built anything.",
      c: [
        ["Argue for the classical and show them the cost", { s: 2, w: 2, m: 300 }, "I argued the classical case for the museum at {emp} with figures in my hand."],
        ["Argue for the Gothic and flatter their piety", { w: 2, h: -1, m: 400 }, "I argued the Gothic case for the museum at {emp} and told them what they wanted to hear."],
        ["Offer a plain building that suits the money", { h: 3, w: 1, m: 200 }, "I offered the committee at {emp} a plain building their funds could actually pay for."],
      ],
    },
    {
      t: "The Builder Cuts Corners", s: "tools",
      d: "The builder at {emp} has used half the stone specified in the footings and pocketed the difference. The walls are already two courses high.",
      c: [
        ["Order the walls pulled down and the footings relaid", { m: -700, w: 4, h: 3 }, "I had the half-built walls at {emp} pulled down and the footings relaid in proper stone."],
        ["Make him sign a guarantee and carry on", { m: 300, w: 1, h: -1 }, "I made the builder at {emp} sign a guarantee and let the walls stand."],
        ["Report him to the client and take the blame yourself", { m: -200, h: 2, w: 2 }, "I reported the builder at {emp} to the client and took some of the blame myself."],
      ],
    },
    {
      t: "A House for a Man in Trade", s: "house-old",
      d: "A manufacturer grown rich at {emp} wants a house as grand as the squire's, but his money is new and the county will talk.",
      c: [
        ["Build him the grandest house the site allows", { m: 1200, w: 3, h: -2 }, "I built a manufacturer at {emp} a house grander than the squire's."],
        ["Persuade him to build well and quietly", { m: 700, h: 3, s: 1 }, "I persuaded the manufacturer at {emp} to build well rather than loud."],
        ["Turn the commission down as vulgar", { h: 1, w: -4, m: -300 }, "I turned down the manufacturer's house at {emp} as vulgar and lost the fee."],
      ],
    },
  ]);

  // ── Batch 3: teeth, drugs, animals, the university ──
  put("Dentist", [
    {
      t: "A Tooth and a Set of Pliers", s: "tooth",
      d: "A farm labourer at {emp} has been three days with a bad molar and no money. The pliers are blunt and he has brought his boy to hold the door.",
      c: [
        ["Pull it free of charge and sharpen the pliers after", { h: 3, w: 1, m: -20 }, "I pulled a labourer's bad tooth at {emp} for nothing and dulled my only pliers."],
        ["Charge him what he has and pull it anyway", { m: 15, w: 2, h: 1 }, "I took what a labourer could pay at {emp} and pulled the tooth."],
        ["Send him to the infirmary and keep your morning", { m: 40, w: -2, h: -1 }, "I sent a labourer with a bad tooth away from {emp} and kept my morning."],
      ],
    },
    {
      t: "The Gas That Kills Pain", s: "nitrous",
      d: "A travelling demonstrator at {emp} claims a breath of his gas makes a tooth come out without pain. He wants you to pull one in front of an audience to prove it.",
      c: [
        ["Take the tooth and let him have his demonstration", { w: 3, s: 2, m: 60 }, "I pulled a tooth under the gas at {emp} in front of a crowd and it came out painlessly.", 0.6, { w: -4, h: -2, m: -40 }, "I pulled a tooth under the gas at {emp} and the patient woke up screaming in the middle of it."],
        ["Try the gas on yourself first", { s: 2, he: -2, h: 1 }, "I breathed the gas myself before letting a patient near it at {emp}."],
        ["Have nothing to do with the showman", { h: 2, w: -2, m: -30 }, "I turned the gas man away from {emp} and kept my practice to the old ways."],
      ],
    },
    {
      t: "Teeth From the Battlefield", s: "wig",
      d: "A dealer at {emp} offers a tray of sound front teeth, pulled not long ago and sold cheap. He does not say whose mouth they came out of.",
      c: [
        ["Buy them and fit them for a paying patient", { m: 120, s: 1, h: -3 }, "I bought a tray of battlefield teeth at {emp} and fitted them to a paying patient."],
        ["Refuse and make your own porcelain instead", { w: -2, h: 3, s: 2, m: -60 }, "I refused the dealer's tray at {emp} and set about making my own porcelain teeth."],
        ["Ask the dealer where they came from", { h: 1, s: 1, w: 1 }, "I asked the tooth dealer at {emp} where his stock came from and did not like the answer."],
      ],
    },
    {
      t: "The Child Who Will Not Open", s: "chair",
      d: "A frightened girl of six is in the chair at {emp} with a blackened tooth, and her mother is crying louder than the child.",
      c: [
        ["Take time and coax her into it", { he: -2, h: 3, m: 20 }, "I took half an hour to coax a frightened child into the chair at {emp}."],
        ["Have the mother hold her and be quick", { w: 2, h: -2, he: -2, m: 40 }, "I had the mother hold the child still at {emp} and took the tooth quickly."],
        ["Send her home with a draught for the pain", { h: 2, m: 10, w: -1 }, "I sent a frightened child home from {emp} with a draught and no tooth drawn."],
      ],
    },
    {
      t: "A Set of False Teeth for a Lady", s: "toothbrush",
      d: "A lady at {emp} wants a full set that no one will notice, and she wants them before the county ball on Thursday.",
      c: [
        ["Work the nights and fit them on time", { w: 4, he: -3, m: 200 }, "I worked three nights to finish a lady's false teeth before the ball at {emp}."],
        ["Tell her the truth about the fit and take longer", { h: 2, m: 80, w: 1 }, "I told the lady at {emp} the truth about the fit and took an extra week."],
        ["Fit what you have and adjust them after the ball", { m: 150, w: 1, h: -2, s: -1 }, "I fitted a rushed set of teeth at {emp} and heard about them for a year."],
      ],
    },
    {
      t: "The Apprentice Wants the Trade", s: "scissors",
      d: "A bright lad at {emp} has been sweeping your floor for two years and asks to be taught the craft properly instead of watching through the door.",
      c: [
        ["Take him on and teach him the whole trade", { w: 2, h: 3, m: -60 }, "I took a lad at {emp} as a proper apprentice and taught him the craft from the chair up."],
        ["Keep him sweeping and teach him nothing yet", { m: 40, w: 1, h: -2 }, "I kept the lad at {emp} sweeping floors and told him his time would come."],
        ["Send him to the college for a diploma", { s: 2, h: 2, m: -100 }, "I sent my apprentice from {emp} to the dental college for a proper diploma."],
      ],
    },
  ]);

  put("Pharmacist", [
    {
      t: "A Poison on the Shelf", s: "skull-and-bones",
      d: "The new pharmacy rules at {emp} say every poison must be labelled, recorded, and sold only to a known hand. A stranger in a good coat wants arsenic for his rats.",
      c: [
        ["Refuse without a witness and a signature", { h: 3, w: 2, m: -10 }, "I refused to sell arsenic at {emp} without a witness and a signature in the book."],
        ["Sell it and write the entry up later", { m: 40, w: 1, h: -3 }, "I sold arsenic to a stranger at {emp} and promised myself I would write it up later."],
        ["Sell it only after hearing how he means to use it", { w: 1, h: 1, m: 20 }, "I made a man at {emp} tell me his business before he left with arsenic.", 0.55, { h: -2, w: -2 }, "I let arsenic go at {emp} to a man whose story did not hold together."],
      ],
    },
    {
      t: "The Laudanum Trade", s: "prescription-bottle",
      d: "Half the street at {emp} takes laudanum for something, and the mothers give it to the babies to keep them quiet. The bottle goes over the counter all day.",
      c: [
        ["Sell it gladly and keep the shop busy", { m: 150, w: 2, h: -3 }, "I sold laudanum across the counter at {emp} all day and said nothing about the babies."],
        ["Cut the strength and warn every buyer", { h: 4, w: -1, m: -60 }, "I cut the strength of the laudanum at {emp} and warned every mother who bought it."],
        ["Sell only against a doctor's slip", { h: 3, w: -2, m: -120 }, "I would sell laudanum at {emp} only against a doctor's slip and lost half my trade."],
      ],
    },
    {
      t: "A Prescription You Cannot Read", s: "scroll",
      d: "The doctor's hand on the slip is a scrawl at the best of times, and tonight the dose could be grains or drachms depending on one loop.",
      c: [
        ["Send a boy round to the doctor's house", { w: 2, he: -1, h: 2, m: -10 }, "I sent a boy round to the doctor at midnight to read his own handwriting."],
        ["Make up the weaker dose and note it", { h: 3, w: -1, m: 20 }, "I made up the weaker dose at {emp} and wrote in the margin why."],
        ["Ask the customer which the doctor usually gives", { w: 1, h: 1, m: 30 }, "I asked a patient at {emp} which dose the doctor usually ordered and took the answer."],
      ],
    },
    {
      t: "The Patent Medicine Man", s: "cough-syrup",
      d: "A traveller at {emp} wants you to stock his bottled cure for a shilling a bottle. The label promises more than any honest drug can do, and the commission is good.",
      c: [
        ["Stock it and take the commission", { m: 200, w: 2, h: -3 }, "I stocked a travelling man's cure-all at {emp} and took my commission on every bottle."],
        ["Refuse to sell what you cannot stand behind", { h: 3, w: 1, m: -40 }, "I refused to stock a cure-all at {emp} that no honest drug could deliver."],
        ["Mix your own version and label it plainly", { s: 2, m: 90, h: 1, w: 1 }, "I mixed my own plain cordial at {emp} rather than sell another man's promises."],
      ],
    },
    {
      t: "The Scales and the Weight", s: "balance-scale",
      d: "A regular customer at {emp} swears the powder weighs short. Your apprentice has been using the brass weights from the other pan.",
      c: [
        ["Weigh everything again and make good the loss", { h: 3, m: -40, w: 1 }, "I weighed the whole shelf again at {emp} and made good every short measure."],
        ["Blame the apprentice and dock his wages", { m: 20, w: -1, h: -2 }, "I blamed my apprentice for the short weights at {emp} and docked him for it."],
        ["Say nothing and use the good weights from now on", { m: 30, h: -2, s: -1 }, "I swapped the weights quietly at {emp} and hoped nobody else had noticed."],
      ],
    },
    {
      t: "A Free Dispensary for the Poor", s: "pill",
      d: "The chapel at {emp} asks you to give two hours a week to dispense for the poor, who cannot pay and cannot get into the infirmary.",
      c: [
        ["Give the hours and the drugs with them", { h: 4, m: -100, w: 3 }, "I opened the back room at {emp} two hours a week for the poor of the parish."],
        ["Give the hours but charge for the drugs", { h: 2, m: 40, w: 2 }, "I gave my time at {emp} to the poor but would not give away the stock."],
        ["Decline and say the infirmary should do it", { m: 60, h: -2, w: -2 }, "I declined the free dispensary at {emp} and told the chapel to petition the infirmary."],
      ],
    },
  ]);

  put("Veterinary Surgeon", [
    {
      t: "The Horse That Will Not Stand", s: "pet-horse1a",
      d: "A carter's horse has gone down in the shafts at {emp} and cannot rise. The carter wants it up and working; you suspect the spine.",
      c: [
        ["Tell the truth and put the horse down", { h: 3, m: 40, w: 1 }, "I told a carter the truth about his horse at {emp} and put it down in the road."],
        ["Try a sling and a week of rest", { m: 90, w: 2, he: -3 }, "I slung a downed horse at {emp} and gave it a week to prove me wrong.", 0.5, { w: -2, h: -1, m: -40 }, "I slung the downed horse at {emp} and it died in the sling two days later."],
        ["Give the carter a liniment and let him try", { m: 60, h: -2 }, "I sold the carter a liniment at {emp} and let him hope."],
      ],
    },
    {
      t: "Milk Fever in the Byre", s: "cow",
      d: "Three cows are down in the byre at {emp} after calving, and the farmer has already lost one. He blames the new feed; you have read of a treatment with the udder.",
      c: [
        ["Try the new treatment on the next cow", { s: 2, w: 1, m: 60 }, "I tried the new udder treatment on a downed cow at {emp} and watched it through the night.", 0.6, { w: -2, h: -1, m: -40 }, "I tried the new treatment at {emp} and lost the cow before morning."],
        ["Keep to bleeding and drenches", { w: 1, h: 1, m: 40 }, "I kept to bleeding and drenches in the byre at {emp} as my father would have done."],
        ["Tell the farmer to burn the feed and start again", { w: 2, h: 2, m: -30 }, "I told the farmer at {emp} to burn the suspect feed and start the herd again."],
      ],
    },
    {
      t: "The Racehorse's Wind", s: "racehorse1",
      d: "A trainer at {emp} has a horse that whistles when it gallops and a race on Saturday. He wants the windpipe cut and promises a share of the purse.",
      c: [
        ["Do the operation and take the share", { m: 250, w: 2, h: -2 }, "I cut a whistling racehorse's windpipe at {emp} for a share of the purse.", 0.5, { w: -4, m: -100 }, "I operated on the whistling racehorse at {emp} and it finished last anyway."],
        ["Tell him to rest the horse and lose the race", { h: 3, w: 1, m: 40 }, "I told the trainer at {emp} to rest the horse and lose the Saturday race."],
        ["Refuse the case and send him to a London man", { h: 1, m: -30, w: -1 }, "I sent the trainer at {emp} to a London horse doctor instead of cutting myself."],
      ],
    },
    {
      t: "Strange Teaching From the New College", s: "school",
      d: "The new veterinary college teaches anatomy from books and a lecture room. The old hands at {emp} say a man learns a horse by handling one.",
      c: [
        ["Go to the college and take the diploma", { s: 3, w: 2, m: -100, he: -2 }, "I went to the veterinary college and came back to {emp} with a diploma and a lot of book anatomy."],
        ["Stay with the old hands and learn by the stable", { w: 2, h: 2, m: 60 }, "I stayed with the old hands at {emp} and learned horses by the stable door."],
        ["Do both and be thought odd by everyone", { s: 2, w: 1, he: -3, h: 1 }, "I studied at the college and still mucked out at {emp}, and both sides thought me odd."],
      ],
    },
    {
      t: "A Dog in the Hunting Field", s: "dog",
      d: "A squire's favourite hound has been kicked by a horse at {emp} during the hunt and the whole field has ridden over to watch you work.",
      c: [
        ["Work on the dog in front of them all", { w: 3, m: 120, h: -1 }, "I stitched a squire's hound at {emp} with half the hunt looking over my shoulder."],
        ["Clear the yard and take your time", { h: 2, w: 1, m: 80, he: -2 }, "I cleared the yard at {emp} and took my time over the squire's hound."],
        ["Say the leg must come off and be paid for it", { m: 200, h: -2, w: 1 }, "I took a squire's hound's leg off at {emp} and charged for the amputation."],
      ],
    },
    {
      t: "Glanders in the Stable", s: "stethoscope",
      d: "A horse at {emp} has the thick nasal discharge and the ulcers that mean glanders. The stable has thirty animals in it and the owner will not hear of killing.",
      c: [
        ["Report it and have the stable shut", { h: 4, w: 2, m: -60 }, "I reported glanders at {emp} and had the whole stable shut and the sick horse killed."],
        ["Keep it quiet and treat the one animal", { m: 100, h: -4, w: 1 }, "I kept glanders quiet at {emp} and treated one horse while thirty stood beside it."],
        ["Give the owner a week to decide", { h: 1, w: 1, m: 40 }, "I gave the owner at {emp} a week to decide about the glandered horse and wrote the date down."],
      ],
    },
  ]);

  // ── Batch 4: the university, the lecture hall, the laboratory, the field ──
  put("Professor", [
    {
      t: "The Vacant Chair", s: "grad-cap",
      d: "The chair of natural philosophy at {emp} is empty and three men are named for it. You have the publications; another man has the family and the votes.",
      c: [
        ["Campaign for it openly on your published work", { w: 4, s: 2, m: 600 }, "I campaigned for the vacant chair at {emp} on my published work and got it."],
        ["Court the electors with dinners and letters", { m: 900, w: -1, h: -2 }, "I courted the electors of {emp} with dinners and got the chair."],
        ["Withdraw and keep your dignity and your lectureship", { h: 3, w: -2, m: 100 }, "I withdrew from the contest for the chair at {emp} and kept my lectureship."],
      ],
    },
    {
      t: "The Examining Board Wants Passes", s: "golden-diploma",
      d: "The board at {emp} judges a professor by how many of his men pass. Your standard is honest and your pass rate is the worst in the faculty.",
      c: [
        ["Hold the standard and fail the weak men", { w: 3, s: 2, h: 2 }, "I held my standard at {emp} and failed the men who could not do the work."],
        ["Coach the weak men through the examination", { m: 400, w: 2, he: -3, h: 1 }, "I coached the weak men of {emp} through their examination at night."],
        ["Hint at what will be asked and pass them all", { m: 500, w: -2, h: -3, s: -2 }, "I hinted at the questions at {emp} and sent every man through."],
      ],
    },
    {
      t: "A Student Who Cannot Pay", s: "books",
      d: "One of your best men at {emp} has stopped coming. His father is dead, the fees are unpaid, and he is clerking in a counting house.",
      c: [
        ["Pay his fees out of your own pocket", { m: -300, h: 4, s: 2 }, "I paid the fees of a good student at {emp} out of my own pocket."],
        ["Find him a scholarship and fight for it", { w: 3, h: 3, m: -60 }, "I fought the senate of {emp} for a scholarship and got a good man back into the lecture room."],
        ["Let him go and keep to your own business", { m: 200, h: -3, w: 1 }, "I let a good student leave {emp} and went on with my own lectures."],
      ],
    },
    {
      t: "The New Laboratory", s: "alembic",
      d: "The council at {emp} has money for one new building this decade and the classicists want a hall for lectures. Your benches are rotten and your students work in the passage.",
      c: [
        ["Fight for the laboratory in open council", { w: 4, s: 2, h: 1, m: -200 }, "I fought the council of {emp} for a laboratory and got the benches and the gas."],
        ["Trade your vote for a share of the hall money", { m: 700, w: 1, h: -2 }, "I traded my vote at {emp} for a share of the building money and a corner of the hall."],
        ["Fit out a private room at your own cost", { m: -800, s: 3, h: 3 }, "I fitted out my own laboratory at {emp} rather than wait on the council."],
      ],
    },
    {
      t: "Women in the Lecture Room", s: "panoramic-reading-room",
      d: "A group of women at {emp} has passed every examination the college sets and asks to be admitted to the degree lectures. The faculty is split and the newspapers are watching.",
      c: [
        ["Admit them and take the abuse", { h: 4, w: 2, s: 2, m: -100 }, "I admitted women to my lectures at {emp} and took the abuse that came with it."],
        ["Teach them separately and quietly", { h: 2, w: 1, m: 200 }, "I taught the women of {emp} in a separate room and kept the peace."],
        ["Vote with the faculty against admission", { m: 300, h: -3, w: 2 }, "I voted against admitting women to the degree lectures at {emp}."],
      ],
    },
    {
      t: "The Book That Will Make Your Name", s: "notebook",
      d: "Your notes at {emp} would fill a book that could make your name or ruin it. Two publishers have written, and one wants the plates paid for in advance.",
      c: [
        ["Publish at your own cost and your own risk", { m: -600, s: 3, w: 2, h: 2 }, "I published my own book from the notes at {emp} and paid for the plates myself."],
        ["Take the publisher's terms and the money", { m: 900, w: 2, h: -1, s: 1 }, "I took a publisher's terms for the book from {emp} and let him own the plates."],
        ["Keep the notes and teach from them instead", { h: 2, s: 1, m: 200 }, "I kept my notes at {emp} for my students and never turned them into a book."],
      ],
    },
  ]);

  put("Lecturer", [
    {
      t: "A Course of Six Lectures", s: "ticket",
      d: "The hall at {emp} is hired, the bills are printed, and only nine people have taken tickets for the first of six lectures on the new astronomy.",
      c: [
        ["Lecture to the nine as though the hall were full", { w: 3, h: 2, m: -40 }, "I lectured to nine people at {emp} as though the hall were packed."],
        ["Hand out free tickets in the streets", { w: 2, m: -30, h: 1 }, "I handed out free tickets in the streets and filled the hall at {emp} halfway."],
        ["Cancel the course and lose the hire", { m: -80, h: -2, w: -1 }, "I cancelled the lecture course at {emp} after the first poor night."],
      ],
    },
    {
      t: "The Working Men's Institute", s: "factory",
      d: "The institute at {emp} wants a lecture for men who finish at seven and come in their working clothes. The committee wants it kept simple and free of politics.",
      c: [
        ["Speak plainly and answer every question", { w: 3, h: 3, m: 40 }, "I lectured to working men at {emp} and stayed until every question was answered."],
        ["Give them the same lecture as the college", { s: 2, w: 1, h: -1, m: 60 }, "I gave the working men of {emp} my college lecture and watched half of them leave."],
        ["Take the fee and leave before the questions", { m: 90, w: -2, h: -2 }, "I took my fee at {emp} and got out before the questions began."],
      ],
    },
    {
      t: "The Lantern Will Not Light", s: "film-projector",
      d: "The magic lantern at {emp} has been packed in a damp box, and the slides of the moons of Jupiter are clouded. The hall is filling and the gas is hissing.",
      c: [
        ["Talk while the boy cleans the slides", { w: 3, h: 1, m: 40 }, "I held the hall at {emp} with talk while the slides were wiped clean behind me."],
        ["Show only the slides that will pass", { s: 1, w: 1, h: 1, m: 60 }, "I dropped the clouded slides at {emp} and showed only what would pass."],
        ["Light the lantern and risk the picture", { w: 2, m: 50, h: -2 }, "I showed clouded pictures of Jupiter at {emp} and hoped nobody would notice.", 0.5, { w: -2, h: -2 }, "I burnt a slide in the lantern at {emp} and the hall smelt of hot varnish."],
      ],
    },
    {
      t: "The Rowdy Rows", s: "chair",
      d: "The medical students at {emp} have taken to stamping and whistling at the back of the hall whenever the lecture turns to theory.",
      c: [
        ["Stop and stare them down", { w: 3, h: 2 }, "I stopped my lecture at {emp} and stared the rowdies down until the room was quiet."],
        ["Ignore them and finish on time", { w: 1, h: -1, m: 40 }, "I lectured over the stamping at {emp} and finished exactly on time."],
        ["Offer a demonstration if they will settle", { w: 2, h: 1, s: 1, m: 20 }, "I traded a demonstration for quiet at {emp} and won the back rows over."],
      ],
    },
    {
      t: "Paid by the Head", s: "ledger",
      d: "Your fee at {emp} is a share of the tickets sold, and the treasurer's count is always a little short of yours.",
      c: [
        ["Audit the count with the treasurer", { w: 3, h: 1, m: 120 }, "I sat with the treasurer of {emp} and counted the tickets myself."],
        ["Accept the count and keep the engagement", { m: 60, h: -1, w: 1 }, "I took the treasurer's count at {emp} and kept the engagement for next winter."],
        ["Refuse to lecture again without a fixed fee", { w: 2, h: 2, m: -80 }, "I refused to lecture at {emp} again without a fixed fee in advance."],
      ],
    },
    {
      t: "The Man With the Bumps on His Head", s: "magician",
      d: "A phrenologist at {emp} packs the hall next door by reading character from the shape of a skull. Your lecture on the nerves draws forty people.",
      c: [
        ["Lecture against him and name him a quack", { w: 3, h: 1, m: 60 }, "I named the phrenologist at {emp} a quack from the platform and pulled a bigger crowd."],
        ["Go and hear him, then answer him politely", { s: 2, h: 2, w: -1, m: 20 }, "I sat through the phrenologist's show at {emp} and answered him politely the next night."],
        ["Let him have the hall and keep to your own work", { h: 2, w: -2, m: -40 }, "I let the phrenologist keep the crowd at {emp} and lectured to my forty."],
      ],
    },
  ]);

  put("Chemist", [
    {
      t: "A Colour That Will Not Fade", s: "test-tube",
      d: "A mill owner at {emp} wants a fast dye for his cloth. The one you have made by accident stains the fingers and will not wash out of wool.",
      c: [
        ["Take it to the mill and try it on a full piece", { s: 3, m: 220, w: 2 }, "I carried a new dye from {emp} to a mill and tried it on a full piece of wool."],
        ["Perfect it in the laboratory before showing it", { s: 3, he: -3, m: 80, h: 1 }, "I kept the new dye at {emp} until it would not fade in the sun."],
        ["Sell the recipe and take a lump sum", { m: 250, w: 1, s: -1 }, "I sold the recipe for a fast dye at {emp} and let another man grow rich on it."],
      ],
    },
    {
      t: "The Powder That Keeps Going Off", s: "thunderbolt",
      d: "The blasting powder mixed at {emp} has a habit of going off while it is being dried, and the works foreman has lost two fingers already.",
      c: [
        ["Stop the works and rebuild the drying shed", { m: -150, w: 3, h: 3 }, "I stopped the powder works at {emp} and had the drying shed rebuilt in brick."],
        ["Keep going with a wet floor and a long-handled rake", { w: 3, h: 1, m: 120 }, "I kept the powder works at {emp} going with a wet floor and a long rake."],
        ["Change the mixture to something slower", { s: 2, w: 2, m: -80 }, "I changed the mixture at {emp} for a slower powder and took the blame for the weaker blasts.", 0.6, { w: -3, h: -2, m: -60 }, "I changed the powder mixture at {emp} and the miners complained it would not break rock."],
      ],
    },
    {
      t: "Fertiliser From the Gasworks", s: "factory",
      d: "The gasworks at {emp} would pay to have its waste turned into something a farmer will buy, and the farmers want proof on their own land.",
      c: [
        ["Run a field trial and publish it honestly", { s: 3, w: 2, h: 2, m: 100 }, "I ran a field trial on gasworks waste at {emp} and published the results whatever they proved."],
        ["Sell it on the chemistry alone", { m: 240, w: 1, h: -2 }, "I sold gasworks fertiliser at {emp} on the strength of the analysis alone."],
        ["Tell the gasworks the waste is worthless", { h: 3, m: -40, w: -1 }, "I told the gasworks at {emp} that its waste was worthless for land and lost the contract."],
      ],
    },
    {
      t: "An Analysis for the Assizes", s: "vial",
      d: "A woman at {emp} is charged with poisoning her husband, and the court wants a chemist to say what was in the stomach. The other side has hired a man who will say anything.",
      c: [
        ["Test carefully and swear to the result", { h: 3, s: 2, w: 2, m: 150 }, "I tested the stomach contents for the assizes at {emp} and swore to the result in court."],
        ["Test only for what the prosecution wants", { m: 250, w: -1, h: -4 }, "I tested only for the poison the prosecution needed and said nothing about the rest."],
        ["Refuse the case and stay out of the court", { h: 2, w: -1, m: -40 }, "I refused to swear to anything in the poisoning case at {emp} and came away clean."],
      ],
    },
    {
      t: "The Assay of a Bar of Gold", s: "gold-bar",
      d: "A bank at {emp} has taken a bar of gold on a stranger's word and wants it assayed before the vault closes. There is a crowd outside and a rumour already running.",
      c: [
        ["Run the assay twice before you speak", { h: 3, s: 2, m: 120, he: -2 }, "I ran the gold assay at {emp} twice before I would say a word to the bank."],
        ["Give them the first figure and let the vault close", { m: 180, w: 1, h: -1, s: -1 }, "I gave the bank at {emp} my first figure and let the vault close on it."],
        ["Refuse the work and send for the mint", { h: 2, m: -20, w: -1 }, "I refused the gold assay at {emp} and told the bank to send the bar to the mint."],
      ],
    },
    {
      t: "The Student's Explosion", s: "fire",
      d: "A student at {emp} has heated ether over an open flame and set the bench alight. The store of alcohol is on the same shelf.",
      c: [
        ["Smother it with the sand bucket and clear the room", { w: 3, h: 2, he: -1 }, "I put out a bench fire at {emp} with sand and got the students out of the room."],
        ["Throw the burning bench out of the window", { w: 2, h: 1, he: -2, m: -60 }, "I tipped a burning bench out of the window at {emp} and lost the apparatus with it."],
        ["Save the alcohol store before anything else", { s: 2, w: 1, h: -2, m: 40 }, "I carried the alcohol store out of the fire at {emp} before I did anything else."],
      ],
    },
  ]);

  put("Agricultural Specialist", [
    {
      t: "The Wheat Goes Rusty", s: "wheat",
      d: "The wheat at {emp} has come up with orange stripes along the stems, and the men are already talking about the price of bread.",
      c: [
        ["Burn the affected rows and plough them in", { h: 2, w: 2, m: -100 }, "I had the rusted rows at {emp} burnt and ploughed in before it spread."],
        ["Try a change of seed from the north", { s: 2, w: 1, m: 80 }, "I ordered northern seed for {emp} to see whether the rust would follow it.", 0.6, { m: -60, w: -2 }, "I brought northern seed to {emp} and the rust came up with it anyway."],
        ["Wait and see what the season does", { he: 1, w: -1, m: 40 }, "I waited out the rust at {emp} and let the season decide the yield."],
      ],
    },
    {
      t: "Guano at Any Price", s: "bag-money",
      d: "The new Peruvian guano at {emp} will double the wheat and costs more than the land is worth. The merchant wants cash before the sacks leave the yard.",
      c: [
        ["Buy the guano and borrow to do it", { m: -150, w: 3, s: 1, h: -1 }, "I borrowed money for guano at {emp} and hoped the wheat would pay it back."],
        ["Buy half and use the farmyard the rest", { m: 90, w: 2, s: 1, h: 1 }, "I bought half a load of guano for {emp} and used the farmyard for the rest."],
        ["Refuse it and put the money into drainage", { m: -80, w: 1, h: 2, s: 1 }, "I put the guano money into drainage at {emp} instead and the field paid me back slowly."],
      ],
    },
    {
      t: "The Wet Field", s: "roadwork",
      d: "Twenty acres at {emp} are under water half the year and the men say the land is only fit for rushes. Proper drainage would cost two seasons of profit.",
      c: [
        ["Cut the ditches and lay tiles while the men are idle", { m: -150, w: 3, he: -3, s: 2 }, "I cut ditches and laid tiles through the wet field at {emp} with the men idle in the wet months."],
        ["Cut open ditches only and take the cheaper way", { m: 60, w: 1, h: 1 }, "I cut open ditches across the wet field at {emp} and left the tiles for another year."],
        ["Leave it to rushes and put the money elsewhere", { m: 120, w: -1, h: -1 }, "I left the wet field at {emp} to the rushes and put the money into stock."],
      ],
    },
    {
      t: "A Demonstration Plough", s: "wood",
      d: "An ironworks at {emp} has sent a new plough for a trial in front of the whole parish, and the smith who has shod your ploughs for thirty years is watching from the gate.",
      c: [
        ["Try the new plough in front of everyone", { w: 3, s: 2, h: -1, m: 70 }, "I tried the ironworks plough at {emp} in front of the whole parish.", 0.6, { w: -2, h: -1, m: -40 }, "I tried the ironworks plough at {emp} and it broke a share on the first furrow."],
        ["Send the ironworks men away unkindly", { w: 1, h: 2, m: -20 }, "I sent the ironworks men away from {emp} and kept faith with my old smith."],
        ["Buy one and keep the old plough too", { m: -60, w: 2, h: 1, s: 1 }, "I bought one ironworks plough and kept the old one at {emp} for the wet land."],
      ],
    },
    {
      t: "The Cattle Plague", s: "bull",
      d: "The cattle plague has come to the market town near {emp}. The beasts stand nose to nose in the pens, and the drovers swear it is only a chill.",
      c: [
        ["Shut the market and keep the herds apart", { h: 3, w: 2, m: -120 }, "I had the market near {emp} shut and the herds kept apart while the plague ran."],
        ["Dose the herds and keep the trade moving", { m: 180, w: 1, h: -4 }, "I dosed the herds near {emp} and let the trade move on through the market."],
        ["Tell the farmers what to look for and let them choose", { s: 2, h: 2, w: 1, m: 40 }, "I wrote out the signs of the cattle plague for the farmers of {emp} and let them judge."],
      ],
    },
    {
      t: "The Squire's Agent Says No", s: "house-old",
      d: "The agent at {emp} has run the estate the same way for thirty years and will not have a specialist telling him when to sow.",
      c: [
        ["Put your case to the squire over the agent's head", { w: 3, h: 1, m: 100 }, "I went over the agent's head to the squire of {emp} and got my rotation tried."],
        ["Work through the agent patiently season by season", { w: 2, h: 3, he: -2, m: 60 }, "I worked through the agent at {emp} season by season until he would hear me."],
        ["Leave and take your methods to a better estate", { h: 2, m: -150, w: -2 }, "I left {emp} and carried my methods to an estate that wanted them."],
      ],
    },
  ]);

  // ── Batch 5: the study, the schoolroom, the new office trades ──
  put("Historian", [
    {
      t: "A Document in the Muniment Room", s: "scroll",
      d: "The steward at {emp} has let you into the muniment room for one afternoon, and there is a chest of charters no one has opened since the last century.",
      c: [
        ["Copy what you can and ask to come back", { s: 3, w: 2, he: -3, m: 40 }, "I copied what I could from the muniment chest at {emp} and begged another afternoon."],
        ["Take the most interesting charter away with you", { s: 2, h: -4, m: 80 }, "I carried a charter out of the muniment room at {emp} and told myself I would return it."],
        ["Read it on the spot until the light fails", { s: 2, he: -2, h: 1, m: 20 }, "I read the charters at {emp} until the light failed and the steward wanted his keys."],
      ],
    },
    {
      t: "The Stone With Three Scripts", s: "rosetta-stone",
      d: "A copy of the trilingual stone has reached {emp}, and two scholars are racing to read the old writing. One has the grammar and no genius; the other has the genius and no manners.",
      c: [
        ["Work quietly and publish your own reading", { s: 3, w: 2, he: -3, h: 1 }, "I worked out part of the old writing at {emp} and published it quietly."],
        ["Alliance yourself with the better scholar", { w: 2, s: 1, m: 100, h: -1 }, "I allied myself with the better scholar of {emp} and let my name stand beside his."],
        ["Write against both of them and make a noise", { w: 3, h: -2, s: -1 }, "I wrote against both translators at {emp} and made a noise in the journals."],
      ],
    },
    {
      t: "A Patron Wants a Flattering History", s: "book",
      d: "A family at {emp} will pay handsomely for the history of their house, provided the grandfather's dealings in the sugar trade are left out of it.",
      c: [
        ["Leave it out and take the money", { m: 200, w: 1, h: -3, s: -2 }, "I left the sugar money out of the family history at {emp} and took the fee."],
        ["Write the truth and lose the patron", { h: 4, s: 3, m: -100 }, "I wrote the truth about the family at {emp} and lost the patron."],
        ["Write nothing and give the fee back", { h: 3, m: -40, w: -1 }, "I gave back the fee at {emp} rather than write a history I could not stand behind."],
      ],
    },
    {
      t: "The Bones in the Barrow", s: "outdoor-ancient-arrowhead",
      d: "A farmer at {emp} has ploughed into a burial mound and turned up bones, a blade, and a pot. He wants the field cleared by Saturday.",
      c: [
        ["Pay him to stop the plough and dig properly", { m: -120, s: 3, w: 2, he: -2 }, "I paid a farmer at {emp} to stop ploughing and dug the barrow properly."],
        ["Take the finds and let him plough on", { s: 1, m: 60, h: -2 }, "I took the finds from the barrow at {emp} and let the farmer finish his field."],
        ["Write to the society and wait for a proper dig", { h: 2, s: 2, w: -1, m: -20 }, "I wrote to the society about the barrow at {emp} and waited for a proper excavation."],
      ],
    },
    {
      t: "The Footnote No One Will Check", s: "notebook",
      d: "Your argument at {emp} rests on a single line in a chronicle, and you cannot now find the page you copied it from.",
      c: [
        ["Go back to the library and find it", { w: 2, he: -3, s: 3, h: 1 }, "I went back to the library and found the line I had copied for my work at {emp}."],
        ["Leave the citation vague and hope", { m: 60, s: -2, h: -3 }, "I left a vague citation in my work at {emp} and hoped no one would follow it."],
        ["Cut the argument and build on firmer ground", { h: 3, s: 2, w: -1 }, "I cut my shakiest argument at {emp} and built the rest on firmer ground."],
      ],
    },
    {
      t: "The Great Man's Papers", s: "memo",
      d: "The family of a dead statesman has asked you to edit his papers for {emp}. Two letters show him in a very poor light indeed.",
      c: [
        ["Print every letter as it stands", { s: 3, h: 2, w: 2, m: -60 }, "I printed the statesman's letters at {emp} exactly as they stood, including the ugly ones."],
        ["Omit the two letters and say nothing", { m: 220, s: -1, h: -3 }, "I omitted two letters from the statesman's papers at {emp} and let the family pay me."],
        ["Print them with a note explaining the times", { s: 2, h: 2, m: 100 }, "I printed the awkward letters at {emp} with a note on the times that produced them."],
      ],
    },
  ]);

  put("Tutor", [
    {
      t: "A Boy Who Will Not Learn", s: "book",
      d: "Your pupil at {emp} would sooner be in the stables than at the Latin, and his mother blames the tutor for every hour he spends at the window.",
      c: [
        ["Teach him through the horses and the fields", { w: 2, h: 3, he: -2, m: 40 }, "I taught my pupil at {emp} through horses and fields and he began to learn in spite of himself."],
        ["Keep him at the desk until the verbs are learned", { w: 3, he: -2, h: 1, m: 60 }, "I kept the boy at {emp} at his desk until the verbs were learned and his mother was pleased."],
        ["Tell his mother the truth about his abilities", { h: 3, m: -40, w: 1 }, "I told the mother at {emp} the truth about her son's abilities and was thanked coldly."],
      ],
    },
    {
      t: "Cramming for the Examination", s: "pen",
      d: "The boy at {emp} sits the college examination in six weeks, and his father wants a place, not an education.",
      c: [
        ["Cram him on the likely questions", { m: 150, w: 2, s: -2, h: -1 }, "I crammed the boy at {emp} on the likely questions and got him his place."],
        ["Teach him properly and risk the result", { s: 2, h: 3, w: 1, m: 40 }, "I taught the boy at {emp} properly and let the examination fall out as it would."],
        ["Sit the papers for him and take the risk", { m: 200, w: -2, h: -5 }, "I sat the college papers in the boy's place at {emp} and nobody asked a question."],
      ],
    },
    {
      t: "The Poor Relation at Table", s: "dinner-plate",
      d: "At dinner in the great house at {emp} you are seated below the governess and above the butler, and the family talk across you as though you were furniture.",
      c: [
        ["Hold your tongue and keep the place", { w: 2, h: -1, m: 60 }, "I held my tongue at the great table at {emp} and kept my place."],
        ["Answer back with a little learning", { w: 3, h: 1, m: -40 }, "I answered the family at {emp} with a little learning and they did not know what to do with me."],
        ["Take your meals in your own room after that", { h: 3, he: 2, w: -1 }, "I took my meals in my own room at {emp} after the first dinner at the great table."],
      ],
    },
    {
      t: "The Rector's Son Is a Bully", s: "chair",
      d: "The rector's boy at {emp} has been making the smaller children miserable, and his father pays half the fees for the household.",
      c: [
        ["Punish him like any other boy", { w: 3, h: 3, m: -50 }, "I punished the rector's boy at {emp} like any other and heard about it from his father."],
        ["Speak to his father quietly", { h: 2, w: 1, m: 20 }, "I spoke quietly to the rector about his boy at {emp} and the bullying stopped."],
        ["Say nothing and keep the peace", { m: 60, h: -3 }, "I said nothing about the rector's boy at {emp} and the smaller children suffered for it."],
      ],
    },
    {
      t: "Board and Lodging and No Wages", s: "house-old",
      d: "The family at {emp} offers a new tutor room and board but no salary, and the last man left owing the village shopkeeper money.",
      c: [
        ["Take it for the board and the connections", { m: -20, w: 2, h: 1 }, "I took a place at {emp} for board and connections rather than wages."],
        ["Refuse unless there is a wage in writing", { w: 2, h: 2, m: 90 }, "I would not take the place at {emp} without a wage written down and got one."],
        ["Take it and give lessons in the village for money", { m: 140, w: 1, he: -2 }, "I took the place at {emp} and taught village children in the evenings for money."],
      ],
    },
    {
      t: "A Pupil Bound for the University", s: "grad-cap",
      d: "The boy at {emp} has the mind for {emp} but not the manners, and the college man who examined him last year said as much in writing.",
      c: [
        ["Drill him in manners as well as books", { w: 2, s: 1, h: 2, he: -2, m: 100 }, "I drilled the boy at {emp} in manners as well as Latin and he went up well."],
        ["Push the books and let the manners wait", { m: 150, w: 2, h: -1 }, "I pushed the books at {emp} and let the boy's manners take care of themselves."],
        ["Send him to a school that will do it properly", { h: 2, m: -60, w: -1 }, "I told the family at {emp} to send the boy to a school and give up the tutor."],
      ],
    },
  ]);

  put("Telephone Operator", [
    {
      t: "The Board at Midnight", s: "switch",
      d: "The exchange at {emp} is a wall of jacks and lamps, and a fire has cut the line to the railway station. Every lamp on the board is lit at once.",
      c: [
        ["Hold the railway line and let the rest wait", { w: 3, h: 2, m: 40 }, "I held the station line at the exchange in {emp} and let the other lamps burn."],
        ["Plug every call as fast as your hands can move", { w: 2, he: -4, h: -2, m: 60 }, "I worked every lamp on the board at {emp} until my arms ached."],
        ["Pull the plugs and go for the manager", { h: 1, w: -2, m: -20 }, "I pulled the plugs at {emp} and went to fetch the manager in the middle of the night."],
      ],
    },
    {
      t: "The Party Line", s: "telephone-black",
      d: "Six farms share one line out of {emp}, and every one of them listens to every conversation. A woman on the line is trying to arrange a funeral.",
      c: [
        ["Cut in and tell them all to get off", { w: 3, h: 2 }, "I cut into the party line at {emp} and ordered the listeners off until the funeral was arranged."],
        ["Let the line be and mind your own business", { m: 60, w: 1, h: -1 }, "I let the party line at {emp} listen to a funeral being arranged."],
        ["Whisper the news along the line yourself", { w: 2, m: 40, h: -2 }, "I passed a piece of news along the party line at {emp} and it was all over the county by evening."],
      ],
    },
    {
      t: "A Voice That Will Not Give a Name", s: "telephone",
      d: "A man rings the exchange at {emp} every evening and asks to be put through to a house where he is not wanted, and he will not give his name.",
      c: [
        ["Refuse the call until he gives a name", { w: 2, h: 2, m: -20 }, "I refused a nameless caller at {emp} until he gave an account of himself."],
        ["Put him through as he asks", { m: 50, w: 1, h: -2 }, "I put a nameless caller through at {emp} and told myself it was not my business."],
        ["Tell the manager and let him decide", { h: 2, w: 1, m: 20 }, "I told the manager at {emp} about the nameless caller and let him answer for it."],
      ],
    },
    {
      t: "The Manager at the Keyhole", s: "headphones",
      d: "The manager at {emp} stands at the exchange door listening to the operators in their checked dresses, and says he is testing the instruments.",
      c: [
        ["Carry on and give him nothing to hear", { w: 2, h: 1, m: 30 }, "I gave the manager at {emp} nothing to hear but the calls themselves."],
        ["Ask him to leave the room while you work", { w: 3, h: 3, m: -20 }, "I asked the manager at {emp} to leave the exchange so the girls could work."],
        ["Chat with the other operators as usual", { w: 1, he: 2, h: -2, m: 40 }, "I chatted across the board at {emp} and the manager wrote us all in his book."],
      ],
    },
    {
      t: "The Exchange Wants More Calls", s: "electric-plug",
      d: "The company at {emp} has set a target of so many calls a day and the supervisor is timing every connection with a watch.",
      c: [
        ["Take the pace and make the target", { w: 4, he: -3, h: -1, m: 70 }, "I took the new pace at {emp} and hit the company's target for a whole month."],
        ["Work steady and let the figures fall", { w: 1, h: 2, m: -20 }, "I worked at my own steady pace at {emp} and let the company's figures take care of themselves."],
        ["Ask the other girls to slow down together", { w: 2, h: 2, m: -60 }, "I asked the operators at {emp} to keep to a steady pace between us and the supervisor noticed."],
      ],
    },
    {
      t: "A Lad Asks to Learn the Board", s: "memo",
      d: "A boy from the telegraph office at {emp} wants to be trained on the exchange, and the company would rather hire more girls at lower pay.",
      c: [
        ["Teach him on the quiet after the shift", { w: 2, h: 2, m: -20 }, "I taught a telegraph boy the board at {emp} after the shift and told nobody."],
        ["Send him to the manager and let him ask", { w: 1, h: 1, m: 20 }, "I sent the telegraph boy at {emp} to the manager to ask for himself."],
        ["Tell him there is no place for a lad here", { m: 40, h: -2, w: -1 }, "I told a telegraph boy at {emp} there was no place for him on the board."],
      ],
    },
  ]);

  put("Typist", [
    {
      t: "A Letter the Partner Will Sign", s: "keyboard-black",
      d: "The senior partner at {emp} dictates a letter to a difficult client, then goes out. Halfway through, you see that the figures do not agree.",
      c: [
        ["Type it as dictated and say nothing", { w: 1, m: 40, h: -1 }, "I typed the partner's letter at {emp} exactly as dictated, figures and all."],
        ["Type it correctly and note the change for him", { w: 3, h: 3, m: 60 }, "I corrected the figures in the partner's letter at {emp} and left a note saying why."],
        ["Leave the letter until he comes back", { w: -1, h: 2, m: -20 }, "I held the partner's letter at {emp} until he came back and could look at the figures himself."],
      ],
    },
    {
      t: "Six Copies and One Sheet of Carbon", s: "memo",
      d: "The office at {emp} needs six copies of a long agreement by four o'clock and there is one sheet of carbon paper left, already used twice.",
      c: [
        ["Type it twice through with fresh carbons", { w: 3, he: -3, h: 1, m: 60 }, "I typed the agreement at {emp} twice through to get six clean copies by four."],
        ["Send four copies and tell them the carbon gave out", { w: 1, m: 20, h: -1 }, "I sent four copies from {emp} and told the office the carbon had given out."],
        ["Copy the last two by hand", { w: 2, he: -4, h: 2 }, "I copied two of the six agreements at {emp} by hand to keep them clean."],
      ],
    },
    {
      t: "The Machine Jams at Page Nine", s: "keyboard",
      d: "The type bars on the office machine at {emp} have crossed and the ribbon is twisted. The man who repairs it is in another county.",
      c: [
        ["Take the machine apart and set the bars yourself", { w: 2, s: 2, h: 1, m: 40 }, "I took the type bars apart at {emp} and set them straight myself.", 0.55, { w: -2, h: -2, m: -30 }, "I took the machine apart at {emp} and could not get the bars to line up again."],
        ["Go on typing the crossed letters and hope", { m: 30, w: -1, h: -1 }, "I typed on through crossed letters at {emp} and the client complained about the page."],
        ["Borrow the machine from the office next door", { w: 1, h: 2, m: 20 }, "I borrowed a machine from the office next door to {emp} and finished the work on time."],
      ],
    },
    {
      t: "Fifty Words a Minute", s: "hourglass",
      d: "The new head of the office at {emp} has bought a watch and means to time every girl at the machine. The slowest will be let go on Friday.",
      c: [
        ["Practise in your own time until the speed comes", { w: 4, he: -3, h: 2, m: 60 }, "I practised at the machine in my own time until the speed came at {emp}."],
        ["Type fast and let the mistakes stand", { w: 2, m: 50, h: -2, s: -1 }, "I typed fast at {emp} and let the errors go out with the letters."],
        ["Ask him to measure the work and not the hands", { w: 2, h: 2, m: -20 }, "I asked the new head at {emp} to measure the finished work rather than my hands."],
      ],
    },
    {
      t: "The Men Do Not Want Her Here", s: "office-building",
      d: "The clerks at {emp} have had a woman at the machine for a month, and two of them have taken to leaving the room whenever you are given work to type.",
      c: [
        ["Do the work better than any clerk and say nothing", { w: 4, h: 1, m: 70 }, "I did the office work at {emp} better than the clerks and let the figures answer them."],
        ["Take the matter to the head of the office", { w: 2, h: 3, m: 20 }, "I took the clerks' behaviour at {emp} to the head of the office."],
        ["Keep to your own corner and your own hours", { w: 1, h: 2, m: 30 }, "I kept to my own corner at {emp} and gave the clerks no excuse."],
      ],
    },
    {
      t: "A Letter Marked Private", s: "file-cabinet",
      d: "A letter marked private is left open on the desk at {emp} and it concerns the coming reduction in the works. Everyone in the office will want to know.",
      c: [
        ["Close it and put it in the file unread", { h: 3, w: 2, m: 20 }, "I closed the private letter at {emp} without reading past the first line."],
        ["Read it and warn the men in the works", { w: 2, h: 1, m: -60 }, "I read the private letter at {emp} and warned the men in the works what was coming."],
        ["Read it and keep it to yourself", { m: 60, w: 1, h: -2 }, "I read the private letter at {emp} and kept what I learned to myself."],
      ],
    },
  ]);

  put("Stenographer", [
    {
      t: "The Morning's Dictation", s: "notebook",
      d: "The head of the firm at {emp} walks up and down dictating a long letter while he looks out of the window, and he does not like to be asked to repeat himself.",
      c: [
        ["Take it down whole and ask nothing", { w: 3, he: -2, h: -1, m: 60 }, "I took the whole of a long dictation at {emp} without once asking him to repeat himself."],
        ["Stop him and ask him to slow down", { w: 1, h: 2, m: 30 }, "I stopped the head of the firm at {emp} and asked him to slow down for the difficult names."],
        ["Take what you can and fill the gaps later", { m: 40, w: -1, h: -1 }, "I took what I could of the dictation at {emp} and made up the rest from sense."],
      ],
    },
    {
      t: "A Hundred and Fifty Words a Minute", s: "hand-writing",
      d: "The office at {emp} has set a test at a hundred and fifty words a minute on a passage of Scripture read by a clergyman who will not stop for breath.",
      c: [
        ["Take the passage down in your own outlines", { w: 4, s: 2, m: 80 }, "I took down the speed test at {emp} in my own outlines and passed it."],
        ["Write longhand and lose the place", { w: -2, h: 1, m: 20 }, "I wrote the speed test at {emp} in longhand and fell behind in the second minute."],
        ["Ask for a slower passage and a fair trial", { w: 1, h: 2, m: 40 }, "I asked the office at {emp} for a fair trial at a speed a human voice can keep."],
      ],
    },
    {
      t: "The Witness Will Not Slow Down", s: "Gavel",
      d: "You are taking the deposition at {emp} and the witness is a furious man who talks over the counsel, the clerk, and the judge in the same breath.",
      c: [
        ["Take it all down and sort it out after", { w: 3, he: -3, h: 1, m: 100 }, "I took down a furious witness at {emp} word for word and sorted him out afterwards."],
        ["Ask the judge to make him pause", { w: 2, h: 2, m: 70 }, "I asked the judge at {emp} to make the witness pause and got a clean record."],
        ["Take only the answers and leave the speeches", { m: 60, w: -2, h: -2 }, "I took only the answers at {emp} and left the speeches out of the record."],
      ],
    },
    {
      t: "Notes Only You Can Read", s: "pencil",
      d: "Your shorthand notebook at {emp} holds the only record of an agreement made in a room where no one else took a note, and the outlines are your own invention.",
      c: [
        ["Copy it out in fair hand that night", { w: 2, he: -3, h: 2, s: 1, m: 60 }, "I copied my shorthand notes from {emp} into fair hand the same night."],
        ["Trust the notes and finish them in the morning", { he: 1, w: -1, m: 30 }, "I trusted my shorthand notes at {emp} and finished them in the morning."],
        ["Ask a colleague to read them over with you", { w: 1, h: 2, m: 20 }, "I read my own shorthand back with a colleague at {emp} to be sure of every word."],
      ],
    },
    {
      t: "The Signed Copy Goes Missing", s: "ledger",
      d: "The fair copy of a contract signed at {emp} yesterday is not in the office safe, and the other party's man has already asked for it twice.",
      c: [
        ["Search the office before you tell anyone", { w: 2, he: -2, h: 2, m: 40 }, "I searched the office at {emp} from top to bottom before I told anyone the copy was gone."],
        ["Tell the head of the firm straight away", { h: 3, w: 1, m: -20 }, "I told the head of the firm at {emp} at once that the signed copy was missing."],
        ["Make a fresh copy and say nothing", { m: 60, h: -4, w: -2 }, "I made a fresh copy at {emp} and said nothing about the missing original."],
      ],
    },
    {
      t: "A Desk in the Private Office", s: "chair",
      d: "The head of the firm at {emp} wants you at a desk in his own room, taking every word he says, and the other clerks will hear of it.",
      c: [
        ["Take the desk and the standing that comes with it", { w: 4, m: 120, h: -1 }, "I took the desk in the private office at {emp} and the standing that came with it."],
        ["Refuse and stay with the other clerks", { h: 2, w: 1, m: -40 }, "I refused the private office at {emp} and stayed with the other clerks."],
        ["Take it and pass the useful work back to the clerks", { w: 3, h: 2, m: 80 }, "I took the private desk at {emp} and quietly passed what work I could back to the clerks."],
      ],
    },
  ]);
})();
