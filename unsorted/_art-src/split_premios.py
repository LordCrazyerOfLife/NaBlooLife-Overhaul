"""Cut grids/premios musicales.png (8 x 6 = 48 music awards on black) into musician/awards/aw-NN.png.

Each cell is a full photo of a trophy on a black background, so the cell is kept whole:
crop just inside the black border, resize to 200x200 and save in row-major order
(aw-01 = top-left, aw-48 = bottom-right). Run from the project root with:
    python -I _art-src/split_premios.py
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "_art-src", "grids", "premios musicales.png")
OUT = os.path.join(ROOT, "musician", "awards")
COLS, ROWS, SIZE = 8, 6, 200


def main():
    im = Image.open(SRC).convert("RGB")
    cw, ch = im.size[0] / COLS, im.size[1] / ROWS
    os.makedirs(OUT, exist_ok=True)
    for r in range(ROWS):
        for c in range(COLS):
            box = (
                round(c * cw) + 2,
                round(r * ch) + 2,
                round((c + 1) * cw) - 2,
                round((r + 1) * ch) - 2,
            )
            cell = im.crop(box).resize((SIZE, SIZE), Image.LANCZOS)
            out = os.path.join(OUT, "aw-%02d.png" % (r * COLS + c + 1))
            cell.save(out, optimize=True)
            print(out)


if __name__ == "__main__":
    main()
