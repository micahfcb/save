/** Quasar’s engraved brass and enamel, pink mirrors, expressive eyes, and lighthouse. */
import { DoubleSide, type IUniform, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { ENGRAVING } from "../../worlds/orbits/engraving.ts";
import { BONES, PIERCE, STUFF } from "./shape.ts";

export type StarUniforms = { uBone: IUniform<Matrix4[]>; /** The two side points: how far the left and right one are lifted, and how far both reach to the front. w: how fast he trembles. */ uArm: IUniform<Vector4>; /** Upper lids, lower lids, size of the pupils, w: 1 for spirals. */ uLid: IUniform<Vector4>; /** x, y where he looks, z how much he smiles (-1 to 1), w how open the mouth is. */ uFace: IUniform<Vector4>; /** x the lamp, y how afraid he is, z where the glint of the glasses is, w the time of his spirals. */ uGlow: IUniform<Vector4>; /** The hero: x turned by the bad guys, y the crack on his back. */ uBad: IUniform<Vector4> };
export const uniformsOf = (): StarUniforms => ({ uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) }, uArm: { value: new Vector4() }, uLid: { value: new Vector4(1, 1.2, 0.45, 0) }, uFace: { value: new Vector4(0, 0, 1, 0.1) }, uGlow: { value: new Vector4() }, uBad: { value: new Vector4() } });
const is = (n: number) => `abs(vPart - ${n}.) < .5`;
const VERTEX = /* glsl */ `
attribute vec2 aPart; uniform mat4 uBone[${BONES}]; uniform vec4 uArm, uFace; varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
void main() {
  vPart = aPart.y; vBone = aPart.x; vUv = uv; vC = color; vP = position; vec3 p = position, n = normal;
  if (aPart.x < .5 && (aPart.y < .5 || ${is(STUFF.bore)})) {
    // The side points of the star are his arms. They bend softly at the shoulder.
    float side = p.x < 0. ? -1. : 1., k = smoothstep(.55, 1.25, abs(p.x)) * smoothstep(-.42, .02, p.y); vec3 hinge = vec3(side * .62, .20, 0.), q = p - hinge; float up = (side < 0. ? uArm.x : uArm.y) * k * side, fore = uArm.z * k * side, c = cos(up), s = sin(up);
    q.xy = vec2(c * q.x - s * q.y, s * q.x + c * q.y); n.xy = vec2(c * n.x - s * n.y, s * n.x + c * n.y); c = cos(fore); s = sin(fore); q.xz = vec2(c * q.x - s * q.z, s * q.x + c * q.z); n.xz = vec2(c * n.x - s * n.z, s * n.x + c * n.z);  p = hinge + q;
  }
  // The corners of the mouth go up with his mood, and it follows the round belly.
  if (${is(STUFF.mouth)}) { p.y += uFace.z * (p.x * p.x - .35) * (1. + 1.2 / (1. + uFace.w * 9.)); p.z -= p.x * p.x * .10; }
  mat4 b = uBone[int(aPart.x + .5)]; vec3 z = vec3(dot(b[0].xyz, b[0].xyz), dot(b[1].xyz, b[1].xyz), dot(b[2].xyz, b[2].xyz)); vN = mat3(modelMatrix) * (mat3(b) * (n / max(z, vec3(1e-5)))); vec4 w = modelMatrix * (b * vec4(p, 1.)); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uLid, uFace, uGlow, uBad; varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
${ENGRAVING}
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col = vC, add = vec3(0.); if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.), gloss = .3, tight = 30.;
  if (${is(STUFF.star)}) {
    vec2 p = vP.xy;
    float r = length(p), a = atan(p.x, p.y), front = step(0., vP.z), px = max(.005, length(fwidth(p)) * .58);
    float spoke = floor(a / 1.256637 + .5) * 1.256637;
    vec2 axis = vec2(sin(spoke), cos(spoke));
    float along = dot(p, axis), across = dot(p, vec2(axis.y, -axis.x));
    float center = ${PIERCE.center.toFixed(2)} - ${PIERCE.lower.toFixed(2)} * step(axis.y, -.3);
    float bore = length(p - axis * center), cutout = ${PIERCE.radius.toFixed(3)};
    if (bore < cutout) discard;

    vec3 oldBrass = vec3(.46, .215, .056), brightBrass = vec3(.92, .57, .22);
    float brushed = smoothstep(.012, .047, px);
    float grain = mix(.95 + .05 * sin(r * 176. + a * 2.), 1., brushed);
    col = mix(brightBrass, oldBrass, smoothstep(.52, 1.74, r)) * grain;
    float panelWidth = mix(.195, .058, smoothstep(1.2, 1.58, along));
    float panel = (1. - smoothstep(panelWidth - px, panelWidth + px, abs(across))) * smoothstep(.77, .87, along) * (1. - smoothstep(1.54, 1.64, along));
    vec3 enamel = mix(vec3(.04, .14, .20), vec3(.13, .32, .34), 1. - smoothstep(.04, .2, abs(across)));
    col = mix(col, enamel, panel * .92);
    float rim = groove(bore - cutout - .028, .017, px);
    col = mix(col, oldBrass * .63, groove(bore - cutout, .017, px));
    col = mix(col, brightBrass * 1.05, rim);
    float bezel = max(groove(r - .768, .014, px), groove(r - .885, .012, px));
    float tick = graduation(a, 30., r, .013, px) * smoothstep(.795, .806, r) * (1. - smoothstep(.86, .874, r));
    col = mix(col, oldBrass * .63, max(bezel, tick * .78) * front);

    // The reverse is a navy astrolabe. Its rings and hour marks are cut into the enamel.
    float back = (1. - front) * (1. - smoothstep(.76, .80, r));
    vec3 ink = mix(vec3(.025, .076, .13), vec3(.085, .18, .30), 1. - r);
    float dial = max(groove(r - .735, .016, px), max(groove(r - .53, .010, px), groove(r - .37, .009, px)));
    float shortTicks = graduation(a, 48., r, .012, px) * smoothstep(.63, .65, r) * (1. - smoothstep(.705, .72, r));
    float hours = graduation(a, 12., r, .022, px) * smoothstep(.55, .57, r) * (1. - smoothstep(.71, .725, r));
    float hand = groove(across, .017, px) * smoothstep(.18, .22, along) * (1. - smoothstep(.50, .55, along));
    float sun = 1. - smoothstep(.16, .16 + px, r * (1. + .23 * cos(8. * a)));
    col = mix(col, mix(ink, brightBrass, max(dial, max(hours, max(shortTicks * .68, max(hand, sun))))), back);

    vec2 cheek = vec2(abs(p.x) - .64, p.y + .15);
    col = mix(col, vec3(.99, .27, .16), front * .42 * exp(-dot(cheek, cheek) * 38.));
    col = mix(col, vec3(dot(col, vec3(.4))) * vec3(1.0, .88, 1.25), uBad.x * .75);
    col = mix(col, vec3(.65, .64, .78), uGlow.y * .15);
    vec3 reflected = skyMirror(reflect(-v, n), .33);
    add = reflected * col * (.19 + .56 * pow(edge, 2.)) + col * (.085 + .23 * pow(edge, 1.85)) * mix(1., .58, uGlow.y);
    col *= shadeLight(vW, n) * .71 + .085;
    gloss = mix(.62, 1.03, panel + back * (1. - panel)); tight = 48.;
  } else if (${is(STUFF.bore)}) {
    col *= .32 + shadeLight(vW, n) * .62;
    gloss = .34; tight = 32.;
  } else if (${is(STUFF.eye)}) {
    vec2 g = vP.xy - uFace.xy * .34; float lid = vP.y > uLid.x || vP.y < -uLid.y ? 1. : 0., r = length(g), brim = 1. - smoothstep(.03, .08, abs(vP.y - uLid.x)); col = vec3(1., .985, .95);
    if (uLid.w > .5) { float s = sin(atan(g.y, g.x) + r * 15. - uGlow.w * 6.); col = mix(col, vec3(.10, .30, .62), smoothstep(-.1, .1, s) * step(r, .92)); }
    else { float p = uLid.z; col = mix(col, vec3(.16, .34, .80), 1. - smoothstep(p * 1.34 - .03, p * 1.34 + .03, r)); col = mix(col, vec3(.02, .015, .07), 1. - smoothstep(p - .03, p + .03, r)); add = vec3(1.5) * ((1. - smoothstep(.13, .18, length(g - vec2(-.15, .20)))) + .7 * (1. - smoothstep(.06, .10, length(g - vec2(.17, -.14))))) + vec3(.5, .8, 1.3) * uGlow.y * (1. - smoothstep(.0, .22, abs(vP.y + .62))) * step(r, 1.) * .5; }
    if (vP.z < 0.) add = vec3(0.); if (lid > .5) { col = mix(vec3(.95, .44, .05), vec3(.30, .09, .02), brim); add = vec3(0.); } col = col * (shadeLight(vW, n) * .80 + .22) + add; add = vec3(0.); gloss = .8; tight = 70.;
  } else if (${is(STUFF.lens)}) {
    // Mirrors: sky above, park below, pink all over, and a glint that wanders.
    vec3 m = reflect(-v, n); float h = smoothstep(-.55, .65, m.y + (.5 - vUv.y) * .2 * 0.); vec3 sky = mix(vec3(.42, .02, .26), mix(vec3(1.3, .28, .62), vec3(1.25, .82, 1.25), smoothstep(.45, 1., h)), smoothstep(.36, .46, h)); float glint = 1. - smoothstep(.03, .10, abs(vP.x * .8 + vP.y - uGlow.z * 1.6)); col = mix(sky, sky * vec3(.35, .4, .9), uGlow.y * .8) * (.55 + .45 * shadeLight(vW, n)) + vec3(1.6, 1.4, 1.6) * glint * .75; col = mix(col, vec3(.10, .06, .16), uBad.x * .6); gloss = 1.6; tight = 90.;
  } else if (${is(STUFF.frame)}) { col = mix(col, vec3(.55, .50, .62), uBad.x * .6) * (shadeLight(vW, n) * .74 + .12) + col * skyMirror(reflect(-v, n), .22) * (.42 + .33 * edge); gloss = .9; tight = 50.; }
  else if (${is(STUFF.mouth)}) { vec2 q = vP.xy; float open = uFace.w, teeth = step(.18, q.y) * step(.045, open) * step(.05, abs(q.x + .10)) * step(abs(q.x), .86), tongue = 1. - smoothstep(.62, .66, length((q - vec2(0., -.95)) * vec2(1., 1.1))); col = mix(vC * .8, vec3(1., .36, .42), tongue); col = mix(col, vec3(1., .97, .90), teeth); col *= shadeLight(vW, n) * .8 + .2; gloss = .15; }
  else if (${is(STUFF.stripe)}) { float s = smoothstep(-.10, .10, sin((vP.y - .06) * 17.) * step(vP.y, .77) - step(.77, vP.y)); col = mix(vC, vec3(.70, .06, .14), s); col = mix(col, vec3(dot(col, vec3(.33))), uBad.x * .6); col = col * (shadeLight(vW, n) * .95 + .04); gloss = .45; tight = 40.; }
  else if (${is(STUFF.glass)}) { col = mix(vec3(.55, .80, .92) * (.4 + .5 * shadeLight(vW, n)) + skyMirror(reflect(-v, n), .2) * .3, vec3(3.4, 2.7, 1.3), uGlow.x); add = vec3(1.2, .8, .3) * uGlow.x * pow(1. - edge, 2.); gloss = 1.4; tight = 80.; }
  else if (${is(STUFF.hoop)}) { float a = vUv.x * 30.; col = mix(vec3(2.1, 1.55, .5), vec3(2.3, .75, 1.3), smoothstep(-.2, .2, sin(a * 6.28318 * .5 + uTime * 5.))); col = mix(col, vec3(.34, .30, .52) * shadeLight(vW, n), uGlow.y); gloss = 0.; }
  else if (${is(STUFF.sock)}) { col = mix(vC, vec3(.20, .36, .86), smoothstep(-.1, .1, sin(vP.y * 22.))) * (shadeLight(vW, n) + .04); }
  else if (${is(STUFF.gold)}) { vec3 m = skyMirror(reflect(-v, n), .3); col = vC * mix(vec3(1.), vec3(.6, .6, .7), uBad.x) * (shadeLight(vW, n) * .55 + .05) + vC * m * .6; gloss = 1.; tight = 46.; }
  else if (${is(STUFF.cape)}) {
    // The cape of the team: a golden hem and a star, and the crack after the first hit.
    vec2 q = vec2((vUv.x - .5) * 2.0, .46 - vUv.y) * vec2(1., 2.0), z = q + vec2(0., .50); col *= .80 + .26 * sin((vUv.x - .5) * 19. - 1.) * smoothstep(.1, .9, vUv.y); float a = atan(z.x, z.y), s = length(z) / (.74 + .26 * cos(a * 5.)), hem = smoothstep(.93, .94, vUv.y) + step(vUv.x, .035) + step(.965, vUv.x); col = mix(col, vec3(1., .72, .16), clamp(hem, 0., 1.)); col = mix(col, vec3(1., .74, .14) * (1.1 - .3 * s), 1. - smoothstep(.36, .375, s)); col = mix(col, col * vec3(.5, .42, .6), uBad.x);
    float way = -.44 - (q.y - .10) * .10 + .15 * (abs(fract(q.y * 2.1) - .5) * 4. - 1.), off = abs(q.x + way * -1.), inside = step(-.70, q.y) * step(q.y, .60), wide = .055 * (1. - smoothstep(.2, .66, abs(q.y + .07))) + .012; col = mix(col, vec3(.10, .01, .05), uBad.y * inside * (1. - smoothstep(wide + .035, wide + .05, off))); col = mix(col, vec3(1.3, 1.2, 1.05), uBad.y * inside * (1. - smoothstep(wide - .01, wide + .01, off)));
    col = col * (shadeLight(vW, n) + .08) + vC * vec3(1.3, 1.1, 1.5) * pow(edge, 2.5) * .5; gloss = .08; tight = 12.; }
  else { col = mix(col, vec3(dot(col, vec3(.33))), uBad.x * .5); col = col * (shadeLight(vW, n) + .05) + uRimColor * pow(edge, 4.) * .22; }
  col += add + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * .8;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`.replace("m.y + (.5 - vUv.y) * .2 * 0.", "m.y");
export const pillow = (own: StarUniforms) => new ShaderMaterial({ name: "engraved brass star", side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT, vertexColors: true });

/**
 * The two beams of his lighthouse. uLamp: where the lamp is, w how bright. uBeam: the heading of the first one, how many, how far they have shot out (0 to 1), w 1 for danger and 0 while he only aims.
 * uOrb: angle, distance and radius of each planet that throws a shadow, w 1 if it does.
 */
export type BeamUniforms = { uLamp: IUniform<Vector4>; uBeam: IUniform<Vector4>; uOrb: IUniform<Vector4[]> };
export const beamPaint = (own: BeamUniforms, at: { x: number; z: number; from: number; to: number; w: number }) => new ShaderMaterial({
  name: "beam of the lighthouse", transparent: true, depthWrite: false, side: DoubleSide, premultipliedAlpha: true, uniforms: { ...look, ...own }, vertexShader: /* glsl */ `
    uniform vec4 uLamp, uBeam; varying vec3 vW, vQ;
    void main() {
      // position: along 0 to 1, across -1 to 1, and which piece: 0 the light on the ground, 1 the air. normal.x: which beam.
      vec3 q = position; float h = uBeam.x + normal.x * 3.14159, on = normal.x < uBeam.y - .5 ? 1. : 0., s = sin(h), c = cos(h), d = mix(${at.from.toFixed(2)}, mix(${at.from.toFixed(2)}, ${at.to.toFixed(2)}, uBeam.z), q.x), w = q.y * ${(at.w / 2).toFixed(2)}; vec3 way = vec3(s, 0., -c), side = vec3(c, 0., s), o = vec3(${at.x.toFixed(1)}, 0., ${at.z.toFixed(1)});
      vec3 p = o + way * d + side * w + vec3(0., .07, 0.); if (q.z > .5) p = mix(uLamp.xyz + side * q.y * .12, o + way * mix(${at.from.toFixed(2)} + 2.2, ${at.to.toFixed(2)}, uBeam.z) + side * w + vec3(0., .1, 0.), q.x); vQ = vec3(d, q.y, q.z); if (q.z > .5) vQ.x = q.x; vW = p; gl_Position = on > .5 && uLamp.w > .01 ? projectionMatrix * viewMatrix * vec4(p, 1.) : vec4(2., 2., 2., 1.);
    }`, fragmentShader: /* glsl */ `
    #define SHADE_FRAGMENT
    ${SHADE}
    uniform vec4 uLamp, uBeam, uOrb[3]; varying vec3 vW, vQ;
    void main() {
      vec4 c; float across = abs(vQ.y);
      if (vQ.z > .5) { float k = (1. - across * across) * (.34 - .20 * vQ.x) * uLamp.w * uBeam.w; c = vec4(vec3(1.9, 1.2, .35) * k * .55, k * .40); }
      else {
        vec2 p = vW.xz - vec2(${at.x.toFixed(1)}, ${at.z.toFixed(1)}); float r = length(p), a = atan(p.x, -p.y), dark = 0.; for (int i = 0; i < 3; i++) { vec4 o = uOrb[i]; if (o.w < .5 || r < o.y) continue; float off = abs(mod(a - o.x + 3.14159, 6.28318) - 3.14159) * o.y; dark = max(dark, 1. - smoothstep(o.z - .10, o.z + .02, off)); }
        float run = fract(vQ.x * .42 - uTime * 2.6), wave = smoothstep(0., .1, run) * (1. - smoothstep(.45, .55, run)), rim = smoothstep(.80, .84, across), px = 1. - smoothstep(.96, 1., across); vec3 hot = mix(mix(vec3(1.55, .74, .07), vec3(2.0, 1.45, .40), wave), vec3(1.15, .13, .02), rim); float k = uLamp.w * px * uBeam.w;
        c = mix(vec4(hot * .94, .94), vec4(vec3(.11, .10, .26) * .90, .90), dark) * k;
      }
      if (c.a < .004) discard; gl_FragColor = shadeBlend(c, vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
