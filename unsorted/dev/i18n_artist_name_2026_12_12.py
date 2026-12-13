"""Agrega los textos del dialogo de nombre artistico (pantalla "Artist Name") a es/pt/fr/id."""
import io, os

HERE = os.path.join(os.path.dirname(__file__), "..", "i18n")

ROWS = [
    ("Artist Name", "Nombre artistico", "Nome artistico", "Nom d'artiste", "Nama panggung"),
    ("Random name", "Nombre al azar", "Nome aleatorio", "Nom au hasard", "Nama acak"),
    ("Start recording", "Empezar a grabar", "Comecar a gravar", "Commencer a enregistrer", "Mulai rekam"),
    ("Your stage name goes on every song. Pick something that sticks.",
     "Tu nombre artistico sale en cada cancion. Elige uno que pegue.",
     "Seu nome artistico aparece em cada musica. Escolha um que cole.",
     "Ton nom d'artiste figure sur chaque chanson. Choisis-en un qui marque.",
     "Nama panggungmu muncul di setiap lagu. Pilih yang mudah diingat."),
    ("Pick Your Genre", "Elige tu genero", "Escolha seu genero", "Choisis ton genre", "Pilih genre-mu"),
    ("Genre:", "Genero:", "Genero:", "Genre :", "Genre:"),
    ("Next: pick a name", "Siguiente: elige un nombre", "Proximo: escolha um nome", "Ensuite : choisis un nom", "Berikutnya: pilih nama"),
]

def add(name, idx):
    p = os.path.join(HERE, name)
    s = io.open(p, encoding="utf-8", newline="").read()
    nl = "\r\n" if "\r\n" in s else "\n"
    add_rows = []
    for r in ROWS:
        if (r[0] + "\t") in s:
            continue
        cells = [r[0]] + ([r[1], r[2]] if idx == 1 else [r[idx]])
        add_rows.append("\t".join(cells))
    if not add_rows:
        print(name, "sin cambios")
        return
    if not s.endswith("\n"):
        s += nl
    s += "".join(x + nl for x in add_rows)
    io.open(p, "w", encoding="utf-8", newline="").write(s)
    print(name, "+%d" % len(add_rows))

add("ui.tsv", 1)
add("fr_ui.tsv", 3)
add("id_ui.tsv", 4)
