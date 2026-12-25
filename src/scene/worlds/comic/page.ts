/**
 * The ground: one printed page. Nine panels with a mood each, paper lanes between them, and the marks of the doors.
 * What is drawn comes from art/world/comic.py. Colors, dots, the badly placed second plate and the shades of the doors are made here.
 */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import type { Tier } from "../../../contract.ts";
import type { Moving } from "../../home/moving.ts";
import { SHADE, look } from "../../kit.ts";
import type { Look } from "./looks.ts";
import { PRINT, ink, type Prints } from "./print.ts";

const DOORS = 4;

const VERTEX = /* glsl */ `varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PRINT}
uniform sampler2D uPage, uPaper;
#ifdef NEON
uniform vec3 uNeon[9];
#endif
uniform vec3 uMain[9], uSecond[9], uDeep[9], uInk, uWhite, uYellow, uArrow; uniform vec4 uDoor[${DOORS}], uLeaf[${DOORS}]; varying vec3 vW;
void main() {
  vec2 p = vW.xz, shift = vec2(.10, .07); vec4 t = texture2D(uPage, p / 50. + .5);
  #ifdef FINE
  float second = texture2D(uPage, (p - shift) / 50. + .5).g, hair = texture2D(uPaper, p * .42).r - .5;
  #else
  float second = t.g, hair = 0.;
  #endif
  // The panel under this place. The plate of its main ink sits a little beside the black line, as on cheap paper.
  int row = p.y < -4. ? 0 : p.y < 5. ? 1 : 2; float split = row == 0 ? 9.8 : row == 1 ? 11. : 5.4; int column = p.x < -split ? 0 : p.x < split ? 1 : 2, i = row * 3 + column;
  vec2 q = p - shift, up = row == 0 ? vec2(-23.6, -5.2) : row == 1 ? vec2(-2.8, 3.8) : vec2(6.2, 23.6), wide = column == 0 ? vec2(-23.6, -split - 1.2) : column == 1 ? vec2(1.2 - split, split - 1.2) : vec2(split + 1.2, 23.6);
  float in_ = edgeOf(min(min(q.x - wide.x, wide.y - q.x), min(q.y - up.x, up.y - q.y)));
  float far = length(p * vec2(1., .96)), out_ = max(abs(p.x), abs(p.y)) + .18 * sin(p.x * .21 + 1.) * sin(p.y * .17);
  // The lamp lights the town. Toward the edge of the page the dots get heavy.
  float night = smoothstep(21., 33., far) * .85;
  vec3 paper = uWhite * (1. + hair * .16);
  vec3 col = mix(paper, uMain[i], in_ * (.97 + hair * .10));
  float tone = t.b * in_; col = mix(col, uDeep[i], dots(p, .30, tone));
  col = mix(col, uSecond[i] * (1. - .20 * dots(p + .1, .30, tone * .8)), edgeOf((second - .5) * .24) * in_);
  col = mix(col, uDeep[i], edgeOf((t.a - .5) * .24) * in_);
  // The page ends, and other pages lie below it.
  float under = max(0., out_ - 26.6) / .62, step_ = fract(under), sheet = step(26.6, out_);
  tone = max(night, sheet * (1. - smoothstep(.0, .75, step_)) * .75); col = mix(col, uDeep[0] * .55, dots(p, .36, tone));
  float black = max(edgeOf((t.r - .5) * .24), sheet * (1. - edgeOf((step_ - .10) * .62)) * (1. - step(6., under)));

  #ifdef OLD
  // Old paper: brown toward the edge, cloudy, and the round stain of a cup.
  float cloud = texture2D(uPaper, p * .013).r + texture2D(uPaper, p * .031 + .3).r - 1., brown = clamp(smoothstep(13., 27., out_ + cloud * 9.) * .75 + max(0., cloud) * .5, 0., 1.), cup = abs(distance(p, vec2(10.6, 10.4)) - 3.3 - cloud * .5);
  col *= mix(vec3(1.), vec3(.72, .47, .24), brown); col *= mix(vec3(1.), vec3(.66, .47, .28), (1. - smoothstep(.10, .34 + cloud * .3, cup)) * .75);
  #endif
  float glow = 0.;
  for (int d = 0; d < ${DOORS}; d++) {
    vec2 to = p - uDoor[d].xy; float width = uDoor[d].z, side = uDoor[d].w, r = length(to); if (r > width + 6.) continue;
    // Where the leaf stands when it shuts the lane: stripes when it does, arrows through the gap when it does not.
    float along = -to.x * side, across = to.y, shut = clamp(uLeaf[d].z, 0., 1.), strip = edgeOf(min(min(along - .25, width - along), .95 - abs(across)));
    float bar = edgeOf((abs(fract((along + across) * .62) - .5) - .25) * 1.5); vec3 warn = mix(uYellow, uInk, bar);
    float arrow = abs(fract((across + abs(fract(along / (width / 3.)) - .5) * 1.1) * 1.15 + .2) - .5), go = edgeOf(arrow - .30) * strip * edgeOf(.36 - abs(fract(along / (width / 3.)) - .5));
    col = mix(col, uArrow, min(1., go * 1.3) * (1. - shut)); col = mix(col, warn, strip * shut);
    // The way of its tip: a dashed quarter circle. It runs when a kick would flip it now.
    float turn = atan(-across, along), quarter = edgeOf(min(along - .3, -across - .1)), ready = uLeaf[d].w, run = turn * width * 1.1 - uTime * ready * (shut > .5 ? -5. : 5.);
    float dash = edgeOf(.055 + .11 * ready - abs(r - width)) * edgeOf(.30 - abs(fract(run) - .5)) * quarter; black = max(black * (1. - dash * ready), dash * (1. - ready)); glow = max(glow, dash * ready);
    glow = max(glow, ready * quarter * edgeOf(width - r) * (.12 + .88 * dots(p, .42, .30 + .14 * sin(uTime * 9.))));
    // The shade of the leaf: a slanted field between its foot and the shade of its upper edge.
    vec2 a = uLeaf[d].xy, w = -uKey.xz / uKey.y * 2.75; float area = a.x * w.y - a.y * w.x, s = (to.x * w.y - to.y * w.x) / area, l = (a.x * to.y - a.y * to.x) / area;
    float thin = abs(area) / length(w), field = min(min(s + .2, width - s) * abs(area) / length(w), min(l + .06, 1. - l) * abs(area));
    float shade_ = edgeOf(field) * step(.05, abs(area)); black = max(black, shade_ * (1. - dots(p, .30, .75 * smoothstep(.62, 1., l))));
  }
  col = mix(col, uInk * (1. + hair * .5), black);
  #ifdef NEON
  // A tube of light runs outside along every edge of the black ink. The drawing holds distances there. Inside they are not true: a shade is made of many small pieces.
  float tube = abs((t.r - .5) * .24 + .035); col += uNeon[i] * ((1. - edgeOf(tube - .03)) * .9 + pow(max(0., 1. - tube / .085), 2.) * .22) * (1. - black) * (1. - night) * step(out_, 26.);
  #endif
  col = mix(col, uYellow, glow);
  // The lamp in the jail spills over its threshold.
  col += col * spotLight(vW, vec3(0., 1., 0.)) * .35;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createPage(prints: Prints, { panels, paper, black, inks, neon, arrow, old }: Look, doors: Moving[], tier: Tier) {
  const reach = 46, g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-reach, 0, -reach, -reach, 0, reach, reach, 0, reach, reach, 0, -reach]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  /** xy the hinge, z how long the leaf is, w the side it stands on: -1 left. */
  const hinges = doors.map(({ spec: p }) => new Vector4(p.pos[0], p.pos[2], p.solid!.w, Math.sign(p.pos[0]))), /** xy where the leaf points, z `k`, w `ready`. */ leaves = doors.map(() => new Vector4());
  const uniforms = { ...look, uPage: { value: prints.page }, uPaper: { value: prints.paper }, uMain: { value: panels.map((x) => ink(x[0])) }, uSecond: { value: panels.map((x) => ink(x[1])) }, uDeep: { value: panels.map((x) => ink(x[2])) }, uInk: { value: ink(black) }, uWhite: { value: ink(paper) }, uYellow: { value: ink(inks[3]) }, uArrow: { value: ink(arrow ?? inks[5]) }, ...(neon && { uNeon: { value: neon.map(ink) } }), uDoor: { value: hinges }, uLeaf: { value: leaves } };
  const m = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, defines: { ...(tier !== "low" && { FINE: 1 }), ...(neon && { NEON: 1 }), ...(old && { OLD: 1 }) } }), mesh = new Mesh(g, m), way = new Vector3(); mesh.name = "ground"; mesh.frustumCulled = false;
  return {
    mesh,
    frame() { doors.forEach((d, i) => { way.setFromMatrixColumn(d.at, 0); leaves[i].set(way.x, way.z, d.k, d.ready); }); },
    dispose() { g.dispose(); m.dispose(); },
  };
}
