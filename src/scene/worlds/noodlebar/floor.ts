/**
 * Wet boards at night. Each board is dark red wood, and between them the water stands: there the lanterns are mirrored as long streaks, and every drop of the rain makes a ring.
 * In the middle a round mat of straw with a blue edge, where the pot stands and the boss is fed. All is computed, only the soft shadows come from a small picture.
 */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture, type Vector4 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { dye } from "../songland/kiln.ts";
import { KEY, LAMPS } from "./light.ts";

const HALF = 25, SIDE = 256;
const vec = (hex: string) => `vec3(${dye(hex).map((v) => v.toFixed(4)).join(", ")})`;
function paintShade(spec: WorldSpec): DataTexture {
  const c = document.createElement("canvas"); c.width = c.height = SIDE; const g = c.getContext("2d", { willReadFrequently: true })!, kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; g.fillStyle = "#fff"; g.fillRect(0, 0, SIDE, SIDE); g.scale(SIDE / HALF / 2, SIDE / HALF / 2); g.translate(HALF, HALF); g.fillStyle = "#000"; g.filter = "blur(1.5px)"; g.globalAlpha = 0.85;
  const box = (x: number, z: number, turn: number, w: number, d: number, h: number) => { const co = Math.cos(turn), si = Math.sin(turn); for (let k = 0; k <= 5; k++) { g.beginPath(); for (const [u, v] of [[-w, -d], [w, -d], [w, d], [-w, d]]) g.lineTo(x + (u * co - v * si) / 2 + kx * h * k / 5, z + (u * si + v * co) / 2 + kz * h * k / 5); g.closePath(); g.fill(); } };
  for (const s of spec.solids) if (s.shape.kind === "box") box(s.pos[0], s.pos[2], s.turn, s.shape.w, s.shape.d, s.h * 0.8); else for (let k = 0; k <= 4; k++) { g.beginPath(); g.arc(s.pos[0] + kx * s.h * k * 0.2, s.pos[2] + kz * s.h * k * 0.2, s.shape.r * (1 - 0.08 * k), 0, 7); g.fill(); }
  const j = spec.jail; box(j.pos[0], j.pos[2], 0, j.w, j.d, j.h * 0.8);
  const t = new DataTexture(new Uint8Array(g.getImageData(0, 0, SIDE, SIDE).data.buffer), SIDE, SIDE, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
const VERTEX = "varying vec3 vW; void main() { vW = vec3(position.x, 0., -position.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }";
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uSurface, uShadow; uniform vec4 uLantern[${LAMPS}]; uniform vec3 uMat; varying vec3 vW;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.545); }
/** Rings where drops fall, one in each square of 1.3 m, each at its own time: how the water leans there. */
vec2 drops(vec2 p, float salt) { vec2 q = p / 1.3 + salt, c = floor(q), own = vec2(hash21(c), hash21(c + 7.7)); float t = fract(uTime * .8 + own.x * 7.); vec2 d = fract(q) - (.3 + .4 * own.yx); float r = length(d), ring = (r - t * .46) * 26.; return d / max(r, .02) * sin(ring) * exp(-ring * ring * .12) * (1. - t); }
void main() {
  vec2 p = vW.xz; float r = length(p); vec3 v = cameraPosition - vW; float off = length(v), near = 1. - smoothstep(8., 22., off); v /= off; float sun = texture2D(uShadow, p / ${(HALF * 2).toFixed(1)} + .5).g;
  // Boards from west to east, each 1.1 m wide and with its own length and tone.
  float row = floor(p.y / 1.1), way = p.x + hash21(vec2(row, 3.)) * 9., one = floor(way / 5.5); vec2 cell = vec2(fract(way / 5.5) * 5.5, fract(p.y / 1.1) * 1.1); float tone = hash21(vec2(row, one)), w = fwidth(p.y) + .01;
  vec4 s = texture2D(uSurface, vec2(way * .16, p.y * .5 + tone)), s2 = texture2D(uSurface, p * .07);
  float gap = max(1. - smoothstep(.0, .05 + w, min(cell.y, 1.1 - cell.y)), 1. - smoothstep(.0, .05 + w, min(cell.x, 5.5 - cell.x)));
  vec3 col = mix(${vec("#4f3634")}, ${vec("#73503c")}, tone) * (.78 + .34 * s.r * .7 + .2 * s.g); col = mix(col, ${vec("#352b4a")}, smoothstep(13., 22., r) * .55); col *= 1. - .62 * gap;
  // The mat: rings of straw, a dark blue edge with a gold line (nothing here is red, because red ground is a warning).
  float m = length(p - uMat.xy), e = fwidth(m) + .01, on = 1. - smoothstep(uMat.z - e, uMat.z + e, m), braid = .5 + .5 * sin(m * 24. + .8 * sin(atan(p.x - uMat.x, p.y - uMat.y) * 46.)); vec3 mat = mix(${vec("#8a6a44")}, ${vec("#b8925c")}, mix(.5, braid, .45 * near)); mat = mix(mat, ${vec("#23365f")}, smoothstep(uMat.z - .62 - e, uMat.z - .62 + e, m)); mat = mix(mat, ${vec("#c79a45")}, 1. - smoothstep(.05, .05 + e, abs(m - uMat.z + .62)));
  // Three swirls of steam in the middle, as a sign on the mat.
  float a = atan(p.x - uMat.x, p.y - uMat.y), swirl = abs(fract((a / 6.2832 + m * .16) * 3.) - .5); mat = mix(mat, ${vec("#2f5f63")}, (1. - smoothstep(.10, .10 + e * .6, swirl)) * step(.7, m) * (1. - smoothstep(2.3, 2.3 + e, m)) * .8);
  col *= 1. - .35 * (1. - smoothstep(uMat.z, uMat.z + .5, m)) * (1. - on); col = mix(col, mat, on);
  // Water: in the gaps, and in shallow places between the boards. The mat is dry.
  float pool = smoothstep(.50, .60, s2.a + .10 * s.r + .12 * gap) * (1. - on) , wet = mix(.42, 1., pool) * (1. - .85 * on); vec2 ripple = (drops(p, 0.) + drops(p.yx + 3.1, .5)) * near * wet;
  vec3 n = normalize(vec3((s.r - .5) * .07 * (1. - pool) + ripple.x * .22, 1., (s.g - .5) * .07 * (1. - pool) + ripple.y * .22)), light = uKeyColor * max(dot(n, uKey), 0.) * mix(.16, 1., sun) + uFillUp + uFront * .4 + spotLight(vW, n), mirror = reflect(-v, n), glow = vec3(0.), warm = vec3(0.);
  for (int i = 0; i < ${LAMPS}; i++) {
    vec4 l = uLantern[i]; vec2 to = l.xz - p; float d2 = dot(to, to); warm += l.w / (1. + (d2 + 6.) * .10);
    // The mirrored lantern: how near does the mirrored view pass by it? Wide in height, because wet wood smears it.
    float k = dot(to, mirror.xz) / max(dot(mirror.xz, mirror.xz), .001); if (k > 0.) { vec2 miss = to - mirror.xz * k; float high = mirror.y * k - l.y; glow += vec3(1., .48, .16) * l.w * exp(-dot(miss, miss) * 1.6 - high * high * .10); }
  }
  col *= 1. - .35 * pool; vec3 lit = light + warm * vec3(1.35, .66, .27); float away = 1. - max(dot(n, v), 0.); away *= away;
  vec3 c3 = col * lit + skyMirror(mirror, .2) * (.05 + .5 * away) * wet + glow * wet * (.5 + 1.1 * away) + uKeyColor * pow(max(dot(mirror, uKey), 0.), 60.) * wet * .5;
  gl_FragColor = vec4(shadeFinish(c3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(surface: Texture, spec: WorldSpec, lamps: Vector4[], mat: [number, number, number]): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(31, 64), shadow = paintShade(spec), m = new ShaderMaterial({ name: "wet boards", uniforms: { ...look, uSurface: { value: surface }, uShadow: { value: shadow }, uLantern: { value: lamps }, uMat: { value: mat } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); shadow.dispose(); m.dispose(); } };
}
