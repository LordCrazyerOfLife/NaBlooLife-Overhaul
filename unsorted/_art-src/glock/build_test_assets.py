"""Builds the stacked layers for test/weapon-mods: EVERY magazine of the sheet fitted onto EVERY Glock of the sheet.

    python -I _art-src/glock/build_test_assets.py            # regenerate the layers
    python -I _art-src/glock/build_test_assets.py --preview  # ... and the review contact sheets in _art-src/glock/

Sources: glocks/item-001..012.png (pistols, each with its own floor plate) and mags/item-001..012.png (magazines).

1. The "magwell socket" of each pistol is DETECTED from the art (detect_socket):
   * the floor plate is the lowest part of the grip. For every column under the grip, the seam between grip and plate
     is the darkest row 3..16 px above the bottom of the silhouette; a robust line fit over those points gives the seam
     line. Its slope is the socket ANGLE (half of the sheet is drawn with the gun tilted ~9 degrees, so the plate is
     tilted too), and everything else is measured in that rotated "socket frame": u = along the seam (right = muzzle),
     v = perpendicular, down; v = 0 on the seam row. Rows with v > V_CUT are the floor plate (cut off -> open magwell).
   * in the socket frame: the plate span (columns of the plate -> what gets cut), the opening (plate width just
     under the seam), the grip right above the cut (its back corner = the heel), the front strap line (fitted above
     the rounded bottom corners),
     the plate depth (= where a flush magazine ends) and the grip depth, which gives the pistol SCALE vs Glock #7
     (the reference all the constants were hand-tuned on).
   * OVERRIDES (only where detection is ambiguous) are in the table OVERRIDES below, with the reason.
2. Every magazine is mapped INTO the socket by inverse sampling (fit_stick / fit_drum), so it is rotated with the
   pistol, antialiased and never jagged:
   * stick mags are flipped, scaled vertically by SY * scale, and their bottom lands at the plate depth + extra
     length * EXT (extended mags reach further down). Each source row is then remapped horizontally (edges fitted with
     a line over the rows that will be VISIBLE, so no jitter): the left edge becomes a straight line perpendicular to
     the seam, LEFT_OUT px left of the grip heel, the right edge follows the grip's front strap (RAKE of its slope).
     The grip's rounded bottom corners are filled by the mag itself: it shows S.clip rows above the cut, only between
     those two lines (behind the grip everywhere else), so there is no notch between the grip and the mag.
     The base plate flange (detected: rows wider than the body) keeps the map of the last body row (rigid); a flange
     that already starts above the cut (flush / pinky plates) keeps the body map and only its overhanging lips shrink;
   * drums are scaled uniformly (DRUM_W * scale), their neck is remapped to the opening width and NECK_VIS px of it
     show between the grip and the drum;
   * everything above the corner fill is cut (the grip covers that part anyway: mags are drawn BEHIND the pistol),
     so no bullet tip or mag top can peek out of the front of the grip.
   * the sheet magazines are ~93% opaque inside (alpha 238): alpha is normalized so they are not see-through.
3. Output (all layers of one pistol, and in fact of all pistols, share ONE canvas -> stack with inset:0):
     test/weapon-mods/assets/weapons/glock_NN.png               pistol NN with the floor plate removed (open magwell)
     test/weapon-mods/assets/weapons/mods/glock_NN/mag_std.png  its own original floor plate (draw ON TOP)
     test/weapon-mods/assets/weapons/mods/glock_NN/mag_MM.png   sheet magazine MM fitted to it (draw BEHIND)
     test/weapon-mods/assets/weapons/manifest.json              canvas size, pistols, mags, z order
   Legacy (old single-pistol test, = glock_07): glock19.png, mods/mag_std.png, mods/mag33.png, mods/mag_NN.png
"""
import json, math, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter, grey_erosion, rotate

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(ROOT, "test", "weapon-mods", "assets", "weapons")

# ---- tweakables (px of Glock #7, the reference; multiplied by each pistol's scale) ----------------------------
REF_GUN = 7
V_CUT = 0.5                 # rows with v > V_CUT are the floor plate (v=0 is the dark seam row, it stays on the grip)
SY = 1.05                   # vertical scale of the sheet magazines on Glock #7
EXT = 1.31                  # extra-length boost (33-rd mag bottom ~137 px under the seam on #7, as drawn by hand)
STD_LEN = 178               # height of sheet magazine #1 (a flush standard mag)
LEFT_OUT = 0.0              # straight left edge of the mag: this many px left of the grip heel (bottom-back corner)
RIGHT_IN = 1.0              # right edge: this many px inside the grip's front strap line
RAKE = 0.12                  # share of the front strap slope the mag's right edge follows going down
FLANGE_OVER = 4.5           # max overhang of a base plate past the mag body line, each side
DRUM_W = 150.0              # on-screen width of a drum
NECK_VIS = 9.0              # visible neck between the grip and the drum
CLIP_ABOVE = 2.0            # min px a mag goes above the cut (more where the grip's bottom corners are rounded: S.clip)
PAD_X, PAD_TOP, PAD_R, PAD_BOT = 70, 10, 30, 230
DRUMS = {8, 12}
# length (in sheet-px, STD_LEN = flush) used to place the bottom of a mag when the sheet picture is shorter than the real thing:
# the clear mag is a 22-rd stick and the red-plate one a +5, both must hang well under the grip like the other extended mags
LEN_OVERRIDE = {4: 250, 9: 266, 11: 252}
# extra px (Glock #7 scale) a mag hangs lower, and extra px to the left (the clear mag's glass edge is faint, so its fitted edge sits inside)
DROP = {3: 6, 4: 6, 5: 6, 6: 6, 9: 8, 10: 8, 11: 8}
LEFT_EXTRA = {}
MAG_NAMES = {1: "Estandar (flush)", 2: "Pinky +2", 3: "Extendido +3", 4: "Extendido +5", 5: "Extendido corto",
             6: "Extendido +7", 7: "Cargador de 33", 8: "Tambor", 9: "Transparente", 10: "Con funda",
             11: "Placa roja", 12: "Doble tambor"}
GUN_NAMES = {1: "Glock 01", 2: "Glock 02", 3: "Glock 03 (pinky)", 4: "Glock 04 (compacta)", 5: "Glock 05 (slide cortado)",
             6: "Glock 06 (tan)", 7: "Glock 07", 8: "Glock 08", 9: "Glock 09 (rojo)", 10: "Glock 10 (mira)",
             11: "Glock 11 (plata)", 12: "Glock 12 (subcompacta)"}

# Per-pistol overrides, only where detection is ambiguous:
OVERRIDES = {
    # #3 ships with an extended pinky plate whose back is a long slope: the "bottom of the silhouette" is that slope,
    # so the seam search window would land on the plate's own shading. Seam drawn from the art (two points on the
    # dark seam line, gun px) and a flush depth like the other pistols instead of the pinky's depth.
    3: {"seam": ((40.0, 147.3), (76.0, 150.7)), "flush_d": 8.5},
    # #10 has a silver magwell funnel; the darkest row under it is already the plate's top row, so cut one row higher.
    # The funnel flares out at the bottom: the mag sits inside its lip (front on the grip line above it, back 2 px in),
    # otherwise a flush plate sticks out behind the funnel.
    10: {"v_cut": -0.5, "front_dx": -4.0, "heel_dx": 2.0},
    # #12: the back of its grip hangs a few rows under the seam as a separate blob (u -33..-26) that the plate span
    # misses; left on the pistol it covered the mag's top-left corner. Cut from the heel.
    12: {"span_l": -37.0},
}
# ---------------------------------------------------------------------------------------------------------------


def lum(a):
    return a[..., :3].astype(np.float32).mean(-1)


def runs_at(mask_row, center):
    """(left, right) of the run of True that contains `center` (or the nearest one), or None."""
    xs = np.where(mask_row)[0]
    if not len(xs):
        return None
    br = np.where(np.diff(xs) > 1)[0]
    st = np.r_[xs[0], xs[br + 1]]
    en = np.r_[xs[br], xs[-1]]
    k = np.argmin(np.where((st <= center) & (en >= center), 0, np.minimum(abs(st - center), abs(en - center)) + 1))
    return st[k], en[k]


def detect_seam(g):
    """Seam line y = c0 + c1*x (gun px) from the darkest row above the bottom of each grip column."""
    A = g[..., 3].astype(np.float32) / 255.0
    L = lum(g)
    H, W = A.shape
    xmax = int(W * 0.42)
    bot = np.full(xmax, -1)
    for x in range(xmax):
        ys = np.where(A[:, x] > 0.5)[0]
        if len(ys):
            bot[x] = ys.max()
    mb = bot.max()
    cols = np.where(bot >= mb - 14)[0]                     # columns of the lowest part (the plate)
    lo, hi = cols.min(), cols.max()
    span = hi - lo
    pts = []
    for x in range(int(lo + 0.2 * span), int(hi - 0.2 * span) + 1):
        y0, y1 = bot[x] - 16, bot[x] - 3
        col = L[y0:y1 + 1, x].copy()
        col[A[y0:y1 + 1, x] < 0.8] = 1e9
        pts.append((x, y0 + int(np.argmin(col))))
    pts = np.array(pts, np.float32)
    c = np.polyfit(pts[:, 0], pts[:, 1], 1)
    for _ in range(3):                                      # drop outliers (rivets, highlights) and refit
        r = abs(np.polyval(c, pts[:, 0]) - pts[:, 1])
        keep = r <= max(1.0, np.percentile(r, 70))
        c = np.polyfit(pts[keep, 0], pts[keep, 1], 1)
    return c[1], c[0], (lo + hi) / 2.0


class Socket:
    pass


def to_canvas(S, u, v):
    return S.px + u * S.cos - v * S.sin, S.py + u * S.sin + v * S.cos


def to_socket(S, X, Y):
    dx, dy = X - S.px, Y - S.py
    return dx * S.cos + dy * S.sin, -dx * S.sin + dy * S.cos


def sample(arr, X, Y, order=1):
    """bilinear sample of a premultiplied HxWx4 float array at float coords."""
    return np.stack([map_coordinates(arr[..., c], [Y, X], order=order, mode="constant", cval=0.0) for c in range(4)], -1)


def detect_socket(n, g, canvas_g):
    ov = OVERRIDES.get(n, {})
    if "seam" in ov:
        (x0, y0), (x1, y1) = ov["seam"]
        c1 = (y1 - y0) / (x1 - x0)
        c0 = y0 - c1 * x0
        xm = (x0 + x1) / 2.0
    else:
        c0, c1, xm = detect_seam(g)
    S = Socket()
    S.n = n
    S.angle = math.degrees(math.atan(c1))
    t = math.atan(c1)
    S.cos, S.sin = math.cos(t), math.sin(t)
    S.px, S.py = xm + PAD_X, c0 + c1 * xm + PAD_TOP
    S.v_cut = ov.get("v_cut", V_CUT)
    # the pistol's alpha in the socket frame, 1 px grid: u in [-90, 90], v in [-60, 30]
    us = np.arange(-90, 91)
    vs = np.arange(-60, 31)
    UU, VV = np.meshgrid(us, vs)
    X, Y = to_canvas(S, UU.astype(np.float32), VV.astype(np.float32))
    A = map_coordinates(canvas_g[..., 3] / 255.0, [Y, X], order=1, mode="constant", cval=0.0) > 0.5
    row = lambda v: A[v + 60]
    c0i = 90                                                # index of u = 0
    ext = lambda v: (lambda r: None if r is None else (r[0] - c0i, r[1] - c0i))(runs_at(row(v), c0i))
    # plate span: union of the plate rows, well under the cut (skips loops/corners that hang beside the plate)
    pr = [ext(v) for v in range(int(S.v_cut) + 3, 31) if ext(v) is not None]
    S.span = (min(r[0] for r in pr) - 1.5, max(r[1] for r in pr) + 1.5)
    # flush depth: median bottom of the plate columns, measured from the cut
    cols = range(int(S.span[0]) + 6 + c0i, int(S.span[1]) - 6 + c0i)
    bots = [np.where(A[:, c])[0].max() - 60 for c in cols if A[:, c].any()]
    S.flush_d = ov.get("flush_d", float(np.median(bots)) + 0.5 - S.v_cut)
    # opening = the plate's top rows (just under the cut)
    op = [ext(v) for v in range(int(math.floor(S.v_cut)) + 1, int(math.floor(S.v_cut)) + 4)]
    op = [o for o in op if o is not None]
    S.oL = float(np.median([o[0] for o in op]))
    S.oR = float(np.median([o[1] for o in op]))
    # grip right above the cut and the front strap line above the rounded corners
    gr = {v: ext(v) for v in range(-34, int(S.v_cut) + 1)}
    S.gL, S.gR = map(float, gr[int(math.floor(S.v_cut))])    # grip right above the cut (heel = its back corner)
    # the heel: the grip's real back corner = its leftmost point in the last rows above the cut (the rounded corner
    # makes the very last row narrower), so the mag's left edge attaches there; the front strap line gives the other anchor
    vt = int(math.floor(S.v_cut))
    lefts = [gr[v][0] for v in range(-14, vt + 1) if gr[v]]
    S.heel = float(np.median([x for x in lefts if x <= min(lefts) + 1])) + ov.get("heel_dx", 0.0)
    fv = np.array([v for v in range(-30, -9) if gr[v]], np.float32)
    fr = np.array([gr[int(v)][1] for v in fv], np.float32)
    S.front = np.polyfit(fv, fr, 1)                          # u_front(v) = front[0]*v + front[1] (its slope gives RAKE)
    if "span_l" in ov:
        S.span = (ov["span_l"], S.span[1])
    # the front anchor: the front strap line right above its rounded bottom corner (not extrapolated into the corner:
    # some straps bulge forward there)
    bv = np.array([v for v in range(-12, -3) if gr[v]], np.float32)
    S.front0 = float(np.polyval(np.polyfit(bv, [gr[int(v)][1] for v in bv], 1), -3.0)) + ov.get("front_dx", 0.0)
    # rounded bottom corners: the grip is narrower than the mag lines in its last rows -> the mag shows above the cut
    # there (it is behind the grip everywhere else), so there is no notch between the corner and the mag
    top = vt
    while top > -20 and gr[top - 1] and (gr[top - 1][0] > S.heel + 0.5 or gr[top - 1][1] < S.front0 - RIGHT_IN - 1.5):
        top -= 1
    S.clip = max(CLIP_ABOVE, S.v_cut - top + 1.0)
    depth = np.mean([gr[v][1] - gr[v][0] for v in range(-16, -9) if gr[v]])
    S.depth = float(depth)
    return S


def ease(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


def targets(S, d):
    """target left/right edge (u) of a stick magazine at depth d under the cut: a straight left line on the heel and
    a right line on the front strap, which follows RAKE of the front strap's slope going down. Above the cut (the
    rounded corners, see S.clip) the lines stay as at the cut."""
    d = np.maximum(np.asarray(d, np.float32), 0)
    left_line = S.heel - (LEFT_OUT + LEFT_EXTRA.get(getattr(S, 'cur', 0), 0)) * S.scale
    right_line = S.front0 - RIGHT_IN * S.scale + RAKE * min(0.0, S.front[0]) * d
    return left_line + 0 * d, right_line


def load_mag(n, deskew=True):
    """flipped, opaque, de-fringed, premultiplied (and for sticks: rotated upright) source magazine"""
    m = Image.open(os.path.join(HERE, "mags", f"item-{n:03d}.png")).convert("RGBA").transpose(Image.FLIP_LEFT_RIGHT)
    a = np.array(m).astype(np.float32)
    al = a[..., 3]
    # mags/ come from cut_mags.py (clean antialiased matte, rim colours decontaminated): no erosion / blur here, they
    # stay as sharp as the sheet
    a[..., 3] = np.clip(al, 0, 255)
    a = np.pad(a, ((4, 4), (8, 8), (0, 0)))
    a[..., :3] *= a[..., 3:4] / 255.0                       # premultiply
    if deskew:
        h, w = a.shape[:2]
        YY, XX = np.mgrid[0:h, 0:w].astype(np.float32)
        # 1) sheet mags lean ~5 deg: horizontal shear so the body edges are vertical
        L, R = row_edges(a[..., 3])
        ys = [y for y in range(int(h * 0.15), int(h * 0.7)) if not np.isnan(L[y])]
        lean = (np.polyfit(ys, L[ys], 1)[0] + np.polyfit(ys, R[ys], 1)[0]) / 2.0
        a = sample(a, XX + lean * (YY - h / 2.0), YY)
        # 2) the base plates are drawn in perspective (bottom edge tilted ~8-13 deg, a wedge on a side-view pistol):
        #    vertical shear per column so the bottom of the plate is level
        L, R = row_edges(a[..., 3])
        bl, br = np.nanmedian(L[int(h * 0.3):int(h * 0.7)]), np.nanmedian(R[int(h * 0.3):int(h * 0.7)])
        cols = np.arange(int(bl + 0.15 * (br - bl)), int(br - 0.15 * (br - bl)) + 1)
        bots = np.array([np.where(a[:, c, 3] > 128)[0].max() for c in cols], np.float32)
        t = np.polyfit(cols, bots, 1)
        for _ in range(2):
            keep = abs(np.polyval(t, cols) - bots) <= max(1.0, np.percentile(abs(np.polyval(t, cols) - bots), 60))
            t = np.polyfit(cols[keep], bots[keep], 1)
        a = np.pad(a, ((12, 12), (0, 0), (0, 0)))
        h = a.shape[0]
        YY, XX = np.mgrid[0:h, 0:w].astype(np.float32)
        a = sample(a, XX, YY + t[0] * (XX - (bl + br) / 2.0))
        a = np.clip(a, 0, None)
        a[..., :3] = np.minimum(a[..., :3], a[..., 3:4])
        ys, xs = np.where(a[..., 3] > 2)
        a = a[max(0, ys.min() - 1):ys.max() + 2, max(0, xs.min() - 1):xs.max() + 2]
    return a


def row_edges(alpha, thr=0.35 * 255):
    h = alpha.shape[0]
    L = np.full(h, np.nan, np.float32)
    R = np.full(h, np.nan, np.float32)
    for y in range(h):
        xs = np.where(alpha[y] > thr)[0]
        if len(xs):
            L[y], R[y] = xs.min(), xs.max()
    return L, R


def render_rows(S, src, top_d, k, amap, bmap, CW, CH, lips=None):
    """Inverse-map a source (rows -> depth d = top_d + (s+0.5)*k, x -> u = a(s) + b(s)*x) onto the canvas.
    lips = per-row (xl, xr, cl, cr): left of xl / right of xr the map continues with slope cl / cr instead of b."""
    h, w = src.shape[:2]
    out = np.zeros((CH, CW, 4), np.float32)
    # bounding box of the result on the canvas
    d0, d1 = max(top_d, -S.clip - 2), top_d + h * k
    us = [amap.min() - 2, amap.max() + bmap.max() * w + 2]
    corners = [to_canvas(S, u, S.v_cut + d) for u in us for d in (d0, d1)]
    x0 = max(0, int(min(c[0] for c in corners)) - 2)
    x1 = min(CW, int(max(c[0] for c in corners)) + 3)
    y0 = max(0, int(min(c[1] for c in corners)) - 2)
    y1 = min(CH, int(max(c[1] for c in corners)) + 3)
    YY, XX = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    U, V = to_socket(S, XX, YY)
    D = V - S.v_cut
    s = (D - top_d) / k - 0.5
    si = np.arange(h, dtype=np.float32)
    a = np.interp(s, si, amap)
    b = np.interp(s, si, bmap)
    xs = (U - a) / b
    if lips is not None:
        xl, xr, cl, cr = (np.interp(s, si, q) for q in lips)
        uL, uR = a + b * xl, a + b * xr
        xs = np.where(U < uL, xl - (uL - U) / cl, np.where(U > uR, xr + (U - uR) / cr, xs))
    px = np.clip(sample(src, xs, s, order=3), 0, None)       # bicubic: keeps the art crisp
    px[..., 3] = np.minimum(px[..., 3], 255.0)
    px[..., :3] = np.minimum(px[..., :3], px[..., 3:4])
    # the mag is drawn IN FRONT of the pistol (same plane as the grip): over the S.clip rows above the cut it fades in
    # (smoothstep) so it grows out of the grip's bottom (covers the dark seam row and the rounded corners) with no edge
    px *= ease((D + S.clip) / S.clip)[..., None]
    # above the cut only the corner fill between the mag lines may show (no plate lip poking out beside the grip)
    lt, rt = targets(S, 0.0)
    px *= np.where(D < 0, np.clip(np.minimum(U - lt, rt - U) + 1.0, 0, 1), 1.0)[..., None]
    out[y0:y1, x0:x1] = px
    return out


def fit_stick(S, n, CW, CH, bottom_d=None, body_only=False):
    S.cur = n
    src = load_mag(n)
    h, w = src.shape[:2]
    h0 = Image.open(os.path.join(HERE, "mags", f"item-{n:03d}.png")).height   # length in the sheet (before deskew)
    k = SY * S.scale
    h0 = LEN_OVERRIDE.get(n, h0)
    if bottom_d is None:
        bottom_d = S.flush_d + max(0.0, h0 - STD_LEN) * k * EXT + DROP.get(n, 0) * S.scale
    L, R = row_edges(src[..., 3])
    wid = R - L
    # base-plate flange: from the bottom 30%, the first row clearly wider than the body above it
    ref = np.nanmedian(wid[int(h * 0.45):int(h * 0.7)])
    fs = int(h * 0.86)
    for y in range(int(h * 0.7), h):
        if not np.isnan(wid[y]) and wid[y] > ref + 3:
            fs = y
            break
    if body_only:                                              # just the body (a drum's neck): drop the flange
        src = src[:fs]
        h = fs
    hb = int(np.where((src[..., 3] > 128).any(1))[0].max()) + 1   # solid bottom (the soft antialias rows hang below)
    top_d = bottom_d - hb * k
    s_vis = int((0 - top_d) / k)                               # first source row under the seam
    fit = [y for y in range(max(int(h * 0.08), s_vis - 12), fs) if not np.isnan(wid[y]) and wid[y] >= 6]
    if len(fit) < 14:
        fit = [y for y in range(max(int(h * 0.08), fs - 40), fs) if not np.isnan(wid[y]) and wid[y] >= 6]
    cl = np.polyfit(fit, L[fit], 1)
    cr = np.polyfit(fit, R[fit], 1)
    sidx = np.arange(h, dtype=np.float32)
    sb = np.minimum(sidx, fs - 1)                              # flange rows reuse the last body row's map
    d = top_d + (sb + 0.5) * k
    Lt, Rt = targets(S, d)
    lf, rf = np.polyval(cl, sb), np.polyval(cr, sb)
    b = (Rt - Lt) / (rf - lf)
    a = Lt - b * lf
    lips = None
    fl = [y for y in range(fs, h) if not np.isnan(L[y]) and src[y, :, 3].max() > 128] if not body_only else []
    if fl and top_d + fs * k < 0:
        # the "flange" already starts above the cut (flush / pinky plates fill the magwell): keep the part in line with
        # the body on the mag lines (so it meets the heel and the front strap) and squeeze only the lips that overhang
        xl, xr = float(lf[-1]), float(rf[-1])
        bl = float(b[-1])
        mnL, mxR = float(np.min(L[fl])), float(np.max(R[fl]))
        cL = min(bl, FLANGE_OVER * S.scale / (xl - mnL)) if xl - mnL > 0.5 else bl
        cR = min(bl, FLANGE_OVER * S.scale / (mxR - xr)) if mxR - xr > 0.5 else bl
        fr_ = sidx >= fs
        lips = (np.where(fr_, xl, lf), np.where(fr_, xr, rf), np.where(fr_, cL, b), np.where(fr_, cR, b))
    elif fl:
        # the base plates of the sheet overhang the body a lot (pinky/red plates): squeeze the flange (as one rigid
        # piece) so it overhangs the mag line by at most FLANGE_OVER px each side -> never a plate much wider than the grip
        mnL, mxR = float(np.min(L[fl])), float(np.max(R[fl]))
        lo, hi = Lt[-1] - FLANGE_OVER * S.scale, Rt[-1] + FLANGE_OVER * S.scale
        bl, al = b[-1], a[-1]
        if al + bl * mnL < lo or al + bl * mxR > hi:
            bf = min(bl, (hi - lo) / (mxR - mnL))
            # keep the plate where it was as much as possible, then push it inside [lo, hi]
            af = al + (bl - bf) * (mnL + mxR) / 2.0
            af += max(0.0, lo - (af + bf * mnL)) - max(0.0, (af + bf * mxR) - hi)
            ramp = ease((sidx - (fs - 6)) / 6.0)              # blend the last body rows into the flange map
            b = b + (bf - b) * ramp
            a = a + (af - a) * ramp
    return render_rows(S, src, top_d, k, a, b, CW, CH, lips), {"bottom_d": round(float(bottom_d), 1), "flange": fs}


def fit_drum(S, n, CW, CH):
    """drum: uniform scale, hung under the grip. Its own neck is a thin tube in the sheet (stretching it looked like a
    grey box), so the neck is replaced by the body of the flush mag #1 fitted to the socket like any stick, and the
    drum is drawn over its bottom: what shows between grip and drum is a real magazine body, NECK_VIS px of it."""
    src = load_mag(n, deskew=False)
    h, w = src.shape[:2]
    L, R = row_edges(src[..., 3])
    wid = R - L
    top = int(np.where(~np.isnan(wid))[0][0])
    nw = float(np.nanmedian(wid[top + 5:top + 40]))             # neck width (the stick on top of the drum)
    neck_end = int(np.where(wid > nw + 4)[0][0])                # first row of the shoulder (drum body starts)
    neck = [y for y in range(top + 5, neck_end - 3) if not np.isnan(wid[y])]
    nc = (float(np.median(L[neck])) + float(np.median(R[neck]))) / 2.0
    src = src.copy()
    src[:neck_end] = 0                                          # drop the sheet neck
    k = DRUM_W * S.scale / w
    top_d = NECK_VIS * S.scale - neck_end * k
    a = np.full(h, (S.gL + S.gR) / 2.0 - k * nc, np.float32)    # neck centre under the middle of the grip
    b = np.full(h, k, np.float32)
    drum = render_rows(S, src, top_d, k, a, b, CW, CH)
    neck, _ = fit_stick(S, 1, CW, CH, bottom_d=(NECK_VIS + 6.0) * S.scale, body_only=True)
    return drum + neck * (1.0 - drum[..., 3:4] / 255.0), {"neck_end": neck_end}


def to_img(arr):
    a = arr.copy()
    al = a[..., 3:4]
    a[..., :3] = np.where(al > 0, a[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)   # un-premultiply
    return Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8), "RGBA")


def main():
    guns = {}
    for n in range(1, 13):
        guns[n] = np.array(Image.open(os.path.join(HERE, "glocks", f"item-{n:03d}.png")).convert("RGBA"))
    CW = max(g.shape[1] for g in guns.values()) + PAD_X + PAD_R
    CH = max(g.shape[0] for g in guns.values()) + PAD_TOP + PAD_BOT
    sockets, layers, meta = {}, {}, {}
    for n, g in guns.items():
        cg = np.zeros((CH, CW, 4), np.float32)
        cg[PAD_TOP:PAD_TOP + g.shape[0], PAD_X:PAD_X + g.shape[1]] = g
        S = detect_socket(n, g, cg)
        sockets[n] = S
    ref = sockets[REF_GUN].depth
    for n, g in guns.items():
        S = sockets[n]
        S.scale = S.depth / ref
        cg = np.zeros((CH, CW, 4), np.float32)
        cg[PAD_TOP:PAD_TOP + g.shape[0], PAD_X:PAD_X + g.shape[1]] = g
        cg[..., :3] *= cg[..., 3:4] / 255.0
        # cut the floor plate (soft along the seam line, only inside the plate span)
        YY, XX = np.mgrid[0:CH, 0:CW].astype(np.float32)
        U, V = to_socket(S, XX, YY)
        w = np.clip(V - S.v_cut + 0.5, 0, 1) * np.clip(np.minimum(U - S.span[0], S.span[1] - U) + 0.5, 0, 1)
        w = w[..., None]
        L = {"_gun": cg * (1 - w), "mag_std": cg * w}
        info = {}
        for m in range(1, 13):
            L[f"mag_{m:02d}"], info[m] = (fit_drum if m in DRUMS else fit_stick)(S, m, CW, CH)
        layers[n] = L
        meta[n] = {"angle": round(S.angle, 2), "scale": round(S.scale, 3), "pivot": [round(S.px, 1), round(S.py, 1)],
                   "v_cut": S.v_cut, "opening": [round(S.oL, 1), round(S.oR, 1)], "heel": S.heel,
                   "front": [round(float(S.front[0]), 3), round(float(S.front[1]), 1)], "front0": round(S.front0, 1),
                   "clip": S.clip,
                   "span": [round(S.span[0], 1), round(S.span[1], 1)], "flush_d": round(S.flush_d, 1),
                   "override": sorted(OVERRIDES.get(n, {}))}
        print(f"#{n:2d}", json.dumps(meta[n]), "33-rd bottom_d", info[7]["bottom_d"])
    # one crop for everything (union of all alpha) so every layer of every pistol has the same canvas
    tot = np.zeros((CH, CW), bool)
    for L in layers.values():
        for arr in L.values():
            tot |= arr[..., 3] > 1
    ys, xs = np.where(tot)
    cx0, cx1, cy0, cy1 = max(0, xs.min() - 4), min(CW, xs.max() + 5), max(0, ys.min() - 4), min(CH, ys.max() + 5)
    for side, val in (("left", xs.min()), ("top", ys.min())):
        if val <= 0:
            print("WARNING: content touches the", side, "of the canvas, raise the padding")
    if xs.max() >= CW - 1 or ys.max() >= CH - 1:
        print("WARNING: content touches the right/bottom of the canvas, raise the padding")
    os.makedirs(OUT, exist_ok=True)
    imgs = {}
    for n, L in layers.items():
        gid = f"glock_{n:02d}"
        os.makedirs(os.path.join(OUT, "mods", gid), exist_ok=True)
        imgs[n] = {}
        for name, arr in L.items():
            im = to_img(arr[cy0:cy1, cx0:cx1])
            imgs[n][name] = im
            im.save(os.path.join(OUT, gid + ".png") if name == "_gun" else os.path.join(OUT, "mods", gid, name + ".png"))
    size = [int(cx1 - cx0), int(cy1 - cy0)]
    manifest = {
        "canvas": size,
        "note": "every png has this size; stack them with inset:0. every mag is drawn ON TOP of the pistol (same plane): it fades in over the grip's last rows.",
        "weapons": {f"glock_{n:02d}": {"name": GUN_NAMES[n], "base": f"glock_{n:02d}.png"} for n in guns},
        "mods": {"mag_std": {"name": "Placa original", "z": "above"},
                 **{f"mag_{m:02d}": {"name": MAG_NAMES[m], "z": "above"} for m in range(1, 13)}},
        "path": "mods/<weapon>/<mod>.png",
    }
    json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"), indent=1, ensure_ascii=False)
    json.dump({"canvas": size, "crop": [int(cx0), int(cy0)], "sockets": meta}, open(os.path.join(HERE, "_assets_meta.json"), "w"), indent=1)
    # legacy single-pistol names (old test page) = Glock #7
    shutil.copyfile(os.path.join(OUT, "glock_07.png"), os.path.join(OUT, "glock19.png"))
    for m in ["mag_std"] + [f"mag_{i:02d}" for i in range(1, 13)]:
        dst = "mag33" if m == "mag_07" else m
        shutil.copyfile(os.path.join(OUT, "mods", "glock_07", m + ".png"), os.path.join(OUT, "mods", dst + ".png"))
    print("canvas", size, "->", OUT)
    if "--preview" in sys.argv:
        previews(imgs, size)


def comp(gl, mag):
    base = gl["_gun"]
    c = Image.new("RGBA", base.size, (0, 0, 0, 0))
    c.alpha_composite(base)
    if mag:
        c.alpha_composite(gl[mag])
    return c


def sheet(tiles, cols, labels, scale, path, bg=(92, 102, 114)):
    w, h = tiles[0].size
    w, h = int(w * scale), int(h * scale)
    rows = (len(tiles) + cols - 1) // cols
    S = Image.new("RGB", ((w + 6) * cols + 6, (h + 20) * rows + 6), bg)
    d = ImageDraw.Draw(S)
    for i, (t, lab) in enumerate(zip(tiles, labels)):
        x, y = 6 + (i % cols) * (w + 6), 6 + (i // cols) * (h + 20)
        tt = t.resize((w, h), Image.LANCZOS) if scale != 1 else t
        S.paste(tt, (x, y + 14), tt)
        d.text((x + 2, y), lab, fill=(255, 230, 120))
    S.save(path)


def previews(imgs, size):
    rep = ["mag_std", "mag_01", "mag_04", "mag_07", "mag_08", "mag_09", "mag_10", "mag_12"]
    tiles, labels = [], []
    for n in imgs:
        for m in rep:
            tiles.append(comp(imgs[n], m))
            labels.append(f"#{n} {m}")
    sheet(tiles, len(rep), labels, 0.6, os.path.join(HERE, "_assets_preview.png"))
    for n in imgs:
        names = ["mag_std"] + [f"mag_{m:02d}" for m in range(1, 13)]
        sheet([comp(imgs[n], m) for m in names], 5, [f"#{n} {m}" for m in names], 1.0,
              os.path.join(HERE, f"_preview_glock_{n:02d}.png"))
    print("previews ->", HERE)


if __name__ == "__main__":
    main()
