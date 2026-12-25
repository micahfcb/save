"""The Word, boss of the printed comic: four clay letters that were dipped into comic ink, and one big nose.
    python art/cast/word.py <picture folder> [gray|color|light|bake|mesh] [only=b,o,s,nose,sign]

Want: to be read out loud. Flaw: the letters cannot stand each other, and the nose itches.
Checklist
 1. Front view: B, O and S read at a glance, 1.8 m wide, letters 2.35 m high on small shoes. Counters are real holes, never painted.
 2. Thick and thin like lettering from a brush. The front is a pillow, never a flat slab: 0.8 m thick in the middle.
 3. Eyes sit on top like a frog's, outside the letter, so that they never disturb reading. 0.5 m high.
 4. B: heavy lower bowl that stands out as a belly, brows like beams. O: his hole is his mouth, with two teeth and a tongue. S: thin, small eyes close together.
 5. Nose: 1.2 m wide, one round potato with two wings and two nostrils. Yellow, the only thing of that color on him, so that everybody sees where to kick. A blue peg shuts it.
 6. Ink covers front and back. The sides stay hot clay. Printed dots eat the ink from the lower right. The picture's alpha says how long the ink lasts at each place.
"""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")      # more threads only wait for each other
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from parts import *
from studio import Studio, _uv

OUT = sys.argv[1]; DO = [a for a in sys.argv[2:] if a in ("gray", "color", "light", "bake", "mesh")] or ["gray"]
ONLY = next((a[5:].split(",") for a in sys.argv if a.startswith("only=")), None)


# ------------------------------------------------------------------ the letters as flat strokes

def stroke(points, radii, n=48):
    """A brush line. Gives the signed distance in the plane and the place along the line, 0 to 1."""
    P = spline(points, n); R = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(radii)), radii); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); L /= L[-1]
    def f(q):
        best = np.full(len(q), 9.0); at = np.zeros(len(q))
        for i in range(n - 1):
            a, b = P[i], P[i + 1]; e = b - a; t = np.clip(((q - a) @ e) / (e @ e), 0, 1); d = np.linalg.norm(q - a - t[:, None] * e, axis=1) - (R[i] + (R[i + 1] - R[i]) * t); m = d < best; best[m] = d[m]; at[m] = L[i] + (L[i + 1] - L[i]) * t[m]
        return best, at
    return f


STEM = stroke([(-.60, .50), (-.62, 1.4), (-.58, 2.34)], [.325, .285, .31], 12)
UPPER = stroke([(-.55, 2.33), (.10, 2.35), (.46, 2.16), (.44, 1.76), (.08, 1.54), (-.55, 1.50)], [.225, .215, .275, .28, .215, .20])
LOWER = stroke([(-.55, 1.42), (.18, 1.42), (.60, 1.16), (.62, .76), (.22, .49), (-.55, .47)], [.20, .215, .325, .345, .245, .225])
RING = stroke([(math.sin(a) * .595, 1.41 + math.cos(a) * .885) for a in np.linspace(0, TAU, 17)], [.225, .30, .355, .31, .24, .30, .355, .31, .225], 72)
SNAKE_AT = [(.60, 1.98), (.50, 2.25), (.06, 2.38), (-.42, 2.22), (-.58, 1.88), (-.36, 1.58), (.10, 1.38), (.48, 1.12), (.58, .80), (.38, .52), (-.04, .44), (-.44, .54), (-.62, .84)]
SNAKE = stroke(SNAKE_AT, [.235, .235, .215, .235, .285, .325, .33, .325, .295, .245, .215, .235, .235], 80)


def table(f, step=.008, reach=1.9):
    """The same distance, looked up in a grid. A letter asks for it millions of times."""
    n = int(reach * 2 / step) + 2; ax = np.arange(n) * step; X, Y = np.meshgrid(ax - reach, ax - .5, indexing="ij"); T = f(np.column_stack([X.ravel(), Y.ravel()])).reshape(n, n)
    def g(q):
        a, b = np.clip((q[:, 0] + reach) / step, 0, n - 1.001), np.clip((q[:, 1] + .5) / step, 0, n - 1.001); i, j = a.astype(int), b.astype(int); u, v = a - i, b - j
        return (T[i, j] * (1 - v) + T[i, j + 1] * v) * (1 - u) + (T[i + 1, j] * (1 - v) + T[i + 1, j + 1] * v) * u
    return g


B2 = table(lambda q: smin(smin(STEM(q)[0], UPPER(q)[0], .04), LOWER(q)[0], .04))
O2 = table(lambda q: RING(q)[0])
S2 = table(lambda q: SNAKE(q)[0])


def puffed(flat, half=.31, puff=.065, round_=.115, belly=None):
    """A letter as a pillow: thickest along the middle of the stroke."""
    def f(p):
        a = flat(p[:, :2]); h = half + puff * np.sqrt(np.clip(-a / .27, 0, 1)); z = p[:, 2]
        if belly is not None: h = h + belly(p[:, :2]) * (z > 0)
        return -smin(-a, h - np.abs(z), round_)
    return f


def letter(st, field, slot, tris, bone, seed, box=((-1.0, .1, -.62), (1.0, 2.78, .78)), extra=None):
    h = skin(field, *box, .014); c = skin(field, *box, .034)
    h = handmade(h, seed=seed, size=.22, plane=.55, thumbs=34, thumb=.115, deep=.021, rough=.0034); n = normals(h); side = 1 - np.abs(n[:, 2])
    # The sides were cut with a wire: long fine scratches along the depth. On the front a wooden tool left broad strokes.
    h = push(h, np.sin(h.v[:, 1] * 55 + h.v[:, 0] * 48 + noise(h.v, 2.0, seed) * 3) * .0038 * smoothstep(.45, .85, side) + noise(h.v * A(1.1, 4.2, 1), 1.6, seed + 5) * .010 * (1 - smoothstep(.3, .7, side)))
    if extra: h = push(h, extra)
    st.lump(h, light(c, tris), slot, smooth=c, bone=bone, cage=.075, far=.36)


# ------------------------------------------------------------------ shared parts of the faces

def bead(st, c, r, bone, stalk, yaw=0, slot="main"):
    """An eye on a short lump of the letter's own clay, with a soft rim around it."""
    x, y, z = c; f = weld(egg((x, y, z - .10), (r[0] * 1.24, r[1] * 1.20, .20)), rope([(x, y - .05, z - .14), (stalk[0], stalk[1], -.02)], [r[0] * .92, r[0] * .98]), k=.10)
    sculpt(st, f, ((x - .5, stalk[1] - .3, -.5), (x + .5, y + .5, z + .3)), 190, slot, step=.012, coarse=.03, hand=dict(seed=int(abs(x) * 90) + 40, size=.10, plane=.4, thumbs=3, thumb=.07, deep=.010, rough=.002), bone=bone, cage=.03, dens=.8, far=.42)
    eye(st, (x, y, z + .02), (*r, r[0] * .85), bone, yaw=yaw, n=20)


def brow(st, a, b, r, bone, slot="dark", seed=60):
    m = (A(*a) + A(*b)) / 2 + A(0, .035, .03); f = rope([a, m, b], [r * .8, r, r * .72]); lo, hi = np.minimum(A(*a), A(*b)) - r * 1.6, np.maximum(A(*a), A(*b)) + r * 1.7
    sculpt(st, f, (lo, hi), 64, slot, step=.010, coarse=.026, hand=dict(seed=seed, size=.07, plane=.45, rough=.002), bone=bone, cage=.03, dens=.7, far=.5)


def shoe(st, x, size, bone, slot="shoe", seed=70, z=.06):
    f = weld(egg((x, .105 * size, z + .10 * size), (.20 * size, .125 * size, .27 * size)), roll((x, .10 * size, z - .02), (x, .34, z - .03), .125 * size, .115 * size), k=.06); f = both(f, above(.0), .02)
    sculpt(st, f, ((x - .4, -.02, -.4), (x + .4, .42, .6)), 110, slot, step=.012, coarse=.03, hand=dict(seed=seed, size=.09, plane=.4, thumbs=2, thumb=.05, deep=.008, rough=.002), bone=bone, cage=.03, dens=.6, far=.42)


def plaster(st, field, c, long, wide, turn_, bone, group, slot="second", seed=80):
    """A strip of light clay pressed on. It shows how often he has been beaten."""
    a = math.radians(turn_); u, w = A(math.cos(a), math.sin(a), 0), A(-math.sin(a), math.cos(a), 0)
    def strip(nx, ny, up):
        X, Y = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(-1, 1, ny)); X, Y = X.ravel(), Y.ravel(); sq = 1 - .22 * np.abs(X) ** 6; p = A(*c) + u * (X * long)[:, None] + w * (Y * wide * sq)[:, None]; p[:, 2] = 1.2; q = onto(field, p, (0, 0, -1), far=0); n = slope(field, q); n /= np.linalg.norm(n, axis=1)[:, None]; miss = (np.abs(field(q)) > .02) | (q[:, 2] < .16); q[miss, 2] = .20; n[miss] = (0, 0, 1)
        edge = np.maximum(np.abs(X), np.abs(Y)); v = q + n * (up * (edge < .99) - .012 * (edge >= .99))[:, None]; f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]; g = Geo(v, f); return g if (normals(g) * n).sum() > 0 else g.flip()
    h = strip(60, 26, .030); h = push(h, lambda v: noise(v, 9, seed) * .006 + np.where(np.abs((v - A(*c)) @ u) < long * .4, -.010 * (np.sin(v[:, 0] * 95) * np.sin(v[:, 1] * 95) > .45), 0)); st.lump(h, strip(7, 4, .030), slot, bone=bone, group=group, cage=.04, dens=.7, far=.7)


def backed(f):
    """The letter with a wall behind its face, so that the edge of a mouth over a hole never falls through."""
    return lambda p: np.minimum(f(p), p[:, 2] - .24)


# ------------------------------------------------------------------ B, proud and heavy

def big_b(st):
    st.bone("root", (0, 0, 0)); st.bone("base", (0, .30, 0), "root"); st.bone("belly", (0, .95, 0), "base"); st.bone("top", (0, 1.62, 0), "belly")
    for s, n in ((1, "L"), (-1, "R")): st.bone("eye" + n, (s * .30 - .08, 2.60, 0), "top"); st.bone("foot" + n, (s * .42 - .05, .16, 0), "root")
    for s, n in ((1, "L"), (-1, "R")): st.bone("brow" + n, (s * .30 - .08, 2.98, .20), "top")
    F = puffed(B2, belly=lambda q: .26 * np.exp(-(((q[:, 0] - .12) / .62) ** 2 + ((q[:, 1] - .92) / .50) ** 2)))
    def skin_(v): y = v[:, 1]; return np.where(y > 1.25, "belly", "base"), np.where(y > 1.25, "top", "belly"), np.where(y > 1.25, smoothstep(1.35, 1.85, y), smoothstep(.45, 1.05, y))
    letter(st, F, "main", 2500, skin_, 11)
    for s, n in ((1, "L"), (-1, "R")):
        x = s * .30 - .08; bead(st, (x, 2.80, .20), (.215, .245), "eye" + n, (x, 2.45), yaw=s * 7); brow(st, (x - s * .23, 2.98, .40), (x + s * .24, 3.06, .30), .085, "brow" + n, seed=60 + s); shoe(st, s * .42 - .05, 1.12, "foot" + n, seed=70 + s)
    mouth(st, backed(F), (-.10, 1.47, .55), .30, "belly", lips="trim", far=.6)
    plaster(st, F, (.38, .82, 0), .27, .105, 34, "belly", LOOK_A); plaster(st, F, (.38, .82, 0), .27, .105, -52, "belly", LOOK_A, seed=81); plaster(st, F, (-.62, 1.95, 0), .24, .10, -20, "top", LOOK_B, seed=82)


# ------------------------------------------------------------------ O, dizzy and jolly. The hole is his mouth

def big_o(st):
    st.bone("root", (0, 0, 0)); st.bone("ring", (0, 1.41, 0), "root"); st.bone("low", (0, .80, 0), "ring"); st.bone("high", (0, 2.02, 0), "ring"); st.bone("tongue1", (0, .80, .12), "low"); st.bone("tongue2", (.02, .72, .46), "tongue1")
    for s, n in ((1, "L"), (-1, "R")): st.bone("eye" + n, (s * .32, 2.56, 0), "high"); st.bone("foot" + n, (s * .30, .16, 0), "root")
    F = puffed(O2, half=.31, puff=.13); letter(st, F, "main", 2300, lambda v: ("low", "high", smoothstep(.75, 2.07, v[:, 1])), 23)
    bead(st, (.33, 2.84, .20), (.275, .305), "eyeL", (.28, 2.46), yaw=8); bead(st, (-.34, 2.74, .20), (.205, .225), "eyeR", (-.28, 2.44), yaw=-8)
    for s, n in ((1, "L"), (-1, "R")): shoe(st, s * .30, .95, "foot" + n, seed=75 + s)
    for i, (x, w, h) in enumerate(((-.125, .105, .17), (.105, .12, .20))): sculpt(st, slab((x, 1.98 - h * .55, .10), (w, h, .10), .05, (0, 0, -3 + 7 * i)), ((x - .2, 1.5, -.1), (x + .2, 2.2, .3)), 60, "white", step=.010, coarse=.03, hand=dict(seed=85 + i, size=.08, plane=.3, rough=.0015), bone="high", cage=.03, dens=.6, far=.5)
    t = weld(rope(spline([(0, 1.02, -.10), (0, .98, .12), (0, .86, .40), (.03, .66, .53), (.05, .48, .53)], 14), np.interp(np.linspace(0, 1, 14), [0, .4, .8, 1], [.10, .125, .145, .13])), egg((.05, .47, .54), (.155, .13, .09)), k=.06); wide = lambda p: t(p * A(.82, 1, 1))
    sculpt(st, wide, ((-.42, .15, -.3), (.42, 1.25, .8)), 210, "tongue", step=.012, coarse=.03, hand=dict(seed=88, size=.10, plane=.35, thumbs=3, thumb=.07, deep=.012, rough=.002), extra=lambda g: push(g, -.030 * np.exp(-((g.v[:, 0] - .02) / .028) ** 2) * (normals(g)[:, 2] > .1)), bone=lambda v: ("tongue1", "tongue2", 1 - smoothstep(.55, .95, v[:, 1])), cage=.04, dens=.8, far=.45)
    plaster(st, F, (.56, 1.86, 0), .25, .10, 62, "high", LOOK_A, seed=83); plaster(st, F, (-.60, 1.15, 0), .25, .105, 40, "low", LOOK_B, seed=84); plaster(st, F, (-.60, 1.15, 0), .25, .105, -45, "low", LOOK_B, seed=85)


# ------------------------------------------------------------------ S, a nervous snake. Used twice

SJ = [("hip", 10, "root"), ("c1", 8, "hip"), ("c2", 6, "c1"), ("c3", 4, "c2"), ("head", 2, "c3"), ("tip", 1, "head"), ("tail", 11, "hip")]
def big_s(st):
    st.bone("root", (0, 0, 0))
    for n, i, p in SJ: st.bone(n, (*SNAKE_AT[i], 0), p)
    for s, n in ((1, "L"), (-1, "R")): st.bone("eye" + n, (s * .19 + .02, 2.56, 0), "head"); st.bone("foot" + n, (s * .24, .15, 0), "root"); st.bone("brow" + n, (s * .20 + .02, 2.98, .18), "head")
    F = puffed(S2, half=.28, puff=.065); J = {n: SNAKE(np.array([SNAKE_AT[i]]))[1][0] for n, i, _ in SJ}
    # Each bone turns everything from its joint on, away from the hip. So a point between two joints belongs to the one nearer to the hip.
    order = ["hip", "c1", "c2", "c3", "head", "tip"]; soft_ = .035
    def skin_(v):
        t = SNAKE(v[:, :2])[1]; a = np.full(len(v), "hip", object); b = a.copy(); w = np.zeros(len(v))
        for own, out in zip(order, order[1:]): m = t < J[own] + (0 if own == "hip" else soft_); m &= t < 1 if own == "hip" else t < J[own] - soft_; a[m] = own; b[m] = out; w[m] = 1 - smoothstep(J[out] - soft_, J[out] + soft_, t[m])
        m = t > J["hip"]; a[m] = "hip"; b[m] = "tail"; w[m] = smoothstep(J["tail"] - soft_, J["tail"] + soft_, t[m]); return a, b, w
    letter(st, F, "main", 2300, skin_, 35)
    for s, n in ((1, "L"), (-1, "R")):
        x = s * .205 + .02; bead(st, (x, 2.80, .19), (.185, .225), "eye" + n, (x * .9, 2.48), yaw=s * 5); brow(st, (x - s * .16, 3.09, .30), (x + s * .17, 3.00, .26), .052, "brow" + n, seed=65 + s); shoe(st, s * .24, .80, "foot" + n, seed=78 + s)
    mouth(st, backed(F), (.0, 2.34, .5), .21, "head", lips="trim", far=.6)
    plaster(st, F, (.06, 1.40, 0), .24, .095, 60, "c2", LOOK_A, seed=86); plaster(st, F, (.40, .60, 0), .22, .09, -30, "c1", LOOK_B, seed=87); plaster(st, F, (-.50, 2.00, 0), .20, .085, 20, "c3", LOOK_B, seed=89)


# ------------------------------------------------------------------ the nose

def nose(st):
    st.bone("root", (0, 0, 0)); st.bone("bulb", (0, 0, .10), "root"); st.bone("bridge", (0, .30, .02), "root"); st.bone("wingL", (.30, -.12, .10), "bulb"); st.bone("wingR", (-.30, -.12, .10), "bulb")
    f = weld(egg((0, .02, .30), (.50, .47, .47)), egg((.42, -.17, .18), (.215, .195, .23)), egg((-.42, -.17, .18), (.215, .195, .23)), k=.09)
    f = cut(cut(f, egg((.135, -.40, .46), (.075, .10, .10), (20, 0, 10)), .04), egg((-.135, -.40, .46), (.075, .10, .10), (20, 0, -10)), .04)
    def w(v): x = v[:, 0]; up = v[:, 1] > .22; return "bulb", np.where(up, "bridge", np.where(x > 0, "wingL", "wingR")), np.where(up, smoothstep(.22, .50, v[:, 1]), smoothstep(.20, .36, np.abs(x)))
    box = ((-.74, -.52, -.30), (.74, .62, .92)); h = handmade(skin(f, *box, .009), seed=91, size=.2, plane=.4, thumbs=9, thumb=.10, deep=.011, rough=.0022)
    c = skin(f, *box, .026); st.lump(h, light(c, 900), "hair", smooth=c, bone=w, cage=.045, dens=1.2, far=.42)
    for s, n in ((1, "L"), (-1, "R")):
        st.lump(None, ball(1, 10, 6).scale(.066, .06, .075).move(s * .135, -.365, .47), "dark", bone="wing" + n, dens=.3, far=.5)
    plaster(st, f, (.05, .22, 0), .21, .085, -14, "bulb", LOOK_B, seed=92)
    # The clothes peg. The game shows it while no kick counts: he holds his nose.
    turn = lambda g: Geo((g.v - A(0, 0, .74)) @ np.array([[1, 0, 0], [0, math.cos(.24), math.sin(.24)], [0, -math.sin(.24), math.cos(.24)]]).T @ np.array([[math.cos(.16), math.sin(.16), 0], [-math.sin(.16), math.cos(.16), 0], [0, 0, 1]]) + A(0, 0, .74), g.f)
    for s in (-1, 1):
        bar = cut(slab((s * .15, .42, .76), (.078, .52, .115), .035, (0, 0, s * 6)), egg((s * .055, -.02, .76), (.075, .10, .2)), .02); b2 = ((-.5, -.4, .5), (.5, 1.2, 1.0))
        g = handmade(skin(bar, *b2, .010), seed=93 + s, size=.16, plane=.45, thumbs=3, thumb=.06, deep=.008, rough=.004); q = skin(bar, *b2, .034); st.lump(turn(g), turn(light(q, 110)), "third", smooth=turn(q), bone="bulb", group=PROP, cage=.04, dens=.8, far=.5)
    for y in (.38, .44, .50): st.lump(None, turn(lathe([(.065, -.27), (.065, .27)], 8).rot("z", 90).move(0, y, .86)), "dark", bone="bulb", group=PROP, dens=.4, far=.6)


# ------------------------------------------------------------------ the empty word above the jail

def sign(st):
    """Four letters on short pegs, 1.36 m apart. Each front has a slot of its own, so the game can light one after the other."""
    st.bone("root", (0, 0, 0))
    for i, (f2, slot) in enumerate(((B2, "accent"), (O2, "metal"), (S2, "cape"), (S2, "lining"))):
        x = (i - 1.5) * 1.36; k = .60; n = f"l{i}"; st.bone(n, (x, 0, 0), "root"); at = lambda g, x=x, k=k: Geo(g.v * k + A(x, -.12, 0), g.f)
        body = lambda p, f2=f2: -smin(-(f2(p[:, :2]) - .075), .16 - np.abs(p[:, 2]), .05); face = lambda p, f2=f2: -smin(-(f2(p[:, :2]) + .045), .27 - np.abs(p[:, 2]), .09)
        for g, s_, t, seed in ((body, "dark", 230, 95 + i), (face, slot, 170, 99 + i)):
            h = handmade(skin(g, (-1.1, .05, -.4), (1.1, 2.8, .4), .022), seed=seed, size=.2, plane=.4, thumbs=8, thumb=.1, deep=.012, rough=.003); c = skin(g, (-1.1, .05, -.4), (1.1, 2.8, .4), .05); st.lump(at(h), at(light(c, t)), s_, smooth=at(c), bone=n, cage=.04, dens=.55, far=.62)
        for s in (-1, 1): st.lump(None, lathe([(.045, -.12), (.05, .10)], 6).move(x + s * .24, 0, 0), "dark", bone=n, dens=.3, far=0)


# ------------------------------------------------------------------ how long the ink lasts

def ink(name, p, n):
    """0 to 1 for points p with normals n. The game shows ink where this is above the wear of the letter."""
    flat = {"b": B2, "o": O2, "s": S2}[name]; a = flat(p[:, :2]); front = np.abs(n[:, 2]); rough = noise(p, 3.2, 3) * .5 + noise(p, 9, 5) * .28 + noise(p, 24, 6) * .10
    m = .80 + .34 * rough                                                          # wide places last
    m = np.minimum(m, .30 + (-a - .045 + .035 * rough) * 5.0)                      # the edge goes first
    m = np.minimum(m, .30 + (front - .62 + .10 * rough) * 2.6)                     # the sides were never dipped
    m = np.where((a > .02) | (p[:, 1] > 2.62), np.maximum(m, .95), m)              # lumps on top, such as the stalks of the eyes
    # Printed dots: a turned grid. They grow toward the lower right, seen from the front.
    k = .135; c, s = math.cos(.38), math.sin(.38); u, v = (p[:, 0] * c - p[:, 1] * s) / k, (p[:, 0] * s + p[:, 1] * c) / k; d = np.hypot(u - np.round(u), v - np.round(v)); g = np.clip((p[:, 0] * .55 - (p[:, 1] - 1.4) * .75) / 1.15 * .5 + .22, 0, 1)
    dots = .22 + (d - .74 * g ** .8) * 1.35; return np.clip(np.where(p[:, 2] > .05, np.minimum(m, dots), m), .02, 1)


def coat(st):
    """Paints `ink` into the alpha of the baked picture, over the texture layout of the light mesh."""
    me = st.light.data; me.calc_loop_triangles(); uv = _uv(me) * st.size; part = np.empty(len(me.polygons), int); me.attributes["part"].data.foreach_get("value", part); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3); nr = np.empty(len(me.loops) * 3); me.corner_normals.foreach_get("vector", nr); nr = nr.reshape(-1, 3); a = np.ones((st.size, st.size), np.float32); jobs = {}
    for t in me.loop_triangles:
        p = st.los[part[t.polygon_index]]
        if p.model not in ("b", "o", "s") or p.slot != "main": continue
        l = list(t.loops); q = uv[l]; lo, hi = np.maximum(np.floor(q.min(0) - 2).astype(int), 0), np.minimum(np.ceil(q.max(0) + 2).astype(int), st.size); X, Y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5); e = q[1:] - q[0]; D = e[0, 0] * e[1, 1] - e[0, 1] * e[1, 0]
        if abs(D) < 1e-9: continue
        dx, dy = X - q[0, 0], Y - q[0, 1]; b = (dx * e[1, 1] - dy * e[1, 0]) / D; c = (dy * e[0, 0] - dx * e[0, 1]) / D; pad = 1.6 / math.sqrt(abs(D)); ok = (b > -pad) & (c > -pad) & (b + c < 1 + pad); w = np.stack([1 - b - c, b, c], -1)[ok]
        if not len(w): continue
        vs = [me.loops[i].vertex_index for i in l]; P = w @ (co[vs] - st.place[p.model] - p.aside); N = w @ nr[l]; j = jobs.setdefault(p.model, [[], [], [], []]); j[0].append(Y[ok].astype(int)); j[1].append(X[ok].astype(int)); j[2].append(P); j[3].append(N)
    for name, (y, x, P, N) in jobs.items(): N = np.vstack(N); a[np.concatenate(y), np.concatenate(x)] = ink(name, np.vstack(P), N / np.maximum(np.linalg.norm(N, axis=1), 1e-6)[:, None])
    st.map = np.dstack([st.map[..., :3], np.maximum(a, .02)]); say("ink", len(jobs))


COLORS = dict(hair="#ffcf33", skin="#e8431f", main="#23202e", trim="#ff6a35", second="#f3e6c8", shoe="#f0532a", white="#fbf3df", dark="#17141f", mouth="#d23a35", tongue="#f07f86", third="#2f9fd0", eye="#fbf7ec", accent="#ff5a2b", metal="#ff5a2b", cape="#ff5a2b", lining="#ff5a2b")
PARTS = {"b": (big_b, (-3.6, 0, 0)), "o": (big_o, (-1.2, 0, 0)), "s": (big_s, (1.2, 0, 0)), "nose": (nose, (3.2, 1.2, 0)), "sign": (sign, (0, 4.4, 0))}
if __name__ == "__main__":
    bake = "bake" in DO or "mesh" in DO; st = Studio("word", 1024 if bake else 512, slots(**COLORS), prints=2.4)
    for n, (make, at) in PARTS.items():
        if not ONLY or n in ONLY: st.model(n, at); make(st)
    say(st.triangles()); middle, views = (0, 2.9, 0), [(0, 4), (24, 14)]; wide = 9.4
    if ONLY and len(ONLY) == 1: middle = tuple(np.array(PARTS[ONLY[0]][1]) + (0, 0 if ONLY[0] in ("nose", "sign") else 1.6, 0)); wide = {"nose": 1.7, "sign": 6}.get(ONLY[0], 3.7); views = [(0, 4), (32, 12), (90, 6), (180, 10)]
    tag = "word" if not ONLY else "word-" + "-".join(ONLY)
    for what in ("gray", "color", "light"):
        if what in DO: st.picture(f"{OUT}/{tag}-{what}", views, middle, wide, size=640 if ONLY else 900, gray=what == "gray", light=what == "light")
    if "bake" in DO and any(x in DO for x in ("gray", "color", "light")): sys.exit("bake alone: the bake starts this script twice more")
    if "bake" in DO: st.bake(); coat(st)
    if bake: st.write(quality=84)
