/** Polished tiles in cream and sea green, with the badge of the station in the middle. The evening falls through the open doors in long warm patches, and the floor mirrors the hall. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RedFormat, ShaderMaterial, Vector4, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { HALL, HALL_GLSL, KEY } from "./hall.ts";

/** Half the picture of the ground in meters. */
const HALF = 28;
/** How much light arrives: soft shadows of everything that stands there. */
export function paintShadows(side: number, spec: WorldSpec): DataTexture {
  const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#fff"; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); g.lineCap = "round"; g.fillStyle = g.strokeStyle = "rgba(0,0,0,.42)"; const kx = -KEY[0] / KEY[1] * 0.8, kz = -KEY[2] / KEY[1] * 0.8;
  for (const s of spec.solids) {
    const h = Math.min(s.h, 5) * 0.9, [x, , z] = s.pos; if (s.shape.kind === "box") { const { w, d } = s.shape; for (const k of [0, 0.35, 0.7, 1]) { g.save(); g.translate(x + kx * h * k, z + kz * h * k); g.rotate(s.turn); g.fillRect(-w / 2, -d / 2, w, d); g.restore(); } }
    else { g.lineWidth = s.shape.r * 1.9; g.beginPath(); g.moveTo(x, z); g.lineTo(x + kx * h, z + kz * h); g.stroke(); g.stroke(); }
  }
  const j = spec.jail; for (let k = 0; k <= 8; k++) { const h = j.h * k / 8; g.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); } g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, HALF - 0.8, 0, 7); g.stroke();
  const soft = document.createElement("canvas"); soft.width = soft.height = side; const q = soft.getContext("2d", { willReadFrequently: true })!; q.drawImage(small(c, side / 96), 0, 0, side, side); const all = q.getImageData(0, 0, side, side).data, data = new Uint8Array(side * side); for (let i = 0; i < data.length; i++) data[i] = all[i * 4];
  const t = new DataTexture(data, side, side, RedFormat); t.unpackAlignment = 1; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
/** So many puddles at a time. */
export const PUDDLES = 4;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL_GLSL}
uniform sampler2D uShade; uniform vec4 uPool[${PUDDLES}], uBeam; varying vec3 vW;
void main() {
  vec2 p = vW.xz; float r = length(p), lit = r < ${HALF - 0.5} ? texture2D(uShade, p / ${(HALF * 2).toFixed(1)} + .5).r : .45, px = fwidth(p.x) + fwidth(p.y); vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.);
  // Tiles of 1.6 m. Each has its own shade, and lies a little askew, so that the mirror breaks at its edge.
  vec2 t = p / 1.6, id = floor(t), f = abs(fract(t) - .5), pw = fwidth(t) + 1e-4; float far = smoothstep(.25, .8, max(pw.x, pw.y)), own = mix(hallHash(id), .5, far), odd = mod(id.x + id.y, 2.); vec2 e = smoothstep(vec2(.0), pw, .5 - f); float even = mix(odd > .5 ? 1. - .5 * (1. - min(e.x, e.y)) : .5 * (1. - min(e.x, e.y)), .5, far);
  vec3 c = mix(vec3(.60, .50, .39), vec3(.075, .235, .25), even) * (.90 + .20 * own); c *= .94 + .12 * hallNoise(p * 2.7 + own * 9.);
  float joint = smoothstep(.482 - max(pw.x, pw.y), .490, max(f.x, f.y)) * (1. - smoothstep(.02, .10, max(pw.x, pw.y)));
  // The badge: a wide navy ring with gold edges, and a drop of water in a star with eight points.
  vec2 q = p - vec2(0., 1.2); float d = length(q), a = atan(q.x, -q.y), on = 1. - smoothstep(6.0 - px, 6.0, d);
  vec3 navy = vec3(.030, .075, .19), gold = vec3(.80, .50, .13), cream = vec3(.74, .66, .54); vec3 badge = navy; float inside = 1. - smoothstep(4.4 - px, 4.4, d); float w = .7853982, b = mod(a + w * .5, w) - w * .5, star = d * cos(b) - 4.15 * mix(.72, 1., 1. - smoothstep(0., .36, abs(b))) ; badge = mix(badge, vec3(.10, .27, .30), inside); badge = mix(badge, cream, 1. - smoothstep(-px, px, star));
  badge = mix(badge, gold, 1. - smoothstep(.10, .10 + px, abs(star + .22))); vec2 m = vec2(q.x, -q.y); float drop = m.y < .3 ? length(m) - 1.75 : length(vec2(m.x, 0.)) - 1.75 * max(0., 1. - (m.y + .0) / 3.1) * .98; badge = mix(badge, vec3(.07, .27, .62), 1. - smoothstep(-px, px, drop)); badge = mix(badge, vec3(.55, .78, .92), (1. - smoothstep(-px, px, length(m - vec2(-.55, -.45)) - .42)) * step(drop, 0.));
  badge = mix(badge, gold, 1. - smoothstep(.09, .09 + px, min(abs(d - 5.92), abs(d - 4.45)))); float dots = (mod(a + .09817, .19635) - .09817) * 5.18; badge = mix(badge, gold, (1. - smoothstep(.13, .13 + px, length(vec2(dots, d - 5.18))))); c = mix(c, badge, on); joint *= 1. - on;
  c *= 1. - .45 * joint; float wet = 0.; for (int i = 0; i < ${PUDDLES}; i++) { vec4 s = uPool[i]; float k = length(p - s.xy) / max(s.z, .01) + (hallNoise(p * 1.9 + s.xy) - .5) * .5; wet = max(wet, (1. - smoothstep(.72, .86, k)) * s.w); }
  n = normalize(vec3((own - .5) * .05 + (hallNoise(p * 1.3) - .5) * .03, 1., (hallHash(id + 7.) - .5) * .05 * (1. - on))); vec2 wave = wet * vec2(sin(p.x * 5. + uTime * 4.), cos(p.y * 5. + uTime * 3.4)) * .03; n = normalize(n + vec3(wave.x, 0., wave.y));
  c *= mix(1., .62, wet);
  // Evening light through the doors: from here toward the low sun, does one get out through a door?
  vec2 k = normalize(uKey.xz); float h = dot(p, k), out_ = -h + sqrt(max(h * h - (r * r - ${(HALL.r * HALL.r).toFixed(1)}), 0.)); vec2 bay = bayAt(p + k * out_); float soft = .15 + out_ * .022, patch_ = mod(bay.x, 2.) > .5 ? 1. - smoothstep(-soft, soft, archAt(bay.y, out_ * .30)) : 0.; patch_ *= smoothstep(.45, 1., lit);
  vec3 light = (uFillUp * .95 + uFront * .55 + uKeyColor * .10) * mix(vec3(.50, .48, .62), vec3(1.), lit) + vec3(1.55, .84, .40) * patch_;
  // The lamps on the truck go round slowly. Their light walks over the floor. uBeam: place, 0, strength.
  vec2 to = p - uBeam.xy; float ta = uTime * 1.25, sweep = pow(max(dot(to / max(length(to), .5), vec2(sin(ta), cos(ta))), 0.), 14.); light += vec3(.10, .34, .85) * sweep * uBeam.w * (1. - smoothstep(3., 17., length(to)));
  float edge = pow(1. - max(dot(n, v), 0.), 4.); vec3 seen = hallAt(vW, reflect(-v, n)); vec3 col = c * light + seen * (.035 + .52 * edge + wet * .16) * mix(.7, 1., lit) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 140.) * (.35 + wet) * lit;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Floor = { mesh: Mesh; pools: Vector4[]; dispose(): void };
/** `beam`: where the lamps of the truck are. */
export function createFloor(shade: Texture, beam: readonly [number, number]): Floor {
  const pools = Array.from({ length: PUDDLES }, () => new Vector4(0, 0, 1, 0)), g = new CircleGeometry(HALL.r + 14, 64).rotateX(-Math.PI / 2);
  const m = new ShaderMaterial({ name: "tiles", uniforms: { ...look, uShade: { value: shade }, uPool: { value: pools }, uBeam: { value: new Vector4(beam[0], beam[1], 0, 1) } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT });
  const mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; mesh.renderOrder = -3; return { mesh, pools, dispose() { g.dispose(); m.dispose(); } };
}
