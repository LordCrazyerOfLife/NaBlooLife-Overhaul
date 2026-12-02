"""Convierte los WAV de DBZ a OGG (dbz/sfx/<clave>.ogg), normaliza el volumen, recorta los muy largos con fade-out
y escribe dbz/dbz-sfx.js con window.FL_DBZ_SFX (clave -> archivo) y window.FL_DBZ_SFX_LEN (clave -> segundos reales).
Uso: python -I _art-src/make_dbz_sfx.py   (necesita ffmpeg con libvorbis)
"""
import json, os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "_art-src", "grids", "Dragon Ball Z Wavs")
OUT = os.path.join(ROOT, "dbz", "sfx")
os.makedirs(OUT, exist_ok=True)

# clave, archivo origen, recorte en segundos (None = completo), estereo
SPEC = [
    # --- tecnicas
    ("kicharge", "trunksburning_charge.wav", None),
    ("kamecharge", "kame_charge.wav", 3.0),
    ("kamehameha", "gokukamehame.wav", None),
    ("kamefire", "kamehameha_fire.wav", 3.2),
    ("masenko", "gokuha.wav", None),
    ("galick", "gallickgun.wav", None),
    ("kiblast", "vegetagallitgunfire.wav", None),
    ("deathbeam", "friezadeathball.wav", None),
    ("kienzan", "krillindestructodisc.wav", None),
    ("spiritbomb", "gokuspiritbomb2_charge.wav", None),
    ("solarflare", "gokusolarflare.wav", None),
    ("teleport", "Instant Transmission.wav", None),
    ("beamcannon", "piccolospecialbeamcannon.wav", None),
    ("finalflash", "vegetafinalflash.wav", None),
    ("warn", "vegetabigbang_charge.wav", None),
    ("burning", "burningattack.wav", None),
    # --- transformaciones
    ("transform", "Normal Transformation.wav", None),
    ("transform2", "Advance Transformation.wav", None),
    ("transform3", "gokutrans.wav", 4.5),
    ("transform4", "gokutrans2.wav", 4.5),
    # --- mundo
    ("dragonball", "Dragon Ball 1.wav", None),
    ("shenron", "Dragon Ball 2.wav", None),
    ("over9000", "vegetaover9000.wav", None),
    ("sparwin", "gokupretty_fun.wav", None),
    ("vwarning", "vegetafair_warning.wav", None),
    ("candy", "fatbuucandyeat.wav", None),
    ("dbzintro", "Dragon Ball Z Short Intro.wav", None),
    # --- musica / secuencias largas (completas o recortadas)
    ("mus_buu", "DBZ Buu Theme.wav", None),
    ("mus_cell", "Cell (compressed).WAV", 12.0),
    ("mus_theme", "Dragon Ball Z Theme.wav", 30.0),
    ("mus_mystic1", "Mystic 1.WAV", 30.0),
    ("mus_mystic2", "Mystic 2.WAV", 30.0),
    ("mus_mystic3", "Mystic 3.WAV", 30.0),
    ("longkame_kid", "Kid Goku Kamehameha.wav", None),
    ("longkame_old", "Older Goku Kamehameha.wav", None),
    ("kamehameha_short", "Kamehameha !.wav", None),
]


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def dur(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path])
    return round(float(r.stdout.strip()), 2)


paths, lens, bad = {}, {}, []
for key, fn, trim in SPEC:
    src = os.path.join(SRC, fn)
    if not os.path.exists(src):
        # algunos nombres cambian de mayusculas
        cand = [f for f in os.listdir(SRC) if f.lower() == fn.lower()]
        if not cand:
            bad.append(fn)
            continue
        src = os.path.join(SRC, cand[0])
    out = os.path.join(OUT, key + ".ogg")
    chain = []
    if trim:
        chain.append(f"atrim=0:{trim}")
        chain.append(f"afade=t=out:st={max(0, trim - 0.5)}:d=0.5")
    chain.append("loudnorm=I=-18:TP=-2:LRA=9")
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", src, "-af", ",".join(chain), "-ac", "1", "-ar", "44100", "-c:a", "libvorbis", "-q:a", "4", out]
    r = run(cmd)
    if r.returncode or not os.path.exists(out):
        bad.append(fn + " :: " + r.stderr[:120])
        continue
    paths[key] = f"dbz/sfx/{key}.ogg"
    lens[key] = dur(out)

js = (
    "/* Generado por _art-src/make_dbz_sfx.py. Claves de sonido del mod DBZ y su duracion real (s). */\n"
    "window.FL_DBZ_SFX = Object.assign(window.FL_DBZ_SFX || {}, " + json.dumps(paths, indent=2) + ");\n"
    "window.FL_DBZ_SFX_LEN = " + json.dumps(lens, indent=2) + ";\n"
)
open(os.path.join(ROOT, "dbz", "dbz-sfx.js"), "w", encoding="utf-8").write(js)
print("ok", len(paths), "archivos;", "fallos:", bad)
tot = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print("peso total", round(tot / 1024), "KB")
for k, v in lens.items():
    print(f"{v:5.2f}s {k}")
