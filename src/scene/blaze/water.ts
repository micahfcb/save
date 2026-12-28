/**
 * Water that comes out of a hose: one round jet with foam at its end, and drops that fly. Two draw calls. The fire station uses it (worlds/firehouse/hoses.ts), and the hero for his power.
 */
import { DoubleSide, Mesh, ShaderMaterial, Vector4 } from "three";
import type { V3 } from "../../contract.ts";
import { SHADE, look } from "../kit.ts";
import { Sewing } from "../worlds/felt/shape.ts";
import { FOAM, WATER, createDrops } from "./drops.ts";

export type Water = {
  meshes: Mesh[];
  /** Water from here along this heading, `long` meters. `hits`: it has reached somebody. Call it in every frame while it runs. */
  jet(from: Readonly<V3>, heading: number, long: number, hits: boolean): void;
  /** So many drops fly up from here, so fast. */
  burst(at: Readonly<V3>, many: number, speed: number): void;
  frame(dt: number): void; reset(): void; dispose(): void;
};
const JET = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec3 vW, vN; varying vec2 vM; varying float vKind; uniform vec4 uJet, uPower;
float wHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
/** Closed round the jet: x counts in whole steps of \`round\`. */
float wNoise(vec2 p, float round_) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); float a = mod(i.x, round_), b = mod(i.x + 1., round_); return mix(mix(wHash(vec2(a, i.y)), wHash(vec2(b, i.y)), f.x), mix(wHash(vec2(a, i.y + 1.)), wHash(vec2(b, i.y + 1.)), f.x), f.y); }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float face = max(dot(n, v), 0.), a; vec3 c;
  if (vKind < .5) {
    float run = vM.y * uPower.x * 1.5 - uTime * 21., s = wNoise(vec2(vM.x * 7., run * .55), 7.) * .6 + wNoise(vec2(vM.x * 13., run * 1.3), 13.) * .4, white = smoothstep(.52, .72, s + vM.y * .10); c = mix(vec3(.05, .34, .95), vec3(.30, .72, 1.25), s); c = mix(c, vec3(1.25, 1.4, 1.5), white * .85 + pow(1. - face, 3.) * .35); a = mix(.92, .72, vM.y) * (1. - smoothstep(.90, 1., vM.y) * smoothstep(.25, .6, s));
  } else {
    // Foam: a crown that opens upward and tears.
    float s = wNoise(vec2(vM.x * 11., vM.y * 2.2 - uTime * 5.), 11.) * .65 + wNoise(vec2(vM.x * 23., vM.y * 5. - uTime * 9.), 23.) * .35; a = smoothstep(vM.y * .85, vM.y * .85 + .16, s) * .85 * (1. - smoothstep(.75, 1., vM.y)); c = mix(vec3(.35, .75, 1.2), vec3(1.3, 1.45, 1.55), smoothstep(.45, .75, s));
  }
  a *= uPower.y; if (a < .01) discard; c *= .72 + .3 * dot(shadeLight(vW, n), vec3(.33)); gl_FragColor = shadeBlend(vec4(c * a, a), vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const VERTEX = /* glsl */ `
uniform float uTime; uniform vec4 uJet, uPower; attribute vec2 aMeter, aKind; varying vec3 vW, vN; varying vec2 vM; varying float vKind;
void main() {
  vM = aMeter; vKind = aKind.x; float s = sin(uJet.w), c = -cos(uJet.w), v = aMeter.y, long_ = uPower.x; vec3 go = vec3(s, 0., c), side = vec3(-c, 0., s), p = position, w;
  float arc = v * (1. - v) * 4. * .055 * long_, end = mix(uJet.y, max(.35, uJet.y - .32), v * v);
  if (vKind < .5) { float r = (.105 + .26 * pow(v, 1.25) * min(1., long_ / 5.)) * (1. + .10 * sin(v * long_ * 3.4 - uTime * 26. + p.x * 2.)); w = vec3(uJet.x, end + arc, uJet.z) + go * v * long_ + (side * p.x + vec3(0., p.y, 0.)) * r; vN = side * p.x + vec3(0., p.y, 0.); }
  else { float k = uPower.z, r = (.30 + .95 * v) * (.75 + .4 * k); w = vec3(uJet.x, max(.35, uJet.y - .32), uJet.z) + go * (long_ - .10 - .45 * v * k) + (side * p.x + vec3(0., p.y, 0.)) * r; vN = normalize(side * p.x + vec3(0., p.y, 0.) - go * .7); }
  vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;
export function createWater(low: boolean): Water {
  const on = new Sewing(), round = low ? 8 : 14; on.surface(round, low ? 10 : 18, (u, v) => ({ p: [Math.cos(u * 6.2832), Math.sin(u * 6.2832), 0], m: [u, v] }), { is: 0, dye: [1, 1, 1] }); on.surface(low ? 10 : 18, 4, (u, v) => ({ p: [Math.cos(u * 6.2832), Math.sin(u * 6.2832), 0], m: [u, v] }), { is: 1, dye: [1, 1, 1] });
  const at = new Vector4(0, 1, 0, 0), power = new Vector4(1, 0, 0, 0), g = on.done(), m = new ShaderMaterial({ name: "water", transparent: true, depthWrite: false, premultipliedAlpha: true, side: DoubleSide, uniforms: { ...look, uJet: { value: at }, uPower: { value: power } }, vertexShader: VERTEX, fragmentShader: JET }), jet = new Mesh(g, m); jet.name = "water"; jet.frustumCulled = false; jet.renderOrder = 4;
  const drops = createDrops(low ? 46 : 110, low); let runs = 0, owed = 0;
  return {
    meshes: [jet, drops.mesh],
    jet(from, heading, far, hits) { at.set(from[0], from[1], from[2], heading); power.x = Math.max(0.1, far); power.z += ((hits ? 1 : 0.35) - power.z) * 0.2; runs = 2; },
    burst(q, n, speed) { drops.burst(q, Math.ceil(n * 0.6), speed, WATER); drops.burst(q, Math.floor(n * 0.4), speed, FOAM); },
    frame(dt) {
      // One frame more than the last call: a jet that nobody holds any more is gone at once, but softly.
      runs = Math.max(0, runs - 1); power.y += ((runs ? 1 : 0) - power.y) * Math.min(1, dt * (runs ? 22 : 12)); jet.visible = power.y > 0.01;
      if (runs) {
        const s = Math.sin(at.w), c = -Math.cos(at.w), roll = drops.roll; owed += dt * (low ? 34 : 80);
        while (owed > 1) { owed--; const end = roll() < 0.72, k = end ? power.x - 0.2 : power.x * roll(), h = roll() * 6.283, o = 0.8 + roll() * 2.4, on = end ? -2.2 : 5; drops.fly(at.x + s * k, Math.max(0.2, end ? at.y - 0.3 : at.y + 0.2), at.z + c * k, Math.sin(h) * o + s * on, 1.4 + roll() * 3.6, Math.cos(h) * o + c * on, roll() < 0.6 ? WATER : FOAM); }
      }
      drops.frame(dt);
    },
    reset() { drops.reset(); runs = 0; power.y = 0; }, dispose() { g.dispose(); m.dispose(); drops.dispose(); },
  };
}
