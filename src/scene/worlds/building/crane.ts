/**
 * What moves on the building site: the arm of the crane with its trolley and rope, the big magnet, and the two pedals. One draw call. Everything follows the parts in `boss.parts` or `idea.parts` (sim/magnet.ts).
 * aKind.x: what it is made of (stuff.ts). aKind.y: to which part it belongs, see PART. The place of a point is in the space of its part.
 */
import { DoubleSide, Matrix4, Mesh, ShaderMaterial, Vector4, type BufferGeometry } from "three";
import type { GameState, V3, WorldSpec } from "../../../contract.ts";
import { MIDDLE, PEDALS } from "../../../worlds/building.ts";
import { SHADE, look } from "../../kit.ts";
import { Sewing, dye } from "../felt/shape.ts";
import { CREAM, INK, MUSTARD, STEEL } from "./light.ts";
import { EDGE, GUM, METAL, PAINT, SURFACE } from "./stuff.ts";
import { of, put } from "./things.ts";

const PART = { arm: 0, trolley: 1, rope: 2, magnet: 3, foot: 4, dome: 6 };
/** The magnet is violet with silver ends, and so are the pedals: they belong together. */
export const VIOLET = dye("#7d5cf0");
const SILVER = dye("#eef2ff");
/** The arm lies so high, and the magnet is so tall from its ends to its eye. */
const ARM = 12.6, TALL = 2.35;
const line = (n: number, at: (k: number) => V3): V3[] => Array.from({ length: n + 1 }, (_, i) => at(i / n));
function build(fine: boolean): BufferGeometry {
  const on = new Sewing(), n = fine ? 6 : 4;
  // The arm lies along +x: three long rails with struts, a short end with weights, a cabin where it turns.
  on.place(put(0, 0, 0), false); for (const [y, z] of [[0, 0.55], [0, -0.55], [1, 0]]) on.tube([[-6, y, z], [27, y * 0.75, z]], 0.09, n, of(PAINT, MUSTARD, PART.arm));
  for (let x = -6, i = 0; x < 26.5; x += 1.5, i++) { on.tube([[x, 0, 0.55], [x + 0.75, 0.95, 0], [x, 0, -0.55]], 0.05, 4, of(PAINT, MUSTARD, PART.arm)); on.tube([[x + 0.75, 0.95, 0], [x + 1.5, 0, i % 2 ? 0.55 : -0.55]], 0.05, 4, of(PAINT, MUSTARD, PART.arm)); }
  on.place(put(-4.8, -0.5, 0), false).block(2, 1.5, 1.4, 0.1, of(PAINT, INK, PART.arm)); on.place(put(0.4, -0.95, 1.1), false).block(1.7, 1.7, 1.5, 0.14, of(PAINT, CREAM, PART.arm)); on.place(put(0.7, -0.75, 1.88), false).block(1, 0.8, 0.08, 0.02, of(METAL, dye("#8fd0e6"), PART.arm)); on.place(put(0, 0, 0), false).tube([[0, 0, 0], [0, 3, 0]], 0.13, n, of(PAINT, MUSTARD, PART.arm)); for (const x of [-5.5, 14, 24]) on.tube([[0, 3, 0], [x, 0.9, 0]], 0.04, 4, of(METAL, INK, PART.arm));
  on.place(put(0, 0, 0), false).block(1.3, 0.35, 1.4, 0.06, of(PAINT, INK, PART.trolley)); on.lathe([[0.001, -0.5], [0.22, -0.45], [0.22, -0.2], [0.001, -0.15]], fine ? 12 : 7, of(METAL, STEEL, PART.trolley));
  for (const x of [-0.12, 0.12]) on.tube([[x, 0, 0], [x, 1, 0]], 0.035, 4, of(METAL, INK, PART.rope));
  on.place(put(0, 0, 0), false); const eye = line(10, (k): V3 => [Math.cos(k * 6.283) * 0.2, TALL + 0.05 + Math.sin(k * 6.283) * 0.2, 0]); on.tube(eye, 0.07, 6, of(METAL, STEEL, PART.magnet));
  shoe(on, 0.86, 0.38, 1.05, fine, PART.magnet);
  // The pedals: a foot of steel with a rubber ring, and a dome with a small magnet on it.
  for (const i of [0, 1]) {
    on.place(put(0,0,0)).lathe([[1.25,0],[1.25,.137],[1.22,.158],[1.05,.26],[.92,.26],[.89,.12]],fine?30:18,
      (k)=>of(k===0?EDGE:k<3?GUM:METAL,k<3?INK:STEEL,PART.foot+i),(u,y)=>[u*38,y/.137]);
    on.lathe([[0.88, 0.1], [0.88, 0.36], [0.74, 0.5], [0.45, 0.58], [0.001, 0.6]], fine ? 28 : 16, of(PAINT, VIOLET, PART.dome + i)); on.place(put(0, 0.6, 0.36, 0, 0.02)); flat(on, fine, PART.dome + i);
  }
  return on.done();
}
/** The big one: bow and legs of paint, ends of silver. */
function shoe(on: Sewing, r: number, thick: number, leg: number, fine: boolean, part: number): void {
  // Three layers follow the same horseshoe as the silver ends. Each cut
  // has its own strip of fluting, running all the way around the bend.
  const arc=fine?20:12, depth=.3;
  on.place(put(0,0,0),false);
  function trace(t:number, offset:number, z:number):V3 {
    const a=Math.PI*Math.min(1,Math.max(0,t)), q=r+offset;
    const y=leg+Math.sin(a)*q;
    return [-Math.cos(a)*q,y-Math.max(0,-t,t-1)*arc*leg*.56,z];
  }
  for (const k of [-1,1]){
    const profile=[[thick,-depth],[thick,depth],[thick*.86,depth+.046],[thick*.73,depth+.046]];
    for(let j=0;j<3;j++){
      const [x0,z0]=profile[j],[x1,z1]=profile[j+1];
      for(const face of j===0?[1]:[-1,1]){
        on.surface(arc+2,1,(u,v)=>({
          p:trace((u*(arc+2)-1)/arc,k*(x0+(x1-x0)*v),face*(z0+(z1-z0)*v)),
          m:[u*(k===1?22:13),v]
        }),of(j===0?EDGE:PAINT,VIOLET,part),[0,leg,0]);
      }
    }
    on.surface(arc+2,1,(u,v)=>({
      p:trace((u*(arc+2)-1)/arc,(2*v-1)*thick*.73,k*(depth+.046)),
      m:[u*3.,v*.53]
    }),of(PAINT,VIOLET,part),[0,leg,0]);
    on.place(put(k*r,leg*.229,0),false).block(thick*2.07,leg*.473,.71,.036,of(METAL,SILVER,part));
    on.place(put(0,0,0),false);
  }
}
/** The little sign on a pedal lies flat and looks up. */
function flat(on: Sewing, fine: boolean, part: number): void { const bow = line(fine ? 10 : 6, (k): V3 => [-Math.cos(k * Math.PI) * 0.27, 0, 0.36 + Math.sin(k * Math.PI) * 0.27]); on.tube([[-0.27, 0, 0.08], ...bow, [0.27, 0, 0.08]], 0.1, fine ? 7 : 5, of(PAINT, SILVER, part)); }

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SURFACE}
uniform float uFeel; uniform vec4 uPedal; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  // The magnet stays whole when it holds him: a hole in it would look broken. Only right before the lens it fades.
  if (vKind.y > 2.5 && vKind.y < 3.5) shadeNear(vW); else shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; vec4 s = madeOf(vKind.x, vM, vTint.rgb, vW, n); float part = vKind.y, edge = 1. - max(dot(n, v), 0.); edge *= edge;
  vec3 col = s.rgb * shadeLight(vW, n) * vTint.a + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 34.) * s.a * .45 + uSkyLow * edge * edge * s.a * .5;
  // Iron is near: the ends of the magnet and the domes of the pedals shine in mint, softly up and down.
  float beat = .62 + .38 * sin(uTime * 7.); vec3 mint = vec3(.16, 1.30, .85);
  if (part > 2.5 && part < 3.5) col += mint * uFeel * (step(1.5, vKind.x) * step(vKind.x,2.5) * .55 + edge * .5) * beat; else if (part > 5.5) col = mix(col, vec3(.10, .95, .62) * (.65 + .5 * max(n.y, 0.)) + s.rgb * .25, uFeel * beat * .85 * step(vTint.r, .8));
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uArm; uniform float uTrolley, uLift; uniform vec4 uAt, uSway, uPedal, uPedalAt; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  // It must not hang before the face of the camera: while it waits, the crane pulls it up there. Its shadow still says where it is.
  vec3 p = position, n = normal, hook = uAt.xyz; float k = aKind.y; hook.y += 4.2 * uLift * (1. - smoothstep(7., 11., distance(cameraPosition.xz, uAt.xz)));
  if (k < 1.5) { p.x += k * uTrolley; vW = (uArm * vec4(p, 1.)).xyz; n = mat3(uArm) * n; }
  else if (k < 2.5) { vec3 top = (uArm * vec4(uTrolley + p.x, -.4, p.z, 1.)).xyz, end = hook + vec3(p.x * .3, ${(TALL + 0.2).toFixed(2)}, p.z); vW = mix(top, end, p.y); }
  else if (k < 3.5) { float a = uSway.x, c = cos(a), s = sin(a), b = uSway.y, d = cos(b), e = sin(b); vec3 q = p - vec3(0., ${TALL.toFixed(2)}, 0.); q.xy = mat2(c, s, -s, c) * q.xy; n.xy = mat2(c, s, -s, c) * n.xy; q.xz = mat2(d, e, -e, d) * q.xz; n.xz = mat2(d, e, -e, d) * n.xz; vW = q + vec3(0., ${TALL.toFixed(2)}, 0.) + hook; }
  else { float right = mod(k, 2.); vec2 at = right > .5 ? uPedalAt.zw : uPedalAt.xy; if (k > 5.5) p.y -= .24 * (right > .5 ? uPedal.y : uPedal.x); vW = p + vec3(at.x, 0., at.y); }
  vN = n; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
export type Crane = { mesh: Mesh; /** For the sand: place, height, and how much it feels, eased. */ now: Vector4; frame(dt: number, state: GameState, time: number): void; dispose(): void };
export function createCrane(spec: WorldSpec, low: boolean): Crane {
  const tower = spec.solids.find((s) => s.look === "crane")!, arm = new Matrix4(), at = new Vector4(MIDDLE[0], 4.4, MIDDLE[2], 0), sway = new Vector4(), pedal = new Vector4(), now = new Vector4(MIDDLE[0], MIDDLE[2], 4.4, 0), uniforms = { ...look, uArm: { value: arm }, uTrolley: { value: 10 }, uAt: { value: at }, uSway: { value: sway }, uPedal: { value: pedal }, uPedalAt: { value: new Vector4(PEDALS[0][0], PEDALS[0][2], PEDALS[1][0], PEDALS[1][2]) }, uFeel: { value: 0 }, uLift: { value: 1 } };
  const g = build(!low), m = new ShaderMaterial({ name: "crane", side: DoubleSide, uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "crane"; mesh.frustumCulled = false; let x = at.x, y = at.y, z = at.z, was = at.x, wasZ = at.z;
  return {
    mesh, now,
    frame(dt, state, time) {
      const parts = state.boss?.id === "digger" ? state.boss.parts : state.idea?.parts, p = parts?.[0]; if (p) { const k = p.act === "drop" ? 1 : 1 - Math.exp(-dt * 24); x += (p.pos[0] - x) * k; y += (p.pos[1] - y) * (p.act === "clang" ? 1 : k); z += (p.pos[2] - z) * k; }
      const feels = p?.act === "feel" ? 1 : 0, shakes = feels * Math.sin(time * 38) * 0.03, hit = p?.act === "clang" ? Math.exp(-p.t * 7) * Math.sin(p.t * 30) * 0.10 : 0; now.w += (feels - now.w) * Math.min(1, dt * 14); uniforms.uFeel.value = now.w; const waits = !p || p.act === "swing" || p.act === "feel" ? 1 : 0; uniforms.uLift.value += (waits - uniforms.uLift.value) * Math.min(1, dt * (waits ? 3 : 14));
      const vx = dt > 0 ? (x - was) / dt : 0, vz = dt > 0 ? (z - wasZ) / dt : 0; was = x; wasZ = z; sway.x += (Math.max(-0.25, Math.min(0.25, -vx * 0.035)) - sway.x) * Math.min(1, dt * 4); sway.y = 0.12 * Math.sin(time * 0.6) + Math.max(-0.2, Math.min(0.2, vz * 0.02)); at.set(x + shakes, y + hit, z, 0); now.x = x; now.y = z; now.z = y;
      const dx = x - tower.pos[0], dz = z - tower.pos[2]; uniforms.uTrolley.value = Math.hypot(dx, dz); arm.makeRotationY(Math.atan2(-dz, dx)).setPosition(tower.pos[0], ARM, tower.pos[2]);
      for (const i of [0, 1]) { const goal = parts?.[i + 1]?.act === "down" ? 1 : 0, key = i ? "y" : "x"; pedal[key] += (goal - pedal[key]) * Math.min(1, dt * 22); }
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
