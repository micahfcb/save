/** What Zap is made of: light that is white in the middle and violet at the edge, with veins that crawl. When his light is gone he is a small dull ball of clay. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import { SHADE, look } from "../kit.ts";
import { BALL, BONE, EYE, LIMB } from "./figure.ts";

export const zapUniforms = () => ({
  uBone: { value: Array.from({ length: BONE.count }, () => new Matrix4()) },
  /** Per limb: start, knee, end. */
  uLimb: { value: Array.from({ length: 12 }, () => new Vector3()) },
  /** x: how much light he has, 0 to 1. y: dizzy. z: hair, 1 up and 0 hanging. w: how white hot he is now, 0 to 1, soft. */
  uZap: { value: new Vector4(1, 0, 1, 0) },
  /** Lids left and right, their slant (above 0 he is angry), size of the pupils. */
  uEye: { value: new Vector4(0, 0, 0, 0.4) },
  /** Where he looks, x and y from -1 to 1. zw: how the cape blows, and its clock. */
  uGaze: { value: new Vector4() },
  /** Half its width, how much it smiles, how far it is open, how much of the teeth shows. */
  uMouth: { value: new Vector4(0.3, 0.6, 0.2, 1) },
  /** Hero only. x: 0 to 1 he plays for the bad guys, y: the crack. */
  uBad: { value: new Vector4() },
});
export type ZapUniforms = ReturnType<typeof zapUniforms>;

const f = (v: number) => v.toFixed(4);
export function zapMaterial(own: ZapUniforms, low: boolean, hero: boolean): ShaderMaterial {
  return new ShaderMaterial({ name: hero ? "Zap, hero" : "Zap", side: 2, defines: { ...(low && { PLAIN: 1 }), ...(hero && { HERO: 1 }) }, uniforms: { ...look, ...own }, vertexShader: `${SHADE}
uniform mat4 uBone[${BONE.count}]; uniform vec3 uLimb[12]; uniform vec4 uZap, uGaze; attribute vec4 aTint; attribute vec2 aKind, aMeter; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
float rnd(float x) { return fract(sin(x * 91.7) * 4375.5) - .5; }
void main() {
  vC = aTint.rgb; vKind = aKind.y; vP = position; vM = aMeter; vec3 p, n; float beat = floor(uTime * 12.);
  if (aKind.x > ${f(LIMB - 0.5)}) {
    int i = int(aKind.x - ${f(LIMB - 0.5)}) * 3; float t = position.x, q = 1. - t; vec3 a = uLimb[i], b = uLimb[i + 1], c = uLimb[i + 2], at = a * q * q + b * 2. * q * t + c * t * t, way = normalize(mix(b - a, c - b, t) + 1e-4), u = normalize(cross(way, vec3(.15, .1, 1.))), v = cross(u, way);
    // The corners jump twelve times a second, but both ends hold.
    float id = floor(t * 9. + .5), zig = (mod(id, 2.) * 2. - 1.) * step(.5, id) * step(id, 8.5), l = distance(a, c); at += u * zig * (.075 + .035 * rnd(id + float(i) + beat)) * min(1., l * 1.6);
    vec3 ring = u * position.y + v * position.z; p = at + ring * (.088 - .022 * t); n = ring;
  } else {
    vec3 s = position; int bone = int(aKind.x + .5);
    if (aKind.y > 3.5 && aKind.y < 4.5) { float up = aMeter.y; s.x += rnd(beat + floor(position.x * 7.)) * .10 * up * uZap.x; // Hair falls to the sides when the light is gone.
      float hang = (1. - uZap.z) * smoothstep(.45, 1.35, length(position)); s.y -= hang * .52; s.xz *= 1. + hang * .55; }
    if (aKind.y > 4.5 && aKind.y < 5.5) { float d = aMeter.y; s.z -= d * uGaze.z * .34 + sin(d * 5. - uGaze.w * 2.2 + aMeter.x * 2.) * .07 * d * (.4 + uGaze.z); s.y += d * uGaze.z * .10; }
    mat4 m = uBone[bone]; p = (m * vec4(s, 1.)).xyz; n = mat3(m) * normal;
  }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`, fragmentShader: `#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uZap, uEye, uGaze, uMouth, uBad; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); }
float noise(vec2 p) { vec2 i = floor(p), q = p - i; q *= q * (3. - 2. * q); return mix(mix(hash(i), hash(i + vec2(1., 0.)), q.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), q.x), q.y); }
float starAt(vec2 p, float r) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; return length(p) * cos(b) - r * mix(.52, 1., smoothstep(.62, .0, abs(b))) * cos(b) ; }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float face = max(dot(n, v), 0.), power = uZap.x; vec3 light = shadeLight(vW, n), c; float shine = pow(max(dot(n, normalize(uKey + v)), 0.), 60.);
  // His light: white in the middle, cyan, then blue and violet at the edge. Thin veins crawl over it.
  float in_ = pow(face, 1.35); vec3 glow = mix(vec3(.34, .13, 1.45), vec3(.03, .50, 1.55), smoothstep(.05, .45, in_)); glow = mix(glow, vec3(.10, 1.12, 1.62), smoothstep(.35, .85, in_)); glow = mix(glow, vec3(1.0, 1.75, 1.85), smoothstep(.80, 1.06, in_) * .55);
  vec3 dull = mix(vec3(.200, .215, .36), vec3(.36, .37, .56), .5 + .5 * n.y);
  #ifdef HERO
  dull = mix(dull, vec3(.25, .10, .33), .6);
  #endif
  if (vKind < .5) {
    vec3 q = vP / ${f(BALL)};
    #ifndef PLAIN
    float w = noise(q.xy * 2.6 + vec2(uTime * .5, q.z * 2.)) + noise(q.yz * 2.6 - uTime * .4), vein = 1. - smoothstep(.0, .085, abs(w - 1.)); glow += vec3(.55, .85, .75) * vein * .55 * (.4 + .6 * face);
    #endif
    c = mix(dull * light + shine * .25, glow * (.92 + .5 * uZap.w), power);
    #ifdef HERO
    c = mix(c, dull * light + glow * .16, uBad.x * .85);
    #endif
    // The mouth lies on the front of the ball. x aside, y from its upper lip.
    if (q.z > .2) {
      vec2 m = q.xy - vec2(0., -.27); float wide = uMouth.x, k = clamp(m.x / wide, -1., 1.), arch = uMouth.y * (k * k - .35) * wide * .55, top = m.y - arch, open = uMouth.z * sqrt(max(0., 1. - k * k)), px = fwidth(m.y) * 1.2, out_ = max(max(top, -open - top), abs(m.x) - wide), edge = max(max(top - .045, -open - .045 - top), abs(m.x) - wide - .03);
      vec3 ink = vec3(.028, .012, .10), deep = mix(vec3(.10, .015, .14), vec3(.85, .10, .34), smoothstep(.09, .0, length(vec2(m.x * .75, top + open + .02)) - uMouth.z * .52)), teeth = vec3(.95, .97, 1.) * (.75 + .25 * light); float band = smoothstep(px, -px, abs(top + .045) - .045 ) * uMouth.w * step(.10, uMouth.z);
      c = mix(c, ink, smoothstep(px, -px, edge)); c = mix(c, mix(deep, teeth, band), smoothstep(px, -px, out_));
    }
    #ifdef HERO
    float back = step(q.z, -.05); vec2 b = q.xy - vec2(.04, .28); float zig = abs(b.x + .10 * (abs(fract(b.y * 3.1) - .5) * 4. - 1.)) - .035 * smoothstep(.34, .0, abs(b.y)) ; c = mix(c, vec3(.03, .02, .12), uBad.y * back * (1. - smoothstep(-.004, .012, zig)) * step(abs(b.y), .34));
    float strip = abs(q.y - .22) - .30; c = mix(c, vec3(.035, .02, .07) * (.6 + light), uBad.x * (1. - smoothstep(-.01, .01, strip)));
    #endif
  } else if (vKind < 1.5) {
    c = vC * light + (shine * .5 + .10 * pow(1. - face, 3.)) * uRimColor; c += vC * vec3(.05, .28, .42) * power * .5;
  } else if (vKind < 3.5) {
    float side = vKind < 2.5 ? 1. : -1.; vec3 d = normalize((vP - vec3(${f(EYE.at[0])} * side, ${f(EYE.at[1])}, ${f(EYE.at[2])})) / vec3(${EYE.r.map(f).join(", ")})); c = vec3(.94, .97, 1.) * (.62 + .30 * light);
    vec3 to = normalize(vec3(uGaze.x * .62 - side * .10, uGaze.y * .55, 1.)); float a = length(d - to), size = uEye.w * 1.25, px = fwidth(a);
    if (uZap.y > .5) { vec2 s = d.xy; float r = length(s), t = atan(s.y, s.x) * side; float arm = abs(fract(r * 2.1 - t / 6.2832 - uTime * .8) - .5); c = mix(c, vec3(.07, .04, .30), smoothstep(.17, .11, arm) * step(r, .92) * step(0., d.z)); }
    else { c = mix(c, vec3(.020, .015, .085), smoothstep(px, -px, a - size)); c = mix(c, vec3(.10, .25, 1.1), smoothstep(px, -px, abs(a - size * .80) - size * .12) * .8 * step(d.y, to.y + .1)); c = mix(c, vec3(1.5), smoothstep(px, -px, length(d - normalize(to + vec3(-.20, .27, 0.))) - .16)); c = mix(c, vec3(1.2), smoothstep(px, -px, length(d - normalize(to + vec3(.18, -.18, 0.))) - .07)); }
    float lid = side > 0. ? uEye.x : uEye.y, cut = d.y - side * d.x * uEye.z - (1. - 2. * lid), pl = fwidth(cut); vec3 skin = mix(dull * light, vec3(.05, .55, 1.35), power); c = mix(c, mix(skin, vec3(.03, .015, .14), smoothstep(.10, .06, cut)), smoothstep(-pl, pl, cut) * step(.005, lid));
  } else if (vKind < 4.5) {
    vec3 hot = mix(vec3(.05, .62, 1.6), vec3(1.15, 1.8, 1.9), smoothstep(.25, .95, face)); c = mix((dull * .9) * light + shine * .3, hot * (1. + .4 * uZap.w), power);
    #ifdef HERO
    c = mix(c, dull * light + hot * .12, uBad.x * .85);
    #endif
  } else {
    // The cape, with the gold star of the team in a dark round field.
    vec3 cloth = vC * mix(1., .35, uBad.x); vec2 s = vM - vec2(0., .50); float px = fwidth(s.y), d = starAt(vec2(s.x, -s.y), .19); cloth = mix(cloth, vec3(.05, .035, .32), smoothstep(px, -px, length(s) - .255)); cloth = mix(cloth, vec3(1.0, .72, .12) * mix(1., .4, uBad.x), smoothstep(px, -px, d)); float hem = smoothstep(.93, .94, vM.y); cloth = mix(cloth, vec3(.05, .035, .32), hem); c = cloth * light + cloth * .12;
  }
  shadeNear(vW); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
/** The soft light around him, drawn behind him. set(place, radius, how strong). */
export function createHalo(): { mesh: Mesh; set(x: number, y: number, z: number, r: number, k: number): void; dispose(): void } {
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = { value: new Vector4() }, strong = { value: 0 };
  const m = new ShaderMaterial({ name: "halo of Zap", uniforms: { ...look, uAt: at, uStrong: strong }, transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true, vertexShader: "uniform vec4 uAt; varying vec2 vP; void main() { vP = position.xy; vec4 p = viewMatrix * vec4(uAt.xyz, 1.); p.xy += position.xy * uAt.w; p.z -= .35; gl_Position = projectionMatrix * p; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\nuniform float uStrong; varying vec2 vP;
    void main() { float d = length(vP), a = atan(vP.y, vP.x), rays = .82 + .18 * sin(a * 7. + uTime * 1.6) * sin(a * 4. - uTime * 1.1); vec3 c = mix(vec3(.08, .55, 1.25), vec3(.30, .10, .95), smoothstep(.35, .9, d)) * exp(-d * 2.6 / rays) * (1. - smoothstep(.65, 1., d)) * uStrong;
      #ifdef TONE_MAPPING
      c *= .7;
      #endif
      gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.a = min(1., max(gl_FragColor.g, gl_FragColor.b));
    }` }), mesh = new Mesh(g, m); mesh.name = "halo of Zap"; mesh.frustumCulled = false; mesh.renderOrder = 1;
  return { mesh, set(x, y, z, r, k) { at.value.set(x, y, z, r); strong.value = k; }, dispose() { g.dispose(); m.dispose(); } };
}
