"""Pone prioridad a las tarjetas que abren queuePopup(() => ...).

Uso: python unsorted/dev/prio_tag.py
Busca cada 'marca' (texto unico de la tarjeta) y sube hasta el queuePopup( que la abre;
inserta ', N' antes del ')' que cierra esa llamada. Salta si ya tiene prioridad.
"""
import io, re, sys

TAGS = [
    # (archivo, marca regex, prioridad)
    ("scripts/core/29-death-and-school.js", r"title: \"Principal's Office\"", 2),
    ("scripts/core/29-death-and-school.js", r"lead: \"You got detention for skipping school!\"", 2),
    ("scripts/core/29-death-and-school.js", r"lead: `You got detention for \$\{e\}!`", 2),
    ("scripts/core/29-death-and-school.js", r"gave you detention for insulting", 2),
    ("scripts/core/29-death-and-school.js", r"title: \"Expelled\"", 2),
    ("scripts/core/29-death-and-school.js", r"title: \"Suspended\"", 2),
    ("scripts/core/29-death-and-school.js", r"\"What a snitch\"", 3),
    ("scripts/core/29-death-and-school.js", r"\"Kicked out\"", 2),
    ("scripts/core/29-death-and-school.js", r"title: \"Held Back\"", 2),
    ("scripts/core/30-school-and-college.js", r"title: \"Scholarship\"", 2),
    ("scripts/core/30-school-and-college.js", r"\"Left school\"", 2),
    ("scripts/core/30-school-and-college.js", r"\"Apprenticeship complete\"", 1),
    ("scripts/core/04-my-job-and-military.js", r"\"Enlistment Over\"", 1),
    ("scripts/core/04-my-job-and-military.js", r"\"Drafted!\"", 3),
    ("scripts/core/04-my-job-and-military.js", r"\"War with Spain!\"", 3),
    ("scripts/core/25-health-and-event-picker.js", r"\"Depression\"", 2),
    ("scripts/core/25-health-and-event-picker.js", r"\"Schizophrenia\"", 2),
    ("scripts/core/25-health-and-event-picker.js", r"\"Something's wrong\"", 2),
]


def close_paren(s, start):
    """Indice del ')' que cierra el '(' en s[start]."""
    depth = 0
    i = start
    n = len(s)
    instr = None  # "'", '"', '`'
    tdepth = 0   # profundidad ${} dentro de un template
    while i < n:
        c = s[i]
        if instr:
            if c == "\\":
                i += 2
                continue
            if instr == "`" and c == "$" and i + 1 < n and s[i + 1] == "{":
                tdepth += 1
                i += 2
                continue
            if instr == "`" and c == "}" and tdepth:
                tdepth -= 1
                i += 1
                continue
            if c == instr and not tdepth:
                instr = None
            i += 1
            continue
        if c in "'\"`":
            instr = c
            i += 1
            continue
        if c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def main():
    total = 0
    for path, pat, prio in TAGS:
        s = io.open(path, encoding="utf-8", newline="").read()
        rx = re.compile(pat)
        ins = []
        for m in rx.finditer(s):
            k = s.rfind("queuePopup(", 0, m.start())
            if k < 0:
                print("SIN queuePopup: %s :: %s" % (path, pat))
                continue
            op = s.index("(", k)
            cp = close_paren(s, op)
            if cp < 0:
                print("PARENTESIS: %s :: %s" % (path, pat))
                continue
            inner = s[op + 1:cp]
            # argumentos de primer nivel de queuePopup(...)
            args, d, i, st = [], 0, 0, None
            while i < len(inner):
                c = inner[i]
                if st:
                    if c == "\\":
                        i += 2
                        continue
                    if c == st:
                        st = None
                elif c in "'\"`":
                    st = c
                elif c in "([{":
                    d += 1
                elif c in ")]}":
                    d -= 1
                elif c == "," and not d:
                    args.append(inner[:i])
                    inner = " " * (i + 1) + inner[i + 1:]
                i += 1
            args.append(inner)
            if len(args) > 1 and re.match(r"^\s*(!0|true|[0-3])\s*$", args[-1]):
                continue  # ya tiene prioridad
            ins.append(cp)
        for cp in sorted(set(ins), reverse=True):
            s = s[:cp] + ", %d" % prio + s[cp:]
        if ins:
            io.open(path, "w", encoding="utf-8", newline="").write(s)
            total += len(ins)
            print("%s: %d tarjetas -> %d" % (path, len(ins), prio))
    print("total", total)


main()
