/** The floor of the fair: parquet with gold and silver fans radiating from a wind rose in the middle outward, and all of the lamps in them. */
import { BufferAttribute, BufferGeometry, CanvasTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, ShaderMaterial, type Texture } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { FAIR } from "./fair.ts";
import { HALL, KEY } from "./light.ts";

const HALF = 26;
/** r: how much of the light arrives. g: how near a thing stands, so nothing is mirrored there. b: the warm light around lamps. */
function paint(side: number, spec: WorldSpec): CanvasTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); return g; };
  const light = sheet("#fff"), near = sheet("#000"), warm = sheet("#000"), kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; light.filter = `blur(${side / 100}px)`; near.filter = `blur(${side / 170}px)`; near.fillStyle = near.strokeStyle = "#fff"; light.lineCap = "round"; light.strokeStyle = light.fillStyle = "#000";
  for (const s of spec.solids) {
    const [x, , z] = s.pos, h = s.h * 0.8; light.globalAlpha = 0.7;
    if (s.shape.kind === "round") { light.lineWidth = s.shape.r * 1.7; light.beginPath(); light.moveTo(x, z); light.lineTo(x + kx * h, z + kz * h); light.stroke(); near.beginPath(); near.arc(x, z, s.shape.r * 1.05, 0, 7); near.fill(); }
    else { const c = Math.cos(s.turn), n = Math.sin(s.turn); for (let k = 0; k <= 6; k++) { light.save(); light.transform(c, n, -n, c, x + kx * h * k / 6, z + kz * h * k / 6); light.fillRect(-s.shape.w / 2, -s.shape.d / 2, s.shape.w, s.shape.d); light.restore(); } near.save(); near.transform(c, n, -n, c, x, z); near.fillRect(-s.shape.w / 2 - 0.1, -s.shape.d / 2 - 0.1, s.shape.w + 0.2, s.shape.d + 0.2); near.restore(); }
    if (s.look !== "drum") { const fx = -Math.sin(s.turn) * 1.9, fz = Math.cos(s.turn) * 1.9, g = warm.createRadialGradient(x + fx, z + fz, 0.3, x + fx, z + fz, 5); g.addColorStop(0, "rgba(255,255,255,.8)"); g.addColorStop(0.5, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)"); warm.fillStyle = g; warm.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); }
  }
  const j = spec.jail; light.globalAlpha = 0.7; light.fillRect(j.pos[0] - j.w / 2, j.pos[2] - j.d / 2, j.w, j.d + kz * -2); near.fillRect(j.pos[0] - j.w / 2, j.pos[2] - j.d / 2, j.w, j.d);
  const a = light.getImageData(0, 0, side, side), b = near.getImageData(0, 0, side, side).data, c = warm.getImageData(0, 0, side, side).data; for (let i = 0; i < a.data.length; i += 4) { a.data[i + 1] = b[i]; a.data[i + 2] = c[i]; } light.putImageData(a, 0, 0);
  const t = new CanvasTexture(light.canvas); t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return t;
}
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${FAIR}
uniform sampler2D uPlan, uGrain; varying vec3 vW;
void main() {
  vec3 v = normalize(cameraPosition - vW); vec2 p = vW.xz; vec4 g = texture2D(uGrain, p / 2.7), wide = texture2D(uGrain, p / 15.); float r = max(length(p), .01), a = atan(p.x, -p.y), px = length(fwidth(p));
  vec4 plan = r < 25.8 ? texture2D(uPlan, p / ${(HALF * 2).toFixed(1)} + .5) : vec4(1., 0., 0., 1.);
  // Long, blue-black panes with a pattern of inlaid fans. Keep the space where
  // the two footprints appear dark. Put the widest brass bands at the perimeter.
  vec3 dark = vec3(.006,.009,.027), pale = vec3(.019,.034,.083);
  float sector = a*3.819719, fold = fract(sector) - .5;
  float blade = abs(fold) * r * .2618, join = abs(fract((r + blade*.82)/3.)-.5)*3.;
  float line = min(.1309*r-blade,join);
  float glint = smoothstep(.25,.45,abs(fold));
  float repeat_ = smoothstep(.13,.66,fract(sector));
  vec3 albedo = mix(dark,pale,(.34+.52*repeat_+.14*glint)*(.87+.22*wide.r));
  float gold = .14 * (1.-smoothstep(.024,.024+px,line)) * smoothstep(2.5,5.,r);
  if (r<3.1) {
    float petal = abs(fract(a*1.2732395)-.5)*2.;
    float length_ = 1.14+1.78*petal;
    albedo = mix(dark,mix(vec3(.12,.079,.065),pale,step(.5,fract(a*1.2732395))),1.-smoothstep(length_-px,length_+px,r));
    gold = max(gold,.45*(1.-smoothstep(.027,.027+px,abs(length_-r))));
  }
  if (r>14.) {
    float blade_ = abs(fract(a*2.864789)-.5);
    float y = r-14., x = blade_*r*.349066;
    float fringe = y-.78*x;
    float ray = fract(x/(y+.1)*5.2);
    float mask = smoothstep(.0,.25,fringe)*(1.-smoothstep(5.2,5.55,y+x*.43));
    albedo = mix(albedo,mix(dark,vec3(.09,.13,.22),step(.5,ray)),mask*.82);
    gold = max(gold,max(.43*mask*(1.-smoothstep(.01,.08,abs(ray-.5))),.67*(1.-smoothstep(.046,.046+px,abs(fringe)))));
  }
  gold = max(gold,.40*(1.-smoothstep(.044,.044+px,abs(r-3.07))));
  gold = max(gold,1.-smoothstep(.06,.06+px,abs(abs(r-21.)-.25)));
  albedo = mix(albedo,vec3(.48,.265,.067),gold);
  float outer = smoothstep(${(HALL.r + 1).toFixed(1)}, ${(HALL.r + 2).toFixed(1)}, r); albedo = mix(albedo, vec3(.026, .015, .044) * (.7 + .6 * wide.r), outer);
  // Polished: the lamps, the mirrors and the night lie in it, a little shaken by the hand that polished it.
  vec3 n = normalize(vec3(sin(p.x * 1.3 + p.y * .7) * .0035, 1., sin(p.y * 1.1 - p.x * .6) * .0035)), back = fairAt(vec3(p.x, 0., p.y), reflect(-v, n), .14 + .08 * g.g); float up = max(v.y, 0.), fresnel = (.07 + .49 * pow(1. - up, 3.)) * (.40+.60*smoothstep(8.,17.,r));
  vec3 light = shadeLight(vW, vec3(0., 1., 0.)) - uKeyColor * max((uKey.y + .18) / 1.18, 0.) * (1. - plan.r) * .85; light += vec3(1.25, .62, .22) * plan.b * .55; light += vec3(.16, .16, .26) * exp(-r * r * .006);
  vec3 col = albedo * light + mix(back, back * vec3(1.2, .85, .4), gold) * fresnel * (1. - .85 * plan.g) * (1. - .8 * outer) * (.62 + .38 * plan.r);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(grain: Texture, spec: WorldSpec, low: boolean): { mesh: Mesh; bytes: number; dispose(): void } {
  const side = low ? 512 : 1024, plan = paint(side, spec), m = new ShaderMaterial({ name: "tiles", uniforms: { ...look, uPlan: { value: plan }, uGrain: { value: grain } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), g = new BufferGeometry(), n = 40, p = [0, 0, 0], index: number[] = [];
  for (const r of [26, 80]) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; p.push(Math.sin(a) * r, 0, -Math.cos(a) * r); } for (let i = 0; i < n; i++) { const a = 1 + i, b = a + n + 1; index.push(0, a + 1, a, a, a + 1, b, a + 1, b + 1, b); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(index); m.side = 2; const mesh = new Mesh(g, m); mesh.name = "floor"; return { mesh, bytes: side * side * 5.4, dispose() { g.dispose(); m.dispose(); plan.dispose(); } };
}
