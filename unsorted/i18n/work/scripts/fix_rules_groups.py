"""Repairs rules.tsv rows whose translation lost its $1/$2 capture references.

A rule is `regex <TAB> español <TAB> portugués`. When the regex has capturing groups the
translation must re-emit them as $1, $2... For a handful of DBZ rows the Spanish (and the
Portuguese) column was added with the placeholder stripped, so the runtime printed an empty
hole ("Lugar de nacimiento: "). Those rows are listed explicitly below; anything else that
still looks broken is only reported, never rewritten.

Usage (from unsorted/i18n/work/scripts):
    python -I fix_rules_groups.py [--apply]
"""
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

HERE = os.path.dirname(os.path.abspath(__file__))
I18N = os.path.dirname(os.path.dirname(HERE))
PATH = os.path.join(I18N, "rules.tsv")

# regex -> (spanish, portuguese)
FIX = {
    r"^Birthplace: (.+)$": ("Lugar de nacimiento: $1", "Local de nascimento: $1"),
    r"^Pick where you are born on (.+)!$": (
        "¡Elige dónde nacer el $1!",
        "Escolha onde nascer em $1!",
    ),
    r"^(.+) · ([d.,]+[kMB]*)$": ("$1 · $2", "$1 · $2"),
    r"^Power ([\d.,]+[kMB]*)$": ("Poder $1", "Poder $1"),
    r"^([^:]+): (.+) · Power (.+)$": ("$1: $2 · Poder $3", "$1: $2 · Poder $3"),
    r"^Power (\d+)%$": ("Poder $1%", "Poder $1%"),
    r"^Ki (\d+)$": ("Ki $1", "Ki $1"),
    r"^([^\n]+) \(active\)$": ("$1 (activa)", "$1 (ativa)"),
}

# Second pass: the DBZ block lost every placeholder at once, so the Spanish/Portuguese keep the
# same wording with the holes to fill. Applied in file order to the rows that are still broken.
REMAINING = [
    ("$1 · $2", "$1 · $2"),
    ("Poder $1", "Poder $1"),
    ("$1 ($2/$3)", "$1 ($2/$3)"),
    ("$1 · $2", "$1 · $2"),
    ("$1 (poder $2)", "$1 (poder $2)"),
    ("¡despertaste $1!", "despertou $1!"),
    ("sentiste $1, pero necesitas más poder", "sentiu $1, mas você precisa de mais poder"),
    ("sesión gratis con $1", "sessão grátis com $1"),
    ("+$1 de poder", "+$1 de poder"),
    ("-$1 de poder", "-$1 de poder"),
    ("+$1 de ki máximo", "+$1 de ki máximo"),
    ("+$1 de ki", "+$1 de ki"),
    ("-$1 de ki", "-$1 de ki"),
    ("+$1% de salud", "+$1% de vida"),
    ("-$1% de salud", "-$1% de vida"),
    ("Ki cargado (+$1).", "Ki carregado (+$1)."),
    ("Ráfaga de ki: $1% de daño.", "Rajada de ki: $1% de dano."),
    ("Puñetazo: $1% de daño.", "Soco: $1% de dano."),
    ("$1 contraataca: $2% de daño.", "$1 contra-ataca: $2% de dano."),
    ("$1! Poder ×$2.", "$1! Poder ×$2."),
    (
        "No puedo activar $1: necesito $2 de poder y el ki lleno ($3).",
        "Não consigo ativar $1: preciso de $2 de poder e ki cheio ($3).",
    ),
    (
        "No puedo usar $1: no tengo suficiente poder o el ki no está lleno.",
        "Não consigo usar $1: falta poder ou o ki não está cheio.",
    ),
    (
        "Terminé de entrenar con $1. Aprendí $2 y mi poder llegó a $3.",
        "Terminei de treinar com $1. Aprendi $2 e meu poder chegou a $3.",
    ),
    ("Entrené con $1 ($2/$3). Poder: $4.", "Treinei com $1 ($2/$3). Poder: $4."),
    (
        "Entrené solo hasta quedarme sin aire. +$1 de poder.",
        "Treinei sozinho até ficar sem fôlego. +$1 de poder.",
    ),
    (
        "Le gané a $1. Mi poder subió a $2. Soltó una esfera del dragón.",
        "Venci $1. Meu poder subiu para $2. Ele deixou cair uma esfera do dragão.",
    ),
    ("Le gané a $1. Mi poder subió a $2.", "Venci $1. Meu poder subiu para $2."),
    (
        "Perdí contra $1 y me desperté en la enfermería. El Zenkai me subió a $2.",
        "Perdi pra $1 e acordei na enfermaria. O Zenkai me levou a $2.",
    ),
    (
        "Perdí contra $1 y me desperté en la enfermería. Aprendí de la derrota y me hice más "
        "fuerte: $2.",
        "Perdi pra $1 e acordei na enfermaria. Aprendi com a derrota e fiquei mais forte: $2.",
    ),
    ("Le ganaste a $1", "Você venceu $1"),
    ("$1 te ganó", "$1 te venceu"),
    (
        "Shenron todavía no puede darme $1: no tengo suficiente poder ($2).",
        "Shenlong ainda não pode me dar $1: falta poder ($2).",
    ),
    (
        "Shenron no puede darme $1: necesito el ki lleno ($2).",
        "Shenlong não pode me dar $1: preciso do ki cheio ($2).",
    ),
    ("¡Shenron! Deseo el poder de $1.", "Shenlong! Eu desejo o poder de $1."),
]


def ncap(pattern):
    """Number of capturing groups in a regex (escaped parens and (?: ) do not count)."""
    count = 0
    i = 0
    while i < len(pattern):
        if pattern[i] == "\\":
            i += 2
            continue
        if pattern[i] == "(" and not pattern.startswith("(?:", i):
            count += 1
        i += 1
    return count


def _is_broken(line):
    raw = line.rstrip("\r")
    if not raw.strip() or raw.startswith("#") or "\t" not in raw:
        return False
    cols = raw.split("\t")
    if len(cols) < 3:
        return False
    return ncap(cols[0]) > 0 and not re.search(r"\$\d", cols[1]) and cols[0] not in FIX


def main():
    apply = "--apply" in sys.argv
    lines = open(PATH, encoding="utf-8").read().split("\n")
    out = []
    changed = 0
    for line in lines:
        raw = line.rstrip("\r")
        if not raw.strip() or raw.startswith("#") or "\t" not in raw:
            out.append(line)
            continue
        cols = raw.split("\t")
        fix = FIX.get(cols[0]) if len(cols) >= 3 else None
        if fix and (cols[1] != fix[0] or cols[2] != fix[1]):
            cols[1], cols[2] = fix
            changed += 1
            out.append("\t".join(cols) + ("\r" if line.endswith("\r") else ""))
            continue
        out.append(line)

    # second pass: broken rows in file order get their placeholders back
    idx = [
        i
        for i, ln in enumerate(out)
        if _is_broken(ln)
    ]
    if len(idx) != len(REMAINING):
        print(f"!! expected {len(REMAINING)} broken rows, found {len(idx)} - second pass skipped")
    else:
        for i, (es, pt) in zip(idx, REMAINING):
            raw = out[i].rstrip("\r")
            cols = raw.split("\t")
            cols[1], cols[2] = es, pt
            out[i] = "\t".join(cols) + ("\r" if out[i].endswith("\r") else "")
        changed += len(idx)

    leftover = []
    for raw in out:
        raw = raw.rstrip("\r")
        if not raw.strip() or raw.startswith("#") or "\t" not in raw:
            continue
        cols = raw.split("\t")
        if len(cols) < 3:
            leftover.append(("cols", cols[0]))
            continue
        n = ncap(cols[0])
        if n and not re.search(r"\$\d", cols[1]):
            leftover.append(("es", cols[0]))

    print(f"rows fixed: {changed} | still suspicious: {len(leftover)}")
    for why, key in leftover[:20]:
        print("  ", why, key)
    if apply and changed:
        with open(PATH, "w", encoding="utf-8", newline="") as f:
            f.write("\n".join(out))
        print("written", PATH)
    elif changed:
        print("dry run, use --apply")


if __name__ == "__main__":
    main()
