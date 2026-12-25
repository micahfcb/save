/**
 * The two pages of the open book, with the pitch. Nothing here is a picture: lines, mown stripes and cut edges are drawn from their
 * distances, so they stay sharp on every device. The baked light of all that stands still lies on top, and the four stands throw
 * their shades by themselves, because they fold.
 *
 * The middle line of the pitch is the fold of the book. Where the boss lies there is a flap, cut on three sides: `gate` opens it.
 */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, type Vector2, Vector3, Vector4, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import type { PageMood } from "./mood.ts";
import type { Shared } from "./paper.ts";

/** Half the width and half the depth of the open book. */
const PAGE = [46, 42];
export type Stand = { /** Middle of its foot. */ x: number; z: number; /** Its front looks along (fx, fz), toward its tab. */ fx: number; fz: number; tab: { x: number; z: number } };

/** How deep the pages sink into the fold, in metres, and how fast. */
const SINK = "float sink(float x) { return .62 * exp(-abs(x) * 1.25); }";
const VERTEX = /* glsl */ `varying vec3 vW; ${SINK} void main() { vW = position; vW.y = -sink(vW.x); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uFibre, uLight; uniform vec2 uLightSize; uniform float uOpen; uniform vec3 uGate; uniform vec4 uStand[4], uTab[4]; uniform float uUp[4]; uniform vec2 uTall[4]; uniform vec4 uDown; uniform vec3 uPaper, uMown[2], uLine, uBelow[2]; uniform float uDusk; varying vec3 vW;
${SINK}
float box(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 v = b - a; return length(p - a - v * clamp(dot(p - a, v) / dot(v, v), 0., 1.)); }
/** Distance to the lines of the pitch. They are strips of white paper. */
float strips(vec2 p) {
  vec2 q = abs(p); float d = abs(box(p, vec2(20.4, 13.2))); d = min(d, abs(length(p) - 4.6)); d = min(d, max(q.x - .14, q.y - 13.2) + .11);
  d = min(d, max(abs(box(vec2(q.x - 20.4, q.y), vec2(6.2, 7.2))), q.x - 20.4)); d = min(d, max(abs(box(vec2(q.x - 20.4, q.y), vec2(2.4, 3.4))), q.x - 20.4));
  return min(d, max(abs(length(q - vec2(15.6, 0.)) - 3.4), q.x - 14.2)) - .11;
}
void main() {
  vec2 p = vW.xz; float far = distance(vW, cameraPosition), px = max(fwidth(p.x), fwidth(p.y)) * .75 + .004, near = 1. - smoothstep(14., 50., far); vec2 lampWay = normalize(uKey.xz);
  vec4 f = texture2D(uFibre, p * .36); vec2 tilt = (f.rg * 2. - 1.) * near * .62; float wob = (f.b - .5) * .05;
  #ifdef FINE
  float pulp = texture2D(uFibre, p * .043 + .31).b - .5;
  #else
  float pulp = 0.;
  #endif
  // The page, then a round sheet of green on it, then the mown stripes: every second one is another sheet.
  float r = length(p), rim = r - 24.35 + wob * .6, grass = 1. - smoothstep(-px, px, rim); vec3 ink = uPaper;
  float ring = abs(r - 28.4) - .045, dash = step(.42, fract(atan(p.y, p.x) * 30.)); ink = mix(ink, vec3(.36, .47, .55), (1. - smoothstep(-px, px, ring)) * dash * .8);
  float column = p.x / 4.08, stripe = step(.5, fract(column * .5)), seam = (fract(column + .5) - .5) * 4.08;
  vec3 green = mix(uMown[0], uMown[1], stripe); ink = mix(ink, green, grass);
  float shade = 1. - .20 * grass * exp(-max(-seam * lampWay.x, 0.) * 7.) * step(seam * lampWay.x, 0.) * step(1., abs(p.x));
  shade *= 1. - .42 * (1. - grass) * (1. - smoothstep(0., .5, length(p + lampWay * .22) - 24.35));
  // White strips, glued on: a bright edge toward the lamp, a soft shade behind.
  float d = strips(p) + wob * .25, line = (1. - smoothstep(-px, px, d)) * grass;
  #ifdef FINE
  float behind = 1. - smoothstep(-.02, .11 + px, strips(p + lampWay * .075)); shade *= 1. - .34 * behind * (1. - line) * grass * near;
  #endif
  ink = mix(ink, uLine, line);
  // The flap of the boss: cut on three sides, folded at the fourth. Open, it shows the next page below.
  vec2 g = p - uGate.xy; float gate = box(g, vec2(4.5, 3.)), hole = (1. - smoothstep(-px, px, gate)) * uGate.z, cut = 1. - smoothstep(.02, .02 + px * 1.5, abs(gate));
  float bits = step(.35, fract((abs(abs(g.x) - 4.5) < .1 ? g.y : g.x) * 1.6)); shade *= 1. - .30 * cut * bits * (1. - uGate.z);
  if (hole > 0.) {
    // The lamp reaches the page below only far from the two sides that stand toward it.
    float deep = min(4.5 - g.x * sign(lampWay.x), 3. - g.y * sign(lampWay.y)); vec3 below = mix(uBelow[0], uBelow[1], step(.5, fract((g.x + g.y) * .5)));
    ink = mix(ink, below, hole); shade *= mix(1., mix(.30, 1., smoothstep(.0, .95, deep)), hole); ink = mix(ink, vec3(.98, .94, .84), (1. - smoothstep(.0, .09, -gate)) * hole);
  }
  // Where each stand lies, the way from its tab, and its shade: the ray to the lamp runs through a box as high as it stands now.
  float lamp = 1., open = 1.;
  for (int i = 0; i < 4; i++) {
    vec2 to = p - uStand[i].xy, face = uStand[i].zw; if (dot(to, to) > 64.) continue;
    vec2 q = vec2(to.x * face.y - to.y * face.x, dot(to, face)); float k = uUp[i], foot = box(q - vec2(0., -1.45), vec2(2.86, 2.02));
    // A mat of cream card with a printed frame shows the place where it lies. It is there in both states.
    float mat = (1. - smoothstep(-px, px, foot)); shade *= 1. - .36 * (1. - mat) * (1. - smoothstep(-.05, .22, box(q - vec2(0., -1.45) + vec2(lampWay.x * face.y - lampWay.y * face.x, dot(lampWay, face)) * .14, vec2(2.86, 2.02))));
    ink = mix(ink, mix(vec3(.88, .78, .58), vec3(.93, .62, .14), (1. - smoothstep(.05, .05 + px, abs(foot + .22)))), mat);
    float way = seg(p, uTab[i].xy, uStand[i].xy + face * .5) - .16; ink = mix(ink, vec3(.93, .62, .14), (1. - smoothstep(-px, px, way)) * smoothstep(-px, px, foot));
    vec3 key = vec3(uKey.x * face.y - uKey.z * face.x, uKey.y, dot(uKey.xz, face)); float a = (.5 - q.y) / key.z, b = (-.5 - q.y) / key.z, t0 = max(min(a, b), 0.), t1 = max(a, b), high = 3. * k;
    if (t1 > 0.) { float h = t0 * key.y, soft = .05 + t0 * .11; lamp = min(lamp, 1. - (1. - smoothstep(high - soft, high + soft, h)) * (1. - smoothstep(2.7 - soft, 2.7 + soft, abs(q.x + key.x * (t0 + min(t1, high / key.y)) * .5))) * smoothstep(.0, .5, k)); }
    open = min(open, mix(1., .42 + .58 * smoothstep(-.1, 2.2, box(q, vec2(2.7, .5))), k));
  }
  // Blue is the lamp light without the tall things. It counts in the long shade of each one that is in its slot.
  vec3 map = texture2D(uLight, p / (2. * uLightSize) + .5).rgb; float slot = 0.;
  for (int i = 0; i < 4; i++) { vec2 to = p - uTall[i]; float down_ = uDown[i]; if (down_ > 0.) slot = max(slot, down_ * step(-3., dot(to, -lampWay)) * (1. - smoothstep(3.6, 4.4, abs(to.x * lampWay.y - to.y * lampWay.x)))); }
  vec2 baked = mix(vec2(1.), vec2(mix(map.r, map.b, slot), map.g), smoothstep(.25, .95, uOpen)); lamp = min(lamp, baked.x); open = min(open, baked.y);
  // Both pages bend down into the fold. A thread holds them together at its bottom.
  float down = sink(p.x) * 1.25 + .10 * exp(-abs(p.x) * .4); vec3 n = normalize(vec3(tilt.x - sign(p.x) * down, 1., tilt.y)); open *= 1. - .72 * exp(-abs(p.x) * 1.5); lamp *= mix(1., smoothstep(-.1, 1.1, p.x * sign(-lampWay.x)), exp(-abs(p.x) * .9) * .85);
  shade *= mix(.45, 1., smoothstep(.02, .07 + px, abs(p.x))); float stitch = (1. - smoothstep(.045, .045 + px, abs(p.x))) * mix(step(.4, fract(p.y * .30)), .6, smoothstep(9., 24., far)); ink = mix(ink, vec3(.98, .95, .88), stitch); shade = mix(shade, 1.5, stitch);
  vec3 albedo = ink * (1. + (f.b - .5) * .30 * (.35 + .65 * near) + pulp * .22) + (f.a - .5) * .04 * near;
  vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  albedo *= mix(vec3(1., .92, .84), vec3(1.), open);
  float dark = mix(1., uDusk, smoothstep(17., 31., r));
  #ifdef FLOOD
    // Each is a round sheet of light with a soft cut. Where both lie on each other it is brightest.
    vec2 pool = 1. - smoothstep(vec2(6.9), vec2(7.7), vec2(length((p - vec2(-7.4, 1.)) * vec2(1., 1.12)), length((p - vec2(7.4, 1.)) * vec2(1., 1.12)))); float bright = max(pool.x, pool.y) + .22 * pool.x * pool.y;
    lamp *= .24 + 1.06 * bright; open *= .58 + .42 * min(bright, 1.);
  #endif
  lamp *= dark; open *= mix(.6, 1., dark);
  vec3 light = uKeyColor * max((dot(n, uKey) + .06) / 1.06, 0.) * lamp + (uFillUp * open + uFront * max(dot(n, front) * .75 + .25, 0.) * (.35 + .65 * open)) * mix(.52, 1., lamp);
  gl_FragColor = vec4(shadeFinish(albedo * light * shade, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type Pages = { mesh: Mesh; /** How far each stand is up. */ up: { value: Float32Array }; /** x, z of the middle of the flap, and how open it is. */ gate: Vector3; dispose(): void };
export function createPages(shared: Shared, mood: PageMood, dusk: number, light: Texture, size: [number, number], stands: readonly Stand[], tall: readonly Vector2[], gate: [number, number], fine: boolean): Pages {
  const [w, d] = PAGE, g = new BufferGeometry(), at = new Vector3(gate[0], gate[1], 0), up = { value: new Float32Array(stands.length) };
  const columns = [w, 12, 7, 4.6, 3.2, 2.3, 1.7, 1.2, 0.8, 0.5, 0.25], across = [...columns.map((x) => -x), 0, ...[...columns].reverse()], n = across.length;
  g.setAttribute("position", new BufferAttribute(new Float32Array([-d, d].flatMap((z) => across.flatMap((x) => [x, 0, z]))), 3)); g.setIndex(across.slice(1).flatMap((_, i) => [i, i + n, i + n + 1, i, i + n + 1, i + 1]));
  const tabs = stands.map(({ x, z, tab }) => { const l = Math.hypot(tab.x - x, tab.z - z); return new Vector4(tab.x, tab.z, (tab.x - x) / l, (tab.z - z) / l); });
  const m = new ShaderMaterial({ name: "pages", vertexShader: VERTEX, fragmentShader: FRAGMENT, defines: { ...(fine && { FINE: 1 }), ...(mood.flood && { FLOOD: 1 }) }, uniforms: { ...look, uFibre: shared.uFibre, uOpen: shared.uOpen, uDown: shared.uDown, uTall: { value: tall }, uLight: { value: light }, uLightSize: { value: size }, uPaper: { value: mood.paper }, uMown: { value: mood.mown.flat() }, uLine: { value: mood.line }, uBelow: { value: mood.below.flat() }, uDusk: { value: dusk }, uGate: { value: at }, uUp: up, uStand: { value: stands.map((s) => new Vector4(s.x, s.z, s.fx, s.fz)) }, uTab: { value: tabs } } });
  const mesh = new Mesh(g, m); mesh.name = "pages"; mesh.frustumCulled = false; return { mesh, up, gate: at, dispose() { g.dispose(); m.dispose(); } };
}
