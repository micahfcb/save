"""The Sock Monster as a hero: a small thick sock that hops on his cuff.
    python art/cast/hero_sock.py <picture folder> [gray|color|light|bake|mesh]

 1. 1.6 m high. The foot is the head and the toe is the mouth, as with the boss (sock.py), only shorter and rounder.
 2. From behind: the blue heel, a tuft of red yarn, gold wool with cream stripes, and a sky blue cape with a gold star.
 3. Two buttons that do not match. Felt lids and yarn brows give the mood.
 4. Arms of yarn with blue mittens hold a crook overhead.
 5. The bones of the head come last. The game moves all of them away from the body when his neck gets long.
"""
import os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from suit import *
from field import pull
from studio import MODELS, Studio, dilate, save_webp
from robot import DO, OUT, bare, hexa, raster, spun, tag

SIDES = ((1, "L"), (-1, "R"))
EYES = {"L": (.152, 1.440, .330, .150), "R": (-.150, 1.415, .345, .116)}       # x, y, z, radius
KEYS = [(0, 0), (.25, -.02), (.50, -.05), (.72, -.06), (.90, -.03), (1.03, .10), (1.06, .28), (1.055, .45), (1.05, .56)]; THICK = [.262, .240, .226, .216, .226, .275, .305, .315, .285]
LINE = spline([(0, y, z) for y, z in KEYS], 40); WAY = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(LINE, axis=0), axis=1))]); ROUND = np.interp(WAY, [WAY[np.argmin(np.linalg.norm(LINE - A(0, *k), axis=1))] for k in KEYS], THICK)
HINGE = A(0, 1.02, .16); GAPE = math.radians(13)      # the mouth is modeled half open
def wedge(p): y, z = p[:, 1] - HINGE[1], p[:, 2] - HINGE[2]; return np.abs(y) * math.cos(GAPE) - z * math.sin(GAPE)


LEG = LINE[:, 2] < .0; TUBE = rope(LINE, ROUND); STEM = rope(LINE[LEG], ROUND[LEG]); HEEL = egg((0, 1.13, -.10), (.265, .26, .235)); KNOBS = lambda p: np.minimum(*(egg((x, y - .03, z - .11), (r + .025, r + .035, .12))(p) for x, y, z, r in EYES.values()))
WHOLE = both(weld(weld(TUBE, HEEL, egg((0, .08, 0), (.305, .095, .30)), k=.09), KNOBS, k=.06), above(0), .02); SOCK = cut(WHOLE, wedge, .035)
STITCH, ROW, AROUND = .058, .046, 28


def along(p):
    """Where a point lies on the sock: metres from the cuff, and turns around it, 0 in front of the leg and below the foot."""
    best = np.full(len(p), 9.0); s = np.zeros(len(p)); turns = np.zeros(len(p)); d = np.gradient(LINE, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
    for i in range(len(LINE) - 1):
        a, b = LINE[i], LINE[i + 1]; e = b - a; L = np.linalg.norm(e); t = (p - a) @ e / (L * L); c = np.clip(t, 0, 1); q = p - a - c[:, None] * e; k = np.linalg.norm(q, axis=1); m = k < best
        if not m.any(): continue
        f = d[i] + (d[i + 1] - d[i]) * c[:, None]; up = np.column_stack([np.zeros(len(p)), -f[:, 2], f[:, 1]]); u = np.where(i == len(LINE) - 2, np.maximum(c, t), c)
        best[m] = k[m]; s[m] = (WAY[i] + u * L)[m]; turns[m] = (np.arctan2(q[:, 0], (q * up).sum(1)) / TAU)[m]
    return s, turns


def stitches(s, u, around, row):
    """Every stitch is a V of two short strands. Height from 0 to 1, and the row."""
    x = u * around; x = x - np.round(x); r = s / row - np.abs(x) * 1.5; t = r - np.floor(r); return np.sqrt(np.clip(np.sin(np.pi * t), 0, 1)) * np.clip(np.sin(np.pi * np.clip(np.abs(x) * 2, 0, 1)), 0, 1) ** .55, np.floor(r) * row


CUFF, TOE = .20, WAY[-1] - .02
def ribs(u): return np.cos(u * AROUND / 2 * TAU)
def lined(p): return (wedge(p) < .02) & (np.abs(WHOLE(p)) > .015)


def sock_skin(v):
    s, _ = along(v); y = v[:, 1]; a = np.where(s < .45, "hem", np.where(s < .72, "body", "neck")).astype(object); b = np.where(s < .45, "body", np.where(s < .72, "neck", "head")).astype(object); w = np.where(s < .45, smoothstep(.12, .42, s), np.where(s < .72, smoothstep(.52, .72, s), smoothstep(.74, .88, s)))
    m = (s > 1.0) | (y > 1.22); a[m] = "head"; b[m] = np.where(y[m] < HINGE[1], "jaw", "snout"); w[m] = np.maximum(smoothstep(.06, .28, v[m, 2]), smoothstep(1.26, 1.34, y[m]) * (v[m, 2] > .12)); return a, b, w


def mitten(p):
    """Rows of stitches around an arm."""
    x = np.abs(p[:, 0]) - .262; return stitches(-p[:, 1] + 2, np.arctan2(x, p[:, 2] + .05) / TAU, 9, .034)


def sock(st):
    b = st.bone; b("body", (0, .40, -.04)); b("hem", (0, .24, -.02), "body"); b("neck", (0, .70, -.06), "body"); b("cape1", (0, .72, -.27), "body"); b("cape2", (0, .52, -.30), "cape1")
    for s, n in SIDES: b("arm" + n, (s * .250, .720, -.05), "body"); b("fore" + n, (s * .250, .530, -.05), "arm" + n); b("hand" + n, (s * .250, .360, -.05), "fore" + n)
    b("head", (0, .94, -.02), "neck"); b("jaw", HINGE, "head"); b("snout", HINGE + A(0, .02, 0), "head"); b("tongue1", (0, 1.00, .24), "jaw"); b("tongue2", (0, .965, .44), "tongue1"); b("tuft", (0, 1.34, -.14), "head")
    for s, n in SIDES: x, y, z, r = EYES[n]; b("lid" + n, (x, y + r + .02, z + .03), "snout"); b("brow" + n, (x, y + r + .03, z + .06), "snout")

    box_ = ((-.42, -.02, -.44), (.42, 1.66, .94)); base = skin(SOCK, *box_, .0135); fine = subdivide(base, 2); fine = Geo(pull(SOCK, fine.v, 1), fine.f)
    s, u = along(fine.v); h, _ = stitches(s, u, AROUND, ROW); inside = lined(fine.v); rib = 1 - smoothstep(CUFF - .01, CUFF + .01, s)
    high = h * .013 + rib * (.013 * ribs(u) + .014) - .013 * np.exp(-((s - CUFF - .008) / .012) ** 2); high = np.where(inside, noise(fine.v, 24, 3) * .003, high) + noise(fine.v, 3.4, 5) * .007
    c = skin(SOCK, *box_, .028); st.lump(push(fine, high), light(c, 2300), "main", smooth=c, bone=sock_skin, cage=.035, dens=1.0, far=.37); tag(st, "wool")

    T = spline([(0, 1.02, .20), (0, 1.005, .34), (0, .985, .50), (0, .955, .64), (0, .915, .76)], 14); f = rope(T, np.interp(np.linspace(0, 1, 14), [0, .5, .85, 1], [.08, .10, .115, .095])); mid = lambda p: np.interp(p[:, 2], T[:, 2], T[:, 1]); flat = lambda p: f(np.column_stack([p[:, 0], mid(p) + (p[:, 1] - mid(p)) * 3.4, p[:, 2]])) * .4
    g = skin(flat, (-.2, .80, .08), (.2, 1.13, .92), .006); g = push(g, -.009 * np.exp(-(g.v[:, 0] / .010) ** 2)); c = skin(flat, (-.2, .80, .08), (.2, 1.13, .92), .014); st.lump(g, light(c, 180), "tongue", smooth=c, bone=lambda v: ("tongue1", "tongue2", smoothstep(.34, .60, v[:, 2])), cage=.012, dens=.7, far=.45, aside=(1.1, 0, 0)); tag(st, "tongue")

    for s, n in SIDES:
        x, y, z, r = EYES[n]; tilt = lambda g, x=x, y=y, z=z: g.rot("x", 90).rot("x", -9).move(x, y, z)
        spun(st, [(0, -.045), (r * .5, -.04), (r + .034, -.02), (r + .040, .0), (r + .032, .014), (0, .016)], 18, "dark", "black", tilt, round_=.004, seed=5, deep=.005, bone="snout", dens=.6, far=.45, cage=.012)
        holes = [(k * .38 * r, j * .38 * r) for k in (-1, 1) for j in (-1, 1)] if n == "L" else [(0, -.30 * r), (0, .30 * r)]; P = [(r * .94, .016), (r, .028), (r, .048), (r * .90, .062), (r * .78, .058), (r * .70, .046)]
        plate = turned(P + [(.01, .045)])
        for hx, hz in holes: plate = cut(plate, roll((hx, -.1, hz), (hx, .3, hz), .15 * r), .005)
        g = skin(plate, (-r - .012, .0, -r - .012), (r + .012, .08, r + .012), .0036); st.lump(tilt(g), tilt(bare(lathe(P + [(0, .045)], 18))), "accent" if n == "L" else "white", bone="snout", cage=.012, dens=1.5, far=.5); tag(st, "button" + n)
        pairs = [(holes[0], holes[1]), (holes[2], holes[3])] if n == "L" else [(holes[0], holes[1])]
        for (a, c_), (d, e) in pairs: st.lump(None, tilt(bare(sweep(spline([(a, .024, c_), (a, .054, c_ * .7), (d, .054, e * .7), (d, .024, e)], 5), .014, 5))), "dark", bone="snout", dens=.5, far=.5); tag(st, "yarn")
        R = r + .026; half = both(turned([(R, .068), (R, .078), (R * .8, .086), (.004, .090)]), lambda p: p[:, 2], .005); lo, hi = (-R - .02, .045, -R - .02), (R + .02, .12, .032); g = skin(half, lo, hi, .0046); c = skin(half, lo, hi, .011); st.lump(tilt(g), tilt(light(c, 56)), "second", smooth=tilt(c), bone="lid" + n, cage=.012, dens=.6, far=.6); tag(st, "lid")
        w = r * 1.02; k = np.linspace(0, 44, 40); B = spline([(x - w, y + r + .030, z + .045), (x - w * .4, y + r + .062, z + .085), (x + w * .4, y + r + .062, z + .085), (x + w, y + r + .030, z + .045)], 40); st.lump(bare(sweep(B, .028 * (1 + .13 * np.sin(k)), 14)), bare(sweep(B[::8], .028, 5)), "trim", bone="brow" + n, cage=.012, dens=.7, far=.6); tag(st, "brow")
    # A tuft of loose yarn at the heel. It is what stands out above his back.
    for i, a in enumerate(np.linspace(-1.1, 1.1, 5)):
        L = .26 + .06 * ((i * 2) % 3); o = A(.05 * a, 1.36 - .02 * abs(a), -.16); P = spline([o - A(0, .06, 0), o + A(.05 * a, L * .45, -.02), o + A(.17 * a, L * .85, -.08 + .02 * i), o + A(.28 * a, L * .80, -.05), o + A(.30 * a, L * .56, -.03)], 34); st.lump(bare(sweep(P, .021 * (1 + .14 * np.sin(np.linspace(0, 44, 34))), 12)), bare(sweep(P[::5], .021, 4)), "hair", bone="tuft", cage=.01, dens=.6, far=.5); tag(st, "yarn2")

    for s, n in SIDES:
        at = len(st.los); arm(st, s, n, (.250, .720, -.05), .19, .17, (.064, .050), mitt=1.40, seed=40, knit=lambda v: mitten(v)[0] * .008); st.los[at].tag = "arm"; st.los[at + 1].tag = "mitt"
    # The badge: a round piece of blue felt with a star on it.
    disc = lambda r, k, high: (lambda a, q: (lambda n_: Geo(np.vstack([q + n_ * high, pull(SOCK, A([0, .55, .17]), 8, .2) + A(0, 0, high)]), [(i, (i + 1) % k, k) for i in range(k)]))(slope(SOCK, q) / np.linalg.norm(slope(SOCK, q), axis=1)[:, None]))(np.arange(k), onto(SOCK, np.stack([np.sin(np.arange(k) / k * TAU) * r, .55 + np.cos(np.arange(k) / k * TAU) * r, np.full(k, .6)], 1), (0, 0, -1), far=0))
    g = disc(.105, 16, .022); g = g if (normals(g) * A(0, 0, 1)).sum() > 0 else g.flip(); st.lump(None, g, "cape", bone="body", dens=.6, far=.7, aside=(0, 0, 2.4)); tag(st, "cape")
    chest_star(st, SOCK, (0, .55, 0), .078, "body", high=.040); tag(st, "star")
    at = len(st.los); cape(st, .735, .270, .245, .250, back=.03, star=.115, at=(0, 0, -.05)); collar(st, STEM, .735, .024, "body", lean=.02, front="trim")
    for l, t in zip(st.los[at:], ("cape", "cream", "cape", "star", "cape", "star")): l.tag = t
    # The mask is a felt band around the two knobs. The buttons stand before it.
    def band(k, rows):
        t = np.arange(k) / k * TAU; soft = lambda a: np.sign(a) * np.abs(a) ** .72; d = np.tile(np.stack([np.sin(t), 0 * t, np.cos(t)], 1), (len(rows), 1)); q = np.vstack([np.column_stack([soft(np.sin(t)) * (.335 + out), 0 * t + h + .012 * np.sin(t * 3), .205 + soft(np.cos(t)) * (.125 + out)]) for h, out in rows])
        f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(rows) - 1) for i in range(k)]; g = Geo(q, f); return g if (normals(g) * d).sum() > 0 else g.flip()
    st.lump(band(120, [(1.335, -.01), (1.34, .020), (1.38, .026), (1.44, .026), (1.50, .026), (1.525, .020), (1.53, -.01)]), band(26, [(1.335, -.01), (1.345, .026), (1.52, .026), (1.53, -.01)]), "dark", bone="snout", group=MASK, cage=.02, dens=.5, far=.6, aside=(0, 0, 2.4)); tag(st, "black")
    # Torn threads: pale on the blue heel, dark on the gold belly.
    crack(st, SOCK, [[(.19, .97, -.4), (.10, 1.04, -.4), (.15, 1.11, -.4), (.02, 1.17, -.4), (.08, 1.25, -.35), (-.03, 1.32, -.25)]], "head", w=.032, out=.022); tag(st, "cream")
    crack(st, SOCK, [[(-.19, .47, .4), (-.12, .42, .4), (-.15, .36, .4), (-.07, .31, .4), (-.11, .25, .4)]], "body", w=.016, out=.020); tag(st, "black")


GOLD, CREAM, INDIGO, PINK, ROSE, NAVY, SKY, STAR = map(hexa, ("#e2a42c", "#f7ecd4", "#4152ad", "#f2a0a4", "#d8404a", "#2a2140", "#3f9fd8", "#ffc93a"))
PLAIN = {"tongue": ROSE, "black": NAVY, "buttonL": SKY, "buttonR": CREAM, "yarn": NAVY, "lid": hexa("#b97a1c"), "brow": INDIGO, "yarn2": ROSE, "cape": hexa("#2f86cf"), "cream": CREAM, "star": STAR, "mitt": INDIGO}
def dye(name, p):
    col = np.repeat(PLAIN.get(name, GOLD)[None], len(p), 0); loose = noise(p, 60, 2) * .5 + noise(p, 140, 3) * .5
    if name == "wool":
        s, u = along(p); h, row = stitches(s, u, AROUND, ROW); band = np.round((row - CUFF) / ROW).astype(int) % 7; col = np.where((band >= 5)[:, None], CREAM, col); heel = np.linalg.norm((p - A(0, 1.12, -.24)) * A(.9, 1, 1), axis=1) + .014 * (np.abs(((u * AROUND) % 1) - .5) - .25) < .235; toe = row > TOE - .03
        col = np.where((heel | toe | (s < CUFF))[:, None], INDIGO, col) * (.62 + .44 * h)[:, None] * np.where(s < CUFF, .80 + .24 * ribs(u), 1)[:, None]; deep = 1 - .86 * (1 - smoothstep(.03, .36, p[:, 2] - HINGE[2])); col = np.where(lined(p)[:, None], PINK * deep[:, None], col)
    if name in ("arm", "mitt"): h, row = mitten(p); col = np.where((np.round((row - 2) / .034).astype(int) % 5 == 0)[:, None] & (name == "arm"), CREAM, col) * (.62 + .44 * h)[:, None]
    if name.startswith("button"): x, y, _, r = EYES[name[-1]]; d = np.hypot(p[:, 0] - x, p[:, 1] - y) / r; return np.clip(col * np.where((d > .70) & (d < .79), .80, 1.0)[:, None], 0, 1)
    return np.clip(col * (1 + .11 * loose)[:, None], 0, 1)


def dyed(st):
    N = st.size; col = np.full((N, N, 3), .5, np.float32); mask_ = np.zeros((N, N), bool)
    for part, y, x, P, _ in raster(st): col[y, x] = dye(getattr(part, "tag", ""), P); mask_[y, x] = True
    save_webp(os.path.join(MODELS, "hero-sock-dye.webp"), dilate(col, mask_), 72); say("dyed")


COLORS = dict(main="#e2a42c", tongue="#d8404a", dark="#2a2140", accent="#49a9dc", white="#f7ecd4", second="#b97a1c", trim="#ffc93a", hair="#d8404a", cape="#2f86cf", lining="#f7ecd4", mouth="#2a2140")
if __name__ == "__main__":
    bake = "bake" in DO or "mesh" in DO; st = Studio("hero-sock", 512, slots(**COLORS), prints=2.0); own = st.mat
    def plain(slot):                 # the wool brings its own bumps
        m = own(slot)
        for l in list(m["bsdf"].inputs["Normal"].links): m["links"].remove(l)
        return m
    st.mat = plain; sock(st); say(st.triangles())
    for what in ("gray", "color", "light"):
        if what in DO: st.picture(f"{OUT}/hero-sock-{what}", [(20, 8), (90, 6), (180, 14), (215, 22)], (0, .80, .1), 1.85, gray=what == "gray", light=what == "light", groups=(0, MASK) if 'mask' in sys.argv else (0,))
    if "bake" in DO: st.bake(); dyed(st)
    if bake: st.write(quality=70)
