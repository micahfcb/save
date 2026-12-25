"""Clay in the hands: what the scripts of jail and museum share. A detailed form and a light form are always made together."""
import math
import numpy as np
import bpy
from geo import *
from studio import Surface


def clay_surfaces(table):
    """name: (color, number of the paint, metal, glow). Only the relief is baked, so the colors here are for test pictures."""
    for name, (color, paint, *more) in table.items():
        metal, glow = (list(more) + [0, 0])[:2]; s = Surface(name, metal=metal, glow=glow); s.flags = (metal, glow, 1.0, paint / 15); n = s.noise(9, 5); s.finish(color, .7, n, .35, .012)


def dents(g, amount=.03, scale=1.4, thumbs=5, seed=0, size=.17, fine=.35):
    """What hands leave in clay: a slow wave over the whole lump, some pressed places with a small rim, and tool marks."""
    r = np.random.RandomState(abs(int(seed)) + 1); n = normals(g); p = g.v; a = fbm(p, scale, 3, seed) * amount + noise(p, scale * 5, seed + 3) * amount * fine
    for _ in range(thumbs):
        k = r.randint(len(p)); c, m = p[k], n[k]; u = r.normal(size=3); u -= m * u.dot(m); u /= np.linalg.norm(u); w = np.cross(m, u); d = p - c
        q = np.sqrt((d @ u / (size * 1.35)) ** 2 + (d @ w / size) ** 2 + (d @ m / (size * 1.6)) ** 2); a += amount * (-1.15 * np.exp(-q ** 2 * 1.6) + .42 * np.exp(-((q - 1.25) / .30) ** 2))
    return Geo(p + n * a[:, None], g.f, g.seams)


def rbox(x, y, z, r, step):
    """A box with round edges and even points, for sculpting."""
    def side(n): return np.linspace(-1, 1, n)
    v, f = [], []; dims = (x, y, z)
    for ax in range(3):
        for sg in (-1, 1):
            a, b = (ax + 1) % 3, (ax + 2) % 3; na, nb = max(4, int(dims[a] / step)), max(4, int(dims[b] / step)); base = len(v)
            for i in side(na):
                for j in side(nb):
                    p = np.zeros(3); p[ax] = sg * dims[ax] / 2; p[a] = i * dims[a] / 2; p[b] = j * dims[b] / 2; v.append(p)
            for i in range(na - 1):
                for j in range(nb - 1):
                    q = (base + i * nb + j, base + (i + 1) * nb + j, base + (i + 1) * nb + j + 1, base + i * nb + j + 1); f.append(q if sg > 0 else q[::-1])
    v = np.array(v); inner = np.clip(v, -np.array(dims) / 2 + r, np.array(dims) / 2 - r); d = v - inner; l = np.linalg.norm(d, axis=1); d /= np.maximum(l, 1e-9)[:, None]
    g = Geo(inner + d * r, f); return melt([g], step * .8, 3)


def block(name, x, y, z, seed, mat="stone", dens=1.0, r=.13):
    """One clay block in two weights: (detailed, light)."""
    return dents(rbox(x, y, z, r, .045), .035, 1.6, 6, seed, .2), bevel(box(x * .985, y * .985, z * .985), r * .8, 1)


def coil(path, radius, seed, steps=14, side=22, squash=None):
    """A rolled clay sausage, never quite even."""
    p = spline(path, steps * 6); n = len(p); rad = radius * (1 + .07 * np.sin(np.linspace(0, 9, n) + seed) + .04 * np.sin(np.linspace(0, 23, n) * 1.3 + seed)); rad[0] *= .55; rad[-1] *= .55; rad[1] *= .85; rad[-2] *= .85
    return dents(sweep(p, rad, side, shape=squash), radius * .10, 2.2, 4, seed, radius * .8)


def coil_low(path, radius, steps=8, side=7, squash=None):
    p = spline(path, steps); r = np.full(len(p), radius * 1.0); r[0] *= .62; r[-1] *= .62
    return sweep(p, r, side, shape=squash)


def placer(S):
    def place(geo_hi, geo_lo, mat, tone=1.0, cage=.05, dens=1.0):
        S.hi(geo_hi, mat); S.lo(geo_lo, mat, cage=cage, dens=dens, bone=float(tone))
    return place


def turn(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return np.array({"x": [[1, 0, 0], [0, c, -s], [0, s, c]], "y": [[c, 0, s], [0, 1, 0], [-s, 0, c]], "z": [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[axis])
