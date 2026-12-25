"""World 2: a printed comic page that lies flat like a town. Draws the page and what is printed on the things, and builds the shapes.
    <venv>/bin/python art/world/comic.py
Everything is an own design: nine panels with a mood each, and not one readable word.

Game axes: x right, y up, z toward the viewer. On the page, up in a picture is -z. The front of a model looks along +z.
Writes public/models/world/comic-page.webp (the ground), comic-things.webp (doors, bubbles, standing pages) and comic.bin (shapes).
The layout is src/worlds/comic.ts. If something moves there, change WALLS, HINGES and ROUND here too.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
import bpy
from geo import Geo, noise, resample, smoothstep, spline, sweep
from ink import Sheet, blob, star
from pack import write_pack
from studio import say

TAU = math.tau; rng = np.random.RandomState(12)
# Toward the lamp: front right. The same numbers are KEY in src/scene/worlds/comic/index.ts.
AROUND, HIGH = .86, .60; KEY = np.array([math.sin(AROUND) * math.cos(HIGH), math.sin(HIGH), math.cos(AROUND) * math.cos(HIGH)])
SIDE, HALF = 50., 25.


# ------------------------------------------------------------------ the page

WALLS = [(-13.2, -4, 6, .6, 0, 1.7), (13.2, -4, 6, .6, 0, 1.7), (-14, 5, 5, .6, 0, 1.7), (14, 5, 5, .6, 0, 1.7), (-5.4, 10.6, 4, .6, 90, 1.7), (5.4, 10.6, 4, .6, 90, 1.7)]
HINGES = [(-9.8, -4), (9.8, -4), (-11, 5), (11, 5)]
ROUND = [("burst", 0, 0, 0), ("bubble0", -15, -9.5, .4), ("bubble1", 15, 11, -.5)]
JAIL = (0, -17, 8.6, 5.6, 0, 6.2)
# x0, z0, x1, z1. The paper between them is 2.4 m wide, and the walls stand in its middle.
PANELS = {"city": (-23.6, -23.6, -11, -5.2), "rays": (-8.6, -23.6, 8.6, -5.2), "sea": (11, -23.6, 23.6, -5.2), "sunset": (-23.6, -2.8, -12.2, 3.8), "burst": (-9.8, -2.8, 9.8, 3.8),
          "jungle": (12.2, -2.8, 23.6, 3.8), "space": (-23.6, 6.2, -6.6, 23.6), "clouds": (-4.2, 6.2, 4.2, 23.6), "gears": (6.6, 6.2, 23.6, 23.6)}


def hand(points, amount=.05, step=.5):
    """The line of a hand: never quite straight."""
    p = np.vstack([points, points[:1]]); n = max(8, int(np.linalg.norm(np.diff(p, axis=0), axis=1).sum() / step)); q = resample(p, n)[:-1]; o = np.c_[q, np.zeros(len(q))]
    return q + np.stack([noise(o + 3.1, .9, 5), noise(o + 9.7, .9, 6)], 1) * amount


def focus(P, c, x0, z0, x1, z1, count, long, wide):
    """Speed lines: thin black wedges that run in from the edge and point at c."""
    for _ in range(count):
        t = rng.uniform(0, 2 * (x1 - x0 + z1 - z0)); a, b = x1 - x0, z1 - z0; e = np.array([x0 + t, z0] if t < a else [x1, z0 + t - a] if t < a + b else [x1 - (t - a - b), z1] if t < 2 * a + b else [x0, z1 - (t - 2 * a - b)])
        d = np.array(c) - e; l = np.linalg.norm(d); d /= l; k = min(l * .62, long * rng.uniform(.45, 1.15)); P.stroke("ink", [e - d * .3, e + d * k], (wide * rng.uniform(.5, 1.5), 0), smooth=False)


def city(P, x0, z0, x1, z1):
    P.disc("plate", (-20.2, -20.6), 1.9); at = x0 - .2
    while at < x1:                                                # roofs far away, black, with lit windows
        w = rng.uniform(1.3, 2.5); top = rng.uniform(-21.0, -17.6); foot = -15.6 + rng.uniform(-.15, .15); P.fill("ink", hand([(at, foot), (at, top), (at + w * rng.uniform(.3, .7), top - rng.uniform(0, .6)), (at + w, top), (at + w, foot)], .06))
        for i in range(int(w / .5)):
            for j in range(int((foot - top) / .75)):
                if rng.rand() < .42: x, z = at + .22 + i * .5, top + .35 + j * .75; q = [(x, z), (x + .26, z), (x + .26, z + .40), (x, z + .40)]; P.fill("ink", q, cut=True); P.fill("plate", q)
        at += w + rng.uniform(-.1, .12)
    for _ in range(9): x, z = rng.uniform(x0, x1), rng.uniform(-14, -7); P.stroke("ink", [(x, z), (x - .8, z + 2.2)], (0, .07, 0), smooth=False)       # rain
    P.dots_where(lambda X, Z: .62 * smoothstep(-9.5, -16, Z), (x0, z0), (x1, z1)); P.dots_where(lambda X, Z: .5 * smoothstep(x0 + 3.5, x0, X + (Z + 14) * .1), (x0, z0), (x1, z1))


def rays(P, x0, z0, x1, z1):
    c = np.array([0., -15.])
    for i in range(18): a = (i + .5) / 18 * TAU; w = .085 * (1 + .5 * (i % 3 == 0)); P.fill("plate", [c, c + 30 * np.array([math.sin(a - w), math.cos(a - w)]), c + 30 * np.array([math.sin(a + w), math.cos(a + w)])])
    focus(P, c, x0, z0, x1, z1, 46, 4.2, .34); P.dots_where(lambda X, Z: .52 * smoothstep(6.0, 12.5, np.hypot(X, Z + 15)), (x0, z0), (x1, z1))


def sea(P, x0, z0, x1, z1):
    for k, z in enumerate((-20.4, -17.0, -13.2, -9.0)):
        s = 1 + k * .16; x = x0 - rng.uniform(0, 3)
        while x < x1 + 1:                                         # a crest that curls over, with foam under its lip
            w = 3.6 * s; P.fill("plate", spline(np.array([(x + .5 * s, z + .20, 0), (x + 1.5 * s, z - .95 * s, 0), (x + 2.5 * s, z - 1.05 * s, 0), (x + 2.9 * s, z - .35 * s, 0), (x + 2.3 * s, z - .62 * s, 0), (x + 1.6 * s, z - .2 * s, 0), (x + .5 * s, z + .20, 0)], float), 40)[:, :2])
            P.stroke("ink", [(x - .2, z + .45), (x + .8 * s, z - .35 * s), (x + 1.7 * s, z - 1.18 * s), (x + 2.75 * s, z - 1.0 * s), (x + 2.95 * s, z - .25 * s), (x + 2.45 * s, z - .1 * s)], (.02, .16 * s, .34 * s, .22 * s, .16 * s, 0), n=36)
            P.stroke("ink", [(x + 1.6 * s, z - .10 * s), (x + 2.4 * s, z + .30 * s), (x + 3.7 * s, z + .35 * s)], (0, .15 * s, .02)); P.stroke("ink", [(x + .9 * s, z + .30), (x + 1.7 * s, z + .60 * s), (x + 2.6 * s, z + .72 * s)], (0, .10 * s, 0)); x += w * 1.03
    P.dots_where(lambda X, Z: .55 * smoothstep(.25, .9, np.mod((Z + 23.4) / 3.7, 1)), (x0, z0), (x1, z1))


def sunset(P, x0, z0, x1, z1):
    P.disc("plate", (-18.6, .9), 2.5); land = [(x0 - 1, z0 - 1), (x1 + 1, z0 - 1), (x1 + 1, -2.0), (-13.6, -1.3), (-15.4, -2.1), (-17, -1.1), (-19, -1.9), (-21, -.7), (x0 - 1, -1.4)]; P.fill("ink", hand(land, .10, .4))
    for i in range(7): z = .1 + i * .46; w = 2.6 - .10 * i; P.stroke("plate", [(-18.6 - w, z + .5), (-18.6 + w, z + .5)], (0, .055 + .03 * i, 0), cut=True, smooth=False)
    for i in range(12): x, z = rng.uniform(x0, x1 - 2), rng.uniform(-.3, 3.6); P.stroke("ink", [(x, z), (x + rng.uniform(1.4, 3.6), z)], (0, rng.uniform(.05, .13), 0), smooth=False)
    P.dots_where(lambda X, Z: .5 * smoothstep(.8, 4, Z), (x0, z0), (x1, z1))


def burst(P, x0, z0, x1, z1):
    P.fill("plate", star((0, .4), 6.4, 3.7, 15, .1, .55, rng, .60)); focus(P, (0, .4), x0, z0, x1, z1, 64, 3.6, .36)
    P.dots_where(lambda X, Z: .55 * smoothstep(5.2, 10.5, np.hypot(X, (Z - .4) * 1.7)), (x0, z0), (x1, z1)); P.dots_where(lambda X, Z: .5 * smoothstep(3.6, 2.0, np.hypot(X, Z)), (-4, -4), (4, 4))


def leaf(P, foot, way, long, wide, layer="ink"):
    """A pointed leaf with cut ribs."""
    f, d = np.array(foot, float), np.array([math.sin(way), -math.cos(way)]); s = np.array([-d[1], d[0]]); t = np.linspace(0, 1, 14); w = np.sin(t ** .8 * math.pi) * wide; bend = lambda k: f + np.outer(np.atleast_1d(k), d) * long + np.outer(np.atleast_1d(k) ** 2, s) * long * .22
    P.fill(layer, np.vstack([bend(t) + w[:, None] * s, (bend(t) - w[:, None] * s)[::-1]]))
    if layer == "ink":
        P.stroke("ink", bend(np.linspace(.04, .94, 6)), (.10, .02), cut=True)
        for k in (.25, .42, .59, .74):
            for q in (-1, 1): a = bend(k)[0]; P.stroke("ink", [a, a + d * long * .13 + s * q * wide * .85 * math.sin(k ** .8 * math.pi)], (.075, 0), cut=True, smooth=False)


def jungle(P, x0, z0, x1, z1):
    for f, a, l, w in (((23.8, 4.0), -1.2, 5.0, .75), ((23.8, 1.4), -1.75, 4.0, .6), ((20.0, 4.2), -.5, 3.6, .55), ((23.4, -3), -2.3, 4.6, .7), ((19.4, -3.1), 2.7, 2.6, .5), ((15.5, -3.1), 2.9, 2.2, .45)): leaf(P, f, a + .25, l * .95, w * 1.1, "plate"); leaf(P, f, a, l, w)
    P.dots_where(lambda X, Z: .5 * smoothstep(17, 23, X), (x0, z0), (x1, z1))


def space(P, x0, z0, x1, z1):
    c = np.array([-19.2, 18.2]); ring = lambda r, w, k: np.stack([c[0] + np.cos(np.linspace(0, TAU, 50)) * r, c[1] + np.sin(np.linspace(0, TAU, 50)) * r * .32 + np.cos(np.linspace(0, TAU, 50)) * r * -.28], 1)
    P.disc("ink", c, 2.75); P.disc("ink", c, 2.55, cut=True); P.disc("plate", c, 2.6); P.fill("ink", np.vstack([[c + 2.6 * np.array([math.cos(a), math.sin(a)]) for a in np.linspace(1.9, 4.6, 24)], [c + np.array([.75, .1]) + 2.45 * np.array([math.cos(a), math.sin(a)]) for a in np.linspace(4.45, 2.05, 24)]]))
    P.stroke("ink", ring(4.4, 0, 0), (.42, .42), n=60); P.stroke("ink", ring(4.4, 0, 0), (.20, .20), cut=True, n=60); P.stroke("plate", ring(4.4, 0, 0), (.22, .22), n=60)
    for _ in range(16): q = (rng.uniform(x0 + .8, x1 - .8), rng.uniform(z0 + .8, z1 - .8)); r = rng.uniform(.22, .62); P.fill("plate" if np.linalg.norm(q - c) > 5 else "ink", star(q, r, r * .28, 4))
    P.stroke("ink", [(-8.0, 8.4), (-10.6, 9.6), (-13.8, 9.2)], (.02, .34, .02)); P.stroke("ink", [(-7.6, 9.3), (-10.2, 10.6), (-12.6, 10.5)], (.02, .20, 0)); P.fill("plate", star((-14.2, 9.1), .85, .4, 6, .2))        # a falling star
    P.dots_where(lambda X, Z: .60 * smoothstep(5, 15, np.hypot(X + 9, Z - 9)), (x0, z0), (x1, z1))


def clouds(P, x0, z0, x1, z1):
    for x, z, a, b in ((-3.6, 8.2, 2.0, .9), (3.4, 11.4, 1.7, .8), (-3.4, 16.4, 1.9, 1.0), (3.2, 19.8, 2.1, 1.0), (-2.2, 22.8, 2.2, .9)):
        o = blob((x, z), a, b, 9, np.random.RandomState(int(z * 10))); P.fill("ink", o * 1.0 + np.array([0, .16])); P.fill("ink", o, cut=True); P.fill("plate", o)
    for x, z in ((1.6, 8.2), (2.5, 9.0), (-1.2, 13.4)): P.stroke("ink", [(x - .42, z - .10), (x - .18, z - .22), (x, z), (x + .2, z - .24), (x + .46, z - .06)], (0, .10, .10, .10, 0))           # birds
    P.dots_where(lambda X, Z: .46 * smoothstep(12, 23, Z), (x0, z0), (x1, z1))


def gear(P, c, r, teeth, layer):
    t = np.linspace(0, TAU, teeth * 8, endpoint=False); k = np.where(np.sin(t * teeth) > 0, r, r * .84); P.fill(layer, np.stack([c[0] + np.cos(t) * k, c[1] + np.sin(t) * k], 1))


def gears(P, x0, z0, x1, z1):
    for c, r, n in (((20.2, 19.6), 3.6, 13), ((14.6, 22.4), 2.4, 9), ((22.8, 13.4), 2.3, 9)):
        gear(P, c, r, n, "ink"); gear(P, c, r - .22, n, "plate"); P.disc("ink", c, r * .60); P.disc("ink", c, r * .60 - .16, cut=True); P.disc("plate", c, r * .6 - .1, cut=True); P.disc("ink", c, r * .22)
        gear_in = Sheet(P.x, P.y, *P.size, P.dots, P.reach); gear(gear_in, c, r - .20, n, "ink"); hole = gear_in; hole.disc("ink", c, r * .62, cut=True); P.ink = np.where(hole.ink > -P.reach, np.minimum(P.ink, -hole.ink), P.ink)
        for a in np.linspace(0, TAU, 6)[:-1]: P.disc("ink", (c[0] + math.cos(a) * r * .72, c[1] + math.sin(a) * r * .72), .11)
    for x, z, w in ((8.2, 7.6, 3.0), (7.6, 8.5, 2.2), (8.8, 9.2, 1.6)): P.stroke("ink", [(x, z), (x + w, z)], (0, .16, 0), smooth=False)
    P.dots_where(lambda X, Z: .55 * smoothstep(5, 15, np.hypot(X - 8, Z - 8)), (x0, z0), (x1, z1))


def shade(P):
    """The long black shades of all that stands still. They fall away from the lamp, to the back left."""
    way = -np.array([KEY[0], KEY[2]]) / KEY[1]
    def cast(foot, h):
        """A block: the hull of its foot and of its upper side."""
        q = np.vstack([foot, foot + way * h]); hull = []; a = q[np.lexsort((q[:, 1], q[:, 0]))]
        for row in (a, a[::-1]):
            part = []
            for p in row:
                while len(part) > 1 and np.cross(part[-1] - part[-2], p - part[-2]) <= 0: part.pop()
                part.append(p)
            hull += part[:-1]
        P.fill("ink", hand(np.array(hull), .05, .5))
    def real(name, x, z, turn=0.):
        """The true shape: every face of the model, thrown on the ground."""
        m = next(m for m in models if m["name"] == name); v = np.concatenate(m["v"]); c, s = math.cos(turn), math.sin(turn); v = np.stack([x + v[:, 0] * c + v[:, 2] * s, v[:, 1], z - v[:, 0] * s + v[:, 2] * c], 1); flat = v[:, [0, 2]] + way * np.maximum(v[:, 1:2], 0)
        for f in m["f"]:
            t = flat[list(f)]
            if abs(np.cross(t[1] - t[0], t[2] - t[0])) > 1e-3: P.fill("ink", t)
    for x, z, w, d, t, h in WALLS: real(f"border{w}", x, z, -math.radians(t))
    x, z, w, d, t, h = JAIL; cast(np.array([(x + i * w / 2, z + j * d / 2) for i in (-1, 1) for j in (-1, 1)]), h)
    for name, x, z, t in ROUND: real(name, x, z, -t)
    for x, z in HINGES: real("hinge", x, z)


def page():
    P = Sheet(-HALF, -HALF, SIDE, SIDE, 2048 / SIDE, .12)
    for name, r in PANELS.items():
        x0, z0, x1, z1 = r; corners = hand([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], .05, 1.2); P.inside(corners, lambda: globals()[name](P, *r))
        for a, b in zip([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], [(x1, z0), (x1, z1), (x0, z1), (x0, z0)]):          # the printed frame, drawn with a brush: the lines cross a little at the corners
            a, b = np.array(a), np.array(b); d = (b - a) / np.linalg.norm(b - a); q = resample(np.array([a - d * .10, b + d * .10]), 12); o = np.c_[q, np.zeros(12)]; P.stroke("ink", q + np.stack([noise(o, .3, 3), noise(o, .3, 4)], 1) * .05, (.16, .24, .20, .26, .17))
        say(name)
    shade(P); P.write("comic-page"); return P


# ------------------------------------------------------------------ what is printed on the things
# One sheet of 16 x 10 m. up in a picture is -y. `ART` keeps the places: x, y, wide, high.

ART = {"page0": (0, 0, 4, 5), "page1": (4, 0, 4, 5), "page2": (8, 0, 4, 5), "page3": (12, 0, 4, 5), "door": (.1, 5.15, 4.6, 2.6), "storm": (5, 5.15, 2.6, 2.6), "spiral": (7.8, 5.15, 2.6, 2.6), "boom": (10.6, 5.05, 2.9, 2.9), "plain": (14, 5.4, 1.6, 2), "brush": (.2, 8.15, 9, 1.7)}


def scribble(P, x, y, w, h, kind):
    """One panel of a page far away: big simple shapes, because nobody comes near."""
    c = np.array([x + w / 2, y + h / 2]); m = min(w, h)
    if kind == 0: P.fill("plate", star(c, m * .55, m * .30, 11, rng.uniform(0, 1), .4, rng)); focus(P, c, x, y, x + w, y + h, 22, m * .4, .10)
    if kind == 1: P.disc("plate", c + (w * .18, -h * .12), m * .26); P.fill("ink", hand([(x - .1, y + h + .1), (x - .1, y + h * .62), (x + w * .3, y + h * .45), (x + w * .55, y + h * .72), (x + w * .8, y + h * .55), (x + w + .1, y + h * .8), (x + w + .1, y + h + .1)], .05, .2))
    if kind == 2:
        for i in range(7): t = (i + .5) / 7; P.stroke("ink", [(x - .1, y + h * t), (x + w * rng.uniform(.4, 1), y + h * t + .02)], (rng.uniform(.03, .14), 0), smooth=False)
        P.fill("plate", hand([(x + w * .45, y + h * .1), (x + w * .75, y + h * .1), (x + w * .6, y + h * .45), (x + w * .8, y + h * .45), (x + w * .38, y + h * .95), (x + w * .5, y + h * .55), (x + w * .32, y + h * .55)], .02, .2))
    if kind == 3: o = blob(c, w * .33, h * .28, 9, rng); P.fill("ink", o + np.array([.03, .06])); P.fill("ink", o, cut=True); P.fill("plate", o)
    if kind == 4:
        for i in range(5): a = i / 5 * TAU + rng.uniform(0, 1); P.fill("ink", [c, c + 3 * np.array([math.cos(a - .16), math.sin(a - .16)]), c + 3 * np.array([math.cos(a + .16), math.sin(a + .16)])])
        P.disc("plate", c, m * .24); P.disc("ink", c, m * .13)
    P.dots_where(lambda X, Y: .55 * smoothstep(.2, 1., (Y - y) / h if kind % 2 else (X - x) / w), (x, y), (x + w, y + h))


def standing(P, x, y, w, h, k):
    rows = [[(1.,), (.55, .45), (.38, .62)], [(.4, .6), (1.,), (.6, .4)], [(1.,), (.33, .34, .33), (1.,)], [(.6, .4), (.45, .55), (1.,)]][k]; tall = [(.42, .28, .30), (.30, .38, .32), (.34, .26, .40), (.32, .36, .32)][k]; at = y + .24; g = .09; n = k
    for row, t in zip(rows, tall):
        hh = (h - .48) * t; bx = x + .24
        for part in row:
            ww = (w - .48) * part; r = (bx + g / 2, at + g / 2, ww - g, hh - g); q = [(r[0], r[1]), (r[0] + r[2], r[1]), (r[0] + r[2], r[1] + r[3]), (r[0], r[1] + r[3])]
            P.inside(q, lambda: scribble(P, *r, n % 5)); [P.stroke("ink", [a, b], (.05, .07), smooth=False) for a, b in zip(q, q[1:] + q[:1])]; bx += ww; n += 1 + k
        at += hh


def things():
    P = Sheet(0, 0, 16, 10, 128, .05)
    for k in range(4): standing(P, *ART[f"page{k}"], k)
    # The springy cushion of a door: a burst, and arrows that jump away from it. Mirrored it means the same.
    x, y, w, h = ART["door"]; c = np.array([x + w / 2, y + h / 2]); q = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    def cushion():
        P.fill("plate", star(c, 1.12, .66, 12, .13)); P.fill("ink", star(c, .52, .30, 9, .1))
        for sx in (-1, 1):
            for k in range(2): m = c[0] + sx * (1.28 + k * .46); P.fill("ink" if k == 0 else "plate", [(m - sx * .16, c[1] - .72), (m + sx * .14, c[1] - .72), (m + sx * .42, c[1]), (m + sx * .14, c[1] + .72), (m - sx * .16, c[1] + .72), (m + sx * .12, c[1])])
    cushion(); P.dots_where(lambda X, Y: .5 * smoothstep(c[1] + .3, y + h, Y), (x, y), (x + w, y + h))
    # Angry signs for the speech bubbles, without a word.
    x, y, w, h = ART["storm"]; c = np.array([x + w / 2, y + h / 2]); P.fill("ink", blob(c + (0, -.28), .74, .40, 8, rng)); P.fill("plate", [c + q_ for q_ in ((-.10, .02), (.24, .02), (.06, .36), (.26, .36), (-.24, .98), (-.06, .52), (-.28, .52))]); P.stroke("ink", [c + (-.55, .25), c + (-.70, .62)], (.10, .02)); P.stroke("ink", [c + (.52, .25), c + (.42, .62)], (.10, .02))
    x, y, w, h = ART["spiral"]; c = np.array([x + w / 2, y + h / 2]); a = np.linspace(0, TAU * 2.4, 60); P.stroke("ink", np.stack([c[0] - .32 + np.cos(a) * a * .042, c[1] + np.sin(a) * a * .042], 1), (.05, .17), n=70); P.fill("plate", star(c + (.62, -.36), .42, .17, 5, .1)); P.fill("ink", star(c + (.62, .46), .32, .12, 4, .2))
    x, y, w, h = ART["boom"]; c = np.array([x + w / 2, y + h / 2]); P.fill("plate", star(c, 1.02, .62, 14, .1, .3, rng)); P.fill("ink", star(c, .40, .22, 8, .3))
    # The side of an ink wall: white where the brush ran dry, and one scratch below the upper edge. The plate is the white.
    x, y, w, h = ART["brush"]; r = np.random.RandomState(8); P.stroke("plate", [(x + .5, y + .30), (x + 2.6, y + .22), (x + 5.2, y + .30), (x + 6.6, y + .24)], (0, .07, .045, .075, 0)); P.stroke("plate", [(x + .9, y + .46), (x + 2.0, y + .42), (x + 3.0, y + .45)], (0, .035, 0))
    for i in range(34): v = r.beta(1, 1); long = r.uniform(.5, 2.6); P.stroke("plate", [(x + w + .1, y + h * v), (x + w - long * .5, y + h * v + r.uniform(-.03, .03)), (x + w - long, y + h * v + r.uniform(-.05, .05))], (r.uniform(.02, .09), r.uniform(.01, .05), 0))
    for i in range(12): v = r.uniform(.45, .98); u = r.uniform(0, 5.5); long = r.uniform(.3, 1.2); P.stroke("plate", [(x + u, y + h * v), (x + u + long, y + h * v + r.uniform(-.03, .03))], (0, r.uniform(.015, .04), 0), smooth=False)
    P.write("comic-things"); return P


# ------------------------------------------------------------------ shapes
# Flags: x kind (0 print, .5 wet ink, 1 metal), y main color / 15, z second color / 15, w how much it gives way when hit.

PRINT, INK, METAL = 0., .5, 1.
PAPER, BLACK, RED, YELLOW, ORANGE, TEAL, BLUE, VIOLET, PINK, GREEN, STEEL, DUSK, WINE = range(13)
models = []; now = None


def model(name): global now; now = dict(name=name, v=[], n=[], uv=[], fl=[], f=[]); models.append(now)


def add(g, kind=PRINT, main=PAPER, second=PAPER, art=None, soft=0., crease=35, at=None):
    """Adds faces. Points are split where the form has an edge sharper than `crease`. art: (name, plane) prints the picture of that name over the size of the form."""
    v, f = g.v, [t for q in g.f for t in [(q[0], q[i], q[i + 1]) for i in range(1, len(q) - 1)]]; t = np.array(f); fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); area = np.linalg.norm(fn, axis=1); t, fn = t[area > 1e-9], fn[area > 1e-9]; un = fn / np.linalg.norm(fn, axis=1)[:, None]
    around = [[] for _ in v]; [around[i].append(k) for k, tri in enumerate(t) for i in tri]; seen, pv, pn, out = {}, [], [], []; least = math.cos(math.radians(crease))
    for k, tri in enumerate(t):
        row = []
        for i in tri:
            same = [j for j in around[i] if un[j] @ un[k] > least]; n = fn[same].sum(0); n /= max(np.linalg.norm(n), 1e-12); key = (int(i), *np.round(n, 2))
            if key not in seen: seen[key] = len(pv); pv.append(v[i]); pn.append(n)
            row.append(seen[key])
        out.append(row)
    pv, pn = np.array(pv), np.array(pn); x, y, w, h = ART[art[0] if art else "plain"]
    if art: a, b = {"xy": (0, 1), "xz": (0, 2)}[art[1]]; lo, hi = np.array(art[2]) if len(art) > 2 else (pv.min(0)[[a, b]], pv.max(0)[[a, b]]); u = (pv[:, a] - lo[0]) / (hi[0] - lo[0]); q = (pv[:, b] - lo[1]) / (hi[1] - lo[1]); u = 1 - u if len(art) > 3 and art[3] else u; uv = np.stack([(x + np.clip(u, 0, 1) * w) / 16, (y + (1 - np.clip(q, 0, 1)) * h) / 10], 1)
    else: uv = np.tile([(x + w / 2) / 16, (y + h / 2) / 10], (len(pv), 1))
    base = sum(len(a) for a in now["v"]); s = soft(pv) if callable(soft) else np.full(len(pv), soft); now["v"].append(pv); now["n"].append(pn); now["uv"].append(uv); now["fl"].append(np.stack([np.full(len(pv), kind), np.full(len(pv), main / 15), np.full(len(pv), second / 15), s], 1)); now["f"] += [tuple(i + base for i in r) for r in out]


def rings(rows, closed=True, cap=True):
    """Skin over outlines that lie above each other, from the foot up."""
    n = len(rows[0]); v = np.concatenate(rows); f = [(r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i) for r in range(len(rows) - 1) for i in range(n if closed else n - 1)]
    if cap: v = np.vstack([v, rows[-1].mean(0)]); f += [((len(rows) - 1) * n + i, (len(rows) - 1) * n + (i + 1) % n, len(v) - 1) for i in range(n)]
    return Geo(v, f)


def border(w):
    """One stroke of a wide dry brush that became a wall. The hairs of the brush show on its upper edge, and at one end it runs dry."""
    model(f"border{w}"); r = np.random.RandomState(w * 3); n = w * 6; xs = np.linspace(-w / 2, w / 2, n + 1); t = np.linspace(0, 1, n + 1); q = np.c_[xs, np.zeros((n + 1, 2))]
    dry = smoothstep(.68, 1, t); high = 1.60 + .08 * noise(q, .8, w) + r.uniform(-.05, .04, n + 1) - dry * r.uniform(0, .75, n + 1) * (np.arange(n + 1) % 2); high[0], high[1] = 1.30, 1.55; high[-1] = .5
    wide = .29 + .03 * noise(q, 1.1, w + 4); wide[0], wide[1] = .14, .25; wide[-1], wide[-2] = .06, .17; art = lambda flip: ("brush", "xy", ((-w / 2, 0), (w / 2, 1.7)), flip)
    # Two sides of flat black, and the upper side in one flat dark color, as if it had been cut out of the page.
    for sg in (1, -1):
        g = Geo(np.vstack([np.stack([xs, np.zeros(n + 1), sg * (wide + .05)], 1), np.stack([xs, high, sg * wide], 1)]), [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]); add(g if sg > 0 else g.flip(), PRINT, BLACK, PAPER, art=art(False), crease=80)
    add(Geo(np.vstack([np.stack([xs, high, wide], 1), np.stack([xs, high, -wide], 1)]), [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]), PRINT, DUSK, crease=10)
    for i, f in ((0, (0, 1, 2, 3)), (n, (1, 0, 3, 2))): add(Geo([(xs[i], 0, -wide[i] - .05), (xs[i], 0, wide[i] + .05), (xs[i], high[i], wide[i]), (xs[i], high[i], -wide[i])], [f]), PRINT, BLACK)


def door(w):
    """A panel on a hinge: a frame of ink around a tight cushion that throws things back. The leaf reaches along +x."""
    model(f"door{round(w * 10)}"); x0, x1, y0, y1, d = .30, w, .16, 2.78, .20
    outer = lambda z, k: np.array([(x0 + k, y0 + k, z), (x1 - k, y0 + k, z), (x1 - k, y1 - k, z), (x0 + k, y1 - k, z)]); t = .17
    rows = [outer(-d, t), outer(-d - .03, t * .5), outer(-d + .05, 0), outer(d - .05, 0), outer(d + .03, t * .5), outer(d, t)]; n = 4
    add(Geo(np.concatenate(rows), [(r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i) for r in range(5) for i in range(4)]), INK, BLACK, soft=.15, crease=25)
    a, b, c, e = x0 + t, x1 - t, y0 + t, y1 - t; nx, ny = 11, 7; U, V = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(-1, 1, ny)); puff = .30 * ((1 - np.abs(U) ** 3.2) * (1 - np.abs(V) ** 3.2)) ** .6; free = lambda p: np.clip(1 - np.abs((p[:, 0] - (a + b) / 2) / (b - a) * 2) ** 2, 0, 1) * np.clip(1 - np.abs((p[:, 1] - (c + e) / 2) / (e - c) * 2) ** 2, 0, 1)
    for s in (1, -1):
        v = np.stack([(a + b) / 2 + U * (b - a) / 2, (c + e) / 2 + V * (e - c) / 2, s * (d - .10 + puff)], -1).reshape(-1, 3); f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]; add(Geo(v, f if s > 0 else [q[::-1] for q in f]), PRINT, YELLOW, RED, art=("door", "xy"), soft=free, crease=80)
    for y in (.55, 1.45, 2.35): add(rings([np.array([(.0 + math.cos(q) * .30, y + z, -math.sin(q) * .30) for q in np.linspace(0, TAU, 9)[:-1]]) for z in (-.20, .20)]), METAL, STEEL)            # knuckles around the post
    for y in (.55, 1.45, 2.35): add(Geo([(.22, y - .13, .10), (.62, y - .10, .27), (.62, y + .10, .27), (.22, y + .13, .10), (.22, y - .13, -.10), (.62, y - .10, -.27), (.62, y + .10, -.27), (.22, y + .13, -.10)], [(0, 1, 2, 3), (7, 6, 5, 4)]), METAL, STEEL)


def round_row(r, y, n=10, c=(0, 0)): return np.array([(c[0] + math.cos(q) * r, y, c[1] - math.sin(q) * r) for q in np.linspace(0, TAU, n + 1)[:-1]])


def hinge():
    """The post stays where it is. Its red cap shows from far away where a door turns."""
    model("hinge"); add(rings([round_row(r, y, 14) for r, y in ((.42, 0), (.34, .10), (.17, .20), (.17, 2.95))]), INK, BLACK, crease=50); add(rings([round_row(r, y, 16) for r, y in ((.17, 2.90), (.31, 2.98), (.38, 3.12), (.38, 3.26), (.30, 3.40), (.14, 3.49))]), PRINT, RED, crease=60)


def spike(way, up, long, wide, main, second):
    """A pointed block of folded card: the main color on the upper sides, the second below."""
    d = np.array([math.sin(way) * math.cos(up), math.sin(up), math.cos(way) * math.cos(up)]); s = np.array([math.cos(way), 0, -math.sin(way)]); u = np.cross(d, s); c = np.array([0, .30, 0]); p = [c + s * wide, c + u * wide * .7, c - s * wide, c - u * wide * .7, c + d * long]
    for f, color in (((0, 1, 4), main), ((1, 2, 4), main), ((2, 3, 4), second), ((3, 0, 4), second)): add(Geo([p[i] for i in f], [(0, 1, 2)]), PRINT, color)


def middle():
    """The middle: one explosion with eight large spikes. Ink splashes out below, red card shoots up over it, white card in the heart."""
    model("burst"); r = np.random.RandomState(6)
    for i in range(8):
        a = i / 8 * TAU; add(spike_flat(a + TAU / 16, 1.4 * r.uniform(.9, 1.05)), PRINT, BLACK)
        big = i % 2 == 0; spike(a + r.uniform(-.05, .05), .50 if big else .78, 2.30 if big else 2.15, .74 if big else .60, RED, WINE)
    for i in range(5): spike((i + .3) / 5 * TAU, 1.14, 2.35 if i % 2 else 2.0, .46, PAPER, YELLOW)


def spike_flat(way, long):
    """A splash of ink on the ground."""
    d, s = np.array([math.sin(way), 0, math.cos(way)]), np.array([math.cos(way), 0, -math.sin(way)]); return Geo([s * .5, d * long, -s * .5, (0, .16, 0)], [(0, 1, 3), (1, 2, 3)])


def bubble(k):
    """A fat speech bubble on its tail. The black rim is the ink line around it."""
    model(f"bubble{k}"); n, c = 22, np.array([0, 1.52]); q = np.linspace(0, TAU, n, endpoint=False); o = np.stack([np.cos(q) * 1.22 * (1 + .04 * np.sin(q * 3 + k)), c[1] + np.sin(q) * .84 * (1 + .03 * np.cos(q * 2 + k))], 1)
    lay = lambda s, z: np.stack([(o[:, 0]) * s, c[1] + (o[:, 1] - c[1]) * s, np.full(n, z)], 1); add(rings([lay(.95, -.20), lay(1.03, -.13), lay(1.05, 0), lay(1.03, .13), lay(.95, .20)], cap=False), INK, BLACK, crease=80)
    for s in (1, -1): g = rings([lay(.975, .185), lay(.80, .40), lay(.45, .56)]); g.v[:, 2] *= s; g.v[-1, 2] = s * .60; add(g if s > 0 else g.flip(), PRINT, PAPER, RED if k == 0 else BLUE, art=("storm" if k == 0 else "spiral", "xy", ((-1.3, .22), (1.3, 2.82)), s < 0), crease=80)
    tail = [np.array([(x + .10 * i, y, z) for x, z in ((-.40 * w, -.14 * w), (.40 * w, -.14 * w), (.40 * w, .14 * w), (-.40 * w, .14 * w))]) for i, (y, w) in enumerate(((0, .22), (.12, .30), (.5, .62), (.95, 1.0)))]; add(rings([t_ + np.array([(.35 - .38 * j / 3), 0, 0]) for j, t_ in enumerate(tail)], cap=False).flip(), INK, BLACK, crease=60)


def staple():
    """A giant staple that holds the pages. It goes in, lies along the fold and comes back."""
    model("staple"); p = np.array([(0, -.4, -2.6), (0, .28, -2.5), (0, .52, -2.2), (0, .56, 0), (0, .52, 2.2), (0, .28, 2.5), (0, -.4, 2.6)], float); add(sweep(p, np.full(7, .20), 8), METAL, STEEL, crease=50)


def pages():
    """Other pages of the book stand around the town. Each is bent like paper, white on its edge, and has a black back."""
    for k, (main, second) in enumerate(((TEAL, YELLOW), (VIOLET, ORANGE), (RED, PAPER), (BLUE, PINK))):
        model(f"sheet{k}"); W, H, nx, ny = 15.6, 19.5, 7, 7; U, V = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(0, 1, ny)); bend = -1.6 * U ** 2 * (1 - .3 * V) + 3.4 * V ** 2.2 * (1 + .25 * U * (-1) ** k)
        v = np.stack([U * W / 2, V * H, -bend], -1).reshape(-1, 3); f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
        add(Geo(v, f), PRINT, main, second, art=(f"page{k}", "xy"), crease=80); add(Geo(v - np.array([0, 0, .12]), [q[::-1] for q in f]), PRINT, PAPER, crease=80)
        for i in (0, nx - 1): e = [j * nx + i for j in range(ny)]; add(Geo(np.vstack([v[e], v[e] - np.array([0, 0, .12])]), [((j, j + 1, ny + j + 1, ny + j) if i else (j, ny + j, ny + j + 1, j + 1)) for j in range(ny - 1)]), PRINT, PAPER)


def halo():
    """A burst as big as a house stands behind the jail, cut out of cardboard."""
    model("halo")
    for z, r, q, main, art in ((-.25, 8.0, .66, BLACK, None), (0, 7.3, .66, YELLOW, "boom")):
        o = star((0, 0), r, r * q, 15, .1, .35, np.random.RandomState(5)); v = np.vstack([np.stack([o[:, 0] * 1.12, 4.2 - o[:, 1], np.full(len(o), z)], 1), [(0, 4.2, z)]]); add(Geo(v, [(i, len(o), (i + 1) % len(o)) for i in range(len(o))]), INK if main == BLACK else PRINT, main, ORANGE, art=(art, "xy") if art else None)


def desk():
    """What stands behind the book, as big as towers: the ink bottle with its brush, and a pencil. The page is only a page."""
    turned = lambda prof, n, c=(0, 0), lean=0.: rings([round_row(r, y, n, (c[0] + lean * y, c[1])) for r, y in prof])
    model("bottle"); glass = [(5.6, 0), (6.2, .5), (6.3, 1.4), (6.2, 7.2), (5.6, 8.4), (3.6, 9.2), (3.1, 9.6)]; add(turned(glass, 20), INK, BLACK, crease=40)
    add(turned([(3.7, 9.4), (3.9, 9.8), (3.9, 11.0), (3.5, 11.4), (2.6, 11.4), (2.5, 10.4)], 18), PRINT, RED, crease=40)
    q = np.linspace(-.95, .95, 9); v = [(math.sin(a) * 6.42, y, math.cos(a) * 6.42) for y in (2.2, 6.4) for a in q]; add(Geo(v, [(i, i + 1, i + 10, i + 9) for i in range(8)]), PRINT, PAPER, BLUE, art=("spiral", "xy", ((-3.2, 1.4), (3.2, 7.2))), crease=80)          # the label
    add(turned([(.75, 6), (.95, 12), (1.05, 19), (.8, 25), (.3, 31), (.0, 31.2)], 10, (1.0, 0), .13), PRINT, VIOLET, YELLOW, crease=50); add(turned([(.98, 12.0), (1.12, 12.1), (1.18, 14.4), (1.02, 14.5)], 10, (1.0, 0), .13), METAL, STEEL, crease=40)
    model("pencil"); six = lambda r, y, k=0.: np.array([(math.cos(a + k) * r, y, -math.sin(a + k) * r) for a in np.linspace(0, TAU, 7)[:-1]])
    add(rings([six(2.0, 0), six(2.0, 21)], cap=False), PRINT, TEAL, crease=20); add(rings([six(2.0, 21), six(.62, 26.4)], cap=False), PRINT, PAPER, crease=20); add(rings([six(.62, 26.4), six(.05, 28.2)]), PRINT, BLACK, crease=20)


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    for w in (4, 5, 6): border(w)
    door(5); door(4.6); hinge(); middle(); bubble(0); bubble(1); staple(); pages(); halo(); desk()
    write_pack("comic", [(m["name"], np.concatenate(m["v"]), np.concatenate(m["n"]), np.concatenate(m["uv"]), np.concatenate(m["fl"]), m["f"]) for m in models])
    if what in ("all", "page"): page()
    if what in ("all", "things"): things()
