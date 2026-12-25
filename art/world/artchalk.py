"""The artwork of world 7 in the museum: a school slate with a wooden frame, drawn all around with chalk.
    <venv>/bin/python art/world/artchalk.py
The picture itself (3.2 x 2.0, its middle 2.15 above the floor) is drawn by src/scene/museum. It lies at z = 0.09 here, and this script
makes only what lies around it: the slate with chalk doodles, a frame of four beams with pegs, a tray with sticks of chalk and a felt
eraser, and a sponge on a string. Colors are numbers, see PAINTS in src/scene/home/models.ts.
Writes public/models/world/art-chalk.bin.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import ball, bevel, box, lathe, normals, spline, sweep
from pack import write_pack

PEACH, PLUM, CREAM, BROWN, BRASS, TEAL, BLUE, OAK, INK = 0, 1, 4, 5, 6, 12, 13, 14, 15
PY = 2.15; v, n, fl, f = [], [], [], []; random.seed(7)


def add(g, paint, tone=1., flat=False):
    """Collects a shape. `flat`: every face keeps its own edge."""
    smooth = None if flat else normals(g)
    for q in g.f:
        for i in range(1, len(q) - 1):
            t = [q[0], q[i], q[i + 1]]; p = g.v[t]; m = np.cross(p[1] - p[0], p[2] - p[0]); l = np.linalg.norm(m)
            if l < 1e-9: continue
            k = len(v); v.extend(p); n.extend([m / l] * 3 if flat else list(smooth[t])); fl.extend([(0, 0, tone, paint / 15)] * 3); f.append((k, k + 1, k + 2))


def chalk(line, paint=CREAM, thick=.017, tone=1.):
    """A line on the slate, flat like chalk."""
    g = sweep([(x + random.uniform(-.004, .004), PY + y + random.uniform(-.004, .004), .078) for x, y in line], thick, 5); g.v[:, 2] = .078 + (g.v[:, 2] - .078) * .5; add(g, paint, tone)


def star(x, y, r, paint): chalk([(x + math.sin(i * math.tau * .4) * r, y + math.cos(i * math.tau * .4) * r) for i in range(6)], paint)
def spiral(x, y, r, paint): chalk([(x + math.cos(k * 13) * r * k, y + math.sin(k * 13) * r * k) for k in np.linspace(.08, 1, 26)], paint)
def zigzag(x, y, long, paint, up=False): chalk([((x + (i % 2 - .5) * .10, y + (i / 8 - .5) * long) if up else (x + (i / 8 - .5) * long, y + (i % 2 - .5) * .10)) for i in range(9)], paint)
def flower(x, y, r, paint):
    for i in range(5): a = i * math.tau / 5; chalk([(x + math.cos(a) * r * .62 + math.cos(k) * r * .36, y + math.sin(a) * r * .62 + math.sin(k) * r * .36) for k in np.linspace(0, math.tau, 9)], paint, .014)


def stick(x, y, z, long, thick, turn, paint, tone=1.): add(lathe([(0, long / 2), (thick * .8, long / 2 - .008), (thick, long / 2 - .03), (thick * .97, -long / 2 + .02), (thick * .85, -long / 2), (0, -long / 2)], 12).rot("z", 90 + turn).move(x=x, y=y, z=z), paint, tone)


# The slate, and a double chalk line around the picture.
W, H = 2.02, 1.30
add(bevel(box(W * 2, H * 2, .10), .03, 1).move(y=PY, z=.02), TEAL, .30, flat=True)
for k in (.055, .10): w, h = 1.6 + k, 1.0 + k; chalk([(-w, -h), (0, -h - .008), (w, -h), (w + .006, 0), (w, h), (0, h + .008), (-w, h), (-w - .006, 0), (-w, -h)], CREAM if k < .08 else PEACH, .016)
# Doodles fill the band between the picture and the frame.
for i, x in enumerate(np.linspace(-1.55, 1.55, 9)):
    for y, k in ((1.18, i), (-1.18, i + 2)): (star, spiral, flower, lambda a, b, r, p: zigzag(a, b, .26, p))[k % 4](x, y, .07, (CREAM, PEACH, TEAL, CREAM)[(k * 3) % 4])
for i, y in enumerate(np.linspace(-.9, .9, 6)):
    for x, k in ((-1.86, i), (1.86, i + 1)): (star, flower, spiral, lambda a, b, r, p: zigzag(a, b, .24, p, True))[k % 4](x, y, .09, (PEACH, CREAM, TEAL)[k % 3])
# Four beams that cross at the corners, each held by two wooden pegs.
for s in (-1, 1):
    add(bevel(box(4.62, .24, .20), .035, 2).move(y=PY + s * 1.37, z=.10), OAK, .72); add(bevel(box(.24, 3.10, .20), .035, 2).move(x=s * 2.12, y=PY, z=.13), OAK, .80)
    for q in (-1, 1):
        for d in (-.055, .055): add(lathe([(0, .02), (.026, .015), (.032, -.02)], 10).rot("x", 90).move(x=s * 2.12 + d, y=PY + q * 1.37 + d * s * q, z=.24), BROWN, .8)
# The tray below, with chalks, a stump, and an eraser with a felt side.
LOW = PY - 1.46
add(bevel(box(3.5, .07, .42), .02, 2).move(y=LOW, z=.24), OAK, .85); add(bevel(box(3.5, .11, .06), .02, 2).move(y=LOW + .05, z=.45), OAK, 1.)
for x in (-1.45, 1.45): add(bevel(box(.12, .14, .26), .02, 1).move(x=x, y=LOW - .06, z=.14), BROWN, .9)
for x, long, turn, paint, tone in ((-1.35, .50, 3, CREAM, 1.), (-.78, .42, -4, PEACH, 1.), (-.30, .34, 5, TEAL, 1.), (.14, .46, -2, CREAM, .92), (.56, .20, 8, PEACH, 1.)): stick(x, LOW + .10, .28 + random.uniform(-.03, .05), long, .062, turn, paint, tone)
add(bevel(box(.56, .11, .22), .025, 2).move(x=1.22, y=LOW + .09, z=.27), INK, 1.); add(bevel(box(.56, .13, .20), .03, 2).move(x=1.22, y=LOW + .20, z=.27), OAK, .8)
# A sponge hangs on a string from the corner.
SX, SY = 2.42, PY - .10
add(sweep(spline([(2.16, PY + 1.37, .26), (2.34, PY + 1.15, .27), (SX, PY + .55, .26), (SX, SY + .20, .26)], 14), .014, 5), CREAM); add(lathe([(0, .04), (.04, .03), (.045, -.02), (0, -.03)], 10).rot("x", 90).move(x=2.16, y=PY + 1.37, z=.26), BRASS)
s = bevel(box(.30, .42, .17), .06, 3); s.v += np.array([[math.sin(p[1] * 21 + p[2] * 9), math.sin(p[0] * 23), math.sin(p[0] * 17 + p[1] * 15)] for p in s.v]) * .010; add(s.move(x=SX, y=SY, z=.26), TEAL, 1.)
for i in range(16): add(ball(random.uniform(.012, .026), 6, 4, .5).rot("x", 90).move(x=SX + random.uniform(-.11, .11), y=SY + random.uniform(-.16, .16), z=.345), BLUE, .7)
add(bevel(box(1.1, .24, .055), .02, 1).move(y=.42, z=.02), BRASS, flat=True)                         # the label
write_pack("art-chalk", [("frame", np.array(v), np.array(n), np.zeros((len(v), 2)), np.array(fl), f)]); print("triangles", len(f))
