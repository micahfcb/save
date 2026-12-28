/**
 * Quasar as a hero: as tall as the others, with a violet cape and a golden star, and still with his glasses, his sneakers and the lighthouse. He is drawn by the shapes and the shader of the boss (bosses/quasar), so nothing is downloaded.
 * His power: the lamp on his head sends out a beam of cool white light that turns once around him. Whomever it touches is dazzled. `state.powers`, one shot: `beam` (pos: where he is, heading: the beam now, r: how far it reaches).
 * Two draw calls: he, and the light while it is there.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, Group, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import type { Tier } from "../../contract.ts";
import { pillow, uniformsOf } from "../bosses/quasar/paint.ts";
import { CALM, createRig, type Pose } from "../bosses/quasar/rig.ts";
import { bodyShape } from "../bosses/quasar/shape.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { look, SHADE } from "../kit.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one meter of the boss. */
const SIZE = 0.40, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]), WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment, beams: boolean): Pose {
  const beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, o: Pose = { ...CALM, armL: -0.12, armR: -0.12, smile: 0.7, open: 0.13, wide: 0.36, lamp: beams ? 1 : 0.3, hoop: 0 };
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 3); return { ...o, nod: 0.20 * go * clamp(m.ahead / 4, -0.6, 1), roll: -0.05 * clamp(m.aside, -3, 3) + 0.10 * odd * go, lift: 0.05 + 0.08 * (odd > 0 ? 1 : 0) * go, paddle: 0.4 + 0.9 * go, armL: 0.15 + 0.30 * odd * go, armR: 0.15 - 0.30 * odd * go, fore: -0.15 * go, tall: 1 + 0.03 * odd * go, hat: 0.03 * (odd > 0 ? 1 : 0) * go }; }
    // With the ball he butts it with his belly. With the power he throws up both points and lets it shine.
    case "kick": { const g = soft(t / 0.22); return m.shot ? { ...o, armL: 0.95, armR: 0.95, open: 0.32, wide: 0.42, smile: 0.9, lamp: 1, tall: 1.07, nod: -0.06, browTurn: 0.2 } : { ...o, nod: -0.30 + 0.62 * g, tall: 0.92 + 0.14 * g, armL: 0.5, armR: 0.5, fore: -0.3, browTurn: 0.35, paddle: 1.2 }; }
    case "grab": return { ...o, armL: -0.3, armR: -0.3, fore: 1.15, nod: 0.3 };
    case "carry": case "catchAndSlam": return { ...o, armL: 1.2, armR: 1.2, brow: 0.05, open: 0.2, paddle: m.speed > 0.5 ? 1.1 : 0.1, lift: 0.02, hat: -0.05 };
    case "spin": return { ...o, armL: 0.2, armR: 0.2, fore: 1.2, nod: -0.22, open: 0.3, wide: 0.4, paddle: 0.3 };
    case "toss": return { ...o, armL: 0.6, armR: 0.6, fore: 0.9, nod: 0.26, open: 0.32, wide: 0.4 };
    case "swapIn": return { ...o, armL: 1, armR: 1, open: 0.32, wide: 0.42, brow: 0.1, tall: 1.06, lift: 0.25, lamp: 0.8 };
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); return { ...o, lift: 0.5 * h, tall: 1.05 - 0.1 * (1 - h), armL: 0.9 + 0.25 * odd, armR: 0.9 - 0.25 * odd, open: 0.34, wide: 0.44, smile: 0.9, lamp: 1, paddle: 1, hat: 0.08 * h }; }
    case "squashed": return { ...o, armL: -0.2, armR: -0.2, slip: 0.5, tilt: 0.2, smile: -0.5, open: 0.08, wide: 0.2, up: 1 };
    // He plays for the bad guys: black mirrors, points up like claws, and a crooked grin.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; return { ...o, armL: wind ? 0.9 : 0.45 + 0.08 * odd, armR: wind ? 0.9 : 0.45 - 0.08 * odd, fore: 0.6, browTurn: 0.55, brow: -0.06, smile: 0.95, wide: 0.44, open: 0.13, nod: 0.12, lamp: 0.05 }; }
    case "carried": case "flying": return { ...o, armL: 0.6 + 0.35 * odd, armR: 0.6 - 0.35 * odd, open: 0.25, smile: -0.4, slip: 0.4, tilt: 0.15, up: 1.2 };
    // He looks over his glasses and is sorry.
    case "sorry": return { ...o, slip: 0.42, tilt: 0.06, up: 1.05, low: 1.2, pupil: 0.58, gy: 0.35, smile: -0.6, open: 0.04, wide: 0.18, browTurn: -0.5, brow: 0.08, armL: -0.4, armR: -0.4, fore: 1.0, nod: 0.12, lamp: 0.08 };
  }
  if (m.cracked && !m.masked) { o.browTurn = -0.35; o.brow = 0.05; o.smile = -0.3; o.open = 0.05; o.wide = 0.22; }
  return o;
}

/** The light: a disc on the ground, and a sheet from the lamp to its edge. uAt: middle and radius. uHow: x the heading of the beam, y how much of the turn is done, z how clear it is, w the height of the lamp. */
type Light = { uAt: { value: Vector4 }; uHow: { value: Vector4 } };
/** The turning beam as it lies on the ground. `behind`: how far the beam is ahead of this place, in radians. Cool white with aqua, so nobody takes it for a danger. */
export const BEAM_PICTURE = /* glsl */ `
vec4 beamAt(float r, float behind, float done, float px) {
  if (r > 1.) return vec4(0.); float lead = 1. - smoothstep(.16 - px, .17 + px, behind * r + .06 * (1. - r)), trail = behind < done ? exp(-behind * .62) : 0., ring = (1. - smoothstep(.012, .012 + px, abs(r - .975))) * step(behind, done), dots = 1. - smoothstep(.30, .36, length(vec2(fract(behind * 3.82) - .5, fract(r * 7.) - .5)));
  vec3 c = mix(vec3(.06, .40, .80), vec3(.42, 1.0, 1.1), trail) + vec3(.25, .3, .3) * dots * trail; float k = max(trail * .72, ring * .9); c = mix(c, vec3(1.), ring); c = mix(c, vec3(1.45, 1.7, 1.75), lead); k = max(k, lead * .96); return vec4(c, k);
}`;
const shine = (own: Light) => new ShaderMaterial({ name: "friendly beam", transparent: true, depthWrite: false, premultipliedAlpha: true, side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: `uniform vec4 uAt, uHow; varying vec3 vQ, vW; void main() {
  vec3 p = position, q; if (p.y < .5) q = uAt.xyz + vec3(p.x, 0., p.z) * uAt.w + vec3(0., .05, 0.); else { float s = sin(uHow.x), c = cos(uHow.x); vec3 way = vec3(s, 0., -c), side = vec3(c, 0., s); q = mix(uAt.xyz + vec3(0., uHow.w, 0.) + side * p.z * .05, uAt.xyz + way * uAt.w + side * p.z * .9 + vec3(0., .06, 0.), p.x); } vQ = p; vW = q; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`, fragmentShader: `
#define SHADE_FRAGMENT
${SHADE}
${BEAM_PICTURE}
uniform vec4 uHow; varying vec3 vQ, vW;
void main() { vec4 c; if (vQ.y > .5) { float k = (1. - vQ.z * vQ.z) * (.50 - .30 * vQ.x) * uHow.z; c = vec4(vec3(1.0, 1.5, 1.6) * k, k * .5); } else { float r = length(vQ.xz), a = atan(vQ.x, -vQ.z); c = beamAt(r, mod(uHow.x - a, 6.28318), uHow.y * 6.28318, fwidth(r) + .004); c.a *= uHow.z; c.rgb *= c.a; } if (c.a < .01) discard; gl_FragColor = shadeBlend(c, vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
/** x, z on the unit disc and y 0. The sheet has y 1, x along and z across. */
function lightShape(sides: number): BufferGeometry {
  const p: number[] = [0, 0, 0], index: number[] = []; for (let i = 0; i <= sides; i++) { const a = i / sides * Math.PI * 2; p.push(Math.sin(a) * 1.01, 0, Math.cos(a) * 1.01); if (i) index.push(0, i, i + 1); } const first = p.length / 3; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) { p.push(j / 4, 1, i / 2 - 1); if (i && j) { const a = first + j * 5 + i; index.push(a, a - 1, a - 6, a, a - 6, a - 5); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(index); return g;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "quasar hero"; const own = uniformsOf(), light: Light = { uAt: { value: new Vector4(0, -50, 0, 0.01) }, uHow: { value: new Vector4() } };
  const { build, lamp } = createRig(own), now: Pose = { ...CALM }, place = new Matrix4(), m4 = new Matrix4(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), how = { dizzy: false, lampTurn: 0, hoopTurn: 0, step: 0, cape: 0, feet: true }; let body: Mesh | null = null, disc: Mesh | null = null, act = "", fly = 0, turned = 0, ready = 0;
  return {
    root,
    async prepare(tier: Tier) {
      act = ""; turned = 0; ready = 3; if (body) return; const low = tier === "low"; body = new Mesh(bodyShape(low ? 0.6 : 1.05, "hero"), pillow(own)); body.name = "quasar hero"; body.matrixAutoUpdate = false; disc = new Mesh(lightShape(low ? 32 : 56), shine(light)); disc.name = "friendly beam"; disc.renderOrder = 0.6; for (const x of [body, disc]) { x.frustumCulled = false; root.add(x); }
    },
    frame(m, shots, _state, dt, time) {
      if (!body || !disc) return; const s = shots[0], h = light.uHow.value, at = light.uAt.value; if (ready > 0) ready--; disc.visible = !!s || ready > 0;
      if (s) { const k = clamp(s.t / Math.max(0.01, s.dur)); at.set(s.pos[0], s.pos[1], s.pos[2], s.r); h.set(s.heading, k, soft(k * 12) * (1 - soft((k - 0.9) / 0.1)), h.w || 1.3); } else { at.set(0, -50, 0, 0.01); h.set(0, 0, 0, 1.3); }
      body.visible = m !== null; if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; how.step += dt * (0.8 + m.speed * 2.4); fly += (clamp(m.speed / 6) - fly) * Math.min(1, dt * 6);
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      const goal = want(m, !!s), soon = first || (fresh && SNAP.has(act)) ? 1 : 1 - Math.exp(-14 * dt); for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * soon;
      // The lamp looks where the beam goes. Seen from his own frame, +z is where he looks.
      if (s) { const e = place.elements; how.lampTurn = Math.PI - s.heading - Math.atan2(e[8], e[10]); } else how.lampTurn += dt * 1.6;
      how.dizzy = WHOLE.has(act) && act !== "squashed"; how.feet = act !== "carried" && act !== "flying"; how.cape = act === "spin" ? 1 : fly * 0.9 + 0.06; build(now, how, time); if (s) h.w = lamp.applyMatrix4(place).y;
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 2.1 : 3.9) * SIZE; m.hand[2] = spins ? 2.0 * SIZE : 0; }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.set(turned, m.cracked ? 1 : 0, 0, 0);
    },
    clear() { for (const o of [body, disc]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } root.clear(); body = disc = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#ffb52a", second: "#f03a5a", third: "#fff8ee", trim: "#ffc22e", cape: "#6b3fd6", white: "#ffffff" };
export const hero: HeroFile = {
  id: "quasar", body: { tall: 1.5, top: 1.46, thick: 0.4, wide: 0.6, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.7, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.68, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
