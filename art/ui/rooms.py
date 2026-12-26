"""The museum with many rooms: the round sign of each room, what stands in its strip of ten, the paper plane, a wrapped picture, and the dice of the team page.
    python art/ui/rooms.py <work folder> [name ...] [--draft]"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kit import *
from pieces import flat, line, round_poly, play
from things import star_outline

def ring(r, a0=0, a1=360, center=(0, 0), steps=40):
    pts = [p[:2] for p in arc(r, a0, a1, center=center, steps=steps)]
    return pts[:-1] if a1 - a0 == 360 else pts


# ------------------------------------------------------------ the signs of the ten rooms: closed parts within a circle of 0.6, on the height z

def star(z):
    return [slab([(x * .62, y * .62) for x, y in star_outline(1.0, .52)], .18, z)]


def dart(z):
    """A paper plane: two wings, and the keel between them."""
    return flat([(.62, .44), (-.62, .10), (-.20, -.06)], z, .15, .04) + flat([(.62, .44), (-.02, -.14), (.18, -.56)], z, .15, .04) + flat([(.40, .28), (-.17, -.12), (-.20, -.50), (.02, -.20)], z, .09, .03)


def leaf(z):
    side = [(math.sin(math.pi * t) * .34 * (1.15 - .4 * t), -.52 + 1.12 * t) for t in (i / 14 for i in range(15))]
    body = move(slab(side + [(-x, y) for x, y in side[-2:0:-1]], .17, z), rot=(0, 0, -.6))
    return [body] + line([(-.50, -.52), (-.30, -.40)], z, .06)


def sun(z):
    rays = [flat([(-.10, .42), (.10, .42), (0, .64)], z, .14, .03)[0] for _ in range(9)]
    for i, r in enumerate(rays):
        move(r, rot=(0, 0, math.tau * i / 9))
    return rays + [slab(ring(.33), .19, z)]


def wave(z):
    """A fish."""
    return [ball(.40, (.08, 0, z + .06), (1.1, .78, .4))] + flat([(-.22, 0), (-.62, .34), (-.50, 0), (-.62, -.34)], z, .16, .05) + flat([(-.06, .24), (.20, .54), (.30, .20)], z, .13, .05)


def moon(z):
    outer, inner = ring(.56, 52, 308), ring(.44, 292, 68, center=(.20, 0))
    return [slab(outer + inner, .18, z)]


def flower(z):
    return [ball(.21, (.34 * math.cos(math.tau * i / 6 + .5), .34 * math.sin(math.tau * i / 6 + .5), z + .05), (1, 1, .62)) for i in range(6)] + [ball(.16, (0, 0, z + .15), (1, 1, .6))]


def rocket(z):
    parts = flat([(-.20, -.30), (-.22, .16), (0, .64), (.22, .16), (.20, -.30)], z, .20, .12) + flat([(-.18, .0), (-.46, -.36), (-.16, -.28)], z, .13, .04) + flat([(.18, .0), (.46, -.36), (.16, -.28)], z, .13, .04) + flat([(-.12, -.32), (0, -.62), (.12, -.32)], z, .12, .04)
    return [move(p, rot=(0, 0, -.45)) for p in parts]


def crown(z):
    return flat([(-.50, -.36), (-.56, .34), (-.24, .02), (0, .48), (.24, .02), (.56, .34), (.50, -.36)], z, .18, .06) + [ball(.09, p, (1, 1, .9)) for p in ((-.56, .36, z + .08), (0, .52, z + .08), (.56, .36, z + .08))]


def heart(z):
    pts = [(.036 * 16 * math.sin(t) ** 3, .036 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) + .06) for t in (math.tau * i / 40 for i in range(40))]
    return [slab(pts, .19, z)]


# The colours are those of the walls (src/game/rooms.ts), as fresh clay.
ROOMS = [(star, "#2c8263"), (dart, "#3f78d6"), (leaf, "#86a336"), (sun, "#dd6a3a"), (wave, "#1c9fb8"), (moon, "#6a4bb4"), (flower, "#d9568c"), (rocket, "#a9713c"), (crown, "#b8313a"), (heart, "#4b4d62")]


def sign(n):
    make, color = ROOMS[n - 1]
    pat(clay(hexa(color), scale=.32, relief=1.1), hollow=.12, lip=.10, h=.34)
    handmade(joined(make(.20), clay(hexa("#ffe2a0"), .5, .8, .3, .05)), .014, 4, .010, .4, .006)


# ------------------------------------------------------------ the strip of ten

def closed():
    """A picture that is not open yet: dark clay, with a small lock."""
    pat(clay(hexa("#4d4266"), scale=.30, relief=1.0), hollow=.16, lip=.10, h=.36)
    body = line([(-.17, .06), (-.17, .20)] + ring(.17, 180, 0, center=(0, .22)) + [(.17, .06)], .20, .06) + [slab(box(0, -.12, .60, .44, .09), .16, .20)]
    handmade(joined(body, clay(hexa("#8b80a8"), .5, .7, .3)), .014, 4, .008)


def hollow():
    """A place where no picture hangs yet: only the mark of a thumb."""
    handmade(joined([coil([(x, y, .08) for x, y in ring(.80, steps=80)], .085, closed=True)], clay(hexa("#6b6080"), .6, .8, .3)), .016, 4, .02)


# ------------------------------------------------------------ paper

def paper(color, rough=.62):
    m = plain("paper", hexa(color), rough)
    return m


def fold(verts, faces, mat, thick=.012):
    ob = mesh("fold", verts, faces, mat)
    s = ob.modifiers.new("s", "SOLIDIFY"); s.thickness = thick
    return ob


def plane():
    """The paper plane that brings new pictures. It flies to the upper right."""
    tip, tail = (1.0, 0, 0), -.86
    v = [tip, (tail, .86, .10), (tail, .10, .06), (tail + .10, 0, -.44), (tail, -.10, .06), (tail, -.86, .10)]
    white, red = paper("#fdf6e6"), paper("#e8483a")
    for f, m in (((0, 1, 2), white), ((0, 2, 3), paper("#e9dcc4")), ((0, 3, 4), paper("#d9c9ae")), ((0, 4, 5), white)):
        fold([v[i] for i in f], [(0, 1, 2)], m)
    for s in (1, -1):  # a red stripe along both wings
        q = lambda a, b: tuple(tip[k] + ((v[1] if s > 0 else v[5])[k] - tip[k]) * a * (1 - b) + ((v[2] if s > 0 else v[4])[k] - tip[k]) * a * b for k in range(3))
        fold([(x, y, z + .016) for x, y, z in (q(.62, 0), q(.80, 0), q(.80, 1), q(.62, 1))], [(0, 1, 2, 3)], red, .006)
    for ob in list(bpy.context.scene.objects):
        if ob.type == "MESH":
            move(ob, (-.02, 0, 0)); move(ob, rot=(-.86, -.06, .46))


def parcel():
    """A picture in wrapping paper, with a bow."""
    kraft = clay(hexa("#d8a468"), .66, .5, .5, .05)
    handmade(joined([slab(box(0, 0, 1.84, 1.36, .07), .26)], kraft), .018, 4, .02)
    dot = clay(hexa("#fff1d2"), .6, .4, .4)
    for i in range(5):
        for j in range(4):
            x, y = -.76 + i * .38 + (.19 if j % 2 else 0), -.52 + j * .35
            if abs(x) < .84 and abs(x + .0) > .16 and abs(y) > .14:
                ball(.055, (x, y, .27), (1, 1, .3), dot)
    red = clay(RED, .42, .8, .4)
    handmade(joined([slab(box(0, 0, .22, 1.40, .03), .32), slab(box(0, 0, 1.88, .22, .03), .32)], red), .014, 3, .008)
    for s in (-1, 1):
        loop = [(s * (.06 + .50 * math.sin(math.pi * t) * (1 if t < .5 else 1)), .02 + .34 * math.sin(math.tau * t) + .22 * math.sin(math.pi * t), .46 + .10 * math.sin(math.pi * t)) for t in (i / 24 for i in range(25))]
        handmade(joined([coil(loop, .085)], red), .014, 4, .008)
        handmade(joined(rolled([(0, .02, .44), (s * .22, -.26, .42), (s * .40, -.46, .38)], .075), red), .014, 4, .008)
    handmade(joined([ball(.15, (0, .04, .50), (1.1, .9, .8))], red), .014, 3, .008)


def tag():
    """The clay label on which NEW stands."""
    handmade(joined([slab(box(0, 0, 3.0, 1.30, .62), .30)], clay(hexa("#ef3f2f"), .46, 1, .34)), .020, 8, .02)


# ------------------------------------------------------------ team page and map

def panel(n):
    """A room in small, for the map: the wall in its colour with ten frames as large as they can be, and a floor of wood. The page lays the pictures into the frames, so `.mini` in rooms.css has the same places."""
    color = hexa(ROOMS[n - 1][1])
    handmade(joined([slab(box(0, 0, 4.84, 2.14, .22), .20)], clay(tuple(c * .42 for c in color), .62, 1, .34)), .022, 5, .024)
    handmade(joined([coil([(*p, .20) for p in box(0, 0, 4.66, 1.96, .16)], .075, closed=True)], clay(color, .55, 1, .34)), .018, 4, .016)
    wood = grain(hexa("#8a5530"), hexa("#c98f55"), .8, rough=.55, depth=.03)
    s = slab(box(0, -.82, 4.52, .17, .05), .10, .17); s.data.materials.append(wood)
    cream = clay(hexa("#f0d9ae"), .5, .8, .4)
    for i in range(10):
        x, y = -1.76 + i % 5 * .88, .49 - i // 5 * .80
        joined([slab(box(x, y, .82, .57, .05), .10, .18, holes=(list(reversed(box(x, y, .70, .44, .02))),))], cream)


def dice():
    """A die on a pat: a team by surprise."""
    pat(clay(CREAM, scale=.30, relief=1.15), hollow=.11, lip=.08, h=.33)
    body = clay(RED, .46, .9, .34)
    bpy.ops.mesh.primitive_cube_add(size=.86); cube = bpy.context.object
    b = cube.modifiers.new("b", "BEVEL"); b.width, b.segments = .13, 5
    parts = [handmade(joined([cube], body), .014, 4, .010)]
    d, k = clay(WHITE, .4, .4, .4), .43
    top = [(-.21, -.21), (.21, .21), (0, 0), (-.21, .21), (.21, -.21)]
    parts += [ball(.082, (x, y, k), (1, 1, .35), d) for x, y in top]
    parts += [ball(.082, (x, -k, z), (1, .35, 1), d) for x, z in ((-.2, .2), (0, 0), (.2, -.2))]
    parts += [ball(.082, (k, y, z), (.35, 1, 1), d) for y, z in ((-.18, -.18), (.18, .18))]
    for p in parts:
        move(p, rot=(0, 0, math.radians(-38))); move(p, rot=(math.radians(-40), 0, 0)); move(p, (0, .0, .62))


def more():
    """The closed door behind the last room: something is being built there."""
    wall = clay(hexa("#6b5f86"), .6, 1, .30)
    frame = [slab(box(0, .0, 1.62, 2.10, .30), .24, holes=(list(reversed(box(0, -.10, 1.16, 1.90, .22))),))]
    handmade(joined(frame, wall), .018, 6, .022)
    wood = grain(hexa("#8a5530"), hexa("#c98f55"), .9, rough=.55, depth=.03)
    for i in range(4):
        s = slab(box(-.435 + i * .29, -.10, .275, 1.88, .04), .12); s.data.materials.append(wood)
    ball(.085, (.40, -.14, .20), (1, 1, .9), clay(GOLD, .4, .8, .4))
    handmade(joined([slab([(x * .34, y * .34 + .34) for x, y in star_outline(1.0, .54)], .08, .12)], clay(GOLD, .46, .8, .4)), .012, 4, .008)


# name: (what, width of the view, width on the page, height, tilt of the camera)
ROOM_THINGS = {
    **{f"room-{n}": ((lambda n=n: sign(n)), 2.24, 170, None, 14) for n in range(1, 11)},
    "medal-shut": (closed, 2.26, 120, None, 12), "medal-none": (hollow, 2.26, 90, None, 0),
    "plane": (plane, 2.36, 260, None, 24), "parcel": (parcel, 2.3, 220, None, 8), "tag-new": (tag, 3.2, 170, 80, 6),
    "b-dice": (dice, 2.24, 150, None, 14), "more-door": (more, 2.4, 200, None, 6),
    **{f"panel-{n}": ((lambda n=n: panel(n)), 4.96, 520, 238, 0) for n in range(1, 11)},
}

if __name__ == "__main__":
    folder, rest = args()
    for n in [a for a in rest if not a.startswith("--")] or list(ROOM_THINGS):
        make, view, width, height, tilt = ROOM_THINGS[n]
        start(width, height, samples=32 if "--draft" in rest else 128)
        make()
        camera(view, tilt, (0, .02, .1))
        lights(scale=max(1, view / 2.4))
        render(folder, n)
