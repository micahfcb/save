/** Stained glass with lead lines and light inside, mosaic tiles, enamel, gold, and the eye. One shader for the body and for the arms. */
import { type IUniform, ShaderMaterial } from "three";
import { look, SHADE } from "../../shade.ts";
import { BONES } from "./shapes.ts";

const VERTEX = /* glsl */ `
attribute vec2 aPart; varying vec2 vUv; varying vec3 vN, vW, vC, vL; varying float vKind;
${SHADE}
#ifdef ARMS
attribute vec3 aA, aB, aD, aE, aRef; attribute vec4 aHand;
vec3 bend(float t) { float s = 1. - t; return aA * s * s * s + aB * 3. * s * s * t + aD * 3. * s * t * t + aE * t * t * t; }
vec3 along(float t) { float s = 1. - t; return normalize((aB - aA) * 3. * s * s + (aD - aB) * 6. * s * t + (aE - aD) * 3. * t * t + 1e-4); }
vec3 spin(vec3 v, vec4 q) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
#else
uniform mat4 uBone[${BONES}];
#endif
void main() {
  vUv = uv; vC = color; vKind = aPart.y; vL = position; vec3 p, n;
  #ifdef ARMS
  if (aPart.x < .5) {
    float t = position.y; vec3 T = along(t), X = normalize(cross(T, aRef)), Z = cross(X, T); float r = mix(.34, .17, pow(t, .7)) * (1. + .05 * sin(t * 40.));
    n = X * position.x + Z * position.z; p = bend(t) + n * r; vL = vec3(position.x, t, position.z);
  } else { p = aE + spin(position, aHand) * aScale; n = spin(normal, aHand); }
  #else
  mat4 b = uBone[int(aPart.x + .5)]; p = (b * vec4(position, 1.)).xyz; n = mat3(b) * normal;
  #endif
  vW = (modelMatrix * vec4(p, 1.)).xyz; vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
varying vec2 vUv; varying vec3 vN, vW, vC, vL; varying float vKind;
uniform vec3 uGlove, uLamp; uniform float uInside, uRing, uPupil, uDizzy, uTurn, uGlue, uCandy;
${SHADE}
float rnd(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
/** Panes like scales. Gives the distance to the lead, and the number of the pane. */
float scales(vec2 q, out vec2 id) {
  float r = floor(q.y), f = fract(q.y), x1 = q.x + .5 * mod(r - 1., 2.), x0 = q.x + .5 * mod(r, 2.), c = 2. * fract(x1) - 1., h = .62 * sqrt(max(1. - c * c, 0.));
  if (f < h) { id = vec2(floor(x1), r - 1.); return (h - f) * (.55 + .45 * h); }
  id = vec2(floor(x0), r); float e = fract(x0); return min(min(e, 1. - e), (f - h) * (.55 + .45 * h));
}
float bricks(vec2 q, out vec2 id) { float r = floor(q.y); q.x += .5 * mod(r, 2.); id = vec2(floor(q.x), r); vec2 f = fract(q); f = min(f, 1. - f); return min(f.x, f.y); }
/** Turns the normal by a height over the surface, from the screen alone. */
vec3 bump(vec3 n, float h) { vec3 dx = dFdx(vW), dy = dFdy(vW), a = cross(dy, n), b = cross(n, dx); float det = dot(dx, a); vec3 g = sign(det) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(det) * n - g * step(1e-9, abs(det))); }
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec3 pane(float k) { return k < .30 ? vec3(.13, .018, .52) : k < .62 ? vec3(.25, .020, .62) : k < .82 ? vec3(.44, .030, .56) : k < .92 ? vec3(.05, .05, .56) : k < .97 ? vec3(.72, .06, .40) : vec3(.02, .36, .60); }
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(cameraPosition - vW), base = vC, col; float ndv = max(dot(n, v), 0.), lead = 0., inside = 0., shine = .5, bubble = 0., streak = 0., soft_ = 0.; vec2 id = vec2(0.); int kind = int(vKind + .5);
  if (kind == ${8}) { vec2 q = vec2(vUv.x + vUv.y, vUv.x - vUv.y), f = abs(fract(q) - .5), w = fwidth(q); vec2 on = smoothstep(vec2(.5) - .035 - w * 1.2, vec2(.5) - .035, f); if (max(on.x, on.y) < shadeGrain(gl_FragCoord.xy)) discard; gl_FragColor = vec4(shadeFinish(base * (.55 + uRing * 1.5), vW), 1.); 
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  return; }
  if (kind == 0) { float d = scales(vUv, id), w = fwidth(vUv.y) + .001; float k = rnd(id + 3.); base = pane(k) * vC; lead = 1. - smoothstep(.065, .065 + w * 1.2, d); inside = 1.; vec3 t = vec3(rnd(id), rnd(id + 7.), rnd(id + 13.)) - .5; float far = smoothstep(.10, .03, w);
    // Each pane bulges a little, its lead is a round bar, and in the glass there are streaks and small bubbles.
    n = bump(n, smoothstep(.0, .30, d) * .05 + (d < .065 ? sqrt(max(0., 1. - pow(d / .065, 2.))) * .07 : 0.)); n = normalize(n + t * .30);
    vec2 g = vUv * vec2(5., 7.), c = floor(g), o = fract(g) - .5 - (vec2(rnd(c), rnd(c + 9.)) - .5) * .6; float r0 = .07 + .13 * rnd(c + 4.), b = length(o) / r0; bubble = step(.72, rnd(c + 2.)) * far * (smoothstep(1., .85, b) * (.25 + smoothstep(.45, .95, b)) + smoothstep(.35, .15, length(o / r0 - vec2(-.3, .35))));
    streak = sin(vUv.x * 9. + sin(vUv.y * 5. + id.x) * 1.6 + rnd(id + 2.) * 6.) * .5 + .5; inside *= (.62 + .55 * rnd(id + 21.)) * (.72 + .5 * streak * far + .14 * (1. - far)) * (.80 + .34 * sin(uTime * 1.7 + rnd(id + 31.) * 6.283 + vW.y * 1.3)); }
  else if (kind == 4) {
    // Tiles around the arm. The pale row below are his suckers.
    float d = bricks(vUv.yx, id), w = max(fwidth(vUv.y), fwidth(vUv.x)), k = rnd(id + 5.); base = mix(vec3(.26, .06, .62), vec3(.52, .10, .70), step(.45, k)); if (k > .84) base = vec3(.06, .46, .66); if (mod(id.x, 4.) < 1.) base = vec3(.13, .05, .46);
    float under = smoothstep(.62, .72, vL.z); vec2 s = vec2(vL.x * 1.5, fract(vUv.y * .5) * 2. - 1.); base = mix(base, vec3(.88, .60, .90) * smoothstep(.95, .55, length(s)) + .05, under * smoothstep(1.1, .7, w * 2.)); lead = (1. - smoothstep(.07, .07 + w * 1.3, d)) * (1. - under * .8) * .85; vec3 t = vec3(rnd(id), rnd(id + 7.), rnd(id + 13.)) - .5; n = normalize(n + t * .35); inside = .32;
  }
  else if (kind == 6) {
    // A goalie glove of padded fabric: ribbed cuff, strap, a pale grip palm, rolls on the fingers, and light stitches along the seams.
    vec2 q = vL.xy; float w = max(fwidth(q.x), fwidth(q.y)) + 1e-4, near = smoothstep(.030, .010, w), h = 0., seam = 1e3; bool front = vL.z > 0.; base = uGlove; soft_ = 1.;
    float palm = box(q - vec2(.0, .64), vec2(.37, .25), .14);
    if (q.y < .20) { float rib = sin(atan(vL.x, vL.z) * 26.); base = uGlove * (.42 + .10 * rib * near); h = rib * .012; }
    else if (q.y < .40 && abs(q.x) < .42) { float e = min(q.y - .20, .40 - q.y); base = mix(uGlove * .45, uGlove * .55 + vec3(.22, .30, .42), smoothstep(.012, .012 + w, e)); seam = abs(e - .045); if (front && abs(q.x + .12) < .11) { base = uGlove * .5; seam = 1e3; } h = smoothstep(0., .05, e) * .03; }
    else if (front && palm < 0.) { vec2 dot2 = fract(q * 17.) - .5; float d = length(dot2); base = uGlove * .72 + vec3(.13, .20, .30) + near * smoothstep(.34, .22, d) * vec3(.05, .07, .09); h = smoothstep(0., -.07, palm) * .05 + near * smoothstep(.36, .1, d) * .008; seam = abs(palm + .035); }
    else { float roll = q.y < .84 ? (abs(q.x) < .5 ? (q.y - .30) / .22 : (q.x + q.y) / .20) : (q.y - .84) / .175, f = abs(fract(roll) - .5); h = sqrt(max(0., 1. - pow(f * 2., 6.))) * .045; base *= mix(1., .55, smoothstep(.40, .5, f)); seam = min(front ? abs(palm - .035) : 1e3, (.5 - f) * .19 + .02); if (front && palm < .035) base *= .6; }
    float weave = sin(q.x * 210.) * sin(q.y * 210.); base *= 1. + .10 * weave * smoothstep(.012, .004, w); base = mix(base, vec3(.62, .78, 1.), smoothstep(.013 + w * .5, .006, seam) * step(.38, fract((q.x + q.y * 1.7) * 11.)) * near * .85);
    n = bump(n, h); base *= mix(.40, 1., smoothstep(.10, .42, ndv)); inside = .10; shine = .06;
    if (uGlue > 0.) { float run = .86 + .16 * sin(vL.x * 13.) + .10 * sin(vL.x * 29. + 1.), g = smoothstep(run - .18, run - .22 - w, 1.25 - q.y) * uGlue; vec2 s = q * 9.; vec2 k = floor(s); vec2 z = fract(s) - .5; float a = rnd(k) * 3.14, bar = box(vec2(z.x * cos(a) - z.y * sin(a), z.x * sin(a) + z.y * cos(a)), vec2(.30, .10), .1); vec3 candy = rnd(k + 3.) < .3 ? vec3(1., .85, .15) : rnd(k + 3.) < .6 ? vec3(.2, .9, .85) : vec3(1., 1., 1.); vec3 goo = mix(vec3(.95, .09, .36), candy, smoothstep(.02, -.02, bar) * step(.55, rnd(k + 6.))); base = mix(base, goo, g); inside = mix(inside, .22, g); shine = mix(shine, .8, g); soft_ = 1. - g; }
  }
  else if (kind == 11) {
    // Pink goo with thick rods of sugar in it, wet and bright.
    vec2 s = vUv * 5.2 + vec2(0., vL.x), k = floor(s), z = fract(s) - .5; float a = rnd(k) * 3.14, bar = box(vec2(z.x * cos(a) - z.y * sin(a), z.x * sin(a) + z.y * cos(a)), vec2(.38, .15), .14), pick = rnd(k + 3.), w = fwidth(bar) + .01; vec3 rod = pick < .5 ? vec3(.10, .85, .80) : vec3(1.);
    base = mix(vec3(.95, .06, .32), rod, (1. - smoothstep(-w, w, bar)) * step(.34, rnd(k + 6.))); inside = .22; shine = .9;
  }
  else if (kind == 9) { lead = 0.; }
  else if (kind == 10) { inside = .9; base = vC * .7; shine = 1.2; streak = 1.; }
  else if (kind == 5) { lead = 1.; }
  else if (kind == 7) { vec2 q = vec2(vL.x, (vL.y - .37) * 1.053); float a = max(abs(q.x - .02) - .065, abs(q.y) - .23), b = max(abs(q.x - .02) - .16, abs(q.y + .20) - .042), c = max(abs(q.x + .08) - .085, abs(q.y - .16) - .042), d = min(a, min(b, c)); base = mix(vec3(.02, .05, .16), base, smoothstep(0., fwidth(d) + .004, d)); lead = smoothstep(.355, .37, length(q)); inside = .55; }
  else if (kind == 2) { inside = .18; lead = (1. - smoothstep(.10, .26, ndv)) * .55; shine = .8; }
  if (kind == 1) {
    // The eye. Its white is strong at every light, the ring around the pupil is glass, and the pupil is black.
    vec3 d = normalize(vL); float a = acos(clamp(d.z, -1., 1.)), w = fwidth(a), t = atan(d.y, d.x), rim = uPupil + .20, petal = fract(t * 12. / 6.28318); vec3 white = vec3(.98, .97, 1.) * (.70 + .34 * ndv); vec3 ring = mix(vec3(.55, .10, 1.), vec3(.95, .30, .95), step(.5, fract(floor(t * 12. / 6.28318) * .5))) * 1.05; float seam = (1. - smoothstep(.06, .12, min(petal, 1. - petal))) * .6; ring *= 1. - seam;
    col = mix(ring, white, smoothstep(rim - w, rim + w, a)); col = mix(col, vec3(.05, .02, .12), (1. - smoothstep(.028, .028 + w * 1.5, abs(a - rim))) * .9); col = mix(vec3(.004, .002, .012), col, smoothstep(uPupil - w, uPupil + w, a));
    if (uDizzy > 0.) { float s = fract(a * 1.75 - t / 6.28318 + uTurn); vec3 whirl = mix(vec3(.10, .02, .26), white, smoothstep(.30, .36, s) * smoothstep(1., .94, s)); col = mix(col, whirl, uDizzy); }
    col = mix(col, vec3(1.35), max(smoothstep(.980, .986, dot(d, normalize(vec3(-.24, .27, .93)))), smoothstep(.9950, .9975, dot(d, normalize(vec3(.20, -.20, .96))))) * (1. - uDizzy)); col += skyMirror(reflect(-v, n), .1) * pow(1. - ndv, 3.) * .5; col *= .72 + .28 * smoothstep(-.6, .2, n.y);
  } else {
    vec3 light = shadeLight(vW, n), h = normalize(uKey + v); float spec = pow(max(dot(n, h), 0.), 90.) + .6 * pow(max(dot(n, normalize(v + vec3(0., .8, 0.))), 0.), 70.);
    if (kind == 9) { vec3 e = skyMirror(reflect(-v, n), .25); col = vC * (light * .45 + e * .75) + spec * 1.3; col *= mix(.35, 1., smoothstep(.08, .35, ndv)); }
    else if (kind == 3) { float far = length(vL.xy + vec2(0., 1.7)), ring = .5 + .5 * sin(far * 38.); base *= mix(vec3(.62, .36, .10), vec3(1.), smoothstep(1.30, 1.16, far) * smoothstep(1.02, 1.10, far) + smoothstep(1.02, .94, far)) * (.80 + .20 * ring); base = mix(base, base * vec3(.9, .55, .2), smoothstep(.40, .37, far) * smoothstep(.28, .33, far)); float sweet = 0.;
      if (uCandy > 0. && vL.z > 0.) {
        // Sprinkles stick to the plate: a splash of pink goo with thick rods in it.
        vec2 q = vL.xy + vec2(0., 1.7); float w = fwidth(far) + .004, wave = .70 + .16 * sin(atan(q.x, q.y) * 7.) + .10 * sin(atan(q.x, q.y) * 11. + 2.), goo = 1. - smoothstep(wave - w, wave + w, far); vec2 s = q * 4.2, k = floor(s), z = fract(s) - .5; float a = rnd(k) * 3.14, bar = box(vec2(z.x * cos(a) - z.y * sin(a), z.x * sin(a) + z.y * cos(a)), vec2(.40, .15), .14); float pick = rnd(k + 3.); vec3 rod = pick < .35 ? vec3(1., .80, .10) : pick < .7 ? vec3(.10, .85, .80) : vec3(1.);
        rod *= .75 + .5 * smoothstep(0., -.12, bar); base = mix(base, vec3(.95, .06, .30), goo); base = mix(base, rod, (1. - smoothstep(-.02, .03, bar)) * step(.30, rnd(k + 6.)) * step(far, 1.05)); sweet = max(goo, (1. - smoothstep(-.02, .03, bar)) * step(.30, rnd(k + 6.)) * step(far, 1.05)); }
      if (sweet > .5) col = base * (light * .75 + .25) + spec * .5; else col = base * (skyMirror(reflect(-v, n), .5) * .8 + light * .42 + .10) + vec3(1., .8, .4) * spec * 1.2 + base * uRing * 1.6; }
    else {
      // Light comes through the glass, most where one looks straight into it.
      float deep = .30 + .95 * pow(ndv, 1.4), edge = pow(1. - ndv, 2.6);
      // One lamp hangs in the middle of him. How near the look passes by it says how bright a pane is, so the light moves over the scales when one goes around him.
      if (kind == 0) { vec3 to = uLamp - cameraPosition; float miss = length(cross(to, -v)); deep = .20 + 1.75 / (1. + miss * miss * 1.9); }
      col = base * light * mix(.9, .40, min(inside, 1.)) + base * inside * uInside * deep * 2.0 + (vec3(1.) + base) * spec * shine * (kind == 0 ? .7 : 1.);
      if (kind == 0 || kind == 10) { col += (base * 1.7 + vec3(.10, .05, .30)) * edge * .8 + bubble * (base * 1.1 + .12) * (.4 + uInside * .5); }
      col += skyMirror(reflect(-v, n), .2) * pow(1. - ndv, 4.) * .35 * (1. - soft_) + soft_ * (base * .9 + .03) * edge * .7;
      vec3 metal = vec3(.020, .018, .042) * (.4 + light * .8) + skyMirror(reflect(-v, n), .25) * vec3(.030, .030, .045) + spec * .9 + vec3(1.7, 1.05, .32) * uRing * (.6 + .4 * sin(vW.y * 5. - uTime * 22.)); col = mix(col, metal, lead);
    }
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type GlassUniforms = Record<"uGlove" | "uInside" | "uRing" | "uPupil" | "uDizzy" | "uTurn" | "uGlue" | "uCandy" | "uLamp", IUniform>;
export function glass(arms: boolean, own: GlassUniforms, more: Record<string, IUniform> = {}): ShaderMaterial {
  const m = new ShaderMaterial({ name: arms ? "octopus arms" : "octopus", defines: arms ? { ARMS: 1 } : {}, uniforms: { ...look, ...own, ...more }, vertexShader: VERTEX.replace("* aScale", "* length(aRef)").replace("cross(T, aRef)", "cross(T, normalize(aRef))"), fragmentShader: FRAGMENT, side: 2 }); m.vertexColors = true; return m;
}

/**
 * The light of his eye: a violet cone down to the hero whom he watches, and a filled soft spot below him. Never a ring, never gold.
 * It is drawn before the shade and the marks on the ground (renderOrder 0.9), so that a danger stays red and the ring of the player stays gold in his light. `linear`: the high tier mixes
 * in linear light, where the same share looks weaker, so it gets more.
 */
export function beam(own: { uFrom: IUniform; uTo: IUniform; uWide: IUniform; uPower: IUniform }, linear: boolean): ShaderMaterial {
  return new ShaderMaterial({ name: "octopus beam", defines: linear ? { LINEAR: "1" } : {}, uniforms: { ...look, ...own }, transparent: true, premultipliedAlpha: true, depthWrite: false, side: 2,
    vertexShader: `uniform vec3 uFrom, uTo; uniform float uWide; attribute float aSpot; varying vec3 vW, vN; varying float vT, vSpot;\nvoid main() { float t = position.y; vSpot = aSpot; vT = t; vec3 d = normalize(uTo - uFrom), X = normalize(cross(d, vec3(0., 1., 0.))), Y = cross(X, d), round = vec3(position.x, 0., position.z); if (aSpot > .5) { vW = uTo + round * uWide * 1.12; vN = vec3(0., 1., 0.); } else { vec3 side = X * position.x + Y * position.z; vW = mix(uFrom + side * .42, uTo + round * uWide, t); vN = side; } gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,
    fragmentShader: `#define SHADE_FRAGMENT\nvarying vec3 vW, vN; varying float vT, vSpot; uniform float uPower;\n${SHADE}\nvoid main() { vec3 c = vec3(.20, .05, .90); float a; if (vSpot > .5) a = .80 * (1. - smoothstep(.50, 1., vT)); else { float f = abs(dot(normalize(vN), normalize(cameraPosition - vW))); a = f * mix(.40, .20, vT) * smoothstep(.02, .16, vT); } a *= uPower;
#ifdef LINEAR
  c *= mix(vec3(1.9, 3., 2.2), vec3(1.2), smoothstep(.2, .8, a)); a = 1. - pow(1. - a, 1.9);
#endif
  gl_FragColor = shadeBlend(vec4(c * a, a), vW);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
}
