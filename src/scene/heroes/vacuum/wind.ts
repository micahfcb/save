/** The wind that he swallows: a fan of chalk before him, as wide and as far as his power reaches. Broad arcs run through it into the heap, with a few strokes between them, and chalk dust flies up there. One draw call. Everything has a dark edge, so that it is seen on pale and on dark floors. */
import { DoubleSide, Vector4 } from "three";
import type { Tier } from "../../../contract.ts";
import { clay } from "../../cast/clay.ts";
import { drop, Kiln, linear, step12, thing } from "../shared/body.ts";
import type { HeroPart } from "../types.ts";
import { CHALK } from "./look.ts";

const WHITE = linear("#f7f3e6"), BLUE = linear("#5fbdf5"), DEEP = linear("#2c8fe6"), INK = [WHITE, BLUE, WHITE, BLUE, BLUE];
/** Kinds: 0 strokes of the wind (x along, y side), 1 dust, 2 strokes that jump out of the heap, 3 the scribble round the heap, 4 the arcs, 5 the two sides of the fan. */
function shapes(tier: Tier) {
  const k = new Kiln(), low = tier === "low", strip = (kind: number, i: number, n: number, ink: readonly number[]) => { const at = Array.from({ length: n + 1 }, (_, j) => [-1, 1].map((s) => k.point(j / n, s, 0, 0, 1, 0, ink, kind, i))); for (let j = 0; j < n; j++) { k.tri(at[j][0], at[j][1], at[j + 1][1]); k.tri(at[j][0], at[j + 1][1], at[j + 1][0]); } };
  for (let i = 0; i < (low ? 12 : 16); i++) strip(0, i, low ? 5 : 7, INK[i % 5]); for (let i = 0; i < 5; i++) strip(4, i, low ? 14 : 24, i % 2 ? WHITE : DEEP); for (let i = 0; i < 2; i++) strip(5, i, low ? 8 : 14, WHITE); for (let i = 0; i < (low ? 9 : 7); i++) k.add(drop(tier), i % 3 ? WHITE : BLUE, 1, i); for (let i = 0; i < 11; i++) strip(2, i, 1, INK[i % 5]); strip(3, 0, low ? 40 : 60, WHITE); return k.fire();
}
/** uAt: middle of the heap, its size. uGo: direction x, z, how far the cone reaches, half its angle. uEnd: 0 to 1 of the sucking (below 0 after it), 0 to 1 of the heap (below 0 before it), step of time, time. */
const RUN = /* glsl */ `
  float kind = aTag.x, i = aTag.y, s1 = fract(sin(i * 12.9 + 1.) * 43.7), s2 = fract(sin(i * 7.3 + 2.) * 91.3), s3 = fract(sin(i * 3.1 + 5.) * 17.7), wide = 0.; vec3 ahead = vec3(uGo.x, 0., uGo.y), side = vec3(-uGo.y, 0., uGo.x), hero = uAt.xyz - ahead * 2., t_ = ahead; p = vec3(0., -9., 0.); n = vec3(0., 1., 0.); vStroke = vec4(position.xy, kind, s1 * 9.);
  if (kind < .5) {
    if (uEnd.x >= 0.) {
      // Each stroke starts far away and runs into the heap in a turn. New ones follow until the end.
      float go = uEnd.w * (1.9 + .8 * s3) + s1, back = fract(go), k = clamp(back * 1.25 - .02 + position.x * .20, 0., 1.), turn_ = (s2 * 2. - 1.) * uGo.w; vec3 far_ = hero + (ahead * cos(turn_) + side * sin(turn_)) * (3.2 + (uGo.z - 3.2) * (.35 + .65 * s3)), a = far_ - uAt.xyz; a.y = 0.;
      float left = pow(1. - k, 1.35), swing = (s1 > .5 ? 1. : -1.) * 2.0 * k * left * 2.2; vec3 away = vec3(-a.z, 0., a.x) / max(length(a), .1); p = uAt.xyz + a * left + away * swing + vec3(0., .16 + .9 * s2 * (.3 + .7 * left) + .5 * sin(k * 3.1) * s3, 0.);
      float k2 = min(k + .02, 1.02), left2 = pow(max(1. - k2, 0.), 1.35); t_ = a * (left2 - left) + away * ((s1 > .5 ? 1. : -1.) * 4.4 * (k2 * left2 - k * left)) + 1e-4; wide = (.10 + .06 * s3) * smoothstep(0., .12, k) * (1. - smoothstep(.85, 1., k)) * smoothstep(1., .9, uEnd.x) * smoothstep(0., .06, uEnd.x + .03);
    }
  } else if (kind < 1.5) {
    float a = i / 8. * 6.283 + s1, t = uEnd.y; if (t >= 0.) { float out_ = uAt.w * (.55 + .75 * sqrt(t)); p = uAt.xyz + vec3(cos(a) * out_, .18 + .5 * s2 + .5 * t, sin(a) * out_) + position * (.24 + .16 * s3) * (1. - smoothstep(.35, 1., t)); } else { float grow = uEnd.x * .8; p = uAt.xyz + vec3(cos(a + uEnd.w * 7.) * uAt.w * .75, .14 + .2 * s2, sin(a + uEnd.w * 7.) * uAt.w * .75) + position * (.06 + .13 * s3) * grow; }
    n = normal; glow = .05;
  } else if (kind < 2.5) {
    float t = uEnd.y; if (t >= 0.) { float a = (i + .3 * s1) / 11. * 6.283, k = uAt.w * (.9 + 1.2 * sqrt(t)) + position.x * .42 * (1. - t); vec3 d = normalize(vec3(cos(a), .45 + .6 * s2, sin(a))); p = uAt.xyz + vec3(0., .25, 0.) + d * k; t_ = d; wide = .12 * (1. - smoothstep(.5, 1., t)); }
  } else if (kind > 3.5) {
    if (uEnd.x >= 0.) {
      // The fan opens in the first moment and closes in the last one.
      float open_ = smoothstep(0., .16, uEnd.x), shut = smoothstep(1., .88, uEnd.x), a, r;
      if (kind < 4.5) { float f = fract(uEnd.w * 1.7 + i / 5.); r = mix(uGo.z, 1.5, f * (.65 + .35 * f)); a = (position.x * 2. - 1.) * uGo.w * .93; wide = (.10 + .022 * r) * smoothstep(0., .14, f) * (1. - smoothstep(.86, 1., f)) * smoothstep(r - .8, r, uGo.z * open_ + .01); t_ = side * cos(a) - ahead * sin(a); }
      else { a = (i < .5 ? -1. : 1.) * (uGo.w + .02 * sin(position.x * 9. - uEnd.w * 20.)); r = mix(1.1, uGo.z * max(open_, .2), position.x); wide = .07 + .07 * position.x; t_ = ahead * cos(a) + side * sin(a); }
      p = hero + (ahead * cos(a) + side * sin(a)) * r + vec3(0., .22 + .5 * (1. - r / uGo.z), 0.); wide *= shut;
    }
  } else {
    float t = max(uEnd.y, 0.), a = position.x * 6.283 * 2.15 + uEnd.w * (uEnd.y < 0. ? 9. : 2.), r = uAt.w * (1.05 + .10 * sin(a * 1.7 + 1.) + .13 * position.x) * (uEnd.y < 0. ? mix(1.7, 1., uEnd.x) : 1. + .35 * t); p = uAt.xyz + vec3(cos(a) * r, .05, sin(a) * r); t_ = vec3(-sin(a), 0., cos(a)); wide = .11 * smoothstep(0., .3, uEnd.y < 0. ? uEnd.x : 1.) * (1. - smoothstep(.55, 1., t));
  }
  if (kind < .5 || kind > 1.5) { vec3 see = normalize(cameraPosition - p), e = kind > 2.5 && kind < 3.5 ? normalize(cross(t_, vec3(0., 1., 0.))) : normalize(cross(t_, see) + 1e-5); p += e * position.y * wide; n = kind > 2.5 && kind < 3.5 ? vec3(0., 1., 0.) : see; } gloss = .05;`;
const INKS = /* glsl */ `
  { vec2 d = vStroke.z > .5 && vStroke.z < 1.5 ? vWorld.xy * 1.4 : vec2(vStroke.x * 3. + vStroke.w, vStroke.y * .12); float px_ = length(fwidth(vWorld)) * .7, g = pores(d + vWorld.zx * .7, px_), v_ = abs(vStroke.y);
    if (vStroke.z > .5 && vStroke.z < 1.5) { float r = dot(nn, v), k = strokes(vWorld.xy + vWorld.z * .5, floor(uTime * 6.), 9.); base = mix(vec3(.05, .08, .11), vTint * mix(.62, 1., smoothstep(.1, .45, k * .7 + g * .3 + nn.y * .25)), smoothstep(.30, .42, r)); }
    else { float ends = smoothstep(0., .1, vStroke.x) * smoothstep(1., .8, vStroke.x); if (vStroke.z > 2.5) ends = 1.; if (vStroke.z > 3.5) { ends = min(1., min(vStroke.x, 1. - vStroke.x) * 9.); ends = sqrt(ends * (2. - ends)); v_ /= max(ends, .05); } else if (v_ > .45 + .55 * ends) discard; if (v_ > .98) discard; base = mix(vec3(.02, .035, .05), vTint, (1. - smoothstep(.50, .62, v_)) * smoothstep(.14, .36, g + .22) * (vStroke.z > 3.5 ? smoothstep(.012, .03, min(vStroke.x, 1. - vStroke.x)) : 1.)); } }`;
const FLATTEN = /* glsl */ `col = base * (uKeyColor * .55 + mix(uFillDown, uFillUp, .7) * .8 + uFront * .4) + base * .12;`;

export function createWind(): HeroPart {
  const uAt = { value: new Vector4(0, 0, 0, 0.9) }, uGo = { value: new Vector4(0, -1, 7, 0.6) }, uEnd = { value: new Vector4(-1, -1, 0, 0) };
  const mesh = thing("vacuum wind", shapes("low"), clay({ vertexColors: true, grain: "uv", grainDepth: 0, rim: 0, gloss: 0.05, side: DoubleSide, uniforms: { uAt, uGo, uEnd }, vertexHead: "attribute vec2 aTag; varying vec4 vStroke; uniform vec4 uAt, uGo, uEnd;", vertexMain: RUN, fragmentHead: "varying vec4 vStroke;" + CHALK, fragmentColor: INKS, fragmentEnd: FLATTEN }));
  return {
    root: mesh, async prepare(tier) { if (tier !== "low") { mesh.geometry.dispose(); mesh.geometry = shapes(tier); } mesh.visible = true; },
    frame(_m, shots, _state, _dt, time) {
      const s = shots[0]; mesh.visible = !!s; if (!s) return; const suck = s.act === "suck", k = Math.min(1, s.t / Math.max(0.01, s.dur));
      uAt.value.set(s.pos[0], 0.02, s.pos[2], s.r); uGo.value.set(Math.sin(s.heading), -Math.cos(s.heading), 7, 0.6); uEnd.value.set(suck ? k : -1, suck ? -1 : k, step12(time), s.t);
    },
    clear() { mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
