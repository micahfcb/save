/** His material: a spray-painted board with a mouth and cheek slashes, eyes with lids, quilted pad, steel, rope, cloth and rubber. */
import { DoubleSide, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../shade.ts";
import { DUSK } from "../../worlds/court/light.ts";
import { STREET } from "../../worlds/court/stuff.ts";
import { BONES, EYES, MOUTH } from "./shape.ts";

export const hoopUniforms = () => ({
  /** One matrix for each bone, in the world. */
  uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) },
  /** The beard: how it swings (x, z), where a ball bulges it (0 top to 1 below, under 0 nowhere), how long it is. */
  uNet: { value: new Vector4(0, 0, -1, 1) },
  /** Where he looks (2), size of the pupils, 1 when he is dizzy. */
  uGaze: { value: new Vector4(0, 0, 0.5, 0) },
  /** Upper lid, how it slants, lower lid, time. */
  uLid: { value: new Vector4(0.2, 0, 0, 0) },
  /** How far the mouth is open, how much it smiles, how much the ring calls, 0 fresh to 1 dull like the turned ones. */
  uMouth: { value: new Vector4(0, 0.5, 0, 0) },
});
export type HoopUniforms = ReturnType<typeof hoopUniforms>;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uBone[${BONES}]; uniform vec4 uNet; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vec3 p = position, n = normal; int k = int(aKind.y + .5);
  if (aKind.x > 4.5 && aKind.x < 5.5) { float v = aMeter.y, b = uNet.z < 0. ? 0. : exp(-pow((v - uNet.z) * 3.4, 2.)); p.y *= uNet.w * (1. + .12 * b); p.xz *= 1. + .55 * b * (.6 + v) - .10 * (uNet.w - 1.) * v; p.xz += uNet.xy * v * v; p.xz += normalize(p.xz + 1e-4) * .02 * sin(aMeter.x * 50.) * v; }
  vW = (uBone[k] * vec4(p, 1.)).xyz; vN = mat3(uBone[k]) * n; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${DUSK}
${STREET}
uniform vec4 uNet, uGaze, uLid, uMouth; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  float is = vKind.x + .5, bad = uMouth.w;
  if (is > 5. && is < 6.) { vec2 q = vec2(vM.x * 9., vM.y * 4.2); float a = q.x + q.y, b = q.x - q.y, w = max(fwidth(a), fwidth(b)); vec2 f = abs(fract(vec2(a, b)) - .5); float rope = max(smoothstep(.355 - w * .5, .365 + w * .5, f.x), smoothstep(.355 - w * .5, .365 + w * .5, f.y)); rope = max(rope, smoothstep(.93, .94, vM.y)); if (rope < .5) discard; }
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n; vec3 tint = mix(vTint.rgb, vec3(dot(vTint.rgb, vec3(.33))) * vec3(.45, .38, .62) + vec3(.02, .01, .04), bad * .7);
  if (is < 1.) {
    // Fat marker lines over a two-colour gradient, a torn edge of dots and runs of wet ink.
    vec2 m = vM; bool front = m.y < 10.; float px = length(fwidth(m)) * .52 + .002;
    vec3 ink = vec3(.006,.003,.021), mint = vec3(.012,.95,.72), red = vec3(1.,.018,.13);
    vec2 h = vec2(m.x, m.y - (front ? 1.22 : 21.22));
    float rake = h.y - .14*h.x, chips = roll(floor(h*72.)), dots = length(fract(h*7. + .2)-.5);
    vec3 c = mix(red, vec3(1.,.24,.045), smoothstep(-1.,1.,rake));
    float stripe = abs(rake + .32 * h.x + .42 * sign(h.x)) - .32;
    c = mix(c, mint, smoothstep(-px,px,-stripe));
    c = mix(c, ink, .47 * (1.-smoothstep(.21,.27,dots)) * (1.-smoothstep(.045,.115,px)));
    if (front) {
      vec2 e = vec2(abs(m.x),m.y - ${EYES.y.toFixed(2)});
      float dx = e.x + .09 * m.x - .19 * e.y, band = e.y - .055*m.x;
      float block = max(dx-1.27, abs(band)-.66);
      c = mix(c, ink, 1.-smoothstep(.045, .045 + px, block));
      c = mix(c, tint, 1.-smoothstep(-.048, -.048+px, block));
      float slash = e.x - .63*e.y;
      c = mix(c, mint, smoothstep(1.04,1.04+px,slash) * (1.-smoothstep(.12,.12+px,abs(e.y+.22))) * step(dx,1.19));
      float smudge = length((e-vec2(.55,0.))*vec2(1.,.91));
      c = mix(c, ink, 1.-smoothstep(.475,.475+px,smudge));
      // Cream chin and two opposite lightning marks, slashing up behind his smile.
      float jaw = max(e.x-.86-.38*(e.y+.9), e.y+.72);
      c = mix(c, ink, 1.-smoothstep(.035,.035+px,jaw));
      c = mix(c, tint, 1.-smoothstep(-.025,-.025+px,jaw));
      float cuts = min(abs(slash-1.57),abs(slash-1.78));
      c = mix(c, vec3(1.,.94,.68), 1.-smoothstep(.05,.05+px,max(cuts,abs(e.y+.945)-.09)));
      float run = min(length(vec2((m.x+.91)*1.7, min(0.,e.y+.91))),length(vec2((m.x-1.11)*2.,min(0.,e.y+.84))));
      c = mix(c,ink, (1.-smoothstep(.071,.071+px,run))*step(e.y,-.63));
    } else {
      // The winged ball from the fence. The stripes are still large enough to read on his small cape.
      vec2 wing = vec2(abs(h.x),h.y);
      float feathers = min(max(abs(wing.y-.44*wing.x+.055)-.148,wing.x-1.46),
        max(abs(wing.y-.31*wing.x+.385)-.17,wing.x-1.25));
      feathers = min(feathers,max(abs(wing.y-.12*wing.x+.57)-.127,wing.x-1.07));
      c = mix(c,ink,1.-smoothstep(.089,.089+px,feathers));
      c = mix(c,mint,1.-smoothstep(0.,px,feathers));
      vec2 q = h*mat2(.92,.39,-.39,.92);
      float r = length(q), seam = min(min(abs(q.x),abs(q.y)),abs(length(vec2(abs(q.x)-.94,q.y))-.63));
      c = mix(c,ink,1.-smoothstep(.92,.92+px,r));
      c = mix(c,vec3(1.,.97,.84),1.-smoothstep(.835,.835+px,r));
      c = mix(c,ink,1.-smoothstep(.755,.755+px,r));
      vec3 rubber = mix(vec3(1.,.035,.008),vec3(1.,.43,.018),smoothstep(.01,.03,q.y+.08));
      c = mix(c,rubber,smoothstep(.04,.04+px,seam)*(1.-smoothstep(.65,.65+px,r)));
      c = mix(c,vec3(1.),(1.-smoothstep(.035,.035+px,abs(r-.52)))*step(.47,q.y));
    }
    c = mix(c, tint, bad*.52);
    col = painted(vW, n, v, c * (.94+.12*chips), .07);
    col += c * (.09 + .07 * step(.7, h.y));
    if (front) {
      // His mouth on the board, above the ring, which is his lower lip.
      float x = m.x / ${MOUTH.w.toFixed(2)}, open = uMouth.x, arch = sqrt(max(0., 1. - x * x)), y = m.y - ${MOUTH.y.toFixed(2)} - uMouth.y * (x * x - .3) * .30, high = .10 * (.3 + .7 * arch) + open * .26 * arch, low = -.6; float in1 = (1. - smoothstep(high - px, high + px, y)) * smoothstep(low - px, low + px, y) * (1. - smoothstep(.97, 1.02, abs(x)));
      if (in1 > 0.) { float l = dot(shadeLight(vW, n), vec3(.33)); vec3 inside = mix(vec3(.16, .015, .05), vec3(.05, .004, .02), smoothstep(0., .5, high - y)); float teeth = (1. - smoothstep(.12, .14, high - y)) * step(.14, open + .16) * smoothstep(.03, .06, abs(fract(x * 2.5) - .5) * 1. + .0) * (1. - smoothstep(.80, .84, abs(x))); inside = mix(inside, vec3(.98, .95, .86) * (l * .85 + .1), teeth); col = mix(col, inside, in1); float lip = abs(y - high) ; col = mix(col, painted(vW, n, v, vec3(.025,.01,.04), .6), (1. - smoothstep(.030, .030 + px, lip)) * (1. - smoothstep(.98, 1.04, abs(x)))); }
    }
  } else if (is < 2.) {
    vec2 d = vM; float side = vKind.y < 2.5 ? -1. : 1., l = dot(shadeLight(vW, n), vec3(.33)); vec2 at = d - uGaze.xy * .42; float r = length(at) / uGaze.z; col = vec3(.98, .97, .94) * (l * .82 + .14);
    float px = fwidth(r) + .01; vec3 iris = mix(vec3(.02, .015, .03), vec3(.02, .22, .24), smoothstep(.55, 1., r)); if (abs(d.x) < 1.5) { col = mix(col, iris * (.6 + l * .5), 1. - smoothstep(1. - px, 1. + px, r)); vec2 g = at - vec2(-.13, .16); col = mix(col, vec3(1.15), 1. - smoothstep(.11, .15, length(g))); col = mix(col, vec3(.9), 1. - smoothstep(.04, .07, length(at - vec2(.12, -.13)))); }
    if (uGaze.w > .5 && abs(d.x) < 1.5) { float a = atan(d.y, d.x), q = length(d), sp = sin(a * side + q * 15. - uLid.w * 6.); col = mix(vec3(.97, .96, .93) * (l * .82 + .12), vec3(.10, .05, .18), smoothstep(-.15, .15, sp) * (1. - smoothstep(.86, .92, q))); }
    float top = 1. - 2. * uLid.x + uLid.y * side * d.x * .5, low = -1. + 2. * uLid.z + .35 * uLid.z * (1. - d.x * d.x); float lid = max(smoothstep(-.02, .02, d.y - top), smoothstep(-.02, .02, low - d.y)), edge = min(abs(d.y - top), abs(low - d.y)); vec3 skin = painted(vW, n, v, mix(vec3(.02, .79, .6), vec3(.26, .2, .36), bad), .5); col = mix(col, mix(vec3(.06, .02, .03), skin, smoothstep(.04, .07, edge)), lid); col += duskAt(reflect(-v, n), .2) * .05;
  }
  else if (is < 3.) { vec2 q = abs(fract(vec2(vM.x * 1.6, vM.y * 2.6)) - .5); float seam = max(smoothstep(.44, .49, q.x), 0.); vec3 m = normalize(n + (fract(vec3(vM.x * 1.6)) - .5) * .0); col = painted(vW, m, v, tint * (1. - .35 * seam), .9); }
  else if (is < 4.) { vec3 r = duskAt(reflect(-v, n), .35); col = tint * (r * .8 + shadeLight(vW, n) * .5) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 55.) * .9; }
  else if (is < 5.) { col = painted(vW, n, v, tint, 1.) + (vKind.y > 5.5 && vKind.y < 6.5 ? vec3(1., .75, .25) * uMouth.z * (.35 + .35 * sin(uTime * 8.)) : vec3(0.)); }
  else if (is < 6.) { float twist = .5 + .5 * sin((vM.x * 9. + vM.y * 4.2) * 30.); col = tint * (.80 + .2 * twist) * (shadeLight(vW, n) + uKeyColor * .22) * mix(.72, 1., smoothstep(0., .25, vM.y)); }
  else if (is < 7.) { float knit = .5 + .5 * sin(vM.x * 40.) * sin(vM.y * 40.); col = tint * (.90 + .10 * knit) * shadeLight(vW, n) + uKeyColor * tint * pow(1. - max(dot(n, v), 0.), 3.) * .45; }
  else if (is < 8.) col = rubbered(vW, n, v, tint) + uKeyColor * tint * pow(1. - max(dot(n, v), 0.), 3.) * .35;
  else if (is < 9.) col = painted(vW, n, v, mix(tint * .62, tint * 1.12, vM.y), .8);
  else if (is < 10.) { col = tint * (shadeLight(vW, n) + .08) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 40.) * .5; }
  else if (is < 11.) col = rubbered(vW, n, v, tint * 1.6);
  else if (is < 12.) { float s = min(abs(fract(vM.x * .6) - .5), abs(fract(vM.y * 2.) - .5)); col = rubbered(vW, n, v, mix(tint * .3, tint, smoothstep(.02, .06, s))); }
  else if (is < 13.) col = painted(vW, n, v, vTint.rgb, 1.3) + vTint.rgb * .2;
  else if (is < 14.) { float through = max(dot(-v, uKey), 0.); float border = min(min(vM.x,1.-vM.x),1.-vM.y);
    vec3 cloth = mix(vec3(.02,.009,.06),tint,smoothstep(.025,.055,border));
    cloth = mix(cloth,vec3(.04,.77,.69),1.-smoothstep(.017,.03,abs(border-.085)));
    col = cloth * (shadeLight(vW, n) + uKeyColor * (.10 + .5 * through * through)); }
  else {
    vec3 c = tint;
    if (is > 15.) {
      float z = vM.y - .22 * sin(vM.x * 6.283), f = fract(z * 3.4);
      c = mix(c, vec3(.005,.003,.02), step(.58, f));
      c = mix(c, vec3(1.,.92,.74), step(.84,f));
    }
    col = c * (.35 + shadeLight(vW,n) * .76);
  }
  // Keyline on curved forms, while the ring and net keep their light during the dunk.
  if (is > 1. && (is < 4. || is > 6.)) {
    float facing = max(dot(n,v),0.);
    col *= mix(.69,1.,smoothstep(-.2,-.09,n.y));
    col = mix(vec3(.008,.004,.023), col, smoothstep(.24,.34,facing));
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const hoopSkin = (own: HoopUniforms) => new ShaderMaterial({ name: "hoop", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, ...own } });
