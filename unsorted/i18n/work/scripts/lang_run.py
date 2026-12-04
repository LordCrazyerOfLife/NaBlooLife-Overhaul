"""Runs opencode over translation batches in parallel, validates and merges them.

Usage (from unsorted/i18n/work/scripts):
    python -I lang_run.py --lang fr [--prefix gl,ru,ui,ev,nw] [--jobs 4] [--model opencode/big-pickle] [--models a,b]
    python -I lang_run.py --lang id [--prefix gl,ru,ui,ev,nw] ...
    python -I lang_run.py --lang espt [--prefix nw] ...          # es/pt: writes events.tsv (3 columns)
    python -I lang_run.py --lang id --no-ai                      # only validate/merge existing .out.tsv

Resumable: a batch with a valid .out.tsv.merged is skipped; valid lines are merged into
i18n/<lang>_*.tsv (or i18n/events.tsv for espt) as they arrive. Every 20 batches it writes
work/<lang>/PROGRESS.txt. If opencode hits a usage limit/quota it saves the per-batch log,
sleeps 10 minutes and retries that batch without counting it as a failed attempt. At the end it
runs `python -I ../build_i18n.py` once.
"""
import collections
import os
import re
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
I18N = os.path.dirname(WORK)

arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
LANG = arg("--lang", "fr")
if LANG not in ("fr", "id", "espt"):
    raise SystemExit("usage: python -I lang_run.py --lang fr|id|espt")

if LANG == "espt":
    B = os.path.join(WORK, "es_pt", "batches")
    INSTR = os.path.join(WORK, "INSTRUCTIONS.md")
    PREFIX = arg("--prefix", "nw").split(",")
    FILES = {"nw": "events.tsv"}
else:
    B = os.path.join(WORK, LANG, "batches")
    INSTR = os.path.join(WORK, LANG, f"INSTRUCTIONS_{LANG.upper()}.md")
    PREFIX = arg("--prefix", "gl,ru,ui,nw,ev").split(",")
    FILES = {
        "gl": f"{LANG}_glossary.tsv",
        "ui": f"{LANG}_ui.tsv",
        "ev": f"{LANG}_events.tsv",
        "ru": f"{LANG}_rules.tsv",
        "nw": f"{LANG}_new.tsv",
    }
BUILD_LANGS = {"fr": "fr", "id": "id", "espt": "es,pt"}[LANG]
os.makedirs(B, exist_ok=True)
PROGRESS = os.path.join(WORK, LANG if LANG != "espt" else "es_pt", "PROGRESS.txt")
JOBS = int(arg("--jobs", "4"))
MODELS = arg("--models", arg("--model", "opencode/big-pickle")).split(",")

PH = re.compile(r"\{[^{}\s]+\}|\$\d|<br>|%[sd]")
PRON = {
    "{he}", "{He}", "{she}", "{She}", "{him}", "{his}", "{His}", "{her}", "{Her}", "{hers}",
    "{himself}", "{herself}", "{T_him}", "{he2}", "{they}", "{them}", "{their}", "{They}", "{Their}",
}
MOJI = re.compile(r"Ã[\x80-\xbf¡-ÿ]|Â[\xa0-\xbf]|â€")
QUOTA = re.compile(
    r"usage limit|quota|rate.?limit|too many requests|\b429\b|insufficient_quota|"
    r"limit reached|exceeded.{0,20}(limit|quota)|out of.{0,20}(credits|tokens)",
    re.I,
)
LOCK = threading.Lock()
STATS = collections.Counter()
DONE_BATCHES = 0
MERGED_LINES = 0
TOTAL_LINES = 0
EXISTING = {}
APPEND_NEEDS_NEWLINE = {}


def existing_keys(path):
    keys = set()
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            if "\t" in line and not line.startswith("#"):
                keys.add(line.split("\t")[0].strip())
    return keys


def load_in(path):
    data = {}
    for line in open(path, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip() or "\t" not in line:
            continue
        i, text = line.split("\t", 1)
        data[i] = text
    return data


def english_of(prefix, src, key):
    """English text used for placeholder validation/merge. Rules use the Spanish hint (last column)."""
    value = src[key]
    if prefix == "ru":
        return value.split("\t")[-1]
    return value.split("\t")[0]


def merge_key(prefix, src, key):
    """Key stored in the .tsv file: regex for rules, English otherwise."""
    return src[key].split("\t")[0]


def validate(prefix, src, out):
    good, bad = {}, 0
    for line in out:
        line = line.rstrip("\n")
        cols = line.split("\t")
        if LANG == "espt":
            if len(cols) != 3 or cols[0] not in src or not cols[1].strip() or not cols[2].strip():
                bad += 1
                continue
            en = english_of(prefix, src, cols[0])
            translated = [cols[1].strip(), cols[2].strip()]
        else:
            if len(cols) != 2 or cols[0] not in src or not cols[1].strip():
                bad += 1
                continue
            en = english_of(prefix, src, cols[0])
            translated = [cols[1].strip()]
        want = collections.Counter(t for t in PH.findall(en) if t not in PRON)
        ok = True
        for tr in translated:
            if MOJI.search(tr):
                ok = False
                break
            got = collections.Counter(PH.findall(tr))
            if got != want or any(t in PRON for t in got):
                ok = False
                break
        if not ok:
            bad += 1
            continue
        good[cols[0]] = translated if LANG == "espt" else translated[0]
    return good, bad


def merge(prefix, src, good):
    target = os.path.join(I18N, FILES[prefix])
    with LOCK:
        keys = EXISTING.setdefault(target, existing_keys(target))
        needs_nl = APPEND_NEEDS_NEWLINE.get(target)
        if needs_nl is None:
            needs_nl = False
            if os.path.exists(target) and os.path.getsize(target):
                with open(target, "rb") as f:
                    f.seek(-1, os.SEEK_END)
                    needs_nl = f.read(1) != b"\n"
            APPEND_NEEDS_NEWLINE[target] = needs_nl
        with open(target, "a", encoding="utf-8", newline="\n") as f:
            if needs_nl:
                f.write("\n")
                APPEND_NEEDS_NEWLINE[target] = False
            for key, value in good.items():
                k = merge_key(prefix, src, key).replace("\t", " ")
                if k in keys:
                    continue
                keys.add(k)
                if LANG == "espt":
                    f.write(f"{k}\t{value[0].replace(chr(9), ' ')}\t{value[1].replace(chr(9), ' ')}\n")
                else:
                    f.write(f"{k}\t{value.replace(chr(9), ' ')}\n")


def write_progress():
    with open(PROGRESS, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"merged {MERGED_LINES} de {TOTAL_LINES} lineas\n")


def tick(merged):
    global DONE_BATCHES, MERGED_LINES
    with LOCK:
        DONE_BATCHES += 1
        MERGED_LINES += merged
        if DONE_BATCHES % 20 == 0:
            write_progress()


def _run(name):
    prefix = name.split("_")[0]
    inp = os.path.join(B, name + ".tsv")
    outp = os.path.join(B, name + ".out.tsv")
    src = load_in(inp)
    if os.path.exists(outp + ".merged"):
        tick(len(src))
        return
    attempt = 0
    while True:
        pending = dict(src)
        if os.path.exists(outp):
            good, _ = validate(prefix, src, open(outp, encoding="utf-8").read().splitlines())
            for key in good:
                pending.pop(key, None)
        if not pending or "--no-ai" in sys.argv:
            break
        model = MODELS[attempt % len(MODELS)]
        if attempt:
            inp2 = os.path.join(B, name + f".r{attempt}.tsv")
            outp2 = os.path.join(B, name + f".r{attempt}.out.tsv")
            with open(inp2, "w", encoding="utf-8", newline="\n") as f:
                for key, value in pending.items():
                    f.write(f"{key}\t{value}\n")
        else:
            inp2, outp2 = inp, outp
        msg = f"Translation job. First read the instructions file and follow it exactly: {INSTR} . INPUT: {inp2} . OUTPUT: {outp2}"
        log = ""
        try:
            res = subprocess.run(
                ["opencode", "run", "--auto", "-m", model, "--title", name, '"' + msg + '"'],
                cwd=WORK,
                timeout=1500,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                encoding="utf-8",
                errors="replace",
                shell=(os.name == "nt"),
            )
            log = f"$ opencode run -m {model}\nreturncode={res.returncode}\n--- stdout ---\n{res.stdout or ''}\n--- stderr ---\n{res.stderr or ''}\n"
        except Exception as exc:
            log = f"$ opencode run -m {model}\nexception={exc!r}\n"
        with open(os.path.join(B, name + f".try{attempt}.log"), "w", encoding="utf-8", newline="\n") as f:
            f.write(log)
        if QUOTA.search(log):
            print(f"{name}: usage limit/quota hit, sleeping 10 min and retrying (not counted)", flush=True)
            time.sleep(600)
            continue  # same batch, same attempt number: quota waits are not failed attempts
        if attempt and os.path.exists(outp2):  # fold retry output into the main out file
            with open(outp, "a", encoding="utf-8", newline="\n") as f:
                f.write(open(outp2, encoding="utf-8").read())
        attempt += 1
        if attempt >= 6:
            break
    if os.path.exists(outp):
        good, bad = validate(prefix, src, open(outp, encoding="utf-8").read().splitlines())
        merge(prefix, src, good)
        open(outp + ".merged", "w").write("ok")
        with LOCK:
            STATS["ok"] += len(good)
            STATS["missing"] += len(src) - len(good)
        print(f"{name}: {len(good)}/{len(src)} merged", flush=True)
        tick(len(good))
    else:
        with LOCK:
            STATS["failed"] += 1
        print(name, "FAILED (no output)", flush=True)
        tick(0)


def run(name):
    try:
        _run(name)
    except Exception as exc:
        with LOCK:
            STATS["failed"] += 1
        print(f"{name}: ERROR {exc!r}", flush=True)
        try:
            tick(0)
        except Exception:
            pass


names = []
if os.path.isdir(B):
    names = sorted(f[:-4] for f in os.listdir(B) if re.fullmatch(r"[a-z]+_\d+\.tsv", f) and f.split("_")[0] in PREFIX)
order = {p: i for i, p in enumerate(PREFIX)}
names.sort(key=lambda n: (order[n.split("_")[0]], n))
TOTAL_LINES = sum(len(load_in(os.path.join(B, n + ".tsv"))) for n in names)
for n in names:
    if os.path.exists(os.path.join(B, n + ".out.tsv.merged")):
        MERGED_LINES += len(load_in(os.path.join(B, n + ".tsv")))
write_progress()
print(len(names), "batches, jobs", JOBS, "models", MODELS, flush=True)
with ThreadPoolExecutor(JOBS) as ex:
    list(ex.map(run, names))
with LOCK:
    write_progress()
print("DONE", dict(STATS), flush=True)
build_cmd = [sys.executable, "-I", "../build_i18n.py", "--langs", BUILD_LANGS]
print("build:", " ".join(build_cmd), flush=True)
subprocess.run(build_cmd, cwd=WORK)
