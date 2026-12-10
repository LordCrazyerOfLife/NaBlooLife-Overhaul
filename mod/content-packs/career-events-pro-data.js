/* career-events-pro-data.js: yearly event data for the special careers
 * (law, director, drift, racing, judge, art, politics, zoo). Loaded by career-events-pro.js.
 * Format: { t, i: emoji code, d, min?, max?, c: [[label, fx, log, chance?, failFx?, failLog?]] } */
(() => {
  "use strict";
  window.FL_PRO_EVENTS = Object.assign(window.FL_PRO_EVENTS || {}, {
    law: [
      { t: "The Plea Deal", i: "2696-fe0f", d: "My client swears he is innocent, but the prosecutor offers two years instead of a trial that could bring fifteen. The evidence is thinner than he thinks.", c: [
        ["Take the deal and protect him from the worst", { m: 1200, rep: 2, h: -2 }, "I took the plea deal for my client.", 0.75, { m: 1200, rep: -5, h: -4 }, "The deal fell apart and the judge blamed me for wasting the court's morning."],
        ["Push for trial and gamble on the evidence", { m: 3000, rep: 6, h: -3 }, "I gambled on trial and the jury came back not guilty.", 0.5, { m: -800, rep: -6, h: -6 }, "The jury convicted him and I spent the night staring at the ceiling."],
        ["Ask for a treatment program instead", { m: 600, rep: 3, h: 2 }, "I talked the prosecutor into a diversion program instead of prison.", 0.6, { m: 600, rep: -2, h: -2 }, "The prosecutor laughed at my pitch and we ended up back at the deal."],
      ] },
      { t: "The Confession", i: "1f5e3-fe0f", min: 2, d: "My client just confessed to a killing he was never charged with, then asked me to keep it quiet. The victim's family is in the gallery.", c: [
        ["Hold the confidence and defend the charge on the docket", { m: 1500, rep: 4, h: -4 }, "I kept his secret and won the case he was actually charged with.", 0.8, { m: 1500, rep: -3, h: -6 }, "I kept the secret, lost the trial, and it sits on me like a stone."],
        ["Withdraw and hand the file to another attorney", { m: -600, rep: 2, h: 2 }, "I withdrew from the case and passed it to a colleague with a clean conscience.", 0.9, { m: -600, rep: -2, h: -3 }, "The judge made me explain the withdrawal in open court and it got ugly."],
        ["Push him to turn himself in for the other crime", { m: 0, rep: 6, h: -2, s: 2 }, "I convinced him to surrender on the other charge.", 0.55, { m: -1200, rep: -4, h: -5 }, "He fired me on the spot and told the bar I pressured him."],
      ] },
      { t: "Billable Hours", i: "23f0", d: "The partner wants me to round a 32-hour week up to 45 on the client's invoice. The client is a hospital chain that will never check.", c: [
        ["Pad the hours like everyone else does", { m: 4000, rep: 3, h: -3 }, "I padded my hours and nobody blinked."],
        ["Bill honestly and eat the shortfall", { m: 800, rep: 5, h: 2 }, "I billed the real hours and took the hit on my numbers.", 0.85, { m: 800, rep: -2, h: -2 }, "I billed honestly and the partner moved my desk to the copy room."],
        ["Confront the partner in writing", { m: 0, rep: 6, h: -5 }, "I put my objection in writing and copied the managing partner.", 0.5, { m: -2500, rep: -8, h: -6 }, "The managing partner buried my memo and my bonus with it."],
      ] },
      { t: "Pro Bono", i: "1f3e0", d: "A widow facing eviction needs free representation. The same week, a shipping magnate offers a retainer to handle his yacht contract.", c: [
        ["Take the eviction case and drop the retainer", { m: -1200, rep: 8, h: 4 }, "I took the widow's case for free and kept her in her home.", 0.7, { m: -1200, rep: 2, h: -2 }, "I took the case but the landlord's lawyer buried us in motions."],
        ["Take the retainer and refer the widow out", { m: 6000, rep: -3, h: -2 }, "I took the magnate's retainer and sent the widow to legal aid."],
        ["Split the week and do both badly", { m: 2500, rep: 2, h: -4, he: -2 }, "I juggled both and slept in the office for a week.", 0.6, { m: 1200, rep: -3, h: -3 }, "I juggled both and nearly missed the eviction hearing."],
      ] },
      { t: "Discovery Dump", i: "1f4da", d: "Opposing counsel drops forty thousand pages of discovery at nine the night before trial. The judge is famous for denying continuances.", c: [
        ["Pull an all-nighter and read what matters", { m: 2000, rep: 4, h: -3, he: -4 }, "I read until sunrise and found the invoice that broke their case.", 0.65, { m: 1000, rep: -3, h: -4, he: -3 }, "I nodded off at counsel table and the judge noticed."],
        ["Move for a continuance and cite the dump", { m: 0, rep: 3, h: 2 }, "The judge granted my continuance and glared at opposing counsel.", 0.55, { m: -500, rep: -4, h: -3 }, "The judge denied it and told me to manage my calendar better."],
        ["Put two juniors on a summary over the weekend", { m: -1800, rep: 5, h: 2 }, "My juniors found the key document by Sunday night.", 0.8, { m: -1800, rep: 1, h: 1 }, "My juniors missed the key page and I found it myself at midnight."],
      ] },
      { t: "The Poach", i: "1f91d", min: 3, d: "A rival firm offers me a partner track, a bigger office, and half the caseload. My current firm has hinted at partner for two years without saying it.", c: [
        ["Jump to the rival firm", { m: 14000, rep: 5, h: 3 }, "I took the partner track across town.", 0.75, { m: 6000, rep: -4, h: -3 }, "The rival firm's books were worse than they looked and I missed my old desk."],
        ["Stay and demand a partnership vote", { m: 8000, rep: 7, h: 2 }, "I laid the offer on the table and they finally voted.", 0.45, { m: 1200, rep: -6, h: -4 }, "They told me to wait another year and I had already told the rival firm no."],
        ["Use the offer to renegotiate your bonus", { m: 11000, rep: 2, h: 1 }, "I kept my seat and walked away with a bigger cut."],
      ] },
      { t: "The Judge Who Hates You", i: "1f3db-fe0f", d: "Judge Halvorsen has ruled against me four times in a row, and today he cut my argument off mid-sentence. My client is watching from the second row.", c: [
        ["Apologize privately and ask what went wrong", { m: 0, rep: 6, h: 2 }, "I caught him in chambers and cleared the air."],
        ["Fight harder and put every ruling on the record", { m: 1500, rep: 3, h: -3 }, "I preserved every objection and the appellate court noticed.", 0.6, { m: 500, rep: -5, h: -3 }, "I angered him further and he sanctioned me for a routine objection."],
        ["Move to recuse him for bias", { m: -1000, rep: 4, h: -2 }, "The motion was granted and a fairer judge took the case.", 0.3, { m: -1000, rep: -8, h: -5 }, "The motion failed and I spent the rest of the trial in front of him."],
      ] },
      { t: "Bar Complaint", i: "26a0-fe0f", d: "A former client filed a bar complaint claiming I abandoned his case. I missed one hearing because my father was in surgery.", c: [
        ["Settle it quietly with a written apology", { m: -3000, rep: -2, h: 2 }, "I apologized in writing and the complaint was dismissed."],
        ["Fight the complaint and produce every record", { m: -4000, rep: 7, h: -3 }, "I produced the hospital records and the complaint collapsed.", 0.7, { m: -4000, rep: -5, h: -4 }, "The panel scolded me for poor calendaring and left a mark on my file."],
        ["Blame the court clerk in your answer", { m: 0, rep: -10, h: -3 }, "The panel saw through it and my reputation took the hit."],
      ] },
      { t: "Conflict of Interest", i: "1f6ab", min: 2, d: "A new client wants me to sue a company that used to be my client. I know their settlement strategy from the inside.", c: [
        ["Decline the new client and explain why", { m: -2000, rep: 5, h: 2 }, "I turned down the case and protected the old client's trust."],
        ["Ask both sides for a written waiver", { m: 7000, rep: 3, h: -2 }, "Both sides signed waivers and I took the case.", 0.6, { m: 3000, rep: -6, h: -4 }, "The old client withdrew the waiver at the last minute and left me with nothing."],
        ["Take it and hand the old file to a partner", { m: 5000, rep: -2, h: 1 }, "I walled off the old file and took the new case."],
      ] },
      { t: "Jury Selection", i: "1f465", d: "My peremptory strikes are down to two. One juror is a retired detective who hates defense lawyers; another is a young mother who cried during openings.", c: [
        ["Strike the detective and keep the mother", { m: 1200, rep: 3, h: 2 }, "I struck the detective and kept the juror who listened."],
        ["Strike the mother and keep the detective", { m: 800, rep: -4, h: -2 }, "I bet on the detective's sense of fairness and lost."],
        ["Strike neither and save your challenges", { m: 1500, rep: 2, h: -2 }, "I saved my strikes and let the panel sit.", 0.45, { m: 500, rep: -5, h: -3 }, "The panel came back in an hour with a guilty verdict."],
      ] },
      { t: "Settlement or Trial", i: "1f4b0", min: 3, d: "The insurer offers three million to settle. My client wants a trial and my expert says a jury could award thirty, or nothing.", c: [
        ["Take the three million", { m: 12000, rep: 2, h: 3 }, "I took the settlement and my client walked away whole."],
        ["Try the case for the big verdict", { m: 28000, rep: 8, h: -4 }, "The jury awarded twenty-two million and my name was in the paper.", 0.4, { m: -3000, rep: -8, h: -6 }, "The jury returned a defense verdict and my client cried in the hallway."],
        ["Propose cash plus a public apology", { m: 16000, rep: 5, h: 4 }, "I negotiated cash plus an apology and both sides took it.", 0.65, { m: 6000, rep: -2, h: -2 }, "The insurer refused the structure and we settled on their terms."],
      ] },
      { t: "The Expert's Resume", i: "1f4dd", min: 2, d: "My expert witness listed a degree he never finished. He is the only thing holding my liability case together.", c: [
        ["Use him and hope nobody checks", { m: 6000, rep: -8, h: -3 }, "Opposing counsel found the gap and the judge struck his testimony.", 0.35, { m: 6000, rep: 6, h: 2 }, "Nobody checked, his testimony stood, and we won."],
        ["Replace him with a weaker but honest expert", { m: -2500, rep: 4, h: 2 }, "I swapped in a clean expert and adjusted my theory."],
        ["Disclose the gap to opposing counsel", { m: -1500, rep: 7, h: 3 }, "I disclosed the issue and kept my license spotless.", 0.9, { m: -1500, rep: 3, h: 2 }, "I disclosed it and the case settled lower than I hoped."],
      ] },
      { t: "The Missing File", i: "1f512", min: 4, d: "A decade-old client file vanished from the archive the week before his deposition. The loss could sink his case and my practice.", c: [
        ["Reconstruct it from every note and receipt", { m: -6000, rep: 6, h: -3 }, "I rebuilt the file page by page and saved the deposition.", 0.7, { m: -6000, rep: 2, h: -2 }, "I rebuilt most of it and the gaps cost us at the deposition."],
        ["Report the loss to the client and the insurer", { m: -9000, rep: 8, h: -2 }, "I owned the mistake and my insurer covered the rebuild."],
        ["Blame the storage vendor and hide it", { m: 0, rep: -12, h: -4 }, "The lie unraveled in the deposition and my credibility went with it.", 0.2, { m: 0, rep: -2, h: -4 }, "The vendor denied it, but nobody proved anything."],
      ] },
      { t: "Partner Vote", i: "1f3e2", min: 4, d: "The equity partners vote next week on who makes partner. I have the hours, but the partner whose client I stole has a longer memory.", c: [
        ["Mend fences with the partner you out-hustled", { m: 9000, rep: 7, h: 3 }, "I buried the hatchet and he voted for me."],
        ["Campaign on your numbers alone", { m: 6000, rep: 4, h: -3 }, "I let the billing records speak for me.", 0.5, { m: 6000, rep: -7, h: -4 }, "The vote failed and I had to smile through the announcement."],
        ["Bring in one more huge client before the vote", { m: 20000, rep: 6, h: -5 }, "I landed the client and the vote turned.", 0.55, { m: 12000, rep: -3, h: -4 }, "The client signed with another firm and the partners noticed."],
      ] },
      { t: "Bread and Shoplifting", i: "1f6d2", d: "A sixteen-year-old stole groceries for his little brothers. The store wants to make an example of him and the prosecutor is offering a deal.", c: [
        ["Negotiate community service and a sealed record", { m: 500, rep: 6, h: 3 }, "I got him community service and a sealed record."],
        ["Push for dismissal and embarrass the store", { m: 0, rep: 2, h: 2 }, "I got the charge dismissed on a technicality.", 0.45, { m: 0, rep: -5, h: -3 }, "The judge refused and the kid took the deal anyway."],
        ["Take the case to trial for the principle", { m: -800, rep: 4, h: -2 }, "The jury acquitted him in twenty minutes.", 0.4, { m: -800, rep: -6, h: -4 }, "The trial dragged on and he was convicted of a lesser charge."],
      ] },
      { t: "Ninety Cases", i: "1f4c9", min: 1, d: "The public defender's office hands me ninety open files and a shared secretary. Every one of them is a person with a court date.", c: [
        ["Triage hard and plead out the weak ones", { m: 1200, rep: 3, h: 2 }, "I cleared the docket and bought myself a weekend."],
        ["Fight every case and sleep at the office", { m: 2000, rep: 8, h: -6, he: -5 }, "I fought all ninety and won the ones that mattered.", 0.55, { m: 2000, rep: 4, h: -4, he: -3 }, "I burned out and started missing court dates."],
        ["Ask the judge for a docket cap", { m: 0, rep: 6, h: 3 }, "The judge capped my docket and the office grumbled.", 0.5, { m: 0, rep: -4, h: 2 }, "The judge told me to manage my time and moved on."],
      ] },
      { t: "The Celebrity Client", i: "1f4f7", min: 3, d: "A famous singer is charged with assaulting a photographer. Fifty reporters camp outside my office and her manager wants a press conference.", c: [
        ["Give the press conference and try the case on TV", { m: 15000, rep: 3, fame: 4, h: -3 }, "I gave the conference and became part of the story.", 0.5, { m: 8000, rep: -8, fame: 2, h: -4 }, "The judge gagged me and the coverage turned nasty."],
        ["Get a gag order and work in silence", { m: 9000, rep: 7, h: 2 }, "I sealed the case from the cameras and won on the evidence."],
        ["Trade a plea for the photographer's silence", { m: 12000, rep: 2, h: -2 }, "I bought both sides' silence and closed it fast.", 0.6, { m: 5000, rep: -4, h: -1 }, "The photographer talked to the press anyway and the deal soured."],
      ] },
      { t: "The Bar Dinner", i: "1f37e", d: "The annual bar dinner is tonight. The judge who controls my next three cases is at table four, and my own anniversary is at seven.", c: [
        ["Stay all night and work the room", { m: 4000, rep: 6, h: -4 }, "I worked the room until midnight and left with three referrals.", 0.75, { m: 4000, rep: 3, h: -3 }, "I worked the room and got cornered by a client who wanted free advice."],
        ["Go home for the anniversary", { m: -500, rep: -2, h: 6 }, "I went home to my family and let the dinner happen without me."],
        ["Drop in for one drink and leave", { m: 1000, rep: 3, h: 2 }, "I made an appearance, shook two hands, and made it home by eight."],
      ] },
      { t: "Filing Deadline", i: "23f3", min: 5, d: "My appeal is due at midnight. My filing clerk logged it a day late, and the client's life sentence rides on whether the court accepts it.", c: [
        ["File and ask the court to forgive the late stamp", { m: -3000, rep: 6, h: -3 }, "The court accepted the late filing and took my fee as a lesson.", 0.6, { m: -3000, rep: 2, h: -2 }, "The court dismissed the appeal and the client looked at me through the glass."],
        ["Change the log date and hope nobody looks", { m: 0, rep: -14, h: -6 }, "The fraud surfaced and the bar opened an investigation."],
        ["Call the client and tell him the truth", { m: -6000, rep: 4, h: 2 }, "I told him everything and he asked me to keep fighting."],
      ] },
      { t: "Your Name on the Door", i: "1f3db-fe0f", min: 6, d: "The senior partner offers to make me a named partner: my name on the letterhead, a buy-in of a hundred thousand, and a share of the debts.", c: [
        ["Buy in and put your name on the door", { m: -20000, rep: 10, h: 3 }, "I signed the buy-in and saw my name above the door.", 0.6, { m: -20000, rep: -4, h: -3 }, "The firm's debts were worse than the pitch and my name went up with the shutters."],
        ["Decline and start your own firm", { m: -10000, rep: 6, h: -2 }, "I left and hung my own shingle.", 0.65, { m: 20000, rep: 8, h: 1 }, "I left and the new office papered the walls with clients."],
        ["Negotiate a smaller stake without the debt", { m: -8000, rep: 8, h: 4 }, "I bought a junior stake and skipped the debt."],
      ] },
    ],
    director: [
      { t: "Studio Wants a New Ending", i: "1f3ac", d: "The studio chief says my dark ending tests badly with focus groups. He wants the hero to survive, in a helicopter, smiling.", c: [
        ["Cut the ending the studio wants", { m: 4000, rep: 2, h: -3 }, "I re-shot the sunny ending and the studio sent flowers."],
        ["Refuse and keep your cut", { m: -2000, rep: 8, h: 2 }, "I kept my ending and the premiere felt like mine.", 0.6, { m: -2000, rep: 3, h: 1 }, "I kept it, the studio buried the release, and my phone stopped ringing."],
        ["Shoot both endings and decide in the edit", { m: 1500, rep: 5, h: -2 }, "I shot both endings and the better one won in the cutting room."],
      ] },
      { t: "The Lead Actor Rewrites", i: "1f3ad", d: "My lead actor shows up with twelve pages of rewrite in his trailer. He says the dialogue will not leave his mouth otherwise.", c: [
        ["Accept his rewrite and shoot it", { m: 2000, rep: -3, h: -2 }, "I shot his pages and the film lost its voice."],
        ["Refuse cold and shoot the script", { m: 3000, rep: 5, h: -4 }, "I held the line and got the performance I wrote.", 0.55, { m: 1000, rep: -6, h: -3 }, "He sulked through the shoot and the press heard about it."],
        ["Rewrite the scene together at lunch", { m: 2500, rep: 7, h: 3 }, "We rewrote it together and it became the best scene in the film."],
      ] },
      { t: "The Overrun", i: "1f4c9", min: 10, d: "We are nine days over schedule and the completion bond company is watching. The producer says the money has to come from the screen.", c: [
        ["Cut the chase and shoot the quiet version", { m: 6000, rep: 2, h: -2 }, "I cut the chase and the film came in under budget."],
        ["Ask the studio for a bridge loan", { m: -3000, rep: 3, h: 1 }, "The studio advanced the money and tightened its grip.", 0.6, { m: 6000, rep: 1, h: -1 }, "The studio refused and sent an accountant to set."],
        ["Shoot the chase and pay for it out of your fee", { m: -6000, rep: 7, h: 2 }, "I paid for the chase myself and it is the trailer shot."],
      ] },
      { t: "Test Screening Disaster", i: "1f37f", d: "Three audiences in a row rated the film lower than the projector calibration footage. The studio wants a new opening and a new ending.", c: [
        ["Reshoot the ending with a clear villain", { m: -5000, rep: 3, h: -2 }, "I reshot the ending and the scores turned around.", 0.65, { m: -5000, rep: -3, h: -3 }, "I reshot it and the audience still wanted the villain dead faster."],
        ["Recut the trailer and keep the film", { m: 1000, rep: 5, h: 2 }, "I made the trailer promise the film the studio wanted."],
        ["Stand your ground and trust the film", { m: 0, rep: 7, h: -3 }, "I refused and the film found its audience later."],
      ] },
      { t: "Festival Premiere", i: "1f3ab", min: 25, d: "The festival slot is at midnight, opposite the biggest party of the week. My team wants to skip the party and pack the room.", c: [
        ["Book the party instead of the screening", { m: 3000, rep: 4, fame: 2, h: -3 }, "I skipped my own premiere and the party made the deal.", 0.55, { m: 3000, rep: -4, fame: 1, h: -4 }, "I skipped the premiere and the room was empty."],
        ["Pack the screening with your own people", { m: 1000, rep: 2, h: -1 }, "I filled the seats with friends and the applause was loud."],
        ["Turn the midnight slot into an event", { m: -2000, rep: 8, fame: 3, h: 2 }, "I turned the slot into a midnight event and the line went round the block.", 0.6, { m: -2000, rep: 4, h: 1 }, "The line never came and the money was gone."],
      ] },
      { t: "Streaming or Theatrical", i: "1f4fa", min: 40, d: "A streaming service offers a fortune to skip theaters. The distributor offers half the money but a real release. My actors want the marquee.", c: [
        ["Take the streaming fortune", { m: 30000, rep: 2, h: -2 }, "I took the streaming money and a thousand contracts died."],
        ["Hold for the theatrical release", { m: 14000, rep: 8, h: 3 }, "I held for theaters and the film played all summer.", 0.55, { m: 6000, rep: -4, h: -3 }, "The theatrical release flopped and the streaming offer expired."],
        ["Take the money and a limited run", { m: 24000, rep: 6, h: 4 }, "I split the difference and both sides got a story.", 0.7, { m: 16000, rep: 3, h: 2 }, "The streamer cut the theater money and the run was two weeks."],
      ] },
      { t: "Accident on Set", i: "1f915", min: 10, d: "A stunt double fell six feet and broke his arm. The insurance inspector is on his way and the whole crew is standing in the sun.", c: [
        ["Shut down and let the investigator work", { m: -4000, rep: 8, h: 2 }, "I shut down the day and let the inspectors do their job."],
        ["Move to a different scene and keep shooting", { m: 4000, rep: -4, h: -3 }, "I kept rolling and the crew obeyed with their eyes down.", 0.6, { m: 4000, rep: -2, h: -2 }, "The inspector found a second hazard and shut us down for two weeks."],
        ["Hire a safety crew and cut the stunts", { m: -2500, rep: 6, h: 4, he: 2 }, "I hired a safety crew and redrew the stunt plan."],
      ] },
      { t: "The Producer's Nephew", i: "1f464", d: "The producer wants his nephew in the lead. The kid read twice, badly. A young unknown read like a young Brando.", c: [
        ["Cast the nephew and keep the peace", { m: 5000, rep: -6, h: -2 }, "I cast the nephew and the reviews were kinder to me than to him."],
        ["Cast the unknown and fight the producer", { m: 0, rep: 7, h: -3 }, "I cast the unknown and the performance carried the film.", 0.6, { m: -1000, rep: 3, h: -2 }, "I cast the unknown, the producer walked, and his money walked with him."],
        ["Cast the nephew small and the unknown in the lead", { m: 3000, rep: 4, h: 2 }, "I made everyone happy and the nephew was decent in a small part."],
      ] },
      { t: "The Reshoot Window", i: "1f4c5", min: 25, d: "The studio offers ten days of reshoots, and my editor says three are enough if I know what I am fixing. The cast is on hold.", c: [
        ["Take all ten days and shoot everything", { m: -8000, rep: 5, h: -2 }, "I took the ten days and built the film I wanted.", 0.7, { m: -8000, rep: 2, h: -1 }, "Ten days of film cost money the studio later wanted back."],
        ["Take three days and fix the ending only", { m: -2000, rep: 4, h: 2 }, "I used three days and saved the studio a fortune."],
        ["Refuse the reshoots", { m: 0, rep: 2, h: 1 }, "I refused and the film stood as cut.", 0.6, { m: 0, rep: -5, h: -2 }, "The film did not stand and the studio released it quietly."],
      ] },
      { t: "The Awards Campaign", i: "1f3c6", min: 60, d: "The studio will spend five hundred thousand on an awards campaign. My next film has no such backing and my name is on both.", c: [
        ["Spend it all and chase the statue", { m: -20000, rep: 9, fame: 5, h: -3 }, "We chased the statue and the town talked about the film all season.", 0.5, { m: -20000, rep: 3, fame: 3, h: -3 }, "The campaign spent the money and the nomination went elsewhere."],
        ["Spend a fraction on a few screenings", { m: -4000, rep: 4, h: 2 }, "I spent small and let the film speak."],
        ["Skip the campaign and start the next film", { m: 6000, rep: -2, h: 4 }, "I skipped the circuit and shot my next film instead."],
      ] },
      { t: "The Critic Feud", i: "1f4f0", d: "A critic called my film a vanity project in print. He has a late-night show now and wants me to come on and spar.", c: [
        ["Go on the show and fight back", { m: 2000, rep: 3, fame: 3, h: -2 }, "I went on and we had a good fight.", 0.55, { m: 1000, rep: -6, fame: 2, h: -4 }, "I went on and played the villain, and the town agreed with him."],
        ["Ignore it and keep working", { m: 3000, rep: 4, h: 2 }, "I ignored the review and the film outlived it."],
        ["Invite him to a private screening and a drink", { m: 0, rep: 6, h: 3 }, "We drank and he admitted he had only seen half the film.", 0.6, { m: 0, rep: 2, h: 1 }, "He wrote about the invitation in his column."],
      ] },
      { t: "Your Actor's Trailer", i: "1f6cb-fe0f", d: "My lead wants a bigger trailer, a personal chef, and her name before the title. The budget has four hundred dollars of slack.", c: [
        ["Give her everything and cut the extras", { m: -3000, rep: 2, h: 2 }, "I gave her the trailer, the chef, and cut the extras."],
        ["Refuse and put the money on screen", { m: 2000, rep: 6, h: -3 }, "I refused and put every dollar into the production design.", 0.6, { m: 1000, rep: -3, h: -2 }, "She threatened to walk and the producer blamed me."],
        ["Offer her the trailer and a producing credit", { m: 1000, rep: 5, h: 4 }, "I traded a credit for a smaller trailer and she took it."],
      ] },
      { t: "The Leaked Rough Cut", i: "1f4e3", min: 25, d: "A rough cut is playing in a back room of a festival without my name on it. Someone on the crew copied the master.", c: [
        ["Hunt down the copy and threaten legal action", { m: -3000, rep: 4, h: -2 }, "I found the copy and silenced it before the press did."],
        ["Let it play and call it a work in progress", { m: 2000, rep: 3, fame: 2, h: 1 }, "I claimed it was an experimental version and the buzz helped."],
        ["Ignore it and finish the real film", { m: 4000, rep: 5, h: 2 }, "I ignored the rough cut and the final film made it irrelevant."],
      ] },
      { t: "The Strike", i: "1f6d1", min: 10, d: "The crew is on strike. The studio says the film is abandonable, my actors are still under contract, and the picket line is at the gate.", c: [
        ["Walk the line with your crew", { m: -6000, rep: 8, h: 3 }, "I walked the picket with my crew and lost the studio a month."],
        ["Keep shooting with a skeleton crew", { m: 5000, rep: -7, h: -4 }, "I kept the cameras rolling and the crew never forgot.", 0.45, { m: 3000, rep: -5, h: -3 }, "The skeleton crew shot unusable footage and the studio pulled the money."],
        ["Shoot a small documentary about the strike", { m: -1000, rep: 4, fame: 2, h: 2 }, "I picked up a camera and shot the strike instead."],
      ] },
      { t: "Cuts for Overseas", i: "1f310", min: 40, d: "A foreign distributor will pay top dollar if I cut the political scenes. Without the deal, my next film does not get made.", c: [
        ["Cut the scenes for the money", { m: 20000, rep: -5, h: -3 }, "I cut the scenes and the money cleared.", 0.85, { m: 20000, rep: -4, h: -2 }, "I cut the scenes and the distributor still paid late."],
        ["Refuse and lose the deal", { m: -5000, rep: 8, h: 2 }, "I refused and kept the film whole."],
        ["Make two versions and hide the deal", { m: 15000, rep: -2, h: -2 }, "I made two versions and only one person found out.", 0.5, { m: 8000, rep: -7, h: -4 }, "Someone talked and both cuts played on the same night in the press."],
      ] },
      { t: "The Producer Vanishes", i: "1f4b8", min: 40, d: "The producer's office is empty and the last checks bounced. We are four days from finishing the film.", c: [
        ["Finish it with your own money", { m: -18000, rep: 8, h: -2 }, "I paid the post house myself and finished the film.", 0.6, { m: 12000, rep: 6, h: 1 }, "I paid and the film sold and I got it back."],
        ["Sue the producer and stop production", { m: -4000, rep: 4, h: -4 }, "I sued and the courts froze what was left."],
        ["Sell the footage to a streaming buyer", { m: 12000, rep: -6, h: 1 }, "I sold the rough footage and walked away."],
      ] },
      { t: "The One-Take Shot", i: "1f4f7", min: 25, d: "The opening can be a single six-minute take, and the whole crew believes we can do it. It will cost a day and a half of a nine-day schedule.", c: [
        ["Go for the one-take", { m: -3000, rep: 9, h: 2 }, "We got it on the eleventh take and it is the best thing I have shot.", 0.45, { m: -5000, rep: -4, h: -3 }, "We never got it and settled for the best take of a bad day."],
        ["Shoot it simple and safe", { m: 2000, rep: 3, h: 2 }, "I shot it clean and kept the schedule."],
        ["Rehearse all day and shoot at dawn", { m: -1000, rep: 7, h: -2 }, "We rehearsed until midnight and shot it once at dawn.", 0.7, { m: -1000, rep: 5, h: 1 }, "The dawn take was fine but the rehearsal cost the schedule."],
      ] },
      { t: "The Franchise Offer", i: "1f3ac", min: 40, d: "The studio wants me to direct the fourth installment of a franchise that made two billion dollars. They also want my name off the poster if it fails.", c: [
        ["Take the franchise and the paycheck", { m: 28000, rep: 2, fame: 6, h: -3 }, "I took the franchise and the money changed my life."],
        ["Decline and make your own film", { m: -4000, rep: 6, h: 3 }, "I declined and shot a small film I actually wanted to make."],
        ["Take it in exchange for final cut", { m: 22000, rep: 7, fame: 5, h: 1 }, "I took it with final cut and the studio blinked.", 0.5, { m: 22000, rep: -3, fame: 4, h: -2 }, "I took it and the final cut promise lasted exactly one test screening."],
      ] },
      { t: "The Mixer Quits", i: "1f399-fe0f", d: "My sound mixer walks off the film three days before the mix deadline. He says the producer screamed at him, and he took the session files.", c: [
        ["Rehire him and fix the producer problem", { m: -2000, rep: 6, h: 2 }, "I rehired him and told the producer to stay out of the booth."],
        ["Promote the assistant and rush the mix", { m: 1000, rep: 2, h: -2 }, "The assistant mixed it and it was clean enough.", 0.6, { m: 1000, rep: -2, h: -2 }, "The assistant mix was a mess and the deadline still held."],
        ["Call in a favor from a bigger mixer", { m: -5000, rep: 5, h: 3 }, "A friend rescued the mix in a weekend."],
      ] },
      { t: "The Lifetime Award", i: "2b50", min: 75, d: "The guild wants to give me a lifetime achievement award. Half the room thinks I stopped being interesting a decade ago.", c: [
        ["Accept and give a speech about the craft", { m: 4000, rep: 8, fame: 4, h: 3 }, "I took the stage and gave the speech I had been writing for years."],
        ["Accept and use the stage to attack the studio", { m: 0, rep: 2, fame: 6, h: -2 }, "I used the stage and the clip ran for weeks.", 0.5, { m: 0, rep: -4, fame: 4, h: -3 }, "The room turned cold and the studios stopped calling."],
        ["Decline it and stay home", { m: 0, rep: -4, h: 4 }, "I stayed home and slept better than I had in a year."],
      ] },
    ],
    drift: [
      { t: "The Tandem Decision", i: "1f3c1", d: "The judges gave the battle to the other driver. The crowd is booing and my crew is already shouting at the tower.", c: [
        ["Accept the call and shake his hand", { m: 500, rep: 6, h: 1 }, "I shook his hand and the crowd respected it."],
        ["Appeal the decision on the spot", { m: -500, rep: 2, h: -2 }, "I filed the appeal and the judges reviewed the tape.", 0.4, { m: -500, rep: -5, h: -3 }, "The appeal failed and I looked like a sore loser."],
        ["Call out the judges in the interview", { m: 0, rep: -6, fame: 2, h: 2 }, "I said what everyone was thinking and the clip ran everywhere."],
      ] },
      { t: "Engine Before the Final", i: "1f527", min: 1, d: "The engine let go in practice, two hours before the final. The spare is a tired unit and the grid will not wait for me.", c: [
        ["Swap in the tired engine and start from the back", { m: -2000, rep: 5, h: -2 }, "I dropped in the spare and drove from last to third.", 0.55, { m: 3000, rep: 3, h: -3 }, "The spare lasted four runs and I watched the final from the wall."],
        ["Withdraw and save the car", { m: 0, rep: -3, h: 1 }, "I parked it and saved the chassis for the next round."],
        ["Borrow a rival's spare engine", { m: -6000, rep: 4, h: -1 }, "A rival sold me his spare and I made the final.", 0.5, { m: -6000, rep: -4, h: -2 }, "The borrowed engine was illegal and I was disqualified."],
      ] },
      { t: "The Livery", i: "1f697", min: 1, d: "My biggest sponsor wants to paint my car neon orange with their logo across the hood. It is ugly and it pays the season.", c: [
        ["Take the paint and the money", { m: 8000, rep: -3, h: -2 }, "I took the paint and the season was paid for."],
        ["Negotiate a smaller logo and keep your livery", { m: 5000, rep: 4, h: 2 }, "We compromised on a smaller logo and the car still looked mine."],
        ["Refuse and lose the sponsor", { m: -3000, rep: 6, h: 2 }, "I kept my livery and the sponsor moved to another team."],
      ] },
      { t: "The Street Invite", i: "1f6a8", d: "A crew invites me to drift a closed block at midnight for a real crowd. The police have been shutting these down all month.", c: [
        ["Go and keep it quiet", { m: 2000, rep: 5, fame: 2, h: 2 }, "I went, drove clean, and nobody got hurt.", 0.6, { m: 0, rep: -6, h: -3 }, "The police blocked both ends and I spent the night in a holding cell."],
        ["Decline and keep your license clean", { m: 0, rep: 2, h: 3 }, "I stayed home and my car stayed legal."],
        ["Go and make it a public event", { m: 3000, rep: 7, fame: 3, h: -2 }, "I turned it into a proper event with marshals and the city looked away.", 0.45, { m: 1000, rep: -5, fame: 2, h: -3 }, "The city shut it down and banned my car from two tracks."],
      ] },
      { t: "The Tire Bill", i: "1f4b8", d: "The team's tire budget buys two sets for a three-round weekend. The used tires in the shed still have life in them.", c: [
        ["Run the used tires and save money", { m: 2000, rep: -2, h: -1 }, "I ran the used set and saved the team a pile."],
        ["Buy a fresh set out of your own pocket", { m: -3000, rep: 4, h: 1 }, "I bought a fresh set and the car hooked up all weekend.", 0.7, { m: 2000, rep: 3, h: 1 }, "I bought fresh tires and still went out in the top eight."],
        ["Run the old tires and blame the team publicly", { m: 0, rep: -6, h: 2 }, "I blamed the team on camera and the garage went quiet."],
      ] },
      { t: "The Judge's Friend", i: "1f3db-fe0f", min: 2, d: "The head judge of the series is also my rival's engine builder. My next battle is scored by his crew.", c: [
        ["File a formal bias complaint with the series", { m: -500, rep: 5, h: -2 }, "The series appointed a neutral panel for my battles.", 0.5, { m: -500, rep: -4, h: -3 }, "The series dismissed it and everyone heard I complained."],
        ["Win so clearly that the judges cannot rob you", { m: 2000, rep: 7, h: -2 }, "I drove the run of my life and the score was not close."],
        ["Say nothing and take the loss", { m: 0, rep: -3, h: 2 }, "I kept my mouth shut and swallowed the score."],
      ] },
      { t: "The Crash Clip", i: "1f4a5", d: "My wall tap from last month is playing on every screen in the paddock. A television show wants to buy the footage for a fortune.", c: [
        ["Sell the footage to the show", { m: 6000, rep: -3, fame: 3, h: 1 }, "I sold the clip and it made me the face of a crash montage."],
        ["Cut your own version and build the brand", { m: 2000, rep: 4, fame: 4, h: 2 }, "I cut it myself and the crew grew by thousands.", 0.6, { m: 1000, rep: 1, fame: 2, h: 1 }, "My version got taken down and the crew went quiet."],
        ["Stay off camera and practice", { m: 0, rep: 3, h: 2 }, "I skipped the cameras and put the month into seat time."],
      ] },
      { t: "The Build", i: "1f527", min: 1, d: "The shop can build a wild turbo car that makes big power, or a mild naturally aspirated car that finishes every round. I have one shot at the chassis.", c: [
        ["Build the wild turbo car", { m: -9000, rep: 6, h: 2 }, "I built the turbo car and the judges loved the smoke.", 0.55, { m: -9000, rep: 2, h: -2 }, "The turbo car came apart in the second round and the season was over."],
        ["Build the mild reliable car", { m: -4000, rep: 4, h: 3 }, "I built the reliable car and finished every battle."],
        ["Buy the proven shell from a retired driver", { m: -7000, rep: 5, h: 1 }, "I bought the proven shell and skipped the development year."],
      ] },
      { t: "Mechanic Poached", i: "1f527", min: 3, d: "The rival team offers my best mechanic double the money. He has been with me since the first welded diff.", c: [
        ["Match the offer and keep him", { m: -6000, rep: 5, h: 2 }, "I matched the offer and he stayed with a better title."],
        ["Let him go and promote the apprentice", { m: 2000, rep: 2, h: -2 }, "I let him go and the apprentice stepped up.", 0.55, { m: 2000, rep: -3, h: -2 }, "The apprentice was not ready and the car suffered."],
        ["Let him go and pay for the apprentice's course", { m: -1500, rep: 4, h: 4 }, "I sent the kid to school and he came back sharp."],
      ] },
      { t: "The Pro-Am Step", i: "1f3c6", min: 2, d: "A pro-am series offers me a paid seat, but the travel will eat my weekends and the car I built will sit.", c: [
        ["Take the seat and go pro-am", { m: 8000, rep: 7, h: -3 }, "I took the seat and finished on the pro-am podium.", 0.65, { m: 5000, rep: 3, h: -2 }, "I took the seat and finished mid-pack all year."],
        ["Stay local and dominate", { m: 4000, rep: 5, h: 3 }, "I stayed home and won every local round."],
        ["Do both and run yourself into the ground", { m: 6000, rep: 6, h: -5, he: -3 }, "I did both and slept in the truck.", 0.5, { m: 3000, rep: -2, h: -4, he: -2 }, "I did both and the travel wrecked my results."],
      ] },
      { t: "The Wet Final", i: "1f327-fe0f", d: "The final starts in the rain. The team has one set of soft rains and one set of hard rains, and the sky is doing something in between.", c: [
        ["Gamble on the soft rains", { m: 3000, rep: 5, h: 1 }, "The softs paid off and I lit the last battle.", 0.45, { m: 1000, rep: -4, h: -2 }, "The softs were gone in three runs and I slid out."],
        ["Play safe on the hard rains", { m: 2000, rep: 3, h: 2 }, "The hards lasted and I finished fifth."],
        ["Run softs for one qualifying run then swap", { m: 2500, rep: 6, h: -1 }, "I used the softs for one flyer and it stuck.", 0.7, { m: 2500, rep: 2, h: -1 }, "The softs gave me one good run and then nothing."],
      ] },
      { t: "The Sponsor's Son", i: "1f464", d: "A sponsor wants his son in the passenger seat for a feature run. The kid has never been sideways and the run is on film.", c: [
        ["Put him in and drive at half pace", { m: 5000, rep: -3, h: 2 }, "I took him out and he screamed the whole way, and the sponsor paid."],
        ["Refuse and protect the car", { m: -1000, rep: 5, h: 1 }, "I refused and kept the car in one piece."],
        ["Offer him a track lesson instead", { m: 3000, rep: 4, h: 4 }, "I gave him a proper lesson and he became a decent sponsor guest."],
      ] },
      { t: "The Reality Show", i: "1f4fa", min: 2, d: "A reality show wants me to play the villain this season: argue with my crew, blame the judges, maybe hit a wall on purpose.", c: [
        ["Play the villain", { m: 9000, rep: -4, fame: 5, h: -3 }, "I played the villain and the show made me famous for the wrong reason."],
        ["Stay clean and boring", { m: 2000, rep: 5, h: 3 }, "I stayed clean and the show cut me to a half minute an episode."],
        ["Refuse the show entirely", { m: 0, rep: 3, h: 4 }, "I skipped the show and kept my crew's respect."],
      ] },
      { t: "The Bent Chassis", i: "1f527", d: "The shell is bent from the last crash. Straightening it is cheap but never quite right; a fresh shell costs more than the season's prize.", c: [
        ["Straighten the shell", { m: -2000, rep: 2 }, "I straightened the shell and the car was close enough.", 0.6, { m: -2000, rep: -3, h: -2 }, "The straightening left a pull and I fought it all season."],
        ["Buy a fresh shell", { m: -15000, rep: 6, h: 2 }, "I bought the fresh shell and the car felt like new."],
        ["Weld a cage into the bent shell", { m: -5000, rep: 4, h: -1 }, "I caged the bent shell and made it stiff again."],
      ] },
      { t: "The Rule Change", i: "1f4dd", d: "The series bans the angle kit that makes my car work. The season starts in six weeks and my car is built around it.", c: [
        ["Protest the rule with the other teams", { m: -1000, rep: 5, h: -1 }, "The series delayed the rule a season and I was ready.", 0.5, { m: -1000, rep: -3, h: -2 }, "The rule stood and I lost the six weeks."],
        ["Rebuild the car for the new rule", { m: -8000, rep: 6, h: -2 }, "I rebuilt the front end and the car was legal and quick."],
        ["Sit out the season and gather data", { m: 0, rep: -2, h: 3 }, "I sat the season out and watched from the fence."],
      ] },
      { t: "Burnout", i: "1f634", d: "I have been on the road for eight months and I cannot remember the last morning I woke up without a headache. There is one event left.", c: [
        ["Skip it and rest", { m: -2000, rep: -3, h: 8, he: 5 }, "I skipped the last event and slept for a week."],
        ["Push through and finish the season", { m: 4000, rep: 5, h: -4, he: -5 }, "I finished the season but my hands shook on the start line.", 0.55, { m: 2000, rep: 2, h: -3, he: -3 }, "I finished and drove badly and my body paid for it."],
        ["Bring in a co-driver and share the load", { m: 1000, rep: 4, h: 5, he: 3 }, "I brought in a co-driver and the weekends stopped hurting."],
      ] },
      { t: "The Local Legend", i: "1f3c6", min: 3, d: "A retired legend wants one last battle against me, on a tire that has not been made in years. The crowd would lose its mind.", c: [
        ["Take the battle and the crowd", { m: 5000, rep: 8, fame: 4, h: 2 }, "I battled the legend and the crowd stayed until the lights went out.", 0.6, { m: 3000, rep: 5, fame: 3, h: 1 }, "I beat him and he shook my hand, and the crowd got what it came for."],
        ["Decline and protect his reputation", { m: 0, rep: 3, h: 3 }, "I declined and sent him a bottle instead."],
        ["Take it only if he runs your setup", { m: 3000, rep: 6, h: 2 }, "He ran my setup and we had a real battle on equal cars."],
      ] },
      { t: "The Illegal Compound", i: "1f6ab", min: 2, d: "The tire guy offers a compound that is not on the approved list. Everyone in the top ten uses it and the tech inspection is a joke.", c: [
        ["Report it to the series", { m: -1000, rep: 7, h: -2 }, "I reported it and two teams were disqualified."],
        ["Use it and hope", { m: 4000, rep: -8, h: -2 }, "The inspection caught me and my season ended in a protest tent.", 0.3, { m: 4000, rep: 5, h: 2 }, "Nobody caught me and I made the podium."],
        ["Stay legal and take the slower tire", { m: 0, rep: 4, h: 1 }, "I stayed legal and finished behind the cheaters."],
      ] },
      { t: "Crew Chief Walks", i: "1f527", min: 3, d: "My crew chief quits mid-season over a fight about setup. The next round is in ten days and every other good chief is hired.", c: [
        ["Promote the junior and give him the setup book", { m: 1000, rep: 4, h: 1 }, "I promoted the junior and he grew into the job.", 0.55, { m: 1000, rep: -2, h: -1 }, "The junior got lost in the setup and the car was a handful."],
        ["Poach the rival's chief with a fat offer", { m: -8000, rep: 6, h: 2 }, "I bought the rival's chief and his setup notes came with him.", 0.6, { m: -5000, rep: 3, h: 1 }, "He turned me down and told everyone I called."],
        ["Run the car yourself", { m: 2000, rep: 3, h: -3, he: -2 }, "I ran the car myself and learned more in a month than in a year.", 0.5, { m: 2000, rep: -2, h: -2 }, "I ran it myself and the setup was a guess every round."],
      ] },
      { t: "The Title Run", i: "1f3c1", min: 5, d: "Going into the last round I can win the title with a clean run, or lose it with a crash. My rival has nothing to lose.", c: [
        ["Drive safe and take the points", { m: 8000, rep: 7, h: 3 }, "I drove clean, took third, and won the title by four points."],
        ["Go for the win and the perfect run", { m: 12000, rep: 9, fame: 4, h: -3 }, "I went for the perfect run and the title came with it.", 0.45, { m: 4000, rep: -6, h: -4 }, "I crashed on the last corner and the title went to my rival."],
        ["Follow team orders and protect the car", { m: 6000, rep: 4, h: 2 }, "I followed orders and finished where the team needed me."],
      ] },
    ],
    racing: [
      { t: "Contract Renewal", i: "1f4dd", d: "My contract is up at the end of the season. The team offers two more years and less money. A rival offers one year and a real chance at the top class.", c: [
        ["Sign the two-year deal and take the security", { m: 12000, rep: 4, h: 2 }, "I signed for two years and slept better."],
        ["Take the one-year chance", { m: 8000, rep: 6, h: 1 }, "I took the one-year flyer and the car was quick.", 0.55, { m: 4000, rep: -2, h: -2 }, "The rival car was a pig and my one year looked like a mistake."],
        ["Hold out for two years and a bonus", { m: 16000, rep: 5, h: -1 }, "I squeezed both out of them.", 0.5, { m: 6000, rep: -3, h: -2 }, "I overplayed it and the team signed someone else."],
      ] },
      { t: "Team Orders", i: "1f4e3", min: 1, d: "The team wants me to let my teammate past for the win. He is eight points behind in the championship and I am not in the fight.", c: [
        ["Let him past", { m: 2000, rep: 5, h: -2 }, "I moved over and he won and the team thanked me."],
        ["Refuse and race for yourself", { m: 5000, rep: 3, h: 1 }, "I kept the place and the team did not mention it for a week.", 0.6, { m: 3000, rep: -4, h: -1 }, "I kept the place and the team repaid me with a slow pit stop next race."],
        ["Ask for the call to be made in public", { m: 3000, rep: 4, h: 1 }, "I made them say it out loud and the press made it a story."],
      ] },
      { t: "Wet Tire Gamble", i: "1f327-fe0f", d: "The rain is stopping, the track is drying, and everyone around me is on wets. My engineer says the slicks will work with one more lap of heat.", c: [
        ["Gamble on slicks", { m: 6000, rep: 7, h: 1 }, "The slicks came in and I passed four cars.", 0.4, { m: 1000, rep: -5, h: -2 }, "The slicks were ice and I spun into the gravel."],
        ["Stay on wets and be safe", { m: 3000, rep: 3, h: 2 }, "I stayed on wets and finished eighth."],
        ["Take a mixed set and split the risk", { m: 4000, rep: 5, h: 1 }, "The mixed set worked and I held my position.", 0.65, { m: 2500, rep: 2 }, "The mixed set was the worst of both and I lost places."],
      ] },
      { t: "The Crash Blame", i: "1f4a5", d: "We touched on lap one. His car is out, mine has a damaged floor, and the stewards want me in the room right after the race.", c: [
        ["Apologize and take the penalty", { m: -1000, rep: 4, h: -1 }, "I took the penalty and the stewards appreciated the honesty."],
        ["Blame him and bring the replay", { m: 0, rep: 2, h: -2 }, "The replay backed me and no penalty came.", 0.5, { m: 0, rep: -5, h: -2 }, "They watched it three times and penalized me anyway."],
        ["Say nothing and let the team lawyer handle it", { m: -2000, rep: 3, h: 2 }, "The lawyer talked them down to a warning."],
      ] },
      { t: "Sponsor Appearance", i: "1f37e", d: "The sponsor wants me at a dinner in the city on Thursday. Qualifying is Friday at eight and the flight gets me in at two.", c: [
        ["Go and be the face of the brand", { m: 5000, rep: 3, h: -3, he: -2 }, "I went to the dinner and the sponsor doubled the bonus.", 0.6, { m: 3000, rep: 1, h: -2, he: -1 }, "I went and arrived flat for qualifying and started ninth."],
        ["Send a message and stay at the track", { m: -1000, rep: 2, h: 2 }, "I sent a message, stayed sharp, and put it on the front row."],
        ["Skip it and deal with the fallout", { m: -3000, rep: 4, h: 1 }, "I skipped the dinner and the team had to smooth it over."],
      ] },
      { t: "The Simulator Weekend", i: "1f4bb", d: "The engineers want me in the simulator for twelve hours before a back-to-back race. My body is still recovering from the last one.", c: [
        ["Do the full program", { m: 2000, rep: 7, h: -3, he: -4 }, "I did the twelve hours and the setup was perfect.", 0.7, { m: 2000, rep: 4, h: -2, he: -3 }, "I did the hours and my neck was gone by Sunday."],
        ["Do six hours and rest", { m: 1000, rep: 4, h: 2, he: 2 }, "I did half and felt fresh and the setup was close."],
        ["Skip it and rely on the race engineers", { m: 0, rep: 1, h: 3 }, "I skipped it and the car was a mystery for two laps."],
      ] },
      { t: "Aero for the Teammate", i: "1f527", min: 2, d: "The new floor arrives and there is one. The team gives it to my teammate because he is ahead in the championship.", c: [
        ["Accept it and develop the car without it", { m: 2000, rep: 4, h: 1 }, "I made the old floor work and beat him in the race."],
        ["Complain to the owner", { m: -1000, rep: 2, h: -2 }, "The owner promised me the next one.", 0.5, { m: -1000, rep: -3, h: -2 }, "The owner told me to drive faster with what I had."],
        ["Buy a private test and find the grip yourself", { m: -4000, rep: 6, h: -1 }, "I tested on my own dime and found a second.", 0.6, { m: -2000, rep: 3, h: -1 }, "The private test was rained off and the money was gone."],
      ] },
      { t: "Safety Car Restart", i: "1f3c1", d: "The safety car is coming in and I am second. My teammate ahead is slow on the restart and my engineer is silent.", c: [
        ["Attack on the restart", { m: 5000, rep: 6, h: 1 }, "I passed him into turn one and the team let it stand.", 0.5, { m: 2000, rep: -3, h: -1 }, "I went for it, locked up, and lost two places."],
        ["Hold position and protect the result", { m: 3000, rep: 3, h: 2 }, "I held second and the team called it a good job."],
        ["Radio the engineer for permission", { m: 2000, rep: 4 }, "The engineer said go and I went."],
      ] },
      { t: "The Media Scrum", i: "1f4e3", d: "After a bad race the press wants blood. The team principal is next to me and the questions are all about his strategy.", c: [
        ["Back the team principal publicly", { m: 2000, rep: 6, h: -1 }, "I backed him and he remembered it."],
        ["Throw him under the bus", { m: 0, rep: -6, fame: 3, h: 2 }, "I said what I thought and the story ran for days."],
        ["Give them nothing but clichés", { m: 1000, rep: 2, h: 2 }, "I gave them twelve versions of we will look at the data."],
      ] },
      { t: "The Rookie Teammate", i: "1f466", d: "The team signs a rookie who is fast and fearless. The garage is now split and the engineers keep asking me to mentor him.", c: [
        ["Mentor him and build the team", { m: 3000, rep: 6, h: 3 }, "I coached him and the team got stronger."],
        ["Keep your data to yourself", { m: 4000, rep: 2, h: -1 }, "I kept my setups private and the rookie struggled.", 0.6, { m: 4000, rep: 1, h: -1 }, "I kept them private and the engineers stopped sharing with me."],
        ["Race him hard and raise the bar", { m: 5000, rep: 5, h: 1 }, "I raced him every lap and we both got quicker."],
      ] },
      { t: "Engine Penalty", i: "26a1", min: 1, d: "The team has to change my engine and take a grid penalty. The engineer wants to do it this race, perfectly safe and out of the points.", c: [
        ["Take the grid penalty now", { m: 1000, rep: 4, h: 2 }, "We took the penalty and the fresh engine was strong next race."],
        ["Run the old engine one more race", { m: 3000, rep: 2, h: -1 }, "The old engine held and I scored points.", 0.45, { m: 500, rep: -5, h: -3 }, "The old engine let go on lap three and the penalty came anyway."],
        ["Wait for a track where overtaking is easy", { m: 2000, rep: 5, h: 1 }, "We waited for the right track and the recovery drive made the highlight reel."],
      ] },
      { t: "Pit Crew Error", i: "1f527", d: "A wheel gun failed and I lost the lead in the pits. The crew member is a kid who has been flawless all year and he is crying behind the garage.", c: [
        ["Comfort him and take the blame in the press", { m: 1000, rep: 7, h: 3 }, "I told the press it was my fault and the kid stopped crying."],
        ["Demand he is replaced", { m: 2000, rep: -4, h: -1 }, "I demanded a replacement and the crew stopped talking to me."],
        ["Take it to the team principal privately", { m: 1500, rep: 3, h: 1 }, "I talked to the principal and we got a second gun."],
      ] },
      { t: "Passing Your Teammate", i: "1f3c1", min: 2, d: "My teammate is ahead and slow on old tires. The team says hold. There are eight laps left and I have a fresh set.", c: [
        ["Hold and finish behind him", { m: 2000, rep: 3, h: 2 }, "I held and the team kept its word about future strategy."],
        ["Pass and apologize later", { m: 5000, rep: 5, h: 1 }, "I passed him and the team let me keep the result.", 0.55, { m: 3000, rep: -4, h: -1 }, "I passed him and the team made me give the place back."],
        ["Ask the engineer to make the call", { m: 3000, rep: 4 }, "The engineer made the call and I followed it."],
      ] },
      { t: "Podium Celebration", i: "1f3c6", d: "First podium. The champagne is ready, my family is in the grandstand, and the team wants me in a sponsor photo instead.", c: [
        ["Do the photo and see your family after", { m: 4000, rep: 4, h: -2 }, "I did the photo and the sponsor paid and my family waited an hour."],
        ["Go to your family first", { m: 0, rep: 2, h: 7 }, "I went to the grandstand and my mother cried and I did not care about the photo."],
        ["Bring the family into the photo", { m: 2000, rep: 5, h: 5 }, "The sponsor loved it and my family is in the picture on my wall."],
      ] },
      { t: "The Injury", i: "1f915", d: "My wrist is swelling after a heavy kerb strike. The medical team wants to scan it; the team wants me to drive and see how it feels.", c: [
        ["Get the scan and risk missing the race", { m: -1000, rep: 6, h: 2, he: 5 }, "The scan found a crack and I sat out one race and came back whole."],
        ["Drive and deal with it", { m: 4000, rep: 4, h: -2, he: -6 }, "I drove through it, finished sixth, and could not grip a fork at dinner.", 0.5, { m: 2000, rep: 1, h: -1, he: -3 }, "I drove and it got worse and the pain cost me two races."],
        ["Take painkillers and hide it from the team", { m: 3000, rep: 2, h: -3, he: -8 }, "I hid it and my lap times fell off a cliff by lap ten."],
      ] },
      { t: "Helmet Design", i: "1f3a8", d: "A helmet painter offers to design my helmet for free in exchange for the rights to sell replicas. The team wants its sponsors on the design.", c: [
        ["Take the free design and the replica deal", { m: 3000, rep: 4, fame: 2, h: 2 }, "The helmet became a fan favorite and the replicas sold.", 0.65, { m: 2000, rep: 2, fame: 1, h: 1 }, "The replicas never sold and the helmet looked like everyone else's."],
        ["Pay for your own design and keep the rights", { m: -2000, rep: 3, h: 2 }, "I paid and kept the rights and the next design was all mine."],
        ["Let the team design it with the sponsors", { m: 1000, rep: 2 }, "The team put four logos on it and it paid the bills."],
      ] },
      { t: "The Test Driver Offer", i: "1f4bb", min: 3, d: "A top team offers me a test driver contract. No races, but the fastest car in the paddock and a foot in the door.", c: [
        ["Take the test role", { m: 10000, rep: 6, h: -1 }, "I took the test role and learned from the best data in the business."],
        ["Stay and keep racing", { m: 6000, rep: 4, h: 3 }, "I stayed and kept racing and kept my edge."],
        ["Negotiate a test role with two race starts", { m: 8000, rep: 8, h: 1 }, "I talked them into two starts and scored a point.", 0.5, { m: 4000, rep: 2 }, "They refused the starts and I signed as a test driver anyway."],
      ] },
      { t: "Salary or Bonus", i: "1f4b0", min: 1, d: "The team offers a lower base salary with a big points bonus. My manager says take the base; my gut says bet on yourself.", c: [
        ["Take the bonus-heavy deal", { m: 12000, rep: 5, h: 2 }, "I bet on myself and the points bonus paid out."],
        ["Take the safe base", { m: 8000, rep: 2, h: 3 }, "I took the base and stopped worrying about the rent."],
        ["Take the base and a small bonus", { m: 10000, rep: 4, h: 2 }, "I split it and both sides left the room happy."],
      ] },
      { t: "Sponsor Conflict", i: "1f4b8", min: 3, d: "My personal sponsor sells energy drinks; the team's title sponsor sells coffee. Both want their logo on my suit and neither will share a chest.", c: [
        ["Keep the personal sponsor and lose team money", { m: -5000, rep: 4, h: 2 }, "I kept my sponsor and the team grumbled and I kept my loyalty."],
        ["Drop the personal sponsor for the team", { m: 6000, rep: 5, h: -2 }, "I dropped the drink deal and the team paid me back."],
        ["Wear both and let the lawyers fight", { m: 2000, rep: 1, h: -1 }, "Both logos went on and the lawyers billed the team.", 0.5, { m: 0, rep: -4, h: -2 }, "The title sponsor threatened to pull out and I lost both."],
      ] },
      { t: "The Final Race", i: "1f3c1", min: 4, d: "Last race of the season and my contract is unsigned. A good result guarantees the seat; a failure and I am begging for a drive.", c: [
        ["Drive flat out for the result", { m: 10000, rep: 8, h: -2 }, "I drove the race of my life and the contract came the next morning.", 0.55, { m: 5000, rep: 3, h: -2 }, "I pushed, clipped the wall, and finished outside the points."],
        ["Drive safe and bring the car home", { m: 6000, rep: 4, h: 2 }, "I brought it home seventh and the team offered another year."],
        ["Let your manager work the paddock", { m: 8000, rep: 6, h: 3 }, "My manager found two teams and I focused and finished fifth.", 0.65, { m: 5000, rep: 3, h: 2 }, "My manager found nothing and I finished ninth."],
      ] },
    ],
    judge: [
      { t: "The Guideline", i: "2696-fe0f", d: "The guidelines say nine years. The defendant is nineteen, the victim's family wants mercy, and the prosecutor wants the book thrown.", c: [
        ["Follow the guidelines to the letter", { rep: 4, h: -2 }, "I sentenced him to nine years and the courtroom was silent."],
        ["Depart downward and explain it", { rep: 6, h: 3, s: 2 }, "I departed downward and wrote a careful opinion.", 0.6, { rep: -3, h: -2 }, "I departed and the appeals court sent it back."],
        ["Delay sentencing for a full report", { rep: 5, h: 1 }, "I ordered a report and gave everyone a month to breathe."],
      ] },
      { t: "The Recusal", i: "1f6ab", min: 1, d: "The defendant's lawyer used to clerk for me. He says he is fine with it; the prosecutor is already drafting a motion to remove me.", c: [
        ["Recuse yourself immediately", { rep: 6, h: 2 }, "I recused myself and handed the case to a colleague."],
        ["Stay and let the motion be argued", { rep: 3, h: -1 }, "The motion failed and I kept the case.", 0.5, { rep: -5, h: -2 }, "The motion succeeded and the appeal was tainted."],
        ["Ask the clerk to withdraw from the case", { rep: 5, h: 2 }, "He withdrew and the conflict disappeared."],
      ] },
      { t: "The Ruling Everyone Hates", i: "1f4f0", min: 1, d: "My ruling on a school case is on every front page. The calls to my chambers are threatening and the governor wants a statement.", c: [
        ["Stand by the ruling and say nothing", { rep: 5, h: -3 }, "I said nothing and the ruling stood."],
        ["Give a rare interview explaining the law", { rep: 8, fame: 3, h: 2 }, "I explained the law and half the callers calmed down.", 0.5, { rep: -4, fame: 1, h: -2 }, "The interview gave them a face to hate."],
        ["Ask the chief judge for protection", { rep: 3, h: 5, he: 2 }, "I got protection and slept with the lights off."],
      ] },
      { t: "Prosecutor Misconduct", i: "1f575-fe0f", min: 2, d: "The prosecutor hid a witness statement that would have freed the defendant. The trial is over and the verdict is in.", c: [
        ["Declare a mistrial and report him", { rep: 8, h: 2 }, "I declared a mistrial and the prosecutor faced a hearing."],
        ["Seal it and let the verdict stand", { rep: -6, h: -2 }, "I sealed the file and the wrong man went to prison."],
        ["Order a new hearing quietly", { m: -500, rep: 5, h: 1 }, "I ordered a hearing without the press and fixed it.", 0.6, { m: -500, rep: 2, h: 1 }, "The hearing leaked and the case became a circus."],
      ] },
      { t: "The Envelope", i: "1f4e6", min: 1, d: "A defense attorney leaves an envelope on my desk. Inside is a cashier's check and a note about my daughter's tuition.", c: [
        ["Report it to the state bar and the police", { rep: 10, h: -2 }, "I reported the bribe and the attorney was disbarred."],
        ["Return it privately with a warning", { rep: 4, h: 1 }, "I handed it back and told him never again."],
        ["Keep it and rule his way", { m: 15000, rep: -15, h: -8 }, "I kept the money and the case vanished and so did my peace."],
      ] },
      { t: "The Docket", i: "1f4c9", d: "Two hundred cases on the morning docket, and the courthouse has one working elevator. Everyone in the hallway has been waiting since six.", c: [
        ["Move fast and rule from the bench", { rep: 3, h: 1 }, "I cleared the docket by noon and some justice was thin."],
        ["Take the time each case deserves", { rep: 7, h: -2 }, "I stayed until nine and heard every case properly."],
        ["Continue half the docket to next month", { rep: -2, h: 2 }, "I continued half and the hallway cleared and the lawyers fumed."],
      ] },
      { t: "The Threat", i: "26a0-fe0f", min: 2, d: "A letter arrives at my home address, written by the brother of a man I sentenced. It describes my front door in detail.", c: [
        ["Report it and move your family", { m: -3000, rep: 4, h: -4, he: 2 }, "We moved for a month and the police watched the house."],
        ["Ignore it and keep your routine", { rep: 2, h: -5, he: -2 }, "I kept my routine and jumped at every car door."],
        ["Confront the brother in open court", { rep: 6, h: 1 }, "I addressed him in court and he blinked first.", 0.5, { rep: -3, h: -3 }, "He laughed and the gallery saw me lose my temper."],
      ] },
      { t: "The Reversal", i: "1f4c9", min: 3, d: "The appellate court reversed my ruling in a published opinion that calls my reasoning sloppy. The same issue is on my docket next week.", c: [
        ["Read the opinion and rule differently", { rep: 7, h: 2 }, "I ate the criticism and got the law right the second time."],
        ["Keep your reading and write a careful order", { rep: 4, h: -1 }, "I tried to out-think the appellate court and it was risky.", 0.4, { rep: -6, h: -3 }, "They reversed me again and the opinion was shorter and angrier."],
        ["Ask a senior judge for advice", { rep: 5, h: 4 }, "A senior judge walked me through it over coffee."],
      ] },
      { t: "The Juvenile", i: "1f9d2", min: 1, d: "A fifteen-year-old is in front of me for a break-in. His mother is working two jobs; his school says he is bright and absent.", c: [
        ["Send him to juvenile detention", { rep: 2, h: -3 }, "I sent him away and his mother watched the door close."],
        ["Order a mentoring program and probation", { m: -500, rep: 7, h: 3 }, "I put him in a program and he finished school.", 0.6, { m: -500, rep: 3, h: 1 }, "He missed the program twice and ended up back in my court."],
        ["Dismiss the charge and require restitution", { rep: 4, h: 2 }, "I dismissed it and he cleaned the shop window every Saturday."],
      ] },
      { t: "The Plea Approval", i: "1f4dd", d: "The prosecutor and the defense agreed to a plea that gives the defendant probation. The victim's family is in the gallery and they were not asked.", c: [
        ["Approve the plea as negotiated", { rep: 3, h: 1 }, "I approved it and the family left without a word."],
        ["Reject it and set a trial date", { rep: 5, h: -1 }, "I rejected it and set a trial and the family thanked me.", 0.5, { rep: -4, h: -2 }, "I rejected it and the trial collapsed for lack of evidence."],
        ["Delay for a victim impact statement", { rep: 6, h: 2 }, "I ordered a statement and the family got to speak."],
      ] },
      { t: "Cameras in Court", i: "1f4f7", min: 2, d: "A high-profile trial is next month and the broadcaster wants cameras in the courtroom. My predecessor never allowed them.", c: [
        ["Allow the cameras", { m: 1000, rep: 5, fame: 3, h: -2 }, "I allowed the cameras and the trial became civics for a million people.", 0.6, { m: 1000, rep: 2, fame: 2, h: -2 }, "The cameras caught every mistake and the clips followed me home."],
        ["Ban the cameras and protect the witnesses", { rep: 4, h: 3 }, "I banned them and the witnesses testified without trembling."],
        ["Allow audio only", { m: 500, rep: 6, h: 2 }, "I allowed audio and the trial stayed serious."],
      ] },
      { t: "The Jury Note", i: "1f4dd", min: 2, d: "The jury sends a note saying one member sleeps through testimony and another refuses to deliberate. The trial is three days in.", c: [
        ["Replace the sleeping juror", { rep: 5, h: 1 }, "I replaced him and the jury started fresh."],
        ["Send them back with a firm instruction", { rep: 4 }, "They went back and reached a verdict.", 0.55, { rep: -3, h: -2 }, "They came back hung and the whole case had to be retried."],
        ["Declare a mistrial", { m: -1000, rep: 3, h: 2 }, "I ended it and saved everyone a week."],
      ] },
      { t: "The Court Reporter", i: "1f4dd", d: "My court reporter transcribes what she thinks was said, not what was said. The appellate record now has three errors in one day.", c: [
        ["Call it out privately and require corrections", { rep: 5, h: 1 }, "She fixed the record and apologized."],
        ["Report her to the chief judge", { rep: 3, h: -2 }, "She was reassigned and the courtroom slowed for months."],
        ["Keep the record and fix it in your own notes", { rep: -5, h: -2 }, "The appellate court found the gaps and blamed the bench."],
      ] },
      { t: "The Press Call", i: "1f4e3", d: "A reporter has a leaked draft of my upcoming ruling. She wants a comment before she prints it and the ruling is not final.", c: [
        ["Confirm nothing and say it is a draft", { rep: 5, h: 1 }, "I said it was a draft and the story lost its teeth."],
        ["Give her background and ask her to wait", { rep: 2, h: 2 }, "She waited and the ruling landed with the full opinion.", 0.5, { rep: -4, h: -2 }, "She printed the draft and the parties read it before the court did."],
        ["Refuse to talk and report the leak", { rep: 4, h: -1 }, "The leak was traced to a clerk and the story died."],
      ] },
      { t: "The Family Friend", i: "1f46a", min: 1, d: "The defendant is my son's best friend from high school. He is charged with driving under the influence and my son is in the gallery.", c: [
        ["Recuse and hand it to another judge", { rep: 8, h: 3 }, "I recused and my son understood."],
        ["Stay and apply the law without favors", { rep: 4, h: -3 }, "I sentenced him like anyone else and my son did not speak to me for a month."],
        ["Stay and be lenient", { rep: -8, h: 1 }, "I gave him probation and the courtroom knew why."],
      ] },
      { t: "The Election", i: "1f5f3-fe0f", min: 3, d: "A judicial election is coming and a tough-on-crime challenger is running ads about my rulings. My campaign needs money.", c: [
        ["Campaign hard and defend the record", { m: -4000, rep: 7, h: -3 }, "I campaigned and held the seat by eight points."],
        ["Refuse to campaign and trust the bench", { rep: 2, h: 3 }, "I refused and the voters decided with no help from me.", 0.5, { rep: -6, h: -3 }, "I lost the seat to a slogan."],
        ["Take the donors' money and keep quiet", { m: 8000, rep: 3, h: -2 }, "The money came and so did the favors I never gave."],
      ] },
      { t: "The Expert Who Lied", i: "1f4dd", min: 2, d: "A forensic expert testified in my court that contradicts the lab's own report. The verdict is in and I saw it this morning.", c: [
        ["Call a hearing and reopen the case", { rep: 8, h: 2 }, "I reopened it and the conviction was vacated."],
        ["Refer it to the prosecutor and wait", { rep: 4 }, "The prosecutor opened an inquiry.", 0.55, { rep: -3, h: -1 }, "The prosecutor buried it and the man stayed inside."],
        ["Stay silent and issue no opinion", { rep: -7, h: -3 }, "I stayed silent and the case file stayed wrong."],
      ] },
      { t: "The Media Trial", i: "1f4fa", min: 3, d: "A television pundit is retrying my last case every night and calling for my removal. The chief judge asks if I want the next high-profile case.", c: [
        ["Take the case and ignore the noise", { rep: 7, h: -3 }, "I took it and the pundit had to report a clean trial."],
        ["Give the case to another judge", { rep: 3, h: 4 }, "I passed it and watched from a quiet courtroom."],
        ["Answer the pundit in a speech", { rep: 5, fame: 2, h: 1 }, "I made a speech and the pundit changed the subject.", 0.5, { rep: -3, fame: 1, h: -1 }, "The speech gave him three more weeks of material."],
      ] },
      { t: "The Contempt", i: "1f621", min: 1, d: "A lawyer in my court ignores three warnings and calls my ruling a joke in front of the jury. The gallery is watching.", c: [
        ["Hold him in contempt", { rep: 4, h: -1 }, "I held him in contempt and the room went still."],
        ["Call a recess and dress him down privately", { rep: 6, h: 2 }, "We talked in chambers and he apologized on the record."],
        ["Let it go and finish the trial", { rep: -3, h: 2 }, "I let it go and the jury wondered who was in charge."],
      ] },
      { t: "The Quiet Retirement", i: "1f3db-fe0f", min: 4, d: "Three decades on the bench and the governor offers me senior status with fewer cases. The caseload would go to a younger judge I trained.", c: [
        ["Take senior status and slow down", { m: 6000, rep: 6, h: 7, he: 3 }, "I took senior status and finally slept through a Sunday."],
        ["Stay on and take the hard cases", { rep: 9, h: -3, he: -3 }, "I stayed full time and the docket felt lighter for the young judges."],
        ["Retire fully and write a book", { m: 3000, rep: 4, h: 6, s: 2 }, "I retired and started writing the book I had carried for years."],
      ] },
    ],
    art: [
      { t: "The Gallery Cut", i: "1f5bc-fe0f", d: "A gallery offers to show my new series and take half of every sale. The owner promises collectors and a solo show next year.", c: [
        ["Sign the fifty percent deal", { m: 6000, rep: 7, h: 1 }, "I signed and the show sold out."],
        ["Negotiate a smaller cut or walk", { m: 3000, rep: 4, h: 1 }, "I talked her to forty and she liked the push.", 0.5, { m: 1000, rep: -3, h: -2 }, "She withdrew the offer and gave the show to someone else."],
        ["Sell directly out of the studio", { m: 8000, rep: 2, h: 2 }, "I opened the studio for a weekend and sold six pieces."],
      ] },
      { t: "The Dictator's Commission", i: "1f3a8", d: "A family with a terrible reputation offers me a huge commission for a portrait of their patriarch. The money would buy me two years in the studio.", c: [
        ["Take it and paint the portrait", { m: 20000, rep: -6, h: -2 }, "I took the commission and hung it in a palace I would never visit again."],
        ["Refuse and explain why", { m: -1000, rep: 8, h: 3 }, "I refused and the letter got passed around the art world."],
        ["Take it and give the money to a refugee fund", { m: 4000, rep: 6, h: 2 }, "I took it, painted it, and moved the rest to a fund.", 0.6, { m: 2000, rep: 2, h: 1 }, "The family heard where the money went and sued me."],
      ] },
      { t: "Forgery Accusation", i: "1f512", d: "A collector says my early work is a forgery of a famous painter's style. The gallery has pulled two pieces and my name is in a legal letter.", c: [
        ["Prove the work came from your hand", { m: -3000, rep: 7, h: -2 }, "I produced the sketches and the case collapsed."],
        ["Settle quietly and remove the pieces", { m: -5000, rep: -4, h: 1 }, "I settled and the story died with the check."],
        ["Attack the collector publicly", { rep: 4, fame: 3, h: -1 }, "I called him a fool in print and the debate helped sales.", 0.5, { rep: -5, fame: 1, h: -2 }, "He had better lawyers and I looked petty."],
      ] },
      { t: "The Flip", i: "1f4c8", min: 15, d: "A collector bought two of my pieces last year for eight thousand and just sold them at auction for ninety thousand. I saw none of it.", c: [
        ["Accept it as the market finding you", { m: 1000, rep: 6, h: 2 }, "I took it as a compliment and raised my prices."],
        ["Raise your prices immediately", { m: 8000, rep: 4, h: 1 }, "I doubled my prices and the buyers still came.", 0.6, { m: 4000, rep: 2 }, "I doubled them and the orders dried up for a season."],
        ["Call out the collector in the press", { rep: 3, fame: 3, h: 2 }, "I named him and the art world argued about flipping for a month."],
      ] },
      { t: "The Block", i: "1f9e0", d: "Six weeks in the studio and every canvas is a failure. The show is in four months and the gallery has already printed the invitations.", c: [
        ["Push through and paint every day", { rep: 5, h: -4, s: 2 }, "I painted through it and one canvas saved the show.", 0.5, { rep: -3, h: -3 }, "I painted and the show was weak and I knew it."],
        ["Stop, walk, and feed the eye", { m: -1000, rep: 4, h: 6 }, "I walked for two weeks and the idea finally arrived."],
        ["Change the medium entirely", { m: 2000, rep: 7, h: 3 }, "I switched from paint to clay and the show was the best thing I had done.", 0.55, { m: 1000, rep: 3, h: 2 }, "I switched and the gallery hated it and the show felt wrong."],
      ] },
      { t: "The Residency", i: "1f6e9-fe0f", min: 15, d: "A residency abroad offers me six months, a studio, and no money. My partner cannot leave their job and my rent still comes due.", c: [
        ["Take the residency and go", { m: -6000, rep: 8, h: -2 }, "I went and came home with a body of work and a new eye."],
        ["Stay and work in the city", { m: 2000, rep: 3, h: 3 }, "I stayed and kept my life whole."],
        ["Negotiate a shorter stay", { m: -2000, rep: 6, h: 3 }, "I went for ten weeks and it was enough.", 0.65, { m: -2000, rep: 4, h: 2 }, "The shortened stay was too short to finish anything."],
      ] },
      { t: "The Retrospective", i: "1f3db-fe0f", min: 55, d: "A museum wants a twenty-year retrospective. They want to borrow the early pieces from collectors who may say no, and the catalogue costs money.", c: [
        ["Say yes and chase the collectors", { m: -5000, rep: 9, fame: 4, h: 2 }, "I chased every lender and the retrospective was a triumph.", 0.6, { m: -5000, rep: 4, fame: 2, h: 1 }, "Half the lenders refused and the show had holes in it."],
        ["Say yes but only show recent work", { m: -2000, rep: 6, fame: 2, h: 3 }, "I kept it recent and the museum agreed."],
        ["Decline and keep working", { rep: -2, h: 4 }, "I declined and the museum found someone else."],
      ] },
      { t: "The Print Deal", i: "1f4dc", d: "A publisher offers to make signed limited prints of my paintings and split the money. The edition would be two hundred copies.", c: [
        ["Sign the print deal", { m: 9000, rep: 3, fame: 3, h: 1 }, "I signed and the prints paid my rent for a year."],
        ["Make a smaller edition with more control", { m: 5000, rep: 6, fame: 1, h: 2 }, "I made fifty prints and kept the quality."],
        ["Refuse and keep the originals rare", { rep: 5, h: 2 }, "I refused and the originals got more valuable."],
      ] },
      { t: "The Critic's Review", i: "1f4f0", d: "A critic I respect calls my new show decorative and empty. The show is selling and the review runs in tomorrow's paper.", c: [
        ["Take the note and change your work", { m: -1000, rep: 6, h: 2, s: 2 }, "I took the note seriously and the next show was harder."],
        ["Ignore it and keep selling", { m: 6000, rep: 2, h: 3 }, "I ignored it and the buyers kept buying."],
        ["Write a public response", { rep: 4, fame: 3, h: 1 }, "I answered him in a letter and we ended up friends.", 0.5, { rep: -4, fame: 1, h: -2 }, "I answered and he made me the joke of his next column."],
      ] },
      { t: "The Rent", i: "1f3e0", d: "The landlord raises the studio rent by forty percent. The building has one elevator and the roof leaks, but the light is perfect.", c: [
        ["Pay it and stay", { m: -4000, rep: 4, h: -2 }, "I paid and kept the light."],
        ["Move to a cheaper space across town", { m: 2000, rep: 2, h: -3 }, "I moved and saved money and lost the light."],
        ["Share the studio with another artist", { m: 3000, rep: 5, h: 4 }, "I split it with a sculptor and the rent stopped hurting."],
      ] },
      { t: "The Stolen Sketch", i: "1f512", d: "A sketchbook of mine from ten years ago shows up in a dealer's window. I never sold it and the dealer says he bought it in good faith.", c: [
        ["Demand it back and call the police", { m: -1000, rep: 5, h: -2 }, "The police got it back and the dealer lost face."],
        ["Buy it back quietly", { m: -2500, rep: 2, h: 3 }, "I paid and took it home and told nobody."],
        ["Let it go and use the page in your next show", { m: 1000, rep: 6, h: 2 }, "I used the sketch in a series and it became the centerpiece."],
      ] },
      { t: "The Assistant's Work", i: "1f464", min: 35, d: "My assistant has been painting in my style and a collector wants to buy one, thinking it is mine. The assistant needs the money.", c: [
        ["Sell it as yours and split the money", { m: 5000, rep: -8, h: -2 }, "We split it and I hated the signing line."],
        ["Reveal the assistant's hand and credit them", { m: 1000, rep: 8, h: 4 }, "I credited her and the collector bought two."],
        ["Refuse to sell it at all", { rep: 3, h: 2 }, "I told the collector no and protected us both."],
      ] },
      { t: "The Auction Reserve", i: "1f4b0", min: 35, d: "Two of my works are in a charity auction. The auctioneer wants a low reserve to guarantee sales; I want my market protected.", c: [
        ["Let the pieces go low for the cause", { m: 2, rep: 5, h: 3 }, "They went cheap and the charity made its goal."],
        ["Insist on the reserve and pull them if needed", { m: 3000, rep: 6, h: -1 }, "The reserve held and the hammer price was respectable."],
        ["Donate one piece and withdraw the other", { m: 1000, rep: 4, h: 2 }, "I gave one and kept the market for the other."],
      ] },
      { t: "The Deadbeat Commission", i: "1f4b8", d: "A hotel commissioned twelve murals, paid half, and now refuses the rest because the owner's wife does not like the color.", c: [
        ["Sue and hold the murals hostage", { m: 8000, rep: 3, h: -3 }, "I sued and got paid and they had bare walls for a year."],
        ["Repaint the color and take the check", { m: 12000, rep: 2, h: -2 }, "I repainted beige and got paid."],
        ["Walk away and leave the murals as they are", { rep: 5, h: 2 }, "I walked and the murals stayed and their guests started asking for my name."],
      ] },
      { t: "The Public Square", i: "1f3db-fe0f", min: 15, d: "The city wants a sculpture in the main square. The committee has strong opinions and the budget is small and public.", c: [
        ["Take the commission and fight the committee", { m: 4000, rep: 7, fame: 3, h: -2 }, "I built it my way and the square got a landmark.", 0.55, { m: 2000, rep: 3, fame: 2, h: -1 }, "The committee shrank it to a bench with a plaque."],
        ["Give them a safe design", { m: 6000, rep: 2, h: 2 }, "I gave them a safe design and it was fine."],
        ["Decline and keep the studio time", { rep: 2, h: 3 }, "I declined and the square has a clock instead."],
      ] },
      { t: "The Teaching Offer", i: "1f3eb", d: "The art school offers me a teaching post. The money is steady, the students are hungry, and studio time would shrink.", c: [
        ["Take the post and teach", { m: 4000, rep: 5, h: 2, s: 2 }, "I taught two days a week and the students kept me honest."],
        ["Teach one workshop a season", { m: 2000, rep: 3, h: 3 }, "I taught a workshop and kept the studio."],
        ["Refuse and stay in the studio", { m: -1000, rep: 4, h: 2 }, "I refused and painted through the winter."],
      ] },
      { t: "The Copycat", i: "1f3ad", min: 15, d: "A younger painter is making work that looks exactly like mine and selling it for less. A gallery is showing both of us next month.", c: [
        ["Confront him at the opening", { rep: 3, fame: 2, h: -1 }, "I confronted him and the crowd watched and he left early."],
        ["Ignore it and evolve past him", { m: 1000, rep: 7, h: 3 }, "I changed my work and he was left copying the old version."],
        ["Offer to show him your process", { rep: 6, h: 4 }, "He came to the studio and the imitation stopped."],
      ] },
      { t: "The Studio Fire", i: "1f525", d: "A fire in the building next door floods my studio with smoke and water. Six months of work is damaged and the insurance is thin.", c: [
        ["Restore what you can and sue the owner", { m: -3000, rep: 5, h: -3 }, "I saved four pieces and won a small settlement."],
        ["Use the damaged work as the next show", { m: 5000, rep: 8, fame: 3, h: 2 }, "I showed the burned pieces and the critics loved the wreckage.", 0.6, { m: 3000, rep: 5, fame: 2, h: 1 }, "The burned show felt like a gimmick and the gallery passed."],
        ["Take the insurance and start over", { m: 2000, rep: 2, h: -2 }, "I took the check and bought new canvas."],
      ] },
      { t: "The Fair Booth", i: "1f3ab", min: 35, d: "An art fair offers me a booth for eight thousand dollars. Half the buyers there are serious and the other half never open their wallets.", c: [
        ["Take the booth and show big", { m: 10000, rep: 6, fame: 2, h: -1 }, "I took the booth and sold enough to cover it twice.", 0.5, { m: -8000, rep: -4, h: -3 }, "I took the booth, sold one print, and ate the fee."],
        ["Share a booth with a friend", { m: 4000, rep: 4, h: 2 }, "We shared the cost and split the buyers and both did well."],
        ["Skip it and send work with a dealer", { m: 3000, rep: 3, h: 2 }, "I sent three pieces with a dealer and stayed in the studio."],
      ] },
      { t: "The Museum Gift", i: "1f3db-fe0f", min: 75, d: "A museum wants to acquire three major pieces for its permanent collection. They can pay a fraction of the market value but your name would hang for decades.", c: [
        ["Donate the three and take the wall", { m: -10000, rep: 10, fame: 5, h: 4 }, "I donated them and my name is on the wall for good."],
        ["Sell one and donate two", { m: 8000, rep: 7, fame: 3, h: 2 }, "I sold one and gave two and the museum was happy."],
        ["Ask for full price or keep the work", { m: 14000, rep: 2, h: 1 }, "I held for the price and the museum bought a smaller piece.", 0.5, { m: 4000, rep: -3, h: -2 }, "The museum walked and the pieces sat in the racks."],
      ] },
    ],
    politics: [
      { t: "The Donor's Ask", i: "1f4b0", d: "A donor who funded my campaign hands me a list: a zoning favor, a board seat, and a highway exit near his land.", c: [
        ["Grant the requests and keep the money coming", { m: 20000, rep: -8, h: -2 }, "I granted them and the money kept coming and the paper kept digging."],
        ["Refuse and return the donation", { m: -8000, rep: 8, h: 3 }, "I returned the money and the donor funded my opponent."],
        ["Grant one harmless request and pocket the rest", { m: 12000, rep: -3, h: 1 }, "I gave him the board seat and nothing else.", 0.5, { m: 6000, rep: -6, h: -2 }, "He talked to a reporter about the request list."],
      ] },
      { t: "Staff Scandal", i: "1f4f0", d: "My chief of staff used the office credit card for a family vacation. He is my oldest friend and the auditor is asking questions.", c: [
        ["Fire him publicly and repay the money", { m: -6000, rep: 7, h: -2 }, "I fired him and the story ended that day."],
        ["Cover it and keep him", { m: -12000, rep: -9, h: -3 }, "I covered it and the auditor found the pattern anyway."],
        ["Suspend him and let the ethics board decide", { m: -4000, rep: 4, h: 1 }, "The board handled it and my office looked clean.", 0.6, { m: -4000, rep: 1 }, "The board dragged it out for months and the press kept it alive."],
      ] },
      { t: "The Party Line", i: "1f5f3-fe0f", d: "The party wants me to vote for a bill that hurts my district. The whip says the seat is mine if I stay loyal and gone if I do not.", c: [
        ["Vote with the party", { m: 8000, rep: -5, h: -2 }, "I voted with the party and my district noticed."],
        ["Vote for your district", { m: -3000, rep: 9, h: 3 }, "I voted my district and the party punished me with committee seats."],
        ["Abstain and give a speech", { rep: 3, h: 1 }, "I abstained and gave a speech and nobody was happy."],
      ] },
      { t: "Debate Prep", i: "1f3a4", min: 1, d: "The debate is in three days. My opponent is a better speaker and my team wants me to memorize forty zingers and no substance.", c: [
        ["Memorize the zingers", { m: 2000, rep: 5, h: -2 }, "I landed three of them and the clips ran for a week."],
        ["Prep the issues and speak plainly", { m: 1000, rep: 7, h: 2, s: 3 }, "I spoke plainly and the room trusted me.", 0.6, { m: 500, rep: 3, h: 1 }, "I spoke plainly and the moderator kept cutting me off."],
        ["Refuse the debate and campaign elsewhere", { m: 4000, rep: -6, h: 3 }, "I skipped it and the empty podium became his best ad."],
      ] },
      { t: "The Heckler", i: "1f4e3", d: "At a town hall a man keeps shouting that I sold out the neighborhood. The crowd is turning and the cameras are on.", c: [
        ["Let him speak and answer every point", { rep: 8, h: 2 }, "I gave him ten minutes and the room settled."],
        ["Have him removed", { rep: -6, h: -1 }, "Security walked him out and the clip ran everywhere."],
        ["Invite him to your office next week", { rep: 7, h: 3 }, "He came in and we found one thing we agreed on.", 0.6, { rep: 3, h: 2 }, "He came in and recorded the whole meeting."],
      ] },
      { t: "Opposition Research", i: "1f575-fe0f", min: 2, d: "My team finds an old photograph of my opponent at a party that would end his campaign. It is legal to release it.", c: [
        ["Release it and win", { m: 3000, rep: -8, h: -2 }, "It ran on every front page and it worked and it felt awful."],
        ["Bury it and run on your record", { rep: 8, h: 4 }, "I buried it and ran on the record."],
        ["Leak it anonymously", { m: 1000, rep: -4, h: 1 }, "It leaked and nobody could prove it was me.", 0.5, { m: 500, rep: -7, h: -2 }, "Someone traced the leak to my office and the story became about me."],
      ] },
      { t: "The Shutdown", i: "1f6d1", min: 3, d: "The budget deadline is midnight and the governor will not sign without cuts to my district's schools. The state will shut down at dawn.", c: [
        ["Hold the line and let it shut down", { rep: 7, h: -3 }, "It shut down for nine days and we got the schools funded."],
        ["Take the deal and cut the schools", { m: 5000, rep: -6, h: -2 }, "I took the deal and the schools lost their art teachers."],
        ["Broker a short extension and keep talking", { m: -1000, rep: 5, h: 2 }, "I bought ten days and both sides kept talking.", 0.55, { m: -1000, rep: -4, h: -2 }, "The extension ran out and the shutdown happened anyway."],
      ] },
      { t: "The Lobbyist Dinner", i: "1f37d-fe0f", d: "A lobbyist books the private room and orders the good wine. He wants one line changed in a bill I am drafting, and it is a small line.", c: [
        ["Change the line and take the dinner", { m: 8000, rep: -4, h: 1 }, "I changed the line and the lobbyist paid for everything."],
        ["Refuse the line and pay your share", { m: -200, rep: 7, h: 2 }, "I paid for my own steak and kept the bill clean."],
        ["Leave the dinner early", { rep: 4, h: -1 }, "I left before the main course and the story died."],
      ] },
      { t: "The Endorsement", i: "1f91d", min: 1, d: "A popular mayor wants to endorse me in exchange for a promise: a new road through a neighborhood that does not want it.", c: [
        ["Take the endorsement and promise the road", { m: 6000, rep: 6, h: -2 }, "I took the endorsement and the road is still being argued about."],
        ["Decline the endorsement and keep your word", { rep: -3, h: 3 }, "I declined and the neighborhood kept its trees."],
        ["Take the endorsement and promise a study", { m: 3000, rep: 4, h: 1 }, "I promised a study and everyone heard something different."],
      ] },
      { t: "The Leaked Memo", i: "1f4c3", min: 2, d: "A memo I wrote as a young staffer says exactly what I now deny in public. Someone has mailed a copy to the newspaper.", c: [
        ["Admit it and explain what changed", { rep: 7, h: 2 }, "I owned it and the story lost its knife."],
        ["Deny it and call the memo a draft", { m: 2000, rep: -7, h: -3 }, "The denial held for a week and then the paper printed the whole thing."],
        ["Find the leak and fire the staffer", { m: -3000, rep: 2, h: -2 }, "I found the leak, and the office learned to fear me.", 0.5, { m: -3000, rep: -5, h: -3 }, "I accused the wrong person and lost two good staffers."],
      ] },
      { t: "The Poll Numbers", i: "1f4ca", d: "The internal poll says my signature education plan is popular in the abstract and hated when voters hear the cost. My team wants it watered down.", c: [
        ["Keep the plan and defend the cost", { rep: 8, h: -2 }, "I kept the plan and spent the month explaining the math."],
        ["Water it down to pass something", { m: 3000, rep: 3, h: 2 }, "I passed a smaller plan and it helped some schools."],
        ["Drop it and run on the other issues", { m: 5000, rep: -5, h: 1 }, "I dropped it and the polls went up and the teachers stopped calling."],
      ] },
      { t: "The Primary Challenge", i: "1f5f3-fe0f", min: 3, d: "A young council member announces a primary run against me. She is smart, hungry, and quoting my old speeches back at me.", c: [
        ["Attack her record early", { m: 4000, rep: -5, h: -2 }, "I went negative and the party begged us both to stop."],
        ["Debate her and win on the issues", { rep: 8, h: -2 }, "I debated her three times and the voters saw the difference.", 0.6, { rep: 2, h: -1 }, "I debated her and she was better than I expected."],
        ["Offer her a role in your campaign", { m: -2000, rep: 6, h: 3 }, "I brought her inside and she dropped the challenge.", 0.5, { m: -2000, rep: -3, h: -1 }, "She refused and called it a bribe with a title."],
      ] },
      { t: "The Junket", i: "1f6e9-fe0f", min: 2, d: "A trade group invites me on a week-long trip abroad to study ports. The schedule has two meetings and five dinners.", c: [
        ["Go and enjoy the trip", { m: -2000, rep: -4, h: 4 }, "I went and came back tan and slightly embarrassed."],
        ["Go and skip every dinner", { m: -1000, rep: 5, h: 1 }, "I attended the meetings and skipped the wine and the photos showed it."],
        ["Decline and stay in the district", { rep: 6, h: 2 }, "I stayed home and held four town halls instead."],
      ] },
      { t: "The Union Endorsement", i: "1f527", d: "The dockworkers' union will endorse me if I back their strike. The ports would close and the chamber of commerce is already writing ads.", c: [
        ["Back the strike", { rep: 6, h: -1 }, "I stood with the dockworkers and the chamber spent a fortune against me."],
        ["Stay neutral and lose the union", { m: 4000, rep: -3, h: 2 }, "I stayed neutral and the union endorsed my opponent."],
        ["Back the strike and broker the settlement", { m: -1000, rep: 9, h: 3 }, "I backed them and then got both sides to a table.", 0.5, { m: -1000, rep: 2, h: -1 }, "I backed them and the talks collapsed and the ports closed for weeks."],
      ] },
      { t: "The Photograph", i: "1f4f7", min: 1, d: "A photograph surfaces of me at a party twenty years ago, next to a man who later went to prison. The caption does not mention we were both nineteen.", c: [
        ["Explain the context and move on", { rep: 6, h: 2 }, "I explained it and the story lasted a day."],
        ["Refuse to comment", { rep: -3, h: 1 }, "I refused and the silence made it worse for a week."],
        ["Release your whole calendar and dare them", { m: -1000, rep: 7, h: -1 }, "I opened every day of my schedule and the story collapsed.", 0.5, { m: -1000, rep: 1, h: -2 }, "The calendar raised three new questions."],
      ] },
      { t: "The Resignation Offer", i: "1f4dd", min: 4, d: "The party chairman offers me a quiet retirement: a board seat, a pension, and no primary. The alternative is a public fight I might lose.", c: [
        ["Take the offer and go quietly", { m: 15000, rep: 3, h: 5 }, "I took the board seat and left politics with my dignity."],
        ["Refuse and fight for the seat", { m: -5000, rep: 8, h: -3 }, "I refused and the fight made me stronger.", 0.5, { m: -5000, rep: -6, h: -4 }, "I fought and lost and the party never forgave me."],
        ["Leak the offer to the press", { rep: 5, fame: 4, h: -2 }, "The leak made the chairman look weak and me look brave.", 0.5, { rep: -4, fame: 2, h: -3 }, "The leak was traced and the party cut my funding."],
      ] },
      { t: "Redistricting", i: "1f5fa-fe0f", min: 3, d: "The new district lines put my strongest neighborhoods into a colleague's seat. I can fight the map or cut a deal for a safe seat.", c: [
        ["Fight the map publicly", { m: -3000, rep: 7, h: -1 }, "I fought it and the commission redrew two lines."],
        ["Cut a deal for a safe seat", { m: 8000, rep: -3, h: 3 }, "I took the safe seat and kept my career."],
        ["Retire and let the districts settle", { m: 2000, rep: 2, h: 4 }, "I stepped back and the map passed without my name on it."],
      ] },
      { t: "The Family Contract", i: "1f46a", d: "A city contract is up for bid and my brother-in-law's company is one of three finalists. He is qualified, and everyone will notice.", c: [
        ["Recuse yourself from the process", { rep: 8, h: 2 }, "I recused and the contract went to the fairest bid."],
        ["Disclose it and let the committee decide", { rep: 5, h: -1 }, "I disclosed it and the committee picked his company.", 0.5, { rep: 1, h: -2 }, "I disclosed it and the committee picked someone else and my family stopped calling."],
        ["Quietly push the committee his way", { m: 6000, rep: -10, h: -3 }, "The contract came through and the ethics complaint came with it."],
      ] },
      { t: "The Inaugural Speech", i: "1f4e3", min: 5, d: "I am about to give the biggest speech of my career. The draft is safe and forgettable; my gut has a version that would pick a fight.", c: [
        ["Give the safe speech", { m: 4000, rep: 4, h: 1 }, "I gave the safe speech and the party exhaled."],
        ["Give the fighting speech", { rep: 8, fame: 5, h: -2 }, "I gave the fighting speech and the crowd stood up.", 0.55, { rep: 2, fame: 3, h: -3 }, "I picked the fight and half the room sat on its hands."],
        ["Write a new speech the night before", { m: -1000, rep: 7, fame: 3, h: -2 }, "I rewrote it at midnight and it was the best I ever gave.", 0.5, { m: -1000, rep: 1, h: -3 }, "The new speech rambled and the teleprompter won."],
      ] },
      { t: "The Hot Mic", i: "1f3a4", min: 1, d: "After a radio interview I say something honest and unkind about the other party. The microphone is still on and the producer is smiling.", c: [
        ["Apologize before it airs", { rep: 4, h: 1 }, "I called the producer and the tape never ran."],
        ["Let it run and stand by it", { rep: 3, fame: 4, h: 2 }, "It ran and my base loved it and the other side used it for a year."],
        ["Blame the microphone and deny it", { rep: -6, h: -2 }, "The tape came out anyway and the denial was worse than the quote."],
      ] },
    ],
    zoo: [
      { t: "The Escaped Animal", i: "1f981", d: "The lion is out of his enclosure and somewhere behind the food stands. The park is full of families and the gates are not closed yet.", c: [
        ["Close the park and call the vet team", { m: -4000, h: -2 }, "We cleared the park and darted him behind the souvenir shack.", 0.75, { m: -4000, h: -4, he: -2 }, "The evacuation took an hour and he was already near the road."],
        ["Keep the public calm and lure him back", { m: -1000, h: 2 }, "We lured him home with a bucket of meat and nobody panicked."],
        ["Send the keepers in with nets", { m: 0, h: -4, he: -3 }, "The keepers cornered him and one of them needed stitches.", 0.55, { m: -2000, h: -6, he: -5 }, "He charged the net team and we nearly lost a keeper."],
      ] },
      { t: "The Breeding Program", i: "1f431", min: 1, d: "The tiger pair will only breed if we keep them together, and the male has been aggressive with the female. The species needs this litter.", c: [
        ["Keep them together and watch closely", { m: -2000, h: -2 }, "The litter came and both parents stayed healthy.", 0.55, { m: -2000, h: -4, he: -2 }, "The male injured the female and we separated them for good."],
        ["Separate them and lose the litter", { m: 0, h: 1 }, "I separated them and the program lost a year."],
        ["Bring in a different male from another zoo", { m: -8000, h: 2 }, "The new male settled in and the pairing worked.", 0.65, { m: -4000, h: 1 }, "The new male never bonded and we shipped him back."],
      ] },
      { t: "The Protest", i: "1f4e3", d: "Activists are at the gate with signs calling the enclosures a prison. A television crew is filming and the visitors are walking past them.", c: [
        ["Invite the leaders in for a tour", { m: -500, h: 3 }, "They toured the barns and two of them signed up as volunteers.", 0.6, { m: -500, h: 1 }, "They filmed the tour and cut it to look like a propaganda piece."],
        ["Ignore them and keep the gates open", { m: 2000, h: -2 }, "The protest faded by noon and the visitors kept coming."],
        ["Announce a new enclosure plan", { m: -6000, h: 4 }, "I announced the plan and the story became about the animals.", 0.55, { m: -3000, h: 2 }, "The plan was too vague and both sides called it a stunt."],
      ] },
      { t: "The Vet Emergency", i: "1f3e5", min: 1, d: "The only breeding female of an endangered antelope is bleeding in the barn. The specialist is four hours away and the on-site vet wants to operate now.", c: [
        ["Let the on-site vet operate", { m: -3000, h: -2 }, "She survived the surgery and we learned what to watch for.", 0.6, { m: -3000, h: -5 }, "We lost her on the table and the program took the blow."],
        ["Wait for the specialist", { m: -5000, h: -3 }, "The specialist arrived in time and saved her."],
        ["Fly the animal to the city hospital", { m: -12000, h: -2 }, "The transfer was rough but she pulled through.", 0.55, { m: -12000, h: -5 }, "She did not survive the trip and the stress cost us two more animals."],
      ] },
      { t: "The Donor's Name", i: "1f4b0", d: "A wealthy donor offers a new hospital wing for the animals if we name the tiger exhibit after his late wife. The keepers hate the idea.", c: [
        ["Take the money and put up the plaque", { m: 15000, h: 1 }, "We took the money and the plaque went up and the keepers got over it."],
        ["Negotiate a smaller plaque and the wing", { m: 10000, h: 3 }, "We put the name on a bench instead and he still paid."],
        ["Refuse and keep the exhibit unnamed", { m: -2000, h: 2 }, "I refused and the wing was built five years later."],
      ] },
      { t: "The Enclosure Budget", i: "1f3d7-fe0f", d: "The budget covers either a bigger elephant yard or a new roof on the reptile house. The elephants are unhappy and the roof leaks on the snakes.", c: [
        ["Build the elephant yard", { m: -12000, h: 2 }, "The elephants got room to walk and the reptile house got buckets."],
        ["Fix the roof", { m: -8000, h: 1 }, "The snakes stayed dry and the elephants kept pacing."],
        ["Split the money and do half of each", { m: -10000, h: 3 }, "We did half of each and both jobs took two years.", 0.6, { m: -10000, h: 1 }, "The split budget finished neither job and the contractors left."],
      ] },
      { t: "The Fallen Visitor", i: "1f6a8", d: "A visitor climbed the rail and fell into the bear moat. The bear is curious, the man is screaming, and the crowd is filming.", c: [
        ["Deploy the emergency team and distract the bear", { m: -3000, h: -2 }, "We got him out with the bear still at a distance.", 0.75, { m: -3000, h: -4, he: -2 }, "The bear got too close and the rescue turned into a fight."],
        ["Use the fire hose to push the bear back", { m: -1500, h: 1 }, "The hose bought enough time and the man climbed out."],
        ["Call the police and wait for instructions", { m: -500, h: -4 }, "The man was mauled while we waited on the radio."],
      ] },
      { t: "The Baby Animal", i: "1f43c", min: 1, d: "The panda gave birth and the cub is small enough to fit in a shoebox. The press wants pictures and the keepers want silence.", c: [
        ["Release one carefully staged photo", { m: 6000, h: 3 }, "The photo ran everywhere and the crowd doubled.", 0.7, { m: 4000, h: 2 }, "The photo looked staged and the story turned into a joke."],
        ["Keep the cub quiet for a month", { m: -1000, h: 3 }, "The cub got strong and the keepers stayed sane."],
        ["Sell tickets to a viewing window", { m: 12000, h: -2 }, "The window paid for the new incubator and stressed the mother."],
      ] },
      { t: "The Transfer Request", i: "1f42e", d: "A bigger zoo wants our giraffe for its breeding program. The offer is generous, the giraffe is a visitor favorite, and his enclosure is small.", c: [
        ["Send him to the bigger zoo", { m: 10000, h: -2 }, "He left on a cold morning and his new yard is ten times the size."],
        ["Keep him and expand the yard", { m: -9000, h: 3 }, "I kept him and built the extension and the visitors noticed."],
        ["Trade him for two younger animals", { m: 6000, h: 1 }, "We traded and got two young females and a crowd favorite left.", 0.6, { m: 3000, h: -2 }, "The trade fell through and he stayed with a bad reputation for a year."],
      ] },
      { t: "The Heat Wave", i: "1f525", d: "The forecast is forty degrees for a week. The big cats have shade and the otters have water, but the bears and the birds are suffering.", c: [
        ["Close the park at midday and run misters", { m: -6000, h: 2 }, "We spent the money and every animal came through the week."],
        ["Keep the park open and pour ice in the pools", { m: -2000, h: -1 }, "The visitors came and two birds collapsed."],
        ["Move the vulnerable animals into the hospital", { m: -3000, h: 3 }, "The hospital wing filled up and the keepers slept there."],
      ] },
      { t: "The Keepers' Strike", i: "1f6d1", min: 2, d: "The keepers want a raise and a second night man. They have walked out and the animals still need feeding at six.", c: [
        ["Meet their demands", { m: -10000, h: 4 }, "I met the demands and the night shift got a second pair of hands."],
        ["Bring in temporary staff", { m: -6000, h: -2 }, "The temps fed everyone and missed two medications.", 0.5, { m: -6000, h: -4, he: -2 }, "The temps were useless and a monkey got out of its cage."],
        ["Feed the animals yourself until they return", { m: -500, h: 2, he: -3 }, "I did the six o'clock rounds for two weeks and the keepers respected it."],
      ] },
      { t: "The Food Budget", i: "1f96b", min: 1, d: "The meat supplier raises prices and the food budget covers either the carnivores' diet or the new filtration for the aquarium.", c: [
        ["Keep the meat quality and delay the filters", { m: -4000, h: -1 }, "The big cats ate well and the fish tank went green."],
        ["Buy cheaper meat and keep the filters", { m: -1000, h: -2, he: -1 }, "The cats lost condition and the vet noticed.", 0.6, { m: -1000, h: -1, he: -1 }, "The cheap meat was fine and the filters saved the fish."],
        ["Ask the public for donations", { m: 4000, h: 2 }, "The donation boxes filled up and we bought both.", 0.55, { m: 1500, h: 1 }, "The boxes stayed empty and we bought neither."],
      ] },
      { t: "The Escape Drill", i: "1f6a7", min: 2, d: "The city wants an annual escape drill. Closing the park for a day costs a fortune and the drill will scare the animals and the staff.", c: [
        ["Run the full drill and close the park", { m: -6000, h: 2 }, "The drill found two broken gates and one slow radio."],
        ["Run it before opening with a skeleton staff", { m: -1500, h: 1 }, "We drilled at dawn and the notes were thin but useful."],
        ["Skip the drill and file the paperwork", { m: 2000, h: -2 }, "We filed the form and hoped nobody would ever test it."],
      ] },
      { t: "The Elephant's Retirement", i: "1f9ad", min: 3, d: "The old elephant can no longer carry visitors and her joints are failing. A sanctuary offers her a field; the board wants her on display.", c: [
        ["Send her to the sanctuary", { m: -8000, h: 5 }, "She walked into the field and the keepers cried and she looked peaceful."],
        ["Keep her and build a flat yard", { m: -12000, h: 2 }, "We rebuilt the yard and she spent her days in the sun."],
        ["Keep her on display and cut the rides", { m: 1000, h: -3 }, "The visitors still came and she stood in the dust."],
      ] },
      { t: "The Giraffe Birth", i: "1f43e", min: 1, d: "The giraffe is in labor and the calf is coming wrong. The vet needs to intervene and the park has never done this before.", c: [
        ["Let the vet intervene", { m: -4000, h: 2 }, "The calf came out alive and the mother stood up within the hour.", 0.65, { m: -4000, h: -3 }, "We lost the calf and the mother grieved for weeks."],
        ["Give her time and keep the barn quiet", { m: -1000, h: 1 }, "She did it herself at dawn and the calf was standing by noon.", 0.5, { m: -1000, h: -4 }, "The labor stalled and the vet arrived too late."],
        ["Call in a specialist from the city", { m: -7000, h: 3 }, "The specialist arrived and the birth went clean."],
      ] },
      { t: "The Ticket Price", i: "1f3ab", d: "The park is losing money. The board wants to raise tickets by half; the schools say their kids will stop coming.", c: [
        ["Raise the price and keep the park open", { m: 12000, h: -2 }, "The tickets went up and the weekday crowds thinned."],
        ["Keep the price and cut staff hours", { m: 4000, h: -3 }, "We kept the gates cheap and the keepers worked double shifts."],
        ["Add a cheap school rate and a higher weekend rate", { m: 8000, h: 3 }, "I split the pricing and both the schools and the books survived."],
      ] },
      { t: "The School Trip", i: "1f3eb", d: "A school bus of eight-year-olds arrives without a booking on the same day as a corporate event. The kids are already crying at the gate.", c: [
        ["Let them in and squeeze the schedule", { m: -1000, h: 3 }, "The kids saw the otters and the corporate guests shared the lawn."],
        ["Turn them away and keep the event intact", { m: 2000, h: -3 }, "The bus turned around and the teachers wrote letters."],
        ["Give them a shortened tour and a free return pass", { m: -500, h: 4 }, "They got two hours and a pass and the teachers were grateful."],
      ] },
      { t: "The Television Crew", i: "1f3a5", min: 2, d: "A nature channel wants to film the wolves for a month. The money is good and the crew wants the keepers to stage the feeding for better shots.", c: [
        ["Let them film and stage the feeding", { m: 14000, h: -2 }, "The episode was beautiful and the wolves got used to the lights."],
        ["Let them film with no interference", { m: 8000, h: 2 }, "The crew waited three weeks and got the real thing.", 0.55, { m: 4000, h: 1 }, "The crew got bored and left with ten minutes of grass."],
        ["Refuse and protect the pack", { m: -1000, h: 3 }, "I refused and the wolves stayed wild and unseen."],
      ] },
      { t: "The Accreditation Visit", i: "1f4cb", min: 3, d: "The inspectors arrive in a week. Two enclosures are below standard and fixing them properly takes a month we do not have.", c: [
        ["Fix what we can and be honest about the rest", { m: -6000, h: 2 }, "We passed with a warning and a plan and kept our license."],
        ["Rush the repairs and hide the rest", { m: -4000, h: -3 }, "The inspector found the shortcuts and put us on probation."],
        ["Ask for a six-week delay", { m: -1000, h: 1 }, "They gave us the delay and we fixed both enclosures.", 0.55, { m: -1000, h: -2 }, "They refused and we passed by two points anyway."],
      ] },
      { t: "The Lion's Tooth", i: "1f981", min: 4, d: "The old lion has a broken tooth and is losing weight. The dentist wants to put him under; the keepers say the anesthesia could kill him.", c: [
        ["Do the dental surgery", { m: -5000, h: 2 }, "He came through the anesthesia and ate a full meal that night.", 0.6, { m: -5000, h: -4 }, "He never woke up properly and we lost him on the table."],
        ["Change his diet and manage the pain", { m: -1500, h: 1 }, "He ate softer food and gained back the weight."],
        ["Retire him from the exhibit and let him rest", { m: -2000, h: 3 }, "He spent his last year in the quiet yard behind the barn."],
      ] },
    ],
  });
})();
