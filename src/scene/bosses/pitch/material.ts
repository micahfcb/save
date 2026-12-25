/** Paper: matte, with fibers, cut edges and light that shines through thin parts. One material each for the card with his face, the arms, the flags and the balls. */
import { type ShaderMaterial, type Texture } from "three";
import { clay } from "../../cast/clay.ts";
import { PAPER } from "./paper.ts";

/** Bones of the model, in the order of art/cast/pitch.py. */
export const BONE = { card: 0, goal: 1, teethT: 2, teethB: 3, tongue: 4, eyeL: 5, eyeR: 6, browL: 7, browR: 8 } as const;
export const BONES = 9;

const SHARED = "precision highp sampler2D; attribute vec4 aPart, aBones; varying float vThin, vEye;\n#ifdef INSTANCES\nattribute vec4 iA, iB, iC, iD;\n#endif\n";
const END = "gloss = aBones.w / 255.; vThin = aBones.z / 255.;";
/** The card bends point by point. The tongue rolls out like a party blower. All else on him is stiff and sits on its bone. */
const CARD_HEAD = `${SHARED}uniform vec4 uBone[${BONES * 3}], uTongue; uniform float uParts; uniform mat4 uRoot;\n${PAPER}
/** The tongue in its own plane: x forward, y up. zw is its normal. uTongue: rolled out length, first angle, bend, size of the curl. */
vec4 tongueAt(float s) {
  float u = min(s, uTongue.x), a = uTongue.y + uTongue.z * u; vec2 p = abs(uTongue.z) < .01 ? u * vec2(cos(a), sin(a)) : vec2(sin(a) - sin(uTongue.y), cos(uTongue.y) - cos(a)) / uTongue.z, t = vec2(cos(a), sin(a)), n = vec2(-t.y, t.x);
  float b = s - uTongue.x; if (b <= 0.) return vec4(p, n);
  float turn = b / uTongue.w, r = uTongue.w * (1. - .55 * min(turn / 22., 1.)); return vec4(p + n * uTongue.w + r * (sin(turn) * t - cos(turn) * n), -sin(turn) * t + cos(turn) * n);
}`;
const CARD_MAIN = `
  int bone = int(aBones.x + .5); vec3 q = position, m = normal; vEye = abs(aPart.x - 11.) < .5 ? (bone == ${BONE.eyeL} ? 1. : 2.) : 0.;
  if (bone == 0) {
    // Folded behind him, the strip around his border lies flat, or it would come through the front.
    q.z = min(q.z, mix(.5, .115, clamp(max(max(uFold.x, uFold.y), max(uFold.z, uFold.w)) * .5, 0., 1.)));
    vec3 at = paperAt(q), across = normalize(paperAt(q + vec3(.03, 0., 0.)) - at), up = normalize(paperAt(q + vec3(0., .03, 0.)) - at); m = normalize(across * m.x + up * m.y + cross(across, up) * m.z); q = at;
  } else {
    if (bone == ${BONE.tongue}) { vec4 r = tongueAt(q.y); q = vec3(q.x, r.y, r.x); m = -vec3(0., r.w, r.z) * sign(m.z); }
    vec4 h = vec4(q, 1.); q = vec3(dot(uBone[bone * 3], h), dot(uBone[bone * 3 + 1], h), dot(uBone[bone * 3 + 2], h)); m = vec3(dot(uBone[bone * 3].xyz, m), dot(uBone[bone * 3 + 1].xyz, m), dot(uBone[bone * 3 + 2].xyz, m));
  }
  if (aPart.y > .5 && mod(floor(uParts / exp2(aPart.y)), 2.) < .5) q = vec3(0.);
  p = (uRoot * vec4(q, 1.)).xyz; n = normalize(mat3(uRoot) * m); ${END}`;
/** iA: where the arm begins, w its width. iB: where the hand is, w half the depth of a fold. iC: how far its middle hangs away from the straight line. iD: across. */
const ARM_MAIN = `
  float s = position.y; vec3 mid = (iA.xyz + iB.xyz) * .5 + iC.xyz, a = mix(iA.xyz, mid, s), b = mix(mid, iB.xyz, s), along = normalize(mix(mid - iA.xyz, iB.xyz - mid, s) + 1e-5), out_ = normalize(cross(iD.xyz, along)), across = cross(along, out_);
  p = mix(a, b, s) + across * position.x * iA.w * (1. - .35 * s) + out_ * position.z * iB.w; n = normalize(out_ * iC.w - along * sign(normal.x) * iB.w * 2.) * sign(normal.z); vEye = 0.; ${END}`;
/** iA: the tip, w its size. iB: where the pole points, w how far it bends. iC: the way the cloth hangs, w its wave. */
const FLAG_MAIN = `
  vec3 up = iB.xyz, cloth = normalize(iC.xyz - up * dot(iC.xyz, up) + 1e-5), side = cross(cloth, up), q = position, m = normal; float lift = q.y * q.y * iB.w * .16; vEye = 0.;
  if (aBones.x > .5) { float w = sin(q.x * 5. - iC.w) * .13 * q.x; q.z += w; m = normalize(vec3(-cos(q.x * 5. - iC.w) * .6, 0., 1.)) * sign(m.z); }
  p = iA.xyz + (cloth * (q.x + lift) + up * q.y + side * q.z) * iA.w; n = normalize(cloth * m.x + up * m.y + side * m.z); ${END}`;
/** iA: middle and size. iB, iC: two of its axes. */
const BALL_MAIN = `vec3 third = cross(iB.xyz, iC.xyz); p = iA.xyz + (iB.xyz * position.x + iC.xyz * position.y * iB.w + third * position.z) * iA.w; n = normalize(iB.xyz * normal.x + iC.xyz * normal.y + third * normal.z); vEye = 0.; ${END}`;

const FHEAD = `varying float vThin, vEye; uniform vec4 uLook[2], uMood; uniform vec3 uLid;`;
/** Eyes of cut paper: disc on disc, each with a shade below. The lid is a sheet that slides over them. uLook: pupil x, y, lid, slant. uMood: size of the pupil, dizzy, crease under the lid. */
const EYES = `
  if (vEye > .5) {
    vec4 look_ = vEye < 1.5 ? uLook[0] : uLook[1]; float inner = vEye < 1.5 ? -1. : 1.; vec2 e = vUv * 2. - 1., d = e - look_.xy; float r = length(d), aa = fwidth(r) + .004, big = uMood.x;
    vec3 white_ = vec3(.93, .90, .80), dark_ = vec3(.016, .022, .055); vec3 c = white_ * (1. - .25 * smoothstep(.72, 1., length(e)));
    c *= 1. - .38 * (1. - uMood.y) * (1. - smoothstep(big + .02, big + .2, length(d - vec2(.05, -.07))));
    vec3 ring_ = mix(vec3(.93, .42, .05), vec3(1., .62, .10), smoothstep(-big, big, d.y)); vec3 eye_ = mix(ring_, c, smoothstep(big - aa, big + aa, r)); eye_ *= 1. - .4 * step(r, big) * (1. - smoothstep(big * .66, big * .82, length(d - vec2(.03, -.04))));
    eye_ = mix(dark_, eye_, smoothstep(big * .66 - aa, big * .66 + aa, r)); eye_ = mix(white_ * 1.05, eye_, smoothstep(big * .2 - aa, big * .2 + aa, length(d - vec2(-.24, .28) * big)));
    float w = length(e), turns = sin(atan(e.y, e.x) + w * 12. - floor(uTime * 12.) * .55), ab = fwidth(e.y) + .004; vec3 swirl = mix(c, dark_, smoothstep(-.12, .12, turns) * (1. - smoothstep(.84, .9, w)));
    c = mix(eye_, swirl, uMood.y);
    float edge = 1.08 - 2.2 * look_.z + look_.w * e.x * inner, low = -1.08 + 2.2 * uMood.z - .25 * e.x * e.x;
    c *= mix(.42, 1., smoothstep(-.02, .3, edge - e.y)); float lid = max(smoothstep(edge - ab, edge + ab, e.y), 1. - smoothstep(low - ab, low + ab, e.y)), rim_ = 1. - smoothstep(.02, .06, min(abs(e.y - edge), abs(e.y - low)));
    base = mix(c, uLid * (1. + .5 * rim_), lid); gloss = mix(.5, .16, lid);
  }`;
/** Light from behind shows through paper. */
const THROUGH = `col += base * uKeyColor * max(dot(-nn, uKey), 0.) * vThin * .7;`;

type Kind = "card" | "arm" | "flag" | "ball";
export function paper(kind: Kind, color: Texture, relief: Texture, flat: Texture, uniforms: Record<string, { value: unknown }>): ShaderMaterial {
  const main = { card: CARD_MAIN, arm: ARM_MAIN, flag: FLAG_MAIN, ball: BALL_MAIN }[kind], instances: Record<string, number> = kind === "card" ? {} : { INSTANCES: 1 };
  return clay({
    map: color, relief, grain: "uv", grainScale: 1, grainDepth: 0, rim: 0.5, defines: { RIG: 1, ...instances }, uniforms: { ...uniforms, uGrain: { value: flat } },
    vertexHead: kind === "card" ? CARD_HEAD : SHARED, vertexMain: main, fragmentHead: FHEAD, fragmentSurface: "if (vEye > .5) { tilt = vec2(0.); shade = 1.; }", fragmentColor: EYES, fragmentEnd: THROUGH,
  });
}
