/**
 * Tick Tock as a hero: half as tall, with a violet cape and a golden star, and without the cap. He is drawn by the shapes and the shader of the boss (bosses/clock), so nothing is downloaded.
 * His power: time stands still. A glass dial lies on the floor around the marked one, one hand runs round it, and whoever is on it stands like a statue. `state.powers`, one shot: `stop` (pos: its middle, r: how far it reaches), then `ring` (they are dizzy).
 * Two draw calls: he, and the dial while it is there.
 */
import { CircleGeometry, Group, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4 } from "three";
import type { Tier } from "../../contract.ts";
import { clay, COAT, uniformsOf } from "../bosses/clock/paint.ts";
import { CALM, createRig, type Pose } from "../bosses/clock/rig.ts";
import { bodyShape } from "../bosses/clock/shape.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { look, SHADE } from "../kit.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one meter of the boss. */
const SIZE = 0.45, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]), WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment): Pose {
  const beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, o: Pose = { ...CALM, upL: 1, upR: 1, pupil: 0.46, tache: 0.16, wide: 0.24, open: 0.11, mood: 0.42, armUp: -0.35, armOut: 0.75 }; if (beat % 41 < 2) o.upL = o.upR = -0.1;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 3); return { ...o, nod: 0.22 * go * clamp(m.ahead / 4, -0.6, 1), roll: -0.05 * clamp(m.aside, -3, 3) + 0.09 * odd * go, lift: 0.05 + 0.07 * (odd > 0 ? 1 : 0) * go, paddle: 0.4 + 0.9 * go, armUp: 0.05 + 0.12 * odd, armOut: 0.95, armFore: -0.45 * go, bell: 0.12 * go, tall: 1 + 0.025 * odd * go }; }
    // With the ball he butts it with his belly. With the power he lifts one hand and stops the time.
    case "kick": { const g = soft(t / 0.22); return m.shot ? { ...o, armUp: 0.95, armOut: 0.6, armFore: 0.9, reach: 0.95, upL: 0.6, upR: 0.6, slant: 0.2, mood: 1 - 0.6 * g, bell: 0.6 * (1 - g), tache: 0.35, tall: 1.06, nod: 0.06 } : { ...o, nod: -0.30 + 0.62 * g, tall: 0.92 + 0.14 * g, armUp: 0.4, armOut: 1.05, armFore: -0.4, upL: 0.5, upR: 0.5, slant: 0.3, browTurn: 0.35, paddle: 1.2, bell: 0.3 }; }
    case "grab": return { ...o, armUp: -0.2, armOut: 0.5, armFore: 1.3, reach: 1, nod: 0.3, gy: -0.6 };
    case "carry": case "catchAndSlam": return { ...o, armUp: 1.4, armOut: 0.72, armFore: 0, reach: 1.72, gy: 0.5, brow: 0.05, open: 0.15, paddle: m.speed > 0.5 ? 1.1 : 0.1, lift: 0.02 };
    case "spin": return { ...o, armUp: 0.35, armOut: 0.4, armFore: 1.4, reach: 1.45, nod: -0.22, open: 0.22, wide: 0.28, upL: 1.3, upR: 1.3, pupil: 0.36, bell: 0.4, paddle: 0.3 };
    case "toss": return { ...o, armUp: 0.7, armOut: 0.7, armFore: 1.2, reach: 1.2, nod: 0.26, open: 0.24, wide: 0.28 };
    case "swapIn": return { ...o, armUp: 1, armOut: 1, reach: 0.95, open: 0.24, wide: 0.3, brow: 0.1, tall: 1.06, lift: 0.25, bell: 0.4, mood: 0.7 };
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); return { ...o, lift: 0.5 * h, tall: 1.05 - 0.1 * (1 - h), armUp: 1 + 0.2 * odd, armOut: 0.9, reach: 0.95, open: 0.26, wide: 0.32, tache: 0.4, bell: 0.5, mood: 0.6, paddle: 1 }; }
    case "squashed": return { ...o, armUp: -0.1, armOut: 1.2, tache: -0.5, open: 0.08, wide: 0.18 };
    // He plays for the bad guys: claws up, heavy lids, and a moustache like two horns.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; return { ...o, armUp: wind ? 0.9 : 0.35 + 0.08 * odd, armOut: 0.9, armFore: 0.7, upL: 0.24, upR: 0.24, slant: 0.45, browTurn: 0.5, brow: -0.06, pupil: 0.34, tache: 0.5, wide: 0.28, open: 0.10, nod: 0.12, mood: 0.9 }; }
    case "carried": case "flying": return { ...o, armUp: 0.7 + 0.3 * odd, armOut: 1.1, open: 0.18, tache: -0.3, bell: 0.3 };
    case "sorry": return { ...o, open: 0.03, wide: 0.12, tache: -0.55, pupil: 0.56, gy: 0.4, browTurn: -0.5, brow: 0.08, armUp: -0.35, armOut: 0.3, armFore: 1.2, nod: 0.16, mood: 0.3 };
  }
  if (m.cracked && !m.masked) { o.browTurn = -0.35; o.brow = 0.05; o.tache = -0.3; o.open = 0.05; }
  return o;
}

/** The dial on the floor. uAt: middle and radius. uHow: x how far it is there, y the turn of the hand (0 to 1), z the bell. A dark plate lies below its light, so it shows on every floor. */
type Dial = { uAt: { value: Vector4 }; uHow: { value: Vector4 } };
export const DIAL_PICTURE = /* glsl */ `
vec4 dialAt(vec2 q, float grow, float hand, float bell, float px) {
  float r = length(q), a = atan(q.x, q.y); if (r > 1.) return vec4(0.); float turn = fract(a / 6.28318 + 1.), five = abs(fract(turn * 12. + .5) - .5) / 12. * 6.28318 * r, ring = 1. - smoothstep(.018, .018 + px, abs(r - .955)), inner = 1. - smoothstep(.006, .006 + px, abs(r - .70)), marks = (1. - smoothstep(.026, .026 + px, five)) * step(.76, r) * step(r, .90);
  float gone = step(turn, hand), sweep = gone * exp(-(hand - turn) * 7.), da = abs(mod(a - hand * 6.28318 + 3.14159, 6.28318) - 3.14159) * r, needle = (1. - smoothstep(.028 * (1.15 - r), .028 * (1.15 - r) + px, da)) * step(r, .86), short_ = (1. - smoothstep(.035, .035 + px, abs(q.x))) * step(0., q.y) * step(q.y, .45), hub = 1. - smoothstep(.07, .07 + px, r);
  vec3 c = mix(vec3(.05, .20, .42), vec3(.10, .46, .66), .35 + .65 * r * r); c += vec3(.10, .55, .60) * sweep * step(r, .94); c = mix(c, vec3(.78, .97, 1.), inner * .7); c = mix(c, vec3(1.), max(marks, ring)); c = mix(c, vec3(1., .86, .36), max(max(needle, short_), hub)); c = mix(c, vec3(1.3, 1.15, .7), bell);
  float k = max(max(ring, marks), max(max(needle, short_), hub)); return vec4(c, mix(.74, 1., k) * grow);
}`;
const plate = (own: Dial) => new ShaderMaterial({ name: "stopped time", transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { ...look, ...own }, vertexShader: "uniform vec4 uAt, uHow; varying vec2 vQ; varying vec3 vW; void main() { vQ = position.xy; vec3 p = uAt.xyz + vec3(position.x, 0., -position.y) * uAt.w * (.25 + .75 * uHow.x); p.y += .045; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }", fragmentShader: `
#define SHADE_FRAGMENT
${SHADE}
${DIAL_PICTURE}
uniform vec4 uHow; varying vec2 vQ; varying vec3 vW;
void main() { vec4 c = dialAt(vQ, uHow.x * (1. - uHow.z * uHow.z), uHow.y, uHow.z, fwidth(vQ.x) + .004); if (c.a < .01) discard; c.rgb *= c.a; gl_FragColor = shadeBlend(c, vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });

function createPart(): HeroPart {
  const root = new Group(); root.name = "tick tock hero"; const own = uniformsOf(COAT.boss), dial: Dial = { uAt: { value: new Vector4(0, -50, 0, 0.01) }, uHow: { value: new Vector4() } };
  const build = createRig(own), now: Pose = { ...CALM }, place = new Matrix4(), m4 = new Matrix4(), inverse = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), how = { dizzy: false, wheel: 0, tuck: 0, keyTurn: 0, lying: null, step: 0, cape: 0, feet: true }; let body: Mesh | null = null, disc: Mesh | null = null, act = "", fly = 0, turned = 0, ready = 0;
  return {
    root,
    async prepare(tier: Tier) {
      act = ""; turned = 0; ready = 3; if (body) return; const low = tier === "low"; body = new Mesh(bodyShape(low ? 0.55 : 1, "hero"), clay(own)); body.name = "tick tock hero"; body.matrixAutoUpdate = false; disc = new Mesh(new CircleGeometry(1, low ? 32 : 56), plate(dial)); disc.name = "stopped time"; disc.renderOrder = 0.6; for (const x of [body, disc]) { x.frustumCulled = false; root.add(x); }
    },
    frame(m, shots, state, dt, time) {
      if (!body || !disc) return; const s = shots[0], h = dial.uHow.value, at = dial.uAt.value; if (ready > 0) ready--; disc.visible = !!s || ready > 0;
      if (s) { const k = clamp(s.t / Math.max(0.01, s.dur)), stops = s.act === "stop"; at.set(s.pos[0], s.pos[1], s.pos[2], s.r); h.set(stops ? soft(k * 7) : 1, stops ? soft(k) * 0.999 : 1, stops ? 0 : k, 0); } else { at.set(0, -50, 0, 0.01); h.set(0, 0, 0, 0); }
      body.visible = m !== null; if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; how.step += dt * (0.8 + m.speed * 2.4); fly += (clamp(m.speed / 6) - fly) * Math.min(1, dt * 6); how.keyTurn += dt * (s ? 0 : 1.2 + m.speed * 0.8);
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      const goal = want(m), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { inverse.copy(place).invert(); v.fromArray(to.pos).applyMatrix4(inverse); if (v.z > 0) goal.gx = clamp(v.x / v.z, -0.9, 0.9); } else goal.gx = 0.3 * sin(time * 0.7);
      const soon = first || (fresh && SNAP.has(act)) ? 1 : 1 - Math.exp(-14 * dt); for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * soon;
      how.dizzy = WHOLE.has(act); how.feet = act !== "carried" && act !== "flying"; how.cape = act === "spin" ? 1 : fly * 0.9 + 0.06; build(now, how, time);
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 2.1 : 3.35) * SIZE; m.hand[2] = spins ? 1.95 * SIZE : 0; }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.set(turned, m.cracked ? 1 : 0, 0, 0);
    },
    clear() { for (const o of [body, disc]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } root.clear(); body = disc = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#d81f4a", second: "#1b2350", third: "#eda83c", trim: "#ffc22e", cape: "#6b3fd6", white: "#ffffff" };
export const hero: HeroFile = {
  id: "clock", body: { tall: 1.44, top: 1.4, thick: 0.4, wide: 0.6, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.7, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.68, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
