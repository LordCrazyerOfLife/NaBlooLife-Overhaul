"""Extracts NEW player-visible English strings from game code (not yet covered by i18n).

Usage (from unsorted/i18n/work/scripts):
    python -I extract_new_strings.py

Scans:
  mod/content-packs/**/*.js
  scripts/tools/**/*.js
  unsorted/*.js
  unsorted/dbz/**/*.js

A literal is kept when it looks like human text: >= 2 words, >= 8 chars, at least one letter.
Template literals turn each ${expression} into {1}, {2}, ... (in order). Code, HTML, CSS,
paths, URLs, regexes and identifier-like strings are discarded. Results are de-duplicated
(case-insensitive, ignoring trailing : . ! ?) against the English column of
unsorted/i18n/{ui,events,rules,glossary}.tsv.

Outputs:
  unsorted/i18n/work/new_strings.txt          one unique string per line
  unsorted/i18n/work/new_strings_report.txt   totals + top 15 files
"""
import collections
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.dirname(HERE)
I18N = os.path.dirname(WORK)
UNSORTED = os.path.dirname(I18N)
ROOT = os.path.dirname(UNSORTED)
OUT = os.path.join(WORK, "new_strings.txt")
REPORT = os.path.join(WORK, "new_strings_report.txt")

TARGET_DIRS = [os.path.join(ROOT, "mod", "content-packs"), os.path.join(ROOT, "scripts", "tools")]
TARGET_GLOBS = [os.path.join(UNSORTED, "*.js"), os.path.join(UNSORTED, "dbz", "**", "*.js")]

WORD = re.compile(r"[A-Za-zÀ-ÿ]+")
PLACEHOLDER = re.compile(r"\{\w+\}")
BAD_SUBSTR = (
    "=>", "function", "document.", ".querySelector", ".getElementById", ".classList",
    "window.", "console.", "addEventListener", "onclick", "onchange", "oninput",
    "this.", "typeof ", "instanceof ", "Math.", "JSON.", "localStorage", "XMLHttpRequest",
    "fetch(", "require(", "module.exports", "return ", "const ", "let ", "var ",
    "&&", "||", "===", "!==", "==", "!=", "++", "+=", "-=", "<<", ">>", "?:",
)
BAD_WORD = re.compile(r"\b(?:null|undefined|true|false)\b")
EXT = re.compile(
    r"\.(?:png|jpe?g|gif|webp|svg|js|mjs|json|css|html?|mp3|mp4|wav|ogg|woff2?|ttf|otf|tsv|txt|csv|webmanifest|map)\b",
    re.I,
)
URL = re.compile(r"(?:https?://|www\.|mailto:|data:image)", re.I)
HEXCOLOR = re.compile(r"#[0-9a-f]{3,8}\b", re.I)
KEBAB = re.compile(r"^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$")
CAMEL = re.compile(r"^[a-z]+[A-Z][A-Za-z0-9]*$")
SNAKE = re.compile(r"^[A-Za-z0-9]+_[A-Za-z0-9_]+$")
MIXED_ID = re.compile(r"^[a-z]{1,5}\d+[a-z0-9]*$")
KEYLIKE = re.compile(r"^\s*[A-Za-z_$][\w$-]*\s*:\s*[A-Za-z0-9_.-]+\s*$")
KEYLIKE2 = re.compile(r"^[A-Za-z_$][\w$-]*:[^\s]")
EMOJI_CODE = re.compile(r"^[0-9a-f]{2,6}(?:-[0-9a-f]{2,6}){1,4}$", re.I)
FEN = re.compile(r"\b[wb]\s+(?:-|[KQkq]+|[a-h][36])\s+(?:-|[a-h][36])\s+\d+\s+\d+\s*$")
FEN_BOARD = re.compile(r"^[rnbqkpRNBQKP1-8]+(?:/[rnbqkpRNBQKP1-8]+){7}\s")
IDENT_CAMEL = re.compile(r"^[a-z][A-Za-z0-9]*[A-Z][A-Za-z0-9]*$")
IDENT_KEBAB_CAMEL = re.compile(r"^[A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)+$")
ISO_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}")
CODE_ID = re.compile(r"^\d+-[a-z0-9]+(?:-[a-z0-9]+)+$")
HTML_ATTR = re.compile(r'(?:^|\s)(?:data-|aria-)[\w-]+=|(?:class|id|style|src|href)="')
ENTITY = re.compile(r"&[a-z]{2,10};", re.I)
# Content packs often register `T("english", "español", "português")`. Only the first arg is the
# English source; blank the other two so the scanner does not treat translations as new English.
QUOTED = r'(?:"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')'
T_CALL = re.compile(rf"(\bT\(\s*)({QUOTED})(\s*,\s*)({QUOTED})(\s*,\s*)({QUOTED})(\s*[,)])")
ES_WORDS = {
    "que", "los", "las", "una", "para", "con", "por", "del", "sus", "más", "muy", "pero",
    "porque", "cuando", "desde", "hasta", "sin", "sobre", "entre", "hay", "fue", "tiene",
    "tienes", "puede", "puedes", "todo", "todos", "también", "siempre", "nunca", "ahora",
    "aquí", "bien", "hacer", "eres", "está", "están", "soy", "ser", "estar",
}
PT_WORDS = {
    "que", "uma", "para", "com", "por", "não", "mais", "muito", "isso", "isto", "esse", "essa",
    "este", "esta", "você", "vocês", "seu", "sua", "seus", "suas", "ao", "dos", "das", "foi",
    "ser", "estar", "era", "tem", "todos", "também", "sempre", "nunca", "agora", "aqui", "bem",
    "fazer", "são", "estão", "pelo", "pela", "num", "numa",
}
ES_WEAK = {"de", "al", "en", "es", "con", "por", "para", "la", "el", "los", "las", "un", "una", "del", "se", "su", "sus", "lo", "le", "les", "mi", "mis", "tu", "tus"}
PT_WEAK = {"de", "do", "da", "dos", "das", "em", "no", "na", "com", "por", "para", "ao", "se", "su", "sua", "mais", "como", "este", "esta", "isso"}
EN_WORDS = {
    "the", "and", "you", "your", "to", "of", "in", "is", "it", "that", "this", "for", "on",
    "with", "he", "she", "they", "we", "i", "a", "an", "my", "his", "her", "their", "was",
    "were", "has", "have", "had", "be", "been", "are", "not", "but", "from", "at", "as", "by",
    "or", "if", "when", "what", "who", "how", "there", "here", "all", "no", "so", "up", "out",
    "one", "two", "can", "will", "would", "should", "get", "got", "did", "do", "does",
}


def strip_T_translations(src):
    return T_CALL.sub(lambda m: m.group(1) + m.group(2) + m.group(3) + '""' + m.group(5) + '""' + m.group(7), src)


def looks_non_english(s):
    if "\ufffd" in s or re.search(r"[ñãõç¿¡]", s, re.I):
        return True
    words = re.findall(r"[A-Za-zÀ-ÿ]+", s.lower())
    if not words:
        return False
    es = sum(1 for w in words if w in ES_WORDS)
    pt = sum(1 for w in words if w in PT_WORDS)
    es_weak = sum(1 for w in words if w in ES_WEAK)
    pt_weak = sum(1 for w in words if w in PT_WEAK)
    en = sum(1 for w in words if w in EN_WORDS)
    hits = max(es, pt)
    weak = max(es_weak, pt_weak)
    return hits >= 3 or (hits >= 2 and en == 0) or (weak >= 3 and en == 0)


# ---------------- JS string scanner ----------------
def decode(raw):
    out, i, n = [], 0, len(raw)
    simple = {"n": "\n", "r": "\r", "t": "\t", "b": "\b", "f": "\f", "v": "\v", "0": "\0"}
    while i < n:
        c = raw[i]
        if c != "\\" or i + 1 >= n:
            out.append(c)
            i += 1
            continue
        e = raw[i + 1]
        if e in simple:
            out.append(simple[e])
            i += 2
        elif e == "\n":
            i += 2
        elif e == "x" and i + 3 < n:
            try:
                out.append(chr(int(raw[i + 2 : i + 4], 16)))
                i += 4
            except ValueError:
                out.append(e)
                i += 2
        elif e == "u":
            if i + 2 < n and raw[i + 2] == "{":
                end = raw.find("}", i + 3)
                if end > 0:
                    try:
                        out.append(chr(int(raw[i + 3 : end], 16)))
                        i = end + 1
                        continue
                    except ValueError:
                        pass
            try:
                out.append(chr(int(raw[i + 2 : i + 6], 16)))
                i += 6
            except ValueError:
                out.append(e)
                i += 2
        else:
            out.append(e)
            i += 2
    return "".join(out)


def skip_line_comment(src, i):
    j = src.find("\n", i)
    return len(src) if j < 0 else j + 1


def skip_block_comment(src, i):
    j = src.find("*/", i + 2)
    return len(src) if j < 0 else j + 2


def skip_string_raw(src, i, quote):
    """Return index after a quoted string/template (used only to skip code inside ${...})."""
    n = len(src)
    j = i + 1
    while j < n:
        c = src[j]
        if c == "\\":
            j += 2
        elif c == quote:
            return j + 1
        elif quote == "`" and c == "$" and j + 1 < n and src[j + 1] == "{":
            j = skip_brace(src, j + 2) + 1
        else:
            j += 1
    return n


def skip_brace(src, i):
    """Return index of the } matching an already-open ${ (i points after the {)."""
    n = len(src)
    depth = 1
    j = i
    while j < n:
        c = src[j]
        if c in "'\"`":
            j = skip_string_raw(src, j, c)
        elif c == "/" and j + 1 < n and src[j + 1] == "/":
            j = skip_line_comment(src, j)
        elif c == "/" and j + 1 < n and src[j + 1] == "*":
            j = skip_block_comment(src, j)
        elif c == "{":
            depth += 1
            j += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return j
            j += 1
        else:
            j += 1
    return n - 1


def skip_regex(src, i):
    n = len(src)
    j = i + 1
    in_class = False
    while j < n:
        c = src[j]
        if c == "\\":
            j += 2
            continue
        if c == "[":
            in_class = True
        elif c == "]":
            in_class = False
        elif c == "/" and not in_class:
            return j + 1
        elif c == "\n":
            return j
        j += 1
    return j


def regex_start(src, i):
    j = i - 1
    while j >= 0 and src[j] in " \t\r\n":
        j -= 1
    if j < 0:
        return True
    return src[j] in "(=:[,!&|?{};+-*%<>~^"


def parse_template(src, i):
    n = len(src)
    j = i + 1
    buf = []
    token = 0
    while j < n:
        c = src[j]
        if c == "\\":
            buf.append(src[j : j + 2])
            j += 2
        elif c == "`":
            return decode("".join(buf)), j + 1
        elif c == "$" and j + 1 < n and src[j + 1] == "{":
            token += 1
            buf.append("{%d}" % token)
            j = skip_brace(src, j + 2) + 1
        else:
            buf.append(c)
            j += 1
    return decode("".join(buf)), n


def literals(src):
    n = len(src)
    i = 0
    while i < n:
        c = src[i]
        if c == "/" and i + 1 < n:
            if src[i + 1] == "/":
                i = skip_line_comment(src, i)
            elif src[i + 1] == "*":
                i = skip_block_comment(src, i)
            elif regex_start(src, i):
                i = skip_regex(src, i)
            else:
                i += 1
        elif c in "'\"":
            start = i + 1
            j = start
            while j < n:
                if src[j] == "\\":
                    j += 2
                elif src[j] == c:
                    break
                elif src[j] == "\n":
                    break
                else:
                    j += 1
            yield decode(src[start:j])
            i = j + 1
        elif c == "`":
            text, i = parse_template(src, i)
            yield text
        else:
            i += 1


# ---------------- filters ----------------
def looks_like_text(raw):
    s = re.sub(r"\s+", " ", raw).strip()
    if len(s) < 8 or not WORD.search(s):
        return None
    words = WORD.findall(s)
    if len(words) < 2:
        return None
    low = s.lower()
    if any(x in s for x in BAD_SUBSTR):
        return None
    if BAD_WORD.search(low):
        return None
    if URL.search(s) or EXT.search(s) or "\\" in s:
        return None
    if "<" in s or ">" in s or ENTITY.search(s) or '="' in s or HTML_ATTR.search(s):
        return None
    if ISO_DATE.match(s) or CODE_ID.fullmatch(s) or FEN_BOARD.match(s):
        return None
    if re.match(r"^[.#][\w-]+", s) and " " not in s:
        return None
    if s.startswith("@") and " " not in s:
        return None
    if "_" in s and " " not in s:
        return None
    if IDENT_CAMEL.fullmatch(s):
        return None
    if IDENT_KEBAB_CAMEL.fullmatch(s) and re.search(r"[a-z][A-Z]", s):
        return None
    if s.endswith(("(", "[")):
        return None
    tmp = PLACEHOLDER.sub("", s)
    if "{" in tmp or "}" in tmp or "[" in tmp or "]" in tmp:
        return None
    if ";" in tmp and any(x in tmp for x in "()=:#"):
        return None
    if re.search(r"(^|\s)[.#][A-Za-z_-][\w-]*(?=\s|$)", s):
        return None
    if HEXCOLOR.search(s) or "rgb(" in s or "rgba(" in s:
        return None
    if EMOJI_CODE.fullmatch(s) or FEN.search(s):
        return None
    if s.startswith(("^", "$")) or s.endswith("$") or any(x in s for x in ("(?:", "(?=", "[^", "|")):
        return None
    if re.search(r"\w+\(", s):
        return None
    if KEYLIKE.fullmatch(s) or KEYLIKE2.match(s):
        return None
    if re.search(r"^[\w.-]+/[\w./-]+$", s):
        return None
    toks = s.split()
    bad = 0
    for t in toks:
        plain = t.strip(".,:;!?()[]{}\"'")
        if not plain:
            continue
        if KEBAB.fullmatch(plain) or CAMEL.fullmatch(plain) or SNAKE.fullmatch(plain) or MIXED_ID.fullmatch(plain):
            bad += 1
    if bad and bad >= max(1, len(toks) // 2):
        return None
    return s


def norm_key(s):
    return re.sub(r"\s+", " ", s).strip().casefold().rstrip(":.!?…")


def target_files():
    seen, out = set(), []
    for d in TARGET_DIRS:
        if os.path.isdir(d):
            for base, _dirs, files in os.walk(d):
                for name in files:
                    if name.endswith(".js"):
                        p = os.path.join(base, name)
                        if p not in seen:
                            seen.add(p)
                            out.append(p)
    import glob

    for pattern in TARGET_GLOBS:
        for p in glob.glob(pattern, recursive=True):
            if os.path.isfile(p) and p not in seen:
                seen.add(p)
                out.append(p)
    return sorted(out)


def main():
    known = set()
    for name in ("ui.tsv", "events.tsv", "rules.tsv", "glossary.tsv"):
        path = os.path.join(I18N, name)
        if not os.path.exists(path):
            continue
        for line in open(path, encoding="utf-8"):
            if line.startswith("#") or "\t" not in line:
                continue
            known.add(norm_key(line.split("\t")[0]))
    raw_count = 0
    per_file = collections.Counter()
    seen = set()
    result = []
    for path in target_files():
        try:
            src = open(path, encoding="utf-8", errors="replace").read()
        except OSError:
            continue
        src = strip_T_translations(src)
        count = 0
        for raw in literals(src):
            raw_count += 1
            text = looks_like_text(raw)
            if text is None or looks_non_english(text):
                continue
            key = norm_key(text)
            if not key or key in known or key in seen:
                continue
            seen.add(key)
            result.append(text)
            count += 1
        if count:
            per_file[os.path.relpath(path, ROOT)] = count
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        for text in result:
            f.write(text + "\n")
    lines = [
        "extract_new_strings.py report",
        f"files scanned: {len(target_files())}",
        f"raw literals: {raw_count}",
        f"new unique strings: {len(result)}",
        "",
        "top 15 files:",
    ]
    for path, count in per_file.most_common(15):
        lines.append(f"{count:5d}  {path}")
    with open(REPORT, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
