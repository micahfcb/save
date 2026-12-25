/**
 * The one material of the town: raw and painted card, the cut through it, printed tin, tape, cotton wool, and cooled lava.
 * Two pictures: the print with its height (prints.ts), and one small tile with fibres, soft patches and scratches.
 */
import { DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, ShaderMaterial, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { dice, noise } from "../painting/plan.ts";
import { HIGH, LUMP_AT, WALL } from "./size.ts";

/** r soft patches, g long fibres and specks, b scratches (1 is none), a sharp folds like crumpled foil. */
export function makeGrain(smooth: number): DataTexture {
  const n = 256, r = dice(3), out = new Uint8Array(n * n * 4), fibre = new Float32Array(n * n).fill(0.5), scratch = new Float32Array(n * n).fill(1);
  const line = (to: Float32Array, long: number, bend: number, power: number) => { let x = r() * n, y = r() * n, a = r() * 6.28; for (let i = 0; i < long; i++) { a += (r() - 0.5) * bend; x += Math.cos(a); y += Math.sin(a); const k = ((y | 0) & 255) * n + ((x | 0) & 255); to[k] += power * Math.sin((i + 0.5) / long * Math.PI); } };
  for (let i = 0; i < 1500; i++) line(fibre, 8 + r() * 30, 0.35, (r() - 0.5) * 0.7); for (let i = 0; i < 26; i++) line(scratch, 20 + r() * 90, 0.03, -0.9);
  /** Noise that repeats after one tile. */
  const tile = (x: number, y: number, f: number, s: number) => { const u = x / n, v = y / n, at = (a: number, b: number) => noise(a * f + s, b * f + s * 1.7); return (at(u, v) * (1 - u) + at(u - 1, v) * u) * (1 - v) + (at(u, v - 1) * (1 - u) + at(u - 1, v - 1) * u) * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = y * n + x, soft = tile(x, y, 5, 20) * 0.6 + tile(x, y, 13, 50) * 0.4, fold = 1 - Math.abs(tile(x, y, 7, 80) - 0.5) * 3 - Math.abs(tile(x, y, 15, 90) - 0.5) * 1.2;
    out[k * 4] = soft * 255; out[k * 4 + 1] = Math.max(0, Math.min(1, fibre[k] * 0.8 + r() * 0.2)) * 255; out[k * 4 + 2] = Math.max(0, Math.min(1, scratch[k])) * 255; out[k * 4 + 3] = Math.max(0, Math.min(1, fold)) * 255;
  }
  const t = new DataTexture(out, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}

const VERTEX = /* glsl */ `${SHADE}
varying vec3 vW, vN; varying vec2 vPrint, vMeter; varying float vReady;
#ifdef GROUND
void main() { vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vN = vec3(0., 1., 0.); vMeter = q.xz; vPrint = q.xz / GROUND + .5; vReady = 0.; gl_Position = projectionMatrix * viewMatrix * q; }
#else
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec4 vTint; varying vec2 vKind;
#ifdef MOVES
attribute vec4 aMove; attribute vec3 aLava; varying vec3 vLava, vAt;
#endif
void main() {
  mat4 at = modelMatrix; vReady = 0.; vec3 p = position;
  #ifdef MOVES
  // After a hit the card bends and shivers.
  at = at * instanceMatrix; float hit = exp(-aMove.z * 5.) * cos(aMove.z * 38.); p.z -= hit * .22 * smoothstep(0., 2.6, p.y); vReady = aMove.y;
  vLava = aLava; vAt = position; const vec3 LUMP = vec3(${LUMP_AT.map((v) => v.toFixed(2)).join()});
  if (abs(aKind.x - 6.) < .5) p = LUMP + (p - LUMP) * aLava.x * (1. + .25 * sin(aLava.x * 3.14)) * (1. - smoothstep(.1, .6, aLava.y)); if (aKind.x > 6.5) p *= smoothstep(.35, .9, aLava.y);
  #endif
  vec4 q = at * vec4(p, 1.); vW = q.xyz; vN = normalize(mat3(at) * normal); vPrint = uv; vMeter = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * q;
}
#endif`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uPrint, uGrain; varying vec3 vW, vN; varying vec2 vPrint, vMeter; varying float vReady;
#ifndef GROUND
varying vec4 vTint; varying vec2 vKind;
#endif
#ifdef MOVES
varying vec3 vLava, vAt;
#endif
const float WALL = ${WALL.toFixed(1)}, HIGH = ${HIGH.toFixed(1)};
const vec3 KRAFT = vec3(.605, .385, .185);
/**
 * What metal sees from the bottom of the box: the town below, a dark line where it ends, the painted walls, the bright flaps, then the dim
 * room with a window. The lamp is a long bright tube with a sharp edge, and it sways a little. The hard steps between them make it metal.
 * soft: how much of all this falls into one pixel. Far away and on thin wire the steps melt, so nothing sparkles.
 */
vec3 mirrored(vec3 r, float soft) {
  float up = r.y, o = soft * .5; vec3 c = mix(vec3(.30, .21, .20), vec3(.13, .10, .16), smoothstep(-.7, -.02, up));
  c = mix(c, vec3(.50, .40, .56), smoothstep(-.01 - o, .03 + o, up)); c = mix(c, vec3(1.0, .72, .42), smoothstep(.25 - o, .28 + o, up)); c = mix(c, vec3(.10, .07, .09), smoothstep(.44 - o, .50 + o, up));
  c += vec3(.75, .85, 1.1) * smoothstep(.62 - o, .66 + o, up) * (1. - smoothstep(.80 - o, .84 + o, up)) * smoothstep(.1 - o, .16 + o, r.x);
  vec3 lamp = normalize(vec3(uKey.x + .03 * sin(uTime * .9), uKey.y * .7, uKey.z)); float along = dot(normalize(vec3(r.x, r.y * .18, r.z)), normalize(vec3(lamp.x, lamp.y * .18, lamp.z)));
  // The softer the picture of the lamp, the wider and weaker it is.
  c += uKeyColor * (2.4 / (1. + soft * 9.) * smoothstep(.972 - soft * .5, .984 + soft * .02, along) + .45 * smoothstep(.80, .98, along)) * smoothstep(-.65, -.35, up);
  return c;
}
/** How much of the lamp comes over the edge of the box, 0 to 1. The walls beside the lamp lie in shade, and it is dim in the corners. */
float lampAt(vec3 p) {
  float side = p.y + (p.x + WALL) / max(-uKey.x, .05) * uKey.y, front = p.y + (WALL - p.z) / max(uKey.z, .05) * uKey.y;
  return smoothstep(HIGH - 1.5, HIGH + 7., side) * smoothstep(HIGH - 1.5, HIGH + 7., front);
}
/** Tilts a normal by a height in meters, without a second look into a picture. */
vec3 raised(vec3 n, float h) { vec3 x = dFdx(vW), y = dFdy(vW), a = cross(y, n), b = cross(n, x); float k = dot(x, a); return normalize(abs(k) * n - sign(k) * (dFdx(h) * a + dFdy(h) * b)); }
void main() {
  #ifndef GROUND
  shadeSee(vW); vec4 tint = vTint; float is = vKind.x, paint = vKind.y;
  #else
  vec4 tint = vec4(1.); float is = 0., paint = 0.;
  #endif
  vec4 print = texture2D(uPrint, vPrint), g = texture2D(uGrain, vMeter * .24);
  float high = print.a;
  #ifdef GROUND
  // The round plate in the middle is tin.
  is = length(vW.xz - vec2(0., -1.)) < PLATE ? 2. : 0.;
  #endif
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW), base; float open = tint.a, px = max(fwidth(vMeter.x), 1e-4), near = 1. - smoothstep(.03, .11, px), wide = length(fwidth(vW)), close = 1. - smoothstep(.012, .05, wide), gloss = 0., steel = 0., h = 0.;
  vec3 kraft = KRAFT * (.80 + .26 * g.r + .26 * (g.g - .3));
  if (is < .5) {
    // Card: the waves inside show through as soft stripes. The paint leaves some fibres free.
    float wave = sin(vMeter.x * 27.) * (1. - smoothstep(.02, .07, px)); base = kraft * (1. + .035 * wave);
    #ifdef GROUND
    base = print.rgb * (.86 + .16 * g.r + .22 * (g.g - .4)); h = high * .03;
    #else
    float cover = paint * smoothstep(.10, .24, g.g * .6 + g.r * .5 - .12); base = mix(base, tint.rgb * print.rgb * (.88 + .20 * g.r), cover);
    #endif
    h += (g.g * .010 + g.r * .05 + wave * .0025) * near;
  } else if (is < 1.5) {
    // The cut: two smooth sheets and a wave between them, as many layers as are glued on each other.
    float v = fract(vMeter.y), y = .5 + .30 * sin(vMeter.x * 27.), aa = max(fwidth(vMeter.y), .02), wall = 1. - smoothstep(.10, .10 + aa, min(v, 1. - v)), wave = 1. - smoothstep(.08, .08 + aa * 1.5, abs(v - y) * .8);
    float full = max(wall, wave), far = smoothstep(.02, .06, px); base = KRAFT * mix(mix(.24, 1.12, full), .70 + .22 * wall, far) * (.9 + .2 * g.g); open *= mix(1., mix(.7, 1., full), 1. - far);
  } else if (is < 2.5) {
    // Printed tin: enamel over steel, pressed seams, fine scratches down to the bare metal.
    base = print.rgb * tint.rgb; steel = max(max((1. - g.b) * close * .5, smoothstep(.80, .98, high)), paint); base = mix(base * (.92 + .16 * g.r), vec3(.40, .40, .41), steel); h = mix(high, .5, smoothstep(.72, .86, high)) * .045 * close + g.r * .02; gloss = 1.;
  } else if (is < 3.5) { base = mix(vec3(.62, .45, .22), kraft, .3) * (1. + .12 * sin(vMeter.x * 60.) * near); h = g.a * .012; gloss = .55; }
  else if (is < 4.5) { base = KRAFT * 1.05 * (.9 + .2 * g.g); }
  else if (is < 5.5) { base = vec3(.86, .84, .80) * (.86 + .24 * g.r); h = g.g * .05 + g.r * .1; open = mix(open, 1., .75); }
  else if (is > 6.5) { base = mix(vec3(.05, .045, .05), vec3(.30, .28, .28), g.g); }
  else { base = vec3(.040, .036, .046) * (.7 + .7 * g.g); h = g.r * .3 + g.g * .03; gloss = .25; }
  vec3 ember = vec3(0.);
  #ifdef MOVES
  // Scorched around the lump. Then a hole opens there and eats the card, with a thin warm line at its edge, until only a low stub stands.
  if (is < 5.5 && vLava.x > 0.) {
    float rough = .5 + .25 * sin(vAt.x * 7.3 + 2. * sin(vAt.y * 5.1)) + .25 * sin(vAt.y * 8.7 - 1.7 * sin(vAt.x * 4.3)) * cos(vAt.x * 17. + vAt.y * 5.) + .14 * sin(vAt.x * 31. + 3. * vAt.y), far = distance(vAt.xy, vec2(${LUMP_AT[0].toFixed(2)}, ${LUMP_AT[1].toFixed(2)})), burn = vLava.y * 4.6 + .3 * step(.001, vLava.y);
    float hole = min(far + rough * .55 - burn, 99.); if (vLava.y > 0.) { float stub = .10 + rough * .42 - vAt.y; hole = max(hole, stub); if (hole < 0.) discard; }
    float black = vLava.y > 0. ? 1. - smoothstep(.02, .34, hole) : 0., brown = 1. - smoothstep(.70, 1.45, far + rough * .5);
    base = mix(base, base * vec3(.26, .14, .09), max(brown * vLava.x, vLava.y > 0. ? 1. - smoothstep(.2, .9, hole) : 0.)); base = mix(base, vec3(.022, .018, .02), black);
    ember = vec3(2.2, .48, .05) * (1. - smoothstep(.0, .05 + fwidth(hole), hole)) * step(.001, vLava.y) * (.05 + .95 * vLava.z);
  }
  #endif
  n = raised(n, h);
  // One lamp: its light, the shade of the box, and the warm dark of the corners.
  float lamp = lampAt(vW); vec2 corner = smoothstep(vec2(WALL * .55), vec2(WALL), abs(vW.xz)); vec3 keyed = uKeyColor * max((dot(n, uKey) + .12) / 1.12, 0.);
  vec3 light = max(shadeLight(vW, n) - keyed * (1. - lamp), 0.) * (1. - .55 * corner.x * corner.y), col = base * (is > 4.5 && is < 5.5 ? mix(light, vec3(.62, .52, .56), .6) : light) * open;
  if (gloss > 0.) {
// A pressed sheet is never quite flat, so what it mirrors swims a little.
    vec3 r = normalize(reflect(-view, n) + (vec3(g.r, g.a, g.r) - vec3(.5, .4, .5)) * vec3(.16, .22, .16)); float soft = clamp(length(fwidth(r)) * 1.2 + wide * 1.5, .0, .6), edge = pow(1. - max(dot(n, view), 0.), 4.);
    vec3 seen = mirrored(r, soft) * (.35 + .65 * lamp); if (is < 2.5) col = mix(col + seen * (.10 + .5 * edge) * open, col * .22 + seen * vec3(.92, .91, .90) * mix(.4, 1., open), steel); else col += seen * .06 * open;
  }
  if (is > 5.5 && is < 6.5) { float crack = 1. - smoothstep(.012, .04 + fwidth(g.r) * 2., abs(g.r - .5)), warm = .6 + .4 * sin(uTime * 1.7 + vMeter.x * 2.); col += vec3(2.6, .62, .08) * crack * warm * (.5 + .5 * open);
    #ifdef MOVES
    col = mix(col, mix(vec3(.60, .045, .005), vec3(2.2, .62, .05), smoothstep(.25, .75, g.r * .6 + .5 * max(dot(n, view), 0.) - .1)), vLava.z * .92);
    #endif
  }
  col += ember;
  col += vec3(.9, .72, .35) * vReady * (.22 + .16 * sin(uTime * 9.));
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const toy = (print: Texture, grain: Texture, defines: Record<string, string> = {}) => new ShaderMaterial({ name: "toy", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, defines, uniforms: { ...look, uPrint: { value: print }, uGrain: { value: grain } } });
