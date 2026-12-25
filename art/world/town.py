"""The painted things of world 1: houses, fountain, cart, bouncy walls, trees and grass.
    <venv>/bin/python art/world/town.py
Oil paint is made of strokes, so no picture is baked. This script builds light shapes and plans every brush stroke on them: where it
lies, which way it follows the form, and its two pigments. The game paints the strokes into one shared picture while the level loads
(src/scene/worlds/painting/painter.ts), in the size that the tablet can take. A stroke takes one tone, also from the shade of corners.

Game axes: x right, y up. The front of a model looks along +z. Metres everywhere, also on the picture.
Writes public/models/world/town.bin (shapes, in the format of art/lib/studio.py), town-s.bin (the same for the low tier) and town-paint.bin (strokes).
"""
import json, math, os, struct, sys, zlib
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import noise, smoothstep, spline
from pack import write_pack
from studio import say, MODELS
from mathutils import Vector
from mathutils.bvhtree import BVHTree

TAU = math.tau; rng = np.random.RandomState(9); GAP = .05


def ink(h): return np.array([(lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-9), 1 / 2.4) - .055)
def mix(a, b, k): return a + (b - a) * k
def vary(c, light=.16, warm=.07): l, w = 1 + rng.uniform(-light, light), rng.uniform(-warm, warm); return c * np.array([l * (1 + w), l, l * (1 - w)])
def pick(row): return row[rng.randint(len(row))]
row = lambda *h: [ink(x) for x in h]
NIGHT = ink("#27307c")


class Chart:
    """A piece of surface with its own rectangle on the picture. fn(u, v) in metres gives places in space."""
    def __init__(s, fn, w, h, paint, dens): s.fn, s.w, s.h, s.paint, s.dens = fn, w, h, paint, dens; s.x = s.y = 0; s.where = None


charts, models = [], {}
CURRENT = None


class Model:
    def __init__(s, name, ground=True): s.name, s.ground = name, ground; s.v, s.n, s.uv, s.fl, s.f, s.warm, s.grids = [], [], [], [], [], [], []; models[name] = s


def begin(name, ground=True):
    global CURRENT; CURRENT = Model(name, ground); return CURRENT


def patch(fn, w, h, nu, nv, paint=None, chart=None, us=None, vs=None, glow=0., water=0., free=0., flip=False, dens=1.0, uv=None):
    """A grid over the rectangle w x h. us, vs: own grid lines, 0 to 1. `chart`: share the picture of another patch."""
    m = CURRENT; us = np.linspace(0, 1, nu + 1) if us is None else np.asarray(us, float); vs = np.linspace(0, 1, nv + 1) if vs is None else np.asarray(vs, float)
    if chart is None: chart = Chart(fn, w, h, paint, dens); chart.model = m; chart.flip = flip; charts.append(chart)
    U, V = np.meshgrid(us * w, vs * h); U, V = U.ravel(), V.ravel(); p = fn(U, V); e = 1e-3
    du = fn(np.minimum(U + e, w), V) - fn(np.maximum(U - e, 0), V); dv = fn(U, np.minimum(V + e, h)) - fn(U, np.maximum(V - e, 0)); n = np.cross(du, dv); l = np.linalg.norm(n, axis=1)
    bad = l < 1e-9
    if bad.any(): c = p.mean(0); n[bad] = p[bad] - c
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; n = -n if flip else n
    base = sum(len(a) for a in m.v); a = len(us)
    m.v.append(p); m.n.append(n); fr = free(U, V, p) if callable(free) else np.full(len(p), free)
    m.uv.append((chart, U if uv is None else uv(U, V)[0], V if uv is None else uv(U, V)[1])); m.fl.append(np.stack([np.zeros(len(p)), np.full(len(p), glow), np.full(len(p), water), fr], 1))
    m.grids.append((base, us, vs, flip)); m.f += faces(base, a, range(a), range(len(vs)), flip)
    return chart


def faces(base, wide, columns, lines, flip):
    """Triangles between these columns and lines of a grid of points."""
    out = []
    for j, j2 in zip(lines, lines[1:]):
        for i, i2 in zip(columns, columns[1:]): q = (base + j * wide + i, base + j * wide + i2, base + j2 * wide + i2, base + j2 * wide + i); q = q[::-1] if flip else q; out += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    return out


def lighter(m, off):
    """The same model with fewer grid lines, for the low tier: a line goes when the form moves less than `off` metres without it.
    Thin things such as shutters keep their thickness, only grass does not."""
    def thin(at, g, off):                                        # g: lines x points x 3
        keep = list(range(len(at)))
        while len(keep) > 2:
            cost = []
            for a, b, c in zip(keep, keep[1:], keep[2:]):
                gone = [i for i in range(a + 1, c)]; k = np.array([(at[i] - at[a]) / max(at[c] - at[a], 1e-9) for i in gone])[:, None, None]; cost.append(np.linalg.norm(g[a] + (g[c] - g[a]) * k - g[gone], axis=2).max())
            i = int(np.argmin(cost))
            if cost[i] > off: break
            del keep[i + 1]
        return keep
    f = []
    for (base, us, vs, flip), v in zip(m.grids, m.v): g = v.reshape(len(vs), len(us), 3); c = v - v.mean(0); mine = off if m.name.startswith("tuft") else min(off, .4 * np.ptp(c @ np.linalg.svd(c, full_matrices=False)[2][2])); f += faces(base, len(us), thin(us, g.transpose(1, 0, 2), mine), thin(vs, g, mine), flip)
    return f


# ------------------------------------------------------------------ how a surface is painted

class Coat:
    """One layer of strokes. angle(u, v) in radians from the u axis, ink(u, v, p, n) gives two pigments."""
    def __init__(s, long, wide, cover, angle, ink, high=.9, bend=.25, where=None, spots=None, order=None): s.long, s.wide, s.cover, s.angle, s.ink, s.high, s.bend, s.where, s.spots, s.order = long, wide, cover, angle, ink, high, bend, where, spots, order


def two(colors, other=.35, light=.18):
    """Pigments out of a small palette."""
    def f(u, v, p, n): a = vary(pick(colors), light); return a, mix(a, pick(colors), .6) * (1 + rng.uniform(-other, other))
    return f


def rows(long, wide, step=.62, side=.94, jitter=.1):
    """Places in rows, like shingles: from the lower edge up, every second row moved by half."""
    def f(w, h):
        out = []; v = long * .25; k = 0
        while v < h + long * .3:
            u = (k % 2) * wide * side * .5 - wide * .2
            while u < w + wide * .5: out.append((u + rng.uniform(-jitter, jitter) * wide, v + rng.uniform(-jitter, jitter) * long * .5)); u += wide * side
            v += long * step; k += 1
        return out
    return f


def up(wild=.35, base=math.pi / 2): return lambda u, v: base + rng.uniform(-wild, wild)
def sway(scale=.7, amount=1.0, base=math.pi / 2, wild=.2, seed=0): return lambda u, v: base + amount * float(noise(np.array([[u, v, seed * 3.7]]), scale)[0]) * 1.6 + rng.uniform(-wild, wild)


def plaster(light, dark, accent):
    """A wall: broad coat, crossing strokes that swirl a little, pale loads of paint on top."""
    return [Coat(1.0, .34, 3.4, up(.5), two(dark), .5), Coat(.62, .17, 2.4, sway(.8, .9), two(light + light + light + dark, .25, .13), .95), Coat(.42, .10, .55, sway(.8, .9, wild=.5), two(accent + light), 1.0)]


def shingles(colors, light):
    def f(u, v, p, n): a = vary(pick(colors), .24, .1); return a, mix(a, pick(light), .55)
    return [Coat(1.0, .4, 2.6, up(.2), two(colors), .4), Coat(.60, .33, 0, up(.10), f, 1.0, .25, spots=rows(.60, .33)), Coat(.34, .08, .5, up(.3), two(light), 1.0)]


wood = lambda *c: [Coat(1.1, .16, 3.8, up(.06), two(row(*c)), .9), Coat(.6, .05, .8, up(.05), two(row(*c)[-1:]), 1.0)]
flat = lambda *c, a=math.pi / 2, wild=.25, long=.42, wide=.12: [Coat(long * 1.6, wide * 2, 3.0, up(wild, a), two(row(*c)), .5), Coat(long, wide, 2.4, up(wild, a), two(row(*c)), .95)]


# ------------------------------------------------------------------ forms

def pt(x, y, z): return np.stack(np.broadcast_arrays(x, y, z), -1).astype(float)


class Place:
    """A frame on a wall: c the middle, r to the right, t up, n out."""
    def __init__(s, c, n, t=(0, 1, 0)): s.c = np.array(c, float); s.n = np.array(n, float) / np.linalg.norm(n); s.t = np.array(t, float); s.r = np.cross(s.t, s.n); s.r /= np.linalg.norm(s.r); s.t = np.cross(s.n, s.r)
    def at(s, x, y, z): return s.c + np.multiply.outer(x, s.r) + np.multiply.outer(y, s.t) + np.multiply.outer(z, s.n)


def pillow(pl, w, h, deep, paint, n=2, glow=0., arch=0., tilt=0., dens=1.0, bulge=.35):
    """A thick slab that rises out of a wall, with soft edges. arch: 1 makes the top round."""
    def fn(U, V):
        x, y = U / w * 2 - 1, V / h * 2 - 1; ex, ey = 1 - np.abs(x), 1 - np.abs(y); rim = np.minimum(np.minimum(ex * w, ey * h) / max(.02, deep * .8), 1); z = deep * (np.sqrt(np.clip(1 - (1 - rim) ** 2, 0, 1)) * (1 - bulge) + bulge * (1 - x * x) * (1 - y * y))
        X = x * w / 2; Y = y * h / 2
        if arch: top = np.clip((Y - (h / 2 - w / 2)) / (w / 2), 0, 1); X = X * (1 - arch * (1 - np.sqrt(np.clip(1 - top ** 2 * .96, 0, 1))))
        c, s = math.cos(tilt), math.sin(tilt); return pl.at(X * c - Y * s, X * s + Y * c, z - .02)
    e = min(.45, deep * .8 / w * 1.0); g = min(.45, deep * .8 / h * 1.0); mid = [] if n < 2 else list(np.linspace(0, 1, n + 1)[1:-1]); us = [0, e * .5, e] + [e + (1 - 2 * e) * k for k in mid] + [1 - e, 1 - e * .5, 1]; vs = [0, g] + ([.5, .68, .8, .9] if arch else []) + [1 - g, 1]
    if deep < .06: us = [0, .06] + mid + [.94, 1]
    return patch(fn, w, h, 0, 0, paint, us=us, vs=sorted(set(vs)), glow=glow, dens=dens)


def turned(profile, n, paint, c=(0, 0, 0), wob=.0, dens=1.0, water=0., seed=0, part=1.0):
    """Turned around y. profile: (radius, height)."""
    q = np.array(profile, float); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); h = d[-1]; R = max(.05, float(np.average((q[1:, 0] + q[:-1, 0]) / 2, weights=np.diff(d)))); w = TAU * R * part
    def fn(U, V):
        a = -U / w * TAU * part; r = np.interp(V, d, q[:, 0]); y = np.interp(V, d, q[:, 1]); k = 1 + wob * noise(np.stack([np.cos(a) * 1.3, y * .9, np.sin(a) * 1.3], -1).reshape(-1, 3), 1.0, seed).reshape(r.shape); return pt(c[0] - np.sin(a) * r * k, c[1] + y, c[2] + np.cos(a) * r * k)
    return patch(fn, w, h, n, 0, paint, vs=d / h, dens=dens, water=water)


def tube(points, radius, n, m, paint, dens=1.0, free=0.):
    p = spline(points, 40); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); h = d[-1]; r = np.interp(np.linspace(0, 1, 40), np.linspace(0, 1, len(np.atleast_1d(radius))), np.atleast_1d(radius)) if np.ndim(radius) else np.full(40, radius); w = TAU * float(r.mean())
    t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; u = np.array([0, 0, 1.]) if abs(t[0][2]) < .9 else np.array([1., 0, 0]); us = []
    for k in range(40): u = u - t[k] * u.dot(t[k]); u /= np.linalg.norm(u); us.append(u)
    us = np.array(us); ws = np.cross(t, us); I = lambda A, V: np.stack([np.interp(V, d, A[:, k]) for k in range(3)], -1)
    def fn(U, V): a = U / w * TAU; R = np.interp(V, d, r)[..., None]; return I(p, V) + (I(us, V) * np.cos(a)[..., None] + I(ws, V) * np.sin(a)[..., None]) * R
    return patch(fn, w, h, n, m, paint, dens=dens, free=free)


FLECKS = {}


def fleck_charts(kind, colors, count=5, long=1.0, wide=.34):
    """A family of loose strokes: each is painted once and used many times."""
    out = []
    for k in range(count):
        def ink_(u, v, p, n): a = vary(pick(colors), .22); return a, mix(a, pick(colors), .7)
        c = Chart(None, wide, long, [Coat(long * 1.5, wide * 1.2, 1.6, up(.05), ink_, .5), Coat(long * .95, wide * .45, 3.2, up(.08), ink_, 1.0)], 1.0); c.model = None; c.flip = False; charts.append(c); out.append(c)
    FLECKS[kind] = out


def fleck(kind, base, way, out, long, wide, curl=.25, free=0., rows_=3, glow=0.):
    """One loose stroke that stands off the form: it breaks the clean outline."""
    base, way, out = np.array(base, float), np.array(way, float), np.array(out, float); way /= np.linalg.norm(way); side = np.cross(out, way); side /= max(np.linalg.norm(side), 1e-6); up_ = np.cross(way, side); c = pick(FLECKS[kind]); w, h = c.w, c.h
    def fn(U, V): t = V / h; x = (U / w - .5) * wide * np.interp(t, [0, .25, .7, 1], [.55, 1, .82, .12]); return base + np.multiply.outer(t * long, way) + np.multiply.outer(x, side) + np.multiply.outer(curl * long * t * t, up_)
    m = CURRENT; patch(fn, w, h, 1, rows_, chart=c, free=(lambda U, V, p: V / h * free), glow=glow); n = m.n[-1]; n[:] = n * .35 + up_ * .65 * np.sign((n * up_).sum(1))[:, None]; n /= np.linalg.norm(n, axis=1)[:, None]


# ------------------------------------------------------------------ houses

def house(name, W, D, H, R, wall, dark, accent, roof, rooflight, door, frame, shutter, windows, far=False, sag=.22, skew=.25, over=.45, chimney=(.28, -.2, 1.5), doorx=0., extra=None, seed=0, beams=None):
    """W wide (front), D deep, H to the eaves, R the height of the roof. The ridge runs from front to back, so the gable looks at the square."""
    begin(name + ("far" if far else "")); r = .28; q = lambda a, b: b if far else a
    P = 2 * (W + D) - 8 * r + TAU * r
    def ring(U):
        """The outline of the walls. It starts in the middle of the back, so the seam is hidden."""
        s = np.mod(U + 0, P); out = np.zeros(s.shape + (2,)); segs = [(-W / 2 + r, -D / 2, 1), ]
        a, b = W - 2 * r, D - 2 * r; q4 = TAU * r / 4; marks = np.cumsum([0, a / 2, q4, b, q4, a, q4, b, q4, a / 2])
        def arc(cx, cz, t0, t): an = t0 + t; return np.stack([cx + r * np.cos(an), cz + r * np.sin(an)], -1)
        for i in range(9):
            k = (s >= marks[i] - 1e-9) & (s <= marks[i + 1] + 1e-9); t = (s - marks[i])[k]
            if not k.any(): continue
            if i == 0: v = np.stack([-t, np.full(t.shape, -D / 2)], -1)
            elif i == 1: v = arc(-a / 2, -b / 2, -math.pi / 2, -t / r)
            elif i == 2: v = np.stack([np.full(t.shape, -W / 2), -b / 2 + t], -1)
            elif i == 3: v = arc(-a / 2, b / 2, math.pi, -t / r)
            elif i == 4: v = np.stack([-a / 2 + t, np.full(t.shape, D / 2)], -1)
            elif i == 5: v = arc(a / 2, b / 2, math.pi / 2, -t / r)
            elif i == 6: v = np.stack([np.full(t.shape, W / 2), b / 2 - t], -1)
            elif i == 7: v = arc(a / 2, -b / 2, 0, -t / r)
            else: v = np.stack([a / 2 - t, np.full(t.shape, -D / 2)], -1)
            out[k] = v
        return out, marks
    _, marks = ring(np.zeros(1))
    def crook(p):
        """Nothing stands quite straight: the house leans, swells and turns a little toward the top."""
        k = p[..., 1] / (H + R); a = .05 * k * math.sin(seed + 1); c, s = np.cos(a), np.sin(a); g = 1 + .05 * np.sin(np.clip(p[..., 1] / H, 0, 1) * math.pi) - .015 * k; x, z = p[..., 0] * g, p[..., 2] * g
        return pt(x * c - z * s + skew * k ** 1.5, p[..., 1], x * s + z * c + .10 * k * math.cos(seed * 2.0))
    def body(U, V): o, _ = ring(U); b = .05 * noise(np.stack([o[..., 0], V, o[..., 1]], -1).reshape(-1, 3), .7, seed).reshape(V.shape); l = np.maximum(np.linalg.norm(o, axis=-1), .01); return crook(pt(o[..., 0] * (1 + b / l), V, o[..., 1] * (1 + b / l)))
    us = sorted(set(np.round(np.concatenate([marks] + ([] if far else [np.linspace(marks[k], marks[k + 1], 3) for k in range(9)] + [[(marks[k] + marks[k + 1]) / 2] for k in (1, 3, 5, 7)])) / P, 5)))
    paint = plaster(wall, dark, accent) + [Coat(1.1, .14, 0, up(.05), two(accent), 1.0, spots=lambda w, h: [(m + rng.uniform(-.05, .05), rng.uniform(0, h)) for m in (marks[3] + r * .8, marks[5] + r * .8) for _ in range(int(h * 2.2))])]
    paint.append(Coat(.5, .30, 0, up(.4, 0), two(row("#5a5f92", "#6f74a6", "#474c80")), 1.0, spots=lambda w, h: [(u, rng.uniform(.06, .42)) for u in np.arange(0, w, .30)]))            # field stones at the foot
    if beams: paint.append(Coat(1.15, .20, 0, lambda u, v: math.pi / 2 if v > 100 else 0, two(row(*beams)), 1.0, .05, spots=lambda w, h: [(u, h * .52 + rng.uniform(-.03, .03)) for u in np.arange(0, w, .7)] + [(u, h - .12) for u in np.arange(0, w, .7)]))
    patch(body, P, H, 0, q(4, 1), paint, us=us)
    slope = math.hypot(W / 2 + over, R + .35)
    for sg in (1, -1):                                             # gables
        def gable(U, V, sg=sg): t = V / R; x = (U / W * 2 - 1) * (W / 2) * (1 - t); return crook(pt(x * sg, H + V, np.full(x.shape, sg * (D / 2 - .02))))
        g = plaster(wall, dark, accent); patch(gable, W, R, q(4, 2), q(3, 1), g)
    # The roof: one thick skin over the ridge. Its eaves kick out, the ridge sags, and the borders turn down.
    long = D + 2 * over; T = .26; full = 2 * slope + 2 * T; wide = long + 2 * T
    def cover(U, V, lift=0.):
        z = np.clip(U - T, 0, long) - long / 2; ez = np.maximum(T - U, 0) + np.maximum(U - T - long, 0); s = V - T - slope; a = np.clip(np.abs(s) / slope, 0, 1); ev = np.maximum(np.abs(s) - slope, 0)
        x = np.sign(s) * a * (W / 2 + over); y = H + R + .34 - (R + .35) * (a * 1.16 - .16 * a ** 2.6 * 1.0) - .02 + .22 * a ** 5; y = y - sag * np.sin((z / long + .5) * math.pi) * (1 - a * .8) - ez * .9 - ev * .9 + .07 * np.exp(-(a / .07) ** 2) + lift; z = np.sign(z) * (np.abs(z) - ez * .25 + .10 * a)
        y = y + .05 * noise(np.stack([x, y * 0, z], -1).reshape(-1, 3), .9, seed + 5).reshape(y.shape); return crook(pt(-x, y, -z))
    vs = [0, T, *(T + slope * np.array(q([.12, .3, .6, .86], [.5]))), T + slope * .97, T + slope, T + slope * 1.03, *(T + slope + slope * np.array(q([.14, .4, .7, .88], [.5]))), T + 2 * slope, full]
    roofpaint = shingles(roof, rooflight); rp = []
    for c in roofpaint: rp.append(c)
    # Shingles run down on both sides, so the lower half of the picture is turned around.
    rp[1].order = lambda u, v: -abs(v - full / 2); patch(cover, wide, full, 0, 0, rp, us=[0, T / wide, *np.linspace(T / wide, 1 - T / wide, q(6, 3))[1:-1], 1 - T / wide, 1], vs=np.array(vs) / full, flip=False)
    def under(U, V): return cover(T + U, T + V, -T * 1.25)
    patch(under, long, 2 * slope, 1, 0, [Coat(1.0, .3, 1.8, up(.2), two(row("#3a3468", "#2c2a5c")), .6)], flip=True, dens=.35, vs=[0, *(q([.12, .3, .6, .86], [.5])[i] / 2 for i in range(q(4, 1))), .5, *(.5 + q([.14, .4, .7, .88], [.5])[i] / 2 for i in range(q(4, 1))), 1])
    front = lambda x, y, z=0., sg=1: Place(crook(np.array([[x, y, sg * (D / 2 + z)]]))[0], (0, 0, sg)); side_ = lambda z, y, sg: Place(crook(np.array([[sg * W / 2, y, z]]))[0], (sg, 0, 0))
    m = CURRENT
    # Door with a frame and a step, windows with shutters and flower boxes.
    if door:
        pillow(front(doorx, 1.02), 1.36, 2.10, .12, flat(*frame), arch=.9); pillow(front(doorx, .98, .08), 1.04, 1.86, .09, wood(*door) + [Coat(.14, .12, 0, up(.2), two(row("#ffd36b")), 1.0, spots=lambda w, h: [(w * .82, h * .47)])], arch=.9); pillow(front(doorx, .10, .25), 1.6, .24, .34, flat("#7278a8", "#8d93c0", a=0), dens=.7); m.warm.append((front(doorx, 1.9, .3).c, .8))
    for (sg, a, y, w, h) in windows:
        pl = front(a, y, 0, sg) if abs(sg) == 1 else side_(a, y, 1 if sg == 2 else -1)
        if not far: pillow(pl, w + .26, h + .26, .09, flat(*frame), arch=.5)
        bars = lambda W_, H_: [Coat(H_ * .9, .06, 0, up(.02), two(row(*frame)), 1.0, .05, spots=lambda a_, b_: [(a_ / 2, b_ / 2)]), Coat(W_ * .95, .06, 0, up(.02, 0), two(row(*frame)), 1.0, .05, spots=lambda a_, b_: [(a_ / 2, b_ * .55)])]
        pl2 = Place(pl.c + pl.n * .075, pl.n); pillow(pl2, w, h, .03, [Coat(.5, .18, 1.8, up(.4), two(row("#ff9c3a", "#ffb648")), .6), Coat(.32, .11, 2.4, up(.7), two(row("#ffc95c", "#ffe08a", "#ffb040")), 1.0)] + bars(w, h), glow=.8, arch=.5, n=1); m.warm.append((pl.c + pl.n * .25, 1.0))
        if far: continue
        for sx in (-1, 1): pillow(Place(pl.c + pl.r * sx * (w * .5 + .13 + w * .27), pl.n + pl.r * -sx * .22), w * .52, h + .14, .07, flat(*shutter, a=0, wild=.06, long=.36, wide=.09), n=1, tilt=sx * .03)
        if y < H and w > .6:
            pillow(Place(pl.c - pl.t * (h / 2 + .22) + pl.n * .02, pl.n), w + .2, .22, .26, wood("#6b3f3a", "#8a5546"), dens=.8, n=1)
            for k in range(7): fleck("leaf", pl.c - pl.t * (h / 2 + .12) + pl.n * rng.uniform(.08, .24) + pl.r * rng.uniform(-w / 2, w / 2), pl.t + pl.r * rng.uniform(-.7, .7) + pl.n * .3, pl.n, rng.uniform(.22, .34), .16)
            for k in range(6): fleck("bloom", pl.c - pl.t * (h / 2 + .03) + pl.n * rng.uniform(.12, .28) + pl.r * rng.uniform(-w / 2, w / 2), pl.t + pl.r * rng.uniform(-1, 1), pl.n, rng.uniform(.14, .2), .15, rows_=2)
    if chimney:
        cx, cz, ch = chimney; y0 = H + R * (1 - abs(cx) * 1.6) - .3; b = crook(np.array([[cx * W, y0, cz * D]]))[0]
        turned([(.40, 0), (.36, ch * .5), (.38, ch), (.50, ch + .05), (.50, ch + .26), (.30, ch + .30), (.0, ch + .22)], q(8, 5), flat("#9a5560", "#b56a62", "#7a4460", a=0, long=.3, wide=.14), c=b, wob=.10, seed=seed)
    # Loose strokes break the outline: along the ridge, the eaves and the front edge of the roof.
    if not far:
        for k in range(26):
            z = rng.uniform(-long / 2, long / 2); sg = rng.choice([-1, 1]); a = rng.choice([.03, .97, .9]); v = T + slope + sg * slope * a; u = T + z + long / 2; p = cover(np.array([u]), np.array([v]))[0]; p2 = cover(np.array([u]), np.array([v + sg * .2]))[0]; fleck(roof_kind(name), p + np.array([0, .02, 0]), p2 - p + rng.normal(size=3) * .05, (sg * -.3 * 0, 1, 0), rng.uniform(.34, .55), .26, -.12)
        for sz in (0, 1):
            for k in range(14): v = rng.uniform(T, full - T); u = T * 1.2 if sz else wide - T * 1.2; p = cover(np.array([u]), np.array([v]))[0]; p2 = cover(np.array([u]), np.array([v + np.sign(v - full / 2) * .25]))[0]; fleck(roof_kind(name), p, p2 - p, (0, .8, -1 if not sz else 1), rng.uniform(.34, .5), .24, -.05)
    if extra: extra(front, side_, far)


roof_kind = lambda name: {"house-wide": "roofa", "house-tall": "roofb", "house-small": "roofc"}[name.replace("far", "")]


def houses():
    fleck_charts("leaf", row("#2f7d5e", "#4a9a68", "#7cbf7a", "#256a5c")); fleck_charts("bloom", row("#ff8f8a", "#ffb3a0", "#ffd36b", "#f4699a"), 4, .5, .34)
    A = dict(wall=row("#e9b765", "#efc67d", "#dba458"), dark=row("#cd9450", "#bd8452", "#b8837c"), accent=row("#fbe3a6", "#f7d58a"), roof=row("#b8433a", "#cf5a3f", "#9c3646", "#d9704a"), rooflight=row("#f0986a", "#e8805a"))
    B = dict(wall=row("#d9808a", "#e2949a", "#cc6f80"), dark=row("#c06a80", "#b05c80", "#c97484"), accent=row("#f6c0b4", "#ffd6c0"), roof=row("#3d4aa0", "#4c5fb8", "#333c8a", "#5a74c4"), rooflight=row("#8aa4e0", "#a9c0ea"))
    C = dict(wall=row("#cfe0b8", "#dfe8c4", "#b9d2b0"), dark=row("#a4c4a8", "#93b8a6", "#adc29a"), accent=row("#f6f4d2", "#ecefc8"), roof=row("#8a4a8c", "#a05c96", "#743f80", "#b5709c"), rooflight=row("#d99ac0", "#e4b0c4"))
    fleck_charts("roofa", A["roof"] + A["rooflight"][:1], 5, .8); fleck_charts("roofb", B["roof"] + B["rooflight"][:1], 5, .8); fleck_charts("roofc", C["roof"] + C["rooflight"][:1], 5, .8)

    def bakery(front, side_, far):
        """A striped cloth over the shop window, and a round loaf as a sign."""
        if far: return
        pl = front(1.15, 2.55, .02); w, d = 2.3, 1.0
        def cloth(U, V): t = V / 1.15; x = (U / w - .5) * w; return pl.at(x, -.62 * t - .10 * t * t - .05 * np.abs(np.sin(U / w * math.pi * 5)) * t, .06 + d * t * (1 - .1 * t))
        stripe = lambda u, v, p, n: (lambda a: (a, a * .85))(vary(ink("#f8ead0") if int(u / w * 5) % 2 else ink("#d8493f"), .12))
        for fl in (False, True): patch(cloth, w, 1.15, 10, 3, [Coat(.8, .24, 3.2, up(.05), stripe, .7), Coat(.45, .10, 1.2, up(.08), stripe, 1.0)], flip=fl, dens=1 if not fl else .3)
        pl = front(-1.35, 3.0, .55); tube([(*(pl.c + pl.t * .42 - pl.n * .55),), (*(pl.c + pl.t * .5),), (*(pl.c + pl.t * .3),)], .035, 5, 3, flat("#3a3f78"), dens=.6); pl2 = Place(pl.c, (1, 0, .15)); turned([(0, -.34), (.28, -.26), (.42, 0), (.28, .26), (0, .34)], 10, flat("#d98f43", "#f0b45e", "#b96f38", a=.6), c=pl.c, wob=.05)
    for far in (False, True):
        house("house-wide", 5.0, 4.0, 2.7, 2.1, **A, door=("#2f6f86", "#3f8a9a", "#8fd0cc"), frame=("#fbe9c4", "#f1d49c"), shutter=("#2f7f8a", "#4aa0a0"), windows=[(1, 1.15, 1.25, 1.5, .95), (1, 0, 3.55, .85, .9), (2, -.6, 1.6, .8, .95), (3, .3, 1.6, .8, .95), (-1, 0, 1.6, .9, .95)], doorx=-1.2, extra=bakery, far=far, sag=.28, skew=.18, chimney=(.27, -.18, 1.25), seed=1)
        house("house-tall", 4.0, 4.0, 5.3, 2.7, **B, door=("#7a3f34", "#9a5540", "#c98a58"), frame=("#f8e3cf", "#e9c3b8"), shutter=("#3f4f9f", "#5b70bd"), windows=[(1, .95, 1.75, .8, 1.0), (1, -.85, 3.95, .78, 1.05), (1, .85, 3.95, .78, 1.05), (1, 0, 6.05, .7, .85), (2, .2, 3.9, .8, 1.0), (3, -.2, 3.9, .8, 1.0), (2, -.4, 1.7, .8, 1.0), (-1, 0, 3.9, .9, 1.0)], doorx=-.75, far=far, sag=.2, skew=.55, chimney=(-.26, .1, 1.5), seed=2)
        house("house-small", 4.0, 3.6, 2.15, 1.85, **C, door=("#b5493f", "#cc6450", "#f0a27c"), frame=("#fff3cf", "#e6d8a8"), shutter=("#c4574a", "#dc7a60"), windows=[(1, 1.05, 1.25, .8, .85), (1, 0, 2.95, .6, .65), (2, 0, 1.25, .8, .8), (3, 0, 1.25, .8, .8), (-1, .4, 1.3, .8, .8)], doorx=-.7, far=far, sag=.24, skew=-.22, chimney=(.25, .12, 1.1), seed=3, beams=("#8a5a62", "#74485c"))


# ------------------------------------------------------------------ things on the square

def fountain():
    begin("fountain"); stone = row("#6a72a0", "#7a82ae", "#5a6294", "#878db4"); pale = row("#a4acd0", "#949cc4"); foot = [Coat(.7, .26, 1.8, up(.2, 0), two(stone), .6), Coat(.42, .15, 2.4, up(.25, 0), two(stone), 1.0), Coat(.32, .07, .7, up(.2, 0), two(pale), 1.0)]
    turned([(2.18, 0), (2.2, .14), (2.02, .22), (1.98, .55), (2.08, .66), (2.2, .72), (2.2, .84), (2.08, .90), (1.92, .88), (1.86, .78), (1.84, .62)], 26, foot, wob=.03)
    deep = row("#1f5fa8", "#2a7fc0", "#2a5cb0", "#3f9fc8"); ring = [Coat(.7, .24, 1.8, up(.1, 0), two(deep), .5), Coat(.55, .10, 2.4, up(.12, 0), two(deep + row("#8fd8e0")), 1.0), Coat(.35, .05, .5, up(.1, 0), two(row("#e4fbf4")), 1.0)]
    turned([(1.86, .66), (1.3, .67), (.7, .68), (.25, .69)], 22, ring, water=1.)
    turned([(.42, .6), (.36, .85), (.22, 1.0), (.19, 1.25), (.27, 1.4), (.5, 1.5), (.92, 1.66), (1.0, 1.76), (.96, 1.83), (.84, 1.80), (.8, 1.74)], 16, foot, wob=.03, seed=2); turned([(.82, 1.77), (.4, 1.78), (.1, 1.79)], 14, ring, water=1.)
    turned([(.2, 1.72), (.15, 1.9), (.12, 2.05), (.22, 2.12), (.24, 2.22), (.12, 2.34), (.0, 2.42)], 10, foot, seed=4)
    fall = row("#a9e4ea", "#dff8f4", "#6cc0dc"); c = None
    for k in range(9):
        a = k / 9 * TAU + .2; d = np.array([math.sin(a), 0, math.cos(a)]); s = np.array([d[2], 0, -d[0]]); W, H = .30, 1.35
        def fn(U, V, d=d, s=s): t = V / H; x = (U / W - .5) * W * (1 + .5 * t); q = np.multiply.outer(.90 + .42 * t ** .8, d) + np.multiply.outer(x, s); q[..., 1] += 1.80 + .10 * np.sin(np.minimum(t * 3, 1) * math.pi) - 1.12 * t ** 2; return q
        c = patch(fn, W, H, 1, 5, [Coat(.8, .12, 3, up(.05), two(fall), .8), Coat(.5, .05, 2, up(.05), two(fall[1:2]), 1.0)], chart=c, water=.6) if c is None else patch(fn, W, H, 1, 5, chart=c, water=.6)


def cart():
    begin("cart"); w = wood("#7a4a3c", "#96604a", "#b98058"); body = [((0, .78, .0), (0, 1, 0), 2.6, 1.3, .12), ]
    for (c, n, W, H) in (((0, .98, .66), (0, .08, 1), 2.7, .46), ((0, .98, -.66), (0, .08, -1), 2.7, .46), ((1.33, .98, 0), (1, .08, 0), 1.35, .46), ((-1.33, .98, 0), (-1, .08, 0), 1.35, .46)):
        pillow(Place(c, n), W, H, .08, flat("#8a5542", "#a86c4e", "#c98f62", a=0, wild=.05, long=.8, wide=.13)); pillow(Place(np.array(c) - np.array(n) * .02, -np.array(n)), W, H, .05, flat("#5c3a40", "#6e4844", a=0), dens=.5, n=1)
    pillow(Place((0, .80, 0), (0, 1, 0), (0, 0, -1)), 2.66, 1.34, .05, flat("#5c3a40", a=0), dens=.5); pillow(Place((0, .78, 0), (0, -1, 0), (0, 0, 1)), 2.66, 1.34, .05, flat("#4a3040", a=0), dens=.4)
    for sz in (-1, 1):
        q = [(.50, -.07), (.62, -.08), (.66, 0), (.62, .08), (.50, .07), (.48, 0), (.50, -.07)]; C = np.array([.25, .64, sz * .82]); L_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.array(q), axis=0), axis=1))]); W = TAU * .56
        def rim(U, V): a = U / W * TAU; r = np.interp(V, L_, [k[0] for k in q]); z = np.interp(V, L_, [k[1] for k in q]); return pt(C[0] + np.cos(a) * r, C[1] + np.sin(a) * r, C[2] + z)
        patch(rim, W, L_[-1], 18, 6, flat("#d8783e", "#ec9a52", "#b85c3c", a=0), dens=.8); tube([C + [0, 0, -.16], C, C + [0, 0, .16]], .11, 7, 2, flat("#6e4438", "#8f5e48"), dens=.6)
        for k in range(4): a = k * math.pi / 4 + .2; d = np.array([math.cos(a), math.sin(a), 0]) * .54; tube([C - d, C, C + d], .042, 5, 1, w, dens=.6)
        tube([(-1.25, .86, sz * .52), (-1.9, .80, sz * .50), (-2.45, .62, sz * .46)], .05, 6, 4, w, dens=.7)
    tube([(-1.2, .8, 0), (-1.22, .4, .02), (-1.2, .02, 0)], .06, 6, 2, w, dens=.6)
    for (x, z, r, cs) in ((-.75, .15, .46, ("#f08a3a", "#ffab4e", "#d96a34")), (.10, -.20, .52, ("#f29b3e", "#ffbf5c", "#de7a38")), (.85, .20, .42, ("#9fc06a", "#c3d987", "#7da55e")), (.42, .32, .34, ("#ee7f3c", "#ffa24e", "#cc5f38"))):        # pumpkins
        def gourd(U, V, x=x, z=z, r=r): a = -U / (TAU * r) * TAU; b = V / (math.pi * r * .9) * math.pi - math.pi / 2; k = np.cos(b) * (1 - .10 * np.abs(np.cos(a * 4))) * r; return pt(x - np.sin(a) * k, .84 + r * .72 + np.sin(b) * r * .74 - .10 * r * np.exp(-(k / r * 3) ** 2) * np.sign(b), z + np.cos(a) * k)
        patch(gourd, TAU * r, math.pi * r * .9, 16, 7, [Coat(.6, .2, 3, up(.1), two(row(*cs)), .6), Coat(.42, .11, 2.6, up(.12), two(row(*cs)), 1.0)]); fleck("leaf", (x, .84 + r * 1.36, z), (.2, 1, .1), (0, 0, 1), .26, .12)


def bouncy():
    """A wall of tight air cushions between two posts, like a bouncy castle. It must say "I throw things back". The flag w is how far it swings."""
    begin("awning"); W, H, n = 5.0, 2.15, 7; c1, c2 = ink("#e8503f"), ink("#ffe9c2"); U0 = 2 * (W - .5)
    def shape(U, V):
        s = U / U0; side = np.where(s < .5, 1., -1.); x = np.where(s < .5, s * 2 - .5, 1.5 - s * 2); t = V / H; end = np.sqrt(np.clip(1 - (np.abs(x) * 2) ** 10, 0, 1)); puff = .5 + .5 * np.abs(np.sin((x + .5) * n * math.pi)) ** .55; dome = np.sqrt(np.clip(1 - np.abs(t * 2 - 1) ** 5, 0, 1)); y = .22 + t * H + .16 * np.abs(np.sin((x + .5) * n * math.pi)) ** .7 * t ** 3
        return pt(x * (W - .5), y, side * .36 * puff * dome * end)
    stripe = lambda u, v, p, nn: (lambda a: (vary(a, .10), a * np.array([.86, .82, .95])))(c2 if int(np.clip((p[0] / (W - .5) + .5) * n, 0, n - .01)) % 2 else c1)
    us = np.concatenate([np.linspace(0, .5, n * 4 + 1), np.linspace(.5, 1, n * 4 + 1)[1:]]); patch(shape, U0, H, 0, 0, [Coat(.9, .26, 2.2, up(.08), stripe, .6), Coat(.5, .15, 2.6, up(.14), stripe, 1.0), Coat(.42, .07, .5, up(.1), lambda u, v, p, nn: (mix(stripe(u, v, p, nn)[0], ink("#fff6e2"), .6),) * 2, 1.0)], us=us, vs=[0, .06, .2, .5, .8, .94, 1], free=lambda U, V, p: np.cos(p[:, 0] / (W - .5) * math.pi) * np.sin(np.clip(V / H, 0, 1) * math.pi) ** .7)
    for sx in (-1, 1):
        x = sx * (W / 2 - .02); turned([(.24, 0), (.26, .10), (.17, .22), (.14, 1.2), (.15, 2.35), (.22, 2.42), (.22, 2.54), (0, 2.56)], 9, wood("#5a4a8c", "#7565a8", "#9a8cc8"), c=(x, 0, 0), wob=.04)
        turned([(0, 2.5), (.17, 2.56), (.22, 2.72), (.15, 2.88), (0, 2.93)], 9, flat("#ffc65a", "#ffdf8a"), c=(x, 0, 0))
        for y in (.55, 1.3, 2.05): tube([(x, y, 0), (x - sx * .16, y + .03, 0), (x - sx * .34, y, 0)], [.09, .05, .09], 6, 3, flat("#ffc65a", "#e79a3c", a=0, long=.16, wide=.06), dens=.6)


def cypress(name="cypress", far=False):
    begin(name); g = row("#1d5a56", "#27705c", "#1a4a58", "#38855c"); hi_ = row("#5fae66", "#8ac878")
    prof = [(.30, 0), (.26, .3), (.75, .55), (.98, 1.3), (.95, 2.4), (.78, 3.8), (.52, 5.2), (.24, 6.3), (.0, 6.9)]
    def fn(U, V, q=np.array(prof)):
        d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); a = -U / 4.2 * TAU; r = np.interp(V, d, q[:, 0]); y = np.interp(V, d, q[:, 1]); tw = a + y * .55; k = 1 + (.16 * np.sin(tw * 5) + .10 * np.sin(tw * 3 + y)) * smoothstep(.3, .8, y); return pt(-np.sin(a) * r * k + .16 * np.sin(y * .75), y, np.cos(a) * r * k + .10 * np.sin(y * .9 + 1))
    q = np.array(prof); h = float(np.sum(np.linalg.norm(np.diff(q, axis=0), axis=1))); flame = lambda u, v: math.pi / 2 + .38 + .35 * math.sin(v * 1.6 + u * 2.2) + rng.uniform(-.2, .2)
    patch(fn, 4.2, h, 9 if far else 18, 6 if far else 11, [Coat(1.3, .34, 1.8, flame, two(g), .5), Coat(.95, .19, 2.8, flame, two(g + g + hi_), 1.0), Coat(.7, .09, .8, flame, two(hi_), 1.0), Coat(.5, .16, 0, up(.1), two(row("#6a4a5c", "#80606a")), 1.0, spots=lambda w, hh: [(u, .12) for u in np.arange(0, w, .14)])])
    for k in range(16 if far else 66):
        t = rng.uniform(.0, 1) ** .85; y = .6 + 5.9 * t; r = np.interp(y, q[:, 1], q[:, 0]) * .96; a = rng.uniform(0, TAU); out = np.array([math.sin(a), 0, math.cos(a)]); side = np.array([out[2], 0, -out[0]]); fleck("tree", (out[0] * r + .16 * math.sin(y * .75), y, out[2] * r + .10 * math.sin(y * .9 + 1)), np.array([0, 1, 0]) + side * .45 + out * .22, out, rng.uniform(.75, 1.25) * (1 - .3 * t) * (1.4 if far else 1), .34 * (1.5 if far else 1), .16, free=t)


def greens():
    fleck_charts("tree", row("#1f5f58", "#2a7760", "#3f9468", "#184a58"), 6, 1.0, .30); fleck_charts("grass", row("#2a7566", "#3f9268", "#66b070", "#a6d284"), 6, .8, .16)
    cypress(); cypress("cypressfar", True); cs = row("#23695c", "#2f7f62", "#46986a", "#1d5a5c"); hi_ = row("#8ccb7e", "#b9dd8c")
    for k, (r, n) in enumerate(((.8, 34), (1.1, 44))):                      # bushes: low clouds of strokes
        begin(f"bush{k}"); turned([(.0, r * .92), (r * .55, r * .84), (r * .95, r * .52), (r * 1.05, r * .25), (r * .9, 0)][::-1], 12, [Coat(.6, .2, 2.0, up(.9), two(cs), .6), Coat(.36, .13, 2.6, sway(1.5, 1.6), two(cs + hi_[:1]), 1.0), Coat(.2, .08, .5, up(1), two(hi_), 1.0)], wob=.35, seed=k + 3)
        for _ in range(n): a = rng.uniform(0, TAU); t = rng.uniform(.1, 1.45); d = np.array([math.sin(a) * math.sin(t), math.cos(t), math.cos(a) * math.sin(t)]); fleck("leaf" if rng.rand() < .8 else ("bloom" if k else "leaf"), d * r * np.array([.98, .84, .98]), d * .5 + rng.normal(size=3) * .5 + np.array([0, .3, 0]), d, rng.uniform(.26, .44), .2, .2, free=.4, rows_=2)
    for k in range(2):
        begin(f"tuft{k}")
        for i in range(6 + k * 2): a = rng.uniform(0, TAU); d = np.array([math.sin(a), 0, math.cos(a)]); fleck("grass", d * rng.uniform(.02, .16), np.array([0, 1, 0]) + d * rng.uniform(.2, .7), d, rng.uniform(.28, .52), .085, .25, free=1.0, rows_=2)
        if k:
            for i in range(3): a = rng.uniform(0, TAU); d = np.array([math.sin(a), 0, math.cos(a)]); fleck("bloom", d * .14 + np.array([0, .32 + .06 * i, 0]), d + np.array([0, .6, 0]), (0, 1, 0), .15, .15, 0, free=.8, rows_=2)


# ------------------------------------------------------------------ the picture layout, the strokes, the files

def layout():
    """Rows of rectangles on a square. Widths and heights are metres of paint."""
    order = sorted(charts, key=lambda c: -c.h * c.dens)
    def fit(S):
        x = y = tall = 0
        for c in order:
            w, h = c.w * c.dens + 2 * GAP, c.h * c.dens + 2 * GAP
            if w > S: return False
            if x + w > S: x = 0; y += tall; tall = 0
            c.x, c.y = x + GAP, y + GAP; x += w; tall = max(tall, h)
        return y + tall <= S
    lo, hi_ = 5., 80.
    for _ in range(30): mid = (lo + hi_) / 2; lo, hi_ = (lo, mid) if fit(mid) else (mid, hi_)
    fit(hi_); return hi_


def strokes():
    """Coats (rectangle, number of strokes, length, width, bend, thickness) and strokes (place, angle, two inks). What only varies by chance inside a coat, the game makes itself."""
    out, coats = [], []; trees = {}
    for m in models.values():
        v = np.concatenate(m.v).tolist(); f = [tuple(t) for t in m.f]
        if m.ground: k = len(v); v += [(-60, 0, -60), (-60, 0, 60), (60, 0, 60), (60, 0, -60)]; f += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
        trees[m.name] = BVHTree.FromPolygons(v, f)
    ball = np.random.RandomState(5).normal(size=(14, 3)); ball /= np.linalg.norm(ball, axis=1)[:, None]
    for ci, c in enumerate(charts):
        for coat in c.paint:
            pts = coat.spots(c.w, c.h) if coat.spots else [(rng.uniform(0, c.w), rng.uniform(0, c.h)) for _ in range(max(1, int(coat.cover * c.w * c.h / (coat.long * coat.wide))))]
            if coat.order: pts.sort(key=lambda q: coat.order(*q))
            coats.append((ci, len(pts), round(coat.long * c.dens, 4), round(coat.wide * c.dens, 4), round(float(coat.bend), 3), round(float(coat.high), 3)))
            for u, v in pts:
                u, v = min(max(u, 0), c.w), min(max(v, 0), c.h); p, n, open_ = None, None, 1.0
                if c.fn is not None:
                    e = .01; U, V = np.array([u, min(u + e, c.w), max(u - e, 0), u, u]), np.array([v, v, v, min(v + e, c.h), max(v - e, 0)]); q = c.fn(U, V); p = q[0]; n = np.cross(q[1] - q[2], q[3] - q[4]); l = np.linalg.norm(n); n = n / l if l > 1e-9 else np.array([0, 1., 0]); n = -n if c.flip else n
                    w = ball + n * 1.02; w /= np.linalg.norm(w, axis=1)[:, None]; o = Vector(p + n * .03); s = 0
                    for d in w: h = trees[c.model.name].ray_cast(o, Vector(d), 1.4); s += 1 if h[0] is None else (h[3] / 1.4) ** .6
                    open_ = s / len(w)
                a, b = coat.ink(u, v, p, n)
                if p is not None:
                    dark = min(1, max(0, 1.06 - open_)) ; a, b = [mix(x * (1 - .55 * dark), NIGHT * .5, dark * .55) for x in (a, b)]
                    for w, r in c.model.warm: d = np.linalg.norm(p - w); g = max(0, 1 - d / (r * 1.25)) ** 2; a = a + ink("#ff9a48") * g * .42; b = b + ink("#ffb45c") * g * .42
                out.append((c.x + u * c.dens, c.y + v * c.dens, coat.angle(u, v), a, b))
    return coats, out


def shapes(S, name, off=0.):
    """The light meshes. `off`: how much of the form may get lost."""
    uv = lambda m: np.concatenate([np.stack([(c.x + u * c.dens) / S, (c.y + w * c.dens) / S], 1) for c, u, w in m.uv])
    write_pack(name, [(m.name, np.concatenate(m.v), np.concatenate(m.n), uv(m), np.concatenate(m.fl), lighter(m, off) if off else m.f) for m in models.values()])


def write(S, coats, lines):
    shapes(S, "town"); shapes(S, "town-s", .065)
    # Strokes, one row after the other for each number: places in 14 bits, the angle and the first ink in 7, the second ink as its difference to the first.
    N = len(lines); x = lambda k: np.array([l[k] for l in lines]); raw = lambda a: a.astype(np.uint8).tobytes(); data = []
    for k in (0, 1): q = np.clip(np.round(x(k) / S * 16383), 0, 16383).astype(int); data += [raw(q & 63), raw(q >> 6)]
    data.append(raw(np.round(np.mod(x(2), TAU) / TAU * 128) % 128)); a, b = [np.clip(np.round(srgb(x(k)) * 127), 0, 127).astype(int) for k in (3, 4)]; data += [raw(a[:, i]) for i in range(3)] + [raw((b - a)[:, i] % 128) for i in range(3)]
    head = json.dumps({"side": round(S, 4), "count": N, "coats": coats, "charts": [[round(float(q), 3) for q in (c.x - GAP * .9, c.y - GAP * .9, c.x + c.w * c.dens + GAP * .9, c.y + c.h * c.dens + GAP * .9)] for c in charts]}, separators=(",", ":")).encode(); head += b" " * (-len(head) % 4)
    path = os.path.join(MODELS, "world", "town-paint.bin"); open(path, "wb").write(zlib.compress(struct.pack("<I", len(head)) + head + b"".join(data), 9))
    say("written: picture side", round(S, 1), "m,", N, "strokes,", os.path.getsize(path), "bytes, rows", [len(zlib.compress(d, 9)) for d in data])


def check_sides():
    """Names every patch whose normals look into the form: then its light and its shade would be wrong."""
    for m in models.values():
        v = np.concatenate(m.v); tree = BVHTree.FromPolygons(v.tolist(), [tuple(t) for t in m.f]); ball = np.random.RandomState(2).normal(size=(10, 3)); at = 0
        for k, (p, n) in enumerate(zip(m.v, m.n)):
            def open_(sg): return np.mean([tree.ray_cast(Vector(q + sg * d * .02), Vector((sg * d + b * .35) / np.linalg.norm(sg * d + b * .35)), 30)[0] is None for q, d in zip(p[::3], n[::3]) for b in ball[:4]])
            if len(p) > 14 and open_(-1) > open_(1) + .2: print(f"[sides] {m.name} patch {k}, {len(p)} points: open {open_(1):.2f}, behind {open_(-1):.2f}")


houses(); greens(); fountain(); cart(); bouncy(); check_sides()
if len(sys.argv) > 1 and sys.argv[1] == "check": sys.exit()
S = layout(); say("laid out"); write(S, *strokes())
