"""The artwork of world 8 in the museum: a frame folded out of paper.
    <venv>/bin/python art/world/artorigami.py
The picture itself (3.2 x 2.0, its middle 2.15 above the floor) is drawn by src/scene/museum. It lies at z = 0.09 here, and this script
makes only what lies around it: a flat folded band, a wide pleated border, four paper fans in the corners, and two
strings of small cranes. All is made of flat pieces with sharp edges. Colors are numbers, see PAINTS in src/scene/home/models.ts.
Writes public/models/world/art-origami.bin.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import bevel, box, sweep
from pack import write_pack

PEACH, PLUM, CREAM, BROWN, BRASS, BLUE = 0, 1, 4, 5, 6, 13
PY = 2.15; v, n, fl, f = [], [], [], []


def tri(p, q, r, paint, tone=1., back=None):
    """A flat piece. With `back` it is a thin sheet that is seen from behind too."""
    m = np.cross(np.subtract(q, p), np.subtract(r, p)); l = np.linalg.norm(m)
    if l < 1e-9: return
    k = len(v); v.extend([p, q, r]); n.extend([m / l] * 3); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))
    if back is not None: tri(p, r, q, back, tone)


def quad(p, q, r, s, paint, tone=1., back=None): tri(p, q, r, paint, tone, back); tri(p, r, s, paint, tone, back)
def solid(g, paint, tone=1.):
    for q in g.f:
        for i in range(1, len(q) - 1): tri(g.v[q[0]], g.v[q[i]], g.v[q[i + 1]], paint, tone)


def fan(x, y, z, r, many, one, two, lift=.10):
    """A round paper fan: pleats go up and down around the middle."""
    ring = [(x + math.cos(i * math.pi / many) * r * (1 if i % 2 else .93), y + math.sin(i * math.pi / many) * r * (1 if i % 2 else .93), z + (lift if i % 2 else 0)) for i in range(many * 2)]
    for i in range(many * 2): tri((x, y, z + lift * .5), ring[i], ring[(i + 1) % (many * 2)], one if i % 2 else two, 1. if i % 2 else .9)
    for i in range(6): a, b = i * math.tau / 6, (i + 1) * math.tau / 6; tri((x, y, z + lift + .09), (x + math.cos(a) * r * .24, y + math.sin(a) * r * .24, z + lift + .02), (x + math.cos(b) * r * .24, y + math.sin(b) * r * .24, z + lift + .02), BRASS, 1. - .12 * (i % 2))


def crane(at, size, turn, paint, lift=.6, thick=CREAM):
    """The crane of src/scene/worlds/origami/models.ts, looking along +x before it is turned around the upright axis."""
    c, s = math.cos(turn), math.sin(turn); w = lambda p: (at[0] + (p[0] * c + p[2] * s) * size, at[1] + p[1] * size, at[2] + (p[2] * c - p[0] * s) * size)
    front, rear, back, belly = (.5, .06, 0), (-.5, .06, 0), (0, .34, 0), (.02, -.12, 0)
    for k in (1, -1):
        t = lambda p, q, r, paint, tone=1.: tri(w(p), w(q if k > 0 else r), w(r if k > 0 else q), paint, tone, paint)
        hip, up, out = (0, .1, .17 * k), math.sin(lift), math.cos(lift)
        for p, q, tone in ((front, back, 1.), (back, rear, .95), (belly, front, .85), (rear, belly, .8)): t(p, q, hip, thick, tone)
        a, b, m, e, g, tip = [(x, .2 + up * o + h, (.08 + out * o) * k) for x, o, h in ((.42, 0, 0), (-.42, 0, 0), (.02, 0, .05), (.2, .95, 0), (-.02, .95, .04), (-.16, 1.42, -.06))]
        t(a, m, e, paint, 1.); t(m, g, e, paint, .95); t(m, b, g, paint, .88); t(e, g, tip, paint, 1.); t(g, b, tip, paint, .85)
        side, chin, rump, tail = (.42, .1, .07 * k), (.98, .7, 0), (-.42, .1, .07 * k), (-1.08, .78, 0)
        t(side, (.36, .24, 0), chin, thick, 1.); t((.5, 0, 0), side, chin, thick, .88); t(chin, (.9, .6, .035 * k), (1.24, .56, 0), PEACH, 1.); t((-.36, .24, 0), rump, tail, thick, 1.); t(rump, (-.5, 0, 0), tail, thick, .88)


# A flat band around the picture: four strips that are folded over each other at the corners, each with a narrow turned hem.
W, H, B = 1.6, 1.0, .20
for s in (1, -1):
    for a, b, flip in ((W, H, False), (H, W, True)):
        put = (lambda x, y, z: (-y * s, PY + x * s, z)) if flip else (lambda x, y, z: (x * s, PY + y * s, z))
        quad(put(-a, b, .10), put(a, b, .10), put(a + B, b + B, .15), put(-a - B, b + B, .15), CREAM, 1.)
        quad(put(-a, b, .155), put(a, b, .155), put(a + .06, b + .06, .165), put(-a - .06, b + .06, .165), PEACH, 1.); quad(put(-a, b, .09), put(a, b, .09), put(a, b, .155), put(-a, b, .155), PEACH, .8)
# The wide border: pleats that stand out from the wall, light on one side and dark on the other.
X, Y, DEEP = W + B - .02, H + B - .02, .34
def pleats(p, q, out, many, one, two):
    for i in range(many):
        u, m, w = [np.add(p, np.multiply(np.subtract(q, p), k / many)) for k in (i, i + .5, i + 1)]; o = np.array(out) * DEEP; low, high = np.array((0, 0, .03)), np.array((0, 0, .15))
        quad(u + low, m + high, m + o + high * 1.25, u + o * .94 + low, one, 1.); quad(m + high, w + low, w + o * .94 + low, m + o + high * 1.25, two, .92)
pleats((X, PY + Y, 0), (-X, PY + Y, 0), (0, 1, 0), 20, PEACH, PLUM); pleats((-X, PY - Y, 0), (X, PY - Y, 0), (0, -1, 0), 20, PEACH, PLUM)
pleats((-X, PY + Y, 0), (-X, PY - Y, 0), (-1, 0, 0), 13, PEACH, PLUM); pleats((X, PY - Y, 0), (X, PY + Y, 0), (1, 0, 0), 13, PEACH, PLUM)
for x in (-1, 1):
    for y in (-1, 1): fan(x * (X + .13), PY + y * (Y + .13), .23, .42, 12, CREAM, BLUE)
# A board behind all, so that no wall is seen between the pleats.
solid(box(X * 2 + DEEP * 1.6, Y * 2 + DEEP * 1.6, .04).move(y=PY, z=0), PLUM, .6)
# Small cranes hang on two strings beside the frame.
for s, drops in ((-1, ((.35, PEACH), (.95, CREAM), (1.55, BLUE), (2.15, PEACH))), (1, ((.60, BLUE), (1.20, PEACH), (1.80, CREAM)))):
    x, top = s * (X + DEEP + .26), PY + Y + .22
    solid(sweep([(x, top, .24), (x, top - drops[-1][0] - .1, .24)], .009, 4), CREAM, 1.); solid(sweep([(x - s * .34, top + .02, .16), (x, top, .24)], .016, 5), BROWN, 1.)
    for i, (down, paint) in enumerate(drops): crane((x, top - down - .10, .24), .185, .5 + i * 1.15 * s, paint, .55, paint)
solid(bevel(box(1.1, .24, .055), .02, 1).move(y=.42, z=.02), BRASS)                                   # the label
write_pack("art-origami", [("frame", np.array(v), np.array(n), np.zeros((len(v), 2)), np.array(fl), f)]); print("triangles", len(f))
