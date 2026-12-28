/** One material for everything in the dumpling house: woven bamboo, dark wood, red lacquer, painted china, dough, paper lanterns, brass, windows, tiles and cloth. */
import { DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { KITCHEN } from "./light.ts";

/**
 * What a surface is made of. CHINA and DOUGH with `extra` n belong to number n of the bouncy things. BAMBOO: meters, `extra` 0 plaited, 1 a band along x. WOOD: meters, x along the grain.
 * CHINA: x turns (0 to 1), y height (0 to 1). LAMP: y 0 to 1 from below, it shines. WINDOW: 0 to 1, `extra` says what stands outside. TILE: meters. CLOTH: 0 to 1, it swings, `extra` picks the picture. FACE: a sleeping face on dough, -1 to 1.
 */
export const BAMBOO = 0, WOOD = 1, LACQUER = 2, CHINA = 3, DOUGH = 4, LAMP = 5, BRASS = 6, WINDOW = 7, IRON = 8, TILE = 9, CLOTH = 10, LEAF = 11, FIRE = 12, GLASS = 13, FACE = 14;

export const COOK = /* glsl */ `
float roll(vec2 q) { q = fract(q * vec2(.1031, .1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
float cloud(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(roll(i), roll(i + vec2(1., 0.)), f.x), mix(roll(i + vec2(0., 1.)), roll(i + 1.), f.x), f.y); }
float fres(vec3 n, vec3 v) { float e = 1. - max(dot(n, v), 0.); e *= e; return e * e; }
/** Strips of bamboo over and under each other. Gives the color and, in w, how high the strip is. */
vec4 plaited(vec2 m, vec3 tint, float size) {
  vec2 q = m / size, w = fwidth(q) + 1e-4; float fade = 1. - smoothstep(.25, .8, max(w.x, w.y)); vec2 id = floor(q), f = fract(q); float over = mod(id.x + id.y, 2.); vec2 g = over > .5 ? f : f.yx; float r = roll(over > .5 ? vec2(id.x, floor(id.y * .5)) : vec2(floor(id.x * .5) + 40., id.y));
  float arch = sin(g.y * 3.14159), side = smoothstep(.0, .14, g.x) * (1. - smoothstep(.86, 1., g.x)), high = side * (.45 + .55 * arch), grain = .92 + .08 * sin(g.x * 34. + r * 9.); vec3 c = tint * (.80 + .34 * r) * grain * mix(.38, 1.10, high); return vec4(mix(tint * .84, c, fade), mix(.6, high, fade));
}
/** Paint under glaze or on lacquer. */
vec3 glossy(vec3 p, vec3 n, vec3 v, vec3 albedo, float gloss) { float f = fres(n, v); return albedo * shadeLight(p, n) + kitchenAt(reflect(-v, n), .12) * (.05 + .60 * f) * gloss + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 110.) * 1.5 * gloss; }
vec3 brass(vec3 p, vec3 n, vec3 v, vec3 tint) { return tint * (kitchenAt(reflect(-v, n), .35) * 1.25 + shadeLight(p, n) * .42) + uKeyColor * tint * pow(max(dot(n, normalize(uKey + v)), 0.), 46.) * 1.2; }
/** Steamed dough: light goes a little way into it, and its edge glows. */
vec3 steamed(vec3 p, vec3 n, vec3 v, vec3 albedo) { float e = 1. - max(dot(n, v), 0.); vec3 l = shadeLight(p, normalize(n + vec3(0., .25, 0.))); return albedo * (l * .92 + .07) + vec3(1., .62, .42) * albedo * uKeyColor * (e * e * .20) + kitchenAt(reflect(-v, n), 1.) * (.02 + .16 * e * e * e) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 18.) * .10; }
/** The three pictures: 1 a fish, 2 a flower, 3 a leaf. q from -1 to 1. Gives how much of the picture is here. */
float inside(float d, float px) { return 1. - smoothstep(-px, px, d); }
vec2 emblem(vec2 q, float n, float px) {
  if (n < 1.5) { vec2 b = q + vec2(.12, 0.); float r = length(vec2(b.x * .78, b.y * 1.28 + .16)) - .56, s = length(vec2(b.x * .78, b.y * 1.28 - .16)) - .56, body = max(r, s) ; vec2 t = q - vec2(.40, 0.); float tail = max(max(abs(t.y) - t.x * .95 - .06, t.x - .42), -t.x - .06); tail = max(tail, -(length(t - vec2(.55, 0.)) - .20)); float eye = length(q - vec2(-.42, .08)) - .075, gill = abs(length(q - vec2(-.62, 0.)) - .42) - .028; return vec2(inside(min(body, tail), px), max(inside(eye, px), inside(max(gill, body + .06), px) * .8)); }
  if (n < 2.5) { float a = atan(q.x, q.y), r = length(q), k = abs(cos(a * 2.5)); float d = r - (.40 + .42 * pow(k, .55)); return vec2(inside(d, px), max(inside(r - .20, px), inside(max(abs(sin(a * 2.5)) * r - .02, max(r - .62, .3 - r)), px) * .7)); }
  vec2 b = q * mat2(.7071, .7071, -.7071, .7071); float d = max(length(b - vec2(.42, 0.)) - .86, length(b + vec2(.42, 0.)) - .86); float vein = min(abs(b.x) - .025, max(abs(abs(b.x) * .8 - fract(b.y * 3.2) * .3125 + .02) - .022, abs(b.y) - .52)); return vec2(inside(d, px), inside(max(vein, d + .07), px) * .8);
}
vec3 emblemInk(float n) { return n < 1.5 ? vec3(.045, .27, .80) : n < 2.5 ? vec3(.80, .15, .52) : vec3(.045, .50, .20); }
`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; uniform float uTime; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; float is = aKind.x, k = aKind.y;
  // uSwing: see createSwing in ../mosaic/stuff.ts. What is bouncy gets flat and wide, and swings back.
  if (((is > 2.5 && is < 4.5) || is > 13.5) && k > .5) { vec4 s = uSwing[int(k) - 1]; vW.y *= 1. - .24 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  if (is > 9.5 && is < 10.5) { float w = (1. - aMeter.y) * sin(uTime * 1.3 + position.x * .5) * .22; vW.z += w; vN = normalize(normal + vec3(cos(uTime * 1.3 + position.x * .5) * .18, 0., 0.)); }
  // The lanterns sway a little on their cords.
  if (is > 4.5 && is < 5.5) { float w = sin(uTime * .8 + floor(position.x * .3) * 2.) * .09; vW.x += w; }
  vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
#define SHADE_NEAR 1.4, 3.4
${SHADE}
${KITCHEN}
${COOK}
varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
/** Painted waves in rows, as on old china. */
float scales(vec2 q) { q.x *= 1.; float best = 0.; for (int j = 0; j < 2; j++) { vec2 p = q; p.y += float(j) * .5; p.x += float(j) * .5; vec2 f = vec2(fract(p.x) - .5, fract(p.y)); float r = length(f); best = max(best, step(r, .5) * (.5 + .5 * sin(r * 40.))); } return best; }
void main() {
  shadeSee(vW); float is = vKind.x + .5; vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n;
  if (is < 1.) { vec4 b = vKind.y > .5 ? vec4(vTint.rgb * (.78 + .3 * cloud(vec2(vM.x * .6, vM.y * 16.))) * (.72 + .28 * smoothstep(.0, .08, abs(fract(vM.x / 1.9) - .5))), 1.) : plaited(vM, vTint.rgb, .30); col = b.rgb * shadeLight(vW, n) + kitchenAt(reflect(-v, n), 1.) * (.03 + .2 * fres(n, v)) * b.w + uKeyColor * b.rgb * pow(max(dot(n, normalize(uKey + v)), 0.), 20.) * .35; }
  else if (is < 2.) { float g = cloud(vec2(vM.x * .5, vM.y * 7.)), ring = cloud(vec2(vM.x * 1.3, vM.y * 26.)); col = vTint.rgb * (.66 + .45 * g + .16 * ring); col = glossy(vW, n, v, col, .32); }
  else if (is < 3.) col = glossy(vW, n, v, vTint.rgb * (.92 + .12 * cloud(vM * 2.)), .85);
  else if (is < 4.) { vec3 c = vec3(.90, .89, .85); vec3 ink = vTint.rgb; float y = vM.y, px = fwidth(y) + .004; float band = max(inside(abs(y - .93) - .025, px), inside(abs(y - .08) - .03, px)); float wave = scales(vec2(vM.x * 18., y * 7.)) * step(.16, y) * step(y, .50); c = mix(c, ink, max(band, wave * .85)); vec2 q = vec2(fract(vM.x * 4.) - .5, (y - .70) * 1.25) * 6.; vec2 e = emblem(q, 2., .05); c = mix(c, ink, e.x * .9 * step(.5, y)); c = mix(c, vec3(.90, .89, .85), e.y * e.x * step(.5, y)); col = glossy(vW, n, v, c, 1.); }
  else if (is < 5.) col = steamed(vW, n, v, vTint.rgb);
  else if (is < 6.) { float rib = .5 + .5 * cos(vM.y * 75.4), mid = sin(clamp(vM.y, 0., 1.) * 3.14159); vec2 q = vec2((fract(vM.x * 3.) - .5) * 3.4, (vM.y - .5) * 3.); float px = fwidth(q.y) + .02; vec2 e = emblem(q, 2., px); vec3 c = vTint.rgb * (.85 + .55 * mid) * (.86 + .14 * rib); c = mix(c, vec3(1.45, .80, .20), e.x * (1. - e.y)); c += vTint.rgb * vec3(1.2, 1.9, 1.4) * pow(mid, 5.) * .30; col = c + vTint.rgb * fres(n, v) * .3; }
  else if (is < 7.) col = brass(vW, n, v, vTint.rgb);
  else if (is < 8.) {
    // A window with a lattice of dark wood. Outside: the blue evening, the moon and roofs with their own lights.
    vec2 q = vM; float o = vKind.y; vec3 sky = mix(vec3(.52, .40, .56), vec3(.085, .16, .44), smoothstep(.10, .85, q.y)); vec2 mo = (q - vec2(.62, .70)) * vec2(1.25, 1.); if (o > .5 && o < 1.5) { sky = mix(sky, vec3(1.25, 1.12, .80), 1. - smoothstep(.095, .105, length(mo))); sky += vec3(.5, .42, .3) * exp(-length(mo) * 7.) * .6; }
    float x = q.x * 3. + o * 2.7, roof = .20 + .07 * abs(fract(x) - .5) * 2. + .10 * roll(vec2(floor(x), 3. + o)); sky = mix(sky, vec3(.075, .07, .16), step(q.y, roof)); vec2 lw = vec2(fract(x * 3.) - .5, fract(q.y * 16.) - .5); sky += vec3(1.3, .72, .26) * step(q.y, roof - .06) * step(abs(lw.x), .22) * step(abs(lw.y), .28) * step(.62, roll(vec2(floor(x * 3.), floor(q.y * 16.) + o)));
    vec2 g = q * vec2(5., 7.), f = abs(fract(g) - .5), w = fwidth(g); float bars = max(smoothstep(.43 - w.x, .43 + w.x, f.x), smoothstep(.43 - w.y, .43 + w.y, f.y)); vec2 c1 = abs(q - .5); float round1 = length((q - .5) * vec2(5., 7.)); bars = max(bars * (1. - inside(round1 - 1.42, .05)), inside(abs(round1 - 1.42) - .11, .03)); bars = max(bars, smoothstep(.455, .465, max(c1.x, c1.y))); col = mix(sky * 1.05, vTint.rgb * shadeLight(vW, n) * 1.1, bars);
  }
  else if (is < 9.) { float g = cloud(vM * 9.); col = glossy(vW, n, v, vTint.rgb * (.8 + .4 * g), .45); }
  else if (is < 10.) { vec2 q = vM / vec2(1.35, .68); q.x += .5 * mod(floor(q.y), 2.); vec2 id = floor(q), f = fract(q), w = fwidth(q) + 1e-4; float joint = max(1. - smoothstep(.02, .035 + w.x, min(f.x, 1. - f.x)), 1. - smoothstep(.04, .07 + w.y, min(f.y, 1. - f.y))); joint *= 1. - smoothstep(.2, .6, w.y); float r = roll(id); vec3 c = mix(vTint.rgb * (.74 + .5 * r * r), vec3(.52, .47, .40), joint * .8); col = glossy(vW, n, v, c, .55 * (1. - joint)); }
  else if (is < 11.) { vec3 c = vTint.rgb; if (vKind.y > .5) { vec2 q = vec2((vM.x - .5) * 2.6, (vM.y - .48) * 3.2); vec2 e = emblem(q, vKind.y, .02); c = mix(c, vec3(.93, .88, .74), e.x * (1. - e.y)); c = mix(c, vec3(.93, .88, .74), inside(abs(length(q) - 1.12) - .05, .02)); } col = c * (shadeLight(vW, n) + uKeyColor * .26) * (.93 + .07 * sin(vM.x * 160.)); }
  else if (is < 12.) { float g = cloud(vM * 5.); col = vTint.rgb * (.6 + .7 * g) * (shadeLight(vW, n) + uKeyColor * .16); }
  else if (is < 13.) col = vTint.rgb * (1.1 + .5 * cloud(vec2(vM.x * 6., vM.y * 4. - uTime * 3.)) + .2 * sin(uTime * 9. + vW.x * 5.));
  else if (is < 14.) { float f = fres(n, v); col = vTint.rgb * (shadeLight(vW, n) * .5 + kitchenAt(-v, .8) * .35) + kitchenAt(reflect(-v, n), .05) * (.10 + .7 * f) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 140.) * 2.; }
  else { // A sleeping face, for small dumplings: closed eyes, red cheeks and a smile.
    vec3 c = vTint.rgb; vec2 q = vM; float px = fwidth(q.x) + .02; vec2 a = vec2(abs(q.x) - .34, q.y - .05); float eye = inside(abs(length(a * vec2(1., 1.2)) - .15) - .035, px) * step(a.y, .0); c = mix(c, vec3(.16, .07, .07), eye); c = mix(c, vec3(.95, .42, .40), (1. - smoothstep(.06, .17, length((a - vec2(.20, -.20)) * vec2(1., 1.3)))) * .7); vec2 m = vec2(q.x, q.y + .12); c = mix(c, vec3(.35, .09, .09), inside(abs(length(m) - .10) - .03, px) * step(m.y, 0.)); col = steamed(vW, n, v, c); }
  gl_FragColor = vec4(shadeFinish(col * vTint.a, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const kitchen = (bouncy: readonly Solid[]) => new ShaderMaterial({ name: "kitchen", defines: { SWINGS: Math.max(1, bouncy.length) }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uSwing: { value: bouncy.length ? bouncy.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4()] } } });
