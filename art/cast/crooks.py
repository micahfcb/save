"""The four kinds of crooks. As pals they are the same bodies: bright, without the mask, with a small cape.
    python art/cast/crooks.py <picture folder> [gray|color|pal|light|bake] [sneak shield dasher grabber]

Each kind asks one question, and its body gives the answer away.
  sneak    1.10 m  thin drop on long legs, tip-toe feet, a hood that hangs down to the knees. Runs and hides.
  shield   0.86 m  a barrel, wider than high, behind the lid of a paint can. The front is closed, the back is bare.
  dasher   0.78 m  a wedge that leans into the wind, hood swept back like a fin, the largest feet.
  grabber  1.38 m  heavy shoulders on a narrow foot, arms to the ground, hands as big as his face, a sack.
Checklist for all
 1. Filled black at 60 pixels, a stranger names all four apart.
 2. A drooping pointed hood with a rolled edge, and a dark mask. Big worried eyes, never angry slits.
 3. Thin arms, big gloves. Nothing sharp except the hood.
 4. Three looks each: a sewn patch, a scarf, buttons with one tooth. Same body, other clay.
 5. Lumpy on purpose: flat places, thumb holes, seams where hood and body meet.
"""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")      # more threads only wait for each other
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from parts import *
from studio import Studio

OUT = sys.argv[1]; DO = [a for a in sys.argv[2:] if a in ("gray", "color", "pal", "light", "bake", "mesh")] or ["gray"]; ONLY = [a for a in sys.argv[2:] if a not in DO] or ["sneak", "shield", "dasher", "grabber"]
SIDES = ((1, "L"), (-1, "R"))
side = lambda f, s: f if s > 0 else (lambda p: f(p * A(-1, 1, 1)))


def kinds():
    """All sizes in one place. body: (radius, height) turned around y, flat: depth/width, lean: how far the top goes to the front."""
    return {
        "sneak": dict(body=[(.075, .285), (.135, .315), (.162, .400), (.160, .500), (.140, .620), (.126, .740), (.128, .840), (.112, .930), (.070, .985), (.0, 1.005)], flat=.92, lean=.05, face=(.805, .046, .060, .060), hood=.715, rim=.017,
            tail=([(0, .940, -.03), (0, 1.060, -.075), (0, 1.075, -.190), (0, .950, -.265), (0, .760, -.285), (0, .640, -.262)], [.092, .070, .054, .042, .030, .018]), knob=(.034, (0, .612, -.255)),
            arm=(.158, .640, .160, .140, .023), hand=.92, leg=(.066, .330, .115), foot=(.044, .034, .115), cape=(.700, .34, .150), scarf=.690, toe=1),
        "shield": dict(body=[(.130, .120), (.225, .150), (.272, .260), (.282, .380), (.262, .510), (.215, .620), (.150, .690), (.070, .725), (.0, .732)], flat=.86, lean=.02, face=(.505, .066, .062, .066), hood=.440, rim=.022,
            tail=([(0, .660, -.02), (0, .765, -.045), (0, .815, -.115), (0, .770, -.190), (0, .700, -.200)], [.135, .088, .058, .040, .022]), knob=(.038, (0, .675, -.196)),
            arm=(.255, .430, .110, .100, .030), hand=1.05, leg=(.115, .165, .060), foot=(.070, .046, .100), cape=(.500, .30, .250), scarf=.415, toe=0),
        "dasher": dict(body=[(.080, .155), (.145, .180), (.180, .260), (.182, .350), (.166, .450), (.138, .540), (.090, .600), (.040, .628), (.0, .632)], flat=1.12, lean=.17, face=(.450, .054, .058, .060), hood=.385, rim=.018,
            tail=([(0, .560, .06), (0, .660, -.040), (0, .705, -.170), (0, .700, -.310), (0, .665, -.430)], [.110, .088, .066, .042, .010]), knob=None,
            arm=(.182, .390, .100, .095, .024), hand=.95, leg=(.080, .205, .085), foot=(.066, .050, .150), cape=(.420, .27, .165), scarf=.360, toe=0),
        "grabber": dict(body=[(.090, .215), (.140, .240), (.168, .330), (.200, .480), (.262, .660), (.318, .820), (.310, .950), (.235, 1.050), (.130, 1.100), (.0, 1.115)], flat=.78, lean=.07, face=(.900, .072, .064, .066), hood=.830, rim=.024,
            tail=([(0, 1.040, -.03), (0, 1.180, -.055), (0, 1.260, -.140), (0, 1.215, -.245), (0, 1.110, -.275)], [.150, .100, .068, .046, .024]), knob=(.042, (0, 1.080, -.272)),
            arm=(.295, .860, .270, .255, .036), hand=1.85, leg=(.085, .270, .105), foot=(.070, .046, .120), cape=(.860, .44, .290), scarf=.790, toe=0),
    }


def crook(st, kind, seed):
    K = kinds()[kind]; low, high = K["body"][0][1], K["body"][-1][1]; lean = lambda y: K["lean"] * smoothstep(low, high, y); fy, fx, ew, eh = K["face"]; hy = K["hood"]; tail, tr = K["tail"]
    pr = spline(K["body"], 34); pr[:, 0] = np.maximum(pr[:, 0], 0); core = turned(pr, flat=K["flat"]) if K["flat"] <= 1 else (lambda p, f=turned(pr): f(p / A(1, 1, K["flat"]))); body = bend(core, lambda p: p - np.column_stack([0 * p[:, 0], 0 * p[:, 0], lean(p[:, 1])]))
    touch = lambda x, y: onto(body, np.array([[x, y, .8]]), (0, 0, -1), far=0)[0]; R = max(r for r, _ in K["body"]); front = touch(0, fy)[2]
    # Bones
    ax, ay, up, down, ar = K["arm"]; lx, ly, knee = K["leg"]; st.bone("body", (0, low + .10, 0)); st.bone("head", (0, hy - .06, lean(hy) * .8), "body"); st.bone("hood1", tail[1], "head"); st.bone("hood2", tail[-3], "hood1")
    for s, n in SIDES: st.bone("arm" + n, (s * ax, ay, lean(ay)), "head" if kind != "shield" else "body"); st.bone("fore" + n, (s * (ax + .012), ay - up, lean(ay)), "arm" + n); st.bone("hand" + n, (s * (ax + .018), ay - up - down, lean(ay)), "fore" + n); st.bone("leg" + n, (s * lx, ly, .0), "body"); st.bone("foot" + n, (s * lx, .055, .0), "leg" + n)
    cy, cl, cw = K["cape"]; cz = -float(onto(body, np.array([[0, cy, -.9]]), (0, 0, 1), far=0)[0][2]); st.bone("cape1", (0, cy, -cz), "head"); st.bone("cape2", (0, cy - cl * .45, -cz - .03), "cape1")
    soft = lambda v: ("head", "body", smoothstep(hy - .02, low + .12, v[:, 1])); pad = .04
    box = ((-R - pad, low - pad, -R * 1.25 - pad), (R + pad, high + pad, R * 1.25 + pad + K["lean"]))
    # Body and hood
    belly = lambda g: push(g, .010 * np.exp(-((g.v[:, 1] - (low + hy) / 2) / .10) ** 2) * noise(g.v, 5, seed)); sculpt(st, body, box, 230, "main", step=.004, hand=dict(seed=seed, size=.075, plane=.38, thumbs=9, thumb=.034, deep=.0046), extra=belly, bone=soft, cage=.018, far=.34)
    # The rim of the hood: above the eyes at the front, low at the back.
    hf = fy + eh * .98; rim_y = lambda z, y: hf + (hy - hf) * np.clip((front - z) / (front + R), 0, 1.1); edge = lambda p: rim_y(p[:, 2] - lean(p[:, 1]) + lean(fy), p[:, 1]) - p[:, 1]
    shell = both(grow(body, .020), lambda p: edge(p), k=.012); hood = weld(shell, rope(spline(tail, 26), np.interp(np.linspace(0, 1, 26), np.linspace(0, 1, len(tr)), tr)), k=.05)
    zs = [t[2] for t in tail]; hb = ((-R - pad - .02, min(hy - .25, min(t[1] for t in tail) - .03), min(zs) - .06), (R + pad + .02, max(t[1] + r for t, r in zip(tail, tr)) + .03, R * 1.25 + .07 + K["lean"]))
    H = np.array(tail)
    def hang(v):         # head, then two joints down the tail. What lies on the skull stays on the skull, also below a tail that hangs down the back.
        line = spline(tail, 40); t = np.argmin(np.linalg.norm(v[:, None] - line[None], axis=2), 1) / 39 * smoothstep(.028, .075, body(v)); a = 1 / (len(tail) - 1); b = (len(tail) - 3) / (len(tail) - 1)
        w1 = smoothstep(a * .35, a * 1.3, t); w2 = smoothstep(b - .10, b + .12, t); return np.where(w2 > 0, "hood1", "head"), np.where(w2 > 0, "hood2", "hood1"), np.where(w2 > 0, w2, w1)
    wrinkles = lambda g: push(g, np.sin(np.linalg.norm(g.v - H[0], axis=1) * 78 + noise(g.v, 7, seed) * 1.6) * .0042 * smoothstep(tail[0][1] - .02, tail[1][1], g.v[:, 1] - (g.v[:, 2] < -.12) * -.3)); sculpt(st, hood, hb, 330, "second", step=.0042, hand=dict(seed=seed + 1, size=.06, plane=.35, thumbs=7, thumb=.030, deep=.0040), extra=wrinkles, bone=hang, cage=.018, dens=1.05, far=.33)
    def hem(k):
        t = np.linspace(0, TAU, k + 1)[:-1]; d = np.column_stack([np.sin(t), 0 * t, np.cos(t)]); y = np.full(k, hf)
        for _ in range(6): q = onto(grow(body, .020), d * .9 + np.column_stack([0 * t, y, lean(y)]), -d, far=0); y = rim_y(q[:, 2] - lean(q[:, 1]) + lean(fy), y)
        return onto(grow(body, .016), d * .9 + np.column_stack([0 * t, y, lean(y)]), -d, far=0)
    st.lump(handmade(_loop(hem(160), K["rim"], 14), seed=seed, size=.028, plane=.35, rough=.001, thumbs=5, thumb=.018, deep=.003), _loop(hem(18), K["rim"], 5), "trim", bone="head", cage=.010, dens=.7, far=.5)
    if K["knob"]: r, c = K["knob"]; st.lump(handmade(ball(r, 60, 32), seed=seed, size=.025, plane=.35, rough=.001).move(*c), ico(r * 1.03, 1).move(*c), "trim", bone="hood2", cage=.007, dens=.7, far=.45)
    # Face: beads, a mask with a loose end on each side, mouths
    for s, n in SIDES: p = touch(s * fx, fy); g = slope(body, p[None])[0]; yaw = math.degrees(math.atan2(g[0], g[2])); pit = -math.degrees(math.atan2(g[1], math.hypot(g[0], g[2]))) * .6; big = 1.10 if s > 0 else .93; eye(st, p - A(0, 0, .012), (ew * big, eh * big, .040 * big), "head", yaw=yaw * .7, pitch=pit, n=16)
    band = both(grow(body, .015), slab((0, fy, .3), (.6, eh * 1.12, .3), .01), k=.012); band = cut(band, mirror(egg(tuple(touch(fx, fy)), (ew * 1.02, eh * 1.0, .09))), k=.010); sculpt(st, band, ((-R - pad, fy - eh * 1.5, lean(fy) - .02), (R + pad, fy + eh * 1.5, front + .06)), 170, "dark", step=.0036, coarse=.009, hand=dict(seed=seed + 2, size=.04, plane=.35, rough=.001), bone="head", group=MASK, cage=.010, dens=.7, aside=(0, 0, 1.6), far=.35)
    my = fy - eh * 1.78; mouth(st, body, (0, my, front), fx * .86, "head", only=("smile", "grin", "oh", "shout", "wobble", "sad", "grit"), lips="second", points=7, sides=4)
    # Arms and gloves
    for s, n in SIDES:
        zc = lean(ay); ap = lambda k: spline([(s * (ax - .03), ay + .012, zc), (s * (ax + .012), ay - up, zc - .004), (s * (ax + .018), ay - up - down + .01, zc)], k); aa = np.interp(np.linspace(0, 1, 7), [0, .5, 1], [ar * 1.12, ar * .92, ar * .86])
        g = handmade(sweep(ap(70), np.interp(np.linspace(0, 1, 70), np.linspace(0, 1, 7), aa), 60, up=(0, 0, 1)), seed=seed + 3 + s, size=.035, plane=.3, thumbs=3, thumb=.02, deep=.0025); st.lump(g, sweep(ap(6), np.interp(np.linspace(0, 1, 6), np.linspace(0, 1, 7), aa), 6, caps=False, up=(0, 0, 1)), "main", bone=two("arm" + n, "fore" + n, ay - up + .03, ay - up - .03), cage=.008, aside=(s * .6, 0, 0), far=.5)
        hz = K["hand"]; hc = (ax + .018, ay - up - down - .004, zc); lo_, hi_ = A(hc[0] - .075 * hz, hc[1] - .165 * hz, hc[2] - .085 * hz), A(hc[0] + .055 * hz, hc[1] + .055 * hz, hc[2] + .105 * hz); lo_, hi_ = (lo_, hi_) if s > 0 else (lo_ * A(-1, 1, 1), hi_ * A(-1, 1, 1)); lo_, hi_ = np.minimum(lo_, hi_), np.maximum(lo_, hi_)
        cuffed = weld(hand(1, hc, hz), ring((hc[0], hc[1] + .030 * hz, hc[2]), .026 * hz, .012 * hz), k=.004); sculpt(st, side(cuffed, s), (lo_, hi_), 130 if hz < 1.4 else 190, "third", step=.0030 * max(1, hz * .8), coarse=.0062 * max(1, hz * .8), hand=dict(seed=seed + 5 + s, size=.030 * hz, plane=.28, thumbs=2, thumb=.02 * hz, deep=.002), bone="hand" + n, cage=.008, aside=(s * .6, 0, 0), far=.7)
        fw, fh, fl = K["foot"]; T = lambda x, y, z: (lx + x + z * .16, y, z); leg = rope([T(0, ly + .03, 0), T(0, .055, .0)], [.036 if kind != "sneak" else .029, .030 if kind != "sneak" else .022]); toe = egg(T(0, fh, fl * .48), (fw, fh, fl), (0, 9, 0))
        if K["toe"]: toe = weld(toe, rope([T(0, fh, fl * 1.1), T(0, fh * 1.7, fl * 1.62), T(0, fh * 3.0, fl * 1.72)], [.024, .017, .008]), k=.03)
        shoe = cut(weld(toe, egg(T(0, fh * 1.35, -.004), (fw * .86, fh * 1.15, fw * .95)), k=.03), below(.004), k=.008)
        lz = lambda k: spline([(s * p_[0], p_[1], p_[2]) for p_ in (T(0, ly + .03, 0), T(0, (ly + .055) / 2, .006), T(0, .055, 0))], k); lr = (.036, .030) if kind != "sneak" else (.029, .022); st.lump(handmade(sweep(lz(50), np.linspace(*lr, 50), 50, up=(0, 0, 1)), seed=seed + 7 + s, size=.03, plane=.3), sweep(lz(3), np.linspace(*lr, 3), 6, caps=False, up=(0, 0, 1)), "main", bone=two("leg" + n, "foot" + n, .11, .05), cage=.008, dens=.8, aside=(s * .6, 0, 0), far=.6)
        b0, b1 = A(lx - fw * 1.7, -.006, -fw * 1.4), A(lx + fw * 1.7 + fl * .3, fh * 3.6 if K["toe"] else fh * 3.0, fl * (2.0 if K["toe"] else 1.65)); b0, b1 = (b0, b1) if s > 0 else (b0 * A(-1, 1, 1), b1 * A(-1, 1, 1)); sculpt(st, side(shoe, s), (np.minimum(b0, b1), np.maximum(b0, b1)), 110, "shoe", step=.0032, coarse=.008, hand=dict(seed=seed + 9 + s, size=.036, plane=.35, thumbs=3, thumb=.022, deep=.003), bone="foot" + n, cage=.009, dens=.9, aside=(s * .6, 0, 0), far=.36)
    # A small cape for pals
    def cloth(d, off, flip):
        k, m = (90, 60) if d else (8, 3); U, V = np.meshgrid(np.linspace(-1, 1, k + 1), np.linspace(0, 1, m + 1)); a_ = U * (1.35 - .45 * V); rx = cw * (.80 + .42 * V); rz = cz * (1.0 + .30 * V) + .012; f_ = np.cos(U * math.pi * 3) * .020 * V
        P = np.stack([np.sin(a_) * (rx + f_), cy + .01 - cl * V + .03 * U ** 2 * V, -np.cos(a_) * (rz + f_) + lean(cy) * .5 * (1 - np.cos(a_))], -1).reshape(-1, 3); f = [(j * (k + 1) + i, j * (k + 1) + i + 1, (j + 1) * (k + 1) + i + 1, (j + 1) * (k + 1) + i) for j in range(m) for i in range(k)]; g = Geo(P, f); n = normals(g); n = n if n[:, 2].mean() < 0 else -n; g = Geo(P + n * off, f); g = g if normals(g)[:, 2].mean() < 0 else g.flip(); return g.flip() if flip else g
    cb = lambda v: ("cape1", "cape2", smoothstep(cy - cl * .15, cy - cl * .75, v[:, 1]))
    for off, flip, slot in ((.006, False, "cape"), (-.006, True, "lining")): st.lump(handmade(cloth(True, off, flip), seed=seed, size=.05, plane=.25, thumbs=5, thumb=.026, deep=.0026), cloth(False, off, flip), slot, bone=cb, group=CAPE, cage=.010, dens=.8 if not flip else .5, aside=(0, 0, -1.5 if not flip else -2.5), far=.45)
    st.lump(handmade(ball(.026, 40, 20), size=.02, plane=.3).move(0, K["scarf"], touch(0, K["scarf"])[2] + .010), ico(.027, 1).move(0, K["scarf"], touch(0, K["scarf"])[2] + .010), "trim", bone="head", group=CAPE, cage=.006, dens=.6, far=.4)
    # Look A: a sewn patch. B: a scarf. C: buttons and one tooth
    py = (low + hy) / 2 - .01; patch = lambda k, h: _on(body, np.array([(x, y) for x, y in (fillet([(-.055, -.050), (.050, -.058), (.060, .046), (-.046, .056)], .014, 5, True) if k else np.array([(-.055, -.050), (.050, -.058), (.060, .046), (-.046, .056)]))]) + (R * .32, py), h, k)
    st.lump(patch(True, .009), patch(False, .009), "accent", bone=soft, group=LOOK_A, cage=.008, dens=.7, aside=(0, 0, 2.4), far=.6)
    for x, y in ((-.045, 0), (.052, -.01), (0, .053), (0, -.054)): q = touch(R * .32 + x, py + y); st.lump(None, sweep([q + A(-.014, -.004, .008), q + A(.014, .004, .008)], .0048, 4, up=(0, 0, 1)), "white", bone=soft, group=LOOK_A, dens=.3, far=0)
    sy = K["scarf"]; wrap = lambda d: _loop(onto(body, np.stack([np.sin(t := np.linspace(0, TAU, (120 if d else 14) + 1)[:-1]) * .9, np.full(len(t), sy) + .012 * np.sin(t * 2), np.cos(t) * .9 + lean(sy)], 1), -np.stack([np.sin(t), 0 * t, np.cos(t)], 1), far=0), .030, 14 if d else 5)
    st.lump(handmade(wrap(True), seed=seed, size=.03, plane=.35, thumbs=4, thumb=.02, deep=.003), wrap(False), "accent", bone="head", group=LOOK_B, cage=.010, dens=.7, aside=(0, 0, 2.4), far=.5)
    q = touch(-R * .3, sy); st.lump(None, sweep(spline([q + A(0, .01, .02), q + A(-.02, -.06, .035), q + A(-.012, -.125, .030)], 4), [.022, .032, .030, .012], 5), "accent", bone="head", group=LOOK_B, dens=.6, far=.6)
    for i in range(3 if kind != "dasher" else 2): q = touch(0, hy - .10 - i * (.085 if kind != "shield" else .070)); g = slope(body, q[None])[0]; st.lump(None, lathe([(0, .012), (.018, .010), (.024, 0)][::-1], 8).rot("x", 90 + math.degrees(math.atan2(-g[1], g[2]))).move(*q), "accent", bone=soft, group=LOOK_C, dens=.5, gloss=.6, far=.5)
    q = touch(fx * .32, my); st.lump(None, bevel(box_(.026, .034, .014), .006, 1).move(q[0], q[1] + .006, q[2] + .008), "white", bone="head", group=LOOK_C, dens=.5, far=.4)
    if kind == "shield": lid(st, seed)
    if kind == "grabber": sack(st, seed, K)


from geo import box as box_


def _loop(points, r, m):
    """A closed roll."""
    p = np.asarray(points); n = len(p); t = np.roll(p, -1, 0) - np.roll(p, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None]; c = p.mean(0); out = p - c; out -= t * (out * t).sum(1)[:, None]; out /= np.linalg.norm(out, axis=1)[:, None]; w = np.cross(t, out); v, f = [], []
    for i in range(n):
        for j in range(m): a = j / m * TAU; v.append(p[i] + (out[i] * math.cos(a) + w[i] * math.sin(a)) * r)
    for i in range(n):
        for j in range(m): i2, j2 = (i + 1) % n, (j + 1) % m; f.append((i * m + j, i * m + j2, i2 * m + j2, i2 * m + j))
    g = Geo(v, f, [((i * m), ((i + 1) % n) * m) for i in range(n)] + [(j, (j + 1) % m) for j in range(m)]); return g if ((normals(g) * (g.v - np.repeat(p, m, 0))).sum()) > 0 else g.flip()


def _on(field, o, h, fine):
    """A flat piece laid on the body: outline o seen from the front."""
    o = o if _turn_(o) > 0 else o[::-1]; k = len(o); mid = o.mean(0); rows = [(1.0, -.004), (.98, h), (.5, h * 1.15)] if not fine else [(1.02, -.003), (1.0, h * .5), (.96, h), (.6, h * 1.1), (.3, h * 1.15)]; v = []
    for q, d in rows: x = mid + (o - mid) * q; p = onto(field, np.column_stack([x, np.full(k, .9)]), (0, 0, -1), far=0); n = slope(field, p); v.append(p + n / np.linalg.norm(n, axis=1)[:, None] * d)
    p = onto(field, np.array([[*mid, .9]]), (0, 0, -1), far=0); v.append(p + A(0, 0, h * 1.15)); m = len(rows); f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(m - 1) for i in range(k)] + [((m - 1) * k + i, (m - 1) * k + (i + 1) % k, m * k) for i in range(k)]; g = Geo(np.vstack(v), f); return handmade(g, size=.03, plane=.2) if fine else g


def _turn_(l): x, y = l[:, 0], l[:, 1]; return np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))


def lid(st, seed):
    """The lid of a paint can: a pressed step, a rolled rim, dents, and paint that ran over the edge."""
    c = A(0, .400, .420); st.bone("prop", c, "body"); disc = lambda d: lathe([(0, .022), (.170, .022), (.186, .030), (.200, .030), (.212, .008), (.262, .006), (.276, .020), (.290, .022), (.298, .010), (.294, -.012), (.270, -.018), (.0, -.014)][::-1] if not d else spline([(.0, .022), (.165, .022), (.182, .030), (.200, .031), (.211, .010), (.260, .006), (.274, .021), (.290, .023), (.300, .008), (.292, -.014), (.265, -.018), (.0, -.014)], 160)[::-1], 120 if d else 18).rot("x", 90)
    def fix(g): return g if normals(g)[np.argmax(g.v[:, 2])][2] > 0 else g.flip()
    hi = fix(disc(True)); v = hi.v; rng = np.random.RandomState(4); d = np.zeros(len(v))
    for _ in range(7): q = rng.uniform(-.24, .24, 2); d -= .007 * np.exp(-((v[:, 0] - q[0]) ** 2 + (v[:, 1] - q[1]) ** 2) / rng.uniform(.0006, .0022))
    hi = Geo(v + A(0, 0, 1) * (d + noise(v, 12, 3) * .0018)[:, None], hi.f); st.lump(hi.move(*c), fix(disc(False)).move(*c), "metal", bone="prop", group=PROP, cage=.014, dens=1.0, gloss=.72, aside=(0, 0, 2.2), far=.45)
    drip = weld(egg((-.085, .205, .018), (.120, .060, .020), (0, 0, 24)), *[rope([(x, y, .020), (x + .004, y - l, .020)], [r, r * .8]) for x, y, l, r in ((-.150, .150, .100, .017), (-.095, .180, .210, .021), (-.040, .200, .120, .016), (.005, .225, .060, .018))], k=.02); drip = both(drip, lambda p: np.hypot(p[:, 0], p[:, 1]) - .304, k=.01)
    sculpt(st, move(drip, *c), (c + A(-.32, -.10, -.03), c + A(.10, .33, .07)), 190, "accent", step=.0034, coarse=.008, hand=dict(seed=seed, size=.03, plane=.25), gloss=.8, bone="prop", group=PROP, cage=.012, dens=.8, aside=(0, 0, 2.2), far=.4)
    h = lambda d: sweep(spline([(-.075, 0, -.012), (-.055, 0, -.060), (.055, 0, -.060), (.075, 0, -.012)], 30 if d else 6), .013, 16 if d else 5, up=(0, 1, 0)).move(*c); st.lump(h(True), h(False), "dark", bone="prop", group=PROP, cage=.006, dens=.5, aside=(0, 0, 2.2), far=0)


def sack(st, seed, K):
    """A coarse sack, open at the top, held by the rim."""
    ax, ay, up, down, _ = K["arm"]; c = A(0, .42, .40); st.bone("prop", c + A(0, .19, 0), "head"); st.bone("sack", c + A(0, .0, 0), "prop")
    pr = [(.0, -.200), (.110, -.195), (.185, -.140), (.205, -.030), (.175, .080), (.150, .150), (.178, .205)]
    def bag(d, inner):
        p = spline(pr, 60 if d else 8); p[:, 0] = np.maximum(p[:, 0] - (.016 if inner else 0), 0); p[0, 0] = 0; k = 140 if d else 14; g = lathe(p, k); a = np.arctan2(g.v[:, 0], g.v[:, 2]); w = 1 + .055 * np.cos(a * 7) * smoothstep(-.12, .15, g.v[:, 1]); g = Geo(g.v * np.column_stack([w, np.ones(len(w)), w]), g.f, g.seams); return g.flip() if inner else g
    weave = lambda g: push(g, (np.abs(np.sin(np.arctan2(g.v[:, 0], g.v[:, 2]) * 34)) + np.abs(np.sin(g.v[:, 1] * 150)) - 1.2) * .0022); sb = lambda v: ("prop", "sack", smoothstep(c[1] + .14, c[1] - .02, v[:, 1]))
    st.lump(weave(handmade(bag(True, False), seed=seed, size=.06, plane=.3, thumbs=5, thumb=.03, deep=.004)).move(*c), bag(False, False).move(*c), "lining", bone=sb, group=PROP, cage=.014, dens=.8, aside=(0, 0, 2.6), far=.4); st.lump(None, bag(False, True).move(*c), "mouth", bone=sb, group=PROP, dens=.3, aside=(0, 0, 3.6), far=.4)
    t = lambda k: np.arange(k) / k * TAU; rim = lambda d: _loop(np.stack([np.sin(q := t(120 if d else 14)) * .172 * (1 + .055 * np.cos(q * 7)), .206 + 0 * q, np.cos(q) * .172 * (1 + .055 * np.cos(q * 7))], 1) + c, .019, 14 if d else 5); st.lump(handmade(rim(True), size=.025, plane=.3), rim(False), "trim", bone="prop", group=PROP, cage=.008, dens=.6, aside=(0, 0, 2.6), far=.5)


PLUM = dict(main="#7d4a86", second="#54306b", third="#3b2350", trim="#8f5a9c", shoe="#33203f", dark="#1d1428", accent="#e8a53a", white="#efe6d6", mouth="#2a1024", tongue="#c9566a", eye="#f4efe2", metal="#aab0ba", cape="#d23b3b", lining="#c9a878")
PAL = dict(PLUM, main="#ff9d2e", second="#18b0a4", third="#fff0d8", trim="#ffd23a", shoe="#e2503a", cape="#e23a4e", lining="#ffd23a")
VIEW = {"sneak": ((0, .60, 0), 1.45), "shield": ((0, .46, .08), 1.2), "dasher": ((0, .40, 0), 1.1), "grabber": ((0, .70, .05), 1.75)}

if __name__ == "__main__":
    if "bake" in DO or "mesh" in DO:
        st = Studio("crooks", 1024, slots(), thin=.75, least=36)      # up to 76 of them are in view
        for i, n in enumerate(ONLY): st.model(n, (i * 14, 0, 0)); crook(st, n, 200 + 20 * i)
        if "bake" in DO: st.bake()
        st.write(quality=75)
    else:
        for i, n in enumerate(ONLY):
            views = [(25, 8), (90, 8), (180, 14), (215, 24)]; at, span = VIEW[n]
            for tag, colors, groups in (("color", PLUM, (0, MASK, LOOK_A, PROP, 13)), ("pal", PAL, (0, CAPE, 9))):
                if tag in DO or (tag == "color" and "gray" in DO) or (tag == "color" and "light" in DO):
                    st = Studio(n, 1024, slots(**colors)); crook(st, n, 200 + 20 * i); say(n, st.triangles())
                    if "gray" in DO: st.picture(f"{OUT}/{n}-gray", views, at, span, gray=True, groups=groups)
                    if tag in DO: st.picture(f"{OUT}/{n}-{tag}", views, at, span, groups=groups)
                    if "light" in DO: st.picture(f"{OUT}/{n}-light", views, at, span, groups=groups, light=True)
