/** The snow. Flat inside the arena, with hills to the foot of the glass. Footprints, tracks of a sled, the shade of everything that stands on it, and the warm light of the windows. */
import { BufferAttribute, BufferGeometry, CanvasTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { FOOT, KEY, TREE, hill } from "./light.ts";
import { GLITTER } from "./stuff.ts";

const HALF = 26;
/** r: how much of the light arrives. g: pressed snow. b: the warm light of the windows. */
function paint(side: number, spec: WorldSpec): CanvasTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; };
  const light = sheet("#fff"), press = sheet("#000"), warm = sheet("#000"), kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1];
  light.filter = `blur(${side / 128}px)`; light.strokeStyle = light.fillStyle = "#000"; light.lineCap = "round";
  for (const s of spec.solids) {
    const [x, , z] = s.pos, h = s.h * 0.8; light.globalAlpha = 0.8;
    if (s.shape.kind === "round") { light.lineWidth = s.shape.r * 1.7; light.beginPath(); light.moveTo(x, z); light.lineTo(x + kx * h, z + kz * h); light.stroke(); }
    else { const c = Math.cos(s.turn), n = Math.sin(s.turn); for (let k = 0; k <= 6; k++) { light.save(); light.transform(c, n, -n, c, x + kx * h * k / 6, z + kz * h * k / 6); light.fillRect(-s.shape.w / 2, -s.shape.d / 2, s.shape.w, s.shape.d); light.restore(); } }
  }
  const j = spec.jail; for (let k = 0; k <= 8; k++) light.fillRect(j.pos[0] - j.w / 2 + kx * j.h * k / 8, j.pos[2] - j.d / 2 + kz * j.h * k / 8, j.w, j.d);
  // The branches of the great tree hang over all of this: their shade reaches far into the arena, with ragged edges.
  light.filter = `blur(${side / 90}px)`; for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.39, x0 = TREE.x + kx * 11, z0 = TREE.z + kz * 11, long = TREE.reach + 5 + (i * 5 % 3) * 2.2, dx = Math.sin(a), dz = Math.cos(a); light.globalAlpha = 0.6; light.beginPath(); const n = 11, edge = (k: number, f: number) => { const q = k / n, w = 4.4 * Math.sin(Math.PI * (0.14 + 0.86 * q) ** 0.8) * (k % 2 ? 1.12 : 0.72); light.lineTo(x0 + dx * long * q + f * dz * w, z0 + dz * long * q - f * dx * w); }; for (let k = 0; k <= n; k++) edge(k, 1); for (let k = n; k >= 0; k--) edge(k, -1); light.fill(); }
  // Footprints in pairs from house to house, and two tracks of the sled.
  press.strokeStyle = press.fillStyle = "#fff"; press.lineCap = "round";
  const walk = (line: [number, number][]) => { for (let i = 0; i + 1 < line.length; i++) { const [ax, az] = line[i], [bx, bz] = line[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 0.75), dx = (bx - ax) / l, dz = (bz - az) / l; for (let k = 0; k < n; k++) { const s = k % 2 ? 0.2 : -0.2, x = ax + dx * l * k / n - dz * s, z = az + dz * l * k / n + dx * s; press.beginPath(); press.ellipse(x, z, 0.24, 0.13, Math.atan2(dz, dx), 0, 7); press.fill(); } } };
  walk([[-14.6, -5.8], [-9, -8], [-3, -11.5]]); walk([[14.8, -5.2], [9, -9], [3, -11.8]]); walk([[-14.4, 8.2], [-8, 11], [0, 12], [7, 9.5], [12, 5]]); walk([[-13, 3], [-15.5, -3.5]]);
  press.lineWidth = 0.2; for (const s of [-0.62, 0.62]) { press.beginPath(); press.moveTo(18.4 + s, 2.5); press.bezierCurveTo(17 + s, 8, 13 + s, 13 + s, 4, 17.5 + s); press.bezierCurveTo(-2, 20 + s, -8, 19 + s, -11, 19 + s); press.stroke(); }
  // Light from the doors and windows.
  for (const s of spec.solids) if (s.look === "house") { const fx = -Math.sin(s.turn), fz = Math.cos(s.turn), x = s.pos[0] + fx * 3, z = s.pos[2] + fz * 3, g = warm.createRadialGradient(x, z, 0.3, x, z, 5.2); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); warm.fillStyle = g; warm.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); }
  const a = light.getImageData(0, 0, side, side), b = press.getImageData(0, 0, side, side).data, c = warm.getImageData(0, 0, side, side).data; for (let i = 0; i < a.data.length; i += 4) { a.data[i + 1] = b[i]; a.data[i + 2] = c[i]; } light.putImageData(a, 0, 0);
  const t = new CanvasTexture(light.canvas); t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return t;
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${GLITTER}
uniform sampler2D uPlan, uGrain; varying vec3 vW, vN;
void main() {
  vec3 v = normalize(cameraPosition - vW), n = normalize(vN); vec2 p = vW.xz; vec4 g = texture2D(uGrain, p / 2.3), wide = texture2D(uGrain, p / 13.); float far = smoothstep(.25, 1.1, length(fwidth(p / 2.3)) * 130.), r = length(p);
  vec4 plan = vec4(1., 0., 0., 1.); vec2 at = p / ${(HALF * 2).toFixed(1)} + .5; float in_ = 1. - smoothstep(24., 25.6, r); if (in_ > 0.) { plan = texture2D(uPlan, at); float e = 1.2 / 1024.; vec2 slope = vec2(texture2D(uPlan, at + vec2(e, 0.)).g - texture2D(uPlan, at - vec2(e, 0.)).g, texture2D(uPlan, at + vec2(0., e)).g - texture2D(uPlan, at - vec2(0., e)).g); n.xz += slope * .9 * in_; plan = mix(vec4(1., 0., 0., 1.), plan, in_); }
  // Wind has drawn soft waves into it.
  float wave = sin(p.x * .8 + wide.r * 2.6 + p.y * .35) * .5 + sin(p.y * 1.3 - wide.g * 2.2) * .35; n = normalize(n + vec3((wide.g - .5) * .30 + cos(p.x * .8 + wide.r * 2.6) * .05, 0., (wide.b - .5) * .30) + vec3(g.r - .5, 0., g.b - .5) * .30 * (1. - far));
  vec3 albedo = mix(vec3(.50, .59, .78), vec3(.66, .71, .82), smoothstep(-.6, .7, wave + (wide.r - .5) * .5)) * (.93 + .12 * g.g) * (1. - .22 * plan.g);
  // The shade of the tree and of the houses is blue, never gray.
  float sun = plan.r; vec3 light = shadeLight(vW, n) - uKeyColor * max((dot(n, uKey) + .18) / 1.18, 0.) * (1. - mix(.22, 1., sun)); light = mix(light, light * vec3(.86, .95, 1.12), 1. - sun); light += vec3(1.35, .70, .22) * plan.b * .62;
  // The lights of the tree lie on the snow as soft colored spots, and twinkle with it.
  { vec2 q = p / 4.4, i = floor(q); float h = hash1(i), h2 = fract(h * 17.3), d = length((fract(q) - .5 - (vec2(h, h2) - .5) * .42) * 4.4); vec3 tint = h2 < .4 ? vec3(1.5, .82, .26) : h2 < .6 ? vec3(1.4, .24, .16) : h2 < .8 ? vec3(.26, 1.2, .32) : vec3(.22, .52, 1.5); light += tint * exp(-d * d * 1.7) * (.62 + .26 * sin(uTime * 1.7 + h * 40.)) * step(.25, fract(h * 5.1)) * (1. - smoothstep(27., 36., r)); }
  // Light goes into snow and comes out again a little blue.
  vec3 col = albedo * light + vec3(.018, .035, .075) * (1. - max(dot(n, v), 0.)); col += (uKeyColor * 3.6 * sun + vec3(.5, .7, 1.1)) * (glitter(p * 34., v, far) + .7 * glitter(p * 13. + 5., v, smoothstep(.4, 1.6, length(fwidth(p * 13.))))); 
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function shape(low: boolean): BufferGeometry {
  const around = low ? 48 : 80, rings = [0, 8, 16, 22, 22.7, 23.4, 25.5, 28, 31, 34, 37, 40, FOOT], p: number[] = [], n: number[] = [], index: number[] = [], e = 0.2;
  rings.forEach((r) => { for (let i = 0; i <= around; i++) { const a = i / around * Math.PI * 2, x = Math.sin(a) * r, z = -Math.cos(a) * r, dx = (hill(x + e, z) - hill(x - e, z)) / e / 2, dz = (hill(x, z + e) - hill(x, z - e)) / e / 2, l = Math.hypot(dx, 1, dz); p.push(x, hill(x, z), z); n.push(-dx / l, 1 / l, -dz / l); } });
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < around; i++) { const a = k * (around + 1) + i, b = a + around + 1; if (k) index.push(a, a + 1, b); index.push(a + 1, b + 1, b); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(n), 3)); g.setIndex(index); return g;
}
export function createFloor(grain: Texture, spec: WorldSpec, low: boolean): { mesh: Mesh; bytes: number; dispose(): void } {
  const side = low ? 512 : 1024, plan = paint(side, spec), m = new ShaderMaterial({ name: "snow", uniforms: { ...look, uPlan: { value: plan }, uGrain: { value: grain } }, vertexShader: "varying vec3 vW, vN; void main() { vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), g = shape(low), mesh = new Mesh(g, m);
  mesh.name = "floor"; return { mesh, bytes: side * side * 5.4, dispose() { g.dispose(); m.dispose(); plan.dispose(); } };
}
