"""Fills the MISSING rows of i18n/<lang>_{ui,events,rules,glossary,new}.tsv with a LOCAL
neural MT engine (Argos Translate / ctranslate2). No network, no API key, no quota.

Why this exists: work/scripts/lang_run.py drives `opencode run` (free quota exhausted) and
work/scripts/mt_fill.py calls the public Google endpoint (this IP is rate-limited: 429/403,
Bing 401, Yandex 403, LibreTranslate mirrors down). Argos runs on the same machine, so it
cannot be blocked; it translates ~25 lines/s batched on 4 cores.

Same contract as mt_fill.py: only missing keys are produced, placeholders are masked and
validated, pronoun placeholders become native pronouns, English you/your is rewritten to
thou/thy so the engine keeps the informal register, and results are appended (resumable).

Usage (from unsorted/i18n/work/scripts):
    python -I mt_local.py --lang fr [--limit N] [--chunk 256] [--dry]

Notes
- Rules come from the Spanish column, so they pivot es -> en -> target.
- --chunk is how many strings go into one translate_batch; bigger is faster, not better.
"""
import collections
import os
import re
import sys
import time

import ctranslate2
import argostranslate.package as apkg

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
I18N = os.path.dirname(WORK)

arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
LANG = arg("--lang", "fr")
if LANG not in ("fr", "id"):
    raise SystemExit("usage: python -I mt_local.py --lang fr|id")
CHUNK = int(arg("--chunk", "256"))
LIMIT = int(arg("--limit", "0"))
LOG_EVERY = int(arg("--log-every", "200"))
THREADS = int(arg("--threads", str(os.cpu_count() or 4)))
DRY = "--dry" in sys.argv
DEBUG = "--debug" in sys.argv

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
BADSENT = re.compile(r"\[\[\d+\]\]|\bBLANK\d|\bunk\b", re.I)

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


# ---------------------------------------------------------------- engine
class MT:
    """en -> target (+ optional es -> en pivot) using the Argos package files directly."""

    def __init__(self, target):
        self.main = self._load("en", target)
        self._pivot = None

    @property
    def pivot(self):
        if self._pivot is None:
            self._pivot = self._load("es", "en")
        return self._pivot

    @staticmethod
    def _load(frm, to):
        pkgs = [p for p in apkg.get_installed_packages() if p.from_code == frm and p.to_code == to]
        if not pkgs:
            raise SystemExit(
                f"missing Argos package {frm}->{to}. Install it with:\n"
                f"  python -c \"import argostranslate.package as p; p.update_package_index(); "
                f"[p.install_from_path(x.download()) for x in p.get_available_packages() "
                f"if x.from_code=='{frm}' and x.to_code=='{to}']\""
            )
        pkg = [p for p in pkgs if p.type == "translate"][0]
        tr = ctranslate2.Translator(
            os.path.join(pkg.package_path, "model"),
            device="cpu",
            compute_type="int8",
            intra_threads=max(1, THREADS),
        )
        return tr, pkg.tokenizer, pkg.target_prefix

    @staticmethod
    def _run(hop, texts, beam):
        tr, tok, prefix = hop
        toks = [tok.encode(t) for t in texts]
        kwargs = dict(
            beam_size=beam,
            num_hypotheses=1,
            max_batch_size=256,
            batch_type="tokens",
            replace_unknowns=True,
            # a fixed 512 lets a pathological sentence decode for minutes; scale it to the input
            max_decoding_length=min(512, max(64, 3 * max((len(t) for t in toks), default=1) + 20)),
        )
        if prefix:
            kwargs["target_prefix"] = [[prefix]] * len(toks)
        out = tr.translate_batch(toks, **kwargs)
        res = []
        for hyp, src in zip(out, toks):
            if not src:  # empty input: ctranslate2 still needs one row
                res.append("")
                continue
            val = tok.decode(hyp.hypotheses[0])
            if prefix and val.startswith(prefix):
                val = val[len(prefix):]
            res.append(val.lstrip())
        return res

    def translate(self, texts, beam=1, from_spanish=False):
        out = list(texts)
        if from_spanish:
            out = self._run(self.pivot, out, beam)
        return self._run(self.main, out, beam)


# ---------------------------------------------------------------- text prep
# last resort: the engine never drops a plausible personal name, unlike the fake sentinels
NAMES = ["Xavier", "Yvonne", "Zacharie", "Wilfried", "Victorine", "Ulysse", "Timothée", "Sabine"]


def tok_encode(i):
    """Placeholder sentinel: zqx<letters>zqz.

    Brackets and digits do not survive this engine ("[[0]]" comes back as "[0]" or "zqxizqz"),
    but a plain lowercase token passes through ctranslate2 untouched.
    """
    i += 1
    s = ""
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(97 + r) + s
    return f"zqx{s}zqz"


def tok_decode(s):
    n = 0
    for ch in s:
        n = n * 26 + (ord(ch) - 96)
    return n - 1


def protect(text, style="low"):
    """Mask placeholders / pronouns and switch to the informal register.

    `style` picks the placeholder sentinel: the engine sometimes swallows the lowercase form,
    so failures are retried with `cap` / `num` before giving up.
    Returns (masked_text, slots, prefixed, squash).
    """
    slots = []
    squash = "}{" in text

    def tok(m):
        slots.append(m.group(0))
        i = len(slots) - 1
        if style == "cap":
            return tok_encode(i)[:3].upper() + tok_encode(i)[3:]
        if style == "num":
            return f"Qzx{i}qzx"
        if style == "name":
            return NAMES[i % len(NAMES)]
        return tok_encode(i)

    def pron(m):
        name = m.group(0)[1:-1]
        word = PRON_WORD.get(name) or PRON_WORD.get(name.lower()) or name
        if name[:1].isupper():
            word = word[:1].upper() + word[1:]
        slots.append(None)  # the word itself is already the translation
        return word

    text = re.sub(r"\{[^{}\s]+\}", lambda m: pron(m) if m.group(0) in PRON else tok(m), text)
    text = PH.sub(tok, text)
    # two masks glued together ("{4}{5}") come back mangled, so always leave a space between them
    text = re.sub(r"(zqz)(?=zqx)", r"\1 ", text)
    had_you = bool(re.search(r"\b(you|your|yours|yourself)\b", text, re.I))
    for rx, words in YOU:
        text = rx.sub(lambda m: words["cap"] if m.group(0)[:1].isupper() else words["low"], text)
    prefixed = False
    # the "Thou," lead forces the informal imperative, but on a fragment it makes the engine
    # rewrite (and drop) the whole string, so it is only used on plain short imperatives
    if LANG == "fr" and not had_you and not re.search(r"zqx|·|\{", text):
        words = text.split()
        if 0 < len(words) <= 6 and not text.rstrip().endswith(".") and text[:1].isupper():
            text = "Thou, " + text
            prefixed = True
    return text, slots, prefixed, squash


def restore(text, slots, squash=False, styles_used=()):
    def back(m):
        i = int(m.group(1))
        return slots[i] if 0 <= i < len(slots) and slots[i] is not None else ""

    def back_tok(m):
        i = tok_decode(m.group(1).lower())
        return slots[i] if 0 <= i < len(slots) and slots[i] is not None else ""

    def back_num(m):
        i = int(m.group(1))
        return slots[i] if 0 <= i < len(slots) and slots[i] is not None else ""

    text = re.sub(r"zqx([a-z]+)zqz", back_tok, text, flags=re.I)
    text = re.sub(r"Qzx(\d+)qzx", back_num, text, flags=re.I)

    def back_name(m):
        i = NAMES.index(m.group(0)) if m.group(0) in NAMES else -1
        return slots[i] if 0 <= i < len(slots) and slots[i] is not None else m.group(0)

    if "name" in styles_used:
        text = re.sub(r"\b(?:%s)\b" % "|".join(NAMES), back_name, text)
    # legacy masks from the first runs (kept so old failures can be re-validated)
    text = re.sub(r"\[\[\s*(\d+)\s*\]?\]?", back, text)
    if squash:  # placeholders that were glued in the source go back glued
        text = re.sub(r"(?<=})\s+(?=\{)", "", text)
    return text


def post(s):
    if LANG != "id":
        return s
    s = re.sub(r"\bAnda\b", "Kamu", s)
    s = re.sub(r"\banda\b", "kamu", s)
    s = re.sub(r"\bEngkau\b", "Kamu", s)
    s = re.sub(r"\bengkau\b", "kamu", s)
    s = re.sub(r"\bSaya\b", "Aku", s)
    s = re.sub(r"\bsaya\b", "aku", s)
    return s


def check(en, tr):
    if not tr.strip() or "\t" in tr or "\n" in tr:
        return False
    if MOJI.search(tr) or BADSENT.search(tr):
        return False
    want = collections.Counter(t for t in PH.findall(en) if t not in PRON)
    got = collections.Counter(PH.findall(tr))
    if got != want or any(t in PRON for t in got):
        return False
    return True


# ---------------------------------------------------------------- tsv io
def regex_to_english(pattern):
    """Turns a rules.tsv regex back into the English sentence it matches.

    The Spanish column is not usable as a pivot (the es->en model degenerates), but the regex
    itself is literal English with the variable parts in groups: `^I bought (.+) tickets\\.$`
    becomes `I bought {1} tickets.`, which translates cleanly.
    """
    s = pattern
    if s.startswith("^"):
        s = s[1:]
    if s.endswith("$") and not s.endswith("\\$"):
        s = s[:-1]
    out, n, i = [], 0, 0
    while i < len(s):
        ch = s[i]
        if ch == "\\" and i + 1 < len(s):
            out.append(s[i + 1])
            i += 2
            continue
        if ch == "(":
            depth, j = 1, i + 1
            while j < len(s) and depth:
                if s[j] == "\\":
                    j += 2
                    continue
                if s[j] == "(":
                    depth += 1
                elif s[j] == ")":
                    depth -= 1
                j += 1
            n += 1
            out.append("{%d}" % n)
            i = j
            continue
        out.append(ch)
        i += 1
    return "".join(out)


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


def keyset(rows, col=1):
    return {r[0].strip() for r in rows if len(r) > col and r[col].strip()}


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
        if os.path.exists(path) and os.path.getsize(path):
            with open(path, "rb") as g:
                g.seek(-1, os.SEEK_END)
                if g.read(1) != b"\n":
                    f.write("\n")
        OPEN[target] = f
    k = key.replace("\t", " ")
    if k in SEEN[target]:
        return False
    SEEN[target].add(k)
    f.write(f"{k}\t{tr.replace(chr(9), ' ').replace(chr(10), ' ')}\n")
    f.flush()
    return True


# ---------------------------------------------------------------- main
def collect_jobs():
    jobs = []
    ui = read_tsv(f"{LANG}_ui.tsv")
    ev = read_tsv(f"{LANG}_events.tsv")
    gl = read_tsv(f"{LANG}_glossary.tsv")
    ru = read_tsv(f"{LANG}_rules.tsv")
    nw = read_tsv(f"{LANG}_new.tsv")

    def add(rows, src_rows, col, slang, name):
        done = keyset(rows)
        for r in src_rows:
            key = r[0].strip()
            if not key or key in done:
                continue
            src = r[col].strip() if len(r) > col else ""
            if not src:
                continue
            done.add(key)
            jobs.append((name, key, src, slang))

    add(ui, read_tsv("ui.tsv"), 0, "en", f"{LANG}_ui.tsv")
    add(ev, read_tsv("events.tsv"), 0, "en", f"{LANG}_events.tsv")
    add(gl, read_tsv("glossary.tsv"), 0, "en", f"{LANG}_glossary.tsv")
    # rules: the display text comes from the regex (English), not from the Spanish column
    done = keyset(ru)
    for r in read_tsv("rules.tsv"):
        key = r[0].strip()
        if not key or key in done:
            continue
        done.add(key)
        jobs.append((f"{LANG}_rules.tsv", key, regex_to_english(key), "en"))

    known = keyset(read_tsv("ui.tsv"), 0) | keyset(read_tsv("events.tsv"), 0) | keyset(
        read_tsv("glossary.tsv"), 0
    )
    nw_path = os.path.join(WORK, "new_strings.txt")
    if os.path.exists(nw_path):
        done = keyset(nw)
        for line in open(nw_path, encoding="utf-8"):
            s = line.rstrip("\r\n").strip()
            if not s or s in known or s in done:
                continue
            done.add(s)
            jobs.append((f"{LANG}_new.tsv", s, s, "en"))
    return jobs


M_split = lambda text: split_sentences(text)


def split_sentences(text):
    """Argos drops trailing clauses when a paragraph is fed whole; one sentence at a time keeps
    everything and reads better."""
    parts = [p for p in re.split(r"(?<=[.!?])\s+", text.strip()) if p.strip()]
    return parts or [text.strip()]


def translate_jobs(mt, jobs, from_spanish, stats, fails):
    masked = [protect(j[2]) for j in jobs]
    flat, spans = [], []
    for m in masked:
        parts = split_sentences(m[0])
        spans.append((len(flat), len(parts)))
        flat.extend(parts)

    outs = []
    for start in range(0, len(flat), CHUNK):
        batch = flat[start:start + CHUNK]
        try:
            outs.extend(mt.translate(batch, beam=1, from_spanish=from_spanish))
        except Exception as exc:  # noqa: BLE001 - keep the run alive
            print(f"  !! batch of {len(batch)} sentences failed ({exc})", flush=True)
            outs.extend([""] * len(batch))

    def finish(m, text, style=None):
        tr = restore(text.strip(), m[1], m[3], (style,) if style else ())
        if m[2] and tr:
            tr = re.sub(r"^(?:Toi\s*[,:!]\s*|Toi\s+)", "", tr.strip())
            tr = tr[:1].upper() + tr[1:]
        return tr

    def for_target(job, tr):
        if job[0].endswith("_rules.tsv"):  # the runtime substitutes $1, $2... in rule values
            tr = re.sub(r"\{(\d+)\}", lambda m: "$" + m.group(1), tr)
        return tr

    results = []
    for job, m, (st, n) in zip(jobs, masked, spans):
        tr = finish(m, " ".join(outs[st:st + n]))
        if check(job[2], tr):
            results.append(for_target(job, tr))
            continue
        # the engine drops the sentinel on some sentences: retry with another mask shape
        for style in ("cap", "num", "name", "low"):
            if DEBUG:
                print(f"    retry {style} {job[2]!r:.60}", flush=True)
            alt = protect(job[2], style)
            try:
                pieces = mt.translate(M_split(alt[0]), beam=1, from_spanish=from_spanish)
            except Exception:  # noqa: BLE001
                continue
            tr = finish(alt, " ".join(pieces), style)
            if check(job[2], tr):
                break
        results.append(for_target(job, tr) if check(job[2], tr) else None)

    for job, tr in zip(jobs, results):
        if tr is None:
            stats["failed"] += 1
            fails.append(job)
        elif append_row(job[0], job[1], post(tr)):
            stats["written"] += 1
    stats["batches"] += 1


def main():
    jobs = collect_jobs()
    if LIMIT:
        jobs = jobs[:LIMIT]
    print(f"{LANG}: {len(jobs)} missing strings (chunk {CHUNK})", flush=True)
    if DRY or not jobs:
        return

    en_jobs = [j for j in jobs if j[3] == "en"]
    es_jobs = [j for j in jobs if j[3] == "es"]
    print(f"  from english: {len(en_jobs)} | from spanish: {len(es_jobs)}", flush=True)

    mt = MT(LANG)
    stats = collections.Counter()
    fails = []
    t0 = time.time()

    for source_jobs, src in ((en_jobs, "en"), (es_jobs, "es")):
        for start in range(0, len(source_jobs), LOG_EVERY):
            chunk = source_jobs[start:start + LOG_EVERY]
            translate_jobs(mt, chunk, src == "es", stats, fails)
            done = stats["written"]
            total = len(jobs)
            el = time.time() - t0
            eta = (el / max(done, 1)) * (total - done) if done else 0
            print(
                f"  {done}/{total} strings | {el / 60:.1f} min elapsed | "
                f"eta {eta / 60:.0f} min | failed {stats['failed']}",
                flush=True,
            )

    for f in OPEN.values():
        f.close()
    faildir = os.path.join(WORK, LANG)
    os.makedirs(faildir, exist_ok=True)
    with open(os.path.join(faildir, "mt_fails.tsv"), "a", encoding="utf-8", newline="\n") as f:
        for target, key, text, _ in fails:
            f.write(f"{target}\t{key}\t{text}\n")
    print(f"{LANG}: done in {(time.time() - t0) / 60:.1f} min | {dict(stats)}", flush=True)


if __name__ == "__main__":
    main()
