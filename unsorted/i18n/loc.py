"""HOI4-style localisation: text lives under keys in localisation/<language>/*_l_<language>.yml.

  python3 loc.py build              make i18n/<code>.loc.js for every language (the files the game loads)
  python3 loc.py check              per language: missing keys, outdated keys (English version number went up), unknown keys
  python3 loc.py translate <code>…  fill the keys still missing with Google Translate (free, no key; $VARS$ protected)
  python3 loc.py watch              keep running and rebuild by itself whenever a .yml file is saved (Ctrl+C stops it)

File format (same as Hearts of Iron IV):
  l_english:
   PERK_PIGGY_LOG:0 "My Golden Piggy Bank paid me $AMOUNT$ in interest."
- The number after the colon is the key's version. When the English text changes, raise it: translations with a lower
  number are reported as outdated by `check` (they keep working until someone updates them).
- $NAME$ is a variable the game fills in: L("PERK_PIGGY_LOG", { AMOUNT: money(gain) }). $OTHER_KEY$ with no variable
  of that name inserts another key's text. $NAME|Y$ (HOI4's formatting suffix) is accepted; the suffix is ignored.
- A key missing in a language shows the English text, so a new key never breaks the game.
- Each language file mirrors an English one: perks_l_english.yml -> perks_l_german.yml.
- dict_*.yml hold text converted from the old dictionaries: on-screen text no game key produces (older text, values
  the game drops into sentences). The game never calls them; the translator matches them against what's on screen.
"""
import collections, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LOCDIR = os.path.join(os.path.dirname(os.path.dirname(HERE)), "localisation")  # <repo>/localisation
# game language code -> HOI4 folder name
FOLDERS = {"en": "english", "es": "spanish", "pt": "braz_por", "fr": "french", "de": "german", "it": "italian",
           "tr": "turkish", "pl": "polish", "id": "indonesian", "ru": "russian", "ja": "japanese", "ko": "korean",
           "zh": "simp_chinese"}
LINE = re.compile(r'^\s*([A-Za-z0-9_.\-]+):(\d*)\s*"(.*)"[^"]*$')
VAR = re.compile(r"\$([A-Za-z0-9_.]+)(?:\|[^$]*)?\$")


# ---------------------------------------------------------------- reading
def read_file(path):
    """{key: (version, text, line number)} of one .yml file."""
    out = {}
    with open(path, encoding="utf-8-sig") as f:
        for n, raw in enumerate(f, 1):
            line = raw.rstrip("\n")
            if not line.strip() or line.lstrip().startswith("#") or re.match(r"^\s*l_\w+:\s*$", line):
                continue
            m = LINE.match(line)
            if not m:
                print(f"warning: {os.path.relpath(path, LOCDIR)}:{n}: can't read this line: {line.strip()[:80]}")
                continue
            text = m.group(3).replace('\\"', '"').replace("\\n", "\n")
            out[m.group(1)] = (int(m.group(2) or 0), text, n)
    return out


def files(code):
    d = os.path.join(LOCDIR, FOLDERS[code])
    return sorted(f for f in os.listdir(d) if f.endswith(".yml")) if os.path.isdir(d) else []


def language(code):
    """{key: (version, text, file)} of a whole language."""
    out = {}
    for f in files(code):
        for k, (v, t, n) in read_file(os.path.join(LOCDIR, FOLDERS[code], f)).items():
            if k in out:
                print(f"warning [{code}]: {k} is in both {out[k][2]} and {f}; the second wins")
            out[k] = (v, t, f)
    return out


def lang_file_for(english_file, code):
    return english_file.replace("_l_english.yml", f"_l_{FOLDERS[code]}.yml")


# ---------------------------------------------------------------- build
def resolve(text, keys, fallback, depth=0):
    """Insert $OTHER_KEY$ references (variables the game fills in stay as $VAR$)."""
    def sub(m):
        k = m.group(1)
        ref = keys.get(k, fallback.get(k))
        return resolve(ref, keys, fallback, depth + 1) if ref is not None and depth < 5 else m.group(0)
    return VAR.sub(sub, text)


def safe_words(en):
    parts = re.split(r"\{[^{}\s]+\}", en)
    out = []
    for i, seg in enumerate(parts):
        ws = list(re.finditer(r"[a-z']+", seg.lower()))
        for m in ws:
            if not ((i > 0 and m.start() == 0) or (i < len(parts) - 1 and m.end() == len(seg))):
                out.append(m.group(0))
    return out


def is_dict_file(f):
    """dict_*.yml: text converted from the old dictionaries. The game never calls those keys; they only feed the
    translator's text matching, so they aren't shipped as keys (keeps en.loc.js small)."""
    return f.startswith("dict_")


def is_caps(s):
    return s == s.upper() and s != s.lower()


def build(codes=None):
    en_all = language("en")
    en = {k: t for k, (v, t, f) in en_all.items()}
    dict_keys = {k for k, (v, t, f) in en_all.items() if is_dict_file(f)}
    to_tpl = lambda s: VAR.sub(lambda m: "{" + m.group(1) + "}", s)
    en_full = {k: resolve(t, en, en) for k, t in en.items()}
    freq = collections.Counter(w for t in en_full.values() for w in set(safe_words(to_tpl(t))))
    for code in codes or FOLDERS:
        keys = en if code == "en" else {k: t for k, (v, t, f) in language(code).items() if k in en}
        extra = None
        if code != "en":
            # text already written in English (old saves, the log after a reload, text no key produces) still gets
            # translated: every key's English -> its translation, and templates for the ones with $VARS$
            exact, tpl, lower = {}, [], {}
            for k, tr in keys.items():
                src, out = to_tpl(en_full[k]), to_tpl(resolve(tr, keys, en))
                if "{" not in src:
                    # the translator matches without case: "INVESTMENTS" and "Investments" share one entry, so keep
                    # the one written normally (an ALL-CAPS source still gets ALL-CAPS output from it)
                    prev = lower.get(src.lower())
                    if prev is not None and is_caps(src) and not is_caps(prev):
                        continue
                    if prev is not None and prev != src:
                        del exact[prev]
                    lower[src.lower()] = src
                    exact[src] = out
                    continue
                lead = re.split(r"\{[^{}\s]+\}", src)[0]
                first = re.match(r"[^A-Za-z]*([A-Za-z']+)", lead)
                if first and first.end() < len(lead):
                    tpl.append([src, out, first.group(1).lower(), 1])
                else:
                    words = safe_words(src)
                    # no word to index it by ("{1} ×{2}"): bucket "" is tried on every text
                    tpl.append([src, out, min(words, key=lambda w: (freq[w], -len(w))) if words else "", 0])
            extra = {"exact": exact, "tpl": tpl}
        shipped = {k: t for k, t in keys.items() if k not in dict_keys}
        body = json.dumps(shipped, ensure_ascii=False, separators=(",", ":"))
        tail = "," + json.dumps(extra, ensure_ascii=False, separators=(",", ":")) if extra else ""
        with open(os.path.join(HERE, f"{code}.loc.js"), "w", encoding="utf-8") as f:
            f.write(f"/* generated by loc.py from localisation/{FOLDERS[code]}/ - edit the .yml files instead */\n"
                    f"FL_I18N.loc({json.dumps(code)},{body}{tail});\n")
        print(f"{code}.loc.js: {len(keys)}/{len(en)} keys")


# ---------------------------------------------------------------- check
def check():
    # dict_* keys (converted old dictionaries) are left out: they aren't game text to translate, and their old
    # translations sometimes leave a $VAR$ out on purpose (a pronoun the language doesn't need)
    en = {k: v for k, v in language("en").items() if not is_dict_file(v[2])}
    for code in FOLDERS:
        if code == "en":
            continue
        have = language(code)
        missing = [k for k in en if k not in have]
        old = [k for k in en if k in have and have[k][0] < en[k][0]]
        unknown = [k for k in have if k not in en and not is_dict_file(have[k][2])]
        bad = [k for k in en if k in have and sorted(VAR.findall(en[k][1])) != sorted(VAR.findall(have[k][1]))]
        print(f"{code}: {len(en) - len(missing)}/{len(en)} keys"
              + (f", {len(old)} outdated" if old else "") + (f", {len(unknown)} unknown" if unknown else "")
              + (f", {len(bad)} with different $VARS$" if bad else ""))
        for label, ks in (("missing", missing), ("outdated", old), ("unknown", unknown), ("different $VARS$", bad)):
            if ks and "-v" in sys.argv:
                print(f"   {label}: {', '.join(ks[:30])}{' …' if len(ks) > 30 else ''}")


# ---------------------------------------------------------------- filling in
def append(code, english_file, entries):
    """Add (key, version, text) lines to a language's file, creating it with HOI4's header when new."""
    path = os.path.join(LOCDIR, FOLDERS[code], lang_file_for(english_file, code))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    new = not os.path.exists(path)
    with open(path, "a", encoding="utf-8") as f:
        if new:
            f.write(f"﻿l_{FOLDERS[code]}:\n")
        for k, v, t in entries:
            f.write(f' {k}:{v} "{t.replace(chr(10), chr(92) + "n")}"\n')


def missing_by_file(code, only=None):
    have = language(code)
    out = collections.defaultdict(list)
    for k, (v, t, f) in language("en").items():
        if k not in have and (only is None or k in only) and not is_dict_file(f):
            out[f].append((k, v, t))
    return out


def translate(codes, only=None):
    from gt import translate_lines, problems
    for code in codes:
        done = bad = 0
        for f, entries in missing_by_file(code, only).items():
            # $VAR$ -> {VAR} so gt.py protects them, then back
            src = [VAR.sub(lambda m: "{" + m.group(1) + "}", t).replace("\n", " ") for _, _, t in entries]
            out = []
            for i in range(0, len(src), 40):
                out += translate_lines(src[i:i + 40], code)
            ok = []
            for (k, v, t), s, tr in zip(entries, src, out):
                if problems(s, tr):
                    bad += 1
                    print(f"  {code} {k}: skipped ({'; '.join(problems(s, tr))}): {tr}")
                    continue
                ok.append((k, v, re.sub(r"\{([A-Za-z0-9_.]+)\}", r"$\1$", tr)))
            append(code, f, ok)  # saved after every file, so a rerun continues where it stopped
            done += len(ok)
            print(f"  {code} {f}: {len(ok)}", flush=True)
        print(f"{code}: {done} keys translated, {bad} skipped")


# ---------------------------------------------------------------- watch
def snapshot():
    """{path: (modified time, size)} of every .yml file."""
    out = {}
    for code, folder in FOLDERS.items():
        d = os.path.join(LOCDIR, folder)
        for f in os.listdir(d) if os.path.isdir(d) else []:
            if f.endswith(".yml"):
                st = os.stat(os.path.join(d, f))
                out[os.path.join(folder, f)] = (st.st_mtime_ns, st.st_size)
    return out


def watch():
    """Rebuild when a .yml file is saved, added or deleted. A change in english/ rebuilds every language (they all
    carry the English text and its templates); a change elsewhere rebuilds only that language."""
    import time
    by_folder = {v: k for k, v in FOLDERS.items()}
    print(f"watching {LOCDIR} (Ctrl+C to stop)", flush=True)
    last = snapshot()
    while True:
        time.sleep(1)
        now = snapshot()
        if now == last:
            continue
        time.sleep(0.5)  # let an editor finish writing
        now = snapshot()
        changed = {p for p in set(now) | set(last) if now.get(p) != last.get(p)}
        last = now
        folders = {p.split(os.sep)[0] for p in changed}
        codes = None if "english" in folders else [by_folder[f] for f in sorted(folders) if f in by_folder]
        print(f"{time.strftime('%H:%M:%S')} changed: {', '.join(sorted(changed))[:200]}", flush=True)
        try:
            build(codes)
            print(f"{time.strftime('%H:%M:%S')} rebuilt {'every language' if codes is None else ', '.join(codes)}", flush=True)
        except Exception as e:  # a half-written file: report it and keep watching
            print(f"build failed: {e!r}", flush=True)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "build"
    if cmd == "build":
        build()
    elif cmd == "check":
        check()
    elif cmd == "watch":
        try:
            watch()
        except KeyboardInterrupt:
            pass
    elif cmd == "translate":
        # --keys file.json: only those keys (e.g. the menu keys)
        only = set(json.load(open(sys.argv[sys.argv.index("--keys") + 1]))) if "--keys" in sys.argv else None
        translate([c for c in sys.argv[2:] if c in FOLDERS and c != "en"] or [c for c in FOLDERS if c != "en"], only)
    else:
        print(__doc__)
