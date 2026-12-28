/**
 * Tricky Tops as a hero: the same plush triceratops with a yellow cape and a gold star button. He is drawn by the shapes and the fleece of the boss (bosses/tricky), so nothing is downloaded.
 * His power: the horn charge. His foot scrapes, he runs through a whole row on all fours, three of them ride along on his horns, and he throws them off. Feathers fly.
 * `state.powers`, one shot: he is `pos` himself. scrape, run, toss.
 */
import { type DataTexture, Group, Matrix4, Mesh, Vector3 } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { BONE, drawHero, trickyMaterial, trickyUniforms } from "../bosses/tricky/model.ts";
import { clamp, sin, soft, spring, waddle } from "../bosses/tricky/poses.ts";
import { fours } from "../bosses/tricky/poses.ts";
import { calmPose, createRig, HIP, toward, type Pose } from "../bosses/tricky/rig.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { type Shared, share } from "../share.ts";
import { createFeathers } from "../worlds/blanketvalley/feathers.ts";
import { drawFleece } from "../worlds/blanketvalley/fleece.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.47;
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function glad(beat: number): Pose { const o = calmPose(); Object.assign(o, { lids: [0.04, 0.04], slant: 0, frown: [-0.2, -0.2], brows: [0.06, 0.06], mouth: [0.30, 1, 0.4, 0], pupil: 0.54, tall: 1 + 0.015 * sin(beat * 0.2), tail: [0.25 * sin(beat * 0.5), 0.1] }); if (beat % 43 < 2) o.lids = [0.95, 0.95]; return o; }
function want(m: Moment, steps: number, shot: PowerShot | undefined): Pose {
  const o = glad(m.tick), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t;
  if (shot) {
    fours(o, shot.t * 26, shot.act === "run" ? 1 : 0); o.lids = [0.2, 0.2]; o.slant = 0.35; o.frown = [0.4, 0.4]; o.mouth = [0.32, 0.8, 0.8, 0];
    if (shot.act === "scrape") { o.arms[0] = [0.7 * odd, 0.06]; o.head = [0.45, 0, 0]; o.back = 0.85; o.tail = [0, 0.7]; } else if (shot.act === "run") { o.head = [0.40, 0, 0.05 * odd]; o.back = 0.4; o.tail = [0.3 * odd, 0.7]; o.frill[0] = 0.3; }
    // The head flies up, and they fly off.
    else { const k = clamp(shot.t / Math.max(0.01, shot.dur)), g = spring(k * 1.4); o.head = [0.45 - 1.15 * g, 0, 0]; o.lean = 1.22 - 0.75 * g; o.back = 0.4 * (1 - g); o.arms = [[-1.3 * g, 0.5 * g], [-1.3 * g, 0.5 * g]]; o.mouth = [0.34, 1, 1, 0]; o.lids = [0, 0]; o.slant = 0; } return o;
  }
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), v = Math.max(0.1, m.speed), sz = m.ahead / v; waddle(o, steps, go); for (const l of o.legs) l[0] *= sz < 0 ? -1 : 1; o.lean = 0.06 + 0.24 * go * sz; o.mouth = [0.32, 1, 0.5, 0]; o.frill[0] = 0.12 * go; break; }
    // He kicks with one stub, and the other three fly.
    case "kick": { const g = soft(t / 0.2); o.legs[1] = [0.7 - 2.3 * g, 0.1]; o.step[1] = 0.25 * sin(g * 3); o.lean = -0.18 * g; o.arms = [[-0.9, 0.8], [0.7, 0.8]]; o.slant = 0.2; o.mouth = [0.32, 0.8, 0.8, 0]; break; }
    case "grab": o.arms = [[-1.7, -0.1], [-1.7, -0.1]]; o.lean = 0.35; o.gaze = [0, -0.5]; break;
    case "carry": case "catchAndSlam": o.arms = [[-2.95, 0.25 + 0.04 * odd], [-2.95, 0.25 - 0.04 * odd]]; o.head[0] = -0.15; o.gaze = [0, 0.5]; if (m.speed > 0.5) for (const i of [0, 1]) { const p = steps * 2.3 + i * Math.PI; o.legs[i][0] = -0.6 * Math.cos(p); o.step[i] = 0.15 * Math.max(0, sin(p)); } break;
    case "spin": o.arms = [[-1.55, -0.1], [-1.55, -0.1]]; o.lean = -0.22; o.legs = [[-0.4, 0.2], [0.1, 0.2]]; o.lids = [0, 0]; o.mouth = [0.32, 0.7, 1, 0]; o.frill[0] = 0.3; break;
    case "toss": o.arms = [[-1.5, 0.2], [-1.5, 0.2]]; o.lean = 0.3; o.legs = [[-0.5, 0.1], [0.5, 0.1]]; o.lids = [0, 0]; o.mouth = [0.32, 0.9, 1, 0]; break;
    case "swapIn": { const g = clamp(t / 0.5); o.arms = [[-2.4, 0.7], [-2.4, 0.7]]; o.tall = 1.12 - 0.12 * g; o.head[0] = -0.2; o.mouth = [0.34, 1, 1, 0]; o.lids = [0, 0]; break; }
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = HIP + 0.28 * h; o.arms = [[-2.5, 0.6 + 0.2 * h], [-2.5, 0.6 + 0.2 * h]]; o.legs = [[0, 0.1 + 0.25 * h], [0, 0.1 + 0.25 * h]]; o.head = [-0.15, 0, 0.16 * sin(beat * 0.45)]; o.mouth = [0.34, 1, 0.95, 0]; o.lids = [0.5, 0.5]; o.slant = -0.25; o.frill[1] = 0.1 * odd * h; break; }
    case "squashed": o.arms = [[-0.4, 1.2], [-0.4, 1.2]]; o.dizzy = 1; o.lids = [0.05, 0.05]; o.mouth = [0.24, -0.6, 0.4, 0.4]; o.frown = [-0.4, -0.4]; break;
    // He plays for the bad guys: the old frown.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; o.arms = [[wind ? -2.2 : -1.2, 0.5 + 0.1 * odd], [wind ? -2.2 : -1.2, 0.5 - 0.1 * odd]]; o.lean = 0.16; o.lids = [0.28, 0.28]; o.slant = 0.5; o.frown = [0.5, 0.5]; o.brows = [0, 0]; o.pupil = 0.32; o.mouth = [0.30, -0.4, 0.5, 0.3]; break; }
    case "carried": case "flying": o.arms = [[-1.5 + 0.4 * odd, 1], [-1.5 - 0.4 * odd, 1]]; o.legs = [[-0.4 * odd, 0.3], [0.4 * odd, 0.3]]; o.dizzy = 1; o.lids = [0, 0]; o.mouth = [0.28, -0.3, 0.8, 0]; break;
    // Sorry! Front feet together, collar folded back, very large eyes.
    case "sorry": o.arms = [[-1.0, -0.35], [-1.0, -0.35]]; o.head = [0.18, 0, 0.10]; o.pupil = 0.66; o.gaze = [0.05, 0.4]; o.frown = [-0.55, -0.55]; o.mouth = [0.18, -0.7, 0.05, 0]; o.frill[0] = 0.35; o.tail = [0, -0.2]; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.frown = [-0.4, -0.4]; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.pupil *= 0.8; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "tricky hero"; const own = trickyUniforms(), rig = createRig(own), now = calmPose(), place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), t4 = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
  let body: Mesh | null = null, feathers: ReturnType<typeof createFeathers> | null = null, curls: Shared<DataTexture> | null = null, act = "", steps = 0, turned = 0, wind = 0, few = false, last = "", met = 0, power = false;
  /** The cape hangs from his neck, over his back, and flies up as he runs. */
  const cape = (fast: number, tick: number, lean: number) => rig.bones[BONE.cape].copy(rig.bones[BONE.body]).multiply(m4.makeTranslation(0, 1.16, -0.46)).multiply(t4.makeRotationX(0.12 + 0.75 * fast + 0.08 * sin(tick * 1.1) * fast - Math.max(0, lean - 0.3) * 0.25));
  return {
    root,
    async prepare(tier: Tier) {
      act = last = ""; turned = 0; if (body) return; few = tier === "low"; const layers = tier === "high" ? 7 : few ? 2 : 4; curls = share("fleece curls", () => drawFleece(tier === "high" ? 512 : 256)); own.uCurls.value = curls.value; own.uLook.value.z = 1 / layers;
      body = new Mesh(drawHero(tier === "high", layers), trickyMaterial(own, "hero")); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "tricky hero"; feathers = createFeathers(few ? 14 : 34); feathers.mesh.name = "horn feathers"; root.add(body, feathers.mesh);
    },
    frame(m, shots, state: GameState, dt, time) {
      if (!body || !feathers) return; feathers.frame(dt); body.visible = m !== null; const s: PowerShot | undefined = shots[0];
      if (s) { const n = s.units?.length ?? 0; if (n > met) feathers.burst(s.pos[0], 0.8, s.pos[2], few ? 3 : 7, 2.4, 4); if (s.act === "toss" && last === "run") feathers.burst(s.pos[0] + sin(s.heading) * 0.8, 1, s.pos[2] - Math.cos(s.heading) * 0.8, few ? 5 : 12, 3, 5.5); met = n; } else met = 0; last = s?.act ?? "";
      if (!m) { act = ""; return; } const fresh = m.act !== act || !!s !== power, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; power = !!s; steps += (m.speed / SIZE) * dt * 0.8;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      if (m.fresh || fresh || s) {
        const goal = want(m, steps, s), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        toward(now, goal, first || (fresh && (s || SNAP.has(act))) ? 1 : 0.55); rig.pose(now, 0); const fast = s ? 1 : clamp(m.speed / 6 + (["spin", "toss", "swapIn"].includes(m.act) ? 0.7 : 0)); wind += (fast - wind) * 0.4; cape(wind, m.tick, now.lean);
      }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE));
      inverse.copy(place).invert(); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true; own.uLook.value.y = time * 0.9;
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.4 : 3.1) * SIZE; m.hand[2] = spins ? 1.6 * SIZE : 0; }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.x = turned; own.uBad.value.y = m.cracked ? 1 : 0;
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); feathers?.dispose(); curls?.dispose(); root.clear(); body = null; feathers = null; curls = null; },
  };
}
/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#2a68dc", second: "#a9cdf6", third: "#f4cf78", trim: "#f3e6c8", cape: "#ffd02e", white: "#ffffff" };
export const hero: HeroFile = {
  id: "tricky", body: { tall: 1.5, top: 1.55, thick: 0.45, wide: 0.6, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
