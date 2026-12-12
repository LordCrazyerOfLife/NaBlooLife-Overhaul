"""Arregla las lineas '<indent>, N)' que dejo prio_tag.py (la linea anterior ya trae la coma)."""
import io, re

FILES = [
    "scripts/core/29-death-and-school.js",
    "scripts/core/30-school-and-college.js",
    "scripts/core/04-my-job-and-military.js",
    "scripts/core/25-health-and-event-picker.js",
]
for path in FILES:
    lines = io.open(path, encoding="utf-8", newline="").read().split("\n")
    n = 0
    for i, line in enumerate(lines):
        m = re.match(r"^(\s*), ([0-3])([),].*)$", line)
        if not m:
            continue
        prev = lines[i - 1].rstrip()
        if not prev.endswith(","):
            print("REVISAR %s:%d (linea previa no acaba en coma)" % (path, i + 1))
            continue
        lines[i] = m.group(1) + m.group(2) + m.group(3)
        n += 1
    if n:
        io.open(path, "w", encoding="utf-8", newline="").write("\n".join(lines))
        print("%s: %d lineas" % (path, n))
