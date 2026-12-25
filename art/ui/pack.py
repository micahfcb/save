"""Turns the renders of the work folder into the WebP files of public/pictures/ui: a little richer colour, and a soft contact shade behind each piece.
    python art/ui/pack.py <work folder> [name ...]      needs Blender's Python and `cwebp`"""
import os, subprocess, sys
import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "pictures", "ui")
SIZE = {"title": 1000, "shelf": 1280, "plate": 620, "goal": 380}  # width in pixels. All others: three quarters of the render
QUALITY = {"shelf": 74, "title": 80}
BARE = ("energy", "energy-low", "beads-on", "beads-off", "beads-lock", "ring", "stick-base")  # no shade: they change alone


def blur(a, r):
    for _ in range(3):
        for ax in (0, 1):
            p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)])
            c = np.cumsum(p, axis=ax)
            a = (np.take(c, range(2 * r + 1, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), ax)) / (2 * r + 1)
    return a


def load(path):
    im = bpy.data.images.load(path)
    im.colorspace_settings.name = "Non-Color"
    im.alpha_mode = "CHANNEL_PACKED"
    w, h = im.size
    px = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(px)
    bpy.data.images.remove(im)
    return px.reshape(h, w, 4)


def save(px, path):
    h, w = px.shape[:2]
    im = bpy.data.images.new("o", w, h, alpha=True)
    im.colorspace_settings.name = "Non-Color"
    im.alpha_mode = "CHANNEL_PACKED"
    im.pixels.foreach_set(px.astype(np.float32).ravel())
    im.filepath_raw, im.file_format = path, "PNG"
    im.save()
    bpy.data.images.remove(im)


def pack(folder, name):
    px = load(os.path.join(folder, name + ".png"))
    rgb, a = px[..., :3], px[..., 3]
    grey = (rgb @ np.array([.3, .59, .11], np.float32))[..., None]
    rgb = np.clip(grey + (rgb - grey) * 1.20, 0, 1)
    rgb = np.clip(rgb + .10 * np.sin(np.pi * 2 * (rgb - .5)) / 2, 0, 1)
    if name not in BARE:
        w = px.shape[1]
        down = np.zeros_like(a)
        k = int(w * .012)
        down[:-k] = a[k:]  # rows run upwards, so this moves the shade down
        s = np.clip(blur(down, max(2, int(w * .005))) * .34 + blur(down, max(3, int(w * .016))) * .30, 0, 1)
        out = a + s * (1 - a)
        dark = np.array([.07, .04, .11], np.float32)
        rgb = np.where(out[..., None] > 0, (rgb * a[..., None] + dark * (s * (1 - a))[..., None]) / np.maximum(out, 1e-5)[..., None], 0)
        a = out
    tmp = os.path.join(folder, "_" + name + ".tmp.png")
    save(np.dstack([rgb, a]), tmp)
    size = SIZE.get(name, int(px.shape[1] * .75))
    subprocess.run(["cwebp", "-quiet", "-m", "6", "-q", str(QUALITY.get(name, 84)), "-alpha_q", "85", "-resize", str(size), "0", tmp, "-o", os.path.join(OUT, name + ".webp")], check=True)
    os.remove(tmp)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    folder = sys.argv[1]
    for n in sys.argv[2:] or sorted(f[:-4] for f in os.listdir(folder) if f.endswith(".png") and not f.startswith("_")):
        pack(folder, n)
