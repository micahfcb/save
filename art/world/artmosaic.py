"""The artwork of world 6 in the museum: a picture in a frame of glass stones, laid by hand.
    <venv>/bin/python art/world/artmosaic.py
The picture itself (3.2 x 2.0, its middle 2.15 above the floor) is drawn by src/scene/museum. It lies at z = 0.09 here, and this script
makes only what lies around it: a dark board, three rows of small stones that all lean a little, a leaded glass rose in each corner,
a sea star and a shell. Colors are numbers, see PAINTS in src/scene/home/models.ts.
Writes public/models/world/art-mosaic.bin.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import ball, bevel, box, lathe, normals, prism, sweep
from pack import write_pack

PEACH, NAVY, CREAM, BRASS, PETROL, BLUE, TEAL, INK = 0, 2, 4, 6, 8, 11, 12, 15
PY = 2.15; v, n, fl, f = [], [], [], []; random.seed(6)


def add(g, paint, tone=1., flat=False):
    """Collects a shape. `flat`: every face keeps its own edge."""
    smooth = None if flat else normals(g)
    for q in g.f:
        for i in range(1, len(q) - 1):
            t = [q[0], q[i], q[i + 1]]; p = g.v[t]; m = np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(m)
            if l < 1e-9: continue
            k = len(v); v.extend(p); n.extend([m / l] * 3 if flat else list(smooth[t])); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))


def stone(x, y, w, h, turn, paint, tone, z=.12):
    """One stone: a flat pyramid stump that leans its own way. Its back lies in the board, so it has none."""
    c = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]; c = [(a + random.uniform(-.1, .1) * w, b + random.uniform(-.1, .1) * h) for a, b in c]
    lx, ly = random.uniform(-.16, .16), random.uniform(-.16, .16); cs, sn = math.cos(turn), math.sin(turn)
    low = [(x + a * cs - b * sn, y + a * sn + b * cs, z - .05) for a, b in c]; top = [(x + (a * cs - b * sn) * .84, y + (a * sn + b * cs) * .84, z + .035 + a * lx + b * ly) for a, b in c]
    p = np.array(low + top); base = len(v)
    for q in [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]:
        for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
            m = np.cross(p[t[1]] - p[t[0]], p[t[2]] - p[t[0]]); m = m / np.linalg.norm(m); k = len(v); v.extend(p[list(t)]); n.extend([m] * 3); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))


# The board, dark like the joints.
W, H = 2.12, 1.52
add(bevel(box(W * 2, H * 2, .12), .05, 2).move(y=PY, z=.0), NAVY, .55, flat=True)
# Three rows of stones around the picture: pale, a running wave of blue and teal, and deep blue outside.
for row, (at, high) in enumerate(((.085, .13), (.235, .15), (.395, .14))):
    w, h = 1.6 + at, 1.0 + at
    for ax, ay, bx, by in ((-w, -h, w, -h), (w, -h, w, h), (w, h, -w, h), (-w, h, -w, -h)):
        long = math.hypot(bx - ax, by - ay); k = round(long / .185); cut = sorted(random.uniform(-.25, .25) + i for i in range(1, k)); cut = [0] + cut + [k]; turn = math.atan2(by - ay, bx - ax)
        for i in range(k):
            m, one = (cut[i] + cut[i + 1]) / 2 / k, (cut[i + 1] - cut[i]) / k * long; x, y = ax + (bx - ax) * m, ay + (by - ay) * m
            if abs(x) > 1.70 and abs(y) > 1.10: continue                                             # a rose is there
            if row == 0: paint, tone = random.choice([(CREAM, .95), (CREAM, .85), (TEAL, 2.0)])
            elif row == 1: paint, tone = [(TEAL, 1.6), (TEAL, 1.9), (PETROL, 1.5), (BLUE, 1.9)][i % 4] if random.random() > .06 else (BRASS, .7)
            else: paint, tone = random.choice([(BLUE, 1.5), (BLUE, 1.9), (NAVY, 1.4), (PETROL, 1.2)])
            stone(x, PY + y + random.uniform(-.006, .006), one - .022, high - .008, turn, paint, tone * random.uniform(.88, 1.1))
# A rose of glass in each corner: petals between ribs of lead, like the great window.
for sx in (-1, 1):
    for sy in (-1, 1):
        cx, cy = sx * 1.86, PY + sy * 1.26; add(lathe([(0, .10), (.36, .10), (.40, .07), (.40, -.05)], 32).rot("x", 90).move(x=cx, y=cy, z=.12), BLUE, 1.)
        for i in range(8):
            a = i * math.tau / 8 + .2; c, s = math.cos(a), math.sin(a); tip = lambda r, d: (cx + c * r - s * d, cy + s * r + c * d)
            line = [tip(.12, 0), tip(.20, -.075), tip(.29, -.088), tip(.345, 0), tip(.29, .088), tip(.20, .075)]; add(prism(line, .05).move(z=.235), *((CREAM, .9) if i % 2 else (TEAL, 2.1)), flat=True)
        add(ball(.085, 12, 8, .5).rot("x", 90).move(x=cx, y=cy, z=.25), PEACH, 1.)
# A sea star climbs over the lower edge, and a shell lies on the other side.
SX, SY = 1.12, PY - 1.34
for i in range(5):
    a = i * math.tau / 5 + .5; arm = [(SX + math.cos(a + .12 * k) * .34 * k, SY + math.sin(a + .12 * k) * .34 * k, .24 - .03 * k) for k in np.linspace(0, 1, 6)]; add(sweep(arm, [.10, .098, .088, .07, .05, .022], 8), PEACH, 1.05)
    for k in (.35, .62): add(ball(.022, 6, 4).move(x=SX + math.cos(a + .12 * k) * .34 * k, y=SY + math.sin(a + .12 * k) * .34 * k, z=.32 - .06 * k), CREAM)
add(ball(.12, 12, 8, .7).rot("x", 90).move(x=SX, y=SY, z=.25), PEACH, 1.05)
HX, HY = -1.15, PY - 1.46
for i in range(9):
    a = math.radians(90 + (i - 4) * 17); add(sweep([(HX, HY, .20), (HX + math.cos(a) * .18, HY + math.sin(a) * .18, .29), (HX + math.cos(a) * .33, HY + math.sin(a) * .33, .20)], [.02, .042, .050], 7), CREAM, 1. if i % 2 else .86)
add(bevel(box(.20, .08, .10), .02, 1).move(x=HX, y=HY, z=.20), CREAM, .9)
add(bevel(box(1.1, .24, .055), .02, 1).move(y=.42, z=.02), BRASS, flat=True)                         # the label
write_pack("art-mosaic", [("frame", np.array(v), np.array(n), np.zeros((len(v), 2)), np.array(fl), f)]); print("triangles", len(f))
