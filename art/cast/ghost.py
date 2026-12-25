"""The Ghost, boss of the painted town.
    python art/cast/ghost.py <picture folder> [gray|color|light|bake]

Want: to be alone in his painting. Flaw: he is ticklish and curious. Motion: a slow sway, then sudden and offended.
Checklist
 1. 2.9 m tall at size 1. One sheet of pale clay, rolled thin and pulled over nothing: the hem is open and one sees the inside.
 2. Deep long folds, never a smooth bell. The hem has uneven waves, 7 around, with two torn notches.
 3. A pinched tip on top that falls to one side, like the end of a dough ball.
 4. Big round beads in dark thumb holes. Heavy brows as rolls. Grumpy, never angry teeth.
 5. Little arms: sleeves pulled out of the sheet, with mitten ends. Too short for him, so he is funny.
 6. Two pressed rosy cheeks.
"""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")      # more threads only wait for each other
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from parts import *
from studio import Studio

OUT = sys.argv[1]; DO = [a for a in sys.argv[2:] if a in ("gray", "color", "light", "bake", "mesh")] or ["gray"]
PROFILE = spline([(1.02, .10), (.90, .42), (.76, .90), (.655, 1.40), (.610, 1.85), (.590, 2.18), (.500, 2.48), (.300, 2.67), (.100, 2.745), (.0, 2.755)], 80)
side = lambda f, s: f if s > 0 else (lambda p: f(p * A(-1, 1, 1)))


def fold(a, t):
    """How far the sheet stands out at angle a. t: 0 at the hem, 1 at the top."""
    k = (1 - t) ** 1.5; w = np.cos(a * 7 + .5 + 1.2 * np.sin(a)) + .35 * np.cos(a * 12 + 2); front = np.exp(-(np.angle(np.exp(1j * a)) / .55) ** 2)
    return (.115 * k + .020 * (t < .8) * (1 - t)) * w * (1 - .55 * front)


def sheet(k, m, thin=0.0, low=0.0):
    a = np.arange(k) / k * TAU; ts = low + (1 - low) * np.linspace(0, 1, m + 1) ** .88; y = PROFILE[:, 1]; v, f = [], []; s = np.linspace(0, 1, len(y))
    for t in ts:
        r, h = np.interp(t, s, PROFILE[:, 0]), np.interp(t, s, y); w = fold(a, t); rr = np.maximum(r * (1 + w) - thin, 0); hem = (1 - t) ** 5 * (.10 * np.cos(a * 7 + 3.4) + .16 * np.exp(-(np.angle(np.exp(1j * (a - 2.1))) / .16) ** 2) + .12 * np.exp(-(np.angle(np.exp(1j * (a + 1.7))) / .13) ** 2))
        if t >= 1: top = len(v); v.append((0, h - thin, 0)); break
        v += list(np.stack([np.sin(a) * rr, h + hem - thin * (t > .85), np.cos(a) * rr * .94], 1))
    for j in range(m):
        for i in range(k): i2 = (i + 1) % k; q = (j * k + i, j * k + i2, (j + 1) * k + i2, (j + 1) * k + i) if j < m - 1 else (j * k + i, j * k + i2, top); f.append(q)
    return Geo(v, f, [(j * k + k // 2, (j + 1) * k + k // 2 if j < m - 1 else top) for j in range(m)])


def ghost(st):
    st.bone("base", (0, .45, 0)); st.bone("mid", (0, 1.05, 0), "base"); st.bone("head", (0, 1.75, 0), "mid"); st.bone("tip", (.02, 2.66, 0), "head")
    for s, n in ((1, "L"), (-1, "R")): st.bone("arm" + n, (s * .60, 1.52, .10), "mid"); st.bone("fore" + n, (s * .86, 1.46, .20), "arm" + n); st.bone("brow" + n, (s * .20, 2.33, .52), "head")
    def skin_(v): y = v[:, 1]; return np.where(y > 1.05, "mid", "base"), np.where(y > 1.05, "head", "mid"), np.where(y > 1.05, smoothstep(1.15, 1.80, y), smoothstep(.35, 1.05, y))
    a_ = lambda g: np.arctan2(g.v[:, 0], g.v[:, 2])
    def worked(g):
        g = handmade(g, seed=300, size=.16, plane=.35, thumbs=26, thumb=.085, deep=.011, rough=.0022, keep=lambda v: .85 * smoothstep(1.75, 1.95, v[:, 1]) * (v[:, 2] > .25)); v = g.v; t = np.clip(v[:, 1] / 2.75, 0, 1); a = a_(g)
        crease = -np.abs(np.sin(a * 11 + noise(v, 1.4, 4) * 3.0)) ** 6 * .020 * smoothstep(.72, .45, t); drag = np.sin(a * 46 + noise(v, 2.2, 8) * 4) * .0030; holes = sum(-.055 * np.exp(-(((v[:, 0] - s * .225) / .190) ** 2 + ((v[:, 1] - 2.10) / .220) ** 2) ** 2) * (v[:, 2] > .1) for s in (1, -1)); cheeks = sum(-.022 * np.exp(-(((v[:, 0] - s * .405) / .075) ** 2 + ((v[:, 1] - 1.80) / .060) ** 2) ** 2) * (v[:, 2] > .1) for s in (1, -1))
        return push(g, crease + drag + holes + cheeks)
    light_ = sheet(42, 13); st.lump(worked(sheet(420, 260)), light_, "main", bone=skin_, cage=.075, dens=1.0, smooth=None, far=.42)
    st.lump(None, _cup(42), "lining", bone=skin_, dens=.25, far=.5)
    rim = lambda k, r, m: _ring(sheet(k, 13), k, r, m); st.lump(handmade(rim(300, .028, 12), size=.05, plane=.25, rough=.0016), rim(42, .028, 4), "trim", bone=skin_, cage=.018, dens=.6, far=.45)
    tip = rope(spline([(.0, 2.64, 0), (.02, 2.80, -.01), (.10, 2.90, -.03), (.21, 2.87, -.05), (.25, 2.79, -.05)], 14), np.interp(np.linspace(0, 1, 14), [0, .3, .7, 1], [.17, .085, .052, .020])); g = skin(tip, (-.2, 2.45, -.22), (.32, 2.97, .2), .009); st.lump(push(handmade(g, seed=303, size=.05, plane=.35, thumbs=4, thumb=.035, deep=.006), lambda v: np.sin(v[:, 1] * 60 + v[:, 0] * 40) * .004), light(skin(tip, (-.2, 2.45, -.22), (.32, 2.97, .2), .02), 90), "main", bone=lambda v: ("head", "tip", smoothstep(2.60, 2.78, v[:, 1])), cage=.03, far=.4)
    face = turned(PROFILE[::3], flat=.94)
    for s, n in ((1, "L"), (-1, "R")):
        big = 1.06 if s > 0 else .94; eye(st, (s * .225, 2.10, .455), (.165 * big, .195 * big, .120), "head", yaw=s * 14, n=22)
        o = np.arange(40) / 40 * TAU; loop = lambda k, m: _roll(pull(grow(face, .004), np.stack([s * .225 + np.sin(q := np.arange(k) / k * TAU) * .186 * big, 2.10 + np.cos(q) * .216 * big, np.full(k, .52)], 1), 10, .05), .027, m); st.lump(handmade(loop(100, 12), size=.04, plane=.3, rough=.0014), loop(18, 4), "dark", bone="head", cage=.014, dens=.5, far=.4)
        brow = rope(onto(face, np.array([(.050, 2.355, 1.), (.215, 2.415, 1.), (.390, 2.360, 1.)]), (0, 0, -1), far=0) + A(0, 0, .030), [.058, .074, .044]); sculpt(st, side(brow, s), ((min(-s * .03, s * .47), 2.24, .20), (max(-s * .03, s * .47), 2.53, .70)), 60, "dark", step=.007, coarse=.02, hand=dict(seed=305 + s, size=.05, plane=.35, rough=.0016), bone="brow" + n, cage=.018, dens=.8, far=.5)
        st.lump(None, _spot(face, (s * .425, 1.80), .072, .006), "accent", bone="head", dens=.5, far=.7)
        arm = rope(spline([(.50, 1.60, .06), (.68, 1.52, .13), (.84, 1.46, .20), (.99, 1.48, .28)], 12), np.interp(np.linspace(0, 1, 12), [0, .35, .7, 1], [.190, .115, .085, .098])); arm = weld(arm, rope([(.97, 1.50, .24), (.99, 1.60, .27)], [.055, .042]), k=.05); arm = weld(arm, rope([(.80, 1.42, .18), (.76, 1.28, .16)], [.075, .012]), k=.07)
        box_ = lambda st_: ((min(s * .30, s * 1.16), 1.22, -.16), (max(s * .30, s * 1.16), 1.82, .44)); g = skin(side(arm, s), *box_(0), .010); st.lump(push(handmade(g, seed=310 + s, size=.08, plane=.35, thumbs=6, thumb=.045, deep=.007), lambda v: np.sin(np.abs(v[:, 0]) * 42 + v[:, 1] * 20) * .005 * smoothstep(.95, .7, np.abs(v[:, 0]))), light(skin(side(arm, s), *box_(0), .022), 190), "main", bone=lambda v, n=n: ("arm" + n, "fore" + n, smoothstep(.76, .92, np.abs(v[:, 0]))), cage=.035, aside=(s * 1.2, 0, 0), far=.36)
    mouth(st, grow(face, .022), (0, 1.71, .55), .235, "head", lips="dark", far=.6)
    st.lump(None, bevel(box(.088, .098, .03), .015, 1).move(.071, 1.806, .612), "white", bone="head", group=MOUTHS["oh"], dens=.4, far=0)


def _cup(k):
    """The inside, seen under the hem."""
    g = sheet(k, 13, .085); keep = 5 * k; v = np.vstack([g.v[:keep], [[0, .62, 0]]]); f = [q[::-1] for q in g.f if max(q) < 2 * k] + [((k + (i + 1) % k), k + i, keep) for i in range(k)]; used = sorted({i for q in f for i in q}); m = {o: n for n, o in enumerate(used)}; return Geo(v[used], [tuple(m[i] for i in q) for q in f])


def _ring(g, k, r, m): return _roll(g.v[:k], r, m)


def _roll(p, r, m):
    n = len(p); t = np.roll(p, -1, 0) - np.roll(p, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None]; c = p.mean(0); o = p - c; o -= t * (o * t).sum(1)[:, None]; o /= np.linalg.norm(o, axis=1)[:, None]; w = np.cross(t, o); v = [p[i] + (o[i] * math.cos(j / m * TAU) + w[i] * math.sin(j / m * TAU)) * r for i in range(n) for j in range(m)]; f = [(i * m + j, i * m + (j + 1) % m, (i + 1) % n * m + (j + 1) % m, (i + 1) % n * m + j) for i in range(n) for j in range(m)]
    g = Geo(v, f, [(i * m, (i + 1) % n * m) for i in range(n)] + [(j, (j + 1) % m) for j in range(m)]); return g if (normals(g) * (g.v - np.repeat(p, m, 0))).sum() > 0 else g.flip()


def _spot(field, c, r, out):
    a = np.arange(12) / 12 * TAU; rows = [onto(field, np.stack([c[0] + np.cos(a) * r * q, c[1] + np.sin(a) * r * q * .8, np.full(12, 1.0)], 1), (0, 0, -1), far=0) + A(0, 0, d) for q, d in ((1.0, out * .3), (.7, out))]; mid = onto(field, np.array([[c[0], c[1], 1.0]]), (0, 0, -1), far=0) + A(0, 0, out)
    return Geo(np.vstack(rows + [mid]), [(i, (i + 1) % 12, 12 + (i + 1) % 12, 12 + i) for i in range(12)] + [(12 + i, 12 + (i + 1) % 12, 24) for i in range(12)])


COLORS = dict(main="#efe8dc", trim="#e2d8cf", lining="#6d6290", dark="#3a2f52", accent="#f0b3ac", white="#fbf6ea", mouth="#3c1f3f", tongue="#d97a88", eye="#fbf7ec")
if __name__ == "__main__":
    bake = "bake" in DO or "mesh" in DO; st = Studio("ghost", 1024 if bake else 512, slots(**COLORS), prints=2.2); ghost(st); say(st.triangles()); at, views = (0, 1.45, 0), [(20, 6), (90, 6), (180, 10), (0, -18)]
    if "gray" in DO: st.picture(f"{OUT}/ghost-gray", views, at, 3.3, gray=True)
    if "color" in DO: st.picture(f"{OUT}/ghost-color", views, at, 3.3)
    if "light" in DO: st.picture(f"{OUT}/ghost-light", views, at, 3.3, light=True)
    if "bake" in DO: st.bake()
    if bake: st.write()
