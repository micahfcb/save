/**
 * The pillows of the trick (sim/bosses/tricky-pillows.ts), in the waves and for the boss: heaps that are fat or limp, the red pillow, and what lies on the ground for it: a ring of stitches where one stands well, and arrows to both sides when he scrapes his foot.
 * Four draw calls: heaps, red pillow, signs, feathers.
 */
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector4, type Texture } from "three";
import type { GameEvent, GameState, Tier, V3 } from "../../../contract.ts";
import { placeBefore } from "../../../sim/bosses/tricky.ts";
import { SHADE, look, shadeUnder } from "../../kit.ts";
import { Sewing } from "../felt/shape.ts";
import { CLOTH, CORD, COTTON, FLEECE, of, pillow, piping, put } from "./fleece.ts";
import { createFeathers } from "./feathers.ts";

const HEAPS = 5, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const VERTEX = (many: boolean) => /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint; ${many ? "attribute vec2 aSoft;" : "uniform mat4 uAt; uniform vec4 uHang;"}
void main() {
  vec3 p = position, n = normal; vM = aMeter; vTint = aTint; vKind = aKind;
  ${many ? `// aSoft.x: 1 fat, 0 a limp heap that has run out over the ground.
  float flat_ = 1. - aSoft.x, far = length(p.xz); p.y *= mix(1., .20, flat_); p.xz *= 1. + .16 * flat_; p.y += flat_ * .05 * sin(p.x * 5. + p.z * 3.) * smoothstep(.2, 1., p.y * 4.); n.y *= mix(1., 3., flat_); n = normalize(n); mat4 m = modelMatrix * instanceMatrix; vTint.a *= mix(1., .9, flat_);`
    : `// uHang.x: it hangs from the hands and swings, y: how far.
  p.y += uHang.x * .22 * p.z * p.z; p.y += uHang.y * p.z * smoothstep(-.5, .7, p.z); mat4 m = uAt;`}
  vec4 w = m * vec4(p, 1.); vW = w.xyz; vN = mat3(m) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uCurls; uniform float uShine; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
${CLOTH}
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb; if (dot(n, v) < 0.) n = -n; vec4 c = curls(vM); float soft = .5;
  if (vKind.x < .5) { albedo = fleece(albedo, c, n, .7); albedo.gb += .012 * c.z; soft = 1.; }
  else if (vKind.x < ${COTTON + 0.5}) { albedo = cotton(albedo, vM, vKind.y, c); vec2 k = curls(vM * .35).xy; n = leanOn(n, k * .22); }
  else { float s = abs(fract(vM.x * 5. + vM.y) - .5) * 2.; albedo *= mix(.55, 1.12, s); }
  float edge = 1. - max(dot(n, v), 0.); edge *= edge;
  vec3 col = (albedo * shadeLight(vW, n) + albedo * .05) * vTint.a + soft * sheen(albedo, n, v, vW) + vec3(1.5, .95, .35) * edge * uShine;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const uniformsOf = (curls: Texture) => ({ ...look, uCurls: { value: curls }, uShine: { value: 0 }, uAt: { value: new Matrix4() }, uHang: { value: new Vector4() } });
/** A heap of six pillows, about 1.7 m high. None of them is red. */
export function drawHeap(fine: boolean): BufferGeometry {
  const on = new Sewing(), n = fine ? 9 : 5, list: [number, number, number, number, number, number, number, string, number, string][] = [
    [-0.72, 0.30, 0.34, 0.3, 0.04, 0.05, 0.80, "#e9b7cf", 0, "#f1e4c8"], [0.74, 0.30, 0.28, -0.35, 0.05, -0.05, 0.80, "#8fcfb4", 2, "#f1e4c8"], [0.02, 0.32, -0.72, 0.05, -0.05, 0, 0.80, "#f3cf74", 1, "#c98a3c"],
    [-0.30, 0.82, -0.10, 0.75, 0.10, 0.10, 0.74, "#b7a4e0", 2, "#f1e4c8"], [0.42, 0.86, 0.02, -0.5, 0.05, -0.14, 0.72, "#f1e4c8", 1, "#6f9ad6"], [0.05, 1.32, -0.02, 0.22, 0.10, 0.06, 0.66, "#8db4ea", 0, "#f1e4c8"]];
  for (const [x, y, z, turn, lean, roll, s, color, kind, seam] of list) { on.place(put(x, y, z, turn, lean, roll)); pillow(on, n, of(COTTON, color, kind), s, s * 0.80, 0.33); if (fine) piping(on, 7, of(CORD, seam), s, s * 0.80, 0.045); }
  return on.done();
}
/** The red one: velvet fleece, a gold cord, and a tassel on each corner. */
export function drawRed(fine: boolean): BufferGeometry {
  const on = new Sewing(), w = 0.72, d = 0.60, gold = "#ffc845"; on.place(put(0, 0, 0), false); pillow(on, fine ? 12 : 7, of(FLEECE, "#c9101f"), w, d, 0.26); piping(on, fine ? 9 : 6, of(CORD, gold), w, d, 0.05);
  for (const x of [1, -1]) for (const z of [1, -1]) { on.place(put(x * (w + 0.02), 0, z * (d + 0.02), Math.atan2(x, z)), false).tube([[0, 0, 0], [0, 0, 0.09], [0, 0, 0.16], [0, 0, 0.34]], (k) => [0.05, 0.085, 0.06, 0.11][Math.round(k * 3)], fine ? 8 : 5, of(CORD, gold)); }
  return on.done();
}
export const redMaterial = (curls: Texture) => new ShaderMaterial({ name: "red pillow", side: DoubleSide, vertexShader: VERTEX(false), fragmentShader: FRAGMENT, uniforms: uniformsOf(curls) });
export const heapMaterial = (curls: Texture) => new ShaderMaterial({ name: "heaps", side: DoubleSide, vertexShader: VERTEX(true), fragmentShader: FRAGMENT, uniforms: uniformsOf(curls) });

/** Two flat pieces: 0 the ring where one stands well, 1 the arrows to both sides, 2 a halo around the red pillow. */
const FLAT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uRing, uAside, uHalo; varying vec2 vAt; varying float vIs; varying vec3 vW;
void main() {
  vec3 col = vec3(1.5, .93, .20); float a = 0., px = length(fwidth(vAt)) * .7;
  if (vIs < .5) { float r = length(vAt), q = atan(vAt.x, vAt.y), R = 1.15 + .05 * sin(uTime * 5.), dash = abs(fract(q * 2.2282 + uTime * .3) - .5); a = (1. - smoothstep(.085 - px, .085 + px, abs(r - R))) * (1. - smoothstep(.30 - px, .30 + px, dash)); a = max(a, .30 * (1. - smoothstep(R - .15, R, r))); a *= uRing.z;
    // Two feet: stand here.
    vec2 f = vec2(abs(vAt.x) - .26, vAt.y); float foot = min(length((f - vec2(0., -.10)) * vec2(1., .68)) - .17, length(f - vec2(-.02, .34)) - .13); a = max(a, (1. - smoothstep(-px, px, foot)) * uRing.z); }
  else if (vIs < 1.5) { float x = abs(vAt.x), y = abs(vAt.y), k = fract(uTime * 1.5), head = max(x - 3.1 - .25 * k, (2.2 + .25 * k) - x + 0.) , w = (3.1 + .25 * k - x) * .95; float in_ = step(2.2 + .25 * k, x) * (1. - smoothstep(w - px, w + px, y)); in_ = max(in_, step(1.35 + .25 * k, x) * step(x, 2.25 + .25 * k) * (1. - smoothstep(.30 - px, .30 + px, y))); a = in_ * uAside.z; }
  else { float r = length(vAt), q = atan(vAt.x, vAt.y) + uTime * .5; a = (.5 + .5 * smoothstep(.2, .6, abs(sin(q * 4.)))) * smoothstep(1.45, .5, r) * smoothstep(.30, .7, r) * uHalo.z * (.75 + .25 * sin(uTime * 5.)); }
  if (a < .01) discard; gl_FragColor = vec4(shadeFinish(col, vW), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // Last, because on low the colors are mixed on the canvas itself.
  gl_FragColor.rgb *= a;
}`;
const FLAT_VERTEX = /* glsl */ `
uniform vec4 uRing, uAside, uHalo; attribute float aIs; varying vec2 vAt; varying float vIs; varying vec3 vW;
void main() { vIs = aIs; vec2 p = position.xz; vec4 u = aIs < .5 ? uRing : aIs < 1.5 ? uAside : uHalo; vAt = p * (aIs < .5 ? vec2(1.5) : aIs < 1.5 ? vec2(3.7, 1.) : vec2(1.7)); float c = cos(u.w), s = sin(u.w); vec3 w = vec3(u.x + vAt.x * c - vAt.y * s, .05 + aIs * .004, u.y + vAt.x * s + vAt.y * c);
  vW = w; gl_Position = u.z > .01 ? projectionMatrix * viewMatrix * vec4(w, 1.) : vec4(2., 2., 2., 1.); }`;

type Part = { id: string; pos: V3; heading: number; act: string; t: number; dur: number };
export function createPillows(tier: Tier, curls: Texture) {
  const root = new Group(), low = tier === "low", hg = drawHeap(!low), hm = heapMaterial(curls), heaps = new InstancedMesh(hg, hm, HEAPS), soft = new InstancedBufferAttribute(new Float32Array(HEAPS * 2), 2); hg.setAttribute("aSoft", soft); heaps.name = "heaps"; heaps.frustumCulled = false;
  const rg = drawRed(!low), rm = redMaterial(curls), red = new Mesh(rg, rm), at = rm.uniforms.uAt.value as Matrix4, hang = rm.uniforms.uHang.value as Vector4; red.name = "red pillow"; red.frustumCulled = false;
  const p: number[] = [], is: number[] = [], index: number[] = []; for (let k = 0; k < 3; k++) { const b = p.length / 3; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, 0, z); is.push(k); } index.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const fg = new BufferGeometry(); fg.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); fg.setAttribute("aIs", new BufferAttribute(new Float32Array(is), 1)); fg.setIndex(index);
  const uRing = { value: new Vector4() }, uAside = { value: new Vector4() }, uHalo = { value: new Vector4() }, fm = new ShaderMaterial({ name: "signs on the blanket", side: DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...look, uRing, uAside, uHalo }, vertexShader: FLAT_VERTEX, fragmentShader: FLAT }), flat = new Mesh(fg, fm); flat.name = "signs"; flat.frustumCulled = false; flat.renderOrder = 3;
  const feathers = createFeathers(low ? 36 : tier === "mid" ? 80 : 130); root.add(heaps, red, flat, feathers.mesh); const m4 = new Matrix4(), t4 = new Matrix4(), fat = new Float32Array(HEAPS), last: V3 = [0, 0, 0], was: V3 = [0, 0, 0]; let clock = -1, ring = 0, aside = 0, swing = 0;
  /** How fat a heap looks now: a kick lets it swell past its shape and back, and horns press it together at once. */
  const fatness = (q: Part): number => (q.act === "fat" ? 1 : q.act === "puff" ? 1 + (1 - Math.exp(-5 * clamp(q.t / 0.5)) * Math.cos(clamp(q.t / 0.5) * 9) - 1) : q.act === "burst" ? 0.45 + 0.4 * Math.exp(-q.t * 5) * Math.cos(q.t * 16) : 0);
  return {
    root, feathers,
    frame(dt: number, state: GameState, events: GameEvent[], alpha: number, time: number): void {
      feathers.frame(dt); const b = state.boss?.id === "tricky" && state.phase !== "wave" ? state.boss : null, parts = (b ? b.parts : state.idea?.parts) as Part[] | undefined, piles = parts?.filter((q) => q.id === "pile") ?? [], q = parts?.find((o) => o.id === "red"), small = b ? 1 : 0.62;
      for (const e of events) if (e.type === "boss") { const [x, , z] = e.pos; if (e.what === "stuck") { const heap = piles.reduce((s, o) => (Math.hypot(o.pos[0] - x, o.pos[2] - z) < Math.hypot(s.pos[0] - x, s.pos[2] - z) ? o : s), piles[0]); if (heap) feathers.burst(heap.pos[0], 1.0, heap.pos[2], low ? 30 : 100, 5.2, 8.5); } if (e.what === "caught") feathers.burst(x, 0.6, z, low ? 8 : 18, 3, 5); if (e.what === "hurt") feathers.burst(x, 1.4, z, low ? 6 : 16, 3.2, 5); if (e.what === "puff") feathers.burst(x, 0.7, z, low ? 3 : 7, 2, 3.4); }
      for (let i = 0; i < HEAPS; i++) {
        const o = piles[i], to = o && o.act !== "none" ? fatness(o) : 0; fat[i] += (to - fat[i]) * Math.min(1, dt * (o?.act === "burst" ? 30 : o?.act === "puff" ? 26 : 9)); soft.setXY(i, fat[i], 0);
        if (!o || o.act === "none") { heaps.setMatrixAt(i, m4.makeScale(1e-4, 1e-4, 1e-4)); continue; }
        // He is stuck in it and wags: the whole heap wobbles with him.
        const shaken = b?.act === "stuck" && b.x.pile === piles.indexOf(o) + 1 ? 0.05 * Math.sin(time * 16) : 0, breath = 1 + 0.012 * Math.sin(time * 2 + i * 2); m4.makeRotationY(i * 1.9 + shaken).multiply(t4.makeRotationZ(shaken)); m4.scale({ x: small ** 0.35 * breath, y: small, z: small ** 0.35 * breath } as never).setPosition(o.pos[0], 0, o.pos[2]); heaps.setMatrixAt(i, m4); shadeUnder([o.pos[0], 0, o.pos[2]], 1.5, 0.85);
      }
      heaps.instanceMatrix.needsUpdate = soft.needsUpdate = true;
      const on = !!b && !!q && q.act !== "none"; red.visible = on; const held = on && q!.act === "held", hero = state.units.find((u) => u.id === state.active), mine = held && b!.x.who === state.active;
      const goal = b && hero && mine && !b.x.teach && !b.x.demo && ["trot", "eye", "feint", "still"].includes(b.act) ? piles.filter((o) => o.act === "fat" || o.act === "puff").sort((o, s) => Math.hypot(o.pos[0] - hero.pos[0], o.pos[2] - hero.pos[2]) - Math.hypot(s.pos[0] - hero.pos[0], s.pos[2] - hero.pos[2]))[0] : undefined;
      ring += ((goal ? 1 : 0) - ring) * Math.min(1, dt * 9); if (goal) { const g = placeBefore(goal.pos); uRing.value.set(g[0], g[2], ring, 0); } else uRing.value.z = ring;
      // The arrows lie across his way, where the hero stands in it.
      const cross = !!b && !!hero && b.act === "scrape" && !b.x.demo && !b.x.teach && state.hint !== null && (state.hint === "aside" || state.hint === "dodge"); aside += ((cross ? 1 : 0) - aside) * Math.min(1, dt * 12); if (cross) { const dx = Math.sin(b!.x.way), dz = -Math.cos(b!.x.way), k = (hero!.pos[0] - b!.pos[0]) * dx + (hero!.pos[2] - b!.pos[2]) * dz; uAside.value.set(b!.pos[0] + dx * k, b!.pos[2] + dz * k, aside, b!.x.way); } else uAside.value.z = aside;
      if (!on) { uHalo.value.z = 0; clock = -1; return; }
      const r = q!; if (clock < 0) for (const i of [0, 1, 2]) last[i] = was[i] = r.pos[i]; if (state.time !== clock) { for (const i of [0, 1, 2]) { was[i] = last[i]; last[i] = r.pos[i]; } if (Math.hypot(last[0] - was[0], last[2] - was[2]) > 1.2) for (const i of [0, 1, 2]) was[i] = last[i]; clock = state.time; }
      const [x, y, z] = [0, 1, 2].map((i) => was[i] + (last[i] - was[i]) * alpha), fast = Math.hypot(last[0] - was[0], last[2] - was[2]) * 60;
      if (held) {
        // Held out with both hands like a flag, and it swings behind the movement.
        const u = state.units.find((o) => o.id === b!.x.who), h = u?.heading ?? 0, dx = Math.sin(h), dz = -Math.cos(h); swing += (clamp(fast * 0.05, 0, 0.5) - swing) * Math.min(1, dt * 8); at.makeRotationY(Math.PI - h).multiply(m4.makeRotationX(Math.PI / 2 - 0.25 + swing * 0.5 + 0.05 * Math.sin(time * 7))).scale({ x: 0.95, y: 0.95, z: 0.95 } as never).setPosition(x + dx * 0.62, y + 0.92, z + dz * 0.62); hang.set(1, 0.12 * Math.sin(time * 9) * (0.4 + swing), 0, 0); rm.uniforms.uShine.value = 0.35 + 0.2 * Math.sin(time * 6);
      } else if (r.act === "pop") { const k = clamp(r.t / Math.max(0.01, r.dur)); at.makeRotationY(time * 5).multiply(m4.makeRotationX(k * 9.4)).setPosition(x, y + 0.2, z); hang.set(0, 0, 0, 0); rm.uniforms.uShine.value = 0.6; }
      else { const s = 1.12 + 0.06 * Math.sin(time * 5); at.makeRotationY(0.4 + time * 0.5).multiply(m4.makeRotationX(0.32)).scale({ x: s, y: s, z: s } as never).setPosition(x, 0.5 + 0.14 * Math.abs(Math.sin(time * 2.6)), z); hang.set(0, 0, 0, 0); rm.uniforms.uShine.value = 0.6 + 0.35 * Math.sin(time * 5); shadeUnder([x, 0.1, z], 0.7, 0.9); }
      uHalo.value.set(x, z, r.act === "loose" ? 1 : 0, 0);
    },
    dispose(): void { hg.dispose(); hm.dispose(); heaps.dispose(); rg.dispose(); rm.dispose(); fg.dispose(); fm.dispose(); feathers.dispose(); },
  };
}
