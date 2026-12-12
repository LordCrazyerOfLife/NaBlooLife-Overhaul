"""Appends the 2026-12-12 UI strings (event cards toggle, quality of life, creative jobs,
trophy shelf) to the i18n tsv files. Idempotent: skips keys already present."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
I18N = os.path.dirname(os.path.dirname(HERE))

# english, spanish, portuguese, french, indonesian
ROWS = [
    ("Fewer event cards", "Menos tarjetas de eventos", "Menos cartões de eventos", "Moins de cartes d'événements", "Lebih sedikit kartu acara"),
    ("On: 3 to 5 cards a year", "Activado: de 3 a 5 tarjetas al año", "Ativado: de 3 a 5 cartões por ano", "Activé : 3 à 5 cartes par an", "Aktif: 3 sampai 5 kartu per tahun"),
    ("Off: every event card shows", "Desactivado: salen todas las tarjetas", "Desativado: todos os cartões aparecem", "Désactivé : toutes les cartes s'affichent", "Nonaktif: semua kartu muncul"),
    ("Model", "Modelo", "Modelo", "Mannequin", "Model"),
    ("Indie Artist", "Artista independiente", "Artista independente", "Artiste indépendant", "Artis independen"),
    ("Quality of life", "Calidad de vida", "Qualidade de vida", "Qualité de vie", "Kualitas hidup"),
    ("Deeper careers", "Carreras más profundas", "Carreiras mais profundas", "Carrières plus profondes", "Karier lebih mendalam"),
    ("What changed", "Qué cambió", "O que mudou", "Ce qui a changé", "Apa yang berubah"),
    ("Smoother stats", "Estadísticas más fluidas", "Estatísticas mais fluidas", "Statistiques plus fluides", "Statistik lebih halus"),
    ("Bigger touch rows", "Filas más grandes al tocar", "Linhas maiores para tocar", "Lignes plus grandes au toucher", "Baris sentuh lebih besar"),
    ("Skip result screens", "Saltar pantallas de resultados", "Pular telas de resultado", "Passer les écrans de résultat", "Lewati layar hasil"),
    ("Diagnostics", "Diagnóstico", "Diagnóstico", "Diagnostic", "Diagnostik"),
    ("Copy a report if something looks broken", "Copia un informe si algo se ve mal", "Copie um relatório se algo parecer quebrado", "Copie un rapport si quelque chose semble cassé", "Salin laporan kalau ada yang rusak"),
    ("3 to 5 cards per year; the rest goes to your life log", "3 a 5 tarjetas al año; el resto va a tu registro de vida", "3 a 5 cartões por ano; o resto vai para o seu registro de vida", "3 à 5 cartes par an ; le reste va dans ton journal de vie", "3 sampai 5 kartu per tahun; sisanya masuk catatan hidupmu"),
    ("Boss, raises, reviews, stress, courses and job offers in every job", "Jefe, aumentos, evaluaciones, estrés, cursos y ofertas en cada trabajo", "Chefe, aumentos, avaliações, estresse, cursos e ofertas em cada emprego", "Patron, augmentations, évaluations, stress, formations et offres dans chaque emploi", "Bos, kenaikan gaji, penilaian, stres, kursus, dan tawaran di setiap pekerjaan"),
    ("A small summary after Age up, tap it for the reasons", "Un resumen corto tras cumplir años; tócalo para ver los motivos", "Um resumo curto ao fazer aniversário; toque para ver os motivos", "Un petit résumé après avoir vieilli ; touche-le pour voir les raisons", "Ringkasan singkat setelah bertambah usia; ketuk untuk alasannya"),
    ("Merge stat redraws that happen in the same frame", "Junta los redibujos de estadísticas del mismo cuadro", "Junta as atualizações de estatísticas do mesmo quadro", "Regroupe les redessins de stats d'une même image", "Gabungkan gambar ulang statistik dalam frame yang sama"),
    ("Taller rows on touch screens", "Filas más altas en pantallas táctiles", "Linhas mais altas em telas de toque", "Lignes plus hautes sur écran tactile", "Baris lebih tinggi di layar sentuh"),
    ("Track and Field: go straight past result cards; the lines still go to your life log", "Atletismo: salta las tarjetas de resultado; las líneas igual van a tu registro de vida", "Atletismo: pule os cartões de resultado; as linhas vão para o seu registro de vida", "Athlétisme : passe les cartes de résultat ; les lignes vont quand même dans ton journal de vie", "Atletik: lewati kartu hasil; barisnya tetap masuk catatan hidupmu"),
    ("1 trophy on your shelf", "1 trofeo en tu vitrina", "1 troféu na sua estante", "1 trophée sur ton étagère", "1 piala di rakmu"),
]

RULES = [
    (r"^(\d+) trophies on your shelf$", "$1 trofeos en tu vitrina", "$1 troféus na sua estante", "$1 trophées sur ton étagère", "$1 piala di rakmu"),
]

MARK = "## --- 2026-12-12: event card cap, quality of life, creative jobs ---"


def existing(path, cols):
    keys = set()
    if not os.path.exists(path):
        return keys
    for line in open(path, encoding="utf-8"):
        c = line.rstrip("\r\n").split("\t")
        if len(c) == cols and not line.startswith("#"):
            keys.add(c[0].strip().lower())
    return keys


def append(path, lines, eol):
    if not lines:
        return 0
    with open(path, "rb") as f:
        data = f.read()
    tail = b"" if not data or data.endswith((b"\n", b"\r")) else eol.encode()
    with open(path, "ab") as f:
        f.write(tail + "".join(l + eol for l in lines).encode("utf-8"))
    return len(lines)


def eol_of(path):
    with open(path, "rb") as f:
        data = f.read()
    return "\r\n" if b"\r\n" in data else "\n"


jobs = [
    ("ui.tsv", 3, (1, 2)),
    ("fr_ui.tsv", 2, (3,)),
    ("id_ui.tsv", 2, (4,)),
]
for name, cols, idx in jobs:
    path = os.path.join(I18N, name)
    have = existing(path, cols)
    lines = []
    for r in ROWS:
        if r[0].lower() in have:
            continue
        lines.append("\t".join([r[0]] + [r[i] for i in idx]))
    n = append(path, ([] if not lines else [MARK]) + lines, eol_of(path))
    print(name, "+", len(lines))

rulesets = [("rules.tsv", 3, (1, 2)), ("fr_rules.tsv", 2, (3,)), ("id_rules.tsv", 2, (4,))]
for name, cols, idx in rulesets:
    path = os.path.join(I18N, name)
    have = existing(path, cols)
    lines = []
    for r in RULES:
        if r[0].lower() in have:
            continue
        lines.append("\t".join([r[0]] + [r[i] for i in idx]))
    append(path, ([] if not lines else [MARK]) + lines, eol_of(path))
    print(name, "+", len(lines))
