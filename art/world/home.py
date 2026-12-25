"""The clay things that every world shares: the jail with its doors and sign, the lantern, and the gilded frame around the world.
    <venv>/bin/python art/world/home.py <folder for pictures> [clay|bake|mesh]
Game axes: x right, y up. The front looks along +z. One picture is baked: relief with soft shade. The color is a number in the flags,
see PAINTS in src/scene/home/models.ts: x metal, y glow, z tone and corner shade, w color / 15.
"""
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib")); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy
from geo import *
from studio import Studio, say
from hands import *

OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/home"; MODE = sys.argv[2] if len(sys.argv) > 2 else "bake"
S = Studio("world/home", 1024, ao=.10); S.clay = True; place = placer(S); rng = np.random.RandomState(4)
STONE, DARK, IRON, RED, CREAM, WOOD, BRASS, GOLD, POST, GLASS, STRAW, NAVY = range(12)


clay_surfaces({"stone": ("#d79a72", STONE), "dark": ("#7d5350", DARK), "iron": ("#3b4468", IRON), "red": ("#b8402f", RED), "cream": ("#f2dfb4", CREAM), "wood": ("#8a5a38", WOOD), "brass": ("#d49a3a", BRASS),
               "gold": ("#e0a63c", GOLD, 1.0), "post": ("#2f5a62", POST), "glass": ("#ffd070", GLASS, 0, 1.0), "ember": ("#ffd070", GLASS, 0, 1.0), "navy": ("#2b2f63", NAVY)})


# ------------------------------------------------------------------ the jail: 9 wide, 6 deep, 6.5 high, door 4.6 wide

def jail():
    S.model("jail", (0, 0, 0)); S.corners["jail"] = (2.2, 0.0)
    # Eight block shapes. Each is used many times, turned over and with its own tone.
    shapes = {}
    for i, (w, h, d) in enumerate([(1.30, .84, .86), (1.12, .84, .86), (.92, .84, .86), (1.45, .84, .86), (1.22, .80, 1.22), (.86, .70, .80), (.80, 1.0, .72), (1.05, .58, .9)]): shapes[i] = (*block(f"b{i}", w, h, d, 11 + i), (w, h, d), [])

    def put(i, x, y, z, yaw=0.0, lean=1.0, stretch=(1, 1, 1)):
        flip = [np.eye(3), turn("x", 180), turn("y", 180), turn("z", 180)][rng.randint(4)]
        m = turn("y", yaw + rng.uniform(-1.6, 1.6) * lean) @ turn("z", rng.uniform(-1.3, 1.3) * lean) @ np.diag(stretch) @ flip
        shapes[i][3].append((m, np.array([x, y, z]) + rng.uniform(-.025, .025, 3) * lean, float(rng.uniform(.72, 1.0))))

    def course(x0, x1, y, z, yaw, along="x"):
        """A row of blocks from x0 to x1. `along`: the axis of the row."""
        at = x0
        while at < x1 - .05:
            left = x1 - at; k = [0, 1, 2, 3][rng.randint(4)]; w = shapes[k][2][0]
            if left < w * 1.55: k = 0 if left > 1.2 else 1 if left > 1.0 else 2; w = left if left < 1.9 else left / 2
            s = (w / shapes[k][2][0], 1, 1); c = at + w / 2
            put(k, *((c, y, z) if along == "x" else (z, y, c)), yaw, stretch=s); at += w
    H = .85
    for r in range(6):
        y = .22 + H * (r + .5); off = .35 * (r % 2)
        course(-3.45 - off * .3, 3.45 + off * .3, y, -2.55, 180)                                        # back
        for sx in (-1, 1):
            if r in (2, 3): course(-1.95, -1.0, y, sx * 4.05, 90 * sx, "z"); course(.75, 1.75, y, sx * 4.05, 90 * sx, "z")   # a window with bars
            else: course(-1.95, 1.75, y, sx * 4.05, 90 * sx, "z")
    # Four towers on the corners. The two at the front are higher and stand forward.
    for sx in (-1, 1):
        for front in (0, 1):
            for r in range(7 if front else 6): put(4, sx * 3.62, .20 + .80 * (r + .5), 2.30 if front else -2.40, 90 * rng.randint(4), 1.6, (1.36, 1, 1.12) if front else (1.18, 1, 1.0))
            top = .20 + .80 * (7 if front else 6)
            for k in range(4): put(5, sx * 3.62 + (.50 if k % 2 else -.50) * (1 if front else .9), top + .33, (2.30 if front else -2.40) + (.44 if k // 2 else -.44), 0, 2.2, (.80, 1, .82))
    # The lintel over the door, and the teeth of the wall.
    for i, x in enumerate((-2.02, -1.0, 0, 1.0, 2.02)): put(7, x, 4.12 + .16 * math.cos(x * .75), 2.42, 0, 1.2, (.99, 1, 1))
    for i in range(4): put(0, -1.95 + i * 1.3, 4.80, 2.35, 0, .8, (1, 1, .8))
    for i in range(4): put(5, -1.74 + i * 1.16, 5.58, 2.35, 0, 2.2, (.92, 1.05, 1))
    for i in range(5): put(5, -2.3 + i * 1.15, 5.62, -2.5, 0, 2.0)
    for sx in (-1, 1):
        for i in range(3): put(5, sx * 4.0, 5.62, -1.15 + i * 1.15, 90, 2.0)
    for i, (hi_, lo_, dims, copies) in shapes.items():
        S.current = "jail"; key = f"block{i}"; S.place[key] = np.array([30 + i * 3, 0, 0.]); S.hi(hi_, "stone"); S.his[-1] = (hi_, "stone", 40, key)
        S.lo(lo_, "stone", cage=.07, copies=copies); S.los[-1].aside = S.place[key] - S.place["jail"]
    # Floor, roof, bars of the windows.
    place(dents(rbox(9.6, .30, 6.6, .12, .09), .03, .8, 14, 3, .3).move(y=.08), bevel(box(9.55, .29, 6.55), .1, 1).move(y=.08), "dark", .9, dens=.6)
    place(dents(rbox(7.6, .30, 4.9, .1, .1), .03, .9, 5, 5, .3).move(y=5.22, z=-.1), bevel(box(7.5, .28, 4.8), .06, 1).move(y=5.22, z=-.1), "dark", .8, dens=.4)
    for sx in (-1, 1):
        for i in range(3):
            pts = [(sx * 4.05, 1.9, -.58 + i * .46), (sx * 4.03, 2.8, -.57 + i * .46), (sx * 4.05, 3.7, -.58 + i * .46)]; place(coil(pts, .085, i + sx, 8), coil_low(pts, .085, 4, 6), "iron", 1.0)
    # Beside the doorway: a thick post for the hinges, then two fixed bars. The prisoners stand behind them.
    for sx in (-1, 1):
        place(dents(rbox(.34, 3.75, .46, .10, .045), .022, 1.6, 7, 71 + sx, .15).move(x=sx * 1.95, y=2.05, z=2.35), bevel(box(.335, 3.75, .45), .08, 1).move(x=sx * 1.95, y=2.05, z=2.35), "wood", 1.0, dens=.9)
        for k, x in enumerate((2.32, 2.64)):
            pts = [(sx * x, .2, 2.35), (sx * (x + .02), 1.6, 2.37), (sx * (x - .015), 2.9, 2.34), (sx * x, 4.0, 2.35)]; place(coil(pts, .115, k * 3 + sx, 14, 18), coil_low(pts, .115, 5, 7), "iron", 1.0)
        pts = [(sx * 2.0, 2.35, 2.44), (sx * 2.85, 2.38, 2.44)]; place(coil(pts, .10, 9 + sx, 8, 16), coil_low(pts, .10, 3, 7), "iron", 1.0)
    # The sign: a blue slab on two pegs, a little crooked, with letters that are rolled and pressed on.
    tilt = lambda g: g.rot("z", 1.6).move(y=5.0, z=2.98)
    place(tilt(dents(rbox(4.9, 1.66, .30, .13, .045), .028, 1.3, 9, 21, .2)), tilt(bevel(box(4.86, 1.64, .29), .11, 1)), "navy", 1.0, dens=1.3)
    rim = lambda steps: fillet([(0, -.72, .17), (2.33, -.70, .17), (2.31, .71, .17), (-2.32, .70, .17), (-2.33, -.71, .17), (.02, -.72, .17)], .22, steps)
    place(tilt(dents(sweep(resample(rim(8), 260), .072, 14), .008, 2.2, 8, 3, .06)), tilt(sweep(rim(2), .072, 5)), "brass", 1.0)
    LET = {"J": [[(.30, .42), (.32, 0), (.24, -.34), (-.02, -.44), (-.28, -.24)], [(.02, .42), (.52, .43)]], "A": [[(-.42, -.43), (-.18, .10), (.0, .44)], [(0, .44), (.18, .10), (.42, -.43)], [(-.24, -.10), (.24, -.12)]],
           "I": [[(0, .44), (.02, 0), (0, -.44)]], "L": [[(-.20, .44), (-.22, 0), (-.20, -.42)], [(-.20, -.42), (.10, -.41), (.36, -.42)]]}
    flat = lambda a: .82 + .18 * abs(math.cos(a))
    for ch, x in (("J", -1.52), ("A", -.46), ("I", .50), ("L", 1.42)):
        for k, line in enumerate(LET[ch]):
            pts = [(px * 1.18 + x, py * 1.12, .20 + .02 * k) for px, py in line]; place(tilt(coil(pts, .165, ord(ch) + k, 14, 18, flat)), tilt(coil_low(pts, .165, 6 if len(line) > 3 else 5, 7, flat)), "cream", 1.0, dens=1.4)
    # Inside: a bench on the back wall, a hanging lamp with a warm glass, some straw.
    place(dents(rbox(4.6, .26, .9, .1, .06), .03, 1.4, 5, 31, .2).move(y=.92, z=-1.72), bevel(box(4.55, .25, .88), .08, 1).move(y=.92, z=-1.72), "wood", .95, dens=.7)
    for sx in (-1, 1): place(dents(rbox(.36, .62, .7, .1, .06), .03, 1.4, 3, 33, .15).move(x=sx * 1.8, y=.5, z=-1.72), bevel(box(.35, .6, .68), .08, 1).move(x=sx * 1.8, y=.5, z=-1.72), "wood", .85, dens=.7)
    lamp = [(0, 0), (.10, 0), (.24, .10), (.30, .26), (.24, .42), (.10, .52), (0, .52)]
    place(dents(lathe(fillet(lamp, .08, 5), 28), .012, 3, 3, 8, .1).move(y=3.55, z=.2), lathe(lamp, 9).move(y=3.55, z=.2), "ember", 1.0, dens=.6)
    hat = [(0, .62), (.12, .60), (.38, .42), (.42, .36), (.0, .40)]; place(dents(lathe(hat[::-1], 30), .012, 3, 3, 9, .1).move(y=3.62, z=.2), lathe(hat[::-1], 9).move(y=3.62, z=.2), "iron", 1.0, dens=.6)
    pts = [(0, 4.2, .2), (.02, 4.7, .2), (0, 5.15, .2)]; place(coil(pts, .05, 2, 6, 12), coil_low(pts, .05, 3, 5), "iron", 1.0, dens=.5)


def leaf():
    """One half of the door: a heavy frame of rolled clay, three bars, and a plate with rivets below. The hinge is the origin and the leaf
    reaches along +x. Front and back are alike, so the other half is the same model turned round."""
    S.model("leaf", (0, 0, 14)); S.corners["leaf"] = (.6, None); W = 1.72
    for k, x in enumerate((.13, W - .13)):
        pts = [(x, .24, 0), (x + .015, 1.5, .01), (x - .01, 2.7, 0), (x, 3.72, 0)]; place(coil(pts, .15, 81 + k, 16, 20), coil_low(pts, .15, 5, 8), "iron", 1.0)
    for k, (y, r) in enumerate(((.36, .14), (1.42, .13), (2.55, .10), (3.62, .14))):
        pts = [(.08, y, 0), (W / 2, y + .02 * (-1) ** k, .01), (W - .08, y, 0)]; place(coil(pts, r, 84 + k, 12, 18), coil_low(pts, r, 4, 7), "iron", .95)
    for i in range(3):
        x = .47 + i * .39; pts = [(x, 1.4, 0), (x + .02 * (-1) ** i, 2.4, .02), (x, 3.62, 0)]; place(coil(pts, .098, 90 + i, 12, 18), coil_low(pts, .098, 5, 7), "iron", 1.0)
    place(dents(rbox(1.36, 1.0, .20, .06, .035), .016, 1.8, 7, 95, .13).move(x=W / 2, y=.90), bevel(box(1.35, .99, .195), .05, 1).move(x=W / 2, y=.90), "wood", 1.0)
    for x in (.36, W / 2, 1.36):
        for y in (.62, 1.16):
            for z in (-1, 1): place(dents(ball(.075, 16, 9, .6).move(x=x, y=y, z=z * .11), .004, 5, 1, int(x * 9 + y), .04), ico(.075, 1).scale(1, 1, .6).move(x=x, y=y, z=z * .11), "brass", 1.0)
    for y in (.62, 3.3):                                                      # straps of the hinges
        for z in (-1, 1): place(dents(rbox(.62, .19, .07, .03, .02), .006, 3, 3, int(y * 9), .07).move(x=.22, y=y, z=z * .155), bevel(box(.61, .185, .065), .025, 1).move(x=.22, y=y, z=z * .155), "brass", 1.0)
    # Half a padlock as big as a head hangs on the free edge.
    place(dents(rbox(.62, .56, .26, .11, .025), .014, 2.6, 4, 41, .09).move(x=W - .02, y=1.95, z=.27), bevel(box(.61, .55, .25), .09, 2).move(x=W - .02, y=1.95, z=.27), "brass", 1.0, dens=1.5)
    pts = [(W - .20, 2.18, .27), (W - .20, 2.42, .27), (W - .02, 2.58, .27), (W + .16, 2.42, .27), (W + .16, 2.18, .27)]; place(coil(pts, .055, 5, 10, 14), coil_low(pts, .055, 8, 6), "iron", 1.0)
    pts = [(W - .02, 2.03, .40), (W - .02, 1.93, .405), (W - .02, 1.83, .40)]; place(coil(pts, .05, 6, 6, 12), coil_low(pts, .05, 3, 5), "navy", .6)


def lantern():
    """The post with its cage. `glass` is a model of its own, because it changes its light."""
    S.model("lantern", (0, 0, 22)); S.corners["lantern"] = (.7, 0.0)
    foot = [(0, 0), (.40, .0), (.44, .10), (.34, .22), (.22, .30), (.24, .40), (.15, .52), (.12, 1.1), (.105, 1.6), (.15, 1.72), (.20, 1.80), (.14, 1.90), (.30, 1.98), (.33, 2.06), (0, 2.08)]
    bend = lambda p: np.stack([p[:, 0] + .05 * np.sin(p[:, 1] * 2.1), p[:, 1], p[:, 2] + .04 * np.sin(p[:, 1] * 1.6 + 1)], 1)
    place(dents(lathe(fillet(foot, .05, 5), 40, warp=bend), .016, 2.6, 8, 51, .09), lathe([foot[i] for i in (1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14)], 10, warp=bend), "post", 1.0, dens=1.3)
    x0, z0 = bend(np.array([[0, 2.1, 0.]]))[0][[0, 2]]
    for k in range(4):
        a = math.radians(45 + 90 * k); c, s = math.cos(a), math.sin(a); pts = [(x0 + c * .25, 2.05, z0 + s * .25), (x0 + c * .33, 2.38, z0 + s * .33), (x0 + c * .24, 2.70, z0 + s * .24)]; place(coil(pts, .034, k, 8, 10), coil_low(pts, .036, 4, 5), "post", 1.0)
    cap = [(0, 2.68), (.36, 2.66), (.40, 2.73), (.22, 2.88), (.10, 3.0), (.13, 3.08), (.07, 3.16), (0, 3.17)]
    place(dents(lathe(fillet(cap, .03, 4), 36), .012, 3.2, 5, 52, .08).move(x=x0, z=z0), lathe(cap, 10).move(x=x0, z=z0), "brass", 1.0, dens=1.3)
    S.model("glass", (0, 0, 26)); ball_ = [(0, 2.07), (.17, 2.10), (.255, 2.28), (.255, 2.48), (.17, 2.65), (0, 2.68)]
    place(dents(lathe(fillet(ball_, .06, 5), 32), .008, 3, 3, 53, .08).move(x=x0, z=z0), lathe(ball_, 12).move(x=x0, z=z0), "glass", 1.0)


# ------------------------------------------------------------------ the gilded frame

L = 8.25
# z and y from the inner edge over a lip, a groove, a round moulding and a deep hollow up to a crown that hangs over it.
PROFILE = [(3.1, 0), (3.1, .85), (2.75, 1.15), (2.45, 1.2), (2.2, .95), (1.9, 1.3), (1.75, 1.85), (1.35, 2.1), (.9, 2.05), (.25, 2.6), (-.15, 3.6), (-.05, 4.6), (.35, 5.2), (1.0, 5.4), (1.3, 5.95), (1.0, 6.6), (.2, 6.9), (-.9, 6.6), (-1.6, 5.5), (-1.9, 3), (-2.0, 0)]


def frame():
    """One straight piece, 8.25 long, that repeats along the sides. The inner edge looks along +z. Then the crest and the corner, which stand on top."""
    S.model("framepiece", (0, 0, 40)); p = fillet([(0, y, z) for z, y in PROFILE], .16, 3); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); long = d[-1]
    def piece(n, m):
        rows = resample(p, m) if m > 40 else np.array([(0, y, z) for z, y in PROFILE]); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(rows, axis=0), axis=1))]); s *= long / s[-1]
        v = [(x, q[1], q[2]) for q in rows for x in np.linspace(-L / 2, L / 2, n)]; k = len(rows)
        f = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(k - 1) for j in range(n - 1)]
        return Geo(v, [q for q in f]), np.repeat(s, n)
    hi_, s = piece(420, 330); x = hi_.v[:, 0]; n = normals(hi_); w = 2 * math.pi / L
    # Carving: a rope on the lip, pearls on the round moulding, large leaves in the hollow, a ribbon on the crown. All repeat after 8.25.
    zy = hi_.v[:, 1:]; mark = lambda i: s[np.argmin((zy[:, 1] - PROFILE[i][0]) ** 2 + (zy[:, 0] - PROFILE[i][1]) ** 2)]       # length along the profile at one of its corners
    band = lambda i, j, e=.12: smoothstep(mark(i), mark(i) + e, s) * (1 - smoothstep(mark(j) - e, mark(j), s))
    a = .10 * band(1, 3) * np.abs(np.sin(x * w * 12 + s * 7)) ** .7
    mid = (mark(6) + mark(7)) / 2 + .05; pearl = np.maximum(0, 1 - ((np.mod(x, L / 20) / (L / 20) - .5) ** 2 * 7 + ((s - mid) / .26) ** 2)); a += .22 * np.sqrt(pearl)
    low, top = mark(8), mark(12); u = np.mod(x, L / 4) / (L / 4) - .5; t = (s - low) / (top - low)            # leaves: middle rib, lobes, curled tip
    lobe = .43 * np.sin(np.clip(t, 0, 1) * math.pi) ** .55 * (1 + .20 * np.sin(t * 34)); leaf_ = smoothstep(0, .10, lobe - np.abs(u)); rib = np.exp(-(u / .035) ** 2); vein = np.abs(np.sin((t * 6.5 - np.abs(u) * 5) * math.pi)) ** .6
    a += band(8, 12) * leaf_ * (.24 + .16 * rib + .09 * vein + .22 * smoothstep(.65, .95, t)); u2 = np.mod(x + L / 8, L / 4) / (L / 4) - .5
    bud = np.maximum(0, 1 - ((u2 / .13) ** 2 + ((t - .30) / .20) ** 2)); a += .30 * np.sqrt(bud) * band(8, 12)
    a += .15 * band(13, 16, .2) * np.sin(x * w * 8 + s * 2.4) ** 2 * (1 - .4 * np.sin(x * w * 16 + s * 4.8) ** 2)
    a += .035 * fbm(np.stack([np.cos(x * w) * 2.6, s, np.sin(x * w) * 2.6], 1), .7, 3, 5) + .012 * fbm(np.stack([np.cos(x * w) * 9, s * 7, np.sin(x * w) * 9], 1), 1, 2, 9)
    lo_, _ = piece(5, 0); S.hi(Geo(hi_.v + n * a[:, None], hi_.f), "gold"); S.lo(lo_, "gold", cage=.38, dens=.42, bone=1.0)
    # A shell with curled leaves: the crest in the middle of each side, and a wider one for the corners.
    S.model("crest", (0, 0, 60)); lumps = [ico(.62, 3).scale(1, 1.1, .55).move(y=.75, z=.1)]
    for k in range(-3, 4):
        an = k * 24; pts = [(0, .5, .1), (math.sin(math.radians(an)) * 1.0, .5 + math.cos(math.radians(an)) * 1.05, .18), (math.sin(math.radians(an)) * 1.62, .5 + math.cos(math.radians(an)) * 1.7, .02)]; lumps.append(sweep(spline(pts, 18), np.linspace(.20, .27, 18) * (1.12 if k == 0 else 1), 14))
    for sx in (-1, 1):
        for r0, turns, cx, cy in ((.62, 1.45, 1.75, .55), (.42, 1.4, 2.95, .32)):
            an = np.linspace(0, turns * 2 * math.pi, 40); rr = r0 * (1 - an / an[-1] * .82); line = np.stack([sx * (cx - np.cos(an) * rr), cy + np.sin(an) * rr, .08 + an * .015], 1); lumps.append(sweep(line, np.linspace(.21, .13, 40), 12))
        pts = [(sx * .5, .15, 0), (sx * 1.9, .05, .1), (sx * 3.6, .06, 0), (sx * 4.05, .30, 0)]; lumps.append(sweep(spline(pts, 24), np.linspace(.26, .10, 24), 12))
    whole = melt(lumps, .045, 3); fine = dents(whole, .02, 1.6, 12, 61, .16); S.hi(fine, "gold"); low = reduce(whole, 760); S.lo(low, "gold", cage=.10, dens=.8, bone=1.0, like=fine)


jail(); leaf(); lantern(); frame(); say(S.triangles()); S.heavy()
if not os.environ.get("BAKE_JOB") and MODE == "clay":
    S.picture(f"{OUT}/home-jail.png", [(-22, 12), (28, 8)], target=(0, 3, 0), span=11, only=["jail"] ); S.picture(f"{OUT}/home-parts.png", [(0, 5, (0, 2, 14), 5.5), (20, 8, (0, 1.6, 22), 4), (0, 12, (0, 3.2, 40), 10), (0, 5, (0, .9, 60), 9)])
    sys.exit()
if MODE == "bake": S.bake(up=2)
S.write(quality=(76, 78), low=(76, 84))
