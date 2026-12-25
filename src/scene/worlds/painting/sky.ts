/**
 * The painted sky: a band of 360 degrees around the town, from below the horizon to high up. Long quiet strokes lie across it like
 * combed cloth, all leaning the same way. Banks of cloud float in it, built from fat round dabs with a moonlit top. Behind the jail
 * the strokes are the largest and the calmest. A slow wave of light runs along the strokes.
 */
import { BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial, BackSide, Vector2, type Texture } from "three";
import { SHADE, look } from "../../shade.ts";
import { along, clamp, dice, dim, follow, ink, mix, noise, step, Strokes, vary, type Ink } from "./plan.ts";
import type { Canvas } from "./painter.ts";

/** Units are degrees: x is the heading, y the height above the horizon. */
export const SKY = { low: -6, high: 42 };
/** Where the moon stands in the picture, and its radius. */
export const MOON = { x: -21, y: 11, r: 2.1 };

/** Banks of cloud: middle, half length, height of the puffs. None behind the jail. */
const CLOUDS = [[-31, 6.6, 9, 1.7], [-50, 13.5, 8, 2.6], [33, 9.5, 8, 2.3], [50, 17, 9, 2.8], [70, 9, 9, 2.2], [96, 15, 8, 2.8], [125, 9.5, 9, 2.4], [150, 16, 8, 2.7], [176, 9, 9, 2.2], [-157, 16, 8, 2.7], [-130, 9.5, 9, 2.4], [-103, 16, 8, 2.8], [-76, 9, 8, 2.2]] as const;
const STARS = [[-7, 13, 0.8], [3, 17.5, 0.5], [19, 15, 0.9], [27, 20, 0.6], [58, 20, 0.9], [71, 15, 0.6], [94, 21, 0.9], [112, 18, 0.7], [138, 14, 0.8], [158, 21, 0.6], [-172, 14, 0.9], [-155, 23, 0.7], [-128, 15, 0.8], [-97, 22, 0.6], [-84, 14, 0.8], [-61, 18, 0.9], [-36, 18, 0.6], [-13, 22, 0.8], [12, 25, 0.6], [-29, 14, 0.5], [9, 11, 0.5]] as const;
/** From the last glow behind the hills up to the night. */
const BLUES = ["#a87c92", "#7f74a2", "#5870a6", "#3d639f", "#2e5493", "#264684", "#1f3a75", "#193066", "#152858", "#11204a"].map(ink);
const PALE = ink("#c9dcf4"), COOL = ink("#8fb2dc"), DUST = ink("#a890b8"), SHADE_ = ink("#33508e"), ICE = ink("#eaf2fb");

/** How calm the paint must be: 1 behind the jail, 0 elsewhere. */
const calm = (x: number, y: number) => (1 - step(13, 26, Math.abs(x - 2))) * (1 - step(17, 26, y));

/** Height of the far hills at a heading: a near row and a far row. */
const far = (x: number) => 3.4 + 2.2 * Math.sin(x * 0.0698) + 1.5 * Math.sin(x * 0.1396 + 1.3) + 0.6 * Math.sin(x * 0.4014), near = (x: number) => 1.5 + 1.3 * Math.sin(x * 0.0873 + 2.1) + 0.8 * Math.sin(x * 0.2094 + 0.4);

export const skyCanvas = (long: number): Canvas => ({ width: long, height: Math.round(long / 8), box: { x: -180, y: SKY.low, w: 360, h: SKY.high - SKY.low }, round: true, ground: ink("#1f3a75"), relief: 1.1, reliefSize: 0.5 });

export function planSky(): Strokes {
  const s = new Strokes(12000), d = dice(5), flow = (x: number, y: number) => { const a = 0.17 + 0.12 * Math.sin(x * 0.0698 + y * 0.09); return [Math.cos(a), Math.sin(a)] as const; };
  const paint = (x: number, y: number): Ink => { const h = clamp((y - 1.5) / 27) ** 0.66; return along(BLUES, h + (noise(x * 0.07 + 50, y * 0.16) - 0.5) * 0.1); };
  // A broad first coat, then long strokes side by side. Few of them carry a lighter paint.
  for (let i = 0; i < 1300; i++) { const x = d() * 360 - 180, y = SKY.low + d() * (SKY.high - SKY.low), [a, b] = flow(x, y), c = vary(paint(x, y), d, 0.08, 0.04); s.add(x, y, Math.atan2(b, a), 15, 3.2, 0, c, paint(x + 7, y + 2), 0.35, d(), d()); }
  for (let i = 0; i < 1150; i++) {
    const x0 = d() * 360 - 180, y0 = SKY.low + d() * (SKY.high - SKY.low), rest = calm(x0, y0); if (d() < rest * 0.45) continue;
    const start = d(), base = vary(paint(x0, y0), d, 0.16 - rest * 0.1, 0.06), light = d() < 0.14 * (1 - rest), len = 7 + d() * 4 + rest * 4, wide = 0.8 + d() * 0.6 + rest * 0.9;
    follow(flow, x0, y0, len, 3, (x, y, angle, bend, k) => {
      if (y > SKY.high + 2 || y < SKY.low - 2) return false; const c = mix(mix(base, paint(x, y), 0.45), COOL, light ? 0.22 : 0);
      s.add(x, y, angle, len * 1.1, wide, bend * len / wide * 0.5, c, mix(c, paint(x, y + 3), 0.6), 0.7 - rest * 0.35, (start + k * 0.2) % 1, d());
    });
  }
  // Stars: one round dab with a short tick above and below.
  for (const [x, y, k] of STARS) { for (const [len, wide, c] of [[1.9, 0.2, COOL], [0.75, 0.7, ICE]] as const) s.add(x, y, 1.571 + 0.17, len * k, wide * k, 0, vary(c, d, 0.08), c, 0.9, d(), d()); }
  // The moon: a small cool disc of thick paint, and a halo of two rings of short dabs.
  for (const [r, n, k] of [[1.75, 26, 0.12], [1.35, 24, 0.26]] as const) for (let i = 0; i < n; i++) { const a = (i + d() * 0.5) / n * 6.283, x = MOON.x + Math.cos(a) * MOON.r * r, y = MOON.y + Math.sin(a) * MOON.r * r, c = mix(paint(x, y), PALE, k); s.add(x, y, a + 1.571 + (d() - 0.5) * 0.7, 1.7, 0.9, 0.3, c, mix(c, paint(x, y), 0.6), 0.8, d(), d()); }
  for (let i = 0; i < 120; i++) { const r = Math.sqrt(d()) * (MOON.r - 0.4), a = d() * 6.283, x = Math.cos(a) * r, y = Math.sin(a) * r, c = mix(ICE, ink("#9fb8dc"), step(0.5, 0.7, noise(x * 0.8 + 4, y * 0.8 + 8)) * 0.75); s.add(MOON.x + x, MOON.y + y, r > MOON.r * 0.6 ? a + 1.571 : 0.3 + (d() - 0.5) * 0.5, 1.3, 0.66, r > MOON.r * 0.6 ? 0.5 : 0.2, vary(c, d, 0.04, 0.02), mix(c, ICE, 0.5), 1, d(), d()); }
  // Clouds: rows of puffs. Each puff is a fan of round dabs, dark below and light where the moon meets it.
  for (const [cx, cy, half, high] of CLOUDS) {
    // Two or three big heaps on one flat foot, with small puffs between them.
    const near = Math.exp(-Math.hypot(cx - MOON.x, cy - MOON.y) / 16), tops = [-0.35 + d() * 0.3, 0.3 + d() * 0.35], heap = (u: number) => Math.max(...tops.map((t, i) => (i ? 0.72 : 1) * Math.exp(-(((u - t) / 0.3) ** 2))), 0.2 * (1 - u * u));
    const puffs = Array.from({ length: Math.round(half * 3.2) }, () => { const u = d() * 2 - 1, h = heap(u), k = Math.sqrt(d()); return { x: cx + u * half, y: cy + h * k * high * 1.5, r: high * (0.24 + 0.34 * h) * (0.8 + d() * 0.5), k }; }).sort((a, b) => b.y - a.y);
    for (const p of puffs) for (let i = 0; i < 11; i++) {
      const a = 3.3 - i / 10 * 3.5 + (d() - 0.5) * 0.25, r = p.r * (0.35 + 0.5 * d()), up = Math.sin(a) * r / p.r, c = mix(mix(paint(p.x, p.y), SHADE_, 0.45), mix(DUST, PALE, 0.15 + near * 0.6), clamp(0.05 + up * 0.55 + p.k * 0.22 + near * 0.12) * 0.8);
      s.add(p.x + Math.cos(a) * r * 1.3, p.y + Math.sin(a) * r * 0.85, a - 1.571, p.r * 1.05, p.r * 0.42, 0.55, vary(c, d, 0.07, 0.04), mix(c, paint(p.x, p.y), 0.35), 0.8, d(), d());
    }
    for (let i = 0; i < half * 3; i++) { const u = d() * 2 - 1, x = cx + u * half * 1.25, y = cy - 0.1 - d() * high * 0.35, c = mix(paint(x, y), SHADE_, 0.55); s.add(x, y, 0.05, 4 + d() * 4, 0.55, 0, c, mix(c, DUST, 0.3), 0.6, d(), d()); }
  }
  hills(s, d); return s;
}

function hills(s: Strokes, d: () => number): void {
  const rows = [{ top: far, a: ink("#35608f"), b: ink("#294c80"), n: 1500 }, { top: near, a: ink("#225468"), b: ink("#1c3c66"), n: 1500 }];
  for (const [r, row] of rows.entries()) {
    const list = Array.from({ length: row.n }, () => ({ x: d() * 360 - 180, k: d() })).sort((p, q) => p.k - q.k);
    for (const { x, k } of list) {
      const top = row.top(x), y = top - k * (top - SKY.low), slope = (row.top(x + 1) - row.top(x - 1)) / 2, c = vary(mix(row.a, row.b, clamp(k * 1.4 + (d() - 0.5) * 0.5)), d, 0.2);
      s.add(x, y - 0.2, Math.atan(slope) * (1 - k * 0.6) + (d() - 0.5) * 0.25, 3 + d() * 2, 0.62 + d() * 0.4, 0.1, k < 0.08 ? mix(c, DUST, 0.45) : c, mix(c, r ? ink("#2f7470") : COOL, 0.22), 0.8, d(), d());
    }
    // Hamlets: small roofs with a warm window, and a thin spire.
    for (const x of r ? [-52, -9, 24, 61, 102, 148, -164, -118, -80] : [14, 86, -140, -36]) for (let i = 0; i < 6; i++) {
      const hx = x + (i - 2.5) * 1.5 + d() * 0.6, y = row.top(hx) - 0.35, h = i === 2 && !r ? 2.6 : 0.8 + d() * 0.5, wall = vary(ink("#3d5592"), d, 0.2);
      s.add(hx, y + h / 2 - 0.2, 1.57, h, 1.0, 0, wall, dim(wall, 0.8), 0.7, 0, d()); s.add(hx - 0.35, y + h, 0.75, 1.0, 0.34, 0, ink("#6a4470"), ink("#93506a"), 0.9, 0, d()); s.add(hx + 0.35, y + h, -0.75, 1.0, 0.34, 0, ink("#4d3d77"), ink("#6a4470"), 0.9, 0, d());
      if (d() < 0.8) s.add(hx + (d() - 0.5) * 0.3, y + h * 0.45, 1.57, 0.5, 0.3, 0, ink("#ffc454"), ink("#ffe39a"), 1, 0, d());
    }
  }
}

const VERTEX = /* glsl */ `${SHADE}
varying vec2 vAt, vUv2; varying vec3 vDir;
void main() { vAt = uv; vUv2 = vec2((uv.x + 180.) / 360., (uv.y - (${SKY.low.toFixed(1)})) / ${(SKY.high - SKY.low).toFixed(1)}); vDir = position;
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uColor, uRelief; uniform vec2 uMoon; uniform vec3 uTop; varying vec2 vAt, vUv2; varying vec3 vDir;
void main() {
  vec4 c = texture2D(uColor, vUv2), r = texture2D(uRelief, vUv2);
  vec2 to = uMoon - vAt; to.x -= floor(to.x / 360. + .5) * 360.; float d = length(to);
  // Ridges catch the light of the moon, stroke by stroke. The slow wave runs along the chains of strokes.
  float ridge = dot((r.rg - .5) * 2., to / max(d, .01)), wave = .5 + .5 * sin(uTime * .55 - r.a * 6.283 * 2.);
  vec3 col = c.rgb * (1. + ridge * .60) * (.94 + .11 * wave + .06 * (r.b - .5));
  col += uKeyColor * (.04 * max(ridge, 0.) * c.a + .07 * exp(-d * .22));
  col *= 1. + .75 * (1. - smoothstep(2., 2.5, d));
  col = mix(col, uTop, smoothstep(${(SKY.high - 9).toFixed(1)}, ${SKY.high.toFixed(1)}, vAt.y));
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type Sky = { mesh: Mesh; dispose(): void };
export function createSky(painted: { color: Texture; relief: Texture }): Sky {
  const across = 72, ups = [SKY.low, 0, 6, 12, 20, 30, SKY.high, 60, 90], place: number[] = [], uv: number[] = [], index: number[] = [];
  for (const h of ups) for (let i = 0; i <= across; i++) { const a = (i / across * 360 - 180) * Math.PI / 180, e = h * Math.PI / 180; place.push(Math.sin(a) * Math.cos(e) * 50, Math.sin(e) * 50, -Math.cos(a) * Math.cos(e) * 50); uv.push(i / across * 360 - 180, h); }
  for (let j = 0; j < ups.length - 1; j++) for (let i = 0; i < across; i++) { const a = j * (across + 1) + i, b = a + across + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(place), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(index);
  const m = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, side: BackSide, depthWrite: false, uniforms: { ...look, uColor: { value: painted.color }, uRelief: { value: painted.relief }, uMoon: { value: new Vector2(MOON.x, MOON.y) }, uTop: { value: new Color().setRGB(0.006, 0.016, 0.075) } } });
  const mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1;
  return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
