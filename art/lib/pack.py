"""Writes light meshes in the format that src/scene/pack.ts reads, for worlds whose shapes need no bake."""
import json, os, struct, zlib
import numpy as np
from studio import MODELS, delta8, planes16, say


def write_pack(name, models):
    """models: (name, places, normals, uv, flags, triangles) for each. Points that no triangle uses are left out."""
    head, blob, sizes = {"meshes": []}, b"", {}
    for title, v, n, uv, fl, f in models:
        f = np.array(f); area = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1); f = f[area > 1e-7]
        used, f = np.unique(f, return_inverse=True); f = f.reshape(-1, 3); v, n, fl, uv = v[used], n[used], fl[used], uv[used]; lo, hi = v.min(0), np.maximum(v.max(0), v.min(0) + 1e-6)
        d = [planes16(np.round((v[:, k] - lo[k]) / (hi[k] - lo[k]) * 65535)) for k in range(3)] + [planes16(np.round(np.clip(uv[:, k], 0, 1) * 65535)) for k in range(2)] + [delta8(np.round(np.clip(n[:, k], -1, 1) * 127)) for k in range(3)]
        d += [delta8(np.round(np.clip(fl[:, k], 0, 1) * 255)) for k in range(4)] + [delta8(np.zeros(len(v)))] + [planes16(f.ravel())]
        head["meshes"].append({"name": title, "verts": len(v), "tris": len(f), "min": [round(float(x), 5) for x in lo], "max": [round(float(x), 5) for x in hi], "bones": []}); blob += b"".join(d); sizes[title] = len(f)
    h = json.dumps(head, separators=(",", ":")).encode(); h += b" " * (-len(h) % 4); path = os.path.join(MODELS, "world", name + ".bin"); os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "wb").write(zlib.compress(struct.pack("<I", len(h)) + h + blob, 9)); say("written", name, sizes, f"{os.path.getsize(path) // 1024} kB")
