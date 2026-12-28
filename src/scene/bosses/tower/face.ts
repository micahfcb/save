/** The face of the Block Boss, painted on the front of his head. Boss and hero share it. */
import { Vector4 } from "three";

export type Face = { /** Right, up: -1 to 1. */ gaze: [number, number]; /** 0 open, 1 closed. */ lid: number; /** 1: spirals. */ dizzy: number; /** Half its width, how it bends (up: he smiles), how far it is open, teeth 0 or 1. */ mouth: [number, number, number, number]; /** How high the brows are, and how angry (their inner ends down). */ brow: [number, number]; /** Size of the pupils. */ pupil: number };
export const calmFace = (): Face => ({ gaze: [0, 0], lid: 0.1, dizzy: 0, mouth: [0.34, 0.12, 0.02, 0], brow: [0, 0], pupil: 0.19 });
export const faceUniforms = () => ({ uEye: { value: new Vector4(0, 0, 0.1, 0) }, uMouth: { value: new Vector4(0.34, 0.12, 0.02, 0) }, uPupil: { value: 0.19 } });
export function show(u: ReturnType<typeof faceUniforms>, f: Face): void { u.uEye.value.set(f.gaze[0], f.gaze[1], f.lid, f.dizzy); u.uMouth.value.set(...f.mouth); u.uPupil.value = f.pupil; }
/** p: 1 is half the height of the head. */
export const FACE = /* glsl */ `
uniform vec4 uEye, uMouth; uniform float uPupil;
void faceAt(vec2 p, inout vec3 c, inout float gloss) {
  float px = max(fwidth(p.x), fwidth(p.y)) * .8; vec3 ink = vec3(.055, .03, .10), skin = c;
  // Rosy cheeks, dabbed on with a dry brush.
  float cheek = length((vec2(abs(p.x), p.y) - vec2(.90, -.30)) * vec2(1., 1.25)); c = mix(c, vec3(.95, .47, .56), (1. - smoothstep(.10, .24, cheek + .06 * woodNoise(p * 14.))) * .75);
  #ifdef BAD
    float band = abs(p.y - .22 - .06 * cos(p.x * 3.)) - .54; c = mix(c, vec3(.035, .02, .06), uBad.x * (1. - smoothstep(-px, px, band)));
  #endif
  float side = p.x < 0. ? -1. : 1.; vec2 e = (vec2(abs(p.x), p.y) - vec2(.43, .22)) / vec2(.35, .42); float r = length(e), ex = px / .35;
  c = mix(c, ink, 1. - smoothstep(1.09 - ex, 1.09 + ex, r));
  float ball = 1. - smoothstep(1. - ex, 1. + ex, r); vec3 eye = vec3(1.) * (.94 + .06 * smoothstep(1., .3, r));
  vec2 g = vec2((p.x - side * .43) / .35, e.y) - uEye.xy * .42; float pr = length(g * vec2(.35, .42)); eye = mix(eye, vec3(.12, .20, .52), 1. - smoothstep(uPupil - px, uPupil + px, pr)); eye = mix(eye, ink, 1. - smoothstep(uPupil * .66 - px, uPupil * .66 + px, pr));
  eye = mix(eye, vec3(1.3), 1. - smoothstep(.05 - px, .05 + px, length(g * vec2(.35, .42) - vec2(-.06, .08))));
  if (uEye.w > .5) { vec2 q = vec2((p.x - side * .43) / .35, e.y); float a = atan(q.y, q.x * side), s = fract(length(q) * 2.4 - a / 6.2832 + uTime * .9); eye = mix(vec3(1.), ink, smoothstep(.36, .46, s) * (1. - smoothstep(.90, .99, s))); }
  // The lid comes down, painted like the head, with a dark line along its edge.
  float lid = 1.05 - 2.1 * uEye.z, low = e.y - lid - .12 * e.x * e.x; eye = mix(eye, ink, smoothstep(-.13 - ex, -.13 + ex, low)); eye = mix(eye, skin * .82, smoothstep(-ex, ex, low)); c = mix(c, eye, ball);
  // The mouth: teeth are little blocks.
  vec2 m = p - vec2(0., -.56); float w = uMouth.x, k = clamp(m.x / w, -1., 1.), arc = uMouth.y * (k * k - .5), open = uMouth.z * sqrt(max(1. - k * k, 0.)), top = arc + open * .45, low2 = arc - open, thick = .045;
  float in_ = max(max(m.y - top, low2 - m.y), abs(m.x) - w), line = max(max(m.y - top - thick, low2 - thick - m.y), abs(m.x) - w - thick * .6); c = mix(c, ink, 1. - smoothstep(-px, px, line));
  vec3 deep = mix(vec3(.30, .05, .14), vec3(.92, .38, .48), smoothstep(.0, .06, -(m.y - low2) + open * .55 - .10 * k * k)); float tooth = step(m.y, top) * smoothstep(-px, px, m.y - (top - open * .42)) * smoothstep(.04, .10, abs(fract(m.x * 5.5 + .5) - .5) * 1.) ; deep = mix(deep, vec3(1., .97, .90), tooth * uMouth.w);
  c = mix(c, deep, (1. - smoothstep(-px, px, in_)) * step(.03, uMouth.z)); gloss = .6;
}`;
