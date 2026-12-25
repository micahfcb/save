/**
 * Everything painted that stands on the ground: houses, trees, the fountain, the cart, the bouncy walls, hedges and grass.
 * The shapes and the plan of the strokes come from art/world/town.py. All of it wears one picture and one material.
 */
import { BufferAttribute, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4, type BufferGeometry, type Texture } from "three";
import { asset, get } from "../../../asset.ts";
import type { GameEvent, Solid, Tier, WorldSpec } from "../../../contract.ts";
import { merged, put } from "../../home/models.ts";
import { around, drawArc } from "../../home/ring.ts";
import { SHADE, TIERS, look, type Pack } from "../../kit.ts";
import type { Canvas } from "./painter.ts";
import { dice, noise, Strokes, ink } from "./plan.ts";

const linear = Float32Array.from({ length: 128 }, (_, i) => { const v = i / 127; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });

/** Rectangle, number of strokes, length, width, bend, thickness. */
type Coat = [number, number, number, number, number, number];
/** Reads the plan of the strokes. What varies by chance from stroke to stroke is not in the file: `dice` makes it here, the same on every visit. */
export async function loadTownPaint(): Promise<{ strokes: Strokes; side: number }> {
  const file = await get(asset("models/world/town-paint.bin")), data = new Uint8Array(await new Response(file.body!.pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()), long = new DataView(data.buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(data.subarray(4, 4 + long))) as { side: number; count: number; coats: Coat[]; charts: number[][] }, n = head.count; let at = 4 + long, i = 0;
  const [xl, xh, yl, yh, angle, ar, ag, ab, br, bg, bb] = Array.from({ length: 11 }, () => { const b = data.subarray(at, at + n); at += n; return b; }), s = new Strokes(n), d = dice(3), k = head.side / 16383;
  const second = (a: number, more: number) => linear[(a + more) & 127];
  for (const [chart, count, size, wide, bend, high] of head.coats) for (const end = i + count; i < end; i++) {
    s.add((xl[i] | (xh[i] << 6)) * k, (yl[i] | (yh[i] << 6)) * k, angle[i] / 128 * 6.2832, size * (0.8 + 0.45 * d()), wide * (0.85 + 0.35 * d()), bend * (d() * 2 - 1), [linear[ar[i]], linear[ag[i]], linear[ab[i]]], [second(ar[i], br[i]), second(ag[i], bg[i]), second(ab[i], bb[i])], high, d(), d(), head.charts[chart]);
  }
  return { strokes: s, side: head.side };
}
export const townCanvas = (points: number, side: number): Canvas => ({ width: points, height: points, box: { x: 0, y: 0, w: side, h: side }, ground: ink("#3a4078"), relief: 0.085, reliefSize: points > 1600 ? 0.75 : 0.5 });

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aFlag; attribute float aHouse; uniform float uGone[HOUSES]; varying float vGone; uniform vec4 uKick; uniform vec3 uKickWay; varying vec3 vW, vN, vWarm; varying vec2 vUv2, vGlow;
void main() {
  // A house that is quite gone costs nothing.
  vGone = aHouse > .5 ? uGone[int(aHouse - .5)] : 0.; if (vGone > .99) { gl_Position = vec4(2., 2., 2., 1.); return; }
  mat4 at = modelMatrix;
  #ifdef USE_INSTANCING
    at = at * instanceMatrix;
  #endif
  vW = (at * vec4(position, 1.)).xyz; vN = normalize(mat3(at) * normal); vUv2 = uv; vGlow = aFlag.yz;
  // Wind for leaves and grass. The bouncy walls (x) breathe a little, and swing when something hits them.
  float soft = aFlag.w, air = soft * (1. - aFlag.x);
  vW.xz += air * .13 * vec2(sin(uTime * 1.5 + vW.x * .5 + vW.z * .35), .7 * sin(uTime * 1.9 + vW.z * .6 + vW.x * .2));
  if (aFlag.x > .5) { float near = 1. - smoothstep(1.5, 4.2, distance(vW.xz, uKick.xz)), swing = exp(-uKick.w * 3.2) * cos(uKick.w * 21.) * near; vW += uKickWay * soft * swing * .75; vW.y += soft * abs(swing) * .16 + soft * .02 * sin(uTime * 2.2 + vW.x); }
  vWarm = spotLight(vW, vN); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uColor, uRelief; varying vec3 vW, vN, vWarm; varying vec2 vUv2, vGlow; varying float vGone;
void main() {
  shadeSee(vW); if (vGone > shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  vec4 c = texture2D(uColor, vUv2), r = texture2D(uRelief, vUv2);
  if (vGlow.y > .4 && vGlow.y < .8 && c.a < .55 + .2 * sin(uTime * 6. - vW.y * -7. + r.b * 6.)) discard;   // falling water has gaps that run down
  vec3 n = normalize(vN), dx = dFdx(vW), dy = dFdy(vW); vec2 sx = dFdx(vUv2), sy = dFdy(vUv2);
  vec3 px = cross(dy, n), py = cross(n, dx), T = px * sx.x + py * sy.x, B = px * sx.y + py * sy.y; float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20));
  vec2 tilt = (r.rg * 2. - 1.) * 1.5; vec3 nn = normalize(n + (T * tilt.x + B * tilt.y) * k), view = normalize(cameraPosition - vW), albedo = c.rgb;
  vec3 col = albedo * (shadeLight(vW, nn) - spotLight(vW, nn) + vWarm * (.75 + .5 * (r.b - .5) + .8 * dot(tilt, vec2(.3, .7))));
  col += uKeyColor * pow(max(dot(nn, normalize(uKey + view)), 0.), 22.) * c.a * .22;
  // Water: light runs along the strokes. Windows: warm, and a little alive.
  float wave = .5 + .5 * sin(uTime * 2.6 - r.a * 6.283 + r.b * 2.); col *= 1. - .35 * step(.8, vGlow.y); col += vGlow.y * (albedo * wave * .35 + uKeyColor * smoothstep(.93, 1., wave) * c.a * .35);
  col += albedo * vGlow.x * (1.9 + .16 * sin(uTime * 1.3 + r.b * 12.));
  float edge = 1. - max(dot(nn, view), 0.); col += uRimColor * .22 * edge * edge * edge * max(dot(nn, uKey) * .7 + .4, 0.) * (.3 + albedo);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Is a tall thing close to the eye, or between the eye and the hero? The bouncy walls are part of the game, so they stay longer. */
function near(s: Solid, eye: Vector3, hero: { x: number; y: number; z: number }, more: number): boolean {
  const c = Math.cos(s.turn), n = Math.sin(s.turn), [w, d] = s.shape.kind === "box" ? [s.shape.w / 2, s.shape.d / 2] : [s.shape.r, s.shape.r];
  const way = (x: number, y: number, z: number) => { const dx = x - s.pos[0], dz = z - s.pos[2]; return Math.hypot(Math.max(0, Math.abs(dx * c + dz * n) - w), Math.max(0, Math.abs(dz * c - dx * n) - d), Math.max(0, y - s.h)); };
  if (way(eye.x, eye.y, eye.z) < (s.bouncy ? 2.8 : 4.7) + more) return true;
  for (let k = 0.15; k < 0.95; k += 0.1) if (way(eye.x + (hero.x - eye.x) * k, eye.y + (hero.y - eye.y) * k, eye.z + (hero.z - eye.z) * k) < 0.15 + more * 0.4) return true;
  return false;
}

export type Town = { root: Group; frame(dt: number, events: GameEvent[], eye: Vector3): void; setTier(t: Tier): void; dispose(): void };

/** Far houses fill the corners of the frame. x, z, heading, size. The camera never gets there. */
const FAR: [string, number, number, number, number][] = [
  ["house-smallfar", -30, -15, 1.2, 1.1], ["house-widefar", -24.5, -23.5, 0.8, 1.0], ["house-widefar", 19, -27.5, -0.3, 1.1], ["house-tallfar", 27, -21.5, -0.9, 1.1], ["house-smallfar", 31, -14, -1.2, 1.15],
  ["house-widefar", -21, 27, 2.6, 1.1], ["house-tallfar", -28.5, 20, 2.1, 1.05], ["house-tallfar", 20.5, 27, -2.6, 1.12], ["house-smallfar", 28.5, 19, -2.0, 1.1],
];

export function createTown(pack: Pack, painted: { color: Texture; relief: Texture }, spec: WorldSpec, tier: Tier): Town {
  const root = new Group(), d = dice(77), list: { geometry: BufferGeometry; at: Matrix4; house?: number }[] = [], tall = spec.solids.filter((s) => s.h > 3.2 || s.bouncy), springs = new Set<BufferGeometry>();
  const add = (name: string, at: Matrix4, house = 0) => { const geometry = pack.geometry(name); if (name === "awning") springs.add(geometry); list.push({ geometry, at, house }); };
  for (const s of spec.solids) add(s.look, put(s.pos[0], 0, s.pos[2], s.turn, s.look === "cypress" ? [s.shape.kind === "round" ? s.shape.r : 1, s.h / 7, s.shape.kind === "round" ? s.shape.r : 1] : 1), tall.indexOf(s) + 1);
  for (const [name, x, z, h, k] of FAR) add(name, put(x, 0, z, h, k));
  for (const [x, z, k] of [[-19, -28, 0.75], [-28, -20, 0.95], [14, -30, 0.85], [24, -26, 1.05], [-32, 3, 0.9], [32, -4, 0.95], [-25, 25, 1], [25, 24, 1.05], [-32, -9, 0.85], [31, 9, 0.9]]) add("cypressfar", put(x, 0, z, d() * 6, k));
  // A hedge marks the end of the arena. It opens where the lanes run out.
  const bushes = tier === "low" ? 30 : 44, wide = 44 / bushes;
  for (let i = 0; i < bushes; i++) { const a = i / bushes * 6.2832, x = Math.sin(a) * 23.5, z = Math.cos(a) * 23.5; if (Math.abs(x) < 3 && z > 0) continue; add(`bush${i % 3 ? 0 : 1}`, put(x + (d() - 0.5) * 0.7, -0.08, z + (d() - 0.5) * 0.7, d() * 6, (0.85 + d() * 0.4) * (0.4 + 0.6 * wide))); }
  if (tier !== "low") for (const s of spec.solids) if (s.shape.kind === "box" && s.look.startsWith("house")) for (const k of [-1, 1]) { const c = Math.cos(s.turn), n = Math.sin(s.turn), w = k * (s.shape.w / 2 + 0.1), f = -(s.shape.d / 2 + 0.05); add("bush0", put(s.pos[0] + c * w - n * f, -0.05, s.pos[2] + n * w + c * f, d() * 6, 0.55 + d() * 0.2)); }
  // The middle, and six slices around it: what is behind the camera costs nothing. The edge of the town is one ring that draws only its arc in view.
  const slices = Array.from({ length: 7 }, (): typeof list => []), edge: typeof list = [];
  for (const x of list) { const e = x.at.elements, a = Math.atan2(e[12], e[14]) / (Math.PI * 2) + 0.5, far = Math.hypot(e[12], e[14]); (far < 5 ? slices[0] : far < 21 ? slices[1 + Math.min(5, Math.floor(a * 6))] : edge).push(x); }
  const ring = around(edge), bodies = [...slices.filter((s) => s.length), ring].map((slice) => {
    const body = merged(slice), flags = body.getAttribute("aFlag") as BufferAttribute, house = new Float32Array(flags.count); let from = 0;
    for (const { geometry, house: own = 0 } of slice) { const n = geometry.getAttribute("position").count; house.fill(own, from, from + n); if (springs.has(geometry)) for (let i = from; i < from + n; i++) flags.setX(i, 1); from += n; }
    body.setAttribute("aHouse", new BufferAttribute(house, 1)); return body;
  });

  const uniforms = { ...look, uColor: { value: painted.color }, uRelief: { value: painted.relief }, uKick: { value: new Vector4(0, 0, 0, 99) }, uKickWay: { value: new Vector3(0, 0, 1) }, uGone: { value: tall.map(() => 0) } };
  const material = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, side: DoubleSide, defines: { HOUSES: tall.length } });
  bodies.forEach((body, i) => { const mesh = new Mesh(body, material); mesh.name = "town"; if (i === bodies.length - 1) drawArc(mesh, ring); root.add(mesh); });

  // Grass in loose clumps, thick along the hedge and the houses, never on the stones.
  const places: Matrix4[][] = [[], []], total = 720;
  for (let tries = 0; tries < 9000 && places[0].length + places[1].length < total; tries++) {
    const x = (d() * 2 - 1) * 27, z = (d() * 2 - 1) * 27, r = Math.hypot(x, z), lane = Math.abs(x) < 4.4 || (z > -1.6 && z < 8.6), clump = noise(x * 0.45 + 20, z * 0.45);
    if (Math.hypot(x, z + 1) < 11 || (lane && r < 27) || clump < 0.5 - Math.max(0, r - 19) * 0.03 || spec.solids.some((s) => Math.hypot(x - s.pos[0], z - s.pos[2]) < (s.shape.kind === "round" ? s.shape.r : Math.min(s.shape.w, s.shape.d) / 2) + 0.1)) continue;
    places[clump > 0.62 && d() < 0.4 ? 1 : 0].push(put(x, 0, z, d() * 6.28, 0.8 + d() * 0.8));
  }
  const tufts = places.map((p, k) => { const m = new InstancedMesh(pack.geometry(`tuft${k}`), material, Math.max(1, p.length)); p.forEach((at, i) => m.setMatrixAt(i, at)); m.name = `tuft${k}`; m.frustumCulled = false; root.add(m); return m; });
  const amount = (t: Tier) => tufts.forEach((m, k) => { m.count = Math.round(places[k].length * TIERS[t].amount); }); amount(tier);
  return {
    root, setTier: amount,
    frame(dt, events, eye) {
      // A house or tree near the camera, or between it and the hero, vanishes as a whole, and comes back a little later than it went.
      const hero = look.uSee.value, gone = uniforms.uGone.value;
      tall.forEach((s, i) => { const away = gone[i] > 0.5 ? 0.8 : 0, hide = near(s, eye, hero, away); gone[i] = Math.max(0, Math.min(1, gone[i] + (hide ? dt : -dt) / 0.22)); });
      uniforms.uKick.value.w += dt;
      for (const e of events) if (e.type === "bounce" || e.type === "ballBounce") { const wall = spec.solids.filter((s) => s.bouncy).sort((a, b) => Math.hypot(a.pos[0] - e.pos[0], a.pos[2] - e.pos[2]) - Math.hypot(b.pos[0] - e.pos[0], b.pos[2] - e.pos[2]))[0]; if (!wall) continue; const k = (e.pos[0] - wall.pos[0]) * Math.sin(wall.turn) - (e.pos[2] - wall.pos[2]) * Math.cos(wall.turn) > 0 ? -1 : 1; uniforms.uKick.value.set(e.pos[0], 0, e.pos[2], 0); uniforms.uKickWay.value.set(Math.sin(wall.turn) * k, 0, -Math.cos(wall.turn) * k); }
    },
    dispose() { for (const b of bodies) b.dispose(); material.dispose(); tufts.forEach((m) => m.dispose()); },
  };
}
