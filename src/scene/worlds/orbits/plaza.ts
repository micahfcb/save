/**
 * The ground of the park. In the middle a limestone plaza inlaid with an enamel sundial and three brass orbits, each in its own color. Around it a mown lawn with beds of flowers.
 * The shader draws what the rules say: arrows along the orbit show where a planet has to roll, the cup in the lane waits for it, and the sun sends a stripe of light down the lane for each orbit until its planet stands before it.
 */
import { CircleGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, ShaderMaterial, Vector4, type Texture } from "three";
import type { GameState, WorldSpec } from "../../../contract.ts";
import { ORBITS, PARK } from "../../../sim/bosses/quasar-planets.ts";
import { SHADE, look } from "../../kit.ts";
import { small } from "../chalk/pen.ts";
import { ENGRAVING } from "./engraving.ts";
import { KEY, dark } from "./light.ts";

/** Half the plan in meters, and how far the terrazzo reaches from the middle of the orbits. */
const HALF = 24;
export const PLAZA = 12.75;
/** The colors of the three orbits and of their planets, linear. */
export const HUES = [[0.86, 0.13, 0.36], [0.07, 0.36, 0.86], [0.22, 0.58, 0.10]] as const;
/** Where the beds of flowers are: the angle (0 is toward the camera), how far from the middle, how wide and how deep. */
export const BEDS: [number, number, number, number][] = [[0.62, 16.6, 4.2, 1.5], [-0.62, 16.6, 4.2, 1.5], [1.95, 17.4, 5.2, 1.4], [-1.95, 17.4, 5.2, 1.4], [2.62, 16.2, 4.6, 1.5], [-2.62, 16.2, 4.6, 1.5]];

/** r: how much of a petal. g: which color it has. b: the dark earth and leaves of a bed. a: how much sun arrives. */
export function paintPlan(side: number, spec: WorldSpec): DataTexture {
  const sheet = (color: string) => { const c = document.createElement("canvas"); c.width = c.height = side; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = color; g.fillRect(0, 0, side, side); g.scale(side / HALF / 2, side / HALF / 2); g.translate(HALF, HALF); g.lineCap = g.lineJoin = "round"; return g; };
  const petal = sheet("#000"), hue = sheet("#000"), bed = sheet("#000"), sun = sheet("#fff"); let seed = 17; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const [way, far, wide, deep] of BEDS) {
    bed.strokeStyle = "#fff"; bed.lineWidth = deep * 2; bed.beginPath(); for (let i = 0; i <= 20; i++) { const a = way + (i / 10 - 1) * wide / far / 2; bed.lineTo(Math.sin(a) * far, Math.cos(a) * far); } bed.stroke();
    // Rows of one color each, as a gardener plants them.
    for (let row = 0; row < 5; row++) for (let i = 0; i < wide * 4.2; i++) { const a = way + (i / (wide * 4.2) - 0.5) * (wide + 1.4) / far + (roll() - 0.5) * 0.008, r = far + (row - 2) * deep * 0.36 + (roll() - 0.5) * 0.1, x = Math.sin(a) * r, y = Math.cos(a) * r, h = Math.round(20 + ((row + Math.round(way * 3)) % 4 + 4) % 4 * 64 + roll() * 12); for (let k = 0; k < 5; k++) { const q = k / 5 * 6.283 + i; for (const [g, c] of [[petal, "#fff"], [hue, `rgb(${h},${h},${h})`]] as const) { g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(q) * 0.085, y + Math.sin(q) * 0.085, 0.072, 0, 7); g.fill(); } } petal.fillStyle = "#808080"; petal.beginPath(); petal.arc(x, y, 0.045, 0, 7); petal.fill(); }
  }
  // Daisies in the lawn.
  for (let i = 0; i < 520; i++) { const a = roll() * 7, r = PLAZA + 1.4 + roll() * 9, x = Math.sin(a) * r, y = Math.cos(a) * r; if (Math.abs(x) < 2.2) continue; petal.fillStyle = "#fff"; hue.fillStyle = "#f0f0f0"; for (const g of [petal, hue]) { g.beginPath(); g.arc(x, y, 0.06 + roll() * 0.03, 0, 7); g.fill(); } }
  // Soft shadows of everything that stands here.
  const kx = -KEY[0] / KEY[1], kz = -KEY[2] / KEY[1]; sun.fillStyle = "#000"; const drop = (x: number, z: number, r: number, from: number, to: number) => { for (let k = 0; k <= 10; k++) { const h = from + (to - from) * k / 10; sun.beginPath(); sun.arc(x + kx * h, z + kz * h, r * (from ? Math.sqrt(Math.max(0.05, 1 - (k / 5 - 1) ** 2)) : 1), 0, 7); sun.fill(); } };
  for (const s of spec.solids) { const [x, , z] = s.pos, r = s.shape.kind === "round" ? s.shape.r : 1; drop(x, z, r * 0.55, 0, s.h * 0.35); if (s.look === "globe") drop(x, z, 1.6, 1.4, 4.6); else if (s.look === "saturn") { drop(x, z, 1.5, 1.6, 4.4); sun.save(); sun.translate(x + kx * 3, z + kz * 3); sun.beginPath(); sun.ellipse(0, 0, 2.7, 2.5, 0, 0, 7); sun.lineWidth = 0.6; sun.stroke(); sun.restore(); } else if (s.look === "rocket") drop(x, z, 1.1, 0.4, 5.2); else drop(x, z, r, 0, s.h * 0.6); }
  const j = spec.jail; for (let k = 0; k <= 12; k++) { const h = j.h * k / 12; sun.fillRect(j.pos[0] - j.w / 2 + kx * h, j.pos[2] - j.d / 2 + kz * h, j.w, j.d); }
  // Clouds of shade from tall trees outside.
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 23.4 + roll() * 1.4; sun.beginPath(); sun.arc(Math.sin(a) * r, Math.cos(a) * r, 1.4 + roll(), 0, 7); sun.fill(); }
  sun.setTransform(1, 0, 0, 1, 0, 0); sun.drawImage(small(sun.canvas, side / 256), 0, 0, side, side);
  const get = (g: CanvasRenderingContext2D) => g.getImageData(0, 0, side, side).data, data = new Uint8Array(get(petal).buffer), h = get(hue), b = get(bed), s = get(sun); for (let i = 0; i < data.length; i += 4) { data[i + 1] = h[i]; data[i + 2] = b[i]; data[i + 3] = s[i]; }
  const t = new DataTexture(data, side, side, RGBAFormat); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

const vec = (c: readonly number[]) => `vec3(${c.map((k) => k.toFixed(3)).join(", ")})`, at = (k: number) => `${ORBITS[k].r.toFixed(2)}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${ENGRAVING}
uniform sampler2D uPlan, uGrain; uniform float uDark, uCup; uniform vec4 uOrb[3], uBask; varying vec3 vW;
float turnTo(float a) { return mod(a + 3.14159, 6.28318) - 3.14159; }
float dice(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
/** Broken stone in the cement. x how much of a chip is here, y which one. */
vec2 chip(vec2 p, float s, float px) { p /= s; vec2 id = floor(p), f = fract(p) - .5; float a = dice(id), b = dice(id + 7.); f -= (vec2(b, dice(id + 13.)) - .5) * .42; float c = cos(a * 6.3), k = sin(a * 6.3); f = vec2(c * f.x - k * f.y, k * f.x + c * f.y); float w = .16 + .17 * b, d = max(max(abs(f.x) * .9, abs(f.y) * (1.1 + .5 * a)), (abs(f.x) + abs(f.y)) * .74); return vec2(1. - smoothstep(w - px / s, w + px / s, d), a); }
void main() {
  vec2 p = vW.xz, c = p - vec2(${PARK.x.toFixed(1)}, ${PARK.z.toFixed(1)}); float r = length(c), a = atan(c.x, -c.y), px = length(fwidth(p)) * .55 + .004, far = smoothstep(.03, .12, px); vec3 n = vec3(0., 1., 0.), v = normalize(cameraPosition - vW), col, glow = vec3(0.); float gloss = 0.; vec4 plan = texture2D(uPlan, p / ${(HALF * 2).toFixed(1)} + .5);
  float shade = mix(smoothstep(.05, .95, plan.a), 1., uDark * .8);
  if (r < ${(PLAZA + 0.75).toFixed(2)}) {
    vec4 g = texture2D(uGrain, p / 2.3); vec3 stone = vec3(.52, .50, .40) * (.92 + .13 * g.g); vec2 big = chip(p, .46, px), fine = chip(p + 3.7, .21, px); float hueOf = big.y * 6.; vec3 tint = hueOf < 1.2 ? vec3(.80, .30, .40) : hueOf < 2.4 ? vec3(.16, .50, .58) : hueOf < 3.4 ? vec3(.98, .94, .86) : hueOf < 4.4 ? vec3(.46, .36, .66) : hueOf < 5.2 ? vec3(.30, .50, .26) : vec3(.36, .25, .18);
    col = mix(stone, mix(vec3(.90, .82, .70), vec3(.36, .24, .17), step(.55, fine.y)), fine.x * .29 * (1. - far * .7)); col = mix(col, tint, big.x * .27 * (1. - far * .5));
    // At night some of the chips are stars.
    glow += vec3(.9, .95, 1.6) * big.x * step(.80, dice(floor(p / .46) + 31.)) * (.6 + .4 * sin(uTime * 2.4 + big.y * 60.)) * uDark;
    gloss = .35; float brass = 0.;
    brass = max(brass, groove(r - 2.77, .034, px));
    // The floor-mounted sundial shares the dial on Quasar's back. Twenty-four hours divide the chapter ring.
    if (r < 2.9) {
      vec3 bronze = vec3(.72, .40, .12), plate = mix(vec3(.042, .091, .14), vec3(.088, .22, .30), 1. - r / 2.77);
      float rings = max(groove(r - 1.61, .018, px), max(groove(r - 1.94, .027, px), groove(r - 2.58, .026, px)));
      float hours = graduation(a, 24., r, .025, px) * smoothstep(2.10, 2.13, r) * (1. - smoothstep(2.52, 2.56, r));
      float smallTicks = graduation(a, 96., r, .010, px) * smoothstep(2.42, 2.45, r) * (1. - smoothstep(2.53, 2.56, r));
      float cardinal = graduation(a, 4., r, .075, px) * smoothstep(1.97, 2.01, r) * (1. - smoothstep(2.55, 2.59, r));
      float pointer = (1. - smoothstep(.28 - .105 * c.y, .28 - .105 * c.y + px, abs(c.x))) * smoothstep(.25, .32, c.y) * (1. - smoothstep(1.79, 1.87, c.y));
      float star = r * (1. + .30 * cos(a * 5. + 3.14159 * 5.));
      plate = mix(plate, bronze, max(rings * .9, max(hours, max(smallTicks * .75, cardinal))));
      plate = mix(plate, vec3(.68, .37, .13), pointer);
      plate = mix(plate, vec3(.88, .60, .22), 1. - smoothstep(1.17, 1.17 + px, star));
      plate = mix(plate, vec3(.32, .17, .04), groove(star - 1.17, .026, px));
      col = mix(col, plate, 1. - smoothstep(2.73, 2.73 + px, r));
    }
    // The three orbits.
    for (int i = 0; i < 3; i++) {
      float R = i == 0 ? ${at(0)} : i == 1 ? ${at(1)} : ${at(2)}, w = i == 0 ? .54 : i == 1 ? .64 : .74, d = r - R; if (abs(d) > w + .12) continue; vec3 hue = i == 0 ? ${vec(HUES[0])} : i == 1 ? ${vec(HUES[1])} : ${vec(HUES[2])}; float on = 1. - smoothstep(w - px, w + px, abs(d)), mark;
      float stepCount = i == 0 ? 32. : i == 1 ? 48. : 64.;
      float inner = .32 * w, outer = .70 * w;
      mark = graduation(a, stepCount, R, .022, px) * smoothstep(inner, inner + px, abs(d)) * (1. - smoothstep(outer, outer + px, abs(d)));
      float bead = i == 0 ? .14 : i == 1 ? .18 : .23;
      vec3 band = mix(hue * (.52 + .15 * g.g), mix(hue * .79, vec3(.72, .48, .24), .28), 1. - smoothstep(bead, bead + px, abs(d)));
      band = mix(band, hue * .58 + vec3(.22, .16, .075), mark * .83);
      col = mix(col, band, on);
      glow = mix(glow, hue * (.29 + .71 * mark) * uDark, on);
      brass = max(brass, max(groove(abs(d) - w, .062, px), groove(abs(d) - w + .15, .023, px) * .72));
      vec4 o = uOrb[i]; float away = turnTo(a - uCup) * R, cup = length(vec2(away, d)), size = i == 0 ? .62 : i == 1 ? .80 : .98;
      // Arrows run from the planet to its cup, the short way.
      if (o.y > .5 && o.y < 1.5) { float left = turnTo(uCup - o.x), way = sign(left), t = turnTo(a - o.x) * way * R, whole = abs(left) * R; if (t > size + .7 && t < whole - size - .3) { float q = fract((t + abs(d) * .85 - uTime * 2.2) / 1.5), arrow = smoothstep(.0, .06, q) * (1. - smoothstep(.34, .40, q)) * (1. - smoothstep(w * .72, w * .72 + px, abs(d))); col = mix(col, vec3(1.25, 1.22, 1.12), arrow * o.z); glow += vec3(.5) * arrow * o.z * uDark; } }
      // The cup: a bowl of dark glass with a ring that calls for the planet.
      if (o.y > .5 && cup < size + .75) { float beat = .5 + .5 * sin(uTime * 4.), home = step(1.5, o.y); vec3 bowl = mix(hue * .16, hue * .55, smoothstep(0., size, cup)); bowl = mix(bowl, hue * 1.5 + .25, home * .8); col = mix(col, bowl, 1. - smoothstep(size, size + px, cup)); float ring = 1. - smoothstep(.10, .10 + px, abs(cup - size - .08 - .22 * beat * (1. - home))); col = mix(col, mix(vec3(1.3, 1.25, 1.1), hue * 1.6 + .4, home), ring * mix(.95, 1., home)); glow += hue * home * 1.6 * uDark * (1. - smoothstep(size, size + .7, cup)); brass *= smoothstep(size, size + .3, cup); }
    }
    // The rim of the plaza: a ring of brass, then a kerb of white stone.
    brass = max(brass, 1. - smoothstep(.07, .07 + px, abs(r - ${PLAZA.toFixed(2)}))); if (r > ${PLAZA.toFixed(2)}) { float seam = 1. - smoothstep(.02, .02 + px, abs(fract(a * 7.639) - .5) / 7.639 * r); col = vec3(.66, .62, .55) * (.86 + .2 * g.g) * (1. - .5 * seam) * (1. - .35 * smoothstep(.55, .74, r - ${PLAZA.toFixed(2)})); }
    vec3 metal = mix(vec3(.42, .24, .075), vec3(.88, .60, .23), .56 + .28 * sin(a * 9. + v.x * 5.)); col = mix(col, metal, clamp(brass, 0., 1.)); gloss = mix(gloss, .9, brass);
  } else {
    // The lawn: mown in rings, one light and one dark, with daisies. A path of stone leads north and south.
    vec4 g = texture2D(uGrain, p / 1.45); float wide = .5 + .22 * sin(p.x * .61 + 1.7 * sin(p.y * .43)) + .18 * sin(p.y * 1.13 + 1.3 * sin(p.x * .87 + 2.)); float ring = smoothstep(-.12, .12, sin((r - ${PLAZA.toFixed(2)}) * 2.35 + .4 * wide)), blade = mix(g.a * .55 + g.r * .45, .5, far);
    col = mix(vec3(.075, .25, .050), vec3(.150, .37, .070), ring) * (.52 + .92 * blade) * (.84 + .34 * wide); col = mix(col, vec3(.040, .130, .040) * (.6 + .9 * blade), smoothstep(.35, .65, plan.b)); float bh = plan.g * 4.; vec3 petal = plan.g > .9 ? vec3(1., .98, .92) : bh < 1. ? vec3(.95, .22, .50) : bh < 2. ? vec3(.98, .90, .96) : bh < 3. ? vec3(.46, .24, .88) : vec3(1., .80, .30); col = mix(col, petal, smoothstep(.55, .75, plan.r) * .95); col = mix(col, vec3(.98, .72, .16), smoothstep(.30, .42, plan.r) * (1. - smoothstep(.55, .66, plan.r)) * .8);
    if (abs(p.x) < 1.9 && (p.y > 0. || p.y < -${(PLAZA + 0.5).toFixed(1)})) { vec2 q = vec2(p.x / 1.26 + .5 + .5 * mod(floor(p.y / .92), 2.), p.y / .92), id = floor(q), f = abs(fract(q) - .5); float d = max(f.x * 1.26, f.y * .92), on = (1. - smoothstep(.40, .40 + px, f.y * .92)) * (1. - smoothstep(.56, .56 + px, f.x * 1.26)) * (1. - smoothstep(1.62, 1.70, abs(p.x) + .1 * dice(id))); vec3 slab = mix(vec3(.72, .62, .52), vec3(.66, .66, .62), dice(id)) * (.78 + .32 * g.g); col = mix(col, slab, on); gloss = on * .15; }
    if (length(p) > 21.7) { float k = smoothstep(21.7, 21.9, length(p)) * (1. - smoothstep(23.4, 23.8, length(p))); col = mix(col, vec3(.70, .58, .44) * (.62 + .6 * g.r) , k); }
  }
  vec3 key = uKeyColor * max(uKey.y, 0.) * shade * .92; col = col * (uFillUp * .92 + uFront * .45 + key + spotLight(vW, n)) + glow; col += gloss * (key * pow(max(dot(reflect(-v, n), uKey), 0.), 60.) * 1.2 + skyMirror(reflect(-v, n), .4) * .22 * pow(1. - max(v.y, 0.), 3.));
  // Sunlight in the lane: a stripe for each orbit. Behind a planet that is home it ends.
  if (uBask.x > .01 && r < 15.) { vec2 way = vec2(sin(uCup), -cos(uCup)); float along = dot(c, way), side = dot(c, vec2(-way.y, way.x)); if (along > 1.2 && abs(side) < 1.6) for (int i = 0; i < 3; i++) { vec4 o = uOrb[i]; if (o.y < .5) continue; float R = i == 0 ? ${at(0)} : i == 1 ? ${at(1)} : ${at(2)}, off = side - (float(i) - 1.) * .84 * uBask.z, w = .34; vec3 hue = i == 0 ? ${vec(HUES[0])} : i == 1 ? ${vec(HUES[1])} : ${vec(HUES[2])}; float in1 = 1. - smoothstep(w - px, w + px, abs(off)), cut = mix(1.2, R, o.w), lit = smoothstep(cut - .1, cut + .1, along) * (1. - smoothstep(13., 14.6, along)); float run = .5 + .5 * sin(along * 2.6 + uTime * 6.); vec3 light = mix(vec3(1.7, 1.36, .62) + hue * .3, hue * 1.7 + vec3(.32, .26, .10), smoothstep(.10, w * .8, abs(off))) * (.80 + .34 * run); col = mix(col, light, in1 * lit * .82 * uBask.x); col = mix(col, col * vec3(.30, .30, .46), in1 * (1. - smoothstep(cut - .1, cut + .1, along)) * step(1.2, along) * uBask.x * .55 * (1. - uDark)); } }
  col *= 1. - .30 * smoothstep(23., 34., length(p)); gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createPlaza(plan: Texture, grain: Texture): { mesh: Mesh; frame(dt: number, s: GameState): void; dispose(): void } {
  // uOrb: the angle of the planet, 0 there is none, 1 it has to roll and 2 it is home, how clearly the arrows show, and how far its stripe is blocked.
  const orbs = ORBITS.map(() => new Vector4()), cup = { value: 2.2 }, bask = { value: new Vector4(0, 0, 1, 0) }; let first = true;
  const g = new CircleGeometry(70, 48).rotateX(-Math.PI / 2), m = new ShaderMaterial({ name: "terrazzo and lawn", uniforms: { ...look, uPlan: { value: plan }, uGrain: { value: grain }, uDark: dark, uCup: cup, uOrb: { value: orbs }, uBask: bask }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: FRAGMENT }), mesh = new Mesh(g, m);
  mesh.name = "floor"; mesh.frustumCulled = false;
  return {
    mesh,
    frame(dt, s) {
      const b = s.boss?.id === "quasar" ? s.boss : null, x = b ? b.x : s.idea?.x, parts = b ? b.parts : s.idea?.parts, soon = first ? 1 : 1 - Math.exp(-7 * dt); first = false; if (x) cup.value = x.cup ?? cup.value;
      for (let i = 0; i < 3; i++) {
        // In the waves there is only one planet, on the middle orbit.
        const p = b ? parts?.[i] : i === 1 ? parts?.[0] : undefined, o = orbs[i], here = !!p && p.act !== "away", home = p?.act === "home"; o.x = x?.[`a${i}`] ?? 0; o.y = here ? (home ? 2 : 1) : 0;
        // The planet of the sign has the clear arrows, the others only faint ones.
        const calls = here && p.act === "loose" ? (b ? (b.x.pick === i || b.x.roll === i ? 0.95 : 0.35) : 0.7) : 0; o.z += (calls - o.z) * soon; o.w += ((home ? 1 : 0) - o.w) * soon;
      }
      const on = parts && !(b && b.act === "jailed") ? 1 : 0; bask.value.x += (on - bask.value.x) * soon; bask.value.z = 1;
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
