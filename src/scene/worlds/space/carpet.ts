/** The floor of the hall: one engraved lens with a map of the sky. A silver compass lies in the middle, and the projector draws constellations on it with light. */
import { Vector4, CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, type Texture } from "three";
import type { Boss, WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { KEY } from "./light.ts";

/** Half the plan in meters. */
const HALF = 24;
/** The rings of brass. The cups of the planets stand on them. */
export const RINGS = [5.6, 9.85, 14.4, 18.2, 21.6];

type P = [number, number];
/** Pictures of the sky under the lens, upright for whoever looks at the jail. Places in meters. */
const FIGURES: { at: P[]; lines: P[] }[] = [
  // A rabbit.
  { at: [[-14.6, 5.4], [-13.2, 3.4], [-13.4, 0.8], [-12.4, 3.2], [-11.4, 1.2], [-11.7, 3.8], [-10.4, 5.2], [-11.2, 6.8], [-10.8, 9.6], [-13.8, 9.8], [-15.2, 7.8]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 0], [7, 0]] },
  // A rocket.
  { at: [[13.2, -1.4], [11.9, 1], [11.8, 4.2], [10.2, 6.4], [12, 5.8], [13.2, 7.6], [14.4, 5.8], [16.2, 6.4], [14.6, 4.2], [14.5, 1]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [1, 9], [4, 6]] },
  // A fish.
  { at: [[-15.4, -7.6], [-13.2, -9.6], [-10.4, -9.2], [-8.6, -10.6], [-8.4, -7], [-10.2, -8], [-12.8, -6.2]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [2, 5]] },
  // A crown.
  { at: [[8.8, -6.6], [8.4, -10.6], [10.2, -8.8], [11.6, -11.6], [13, -8.8], [14.8, -10.6], [14.4, -6.6]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },
  // A paper boat.
  { at: [[-4.8, 16.6], [-3.4, 19], [1.4, 19], [2.8, 16.6], [-1, 16.6], [-1, 12.8], [1.4, 16.6]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6]] },
];
/** r: engravings and brass, 0.5 silver and 1 brass. g: light of the constellations. b: a second blue in the glass. a: how much of the projector's light arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); g.lineCap = g.lineJoin = "round"; return g; };
  const metal = sheet("#000"), light = sheet("#000"), blue = sheet("#000"), lamp = sheet("#fff"), dot = (g: CanvasRenderingContext2D, x: number, z: number, r: number) => { g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  const star = (g: CanvasRenderingContext2D, x: number, z: number, n: number, out: number, inner: number, turn = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + turn, r = i % 2 ? inner : out; g.lineTo(x + Math.sin(a) * r, z - Math.cos(a) * r); } g.closePath(); };
  // Rings of brass with marks like a clock of the sky.
  metal.strokeStyle = metal.fillStyle = "#fff"; RINGS.forEach((r, i) => { metal.lineWidth = 0.13; metal.beginPath(); metal.arc(0, 0, r, 0, 7); metal.stroke(); if (i === 1 || i === 3) { const n = i === 1 ? 72 : 120; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, long = k % 6 ? 0.24 : 0.52; metal.lineWidth = k % 6 ? 0.05 : 0.09; metal.beginPath(); metal.moveTo(Math.sin(a) * r, Math.cos(a) * r); metal.lineTo(Math.sin(a) * (r + long), Math.cos(a) * (r + long)); metal.stroke(); } } });
  // The star in the middle: a compass of silver leaf, half of each ray filled.
  metal.strokeStyle = metal.fillStyle = "#808080"; for (const [n, out, inner, turn] of [[8, 5.1, 1.7, Math.PI / 8], [8, 5.3, 1.75, 0]] as const) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + turn, at = (q: number, r: number): P => [Math.sin(q) * r, -Math.cos(q) * r], long = i % 2 && !turn ? out * 0.8 : turn ? out * 0.62 : out; metal.lineWidth = 0.07; metal.beginPath(); for (const p of [at(a, long), at(a + Math.PI / n, inner), [0, 0] as P, at(a - Math.PI / n, inner)]) metal.lineTo(...p); metal.closePath(); metal.stroke(); metal.beginPath(); for (const p of [at(a, long), at(a + Math.PI / n, inner), [0, 0] as P]) metal.lineTo(...p); metal.closePath(); metal.fill(); }
  metal.fillStyle = "#000"; dot(metal, 0, 0, 1.05); metal.strokeStyle = "#808080"; metal.lineWidth = 0.09; metal.beginPath(); metal.arc(0, 0, 1.05, 0, 7); metal.stroke();
  // Small silver stars and moons are etched between the rings.
  let seed = 21; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; metal.fillStyle = "#808080";
  for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = 6.4 + 16.6 * Math.sqrt(roll()), x = Math.sin(a) * r, z = Math.cos(a) * r; if (RINGS.some((q) => Math.abs(q - r) < 0.55)) continue; if (i % 7 === 0) { dot(metal, x, z, 0.32); metal.fillStyle = "#000"; dot(metal, x + 0.14, z - 0.07, 0.27); metal.fillStyle = "#808080"; } else { star(metal, x, z, i % 3 ? 4 : 5, 0.13 + roll() * 0.15, 0.06, roll() * 3); metal.fill(); } }
  // A second blue: the bands between the rings take turns, and soft waves of nebula.
  blue.fillStyle = "#6a6a6a"; blue.beginPath(); blue.arc(0, 0, RINGS[1], 0, 7); blue.arc(0, 0, RINGS[0], 7, 0, true); blue.arc(0, 0, RINGS[3], 0, 7); blue.arc(0, 0, RINGS[2], 7, 0, true); blue.fill("evenodd");
  for (const { at, lines } of FIGURES) { light.strokeStyle = light.fillStyle = "#fff"; light.lineWidth = 0.085; for (const [a, b] of lines) { const [ax, az] = at[a], [bx, bz] = at[b], l = Math.hypot(bx - ax, bz - az), k = 0.38 / l; light.beginPath(); light.moveTo(ax + (bx - ax) * k, az + (bz - az) * k); light.lineTo(bx - (bx - ax) * k, bz - (bz - az) * k); light.stroke(); } at.forEach(([x, z], i) => { star(light, x, z, 4, 0.42 + (i % 3) * 0.1, 0.11); light.fill(); dot(light, x, z, 0.15); }); }
  // Soft shadows of everything that stands here.
  const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; lamp.fillStyle = lamp.strokeStyle = "#000"; for (const s of spec.solids) { const h = s.h * 0.85, [x, , z] = s.pos; lamp.lineWidth = s.shape.kind === "round" ? s.shape.r * 1.7 : 1.5; if (s.shape.kind === "round") { lamp.beginPath(); lamp.moveTo(x, z); lamp.lineTo(x + kx * h, z + kz * h); lamp.stroke(); continue; } const c = Math.cos(s.turn), n = Math.sin(s.turn), w = s.shape.w / 2 - 0.6; for (let k = 0; k <= 6; k++) { const q = k / 6 * h; lamp.beginPath(); lamp.moveTo(x - w * c + kx * q, z - w * n + kz * q); lamp.lineTo(x + w * c + kx * q, z + w * n + kz * q); lamp.stroke(); } }
  const j = spec.jail; for (let k = 0; k <= 12; k++) { const h = j.h * k / 12; lamp.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); } for (const p of spec.props) { lamp.lineWidth = 0.8; lamp.beginPath(); lamp.moveTo(p.pos[0], p.pos[2]); lamp.lineTo(p.pos[0] + kx, p.pos[2] + kz); lamp.stroke(); }
  lamp.setTransform(1, 0, 0, 1, 0, 0); lamp.drawImage(small(lamp.canvas, side / 128), 0, 0, side, side);
  const get = (g: CanvasRenderingContext2D) => g.getImageData(0, 0, side, side).data, data = new Uint8Array(get(metal).buffer), l = get(light), b = get(blue), s = get(lamp); for (let i = 0; i < data.length; i += 4) { data[i + 1] = l[i]; data[i + 2] = b[i]; data[i + 3] = s[i]; }
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uPlan;
uniform vec4 uGlass[6], uType[6], uEclipse;
varying vec3 vW;

// Light is focused into curves by the scalloped edge of the large lens.
// The shorter wavelengths meet a little nearer the axis.
vec3 caustic(float d, float spread) {
  vec3 u = vec3(d-spread, d, d+spread);
  vec3 v = u*u;
  return vec3(.91,.79,1.) / (vec3(1.)+v*72.) + vec3(.33,.4,.71)/(vec3(1.)+v*3.);
}
vec3 lampColor(int i) {
  if (uType[i].y>=0.) return vec3(.6,.7,1.);
  if (uType[i].x>.5) return vec3(2.9,.42,.01);
  if (i == 0 || i == 5) return vec3(1.,.12,.42);
  if (i == 1) return vec3(1.,.56,.06);
  if (i == 4) return vec3(.45,.18,1.);
  return vec3(.015,.85,1.);
}
// Work in the reflected ray's frame so the reflection follows each kick.
// A soft-edged disc keeps this inexpensive on a phone.
vec3 silvered(vec3 v, vec3 col) {
  vec3 ray = vec3(-v.x,v.y,-v.z);
  for (int i=0;i<6;i++) {
    vec4 g = uGlass[i];
    vec3 c = g.xyz-vW;
    vec3 hit = c-ray*max(0.,dot(c,ray));
    float r = dot(hit,hit)/(.001+g.w*g.w);
    float caust = dot(c.xz+vec2(.54,-.43),c.xz+vec2(.54,-.43));
    vec3 tint = lampColor(i);
    float f = (1.-smoothstep(.35,1.61,r))*.21;
    f += .09*(1.-smoothstep(.0,.35,abs(r-.69)));
    col += g.w * (tint*(f+.55/(1.+3.*caust)) + vec3(.39,.55,.71)*f*max(0.,hit.y+.4));
  }
  vec3 c = uEclipse.xyz-vW;
  vec3 q = (c-ray*max(0.,dot(c,ray)))/max(.001,uEclipse.w);
  float d = dot(q,q);
  float mask = (1.-smoothstep(.07,1.5,d))*smoothstep(.06,.42,uEclipse.w);
  col = mix(col,vec3(.013,.003,.038)+vec3(.33,.07,.017)*smoothstep(.46,1.,d),.72*mask);
  return col+vec3(.38,.031,.135)*mask*(1.-smoothstep(.02,.35,abs(q.y-.25)));
}
void main() {
  vec2 p = vW.xz;
  float r = length(p);
  vec3 v = normalize(cameraPosition-vW);
  // An etched top face with a second star map well below it. A shift
  // in viewpoint slides the two images past each other.
  vec2 bent = p-v.xz*(.56+.023*r);
  vec4 plan = texture2D(uPlan,p/48.+.5), below = texture2D(uPlan,bent/48.+.5);
  float a = atan(p.y,p.x+.00001);
  float edge = 1.-max(0.,v.y);
  float outer = smoothstep(4.5,14.,r);
  float slow = uTime*.17;
  float arc = sin(a*6.+slow*.33);
  float lobes = sin(3.*a+.11*slow);
  float nebula = .5+.5*sin(bent.y*.33+.38*bent.x+2.*lobes);
  vec3 col = mix(vec3(.002,.009,.048),vec3(.022,.013,.115),nebula);
  col += vec3(.002,.032,.067)*below.b;
  col += vec3(.006,.070,.138)*edge*edge;
  // Images of the mullions and lamps in the outer rim.
  vec2 reflected = p - v.xz * (4.2/max(.22,v.y));
  float panes = abs(fract(atan(reflected.y,reflected.x)*2.86479)-.5);
  float l = length(reflected);
  float w = 1.-smoothstep(0.,.13,abs(panes-.38));
  float top = smoothstep(19.,29.,l);
  col += mix(vec3(.019,.009,.056),vec3(.006,.075,.154),w)*top;
  col += vec3(.17,.083,.014)*(1.-smoothstep(.08,1.25,abs(l-27.)))*(.3+w);
  // Broad colored pools and fine high-intensity lines. Keep their
  // brightest foci clear of the center and the pull warnings.
  float cusp = r - 14.37 - 2.8*arc - .86*lobes;
  float wave = r - 10.45 + 2.3*arc + 1.72*sin(4.*a+.18*slow);
  col += caustic(cusp,.32+.14*arc)*(.16+.29*lobes*lobes)*outer;
  col += caustic(wave,.25)*(.16+.25*nebula)*outer;
  col += caustic(r-19.+sin(9.*a+.23*slow),.16)*.27;
  col += vec3(.014,.068,.115)*arc*arc*outer*nebula;
  float silver = smoothstep(.19,.46,plan.r)*(1.-smoothstep(.54,.87,plan.r));
  float gold = smoothstep(.65,.98,plan.r);
  col += vec3(.03,.14,.23)*below.r + vec3(.12,.47,.64)*below.g;
  col += vec3(.12,.55,.65)*plan.g*(.36+.18*cos(r*.4-slow));
  col *= .61+.39*plan.a;
  col += spotLight(vW,vec3(0.,1.,0.))*.17;
  col = silvered(v,col);
  col = mix(col,vec3(.062,.19,.32)+vec3(.18,.25,.28)*nebula,silver*.68);
  col = mix(col,mix(vec3(.24,.115,.048),vec3(.91,.56,.23),.5+.5*sin(6.*a+.28*slow+.24*r)),gold*.79);
  col *= 1.-.55*smoothstep(19.5,23.5,r);
  if (r > 23.6) col = vec3(.006,.005,.035);
  gl_FragColor=vec4(shadeFinish(col,vW),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createLens(plan: Texture, planets: { centers: Vector4[]; kinds: Vector4[] }) {
  const g = new CircleGeometry(60, 48).rotateX(-Math.PI / 2), eclipse = new Vector4(0, 0, 0, 0);
  const m = new ShaderMaterial({
    name: "silvered star lens", uniforms: { ...look, uPlan: { value: plan }, uGlass: { value: planets.centers }, uType: { value: planets.kinds }, uEclipse: { value: eclipse } },
    vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT,
  });
  const mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false;
  return {
    mesh,
    reflect(b: Boss | null | undefined) {
      if (!b || b.id !== "blackhole" || b.act === "jailed" || b.act === "carried") { eclipse.w = 0; return; }
      const size = b.size * (b.act === "enter" ? Math.min(1, b.t / 1.1) : 1);
      eclipse.set(b.pos[0], b.pos[1]+2*size, b.pos[2], 1.44*size);
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
