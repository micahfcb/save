"""Buttons and signs: a sign of dark clay laid on a pat that was pressed with a thumb.
    python art/ui/pieces.py <work folder> [name ...] [--draft]"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kit import *


# ------------------------------------------------------------ signs: closed parts within a circle of 0.6, on the height z

def round_poly(points, r=.12, steps=6):
    """Rounds the corners of a flat outline."""
    out, k = [], len(points)
    for i in range(k):
        a, p, b = (Vector((*points[(i + d) % k], 0)) for d in (-1, 0, 1))
        s, e = p + (a - p).normalized() * r, p + (b - p).normalized() * r
        out += [tuple((s * (1 - t) ** 2 + p * 2 * t * (1 - t) + e * t * t)[:2]) for t in (j / steps for j in range(steps + 1))]
    return out


def flat(points, z, h=.16, r=.12):
    return [slab(round_poly(points, r), h, z)]


def line(points, z, w=.105):
    return rolled([(x, y, z + w * .55) for x, y in points], w)


def play(z):
    return flat([(-.34, .56), (-.34, -.56), (.60, 0)], z, .18, .16)


def pause(z):
    return line([(-.24, .38), (-.24, -.38)], z, .135) + line([(.24, .38), (.24, -.38)], z, .135)


def chevron(z, s=1):
    return line([(-.18 * s, .42), (.24 * s, 0), (-.18 * s, -.42)], z, .13)


def arrow(z, s=1):
    return line([(-.48 * s, 0), (.44 * s, 0)], z, .125) + line([(.08 * s, .38), (.48 * s, 0), (.08 * s, -.38)], z, .125)


def again(z):
    ring = [p[:2] for p in arc(.40, 62, 350)]
    x, y = ring[0]
    return line(ring, z, .115) + flat([(x - .13, y + .33), (x + .34, y + .02), (x - .12, y - .28)], z, .19, .07)


def gallery(z):
    """A picture on the wall: frame, hill, moon."""
    return ([slab(box(0, 0, 1.06, .88, .09), .17, z, holes=(box(0, 0, .72, .54, .05),))]
            + flat([(-.40, -.30), (-.10, .10), (.08, -.10), (.20, .02), (.40, -.30)], z, .11, .05) + [ball(.085, (.20, .15, z + .05), (1, 1, .8))])


def settings(z):
    teeth = [slab(box(.0, 0, .26, 1.10, .05), .16, z) for _ in range(4)]
    for i, t in enumerate(teeth):
        move(t, rot=(0, 0, math.pi / 4 * i))
    hole = [p[:2] for p in arc(.17, 360, 0)]
    return teeth + [slab([p[:2] for p in arc(.40, 0, 360)][:-1], .17, z, holes=(hole[:-1],))]


def gear_hole(z):
    """The teeth cross in the middle, so the hole of the wheel is a pressed dot of light clay."""
    return [ball(.17, (0, 0, z + .12), (1, 1, .6))]


def music(z):
    return ([ball(.17, (-.26, -.34, z + .06), (1.15, .92, .7)), ball(.17, (.28, -.22, z + .06), (1.15, .92, .7))]
            + line([(-.12, -.32), (-.12, .40)], z, .062) + line([(.42, -.20), (.42, .50)], z, .062)
            + flat([(-.18, .46), (-.18, .24), (.48, .36), (.48, .58)], z, .15, .03))


def effects(z):
    """A loud thing: a trumpet mouth with two waves."""
    return (flat([(-.56, .17), (-.56, -.17), (-.32, -.17), (.0, -.44), (.0, .44), (-.32, .17)], z, .17, .06)
            + line([p[:2] for p in arc(.26, -48, 48)], z, .07) + line([p[:2] for p in arc(.52, -48, 48)], z, .07))


def voice(z):
    """A mouth that speaks, in a speech balloon."""
    return (line([p[:2] for p in arc(.44, -118, 212, center=(.02, .06))] + [(-.46, -.50), (-.12, -.40)], z, .085)
            + [ball(.085, (-.17, .06, z + .05)), ball(.085, (.02, .06, z + .05)), ball(.085, (.21, .06, z + .05))])


def erase(z):
    """A bin."""
    return (line([(-.42, .30), (.42, .30)], z, .075) + line([(-.13, .42), (.13, .42)], z, .07)
            + line([(-.33, .22), (-.25, -.46), (.25, -.46), (.33, .22)], z, .075)
            + line([(-.10, .10), (-.08, -.28)], z, .055) + line([(.10, .10), (.08, -.28)], z, .055))


def check(z):
    return line([(-.42, .0), (-.12, -.32), (.46, .36)], z, .14)


def lock(z):
    return line([(-.24, .06), (-.24, .24)] + [p[:2] for p in arc(.24, 180, 0, center=(0, .26))] + [(.24, .06)], z, .08) + [slab(box(0, -.20, .82, .62, .12), .2, z)]


SIGNS = dict(play=play, pause=pause, back=lambda z: arrow(z, -1), next=arrow, left=lambda z: chevron(z, -1), right=chevron, again=again, gallery=gallery,
             settings=settings, music=music, effects=effects, voice=voice, erase=erase, check=check, lock=lock)
# name: (sign, clay of the pat, width on the page)
BUTTONS = {
    **{f"go-{n}": (n, GOLD, 230) for n in ("play", "again", "next")},
    **{f"b-{n}": (n, CREAM, 130) for n in ("pause", "back", "left", "right", "again", "gallery", "settings", "erase", "check")},
    **{f"on-{n}": (n, TEAL, 170) for n in ("music", "effects", "voice")},
    **{f"off-{n}": (n, GRAY, 170) for n in ("music", "effects", "voice")},
    "b-lock": ("lock", GRAY, 170),
}


def button(folder, name, draft):
    sign, color, width = BUTTONS[name]
    start(width, samples=32 if draft else 128)
    big = name.startswith("go-")
    pat(clay(color, scale=.36 if big else .30, relief=1.15), hollow=.11, lip=.08, h=.33)
    z = .20
    dark = clay(PLUM if not name.startswith("off-") else hexa("#4b4550"), .50, .8, .3, .06)
    scale = .92 if big else 1.0
    parts = [move(o, scale=(scale, scale, 1)) for o in SIGNS[sign](z)]
    handmade(joined(parts, dark), .016, 5, .010, .4, .007)
    if sign == "settings":
        handmade(joined(gear_hole(z), clay(color, scale=.3)), .014, 4, .004)
    if name.startswith("off-"):  # a groove across the sign, cut with the wire
        handmade(joined(rolled([(-.56, -.56, z + .17), (.56, .56, z + .17)], .085), clay(RED, .5, .7, .3)), .016, 4, .008)
    camera(2.24, 14, (0, .02, .1))
    lights()
    render(folder, name)


if __name__ == "__main__":
    folder, rest = args()
    names = [a for a in rest if not a.startswith("--")] or list(BUTTONS)
    for n in names:
        button(folder, n, "--draft" in rest)
