"""Runs opencode over the French batches in parallel, validates and merges. Usage:
   python -I fr_run.py [--prefix gl,ru,ui,ev] [--jobs 4] [--model opencode/big-pickle] [--models a,b]
Resumable: a batch with a valid .out.tsv is skipped; valid lines are merged into i18n/fr_*.tsv as they arrive."""
import os, re, subprocess, sys, time, threading, collections
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.path.dirname(HERE); I18N = os.path.dirname(WORK)
B = os.path.join(WORK, "fr", "batches"); INSTR = os.path.join(WORK, "fr", "INSTRUCTIONS_FR.md")
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
PREFIX = arg("--prefix", "gl,ru,ui,ev").split(","); JOBS = int(arg("--jobs", "4"))
MODELS = arg("--models", arg("--model", "opencode/big-pickle")).split(",")
FILES = {"gl": "fr_glossary.tsv", "ui": "fr_ui.tsv", "ev": "fr_events.tsv", "ru": "fr_rules.tsv"}
PH = re.compile(r"\{[^{}\s]+\}|\$\d|<br>|%[sd]")
PRON = {"{he}", "{He}", "{she}", "{She}", "{him}", "{his}", "{His}", "{her}", "{Her}", "{hers}", "{himself}", "{herself}", "{T_him}", "{he2}", "{they}", "{them}", "{their}", "{They}", "{Their}"}
lock = threading.Lock(); stats = collections.Counter()
MOJI = re.compile(r"Ã[\x80-\xbf¡-ÿ]|Â[\xa0-\xbf]|â€")

def load_in(path):
    d = {}
    for l in open(path, encoding="utf-8"):
        l = l.rstrip("\n")
        if l.strip(): i, t = l.split("\t", 1); d[i] = t
    return d

def validate(prefix, src, out):
    good, bad = {}, 0
    for l in out:
        l = l.rstrip("\n")
        c = l.split("\t")
        if len(c) != 2 or c[0] not in src or not c[1].strip(): bad += 1; continue
        en = src[c[0]].split("\t")[-1] if prefix == "ru" else src[c[0]].split("\t")[0]; fr = c[1].strip()  # rules: placeholders come from the Spanish hint
        if MOJI.search(fr): bad += 1; continue
        want = collections.Counter(t for t in PH.findall(en) if t not in PRON)
        got = collections.Counter(PH.findall(fr))
        if got != want or any(t in PRON for t in got): bad += 1; continue
        good[c[0]] = fr
    return good, bad

def merge(prefix, src, good):
    with lock, open(os.path.join(I18N, FILES[prefix]), "a", encoding="utf-8", newline="\n") as f:
        for i, fr in good.items():
            f.write(src[i].split("\t")[0].replace("\t", " ") + "\t" + fr.replace("\t", " ") + "\n")

def run(name):
    prefix = name.split("_")[0]
    inp = os.path.join(B, name + ".tsv"); outp = os.path.join(B, name + ".out.tsv")
    if os.path.exists(outp + ".merged"): return
    src = load_in(inp)
    for attempt in range(6):
        model = MODELS[attempt % len(MODELS)]
        pending = {k: v for k, v in src.items()}
        if os.path.exists(outp):
            g, _ = validate(prefix, src, open(outp, encoding="utf-8").read().splitlines())
            for k in g: pending.pop(k, None)
        if not pending or "--no-ai" in sys.argv: break  # --no-ai: only validate and merge what another AI already wrote
        if attempt:  # retry only the missing/invalid lines in a fresh input
            inp2 = os.path.join(B, name + f".r{attempt}.tsv"); outp2 = os.path.join(B, name + f".r{attempt}.out.tsv")
            with open(inp2, "w", encoding="utf-8", newline="\n") as f:
                for k, v in pending.items(): f.write(f"{k}\t{v}\n")
        else: inp2, outp2 = inp, outp
        msg = f"Translation job. First read the instructions file and follow it exactly: {INSTR} . INPUT: {inp2} . OUTPUT: {outp2}"
        try:
            subprocess.run(["opencode", "run", "--auto", "-m", model, "--title", name, '"' + msg + '"'], cwd=WORK, timeout=1500,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, shell=(os.name == "nt"))
        except Exception as e:
            print(name, "error", e, flush=True)
        if attempt and os.path.exists(outp2):  # fold retry output into the main out file
            with open(outp, "a", encoding="utf-8", newline="\n") as f: f.write(open(outp2, encoding="utf-8").read())
    if os.path.exists(outp):
        good, bad = validate(prefix, src, open(outp, encoding="utf-8").read().splitlines())
        merge(prefix, src, good); open(outp + ".merged", "w").write("ok")
        stats["ok"] += len(good); stats["missing"] += len(src) - len(good)
        print(f"{name}: {len(good)}/{len(src)} merged", flush=True)
    else:
        stats["failed"] += 1; print(name, "FAILED (no output)", flush=True)

names = sorted(f[:-4] for f in os.listdir(B) if re.fullmatch(r"[a-z]+_\d+\.tsv", f) and f.split("_")[0] in PREFIX)
order = {p: i for i, p in enumerate(PREFIX)}; names.sort(key=lambda n: (order[n.split("_")[0]], n))
print(len(names), "batches, jobs", JOBS, "models", MODELS, flush=True)
with ThreadPoolExecutor(JOBS) as ex: list(ex.map(run, names))
print("DONE", dict(stats), flush=True)
