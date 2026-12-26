/**
 * Big Cheese as a hero: the same wedge with a blue cape, a gold star, a cream helmet and small golden shoulders, and at last he plays with the others. He is drawn by the shapes and the shader of the boss (bosses/cheese), so nothing is downloaded.
 * His power: the tackle run. Shoulder first he runs straight through everybody, the snow flies up on both sides, and at the end he slides on his belly. The snow is a second draw call.
 * `state.powers`, one shot: he is `pos` himself. rush: he runs. belly: he slides to a stop.
 */
import { type DataTexture, Group, Matrix4, Mesh, Vector3 } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { BONE, cheeseMaterial, cheeseUniforms, drawHero } from "../bosses/cheese/model.ts";
import { clamp, sin, soft, spring } from "../bosses/cheese/moves.ts";
import { calmPose, createRig, LEGS, toward, type Pose, type Wears } from "../bosses/cheese/rig.ts";
import { Bits } from "../bosses/word/bits.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { type Shared, share } from "../share.ts";
import { drawGrain } from "../worlds/chalk/grain.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.50, WEARS: Wears = [true, true, true, true];
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

/** Glad, and his tip sways. */
function glad(beat: number): Pose { const o = calmPose(); Object.assign(o, { lids: [0.06, 0.06], slant: 0, frown: [-0.22, -0.22], brows: [0.10, 0.10], mouth: [0.40, 1, 0.45, 0], pupil: 0.46, tall: 1 + 0.015 * sin(beat * 0.2), sway: [0.06 * sin(beat * 0.18), 0], pads: 0.02 * sin(beat * 0.2) }); o.hands = [[1.62, 0.42, 0.35], [-1.62, 0.42, 0.35]]; if (beat % 41 < 2) o.lids = [0.95, 0.95]; return o; }
function want(m: Moment, steps: number, shot: PowerShot | undefined): Pose {
  const o = glad(m.tick), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t;
  if (shot?.act === "rush") { const a = beat * 2.2; o.lean = 0.62; o.turn = 0.50; o.up = LEGS - 0.02 + 0.10 * Math.abs(sin(a)); for (const i of [0, 1]) { const p = a + i * Math.PI; o.feet[i] = [i ? -0.34 : 0.34, 0.5 * Math.max(0, sin(p)), 0.1 + 0.75 * Math.cos(p)]; o.toes[i] = -0.7 * Math.max(0, sin(p)); } o.hands = [[1.35, 0.75, 1.0], [-1.5, 0.6, -0.8]]; o.lids = [0.2, 0.2]; o.slant = 0.4; o.frown = [0.4, 0.4]; o.mouth = [0.42, 0.7, 0.9, 0]; o.sway = [0.05 * odd, -0.12]; o.pads = 0.08 * Math.abs(sin(a)); return o; }
  if (shot?.act === "belly") { const up = soft((shot.t / Math.max(0.01, shot.dur) - 0.72) / 0.28); o.lie = 1.45 * (1 - up); o.over = 0.72 * (1 - up); o.hands = [[1.3, 2.3, 0.3], [-1.3, 2.3, 0.3]]; o.feet = [[0.5, 0.1, 0.3 * odd], [-0.5, 0.1, -0.3 * odd]]; o.sway = [0.06 * odd, -0.35]; o.gaze = [0, 0.8]; o.lids = [0, 0]; o.mouth = [0.42, 1, 1, 0]; return o; }
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), v = Math.max(0.1, m.speed), sx = m.aside / v, sz = m.ahead / v, a = steps * 1.25; for (const i of [0, 1]) { const p = a + i * Math.PI, c = Math.cos(p), h = Math.max(0, sin(p)); o.feet[i][2] += c * 0.55 * go * sz; o.feet[i][0] += c * 0.45 * go * sx; o.feet[i][1] = h * 0.40 * go; o.toes[i] = -h * 0.6 * go; o.hands[i] = [i ? -1.45 : 1.45, 0.60, 0.35 - c * 0.7 * go]; } o.up = LEGS - 0.03 + 0.12 * Math.abs(sin(a)) * go; o.tip = 0.10 * sin(a) * go - 0.10 * go * sx; o.sway = [-0.16 * sin(a - 0.7) * go, -0.06 * go]; o.pads = 0.07 * Math.abs(sin(a - 0.6)) * go; o.lean = 0.18 * go * sz; o.mouth = [0.40, 1, 0.55, 0]; break; }
    case "kick": { const g = soft(t / 0.2); o.feet[1] = [-0.36, 0.45 * sin(g * 3), -0.5 + 1.6 * g]; o.toes[1] = -0.5; o.lean = -0.14 * g; o.hands = [[1.5, 0.95, 0.6], [-1.5, 0.8, -0.4]]; o.lids = [0.04, 0.04]; o.slant = 0.15; o.frown = [0.18, 0.18]; o.mouth = [0.42, 0.8, 0.8, 0]; o.sway = [0, -0.12]; break; }
    case "grab": o.hands = [[0.85, 0.7, 1.55], [-0.85, 0.7, 1.55]]; o.lean = 0.3; o.mouth = [0.34, 0.7, 0.8, 0]; o.gaze = [0, -0.5]; break;
    case "carry": case "catchAndSlam": o.hands = [[1.05, 3.0 + 0.04 * odd, 0.1], [-1.05, 3.0 - 0.04 * odd, 0.1]]; o.bend = [0.3, 0.3]; o.gaze = [0, 0.5]; if (m.speed > 0.5) for (const i of [0, 1]) { const p = steps * 1.3 + i * Math.PI; o.feet[i][2] += Math.cos(p) * 0.45; o.feet[i][1] = Math.max(0, sin(p)) * 0.34; } break;
    case "spin": o.hands = [[0.55, 1.1, 1.9], [-0.55, 1.1, 1.9]]; o.bend = [0.05, 0.05]; o.lean = -0.2; o.feet = [[0.5, 0, 0.45], [-0.5, 0, -0.1]]; o.lids = [0, 0]; o.mouth = [0.44, 0.7, 1, 0]; break;
    case "toss": o.hands = [[0.9, 1.5, 1.6], [-0.9, 1.5, 1.6]]; o.lean = 0.24; o.feet = [[0.5, 0, 0.55], [-0.5, 0, -0.5]]; o.lids = [0, 0]; o.mouth = [0.44, 0.8, 1, 0]; break;
    case "swapIn": { const g = clamp(t / 0.5); o.hands = [[1.5, 2.1, 0.3], [-1.5, 2.1, 0.3]]; o.tall = 1.12 - 0.12 * g; o.mouth = [0.44, 1, 1, 0]; o.lids = [0, 0]; o.pads = 0.12 * spring(g); break; }
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = LEGS + 0.25 * h; o.hands = [[1.45, 2.15, 0.3], [-1.45, 2.0 + 0.12 * odd, 0.4]]; o.mouth = [0.44, 1, 0.95, 0]; o.lids = [0.5, 0.5]; o.slant = -0.25; for (const f of o.feet) f[1] = 0.22 * h; o.sway = [0.18 * sin(beat * 0.45), 0]; o.pads = 0.10 * h; break; }
    case "squashed": o.hands = [[1.6, 0.4, 0.2], [-1.6, 0.4, 0.3]]; o.dizzy = 1; o.lids = [0.05, 0.05]; o.mouth = [0.3, -0.6, 0.4, 0.4]; o.frown = [-0.4, -0.4]; break;
    // He plays for the bad guys: the old frown.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; o.hands = [[1.4, (wind ? 1.95 : 1.3) + 0.1 * odd, 0.7], [-1.4, (wind ? 1.95 : 1.3) - 0.1 * odd, 0.7]]; o.lean = 0.14; o.lids = [0.30, 0.30]; o.slant = 0.42; o.frown = [0.45, 0.45]; o.brows = [0, 0]; o.pupil = 0.3; o.mouth = [0.42, -0.4, 0.6, 0.3]; break; }
    case "carried": case "flying": o.hands = [[1.5, 1.3 + 0.3 * odd, 0.3], [-1.5, 1.3 - 0.3 * odd, 0.3]]; o.dizzy = 1; o.lids = [0, 0]; o.mouth = [0.4, -0.3, 0.8, 0]; o.feet = [[0.5, 0.15 + 0.12 * odd, 0.3 * odd], [-0.5, 0.15 - 0.12 * odd, -0.3 * odd]]; break;
    // Sorry! Gloves together, tip hanging, and large eyes.
    case "sorry": o.hands = [[0.28, 0.75, 1.15], [-0.28, 0.75, 1.15]]; o.bend = [0.35, 0.35]; o.lean = 0.10; o.pupil = 0.60; o.gaze = [0.10, 0.45]; o.lids = [0.04, 0.04]; o.frown = [-0.55, -0.55]; o.mouth = [0.20, -0.7, 0.05, 0]; o.feet = [[0.26, 0, 0.12], [-0.26, 0, 0.12]]; o.sway = [0.20, 0.16]; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.frown = [-0.4, -0.4]; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.pupil *= 0.75; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "cheese hero"; const own = cheeseUniforms(), rig = createRig(own, true), now = calmPose(), place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), t4 = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
  let body: Mesh | null = null, snow: Bits | null = null, grain: Shared<DataTexture> | null = null, act = "", steps = 0, turned = 0, wind = 0, puff = 0, few = false, last = "";
  /** The cape hangs from the edge of his flat head and flies up behind him as he runs. */
  const cape = (fast: number, tick: number) => rig.bones[BONE.cape].copy(rig.bones[BONE.body]).multiply(m4.makeTranslation(now.sway[0] * 0.8, 1.96, now.sway[1] * 0.8)).multiply(t4.makeRotationX(0.03 + 0.62 * fast + 0.07 * sin(tick * 1.1) * fast));
  return {
    root,
    async prepare(tier: Tier) {
      act = last = ""; turned = 0; if (body) return; few = tier === "low"; grain = share("paper grain", () => drawGrain(tier === "high" ? 8 : few ? 2 : 4)); own.uGrain.value = grain.value;
      body = new Mesh(drawHero(tier === "high"), cheeseMaterial(own, "hero")); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "cheese hero"; snow = new Bits(few ? 24 : 56, ["#eaf1fc", "#cfdcf2", "#ffd34d"], false, 0.3); snow.mesh.name = "tackle snow"; root.add(body, snow.mesh);
    },
    frame(m, shots, state: GameState, dt, time) {
      if (!body || !snow) return; snow.frame(dt); body.visible = m !== null; const s: PowerShot | undefined = shots[0];
      if (s) {
        // The snow flies up on both sides like the water before a ship, and once more where he stops.
        const dx = sin(s.heading), dz = -Math.cos(s.heading); if (s.act === "rush") { puff += dt * (few ? 34 : 80); while (puff > 1) { puff--; const f = snow_ % 2 ? 1 : -1, r = 0.6 + (snow_ * 37 % 11) / 11; snow_++; snow.throw(0, s.pos[0] - dz * f * 0.5, 0.25, s.pos[2] + dx * f * 0.5, -dz * f * 3.4 * r + dx * 4, 3.6 * r, dx * f * 3.4 * r + dz * 4, 0.11 + 0.10 * r, 0.9, snow_ % 5 === 0 ? 2 : snow_ % 2); } }
        if (s.act === "belly" && last === "rush") snow.burst(0, s.pos[0] + dx * 0.8, 0.2, s.pos[2] + dz * 0.8, few ? 9 : 20, 3.6, 4.2, 0.20, 1.1, 3);
      } last = s?.act ?? "";
      if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; steps += (m.speed / SIZE) * dt;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      if (m.fresh || fresh || s) {
        const goal = want(m, steps, s), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        toward(now, goal, first || (fresh && SNAP.has(act)) ? 1 : 0.55); rig.pose(now, WEARS); const fast = s ? 1 : clamp(m.speed / 6 + (["spin", "toss", "swapIn"].includes(m.act) ? 0.7 : 0)); wind += (fast - wind) * 0.4; cape(wind, m.tick);
      }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); if (Math.abs(now.lie) > 0.01) place.multiply(m4.makeRotationX(now.lie).setPosition(0, now.over, -1.2 * sin(now.lie)));
      inverse.copy(place).invert(); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true; own.uLook.value.y = time * 0.9;
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? LEGS + 1.05 : LEGS + 3.3) * SIZE; m.hand[2] = spins ? 2.1 * SIZE : 0; }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.x = turned; own.uBad.value.y = m.cracked ? 1 : 0;
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); snow?.dispose(); grain?.dispose(); root.clear(); body = null; snow = null; grain = null; },
  };
}
let snow_ = 0;

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#f5b32a", second: "#f1e6d0", third: "#9c5a22", trim: "#ffb52e", cape: "#2358c4", white: "#ffffff" };
export const hero: HeroFile = {
  id: "cheese", body: { tall: 1.5, top: 1.6, thick: 0.5, wide: 0.75, stride: 0.85, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
