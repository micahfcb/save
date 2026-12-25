/**
 * The mosaic floor. Rows in rings in the middle, scales like waves around it, and a border. A plan, painted once, gives each stone
 * its color: pale and calm where the game is played, deeper with a running wave and fish toward the edge.
 * On it falls the light of the great window, in the colors of its glass.
 */
import { Camera, CanvasTexture, CircleGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, MirroredRepeatWrapping, PlaneGeometry, SRGBColorSpace, Scene, ShaderMaterial, WebGLRenderTarget, type Texture, type WebGLRenderer } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { WINDOW } from "./things.ts";
import { TILES, WATER } from "./tiles.ts";

/** Half the plan in meters. */
const HALF = 26;
/** Where the picture of the window lies on the floor: its middle, and half its size. It is longer than wide, because the light comes in low. */
export const FALL = { x: 0, z: 0.5, wide: 9.5, long: 11 };

export function paintPlan(side: number, spec: WorldSpec): CanvasTexture {
  const canvas = document.createElement("canvas"), g = canvas.getContext("2d")!; canvas.width = canvas.height = side; g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); const turn = Math.PI * 2;
  g.fillStyle = "#1c5f86"; g.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  // Bands of waves, wide and soft. The middle is the lightest place.
  const bands: [number, string][] = [[21.2, "#2b7f9c"], [18.6, "#3d97a8"], [16.4, "#5cb0b0"], [13.6, "#8fcabd"], [10.8, "#c3dcc6"], [8.6, "#e9e2ca"], [5.6, "#d3e0cb"], [3.2, "#f1ead6"]];
  bands.forEach(([r, color], k) => { g.fillStyle = color; g.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * turn, q = r + Math.sin(a * (5 + k % 3) + k * 1.3) * 0.55 + Math.sin(a * 11 + k) * 0.2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); });
  // The border: sand, and on it a wave that runs around.
  const ring = (r0: number, r1: number, color: string) => { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r1, 0, turn); g.arc(0, 0, r0, turn, 0, true); g.fill(); };
  ring(18.9, 21.4, "#e9dfc4"); ring(18.6, 18.95, "#1f5f8e"); ring(21.3, 22.2, "#1f5f8e"); g.fillStyle = "#2a78a8";
  for (let i = 0; i < 44; i++) { g.save(); g.rotate(i / 44 * turn); g.translate(21.4, 0); g.beginPath(); g.moveTo(0, -1.5); g.bezierCurveTo(-0.6, -1.0, -1.9, -0.9, -1.95, 0.2); g.bezierCurveTo(-1.9, 0.95, -1.0, 0.9, -1.0, 0.35); g.bezierCurveTo(-1.35, 0.35, -1.3, -0.1, -0.9, -0.1); g.bezierCurveTo(-0.45, 0, -0.5, 1.2, 0, 1.5); g.fill(); g.restore(); }
  // Fish swim around, all one way.
  for (let i = 0; i < 9; i++) { const a = (i + 0.35) / 9 * turn, r = 14.6 + (i % 3) * 0.8, s = 1.25 + (i % 2) * 0.35; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + Math.PI / 2); g.scale(s, s); g.fillStyle = ["#1f6c9a", "#6a5fc0", "#1c8f8f"][i % 3]; g.beginPath(); g.moveTo(1.15, 0); g.bezierCurveTo(0.6, -0.75, -0.4, -0.6, -0.8, -0.05); g.lineTo(-1.4, -0.6); g.lineTo(-1.25, 0); g.lineTo(-1.4, 0.6); g.lineTo(-0.8, 0.05); g.bezierCurveTo(-0.4, 0.6, 0.6, 0.75, 1.15, 0); g.fill(); g.fillStyle = "#e4f6ea"; g.beginPath(); g.arc(0.62, -0.14, 0.17, 0, turn); g.fill(); g.lineWidth = 0.16; g.strokeStyle = "#9fdcd8"; g.beginPath(); g.arc(0.55, 0, 0.62, 2.3, 4.0); g.stroke(); g.restore(); }
  // Soft shade below everything that stands.
  for (const s of spec.solids) { const r = s.shape.kind === "round" ? s.shape.r : Math.hypot(s.shape.w, s.shape.d) / 2, soft = g.createRadialGradient(s.pos[0], s.pos[2] + 0.4, r * 0.7, s.pos[0], s.pos[2] + 0.4, r * 1.7); soft.addColorStop(0, "rgba(12,50,90,.62)"); soft.addColorStop(1, "rgba(12,50,90,0)"); g.fillStyle = soft; g.fillRect(s.pos[0] - r * 2, s.pos[2] - r * 2, r * 4, r * 4); }
  const j = spec.jail; g.save(); g.translate(j.pos[0], j.pos[2]); g.filter = `blur(${side / 90}px)`; g.fillStyle = "rgba(12,50,90,.55)"; g.fillRect(-j.w / 2 - 0.4, -j.d / 2 - 0.4, j.w + 0.8, j.d + 1.3); g.restore();
  const t = new CanvasTexture(canvas); t.colorSpace = SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return t;
}

const STONES = /* glsl */ `
#define SCALE 2.3
uniform sampler2D uPlan;
/** The floor without its light. rgb: color of stones and joints, a: a number of this stone from 0.2 to 1, and 0 in a joint. lean: how it is tilted, x and z. */
vec4 stonesAt(vec2 p, vec2 dx, vec2 dy, out vec2 lean) {
  float r = length(p), cut = 9.; Stone s;
  if (r > 8.4 && r < 18.75) {
    // Scales that lie over each other like waves. The nearest row that covers the place wins.
    float row = floor(p.y / (SCALE * .5)) + 2.; vec2 c = vec2(0.);
    for (int i = 0; i < 4; i++) { float shift = mod(row, 2.) * SCALE; c = vec2(floor((p.x - shift) / (SCALE * 2.) + .5) * SCALE * 2. + shift, row * SCALE * .5); if (distance(p, c) < SCALE) break; row -= 1.; }
    cut = min(SCALE - distance(p, c), min(r - 8.4, 18.75 - r)); s = ringStone(p, c, 1. + roll(c) * 3.);
  } else { s = ringStone(p, vec2(0.), 0.); if (r < 9.) cut = 8.4 - r; else if (r < 20.) cut = r - 18.75; }
  vec2 over = vec2(-s.along.y, s.along.x), px = max(vec2(abs(dot(dx, s.along)) + abs(dot(dy, s.along)), abs(dot(dx, over)) + abs(dot(dy, over))), 1e-4);
  float far = smoothstep(.3, 1., max(px.x / LEN, px.y / ROW)), wide = length(px), stone = stoneCover(s, px) * mix(smoothstep(.012 - wide, .022 + wide, cut), .93, far);
  // The color comes from the middle of the stone. Stones are never quite alike, but near enough that a small bad guy stands out from them.
  vec3 col = textureLod(uPlan, mix(s.mid, p, far) / ${(HALF * 2).toFixed(1)} + .5, far * 3.).rgb; float a = s.id, b = fract(a * 57.3), c = fract(a * 91.7);
  vec3 own = col * (.80 + .28 * b) * (.86 + .24 * s.row) * mix(vec3(.88, 1.01, 1.07), vec3(1.06, 1., .92), c) * (1. + .10 * streaks(s));
  own = mix(own, vec3(.86, .95, .88), step(.93, a) * .4); own = mix(own, col * vec3(.40, .72, .92), step(a, .10) * .5);
  float gold = step(.982, fract(a * 173.3)) * step(r, 18.4); own = mix(mix(own, vec3(.42, .30, .10), gold * .8), col, far);
  vec2 tilt = stoneLean(s) * (1. - far) * stone; lean = s.along * tilt.x + over * tilt.y;
  // The round shoulders are lighter toward the window and darker on the side that looks away from it.
  own *= 1. + clamp(-lean.y, -.4, .4) * .55; return vec4(mix(mix(vec3(.16, .22, .28), col, .38), own, stone), stone * (.2 + .8 * fract(a * 71.9)));
}`;
const FLAT = "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }";
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${WATER}
#ifdef BAKED
uniform sampler2D uStones;
#else
${TILES}
${STONES}
#endif
uniform sampler2D uGlass; uniform vec4 uFall, uWindow; varying vec3 vW;
void main() {
  vec2 p = vW.xz; float away = distance(vW, cameraPosition), calmer = smoothstep(7., 18., away); vec3 v = (cameraPosition - vW) / away, n = vec3(0., 1., 0.);
  // In the middle distance the stones get calmer, because small bad guys run there.
  #ifdef BAKED
  vec4 stones = texture2D(uStones, p / float(BAKED) + .5, calmer * 1.5 - .6);
  #else
  vec2 lean; vec4 stones = stonesAt(p, dFdx(p), dFdy(p), lean); n = normalize(vec3(-lean.x, 1., -lean.y)); stones.rgb = mix(stones.rgb, textureLod(uPlan, p / ${(HALF * 2).toFixed(1)} + .5, 2.).rgb * .92, calmer * .4);
  #endif
  // The light of the window: large soft fields. The waves above move them slowly, and they swim.
  vec2 swim = vec2(sin(p.y * .55 + uTime * .5) + .5 * sin(p.y * 1.4 - uTime * .7), cos(p.x * .5 - uTime * .45) + .5 * cos(p.x * 1.3 + uTime * .6)) * .034, at = (p - uFall.xy) / uFall.zw + swim;
  vec4 pane = textureLod(uGlass, clamp(at * .245 + .25, .016, .484), 2.2 + 2. * smoothstep(12., 30., away)); vec3 through = mix(vec3(.34, .50, .56), pane.rgb * pane.rgb * 2.2 + pane.rgb * 1.45 + .05, 1. - smoothstep(.92, 1.04, length(at)));
  // Amber light would look like a warning: it falls as plain light.
  through = mix(through, vec3(.62, .74, .66), smoothstep(.04, .16, min(through.r, through.g) - through.b));
  // The colored lamps are for the clay of the people. Here only the lamp of the jail counts (see home).
  vec3 lamp = uSpot[5].xyz - vW; float near = length(lamp); vec3 calm_ = uFillUp + uFront * .72 + uSpotLook[5].rgb * uSpot[5].w * (lamp.y / near + .4) * (1. - smoothstep(0., uSpotLook[5].w * 1.55, near)) * 1.6;
  vec3 col = stones.rgb * (calm_ * .36 + uKeyColor * max(dot(n, uKey) + .1, 0.) * through * (.42 + waterNet(p) * 1.3));
  // Glass shines: each stone catches the great window or misses it. So a broken path of light lies toward it.
  vec3 back = reflect(-v, n); float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  float glow = 1. - smoothstep(uWindow.w * .6, uWindow.w, distance(vW.xy + back.xy * ((uWindow.z - vW.z) / min(back.z, -.02)), uWindow.xy));
  col += stones.a * (uSkyLow * (.03 + .12 * edge) + glow * (.05 + .5 * edge) * mix(vec3(.35, .95, 1.05), vec3(.85, .55, 1.15), stones.a) * stones.a);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type Floor = { mesh: Mesh; bytes: number; dispose(): void };
/** Weak devices pay for every pixel. For them the stones are worked out once, into a picture, while the world loads. */
const BAKED = { meters: 45, side: 2048, parts: 4 };

function bakeStones(renderer: WebGLRenderer, plan: Texture, smooth: number): WebGLRenderTarget {
  const { side, meters, parts } = BAKED, target = new WebGLRenderTarget(side, side, { depthBuffer: false, generateMipmaps: false, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, colorSpace: SRGBColorSpace, wrapS: MirroredRepeatWrapping, wrapT: MirroredRepeatWrapping, anisotropy: smooth });
  const g = new PlaneGeometry(2, 2), m = new ShaderMaterial({ name: "stones once", toneMapped: false, depthTest: false, depthWrite: false, uniforms: { uPlan: { value: plan } }, vertexShader: "varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `${TILES}
    ${STONES}
    varying vec2 vP; void main() { vec2 p = vP * ${(meters / 2).toFixed(2)}, lean; gl_FragColor = stonesAt(p, dFdx(p), dFdy(p), lean); }` });
  const mesh = new Mesh(g, m), scene = new Scene(), camera = new Camera(), before = renderer.getRenderTarget(), clears = renderer.autoClear; mesh.frustumCulled = false; scene.add(mesh);
  // In strips, so that no single one keeps a weak chip busy for long. The small versions come with the last one.
  renderer.autoClear = false; target.scissorTest = true;
  for (let i = 0; i < parts; i++) { target.scissor.set(0, i * side / parts, side, side / parts); target.texture.generateMipmaps = i === parts - 1; renderer.setRenderTarget(target); renderer.render(scene, camera); }
  renderer.setRenderTarget(before); renderer.autoClear = clears; g.dispose(); m.dispose(); return target;
}

/** `live`: the stones are worked out in every frame, as sharp as the screen. */
export function createFloor(renderer: WebGLRenderer, plan: Texture, glass: Texture, live: boolean, smooth: number): Floor {
  const stones = live ? null : bakeStones(renderer, plan, smooth), g = new CircleGeometry(75, 48).rotateX(-Math.PI / 2);
  const m = new ShaderMaterial({ name: "mosaic", defines: live ? {} : { BAKED: BAKED.meters }, uniforms: { ...look, uGlass: { value: glass }, uFall: { value: [FALL.x, FALL.z, FALL.wide, FALL.long] }, uWindow: { value: [WINDOW.x, WINDOW.y, WINDOW.z, WINDOW.r] }, ...(stones ? { uStones: { value: stones.texture } } : { uPlan: { value: plan } }) }, vertexShader: FLAT, fragmentShader: FRAGMENT });
  const mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, bytes: stones ? BAKED.side ** 2 * 4 * 4 / 3 : 0, dispose() { g.dispose(); m.dispose(); stones?.dispose(); } };
}
