/** What Digger Dan is made of: folded cartons, stamped ink, tread, steel, and two eyes like headlights. */
import { Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../kit.ts";
import { BOARD } from "../worlds/building/board.ts";
import { NOISE } from "../worlds/building/light.ts";
import { BONE, EYE, HALF } from "./figure.ts";

export const diggerUniforms = () => ({
  uBone: { value: Array.from({ length: BONE.count }, () => new Matrix4()) },
  /** xy: how far the tracks have run, left and right, in meters. z: dizzy. w: 0 to 1, the magnet pulls at him. */
  uDig: { value: new Vector4() },
  /** Lids left and right, their slant (above 0 he is angry), size of the pupils. */
  uEye: { value: new Vector4(0, 0, 0, 0.4) },
  /** Where he looks, x and y from -1 to 1. zw: how the cape blows, and its clock. */
  uGaze: { value: new Vector4() },
  /** Half its width, how much it smiles, how far it is open, how much of the teeth shows. */
  uMouth: { value: new Vector4(0.3, 0.6, 0.2, 1) },
  /** Hero only. x: 0 to 1 he plays for the bad guys, y: the crack. */
  uBad: { value: new Vector4() },
});
export type DiggerUniforms = ReturnType<typeof diggerUniforms>;

const f = (v: number) => v.toFixed(4);
export function diggerMaterial(own: DiggerUniforms, low: boolean, hero: boolean): ShaderMaterial {
  return new ShaderMaterial({ name: hero ? "Digger Dan, hero" : "Digger Dan", side: 2, defines: { ...(low && { PLAIN: 1 }), ...(hero && { HERO: 1 }) }, uniforms: { ...look, ...own }, vertexShader: `${SHADE}
uniform mat4 uBone[${BONE.count}]; uniform vec4 uGaze; attribute vec4 aTint; attribute vec2 aKind, aMeter; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind, vSide;
void main() {
  vC = aTint.rgb; vKind = aKind.y; vP = position; vM = aMeter; vSide = aKind.x; vec3 s = position;
  if (aKind.y > 6.5 && aKind.y < 7.5) { float d = aMeter.y; s.z -= d * uGaze.z * .34 + sin(d * 5. - uGaze.w * 2.2 + aMeter.x * 2.) * .07 * d * (.4 + uGaze.z); s.y += d * uGaze.z * .10; }
  mat4 m = uBone[int(aKind.x + .5)]; vec4 w = modelMatrix * vec4((m * vec4(s, 1.)).xyz, 1.); vW = w.xyz; vN = mat3(modelMatrix) * (mat3(m) * normal); gl_Position = projectionMatrix * viewMatrix * w;
}`, fragmentShader: `#define SHADE_FRAGMENT
${SHADE}
${NOISE}
${BOARD}
uniform vec4 uDig, uEye, uGaze, uMouth, uBad; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind, vSide;
float starAt(vec2 p, float r) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; return length(p) * cos(b) - r * mix(.52, 1., 1. - smoothstep(0., .62, abs(b))) * cos(b); }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float face = max(dot(n, v), 0.), edge = pow(1. - face, 4.), shine = pow(max(dot(n, normalize(uKey + v)), 0.), 40.), gloss = .35; vec3 light = shadeLight(vW, n), c = vC;
  #ifdef HERO
  // Whoever plays for the bad guys has lost his color.
  c = mix(c, vec3(.17, .14, .27) * (.6 + dot(c, vec3(.5))), uBad.x * .8);
  #endif
  if (vKind < 1.5) {
    c = fibre(c,(vP.xy+vP.z*vec2(.71,.017))*1.48);
    c *= light;
    vec3 q = vP / vec3(${HALF.map(f).join(", ")});
    if (vKind < .5 && q.z > .2) {
      vec2 cheek=vec2(abs(vP.x)-.535,vP.y+.154);
      float rosy=1.-smoothstep(.086,.112,length(cheek*vec2(.8,1.38)));
      c=mix(c,vec3(.87,.302,.151)*light,.74*rosy);
      c=mix(c,vec3(.934,.701,.392)*light,.68*rosy*step(.65,fract(cheek.x*23.+cheek.y*9.)));
      vec2 border=abs(vP.xy)-vec2(.681,.49);
      float guide=smoothstep(-.01,.0,max(border.x,border.y));
      c=mix(c,liner*light,guide*.79);
      vec2 m = vec2(vP.x, vP.y + .10); float wide = uMouth.x, k = clamp(m.x / wide, -1., 1.), arch = uMouth.y * (k * k - .35) * wide * .5, top = m.y - arch, open = uMouth.z * sqrt(max(0., 1. - k * k)), px = fwidth(m.y) * 1.2, out_ = max(max(top, -open - top), abs(m.x) - wide), rim = max(max(top - .04, -open - .04 - top), abs(m.x) - wide - .03);
      vec3 ink = vec3(.055, .025, .06), deep = mix(vec3(.12, .02, .07), vec3(.78, .20, .30), 1. - smoothstep(0., .09, length(vec2(m.x * .75, top + open + .02)) - uMouth.z * .52)), teeth = vec3(.95, .93, .86) * (.35 + .5 * light); float tooth = 1. - .5 * (1. - smoothstep(.0, .012, abs(fract(m.x * 7.) - .5) * .14)); float band = (1. - smoothstep(-px, px, abs(top + .045) - .045)) * uMouth.w * step(.08, uMouth.z);
      c = mix(c, ink, 1. - smoothstep(-px, px, rim)); c = mix(c, mix(deep, teeth * tooth, band), 1. - smoothstep(-px, px, out_));
    }
    #ifdef HERO
    // The crack on his motor, and the band of the bad guys around his eyes.
    if (vSide > 1.5 && vSide < 2.5) { vec2 b = vec2(vP.x - .04, vP.y + .10); float zig = abs(b.x + .10 * (abs(fract(b.y * 3.1) - .5) * 4. - 1.)) - .035 * (1. - smoothstep(0., .34, abs(b.y))); c = mix(c, vec3(.03, .02, .05), uBad.y * step(vP.z, -.60) * (1. - smoothstep(-.004, .012, zig)) * step(abs(b.y), .34)); c = mix(c, vec3(.035, .02, .06) * (.6 + light), uBad.x * (1. - smoothstep(-.01, .01, abs(vP.y - .20) - .27)) * step(vKind, .5)); }
    #endif
  } else if (vKind < 2.5) {
    float run = vM.x + (vSide < .5 ? uDig.x : uDig.y), t = fract(run / .235), cleat = smoothstep(.08, .16, t) * (1. - smoothstep(.52, .60, t)), far = smoothstep(.2, .7, fwidth(run) / .235); c *= mix(.62 + .75 * cleat, 1.0, far); c = mix(c, vec3(.55, .39, .24), .35 * (1. - cleat) * (1. - far)); c = c * light + shine * .12 * uKeyColor;
  } else if (vKind < 3.5) { c *= .86 + .22 * siteNoise(vec2(vP.x * 3., vP.y * 22.)); c = c * light * .74 + (shine * .9 + edge * .5) * uKeyColor * .4 + uSkyLow * .06 * (1. - face); }
  else if (vKind < 5.5) {
    float side = vKind < 4.5 ? 1. : -1.; vec3 d = normalize((vP - vec3(${f(EYE.at[0])} * side, ${f(EYE.at[1])}, ${f(EYE.at[2])})) / vec3(${EYE.r.map(f).join(", ")})); c = vec3(.97, .95, .92) * (.30 + .55 * light);
    vec3 to = normalize(vec3(uGaze.x * .62 - side * .08, uGaze.y * .55, 1.)); float a = length(d - to), size = uEye.w * 1.25, px = fwidth(a);
    if (uDig.z > .5) { float r = length(d.xy), t = atan(d.y, d.x) * side, arm = abs(fract(r * 2.1 - t / 6.2832 - uTime * .8) - .5); c = mix(c, vec3(.10, .05, .16), (1. - smoothstep(.11, .17, arm)) * step(r, .92) * step(0., d.z)); }
    else { c = mix(c, vec3(.045, .028, .05), 1. - smoothstep(-px, px, a - size)); c = mix(c, vec3(.42, .24, .10), (1. - smoothstep(-px, px, abs(a - size * .80) - size * .12)) * .8 * step(d.y, to.y + .1)); c = mix(c, vec3(1.35), 1. - smoothstep(-px, px, length(d - normalize(to + vec3(-.20, .27, 0.))) - .16)); c = mix(c, vec3(1.1), 1. - smoothstep(-px, px, length(d - normalize(to + vec3(.18, -.18, 0.))) - .07)); }
    float lid = side > 0. ? uEye.x : uEye.y, cut = d.y - side * d.x * uEye.z - (1. - 2. * lid), pl = fwidth(cut); vec3 skin = ${"vec3(.60, .36, .055)"};
    #ifdef HERO
    skin = mix(skin, vec3(.10, .07, .15), uBad.x);
    #endif
    c = mix(c, mix(skin * light, vec3(.05, .025, .05), 1. - smoothstep(.06, .10, cut)), smoothstep(-pl, pl, cut) * step(.005, lid));
  } else if (vKind < 6.5) { c = fibre(c, vP.xy*2.+vP.z*.32)*light; }
  else if (vKind < 7.5) {
    // The cape, with the gold star of the team in a dark round field.
    vec2 s = vM - vec2(0., .58); float px = fwidth(s.y), d = starAt(vec2(s.x, -s.y), .21); vec3 dark = vec3(.045, .035, .16); c = mix(c, dark, 1. - smoothstep(-px, px, length(s) - .29)); c = mix(c, vec3(1.0, .72, .12) * mix(1., .4, uBad.x), 1. - smoothstep(-px, px, d)); c = mix(c,dark,smoothstep(1.006,1.03,vM.y));
    if (vM.y>.947 && vM.y<1.04) c=foldedStripe(vec2(vM.x*5.,vM.y*3.3),vec3(1.,.7,.122));
    c = fibre(c,vM) * light + c*.10;
  } else if (vKind < 8.5) { c *= .82 + .3 * siteNoise(vP.xy * 26.); c = c * light; }
  else if(vKind<9.5) {
    float across=(vSide>2.5?vM.y:vM.x);
    float along=(vSide>2.5?vM.x:vM.y);
    c=foldedStripe(vec2(across*3.65,along*2.52),fibre(c,vM))*light;
  } else if(vKind<10.5) {
    c=cutEdge(vM)*(light*.78+.19);
  } else if(vKind<11.5) {
    c=fibre(c,vM)*light+shine*.17;
  } else if(vKind<13.5) {
    c=parcelInk(vM,vKind<12.5?0.:2.,c)*light;
  } else if(vKind<14.5) {
    float slash=abs(vM.x-vM.y*.52);
    float tape=1.-smoothstep(.078,.096,slash-.012);
    c=mix(c*.59,vec3(.82,.954,1.),tape*.76+.16)*(light*.74+.25);
  } else {
    float dent=1.-smoothstep(.051,.067,abs(vM.y));
    c=mix(vec3(.93,.539,.115),c,dent)*light+(.28*edge+.58*shine)*uKeyColor;
  }
  // Iron near the magnet: a thin edge of mint runs over him.
  c += vec3(.10, .95, .62) * uDig.w * pow(1. - face, 4.) * .45;
  shadeNear(vW); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
