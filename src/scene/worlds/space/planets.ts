/**
 * The little planets that can be kicked. In the waves they are the props of the kind "pepper": one that is kicked rolls through the crooks (`state.peppers`), and grows anew.
 * At the boss they are his parts, see src/sim/bosses/blackhole.ts. One draw call: six of them, each with a ball, a ring, the flames of a sun, and the two halves of a moon that can hide it.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial, Vector4 } from "three";
import type { GameEvent, GameState, V3, WorldSpec } from "../../../contract.ts";
import { CUP, type Planet } from "../../../sim/bosses/blackhole.ts";
import { SHADE, look, shadeUnder } from "../../kit.ts";
import { HALL, PLANETS } from "./stuff.ts";

const R = 0.56, MANY = 6;
/** Which part a point belongs to. */
const BALL = 0, RING = 1, FLAME = 2, UPPER = 3, LOWER = 4;
function shape(round: number): BufferGeometry {
  const p: number[] = [], k: number[] = [], index: number[] = [], net = (slot: number, part: number, nu: number, nv: number, at: (u: number, v: number) => V3) => { const first = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...at(i / nu, j / nv)); k.push(slot, part); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = first + j * (nu + 1) + i; index.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } };
  const n = (x: number) => Math.round(x * round), dir = (u: number, b: number): V3 => { const a = u * Math.PI * 2; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
  for (let s = 0; s < MANY; s++) {
    net(s, BALL, n(32), n(20), (u, v) => dir(u, (v - 0.5) * Math.PI)); net(s, RING, n(36), 1, (u, v) => { const a = u * Math.PI * 2, q = 1.32 + 0.6 * v; return [Math.sin(a) * q, 0, Math.cos(a) * q]; });
    net(s, UPPER, n(24), n(8), (u, v) => dir(u, v * Math.PI / 2)); net(s, LOWER, n(24), n(8), (u, v) => dir(u, -v * Math.PI / 2));
    // Flames: cones all around.
    for (let i = 0; i < 16; i++) { const y = 0.94 - (i + 0.5) / 16 * 1.88, a = i * 2.4, c = Math.sqrt(1 - y * y), d: V3 = [Math.sin(a) * c, y, Math.cos(a) * c], x: V3 = [Math.cos(a), 0, -Math.sin(a)], z: V3 = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]], long = i % 2 ? 1.72 : 1.5; net(s, FLAME, 5, 1, (u, v) => { const b = u * Math.PI * 2, w = 0.30 * (1 - v), h = 0.9 + (long - 0.9) * v; return [0, 1, 2].map((q) => d[q] * h + (x[q] * Math.cos(b) + z[q] * Math.sin(b)) * w) as unknown as V3; }); }
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aPart", new BufferAttribute(new Float32Array(k), 2)); g.setIndex(index); return g;
}
const VERTEX = /* glsl */ `
attribute vec2 aPart; uniform vec4 uPlace[${MANY}], uMore[${MANY}], uAxis[${MANY}]; varying vec3 vW, vN, vP; varying vec4 vKind;
void main() {
  int i = int(aPart.x + .5); float part = aPart.y; vec4 at = uPlace[i], more = uMore[i]; vec3 p = position, n = normalize(position); bool sun = more.x > .5; float show = 1.; vP = n;
  // more: 1 a sun, how far the shell has burst (0 shut, 1 gone, below 0 there is none), its turn, its look.
  if (part > .5 && part < 1.5) vP = p;
  if (part < .5) p *= sun ? 1.02 + .04 * sin(uTime2 * 7. + p.y * 6.) : 1.;
  else if (part < 1.5) { show = !sun && abs(more.w - 1.) < .5 ? 1. : 0.; n = vec3(0., 1., 0.); }
  else if (part < 2.5) { show = sun ? 1. : 0.; float l = length(p); if (l > 1.2) p *= 1. + .10 * sin(uTime2 * 9. + float(i) + p.x * 8. + p.y * 5.); }
  else { show = more.y >= 0. && more.y < 1. ? 1. : 0.; float side = part < 3.5 ? 1. : -1., k = max(more.y, 0.); p *= 1.16 * (1. - .5 * k * k); p.y += side * .025; float a = side * k * 2.4, c = cos(a), s = sin(a); p.xy = mat2(c, s, -s, c) * p.xy; n.xy = mat2(c, s, -s, c) * n.xy; p.x -= side * k * 2.6; p.y += k * 1.9 - k * k * 3.2; }
  float c = cos(more.z), s = sin(more.z); vec3 ax = uAxis[i].xyz;
  if (part < 2.5) { p = p * c + cross(ax, p) * s + ax * dot(ax, p) * (1. - c); n = n * c + cross(ax, n) * s + ax * dot(ax, n) * (1. - c); }
  p.xy = mat2(.95, .31, -.31, .95) * p.xy; n.xy = mat2(.95, .31, -.31, .95) * n.xy;
  vW = at.xyz + p * at.w * show; vN = n; vKind = vec4(part, sun ? 1. : 0., more.w, uAxis[i].w); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL}
${PLANETS}
varying vec3 vW, vN, vP; varying vec4 vKind;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.);
  if (vKind.y > .5 && vKind.x < 2.5) {
    // A hot sun: no light falls on it, it is light. Its skin boils.
    float b = n3(vP * 3.2 + vec3(0., uTime * .9, 0.)) * .6 + n3(vP * 7. - vec3(uTime * 1.4, 0., 0.)) * .4; col = mix(vec3(2.6, .55, .04), vec3(3.4, 2.1, .42), smoothstep(.30, .72, b)); if (vKind.x > 1.5) col = mix(vec3(3., 1.3, .16), vec3(2.2, .26, .02), smoothstep(.95, 1.5, length(vP) * 1.2 + edge * .5)); else col += vec3(.9, .35, .05) * edge + lensLight(n,v,lensXY(n,v),edge)*.55;
  } else {
    bool shell = vKind.x > 2.5;
    if (vKind.x > .5 && vKind.x < 1.5) {
      // Preserve radius before rotating the ring. Its two lips and dark
      // division must stay visible while the player kicks it.
      float d = length(vP.xz);
      col = mix(vec3(1.68,.82,.16),vec3(.60,.21,.54),smoothstep(1.43,1.75,d));
      col *= 1.-.76*(1.-smoothstep(.025,.072,abs(d-1.62)));
      col += vec3(.51,1.14,1.35)*smoothstep(1.80,1.87,d);
    } else col = paperweight(normalize(vP),n,v,shell ? 6. : vKind.z);
    col += (shell ? vec3(.5, .55, .7) : vec3(1., .82, .40)) * vKind.w * (.25 + .9 * edge * edge);
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createPlanets(spec: WorldSpec, round: number): { mesh: Mesh; centers: Vector4[]; kinds: Vector4[]; frame(dt: number, s: GameState, events: readonly GameEvent[], alpha: number): void; dispose(): void } {
  const list = () => Array.from({ length: MANY }, () => new Vector4()), place = list(), more = list(), axis = list(), g = shape(round);
  const m = new ShaderMaterial({ name: "little planets", side: DoubleSide, vertexShader: `uniform float uTime2;\n${VERTEX}`, fragmentShader: FRAGMENT, uniforms: { ...look, uTime2: look.uTime, uPlace: { value: place }, uMore: { value: more }, uAxis: { value: axis } } }), mesh = new Mesh(g, m); mesh.name = "little planets"; mesh.frustumCulled = false;
  const turn = new Float32Array(MANY), burst = new Float32Array(MANY).fill(-1), was: V3[] = Array.from({ length: MANY }, () => [0, 0, 0]), at: V3 = [0, 0, 0];
  for (const a of axis) a.set(0, 1, 0, 0);
  return {
    mesh, centers: place, kinds: more,
    frame(dt, s, _events, alpha) {
      const parts = s.boss?.id === "blackhole" ? s.boss.parts as Planet[] : undefined;
      for (let i = 0; i < MANY; i++) {
        const cup = spec.props[i].pos, p = parts?.[i], out = p ? undefined : s.peppers?.find((q) => q.id === spec.props[i].id); let size = 1, up = CUP, sun = 0, shell = -1, light = 0, roll = 0.35;
        if (p) {
          at[0] = p.pos[0]; at[1] = p.pos[1]; at[2] = p.pos[2]; const flying = p.act === "fly" || p.act === "orbit" || p.act === "out" || p.act === "loose";
          size = p.act === "none" ? 0 : p.act === "grow" ? Math.min(1, 0.4 + p.t * 2) : 1; sun = p.kind; if (flying) { roll = 9; const k = 1 - alpha; at[0] += (was[i][0] - at[0]) * k * 0.6; at[2] += (was[i][2] - at[2]) * k * 0.6; }
          if (p.act === "orbit") size = Math.min(1, 0.72 + 0.28 * Math.max(0, Math.hypot(at[0] - s.boss!.pos[0], at[2] - s.boss!.pos[2]) - 1.2) / 2);
          if (p.shell) { burst[i] = 0; shell = 0; } else if (burst[i] >= 0) { burst[i] += dt / 0.55; shell = burst[i]; if (burst[i] >= 1) burst[i] = shell = -1; }
          // The one that a kick would send to him now shines at its edge.
          if (s.target === -2 - i) light = 0.55 + 0.35 * Math.sin(s.time * 9); if (p.act === "rest" && s.boss!.x.pull > 0.3) { at[0] += Math.sin(s.time * 23 + i) * 0.02 * s.boss!.x.pull; at[1] += Math.abs(Math.sin(s.time * 11 + i)) * 0.03 * s.boss!.x.pull; }
        } else if (out) { at[0] = out.pos[0]; at[1] = out.pos[1]; at[2] = out.pos[2]; roll = 11; }
        else { const grown = s.props[i]?.left ?? 1; at[0] = cup[0]; at[1] = up; at[2] = cup[2]; size = grown >= 1 ? 1 : 0.18 + 0.7 * grown; if (s.prop === spec.props[i].id) light = 0.55 + 0.35 * Math.sin(s.time * 9); }
        turn[i] += dt * roll; const dx = at[0] - was[i][0], dz = at[2] - was[i][2], d = Math.hypot(dx, dz); if (d > 0.03 && d < 3) axis[i].set(dz / d, 0, -dx / d, 0); axis[i].w = light;
        place[i].set(at[0], at[1], at[2], R * size); more[i].set(sun, shell, turn[i], i); was[i][0] = at[0]; was[i][1] = at[1]; was[i][2] = at[2];
        if (size > 0 && Math.hypot(at[0] - cup[0], at[2] - cup[2]) > 0.8) shadeUnder([at[0], at[1] - R, at[2]], R * 0.9); else shadeUnder([cup[0], 0, cup[2]], 0.62, 0.8);
      }
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
