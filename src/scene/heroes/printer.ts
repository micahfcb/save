/**
 * Professor Print as a hero: small, with a blue cape and a blue spool on his head. He is drawn by the shapes and the plastic of the boss (../printer), so nothing is downloaded.
 * His power: a nozzle runs to and fro before the marked crook and prints a wall, layer by layer. Whoever runs into it is dizzy. `state.powers`, one shot: print, stand (sim/powers/printer.ts).
 * Two draw calls: he with his wall, and curls of plastic.
 */
import { Color, Group, Matrix4, Mesh, type ShaderMaterial, Vector3 } from "three";
import type { PowerShot, Tier } from "../../contract.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { createBits, type Bits } from "../printer/bits.ts";
import { BONE, drawPrinter } from "../printer/figure.ts";
import { printerMaterial, printerUniforms } from "../printer/paint.ts";
import { calm, createRig, type Pose, toward } from "../printer/rig.ts";
import { COLORS } from "../worlds/printlab/plastic.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.44, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);
/** Too small to see: a part that is not there now. */
const GONE = 1e-3;
/** How often the nozzle runs from one end of the wall to the other. Its wall is so high. */
const RUNS = 5, HIGH = 1.62;
/** Mint: it belongs to nobody of the bad guys, and is no danger. */
const WALL = new Color("#35d6b4");

function want(m: Moment): Pose {
  const o = calm(), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t; o.tall = 1 + 0.02 * sin(beat * 0.45); o.pupil = 0.5; if (beat % 43 < 2) o.lids = [0.95, 0.3];
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), a = beat * 1.25; o.lean = 0.16 * go * clamp(m.ahead / Math.max(0.1, m.speed), -1); o.lift = [0.26 * Math.max(0, sin(a)) * go, 0.26 * Math.max(0, -sin(a)) * go]; o.step = [0.26 * Math.cos(a) * go, -0.26 * Math.cos(a) * go]; o.tip = 0.05 * sin(a) * go; o.front = [0.4 + 0.6 * sin(a) * go, 0.4 - 0.6 * sin(a) * go]; o.bend = [1.1, 1.1]; o.mouth = [0.36, 0.95, 0.12, 1]; o.swing = go; break; }
    // For his power he points where the wall shall be. A ball he hits with his foot.
    case "kick": { const g = soft(t / 0.16); if (m.shot) { o.lean = 0.14 * g; o.front = [1.6 * g, 1.6 * g]; o.out = [0.35, 0.35]; o.bend = [0.15, 0.15]; o.work = g; o.gaze = [0, 0.1]; } else { o.lean = -0.16 + 0.10 * g; o.step = [0, -0.35 + 1.1 * g]; o.lift = [0, 0.12 + 0.25 * g]; o.front = [-0.5, 0.9]; o.out = [0.9, 0.7]; } o.lids = [0.12, 0]; o.slant = 0.2; o.frown = 0.18; o.mouth = [0.36, 0.9, 0.18, 1]; o.swing = 0.8; break; }
    case "grab": o.lean = 0.34; o.front = [1.3, 1.3]; o.out = [0.2, 0.2]; o.bend = [0.4, 0.4]; o.gaze = [0, -0.6]; o.mouth = [0.28, 0.8, 0.08, 1]; break;
    case "carry": case "catchAndSlam": o.front = [2.9, 2.9]; o.out = [0.35, 0.35]; o.bend = [0.35, 0.35]; o.gaze = [0, 0.6]; o.brow = 0.08; o.tip = 0.03 * sin(beat * 1.1) * clamp(m.speed / 2); o.lift = [0.16 * Math.max(0, sin(beat * 1.2)) * clamp(m.speed / 2), 0.16 * Math.max(0, -sin(beat * 1.2)) * clamp(m.speed / 2)]; break;
    case "spin": o.front = [1.55, 1.55]; o.out = [0.15, 0.15]; o.bend = [0.1, 0.1]; o.lean = -0.18; o.mouth = [0.38, 0.8, 0.2, 1]; o.brow = 0.1; o.swing = 1.3; break;
    case "toss": o.front = [1.9, 1.9]; o.out = [0.3, 0.3]; o.bend = [0, 0]; o.lean = 0.26; o.mouth = [0.38, 0.9, 0.2, 1]; o.swing = 0.7; break;
    case "swapIn": o.up = 0.2; o.tall = 1.08; o.front = [0.4, 2.9]; o.out = [0.7, 0.3]; o.bend = [1.2, 0.1]; o.mouth = [0.38, 1, 0.2, 1]; o.brow = 0.12; o.swing = 1; break;
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = 0.42 * h; o.tall = 0.95 + 0.11 * h; o.front = [2.7, 2.7]; o.out = [0.6 + 0.2 * odd, 0.6 - 0.2 * odd]; o.bend = [0.3, 0.3]; o.brow = 0.1; o.mouth = [0.38, 1, 0.2, 1]; break; }
    case "squashed": o.out = [1.4, 1.4]; o.bend = [0.1, 0.1]; o.dizzy = 1; o.mouth = [0.24, -0.6, 0.08, 0]; o.frown = -0.2; break;
    // He plays for the bad guys: his color is gone, his arms are up like claws, and he grins.
    case "turned": { const high = m.unit.dur > 0 && t < m.unit.dur ? 0.5 : 0; o.front = [1.5 + high + 0.08 * odd, 1.5 + high - 0.08 * odd]; o.out = [0.6, 0.6]; o.bend = [0.9, 0.9]; o.lean = 0.10; o.lids = [0.32, 0]; o.slant = 0.34; o.frown = 0.34; o.brow = -0.07; o.pupil = 0.34; o.mouth = [0.40, 0.8, 0.14, 1]; break; }
    case "carried": case "flying": o.lift = [0.1 + 0.12 * odd, 0.1 - 0.12 * odd]; o.out = [1.5, 1.5]; o.dizzy = 1; o.mouth = [0.26, -0.3, 0.16, 0]; break;
    case "sorry": o.front = [0.8, 0.8]; o.bend = [1.35, 1.35]; o.lean = 0.12; o.pupil = 0.54; o.gaze = [0.1, 0.45]; o.frown = -0.28; o.mouth = [0.18, -0.8, 0.03, 0]; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.frown = -0.22; o.brow = 0.08; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.mouth[0] *= 0.7; o.pupil *= 0.8; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "printer hero"; const own = printerUniforms(), pose = createRig(own, true), now = calm(), placed = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), bones = own.uBone.value;
  own.uTone.value.set(COLORS[0][0], COLORS[0][1], COLORS[0][2], 0); own.uMess.value.copy(WALL);
  let body: Mesh | null = null, bits: Bits | null = null, act = "", swing = 0, turned = 0, was = "";
  /** Puts the wall or its nozzle into the world, though both are parts of his figure. */
  const stand = (bone: number, s: PowerShot, along: number, y: number, high: number) => { m4.makeRotationY(Math.PI - s.heading).scale(one.set(1, high, 1)); m4.setPosition(s.pos[0] + Math.cos(Math.PI - s.heading) * along, y, s.pos[2] - sin(Math.PI - s.heading) * along); bones[bone].multiplyMatrices(inverse, m4); };
  return {
    root,
    async prepare(tier: Tier) { act = was = ""; turned = 0; bits?.reset(); if (body) return; const low = tier === "low"; body = new Mesh(drawPrinter(!low, true), printerMaterial(own, low, true)); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "printer hero"; bits = createBits(low ? 20 : 40); root.add(body, bits.mesh); },
    frame(m, shots, state, dt) {
      if (!body || !bits) return; body.visible = m !== null; if (!m) { act = ""; bits.frame(dt); return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      placed.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); inverse.copy(placed).invert(); body.matrix.copy(placed); body.matrixWorldNeedsUpdate = true;
      if (m.fresh || fresh) {
        const goal = want(m), aim = state.units.find((u) => u.id === state.target); if (aim && m.unit.id === state.active && !m.masked) { v.fromArray(aim.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        swing += (goal.swing - swing) * 0.4; goal.swing = swing; toward(now, goal, first || (fresh && SNAP.has(act)) ? 1 : 0.55); pose(now); own.uGaze.value.w = m.tick * 0.55;
      }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.x = turned; own.uBad.value.y = m.cracked ? 1 : 0;
      for (const bone of [BONE.wall, BONE.nozzle]) bones[bone].makeScale(GONE, GONE, GONE);
      const s: PowerShot | undefined = shots[0]; if (s) {
        if (s.act === "print") { const k = clamp(s.t / s.dur), run = k * RUNS, p = run % 2; own.uGrow.value.w = k * HIGH; stand(BONE.wall, s, 0, 0, 1); stand(BONE.nozzle, s, (p < 1 ? p * 2 - 1 : 3 - p * 2) * 2.7, k * HIGH + 0.05, 1); }
        else { own.uGrow.value.w = 9; const sinks = soft((s.t - s.dur + 0.3) / 0.3); stand(BONE.wall, s, 0, -1.7 * sinks, 1); if (was === "print") bits.burst([s.pos[0], 1.5, s.pos[2]], 10, 3.6, WALL); }
        was = s.act;
      } else was = "";
      bits.frame(dt); if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.9 : 3.5) * SIZE; m.hand[2] = spins ? 1.9 * SIZE : 0; }
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bits?.dispose(); root.clear(); body = null; bits = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#ece8f5", second: "#5b48b8", third: "#3fc9b4", trim: "#fbf8f0", cape: "#3f7fd0", white: "#ffffff" };
export const hero: HeroFile = {
  id: "printer", body: { tall: 1.5, top: 1.5, thick: 0.45, wide: 0.52, stride: 0.75, swing: 0, bob: 0, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#4b4668", amount: 0.7 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.9, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.5 : 0.5, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.85, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.6, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.38, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
