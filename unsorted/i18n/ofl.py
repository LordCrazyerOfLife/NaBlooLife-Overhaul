"""Offline bulk translation with Opus-MT / Tatoeba-MT models (CTranslate2 + sentencepiece), no internet needed.

  python3 ofl.py <lang> [<lang>...]      translate every menu / glossary / event text a language doesn't have yet
  python3 ofl.py --test <lang> [n]       translate n sample event lines and show speed and the first results

Models: ~/nabloo/models/opus/en-<lang>/ (made by ~/nabloo/models/opus/fetch.sh).
Same safety as gt.py: {placeholders} are protected and put back, pronoun placeholders become plain English words,
every line is checked; good lines go into langs/<lang>.<kind>.tsv, bad ones into work4/fix/. Resumable.
"""
import os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gt import todo, problems, PRONOUN_WORD, FIX
from translate_jobs import HERE, TOK

MODELS = os.path.expanduser("~/nabloo/models/opus")
# multi-target models need a target-language token at the start of each sentence
TARGET_TOKEN = {"zh": ">>cmn_Hans<<"}
BATCH = 24


def protect(en):
    """Placeholders become XZ0, XZ1... (plain letters survive the sentencepiece models), pronouns become words."""
    toks = []
    def sub(m):
        t = m.group(0)
        if t in PRONOUN_WORD:
            return PRONOUN_WORD[t]
        toks.append(t)
        return f"XZ{len(toks) - 1}"
    return TOK.sub(sub, en), toks


def restore(tr, toks):
    for i, t in enumerate(toks):
        tr = re.sub(rf"X\s*Z\s*{i}(?!\d)", lambda m: t, tr, count=1)
    return tr.strip()


class Model:
    def __init__(self, lang):
        import ctranslate2, sentencepiece as spm
        d = os.path.join(MODELS, f"en-{lang}")
        self.tr = ctranslate2.Translator(d, device="cpu", compute_type="float32", intra_threads=4, inter_threads=1)
        self.src = spm.SentencePieceProcessor(model_file=os.path.join(d, "source.spm"))
        self.tgt = spm.SentencePieceProcessor(model_file=os.path.join(d, "target.spm"))
        self.token = TARGET_TOKEN.get(lang)

    def translate(self, lines):
        prepared = [protect(l) for l in lines]
        src = []
        for text, _ in prepared:
            pieces = self.src.encode(text, out_type=str)
            src.append(([self.token] if self.token else []) + pieces + ["</s>"])
        res = self.tr.translate_batch(src, beam_size=2, max_batch_size=BATCH, max_decoding_length=256)
        out = []
        for (text, toks), r, en in zip(prepared, res, lines):
            tr = self.tgt.decode(r.hypotheses[0]).strip()
            tr = restore(tr, toks)
            if en[:1].isupper() and tr[:1].islower():
                tr = tr[:1].upper() + tr[1:]
            out.append(tr)
        return out


def run(lang):
    os.makedirs(FIX, exist_ok=True)
    m = Model(lang)
    for kind in os.environ.get("OFL_KINDS", "ui,glossary,events").split(","):
        items = todo(lang, kind)
        if not items:
            print(f"{lang} {kind}: nothing to do", flush=True)
            continue
        t0 = time.time()
        good = bad = 0
        for b in range(0, len(items), 96):
            chunk = [x.replace("\n", " ") for x in items[b:b + 96]]
            res = m.translate(chunk)
            with open(os.path.join(HERE, "langs", f"{lang}.{kind}.tsv"), "a", encoding="utf-8") as ok_f, \
                 open(os.path.join(FIX, f"{lang}.{kind}.tsv"), "a", encoding="utf-8") as bad_f:
                for en, tr in zip(chunk, res):
                    p = problems(en, tr)
                    if p:
                        bad_f.write(f"{en}\t{tr}\t{'; '.join(p)}\n")
                        bad += 1
                    else:
                        ok_f.write(f"{en}\t{tr}\n")
                        good += 1
            done = b + len(chunk)
            rate = done / max(1e-9, time.time() - t0)
            print(f"{lang} {kind}: {done}/{len(items)} ({rate:.1f} lines/s, ~{(len(items) - done) / max(rate, 1e-9) / 60:.0f} min left)", flush=True)
        print(f"{lang} {kind}: {good} translated, {bad} to fix ({time.time() - t0:.0f}s)", flush=True)


def test(lang, n=40):
    m = Model(lang)
    items = todo(lang, "events")[:n]
    t0 = time.time()
    res = m.translate(items)
    dt = time.time() - t0
    bad = sum(1 for en, tr in zip(items, res) if problems(en, tr))
    print(f"{lang}: {len(items)} lines in {dt:.1f}s = {len(items) / dt:.1f} lines/s, {bad} failing checks")
    for en, tr in list(zip(items, res))[:10]:
        print("  EN:", en[:80])
        print("  ->", tr[:90])


if __name__ == "__main__":
    if sys.argv[1] == "--test":
        test(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 40)
    else:
        for lang in sys.argv[1:]:
            run(lang)
