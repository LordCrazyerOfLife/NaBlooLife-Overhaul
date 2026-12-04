"""One-off: applies the NaBlooLife rebrand (already applied to the built .js files) to the .tsv sources, so rebuilding
with build_i18n.py keeps it. Same rules as tools/rebrand.mjs: every cell on its own; texts about the real BitLife,
links and file paths keep their names; the classic red look options become "Classic ..."; the welcome popup text;
the removed 2018 sound entry.
usage: python3 rebrand_tsv.py   (in unsorted/i18n)"""
import os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MATCH = re.compile(r"BitLife\+\+|BITLIFE\+\+|Bitlife\+\+|BitLife|BITLIFE|Bitlife")
ABOUT_REAL = re.compile(
    r"inspired by BitLife|inspir[ée]+ (de|du) BitLife|inspirad[oa] (en|em|no|na|por) (el |o )?BitLife|affiliat|afiliad|"
    r"affili[ée]|endorsed|Candywriter|remake|recreated by|recreado por|recriado por|recod|BitLife-style|style BitLife|"
    r"estilo BitLife|à la BitLife|BitLife's own|propias? de BitLife|próprias? do BitLife|@?BitLifeApp|Terms of Service|"
    r"Free Life game", re.I)
PATHISH = re.compile(r"https?://|www\.|\.(png|jpe?g|gif|webp|svg|mp3|wav|js|css|json|html)\b|^\.{0,2}/|r/BitLife", re.I)


def rename(s):
    s = re.sub(r"BitLife\+\+|Bitlife\+\+", "NaBlooLife", s)
    s = s.replace("BITLIFE++", "NABLOOLIFE")
    s = re.sub(r"BitLife|Bitlife", "NaBlooLife", s)
    return s.replace("BITLIFE", "NABLOOLIFE")


def cell(s):
    s = s.replace("YourLife", "NaBlooLife")  # the game's older name, renamed in the built files earlier
    if not MATCH.search(s) or PATHISH.search(s) or ABOUT_REAL.search(s):
        return s
    return rename(s)


# english (old spellings) -> new english, es, pt, fr
CLASSIC = [
    (["BitLife (classic red)"], "Classic (red)", "Clásico (rojo)", "Clássico (vermelho)", "Classique (rouge)"),
    (["BitLife icons"], "Classic icons", "Iconos clásicos", "Ícones clássicos", "Icônes classiques"),
    (["BitLife sounds"], "Classic sounds", "Sonidos clásicos", "Sons clássicos", "Sons classiques"),
    (["BitLife Mode", "NaBlooLife Mode"], "Classic Red Mode", "Modo rojo clásico", "Modo vermelho clássico", "Mode rouge classique"),
    (["The classic red BitLife++ look and loading screen", "The classic red NaBlooLife look and loading screen"],
     "The classic red look and loading screen", "El look rojo clásico y su pantalla de carga",
     "O visual vermelho clássico e sua tela de carregamento", "L'apparence rouge classique et son écran de chargement"),
    (["BitLife Loading Theme", "NaBlooLife Loading Theme"], "Classic Loading Theme", "Pantalla de carga clásica",
     "Tela de carregamento clássica", "Thème de chargement classique"),
    (["Use the classic BitLife loading screen"], "Use the classic loading screen", "Usa la pantalla de carga clásica",
     "Usa a tela de carregamento clássica", "Utiliser l'écran de chargement classique"),
    (["BitLife Recoded, enjoy and expect bugs!"], "No bugs, they're features!", "No hay bugs, ¡son funciones!",
     "Sem bugs, são recursos!", "Pas de bugs, ce sont des fonctionnalités !"),
]
DROP = {"sounds2018/a16_snd{1}.wav"}  # the 2018 theme and its sounds were removed

for name in ["ui.tsv", "events.tsv", "rules.tsv", "glossary.tsv", "fr_ui.tsv", "fr_events.tsv", "fr_rules.tsv", "fr_glossary.tsv"]:
    path = os.path.join(HERE, name)
    if not os.path.exists(path):
        continue
    out, changed, dropped = [], 0, 0
    for line in open(path, encoding="utf-8"):
        raw = line.rstrip("\n")
        if not raw.strip() or raw.startswith("#"):
            out.append(raw)
            continue
        cols = raw.split("\t")
        if cols[0].strip() in DROP:
            dropped += 1
            continue
        new = None
        for olds, en, es, pt, fr in CLASSIC:
            if cols[0].strip() in olds:
                new = [en] + ([fr] if name.startswith("fr_") else [es, pt])[: len(cols) - 1]
        if new is None:
            new = [cell(c) for c in cols]
        if new != cols:
            changed += 1
        out.append("\t".join(new))
    open(path, "w", encoding="utf-8").write("\n".join(out) + "\n")
    print(f"{name}: {changed} rows changed, {dropped} dropped")
