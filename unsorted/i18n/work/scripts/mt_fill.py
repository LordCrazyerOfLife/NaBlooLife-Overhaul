"""Fills the MISSING rows of i18n/<lang>_{ui,events,rules,glossary,new}.tsv using the public
Google Translate web endpoint (no API key), because the opencode free quota is exhausted.

Why this exists: work/scripts/lang_run.py drives `opencode run` in batches; when the free model
quota runs out nothing else can be produced. This script does the same job (translate only the
keys that are still missing, validate placeholders exactly like lang_run.py, append to the same
.tsv files) with a plain MT call.

Usage (from unsorted/i18n/work/scripts):
    python -I mt_fill.py --lang fr [--workers 6] [--batch 25] [--limit N] [--dry]

Notes
- Placeholders {name} {1} ... and $1 are masked as [[N]] before translating and restored after,
  so the MT engine can never translate or drop their content.
- Pronoun placeholders ({he} {him} ... ) are replaced by the plain English word, which makes the
  engine output a native pronoun for the target language (required by the style rules).
- English "you/your" are rewritten as "thou/thy/thee" before translating: Google then produces
  the informal register the game uses (French "tu", Indonesian "kamu/aku").
- Every line is validated (same placeholder multiset, no pronoun tokens, no mojibake). Lines that
  fail are retried alone and, if still bad, left out and listed in the final report.
"""
import collections
import json
import os
import re
import sys
import threading
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
I18N = os.path.dirname(WORK)

arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
LANG = arg("--lang", "fr")
if LANG not in ("fr", "id"):
    raise SystemExit("usage: python -I mt_fill.py --lang fr|id")
WORKERS = int(arg("--workers", "6"))
BATCH = int(arg("--batch", "25"))
LIMIT = int(arg("--limit", "0"))
DRY = "--dry" in sys.argv
SEP = " <<S>> "
ENDPOINT = "https://translate.googleapis.com/translate_a/single"



def post(s):
    """Indonesian: the engine leans formal (Anda/Saya); the game uses aku/kamu."""
    if LANG != "id":
        return s
    s = re.sub(r"\bAnda\b", "Kamu", s)
    s = re.sub(r"\banda\b", "kamu", s)
    s = re.sub(r"\bEngkau\b", "Kamu", s)
    s = re.sub(r"\bengkau\b", "kamu", s)
    s = re.sub(r"\bSaya\b", "Aku", s)
    s = re.sub(r"\bsaya\b", "aku", s)
    return s


PH = re.compile(r"\{[^{}\s]+\}|\$\d")
PRON = {
    "{he}", "{He}", "{she}", "{She}", "{him}", "{his}", "{His}", "{her}", "{Her}", "{hers}",
    "{himself}", "{herself}", "{T_him}", "{he2}", "{they}", "{them}", "{their}", "{They}", "{Their}",
}
PRON_WORD = {
    "he": "he", "she": "she", "him": "him", "his": "his", "her": "her", "hers": "hers",
    "himself": "himself", "herself": "herself", "T_him": "him", "he2": "he",
    "they": "they", "them": "them", "their": "their",
}
MOJI = re.compile(r"Ã[\x80-\xbf¡-ÿ]|Â[\xa0-\xbf]|â€")

YOU = [
    (re.compile(r"\byourself\b", re.I), {"low": "thyself", "cap": "Thyself"}),
    (re.compile(r"\byourselves\b", re.I), {"low": "thyselves", "cap": "Thyselves"}),
    (re.compile(r"\byours\b", re.I), {"low": "thine", "cap": "Thine"}),
    (re.compile(r"\byour\b", re.I), {"low": "thy", "cap": "Thy"}),
    (re.compile(r"\byou['’]re\b", re.I), {"low": "thou art", "cap": "Thou art"}),
    (re.compile(r"\byou['’]ve\b", re.I), {"low": "thou hast", "cap": "Thou hast"}),
    (re.compile(r"\byou['’]ll\b", re.I), {"low": "thou wilt", "cap": "Thou wilt"}),
    (re.compile(r"\byou\b", re.I), {"low": "thou", "cap": "Thou"}),
]


def read_tsv(name):
    path = os.path.join(I18N, name)
    out = []
    if not os.path.exists(path):
        return out
    for line in open(path, encoding="utf-8"):
        line = line.rstrip("\r\n")
        if not line.strip() or line.startswith("#"):
            continue
        out.append(line.split("\t"))
    return out


def theend(rows, col):
    return {r[0].strip() for r in rows if len(r) > col and r[col].strip()}


def regex_you(text):
    """The text as the engine sees it (informal rewrite), to detect second-person wording."""
    for rx, words in YOU:
        text = rx.sub(lambda m: words["cap"] if m.group(0)[:1].isupper() else words["low"], text)
    return text


def protect(text, lang):
    """Mask placeholders / pronouns, switch to informal register.

    Returns (masked, slots, prefixed): `prefixed` is True when a "Thou, " lead was added to force
    the informal French imperative (the engine copies the pronoun's register).
    """
    slots = []

    def tok(m):
        s = m.group(0)
        slots.append(s)
        return f"[[{len(slots) - 1}]]"

    def pron(m):
        name = m.group(0)[1:-1]
        word = PRON_WORD.get(name) or PRON_WORD.get(name.lower()) or name
        if name[:1].isupper():
            word = word[:1].upper() + word[1:]
        slots.append(None)  # marker: no restore, the word is already the translation
        return word

    text = re.sub(r"\{[^{}\s]+\}", lambda m: pron(m) if m.group(0) in PRON else tok(m), text)
    text = PH.sub(tok, text)
    had_you = bool(re.search(r"\b(you|your|yours|yourself)\b", text, re.I))
    for rx, words in YOU:
        text = rx.sub(lambda m: words["cap"] if m.group(0)[:1].isupper() else words["low"], text)
    prefixed = False
    if LANG == "fr" and not had_you:
        words = text.split()
        if 0 < len(words) <= 6 and not text.rstrip().endswith(".") and text[:1].isupper():
            text = "Thou, " + text
            prefixed = True
    return text, slots, prefixed


def restore(text, slots):
    def back(m):
        i = int(m.group(1))
        return slots[i] if 0 <= i < len(slots) and slots[i] is not None else ""

    return re.sub(r"\[\[(\d+)\]\]", back, text)


GATE = threading.Lock()
NEXT_AT = [0.0]
MIN_INTERVAL = float(arg("--interval", "0.35"))


def translate(chunk, source_lang):
    body = urllib.parse.urlencode(
        [("client", "gtx"), ("sl", source_lang), ("tl", LANG), ("dt", "t"), ("q", SEP.join(chunk))]
    ).encode()
    req = urllib.request.Request(
        ENDPOINT,
        data=body,
        headers={
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        },
    )
    for attempt in range(8):
        with GATE:  # one request slot at a time; 429 pushes the whole gate back
            wait = NEXT_AT[0] - time.time()
            NEXT_AT[0] = max(NEXT_AT[0], time.time()) + MIN_INTERVAL
        if wait > 0:
            time.sleep(wait)
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = json.load(resp)
            return "".join(seg[0] for seg in data[0])
        except urllib.error.HTTPError as exc:
            if exc.code == 429:
                pause = min(600, 60 * (attempt + 1))
                with GATE:
                    NEXT_AT[0] = time.time() + pause
                print(f"      429: pausing {pause}s", flush=True)
                continue
            if attempt == 7:
                raise
            time.sleep(5 * (attempt + 1))
        except Exception:
            if attempt == 7:
                raise
            time.sleep(5 * (attempt + 1))


def check(en, tr):
    if not tr.strip() or "\t" in tr or "\n" in tr or SEP.strip() in tr:
        return False
    if MOJI.search(tr):
        return False
    want = collections.Counter(t for t in PH.findall(en) if t not in PRON)
    got = collections.Counter(PH.findall(tr))
    if got != want or any(t in PRON for t in got):
        return False
    return True


LOCK = threading.Lock()
REPORT = collections.Counter()
FAILS = []


def do_batch(items):
    """items: list of (target, key, source_text, source_lang). Translates and appends via callback."""
    masked = []
    for target, key, text, slang in items:
        m, slots, pre = protect(text, slang)
        masked.append((m, slots, pre))
    try:
        out = translate([m[0] for m in masked], items[0][3])
    except Exception:
        out = None
    if out is None:
        parts = [None] * len(items)
    else:
        parts = [p.strip() for p in out.split("<<S>>")]
        if len(parts) != len(items):
            parts = [None] * len(items)

    def clean(i):
        part = parts[i]
        _, slots, pre = masked[i]
        tr = restore(part, slots) if part is not None else ""
        if pre:
            tr = re.sub(r"^(?:Toi\s*[,:!]\s*|Toi\s+)", "", tr.strip())
            if tr:
                tr = tr[0].upper() + tr[1:]
        return tr if part is not None and check(items[i][2], tr) else None

    good = [clean(i) if parts[i] is not None else None for i in range(len(items))]
    # French: the engine sometimes slips back to "vous" in long sentences. If the source
    # addressed the player, retry once with the "Thou, " lead that forces the informal form.
    if LANG == "fr":
        for i, (target, key, text, slang) in enumerate(items):
            if good[i] is None or not re.search(r"\b[Vv]ous\b|\b[Vv]otre\b|\b[Vv]os\b", good[i] or ""):
                continue
            if not re.search(r"\b(thou|thy|thee)\b", regex_you(text), re.I):
                continue
            if masked[i][2]:
                continue
            try:
                single = translate(["Thou, " + masked[i][0]], slang).strip()
                single = re.sub(r"^(?:Toi\s*[,:!]\s*|Toi\s+)", "", single)
                parts[i] = single
                fixed = clean(i)
                if fixed and not re.search(r"\b[Vv]ous\b|\b[Vv]otre\b|\b[Vv]os\b", fixed):
                    good[i] = fixed
            except Exception:
                pass

    # the engine answered for a line but it failed validation -> retry that one alone;
    # network-level failures are left for the next run (no retry storm)
    for i in range(len(items)):
        if parts[i] is None or good[i] is not None:
            continue
        try:
            single = translate([masked[i][0]], items[i][3])
            parts[i] = single.strip()
            good[i] = clean(i)
        except Exception:
            good[i] = None
    with LOCK:
        for (target, key, text, slang), tr in zip(items, good):
            if tr is None:
                REPORT["failed"] += 1
                FAILS.append((target, key, text))
            else:
                append_row(target, key, post(tr))
                REPORT[target] += 1
        REPORT["batches"] += 1
        if REPORT["batches"] % 40 == 0:
            print(f"  {REPORT['batches']} batches, {sum(v for k, v in REPORT.items() if k not in ('failed', 'batches'))} strings", flush=True)


OPEN = {}
SEEN = {}


def append_row(target, key, tr):
    f = OPEN.get(target)
    if f is None:
        path = os.path.join(I18N, target)
        SEEN[target] = set()
        if os.path.exists(path):
            for line in open(path, encoding="utf-8"):
                if "\t" in line and not line.startswith("#"):
                    SEEN[target].add(line.split("\t")[0].strip())
        f = open(path, "a", encoding="utf-8", newline="\n")
        if os.path.getsize(path) if os.path.exists(path) else 0:
            with open(path, "rb") as g:
                g.seek(-1, os.SEEK_END)
                if g.read(1) != b"\n":
                    f.write("\n")
        OPEN[target] = f
    k = key.replace("\t", " ")
    if k in SEEN[target]:
        return
    SEEN[target].add(k)
    f.write(f"{k}\t{tr.replace(chr(9), ' ').replace(chr(10), ' ')}\n")
    f.flush()


def main():
    jobs = []  # (target_file, key, source_text, source_lang)
    ui = read_tsv(f"{LANG}_ui.tsv")
    ev = read_tsv(f"{LANG}_events.tsv")
    gl = read_tsv(f"{LANG}_glossary.tsv")
    ru = read_tsv(f"{LANG}_rules.tsv")
    nw = read_tsv(f"{LANG}_new.tsv")

    def add(rows, src_rows, col, slang, name):
        done = theend(rows, 1)
        for r in src_rows:
            key = r[0].strip()
            if not key or key in done:
                continue
            done.add(key)
            jobs.append((name, key, r[col].strip(), slang))

    add(ui, read_tsv("ui.tsv"), 0, "en", f"{LANG}_ui.tsv")
    add(ev, read_tsv("events.tsv"), 0, "en", f"{LANG}_events.tsv")
    add(gl, read_tsv("glossary.tsv"), 0, "en", f"{LANG}_glossary.tsv")
    add(ru, [(r[0], r[1]) for r in read_tsv("rules.tsv")], 1, "es", f"{LANG}_rules.tsv")

    # strings extracted from the game but absent from the three dictionaries above
    known = theend(read_tsv("ui.tsv"), 0) | theend(read_tsv("events.tsv"), 0) | theend(read_tsv("glossary.tsv"), 0)
    nw_path = os.path.join(WORK, "new_strings.txt")
    if os.path.exists(nw_path):
        done = theend(nw, 1)
        seen = set()
        for line in open(nw_path, encoding="utf-8"):
            s = line.rstrip("\r\n").strip()
            if not s or s in seen:
                continue
            seen.add(s)
            if s in known or s in done:
                continue
            done.add(s)
            jobs.append((f"{LANG}_new.tsv", s, s, "en"))

    if LIMIT:
        jobs = jobs[:LIMIT]
    print(f"{LANG}: {len(jobs)} missing strings, workers {WORKERS}, batch {BATCH}", flush=True)
    if DRY or not jobs:
        return

    chunks = [jobs[i : i + BATCH] for i in range(0, len(jobs), BATCH)]
    t0 = time.time()
    done_chunks = 0
    workers = WORKERS
    with ThreadPoolExecutor(workers) as ex:
        list(ex.map(do_batch, chunks))
    for f in OPEN.values():
        f.close()
    with open(os.path.join(WORK, LANG, "mt_fails.tsv"), "w", encoding="utf-8", newline="\n") as f:
        for target, key, text in FAILS:
            f.write(f"{target}\t{key}\t{text}\n")
    print(f"{LANG}: done in {time.time() - t0:.0f}s | {dict(REPORT)} | failed {len(FAILS)}", flush=True)


if __name__ == "__main__":
    main()
