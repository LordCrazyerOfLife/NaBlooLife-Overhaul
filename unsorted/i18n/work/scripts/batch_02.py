"""Batch 2 (2026-12-12): jobs, ranks, school and life strings.
Columns: english, spanish, portuguese, french, indonesian. Idempotent."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
I18N = os.path.dirname(os.path.dirname(HERE))

ROWS = [
    ("Swimming Pool", "Piscina", "Piscina", "Piscine", "Kolam renang"),
    ("Birth Control", "Control de natalidad", "Controle de natalidade", "Contraception", "Kontrol kelahiran"),
    ("Group Therapy", "Terapia grupal", "Terapia em grupo", "Thérapie de groupe", "Terapi kelompok"),
    ("Street Hustler", "Callejero", "Malandro de rua", "Débrouillard de rue", "Pengais jalanan"),
    ("Sergeant Major", "Sargento mayor", "Sargento-mor", "Sergent-major", "Sersan mayor"),
    ("Vampiric Power", "Poder vampírico", "Poder vampírico", "Pouvoir vampirique", "Kekuatan vampir"),
    ("General Manager", "Gerente general", "Gerente geral", "Directeur général", "Manajer umum"),
    ("Magic Mushrooms", "Hongos mágicos", "Cogumelos mágicos", "Champignons magiques", "Jamur ajaib"),
    ("Catholic Church", "Iglesia católica", "Igreja católica", "Église catholique", "Gereja Katolik"),
    ("Public Speaking", "Oratoria", "Oratória", "Art oratoire", "Berbicara di depan umum"),
    ("Sales Associate", "Vendedor", "Vendedor", "Vendeur", "Staf penjualan"),
    ("Security Feature", "Función de seguridad", "Recurso de segurança", "Fonction de sécurité", "Fitur keamanan"),
    ("The Neighborhood", "El barrio", "O bairro", "Le quartier", "Lingkungan"),
    ("Light Heavyweight", "Semipesado", "Meio-pesado", "Mi-lourd", "Kelas berat ringan"),
    ("Professional Athlete", "Atleta profesional", "Atleta profissional", "Athlète pro", "Atlet profesional"),
    ("Farm Hand", "Peón de granja", "Peão de fazenda", "Ouvrier agricole", "Buruh tani"),
    ("Tour Guide", "Guía turístico", "Guia de turismo", "Guide touristique", "Pemandu wisata"),
    ("Car Dealer", "Vendedor de autos", "Vendedor de carros", "Concessionnaire", "Dealer mobil"),
    ("Broken Toy", "Juguete roto", "Brinquedo quebrado", "Jouet cassé", "Mainan rusak"),
    ("Summer Job", "Trabajo de verano", "Trabalho de verão", "Job d'été", "Kerja musim panas"),
    ("Food Fight", "Guerra de comida", "Guerra de comida", "Bataille de nourriture", "Perang makanan"),
    ("Gym Injury", "Lesión en el gimnasio", "Lesão na academia", "Blessure à la salle", "Cedera gym"),
    ("the bombing", "el bombardeo", "o bombardeio", "le bombardement", "pemboman"),
    ("Big Birthday", "Cumpleaños redondo", "Aniversário marcante", "Grand anniversaire", "Ulang tahun besar"),
    ("Funeral Home", "Funeraria", "Funerária", "Pompes funèbres", "Rumah duka"),
    ("Care Package", "Paquete de ayuda", "Encomenda de carinho", "Colis de soin", "Paket bantuan"),
    ("Business Idea", "Idea de negocio", "Ideia de negócio", "Idée d'entreprise", "Ide bisnis"),
    ("Major General", "General de división", "General de divisão", "Général de division", "Mayor jenderal"),
    ("Self-medicate", "Automedicarse", "Se automedicar", "S'automédiquer", "Mengobati sendiri"),
    ("Civil Engineer", "Ingeniero civil", "Engenheiro civil", "Ingénieur civil", "Insinyur sipil"),
    ("Wedding Invite", "Invitación de boda", "Convite de casamento", "Invitation de mariage", "Undangan pernikahan"),
    ("Barracks Party", "Fiesta del cuartel", "Festa do quartel", "Fête à la caserne", "Pesta barak"),
    ("Hostage Rescue", "Rescate de rehenes", "Resgate de reféns", "Libération d'otages", "Penyelamatan sandera"),
    ("Master Sergeant", "Sargento maestro", "Sargento-mestre", "Sergent-major chef", "Sersan kepala"),
    ("Company Command", "Mando de compañía", "Comando de companhia", "Commandement de compagnie", "Komando kompi"),
    ("Trucking Company", "Empresa de camiones", "Transportadora", "Entreprise de camionnage", "Perusahaan truk"),
    ("Dance Instructor", "Instructor de baile", "Instrutor de dança", "Professeur de danse", "Instruktur dansa"),
    ("Retirement Party", "Fiesta de jubilación", "Festa de aposentadoria", "Fête de départ à la retraite", "Pesta pensiun"),
    ("First Lieutenant", "Teniente primero", "Primeiro-tenente", "Lieutenant", "Letnan satu"),
    ("Second Lieutenant", "Teniente segundo", "Segundo-tenente", "Sous-lieutenant", "Letnan dua"),
    ("Brigadier General", "General de brigada", "General de brigada", "Général de brigade", "Brigadir jenderal"),
    ("Veterinary Surgeon", "Cirujano veterinario", "Cirurgião veterinário", "Chirurgien vétérinaire", "Dokter bedah hewan"),
    ("Lieutenant Colonel", "Teniente coronel", "Tenente-coronel", "Lieutenant-colonel", "Letnan kolonel"),
    ("Agricultural Specialist", "Especialista agrícola", "Especialista agrícola", "Spécialiste agricole", "Spesialis pertanian"),
    ("14K Gold", "Oro de 14 kilates", "Ouro 14 quilates", "Or 14 carats", "Emas 14 karat"),
    ("Old Stead", "Viejo rancho", "Velho sítio", "Vieux domaine", "Peternakan tua"),
    ("Bait Shop", "Tienda de carnada", "Loja de iscas", "Magasin d'appâts", "Toko umpan"),
    ("Still Life", "Naturaleza muerta", "Natureza-morta", "Nature morte", "Alam benda"),
    ("Cost Basis", "Costo base", "Custo base", "Prix de revient", "Harga pokok"),
    ("Blood Bath", "Baño de sangre", "Banho de sangue", "Bain de sang", "Banjir darah"),
    ("Solar Flare", "Erupción solar", "Erupção solar", "Éruption solaire", "Lidah api matahari"),
    ("Point Guard", "Base", "Armador", "Meneur", "Point guard"),
    ("Moving Away", "Mudanza", "Mudança", "Déménagement", "Pindah rumah"),
    ("House Party", "Fiesta en casa", "Festa em casa", "Fête à la maison", "Pesta rumah"),
    ("1-Yr Return", "Rendimiento a 1 año", "Retorno de 1 ano", "Rendement sur 1 an", "Imbal hasil 1 tahun"),
    ("The Kitchen", "La cocina", "A cozinha", "La cuisine", "Dapur"),
    ("Marked Soul", "Alma marcada", "Alma marcada", "Âme marquée", "Jiwa bertanda"),
    ("Truck Driver", "Camionero", "Caminhoneiro", "Chauffeur de camion", "Sopir truk"),
    ("Vice Admiral", "Vicealmirante", "Vice-almirante", "Vice-amiral", "Laksamana madya"),
    ("Green Berets", "Boinas verdes", "Boinas verdes", "Bérets verts", "Beret hijau"),
    ("Acting Skill", "Habilidad de actuación", "Habilidade de atuação", "Talent d'acteur", "Skill akting"),
    ("Running Late", "Voy tarde", "Estou atrasado", "En retard", "Terlambat"),
    ("Nursing Home", "Asilo de ancianos", "Asilo de idosos", "Maison de retraite", "Panti jompo"),
    ("Science Fair", "Feria de ciencias", "Feira de ciências", "Foire scientifique", "Pameran sains"),
    ("Spelling Bee", "Concurso de ortografía", "Soletrando", "Concours d'orthographe", "Lomba ejaan"),
    ("The Neighbor", "El vecino", "O vizinho", "Le voisin", "Tetangga"),
    ("Church Social", "Reunión de la iglesia", "Encontro da igreja", "Réunion paroissiale", "Pertemuan gereja"),
    ("Store Manager", "Gerente de tienda", "Gerente de loja", "Chef de magasin", "Manajer toko"),
    ("Pilot Trainee", "Piloto en prácticas", "Piloto em treino", "Pilote stagiaire", "Pilot magang"),
    ("Deodorant Lab", "Laboratorio de desodorantes", "Laboratório de desodorante", "Labo de déodorant", "Lab deodoran"),
    ("Team Strength", "Fuerza del equipo", "Força do time", "Force de l'équipe", "Kekuatan tim"),
    ("Hand-Me-Downs", "Ropa heredada", "Roupas usadas", "Vêtements d'occasion", "Baju warisan"),
    ("Vice President", "Vicepresidente", "Vice-presidente", "Vice-président", "Wakil presiden"),
    ("Clinical Nurse", "Enfermero clínico", "Enfermeiro clínico", "Infirmier clinicien", "Perawat klinis"),
    ("Moving Company", "Mudancera", "Empresa de mudanças", "Déménageurs", "Jasa pindahan"),
    ("Acting Classes", "Clases de actuación", "Aulas de atuação", "Cours de théâtre", "Kelas akting"),
    ("Study Theology", "Estudiar teología", "Estudar teologia", "Étudier la théologie", "Belajar teologi"),
    ("Midlife Crisis", "Crisis de la mediana edad", "Crise da meia-idade", "Crise de la quarantaine", "Krisis paruh baya"),
    ("Musical Comedy", "Comedia musical", "Comédia musical", "Comédie musicale", "Komedi musikal"),
    ("Special Careers", "Carreras especiales", "Carreiras especiais", "Carrières spéciales", "Karier khusus"),
    ("Associate Nurse", "Enfermero auxiliar", "Enfermeiro auxiliar", "Infirmier auxiliaire", "Perawat pembantu"),
    ("Legal Secretary", "Secretario legal", "Secretário jurídico", "Secrétaire juridique", "Sekretaris hukum"),
    ("Apprentice Chef", "Chef aprendiz", "Chef aprendiz", "Apprenti cuisinier", "Koki magang"),
    ("Investment Bank", "Banco de inversión", "Banco de investimento", "Banque d'affaires", "Bank investasi"),
    ("Plastic Surgeon", "Cirujano plástico", "Cirurgião plástico", "Chirurgien plasticien", "Dokter bedah plastik"),
    ("Charitable Work", "Trabajo benéfico", "Trabalho beneficente", "Œuvres caritatives", "Kerja amal"),
    ("Flight Attendant", "Azafata", "Comissário de bordo", "Steward", "Pramugari"),
    ("School President", "Presidente estudiantil", "Presidente do grêmio", "Président des élèves", "Ketua murid"),
    ("Travel Associate", "Agente de viajes", "Agente de viagens", "Agent de voyage", "Staf travel"),
    ("Insurance Agency", "Agencia de seguros", "Agência de seguros", "Agence d'assurance", "Agen asuransi"),
    ("Borrowed Clothes", "Ropa prestada", "Roupas emprestadas", "Vêtements empruntés", "Baju pinjaman"),
    ("Imaginary Friend", "Amigo imaginario", "Amigo imaginário", "Ami imaginaire", "Teman imajiner"),
    ("Portfolio Report", "Informe de cartera", "Relatório da carteira", "Rapport de portefeuille", "Laporan portofolio"),
    ("Gold Cuban Chain", "Cadena cubana de oro", "Corrente cubana de ouro", "Chaîne cubaine en or", "Rantai Kuba emas"),
    ("Massage Therapist", "Masajista", "Massoterapeuta", "Masseur", "Terapis pijat"),
    ("Managing Director", "Director gerente", "Diretor-gerente", "Directeur général", "Direktur utama"),
    ("Exhibit Associate", "Asistente de exhibición", "Assistente de exposição", "Assistant d'exposition", "Asisten pameran"),
    ("Advanced Clinician", "Clínico avanzado", "Clínico avançado", "Clinicien confirmé", "Klinisi ahli"),
    ("Department Manager", "Jefe de departamento", "Chefe de departamento", "Chef de rayon", "Manajer departemen"),
    ("Assistant Principal", "Subdirector", "Vice-diretor", "Proviseur adjoint", "Wakil kepala sekolah"),
    ("Assistant Superintendent", "Asistente del superintendente", "Assistente do superintendente", "Adjoint du surintendant", "Asisten pengawas"),
    ("Strip Club", "Club de striptease", "Casa noturna", "Club de strip-tease", "Klub striptis"),
    ("Dating App", "App de citas", "App de namoro", "App de rencontre", "Aplikasi kencan"),
    ("Budget Cut", "Recorte de presupuesto", "Corte de orçamento", "Coupe budgétaire", "Pemotongan anggaran"),
    ("Budget Cuts", "Recortes de presupuesto", "Cortes de orçamento", "Coupes budgétaires", "Pemotongan anggaran"),
    ("Lost Tooth", "Diente caído", "Dente perdido", "Dent perdue", "Gigi tanggal"),
    ("Barn Dance", "Baile del establo", "Baile do celeiro", "Bal country", "Pesta dansa kandang"),
    ("Gas Chamber", "Cámara de gas", "Câmara de gás", "Chambre à gaz", "Kamar gas"),
    ("Broken Vase", "Florero roto", "Vaso quebrado", "Vase cassé", "Vas rusak"),
    ("Call Center", "Centro de llamadas", "Call center", "Centre d'appel", "Pusat panggilan"),
    ("high fashion", "alta costura", "alta costura", "haute couture", "mode kelas atas"),
    ("Martial Arts", "Artes marciales", "Artes marciais", "Arts martiaux", "Seni bela diri"),
    ("Family Visit", "Visita familiar", "Visita da família", "Visite familiale", "Kunjungan keluarga"),
    ("Power Outage", "Apagón", "Queda de energia", "Panne de courant", "Mati listrik"),
    ("Black Diamond", "Diamante negro", "Diamante negro", "Diamant noir", "Berlian hitam"),
    ("Liberal Party", "Partido liberal", "Partido liberal", "Parti libéral", "Partai liberal"),
    ("Railway Worker", "Ferroviario", "Ferroviário", "Cheminot", "Pekerja kereta"),
    ("Tank Commander", "Comandante de tanque", "Comandante de tanque", "Chef de char", "Komandan tank"),
    ("Transit Authority", "Autoridad de tránsito", "Autoridade de trânsito", "Régie des transports", "Otoritas transportasi"),
    ("Look the other way", "Hacer la vista gorda", "Fazer vista grossa", "Fermer les yeux", "Pura-pura tidak lihat"),
    ("Hold out", "Aguanta", "Aguente", "Tiens bon", "Bertahan"),
    ("the road", "la carretera", "a estrada", "la route", "jalan"),
    ("Co-Pilot", "Copiloto", "Copiloto", "Copilote", "Kopilot"),
    ("pop star", "estrella pop", "estrela pop", "star de la pop", "bintang pop"),
    ("miss you", "te extraño", "sinto sua falta", "tu me manques", "aku rindu kamu"),
    ("Nap Time", "Hora de la siesta", "Hora do cochilo", "Sieste", "Waktu tidur siang"),
    ("Zit Joke", "Broma de granos", "Piada de espinha", "Blague sur les boutons", "Candaan jerawat"),
    ("Job Loss", "Pérdida del empleo", "Perda do emprego", "Perte d'emploi", "Kehilangan kerja"),
    ("Bad Word", "Palabrota", "Palavrão", "Gros mot", "Kata kasar"),
    ("Hair Dye", "Tinte de pelo", "Tinta de cabelo", "Coloration", "Cat rambut"),
    ("Pop Quiz", "Examen sorpresa", "Prova surpresa", "Interro surprise", "Kuis dadakan"),
    ("Game Day", "Día de partido", "Dia de jogo", "Jour de match", "Hari pertandingan"),
    ("Law Clerk", "Pasante de derecho", "Estagiário jurídico", "Clerc d'avocat", "Panitera hukum"),
    ("Sous Chef", "Sous chef", "Sous chef", "Sous-chef", "Asisten koki"),
    ("Burn Them", "Quémalos", "Queime eles", "Brûle-les", "Bakar mereka"),
    ("Bear Trap", "Trampa para osos", "Armadilha de urso", "Piège à ours", "Perangkap beruang"),
    ("Tech Help", "Ayuda técnica", "Ajuda técnica", "Aide technique", "Bantuan teknis"),
    ("a tornado", "un tornado", "um tornado", "une tornade", "tornado"),
]

MARK = "## --- 2026-12-12 batch 2: ranks, school and life ---"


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
