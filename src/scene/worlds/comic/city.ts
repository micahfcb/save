/** Round 2: the city behind the page. Towers cut out of dark paper with lit windows, and signs of neon tubes. One draw call. */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";
import type { Extra } from "./looks.ts";
import { PRINT, ink, type Prints } from "./print.ts";

/** The signs, as places in the picture comic-things: left, top, width and height, in parts of it. `line`: 0 is drawn as black there, 1 as the second color. */
const SIGNS = [{ at: [0.685, 0.535, 0.145, 0.235], line: 1 }, { at: [0.335, 0.555, 0.12, 0.205], line: 0 }, { at: [0.505, 0.55, 0.13, 0.195], line: 0 }];
const TUBES = ["#ff5fc0", "#3df0d8", "#ffd23a", "#5ac8ff"];
/** Heading, distance, width, height, sign (-1 none), tube color. Those beside the jail are seen most. */
const TOWERS: [number, number, number, number, number, number][] = [
  [-62, 33, 8, 13, 2, 1], [-47, 35, 7, 9.5, -1, 0], [-36, 33, 8.5, 15, 0, 0], [-23, 36, 7, 10, -1, 3], [-13.5, 38, 6.5, 14, -1, 1], [13.5, 38, 6.5, 12.5, -1, 0], [23, 35, 7.5, 9, -1, 1], [35, 33, 8.5, 14.5, 1, 1], [49, 35, 7.5, 10, -1, 3], [63, 33, 8, 12.5, 0, 2],
  [80, 34, 8.5, 9, -1, 0], [97, 33, 8, 14, 2, 0], [116, 35, 8.5, 10, -1, 1], [134, 33, 8, 13, 1, 3], [152, 35, 8.5, 9, -1, 0], [170, 33, 8, 12, 0, 1], [-170, 35, 8, 10, -1, 3], [-152, 33, 8.5, 13.5, 2, 0], [-133, 35, 8, 9.5, -1, 1], [-115, 33, 8.5, 12, 1, 2], [-97, 35, 8, 9, -1, 0], [-79, 34, 8, 11, -1, 3],
];
const DEEP = 3.5, WIDE_SIGN = 4.6;

const VERTEX = /* glsl */ `attribute vec4 aFace; attribute vec4 aSign; varying vec3 vW; varying vec4 vFace, vSign; void main() { vW = position; vFace = aFace; vSign = aSign; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PRINT}
uniform sampler2D uThings; uniform vec3 uTube[4], uWall, uSide, uInk, uWarm, uCool; varying vec3 vW; varying vec4 vFace, vSign;
void main() {
  // vSign.x: how calm this tower is. Those beside the jail are, so that the letters and the sign win.
  // vFace: place on the wall in meters, its width and height. A width below 0 is a side wall.
  vec2 p = vFace.xy, size = abs(vFace.zw); float number = floor(vSign.w), side = step(vFace.z, 0.); vec3 tube = uTube[int(mod(number, 4.))], col;
  if (vSign.z < .5) {
    col = mix(uWall, uSide, side); col = mix(col, uInk, dots(p, .5, .25 + .55 * smoothstep(size.y * .75, 0., p.y)));
    vec2 cell = vec2(1.15, 1.45), at = (p - vec2(mod(size.x, cell.x) * .5, .4)) / cell, id = floor(at), in_ = (abs(fract(at) - .5) - vec2(.26, .28)) * cell; float h = fract(sin(dot(id, vec2(12.99, 78.23)) + number * 3.7) * 4375.5);
    float inner = step(.5, p.x) * step(p.x, size.x - .5) * step(p.y, size.y - 1.); float window_ = edgeOf(-max(in_.x, in_.y)) * inner;
    col = mix(col, mix(uInk, h > .80 ? uCool : uWarm, step(.60 + .24 * vSign.x, h) * (.55 + .35 * h) * (1. - .45 * vSign.x)), window_);
    float edge = min(min(p.x, size.x - p.x), size.y - p.y); col = mix(col, uInk, 1. - edgeOf(edge - .22)); col = mix(col, tube, (1. - edgeOf(abs(size.y - p.y - .42) - .09)) * step(.4, p.x) * step(p.x, size.x - .4) * (1. - side) * (1. - .6 * vSign.x));
  } else {
    // A sign: the edge of a drawn shape is the tube. The drawing holds distances, so its light falls off softly.
    vec4 t = texture2D(uThings, p); float d = abs((vSign.z > 1.5 ? t.g : t.r) - .5); d = min(d, abs(t.g - .5)); float core = 1. - smoothstep(.10, .10 + fwidth(d) * 1.5, d), halo = 1. - smoothstep(.0, .46, d);
    if (halo < .02) discard; col = tube * core * 1.5 + uInk; if (core < .5 && shadeGrain(gl_FragCoord.xy) > halo * .55) discard; if (core < .5) col = tube * .55; col *= 1. - .5 * vSign.x;
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createCity(prints: Prints): Extra {
  let calm = 0; const position: number[] = [], face: number[] = [], sign: number[] = [], index: number[] = [];
  /** A quad from its lower left corner to the right and up. */
  const quad = (o: number[], r: number[], u: number[], uv: number[][], size: [number, number], more: [number, number]) => {
    const n = position.length / 3; [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([a, b], i) => { position.push(o[0] + r[0] * a + u[0] * b, o[1] + r[1] * a + u[1] * b, o[2] + r[2] * a + u[2] * b); face.push(uv[i][0], uv[i][1], ...size); sign.push(calm, 0, ...more); }); index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  TOWERS.forEach(([turn, far, w, h, s, tube], i) => {
    calm = Math.abs(turn) < 30 ? 1 : Math.abs(turn) < 50 ? 0.5 : 0; const a = turn * Math.PI / 180, x = Math.sin(a) * far, z = -Math.cos(a) * far, rx = Math.cos(a), rz = Math.sin(a), bx = Math.sin(a) * DEEP, bz = -Math.cos(a) * DEEP, number = (i % 7) * 4 + tube + 0.5;
    const flat = (l: number) => [[0, 0], [l, 0], [l, h], [0, h]];
    quad([x - rx * w / 2, 0, z - rz * w / 2], [rx * w, 0, rz * w], [0, h, 0], flat(w), [w, h], [0, number]);
    quad([x - rx * w / 2 + bx, 0, z - rz * w / 2 + bz], [-bx, 0, -bz], [0, h, 0], flat(DEEP), [-DEEP, h], [0, number]);
    quad([x + rx * w / 2, 0, z + rz * w / 2], [bx, 0, bz], [0, h, 0], flat(DEEP), [-DEEP, h], [0, number]);
    if (s < 0) return; const { at: [u, v, uw, vh], line } = SIGNS[s], k = WIDE_SIGN, tall = k * (vh * 1280) / (uw * 2048), ox = x - rx * k / 2 - Math.sin(a) * 0.5, oz = z - rz * k / 2 + Math.cos(a) * 0.5, y = Math.min(h - tall - 0.3, 5.4);
    quad([ox, y, oz], [rx * k, 0, rz * k], [0, tall, 0], [[u, v + vh], [u + uw, v + vh], [u + uw, v], [u, v]], [1, 1], [1 + line, tube + 0.5]);
  });
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3)); g.setAttribute("aFace", new BufferAttribute(new Float32Array(face), 4)); g.setAttribute("aSign", new BufferAttribute(new Float32Array(sign), 4)); g.setIndex(index);
  const m = new ShaderMaterial({ name: "city", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2, uniforms: { ...look, uThings: { value: prints.things }, uTube: { value: TUBES.map(ink) }, uWall: { value: ink("#2b2468") }, uSide: { value: ink("#1b1748") }, uInk: { value: ink("#0d0a1c") }, uWarm: { value: ink("#ffcf5a") }, uCool: { value: ink("#6fe0ff") } } });
  const root = new Mesh(g, m); root.name = "city"; root.frustumCulled = false; return { root, dispose() { g.dispose(); m.dispose(); } };
}
