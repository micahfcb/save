/**
 * Loads the clay models that art/cast writes: public/models/cast/<name>.bin (shapes, near and far) and <name>.webp
 * (red and green tilt the surface, blue is the soft shade of corners).
 */
import { BufferAttribute, BufferGeometry, DataTexture } from "three";
import { asset, get } from "../../asset.ts";

/** `pos`: the joint in the rest pose, in metres. `parent`: number of the bone above it, or -1. */
export type Bone = { name: string; pos: [number, number, number]; parent: number };
export type Model = { name: string; bones: Bone[]; near: BufferGeometry; far: BufferGeometry };
type MeshInfo = { verts: number; tris: number; min: number[]; max: number[] };

export async function loadModels(name: string): Promise<Map<string, Model>> {
  const file = await get(asset(`models/cast/${name}.bin`));
  const bytes = new Uint8Array(await new Response(file.body!.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
  const headLength = new DataView(bytes.buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + headLength))) as { models: { name: string; bones: Bone[]; meshes: MeshInfo[] }[] };
  let at = 4 + headLength;
  // Numbers are stored as steps from one to the next. Wide ones: low bytes first, then high bytes, with the sign in the lowest bit.
  const wide = (n: number): Uint16Array<ArrayBuffer> => {
    const out = new Uint16Array(n);
    for (let i = 0, v = 0; i < n; i++) { const z = bytes[at + i] | (bytes[at + n + i] << 8); v = (v + ((z >>> 1) ^ -(z & 1))) & 65535; out[i] = v; }
    at += n * 2; return out;
  };
  const narrow = (n: number) => { const out = new Uint8Array(n); for (let i = 0, v = 0; i < n; i++) { v = (v + bytes[at + i]) & 255; out[i] = v; } at += n; return out; };
  const woven = (n: number, k: number, size: number) => { const out = new Uint8Array(n * size); for (let c = 0; c < k; c++) { const p = narrow(n); for (let i = 0; i < n; i++) out[i * size + c] = p[i]; } return out; };
  const read = (m: MeshInfo): BufferGeometry => {
    const n = m.verts, g = new BufferGeometry(), position = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    for (let c = 0; c < 3; c++) { const p = wide(n), s = (m.max[c] - m.min[c]) / 65535; for (let i = 0; i < n; i++) position[i * 3 + c] = m.min[c] + p[i] * s; }
    for (let c = 0; c < 2; c++) { const p = wide(n); for (let i = 0; i < n; i++) uv[i * 2 + c] = p[i] / 65535; }
    g.setAttribute("position", new BufferAttribute(position, 3)); g.setAttribute("uv", new BufferAttribute(uv, 2));
    g.setAttribute("normal", new BufferAttribute(new Int8Array(woven(n, 3, 4).buffer), 4, true));
    // aPart: color slot, group. aBones: bone a, bone b, weight of b, gloss.
    const slot = narrow(n), group = narrow(n), part = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { part[i * 4] = slot[i]; part[i * 4 + 1] = group[i]; }
    g.setAttribute("aPart", new BufferAttribute(part, 4)); g.setAttribute("aBones", new BufferAttribute(woven(n, 4, 4), 4));
    g.setIndex(new BufferAttribute(wide(m.tris * 3), 1));
    return g;
  };
  return new Map(head.models.map((m) => [m.name, { name: m.name, bones: m.bones, near: read(m.meshes[0]), far: read(m.meshes[1]) }]));
}

/** Stands in for a model that comes later: one triangle without size, with the same attributes, so the same shader is ready for the real one. */
export function emptyModel(): { shape: BufferGeometry; relief: DataTexture } {
  const shape = new BufferGeometry(), relief = new DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); relief.needsUpdate = true;
  shape.setAttribute("position", new BufferAttribute(new Float32Array(9), 3)); shape.setAttribute("uv", new BufferAttribute(new Float32Array(6), 2)); shape.setAttribute("normal", new BufferAttribute(new Int8Array(12), 4, true));
  shape.setAttribute("aPart", new BufferAttribute(new Uint8Array(12), 4)); shape.setAttribute("aBones", new BufferAttribute(new Uint8Array(12), 4)); shape.setIndex(new BufferAttribute(new Uint16Array([0, 1, 2]), 1));
  return { shape, relief };
}
