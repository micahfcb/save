"""The artwork of world 5 in the museum: a felt picture that is stretched in an embroidery hoop.
    <venv>/bin/python art/world/artfelt.py
The picture itself (3.2 x 2.0, its middle 2.15 above the floor) is drawn by src/scene/museum/canvas.ts. It lies at z = 0.09 here,
and this script makes only what lies around it: the cloth with a blanket stitch, two rings of birch with a brass screw,
a ball of yarn with two needles in the corner, and a felt pepper that hangs on a thread. Colors are numbers, see PAINTS in src/scene/home/models.ts.
Writes public/models/world/art-felt.bin.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import ball, bevel, box, lathe, normals, prism, spline, sweep
from pack import write_pack

PEACH, RED, CREAM, BRASS, YELLOW, TEAL, OAK = 0, 3, 4, 6, 7, 12, 14
PY = 2.15; v, n, fl, f = [], [], [], []


def add(g, paint, tone=1., flat=False):
    """Collects a shape. `flat`: every face keeps its own edge."""
    smooth = None if flat else normals(g)
    for q in g.f:
        for i in range(1, len(q) - 1):
            t = [q[0], q[i], q[i + 1]]; p = g.v[t]; m = np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(m)
            if l < 1e-9: continue
            k = len(v); v.extend(p); n.extend([m / l] * 3 if flat else list(smooth[t])); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))


def ring(w, h, r, steps=7):
    """A rectangle with round corners, half sizes w and h, around the middle of the picture, against the clock."""
    out = []
    for cx, cy, a in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)):
        out += [(cx + math.cos(math.radians(a + i * 90 / steps)) * r, PY + cy + math.sin(math.radians(a + i * 90 / steps)) * r) for i in range(steps + 1)]
    return out


def hoop(w, h, r, z, thick, paint, tone):
    line = [(x, y, z) for x, y in ring(w, h, r, 6)]; add(sweep(line + line[:1], thick, 7, caps=False), paint, tone)


# The cloth behind the picture.
add(prism(ring(1.98, 1.36, .52), .05).move(z=.035), TEAL, 1.45, flat=True)
# The rings: the inner one is thin, then the cloth comes over it, and the outer one is thick.
hoop(1.955, 1.335, .50, .13, .055, OAK, .74); hoop(2.025, 1.405, .56, .125, .035, TEAL, 1.5); hoop(2.115, 1.495, .64, .15, .085, OAK, .84)
# A cord around the picture and a blanket stitch into the cloth.
for a, b in (((-1.63, -1.03), (1.63, -1.03)), ((1.63, -1.03), (1.63, 1.03)), ((1.63, 1.03), (-1.63, 1.03)), ((-1.63, 1.03), (-1.63, -1.03))):
    add(sweep([(a[0], PY + a[1], .095), (b[0], PY + b[1], .095)], .026, 5), CREAM)
    long = math.hypot(b[0] - a[0], b[1] - a[1]); k = round(long / .23); ux, uy = (b[0] - a[0]) / long, (b[1] - a[1]) / long
    for i in range(1, k): x, y = a[0] + ux * long * i / k, PY + a[1] + uy * long * i / k; add(sweep([(x, y, .09), (x + uy * .13, y - ux * .13, .085)], .018, 4), CREAM, .95)
# The clamp on top, beside the lamp of the museum: two blocks with a gap, and a brass screw with a fluted knob.
TOP, CX = PY + 1.495, 1.22
add(box(.10, .20, .16).move(x=CX, y=TOP + .02, z=.15), OAK, .35, flat=True)
for s in (-1, 1): add(bevel(box(.24, .34, .24), .03, 2).move(x=CX + s * .17, y=TOP + .06, z=.16), OAK, .95)
add(sweep([(CX - .40, TOP + .11, .18), (CX + .44, TOP + .11, .18)], .034, 10), BRASS)
knob = lathe([(0, .13), (.13, .12), (.155, .09), (.155, -.09), (.13, -.12), (0, -.13)], 28); a = np.arctan2(knob.v[:, 2], knob.v[:, 0]); knob.v[:, [0, 2]] *= (1 + .07 * np.cos(a * 7))[:, None]
add(knob.rot("z", 90).move(x=CX + .50, y=TOP + .11, z=.18), BRASS); add(lathe([(0, .03), (.07, .03), (.075, -.03), (0, -.03)], 12).rot("z", 90).move(x=CX - .40, y=TOP + .11, z=.18), YELLOW)
# A ball of yarn hangs in the lower corner, and two needles stick in it.
BX, BY, R, BZ = -1.80, PY - 1.12, .29, .38
add(ball(R * .95, 20, 12).move(x=BX, y=BY, z=BZ), PEACH, .9)
for i in range(8):
    up = 1 - (i + .5) / 8 * 2; turn = i * 2.4; axis = np.array([math.cos(turn) * math.sqrt(1 - up * up), up, math.sin(turn) * math.sqrt(1 - up * up)]); p = np.cross(axis, (.3, 1, .2)); p /= np.linalg.norm(p); q = np.cross(axis, p)
    for o in (-.075, 0, .075): c = math.sqrt(R * R - o * o); add(sweep([tuple(np.array((BX, BY, BZ)) + axis * o + (p * math.cos(k) + q * math.sin(k)) * c) for k in np.linspace(0, math.tau, 15)], .036, 4, caps=False), PEACH, 1.0 + .1 * (i % 3))
for x, turn in ((-.10, 24), (.10, -30)):
    r = math.radians(turn); dx, dy = -math.sin(r), math.cos(r); a, b = (BX - dx * .45, BY - dy * .30, .40 + x * .5), (BX + dx * .74, BY + dy * .74, .40 + x * .5); add(sweep([a, b], .020, 7), CREAM, .95); add(ball(.060, 12, 8).move(x=b[0], y=b[1], z=b[2]), RED if x < 0 else TEAL, 1.2)
add(sweep(spline([(BX + .2, BY - .18, .46), (BX + .52, BY - .30, .36), (BX + .86, BY - .24, .28), (BX + 1.10, BY - .42, .27), (BX + 1.05, BY - .66, .25)], 22), .026, 6), PEACH, 1.1)
# The pepper of the fight, small, on a thread from the lower ring.
PX, LOW = 1.42, PY - 1.495
add(sweep([(PX, LOW + .04, .24), (PX, LOW - .20, .25)], .012, 5), CREAM)
line = [(PX + .10 * math.sin(k * 3) * .5, LOW - .24 - .46 * k, .25 + .02 * k) for k in np.linspace(0, 1, 14)]; line = [(x - .16 * k ** 3, y, z) for (x, y, z), k in zip(line, np.linspace(0, 1, 14))]
add(sweep(line, [max(.006, .115 * min(1, k * 7) ** .4 * max(0, 1 - k ** 1.7) ** .75) if k else .05 for k in np.linspace(0, 1, 14)], 12), RED, 1.1)
add(lathe([(0, .05), (.05, .035), (.12, -.045), (.10, -.05), (0, 0)], 10).move(x=PX, y=LOW - .235, z=.25), TEAL, .8); add(sweep([(PX, LOW - .20, .25), (PX + .01, LOW - .13, .25)], .026, 6), TEAL, .8)
add(bevel(box(1.1, .24, .055), .02, 1).move(y=.42, z=.02), BRASS, flat=True)                         # the label
write_pack("art-felt", [("frame", np.array(v), np.array(n), np.zeros((len(v), 2)), np.array(fl), f)]); print("triangles", len(f))
