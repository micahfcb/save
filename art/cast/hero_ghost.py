"""The Ghost as a hero: the same sheet of pale clay, small and proud.
    python art/cast/hero_ghost.py <picture folder> [gray|color|light|bake|mesh]

 1. 1.4 m high, a big round head on a short bell. From behind: pale sheet, violet cape, one gold star, and the pinched tip that falls to one side.
 2. No feet. The hem is long enough to trail behind him in flight, and its inside is dark violet.
 3. The same beads and violet rings around the eyes as the boss, but round and awake, with brows that go up.
 4. Arms are sleeves pulled out of the sheet, with mittens large enough to hold a crook overhead.
"""
import os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from suit import *
from studio import Studio

OUT = sys.argv[1]; DO = [a for a in sys.argv[2:] if a in ("gray", "color", "light", "bake", "mesh")] or ["gray"]
SIDES = ((1, "L"), (-1, "R")); FLAT = .95
PROFILE = spline([(.405, .09), (.352, .24), (.305, .42), (.276, .60), (.262, .74), (.292, .88), (.332, 1.02), (.330, 1.15), (.272, 1.28), (.160, 1.365), (.050, 1.395), (.0, 1.398)], 80)
BODY = turned(PROFILE[::2], flat=FLAT)


def fold(a, t):
    """How far the sheet stands out at angle a. t: 0 at the hem, 1 at the top."""
    k = (1 - t) ** 1.7; w = np.cos(a * 7 + .5 + 1.1 * np.sin(a)) + .3 * np.cos(a * 11 + 2); front = np.exp(-(np.angle(np.exp(1j * a)) / .6) ** 2); return .125 * k * w * (1 - .5 * front)


def sheet(k, m, thin=0.0):
    a = np.arange(k) / k * TAU; ts = np.linspace(0, 1, m + 1) ** .95; s = np.linspace(0, 1, len(PROFILE)); v, f = [], []
    for t in ts:
        r, h = np.interp(t, s, PROFILE[:, 0]), np.interp(t, s, PROFILE[:, 1]); rr = np.maximum(r * (1 + fold(a, t)) - thin, 0); hem = (1 - t) ** 5 * .055 * np.cos(a * 7 + 3.4)
        if t >= 1: top = len(v); v.append((0, h - thin, 0)); break
        v += list(np.stack([np.sin(a) * rr, h + hem - thin * (t > .85), np.cos(a) * rr * FLAT], 1))
    for j in range(m):
        for i in range(k): i2 = (i + 1) % k; f.append((j * k + i, j * k + i2, (j + 1) * k + i2, (j + 1) * k + i) if j < m - 1 else (j * k + i, j * k + i2, top))
    return Geo(v, f, [(j * k + k // 2, (j + 1) * k + k // 2 if j < m - 1 else top) for j in range(m)])


def cup(k, m):
    """The inside, seen under the hem."""
    g = sheet(k, m, .030); keep = 4 * k; v = np.vstack([g.v[:keep], [[0, .40, 0]]]); f = [q[::-1] for q in g.f if max(q) < 2 * k] + [(k + (i + 1) % k, k + i, keep) for i in range(k)]; used = sorted({i for q in f for i in q}); m_ = {o: n for n, o in enumerate(used)}; return Geo(v[used], [tuple(m_[i] for i in q) for q in f])


def skin_(v):
    y = v[:, 1]; a = np.where(y > .60, "body", np.where(y > .30, "hem1", "hem1")); b = np.where(y > .60, "head", np.where(y > .30, "body", "hem2")); w = np.where(y > .60, smoothstep(.66, .92, y), np.where(y > .30, smoothstep(.32, .60, y), smoothstep(.30, .10, y))); return a, b, w


def ghost(st):
    st.bone("body", (0, .62, 0)); st.bone("head", (0, .82, 0), "body"); st.bone("hood1", (0, 1.34, 0), "head"); st.bone("hood2", (.02, 1.51, -.03), "hood1"); st.bone("hem1", (0, .44, 0), "body"); st.bone("hem2", (0, .24, 0), "hem1"); st.bone("cape1", (0, .80, -.26), "body"); st.bone("cape2", (0, .60, -.29), "cape1")
    ang = lambda g: np.arctan2(g.v[:, 0], g.v[:, 2])
    def worked(g):
        g = handmade(g, seed=300, size=.085, plane=.35, thumbs=20, thumb=.045, deep=.006, rough=.0013, keep=lambda v: .85 * smoothstep(.88, .98, v[:, 1]) * (v[:, 2] > .12)); v = g.v; t = np.clip(v[:, 1] / 1.40, 0, 1); a = ang(g)
        crease = -np.abs(np.sin(a * 10 + noise(v, 2.6, 4) * 3.0)) ** 6 * .011 * smoothstep(.62, .35, t); drag = np.sin(a * 44 + noise(v, 4.2, 8) * 4) * .0016; holes = sum(-.024 * np.exp(-(((v[:, 0] - s * .128) / .100) ** 2 + ((v[:, 1] - 1.085) / .118) ** 2) ** 2) * (v[:, 2] > .05) for s in (1, -1)); return push(g, crease + drag + holes)
    st.lump(worked(sheet(330, 210)), sheet(28, 12), "main", bone=skin_, cage=.045, dens=1.0, far=.62); st.lump(None, cup(28, 12), "lining", bone=skin_, dens=.25, far=.6)
    hem = lambda k, r, m: loop(sheet(k, 12).v[:k], r, m); st.lump(handmade(hem(240, .015, 12), size=.03, plane=.25, rough=.001), hem(28, .015, 4), "trim", bone=skin_, cage=.012, dens=.5, far=.5)
    P = spline([(.0, 1.32, 0), (.0, 1.46, -.02), (.05, 1.58, -.04), (.155, 1.60, -.06), (.215, 1.51, -.07)], 14); tip = rope(P, np.interp(np.linspace(0, 1, 14), [0, .3, .7, 1], [.150, .082, .056, .026])); b = ((-.18, 1.18, -.18), (.28, 1.68, .17)); g = skin(tip, *b, .005); st.lump(handmade(g, seed=303, size=.03, plane=.35, thumbs=3, thumb=.02, deep=.003), light(skin(tip, *b, .012), 90), "main", bone=lambda v: ("hood1", "hood2", smoothstep(1.44, 1.56, v[:, 1] + np.abs(v[:, 0]) * .6)), cage=.018, far=.6)
    for s, n in SIDES:
        big = 1.05 if s > 0 else .96; z = float(onto(BODY, A([s * .128, 1.085, 1.0]), (0, 0, -1), far=0)[0][2]); eye(st, (s * .128, 1.085, z - .036), (.092 * big, .112 * big, .066), "head", yaw=s * 14, n=16)
        ring_ = lambda k, m: loop(pull(grow(BODY, .003), np.stack([s * .128 + np.sin(q := np.arange(k) / k * TAU) * .104 * big, 1.085 + np.cos(q) * .124 * big, np.full(k, z)], 1), 10, .05), .0135, m); st.lump(handmade(ring_(90, 12), size=.025, plane=.3, rough=.0008), ring_(14, 4), "second", bone="head", cage=.009, dens=.5, far=.6)
        st.bone("brow" + n, (s * .13, 1.235, z), "head"); B = onto(BODY, np.array([(s * .055, 1.232, 1.), (s * .135, 1.262, 1.), (s * .222, 1.232, 1.)]), (0, 0, -1), far=0) + A(0, 0, .016); brow = lambda k, m: sweep(spline(B, k), np.interp(np.linspace(0, 1, k), [0, .5, 1], [.024, .031, .018]), m, up=(0, 0, 1)); st.lump(handmade(brow(50, 24), size=.03, plane=.35), brow(5, 5), "second", bone="brow" + n, cage=.012, dens=.7, far=.7)
        q = onto(BODY, A([s * .238, .955, 1.0]), (0, 0, -1), far=0); m_ = slope(BODY, q)[0]; g = ball(1, 9, 5); st.lump(None, Geo(g.v * A(.042, .032, .016) @ turn(0, np.degrees(np.arctan2(m_[0], m_[2])), 0).T + q[0], g.f), "accent", bone="head", dens=.5, far=.7)
        arm(st, s, n, (.300, .770, .02), .215, .185, (.078, .050), mitt=1.5, seed=310 + s * 3)
    mouth(st, grow(BODY, .010), (0, .925, .3), .125, "head", only=("smile", "grin", "oh", "shout", "wobble", "sad", "grit"), lips="second", far=.7, points=7, sides=4)
    chest_star(st, grow(BODY, .012), (0, .60, 0), .095, "body"); cape(st, .800, .330, .300, .290, back=.03, star=.135); collar(st, BODY, .795, .026, "body", front="trim")
    mask(st, BODY, [(s * .128, 1.085, .30, .100, .118) for s in (1, -1)], ((-.42, .90, -.42), (.42, 1.28, .44)), thick=.030)
    crack(st, grow(BODY, .012), [[(.16, .98, -.4), (.09, 1.05, -.4), (.13, 1.12, -.4), (.02, 1.18, -.4), (.06, 1.25, -.35), (-.03, 1.32, -.25)], [(-.20, .84, .4), (-.13, .80, .4), (-.16, .73, .4), (-.09, .68, .4), (-.13, .62, .4), (-.10, .54, .4)]], "head", w=.027)


COLORS = dict(main="#efe8dc", trim="#f6c02e", lining="#54407f", second="#3a2f52", accent="#f0a9a6", white="#fbf6ea", mouth="#3c1f3f", tongue="#d97a88", eye="#fbf7ec", dark="#241a36", cape="#6a4fc0")
if __name__ == "__main__":
    bake = "bake" in DO or "mesh" in DO; st = Studio("hero-ghost", 512, slots(**COLORS), prints=1.1); ghost(st); say(st.triangles()); views = [(20, 8), (90, 6), (180, 14), (215, 22)]
    for what in ("gray", "color", "light"):
        if what in DO: st.picture(f"{OUT}/hero-ghost-{what}", views, (0, .82, 0), 1.85, gray=what == "gray", light=what == "light", groups=(0, 9))
    if "bake" in DO: st.bake()
    if bake: st.write(quality=80)
