"""Sculpting with distance fields. A field is a function: points (n, 3) -> distance to the surface, negative inside.
Soft unions melt two lumps like clay. `skin` turns a field into a mesh. Game axes: x right, y up, z to the front. Metres."""
import math
import numpy as np
from geo import Geo

A = lambda *x: np.array(x, float)


def turn(rx=0, ry=0, rz=0):
    """Rotation matrix, degrees, x first, then y, then z."""
    m = np.eye(3)
    for ax, d in ((0, rx), (1, ry), (2, rz)):
        a = math.radians(d); c, s = math.cos(a), math.sin(a); r = np.eye(3); i, j = (ax + 1) % 3, (ax + 2) % 3
        r[i, i] = r[j, j] = c; r[i, j] = -s; r[j, i] = s; m = r @ m
    return m


def egg(c, r, rot=(0, 0, 0)):
    c = A(*c); r = A(*r) if np.ndim(r) else A(r, r, r); m = turn(*rot)
    def f(p):
        q = (p - c) @ m; k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
    return f


def roll(a, b, ra, rb=None):
    """A roll of clay from a to b, thick ra and rb."""
    a, b = A(*a), A(*b); rb = ra if rb is None else rb; d = b - a; l2 = d @ d
    def f(p):
        t = np.clip((p - a) @ d / l2, 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)
    return f


def rope(points, radii):
    """A bent roll through many points. radii: one per point."""
    P = np.asarray(points, float); R = np.full(len(P), radii, float) if np.isscalar(radii) else np.asarray(radii, float)
    def f(p):
        out = np.full(len(p), 9.0)
        for a, b, ra, rb in zip(P, P[1:], R, R[1:]): out = np.minimum(out, roll(a, b, ra, rb)(p))
        return out
    return f


def slab(c, half, r=.01, rot=(0, 0, 0)):
    c, h = A(*c), A(*half) - r; m = turn(*rot)
    def f(p):
        q = np.abs((p - c) @ m) - h; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    return f


def ring(c, big, small, rot=(0, 0, 0), squash=1.0):
    """A ring around y. squash flattens it along z."""
    c = A(*c); m = turn(*rot)
    def f(p):
        q = (p - c) @ m; return np.hypot(np.hypot(q[:, 0], q[:, 2] / squash) - big, q[:, 1]) - small
    return f


def turned(profile, c=(0, 0, 0), rot=(0, 0, 0), flat=1.0, n=60):
    """A form turned around y from (radius, height) points, both ends closed. flat squeezes it along z."""
    pr = np.asarray(profile, float); c = A(*c); m = turn(*rot)
    P = np.vstack([[0, pr[0, 1]], pr, [0, pr[-1, 1]]])
    def f(p):
        q = (p - c) @ m; r = np.hypot(q[:, 0], q[:, 2] / flat); y = q[:, 1]; d = np.full(len(p), 9.0); inside = np.zeros(len(p), bool)
        for (r0, y0), (r1, y1) in zip(P, P[1:]):
            e = A(r1 - r0, y1 - y0); L = e @ e
            if L < 1e-12: continue
            t = np.clip(((r - r0) * e[0] + (y - y0) * e[1]) / L, 0, 1); d = np.minimum(d, np.hypot(r - r0 - t * e[0], y - y0 - t * e[1]))
            if y1 != y0: hit = ((y0 <= y) != (y1 <= y)); x = r0 + (y - y0) / (y1 - y0) * (r1 - r0); inside ^= hit & (r < x)
        return np.where(inside, -d, d) * (flat if flat < 1 else 1)
    return f


def weld(*fs, k=0.0):
    def f(p):
        d = fs[0](p)
        for g in fs[1:]: d = smin(d, g(p), k)
        return d
    return f


def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * h * k / 6


def cut(f, g, k=0.0): return lambda p: -smin(-f(p), g(p), k)
def both(f, g, k=0.0): return lambda p: -smin(-f(p), -g(p), k)
def grow(f, d): return lambda p: f(p) - d
def above(y, axis=1): return lambda p: y - p[:, axis]
def below(y, axis=1): return lambda p: p[:, axis] - y
def mirror(f): return lambda p: np.minimum(f(p), f(p * A(-1, 1, 1)))
def move(f, x=0, y=0, z=0): return lambda p: f(p - A(x, y, z))
def bend(f, fn): return lambda p: f(fn(p))


def skin(f, lo, hi, step, steps=2):
    """The surface of a field inside a box, as quads (surface nets), then pulled exactly onto the field."""
    lo, hi = A(*lo), A(*hi); n = np.ceil((hi - lo) / step).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * step for i in range(3)]
    V = np.empty(n, np.float32); yz = np.stack(np.meshgrid(ax[1], ax[2], indexing="ij"), -1).reshape(-1, 2)
    slabs = max(1, 400000 // len(yz))
    for i in range(0, n[0], slabs):
        xs = ax[0][i:i + slabs]; p = np.empty((len(xs), len(yz), 3)); p[:, :, 0] = xs[:, None]; p[:, :, 1:] = yz; V[i:i + slabs] = f(p.reshape(-1, 3)).reshape(len(xs), n[1], n[2])
    S = V < 0; tot, cnt = np.zeros((*(n - 1), 3), np.float32), np.zeros(n - 1, np.int16); edges = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3; lo_ = [slice(None)] * 3; hi_ = [slice(None)] * 3; lo_[a] = slice(None, -1); hi_[a] = slice(1, None)
        x = S[tuple(lo_)] != S[tuple(hi_)]; I = np.argwhere(x); v0 = V[tuple(I.T)]; J = I.copy(); J[:, a] += 1; v1 = V[tuple(J.T)]
        P = I.astype(np.float32); P[:, a] += v0 / (v0 - v1)
        inner = (I[:, b] > 0) & (I[:, c] > 0) & (I[:, b] < n[b] - 1) & (I[:, c] < n[c] - 1)
        for db in (0, 1):
            for dc in (0, 1):
                C = I.copy(); C[:, b] -= db; C[:, c] -= dc; ok = (C >= 0).all(1) & (C < n - 1).all(1); np.add.at(tot, tuple(C[ok].T), P[ok]); np.add.at(cnt, tuple(C[ok].T), 1)
        edges.append((a, b, c, I[inner], v0[inner] < 0))
    idx = np.full(n - 1, -1); used = cnt > 0; idx[used] = np.arange(used.sum()); v = lo + tot[used] / cnt[used][:, None] * step; faces = []
    for a, b, c, I, neg in edges:
        q = []
        for db, dc in ((1, 1), (0, 1), (0, 0), (1, 0)): C = I.copy(); C[:, b] -= db; C[:, c] -= dc; q.append(idx[tuple(C.T)])
        q = np.stack(q, 1); q[~neg] = q[~neg][:, ::-1]; faces.append(q)
    v = pull(f, v, steps, step)
    return Geo(v, np.concatenate(faces).tolist())


def slope(f, p, e=1e-3):
    g = np.stack([f(p + A(*(e if j == i else 0 for j in range(3)))) - f(p - A(*(e if j == i else 0 for j in range(3)))) for i in range(3)], 1) / (2 * e); return g


def pull(f, v, steps=2, most=.01):
    for _ in range(steps):
        d = f(v); g = slope(f, v); l2 = np.maximum((g * g).sum(1), .05); v = v - g * np.clip(d / l2, -most, most)[:, None]
    return v


def onto(f, v, direction, far=1.0, n=60):
    """Moves points along a direction until they touch the field from outside."""
    d = np.broadcast_to(A(*direction), v.shape); p = v - d * far
    for _ in range(n): p = p + d * np.clip(f(p), 0, .1)[:, None] * .9
    return p
