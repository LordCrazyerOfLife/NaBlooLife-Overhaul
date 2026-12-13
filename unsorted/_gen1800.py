import json
path='job-events-1800s.js'
text=open(path,'r',encoding='utf-8').read().rstrip()
assert text.endswith('})();')
text=text[:-5].rstrip() + '\n'

def C(label,fx,log,chance=None,failFx=None,failLog=None):
    a=[label,fx,log]
    if chance is not None:
        a += [chance, failFx, failLog]
    return a
def E(t,s,d,c,p=None):
    e={"t":t,"s":s,"d":d,"c":c}
    if p: e["p"]=p
    return e
def js(v): return json.dumps(v, ensure_ascii=False)
def emit_block(title, events):
    out=[]
    out.append(f'  put({js(title)}, [')
    for e in events:
        ppart = f", p: {js(e['p'])}" if 'p' in e else ''
        out.append(f'    {{ t: {js(e["t"])}, s: {js(e["s"])}{ppart},')
        out.append(f'      d: {js(e["d"])},')
        out.append('      c: [')
        for c in e['c']:
            if len(c)==3:
                out.append(f'        [{js(c[0])}, {js(c[1])}, {js(c[2])}],')
            else:
                out.append(f'        [{js(c[0])}, {js(c[1])}, {js(c[2])}, {c[3]}, {js(c[4])}, {js(c[5])}],')
        out.append('      ],')
        out.append('    },')
    out.append('  ]);')
    return '\n'.join(out)

B=[]
def add(title, events): B.append((title,events))
add("Baker", [
  E("Sour Dough","bread","The starter turns sour overnight at {emp} and the morning loaves are at risk.",[
    C("Start a fresh batch fast",{"w":6,"he":-2,"m":-3},"I started a fresh batch after sour dough at {emp}."),
    C("Bake what you can and sell it cheap",{"m":4,"w":2,"h":-1},"I sold off a weak batch cheap at {emp}."),
    C("Blend it and hope no one notices",{"m":8,"h":-2},"I blended sour dough into the loaves at {emp}.",0.4,{"w":-6,"m":-8,"h":-3},"Customers complained about the bread at {emp}."),
  ]),
  E("Oven Burns","bread","You scorch your arm pulling trays from the brick oven at {emp}.",[
    C("Wrap it and keep baking",{"w":5,"he":-5,"h":-2,"m":4},"I wrapped a burn and kept baking at {emp}."),
    C("Cool it and slow down",{"he":2,"w":-2,"m":-3},"I cooled a burn and slowed the bake at {emp}."),
    C("Hand the peel to another hand",{"w":-1,"s":1},"I handed the peel off after a burn at {emp}."),
  ]),
  E("Flour Shortage","bread","The flour delivery to {emp} is short and the queue is already forming.",[
    C("Stretch the flour with meal",{"s":2,"m":6,"w":3},"I stretched the flour with meal at {emp}."),
    C("Bake smaller loaves",{"m":3,"h":-1},"I baked smaller loaves during a shortage at {emp}."),
    C("Close early and save the rest",{"m":-5,"h":1,"he":1},"I closed early to save flour at {emp}."),
  ]),
  E("Dawn Proofing","bread","The dough must be proofed hours before dawn at {emp} or there will be no bread to sell.",[
    C("Rise before the bell and get it done",{"w":7,"he":-3,"m":10,"h":-1},"I rose before dawn to proof dough at {emp}."),
    C("Sleep in and rush the bake",{"he":2,"w":2},"I slept in and rushed the bake at {emp}.",0.45,{"m":-8,"w":-4,"h":-2},"I rushed the bake and ruined the loaves at {emp}."),
    C("Train the apprentice to start it",{"s":2,"w":3,"h":1},"I trained an apprentice to start the proof at {emp}."),
  ]),
  E("Market Day Rush","bread","Market day swamps {emp} and customers shout over one another for hot loaves.",[
    C("Work the counter hard",{"w":6,"m":12,"he":-2},"I worked the counter hard on market day at {emp}."),
    C("Raise prices for the rush",{"m":18,"h":-2},"I raised bread prices on market day at {emp}.",0.5,{"w":-3,"m":4},"The crowd grumbled at my prices at {emp}."),
    C("Save loaves for regulars",{"s":1,"h":2,"m":4},"I saved loaves for regulars at {emp}."),
  ]),
  E("Spoiled Grain","bread","A sack of grain at {emp} smells damp and may be spoiled.",[
    C("Throw it out",{"m":-8,"s":1,"h":1},"I threw out spoiled grain at {emp}."),
    C("Sift it and use the good part",{"w":4,"m":2},"I sifted spoiled grain and used the good part at {emp}.",0.5,{"he":-6,"m":-5,"h":-2},"The spoiled grain made customers sick at {emp}."),
    C("Sell it cheap to a poorhouse",{"m":3,"h":-1},"I sold damp grain cheap from {emp}."),
  ]),
])

add("Tavern Keeper", [
  E("Rowdy Drunk","beer","{first} gets loud and mean after too much ale at {emp}.",[
    C("Cut {him} off and calm the room",{"w":5,"s":2,"h":-1},"I cut {first} off and calmed the room at {emp}."),
    C("Throw {him} out",{"w":4,"h":-2},"I threw {first} out of {emp}.",0.5,{"he":-6,"w":-3,"h":-3},"{first} swung at me on the way out of {emp}."),
    C("Pour water and let {him} cool off",{"s":1,"h":1},"I cooled {first} off with water at {emp}."),
  ],"cust"),
  E("Bad Cask","beer","A cask tapped at {emp} has gone off and the regulars are complaining.",[
    C("Replace it and apologise",{"m":-8,"w":3,"s":1},"I replaced a bad cask and apologised at {emp}."),
    C("Mix it with a better barrel",{"m":5,"h":-2},"I mixed a bad cask with better ale at {emp}.",0.4,{"w":-6,"m":-10,"h":-3},"Mixing the bad cask ruined my reputation at {emp}."),
    C("Sell it cheap to the back table",{"m":3,"h":-1},"I sold a bad cask cheap at {emp}."),
  ]),
  E("Unpaid Tab","money-bag","{first} tries to slip out of {emp} without settling a long tab.",[
    C("Stop {him} at the door",{"w":4,"m":10,"s":1},"I stopped {first} from slipping out on a tab at {emp}."),
    C("Write it down and trust {him}",{"h":-1,"s":1},"I let {first} carry a tab at {emp}.",0.5,{"m":-12,"h":-3},"{first} never came back to pay the tab at {emp}."),
    C("Take {his} coat as security",{"m":6,"w":2},"I took {first}'s coat as security for a tab at {emp}."),
  ],"cust"),
  E("Late Licence","scroll","The constable warns that {emp} is serving past the allowed hour.",[
    C("Shut the doors on time",{"w":2,"h":-1,"m":-5},"I shut {emp} on time after a warning."),
    C("Slip him a drink to look away",{"m":-5,"h":-2},"I slipped the constable a drink at {emp}.",0.5,{"w":-4,"m":-15,"h":-4},"The constable fined me anyway at {emp}."),
    C("Argue the rule is unfair",{"s":1,"w":-1},"I argued about closing hour at {emp}.",0.35,{"m":-10,"w":-3},"I got fined for arguing about the closing hour at {emp}."),
  ]),
  E("Song and Dice Night","beer","A lively crowd at {emp} wants music, dice, and more ale than you have on hand.",[
    C("Run games and keep pouring",{"m":20,"w":6,"he":-3},"I ran a loud dice night at {emp}."),
    C("Keep it orderly",{"w":4,"s":2,"m":10},"I kept dice night orderly at {emp}."),
    C("Close the dice and serve food",{"m":6,"h":2,"w":2},"I steered the crowd toward food at {emp}."),
  ]),
  E("Broken Pump","hammer","The ale pump at {emp} breaks in the middle of service.",[
    C("Fix it with what you have",{"w":5,"s":2,"m":5},"I fixed a broken ale pump at {emp}."),
    C("Serve from the cask",{"w":3,"m":3,"h":-1},"I served straight from the cask at {emp}."),
    C("Call a cooper",{"m":-8,"w":1},"I called a cooper to fix the pump at {emp}."),
  ]),
])

add("Coal Miner", [
  E("Firedamp Whiff","candle","You catch the sweet stink of firedamp in a low seam at {emp}.",[
    C("Get everyone out now",{"w":5,"s":2,"h":-2},"I cleared a seam after smelling firedamp at {emp}."),
    C("Test it with a careful flame",{"w":3,"he":-1},"I tested for firedamp at {emp}.",0.45,{"he":-15,"h":-8,"w":-4},"The gas caught and burned me at {emp}."),
    C("Keep cutting and hope",{"w":4,"m":8,"h":-2},"I kept cutting despite firedamp at {emp}.",0.35,{"he":-18,"h":-10,"w":-6},"A gas pocket flashed in the seam at {emp}."),
  ]),
  E("Roof Fall","pickaxe","Timbers groan and dust pours from the roof of the seam at {emp}.",[
    C("Prop it fast",{"w":7,"he":-3,"s":2},"I propped a groaning roof at {emp}."),
    C("Crawl out and report it",{"w":-2,"h":-1},"I crawled out of a bad seam at {emp}."),
    C("Keep loading one more cart",{"m":6,"w":2},"I loaded one more cart under a bad roof at {emp}.",0.35,{"he":-16,"h":-8,"w":-5},"The roof came down on me at {emp}."),
  ]),
  E("Company Store Debt","money-bag","The company store at {emp} has you in debt and the tally keeps growing.",[
    C("Buy only the bare minimum",{"m":3,"h":-3,"w":2},"I cut back at the company store at {emp}."),
    C("Work extra shifts to clear it",{"w":7,"he":-5,"m":10,"h":-2},"I worked extra shifts to clear company-store debt at {emp}."),
    C("Barter with other miners",{"s":2,"h":1},"I bartered with other miners to dodge the company store at {emp}."),
  ]),
  E("Black Lung Cough","candle","Coal dust leaves you coughing black at the end of a shift at {emp}.",[
    C("Work through it",{"w":4,"he":-7,"h":-2},"I worked through a coal-dust cough at {emp}."),
    C("Take a day to breathe",{"he":2,"m":-6,"w":-2},"I took a day off to breathe at {emp}."),
    C("Tie a wet cloth over your face",{"s":1,"he":-2,"w":3},"I tied a wet cloth over my face in the mine at {emp}."),
  ]),
  E("Pit Cage Drop","pickaxe","The pit cage at {emp} jerks and drops a foot before the rope catches.",[
    C("Climb out and inspect the rope",{"w":4,"s":2,"h":-1},"I inspected the pit cage rope at {emp}."),
    C("Ride it down anyway",{"w":5,"he":-1,"m":6},"I rode a shaky pit cage down at {emp}.",0.6,{"he":-10,"h":-6,"w":-3},"The pit cage jolted hard and hurt me at {emp}."),
    C("Take the ladders",{"w":3,"he":-3,"h":-1},"I took the ladders instead of the cage at {emp}."),
  ]),
  E("Short Weight","money-bag","The weighman at {emp} calls your cart light and cuts your pay.",[
  
