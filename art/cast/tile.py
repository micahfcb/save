"""The grain that all clay shares: fine crumbs, dents, tool marks and big fingerprints. It repeats without a seam.
    python art/cast/tile.py        writes public/models/cast/clay.webp
Red and green tilt the surface, blue is how smooth a finger left it."""
import math, os, sys
for k in ("OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS", "OMP_NUM_THREADS"): os.environ.setdefault(k, "2")      # more threads only wait for each other
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
import numpy as np
from studio import MODELS, save_webp

N = 512; rng = np.random.RandomState(12); Y, X = np.mgrid[0:N, 0:N] / N; fx, fy = np.fft.fftfreq(N) * N, np.fft.fftfreq(N) * N; FX, FY = np.meshgrid(fx, fy)


def cloud(size, sx=1.0, sy=1.0):
    """Soft noise that repeats. size: waves over the tile."""
    f = np.sqrt((FX * sx) ** 2 + (FY * sy) ** 2); n = np.real(np.fft.ifft2(np.fft.fft2(rng.normal(size=(N, N))) * np.exp(-((f - size) / (size * .45)) ** 2))); return n / n.std()


step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
h = cloud(5) * .0030 + cloud(14) * .0008 + cloud(48) * .00032 + cloud(110) * .00016; press = .35 + .10 * cloud(6)
for a in (0.35, 1.25):      # a wooden tool was dragged over it
    d = cloud(9, 1.0 if a < 1 else .12, .12 if a < 1 else 1.0); h -= step(1.9, 3.0, d) * .0009
warp = cloud(6)
for i, (cx, cy, size, a) in enumerate(((.18, .22, .105, .5), (.62, .13, .095, 2.1), (.86, .47, .11, 1.1), (.40, .52, .10, -.4), (.13, .72, .10, 2.7), (.63, .78, .115, .2), (.90, .88, .08, 1.7))):
    dx, dy = (X - cx + .5) % 1 - .5, (Y - cy + .5) % 1 - .5; u, v = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a); r = np.hypot(u / .8, v / 1.15) / size
    w = np.hypot(u * 1.15, v * .85 + .012 * (i % 3)) + .006 * np.sin(np.arctan2(v, u) * 2 + i) + warp * .0050; inside = 1 - step(.72, 1.0, r)
    h += inside * (np.sin(w / .0165 * math.tau) * .00046 * (.55 + .45 * step(-1, 1, warp)) - .0022) + .0011 * np.exp(-((r - 1.04) / .12) ** 2); press = press * (1 - inside) + inside * (.78 + .08 * np.sin(w / .0165 * math.tau))
gx, gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * N / 2, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * N / 2; k = 2.6
save_webp(os.path.join(MODELS, "clay.webp"), np.dstack([.5 - gx * k / 2, .5 - gy * k / 2, np.clip(press, 0, 1)]), 82)
