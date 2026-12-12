"""Las ganancias de modelaje / indie / productor van al banco (state.money), no a la caja de la carrera."""
import io

FILES = [
    "mod/content-packs/modeling.js",
    "mod/content-packs/indie-music.js",
    "mod/content-packs/music-producer.js",
]

for path in FILES:
    s = io.open(path, encoding="utf-8", newline="").read()
    before = s
    s = s.replace("cash: ", "money: ")          # campos de apply(...)
    s = s.replace("c.cash += ", "state.money += ")  # sueldo anual
    s = s.replace("piece(`Box ${money(c.cash)}`)", "piece(`Bank ${money(state.money)}`)")
    if s != before:
        io.open(path, "w", encoding="utf-8", newline="").write(s)
        print("ok", path)
    else:
        print("sin cambios", path)
