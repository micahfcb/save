/**
 * The floor is one great sheet that was folded into something and then opened again. Its creases are real ones: creases.ts folds it.
 * Each crease has a light and a dark side, a mountain the other way round than a valley. Below it lies a second sheet that reaches to the rim.
 * The creases are drawn from the pieces themselves and are sharp at every distance. Only the shadows come from a small picture.
 */
import { BufferAttribute, BufferGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { EDGE, creasesOf, middleOf, turnCorner, type Fold, type P2, type Piece } from "./creases.ts";
import { dye } from "./fold.ts";
import { KEY, SUN_GLSL } from "./light.ts";

const HALF = 25, SIDE = 512;
/** Half a side of the great sheet and of the one below it, in meters, and how the great one lies. */
const GREAT = 14.6, BELOW = 31, TURN = 0.055;
/** Agreed with the maker of the dragon: in the picture the floor is about #b9c6d6, pale and cool, so that green, red, gold and white all read on it. */
const FRONT = dye("#a0b7c5"), UNDER = dye("#93aabd"), BACK = dye("#d9a9bd");
/** The bird base with two more folds. The sheet is folded in quarters first, so each fold comes back eight times. */
const QUARTERS: Fold[] = [[0, 0, 45], [0, 0, 135], [0, 0, 0]], FOLDS: Fold[] = [...QUARTERS, [0.4, 0, 90], [1, -1, 112.5], [0.8, 0, 90]], BIRD: Fold[] = [...QUARTERS, [1, -1, 112.5]];
/** Where a point of the great sheet lies in the world. */
const lay = (x: number, y: number): P2 => [x * Math.cos(TURN) + y * Math.sin(TURN), y * Math.cos(TURN) - x * Math.sin(TURN)];

/** Three corners are turned over and show the back. A line at 45 degrees to the sides, so far from the middle. */
function greatSheet(): Piece[] {
  let all = creasesOf(GREAT, FOLDS);
  for (const [way, far] of [[45, 16.4], [135, 16.7], [225, 17.7]]) { const a = way * Math.PI / 180, x = Math.cos(a) * far, y = Math.sin(a) * far; all = turnCorner(all, [x, y, way - 90]); }
  return all;
}
/** The shadows of everything that stands here. They fall toward the camera, and single sheets let some light through. */
function paintShade(spec: WorldSpec, sheet: readonly Piece[]): DataTexture {
  const c = document.createElement("canvas"); c.width = c.height = SIDE; const g = c.getContext("2d", { willReadFrequently: true })!, kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; g.fillStyle = "#fff"; g.fillRect(0, 0, SIDE, SIDE); g.scale(SIDE / HALF / 2, SIDE / HALF / 2); g.translate(HALF, HALF); g.fillStyle = "#000";
  const fill = (p: [number, number][]) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); };
  for (const s of spec.solids) { const [x, , z] = s.pos, dx = kx * s.h, dz = kz * s.h, l = Math.hypot(dx, dz), r = s.shape.kind === "round" ? s.shape.r * 1.1 : s.shape.w * 0.42; g.globalAlpha = s.look === "tree" ? 0.75 : 0.85; g.beginPath(); g.ellipse(x, z, r, s.shape.kind === "round" ? r : s.shape.d * 0.5, s.turn, 0, Math.PI * 2); g.fill(); if (s.look === "spring") { fill([[x - r, z], [x + r, z], [x + r + dx, z + dz], [x - r + dx, z + dz]]); continue; } fill([[x - dz / l * r, z + dx / l * r], [x + dz / l * r, z - dx / l * r], [x + dx, z + dz]]); }
  g.globalAlpha = 0.9; const j = spec.jail, h = j.h * 0.82; fill([[-j.w / 2, j.pos[2]], [j.w / 2, j.pos[2]], [j.w / 2, j.pos[2] + j.d / 2], [j.w / 2 + kx * h, j.pos[2] + j.d / 2 + kz * h], [-j.w / 2 + kx * h, j.pos[2] + j.d / 2 + kz * h], [-j.w / 2, j.pos[2] + j.d / 2]]);
  // The great sheet lies on another one, and its corners lie on itself: a narrow soft shadow along both.
  const c4 = [[-GREAT, -GREAT], [GREAT, -GREAT], [GREAT, GREAT], [-GREAT, GREAT]] as P2[], path = (at: readonly P2[], dx = 0, dz = 0) => at.forEach(([x, y], i) => { const [u, v] = lay(x, y); if (i) g.lineTo(u + dx, v + dz); else g.moveTo(u + dx, v + dz); });
  g.save(); g.beginPath(); g.rect(-HALF, -HALF, HALF * 2, HALF * 2); path(c4); g.clip("evenodd"); g.globalAlpha = 0.7; g.beginPath(); path(c4, 0.12, 0.3); g.fill(); g.restore();
  g.globalAlpha = 0.8; g.beginPath(); for (const p of sheet) if (p.back) { path(p.at, 0.12, 0.32); g.closePath(); } g.fill();
  // Made smaller and larger again, the edges are soft.
  const small = document.createElement("canvas"); small.width = small.height = SIDE / 4; small.getContext("2d")!.drawImage(c, 0, 0, SIDE / 4, SIDE / 4); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(small, 0, 0, SIDE, SIDE);
  const t = new DataTexture(new Uint8Array(g.getImageData(0, 0, SIDE, SIDE).data.buffer), SIDE, SIDE, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
/**
 * Every piece is a fan around its middle, so that each triangle has one crease. aFar: meters to that crease. aSide: the way from it into the piece,
 * minus for a valley, and what it is. aTint: color and, below zero, the back of the paper. aLean: no piece of a used sheet lies quite flat.
 */
function buildFloor(great: Piece[]): BufferGeometry {
  let seed = 5; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, at: number[] = [], far: number[] = [], side: number[] = [], tint: number[] = [], lean: number[] = [];
  const add = (p: Piece, y: number, color: readonly number[], put: (x: number, y: number) => P2) => {
    const points = p.at.map(([u, v]) => put(u, v)), m = put(...middleOf(p.at)), tone = (p.up ? 1.035 : 0.965) * (0.99 + 0.02 * roll()), tilt = [(roll() - 0.5) * 0.07, (p.up ? 0.03 : -0.03) + (roll() - 0.5) * 0.05];
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length], dx = b[0] - a[0], dz = b[1] - a[1], long = Math.hypot(dx, dz); if (long < 0.01) return; let nx = -dz / long, nz = dx / long, h = (m[0] - a[0]) * nx + (m[1] - a[1]) * nz; if (h < 0) { nx = -nx; nz = -nz; h = -h; }
      const s = p.sides[i], sign = s === EDGE ? 0 : s; for (const [q, d] of [[m, h], [b, 0], [a, 0]] as const) { at.push(q[0], y, q[1]); far.push(d); side.push(nx * sign, nz * sign, sign); tint.push(color[0] * tone, color[1] * tone, color[2] * tone, p.back ? 1 : 0); lean.push(tilt[0], tilt[1]); }
    });
  };
  // What lies on top is drawn first, so that nothing below it is painted twice.
  for (const p of great) if (p.back) add(p, 0.03, BACK, lay); for (const p of great) if (!p.back) add(p, 0, FRONT, lay);
  const c = Math.SQRT1_2; for (const p of creasesOf(BELOW, BIRD)) add(p, -0.03, UNDER, (x, y) => [(x + y) * c, (y - x) * c]);
  const g = new BufferGeometry(), many = far.length; for (const [name, list, size] of [["position", at, 3], ["aFar", far, 1], ["aSide", side, 3], ["aTint", tint, 4], ["aLean", lean, 2]] as const) g.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
  g.setIndex(new BufferAttribute(Uint16Array.from({ length: many }, (_, i) => i), 1)); return g;
}
const VERTEX = "attribute float aFar; attribute vec3 aSide; attribute vec4 aTint; attribute vec2 aLean; varying float vFar; varying vec3 vW, vSide; varying vec4 vTint; varying vec2 vLean; void main() { vW = position; vFar = aFar; vSide = aSide; vTint = aTint; vLean = aLean; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }";
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SUN_GLSL}
uniform sampler2D uFiber, uShadow; varying float vFar; varying vec3 vW, vSide; varying vec4 vTint; varying vec2 vLean;
void main() {
  vec3 v = cameraPosition - vW; float off = length(v), near = 1. - smoothstep(6., 17., off), away = smoothstep(21., 27., length(vW.xz)); v /= off;
  // Beside a crease the paper bends: close to it much, and a little still half a meter away. The light does the rest.
  float bend = .34 * exp(-vFar / .10) + .12 * exp(-vFar / .55); vec3 n = normalize(vec3(vLean.x + vSide.x * bend, 1., vLean.y + vSide.y * bend));
  vec4 g = texture2D(uFiber, vW.xz / 3.6); float sun = mix(texture2D(uShadow, vW.xz / ${(HALF * 2).toFixed(1)} + .5).g, 1., vTint.a * .8);
  // The line itself: a mountain is worn light, a valley is dark. The end of the sheet is a cream edge.
  float px = fwidth(vFar) * .75, crease = abs(vSide.z), wide = mix(.026, .012, crease), line = (1. - smoothstep(wide, wide + px * 1.3, vFar)) * min(1., wide * 1.6 / px);
  vec3 albedo = vTint.rgb * (.93 + .13 * g.r + .05 * g.b - (.12 + .11 * near) * g.g); albedo = mix(albedo, vSide.z > .5 ? albedo * 1.22 + .05 : vSide.z < -.5 ? albedo * .74 : vec3(.92, .88, .80), line * mix(.95, .75, crease));
  vec3 light = uKeyColor * max(dot(n, uKey), 0.) * sun + uKeyColor * vec3(.10, .055, .10) * (1. - sun) + uFillUp + uFront * .62 + spotLight(vW, n);
  // Against the light even matte paper shines a little, and far away more than near.
  float edge = 1. - max(dot(n, v), 0.), glance = pow(max(dot(reflect(-v, n), SUN), 0.), 5.) * edge * edge;
  vec3 col = albedo * light + uKeyColor * glance * .12 * (.35 + .65 * sun); col = mix(col, uHazeKey * .8, away * .5);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(fiber: Texture, spec: WorldSpec): { mesh: Mesh; dispose(): void } {
  const great = greatSheet(), g = buildFloor(great), shadow = paintShade(spec, great), m = new ShaderMaterial({ name: "paper floor", uniforms: { ...look, uFiber: { value: fiber }, uShadow: { value: shadow } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); shadow.dispose(); m.dispose(); } };
}
