"""Corre cada test de unsorted/dev con limite de tiempo y resume el resultado.

Los tests estan escritos para ejecutarse desde `unsorted/` (`node dev/x_test.js`):
varios abren rutas relativas a esa carpeta, asi que este script entra ahi antes
de lanzarlos. El resultado se decide por el codigo de salida: 0 = OK.
"""
import glob
import os
import subprocess

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
DEV = os.path.join(ROOT, "unsorted", "dev")
tests = sorted(glob.glob(os.path.join(DEV, "*_test.js"))) + sorted(glob.glob(os.path.join(DEV, "*smoke*.js")))
seen, rows = set(), []
for t in tests:
    rel = os.path.join("dev", os.path.relpath(t, DEV))
    if rel in seen:
        continue
    seen.add(rel)
    try:
        r = subprocess.run(
            ["node", rel],
            cwd=os.path.join(ROOT, "unsorted"),
            capture_output=True,
            text=True,
            timeout=120,
            encoding="utf-8",
            errors="replace",
        )
        txt = (r.stdout or "") + (r.stderr or "")
        st = "OK" if r.returncode == 0 else "FALLA(%d)" % r.returncode
    except subprocess.TimeoutExpired:
        st, txt = "CIERRA/120s", ""
    except Exception as e:  # noqa: BLE001 - el resumen no debe caerse por un test roto
        st, txt = "ERROR", str(e)
    line = next((l.strip() for l in txt.splitlines() if l.strip()), "")[:110]
    rows.append((st, rel, line))

for st, rel, line in rows:
    if st == "OK":
        continue
    print("%-12s %s | %s" % (st, rel, line))
print("total %d tests, fallan/cierran %d" % (len(rows), sum(1 for r in rows if r[0] != "OK")))
