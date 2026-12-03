# Baja logos y datos de la NFL a sports/nfl/ (ESPN CDN + Wikimedia + Wikipedia).
# Uso: python _art-src/fetch_nfl_assets.py   (necesita: pillow, beautifulsoup4)
import json, os, re, urllib.request
from bs4 import BeautifulSoup
from PIL import Image, ImageDraw, ImageFont

UA = {"User-Agent": "FreeLifeResearch/1.0"}
OUT = os.path.join(os.path.dirname(__file__), "..", "sports", "nfl")
def get(url): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
def save(url, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "wb").write(get(url))

DIVS = {  # estable desde 2002
 ("afc","east"): ["BUF","MIA","NE","NYJ"], ("afc","north"): ["BAL","CIN","CLE","PIT"],
 ("afc","south"): ["HOU","IND","JAX","TEN"], ("afc","west"): ["DEN","KC","LV","LAC"],
 ("nfc","east"): ["DAL","NYG","PHI","WSH"], ("nfc","north"): ["CHI","DET","GB","MIN"],
 ("nfc","south"): ["ATL","CAR","NO","TB"], ("nfc","west"): ["ARI","LAR","SF","SEA"],
}
ABBR_DIV = {a: k for k, v in DIVS.items() for a in v}
# apodos historicos -> abreviatura actual de la franquicia
NICK = {"Colts":"IND","Raiders":"LV","Rams":"LAR","Chargers":"LAC","Titans":"TEN","Oilers":"TEN","Redskins":"WSH","Commanders":"WSH","Cardinals":"ARI","Cowboys":"DAL","Chiefs":"KC","Texans":"HOU"}

# 1) equipos
t = json.loads(get("https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams?limit=40"))["sports"][0]["leagues"][0]["teams"]
teams = []
for x in t:
    x = x["team"]; ab = x["abbreviation"]
    ab = {"WSH": "WSH"}.get(ab, ab)
    conf, div = ABBR_DIV[ab]
    rel = f"teams/{conf}/{div}/{ab.lower()}.png"
    save(f"https://a.espncdn.com/i/teamlogos/nfl/500/{ab.lower()}.png", os.path.join(OUT, rel))
    teams.append({"abbr": ab, "name": x["displayName"], "city": x["location"], "nickname": x["name"], "conference": conf.upper(),
                  "division": f"{conf.upper()} {div.capitalize()}", "color": "#" + x["color"], "alt_color": "#" + x.get("alternateColor", "ffffff"),
                  "espn_id": x["id"], "logo": "sports/nfl/" + rel})
teams.sort(key=lambda z: (z["conference"], z["division"], z["name"]))

# 2) ligas / conferencias
save("https://a.espncdn.com/i/teamlogos/leagues/500/nfl.png", os.path.join(OUT, "leagues/nfl.png"))
save("https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/American_Football_Conference_logo.svg/500px-American_Football_Conference_logo.svg.png", os.path.join(OUT, "leagues/afc.png"))
save("https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/National_Football_Conference_logo.svg/500px-National_Football_Conference_logo.svg.png", os.path.join(OUT, "leagues/nfc.png"))

# 3) divisiones: no hay logo oficial, se generan insignias propias (color de conferencia + texto)
try: F = lambda s: ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", s)
except Exception: F = lambda s: ImageFont.load_default()
os.makedirs(os.path.join(OUT, "divisions"), exist_ok=True)
for (conf, div) in DIVS:
    col = (213, 10, 10) if conf == "afc" else (1, 51, 105)
    im = Image.new("RGBA", (500, 500), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((20, 20, 480, 480), 70, fill=col + (255,), outline=(255, 255, 255, 255), width=10)
    for txt, y, s in ((conf.upper(), 150, 150), (div.upper(), 320, 90)):
        w = d.textlength(txt, font=F(s)); d.text(((500 - w) / 2, y), txt, font=F(s), fill="white", anchor="lm")
    im.save(os.path.join(OUT, f"divisions/{conf}-{div}.png"))

# 4) Super Bowls (Wikipedia)
h = json.loads(get("https://en.wikipedia.org/w/api.php?action=parse&page=List_of_Super_Bowl_champions&prop=text&format=json&formatversion=2"))["parse"]["text"]
soup = BeautifulSoup(h, "html.parser"); tab = next(x for x in soup.find_all("table") if len(x.find_all("tr")) > 55 and "Super Bowl" in x.get_text(" ")[:2000])
def clean(s): return re.sub(r"\s*\[.*?\]|\s*\(\d+.*?\)|\s+[NA]\s*$|\s*\(\d+,.*", "", s).strip()
def team(s): return re.sub(r"\s+[NnAa]\s*\(.*$", "", s).strip()
sbs = []
for r in tab.find_all("tr")[1:]:
    c = [x.get_text(" ", strip=True) for x in r.find_all(["th", "td"])]
    if len(c) < 8: continue
    sbs.append({"game": re.sub(r"\s*\[.*$", "", c[0]), "date": re.sub(r"\s*\(.*", "", c[1]), "season": int(re.search(r"\((?:\s*)(\d{4})", c[1]).group(1)),
                "winner": team(c[2]), "winner_score": int(c[3]), "loser": team(c[4]), "loser_score": int(c[5]),
                "venue": clean(re.sub(r"\[.*?\]", "", c[6])), "city": clean(re.sub(r"\[.*?\]", "", c[7]))})
def abbr(name):
    return next((v for k, v in NICK.items() if name.endswith(k)), None) or next((z["abbr"] for z in teams if z["name"] == name), None)
for z in teams: z["super_bowl_wins"] = z["super_bowl_losses"] = 0
by = {z["abbr"]: z for z in teams}
for s in sbs:
    for key, f in (("winner", "super_bowl_wins"), ("loser", "super_bowl_losses")):
        a = abbr(s[key]); s[key + "_abbr"] = a
        if a in by: by[a][f] += 1

json.dump({"source": "ESPN (equipos/logos), Wikipedia (Super Bowls), Wikimedia (AFC/NFC)", "conferences": ["AFC", "NFC"],
           "divisions": {f"{c.upper()} {d.capitalize()}": v for (c, d), v in DIVS.items()}, "teams": teams, "super_bowls": sbs},
          open(os.path.join(OUT, "nfl-data.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(teams), "equipos", len(sbs), "super bowls", sbs[-1])
