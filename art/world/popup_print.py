"""The printed and cut paper of world 3: one picture with everything that is printed, and one tile of bare paper.

Each picture is a collage. `Sheet.put` lays one more piece of coloured paper on top: it throws a soft shade on the pieces below,
its edge toward the lamp (upper left) is a bright cut, and the ink is a little uneven. Colours are written as "#rrggbb".
"""
import math
import numpy as np

SS = 2                      # drawn twice as large, then reduced
INK = dict(cream="#f3e6cb", white="#fdf8ec", teal="#2f8f93", deep="#1d5a6b", navy="#2c3a63", yellow="#f7b534", coral="#ea6a52", mint="#a9d6b8",
           green="#6fb584", leaf="#3f8f6f", sky="#9fd2de", pink="#f0a3a3", kraft="#c89a6a", back="#e2d3b6", blue="#4b86b8", slate="#7d93a8")


def lin(h):
    if not isinstance(h, str): return np.asarray(h, np.float32)
    h = INK.get(h, h); c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(np.float32)


def srgb(c): return np.where(c <= .0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 1e-9), 1 / 2.4) - .055)


def cloudy(h, w, low, high, seed, tilt=1.0):
    """Soft noise that repeats at its edges, mean 0, spread 1. low, high: how many waves over the picture."""
    rng = np.random.RandomState(seed); f = np.fft.rfft2(rng.normal(size=(h, w))); ky = np.fft.fftfreq(h) * h; kx = np.arange(w // 2 + 1)
    k = np.hypot(ky[:, None], kx[None]); a = np.where((k >= low) & (k <= high), 1 / np.maximum(k, 1) ** tilt, 0); n = np.fft.irfft2(f * a, (h, w)); return ((n - n.mean()) / n.std()).astype(np.float32)


def moved(m, o):
    """The shape moved o pixels to the right and down. What comes in at the border is the border again."""
    q = abs(o); p = np.pad(m, q, mode="edge"); h, w = m.shape; return p[q - o:q - o + h, q - o:q - o + w]


def blur(a, r):
    """Three box blurs, about a bell curve of radius r pixels."""
    r = max(1, int(round(r)))
    for axis in (0, 1):
        for _ in range(3):
            p = np.pad(a, [(r + 1, r) if i == axis else (0, 0) for i in range(2)], mode="edge").cumsum(axis, dtype=np.float64)
            hi = np.take(p, np.arange(2 * r + 1, p.shape[axis]), axis); lo = np.take(p, np.arange(0, p.shape[axis] - 2 * r - 1), axis); a = ((hi - lo) / (2 * r + 1)).astype(np.float32)
    return a


class Sheet:
    """One picture. Coordinates run from 0,0 at the lower left to wide, high at the upper right, in any unit."""
    def __init__(s, px, wide, high, base="cream", seed=1):
        s.px, s.wide, s.high = px, wide, high; w, h = px[0] * SS, px[1] * SS; s.k = w / wide
        x, y = np.meshgrid((np.arange(w) + .5) / s.k, high - (np.arange(h) + .5) * high / h); s.x, s.y = x.astype(np.float32), y.astype(np.float32)
        s.mottle = 1 + .035 * cloudy(h, w, 2, 14, seed) * .6 + .02 * cloudy(h, w, 20, 160, seed + 1, .4); s.c = lin(base)[None, None] * s.mottle[..., None]; s.seed = seed; s.n = 0

    # shapes give the signed distance in the unit of the picture, below 0 is inside
    def circle(s, x, y, r): return np.hypot(s.x - x, s.y - y) - r
    def oval(s, x, y, a, b): q = np.hypot((s.x - x) / a, (s.y - y) / b); return (q - 1) * min(a, b)
    def box(s, x0, y0, x1, y1, r=0.0):
        qx, qy = np.abs(s.x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, np.abs(s.y - (y0 + y1) / 2) - (y1 - y0) / 2 + r
        return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
    def line(s, pts, w):
        d = np.full(s.x.shape, 9e9, np.float32)
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            vx, vy = bx - ax, by - ay; t = np.clip(((s.x - ax) * vx + (s.y - ay) * vy) / max(vx * vx + vy * vy, 1e-9), 0, 1); d = np.minimum(d, np.hypot(s.x - ax - t * vx, s.y - ay - t * vy))
        return d - w / 2
    def poly(s, pts, r=0.0):
        pts = list(pts); d = s.line(pts + pts[:1], 0); inside = np.zeros(s.x.shape, bool)
        for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
            if ay == by: continue
            inside ^= ((ay > s.y) != (by > s.y)) & (s.x < (bx - ax) * (s.y - ay) / (by - ay) + ax)
        return np.where(inside, -d, d) - r
    def star(s, x, y, r, n=5, inner=.45, turn=0.0): return s.poly([(x + (r if i % 2 == 0 else r * inner) * math.sin(turn + i * math.pi / n), y + (r if i % 2 == 0 else r * inner) * math.cos(turn + i * math.pi / n)) for i in range(2 * n)])

    def put(s, d, color, lift=.02, flat=False):
        """Lays a piece of paper on the picture. d: its shape. lift: how far it stands off, in units. flat: printed ink instead of a piece."""
        m = np.clip(.5 - d * s.k, 0, 1); s.n += 1
        if not flat and lift > 0:
            o = max(1, int(round(lift * s.k * .8))); sh = blur(moved(m, o), max(1, lift * s.k * .6)); s.c *= (1 - .42 * sh * (1 - m))[..., None] ** np.array([1.1, 1.0, .85], np.float32)
        ink = lin(color)[None, None] * (1 + (s.mottle - 1) * 1.3 + .02 * cloudy(*s.x.shape, 3, 30, s.seed + 7 * s.n))[..., None]; s.c = s.c * (1 - m[..., None]) + ink * m[..., None]
        if not flat:
            e = SS - 1; up, down = np.clip(m - moved(m, e), 0, 1), np.clip(m - moved(m, -e), 0, 1); s.c += (up * .5)[..., None] * (lin("white") - s.c); s.c *= (1 - .28 * down)[..., None]
        return s

    def dashes(s, a, b, w, color, long=.12, gap=.09):
        n = math.hypot(b[0] - a[0], b[1] - a[1]); t = 0; u = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); d = None
        while t < n - long * .5: q = s.line([(a[0] + u[0] * t, a[1] + u[1] * t), (a[0] + u[0] * min(n, t + long), a[1] + u[1] * min(n, t + long))], w); d = q if d is None else np.minimum(d, q); t += long + gap
        return s.put(d, color, flat=True)

    def crease(s, a, b, power=.18):
        """A folded line: dark on one side, light on the other."""
        vx, vy = b[0] - a[0], b[1] - a[1]; n = math.hypot(vx, vy); d = ((s.x - a[0]) * -vy + (s.y - a[1]) * vx) / n * s.k / SS; s.c *= (1 - power * np.exp(-((d + 1.2) / 1.6) ** 2) + power * .8 * np.exp(-((d - 1.4) / 1.4) ** 2))[..., None]; return s

    def out(s):
        h, w, _ = s.c.shape; return s.c.reshape(h // SS, SS, w // SS, SS, 3).mean((1, 3))


class Moved:
    """The same picture with a moved corner, so that a sign can be placed anywhere on it."""
    def __init__(s, sheet, x, y): s.t, s.x0, s.y0 = sheet, x, y; s.x, s.y = sheet.x - x, sheet.y - y
    def circle(s, x, y, r): return s.t.circle(x + s.x0, y + s.y0, r)
    def box(s, x0, y0, x1, y1, r=0.0): return s.t.box(x0 + s.x0, y0 + s.y0, x1 + s.x0, y1 + s.y0, r)
    def line(s, pts, w): return s.t.line([(x + s.x0, y + s.y0) for x, y in pts], w)
    def poly(s, pts, r=0.0): return s.t.poly([(x + s.x0, y + s.y0) for x, y in pts], r)
    def star(s, x, y, *a): return s.t.star(x + s.x0, y + s.y0, *a)
    def put(s, *a, **k): s.t.put(*a, **k); return s


# ------------------------------------------------------------------ signs, all of them original

def ball(s, x, y, r, a="white", b="navy", lift=.03):
    s.put(s.circle(x, y, r), a, lift); lim = s.circle(x, y, r * .97)
    pent = lambda cx, cy, q, t: s.poly([(cx + q * math.sin(t + i * math.tau / 5), cy + q * math.cos(t + i * math.tau / 5)) for i in range(5)])
    s.put(np.maximum(pent(x, y, r * .36, 0), lim), b, flat=True)
    for i in range(5):
        t = i * math.tau / 5; s.put(np.maximum(s.line([(x + r * .34 * math.sin(t), y + r * .34 * math.cos(t)), (x + r * .72 * math.sin(t), y + r * .72 * math.cos(t))], r * .06), lim), b, flat=True)
        s.put(np.maximum(pent(x + r * .97 * math.sin(t), y + r * .97 * math.cos(t), r * .32, t + math.pi), lim), b, flat=True)

def cup(s, x, y, k, c="yellow"):
    s.put(np.minimum(np.abs(s.circle(x - .30 * k, y + .22 * k, .17 * k)) - .045 * k, np.abs(s.circle(x + .30 * k, y + .22 * k, .17 * k)) - .045 * k), c, .02)
    s.put(s.poly([(x - .33 * k, y + .45 * k), (x + .33 * k, y + .45 * k), (x + .26 * k, y + .05 * k), (x + .07 * k, y - .12 * k), (x + .07 * k, y - .3 * k), (x + .24 * k, y - .42 * k), (x - .24 * k, y - .42 * k), (x - .07 * k, y - .3 * k), (x - .07 * k, y - .12 * k), (x - .26 * k, y + .05 * k)]), c, .02)

def boot(s, x, y, k, c="coral"):
    s.put(s.poly([(x - .42 * k, y + .30 * k), (x - .12 * k, y + .34 * k), (x - .05 * k, y + .08 * k), (x + .28 * k, y - .02 * k), (x + .45 * k, y - .16 * k), (x + .42 * k, y - .26 * k), (x - .42 * k, y - .26 * k)], .02 * k), c, .02)
    for i in range(4): s.put(s.box(x - .36 * k + i * .22 * k, y - .40 * k, x - .26 * k + i * .22 * k, y - .27 * k), "navy", flat=True)
    for i in range(3): s.put(s.line([(x - .02 * k + i * .08 * k, y + .16 * k - i * .05 * k), (x + .06 * k + i * .08 * k, y + .02 * k - i * .03 * k)], .035 * k), "white", flat=True)

def bolt(s, x, y, k, c="yellow"): s.put(s.poly([(x + .10 * k, y + .45 * k), (x - .28 * k, y - .05 * k), (x - .03 * k, y - .02 * k), (x - .12 * k, y - .45 * k), (x + .28 * k, y + .10 * k), (x + .02 * k, y + .07 * k)]), c, .02)

def whistle(s, x, y, k, c="teal"):
    s.put(np.minimum(s.circle(x - .12 * k, y - .05 * k, .25 * k), s.box(x - .12 * k, y + .02 * k, x + .42 * k, y + .20 * k, .03 * k)), c, .02); s.put(s.circle(x - .12 * k, y - .05 * k, .10 * k), "white", flat=True)
    for t in (-.5, 0, .5): s.put(s.line([(x - .2 * k + .1 * k * t, y + .28 * k), (x - .2 * k + .26 * k * t, y + .42 * k)], .04 * k), c, flat=True)

def heart(s, x, y, k, c="pink"): s.put(np.minimum(np.minimum(s.circle(x - .15 * k, y + .1 * k, .19 * k), s.circle(x + .15 * k, y + .1 * k, .19 * k)), s.poly([(x - .315 * k, y + .02 * k), (x + .315 * k, y + .02 * k), (x, y - .38 * k)])), c, .02)

def bars(s, x, y, k, c="navy"):
    s.put(s.box(x - .36 * k, y - .36 * k, x + .36 * k, y + .36 * k, .05 * k), "coral", .02); s.put(s.box(x - .27 * k, y - .27 * k, x + .27 * k, y + .27 * k, .02 * k), "deep", flat=True)
    for i in range(4): s.put(s.box(x - .245 * k + i * .14 * k, y - .3 * k, x - .175 * k + i * .14 * k, y + .3 * k), "yellow", .015)

SIGNS = [lambda s: ball(s, .5, .5, .30), lambda s: s.put(s.star(.5, .5, .34), "yellow"), lambda s: cup(s, .5, .48, .78), lambda s: boot(s, .5, .5, .72),
         lambda s: bolt(s, .5, .5, .8), lambda s: whistle(s, .5, .48, .8), lambda s: heart(s, .5, .54, .85, "coral"), lambda s: bars(s, .5, .5, .8)]


SKINS = ["#f3c9a5", "#d99a6c", "#a8683f", "#7c4a2f", "#efbf95"]
HAIRS = ["#3a2a28", "#7a4a2c", "#1f1c26", "#c98a3f", "#5a3630"]
SHIRTS = ["teal", "yellow", "navy", "coral", "white", "mint", "blue", "pink", "teal", "yellow"]
#: Outlines of the paper people, 1 wide. Arms down, and arms up.
CALM = [(.07, 0), (.07, .52), (.17, .76), (.29, .84), (.19, .95), (.16, 1.14), (.27, 1.35), (.5, 1.43), (.73, 1.35), (.84, 1.14), (.81, .95), (.71, .84), (.83, .76), (.93, .52), (.93, 0)]
GLAD = [(.16, 0), (.16, .5), (.02, .92), (.0, 1.28), (.09, 1.42), (.2, 1.3), (.27, 1.36), (.5, 1.44), (.73, 1.36), (.8, 1.3), (.91, 1.42), (1, 1.28), (.98, .92), (.84, .5), (.84, 0)]
is_glad = lambda i: i % 5 in (1, 3)

def person(i, back=False):
    """One of the crowd, from the front or from behind."""
    glad = is_glad(i); s = Sheet((112, 168), 1, 1.5, "white", 40 + i); skin, hair, shirt = SKINS[(i * 3) % 5], HAIRS[(i * 2 + 1) % 5], SHIRTS[i]
    if glad:
        for k in (-1, 1): s.put(s.line([(.5 + k * .20, .62), (.5 + k * .37, .95), (.5 + k * .40, 1.22)], .13), shirt, .012); s.put(s.circle(.5 + k * .40, 1.28, .075), skin, .012)
    s.put(s.poly([(.22, -.1), (.20, .5), (.28, .72), (.72, .72), (.80, .5), (.78, -.1)], .03), shirt, .012)
    if i % 3 == 0:
        for k in range(3): s.put(np.maximum(s.box(.29 + k * .165, -.1, .365 + k * .165, .74), s.box(.2, -.1, .8, .72)), "white" if shirt != "white" else "teal", flat=True)
    if i % 3 == 1: s.put(s.box(.22, .30, .78, .42), "white" if shirt != "white" else "coral", flat=True)
    if not glad:
        for k in (-1, 1): s.put(s.line([(.5 + k * .27, .60), (.5 + k * .31, .1)], .12), shirt, .01)
    if back:
        # Hair from behind: down to the neck, a straight cut, a parting and one light arc.
        hair = "yellow" if i % 5 == 4 else ["#6b4632", "#a86a3a", "#54465c", "#d9a354", "#86523f"][(i * 2 + 1) % 5]; dark = "coral" if i % 5 == 4 else "#3a2a28"; head = np.maximum(s.oval(.5, 1.06, .255, .26), .87 - s.y)
        for k in (-1, 1): s.put(s.oval(.5 + k * .245, 1.0, .05, .07), skin, .01)
        s.put(s.box(.41, .66, .59, .90), skin, flat=True); s.put(head, hair, .014)
        for k in (-.15, -.05, .05, .15): s.put(np.maximum(s.line([(.5 + k * 1.1, .87), (.5 + k * .8, 1.02)], .016), head), dark, flat=True)
        s.put(s.line([(.36, 1.17), (.42, 1.23), (.5, 1.25)], .028), "white", flat=True)
        return s.out()
    s.put(s.box(.42, .66, .58, .84), skin, flat=True); s.put(s.oval(.5, 1.02, .235, .245), skin, .014)
    top = np.maximum(s.oval(.5, 1.06, .265, .265), -(s.y - (1.10 + .05 * np.sin(s.x * 26 + i)))); s.put(top if i % 4 else np.minimum(top, np.minimum(s.circle(.26, 1.0, .09), s.circle(.74, 1.0, .09))), hair, .01)
    if i % 5 == 4: s.put(np.minimum(np.maximum(s.oval(.5, 1.12, .27, .22), -(s.y - 1.13)), s.box(.42, 1.10, .86, 1.16, .02)), "yellow", .012)
    for k in (-1, 1): s.put(s.circle(.5 + k * .09, 1.02, .026), "#2a2030", flat=True); s.put(s.circle(.5 + k * .15, .94, .035), "pink", flat=True)
    s.put(np.maximum(s.circle(.5, .945, .062), s.y - .945), "#8c2f33", flat=True); return s.out()


def pictures():
    """name -> picture. Everything that carries a print or a colour in this world."""
    p = {}
    for i, name in enumerate(INK): p[name] = Sheet((64, 64), 1, 1, name, 100 + i).out()
    p["edge"] = Sheet((64, 64), 1, 1, "#fffdf6", 99).out(); p["glow"] = Sheet((64, 64), 1, 1, "#fff0c8", 98).out()
    for i in range(10): p[f"person{i}"] = person(i); p[f"behind{i}"] = person(i, True)
    for i, f in enumerate(SIGNS):
        s = Sheet((144, 144), 1, 1, ("sky", "cream")[i % 2], 60 + i); s.put(s.box(0, .92, 1, 1.1), "teal", .01).put(s.box(0, -.1, 1, .08), "teal", .01); f(s); p[f"sign{i}"] = s.out()
    # The front of a block of seats, 8 m x 1.5 m, and the rows of seats that show between the people.
    for v, (base, band) in enumerate((("teal", "deep"), ("blue", "navy"))):
        s = Sheet((960, 176), 8, 1.5, base, 70 + v); s.put(s.box(-1, 1.34, 9, 2), "white", .02).put(s.box(-1, -1, 9, .16), band, .02)
        for i in range(6): x = .67 + i * 1.333; s.put(s.circle(x, .75, .48), "cream", .035); SIGNS[(i * 3 + v) % 8](Moved(s, x - .5, .25))
        p[f"front{v}"] = s.out()
        s = Sheet((960, 96), 8, 1, base, 74 + v)
        for i in range(16): s.put(s.box(.06 + i * .5, .12, .44 + i * .5, .72, .14), band, .03)
        s.put(s.box(-1, .9, 9, 2), "white", .02); p[f"row{v}"] = s.out()
    for v, c in enumerate(("coral", "yellow")):
        s = Sheet((512, 176), 8, 2.75, "cream", 80 + v)
        for i in range(8): s.put(s.box(i, -1, i + .5, 4), c, .02)
        s.crease((0, 1.4), (8, 1.4), .12); p[f"roof{v}"] = s.out()
    # The scoreboard shows the game without words: a ball, an arrow, the jail, and stars.
    s = Sheet((640, 400), 4.4, 2.75, "navy", 82); s.put(s.box(.12, .12, 4.28, 2.63, .12), "deep", .03); s.put(s.box(.25, .85, 4.15, 2.5, .1), "cream", .05)
    ball(s, 1.05, 1.68, .52); s.put(s.poly([(1.78, 1.56), (2.28, 1.56), (2.28, 1.38), (2.68, 1.68), (2.28, 1.98), (2.28, 1.80), (1.78, 1.80)]), "yellow", .04); bars(s, 3.34, 1.68, 1.5)
    for i in range(5): s.put(s.star(.75 + i * .725, .48, .24), "yellow" if i < 3 else "teal", .04)
    p["board"] = s.out()
    # Seen from behind: a sheet with folded braces, and the marks of the maker.
    s = Sheet((448, 280), 4.4, 2.75, "teal", 122); s.put(s.box(.12, .12, 4.28, 2.63, .1), "deep", .03)
    for a, b in (((.35, .3), (4.05, 2.45)), ((.35, 2.45), (4.05, .3))): s.put(s.line([a, b], .26), "cream", .06); s.crease(a, b, .25)
    s.put(s.box(1.65, .95, 2.75, 1.8, .06), "yellow", .07); s.dashes((1.75, 1.05), (2.65, 1.05), .03, "coral"); s.dashes((1.75, 1.70), (2.65, 1.70), .03, "coral"); s.put(s.star(2.2, 1.38, .22), "white", .03); p["brace"] = s.out()
    # The ticket booth.
    s = Sheet((448, 432), 3, 2.9, "teal", 83); s.put(s.box(-1, -1, 4, .75), "deep", .03)
    for i in range(6): s.put(s.box(.1 + i * .5, .1, .4 + i * .5, .62, .06), "teal", .02)
    s.put(s.box(.45, .95, 2.55, 2.45, .5), "white", .05).put(s.box(.58, 1.05, 2.42, 2.34, .42), "#17343f", flat=True); s.put(np.maximum(s.circle(1.5, 1.45, .36), -(s.y - 1.05)), "coral", .04)
    s.put(s.circle(1.5, 1.72, .22), "#d99a6c", .03).put(np.maximum(s.circle(1.5, 1.78, .24), -(s.y - 1.83)), "navy", .02).put(s.box(1.3, 1.80, 1.86, 1.86, .02), "navy", .01)
    for k in (-1, 1): s.put(s.circle(1.5 + k * .08, 1.70, .022), "#2a2030", flat=True)
    s.put(np.maximum(s.circle(1.5, 1.64, .07), s.y - 1.64), "#8c2f33", flat=True); s.put(s.box(.35, .86, 2.65, 1.04, .04), "yellow", .05); p["booth"] = s.out()
    s = Sheet((320, 352), 2.6, 2.9, "teal", 84); s.put(s.box(-1, -1, 4, .75), "deep", .03)
    s.put(s.box(.45, 1.0, 2.15, 2.4, .1), "cream", .04); cup(s, 1.3, 1.68, 1.2); p["boothside"] = s.out()
    s = Sheet((256, 160), 1.6, 1, "yellow", 85); s.put(s.box(.12, .12, 1.48, .88, .06), "cream", .02); ball(s, .55, .5, .24); s.dashes((1.02, .1), (1.02, .92), .03, "coral", .07, .06); s.put(s.star(1.26, .5, .15), "coral"); p["ticket"] = s.out()
    # A round paper lamp: rings, bright in the middle.
    s = Sheet((128, 128), 2, 2, "white", 86); s.put(s.circle(1, 1, .92), "#ffd98a", .03).put(s.circle(1, 1, .68), "#ffeebb", .03).put(s.circle(1, 1, .40), "#fffbe8", .03); p["lamp"] = s.out()
    # The pull tab. Its arrow points away from the slot.
    s = Sheet((256, 384), 1.3, 1.95, "yellow", 87); s.put(s.poly([(.65, 1.42), (.18, .95), (.45, .95), (.45, .12), (.85, .12), (.85, .95), (1.12, .95)], .02), "white", .035); s.crease((0, .10), (1.3, .10), .2); p["tab"] = s.out()
    s = Sheet((128, 256), 1, 2, "yellow", 88); s.put(s.box(.5, -1, 1.5, 3), "#ffe39a", .02); s.put(s.box(-1, 1.86, 2, 3), "coral", .02).put(s.box(-1, -1, 2, .14), "coral", .02); p["pleat"] = s.out()
    s = Sheet((512, 128), 5.4, 1.35, "cream", 89); s.dashes((.2, .2), (5.2, .2), .035, "slate"); s.dashes((.2, 1.15), (5.2, 1.15), .035, "slate")
    for i in range(5): s.put(s.star(.7 + i * 1.0, .68, .26), ("coral", "yellow", "teal")[i % 3], .03)
    p["plinth"] = s.out()
    for i, (a, b) in enumerate((("coral", "white"), ("yellow", "coral"), ("teal", "white"), ("white", "teal"))):
        s = Sheet((80, 96), 1, 1.2, a, 90 + i); s.put(s.circle(.5, .82, .17) if i % 2 else s.box(-1, .72, 2, .92), b, .02); p[f"flag{i}"] = s.out()
    for i, (a, b) in enumerate((("white", "#e3eef0"), ("#d9ecef", "#bfe0e6"), ("#b7dbe3", "#a2cfda"))):
        s = Sheet((320, 160), 4, 2, a, 110 + i)
        for k in range(3): s.put(np.abs(s.circle(.9 + k * 1.1, .55 + .25 * (k % 2), .42)) - .025, b, flat=True)
        p[f"cloud{i}"] = s.out()
    for i, (a, b, c) in enumerate((("#5aa885", "leaf", "#7cc29b"), ("#4c9a9a", "teal", "#74b8b4"), ("#8cbf6e", "#6da65a", "#aed48f"))):
        s = Sheet((208, 272), 1.53, 2, a, 114 + i)
        for r in range(6):
            for k in range(6): s.put(s.oval(.02 + k * .3 + (r % 2) * .15, 1.95 - r * .3, .16, .20), (b, a, c)[(r + k * 2) % 3], .02)
        s.crease((.765, 0), (.765, 2), .2); p[f"tree{i}"] = s.out()
    s = Sheet((208, 112), 2, 1.08, "#7cc29b", 118)
    for r in range(3):
        for k in range(8): s.put(s.oval(.0 + k * .28 + (r % 2) * .14, .95 - r * .3, .16, .2), ("leaf", "#5aa885", "#a9d6b8")[(r + k) % 3], .02)
    p["bush"] = s.out()
    # The edges of the pages that lift at the side. The right end of the picture is the free edge.
    for i, (a, b, c) in enumerate((("#f3e6cb", "coral", "teal"), ("#cfe6e2", "teal", "white"), ("#f7dca6", "deep", "coral"))):
        s = Sheet((224, 448), 14, 28, a, 124 + i)
        for k in range(9): s.put(s.box(12.55, .5 + k * 3.1, 13.1, 2.9 + k * 3.1, .1), b, .08) if i != 1 else s.put(s.circle(12.8, 1.7 + k * 3.1, .55), b, .08)
        s.put(s.box(11.7, -1, 11.95, 29), c, flat=True); s.put(s.box(13.6, -1, 15, 29), "white", flat=True)
        for k in range(5): s.put(s.star(8.2, 2.8 + k * 5.6, 1.2) if i == 0 else s.circle(8.2, 2.8 + k * 5.6, 1.1) if i == 1 else s.box(7.4, 2 + k * 5.6, 9, 3.6 + k * 5.6, .2), ("yellow", "white", "sky")[i], .12)
        p[f"leaf{i}"] = s.out()
    return p


def atlas(side=2048, gap=8):
    """All pictures in one, and where each lies: name -> x, y, w, h in pixels, y from the top. Small ones fill the ends of earlier rows."""
    pics = pictures(); out = np.zeros((side, side, 3), np.float32) + lin("cream"); place, rows, down = {}, [], gap
    for name in sorted(pics, key=lambda n: (-pics[n].shape[0], n)):
        im = pics[name]; h, w, _ = im.shape; row = next((r for r in rows if r[0] + w + gap <= side), None)
        if row is None: row = [gap, down]; rows.append(row); down += h + gap * 2
        x, y = row; row[0] += w + gap * 2
        if y + h + gap > side: raise SystemExit(f"the picture is full at {name}")
        out[y - gap:y + h + gap, x - gap:x + w + gap] = np.pad(im, ((gap, gap), (gap, gap), (0, 0)), mode="edge"); place[name] = (x, y, w, h)
    print(f"prints: {len(pics)}, the picture is used down to {down / side:.0%}", flush=True); return srgb(np.clip(out, 0, 1)), place


def fibres(n=512, seed=5):
    """One tile of bare paper. Red and green: slope. Blue: how thick the pulp lies. Alpha: light and dark flecks, 0.5 is none."""
    rng = np.random.RandomState(seed); h = np.zeros((n, n), np.float32)
    for i in range(3600):
        long, a, bend, x, y, power = rng.uniform(14, 75), rng.uniform(0, math.tau), rng.normal(0, .02), rng.uniform(0, n), rng.uniform(0, n), rng.uniform(.35, 1) * (1 if rng.rand() < .72 else -.6)
        t = np.arange(0, long, .6); ang = a + bend * t; px, py = x + np.cumsum(np.cos(ang)) * .6, y + np.cumsum(np.sin(ang)) * .6; w = power * np.minimum(1, np.minimum(t, long - t) / 6)
        ix, iy = np.floor(px).astype(int), np.floor(py).astype(int); fx, fy = px - ix, py - iy
        for dx, dy, q in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)): np.add.at(h, ((iy + dy) % n, (ix + dx) % n), w * q)
    h = np.tanh(h * .55); soft = sum(np.roll(np.roll(h, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 9
    pulp = cloudy(n, n, 3, 26, seed + 1, .8); h = soft * 1.0 + .16 * cloudy(n, n, 60, 220, seed + 2, .2) + .35 * pulp
    gx, gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
    flecks = np.full((n, n), .5, np.float32); yy, xx = np.mgrid[:n, :n]
    for i in range(70):
        x, y, a, w, k = rng.uniform(0, n), rng.uniform(0, n), rng.uniform(0, math.pi), rng.uniform(1.0, 2.2), rng.uniform(1.2, 4); dx, dy = (xx - x + n / 2) % n - n / 2, (yy - y + n / 2) % n - n / 2
        q = np.hypot((dx * math.cos(a) + dy * math.sin(a)) / (w * k), (-dx * math.sin(a) + dy * math.cos(a)) / w); flecks += np.clip(1.4 - q, 0, 1) * (.5 if i % 3 else -.5)
    return np.dstack([np.clip(.5 + gx * .75, 0, 1), np.clip(.5 + gy * .75, 0, 1), np.clip(.5 + .16 * pulp + .22 * (soft - soft.mean()), 0, 1), np.clip(flecks, 0, 1)])
