"""Everything of the interface that is not a round button: stars, plates, boards, the shelf, the stick, the hand, small things for signs.
    python art/ui/things.py <work folder> [name ...] [--draft]"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kit import *
from pieces import SIGNS, flat, line, round_poly


def star_outline(r=1.0, inner=.52):
    return round_poly([((r if i % 2 == 0 else r * inner) * math.sin(math.pi * i / 5), (r if i % 2 == 0 else r * inner) * math.cos(math.pi * i / 5)) for i in range(10)], .13)


def star_on():
    """A fat star, pinched into a soft ridge from the middle to each tip."""
    o = star_outline(1.0, .56)
    k = len(o)
    ridge = [(x * .60, y * .60, .15 + .17 * min(1, (math.hypot(x, y) - .5) / .4)) for x, y in o]
    verts = [(x, y, 0) for x, y in o] + [(x, y, .15) for x, y in o] + ridge + [(0, 0, .46), (0, 0, 0)]
    faces = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in (0, 1) for i in range(k)]
    faces += [(2 * k + i, 2 * k + (i + 1) % k, 3 * k) for i in range(k)] + [((i + 1) % k, i, 3 * k + 1) for i in range(k)]
    handmade(mesh("star", verts, faces, clay(GOLD, .44, .9, .36)), .018, 7, .014)


def star_off():
    """The hollow that waits for a star, pressed into a pat of raw clay."""
    c = clay(hexa("#8d7f8f"), .6, .8, .32)
    hole = list(reversed(star_outline(.86, .56)))
    edge = [q[:2] for q in arc(1.08, 0, 360)][:-1]
    handmade(joined([slab(edge, .34, holes=(hole,)), slab(edge, .10)], c), .016, 5, .012)


def energy(whole):
    """The ring around a portrait. In danger the upper half is gone, and the rest is red and torn at both ends."""
    if whole:
        handmade(joined([coil(arc(1.0, 0, 360, .14, 90)[:-1], .115, closed=True)], clay(hexa("#39c79a"), .4, .9, .4)), .018, 4, .02)
        return
    red = clay(hexa("#e0281c"), .4, .9, .4)
    way = arc(1.0, 160, 372, .15, 60)
    thick = [1.18 if 6 < k < 55 else .72 + .5 * abs(math.sin(k * 1.7)) for k in range(61)]
    handmade(joined([coil(way, .125, taper=thick)], red), .018, 3, .03)
    for a, r, s in ((146, 1.03, .085), (136, .98, .05), (386, 1.04, .08), (396, .97, .05)):  # crumbs
        handmade(joined([ball(s, (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), .12), (1.2, .9, 1))], red), .012, 2, .02)


def alert():
    """Danger: a red triangle of clay with a cream edge, and a fat mark on it."""
    tip = [(-.86, -.62), (.86, -.62), (0, .88)]
    edge = [q[:2] for q in round_poly(tip, .26)]
    cream = clay(hexa("#fff0d0"), .5, 1, .4)
    handmade(joined([slab(edge, .30)], clay(hexa("#e0281c"), .4, .9, .4)), .018, 5, .014)
    handmade(joined([coil([(x, y, .26) for x, y in edge], .10, closed=True)], cream), .014, 4, .012)
    handmade(joined(rolled([(0, .34, .36), (0, .10, .37), (0, -.10, .36)], .15, taper=[1.12, .98, .74]) + [ball(.145, (0, -.37, .36))], cream), .012, 3, .01)


def beads(color, r=.105):
    """Sixteen pellets around a button. The page shows as many as are ready. At a lock-on they swell and turn hot, to stand out from the golden glow."""
    for i in range(16):
        a = math.tau * (i + .5) / 16
        b = ball(r, (math.sin(a) * 1.0, math.cos(a) * 1.0, .1), (1, 1, .82))
        m = clay(color, .5, .5, .5 + .01 * (i % 5))
        handmade(joined([b], m), .012, 2, .012, .2, .004)


def bed(color):
    pat(clay(color, scale=.30, relief=1.0), hollow=.16, lip=.10, h=.36)


def stick_base():
    ring = [p for p in arc(.86, 0, 360, .10, 90)][:-1]
    handmade(joined([coil(ring, .115, closed=True)], clay(CREAM, .55, 1, .4)), .018, 3, .014)
    for a in range(4):  # four small notches show the ways
        t = math.pi / 2 * a
        m = handmade(joined([ball(.06, (math.cos(t) * .62, math.sin(t) * .62, .06), (1, 1, .7))], clay(CREAM, .55, 1, .4)), .012, 2, .006)


def stick_knob():
    pat(clay(GOLD, scale=.36, relief=1.2), r=1.0, h=.55, hollow=.22, lip=.10)


def plate():
    """A brass label, as it hangs under a picture. Its middle can be stretched."""
    brass = grain(hexa("#c79a4c"), hexa("#e6c27a"), 9, metal=1, rough=.36, depth=.0015)
    body = slab(box(0, 0, 4.0, 1.0, .16), .10)
    m = body.modifiers.new("b", "BEVEL"); m.width, m.segments = .035, 4
    body.data.materials.append(brass)
    rim = coil([(*p, .10) for p in box(0, 0, 3.80, .80, .10)], .022, brass, closed=True)
    for s in (-1, 1):
        ball(.052, (s * 1.80, 0, .10), (1, 1, .6), brass)


def shelf():
    """The shelf of the workshop, on which every menu stands. Its middle can be stretched, so knots and dents stay near the ends."""
    wood = grain(hexa("#7a4a2a"), hexa("#c08e5a"), .55, rough=.58, depth=.03)
    b = slab(box(0, 0, 9.0, .46, .10), 1.30, -.65)
    m = b.modifiers.new("b", "BEVEL")
    m.width, m.segments = .07, 5
    b.data.materials.append(wood)
    for s in (-1, 1):  # dabs of clay that stayed there
        for x, y, r, c in ((4.05, .02, .12, RED), (3.80, -.10, .06, TEAL), (4.28, .10, .05, GOLD)):
            handmade(joined([ball(r, (x * s, y * s, .66), (1.25, .9, .5))], clay(c if s > 0 else CREAM, .55, .7, .5)), .012, 3, .01)


def pointer():
    """A dish for a face, and a golden arrow head that sticks out of it to the right: the jail, a friend or a crook is over there."""
    head = flat([(.08, .58), (1.08, 0), (.08, -.58)], 0, .34, .07)
    handmade(joined(head, clay(GOLD, .5, 1, .36)), .014, 12, .014)
    ring = [q[:2] for q in arc(.49, 0, 360)][:-1]
    handmade(joined([slab(ring, .42)], clay(CREAM, .55, 1, .34)), .014, 12, .014)


def marker():
    """Hangs over the thing to go to, and points down."""
    handmade(joined(flat([(-.72, .62), (.72, .62), (0, -.72)], 0, .34, .22), clay(GOLD, .5, 1, .36)), .018, 12, .018)


def hand(pose):
    """A plain glove of clay. "point" shows one finger, "open" grabs."""
    m = clay(WHITE, .55, 1, .4, .05)
    z = .28
    if pose == "point":  # the first finger, right beside the thumb, and three that are rolled in
        parts = [ball(.46, (.04, -.36, z), (1.04, .95, .62))] + rolled([(-.24, -.10, z), (-.30, .48, z + .02), (-.31, .82, z)], .165)
        for x, top in ((.06, .10), (.29, .05), (.49, -.06)):
            parts += rolled([(x, top - .20, z + .04), (x, top, z + .12), (x - .01, top - .08, z + .25), (x - .02, top - .26, z + .27)], .135)
        parts += rolled([(-.36, -.46, z + .10), (-.26, -.26, z + .30), (-.02, -.18, z + .40)], .13)
    else:
        parts = [ball(.46, (0, -.30, z), (1, .95, .55))]
        for x, y, t in ((-.40, .50, .28), (-.13, .68, .08), (.15, .66, -.10), (.42, .46, -.30)):
            parts += rolled([(x * .75, -.05, z), (x, y * .72, z + .05), (x + (-.04 if x < 0 else .04), y, z + .16)], .135)
        parts += rolled([(-.38, -.36, z), (-.70, -.12, z + .06), (-.78, .06, z + .14)], .14)
    handmade(joined(parts, m), .017, 9, .012)
    cuff = [p for p in arc(.34, 0, 360, 0)][:-1]
    c = joined([coil(cuff, .13, closed=True)], clay(RED, .55, 1, .4))
    handmade(move(c, (0, -.80, z - .02), (math.radians(80), 0, 0), (1.05, 1, 1)), .017, 3, .010)


def hood(state):
    """A crook, small: the pointed hood, the mask, two worried eyes. "in": behind bars."""
    c = clay(HOOD, .56, 1, .42)
    body = [ball(.62, (0, -.22, .30), (1.08, .98, .75))] + rolled([(0, .10, .34), (.10, .48, .36), (.34, .78, .34), (.62, .70, .32)], .30, [1.5, 1.05, .55, .32])
    handmade(joined(body, c), .018, 10, .016)
    handmade(joined([ball(.44, (0, -.24, .60), (1.16, .64, .55))], clay(hexa("#2b1833"), .5, .6, .4)), .016, 5, .008)
    for s in (-1, 1):
        ball(.185, (.20 * s, -.22, .84), (1, 1.08, .55), glaze(hexa("#fbf6ea")))
        ball(.082, (.20 * s + .03, -.24, .945), (1, 1, .4), glaze(hexa("#1b1420")))
    if state == "in":
        steel = clay(hexa("#77808f"), .42, .7, .4)
        for x in (-.62, -.21, .21, .62):
            handmade(joined(rolled([(x, -.86, 1.0), (x, .80, 1.0)], .075), steel), .016, 3, .008)
        for y in (-.80, .74):
            handmade(joined(rolled([(-.80, y, 1.04), (.80, y, 1.04)], .085), steel), .016, 3, .008)


def ghost(mood):
    """The first boss, until the portraits of the real model are there."""
    m = clay(GHOST, .5, .8, .36, .05)
    pts = [(-.62, -.80)] + [p[:2] for p in arc(.62, 180, 0, center=(0, .30))] + [(.62, -.80), (.38, -.60), (.18, -.84), (-.04, -.62), (-.26, -.84), (-.42, -.62)]
    handmade(joined([slab(round_poly(pts, .10), .42), ball(.55, (0, .25, .28), (1, 1.05, .8))], m), .02, 14, .018)
    dark, brow = clay(hexa("#2b1c38"), .45, .5, .4), {1: -.05, 2: .28, 3: .5, "dizzy": 0}[mood]
    for s in (-1, 1):
        if mood == "dizzy":
            sp = [(.24 * s + math.cos(t * .5) * .022 * t * .5, .30 + math.sin(t * .5) * .022 * t * .5, .80) for t in range(16)]
            joined([coil(sp, .028)], dark)
            continue
        ball(.15, (.24 * s, .28, .72), (.85, 1.25, .45), glaze(hexa("#20142b")))
        joined(rolled([(.10 * s, .52 - brow * .22, .76), (.38 * s, .52 + brow * .16, .70)], .042), dark)
    w = {1: (.20, .10), 2: (.17, .13), 3: (.25, .19), "dizzy": (.12, .12)}[mood]
    handmade(joined([ball(1, (0, -.10, .66), (*w, .10))], clay(hexa("#4a1f55"), .45, .5, .4)), .012, 2, .003)


def thing_ball():
    """Black patches lie on the ball where the corners of the old solid are."""
    handmade(joined([ball(.88, (0, 0, .5))], clay(WHITE, .52, 1, .34, .04)), .022, 3, .012)
    dark = clay(BLACK, .5, .8, .4)
    g = (1 + 5 ** .5) / 2
    turn = Matrix.Rotation(.50, 3, "X") @ Matrix.Rotation(.36, 3, "Y")
    for v in [Vector(c) for a in (-1, 1) for b in (-g, g) for c in ((0, a, b), (a, b, 0), (b, 0, a))]:
        v = turn @ v.normalized()
        if v.z < -.1:
            continue
        o = slab([(.30 * math.cos(math.tau * i / 5), .30 * math.sin(math.tau * i / 5)) for i in range(5)], .05)
        o.matrix_world = Matrix.Translation(v * .862 + Vector((0, 0, .5))) @ v.to_track_quat("Z", "Y").to_matrix().to_4x4()
        handmade(joined([o], dark), .012, 3, .003)


def thing_bomb():
    handmade(joined([ball(.76, (0, -.10, .45))], clay(PINK, .52, 1, .36)), .022, 3, .014)
    handmade(joined([lathe("cap", [(0, .22), (.24, .20), (.27, 0), (0, 0)], None)], clay(CREAM, .5, .8, .4)), .014, 4, .006)
    cap = bpy.context.scene.collection.objects[-1]
    move(cap, (.30, .56, .72), (math.radians(-46), math.radians(24), 0))
    joined(rolled([(.40, .70, .86), (.50, .86, .92), (.70, .90, .90)], .045), clay(GOLD, .5, .5, .4))
    import random
    r = random.Random(5)
    for i in range(26):
        v = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(.15, 1))).normalized()
        a = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))).cross(v).normalized() * .085
        p = v * .775 + Vector((0, -.10, .45))
        joined(rolled([tuple(p - a), tuple(p + a)], .036), clay((TEAL, GOLD, RED, WHITE, BLUE)[i % 5], .45, .3, .5))


def lantern(lit):
    """The head of a street lantern, as it stands in the first world. Its light is what makes the ghost solid."""
    post, brass = clay(hexa("#2f6f78"), .52, 1, .4), clay(hexa("#f09a00"), .48, .9, .4)
    up = (math.radians(-90), 0, 0)
    handmade(move(lathe("post", [(0, -1.0), (.17, -1.0), (.15, -.72), (.24, -.60), (.17, -.48), (.46, -.36), (.50, -.24), (0, -.22)], post), rot=up), .018, 5, .014)
    glass = plain("glass", hexa("#ff9d1c"), .5, glow=1.5) if lit else clay(hexa("#5d7196"), .38, .5, .4)
    handmade(move(lathe("glass", [(0, -.24), (.27, -.22), (.42, .0), (.42, .22), (.27, .44), (0, .46)], glass), rot=up), .016, 4, .008)
    for a in (35, 145, 90, 215, 325):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        handmade(joined(rolled([(c * .38, -.24, s * .38), (c * .50, .10, s * .50), (c * .37, .46, s * .37)], .055), post), .014, 3, .006)
    handmade(move(lathe("cap", [(0, .44), (.58, .42), (.64, .52), (.36, .74), (.15, .86), (.20, .96), (.12, 1.06), (0, 1.08)], brass), rot=up), .018, 5, .012)


def thing_jail():
    stone, dark, steel = clay(hexa("#a9a3b4"), .6, 1, .3), clay(hexa("#2a2233"), .6, .4, .4), clay(hexa("#6f7a8c"), .42, .7, .4)
    handmade(joined([slab(box(0, -.05, 1.60, 1.36, .10), .5), *[slab(box(x, .70, .30, .34, .05), .56) for x in (-.65, -.215, .215, .65)]], stone), .02, 5, .016)
    handmade(joined([slab(box(0, -.22, .96, .92, .08), .1, .46)], dark), .016, 3, .003)
    for x in (-.36, -.12, .12, .36):
        handmade(joined(rolled([(x, -.64, .62), (x, .20, .62)], .055), steel), .014, 3, .006)
    handmade(joined([slab(box(0, .42, 1.16, .26, .06), .12, .50)], clay(RED, .5, .8, .4)), .014, 4, .006)


def tablet():
    """The device, held upright, with a small picture that lies on its side."""
    handmade(joined([slab(box(0, 0, 1.10, 1.76, .16), .16)], clay(hexa("#3c3547"), .5, .9, .36)), .016, 6, .010)
    handmade(joined([slab(box(0, 0, .90, 1.52, .06), .05, .14)], clay(hexa("#4d8fc4"), .5, .7, .4)), .014, 3, .005)
    handmade(joined([ball(.17, (.12, .38, .20), (1, 1, .5))], clay(GOLD, .5, .7, .4)), .012, 3, .004)
    handmade(joined(flat([(-.42, -.70), (.02, -.36), (-.20, -.02), (.10, .34), (-.42, .70)], .17, .08, .1), clay(hexa("#5c9a4a"), .5, .7, .4)), .012, 4, .004)


def bend():
    """The way to turn it."""
    ring = [p[:2] for p in arc(.86, 150, 40)]
    handmade(joined(line(ring, 0, .085) + flat([(.52, .80), (.98, .70), (.82, .24)], 0, .18, .06), clay(GOLD, .5, .8, .4)), .016, 5, .006)


def plug():
    """The lamp of the workshop went out: a plug beside its socket."""
    c, d = clay(CREAM, .55, 1, .36), clay(PLUM, .5, .8, .4)
    handmade(joined([slab(box(-.40, 0, .56, .70, .14), .34)] + rolled([(-.70, 0, .17), (-1.0, .02, .17), (-1.2, -.18, .17)], .09), d), .018, 7, .01)
    for y in (-.17, .17):
        joined(rolled([(-.12, y, .17), (.14, y, .17)], .05), clay(hexa("#c9a24c"), .35, .3, .4))
    handmade(joined([slab(box(.66, 0, .60, .90, .16), .36)], c), .018, 7, .01)
    for y in (-.17, .17):
        joined([ball(.075, (.40, y, .33), (1, 1, .6))], clay(hexa("#2a2233"), .6, .3, .4))


def cape(color):
    """A pal in one sign: the small cape that a crook gets when he joins."""
    o = [(-.24, .66), (.24, .66), (.46, .10), (.74, -.60), (.30, -.72), (.02, -.58), (-.30, -.74), (-.70, -.56), (-.44, .10)]
    handmade(joined([slab(round_poly(o, .14), .24)] + [coil([(x * .30, .58, .22), (x * .62, -.52, .26)], .07) for x in (-1, 0, 1)], clay(color, .52, .9, .38)), .018, 12, .02)
    handmade(joined(rolled([(-.26, .66, .24), (0, .74, .30), (.26, .66, .24)], .10), clay(GOLD, .5, .7, .4)), .014, 4, .006)


def ring():
    """The coil that is laid around while a world is built."""
    pts = [p for p in arc(.86, 90, -270, .14, 120)][:-1]
    handmade(joined([coil(pts, .12, closed=True)], clay(GOLD, .5, 1, .4)), .016, 3, .016)


def ring_bed():
    o, i = [p[:2] for p in arc(1.06, 0, 360, steps=90)][:-1], [p[:2] for p in arc(.66, 360, 0, steps=90)][:-1]
    handmade(joined([slab(o, .14, holes=(i,))], clay(hexa("#7a6b80"), .6, 1, .34)), .016, 6, .012)


INK, HOT, SUN, SKY = hexa("#1d1830"), hexa("#f2551e"), hexa("#ffd21a"), hexa("#3fb4ea")


def word_letter(ch, side=None):
    """One letter of the boss of the comic world: orange clay, black ink on its front, and two eyes on top. `side`: another color for the letters of the hero."""
    if ch == "o":
        lines = [([p[:2] for p in arc(.50, 0, 360, steps=60)][:-1], True)]
    elif ch == "s":
        lines = [([(x * .92, y) for x, y in [(.44, .44), (.30, .60), (.0, .66), (-.30, .56), (-.40, .34), (-.26, .12), (.06, -.02), (.34, -.18), (.42, -.40), (.28, -.62), (.0, -.70), (-.30, -.64), (-.46, -.46)]], False)]
    else:
        lines = [([(-.38, -.68), (-.38, .64)], False), ([(-.38, .64), (.06, .64), (.30, .52), (.34, .32), (.22, .10), (-.05, .02), (-.38, .0)], False), ([(-.38, .0), (.08, -.02), (.36, -.14), (.44, -.36), (.32, -.58), (.06, -.68), (-.38, -.68)], False)]
    tall = 1.28 if ch == "o" else 1
    for r, z, color in ((.25, .22, side or HOT), (.185, .38, INK)):
        parts = []
        for pts, closed in lines:
            q = [(x, y * tall - .16, z) for x, y in pts]
            parts += [coil(q, r, closed=True)] if closed else rolled(q, r)
        handmade(joined(parts, clay(color, .5, .9, .36)), .018, 5, .012)
    for x in (-.24, .24):
        ball(.225, (x, .74, .42), (1, 1.08, .7), glaze(hexa("#fbf6ea")))
        ball(.10, (x * .8, .71, .57), (1, 1.1, .5), glaze(hexa("#1b1420")))


def nose():
    """The nose of the word. Free: a kick counts."""
    handmade(joined([ball(.62, (0, .06, .42), (1, 1, .8)), ball(.30, (-.60, -.26, .34), (1, .9, .8)), ball(.30, (.60, -.26, .34), (1, .9, .8)), ball(.36, (0, -.34, .52), (1.1, .8, .8))], clay(SUN, .5, 1, .4)), .02, 6, .016)
    for x in (-.17, .17):
        ball(.095, (x, -.50, .78), (1, .8, .5), glaze(hexa("#241a1c")))


def peg():
    """The blue clothes peg that he puts on his nose. Then no kick counts."""
    for sx in (-1, 1):
        handmade(joined(rolled([(sx * .30, -.92, .3), (sx * .17, -.05, .34), (sx * .30, .92, .3)], .15), clay(SKY, .5, .8, .4)), .016, 3, .008)
    handmade(joined(rolled([(-.42, .05, .44), (.42, .05, .44)], .13), clay(INK, .5, .8, .4)), .014, 3, .008)


def comic_door():
    """A door of the comic world without its post: it swings around its left edge."""
    handmade(joined([slab(box(0, 0, 1.84, 1.16, .05), .22)], clay(INK, .5, .8, .4)), .016, 4, .010)
    handmade(joined([slab(box(0, 0, 1.60, .92, .04), .10, .20)], clay(hexa("#ffc20e"), .5, .8, .4)), .014, 3, .006)
    burst = [((.36 if i % 2 == 0 else .19) * math.cos(math.pi * i / 9), (.36 if i % 2 == 0 else .19) * math.sin(math.pi * i / 9)) for i in range(18)]
    joined([slab(burst, .06, .30)], clay(HOT, .5, .6, .4))
    for sx in (-1, 1):
        joined([slab([(sx * x, y) for x, y in ([(.50, .24), (.62, .24), (.74, 0), (.62, -.24), (.50, -.24), (.61, 0)] if sx < 0 else [(.50, -.24), (.62, -.24), (.74, 0), (.62, .24), (.50, .24), (.61, 0)])], .06, .30)], clay(INK, .5, .6, .4))


def comic_post():
    handmade(joined(rolled([(0, -.78, .25), (0, .62, .25)], .13), clay(INK, .5, .8, .4)), .014, 3, .008)
    handmade(joined([ball(.24, (0, .74, .28), (1.1, .9, .9))], clay(RED, .5, .8, .4)), .014, 3, .010)


def corner_flag():
    """A flag of the paper soccer field that sticks in the ground."""
    handmade(joined(rolled([(-.42, -.90, .2), (-.30, .88, .2)], .075), clay(WHITE, .5, .8, .4)), .014, 3, .006)
    handmade(joined(flat([(-.30, .84), (.78, .46), (-.36, .06)], .14, .12, .06), clay(RED, .5, .9, .4)), .014, 6, .014)
    handmade(joined([ball(.32, (-.42, -.92, .16), (1.5, .45, .8))], clay(hexa("#5c9a4a"), .55, 1, .4)), .016, 5, .014)


def paper_stand():
    """A stand of the pop-up book, up: a folded wall, and people on top of it."""
    skins, shirts = [SKIN, hexa("#8a5a3c"), hexa("#f0c49c"), hexa("#6b4128"), SKIN], [RED, WHITE, BLUE, GOLD, TEAL]
    for i, x in enumerate((-.72, -.36, 0, .36, .72)):
        up = .05 if i % 2 else 0
        joined([slab(round_poly([(x - .15, .30), (x + .15, .30), (x + .13, .62 + up), (x - .13, .62 + up)], .06), .12, .02)], clay(shirts[i], .5, .8, .4))
        joined([ball(.145, (x, .78 + up, .12), (1, 1.08, .7))], clay(skins[i], .5, .8, .4))
        joined([ball(.15, (x, .84 + up, .09), (1.02, .86, .74))], clay(hexa("#2a1a18"), .55, .9, .4))
        for sx in (-.05, .05):
            joined([ball(.022, (x + sx, .765 + up, .222))], clay(BLACK, .4, .2, .4))
    handmade(joined([slab(box(0, -.22, 2.06, 1.02, .05), .20)], clay(CREAM, .55, 1, .4)), .016, 5, .010)
    handmade(joined([slab(box(0, .32, 2.14, .17, .05), .30)], clay(TEAL, .5, .9, .4)), .014, 4, .010)
    for i in range(6):
        a, b = -.90 + i * .30, -.60 + i * .30
        joined([slab([(a, -.50), (b, -.50), (b, .20), (a, .20)], .05 if i % 2 else .09, .20)], clay(hexa("#ffcf3f") if i % 2 else hexa("#ee9414"), .5, .8, .4))
    for i in range(5):
        star = [((.075 if k % 2 == 0 else .034) * math.sin(math.pi * k / 5) - .72 + i * .36, (.075 if k % 2 == 0 else .034) * math.cos(math.pi * k / 5) - .615) for k in range(10)][::-1]
        joined([slab(star, .05, .20)], clay((RED, TEAL)[i % 2], .5, .6, .4))


def pull_tab():
    """The tab on the ground that folds a stand. It points at whoever pulls."""
    o = [(-.34, .74), (.34, .74), (.34, -.10), (.72, -.10), (0, -.90), (-.72, -.10), (-.34, -.10)]
    handmade(joined([slab(round_poly(o[::-1], .07), .14)], clay(hexa("#ffb400"), .5, .9, .4)), .016, 5, .012)
    i = [(-.17, .60), (.17, .60), (.17, -.24), (.40, -.24), (0, -.68), (-.40, -.24), (-.17, -.24)]
    handmade(joined([slab(round_poly(i[::-1], .05), .07, .14)], clay(CREAM, .5, .9, .4)), .012, 4, .008)
    handmade(joined([slab(box(0, .78, 1.02, .26, .05), .18, .02)], clay(hexa("#e8622a"), .5, .9, .4)), .014, 4, .010)


def field_open():
    """The paper soccer field with his mouth open. Lying down, the picture is squeezed by the page."""
    green, dark = hexa("#3fae4c"), hexa("#2b8a3c")
    o = [(-.94, -.86), (.94, -.86), (.84, .86), (-.84, .86)]
    handmade(joined([slab(round_poly(o, .06), .16)], clay(green, .52, .9, .38)), .016, 5, .012)
    for y in (-.62, -.02, .56):
        w = .90 - .05 * (y + .86)
        joined([slab([(-w, y - .13), (w, y - .13), (w - .012, y + .13), (-w + .012, y + .13)], .02, .155)], clay(dark, .52, .8, .38))
    chalk = clay(WHITE, .5, .7, .4)
    joined(rolled([(-.84, -.78, .18), (-.76, .77, .18), (.76, .77, .18), (.84, -.78, .18), (-.84, -.78, .18)], .026), chalk)
    joined([coil([p for p in arc(.40, 0, 360, .18, 60, center=(0, .36))][:-1], .026, closed=True)], chalk)
    handmade(joined([slab(box(0, -.46, 1.10, .72, .10), .10, .14)], clay(WHITE, .5, .9, .4)), .014, 5, .010)
    joined([slab(box(0, -.48, .90, .56, .12), .05, .22)], clay(hexa("#3a1420"), .6, .5, .3))
    for x in (-.30, 0, .30):
        joined([slab(box(x, -.255, .25, .13, .04), .06, .25)], clay(WHITE, .4, .5, .5))
    handmade(joined([ball(.26, (0, -.66, .27), (1.1, .42, .5))], clay(PINK, .4, .8, .5)), .010, 4, .008)
    for x in (-.17, .17):
        ball(.185, (x, .38, .24), (1, 1.1, .6), glaze(hexa("#fbf6ea")))
        ball(.085, (x * .9, .44, .345), (1, 1.1, .5), glaze(hexa("#1b1420")))
        joined(rolled([(x * .25 + x * .2, .70, .26), (x * 2, .64, .26)], .05), clay(hexa("#1d2a58"), .5, .7, .4))


MUSTARD, VIOLET, NAVY = hexa("#e6b52c"), hexa("#8a5cc4"), hexa("#2a2f6a")


def card_wall():
    """The wall of the tin town, up: striped card with a shield on it."""
    handmade(joined([slab(box(0, 0, 2.06, 1.30, .05), .18)], clay(hexa("#d9a86c"), .6, 1, .36)), .018, 5, .012)
    for i in range(6):
        x = -1.13 + i * .38
        o = [(max(-.96, min(.96, x + dx)), y) for dx, y in ((0, -.58), (.19, -.58), (.49, .58), (.30, .58))]
        joined([slab(o, .04, .17)], clay(MUSTARD if i % 2 else hexa("#f6e3b0"), .52, .8, .4))
    shield = [(-.36, .42), (0, .50), (.36, .42), (.34, -.06), (0, -.48), (-.34, -.06)]
    handmade(joined([slab(round_poly([(x * 1.18, y * 1.14) for x, y in shield][::-1], .05), .08, .20)], clay(NAVY, .5, .8, .4)), .012, 4, .006)
    handmade(joined([slab(round_poly(shield[::-1], .05), .07, .27)], clay(VIOLET, .5, .9, .4)), .012, 4, .006)
    star = [((.24 if k % 2 == 0 else .11) * math.sin(math.pi * k / 5), (.24 if k % 2 == 0 else .11) * math.cos(math.pi * k / 5) + .02) for k in range(10)][::-1]
    joined([slab(star, .06, .33)], clay(WHITE, .5, .6, .4))


def can_ring():
    """The ring of a tin can that pulls a wall up, and its tag with an arrow."""
    steel = clay(hexa("#aeb4c4"), .28, .4, .45)
    handmade(joined([coil([(-.30 + .56 * math.cos(a), -.20 + .50 * math.sin(a), .22) for a in [2 * math.pi * i / 40 for i in range(40)]], .12, closed=True)], steel), .012, 4, .004)
    handmade(joined([ball(.20, (-.30, -.72, .20), (1.3, .7, .8))], steel), .012, 4, .004)
    handmade(joined([slab(round_poly([(.18, -.62), (.86, -.62), (.86, .52), (.66, .78), (.38, .78), (.18, .52)], .05), .12, .22)], clay(WHITE, .5, .9, .4)), .014, 4, .008)
    joined(line([(.52, -.42), (.52, .24)], .34, .075) + flat([(.52, .46), (.26, .08), (.78, .08)][::-1], .34, .08, .04), clay(NAVY, .5, .7, .4))


def lava_ball(hot):
    """Lava of the robot. Hot: it glows and drips. Cooled: a dark lump with a little warmth in its cracks."""
    skin = clay(hexa("#ff7a12") if hot else hexa("#2b2430"), .42 if hot else .6, 1, .4)
    lumps = [(0, 0, .40, .66), (-.42, .22, .42, .36), (.40, .26, .40, .38), (.36, -.34, .42, .36), (-.34, -.38, .42, .36), (.02, .50, .40, .34)]
    handmade(joined([ball(r, (x, y, z)) for x, y, z, r in lumps], skin), .03, 6, .03)
    spots = [(-.30, .10, .30, .16), (.24, .30, .34, .13), (.16, -.28, .36, .18), (-.16, -.44, .24, .11), (-.06, .46, .28, .12)]
    handmade(joined([ball(r, (x, y, .96 if abs(x) < .32 and abs(y) < .32 else .80), (1.25, .8, .5)) for x, y, w, r in spots], clay(hexa("#ffb81c") if hot else hexa("#ff6a10"), .35, .6, .5)), .010, 4, .006)
    if hot:
        handmade(joined([ball(.17, (-.56, -.44, .30), (.8, 1.5, .8)), ball(.13, (.60, -.52, .30), (.8, 1.6, .8))], skin), .010, 4, .006)


def pepper():
    """A fat red pepper that hangs from its stalk. The sock cannot stand it."""
    way = [(-.10, .34, .40), (-.12, .12, .42), (-.08, -.12, .38), (.02, -.36, .31), (.17, -.56, .22), (.33, -.70, .13), (.45, -.76, .07)]
    handmade(joined([ball(r, (x, y, .4)) for x, y, r in way], clay(hexa("#e0261c"), .3, 1, .5)), .022, 6, .02)
    handmade(joined([ball(.15, (-.10 + .27 * math.cos(a), .60 + .05 * math.sin(a * 2), .4 + .27 * math.sin(a)), (1.2, .55, 1.2)) for a in [i * math.tau / 6 for i in range(6)]] + [ball(.24, (-.10, .64, .4), (1.1, .5, 1.1)), ball(.08, (-.09, .76, .4), (.9, 1.5, .9)), ball(.07, (-.04, .88, .4), (.9, 1.5, .9))], clay(hexa("#3f9a45"), .5, 1, .4)), .012, 5, .01)


def knit_hole():
    """A hole in the quilt with a thick knitted rim, seen a little from above."""
    ring = lambda r, z, y=0, n=40, squeeze=.46: [(r * math.cos(a), y + r * squeeze * math.sin(a), z) for a in [math.tau * i / n for i in range(n)]]
    joined([slab(ring(.74, 0, .02)[:], .05)], clay(hexa("#4a1f35"), .8, .6, .3))
    joined([slab(ring(.56, 0, .08)[:], .06)], clay(hexa("#241020"), .9, .4, .3))
    handmade(joined([coil(ring(.80, .20), .19, closed=True)], clay(hexa("#d9727f"), .75, 1, .3)), .016, 8, .012)
    for i in range(26):
        a = math.tau * i / 26
        c, s = math.cos(a), math.sin(a)
        joined(rolled([(c * .70, s * .70 * .46, .37), (math.cos(a + .10) * .92, math.sin(a + .10) * .92 * .46, .36)], .034), clay(hexa("#f3e6cf"), .7, .8, .3))


def yarn():
    """A ball of yarn, wound in all directions. It lies on the rim where the sock comes up."""
    c = clay(hexa("#ffd020"), .75, 1, .3)
    joined([ball(.72, (0, 0, .72))], c)
    turns = []
    # Bundles of five threads side by side, each bundle in a way of its own.
    for lean, turn in ((.2, .3), (1.25, 1.2), (.9, -.9), (1.45, 2.3), (.5, 2.0), (1.1, .2)):
        n = (math.sin(lean) * math.cos(turn), math.sin(lean) * math.sin(turn), math.cos(lean))
        u = (-math.sin(turn), math.cos(turn), 0)
        v = (n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0])
        for off in (-.30, -.15, 0, .15, .30):
            r = math.sqrt(.745 ** 2 - off * off)
            turns.append(coil([tuple(n[j] * off + r * (math.cos(s) * u[j] + math.sin(s) * v[j]) + (.76 if j == 2 else 0) for j in range(3)) for s in [math.tau * k / 40 for k in range(40)]], .078, closed=True))
    joined(turns, c)
    joined(rolled([(.42, -.60, .30), (.62, -.82, .12), (.86, -.80, .10), (.98, -.92, .10)], .055), c)


def thread():
    """The loose end of a red thread: a wave, and a large loop to hold it, wound with cream."""
    red, cream = clay(hexa("#e0261c"), .6, 1, .35), clay(hexa("#fbe9cf"), .6, 1, .3)
    way = [(-1.02 + 1.12 * k / 60, .11 * math.sin(k * .25), .18) for k in range(61)]
    x, y = way[-1][:2]
    handmade(joined(rolled(way, .095) + [ball(.17, (x, y, .24))], red), .008, 5, .006)
    ring = lambda a: (x + .42 - .38 * math.cos(a), y + .38 * math.sin(a), .24)
    for k in range(12):
        joined(rolled([ring(math.tau * (k + j / 6) / 12) for j in range(7)], .125 if k % 2 else .118), cream if k % 2 else red)


def tie():
    """The same thread, pulled tight around his neck, with a knot."""
    c = clay(hexa("#e0261c"), .6, 1, .35)
    wound = []
    for h, lean in ((.34, .06), (.12, -.06), (-.10, .06), (-.32, -.03)):
        wound += rolled([(.84 * math.cos(s), h - .24 * math.sin(s) + lean * math.cos(s), .3 + .5 * math.sin(s)) for s in [math.pi * k / 28 for k in range(29)]], .092)
    knot = [ball(.15, (-.30, .0, 1.05)), coil([(-.30 - .24 - .22 * math.cos(a), .10 + .17 * math.sin(a), 1.05) for a in [math.tau * k / 16 for k in range(16)]], .06, closed=True), coil([(-.30 + .24 + .22 * math.cos(a), .10 + .17 * math.sin(a), 1.05) for a in [math.tau * k / 16 for k in range(16)]], .06, closed=True)]
    handmade(joined(wound + knot, c), .008, 5, .006)


def candy():
    """Sprinkles that burst apart."""
    colors = ["#ff5fa8", "#ffd23c", "#3cc7e8", "#fff3dc", "#5b6be0", "#f0382e"]
    for i in range(30):
        a, r = i * 2.39996, .10 + .84 * math.sqrt((i + .5) / 30)
        x, y, t = r * math.cos(a), r * math.sin(a), a + (.6 if i % 2 else -.4)
        joined(rolled([(x - .10 * math.cos(t), y - .10 * math.sin(t), .2), (x + .10 * math.cos(t), y + .10 * math.sin(t), .2)], .058), clay(hexa(colors[i % 6]), .3, 1, .5))


def gong():
    """The golden gong in the goal of the octopus."""
    gold = grain(hexa("#e0a21e"), hexa("#ffd860"), 9, metal=1, rough=.32, depth=.0015)
    edge = lambda r: [q[:2] for q in arc(r, 0, 360)][:-1]
    handmade(joined([slab(edge(.92), .10), slab(edge(.30), .24)], gold), .012, 4, .02)
    for r in (.92, .66, .44):
        joined([coil([(r * math.cos(a), r * math.sin(a), .12) for a in [math.tau * k / 48 for k in range(48)]], .055, closed=True)], gold)


def gloves():
    """Four blue goalie gloves, two and two: his wall."""
    blue, dark = clay(hexa("#1767e0"), .45, 1, .35), clay(hexa("#22304f"), .5, .8, .3)
    for gx, gy in ((-.46, .48), (.46, .48), (-.46, -.50), (.46, -.50)):
        z = .3 if gy > 0 else .55
        fingers = [q for i in range(4) for q in rolled([(gx - .26 + i * .17, gy + .10, z), (gx - .30 + i * .20, gy + .36 + (.05 if i in (1, 2) else 0), z + .04)], .105)]
        thumb = rolled([(gx + (.24 if gx > 0 else -.24), gy - .08, z), (gx + (.42 if gx > 0 else -.42), gy + .10, z + .04)], .10)
        handmade(joined([ball(.36, (gx, gy - .02, z), (1, .92, .62))] + fingers + thumb, blue), .012, 5, .01)
        joined([coil([(gx + .26 * math.cos(a), gy - .36 + .07 * math.sin(a), z + .06 * math.sin(a)) for a in [math.tau * k / 20 for k in range(20)]], .06, closed=True)], dark)


def glass_goal():
    """A goal of pale glass with dark joints, and a net behind it."""
    glass, dark, net = clay(hexa("#d9f4f2"), .2, .4, .5), clay(hexa("#26345c"), .5, .8, .3), clay(hexa("#f4fbff"), .7, .4, .3)
    w, h = 1.75, 1.0
    for i in range(-8, 13):
        x = i * .28
        joined([q for a, b in [((x, -h + .06), (x + 1.0, h)), ((x + 1.0, -h + .06), (x, h))] for q in _cut(a, b, w, h)] or [ball(.001, (0, 0, 0))], net)
    handmade(joined(rolled([(-w, -h, .2), (-w, h, .2)], .11) + rolled([(-w, h, .2), (w, h, .2)], .11) + rolled([(w, h, .2), (w, -h, .2)], .11), glass), .006, 4, .004)
    joined([ball(.17, (x, y, .22), (1, .62, 1)) for x in (-w, w) for y in (-h, 0, h)], dark)


def _cut(a, b, w, h):
    """The part of a thread of the net that lies inside of the goal."""
    pts = [(a[0] + (b[0] - a[0]) * k / 24, a[1] + (b[1] - a[1]) * k / 24) for k in range(25)]
    inside = [(x, y, .04) for x, y in pts if abs(x) <= w - .06 and abs(y) <= h - .04]
    return rolled([inside[0], inside[-1]], .018) if len(inside) > 2 else []


def halo():
    """The golden ring on the ground under the hero who is played."""
    joined([coil([(.90 * math.cos(a), .40 * math.sin(a), .1) for a in [math.tau * k / 48 for k in range(48)]], .085, closed=True)], clay(GOLD, .4, .6, .4))


def boo():
    """The power of the ghost: he bursts out with a wide open mouth, and his call goes round him in rays."""
    m = clay(GHOST, .5, .8, .36, .05)
    for k in range(12):
        a = math.tau * (k + .5) / 12
        joined(rolled([(.86 * math.cos(a), .86 * math.sin(a), .05), ((1.08 if k % 2 else .98) * math.cos(a), (1.08 if k % 2 else .98) * math.sin(a), .05)], .055), clay(HOOD, .5, .8, .4))
    pts = [(-.50, -.62)] + [p[:2] for p in arc(.50, 180, 0, center=(0, .16))] + [(.50, -.62), (.30, -.46), (.13, -.68), (-.04, -.48), (-.22, -.68), (-.35, -.48)]
    arms = rolled([(-.40, .0, .3), (-.72, .24, .4)], .13) + rolled([(.40, .0, .3), (.72, .24, .4)], .13)
    handmade(joined([slab(round_poly(pts, .09), .40), ball(.45, (0, .14, .28), (1, 1.05, .8))] + arms, m), .02, 14, .014)
    for s in (-1, 1):
        ball(.105, (.18 * s, .28, .62), (.9, 1.3, .45), glaze(hexa("#20142b")))
    handmade(joined([ball(1, (0, -.12, .60), (.20, .25, .12))], clay(hexa("#4a1f55"), .45, .5, .4)), .012, 2, .003)


def balls():
    """The power of the soccer field: three balls at once."""
    g = (1 + 5 ** .5) / 2
    for i, (x, y) in enumerate(((0, .46), (-.50, -.38), (.50, -.38))):
        c = Vector((x, y, .5))
        handmade(joined([ball(.47, tuple(c))], clay(WHITE, .52, 1, .34, .04)), .016, 3, .008)
        turn = Matrix.Rotation(.50 + i, 3, "X") @ Matrix.Rotation(.36 + i * .7, 3, "Y")
        for v in [Vector(q) for a in (-1, 1) for b in (-g, g) for q in ((0, a, b), (a, b, 0), (b, 0, a))]:
            v = turn @ v.normalized()
            if v.z < -.1:
                continue
            o = slab([(.16 * math.cos(math.tau * k / 5), .16 * math.sin(math.tau * k / 5)) for k in range(5)], .03)
            o.matrix_world = Matrix.Translation(v * .458 + c) @ v.to_track_quat("Z", "Y").to_matrix().to_4x4()
            joined([o], clay(hexa("#2a56b8"), .5, .8, .4))


def splat():
    """The power of the robot: a lump that splashes. Never red or orange, those are dangers."""
    goo, light = clay(hexa("#78c81e"), .3, .8, .4), clay(hexa("#d8f59a"), .3, .6, .4)
    r = [.62, .98, .60, .80, .52, .92, .58, .74, .56, 1.0, .60, .84, .54, .88]
    edge = []
    for k in range(140):  # wide, soft lobes that run into each other
        a = 14 * k / 140
        i, f = int(a), (1 - math.cos(math.pi * (a % 1))) / 2
        q = r[i] * (1 - f) + r[(i + 1) % 14] * f
        edge.append((q * math.cos(math.tau * k / 140), .92 * q * math.sin(math.tau * k / 140)))
    drops = [ball(.11, (.80, .74, .1), (1, 1, .7)), ball(.08, (-.92, .56, .1), (1, 1, .7)), ball(.10, (-.66, -.84, .1), (1, 1, .7))]
    handmade(joined([slab(edge, .20), ball(.52, (0, 0, .16), (1, .92, .62))] + drops, goo), .016, 16, .012)
    for x, y, q in ((-.16, .18, .13), (.12, .08, .07)):
        ball(q, (x, y, .47), (1, .7, .3), light)


def gobble():
    """The power of the sock: his long neck shoots up, and the mouth stands wide open."""
    yellow, stripe, lip, inside, tongue = clay(hexa("#f0b429"), .8, 1, .3), clay(hexa("#2f7fd0"), .8, 1, .3), clay(hexa("#d9727f"), .75, 1, .3), clay(hexa("#4a1f35"), .8, .6, .3), clay(hexa("#e0261c"), .6, 1, .35)
    way = [(-.78, -.86, .1), (-.62, -.50, .14), (-.30, -.24, .2), (.02, -.04, .3)]
    handmade(joined(rolled(way, .27) + [ball(.50, (.24, .20, .0), (1, 1, .8))], yellow), .016, 10, .012)
    for x, y, t in ((-.72, -.66, .3), (-.42, -.32, .8), (-.10, -.10, .75)):
        joined(rolled([(x - .24 * math.cos(t) * -1 * .9, y - .24 * math.sin(t) * .9, .36), (x, y, .46), (x + .24 * math.cos(t) * -1 * .9, y + .24 * math.sin(t) * .9, .36)], .06), stripe)
    mouth = [(.34 + .42 * math.cos(a), .20 + .50 * math.sin(a), .62) for a in [math.tau * k / 40 for k in range(40)]]
    joined([slab([p[:2] for p in mouth], .06, .56)], inside)
    handmade(joined([coil(mouth, .115, closed=True)], lip), .014, 6, .01)
    handmade(joined(rolled([(.30, .04, .70), (.52, -.14, .82), (.74, -.34, .84)], .12, [1, 1.2, 1.3]), tongue), .012, 4, .006)
    for x, y in ((-.10, .74), (.26, .86)):
        ball(.19, (x, y, .5), (1, 1.05, .7), glaze(hexa("#fbf6ea")))
        ball(.085, (x + .05, y + .02, .63), (1, 1, .5), glaze(hexa("#1b1420")))


def fist():
    """The power of the octopus: a blue glove that knocks, with the flash of the hit behind it."""
    blue, dark = clay(hexa("#1767e0"), .45, 1, .35), clay(hexa("#22304f"), .5, .8, .3)
    flash = [((1.02 if k % 2 == 0 else .70) * math.cos(math.tau * k / 20), (1.02 if k % 2 == 0 else .70) * math.sin(math.tau * k / 20)) for k in range(20)]
    handmade(joined([slab(flash, .10, -.05)], clay(GOLD, .5, .8, .4)), .016, 3, .010)
    knuckles = [ball(.20, (-.36 + .24 * i, .22 + (.05 if i in (1, 2) else 0), .62), (1, 1.25, .9)) for i in range(4)]
    thumb = rolled([(-.42, -.24, .60), (-.16, -.12, .82), (.12, -.10, .84)], .145)
    handmade(joined([ball(.50, (0, .0, .40), (1.04, .95, .75))] + knuckles + thumb, blue), .014, 6, .010)
    cuff = [(.34 * math.cos(a), -.50 + .10 * math.sin(a), .40 + .20 * math.sin(a)) for a in [math.tau * k / 24 for k in range(24)]]
    joined([coil(cuff, .10, closed=True)], dark)


def nozzle():
    """The power of the vacuum: his striped hose, and all that he sucks in from the front."""
    cream, dark, blue = clay(hexa("#f4ecdd"), .7, 1, .35), clay(hexa("#2b3a3a"), .7, .8, .3), clay(hexa("#5fb9e6"), .6, 1, .35)
    way = [(-.92 + .9 * t, -.78 + .80 * math.sin(t * 1.5), .3) for t in [k / 30 for k in range(31)]]
    handmade(joined(rolled(way, .20), cream), .014, 8, .01)
    for k in (3, 9, 15, 21, 27):
        (x, y, z), (a, b, _) = way[k], way[k + 1]
        d = math.hypot(a - x, b - y)
        nx, ny = -(b - y) / d, (a - x) / d
        joined([coil([(x + nx * .215 * math.cos(s), y + ny * .215 * math.cos(s), z + .215 * math.sin(s)) for s in [math.tau * i / 20 for i in range(20)]], .055, closed=True)], dark)
    x, y = way[-1][:2]
    handmade(joined([slab(round_poly([(x - .16, y - .20), (x + .12, y - .22), (x + .44, y - .56), (x + .62, y - .50), (x + .62, y + .56), (x + .44, y + .60), (x + .12, y + .24), (x - .16, y + .22)], .06), .34, .14)], blue), .016, 8, .012)
    joined([slab(round_poly([(x + .47, y - .44), (x + .56, y - .44), (x + .56, y + .50), (x + .47, y + .50)], .04), .05, .48)], dark)
    for h, s in ((.62, .20), (.24, .04), (-.16, -.04), (-.54, -.20)):
        joined(rolled([(x + 1.10, y + h * 1.45, .2), (x + .92, y + h * 1.2 + s * .4, .2), (x + .74, y + h * .8, .2)], .06), clay(HOOD, .5, .8, .4))


def blower():
    """The power of the paper dragon: a party blower that shoots out straight."""
    green, cream, gold = clay(hexa("#3fae3a"), .6, 1, .35), clay(hexa("#fbf3dc"), .6, 1, .35), clay(GOLD, .5, .8, .4)
    c, s = math.cos(.62), math.sin(.62)
    at = lambda u, v, z: (-.96 + u * c - v * s, -.72 + u * s + v * c, z)
    handmade(joined(rolled([at(0, 0, .3), at(.34, 0, .3)], .15), gold), .014, 4, .01)
    for k in range(6):
        u = .36 + k * .19
        joined([slab([at(u, -.21, 0)[:2], at(u + .19, -.21, 0)[:2], at(u + .19, .21, 0)[:2], at(u, .21, 0)[:2]], .26, .16)], green if k % 2 == 0 else cream)
    turn = [at(1.5 + (.32 - .026 * a) * math.sin(a), .05 + .27 - (.32 - .026 * a) * math.cos(a), .3) for a in [k * .3 for k in range(29)]]
    handmade(joined(rolled(turn, .10), green), .014, 6, .008)
    for a in (-.30, .30):
        joined(rolled([at(2.0, .30 + a, .2), at(2.24, .30 + a * 1.7, .2)], .055), clay(HOOD, .5, .8, .4))
    joined(rolled([at(2.06, .30, .2), at(2.32, .30, .2)], .055), clay(HOOD, .5, .8, .4))


# name: (maker, width of the view, width on the page, height or None, tilt)
def chalk_stick():
    """The violet stick of chalk that the cord of the vacuum winds around, with its white band."""
    violet, white = clay(hexa("#7411e0"), .85, 1.4, .30), clay(hexa("#f4efe4"), .8, 1, .3)
    handmade(joined([move(lathe("stick", [(0, -.98), (.27, -.98), (.31, -.93), (.31, .86), (.27, .95), (.18, .98), (0, .98)], None), rot=(-math.pi / 2 + .26, 0, 0))], violet), .012, 5, .016)
    handmade(joined([move(lathe("band", [(.30, -.10), (.345, -.08), (.345, .08), (.30, .10)], None), rot=(-math.pi / 2 + .26, 0, 0))], white), .012, 2, .008)


def chalk_plug():
    """The plug of the vacuum, drawn in white chalk, with two pins and a blue ring."""
    white, blue, dark = clay(hexa("#f4efe4"), .8, 1.3, .3), clay(hexa("#3fa9e6"), .7, 1, .3), clay(hexa("#26332f"), .7, 1, .3)
    handmade(joined([slab([q for q in box(.02, 0, .86, .94, .24)], .52)], white), .014, 5, .014)
    joined([coil([(.06, y, z) for y, z in ((-.46, .06), (-.46, .5), (0, .62), (.46, .5), (.46, .06))], .06)], blue)
    for y in (-.22, .22):
        handmade(joined(rolled([(.40, y, .26), (.92, y, .26)], .085), dark), .012, 2, .006)
    handmade(joined(rolled([(-.40, 0, .24), (-.70, .02, .24), (-1.0, -.06, .24)], .12), white), .012, 3, .01)


def doodle():
    """A line of violet wax crayon, as the Scribble draws it on the floor: it goes up and down three times."""
    way = [(-.98, -.30), (-.70, .34), (-.36, -.34), (-.02, .36), (.32, -.34), (.66, .34), (.98, -.26)]
    points = []
    for (ax, ay), (bx, by) in zip(way, way[1:]):
        for k in range(14):
            t = k / 14
            points.append((ax + (bx - ax) * t, ay + (by - ay) * (.5 - .5 * math.cos(math.pi * t)), .12))
    points.append((*way[-1], .12))
    handmade(joined([move(o, scale=(1, 1, .55)) for o in rolled(points, .135)], clay(hexa("#6a12c4"), .6, 1.5, .3, .04)), .012, 3, .022, .16, .016)


def crayon_loop():
    """The turquoise line that the Scribble throws round a group: nearly two turns, drawn by hand."""
    points = [((.92 - .20 * k / 90) * math.cos(.5 + k * .115), (.80 - .20 * k / 90) * math.sin(.5 + k * .115) + .03 * math.sin(k * .37), .10 + .0016 * k) for k in range(96)]
    handmade(joined([move(o, scale=(1, 1, .8)) for o in rolled(points, .095)], clay(hexa("#0fb8b0"), .6, 1.5, .3, .04)), .012, 3, .02, .16, .012)


def paper_wing():
    """The open wing of the paper dragon: five folds of light green paper on a dark arm. It shines, because now it can be folded in."""
    root, tips = (-.82, -.62), [(-.62, .84), (-.10, .92), (.42, .74), (.80, .36), (.92, -.14), (.62, -.56)]
    light, deep = clay(hexa("#a9ee4e"), .6, .5, .5), clay(hexa("#6fcb3a"), .6, .5, .5)
    joined([slab([root, *[(x * 1.09 + .02, y * 1.09) for x, y in tips]][::-1], .05, 0)], clay(hexa("#fbffe6"), .5, .4, .5))
    for i, (a, b) in enumerate(zip(tips, tips[1:])):
        m = ((a[0] + b[0]) / 2 * .93, (a[1] + b[1]) / 2 * .93)
        joined([slab([root, a, m][::-1], .10, .05)], light)
        joined([slab([root, m, b][::-1], .05, .05)], deep)
    handmade(joined(rolled([(*root, .12), (-.76, .10, .14), (*tips[0], .12)], .085), clay(hexa("#1d7a35"), .5, .8, .4)), .014, 3, .006)


THINGS = {
    "star-on": (star_on, 2.2, 150, None, 12), "star-off": (star_off, 2.3, 150, None, 6),
    "energy": (lambda: energy(True), 2.4, 170, None, 0), "energy-low": (lambda: energy(False), 2.4, 170, None, 0), "alert": (alert, 2.3, 120, None, 6),
    "beads-on": (lambda: beads(GOLD), 2.3, 200, None, 0), "beads-off": (lambda: beads(hexa("#5b5168")), 2.3, 200, None, 0), "beads-lock": (lambda: beads(hexa("#ff4a12"), .135), 2.3, 200, None, 0),
    "bed": (lambda: bed(CREAM), 2.26, 200, None, 12), "bed-gold": (lambda: bed(GOLD), 2.26, 200, None, 12),
    "stick-base": (stick_base, 2.1, 220, None, 0), "stick-knob": (stick_knob, 2.2, 110, None, 8),
    "plate": (plate, 4.1, 360, 100, 0), "shelf": (shelf, 9.2, 640, 96, 24),
    "pointer": (pointer, 2.2, 176, None, 0), "marker": (marker, 1.9, 100, None, 12),
    "hand-point": (lambda: hand("point"), 2.4, 130, None, 14), "hand-open": (lambda: hand("open"), 2.4, 150, None, 14),
    "hood-free": (lambda: hood("free"), 2.05, 90, None, 10), "hood-in": (lambda: hood("in"), 2.05, 90, None, 0),
    **{f"ghost-{m}": ((lambda m=m: ghost(m)), 2.0, 120, None, 8) for m in (1, 2, 3, "dizzy")},
    "ball": (thing_ball, 2.0, 160, None, 0), "bomb": (thing_bomb, 2.2, 160, None, 0), "jail": (thing_jail, 2.0, 160, None, 10),
    "lantern": (lambda: lantern(False), 2.3, 160, None, 0), "lantern-lit": (lambda: lantern(True), 2.3, 160, None, 0),
    "tablet": (tablet, 2.0, 220, None, 8), "bend": (bend, 2.1, 200, None, 0), "plug": (plug, 2.6, 220, None, 10),
    **{f"letter-{c}": ((lambda c=c: word_letter(c)), 2.36, 120, None, 0) for c in "bos"},
    "nose": (nose, 2.0, 120, None, 0), "peg": (peg, 2.2, 80, None, 0), "door": (comic_door, 2.0, 140, None, 0), "door-post": (comic_post, 2.0, 100, None, 0), "flag": (corner_flag, 2.2, 110, None, 0),
    "stand": (paper_stand, 2.3, 180, None, 0), "tab": (pull_tab, 2.0, 120, None, 0), "field": (field_open, 2.05, 180, None, 0),
    "card": (card_wall, 2.2, 180, None, 0), "can-ring": (can_ring, 2.1, 120, None, 0), "lava": (lambda: lava_ball(True), 2.1, 120, None, 0), "lump": (lambda: lava_ball(False), 2.1, 120, None, 0),
    "gong": (gong, 2.1, 160, None, 0), "gloves": (gloves, 2.15, 200, None, 0), "goal": (glass_goal, 4.0, 330, 190, 0), "halo": (halo, 2.1, 160, 80, 0),
    "chalk-stick": (chalk_stick, 2.15, 200, None, 0), "chalk-plug": (chalk_plug, 2.2, 160, None, 8),
    "doodle": (doodle, 2.35, 180, None, 0), "paper-wing": (paper_wing, 2.2, 160, None, 0), "crayon-loop": (crayon_loop, 2.2, 200, None, 0),
    "yarn": (yarn, 2.3, 150, None, 8), "thread": (thread, 2.3, 150, None, 8), "tie": (tie, 2.3, 150, None, 0), "candy": (candy, 2.3, 150, None, 0),
    "boo": (boo, 2.4, 160, None, 0), "balls": (balls, 2.15, 160, None, 0), "splat": (splat, 2.1, 160, None, 0), "gobble": (gobble, 2.3, 160, None, 0), "fist": (fist, 2.2, 160, None, 0), "roll-b": (lambda: word_letter("b", hexa("#25b4d6")), 2.36, 160, None, 0),
    "nozzle": (nozzle, 2.75, 160, None, 0), "blower": (blower, 2.75, 160, None, 0),
    "pepper": (pepper, 2.1, 120, None, 0),
    "hole": (knit_hole, 2.15, 150, None, 0),
    "cape": (lambda: cape(TEAL), 1.9, 90, None, 10),
    "ring": (ring, 2.2, 240, None, 0), "ring-bed": (ring_bed, 2.2, 240, None, 0),
}
SHIFT = {"hand-point": (0, .0, .2), "hood-free": (0, .02, .3), "hood-in": (0, -.02, .3), "plug": (-.1, 0, 0)}


if __name__ == "__main__":
    folder, rest = args()
    for n in [a for a in rest if not a.startswith("--")] or list(THINGS):
        make, view, width, height, tilt = THINGS[n]
        start(width, height, samples=32 if "--draft" in rest else 128)
        make()
        camera(view, tilt, SHIFT.get(n, (0, 0, .1)))
        lights(scale=max(1, view / 2.4))
        render(folder, n)
