/** The sandbox has a floor of opened cartons with tape, embossed tracks, and the shadow of the magnet with its ring. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, Vector4, type Texture } from "three";
import type { Tier, WorldSpec } from "../../../contract.ts";
import { PEDALS } from "../../../worlds/building.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { BOARD } from "./board.ts";
import { KEY, NOISE, RIM } from "./light.ts";

/** Half the picture of the ground in meters. */
const HALF = 28;
function roll(seed: number): () => number { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
/** r: tracks pressed into board. g: tape and labels. b: lines of white powder. a: how much light arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); g.lineCap = "round"; return g; }, r = roll(91);
  const high = sheet("#808080"), bits = sheet("#000"), chalk = sheet("#000"), light = sheet("#fff");
  // A pressed fold along each torn seam. Keep the magnet's landing clear.
  for(let i=-3;i<=3;i++){
    const x=4.95+10*i, z=7.34+12*i;
    high.fillStyle="#686868"; high.fillRect(x-.1,-28,.2,56); high.fillRect(-28,z-.1,56,.2);
    high.fillStyle="#bebebe"; high.fillRect(x+.09,-28,.115,56); high.fillRect(-28,z+.09,56,.115);
  }
  // Tracks: two bands with cleats, all along a way.
  const tracks = (points: [number, number][]) => { let way = 0; for (let i = 0; i < points.length - 1; i++) { const [ax, az] = points[i], [bx, bz] = points[i + 1], l = Math.hypot(bx - ax, bz - az), h = Math.atan2(bz - az, bx - ax); for (let d = 0; d < l; d += 0.27, way++) { const x = ax + (bx - ax) * d / l, z = az + (bz - az) * d / l; high.save(); high.translate(x, z); high.rotate(h); for (const s of [-0.72, 0.72]) { high.fillStyle = "rgba(30,30,30,.55)"; high.fillRect(-0.05, s - 0.25, 0.14, 0.5); high.fillStyle = "rgba(235,235,235,.42)"; high.fillRect(0.09, s - 0.25, 0.1, 0.5); } high.restore(); } } };
  const curve = (cx: number, cz: number, q: number, a: number, b: number) => Array.from({ length: 13 }, (_, i): [number, number] => { const k = a + (b - a) * i / 12; return [cx + Math.cos(k) * q, cz + Math.sin(k) * q * 0.8]; });
  tracks(curve(-2, 3, 8.6, 0.4, 2.6)); tracks(curve(10, -4, 9, 2.2, 4.3)); tracks(curve(-13, -3, 7, -1.2, 0.9)); tracks(curve(4, 17, 9, 3.4, 5.4)); tracks(curve(0, -13, 6, 0.2, 1.4));
  // Strips were pulled off the roller, leaving a rough saw-tooth edge.
  const tape=(x:number,z:number,width:number,a:number)=>{
    bits.save(); bits.translate(x,z); bits.rotate(a); bits.scale(width,width);
    bits.beginPath();
    for(const sign of [-1,1]) for(let j=0;j<=9;j++)
      bits.lineTo(sign*(1.52+.14*r()),(j/9-.5)*sign);
    bits.closePath(); bits.fillStyle="#eee"; bits.fill();
    bits.fillStyle="#c4c4c4";
    bits.fillRect(-1.52,.34,3.04,.065); bits.fillRect(-1.51,-.38,3.02,.064);
    bits.restore();
  };
  for(let i=-2;i<=1;i++) for(let j=-2;j<=1;j++){
    const x=4.95+10*i, z=7.34+12*j;
    tape(x,z-.73,.71+r()*.44,(r()-.5)*.52);
    tape(x-.41,z+.16,.48+r()*.23,1.23+r()*.34);
    tape(x-5.5,z,.72+r()*.19,1.34+r()*.48);
    tape(x,z-6.8,.65+r()*.22,(r()-.5)*.39);
  }
  // White powder, as on every building site: a dashed ring where they play, and a line from each pedal to the crane.
  chalk.strokeStyle = "#fff"; chalk.lineWidth = 0.26; chalk.setLineDash([1.5, 0.95]); chalk.beginPath(); chalk.arc(0, 1.2, 13.2, 0, 7); chalk.stroke(); chalk.setLineDash([]); chalk.lineWidth = 0.14;
  for (const [x, , z] of PEDALS) { chalk.beginPath(); chalk.arc(x, z, 1.75, 0, 7); chalk.stroke(); }
  chalk.globalCompositeOperation = "destination-out"; for (let i = 0; i < 700; i++) { const a = r() * 6.3, q = r() * 15; chalk.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.5})`; chalk.beginPath(); chalk.ellipse(Math.cos(a) * q, 1.2 + Math.sin(a) * q, 0.06 + r() * 0.3, 0.04 + r() * 0.12, r() * 3, 0, 7); chalk.fill(); } chalk.globalCompositeOperation = "destination-over"; chalk.fillStyle = "#000"; chalk.fillRect(-HALF, -HALF, HALF * 2, HALF * 2);
  // The long shadows of the evening.
  const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; light.fillStyle = light.strokeStyle = "rgba(0,0,0,.5)";
  for (const s of spec.solids) { const crane = s.look === "crane", h = Math.min(s.h, 5) * (s.look === "pile" ? 0.5 : 0.9), [x, , z] = s.pos, wide = s.shape.kind === "round" ? s.shape.r * 1.9 : Math.min(s.shape.w, s.shape.d) * (crane ? 0.7 : 1.1), half = s.shape.kind === "box" ? Math.max(0, s.shape.w - wide) / 2 : 0, c = Math.cos(s.turn), n = Math.sin(s.turn); light.lineWidth = wide; for (const k of [0, 0.35, 0.7, 1]) { const dx = kx * h * k, dz = kz * h * k; light.beginPath(); light.moveTo(x - c * half + dx, z - n * half + dz); light.lineTo(x + c * half + dx + 0.001, z + n * half + dz); light.stroke(); } }
  const j = spec.jail; for (let k = 0; k <= 8; k++) { const h = j.h * k / 8; light.fillStyle = "rgba(0,0,0,.4)"; light.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); } light.lineWidth = 2.2; light.strokeStyle = "rgba(0,0,0,.45)"; light.beginPath(); light.arc(0, 0, RIM, 0, 7); light.stroke();
  const soft = sheet("#fff"); soft.setTransform(1, 0, 0, 1, 0, 0); soft.drawImage(small(light.canvas, side / 128), 0, 0, side, side);
  const all = [high, bits, chalk, soft].map((g) => g.getImageData(0, 0, side, side).data), data = new Uint8Array(side * side * 4); for (let i = 0; i < data.length; i += 4) for (let k = 0; k < 4; k++) data[i + k] = all[k][i];
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${NOISE}
${BOARD}
uniform sampler2D uPlan; uniform vec4 uMagnet; varying vec3 vW;
const float PIXEL = ${(HALF * 2).toFixed(1)};
/** A horseshoe, open below. Its shadow says whose it is. */
float shoeAt(vec2 p, float r, float thick) { p.y += r * .25; vec2 q = vec2(abs(p.x), p.y); float bow = abs(length(q) - r) - thick, leg = max(abs(q.x - r) - thick, abs(q.y - r * .55) - r * .55); return p.y < 0. ? bow : leg; }
void main() {
  vec2 p = vW.xz, uv = p / PIXEL + .5; float far = distance(vW, cameraPosition); if (length(p) > ${(RIM - 0.2).toFixed(1)}) discard;
  vec4 plan = texture2D(uPlan, uv); float e = max(1.5 / float(SIDE), fwidth(uv.x)); vec3 n = vec3(0., 1., 0.);
  float lean = 2.6 * (1. - smoothstep(24., 46., far)); n.x -= (texture2D(uPlan, uv + vec2(e, 0.)).r - plan.r) * lean; n.z -= (texture2D(uPlan, uv + vec2(0., e)).r - plan.r) * lean;
  n=normalize(n);
  vec2 cell=(p-vec2(4.95,7.34))/vec2(10.,12.);
  vec2 id=floor(cell), edgeDist=abs(fract(cell+.5)-.5)*vec2(10.,12.);
  float fold=min(edgeDist.x,edgeDist.y), idInk=siteHash(id+8.);
  vec2 corrugation=mod(id.x+id.y,2.)<1.?p:p.yx;
  vec3 board=fibre(mix(vec3(.43,.251,.125),vec3(.634,.397,.196),idInk),corrugation*.42);
  float score=abs(fold-.24);
  float pxFold=min(.095,fwidth(fold));
  // Dotted knife guides, darker on the face nearest the join.
  float run=edgeDist.x<edgeDist.y?p.y:p.x;
  float knife=(1.-smoothstep(.018,.04+pxFold,score))*step(.36,fract(run*2.28));
  board=mix(board,vec3(.113,.052,.026),knife*.72);
  board*=.62+.38*smoothstep(.044,.134+pxFold,fold);
  board=mix(board,vec3(.91,.639,.34),smoothstep(.16,.79,plan.g)*(.6+.35*plan.g));
  board=mix(board,vec3(.982,.943,.868),smoothstep(.15,.75,plan.b)*.76);
  vec3 col=board*mix(shadeLight(vW,n)*vec3(.40,.45,.72),shadeLight(vW,n),plan.a);
  // The magnet: a clear shadow, and a ring of powder round it. The ring shines and runs while iron is under it. uMagnet: place, height, 0 to 1 how much it feels.
  vec2 m = p - uMagnet.xy; float d = length(m), px = fwidth(d) * 1.2, near = 1. - clamp(uMagnet.z / 6., 0., 1.), blur = mix(.30, .08, near); col *= 1. - .62 * (1. - smoothstep(-blur, blur, shoeAt(m, 1.05, .40))) * step(d, 3.); col *= 1. - .22 * (1. - smoothstep(1.9, 2.4, d));
  float t = atan(m.y, m.x) / 6.2832, on = uMagnet.w, ring = 1. - smoothstep(.10 + .05 * on, .10 + .05 * on + px + .02, abs(d - 2.3)), dash = mix(step(.28, fract(t * 14. + uTime * .06)), 1., on); vec3 paint = mix(vec3(.93, .90, 1.02), vec3(.30, 1.75, 1.15), on); col = mix(col, paint, ring * dash * (.70 + .30 * on));
  float runs = fract(d * .85 + uTime * 1.1); col += vec3(.10, .85, .55) * on * step(d, 2.3) * smoothstep(.62, .95, runs) * .55;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Floor = { mesh: Mesh; magnet: Vector4; dispose(): void };
export function createFloor(plan: Texture, tier: Tier, side: number): Floor {
  const magnet = new Vector4(0, 0, 6, 0), g = new CircleGeometry(RIM + 0.2, 64).rotateX(-Math.PI / 2);
  const m = new ShaderMaterial({ name: "sand", defines: { SIDE: side, ...(tier === "low" && { PLAIN: 1 }) }, uniforms: { ...look, uPlan: { value: plan }, uMagnet: { value: magnet } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT });
  const mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; mesh.renderOrder = -3; return { mesh, magnet, dispose() { g.dispose(); m.dispose(); } };
}
