"""Drawing for print: shapes become distance fields, so that a small picture gives sharp ink from every distance.

A Sheet has four layers: `ink` (black), `plate` (the second color), `line` (drawn lines in a darker tone of the main color, which stay
quiet) and `tone` (how dense the printed dots are, 0 to 1). The first three hold metres: above 0 is inside.
In the file red is ink, green plate, blue tone, alpha line. See src/scene/worlds/comic/print.ts.
"""
import os, subprocess, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import numpy as np
from geo import spline
from studio import MODELS, save_png, say


class Sheet:
    def __init__(s, x, y, w, h, dots, reach):
        """x, y: the corner. dots: pixels per metre. reach: metres on both sides of an edge that the file still knows."""
        s.x, s.y, s.dots, s.reach = x, y, dots, reach; shape = (int(round(h * dots)), int(round(w * dots))); s.size = (w, h)
        s.ink, s.plate, s.line, s.tone = np.full(shape, -reach), np.full(shape, -reach), np.full(shape, -reach), np.zeros(shape)

    def _at(s, lo, hi, more=None):
        more = s.reach if more is None else more; H, W = s.ink.shape
        a, b = max(0, int((lo[0] - more - s.x) * s.dots)), min(W, int((hi[0] + more - s.x) * s.dots) + 2); c, d = max(0, int((lo[1] - more - s.y) * s.dots)), min(H, int((hi[1] + more - s.y) * s.dots) + 2)
        X, Y = np.meshgrid((np.arange(a, b) + .5) / s.dots + s.x, (np.arange(c, d) + .5) / s.dots + s.y); return (slice(c, d), slice(a, b)), X, Y

    def _add(s, layer, where, d, cut): a = getattr(s, layer); a[where] = np.minimum(a[where], np.clip(-d, -s.reach, s.reach)) if cut else np.maximum(a[where], np.clip(d, -s.reach, s.reach))

    def fill(s, layer, points, cut=False):
        """A closed outline. Holes and crossings follow the even-odd rule."""
        p = np.asarray(points, float)
        if p.min(0)[0] > s.x + s.size[0] or p.max(0)[0] < s.x or p.min(0)[1] > s.y + s.size[1] or p.max(0)[1] < s.y: return
        at, X, Y = s._at(p.min(0), p.max(0)); far = np.full(X.shape, 1e9); inside = np.zeros(X.shape, bool)
        for a, b in zip(p, np.roll(p, -1, 0)):
            e = b - a; l = max(e @ e, 1e-12); t = np.clip(((X - a[0]) * e[0] + (Y - a[1]) * e[1]) / l, 0, 1); far = np.minimum(far, np.hypot(X - a[0] - t * e[0], Y - a[1] - t * e[1]))
            if a[1] != b[1]: inside ^= ((a[1] > Y) != (b[1] > Y)) & (X < e[0] * (Y - a[1]) / e[1] + a[0])
        s._add(layer, at, np.where(inside, far, -far), cut)

    def stroke(s, layer, points, widths, cut=False, smooth=True, n=28):
        """A brush stroke. widths: thickness along the way, such as (0, .3, .05)."""
        p = np.asarray(points, float); p = spline(np.c_[p, np.zeros(len(p))], n)[:, :2] if smooth and len(p) > 2 else p; w = np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, len(widths)), widths) / 2
        at, X, Y = s._at(p.min(0) - w.max(), p.max(0) + w.max()); best = np.full(X.shape, -s.reach)
        for a, b, r, q in zip(p, p[1:], w, w[1:]): e = b - a; t = np.clip(((X - a[0]) * e[0] + (Y - a[1]) * e[1]) / max(e @ e, 1e-12), 0, 1); best = np.maximum(best, r + (q - r) * t - np.hypot(X - a[0] - t * e[0], Y - a[1] - t * e[1]))
        s._add(layer, at, best, cut)

    def disc(s, layer, c, r, cut=False): c = np.asarray(c, float); at, X, Y = s._at(c - r, c + r); s._add(layer, at, r - np.hypot(X - c[0], Y - c[1]), cut)

    def dots_where(s, fn, lo, hi):
        """Printed dots. fn(x, y) gives how dense they are. The strongest wins."""
        at, X, Y = s._at(lo, hi, 0); s.tone[at] = np.maximum(s.tone[at], np.clip(fn(X, Y), 0, 1))

    def inside(s, outline, draw):
        """Draws a quiet picture only within an outline. Its ink becomes `line`."""
        keep = [s.ink.copy(), s.plate.copy(), s.tone.copy()]; s.ink[:], s.plate[:], s.tone[:] = -s.reach, -s.reach, 0; draw()
        mask = Sheet(s.x, s.y, *s.size, s.dots, s.reach); mask.fill("ink", outline)
        s.line = np.maximum(s.line, np.minimum(s.ink, mask.ink)); s.ink, s.plate = keep[0], np.maximum(keep[1], np.minimum(s.plate, mask.ink)); s.tone = np.maximum(keep[2], np.where(mask.ink > 0, s.tone, 0))

    def write(s, name):
        """The whole picture and one of half the size for weak tablets. Without loss: a blurred edge would make the ink tremble."""
        a = np.stack([s.ink / s.reach * .5 + .5, s.plate / s.reach * .5 + .5, np.round(s.tone * 24) / 24, s.line / s.reach * .5 + .5], -1); H, W = s.ink.shape
        for tag, im in (("", a), ("-s", a[:H // 2 * 2, :W // 2 * 2].reshape(H // 2, 2, W // 2, 2, 4).mean((1, 3)))):
            tmp = os.path.join(tempfile.gettempdir(), f"save-{name}{tag}.png"); out = os.path.join(MODELS, "world", f"{name}{tag}.webp"); save_png(tmp, np.round(np.clip(im, 0, 1) * 255).astype(np.uint8))
            subprocess.run(["cwebp", "-quiet", "-lossless", "-m", "6", "-q", "100", "-exact", tmp, "-o", out], check=True); os.remove(tmp); say("written", os.path.basename(out), im.shape[1::-1], f"{os.path.getsize(out) // 1024} kB")


def star(c, outer, inner, spikes, turn=0., wild=0., rng=None, squash=1.):
    """The outline of a burst. wild: how uneven the spikes are."""
    out = []
    for i in range(spikes * 2):
        a = turn + i / spikes * np.pi + (rng.uniform(-.3, .3) * wild / spikes * np.pi if rng is not None else 0); r = (outer if i % 2 == 0 else inner) * (1 + (rng.uniform(-1, 1) * wild * (.5 if i % 2 == 0 else .15) if rng is not None else 0)); out.append((c[0] + np.sin(a) * r, c[1] - np.cos(a) * r * squash))
    return np.array(out)


def blob(c, rx, ry, lumps, rng, n=60, depth=.16):
    """The outline of a cloud: round lumps side by side."""
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); off = rng.uniform(0, 6); r = 1 - depth + depth * 2 * np.abs(np.sin(a * lumps / 2 + off)); return np.stack([c[0] + np.cos(a) * rx * r, c[1] + np.sin(a) * ry * r], 1)
