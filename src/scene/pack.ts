/**
 * Loads the files that the studio scripts write (art/lib/studio.py): one `.bin` with light meshes, one picture with colour
 * and gloss, one with relief. Every point carries four flags in `aFlag`: x metal, y glow, z glass, w free.
 */
import { BufferAttribute, BufferGeometry, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, Texture } from "three";
import { asset, get } from "../asset.ts";
import type { Tier } from "../contract.ts";

/** A bone lies at `pos` in the space of the whole model. `rot` is w, x, y, z. */
export type BoneInfo = { name: string; pos: number[]; rot: number[]; parent: string | null };
type MeshInfo = { name: string; verts: number; tris: number; min: number[]; max: number[]; bones: BoneInfo[] };
export type Model = { geometry: BufferGeometry; bones: BoneInfo[] };
export type Pack = { models: Map<string, Model>; geometry(name: string): BufferGeometry; dispose(): void };

/** `path` below public/, without its ending: "models/world/town". */
export async function loadPack(path: string): Promise<Pack> {
  const file = await get(asset(`${path}.bin`)), data = await new Response(file.body!.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer(), models = readMeshes(data);
  return {
    models,
    geometry(name) { const m = models.get(name); if (!m) throw new Error(`${path} has no model ${name}`); return m.geometry; },
    dispose() { for (const m of models.values()) m.geometry.dispose(); models.clear(); },
  };
}

/** A picture below public/. Its alpha is data (gloss, height), never transparency. The caller disposes it. */
export async function loadPicture(path: string, tier: Tier, color: boolean): Promise<Texture> {
  const image = await createImageBitmap(await (await get(asset(path))).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const t = new Texture(image);
  t.flipY = false; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.anisotropy = tier === "high" ? 8 : tier === "mid" ? 4 : 2; if (color) t.colorSpace = SRGBColorSpace; t.needsUpdate = true;
  return t;
}

function readMeshes(data: ArrayBuffer): Map<string, Model> {
  const headLength = new DataView(data).getUint32(0, true), bytes = new Uint8Array(data), models = new Map<string, Model>();
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + headLength))) as { meshes: MeshInfo[] };
  let at = 4 + headLength;
  /** Steps between numbers, low bytes first, then high bytes. The sign sits in the lowest bit. */
  const wide = (n: number) => {
    const out = new Uint16Array(n);
    for (let i = 0, v = 0; i < n; i++) { const z = bytes[at + i] | (bytes[at + n + i] << 8); v = (v + ((z >>> 1) ^ -(z & 1))) & 65535; out[i] = v; }
    at += n * 2; return out;
  };
  const narrow = (n: number) => { const out = new Uint8Array(n); for (let i = 0, v = 0; i < n; i++) { v = (v + bytes[at + i]) & 255; out[i] = v; } at += n; return out; };
  for (const m of head.meshes) {
    const n = m.verts, g = new BufferGeometry(), position = new Float32Array(n * 3), uv = new Float32Array(n * 2), normal = new Int8Array(n * 4), flags = new Uint8Array(n * 4);
    for (let k = 0; k < 3; k++) { const p = wide(n), s = (m.max[k] - m.min[k]) / 65535; for (let i = 0; i < n; i++) position[i * 3 + k] = m.min[k] + p[i] * s; }
    for (let k = 0; k < 2; k++) { const p = wide(n); for (let i = 0; i < n; i++) uv[i * 2 + k] = p[i] / 65535; }
    for (let k = 0; k < 3; k++) { const p = narrow(n); for (let i = 0; i < n; i++) normal[i * 4 + k] = p[i]; }
    for (let k = 0; k < 4; k++) { const p = narrow(n); for (let i = 0; i < n; i++) flags[i * 4 + k] = p[i]; }
    const bone = narrow(n);
    g.setAttribute("position", new BufferAttribute(position, 3)); g.setAttribute("normal", new BufferAttribute(normal, 4, true));
    g.setAttribute("uv", new BufferAttribute(uv, 2)); g.setAttribute("aFlag", new BufferAttribute(flags, 4, true));
    if (m.bones.length) {
      const index = new Uint8Array(n * 4), weight = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) { index[i * 4] = bone[i]; weight[i * 4] = 255; }
      g.setAttribute("skinIndex", new BufferAttribute(index, 4)); g.setAttribute("skinWeight", new BufferAttribute(weight, 4, true));
    }
    g.setIndex(new BufferAttribute(wide(m.tris * 3), 1)); g.computeBoundingBox(); g.computeBoundingSphere();
    models.set(m.name, { geometry: g, bones: m.bones });
  }
  return models;
}
