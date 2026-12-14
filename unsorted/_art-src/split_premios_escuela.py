"""Cut _art-src/Premios de escuela.png (15 school trophies on black) into
school/awards/sa-NN.png.

The sheet is a 5 x 3 grid with uneven cell sizes, so each trophy is found by its
real bounds (non-black pixels inside its cell), scaled to fit a 184 px box with its
shape kept, and centred on a 200x200 black tile. Row-major order:
sa-01 = top-left, sa-15 = bottom-right. Run from the project root with:
    python -I _art-src/split_premios_escuela.py
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "_art-src", "Premios de escuela.png")
OUT = os.path.join(ROOT, "school", "awards")
COLS, ROWS, SIZE, INNER = 5, 3, 200, 184


def segments(flags):
    out, start = [], None
    for i, v in enumerate(flags):
        if v and start is None:
            start = i
        elif not v and start is not None:
            out.append((start, i - 1))
            start = None
    if start is not None:
        out.append((start, len(flags) - 1))
    return out


def main():
    im = Image.open(SRC).convert("RGB")
    px = im.load()
    w, h = im.size
    dark = [[max(px[x, y]) <= 25 for x in range(w)] for y in range(h)]
    cols = segments([any(not dark[y][x] for y in range(h)) for x in range(w)])
    rows = segments([any(not dark[y][x] for x in range(w)) for y in range(h)])
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for (y0, y1) in rows:
        for (x0, x1) in cols:
            # shrink the cell to the trophy's own bounds inside it
            bx0, bx1, by0, by1 = x1, x0, y1, y0
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    if not dark[y][x]:
                        bx0, bx1 = min(bx0, x), max(bx1, x)
                        by0, by1 = min(by0, y), max(by1, y)
            cell = im.crop((bx0, by0, bx1 + 1, by1 + 1))
            k = min(INNER / cell.size[0], INNER / cell.size[1])
            cell = cell.resize((max(1, round(cell.size[0] * k)), max(1, round(cell.size[1] * k))), Image.LANCZOS)
            tile = Image.new("RGB", (SIZE, SIZE), (0, 0, 0))
            tile.paste(cell, ((SIZE - cell.size[0]) // 2, (SIZE - cell.size[1]) // 2))
            n += 1
            out = os.path.join(OUT, "sa-%02d.png" % n)
            tile.save(out, optimize=True)
            print(out)


if __name__ == "__main__":
    main()
