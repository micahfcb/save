"""World 3: a pop-up book with a paper stadium. Everything is folded card that somebody could cut and glue.

    <studio python> art/world/popup.py [all | mesh | prints]     writes public/models/world/popup*

The low tier has its own file popup-s.bin. Only what is far away is lighter there: the stadium around the fence, its crowd, the trees,
the clouds and the pages at the horizon. Everything that can come near is the same.

Everything folds in the same way. A thing stands on hinges on the page, and all its uprights turn around them together, while its
decks stay level (a parallelogram). A point at height h then lies at h * sin(a) above the page and h * cos(a) further back. So a
point needs only the direction in which it lies down, and the shader can fold the whole world.

The light is baked per point: how much of the lamp reaches this sheet (on the side where the lamp is), and how open the place is.
The layout comes from src/worlds/popup.ts. Run this again when it changes.
"""
import json, math, os, struct, subprocess, sys, zlib
import multiprocessing as mp
import numpy as np
import bpy  # noqa: F401  (brings mathutils)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", "..")); OUT = os.path.join(ROOT, "public", "models", "world", "popup")
sys.path[:0] = [HERE, os.path.join(HERE, "..", "lib")]
from studio import delta8, planes16, save_png          # noqa: E402
import popup_print as prints                            # noqa: E402

SPEC = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import {{popup}} from '{ROOT}/src/worlds/popup.ts'; console.log(JSON.stringify(popup))"], capture_output=True, text=True, check=True).stdout)
#: Toward the reading lamp: from the left and a little behind the jail. Its light is a disc, so that long shades get soft.
AZ, EL, SOFT = math.radians(-70), math.radians(37), .085
KEY = np.array([math.sin(AZ) * math.cos(EL), math.sin(EL), -math.cos(AZ) * math.cos(EL)])
#: The part of the pages that gets baked light: half width and half depth.
GROUND = (48, 42); GROUND_PX = (512, 448)
CROWD, AIR = 1, -1
#: Tall things slide down into the page when they hide something (src/scene/worlds/popup/tall.ts). How far, in metres. A string goes up when one of its towers goes down.
TALL = [q for q in SPEC["solids"] if q["h"] > 3.2]; DEPTH = {"light-tower": 9.3, "ticket-booth": 3.1, "scoreboard": 3.9}; NONE = np.zeros(4)
def sink_of(name, far): return np.array([far * (q["id"] == name) for q in TALL], float)


class Build:
    """Collects points. `at` places what follows (x, y, z, heading, size), `fold` is the direction in which it lies down, in its own space."""
    def __init__(s, place, fine=True): s.place = place; s.fine = fine; s.meshes = {}; s.stay(); s.rng = np.random.RandomState(4)
    def stay(s): s.at(0, 0, 0, math.pi); s.fold = (0, -1); s.delay = 0; s.kind = 0; s.phase = 0; s.thin = .35; s.into = "main"; s.sink = NONE
    def at(s, x, y, z, heading, size=1.0): c, n = math.cos(math.pi - heading), math.sin(math.pi - heading); s.R = np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]]); s.T = np.array([x, y, z], float); s.size = size; s.delay = min(1, math.hypot(x, z) / 48)

    def add(s, p, n, uv, tris, thick=0.0, inner=None):
        """inner: the places where the light is measured, a little away from the edges."""
        p, n, uv = np.asarray(p, float), np.asarray(n, float), np.asarray(uv, float); inner = p if inner is None else np.asarray(inner, float); d = s.R @ np.array([s.fold[0], 0, s.fold[1]])
        n = n / np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
        s.meshes.setdefault(s.into, []).append(dict(p=p * s.size @ s.R.T + s.T, n=n @ s.R.T, uv=uv, t=np.asarray(tris, int), s=inner * s.size @ s.R.T + s.T, thick=np.full(len(p), thick * s.size), thin=np.full(len(p), s.thin), phase=np.full(len(p), s.phase),
            fold=np.tile([d[0], d[2]], (len(p), 1)), delay=np.full(len(p), s.delay), kind=np.broadcast_to(np.asarray(s.kind, float), len(p)).copy(), sink=np.tile(s.sink / 32, (len(p), 1))))

    def uv(s, pic, st):
        x, y, w, h = s.place[pic]; st = np.clip(st, 0, 1); return np.column_stack([(x + .5 + st[:, 0] * (w - 1)) / 2048, (y + .5 + (1 - st[:, 1]) * (h - 1)) / 2048])

    def card(s, outline, o, u, v, thick=.06, front="cream", back=None, cell=9.0, box=None, edge="edge", flip=False, single=False):
        """A sheet cut along `outline`, given in the axes u and v from o. The front looks along u x v. thick 0: one sheet that is seen from both sides.
        single: far away, the back is the same sheet, and only the cut edge gives it thickness.
        box: the part of the outline plane that the picture covers. cell: longest distance between points, for the baked light."""
        o, u, v = (np.array(a, float) for a in (o, u, v)); n = np.cross(u, v); n /= np.linalg.norm(n); line = []
        for a, b in zip(outline, outline[1:] + outline[:1]):
            k = max(1, math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / cell)); line += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(k)]
        q = np.array(line); lo, hi = q.min(0), q.max(0); pts = [Vector(a) for a in line]
        for x in np.linspace(lo[0], hi[0], max(1, math.ceil((hi[0] - lo[0]) / cell)) + 1)[1:-1]:
            for y in np.linspace(lo[1], hi[1], max(1, math.ceil((hi[1] - lo[1]) / cell)) + 1)[1:-1]:
                if inside((x, y), q) and np.min(np.hypot(q[:, 0] - x, q[:, 1] - y)) > cell * .3: pts.append(Vector((x, y)))
        m = len(line); vs, _, tris, *_ = delaunay_2d_cdt(pts, [], [list(range(m))], 1, 1e-6); a = np.array([(x.x, x.y) for x in vs]); mid = q.mean(0); b = box or (*lo, *hi)
        st = np.column_stack([(a[:, 0] - b[0]) / (b[2] - b[0]), (a[:, 1] - b[1]) / (b[3] - b[1])]); near = a + (mid - a) * .04; w = o + a[:, :1] * u + a[:, 1:] * v; wi = o + near[:, :1] * u + near[:, 1:] * v; tris = [t if np.cross(a[t[1]] - a[t[0]], a[t[2]] - a[t[0]]) > 0 else t[::-1] for t in tris]
        nn = np.tile(n, (len(a), 1)); s.add(w + n * thick / 2, nn, s.uv(front, st), tris, thick, wi + n * thick / 2)
        if thick <= 0: return
        if flip: st = np.column_stack([1 - st[:, 0], st[:, 1]])
        if not single: s.add(w - n * thick / 2, -nn, s.uv(back or front, st), [t[::-1] for t in tris], thick, wi - n * thick / 2)
        s.rim(outline, o, u, v, n, thick, edge)

    def rim(s, outline, o, u, v, n, thick, edge="edge"):
        """The cut through the card, white, all around."""
        P, N, T = [], [], []; area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(outline, outline[1:] + outline[:1]))
        for a, b in zip(outline, outline[1:] + outline[:1]):
            A, B = o + a[0] * u + a[1] * v, o + b[0] * u + b[1] * v; side = np.cross(B - A, n) * (1 if area > 0 else -1); k = len(P); P += [A - n * thick / 2, B - n * thick / 2, B + n * thick / 2, A + n * thick / 2]; N += [side] * 4; T += [(k, k + 1, k + 2), (k, k + 2, k + 3)] if area > 0 else [(k, k + 2, k + 1), (k, k + 3, k + 2)]
        s.add(P, N, s.uv(edge, np.full((len(P), 2), .5)), T, 0)

    def quad(s, a, b, c, d, pic, nu=1, nv=1, box=(0, 0, 1, 1)):
        """A flat piece from its corners: lower left, lower right, upper right, upper left, seen from the front."""
        a, b, c, d = (np.array(x, float) for x in (a, b, c, d)); P, S, ST, T = [], [], [], []
        for j in range(nv + 1):
            for i in range(nu + 1):
                f, g = i / nu, j / nv; pt = lambda f, g: (a * (1 - f) + b * f) * (1 - g) + (d * (1 - f) + c * f) * g
                P.append(pt(f, g)); S.append(pt(f * .94 + .03, g * .9 + .05)); ST.append((box[0] + (box[2] - box[0]) * f, box[1] + (box[3] - box[1]) * g))
        for j in range(nv):
            for i in range(nu): k = j * (nu + 1) + i; T += [(k, k + 1, k + nu + 2), (k, k + nu + 2, k + nu + 1)]
        s.add(P, np.tile(np.cross(b - a, d - a), (len(P), 1)), s.uv(pic, np.array(ST)), T, 0, S)

    def strut(s, a, b, wide, face, thick=.05, pic="cream"):
        """A straight strip from a to b. face: the way its flat side looks."""
        a, b, face = (np.array(x, float) for x in (a, b, face)); v = b - a; L = np.linalg.norm(v); v /= L; u = np.cross(v, face); u /= np.linalg.norm(u); s.card([(-wide / 2, 0), (wide / 2, 0), (wide / 2, L), (-wide / 2, L)], a, u, v, thick, pic)

    def surface(s, f, nu, nv, pic, thick, box=(0, 0, 1, 1)):
        """A bent sheet with a cut edge. Its back is the same sheet. f(u, v) gives the place, both run from 0 to 1."""
        g = np.array([[f(i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)]); du, dv = np.gradient(g, axis=1), np.gradient(g, axis=0); n = np.cross(du, dv); n[np.linalg.norm(n, axis=2) < 1e-9] = Y; n /= np.linalg.norm(n, axis=2)[..., None]
        st = np.array([(box[0] + (box[2] - box[0]) * i / nu, box[1] + (box[3] - box[1]) * j / nv) for j in range(nv + 1) for i in range(nu + 1)]); T = []
        for j in range(nv):
            for i in range(nu): k = j * (nu + 1) + i; T += [(k, k + 1, k + nu + 2), (k, k + nu + 2, k + nu + 1)]
        s.add((g + n * thick / 2).reshape(-1, 3), n.reshape(-1, 3), s.uv(pic, st), T, thick)
        ring = [(0, i) for i in range(nu)] + [(j, nu) for j in range(nv)] + [(nv, i) for i in range(nu, 0, -1)] + [(j, 0) for j in range(nv, 0, -1)]; P, N, Q = [], [], []
        for (j, i), (l, k) in zip(ring, ring[1:] + ring[:1]):
            A, B, na, nb = g[j, i], g[l, k], n[j, i], n[l, k]; side = np.cross(B - A, na); c = len(P); P += [A - na * thick / 2, B - nb * thick / 2, B + nb * thick / 2, A + na * thick / 2]; N += [side] * 4; Q += [(c, c + 1, c + 2), (c, c + 2, c + 3)]
        s.add(P, N, s.uv("edge", np.full((len(P), 2), .5)), Q, 0)


def inside(p, q):
    x, y = p; a, b = q, np.roll(q, -1, 0); c = ((a[:, 1] > y) != (b[:, 1] > y)) & (x < (b[:, 0] - a[:, 0]) * (y - a[:, 1]) / np.where(b[:, 1] == a[:, 1], 1e-9, b[:, 1] - a[:, 1]) + a[:, 0]); return bool(c.sum() % 2)
def rect(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def disc(x, y, r, n=20): return [(x + r * math.cos(i * math.tau / n), y + r * math.sin(i * math.tau / n)) for i in range(n)]
def scallops(x0, x1, top, drop, n, k=4):
    """A strip whose lower edge is cut in half circles."""
    w = (x1 - x0) / n; low = [(x0 + (i + .5) * w - math.cos(j * math.pi / k) * w / 2, top - drop * .5 - math.sin(j * math.pi / k) * drop * .5) for i in range(n) for j in range(k + (i == n - 1))]; return low + [(x1, top), (x0, top)]
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)


# ------------------------------------------------------------------ people and cloth

#: The same people cut with fewer corners, for rows that nobody comes close to.
CALM_FAR = [(.07, 0), (.07, .62), (.23, .84), (.15, 1.12), (.3, 1.42), (.7, 1.42), (.85, 1.12), (.77, .84), (.93, .62), (.93, 0)]
GLAD_FAR = [(.16, 0), (0, 1.2), (.07, 1.42), (.22, 1.32), (.5, 1.45), (.78, 1.32), (.93, 1.42), (1, 1.2), (.84, 0)]


def people(b, count, x0, x1, y, z, size, first, thick=0.0):
    """One strip of paper people. They hang together, so they move together."""
    glad, calm = (prints.GLAD, prints.CALM) if b.fine or thick else (GLAD_FAR, CALM_FAR)
    kind = b.kind; b.kind = CROWD * size / 2; b.phase = b.rng.rand(); gap = (x1 - x0) / count
    for i in range(count):
        k = (first + i * 7 + i * i) % 10; w = size / 1.5; line = [((px - .5) * w, py * w) for px, py in (glad if prints.is_glad(k) else calm)]
        b.card(line, (x0 + (i + .5) * gap + b.rng.uniform(-.06, .06), y, z), X, Y, thick, f"person{k}", f"behind{k}", box=(-.5 * w, 0, .5 * w, size), flip=True)
    b.kind, b.phase = kind, 0


def string(b, p, q, sag, count, size=1.0, first=0, towers=()):
    """A string with pennants between two places in the world."""
    p, q = np.array(p, float), np.array(q, float); at = lambda t: p + (q - p) * t - np.array([0, sag * 4 * t * (1 - t), 0]); way = (q - p) / np.linalg.norm(q - p); b.stay(); b.into = "near"; b.sink = sum((sink_of(t, -8.0) for t in towers), NONE); b.delay = min(1, np.linalg.norm((p + q)[[0, 2]] / 2) / 48); d = (p + q)[[0, 2]]; b.fold = (d[0] / (np.linalg.norm(d) + 1e-6) * -1, d[1] / (np.linalg.norm(d) + 1e-6)); b.thin = .6
    n = count * 2
    for i in range(n):
        a, c = at(i / n), at((i + 1) / n); b.kind = [AIR * 2 * math.sin(math.pi * i / n), AIR * 2 * math.sin(math.pi * (i + 1) / n)] * 2; w = np.array([0, .035, 0]); b.phase = .3; b.quadline(a, c, w)
    for i in range(count):
        t = (i + .5) / count; c = at(t); u = way * size * .42; h = size * .95; amp = AIR * 2 * math.sin(math.pi * t); b.phase = .3
        for side in (-1, 1): out = np.cross(way, Y) * .05 * side; P = [c - u, c + u, c + out * 2.4 - np.array([0, h, 0])]; b.kind = [amp, amp, amp * 1.6]; b.add(P, [np.cross(way, Y) * side] * 3, b.uv(f"flag{(first + i) % 4}", np.array([(0, 1), (1, 1), (.5, 0)])), [(0, 1, 2)] if side < 0 else [(0, 2, 1)])
    b.kind = 0


def quadline(b, a, c, w): b.add([a - w, c - w, c + w, a + w], [np.cross(c - a, w)] * 4, b.uv("cream", np.full((4, 2), .5)), [(0, 1, 2), (0, 2, 3)])
Build.quadline = quadline


# ------------------------------------------------------------------ the things of the layout

def tabs(b, x0, x1, z, deep=.35, pic="white"):
    """Glue tabs at the foot of a front."""
    n = max(1, round((x1 - x0) / 1.4)); w = (x1 - x0) / n
    for i in range(n): a, c = x0 + (i + .12) * w, x0 + (i + .88) * w; b.quad((a, .03, z + deep), (c, .03, z + deep), (c - .1, .035, z), (a + .1, .035, z), pic)


def tower(b, x, z, h, look, wide=.85, far=False):
    """A lattice of folded strips with a board of round paper lamps, which look at `look`. far: its strips and lamps are single sheets."""
    b.at(x, 0, z, math.atan2(look[0] - x, -(look[1] - z))); lv = 4; half = lambda y: wide * (1 - .42 * y / h); th = 0 if far else .05 * h / 9
    for turn in range(4):
        c, n = [(1, 0), (0, 1), (-1, 0), (0, -1)][turn]; T = lambda u, y, o=0.0: np.array([u * c + (half(y) + o) * n, y, -u * n + (half(y) + o) * c]); face = (n, 0, c)
        for sgn in (-1, 1): b.strut(T(sgn * (half(0) - .13), 0), T(sgn * (half(h) - .13), h), .26, face, th, "white")
        ys = [h * (1 - (1 - i / lv) ** 1.0) for i in range(lv + 1)]
        for i in range(lv):
            y0, y1 = ys[i], ys[i + 1]; b.strut(T(-half(y0) + .1, y0, -.03), T(half(y1) - .1, y1, -.03), .15, face, th * .7, "coral" if i % 2 else "yellow"); b.strut(T(half(y0) - .1, y0, -.06), T(-half(y1) + .1, y1, -.06), .15, face, th * .7, "coral" if i % 2 else "yellow"); b.strut(T(-half(y1), y1, .03), T(half(y1), y1, .03), .2, face, th, "white")
        b.quad(T(-half(0) + .05, .03, .3), T(half(0) - .05, .03, .3), T(half(0) - .15, .04), T(-half(0) + .15, .04), "white")
        b.card([(0, 0), (.75, 0), (0, 2.1)], T(0, 0, -.02), face, Y, th, "coral" if turn % 2 else "teal"); b.quad(T(-.3, .035, .8), T(.3, .035, .8), T(.3, .035, .02), T(-.3, .035, .02), "white")
    k = h / 9; b.card(rect(-1.55 * k, h - .5 * k, 1.55 * k, h + 1.55 * k), (0, 0, half(h) + .14 * k), X, Y, .09 * k, "teal", "brace", 1.1 * k); b.card(rect(-1.7 * k, h + 1.5 * k, 1.7 * k, h + 1.72 * k), (0, 0, half(h) + .22 * k), X, Y, .26 * k, "white"); thin, b.thin = b.thin, .9
    for i in range(3):
        for j in range(2): b.kind = 0; b.card(disc((i - 1) * .98 * k, h + (.02 + j * .98) * k, .43 * k, 14), (0, 0, half(h) + .30 * k), X, Y, 0 if far else .08 * k, "lamp", "glow")
    b.thin = thin


def booth(b):
    w, d, h = 1.5, 1.3, 2.75
    for face, half, deep, pic in ((0, w, d, "booth"), (1, d, w, "boothside"), (2, w, d, "teal"), (3, d, w, "boothside")):
        c, n = [(1, 0), (0, 1), (-1, 0), (0, -1)][face]; u, o = (c, 0, -n), np.array([n, 0, c]) * (deep - .04); b.card(rect(-half, 0, half, h), o, u, Y, .08, pic, "back", 1.0)
        q = lambda s, y, r: np.array([c * s + n * r, y, -n * s + c * r]); e = half + .32; r = deep + .32
        b.card([(-e, 0), (e, 0), (.14, 1.62), (-.14, 1.62)], q(0, h - .05, r), u, (np.array([0, 1.25, 0]) - np.array([n, 0, c]) * (r - .10)) / 1.62, .07, "roof0", "back", 1.2, box=(-1.9, 0, 1.9, 1.7)); b.card(scallops(-e, e, 0, .42, round(e * 2 / .45)), q(0, h, r + .02), u, Y, .05, "white", "back"); b.quad(q(-half + .1, .03, deep + .35), q(half - .1, .03, deep + .35), q(half - .25, .04, deep), q(-half + .25, .04, deep), "white")
    b.card(rect(-1, 0, 1, 1.25), (0, 3.5, 1.15), X, Y, .1, "ticket", "ticket", flip=True); b.strut((0, 3.3, 1.05), (0, 4.6, 1.05), .3, Z, .06); b.kind = 0


def scoreboard(b):
    for x in (-1.45, 1.45): b.quad((x - .1, .03, -1.6), (x + .1, .03, -1.6), (x + .1, .04, -.3), (x - .1, .04, -.3), "yellow"); b.card(rect(-.26, 0, .26, 2.3), (x, 0, .3), X, Y, .07, "cream", "back"); b.card(rect(-.3, 0, .3, 2.3), (x - .24, 0, 0), Z, Y, .07, "cream", "back"); b.card(rect(-.3, 0, .3, 2.3), (x + .24, 0, 0), Z, Y, .07, "cream", "back"); b.card([(0, 0), (.9, 0), (0, 2.0)], (x, 0, -.3), (0, 0, -1), Y, .07, "coral", "coral"); tabs(b, x - .3, x + .3, .34)
    b.card(rect(-2.2, 0, 2.2, 2.75), (0, 2.05, .42), X, Y, .12, "board", "back", 1.1); b.card(rect(-2.12, 0, 2.12, 2.65), (0, 2.1, -.3), X, Y, .08, "brace", "brace", 1.1)
    for x in (-2.1, 2.1): b.quad((x, 2.1, -.3 if x < 0 else .4), (x, 2.1, .4 if x < 0 else -.3), (x, 4.75, .4 if x < 0 else -.3), (x, 4.75, -.3 if x < 0 else .4), "teal")
    b.quad((-2.1, 4.76, .4), (2.1, 4.76, .4), (2.1, 4.76, -.3), (-2.1, 4.76, -.3), "white")
    b.card(scallops(-2.3, 2.3, 0, .3, 10), (0, 4.95, .52), X, Y, .06, "yellow", "yellow"); b.card(rect(-2.3, 0, 2.3, .16), (0, 4.93, .52), X, Y, .1, "white")
    for r, z, pic in ((.78, .30, "yellow"), (.62, .42, "cream"), (.5, .56, "sign0")): b.card(disc(0, 0, r, 22), (0, 5.45, z), X, Y, .07, pic, "sign1", box=(-r * 1.55, -r * 1.55, r * 1.55, r * 1.55) if pic != "cream" else None)


def bench(b):
    b.card(rect(-1.5, 0, 1.5, .42), (0, 0, .36), X, Y, .06, "deep", "back"); b.quad((-1.5, .45, .42), (1.5, .45, .42), (1.5, .45, -.12), (-1.5, .45, -.12), "yellow"); b.card(rect(-1.5, 0, 1.5, .78), (0, .43, -.14), X, (0, .97, -.24), .06, "roof1", "plinth", box=(-1.6, -.2, 1.6, .95))
    for x in (-1.5, 1.5): b.card([(-.5, 0), (.42, 0), (.42, .5), (0, .55), (-.26, 1.25), (-.5, 1.25)], (x, 0, 0), (0, 0, 1), Y, .08, "teal", "teal")
    tabs(b, -1.4, 1.4, .42)


# ------------------------------------------------------------------ the stadium around the pitch

def block(b, x, z, heading, wide, v, first, roof):
    """Eight metres of a stand: a printed front, five steps with a strip of people on each, two cut side walls and a roof."""
    b.at(x, 0, z, heading); lo, step, deep, n = 1.5, .95, 1.35, 5; w = wide / 2; cut = 4 if b.fine else 2; top = lo + step * (n - 1)
    b.quad((-w, 0, 0), (w, 0, 0), (w, lo, 0), (-w, lo, 0), f"front{v}", 5 if b.fine else 3, 2 if b.fine else 1); tabs(b, -w, w, 0, .5)
    for i in range(n):
        y, d = lo + step * i, -deep * i; b.quad((-w, y, d), (w, y, d), (w, y, d - deep), (-w, y, d - deep), "cream", cut, 1)
        if i: b.quad((-w, y - step, d), (w, y - step, d), (w, y, d), (-w, y, d), f"row{v}", cut, 1)
        people(b, 7, -w + .2, w - .2, y + .02, d - .55, 1.55, first + i * 3)
    back = -deep * n; side = [(0, 0), (.16, 0), (.16, lo + .2)]
    for i in range(1, n): side += [(-deep * i + .16, lo + .2 + step * (i - 1)), (-deep * i + .16, lo + .2 + step * i)]
    side += [(back + .35, top + .2), (back + .35, top + 3.3), (back - .1, top + 3.3), (back - .1, 0)]
    for sx in (-1, 1): b.card(side, (sx * (w + .03), 0, 0), Z, Y, .12 if b.fine else 0, "white", "white", 2.2 if b.fine else 9)
    for sx in (-1, 1): x = sx * (w - .35); b.card([(0, 0), (4.4, 0), (.7, 3.1), (0, 3.1)], (x, 0, .02), Z, Y, .12, "cream", "cream", 2.2); lo_, hi_ = sorted((x, x - sx)); b.quad((lo_, .035, 4.2), (hi_, .035, 4.2), (hi_, .035, .7), (lo_, .035, .7), "white")
    b.quad((-w, top, back), (w, top, back), (w, top + 3.2, back), (-w, top + 3.2, back), "deep", cut, 3 if b.fine else 2)
    if roof:
        a, c = np.array([0, top + 3.1, back - .2]), np.array([0, top + 3.9, back + 4.6]); v2 = (c - a) / np.linalg.norm(c - a); L = np.linalg.norm(c - a); b.thin = .8; b.card(rect(-w - .1, 0, w + .1, L), a, (-1, 0, 0), v2, .12, f"roof{v}", f"roof{v}", 2.0); b.card(scallops(-w - .1, w + .1, 0, .75, 9), c + np.array([0, .02, .06]), X, Y, .08 if b.fine else 0, "white", "white"); b.thin = .35


def stadium(b):
    b.into = "ring"; n = 0
    for (cx, cz, h, count) in ((0, -30.5, math.pi, 5), (0, 30.5, 0, 5), (-32.5, 0, math.pi / 2, 4), (32.5, 0, -math.pi / 2, 4)):
        for i in range(count):
            u = (i - (count - 1) / 2) * 8.45; rx, rz = (u, 0) if cx == 0 else (0, u); block(b, cx + rx, cz + rz, h, 8.1, i % 2, n * 3, True); n += 1
    for x, z in ((-26.5, -35), (26.5, -35), (-26.5, 35), (26.5, 35)): tower(b, x, z, 12.5, (0, 0), 1.0, far=True)


def pages(b):
    """More pages of the book. Left and right the sheets lift, each a little higher than the one before it, so that their printed white
    edges show as a stack. In the corners they come closer in, where the hero sees them beside the stands."""
    b.stay(); b.into = "ring"; b.thin = .75; b.delay = .95
    for sx in (-1, 1):
        for j in range(7):
            L, end = 3.4 + j * 1.85, math.radians(84 - j * 2.5); ts = np.linspace(0, 1, 41); ang = end * ts ** .6; cx, cy = np.concatenate([[0], np.cumsum(np.cos(ang[1:]) * L / 40)]), np.concatenate([[0], np.cumsum(np.sin(ang[1:]) * L / 40)]); b.fold = (sx, 0)
            def f(u, v, j=j, cx=cx, cy=cy, sx=sx):
                z = 45 - 90 * v; t = u if sx > 0 else 1 - u; q = min(1, max(0, (abs(z) - 17) / 13)); x0 = 43 - 11.5 * q * q * (3 - 2 * q) + j * .85; lift = 1 + .09 * math.sin(z * .11 + j * 2.1); return np.array([sx * (x0 + np.interp(t, ts, cx)), .05 + lift * np.interp(t, ts, cy), z])
            far = 1 - L / 14.5; b.surface(f, 5 if b.fine else 4, 12 if b.fine else 8, f"leaf{j % 3}", .24, box=(far, 0, 1, 1) if sx > 0 else (1, 0, far, 1))


def fan(b):
    """A folded half round that rises out of the gutter behind the jail, in two wings. It is calm, so that the jail stands clear of the crowd."""
    b.at(0, 0, -22.2, math.pi); b.into = "ring"; b.thin = .55; n, R = 24, 10.6
    def pt(i, r): a = math.pi * i / n; x, y = -r * math.cos(a), r * math.sin(a); return np.array([x, y, -.22 * abs(x) + (.5 if i % 2 else -.1) * r / R])
    for i in range(n):
        pic = "teal" if i % 2 else "deep"; b.quad(pt(i, 1.5), pt(i, R - 1.3), pt(i + 1, R - 1.3), pt(i + 1, 1.5), pic, 4, 1); b.quad(pt(i, R - 1.3), pt(i, R), pt(i + 1, R), pt(i + 1, R - 1.3), "yellow" if i % 2 else "cream", 1, 1)
        o = np.array([0, 0, .1]); b.quad(pt(i, R) - o, pt(i + 1, R) - o, pt(i + 1, R) + o, pt(i, R) + o, "edge")


def fence(b):
    """The zigzag strip that ends the arena. Every second face shows a sign."""
    b.into = "ring"; n, R = 168, 23.4; b.thin = .6
    pt = lambda i, y: np.array([(R + (.3 if i % 2 else -.3)) * math.sin(i * math.tau / n), y, -(R + (.3 if i % 2 else -.3)) * math.cos(i * math.tau / n)])
    for i in range(n):
        b.stay(); b.into = "ring"; b.thin = .6; m = (i + .5) * math.tau / n; b.fold = (math.sin(m), math.cos(m) * -1); b.delay = .42 + .1 * (i % 2); a, c = pt(i, 0), pt(i + 1, 0); up = np.array([0, .98, 0]); b.quad(c, a, a + up, c + up, f"sign{i % 8}"); o = np.array([math.sin(m), 0, -math.cos(m)]) * .05; b.quad(c + up - o, a + up - o, a + up + o, c + up + o, "edge")


def garden(b):
    """Trees of two sheets that are slotted into each other, in the corners, and low bushes of one folded sheet behind the zigzag strip."""
    b.into = "ring"; rng = np.random.RandomState(8)
    round_ = [(-.08, 0), (.08, 0), (.08, .5)] + [(.62 * math.sin(a) * (1 + .09 * math.cos(a * 9)), 1.25 - .75 * math.cos(a) * (1 + .05 * math.cos(a * 9))) for a in np.linspace(.25, math.tau - .25, 27 if b.fine else 13)] + [(-.08, .5)]
    pine = [(-.07, 0), (.07, 0), (.07, .3), (.62, .3), (.34, .82), (.5, .82), (.25, 1.3), (.36, 1.3), (0, 2), (-.36, 1.3), (-.25, 1.3), (-.5, .82), (-.34, .82), (-.62, .3), (-.07, .3)]
    for sx, sz in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        for x, z, kind, size in ((25.2, 26.2, 0, 2.3), (30.6, 24.5, 1, 2.7), (27.5, 34, 2, 2.4), (28.6, 22.0, 2, 1.7), (24.6, 31.5, 1, 2.5)):
            x, z = x + rng.uniform(-.8, .8), z + rng.uniform(-.8, .8); b.at(sx * x, 0, sz * z, rng.uniform(0, 3), size); b.thin = .55; line = pine if kind == 1 else round_
            for u in (X, Z): b.card(line, (0, 0, 0), u, Y, .05, f"tree{kind}", f"tree{kind}", 1.0, box=(-.765, 0, .765, 2), single=True)
    bush = [(-1, 0), (1, 0)] + [(math.cos(a) * (1 + .06 * math.cos(a * 11)), .12 + .9 * math.sin(a) * (1 + .08 * math.cos(a * 11))) for a in np.linspace(0.05, math.pi - .05, 17 if b.fine else 9)]
    for i in range(18):
        a = (i + .5) / 18 * math.tau; r = 25.3 + rng.uniform(0, 1.6); x, z = r * math.sin(a), -r * math.cos(a); size = rng.uniform(.75, 1.15); b.at(x, 0, z, math.atan2(-x, z) + rng.uniform(-.3, .3), size); b.thin = .55
        b.card(bush, (0, 0, 0), X, Y, .06, "bush", cell=1.2, single=True); b.card([(px * .7, py * .7) for px, py in bush], (.5, 0, .45), (.94, 0, .34), Y, .06, "tree2", cell=1.2, box=(-1, 0, 1, 2), single=True)


def clouds(b):
    """Three sheets with air between them, on two strings."""
    b.into = "clouds"; rng = np.random.RandomState(12)
    for x, y, z, k in ((-39, 14.5, -40, 1.05), (-7, 15.8, -50, .9), (15, 14.6, -46, 1.1), (36, 15.5, -40, 1.0), (39, 14.5, -8, 1.0), (40, 17, 19, 1.1), (-40, 15.6, -16, 1.1), (-39, 14.2, 12, .95), (-23, 15, 44, 1.05), (4, 16.5, 47, 1.0), (27, 14.2, 43, .95)):
        b.at(x, y, z, math.atan2(-x, z), k); b.fold = (0, 0); b.delay = 0; b.phase = rng.rand(); b.kind = AIR * 3
        for j, (scale, o) in enumerate(((1.0, .7), (1.18, 0), (1.3, -.8))):
            blobs = [(-2.6, .1, 1.0), (-1.3, .75, 1.35), (.35, 1.05, 1.55), (1.8, .5, 1.2), (3.0, .05, .8)]; blobs = [(bx + rng.uniform(-.3, .3), by + rng.uniform(-.15, .2), br * rng.uniform(.9, 1.1)) for bx, by, br in blobs]
            top = [(px * scale + (j - 1) * .6, max(max((by + math.sqrt(max(0, br * br - (px - bx) ** 2)) for bx, by, br in blobs)), -.3) * scale) for px in np.linspace(3.7, -3.5, 22 if b.fine else 15)]; low = [(px * scale + (j - 1) * .6, (-.62 - .16 * math.sin(px * 2.2 + j)) * scale) for px in np.linspace(-3.45, 3.6, 6)]
            b.thin = .85; b.card(low + top, (0, 0, o), X, Y, .14, f"cloud{j}", cell=1.7, single=True)
        for sx in (-1.7, 1.9): b.card(rect(-.035, 0, .035, 26), (sx, 1, 0), X, Y, 0, "white")
    b.stay()


# ------------------------------------------------------------------ rounds 2 and 3: other things on the strings and behind the fence

def around(b, degrees, r, y=0, size=1.0):
    """A place on a round behind the fence. 0 is behind the jail. What stands there looks to the middle."""
    a = math.radians(degrees); x, z = r * math.sin(a), -r * math.cos(a); b.at(x, y, z, math.atan2(-x, z), size); b.fold = (0, 0) if y else (0, -1); b.delay = 0 if y else .7; b.kind = AIR * 3 if y else 0; b.phase = b.rng.rand()

def rays(n, r, inner, turn=0): return [((r if i % 2 == 0 else inner) * math.sin(turn + i * math.pi / n), (r if i % 2 == 0 else inner) * math.cos(turn + i * math.pi / n)) for i in range(2 * n)][::-1]
def on_string(b): b.quad((-.03, 0, -.04), (.03, 0, -.04), (.03, 24, -.04), (-.03, 24, -.04), "white")
#: Where things hang: degrees, distance, height, size. Not before the lamp in the sky, and not behind the sign of the jail.
HUNG = [(-52, 46, 13.5, 1.0), (-37, 52, 16.5, .8), (-11, 47, 17.5, .8), (10, 50, 14.8, 1.05), (22, 45, 12.6, .8), (38, 50, 15.4, 1.1), (62, 44, 13.8, .85), (88, 46, 16.5, 1), (114, 48, 15, .8), (140, 46, 16.5, 1), (166, 50, 15, .85), (-168, 47, 17, 1), (-140, 48, 15, .8), (-114, 46, 16.5, 1), (-84, 47, 15, .9), (-67, 50, 18, .7)]

def snow(b):
    """Round 2: cut stars of snow, and paper snowmen who watch over the fence."""
    b.into = "snow"; arm = [(.36, -.075), (.52, -.27), (.64, -.21), (.55, -.07), (.74, -.07), (.84, -.16), (1, 0), (.84, .16), (.74, .07), (.55, .07), (.64, .21), (.52, .27), (.36, .075)]
    for d, r, y, k in HUNG:
        around(b, d, r, y, 3.1 * k); b.thin = .8; t = b.rng.uniform(0, 1); line = [(a * math.cos(t + i * math.pi / 3) - c * math.sin(t + i * math.pi / 3), a * math.sin(t + i * math.pi / 3) + c * math.cos(t + i * math.pi / 3)) for i in range(6) for a, c in arm]; b.card(line, (0, 0, 0), X, Y, 0, "white"); on_string(b)
    for i, (d, k) in enumerate(((-38, 1.0), (43, 1.1), (104, 1.0), (152, 1.1), (-150, 1.0), (-98, 1.1))):
        around(b, d, 25.6, 0, 1.5 * k); b.thin = .5; b.card(disc(0, .72, .82, 14), (0, 0, 0), X, Y, .07, "white", single=True); b.card(disc(0, 1.86, .56, 12), (0, 0, .07), X, Y, .07, "white", single=True); w = "coral" if i % 2 else "yellow"
        b.card(rect(-.46, 1.30, .46, 1.50), (0, 0, .16), X, Y, 0, w); b.card([(.12, .72), (.38, .66), (.40, 1.36), (.14, 1.40)], (0, 0, .18), X, Y, 0, w)
        b.card(rect(-.62, 2.20, .62, 2.32), (0, 0, .17), X, Y, 0, "navy"); b.card(rect(-.38, 2.30, .38, 2.86), (0, 0, .15), X, Y, 0, "navy"); b.card([(0, 1.90), (0, 1.76), (.52, 1.80)], (0, 0, .2), X, Y, 0, "coral")
        for sx in (-.2, .2): b.card(disc(sx, 2.02, .06, 6), (0, 0, .13), X, Y, 0, "navy")
        for y in (.55, .85): b.card(disc(0, y, .07, 6), (0, 0, .06), X, Y, 0, "navy")
        for sx in (-1, 1): b.card([(sx * .7, .92), (sx * .72, 1.02), (sx * 1.42, 1.62), (sx * 1.46, 1.54)][::sx], (0, 0, -.06), X, Y, 0, "kraft")
    b.stay()

def night(b):
    """Round 3: paper fireworks of three cut stars each, five-pointed stars between them, and round paper lamps behind the fence."""
    b.into = "night"; looks = [("coral", "yellow", "white"), ("yellow", "white", "coral"), ("pink", "white", "yellow"), ("mint", "white", "yellow")]
    for i, (d, r, y, k) in enumerate(HUNG):
        around(b, d, r, y, 4 * k); b.thin = .9; t = b.rng.uniform(0, 1)
        if i % 4 == 1: b.card(rays(5, .62, .27), (0, 0, 0), X, Y, .06, "yellow", single=True); on_string(b); continue
        for (n, out, hole), o, pic in zip(((14, 1, .34), (11, .66, .24), (8, .34, .13)), (0, .06, .12), looks[i % 4]): b.card(rays(n, out, hole, t + o * 3), (0, 0, o), X, Y, 0, pic)
        for j in range(14): a = t + (j + .5) * math.tau / 14; c, s = math.sin(a), math.cos(a); q = lambda u, v: (u * c + v * s, u * s - v * c); b.card([q(.72, 0), q(.84, .045), q(1.0, 0), q(.84, -.045)], (0, 0, .03), X, Y, 0, looks[i % 4][1])
        on_string(b)
    for i in range(16):
        around(b, 11.25 + i * 22.5, 24.7); b.thin = .3; b.card(rect(-.05, 0, .05, 2.3), (0, 0, 0), X, Y, 0, "deep"); b.thin = .9; o = (0, 2.75, 0)
        for u in (X, Z): b.card(disc(0, 0, .5, 10), o, u, Y, 0, "glow")
    b.stay()

THINGS = {"snow": snow, "night": night}


# ------------------------------------------------------------------ the parts that move while playing. They stand in the middle and look along +z.

def stand(b):
    """The stand on its tab: a springy zigzag wall in a frame, with a strip of people on top."""
    b.stay(); b.into = "stand"; w = 2.7; n = 10; x0 = -2.46; s = 2 * -x0 / n; b.card(rect(-w, 0, w, .44), (0, 0, .47), X, Y, .07, "plinth", "back", 1.4); tabs(b, -w, w, .5, .32); b.thin = .55
    for i in range(n):
        a, c = x0 + i * s, x0 + (i + 1) * s; za, zc = (.42, -.1) if i % 2 == 0 else (-.1, .42); h0, h1 = .40, 2.3
        b.quad((a, h0, za), (c, h0, zc), (c, h1, zc), (a, h1, za), "pleat", 1, 2, (0, 0, .5, 1) if i % 2 == 0 else (.5, 0, 1, 1))
    b.thin = .35
    for sx in (-1, 1): b.card(rect(-.5, 0, .5, 2.42), (sx * (w - .1), 0, 0), Z, Y, .09, "teal", "teal", 1.2); b.card(rect(-.14, 0, .14, 2.42), (sx * (w - .19), 0, .47), X, Y, .07, "cream", "cream", 1.2)
    b.card(rect(-w, -.52, w, .52), (0, 2.42, 0), X, (0, 0, -1), .07, "cream", "cream", 1.4); b.card(rect(-w, 0, w, .26), (0, 2.42, .47), X, Y, .06, "row0", "back", 1.4, box=(-4, 0, 4, 1)); b.card(rect(-w, 0, w, .42), (0, 0, -.47), X, Y, .07, "teal", "back", 1.4)
    for x in (-1.7, 0, 1.7): b.card([(0, 0), (.42, 0), (.06, 2.3), (0, 2.3)], (x, 0, -.5), (0, 0, -1), Y, .07, "coral", "coral", 1.2); b.quad((x + .3, .03, -.95), (x - .3, .03, -.95), (x - .26, .035, -.5), (x + .26, .035, -.5), "white")
    people(b, 5, -2.4, 2.4, 2.45, .12, 1.0, 2, .05); b.phase = .5; people(b, 4, -2.0, 2.0, 2.45, -.28, 1.12, 5, .05)


def tab(b):
    """A pull tab with the head of an arrow. It slides under a paper strap."""
    b.stay(); b.into = "tab"; line = [(-.46, -1.75), (.46, -1.75), (.46, .10), (.80, .10), (0, 1.05), (-.80, .10), (-.46, .10)]; b.kind = 1; b.card([(x, -y) for x, y in line][::-1], (0, .10, 0), X, (0, 0, -1), .09, "tab", "yellow", .35, box=(-.80, 1.75, .80, -1.05)); b.kind = 0
    b.card(rect(-.52, -.15, .52, .15), (0, .185, -1.2), X, (0, 0, -1), .05, "coral", "coral")
    for sx in (-1, 1): b.card(rect(0, -.15, .17, .15), (sx * .52, .185, -1.2), (sx * .5, -.86, 0), (0, 0, -sx), .05, "coral", "coral"); b.card(rect(0, -.15, .16, .15), (sx * .60, .03, -1.2), (sx, 0, 0), (0, 0, -sx), .04, "coral", "coral")


def solids(b):
    b.into = "near"
    for s in SPEC["solids"]:
        x, _, z = s["pos"]; b.stay(); b.into = "near"; b.sink = sink_of(s["id"], DEPTH.get(s["look"], 0))
        if s["look"] == "light-tower": tower(b, x, z, s["h"], (0, 2))
        else: b.at(x, 0, z, s["turn"]); dict([("ticket-booth", booth), ("scoreboard", scoreboard), ("bench", bench)])[s["look"]](b)


def strings(b):
    string(b, (-16.2, 8.6, -9), (16.2, 8.6, -9), 1.5, 22, 1.0, 0, ("tower-west", "tower-east"))
    for sx in (-1, 1):
        for q, n, sag in (((sx * 26.3, 11.5, -34.6), 14, 1.6), ((sx * 32, 8.6, 6), 12, 1.6)): string(b, (sx * 16.8, 8.9, -9), q, sag, n, .95, 1 + (sx > 0), ("tower-east" if sx > 0 else "tower-west",))
    b.stay()


# ------------------------------------------------------------------ light

TREES = {}
def cast(args):
    """Light for some points: (kind, places, normals, thicknesses)."""
    which, S, N, thick = args; tree = TREES[which]; rng = np.random.RandomState(int(abs(S).sum() * 97) % 99991); keys, sky, out = 24, 28, np.zeros((len(S), 2)); a = np.cross(KEY, Y); a /= np.linalg.norm(a); c = np.cross(a, KEY)
    r = np.sqrt((np.arange(keys) + .5) / keys) * SOFT; t = np.arange(keys) * 2.39996; lamp = KEY + a * (r * np.cos(t))[:, None] + c * (r * np.sin(t))[:, None]; lamp /= np.linalg.norm(lamp, axis=1)[:, None]; u = (np.arange(sky) + .5) / sky; q = np.arange(sky) * 2.39996; reach = 7.0
    for i, (p, n, th) in enumerate(zip(S, N, thick)):
        lit = p + n * .025 if n @ KEY > 0 else p - n * (th + .025); o = Vector(lit); out[i, 0] = sum(tree.ray_cast(o, Vector(d), 90)[0] is None for d in lamp) / keys
        e = np.cross(n, (0.31, .9, .2) if abs(n[1]) < .9 else X); e /= np.linalg.norm(e); f = np.cross(n, e); w = q + rng.uniform(0, 6.28); d = n * np.sqrt(1 - u)[:, None] + e * (np.sqrt(u) * np.cos(w))[:, None] + f * (np.sqrt(u) * np.sin(w))[:, None]; o = Vector(p + n * .025); s = 0
        for k in range(sky): h = tree.ray_cast(o, Vector(d[k]), reach); s += 1 if h[0] is None else (h[3] / reach) ** .6
        out[i, 1] = s / sky
    return out


def light(pool, which, S, N, thick):
    k = max(1, len(S) // 900); return np.concatenate(pool.map(cast, [(which, a, n, t) for a, n, t in zip(np.array_split(S, k), np.array_split(N, k), np.array_split(thick, k))]))


def soup(parts, floor=True, only=lambda m: True):
    V, F, k = [], [], 0
    for m in parts:
        if not only(m): continue
        V.append(m["p"]); F.append(m["t"] + k); k += len(m["p"])
    if floor: V.append(np.array([(-120, 0, -120), (-120, 0, 120), (120, 0, 120), (120, 0, -120)], float)); F.append(np.array([(k, k + 1, k + 2), (k, k + 2, k + 3)]))
    return BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(F).tolist())


def jail(b):
    """The clay jail stands in its place while the light is measured."""
    j = SPEC["jail"]; b.stay(); b.into = "jail"; x, _, z = j["pos"]; w, d = j["w"] / 2, j["d"] / 2
    for a, c in (((-w, d), (-1.8, d)), ((1.8, d), (w, d)), ((w, d), (w, -d)), ((w, -d), (-w, -d)), ((-w, -d), (-w, d))): b.quad((x + a[0], 0, z + a[1]), (x + c[0], 0, z + c[1]), (x + c[0], 5.4, z + c[1]), (x + a[0], 5.4, z + a[1]), "cream")


# ------------------------------------------------------------------ files

def whole(parts):
    out = {k: np.concatenate([m[k] for m in parts]) for k in ("p", "n", "uv", "s", "thick", "thin", "phase", "fold", "delay", "kind", "sink")}; k, T = 0, []
    for m in parts: T.append(m["t"] + k); k += len(m["p"])
    out["t"] = np.concatenate(T); return out


def slices(m, count=6):
    """Cuts a ring around the middle into pieces, so that what is behind the camera costs nothing."""
    c = m["p"][m["t"]].mean(1); k = np.floor((np.arctan2(c[:, 0], -c[:, 2]) / math.tau + .5 / count) % 1 * count).astype(int)
    for i in range(count):
        t = m["t"][k == i]; use, inv = np.unique(t, return_inverse=True); yield {n: (inv.reshape(-1, 3) if n == "t" else v[use]) for n, v in m.items()}


def write(tail, meshes, extra):
    head, blob = {"meshes": [], **extra}, b""
    for name, m in meshes.items():
        lo, hi = m["p"].min(0), m["p"].max(0); hi = np.maximum(hi, lo + 1e-5); u8 = lambda x: delta8(np.round(np.clip(x, 0, 1) * 255)); i8 = lambda x: delta8(np.round(np.clip(x, -1, 1) * 127) + 128)
        data = [planes16(np.round((m["p"][:, k] - lo[k]) / (hi[k] - lo[k]) * 65535)) for k in range(3)] + [planes16(np.round(m["uv"][:, k] * 65535)) for k in range(2)] + [i8(m["n"][:, k]) for k in range(3)]
        data += [u8(m["light"][:, 0]), u8(m["light"][:, 1]), u8(m["thin"]), u8(m["phase"]), i8(m["fold"][:, 0]), i8(m["fold"][:, 1]), i8(m["delay"]), i8(m["kind"] / 4), *([i8(m["sink"][:, k]) for k in range(4)] if m["sink"].any() else []), planes16(m["t"].ravel())]
        assert len(m["p"]) < 65536, name; blob += b"".join(data); head["meshes"].append({"name": name, "verts": len(m["p"]), "tris": len(m["t"]), "min": [round(float(x), 5) for x in lo], "max": [round(float(x), 5) for x in hi], **({"sinks": True} if m["sink"].any() else {})})
    h = json.dumps(head, separators=(",", ":")).encode(); h += b" " * (-len(h) % 4); open(f"{OUT}{tail}.bin", "wb").write(zlib.compress(struct.pack("<I", len(h)) + h + blob, 9)); print({m["name"]: (m["tris"], m["verts"]) for m in head["meshes"]}, "all", sum(m["tris"] for m in head["meshes"]), f"{os.path.getsize(OUT + '.bin') / 1024:.0f} kB", flush=True)


def picture(a, name, quality, alpha=100):
    tmp = f"/tmp/save-{name}.png"; save_png(tmp, (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); f = f"{OUT}-{name}.webp"; subprocess.run(["cwebp", "-quiet", "-m", "6", "-q", str(quality), "-alpha_q", str(alpha), "-exact", "-sharp_yuv", tmp, "-o", f], check=True); os.remove(tmp); print(os.path.basename(f), f"{os.path.getsize(f) / 1024:.0f} kB", flush=True)
half = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2, -1).mean((1, 3))


def bake(place, fine):
    """Builds the world and measures its light. Gives the meshes, the light on the pages as a picture, and the things of the later rounds."""
    b = Build(place, fine); solids(b); strings(b); stadium(b); b.stay(); pages(b); fan(b); fence(b); garden(b); clouds(b); stand(b); tab(b); jail(b)
    if fine: [make(b) for make in THINGS.values()]
    still = [m for k in ("near", "ring", "jail") for m in b.meshes[k]]; hangs = lambda m: m["kind"].min() < 0; TREES.update({k: soup(still + b.meshes[k]) for k in THINGS if fine})
    TREES["world"] = soup(still + b.meshes["clouds"]); TREES["ground"] = soup(still, False, lambda m: not hangs(m)); TREES["free"] = soup(still, False, lambda m: not hangs(m) and not m["sink"].any()); TREES["tab"] = soup(b.meshes["tab"]); big = {k: whole(v) for k, v in b.meshes.items() if k not in ("jail", "stand")}
    # A stand looks toward its tab. The lamp meets each one from another side, so each gets its own light, in its own place.
    turned = {}
    for i, q in enumerate(p for p in SPEC["props"] if p.get("solid")):
        on = q["solid"]["on"]; x, _, z = on["pos"]; f = np.array([math.sin(on["turn"]), -math.cos(on["turn"])]); f = f if (q["pos"][0] - x) * f[0] + (q["pos"][2] - z) * f[1] >= 0 else -f; b.at(x, 0, z, math.atan2(f[0], -f[1]))
        m = whole(b.meshes["stand"]); there = {**m, "p": m["p"] @ b.R.T + b.T, "s": m["s"] @ b.R.T + b.T, "n": m["n"] @ b.R.T}; turned[f"stand{i}"] = (m, there); TREES[f"stand{i}"] = soup(still + [there])
    with mp.get_context("fork").Pool(4) as pool:
        for k, m in big.items(): m["light"] = light(pool, k if k in TREES else "world", m["s"], m["n"], m["thick"])
        for k, (m, there) in turned.items(): m["light"] = light(pool, k, there["s"], there["n"], there["thick"]); big[k] = m
        gx, gz = np.meshgrid((np.arange(GROUND_PX[0]) + .5) / GROUND_PX[0] * 2 - 1, (np.arange(GROUND_PX[1]) + .5) / GROUND_PX[1] * 2 - 1); S = np.column_stack([gx.ravel() * GROUND[0], np.full(gx.size, .005), gz.ravel() * GROUND[1]]); g = light(pool, "ground", S, np.tile([0., 1, 0], (len(S), 1)), np.zeros(len(S))).reshape(*gx.shape, 2); free = light(pool, "free", S, np.tile([0., 1, 0], (len(S), 1)), np.zeros(len(S)))[:, 0].reshape(gx.shape)
    ring = big.pop("ring")
    return {"near": big["near"], **{f"ring{i}": m for i, m in enumerate(slices(ring))}, "clouds": big["clouds"], **{k: big[k] for k in turned}, "tab": big["tab"]}, np.dstack([prints.blur(g[..., 0].astype(np.float32), 1), prints.blur(g[..., 1].astype(np.float32), 1), prints.blur(free.astype(np.float32), 1)]), {k: big[k] for k in THINGS if fine}


def main(what):
    keep = os.path.join("/tmp", "save-popup-place.json")
    if what in ("all", "prints") or not os.path.exists(keep):
        a, place = prints.atlas(); json.dump(place, open(keep, "w")); picture(a, "prints", 84); picture(half(a), "prints-s", 84); picture(prints.fibres(), "fibre", 80, 60)
        if what == "prints": return
    place = json.load(open(keep)); extra = {"key": [round(float(x), 5) for x in KEY], "ground": GROUND}
    fine, ground, things = bake(place, True); write("", fine, extra); picture(ground, "light", 88); write("-s", bake(place, False)[0], extra)
    for k, m in things.items(): x, y, w, h = place["edge"]; write(f"-{k}", {k: m}, {**extra, "edge": [(x + w / 2) / 2048, (y + h / 2) / 2048]})


if __name__ == "__main__": main(sys.argv[1] if len(sys.argv) > 1 else "all")
