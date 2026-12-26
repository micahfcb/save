/** The floor of the tower: painted boards, worn by many feet, and flat cogs let into them. The great cog in the middle turns at the end of the fight, and all the others turn with it. The sun throws the picture of the dial over it. */
import { CanvasTexture, CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, Vector4, type Texture } from "three";
import type { Tier, WorldSpec } from "../../../contract.ts";
import { PLATE } from "../../../sim/bosses/clock.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { KEY } from "./light.ts";
import { drawDial } from "./stuff.ts";

/** Half the plan in meters. */
const HALF = 24;
type Flat = { x: number; z: number; r: number; n: number; /** Turns this much for each turn of the great one. */ ratio: number; from: number };
const TEETH = 48, PITCH = PLATE.r / TEETH;
/** The cogs in the floor: each is driven by an earlier one, in this direction (0 is toward the camera, a quarter turn is right), with so many teeth. */
const TRAIN: [number, number, number][] = [[0, 0.62, 16], [0, 1.72, 22], [0, 2.75, 14], [0, -0.42, 20], [0, -1.45, 14], [0, -2.45, 24], [1, 1.35, 24], [4, 0.15, 26], [2, 0.62, 13], [5, -0.75, 13], [7, -0.9, 15]];
export const FLATS: Flat[] = [{ x: PLATE.x, z: PLATE.z, r: PLATE.r, n: TEETH, ratio: 1, from: 0 }];
for (const [by, way, n] of TRAIN) { const a = FLATS[by], r = n * PITCH, d = a.r + r; FLATS.push({ x: a.x + Math.sin(way) * d, z: a.z + Math.cos(way) * d, r, n, ratio: -a.ratio * a.n / n, from: way + Math.PI + (a.n * (way - a.from) - Math.PI) / n }); }

/** The dial alone, for the glass. */
export function paintDial(side: number): CanvasTexture {
  const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, side, side); g.translate(side / 2, side / 2); g.scale(side / 2, side / 2); drawDial(g); const t = new CanvasTexture(c); t.anisotropy = 2; return t;
}
/** r: iron bands and rivets. g: oil and wear. b: which board. a: how much sun arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); g.lineCap = g.lineJoin = "round"; return g; };
  const iron = sheet("#000"), worn = sheet("#000"), board = sheet("#000"), lamp = sheet("#fff"); let seed = 9; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // Boards from left to right, 0.74 wide, each with a gray of its own and dark gaps.
  for (let z = -HALF; z < HALF; z += 0.74) for (let x = -HALF - roll() * 5; x < HALF;) { const l = 3.4 + roll() * 3.4, v = Math.round(70 + roll() * 170); board.fillStyle = `rgb(${v},${v},${v})`; board.fillRect(x + 0.02, z + 0.02, l - 0.04, 0.70); iron.fillStyle = "#a0a0a0"; for (const q of [x + 0.12, x + l - 0.12]) for (const y of [0.18, 0.56]) { iron.beginPath(); iron.arc(q, z + y, 0.035, 0, 7); iron.fill(); } x += l; }
  // Iron bands around the hall, with rivets.
  iron.strokeStyle = "#fff"; iron.lineWidth = 0.5; for (const r of [21.4]) { iron.beginPath(); iron.arc(0, 0, r, 0, 7); iron.stroke(); } iron.fillStyle = "#808080"; for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2; iron.beginPath(); iron.arc(Math.sin(a) * 21.4, Math.cos(a) * 21.4, 0.09, 0, 7); iron.fill(); }
  // Oil, in small puddles below the cogs, and paths where the paint is walked off.
  worn.filter = "none"; for (let i = 0; i < 60; i++) { const a = roll() * 7, r = 8 + roll() * 13; worn.fillStyle = `rgba(255,255,255,${0.2 + roll() * 0.35})`; worn.beginPath(); worn.ellipse(Math.sin(a) * r, Math.cos(a) * r, 0.5 + roll() * 1.7, 0.4 + roll() * 0.7, roll() * 3, 0, 7); worn.fill(); } worn.strokeStyle = "rgba(255,255,255,.5)"; worn.lineWidth = 2.4; worn.beginPath(); worn.moveTo(0, 20); worn.lineTo(0, -15); worn.moveTo(-15, 2); worn.quadraticCurveTo(0, 14, 15, 2); worn.stroke();
  const wear = small(worn.canvas, side / 128);
  // The sun through the dial: a tall ellipse of light with the shadows of numbers and bars. Around it only what comes from the sky.
  lamp.fillStyle = "#505050"; lamp.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); lamp.save(); lamp.translate(1.4, 4.4); lamp.transform(1, 0, 0.30, 1, 0, 0); lamp.scale(-14.5, 13.8); lamp.fillStyle = "#fff"; lamp.beginPath(); lamp.arc(0, 0, 1, 0, 7); lamp.fill();
  const shade = document.createElement("canvas"); shade.width = shade.height = side; const sg = shade.getContext("2d")!; sg.translate(side / 2, side / 2); sg.scale(side / 2, side / 2); drawDial(sg); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#5a5a5a"; sg.fillRect(0, 0, side, side); lamp.drawImage(shade, -1, -1, 2, 2); lamp.restore();
  // Soft shadows of everything that stands here.
  const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; lamp.fillStyle = lamp.strokeStyle = "#404040"; for (const s of spec.solids) { const h = s.h * 0.85, [x, , z] = s.pos; lamp.lineWidth = s.shape.kind === "round" ? s.shape.r * 1.7 : 1.2; if (s.shape.kind === "round") { lamp.beginPath(); lamp.moveTo(x, z); lamp.lineTo(x + kx * h, z + kz * h); lamp.stroke(); continue; } const c = Math.cos(s.turn), n = Math.sin(s.turn), w = s.shape.w / 2 - 0.6; for (let k = 0; k <= 6; k++) { const q = k / 6 * h; lamp.beginPath(); lamp.moveTo(x - w * c + kx * q, z - w * n + kz * q); lamp.lineTo(x + w * c + kx * q, z + w * n + kz * q); lamp.stroke(); } }
  const j = spec.jail; for (let k = 0; k <= 12; k++) { const h = j.h * k / 12; lamp.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); }
  lamp.setTransform(1, 0, 0, 1, 0, 0); lamp.drawImage(small(lamp.canvas, side / 384), 0, 0, side, side); worn.setTransform(1, 0, 0, 1, 0, 0); worn.drawImage(wear, 0, 0, side, side);
  const get = (g: CanvasRenderingContext2D) => g.getImageData(0, 0, side, side).data, data = new Uint8Array(get(iron).buffer), w = get(worn), b = get(board), s = get(lamp); for (let i = 0; i < data.length; i += 4) { data[i + 1] = w[i]; data[i + 2] = b[i]; data[i + 3] = s[i]; }
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
#define COGS ${FLATS.length}
uniform sampler2D uPlan, uGrain; uniform vec4 uCog[COGS]; uniform float uFrom[COGS]; varying vec3 vW;
void main() {
  vec2 p = vW.xz; float r = length(p); vec3 v = normalize(cameraPosition - vW), n = vec3(0., 1., 0.), col; vec4 plan = texture2D(uPlan, p / ${(HALF * 2).toFixed(1)} + .5), g = texture2D(uGrain, p / 2.6); float px = length(fwidth(p)) * .6, far = smoothstep(.006, .05, px);
  vec3 lamp = uKeyColor * max(uKey.y, 0.) * smoothstep(.12, 1., plan.a) * 1.25; float edge = 1. - max(v.y, 0.);
  // Which cog lies here? Beside it is the gap in which it turns, and there it is dark.
  float rad = 0., teeth = 0., turn = 0., here = 0., gap = 0.; vec2 q = vec2(0.);
  for (int i = 0; i < COGS; i++) { vec2 d = p - uCog[i].xy; float l = length(d); if (l < uCog[i].z + .42) { gap = max(gap, 1. - smoothstep(uCog[i].z + .30, uCog[i].z + .40, l)); if (l < uCog[i].z + .16 && l - uCog[i].z < here - .0) { here = l - uCog[i].z; q = d; rad = uCog[i].z; teeth = uCog[i].w; turn = uFrom[i]; } else if (rad == 0. && l < uCog[i].z + .16) { here = l - uCog[i].z; q = d; rad = uCog[i].z; teeth = uCog[i].w; turn = uFrom[i]; } } }
  // Boards: painted teal long ago, warm wood where the paint is gone.
  float grain = texture2D(uGrain, vec2(p.x * .10, p.y * .9)).g, wood = plan.b, wear = smoothstep(.34, .62, plan.g * .8 + (g.g - .5) * .75 + (grain - .5) * .7);
  vec3 paint = mix(vec3(.034, .135, .150), vec3(.060, .165, .145), fract(wood * 7.3)) * (.60 + .75 * wood), bare = mix(vec3(.15, .070, .034), vec3(.29, .150, .072), grain) * (.7 + .6 * wood); vec3 a = mix(paint * (.86 + .3 * g.r), bare, wear); a *= smoothstep(.02, .20, wood);
  col = a * (uFillUp * .85 + uFront * .42 + lamp * 1.08 + spotLight(vW, n)) + uRimColor * .035 * pow(edge, 3.) * (1. - wear);
  float iron = smoothstep(.45, .7, plan.r); if (iron > 0.) { float rivet = 1. - smoothstep(.80, .95, plan.r); col = mix(col, vec3(.085, .125, .125) * (1. + rivet) * (uFillUp + uFront * .5 + lamp) + vec3(.30, .32, .26) * pow(edge, 3.) * .4, iron); }
  if (gap > 0.) {
    col = mix(col, vec3(.006, .014, .016), gap);
    if (rad > 0.) {
      float l = length(q), ang = atan(q.x, q.y) - turn, t = sin(ang * teeth), rim = rad - .13 + .26 * smoothstep(-.28, .28, t), on = 1. - smoothstep(rim - px, rim + px, l), k = l / rad;
      // Engraved: rings, a wreath of drops like the holes of a watch wheel, and twelve studs. The great one is a dial without hands.
      float many = rad > 5. ? 12. : rad > 2.6 ? 6. : 5., wedge = abs(fract(ang * many / 6.28318 + .5) - .5) * 6.28318 / many * l, low = rad > 5. ? .62 : .42, hi = rad > 5. ? .80 : .74;
      float arm = rad > 5. ? .34 : .20, hole = smoothstep(low * rad - px, low * rad + px, l) * (1. - smoothstep(hi * rad - px, hi * rad + px, l)) * smoothstep(arm - px, arm + px, (3.14159 / many * l) - wedge) ;
      float w = max(px, .03), line = max(max(1. - smoothstep(0., w, abs(l - rad + .42) - .02), 1. - smoothstep(0., w, abs(l - hi * rad - .16) - .015)), 1. - smoothstep(0., w, abs(l - low * rad + .16) - .015));
      if (rad > 5.) { float inner = abs(fract(ang * 24. / 6.28318 + .5) - .5) * 6.28318 / 24. * l; line = max(line, max((1. - smoothstep(0., w, inner - .03)) * step(rad * .86, l) * step(l, rad * .93), 1. - smoothstep(0., w, abs(l - 2.1) - .03))); float star = l * (1. + .34 * cos(ang * 8.)); line = max(line, 1. - smoothstep(0., w, abs(star - 1.45) - .03)); }
      float stud = rad > 5. ? length(vec2(wedge, l - rad * .71)) : length(vec2(l, 0.)) - .1, boss = 1. - smoothstep(.0, px + .02, stud - (rad > 5. ? .30 : .18));
      float oil = smoothstep(.25, .90, texture2D(uGrain, q / 5.).g * .7 + g.g * .3), scratch = g.r - .5; vec3 metal = mix(vec3(.47, .255, .085), vec3(.24, .118, .045), oil * .9) * (rad > 5. ? 1. : rad > 2.6 ? .80 : .92); if (rad < 2.6) metal = metal.rgb * vec3(1.02, .72, .62);
      // Brass in the round: bright rays that turn with the eye.
      vec2 dirv = q / max(l, .01), look2 = normalize(v.xz + 1e-4); float ray = pow(abs(dot(dirv, vec2(-look2.y, look2.x))), 3.); vec3 brass = metal * (uFillUp * .42 + uFront * .32 + lamp * .56) + metal * vec3(1.2, 1.0, .75) * (.06 + .95 * ray * (.2 + .8 * plan.a) + .80 * pow(edge, 3.)) * (1. + scratch * .5 * (1. - far));
      vec3 pit = vec3(.020, .060, .062) * (uFillUp + lamp * .7) + vec3(.02, .05, .05); brass = mix(brass, brass * .28, line * .8); brass = mix(brass, pit, hole); brass = mix(brass, metal * (.30 + .85 * lamp + 1.0 * smoothstep(.0, .3, dot(q, uKey.xz) / l)), boss * (rad > 5. ? 1. : .8) * .55); col = mix(col, brass, on);
    }
  }
  col *= mix(1., .55, smoothstep(19., 27., r)); if (r > ${(HALF - 0.5).toFixed(1)}) col = vec3(.018, .034, .036);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function createFloor(plan: Texture, grain: Texture): { mesh: Mesh; turn(angle: number): void; dispose(): void } {
  const cogs = FLATS.map((f) => new Vector4(f.x, f.z, f.r, f.n)), from = FLATS.map((f) => f.from);
  const g = new CircleGeometry(60, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "boards and cogs", uniforms: { ...look, uPlan: { value: plan }, uGrain: { value: grain }, uCog: { value: cogs }, uFrom: { value: from } }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false; return { mesh, turn(angle) { FLATS.forEach((f, i) => { from[i] = (f.from + angle * f.ratio) % (Math.PI * 2); }); }, dispose() { g.dispose(); m.dispose(); } };
}
