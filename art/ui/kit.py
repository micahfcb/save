"""The clay workshop of the interface: material, light, camera and shapes that all pictures share.

Every script here runs with Blender 5 as a Python module and gets a work folder for its PNG files:
    python art/ui/pieces.py <work folder> [name ...]
Afterwards `python art/ui/pack.py <work folder>` writes the small WebP files into public/pictures/ui.

One light story for all pieces: a warm soft key from the upper left (the lamps of the museum), cool evening from the right,
and a long soft strip that draws the upper edges. Lengths: a round button has the radius 1.
"""
import bpy, math, os, sys
import numpy as np
from mathutils import Matrix, Vector


def hexa(h):
    """An sRGB hex colour as linear values."""
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


# Raw porcelain clay for quiet things, lantern gold for the one main action, plum for signs and crooks.
CREAM, GOLD, PLUM = hexa("#f3dfbd"), hexa("#ffa800"), hexa("#4a1f55")
RED, BLUE, TEAL, PINK = hexa("#cf2f22"), hexa("#2b55a8"), hexa("#1fa39a"), hexa("#ef86a6")
SKIN, WHITE, BLACK, GRAY = hexa("#d59a6c"), hexa("#f4ecdd"), hexa("#262129"), hexa("#8f8a92")
HOOD, GHOST = hexa("#7440a0"), hexa("#dfe9ee")

SHARP = 2  # picture pixels for each point of the page


def start(width=300, height=None, samples=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _made.clear()
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    try:
        pr = bpy.context.preferences.addons["cycles"].preferences
        pr.compute_device_type = "METAL"
        pr.get_devices()
        for d in pr.devices:
            d.use = d.type == "METAL"
        sc.cycles.device = "GPU"
    except (TypeError, KeyError):
        pass
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = width * SHARP, (height or width) * SHARP
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Punchy"
    sc.view_settings.exposure = .42
    sc.render.image_settings.color_mode = "RGBA"
    return sc


def render(folder, name):
    bpy.context.scene.render.filepath = os.path.join(folder, name + ".png")
    bpy.ops.render.render(write_still=True)


def camera(width, tilt=16.0, center=(0, 0, 0)):
    """Looks down on pieces that lie in the xy plane, from a little below. `width` is the width of the picture."""
    cam = bpy.data.cameras.new("cam")
    cam.type = "ORTHO"
    sc = bpy.context.scene
    ratio = sc.render.resolution_y / sc.render.resolution_x
    cam.ortho_scale = width if ratio <= 1 else width * ratio
    ob = bpy.data.objects.new("cam", cam)
    sc.collection.objects.link(ob)
    t = math.radians(tilt)
    ob.location = Vector(center) + Vector((0, -math.sin(t) * 14, math.cos(t) * 14))
    ob.rotation_euler = (t, 0, 0)
    sc.camera = ob
    return ob


def area(loc, size, color, power, target=(0, 0, 0), size_y=None):
    li = bpy.data.lights.new("a", "AREA")
    li.shape, li.size, li.size_y = "RECTANGLE", size, size_y or size
    li.color, li.energy = color, power
    ob = bpy.data.objects.new("a", li)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return ob


def lights(power=1.0, scale=1.0):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (.30, .34, .52, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = .55 * power
    k = scale

    def a(loc, size, color, p, size_y):
        area([c * k for c in loc], size * k, color, p * k * k * power, size_y=size_y * k)
    a((-4.6, 5.4, 4.0), 2.6, (1, .87, .68), 1150, 2.2)     # warm key: low, so prints and dents catch it
    a((-.5, 8, 2.4), 7, (1, .95, .88), 330, .8)           # strip along the upper edges
    a((7, -1.5, 2.6), 4, (.45, .58, 1), 380, 3)           # cool evening from the right
    a((.8, -1, 10), 3, (1, .96, .92), 190, 3)             # soft front


# ------------------------------------------------------------ clay

_made = {}


def prints(size=1024, seed=4):
    """A height picture that repeats: thumb prints, drag marks and small pits. Middle grey is the untouched surface."""
    if "prints" in _made:
        return _made["prints"]
    rnd = np.random.default_rng(seed)
    h = np.zeros((size, size), np.float32)
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32) / size

    def wrap(d):
        return d - np.round(d)
    for i in range(19):  # finger tips: ridges around a core, pressed deepest in the middle
        cx, cy, a = rnd.random(), rnd.random(), rnd.random() * math.tau
        r = rnd.uniform(.060, .085)
        dx, dy = wrap(xx - cx), wrap(yy - cy)
        u, v = (dx * math.cos(a) + dy * math.sin(a)) / r, (-dx * math.sin(a) + dy * math.cos(a)) / (r * 1.35)
        d = np.sqrt(u * u + v * v)
        mask = np.clip(1 - d, 0, 1) ** .6
        bend = rnd.uniform(.2, .8)
        core = np.sqrt((u * 1.15) ** 2 + (np.maximum(v, 0) * .75 + np.minimum(v, 0) * bend) ** 2 + .01)
        phase = core * rnd.uniform(50, 62) + 1.1 * np.sin(u * 3 + i) + .8 * np.sin(v * 4.1 + i * 2)
        ridge = np.sin(phase) * np.clip(.55 + .6 * np.sin(u * 5 + v * 3 + i), .15, 1)
        h += mask * (ridge * .20 * rnd.uniform(.5, 1) - .34)
    for i in range(9):  # a thumb that was pulled over the clay
        cx, cy, a = rnd.random(), rnd.random(), rnd.random() * math.tau
        dx, dy = wrap(xx - cx), wrap(yy - cy)
        u, v = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a)
        v = v + .35 * u * u
        mask = np.clip(1 - np.abs(u) / .20, 0, 1) ** .5 * np.clip(1 - np.abs(v) / .045, 0, 1) ** .5
        h += mask * (np.sin(v * rnd.uniform(520, 760) + np.sin(u * 20) * .8) * .12 - .20)
    for i in range(240):  # pits and crumbs
        x0, y0, r = int(rnd.random() * size), int(rnd.random() * size), rnd.uniform(.0014, .0042) * size
        k = int(r * 3) + 2
        gx, gy = np.meshgrid(np.arange(-k, k), np.arange(-k, k))
        h[np.ix_(np.arange(y0 - k, y0 + k) % size, np.arange(x0 - k, x0 + k) % size)] += np.exp(-(gx ** 2 + gy ** 2) / r ** 2) * rnd.choice([-.7, -.5, .35])
    h = np.clip(.5 + h * .42, 0, 1)
    im = bpy.data.images.new("prints", size, size, float_buffer=True, is_data=True)
    px = np.ones((size, size, 4), np.float32)
    px[..., :3] = h[..., None]
    im.pixels.foreach_set(px.ravel())
    im.pack()
    _made["prints"] = im
    return im


def clay(color, rough=.56, relief=1.0, scale=.42, streak=.10):
    """Matte clay with a soft wide highlight. The colour runs through it, a little uneven, and hands have left prints."""
    key = (tuple(color), rough, relief, scale, streak)
    if key in _made:
        return _made[key]
    m = bpy.data.materials.new("clay")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    geo = n.new("ShaderNodeNewGeometry")
    # colour: slow drift, and streaks where two lumps were kneaded together
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value, nz.inputs["Detail"].default_value, nz.inputs["Distortion"].default_value = 1.7, 5, 2.2
    l.new(geo.outputs["Position"], nz.inputs[0])
    r = n.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[1].position = .34, .68
    e[0].color = (*[max(0, c * (1 - streak * 2.2)) for c in color], 1)
    e[1].color = (*[min(1, c + (1 - c) * streak * .8) for c in color], 1)
    l.new(nz.outputs[0], r.inputs[0])
    ao = n.new("ShaderNodeAmbientOcclusion")
    ao.inputs["Distance"].default_value = .22
    ar = n.new("ShaderNodeMapRange")
    ar.inputs[1].default_value, ar.inputs[2].default_value, ar.inputs[3].default_value = .25, .95, .42
    l.new(ao.outputs["AO"], ar.inputs[0])
    mul = n.new("ShaderNodeMixRGB")
    mul.blend_type, mul.inputs[0].default_value = "MULTIPLY", 1
    l.new(r.outputs[0], mul.inputs[1])
    l.new(ar.outputs[0], mul.inputs[2])
    l.new(mul.outputs[0], b.inputs["Base Color"])
    b.inputs["Subsurface Weight"].default_value = .14
    b.inputs["Subsurface Radius"].default_value = (.10, .06, .045)
    b.inputs["Specular IOR Level"].default_value = .42
    # relief
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale,) * 3
    mp.inputs["Location"].default_value = (.13 * len(_made), .29 * len(_made), 0)
    l.new(geo.outputs["Position"], mp.inputs[0])
    tx = n.new("ShaderNodeTexImage")
    tx.image, tx.projection, tx.projection_blend = prints(), "BOX", .25
    l.new(mp.outputs[0], tx.inputs[0])
    # Pressed places are smoother, so they shine a little more.
    rr = n.new("ShaderNodeMapRange")
    rr.inputs[1].default_value, rr.inputs[2].default_value = .3, .6
    rr.inputs[3].default_value, rr.inputs[4].default_value = rough - .13, rough + .05
    l.new(tx.outputs[0], rr.inputs[0])
    l.new(rr.outputs[0], b.inputs["Roughness"])
    fine = n.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value, fine.inputs["Detail"].default_value = 26, 4
    l.new(geo.outputs["Position"], fine.inputs[0])
    b1, b2 = n.new("ShaderNodeBump"), n.new("ShaderNodeBump")
    b1.inputs["Strength"].default_value, b1.inputs["Distance"].default_value = .16, .03
    l.new(fine.outputs[0], b1.inputs["Height"])
    b2.inputs["Strength"].default_value, b2.inputs["Distance"].default_value = min(1, .85 * relief), .035 * relief
    l.new(tx.outputs[0], b2.inputs["Height"])
    l.new(b1.outputs[0], b2.inputs["Normal"])
    l.new(b2.outputs[0], b.inputs["Normal"])
    _made[key] = m
    return m


def plain(name, color, rough=.4, metal=0.0, coat=0.0, glow=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = rough, metal
    b.inputs["Coat Weight"].default_value, b.inputs["Coat Roughness"].default_value = coat, .04
    if glow:
        b.inputs["Emission Color"].default_value = (*color, 1)
        b.inputs["Emission Strength"].default_value = glow
    return m


def glaze(color):
    """Glazed beads: eyes. The one sharp highlight."""
    return plain("glaze", color, .22, coat=1)


def grain(dark, light, scale=1.0, metal=0.0, rough=.5, depth=.02):
    """Wood, or brushed brass: long streaks along x."""
    m = bpy.data.materials.new("grain")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    geo = n.new("ShaderNodeNewGeometry")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (.35 * scale, 5 * scale, 5 * scale)
    l.new(geo.outputs["Position"], mp.inputs[0])
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value, nz.inputs["Detail"].default_value, nz.inputs["Distortion"].default_value = 1.6, 8, .6
    l.new(mp.outputs[0], nz.inputs[0])
    r = n.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[1].position, e[0].color, e[1].color = .32, .68, (*dark, 1), (*light, 1)
    l.new(nz.outputs[0], r.inputs[0])
    ao = n.new("ShaderNodeAmbientOcclusion")
    ao.inputs["Distance"].default_value = .2
    mul = n.new("ShaderNodeMixRGB")
    mul.blend_type, mul.inputs[0].default_value = "MULTIPLY", .8
    l.new(r.outputs[0], mul.inputs[1])
    l.new(ao.outputs["AO"], mul.inputs[2])
    l.new(mul.outputs[0], b.inputs["Base Color"])
    b.inputs["Metallic"].default_value, b.inputs["Roughness"].default_value = metal, rough
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = .5, depth
    l.new(nz.outputs[0], bp.inputs["Height"])
    l.new(bp.outputs[0], b.inputs["Normal"])
    return m


# ------------------------------------------------------------ shapes

def link(name, me, mat):
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        me.materials.clear()
        me.materials.append(mat)
    return ob


def mesh(name, verts, faces, mat=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.validate()
    return link(name, me, mat)


def baked(ob):
    """The object as a plain mesh, with its modifiers and its place built in."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    me.transform(ob.matrix_world)
    mats, name = [m for m in ob.data.materials], ob.name
    bpy.data.objects.remove(ob)
    return link(name, me, mats[0] if mats else None)


def joined(obs, mat):
    """Several closed shapes as one. `handmade` melts them together."""
    verts, faces = [], []
    for o in obs:
        o = baked(o)
        k = len(verts)
        verts += [tuple(v.co) for v in o.data.vertices]
        faces += [tuple(i + k for i in p.vertices) for p in o.data.polygons]
        bpy.data.objects.remove(o)
    return mesh("joined", verts, faces, mat)


_count = [0]


def handmade(ob, voxel=.022, soft=6, dents=.022, dent_size=.55, wobble=.012):
    """Makes any closed shape look formed by hand: edges melt together, and the surface has shallow dents."""
    ob = baked(ob)
    m = ob.modifiers.new("r", "REMESH")
    m.mode, m.voxel_size = "VOXEL", voxel
    if soft:
        s = ob.modifiers.new("s", "SMOOTH")
        s.iterations, s.factor = soft, .6
    _count[0] += 1
    for size, amount in ((dent_size, dents), (dent_size * .38, wobble)):
        if amount:
            t = bpy.data.textures.new("d", "CLOUDS")
            t.noise_scale, t.noise_depth = size, 1
            e = bpy.data.objects.new("e", None)
            bpy.context.scene.collection.objects.link(e)
            e.location = (_count[0] * 3.7, _count[0] * 1.9, size * 5)
            d = ob.modifiers.new("d", "DISPLACE")
            d.texture, d.strength, d.mid_level = t, amount * 2, .5
            d.texture_coords, d.texture_coords_object = "OBJECT", e
    ob = baked(ob)
    ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
    return ob


def lathe(name, profile, mat, seg=96):
    """Turns a closed outline of (radius, height) around z. It starts and ends on the axis."""
    verts, faces = [], []
    for r, z in profile:
        verts += [(max(r, 1e-4) * math.cos(math.tau * i / seg), max(r, 1e-4) * math.sin(math.tau * i / seg), z) for i in range(seg)]
    k = len(profile)
    for j in range(k - 1):
        faces += [(j * seg + i, (j + 1) * seg + i, (j + 1) * seg + (i + 1) % seg, j * seg + (i + 1) % seg) for i in range(seg)]
    faces += [tuple(range(seg)), tuple(reversed(range((k - 1) * seg, k * seg)))]
    return mesh(name, verts, faces, mat)


def pat(mat, r=1.0, h=.30, hollow=.10, lip=.07, **kw):
    """A ball of clay pressed flat with a thumb: a soft lip around a shallow hollow."""
    p = [(0, h - hollow)]
    p += [(r * x, h - hollow + (hollow + lip * .7) * (x / .88) ** 3) for x in (.2, .4, .55, .7, .8)]
    p += [(r * .88, h + lip * .7), (r * .95, h + lip * .7 - .03), (r, h * .62), (r * 1.01, h * .35), (r * .97, h * .08), (r * .88, 0), (0, 0)]
    return handmade(lathe("pat", p, mat), **{"voxel": .02 * max(r, .6), **kw})


def ball(r, loc=(0, 0, 0), squash=(1, 1, 1), mat=None, seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    ob = bpy.context.object
    ob.scale = squash
    ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
    if mat:
        ob.data.materials.append(mat)
    return ob


def coil(points, radius, mat=None, closed=False, taper=None):
    """A rolled string of clay along points (x, y, z). `taper` gives a thickness for each point."""
    cu = bpy.data.curves.new("coil", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = "3D", radius, 8, True
    sp = cu.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for i, (q, p) in enumerate(zip(sp.points, points)):
        q.co = (*p, 1)
        q.radius = taper[i] if taper else 1
    sp.use_cyclic_u = closed
    ob = bpy.data.objects.new("coil", cu)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        cu.materials.append(mat)
    return ob


def rolled(points, radius, taper=None):
    """A coil with round ends, in parts that are ready to be joined."""
    return [coil(points, radius, taper=taper)] + [ball(radius * (taper[i] if taper else 1), points[i]) for i in (0, -1)]


def slab(outline, h, z=0.0, mat=None, holes=()):
    """A flat piece cut from rolled clay. `outline` has (x, y) points."""
    cu = bpy.data.curves.new("slab", "CURVE")
    cu.dimensions, cu.fill_mode, cu.extrude = "2D", "BOTH", h / 2
    for pts in (outline, *holes):
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for q, p in zip(sp.points, pts):
            q.co = (p[0], p[1], 0, 1)
        sp.use_cyclic_u = True
    ob = bpy.data.objects.new("slab", cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.location.z = z + h / 2
    if mat:
        cu.materials.append(mat)
    return ob


def arc(r, a0, a1, z=0.0, steps=40, center=(0, 0)):
    """Points on a circle. Degrees, against the clock, 0 is to the right."""
    return [(center[0] + r * math.cos(math.radians(a0 + (a1 - a0) * i / steps)),
             center[1] + r * math.sin(math.radians(a0 + (a1 - a0) * i / steps)), z) for i in range(steps + 1)]


def box(cx, cy, w, h, r=.08, steps=8):
    """Outline of a rectangle with round corners."""
    out = []
    for sx, sy, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        out += [p[:2] for p in arc(r, a, a + 90, steps=steps, center=(cx + sx * (w / 2 - r), cy + sy * (h / 2 - r)))]
    return out


def move(ob, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    bpy.context.view_layer.update()
    s = scale if isinstance(scale, (tuple, list)) else (scale,) * 3
    turn = Matrix.Rotation(rot[2], 4, "Z") @ Matrix.Rotation(rot[1], 4, "Y") @ Matrix.Rotation(rot[0], 4, "X")
    ob.matrix_world = Matrix.Translation(loc) @ turn @ Matrix.Diagonal((*s, 1)) @ ob.matrix_world
    return ob


def args():
    os.makedirs(sys.argv[1], exist_ok=True)
    return sys.argv[1], sys.argv[2:]
