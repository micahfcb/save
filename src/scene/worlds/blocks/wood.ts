/**
 * Painted wooden blocks: their shapes and their one material. Everything in Block Town is made of them: the houses, the little towers, the boss, the hero and the wall of his power.
 *   const on = new Woodshop(); on.at(matrix).block(1.6, 0.95, 1.6, { color: "#2fae9f", bone: 0 }); const mesh = new Mesh(on.done(), wood({ bones: 5 }));
 * Every edge is planed off a little. There the paint is worn away and the wood shows.
 */
import { BufferAttribute, BufferGeometry, Color, Matrix3, Matrix4, ShaderMaterial, ShapeUtils, Vector2, Vector3, type IUniform } from "three";
import { look, SHADE } from "../../kit.ts";

/** PAINT: thick glossy paint. BARE: oiled wood. IRON. LIGHT shines by itself. GUM: rubber. */
export const PAINT = 0, BARE = 1, IRON = 2, LIGHT = 3, GUM = 4;
/** What is printed on the large faces of a block. FACE is drawn by the uniforms of the boss (`face.ts`). */
export const DECAL = { none: 0, ring: 1, star: 2, plane: 3, ball: 4, target: 5, moon: 6, glue: 7, window: 8, face: 9 } as const;
export type Paint = { color: string; is?: number; decal?: number; /** On which faces of a block: bits 1 front +z, 2 back, 4 right +x, 8 left, 16 top. All sides when it is not given. */ on?: number; bone?: number; /** How much of the paint is rubbed off, 0 to 1. */ worn?: number };
type P = [number, number, number];

export class Woodshop {
  private p: number[] = []; private n: number[] = []; private m: number[] = []; private c: number[] = []; private k: number[] = []; private index: number[] = [];
  private to = new Matrix4(); private turn = new Matrix3(); private count = 0; private v = new Vector3(); private seed = 0;
  /** The next shapes stand there. */
  at(to: Matrix4): this { this.to.copy(to); this.turn.getNormalMatrix(to); this.seed = (this.seed * 7 + 3.7) % 31; return this; }
  private dot(p: P, n: P, m: readonly number[], c: Color, o: Paint, decal = 0): number {
    this.v.set(...p).applyMatrix4(this.to); this.p.push(this.v.x, this.v.y, this.v.z); this.v.set(...n).applyMatrix3(this.turn).normalize(); this.n.push(this.v.x, this.v.y, this.v.z);
    this.m.push(m[0], m[1], m[2], m[3]); this.c.push(c.r, c.g, c.b, this.seed + 32 * Math.round((o.worn ?? 0.4) * 10)); this.k.push(o.is ?? PAINT, decal, o.bone ?? 0); return this.count++;
  }
  private quad(a: number, b: number, c: number, d: number): void { this.index.push(a, b, c, a, c, d); }
  /** A block with its middle at the place. `edge`: so much is planed off. Its grain runs along the longest side. */
  block(w: number, h: number, d: number, o: Paint, edge = 0.05): this {
    const half = [w / 2, h / 2, d / 2], c = new Color(o.color), long = half.indexOf(Math.max(...half)), corner = new Map<string, number>(), e = Math.min(edge, ...half.map((x) => x * 0.6));
    for (const a of [0, 1, 2]) for (const s of [1, -1]) {
      // On each face the grain lies along u.
      const u = (a + 1) % 3 === long ? long : (a + 2) % 3 === long ? long : a === 1 ? 0 : a === 0 ? 2 : 0, v = 3 - a - u, n: P = [0, 0, 0]; n[a] = s;
      // A picture stands upright: its axes are right and up, seen from outside.
      const bit = a === 2 ? (s > 0 ? 1 : 2) : a === 0 ? (s > 0 ? 4 : 8) : s > 0 ? 16 : 0, shows = o.decal && bit & (o.on ?? 15) ? o.decal : 0, right = a === 2 ? 0 : a === 0 ? 2 : 0, up = a === 1 ? 2 : 1, flip = a === 2 ? s : a === 0 ? -s : 1, i: number[] = [];
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p: P = [0, 0, 0]; p[a] = s * half[a]; p[right] = x * (half[right] - e); p[up] = y * (half[up] - e); const m = shows ? [p[right] * flip, p[up] * (a === 1 ? -1 : 1), half[right] - e, half[up] - e] : [p[u], p[v], half[u] - e, half[v] - e]; const at = this.dot(p, n, m, c, o, shows); i.push(at);
        corner.set(`${a}${s}|${[0, 1, 2].map((q) => (q === a ? s : Math.sign(p[q]))).join()}`, at);
      }
      if ((a === 1 ? -1 : a === 0 ? -1 : 1) * s > 0) this.quad(i[0], i[1], i[2], i[3]); else this.quad(i[3], i[2], i[1], i[0]);
    }
    // The planed edges and corners join the faces: they take the corners again, with an edge of 0.
    const rim = new Map<string, number>(), get = (a: number, s: P) => { const key = `${a}${s[a]}|${s.join()}`; let q = rim.get(key); if (q === undefined) { const from = corner.get(key)!; this.p.push(...this.p.slice(from * 3, from * 3 + 3)); this.n.push(...this.n.slice(from * 3, from * 3 + 3)); const m = this.m.slice(from * 4, from * 4 + 4); this.m.push(m[0], m[1], -1, 0); this.c.push(...this.c.slice(from * 4, from * 4 + 4)); this.k.push(o.is ?? PAINT, 0, o.bone ?? 0); q = this.count++; rim.set(key, q); } return q; };
    for (const a of [0, 1, 2]) { const b = (a + 1) % 3, q = 3 - a - b; for (const s of [1, -1]) for (const t of [1, -1]) { const lo: P = [0, 0, 0], hi: P = [0, 0, 0]; lo[a] = hi[a] = s; lo[b] = hi[b] = t; lo[q] = -1; hi[q] = 1; const i = [get(a, lo), get(b, lo), get(b, hi), get(a, hi)]; if (s * t > 0) this.quad(i[0], i[1], i[2], i[3]); else this.quad(i[3], i[2], i[1], i[0]); } }
    for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) { const s: P = [x, y, z], i = [get(0, s), get(1, s), get(2, s)]; if (x * y * z > 0) this.index.push(i[0], i[1], i[2]); else this.index.push(i[2], i[1], i[0]); }
    return this;
  }
  /**
   * An outline, sawn out of a board. The points go round against the clock, seen from the front (+z); `soft`: they are one round line, else each corner is sharp. Its middle lies at z 0.
   * `lies`: it lies on its back, so the front looks up.
   */
  sawn(points: readonly (readonly [number, number])[], deep: number, o: Paint, soft: boolean | ((i: number) => boolean) = false, edge = 0.05): this {
    const c = new Color(o.color), n = points.length, is = typeof soft === "function" ? soft : () => soft as boolean, side = points.map((p, i): [number, number] => { const q = points[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; });
    const out = points.map((_, i): [number, number] => { const a = side[(i + n - 1) % n], b = side[i], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1, k = 1 / Math.max(0.5, (x * a[0] + y * a[1]) / l); return [x / l * k, y / l * k]; });
    const move = (by: number): P[] => points.map((p, i) => [p[0] - out[i][0] * by, p[1] - out[i][1] * by, 0]), z = deep / 2; let way = 0; const far = points.map((p, i) => { const q = points[(i + n - 1) % n]; way += i ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 0; return way; });
    for (const s of [1, -1]) {
      const rim = move(edge), deepIn = move(edge + 0.13), a = rim.map((p) => this.dot([p[0], p[1], s * z], [0, 0, s], [p[0], p[1], -1, 0], c, o)), b = deepIn.map((p) => this.dot([p[0], p[1], s * z], [0, 0, s], [p[0], p[1], -1, 0.13], c, o));
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (s > 0) this.quad(a[i], a[j], b[j], b[i]); else this.quad(b[i], b[j], a[j], a[i]); }
      for (const [i, j, k] of ShapeUtils.triangulateShape(deepIn.map((p) => new Vector2(p[0], p[1])), [])) if (s > 0) this.index.push(b[i], b[j], b[k]); else this.index.push(b[k], b[j], b[i]);
      // The planed edge.
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, f = (q: number): P => (is(q) ? [out[q][0], out[q][1], 0] : [side[i][0], side[i][1], 0]), m = (q: number, d: number) => [q === j && !j ? far[i] + 1 : far[q], s * z, -1, d]; const t = [this.dot([rim[i][0], rim[i][1], s * z], [0, 0, s], m(i, 0), c, o), this.dot([rim[j][0], rim[j][1], s * z], [0, 0, s], m(j, 0), c, o), this.dot([points[j][0], points[j][1], s * (z - edge)], f(j), m(j, 0), c, o), this.dot([points[i][0], points[i][1], s * (z - edge)], f(i), m(i, 0), c, o)]; if (s > 0) this.quad(t[3], t[2], t[1], t[0]); else this.quad(t[0], t[1], t[2], t[3]); }
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, f = (q: number): P => (is(q) ? [out[q][0], out[q][1], 0] : [side[i][0], side[i][1], 0]), end = j ? far[j] : far[i] + Math.hypot(points[0][0] - points[i][0], points[0][1] - points[i][1]), h = z - edge, i4: number[] = [];
      for (const [q, w, y] of [[i, far[i], -h], [j, end, -h], [j, end, h], [i, far[i], h]] as const) i4.push(this.dot([points[q][0], points[q][1], y], f(q), [y, w, h, is(i) && is(j) ? 99 : 99], c, o)); this.quad(i4[0], i4[1], i4[2], i4[3]);
    }
    return this;
  }
  /** A round stick or a disc, upright. */
  round(r: number, h: number, o: Paint, sides = 20, edge = 0.05): this { const was = this.to.clone(); this.at(was.clone().multiply(new Matrix4().makeRotationX(-Math.PI / 2))); this.sawn(Array.from({ length: sides }, (_, i): [number, number] => [Math.cos(i / sides * 6.2832) * r, Math.sin(i / sides * 6.2832) * r]), h, o, true, edge); return this.at(was); }
  /** A turned ball, or a flat one. */
  ball(rx: number, ry: number, rz: number, o: Paint, sides = 14): this {
    const c = new Color(o.color), rows = Math.max(4, Math.round(sides * 0.6)), first = this.count;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= sides; i++) { const a = i / sides * 6.2832, b = (j / rows - 0.5) * Math.PI, x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b); this.dot([x * rx, y * ry, z * rz], [x / rx, y / ry, z / rz], [y * ry, a * rx, 99, 99], c, o); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) { const a = first + j * (sides + 1) + i; this.quad(a, a + sides + 1, a + sides + 2, a + 1); }
    return this;
  }
  done(): BufferGeometry {
    const g = new BufferGeometry(), set = (name: string, data: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
    set("position", this.p, 3); set("normal", this.n, 3); set("aMeter", this.m, 4); set("aTint", this.c, 4); set("aKind", this.k, 3); g.setIndex(this.index); return g;
  }
}
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);

export const NOISE = /* glsl */ `
float woodHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float woodNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(woodHash(i), woodHash(i + vec2(1., 0.)), f.x), mix(woodHash(i + vec2(0., 1.)), woodHash(i + 1.), f.x), f.y); }`;
/** Bare wood: long rings that bend round a knot. m: meters, x along the grain. */
export const GRAIN = /* glsl */ `
vec3 grainAt(vec2 m, float seed, vec3 dyed) {
  vec2 q = m + seed * vec2(3.1, 1.7); q.y += .10 * sin(q.x * 1.6 + seed) + .06 * woodNoise(q * vec2(1.2, 2.));
  float ring = q.y * 9. + 1.6 * woodNoise(q * vec2(.7, 2.4)), wide = clamp(fwidth(ring) * 1.2, 0., 1.), line = mix(smoothstep(.05, .55, abs(fract(ring) - .5) * 2.), .62, wide), fine = woodNoise(q * vec2(4., 60.));
  return dyed * mix(vec3(.66, .54, .42), vec3(1.04), line) * (.90 + .16 * mix(fine, .5, clamp(fwidth(q.y) * 60., 0., 1.)));
}`;
/** Signed distances of what is printed on the blocks. p from -1 to 1. */
export const PRINT = /* glsl */ `
float starAt(vec2 p, float r) { const float a = .628318; float h = mod(atan(p.x, p.y) + a, 2. * a) - a; vec2 q = length(p) * vec2(cos(h), abs(sin(h))) - r * vec2(cos(a) * 0. + 1., 0.); vec2 e = r * (vec2(cos(a), sin(a)) * .46 - vec2(1., 0.)); q -= e * clamp(dot(q, e) / dot(e, e), 0., 1.); return length(q) * sign(q.x + 1e-5 + (q.y * .9)); }
float cutAt(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return (d.x * (p.y - a.y) - d.y * (p.x - a.x)) / length(d); }
/** A paper plane, seen from the side: two wings. x: outside, y: the lower wing. */
vec2 planeAt(vec2 p) { vec2 a = vec2(.78, .52), b = vec2(-.80, .10), c = vec2(-.12, -.10), d = vec2(.12, -.66), e = vec2(-.26, -.52); float up = -min(cutAt(p, a, b), min(cutAt(p, b, c), cutAt(p, c, a))), low = -min(cutAt(p, a, c), min(cutAt(p, c, vec2(-.02, -.30)), min(cutAt(p, vec2(-.02, -.30), d), cutAt(p, d, a)))), keel = -min(cutAt(p, c, e), min(cutAt(p, e, vec2(.02, -.26)), cutAt(p, vec2(.02, -.26), c))); return vec2(min(min(up, low), keel), keel); }`;
const fragment = (face: string) => /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${NOISE}
${GRAIN}
${PRINT}
uniform float uFeel, uFade;
#ifdef BAD
uniform vec4 uBad;
#endif
varying vec3 vW, vN; varying vec4 vM, vTint; varying vec3 vKind;
${face}
void main() {
  #ifdef SEE
    shadeSee(vW);
  #else
    shadeNear(vW);
  #endif
  if (uFade < 1. && uFade < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), own = vec3(0.), c = vTint.rgb; if (dot(n, v) < 0.) n = -n;
  float seed = mod(vTint.a, 32.), worn = floor(vTint.a / 32.) * .1, is = vKind.x, decal = floor(vKind.y + .5), gloss = .5, tight = 46.; vec2 m = vM.xy;
  // How far it is to the planed edge, in meters.
  float in_ = vM.z < 0. ? vM.w : min(vM.z - abs(m.x), vM.w - abs(m.y)); vec3 raw = vec3(.80, .56, .33);
  if (is < .5) {
    float grain = woodNoise(vec2(m.x * 1.7, m.y * 26.) + seed), rub = woodNoise(m * 3.1 + seed * 2.) * .6 + woodNoise(m * 11. + seed) * .4;
    vec3 wood = grainAt(m, seed, raw), dyed = c * (.90 + .15 * grain);
    ${/* What is printed: white, or a darker tone of the same paint. */ ""}
    if (decal > .5) {
      vec2 q = m / min(vM.z, vM.w); float px = max(fwidth(q.x), fwidth(q.y)) * .8, d = 1., d2 = 1.; vec3 white = vec3(.98, .94, .84), deep = c * c * .55;
      if (decal < 1.5) d = abs(length(q) - .58) - .11; else if (decal < 2.5) d = starAt(q - vec2(0., -.05), .72); else if (decal < 3.5) { vec2 w = planeAt(q); d = w.x; d2 = w.y; }
      else if (decal < 4.5) { d = length(q) - .62; float a = atan(q.y, q.x), k = length(q); d2 = min(k - .20, max(abs(sin(a * 2.5)) * k - .05, .36 - k)); }
      else if (decal < 5.5) { d = min(abs(length(q) - .66) - .12, length(q) - .26); }
      else if (decal < 6.5) d = max(length(q) - .62, .52 - length(q - vec2(.32, .16)));
      else if (decal < 7.5) { d = min(abs(length(q) - .66) - .12, length(q) - .26); white *= .8; }
      else if (decal < 8.5) { vec2 w = abs(q) - vec2(.52, .60); d = max(w.x, w.y); d2 = min(abs(q.x), abs(q.y)) - .055; white = vec3(.62, .82, .95) + .25 * smoothstep(.0, .06, sin((q.x + q.y) * 5.) - .7); deep = vec3(.93, .88, .78); }
      if (decal > 8.5) faceAt(m / min(vM.z, vM.w), dyed, gloss);
      else { dyed = mix(dyed, white * (.94 + .10 * grain), 1. - smoothstep(-px, px, d)); dyed = mix(dyed, deep, (1. - smoothstep(-px, px, max(d, d2)))); }
    }
    // The paint is rubbed off along the edges, and in a few spots where many hands took hold of it.
    float bare = smoothstep(.030 + .06 * worn, .0, in_ - .05 * (rub - .35) * (.4 + 1.6 * worn)), spot = smoothstep(.80 - .14 * worn, .85 - .14 * worn, rub) * step(decal, 8.5); bare = max(bare, spot); c = mix(dyed, wood * 1.08, bare * .92); c *= 1. - .25 * smoothstep(.012, .0, abs(bare - .5) * .05) * 0.; gloss = mix(.62, .10, bare);
    // Glue has run out of the joint and dried.
    if (decal > 6.5 && decal < 7.5) { vec2 g = vec2(m.x * 5.5, vM.w - m.y); float id = floor(g.x), run = (.12 + .42 * woodHash(vec2(id, seed))) * (1. - pow(abs(fract(g.x) - .5) * 2., 3.)); float on = smoothstep(.02, -.02, g.y - run); c = mix(c, vec3(.96, .97, 1.), on); gloss = mix(gloss, 1.2, on); }
    n = normalize(n + (grain - .5) * .05 * (1. - bare) * vec3(0., 1., 0.));
  } else if (is < 1.5) { c = grainAt(m, seed, c); float rim = smoothstep(.05, .0, in_); c *= 1. + .12 * rim; gloss = .22; tight = 24.; }
  else if (is < 2.5) { c *= .84 + .24 * woodNoise(vec2(m.x * 1.4, m.y * 30.)); gloss = 1.5; tight = 60.; }
  else if (is < 3.5) { own = c * 1.5; c *= .25; }
  else { c *= .92 + .12 * woodNoise(m * 7.); gloss = .35; tight = 16.; }
  #ifdef BAD
    // With the mask on, his color is gone. Afterwards his first block has a crack until somebody helps him.
    c = mix(c, vec3(.17, .14, .27) * (.6 + dot(c, vec3(.5))), uBad.x * .8 * step(is, 2.5));
    if (decal > 1.5 && decal < 2.5) { float zig = abs(m.x - .22 + .09 * (abs(fract(m.y * 3.1) - .5) * 4. - 1.)); c = mix(c, vec3(.03, .02, .05), uBad.y * (1. - smoothstep(.018, .03, zig))); }
  #endif
  // It feels the right side: the loose block shines, softly up and down.
  float edge = 1. - max(dot(n, v), 0.); edge *= edge;
  #ifdef FEEL
    float feels = uFeel * step(4.5, decal) * step(decal, 5.5); own += c * feels * (.30 + .30 * sin(uTime * 7.)) + vec3(1., .8, .3) * edge * feels * .5;
  #endif
  vec3 col = c * shadeLight(vW, n) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * gloss * .8 + skyMirror(reflect(-v, n), .35) * (.03 + .30 * edge * edge) * min(gloss, 1.) + own;
  #ifdef RIM
    col += uRimColor * edge * edge * RIM * clamp(dot(n, uKey) * .75 + .5, 0., 1.);
  #endif
  // Under things that stand on the ground it is darker.
  #ifdef SEE
    col *= .72 + .28 * smoothstep(0., .9, vW.y);
  #endif
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const VERTEX = /* glsl */ `
attribute vec4 aMeter, aTint; attribute vec3 aKind; varying vec3 vW, vN; varying vec4 vM, vTint; varying vec3 vKind;
#ifdef BONES
uniform mat4 uBone[BONES];
#endif
void main() {
  mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aKind.z + .5)];
  #endif
  vW = (at * vec4(position, 1.)).xyz; vN = mat3(at) * normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
/** `bones`: so many joints, and `uBone` says where they are. `face`: a function `void faceAt(vec2 p, inout vec3 c, inout float gloss)` for the decal FACE, with its uniforms. `see`: scenery that opens before the hero. */
export function wood(o: { bones?: Matrix4[]; face?: { code: string; uniforms: Record<string, IUniform> }; see?: boolean; rim?: number; feel?: boolean; /** x: he plays for the bad guys, y: a crack. */ bad?: IUniform } = {}) {
  const uniforms = { ...look, uFeel: { value: 0 }, uFade: { value: 1 }, ...o.face?.uniforms, ...(o.bad && { uBad: o.bad }), ...(o.bones && { uBone: { value: o.bones } }) };
  return new ShaderMaterial({ name: "wood", vertexShader: VERTEX, fragmentShader: fragment(o.face?.code ?? "void faceAt(vec2 p, inout vec3 c, inout float gloss) {}"), uniforms, defines: { ...(o.bones && { BONES: o.bones.length }), ...(o.see && { SEE: 1 }), ...(o.rim && { RIM: o.rim.toFixed(2) }), ...(o.feel && { FEEL: 1 }), ...(o.bad && { BAD: 1 }) } });
}
/** Outlines for `sawn`, all standing on y 0. */
export const arch = (w: number, h: number, r: number, n = 12): [number, number][] => [[r, 0], [w / 2, 0], [w / 2, h], [-w / 2, h], [-w / 2, 0], [-r, 0], ...Array.from({ length: n - 1 }, (_, i): [number, number] => { const a = Math.PI - (i + 1) / n * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r]; })];
export const roof = (w: number, h: number): [number, number][] => [[-w / 2, 0], [w / 2, 0], [0, h]];
export const half = (r: number, n = 14): [number, number][] => [...Array.from({ length: n + 1 }, (_, i): [number, number] => [Math.cos(i / n * Math.PI) * r, Math.sin(i / n * Math.PI) * r])];
