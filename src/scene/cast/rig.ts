/**
 * Draws every clay figure. All poses lie in one small float picture: one row per figure, with its bones, its colors and its
 * face. So all copies of a model are one draw call, and each copy still has its own pose, colors, eyes and mouth.
 *
 * Row: 32 bones (3 texels each), 16 colors, 16 colors it changes into, 3 texels for face and switches.
 */
import { BufferAttribute, Color, DataTexture, DynamicDrawUsage, FloatType, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NearestFilter, RGBAFormat, ShaderMaterial, type BufferGeometry, type Texture } from "three";
import { clay } from "./clay.ts";
import type { Model } from "./pack.ts";

export const MAX_BONES = 32, COLORS = 16;
const PAL = MAX_BONES * 3, PAL2 = PAL + COLORS, FACE = PAL2 + COLORS, WIDE = FACE + 4;

/** Color slots, in the order of art/cast/lib/parts.py. */
export const SLOTS = ["skin", "hair", "main", "trim", "second", "third", "shoe", "white", "dark", "mouth", "tongue", "eye", "metal", "accent", "cape", "lining"] as const;
export type Slot = (typeof SLOTS)[number];
export type Colors = Partial<Record<Slot, string>>;
/** Parts that can be hidden, with the numbers of parts.py. */
export const PART = { mask: 1, cape: 2, crack: 3, lookA: 4, lookB: 5, lookC: 6, prop: 7, smile: 8, grin: 9, oh: 10, shout: 11, grit: 12, wobble: 13, sad: 14 } as const;
export type Mouth = "smile" | "grin" | "oh" | "shout" | "grit" | "wobble" | "sad";

const HEAD = /* glsl */ `
precision highp sampler2D;
attribute vec4 aBones, aPart, iA, iB, iC; attribute float iRow; uniform sampler2D uPose;
varying vec4 vEye, vLook, vMood; varying vec3 vLid;
vec4 px(int x) { return texelFetch(uPose, ivec2(x, int(iRow + .5)), 0); }`;
/** Hair is the slot 1. It shines less than the other clay, or it looks like plastic. */
const MAIN = /* glsl */ `
  vec4 look1 = px(${FACE}), look2 = px(${FACE + 1}), more = px(${FACE + 2});
  bool shown = aPart.y < .5 || mod(floor(look2.w / exp2(aPart.y)), 2.) > .5;
  int a = int(aBones.x) * 3; vec4 r0 = px(a), r1 = px(a + 1), r2 = px(a + 2);
  if (aBones.z > 0.) { int b = int(aBones.y) * 3; float w = aBones.z / 255.; r0 = mix(r0, px(b), w); r1 = mix(r1, px(b + 1), w); r2 = mix(r2, px(b + 2), w); }
  vec4 q = vec4(position, 1.);
  //SHAPE
  q = vec4(dot(r0, q), dot(r1, q), dot(r2, q), 1.);
  vec3 qn = vec3(dot(r0.xyz, normal), dot(r1.xyz, normal), dot(r2.xyz, normal));
  p = vec3(dot(iA, q), dot(iB, q), dot(iC, q)); n = normalize(vec3(dot(iA.xyz, qn), dot(iB.xyz, qn), dot(iC.xyz, qn)));
  if (!shown) p = vec3(iA.w, iB.w, iC.w);
  // more.x above 0: the next colors reach from the feet up to this height. Below 0: from the head down to it.
  bool wiped = more.x > 0. ? position.y < more.x : more.x < 0. && position.y > -more.x;
  tint = px((wiped ? ${PAL2} : ${PAL}) + int(aPart.x)).rgb; gloss = aBones.w / 255. * (abs(aPart.x - 1.) < .5 ? .62 : 1.); glow = more.y;
  tint = mix(tint, vec3(1.), more.z);
  vEye = vec4(uv, sign(position.x), abs(aPart.x - 11.) < .5 ? 1. : 0.); vLook = look1; vLid = px(${PAL}).rgb * .82; vMood = vec4(look2.xyz, more.w);`;
const FHEAD = /* glsl */ `varying vec4 vEye, vLook, vMood; varying vec3 vLid; uniform vec3 uIris;`;
/** Eyes. The lid has the color of the skin slot. Pupil, iris, a painted light, and the lid. vLook: x, y of the pupil, lid 0 open to 1 shut (below 0 the lower lid smiles), slant. vMood: size of the pupil, dizzy, darkness of the lid. */
const EYES = /* glsl */ `
  if (vEye.w > .5) {
    vec2 e = vEye.xy * 2. - 1., d = (e - vLook.xy) * vec2(1., .86); float r = length(d), big = vMood.x, aa = fwidth(r) + .01;
    vec3 ball = vTint * (1. - .22 * smoothstep(.55, 1.05, length(e)));
    vec3 iris = uIris * (.6 + .9 * clamp(-d.y / big, 0., 1.));
    vec3 c = mix(iris, ball, smoothstep(big - aa, big + aa, r)); c = mix(vec3(.012, .008, .014), c, smoothstep(big * .68 - aa, big * .68 + aa, r));
    float turns = sin(atan(d.y, d.x) + r * 13. - uTime * 7.); c = mix(c, mix(ball, vec3(.03, .015, .04), smoothstep(-.1, .15, turns) * (1. - smoothstep(.82, .92, r))), vMood.y);
    c += (1. - vMood.y) * 1.1 * (1. - smoothstep(.0, aa * 1.5, length(d - vec2(.17, .24) * (big / .5)) - big * .26));
    float edge = 1.06 - 2.12 * max(vLook.z, 0.) + vLook.w * e.x * vEye.z * -1., low = -1.06 - 1.5 * min(vLook.z, 0.) - e.x * e.x * .25, ab = fwidth(e.y) + .015;
    c *= mix(.45, 1., smoothstep(0., .34, edge - e.y));
    float lid = max(smoothstep(edge - ab, edge + ab, e.y), 1. - smoothstep(low - ab, low + ab, e.y));
    float line = 1. - smoothstep(.03, .10, min(abs(e.y - edge), abs(e.y - low)));
    base = mix(c, vLid * (1. - .45 * line), lid); gloss = mix(1., .3, lid);
  }`;

/** The crack of a hero in danger, on his back, where the player sees him: a crooked dark gap with a light broken edge, from the shoulder down. It belongs to the clay, so it bends with the pose. */
const BACK = {
  head: "varying vec4 vBack;", main: `vBack = vec4(position, mod(floor(look2.w / ${2 ** PART.crack}.), 2.) * step(normal.z, .35));`,
  color: /* glsl */ `if (vBack.w > .5 && vBack.z < 0.) {
    float y = vBack.y, bend = abs(fract(y * 3.6) - .5) * 4. - 1., d = abs(vBack.x - .02 - (y - .85) * .30 - bend * .055), wide = .026 * smoothstep(.42, .70, y) * (1. - smoothstep(1.02, 1.12, y)), aa = fwidth(vBack.x) + .002;
    if (wide > .002) { base = mix(base, base * .5 + vec3(.55, .48, .38), 1. - smoothstep(wide * 1.7 - aa, wide * 1.7 + aa, d)); base = mix(base, vec3(.03, .012, .03), 1. - smoothstep(wide - aa, wide + aa, d)); }
  }`,
};

export function clayFigures(pose: Texture, relief: Texture, options: { rim?: number; /** Draws the crack on the back too. */ backCrack?: boolean; iris?: string; /** Changes the point `q` before the bones do. */ shape?: string; vertexHead?: string; /** Added after the shared code. */ vertexMain?: string; fragmentHead?: string; fragmentColor?: string; /** Draws only how far away it is. */ depthOnly?: boolean; fragmentEnd?: string; transparent?: boolean; uniforms?: Record<string, { value: unknown }> } = {}): ShaderMaterial {
  const m = clay({
    relief, grain: "uv", grainScale: 3.7, grainDepth: 0.8, rim: options.rim ?? 0.8, defines: { RIG: 1 },
    uniforms: { uPose: { value: pose }, uIris: { value: new Color(options.iris ?? "#6b3a1c") }, ...options.uniforms },
    vertexHead: HEAD + (options.backCrack ? BACK.head : "") + (options.vertexHead ?? ""), vertexMain: MAIN.replace("//SHAPE", options.shape ?? "") + (options.backCrack ? BACK.main : "") + (options.vertexMain ?? ""), fragmentHead: FHEAD + (options.backCrack ? BACK.head : "") + (options.fragmentHead ?? ""), fragmentSurface: "tilt *= 1. - vEye.w; shade = mix(shade, 1., vEye.w); grain = mix(grain, vec4(.5), vEye.w);",
    fragmentColor: EYES + (options.backCrack ? BACK.color : "") + (options.fragmentColor ?? ""), fragmentEnd: options.fragmentEnd,
  });
  m.transparent = options.transparent ?? false; m.colorWrite = !options.depthOnly; return m;
}

/** The rows. A figure takes one and keeps it. */
export class PosePicture {
  readonly data: Float32Array<ArrayBuffer>; readonly texture: DataTexture; readonly rows: number;
  private free: number[] = [];
  constructor(rows: number) {
    this.rows = rows; this.data = new Float32Array(WIDE * rows * 4);
    this.texture = new DataTexture(this.data, WIDE, rows, RGBAFormat, FloatType); this.texture.minFilter = this.texture.magFilter = NearestFilter; this.texture.needsUpdate = true;
    for (let i = rows - 1; i >= 0; i--) this.free.push(i);
  }
  take(): number { const r = this.free.pop(); if (r === undefined) throw new Error("no free row for a figure"); return r; }
  give(row: number): void { this.free.push(row); }
  /** Where the bones of a row start. */
  bones(row: number): number { return row * WIDE * 4; }
  colors(row: number, colors: Float32Array, next = false): void { this.data.set(colors, (row * WIDE + (next ? PAL2 : PAL)) * 4); }
  face(row: number, lookX: number, lookY: number, lid: number, slant: number, pupil: number, dizzy: number, parts: number): void {
    const d = this.data, i = (row * WIDE + FACE) * 4;
    d[i] = lookX; d[i + 1] = lookY; d[i + 2] = lid; d[i + 3] = slant; d[i + 4] = pupil; d[i + 5] = dizzy; d[i + 7] = parts;
  }
  /** wipe: height that the next colors have reached, from below, or as a negative number from above. glow: light from inside. flash: 0 to 1 toward white. */
  extra(row: number, wipe: number, glow: number, flash: number): void { const d = this.data, i = (row * WIDE + FACE + 2) * 4; d[i] = wipe; d[i + 1] = glow; d[i + 2] = flash; }
}

/** One model with many copies. Fill it anew in every frame: `clear`, `add`, `done`. */
export class Copies {
  readonly mesh: Mesh; private geometry = new InstancedBufferGeometry(); private n = 0; private a: InstancedBufferAttribute; private b: InstancedBufferAttribute; private c: InstancedBufferAttribute; private row: InstancedBufferAttribute;
  readonly triangles: number;
  constructor(shape: BufferGeometry, material: ShaderMaterial, most: number) {
    for (const k in shape.attributes) this.geometry.setAttribute(k, shape.attributes[k] as BufferAttribute);
    this.geometry.setIndex(shape.index); this.triangles = shape.index!.count / 3;
    const at = (size: number) => { const x = new InstancedBufferAttribute(new Float32Array(most * size), size); x.setUsage(DynamicDrawUsage); return x; };
    this.geometry.setAttribute("iA", this.a = at(4)); this.geometry.setAttribute("iB", this.b = at(4)); this.geometry.setAttribute("iC", this.c = at(4)); this.geometry.setAttribute("iRow", this.row = at(1));
    this.geometry.instanceCount = 0; this.mesh = new Mesh(this.geometry, material); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
  }
  clear(): void { this.n = 0; }
  /** m: 12 numbers, three rows of the place in the world. */
  add(row: number, m: Float32Array): void {
    const i = this.n++ * 4, a = this.a.array, b = this.b.array, c = this.c.array;
    for (let k = 0; k < 4; k++) { a[i + k] = m[k]; b[i + k] = m[4 + k]; c[i + k] = m[8 + k]; }
    this.row.array[this.n - 1] = row;
  }
  done(): void { this.geometry.instanceCount = this.n; this.mesh.visible = this.n > 0; this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = this.row.needsUpdate = true; }
  /** For the hidden frame before play: draws one copy, however small. */
  get count(): number { return this.n; }
  dispose(): void { this.geometry.dispose(); }
}

/** A model near and far, sharing one material. */
export class Troop {
  readonly root = new Group(); readonly near: Copies; readonly far: Copies; readonly model: Model;
  constructor(model: Model, material: ShaderMaterial, most: number) { this.model = model; this.near = new Copies(model.near, material, most); this.far = new Copies(model.far, material, most); this.root.add(this.near.mesh, this.far.mesh); }
  clear(): void { this.near.clear(); this.far.clear(); }
  done(): void { this.near.done(); this.far.done(); }
}

const tmp = new Color();
/** Colors for one row, linear. */
export function paint(colors: Colors, toward?: { color: string; amount: number }): Float32Array {
  const out = new Float32Array(COLORS * 4), goal = toward && new Color(toward.color);
  SLOTS.forEach((s, i) => { tmp.set(colors[s] ?? "#ff00ff"); if (goal && s !== "eye" && s !== "white") tmp.lerp(goal, toward!.amount); out[i * 4] = tmp.r; out[i * 4 + 1] = tmp.g; out[i * 4 + 2] = tmp.b; out[i * 4 + 3] = 1; });
  return out;
}
