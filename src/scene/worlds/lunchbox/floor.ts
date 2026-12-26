/** The ground is a big cloth napkin with blue and white squares, woven, with the folds it was packed in. A paper doily shows the place of each cup, and crumbs lie about. Shadows come from a small picture. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { CUPS } from "../../../worlds/lunchbox.ts";
import { SHADE, look } from "../../kit.ts";
import { NAPKIN, vec } from "./food.ts";
import { KEY } from "./light.ts";

const HALF = 25, SIDE = 512;
function paintShade(spec: WorldSpec): DataTexture {
  const c = document.createElement("canvas"); c.width = c.height = SIDE; const g = c.getContext("2d", { willReadFrequently: true })!, kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; g.fillStyle = "#fff"; g.fillRect(0, 0, SIDE, SIDE); g.scale(SIDE / HALF / 2, SIDE / HALF / 2); g.translate(HALF, HALF); g.fillStyle = "#000"; g.globalAlpha = 0.9;
  const pill = (x: number, z: number, r: number, to: number) => { g.lineCap = "round"; g.lineWidth = r * 2; g.beginPath(); g.moveTo(x, z); g.lineTo(x + kx * to, z + kz * to); g.stroke(); };
  for (const s of spec.solids) {
    const [x, , z] = s.pos;
    if (s.shape.kind === "box") {
      // A sandwich has a point above, everything else is a box.
      const co = Math.cos(s.turn), si = Math.sin(s.turn), w = s.shape.w / 2, d = s.shape.d / 2, tip = s.look === "sandwich"; const at = (u: number, v: number, h: number): [number, number] => [x + u * co - v * si + kx * h, z + u * si + v * co + kz * h];
      const poly = (ps: [number, number][]) => { g.beginPath(); ps.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); }; poly([at(-w, -d, 0), at(w, -d, 0), at(w, d, 0), at(-w, d, 0)]);
      if (tip) for (const v of [-d, 0, d]) poly([at(-w, v, 0), at(w, v, 0), at(0, v, s.h)]); else for (let i = 1; i < 7; i++) { const h = s.h * i / 7; poly([at(-w, -d, h), at(w, -d, h), at(w, d, h), at(-w, d, h)]); } continue;
    }
    if (s.look === "broccoli") { pill(x, z, 0.7, s.h * 0.6); g.beginPath(); g.ellipse(x + kx * s.h * 0.7, z + kz * s.h * 0.7, 1.9, 1.8, 0, 0, 7); g.fill(); } else { pill(x, z, s.shape.r, s.h * 0.4); pill(x, z, s.shape.r * 0.6, s.h * 0.8); }
  }
  const j = spec.jail, h = j.h * 0.82, z0 = j.pos[2] - j.d / 2, z1 = j.pos[2] + j.d / 2; g.beginPath(); for (const [x, z] of [[-j.w / 2, z0], [j.w / 2, z0], [j.w / 2, z1], [-j.w / 2, z1]]) g.lineTo(x, z); g.closePath(); for (const [x, z] of [[-j.w / 2 + kx * h, z0 + kz * h], [j.w / 2, z0], [j.w / 2, z1], [-j.w / 2, z1], [-j.w / 2 + kx * h, z1 + kz * h]]) g.lineTo(x, z); g.fill();
  const small = document.createElement("canvas"); small.width = small.height = SIDE / 3; const s = small.getContext("2d")!; s.imageSmoothingQuality = "high"; s.drawImage(c, 0, 0, small.width, small.height); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(small, 0, 0, SIDE, SIDE);
  const t = new DataTexture(new Uint8Array(g.getImageData(0, 0, SIDE, SIDE).data.buffer), SIDE, SIDE, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
const VERTEX = "varying vec3 vW; void main() { vW = vec3(position.x, 0., -position.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }";
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${NAPKIN}
uniform sampler2D uFood, uShadow; varying vec3 vW;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.545); }
/** A fold that was ironed in: a soft ridge at 0. Its slope. */
float fold(float x, float w) { float k = x / w; return k * exp(-k * k * 2.) * 2.3; }
void main() {
  vec2 p = vW.xz; vec3 v = cameraPosition - vW; float off = length(v), near = 1. - smoothstep(6., 20., off); v /= off;
  vec4 s = texture2D(uFood, p / 9.), t = texture2D(uFood, p.yx / 2.4); vec2 q = p + (s.a - .5) * .35; float r = length(p), px = max(fwidth(q.x), fwidth(q.y));
  vec3 col = napkinAt(q, clamp(px * .3, .006, .5));
  // Woven: threads over and under, and a thin white line beside each stripe.
  vec2 th = sin(q * 46.); col *= 1. + (.07 * th.x * th.y + .045 * sign(th.x * th.y)) * near; col *= .93 + .14 * s.a;
  // The hem: a deep blue band with stitches.
  float hem = r + (s.a - .5) * .5, e = px + .02; col = mix(col, ${vec("#2a63b4")}, smoothstep(20.2 - e, 20.2 + e, hem)); col = mix(col, ${vec("#f7f1e2")}, smoothstep(20.5 - e, 20.5 + e, hem) * (1. - smoothstep(20.72 - e, 20.72 + e, hem))); float a = atan(p.x, p.y) * 42.; col = mix(col, ${vec("#f7f1e2")}, smoothstep(.3, .22, abs(fract(a) - .5)) * smoothstep(.08 + e, .08 - e, abs(hem - 21.2)));
  // Folds and soft waves.
  vec3 n = vec3((s.a - .5) * .28 + .22 * (fold(p.x + 7.1, .5) + fold(p.x - 7.4, .5)) + .05 * sin(p.y * .9 + p.x * .5), 1., (t.a - .5) * .10 + .22 * (fold(p.y - 1.4, .5) + fold(p.y + 9.6, .45) + fold(p.y - 11.8, .5))); n.xz += (t.r - .5) * .05 * near; n = normalize(n);
  // A lace of paper under each cup.
  ${CUPS.map(([x, , z]) => `{ vec2 c = p - vec2(${x.toFixed(2)}, ${z.toFixed(2)}); float d = length(c), an = atan(c.x, c.y), out1 = 1.78 + .10 * abs(sin(an * 9.)), w = px + .012; if (d < 2.3) { col *= 1. - .30 * (1. - smoothstep(out1 - .05, out1 + .28, length(c + vec2(.10, .08)))); float on = 1. - smoothstep(out1 - w, out1 + w, d); vec2 g = vec2(fract(an * 18. / 6.2832) - .5, (d - 1.55) * 2.9); on *= 1. - .85 * (1. - smoothstep(.2 - w, .2 + w, length(g))); col = mix(col, vec3(.86, .82, .74) * (.95 + .1 * t.a), on); } }`).join("\n  ")}
  // Crumbs that fell before.
  vec2 cell = floor(p / 1.3), own = vec2(hash21(cell), hash21(cell + 9.1)), f = p - (cell + .2 + .6 * own) * 1.3; float size = .035 + .06 * own.x * own.y; if (own.x > .42) { float d = length(f + (t.r - .5) * .05); col *= 1. - .35 * (1. - smoothstep(size, size + .06, length(f + .03))); col = mix(col, mix(${vec("#c97a2a")}, ${vec("#f0bb62")}, t.r), (1. - smoothstep(size - px, size + px, d)) * step(px, .09)); }
  float sun = texture2D(uShadow, p / ${(HALF * 2).toFixed(1)} + .5).g; vec3 lit = uKeyColor * max(dot(n, uKey), 0.) * sun + uKeyColor * vec3(.07, .08, .11) * (1. - sun) + uFillUp + uFront * .4 + spotLight(vW, n);
  col *= 1. - .5 * smoothstep(21.2, 22.6, r);
  gl_FragColor = vec4(shadeFinish(col * lit, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(surface: Texture, spec: WorldSpec): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(24, 64), shadow = paintShade(spec), m = new ShaderMaterial({ name: "napkin", uniforms: { ...look, uFood: { value: surface }, uShadow: { value: shadow } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); shadow.dispose(); m.dispose(); } };
}
