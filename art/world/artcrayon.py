"""The artwork of world 9 in the museum: a drawing on a fridge door, with wax crayons all around it.
    <venv>/bin/python art/world/artcrayon.py
The picture itself (3.2 x 2.0, its middle 2.15 above the floor) is drawn by src/scene/museum. It lies at z = 0.09 here, and this script
makes only what lies around it: the round door, a sheet of paper with bent corners, a border of crayons, four thick magnets, and a
handle. Colors are numbers, see PAINTS in src/scene/home/models.ts.
Writes public/models/world/art-crayon.bin.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import bevel, box, lathe, normals, prism, sweep
from pack import write_pack

PEACH, PLUM, NAVY, CREAM, BROWN, BRASS, SEA, TEAL, BLUE, INK = 0, 1, 2, 4, 5, 6, 8, 12, 13, 15
PY = 2.15; v, n, fl, f = [], [], [], []; random.seed(5)


def add(g, paint, tone=1., flat=False):
    """Collects a shape. `flat`: every face keeps its own edge."""
    smooth = None if flat else normals(g)
    for q in g.f:
        for i in range(1, len(q) - 1):
            t = [q[0], q[i], q[i + 1]]; p = g.v[t]; m = np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(m)
            if l < 1e-9: continue
            k = len(v); v.extend(p); n.extend([m / l] * 3 if flat else list(smooth[t])); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))


def rounded(w, h, r, steps=6):
    """The outline of a plate with round corners."""
    return [(sx * (w / 2 - r) + math.cos((q + i / steps) * math.pi / 2) * r, sy * (h / 2 - r) + math.sin((q + i / steps) * math.pi / 2) * r) for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))) for i in range(steps + 1)]


def crayon(x, y, z, long, turn, paint, thick=.085):
    """A wax crayon: a paper sleeve with two dark rings, and a blunt cone."""
    top = long / 2 - thick * 2.2; place = lambda g: g.rot("z", turn).move(x=x, y=y, z=z)
    add(place(lathe([(0, -long / 2), (thick * .9, -long / 2), (thick * .92, -long / 2 + .02)], 12)), paint, .8); add(place(lathe([(thick, -long / 2 + .02), (thick, top)], 12)), paint, 1.)
    add(place(lathe([(thick * .92, top), (thick * .88, top + thick * .5), (thick * .4, top + thick * 2.05), (0, top + thick * 2.2)], 12)), paint, .85)
    for a in (-long / 2 + .06, top - .08): add(place(lathe([(thick, a), (thick * 1.04, a + .004), (thick * 1.04, a + .036), (thick, a + .04)], 12)), INK, 1.)


def magnet(x, y, r, paint, shape):
    """A thick plastic magnet. `shape`: how far its outline is at each angle, 0 to 1."""
    line = [(math.cos(a) * r * shape(a), math.sin(a) * r * shape(a)) for a in np.linspace(0, math.tau, 36, endpoint=False)]
    add(bevel(prism(line, .15), .04, 3).move(x=x, y=y, z=.245), paint, 1.)


# The door, with a dark seal behind it.
W, H = 4.66, 3.42
add(bevel(prism(rounded(W, H, .34), .16), .045, 3).move(y=PY, z=.0), TEAL, 1.); add(prism(rounded(W - .16, H - .16, .28), .06).move(y=PY, z=-.09), INK, 1.)
# The sheet of paper, a little larger than the picture. Its lower corners bend away from the door.
A, B = 1.73, 1.13; lines = lambda a, b: [-b] + list(np.linspace(-a, a, 9)) + [b]; XS, YS = lines(1.6, A), lines(1.0, B)
def lift(x, y): return .094 + .16 * max(0, abs(x) / A - .72) ** 2 * max(0, .4 - y / B) * 4
for i in range(len(XS) - 1):
    for k in range(len(YS) - 1):
        if 0 < i < len(XS) - 2 and 0 < k < len(YS) - 2: continue  # the picture
        x0, x1, y0, y1 = XS[i], XS[i + 1], YS[k], YS[k + 1]; q = [(x, PY + y, lift(x, y)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
        for t in ((0, 1, 2), (0, 2, 3)): c = len(v); v.extend(q[j] for j in t); n.extend([(0, 0, 1)] * 3); fl.extend([(0, 0, 1. - .04 * ((i + k) % 2), CREAM / 15)] * 3); f.append((c, c + 1, c + 2))
# Crayons lie around it like a frame, tip to end.
paints = [PEACH, NAVY, BRASS, SEA, PLUM, CREAM, PEACH, BLUE, BRASS, NAVY, SEA, PEACH, PLUM, BRASS]; k = 0
for s in (1, -1):
    for i in range(4): crayon((i - 1.5) * .93 * s, PY + s * 1.33, .17, .90, -90 * s + random.uniform(-2.5, 2.5), paints[k]); k += 1
    for i in range(3): crayon(s * 1.95, PY - s * (i - 1) * .83, .17, .80, 180 * (s > 0) + random.uniform(-2.5, 2.5), paints[k]); k += 1
# Four thick magnets hold the sheet.
star, daisy, disc = lambda a: .8 + .2 * math.cos(5 * a - math.pi / 2), lambda a: .78 + .22 * abs(math.cos(3 * a)), lambda a: .84
for x, y, r, paint, shape in ((-1.56, .98, .21, BRASS, star), (1.56, 1.0, .19, PEACH, daisy), (-1.6, -1.0, .17, NAVY, disc), (1.6, -.98, .19, SEA, star)): magnet(x, PY + y, r, paint, shape)
# The long handle beside the door, on two feet.
X = W / 2 + .17
add(sweep([(X, PY + y, .20) for y in np.linspace(-1.05, 1.05, 9)], [.05, .07, .075, .075, .075, .075, .075, .07, .05], 12), CREAM, .9)
for y in (-.82, .82): add(sweep([(X - .24, PY + y, .02), (X - .08, PY + y, .14), (X, PY + y, .2)], .045, 8), CREAM, .75)
add(bevel(box(1.1, .24, .055), .02, 1).move(y=.42, z=.02), BRASS, flat=True)                         # the label
write_pack("art-crayon", [("frame", np.array(v), np.array(n), np.zeros((len(v), 2)), np.array(fl), f)]); print("triangles", len(f))
