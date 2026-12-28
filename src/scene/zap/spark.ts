/** Dark enamel and folded, luminous facets. Drained forks turn to slate. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import { SHADE, look } from "../kit.ts";
import { FACE, BONE, EYE, LIMB } from "./figure.ts";

export const zapUniforms = () => ({
  uBone: { value: Array.from({ length: BONE.count }, () => new Matrix4()) },
  /** Per limb: start, knee, end. */
  uLimb: { value: Array.from({ length: 12 }, () => new Vector3()) },
  /** x: how much light he has, 0 to 1. y: dizzy. z: forks, 1 up and 0 hanging. w: how white hot he is now, 0 to 1, soft. */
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
    if (aKind.y > 5.5 && aKind.y < 7.5) {
      float progress = aKind.y > 6.5 ? aMeter.x / max(.0001, aMeter.x+aMeter.y) : aMeter.y;
      float tip = progress * progress;
      // The hinge is buried under the shield. Its tips spring up when
      // he charges and droop across the shoulders when the bulbs light.
      float fold = 1. - uZap.z;
      float mainStroke = step(.5, aTint.r);
      s.y -= fold * smoothstep(.26, 1.53, position.y) * mix(.74, .38, mainStroke);
      s.y += fold * smoothstep(.36, 1., -position.y) * .26;
      s.x *= 1. - fold * .26 * tip * (1. - mainStroke);
      s.z -= fold * tip * .14;
      float sway = sin(uTime * 6. + position.x * 2. - progress * 3.) * .045;
      s.y += tip * uZap.x * (sway + .075 * uZap.w);
      s.z += tip * uZap.x * sway;
    }
    if (aKind.y > 4.5 && aKind.y < 5.5) { float d = aMeter.y; s.z -= d * uGaze.z * .34 + sin(d * 5. - uGaze.w * 2.2 + aMeter.x * 2.) * .07 * d * (.4 + uGaze.z); s.y += d * uGaze.z * .10; }
    mat4 m = uBone[bone]; p = (m * vec4(s, 1.)).xyz; n = mat3(m) * normal;
  }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`, fragmentShader: `#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uZap, uEye, uGaze, uMouth, uBad; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
float inv(float a, float b, float x) { return 1. - smoothstep(a,b,x); }
float starAt(vec2 p, float r) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; return length(p) * cos(b) - r * mix(.52, 1., (1. - smoothstep(.0, .62, abs(b)))) * cos(b) ; }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float face = max(dot(n, v), 0.), power = uZap.x; vec3 light = shadeLight(vW, n), c; float shine = pow(max(dot(n, normalize(uKey + v)), 0.), 60.);
  // Only the bevel carries light. The enamel behind his eyes stays dark
  // even at full power, so the expression reads on a bright background.
  vec3 dull = mix(vec3(.081, .064, .18), vec3(.31, .32, .47), .5 + .5 * n.y);
  if (vKind < .5) {
    vec3 q = vP / ${f(FACE)};
    float edge = vM.y, zone = vM.x;
    vec3 mask = mix(vec3(.009, .004, .049), vec3(.044, .034, .25), smoothstep(-.65, .63, q.y));
    mask += vec3(.005, .04, .10) * smoothstep(.64, .84, zone);
    vec3 enamel = mask * (.5 + .47 * light) + shine * .105;
    #ifndef PLAIN
    enamel += skyMirror(reflect(-v, n), .58) * (.017 + .055 * (1. - face));
    #endif
    float sweep = sin(uTime * 4. - q.y * 6. + abs(q.x) * 2.);
    vec3 rim = mix(vec3(.047, .015, .51), vec3(.0, .67, 1.42), smoothstep(.04, .77, edge));
    rim += vec3(.51, .70, .67) * smoothstep(.74, 1., edge) * (.8 + .2 * sweep + uZap.w);
    float channel = smoothstep(.01, .18, edge);
    c = mix(enamel, mix(.76 * dull * light, rim * (.33 + .11 * light), power), channel);
    // In the chase view, the hollow dark hexagon and its gold bolt
    // echo the charge plates on the roof. A spent bolt loses its light.
    if (q.z < -.40) {
      vec2 p = vec2(-q.x, q.y);
      float shield = max(abs(p.x), dot(abs(p), vec2(.5,.866)));
      vec3 back = mix(vec3(.012,.007,.079), vec3(.049,.075,.33), shield);
      float band = inv(.013, .032, abs(shield - .39));
      back += band * vec3(.025,.18,.28) * power;
      vec2 halfBolt = (p.y - .17 * p.x > 0.) ? p : -p;
      float bolt = abs(halfBolt.x - halfBolt.y * .57 + .063) - .108 + halfBolt.y * .18;
      float edge = max(bolt, halfBolt.y - .33);
      back = mix(back, mix(vec3(.19,.15,.27), vec3(1.48,.79,.027),power), inv(-.015,.015,edge));
      c = mix(c, back, inv(.44,.48,shield));
    }
    // A pair of hot pink sparks under each eye.
    if(q.z > .54) {
      vec2 s = vec2(abs(q.x), q.y);
      float dash = abs(abs(s.x - .557 - .38 * (s.y + .18)) - .062) - .032;
      float cheek = max(dash, abs(s.y + .18) - .064);
      c = mix(c, mix(vec3(.41, .15, .26), vec3(1.23, .075, .25), power), 1. - smoothstep(-.01, .013 + fwidth(cheek), cheek));
    }
    // The mouth lies on the front of the shield. x aside, y from its upper lip.
    if (q.z > .2) {
      vec2 m = q.xy - vec2(0., -.236); float wide = uMouth.x, k = clamp(m.x / wide, -1., 1.), arch = uMouth.y * (k * k - .35) * wide * .55, top = m.y - arch, open = uMouth.z * sqrt(max(0., 1. - k * k)), px = fwidth(m.y) * 1.2, out_ = max(max(top, -open - top), abs(m.x) - wide), edge = max(max(top - .045, -open - .045 - top), abs(m.x) - wide - .03);
      vec3 ink = vec3(.028, .012, .10), deep = mix(vec3(.10, .015, .14), vec3(.85, .10, .34), inv(.0, .09, length(vec2(m.x * .75, top + open + .02)) - uMouth.z * .52)), teeth = vec3(.95, .97, 1.) * (.75 + .25 * light); float band = inv(-px, px, abs(top + .045) - .045 ) * uMouth.w * step(.10, uMouth.z);
      c = mix(c, ink, inv(-px, px, edge)); c = mix(c, mix(deep, teeth, band), inv(-px, px, out_));
    }
    #ifdef HERO
    float back = step(q.z, -.05); vec2 b = q.xy - vec2(.04, .28); float zig = abs(b.x + .10 * (abs(fract(b.y * 3.1) - .5) * 4. - 1.)) - .035 * (1. - smoothstep(.0, .34, abs(b.y))) ; c = mix(c, vec3(.03, .02, .12), uBad.y * back * (1. - smoothstep(-.004, .012, zig)) * step(abs(b.y), .34));
    float strip = abs(q.y - .18) - .335; c = mix(c, vec3(.24, .026, .24) * (.6 + light), uBad.x * (1. - smoothstep(-.01, .01, strip)));
    #endif
  } else if (vKind < 1.5) {
    c = vC * light + (shine * .5 + .10 * pow(1. - face, 3.)) * uRimColor; c += vC * vec3(.05, .28, .42) * power * .5;
  } else if (vKind < 3.5) {
    float side = vKind < 2.5 ? 1. : -1.; vec3 d = normalize((vP - vec3(${f(EYE.at[0])} * side, ${f(EYE.at[1])}, ${f(EYE.at[2])})) / vec3(${EYE.r.map(f).join(", ")})); c = vec3(.94, .97, 1.) * (.62 + .30 * light);
    vec3 to = normalize(vec3(uGaze.x * .62 - side * .10, uGaze.y * .55, 1.)); float a = length(d - to), size = uEye.w * 1.48, px = fwidth(a);
    if (uZap.y > .5) { vec2 s = d.xy; float r = length(s), t = atan(s.y, s.x) * side; float arm = abs(fract(r * 2.1 - t / 6.2832 - uTime * .8) - .5); c = mix(c, vec3(.07, .04, .30), inv(.11, .17, arm) * step(r, .92) * step(0., d.z)); }
    else { c = mix(c, vec3(.020, .015, .085), inv(-px, px, a - size)); c = mix(c, vec3(.0, .58, 1.18), inv(-px, px, abs(a - size * .80) - size * .12) * .8 * step(d.y, to.y + .1)); c = mix(c, vec3(1.5), inv(-px, px, length(d - normalize(to + vec3(-.20, .27, 0.))) - .16)); c = mix(c, vec3(1.2), inv(-px, px, length(d - normalize(to + vec3(.18, -.18, 0.))) - .07)); }
    float lid = side > 0. ? uEye.x : uEye.y, cut = d.y - side * d.x * uEye.z - (1. - 2. * lid), pl = fwidth(cut); vec3 skin = mix(dull * light, vec3(.046, .027, .24), power); c = mix(c, mix(skin, vec3(.03, .015, .14), inv(.06, .10, cut)), smoothstep(-pl, pl, cut) * step(.005, lid));
  } else if (vKind < 4.5) {
    vec3 hot = mix(vec3(.05, .62, 1.6), vec3(1.15, 1.8, 1.9), smoothstep(.25, .95, face)); c = mix((dull * .9) * light + shine * .3, hot * (1. + .4 * uZap.w), power);
    #ifdef HERO
    c = mix(c, dull * light + hot * .12, uBad.x * .85);
    #endif
  } else if (vKind > 5.5) {
    float gold = step(.5,vC.r);
    vec3 gas = mix(vec3(.018,.76,1.65),vec3(1.87,.84,.017),gold);
    vec3 enamel = mix(vec3(.008,.012,.125),vec3(.112,.026,.09),gold);
    float current = .5 + .5 * sin(vP.y * 7. - uTime * 5. + vP.x);
    if (vKind > 6.5) {
      // Light runs down the glass between charcoal sockets with brass cuffs.
      float nearEnd = min(vM.x,vM.y);
      float cap = inv(.57,.78,nearEnd);
      float ring = inv(.12,.25,abs(nearEnd-.79));
      float core = smoothstep(.41,.97,face);
      vec3 plasma = gas * (.53+.59*face+.26*current+.28*uZap.w)
        + mix(vec3(.85,1.13,1.14),vec3(1.35,1.06,.49),gold)*core;
      vec3 glass = vec3(.24,.28,.45) * (.52+.44*light) + shine*.34 + core*.14;
      c = mix(glass,plasma,power);
      c = mix(c,enamel*light+shine*.42,cap);
      c = mix(c,vec3(.89,.42,.09)*light+shine*.42,ring*.92);
    } else {
      float ridge = vM.x;
      float bevel = smoothstep(.02,.19,ridge);
      vec3 hot = mix(enamel,gas*(.025+.215*ridge+.033*current+.07*uZap.w),bevel);
      hot += gas * inv(.020,.066,abs(ridge-.20))*.41;
      vec3 drained = mix(vec3(.026,.019,.091),dull*(.51+.47*ridge),bevel);
      c = mix(drained*light,hot*(.83+.24*light),power)+shine*.235;
    }
  } else {
    // The cape, with the gold star of the team in a dark round field.
    vec3 navy = vec3(.025, .015, .17);
    vec3 cloth = mix(vec3(1., .68, .035), vC, smoothstep(.28, .90, vM.y));
    vec2 s = vM - vec2(0., .56);
    float px = fwidth(s.y), d = starAt(vec2(s.x, -s.y), .204);
    cloth = mix(cloth, navy, inv(-px, px, length(s) - .264));
    cloth = mix(cloth, vec3(1.35, .86, .14), inv(-px, px, d));
    float hem = max(smoothstep(.93, .94, vM.y), inv(.006, .012, abs(vM.y - .89)));
    cloth = mix(cloth, navy, hem);
    // A cyan filament runs through the hem, around the navy star patch.
    float thread = max(inv(.015,.028,abs(vM.y-.925)), inv(.015,.029,abs(length(s)-.267)));
    cloth = mix(cloth, vec3(.035,1.02,1.48), thread * power);
    c = cloth * (light + .15) * mix(1., .37, uBad.x);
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
    void main() { float d = length(vP), a = atan(vP.y, vP.x), rays = .82 + .18 * sin(a * 7. + uTime * 1.6) * sin(a * 4. - uTime * 1.1); vec3 c = mix(vec3(.08, .55, 1.25), vec3(.30, .10, .95), smoothstep(.35, .9, d)) * exp(-d * 2.6 / rays) * (1. - smoothstep(.65, 1., d)) * uStrong * .72;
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
