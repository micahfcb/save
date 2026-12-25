"""Super Lamine and Super Sprinkle.
    python art/cast/heroes.py <picture folder> [gray|color|light|bake] [lamine|sprinkle]

Checklist, Super Lamine (1.62 m, front +z)
 1. 3.5 heads tall. Long legs, broad flat back, large hands and feet. Not a doll with a ball for a head.
 2. The back is the show side: YAMAL in raised letters, 0.12 m high, over at least 80% of the back's width.
 3. Hair: short, straight, combed forward from a crown whorl, cut with a tool into thick strands. Uneven neckline. Never a helmet.
 4. Yellow rolls at neck, sleeves and hem, a yellow roll down each side of the shorts. No badge, no maker's mark.
 5. Red socks with a yellow cuff, turquoise cleats with a pale sole and six studs, because the soles face the camera in flight.
 6. Ears stick out from the hair, so that the head reads as a head from behind.
 7. Flat places from fingers and a few big fingerprints on shirt, shorts and hair. Never one smooth curve over 15 cm.
Checklist, Super Sprinkle (1.27 m)
 1. Three heads tall, wide skirt, small feet in cuffed boots. The outline differs from his: bunches, tiara points, cape.
 2. Two bunches like fat drops, tied with pink fluff. A fringe.
 3. Silver tiara with five points on a pink fluff ring. Seen from behind the points still show over the hair.
 4. The cape is a thick slab, red outside and blue inside, with a rolled collar and a hem dotted with sprinkles.
 5. A belt with sprinkle bombs at both hips.
"""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")      # more threads only wait for each other
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from parts import *
from studio import Studio

OUT = sys.argv[1]; DO = [a for a in sys.argv[2:] if a in ("gray", "color", "light", "bake", "mesh")] or ["gray"]; ONLY = [a for a in sys.argv[2:] if a not in DO] or ["lamine", "sprinkle"]
B = lambda x, y0, y1, z0, z1: ((-x, y0, z0), (x, y1, z1))
SIDES = ((1, "L"), (-1, "R"))


def side(f, s): return f if s > 0 else (lambda p: f(p * A(-1, 1, 1)))
def boxs(s, x0, x1, y0, y1, z0, z1): return ((x0, y0, z0), (x1, y1, z1)) if s > 0 else ((-x1, y0, z0), (-x0, y1, z1))


def strands(crown, count, deep, swirl=2.2, seed=0, end=None):
    """Tool marks that run from the crown to the tips."""
    crown = A(*crown)
    def f(g):
        q = g.v - crown; a = np.arctan2(q[:, 0], q[:, 2]); r = np.linalg.norm(q, axis=1); w = a * count / TAU + swirl * np.exp(-r / .07) + noise(g.v, 7, seed) * .55
        big = np.abs(np.sin(w * math.pi)) ** .7; small = np.abs(np.sin(w * math.pi * 3.1 + 1)) ** .8; fade = smoothstep(.0, .05, r)
        return push(g, deep * fade * ((big - .75) * 1.0 + (small - .6) * .38))
    return f


def skeleton(st, at, extra=()):
    """at: name -> place of the left joint. The right one is mirrored."""
    st.bone("hips", at["hips"]); st.bone("chest", at["chest"], "hips"); st.bone("head", at["head"], "chest")
    for s, n in SIDES:
        P = lambda k: A(*at[k]) * A(s, 1, 1)
        for name, key, parent in (("arm", "arm", "chest"), ("fore", "fore", "arm"), ("hand", "hand", "fore"), ("leg", "leg", "hips"), ("shin", "shin", "leg"), ("foot", "foot", "shin")): st.bone(name + n, P(key), parent + (n if parent not in ("chest", "hips") else ""))
        st.bone("brow" + n, P("brow"), "head")
    for name, pos, parent in extra: st.bone(name, pos, parent)


def lamine(st):
    skeleton(st, dict(hips=(0, .64, 0), chest=(0, .80, 0), head=(0, 1.13, 0), arm=(.205, 1.02, 0), fore=(.232, .80, 0), hand=(.240, .615, 0), leg=(.095, .60, 0), shin=(.100, .355, 0), foot=(.100, .115, 0), brow=(.07, 1.44, .15)), [("tuft", (0.02, 1.56, -.03), "head")])
    # Head
    head = weld(egg((0, 1.375, -.005), (.172, .185, .172)), egg((0, 1.262, .032), (.128, .110, .122)), k=.09)
    head = weld(head, mirror(egg((.082, 1.275, .085), (.055, .045, .045))), k=.05); head = cut(head, mirror(egg((.070, 1.358, .205), (.052, .052, .050))), k=.03)
    face = head; head = weld(head, egg((0, 1.305, .163), (.027, .023, .030)), k=.014)
    ear = side(cut(egg((.180, 1.335, -.012), (.024, .050, .040), (0, -22, 0)), egg((.200, 1.338, .004), (.012, .030, .022), (0, -22, 0)), k=.008), 1); head = weld(head, mirror(ear), k=.012)
    head = weld(head, roll((0, 1.07, -.012), (0, 1.22, -.005), .064, .060), k=.03)
    sculpt(st, head, B(.215, 1.07, 1.57, -.19, .20), 760, "skin", step=.0036, hand=dict(seed=3, size=.055, plane=.22, thumbs=5, thumb=.03, deep=.0022, rough=.0007, keep=lambda v: .6 * (v[:, 2] > .12)), bone="head", cage=.014, dens=1.25, far=.34)
    for s, n in SIDES:
        eye(st, (s * .070, 1.352, .139), (.046, .056, .034), "head", yaw=s * 17)
        brow = lambda p: rope([(.028, 1.426, .176), (.068, 1.441, .168), (.114, 1.419, .138)], [.0135, .0175, .010])(p); sculpt(st, side(brow, s), boxs(s, .0, .14, 1.39, 1.475, .10, .20), 44, "hair", step=.0028, coarse=.008, hand=dict(size=.02, plane=.2, rough=.0008), bone="brow" + n, cage=.006, far=.5)
    mouth(st, face, (0, 1.245, .16), .058, "head")
    # Hair: a thick cap, locks forward, tips at the neck, a stubborn tuft on the crown
    cap = egg((0, 1.405, -.022), (.199, .200, .200)); cap = cut(cap, egg((0, 1.290, .172), (.172, .180, .165)), k=.03); cap = cut(cap, below(1.245), k=.03); cap = cut(cap, mirror(egg((.200, 1.325, .010), (.050, .062, .060))), k=.02); locks = []
    for x, dx, y, r in ((-.140, .004, 1.408, .030), (-.100, .030, 1.428, .034), (-.056, .044, 1.440, .036), (-.008, .052, 1.436, .038), (.044, .046, 1.452, .035), (.092, .034, 1.436, .032), (.138, .012, 1.404, .029)):
        z = .172 - abs(x) * .42; up = 1.560 - max(0, abs(x) - .05) * .95; locks.append(rope([(x, up, z - .095), (x + dx * .3, up - .052, z - .022), (x + dx, y, z + .012)], [r, r * .92, .006]))
    for i, x in enumerate(np.linspace(-.145, .145, 8)): z = -.165 + abs(x) ** 2 * 3.4; L = (.030, .010, .034, .016, .026, .008, .030, .014)[i]; locks.append(rope([(x, 1.32, z), (x * 1.0, 1.262, z + .004), (x * .96 + .008, 1.222 - L * .7, z + .018)], [.034, .029, .005]))
    for s in (1, -1): locks.append(rope([(s * .176, 1.42, .055), (s * .182, 1.355, .060), (s * .172, 1.300 + .012 * s, .070)], [.024, .020, .005]))
    hair = weld(cap, *locks, k=.014)
    sculpt(st, hair, B(.225, 1.17, 1.625, -.235, .225), 900, "hair", step=.0036, coarse=.008, hand=dict(seed=5, size=.05, plane=.25, thumbs=6, thumb=.032, deep=.003), extra=strands((.022, 1.60, -.045), 34, .0075), bone="head", cage=.020, dens=1.1, far=.32)
    tuft = weld(rope([(.02, 1.575, -.05), (.035, 1.625, -.05), (.075, 1.650, -.030)], [.030, .021, .005]), rope([(.00, 1.575, -.06), (-.010, 1.620, -.075), (.012, 1.660, -.085)], [.026, .017, .005]), rope([(-.03, 1.575, -.03), (-.055, 1.607, -.02), (-.075, 1.605, .015)], [.024, .015, .005]), k=.012)
    sculpt(st, tuft, B(.11, 1.555, 1.68, -.12, .05), 110, "hair", step=.003, coarse=.007, hand=dict(size=.025, plane=.3), bone="tuft", cage=.010, far=.4)
    # Shirt
    pr = spline([(.150, .632), (.174, .640), (.166, .690), (.163, .760), (.184, .850), (.212, .930), (.216, .985), (.192, 1.045), (.122, 1.092), (.072, 1.110)], 40); flat = .62
    cloth = weld(turned(pr, flat=flat), mirror(egg((.172, 1.015, 0), (.072, .068, .072))), k=.05); cloth = weld(cloth, mirror(egg((.08, .965, -.075), (.085, .085, .055))), k=.06); cloth = cut(cloth, egg((0, 1.13, .01), (.078, .045, .070)), k=.012)
    def folds(g):
        v = g.v; side_ = smoothstep(.06, .16, np.abs(v[:, 0])); low = smoothstep(.84, .70, v[:, 1]); w = np.sin(v[:, 1] * 88 + np.abs(v[:, 0]) * 24 + noise(v, 5, 2) * 2.0); pull_ = np.exp(-((v[:, 1] - .955 + np.abs(v[:, 0]) * -.25) / .05) ** 2) * smoothstep(.09, .17, np.abs(v[:, 0])) * np.sin(v[:, 1] * 120 + v[:, 0] * 60)
        return push(g, w * .0055 * side_ * low + w * .0022 * low + pull_ * .003 * (v[:, 2] > -.02))
    sculpt(st, cloth, B(.255, .575, 1.125, -.15, .15), 640, "main", step=.0038, hand=dict(seed=11, size=.075, plane=.32, thumbs=9, thumb=.036, deep=.0038), extra=folds, bone=two("chest", "hips", .86, .72), cage=.018, dens=1.25, far=.32)
    name_on_back(st, "YAMAL", cloth, .925, .350, .172, "trim", "cape", "chest", raise_=.0135, arc=.008)
    around = lambda y, r, k: both(grow(cloth, r), slab((0, y, 0), (.4, k, .4), .004), k=.012)
    sculpt(st, around(.648, .010, .015), B(.22, .61, .69, -.16, .16), 150, "trim", step=.0032, coarse=.009, hand=dict(size=.03, plane=.3, rough=.001), bone="hips", cage=.010, far=.4)
    sculpt(st, ring((0, 1.094, .004), .074, .017, (8, 0, 0), .86), B(.12, 1.05, 1.14, -.12, .12), 150, "trim", step=.003, coarse=.008, hand=dict(size=.03, plane=.3), bone="chest", cage=.008, far=.35)
    # Arms, hanging
    for s, n in SIDES:
        S = lambda f: side(f, s)
        sleeve = cut(rope([(.190, 1.024, 0), (.218, .960, 0), (.232, .895, 0)], [.070, .074, .080]), below(.888), k=.008)
        sculpt(st, S(sleeve), boxs(s, .10, .33, .87, 1.11, -.10, .10), 190, "main", step=.0036, hand=dict(seed=20 + s, size=.05, plane=.35, thumbs=3, thumb=.03, deep=.0035), extra=lambda g: push(g, np.sin(g.v[:, 1] * 95 + g.v[:, 2] * 25) * .003 * smoothstep(1.03, .93, g.v[:, 1])), bone="arm" + n, cage=.014, aside=(s * .5, 0, 0), far=.4)
        sculpt(st, S(ring((.234, .891, 0), .071, .013, (0, 0, 10))), boxs(s, .13, .34, .86, .92, -.10, .10), 120, "trim", step=.003, coarse=.008, hand=dict(size=.03, plane=.3), bone="arm" + n, cage=.008, aside=(s * .5, 0, 0), far=.35)
        arm = rope(spline([(.226, .930, 0), (.232, .800, -.004), (.240, .640, .002)], 9), np.interp(np.linspace(0, 1, 9), [0, .25, .5, .7, 1], [.046, .045, .037, .041, .031]))
        path = spline([(s * .224, .930, 0), (s * .232, .800, -.004), (s * .240, .640, .002)], 8); g = handmade(skin(S(arm), *boxs(s, .16, .31, .60, .99, -.07, .07), .0036), seed=30 + s, size=.045, plane=.28, thumbs=4, thumb=.026, deep=.0028)
        st.lump(g, sweep(path, np.interp(np.linspace(0, 1, 8), [0, .25, .5, .7, 1], [.045, .044, .036, .040, .031]), 9, caps=False, up=(0, 0, 1)), "skin", bone=two("arm" + n, "fore" + n, .845, .755), cage=.010, aside=(s * .5, 0, 0), far=.5)
        band = turned(spline([(.034, .612), (.045, .620), (.047, .642), (.044, .664), (.034, .672)], 14), (.240, 0, .002)); sculpt(st, S(band), boxs(s, .17, .31, .60, .685, -.07, .07), 90, "trim", step=.003, coarse=.009, hand=dict(size=.025, plane=.3), extra=lambda g: push(g, np.sin(np.arctan2(np.abs(g.v[:, 0]) - .24, g.v[:, 2]) * 22) * .0014), bone="fore" + n, cage=.008, aside=(s * .5, 0, 0), far=.35)
        sculpt(st, S(hand(1, (.241, .612, .002), 1.42)), boxs(s, .15, .34, .39, .675, -.12, .15), 300, "skin", step=.003, coarse=.0065, hand=dict(seed=40 + s, size=.03, plane=.25, thumbs=2, thumb=.02, deep=.0018, rough=.0007), bone="hand" + n, cage=.008, dens=1.1, aside=(s * .5, 0, 0), far=.25)
        # Legs
        shorts = cut(rope([(.078, .640, 0), (.095, .555, 0), (.106, .448, 0)], [.080, .087, .098]), below(.448), k=.010)
        if s > 0:
            pants = weld(mirror(shorts), egg((0, .650, 0), (.148, .060, .084)), k=.03); pants = cut(pants, slab((0, .47, 0), (.0035, .10, .2), .002), k=.012)
            def legs(v): w = smoothstep(.645, .545, v[:, 1]) * smoothstep(.0, .012, np.abs(v[:, 0])); return "hips", np.where(v[:, 0] > 0, "legL", "legR"), w
            sculpt(st, pants, B(.22, .41, .72, -.13, .13), 460, "second", step=.0038, hand=dict(seed=50, size=.065, plane=.35, thumbs=7, thumb=.034, deep=.0038), extra=lambda g: push(g, np.sin(g.v[:, 1] * 62 + np.abs(g.v[:, 0]) * 55 + g.v[:, 2] * 18 + noise(g.v, 6, 4) * 2) * .0034), bone=legs, cage=.016, dens=1.05, far=.32)
        stripe = lambda d: sweep(pull(S(shorts), np.column_stack([np.full(d, s * .24), np.linspace(.625, .455, d), np.zeros(d)]), 12, .05), [.013] * d, 14 if d > 9 else 5, up=(0, 0, 1)); st.lump(handmade(stripe(60), size=.02, plane=.2, rough=.0008), stripe(5), "trim", bone=lambda v, n=n: ("hips", "leg" + n, smoothstep(.645, .545, v[:, 1])), cage=.007, dens=.8, far=.5)
        lp = lambda k: spline([(s * .100, .520, .0), (s * .100, .355, .010), (s * .100, .260, -.006)], k); lr = lambda k: np.interp(np.linspace(0, 1, k), [0, .45, .62, 1], [.054, .047, .050, .046]); g = handmade(sweep(lp(90), lr(90), 90, up=(0, 0, 1)), seed=60 + s, size=.045, plane=.28, thumbs=3, thumb=.026, deep=.0028); st.lump(g, sweep(lp(7), lr(7), 9, caps=False, up=(0, 0, 1)), "skin", bone=two("leg" + n, "shin" + n, .405, .310), cage=.010, aside=(s * .4, 0, 0), far=.5)
        sp = lambda k: spline([(s * .100, .318, -.004), (s * .100, .230, -.012), (s * .100, .100, .0)], k); sr = lambda k: np.interp(np.linspace(0, 1, k), [0, .3, .7, 1], [.052, .058, .047, .044]); g = push(handmade(sweep(sp(90), sr(90), 100, up=(0, 0, 1)), seed=70 + s, size=.04, plane=.25, thumbs=3, thumb=.026, deep=.0028), lambda v: (np.abs(np.sin(np.arctan2(v[:, 0] - s * .1, v[:, 2]) * 13)) - .6) * .0016 - .003 * np.exp(-((v[:, 1] - .135) / .008) ** 2)); st.lump(g, sweep(sp(6), sr(6), 9, caps=False, up=(0, 0, 1)), "third", bone="shin" + n, cage=.010, aside=(s * .4, 0, 0), far=.5)
        cuff = turned(spline([(.046, .286), (.060, .290), (.063, .312), (.060, .334), (.046, .338)], 14), (.100, 0, -.004)); sculpt(st, S(cuff), boxs(s, .02, .18, .27, .35, -.08, .08), 90, "trim", step=.003, coarse=.009, hand=dict(size=.025, plane=.3), bone="shin" + n, cage=.008, aside=(s * .4, 0, 0), far=.35)
        T = lambda x, y, z: (.100 + x + z * .10, y, z); shoe = weld(egg(T(0, .062, .078), (.066, .052, .122), (0, 6, 0)), egg(T(0, .078, -.022), (.058, .062, .066)), k=.05); shoe = weld(shoe, egg(T(0, .110, -.004), (.050, .032, .050)), k=.02); shoe = cut(shoe, below(.026), k=.010)
        sculpt(st, S(shoe), boxs(s, .01, .22, .0, .16, -.11, .21), 230, "shoe", step=.0034, hand=dict(seed=80 + s, size=.04, plane=.35, thumbs=4, thumb=.026, deep=.0030), bone="foot" + n, cage=.010, dens=1.1, aside=(s * .4, 0, 0), far=.35)
        sole = both(grow(weld(egg(T(0, .062, .078), (.066, .052, .122), (0, 6, 0)), egg(T(0, .078, -.022), (.058, .062, .066)), k=.05), .006), slab((.1, .026, .03), (.2, .0095, .3), .003), k=.008); studs = [roll(T(x, .022, z), T(x, .002, z), .0135, .010) for x, z in ((-.028, .135), (.028, .130), (-.036, .075), (.036, .070), (-.026, -.040), (.026, -.040))]
        sculpt(st, S(weld(sole, *studs, k=.004)), boxs(s, .01, .22, -.012, .045, -.11, .21), 210, "white", step=.003, coarse=.006, hand=dict(size=.03, plane=.2, rough=.0008), bone="foot" + n, cage=.007, dens=.8, aside=(s * .4, 0, 0), far=.3)
        for i in range(3): z = .060 + i * .026; q = lambda d: sweep(pull(S(shoe), np.column_stack([np.linspace(s * (.075 + z * .1), s * (.125 + z * .1), d), np.full(d, .18), np.full(d, z)]), 14, .05), .0065, 10 if d > 9 else 4, up=(0, 0, 1)); st.lump(q(24), q(4), "white", bone="foot" + n, cage=.004, dens=.7, aside=(s * .4, 0, 0), far=0)
    # Turned to the bad side: a mask with a knot at the back
    whole = weld(face, hair, k=.0); band = both(grow(whole, .012), bend(slab((0, 1.352, 0), (.4, .046, .4), .006), lambda p: p - np.column_stack([0 * p[:, 0], .020 * np.sin(np.clip(p[:, 2] / .17, -1, 1) * 1.4), 0 * p[:, 0]])), k=.012)
    band = cut(band, mirror(egg((.070, 1.352, .160), (.050, .058, .09))), k=.008); sculpt(st, band, B(.24, 1.27, 1.44, -.26, .24), 420, "dark", step=.0036, coarse=.008, hand=dict(seed=90, size=.04, plane=.3), bone="head", group=MASK, cage=.010, aside=(0, 0, 1.2), dens=.6, far=.3)
    knot = weld(egg((0, 1.335, -.245), (.034, .030, .024)), rope([(.012, 1.33, -.245), (.060, 1.27, -.262), (.085, 1.185, -.250)], [.018, .024, .016]), rope([(-.012, 1.33, -.245), (-.045, 1.255, -.268), (-.050, 1.160, -.262)], [.018, .024, .016]), k=.01); sculpt(st, knot, B(.13, 1.13, 1.38, -.30, -.20), 130, "dark", step=.0034, coarse=.008, hand=dict(size=.03, plane=.3), bone="head", group=MASK, cage=.008, aside=(0, 0, 1.2), dens=.6, far=.4)
    crack(st, cloth, hair)


def sprinkle(st):
    chain = [(0, .775, -.085), (0, .640, -.115), (0, .480, -.140), (0, .330, -.160)]
    skeleton(st, dict(hips=(0, .47, 0), chest=(0, .60, 0), head=(0, .83, 0), arm=(.140, .755, 0), fore=(.162, .605, 0), hand=(.170, .470, 0), leg=(.070, .44, 0), shin=(.075, .265, 0), foot=(.075, .095, 0), brow=(.065, 1.10, .15)),
             [("bunchL", (.195, 1.085, -.045), "head"), ("bunchR", (-.195, 1.085, -.045), "head"), ("skirt", (0, .50, 0), "hips")] + [(f"cape{i + 1}", p, "chest" if i == 0 else f"cape{i}") for i, p in enumerate(chain)])
    head = weld(egg((0, 1.045, -.005), (.166, .165, .162)), egg((0, .945, .028), (.132, .100, .118)), k=.09); head = weld(head, mirror(egg((.082, .950, .082), (.056, .046, .044))), k=.05); head = cut(head, mirror(egg((.066, 1.018, .196), (.052, .054, .050))), k=.03)
    face = head; head = weld(head, egg((0, .972, .152), (.020, .017, .024)), k=.014); head = weld(head, mirror(egg((.170, .995, -.010), (.020, .038, .032), (0, -22, 0))), k=.010); head = weld(head, roll((0, .765, -.01), (0, .90, -.005), .052, .050), k=.03)
    sculpt(st, head, B(.205, .77, 1.22, -.18, .19), 700, "skin", step=.0034, hand=dict(seed=103, size=.055, plane=.20, thumbs=5, thumb=.028, deep=.0020, rough=.0007, keep=lambda v: .6 * (v[:, 2] > .12)), bone="head", cage=.014, dens=1.2, far=.34)
    for s, n in SIDES:
        eye(st, (s * .067, 1.010, .131), (.047, .060, .034), "head", yaw=s * 17)
        brow = lambda p: rope([(.034, 1.090, .158), (.064, 1.102, .152), (.098, 1.090, .134)], [.008, .010, .006])(p); sculpt(st, side(brow, s), boxs(s, .01, .12, 1.07, 1.125, .11, .18), 36, "hair", step=.0024, coarse=.007, hand=dict(size=.02, plane=.2, rough=.0006), bone="brow" + n, cage=.005, far=.5)
        for a, b in ((.040, .016), (.046, -.004)): st.lump(None, sweep([(s * (.067 + a * .86), 1.010 + b + .012, .150), (s * (.067 + a + .024), 1.010 + b + .032, .138)], [.0055, .001], 4), "hair", bone="head", dens=.3, far=0)
    mouth(st, face, (0, .915, .15), .050, "head")
    # Hair, bunches, fluff
    cap = egg((0, 1.062, -.022), (.193, .184, .192)); cap = cut(cap, egg((0, .950, .172), (.164, .172, .162)), k=.03); cap = cut(cap, below(.925), k=.03); cap = cut(cap, mirror(egg((.192, .985, .010), (.046, .054, .054))), k=.02); locks = []
    for x, dx, y, r in ((-.128, -.012, 1.050, .032), (-.086, -.004, 1.082, .036), (-.040, .002, 1.092, .037), (.008, .004, 1.088, .037), (.054, .006, 1.094, .036), (.096, .010, 1.078, .034), (.132, .014, 1.048, .030)): z = .166 - abs(x) * .42; up = 1.206 - max(0, abs(x) - .03) * .85; locks.append(rope([(x, up, z - .110), (x + dx * .3, up - .048, z - .030), (x + dx, y, z + .012)], [r, r * .98, .010]))
    for i, x in enumerate(np.linspace(-.12, .12, 6)): z = -.165 + abs(x) ** 2 * 3.6; locks.append(rope([(x, 1.0, z), (x * .9, .945, z + .010), (x * .78, .912 - (.008, .020, .012, .022, .010, .016)[i], z + .030)], [.034, .029, .006]))
    hair = weld(cap, *locks, k=.014)
    part = lambda g: push(g, -.010 * np.exp(-(g.v[:, 0] / .008) ** 2) * smoothstep(.08, -.06, g.v[:, 2]))
    def combed(g):       # from the parting to the two bunches
        v = g.v; a = np.arctan2(v[:, 1] - 1.085, v[:, 2] + .045); w = a * 34 / TAU + noise(v, 7, 3) * .5; k = smoothstep(.02, .06, np.abs(v[:, 0])) * smoothstep(.12, .03, v[:, 2]); return part(push(g, (np.abs(np.sin(w * math.pi)) ** .7 - .75) * .0062 * k))
    def front(g): v = g.v; k = smoothstep(.03, .12, v[:, 2]); return push(g, (np.abs(np.sin(v[:, 0] * 95 + noise(v, 8, 5))) ** .7 - .75) * .0055 * k)
    sculpt(st, hair, B(.215, .87, 1.265, -.23, .215), 760, "hair", step=.0034, coarse=.008, hand=dict(seed=105, size=.05, plane=.22, thumbs=5, thumb=.03, deep=.0025), extra=lambda g: front(combed(g)), bone="head", cage=.018, dens=1.05, far=.32)
    for s, n in SIDES:
        bunch = rope(spline([(.200, 1.092, -.048), (.262, 1.090, -.056), (.312, 1.020, -.058), (.314, .930, -.045), (.286, .842, -.018)], 12), np.interp(np.linspace(0, 1, 12), [0, .22, .5, .78, 1], [.034, .066, .078, .056, .006]))
        def curl(g, s=s): v = g.v; w = np.arctan2(v[:, 2] + .05, np.abs(v[:, 0]) - .30) * 9 / TAU + v[:, 1] * 9 + noise(v, 8, 6) * .4; return push(g, (np.abs(np.sin(w * math.pi)) ** .7 - .75) * .0085)
        sculpt(st, side(bunch, s), boxs(s, .16, .42, .81, 1.19, -.16, .06), 260, "hair", step=.0034, coarse=.009, hand=dict(seed=110 + s, size=.045, plane=.25, thumbs=3, thumb=.026, deep=.0028), extra=curl, bone="bunch" + n, cage=.016, aside=(s * .5, 0, 0), far=.35)
        fluff(st, [A(s * .212, 1.092, -.048) + turn(0, 0, s * -8) @ A(0, math.cos(a) * .042, math.sin(a) * .042) for a in np.arange(6) / 6 * TAU], .024, "bunch" + n, (s * .5, 0, 0))
    # Tiara: fluff, a silver band and five points with a jewel
    tilt = turn(-10, 0, 0); at = lambda a, r, y: A(0, 1.196, -.018) + tilt @ A(math.sin(a) * r, y, math.cos(a) * r)
    fluff(st, [at(a, .122, 0) for a in np.arange(15) / 15 * TAU], .0265, "head", (0, .5, 0))
    def spikes(d):
        k = 90 if d else 30; v, f = [], []
        for row, (r, y0) in enumerate(((.112, .010), (.120, .010))):
            for i in range(k + 1):
                a = (i / k * 2 - 1) * 2.05; t = (i / k * 5) % 1; tip = 1 - abs(t * 2 - 1); big = 1 + .45 * math.exp(-(a / .5) ** 2); h = .028 + .066 * big * tip ** (1.0 if not d else 1.15); v += [at(a, r, y0), at(a, r + .010 * tip, y0 + h)]
        n = 2 * (k + 1)
        for i in range(k): a, b, c, e = 2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2; f += [(n + a, n + e, n + c, n + b), (a, b, c, e), (b, n + b, n + c, c)]
        f += [(0, n, n + 1, 1), (n - 2, n - 1, 2 * n - 1, 2 * n - 2)]; return Geo(v, f)
    st.lump(handmade(spikes(True), size=.02, plane=0, rough=.0008), spikes(False), "metal", bone="head", cage=.006, dens=.9, aside=(0, 1.0, 0), far=.55)
    for a, r, y in ((0, .128, .062), (.82, .126, .050), (-.82, .126, .050)): st.lump(ball(.017 if a == 0 else .012, 24, 14).move(*at(a, r, y)), ico(.018 if a == 0 else .0125, 1).move(*at(a, r, y)), "accent", bone="head", gloss=.95, cage=.004, dens=.4, far=0)
    # Dress
    pr = spline([(.098, .470), (.094, .510), (.100, .570), (.122, .650), (.138, .715), (.130, .765), (.082, .800), (.055, .812)], 30); bodice = weld(turned(pr, flat=.74), mirror(egg((.118, .752, 0), (.050, .046, .050))), k=.04)
    sculpt(st, bodice, B(.19, .46, .825, -.13, .13), 330, "main", step=.0034, hand=dict(seed=111, size=.055, plane=.3, thumbs=5, thumb=.028, deep=.003), extra=lambda g: push(g, np.sin(g.v[:, 1] * 100 + np.abs(g.v[:, 0]) * 30) * .002 * smoothstep(.62, .52, g.v[:, 1])), bone=two("chest", "hips", .64, .53), cage=.012, far=.35)
    def skirt(d, layer):
        k, m = (240, 26) if d else (30, 4); v, f = [], []; top, low, r0, r1 = ((.520, .335, .094, .222), (.500, .300, .090, .205))[layer]
        for j in range(m + 1):
            t = j / m; r = r0 + (r1 - r0) * (t ** .72); y = top + (low - top) * t
            for i in range(k): a = i / k * TAU; w = math.cos(a * 10 + layer * 1.6); v.append((math.sin(a) * r * (1 + .085 * t * w), y - .012 * t * w, math.cos(a) * r * (1 + .085 * t * w) * .92))
        for j in range(m):
            for i in range(k): i2 = (i + 1) % k; f.append((j * k + i, (j + 1) * k + i, (j + 1) * k + i2, j * k + i2))
        n = len(v)
        for i in range(k): p = v[m * k + i]; v.append((p[0] * .93, p[1] + .004, p[2] * .93))
        for i in range(k): p = v[m * k + i]; v.append((p[0] * .45, top - .03, p[2] * .45))
        for r_ in (0, 1):
            A_, B_ = ((m * k, n), (n, n + k))[r_]
            for i in range(k): i2 = (i + 1) % k; f.append((A_ + i, B_ + i, B_ + i2, A_ + i2))
        return Geo(v, f)
    sk = lambda v: ("hips", "skirt", smoothstep(.50, .36, v[:, 1]))
    for layer, slot in ((0, "main"), (1, "accent")): st.lump(handmade(skirt(True, layer), seed=112 + layer, size=.045, plane=.2, thumbs=6, thumb=.024, deep=.0024), skirt(False, layer), slot, bone=sk, cage=.010, dens=.95 if layer == 0 else .55, aside=(0, -1.0 * layer, 0), far=.4)
    belt = turned(spline([(.088, .492), (.104, .496), (.107, .512), (.104, .528), (.088, .532)], 14), flat=.86); sculpt(st, belt, B(.12, .48, .545, -.11, .11), 120, "trim", step=.003, coarse=.009, hand=dict(size=.03, plane=.3), bone="hips", cage=.008, far=.4)
    for i, (x, z) in enumerate(((.118, .045), (.128, -.030), (-.118, .045), (-.128, -.030))): bomb(st, (x, .488, z), .036, "hips", i)
    collar = ring((0, .806, -.004), .068, .016, (8, 0, 0), .84); sculpt(st, collar, B(.10, .77, .85, -.10, .10), 110, "cape", step=.003, coarse=.009, hand=dict(size=.03, plane=.3), bone="chest", cage=.008, far=.4)
    st.lump(ball(.022, 30, 16, .8).rot("x", 80).move(0, .800, .062), ico(.023, 1).scale(1, 1, .7).move(0, .800, .062), "trim", bone="chest", cage=.005, dens=.6, far=.4)
    for s, n in SIDES:
        S = lambda f: side(f, s); puff = egg((.158, .735, 0), (.060, .058, .060), (0, 0, 14))
        sculpt(st, S(puff), boxs(s, .07, .24, .66, .81, -.08, .08), 130, "main", step=.003, coarse=.009, hand=dict(seed=120 + s, size=.04, plane=.2, thumbs=2, thumb=.022, deep=.0025), extra=lambda g: push(g, (np.abs(np.sin(np.arctan2(g.v[:, 2], np.abs(g.v[:, 0]) - .158) * 5)) - .6) * .006 * smoothstep(.79, .72, g.v[:, 1])), bone="arm" + n, cage=.012, aside=(s * .5, 0, 0), far=.4)
        ap = lambda k: spline([(s * .158, .710, 0), (s * .162, .605, -.003), (s * .170, .480, .002)], k); ar = lambda k: np.interp(np.linspace(0, 1, k), [0, .3, .5, .7, 1], [.036, .035, .031, .033, .026]); g = handmade(sweep(ap(80), ar(80), 70, up=(0, 0, 1)), seed=130 + s, size=.04, plane=.25, thumbs=3, thumb=.022, deep=.0022); st.lump(g, sweep(ap(7), ar(7), 8, caps=False, up=(0, 0, 1)), "skin", bone=two("arm" + n, "fore" + n, .640, .570), cage=.008, aside=(s * .5, 0, 0), far=.5)
        cuff = turned(spline([(.026, .464), (.037, .470), (.040, .486), (.036, .502), (.026, .508)], 12), (.170, 0, .002)); sculpt(st, S(cuff), boxs(s, .12, .22, .45, .52, -.05, .05), 80, "accent", step=.0026, coarse=.008, hand=dict(size=.02, plane=.3), bone="fore" + n, cage=.007, aside=(s * .5, 0, 0), far=.35)
        sculpt(st, S(hand(1, (.171, .466, .002), 1.10)), boxs(s, .10, .25, .29, .52, -.09, .12), 260, "skin", step=.0026, coarse=.0055, hand=dict(seed=140 + s, size=.026, plane=.22, thumbs=2, thumb=.018, deep=.0016, rough=.0006), bone="hand" + n, cage=.007, dens=1.05, aside=(s * .5, 0, 0), far=.25)
        lp = lambda k: spline([(s * .072, .435, .0), (s * .075, .265, .008), (s * .075, .110, .0)], k); lr = lambda k: np.interp(np.linspace(0, 1, k), [0, .45, .65, 1], [.050, .041, .042, .036]); g = handmade(sweep(lp(90), lr(90), 80, up=(0, 0, 1)), seed=150 + s, size=.04, plane=.25, thumbs=3, thumb=.022, deep=.0024); st.lump(g, sweep(lp(9), lr(9), 9, caps=False, up=(0, 0, 1)), "second", bone=two("leg" + n, "shin" + n, .310, .225), cage=.009, aside=(s * .4, 0, 0), far=.5)
        T = lambda x, y, z: (.075 + x + z * .10, y, z); boot = weld(egg(T(0, .046, .058), (.052, .042, .088), (0, 6, 0)), egg(T(0, .060, -.012), (.046, .052, .050)), rope([T(0, .07, -.006), T(0, .150, -.004)], [.042, .048]), k=.035); boot = cut(cut(boot, below(.004), k=.010), lambda p: .150 - p[:, 1], k=.006)
        sculpt(st, S(boot), boxs(s, .0, .17, -.005, .17, -.08, .165), 220, "shoe", step=.003, hand=dict(seed=160 + s, size=.036, plane=.32, thumbs=3, thumb=.022, deep=.0026), bone="foot" + n, cage=.009, aside=(s * .4, 0, 0), far=.35)
        fluff(st, [A(s * .075 + math.sin(a) * .046, .156, math.cos(a) * .046) for a in np.arange(7) / 7 * TAU], .0215, "foot" + n, (s * .4, 0, 0))
    cape(st, chain)
    band = bend(slab((0, 1.012, 0), (.4, .046, .4), .006), lambda p: p - np.column_stack([0 * p[:, 0], .018 * np.sin(np.clip(p[:, 2] / .17, -1, 1) * 1.4), 0 * p[:, 0]])); band = both(grow(weld(face, hair), .012), band, k=.012)
    band = cut(band, mirror(egg((.067, 1.010, .150), (.051, .062, .09))), k=.008); sculpt(st, band, B(.23, .93, 1.10, -.25, .22), 400, "dark", step=.0036, coarse=.008, hand=dict(seed=190, size=.04, plane=.3), bone="head", group=MASK, cage=.010, aside=(0, 0, 1.2), dens=.6, far=.3)
    knot = weld(egg((0, .995, -.232), (.030, .026, .022)), rope([(.012, .99, -.232), (.055, .935, -.250), (.075, .86, -.240)], [.016, .021, .014]), rope([(-.012, .99, -.232), (-.04, .925, -.256), (-.046, .84, -.250)], [.016, .021, .014]), k=.01); sculpt(st, knot, B(.12, .81, 1.04, -.29, -.19), 120, "dark", step=.0032, coarse=.008, hand=dict(size=.03, plane=.3), bone="head", group=MASK, cage=.008, aside=(0, 0, 1.2), dens=.6, far=.4)
    jag(st, hair, [(.02, 1.35, .02), (-.02, 1.3, -.06), (.03, 1.25, -.14), (-.02, 1.18, -.2), (.03, 1.12, -.24), (-.01, 1.05, -.25), (.02, 1.0, -.25)], .008, "head", .011); jag(st, bodice, [(-.09, .76, .2), (-.04, .73, .2), (-.06, .68, .2), (.01, .65, .2), (-.01, .59, .2)], .006, "chest", .009)


def fluff(st, places, r, bone, aside=(0, 0, 0)):
    """A row of soft tufts that touch each other."""
    rng = np.random.RandomState(len(places)); hi = [push(ball(r * 1.06, 40, 22), lambda v, i=i: fbm(v + i, 60, 3, i) * r * .34).move(*p) for i, p in enumerate(places)]
    st.lump(join(*hi), join(*[ico(r * 1.10, 1).rot("x", 40 * i).rot("y", 70 * i).move(*p) for i, p in enumerate(places)]), "accent", bone=bone, cage=r * .4, dens=.55, aside=aside, far=.45)


RODS = ("trim", "white", "cape", "lining", "accent")
def bomb(st, c, r, bone, seed):
    """A clay ball rolled in sprinkles."""
    c = A(*c); st.lump(handmade(ball(r, 60, 32), seed=seed, size=.02, plane=.3, rough=.0008).move(*c), ball(r * 1.02, 8, 5).move(*c), "accent", bone=bone, gloss=.5, cage=.006, dens=.7, far=.4)
    rng = np.random.RandomState(seed + 5)
    for i in range(6): d = rng.normal(size=3); d[0] = abs(d[0]) * np.sign(c[0]); d /= np.linalg.norm(d); rod(st, c + d * r, d, rng, RODS[i % 4], bone, .012, .0052)


def rod(st, p, n, rng, slot, bone, half, r):
    t = np.cross(n, rng.normal(size=3)); t /= np.linalg.norm(t); st.lump(None, sweep([p - t * half, p + t * half], r, 4, up=n), slot, bone=bone, gloss=.6, dens=.3, far=0)


def cape(st, chain):
    """A thick slab that hangs from the collar in five deep folds: red outside, blue inside, a rolled edge, a star, sprinkles at the hem."""
    top, low = .800, .175; ys = [p[1] for p in chain]
    def place(u, v):
        u, v = np.asarray(u, float), np.asarray(v, float); s = v ** .8; ang = u * (1.75 - .72 * s); rx = .108 + .227 * s; rz = .098 + .082 * s
        fold = np.cos(u * math.pi * 5) * (.004 + .026 * v ** 1.1) * (1 - .25 * np.abs(u)); y = top - .030 * np.abs(u) ** 2 * (1 - v) + (low - top) * v + .035 * np.abs(u) ** 3 * v
        return np.stack([np.sin(ang) * (rx + fold), y, -np.cos(ang) * (rz + fold) - .006 - .049 * s], -1)
    def sheet(k, m, off, flip):
        U, V = np.meshgrid(np.linspace(-1, 1, k + 1), np.linspace(0, 1, m + 1)); P = place(U, V).reshape(-1, 3); f = []
        for j in range(m):
            for i in range(k): a = j * (k + 1) + i; f.append((a, a + 1, a + k + 2, a + k + 1))
        g = Geo(P, f); n = normals(g); n = n if n[:, 2].mean() < 0 else -n; g = Geo(P + n * off, f); g = g if normals(g)[:, 2].mean() < 0 else g.flip(); return g.flip() if flip else g
    def bones(v):
        y = v[:, 1]; i = np.clip(np.searchsorted(-np.array(ys), -y) - 1, 0, 2); y0, y1 = np.array(ys)[i], np.array(ys)[i + 1]; w = np.clip((y0 - y) / (y0 - y1), 0, 1); return [f"cape{k + 1}" for k in i], [f"cape{k + 2}" for k in i], w * w * (3 - 2 * w)
    pressed = lambda g, seed: handmade(g, seed=seed, size=.055, plane=.22, thumbs=8, thumb=.030, deep=.0026)
    st.lump(pressed(sheet(150, 110, .007, False), 170), sheet(20, 7, .007, False), "cape", bone=bones, cage=.012, dens=1.15, aside=(0, 0, -1.5), far=.45)
    st.lump(pressed(sheet(150, 110, -.007, True), 171), sheet(20, 7, -.007, True), "lining", bone=bones, cage=.012, dens=.8, aside=(0, 0, -3.0), far=.4)
    def edge(d): n = 26 if not d else 200; t = np.linspace(0, 1, n); L = np.concatenate([place(-1 + 0 * t[:n // 3], np.linspace(.04, 1, n // 3)), place(np.linspace(-1, 1, n - 2 * (n // 3) + 2)[1:-1], np.ones(n - 2 * (n // 3))), place(1 + 0 * t[:n // 3], np.linspace(1, .04, n // 3))]); return sweep(L, .0125, 12 if d else 4, up=(0, 0, 1))
    st.lump(handmade(edge(True), size=.02, plane=.2, rough=.0008), edge(False), "cape", bone=bones, cage=.006, dens=.6, aside=(0, 0, -1.5), far=.55)
    # The star follows the cloth
    def on(p2, out): q = place(p2[:, 0], p2[:, 1]); e = 1e-3; n = np.cross(place(p2[:, 0] + e, p2[:, 1]) - q, place(p2[:, 0], p2[:, 1] + e) - q); n /= np.linalg.norm(n, axis=1)[:, None]; n *= np.where(n[:, 2:] < 0, 1, -1); return q + n * np.reshape(out, (-1, 1))
    def star(d):
        a = np.arange(10) / 10 * TAU; r = np.where(np.arange(10) % 2 == 0, 1.0, .50); o = np.stack([np.sin(a) * r * .34, .46 - np.cos(a) * r * .150], 1); o = fillet(np.vstack([o, o[:1]]), .03, 3 if d else 0)[:-1] if d else o; k = len(o); mid = np.array([[0, .46]]); rows = []
        for q, h in ((1.0, .004), (.98, .016), (.86, .021), (.45, .022)): rows.append(on(mid + (o - mid) * q, np.full(k, h)))
        v = np.vstack(rows + [on(mid, [.022])]); f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(3) for i in range(k)] + [(3 * k + i, 3 * k + (i + 1) % k, 4 * k) for i in range(k)]; g = Geo(v, f); return g if normals(g)[-1][2] < 0 else g.flip()
    st.lump(handmade(subdivide(star(True), 2), size=.03, plane=.3, rough=.001, thumbs=2, thumb=.02, deep=.002), star(False), "trim", bone=bones, cage=.010, dens=1.0, aside=(0, 0, -4.5), far=.6)
    rng = np.random.RandomState(8)
    for i in range(30):
        u, v = rng.uniform(-.92, .92), 1 - abs(rng.normal()) * .11 - .05; p = on(np.array([[u, v]]), [.010]); q = on(np.array([[u, v]]), [.020]); n = (q - p)[0]; rod(st, p[0], n / np.linalg.norm(n), rng, ("trim", "white", "accent", "lining", "third")[i % 5], bones, .0135, .0066)


def jag(st, field, pts, d, bone, w):
    p = np.array(pts, float); q = pull(field, p + 0, 14, .05); n = slope(field, q); n /= np.linalg.norm(n, axis=1)[:, None]; v, f = [], []; t = np.gradient(q, axis=0); s = np.cross(n, t); s /= np.linalg.norm(s, axis=1)[:, None]
    for i in range(len(q)): k = w * (0 if i in (0, len(q) - 1) else (1.0, .55, .8)[i % 3]); v += [q[i] + n[i] * d - s[i] * k, q[i] + n[i] * (d + .001) + s[i] * k]
    for i in range(len(q) - 1): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    g = Geo(v, f); g = g if (normals(g) * np.repeat(n, 2, 0)).sum() > 0 else g.flip(); st.lump(None, g, "mouth", bone=bone, group=CRACK, dens=.3, far=1)


def crack(st, cloth, hair, y=1.0):
    """Jagged dark lines, shown after the first hit: down the back, over the head, across the chest."""
    jag(st, cloth, [(.15, .985, -.2), (.10, .955, -.2), (.13, .905, -.2), (.05, .87, -.2), (.075, .82, -.2), (-.01, .78, -.2), (.02, .73, -.2), (-.05, .68, -.2)], .017, "chest", .011); jag(st, cloth, [(.05, .87, -.2), (.0, .885, -.2), (-.04, .85, -.2), (-.09, .86, -.2)], .017, "chest", .008)
    jag(st, cloth, [(-.13, 1.0, .2), (-.08, .97, .2), (-.10, .92, .2), (-.03, .89, .2), (-.05, .83, .2), (.02, .80, .2)], .006, "chest", .010)
    jag(st, hair, [(-.02, 1.7, -.02), (-.05, 1.68, -.08), (-.02, 1.6, -.2), (-.075, 1.52, -.24), (-.05, 1.46, -.25), (-.09, 1.40, -.25)], .008, "head", .011)


COLORS = {
    "lamine": dict(skin="#c98f63", hair="#3a241a", main="#d42a22", trim="#f7bd18", second="#1f3576", third="#cf2a24", shoe="#1fb5ad", white="#f3ead8", dark="#2c2036", mouth="#3a1420", tongue="#d9606a", eye="#f6f1e6", cape="#5c0d16"),
    "sprinkle": dict(skin="#d29a6e", hair="#2e1b16", main="#ef5f98", trim="#f8c42c", second="#ffc4d6", third="#35b8b0", shoe="#d3317a", white="#f6ede0", dark="#2c2036", mouth="#3a1420", tongue="#d9606a", eye="#f6f1e6", metal="#c4ccdc", accent="#ffaccb", cape="#cc1f30", lining="#2750cf"),
}

if __name__ == "__main__":
    pictures = {"lamine": ((0, .82, 0), 1.85, [(20, 5, (0, 1.36, 0), .62), (200, 15, (0, 1.36, 0), .62), (180, 10, (0, .90, 0), .60), (160, 20, (0, .25, 0), .62)]), "sprinkle": ((0, .64, 0), 1.5, [(20, 5, (0, 1.04, 0), .68), (200, 15, (0, 1.08, 0), .68), (180, 14, (0, .50, 0), .85), (20, 10, (0, .55, 0), .7)])}
    make = {"lamine": lamine, "sprinkle": sprinkle}
    if "bake" in DO or "mesh" in DO:
        st = Studio("heroes", 1024, slots())
        for i, n in enumerate(ONLY): st.model(n, (i * 12, 0, 0)); make[n](st)
        if "bake" in DO: st.bake()
        st.write(quality=75)
    else:
        for n in ONLY:
            st = Studio(n, 1024, slots(**COLORS[n])); make[n](st); say(st.triangles()); at, span, close = pictures[n]
            if "gray" in DO: st.picture(f"{OUT}/{n}-gray", [(0, 8), (90, 8), (180, 12), (215, 22)], at, span, gray=True)
            if "color" in DO: st.picture(f"{OUT}/{n}-color", [(25, 8), (90, 8), (180, 14), (215, 22)], at, span); st.picture(f"{OUT}/{n}-close", close)
            if "light" in DO: st.picture(f"{OUT}/{n}-light", [(25, 8), (90, 8), (180, 14), (215, 22)], at, span, light=True)
