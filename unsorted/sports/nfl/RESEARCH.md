# NFL Research — for a Free Life career mode

Research date: **December 2, 2026**. Everything below is checked against live sources (listed in §11)
unless explicitly marked **(approx.)**. The goal is a design reference, not a wiki dump: each section
ends with the numbers a career mode actually needs.

What is **not** repeated here (already covered in `sports/nfl/README.md` and `sports/nfl/nfl-data.json`):
the 32 teams, the 8 divisions, colors/logos, and the Super Bowl I–LX list. Read those first.

---

## 1. The season, the playoffs, the tiebreakers

### 1.1 League shape

- 32 teams, two conferences (**AFC**, **NFC**), four divisions of four in each.
- 18-week regular season, **17 games per team, 1 bye week**, **272 total games** (32 × 17 ÷ 2).
- 2026 season (107th): started **Wednesday, Sept 9, 2026** with the Kickoff Game (Seattle beat New
  England, a rematch of Super Bowl LX), ends **Sunday, Jan 10, 2027**. Playoffs open **Jan 16**.
  **Super Bowl LXI: Feb 14, 2027, SoFi Stadium, Inglewood, CA.**
- A Wednesday opener is new — the league moved it to avoid clashing with the Melbourne game.

**The 17 opponents** (this formula is stable and worth hard-coding):

| Slots | Opponent |
|---|---|
| 6 | Your division, home and away |
| 4 | One whole division in your conference (rotates every 3 years) |
| 4 | One whole division in the other conference (rotates every 4 years) |
| 2 | Same-conference teams that finished in the same place as you last year |
| 1 | Extra interconference game (the "17th game"), matched by prior-year standing |

### 1.2 How a game works (needed for minigames)

- 4 downs to gain 10 yards. 15-minute quarters, 2-minute warning, 3 timeouts per half.
- TD = 6, then **1 (XP kick from the 15 → 33-yard kick)** or **2 (two-point try from the 2)**.
  FG = 3. Safety = 2. A safety also gives the scoring team the ball.
- Kickoff from the 35 with the "dynamic kickoff" formation (2024 rule). Touchback = **30-yard line**.
  In 2026, if a kickoff is moved to the 50 by penalties, the touchback goes to the **20**.
- **Overtime:** 10 minutes. Regular season: both teams get a possession *unless* the first drive ends
  in a touchdown (then it's over). Postseason: **both teams are guaranteed a possession** (2022 rule).
  A regular-season game can end in a tie.
- 2026 added a "three strikes" rule: three of five dangerous penalties (hip-drop tackle, horse-collar,
  launching, hit on a defenseless player, blindside block) = one-game suspension.
- Onside kicks are legal **at any time by either team** again (2026 change).

### 1.3 Playoffs — 14 teams

Seven per conference since 2020. Four division winners are seeded **1–4** by record, three wild cards
**5–7**.

```
Wild Card    #1 bye
             #2 vs #7
             #3 vs #6
             #4 vs #5
Divisional   #1 vs lowest remaining
             the other two survivors
Conf. Champ  AFC and NFC finals at the higher seed
Super Bowl   neutral site
```

- Single elimination in every round — the NFL is the only Big Four league that does this.
- The bracket is **fixed after the wild card round**: no reseeding, #1 always gets the lowest survivor.
- 2026 rounds: Wild Card Jan 16–18, Divisional Jan 23–24, Conference Jan 31, Super Bowl LXI Feb 14.

### 1.4 Tiebreakers (exact order)

**Within a division:**

1. Head-to-head record
2. Division record
3. Record in common games
4. Conference record
5. Strength of victory (win% of teams you beat)
6. Strength of schedule (win% of all your opponents)
7. Best combined conference ranking in points scored + points allowed
8. Best combined league ranking in points scored + points allowed
9. Net points in common games
10. Net points in all games
11. Net touchdowns in all games
12. Coin toss

**For wild cards / seeding across divisions:** first eliminate all but the top club in each division
using the list above, then:

1. Head-to-head sweep (only if one club beat all the others)
2. Conference record
3. Common games (minimum four)
4. Strength of victory
5. Strength of schedule
6. Combined conference ranking, points scored + allowed
7. Combined league ranking, points scored + allowed
8. Net points in common games
9. Net points in all games
10. Net touchdowns in all games
11. Coin toss

**Design note:** you do not need all of it. Implement (1) record, (2) head-to-head, (3) division
record, (4) conference record, (5) point differential, (6) coin flip. That covers ~99% of cases and
matches how players expect it to feel.

---

## 2. Positions and what actually matters

### 2.1 The 53-man position map

| Unit | Positions | Typical count |
|---|---|---|
| Offense (25) | QB, RB, FB, WR, TE, LT, LG, C, RG, RT | QB 2–3, RB 3–4, FB 0–1, WR 5–6, TE 3–4, OL 8–10 |
| Defense (25) | EDGE, DT/NT, LB (MIKE/WILL/SAM), CB, NB, S (FS/SS) | DL 8–10, LB 5–6, CB 5–6, S 4–5 |
| Special (3) | K, P, LS | exactly 3 |

Personnel labels you will see in events: **11** (1 RB, 1 TE, 3 WR), **12** (1 RB, 2 TE, 2 WR),
**21** (2 RB, 1 TE, 2 WR), **nickel** (5 DB), **dime** (6 DB).

### 2.2 Real size and speed by position (2026 rosters, **approx.**)

| Pos | Height | Weight | 40-yard |
|---|---|---|---|
| QB | 6'2"–6'4" (188–193 cm) | 220–230 lb (100–104 kg) | 4.70–4.90 |
| RB | 5'9"–6'0" (175–183 cm) | 205–215 lb (93–98 kg) | 4.45–4.55 |
| WR | 6'0"–6'2" (183–188 cm) | 195–205 lb (88–93 kg) | 4.40–4.50 |
| TE | 6'4"–6'6" (193–198 cm) | 245–255 lb (111–116 kg) | 4.60–4.75 |
| OT | 6'5"–6'7" (196–201 cm) | 315–325 lb (143–147 kg) | 5.10–5.30 |
| IOL (G/C) | 6'3"–6'5" (190–196 cm) | 310–320 lb (141–145 kg) | 5.15–5.40 |
| EDGE | 6'3"–6'5" (190–196 cm) | 255–270 lb (116–122 kg) | 4.60–4.75 |
| DT | 6'2"–6'4" (188–193 cm) | 300–320 lb (136–145 kg) | 4.90–5.15 |
| LB | 6'1"–6'3" (185–190 cm) | 235–245 lb (107–111 kg) | 4.50–4.65 |
| CB | 5'11"–6'1" (180–185 cm) | 190–200 lb (86–91 kg) | 4.40–4.50 |
| S | 6'0"–6'2" (183–188 cm) | 205–215 lb (93–98 kg) | 4.50–4.60 |
| K / P | 6'0"–6'2" (183–188 cm) | 190–210 lb (86–95 kg) | n/a |
| LS | 6'2" (188 cm) | 240 lb (109 kg) | n/a |

### 2.3 Traits that matter (the ones scouts actually argue about)

- **QB:** arm strength, accuracy at all three levels, processing speed, pocket feel, anticipation,
  release time, leadership. Height matters for throwing lanes (6'0" is a real knock).
- **RB:** vision, burst, contact balance, pass protection, receiving ability.
- **WR:** release vs press, route precision, catch radius, contested catches, blocking willingness.
- **TE:** inline blocking vs flexed receiving — the position is split in two archetypes.
- **OL:** anchor vs bull rush, footwork, hand placement, awareness on stunts, ability to reach the
  second level.
- **EDGE:** get-off, bend, hand counter, run defense, motor.
- **DT:** first-step quickness, double-team absorption, pass-rush win rate from the interior.
- **LB:** gap discipline, sideline-to-sideline range, coverage vs TEs/RBs, communication (the MIKE
  calls the front).
- **CB:** hip fluidity, press technique, ball skills, tackling, scheme fit (man vs zone).
- **S:** range, angles, tackling in space, disguise, communication.
- **K/P:** leg strength, consistency under pressure, hang time, operation time.

### 2.4 The intangible that is genuinely part of NFL evaluation

"Football character" is a real scouting category: love of the game, toughness, accountability,
coachability, and off-field risk. Teams routinely move a player down a round for it. In a career mode
this is the natural home for a `trust` / `lead` stat.

---

## 3. The path to the pros: HS → NCAA → CFP → Combine

### 3.1 High school (4 years)

- 11-man varsity football, usually 8–10 regular-season games plus playoffs, state championships in
  December.
- Recruiting is a whole industry: **5-stars ≈ 30 per class**, 4-stars ≈ 300, 3-stars ≈ 1,500.
  FBS programs have **85 scholarships** each.
- Key dates: official visits (5 max), **early signing period in December**, National Signing Day in
  February, **transfer portal windows** (December/January and April).
- **NIL** money is now legal for high school and college athletes — a blue-chip QB can make seven
  figures before playing a college snap. This is the single biggest cultural change since 2021.

### 3.2 College (FBS)

- **138 FBS teams** in 2026: ten conferences plus two independents. The **Power Four** (ACC, Big Ten,
  Big 12, SEC) dominate money and draft picks.
- 12-game regular season + conference championship (being phased out for the Power Four in 2027) +
  bowl or playoff. **Four years of eligibility**, plus a redshirt year.
- The **Heisman Trophy** goes to the top player, voted by ~900 media members and past winners, with
  four finalists invited to a December ceremony. 2025 winner: **Fernando Mendoza (Indiana)** — who
  then went **#1 overall in the 2026 draft**. That is the dream arc, and it happens.
- ~40 bowl games; 6–6 makes you bowl-eligible.

### 3.3 The College Football Playoff (2026 format)

- **12 teams**. Guaranteed bids: the four Power Four champions + the highest-ranked Group of Six team.
  The other seven are at-large.
- **Top four seeds get a bye.** First round: **5v12, 6v11, 7v10, 8v9 on campus** at the better seed.
- Quarterfinals and semifinals are the New Year's Six bowls; the championship is on the first Monday
  at least six days after the semis.
- **2027 expands to 24 teams** and kills conference championship games. If your career mode spans
  years, this is a real timeline change you can use for flavor.

### 3.4 NFL Scouting Combine

- Every February at **Lucas Oil Stadium, Indianapolis**; ~330 invited; born 1977.
- Drills: **40-yard dash, bench press (225 lb), vertical jump, broad jump, 3-cone drill, 20-yard
  shuttle, 60-yard shuttle**, plus positional drills, medicals and interviews.
- All-time records (verified):

| Drill | Record | Who |
|---|---|---|
| 40-yard dash | **4.21 s** | Xavier Worthy, 2024 |
| Bench press (225 lb) | **49 reps** | Stephen Paea, 2011 (Justin Ernest did 51 in 1999, not officially recognized) |
| Vertical jump | **46.0"** | Gerald Sensabaugh, 2005 |
| Broad jump | **12'3"** | Byron Jones, 2015 |
| 3-cone | **6.28 s** | Jordan Thomas, 2018 |
| 20-yard shuttle | **3.81 s** | Jason Allen (2006) and Brandin Cooks (2014) |

- Research says the drills have **limited predictive value** — college tape is the better predictor.
  That is a great in-game hook: a workout warrior who busts, a slow guy who can play.
- Alternatives: **Pro Day** (school-run, friendlier numbers), **Senior Bowl**, **Shrine Bowl**,
  **HBCU Legacy Bowl**.

### 3.5 Draft eligibility

- You must be **three years removed from high school graduation**. Redshirt years count. No college
  required in the rules, but virtually every pick played college football.
- Underclassmen must **declare**; there is a draft advisory board that tells you your likely round.
- **Supplemental draft** exists for players who missed the deadline or lost eligibility.

---

## 4. The draft

### 4.1 Format

- **7 rounds, 257 picks** in 2026 (224 normal + 32 compensatory + 1 resolution pick).
- Compensatory picks: awarded for free agents lost, always at the **end of rounds 3–7**, and they are
  tradable since 2017.
- Order = reverse of the previous season's standings. Super Bowl winner picks last. Ties are broken
  by **strength of schedule** (easier schedule picks first).
- 2026 draft: **Pittsburgh, April 23–25**, record attendance **805,000**; first-round picks cut from
  10 to **8 minutes** on the clock.
- **Mr. Irrelevant** = the last pick (#257). 2026: **LB Red Murdock, Broncos** — waived on Aug 30.

### 4.2 Rookie money (2026, verified)

| Slot | 4-year total | Year 1 |
|---|---|---|
| #1 overall | **$54,565,500** (slot est.) / **$57.27M** actual signed | $9,921,000 est. / $10.4M cap hit |
| #32 | $16,168,614 | $2,939,748 |
| #33 | $12,937,488 | — |
| #100 | ~$6.0M (approx.) | — |
| #248–257 | **$4,359,258** | ~$1.09M avg |

- 2026 #1: **QB Fernando Mendoza, Raiders** — 4 years, **$57.27M fully guaranteed**, through 2029.
  He opened camp behind Kirk Cousins ($20M guaranteed). Perfect career-mode drama.
- Every drafted player gets a **4-year deal**; only first-rounders get a **5th-year option**
  (exercised after year 3; salary = average of the 3rd–25th highest at the position, with a Pro Bowl
  escalator).
- **UDFAs** sign 3-year deals, usually with a small signing bonus and no guarantees.

### 4.3 Hit rates (useful for the sim, **approx.**)

- ~**50%** of first-round picks become above-average starters.
- ~**30%** of all drafted players stick as starters.
- ~**1 in 3** first-round QBs is a franchise QB. The bust rate at QB is the highest of any position.
- Roughly **100+ UDFAs** make opening rosters every year — the "undrafted" path must be playable.

---

## 5. Contracts and money

### 5.1 The cap

- **2026 salary cap: $301.2M per team**, up **$22M** from 2025. It has grown ~7–8% per year; the CBA
  runs through 2030.
- Offseason accounting uses the **top 51** contracts; in season it is the full 53 + IR + dead money.
- Teams must spend ~**90%** of the cap in cash over rolling windows (approx.), so bad teams still pay.
- Cap can be pushed forward with **void years** and restructures — this is why "cap hell" is a real
  story beat.

### 5.2 Minimum salary 2026 (exact, Article 26)

| Credited seasons | Active roster | Off active list |
|---|---|---|
| 0 (rookie) | **$885,000** | $515,000 |
| 1 | $1,005,000 | $540,000 |
| 2 | $1,075,000 | $565,000 |
| 3 | $1,145,000 | $590,000 |
| 4–6 | $1,215,000 | $615,000 |
| 7+ | **$1,300,000** | $665,000 |

A credited season = 3 regular-season games on full pay. Practice squad does **not** count.
Practice squad 2026: **$13,750/week** for ≤2 accrued seasons; **$18,350–$22,850/week** for veterans.

### 5.3 Contract vocabulary (needed to make offers feel real)

- **Signing bonus** — paid up front, prorated against the cap for up to **5 years**. This is how teams
  create room. Cut the player early and the remaining proration becomes **dead money**.
- **Guaranteed money** — full, partial, or injury-only. The real number agents fight over.
- **Roster bonus / per-game roster bonus** — paid for being on the roster on a date or per game.
- **Void years** — fake extra years that spread the bonus; the deal "voids" and leaves dead money.
- **June 1 designation** — cutting a player after June 1 splits the dead money over two years.
- **Restructure** — convert base salary into bonus to lower this year's hit, push cost later.
- **Offset language** — if you're cut and sign elsewhere, the old team saves the difference.
- **Franchise tag** — one-year tender, fully guaranteed when signed:
  - *Non-exclusive*: average of the top 5 salaries at the position, or **120% of the player's prior
    year salary**, whichever is higher. Player can negotiate; team can match or gets **2 first-round
    picks**.
  - *Exclusive*: top 5 salaries for the current league year; no outside negotiation.
  - *Transition*: average of the top 10; team gets right of first refusal, no compensation.
- **RFA tenders** (3–4 accrued seasons): right of first refusal, 2nd-round, or 1st-round compensation.

**2026 franchise tag values (OverTheCap projections, exact as published):**

| Position | Tag |
|---|---|
| QB | **$46,073,000** |
| WR | $28,064,000 |
| LB | $27,454,000 |
| OL | $27,188,000 |
| DE / EDGE | $26,602,000 |
| DT | $25,617,000 |
| CB | $20,850,000 |
| S | $20,326,000 |
| TE | $15,889,000 |
| RB | $14,153,000 |
| K / P | ~$6,000,000 (approx.) |

### 5.4 Top of the market, 2026 (verified)

| Rank | Player | Pos | APY |
|---|---|---|---|
| 1 | Patrick Mahomes | QB | **$64.00M** |
| 2 | Dak Prescott | QB | $60.00M |
| 3–8 | Love, Allen, Mayfield, Stafford, Lawrence, Burrow | QB | $55.00M each |
| 9 | Brock Purdy | QB | $53.00M |
| 14 | **Will Anderson Jr.** | EDGE | **$50.00M** (richest non-QB) |
| 15 | Micah Parsons | EDGE | $46.50M |
| — | Jaxon Smith-Njigba | WR | $42.15M |
| — | Jalen Carter | DT | $38.00M |
| — | Christian Gonzalez | CB | $33.75M |
| — | Laremy Tunsil | LT | $30.10M |
| — | Tyler Linderbaum | C | $27.00M |
| — | Derwin James | S | $25.20M |
| — | Jahmyr Gibbs | RB | $22.50M |
| — | George Kittle | TE | $19.10M |
| — | Chris Boswell | K | $7.00M |
| — | Jordan Stout | P | $4.10M |

The shape matters more than the names: **QBs occupy the top 13**, edge rushers are the best-paid
non-QBs, and running backs are paid like guards. Encode that ratio, not the names.

### 5.5 Other money

- Agents cap at **3%** commission.
- Endorsements: shoe deals, local deals, national campaigns — driven by fame, market size and awards.
- The NFLPA licenses group marketing rights; a superstar can out-earn his salary off the field.

---

## 6. Roster mechanics

| Thing | Number |
|---|---|
| Offseason roster | **90** |
| Final roster | **53** (cutdown late August — Aug 25 in 2026) |
| Game-day active | **48** if at least 8 are OL, otherwise **47** |
| Practice squad | **16** (17 with an International Player) |
| PS veterans allowed | up to **6** with 2+ accrued seasons |
| PS elevations | up to 2 per week, **3 per player per season** (2022 rule) |
| Emergency 3rd QB | can dress without counting against the 48 if he is on the 53 |

**Injured reserve**

- Placed on IR → out a minimum of **4 games**.
- Players placed on IR **after** final cuts can be **designated for return**; they get a **21-day
  practice window** once designated, then must be activated or stay on IR.
- **Reserve/PUP**: for injuries from the previous season or offseason; must miss at least the first
  4 games, then a 21-day window.
- **Reserve/NFI**: injuries outside team activities (including college injuries). Same 4-game shape.
- IR and PUP do **not** count against the 53, but do count against the 90.

**Waivers**

- 24-hour claim window; reverse standings order (offseason → Week 3, then current standings).
- A player with 4+ accrued seasons is a **vested veteran** and becomes a free agent immediately
  instead of going on waivers.

**Trades:** deadline is the Tuesday after Week 9 (early November). Trades can include players, picks,
and conditional picks.

---

## 7. Awards, honors and records

### 7.1 The awards that exist

- **AP awards at NFL Honors** (Thursday before the Super Bowl, ~50 voters):
  MVP, Offensive Player of the Year, Defensive Player of the Year, Offensive Rookie of the Year,
  Defensive Rookie of the Year, Comeback Player of the Year, Coach of the Year, Assistant Coach of
  the Year.
- **All-Pro**: first and second team, AP, same voter pool. This is the real "elite" marker — more
  prestigious than the Pro Bowl.
- **Pro Bowl**: **discontinued as an event after 2026.** The league killed the games in August 2026
  and replaced them with a **"Pro Bowl class" of 88 players** honored in person during Super Bowl
  week. **Selections still count** as a career honor, which is all a career mode needs.
- **Super Bowl MVP**: 80% media panel, 20% fan vote.
- **Hall of Fame**: eligible **5 years after retirement** (coaches 1 year, contributors anytime);
  elected by a ~50-person committee needing **80%**; **4–9 inductees per year**; **387 members** as of
  2026. Senior/Coach/Contributor committees have their own paths.

### 7.2 Career records (verified)

| Record | Value | Holder |
|---|---|---|
| Passing yards | **89,214** | Tom Brady (Brees 80,358) |
| Passing TD | **649** | Tom Brady |
| Rushing yards | **18,355** | Emmitt Smith |
| Receptions | **1,549** | Jerry Rice |
| Receiving yards | **22,895** | Jerry Rice |
| Receiving TD | **197** | Jerry Rice |
| Sacks | **200.0** | Bruce Smith |
| Interceptions | **81** | Paul Krause |
| Super Bowl wins (player) | **7** | Tom Brady |
| Super Bowl wins (coach) | **6** | Bill Belichick |

### 7.3 Single-season records (verified)

| Record | Value | Holder, year |
|---|---|---|
| Passing yards | **5,477** | Peyton Manning, 2013 |
| Passing TD | **55** | Peyton Manning, 2013 |
| Rushing yards | **2,105** | Eric Dickerson, 1984 |
| Receiving yards | **1,964** | Calvin Johnson, 2012 |
| Receptions | **149** | Michael Thomas, 2019 |
| Sacks | **22.5** | Michael Strahan, 2001 |
| Interceptions | **14** | Night Train Lane, 1952 (12-game season) |

**Design note:** records should be reachable but hard. A 17-game season means the per-game pace that
produced these numbers is the right benchmark, not the raw total.

---

## 8. Injuries

### 8.1 The concussion protocol (non-negotiable, and a great story engine)

- Every player takes a **baseline neurological exam** before the season.
- **Unaffiliated neurotrauma consultants** and **booth spotters** can stop the game to force an
  evaluation ("medical timeout").
- A player with suspected concussion is removed. **If diagnosed, he cannot return the same day.**
- Return is a **five-phase** progression: symptom-limited activity → aerobic → strength → non-contact
  drills → full football activity. No fixed timetable.
- Final clearance needs the **club physician AND an independent neurological consultant**.
- Guardian caps are now common in practice; the league keeps expanding the rules.

### 8.2 Typical timelines (approx., for a sim)

| Injury | Missed time |
|---|---|
| Concussion | 1–3 weeks (protocol, not a fixed number) |
| Hamstring strain | 2–4 weeks |
| High ankle sprain | 4–6 weeks |
| Low ankle sprain | 1–3 weeks |
| MCL sprain | 2–6 weeks |
| Meniscus | 4–8 weeks |
| ACL tear | 9–12 months |
| Achilles tear | 9–12 months |
| Torn labrum | 4–6 months |
| Broken collarbone | 6–10 weeks |
| Turf toe | 2–6 weeks |
| Lisfranc | 4–6 months |
| Back / hip | 3–8 weeks |

- Average NFL career is roughly **3.3 years**; running backs are the shortest, punters/kickers the
  longest. **(approx.)**
- Injury risk rises with age, prior injuries, and **carries/tackles**, so a durability stat plus a
  workload counter is enough.

### 8.3 The part you should not skip

CTE and long-term brain injury are the sport's central moral problem: the league settled a billion-
dollar concussion lawsuit, and dozens of families have donated brains that tested positive. A career
mode that models injuries without ever touching this is sanitizing the sport. One or two late-career
events about memory, mood and retirement are enough — handled straight, not as a joke.

---

## 9. Culture, and 40 events with two choices

### 9.1 What NFL culture actually feels like

Recruiting rankings and the transfer portal. NIL bag money. 7-on-7 showcases. The combine as a
beauty pageant. Draft night slides and green-room cameras. Rookie hazing (now banned). Hard Knocks.
Madden ratings. Fantasy football and gambling ads. The coaching carousel and the Shanahan/McVay
coordinator tree. Analytics vs "run the ball and play defense". Fourth-down aggression. Two-minute
drills. Tom Brady's diet. The Jets being the Jets. Anthem politics. Guardian caps. International
games. Training camp fights in August. "He's a football player" as the highest compliment a coach
can give.

### 9.2 Event list

Format: `id` — title *(stage)*, then the two choices with mechanical effects. Attribute names are the
ones defined in §10. Weights assume the NBA `EV` structure (`{id, st, w, t, d, c:[[label, fn]]}`).

**High school**

1. **`hs-offer` — "The first offer"** *(hs)* — A blue blood offers in your sophomore year.
   - **Commit now** — fame +6, trust +5, recruiting ceiling capped at 4★.
   - **Wait for the big boys** — hype +10, 25% chance the offer is pulled.

2. **`hs-7on7` — "The 7-on-7 circuit"** *(hs)* — A summer circuit invite in Dallas.
   - **Go** — hands/cover +3, 15% chance of a hamstring injury.
   - **Stay and train** — iq +3, no exposure.

3. **`hs-camp` — "Friday Night Lights camp"** *(hs)* — 300 prospects, one ball.
   - **Show out** — fame +8, one rival generated.
   - **Blend in** — no fame, coach trust +4.

4. **`hs-switch` — "Coach wants you to switch positions"** *(hs)* — You're a QB; he sees a safety.
   - **Switch** — new position, OVR recomputed, playing time guaranteed.
   - **Refuse** — trust −10, stay at QB.

5. **`hs-transfer` — "The football factory"** *(hs)* — A national power recruits you to transfer.
   - **Transfer** — competition +, fame +6, family happiness −5.
   - **Stay home** — loyalty +, fame −3, community +8.

6. **`hs-grades` — "Eligibility scare"** *(hs)* — A failed class threatens your season.
   - **Grind in the library** — lose one training block, eligibility safe.
   - **Risk it** — 30% chance of missing 3 games.

7. **`hs-injury` — "Tweaked hamstring in the playoffs"** *(hs)* — State semifinal.
   - **Play through it** — dura −4, 20% chance it tears.
   - **Sit** — draft stock −3, team loses.

8. **`hs-viral` — "The highlight tape"** *(hs)* — Your hurdle goes viral.
   - **Lean in** — fame +12, distraction −, grades slip.
   - **Delete it** — focus +, fame +0.

9. **`hs-family` — "Family wants you close"** *(hs)* — The local school is 20 minutes away.
   - **Stay** — happiness +10, hype −5.
   - **Leave** — hype +8, happiness −6.

10. **`hs-hazing` — "Senior hazing"** *(hs)* — The upperclassmen want you to carry pads.
    - **Stand up** — lead +5, trust −8.
    - **Take it** — trust +6, lead −2.

**College**

11. **`co-redshirt` — "Redshirt year"** *(college)* — The staff wants to sit you.
    - **Redshirt** — pot +6, no stats, one extra year of eligibility.
    - **Play special teams** — fame +4, pot +2.

12. **`co-portal` — "The portal call"** *(college)* — A top-10 program tampering through a handler.
    - **Enter the portal** — better team, chemistry −8, fanbase turns.
    - **Stay** — trust +8, same ceiling.

13. **`co-nil` — "The booster's offer"** *(college)* — $400K, no paperwork.
    - **Take it** — money +, 20% NCAA investigation.
    - **Decline** — clean, money −.

14. **`co-bowl` — "Bowl game opt-out"** *(college)* — A meaningless December bowl vs the draft.
    - **Skip it** — draft stock +4, teammates call you soft.
    - **Play** — fame +5, injury risk.

15. **`co-heisman` — "The Heisman campaign"** *(college)* — Your school wants a PR push.
    - **Go all in** — fame +15, media scrutiny.
    - **Team first** — trust +8, fame +3.

16. **`co-cfp` — "First round on the road"** *(college)* — 5 vs 12, snow, campus stadium.
    - **Put the team on your back** — stats +, 35% loss.
    - **Game manager** — win chance +, stats −.

17. **`co-oc` — "Your coordinator leaves"** *(college)* — He takes the NFL job.
    - **Follow the system** — no change.
    - **Learn a new playbook** — iq +5, one bad season.

18. **`co-injury` — "Torn labrum"** *(college)* — Play through or shut it down.
    - **Play** — dura −6, draft stock +3.
    - **Surgery** — miss the season, draft stock −6, pot +2.

19. **`co-combine` — "Combine invite"** *(college)* — Indianapolis in February.
    - **Do every drill** — variance: big rise or big fall.
    - **Positional drills only** — safe, no buzz.

20. **`co-proday` — "The bad 40"** *(college)* — You ran 4.72.
    - **Redo it at Pro Day** — 50% better, 50% worse.
    - **Own it** — iq +3, media likes the honesty.

**Draft**

21. **`dr-slide` — "Draft night slide"** *(draft)* — You were mocked top 10; it's pick 28.
    - **Wait it out** — end up with a contender, chip on shoulder (+5 pwr).
    - **Have your agent force it** — traded up, pressure +, trust −.

22. **`dr-logjam` — "A starter is already there"** *(draft)* — The team that drafted you has a vet.
    - **Compete** — camp battle, possible redshirt year.
    - **Demand a trade** — fame −, new team, new scheme.

23. **`dr-holdout` — "Rookie holdout"** *(draft)* — Offset language on the guarantees.
    - **Hold out** — money +8%, miss camp, trust −10.
    - **Sign** — camp on time.

24. **`dr-position` — "New staff, new position"** *(draft)* — They see you as a hybrid.
    - **Accept** — new position, OVR recomputed.
    - **Refuse** — trust −12, trade request risk.

**Pro**

25. **`pro-agent` — "The agency pitch"** *(pro)* — A bigger agency promises endorsement deals.
    - **Switch** — money +, agent loyalty −.
    - **Stay** — trust +6, smaller deals.

26. **`pro-benched` — "Benched in the fourth"** *(pro)* — The coach pulls you.
    - **Confront him** — lead +3, trust −10.
    - **Study the film** — iq +4, trust +4.

27. **`pro-trash` — "Trash talk"** *(pro)* — A rival calls you out on camera.
    - **Fire back** — fame +8, 15% ejection/fine.
    - **Say nothing** — iq +2, lead +3.

28. **`pro-charity` — "The hospital visit"** *(pro)* — A children's hospital invites you.
    - **Go** — fame +4, happiness +6.
    - **Skip it** — rest +, media risk.

29. **`pro-extension` — "Extension talks stall"** *(pro)* — Year 3, no deal.
    - **Public trade request** — money +, fanbase −.
    - **Play it out** — risk of the tag.

30. **`pro-tag` — "Franchise tag"** *(pro)* — One year, fully guaranteed, no long-term security.
    - **Sign it** — big one-year money, no security.
    - **Hold out** — fines, possible trade.

31. **`pro-trade` — "Trade rumors"** *(pro)* — Your name is in every mock trade.
    - **Ask out** — new team, reset chemistry.
    - **Recruit yourself to the city** — fame +5, trust +5.

32. **`pro-ankle` — "High ankle sprain, Week 12"** *(pro)* — Playoff push.
    - **Play through** — 4 games at −8 elu, 25% worse.
    - **Sit 4 weeks** — team may miss the playoffs.

33. **`pro-concussion` — "You don't remember the second quarter"** *(pro)* — The spotter pulls you.
    - **Report every symptom** — out 2–4 weeks, dura +, honest.
    - **Downplay it** — 30% chance of a second concussion and a long absence, dura −15.

34. **`pro-podcast` — "The podcast clip"** *(pro)* — A teammate's podcast criticizes the QB room.
    - **Respond publicly** — locker room −10, fame +5.
    - **Handle it inside** — lead +6.

35. **`pro-fight` — "Locker room fight"** *(pro)* — Two vets go at it in August.
    - **Break it up** — lead +8, one enemy.
    - **Stay out** — neutral, respect −.

36. **`pro-captain` — "The C"** *(pro)* — The team votes for captains.
    - **Campaign for it** — lead +5 or −5 depending on roll.
    - **Let it happen** — lead +2.

37. **`pro-sbweek` — "Super Bowl week"** *(pro)* — 5,000 media members, your family in town.
    - **Embrace it** — fame +10, focus −.
    - **Lock in** — focus +, fame −.

38. **`pro-holdout` — "Year 4 holdout"** *(pro)* — You want the extension now.
    - **Hold out** — miss camp, money +, trust −12.
    - **Report** — play out the deal.

39. **`pro-mentor` — "The rookie QB"** *(pro)* — The team drafts your replacement.
    - **Mentor him** — lead +10, job risk +.
    - **Freeze him out** — job safe this year, locker room −8.

40. **`pro-retire` — "The body says stop"** *(pro)* — 12 years, two surgeries, a family.
    - **One more year** — dura −10, legacy swing.
    - **Retire** — HOF case evaluated, health +.

---

## 10. Design proposal for Free Life

Mirror `nba.js` exactly where it works: `stage` machine, weighted skills, `ovr()` with a body
adjustment, pick-slot salaries, free-agent salaries, procedural events with two choices, a
`proSeason()` that simulates the whole league. Below is the NFL translation.

### 10.1 State machine

```
hs (4 years) → college (3–4 years) → draft → pro (rookie deal → extension/tag → decline) → retire → HOF vote
```

`state.nfl = { active, retired, pos, stage, sk, pot, seasons, awards, champs, probowls, trust,
fame, hype, inj, trainLeft, intLeft, contract, team, yrsPro, draftPick, legacy }`

Keep `trainLeft: 4` and `intLeft: 2` per year — it already works in the NBA mode.

### 10.2 Attributes: 13 stats on a **15–99** scale

| Key | Name | What it drives |
|---|---|---|
| `arm` | Arm | Throw velocity, deep-ball range |
| `acc` | Accuracy | Completion %, interception rate |
| `spd` | Speed | YAC, separation, pursuit |
| `elu` | Elusiveness | Broken tackles, change of direction |
| `pwr` | Power | Contact balance, blocking, pass-rush power |
| `cat` | Hands | Catch rate, drops, contested catches |
| `prs` | Pass rush | Sacks, pressures, TFLs |
| `cov` | Coverage | Catches allowed, PBUs, INTs |
| `blk` | Blocking | Sacks allowed, run-block win rate |
| `leg` | Leg | FG %, punt average |
| `iq` | Football IQ | Reads, penalties, clutch decisions |
| `lead` | Leadership | Locker room, coach trust, clutch |
| `dura` | Durability | Injury roll modifier (hidden from the UI early) |

Start values 15–35 in high school, cap ~99. Growth is age-curved: fast to 26, plateau to 29, decline
after 30 (QBs and kickers decline later, RBs earlier).

### 10.3 Position weights for `ovr()`

```js
const W = {
  QB:   { arm:1.4, acc:1.7, spd:0.4, elu:0.5, pwr:0.2, cat:0,   prs:0,   cov:0,   blk:0,   leg:0, iq:1.4, lead:0.6, dura:0.3 },
  RB:   { arm:0,   acc:0,   spd:1.2, elu:1.5, pwr:1.2, cat:0.8, prs:0,   cov:0,   blk:0.7, leg:0, iq:0.6, lead:0.2, dura:0.4 },
  WR:   { arm:0,   acc:0,   spd:1.4, elu:1.1, pwr:0.5, cat:1.6, prs:0,   cov:0,   blk:0.4, leg:0, iq:0.8, lead:0.2, dura:0.3 },
  TE:   { arm:0,   acc:0,   spd:0.8, elu:0.7, pwr:1.0, cat:1.3, prs:0,   cov:0,   blk:1.2, leg:0, iq:0.8, lead:0.3, dura:0.4 },
  OT:   { arm:0,   acc:0,   spd:0.3, elu:0.3, pwr:1.6, cat:0,   prs:0,   cov:0,   blk:1.9, leg:0, iq:0.9, lead:0.3, dura:0.4 },
  IOL:  { arm:0,   acc:0,   spd:0.3, elu:0.3, pwr:1.7, cat:0,   prs:0,   cov:0,   blk:1.8, leg:0, iq:0.8, lead:0.3, dura:0.4 },
  EDGE: { arm:0,   acc:0,   spd:1.0, elu:0.9, pwr:1.3, cat:0,   prs:1.9, cov:0.3, blk:0.6, leg:0, iq:0.7, lead:0.2, dura:0.4 },
  DT:   { arm:0,   acc:0,   spd:0.6, elu:0.5, pwr:1.7, cat:0,   prs:1.6, cov:0,   blk:0.7, leg:0, iq:0.7, lead:0.2, dura:0.4 },
  LB:   { arm:0,   acc:0,   spd:0.9, elu:0.6, pwr:1.2, cat:0.4, prs:0.8, cov:1.1, blk:0.4, leg:0, iq:1.2, lead:0.4, dura:0.4 },
  CB:   { arm:0,   acc:0,   spd:1.5, elu:0.9, pwr:0.4, cat:0.6, prs:0,   cov:1.9, blk:0.2, leg:0, iq:0.9, lead:0.2, dura:0.3 },
  S:    { arm:0,   acc:0,   spd:1.1, elu:0.7, pwr:0.9, cat:0.5, prs:0.3, cov:1.3, blk:0.4, leg:0, iq:1.3, lead:0.4, dura:0.4 },
  K:    { arm:0,   acc:0,   spd:0.1, elu:0.1, pwr:0.4, cat:0,   prs:0,   cov:0,   blk:0,   leg:2.4, iq:0.6, lead:0.2, dura:0.2 },
  P:    { arm:0,   acc:0,   spd:0.1, elu:0.1, pwr:0.3, cat:0,   prs:0,   cov:0,   blk:0,   leg:2.4, iq:0.6, lead:0.1, dura:0.2 },
};
```

```js
function ovr(p) {
  const w = W[p.pos], s = Object.keys(w);
  const num = s.reduce((a, k) => a + p.sk[k] * w[k], 0);
  const den = s.reduce((a, k) => a + w[k], 0);
  return clamp(Math.round(num / den) + bodyEdge(p), 15, 99);
}
```

### 10.4 Mapping `state.body {hp, wp}` to a position

Same pattern as `H_IDEAL` / `heightEdge()` in `nba.js`, but with a weight term, because in football a
190 cm / 75 kg lineman is unplayable in a way a short point guard is not.

```js
const H_IDEAL = { QB:190, RB:180, WR:186, TE:196, OT:199, IOL:194, EDGE:193, DT:191, LB:188, CB:183, S:186, K:185, P:185 };
const W_IDEAL = { QB:101, RB: 95, WR: 90, TE:113, OT:145, IOL:143, EDGE:119, DT:141, LB:109, CB: 89, S: 95, K: 90, P: 92 };

function bodyEdge(p) {
  const b = state.body;                       // {hp, wp, ratio, ready}
  if (!b || !b.ready || !b.hp) return 0;
  const dh = b.hp - H_IDEAL[p.pos];
  const dw = b.wp - W_IDEAL[p.pos];
  const bmi = b.wp / Math.pow(b.hp / 100, 2);

  // short is worse than tall, but only slightly; mass is symmetric but capped
  let e = dh >= 0 ? Math.min(dh, 12) * 0.35 : dh * 0.65;
  e += clamp(dw / 6, -6, 6);
  e -= Math.max(0, bmi - 34) * 0.9;           // too heavy = loses speed
  e -= Math.max(0, 23 - bmi) * 0.8;           // too light = gets bullied
  return Math.round(clamp(e, -22, 10));
}
```

`bestPosFor()` returns the position with the smallest |dh| + |dw| penalty. That is how a 178 cm /
72 kg teenager gets told he is a slot WR or a nickel corner, and a 197 cm / 138 kg kid gets moved to
tackle whether he likes it or not.

**Body also gates the ceiling:** a 175 cm QB caps `arm` at ~82 and takes a −4 penalty on deep throws;
a 170 kg DT caps `spd` at ~55. Do it with a soft cap, not a hard block.

### 10.5 Minigames (one per position group, reused every training block)

| Group | Minigame | Input |
|---|---|---|
| QB | **Pocket drill** — 3 receivers, one open, 2.5 s window | pick the open read, then a timing bar for accuracy |
| RB | **Hole read** — 3 gaps, defender closes one | choose the gap, then mash to break the tackle |
| WR/TE | **Release + catch** — press coverage, then a moving catch circle | swipe timing, then click inside the circle |
| OL | **Anchor** — bull rush meter rises | hold a balance bar in the green zone for 3 s |
| EDGE/DT | **Get-off** — snap count is random | time the jump, then pick a counter move |
| LB | **Fill the gap** — play-action vs run | choose gap or drop, reaction timer |
| CB/S | **Trail technique** — route breaks | mirror the cursor, then click to break on the ball |
| K/P | **Kick meter** — three-click power/accuracy | click, click, click |

Reuse the NBA flow: 4 training blocks per year, 2 "intangible" blocks (film study → `iq`, media →
`fame`, gym → `pwr`/`dura`). Minigame grade 0–100 maps to +0 to +3 on the targeted skill.

### 10.6 Money formulas

```js
// Rookie deal, per-year average. #1 = $14.3M/yr, #32 = $4.04M/yr, floor $1.09M.
const PICKSAL = (p) => p <= 32
  ? Math.round(14_300_000 * Math.pow(0.960, p - 1))
  : Math.max(1_090_000, Math.round(4_040_000 * Math.pow(0.9951, p - 32)));

// Veteran APY. 99 OVR QB ≈ $64M, 55 OVR ≈ $1.3M.
const POSM = { QB:1.00, EDGE:0.78, WR:0.66, DT:0.59, CB:0.53, OT:0.47, IOL:0.40, LB:0.39, S:0.39, RB:0.35, TE:0.30, K:0.11, P:0.064 };
const FASAL = (o, pos) => clamp(1_300_000 * Math.exp((o - 55) * 0.0885) * POSM[pos], 1_300_000, 64_000_000);

const CAP = (year) => Math.round(301_200_000 * Math.pow(1.065, year - 2026));
```

Contract structure to store, same shape as NBA but with NFL fields:

```js
{ yrs, sal, kind, rookie, guaranteed, bonus, voidYears, po, noTrade, dead }
```

- Rookie deal: 4 years, fully guaranteed for R1, partially for Day 2–3.
- Extension: 3–5 years, 40–70% guaranteed, signing bonus prorated over 5.
- Tag: 1 year, fully guaranteed, `kind: "Franchise tag"`.
- Dead money on cut = unamortized bonus.

### 10.7 Season simulation

1. Build a 32-team league rating from roster OVR (offense/defense/special split), same as the NBA's
   `league()`.
2. 17 games per team, 272 total, generated from the schedule formula in §1.1. Simulate weekly:
   ```js
   pWin = 1 / (1 + Math.exp(-(ratingYou - ratingOpp) / 6));  // 6 ≈ league σ
   ```
   Home field worth +2.5 rating points.
3. Player stat lines derive from `ovr` and role:
   ```js
   passYds  = games * 255 * Math.pow(ovr / 70, 1.6) * role
   passTD   = games * 1.7  * Math.pow(ovr / 70, 2.0)
   rushYds  = games *  72  * Math.pow(ovr / 70, 1.5)
   recYds   = games *  62  * Math.pow(ovr / 70, 1.5)
   sacks    = games * 0.62 * Math.pow(ovr / 70, 2.2)
   ints     = games * 0.22 * Math.pow(ovr / 70, 2.0)
   ```
   Multiply by a role factor (starter 1.0, committee 0.55, backup 0.2).
4. Awards: MVP = best QB on a 11+ win team, or a 2,000-yard rusher; OPOY = best non-QB yardage;
   DPOY = most sacks/INTs on a top-10 defense; rookies gated to `yrsPro === 1`.
5. Playoffs: bracket from §1.3, single elimination, reseed never.
6. Offseason order: re-sign window → franchise tag → free agency → draft → camp.

### 10.8 What to reuse verbatim from `nba.js`

- `EV` event shape and the weighted draw (`w`), with `st` gating by stage.
- `trainLeft` / `intLeft` economy.
- `runDraft()` structure: build a class of 80+ prospects, compute `pickNo` from your score, map to
  team order, then apply `PICKSAL`.
- `proSeason()` skeleton: sim league → awards → playoffs → contract/free agency → events.
- The `card()` + `choices` UI pattern already used for every decision.

**What must change:** 17 games not 82, a depth chart instead of a starting five, a 53-man roster with
cuts, injuries that actually remove players for weeks, and a playoff bracket that is a bracket.

### 10.9 Minimum viable scope

If you only build one slice: **QB career, 4 high school years, 3 college years, draft, 10 pro
seasons.** That covers every system above except the defensive minigames, and it is the arc players
actually want to play first.

---

## 11. Sources

All accessed **Dec 2, 2026**.

**League, season, playoffs**
- `https://en.wikipedia.org/wiki/2026_NFL_season` — dates, 2026 cap ($301.2M), rule changes (onside
  kick, touchback, three-strike suspensions), Kickoff Game, Super Bowl LXI site/date.
- `https://en.wikipedia.org/wiki/NFL_playoffs` — 14-team format, seeding, full tiebreaker lists.
- `https://en.wikipedia.org/wiki/National_Football_League` — league structure.
- `sports/nfl/README.md` + `nfl-data.json` (this repo) — teams, divisions, Super Bowl I–LX.

**Draft and rookies**
- `https://en.wikipedia.org/wiki/2026_NFL_draft` — 257 picks, 7 rounds, Pittsburgh, 805,000 attendance.
- `https://en.wikipedia.org/wiki/NFL_draft` — 7 rounds, 32 comp picks, 3-years-removed rule.
- `https://www.sportingnews.com/us/nfl/news/nfl-draft-salary-pick-2026-rookie-rounds-1-7/2ffe34d06aa68377414e354c`
  — 2026 slot values (#1 $54.57M, #32 $16.17M, #257 $4.36M).
- `https://www.foxsports.com/stories/nfl/raiders-fernando-mendoza-signs-rookie-contract` — Mendoza
  4 yr / $57.27M fully guaranteed.
- `https://www.nfl.com/news/mr-irrelevant-broncos-select-red-murdock-at-no-257-overall-2026-nfl-draft`
  and `https://www.nbcsports.com/fantasy/football/player-news/2026-08-30/broncos-waive-mr-irrelevant-lb-red-murdock`.

**Money**
- `https://www.espn.com/nfl/story/_/id/48055711/nfl-salary-cap-hits-new-milestone-3012-million-2026`
  — $301.2M cap.
- `https://www.nationalfootballpost.com/2026/11/25/nfl-minimum-salary` — full 2026 minimum table,
  credited-season rules, practice squad pay.
- `https://sportsorca.com/nfl/nfl-franchise-tag-values-by-position/` — 2026 tag projections per
  position (sourced from OverTheCap), 120% rule.
- `https://absoluteballer.com/highest-paid-nfl-players-2026/` — top APY by position, 2026.
- `https://overthecap.com/franchise-tag` — tag mechanics.

**Roster**
- `https://en.wikipedia.org/wiki/Injured_reserve_list` — IR, PUP, NFI, 4-game minimum, 21-day window.
- `https://en.wikipedia.org/wiki/Practice_squad` — 16 (17 IPP), 6 veterans, elevations.
- `https://statsniper.com/blog/nfl/nfl-roster-cuts-2026-53-man-deadline-waivers/` — 48/47 game-day
  rule, 8-OL condition, 2026 cutdown mechanics.

**College / path to the pros**
- `https://en.wikipedia.org/wiki/NCAA_Division_I_Football_Bowl_Subdivision` — 138 FBS teams.
- `https://en.wikipedia.org/wiki/College_Football_Playoff` — 12-team format, 5+7 bids, byes, 2027
  expansion to 24.
- `https://en.wikipedia.org/wiki/Heisman_Trophy` — voting, December ceremony, Mendoza 2025.
- `https://en.wikipedia.org/wiki/NFL_Scouting_Combine` — history, drills, location.
- `https://www.sportingnews.com/us/nfl/news/nfl-combine-records-list-40-times-bench-press-reps/vl7ag8epjth9vdbbqcf2hysc`
  — combine records (4.21, 49, 46", 12'3", 6.28, 3.81).

**Awards, records, Hall of Fame**
- `https://en.wikipedia.org/wiki/List_of_NFL_awards` — AP awards, All-Pro, Super Bowl MVP voting.
- `https://en.wikipedia.org/wiki/Pro_Bowl` — discontinued after 2026; "Pro Bowl class" of 88.
- `https://en.wikipedia.org/wiki/Pro_Football_Hall_of_Fame` — 5-year wait, 80%, 4–9 per year, 387
  members.
- `https://en.wikipedia.org/wiki/List_of_NFL_career_passing_yards_leaders` (89,214 / 80,358)
- `https://en.wikipedia.org/wiki/List_of_NFL_career_passing_touchdowns_leaders` (649)
- `https://en.wikipedia.org/wiki/List_of_NFL_career_rushing_yards_leaders` (18,355)
- `https://en.wikipedia.org/wiki/List_of_NFL_career_receptions_leaders` (1,549)
- `https://en.wikipedia.org/wiki/List_of_NFL_career_receiving_yards_leaders` (22,895 / 197)
- `https://en.wikipedia.org/wiki/List_of_NFL_career_sacks_leaders` (200.0)
- `https://en.wikipedia.org/wiki/Peyton_Manning` (5,477 / 55)
- `https://en.wikipedia.org/wiki/Eric_Dickerson` (2,105)
- `https://en.wikipedia.org/wiki/Michael_Strahan` (22.5)

**Health**
- `https://en.wikipedia.org/wiki/Concussions_in_American_football` — protocol, five phases,
  independent consultant, spotters, baseline testing.

**Code reference**
- `C:\Users\Mxzzy\Downloads\FreeLife\nba.js` — `SK`, `POS`, `ovr()`, `H_IDEAL`, `heightEdge()`,
  `PICKSAL`, `FASAL`, `runDraft()`, `proSeason()`, `EV`. This document mirrors those shapes.
