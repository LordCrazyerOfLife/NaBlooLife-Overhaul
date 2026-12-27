"""Corre cada test de unsorted/dev con limite de tiempo y resume el resultado.

Los tests estan escritos para ejecutarse desde `unsorted/` (`node dev/x_test.js`):
varios abren rutas relativas a esa carpeta, asi que este script entra ahi antes
de lanzarlos. Si un test falla desde `unsorted/`, se reintenta una vez desde la
raiz del repo (algunos harness viejos usan rutas relativas a la raiz).
El resultado se decide por el codigo de salida: 0 = OK.

`sweep_config.json` (en esta misma carpeta) define:
  - args: argumentos extra por test (harness que piden una ruta)
  - timeouts: limite de tiempo por test (segundos)
  - skip: tests manuales/legacy que no forman parte de la puerta automatica, con motivo

Uso: python3 unsorted/dev/_sweep_tests.py [--jobs 2] [--timeout 120] [--include-skipped]
Sale con codigo 1 si algun test falla o se cierra por tiempo (el CI lo usa como puerta).
"""
import glob
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEV = os.path.join(ROOT, "unsorted", "dev")
CONFIG = os.path.join(DEV, "_sweep_config.json")


def load_config():
    cfg = {"args": {}, "timeouts": {}, "skip": {}}
    if os.path.isfile(CONFIG):
        with open(CONFIG, encoding="utf-8") as f:
            data = json.load(f)
        for k in cfg:
            if isinstance(data.get(k), dict):
                cfg[k] = {kk.replace("\\", "/"): vv for kk, vv in data[k].items()}
    return cfg


def discover():
    tests = sorted(glob.glob(os.path.join(DEV, "*_test.js"))) + sorted(glob.glob(os.path.join(DEV, "*smoke*.js")))
    seen, out = set(), []
    for t in tests:
        rel = os.path.join("dev", os.path.relpath(t, DEV))
        if rel in seen:
            continue
        seen.add(rel)
        out.append(rel)
    return out


def run_once(node_args, cwd, timeout):
    try:
        r = subprocess.run(
            node_args,
            cwd=cwd,
            capture_output=True,
            text=True,
            timeout=timeout,
            encoding="utf-8",
            errors="replace",
        )
        return r.returncode, (r.stdout or "") + (r.stderr or ""), False
    except subprocess.TimeoutExpired:
        return None, "", True


def first_failure_line(txt):
    lines = [l.strip() for l in txt.splitlines() if l.strip() and not l.startswith("  ok")]
    failed = [l for l in lines if "FAIL" in l.upper() or "FALLAS" in l.upper()]
    return (failed[0] if failed else (lines[0] if lines else ""))[:160]


def run_one(rel, timeout, extra_args):
    key = rel.replace("\\", "/")
    t0 = time.time()
    code, txt, timed_out = run_once(["node", rel] + extra_args, os.path.join(ROOT, "unsorted"), timeout)
    if timed_out:
        return "CIERRA/%ds" % timeout, rel, "", round(time.time() - t0, 1)
    if code != 0 and not extra_args:
        # Reintento desde la raiz: harness viejos que resuelven mod/... desde ahi.
        code2, txt2, timed_out2 = run_once(["node", "unsorted/" + key] + extra_args, ROOT, timeout)
        if timed_out2:
            return "CIERRA/%ds" % timeout, rel, "", round(time.time() - t0, 1)
        if code2 == 0:
            return "OK", rel, "", round(time.time() - t0, 1)
    st = "OK" if code == 0 else "FALLA(%d)" % code
    line = "" if st == "OK" else first_failure_line(txt)
    return st, rel, line, round(time.time() - t0, 1)


def main():
    jobs, timeout, include_skipped = 1, 120, False
    args = sys.argv[1:]
    for i, a in enumerate(args):
        if a == "--jobs" and i + 1 < len(args):
            try:
                jobs = max(1, int(args[i + 1]))
            except ValueError:
                pass
        if a == "--timeout" and i + 1 < len(args):
            try:
                timeout = max(5, int(args[i + 1]))
            except ValueError:
                pass
        if a == "--include-skipped":
            include_skipped = True
    cfg = load_config()
    tests = discover()
    runnable, skipped = [], []
    for rel in tests:
        key = rel.replace("\\", "/")
        if not include_skipped and key in cfg["skip"]:
            skipped.append((rel, str(cfg["skip"][key])))
            continue
        runnable.append(rel)
    started = time.time()
    rows, bad = [], 0
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        futures = {}
        for rel in runnable:
            key = rel.replace("\\", "/")
            t = int(cfg["timeouts"].get(key, timeout))
            extra = list(cfg["args"].get(key, []))
            futures[pool.submit(run_one, rel, t, extra)] = rel
        for fut in as_completed(futures):
            st, rel, line, secs = fut.result()
            rows.append((st, rel, line))
            if st != "OK":
                bad += 1
                print("%-14s %s | %s" % (st, rel, line), flush=True)
                sys.stdout.flush()
    rows.sort(key=lambda r: r[1])
    for rel, reason in sorted(skipped):
        print("OMITIDO        %s | %s" % (rel, reason), flush=True)
    print(
        "total %d tests: %d ok, %d fallan/cierran, %d omitidos (manuales/legacy), %d s (jobs %d)"
        % (len(rows) + len(skipped), len(rows) - bad, bad, len(skipped), round(time.time() - started), jobs),
        flush=True,
    )
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
