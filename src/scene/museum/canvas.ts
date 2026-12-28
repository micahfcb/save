/**
 * The picture in a frame. It shows a photo of its world, and for the jump the first view of the real level. Both are finished
 * pictures from the screen, so the shader takes the tone curve back out of them: the curve comes again at the end, and the cut from
 * the canvas into the level cannot be seen.
 */
import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector4, type Texture } from "three";
import { SHADE, TONE, look } from "../kit.ts";

export const WIDE = 3.2, HIGH = 2, MIDDLE = 2.15, /** The canvas lies a little in front of the wall. */ DEEP = 0.2;

const VERTEX = /* glsl */ `varying vec2 vP; varying vec3 vW; void main() { vP = position.xy; vec4 p = modelMatrix * vec4(position, 1.); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
#ifndef TONE_MAPPING
${TONE}
#endif
uniform sampler2D uPhoto, uStill; uniform vec2 uFit; uniform vec4 uHit[2]; uniform float uWake, uLit, uStir, uLife, uBook, uGleam; varying vec2 vP; varying vec3 vW;
vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
vec3 curveBack(vec3 y) { y = clamp(y, 0., .995); vec3 a = 2.43 * y - 2.51, b = .59 * y - .03; return (-b - sqrt(max(b * b - .56 * a * y, 0.))) / (2. * a); }
/** The light that the tone curve turns into this colour. The curve gives a part of the brightness to all channels alike. The brightest
    channel is exact at once, and three steps of Newton find the others. */
vec3 before(vec3 y) {
  vec3 x = curveBack(y); float share = .4 * max(y.r, max(y.g, y.b)) / max(max(x.r, max(x.g, x.b)), 1e-4);
  for (int i = 0; i < 3; i++) { vec3 low = x * (2.43 * x + .59) + .14, top = x * (2.51 * x + .03); x = max(x - (.6 * top / low + share * x - y) / (.6 * ((5.02 * x + .03) * low - top * (4.86 * x + .59)) / (low * low) + share), 0.); }
  return x;
}
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(0., 1., 57., 58.) + dot(i, vec2(1., 57.))) * 43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
void main() {
  // The paint is wet: rings run out from every place where a hero went in, and it stirs by itself while something wants out.
  vec2 move = uStir * .035 * vec2(sin(vP.y * 5. + uTime * 7.), cos(vP.x * 4. + uTime * 6.)); float ring = 0.;
  for (int i = 0; i < 2; i++) { if (uHit[i].z < 0.) continue; vec2 to = vP - uHit[i].xy; float d = length(to), front = uHit[i].z * 3.4, w = exp(-pow((d - front) * 3.2, 2.)) * exp(-uHit[i].z * 2.2) * uHit[i].w; move += to / max(d, .05) * sin((d - front) * 16.) * w * .16; ring += w * (.5 + .5 * cos((d - front) * 16.)); }
  vec2 at = vP + move, photo = at / vec2(${WIDE.toFixed(1)}, ${HIGH.toFixed(1)}) + .5, still = at / uFit + .5; still = 1. - abs(1. - mod(still, 2.));
  // The still appears stroke by stroke.
  float dab = noise(vec2(dot(vP, vec2(.94, .34)) * 2.2, dot(vP, vec2(-.34, .94)) * 11.)) * .7 + .3 * noise(vP * 9.), wake = smoothstep(dab - .06, dab + .06, uWake * 1.12 - .06);
  // The view of an upright or a very long screen covers only a part of the canvas. Around it the photo stays, with an edge of strokes. The view itself is never touched.
  vec2 beyond = abs(vP) - uFit * .5; float alive = wake * (1. - smoothstep(dab - .3, dab + .3, (max(beyond.x, beyond.y) - .12) * 4.)), shine = alive * (1. - wake);
  vec3 a = before(linear(texture2D(uPhoto, vec2(photo.x, 1. - photo.y)).rgb)), b = before(linear(texture2D(uStill, still).rgb));
  // In the room the canvas has varnish and hangs in the light of its lamp. In the jump it becomes the place itself.
  vec2 side = abs(vP) / vec2(${(WIDE / 2).toFixed(1)}, ${(HIGH / 2).toFixed(1)}); float inner = mix(.55, 1., smoothstep(0., .10, 1. - max(side.x, side.y))), grain = noise(vP * vec2(30., 260.)) * .5 + noise(vP * vec2(260., 30.)) * .5;
  float grey = dot(a, vec3(.3, .5, .2)); vec3 room = mix(vec3(grey) * vec3(.7, .8, 1.) * .35, a, uLit) * (.72 + .45 * smoothstep(-1., 1., vP.y)) * (.9 + .2 * grain) * inner + vec3(1., .75, .45) * .05 * pow(max(vP.y + .1, 0.), 3.) * (.6 + grain) * uLit;
  // An open book has a fold in the middle with two staples, bent pages, and glass over it instead of varnish.
  float fold = .42 + .58 * smoothstep(.0, .20, abs(vP.x)) - .10 * smoothstep(1.1, 1.6, vP.x), glass = 1. - smoothstep(.14, .16, abs(vP.x * .8 + vP.y - 1.05)) + .6 * (1. - smoothstep(.04, .05, abs(vP.x * .8 + vP.y - .78)));
  room = mix(room, mix(vec3(grey) * .3, a, uLit) * (.62 + .30 * smoothstep(-1., 1., vP.y)) * fold + vec3(.05, .055, .06) * glass, uBook);
  vec2 pin = abs(vec2(vP.x, abs(vP.y) - .55)); room = mix(room, vec3(.55, .58, .65), uBook * step(pin.x, .011) * step(pin.y, .10));
  // It shines by itself, and a band of light runs over it once.
  room *= 1. + .9 * uGleam; room += a * uGleam * (1. - uGleam) * 3. * (1. - smoothstep(.0, .55, abs(vP.x + vP.y * .4 - mix(-2.2, 2.2, uGleam))));
  vec3 col = mix(shadeGrade(room), b, alive * uLife) + vec3(1.6, 1.15, .55) * ring * .5 + mix(vec3(1., .8, .45) * 2., vec3(.5), uBook) * uLife * shine;
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type Canvas = {
  mesh: Mesh;
  /** How the paint moves by itself, 0 to 1, and how bright the picture is: 0 locked, 1 open. */
  /** The photo of its world, as soon as it is here. Null: it is gone again, and nothing is drawn. */
  photo(t: Texture | null): void;
  stir(k: number): void; lit(k: number): void;
  /** Whether the camera can see it. Without a picture it is not drawn. */
  near(k: boolean): void;
  /** 0 to 1: the picture shines by itself (the ending). */
  gleam(k: number): void;
  /** The first view of the level. `wide`, `high`: the part of the canvas that the whole view covers. */
  still(view: Texture | null, wide: number, high: number): void;
  /** How much of the still has appeared, 0 to 1. */
  wake(k: number): void;
  /** Rings around a place where somebody went in. `age` in seconds, below 0 is none. */
  hit(i: 0 | 1, x: number, y: number, age: number, power: number): void;
  dispose(): void;
};
const shape = new PlaneGeometry(WIDE + 0.06, HIGH + 0.06);

/** `book`: 1 when the picture is printed in an open book. */
export function createCanvas(photo: Texture, book = 0): Canvas {
  // Party warmup visits hidden canvases too. Never leave a disposed photo in their uniforms.
  const blank = photo;
  const u = { ...look, uPhoto: { value: photo }, uStill: { value: photo as Texture }, uFit: { value: new Vector2(WIDE, HIGH) }, uHit: { value: [new Vector4(0, 0, -1, 0), new Vector4(0, 0, -1, 0)] }, uWake: { value: 0 }, uLit: { value: 1 }, uStir: { value: 0 }, uLife: { value: 1 }, uBook: { value: book }, uGleam: { value: 0 } };
  const m = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: u }), mesh = new Mesh(shape, m); mesh.name = "canvas"; let hung = false;
  return {
    mesh, photo(t) { if (u.uStill.value === photo) u.uStill.value = t ?? blank; u.uPhoto.value = photo = t ?? blank; hung = !!t; }, near(k) { mesh.visible = k && hung; }, stir(k) { u.uStir.value = k; }, lit(k) { u.uLit.value = k; }, gleam(k) { u.uGleam.value = k; }, wake(k) { u.uWake.value = k; },
    still(view, wide, high) { if (view) hung = true; /* also when its photo is still on the way */ u.uStill.value = view ?? photo; u.uFit.value.set(wide, high); },
    hit(i, x, y, age, power) { u.uHit.value[i].set(x, y, age, power); }, dispose() { m.dispose(); },
  };
}
