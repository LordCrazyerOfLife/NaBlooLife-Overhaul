(() => {
  "use strict";
  const R = (window.FL_CREATIVE_SC = window.FL_CREATIVE_SC || {});
  const W = (t, f) => ({ t, fx: f || {} });
  const add = (k, a) => ((R[k] = R[k] || []).push(...a));

  add("ind_write", [
    { t: "3AM In The Room", l: "{artist}, it's 3AM in your room and the beat won't leave your head. Write it down or let it go?", min: 11, o: [
      ["Record the rough idea right now", 0.55, W("You nail the hook on the first take. That one's a keeper.", { skill: 1, hype: 2 }), W("You fumble the words and the demo sounds like static.", { stress: 2 })],
      ["Sleep on it and write it in the morning", 0.75, W("Fresh ears fix the whole second verse in ten minutes.", { skill: 1 }), W("The idea is gone by breakfast. You remember nothing.", { stress: 1 })],
      ["Call {producer} and split the writing credit", 0.7, W("He sends back a better bridge and a cleaner melody.", { money: -150, skill: 2 }), W("He ghosts you for two days and the vibe is dead.", { money: -150, stress: 2 }), { cost: 150 }]
    ] },
    { t: "Blank Page Syndrome", l: "Three weeks, zero songs. Every beat on your laptop sounds exactly the same now.", min: 13, o: [
      ["Play old records for inspiration", 0.7, W("One bassline unlocks a whole new pocket for you.", { skill: 1, hype: 1 }), W("You end up scrolling for hours and write nothing.", { stress: 2 })],
      ["Force it, write garbage until something lands", 0.4, W("Verse four cracks it open. You got a real song out of the mess.", { skill: 2, fame: 1 }), W("Eight half-verses, all dead. You're more stuck than before.", { stress: 4 })],
      ["Pay a songwriter from {city} to sit with you", 0.65, W("He asks one question and the whole song falls out of you.", { money: -250, skill: 2 }), W("You two don't click and the session feels like homework.", { money: -250, stress: 2 }), { cost: 250 }]
    ] },
    { t: "Shower Idea", l: "You're in the shower and a whole chorus drops out of the sky. No phone, no pen, just water.", min: 10, o: [
      ["Jump out soaking and record it on your phone", 0.6, W("Wet floors, great demo. The melody is exactly right.", { skill: 1, hype: 2 }), W("Your phone dies mid-take. Only half the melody survives.", { stress: 2 })],
      ["Memorize it and write it out after drying off", 0.75, W("You get the whole thing down and the second line is even better.", { skill: 1, hype: 1 }), W("By the time you find a pen, the hook is gone.", { stress: 2 })],
      ["Call {producer} and sing it to him over the phone", 0.65, W("He records it on his end and sends back a full beat by noon.", { skill: 1, rep: 1 }), W("He laughs and says it sounds like a ringtone. Mood killed.", { stress: 3 })]
    ] },
    { t: "The Sample", l: "You found a perfect four-bar loop on an old soul record. Clear it, or flip it and hope nobody notices?", o: [
      ["Use it as-is and drop the song", 0.35, W("The record is too obscure. The song moves and nobody asks.", { fame: 2, hype: 3 }), W("The rights holder's lawyer finds it in a week. Takedown and a bill.", { money: -400, rep: -2 })],
      ["Chop it up until it's unrecognizable", 0.7, W("Nobody can trace it, but it still knocks. You're proud of that flip.", { skill: 2 }), W("The chop kills the groove. It sounds like a broken tape.", { stress: 2 })],
      ["Pay to clear the sample", 0.9, W("Cleared, legal, and the original artist even posts it.", { money: -300, rep: 2 }), W("Paperwork eats two months. The moment is gone.", { money: -300, stress: 3 }), { cost: 300 }]
    ] },
    { t: "The Feature", l: "You're stuck on verse two. Your friend from the block writes bars for fun and his are better than yours.", min: 13, o: [
      ["Let him write the whole verse", 0.55, W("His verse fits your song better than yours. People ask who he is.", { skill: 1, fame: 1 }), W("His verse sounds like a different song. You scrap it.", { stress: 2 })],
      ["Write it together and split the credit", 0.8, W("The back and forth sharpens both of you. Best verse on the tape.", { skill: 2, rep: 1 }), W("You two argue about one word for two hours and get nothing done.", { stress: 3 })],
      ["Take the verse to {rival} instead", 0.4, W("{rival} sends three lines that fix everything, and even gives you credit.", { skill: 2, rep: 1 }), W("{rival} leaks the verse to his own fans. You're the joke of the week.", { rep: -2, stress: 3 })]
    ] },
    { t: "Say It Out Loud", l: "The song you're writing is about your family. It's the most honest thing you've ever made, and it scares you.", o: [
      ["Keep every detail in it", 0.5, W("It lands hard. People cry in the comments and share it.", { fame: 2, fol: 400, rep: 2 }), W("Your cousin calls, hurt. The family stops answering you.", { stress: 5, H: -6 })],
      ["Change the names and soften it", 0.85, W("Still hits, nobody's wounded. You can play it at dinner.", { skill: 1, fame: 1 }), W("Softened, it loses the teeth. Sounds like a greeting card.", { stress: 2 })],
      ["Play it for your mom before anyone else", 0.6, W("She plays it on repeat and gives you the line the song was missing.", { H: 6, fame: 1, stress: -3 }), W("She doesn't get it and asks why you're airing family business.", { stress: 4, H: -4 })]
    ] },
    { t: "Friday Deadline", l: "A sync agency wants a track from you by Friday for a show placement. It's Wednesday and you've got nothing.", min: 14, o: [
      ["Send them the half-finished demo you have", 0.45, W("They love the raw feel and pick it for the episode.", { cash: 800, rep: 2 }), W("They pass. It's not mixed and they can hear it.", { rep: -1, stress: 2 })],
      ["Stay up two nights and build a new one", 0.55, W("You deliver at 4AM and it's the best beat you've made all year.", { skill: 2, cash: 1200, stress: 4 }), W("Two nights awake, one deadline missed. They use somebody else.", { stress: 6, H: -4 })],
      ["Pay {producer} to finish it with you", 0.8, W("Two heads, one night, delivered early. They ask for a second track.", { money: -250, cash: 1500, rep: 2 }), W("He's late with the stems and the agency never gets it.", { money: -250, rep: -1 }), { cost: 250 }]
    ] }
  ]);

  add("ind_record", [
    { t: "Low Budget Booth", l: "The only studio you can afford is a basement with old carpet and egg cartons on the walls.", min: 13, o: [
      ["Record there anyway, all day", 0.55, W("The take is raw but alive. Costs almost nothing and it works.", { money: -80, skill: 1, hype: 1 }), W("The AC hum is all over the vocal. Unusable.", { money: -80, stress: 3 }), { cost: 80 }],
      ["Save up and wait for a better room", 0.8, W("A month later you book a clean room and get it in two takes.", { skill: 1, rep: 1 }), W("You wait too long and the song feels stale by then.", { stress: 2 })],
      ["Record vocals in the bathroom at your place", 0.6, W("Tile reverb turns out to be the exact sound the song needed.", { skill: 2, hype: 1 }), W("Bathroom door, wet towels, noise. Six hours for three clean lines.", { stress: 2 })]
    ] },
    { t: "Borrowed Mic", l: "Your friend lends you a condenser mic worth more than your car. Now you're holding it like a baby.", o: [
      ["Take it to the session and use it", 0.65, W("Cleanest vocal you've ever tracked. You send him a thank-you.", { skill: 2, rep: 1 }), W("A cable snags and it smacks the floor. He's not picking up.", { money: -350, stress: 4, rep: -1 })],
      ["Buy a cheap mic instead", 0.7, W("It's not pretty but the vocal cuts through and it's yours.", { money: -60, skill: 1 }), W("The cheap mic picks up your chair, your breathing and the fridge.", { money: -60, stress: 2 }), { cost: 60 }],
      ["Ask him to come record with you so he holds it", 0.8, W("He runs the session for free and gives you notes that fix your tone.", { skill: 1, fol: 60, H: 3 }), W("He's busy and you spend the day waiting anyway.", { stress: 2 })]
    ] },
    { t: "One More Revision", l: "The engineer keeps sending new mixes. Every one is worse than the last, and it's been six weeks.", o: [
      ["Let him keep going, he might nail it", 0.4, W("Mix seven is perfect. You're glad you waited.", { rep: 2, hype: 3, cash: -200 }), W("Mix twelve. You can't hear the vocals anymore. Should've stopped.", { cash: -400, stress: 4 })],
      ["Take the stems and mix it yourself", 0.5, W("You sit with it and learn more than you ever did in his room.", { skill: 3 }), W("Your mix is flat and muddy, and it takes a month to hear it.", { stress: 4 })],
      ["Pay a second engineer to redo it", 0.75, W("She rebuilds the whole low end and the song finally breathes.", { money: -200, skill: 1, rep: 1 }), W("The new mix is clean and lifeless. Money gone either way.", { money: -200, stress: 3 }), { cost: 200 }]
    ] },
    { t: "Knock On The Wall", l: "You're tracking vocals at 1AM and the neighbor starts hammering the wall.", min: 14, o: [
      ["Knock back and keep recording", 0.45, W("He gives up. You finish the take and it's the one you keep.", { skill: 1, stress: 2 }), W("He calls the landlord and you get a noise warning that night.", { stress: 4, money: -100 })],
      ["Stop and record tomorrow with a plan", 0.8, W("You book a daytime session and finish clean without anyone knocking.", { skill: 1, H: 2 }), W("By daytime the energy is gone and the vocal sounds bored.", { stress: 2 })],
      ["Invite him in and record his voice on the track", 0.6, W("His voice on the ad-libs is the best part of the song.", { skill: 1, fol: 120, hype: 2 }), W("He stands there awkward, ruins the take and eats your food.", { stress: 3 })]
    ] },
    { t: "Car Test Failed", l: "It sounded huge in headphones. In the car it sounds like a phone recording in a can.", o: [
      ["Start the whole mix over", 0.55, W("New mix checked in three cars and a store speaker. It hits everywhere.", { skill: 2, rep: 2 }), W("Three days in, you've lost what the song even was.", { stress: 4 })],
      ["Fix just the low end and ship it", 0.7, W("One clean move and it sits right on every speaker. Done.", { skill: 1 }), W("You patched the bass and now the drums disappear on small speakers.", { rep: -1, stress: 2 })],
      ["Pay a mastering engineer to save it", 0.85, W("The master glues it together and the low end finally knocks.", { money: -120, skill: 1, rep: 1 }), W("He masters it too loud and it sounds worse than the rough.", { money: -120, stress: 2 }), { cost: 120 }]
    ] },
    { t: "The Big Room", l: "A top studio in {city} has a cancellation tonight. One session costs more than your rent.", min: 16, o: [
      ["Book the whole night", 0.6, W("The room, the board, the engineer. You leave with a sound you couldn't fake.", { money: -600, skill: 3, rep: 2, hype: 3 }), W("You freeze up in the big room and leave with nothing usable.", { money: -600, stress: 4 }), { cost: 600 }],
      ["Book two hours only", 0.75, W("Two tight hours and you get the one vocal you needed.", { money: -250, skill: 1, rep: 1, hype: 1 }), W("Setup eats an hour and a half. You record one ad-lib.", { money: -250, stress: 2 }), { cost: 250 }],
      ["Skip it and stay in your basement", 0.85, W("You sleep eight hours and write the best chorus of the month.", { H: 2, skill: 1 }), W("You see the studio post about the session you didn't book and feel sick.", { stress: 3, hype: -1 })]
    ] },
    { t: "He's In Town Tonight", l: "{rival} is in town for one night and his manager says he'll jump on your track if you can get it done.", min: 16, o: [
      ["Drop everything and go", 0.5, W("He's in and he's on point. The verse he leaves is a whole moment.", { fame: 2, hype: 4, rep: 1 }), W("He shows up four hours late, does a lazy verse and leaves.", { stress: 3, rep: -1 })],
      ["Send him the beat and hope he records on his own time", 0.6, W("Two weeks later he sends back a verse that fits perfectly.", { fame: 1, hype: 2 }), W("He never opens the file. A month later he posts the beat with someone else.", { stress: 4 })],
      ["Pass and finish your own version", 0.75, W("Your solo version comes out tighter than any feature could.", { skill: 1, hype: 1 }), W("You hear his verse on someone else's song and it stings.", { stress: 3, H: -3 })]
    ] }
  ]);

  add("ind_release", [
    { t: "Where It Drops", l: "The single is done. Every streaming app at once, one big push, or a slow build with your own people?", min: 14, o: [
      ["Hit every platform at once with a paid push", 0.5, W("The push catches. Playlists pick it up and the numbers spike overnight.", { fol: 900, fame: 1, hype: 3, cash: -300 }), W("It lands everywhere and disappears in a day. The push cost you.", { cash: -300, stress: 3 })],
      ["Drop it quiet and tell your day-one fans first", 0.8, W("Small release, loyal crowd, real saves. The algorithm notices.", { fol: 300, rep: 2 }), W("Too quiet. It never leaves your own playlist.", { stress: 2 })],
      ["Pay a promo service to push it for you", 0.4, W("The service gets it in front of the right ears and it moves.", { money: -400, fol: 1200, hype: 2 }), W("Half the plays come from farms. A blog calls it out.", { money: -400, rep: -2 }), { cost: 400 }]
    ] },
    { t: "The Cover", l: "The song is about your block. Your cousin can shoot the cover for free, or you can pay a designer.", o: [
      ["Cousin's photo, shot tonight on the corner", 0.65, W("Grainy, real, and it fits the song exactly. People ask who shot it.", { fame: 1, fol: 150, rep: 1 }), W("It's blurry and badly lit. Looks like a mistake next to real covers.", { rep: -1, stress: 2 })],
      ["Pay a designer", 0.85, W("Clean type, one strong image. The cover looks like a real release.", { money: -100, rep: 2, hype: 2 }), W("The logo is fine, but the whole thing feels like a dentist's flyer.", { money: -100, stress: 2 }), { cost: 100 }],
      ["Use a plain black cover with one word", 0.7, W("Black background, one word, your name. Clean and it ages well.", { rep: 1, skill: 1 }), W("It reads cheap and unfinished on the streaming page.", { hype: -1, stress: 1 })]
    ] },
    { t: "Picking The Day", l: "A huge act is dropping the same Friday. Your gut says go, everybody else says move it.", min: 14, o: [
      ["Drop the same day and fight for the attention", 0.4, W("Your song sticks around longer than theirs. The underdog story writes itself.", { fame: 2, hype: 4 }), W("You get buried in their release day. Nobody hears yours.", { stress: 4, hype: -2 })],
      ["Move it a week", 0.8, W("Clean week, quiet charts, all eyes on you.", { fol: 500, rep: 2, hype: 2 }), W("The new date lands next to another huge drop. Bad luck twice.", { stress: 3 })],
      ["Surprise drop it at midnight tonight", 0.55, W("No warning, no expectations. The surprise does the marketing.", { hype: 4, fame: 1, fol: 700 }), W("Nobody knew to look. The surprise is that nobody showed up.", { stress: 3, H: -2 })]
    ] },
    { t: "The Playlist Offer", l: "A guy slides in your DMs: five hundred dollars for a spot on a big curated playlist. No receipts, no contract.", min: 14, o: [
      ["Pay him", 0.35, W("The playlist is real and the song sits at the top for a week.", { money: -500, fol: 2000, hype: 3 }), W("The playlist is fake. You got played and the money's gone.", { money: -500, rep: -3 }), { cost: 500 }],
      ["Say no and submit through the normal pitch", 0.6, W("A curator actually listens and adds you to a smaller, real list.", { rep: 2, fol: 400 }), W("Rejected with a copy-paste email and no explanation.", { stress: 2 })],
      ["Report him to the platform", 0.7, W("The account gets taken down. A curator thanks you publicly.", { rep: 3 }), W("Nothing happens and now the guy is posting your name everywhere.", { stress: 3 })]
    ] },
    { t: "Who Sends It Out", l: "You need someone to get the song onto the apps. Cheap distributor, big one, or straight through the platform yourself?", o: [
      ["The cheap distributor", 0.7, W("It goes live on time and the split is fair.", { money: -20, rep: 1, fol: 200 }), W("It goes live with your name spelled wrong and no fast fix.", { money: -20, stress: 2 }), { cost: 20 }],
      ["Pitch a big distributor", 0.45, W("They take you on and put money behind the next drop.", { rep: 3, cash: 800, hype: 2 }), W("Rejected. They say come back when you have numbers.", { stress: 3 })],
      ["Upload it yourself through the platform's direct tool", 0.75, W("It's live in a day and every dollar is yours.", { cash: 200, skill: 1 }), W("You mess up the metadata and it shows up under the wrong artist.", { stress: 3, fol: -50 })]
    ] },
    { t: "It Leaked", l: "Someone in the group chat posted a rough version of the single. It's already spreading.", min: 14, o: [
      ["Drop the real version early", 0.6, W("The official drop kills the leak. People stream the finished take.", { fol: 600, hype: 3 }), W("It's not mixed yet. The early version becomes the version people know.", { rep: -2, hype: -1 })],
      ["Stay quiet and release on schedule", 0.7, W("The leak actually warms people up. Release day is huge.", { fol: 800, fame: 1 }), W("The leak burns the song out before it's even out.", { hype: -3, stress: 2 })],
      ["Find out who leaked it and cut them off", 0.5, W("It was a friend and he admits it. Painful, but you know your circle now.", { H: -3, rep: 2 }), W("You accuse the wrong person and lose a real one.", { H: -8, rep: -2, stress: 3 })]
    ] },
    { t: "Album Or Single", l: "You've got five songs that hold up. Make it a project, or keep feeding singles?", min: 15, o: [
      ["Drop the full project", 0.5, W("Five tracks, one story. People finally hear you as an artist.", { rep: 3, fol: 1000, hype: 4, cash: -200 }), W("Too much at once. People save one song and skip the rest.", { stress: 3, hype: -1 })],
      ["Lead single first, project later", 0.85, W("The single does its job and the project lands with an audience.", { fol: 600, rep: 2, hype: 2 }), W("The single underperforms and you push the project back again.", { stress: 3 })],
      ["Give one deep cut away for free to build hype", 0.55, W("The free one travels further than anything you've paid to push.", { fol: 900, hype: 3 }), W("Blogs call it a throwaway and skip the project when it lands.", { rep: -1, stress: 2 })]
    ] }
  ]);

  add("ind_promote", [
    { t: "The Challenge", l: "Your hook was built for the short-video app. Start your own dance challenge, or just post the song and see?", min: 13, o: [
      ["Shoot and launch the challenge yourself", 0.5, W("A dance page with a million follows picks it up. The sound goes everywhere.", { fol: 3000, fame: 2, hype: 5 }), W("You post it three times and it sits at two hundred views.", { stress: 3, hype: -1 })],
      ["Pay ten small creators to use the sound", 0.65, W("Ten videos at once put the sound on the trending page.", { money: -200, fol: 1500, hype: 3 }), W("The videos look like ads and nobody duets them.", { money: -200, stress: 2 }), { cost: 200 }],
      ["Post a stripped acoustic version instead", 0.75, W("No dance, no gimmick, just your voice. It's the one that gets shared.", { fame: 1, fol: 800, skill: 1 }), W("The app scrolls past slow songs today. Bad timing.", { stress: 1 })]
    ] },
    { t: "Go Live", l: "Forty people are watching you eat cereal on a live stream. Might as well sing.", min: 13, o: [
      ["Go live and perform the whole EP", 0.55, W("By song four there's six hundred people in there and the chat is going wild.", { fol: 500, hype: 3, fame: 1 }), W("The connection drops twice and the room empties.", { stress: 3 })],
      ["Go live and just talk to people for an hour", 0.75, W("You tell the story behind the song and the clip gets reposted everywhere.", { fol: 400, rep: 2, H: 2 }), W("Twenty minutes of dead air. You end it early.", { stress: 1 })],
      ["Record the live and post it later", 0.7, W("Edited down to forty seconds, it's the best clip you've posted.", { fol: 600, hype: 2 }), W("No live energy, no crowd, no comments. It flops.", { hype: -1, stress: 1 })]
    ] },
    { t: "The Podcast", l: "A small music podcast in {city} wants you on. No pay, but their clips travel.", min: 15, o: [
      ["Go on and tell the whole story", 0.65, W("The clip of you talking about your block gets shared forty thousand times.", { fol: 1200, fame: 1, rep: 2 }), W("The host twists your words. The comments turn on you.", { rep: -2, stress: 3 })],
      ["Go on but keep it short and safe", 0.8, W("Twenty clean minutes. Nothing viral, but a lot of respect.", { rep: 1, fol: 150 }), W("Safe and boring. Not one clip gets posted.", { hype: -1 })],
      ["Skip it and spend the day in the studio", 0.75, W("You finish two songs and one of them is the single.", { skill: 2, hype: 1 }), W("The episode drops, another artist takes your spot and kills it.", { stress: 2, H: -4 })]
    ] },
    { t: "The Local Station", l: "The only station in {city} that plays local artists has a fifteen-minute slot on Sundays. The line is always full.", min: 14, o: [
      ["Call every Sunday until you get through", 0.6, W("Sixth week they answer and put your song on air that night.", { fol: 400, rep: 2, fame: 1 }), W("Twelve calls, never through. You wasted every Sunday.", { stress: 3 })],
      ["Show up at the station with a USB and a handshake", 0.5, W("The host likes your nerve and plays the song on the spot.", { rep: 2, fol: 300, fame: 1 }), W("Security walks you out. The host posts about it as a joke.", { rep: -2, H: -4 })],
      ["Pay for a sponsored play", 0.85, W("It airs in the evening and the requests come in all week.", { money: -150, fol: 600, hype: 2 }), W("It airs at 4AM. The only listener is the overnight guy.", { money: -150, stress: 2 }), { cost: 150 }]
    ] },
    { t: "Paper And Tape", l: "You've got two hundred flyers and a staple gun. Old school, or a waste of a night?", min: 14, o: [
      ["Cover every pole and laundromat in {city}", 0.55, W("People show up with the flyer in their hand.", { fol: 200, rep: 2, hype: 2, money: -20 }), W("A city worker catches you pasting and fines you for it.", { money: -80, stress: 3 })],
      ["Hand them out at a show with a bigger crowd", 0.7, W("You hand out sixty and get forty new follows that night.", { fol: 250, rep: 1 }), W("Nobody takes one. You carry them all home.", { stress: 2 })],
      ["Put the money into a painted mural instead", 0.45, W("The wall gets photographed constantly and your name is on it.", { money: -300, fol: 1500, fame: 2, hype: 4 }), W("The owner of the wall paints over it in two days.", { money: -300, stress: 2 }), { cost: 300 }]
    ] },
    { t: "The Big Account", l: "A creator with a million followers wants to use your song. He also wants a cut of the streaming money.", min: 14, o: [
      ["Give him the cut", 0.6, W("The clip does numbers and your daily streams triple.", { fol: 2500, fame: 2, cash: -300 }), W("The clip flops and he still takes his share.", { cash: -200, stress: 2 })],
      ["Let him use it, no cut, no contract", 0.45, W("It's a hit and the credit is all yours.", { fol: 4000, fame: 3, hype: 4 }), W("He uses it, takes the credit and doesn't tag you once.", { rep: -2, stress: 3 })],
      ["Say no and keep the song for your own push", 0.75, W("Your own clip outperforms his traffic. That one feels good.", { fol: 1200, hype: 2, H: 3 }), W("His video with a similar song blows up and you're not on it.", { stress: 2 })]
    ] },
    { t: "The Bot Guy", l: "Some guy swears he can get you a hundred thousand plays for cheap. The platform says they ban accounts that do it.", min: 14, o: [
      ["Buy the plays", 0.3, W("The numbers look crazy and a few real people actually stay.", { money: -120, hype: 3, fol: 3000 }), W("The platform wipes the plays and flags your whole catalog.", { money: -120, fol: -5000, rep: -3, stress: 4 }), { cost: 120 }],
      ["Spend the same money on real ads", 0.7, W("The ad finds the right listeners and the saves follow.", { money: -120, fol: 700, hype: 2 }), W("The ad gets clicks but the saves tell the truth.", { money: -120, stress: 2 }), { cost: 120 }],
      ["Keep it organic and just post more", 0.65, W("Less play, real listeners. The comments are actual people.", { rep: 2, fol: 400 }), W("Slow month. You refresh the stats like a maniac.", { stress: 3 })]
    ] }
  ]);

  add("ind_perform", [
    { t: "Open Mic Night", l: "Five-minute slot, a sign-up sheet, and a room that's mostly other artists waiting their turn.", min: 16, o: [
      ["Play the new song nobody's heard", 0.6, W("Halfway through, strangers stop talking. You get the room.", { rep: 2, hype: 2, fame: 1 }), W("The sound cuts out and you finish to two people.", { stress: 3 })],
      ["Do the safe cover everyone knows", 0.75, W("The room sings along and the host remembers your name.", { fol: 120, rep: 1 }), W("Somebody else did the same cover five minutes earlier. Awkward.", { stress: 2 })],
      ["Pay the house band to back you up", 0.8, W("They lift the whole set and the room feels like a real show.", { money: -40, rep: 2, skill: 1, hype: 2 }), W("They don't know the song and it shows in every bar.", { money: -40, stress: 2 }), { cost: 40 }]
    ] },
    { t: "Bar Money", l: "A bar in {city} will book you for a night. Door split, and the owner offers to pay you in drinks.", min: 18, o: [
      ["Take the door split", 0.55, W("Packed room, full tip jar. You leave with real cash.", { cash: 400, money: 120, fol: 150, hype: 3 }), W("Nine people, one bought a soda. You played for the bartender.", { money: 10, stress: 3 })],
      ["Take the flat fee they offer", 0.85, W("Small but guaranteed. You play, you get paid, no games.", { cash: 120, money: 60, rep: 1 }), W("The owner pays half and says come back next month for free.", { money: 40, stress: 2 })],
      ["Bring your own crowd with a free entry list", 0.6, W("Your people fill the room and the bar wants you back monthly.", { rep: 2, fol: 300, hype: 3 }), W("You beg thirty people to come out. Six show up.", { H: -4, stress: 3 })]
    ] },
    { t: "The Private Gig", l: "Somebody's paying for live music at a party in a big house. Good money, weird crowd.", min: 18, o: [
      ["Take it for the money", 0.65, W("They pay cash and half the party streams your song after.", { money: 600, cash: 300, fol: 100, hype: 1 }), W("They ask you to turn down, then ask you to stop. Half pay.", { money: 200, stress: 3 })],
      ["Take it but play only your own songs", 0.5, W("By the end the owner's friends are asking your name.", { money: 500, fol: 250, fame: 1 }), W("They wanted background music, not a set. The vibe dies.", { money: 200, rep: -1, stress: 2 })],
      ["Pass and use the night to rehearse", 0.75, W("Your live set finally tightens up. The next real show feels easy.", { skill: 2, hype: 1 }), W("You rehearse alone while rent is due. Bad trade.", { stress: 3, H: -3 })]
    ] },
    { t: "Second Stage", l: "A small festival offers you the second stage at noon. The main stage is what everyone comes for.", min: 17, o: [
      ["Play the noon slot like it's a headline", 0.65, W("The crowd that's there gets hooked. A promoter takes your number.", { rep: 2, fol: 600, hype: 3, money: 300 }), W("Noon, sun, empty field. You play to the sound crew.", { stress: 3 })],
      ["Hustle the promoter for a later main stage spot", 0.4, W("You talk him into it. Main stage crowd, real moment.", { fame: 2, fol: 1200, rep: 1 }), W("He moves you to the smallest stage at 1AM instead.", { stress: 4, H: -3 })],
      ["Skip it and shoot a live video that day", 0.75, W("The video looks like a headline show. Better than the slot ever was.", { fol: 900, hype: 2, skill: 1 }), W("Without a crowd the video looks fake, and it shows.", { rep: -1, stress: 2 })]
    ] },
    { t: "Main Stage Offer", l: "A promoter puts you on the main stage at a big festival. Twenty minutes, biggest crowd of your life.", min: 18, if: (C) => C.fame >= 4, o: [
      ["Go all in with a full band and dancers", 0.5, W("Rehearsal pays off. Arrow lifts, crowd roars, clips everywhere.", { money: -800, fame: 4, fol: 4000, hype: 8, rep: 3 }), W("Rehearsal never came together and the crowd feels it.", { money: -800, stress: 6, rep: -2 }), { cost: 800 }],
      ["Play it raw with just you and a loop", 0.7, W("The stripped set makes you the story of the weekend.", { fame: 3, fol: 2500, hype: 5, rep: 3 }), W("The stage is too big for one person and it shows.", { stress: 4, rep: -1 })],
      ["Turn it down and headline a smaller room that night", 0.6, W("A sold-out room where every person knows the words. Yours.", { fame: 2, fol: 1500, hype: 4, cash: 600 }), W("The smaller room is half full and people compare it to the main stage.", { stress: 3 })]
    ] },
    { t: "Monthly Residency", l: "A venue in {city} offers you every second Thursday for three months. Steady work, small room.", min: 18, o: [
      ["Take it and build the room show by show", 0.75, W("By month three it's sold out and the venue wants six more.", { rep: 3, fol: 800, cash: 500, hype: 3 }), W("By month three it's the same twelve people and two work there.", { stress: 3 })],
      ["Take it but invite a different artist every month", 0.65, W("Each night brings a new crowd and they all leave knowing your name.", { fol: 1200, rep: 2, hype: 3 }), W("One guest brings a bigger crowd that leaves before your set.", { H: -3, stress: 2 })],
      ["Pass and only take one-off shows", 0.6, W("Bigger rooms, bigger nights, no Thursdays in a basement.", { fame: 1, money: 400, hype: 2 }), W("Three months, four shows. You lost money on gas.", { stress: 3, money: -100 })]
    ] },
    { t: "Sound Check Fail", l: "Your set is in twenty minutes and the sound system just died. The crowd is already there.", min: 16, o: [
      ["Play acoustic in the middle of the room", 0.65, W("No PA, no lights, two hundred people quiet. It becomes the show people talk about.", { rep: 3, hype: 4, fame: 1 }), W("Nobody can hear past row three and the room empties out.", { stress: 4, rep: -1 })],
      ["Wait and delay the show until the system is fixed", 0.55, W("Forty minutes late but the crowd stays and the room goes off.", { hype: 3, rep: 1, fol: 200 }), W("Two hours late. Half the room leaves and the promoter is furious.", { rep: -2, stress: 4 })],
      ["Cancel and promise a free make-up show", 0.8, W("The free show a month later is packed and people respect the honesty.", { rep: 2, fol: 400, hype: 3, money: -100 }), W("The make-up date lands on a storm night and almost nobody comes.", { stress: 3, H: -2 })]
    ] }
  ]);
})();
