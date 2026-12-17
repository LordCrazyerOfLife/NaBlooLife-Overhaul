/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
      {
        t: L("JEWEL_ROBBERY_RUN_THAT_CHAIN"),
        at: "street",
        gun: 1,
        d: 'A man in a ski mask steps out of an alley, shoves a pistol into your chest and says, "Run that {item}. Now."',
        c: [
          {
            l: L("KID_SOCIAL_HAND_IT_OVER"),
            give: 1,
            ok: "I handed my {item} to a masked gunman. I was shaking for hours.",
          },
          {
            l: L("JEWEL_ROBBERY_GRAB_THE_GUN"),
            p: 0.3,
            h: 1,
            d: 0.15,
            ok: "I grabbed the gun, twisted it out of his hand and he ran off. I kept my {item}.",
            no: "I went for the gun and it went off. He tore my {item} off my neck while I was on the ground.",
          },
          {
            l: L("KID_SOCIAL_RUN_FOR_IT"),
            p: 0.45,
            h: 1,
            d: 0.1,
            ok: "I sprinted into a crowded store and lost him. My {item} is safe.",
            no: "I ran and he fired. He caught up and ripped my {item} away.",
          },
          {
            l: L("MILEV_RESCUESWIMMERS_TALK_HIM_DOWN"),
            p: 0.2,
            ok: "I talked to him calmly until he lost his nerve and walked away. I kept my {item}.",
            no: "He didn't want to talk. He pressed the gun harder and took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_SNATCH_AND_GRAB"),
        at: "street",
        d: "A guy on a scooter rips your {item} right off you and speeds down the sidewalk.",
        c: [
          {
            l: L("JEWEL_ROBBERY_CHASE_HIM_DOWN"),
            p: 0.3,
            h: 1,
            ok: "I chased him two blocks, tackled him off the scooter and took my {item} back.",
            no: "I chased him but tripped hard on the curb. He got away with my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_THROW_SOMETHING_AT_HIM"),
            p: 0.2,
            ok: "I hurled my water bottle and knocked him off the scooter. I got my {item} back.",
            no: "My throw missed by a mile. He disappeared with my {item}.",
          },
          { l: L("MILEV_GENERAL_LET_IT_GO"), give: 1, ok: "A scooter thief snatched my {item} and I just watched him go." },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_RED_LIGHT_AMBUSH"),
        at: "car",
        gun: 1,
        d: "Two men surround your car at a red light. One taps a gun against your window and points at your {item}.",
        c: [
          {
            l: L("JEWEL_ROBBERY_ROLL_DOWN_THE_WINDOW_AND"),
            give: 1,
            ok: "I handed my {item} through the car window to a gunman at a red light.",
          },
          {
            l: L("JEWEL_ROBBERY_FLOOR_IT_THROUGH_THE_LIGHT"),
            p: 0.55,
            h: 1,
            d: 0.1,
            ok: "I floored it through the intersection and left them standing there. I kept my {item}.",
            no: "I floored it and they shot out my back window. I crashed into a pole and they took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_RAM_THEM"),
            p: 0.35,
            h: 1,
            d: 0.1,
            ok: "I swung my door open into one of them and drove off. My {item} stayed with me.",
            no: "I tried to ram them, but they dragged me out of the car and took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_GAS_STATION_STICKUP"),
        at: "car",
        gun: 1,
        d: "You're pumping gas when a car pulls up beside you. A man jumps out with a gun and yells for your {item}.",
        c: [
          { l: L("KID_SOCIAL_HAND_IT_OVER"), give: 1, ok: "I was robbed of my {item} at a gas station." },
          {
            l: L("JEWEL_ROBBERY_SPRAY_HIM_WITH_THE_GAS"),
            p: 0.4,
            h: 1,
            d: 0.08,
            ok: "I sprayed gas in his face and he stumbled back to his car blind. I kept my {item}.",
            no: "I sprayed him, but his partner hit me from behind. They took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_DUCK_BEHIND_THE_PUMP"),
            p: 0.35,
            h: 1,
            d: 0.1,
            ok: L("JEWEL_ROBBERY_I_DUCKED_BEHIND_THE_PUMP"),
            no: "He came around the pump, pistol-whipped me and took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_GARAGE_WELCOME_PARTY"),
        at: "car",
        gun: 1,
        d: "You pull into your garage. Before the door closes, two masked men roll under it with guns drawn. They want your {item}.",
        c: [
          { l: L("PRISON_EVENTS_GIVE_IT_UP"), give: 1, ok: "Two masked men followed me into my garage and took my {item}." },
          {
            l: L("JEWEL_ROBBERY_HIT_THE_REVERSE"),
            p: 0.4,
            h: 1,
            d: 0.12,
            ok: "I slammed it into reverse and they dove out of the way. I got away with my {item}.",
            no: "I hit reverse, but one of them fired into the windshield. They took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_LEAN_ON_THE_HORN"),
            p: 0.3,
            ok: L("JEWEL_ROBBERY_I_LEANED_ON_THE_HORN"),
            no: "Nobody came. They yanked me out of the car and took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_FOLLOWED_FROM_THE_CLUB"),
        at: "club",
        gun: 1,
        d: "A car has been tailing you since you left the club. At your door, three men jump out and one points a gun at your {item}.",
        c: [
          { l: L("KID_SOCIAL_HAND_IT_OVER"), give: 1, ok: "I was followed home from the club and robbed of my {item}." },
          {
            l: L("KID_EVENTS_FIGHT_BACK"),
            p: 0.2,
            h: 1,
            d: 0.2,
            ok: "I swung on the first one and they panicked and ran. I kept my {item}.",
            no: "I swung, but there were three of them. They beat me and took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_RUN_INSIDE_AND_LOCK_THE"),
            p: 0.5,
            h: 1,
            d: 0.06,
            ok: "I got inside and locked the door before they reached me. My {item} is safe.",
            no: "They caught me on the steps and ripped my {item} away.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_FAKE_FAN"),
        at: "street",
        d: "Someone runs up asking for a selfie. While you pose, two of their friends grab you from behind and one pulls a knife. They want your {item}.",
        c: [
          {
            l: "Give them the {item}",
            give: 1,
            ok: "A fake fan set me up and their friends took my {item} at knifepoint.",
          },
          {
            l: L("JEWEL_ROBBERY_ELBOW_THE_GUY_HOLDING_YOU"),
            p: 0.35,
            h: 1,
            d: 0.05,
            ok: "I threw an elbow, broke free and ran. I kept my {item}.",
            no: "I broke free, but the knife caught my arm. They got my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_SCREAM_FOR_HELP"),
            p: 0.4,
            ok: L("JEWEL_ROBBERY_I_SCREAMED_AND_A_CROWD"),
            no: "I screamed, but they were gone in seconds with my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_PARKING_GARAGE_JUMP"),
        at: "car",
        d: 'A man steps out from behind a pillar in the parking garage holding a knife. "Nice {item}," he says. "Take it off."',
        c: [
          {
            l: L("JEWEL_ROBBERY_TAKE_IT_OFF_AND_TOSS"),
            give: 1,
            ok: "A man with a knife took my {item} in a parking garage.",
          },
          {
            l: L("JEWEL_ROBBERY_GET_IN_THE_CAR_AND"),
            p: 0.5,
            ok: "I dove into my car, locked the doors and drove off. My {item} is safe.",
            no: "He got to the door before I could lock it and took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_FIGHT_HIM"),
            p: 0.3,
            h: 1,
            d: 0.08,
            ok: L("JEWEL_ROBBERY_I_FOUGHT_HIM_OFF_WITH"),
            no: "I fought him, but he cut me and took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_BUMP_AND_ROB"),
        at: "car",
        gun: 1,
        d: "An SUV rear-ends you on a quiet road. When you get out to check the damage, the driver walks up with a gun and points at your {item}.",
        c: [
          { l: L("KID_SOCIAL_HAND_IT_OVER"), give: 1, ok: "I was rear-ended on purpose and robbed of my {item}." },
          {
            l: L("JEWEL_ROBBERY_JUMP_BACK_IN_AND_DRIVE"),
            p: 0.45,
            h: 1,
            d: 0.12,
            ok: "I jumped back in my car and peeled off. I kept my {item}.",
            no: "He shot at me as I got in. I stopped and handed over my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_PRETEND_TO_CALL_911"),
            p: 0.25,
            ok: L("JEWEL_ROBBERY_I_YELLED_THAT_THE_COPS"),
            no: "He laughed, slapped the phone away and took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_FAKE_COPS"),
        at: "car",
        d: 'A car with a flashing dash light pulls you over. Two "officers" with no badge numbers say your {item} matches a stolen item report and they need to take it.',
        c: [
          {
            l: L("KID_SOCIAL_HAND_IT_OVER"),
            give: 1,
            ok: 'Two fake cops pulled me over and took my {item} as "evidence".',
          },
          {
            l: L("JEWEL_ROBBERY_ASK_FOR_THEIR_BADGE_NUMBERS"),
            p: 0.45,
            ok: L("JEWEL_ROBBERY_I_ASKED_FOR_BADGE_NUMBERS"),
            no: "They got angry, dragged me out of the car and took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_DRIVE_TO_THE_NEAREST_STATION"),
            p: 0.55,
            ok: L("JEWEL_ROBBERY_I_TOLD_THEM_I_WOULD"),
            no: "They boxed me in and took my {item} anyway.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_RIDESHARE_TRAP"),
        at: "street",
        gun: 1,
        d: 'Your rideshare driver locks the doors and takes a wrong turn. A man in the back row leans forward with a gun and says, "The {item}. Slowly."',
        c: [
          {
            l: L("KID_SOCIAL_HAND_IT_OVER"),
            give: 1,
            ok: "My rideshare was a setup. A gunman in the back seat took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_GRAB_THE_WHEEL"),
            p: 0.3,
            h: 1,
            d: 0.15,
            ok: "I grabbed the wheel and swerved into a curb. I jumped out and ran with my {item}.",
            no: "I grabbed the wheel and we crashed. They took my {item} while I was dazed.",
          },
          {
            l: L("JEWEL_ROBBERY_JUMP_OUT_AT_THE_NEXT"),
            p: 0.4,
            h: 1,
            d: 0.05,
            ok: "I unlocked the door at a red light and rolled out. My {item} came with me.",
            no: "He caught my collar as I tried to jump and ripped my {item} off.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_LEAVING_THE_JEWELER"),
        at: "street",
        d: "You notice the same two men who were outside the jeweler are still following you, three blocks later. They are closing in on you and your {item}.",
        c: [
          {
            l: L("JEWEL_ROBBERY_DUCK_INTO_A_BUSY_RESTAURANT"),
            p: 0.7,
            ok: "I ducked into a packed restaurant and waited until they left. My {item} is safe.",
            no: "They waited outside and jumped me when I left. They took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_TURN_AND_CONFRONT_THEM"),
            p: 0.3,
            h: 1,
            d: 0.05,
            ok: L("JEWEL_ROBBERY_I_TURNED_AND_SQUARED_UP"),
            no: "I confronted them and got knocked down. They took my {item}.",
          },
          {
            l: "Hand them the {item} before it gets ugly",
            give: 1,
            ok: "I gave two men who were following me my {item} before it got ugly.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_ATM_AMBUSH"),
        at: "street",
        gun: 1,
        d: 'You\'re at an ATM late at night when a gun presses into your back. "Card, cash and that {item}," a voice says.',
        c: [
          {
            l: L("JEWEL_ROBBERY_GIVE_HIM_EVERYTHING"),
            give: 1,
            cash: 0.02,
            ok: "I was robbed at an ATM. He took my cash and my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_SPIN_AROUND_AND_FIGHT"),
            p: 0.25,
            h: 1,
            d: 0.2,
            ok: L("JEWEL_ROBBERY_I_SPUN_AND_KNOCKED_THE"),
            no: "I spun around and he fired. He took my {item} and ran.",
          },
          {
            l: L("JEWEL_ROBBERY_OFFER_ONLY_THE_CASH"),
            p: 0.35,
            cash: 0.02,
            ok: "I handed over my cash and he ran before noticing my {item}.",
            no: "He took the cash and then ripped my {item} off too.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_DINNER_INTERRUPTED"),
        at: "club",
        gun: 1,
        d: "Masked men burst into the restaurant you're eating at. One of them walks straight to your table and points at your {item}.",
        c: [
          {
            l: L("KID_SOCIAL_HAND_IT_OVER"),
            give: 1,
            ok: "Masked men robbed the restaurant I was eating at and took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_FLIP_THE_TABLE_ON_HIM"),
            p: 0.3,
            h: 1,
            d: 0.15,
            ok: "I flipped the table into him and the whole crew fled. I kept my {item}.",
            no: "I flipped the table but his partner shot at me. They took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_SLIP_IT_INTO_YOUR_FOOD"),
            p: 0.35,
            ok: "I slipped my {item} into my soup and swore I wasn't wearing any. They moved on.",
            no: "He saw me hide it and fished my {item} right out of the bowl.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_NIGHTCLUB_BATHROOM"),
        at: "club",
        d: "Two men follow you into the club bathroom and block the door. One flicks open a knife and nods at your {item}.",
        c: [
          { l: L("JEWEL_ROBBERY_GIVE_IT_TO_THEM"), give: 1, ok: "Two men cornered me in a club bathroom and took my {item}." },
          {
            l: L("JEWEL_ROBBERY_FIGHT_YOUR_WAY_OUT"),
            p: 0.3,
            h: 1,
            d: 0.08,
            ok: L("JEWEL_ROBBERY_I_FOUGHT_MY_WAY_TO"),
            no: "I fought, but the knife caught me. They left with my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_YELL_FOR_SECURITY"),
            p: 0.4,
            ok: L("JEWEL_ROBBERY_I_YELLED_FOR_SECURITY_AND"),
            no: "The music was too loud. Nobody heard me and they took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_ROOM_SERVICE"),
        at: "home",
        gun: 1,
        d: 'There\'s a knock on your hotel room door. "Room service." When you open it, a man pushes in with a gun and goes straight for your {item}.',
        c: [
          {
            l: L("KID_SOCIAL_HAND_IT_OVER"),
            give: 1,
            ok: "A fake room service waiter robbed me of my {item} in my hotel room.",
          },
          {
            l: L("JEWEL_ROBBERY_SLAM_THE_DOOR_ON_HIS"),
            p: 0.35,
            h: 1,
            d: 0.1,
            ok: "I slammed the door on his gun arm and he ran down the hall. I kept my {item}.",
            no: "I slammed the door, but he forced it open and took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_LOCK_YOURSELF_IN_THE_BATHROOM"),
            p: 0.5,
            ok: "I locked myself in the bathroom with my {item} and called the front desk. He fled.",
            no: "He kicked in the bathroom door and took my {item}.",
          },
        ],
      },
      {
        t: L("DANGER_EVENTS_HOME_INVASION"),
        at: "home",
        gun: 1,
        n: 3,
        d: "You wake up to a flashlight in your face. Three masked men are standing over your bed with guns. They want all your jewelry: {item}.",
        c: [
          {
            l: L("JEWEL_ROBBERY_SHOW_THEM_WHERE_IT_IS"),
            give: 1,
            ok: "Masked men broke into my home at night and took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_GRAB_THE_GUN_UNDER_YOUR"),
            p: 0.3,
            h: 1,
            d: 0.2,
            ok: L("JEWEL_ROBBERY_I_PULLED_OUT_MY_GUN"),
            no: "I reached for my gun and they opened fire. They left with my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_HIT_THE_PANIC_BUTTON"),
            p: 0.45,
            ok: L("JEWEL_ROBBERY_I_HIT_THE_PANIC_BUTTON"),
            no: "The alarm went off, but they grabbed my {item} on the way out.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_SAFE_CRACKERS"),
        at: "home",
        n: 3,
        d: "You come home early and hear drilling. Two burglars are cracking your safe, where you keep your {item}.",
        c: [
          {
            l: L("JEWEL_ROBBERY_SNEAK_OUT_AND_CALL_THE"),
            p: 0.45,
            ok: "I called the police and they caught two burglars at my safe. My {item} is safe.",
            no: "They heard the sirens and were gone with my {item} before the police arrived.",
          },
          {
            l: L("JEWEL_ROBBERY_CHARGE_IN_YELLING"),
            p: 0.35,
            h: 1,
            d: 0.08,
            ok: L("JEWEL_ROBBERY_I_CHARGED_IN_YELLING_AND"),
            no: "I charged in and one hit me with the drill. They took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_HIDE_UNTIL_THEY_LEAVE"),
            give: 1,
            ok: "I hid while burglars cracked my safe and took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_SPECIAL_DELIVERY"),
        at: "home",
        gun: 1,
        d: "A delivery driver needs a signature. When you open the door, he pushes inside, pulls a gun and grabs at your {item}.",
        c: [
          {
            l: L("JEWEL_ROBBERY_LET_HIM_TAKE_IT"),
            give: 1,
            ok: "A fake delivery driver forced his way in and took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_SHOVE_HIM_BACK_OUT_THE"),
            p: 0.35,
            h: 1,
            d: 0.1,
            ok: "I shoved him back outside and bolted the door. I kept my {item}.",
            no: "I shoved him, but he caught himself and fired. He took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_SIC_YOUR_DOG_ON_HIM"),
            p: 0.5,
            ok: L("JEWEL_ROBBERY_MY_DOG_WENT_FOR_HIS"),
            no: "My dog just wagged its tail. He took my {item}.",
            pet: 1,
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_INSIDE_JOB"),
        at: "after",
        n: 2,
        d: "You come back from a trip to find your bedroom tossed. Only your {item} is missing. Whoever did it knew exactly where to look.",
        c: [
          {
            l: L("WORK_EVENTS_CALL_THE_POLICE"),
            p: 0.2,
            ok: "The police traced my stolen {item} to a pawn shop and got it back.",
            no: "The police took a report, but my {item} was never found.",
          },
          {
            l: L("JEWEL_ROBBERY_HIRE_A_PRIVATE_INVESTIGATOR"),
            p: 0.45,
            cost: 0.1,
            ok: "A private investigator found out my housekeeper set it up. I got my {item} back.",
            no: "The private investigator came up empty. My {item} is gone.",
          },
          { l: L("MILEV_GENERAL_LET_IT_GO"), give: 1, ok: "Someone I trusted stole my {item}. I never found out who." },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_POOL_PARTY_THIEF"),
        at: "after",
        d: "After your house party, your {item} is gone from the bathroom counter. Somebody at the party took it.",
        c: [
          {
            l: L("JEWEL_ROBBERY_CHECK_THE_SECURITY_CAMERAS"),
            p: 0.5,
            ok: "The cameras caught a guest pocketing my {item}. I got it back.",
            no: "The camera was pointed the wrong way. My {item} is gone.",
          },
          {
            l: L("JEWEL_ROBBERY_CALL_EVERYONE_AND_ACCUSE_THEM"),
            p: 0.25,
            ok: "One guest cracked and returned my {item}.",
            no: "I accused everybody and lost some friends. My {item} never turned up.",
          },
          { l: L("MILEV_GENERAL_LET_IT_GO"), give: 1, ok: "A guest at my party stole my {item}." },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_SMASH_AND_GRAB"),
        at: "home",
        n: 2,
        d: "You hear glass shatter downstairs. Someone threw a brick through your window and is grabbing your {item} from the display case.",
        c: [
          {
            l: L("JEWEL_ROBBERY_GO_DOWNSTAIRS_AND_FIGHT"),
            p: 0.35,
            h: 1,
            d: 0.08,
            ok: L("JEWEL_ROBBERY_I_RAN_DOWNSTAIRS_AND_CHASED"),
            no: "I ran downstairs and took a fist to the face. He got away with my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_STAY_UPSTAIRS_AND_CALL_911"),
            p: 0.3,
            ok: "The police arrived fast and caught him in the yard with my {item}.",
            no: "By the time the police came, he was gone with my {item}.",
          },
          { l: L("JEWEL_ROBBERY_LET_HIM_TAKE_IT"), give: 1, ok: "A burglar smashed my window and took my {item}." },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_POWER_CUT"),
        at: "home",
        gun: 1,
        d: 'The power goes out. A moment later, flashlights sweep across your living room and a voice says, "We know about the {item}. Where is it?"',
        c: [
          { l: L("JEWEL_ROBBERY_TELL_THEM_WHERE_IT_IS"), give: 1, ok: "Robbers cut my power and took my {item}." },
          {
            l: L("JEWEL_ROBBERY_SAY_YOU_SOLD_IT"),
            p: 0.3,
            ok: L("JEWEL_ROBBERY_I_SWORE_I_SOLD_IT"),
            no: "They didn't believe me and found my {item} in ten minutes.",
          },
          {
            l: L("JEWEL_ROBBERY_FIGHT_IN_THE_DARK"),
            p: 0.3,
            h: 1,
            d: 0.15,
            ok: L("JEWEL_ROBBERY_I_KNEW_MY_HOUSE_IN"),
            no: "I swung in the dark and got shot at. They left with my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_SOCIAL_MEDIA_FLEX"),
        at: "street",
        gun: 1,
        d: "Your last post showed off your {item}. Now a crew that tracked the location in the photo has you cornered outside your building.",
        c: [
          {
            l: L("KID_SOCIAL_HAND_IT_OVER"),
            give: 1,
            ok: "A crew tracked me down from my social media post and took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_RUN_FOR_THE_LOBBY"),
            p: 0.5,
            h: 1,
            d: 0.08,
            ok: L("JEWEL_ROBBERY_I_SPRINTED_INTO_THE_LOBBY"),
            no: "They caught me at the door and ripped my {item} away.",
          },
          {
            l: L("KID_EVENTS_FIGHT_BACK"),
            p: 0.25,
            h: 1,
            d: 0.15,
            ok: L("JEWEL_ROBBERY_I_FOUGHT_BACK_HARD_AND"),
            no: "There were too many of them. They took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_PICKPOCKET_PRO"),
        at: "after",
        d: "At home you realize your {item} is gone. You remember the stranger who bumped into you on the subway.",
        c: [
          {
            l: L("JEWEL_ROBBERY_REPORT_IT_TO_THE_TRANSIT"),
            p: 0.25,
            ok: "Transit police caught a pickpocket with my {item}.",
            no: "The transit police never found my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_SEARCH_PAWN_SHOPS_YOURSELF"),
            p: 0.3,
            cost: 0.05,
            ok: "I found my {item} in a pawn shop window and bought it back.",
            no: L("JEWEL_ROBBERY_I_SEARCHED_EVERY_PAWN_SHOP"),
          },
          { l: L("MILEV_GENERAL_LET_IT_GO"), give: 1, ok: "A pickpocket stole my {item} on the subway." },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_HOSTAGE_IN_THE_KITCHEN"),
        at: "hostage",
        gun: 1,
        n: 3,
        d: 'You walk into the kitchen and freeze. A masked man has a gun to {who}\'s head. "All the jewelry," he says. "Or your {rel} dies." He means your {item}.',
        c: [
          {
            l: L("JEWEL_ROBBERY_GIVE_HIM_EVERYTHING"),
            give: 1,
            ok: "A gunman held my {rel} {who} hostage in our kitchen. I gave him my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_RUSH_HIM"),
            p: 0.35,
            h: 1,
            k: 0.7,
            d: 0.1,
            ok: "I rushed him and tackled him to the floor. {who} is safe.",
            no: "I rushed him and he fired. He ran off with my {item}.",
          },
          {
            l: "Signal {who} to drop",
            p: 0.4,
            k: 0.6,
            ok: "{who} dropped to the floor and I hit him with a pan. He was knocked out cold.",
            no: "{who} hesitated. He panicked, fired and ran with my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_RANSOM_CALL"),
        at: "hostage",
        n: 2,
        d: "Your phone rings. A distorted voice says they have {who}. You hear your {rel} crying in the background. The ransom is your {item}, dropped at the train station at midnight.",
        c: [
          {
            l: L("JEWEL_ROBBERY_DROP_OFF_THE_JEWELRY"),
            give: 1,
            ok: "Kidnappers took my {rel} {who}. I paid the ransom with my {item} and {he} came home safe.",
          },
          {
            l: L("LIFE_AND_REFUSE_TO_PAY"),
            keep: 1,
            p: 0.25,
            k: 0.8,
            ok: "I refused to pay. Two days later {who} escaped and walked home.",
            no: L("JEWEL_ROBBERY_I_REFUSED_TO_PAY_THE"),
          },
          {
            l: L("JEWEL_ROBBERY_CALL_THE_FBI"),
            keep: 1,
            p: 0.55,
            k: 0.6,
            ok: "The FBI traced the call and rescued {who}. The kidnappers were arrested.",
            no: L("JEWEL_ROBBERY_THE_KIDNAPPERS_SPOTTED_THE_AGENTS"),
          },
          {
            l: L("JEWEL_ROBBERY_TRACK_THE_PHONE_YOURSELF"),
            p: 0.3,
            h: 1,
            k: 0.7,
            d: 0.1,
            ok: "I tracked the phone to a warehouse and got {who} out myself.",
            no: L("JEWEL_ROBBERY_I_FOUND_THE_WAREHOUSE_BUT"),
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_CARJACKED_WITH_FAMILY"),
        at: "hostage",
        gun: 1,
        carOnly: 1,
        d: 'Two men yank open your car doors at a stoplight. One holds a gun to {who}\'s head in the passenger seat. "The {item}, now."',
        c: [
          { l: L("KID_SOCIAL_HAND_IT_OVER"), give: 1, ok: "Carjackers held a gun to my {rel} {who} and took my {item}." },
          {
            l: L("MILEV_DELTA_FLOOR_IT"),
            p: 0.35,
            k: 0.6,
            h: 1,
            d: 0.08,
            ok: "I floored it and threw them off the car. {who} is shaken but safe.",
            no: L("JEWEL_ROBBERY_I_FLOORED_IT_AND_HE"),
          },
          {
            l: "Beg them to let {who} go",
            p: 0.3,
            k: 0.3,
            ok: "I begged and they let {who} out before running off. They didn't get my {item}.",
            no: "They didn't care. They took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_RESTAURANT_GRAB"),
        at: "hostage",
        gun: 1,
        d: 'At dinner, a man grabs {who} from the table, puts a gun to {his} neck and backs toward the door. "The {item} or I take {him} with me."',
        c: [
          {
            l: "Throw him the {item}",
            give: 1,
            ok: "A man grabbed my {rel} {who} at dinner. I threw him my {item} and he let {him} go.",
          },
          {
            l: L("JEWEL_ROBBERY_LUNGE_AT_HIM"),
            p: 0.3,
            k: 0.65,
            h: 1,
            d: 0.1,
            ok: "I lunged at him and the whole restaurant piled on. {who} is safe.",
            no: L("JEWEL_ROBBERY_I_LUNGED_AND_HE_FIRED"),
          },
          {
            l: L("JEWEL_ROBBERY_STALL_UNTIL_THE_POLICE_ARRIVE"),
            keep: 1,
            p: 0.45,
            k: 0.5,
            ok: L("JEWEL_ROBBERY_I_STALLED_HIM_UNTIL_THE"),
            no: L("JEWEL_ROBBERY_HE_HEARD_THE_SIRENS_AND"),
          },
        ],
      },
      {
        t: L("FAMILY_EVENTS_VIDEO_CALL"),
        at: "hostage",
        n: 2,
        d: 'A video call comes in from an unknown number. {who} is tied to a chair. A man steps into frame: "Leave the {item} in the dumpster behind the mall in one hour."',
        c: [
          {
            l: L("JEWEL_ROBBERY_LEAVE_THE_JEWELRY"),
            give: 1,
            ok: "Kidnappers held my {rel} {who} on a video call. I left my {item} in a dumpster and {he} was released.",
          },
          {
            l: L("JEWEL_ROBBERY_LEAVE_FAKES_INSTEAD"),
            keep: 1,
            p: 0.3,
            k: 0.7,
            ok: "I left fake jewelry. By the time they noticed, the police had found {who}.",
            no: L("JEWEL_ROBBERY_THEY_CHECKED_THE_JEWELRY_ON"),
          },
          {
            l: L("WORK_EVENTS_CALL_THE_POLICE"),
            p: 0.5,
            keep: 1,
            p: 0.6,
            ok: "The police staked out the dumpster and grabbed the kidnapper. {who} was found safe.",
            no: L("JEWEL_ROBBERY_THE_KIDNAPPER_SPOTTED_AN_UNMARKED"),
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_SNATCHED_OUTSIDE"),
        at: "hostage",
        gun: 1,
        d: 'A van screeches up as {who} walks to the car. Two men drag your {rel} inside and one points a gun at you. "Toss the {item} in the van and nobody gets hurt."',
        c: [
          {
            l: L("JEWEL_ROBBERY_TOSS_IT_IN"),
            give: 1,
            ok: "Men in a van grabbed my {rel} {who}. I gave them my {item} and they pushed {him} out.",
          },
          {
            l: L("JEWEL_ROBBERY_JUMP_INTO_THE_VAN"),
            p: 0.3,
            h: 1,
            k: 0.6,
            d: 0.15,
            ok: "I jumped in after {who} and fought them until they threw us both out.",
            no: "I jumped in and they shot at me. They drove off with my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_GET_THE_PLATE_NUMBER"),
            keep: 1,
            p: 0.4,
            k: 0.55,
            ok: "I memorized the plate. The police pulled them over a mile away and freed {who}.",
            no: L("JEWEL_ROBBERY_THE_POLICE_FOUND_THE_VAN"),
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_FAMILY_DINNER_RAID"),
        at: "hostage",
        gun: 1,
        n: 3,
        d: 'Masked men kick in the door during family dinner. One drags {who} out of {his} chair and holds a gun to {him}. "Every piece of jewelry in the house," he says. That means your {item}.',
        c: [
          {
            l: L("JEWEL_ROBBERY_GIVE_THEM_ALL_OF_IT"),
            give: 1,
            ok: "Masked men held my {rel} {who} at gunpoint during dinner. I gave them my {item}.",
          },
          {
            l: L("KID_EVENTS_FIGHT_BACK"),
            p: 0.3,
            h: 1,
            k: 0.6,
            d: 0.15,
            ok: L("JEWEL_ROBBERY_I_FOUGHT_BACK_AND_THE"),
            no: L("JEWEL_ROBBERY_I_FOUGHT_BACK_AND_SHOTS"),
          },
          {
            l: L("JEWEL_ROBBERY_OFFER_CASH_INSTEAD"),
            p: 0.4,
            k: 0.3,
            cash: 0.1,
            ok: "I offered them all my cash and they took it and left. They never got my {item}.",
            no: "They took the cash and my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_PARTY_CRASHERS"),
        at: "hostage",
        gun: 1,
        d: 'Gunmen crash a party you\'re at. One grabs {who} by the hair and points at you. "We saw the {item} on your page. Hand it over or say goodbye."',
        c: [
          {
            l: L("KID_SOCIAL_HAND_IT_OVER"),
            give: 1,
            ok: "Gunmen crashed a party and held my {rel} {who} hostage until I gave them my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_RUSH_HIM"),
            p: 0.3,
            h: 1,
            k: 0.65,
            d: 0.1,
            ok: "I rushed him and guests helped pin him down. {who} is safe.",
            no: L("JEWEL_ROBBERY_I_RUSHED_HIM_AND_HE"),
          },
          {
            l: L("JEWEL_ROBBERY_OFFER_YOURSELF_INSTEAD"),
            p: 0.4,
            h: 1,
            k: 0.3,
            d: 0.1,
            ok: "I offered myself instead. In the swap {who} got away and the police caught him outside.",
            no: "He laughed, shoved me down and took my {item}.",
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_HOME_HOSTAGE_STANDOFF"),
        at: "hostage",
        gun: 1,
        n: 3,
        d: 'You come home to find the front door open. A man holds {who} at gunpoint in the living room. "Open the safe with your {item} in it or I pull the trigger."',
        c: [
          {
            l: L("JEWEL_ROBBERY_OPEN_THE_SAFE"),
            give: 1,
            ok: "A gunman held my {rel} {who} hostage in our living room until I opened the safe. He took my {item}.",
          },
          {
            l: L("JEWEL_ROBBERY_PRETEND_TO_FORGET_THE_CODE"),
            keep: 1,
            p: 0.3,
            k: 0.6,
            ok: L("JEWEL_ROBBERY_I_STALLED_WITH_THE_WRONG"),
            no: L("JEWEL_ROBBERY_HE_LOST_HIS_PATIENCE"),
          },
          {
            l: L("JEWEL_ROBBERY_GRAB_A_WEAPON_AND_FIGHT"),
            p: 0.3,
            h: 1,
            k: 0.6,
            d: 0.15,
            ok: L("JEWEL_ROBBERY_I_GRABBED_A_LAMP_AND"),
            no: L("JEWEL_ROBBERY_HE_SAW_ME_REACH_FOR"),
          },
        ],
      },
      {
        t: L("JEWEL_ROBBERY_KIDNAPPED_ABROAD"),
        at: "hostage",
        n: 2,
        d: "On vacation, {who} goes missing. A note slipped under your hotel door says your {rel} will be returned in exchange for your {item}.",
        c: [
          {
            l: L("JEWEL_ROBBERY_MAKE_THE_TRADE"),
            give: 1,
            ok: "My {rel} {who} was kidnapped on vacation. I traded my {item} for {his} life.",
          },
          {
            l: L("JEWEL_ROBBERY_GO_TO_THE_LOCAL_POLICE"),
            keep: 1,
            p: 0.35,
            k: 0.6,
            ok: "The local police found {who} in a rented villa and arrested the kidnappers.",
            no: L("JEWEL_ROBBERY_THE_LOCAL_POLICE_WERE_IN"),
          },
          {
            l: L("JEWEL_ROBBERY_HIRE_A_RESCUE_TEAM"),
            keep: 1,
            p: 0.6,
            k: 0.5,
            cost: 0.15,
            ok: "A private rescue team got {who} out in the middle of the night.",
            no: L("JEWEL_ROBBERY_THE_RESCUE_WENT_WRONG"),
          },
        ],
      },
    ],
    t = (e) => (e * goodsLvl("jewel")) / 5,
    o = () => (state.jewelry || []).filter((e) => e.claim >= t(2e4) && !(e.fake && e.known)),
    a = () => [
      ...(state.lovers || [])
        .filter((e) => !e.dead && e.main)
        .map((e) => ({
          p: e,
          kind: "lover",
          name: `${e.first} ${e.last}`,
          first: e.first,
          title: loverTitle(e),
          age: loverAge(e),
          g: e.g,
        })),
      ...(state.family || [])
        .filter((e) => "child" === e.kind && !e.dead && !e.away && relAge(e) >= 3)
        .map((e) => ({
          p: e,
          kind: "child",
          name: `${e.first} ${e.last}`,
          first: e.first,
          title: relTitle(e),
          age: relAge(e),
          g: e.g,
        })),
      ...(state.parents || [])
        .filter((e) => !e.dead)
        .map((e) => ({
          p: e,
          kind: "parent",
          name: `${e.first} ${SURNAME}`,
          first: e.first,
          title: e.role,
          age: e.ageAtBirth + state.age,
          g: e.gender,
        })),
    ],
    n = (e) =>
      ("hostage" !== e.at || a().length) &&
      ((!e.carOnly && "car" !== e.at) || (state.cars || []).length) &&
      ("club" !== e.at || state.age >= 18);
  function i(i) {
    if (((i ||= pickR(e.filter(n))), !i || !n(i))) return;
    const h = (function (e) {
      const t = o().sort((e, t) => t.claim - e.claim);
      return e > 1 ? t.slice(0, e) : [t[chance(0.6) ? 0 : rint(0, Math.min(2, t.length - 1))]];
    })(i.n || 1).filter(Boolean);
    if (!h.length) return;
    const r = "hostage" === i.at ? pickR(a()) : null,
      d = r && "f" === r.g ? "she" : "he",
      s = r && "f" === r.g ? "her" : "him",
      m = h.map((e) => JEWELRY.lc(e)),
      l = m.length > 1 ? m.slice(0, -1).join(", ") + " and " + m.at(-1) : m[0],
      u = (e) =>
        e
          .replace(/\{item\}/g, l)
          .replace(/\{who\}/g, r ? r.first : "")
          .replace(/\{rel\}/g, r ? r.title.toLowerCase() : "")
          .replace(/\{he\}/g, d)
          .replace(/\{him\}/g, s)
          .replace(/\{his\}/g, "her" === s ? "her" : "his"),
      y = h.reduce((e, t) => e + t.claim, 0);
    "after" === i.at && h.forEach(JEWELRY.lose),
      i.gun && crimeSnd(FL_I18N.L("WAR_AND_GUNSHOT")),
      jCard({
        tag: "hostage" === i.at ? FL_I18N.L("JEWEL_ROBBERY_HOSTAGE") : FL_I18N.L("JEWEL_ROBBERY_ROBBERY"),
        iconSrc: JEWELRY.itemImg(h[0]),
        title: i.t,
        surprise: !0,
        lead: `${u(i.d)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        rows: [
          [h.length > 1 ? FL_I18N.L("JEWEL_ROBBERY_TARGETS") : FL_I18N.L("MAFIA_TARGET"), h.map((e) => e.name).join(", ")],
          ...(r ? [[FL_I18N.L("JEWEL_ROBBERY_HOSTAGE"), `${r.name} (${r.title})`]] : []),
        ],
        choices: i.c
          .filter((e) => !e.pet || (state.pets || []).length)
          .map((e) => [
            u(e.l),
            () =>
              (function (e, o, a, n, i, h) {
                const r = "after" === e.at,
                  d = o.cost ? Math.round(h * o.cost) : 0,
                  s = o.cash ? Math.min(state.money, Math.round(Math.max(t(500), state.money * o.cash))) : 0;
                let m = !1;
                d && (state.money < d ? (m = !0) : ((state.money -= d), renderStats()));
                const l = !o.give && !m && chance(o.p ?? 1);
                let u = m ? FL_I18N.L("JEWEL_ROBBERY_I_COULDN_T_COME_UP") + i(o.no) : i(l || o.give ? o.ok : o.no),
                  y = l
                    ? r
                      ? FL_I18N.L("ACCOUNT_SECURITY_RECOVERED")
                      : L("LIFE_AND_CLOSE_CALL")
                    : o.give
                      ? r
                        ? FL_I18N.L("SOCIAL_ACCOUNTS_GONE")
                        : FL_I18N.L("JEWEL_ROBBERY_ROBBED")
                      : L("JEWEL_ROBBERY_IT_WENT_WRONG");
                s && ((state.money = Math.max(0, state.money - s)), renderStats());
                const c = !l && !o.keep;
                r && l && a.forEach((e) => state.jewelry.push(e));
                !r && c && a.forEach(JEWELRY.lose);
                c && (state.stats.Happiness = clamp(state.stats.Happiness - rint(4, 10)));
                let p = !1,
                  g = !1;
                l ||
                  o.give ||
                  m ||
                  ((e.gun || o.d) && crimeSnd(FL_I18N.L("WAR_AND_GUNSHOT")),
                  n && o.k && chance(o.k)
                    ? ((p = !0), (u += FL_I18N.L("JEWEL_ROBBERY_WAS_KILLED", { FIRST: n.first })))
                    : n && o.k && (u += FL_I18N.L("JEWEL_ROBBERY_SURVIVED_BUT_BARELY", { FIRST: n.first })),
                  o.h &&
                    (hurt(),
                    (state.stats.Health = clamp(state.stats.Health - rint(15, 35))),
                    renderStats(),
                    state.stats.Health <= 0) &&
                    (g = !0),
                  o.d && chance(o.d) && (g = !0));
                c &&
                  a.some((e) => e.fake) &&
                  ((u += FL_I18N.L("JEWEL_ROBBERY_THE_JOKE_S_ON_THEM")), a.forEach((e) => (e.known = !0)));
                say(u),
                  renderStats(),
                  p &&
                    ((state.stats.Happiness = clamp(state.stats.Happiness - rint(20, 35))),
                    (function (e) {
                      const t = e.p;
                      if (((t.dead = !0), (t.diedAt = state.age), "lover" === e.kind)) {
                        const e = state.lovers.indexOf(t);
                        e >= 0 && state.lovers.splice(e, 1),
                          state.spouse &&
                            (state.spouse === t ||
                              (state.spouse.first === t.first && state.spouse.last === t.last)) &&
                            (state.spouse.dead = !0);
                      } else t.diedAge = e.age;
                      deathQueue.push({
                        name: e.name,
                        title: e.title,
                        age: e.age,
                        look: t.look,
                        g: e.g,
                        rel: t.rel ?? 50,
                        parent: "parent" === e.kind,
                        p: "lover" === e.kind ? null : t,
                        murdered: !0,
                      }),
                        setTimeout(showDeaths, 1200);
                    })(n));
                if (g)
                  return setTimeout(
                    () => die(e.gun ? L("JEWEL_ROBBERY_A_GUNSHOT_WOUND_DURING_A") : L("JEWEL_ROBBERY_INJURIES_FROM_A_ROBBERY")),
                    500,
                  );
                notice(p ? FL_I18N.L("JEWEL_ROBBERY_TRAGEDY") : y, toYou(u), null, !0);
              })(i, e, h, r, u, y),
          ]),
      });
  }
  ageBtnEl.addEventListener("click", () => {
    if (state.dead || state.prison || state.age < 16 || isOldEra()) return;
    const a = o();
    if (!a.length || state.age < (state.jrobNext ?? 0)) return;
    if (!chance(a.some((e) => e.claim >= t(1e6)) ? 0.07 : 0.04)) return;
    state.jrobNext = state.age + rint(3, 7);
    const h = (state.jrobSeen ||= []),
      r = e.filter((e) => n(e) && !h.includes(e.t)),
      d = pickR(r.length ? r : e.filter(n));
    d && (r.length || (h.length = 0), h.push(d.t), queueRoll(() => i(d), !0));
  }),
    (window.JEWEL_ROBBERY = { robbery: i, EVENTS: e });
})();
