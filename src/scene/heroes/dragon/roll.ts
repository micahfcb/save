/** The party blower: a striped paper roll that shoots out of his mouth, rolls up again, and the wind that blows from it to both sides. One draw call. Pink and cream, never the colors of a danger. */
import { DoubleSide, Vector4 } from "three";
import type { Tier } from "../../../contract.ts";
import { clay } from "../../cast/clay.ts";
import { Kiln, linear, OVER, spot, step12, thing } from "../shared/body.ts";
import type { HeroPart } from "../types.ts";
import { FIBER } from "./look.ts";
import { ROLL } from "./shape.ts";

const CREAM = linear("#efe0c0"), PINK = linear("#dc3f88"), LIME = linear("#8edb52"), BLUE = linear("#6cc4ef"), AIR = linear("#eaf7ff");
/** Kinds: 0 the strip (x along, y side, z up), 1 the coil at its tip (x angle 0 to 1, y side), 2 streaks of wind (x along, y side), 3 paper bits. */
function shapes(tier: Tier) {
  const k = new Kiln(), low = tier === "low", along = 22;
  // The strip is an arch in section, so it has light and shade from every side.
  for (let i = 0; i < along; i++) { const c = i % 2 ? CREAM : PINK, a = [0, 1].map((e) => (low ? [-1, 0, 1] : [-1, -0.5, 0, 0.5, 1]).map((s) => k.point((i + e) / along, s, (1 - s * s) * 0.09, 0, 1, 0, c, 0, i))); for (let j = 0; j + 1 < a[0].length; j++) { k.tri(a[0][j], a[0][j + 1], a[1][j + 1]); k.tri(a[0][j], a[1][j + 1], a[1][j]); } }
  const coil = low ? 22 : 44; for (let i = 0; i < coil; i++) { const c = (low ? i : i >> 1) % 2 ? CREAM : PINK, a = [0, 1].map((e) => [-1, 1].map((s) => k.point((i + e) / coil, s, 0, 0, 1, 0, c, 1, i))); k.tri(a[0][0], a[0][1], a[1][1]); k.tri(a[0][0], a[1][1], a[1][0]); }
  const seg = low ? 5 : 9; for (let i = 0; i < 16; i++) { const a = Array.from({ length: seg + 1 }, (_, j) => [-1, 1].map((s) => k.point(j / seg, s, 0, 0, 1, 0, AIR, 2, i))); for (let j = 0; j < seg; j++) { k.tri(a[j][0], a[j][1], a[j + 1][1]); k.tri(a[j][0], a[j + 1][1], a[j + 1][0]); } }
  for (let i = 0; i < (low ? 20 : 36); i++) { const c = [PINK, CREAM, LIME, BLUE][i % 4], p = [[-1, -0.7], [1, -0.7], [1, 0.7], [-1, 0.7]].map(([x, y]) => k.point(x, y, 0, 0, 1, 0, c, 3, i)); k.tri(p[0], p[1], p[2]); k.tri(p[0], p[2], p[3]); }
  return k.fire();
}
/** uFrom: his mouth. uTo: the tip, and half the width of the strip. uGo: 0 to 1 of the way out (then 1), 0 to 1 of the way back (below 0 before it), step of time, seconds since the wind began (below 0 before it). uWay: his mouth when the wind began, and how far the tip was then. */
const RUN = /* glsl */ `
  float kind = aTag.x, i = aTag.y, s1 = fract(sin(i * 12.9 + 1.) * 43.7), s2 = fract(sin(i * 7.3 + 2.) * 91.3), s3 = fract(sin(i * 3.1 + 5.) * 17.7); vec3 way = uTo.xyz - uFrom.xyz; float far_ = max(length(way.xz), .05); vec3 ahead = vec3(way.x, 0., way.z) / far_; if (far_ < .3) ahead = vec3(uAim.x, 0., uAim.y); vec3 side = vec3(-ahead.z, 0., ahead.x); p = vec3(0., -9., 0.); n = vec3(0., 1., 0.); gloss = .1; vBit = vec4(position.xy, kind, s1); float big = .20;
  if (kind < 1.5) {
    float u = kind < .5 ? position.x : 1., wide = uTo.w * min(1., .30 + u * far_ * .55), sag = sin(u * 3.1416) * .10 * min(far_, 3.);
    #define WAY(k) overHead(mix(uFrom.xyz, uTo.xyz, k) + vec3(0., sin((k) * 3.1416) * .10 * min(far_, 3.) + .05 * sin((k) * 9. - uGo.z * 20.) * (k) * min(far_ * .3, 1.), 0.), .7 + (k) * min(far_ * .3, 1.7))
    p = mix(uFrom.xyz, uTo.xyz, u); p.y = WAY(u); float next = WAY(min(u + .04, 1.04)); vec3 t = normalize(ahead * far_ * .04 + vec3(0., next - p.y, 0.)), up = normalize(cross(side, t)); if (up.y < 0.) up = -up;
    if (kind < .5) { p += side * position.y * wide + up * position.z * wide * 2.4; n = normalize(up + side * position.y * .55); }
    else { float a = position.x * 6.2832 * 2.4, r = mix(.07, .26, position.x) * mix(1., 1.25, uGo.y < 0. ? 1. - uGo.x : uGo.y), g = a - 6.2832 * 2.4 - 1.5708; p += up * .26 + (ahead * cos(g) + up * sin(g)) * r + side * position.y * wide; n = ahead * cos(g) + up * sin(g); }
  } else if (uGo.w >= 0.) {
    // The wind begins as the roll turns back. It runs to both sides, off the whole length.
    float t = clamp(uGo.w / .5, 0., 1.), s = mod(i, 2.) < .5 ? 1. : -1., at_ = (floor(i / 2.) + .5 + .5 * s1) / 8. * uWay.w; vec3 ahead2 = vec3(uAim.x, 0., uAim.y), side2 = vec3(-ahead2.z, 0., ahead2.x);
    if (kind < 2.5) { float go = 1. - (1. - t) * (1. - t), k = go * 1.5 - (1. - position.x) * .55, out_ = .5 + 2.4 * max(k, 0.); p = uWay.xyz + ahead2 * (at_ + .55 * out_ * out_ * .22) + side2 * s * out_; p.y = .35 + .75 * s2 + .22 * sin(out_ * 3. + s1 * 6.); vec3 t2 = normalize(side2 * s + ahead2 * .24 * out_ + vec3(0., .5 * cos(out_ * 3. + s1 * 6.), 0.)), see = normalize(cameraPosition - p); p += normalize(cross(t2, see)) * position.y * .075 * smoothstep(0., .25, k) * sin(position.x * 3.1416) * (1. - smoothstep(.55, 1., t)); n = see; }
    else { float a = i * 2.4, out_ = (.4 + 2.6 * s2) * (1. - (1. - t) * (1. - t)), spin = uGo.z * (9. + 8. * s1) + i; vec3 x = vec3(cos(spin), sin(spin * .7) * .6, sin(spin)), y = normalize(cross(x, vec3(.3, 1., .2))); p = uWay.xyz + ahead2 * (s3 * uWay.w + .4 * out_) + side2 * s * out_; p.y = .5 + 1.1 * s1 + 1.3 * t * (1. - t) - .5 * t + .2 * sin(a); p += (x * position.x + y * position.y) * .085 * (1. - smoothstep(.75, 1., t)); n = normalize(cross(x, y)); }
  }`;
const SHEET = /* glsl */ `
  if (vBit.z > 1.5 && vBit.z < 2.5) { float v_ = abs(vBit.y); base = mix(vec3(.10, .22, .34), vTint, 1. - smoothstep(.45, .7, v_)); } else { float f_ = soft31(vWorld * vec3(38., 38., 38.)); base *= .88 + .2 * f_; if (vBit.z < .5) { float e_ = abs(vBit.y), w_ = fwidth(e_) + .01; base = mix(base, vec3(.93, .88, .76), smoothstep(.90 - w_, .90 + w_, e_) * .9); } }`;

export function createRoll(): HeroPart {
  const uFrom = { value: new Vector4() }, uTo = { value: new Vector4(0, 0, -1, 0.3) }, uGo = { value: new Vector4(0, -1, 0, -1) }, uWay = { value: new Vector4() }, uAim = { value: new Vector4(0, -1, 0, 0) }, uHead = { value: new Vector4() }, from = [0, 0, 0], top = [0, 0, 0]; let blown = -1, wind = -1;
  const mesh = thing("dragon roll", shapes("low"), clay({ vertexColors: true, grain: "uv", grainDepth: 0, rim: 0.6, gloss: 0.1, side: DoubleSide, uniforms: { uFrom, uTo, uGo, uWay, uAim, uHead }, vertexHead: "attribute vec2 aTag; varying vec4 vBit; uniform vec4 uFrom, uTo, uGo, uWay, uAim;" + OVER, vertexMain: RUN, fragmentHead: "varying vec4 vBit;" + FIBER, fragmentColor: SHEET, fragmentEnd: "col += base * uKeyColor * .06;" }));
  return {
    root: mesh, async prepare(tier) { if (tier !== "low") { mesh.geometry.dispose(); mesh.geometry = shapes(tier); } mesh.visible = true; },
    frame(m, shots, _state, dt, time) {
      const s = shots[0]; if (wind >= 0) wind += dt; if (wind > 0.5) wind = -1; mesh.visible = !!s || wind >= 0; if (!mesh.visible) return; const poke = s?.act === "poke";
      if (m) { spot(m, "head", 0, 1.5, 0, top); uHead.value.set(top[0], top[1], top[2], 1); } else uHead.value.w = 0;
      if (s) {
        if (m) spot(m, "head", ROLL[0], ROLL[1], ROLL[2], from); else for (let i = 0; i < 3; i++) from[i] = s.pos[i]; uFrom.value.set(from[0], from[1], from[2], 0); uAim.value.set(Math.sin(s.heading), -Math.cos(s.heading), 0, 0);
        // The rules start in his middle. The roll starts at his mouth, so it is never shorter than nothing.
        const dx = s.pos[0] - from[0], dz = s.pos[2] - from[2], along = Math.max(0.12, dx * uAim.value.x + dz * uAim.value.y); uTo.value.set(from[0] + uAim.value.x * along, mixed(from[1], s.pos[1], Math.min(1, along / 3)), from[2] + uAim.value.y * along, 0.42);
        if (!poke && blown !== s.id) { blown = s.id; wind = 0; uWay.value.set(from[0], 0, from[2], along); }
      } else uTo.value.w = 0;
      const k = s ? Math.min(1, s.t / Math.max(0.01, s.dur)) : 1; uGo.value.set(poke ? k : 1, poke ? -1 : k, step12(time), wind);
    },
    clear() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
const mixed = (a: number, b: number, k: number) => a + (b - a) * k;
