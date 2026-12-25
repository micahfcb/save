/** The floor is one large round blackboard that lies on the floor of the classroom. Old drawings, wiped places and dust lie on it, and the light of the windows. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture, type Vector4 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { CHALK, TOOTH } from "./grain.ts";
import { KEY, ROWS, SILL, TOP, WALL, WINDOWS } from "./light.ts";
import { Pen, small, type P2 } from "./pen.ts";

/** Half the plan in meters. The wooden rim begins at `EDGE`. */
const HALF = 24;
export const EDGE = 22.35;
/** The fight happens inside `FIGHT`. There the drawings are thin and half wiped and the shadows of the window are weak, so that the line of the hero, dangers and small crooks are easy to see. From `FULL` on everything is strong. */
const FIGHT = 12.5, FULL = 18;
const outer = (x: number, y: number): number => { const k = Math.max(0, Math.min(1, (Math.hypot(x, y) - FIGHT) / (FULL - FIGHT))); return k * k * (3 - 2 * k); };
/** Lays `color` over the fight area, strongest in the middle. */
function veil(g: CanvasRenderingContext2D, color: string, much: number): void { const r = g.createRadialGradient(0, 0, FIGHT, 0, 0, FULL); r.addColorStop(0, color); r.addColorStop(1, color + "00"); g.globalAlpha = much; g.fillStyle = r; g.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); g.globalAlpha = 1; }

/** What is drawn on the board. Calm and pale in the middle, where the game is played, and livelier toward the edge. */
function draw(pen: Pen): void {
  // Ghosts of what was here before, and the sponge that wiped it.
  pen.spiral(-6, -3, 4.2, 3, "white", 0.2).star(7, -8, 3, "white", 0.2, 0.3).line(Pen.circle(4, 9, 3.6, 3.6, 72), "white", 0.2);
  pen.fade(0.18);
  const arc = (x: number, y: number, r: number, a: number, b: number): P2[] => Pen.circle(x, y, r, r, 26, a, b);
  for (const [x, y, r, a, b, w, d] of [[-14, 2, 13, -1.1, 0.7, 3.2, 0.2], [12, 6, 15, 2.2, 3.9, 3.6, 0.18], [0, -26, 22, 0.9, 2.2, 3.4, 0.2], [3, 24, 17, 3.7, 5.6, 3.4, 0.2], [-2, 0, 7.5, 0.3, 2.9, 3, 0.15], [4, -3, 6, 3.3, 5.9, 2.8, 0.15], [-18, 16, 11, -1.4, 0.3, 3, 0.22], [18, -14, 11, 1.7, 3.3, 3, 0.22]] as const) pen.wipe(arc(x, y, r, a, b), w, d);
  pen.thin = (x, y) => 0.6 + 0.4 * outer(x, y);
  // Two roads cross the board from edge to edge: pink dashes between white lines.
  const roads: P2[][] = [Pen.smooth([[-22, 9.5], [-13, 10.5], [-5, 9.6], [2.5, 4.2], [4.2, -2.5], [9.5, -8], [20, -8.6]], false, 16), Pen.smooth([[21.5, 8.5], [12.5, 8.6], [5.5, 10.2], [-1.6, 5.5], [-4, -2.2], [-9.5, -10.8], [-18, -12.5]], false, 16)];
  for (const [i, road] of roads.entries()) { const side = (k: number): P2[] => road.map((p, j) => { const a = road[Math.max(0, j - 1)], b = road[Math.min(road.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k]; }); for (const k of [-1.05, 1.05]) pen.line(side(k), "white", 0.13, 0.8, 1, 0.3); for (let j = 1; j + 2 < road.length; j += 4) pen.line([road[j], road[j + 1], road[j + 2]], i ? "sky" : "pink", 0.24, 0.85, 2, 0.1); }
  // A ring of small drawings before the rim, and a double line around everything.
  pen.line(Pen.circle(0, 0, 21.6, 21.6, 120), "white", 0.16, 0.9, 2, 0.4).line(Pen.circle(0, 0, 21.1, 21.1, 120), "pink", 0.1, 0.7, 1, 0.4);
  const colors = ["pink", "sky", "cream", "mint", "white", "sky"] as const;
  for (let i = 0; i < 30; i++) { const a = (i + 0.3) / 30 * Math.PI * 2, r = 18.9 + (i % 3) * 0.55, x = Math.cos(a) * r, y = Math.sin(a) * r, c = colors[i % 6], s = 0.62 + pen.roll() * 0.35; if (Math.abs(x) < 6 && y < 0) continue;
    if (i % 5 === 0) pen.spiral(x, y, s, 2.4, c, 0.12, a); else if (i % 5 === 1) pen.star(x, y, s * 1.05, c, 0.12, a); else if (i % 5 === 2) { for (let k = 0; k < 6; k++) { const b = k / 6 * 6.283; pen.rub(Pen.circle(x + Math.cos(b) * s * 0.62, y + Math.sin(b) * s * 0.62, s * 0.36, s * 0.36, 12), c, 0.8); } pen.rub(Pen.circle(x, y, s * 0.32, s * 0.32, 10), "white", 1); } else if (i % 5 === 3) pen.line(Pen.circle(x, y, s * 0.8, s * 0.8, 20), c, 0.12).line(Pen.circle(x, y, s * 0.4, s * 0.4, 14), "white", 0.1); else pen.line(Array.from({ length: 9 }, (_, k): P2 => [x + (k - 4) * 0.28, y + (k % 2 ? 0.28 : -0.28)]), c, 0.12); }
  // Hopping boxes lead from the start to the middle.
  for (const [k, wide] of [1, 2, 1, 2, 1].entries()) for (let j = 0; j < wide; j++) { const x = (j - (wide - 1) / 2) * 1.5, y = 13.4 - k * 1.5; pen.line([[x - 0.7, y - 0.7], [x + 0.7, y - 0.7], [x + 0.7, y + 0.7], [x - 0.7, y + 0.7], [x - 0.7, y - 0.7]], k % 2 ? "sky" : "white", 0.12, 0.85); }
  veil(pen.g, "#000000", 0.45);
}
/** Light and shade on the floor, in gray: the panes of the windows, and the long shadows of what stands on the board. The pegs can be wiped away, so the shader draws theirs. */
function shine(g: CanvasRenderingContext2D, spec: WorldSpec): void {
  const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1], bar = 0.35, one = (TOP - SILL) / ROWS, at = (y: number, z: number): P2 => [WALL + y * kx, z + y * kz], fill = (p: readonly P2[]) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); };
  g.fillStyle = "#fff"; for (const w of WINDOWS) for (let r = 0; r < ROWS; r++) for (const s of [-1, 1]) { const y0 = SILL + r * one + bar * 2, y1 = SILL + (r + 1) * one - bar * 2, a = w.z + (s < 0 ? -w.half : bar), b = w.z + (s < 0 ? -bar : w.half); fill([at(y0, a), at(y1, a), at(y1, b), at(y0, b)]); }
  g.fillStyle = g.strokeStyle = "#000"; g.lineCap = "round";
  for (const s of spec.solids) { if (s.look === "peg") continue; const h = s.h * 0.92, [dx, dz] = [kx * h, kz * h], [x, , z] = s.pos; if (s.shape.kind === "round") { g.lineWidth = s.shape.r * 1.7; g.beginPath(); g.moveTo(x, z); g.lineTo(x + dx, z + dz); g.stroke(); continue; } const c = Math.cos(s.turn), n = Math.sin(s.turn), w = s.shape.w / 2, d = s.shape.d / 2, foot = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]): P2 => [x + a * c - b * n, z + a * n + b * c]); for (let k = 0; k <= 8; k++) fill(foot.map(([a, b]): P2 => [a + dx * k / 8, b + dz * k / 8])); }
  const j = spec.jail; for (let k = 0; k <= 12; k++) { const h = j.h * k / 12; g.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); }
  veil(g, "#ffffff", 0.62);
}
/** rgb: the drawing (see CHALK). a: how much of the light arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = () => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#000"; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; };
  const a = sheet(), b = sheet(), pen = new Pen(a, 3); draw(pen); pen.dust(8, 0.16); shine(b, spec); b.setTransform(1, 0, 0, 1, 0, 0); b.drawImage(small(b.canvas, side / 512), 0, 0, side, side);
  const data = new Uint8Array(a.getImageData(0, 0, side, side).data.buffer), light = b.getImageData(0, 0, side, side).data; for (let i = 0; i < data.length; i += 4) data[i + 3] = light[i];
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${CHALK}
uniform sampler2D uPlan, uGrain; uniform vec4 uPegs[PEGS]; varying vec3 vW;
/** The shadow of a peg gets shorter while it is wiped away, and its dust stays on the floor. uPegs: place, how much is gone, height. x: light that is left, y: dust. */
vec2 pegAt(vec2 p, vec4 peg) {
  vec2 q = p - peg.xy, way = vec2(${(-KEY[0] / KEY[1]).toFixed(3)}, ${(-KEY[2] / KEY[1]).toFixed(3)}) * peg.w * (1. - peg.z); float k = clamp(dot(q, way) / max(dot(way, way), 1e-3), 0., 1.), d = length(q - way * k);
  float dust = peg.z * (1. - smoothstep(.3, 1.9, length(vec2(q.x + q.y * .5, q.y * 1.5 - q.x * .3))));
  return vec2(1. - .5 * (1. - peg.z) * (1. - smoothstep(.34, .62, d)), dust);
}
void main() {
  vec2 p = vW.xz; float r = length(p); vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.), col; vec4 plan = texture2D(uPlan, p / ${(HALF * 2).toFixed(1)} + .5);
  if (r < ${EDGE.toFixed(2)}) {
    vec4 g = texture2D(uGrain, p / ${TOOTH.toFixed(2)}); float far = smoothstep(.25, 1.1, length(fwidth(p)) / .02);
    #ifdef FINE
    float wide = texture2D(uGrain, p / 17.3 + .37).g; n = normalize(vec3((g.r - .5) * .10 * (1. - far), 1., (g.b - .5) * .10 * (1. - far)));
    #else
    float wide = .5;
    #endif
    vec3 slate = vec3(.036, .058, .052) * (.84 + .12 * g.g + .22 * wide) * (.88 + .24 * mix(g.r, .5, far)); vec4 chalk = chalkOn(plan.rgb, g.r, far);
    for (int i = 0; i < PEGS; i++) { vec2 one = pegAt(p, uPegs[i]); plan.a *= one.x; float laid = smoothstep(0., .5, one.y * 1.15 - g.r * .75) * .85; chalk = vec4(mix(chalk.rgb, vec3(.34, .13, .86), laid), max(chalk.a, laid)); }
    // Slate has a dull shine where nothing lies on it. The bright wall of the room lies in it, far away more than near.
    float edge = 1. - max(dot(n, v), 0.), clean = 1. - chalk.a; edge *= edge; vec3 calm_ = uFillUp + uFront * .72, sun = uKeyColor * max(dot(n, uKey), 0.) * plan.a * 2.15;
    col = mix(slate, chalk.rgb * vec3(.86, .84, .80), chalk.a) * (calm_ * .74 + sun + spotLight(vW, n)) + clean * (uSkyLow * (.012 + .16 * edge * edge) + sun * (.022 + .016 * g.g));
  } else {
    // Beyond the rim: the boards of the classroom floor.
    vec2 q = p.yx / vec2(9., 1.5); float row = floor(q.y); q.x += fract(row * .37) * 3.; vec4 g = texture2D(uGrain, vec2(q.x * 1.7, q.y * .31 + row * .23)); float gap = smoothstep(.44, .5, abs(fract(q.y) - .5)) * (1. - smoothstep(.05, .3, fwidth(q.y)));
    col = mix(vec3(.17, .115, .078), vec3(.29, .205, .145), g.b) * (.82 + .3 * fract(row * .618)) * (1. - .55 * gap) * (uFillUp + uFront * .6) * (.35 + .65 * smoothstep(${EDGE.toFixed(2)}, 29., r));
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(plan: Texture, grain: Texture, pegs: Vector4[], fine: boolean): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(80, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "blackboard", defines: { PEGS: pegs.length, ...(fine && { FINE: 1 }) }, uniforms: { ...look, uPegs: { value: pegs }, uPlan: { value: plan }, uGrain: { value: grain } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
