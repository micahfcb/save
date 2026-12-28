/** The floor is a printing plate: dark glass with a fine grid, and on it the first layer of something huge, string beside string. The plates of the professor and the rings of the stands shine in the colors of the spools. */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RedFormat, ShaderMaterial, Vector4, type Texture } from "three";
import type { Tier, WorldSpec } from "../../../contract.ts";
import { PLATES, STANDS } from "../../../worlds/printlab.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { KEY, PLASTIC, RIM } from "./plastic.ts";

/** Half the picture of the ground in meters. */
const HALF = 28;
/** How much light arrives: soft shadows of everything that stands there. */
export function paintShadows(side: number, spec: WorldSpec): DataTexture {
  const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#fff"; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); g.lineCap = "round"; g.fillStyle = g.strokeStyle = "rgba(0,0,0,.42)"; const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1];
  for (const s of spec.solids) { const h = Math.min(s.h, 6) * 0.9, [x, , z] = s.pos, wide = s.shape.kind === "round" ? s.shape.r * 1.9 : Math.min(s.shape.w, s.shape.d) * 1.1, half = s.shape.kind === "box" ? Math.max(0, s.shape.w - wide) / 2 : 0, a = Math.cos(s.turn), n = Math.sin(s.turn); g.lineWidth = wide; for (const k of [0, 0.35, 0.7, 1]) { const dx = kx * h * k, dz = kz * h * k; g.beginPath(); g.moveTo(x - a * half + dx, z - n * half + dz); g.lineTo(x + a * half + dx + 0.001, z + n * half + dz); g.stroke(); } }
  const j = spec.jail; for (let k = 0; k <= 8; k++) { const h = j.h * k / 8; g.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); } g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, RIM, 0, 7); g.stroke();
  const soft = document.createElement("canvas"); soft.width = soft.height = side; const q = soft.getContext("2d", { willReadFrequently: true })!; q.drawImage(small(c, side / 96), 0, 0, side, side); const all = q.getImageData(0, 0, side, side).data, data = new Uint8Array(side * side); for (let i = 0; i < data.length; i++) data[i] = all[i * 4];
  const t = new DataTexture(data, side, side, RedFormat); t.unpackAlignment = 1; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PLASTIC}
uniform sampler2D uShade; uniform vec4 uRing[3], uGlow; varying vec3 vW;
void main() {
  vec2 p = vW.xz; float r = length(p), far = distance(vW, cameraPosition); if (r > ${(RIM - 0.2).toFixed(1)}) discard;
  float lit = texture2D(uShade, p / ${(HALF * 2).toFixed(1)} + .5).r, px = fwidth(p.x) + fwidth(p.y); vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.);
  // Dark glass with a grid, as on a cutting mat: a thin line every meter, a clear one every five.
  vec2 g1 = abs(fract(p + .5) - .5), g5 = abs(fract(p / 5. + .5) - .5) * 5.; float thin = (1. - smoothstep(.015, .015 + px, min(g1.x, g1.y))) * (1. - smoothstep(.10, .30, px)), bold = 1. - smoothstep(.04, .04 + px, min(g5.x, g5.y));
  vec3 glass = vec3(.018, .030, .085) + vec3(.02, .09, .13) * thin + vec3(.04, .22, .28) * bold;
  // The first layer: a huge gear of lilac plastic, laid string by string, in fields that run to and fro in turn.
  float a = atan(p.y - 1., p.x), rr = length(p - vec2(0., 1.)), tooth = 13.6 + .8 * smoothstep(-.35, .35, sin(a * 16.)), edge = rr - tooth, field = floor(a / .7854 + 8.4), ring = step(12.4, rr); vec2 way = mod(field, 2.) < .5 ? vec2(.7071, .7071) : vec2(.7071, -.7071);
  float along = ring > .5 ? rr : dot(p, way), s = along / .30, seen = 1. - smoothstep(.25, .8, fwidth(s)), wave = sin(s * 6.2832); vec3 bend = ring > .5 ? vec3(p.x, 0., p.y - 1.) / max(rr, 1e-3) : vec3(way.x, 0., way.y); vec3 m = normalize(n + bend * wave * .34 * seen);
  float big = labNoise(p * .35) * .6 + labNoise(p * 1.3) * .4; vec3 lilac = mix(vec3(.115, .10, .30), vec3(.19, .155, .42), big) * (1. - .20 * (.5 - .5 * cos(s * 6.2832)) * seen); if (ring > .5) lilac = mix(lilac, vec3(.03, .26, .34), .65);
  float on = 1. - smoothstep(0., px, edge), lip = (1. - smoothstep(.0, .10 + px, abs(edge))) * .5; vec3 base = mix(glass, lilac, on); n = normalize(mix(n, m, on));
  // Plates of glass where he prints, and a ring round each stand. uRing: place, color index, 1 when a spool is there. uGlow: his color, w how much.
  float plate = 9.; ${PLATES.map((q) => `plate = min(plate, length(p - vec2(${q[0].toFixed(2)}, ${q[2].toFixed(2)})) - 1.95);`).join(" ")} float inside = 1. - smoothstep(0., px, plate); vec2 cell = abs(fract(p * 2.) - .5); base = mix(base, vec3(.03, .13, .22) + vec3(.05, .22, .28) * (1. - smoothstep(.03, .03 + px * 2., min(cell.x, cell.y))) * (1. - smoothstep(.2, .5, px)), inside); n = normalize(mix(n, vec3(0., 1., 0.), inside));
  vec3 shine = vec3(0.); shine += mix(vec3(.10, .45, .55), uGlow.rgb * .8, uGlow.w) * (1. - smoothstep(.05, .05 + px, abs(plate))) * 1.2;
  ${STANDS.map((q, i) => `{ float d = length(p - vec2(${q[0].toFixed(2)}, ${q[2].toFixed(2)})); vec3 t = uRing[${i}].rgb; float w = uRing[${i}].w; shine += t * w * ((1. - smoothstep(.07, .07 + px, abs(d - 1.55))) * 1.5 + (1. - smoothstep(.3, 1.6, d)) * .22 + (1. - smoothstep(.05, .05 + px, abs(d - 1.55 - fract(uTime * .45) * 1.1))) * .5 * (1. - fract(uTime * .45))); }`).join("\n  ")}
  float face = max(dot(n, v), 0.), rim = pow(1. - face, 4.); vec3 to = reflect(-v, n); vec3 col = base * mix(shadeLight(vW, n) * vec3(.42, .44, .66), shadeLight(vW, n), lit) + lip * vec3(.10, .30, .42);
  // Neon from the walls lies on the plate, cyan on the left, pink on the right.
  float side = to.x / max(length(to.xz), .1); vec3 neon = mix(vec3(.10, .75, .95), vec3(.95, .25, .75), smoothstep(-.6, .6, side)); col += (neon * .55 + .15) * rim * mix(1.2, .55, on) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 70.) * .35 * lit; col += shine;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type Floor = { mesh: Mesh; rings: Vector4[]; glow: Vector4; dispose(): void };
export function createFloor(shade: Texture, tier: Tier): Floor {
  const rings = STANDS.map(() => new Vector4()), glow = new Vector4(), g = new CircleGeometry(RIM + 0.2, 64).rotateX(-Math.PI / 2);
  const m = new ShaderMaterial({ name: "printing plate", defines: { ...(tier === "low" && { PLAIN: 1 }) }, uniforms: { ...look, uShade: { value: shade }, uRing: { value: rings }, uGlow: { value: glow } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT });
  const mesh = new Mesh(g, m); mesh.name = "floor"; mesh.frustumCulled = false; mesh.renderOrder = -3; return { mesh, rings, glow, dispose() { g.dispose(); m.dispose(); } };
}
