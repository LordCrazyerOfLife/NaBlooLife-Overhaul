"""Descarga e instala los paquetes Argos que falten: en->es, en->pt (y deja en->fr, en->id, es->en)."""
import sys

import argostranslate.package as apkg

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
NEED = [("en", "es"), ("en", "pt"), ("en", "fr"), ("en", "id"), ("es", "en")]
apkg.update_package_index()
installed = {(p.from_code, p.to_code) for p in apkg.get_installed_packages()}
avail = apkg.get_available_packages()
for frm, to in NEED:
    if (frm, to) in installed:
        print("ok, ya instalado:", frm, "->", to, flush=True)
        continue
    cand = [p for p in avail if p.from_code == frm and p.to_code == to and p.type == "translate"]
    if not cand:
        print("NO disponible:", frm, "->", to, flush=True)
        continue
    pkg = cand[0]
    print("descargando", frm, "->", to, "...", flush=True)
    path = pkg.download()
    apkg.install_from_path(path)
    print("instalado:", frm, "->", to, flush=True)
print("final:", sorted((p.from_code, p.to_code) for p in apkg.get_installed_packages()))
