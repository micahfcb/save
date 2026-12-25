"""Small things of clay: ball, sprinkle bomb, star, puddle, the grabbing hand for the button, and the bits that effects throw around.
    python art/cast/things.py <picture folder> [gray|color|light|bake]

  ball   a real football: 12 dark five-sided and 20 pale six-sided pieces with pressed seams, radius 0.19 m
  bomb   a pink clay ball rolled in sprinkles, with a twisted wick, radius 0.17 m
  star   a thick star with round corners and a thumb print, 1 m wide
  splat  the puddle of a bomb, radius 1 m, thick wet edge
  arrow, dash   pieces of the aim line, 1 m long, lying on the ground
  rod, chunk, puff   the bits: a sprinkle, a torn crumb, a soft ball of dust. Size 1 m.
"""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")      # more threads only wait for each other
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from parts import *
from studio import Studio

OUT = sys.argv[1]; DO = [a for a in sys.argv[2:] if a in ("gray", "color", "light", "bake", "mesh")] or ["gray"]
G = (1 + 5 ** .5) / 2; TWELVE = np.array([v for a in (-1, 1) for b in (-G, G) for v in ((0, a, b), (a, b, 0), (b, 0, a))], float); TWELVE /= np.linalg.norm(TWELVE, axis=1)[:, None]


def ball_(st):
    r = .19; near = lambda d: np.sort(np.arccos(np.clip(d @ TWELVE.T, -1, 1)), 1)
    # A six-sided piece belongs to three five-sided neighbors. The seams between two of them lie where the second and third neighbor are equally far.
    def seams(g):
        d = g.v / np.linalg.norm(g.v, axis=1)[:, None]; n = near(d); five = np.abs(n[:, 0] - .345); six = np.where(n[:, 0] > .345, np.abs(n[:, 2] - n[:, 1]) * .55, 1); s = np.minimum(five, six); return push(g, -.0075 * np.exp(-(s / .030) ** 2) + .0012 * noise(g.v, 40, 2))
    st.lump(seams(handmade(ico(r, 6), seed=2, size=.05, plane=.22, thumbs=6, thumb=.022, deep=.0022, rough=.0006)), ico(r, 2), "white", cage=.012, dens=1.4, far=.4)
    for i, c in enumerate(TWELVE):
        t = TWELVE[np.argsort(-(TWELVE @ c))[1]]; u = t - c * (t @ c); u /= np.linalg.norm(u); w = np.cross(c, u)
        def cap(k, m, i=i, c=c, u=u, w=w):
            v = [c * (r + .004)]; f = []
            for j in range(1, m + 1):
                for q in range(5 * k): a = q / (5 * k) * TAU + math.pi / 5; edge = math.cos(math.pi / 5) / math.cos((a - math.pi / 5) % (TAU / 5) - math.pi / 5); s = .345 / math.cos(math.pi / 5) * .97 * edge * j / m; d = c * math.cos(s) + (u * math.cos(a - math.pi / 5) + w * math.sin(a - math.pi / 5)) * math.sin(s); v.append(d * (r + (.004 if j < m else -.002)))
            n = 5 * k; f += [(0, 1 + q, 1 + (q + 1) % n) for q in range(n)] + [(1 + (j - 1) * n + q, 1 + j * n + q, 1 + j * n + (q + 1) % n, 1 + (j - 1) * n + (q + 1) % n) for j in range(1, m) for q in range(n)]; return Geo(v, f)
        st.lump(handmade(cap(16, 8), seed=i, size=.03, plane=.25, thumbs=1, thumb=.02, deep=.0018, rough=.0006), cap(1, 2), "dark", cage=.006, dens=1.1, far=.5)


def bomb_(st):
    r = .17; st.lump(handmade(ico(r, 6), seed=5, size=.05, plane=.32, thumbs=6, thumb=.03, deep=.004), ico(r, 2), "accent", cage=.012, gloss=.55, far=.4); rng = np.random.RandomState(3)
    pts = []
    while len(pts) < 34:
        d = rng.normal(size=3); d /= np.linalg.norm(d)
        if all(d @ q < .88 for q in pts) and d[1] < .9: pts.append(d)
    for i, d in enumerate(pts): t = np.cross(d, rng.normal(size=3)); t /= np.linalg.norm(t); st.lump(None, sweep([d * r - t * .024, d * r + t * .024], .0105, 5, up=d), ("trim", "white", "cape", "lining", "third")[i % 5], gloss=.6, dens=.3, far=.4 if i % 2 else 0)
    path = lambda k: spline([(0, .155, 0), (.012, .20, .006), (-.004, .235, .012), (.022, .262, .008)], k); st.lump(handmade(sweep(path(40), .013, 16), size=.02, plane=.3), sweep(path(5), .013, 5), "white", cage=.006, far=.5)


def outline(points, r, steps): return fillet(points, r, steps, closed=True)
def slab_(o, h, rows, seams=False):
    """A flat thing with a round edge, lying in x, y and thick along z."""
    k = len(o); mid = o.mean(0); v = np.vstack([np.column_stack([mid + (o - mid) * q, np.full(k, z * h)]) for q, z in rows] + [[[*mid, rows[-1][1] * h]]]); f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(rows) - 1) for i in range(k)] + [((len(rows) - 1) * k + i, (len(rows) - 1) * k + (i + 1) % k, len(rows) * k) for i in range(k)]; return Geo(v, f)
FINE = [(.93, -1), (.975, -.75), (1.0, -.2), (1.0, .3), (.975, .75), (.93, .95), (.8, 1.0), (.6, 1.0), (.4, 1.0), (.2, 1.0)]; ROUGH = [(.95, -1), (1.0, 0), (.93, .92), (.6, 1.0)]


def star(st):
    """Five fingers of dough, pulled out of one lump and pressed a little flat."""
    f = None
    for i in range(5):
        a = i / 5 * TAU; arm = rope([(0, 0, 0), (math.sin(a) * .22, math.cos(a) * .22, 0), (math.sin(a) * .43, math.cos(a) * .43, 0)], [.20, .135, .062]); f = arm if f is None else weld(f, arm, k=.07)
    flat = lambda p: f(p * A(1, 1, 1.25)) / 1.25
    sculpt(st, flat, ((-.56, -.56, -.24), (.56, .56, .24)), 420, "trim", step=.008, coarse=.026, hand=dict(seed=8, size=.14, plane=.2, thumbs=10, thumb=.07, deep=.010, rough=.002), cage=.03, gloss=.5, far=.4)


def splat(st):
    a = np.arange(240) / 240 * TAU; r = lambda a: .93 + .055 * np.cos(a * 5 + 1) + .035 * np.cos(a * 9 + 2.2) + .03 * np.cos(a * 14)
    o = lambda k: np.stack([np.cos(q := np.arange(k) / k * TAU) * r(q), np.sin(q) * r(q)], 1); hi = slab_(o(300), .022, [(.985, -1), (1.0, .2), (.985, 1.2), (.95, 1.75), (.90, 1.9), (.84, 1.6), (.76, 1.1), (.6, .9), (.45, .95), (.3, .9), (.15, .9)]); hi = subdivide(hi, 1); hi = push(hi, fbm(hi.v, 5, 3, 4) * .012 * (np.linalg.norm(hi.v[:, :2], axis=1) < .82)); lo = slab_(o(40), .022, [(.99, -1), (.97, 1.5), (.88, 1.8), (.76, 1.1), (.4, .92)])
    st.lump(hi.rot("x", -90), lo.rot("x", -90), "accent", cage=.03, gloss=.85, dens=.55, far=.5)


def sign(st, points, name, r, h):
    p = np.array(points, float); hi = slab_(resample(np.vstack([q := outline(p, r, 8), q[:1]]), 201)[:-1], h, FINE); lo = slab_(outline(p, r, 1), h, ROUGH[1:]); st.lump(handmade(subdivide(hi, 1), seed=len(p), size=.10, plane=.3, thumbs=5, thumb=.06, deep=.008, rough=.0016).rot("x", -90), lo.rot("x", -90), "trim", cage=.025, gloss=.5, dens=.6, far=.6)


def bits(st):
    st.model("rod", (8, 0, 0)); st.lump(None, join(sweep([(0, -.36, 0), (0, .36, 0)], .15, 6, caps=False), lathe([(.15, .36), (.09, .47), (0, .5)][::1], 6).rot("y", 90), lathe([(0, -.5), (.09, -.47), (.15, -.36)], 6).rot("y", 90)), "main", dens=.15, far=1)
    st.model("chunk", (10, 0, 0)); c = ico(.5, 3); rng = np.random.RandomState(4)
    for _ in range(9): n = rng.normal(size=3); n /= np.linalg.norm(n); d = c.v @ n; c = Geo(c.v - np.outer(np.maximum(d - rng.uniform(.26, .38), 0), n), c.f)
    st.lump(handmade(subdivide(c, 1), seed=6, size=.15, plane=.3, rough=.006), light(c, 34), "main", cage=.06, dens=.4, far=.6)
    st.model("puff", (12, 0, 0)); p = ico(.5, 5); p = push(p, lambda v: .13 * noise(v, 2.6, 3) + .05 * noise(v, 6, 5)); st.lump(p, light(p, 170), "main", cage=.05, dens=.5, far=.42)


def hand_(st):
    """A grabbing hand, seen from the back, fingers spread and bent."""
    f = weld(egg((0, 0, 0), (.115, .130, .058)), roll((0, -.10, -.01), (0, -.26, -.03), .066, .058), k=.05); tips = []
    for x, a, l in ((-.082, -.42, .165), (-.028, -.12, .195), (.030, .14, .190), (.084, .42, .160)): d = A(math.sin(a), math.cos(a), 0); b = A(x, .085, .006); tips.append(rope([b, b + d * l * .55 + A(0, 0, .030), b + d * l * .92 + A(0, 0, -.004), b + d * l * 1.02 + A(0, 0, -.060)], [.043, .041, .038, .032]))
    thumb = rope([(.075, -.045, .008), (.170, -.005, .028), (.215, .070, .010), (.205, .115, -.035)], [.046, .043, .040, .033]); f = weld(weld(f, *tips, k=.016), thumb, k=.03); b = ((-.24, -.36, -.13), (.29, .34, .12))
    sculpt(st, f, b, 900, "skin", step=.0045, coarse=.010, hand=dict(seed=9, size=.055, plane=.25, thumbs=8, thumb=.034, deep=.0035, rough=.001), cage=.014, dens=1.0, far=.3)
    band = turned(spline([(.060, -.300), (.079, -.292), (.083, -.250), (.079, -.208), (.060, -.200)], 16), (0, 0, -.024)); sculpt(st, band, ((-.12, -.32, -.14), (.12, -.18, .10)), 200, "trim", step=.004, coarse=.011, hand=dict(size=.04, plane=.3), extra=lambda g: push(g, np.sin(np.arctan2(g.v[:, 0], g.v[:, 2] + .024) * 20) * .0026), cage=.012, far=.4)


COLORS = dict(white="#f3ead8", dark="#2b2733", accent="#ff8fbb", trim="#f8c42c", cape="#e23a4e", lining="#2f7de0", third="#35b8b0", skin="#c98f63", main="#e8e0d0")
ALL = {"ball": ball_, "bomb": bomb_, "star": star, "splat": splat, "hand": hand_}
if __name__ == "__main__":
    bake = "bake" in DO or "mesh" in DO; st = Studio("things", 512, slots(**COLORS))
    for i, (n, f) in enumerate(ALL.items()): st.model(n, (i * 1.2 if n != "splat" else 20, 0, 0)); st.bone("body", (0, 0, 0)); f(st)
    st.model("arrow", (24, 0, 0)); st.bone("body", (0, 0, 0)); sign(st, [(0, .50), (-.46, .02), (-.18, .02), (-.18, -.50), (.18, -.50), (.18, .02), (.46, .02)], "arrow", .06, .05)
    st.model("dash", (27, 0, 0)); st.bone("body", (0, 0, 0)); sign(st, [(.17, .5), (-.17, .5), (-.17, -.5), (.17, -.5)], "dash", .15, .05)
    bits(st)
    for n in ("rod", "chunk", "puff"): st.model(n, st.place[n]); st.bone("body", (0, 0, 0))
    say(st.triangles()); views = [(20, 15, (0, 0, 0), .5), (20, 15, (1.2, .04, 0), .55), (15, 10, (2.4, 0, 0), 1.2), (10, 10, (4.8, 0, 0), .8), (0, 50, (20, 0, 0), 2.3), (0, 50, (24, 0, 0), 1.3), (10, 20, (10, 0, 0), 1.2), (10, 20, (12, 0, 0), 1.2)]
    if "gray" in DO: st.picture(f"{OUT}/things-gray", views, gray=True)
    if "color" in DO: st.picture(f"{OUT}/things-color", views)
    if "light" in DO: st.picture(f"{OUT}/things-light", views, light=True)
    if "bake" in DO: st.bake()
    if bake: st.write()
