"""The name of the game as a sculpture: four fat letters of clay, with a crook who looks out of the barred window of the "a", and a cape on the "S".
    python art/ui/title.py <work folder> <Lexend ExtraBold .ttf> [--draft]
The letters start from the open Lexend font (OFL), and are melted, dented and cut like hand-made ones."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from kit import *


def letter(ch, font, size, depth, fat):
    cu = bpy.data.curves.new(ch, "FONT")
    cu.body, cu.font, cu.size, cu.extrude, cu.offset, cu.resolution_u = ch, font, size, depth / 2, fat, 16
    ob = bpy.data.objects.new(ch, cu)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.update()
    return ob


def solid(ob):
    """The text comes in open patches. Welded, it is one closed body, which the remesh needs."""
    ob = baked(ob)
    m = ob.modifiers.new("w", "WELD")
    m.merge_threshold = .0015
    return baked(ob)


def bounds(ob):
    v = [w.co for w in ob.data.vertices]
    return [(min(c[i] for c in v), max(c[i] for c in v)) for i in range(3)]


def build(path):
    font = bpy.data.fonts.load(path)
    colors = (clay(hexa("#e0301f"), .5, 1, .30), clay(hexa("#ffb000"), .5, 1, .30), clay(hexa("#1fb0a4"), .5, 1, .30), clay(hexa("#f4668f"), .5, 1, .30))
    x, places = 0, []
    for i, (ch, color, lift, turn, gap) in enumerate(zip("Save", colors, (.0, .0, .02, .0), (5, -3, 4, -5), (-.04, -.12, -.22, 0))):
        o = letter(ch, font, 2.75, .62, (.012, -.045, .012, -.012)[i])
        o.data.materials.append(color)
        bpy.context.view_layer.update()
        o = solid(o)
        o = handmade(o, .026, 8, .030, .8, .014)
        (x0, x1), (y0, y1), _ = bounds(o)
        # An edge pinched thinner than the middle: each letter swells to the front.
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        move(o, (-cx, -cy, 0))
        move(o, (x + (x1 - x0) / 2, cy + lift, 0), (0, 0, math.radians(turn)))
        places.append((x + (x1 - x0) / 2, cy + lift, x1 - x0, y1 - y0))
        x += x1 - x0 + gap
    w = x  # they stand on the gilded frame of the painting in the museum, so nothing is under them here
    return w, places


def crook(at, r):
    """He sits in the hole of the "a" and holds the bars."""
    x, y = at
    dark = clay(hexa("#23142b"), .6, .4, .4)
    joined([ball(r * 1.25, (x, y, -.30), (1, 1, .3))], dark)
    handmade(joined([ball(r * .95, (x, y - r * .25, -.02), (1, .95, .8))], clay(HOOD, .55, .8, .5)), .014, 4, .01)
    for s in (-1, 1):
        ball(r * .36, (x + s * r * .36, y - r * .05, r * .66 - .02), (1, 1.1, .6), glaze(hexa("#fbf6ea")))
        ball(r * .16, (x + s * r * .36 + r * .08, y - r * .08, r * .87 - .02), (1, 1, .4), glaze(hexa("#1b1420")))
    steel = clay(hexa("#8b94a4"), .4, .6, .5)
    for k in (-.58, 0, .58):
        h = math.sqrt(1 - k * k) * r * 1.35
        handmade(joined(rolled([(x + k * r, y - h, .30), (x + k * r, y + h, .30)], .042), steel), .010, 3, .005)


def cape(at):
    """The red letter is a hero, so it wears a cape that blows to the left."""
    x, y, w, h = at
    n, k = 26, 14
    verts = []
    for j in range(k + 1):
        t = j / k
        for i in range(n + 1):
            u = i / n
            top = Vector((x - w * .30 + u * w * .62, y + h * .47 - .10 * math.sin(u * math.pi), -.02))
            end = Vector((x - w * 1.02 + u * w * .80, y - h * .30 - .06 * math.cos(u * 7), -.30))
            p = top.lerp(end, t)
            p.x -= .22 * math.sin(t * math.pi)
            p.z += .10 * math.sin(u * 13 + t * 2.4) * t - .30 * t
            verts.append(tuple(p))
    faces = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)]
    o = mesh("cape", verts, faces, clay(hexa("#2f62c8"), .54, .8, .34))
    m = o.modifiers.new("s", "SOLIDIFY")
    m.thickness = .09
    handmade(o, .022, 6, .012)


if __name__ == "__main__":
    folder, rest = args()
    draft = "--draft" in rest
    start(300 if draft else 620, 150 if draft else 310, samples=40 if draft else 200)
    w, places = build(rest[0])
    ax, ay, aw, ah = places[1]
    crook((ax - aw * float(os.environ.get("AX", "-.02")), ay - ah * float(os.environ.get("AY", ".0"))), aw * float(os.environ.get("AR", ".245")))
    cape(places[0])
    c = camera(w + 1.15, 9, (w / 2 - .22, .98, 0))
    lights(1.35, 1.9)
    render(folder, "title")
