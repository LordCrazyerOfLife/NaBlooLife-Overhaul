"""Renombra los PNG de armas y sheets.json con los nombres reales de weapon-sheets/real-names.json.

Uso: python scripts/tools/weapon-attachments/rename_real_names.py
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
SHEETS = os.path.join(ROOT, "weapon-sheets")
UNS = os.path.join(ROOT, "unsorted", "guns")
DIRS = ["ak", "ar", "glock", "pistols"]


def main():
    rn = json.load(open(os.path.join(SHEETS, "real-names.json"), encoding="utf-8"))["weapons"]
    ids = [v["id"] for v in rn.values()]
    assert len(ids) == len(set(ids)), "ids nuevos repetidos"
    names = [v["name"] for v in rn.values()]
    assert len(names) == len(set(names)), "nombres nuevos repetidos"

    # 1) Renombrar PNG base
    done = 0
    for old, v in rn.items():
        new = v["id"]
        for d in DIRS:
            src = os.path.join(UNS, d, old + ".png")
            dst = os.path.join(UNS, d, new + ".png")
            if os.path.exists(src):
                if old != new and os.path.exists(dst):
                    os.remove(dst)
                if old != new:
                    os.rename(src, dst)
                    done += 1
                break
        else:
            if not any(os.path.exists(os.path.join(UNS, d, new + ".png")) for d in DIRS):
                print("FALTA", old)
    print("renombrados:", done)

    # 2) sheets.json: reemplazar old -> new en la lista names
    sp = os.path.join(SHEETS, "sheets.json")
    sj = json.load(open(sp, encoding="utf-8"))
    changed = 0
    for sh in sj["sheets"]:
        ns = []
        for n in sh["names"]:
            if n in rn:
                ns.append(rn[n]["id"])
                changed += 1
            else:
                ns.append(n)
        sh["names"] = ns
    json.dump(sj, open(sp, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("sheets.json nombres actualizados:", changed)


if __name__ == "__main__":
    main()
