"""The clay museum: wall, floor, picture frame, cloth, lamp, rope, bench.
    <venv>/bin/python art/world/museum.py <folder for pictures> [clay|bake|mesh]
Same rules as home.py: the front looks along +z, one relief picture, the color is a number in the flags (PAINTS in src/scene/home/models.ts).
One bay of the wall is 4.4 wide and holds one artwork. The picture is 3.2 x 2.0, its middle is 2.15 above the floor.
"""
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib")); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
from geo import *
from studio import Studio, say
from hands import *

OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/museum"; MODE = sys.argv[2] if len(sys.argv) > 2 else "bake"
S = Studio("world/museum", 1024, ao=.08); S.clay = True; place = placer(S); rng = np.random.RandomState(6)
RED, CREAM, WOOD, BRASS, GOLD, GLASS, NAVY, WALL, WAINS, PLANK = 3, 4, 5, 6, 7, 9, 11, 12, 13, 14
clay_surfaces({"wall": ("#4f7f86", WALL), "wains": ("#2f4f63", WAINS), "plank": ("#8a5a38", PLANK), "trim": ("#e2c79a", CREAM), "cloth": ("#e8d9c4", CREAM), "red": ("#b8402f", RED), "brass": ("#d49a3a", BRASS), "gold": ("#e0a63c", GOLD, 1.0), "glass": ("#ffd070", GLASS, 0, 1.0)})
W, PW, PH, PY = 4.4, 3.2, 2.0, 2.15


def bay():
    S.model("bay", (0, 0, 0)); S.corners["bay"] = (1.2, 0.0)
    place(dents(rbox(W, 3.3, .3, .02, .06), .035, .55, 26, 1, .32).move(y=2.55, z=-.15), bevel(box(W, 3.3, .3), .01, 1).move(y=2.55, z=-.15), "wall", 1.0, dens=.55, cage=.09)
    for i in range(4):                                                      # panels below, each pressed out of its own slab
        x = -W / 2 + W / 8 + i * W / 4; place(dents(rbox(W / 4 - .04, .92, .16, .06, .03), .022, 1.6, 5, 20 + i, .15).move(x=x, y=.62, z=.02), bevel(box(W / 4 - .05, .91, .15), .05, 1).move(x=x, y=.62, z=.02), "wains", rng.uniform(.85, 1), dens=.7)
    for y, r, z in ((.10, .13, .06), (1.14, .075, .08), (4.12, .13, .06)):     # rolled mouldings
        pts = [(-W / 2, y, z), (-W / 4, y + .008, z), (0, y - .006, z + .005), (W / 4, y + .005, z), (W / 2, y, z)]; g = dents(sweep(spline(pts, 90), r, 18), r * .08, 2.2, 7, int(y * 10), .1); place(g, sweep(spline(pts, 5), r, 8), "trim", .62, dens=.7)
    place(bevel(box(W, 1.4, .3), .01, 1).move(y=4.9, z=-.15), bevel(box(W, 1.4, .3), .01, 1).move(y=4.9, z=-.15), "wains", .7, dens=.3)


def floor():
    S.model("floor", (0, 0, 14)); S.corners["floor"] = (.4, None); n = 5
    for i in range(n):
        x = -W / 2 + W / n * (i + .5); cuts = [0, 1.7 + .8 * ((i * 37) % 10) / 10, 4.2 + .7 * ((i * 53) % 10) / 10, 6.6]
        for a, b in zip(cuts, cuts[1:]): place(dents(rbox(W / n - .022, .16, b - a - .022, .035, .045), .014, 1.1, 5, i * 7 + int(b), .16).move(x=x, y=-.08, z=(a + b) / 2), bevel(box(W / n - .024, .158, b - a - .024), .03, 1).move(x=x, y=-.08, z=(a + b) / 2), "plank", rng.uniform(.68, 1.0), dens=.62)


def frame():
    """A gilded frame: four mitred sides with leaves, pearls and a rolled inner lip. The opening is 3.2 x 2.0."""
    S.model("frame", (0, 0, 28)); S.corners["frame"] = (.5, None); prof = [(0, .02), (.05, .10), (.09, .10), (.14, .055), (.24, .13), (.33, .20), (.40, .17), (.43, .06), (.43, -.02)]
    for k, (long, turn_) in enumerate(((PW, 0), (PH, 90), (PW, 180), (PH, 270))):
        off = (PH if k % 2 == 0 else PW) / 2
        def side(nx, rows):
            v = [(x * (long / 2 + w), -off - w, h) for w, h in rows for x in np.linspace(-1, 1, nx)]; m = len(rows)
            return Geo(v, [(i * nx + j, i * nx + j + 1, (i + 1) * nx + j + 1, (i + 1) * nx + j)[::-1] for i in range(m - 1) for j in range(nx - 1)])
        d = resample(np.array([(0, a, b) for a, b in prof]), 70)[:, 1:]; hi_ = side(int(long / .012), d); lo_ = side(2, prof); n = normals(hi_); w = -off - hi_.v[:, 1]; x = hi_.v[:, 0]; edge = long / 2 + w - np.abs(x)
        a = .020 * np.sqrt(np.maximum(0, 1 - ((np.mod(x, .1) / .1 - .5) ** 2 * 9 + ((w - .07) / .03) ** 2)))
        u = np.mod(x + long, .4) / .4 - .5; t = (w - .15) / .19; lobe = .42 * np.sin(np.clip(t, 0, 1) * math.pi) ** .6 * (1 + .2 * np.sin(t * 26)); a += .045 * smoothstep(0, .12, lobe - np.abs(u)) * (1 + .5 * np.exp(-(u / .05) ** 2)) * (t > 0) * (t < 1) * smoothstep(.02, .3, edge)
        a += .010 * smoothstep(.35, .37, w) * np.sin(x * 40 + w * 60) + .006 * fbm(hi_.v, 6, 3, k)
        if n[:, 2].mean() < 0: n = -n; hi_ = hi_.flip(); lo_ = lo_.flip()
        r = lambda q: q.rot("z", turn_).move(y=PY, z=.06); place(r(Geo(hi_.v + n * a[:, None], hi_.f)), r(lo_), "gold", 1.0, cage=.08)
    for sx in (-1, 1):                                                       # shells on the corners
        for sy in (-1, 1):
            lumps = [ico(.12, 3).scale(1, 1, .6)] + [sweep(spline([(0, 0, 0), (sx * math.cos(b) * .16, sy * math.sin(b) * .16, .06), (sx * math.cos(b) * .29, sy * math.sin(b) * .29, .01)], 10), np.linspace(.045, .06, 10), 10) for b in np.radians([15, 45, 75, -15, 105])]
            whole = dents(melt(lumps, .012, 3), .004, 5, 5, 9, .05).move(x=sx * (PW / 2 + .16), y=PY + sy * (PH / 2 + .16), z=.24); place(whole, reduce(whole, 260), "gold", 1.0, cage=.03)
    place(dents(rbox(1.1, .24, .06, .025, .015), .004, 4, 4, 5, .06).move(y=.50, z=.13), bevel(box(1.09, .235, .055), .02, 1).move(y=.50, z=.13), "brass", 1.0)      # the label


def cloth():
    """A linen sheet that hides an artwork. It hangs over the top edge in folds."""
    S.model("cloth", (0, 0, 40)); S.corners["cloth"] = (.6, None)
    def sheet(nx, ny):
        X, Y = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(0, 1, ny) ** (1.8 if ny < 20 else 1)); x = X.ravel() * (PW / 2 + .56); t = Y.ravel(); y = PY + PH / 2 + .58 - t * (PH + 1.16 + .10 * np.sin(x * 2.3 + .6) + .16 * np.abs(X.ravel()) ** 3)
        pin = np.minimum(np.abs(x + 1.45), np.abs(x - 1.45)); fold = np.sin(x * 7.5 + 1.4 * np.sin(t * 2.2) + .7 * np.sin(x * 2)) * (.05 + .15 * t) + np.sin(x * 15 + t * 3 + 1) * .035 * t - .13 * np.exp(-((x * .5) ** 2)) * np.sin(np.clip(t * 1.15, 0, 1) * math.pi) + .05 * np.exp(-(pin / .3) ** 2) * (1 - t)
        z = .62 + fold * smoothstep(0, .22, t) - .50 * np.exp(-(t / .028) ** 2) + .05 * t; return Geo(np.stack([x, y, z], 1), [(j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1) for j in range(ny - 1) for i in range(nx - 1)])
    g = sheet(300, 230); lo_ = sheet(41, 14)
    if normals(g)[:, 2].mean() < 0: g, lo_ = g.flip(), lo_.flip()
    hi_ = push(g, .010 * fbm(g.v, 3, 3, 4) + .0035 * np.sin(g.v[:, 0] * 260) * np.sin(g.v[:, 1] * 260)); S.hi(hi_, "cloth"); S.lo(lo_, "cloth", cage=.07, bone=.8, like=g)


def things():
    S.model("lamp", (0, 0, 52)); S.corners["lamp"] = (.4, None)                       # a brass arm that bows over the picture
    pts = [(0, 3.86, 0), (0, 4.02, .25), (0, 3.98, .62), (0, 3.82, .80)]; place(coil(pts, .035, 3, 10, 14), coil_low(pts, .035, 6, 6), "brass"); base = [(0, 0), (.13, 0), (.13, .03), (.05, .06), (0, .06)]; place(dents(lathe(base, 24), .004, 5, 2, 1, .05).rot("x", 90).move(y=3.86), lathe(base, 16).rot("x", 90).move(y=3.86), "brass")
    pts = [(-.62, 3.80, .82), (0, 3.815, .83), (.62, 3.80, .82)]; place(coil(pts, .085, 4, 14, 18), coil_low(pts, .085, 5, 8), "brass"); pts = [(-.52, 3.735, .80), (0, 3.745, .805), (.52, 3.735, .80)]; place(coil(pts, .045, 5, 10, 12), coil_low(pts, .045, 3, 6), "glass", dens=.5)
    S.model("post", (0, 0, 60)); S.corners["post"] = (.5, 0.0); q = [(0, 0), (.19, 0), (.19, .05), (.06, .10), (.035, .16), (.033, .80), (.06, .84), (.05, .88), (.085, .95), (.0, 1.03)]
    place(dents(lathe(fillet(q, .02, 4), 30), .006, 4, 6, 7, .05), lathe([q[i] for i in (1, 2, 3, 4, 5, 6, 8, 9)], 9), "brass")
    S.model("rope", (0, 0, 66)); S.corners["rope"] = (.5, 0.0); pts = [(-1.1, .84, 0), (-.6, .60, .02), (0, .51, .03), (.6, .60, .02), (1.1, .84, 0)]; g = sweep(spline(pts, 200), .043, 24); m = len(g.v); around = np.arctan2(g.v[:, 2], g.v[:, 1] - np.interp(g.v[:, 0], [p[0] for p in pts], [p[1] for p in pts]))
    place(push(g, .010 * np.sin(around * 3 + g.v[:, 0] * 27)), sweep(spline(pts, 11), .045, 7), "red")
    S.model("bench", (0, 0, 72)); S.corners["bench"] = (.6, 0.0); place(dents(rbox(1.7, .16, .55, .07, .03), .014, 2, 7, 3, .12).move(y=.46), bevel(box(1.69, .155, .54), .055, 1).move(y=.46), "red", dens=.8)
    for sx in (-1, 1): place(dents(rbox(.14, .40, .44, .05, .025), .010, 2, 4, 5 + sx, .1).move(x=sx * .62, y=.20), bevel(box(.135, .40, .43), .04, 1).move(x=sx * .62, y=.20), "plank", .9, dens=.7)


bay(); floor(); frame(); cloth(); things(); say(S.triangles()); S.heavy(8)
if not os.environ.get("BAKE_JOB") and MODE == "clay":
    S.picture(f"{OUT}/museum-parts.png", [(-10, 6, (0, 2.2, 0), 5), (0, 5, (0, 2.1, 28), 4.6), (10, 5, (0, 2.1, 40), 4.6), (20, 14, (0, .5, 72), 3)]); sys.exit()
if MODE == "bake": S.bake(up=2)
S.write(quality=(76, 78), low=(76, 84))
