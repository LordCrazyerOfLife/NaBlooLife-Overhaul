"""Corre cada test de unsorted/dev con limite de tiempo y resume el resultado."""
import glob, os, subprocess, sys

os.chdir(os.path.join(os.path.dirname(__file__), "..", ".."))
tests = sorted(glob.glob("unsorted/dev/*_test.js")) + sorted(glob.glob("unsorted/dev/*smoke*.js"))
seen, out = set(), []
for t in tests:
    if t in seen:
        continue
    seen.add(t)
    try:
        r = subprocess.run(["node", t], capture_output=True, text=True, timeout=90, encoding="utf-8", errors="replace")
        txt = (r.stdout or "") + (r.stderr or "")
        low = txt.lower()
        if r.returncode == 0 and "fail" not in low and "fallas" not in low:
            st = "OK"
        else:
            st = "FALLA(%d)" % r.returncode
    except subprocess.TimeoutExpired:
        st, txt = "CIERRA/90s", ""
    except Exception as e:
        st, txt = "ERROR", str(e)
    line = next((l.strip() for l in txt.splitlines() if l.strip()), "")[:110]
    out.append((st, t, line))

for st, t, l in out:
    if st == "OK":
        continue
    print("%-12s %s | %s" % (st, t, l))
print("total %d tests, fallan/cierran %d" % (len(out), sum(1 for o in out if o[0] != "OK")))
