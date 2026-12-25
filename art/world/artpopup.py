"""The artwork of world 3 in the museum: the open pop-up book on a wooden stand.
    <venv>/bin/python art/world/artpopup.py
The picture itself (3.2 x 2.0, its middle 2.15 above the floor) is drawn by src/scene/museum/canvas.ts. It lies at z = 0.09 here,
and this script makes only what lies around it: the cover, the stack of pages, the stand, and paper things that already stand up
over the edge. Colors are numbers, see PAINTS in src/scene/home/models.ts. Writes public/models/world/art-popup.bin.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import Geo, bevel, box, normals, prism
from pack import write_pack

CLAY, RED, CREAM, WOOD, YELLOW, TEAL, SUN, NAVY, GREEN, OAK, INK = 0, 3, 4, 5, 7, 8, 9, 11, 12, 14, 15
PY = 2.15; v, n, fl, f = [], [], [], []


def add(g, paint, tone=1., flat=True):
    """Every face gets its own points, so that cut paper keeps sharp edges."""
    for q in g.f:
        for i in range(1, len(q) - 1):
            p = g.v[[q[0], q[i], q[i + 1]]]; m = np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(m)
            if l < 1e-9: continue
            k = len(v); v.extend(p); n.extend([m / l] * 3 if flat else list(normals(g)[[q[0], q[i], q[i + 1]]])); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))


def card(outline, x, y, z, paint, tone=1., turn=0., edge=.025, thick=.022):
    """A cut shape with a white sheet behind it that is a little larger, so that it has the cut edge of the world."""
    q = np.array(outline, float); mid = (q.min(0) + q.max(0)) / 2; wide = (q.max(0) - q.min(0)) / 2; back = mid + (q - mid) * (1 + edge / wide)
    add(prism([tuple(a) for a in back], thick).rot("y", math.degrees(turn)).move(x=x, y=y, z=z), CREAM); add(prism(outline, thick).rot("y", math.degrees(turn)).move(x=x + math.sin(turn) * thick, y=y, z=z + math.cos(turn) * thick), paint, tone)


def disc(r, k=16): return [(r * math.cos(i * math.tau / k), r * math.sin(i * math.tau / k)) for i in range(k)]
STAR = [((.06 if i % 2 == 0 else .027) * math.sin(-i * math.pi / 5), (.06 if i % 2 == 0 else .027) * math.cos(i * math.pi / 5)) for i in range(10)]
def blob(parts, k=26):
    """The outline around a few circles in a row, flat below."""
    xs = np.linspace(max(x + r for x, _, r in parts), min(x - r for x, _, r in parts), k); return [(x, max([.0] + [y + math.sqrt(max(0, r * r - (x - cx) ** 2)) for cx, y, r in parts])) for x in xs]


# The stand: a ledge that carries the book, two legs, and a pin in front of each page.
add(bevel(box(4.1, .13, .46), .03, 2).move(y=.80, z=.16), OAK, flat=False); add(bevel(box(4.1, .16, .07), .025, 2).move(y=.90, z=.40), OAK, 1.1, flat=False)
for sx in (-1, 1): add(bevel(box(.17, .92, .15), .03, 2).rot("z", sx * 6).move(x=sx * 1.45, y=.38, z=.08), OAK, .85, flat=False); add(bevel(box(.10, .22, .06), .02, 1).move(x=sx * .85, y=1.02, z=.45), YELLOW)
# The cover, then the pages. Each page lies a little farther in, so that the edges show as a stack.
add(bevel(box(4.02, 2.52, .05), .02, 1).move(y=PY + .02, z=-.10), TEAL); add(box(.30, 2.54, .06).move(y=PY + .02, z=-.105), RED)
for sx in (-1, 1):
    for i in range(9): w = 1.94 - i * .034; add(box(w, 2.43 - i * .042, .010).move(x=sx * w / 2, y=PY + .005, z=-.06 + i * .016), (CREAM, RED, CREAM, CREAM, SUN, CREAM, CREAM, GREEN, CREAM)[i], (.95, .8, .62, .95, .8, .62, .95, .8, .95)[i])
    for sy in (-1, 1): add(prism([(0, 0), (-.34 * sx, 0), (0, -.34 * sy)] if sx * sy > 0 else [(0, 0), (0, -.34 * sy), (-.34 * sx, 0)], .06).move(x=sx * 2.03, y=PY + .02 + sy * 1.28, z=-.095), YELLOW)
# What stands up over the edge of the page. It keeps clear of the picture, because the heroes jump into it.
for sx in (-1, 1):
    t = -sx * .38; x, z = sx * 1.74, .36; at = lambda u, y, o, dz: (x + u * math.cos(t) + dz * math.sin(t), y, z + o - u * math.sin(t) + dz * math.cos(t))
    for j in range(3):
        for k in range(4):                                               # paper people: shirt, face and hair, all on one white sheet
            u, y, i = (k - 1.5) * .20 + .06 * (j % 2) - .03, 1.29 + j * .17 + .02 * ((j + k) % 2), (j * 2 + k * 3) % 5; shirt = [(-.085, -.10), (.085, -.10), (.075, .02), (.03, .055), (-.03, .055), (-.075, .02)]
            card(shirt, *at(u, y, -.02 - j * .07, 0), (GREEN, RED, NAVY, YELLOW, TEAL)[i], turn=t, edge=.014); card(disc(.052, 9), *at(u, y + .10, -.02 - j * .07, .004), CLAY, 1.15 - .35 * (i % 2), turn=t, edge=.014)
            card([(-.053, 0), (.053, 0), (.045, .035), (0, .056), (-.045, .035)], *at(u, y + .113, -.02 - j * .07, .022), (INK, WOOD, YELLOW)[(i + j) % 3], turn=t, edge=.0001, thick=.01)
        card([(-.42, 0), (.42, 0), (.42, .30 if j == 0 else .16), (-.42, .30 if j == 0 else .16)], *at(0, .96 + (j > 0) * .13 + j * .17, .02 - j * .07, 0), (TEAL, YELLOW, GREEN)[j], turn=t)
    for k in (-1, 0, 1): card(disc(.082, 14), *at(k * .26, 1.11, .02, .03), CREAM, turn=t, edge=.0001); card(STAR if k else disc(.05, 12), *at(k * .26, 1.11, .02, .05), RED if k else NAVY, turn=t, edge=.0001, thick=.012)
card(blob([(-.30, .05, .15), (-.05, .12, .22), (.24, .06, .16)]), -1.72, 3.10, .30, CREAM, .95); card(blob([(-.24, .04, .13), (.02, .10, .19), (.24, .04, .13)]), -1.50, 3.03, .42, CREAM)
card(disc(.23, 20), 1.76, 3.16, .22, YELLOW); card(disc(.15, 18), 1.76, 3.16, .27, SUN)
for i in range(10):                                                      # rays around the paper sun
    a = i * math.tau / 10; c, s = math.cos(a), math.sin(a); add(prism([(c * .27 + s * .045, s * .27 - c * .045), (c * .38, s * .38), (c * .27 - s * .045, s * .27 + c * .045)], .02).move(x=1.76, y=3.16, z=.22), (YELLOW, RED)[i % 2])
line = lambda t: (-1.36 + 2.82 * t, 3.27 - .30 * 4 * t * (1 - t) * .55)
for i in range(16): a, b = line(i / 16), line((i + 1) / 16); L = math.hypot(b[0] - a[0], b[1] - a[1]); add(box(L + .01, .012, .012).rot("z", math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))).move(x=(a[0] + b[0]) / 2, y=(a[1] + b[1]) / 2, z=.34), CREAM)
for i in range(9): x, y = line((i + .5) / 9); card([(-.085, 0), (0, -.20), (.085, 0)], x, y, .345, (RED, YELLOW, TEAL)[i % 3], turn=.25 * math.sin(i * 2.1), edge=.012, thick=.012)
write_pack("art-popup", [("frame", np.array(v), np.array(n), np.zeros((len(v), 2)), np.array(fl), f)])
