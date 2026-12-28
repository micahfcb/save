/** The mirror between hero and cat: a tall sheet of glass out of the floor, rings of light where something hits it, two footprints where the hero has to go, and the flash of the hand mirror. One draw call. */
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";

/** Half as wide as the rules say, and its height. */
export const GLASS = { half: 8, high: 3.9 };
const VERTEX = /* glsl */ `
attribute vec3 aPart; uniform vec4 uAt, uGoal, uFrom, uTo; varying vec3 vW; varying vec2 vQ; varying float vPart;
void main() {
  vQ = position.xy; vPart = aPart.x; float c = cos(uAt.z), s = sin(uAt.z); vec3 side = vec3(c, 0., s), deep = vec3(s, 0., -c), mid = vec3(uAt.x, 0., uAt.y);
  if (vPart < .5) vW = mid + side * position.x * ${GLASS.half.toFixed(1)} + vec3(0., (position.y * .5 + .5) * ${GLASS.high.toFixed(1)} * uAt.w, 0.);
  else if (vPart < 1.5) vW = mid + side * position.x * ${(GLASS.half + 0.3).toFixed(1)} + deep * position.y * .55 + vec3(0., .035, 0.);
  else if (vPart < 2.5) vW = vec3(uGoal.x, .045, uGoal.y) + (side * position.x + deep * position.y) * 1.7;
  else { vec3 a = uFrom.xyz, b = uTo.xyz, l = b - a; vec3 w = normalize(vec3(-l.z, 0., l.x)); vW = mix(a, b, position.y * .5 + .5) + (vPart < 3.5 ? w : vec3(0., 1., 0.)) * position.x * .95; }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uAt, uHit, uGoal, uFrom; uniform float uOther, uSoft, uWay; varying vec3 vW; varying vec2 vQ; varying float vPart;
float foot(vec2 p) { return max(1. - smoothstep(.0, .05, length(p / vec2(.30, .42)) - 1.), 1. - smoothstep(0., .05, length((p + vec2(0., .62)) / vec2(.24, .24)) - 1.)); }
void main() {
  vec4 c = vec4(0.); float up = uAt.w; vec3 cold = mix(vec3(.45, .72, 1.5), vec3(1.5, .50, 1.05), uOther);
  if (vPart < .5) {
    if (up < .01) discard; float x = vQ.x * ${GLASS.half.toFixed(1)}, y = (vQ.y * .5 + .5) * ${GLASS.high.toFixed(1)}, top = 1. - vQ.y, side = 1. - abs(vQ.x); vec3 v = normalize(cameraPosition - vW);
    // Thin glass: a breath of color, a bright cut edge on top, and slanted light that wanders over it as the eye moves.
    c.rgb += cold * (.035 + .10 * exp(-y * 1.5)); c.a += .05; c.rgb += cold * 1.5 * (1. - smoothstep(.0, .035, top)) + vec3(1., .9, .7) * .8 * (1. - smoothstep(.0, .012, top));
    float slant = x * .32 + y * .20 + v.x * 1.4, band = (1. - smoothstep(.055, .07, abs(fract(slant) - .5))) + .6 * (1. - smoothstep(.015, .025, abs(fract(slant) - .62))); c.rgb += vec3(.75, .80, 1.) * band * .11 * (.4 + .6 * vQ.y);
    // Subtle bevels pick out the physical ends. Keep the middle and both
    // moving arrow lanes clear so the cream pie remains visible through them.
    float facet = abs(side*8. + top*1.95 - 1.22);
    float jewel = 1. - smoothstep(.015,.052,facet);
    float flint = (1.-smoothstep(.012,.05,abs(facet-.18))) * smoothstep(.8,.92,abs(vQ.x));
    c.rgb += jewel * vec3(1.12,.66,.26) + flint*cold;
    c.rgb += cold*.42*(1.-smoothstep(.036,.09,abs(top-.12)))*smoothstep(.56,.97,abs(vQ.x));
    // The wrong way round: arrows that run toward each other.
    if (uOther > .5) { vec2 q = vec2(x, y - 2.0); float way = q.y > 0. ? uWay : -uWay; q.y = abs(q.y) - .62; float s = fract((q.x * way - uTime * 1.3) / 1.9) * 1.9 - .95, a = abs(s + abs(q.y) * 1.1 - .28) - .13; c.rgb += cold * .75 * (1. - smoothstep(0., .04, a)) * step(abs(q.y), .42) * (1. - smoothstep(.45, .95, abs(vQ.x))); }
    // Rings from the place where a ball has hit.
    float d = length(vec2(x - uHit.x, y - uHit.y)), t = uHit.z; if (t < 1.1) { float ring = exp(-pow((d - t * 5.5) * 3.2, 2.)) + .6 * exp(-pow((d - t * 3.4) * 4.2, 2.)); c.rgb += vec3(1.1, 1.25, 1.6) * ring * (1. - t / 1.1); c.rgb += vec3(2.) * exp(-d * d * 9.) * max(0., 1. - t * 5.); }
    c.rgb += cold * .5 * (1. - smoothstep(0., .03, side)); c.rgb *= uSoft;
  } else if (vPart < 1.5) { if (up < .01) discard; float e = 1. - abs(vQ.y); c.rgb = cold * (.55 * smoothstep(.55, .95, e) + .22 * e) * up + vec3(1.3, .72, .22) * (1. - smoothstep(.0, .08, abs(e - .22))) * .8 * up; c.a = .35 * up * smoothstep(0., .3, e); }
  else if (vPart < 2.5) {
    if (uGoal.z < .01) discard; vec2 q = vQ * 1.7; float beat = .5 + .5 * sin(uTime * 5.), r = length(q), wave = fract(uTime * .8), ring = exp(-pow((r - 1.35) * 11., 2.)) + .8 * exp(-pow((r - .4 - 1.2 * wave) * 9., 2.)) * (1. - wave); float shoes = max(foot(q - vec2(.40, .12)), foot(q - vec2(-.40, .12)));
    vec3 gold = mix(vec3(1.9, 1.25, .30), vec3(.3, 1.8, 1.4), uGoal.w); c.rgb = gold * (shoes * (.75 + .45 * beat) + ring * .75 + .20 * (1. - smoothstep(.2, 1.5, r))); c.a = shoes * .85 + .25 * (1. - smoothstep(1.1, 1.5, r)); c *= uGoal.z; }
  else { if (uFrom.w < .01) discard; float e = 1. - abs(vQ.x), k = uFrom.w; c.rgb = (vec3(2.6, 2.3, 1.6) * smoothstep(.45, .95, e) + vec3(1.3, .95, .45) * e * e) * k; }
  gl_FragColor = shadeBlend(c, vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createPane() {
  const g = new BufferGeometry(), p: number[] = [], part: number[] = [], index: number[] = [], own = { uAt: { value: new Vector4() }, uHit: { value: new Vector4(0, 0, 9, 0) }, uGoal: { value: new Vector4() }, uFrom: { value: new Vector4() }, uTo: { value: new Vector4() }, uOther: { value: 0 }, /** 1: he has to go to the right, -1: to the left. The upper arrows are his. */ uWay: { value: 1 }, /** Without the glow of the large picture this light is laid on brighter than it is meant. */ uSoft: { value: 1 } };
  for (let k = 0; k < 5; k++) { const a = p.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, 0); part.push(k, 0, 0); } index.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aPart", new BufferAttribute(new Float32Array(part), 3)); g.setIndex(index);
  const m = new ShaderMaterial({ name: "pane", transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { ...look, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m); mesh.name = "pane"; mesh.frustumCulled = false; mesh.renderOrder = 3; return { mesh, own, dispose() { g.dispose(); m.dispose(); } };
}
