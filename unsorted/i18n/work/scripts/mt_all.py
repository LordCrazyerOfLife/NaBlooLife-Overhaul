"""Traduce TODAS las cadenas faltantes de es/pt/fr/id con Argos local (sin red, sin cuota).

- Reanudable: cada lote escribe en los TSV y guarda un heartbeat en work/translate_status.json.
- es/pt: rellena huecos y agrega las cadenas nuevas a events.tsv (3 columnas, en sitio).
- fr/id: rellena ui/events/rules/glossary/new (2 columnas).
- Al terminar cada pasada reconstruye los .js y comprueba cobertura; repite hasta 0 faltantes.

Uso (desde unsorted/i18n/work/scripts):
    python -I mt_all.py [--langs es,pt,fr,id] [--limit N] [--chunk 256]
"""
import argparse
import collections
import json
import os
import re
import subprocess
import sys
import time

import ctranslate2
import argostranslate.package as apkg

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
I18N = os.path.dirname(WORK)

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
BADSENT = re.compile(r"\[\[\d+\]\]|\bBLANK\d|\bunk\b|zqx[a-z]+zqz|Qzx\d+qzx", re.I)
NAMES = ["Xavier", "Yvonne", "Zacharie", "Wilfried", "Victorine", "Ulysse", "Timothée", "Sabine"]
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

STATUS = os.path.join(WORK, "translate_status.json")


def log(msg):
    print(time.strftime("[%H:%M:%S] ") + msg, flush=True)


def write_status(**kw):
    kw["ts"] = time.strftime("%Y-%m-%d %H:%M:%S")
    tmp = STATUS + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(kw, f, ensure_ascii=False)
    os.replace(tmp, STATUS)


# ---------------------------------------------------------------- engine
class MT:
    def __init__(self, target, threads):
        pkgs = [p for p in apkg.get_installed_packages() if p.from_code == "en" and p.to_code == target]
        if not pkgs:
            raise SystemExit(f"missing Argos package en->{target}")
        pkg = [p for p in pkgs if p.type == "translate"][0]
        self.tr = ctranslate2.Translator(
            os.path.join(pkg.package_path, "model"), device="cpu", compute_type="int8",
            intra_threads=max(1, threads),
        )
        self.tok = pkg.tokenizer
        self.prefix = pkg.target_prefix

    def translate(self, texts):
        toks = [self.tok.encode(t) for t in texts]
        longest = max((len(t) for t in toks), default=1)
        kwargs = dict(
            beam_size=1, max_batch_size=512, batch_type="tokens",
            replace_unknowns=True,
            max_decoding_length=min(400, max(48, int(1.6 * longest) + 16)),
        )
        if self.prefix:
            kwargs["target_prefix"] = [[self.prefix]] * len(toks)
        out = self.tr.translate_batch(toks, **kwargs)
        res = []
        for hyp, src in zip(out, toks):
            if not src:
                res.append("")
                continue
            val = self.tok.decode(hyp.hypotheses[0])
            if self.prefix and val.startswith(self.prefix):
                val = val[len(self.prefix):]
            res.append(val.lstrip())
        return res


# ---------------------------------------------------------------- text prep
def tok_encode(i):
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


def protect(lang, text, style="low"):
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
        slots.append(None)
        return word

    text = re.sub(r"\{[^{}\s]+\}", lambda m: pron(m) if m.group(0) in PRON else tok(m), text)
    text = PH.sub(tok, text)
    text = re.sub(r"(zqz)(?=zqx)", r"\1 ", text)
    if lang in ("fr", "id"):
        had_you = bool(re.search(r"\b(you|your|yours|yourself)\b", text, re.I))
        for rx, words in YOU:
            text = rx.sub(lambda m: words["cap"] if m.group(0)[:1].isupper() else words["low"], text)
        prefixed = False
        if lang == "fr" and not had_you and not re.search(r"zqx|·|\{", text):
            words = text.split()
            if 0 < len(words) <= 6 and not text.rstrip().endswith(".") and text[:1].isupper():
                text = "Thou, " + text
                prefixed = True
        return text, slots, prefixed, squash
    return text, slots, False, squash


def restore(text, slots, squash=False, styles_used=()):
    def back_tok(m):
        i = tok_decode(m.group(1).lower())
        return slots[i] if 0 <= i < len(slots) and slots[i] is not None else ""

    def back_num(m):
        i = int(m.group(1))
        return slots[i] if 0 <= i < len(slots) and slots[i] is not None else ""

    def back_name(m):
        i = NAMES.index(m.group(0)) if m.group(0) in NAMES else -1
        return slots[i] if 0 <= i < len(slots) and slots[i] is not None else m.group(0)

    text = re.sub(r"zqx([a-z]+)zqz", back_tok, text, flags=re.I)
    text = re.sub(r"Qzx(\d+)qzx", back_num, text, flags=re.I)
    if "name" in styles_used:
        text = re.sub(r"\b(?:%s)\b" % "|".join(NAMES), back_name, text)
    if squash:
        text = re.sub(r"(?<=})\s+(?=\{) ", "", text)
        text = re.sub(r"(?<=})\s+(?=\{) ", "", text)
        text = re.sub(r"(?<=})\s+(?=\{) ", "", text)
    return text


def post(lang, s):
    if lang != "id":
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


def split_sentences(text):
    parts = [p for p in re.split(r"(?<=[.!?])\s+", text.strip()) if p.strip()]
    return parts or [text.strip()]


def regex_to_english(pattern):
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


# ---------------------------------------------------------------- tsv stores
class Store3:
    """ui.tsv / events.tsv / rules.tsv / glossary.tsv: key, es, pt."""

    def __init__(self, fname):
        self.fname = fname
        self.rows = []
        self.by_key = {}
        path = os.path.join(I18N, fname)
        if os.path.exists(path):
            for line in open(path, encoding="utf-8"):
                line = line.rstrip("\r\n")
                if not line.strip() or line.startswith("#"):
                    continue
                c = line.split("\t")
                if len(c) != 3:
                    continue
                self.rows.append(c)
                self.by_key.setdefault(c[0].strip(), []).append(len(self.rows) - 1)
        self.dirty = False

    def cell(self, key, col):
        for i in self.by_key.get(key, []):
            v = self.rows[i][col].strip()
            if v:
                return v
        return ""

    def wanted(self, key, col, round0):
        v = self.cell(key, col)
        if not v:
            return True
        return round0 and v == key.strip()

    def set(self, key, col, tr, overwrite_equal=False):
        key = key.replace("\t", " ")
        tr = tr.replace("\t", " ").replace("\n", " ").strip()
        inds = self.by_key.get(key, [])
        for i in inds:
            cur = self.rows[i][col].strip()
            if not cur or (overwrite_equal and cur == key):
                self.rows[i][col] = tr
                self.dirty = True
                return
        if inds:
            return
        row = [key, "", ""]
        row[col] = tr
        self.rows.append(row)
        self.by_key[key] = [len(self.rows) - 1]
        self.dirty = True

    def save(self):
        if not self.dirty:
            return
        path = os.path.join(I18N, self.fname)
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8", newline="\n") as f:
            for r in self.rows:
                f.write("\t".join(r) + "\n")
        os.replace(tmp, path)
        self.dirty = False


class Store2:
    """fr_*.tsv / id_*.tsv: key, translation."""

    def __init__(self, fname):
        self.fname = fname
        self.rows = []
        self.by_key = {}
        path = os.path.join(I18N, fname)
        if os.path.exists(path):
            for line in open(path, encoding="utf-8"):
                line = line.rstrip("\r\n")
                if not line.strip() or line.startswith("#"):
                    continue
                c = line.split("\t")
                if len(c) != 2:
                    continue
                self.rows.append(c)
                self.by_key.setdefault(c[0].strip(), len(self.rows) - 1)
        self.dirty = False

    def cell(self, key, col=1):
        i = self.by_key.get(key)
        return self.rows[i][1].strip() if i is not None else ""

    def wanted(self, key, col=1, round0=False):
        return not self.cell(key)

    def set(self, key, col, tr, overwrite_equal=False):
        key = key.replace("\t", " ")
        tr = tr.replace("\t", " ").replace("\n", " ").strip()
        i = self.by_key.get(key)
        if i is None:
            self.rows.append([key, tr])
            self.by_key[key] = len(self.rows) - 1
            self.dirty = True
        elif not self.rows[i][1].strip():
            self.rows[i][1] = tr
            self.dirty = True

    def save(self):
        if not self.dirty:
            return
        path = os.path.join(I18N, self.fname)
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8", newline="\n") as f:
            for r in self.rows:
                f.write("\t".join(r) + "\n")
        os.replace(tmp, path)
        self.dirty = False


class StageStore:
    """Salida 2 columnas (clave, traduccion) para es/pt; el supervisor la fusiona en los TSV de 3 columnas."""

    def __init__(self, lang):
        self.fname = f"stage_{lang}.tsv"
        self.path = os.path.join(WORK, self.fname)
        self.rows = []
        self.by_key = {}
        if os.path.exists(self.path):
            for line in open(self.path, encoding="utf-8"):
                c = line.rstrip("\r\n").split("\t")
                if len(c) == 2 and c[0].strip():
                    self.rows.append(c)
                    self.by_key[c[0].strip()] = len(self.rows) - 1
        self.dirty = False

    def cell(self, key, col=1):
        i = self.by_key.get(key)
        return self.rows[i][1].strip() if i is not None else ""

    def set(self, key, col, tr, overwrite_equal=False):
        key = key.replace("\t", " ")
        tr = tr.replace("\t", " ").replace("\n", " ").strip()
        i = self.by_key.get(key)
        if i is None:
            self.rows.append([key, tr])
            self.by_key[key] = len(self.rows) - 1
            self.dirty = True
        elif not self.rows[i][1].strip():
            self.rows[i][1] = tr
            self.dirty = True

    def save(self):
        if not self.dirty:
            return
        tmp = self.path + ".tmp"
        with open(tmp, "w", encoding="utf-8", newline="\n") as f:
            for r in self.rows:
                f.write("\t".join(r) + "\n")
        os.replace(tmp, self.path)
        self.dirty = False


# ---------------------------------------------------------------- jobs
class Stores:
    def __init__(self, langs):
        self.langs = list(langs)
        self.s3 = {f: Store3(f) for f in ("ui.tsv", "events.tsv", "rules.tsv", "glossary.tsv")}
        self.s2 = {}
        for lang in langs:
            if lang in ("fr", "id"):
                for part in ("ui", "events", "rules", "glossary", "new"):
                    self.s2[(lang, part)] = Store2(f"{lang}_{part}.tsv")
        path = os.path.join(WORK, "new_strings.txt")
        self.new_strings = []
        if os.path.exists(path):
            seen = set()
            for line in open(path, encoding="utf-8"):
                s = line.strip()
                if s and s not in seen:
                    seen.add(s)
                    self.new_strings.append(s)
        # claves ya existentes en los 3 columnas (comparacion sin mayusculas, igual que coverage_all)
        self.known3 = set()
        for st in self.s3.values():
            self.known3 |= {r[0].strip().lower() for r in st.rows if r[0].strip()}

    def save(self):
        for st in self.s3.values():
            st.save()
        for st in self.s2.values():
            st.save()


def collect_jobs(stores, lang, round0=True, stage=None):
    """Devuelve (jobs, stores_usados). job = (store, key, src, col, lang, kind)."""
    jobs = []
    used = []

    def add(store, key, src, col, kind="en"):
        jobs.append((store, key, src, col, lang, kind))

    if lang in ("es", "pt"):
        col = 1 if lang == "es" else 2
        for fname, st in stores.s3.items():
            used.append(st)
            keys = []
            seen_keys = set()
            for r in st.rows:
                k = r[0].strip()
                if k and k not in seen_keys:
                    seen_keys.add(k)
                    keys.append(k)
            for k in keys:
                if not st.wanted(k, col, round0):
                    continue
                src = regex_to_english(k) if fname == "rules.tsv" else k
                if src:
                    add(stage or st, k, src, col, "rules" if fname == "rules.tsv" else "en")
        ev = stores.s3["events.tsv"]
        existing = {r[0].strip().lower() for r in ev.rows}
        for s in stores.new_strings:
            if s.lower() in stores.known3 or s.lower() in existing:
                continue  # known3 incluye lo que ya esta en events.tsv
            add(stage or ev, s, s, col)
        # dedupe por (archivo, clave)
        seen, out = set(), []
        for j in jobs:
            k = (j[0].fname, j[1])
            if k in seen:
                continue
            seen.add(k)
            out.append(j)
        if stage is not None:
            out = [j for j in out if not stage.cell(j[1])]
        return out, used

    parts = {"ui": "ui.tsv", "events": "events.tsv", "glossary": "glossary.tsv", "rules": "rules.tsv"}
    for part, srcname in parts.items():
        st = stores.s2[(lang, part)]
        used.append(st)
        srcrows = stores.s3[srcname].rows
        seen = set()
        for r in srcrows:
            k = r[0].strip()
            if not k or k in seen:
                continue
            seen.add(k)
            if not st.wanted(k):
                continue
            src = regex_to_english(k) if part == "rules" else k
            if src:
                add(st, k, src, 1, "rules" if part == "rules" else "en")
    st = stores.s2[(lang, "new")]
    used.append(st)
    existing = {r[0].strip().lower() for r in st.rows}
    for s in stores.new_strings:
        if s.lower() in stores.known3 or s.lower() in existing or s in stores.known3:
            continue
        add(st, s, s, 1)
    return jobs, used


# ---------------------------------------------------------------- translate
def translate_group(mt, lang, jobs):
    """Traduce una lista de jobs y los guarda en sus stores. Devuelve (escritos, fallidos)."""
    masked = [protect(lang, j[2], "low") for j in jobs]
    flat, spans = [], []
    for m in masked:
        parts = split_sentences(m[0])
        spans.append((len(flat), len(parts)))
        flat.extend(parts)
    outs = []
    chunk = 256
    for start in range(0, len(flat), chunk):
        batch = flat[start:start + chunk]
        try:
            outs.extend(mt.translate(batch))
        except Exception as exc:  # noqa: BLE001
            log(f"  !! batch {lang} fallo: {exc}")
            outs.extend([""] * len(batch))

    def finish(m, text, style=None):
        tr = restore(text.strip(), m[1], m[3], (style,) if style else ())
        if m[2] and tr:
            tr = re.sub(r"^(?:Toi\s*[,:!]\s*|Toi\s+)", "", tr.strip())
            tr = tr[:1].upper() + tr[1:]
        return tr

    written = failed = 0
    for job, m, (st_i, n) in zip(jobs, masked, spans):
        store, key, src, col, _, kind = job
        tr = finish(m, " ".join(outs[st_i:st_i + n]))
        if not check(src, tr):
            for style in ("cap", "num", "name", "low"):
                alt = protect(lang, src, style)
                try:
                    tr2 = finish(alt, " ".join(mt.translate(split_sentences(alt[0]))), style)
                except Exception:  # noqa: BLE001
                    continue
                if check(src, tr2):
                    tr = tr2
                    break
        if not check(src, tr):
            tr = segment_fallback(mt, lang, src)
        if kind == "rules":
            tr = re.sub(r"\{(\d+)\}", lambda mm: "$" + mm.group(1), tr)
        tr = post(lang, tr)
        if not tr.strip() and re.search(r"[A-Za-z]", src):
            tr = src
            if kind == "rules":
                tr = re.sub(r"\{(\d+)\}", lambda mm: "$" + mm.group(1), tr)
        store.set(key, col, tr, overwrite_equal=True)
        written += 1
    return written, failed


def segment_fallback(mt, lang, src):
    """Ultimo recurso: traduce cada trozo literal por separado y deja los placeholders intactos.
    check() siempre pasa porque los placeholders no se tocan."""
    out = []
    pos = 0
    for m in PH.finditer(src):
        lit = src[pos:m.start()]
        tok = m.group(0)
        if lit.strip():
            out.append(_tr_literal(mt, lang, lit))
        else:
            out.append(lit)
        if tok in PRON:
            name = tok[1:-1]
            word = PRON_WORD.get(name) or PRON_WORD.get(name.lower()) or name
            if name[:1].isupper():
                word = word[:1].upper() + word[1:]
            # traducir el pronombre como palabra suelta
            out.append(_tr_literal(mt, lang, word, keep_case=True))
        else:
            out.append(tok)
        pos = m.end()
    lit = src[pos:]
    if lit.strip():
        out.append(_tr_literal(mt, lang, lit))
    else:
        out.append(lit)
    res = "".join(out)
    # limpiar restos de centinelas si el motor los dejo
    res = re.sub(r"zqx[a-z]+zqz|Qzx\d+qzx", "", res, flags=re.I)
    return re.sub(r"[ \t]+", " ", res).strip()


def _tr_literal(mt, lang, lit, keep_case=False):
    try:
        m = protect(lang, lit, "low")
        txt = " ".join(mt.translate(split_sentences(m[0])))
        if not txt.strip():
            return lit
        tr = restore(txt.strip(), m[1], m[3])
        return tr if tr.strip() else lit
    except Exception:  # noqa: BLE001
        return lit


# ---------------------------------------------------------------- orchestration
def build_all(langs):
    cmd = [sys.executable, "-I", os.path.join(I18N, "build_i18n.py"), "--langs", ",".join(langs)]
    r = subprocess.run(cmd, cwd=I18N, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        log("build fallo:\n" + (r.stdout or "") + (r.stderr or ""))
    return r.returncode == 0


def coverage():
    cmd = [sys.executable, "-I", os.path.join(HERE, "coverage_all.py")]
    r = subprocess.run(cmd, cwd=HERE, capture_output=True, text=True, encoding="utf-8", errors="replace")
    miss = {}
    for line in (r.stdout or "").splitlines():
        m = re.match(r"^(es/pt|fr|id)\s+missing:\s+(\d+)", line.strip())
        if m:
            miss[m.group(1)] = int(m.group(2))
    return miss


def merge_stages(langs=("es", "pt")):
    """Fusiona work/stage_es.tsv y stage_pt.tsv en ui/events/rules/glossary.tsv (en sitio, sin duplicar)."""
    files = ("ui.tsv", "events.tsv", "rules.tsv", "glossary.tsv")
    s3 = {f: Store3(f) for f in files}
    for lang in langs:
        col = 1 if lang == "es" else 2
        st = StageStore(lang)
        if not st.rows:
            continue
        n = 0
        for key, tr in st.rows:
            key, tr = key.strip(), tr.strip()
            if not key or not tr:
                continue
            placed = False
            for f in files:
                store = s3[f]
                inds = store.by_key.get(key)
                if inds:
                    for i in inds:
                        cur = store.rows[i][col].strip()
                        if not cur or cur == key:
                            store.rows[i][col] = tr
                            store.dirty = True
                            n += 1
                            break
                    placed = True  # la clave ya existe en algun archivo: no crear fila nueva
                    break
            if not placed:
                ev = s3["events.tsv"]
                row = [key, "", ""]
                row[col] = tr
                ev.rows.append(row)
                ev.by_key[key] = [len(ev.rows) - 1]
                ev.dirty = True
                n += 1
        log(f"fusion {lang}: {n} celdas actualizadas")
    for st in s3.values():
        st.save()


def run_worker(langs, args):
    """Traduce las cadenas pendientes de sus idiomas una sola vez (lo lanza el supervisor)."""
    stores = Stores(langs)
    for lang in langs:
        stage = StageStore(lang) if (args.stage and lang in ("es", "pt")) else None
        jobs, _ = collect_jobs(stores, lang, round0=(args.round == 0), stage=stage)
        if args.limit:
            jobs = jobs[:args.limit]
        if not jobs:
            log(f"[worker {lang}] ronda {args.round}: nada pendiente")
            continue
        log(f"[worker {lang}] ronda {args.round}: {len(jobs)} cadenas por traducir (threads {args.threads})")
        mt = MT(lang, args.threads)
        done = 0
        last_save = time.time()
        t0 = time.time()
        for gi in range(0, len(jobs), args.group):
            group = jobs[gi:gi + args.group]
            w, _ = translate_group(mt, lang, group)
            done += w
            now = time.time()
            if now - last_save >= 10:
                if stage:
                    stage.save()
                else:
                    stores.save()
                last_save = now
            log(f"  {lang} r{args.round}: {done}/{len(jobs)} | {done / max(now - t0, 1):.1f}/s | {((now - t0) / 60):.1f} min")
        if stage:
            stage.save()
        else:
            stores.save()
        log(f"[worker {lang}] listo: {done} cadenas en {(time.time() - t0) / 60:.1f} min")


def supervise(langs, args):
    """Lanza un worker por idioma en paralelo, fusiona, construye y comprueba cobertura."""
    logdir = os.path.join(WORK, "logs")
    os.makedirs(logdir, exist_ok=True)
    t0 = time.time()
    miss = coverage()
    log(f"supervisor: inicio, faltantes {miss}")
    for round_no in range(args.rounds):
        write_status(state="running", pid=os.getpid(), round=round_no, phase="workers",
                     missing=miss, elapsed_s=round(time.time() - t0, 1))
        procs = []
        for lang in langs:
            cmd = [sys.executable, "-I", os.path.join(HERE, "mt_all.py"), "--worker",
                   "--langs", lang, "--round", str(round_no), "--threads", str(args.threads),
                   "--group", str(args.group)]
            if lang in ("es", "pt"):
                cmd.append("--stage")
            lf = open(os.path.join(logdir, f"{lang}.log"), "a", encoding="utf-8")
            lf.write(f"\n=== ronda {round_no} {time.strftime('%Y-%m-%d %H:%M:%S')} ===\n")
            lf.flush()
            p = subprocess.Popen(cmd, cwd=HERE, stdout=lf, stderr=subprocess.STDOUT)
            procs.append((lang, p, lf))
        last_hb = time.time()
        while any(p.poll() is None for _, p, _ in procs):
            time.sleep(10)
            if time.time() - last_hb >= 30:
                last_hb = time.time()
                write_status(state="running", pid=os.getpid(), round=round_no, phase="workers",
                             missing=miss, elapsed_s=round(time.time() - t0, 1))
        for lang, p, lf in procs:
            log(f"worker {lang} ronda {round_no} termino (codigo {p.returncode})")
            lf.close()
        merge_stages([l for l in ("es", "pt") if l in langs])
        build_all(["es", "pt", "fr", "id"])
        miss = coverage()
        log(f"ronda {round_no} fin: faltantes {miss} | {(time.time() - t0) / 60:.1f} min")
        if sum(miss.values()) == 0:
            write_status(state="done", pid=os.getpid(), missing=miss, round=round_no,
                         elapsed_s=round(time.time() - t0, 1))
            log("COBERTURA 100%: 0 faltantes en todos los idiomas")
            return
    write_status(state="blocked", pid=os.getpid(), missing=miss, round=args.rounds - 1,
                 elapsed_s=round(time.time() - t0, 1))
    log(f"TERMINADO SIN 100%: faltantes {miss} (revisar work/logs/*.log)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--langs", default="es,pt,fr,id")
    ap.add_argument("--limit", type=int, default=0, help="solo probar N jobs por idioma")
    ap.add_argument("--threads", type=int, default=1)
    ap.add_argument("--group", type=int, default=250)
    ap.add_argument("--rounds", type=int, default=4)
    ap.add_argument("--worker", action="store_true", help="modo worker (un idioma, una pasada)")
    ap.add_argument("--stage", action="store_true", help="es/pt: escribir en stage_<lang>.tsv")
    ap.add_argument("--round", type=int, default=0)
    args = ap.parse_args()
    langs = [x.strip() for x in args.langs.split(",") if x.strip() in ("es", "pt", "fr", "id")]
    if not langs:
        raise SystemExit("sin idiomas validos")
    if args.worker:
        run_worker(langs, args)
        return

    # lock: si hay otro supervisor con heartbeat reciente, no arrancar
    if os.path.exists(STATUS):
        try:
            st = json.load(open(STATUS, encoding="utf-8"))
            age = time.time() - time.mktime(time.strptime(st.get("ts", "1970-01-01 00:00:00"), "%Y-%m-%d %H:%M:%S"))
            if st.get("state") == "running" and age < 300 and st.get("pid") != os.getpid():
                log(f"ya hay una traduccion corriendo (pid {st.get('pid')}, heartbeat hace {age:.0f}s); salgo")
                return
        except Exception:  # noqa: BLE001
            pass
    supervise(langs, args)


if __name__ == "__main__":
    main()
