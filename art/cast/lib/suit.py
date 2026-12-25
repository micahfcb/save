"""What every boss who became a hero wears: a short cape with a star, a star on the chest, a mask for the bad days, and a crack."""
from parts import *


def row(a, b, n, r=0.0): return np.linspace(a, b, n)


def right_way(g, out):
    """The faces look along `out`, one direction for each point or one for all."""
    return g if (normals(g) * out).sum() > 0 else g.flip()


def star_outline(r, fat=.52, soft=0):
    a = np.arange(10) / 10 * TAU; k = np.where(np.arange(10) % 2 == 0, 1.0, fat); o = np.stack([np.sin(a) * k * r, np.cos(a) * k * r], 1); return fillet(np.vstack([o, o[:1]]), r * .16, 3)[:-1] if soft else o


def pillow(o, on, high, fine):
    """A flat cushion with the outline o. on(points, height) lays it on a surface."""
    k = len(o); mid = o.mean(0)[None]; rows = [(1.0, -.15), (.97, .75), (.82, 1.0), (.42, 1.05)] if fine else [(1.0, -.15), (.94, .9)]; v = np.vstack([on(mid + (o - mid) * q, high * h) for q, h in rows] + [on(mid, high * 1.05)]); m = len(rows)
    f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(m - 1) for i in range(k)] + [((m - 1) * k + i, (m - 1) * k + (i + 1) % k, m * k) for i in range(k)]; g = Geo(v, f)
    return right_way(g, on(mid, 1.0)[0] - on(mid, 0.0)[0])


def chest_star(st, field, c, r, bone, slot="trim", way=(0, 0, -1), high=.014, group=0):
    """A star pressed onto the body. way: from which side it is laid on."""
    d = A(*way); x = np.cross(d, A(0, 1, 0)); x /= np.linalg.norm(x); c = A(*c)
    def on(p, h): q = onto(field, c - d * .3 + p[:, :1] * x + p[:, 1:] * A(0, 1, 0), d, far=0); n = slope(field, q); return q + n / np.linalg.norm(n, axis=1)[:, None] * h
    st.lump(handmade(subdivide(pillow(star_outline(r, soft=1), on, high, True), 2), size=.03, plane=.25, rough=.0008), pillow(star_outline(r), on, high, False), slot, bone=bone, group=group, cage=.012, dens=1.1, aside=(0, 0, -2.2 * np.sign(d[2])), far=1)


def cape(st, top, low, wide, deep, spread=1.35, back=0.0, star=.13, folds=3, slots_=("cape", "lining", "trim"), at=(0, 0, 0)):
    """A short cape around the back. top, low: heights. wide, deep: half width and depth of the body there. The bones are cape1 and cape2. star: its radius."""
    o_ = A(*at); high = top - low
    def place(u, v):
        u, v = np.asarray(u, float), np.asarray(v, float); s = v ** .8; a = u * (spread - .30 * s); f = np.cos(u * math.pi * folds) * (.004 + .030 * v)
        return np.stack([np.sin(a) * (wide * (.92 + .30 * s) + f), top - high * v - .02 * np.abs(u) ** 2 * (1 - v) + .05 * np.abs(u) ** 3 * v, -np.cos(a) * (deep * (1.0 + .22 * s) + f) - .012 - back * s], -1) + o_
    def sheet(k, m, off, flip):
        U, V = np.meshgrid(np.linspace(-1, 1, k + 1), np.linspace(0, 1, m + 1)); f = [(j * (k + 1) + i, j * (k + 1) + i + 1, (j + 1) * (k + 1) + i + 1, (j + 1) * (k + 1) + i) for j in range(m) for i in range(k)]; g = Geo(place(U, V).reshape(-1, 3), f); n = normals(g); n = n if n[:, 2].mean() < 0 else -n; g = Geo(g.v + n * off, f); g = right_way(g, A(0, 0, -1)); return g.flip() if flip else g
    bones = lambda v: ("cape1", "cape2", smoothstep(top - high * .12, top - high * .75, v[:, 1] - o_[1])); press = lambda g, s: handmade(g, seed=s, size=.055, plane=.22, thumbs=6, thumb=.028, deep=.0026)
    for off, flip, slot, s in ((.008, False, slots_[0], 1), (-.008, True, slots_[1], 2)): st.lump(press(sheet(130, 90, off, flip), s), sheet(12, 5, off, flip), slot, bone=bones, cage=.014, dens=1.0 if s == 1 else .5, aside=(0, 0, -1.6 * s), far=.62)
    def edge(d): n = 60 if d else 6; return sweep(np.concatenate([place(-1 + 0 * row(0, 1, n), row(.03, 1, n)), place(row(-1, 1, n * 2)[1:-1], np.ones(n * 2 - 2)), place(1 + 0 * row(0, 1, n), row(1, .03, n))]), .013, 12 if d else 4, up=(0, 0, 1))
    st.lump(handmade(edge(True), size=.02, plane=.2, rough=.0008), edge(False), slots_[0], bone=bones, cage=.008, dens=.6, aside=(0, 0, -1.6), far=.7)
    # The star is laid on the cloth. In u it is as wide as in v it is high, in metres.
    def on(p, h):
        v_ = .50 - p[:, 1] / high; w = wide * (.92 + .30 * .57) * (spread - .30 * .57); q = place(p[:, 0] / w, v_) ; e = 1e-3; n = np.cross(place(p[:, 0] / w + e, v_) - q, place(p[:, 0] / w, v_ + e) - q); n /= np.linalg.norm(n, axis=1)[:, None]; n *= np.where(n[:, 2:] < 0, 1, -1); return q + n * (h + .009)
    st.lump(handmade(subdivide(pillow(star_outline(star, soft=1), on, .018, True), 2), size=.03, plane=.25, rough=.0008), pillow(star_outline(star), on, .018, False), slots_[2], bone=bones, cage=.012, dens=1.2, aside=(0, 0, -4.8), far=1)


def collar(st, field, y, r, bone, slot="cape", n=14, lean=0.0, front=None):
    """A roll around the neck that holds the cape. front: the clasp, a small button of this slot."""
    def line(k): t = np.arange(k) / k * TAU; d = np.stack([np.sin(t), 0 * t, np.cos(t)], 1); return onto(field, d * 1.2 + np.column_stack([0 * t, y + lean * np.cos(t), 0 * t]), -d, far=0)
    st.lump(handmade(loop(line(120), r, 14), size=.03, plane=.3, rough=.001), loop(line(n), r, 5), slot, bone=bone, cage=.010, dens=.7, far=.7)
    if front: p = line(4)[0] + A(0, 0, r * .8); st.lump(None, ico(r * 1.45, 1).move(*p), front, bone=bone, dens=.6, far=.6)


def loop(points, r, m):
    """A closed roll."""
    p = np.asarray(points); n = len(p); t = np.roll(p, -1, 0) - np.roll(p, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None]; c = p.mean(0); o = p - c; o -= t * (o * t).sum(1)[:, None]; o /= np.linalg.norm(o, axis=1)[:, None]; w = np.cross(t, o)
    v = [p[i] + (o[i] * math.cos(j / m * TAU) + w[i] * math.sin(j / m * TAU)) * r for i in range(n) for j in range(m)]; f = [(i * m + j, i * m + (j + 1) % m, (i + 1) % n * m + (j + 1) % m, (i + 1) % n * m + j) for i in range(n) for j in range(m)]
    return right_way(Geo(v, f, [(i * m, (i + 1) % n * m) for i in range(n)] + [(j, (j + 1) % m) for j in range(m)]), Geo(v, f).v - np.repeat(p, m, 0))


def mask(st, body, eyes, box, tris=190, thick=.016, slot="dark", bone="head", step=.0045):
    """A dark band around the head with two holes. eyes: (x, y, z, width, height) of each. box: the part of the space where the band is cut out."""
    y0 = min(e[1] - e[4] * 1.15 for e in eyes); y1 = max(e[1] + e[4] * 1.15 for e in eyes); band = both(grow(body, thick), lambda p: np.maximum(y0 - p[:, 1], p[:, 1] - y1), k=.014)
    for x, y, z, w, h in eyes: band = cut(band, egg((x, y, z), (w, h, .3)), k=.010)
    sculpt(st, band, box, tris, slot, step=step, coarse=step * 2.6, hand=dict(seed=9, size=.045, plane=.35, rough=.001), bone=bone, group=MASK, cage=.014, dens=.6, aside=(0, 0, 2.4), far=.6)


def crack(st, field, lines, bone, w=.012, out=.007, slot="mouth"):
    """Jagged dark lines after the first hit. lines: lists of points near the body."""
    for pts in lines:
        q = pull(field, A(*pts), 14, .05); n = slope(field, q); n /= np.linalg.norm(n, axis=1)[:, None]; t = np.gradient(q, axis=0); s = np.cross(n, t); s /= np.linalg.norm(s, axis=1)[:, None]; v = []
        for i in range(len(q)): k = w * (0 if i in (0, len(q) - 1) else (1.0, .55, .8)[i % 3]); v += [q[i] + n[i] * out - s[i] * k, q[i] + n[i] * (out + .001) + s[i] * k]
        st.lump(None, right_way(Geo(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(q) - 1)]), np.repeat(n, 2, 0)), slot, bone=bone, group=CRACK, dens=.3, far=1)


def arm(st, s, n, shoulder, up, down, thick, mitt=1.0, slot="main", glove="main", seed=20, knit=None):
    """An arm that hangs straight down, with a mitten. shoulder: x, y, z of the left one. thick: radius at the shoulder and at the wrist."""
    x, y, z = shoulder; P = [(x - .05, y + .01, z), (x, y - up * .5, z), (x + .004, y - up, z), (x + .006, y - up - down, z)]; R = np.interp(np.linspace(0, 1, 4), [0, 1], thick)
    st.bone("arm" + n, (s * x, y, z), "body"); st.bone("fore" + n, (s * x, y - up, z), "arm" + n); st.bone("hand" + n, (s * x, y - up - down, z), "fore" + n)
    way = lambda k: spline([(s * a, b, c) for a, b, c in P], k); rad = lambda k: np.interp(np.linspace(0, 1, k), np.linspace(0, 1, 4), R); g = sweep(way(80), rad(80), 60, up=(0, 0, 1))
    st.lump(push(g, knit(g.v)) if knit else handmade(g, seed=seed, size=.045, plane=.35, thumbs=4, thumb=.024, deep=.003), sweep(way(7), rad(7), 7, caps=False, up=(0, 0, 1)), slot, bone=two("arm" + n, "fore" + n, y - up + .05, y - up - .05), cage=.012, aside=(s * .8, 0, 0), far=.6)
    h = y - up - down - .045 * mitt; f = weld(egg((x + .006, h, z), A(.040, .064, .056) * mitt), rope([(x, h + .02 * mitt, z + .03 * mitt), (x - .006, h - .012 * mitt, z + .070 * mitt)], A(.024, .021) * mitt), k=.02); lo, hi = A(x - .09 * mitt, h - .10 * mitt, z - .09 * mitt), A(x + .09 * mitt, h + .10 * mitt, z + .12 * mitt); lo, hi = (lo, hi) if s > 0 else (A(-hi[0], lo[1], lo[2]), A(-lo[0], hi[1], hi[2]))
    F = f if s > 0 else (lambda p: f(p * A(-1, 1, 1))); g = skin(F, lo, hi, .0045); c = skin(F, lo, hi, .012); st.lump(push(g, knit(g.v)) if knit else handmade(g, seed=seed + 1, size=.04, plane=.3, thumbs=2, thumb=.02, deep=.002), light(c, 110), glove, smooth=c, bone="hand" + n, cage=.012, aside=(s * .8, 0, 0), far=.6)
