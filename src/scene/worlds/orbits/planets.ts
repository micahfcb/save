/** The three planets, for the waves and for the boss: enamel globes. The rose planet carries cream bands, the blue globe has gilded meridians and a small moon, and the green and gold one opens a ring when it is home. And the comet of stage 3, a hot lump with a tail that breaks into crumbs. One draw call. What they do: src/sim/bosses/quasar-planets.ts. */
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial, Vector4 } from "three";
import type { GameState, V3 } from "../../../contract.ts";
import { ORBITS, orbitPlace } from "../../../sim/bosses/quasar-planets.ts";
import { SHADE, look, shadeUnder } from "../../kit.ts";
import { ENGRAVING } from "./engraving.ts";
import { HUES } from "./plaza.ts";
import { dark } from "./light.ts";

/** Which part a point belongs to. */
const BALL = 0, RING = 1, MOON = 2, HEAD = 3, TAIL = 4, CRUMB = 5, CRUMBS = 8;
/** The way back up along which the comet comes, how far away it begins, and how long its crumbs fly. */
const FROM: V3 = [-0.42, 0.74, -0.525], FAR = 30, BREAKS = 0.7;
/** How high above the ground a planet floats when it is home. */
export const FLOATS = 0.45;
/** A planet that is home is a little smaller, and in the dark a small lamp, so that nobody loses sight of him behind it. */
const HOME = 0.82, LAMP = 0.62;
/** Where a planet lies, by its angle: in the picture of the end the parts of a boss are moved behind the bars. */
const spot: V3 = [0, 0, 0];
function shape(round: number): BufferGeometry {
  const p: number[] = [], k: number[] = [], index: number[] = [], net = (slot: number, part: number, nu: number, nv: number, at: (u: number, v: number) => V3) => { const first = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...at(i / nu, j / nv)); k.push(slot, part); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = first + j * (nu + 1) + i; index.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } }, n = (x: number) => Math.round(x * round);
  const dir = (u: number, v: number): V3 => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
  for (let s = 0; s < 3; s++) net(s, BALL, n(26 + s * 3), n(16 + s * 2), dir);
  net(1, MOON, n(12), n(8), dir); net(2, RING, n(44), 2, (u, v) => { const a = u * Math.PI * 2, q = 1.28 + 0.52 * v; return [Math.sin(a) * q, 0, Math.cos(a) * q]; });
  net(3, HEAD, n(18), n(12), dir); net(3, TAIL, n(20), n(8), (u, v) => { const a = u * Math.PI * 2, q = (1 - v) ** 0.7; return [Math.sin(a) * q, Math.cos(a) * q, v]; }); for (let i = 0; i < CRUMBS; i++) net(3, CRUMB + i, n(7), n(5), dir);
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aPart", new BufferAttribute(new Float32Array(k), 2)); g.setIndex(index); return g;
}
const VERTEX = /* glsl */ `
attribute vec2 aPart; uniform vec4 uPlace[4], uMore[4]; uniform float uTime; varying vec3 vW, vN, vP; varying vec3 vKind;
void main() {
  // uPlace: middle and radius. uMore: x and z of the axle, how far it has rolled, how much it is home.
  int i = int(aPart.x + .5); vec4 at = uPlace[i], more = uMore[i]; vec3 p = position, n = normalize(position), ax = vec3(more.x, 0., more.y); vP = position; float c = cos(more.z), s = sin(more.z);
  if (aPart.y < .5) { p = p * c + cross(ax, p) * s + ax * dot(ax, p) * (1. - c); n = p; }
  else if (aPart.y < 1.5) { float k = more.w, t = uTime * .5; p *= .7 + .3 * k; n = vec3(0., 1., 0.); p.xy = mat2(.93, .36, -.36, .93) * p.xy; n.xy = mat2(.93, .36, -.36, .93) * n.xy; if (k < .02) p = vec3(0.); }
  else { float t = uTime * 1.5; p = p * .24 * more.w + vec3(sin(t) * 1.62, .35 * cos(t), cos(t) * 1.62) * more.w; }
  // The comet. uMore: how fast it is there (0 to 1), and how far it has broken (0 to 1).
  if (aPart.y > 2.5) {
    vec3 t = vec3(-0.42, 0.74, -0.525), r = normalize(cross(t, vec3(0., 1., 0.))), u = cross(r, t); float broken = more.y; p = position;
    if (aPart.y < 3.5) { p *= (1. + .10 * sin(p.x * 7. + p.y * 5.) * sin(p.z * 6.)) * (1. - step(.001, broken)); n = normalize(position); }
    else if (aPart.y < 4.5) { float w = 1.16 + .10 * sin(atan(p.x, p.y) * 5. + uTime * 9.); p = ((r * p.x + u * p.y) * w + t * (p.z * 5.6 - .25)) * (1. - step(.001, broken)); n = normalize(r * position.x + u * position.y + t * .2); }
    else { float k = aPart.y - 5., a = k * .785 + .3; p = position * .30 * (1. + .4 * sin(k * 5.)) * (1. - broken) * step(.001, broken) + vec3(sin(a), 0., cos(a)) * 3.4 * broken + vec3(0., (2.2 + sin(k * 9.)) * broken * (1.5 - 1.9 * broken) * 2.4, 0.); }
  }
  vW = at.xyz + p * at.w; vN = n; vKind = vec3(float(i), aPart.y, more.w); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${ENGRAVING}
uniform float uDark; varying vec3 vW, vN, vP; varying vec3 vKind;
float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), hue = vKind.x < .5 ? vec3(${HUES[0].join(", ")}) : vKind.x < 1.5 ? vec3(${HUES[1].join(", ")}) : vec3(${HUES[2].join(", ")}), col = hue; if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.), home = vKind.z;
  if (vKind.y > 1.5) col = vec3(.85, .84, .90) * (.75 + .35 * step(.45, n3(vP * 4.)));
  else if (vKind.y > .5) { float r = length(vP.xz); if (r < 1.36 || (r > 1.55 && r < 1.60)) discard; col = mix(vec3(1., .74, .28), vec3(1., .92, .66), step(.5, fract(r * 9.))); }
  else {
    // Latitude bands and a small brass sector scale turn with the enamel spheres.
    vec3 q = normalize(vP);
    float a = atan(q.x, q.z), wide = max(.0035, length(fwidth(q)) * .56);
    vec3 brass = vec3(.79, .51, .20);
    float seam = groove(abs(q.y) - .64, .011, wide);
    float ticks = graduation(a, 24., sqrt(max(.08, 1. - q.y * q.y)), .012, wide);
    ticks *= smoothstep(.41, .43, abs(q.y)) * (1. - smoothstep(.58, .6, abs(q.y)));
    if (vKind.x < .5) {
      float slant = dot(q, normalize(vec3(.36, 1., -.24)));
      float belt = 1. - smoothstep(.26, .29, abs(slant));
      col = mix(vec3(.67, .071, .21), vec3(.92, .44, .50), belt * .91);
      float cream = groove(abs(slant) - .32, .054, wide);
      col = mix(col, vec3(.96, .81, .65), cream);
    } else if (vKind.x < 1.5) {
      float region = smoothstep(.49, .54, n3(vP * 2.05 + 4.));
      col = mix(vec3(.09, .33, .68), vec3(.21, .56, .67), region * .87);
      float meridian = graduation(a, 8., sqrt(max(.04, 1. - q.y * q.y)), .008, wide);
      col = mix(col, vec3(.68, .83, .78), meridian * (1. - smoothstep(.78, .91, abs(q.y))) * .32);
      col = mix(col, vec3(.76, .84, .82), smoothstep(.81, .88, abs(q.y)));
    } else {
      float swept = q.y + .10 * q.x - .06 * q.z;
      float bands = smoothstep(-.15, .15, sin(swept * 12.));
      col = mix(vec3(.16, .49, .10), vec3(.65, .64, .20), bands * .82);
      col = mix(col, vec3(.40, .52, .12), groove(swept, .10, wide));
    }
    col = mix(col, brass, max(seam * .85, ticks * .7));
  }
  if (vKind.y > 2.5) { float hot = n3(vP * 3.4 + 2.); col = mix(vec3(.30, .06, .10), vec3(1.3, .48, .10), smoothstep(.42, .56, hot)); if (vKind.y > 3.5 && vKind.y < 4.5) { float run = n3(vec3(atan(vP.x, vP.y) * 2.2, 3., vP.z * 5. - uTime * 7.)); if (run < vP.z * .95 - .05) discard; col = mix(vec3(1.7, 1.15, .42), vec3(1.4, .26, .22), clamp(vP.z * 1.3 + run * .4 - .2, 0., 1.)); } gl_FragColor = vec4(shadeFinish(mix(col, col * shadeLight(vW, n), vKind.y > 3.5 && vKind.y < 4.5 ? 0. : .55) + vec3(1.2, .45, .12) * pow(edge, 2.) * .7, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
    return; }
  // A fired enamel glaze catches the sky along the edges.
  vec3 light = shadeLight(vW, n); col = col * (light * 1.02 + .10) * (1. - .28 * pow(edge, 2.)); col += skyMirror(reflect(-v, n), .12) * (.048 + .40 * pow(edge, 3.)); col += uKeyColor * (pow(max(dot(n, normalize(uKey + v)), 0.), 96.) * 1.78 + .14 * pow(max(dot(n, normalize(uKey + v)), 0.), 14.));
  if (vKind.y < .5) col += hue * home * (.22 + 1.1 * pow(edge, 2.)) * (.7 + .3 * sin(uTime * 3.)) + hue * uDark * (.35 + 1.4 * pow(edge, 1.6));
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createPlanets(round: number): { mesh: Mesh; frame(dt: number, s: GameState, alpha: number, time: number): void; dispose(): void } {
  const list = () => [0, 1, 2, 3].map(() => new Vector4()), place = list(), more = list(), g = shape(round), m = new ShaderMaterial({ name: "planets", side: DoubleSide, uniforms: { ...look, uDark: dark, uPlace: { value: place }, uMore: { value: more } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "planets"; mesh.frustumCulled = false;
  const was: V3[] = ORBITS.map(() => [0, 0, 0]), size = [0, 0, 0], up = [0, 0, 0], shown = [false, false, false], at: V3 = [0, 0, 0]; let last = 0, broken = 1, fell = false, small = 0;
  return {
    mesh,
    frame(dt, s, alpha, time) {
      const b = s.boss?.id === "quasar" ? s.boss : null, parts = b ? b.parts : s.idea?.parts, moved = s.time !== last; last = s.time; small += ((b && b.x.dark > 0.3 ? LAMP : HOME) - small) * (1 - Math.exp(-7 * dt));
      for (let i = 0; i < 3; i++) {
        const p = b ? parts?.[i] : i === 1 ? parts?.[0] : undefined, here = !!p && p.act !== "away"; if (!p || !here) { size[i] = Math.max(0, size[i] - dt * 4); place[i].w = ORBITS[i].ball * size[i]; shown[i] = false; if (size[i] <= 0) place[i].y = -50; continue; }
        orbitPlace(i, (b ? b.x : s.idea!.x)[`a${i}`] ?? 0, spot); const r = ORBITS[i].ball, home = p.act === "home"; if (!shown[i]) { was[i][0] = spot[0]; was[i][2] = spot[2]; } shown[i] = true; size[i] = Math.min(1, size[i] + dt * 3);
        const rest = moved || alpha < 1 ? 1 - alpha : 0; at[0] = spot[0] - (spot[0] - was[i][0]) * rest * 0.6; at[2] = spot[2] - (spot[2] - was[i][2]) * rest * 0.6; if (moved) { was[i][0] = spot[0]; was[i][2] = spot[2]; }
        up[i] += ((home ? 1 : 0) - up[i]) * (1 - Math.exp(-(home ? 6 : 9) * dt)); const float = up[i] * (FLOATS + 0.14 * Math.sin(time * 1.7 + i * 2)), hop = home ? 0.4 * Math.max(0, Math.sin(Math.min(1, p.t / 0.35) * Math.PI)) : 0, big = r * size[i] * (1 + (small - 1) * up[i]); at[1] = big + float + hop;
        // It rolls along its orbit, so its axle points to the middle.
        const dx = spot[0], dz = spot[2] + 1, d = Math.hypot(dx, dz) || 1; place[i].set(at[0], at[1], at[2], big); more[i].set(dx / d, dz / d, p.heading + (home ? time * 0.6 : 0), up[i]); shadeUnder([at[0], float, at[2]], big * 0.95);
      }
      // The comet falls along a line onto the planet, and breaks there.
      const c = b?.parts?.[3], falls = c?.act === "fall", to = place[3]; if (falls) { const k = 1 - Math.min(1, (c.t + (alpha - 1) / 60) / c.dur), far = k * FAR; to.set(c.pos[0] + FROM[0] * far, 1.1 + FROM[1] * far, c.pos[2] + FROM[2] * far, 1); broken = 0; } else if (fell) broken = 0.01; else if (broken < 1) broken = Math.min(1, broken + dt / BREAKS); fell = falls; if (!falls && (broken >= 1 || !b)) to.set(0, -50, 0, 0); more[3].set(0, broken, 0, 0);
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
