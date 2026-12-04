"""Bulk translation with Google Translate; anything that fails the checks goes to a fix list for the agents.

  python3 gt.py <lang> [<lang>...]     translate every menu / glossary / event text a language doesn't have yet
                                       (resumable: run it again and it continues where it stopped)

- {placeholders} are swapped for <x0>, <x1>... so Google leaves them alone, and put back afterwards.
- Pronoun placeholders ({he}, {his}...) are filled by the game with English words, so Google gets the plain English
  word ("he", "his") and writes the language's own pronoun.
- Each line is checked like an agent's (same placeholders, no leftover English pronoun placeholders, not empty).
  Good lines go straight into langs/<lang>.<kind>.tsv; bad ones go to work4/fix/<lang>.<kind>.tsv for the agents.
- Many lines go in one request (one per line, ~4,500 characters); if Google returns a different number of lines, the
  request is split in half and retried.
Rules (regex replacements with $1, $2) are not done here: they go to the agents.
"""
import json, os, re, sys, threading, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from translate_jobs import check, english, have, HERE, PRONOUNS, TOK
from jobs3 import raw_rows, nothing_to_translate

GOOGLE = {"zh": "zh-CN"}  # game code -> Google code where they differ
FIX = os.path.join(HERE, "work4", "fix")
PRONOUN_WORD = {"{he}": "he", "{He}": "He", "{she}": "she", "{She}": "She", "{him}": "him", "{his}": "his",
                "{His}": "His", "{her}": "her", "{Her}": "Her", "{himself}": "himself", "{herself}": "herself",
                "{T_him}": "him", "{T_he}": "he", "{T_He}": "He", "{he2}": "he", "{he3}": "he"}
lock = threading.Lock()


THREADS = int(os.environ.get("GT_THREADS", "1"))  # requests at once (Google throttles bursts)
DELAY = float(os.environ.get("GT_DELAY", "1.2"))  # pause after each request, in seconds


def google(text, lang, tries=12):
    body = urllib.parse.urlencode({"client": "gtx", "sl": "en", "tl": GOOGLE.get(lang, lang), "dt": "t", "q": text}).encode()
    for attempt in range(tries):
        try:
            req = urllib.request.Request("https://translate.googleapis.com/translate_a/single", data=body,
                                         headers={"User-Agent": "Mozilla/5.0", "Content-Type": "application/x-www-form-urlencoded;charset=utf-8"})
            with urllib.request.urlopen(req, timeout=40) as r:
                data = json.loads(r.read().decode("utf-8"))
            time.sleep(DELAY)
            return "".join(seg[0] for seg in data[0] if seg[0])
        except Exception as e:  # rate limits ("429 Too Many Requests") and network hiccups: wait longer each time
            wait = min(600, 30 * 2 ** attempt) if "429" in str(e) else min(60, 3 * 2 ** attempt)
            print(f"  waiting {wait}s ({e})", flush=True)
            time.sleep(wait)
            last = e
    raise RuntimeError(f"Google kept failing: {last}")


def protect(en):
    toks = []
    def sub(m):
        t = m.group(0)
        if t in PRONOUN_WORD:
            return PRONOUN_WORD[t]
        toks.append(t)
        return f"<x{len(toks) - 1}>"
    return TOK.sub(sub, en), toks


def restore(tr, toks):
    for i, t in enumerate(toks):
        tr = re.sub(rf"<\s*x\s*{i}\s*>", lambda m: t, tr, count=1)
    return tr.strip()


def translate_lines(lines, lang):
    """Translated lines, same count and order; splits the request when Google merges or splits lines."""
    prepared = [protect(l) for l in lines]
    out = google("\n".join(p[0] for p in prepared), lang).split("\n")
    if len(out) != len(lines):
        if len(lines) == 1:
            return [restore(" ".join(out), prepared[0][1])]
        mid = len(lines) // 2
        return translate_lines(lines[:mid], lang) + translate_lines(lines[mid:], lang)
    fix = lambda en, tr: tr[:1].upper() + tr[1:] if en[:1].isupper() and tr[:1].islower() else tr  # keep the capital
    return [fix(l, restore(o, p[1])) for l, o, p in zip(lines, out, prepared)]


def problems(en, tr):
    want = sorted(t for t in TOK.findall(en) if t not in PRONOUNS)
    got = sorted(t for t in TOK.findall(tr) if t not in PRONOUNS)
    out = []
    if not tr:
        out.append("empty")
    if want != got:
        out.append(f"placeholders {want} vs {got}")
    if re.search(r"<\s*x\s*\d+\s*>", tr):
        out.append("leftover <x> marker")
    if "\t" in tr:
        out.append("tab")
    return out


def todo(lang, kind):
    got = have(lang, kind)
    fixfile = os.path.join(FIX, f"{lang}.{kind}.tsv")
    if os.path.exists(fixfile):  # already waiting for an agent to fix
        got |= {l.split("\t")[0] for l in open(fixfile, encoding="utf-8")}
    items = [e[0] for e in english(kind) if e[0] not in got]
    if kind == "events":
        menus = {e[0].lower() for e in english("ui")}
        skip = {c[0].strip() for c in raw_rows("events") if nothing_to_translate(c)}
        items = [e for e in items if e.lower() not in menus and e not in skip]
    return items


def chunks(items, limit=4500):
    cur, size = [], 0
    for it in items:
        if cur and size + len(it) + 1 > limit:
            yield cur
            cur, size = [], 0
        cur.append(it.replace("\n", " "))
        size += len(it) + 1
    if cur:
        yield cur


def run(lang):
    os.makedirs(FIX, exist_ok=True)
    for kind in os.environ.get("GT_KINDS", "ui,glossary,events").split(","):
        items = todo(lang, kind)
        if not items:
            print(f"{lang} {kind}: nothing to do", flush=True)
            continue
        good = bad = 0
        t0 = time.time()

        def job(batch):
            nonlocal good, bad
            res = translate_lines(batch, lang)
            ok_rows, bad_rows = [], []
            for en, tr in zip(batch, res):
                p = problems(en, tr)
                (bad_rows if p else ok_rows).append((en, tr, "; ".join(p)))
            with lock:
                with open(os.path.join(HERE, "langs", f"{lang}.{kind}.tsv"), "a", encoding="utf-8") as f:
                    for en, tr, _ in ok_rows:
                        f.write(f"{en}\t{tr}\n")
                with open(os.path.join(FIX, f"{lang}.{kind}.tsv"), "a", encoding="utf-8") as f:
                    for en, tr, why in bad_rows:
                        f.write(f"{en}\t{tr}\t{why}\n")
                good += len(ok_rows)
                bad += len(bad_rows)

        with ThreadPoolExecutor(THREADS) as pool:
            list(pool.map(job, list(chunks(items))))
        print(f"{lang} {kind}: {good} translated, {bad} to fix ({time.time() - t0:.0f}s)", flush=True)


if __name__ == "__main__":
    for lang in sys.argv[1:]:
        run(lang)
