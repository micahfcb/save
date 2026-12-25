"""The artwork of world 2 in the museum: an open comic in a black glass case.
    <venv>/bin/python art/world/artcomic.py
The picture itself (3.2 x 2.0, its middle 2.15 above the floor) is drawn by src/scene/museum/canvas.ts. It lies at z = 0.09 here,
and this script makes only what lies around it. Colors are numbers, see PAINTS in src/scene/home/models.ts. Writes public/models/world/art-comic.bin.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import Geo, bevel, box, normals
from pack import write_pack

RED, CREAM, BRASS, INK = 3, 4, 6, 15
PY = 2.15; v, n, fl, f = [], [], [], []


def add(g, paint, tone=1., flat=True):
    """Every face gets its own points, so that paper and wood keep sharp edges."""
    for q in g.f:
        for i in range(1, len(q) - 1):
            p = g.v[[q[0], q[i], q[i + 1]]]; m = np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(m)
            if l < 1e-9: continue
            k = len(v); v.extend(p); n.extend([m / l] * 3 if flat else list(normals(g)[[q[0], q[i], q[i + 1]]])); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))


W, H, R, DEEP = 3.66, 2.42, .16, .34
add(box(W, H, .12).move(y=PY, z=-.02), CREAM, .62)                                                  # a mat behind the book, in front of the moulding of the wall
for sy in (-1, 1): add(bevel(box(W + 2 * R, R, DEEP), .03, 2).move(y=PY + sy * (H + R) / 2, z=DEEP / 2), INK, flat=False)
for sx in (-1, 1): add(bevel(box(R, H, DEEP), .03, 2).move(x=sx * (W + R) / 2, y=PY, z=DEEP / 2), INK, flat=False)
for sx in (-1, 1):
    for sy in (-1, 1): add(bevel(box(.30, .30, .05), .02, 1).move(x=sx * (W / 2 + R - .13), y=PY + sy * (H / 2 + R - .13), z=DEEP), BRASS)
# The book: a red cover, then a few pages on each side of the fold. Each page lies a little farther in and turned a hair.
add(box(3.36, 2.12, .03).move(y=PY - .01, z=.030), RED)
for sx in (-1, 1):
    for i in range(5): add(box(1.62 - i * .006, 2.05 - i * .007, .012).rot("z", sx * (.55 - i * .12)).move(x=sx * (.835 - i * .006), y=PY - .012 + i * .002, z=.050 + i * .007), CREAM, .80 + .05 * (i % 3))
add(bevel(box(1.1, .24, .055), .02, 1).move(y=.50, z=.02), BRASS)                                   # the label
write_pack("art-comic", [("frame", np.array(v), np.array(n), np.zeros((len(v), 2)), np.array(fl), f)])
