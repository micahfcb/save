"""The Lava Robot, boss of the toy box: a wind-up robot of printed tin with a volcano for a hat and a stove for a belly.
    python art/cast/robot.py <picture folder> [gray|color|light|bake|mesh]

Want: to make everything as warm as his belly. Flaw: he runs on a spring, and the key is on his back, where he cannot reach it.
Checklist
 1. Outline a child can draw: a wide box with a cone on top, a pot below, two big claws, two shoes. 3.95 m high, the head is 1.96 m wide and wider than the body.
 2. Head 26% of the height, volcano 22%, body 30%, legs 15%. The lower jaw stands out in front of the upper one, like a nutcracker, with two blunt teeth.
 3. Eyes are lamps in rolled rims, one larger than the other. No sharp thing anywhere on the face.
 4. A round stove window in the belly shows how full of lava he is. That is his ammunition.
 5. The key on his back is 1.7 m wide and turns while his spring runs.
 6. Tin: pressed edges, a soldered seam around the head, rivets, dents, printed color with a dark line that is not quite in its place. Edges are worn down to the metal.
"""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from parts import *
from studio import MODELS, Studio, _uv, dilate, save_webp
from mathutils.kdtree import KDTree

OUT = sys.argv[1]; DO = [a for a in sys.argv[2:] if a in ("gray", "color", "light", "bake", "mesh")] or ["gray"]
SIDES = ((1, "L"), (-1, "R"))
WINDOW, EYES = A(0, 1.17, .72), {"L": (.385, 2.93, .345), "R": (-.375, 2.88, .275)}


# ------------------------------------------------------------------ tools for pressed tin

def tag(st, name): st.los[-1].tag = name


def bare(g): return Geo(g.v, g.f)


def dents(g, seed, deep=.0035, hits=()):
    """Thin sheet is never flat: slow waves, and a few round knocks. hits: (place, radius, depth)."""
    d = noise(g.v, 1.5, seed) * deep + noise(g.v, 4.0, seed + 2) * deep * .4
    for c, r, k in hits: q = np.linalg.norm(g.v - A(*c), axis=1) / r; d = d - k * np.exp(-q * q * 2.2) + k * .25 * np.exp(-((q - 1.25) / .25) ** 2)
    return push(g, d)


def tin(st, field, box, tris, slot, name, step=.013, coarse=None, press=None, hits=(), seed=1, deep=.0035, **kw):
    """A pressed box of tin. press(points, normals) gives the height of beads and rivets."""
    g = skin(field, *box, step); c = skin(field, *box, coarse or step * 2.6)
    if press: g = push(g, press(g.v, normals(g)))
    st.lump(dents(g, seed, deep, hits), light(c, tris), slot, smooth=c, **{"cage": .05, **kw}); tag(st, name)


def spun(st, profile, n, slot, name, place=lambda g: g, fine=3, round_=.012, flute=None, seed=2, deep=.003, **kw):
    """A part turned on a lathe from (radius, height) points. place: puts it where it belongs. flute(points): more height for the detailed form."""
    p = [(max(r, 0), y) for r, y in profile]; hi = fillet([(r, y, 0) for r, y in p], round_, 4); hi = [(max(float(q[0]), 0), float(q[1])) for q in hi]; h = bare(lathe(hi, n * fine))
    h = dents(h, seed, deep); st.lump(place(push(h, flute(h.v)) if flute else h), place(bare(lathe(p, n))), slot, **{"cage": .035, **kw}); tag(st, name)


def rivets(at, r=.034, up=.020):
    at = np.array(at, float)
    def f(p, n):
        d = np.full(len(p), 9.0)
        for q in at: d = np.minimum(d, np.linalg.norm(p - q, axis=1))
        return up * np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1)) - .005 * np.exp(-((d - r * 1.25) / (r * .22)) ** 2)
    return f


def rolled(at, axis, r=.03, up=.022):
    """A bead pressed into the sheet where a coordinate has this value."""
    return lambda p, n: up * np.exp(-((p[:, axis] - at) / r) ** 2)


# ------------------------------------------------------------------ the forms

HEAD0 = slab((0, 2.62, 0), (.98, .50, .66), .27)
def HEAD(p):                       # a little wider at the jaw than at the hat
    q = p.copy(); q[:, 0] = p[:, 0] / (1 + .055 * (2.62 - p[:, 1])); return HEAD0(q)
SKULL = cut(HEAD, slab((0, 2.20, .42), (.74, .20, .60), .06), .02)
def LIP(x): return 2.33 + .15 * np.clip(np.abs(x) / .9, 0, 1) ** 2.4       # the upper edge of the jaw goes up at the corners: a grin
JAW = cut(both(slab((0, 2.22, .13), (.915, .30, .70), .17), lambda q: q[:, 1] - LIP(q[:, 0]), .03), slab((0, 2.42, .13), (.80, .30, .585), .10), .02)
POT = turned([tuple(q) for q in spline([(.60, .60), (.78, .68), (.86, .90), (.85, 1.18), (.76, 1.48), (.60, 1.70), (.40, 1.80)], 32)], flat=.80)
BODY = lambda p: POT(p) - .015
CONE = [(.80, 3.06), (.77, 3.13), (.61, 3.30), (.48, 3.52), (.395, 3.75), (.37, 3.90)]


def on(field, x, y, toward=-1):
    """The point of a form in front (or behind) at x, y."""
    return onto(field, np.array([[x, y, -2.0 * toward]]), (0, 0, toward), far=0, n=90)[0]


def robot(st):
    b = st.bone; b("root", (0, 0, 0)); b("hips", (0, .70, 0), "root"); b("chest", (0, 1.05, 0), "hips"); b("head", (0, 1.98, 0), "chest"); b("jaw", (0, 2.44, -.28), "head"); b("hat", (0, 3.08, 0), "head"); b("key", (0, 1.42, -.60), "chest")
    for s, n in SIDES:
        x, y, r = EYES[n]; b("leg" + n, (s * .44, .74, 0), "hips"); b("foot" + n, (s * .46, .30, 0), "leg" + n); b("eye" + n, (x, y, .60), "head"); b("brow" + n, (x, y + r + .05, .70), "head")
        b("arm" + n, (s * .88, 1.50, 0), "chest"); b("fore" + n, (s * 1.10, 1.14, .02), "arm" + n); b("hand" + n, (s * 1.20, .82, .06), "fore" + n); b("gripO" + n, (s * 1.27, .70, .06), "hand" + n); b("gripI" + n, (s * 1.13, .70, .06), "hand" + n)
    b("wick", (.62, 3.05, -.30), "head")

    # Head: two pressed halves with a soldered seam between them.
    seam = lambda p: .030 * np.exp(-((p[:, 2] + .06) / .028) ** 2); studs = rivets([(s * .82, y, z) for s in (1, -1) for y, z in ((2.98, .56), (2.98, -.56), (2.34, -.60))] + [(s * 1.0, y, z) for s in (1, -1) for y in (2.38, 2.88) for z in (.30, -.38)], .042, .026)
    tin(st, SKULL, ((-1.16, 2.0, -.8), (1.16, 3.24, .8)), 2200, "main", "head", press=lambda p, n: seam(p) + studs(p, n) + rolled(3.03, 1, .018, .010)(p, n), hits=(((.86, 2.98, .30), .20, .035), ((-.55, 2.5, -.68), .24, .035)), seed=3, bone="head", cage=.06, far=.40)
    # Jaw: a drawer of red tin, with a rolled edge.
    edge = lambda p, n: .020 * np.exp(-((p[:, 1] - LIP(p[:, 0]) + .035) / .030) ** 2) * (np.abs(n[:, 1]) < .7)
    tin(st, JAW, ((-1.1, 1.86, -.72), (1.1, 2.56, .98)), 1700, "third", "jaw", press=lambda p, n: edge(p, n) + rivets([(s * .915, 2.24, z) for s in (1, -1) for z in (-.28, .40)] + [on(JAW, s * .62, 2.10) for s in (1, -1)], .045, .028)(p, n), hits=(((-.5, 2.02, .80), .16, .03),), seed=5, bone="jaw", cage=.05, far=.42)
    for x, w, h in ((-.25, .130, .115), (.17, .155, .145)):
        tin(st, slab((x, LIP(0) + h * .72, .745), (w, h, .052), .035), ((x - .3, 2.1, .5), (x + .3, 2.8, 1.0)), 70, "white", "tooth", step=.010, coarse=.03, bone="jaw", deep=.002, dens=.7, far=.6)
    # Lava in the mouth: the pool in the jaw and the glow in the throat.
    m, k = 6, 4; pool = Geo(np.array([(x * .80, 2.215 + .02 * math.sin(x * 5 + z * 7), .13 + z * .585) for z in np.linspace(-1, 1, k) for x in np.linspace(-1, 1, m)]), [(j * m + i, (j + 1) * m + i, (j + 1) * m + i + 1, j * m + i + 1) for j in range(k - 1) for i in range(m - 1)])
    st.lump(None, pool, "mouth", bone="jaw", dens=.3, far=.6); tag(st, "lava")
    st.lump(None, bare(box(1.44, .40, .02).move(0, 2.20, -.14)), "mouth", bone="head", dens=.3, far=1); tag(st, "lava")
    for x in (-.45, -.15, .15, .45): st.lump(None, bare(bevel(box(.27, .17, .07), .02).move(x, 2.335, .60)), "white", bone="head", dens=.5, far=.5); tag(st, "tooth")

    # Eyes: lamps with a rolled rim on a short socket.
    for s, n in SIDES:
        x, y, r = EYES[n]; spun(st, [(r + .03, -.06), (r + .07, .05), (r + .095, .10), (r + .085, .155), (r + .02, .165), (r - .01, .12)], 26, "accent", "rim", lambda g, x=x, y=y: g.rot("x", 90).move(x, y, .60), seed=8, bone="eye" + n, dens=1.0, far=.5)
        eye(st, (x, y, .655), (r, r, r * .72), "eye" + n, yaw=s * 4, n=22); tag(st, "eye")
        w = r * 1.02; bar = rope([(x - w, y + r + .055, .74), (x, y + r + .115, .82), (x + w, y + r + .055, .74)], [.055, .078, .055]); tin(st, bar, ((x - .6, y + .1, .5), (x + .6, y + .7, 1.0)), 90, "dark", "brow", step=.012, coarse=.03, bone="brow" + n, deep=.002, dens=.8, far=.5)
        spun(st, [(.23, -.02), (.25, .02), (.25, .07), (.20, .10), (.12, .12), (.10, .19), (.135, .23), (.13, .30), (0, .345)], 16, "accent", "ear", lambda g, s=s: g.rot("z", -90 * s).move(s * .97, 2.64, -.04), seed=9, bone="head", dens=.8, far=.5)

    # The volcano is a hat of pressed tin. Lava runs over its edge, and one tongue hangs between the eyes like a curl.
    gully = lambda v: .016 * np.sin(np.arctan2(v[:, 0], v[:, 2]) * 9 + noise(v, 2.5, 4) * 1.8) * smoothstep(3.10, 3.25, v[:, 1]) * (1 - smoothstep(3.70, 3.90, v[:, 1])); oval = lambda g: g.scale(1.08, 1, .84)
    spun(st, CONE + [(.34, 3.935), (.30, 3.915), (.29, 3.80)], 26, "lining", "cone", oval, fine=6, flute=gully, seed=11, deep=.005, bone="hat", cage=.05, far=.45)
    spun(st, [(.84, 3.035), (.875, 3.06), (.87, 3.10), (.81, 3.115)], 30, "accent", "band", oval, seed=12, bone="hat", dens=.7, far=.5)
    wide_at = lambda y: np.interp(y, [c[1] for c in CONE], [c[0] for c in CONE]); side = lambda a, y, out: A(math.sin(a) * 1.08 * (wide_at(y) + out), y, math.cos(a) * .84 * (wide_at(y) + out)); runs = []
    for a, end, w in ((.02, 3.28, .115), (.80, 3.56, .085), (-.72, 3.42, .10), (1.65, 3.40, .09), (2.5, 3.60, .08), (3.4, 3.33, .11), (-1.55, 3.62, .085), (-2.25, 3.46, .08)):
        ys = np.linspace(3.91, end, 7); runs.append(rope([side(a + .10 * math.sin(i * 1.2 + a), y, .012) for i, y in enumerate(ys)], np.interp(np.linspace(0, 1, 7), [0, .3, .75, 1], [w * 1.35, w * .90, w * .92, w * 1.28])))
    lid = lambda p: ring((0, 3.915, 0), .35, .085)(p * A(1 / 1.08, 1, 1 / .84)); lake = both(egg((0, 3.86, 0), (.40, .13, .34)), lambda q: 3.80 - q[:, 1], .01)
    F = weld(*runs, lid, lake, k=.09); lo, hi = (-1.0, 3.1, -.9), (1.0, 4.12, .95); g = skin(F, lo, hi, .011); c = skin(F, lo, hi, .028); st.lump(push(g, noise(g.v, 7, 5) * .008), light(c, 700), "cape", smooth=c, bone="hat", cage=.04, dens=.7, far=.42); tag(st, "lava")

    # Neck: a real spring, so that the head can jump.
    coil = lambda n: [(math.sin(a) * .27, 1.72 + .36 * a / (TAU * 3.0), math.cos(a) * .24) for a in np.linspace(0, TAU * 3.0, n)]
    st.lump(bare(sweep(coil(150), .046, 16)), bare(sweep(coil(37), .046, 6)), "metal", bone=lambda v: ("chest", "head", smoothstep(1.74, 2.06, v[:, 1])), cage=.02, dens=.6, far=.5); tag(st, "steel")

    # Body: a pot with a stove window.
    hoop = lambda p, n: rolled(.80, 1, .024, .020)(p, n) + rolled(1.60, 1, .022, .016)(p, n) + .018 * np.exp(-(p[:, 2] / .024) ** 2) * (np.abs(p[:, 0]) > .5)
    round8 = rivets([on(BODY, .475 * math.sin(a), WINDOW[1] + .475 * math.cos(a)) for a in np.arange(8) / 8 * TAU + TAU / 16], .036, .024)
    tin(st, BODY, ((-1.0, .5, -.82), (1.0, 1.92, .82)), 2200, "main", "body", press=lambda p, n: hoop(p, n) + round8(p, n), hits=(((.62, .98, .42), .18, .035), ((-.60, 1.5, .28), .15, .028), ((.45, 1.3, -.55), .22, .03)), seed=13, bone="chest", cage=.06, far=.38)
    spun(st, [(.40, -.10), (.425, .02), (.415, .075), (.355, .085), (.335, .05), (.33, -.02)], 30, "accent", "rim", lambda g: g.rot("x", 90).move(0, WINDOW[1], .70), seed=14, bone="chest", far=.5)
    n = 18; glass = Geo(np.array([(0, WINDOW[1], .775)] + [(math.sin(a) * .35 * r, WINDOW[1] + math.cos(a) * .35 * r, .705 + .07 * (1 - r * r)) for r in (.5, 1) for a in np.arange(n) / n * TAU]), [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)] + [(1 + i, 1 + (i + 1) % n, 1 + n + (i + 1) % n, 1 + n + i) for i in range(n)])
    if normals(glass)[0][2] < 0: glass = glass.flip()
    st.lump(None, glass, "tongue", bone="chest", uv=lambda c: np.clip((c - A(0, WINDOW[1], 0))[:, :2] / .70 + .5, 0, 1), dens=.2, far=.7); tag(st, "glass")

    # The key: two loops of brass, larger than his back, on a round plate.
    spun(st, [(.13, 0), (.15, .03), (.075, .06), (.07, .42), (.095, .44), (.095, .52), (0, .54)], 12, "accent", "key", lambda g: g.rot("x", -90).move(0, 1.42, -.56), seed=15, bone="key", far=.5)
    for s in (1, -1):
        loop = np.array([(s * (.10 + .40 * (1 - math.cos(a))), 1.42 + .335 * math.sin(a) * (1 + .10 * (1 - math.cos(a))), -1.04) for a in np.linspace(0, TAU, 25)]); flat = lambda a: 1 / math.sqrt((math.cos(a) / .62) ** 2 + (math.sin(a) / 1.25) ** 2)
        st.lump(bare(sweep(resample(loop, 90), .085, 20, shape=flat, caps=False)), bare(sweep(resample(loop, 23), .085, 7, shape=flat, caps=False)), "accent", bone="key", cage=.03, far=.5); tag(st, "key")
    spun(st, [(.34, -.05), (.34, .02), (.30, .04), (0, .045)], 22, "second", "plate", lambda g: g.rot("x", -90).move(0, 1.42, -.535), seed=16, bone="chest", dens=.9, far=.5)

    for s, n in SIDES:
        # Legs of ringed tube, shoes like two small tins.
        spun(st, [(.185 * (1.0 if i % 2 else .74), .26 + .54 * i / 8) for i in range(9)], 12, "metal", "steel", lambda g, s=s: g.move(s * .45, 0, 0), round_=.02, seed=17, bone="leg" + n, dens=.6, far=.5)
        shoe = both(weld(slab((s * .47, .165, .13), (.30, .165, .50), .10), slab((s * .47, .25, -.02), (.24, .16, .28), .10), k=.05), above(.055), .015); x0, x1 = s * .47 - .45, s * .47 + .45
        tin(st, shoe, ((x0, -.03, -.52), (x1, .55, .78)), 330, "shoe", "shoe", press=lambda p, n: rolled(.20, 2, .022, .014)(p, n) * (p[:, 1] > .1), seed=18 + s, deep=.004, bone="foot" + n, dens=.8, far=.45)
        tin(st, slab((s * .47, .045, .13), (.325, .045, .53), .035), ((x0, -.03, -.55), (x1, .16, .8)), 90, "dark", "rubber", coarse=.03, bone="foot" + n, dens=.5, far=.5)
        # Arms: a shoulder cap, ringed tube, a cuff, and a claw of two blunt hooks.
        spun(st, [(.24, 0), (.235, .06), (.19, .15), (.10, .20), (0, .215)], 16, "second", "cap", lambda g, s=s: g.rot("z", -90 * s).move(s * .74, 1.50, 0), seed=20, bone="arm" + n, dens=.8, far=.5)
        arm = spline([(s * .86, 1.50, 0), (s * 1.02, 1.32, .0), (s * 1.12, 1.10, .02), (s * 1.18, .84, .06)], 200); L = 13; hi = arm[::2]; lo = arm[np.round(np.linspace(0, 199, L)).astype(int)]
        st.lump(bare(sweep(hi, .118 + .026 * np.cos(np.linspace(0, TAU * (L - 1) / 2, len(hi))), 30)), bare(sweep(lo, .118 + .026 * np.where(np.arange(L) % 2, -1, 1), 10)), "metal", bone=lambda v, n=n: ("arm" + n, "fore" + n, 1 - smoothstep(1.04, 1.24, v[:, 1])), cage=.045, dens=.6, far=.5); tag(st, "steel")
        spun(st, [(.13, .10), (.175, .08), (.185, .03), (.185, -.07), (.16, -.12), (0, -.13)], 16, "second", "cuff", lambda g, s=s: g.move(s * 1.20, .80, .06), seed=21, bone="hand" + n, dens=.8, far=.5)
        for o, m in ((1, "gripO"), (-1, "gripI")):
            x = s * 1.20; q = o * s; hook = rope(spline([(x + q * .04, .74, .06), (x + q * .20, .62, .06), (x + q * .245, .44, .06), (x + q * .17, .28, .06), (x + q * .075, .21, .06)], 12), np.interp(np.linspace(0, 1, 12), [0, .5, 1], [.075, .092, .080])); wide = lambda p, f=hook: f(np.column_stack([p[:, 0], p[:, 1], .06 + (p[:, 2] - .06) * .62]))
            tin(st, wide, ((x - .5, .05, -.25), (x + .5, .9, .4)), 230, "third", "claw", step=.012, coarse=.03, seed=23, deep=.002, bone=m + n, dens=.9, far=.45)

    # What the fights leave on him: a riveted patch, then a spring that sticks out of the head, and a second patch.
    patch(st, JAW, (.50, 2.23, 0), .20, .115, 9, "jaw", LOOK_A); patch(st, BODY, (.44, 1.52, 0), .19, .13, -24, "chest", LOOK_B)
    boing = lambda n: [(.62 + .22 * k + math.sin(a) * .095, 3.05 + .52 * k - .10 * k * k, -.30 + math.cos(a) * .095) for k, a in zip(np.linspace(0, 1, n), np.linspace(0, TAU * 4, n))]
    st.lump(bare(sweep(boing(160), .024, 10)), bare(sweep(boing(41), .024, 4)), "metal", bone="wick", group=LOOK_B, cage=.02, dens=.4, far=.45, aside=(0, 1.2, 0)); tag(st, "steel")


def patch(st, field, c, long, wide, turn_, bone, group):
    a = math.radians(turn_); u, w = A(math.cos(a), math.sin(a), 0), A(-math.sin(a), math.cos(a), 0); corner = [(x * .80, y * .72) for x in (-1, 1) for y in (-1, 1)]
    def sheet(nx, ny, up, fine):
        X, Y = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(-1, 1, ny)); X, Y = X.ravel(), Y.ravel(); p = A(*c) + u * (X * long)[:, None] + w * (Y * wide)[:, None]; p[:, 2] = 1.4; q = onto(field, p, (0, 0, -1), far=0, n=90); n = slope(field, q); n /= np.linalg.norm(n, axis=1)[:, None]; edge = np.maximum(np.abs(X), np.abs(Y)); h = up * (edge < .99) - .012 * (edge >= .99)
        if fine:
            for x, y in corner: d = np.hypot((X - x) * long, (Y - y) * wide) / .034; h = h + .020 * np.sqrt(np.clip(1 - d * d, 0, 1))
        g = Geo(q + n * h[:, None], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]); return g if (normals(g) * n).sum() > 0 else g.flip()
    st.lump(sheet(70, 50, .026, True), sheet(7, 6, .026, False), "metal", bone=bone, group=group, cage=.04, dens=.9, far=.6); tag(st, "patch")


# ------------------------------------------------------------------ the printed colors

hexa = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
TEAL, DEEP, CREAM, RED, INKY, BRASS, EARTH, STEEL, BLACK = map(hexa, ("#1b8f9c", "#136571", "#f6e7c3", "#d63e2b", "#1b2530", "#d9a441", "#6e4637", "#b9c0c6", "#2a2b33"))
PLAIN = {"head": TEAL, "body": TEAL, "jaw": RED, "claw": RED, "shoe": RED, "cone": EARTH, "steel": STEEL, "patch": STEEL, "plate": CREAM, "cap": CREAM, "cuff": CREAM, "tooth": hexa("#fdf6e3"), "brow": INKY, "rubber": BLACK}


def print_(name, p, n):
    """The color of printed tin at points p with normals n. The dark lines were printed last, and a little beside their place."""
    x, y, z = p.T; col = np.repeat(PLAIN.get(name, BRASS)[None], len(p), 0)
    def area(d, c, line=.014):       # d: signed distance, negative inside
        nonlocal col
        col = np.where((d(p) < 0)[:, None], c, col); col = np.where((np.abs(d(p + A(.012, -.008, 0))) < line)[:, None], INKY, col)
    def where(m, c):
        nonlocal col
        col = np.where(m[:, None], c, col)
    dots = lambda k, a=.5: np.hypot((((x * math.cos(a) - y * math.sin(a)) / k + .5) % 1) - .5, (((x * math.sin(a) + y * math.cos(a)) / k + .5) % 1) - .5)
    if name == "head":
        area(lambda q: np.where(q[:, 2] > 0, np.minimum(*(np.hypot(q[:, 0] - EYES[k][0], q[:, 1] - EYES[k][1]) - EYES[k][2] - .13 for k in "LR")), 9.0), CREAM, .016)
        for s in (1, -1): d = np.where(z > 0, np.hypot(x - s * .80, y - 2.50), 9); where((d < .115) | ((d < .19) & (dots(.040) < .30 * np.clip((.21 - d) / .09, 0, 1) + .08)), RED)
        area(lambda q: np.abs(q[:, 2] + .36) - .10, CREAM); area(lambda q: np.abs(q[:, 2] + .36) - .035, RED, 0)
        area(lambda q: np.where(q[:, 2] < -.5, np.abs(np.hypot(q[:, 0], (q[:, 1] - 2.62) * 1.5) - .46) - .035, 9.0), CREAM, .010)
        drop = lambda q: np.where(q[:, 2] < -.5, np.minimum(np.hypot(q[:, 0], q[:, 1] - 2.56) - .125, np.maximum(np.abs(q[:, 0]) * .92 + (q[:, 1] - 2.86) * .40, 2.60 - q[:, 1])), 9.0); area(drop, hexa("#f07a1c"), .012)
    if name == "body":
        area(lambda q: np.where(q[:, 2] > 0, np.hypot(q[:, 0], q[:, 1] - WINDOW[1]) - .545 - .17 * np.abs(((np.arctan2(q[:, 0], q[:, 1] - WINDOW[1]) / TAU * 16) % 1) - .5), 9.0), CREAM)
        area(lambda q: np.where(np.abs(q[:, 0]) > .5, np.abs(np.abs(q[:, 2]) - .16) - .045, 9.0), CREAM, .010); area(lambda q: q[:, 1] - .735, DEEP); area(lambda q: 1.665 - q[:, 1], RED)
        # Around the key a round arrow says which way to wind.
        q = np.hypot(x, y - 1.42); t = np.arctan2(x, y - 1.42); where((z < 0) & (np.abs(q - .47) < .035) & (np.abs(t) < 2.2), CREAM); where((z < 0) & (t > 2.2) & (np.abs(q - .47) < .11 * (1 - np.clip((t - 2.2) / .32, 0, 1))), CREAM)
    if name == "jaw":
        area(lambda q: np.abs(q[:, 1] - 2.085) - .035, CREAM, .010); where((y > LIP(x) - .012) & (n[:, 1] > .3), hexa("#7d1f18")); where(((x / .83) ** 8 + ((z - .13) / .61) ** 8 < 1) & (y > 2.05), hexa("#3a1210"))
    if name == "shoe": area(lambda q: .46 - q[:, 2] + .02 * np.sin(q[:, 0] * 40), CREAM, .012)
    if name == "claw": where(y < .315, BLACK); where(np.abs(y - .345) < .028, CREAM)
    if name == "cone": k = np.sin(y * 46 + np.sin(np.arctan2(x, z) * 5) * 1.6 + noise(p, 4, 8) * 1.4); where(k > .55, hexa("#93634a")); where(k < -.80, hexa("#482c27"))
    if name == "plate": area(lambda q: np.hypot(q[:, 0], q[:, 1] - 1.42) - .20, RED, .010)
    # The printer darkens the lower side with fine dots.
    if name in ("head", "body", "jaw", "cone"): under = np.clip(-n[:, 1] * .8 + .1, 0, 1); col = col * (1 - .22 * (dots(.026) < .62 * under ** .5)[:, None])
    return np.clip(col * (1 + .035 * noise(p, 3, 9))[:, None], 0, 1)


def raster(st):
    """Rest place, normal and part for every texel of the texture layout."""
    N = st.size; me = st.light.data; me.calc_loop_triangles(); uv = _uv(me) * N; part = np.empty(len(me.polygons), int); me.attributes["part"].data.foreach_get("value", part); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3); nr = np.empty(len(me.loops) * 3); me.corner_normals.foreach_get("vector", nr); nr = nr.reshape(-1, 3); jobs = {}
    for t in me.loop_triangles:
        k = part[t.polygon_index]; l = list(t.loops); q = uv[l]; lo, hi = np.maximum(np.floor(q.min(0) - 2).astype(int), 0), np.minimum(np.ceil(q.max(0) + 2).astype(int), N); X, Y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5); e = q[1:] - q[0]; D = e[0, 0] * e[1, 1] - e[0, 1] * e[1, 0]
        if abs(D) < 1e-9: continue
        dx, dy = X - q[0, 0], Y - q[0, 1]; b = (dx * e[1, 1] - dy * e[1, 0]) / D; c = (dy * e[0, 0] - dx * e[0, 1]) / D; pad = 1.6 / math.sqrt(abs(D)); ok = (b > -pad) & (c > -pad) & (b + c < 1 + pad); w = np.stack([1 - b - c, b, c], -1)[ok]
        if len(w): vs = [me.loops[i].vertex_index for i in l]; j = jobs.setdefault(k, [[], [], [], []]); j[0].append(Y[ok].astype(int)); j[1].append(X[ok].astype(int)); j[2].append(w @ (co[vs] - st.place[st.los[k].model] - st.los[k].aside)); j[3].append(w @ nr[l])
    for k, (y, x, P, M) in jobs.items(): M = np.vstack(M); yield st.los[k], np.concatenate(y), np.concatenate(x), np.vstack(P), M / np.maximum(np.linalg.norm(M, axis=1), 1e-6)[:, None]


def ridges(g):
    """How much a point of the detailed form stands out from its neighbors, per metre."""
    n = normals(g); F = np.vstack([np.array([(a, b) for q in g.f for a, b in zip(q, tuple(q[1:]) + (q[0],))])]); E = np.unique(np.sort(F, 1), axis=0); s = np.zeros(len(g.v)); c = np.zeros(len(g.v)); d = g.v[E[:, 1]] - g.v[E[:, 0]]; l2 = np.maximum((d * d).sum(1), 1e-10)
    for i, sign in ((0, -1), (1, 1)): np.add.at(s, E[:, i], sign * (d * n[E[:, i]]).sum(1) / l2); np.add.at(c, E[:, i], 1)
    s = s / np.maximum(c, 1); t = np.zeros_like(s); np.add.at(t, E[:, 0], s[E[:, 1]]); np.add.at(t, E[:, 1], s[E[:, 0]]); return (s + t / np.maximum(c, 1)) / 2


def printed(st):
    """Writes the color picture, and puts the wear of the edges into the alpha of the relief."""
    N = st.size; col = np.full((N, N, 3), .5, np.float32); wear = np.zeros((N, N), np.float32); mask = np.zeros((N, N), bool); his, trees = {}, {}
    for g, slot, _, _, group in st.his: his.setdefault((slot, group), []).append(g)
    for key, gs in his.items():
        g = join(*[bare(q) for q in gs]); r = ridges(g); step = max(1, len(g.v) // 60000); t = KDTree(len(g.v[::step]))
        for i, v in enumerate(g.v[::step]): t.insert(v, i)
        t.balance(); trees[key] = (t, r[::step])
    for part, y, x, P, M in raster(st):
        name = getattr(part, "tag", ""); mask[y, x] = True
        if name in ("eye", "lava", "glass"): continue
        col[y, x] = print_(name, P, M); key = (part.slot, part.group); e = np.zeros(len(P))
        if key in trees and part.sculpted: t, r = trees[key]; e = np.array([r[t.find(q)[1]] for q in P])
        rough = noise(P, 9, 3) * .5 + noise(P, 27, 4) * .35 + noise(P * A(1, 6, 1), 11, 6) * .25; low = np.clip((.55 - P[:, 1]) / .5, 0, 1) * .16
        if name == "brow": e = e * .3; rough = rough * .4
        if name in ("claw", "shoe", "cap", "cuff"): rough = noise(P, 3.2, 3) * .75 + noise(P, 8, 4) * .22; e = e * .7; low = low * .5      # few and large
        wear[y, x] = np.clip(.30 + np.clip(e * .042, -.2, .5) + rough * .22 + low, 0, 1)
    save_webp(os.path.join(MODELS, st.name + "-print.webp"), dilate(col, mask), 80); st.map = np.dstack([st.map[..., :3], np.maximum(np.round(wear * 20) / 20, .02)]); say("printed", {k: round(float(np.quantile(wear[mask], k)), 2) for k in (.5, .9, .98)})


COLORS = dict(main="#1b8f9c", third="#d63e2b", shoe="#d63e2b", second="#f6e7c3", white="#fdf6e3", dark="#1b2530", mouth="#ff8a1f", cape="#ff7a1a", tongue="#ff9a2f", eye="#fbf7ec", metal="#b9c0c6", accent="#d9a441", lining="#6e4637")
if __name__ == "__main__":
    bake = "bake" in DO or "mesh" in DO; st = Studio("robot", 1024 if bake else 512, slots(**COLORS), prints=2.0); st.model("robot"); own = st.mat
    def smooth(slot):                # tin has no fingerprints
        m = own(slot)
        for l in list(m["bsdf"].inputs["Normal"].links): m["links"].remove(l)
        return m
    st.mat = smooth; robot(st); say(st.triangles())
    for what in ("gray", "color", "light"):
        if what in DO: st.picture(f"{OUT}/robot-{what}", [(0, 6), (32, 12), (90, 6), (180, 10)], (0, 2.0, 0), 4.5, size=900, gray=what == "gray", light=what == "light", groups=(0,))
    if "bake" in DO and any(x in DO for x in ("gray", "color", "light")): sys.exit("bake alone: the bake starts this script twice more")
    if "bake" in DO: st.bake(); printed(st)
    if bake: st.write(quality=70)
