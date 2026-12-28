/** The walls and the ceiling of the hall. Real walls, so that they move past when one runs. Through the doors one sees the town in the evening, which is infinitely far away. */
import { DoubleSide, LatheGeometry, Mesh, ShaderMaterial, Vector2 } from "three";
import { SHADE, look } from "../../kit.ts";
import { HALL, HALL_GLSL } from "./hall.ts";

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL_GLSL}
varying vec3 vW;
/** The town: a street, houses with lit windows, hills behind them. */
vec3 townAt(vec3 d) {
  float a = atan(d.x, -d.z), h = d.y / max(length(d.xz), .1); vec3 c = duskAt(d);
  // Small clouds with light below.
  float cloud = smoothstep(.55, .80, hallNoise(vec2(a * 7., h * 26. + 3.))) * smoothstep(.10, .2, h) * (1. - smoothstep(.32, .5, h)); c = mix(c, vec3(1.35, .60, .50), cloud * .55);
  float hill = .055 + .035 * sin(a * 5.) + .02 * sin(a * 13. + 1.); c = mix(c, vec3(.42, .20, .36), 1. - smoothstep(-.004, .004, h - hill));
  float n = a * 17., id = floor(n), f = fract(n), tall = .05 + .115 * hallHash(vec2(id, 3.)), roof = tall + (hallHash(vec2(id, 8.)) > .4 ? .035 * (1. - abs(f - .5) * 2.) : 0.), px = fwidth(h) * 1.2 + 1e-4; float house = (1. - smoothstep(-px, px, h - roof)) * step(.03, f);
  vec3 paint = mix(vec3(.20, .10, .22), vec3(.34, .15, .22), hallHash(vec2(id, 5.))); vec2 g = vec2(f * 4., h / .026), w = abs(fract(g) - .5); float lit = step(.45, hallHash(floor(g) + id * 7.)) * step(w.x, .26) * step(w.y, .28) * step(h, tall - .012) * step(.012, h); paint = mix(paint, vec3(1.5, .95, .42), lit * .85); c = mix(c, paint, house);
  // The street before the door: pale stones, a kerb, dark tar with a dashed line, grass, and the last light on all of it.
  if (d.y < 0.) {
    vec2 g = (cameraPosition + d * (cameraPosition.y / max(-d.y, 1e-3))).xz; float r = length(g), pr = fwidth(r) + 1e-3, away = smoothstep(34., 110., r), b = atan(g.x, -g.y); vec2 t = abs(fract(g / 2.2) - .5); vec3 stone = vec3(.52, .32, .30) * (1. - .25 * smoothstep(.47, .485, max(t.x, t.y)) * (1. - smoothstep(.05, .2, pr))), road = vec3(.17, .115, .17);
    vec3 way = mix(stone, vec3(.72, .52, .44), smoothstep(41., 41. + pr, r)); way = mix(way, road, smoothstep(41.8, 41.8 + pr, r)); way = mix(way, vec3(.95, .74, .46), (1. - smoothstep(.16, .16 + pr, abs(r - 47.))) * step(.45, fract(b * 22.))); way = mix(way, vec3(.72, .52, .44), smoothstep(52., 52. + pr, r)); way = mix(way, vec3(.24, .22, .17), smoothstep(53.5, 53.5 + pr, r));
    float sun = max(dot(normalize(g), normalize(uKey.xz)), 0.); way *= .75 + .8 * sun * sun; return mix(way, vec3(.42, .20, .30), away * .9);
  }
  return c;
}
/** Bricks: x a face, y a joint. They get smooth far away. */
vec3 bricksAt(vec2 q) { vec2 b = q / vec2(.92, .36); b.x += .5 * mod(floor(b.y), 2.); vec2 f = abs(fract(b) - .5) * vec2(.92, .36), px = fwidth(q) * 1.2 + 1e-4; float far = smoothstep(.10, .26, px.y), joint = max(smoothstep(.43 - px.x, .445, f.x), smoothstep(.148 - px.y, .165, f.y)) * (1. - far), s = hallHash(floor(b)); return mix(mix(vec3(.36, .115, .085), vec3(.52, .20, .13), mix(s, .5, far)), vec3(.62, .50, .44), joint * .55); }
void main() {
  // From behind a wall one looks through it.
  if (dot(vW.xz, vW.xz - cameraPosition.xz) < 0.) discard;
  vec3 v = normalize(vW - cameraPosition), c; float light = .55;
  if (vW.y > ${(HALL.high - 0.004).toFixed(3)}) {
    // Wooden boards, beams that meet in the middle, and round lamps of milk glass.
    vec2 g = mod(vW.xz, 9.) - 4.5; float a = atan(vW.x, vW.z), beam = abs(sin(a * 5.)) * length(vW.xz), board = hallNoise(vec2(vW.x * 3., vW.z * .3)); c = mix(vec3(.20, .11, .085), vec3(.27, .15, .10), board) * .62; c = mix(c, vec3(.55, .43, .36) * .55, 1. - smoothstep(1.4, 1.5, beam)); float r = length(g); c = mix(c, vec3(.72, .50, .20) * .8, 1. - smoothstep(1.25, 1.32, r)); c = mix(c, vec3(2.1, 1.65, 1.05), 1. - smoothstep(1.02, 1.1, r)); c += vec3(.55, .34, .16) * exp(-r * .55);
  } else {
    vec2 bay = bayAt(vW.xz); float u = bay.y, y = vW.y, out_ = archAt(u, y), door = step(.5, mod(bay.x, 2.)), px = fwidth(u) + fwidth(y), side = abs(u);
    c = bricksAt(vec2(u + bay.x * 3.3, y)) * (.72 - .30 * smoothstep(1., 12., y));
    // Cream tiles below, with a dark green line.
    vec2 t = abs(fract(vec2(u, y) / .6) - .5) * .6; float low = 1. - smoothstep(2.4 - px, 2.4 + px, y); vec3 tile = vec3(.62, .55, .44) * (1. - .22 * smoothstep(.275 - px, .29, max(t.x, t.y)) * (1. - smoothstep(.1, .3, px))); tile = mix(tile, vec3(.035, .17, .17), step(2.1, y)); c = mix(c, tile * .62, low);
    if (door > .5) {
      float frame = 1. - smoothstep(.75 - px, .75 + px, out_); vec3 stone = vec3(.80, .70, .60) * (.55 + .12 * step(.5, fract((y < 6.6 ? y : atan(u, y - 6.6) * 5.4) * .55))); c = mix(c, stone, frame);
      float key = (1. - smoothstep(.55 - px, .55 + px, abs(u) - .12 * (y - 11.))) * step(11.7, y) * step(y, 13.3); c = mix(c, vec3(.95, .80, .52) * .8, key);
      if (out_ < px) {
        // The leaves of the door are folded back to both sides: red wood with panes.
        float leaf = smoothstep(4.45 - px, 4.45 + px, side) * step(y, 11.); vec3 sky = townAt(v); vec2 pane = vec2(fract((side - 4.45) / .95), fract(y / 1.65)); float glass = step(.16, pane.x) * step(pane.x, .84) * step(.12, pane.y) * step(pane.y, .88) * step(3.2, y); vec3 red = mix(vec3(.50, .045, .035) * .55, sky * .62, glass); 
        // Tiny panes in the round part above.
        vec2 arc = vec2(u, y - 6.6); float fan = step(7.6, y) * max(1. - smoothstep(.05, .05 + px, abs(sin(atan(arc.x, arc.y) * 3.)) * length(arc) * .33), 1. - smoothstep(.09, .09 + px, abs(y - 7.7))); vec3 seen = mix(sky, red, leaf); seen = mix(seen, vec3(.42, .04, .035) * .6, fan); c = mix(c, seen, 1. - smoothstep(-px, px, out_));
      }
    } else {
      // A window high up, a brass rail with coats and helmets below.
      vec2 w = vec2(u, y - 8.6); float win = max(abs(w.x) - 2.3, w.y < 1.4 ? -w.y - 2.2 : length(vec2(w.x, w.y - 1.4)) - 2.3); c = mix(c, vec3(.80, .70, .60) * .55, 1. - smoothstep(.34 - px, .34 + px, win)); if (win < px) { float bars = min(abs(abs(w.x) - .78), abs(fract(w.y / 1.3) - .5) * 1.3); vec3 sky = townAt(normalize(v + vec3(0., .12, 0.))); c = mix(c, mix(vec3(.62, .55, .46) * .5, sky * .85, smoothstep(.05, .05 + px, bars)), 1. - smoothstep(-px, px, win)); }
      float n = u / 1.5, id = floor(n), f = (fract(n) - .5) * 1.5, there = step(side, 6.); vec2 q = vec2(f, y - 4.3); float rail = (1. - smoothstep(.06, .06 + px, abs(y - 4.95))) * step(side, 6.3); c = mix(c, vec3(.85, .58, .20) * .8, rail);
      float coat = max(abs(q.x) - (.26 - .22 * (y - 3.6) * .3), max(y - 4.8, 2.75 - y)), helm = length((q - vec2(0., 1.0)) * vec2(1., 1.25)) - .36; vec3 yellow = vec3(.86, .60, .11) * (.55 + .12 * sin(u * 21.)); yellow = mix(yellow, vec3(.85, .85, .80) * .8, step(abs(y - 3.3), .09)); c = mix(c, yellow, (1. - smoothstep(-px, px, coat)) * there); c = mix(c, hallHash(vec2(id, 2.)) > .5 ? vec3(.62, .05, .04) : vec3(.85, .60, .10), (1. - smoothstep(-px, px, max(helm, 4.98 - y + .1))) * there);
    }
    // White pillars between the walls, and a brass line round the hall.
    float pillar = 1. - smoothstep(8.55 - px, 8.55 + px, side); float round_ = clamp((side - 9.74) / 1.19, -1., 1.); c = mix(vec3(.84, .75, .66) * (.38 + .34 * sqrt(max(0., 1. - round_ * round_))) * (1. - .16 * smoothstep(.3, .5, abs(fract(side * 2.8) - .5))), c, pillar); c = mix(c, vec3(.80, .55, .20) * .75, (1. - smoothstep(.10, .10 + px, abs(y - 13.7))) ); c *= 1. - .35 * smoothstep(12.5, 15.5, y);
    c *= .72 + .28 * smoothstep(0., .7, y);
  }
  gl_FragColor = vec4(shadeGrade(c), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createRoom(): { mesh: Mesh; dispose(): void } {
  const g = new LatheGeometry([new Vector2(HALL.r, 0), new Vector2(HALL.r, HALL.high), new Vector2(0.01, HALL.high)], 60), m = new ShaderMaterial({ name: "hall", side: DoubleSide, uniforms: { ...look }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
