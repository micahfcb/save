/** The floor is one large sheet of drawing paper that lies before the fridge. A child has drawn on it, and the boss draws his own pictures over it. Heroes smear his lines. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, Vector4, type Texture } from "three";
import type { Tier, WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { Pen, small, type P2 } from "../chalk/pen.ts";
import { DOOR, KEY } from "./light.ts";
import { Crayon, cat, cloud, flower, house, rainbow, sun } from "./pen.ts";
import { REACH } from "../../../sim/bosses/scribble-lines.ts";
import { COLS, ROWS } from "./pictures.ts";
import { WAX } from "./wax.ts";

/** Half the plan in meters, and half the sheet of paper. */
const HALF = 27, SHEET = 26.3;
/** Inside `FIGHT` everything is drawn with a light hand, so that dangers, crooks and the lines of the boss are easy to see. From `FULL` on the colors are strong. */
const FIGHT = 11, FULL = 16.5;
const outer = (x: number, z: number): number => { const k = Math.max(0, Math.min(1, (Math.hypot(x, z) - FIGHT) / (FULL - FIGHT))); return k * k * (3 - 2 * k); };

/** One drawing over the whole sheet. Its top is at the jail, so the player sees it upright. */
function draw(pen: Crayon): void {
  const { smooth } = Pen; pen.press = (x, z, fill) => { const calm = fill ? 0.72 : 0.6; return calm + (1 - calm) * outer(x, z); };
  // The sky is scribbled in wide patches with white between them, and the meadow below in short ones.
  for (const [x, z, w, h, turn] of [[-20, -8, 11, 13, -0.5], [-9, -14, 9, 10, -0.7], [9, -14, 9, 10, 0.6], [20, -10, 11, 14, 0.5], [0, -3.5, 13, 6, 0.12], [-11, -2.5, 7, 6, -0.4], [11.5, -2, 7, 6, 0.4], [-6, -24, 16, 4, 0.05], [12, -24, 14, 4, -0.05]] as const) pen.fill(Pen.circle(x, z, w * 0.55, h * 0.52, 18), "sky", 0.62, 0.66, turn, 1.15);
  for (const [x, z, w, h, turn, c] of [[-18, 13, 13, 9, 0.5, "leaf"], [18, 14, 13, 9, -0.5, "leaf"], [-8, 19, 12, 8, 0.2, "leaf"], [8, 20, 12, 8, -0.2, "leaf"], [0, 9.5, 13, 5, 0.1, "leaf"], [-9, 9, 8, 5, 0.6, "leaf"], [9, 9.5, 8, 5, -0.6, "leaf"], [-4, 14, 13, 6, -0.15, "leaf"], [7, 14.6, 10, 5, 0.12, "leaf"], [0, 18.6, 11, 5, 0.08, "leaf"], [0, 24, 24, 5, 0.03, "green"], [-23, 20, 6, 10, 1.2, "green"], [23, 20, 6, 10, -1.2, "green"]] as const) pen.fill(Pen.circle(x, z, w * 0.55, h * 0.55, 18), c, 0.6, 0.62, turn, 1.05);
  // The line between sky and meadow, and small things of the middle: clouds, a butterfly, curls of wind.
  pen.line(smooth([[-26, 6.8], [-17, 5.6], [-8, 6.6], [0, 5.8], [8, 6.7], [17, 5.7], [26, 7]]), "green", 0.34, 0.95, 2);
  cloud(pen, -5.6, -5.4, 2.1, 0.3, "blue"); cloud(pen, 6.2, -3.4, 1.7, 0.3, "blue"); cloud(pen, 0.4, 0.8, 1.3, 0.26, "sky"); pen.spiral(-7.4, 1.6, 1.3, 2.2, "lilac", 0.24).spiral(7.6, 2.4, 1.1, 2.2, "pink", 0.24, 2);
  for (const [x, z, c] of [[-3.4, 9.2, "pink"], [3.2, 10.6, "blue"], [-7.6, 10.8, "lilac"], [7.8, 9, "pink"], [0.2, 12.4, "lilac"], [-1.6, 16.4, "pink"], [4.6, 15.6, "lilac"], [-5.6, 15.2, "blue"]] as const) { for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; pen.line(Pen.circle(x + Math.cos(a) * 0.36, z + Math.sin(a) * 0.36, 0.2, 0.2, 8), c, 0.17, 0.95, 1); } pen.line([[x, z + 0.6], [x + 0.1, z + 1.3]], "green", 0.17); }
  // Everything large stands at the edge. The rainbow goes over the jail, and the sun sits in its corner.
  rainbow(pen, 0, -11.6, 11.6, 0.82, 1.02); sun(pen, -18.8, -18.6, 3.1, 0.46, 17);
  house(pen, -16.4, 8.4, 6.6, 0.36, "rose", "blue"); flower(pen, -21.6, 9.6, 1.6, 8.4, 0.34, "pink"); flower(pen, -12.1, 9.8, 1.15, 5.2, 0.3, "lilac"); cat(pen, 17, 8.6, 6.6, 0.38); flower(pen, 22.6, 9.2, 1.5, 9.4, 0.34, "blue"); cloud(pen, 18.6, -17.6, 2.7, 0.38, "blue"); cloud(pen, -13.2, -20.4, 1.8, 0.34, "blue"); cloud(pen, 22, -9, 1.8, 0.34, "blue");
  for (const [x, z, r, h, c] of [[-20, 21.5, 1.4, 4.6, "blue"], [-13.4, 23, 1.6, 5.4, "pink"], [13.6, 23.2, 1.6, 5.2, "lilac"], [20.4, 21.8, 1.5, 5, "pink"], [6.6, 24.2, 1.2, 3.4, "blue"], [-6.4, 24.4, 1.2, 3.6, "lilac"]] as const) flower(pen, x, z, r, h, 0.32, c);
}
/** The long soft shadows of everything that stands on the sheet, in gray. */
function shine(g: CanvasRenderingContext2D, spec: WorldSpec): void {
  const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1], fill = (p: readonly P2[]) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); }; g.fillStyle = "#fff"; g.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); g.fillStyle = g.strokeStyle = "#000"; g.lineCap = "round";
  for (const s of spec.solids) { const h = s.h * 0.92, [dx, dz] = [kx * h, kz * h], [x, , z] = s.pos; if (s.shape.kind === "round") { g.lineWidth = s.shape.r * 1.8; g.beginPath(); g.moveTo(x, z); g.lineTo(x + dx, z + dz); g.stroke(); continue; } const c = Math.cos(s.turn), n = Math.sin(s.turn), w = s.shape.w / 2, d = s.shape.d / 2, foot = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]): P2 => [x + a * c - b * n, z + a * n + b * c]); for (let k = 0; k <= 8; k++) fill(foot.map(([a, b]): P2 => [a + dx * k / 8, b + dz * k / 8])); }
  const j = spec.jail; for (let k = 0; k <= 12; k++) { const h = j.h * k / 12; g.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); }
  // The fence of crayons.
  g.lineWidth = 1.1; g.beginPath(); g.arc(kx * 0.5, kz * 0.5, 23, 0, 7); g.stroke();
}
/** rgb: the drawing (see WAX). a: how much of the lamp arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = () => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#fff"; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; };
  const a = sheet(), b = sheet(); draw(new Crayon(a, 3)); shine(b, spec); b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(small(b.canvas, side / 128), 0, 0, side, side);
  const data = new Uint8Array(a.getImageData(0, 0, side, side).data.buffer), light = b.getImageData(0, 0, side, side).data; for (let i = 0; i < data.length; i += 4) data[i + 3] = light[i];
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

/** At most this many pictures of the boss lie on the floor at once, and this many places can be rubbed. */
export const AT_ONCE = 2, RUBS = 64;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${WAX}
/** Meters per pixel from which the grain of the paper is too small to draw. */
#ifdef PLAIN
#define GRAIN .026
#else
#define GRAIN .016
#endif
uniform sampler2D uPlan, uGrain, uDrawn;
/** The pictures of the boss: place, turn and size; then which one, how much is drawn, how strong it is. */
uniform vec4 uPicture[${AT_ONCE}], uPictureMore[${AT_ONCE}];
/** Rubbed places: where, how much, and which way the foot went. */
uniform vec4 uRub[${RUBS}]; uniform int uRubs; varying vec3 vW;
float hash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
/** What feet did to the wax. x: how much of the lines is gone, y: how thick the film is that stays, z: wax that was pushed along, w: crumbs. */
vec4 rubAt(vec2 p, float tooth) {
  vec4 all = vec4(0.); float ridge = 0., near = 0.;
  for (int j = 0; j < ${RUBS}; j++) {
    if (j >= uRubs) break; vec4 one = uRub[j]; vec2 to = p - one.xy; if (dot(to, to) > 10.) continue;
    // A path as wide as a hero, in the direction in which he ran. The wax piles up before his feet and at both sides, and trails off in streaks.
    vec2 dir = vec2(cos(one.w), sin(one.w)); float u = dot(to, dir), w = dot(to, vec2(-dir.y, dir.x)), d = length(vec2(u - clamp(u, -.75, .75), w)) + (tooth - .5) * .16, gone = one.z * (1. - smoothstep(.88, 1.02, d));
    float streak = noise(vec2(w * 7.5 + one.x * 3., u * .45 + one.y)), tail = one.z * (1. - smoothstep(.45, .95, abs(w))) * (1. - smoothstep(1.1, 2.9, u)) * step(.4, u) * smoothstep(.42, .72, streak);
    if (gone > all.x) { all.x = gone; all.y = streak; }
    ridge = max(ridge, max(one.z * smoothstep(-.9, .9, u + abs(w) * .3) * (1. - smoothstep(.05, .24, abs(d - 1.06))) * (.35 + .65 * streak), tail * .8)); near = max(near, one.z * (1. - smoothstep(1.2, 1.9, d)));
  }
  if (near > 0.) { vec2 cell = p / .36, id = floor(cell), at = vec2(hash(id + 3.1), hash(id + 7.7)) * .6 + .2; vec2 o = cell - id - at; float size = .07 + .12 * hash(id + 1.3), a = hash(id + 5.9) * 3.1, bent = length(vec2(dot(o, vec2(cos(a), sin(a))) * .55, dot(o, vec2(-sin(a), cos(a))) * 1.3)) + (tooth - .5) * .05; all.w = step(.5, hash(id)) * near * (1. - smoothstep(size - .03, size + .01, bent)); }
  all.z = ridge * (1. - all.x); return all;
}
void main() {
  vec2 p = vW.xz; vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.), col; float r = length(p), out_ = max(abs(p.x), abs(p.y)) - ${SHEET.toFixed(1)}; vec4 plan = texture2D(uPlan, p / ${(HALF * 2).toFixed(1)} + .5);
  float pool = mix(.40, 1.06, 1. - smoothstep(6., 31., length(p - vec2(4., 2.))));
  if (out_ < 0.) {
    float far = smoothstep(.25, 1.1, length(fwidth(p)) / GRAIN); vec4 wide = vec4(.5);
    #ifdef PLAIN
    // Worked out instead of looked up: slow tablets get two pictures per place on the floor, the drawing and the one of the boss.
    vec4 g = vec4(.5); g.r = clamp((noise(p * 31.) * .6 + noise(p * 67.) * .4 - .5) * 1.7 + .5, 0., 1.);
    #else
    vec4 g = texture2D(uGrain, p / TOOTH);
    #endif
    #ifdef FINE
    wide = texture2D(uGrain, p / 31. + .37);
    #endif
    float edge = smoothstep(-2.6, 0., out_);
    // The paper is not quite flat: it was folded once each way, and it lies in slow waves.
    vec2 fold = p - vec2(1.4, -1.8), crease = sign(fold) * (1. - smoothstep(0., .22, abs(fold))) * .10 + exp(-abs(fold) * .55) * sign(fold) * .035; n = normalize(vec3((g.r - .5) * .07 * (1. - far) + crease.x + (wide.g - .5) * .07, 1., (g.g - .5) * .05 * (1. - far) + crease.y + (wide.b - .5) * .03));
    vec4 wax = waxOn(plan.rgb, g.r, far); vec3 paper = vec3(.80, .765, .69) * (.965 + .05 * g.g + .05 * (wide.g - .5)), ink = vec3(.085, .045, .46);
    // The box is a little larger than a picture, because feet carry wax out of it. Where two pictures touch, only the nearer one shows, so that one look at the canvas is enough.
    vec2 q = vec2(9.); vec4 more = vec4(0.); mat2 turn = mat2(1.); float best = .62;
    for (int i = 0; i < ${AT_ONCE}; i++) { vec4 at = uPicture[i]; if (uPictureMore[i].z <= 0.) continue; float c = cos(at.z), s = sin(at.z); mat2 m = mat2(c, -s, s, c) / (at.w * ${(REACH * 2).toFixed(1)}); vec2 o = m * (p - at.xy); float d = max(abs(o.x), abs(o.y)); if (d < best) { best = d; q = o; more = uPictureMore[i]; turn = m; } }
    if (more.z > 0.) {
      vec2 grid = vec2(${(1 / COLS).toFixed(5)}, ${(1 / ROWS).toFixed(5)}), cell = vec2(mod(more.x, ${COLS.toFixed(1)}), floor(more.x / ${COLS.toFixed(1)})); vec3 line = textureGrad(uDrawn, (cell + .5 + q) * grid, turn * dFdx(p) * grid, turn * dFdy(p) * grid).rgb * step(best, .497);
      float there = (1. - smoothstep(more.y - .006, more.y + .002, line.g)) * more.z, soft = mix(.10, .5, far), laid = smoothstep(-soft, soft, line.r * 1.25 - g.r * .9 - .02) * smoothstep(.04, .2, line.r) * there; vec4 rub = uRubs > 0 ? rubAt(p, g.r) * more.z : vec4(0.);
      wax.a *= (1. - line.b * there * .92) * (1. - .75 * rub.x);
      float film = rub.x * (.20 + .34 * smoothstep(.35, .8, rub.y)), all = max(max(laid * (1. - rub.x), film), max(rub.z * .85, rub.w * .95)); wax = vec4(mix(wax.rgb, ink, all / max(max(wax.a, all), .01)), max(wax.a, all));
    }
    float dull = max(dot(reflect(-v, n), uKey), 0.); vec3 sun = uKeyColor * max(dot(n, uKey), 0.) * plan.a;
    // Wax has a soft shine, paper none.
    col = mix(paper, wax.rgb * .92, wax.a) * (uFillUp + uFront * .55 + sun + spotLight(vW, n)) * pool * (1. - .12 * edge) + wax.a * (pow(dull, 14.) * .16 * sun + .015 * uSkyLow);
  } else {
    // The kitchen floor: large dark tiles, polished, with the soft shine of the room in them.
    vec2 q = p / 7. + .5, f = abs(fract(q) - .5); vec4 g = vec4(.5);
    #ifndef PLAIN
    g = texture2D(uGrain, p / 11.);
    #endif
    float gap = smoothstep(.47, .485, max(f.x, f.y)) * (1. - smoothstep(.01, .06, max(fwidth(q.x), fwidth(q.y)))), one = fract(sin(dot(floor(q), vec2(12.99, 78.23))) * 437.5), edge = 1. - max(v.y, 0.); edge *= edge; edge *= edge;
    float near = smoothstep(0., 1.1, out_), under = smoothstep(${(DOOR - 0.5).toFixed(1)}, ${(DOOR + 3.5).toFixed(1)}, p.y);
    col = mix(vec3(.20, .105, .062) * (.75 + .4 * one) * (.8 + .4 * g.g), vec3(.05, .032, .025), gap) * (uFillUp + uFront * .5 + uKeyColor * .55) * pool * (.35 + .65 * near) * (.25 + .75 * under) + (1. - gap) * mix(uSkyLow, uSkyHigh, .4) * (.03 + .28 * edge) * (.3 + .7 * under);
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Floor = { mesh: Mesh; pictures: Vector4[]; more: Vector4[]; rubs: Vector4[]; /** How many of them count. */ many: { value: number }; dispose(): void };
export function createFloor(plan: Texture, grain: Texture, drawn: Texture, tier: Tier): Floor {
  const list = (n: number) => Array.from({ length: n }, () => new Vector4()), pictures = list(AT_ONCE), more = list(AT_ONCE), rubs = list(RUBS), many = { value: 0 };
  const g = new CircleGeometry(90, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "drawing paper", defines: { ...(tier === "high" && { FINE: 1 }), ...(tier === "low" && { PLAIN: 1 }) }, uniforms: { ...look, uPicture: { value: pictures }, uPictureMore: { value: more }, uRub: { value: rubs }, uRubs: many, uPlan: { value: plan }, uGrain: { value: grain }, uDrawn: { value: drawn } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, pictures, more, rubs, many, dispose() { g.dispose(); m.dispose(); } };
}
