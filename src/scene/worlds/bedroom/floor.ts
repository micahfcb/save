import { DRAFT } from "./drafting.ts";
/** The rug: a deep shag pile with woven stars, long tassels at its ends, and old floorboards around it. The remote control lies on it, drawn into the floor, so that signs and shades lie on top of it. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, RepeatWrapping, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { REMOTE, WAYS } from "../../../worlds/bedroom.ts";
import { SHADE, look } from "../../kit.ts";
import { BEAM, BED, LIGHT, n1 } from "./light.ts";
import { ROOM } from "./room.ts";

/** Half the plan in meters. The rug: half its size, its middle, the radius of its corners. */
const HALF = 27;
export const RUG = { w: 18.6, d: 18, z: 0.2, r: 5 };
/** Meters that the picture of the pile covers. */
const PILE = 5.2;

/** Three layers of threads that lie every way, the lower ones dark. r: height, g and b: where the thread leans, a: its own shade. It repeats. */
export function drawPile(even: number): DataTexture {
  const side = 512, height = new Uint8Array(side * side), data = new Uint8Array(side * side * 4); let s = 91; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < data.length; i += 4) { data[i] = 70; data[i + 1] = data[i + 2] = 128; data[i + 3] = 100; }
  const put = (x: number, y: number, h: number, dx: number, dy: number, own: number) => { const at = ((y % side + side) % side) * side + ((x % side + side) % side); if (h < height[at]) return; height[at] = h; const i = at * 4; data[i] = h; data[i + 1] = 128 + dx * 110; data[i + 2] = 128 + dy * 110; data[i + 3] = own; };
  // Each thread is a fat worm with a round back: as thick as the arm of a hero, for this is a rug seen by a toy.
  for (let k = 0; k < 2600; k++) {
    const layer = k / 2600; let x = roll() * side, y = roll() * side, a = roll() * 6.283; const long = 34 + roll() * 44, bend = (roll() - 0.5) * 0.09, own = 80 + roll() * 130, wide = 4.4 + roll() * 2.4, base = 70 + layer * 95;
    for (let i = 0; i < long; i++) { const t = i / long, w = wide * Math.min(1, Math.sqrt(Math.max(0, 1 - ((t - 0.12) / 0.88) ** 6))) * (0.75 + 0.25 * Math.sin(t * 3)), c = Math.cos(a), n = Math.sin(a); a += bend; x += c; y += n; for (let q = -w; q <= w; q += 0.6) { const e = q / Math.max(w, 0.5); put(Math.round(x - n * q), Math.round(y + c * q), base + 88 * Math.sqrt(1 - e * e * 0.92) * Math.sin(Math.PI * (0.12 + t * 0.62)), -c * 0.25 - n * e * 0.95, -n * 0.25 + c * e * 0.95, own); } }
  }
  const out = new DataTexture(data, side, side, RGBAFormat); out.wrapS = out.wrapT = RepeatWrapping; out.magFilter = LinearFilter; out.minFilter = LinearMipmapLinearFilter; out.generateMipmaps = true; out.anisotropy = even; out.needsUpdate = true; return out;
}

/** rgb: the colors of the wool and of the boards. a: how much of the torch arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (back: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = back; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; };
  const g = sheet("#5a3d30"), b = sheet("#fff"); let s = 5; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // Boards.
  for (let x = -HALF; x < HALF; x += 2.1) for (let z = -HALF - roll() * 9; z < HALF; z += 9.4) { const k = roll(); g.fillStyle = `hsl(${18 + k * 8} 30% ${20 + k * 8}%)`; g.fillRect(x + 0.04, z + 0.05, 2.02, 9.3); }
  const rug = (inset: number) => { const w = RUG.w - inset, d = RUG.d - inset, r = Math.max(0.5, RUG.r - inset); g.beginPath(); g.roundRect(-w, RUG.z - d, w * 2, d * 2, r); };
  rug(0); g.fillStyle = "#4e62a8"; g.fill(); rug(1.5); g.fillStyle = "#e3cfa9"; g.fill(); rug(2); g.fillStyle = "#c98aa0"; g.fill(); rug(2.45); g.fillStyle = "#e9d8b6"; g.fill();
  // Woven stars and rings, soft, so that whoever runs over them stays easy to see. Strong ones only outside of the field.
  const star = (x: number, z: number, r: number, c: string, turn = 0) => { g.fillStyle = c; g.strokeStyle = c; g.lineJoin = "round"; g.lineWidth = r * 0.22; g.beginPath(); for (let i = 0; i < 10; i++) { const a = turn + i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.5 : r; g.lineTo(x + Math.cos(a) * q, z + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); };
  const moon = (x: number, z: number, r: number, c: string, back: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); g.fillStyle = back; g.beginPath(); g.arc(x + r * 0.42, z - r * 0.16, r * 0.82, 0, 7); g.fill(); };
  const cream = "#e9d8b6"; for (const [x, z, r, t] of [[-7, -6.6, 1.5, 0.3], [4.6, -8.6, 1.2, -0.2], [7.6, -2.8, 1.5, 0.2], [-2, -2.6, 1.1, 0.5], [-9.6, 0.6, 1.1, 0.1], [2.8, -5.2, 0.7, 0], [10.4, 1.6, 0.9, 0.4]]) star(x, z, r, "#d9c3a6", t);
  moon(-12.6, -9.8, 2, "#8c9ccc", cream); star(13.4, -10.6, 1.4, "#8c9ccc", 0.2); star(-13.4, 8.6, 1.5, "#8c9ccc", 0.5); moon(13.2, 9.8, 1.9, "#8c9ccc", cream); star(-7.4, 13.2, 1.1, "#c98aa0", 0.1); star(7.4, 13.4, 1.1, "#c98aa0", -0.3);
  // Shades of everything that stands there, away from the torch, and softer the farther they reach.
  b.fillStyle = "#000"; const away = (x: number, z: number, r: number, h: number) => { const dx = x - BEAM.x, dz = z - BEAM.z, d = Math.hypot(dx, dz) || 1, long = Math.min(16, 3 + h * d / 9), wide = Math.min(1.5, r / d * long + r * 0.2), nx = -dz / d, nz = dx / d, ex = x + dx / d * long, ez = z + dz / d * long; b.beginPath(); b.moveTo(x + nx * r, z + nz * r); b.lineTo(ex + nx * (r + wide), ez + nz * (r + wide)); b.lineTo(ex - nx * (r + wide), ez - nz * (r + wide)); b.lineTo(x - nx * r, z - nz * r); b.fill(); b.beginPath(); b.arc(x, z, r, 0, 7); b.fill(); };
  for (const o of spec.solids) if (o.look !== "torch") away(o.pos[0], o.pos[2], o.shape.kind === "round" ? o.shape.r : Math.min(o.shape.w, o.shape.d) * 0.62, o.h);
  const j = spec.jail; for (const x of [-0.5, 0, 0.5]) away(j.pos[0] + x * j.w * 0.8, j.pos[2], j.d * 0.42, 5);
  const half = document.createElement("canvas"); half.width = half.height = side / 8; const q = half.getContext("2d")!; q.filter = "blur(2.2px)"; q.drawImage(b.canvas, 0, 0, half.width, half.height); b.setTransform(1, 0, 0, 1, 0, 0); b.imageSmoothingQuality = "high"; b.drawImage(half, 0, 0, side, side);
  const data = new Uint8Array(g.getImageData(0, 0, side, side).data.buffer), light = b.getImageData(0, 0, side, side).data; for (let i = 0; i < data.length; i += 4) data[i + 3] = light[i];
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const pads = Object.values(WAYS).map((d) => `d = min(d, length(q - vec2(${n1(d.x * REMOTE.arm)}, ${n1(d.z * REMOTE.arm)})) - ${n1(REMOTE.r + 0.42)});`).join(" ");
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${DRAFT}
${SHADE}
${LIGHT}
${ROOM}
uniform sampler2D uPlan, uPile; varying vec3 vW;
float rugAt(vec2 p) { vec2 d = abs(p - vec2(0., ${n1(RUG.z)})) - vec2(${n1(RUG.w - RUG.r)}, ${n1(RUG.d - RUG.r)}); return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - ${n1(RUG.r)}; }
/** The body of the remote control: four round places and what is between them, below 0 inside. Meters. */
float remoteAt(vec2 q) { float d = length(max(abs(q) - vec2(1.9), 0.)) - .55; ${pads} return d; }
void main() {
  vec2 p = vW.xz, q = p - vec2(${n1(REMOTE.x)}, ${n1(REMOTE.z)}); vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.), albedo, extra = vec3(0.); vec4 plan = texture2D(uPlan, p / ${n1(HALF * 2)} + .5);
  float edge = rugAt(p), px = length(fwidth(p)), far = smoothstep(.02, .09, px), body = remoteAt(q), open = 1.; vec3 wool = plan.rgb * plan.rgb;
  // Under the bed only the torch and the lamp of the jail reach the floor.
  float under = smoothstep(${n1(BED.front + 1.5)}, ${n1(BED.front - 5)}, p.y) * (1. - smoothstep(${n1(BED.half - 1)}, ${n1(BED.half + 2.5)}, abs(p.x))), glint = 0.;
  if (body < 0.) {
    // Blue plastic with a round edge, small dimples, and a seam.
    vec2 e = vec2(.02, 0.); float rim = 1. - smoothstep(-.42, -.05, body); vec2 lean = vec2(remoteAt(q + e.xy) - body, remoteAt(q + e.yx) - body) / .02; n = normalize(vec3(lean.x * (1. - rim) * 1.1, 1., lean.y * (1. - rim) * 1.1));
    float seam = smoothstep(.03, .05 + px, abs(body + .62)), dots = 1. - smoothstep(.05, .05 + px * 1.5, length(fract(q / .42) - .5) * .42); albedo = mix(vec3(.105, .165, .40), vec3(.19, .27, .56), smoothstep(-.60, -.64, body)) * (.72 + .28 * seam); albedo *= 1. - .25 * dots * (1. - far) * step(length(q), 1.7);
    glint = 1.; extra = roomAt(reflect(-v, n), .8) * (.10 + .9 * pow(1. - max(dot(n, v), 0.), 4.));
  } else if (edge < 0.) {
    vec4 t = texture2D(uPile, p / ${n1(PILE)}); vec2 lean = (t.gb - .5) * 2.; float h = mix(t.r, .60, far * .75);
    // The pile lies in broad strokes, as a hand has left it.
    float brush = sin(p.x * .52 + sin(p.y * .37) * 1.7) * sin(p.y * .44 + 1.3 + sin(p.x * .29) * 1.4); n = normalize(vec3(lean.x * .62 * (1. - far) + brush * .18, 1., lean.y * .62 * (1. - far) + brush * .12));
    float deep = smoothstep(.30, .92, h); albedo = wool * (.58 + .52 * deep) * (.90 + .24 * (t.a - .5) * (1. - far)) * (1. + .10 * brush); extra = wool * uKeyColor * .05 * deep; open = mix(1., .55, smoothstep(-.5, 0., edge)) * mix(.52, 1., smoothstep(0., .55, body));
  } else {
    // Boards, polished by many feet. Tassels lie on them at the two ends of the rug.
    float end = abs(p.y - ${n1(RUG.z)}) - ${n1(RUG.d)}, tuft = fract(p.x * 1.25) - .5, tassel = step(0., end) * (1. - smoothstep(1.15, 1.5, end + abs(tuft) * .5)) * smoothstep(.42, .30, abs(tuft + sin(p.x * 9.) * .05)) * step(abs(p.x), ${n1(RUG.w - RUG.r + 1)});
    albedo = mix(wool * 1.2, vec3(.62, .50, .36) * (.6 + .5 * abs(sin(p.x * 21. + end * 2.))), tassel); float shine = pow(1. - max(v.y, 0.), 5.); extra = (1. - tassel) * roomAt(reflect(-v, n), .7) * (.05 + .75 * shine); open = mix(.45, 1., smoothstep(0., 1.6, edge));
  }
  float warm = beamAt(p) * plan.a, moon = moonAt(p) * (1. - under); vec3 fill = (uFillUp * mix(1., .52, under) + uFront * .5) * open;
  vec3 light = fill + uKeyColor * (warm * 1.05 + .07) * max(dot(n, normalize(vec3(uKey.x, .75, uKey.z))) , 0.) * 1.25 + vec3(.34, .56, 1.15) * moon * .62 * max(dot(n, normalize(vec3(-.5, .8, .2))), 0.) + spotLight(vW, n) * .8;
  vec3 col = albedo * light + extra * mix(1., .5, under) + glint * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 60.) * .5;
  // Extension lines around the giant controller, sighting circles and ticks.
  float inkLine = ruleLine((body-1.05)*.125);
  float ticks = max(ruleLine(q.x*1.8),ruleLine(q.y*1.8));
  float measure = max(inkLine, ticks*(1.-smoothstep(.12,.26,abs(body-1.05))));
  float etch = ruleLine(length(q)/7.) * (.4+.6*step(.12,fract(atan(q.y,q.x)*5.09296)));
  vec3 sheet = blueprint(col,p*.28,1.);
  if(body>0.) {
    col = mix(col,sheet,.76);
    col=mix(col,vec3(.58,.94,1.),max(etch*.25,measure*.65));
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(plan: Texture, pile: Texture): { mesh: Mesh; dispose(): void } {
  const g = new CircleGeometry(90, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "shag rug", uniforms: { ...look, uPlan: { value: plan }, uPile: { value: pile } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
