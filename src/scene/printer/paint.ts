/** What Professor Print is made of: white plastic in layers, a glass dome, brass, one big eye, and the color that is on his pin. */
import { Color, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../kit.ts";
import { PLASTIC } from "../worlds/printlab/plastic.ts";
import { BODY, BONE, EYE } from "./figure.ts";

export const printerUniforms = () => ({
  uBone: { value: Array.from({ length: BONE.count }, () => new Matrix4()) },
  /** rgb: the color on his pin, w: which one (its sign). */
  uTone: { value: new Vector4(1, 1, 1, 0) },
  /** The color of the noodles, of the band, and of the wall of the hero. */
  uMess: { value: new Color(1, 1, 1) },
  /** How high each of these is printed, in its own meters: the helper, the copy of noodles, himself (99: whole), the wall. */
  uGrow: { value: new Vector4(0, 0, 99, 0) },
  /** x: dizzy. y: how much the noodles wriggle. z: his lamps beat, 0 to 1. w: how long the band is, for its bumps. */
  uMood: { value: new Vector4() },
  /** Upper lid, lower lid, slant (above 0 he is angry), size of the pupil. */
  uEye: { value: new Vector4(0, 0, 0, 0.42) },
  /** Where he looks, x and y from -1 to 1. zw: how the cape blows, and its clock. */
  uGaze: { value: new Vector4() },
  /** Half its width, how much it smiles, how far it is open, how much of the teeth shows. */
  uMouth: { value: new Vector4(0.3, 0.6, 0.2, 1) },
  /** Hero only. x: 0 to 1 he plays for the bad guys, y: the crack. */
  uBad: { value: new Vector4() },
});
export type PrinterUniforms = ReturnType<typeof printerUniforms>;

export function printerMaterial(own: PrinterUniforms, low: boolean, hero: boolean): ShaderMaterial {
  return new ShaderMaterial({ name: hero ? "Professor Print, hero" : "Professor Print", side: 2, defines: { ...(low && { PLAIN: 1 }), ...(hero && { HERO: 1 }) }, uniforms: { ...look, ...own }, vertexShader: `${SHADE}
uniform mat4 uBone[${BONE.count}]; uniform vec4 uGaze, uMood, uGrow; attribute vec4 aTint; attribute vec2 aKind, aMeter; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind, vSide, vTop;
void main() {
  vC = aTint.rgb; vKind = aKind.y; vM = aMeter; vSide = aKind.x; vec3 s = position; vP = position; int bone = int(aKind.x + .5); mat4 m = uBone[bone];
  if (vKind > 9.5 && vKind < 10.5) { float d = aMeter.y; s.z -= d * uGaze.z * .5 + sin(d * 5. - uGaze.w * 2.2 + aMeter.x * 2.) * .10 * d * (.4 + uGaze.z); s.y += d * uGaze.z * .16; }
  // Noodles are never still.
  if (vKind > 4.5 && vKind < 5.5 && bone != ${BONE.spool}) { float w = uMood.y; s.x += sin(uTime * 9. + s.y * 5. + s.z * 3.) * .07 * w; s.z += cos(uTime * 8. + s.y * 4. + s.x * 3.) * .07 * w; s.y += sin(uTime * 7. + s.x * 4.) * .035 * w; }
  vec4 w = modelMatrix * vec4((m * vec4(s, 1.)).xyz, 1.); vW = w.xyz; vN = mat3(modelMatrix) * (mat3(m) * normal);
  // Where the cut through a growing print lies in the world.
  float cut = vKind > 10.5 && vKind < 11.5 ? uGrow.w : uGrow.x; vTop = (modelMatrix * vec4((m * vec4(0., cut, 0., 1.)).xyz, 1.)).y;
  gl_Position = projectionMatrix * viewMatrix * w;
}`, fragmentShader: `#define SHADE_FRAGMENT
${SHADE}
${PLASTIC}
uniform vec4 uTone, uGrow, uMood, uEye, uGaze, uMouth, uBad; uniform vec3 uMess; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind, vSide, vTop;
float starAt(vec2 p, float r) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; return length(p) * cos(b) - r * mix(.52, 1., 1. - smoothstep(0., .62, abs(b))) * cos(b); }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); bool back = dot(n, v) < 0.; if (back) n = -n; vec3 light = shadeLight(vW, n), c = vC; float hot = 0.;
  #ifndef HERO
  // He is printed himself: above this height there is nothing yet, and the last layer still glows.
  if (vSide < 11.5) { float y = vW.y - uGrow.z; if (y > 0.) discard; hot = smoothstep(-.10, -.01, y) * step(uGrow.z, 90.); }
  #else
  // Whoever plays for the bad guys has lost his color.
  c = mix(c, vec3(.17, .14, .27) * (.5 + dot(c, vec3(.4))), uBad.x * .82);
  #endif
  if (vKind < 1.5) {
    float groove = layersOn(n, vP.y, .062); vec3 lit = plasticLight(c * groove, vW, n, v, 1.); c = lit;
    if (vKind > .5 && vP.z > ${(BODY.deep * 0.6).toFixed(3)}) {
      vec2 m = vec2(vP.x, vP.y - 2.43); float wide = uMouth.x, k = clamp(m.x / wide, -1., 1.), arch = uMouth.y * (k * k - .35) * wide * .32, top = m.y - arch, open = uMouth.z * sqrt(max(0., 1. - k * k)), px = fwidth(m.y) * 1.2, out_ = max(max(top, -open - top), abs(m.x) - wide), rim = max(max(top - .035, -open - .035 - top), abs(m.x) - wide - .03);
      vec3 ink = vec3(.05, .03, .10), deep = mix(vec3(.10, .02, .10), vec3(.75, .22, .42), 1. - smoothstep(0., .07, length(vec2(m.x * .6, top + open + .01)) - uMouth.z * .52)), teeth = vec3(.95, .95, .92) * (.35 + .5 * light); float tooth = 1. - .5 * (1. - smoothstep(.0, .012, abs(fract(m.x * 5.) - .5) * .2)), band = (1. - smoothstep(-px, px, abs(top + .04) - .04)) * uMouth.w * step(.07, uMouth.z);
      c = mix(c, ink, 1. - smoothstep(-px, px, rim)); c = mix(c, mix(deep, teeth * tooth, band), 1. - smoothstep(-px, px, out_));
      // Pink cheeks, and the dark hole that the eye leaves when it goes to work.
      float blush = 1. - smoothstep(.09, .16, length(vec2(abs(vP.x) - .78, vP.y - 2.58) * vec2(.8, 1.))); c = mix(c, vec3(.92, .45, .62) * light, blush * .55); float hole = length(vec2(vP.x, vP.y - ${EYE.at[1].toFixed(2)})) - .34, ph = fwidth(hole); c = mix(c, vec3(.035, .03, .09) + vec3(.05, .04, .12) * step(.5, fract(vP.y * 9.)), 1. - smoothstep(-ph, ph, hole));
    }
    #ifdef HERO
    // The crack on his back, and the band of the bad guys around his eye.
    if (vKind > .5) { vec2 b = vec2(vP.x - .1, vP.y - 2.72); float zig = abs(b.x + .10 * (abs(fract(b.y * 3.1) - .5) * 4. - 1.)) - .045 * (1. - smoothstep(0., .40, abs(b.y))); c = mix(c, vec3(.03, .02, .05), uBad.y * step(vP.z, -.5) * (1. - smoothstep(-.004, .012, zig)) * step(abs(b.y), .40)); c = mix(c, vec3(.035, .02, .06) * (.6 + light), uBad.x * (1. - smoothstep(-.01, .01, abs(vP.y - ${EYE.at[1].toFixed(2)}) - .24))); }
    #endif
  } else if (vKind < 2.5) {
    vec3 d = normalize(vP / vec3(${EYE.r}, ${EYE.r}, ${(EYE.r * 0.82).toFixed(4)})), to = normalize(vec3(uGaze.x * .62, uGaze.y * .55, 1.)); c = vec3(.97, .96, .94) * (.34 + .55 * light); float a = length(d - to), size = uEye.w * 1.25, px = fwidth(a);
    if (uMood.x > .5) { float r = length(d.xy), t = atan(d.y, d.x), arm = abs(fract(r * 2.4 - t / 6.2832 - uTime * .8) - .5); c = mix(c, vec3(.10, .05, .16), (1. - smoothstep(.11, .17, arm)) * step(r, .94) * step(0., d.z)); }
    else {
      // The iris has the color that he prints with.
      vec3 iris = mix(uTone.rgb, vec3(.12, .09, .16), uBad.x * .8); c = mix(c, iris * .20, 1. - smoothstep(-px, px, a - size)); c = mix(c, iris * (.8 + .5 * smoothstep(-.3, .5, to.y - d.y)), (1. - smoothstep(-px, px, a - size * .90))); c = mix(c, vec3(.03, .02, .05), 1. - smoothstep(-px, px, a - size * .56));
      c = mix(c, vec3(1.35), 1. - smoothstep(-px, px, length(d - normalize(to + vec3(-.20, .27, 0.))) - .15)); c = mix(c, vec3(1.1), 1. - smoothstep(-px, px, length(d - normalize(to + vec3(.18, -.18, 0.))) - .07));
    }
    float cut = d.y - d.x * uEye.z - (1. - 2. * uEye.x), pl = fwidth(cut), low = -d.y - (1. - 2. * uEye.y); vec3 skin = mix(vec3(.30, .24, .62), vec3(.10, .07, .15), uBad.x); c = mix(c, mix(skin * light, vec3(.05, .025, .10), 1. - smoothstep(.06, .10, cut)), smoothstep(-pl, pl, cut) * step(.005, uEye.x)); c = mix(c, skin * light, smoothstep(-pl, pl, low) * step(.005, uEye.y));
  } else if (vKind < 3.5) {
    float beat = .55 + .45 * sin(uTime * 9. - vP.x * 5. + vP.y * 4.); c = uTone.rgb * (.9 + .9 * uMood.z * beat) * mix(1., .25, uBad.x);
  } else if (vKind < 4.5 || (vKind > 10.5 && vKind < 11.5)) {
    // A print that is still growing. Above the last layer there is nothing. Through the open top one sees how it is filled.
    bool wall = vKind > 10.5; float grow = wall ? uGrow.w : uGrow.x, y = vP.y - grow; if (y > 0.) discard; vec3 tone = wall ? uMess : uTone.rgb; tone = mix(tone, vec3(.16, .13, .25), uBad.x * step(.5, float(wall)));
    if (vSide > 12.5 && vSide < 13.5) { float mask = step(.60, vP.y) * step(vP.y, .84) * step(.10, vP.z); tone = mix(tone, tone * .28, mask * (1. - step(.285, vP.z) * step(.68, vP.y) * step(vP.y, .82))); }
    if (back) c = insideAt(vW, vTop, tone, wall ? .26 : .17); else { float groove = layersOn(n, vP.y, wall ? .115 : .072); c = plasticLight(tone * groove, vW, n, v, .9); }
    c += (tone * 1.3 + .35) * smoothstep(-.10, 0., y);
  } else if (vKind < 5.5) {
    #ifndef HERO
    if (vSide > 13.5 && vSide < 14.5 && vP.y > uGrow.y) discard;
    #endif
    // A string of plastic. On a spool it lies in many turns.
    vec3 tone = vSide < 10.5 ? uTone.rgb : uMess; float g = vSide < 10.5 ? layersOn(n, vP.y, .06) : 1.; if (vSide < 10.5) tone = mix(tone, vec3(.16, .13, .25), uBad.x * .8); c = plasticLight(tone * g, vW, n, v, 1.); if (vSide > 13.5 && vSide < 14.5) c += (tone + .3) * smoothstep(-.12, 0., vP.y - uGrow.y) * step(uGrow.y, .99);
  } else if (vKind < 6.5) { float on = abs(vM.x) < 1.5 ? signAt(vM * 1.15, uTone.w) : 0.; vec3 tone = mix(uTone.rgb, vec3(.16, .13, .25), uBad.x * .8); c = plasticLight(mix(c, tone, on), vW, n, v, .8); if (abs(vM.x) < 1.5) c *= smoothstep(.10, .14, length(vM)); }
  else if (vKind < 7.5) { float e = pow(1. - max(dot(n, v), 0.), 4.); c = c * light * .72 + (skyMirror(reflect(-v, n), .2) * .35 + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 50.) + e * .3) * (c * .6 + .2); }
  else if (vKind < 8.5) {
    // Glass without blending: at its edge and where it shines it is thick, everywhere else only a grain of it is left.
    float e = 1. - max(dot(n, v), 0.), shine = pow(max(dot(n, normalize(uKey + v)), 0.), 60.), thick = smoothstep(.30, .90, e) * .9 + shine + .40 + (vSide > 11.5 ? .3 : 0.); if (thick < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard; c = c * (light * .6 + .25) + shine * 1.4 + e * e * .35;
  } else if (vKind < 9.5) { c = c * light * .55; if (vP.y > .6) { vec2 g = abs(fract(vM * vec2(9., 7.)) - .5); c += uTone.rgb * .16 * step(.46, max(g.x, g.y)); } }
  else if (vKind < 10.5) {
    // The cape, with the gold star of the team in a dark round field.
    vec2 s = vM - vec2(0., .58); float px = fwidth(s.y), d = starAt(vec2(s.x, -s.y), .21); vec3 dark = vec3(.045, .035, .16); c = mix(c, dark, 1. - smoothstep(-px, px, length(s) - .29)); c = mix(c, vec3(1.0, .72, .12) * mix(1., .4, uBad.x), 1. - smoothstep(-px, px, d)); c = mix(c, dark, smoothstep(1.02, 1.03, vM.y)); c = c * light + c * .10;
  } else if (vKind < 12.5) { float along = vM.y * uMood.w, line = .5 + .5 * sin(vM.x * 50.); c = plasticLight(uMess * (.72 + .28 * line), vW, n, v, 1.) + uMess * .5 * smoothstep(.93, 1., vM.y) + uMess * .15 * step(.5, fract(along * .8 - uTime * 6.)); }
  else c = mix(uTone.rgb, vec3(1.), .5) * (1.4 + 1.2 * uMood.z);
  c += (uTone.rgb * 1.4 + .4) * hot;
  shadeNear(vW); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
