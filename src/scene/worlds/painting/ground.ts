/**
 * The painted ground: cobbles in rings around the fountain, lanes to the jail and the start, grass in whirls, and the moon's
 * shade of every building, all in strokes. Lantern light is added while playing, and its edge follows the strokes.
 */
import { BufferAttribute, BufferGeometry, Mesh, MirroredRepeatWrapping, ShaderMaterial, type Texture } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../shade.ts";
import { along, clamp, dice, dim, field, follow, ink, mix, noise, step, Strokes, vary, type Ink } from "./plan.ts";
import type { GroundPaint } from "./mood.ts";
import type { Canvas } from "./painter.ts";

/** Half the side of the painted square, in metres. Beyond it the picture is mirrored, up to the frame. */
export const HALF = 26;
export const groundCanvas = (side: number, ground: Ink): Canvas => ({ width: side, height: side, box: { x: -HALF, y: -HALF, w: HALF * 2, h: HALF * 2 }, ground, relief: 0.11, reliefSize: side > 1600 ? 0.75 : 0.5 });

/** Is this place behind a solid, seen from the moon? 0 to 1. */
export function shaded(x: number, z: number, solids: readonly Solid[], key: V3): number {
  const flat = Math.hypot(key[0], key[2]), dx = key[0] / flat, dz = key[2] / flat, rise = key[1] / flat; let most = 0;
  for (const s of solids) {
    const c = Math.cos(s.turn), n = Math.sin(s.turn), px = x - s.pos[0], pz = z - s.pos[2], lx = px * c + pz * n, lz = -px * n + pz * c, vx = dx * c + dz * n, vz = -dx * n + dz * c;
    const w = s.shape.kind === "box" ? s.shape.w / 2 : s.shape.r * 0.9, d = s.shape.kind === "box" ? s.shape.d / 2 : s.shape.r * 0.9;
    let a = -1e9, b = 1e9; for (const [p, v, h] of [[lx, vx, w], [lz, vz, d]] as const) { if (Math.abs(v) < 1e-6) { if (Math.abs(p) > h) { a = 1; b = 0; } continue; } const t1 = (-h - p) / v, t2 = (h - p) / v; a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2)); }
    if (b < Math.max(a, 0)) continue; const high = Math.max(a, 0) * rise; if (high < s.h) most = Math.max(most, 1 - step(s.h * 0.8, s.h, high));
  }
  return most;
}
/** Distance to the nearest wall. */
function wall(x: number, z: number, solids: readonly Solid[]): number {
  let least = 99;
  for (const s of solids) {
    const c = Math.cos(s.turn), n = Math.sin(s.turn), px = x - s.pos[0], pz = z - s.pos[2];
    least = Math.min(least, s.shape.kind === "round" ? Math.hypot(px, pz) - s.shape.r : Math.hypot(Math.max(Math.abs(px * c + pz * n) - s.shape.w / 2, 0), Math.max(Math.abs(-px * n + pz * c) - s.shape.d / 2, 0)));
  }
  return least;
}

export function planGround(world: WorldSpec, key: V3, { stone: STONE, joint: JOINT, warm: WARM, pale: PALE, earth: EARTH, grass: GRASS, tip: TIP, night: NIGHT }: GroundPaint): Strokes {
  const s = new Strokes(40000), d = dice(23), jail: Solid = { id: "jail", look: "", pos: world.jail.pos, turn: world.jail.turn, shape: { kind: "box", w: world.jail.w, d: world.jail.d }, h: world.jail.h }, solids = [...world.solids, jail];
  const middle = world.solids.find((o) => o.look === "fountain")?.pos ?? [0, 0, 0], PLAZA = 9.6;
  // 1 on stone, 0 on grass. A round square, a lane to the jail and to the start, and one across.
  const stone = (x: number, z: number) => {
    const r = Math.hypot(x - middle[0], z - middle[2]), wob = (noise(x * 0.5 + 9, z * 0.5) - 0.5) * 1.6, up = 3.3 - Math.abs(x + Math.sin(z * 0.24) * 0.9) + wob, across = 1.7 - Math.abs(z - 3.4 - Math.sin(x * 0.2) * 1.6) + wob;
    return Math.max(step(-0.4, 0.4, PLAZA - r + wob), step(-0.35, 0.35, Math.min(up, 25 - Math.abs(z))), step(-0.35, 0.35, across));
  };
  const swirl = field([{ x: -17, y: -16, r: 5, power: 2 }, { x: 18, y: -17, r: 5, power: -2 }, { x: -19, y: 14, r: 5.5, power: -2.1 }, { x: 18, y: 17, r: 5.5, power: 2 }, { x: -9, y: 19, r: 3.6, power: 1.8 }, { x: 10, y: 21, r: 3.6, power: -1.8 }, { x: -21, y: -2, r: 4, power: 1.8 }, { x: 21, y: -1, r: 4, power: -1.8 }],
    (x, z) => { const r = Math.hypot(x, z) || 1; return [-z / r * 0.8 + 0.2 * Math.sin(z * 0.4), x / r * 0.8 + 0.2 * Math.sin(x * 0.4)]; });
  const lit = (c: Ink, x: number, z: number): Ink => { const night = shaded(x, z, solids, key), close = 1 - step(0, 0.9, wall(x, z, solids)); return mix(mix(c, mix(dim(c, 0.42), NIGHT, 0.35), night * 0.85), dim(c, 0.3), close * 0.8); };
  const green = (x: number, z: number): Ink => along(GRASS, 0.18 + noise(x * 0.16, z * 0.16) * 0.55 + noise(x * 0.6, z * 0.6 + 5) * 0.3);

  // 1. A broad dark first coat, which stays visible between the later strokes.
  for (let i = 0; i < 6400; i++) { const x = (d() * 2 - 1) * HALF, z = (d() * 2 - 1) * HALF, [a, b] = swirl(x, z), k = stone(x, z); s.add(x, z, Math.atan2(b, a), 2.6, 0.7, 0, lit(vary(mix(dim(green(x, z), 0.75), JOINT, k), d), x, z), lit(vary(mix(dim(green(x, z), 0.85), dim(JOINT, 1.3), k), d), x, z), 0.35, d(), d()); }
  // 2. Grass in chains of strokes. It runs a little over the edge of the stones.
  for (let i = 0; i < 5200; i++) {
    const x0 = (d() * 2 - 1) * HALF, z0 = (d() * 2 - 1) * HALF; if (stone(x0, z0) > 0.55) continue;
    const base = d() < 0.2 ? mix(green(x0, z0), TIP, 0.35 + d() * 0.3) : green(x0, z0), len = 0.75 + d() * 0.5, wide = 0.17 + d() * 0.12, start = d();
    follow(swirl, x0, z0, len, 5, (x, z, angle, bend, k) => { if (stone(x, z) > 0.62) return false; const c = lit(vary(mix(base, green(x, z), 0.4), d, 0.2), x, z); s.add(x, z, angle, len * 1.15, wide, bend * len / wide * 0.4, c, mix(c, lit(d() < 0.3 ? TIP : GRASS[0], x, z), 0.3), 0.7 + d() * 0.3, (start + k * 0.2) % 1, d()); });
  }
  // 3. Cobbles. Rings around the fountain, rows across the lanes. Each stone is one fat dab with a light edge toward the moon.
  const kx = key[0] / Math.hypot(key[0], key[2]), kz = key[2] / Math.hypot(key[0], key[2]);
  const cobble = (x: number, z: number, angle: number, len: number, wide: number) => {
    if (stone(x, z) < 0.45 + d() * 0.2 || wall(x, z, solids) < 0) return; const earthy = noise(x * 0.22 + 31, z * 0.22), tone = mix(along(STONE, clamp(noise(x * 0.35, z * 0.35 + 3) * 0.75 + d() * 0.35)), along(EARTH, d()), step(0.45, 0.8, earthy) * 0.8), c = lit(vary(d() < 0.02 ? WARM : tone, d, 0.2), x, z);
    s.add(x, z, angle + (d() - 0.5) * 0.14, len, wide, (d() - 0.5) * 0.3, dim(c, 0.80), dim(c, 0.74), 0.5, d(), d());
    s.add(x + kx * 0.02, z + kz * 0.02, angle + (d() - 0.5) * 0.14, len * 0.86, wide * 0.78, (d() - 0.5) * 0.4, c, mix(c, lit(PALE, x, z), 0.10), 0.85, d(), d());
    if (d() < 0.25) s.add(x + kx * wide * 0.2, z + kz * wide * 0.2, angle + (d() - 0.5) * 0.3, len * 0.5, wide * 0.26, 0.1, mix(c, lit(PALE, x, z), 0.22), mix(c, lit(PALE, x, z), 0.4), 0.8, d(), d());
  };
  for (let r = 2.5; r < PLAZA + 1.5; r += 0.43) { const n = Math.round(r * 6.283 / 0.58), off = d(); for (let i = 0; i < n; i++) { const a = (i + off + (d() - 0.5) * 0.12) / n * 6.283; cobble(middle[0] + Math.cos(a) * r, middle[2] + Math.sin(a) * r, a + 1.571, 0.56, 0.42); } }
  for (let z = -HALF; z < HALF; z += 0.43) { const off = d() * 0.5; for (let x = -4.6; x < 4.6; x += 0.58) if (Math.hypot(x - middle[0], z - middle[2]) > PLAZA + 1.2) cobble(x + off - 0.25, z, (d() - 0.5) * 0.1, 0.56, 0.42); }
  for (let x = -HALF; x < HALF; x += 0.43) { const off = d() * 0.5; for (let z = -0.6; z < 7.6; z += 0.58) if (Math.hypot(x - middle[0], z - middle[2]) > PLAZA + 1.2 && Math.abs(x) > 4.6) cobble(x, z + off - 0.25, 1.571 + (d() - 0.5) * 0.1, 0.56, 0.42); }
  // 4. Few bright blades and fallen petals on top.
  for (let i = 0; i < 1300; i++) { const x = (d() * 2 - 1) * HALF, z = (d() * 2 - 1) * HALF, k = stone(x, z); if (k > 0.2 && (k > 0.8 || d() < 0.4)) continue; const [a, b] = swirl(x, z), c = lit(vary(d() < 0.12 ? ink("#f0c95e") : d() < 0.1 ? ink("#e8a0b8") : TIP, d, 0.2), x, z); s.add(x, z, Math.atan2(b, a) + (d() - 0.5) * 0.7, 0.42, 0.075, (d() - 0.5) * 2, c, mix(c, PALE, 0.3), 1, d(), d()); }
  return s;
}

const VERTEX = /* glsl */ `${SHADE}
varying vec3 vW; varying vec2 vAt;
void main() { vW = (modelMatrix * vec4(position, 1.)).xyz; vAt = vW.xz / ${(HALF * 2).toFixed(1)} + .5; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uColor, uRelief; uniform float uWet; varying vec3 vW; varying vec2 vAt;
void main() {
  vec4 c = texture2D(uColor, vAt), r = texture2D(uRelief, vAt); vec2 flip = 1. - 2. * mod(floor(vAt), 2.), tilt = (r.rg * 2. - 1.) * flip * 1.5;
  vec3 n = normalize(vec3(tilt.x, 1., tilt.y)), view = normalize(cameraPosition - vW), albedo = c.rgb;
  vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  vec3 light = uKeyColor * max(dot(n, uKey) * 1.45 - .28, 0.) + uFillUp * .8 + uFront * max(dot(n, front), 0.) * .7;
  vec3 col = albedo * light;
  // Wet paint: only the ridges shine.
  float wet = pow(max(dot(n, normalize(uKey + view)), 0.), 26.) * c.a;
  col += uKeyColor * wet * .30;
  // After rain the stones carry the sky, most of all far away.
  col += skyMirror(reflect(-view, normalize(mix(vec3(0., 1., 0.), n, .5))), .55) * uWet * c.a * (.05 + .5 * pow(1. - max(dot(n, view), 0.), 4.));
  // Lantern light lies on the ground in strokes. Its edge moves by a hand's width at most, because the edge is a rule of the game.
  for (int i = 0; i < ${6}; i++) {
    float on = uSpot[i].w; if (on <= .002) continue;
    vec2 to = uSpot[i].xz - vW.xz; float R = uSpotLook[i].w, d = length(to) + (r.b - .5) * .34, inside = (1. - smoothstep(R - .05, R + .05, d)) * on; if (inside <= 0.) continue;
    float near = 1. - smoothstep(0., R, d), ridge = max(dot(normalize(vec3(to.x, 1.8, to.y)), n) * 1.6 - .5, 0.), band = smoothstep(R - .6, R - .2, d);
    // Gold on blue stone would only turn gray, so the light brings its own pigment.
    float tone = dot(albedo, vec3(.3, .5, .2)); vec3 warm = mix(albedo, vec3(1., .60, .24) * (tone * 1.45 + .03), .68), gold = uSpotLook[i].rgb;
    vec3 lit = warm * gold * (.50 + 1.35 * near * near + .28 * band * (.4 + r.b)) * (.45 + .75 * ridge) + warm * light * .35; col = mix(col, lit, inside);
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createGround(painted: { color: Texture; relief: Texture }, reach: number, wet: number): { mesh: Mesh; dispose(): void } {
  for (const t of [painted.color, painted.relief]) t.wrapS = t.wrapT = MirroredRepeatWrapping;
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-reach, 0, -reach, -reach, 0, reach, reach, 0, reach, reach, 0, -reach]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...look, uColor: { value: painted.color }, uRelief: { value: painted.relief }, uWet: { value: wet } } });
  const mesh = new Mesh(g, m); mesh.name = "ground"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
