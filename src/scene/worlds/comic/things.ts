/**
 * Everything that stands on the page: walls of thick ink, the doors, the burst in the middle, two speech bubbles, staples, and the
 * other pages around. The shapes come from art/world/comic.py and wear one material: print, wet ink or metal, one flag per point.
 */
import { DoubleSide, Group, Mesh, ShaderMaterial, Vector3, Vector4, type BufferGeometry, type Matrix4 } from "three";
import type { GameEvent, WorldSpec } from "../../../contract.ts";
import { merged, put } from "../../home/models.ts";
import { movingMesh, type Moving } from "../../home/moving.ts";
import { SHADE, look, type Pack } from "../../kit.ts";
import type { Look } from "./looks.ts";
import { PRINT, ink, type Prints } from "./print.ts";

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aFlag; uniform vec4 uHit; varying vec3 vW, vN, vL, vLN; varying vec2 vUv2; varying vec4 vFlag; varying float vReady;
#ifdef MOVES
attribute vec4 aMove;
#endif
void main() {
  vec3 p = position, n = normal; mat4 at = modelMatrix; vReady = 0.; vL = position; vLN = normal; vUv2 = uv; vFlag = aFlag;
  #ifdef MOVES
    // The cushion breathes. After a hit it sinks in, jumps out again and trembles, and the leaf shivers on its hinge.
    at = at * instanceMatrix; float hit = exp(-aMove.z * 5.) * cos(aMove.z * 34.), side = sign(p.z);
    p.z += side * aFlag.w * (.035 * sin(uTime * 2.4 + aMove.w * 2.) - .34 * hit); p.z += hit * .05 * p.x; vReady = aMove.y;
  #endif
  vec4 q = at * vec4(p, 1.); vW = q.xyz; vN = normalize(mat3(at) * n);
  gl_Position = projectionMatrix * viewMatrix * q;
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
// Doors and borders are flat and bright. Close to the eye one would fill a quarter of the picture.
#define SHADE_NEAR 3., 4.4
${SHADE}
${PRINT}
uniform sampler2D uThings; uniform vec3 uInks[13], uInk, uEdge; varying vec3 vW, vN, vL, vLN; varying vec2 vUv2; varying vec4 vFlag; varying float vReady;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n;
  vec3 a = abs(vLN); vec2 flat_ = a.y > max(a.x, a.z) ? vL.xz : a.x > a.z ? vL.zy : vL.xy; float key = dot(n, uKey), far = step(20., length(vW.xz)), period = mix(.17, .55, far); vec3 col;
  if (vFlag.x < .25) {
    vec4 t = texture2D(uThings, vUv2); vec3 main_ = uInks[int(vFlag.y * 15. + .5)], second = uInks[int(vFlag.z * 15. + .5)]; float reach = far > .5 ? .4 : .1;
    vec3 deep = main_ * vec3(.50, .36, .55); col = mix(main_, deep, dots(flat_, period, t.b)); col = mix(col, second, edgeOf((t.g - .5) * reach)); col = mix(col, deep, edgeOf((t.a - .5) * reach));
    // The side in the light is flat color. Then come dots, and then black. Pages far away, bare paper and the cushions of the doors stay readable.
    float tone = (1. - smoothstep(-.25, .42, key)) * (1. - step(vFlag.y, .07) * step(.06, vFlag.y)); col = mix(col, uInk, dots(flat_ + .05, period, tone * mix(.94, .26, max(max(far, step(.001, vFlag.w)), 1. - step(.03, vFlag.y))))); col = mix(col, uInk, edgeOf((t.r - .5) * reach));
    col *= 1. + vReady * (.25 + .20 * sin(uTime * 9.));
  } else if (vFlag.x < .75) {
    // Wet ink: black, with one hard bright spot from the lamp and the color of the sky on its edges.
    float shine = dot(n, normalize(uKey + view)), rim = 1. - max(dot(n, view), 0.); col = uInk + vec3(.020, .018, .045) * smoothstep(.3, .9, n.y * .6 + key * .5);
    col += vec3(.75, .80, .95) * edgeOf((shine - .955) * .3) * .8 + uEdge * smoothstep(.62, .95, rim) * (.4 + .6 * step(0., key));
    col = mix(col, vec3(1.7, 1.6, 1.25), vReady * (.78 + .22 * sin(uTime * 9.)));
  } else {
    vec3 r = reflect(-view, n); col = mix(uInk, uInks[10], edgeOf((r.y + .15) * .3)); col = mix(col, vec3(1.35), edgeOf((dot(r, uKey) - .86) * .3)); col = mix(col, uInk, dots(flat_, period * .7, (1. - smoothstep(-.4, .2, key)) * .8));
  }
  float night = smoothstep(22., 60., length(vW.xz)) * .55; col = mix(col, uInks[7] * .45, dots(flat_, period, night) * far);
  gl_FragColor = vec4(shadeFinish(col + col * spotLight(vW, n) * .3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Pages around the town: heading of their place, distance, size, lean to the side. */
const AROUND = Array.from({ length: 13 }, (_, i) => ({ a: (i + 0.5) / 13 * Math.PI * 2, r: 33 + (i * 7) % 3 * 2.4, k: 0.82 + (i * 5) % 4 * 0.09, lean: ((i * 11) % 5 - 2) * 0.045 }));

export function createThings(pack: Pack, prints: Prints, style: Look, spec: WorldSpec, doors: Moving[]) {
  const root = new Group(), made: { dispose(): void }[] = [], near: { geometry: BufferGeometry; at: Matrix4 }[] = [], keep = <T extends { dispose(): void }>(x: T): T => { made.push(x); return x; };
  const add = (list: typeof near, name: string, at: Matrix4) => list.push({ geometry: pack.geometry(name), at });
  let bubbles = 0;
  for (const s of spec.solids) add(near, s.look === "panel-border" && s.shape.kind === "box" ? `border${s.shape.w}` : s.look === "bubble" ? `bubble${bubbles++ % 2}` : s.look, put(s.pos[0], 0, s.pos[2], s.turn + Math.PI));
  for (const d of doors) add(near, "hinge", put(d.spec.pos[0], 0, d.spec.pos[2]));
  const jail = spec.jail.pos; add(near, "halo", put(jail[0], 0, jail[2] - 4.6)); for (const z of [-11, 11]) add(near, "staple", put(-26.2, 0, z, Math.PI, 1.3));

  const uniforms = { ...look, uThings: { value: prints.things }, uInks: { value: style.inks.map(ink) }, uInk: { value: ink(style.black) }, uEdge: { value: new Vector3(...style.rim) }, uHit: { value: new Vector4(0, 0, 0, 9) } };
  const still = keep(new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, side: DoubleSide })), moving = keep(new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, side: DoubleSide, defines: { MOVES: 1 } }));
  const put_ = (name: string, list: typeof near) => { const mesh = new Mesh(keep(merged(list)), still); mesh.name = name; root.add(mesh); };
  put_("things", near);
  put_("desk", [["bottle", 27, -45, 0.5, 1], ["pencil", -31, -43, 0.3, 1], ["pencil", 46, 22, 1.2, 0.9], ["bottle", -44, 30, 2.4, 0.9]].map(([name, x, z, h, k]) => ({ geometry: pack.geometry(name as string), at: put(x as number, -0.3, z as number, (h as number) + Math.PI, k as number) })));
  // Four groups of pages, so that those behind the camera cost nothing.
  if (style.pages) for (let q = 0; q < 4; q++) put_("pages", AROUND.flatMap((p, i) => (Math.floor(p.a / (Math.PI / 2)) === q ? [{ geometry: pack.geometry(`sheet${i % 4}`), at: put(Math.sin(p.a) * p.r, -0.3, -Math.cos(p.a) * p.r, p.a + Math.PI + p.lean * 3, p.k) }] : [])));
  // One draw call for each width of door.
  const widths = [...new Set(doors.map((d) => d.spec.solid!.w))], leaves = widths.map((w) => { const x = movingMesh(doors.filter((d) => d.spec.solid!.w === w), pack.geometry(`door${Math.round(w * 10)}`), moving); x.mesh.name = "doors"; root.add(x.mesh); made.push(x.mesh); return x; });
  return { root, frame(_events: GameEvent[]) { for (const l of leaves) l.update(); }, dispose() { for (const x of made) x.dispose(); } };
}
