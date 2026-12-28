/**
 * The one material of the pool: blown-up vinyl, thin and glossy, with light that shines through it and small wrinkles beside each weld. Also rubber, print, leaves and water in a jet.
 * World, boss and hero use it. It needs no picture. The shapes come out of the workshop in ../racetrack/forge.ts: `k` is one of the kinds below, and `m` says how strong the wrinkles are, or how large a stripe or dot is.
 */
import { Matrix4, ShaderMaterial, Vector3, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { DAY } from "./light.ts";

export const VINYL = 0, CLEAR = 1, RUBBER = 2, STRIPE = 3, EYE = 4, LEAF = 5, JET = 6, GLOW = 7, DOTS = 8, GOLD = 9, CLOUD = 10, JERSEY = 11, SEAL = 12, WATER_BOMB = 13;

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
#ifdef BELLY
uniform float uAir; uniform vec4 uRound; uniform vec3 uEgg;
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #endif
  #ifdef BELLY
  // The belly is an egg around uRound.xyz. Full of air it becomes a ball, and all that is printed on it stays on it.
  if (no == 0) { vec3 o = p - uRound.xyz, d = normalize(o); float l = length(o), k = length(o / uEgg); p = uRound.xyz + vec3(0., uAir * .62, 0.) + d * mix(l, uRound.w * k, uAir); n = normalize(mix(n, d, uAir * .8)); }
  #endif
  vec4 q = at * vec4(p, 1.); vL = position;
  #ifdef SWING
  // The toys float: they rise and sink a little, each in its own time. Whoever was hit gets flat and wide, and swings back.
  if (length(q.xz) < 21.5) { float o = floor(q.x * .2) + floor(q.z * .2); q.y += .05 * sin(uTime * 1.3 + o * .0 + q.x * .12) + .04 * sin(uTime * .9 + q.z * .15); }
  for (int i = 0; i < SWING; i++) { vec4 s = uSwing[i]; vec2 d = q.xz - s.xy; float k = s.z * (1. - smoothstep(2.4, 3., length(d))); q.y *= 1. - .26 * k; q.xz += d * .18 * k; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`;
/** Color and light of one place. */
export const VINYLED = /* glsl */ `
/** Leans a normal by a height that is only known as a number. */
vec3 leaned(vec3 n, vec3 p, float h) { vec3 a = dFdx(p), b = dFdy(p), r = cross(b, n), s = cross(n, a); float det = dot(a, r); vec3 g = sign(det) * (dFdx(h) * r + dFdy(h) * s); return normalize(abs(det) * n - g + n * 1e-9); }
vec3 vinyled(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float open, float size, float lit) {
  float fine = length(fwidth(uv)), near = 1. - smoothstep(.02, .09, fine);
  if (kind > 2.5 && kind < 3.5) { float q = uv.x / size, w = fwidth(q) * .7 + 1e-4, k = clamp((abs(fract(q) - .5) - .25) / w + .5, 0., 1.); base = mix(vec3(.93, .95, .94), base, mix(k, .5, clamp(w - .5, 0., 1.))); kind = 0.; size = .25; }
  if (kind > 7.5 && kind < 8.5) { vec2 q = fract(uv / size + vec2(0., .5 * floor(mod(uv.x / size, 2.)))) - .5; float r = length(q), w = fwidth(r) + 1e-4; base = mix(vec3(.95, .96, .94), base, smoothstep(.27 - w, .27 + w, r)); kind = 0.; size = .25; }
  if (kind < 1.5) {
    // Wrinkles run away from the weld. They are only where \`size\` says so.
    float fold = sin(uv.x * 19. + 1.7 * sin(uv.x * 5.3 + uv.y * 3.)) * .5 + .5 * sin(uv.x * 31. + uv.y * 7.); n = leaned(n, at, fold * .016 * size * near);
  }
  vec3 r = reflect(-view, n), light = shadeLight(at, n); float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 3.5), through = max(dot(-view, uKey), 0.), behind = max(dot(-n, uKey) + .25, 0.);
  if (kind < 1.5) {
    // Light goes in on the other side and comes out here: the shaded side glows in its own color.
    vec3 glow = base * uKeyColor * (behind * .34 + through * through * .22 + rim * .16) * mix(1., 1.8, step(.5, kind));
    vec3 col = base * light * open * .88 + glow * open + dayMirror(r, .10) * (.055 + .55 * rim) * open;
    // The bright patch of the sun, and a second soft one from the wall behind it.
    col += uKeyColor * (pow(max(dot(n, normalize(uKey + view)), 0.), 190.) * 2.2 + pow(max(dot(n, normalize(vec3(-uKey.x, uKey.y * .3, -uKey.z) + view)), 0.), 22.) * .16) * open;
    // Long twin glints follow the curvature and break at heat-welded seams.
    float a = dot(r, normalize(vec3(-.53,.59,.61)));
    float b = dot(r, normalize(vec3(.72,.49,.51)));
    float streak = smoothstep(.81,.96,a) * (1. - smoothstep(.06,.115,abs(r.y-.53)));
    col += (.52 * streak + .25 * smoothstep(.91,.975,b)) * open;
    return col + base * lit * .6;
  }
  if (kind < 2.5) return base * light * open + dayMirror(r, .9) * (.03 + .22 * rim) * open + base * lit * .6;
  if (kind < 4.5) return base * (light * .75 + .16) + dayMirror(r, .03) * (.05 + .4 * rim) + uKeyColor * pow(max(dot(n, normalize(uKey + view)), 0.), 240.) * 2.5;
  if (kind < 5.5) { float leaf = sin(uv.x * 13. + sin(uv.y * 9.) * 2.) * sin(uv.y * 11. + sin(uv.x * 7.) * 2.); return base * (light * (.85 + .28 * leaf * near) + uKeyColor * through * .18) * open; }
  if (kind < 6.5) { float run = sin(uv.x * 9. + 2. * sin(uv.y * 2. - uTime * 9.)) * sin(uv.y * 5. - uTime * 26.); return mix(base, vec3(.95, 1., 1.), .45 + .45 * run) * (light * .6 + .45) + dayMirror(r, .05) * (.12 + .7 * rim); }
  if (kind < 7.5) return base * (light * .4 + .35 + lit * 2.4) + dayMirror(r, .2) * .06;
  if (kind < 9.5) return base * (dayMirror(r, .35) * .95 + light * .35) * open;
  return base * (light * .62 + .30 + uKeyColor * behind * .25) + vec3(.25) * rim;
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${DAY}
${VINYLED}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit; uniform float uSlack;
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  shadeSee(vW);
  #else
  // A hero at the edge has the camera behind the flags: whatever is near the lens then fades away.
  if (uSee.w > 0. && smoothstep(9., 13., distance(vW, cameraPosition)) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float size = vStuff.w; if (vStuff.x < 1.5) size = size + uSlack;
  float kind = vStuff.x;
  vec3 base = vC;
  if (kind > 10.5) {
    // The print is on the sheet before it stretches. No sliding as the air goes in.
    float weld;
    if (kind < 11.5) {
      vec3 q = (vL - vec3(0.,1.08,0.)) / vec3(1.34,1.12,1.46);
      float a = atan(q.x,q.z);
      float y = q.y - .054 * cos(12. * a);
      float w = clamp(fwidth(y),.005,.08);
      vec3 stripe = mix(vec3(.009,.035,.17),vec3(.0,.49,.69),smoothstep(-.36-w,-.36+w,y));
      base = mix(stripe,base,smoothstep(-.16-w,-.16+w,y));
      base = mix(base,vec3(.97,.98,.91),1.-smoothstep(.036-w,.036+w,abs(y+.047)));
      float d = length(vec2(fract(a * 2.54648 + .5)-.5,(q.y+.44)*2.3));
      base = mix(base,vec3(.95,.98,.91),1.-smoothstep(.103-w,.103+w,d));
      weld = abs(fract(a * 1.27324 + .5)-.5)*length(q.xz);
      size = .32 + uSlack;
    } else if (kind < 12.5) {
      // UV follows the width and length of each welded panel.
      weld = vUv.y;
      if (size > 1.) {
        float d = abs(vUv.x - (size < 1.5 ? 3.65 : 2.78) + .081 * sin(vUv.y * 6.));
        float w = clamp(fwidth(d), .01, .1);
        base = mix(base, vec3(.007,.127,.46), 1.-smoothstep(.058-w,.058+w,abs(d-.14)));
      } else {
        vec2 uv = fract((vUv + vec2(.22, .04)) * vec2(1.64,1.09)) - .5;
        float d = length(uv), w = min(.16, fwidth(d));
        base = mix(base, vec3(.99,.96,.87), 1.-smoothstep(.17-w, .17+w+.001, d));
      }
      size = .37;
    } else {
      float y = vUv.y - .58 + .035 * sin(13.043478 * vUv.x);
      float w = clamp(fwidth(y),.002,.04);
      base = mix(base,vec3(.97,.99,.94),1.-smoothstep(.035-w,.035+w,abs(y)));
      weld = abs(vUv.y - .795);
    }
    float w = max(.004, fwidth(weld));
    base *= .65 + .35 * smoothstep(.018-w,.018+w,weld);
    base += .21 * (1. - smoothstep(.009-w,.009+w,abs(weld-.029)));
    kind = kind > 12.5 ? 1. : 0.;
  }
  vec2 uv = vUv;
  #ifdef BELLY
  // The end of the Captain's jet points straight at the camera. Map its moving
  // highlights over the whole cap so the tube's UV seam never crosses it.
  if (kind > 5.5 && kind < 6.5) uv = vec2(vL.x + .43*vL.y, vL.z + .35*vL.y);
  #endif
  vec3 col = vinyled(base, kind, n, view, vW, uv, vStuff.y, size, vLit);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type VinylOptions = { parts?: number; swing?: readonly Solid[]; /** Stands outside the pool: it fades as soon as the camera comes near. */ far?: boolean; double?: boolean; /** A boss: he fades only right before the lens. */ figure?: boolean; /** Part 0 is an egg that can be blown up: middle and size of the ball, and radii of the egg. */ belly?: { at: readonly [number, number, number]; r: number; egg: readonly [number, number, number] } };
export function vinyl({ parts = 0, swing, far = false, double = false, figure = false, belly }: VinylOptions = {}): ShaderMaterial {
  const defines: Record<string, string> = {}; if (parts) defines.PARTS = `${parts}`; if (swing) defines.SWING = `${swing.length}`; if (far) defines.FAR = "1"; if (figure) defines.FIGURE = "1"; if (belly) defines.BELLY = "1";
  return new ShaderMaterial({ name: "vinyl", vertexShader: VERTEX, fragmentShader: FRAGMENT, vertexColors: true, side: double ? 2 : 0, defines, uniforms: { ...look, /** How loose the skin is: 0 full of air, 3 empty. */ uSlack: { value: 0 }, ...(parts && { uPart: { value: Array.from({ length: parts }, () => new Matrix4()) }, uLit: { value: Array.from({ length: parts }, () => 0) } }), ...(belly && { uAir: { value: 0 }, uRound: { value: new Vector4(...belly.at, belly.r) }, uEgg: { value: new Vector3(...belly.egg) } }), ...(swing && { uSwing: { value: swing.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } }) } });
}
