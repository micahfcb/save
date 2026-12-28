import { DRAFT } from "../../worlds/bedroom/drafting.ts";
/** What the spider is made of: black toy plastic in which the room is reflected, rubber, steel, eyes with a lid, and lines of light. */
import { DoubleSide, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { ROOM } from "../../worlds/bedroom/room.ts";
import { BONES, HEAD_R, LEGS, SPRINGS } from "./shape.ts";

/** uLeg: for each leg hip, knee and foot; w of the foot is how far the boot is tipped. uSpring: port, bend, end; w of the port is 0 while it is inside. uPupil: both pupils. uEye: upper lid (1 open), slant (above 0 angry), size of the pupil, swirl. uMouth: smile, half width, open, zigzag. uShine: light of eyes and mouth, time in steps, turned (0 to 1), cracked. */
export const spiderUniforms = () => ({ uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) }, uLeg: { value: Array.from({ length: LEGS * 3 }, () => new Vector4()) }, uSpring: { value: Array.from({ length: SPRINGS * 3 }, () => new Vector4()) }, uPupil: { value: new Vector4() }, uEye: { value: new Vector4(1, 0, 0.42, 0) }, uMouth: { value: new Vector4(0.2, 0.5, 0, 0) }, uShine: { value: new Vector4(1, 0, 0, 0) } });
export type SpiderUniforms = ReturnType<typeof spiderUniforms>;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uBone[${BONES}]; uniform vec4 uLeg[${LEGS * 3}], uSpring[${SPRINGS * 3}];
varying vec3 vW, vN, vRest; varying vec4 vTint; varying vec2 vM; varying float vIs, vPart;
void main() {
  int part = int(aKind.y + .5); vec3 p = position, n = normal; vRest = position; vTint = aTint; vIs = aKind.x; vPart = aKind.y; vM = aMeter;
  if (part < 20) { mat4 b = uBone[part]; p = (b * vec4(p, 1.)).xyz; mat3 r = mat3(b); n = r * (n / vec3(dot(r[0], r[0]), dot(r[1], r[1]), dot(r[2], r[2]))); }
  else if (part < 30 || part >= 40) {
    int i = part < 30 ? part - 20 : part < 50 ? part - 40 : part - 50; vec4 h = uLeg[i * 3], k = uLeg[i * 3 + 1], f = uLeg[i * 3 + 2];
    if (part >= 50) p += k.xyz;
    else if (part >= 40) { vec3 out_ = normalize(vec3(f.x - h.x, 0., f.z - h.z) + vec3(1e-4)), side = vec3(out_.z, 0., -out_.x); float c = cos(f.w), s = sin(f.w); p.yz = vec2(c * p.y - s * p.z, s * p.y + c * p.z); n.yz = vec2(c * n.y - s * n.z, s * n.y + c * n.z); p = f.xyz + side * p.x + vec3(0., p.y, 0.) + out_ * p.z; n = side * n.x + vec3(0., n.y, 0.) + out_ * n.z; }
    else { vec3 foot = f.xyz + vec3(0., .42, 0.); float u = p.y; vec3 a = normalize(k.xyz - h.xyz), b = normalize(foot - k.xyz), t = normalize(mix(a, b, smoothstep(.44, .56, u))), side = normalize(cross(t, vec3(.013, 1., .021))), other = cross(side, t); vec3 c = u < .5 ? mix(h.xyz, k.xyz, u * 2.) : mix(k.xyz, foot, u * 2. - 1.); p = c + side * p.x + other * p.z; n = side * n.x + t * n.y * .2 + other * n.z; }
  } else {
    int i = part - 30; vec4 a = uSpring[i * 3]; vec3 b = uSpring[i * 3 + 1].xyz, c = uSpring[i * 3 + 2].xyz; float u = min(p.y, 1.), v = 1. - u; vec3 at = v * v * a.xyz + 2. * v * u * b + u * u * c, t = normalize(v * (b - a.xyz) + u * (c - b) + vec3(1e-4)), side = normalize(cross(t, vec3(.31, .2, 1.))), other = cross(side, t);
    p = a.w < .5 ? a.xyz : at + side * p.x + other * p.z + t * max(0., p.y - 1.); n = side * n.x + t * n.y + other * n.z;
  }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${DRAFT}
${SHADE}
${ROOM}
uniform vec4 uPupil, uEye, uMouth, uShine; varying vec3 vW, vN, vRest; varying vec4 vTint; varying vec2 vM; varying float vIs, vPart;
const vec3 LIME = vec3(.40, .90, .10);
void main() {
  shadeNear(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col = vTint.rgb; if (dot(n, v) < 0.) n = -n; float ndv = max(dot(n, v), 0.), edge = 1. - ndv, gloss = 1., mirror_ = 1.; vec3 lit = vec3(0.);
  if (vIs < .5 || vIs > 5.5 && vIs < 6.5) {
    gloss = 1.4;
    if (vIs > 5.5 && vRest.z > 0.) {
      // The mouth is a line of light under the plastic.
      vec2 p = vRest.xy / ${HEAD_R.toFixed(3)}; float x = p.x / uMouth.y, w = max(fwidth(p.y), .004), in_ = 1. - smoothstep(.96, 1.04, abs(x)), tri = abs(fract(p.x * 4.6 + .25) - .5) * 4. - 1., high = -.36 + uMouth.x * (x * x - .45) + .085 * uMouth.w * tri * (1. - x * x * .4), open = uMouth.z * sqrt(max(0., 1. - x * x)), d = abs(p.y - high), line = abs(d - open) - .034; float on = (1. - smoothstep(-w, w, line)) * in_, inside = (1. - smoothstep(-w, w, d - open)) * in_ * step(.01, uMouth.z);
      col = mix(col, vec3(.30, .035, .075), inside); mirror_ *= 1. - inside; lit += LIME * uShine.x * (on * 1.15 + .16 * exp(-max(line, 0.) * 16.) * (1. - smoothstep(.8, 1.25, abs(x))));
    }
  } else if (vIs < 1.5) { gloss = .25; mirror_ = .22; }
  else if (vIs < 2.5) { mirror_ = 0.; vec3 d = reflect(-v, n); float band = .5 + .5 * cos(atan(d.x, -d.z) * 2. - 1.); lit = (roomAt(d, .5) * 1.1 + vec3(.42, .45, .54) * (.35 + band * band * .75) * (.6 + .4 * n.y)) * col * uSkyBright; col *= .35; gloss = 1.8; }
  else if (vIs < 3.5) {
    // An eye: white, a lime ring, the pupil that rolls, and a lid of the same plastic with a lime edge.
    bool right = vPart > 3.5; vec3 d = normalize(vRest); vec2 g = right ? uPupil.zw : uPupil.xy; vec3 to = normalize(vec3(g, 1.)); float a = acos(clamp(dot(d, to), -1., 1.)), w = max(fwidth(a), .01), s = uEye.z; col = vec3(.93, .91, .86);
    float iris = (1. - smoothstep(s + .15 - w, s + .15 + w, a)), pupil = 1. - smoothstep(s - w, s + w, a);
    if (uEye.w > .5) { float r = acos(clamp(d.z, -1., 1.)), q = atan(d.y, d.x) * (right ? -1. : 1.) + r * 6.5 - uShine.y * 5.; pupil = smoothstep(-.12, .12, sin(q)) * (1. - smoothstep(1.02, 1.08, r)); iris = 0.; lit += LIME * .22 * pupil; col = mix(col, vec3(.03, .10, .02), pupil); }
    else { col = mix(col, vec3(.20, .55, .04), iris); lit += LIME * .55 * uShine.x * iris * (1. - pupil); col = mix(col, vec3(.004), pupil); vec3 h = normalize(vec3(g + vec2(-.16, .22) * (s / .42), 1.)); float dot_ = 1. - smoothstep(s * .26, s * .26 + .03, acos(clamp(dot(d, h), -1., 1.))); lit += vec3(.95) * dot_ * pupil; }
    lit += col * .16; float lidAt = -1.05 + 2.1 * uEye.x + uEye.y * d.x * (right ? -1. : 1.), over = d.y - lidAt, lw = max(fwidth(d.y), .01), lid = smoothstep(-lw, lw, over); col = mix(col, vec3(.018, .019, .030), lid); lit = mix(lit, LIME * .9 * uShine.x * (1. - smoothstep(.06, .06 + lw * 2., over)), lid); mirror_ = mix(.5, 1., lid);
  } else if (vIs < 4.5) { lit = col * (.55 + .55 * ndv) * uShine.x * 1.25; col *= .2; mirror_ = .3; }
  else if (vIs > 6.5) { gloss = .15; mirror_ = 0.; lit = col * uFillUp * edge * edge; if (uShine.w > .5) { // The crack of a tired hero.
      vec2 c = vM - vec2(.5, .42); float z = abs(c.x - .035 * sign(sin(c.y * 46.)) * (.5 + abs(sin(c.y * 17.)))) - .014; if (z < 0. && abs(c.y) < .26) col = vec3(.95, .97, 1.); } }
  // Whoever plays for the others loses his colors.
  if (uShine.z > 0. && vPart < 13.5) { float l = dot(col, vec3(.3, .5, .2)); col = mix(col, vec3(l) * vec3(1.1, .85, 1.35), uShine.z * .75); lit = mix(lit, vec3(dot(lit, vec3(.33))) * vec3(1.1, .75, 1.4), uShine.z * .6); }
  vec3 light = shadeLight(vW, n), room = roomAt(reflect(-v, n), .28) * uSkyBright;
  col = col * light + lit + mirror_ * (room * (.055 + .75 * edge * edge * edge) + uFillUp * .30 * edge * edge * max(0., n.y * .6 + .5)) + uKeyColor * gloss * .42 * pow(max(dot(n, normalize(uKey + v)), 0.), gloss > 1. ? 70. : 14.);
  // Ink the shell, the compass joints and the key. The lime lamps and
  // expression stay clear of construction lines, even with the lid shut.
  if (vIs < 2.5 || (vIs > 5.5 && vIs < 6.5)) {
    vec2 paper = vec2(vRest.x + .47*vRest.z, vRest.y - .16*vRest.z);
    vec3 cyan = blueprint(col,paper*2.15,ndv);
    float axis = length(paper*vec2(1.,.92));
    float compass = ruleLine(axis*1.62)*smoothstep(.19,.27,abs(paper.x));
    cyan = mix(cyan,vec3(.95,.94,.71),compass*.48);
    float keep = vIs > 5.5 ? max(1.-smoothstep(.29,.58,abs(paper.x)),smoothstep(.1,.6,max(lit.g,lit.r))) : 0.;
    col = mix(col, cyan, (1.-keep) * (vIs < 1.5 || vIs > 5.5 ? .90 : .51));
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const plastic = (own: SpiderUniforms, bright = 1) => new ShaderMaterial({ name: "spider", side: DoubleSide, uniforms: { ...look, ...own, uSkyBright: { value: bright } }, vertexShader: VERTEX, fragmentShader: FRAGMENT.replace("uniform vec4 uPupil", "uniform float uSkyBright; uniform vec4 uPupil") });
