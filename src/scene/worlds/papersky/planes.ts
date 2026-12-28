/**
 * Everybody in this sky rides on a folded paper plane: the heroes stand on theirs, the bad guys look out of a smaller one. They bank in the curves, leave two thin trails and wobble when somebody is hit.
 * Whoever is dizzy, lifted or locked up has lost his plane: it tumbles down. It only reads the units. All of them are one draw call.
 */
import { DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, ShaderMaterial, type Texture } from "three";
import { MAX_CROOKS, MAX_HEROES, type GameEvent, type GameState, type Unit } from "../../../contract.ts";
import { dye } from "../felt/shape.ts";
import { SHADE, look } from "../../kit.ts";
import { PAPER } from "./paper.ts";

const MOST = MAX_HEROES + MAX_CROOKS + 2, STEP = 1 / 60, clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** Heroes: warm and bright. Bad guys: dark violet and lead, so that nobody takes them for friends. */
const FRIENDS = ["#ffc93c", "#ff9dbb", "#3fc9a2", "#fbf4e2", "#ff8f6b"].map(dye), CROOKS = ["#6d5aa8", "#5a6c8c", "#7a4f8f"].map(dye);

const VERTEX = /* glsl */ `
attribute vec4 aWhere, aLean, aDye; attribute vec3 aIs; uniform float uTime; varying vec3 vW; varying vec4 vDye; varying vec3 vIs; varying vec2 vM;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void main() {
  // aWhere: place and yaw. aLean: roll, pitch, size, how fast (0 to 1). aIs: 0 paper, 1 trail; shade of the face; how far back on the trail. aDye.a: how much the curve bends the trail.
  vec3 p = position; vIs = aIs; vDye = aDye; vM = p.xz;
  if (aIs.x > .5) { float k = aIs.z; p.z -= k * 3.6 * aLean.w; p.x += aDye.a * k * k * 2.6 * aLean.w; p.y += .05 * sin(uTime * 9. - k * 7.) * k; p.x += sign(position.x) * (.5 - k * .5) * .0; }
  else { p.y += abs(p.x) * abs(p.x) * .16 * sin(uTime * 7. + aWhere.x) * .35; p.xy = rot(-aLean.x) * p.xy; p.yz = rot(aLean.y) * p.yz; }
  p *= aLean.z; p.xz = rot(aWhere.w) * p.xz; p += aWhere.xyz; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PAPER}
varying vec3 vW; varying vec4 vDye; varying vec3 vIs; varying vec2 vM;
void main() {
  if (vIs.x > .5) { float k = (1. - vIs.z) * .62; gl_FragColor = vec4(shadeFinish(vec3(1.) * (uFillUp * .5 + uKeyColor * .55), vW), k * smoothstep(0., .1, vIs.z)); if (gl_FragColor.a < .02) discard; }
  else {
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(cameraPosition - vW), c = vDye.rgb; if (dot(n, v) < 0.) n = -n;
    // A white edge and a printed star line, so that it is read as paper also from far away.
    float a = abs(vM.x), e = max(fwidth(vM.x), .004), band = smoothstep(.30 - e, .30 + e, a) * (1. - smoothstep(.36 - e, .36 + e, a)); c = mix(c, vec3(.97, .96, .92), band * step(.5, vIs.y) * .9); c *= mix(.80, 1., vIs.y);
    #ifdef LOW
    float grain = .5;
    #else
    float grain = texture2D(uWrinkles, vM * .5).b;
    #endif
    gl_FragColor = vec4(shadeFinish(sheet(c, vW, n, grain), vW), 1.);
  }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
type Ride = { seen: number; px: number; py: number; pz: number; dx: number; dy: number; dz: number; yaw: number; roll: number; pitch: number; hit: number; there: number; phase: number };
/** Feet of a hero hang so low, and a bad guy stands so deep in his plane. */
const HERO = { y: -0.10, size: 1.0 }, CROOK = { y: 0.46, size: 1.12 };
const LOST = new Set(["dizzy", "carried", "flying", "jailed", "flat", "squashed"]);

export function createPlanes(wrinkles: Texture, low: boolean): { mesh: Mesh; frame(dt: number, state: GameState, events: GameEvent[], alpha: number, time: number): void; dispose(): void } {
  const p: number[] = [], is: number[] = [], index: number[] = [];
  const face = (q: number[][], shade: number, trail = false) => { const first = p.length / 3; for (const [x, y, z, back = 0] of q) { p.push(x, y, z); is.push(trail ? 1 : 0, shade, back); } for (let i = 2; i < q.length; i++) index.push(first, first + i - 1, first + i); };
  // Nose at +z. Each side: a wing in two folds with a small flap at its end, and half of the keel.
  for (const s of [-1, 1]) {
    face([[0.03 * s, 0, 1.05], [0.62 * s, 0.05, -0.62], [0.08 * s, 0, -0.78]], 1); face([[0.03 * s, 0.012, 1.05], [0.34 * s, 0.05, -0.10], [0.07 * s, 0.014, -0.34]], 0.55); face([[0.62 * s, 0.05, -0.62], [0.36 * s, 0.03, 0.11], [0.78 * s, 0.30, -0.70]], 0.7);
    face([[0.03 * s, 0, 1.05], [0.08 * s, 0, -0.78], [0, -0.40, -0.70], [0, -0.30, 0.10]], 0.3);
    // Its trail: a thin band that gets thinner.
    const n = 5, first = p.length / 3; for (let i = 0; i <= n; i++) { const k = i / n, w = 0.045 * (1 - k * 0.7); for (const e of [-1, 1]) { p.push(0.66 * s + e * w, 0.12, -0.62); is.push(1, 1, k); } } for (let i = 0; i < n; i++) { const q = first + i * 2; index.push(q, q + 1, q + 3, q, q + 3, q + 2); }
  }
  const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aIs", new BufferAttribute(new Float32Array(is), 3)); g.setIndex(index); g.instanceCount = 0;
  const own = (name: string) => { const a = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(name, a); return a; }, where = own("aWhere"), lean = own("aLean"), color = own("aDye");
  const m = new ShaderMaterial({ name: "paper planes", defines: low ? { LOW: 1 } : {}, transparent: true, side: DoubleSide, uniforms: { ...look, uWrinkles: { value: wrinkles } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "planes"; mesh.frustumCulled = false; mesh.renderOrder = 2.5;
  const rides = new Map<number, Ride>(), spare: Ride[] = Array.from({ length: MOST }, () => ({ seen: 0, px: 0, py: 0, pz: 0, dx: 0, dy: 0, dz: 0, yaw: 0, roll: 0, pitch: 0, hit: 9, there: 0, phase: 0 })); let mark = 0, last = 0;
  const begin = (u: Unit): Ride | null => { const r = spare.pop(); if (!r) return null; r.px = u.pos[0]; r.py = u.pos[1]; r.pz = u.pos[2]; r.dx = r.dy = r.dz = r.roll = r.pitch = 0; r.yaw = Math.PI - u.heading; r.hit = 9; r.there = LOST.has(u.act) ? 0 : 1; r.phase = u.id * 1.7; rides.set(u.id, r); return r; };
  return {
    mesh,
    frame(dt, state, events, alpha, time) {
      mark++; const steps = Math.max(0, Math.round((state.time - last) / STEP)), back = 1 - alpha; last = state.time; let n = 0;
      for (const e of events) if (e.type === "squashed" || e.type === "ballHit") { const r = rides.get(e.unit); if (r) r.hit = 0; }
      for (const u of state.units) {
        // Captain Crease is a plane himself.
        if (u.kind === "glider") continue; const r = rides.get(u.id) ?? begin(u); if (!r) continue; r.seen = mark; r.hit += dt;
        if (steps) { r.dx = (u.pos[0] - r.px) / steps; r.dy = (u.pos[1] - r.py) / steps; r.dz = (u.pos[2] - r.pz) / steps; if (Math.abs(r.dx) + Math.abs(r.dz) > 1.4) { r.dx = r.dy = r.dz = 0; r.yaw = Math.PI - u.heading; } r.px = u.pos[0]; r.py = u.pos[1]; r.pz = u.pos[2]; }
        const hero = u.side !== "crook", o = hero ? HERO : CROOK, vx = r.dx / STEP, vz = r.dz / STEP, speed = Math.hypot(vx, vz); let k = Math.PI - u.heading - r.yaw; k -= Math.PI * 2 * Math.round(k / (Math.PI * 2)); const move = k * (1 - Math.exp(-(hero ? 14 : 10) * dt)); r.yaw += u.act === "spin" ? k : move;
        const sy = Math.sin(r.yaw), cy = Math.cos(r.yaw), ahead = vx * sy + vz * cy, aside = vx * cy - vz * sy, rate = dt > 0 && u.act !== "spin" ? move / dt : 0, soft = 1 - Math.exp(-9 * dt);
        r.roll += (clamp(-rate * 0.16 - aside * 0.09, -0.85, 0.85) - r.roll) * soft; r.pitch += (clamp(ahead * 0.022, -0.1, 0.2) - r.pitch) * soft;
        // On the ground, for the last picture before the jail, he stands without it.
        const lost = LOST.has(u.act) || (hero && u.pos[1] < 0.3); r.there = clamp(r.there + (lost ? -dt / 0.45 : dt / 0.35), 0, 1); if (r.there <= 0) continue;
        const fall = lost ? 1 - r.there : 0, shake = Math.exp(-r.hit * 3.2) * Math.sin(r.hit * 21) * 0.6, hop = 0.05 * Math.sin(time * 2.3 + r.phase), q = n * 4, tint = hero ? FRIENDS[u.id === state.active || u.kind !== "pal" ? (u.kind === "sprinkle" ? 1 : u.kind === "lamine" ? 0 : 4) : 2 + (u.id % 2)] : CROOKS[u.id % 3];
        where.array[q] = u.pos[0] - r.dx * back; where.array[q + 1] = Math.max(0.12, u.pos[1] - r.dy * back + o.y + hop - fall * 0.5); where.array[q + 2] = u.pos[2] - r.dz * back; where.array[q + 3] = r.yaw + fall * 5;
        lean.array[q] = r.roll + shake + fall * 3 + 0.05 * Math.sin(time * 1.7 + r.phase); lean.array[q + 1] = r.pitch + shake * 0.3 + fall; lean.array[q + 2] = o.size * (lost ? r.there ** 0.5 : 1 + 0.25 * Math.sin(r.there * Math.PI)) * (lost ? 1 : r.there); lean.array[q + 3] = lost ? 0 : clamp((speed - 1.2) / 4.5, 0, 1);
        color.array[q] = tint[0]; color.array[q + 1] = tint[1]; color.array[q + 2] = tint[2]; color.array[q + 3] = clamp(-rate * 0.3, -1, 1); if (++n >= MOST) break;
      }
      for (const [id, r] of rides) if (r.seen !== mark) { rides.delete(id); spare.push(r); }
      g.instanceCount = n; mesh.visible = n > 0; if (n) where.needsUpdate = lean.needsUpdate = color.needsUpdate = true;
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
