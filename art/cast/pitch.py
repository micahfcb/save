"""The Pitch, boss of the pop-up book: a soccer field of cardboard and cut paper that stands up.
    python art/cast/pitch.py        writes public/models/cast/pitch.bin, pitch-color(-s).webp and pitch-relief(-s).webp

Want: to win against somebody, for once. Flaw: he pokes too hard, and his flags get stuck.
Everything here is measured, not sculpted, because paper is cut with a ruler. Size, seen from the front, in metres:
 1. The card: 9.0 wide at the ground, 7.6 at the top, 6 high, 0.22 thick, brown corrugated board between two sheets.
 2. Eight mown strips of green paper, each 0.02 thick, laid over each other like roof tiles. Cut by hand: the edges wave by 2 cm.
 3. White lines are glued paper tape, 0.13 wide: border, middle line, circle with radius 1.2 around (0, 4.15), goal area 5.4 x 2.45, quarter circles in the corners.
 4. The goal is 3.4 x 2.0, a hole in the card, with a frame of folded paper bars and a pocket of cut-out net behind it, 1.3 deep.
 5. The rim: a strip 0.42 wide on both sides and on top, folded forward like the lid of a box.
 6. Eyes: discs of 0.52, inside the circle, left and right of the fold. Brows: dark strips that turn on brass pins. Never angry teeth: five and four blunt cards with round ends.
 7. Folds that he uses: x = -1.8 and 1.8, y = 2.6 and 5.3. The paper is worn white there. src/scene/bosses/pitch/paper.ts holds the same numbers.
"""
import json, math, os, struct, sys, zlib
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")      # more threads only wait for each other
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
import numpy as np
from geo import noise, smoothstep
from studio import MODELS, delta8, planes16, save_webp, say

A = lambda *x: np.array(x, float)
HIGH, FOOT, TOP, THICK = 6.0, 4.5, 3.8, .22
FOLD_X, FOLD_LOW, FOLD_HIGH = 1.8, 2.6, 5.3
GOAL_W, GOAL_H = 1.7, 2.0
EYE, EYE_X, EYE_Y = .52, .60, 4.12
half = lambda y: FOOT + (TOP - FOOT) * np.clip(y / HIGH, 0, 1)

# ------------------------------------------------------------------ the picture: 2048 wide, 9.0 m of field across
N = 2048; PX = N / 9.0; FIELD = int(HIGH * PX); REST = N - FIELD; h = np.zeros((N, N), np.float32); col = np.zeros((N, N, 3), np.float32)
rng = np.random.RandomState(5); srgb = lambda s: A(*(int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)))
fx = np.fft.rfftfreq(N) * N; fy = np.fft.fftfreq(N) * N; FR = np.hypot(*np.meshgrid(fx, fy))
def cloud(size, sx=1.0, sy=1.0):
    f = np.hypot(*np.meshgrid(fx * sx, fy * sy)); n = np.fft.irfft2(np.fft.rfft2(rng.normal(size=(N, N))) * np.exp(-((f - size) / (size * .5)) ** 2), s=(N, N)); return (n / n.std()).astype(np.float32)
def blur(a, r):
    out = np.fft.irfft2(np.fft.rfft2(a) * np.exp(-(FR / N * math.pi * r * 1.4) ** 2), s=a.shape); return out.astype(np.float32)
fiber = cloud(420) * .4 + cloud(260, .25, 1.6) * .35 + cloud(260, 1.6, .25) * .35; wide_, mid_ = cloud(6), cloud(30)
Y, X = np.mgrid[0:N, 0:N].astype(np.float32); X = (X + .5) / PX - 4.5; Y = (Y + .5) / PX


def lay(mask, color, up, tint=.05):
    """Glues a piece of paper on. mask: 0 to 1, up: its thickness."""
    global h, col
    c = srgb(color) if isinstance(color, str) else color; paper = c * (1 + tint * (fiber * .35 + mid_ * .25 + wide_ * .35))[..., None]; col[:] = col * (1 - mask[..., None]) + paper * mask[..., None]; h[:] = h + up * mask

AAA = 1.6 / PX
edge = lambda d: np.clip(.5 - d / AAA, 0, 1)          # d below 0 is inside
wob = lambda k, amp=.02: amp * np.interp(X[0] if k % 2 else X[0], np.linspace(-4.5, 4.5, 60), noise(np.column_stack([np.linspace(-4.5, 4.5, 60) * .9, np.full(60, k * 3.1), np.zeros(60)])))
field = Y < HIGH
lay(field * 1.0, "#2f7a4b", .0)
strips = 8
for i in reversed(range(strips)):      # from the top down, each one lies over the one above it
    y1 = (i + 1) * HIGH / strips; m = edge(Y - y1 - wob(i, .035)) * field; c = ("#4aa257", "#2c8250")[i % 2]; h[:] = np.where(m > .5, .004 * i * 0 + .02 * (strips - i), h); col_ = srgb(c) * (1 + .05 * (fiber * .4 + mid_ * .3 + wide_ * .5))[..., None]; col[:] = col * (1 - m[..., None]) + col_ * m[..., None]
    # The cut edge of paper is lighter than its face.
    rim = np.exp(-((Y - y1 - wob(i, .035) + .010) / .008) ** 2) * field; col[:] = col * (1 - .5 * rim[..., None]) + srgb("#c4e3b4") * .5 * rim[..., None]
# Mown grass: fine cuts of scissors along each strip.
cut_ = np.abs((X * 9.0 + .6 * np.sin(Y * 9) + cloud(18) * .12) % 1 - .5); nick = (cut_ < .03) * (((Y * strips / HIGH) % 1) > .72) * field; col *= (1 - .22 * nick[..., None]); h -= nick * .006

W = .065; line = "#fbf5e4"
def tape(d, up=.014): lay(edge(np.abs(d) - W) * field, line, up, .03)
MARGIN = .60; side = (half(Y) - MARGIN - np.abs(X)); tape(np.where(Y > .06, side, 9)); 
def seg(m): lay(m * field, line, .014, .03)
inner = side > -W
seg(edge(np.abs(Y - 5.46) - W) * inner); seg(edge(np.abs(Y - .10) - W) * inner); seg(edge(np.abs(Y - EYE_Y - .03) - W) * inner)
r = np.hypot(X, Y - EYE_Y - .03); tape(r - 1.2); lay(edge(r - .10) * field, line, .014, .03)
box_ = np.maximum(np.abs(X) - 2.70, Y - 2.45); tape(np.where(Y < 2.45 + W, box_, 9))
for s in (-1, 1): tape(np.where(inner, np.hypot(X * s - half(.10) + MARGIN, Y - .10) - .55, 9)); tape(np.where(inner, np.hypot(X * s - half(5.46) + MARGIN, Y - 5.46) - .5, 9))
# The fold in the middle, and the folds that he uses. Paper is worn white where it was folded.
for d, power in ((X, 1.0), (X - FOLD_X, .8), (X + FOLD_X, .8), (Y - FOLD_LOW, .8), (Y - FOLD_HIGH, .8)):
    d = d + mid_ * .004; w = np.exp(-(d / .020) ** 2) * (.62 + .35 * np.clip(mid_ + .6, 0, 1)) * power * field; col[:] = col * (1 - w[..., None]) + srgb("#f0f0da") * w[..., None]; h -= np.exp(-(d / .040) ** 2) * .030 * power * field + np.exp(-(d / .34) ** 2) * .034 * field
# Small creases from many falls: thin bright lines, each with a slope of its own.
for x0, y0, a_, l_ in ((-3.3, 2.0, .7, .9), (3.0, 3.6, -.5, .8), (-2.6, 4.9, .3, .7), (2.4, .9, 1.0, .6), (-1.0, 3.0, -.9, .5), (3.4, 2.1, 1.3, .7), (-3.0, .8, -.4, .6), (.9, 5.2, .5, .45)):
    u_, v_ = (X - x0) * math.cos(a_) + (Y - y0) * math.sin(a_), -(X - x0) * math.sin(a_) + (Y - y0) * math.cos(a_); v_ = v_ + .05 * np.sin(u_ * 5) + mid_ * .004; on = np.clip(1 - np.abs(u_) / l_, 0, 1) * field; w = np.exp(-(v_ / .011) ** 2) * on; col[:] = col * (1 - .6 * w[..., None]) + srgb('#f0f0da') * .6 * w[..., None]; h += np.exp(-np.abs(v_) / np.where(v_ > 0, .16, .05)) * .020 * on
# Worn corners and the rim of the sheet.
rub = np.exp(-np.maximum(np.minimum(half(Y) - np.abs(X), HIGH - Y), 0) / .03) * field; col[:] = col * (1 - .6 * rub[..., None]) + srgb("#e9e4c8") * .6 * rub[..., None]

# ---- the rest of the page, y above FIELD: the brown back and small samples of paper
back = (Y >= HIGH) & (X < 0); bx, by = (X + 2.25) * 2, (Y - HIGH) / (N / PX - HIGH) * HIGH          # the back, half as large
kraft = srgb("#b98a5c"); lay(back * 1.0, kraft, .0, .07); flute = np.sin(bx * math.tau * 5.5); lay_ = back * flute; h += lay_ * .0035; col *= (1 + .028 * lay_)[..., None]
for d in (np.abs(np.abs(bx) - 2.5) - .10, np.abs(by - 3.2) - .10): lay(np.clip(.5 - d / .02, 0, 1) * back, "#d9b483", .012, .04)          # strips of tape that hold him together
CELLS = ["cream", "white", "coral", "navy", "pink", "dark", "tape", "yellow", "plum", "brass", "kraft", "lime"]
PAPER = dict(cream="#f7edd3", white="#fdf9ee", coral="#e8301c", navy="#263257", pink="#f48a94", dark="#25304a", tape="#efe2b0", yellow="#f6bb2e", plum="#2a1238", brass="#d9a441", kraft="#b98a5c", lime="#4aa257")
cell = {}; cw = N // 2 // 4; ch = REST // 3 - 14
for i, n in enumerate(CELLS):
    x0, y0 = N // 2 + (i % 4) * cw, FIELD + (i // 4) * (ch + 2); m = np.zeros((N, N), np.float32); m[y0:y0 + ch, x0:x0 + cw] = 1; lay(m, PAPER[n], .0, .05); cell[n] = (x0 + cw / 2, y0 + ch / 2, cw * .46, ch * .46)
    if n in ("coral", "tape", "white", "cream", "yellow"):      # a fold, so that large parts are not empty
        d = (X * PX + N / 2 - x0 - cw / 2) / cw; w = np.exp(-(d / .008) ** 2) * m; h -= w * .008; col[:] = col * (1 - .25 * w[..., None]) + .25 * w[..., None]
# The cut edge of the board: brown, with the waves of the corrugated paper.
e0 = N - 34; band = (np.arange(N) >= e0)[:, None] & np.ones(N, bool)[None]; v = (np.arange(N) - e0)[:, None] / 34.0; wave = .5 + .32 * np.sin(np.arange(N) / N * math.tau * 150)[None]; m = np.abs(v - wave) < .09
col[band] = (srgb("#8a6340") * np.ones((N, N, 1)))[band]; col[(m | (v < .12) | (v > .88)) & band] = srgb("#dcb98a")

h += fiber * .0007 + mid_ * .0016 * 1 + wide_ * .004
soft = blur(h, 14); shade = np.clip(1 - np.clip(soft - h, 0, .02) * 34, .45, 1); drop = np.clip(np.roll(np.roll(blur(h, 3), 7, 1), -8, 0) - h, 0, .02) * 26; shade = np.clip(shade - drop * .5, .35, 1)
# Soft shade that the parts on top throw on the card: rim, eyes, brows and the bar of the goal.
under = np.exp(-np.maximum(np.minimum(half(Y) - .42 - np.abs(X), HIGH - .42 - Y), 0) / .16) * .55
for s in (-1, 1): under = np.maximum(under, .62 * np.exp(-np.maximum(np.hypot(X - s * EYE_X - .05, Y - EYE_Y + .07) - EYE * 1.13, 0) / .10)); under = np.maximum(under, .4 * np.exp(-np.maximum(np.hypot(np.maximum(np.abs(X - s * .62) - .5, 0), np.maximum(np.abs(Y - EYE_Y - .76) - .10, 0)), 0) / .08))
under = np.maximum(under, .55 * np.exp(-np.maximum(np.maximum(np.abs(X) - GOAL_W - .10, Y - GOAL_H - .10), 0) / .10)); shade = shade * (1 - under * field)
gx, gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * PX / 2, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * PX / 2; k = 1 / 1.25 * .5
relief = np.dstack([np.clip(.5 - np.clip(gx, -.9, .9) * k, 0, 1), np.clip(.5 - np.clip(gy, -.9, .9) * k, 0, 1), shade]); col = np.clip(col, 0, 1)
for tag, step in (("", 1), ("-s", 2)):
    small = lambda a: a if step == 1 else a.reshape(N // 2, 2, N // 2, 2, -1).mean((1, 3)); save_webp(os.path.join(MODELS, f"pitch-color{tag}.webp"), small(col), 80); save_webp(os.path.join(MODELS, f"pitch-relief{tag}.webp"), small(relief), 74)


# ------------------------------------------------------------------ shapes
# Kinds of surface (slot): 0 paper, 11 an eye. Bones: the game places each, except 0: the card, which bends point by point.
BONES = ["card", "goal", "teethT", "teethB", "tongue", "eyeL", "eyeR", "browL", "browR"]
LOOK = {"always": 0, "two": 4, "three": 5}


class Mesh:
    def __init__(s): s.v, s.f = [], []
    def add(s, p, faces, uv, bone, group=0, gloss=.16, slot=0, thin=0, normal=None):
        """Faces with their own points, so that paper keeps hard edges. p, uv: per corner lists."""
        at = len(s.v); p = np.asarray(p, float); n = np.zeros_like(p)
        for q in faces: a, b, c = p[q[0]], p[q[1]], p[q[2]]; m = np.cross(b - a, c - a); n[list(q)] += m
        n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
        if normal is not None: n[:] = normal
        for i in range(len(p)): s.v.append((*p[i], *n[i], *uv[i], slot, group, BONES.index(bone) if isinstance(bone, str) else bone, 0, thin * 255, gloss * 255))
        for q in faces: s.f += [(at + q[0], at + q[i], at + q[i + 1]) for i in range(1, len(q) - 1)]


def swatch(name, q, size=None):
    """Texture places in a sample of paper, for points q in the plane."""
    x, y, a, b = cell[name]; q = np.asarray(q, float); m = (q.min(0) + q.max(0)) / 2; d = (q - m) * PX; k = min(1, a / max(np.abs(d[:, 0]).max(), 1), b / max(np.abs(d[:, 1]).max(), 1)); return (A(x, y) + d * k) / N


def cards(m, outline, z, thick, paper, bone, both=True, **kw):
    """A cut-out card: front, back and its cut edge. The outline runs counter-clockwise."""
    o = np.asarray(outline, float); n = len(o); c = o.mean(0); uv = swatch(paper, np.vstack([o, c[None]])); fan = [(i, (i + 1) % n, n) for i in range(n)]
    m.add(np.column_stack([np.vstack([o, c[None]]), np.full(n + 1, z + thick)]), fan, uv, bone, **kw)
    if both: m.add(np.column_stack([np.vstack([o, c[None]]), np.full(n + 1, z)]), [q[::-1] for q in fan], uv, bone, **kw)
    j = np.roll(np.arange(n), -1); p = np.vstack([np.column_stack([o, np.full(n, z)]), np.column_stack([o, np.full(n, z + thick)])]); m.add(p, [(i, j[i], n + j[i], n + i) for i in range(n)], np.vstack([uv[:n], uv[:n]]), bone, normal=np.vstack([np.column_stack([_out(o), np.zeros(n)])] * 2), **kw)


def _out(o): e = np.roll(o, -1, 0) - np.roll(o, 1, 0); n = np.column_stack([e[:, 1], -e[:, 0]]); return n / np.linalg.norm(n, axis=1)[:, None]


def pill(w, hgt, r, steps=3, low=True, top=True):
    """A card with round ends: from (−w, 0) to (w, hgt)."""
    out = []
    for cx, cy, a0, on in ((w - r, r, -90, low), (w - r, hgt - r, 0, top), (-w + r, hgt - r, 90, top), (-w + r, r, 180, low)):
        if not on: out.append((w if cx > 0 else -w, 0 if cy < hgt / 2 else hgt)); continue
        out += [(cx + r * math.cos(math.radians(a0 + 90 * i / steps)), cy + r * math.sin(math.radians(a0 + 90 * i / steps))) for i in range(steps + 1)]
    return out


def card(m, fine):
    """The field itself. Its grid has lines on every fold, and more of them on the good devices."""
    xs = sorted({0, FOLD_X - .1, FOLD_X, FOLD_X + .1, GOAL_W, *((.6, 1.2, 2.3, 2.8, 3.4, 4.0) if fine else (.9, 2.9)), FOOT}); xs = [-x for x in xs[:0:-1]] + xs
    ys = sorted({0, GOAL_H, FOLD_LOW - .1, FOLD_LOW, FOLD_LOW + .1, FOLD_HIGH - .1, FOLD_HIGH, FOLD_HIGH + .1, *((.5, 1.0, 1.5, 3.1, 3.6, 4.1, 4.6, 5.0) if fine else (1.0, 3.4, 4.3)), HIGH}); nx, ny = len(xs), len(ys); P = np.array([(x if abs(x) <= FOLD_X + .11 else math.copysign(FOLD_X + .1 + (abs(x) - FOLD_X - .1) / (FOOT - FOLD_X - .1) * (half(y) - FOLD_X - .1), x), y) for y in ys for x in xs])
    hole = lambda i, j: abs((xs[i] + xs[i + 1]) / 2) < GOAL_W and ys[j + 1] <= GOAL_H + 1e-6; q = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1) if not hole(i, j)]
    front = np.column_stack([(P[:, 0] + 4.5) * PX, P[:, 1] * PX]) / N; back_ = np.column_stack([(P[:, 0] / 2 - 2.25 + 4.5) * PX, FIELD + P[:, 1] / HIGH * (REST - 36)]) / N; t = THICK / 2
    m.add(np.column_stack([P, np.full(len(P), t)]), q, front, "card", thin=.25); m.add(np.column_stack([P, np.full(len(P), -t)]), [a[::-1] for a in q], back_, "card", gloss=.1)
    # The cut edge runs around the outline and around the goal.
    n = lambda i, j: P[j * nx + i]; g0, g1, gj = xs.index(-GOAL_W), xs.index(GOAL_W), ys.index(GOAL_H); loop = [n(i, 0) for i in range(g1, nx)] + [n(nx - 1, j) for j in range(1, ny)] + [n(i, ny - 1) for i in range(nx - 2, -1, -1)] + [n(0, j) for j in range(ny - 2, -1, -1)] + [n(i, 0) for i in range(1, g0 + 1)] + [n(g0, j) for j in range(1, gj + 1)] + [n(i, gj) for i in range(g0 + 1, g1 + 1)] + [n(g1, j) for j in range(gj - 1, 0, -1)]
    L = 0
    for a, b in zip(loop, loop[1:] + loop[:1]):
        d = np.linalg.norm(b - a)
        if d < 1e-6: continue
        u0, u1 = L % 9 / 9, (L % 9 + d) / 9; L += d; p = [(*a, -t), (*b, -t), (*b, t), (*a, t)]; m.add(p, [(0, 1, 2, 3)], [(u0, (e0 + 2) / N), (min(u1, 1), (e0 + 2) / N), (min(u1, 1), (N - 2) / N), (u0, (N - 2) / N)], "card", gloss=.08)
    # The rim: a strip that is folded forward along both sides and the top.
    ry = [y for y in ys]; wide = .42; up = .26
    for s in (-1, 1):
        o = [(s * half(y), y) for y in ry]; i_ = [(s * (half(y) - wide * (1 - .0 * y)), y) for y in ry]; k = len(ry); p = np.array([(x, y, t + up) for x, y in i_] + [(x, y, t + .004) for x, y in o]); uv = swatch("lime" if fine or 1 else "lime", np.column_stack([p[:, 0], p[:, 1]])); f = [(j, k + j, k + j + 1, j + 1) if s > 0 else (j, j + 1, k + j + 1, k + j) for j in range(k - 1)]; m.add(p, f, uv, "card", thin=.6); m.add(p - A(0, 0, .02), [a[::-1] for a in f], uv, "card", thin=.6); lip(m, i_[::-1] if s < 0 else i_, t + up)
    rx = [x for x in xs if abs(x) < half(HIGH) - .3]; rx = [-half(HIGH)] + rx[1:-1] + [half(HIGH)]; k = len(rx); p = np.array([(x * (1 - wide / half(HIGH) * (abs(x) > half(HIGH) - .01)), HIGH - wide, t + up) for x in rx] + [(x, HIGH, t + .004) for x in rx]); uv = swatch("lime", p[:, :2]); f = [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)]; m.add(p, f, uv, "card", thin=.6); m.add(p - A(0, 0, .02), [a[::-1] for a in f], uv, "card", thin=.6); lip(m, [tuple(q[:2]) for q in p[:k]][::-1], t + up)


def lip(m, line, z, wide=.075):
    """The cut edge of a strip: a light band along its free side. It looks at the player and takes the light. It runs with the paper on its right."""
    p = np.array(line); e = np.roll(p, -1, 0) - p; e[-1] = e[-2]; e /= np.linalg.norm(e, axis=1)[:, None]; side = np.column_stack([e[:, 1], -e[:, 0]]) * wide; k = len(p); q = np.vstack([np.column_stack([p, np.full(k, z + .02)]), np.column_stack([p + side, np.full(k, z - .02)])]); m.add(q, [(i, i + 1, k + i + 1, k + i)[::-1] for i in range(k - 1)], swatch("cream", q[:, :2]), "card", normal=(0, .25, .97), gloss=.35)


def bar(m, a, b, w, paper, bone, z0, z1):
    """A folded paper bar between two places in the plane."""
    a, b = A(*a), A(*b); d = (b - a) / np.linalg.norm(b - a); s = A(-d[1], d[0]) * w; c = [a - s, b - s, b + s, a + s]
    if np.cross(c[1] - c[0], c[2] - c[1]) < 0: c = c[::-1]
    cards(m, c, z0, z1 - z0, paper, bone)


def goal(m, fine):
    for s in (-1, 1): bar(m, (s * GOAL_W, 0), (s * GOAL_W, GOAL_H + .09), .10, "white", "goal", -.10, .20)
    bar(m, (-GOAL_W - .10, GOAL_H), (GOAL_W + .10, GOAL_H), .10, "white", "goal", -.12, .22)
    # The net: strips of paper, cut out in one piece, hanging from the bar to the ground behind.
    deep = 1.3; roof = lambda u: A(0, GOAL_H - .06 - (GOAL_H - .06) * u ** 1.5, -.10 - deep * u ** .62); nd, na = (11, 6) if fine else (7, 4); w = .034; us = np.linspace(0, 1, 6 if fine else 4)
    dark = lambda q, f: m.add(q, f, swatch("plum", np.column_stack([np.linspace(0, .3, len(q)), np.linspace(0, .3, len(q))])), "goal", gloss=.05)
    k = len(us); g = GOAL_W - .02; top = [roof(u) + A(0, .035, -.05) for u in us]; q = np.array([a + A(s * g, 0, 0) for a in top for s in (-1, 1)]); f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k - 1)]; dark(q, f); dark(q, [a[::-1] for a in f])
    for s in (-1, 1): q = np.array([(s * g, y, a[2]) for a in top for y in (0, a[1])]); f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k - 1)]; dark(q, f); dark(q, [a[::-1] for a in f])
    q = np.array([(-g, .03, -.1), (g, .03, -.1), (g, .03, top[-1][2]), (-g, .03, top[-1][2])]); dark(q, [(0, 1, 2, 3)])
    def strip(p, q, side): p, q = A(*p), A(*q); s = A(*side) * w; pts = [p - s, q - s, q + s, p + s]; m.add(pts, [(0, 1, 2, 3)], swatch("cream", np.array([(0, 0), (0, .5), (.05, .5), (.05, 0)])), "goal", thin=.8); m.add(pts, [(3, 2, 1, 0)], swatch("cream", np.array([(0, 0), (0, .5), (.05, .5), (.05, 0)])), "goal", thin=.8)
    for x in np.linspace(-GOAL_W + .1, GOAL_W - .1, nd):
        for a, b in zip(us, us[1:]): strip(roof(a) + A(x, 0, 0), roof(b) + A(x, 0, 0), (1, 0, 0))
    for u in np.linspace(.12, 1, na): c = roof(u); strip(c + A(-GOAL_W + .08, 0, 0), c + A(GOAL_W - .08, 0, 0), (0, .6, .8))
    for s in (-1, 1):
        for u in np.linspace(.15, .85, 3): c = roof(u); strip((s * (GOAL_W - .08), 0, c[2]), (s * (GOAL_W - .08), c[1], c[2]), (0, 0, 1)); strip((s * (GOAL_W - .08), c[1], -.1), (s * (GOAL_W - .08), c[1], c[2]), (0, 1, 0))


def teeth(m, fine):
    steps = 4 if fine else 2
    for i, (w, hgt) in enumerate(((.54, .90), (.57, 1.0), (.60, 1.06), (.57, .98), (.54, .88))): x = (i - 2) * .665; cards(m, [(x + a, GOAL_H - .02 - hgt + b) for a, b in pill(w / 2, hgt, .20, steps, top=False)], -.17 - .012 * (i % 2), .07, "white", "teethT")
    for i, (w, hgt) in enumerate(((.66, .80), (.70, .86), (.69, .84), (.65, .77))): x = (i - 1.5) * .80; cards(m, [(x + a, b - .02) for a, b in pill(w / 2, hgt, .22, steps, low=False)], -.25 - .012 * (i % 2), .07, "cream", "teethB")


def tongue(m, fine):
    """A paper strip that the game rolls out like a party blower. y runs along it, 0 to 3.4."""
    n = 26 if fine else 14; ys = np.linspace(0, 3.4, n); w = lambda y: .46 * (1 if y < 2.9 else math.sqrt(max(0, 1 - ((y - 2.9) / .54) ** 2)))
    p = [(s * w(y), y, 0) for y in ys for s in (-1, 0, 1)]; uv = swatch("pink", np.array(p)[:, :2]); f = [(j * 3 + i, j * 3 + i + 1, j * 3 + 4 + i, j * 3 + 3 + i) for j in range(n - 1) for i in (0, 1)]; m.add(p, f, uv, "tongue", thin=.6, normal=(0, 0, 1)); m.add(p, [q[::-1] for q in f], uv, "tongue", thin=.6, normal=(0, 0, -1))


def face(m, fine):
    n = 28 if fine else 18; a = np.arange(n) / n * math.tau
    for s, name in ((1, "L"), (-1, "R")):
        # Disc behind disc: a dark ring, the white of the eye. The game draws pupil and lid on it.
        o = np.column_stack([np.cos(a), np.sin(a)]); c = A(s * EYE_X, EYE_Y); cards(m, c + o * EYE * 1.13, .10, .05, "navy", "eye" + name, both=False)
        z = .15; k = .07; m.add(np.vstack([np.column_stack([c + o * EYE, np.full(n, z + k)]), [[*c, z + k + .02]]]), [(i, (i + 1) % n, n) for i in range(n)], np.vstack([o * .5 + .5, [[.5, .5]]]), "eye" + name, slot=11, gloss=.55); p = np.vstack([np.column_stack([c + o * EYE, np.full(n, z)]), np.column_stack([c + o * EYE, np.full(n, z + k)])]); m.add(p, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], np.vstack([swatch("white", o * .3)] * 2), "eye" + name, normal=np.vstack([np.column_stack([o, np.zeros(n)])] * 2))
        b = np.array([(-.62, -.10), (.50, -.13), (.60, .0), (.48, .15), (-.10, .20), (-.60, .10)]) * (1, 1); b[:, 0] *= s; b = b if s > 0 else b[::-1]; cards(m, b + A(s * .62, EYE_Y + .80), .24, .05, "navy", "brow" + name)
        q = np.arange(8) / 8 * math.tau; cards(m, np.column_stack([np.cos(q), np.sin(q)]) * .062 + A(s * .62, EYE_Y + .82), .29, .03, "brass", "brow" + name, both=False, gloss=.8)


def patches(m):
    """Tape and plasters. He is mended, again and again."""
    def tape_(x, y, long, wide, turn, paper, group):
        a = math.radians(turn); u, w = A(math.cos(a), math.sin(a)), A(-math.sin(a), math.cos(a)); xs = np.linspace(-1, 1, 5); p = [A(x, y) + u * long * i + w * wide * j * (1 + .06 * (abs(i) > .9)) for j in (-1, 1) for i in xs]; q = np.array([(long * i, wide * j) for j in (-1, 1) for i in xs]); m.add(np.column_stack([p, np.full(10, THICK / 2 + .022)]), [(i, i + 1, 6 + i, 5 + i) for i in range(4)], swatch(paper, q), "card", group=group, gloss=.3, thin=.3)
    tape_(-3.05, 3.35, .46, .13, 38, "tape", 4); tape_(-3.05, 3.35, .46, .13, -48, "tape", 4); tape_(3.2, 1.35, .50, .14, 14, "tape", 4); tape_(2.65, 4.75, .42, .13, -24, "tape", 5); tape_(-2.6, 1.15, .55, .15, 64, "coral", 5); tape_(2.95, 3.25, .5, .15, 50, "tape", 5); tape_(2.95, 3.25, .5, .15, -40, "tape", 5)


def flag(m, fine):
    """A corner flag. Its tip is at 0, the pole goes up along y. The cloth is paper with folds. The tip is a round wooden bead."""
    n = 8 if fine else 5; a = np.arange(n) / n * math.tau; hs = [.14, .6, 1.1, 1.6, 2.15, 2.95]; o = np.column_stack([np.cos(a), np.sin(a)])
    for j, (y0, y1) in enumerate(zip(hs, hs[1:])): p = np.vstack([np.column_stack([o[:, 0] * .085, np.full(n, y), o[:, 1] * .085]) for y in (y0, y1)]); c = "white" if j % 2 == 0 else "coral"; m.add(p, [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], swatch(c, np.column_stack([np.tile(a, 2) * .06, p[:, 1]])), 0, normal=np.vstack([np.column_stack([o[:, 0], np.zeros(n), o[:, 1]])] * 2), gloss=.3)
    for c, r in ((A(0, .16, 0), .20), (A(0, 3.0, 0), .15)):
        rows = [-90, -35, 10, 50, 90] if fine else [-90, -20, 35, 90]; p = [(c[0] + r * math.cos(math.radians(t)) * x, c[1] + r * math.sin(math.radians(t)), c[2] + r * math.cos(math.radians(t)) * z) for t in rows for x, z in o]; q = np.array(p); m.add(p, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(rows) - 1) for i in range(n)], swatch("yellow", q[:, :2]), 0, normal=(q - c) / r, gloss=.5)
    k = 6 if fine else 4; xs = np.linspace(.06, 2.05, k); p = [(x, y, 0) for x in xs for y in (2.90 - .62 * (x - .06) / 2, 1.42 + .74 * (x - .06) / 2)]; uv = swatch("coral", np.array(p)[:, :2]); f = [(2 * i + 1, 2 * i + 3, 2 * i + 2, 2 * i) for i in range(k - 1)]; m.add(p, f, uv, 1, thin=.12, normal=(0, 0, 1)); m.add(p, [q[::-1] for q in f], uv, 1, thin=.12, normal=(0, 0, -1))


def arm(m, folds):
    """A strip folded like an accordion. x is across, -1 to 1, y runs from 0 at the corner of the card to 1 at the hand. z tells which way each fold goes."""
    for i in range(folds):
        a, b = i / folds, (i + 1) / folds; za, zb = (1, -1) if i % 2 else (-1, 1); p = [(-1, a, za), (1, a, za), (1, b, zb), (-1, b, zb)]; c = "cream" if i % 2 else "coral"; uv = swatch(c, np.array([(-.3, 0), (.3, 0), (.3, .4), (-.3, .4)])); w = .6 if i % 2 == 0 else -.6; m.add(p, [(0, 1, 2, 3)], uv, 0, thin=.15, normal=(w, 0, .8)); m.add(p, [(3, 2, 1, 0)], uv, 0, thin=.15, normal=(w, 0, -.8))


def football(m, fine):
    """A ball of folded paper with 12 dark fives and 20 white sixes, each a card of its own. Radius 1."""
    g = (1 + 5 ** .5) / 2; ico = np.array([(s * a, t * b, 0) for a, b in ((1, g),) for s in (-1, 1) for t in (-1, 1)]); ico = np.vstack([ico, ico[:, [2, 0, 1]], ico[:, [1, 2, 0]]]); d = np.linalg.norm(ico[:, None] - ico[None], axis=2); near = np.abs(d - 2) < 1e-6; F = []
    for i in range(12): F.append((ico[i], [ico[i] + (ico[j] - ico[i]) / 3 for j in np.where(near[i])[0]], True))
    for i in range(12):
        for j in range(i):
            for l in range(j):
                if near[i, j] and near[j, l] and near[i, l]: t = [ico[i], ico[j], ico[l]]; F.append((sum(t) / 3, [t[a] + (t[b] - t[a]) / 3 for a in range(3) for b in range(3) if a != b], False))
    R = np.linalg.norm(F[0][1][0]); 
    for c, pts, dark in F:
        n = c / np.linalg.norm(c); u = np.cross(n, (.3, 1, .2)); u /= np.linalg.norm(u); w = np.cross(n, u); mid = np.mean(pts, 0); ang = [math.atan2((p - mid) @ w, (p - mid) @ u) for p in pts]; o = np.array([pts[i] for i in np.argsort(ang)]) / R; mid = o.mean(0); k = len(o); inner = mid + (o - mid) * .90 + n * .035; low = o * .985; q = np.column_stack([(o - mid) @ u, (o - mid) @ w]); uv = swatch("navy" if dark else "white", np.vstack([q * .9, [[0, 0]]]))
        m.add(np.vstack([inner, [mid + n * .055]]), [(i, (i + 1) % k, k) for i in range(k)], uv, 0, gloss=.22); m.add(np.vstack([low, inner]), [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], np.vstack([swatch("kraft", q * .2)] * 2), 0, gloss=.1)


def body(m, fine): card(m, fine); goal(m, fine); teeth(m, fine); tongue(m, fine); face(m, fine); patches(m)


head, blob = {"models": []}, b""
for name, make in (("body", body), ("flag", flag), ("arm", lambda m, fine: arm(m, 14 if fine else 9)), ("ball", football)):
    info = {"name": name, "bones": [{"name": b, "pos": [0, 0, 0], "parent": -1} for b in (BONES if name == "body" else ["root"])], "meshes": []}
    for fine in (True, False):
        m = Mesh(); make(m, fine); vs, idx = np.array(m.v, float), np.array(m.f); lo, hi = vs[:, :3].min(0), vs[:, :3].max(0); hi = np.maximum(hi, lo + 1e-6)
        data = [planes16(np.round((vs[:, k] - lo[k]) / (hi[k] - lo[k]) * 65535)) for k in range(3)] + [planes16(np.round(np.clip(vs[:, 6 + k], 0, 1) * 65535)) for k in range(2)] + [delta8(np.round(np.clip(vs[:, 3 + k], -1, 1) * 127)) for k in range(3)] + [delta8(np.round(vs[:, 8 + k])) for k in range(6)] + [planes16(idx.ravel())]; blob += b"".join(data)
        info["meshes"].append({"verts": len(vs), "tris": len(idx), "min": lo.round(5).tolist(), "max": hi.round(5).tolist()})
    head["models"].append(info)
js = json.dumps(head, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); path = os.path.join(MODELS, "pitch.bin"); open(path, "wb").write(zlib.compress(struct.pack("<I", len(js)) + js + blob, 9)); say("pitch.bin", os.path.getsize(path) // 1024, "kB", {x["name"]: [y["tris"] for y in x["meshes"]] for x in head["models"]})
if len(sys.argv) > 1:
    import subprocess
    for t in ("color", "relief"): subprocess.run(["dwebp", "-quiet", "-flip", os.path.join(MODELS, f"pitch-{t}-s.webp"), "-o", f"{sys.argv[1]}/tmp/{t}.png"]); subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{sys.argv[1]}/tmp/{t}.png", f"{sys.argv[1]}/pitch-{t}.jpg"])
