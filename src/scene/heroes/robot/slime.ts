/** The lump that he lobs, and the splash: a flat puddle with a thick rim and a crown of drops. Green like his cape, so that nobody takes it for lava. One draw call. */
import { IcosahedronGeometry, Vector4 } from "three";
import type { Tier } from "../../../contract.ts";
import { clay } from "../../cast/clay.ts";
import { drop, Kiln, linear, Muzzle, spot, step12, thing } from "../shared/body.ts";
import type { HeroPart } from "../types.ts";

const LIME = linear("#86cf26"), DEEP = linear("#3f9420"), LIGHT = linear("#d6f59a");
/** Kinds of points: 0 the lump, 1 drops, 2 the puddle (x angle, y 0 middle to 1 rim). */
function shapes(tier: Tier) {
  const k = new Kiln(), low = tier === "low"; k.add(new IcosahedronGeometry(1, low ? 2 : 4), LIME, 0, 0); for (let i = 0; i < 18; i += low || i > 9 ? 2 : 1) k.add(drop(tier), i % 3 ? LIME : LIGHT, 1, i);
  const round = low ? 28 : 64, rows = low ? [0, 0.6, 0.76, 0.84, 0.93, 1] : [0, 0.35, 0.62, 0.78, 0.88, 0.95, 1], at = rows.map((r) => Array.from({ length: round + 1 }, (_, i) => k.point((i / round) * Math.PI * 2, r, 0, 0, 1, 0, r < 0.7 ? DEEP : LIME, 2, 0)));
  for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i < round; i++) { const a = at[r][i], b = at[r][i + 1], c = at[r + 1][i], d = at[r + 1][i + 1]; k.tri(a, b, c); k.tri(b, d, c); }
  return k.fire();
}
/** uAt: middle, size. uGo: direction x, up, z, and the turn of the wobble. uEnd: 0 to 1 of the splash (below 0 before it), how far it reaches, step of time. */
const RUN = /* glsl */ `
  float kind = aTag.x, t = uEnd.x; p = vec3(0., -9., 0.); n = vec3(0., 1., 0.); gloss = .8;
  if (kind < .5) {
    if (t < 0.) { vec3 q = position, go = uGo.xyz; float w = .11 * sin(q.x * 4. + uGo.w) + .09 * sin(q.y * 5. - uGo.w * 1.3) + .08 * sin(q.z * 4.5 + uGo.w * .7); float along = dot(q, go); q = q * (1. + w) + go * along * .30; p = uAt.xyz + q * uAt.w; n = normalize(normal + .25 * vec3(cos(q.x * 4. + uGo.w), cos(q.y * 5. - uGo.w), 0.)); glow = .12; }
  } else if (kind < 1.5) {
    float i = aTag.y, s1 = fract(sin(i * 12.9) * 43.7), s2 = fract(sin(i * 7.3) * 91.3), a = i / 18. * 6.283 + s1 * .5;
    if (t < 0.) { if (i < 6.) { float f = fract(uEnd.z * 2.2 + i / 6.); p = uAt.xyz - uGo.xyz * (.5 + f * 1.5) * uAt.w * 1.6 + vec3(s1 - .5, s2 - .5 - f * .6, s2 - s1) * uAt.w + position * uAt.w * .34 * (1. - f); } }
    else { float out_ = uEnd.y * (.35 + .75 * (1. - (1. - t) * (1. - t))) * (.75 + .35 * s2), high = (1.5 + 1.3 * s1) * 4. * t * (1. - t) * .75; p = vec3(uAt.x, 0., uAt.z) + vec3(cos(a) * out_, high + .06, sin(a) * out_) + position * vec3(1., 1.25, 1.) * (.13 + .11 * s2) * (1. - smoothstep(.7, 1., t)); }
    n = normal; glow = .12;
  } else if (t >= 0.) {
    float a = position.x, r = position.y, lobes = 1. + .10 * sin(a * 5. + .7) + .07 * sin(a * 9. + 2.), open = 1. - pow(1. - min(t * 2.2, 1.), 3.), gone = 1. - smoothstep(.62, 1., t), far_ = uEnd.y * lobes * open * mix(.86, 1., gone), rim = exp(-pow((r - .84) / .09, 2.));
    float lift = (.05 + (.55 * (1. - smoothstep(.05, .5, t)) + .13) * rim * (1. + .35 * sin(a * 11.))) * gone; float wave = r < .7 ? .02 * sin(r * 16. - uEnd.z * 9.) : 0.; vec3 away = vec3(cos(a), 0., sin(a)); p = vec3(uAt.x, .02, uAt.z) + away * far_ * r + vec3(0., r > .99 ? 0. : lift + wave * gone, 0.); n = normalize(vec3(0., 1., 0.) + away * (r - .84) * 9. * rim); tint = mix(tint, vec3(.36, .68, .05), rim * .5); gloss = .30; glow = .0;
  }`;
const WET = /* glsl */ `vec3 r_ = reflect(-v, nn); col += (uFront * 1.8 + uKeyColor) * smoothstep(.88, .94, dot(r_, front)) * .3 + skyMirror(r_, .2) * base * (.05 + .4 * pow(1. - ndv, 4.));`;

export function createSlime(): HeroPart {
  const uAt = { value: new Vector4(0, 0, 0, 0.001) }, uGo = { value: new Vector4(0, 0, -1, 0) }, uEnd = { value: new Vector4(-1, 0, 0, 0) }, muzzle = new Muzzle();
  const mesh = thing("robot slime", shapes("low"), clay({ vertexColors: true, grain: "uv", grainScale: 0.8, grainDepth: 0.3, rim: 1.2, gloss: 0.8, uniforms: { uAt, uGo, uEnd }, vertexHead: "attribute vec2 aTag; uniform vec4 uAt, uGo, uEnd;", vertexMain: RUN, fragmentEnd: WET }));
  return {
    root: mesh, async prepare(tier) { if (tier !== "low") { mesh.geometry.dispose(); mesh.geometry = shapes(tier); } mesh.visible = true; },
    frame(m, shots, _state, _dt, time) {
      const s = shots[0]; mesh.visible = !!s; if (!s) return; const lob = s.act === "lob", fast = Math.max(0.01, Math.hypot(...s.vel));
      const at = lob ? muzzle.at(s, 0.24, (out) => { if (!m) return false; spot(m, "head", 0, 1.43, 0, out); return true; }) : s.pos; uAt.value.set(at[0], at[1], at[2], 0.42 * Math.min(1, 0.35 + s.t * 6)); if (lob) uGo.value.set(s.vel[0] / fast, s.vel[1] / fast, s.vel[2] / fast, step12(time) * 11); uEnd.value.set(lob ? -1 : Math.min(1, step12(s.t) / Math.max(0.01, s.dur) + 0.06), s.r, step12(time), 0);
    },
    clear() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
