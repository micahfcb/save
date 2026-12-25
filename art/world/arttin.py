"""The artwork of world 4 in the museum: an open cardboard box that hangs on the wall, with a town inside.
    <venv>/bin/python art/world/arttin.py
The picture itself (3.2 x 2.0, its middle 2.15 above the floor) is drawn by src/scene/museum/canvas.ts. It lies at z = 0.09 here,
and this script makes only what lies around it: the walls of the box, with waves in the cut, its four open flaps, tape and stamps,
corners of tin, a key to wind it up, and a small volcano of card on top. Colors are numbers, see PAINTS in src/scene/home/models.ts.
Writes public/models/world/art-tin.bin.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import bevel, box, lathe, normals, prism, spline, sweep
from pack import write_pack

RED, CREAM, WOOD, BRASS, YELLOW, KRAFT, NAVY, OAK = 3, 4, 5, 6, 7, 10, 11, 14
PY = 2.15; v, n, fl, f = [], [], [], []


def add(g, paint, tone=1., flat=True):
    """Every face gets its own points, so that cut card keeps sharp edges."""
    for q in g.f:
        for i in range(1, len(q) - 1):
            p = g.v[[q[0], q[i], q[i + 1]]]; m = np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(m)
            if l < 1e-9: continue
            k = len(v); v.extend(p); n.extend([m / l] * 3 if flat else list(normals(g)[[q[0], q[i], q[i + 1]]])); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))


def waves(a, b, deep, place, step=.085):
    """The cut through the card from a to b along x: a dark gap and a light zigzag in it. `place` turns and moves it."""
    add(place(box(b - a, deep, .006).move(x=(a + b) / 2)), WOOD, .45); k = max(2, round((b - a) / step))
    for i in range(k):
        x0, x1 = a + (b - a) * i / k, a + (b - a) * (i + 1) / k; s = 1 if i % 2 else -1; L = math.hypot(x1 - x0, deep * .8)
        add(place(box(L, .016, .010).rot("z", s * math.degrees(math.atan2(deep * .8, x1 - x0))).move(x=(x0 + x1) / 2, z=.004)), CREAM, .80)


# The box: four walls of double card. Their front edge shows the waves.
W, H, T, DEEP = 3.30, 2.10, .10, .40
add(box(W + .1, H + .1, .05).move(y=PY, z=.0), OAK, .5)
for s in (-1, 1):
    add(box(W + 2 * T, T, DEEP).move(y=PY + s * (H + T) / 2, z=DEEP / 2), OAK, .92); add(box(T, H, DEEP).move(x=s * (W + T) / 2, y=PY, z=DEEP / 2), OAK, .85)
    waves(-W / 2 - T, W / 2 + T, T * .7, lambda g, s=s: g.move(y=PY + s * (H + T) / 2, z=DEEP + .003)); waves(-H / 2, H / 2, T * .7, lambda g, s=s: g.rot("z", 90).move(x=s * (W + T) / 2, y=PY, z=DEEP + .003))
# The flaps stand open. Each one leans back a little differently, as if somebody had just looked inside.
def flap(long, high, turn, lean, x, y, tone):
    place = lambda g: g.rot("x", lean).rot("z", turn).move(x=x, y=y, z=DEEP - .03); k = long / 2
    add(place(prism([(-k, 0), (k, 0), (k - .10, high), (-k + .10, high)], .055)), OAK, tone)
    return place
top = flap(W + .1, .56, 0, -34, 0, PY + H / 2 + T, 1.); low = flap(W + .1, .50, 180, -28, 0, PY - H / 2 - T, .82)
left = flap(H + .1, .50, 90, -30, -W / 2 - T, PY, .95); right = flap(H + .1, .50, -90, -38, W / 2 + T, PY, .9)
# Paper on the flaps: tape over the middle, and the stamps of a parcel: this side up.
for place, high in ((top, .56), (low, .50)): add(place(box(.30, high * .98, .008).move(y=high / 2, z=.036)), CREAM, .80)
def arrows(place, x, y, turn):
    p = lambda g, z: place(g.rot("z", turn).move(x=x, y=y, z=.030 + z)); add(p(box(.34, .34, .010), .004), CREAM); add(p(box(.30, .30, .010), .007), NAVY); add(p(box(.26, .26, .010), .010), CREAM)
    for s in (-1, 1): add(p(prism([(-.045, 0), (.045, 0), (0, .075)], .010).move(x=s * .06, y=.02), .015), NAVY); add(p(box(.03, .11, .010).move(x=s * .06, y=-.035), .015), NAVY)
arrows(top, -1.15, .27, -4); arrows(left, .55, .25, -90); arrows(right, .62, .25, 94)
# Corners of pressed tin with round rivets.
for sx in (-1, 1):
    for sy in (-1, 1):
        x, y = sx * (W / 2 + T / 2), PY + sy * (H / 2 + T / 2); add(bevel(box(.36, T + .05, .03), .012, 1).move(x=x - sx * .12, y=y, z=DEEP + .02), BRASS, flat=False); add(bevel(box(T + .05, .36, .03), .012, 1).move(x=x, y=y - sy * .12, z=DEEP + .02), BRASS, flat=False)
        for dx, dy in ((0, 0), (-.22, 0), (0, -.22)): add(lathe([(0, .025), (.022, .018), (.032, 0)], 10).rot("x", 90).move(x=x + sx * dx, y=y + sy * dy, z=DEEP + .035), YELLOW, flat=False)
# The key at the right side: it winds up what lives in there.
KX, KY = W / 2 + T + .05, PY - .42; add(sweep([(KX - .1, KY, .20), (KX + .34, KY, .20)], .035, 10), BRASS, .9, flat=False)
for s in (-1, 1): add(sweep([(KX + .42 + .13 * math.cos(a), KY + s * .15 + .13 * math.sin(a), .20) for a in np.linspace(0, math.tau, 17)], .036, 8, caps=False), BRASS, flat=False)
# The volcano: rings of card glued on each other, on the upper wall of the box, with lava of shiny paper.
VX, VY, R = 1.02, PY + H / 2 + T, (.42, .36, .30, .235, .17, .115)
for i, r in enumerate(R):
    ring = [(r * (1 + .05 * math.sin(3 * a + i)) * math.cos(a), r * .55 * (1 + .05 * math.sin(3 * a + i)) * math.sin(a)) for a in np.arange(20) * math.tau / 20]
    add(prism(ring, .062).rot("x", -90).move(x=VX, y=VY + .035 + i * .075, z=.24), (KRAFT, NAVY)[i % 2], (.8, 1.)[i % 2]); add(prism([(x * .97, z * .97) for x, z in ring], .016).rot("x", -90).move(x=VX, y=VY + .072 + i * .075, z=.24), CREAM, .8)
for turn, end in ((0, 0), (-52, 2), (48, 3)):
    a = math.radians(turn); line = [(VX, VY + .50, .24)] + [(VX + math.sin(a) * (R[i] + .012), VY + .075 * (i + 1) + .012, .24 + math.cos(a) * (R[i] * .55 + .012)) for i in range(5, end - 1, -1)] + ([(VX, VY + .02, .24 + R[0] * .55 + .03)] if end == 0 else [])
    add(sweep(spline(line, 16), [.05 - .012 * abs(math.sin(i * .9)) for i in range(16)], 8), RED, 1.15, flat=False); add(sweep(spline([(x + math.sin(a) * .016, y + .012, z + .022) for x, y, z in line], 16), .028, 6), YELLOW, flat=False)
for x, y, r in ((.0, .62, .10), (.09, .74, .13), (-.05, .85, .10)): add(lathe([(0, r), (r * .7, r * .7), (r, 0), (r * .7, -r * .7), (0, -r)], 10).move(x=VX + x, y=VY + y, z=.24), CREAM, .93, flat=False)
add(bevel(box(1.1, .24, .055), .02, 1).move(y=.50, z=.02), BRASS)                                   # the label
write_pack("art-tin", [("frame", np.array(v), np.array(n), np.zeros((len(v), 2)), np.array(fl), f)])
