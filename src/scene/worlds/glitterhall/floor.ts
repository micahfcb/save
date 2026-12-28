/** The dance floor: polished plum marble with a sun of inlaid gold, a border of fans, and the arches and lamps in its polish. The pool of the spotlight and the ring of sparkle are painted here too. Shadows come from a small picture. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { LIGHT } from "../../../worlds/glitterhall.ts";
import { SHADE, look } from "../../kit.ts";
import { HALL, vec } from "./glam.ts";
import { KEY } from "./light.ts";
import { POOL, pools } from "./spot.ts";

const HALF = 25, SIDE = 512;
function paintShade(spec: WorldSpec): DataTexture {
  const c = document.createElement("canvas"); c.width = c.height = SIDE; const g = c.getContext("2d", { willReadFrequently: true })!, kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; g.fillStyle = "#fff"; g.fillRect(0, 0, SIDE, SIDE); g.scale(SIDE / HALF / 2, SIDE / HALF / 2); g.translate(HALF, HALF); g.fillStyle = "#000"; g.globalAlpha = 0.85;
  for (const s of spec.solids) {
    const [x, , z] = s.pos;
    if (s.shape.kind === "box") {
      const co = Math.cos(s.turn), si = Math.sin(s.turn), w = s.shape.w / 2, d = s.shape.d / 2, at = (u: number, v: number, h: number): [number, number] => [x + u * co - v * si + kx * h, z + u * si + v * co + kz * h];
      for (let i = 0; i < 8; i++) { const h = s.h * i / 7; g.beginPath(); for (const p of [at(-w, -d, h), at(w, -d, h), at(w, d, h), at(-w, d, h)]) g.lineTo(...p); g.closePath(); g.fill(); } continue;
    }
    g.lineCap = "round"; g.lineWidth = s.shape.r * 2; g.beginPath(); g.moveTo(x, z); g.lineTo(x + kx * s.h * 0.7, z + kz * s.h * 0.7); g.stroke();
  }
  const j = spec.jail, h = j.h * 0.82, z0 = j.pos[2] - j.d / 2, z1 = j.pos[2] + j.d / 2; for (let i = 0; i < 8; i++) { const q = h * i / 7; g.fillRect(-j.w / 2 + kx * q, z0 + kz * q, j.w, z1 - z0); }
  const small = document.createElement("canvas"); small.width = small.height = SIDE / 4; const s = small.getContext("2d")!; s.imageSmoothingQuality = "high"; s.drawImage(c, 0, 0, small.width, small.height); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(small, 0, 0, SIDE, SIDE);
  const t = new DataTexture(new Uint8Array(g.getImageData(0, 0, SIDE, SIDE).data.buffer), SIDE, SIDE, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
const VERTEX = "varying vec3 vW; void main() { vW = vec3(position.x, 0., -position.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }";
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL}
${POOL}
uniform sampler2D uGlam, uShadow; varying vec3 vW;
vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
void main() {
  vec2 p = vW.xz; vec3 v = cameraPosition - vW; float off = length(v); v /= off;
  float r = length(p), px = fwidth(r) + .004, a = atan(p.x, -p.y), gold = 0.; vec4 s = texture2D(uGlam, p / 9.), t = texture2D(uGlam, p.yx / 3.7);
  #define LINE(d, w) (1. - smoothstep((w) - px, (w) + px, abs(d)))
  // Two marbles, in rays and rings.
  float rays = a / 6.28318 * 24., ray = abs(fract(rays) - .5), wide = max(r, .5) * 6.28318 / 24., odd = smoothstep(-px, px, (.25 - abs(fract(rays * .5) - .5)) * wide * 2.);
  float inside = 1. - smoothstep(8.6 - px, 8.6 + px, r), sun = smoothstep(17.4 - px, 17.4 + px, r); vec3 dark = ${vec("#2c1040")}, rose = ${vec("#571a52")}, col = mix(mix(dark, rose, odd * .85), mix(${vec("#4a1748")}, ${vec("#361344")}, odd), inside);
  gold = max(gold, LINE((ray - .5) * wide, .028) * step(3.1, r) * (1. - inside * .0) * (1. - sun));
  for (int i = 0; i < 4; i++) { float q = i == 0 ? 3.1 : i == 1 ? 8.6 : i == 2 ? 9.0 : 17.4; gold = max(gold, LINE(r - q, i == 2 ? .035 : .07)); }
  // The star in the middle.
  { float d = starAt(p, 2.75); col = mix(col, ${vec("#7a2258")}, 1. - smoothstep(-px, px, d)); gold = max(gold, LINE(d, .045)); gold = max(gold, LINE(d + .32, .02)); }
  // The border: fans, one beside the other, in two rows.
  if (r > 17.4 && r < 21.6) { for (int j = 1; j >= 0; j--) { float row = 17.4 + float(j) * 1.9, u = (a / 6.28318 * 36. + float(j) * .5), w = r * 6.28318 / 36.; vec2 q = vec2((fract(u) - .5) * w, r - row); float d = length(q); if (d < 1.9 && q.y > 0.) { float an = atan(q.x, q.y) * 4.; col = mix(col, mix(${vec("#661e58")}, ${vec("#3c1448")}, smoothstep(.35, .65, abs(fract(an) - .5) * 2.)), 1. - smoothstep(1.62 - px, 1.62 + px, d)); gold = max(gold, LINE(d - 1.62, .04)); gold = max(gold, LINE(d - .55, .03)); } } }
  gold = max(gold, LINE(r - 21.5, .09)); if (r > 21.5) col = mix(col, ${vec("#8a2c64")}, .8);
  col *= .84 + .32 * s.r; col = mix(col, col * 1.7 + .02, t.b * .35 * (1. - gold));
  float lamp = texture2D(uShadow, p / ${(HALF * 2).toFixed(1)} + .5).g; vec3 n = normalize(vec3((t.r - .5) * .03, 1., (s.r - .5) * .03));
  vec3 lit = uKeyColor * uKey.y * mix(.22, 1., lamp) + uFillUp + uFront * .4;
  // The polish: the hall upside down in it.
  vec3 m = hallMirror(reflect(-v, n), .16 + .1 * t.a); float edgeOn = pow(1. - max(v.y, 0.), 4.);
  vec3 out3 = col * lit + m * vec3(1., .78, .86) * (.035 + .36 * edgeOn) * mix(.55, 1., lamp);
  out3 = mix(out3, ${vec("#f2b860")} * (lit * .45 + hallMirror(reflect(-v, n), .5) * .8), gold * .9);
  // Soft dots of the great mirror ball, very slow.
  { float turn = a + uTime * .03; vec2 u = vec2(turn * 6.5, r * .42), c = floor(u), h = hash2(c), f = (u - c - .3 - .4 * h) * vec2(r / 6.5, 1. / .42); float d = length(f); out3 += mix(vec3(.75, .28, .5), vec3(.8, .55, .4), h.x) * (1. - smoothstep(.12, .62, d)) * .07 * step(.35, h.y) * smoothstep(3., 6., r); }
  // The spotlight.
  for (int i = 0; i < 2; i++) {
    vec4 pool = uPool[i]; if (pool.z < .004) continue;
    vec2 q = p - pool.xy; float d = length(q); if (d > 5.) continue;
    float b = atan(q.x, -q.y), scallop = ${LIGHT.toFixed(2)} + .13 * abs(cos(b * 6.)), in1 = 1. - smoothstep(scallop - .05 - px, scallop + px, d), full = step(fract(b / 6.28318 + 1.) * 12., pool.w);
    float shape = i == 0 ? starAt(q, 1.75) : heartAt(q, 2.1), gobo = 1. - smoothstep(-.10, .10, shape); vec3 beam = mix(vec3(1.22, .74, .80), vec3(1.55, 1.22, 1.02), smoothstep(${LIGHT.toFixed(2)}, .5, d));
    vec3 inner = (mix(col, vec3(.98, .84, .86), .90) * (.94 + .10 * s.r)) * beam * (.92 + .42 * gobo) + ${vec("#ffd9a0")} * LINE(shape, .05) * .35; inner = mix(inner, inner * ${vec("#ffc46a")}, gold * .45);
    out3 = mix(out3, inner, in1 * pool.z);
    // Its edge: a dark line, and a bright one inside it that turns to thick gold as far as the stars are on.
    float edge = d - scallop; out3 = mix(out3, vec3(.05, .012, .06), LINE(edge - .10, .07) * pool.z * .85); out3 = mix(out3, mix(vec3(1.25, 1.05, 1.1), vec3(1.7, 1.05, .28), full), LINE(edge + mix(.03, .06, full), mix(.05, .10, full)) * pool.z);
    out3 += vec3(.62, .30, .42) * (1. - smoothstep(0., 1.5, edge)) * (1. - in1) * .28 * pool.z;
  }
  if (uRing.w > .004) { vec2 q = p - uRing.xy; float d = length(q) - uRing.z, on = smoothstep(-2.4, 0., d) * (1. - smoothstep(0., .25, d)) * uRing.w; vec2 c = floor(p / .7), h = hash2(c); float dot1 = 1. - smoothstep(.06, .16 + .08 * h.y, length(p / .7 - c - .3 - .4 * h)); out3 += vec3(1.3, .72, .85) * on * (.30 + 1.5 * dot1) + vec3(1.6, 1.2, .8) * LINE(d, .09) * uRing.w; }
  out3 *= 1. - .45 * smoothstep(21.6, 23., r);
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(surface: Texture, spec: WorldSpec): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(27, 64), shadow = paintShade(spec), m = new ShaderMaterial({ name: "dance floor", uniforms: { ...look, ...pools, uGlam: { value: surface }, uShadow: { value: shadow } }, vertexShader: VERTEX, fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); shadow.dispose(); m.dispose(); } };
}
