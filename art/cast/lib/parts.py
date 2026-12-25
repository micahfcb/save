"""Parts that every character shares: lumps, eyes, swapped mouths, hands, letters."""
import math
import numpy as np
from geo import *
from field import *
from studio import handmade, light, say

# Parts that the game can switch. The same numbers are in src/scene/cast/rig.ts.
MASK, CAPE, CRACK, LOOK_A, LOOK_B, LOOK_C, PROP = 1, 2, 3, 4, 5, 6, 7
MOUTHS = {"smile": 8, "grin": 9, "oh": 10, "shout": 11, "grit": 12, "wobble": 13, "sad": 14}

# slot -> (number, color in studio pictures, gloss)
def slots(**colors):
    names = ["skin", "hair", "main", "trim", "second", "third", "shoe", "white", "dark", "mouth", "tongue", "eye", "metal", "accent", "cape", "lining"]
    gloss = {"eye": 1.0, "metal": .85, "white": .5, "mouth": .45, "tongue": .55, "shoe": .42, "hair": .36, "dark": .35, "trim": .4}
    return {n: (i, colors.get(n, "#888888"), gloss.get(n, .28)) for i, n in enumerate(names)}


def sculpt(st, field, box, tris, slot, step=.004, coarse=None, hand=None, extra=None, **kw):
    """One lump from a field. hand: settings for `handmade`, extra(geo) works on the detailed form after it."""
    lo, hi = box; g = skin(field, lo, hi, step); h = handmade(g, **(hand or {})) if hand is not False else g
    if extra: h = extra(h)
    c = skin(field, lo, hi, coarse or step * 2.4); st.lump(h, light(c, tris), slot, smooth=c, **kw); return h


def two(a, b, y0, y1):
    """Skin weights: bone a above y0, bone b below y1, soft between."""
    return lambda v: (a, b, smoothstep(y0, y1, v[:, 1]))


def eye(st, c, r, bone, yaw=0, pitch=0, n=18):
    """A glazed bead. Its texture place runs from 0 to 1 over the bead, and the game draws pupil and lid there. r: width, height, depth."""
    c = A(*c); m = turn(pitch, yaw, 0); a = np.linspace(0, 1.62, 5); pr = [(math.sin(t), math.cos(t)) for t in a][::-1]; pr[-1] = (0, 1)
    dome = lathe([(x, y) for x, y in pr], n).rot("x", 90); dome.seams = []
    place = lambda g: Geo(g.v * A(*r) @ m.T + c, g.f)
    hi = lathe([(math.sin(t), math.cos(t)) if t else (0, 1) for t in np.linspace(1.7, 0, 24)], 64).rot("x", 90)
    back = lambda co: np.clip(((co - c) @ m) / A(*r) * .5 + .5, 0, 1)[:, :2]
    st.lump(place(hi), place(dome), "eye", bone=bone, uv=back, cage=.006, dens=.25, far=.45)


def mouth(st, face, c, size, bone, only=None, lips="skin", far=0, points=9, sides=5):
    """Mouth pieces to swap, pressed onto the field `face` at c. size: half width. points, sides: how fine the lips are."""
    c = A(*c)
    def lay(p2, out):      # flat points -> on the face
        p = np.column_stack([c[0] + p2[:, 0] * size, c[1] + p2[:, 1] * size, np.full(len(p2), c[2] + .1)]); q = onto(face, p, (0, 0, -1), far=0); n = slope(face, q); return q + n / np.linalg.norm(n, axis=1)[:, None] * out
    def sheet(outline, slot, out, group, thick=.004, rim=None):
        o = np.array(outline, float); k = len(o); mid = o.mean(0); inner = mid + (o - mid) * .55
        v = np.vstack([lay(o, -.003), lay(mid + (o - mid) * .97, out), lay(inner, out - (.002 if rim else 0)), lay(mid[None], out - (.003 if rim else 0))]); f = []
        for a in (0, 1):
            for i in range(k): j = (i + 1) % k; f.append((a * k + i, a * k + j, (a + 1) * k + j, (a + 1) * k + i))
        for i in range(k): f.append((2 * k + i, 2 * k + (i + 1) % k, 3 * k))
        g = Geo(v, f); st.lump(None, g, slot, bone=bone, group=group, dens=.35, far=far)
        if rim: line(np.vstack([o, o[:1]]), rim, group, .10, lips)
    def line(p2, r, group, thick=.09, slot="mouth"):
        q = lay(np.array(p2, float), .001); taper = np.full(len(q), thick * size)
        if slot == "mouth": taper[[0, -1]] *= .45
        up = slope(face, q[:1])[0]; st.lump(None, sweep(q, taper, sides, up=up), slot, bone=bone, group=group, dens=.35, far=far)
    def oval(w, h, y=0, n=14, top=1.0, bottom=1.0): a = np.arange(n) / n * TAU; return np.stack([w * np.cos(a), y + np.sin(a) * h * np.where(np.sin(a) > 0, top, bottom)], 1)
    pick = lambda n: only is None or n in only; G = MOUTHS; X = np.linspace(-1, 1, points); ring_ = points * 2 - 4
    if pick("smile"): line(np.stack([X * .85 + .06, .36 * X * X - .16 + .06 * X], 1), .1, G["smile"], .10)
    if pick("grin"):
        o = np.vstack([np.stack([X, .16 * X * X + .06], 1), np.stack([X[::-1][1:-1] * .93, -.62 * (1 - X[1:-1] ** 2) ** .6 + .05], 1)])[::-1]; sheet(o, "mouth", .003, G["grin"], rim=.1)
        t = np.vstack([np.stack([X * .86, .15 * X * X + .03], 1), np.stack([X[::-1] * .82, .15 * X ** 2 - .20], 1)])[::-1]; sheet(t, "white", .008, G["grin"])
    if pick("oh"): sheet(oval(.36, .46, n=ring_), "mouth", .003, G["oh"], rim=.1)
    if pick("shout"): sheet(oval(.72, .74, -.12, ring_ + 2, .72, 1.12), "mouth", .003, G["shout"], rim=.1); sheet(np.array([(.5, .40), (-.5, .40), (-.55, .19), (.55, .19)])[[0, 1, 2, 3]], "white", .008, G["shout"]); sheet(oval(.42, .24, -.62, points), "tongue", .008, G["shout"])
    if pick("grit"):
        o = np.array([(.95, .18), (.5, .30), (-.5, .30), (-.95, .18), (-.95, -.16), (-.5, -.30), (.5, -.30), (.95, -.16)]); sheet(o, "white", .005, G["grit"], rim=.1); line([(-.92, .0), (0, .02), (.92, .0)], .05, G["grit"], .05)
        for x in (-.5, 0, .5): line([(x, .28), (x, -.28)], .05, G["grit"], .045)
    if pick("wobble"): line(np.stack([np.linspace(-.8, .8, 11), .16 * np.sin(np.linspace(0, 3 * TAU / 2 * 1.4, 11))], 1), .1, G["wobble"], .10)
    if pick("sad"): line(np.stack([X * .7, -.34 * X * X + .14], 1), .1, G["sad"], .10)


def hand(s, c, size=1.0, fingers=3, curl=.012):
    """A hanging hand. s: +1 the left one (+x). The palm looks at the body, the thumb to the front."""
    c = A(*c); q = lambda x, y, z: c + A(x * s, y, z) * size
    palm = weld(egg(q(0, -.035, 0), A(.027, .048, .044) * size), roll(q(0, .03, 0), q(0, -.03, 0), .031 * size), k=.02); fs = []
    for i in range(fingers):
        z = (i - (fingers - 1) / 2) * .031; fs.append(rope([q(.003, -.062, z * .95), q(.002, -.100, z * 1.1), q(-curl, -.134 + abs(z) * .22, z * 1.18)], A(.0175, .0170, .0150) * size))
    thumb = rope([q(0, -.022, .026), q(-.004, -.050, .058), q(-.012, -.082, .068)], A(.019, .0185, .016) * size)
    return weld(weld(palm, *fs, k=.007), thumb, k=.012)


# ------------------------------------------------------------------ letters, cut from a slab with a knife

LETTERS = {
    "Y": (1.0, [[(0, 1), (.30, 1), (.5, .64), (.70, 1), (1, 1), (.65, .42), (.65, 0), (.35, 0), (.35, .42)][::-1]]),
    "A": (1.04, [[(0, 0), (.35, 1), (.69, 1), (1.04, 0), (.75, 0), (.69, .19), (.35, .19), (.29, 0)][::-1], [(.40, .40), (.64, .40), (.52, .80)]]),
    "M": (1.16, [[(0, 0), (0, 1), (.30, 1), (.58, .56), (.86, 1), (1.16, 1), (1.16, 0), (.87, 0), (.87, .54), (.66, .20), (.50, .20), (.29, .54), (.29, 0)][::-1]]),
    "L": (.80, [[(0, 1), (.30, 1), (.30, .26), (.80, .26), (.80, 0), (0, 0)][::-1]]),
}


def outline_field(loops, r=0.0):
    """Signed distance to flat outlines. Holes are loops too."""
    def f(p):
        d = np.full(len(p), 9.0); inside = np.zeros(len(p), bool)
        for loop in loops:
            for a, b in zip(loop, np.roll(loop, -1, 0)):
                e = b - a; t = np.clip(((p - a) @ e) / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(p - a - t[:, None] * e, axis=1)); hit = (a[1] <= p[:, 1]) != (b[1] <= p[:, 1])
                if b[1] != a[1]: inside ^= hit & (p[:, 0] < a[0] + (p[:, 1] - a[1]) / (b[1] - a[1]) * (e[0]))
        return np.where(inside, -d, d) - r
    return f


def name_on_back(st, word, cloth, y, width, height, slot, under, bone, raise_=.013, arc=.012, wonk=2.0, bold=.0025, edge=.014):
    """Raised letters on the back of a shirt. cloth: the field of the shirt. Seen from behind, the word runs to -x.
    under: slot of a dark band of clay around each letter, so that the word can be read from ten metres away."""
    gap = .15; total = sum(LETTERS[c][0] for c in word) + gap * (len(word) - 1); k = width / total; at = -total / 2; rng = np.random.RandomState(4)
    for i, c in enumerate(word):
        w, loops = LETTERS[c]; a = math.radians(rng.uniform(-wonk, wonk)); mid = at + w / 2; lift = arc * (1 - (2 * mid / total) ** 2); m = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]])
        L = [((np.array(l) - (w / 2, .5)) * (k, height)) @ m.T + (mid * k, y + lift) for l in loops]; at += w + gap
        for wide, up, name in ((bold + edge, raise_ * .42, under), (bold, raise_, slot)):
            G = [_offset(l, wide * (1 if n == 0 else -1)) for n, l in enumerate(L) if n == 0 or wide < .01]; F = outline_field(G, .0015)
            solid = lambda p, F=F, up=up: -smin(-F(np.column_stack([-p[:, 0], p[:, 1]])), np.minimum(up - cloth(p), cloth(p) + .010), .012)
            solid = both(solid, below(-.02, 2)); x0, x1 = -G[0][:, 0].max(), -G[0][:, 0].min(); y0, y1 = G[0][:, 1].min(), G[0][:, 1].max()
            hi = handmade(skin(solid, (x0 - .012, y0 - .012, -.24), (x1 + .012, y1 + .012, -.02), .0022), seed=i, size=.03, plane=.25, thumbs=1, thumb=.018, deep=.002, rough=.0008)
            st.lump(hi, _letter(G, cloth, up), name, bone=bone, cage=.008, dens=1.35 if name == slot else .8, far=.7)


def _offset(loop, r):
    """The outline, wider by r on all sides."""
    q = np.array(loop, float); s = 1 if _turn(q) > 0 else -1; a = q - np.roll(q, 1, 0); b = np.roll(q, -1, 0) - q; n = lambda e: np.column_stack([e[:, 1], -e[:, 0]]) / np.linalg.norm(e, axis=1)[:, None] * s
    m = n(a) + n(b); m /= np.maximum((m * m).sum(1), .7)[:, None] / 2; return q + m * abs(r) * np.sign(r)


def _letter(L, cloth, up):
    """Light mesh of a letter: a cap that follows the shirt, and a side wall with its own points, so that the edge stays crisp."""
    from mathutils import Vector, geometry
    # Long edges get points in between, so that they bend with the back.
    fine = lambda l: np.vstack([a + (b - a) * np.linspace(0, 1, max(1, int(np.linalg.norm(b - a) / .03)) + 1)[:-1, None] for a, b in zip(l, np.roll(l, -1, 0))])
    loops = [fine(l if (_turn(l) > 0) == (k == 0) else l[::-1]) for k, l in enumerate(L)]; o = np.vstack(loops); n = len(o); inside = outline_field(loops); edges, at = [], 0
    for l in loops: edges += [(at + i, at + (i + 1) % len(l)) for i in range(len(l))]; at += len(l)
    # Points inside keep long pieces on the round back.
    lo, hi = o.min(0), o.max(0); X, Y = np.meshgrid(np.arange(lo[0] + .012, hi[0], .026), np.arange(lo[1] + .012, hi[1], .034)); more = np.column_stack([X.ravel(), Y.ravel()]); more = more[inside(more) < -.006]
    flat, _, tri = geometry.delaunay_2d_cdt([Vector(q) for q in np.vstack([o, more])], edges, [], 0, 1e-6)[:3]; c = np.array([tuple(q) for q in flat]); m = len(c); f = []
    for t in tri:
        a, b, d = c[list(t)]
        if inside(((a + b + d) / 3)[None])[0] < 0: f.append(tuple(t) if np.cross(b - a, d - a) > 0 else tuple(t)[::-1])
    pos = lambda q, d: _on_back(cloth, np.column_stack([-q[:, 0], q[:, 1]]), d); v = np.vstack([pos(c, up * .92), pos(o, up * .92), pos(o, -.004)]); walls = [(i + m, i + m + n, j + m + n, j + m) for i, j in edges]
    g = Geo(v, f + walls); return g if normals(Geo(v, f))[:m].mean(0)[2] < 0 else g.flip()


def _turn(l): x, y = l[:, 0], l[:, 1]; return np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))


def _on_back(cloth, xy, d):
    p = np.column_stack([xy, np.full(len(xy), -.4)]); q = onto(cloth, p, (0, 0, 1), far=0)
    # A corner of a letter may stand out over the side of the body. It bends around it.
    lost = np.abs(cloth(q)) > .01; q[lost] = pull(cloth, np.column_stack([xy, np.full(len(xy), -.02)])[lost], 12, .05); n = slope(cloth, q); return q + n / np.linalg.norm(n, axis=1)[:, None] * d
