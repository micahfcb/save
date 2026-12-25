"""The Sock Monster, boss of the felt world: one giant lost sock that stands on its cuff. The foot is the head, the toe is the mouth.
    python art/cast/sock.py <picture folder> [gray|color|light|bake|mesh]

Want: to eat round things, because a ball fits into him like a foot. Flaw: he swallows first and tastes later.
Checklist
 1. Outline a child can draw: a long sock with a bend, two buttons, one big mouth. 4.9 m high, the leg is 1.2 m thick, the head 1.6 m wide and 2.4 m long.
 2. No arms, no legs, no straight line. The leg bends at five places. He slides and hops on his ribbed cuff.
 3. Giant knitting: stitches 10 cm wide, 44 around. Stripes follow the rows, so their edges are little teeth. Heel, toe and cuff are indigo. The gold wool can turn green when he feels sick.
 4. The heel is the back of his head, with a darned hole. Loose threads stand up there like hair, and one drags behind him.
 5. Two buttons that do not match: one large with four holes, one small with two. They sit on dark felt. Felt lids and yarn brows give the mood.
 6. The mouth is lined with pink felt. No teeth. The tongue is a long strip of felt.
"""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from parts import *
from geo import box as box_
from studio import MODELS, Studio, dilate, save_webp
from robot import DO, OUT, bare, hexa, raster, spun, tag

SIDES = ((1, "L"), (-1, "R"))
EYES = {"L": (.405, 4.50, .98, .385), "R": (-.385, 4.43, 1.02, .295)}       # x, y, z, radius

# ------------------------------------------------------------------ the sock: one line from the cuff to the toe

# The head is described level, and modeled turned up by RISE. So the wool under the chin is open in the rest pose and has room for its stitches. The poses bow it again.
RISE, PIVOT = math.radians(34), A(0, 3.36, .0)
def tilted(v, a): q = np.asarray(v, float).reshape(-1, 3) - PIVOT; c, s = math.cos(a), math.sin(a); return np.column_stack([q[:, 0], q[:, 1] * c + q[:, 2] * s, q[:, 2] * c - q[:, 1] * s]) + PIVOT
def up(v): return tilted(v, RISE)
def level(v): return tilted(v, -RISE)
def lift(g): return Geo(up(g.v), g.f, g.seams)
def bone_up(p): return up(p)[0]

KEYS = [(0, 0), (.7, -.10), (1.5, -.26), (2.3, -.32), (2.90, -.22)] + [tuple(up((0, y, z))[0][1:]) for y, z in ((3.40, .22), (3.46, .60), (3.46, 1.0), (3.44, 1.30))]; THICK = [.74, .645, .60, .575, .61, .70, .77, .80, .70]
LINE = spline([(0, y, z) for y, z in KEYS], 40); WAY = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(LINE, axis=0), axis=1))])
_at = [WAY[np.argmin(np.linalg.norm(LINE - A(0, *k), axis=1))] for k in KEYS]; ROUND = np.interp(WAY, _at, THICK)
HINGE = A(0, 3.36, .30); GAPE = math.radians(15)      # the mouth is modeled half open


def wedge(p):
    """The open mouth: below 0 inside the gap."""
    p = level(p); y, z = p[:, 1] - HINGE[1], p[:, 2] - HINGE[2]; return np.abs(y) * math.cos(GAPE) - z * math.sin(GAPE)


TUBE = rope(LINE, ROUND); HEEL = lambda p: egg((0, 3.62, -.34), (.60, .60, .54))(level(p))
# Two knobs of wool carry the eyes, so that a button never hangs in the air.
KNOBS = lambda p: np.minimum(*(egg((x, y - .06, z - .27), (r + .05, r + .08, .27))(level(p)) for x, y, z, r in EYES.values()))
WHOLE = both(weld(weld(TUBE, HEEL, egg((0, .22, .0), (.86, .24, .84)), k=.22), KNOBS, k=.14), above(0), .05)
SOCK = cut(WHOLE, wedge, .10)

STITCH, ROW, AROUND = .100, .085, 44


def along(p):
    """Where a point lies on the sock: metres from the cuff, and turns around it, 0 in front of the leg and below the foot."""
    best = np.full(len(p), 9.0); s = np.zeros(len(p)); turns = np.zeros(len(p)); d = np.gradient(LINE, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
    for i in range(len(LINE) - 1):
        a, b = LINE[i], LINE[i + 1]; e = b - a; L = np.linalg.norm(e); t = (p - a) @ e / (L * L); c = np.clip(t, 0, 1); q = p - a - c[:, None] * e; k = np.linalg.norm(q, axis=1); m = k < best
        if not m.any(): continue
        f = d[i] + (d[i + 1] - d[i]) * c[:, None]; up = np.column_stack([np.zeros(len(p)), -f[:, 2], f[:, 1]]); u = np.where(i == len(LINE) - 2, np.maximum(c, t), c)
        best[m] = k[m]; s[m] = (WAY[i] + u * L)[m]; turns[m] = (np.arctan2(q[:, 0], (q * up).sum(1)) / TAU)[m]
    return s, turns


def knit(p):
    """Height of the stitches, 0 to 1, and the row that each point belongs to. Every stitch is a V of two short strands."""
    s, u = along(p); x = u * AROUND; x = x - np.round(x); r = s / ROW - np.abs(x) * 1.5; t = r - np.floor(r); return np.sqrt(np.clip(np.sin(np.pi * t), 0, 1)) * np.clip(np.sin(np.pi * np.clip(np.abs(x) * 2, 0, 1)), 0, 1) ** .55, np.floor(r) * ROW, s, u


CUFF, TOE = .62, WAY[-1] + .02
def ribs(u): return np.cos(u * AROUND / 2 * TAU / 2)
def lined(p): return (wedge(p) < .05) & (np.abs(WHOLE(p)) > .035)


def sock_skin(v):
    """Bones from the cuff to the head, then the two halves of the mouth."""
    s, _ = along(v); names = ["root"] + [f"b{i}" for i in range(1, 6)] + ["head"]; at = np.array([0.0] + JOINTS); a = np.full(len(v), "root", object); b = a.copy(); w = np.zeros(len(v))
    for i in range(len(names) - 1):
        lo, hi = (at[i] + at[i + 1]) / 2 if i else 0, (at[i + 1] + (at[i + 2] if i + 2 < len(at) else at[i + 1] + .5)) / 2; m = (s >= lo) & (s < hi) if i + 2 < len(at) else s >= lo; a[m] = names[i]; b[m] = names[i + 1]; w[m] = smoothstep(lo, hi, s[m])
    q = level(v); near = WAY[np.argmin(np.linalg.norm(LINE - up(HINGE), axis=1))] - .05; m = s > near; a[m] = "head"; b[m] = np.where(q[m, 1] < HINGE[1], "jaw", "snout"); w[m] = np.maximum(smoothstep(near, near + .62, s[m]), smoothstep(4.10, 4.26, q[m, 1]) * (q[m, 2] > .45)); return a, b, w


JOINTS = [WAY[np.argmin(np.abs(LINE[:, 1] - y))] for y in (.45, 1.05, 1.65, 2.25, 2.80, 3.36)]


def sock(st):
    b = st.bone; b("root", (0, 0, 0)); above_ = "root"
    for i, s in enumerate(JOINTS): n = f"b{i + 1}" if i < 5 else "head"; b(n, [np.interp(s, WAY, LINE[:, k]) for k in range(3)], above_); above_ = n
    b("jaw", bone_up(HINGE), "head"); b("snout", bone_up(HINGE + A(0, .05, 0)), "head"); b("tongue1", bone_up((0, 3.36, .55)), "jaw"); b("tongue2", bone_up((0, 3.21, 1.12)), "tongue1"); b("tongue3", bone_up((0, 3.10, 1.55)), "tongue2"); b("tuft", bone_up((0, 4.08, -.50)), "head"); b("thread", (-.55, .25, -.55), "root"); b("hat", bone_up(HAT), "head"); b("slider", up(lip(1.02, 1, .10)[0])[0], "snout")
    for s, n in SIDES: x, y, z, r = EYES[n]; b("eye" + n, bone_up((x, y, z)), "snout"); b("lid" + n, bone_up((x, y + r + .05, z + .10)), "eye" + n); b("brow" + n, bone_up((x, y + r + .06, z + .16)), "eye" + n)

    box_ = ((-1.1, -.05, -1.45), (1.1, 5.6, 2.25)); base = skin(SOCK, *box_, .034); fine = subdivide(base, 2); fine = Geo(pull(SOCK, fine.v, 1), fine.f)
    h, _, s, u = knit(fine.v); inside = lined(fine.v); rib = 1 - smoothstep(CUFF - .02, CUFF + .02, s)
    high = h * .030 + rib * (.030 * ribs(u) + .035) - .030 * np.exp(-((s - CUFF - .02) / .03) ** 2); felt = noise(fine.v, 9, 3) * .008 + noise(fine.v, 30, 4) * .003; high = np.where(inside, felt, high) + noise(fine.v, 1.4, 5) * .02
    q = darn(fine.v); high = np.where(q[0] > 0, .018 + q[1] * .022, high); c = skin(SOCK, *box_, .07); st.lump(push(fine, high), light(c, 7000), "main", smooth=c, bone=sock_skin, cage=.09, dens=1.0, far=.46); tag(st, "wool")

    # The tongue: a strip of felt, thick at the end.
    T = spline([(0, 3.43, .46), (0, 3.35, .80), (0, 3.265, 1.15), (0, 3.17, 1.50), (0, 3.08, 1.86)], 14); f = rope(T, np.interp(np.linspace(0, 1, 14), [0, .5, .85, 1], [.20, .25, .29, .24])); flat = lambda p: f(np.column_stack([p[:, 0], np.interp(p[:, 2], T[:, 2], T[:, 1]) + (p[:, 1] - np.interp(p[:, 2], T[:, 2], T[:, 1])) * 3.6, p[:, 2]])) * .4
    g = skin(flat, (-.5, 2.8, .1), (.5, 3.7, 2.3), .014); g = push(g, noise(g.v, 10, 6) * .006 - .022 * np.exp(-(g.v[:, 0] / .022) ** 2)); c = skin(flat, (-.5, 2.8, .1), (.5, 3.7, 2.3), .035)
    st.lump(lift(g), lift(light(c, 420)), "tongue", smooth=lift(c), bone=licked, cage=.03, dens=.8, far=.5, aside=(2.6, 0, 0)); tag(st, "tongue")

    for s, n in SIDES:
        x, y, z, r = EYES[n]; tilt = lambda g, x=x, y=y, z=z: lift(g.rot("x", 90).rot("x", -9).move(x, y, z))
        # Dark felt, cut by hand, then the button with a rolled rim.
        spun(st, [(0, -.11), (r * .5, -.10), (r + .085, -.05), (r + .10, .0), (r + .08, .035), (0, .04)], 22, "dark", "black", tilt, seed=5, deep=.012, bone="eye" + n, dens=.7, far=.5)
        holes = [(k * .14 * r / .36, j * .14 * r / .36) for k in (-1, 1) for j in (-1, 1)] if n == "L" else [(0, -.085), (0, .085)]
        plate = turned([(r * .94, .04), (r, .07), (r, .12), (r * .90, .155), (r * .78, .145), (r * .70, .115), (.01, .112)])
        for hx, hz in holes: plate = cut(plate, roll((hx, -.1, hz), (hx, .3, hz), .048 * r / .32), .012)
        put = lambda g, t=tilt: t(g); lo, hi = (-r - .03, .0, -r - .03), (r + .03, .2, r + .03); g = skin(plate, lo, hi, .0085); st.lump(put(g), put(bare(lathe([(r * .94, .04), (r, .07), (r, .12), (r * .90, .155), (r * .78, .145), (r * .70, .115), (0, .112)], 24))), "accent" if n == "L" else "white", bone="eye" + n, cage=.03, dens=1.5, far=.6); tag(st, "button" + n)
        # Yarn through the holes.
        pairs = [(holes[0], holes[1]), (holes[2], holes[3])] if n == "L" else [(holes[0], holes[1])]
        for (a, c_), (d, e) in pairs: P = spline([(a, .06, c_), (a, .135, c_ * .7), (d, .135, e * .7), (d, .06, e)], 7); st.lump(None, tilt(bare(sweep(P, .036, 6))), "dark", bone="eye" + n, dens=.6, far=.6); tag(st, "yarn")
        # Lid: a half circle of felt that hangs from the upper edge. The game makes it longer or shorter.
        R = r + .06; half = both(turned([(R, .17), (R, .195), (R * .8, .215), (.01, .225)]), lambda p: p[:, 2] - .0, .012); lo, hi = (-R - .05, .12, -R - .05), (R + .05, .30, .08); g = skin(half, lo, hi, .011); c = skin(half, lo, hi, .028)
        st.lump(tilt(push(g, noise(g.v, 14, 8) * .005)), tilt(light(c, 90)), "second", smooth=tilt(c), bone="lid" + n, cage=.03, dens=.7, far=.6); tag(st, "lid")
        w = r * 1.05; P = spline([(x - w, y + r + .07, z + .10), (x - w * .4, y + r + .15, z + .20), (x + w * .4, y + r + .15, z + .20), (x + w, y + r + .07, z + .10)], 40); twist = .070 * (1 + .13 * np.sin(np.linspace(0, 40, 40))); st.lump(lift(bare(sweep(P, twist, 14))), lift(bare(sweep(P[::5], .070, 6))), "trim", bone="brow" + n, cage=.03, dens=.8, far=.6); tag(st, "brow")
        # Each brow is sewn on with two threads. They get longer when it goes up.
        for k in (-.62, .62): a, d = A(x + k * w, y + r + .13, z + .14), A(x + k * w * .92, y + r - .12, z - .16); st.lump(None, lift(bare(sweep(spline([a, (a + d) / 2 + A(0, .035, .02), d], 5), .024, 5))), "third", bone=lambda v, n=n, y=y, r=r: ("snout", "brow" + n, smoothstep(y + r - .06, y + r + .08, level(v)[:, 1])), dens=.5, far=1); tag(st, "yarn2")

    # Loose threads: a tuft where the heel ends, and one that he drags behind him.
    rng = np.random.RandomState(3)
    for i, a in enumerate(np.linspace(-1.1, 1.1, 5)):
        L = .55 + .16 * ((i * 2) % 3); base_ = A(.10 * a, 4.10 - .05 * abs(a), -.50); P = spline([base_ - A(0, .15, 0), base_ + A(.10 * a, L * .45, -.05), base_ + A(.38 * a, L * .85, -.16 + .05 * i), base_ + A(.62 * a, L * .80, -.10), base_ + A(.66 * a, L * .58, -.05)], 34); st.lump(lift(bare(sweep(P, .040 * (1 + .14 * np.sin(np.linspace(0, 44, 34))), 12))), lift(bare(sweep(P[::3], .040, 5))), "hair", bone="tuft", cage=.02, dens=.6, far=.5); tag(st, "yarn2")
    P = spline([(-.52, .34, -.50), (-.80, .20, -.75), (-1.02, .05, -.95), (-1.30, .045, -.80), (-1.42, .045, -1.10), (-1.12, .045, -1.28), (-.98, .045, -1.05), (-1.36, .06, -.98), (-1.72, .045, -1.2)], 60); st.lump(bare(sweep(P, .040 * (1 + .14 * np.sin(np.linspace(0, 80, 60))), 12)), bare(sweep(P[::2], .040, 5)), "hair", bone="thread", cage=.02, dens=.6, far=.5); tag(st, "yarn2")
    patch(st); worn(st); zipper(st); thimble(st)


def licked(v): z = level(v)[:, 2]; return np.where(z < 1.1, "tongue1", "tongue2"), np.where(z < 1.1, "tongue2", "tongue3"), np.where(z < 1.1, smoothstep(.7, 1.1, z) * .999, smoothstep(1.1, 1.6, z))


DARN = A(.10, 3.86, -.72)
def darn(p):
    """The mended hole at the heel: threads over and under. Gives where it is and how high each thread lies."""
    p = level(p)
    n = A(.05, .55, -.83); n /= np.linalg.norm(n); a = np.cross(n, A(0, 1, 0)); a /= np.linalg.norm(a); b = np.cross(n, a); q = p - DARN; x, y = q @ a, q @ b; on = (np.hypot(x / 1.0, y / .85) < .33 + .02 * np.sin(np.arctan2(y, x) * 7)) & (q @ n > -.35); k = .062; i, j = np.floor(x / k), np.floor(y / k); over = (i + j) % 2; hx, hy = np.sin(np.pi * (x / k - i)), np.sin(np.pi * (y / k - j)); return on.astype(float), np.where(over > 0, hx ** .6 * (.6 + .4 * hy), hy ** .6 * (.6 + .4 * hx)), over


def patch(st):
    """Stage 2: a square of felt on the belly, held by six long stitches."""
    from field import onto
    def sheet(n, up, wave):
        X, Y = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); X, Y = X.ravel(), Y.ravel(); a = .16; p = np.column_stack([-.08 + (X * math.cos(a) - Y * math.sin(a)) * .27, 1.42 + (X * math.sin(a) + Y * math.cos(a)) * .25, np.full(len(X), 1.5)]); q = onto(SOCK, p, (0, 0, -1), far=0, n=70); m = slope(SOCK, q); m /= np.linalg.norm(m, axis=1)[:, None]; e = np.maximum(np.abs(X), np.abs(Y)); g = Geo(q + m * (up * (e < .99) - .02 * (e >= .99) + wave * noise(q, 12, 9))[:, None], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)]); return g if (normals(g) * m).sum() > 0 else g.flip()
    st.lump(sheet(50, .062, .006), sheet(7, .062, 0), "third", bone=lambda v: sock_skin(v), group=LOOK_A, cage=.05, dens=.8, far=.7, aside=(-2.8, 0, 0)); tag(st, "patch")


WEAVE = []
def worn(st):
    """Stage 3: he comes apart. An open seam with stuffing and a safety pin on the leg, a second woven patch and three crossed stitches on the face."""
    from field import onto
    def sheet_on(f, c, way):
        """A flat sheet that looks along `way`, pressed onto the sock. Gives a function of right and up in metres: the points and the way out."""
        d = A(*way) / np.linalg.norm(way); right = np.cross(d, A(0, 1, 0)); right /= np.linalg.norm(right); high = np.cross(right, d)
        def at(x, y): x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); q = onto(f, A(*c) - d * .8 + x.reshape(-1, 1) * right + y.reshape(-1, 1) * high, tuple(d), far=0, n=70); m = slope(f, q); return q, m / np.linalg.norm(m, axis=1)[:, None]
        return at
    kw = dict(group=LOOK_B, cage=.04, bone=lambda v: sock_skin(v)); leg = sheet_on(TUBE, (0, 1.74, -.28), (-.42, 0, -.9))
    # The seam: a long eye, a little tilted. Its edge curls outward, and cotton wool swells out of it.
    tilt = .32; ca, sa = math.cos(tilt), math.sin(tilt); spot = lambda u, v: (u * ca - v * sa + .10, u * sa + v * ca)
    a = np.linspace(0, TAU, 73); wide = .125 * np.abs(np.sin(a)) ** .8 * np.sign(np.sin(a)); q, m = leg(*spot(wide, -.36 * np.cos(a))); path = q + m * .035
    r = .042 * (1 + .16 * np.sin(np.linspace(0, 150, 73))); st.lump(bare(sweep(path, r, 12, caps=False)), bare(sweep(path[::4], .042, 5, caps=False)), "second", dens=.7, far=.7, aside=(0, 0, 4), **kw); tag(st, "hem")
    puffs = []; rng = np.random.RandomState(5)
    for t in np.linspace(-.27, .27, 7): c, mm = leg(*spot(rng.uniform(-.03, .03), t)); e = .160 - .26 * abs(t) + rng.uniform(-.015, .02); puffs.append(egg(tuple(c[0] + mm[0] * .05), (e, e, e * .9)))
    F = weld(*puffs, k=.05); mid = leg(.10, 0)[0][0]; lo, hi = tuple(mid - .6), tuple(mid + .6); g = skin(F, lo, hi, .012); c = skin(F, lo, hi, .035); st.lump(push(g, fbm(g.v, 9, 4, 3) * .030 + noise(g.v, 34, 6) * .006), light(c, 260), "shoe", smooth=c, dens=.9, far=.6, aside=(0, 0, 4), **kw); tag(st, "stuff")
    # The safety pin: two wires, a coil at one end and a cap at the other. It goes across the seam.
    q, m = leg(np.linspace(-.22, .43, 9), np.linspace(.03, .15, 9)); n = m[4]; ends = q[0] + m[0] * .10, q[-1] + m[-1] * .10; k = np.linspace(0, 1, 15)[:, None]; mid = ends[0] + (ends[1] - ends[0]) * k + n * (.02 + .13 * np.sin(np.pi * k))
    way = (ends[1] - ends[0]) / np.linalg.norm(ends[1] - ends[0]); side = np.cross(n, way); side /= np.linalg.norm(side); out = np.cross(way, side); out *= np.sign(out @ n); up_, low = mid + side * .062, mid - side * .062
    coil = [mid[0] - side * .062 * math.cos(t) - way * .075 * math.sin(t) + out * .011 * t / math.pi for t in np.linspace(0, math.pi * 3, 26)]; wire = np.concatenate([low[::-1], coil, up_[1:]])
    st.lump(bare(sweep(resample(wire, 150), .025, 12)), bare(sweep(resample(wire, 34), .025, 5)), "metal", dens=.8, far=.6, aside=(3, 0, 3), **kw); tag(st, "pin")
    cap = lambda n_, m_: bare(Geo(mid[-1] + (lambda v: v[:, :1] * side * .125 + v[:, 1:2] * way * .085 + v[:, 2:] * out * .060)(ball(1.0, n_, m_).v), ball(1.0, n_, m_).f)); fix = lambda g: g if (normals(g) * (g.v - mid[-1])).sum() > 0 else g.flip()
    st.lump(fix(cap(28, 16)), fix(cap(9, 6)), "metal", dens=.8, far=.7, aside=(3, 0, 3), **kw); tag(st, "pin")
    # On the face: a woven patch on one side of the nose, and crossed stitches on the other.
    turned_up = lambda v: up(A(*v) + PIVOT)[0] - PIVOT; cheek = sheet_on(SOCK, bone_up((.37, 3.86, 1.38)), turned_up((-.42, -.72, -.55))); other = sheet_on(SOCK, bone_up((-.37, 3.86, 1.40)), turned_up((.42, -.72, -.55)))
    def weave(n, high, bumps):
        X, Z = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); X, Z = X.ravel(), Z.ravel(); round_ = 1 - .12 * np.abs(X) ** 3 * np.abs(Z) ** 3; q, m = cheek(X * .21 * round_ + Z * .03, Z * .18 * round_ - X * .03); e = np.maximum(np.abs(X), np.abs(Z)); i, j, h, _ = woven(X, Z)
        g = Geo(q + m * (high * (e < .985) - .02 * (e >= .985) + bumps * h)[:, None], [(J * n + I, J * n + I + 1, (J + 1) * n + I + 1, (J + 1) * n + I) for J in range(n - 1) for I in range(n - 1)]); return g if (normals(g) * m).sum() > 0 else g.flip()
    WEAVE[:] = [weave(85, .045, 0).v]; st.lump(weave(64, .045, .022), weave(8, .055, 0), "third", dens=.9, far=.7, aside=(-3, 0, 3), **dict(kw, bone="snout")); tag(st, "weave")
    for x, z in ((-.13, -.10), (.02, .0), (.16, .10)):
        for s in (1, -1): t = np.linspace(-1, 1, 9); q, m = other(x + t * .085, z + s * t * .080); P = q + m * (.054 * np.sqrt(np.clip(1 - t ** 4, 0, 1)) + (.014 if s > 0 else 0) - .01)[:, None]; st.lump(None, bare(sweep(P[::2], .027, 5)), "trim", dens=.5, **dict(kw, far=1, bone="snout")); tag(st, "cross")


HAT = (0, 3.98, -.46)
def lip(a, side, d):
    """A place on the edge of a lip, in the level head. a: turns to the side in radians, 0 at the toe. side: 1 above the mouth, -1 below. d: metres away from the gap. Gives places and the way out."""
    a = np.atleast_1d(np.asarray(a, float)); d = np.broadcast_to(np.asarray(d, float), a.shape)
    def at(r): z = .95 + r * np.cos(a); return np.column_stack([r * np.sin(a), HINGE[1] + side * (np.maximum(z - HINGE[2], 0) * math.tan(GAPE) + .07 + d), z])
    R = np.linspace(.15, 1.7, 90); inside = np.stack([WHOLE(up(at(np.full(len(a), r)))) < 0 for r in R]); k = np.where(inside.any(0), len(R) - 1 - inside[::-1].argmax(0), 0); lo, hi = R[k], R[np.minimum(k + 1, len(R) - 1)]
    for _ in range(14): m = (lo + hi) / 2; i = WHOLE(up(at(m))) < 0; lo, hi = np.where(i, m, lo), np.where(i, hi, m)
    q = at((lo + hi) / 2); n = slope(WHOLE, up(q)); return q, n / np.linalg.norm(n, axis=1)[:, None]


def frame_on(a, side, d):
    """The same place with its directions: along the lip, away from the gap, and out."""
    q, o = lip([a - .03, a, a + .03], side, d); P, n = up(q), o[1]; x = P[2] - P[0]; x -= n * (x @ n); x /= np.linalg.norm(x); y = np.cross(n, x); q2 = up(lip([a], side, d + .05)[0])[0] - P[1]; y *= np.sign(y @ q2); return P[1], x, y, n


def zipper(st):
    """Round 2 and 3: he is wary, so he has a zipper sewn around his mouth. Two bands, big brass teeth that stand between each other, and a slider with a tab."""
    kw = dict(group=LOOK_C, cage=.04); wide = 1.72; right = lambda g: g if (normals(g) * (g.v - g.v.mean(0))).sum() > 0 else g.flip()
    for side in (1, -1):
        def band(n, m, puff):
            U, V = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, m)); U, V = U.ravel(), V.ravel(); q, o = lip(U * wide, side, V * .15); edge = np.sin(np.pi * V) ** .4 if m > 2 else 1; v = up(q) + o * (.012 + .030 * edge + puff * (.010 * np.sin(U * 150) * (V > .55) + .006 * np.sin(V * 60)))[:, None]
            g = Geo(v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(m - 1) for i in range(n - 1)]); return g if (normals(g) * o).sum() > 0 else g.flip()
        st.lump(band(260, 14, 1), band(22, 2, 0), "trim", bone=sock_skin, dens=.7, far=.7, aside=(0, side * 2.6, 2), **kw); tag(st, "tape")
        # Teeth on each lip, half a step apart, so that they close like fingers.
        for t in range(-9 if side > 0 else -10, 11, 2):
            P, x, y, n = frame_on(t / 10 * wide * .92, side, -.035); put = lambda g: right(bare(Geo(P + n * .045 + g.v[:, :1] * x + g.v[:, 1:2] * y + g.v[:, 2:] * n, g.f)))
            st.lump(put(bevel(box_(.105, .15, .085), .024, 3)), put(box_(.10, .145, .08)), "metal", bone=lambda v, c=P[None]: tuple(np.repeat(k, len(v)) for k in sock_skin(c)), dens=.7, far=1, **kw); tag(st, "brass")
    P, x, y, n = frame_on(1.02, 1, .02); put = lambda g, h=0, k=0: right(bare(Geo(P + n * (.09 + h) + y * k + g.v[:, :1] * x + g.v[:, 1:2] * y + g.v[:, 2:] * n, g.f)))
    st.lump(put(bevel(box_(.20, .26, .12), .045, 4)), put(bevel(box_(.20, .26, .12), .04, 1)), "metal", bone="slider", dens=.8, far=.6, **kw); tag(st, "brass")
    tab = lambda e, m: bevel(box_(.17, .40, .05), e, m); st.lump(put(tab(.022, 3), .09, -.25), put(tab(.02, 1), .09, -.25), "third", bone="slider", dens=.8, far=.6, aside=(2, 0, 2), **kw); tag(st, "tab")


def thimble(st):
    """Round 3: a coward wears a helmet. A thimble with a rolled rim and dimples in rows."""
    P = [(.70, 0), (.745, .035), (.745, .095), (.70, .13), (.665, .17), (.61, .55), (.55, .82), (.47, .93), (.30, .985), (.002, 1.0)]; put = lambda g: lift(g.rot("x", -30).move(*HAT)); fine = resample(np.array([(q[0], q[1], 0) for q in fillet([(r, y, 0) for r, y in P], .03, 4)]), 130)
    h = bare(lathe([(max(float(q[0]), .001), float(q[1])) for q in fine], 300)); y = h.v[:, 1]; a = np.arctan2(h.v[:, 0], h.v[:, 2]) / TAU; row = (y - .22) / .098; i = np.round(row); u = a * 24 + (i % 2) * .5; d = np.hypot((u - np.round(u)) * .165, (row - i) * .098); on = (i >= 0) & (i <= 6)
    h = push(h, -.030 * on * (1 - smoothstep(.020, .044, d)) + noise(h.v, 5, 3) * .006); lo = bare(lathe(P[1:3] + P[4:8] + P[9:], 16)); st.lump(put(h), put(lo), "metal", bone="hat", group=PROP, cage=.07, dens=.8, far=.6, aside=(0, 2.5, -2)); tag(st, "thimble")


def woven(X, Z, k=7):
    """Threads over and under on a square from -1 to 1: column, row, height, and which one is on top."""
    a, b = (X + 1) / 2 * k, (Z + 1) / 2 * k; i, j = np.floor(np.clip(a, 0, k - .001)), np.floor(np.clip(b, 0, k - .001)); hx, hz = np.clip(np.sin(np.pi * (a - i)), 0, 1), np.clip(np.sin(np.pi * (b - j)), 0, 1); over = (i + j) % 2; return i, j, np.where(over > 0, hx ** .6 * (.6 + .4 * hz), hz ** .6 * (.6 + .4 * hx)), over


# ------------------------------------------------------------------ colors

GOLD, CREAM, INDIGO, PINK, ROSE, NAVY, SKY, RED = map(hexa, ("#e2a42c", "#f7ecd4", "#4152ad", "#f2a0a4", "#d8404a", "#2a2140", "#49a9dc", "#d8404a"))
PLAIN = {"tongue": ROSE, "black": NAVY, "buttonL": SKY, "buttonR": CREAM, "yarn": NAVY, "lid": hexa("#b97a1c"), "brow": INDIGO, "yarn2": hexa("#d8404a"), "patch": RED, "hem": hexa("#b8801c"), "stuff": hexa("#fbf4e6"), "pin": hexa("#c6ced8"), "cross": CREAM, "tape": NAVY, "brass": hexa("#e9a92f"), "tab": hexa("#d8404a"), "thimble": hexa("#c9d2dc")}
# Wool, stripes, heel and toe in each round. He is the same sock, and the wool changes its places.
WEAR = {1: (GOLD, CREAM, INDIGO), 2: (GOLD, hexa("#d23f2c"), INDIGO), 3: (hexa("#5145b4"), GOLD, hexa("#c8363c"))}; NOW = [1]


def dye(name, p, n):
    wool, stripe, tips = WEAR[NOW[0]]; col = np.repeat(PLAIN.get(name, wool)[None], len(p), 0); loose = noise(p, 26, 2) * .5 + noise(p, 60, 3) * .5
    if name == "wool":
        h, row, s, u = knit(p); k = (row - CUFF) / (TOE - CUFF)
        # Stripes: broad gold, and three cream rows between. Heel and toe have their own wool.
        band = np.round((row - CUFF) / ROW).astype(int) % 9; col = np.where(((band == 5) | (band == 6) | (band == 7))[:, None], stripe, col); heel = np.linalg.norm((level(p) - A(0, 3.80, -.62)) * A(.86, 1, 1), axis=1) + .03 * (np.abs(((u * AROUND) % 1) - .5) - .25) < .66; toe = row > TOE - .06
        col = np.where((heel | toe | (s < CUFF))[:, None], tips, col); col = col * (.62 + .44 * h)[:, None]; rib = np.where(s < CUFF, .80 + .24 * ribs(u), 1); col = col * rib[:, None]
        on, high, over = darn(p); col = np.where(on[:, None] > 0, np.where(over[:, None] > 0, CREAM, RED) * (.55 + .5 * high)[:, None], col)
        deep = 1 - .86 * (1 - smoothstep(.12, .95, level(p)[:, 2] - HINGE[2])); col = np.where(lined(p)[:, None], PINK * deep[:, None] * (1 - .10 * ((np.abs(p[:, 0]) * 9) % 1 < .12))[:, None], col)
    if name == "brow" and NOW[0] == 3: col = np.repeat(GOLD[None], len(p), 0)
    if name == "weave":            # the place on the patch comes from its nearest point on a fine net
        k = np.concatenate([((q[:, None] - WEAVE[0]) ** 2).sum(2).argmin(1) for q in np.array_split(p, len(p) // 300 + 1)]); t = np.linspace(-1, 1, 85); _, _, h, over = woven(t[k % 85], t[k // 85]); col = np.where(over[:, None] > 0, CREAM, SKY) * (.62 + .42 * h)[:, None]
    if name == "stuff": col = col * (.90 + .16 * fbm(p, 9, 4, 3))[:, None]
    if name == "patch": q = p - A(-.08, 1.42, 0); a = .16; x, y = (q[:, 0] * math.cos(a) + q[:, 1] * math.sin(a)) / .27, (-q[:, 0] * math.sin(a) + q[:, 1] * math.cos(a)) / .25; e = np.maximum(np.abs(x), np.abs(y)); t = np.where(np.abs(x) > np.abs(y), y, x); col = np.where(((e > .74) & (np.abs(((t * 2.2) % 1) - .5) < .14))[:, None], CREAM, col)
    if name.startswith("button"): r = EYES[name[-1]]; p = level(p); d = np.hypot(p[:, 0] - r[0], p[:, 1] - r[1]) / r[3]; col = col * np.where((d > .70) & (d < .79), .80, 1.0)[:, None]; return np.clip(col, 0, 1)
    return np.clip(col * (1 + .11 * loose)[:, None], 0, 1)


def dyed(st):
    """One picture of the colors for each round. The game loads only the one that it needs."""
    N = st.size; places = list(raster(st))
    for NOW[0] in WEAR:
        col = np.full((N, N, 3), .5, np.float32); mask = np.zeros((N, N), bool)
        for part, y, x, P, M in places: col[y, x] = dye(getattr(part, "tag", ""), P, M); mask[y, x] = True
        save_webp(os.path.join(MODELS, st.name + ("-dye.webp" if NOW[0] == 1 else f"-dye-{NOW[0]}.webp")), dilate(col, mask), 80)
    say("dyed")


COLORS = dict(main="#e2a42c", tongue="#d8404a", dark="#2a2140", accent="#49a9dc", white="#f7ecd4", shoe="#fbf4e6", metal="#c6ced8", third="#d8404a", second="#b97a1c", trim="#4152ad", hair="#d8404a")
if __name__ == "__main__":
    bake = "bake" in DO or "mesh" in DO; st = Studio("sock", 1024 if bake else 512, slots(**COLORS), prints=2.0); st.model("sock"); own = st.mat
    def plain(slot):                 # the wool brings its own bumps
        m = own(slot)
        for l in list(m["bsdf"].inputs["Normal"].links): m["links"].remove(l)
        return m
    st.mat = plain; sock(st); say(st.triangles())
    for what in ("gray", "color", "light"):
        if what in DO: st.picture(f"{OUT}/sock-{what}", [(0, 14), (35, 14), (90, 6), (180, 14)], (0, 2.5, .3), 5.8, size=900, gray=what == "gray", light=what == "light", groups=(0, LOOK_A, LOOK_B, LOOK_C, PROP) if "all" in DO else (0,))
    if "bake" in DO and any(x in DO for x in ("gray", "color", "light")): sys.exit("bake alone: the bake starts this script twice more")
    if "bake" in DO: st.bake(); dyed(st)
    if bake: st.write(quality=70)
