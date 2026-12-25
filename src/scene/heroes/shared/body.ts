/** What the Word, the pitch and the robot share: files, faces, and the way to draw one of their own things with one draw call. Shapes: art/cast/stars.py. */
import { BufferAttribute, BufferGeometry, IcosahedronGeometry, Mesh, type ShaderMaterial, type Texture } from "three";
import type { PowerShot, Tier } from "../../../contract.ts";
import { loadClay } from "../../cast/clay.ts";
import type { Face } from "../../cast/looks.ts";
import { loadModels, type Model } from "../../cast/pack.ts";
import { MAX_BONES, type Mouth } from "../../cast/rig.ts";
import type { Clip, Pose, Skeleton } from "../../cast/skeleton.ts";
import { loadPicture } from "../../kit.ts";
import type { Moment } from "../types.ts";

export type Files = { model: Model; relief: Texture };
const files = new Map<string, Promise<Files>>();
export function loadBody(name: string): Promise<Files> {
  let f = files.get(name); if (f) return f;
  f = Promise.all([loadModels(name), loadPicture(`models/cast/${name}.webp`, "mid", false), loadClay()]).then(([m, relief]) => ({ model: m.get(name)!, relief })); files.set(name, f); f.catch(() => files.delete(name)); return f;
}

const face = (mouth: Mouth, lid: number, slant: number, pupil: number, brow = 0, worry = 0, mouth2?: Mouth): Face => ({ mouth, mouth2, lid, slant, pupil, brow, worry });
/** Their lids have the color of the slot `main`. The cast takes `skin`, and that is the gold of the star here. */
export const LID = `vLid = px(${MAX_BONES * 3 + 2}).rgb * .82; `;
/** They have four mouths: smile, grin, shout and wobble. */
export const FACES: Partial<Record<string, Face>> = {
  idle: face("smile", 0.08, 0.04, 0.58, 0.6, 2, "grin"), move: face("grin", 0.1, -0.04, 0.56, 0.3, -2), kick: face("shout", 0, -0.08, 0.44, 1.4, -4), throwBomb: face("shout", 0.06, -0.08, 0.5, 0.8, -4), grab: face("grin", 0.2, -0.18, 0.46, -0.6, -12), carry: face("grin", 0.12, -0.04, 0.52, 0.4, -4), spin: face("grin", 0, 0, 0.46, 1.6, 4, "shout"), toss: face("shout", 0, -0.06, 0.42, 0.8, -8),
  swapIn: face("shout", 0, 0, 0.56, 2, 0), catchAndSlam: face("grin", 0.18, -0.16, 0.44, -0.6, -12), cheer: face("shout", 0.3, 0.06, 0.58, 1.8, 6, "grin"), squashed: face("wobble", 0, 0.2, 0.3, 2.4, 22), turned: face("grin", 0.34, -0.42, 0.4, -1.2, -24), sorry: face("wobble", 0.2, 0.4, 0.6, 1, 20), carried: face("shout", 0, 0.3, 0.28, 1.6, 20, "wobble"), flying: face("shout", 0, 0.26, 0.24, 2, 20), dizzy: face("wobble", 0, 0, 0.5, 1, 10),
};

/** The same clip with another trunk: he leans less, so that the player can read his back. */
export const upright = (c: Clip, k: number, more: Pose = {}): Clip => ({ ...c, keys: c.keys.map(([t, p]) => [t, { ...p, ...(p.body && { body: [p.body[0] * k, p.body[1], p.body[2]] }), ...(p.head && { head: [p.head[0] * k, p.head[1], p.head[2]] }), ...more }] as const) });

/** Their arms are long. Flat on the ground they would reach across the street. */
export const FLAT: Pose = { "arms size": [1, 0.62, 1] };
/** Springs back over its goal and rests: 0 at the start, 1 at the end. */
export const boing = (t: number, dur: number) => { const k = Math.min(1, Math.max(0, t / dur)); return k >= 1 ? 1 : 1 - Math.cos(k * 7.5) * (1 - k) ** 2; };
export const scaleBone = (p: Float32Array, s: Skeleton, bone: string, x: number, y = x, z = x) => { const i = s.slot(bone, 6); if (i >= 0) { p[i] *= x; p[i + 1] *= y; p[i + 2] *= z; } };

/** Collects shapes of one thing. `kind`: which part of it, `n`: number of this piece. */
export class Kiln {
  private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private tag: number[] = []; private index: number[] = [];
  get points(): number { return this.pos.length / 3; }
  point(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: readonly number[], kind: number, n: number): number { this.pos.push(x, y, z); this.nor.push(nx, ny, nz); this.col.push(c[0], c[1], c[2]); this.tag.push(kind, n); return this.points - 1; }
  tri(a: number, b: number, c: number): void { this.index.push(a, b, c); }
  add(g: BufferGeometry, c: readonly number[], kind: number, n: number, at: readonly number[] = [0, 0, 0], size = 1): void {
    const p = g.getAttribute("position"), q = g.getAttribute("normal"), base = this.points; for (let i = 0; i < p.count; i++) this.point(p.getX(i) * size + at[0], p.getY(i) * size + at[1], p.getZ(i) * size + at[2], q.getX(i), q.getY(i), q.getZ(i), c, kind, n);
    const ix = g.index; if (ix) for (let i = 0; i < ix.count; i++) this.index.push(ix.getX(i) + base); else for (let i = 0; i < p.count; i++) this.index.push(base + i); g.dispose();
  }
  fire(): BufferGeometry {
    const g = new BufferGeometry(), set = (n: string, a: number[], k: number) => g.setAttribute(n, new BufferAttribute(new Float32Array(a), k)); set("position", this.pos, 3); set("normal", this.nor, 3); set("color", this.col, 3); set("aTag", this.tag, 2);
    set("uv", this.pos.flatMap((_, i, a) => (i % 3 ? [] : [a[i] * 0.4 + a[i + 2] * 0.23, a[i + 1] * 0.4 + a[i + 2] * 0.17])), 2); g.setIndex(this.index); return g;
  }
}
/** A small round drop. On low it has 20 faces, but its light is still soft. */
export function drop(tier: Tier): BufferGeometry { const g = new IcosahedronGeometry(1, tier === "low" ? 0 : 1), p = g.getAttribute("position"), n = g.getAttribute("normal"); for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); n.setXYZ(i, p.getX(i) / l, p.getY(i) / l, p.getZ(i) / l); } return g; }
/** Same formula as three's, so that colors in the shapes are linear like everywhere else. */
export const linear = (hex: string): number[] => [1, 3, 5].map((i) => { const x = parseInt(hex.slice(i, i + 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
export function thing(name: string, shape: BufferGeometry, material: ShaderMaterial): Mesh<BufferGeometry, ShaderMaterial> { material.vertexColors = true; const m = new Mesh(shape, material); m.name = name; m.frustumCulled = false; m.matrixAutoUpdate = false; return m; }
/** Where a place of his rest pose is in the world now. */
export function spot(m: Moment, bone: string, x: number, y: number, z: number, out: number[]): number[] {
  const b = m.bone(bone), w = m.place, a = b[0] * x + b[1] * y + b[2] * z + b[3], c = b[4] * x + b[5] * y + b[6] * z + b[7], d = b[8] * x + b[9] * y + b[10] * z + b[11];
  for (let i = 0; i < 3; i++) out[i] = w[i * 4] * a + w[i * 4 + 1] * c + w[i * 4 + 2] * d + w[i * 4 + 3]; return out;
}
/** The rules start a shot in the middle of the hero. The picture lets it come out of the right place, and brings both together while it flies. */
export class Muzzle {
  private known: { id: number; off: number[] }[] = []; private readonly out = [0, 0, 0];
  /** from: the place that it leaves, asked once for each shot. Gives where the shot is drawn. */
  at(s: PowerShot, seconds: number, from: (out: number[]) => boolean): number[] {
    let k = this.known.find((x) => x.id === s.id); if (!k) { k = { id: s.id, off: [0, 0, 0] }; if (from(k.off)) for (let i = 0; i < 3; i++) k.off[i] -= s.pos[i]; else k.off.fill(0); this.known.push(k); if (this.known.length > 6) this.known.shift(); }
    const x = Math.min(1, s.t / seconds), left = (1 - x) * (1 - x) * (1 + 2 * x); for (let i = 0; i < 3; i++) this.out[i] = s.pos[i] + k.off[i] * left; return this.out;
  }
}
/** Straight ahead a shot would be hidden behind his own back. It is drawn so high that it shows over his head, and comes down on the way. uHead: top of his head, and 1 when he is there. */
export const OVER = /* glsl */ `
uniform vec4 uHead;
float overHead(vec3 c, float r) {
  vec2 a = uHead.xz - cameraPosition.xz, b = c.xz - cameraPosition.xz; float da = length(a), db = dot(b, a) / da, beside = abs(a.x * b.y - a.y * b.x) / da;
  return mix(c.y, max(c.y, cameraPosition.y + (uHead.y - cameraPosition.y) * db / da + r * .45), uHead.w * smoothstep(0., .8, db - da) * (1. - smoothstep(.7 + r * .5, 1.3 + r, beside)));
}`;
/** Poses hold for a twelfth of a second. */
export const step12 = (t: number) => Math.floor(t * 12 + 1e-4) / 12;
