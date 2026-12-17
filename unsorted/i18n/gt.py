"""Google Translate (free, no key) for loc.py translate: translate_lines() and problems().

- {placeholders} are swapped for <x0>, <x1>... so Google leaves them alone, and put back afterwards.
- Pronoun placeholders ({he}, {his}...) are given to Google as the plain English word ("he", "his") so it writes the
  language's own pronoun.
- Many lines go in one request (one per line); if Google returns a different number of lines, the request is split
  in half and retried.
- GT_DELAY (seconds between requests, default 1.2): raise it if Google answers "429 Too Many Requests".
"""
import json, os, re, sys, time, urllib.parse, urllib.request

TOK = re.compile(r"\{[^{}\s]+\}")
# pronoun placeholders the game fills with English words: must not appear in a translation
PRONOUNS = {"{he}", "{He}", "{she}", "{She}", "{him}", "{his}", "{His}", "{her}", "{Her}", "{himself}", "{herself}",
            "{T_him}", "{T_He}", "{T_he}", "{he2}", "{he3}", "{they}", "{them}", "{their}", "{He2}", "{his2}", "{him2}", "{her2}"}
GOOGLE = {"zh": "zh-CN"}  # game code -> Google code where they differ
PRONOUN_WORD = {"{he}": "he", "{He}": "He", "{she}": "she", "{She}": "She", "{him}": "him", "{his}": "his",
                "{His}": "His", "{her}": "her", "{Her}": "Her", "{himself}": "himself", "{herself}": "herself",
                "{T_him}": "him", "{T_he}": "he", "{T_He}": "He", "{he2}": "he", "{he3}": "he"}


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
