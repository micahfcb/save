/**
 * The Black Hole as a hero: half as tall, with a raspberry cape, two belts and free hands. He is drawn by the shapes and the shader of the boss (bosses/blackhole), so nothing is downloaded.
 * His power: he opens a small hole at the marked one, and everybody around it flies round it into one heap. `state.powers`, one shot: `hole` (pos: its middle, r: how far it reaches), then `heap` (it shuts).
 * Two draw calls: he, and the hole while it is there.
 */
import { BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, Vector3, Vector4 } from "three";
import type { Tier } from "../../contract.ts";
import { hole, night, type NightUniforms } from "../bosses/blackhole/night.ts";
import { bonesOf, CALM, createRig, type Pose } from "../bosses/blackhole/rig.ts";
import { bodyShape } from "../bosses/blackhole/shape.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one meter of the boss. */
const SIZE = 0.44, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment): Pose {
  const beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, o: Pose = { ...CALM, wide: 0.44, open: 0.16, smile: 0.22, up: 0.95, pupil: 0.5, float: 0.12 + 0.03 * sin(beat * 0.3), armUp: -0.25, armOut: 0.8, reach: 0.72 }; if (beat % 41 < 2) o.up = -0.1;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 3); return { ...o, nod: 0.24 * go * clamp(m.ahead / 4, -0.6, 1), roll: -0.05 * clamp(m.aside, -3, 3) + 0.07 * sin(beat * 0.8) * go, float: 0.16 + 0.05 * odd * go, paddle: 0.4 + 1.1 * go, armUp: 0.05 + 0.1 * odd, armOut: 1, armFore: -0.5 * go, open: 0.22, tall: 1 + 0.02 * odd * go }; }
    // With the ball he butts it with his belly. With the power he throws both arms forward and opens his mouth.
    case "kick": { const g = soft(t / 0.22); return m.shot ? { ...o, wide: 0.40, open: 0.42 - 0.2 * g, smile: 0, armUp: 0.35, armOut: 0.45, armFore: 1.2, reach: 1.05, nod: 0.18 - 0.1 * g, up: 0.4, tilt: 0.35, browTurn: 0.35, tall: 1.05 } : { ...o, nod: -0.30 + 0.62 * g, tall: 0.92 + 0.14 * g, fat: 0.14 * (1 - g), armUp: 0.4, armOut: 1.1, armFore: -0.4, up: 0.4, tilt: 0.3, browTurn: 0.35, paddle: 1.2 }; }
    case "grab": return { ...o, armUp: -0.2, armOut: 0.6, armFore: 1.3, reach: 1.0, nod: 0.3, gy: -0.6, up: 0.6 };
    case "carry": case "catchAndSlam": return { ...o, armUp: 1.4, armOut: 0.66, armFore: 0, reach: 1.75, gy: 0.5, brow: 0.06, open: 0.2, paddle: m.speed > 0.5 ? 1.2 : 0.1, float: 0.06 };
    case "spin": return { ...o, armUp: 0.35, armOut: 0.4, armFore: 1.4, reach: 1.45, nod: -0.24, open: 0.34, up: 1.2, pupil: 0.4, paddle: 0.2, float: 0 };
    case "toss": return { ...o, armUp: 0.7, armOut: 0.7, armFore: 1.2, reach: 1.2, nod: 0.26, open: 0.36, up: 1.2 };
    case "swapIn": return { ...o, armUp: 1.0, armOut: 1, reach: 0.95, open: 0.34, wide: 0.5, up: 1.2, brow: 0.12, tall: 1.06, float: 0.3 };
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); return { ...o, float: 0.1 + 0.5 * h, tall: 1.05 - 0.1 * (1 - h), armUp: 1.0 + 0.2 * odd, armOut: 0.9, reach: 0.95, open: 0.38, wide: 0.54, smile: 0.26, up: 0.30, low: 0.8, paddle: 1.4 }; }
    case "squashed": return { ...o, armUp: -0.1, armOut: 1.3, open: 0.12, smile: -0.14, tongue: 0.9, float: 0, up: 1.4, paddle: 0 };
    // He plays for the bad guys: claws up, heavy lids, and a wide grin.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; return { ...o, armUp: wind ? 0.9 : 0.35 + 0.08 * odd, armOut: 0.9, armFore: 0.7, up: 0.24, tilt: 0.45, browTurn: 0.55, brow: -0.1, pupil: 0.36, open: 0.18, wide: 0.52, smile: 0.26, nod: 0.12 }; }
    case "carried": case "flying": return { ...o, armUp: 0.7 + 0.3 * odd, armOut: 1.1, open: 0.26, smile: -0.1, tongue: 0.8, up: 1.4, paddle: 1.6, float: 0 };
    case "sorry": return { ...o, open: 0.03, wide: 0.22, smile: -0.12, up: 1.1, pupil: 0.62, gy: 0.4, browTurn: -0.5, brow: 0.08, armUp: -0.3, armOut: 0.3, armFore: 1.2, nod: 0.16, paddle: 0, float: 0 };
  }
  if (m.cracked && !m.masked) { o.browTurn = -0.35; o.brow = 0.08; o.smile = -0.04; o.open = 0.08; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "black hole hero"; const own: NightUniforms = { uBone: { value: bonesOf() }, uMouth: { value: new Vector4() }, uFat: { value: new Vector4() }, uGaze: { value: new Vector4() }, uEye: { value: new Vector4() }, uBelt: { value: new Vector3(1, 1, 0) }, uSpin: { value: 0 }, uBad: { value: new Vector4() } }, small = { uHole: { value: new Vector4(0, -50, 0, 0.01) }, uHow: { value: new Vector4() } };
  const build = createRig(own), now: Pose = { ...CALM }, place = new Matrix4(), m4 = new Matrix4(), inverse = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); let body: Mesh | null = null, disc: Mesh | null = null, act = "", step = 0, fly = 0, turned = 0, ready = 0;
  return {
    root,
    async prepare(tier: Tier) {
      act = ""; turned = 0; ready = 3; if (body) return; const low = tier === "low"; body = new Mesh(bodyShape(low ? 0.62 : 1, true), night(own)); body.name = "black hole hero"; body.matrixAutoUpdate = false;
      const n = low ? 28 : 44, rows = [0, 0.3, 0.5, 0.7, 0.85, 1], p: number[] = [], index: number[] = []; for (const r of rows) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; p.push(Math.cos(a) * r, 0, sin(a) * r); } for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; index.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
      const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(index); disc = new Mesh(g, hole(small)); disc.name = "small hole"; disc.renderOrder = 0.6; for (const x of [body, disc]) { x.frustumCulled = false; root.add(x); }
    },
    frame(m, shots, state, dt, time) {
      if (!body || !disc) return; const s = shots[0], h = small.uHow.value as Vector4, at = small.uHole.value as Vector4; if (ready > 0) ready--; disc.visible = !!s || ready > 0;
      if (s) { const k = clamp(s.t / Math.max(0.01, s.dur)), open = s.act === "hole"; at.set(s.pos[0], s.pos[1], s.pos[2], s.r); h.set(open ? soft(k * 5) * (1 - 0.35 * k) : 0.65 * (1 - soft(k * 2.2)), h.y + dt * (5 + 9 * k), open ? 0 : 1 - soft(k * 1.6), 0); } else { at.set(0, -50, 0, 0.01); h.x = 0; }
      body.visible = m !== null; if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; step += dt * (2.2 + m.speed * 2.6); fly += (clamp(m.speed / 6) - fly) * Math.min(1, dt * 6); (own.uSpin.value as number) += dt * (s ? 6 : 1.4);
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      const goal = want(m), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { inverse.copy(place).invert(); v.fromArray(to.pos).applyMatrix4(inverse); if (v.z > 0) goal.gx = clamp(v.x / v.z, -0.9, 0.9); } else goal.gx = 0.3 * sin(time * 0.7);
      const soon = first || (fresh && SNAP.has(act)) ? 1 : 1 - Math.exp(-14 * dt); for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * soon;
      const swoons = act === "squashed" || act === "carried" || act === "flying"; build(now, { dizzy: swoons, calm: swoons, bump: 9, belly: 0, belts: 2, burst: 0, step, cape: act === "spin" ? 1 : fly * 0.9 + 0.06 }, time);
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 2.5 : 3.75) * SIZE; m.hand[2] = spins ? 1.95 * SIZE : 0; }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); (own.uBad!.value as Vector4).set(turned, m.cracked ? 1 : 0, 0, 0);
    },
    clear() { for (const o of [body, disc]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } root.clear(); body = disc = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#3a2280", second: "#1a1036", third: "#8f5cf0", trim: "#ffc22e", cape: "#f2306e", white: "#ffffff" };
export const hero: HeroFile = {
  id: "blackhole", body: { tall: 1.46, top: 1.46, thick: 0.36, wide: 0.6, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
