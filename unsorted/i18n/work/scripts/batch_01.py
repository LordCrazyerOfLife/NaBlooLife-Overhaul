"""Batch 1 (2026-12-12): workplace, job and action strings, most seen first.
Columns: english, spanish, portuguese, french, indonesian. Idempotent."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
I18N = os.path.dirname(os.path.dirname(HERE))

ROWS = [
    ("Small Business", "Pequeña empresa", "Pequena empresa", "Petite entreprise", "Usaha kecil"),
    ("Bronze Star", "Estrella de Bronce", "Estrela de Bronze", "Étoile de bronze", "Bintang Perunggu"),
    ("The Newspaper", "El periódico", "O jornal", "Le journal", "Koran"),
    ("Record Label", "Disquera", "Gravadora", "Maison de disques", "Label rekaman"),
    ("Law Firm", "Bufete de abogados", "Escritório de advocacia", "Cabinet d'avocats", "Kantor hukum"),
    ("The Television", "La televisión", "A televisão", "La télévision", "Televisi"),
    ("Silver Star", "Estrella de Plata", "Estrela de Prata", "Étoile d'argent", "Bintang Perak"),
    ("Police Department", "Departamento de policía", "Departamento de polícia", "Commissariat", "Kepolisian"),
    ("Pro Sports", "Deporte profesional", "Esporte profissional", "Sport pro", "Olahraga pro"),
    ("Engineering Firm", "Firma de ingeniería", "Empresa de engenharia", "Bureau d'ingénierie", "Perusahaan teknik"),
    ("Modeling Agency", "Agencia de modelos", "Agência de modelos", "Agence de mannequins", "Agensi model"),
    ("Fire Department", "Departamento de bomberos", "Corpo de bombeiros", "Pompiers", "Pemadam kebakaran"),
    ("Nursing School", "Escuela de enfermería", "Escola de enfermagem", "École d'infirmières", "Sekolah perawat"),
    ("Space Agency", "Agencia espacial", "Agência espacial", "Agence spatiale", "Badan antariksa"),
    ("Design Studio", "Estudio de diseño", "Estúdio de design", "Studio de design", "Studio desain"),
    ("Sterling Silver", "Plata de ley", "Prata de lei", "Argent massif", "Perak murni"),
    ("The Radio", "La radio", "O rádio", "La radio", "Radio"),
    ("Graphic Design", "Diseño gráfico", "Design gráfico", "Design graphique", "Desain grafis"),
    ("Computer Science", "Ciencias de la computación", "Ciência da computação", "Informatique", "Ilmu komputer"),
    ("Fast Food", "Comida rápida", "Fast-food", "Restauration rapide", "Makanan cepat saji"),
    ("Film Studio", "Estudio de cine", "Estúdio de cinema", "Studio de cinéma", "Studio film"),
    ("Personal Trainer", "Entrenador personal", "Personal trainer", "Coach sportif", "Pelatih pribadi"),
    ("Cleaning Service", "Servicio de limpieza", "Serviço de limpeza", "Service de nettoyage", "Jasa kebersihan"),
    ("Veterinary Clinic", "Clínica veterinaria", "Clínica veterinária", "Clinique vétérinaire", "Klinik hewan"),
    ("Information Systems", "Sistemas de información", "Sistemas de informação", "Systèmes d'information", "Sistem informasi"),
    ("The Store", "La tienda", "A loja", "Le magasin", "Toko"),
    ("Postal Service", "Servicio postal", "Serviço postal", "Service postal", "Layanan pos"),
    ("Criminal Justice", "Justicia penal", "Justiça criminal", "Justice pénale", "Peradilan pidana"),
    ("Medical Office", "Consultorio médico", "Consultório médico", "Cabinet médical", "Klinik medis"),
    ("Pharmacy School", "Escuela de farmacia", "Escola de farmácia", "École de pharmacie", "Sekolah farmasi"),
    ("Veterinary School", "Escuela de veterinaria", "Escola de veterinária", "École vétérinaire", "Sekolah hewan"),
    ("The Doctor", "El médico", "O médico", "Le médecin", "Dokter"),
    ("Financial Advisor", "Asesor financiero", "Consultor financeiro", "Conseiller financier", "Penasihat keuangan"),
    ("Own Business", "Negocio propio", "Negócio próprio", "Entreprise personnelle", "Usaha sendiri"),
    ("Car Wash", "Lavadero de autos", "Lava-rápido", "Lavage auto", "Cuci mobil"),
    ("Adult Entertainment", "Entretenimiento para adultos", "Entretenimento adulto", "Divertissement pour adultes", "Hiburan dewasa"),
    ("Network TV", "Televisión en cadena", "TV aberta", "Télé hertzienne", "TV jaringan"),
    ("The Theater", "El teatro", "O teatro", "Le théâtre", "Teater"),
    ("Dental School", "Escuela de odontología", "Escola de odontologia", "École dentaire", "Sekolah dokter gigi"),
    ("Factory Worker", "Obrero de fábrica", "Operário de fábrica", "Ouvrier d'usine", "Pekerja pabrik"),
    ("Current Holding", "Tenencia actual", "Posição atual", "Position actuelle", "Kepemilikan saat ini"),
    ("Auto Shop", "Taller de autos", "Oficina mecânica", "Garage auto", "Bengkel mobil"),
    ("Chimney Sweep", "Deshollinador", "Limpador de chaminés", "Ramoneur", "Penyapu cerobong"),
    ("Grocery Store", "Supermercado", "Mercearia", "Épicerie", "Toko kelontong"),
    ("Fashion House", "Casa de moda", "Casa de moda", "Maison de mode", "Rumah mode"),
    ("Software Engineer", "Ingeniero de software", "Engenheiro de software", "Ingénieur logiciel", "Insinyur software"),
    ("Sell Drugs", "Vender drogas", "Vender drogas", "Vendre de la drogue", "Jual obat"),
    ("Stable Hand", "Mozo de cuadra", "Tratador de cavalos", "Palefrenier", "Perawat kuda"),
    ("Auto Mechanic", "Mecánico automotriz", "Mecânico de automóveis", "Mécanicien auto", "Mekanik mobil"),
    ("Bowling Alley", "Bolera", "Boliche", "Bowling", "Arena boling"),
    ("Collect Debts", "Cobrar deudas", "Cobrar dívidas", "Recouvrer des dettes", "Tagih utang"),
    ("Travel Agency", "Agencia de viajes", "Agência de viagens", "Agence de voyages", "Agen travel"),
    ("Mystery Shopper", "Comprador misterioso", "Cliente secreto", "Client mystère", "Pembeli misterius"),
    ("Animation Studio", "Estudio de animación", "Estúdio de animação", "Studio d'animation", "Studio animasi"),
    ("Political Science", "Ciencias políticas", "Ciência política", "Sciences politiques", "Ilmu politik"),
    ("Lieutenant General", "Teniente general", "Tenente-general", "Général de corps d'armée", "Letnan jenderal"),
    ("University District", "Distrito universitario", "Bairro universitário", "Quartier universitaire", "Distrik kampus"),
    ("Line Cook", "Cocinero de línea", "Cozinheiro de linha", "Commis de cuisine", "Koki baris"),
    ("Cave Miner", "Minero de cueva", "Minerador de caverna", "Mineur de caverne", "Penambang gua"),
    ("Field Trip", "Excursión escolar", "Passeio escolar", "Sortie scolaire", "Karyawisata"),
    ("Dock Worker", "Estibador", "Estivador", "Docker", "Buruh pelabuhan"),
    ("Fishing Trip", "Viaje de pesca", "Passeio de pesca", "Partie de pêche", "Trip memancing"),
    ("Dental Office", "Consultorio dental", "Consultório odontológico", "Cabinet dentaire", "Klinik gigi"),
    ("Staff Sergeant", "Sargento de primera", "Primeiro-sargento", "Sergent-chef", "Sersan staf"),
    ("Logging Company", "Maderera", "Madeireira", "Entreprise forestière", "Perusahaan kayu"),
    ("Computer Programmer", "Programador", "Programador", "Programmeur", "Programmer"),
    ("Coal Miner", "Minero de carbón", "Minerador de carvão", "Mineur de charbon", "Penambang batu bara"),
    ("Dance Studio", "Estudio de danza", "Estúdio de dança", "Studio de danse", "Studio dansa"),
    ("Blood Curse", "Maldición de sangre", "Maldição de sangue", "Malédiction de sang", "Kutukan darah"),
    ("Weak Thrall", "Esclavo débil", "Servo fraco", "Serviteur faible", "Budak lemah"),
    ("Animal Form", "Forma animal", "Forma animal", "Forme animale", "Bentuk hewan"),
    ("Holy See", "Santa Sede", "Santa Sé", "Saint-Siège", "Takhta Suci"),
    ("Pink Diamond", "Diamante rosa", "Diamante rosa", "Diamant rose", "Berlian merah muda"),
    ("Guinea Pig", "Conejillo de indias", "Porquinho-da-índia", "Cochon d'Inde", "Marmut"),
    ("Road Rage", "Furia al volante", "Fúria no trânsito", "Rage au volant", "Emosi di jalan"),
    ("spec ops", "operaciones especiales", "operações especiais", "opérations spéciales", "operasi khusus"),
    ("a patrol", "una patrulla", "uma patrulha", "une patrouille", "sebuah patroli"),
    ("the fighting", "los combates", "os combates", "les combats", "pertempuran"),
]

MARK = "## --- 2026-12-12 batch 1: workplaces and jobs ---"


def existing(path, cols):
    keys = set()
    if not os.path.exists(path):
        return keys
    for line in open(path, encoding="utf-8"):
        c = line.rstrip("\r\n").split("\t")
        if len(c) == cols and not line.startswith("#"):
            keys.add(c[0].strip().lower())
    return keys


def eol_of(path):
    with open(path, "rb") as f:
        return "\r\n" if b"\r\n" in f.read() else "\n"


def append(path, lines):
    if not lines:
        return
    eol = eol_of(path)
    with open(path, "rb") as f:
        data = f.read()
    tail = b"" if not data or data.endswith((b"\n", b"\r")) else eol.encode()
    with open(path, "ab") as f:
        f.write(tail + "".join(l + eol for l in lines).encode("utf-8"))


for name, cols, idx in (("ui.tsv", 3, (1, 2)), ("fr_ui.tsv", 2, (3,)), ("id_ui.tsv", 2, (4,))):
    path = os.path.join(I18N, name)
    have = existing(path, cols)
    lines = ["\t".join([r[0]] + [r[i] for i in idx]) for r in ROWS if r[0].lower() not in have]
    append(path, ([MARK] if lines else []) + lines)
    print(name, "+", len(lines))
