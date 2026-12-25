"""Three bosses who joined the heroes: small, friendly, with a short cape and a star. The bones have the names of the pals, so all their poses fit.
    python art/cast/stars.py <picture folder> [gray|color|light|bake|mesh] word|pitch|robot      (one at a time)

Checklist for all
 1. The player sees the back. Seen from behind at 60 pixels, a stranger says "BOSS", "soccer field", "wind-up robot".
 2. 1.4 to 1.6 m high. The hands reach over the head, there a crook is carried.
 3. The cape hangs from the waist, so that it never covers what he is. A gold star on the cape and one in front: the sign of the team. No other gold.
 4. No red, no orange: those belong to dangers and to things to kick. No violet: that is the crooks', and he wears it only as a mask.
 5. After the first hit a pale zigzag, about 0.3 m high, is seen from behind. It is the only sign that the next hit turns him.
"""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from parts import *
from studio import Studio
from geo import box
from mathutils import Vector, geometry

OUT = sys.argv[1]; DO = [a for a in sys.argv[2:] if a in ("gray", "color", "light", "bake", "mesh")] or ["gray"]; WHO = next((a for a in sys.argv[2:] if a in ("word", "pitch", "robot")), "word")
SIDES = ((1, "L"), (-1, "R"))
side = lambda f, s: f if s > 0 else (lambda p: f(p * A(-1, 1, 1)))
FACES = ("smile", "grin", "shout", "wobble")


# ------------------------------------------------------------------ arms, legs, cape and star are the same for all

def bones(st, belly, neck, arm, leg, cape):
    ax, ay, up, down = arm; st.bone("body", (0, belly, 0)); st.bone("head", neck, "body")
    for s, n in SIDES:
        st.bone("arm" + n, (s * ax, ay, 0), "body"); st.bone("fore" + n, (s * (ax + .012), ay - up, 0), "arm" + n); st.bone("hand" + n, (s * (ax + .018), ay - up - down, 0), "fore" + n)
        st.bone("leg" + n, (s * leg[0], leg[1], 0), "body"); st.bone("foot" + n, (s * leg[0], .055, 0), "leg" + n)
    cy, cl, z = cape; st.bone("cape1", (0, cy, z), "body"); st.bone("cape2", (0, cy - cl * .45, z - .03), "cape1")


def arms(st, arm, r, size, slot="main", glove="third", dip=.03, seed=3):
    ax, ay, up, down = arm
    for s, n in SIDES:
        line = lambda k: spline([(s * (ax - dip), ay + dip * .6, 0), (s * (ax + .012), ay - up, -.004), (s * (ax + .018), ay - up - down + .01, 0)], k); thick = lambda k: np.interp(np.linspace(0, 1, k), [0, .5, 1], [r * 1.12, r * .92, r * .86])
        st.lump(handmade(sweep(line(70), thick(70), 60, up=(0, 0, 1)), seed=seed + s, size=.04, plane=.3, thumbs=3, thumb=.02, deep=.0025), sweep(line(6), thick(6), 7, caps=False, up=(0, 0, 1)), slot, bone=two("arm" + n, "fore" + n, ay - up + .04, ay - up - .04), cage=.008, aside=(s * .6, 0, 0), far=.62)
        c = (ax + .018, ay - up - down - .004, 0); a, b = A(c[0] - .075 * size, c[1] - .165 * size, -.085 * size), A(c[0] + .055 * size, c[1] + .055 * size, .105 * size); a, b = (a, b) if s > 0 else (a * A(-1, 1, 1), b * A(-1, 1, 1))
        f = weld(hand(1, c, size), ring((c[0], c[1] + .030 * size, 0), .027 * size, .014 * size), k=.004); sculpt(st, side(f, s), (np.minimum(a, b), np.maximum(a, b)), 190, glove, step=.0030 * size * .8, coarse=.0062 * size * .8, hand=dict(seed=seed + 5 + s, size=.030 * size, plane=.28, thumbs=2, thumb=.02 * size, deep=.002), bone="hand" + n, cage=.008, aside=(s * .6, 0, 0), far=.62)


def legs(st, leg, r, foot, slot="main", seed=7):
    lx, ly = leg; fw, fh, fl = foot
    for s, n in SIDES:
        T = lambda x, y, z: (lx + x + z * .16, y, z); z = lambda k: spline([(s * p[0], p[1], p[2]) for p in (T(0, ly + .05, 0), T(0, (ly + .055) / 2, .006), T(0, .055, 0))], k)
        st.lump(handmade(sweep(z(50), np.linspace(r, r * .85, 50), 50, up=(0, 0, 1)), seed=seed + s, size=.03, plane=.3), sweep(z(3), np.linspace(r, r * .85, 3), 7, caps=False, up=(0, 0, 1)), slot, bone=two("leg" + n, "foot" + n, .13, .06), cage=.008, dens=.8, aside=(s * .6, 0, 0), far=.7)
        shoe = cut(weld(egg(T(0, fh, fl * .48), (fw, fh, fl), (0, 9, 0)), egg(T(0, fh * 1.35, -.004), (fw * .86, fh * 1.15, fw * .95)), ring(T(0, fh * 2.25, -.004), r * 1.05, .016), k=.03), below(.004), k=.008)
        a, b = A(lx - fw * 1.7, -.006, -fw * 1.5), A(lx + fw * 1.7 + fl * .3, fh * 3.2, fl * 1.65); a, b = (a, b) if s > 0 else (a * A(-1, 1, 1), b * A(-1, 1, 1))
        sculpt(st, side(shoe, s), (np.minimum(a, b), np.maximum(a, b)), 130, "shoe", step=.0032, coarse=.008, hand=dict(seed=seed + 9 + s, size=.036, plane=.35, thumbs=3, thumb=.022, deep=.003), bone="foot" + n, cage=.009, dens=.9, aside=(s * .6, 0, 0), far=.45)


def star(c, r, up, back=True, turn_=0.0):
    """Five points with a ridge, on a surface that looks to the back (or to the front)."""
    a = np.arange(10) / 10 * TAU + math.pi / 2 + math.radians(turn_); q = np.where(np.arange(10) % 2 == 0, r, r * .50); x, y = np.cos(a) * q, np.sin(a) * q; o = -1 if back else 1
    v = np.vstack([np.column_stack([x, y, np.zeros(10)]), np.column_stack([x * .93, y * .93, np.full(10, up * .62 * o)]), [[0, 0, up * 1.25 * o]]]) + A(*c); f = [(i, (i + 1) % 10, 10 + (i + 1) % 10, 10 + i) for i in range(10)] + [(10 + i, 10 + (i + 1) % 10, 20) for i in range(10)]
    g = Geo(v, f); return g if normals(g)[20][2] * o > 0 else g.flip()


def badge(st, c, r, up, bone, back=True, slot="skin", group=0, aside=(0, 0, 0), lay=None):
    """lay: puts the points on a cloth."""
    g = star(c, r, up, back); g = Geo(lay(g.v), g.f) if lay else g; st.lump(handmade(subdivide(bevel(g, r * .05, 2, 20), 3), seed=5, size=r * .5, plane=.25, rough=.001), g, slot, bone=bone, group=group, cage=.012, dens=1.0, aside=aside, far=1)


def cape(st, cy, cl, wide, deep, wrap=1.25, seed=21, size=.13):
    """wide, deep: half the width and the depth at the top and at the hem."""
    def at(U, V): a = U * (wrap - .20 * V); w = np.cos(U * math.pi * 3) * .022 * V; return np.stack([np.sin(a) * (wide[0] + (wide[1] - wide[0]) * V + w), cy - cl * V + .035 * U ** 2 * V, -np.cos(a) * (deep[0] + (deep[1] - deep[0]) * V + w)], -1)
    def cloth(fine, off, flip):
        k, m = (100, 60) if fine else (8, 3); U, V = np.meshgrid(np.linspace(-1, 1, k + 1), np.linspace(0, 1, m + 1)); f = [(j * (k + 1) + i, j * (k + 1) + i + 1, (j + 1) * (k + 1) + i + 1, (j + 1) * (k + 1) + i) for j in range(m) for i in range(k)]
        g = Geo(at(U, V).reshape(-1, 3), f); n = normals(g); n = n if n[:, 2].mean() < 0 else -n; g = Geo(g.v + n * off, f); g = g if normals(g)[:, 2].mean() < 0 else g.flip(); return g.flip() if flip else g
    soft = lambda v: ("cape1", "cape2", smoothstep(cy - cl * .15, cy - cl * .75, v[:, 1]))
    for off, flip, slot in ((.007, False, "cape"), (-.007, True, "lining")): st.lump(handmade(cloth(True, off, flip), seed=seed, size=.06, plane=.25, thumbs=6, thumb=.03, deep=.003), cloth(False, off, flip), slot, bone=soft, group=CAPE, cage=.010, dens=.8 if not flip else .4, aside=(0, 0, -1.5 if not flip else -2.5), far=.6)
    def lay(p): V = .52 - p[:, 1] / cl; w = wide[0] + (wide[1] - wide[0]) * V; return at(np.arcsin(p[:, 0] / w) / (wrap - .20 * V), V) + np.column_stack([p[:, 0] * 0, p[:, 0] * 0, p[:, 2] - .016])
    badge(st, (0, 0, 0), size, .018, "cape2", group=CAPE, aside=(0, 0, -3.5), lay=lay)


def band(st, face, y, high, box, bone="head", up=.014, holes=None, tris=170, slot="dark"):
    """The dark mask that he wears while he is turned."""
    f = both(grow(face, up), slab((0, y, 0), (1, high, 1), .01), k=.012); f = cut(f, holes, k=.010) if holes else f; sculpt(st, f, box, tris, slot, step=.0045, coarse=.011, hand=dict(seed=33, size=.05, plane=.35, rough=.001), bone=bone, group=MASK, cage=.010, dens=.6, aside=(0, 0, 1.8), far=.45)


def jag(st, face, pts, bone, w=.032, edge=.020, d=.007):
    """A pale zigzag with a dark edge, shown after the first hit: it is seen on every ground."""
    p = np.array(pts, float); q = pull(face, p + 0, 14, .05); n = slope(face, q); n /= np.linalg.norm(n, axis=1)[:, None]; t = np.gradient(q, axis=0); s = np.cross(n, t); s /= np.linalg.norm(s, axis=1)[:, None]; last = len(q) - 1
    for more, up, slot in ((edge, 0, "mouth"), (0, .004, "hair")):
        v = []; ends = q + np.where(np.arange(last + 1)[:, None] == 0, -1, np.where(np.arange(last + 1)[:, None] == last, 1, 0)) * t / np.linalg.norm(t, axis=1)[:, None] * more * 1.6
        for i in range(last + 1): k = (w * (1.0, .62, .85)[i % 3] if 0 < i < last else 0) + more * (.15 if i in (0, last) else 1); v += [ends[i] + n[i] * (d + up) - s[i] * k, ends[i] + n[i] * (d + up + .001) + s[i] * k]
        g = Geo(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(last)]); g = g if (normals(g) * np.repeat(n, 2, 0)).sum() > 0 else g.flip(); st.lump(None, g, slot, bone=bone, group=CRACK, dens=.3, far=1)


# ------------------------------------------------------------------ B O S S

def trace(f, lo, hi, step, tol):
    """The outlines of a flat field: loops of points, thinned so that no point is farther off than `tol`."""
    X = np.arange(lo[0], hi[0], step); Y = np.arange(lo[1], hi[1], step); D = f(np.stack(np.meshgrid(X, Y, indexing="ij"), -1).reshape(-1, 2)).reshape(len(X), len(Y)); go = {}
    def edge(i, j, k):     # k 0: along x, 1: along y
        a = D[i, j]; b = D[i + (k == 0), j + (k == 1)]; return (i, j, k) if (a < 0) != (b < 0) else None
    def place(e): i, j, k = e; a = D[i, j]; b = D[i + (k == 0), j + (k == 1)]; t = a / (a - b); return (X[i] + step * t * (k == 0), Y[j] + step * t * (k == 1))
    for i in range(len(X) - 1):
        for j in range(len(Y) - 1):
            e = [x for x in (edge(i, j, 0), edge(i + 1, j, 1), edge(i, j + 1, 0), edge(i, j, 1)) if x]
            if len(e) == 2: go.setdefault(e[0], []).append(e[1]); go.setdefault(e[1], []).append(e[0])
    out = []
    while go:
        a = next(iter(go)); loop = [a]; b = go.pop(a)
        while b: n = next((x for x in b if x in go), None); (loop.append(n) if n else None); b = go.pop(n) if n else None
        if len(loop) > 8: out.append(np.array([place(e) for e in loop]))
    def thin(p):
        a, b = p[0], p[-1]; e = b - a; L = np.linalg.norm(e); d = np.abs(e[0] * (p[:, 1] - a[1]) - e[1] * (p[:, 0] - a[0])) / L if L > 1e-9 else np.linalg.norm(p - a, axis=1); i = int(d.argmax())
        return np.vstack([thin(p[:i + 1])[:-1], thin(p[i:])]) if d[i] > tol and len(p) > 2 else np.array([a, b])
    done = []
    for l in out: h = len(l) // 2; done.append(np.vstack([thin(l[:h + 1])[:-1], thin(np.vstack([l[h:], l[:1]]))[:-1]]))
    return done


def block(loops, z, up, flare, o):
    """A cut letter: its face, and a side that opens toward the ground. o: +1 looks to the front, -1 to the back."""
    turn2 = lambda l: ((l[:, 0] * np.roll(l[:, 1], -1)) - (l[:, 1] * np.roll(l[:, 0], -1))).sum(); big = max(loops, key=lambda l: abs(turn2(l))); L = [l if (turn2(l) > 0) == (l is big) else l[::-1] for l in loops]
    P = np.vstack(L); E, at, away = [], 0, []
    for l in L: n = len(l); E += [(at + i, at + (i + 1) % n) for i in range(n)]; at += n; t = np.roll(l, -1, 0) - np.roll(l, 1, 0); away.append(np.column_stack([t[:, 1], -t[:, 0]]) / np.linalg.norm(t, axis=1)[:, None])
    c, _, T = geometry.delaunay_2d_cdt([Vector(q) for q in P], E, [], 0, 1e-6)[:3]; c = np.array([tuple(q) for q in c]); inside = outline_field(L); f = []
    for t in T:
        a, b, d = c[list(t)]
        if inside(((a + b + d) / 3)[None])[0] < 0: f.append(tuple(t) if np.cross(b - a, d - a) > 0 else tuple(t)[::-1])
    three = lambda q, h: np.column_stack([q, np.full(len(q), z + o * h)]); face = Geo(three(c, up), f); n = len(P); wall = Geo(np.vstack([three(P, up), three(P + np.vstack(away) * flare, -.004)]), [(i, i + n, j + n, j) for i, j in E])
    if o < 0: face = face.flip(); wall = wall.flip()
    return face, wall if (normals(wall)[:n, :2] * np.vstack(away)).sum() > 0 else wall.flip()


def word(st):
    from word import B2, O2, S2
    arm = (.600, .800, .33, .30); leg = (.175, .44); mid, half = .765, (.600, .300, .072); gap = .285; SX, SY = .131, .213
    bones(st, .50, (0, 1.06, 0), arm, leg, (.485, .40, -.09))
    def letter(F, i):
        x = (i - 1.5) * gap; t = math.radians((3, -3, 2.5, -4)[i]); lift = (.0, .016, .012, -.004)[i]; c, s = math.cos(t), math.sin(t)
        def flat(q): u, v = q[:, 0] - x, q[:, 1] - mid - lift; return F(np.column_stack([(u * c + v * s) / SX, (-u * s + v * c) / SY + 1.41])) * SX
        return flat
    row = [letter(F, i) for i, F in enumerate((B2, O2, S2, S2))]
    # The letters stand on a thick sticker that is cut out along them, like the title of a comic
    def rim(q): d = np.minimum.reduce([f(q * m) for f in row for m in (A(1, 1), A(-1, 1))]); core = np.maximum(np.abs(q[:, 0]) - .53, np.abs(q[:, 1] - mid) - .20); return smin(d - .040, core, .05)
    plate = lambda p: -smin(-rim(p[:, :2]), half[2] - np.abs(p[:, 2]), .050)
    sculpt(st, plate, ((-.70, .40, -.12), (.70, 1.13, .12)), 330, "second", step=.0055, coarse=.013, hand=dict(seed=11, size=.10, plane=.4, thumbs=8, thumb=.05, deep=.004), bone="body", cage=.016, dens=.75, far=.36)
    # Letters on both sides. From behind they run the other way.
    for o, k in ((1, "f"), (-1, "r")):
        for i, F in enumerate((B2, O2, S2, S2)):
            x = (i - 1.5) * gap; flat = row[i]; seen = flat if o > 0 else (lambda q, g=flat: g(q * A(-1, 1)))
            cx = x * o; name = f"{k}{i}"; st.bone(name, (cx, mid, o * half[2]), "body"); lo = trace(seen, (cx - .17, mid - .32), (cx + .17, mid + .32), .006, .0042); face, wall = block(lo, o * half[2], .052, .020, o)
            solid = lambda p, g=seen: -smin(-(g(p[:, :2]) - .020 * np.clip(1 - (p[:, 2] * o - half[2]) / .052, 0, 1)), .052 - (p[:, 2] * o - half[2]), .016); a, b = sorted((o * (half[2] - .012), o * (half[2] + .066)))
            hi = handmade(skin(solid, (cx - .18, mid - .33, a), (cx + .18, mid + .33, b), .0042), seed=40 + i, size=.05, plane=.35, thumbs=3, thumb=.03, deep=.003, rough=.001); zz = np.array([hi.v[list(q)][:, 2].mean() for q in hi.f]) * o
            out = (0, 0, o * (1.0 + .4 * (i % 2))); pick = lambda m: Geo(hi.v, [q for q, y in zip(hi.f, m) if y]); st.lump(pick(zz > half[2] + .044), face, "main", bone=name, cage=.014, dens=1.1, aside=out, far=.6); st.lump(pick(zz <= half[2] + .044), wall, "accent", bone=name, cage=.014, dens=.5, aside=out, far=.6)
    # Head: a drop of ink with the eyes of a frog and one big nose
    ex, ey, er = .098, 1.340, (.082, .092, .070)
    head = weld(egg((0, 1.175, 0), (.215, .185, .165)), mirror(egg((ex, ey - .010, -.014), (.096, .104, .086))), k=.07); face = head
    box = ((-.26, 1.0, -.20), (.26, 1.48, .20)); sculpt(st, head, box, 300, "main", step=.0045, coarse=.012, hand=dict(seed=12, size=.07, plane=.38, thumbs=6, thumb=.035, deep=.004), bone="head", cage=.014, dens=.9, far=.42)
    for s, n in SIDES: eye(st, (s * ex, ey, .040), er, "head", yaw=s * 8, n=16)
    band(st, face, ey - .035, .052, ((-.28, 1.22, -.20), (.28, 1.40, .18)), up=.024, slot="metal", holes=mirror(egg((ex, ey, .075), (.088, .098, .10))))
    nose = weld(egg((0, 1.215, .195), (.088, .074, .080)), mirror(egg((.070, 1.195, .165), (.042, .038, .042))), k=.03); sculpt(st, nose, ((-.13, 1.12, .08), (.13, 1.31, .30)), 130, "trim", step=.0035, coarse=.009, hand=dict(seed=13, size=.04, plane=.35, thumbs=3, thumb=.024, deep=.003), bone="head", cage=.010, dens=.9, far=.5)
    mouth(st, face, (0, 1.105, .16), .092, "head", only=FACES, lips="accent", points=7, sides=4)
    # Belt with the star, cape, arms, legs
    belt = lambda n, k: np.stack([np.sin(t := np.linspace(0, TAU, n + 1)[:-1]) * .50, np.full(n, .475), np.cos(t) * .082], 1); st.lump(handmade(_loop(belt(160, 0), .030, 14), seed=14, size=.05, plane=.3), _loop(belt(14, 0), .030, 5), "accent", bone="body", cage=.010, dens=.5, far=.6)
    badge(st, (0, .470, .108), .072, .020, "body", back=False)
    cape(st, .485, .40, (.36, .47), (.100, .205)); arms(st, arm, .043, 1.55); legs(st, leg, .046, (.075, .052, .135))
    sign = slab((0, mid, 0), (1, 1, half[2] + .054), .001); jag(st, sign, [(-.02, .985, -.13), (-.215, .845, -.13), (-.075, .800, -.13), (-.250, .665, -.13), (-.120, .635, -.13), (-.215, .540, -.13)], "body"); jag(st, head, [(.05, 1.42, -.1), (-.06, 1.32, -.16), (.05, 1.27, -.17), (-.03, 1.14, -.17)], "head", .020, .013)


# ------------------------------------------------------------------ the soccer field

def pitch(st):
    """A field cut out of thick paper, printed on both sides (the game draws grass and lines). The goal is his mouth."""
    arm = (.470, 1.000, .32, .30); leg = (.180, .37); low, high, w, h = .34, 1.40, .455, .045
    curl = lambda p: np.where(p[:, 1] > .87, .055, .016) * ((p[:, 1] - .87) / .53) ** 2 + .050 * (p[:, 0] / w) ** 2 * smoothstep(.6, 1.4, p[:, 1])      # paper is never flat
    def card(p): q = np.column_stack([p[:, 0], p[:, 1], p[:, 2] - curl(p)]); return slab((0, (low + high) / 2, 0), (w, (high - low) / 2, h), .034)(q)
    z0 = lambda x, y: float(curl(np.array([[x, y, 0]]))[0]); bones(st, .52, (0, .92, 0), arm, leg, (.47, .40, -.05)); soft = lambda v: ("body", "head", smoothstep(.72, 1.12, v[:, 1]))
    sculpt(st, card, ((-.50, low - .04, -.10), (.50, high + .04, .20)), 520, "main", step=.0055, coarse=.012, hand=dict(seed=31, size=.13, plane=.30, thumbs=5, thumb=.05, deep=.0028, rough=.0007), bone=soft, cage=.016, dens=1.0, far=.45)
    # Eyes in the centre circle, brows of navy felt
    ex, ey, er = .118, 1.085, (.096, .108, .062); front = lambda x, y: onto(card, np.array([[x, y, .5]]), (0, 0, -1), far=0)[0]
    for s, n in SIDES:
        q = front(s * ex, ey); eye(st, q - A(0, 0, .012), er, "head", yaw=s * 5, n=18); st.bone("brow" + n, (s * ex, ey + .145, q[2]), "head")
        a, b = A(s * (ex - .066), ey + .156, q[2] + .016), A(s * (ex + .084), ey + .122, q[2] + .010); m = (a + b) / 2 + A(0, .036, .010); f = rope([a, m, b], [.021, .026, .018]); sculpt(st, f, (np.minimum(a, b) - .045, np.maximum(a, b) + .06), 70, "accent", step=.0032, coarse=.008, hand=dict(seed=32 + s, size=.03, plane=.4), bone="brow" + n, cage=.008, dens=.7, aside=(0, 0, .6), far=.6)
    band(st, card, ey, .075, ((-.50, .95, -.12), (.50, 1.22, .24)), bone="head", holes=mirror(egg(tuple(front(ex, ey)), (er[0] * 1.05, er[1] * 1.03, .09))), tris=240)
    # The goal: a round frame like a smile, the net behind it, a tongue
    gy, gz = .765, float(front(0, .75)[2]); st.bone("goal", (0, gy, gz), "body"); t = np.linspace(0, math.pi, 40); D = np.vstack([[(x, .088 + .022 * (x / .20) ** 2) for x in np.linspace(.20, -.20, 24)], [(-.226, .106), (-.243, .082)], np.column_stack([-np.cos(t) * .246, .055 - np.sin(t) * .205])[1:-1], [(.243, .082), (.226, .106)]]); three = lambda q, z: np.column_stack([q[:, 0], q[:, 1] + gy, np.full(len(q), gz + z)])
    few = np.vstack([D[[0, 8, 15, 23, 25]], D[26:][[6, 13, 19, 25, 32]], D[[-2]]]); st.lump(handmade(_loop(three(D, .014), .032, 16), seed=35, size=.04, plane=.35, rough=.001), _loop(three(few, .014), .033, 6), "white", bone="goal", cage=.012, dens=.9, aside=(0, 0, 1.2), far=.8)
    k = len(few); mid = three(few.mean(0)[None], .010); g = Geo(np.vstack([three(few, .016), mid]), [(i, (i + 1) % k, k) for i in range(k)]); g = g if normals(g)[k][2] > 0 else g.flip(); st.lump(None, g, "mouth", bone="goal", dens=.5, far=1)
    tongue = egg((0, gy - .110, gz + .018), (.110, .052, .024)); sculpt(st, tongue, ((-.13, gy - .18, gz - .02), (.13, gy - .04, gz + .06)), 40, "tongue", step=.004, coarse=.012, bone="goal", cage=.008, dens=.6, aside=(0, 0, 1.8), far=.7)
    # Corner flags
    for s, n in SIDES:
        a = A(s * .400, 1.375, z0(.4, 1.375)); b = a + A(s * .085, .215, 0); st.bone("flag" + n, a, "head"); st.lump(handmade(sweep(np.linspace(a - A(0, .03, 0), b, 20), .013, 16), size=.03, plane=.2, rough=.0006), sweep(np.array([a - A(0, .03, 0), b]), .014, 5), "white", bone="flag" + n, cage=.006, dens=.6, far=1)
        c = b - (b - a) * .02; tip = lambda e: Geo([c + A(0, 0, e), c - (b - a) * .56 + A(0, 0, e), c - (b - a) * .30 + A(-s * .150, .0, e - .018)], [(0, 1, 2)])
        for e, up in ((.006, 1), (-.006, -1)): g = tip(e); g = g if normals(g)[0][2] * up > 0 else g.flip(); st.lump(None, g, "accent", bone="flag" + n, dens=.6, far=1)
    badge(st, (.0, .455, float(front(0, .455)[2]) + .002), .068, .018, "body", back=False, aside=(0, 0, 1.4)); cape(st, .455, .385, (.33, .44), (.052, .19)); arms(st, arm, .040, 1.5, slot="second", dip=.05); legs(st, leg, .043, (.074, .052, .132), slot="second")
    jag(st, card, [(.33, 1.375, -.06), (.17, 1.265, -.06), (.31, 1.215, -.06), (.15, 1.095, -.06), (.28, 1.060, -.06), (.20, .955, -.06)], soft)


# ------------------------------------------------------------------ the wind-up robot

def robot(st):
    """Pressed tin. The volcano on his head is full of green slime now, and nobody burns himself on it."""
    from robot import bare, dents, rivets, rolled, spun, tin
    arm = (.300, .770, .37, .30); leg = (.140, .36); bones(st, .48, (0, .80, 0), arm, leg, (.500, .38, -.17)); hy, HW = 1.020, A(.335, .210, .235)
    head = lambda p: slab((0, hy, 0), HW, .085)(p * A(1, 1, 1) / np.column_stack([1.03 - .10 * (p[:, 1] - .82), np.ones(len(p)), np.ones(len(p))]))
    bolts = rivets([(s * .285, y, -.235) for s in (1, -1) for y in (.90, 1.13)] + [(s * .335, y, z) for s in (1, -1) for y in (.90, 1.13) for z in (.12, -.12)], .017, .010); seam = rolled(1.175, 1, .010, .009)
    tin(st, head, ((-.40, .78, -.28), (.40, 1.26, .28)), 330, "main", "head", step=.005, coarse=.013, press=lambda p, n: bolts(p, n) + seam(p, n), seed=41, deep=.0016, bone="head", cage=.018, dens=1.0, far=.42)
    pot = [(.13, .385), (.235, .415), (.262, .50), (.262, .64), (.225, .735), (.12, .80)]; spun(st, pot, 16, "main", "pot", round_=.022, bone="body", cage=.018, dens=.8, far=.5); spun(st, [(.268, .470), (.283, .485), (.283, .520), (.268, .535)], 16, "second", "belt", bone="body", dens=.5, far=.5, round_=.006)
    # Volcano hat with slime that runs over its rim
    hat = [(.225, 1.195), (.205, 1.235), (.150, 1.330), (.112, 1.400), (.120, 1.418)]; spun(st, hat, 14, "second", "hat", fine=5, round_=.012, flute=lambda v: .006 * np.cos(np.arctan2(v[:, 0], v[:, 2]) * 7) * smoothstep(1.20, 1.26, v[:, 1]), bone="head", cage=.018, dens=.8, far=.6)
    def goo(p):
        a = np.arctan2(p[:, 0], p[:, 2]); r = np.hypot(p[:, 0], p[:, 2]); drip = .030 + .052 * (.5 + .5 * np.cos(a * 5 + .6)) ** 2 + .030 * (.5 + .5 * np.cos(a * 2 - .8)); cone = np.interp(p[:, 1], [1.235, 1.330, 1.405, 1.45], [.205, .150, .112, .095]); coat = both(lambda q: r - cone - .016, lambda q: (1.415 - drip) - q[:, 1], k=.02)
        return smin(np.maximum(coat(p), p[:, 1] - 1.412), egg((0, 1.408, 0), (.128, .050, .128))(p), .03)
    sculpt(st, goo, ((-.20, 1.27, -.20), (.20, 1.49, .20)), 260, "accent", step=.0042, coarse=.011, hand=dict(seed=43, size=.05, plane=.12, rough=.0005), bone="head", cage=.014, dens=.9, aside=(0, 1.2, 0), far=.42)
    # Lamps for eyes, one larger than the other. A jaw like a nutcracker
    for n, (x, y, r) in {"L": (.148, 1.108, .100), "R": (-.150, 1.098, .084)}.items():
        ring_ = lambda k, m: _loop(np.column_stack([x + np.cos(t := np.linspace(0, TAU, k + 1)[:-1]) * r * 1.05, y + np.sin(t) * r * 1.05, np.full(k, .243)]), .021, m); st.lump(ring_(70, 14), ring_(12, 5), "white", bone="head", cage=.008, dens=.6, aside=(0, 0, .8), far=.7); eye(st, (x, y, .232), (r, r, .046), "head", n=16)
    band(st, head, 1.10, .080, ((-.42, .92, -.30), (.42, 1.22, .32)), holes=weld(egg((.148, 1.108, .25), (.120, .120, .12)), egg((-.150, 1.098, .25), (.100, .100, .12))), tris=230)
    st.bone("jaw", (0, .915, .05), "head"); smile = lambda p: .888 + .070 * np.clip(np.abs(p[:, 0]) / .24, 0, 1.1) ** 2
    jaw = both(cut(slab((0, .895, .135), (.255, .085, .160), .055), slab((0, .960, .10), (.196, .120, .162), .03), k=.012), lambda p: (p[:, 1] - smile(p)) * .85, k=.022); tin(st, jaw, ((-.30, .77, -.06), (.30, 1.02, .33)), 210, "third", "jaw", step=.0045, coarse=.011, seed=44, deep=.0012, bone="jaw", cage=.014, dens=.8, aside=(0, 0, 2.2), far=.5)
    x = np.linspace(-.212, .212, 7); top = .962 + .018 * (x / .212) ** 2; g = Geo(np.column_stack([np.r_[x, x[::-1]], np.r_[top, np.full(7, .850)], np.full(14, .2405)]), [(i, i + 1, 12 - i, 13 - i) for i in range(6)]); st.lump(None, g if normals(g)[0][2] > 0 else g.flip(), "mouth", bone="head", dens=.4, far=1)
    for x in (-.075, .075): st.lump(None, bevel(box(.088, .050, .030), .010, 1).move(x, .905, .272), "white", bone="jaw", dens=.6, far=.6)
    # Back: the wind-up key and a star between the bolts
    st.bone("key", (0, .640, -.26), "body"); hub = lambda n: lathe([(.030, 0), (.030, .150)], n).rot("x", -90).move(0, .640, -.245); st.lump(dents(hub(30), 45, .001), bare(hub(7)), "metal", bone="key", cage=.008, dens=.5, far=.8)
    wing = lambda k, m, s: _loop(np.column_stack([s * (.105 + np.cos(t := np.linspace(0, TAU, k + 1)[:-1]) * .078), .640 + np.sin(t) * .068, np.full(k, -.385)]), .024, m)
    for s in (1, -1): st.lump(wing(60, 14, s), wing(11, 5, s), "metal", bone="key", cage=.008, dens=.6, aside=(0, 0, -.8), far=.7)
    badge(st, (0, 1.005, -.236), .110, .024, "head", slot="white", aside=(0, 0, -1.6)); badge(st, (0, .640, .262), .088, .020, "body", back=False, aside=(0, 0, 1.6))
    # Arms of tin tube with claws, shoes
    ax, ay, up, down = arm
    for s, n in SIDES:
        line = lambda k: spline([(s * (ax - .05), ay + .012, 0), (s * (ax + .012), ay - up, -.004), (s * (ax + .018), ay - up - down + .01, 0)], k); ribs = lambda k: .036 + .005 * np.cos(np.linspace(0, 1, k) * TAU * 13)
        st.lump(sweep(line(140), ribs(140), 40, up=(0, 0, 1)), sweep(line(6), .039, 7, caps=False, up=(0, 0, 1)), "metal", bone=two("arm" + n, "fore" + n, ay - up + .04, ay - up - .04), cage=.012, aside=(s * .6, 0, 0), far=.65)
        ball_ = lambda q: q; shoulder = egg((s * (ax - .005), ay + .012, 0), (.062, .062, .062)); sculpt(st, shoulder, (A(s * ax, ay, 0) - .08, A(s * ax, ay, 0) + .09), 50, "second", step=.004, coarse=.014, hand=False, bone="arm" + n, cage=.008, dens=.5, aside=(s * 1.2, 0, 0), far=.6)
        cy, cx = ay - up - down, ax + .018; claw = weld(turned([(.045, .035), (.062, .015), (.062, -.030), (.050, -.050)], (cx, cy, 0)), rope([(cx, cy - .030, .030), (cx, cy - .085, .088), (cx, cy - .150, .066), (cx, cy - .182, .020)], [.034, .037, .031, .020]), rope([(cx, cy - .030, -.030), (cx, cy - .085, -.088), (cx, cy - .150, -.066), (cx, cy - .182, -.020)], [.034, .037, .031, .020]), k=.022)
        a, b = A(cx - .08, cy - .215, -.14), A(cx + .08, cy + .05, .14); a, b = (a, b) if s > 0 else (a * A(-1, 1, 1), b * A(-1, 1, 1)); sculpt(st, side(claw, s), (np.minimum(a, b), np.maximum(a, b)), 190, "third", step=.0036, coarse=.009, hand=False, extra=lambda g: dents(g, 46, .001), bone="hand" + n, cage=.010, dens=1.0, aside=(s * .6, 0, 0), far=.55)
    legs(st, leg, .050, (.082, .056, .138), slot="metal"); cape(st, .500, .38, (.265, .40), (.275, .36), wrap=1.15, seed=47, size=.125)
    jag(st, head, [(.285, 1.215, -.26), (.165, 1.120, -.26), (.285, 1.075, -.26), (.170, .975, -.26), (.265, .945, -.26), (.205, .860, -.26)], "head", .026, .016)


def _loop(points, r, m):
    """A closed roll through points."""
    p = np.asarray(points, float); n = len(p); t = np.roll(p, -1, 0) - np.roll(p, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None]; u = np.cross(t, np.eye(3)[np.ptp(p, axis=0).argmin()]); u /= np.linalg.norm(u, axis=1)[:, None]; w = np.cross(u, t); a = np.arange(m) / m * TAU
    v = (p[:, None] + (u[:, None] * np.cos(a)[None, :, None] + w[:, None] * np.sin(a)[None, :, None]) * r).reshape(-1, 3); g = Geo(v, [(i * m + j, i * m + (j + 1) % m, ((i + 1) % n) * m + (j + 1) % m, ((i + 1) % n) * m + j) for i in range(n) for j in range(m)]); return g if (normals(g) * (v - np.repeat(p, m, 0))).sum() > 0 else g.flip()


COLORS = {
    "word": dict(skin="#f6c02e", main="#23212b", second="#f4ead2", accent="#25b4d6", third="#f4ead2", trim="#f1ea86", shoe="#25b4d6", white="#fbf4e2", dark="#1b1626", mouth="#3a1a2c", tongue="#d9708a", eye="#f6f1e6", cape="#1d74c4", lining="#9fdcec", hair="#fffaf0", metal="#b08ee6"),
    "pitch": dict(skin="#f6c02e", main="#58a94e", second="#f1ead6", accent="#1f3f8f", third="#f8f1de", trim="#e9e2cc", shoe="#1f3f8f", white="#fbf6e8", dark="#1b1a30", mouth="#1c2238", tongue="#e08a9a", eye="#f8f4ea", cape="#24499f", lining="#a9c6f0", hair="#fffaf0", metal="#c9cbd0"),
    "robot": dict(skin="#f6c02e", main="#2f9a96", second="#f0e6cc", accent="#a6dc3f", third="#27406f", trim="#f0e6cc", shoe="#27406f", white="#f7efda", dark="#1a1a2c", mouth="#17202e", tongue="#d9708a", eye="#fbf6dc", cape="#12525c", lining="#a6dc3f", hair="#fffaf0", metal="#b9c2c9"),
}

if __name__ == "__main__":
    st = Studio("hero-" + WHO, 512, slots(**COLORS[WHO]), prints=1.0); {"word": word, "pitch": pitch, "robot": robot}[WHO](st); say(st.triangles())
    show = (0, 1, 2, 8); views = [(20, 8), (180, 18), (215, 14), (90, 8)]
    if "gray" in DO: st.picture(f"{OUT}/{WHO}-gray", views, (0, .74, 0), 1.75, 560, gray=True, samples=24, groups=(0, 2, 8))
    if "color" in DO: st.picture(f"{OUT}/{WHO}-color", views, (0, .74, 0), 1.75, 640, samples=40, groups=(0, 2, 8))
    if "light" in DO: st.picture(f"{OUT}/{WHO}-light", views, (0, .74, 0), 1.75, 560, samples=24, light=True, groups=(0, 1, 2, 3, 9))
    if "bake" in DO: st.bake()
    if "bake" in DO or "mesh" in DO: st.write(84)
