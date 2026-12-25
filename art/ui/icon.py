"""The home screen icon: a crook who looks out of the barred window of the clay jail. It fills the square, and all that matters lies in the middle.
    python art/ui/icon.py <work folder>      writes public/icons (needs macOS `sips`)"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kit import *


def build():
    wall = clay(hexa("#2f6fb0"), .56, 1.1, .26)
    hole = [p[:2] for p in arc(.92, 360, 0, steps=72)][:-1]
    handmade(joined([slab(box(0, 0, 4.2, 4.2, .1), .34, holes=(hole,))], wall), .03, 5, .035, .9, .015)
    slab(box(0, 0, 4, 4, .1), .06, -.75, clay(hexa("#1a1030"), .7, .4, .4))
    ring = [p for p in arc(1.02, 0, 360, .36, 90)][:-1]
    handmade(joined([coil(ring, .17, closed=True)], clay(GOLD, .5, 1, .4)), .02, 4, .025)
    hood = clay(HOOD, .55, 1, .42)
    body = [ball(.70, (0, -.30, -.25), (1.05, 1, .75))] + rolled([(0, .05, -.18), (.06, .42, -.14), (.24, .66, -.14)], .36, [1.5, .95, .5])
    handmade(joined(body, hood), .02, 9, .018)
    handmade(joined([ball(.46, (0, -.20, .13), (1.2, .66, .5))], clay(hexa("#22122c"), .5, .5, .4)), .016, 5, .006)
    for s in (-1, 1):
        ball(.21, (.23 * s, -.18, .32), (1, 1.1, .5), glaze(hexa("#fbf6ea")))
        ball(.095, (.23 * s + .05, -.14, .415), (1, 1, .4), glaze(hexa("#1b1420")))
    steel = clay(hexa("#8b94a4"), .4, .7, .4)
    for x in (-.52, 0, .52):
        h = math.sqrt(1.02 ** 2 - x * x)
        handmade(joined(rolled([(x, -h, .50), (x, h, .50)], .088), steel), .016, 3, .010)


if __name__ == "__main__":
    folder, _ = args()
    start(512, samples=160)
    build()
    camera(2.86, 0, (0, 0, 0))
    lights(1.0, 1.35)
    bpy.context.scene.render.film_transparent = False
    render(folder, "icon")
    print("Now run: npm run icons --", os.path.join(folder, "icon.png"))
