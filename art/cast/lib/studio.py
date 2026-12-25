"""From sculpt to game file, for things made of clay.

A script gives every lump twice: the detailed sculpt (`hi`) and a light mesh (`lo`). Clay has its color all the way through,
so a lump has one color slot, and the game fills the slots. Only relief and soft shade are baked, into one picture:
red and green tilt the surface, blue is the shade in corners.

Every point of the light mesh carries: slot (which color), group (0 always there, else a part that the game can hide),
two bones with a weight, and gloss. File format: see src/scene/cast/pack.ts.
"""
import bpy, json, math, os, struct, subprocess, sys, tempfile, time, zlib
import numpy as np
from mathutils import Vector, Matrix
from geo import to_object, from_object, apply, Geo, normals, noise, fbm, smoothstep, push

HERE = os.path.dirname(os.path.abspath(__file__)); MODELS = os.path.normpath(os.path.join(HERE, "..", "..", "..", "public", "models", "cast"))
T0 = time.time()
say = lambda *a: print(f"[{time.time() - T0:5.1f}s]", *a, flush=True)


def lin(h): return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1.,)


# ------------------------------------------------------------------ what hands do to clay

def handmade(g, seed=1, size=.06, plane=.35, thumbs=0, thumb=.035, deep=.004, rough=.0012, keep=None):
    """Works over a smooth sculpt. size: spacing of the flat places that fingers leave. plane: how flat they are.
    thumbs: number of deep presses, with radius `thumb`. keep(points) -> 0 to 1 protects fine places."""
    rng = np.random.RandomState(seed); v = g.v; n = normals(g); d = np.zeros(len(v)); area = max(1, int(surface(g) / (size * size)))
    k = min(area, len(v) // 8, 900)
    if plane and k >= 6:
        ids = rng.choice(len(v), k, replace=False); P, N = v[ids], n[ids]; out = np.zeros(len(v))
        for i in range(0, len(v), 20000):
            q = v[i:i + 20000]; m = n[i:i + 20000]; D = ((q[:, None] - P[None]) ** 2).sum(2) + (1 - (m[:, None] * N[None]).sum(2)) * size * size * 2
            near = np.argpartition(D, 4, axis=1)[:, :4]; r = np.arange(len(q))[:, None]; dn = D[r, near]; w = np.exp(-(dn - dn.min(1, keepdims=True)) / (size * size * .16)); w /= w.sum(1, keepdims=True)
            h = ((P[near] - q[:, None]) * N[near]).sum(2); out[i:i + 20000] = (w * np.clip(h, -size * .4, size * .4)).sum(1)
        d += out * plane
    for i in range(thumbs):
        c = rng.randint(len(v)); a = rng.normal(size=3); a -= n[c] * (a @ n[c]); a /= np.linalg.norm(a); b = np.cross(n[c], a); q = v - v[c]; r = thumb * rng.uniform(.75, 1.25)
        t = np.sqrt((q @ a / 1.45) ** 2 + (q @ b) ** 2 + (q @ n[c]) ** 2) / r; f = (n @ n[c]) > .2
        d += f * deep * (-(1 - smoothstep(.45, 1.0, t)) + .45 * np.exp(-((t - 1.12) / .16) ** 2))
    d += noise(v, 26, seed) * rough + noise(v, 70, seed + 3) * rough * .4
    if keep is not None: d *= 1 - keep(v)
    return push(g, d)


def surface(g):
    a = 0
    for q in g.f[::7]: p = g.v[list(q)]; a += np.linalg.norm(np.cross(p[1] - p[0], p[-1] - p[0]))
    return a * 7


def clay_surface(name, color, gloss=.3, size=1.0):
    """The look of one clay in the studio pictures. Its bumps are also baked: grain, scratches, and here and there a big fingerprint.
    size: 2 for a figure twice as tall as a hero."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]; out = n["Material Output"]
    pos = n.new("ShaderNodeTexCoord").outputs["Object"]
    def N(kind, **kw):
        x = n.new(kind)
        for k, val in kw.items():
            if k.startswith("in_"):
                s = x.inputs[int(k[3:]) if k[3:].isdigit() else k[3:]]
                if isinstance(val, bpy.types.NodeSocket): l.new(val, s)
                else: s.default_value = val
            else: setattr(x, k, val)
        return x
    if size != 1: pos = N("ShaderNodeVectorMath", operation="MULTIPLY", in_0=pos, in_1=(1 / size,) * 3).outputs[0]
    M = lambda op, a, c=0.0: N("ShaderNodeMath", operation=op, in_0=a, in_1=c).outputs[0]
    def R(x, a, c, lo=0.0, hi=1.0): return N("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP", in_0=x, in_1=a, in_2=c, in_3=lo, in_4=hi).outputs[0]
    wob = N("ShaderNodeTexNoise", in_Vector=pos, in_Scale=9.0, in_Detail=2.0).outputs[0]
    cell = N("ShaderNodeTexVoronoi", feature="F1", in_Vector=N("ShaderNodeVectorMath", operation="MULTIPLY", in_0=pos, in_1=(1.0, .72, 1.0)).outputs[0], in_Scale=5.6, in_Randomness=.8)
    dist = M("ADD", cell.outputs["Distance"], M("MULTIPLY", wob, .16)); some = N("ShaderNodeSeparateColor", in_0=cell.outputs["Color"]).outputs[0]
    ridge = M("SINE", M("MULTIPLY", dist, 2 * math.pi * 9.5)); mask = M("MULTIPLY", R(dist, .46, .34), R(some, .26, .34))
    fine = N("ShaderNodeTexNoise", in_Vector=pos, in_Scale=75.0, in_Detail=4.0, in_Roughness=.6).outputs[0]
    drag = N("ShaderNodeTexNoise", in_Vector=N("ShaderNodeVectorMath", operation="MULTIPLY", in_0=pos, in_1=(9.0, 46.0, 9.0)).outputs[0], in_Scale=1.6, in_Detail=3.0).outputs[0]
    h = M("ADD", M("ADD", M("MULTIPLY", M("MULTIPLY", ridge, mask), .30), M("MULTIPLY", fine, .42)), M("MULTIPLY", R(drag, .60, .74), -.14))
    bump = N("ShaderNodeBump", in_Strength=.75, in_Distance=.0042 * size, in_Height=h); l.new(bump.outputs[0], b.inputs["Normal"])
    cloud = N("ShaderNodeTexNoise", in_Vector=pos, in_Scale=6.0, in_Detail=3.0).outputs[0]
    c = N("ShaderNodeMix", data_type="RGBA", in_0=R(cloud, .3, .7, 0, .22)); c.inputs[6].default_value = lin(color); c.inputs[7].default_value = tuple(x * .72 for x in lin(color)[:3]) + (1,); l.new(c.outputs[2], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = .72 - .62 * gloss; b.inputs["Subsurface Weight"].default_value = .12 if gloss < .8 else 0; b.inputs["Subsurface Scale"].default_value = .02; b.inputs["Subsurface Radius"].default_value = (1, .5, .4)
    # The second output is for the bake: near and far shade of corners.
    ao = [N("ShaderNodeAmbientOcclusion", samples=12, in_Distance=x).outputs["AO"] for x in (.035, .16)]
    both = N("ShaderNodeCombineColor", in_0=ao[0], in_1=ao[1], in_2=0.0); em = N("ShaderNodeEmission", in_0=both.outputs[0])
    return {"m": m, "links": l, "out": out, "bsdf": b, "emit": em}


class Part:
    def __init__(s, geo, slot, model, skin, group, cage, dens, gloss, like, far, aside, uv):
        s.uv = uv; s.geo, s.slot, s.model, s.skin, s.group, s.cage, s.dens, s.gloss, s.like, s.far, s.aside = geo, slot, model, skin, group, cage, dens, gloss, like, far, np.array(aside, float)


class Studio:
    def __init__(s, name, size, slots, prints=1.0, thin=1.0, least=0):
        """slots: name -> (number in the game, color for studio pictures, gloss). prints: size of the fingerprints. thin: makes all far meshes lighter still.
        least: triangles that each lump keeps in the far mesh, so that legs and gloves stay round tubes and do not fall flat."""
        s.prints, s.thin, s.least = prints, thin, least
        s.name, s.size, s.slots = name, size, slots; bpy.ops.wm.read_factory_settings(use_empty=True); sc = s.sc = bpy.context.scene; sc.render.engine = "CYCLES"
        pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "METAL"; pr.get_devices()
        for d in pr.devices: d.use = d.type == "METAL"
        sc.cycles.device = "GPU"; s.his, s.los, s.place, s.bones, s.mats = [], [], {}, {}, {}; s.model(name)

    def model(s, name, at=(0, 0, 0)): s.current = name; s.place[name] = np.array(at, float); s.bones.setdefault(name, [])
    def bone(s, name, pos, parent=None): s.bones[s.current].append((name, np.array(pos, float), parent))

    def lump(s, hi, lo, slot, bone=None, group=0, cage=.02, dens=1.0, gloss=None, smooth=None, far=.4, aside=(0, 0, 0), uv=None):
        """bone: a name, or a function of the points that gives (bone a, bone b, weight of b) with names and an array.
        smooth: a form whose normals the light mesh takes. far: share of triangles in the far mesh, 0 drops the lump.
        aside: moves the lump away while baking, so that its neighbors leave no marks on it.
        uv: a function of the points, for eyes: the game draws pupil and lid from it."""
        for g, k in ((hi, "hi"), (lo, "lo")):
            if g is not None and not np.isfinite(g.v).all(): raise ValueError(f"{s.current} {slot} {k}: invalid points")
        if hi is not None:
            for h in (hi if isinstance(hi, list) else [hi]): s.his.append((h, slot, s.current, np.array(aside, float), group))
        if lo is not None:
            s.los.append(Part(lo, slot, s.current, bone, group, cage, dens, s.slots[slot][2] if gloss is None else gloss, smooth, far, aside, uv)); s.los[-1].sculpted = hi is not None

    def triangles(s):
        out = {}
        for p in s.los: out[p.model] = out.get(p.model, 0) + p.geo.tris()
        return out

    def mat(s, slot):
        if slot not in s.mats: s.mats[slot] = clay_surface(slot, *(("#a9a39b", .3) if slot == "gray" else s.slots[slot][1:3]), s.prints)
        return s.mats[slot]

    def show(s, slot, what): m = s.mat(slot); m["links"].new((m["emit"] if what == "aux" else m["bsdf"]).outputs[0], m["out"].inputs[0]); return m["m"]

    # -------------------------------------------------------------- pictures

    def picture(s, file, views, target=(0, .8, 0), span=1.9, size=640, gray=False, samples=48, light=False, only=None, groups=(0, 8)):
        """views: (turn, height[, target, span]), 0, 0 is the front. light: shows the light meshes instead of the sculpt."""
        sc = s.sc; items = [(p.geo, p.slot, p.model) for p in s.los if p.group in groups and (light or not p.sculpted)] + ([] if light else [h[:3] for h in s.his if h[4] in groups]); objs = []
        for g, slot, model in items:
            if only and model not in only: continue
            o = to_object(Geo(g.v, g.f), "show"); o.location = s.place[model]; o.data.shade_smooth(); o.data.materials.append(s.show("gray" if gray else slot, "bsdf")); objs.append(o)
        if not hasattr(s, "rig"):
            s.rig = []; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = lin("#8093b8"); w.node_tree.nodes["Background"].inputs[1].default_value = .55
            for e, col, turn, h, soft in ((3.4, "#ffe9d0", -42, 45, 9), (1.6, "#9fc0ff", 150, 30, 14)):
                d = bpy.data.lights.new("sun", "SUN"); d.energy = e; d.color = lin(col)[:3]; d.angle = math.radians(soft); o = bpy.data.objects.new("sun", d); sc.collection.objects.link(o); s.rig.append((o, turn, h))
            cam = bpy.data.cameras.new("cam"); cam.lens = 75; s.cam = bpy.data.objects.new("cam", cam); sc.collection.objects.link(s.cam); sc.camera = s.cam
        sc.render.resolution_x = sc.render.resolution_y = size; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; tiles = []
        for i, view in enumerate(views):
            turn, h = view[:2]; tg = Vector(view[2] if len(view) > 2 else target); sp = view[3] if len(view) > 3 else span
            _look(s.cam, turn, h, sp / 2 / math.tan(math.atan(18 / 75)) * 1.04, tg)
            for o, lt, lh in s.rig: _look(o, turn + lt, lh, 10, tg)
            sc.render.filepath = f"{file}.{i}.png"; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(sc.render.filepath); a = np.empty(size * size * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); os.remove(sc.render.filepath); tiles.append(a.reshape(size, size, 4)[::-1])
        cols = min(len(tiles), 4); rows = math.ceil(len(tiles) / cols); sheet = np.zeros((rows * size, cols * size, 3), np.float32)
        for i, t in enumerate(tiles): sheet[(i // cols) * size:(i // cols + 1) * size, (i % cols) * size:(i % cols + 1) * size] = t[..., :3]
        save_png(file + ".png", (np.clip(sheet, 0, 1) * 255).astype(np.uint8)); subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", file + ".png", "-q:v", "3", file + ".jpg"], check=True); os.remove(file + ".png"); say("picture", file + ".jpg")
        for o in objs: bpy.data.objects.remove(o)

    # -------------------------------------------------------------- light mesh and baking

    def _light(s):
        objs = []
        for k, p in enumerate(s.los):
            o = to_object(Geo(p.geo.v + s.place[p.model] + p.aside, p.geo.f, p.geo.seams), f"lo{k}"); me = o.data; me.shade_smooth()
            a = me.attributes.new("part", "INT", "FACE"); a.data.foreach_set("value", [k] * len(me.polygons)); me.uv_layers.new(name="uv")
            bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
            if p.geo.seams: bpy.ops.uv.unwrap(method="CONFORMAL", margin=0)
            else: bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, scale_to_bounds=False)
            bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode="OBJECT")
            uv = _uv(me); real = sum(f.area for f in me.polygons); flat = area2(me, uv)
            if not np.isfinite(uv).all() or flat < 1e-9: raise ValueError(f"no texture layout for {p.model} {p.slot}")
            me.uv_layers[0].data.foreach_set("uv", (uv * math.sqrt(real / flat) * p.dens).ravel())
            if p.like is not None: _normals_like(me, p.like, s.place[p.model] + p.aside)
            objs.append(o)
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1: bpy.ops.object.join()
        lo = bpy.context.object; me = lo.data; gap = 3.0 / s.size * math.sqrt(area2(me, _uv(me)) / .62)
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(rotate=True, margin_method="ADD", margin=gap, shape_method="CONCAVE"); bpy.ops.object.mode_set(mode="OBJECT")
        uv = _uv(lo.data); say("texture area", round(area2(lo.data, uv), 3))
        if not (np.isfinite(uv).all() and uv.min() > -.001 and uv.max() < 1.001): sys.exit("the texture layout is unusable")
        return lo

    def bake(s):
        lo = s.light = s._light(); job = os.environ.get("BAKE_JOB")
        if job: s._bake_one(*job.split("|"), lo)
        d = tempfile.mkdtemp(prefix="bake-"); jobs = [subprocess.Popen([sys.executable] + sys.argv, env=os.environ | {"BAKE_JOB": f"{w}|{d}"}, stdout=subprocess.DEVNULL) for w in ("normal", "aux")]
        if any([j.wait() for j in jobs]): sys.exit("a bake failed")
        a = {w: np.load(f"{d}/{w}.npy").astype(np.float32) for w in ("normal", "aux")}
        for w in a: os.remove(f"{d}/{w}.npy")
        os.rmdir(d); cover = a["normal"][..., 3:4] > .5; nrm = shrink(a["normal"][..., :3], cover, 2) * 2 - 1; mask = shrink(np.ones_like(cover, float), cover, 2)[..., 0] > 0; nrm /= np.maximum(np.linalg.norm(nrm, axis=2, keepdims=True), 1e-5)
        cov = a["aux"][..., 3:4] > .5; aux = shrink(a["aux"][..., :3], cov, 1); shade = np.clip(aux[..., 0] * (.45 + .55 * aux[..., 1]), 0, 1); shade = .12 + .88 * shade
        # Two bakes at the same time disturb each other on the graphics chip: whole parts come out in full shade.
        dark = float((aux[..., 0][mask & (cov[..., 0])] < .06).mean()); say(f"in full shade: {dark:.1%}")
        if dark > .06: sys.exit("Too much is in full shade. Bake again, with nothing else running")
        flat = nrm[..., :2] / np.maximum(nrm[..., 2:3], .35); s.map = dilate(np.dstack([np.clip(flat / 1.25 * .5 + .5, 0, 1), shade]), mask & (cov[..., 0])); say("baked")

    def _bake_one(s, what, folder, lo):
        me = lo.data; groups = {}
        for g, slot, model, aside, _ in s.his:
            o = to_object(Geo(g.v + s.place[model] + aside, g.f), "hi"); o.data.shade_smooth(); o.data.materials.append(s.show(slot, "bsdf" if what == "normal" else "aux")); groups.setdefault(model, []).append(o)
        his = []
        for g in groups.values():
            bpy.ops.object.select_all(action="DESELECT")
            for o in g: o.select_set(True)
            bpy.context.view_layer.objects.active = g[0]
            if len(g) > 1: bpy.ops.object.join()
            his.append(g[0])
        part = np.empty(len(me.polygons), int); me.attributes["part"].data.foreach_get("value", part); cage = lo.copy(); cage.data = me.copy(); cage.name = "cage"; s.sc.collection.objects.link(cage); ext = np.zeros(len(me.vertices))
        for p in me.polygons: ext[list(p.vertices)] = s.los[part[p.index]].cage
        v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", v); n = np.empty(len(v)); me.vertices.foreach_get("normal", n); cage.data.vertices.foreach_set("co", (v.reshape(-1, 3) + n.reshape(-1, 3) * ext[:, None]).ravel()); cage.data.update(); cage.hide_render = True
        m = bpy.data.materials.new("bake"); m.use_nodes = True; me.materials.clear(); me.materials.append(m); me.polygons.foreach_set("material_index", [0] * len(me.polygons)); node = m.node_tree.nodes.new("ShaderNodeTexImage"); m.node_tree.nodes.active = node
        big = s.size * (2 if what == "normal" else 1); im = bpy.data.images.new(what, big, big, alpha=True, float_buffer=True); im.colorspace_settings.name = "Non-Color"; im.generated_color = (0, 0, 0, 0); node.image = im; s.sc.cycles.samples = 4 if what == "normal" else 16
        bpy.ops.object.select_all(action="DESELECT")
        for o in his: o.select_set(True)
        lo.select_set(True); bpy.context.view_layer.objects.active = lo
        bpy.ops.object.bake(type="NORMAL" if what == "normal" else "EMIT", use_selected_to_active=True, use_cage=True, cage_object="cage", max_ray_distance=0, margin=0, use_clear=False, normal_space="TANGENT")
        a = np.empty(big * big * 4, np.float32); im.pixels.foreach_get(a); np.save(f"{folder}/{what}.npy", a.reshape(big, big, 4).astype(np.float16)); sys.stdout.flush(); os._exit(0)

    # -------------------------------------------------------------- files

    def write(s, quality=86):
        """Writes <name>.bin with a near and a far mesh per model, and the relief picture when it was baked."""
        os.makedirs(MODELS, exist_ok=True); lo = getattr(s, "light", None) or s._light(); head, blob = {"models": []}, b""; me = lo.data; part = np.empty(len(me.polygons), int); me.attributes["part"].data.foreach_get("value", part)
        for model in [m for m in s.place if any(p.model == m for p in s.los)]:
            names = [b[0] for b in s.bones[model]]; info = {"name": model, "bones": [{"name": n, "pos": [round(float(x), 4) for x in p], "parent": names.index(q) if q else -1} for n, p, q in s.bones[model]], "meshes": []}
            for far in (0, 1):
                vs, idx = s._gather(lo, part, model, names, far); lo_, hi_ = vs[:, :3].min(0), vs[:, :3].max(0); hi_ = np.maximum(hi_, lo_ + 1e-6)
                data = [planes16(np.round((vs[:, k] - lo_[k]) / (hi_[k] - lo_[k]) * 65535)) for k in range(3)] + [planes16(np.round(np.clip(vs[:, 6 + k], 0, 1) * 65535)) for k in range(2)]
                data += [delta8(np.round(np.clip(vs[:, 3 + k], -1, 1) * 127)) for k in range(3)] + [delta8(np.round(vs[:, 8 + k])) for k in range(6)] + [planes16(idx.ravel())]; blob += b"".join(data)
                info["meshes"].append({"verts": len(vs), "tris": len(idx), "min": [round(float(x), 5) for x in lo_], "max": [round(float(x), 5) for x in hi_]})
            head["models"].append(info)
        h = json.dumps(head, separators=(",", ":")).encode(); h += b" " * (-len(h) % 4); out = os.path.join(MODELS, s.name); open(out + ".bin", "wb").write(zlib.compress(struct.pack("<I", len(h)) + h + blob, 9)); say(s.name + ".bin", os.path.getsize(out + ".bin") // 1024, "kB", {m["name"]: [x["tris"] for x in m["meshes"]] for m in head["models"]})
        if hasattr(s, "map"): save_webp(out + ".webp", s.map, quality)

    def _gather(s, lo, part, model, names, far):
        """Points of one model. The far mesh is the near one with fewer triangles, on the same texture layout."""
        o = lo.copy(); o.data = lo.data.copy(); s.sc.collection.objects.link(o); keep = [k for k, p in enumerate(s.los) if p.model == model and not (far and p.far <= 0)]; vs, idx, seen = [], [], {}
        for k in keep:
            p = s.los[k]; q = lo.copy(); q.data = lo.data.copy(); s.sc.collection.objects.link(q); import bmesh
            bm = bmesh.new(); bm.from_mesh(q.data); lay = bm.faces.layers.int["part"]; bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[lay] != k], context="FACES"); bm.to_mesh(q.data); bm.free()
            if far and p.far < 1 and p.geo.tris() > 12: m = q.modifiers.new("d", "DECIMATE"); m.ratio = max(p.far * s.thin, min(1, s.least / p.geo.tris())); m.use_collapse_triangulate = True; apply(q)
            me = q.data; me.calc_loop_triangles(); uv = _uv(me); nr = np.empty(len(me.loops) * 3); me.corner_normals.foreach_get("vector", nr); nr = nr.reshape(-1, 3); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3) - s.place[model] - p.aside
            if callable(p.skin): a, b, w = p.skin(co); ia, ib = [np.array([names.index(x) for x in ([t] * len(co) if isinstance(t, str) else t)]) for t in (a, b)]
            else: i = names.index(p.skin) if p.skin else 0; ia = ib = np.full(len(co), i); w = np.zeros(len(co))
            w = np.round(np.clip(w, 0, 1) * 255); own = p.uv(co) if p.uv else None
            for t in me.loop_triangles:
                ids = []
                for l in t.loops:
                    i = me.loops[l].vertex_index; c = uv[l] if own is None else own[i]; key = (k, i, *np.round(c, 5), *np.round(nr[l], 2))
                    if key not in seen: seen[key] = len(vs); vs.append((*co[i], *nr[l], *c, s.slots[p.slot][0], p.group, ia[i], ib[i], w[i], round(p.gloss * 255)))
                    ids.append(seen[key])
                if len(set(ids)) == 3: idx.append(ids)
            bpy.data.objects.remove(q)
        bpy.data.objects.remove(o); return np.array(vs, float), np.array(idx)


# ------------------------------------------------------------------ small tools

def _look(o, turn, h, dist, target):
    a, b = math.radians(turn), math.radians(h); d = Vector((math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b))); x = Vector((0, 1, 0)).cross(d); x = x if x.length > 1e-4 else Vector((1, 0, 0)); x.normalize(); y = d.cross(x)
    o.matrix_world = Matrix.Translation(target + d * dist) @ Matrix((x, y, d)).transposed().to_4x4()


def _uv(me): uv = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get("uv", uv); return uv.reshape(-1, 2)


def _normals_like(me, geo, off):
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons([tuple(p) for p in geo.v], [tuple(f) for f in geo.f]); vn = normals(geo); out = []
    for v in me.vertices:
        i = tree.find_nearest(Vector(np.array(v.co) - off))[2]; n = vn[list(geo.f[i])].mean(0); own = np.array(v.normal); n = own if n @ own < .2 else n; out.append(tuple(n / max(np.linalg.norm(n), 1e-6)))
    me.normals_split_custom_set_from_vertices(out)


def area2(me, uv):
    a = 0
    for p in me.polygons: q = uv[list(p.loop_indices)]; x, y = q[:, 0], q[:, 1]; a += abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))) / 2
    return a


def light(g, triangles):
    """A lighter copy of a form, with even triangles."""
    o = to_object(g, "red"); m = o.modifiers.new("d", "DECIMATE"); m.ratio = min(1, triangles / max(1, g.tris())); m.use_collapse_triangulate = True; return from_object(apply(o))


def shrink(a, cover, k):
    h, w, c = a.shape; w8 = cover.astype(np.float32); s = lambda x: x.reshape(h // k, k, w // k, k, -1).sum((1, 3)); return s(a * w8) / np.maximum(s(w8), 1e-6)


def dilate(a, mask, rounds=16):
    a = a.copy().astype(np.float32); m = mask.copy()
    for _ in range(rounds):
        acc, cnt = np.zeros_like(a), np.zeros(m.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): r = np.roll(m, (dy, dx), (0, 1)); acc += np.roll(a, (dy, dx), (0, 1)) * r[..., None]; cnt += r
        new = ~m & (cnt > 0); a[new] = acc[new] / cnt[new][:, None]; m |= new
    a[~m] = [.5, .5, 1.0]; return a


def delta8(x): return (np.diff(np.asarray(x).astype(np.int64), prepend=0) & 255).astype(np.uint8).tobytes()


def planes16(x):
    d = np.diff(np.asarray(x).astype(np.int64), prepend=0); d = ((d + 32768) & 65535) - 32768; d = (d << 1) ^ (d >> 63); return (d & 255).astype(np.uint8).tobytes() + (d >> 8).astype(np.uint8).tobytes()


def save_png(path, a):
    h, w, c = a.shape; raw = np.hstack([np.zeros((h, 1), np.uint8), a.reshape(h, -1)]).tobytes(); chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    open(path, "wb").write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, {3: 2, 4: 6}[c], 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 4)) + chunk(b"IEND", b""))


def save_webp(path, a, quality):
    tmp = os.path.join(tempfile.gettempdir(), f"clay-{os.getpid()}.png"); save_png(tmp, (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); subprocess.run(["cwebp", "-quiet", "-m", "6", "-q", str(quality), "-sharp_yuv", tmp, "-o", path], check=True); os.remove(tmp); say(os.path.basename(path), os.path.getsize(path) // 1024, "kB")
