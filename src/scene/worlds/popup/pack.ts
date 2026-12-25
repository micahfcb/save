/**
 * Loads what art/world/popup.py writes: folded card with its baked light. Every point carries
 *   aLight  x how much of the lamp reaches this sheet, y how open the place is, z how much light passes through, w a number of its strip
 *   aFold   xy the direction on the ground in which it lies down, z how late it stands up, w what moves it: above 0 people, below 0 air
 *   aSink   only "near": how far it goes down with each of the four tall things (see tall.ts), in parts of 32 m. Strings go up
 */
import { BufferAttribute, BufferGeometry } from "three";
import { asset, get } from "../../../asset.ts";
import type { V3 } from "../../../contract.ts";

type Info = { name: string; verts: number; tris: number; min: V3; max: V3; sinks?: boolean };
export type Cards = { shapes: Map<string, BufferGeometry>; /** Toward the lamp. */ key: V3; /** Half width and half depth of the pages with baked light. */ ground: [number, number]; /** Only with the things of a later round: the place of all cut edges in the prints. */ edge?: [number, number]; dispose(): void };

/** `popup-s`: the same world with a lighter stadium around the fence, for the low tier. `popup-snow` and `popup-night`: what hangs and stands around it in rounds 2 and 3. */
export async function loadCards(name: string): Promise<Cards> {
  const file = await get(asset(`models/world/${name}.bin`)), data = new Uint8Array(await new Response(file.body!.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()), long = new DataView(data.buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(data.subarray(4, 4 + long))) as { meshes: Info[]; key: V3; ground: [number, number]; edge?: [number, number] }, shapes = new Map<string, BufferGeometry>(); let at = 4 + long;
  /** Steps between numbers: first all low bytes, then all high bytes. The sign sits in the lowest bit. */
  const wide = (n: number) => { const out = new Uint16Array(n); for (let i = 0, v = 0; i < n; i++) { const z = data[at + i] | (data[at + n + i] << 8); v = (v + ((z >>> 1) ^ -(z & 1))) & 65535; out[i] = v; } at += n * 2; return out; };
  const into = (out: Uint8Array | Int8Array, k: number, shift: number) => { const n = out.length / 4; for (let i = 0, v = 0; i < n; i++) { v = (v + data[at + i]) & 255; out[i * 4 + k] = v - shift; } at += n; };
  for (const m of head.meshes) {
    const n = m.verts, g = new BufferGeometry(), place = new Float32Array(n * 3), uv = new Uint16Array(n * 2), normal = new Int8Array(n * 4), light = new Uint8Array(n * 4), fold = new Int8Array(n * 4);
    for (let k = 0; k < 3; k++) { const p = wide(n), s = (m.max[k] - m.min[k]) / 65535; for (let i = 0; i < n; i++) place[i * 3 + k] = m.min[k] + p[i] * s; }
    for (let k = 0; k < 2; k++) { const p = wide(n); for (let i = 0; i < n; i++) uv[i * 2 + k] = p[i]; }
    for (let k = 0; k < 3; k++) into(normal, k, 128); for (let k = 0; k < 4; k++) into(light, k, 0); for (let k = 0; k < 4; k++) into(fold, k, 128);
    if (m.sinks) { const sink = new Int8Array(n * 4); for (let k = 0; k < 4; k++) into(sink, k, 128); g.setAttribute("aSink", new BufferAttribute(sink, 4, true)); }
    g.setAttribute("position", new BufferAttribute(place, 3)); g.setAttribute("uv", new BufferAttribute(uv, 2, true)); g.setAttribute("normal", new BufferAttribute(normal, 4, true)); g.setAttribute("aLight", new BufferAttribute(light, 4, true)); g.setAttribute("aFold", new BufferAttribute(fold, 4, true));
    g.setIndex(new BufferAttribute(wide(m.tris * 3), 1)); g.computeBoundingSphere(); shapes.set(m.name, g);
  }
  return { shapes, key: head.key, ground: head.ground, edge: head.edge, dispose() { for (const g of shapes.values()) g.dispose(); shapes.clear(); } };
}
