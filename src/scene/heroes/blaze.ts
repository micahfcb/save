/**
 * Little Blaze as a hero: small, with a blue cape and his helmet with the gold star. He is drawn by the shapes and the fire of the boss (../blaze), so nothing is downloaded.
 * His power: blue water out of a small nozzle, swung once from side to side. `state.powers`, one shot: spray (sim/powers/blaze.ts). Three draw calls: he, the water, its drops.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial, Vector3 } from "three";
import type { V3 } from "../../contract.ts";
import { BONE, drawBlaze } from "../blaze/figure.ts";
import { blazeMaterial, blazeUniforms } from "../blaze/paint.ts";
import { calm, createRig, type Pose, toward } from "../blaze/rig.ts";
import { createWater, type Water } from "../blaze/water.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.62, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);
/** Too small to see: a part that is not there now. */
const GONE = 1e-3;

function want(m: Moment): Pose {
  const o = calm(), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t; o.high = 1 + 0.05 * sin(beat * 0.5); o.slant = 0.05; o.lids = [0.04, 0]; o.pupil = 0.56; o.mouth = [0.19, 0.95, 0.07, 1]; if (beat % 43 < 2) o.lids = [0.95, 0.3];
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), h = Math.abs(sin(beat * 0.95)); o.up = 0.34 * h * go; o.tall = 1 + (h - 0.45) * 0.16 * go; o.lean = 0.18 * go * clamp(m.ahead / Math.max(0.1, m.speed), -1); o.front = [0.5 + 0.7 * odd * go, 0.5 - 0.7 * odd * go]; o.bend = [1.1, 1.1]; o.high = 1.06; o.hat[0] = 0.07 * (1 - h) * go; o.swing = go; break; }
    // For his power he holds the nozzle with both hands and leans against the push. A ball he hits with his whole candle.
    case "kick": { const g = soft(t / 0.14); if (m.shot) { o.lean = 0.20 * g; o.front = [1.45 * g, 1.45 * g]; o.out = [0.05, 0.05]; o.bend = [0.25, 0.25]; o.up = 0.02 * odd; } else { o.lean = -0.26 + 0.62 * g; o.up = 0.22 * sin(clamp(t / 0.3) * 3.14); o.out = [1.6, 1.6]; o.front = [0.2, 0.2]; } o.lids = [0.16, 0]; o.slant = 0.45; o.angry = 0.5; o.mouth = [0.20, 0.8, 0.12, 1]; o.swing = 0.8; break; }
    case "grab": o.lean = 0.36; o.front = [1.3, 1.3]; o.out = [0.2, 0.2]; o.bend = [0.4, 0.4]; o.gaze = [0, -0.6]; break;
    case "carry": case "catchAndSlam": { const h = Math.abs(sin(beat * 0.95)) * clamp(m.speed / 2); o.up = 0.18 * h; o.front = [2.9, 2.9]; o.out = [0.35, 0.35]; o.bend = [0.2, 0.2]; o.gaze = [0, 0.6]; o.slant = -0.3; o.high = 0.84; o.tip = 0.03 * sin(beat * 1.1); break; }
    case "spin": o.front = [1.55, 1.55]; o.out = [0.15, 0.15]; o.bend = [0.1, 0.1]; o.lean = -0.16; o.mouth = [0.21, 0.8, 0.16, 1]; o.swing = 1.3; break;
    case "toss": o.front = [1.9, 1.9]; o.out = [0.3, 0.3]; o.bend = [0, 0]; o.lean = 0.28; o.mouth = [0.20, 0.9, 0.15, 1]; o.swing = 0.7; break;
    case "swapIn": o.up = 0.22; o.high = 1.3; o.front = [0.4, 2.9]; o.out = [0.8, 0.3]; o.bend = [1.2, 0.1]; o.mouth = [0.21, 1, 0.16, 1]; o.angry = 0.5; o.swing = 1; break;
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = 0.44 * h; o.tall = 0.94 + 0.12 * h; o.high = 1.05 + 0.2 * h; o.front = [2.7, 2.7]; o.out = [0.6 + 0.2 * odd, 0.6 - 0.2 * odd]; o.bend = [0.3, 0.3]; o.hat[0] = 0.22 * h; o.mouth = [0.21, 1, 0.16, 1]; break; }
    case "squashed": o.out = [1.4, 1.4]; o.bend = [0.1, 0.1]; o.dizzy = 1; o.high = 0.7; o.mouth = [0.15, -0.6, 0.06, 0]; o.slant = -0.5; break;
    // He plays for the bad guys: his fire is violet, his arms are up like claws, and he grins.
    case "turned": { const high = m.unit.dur > 0 && t < m.unit.dur ? 0.5 : 0; o.front = [1.5 + high + 0.08 * odd, 1.5 + high - 0.08 * odd]; o.out = [0.6, 0.6]; o.bend = [0.9, 0.9]; o.lean = 0.10; o.lids = [0.30, 0]; o.slant = 0.95; o.pupil = 0.36; o.mouth = [0.22, 0.8, 0.10, 1]; break; }
    case "carried": case "flying": o.out = [1.6 + 0.2 * odd, 1.6 - 0.2 * odd]; o.dizzy = 1; o.mouth = [0.16, -0.3, 0.12, 0]; break;
    case "sorry": o.front = [0.8, 0.8]; o.bend = [1.35, 1.35]; o.lean = 0.10; o.high = 0.86; o.pupil = 0.62; o.gaze = [0.1, 0.45]; o.slant = -0.9; o.mouth = [0.11, -0.8, 0.02, 0]; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.slant = -0.6; o.high *= 0.88; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.mouth[0] *= 0.7; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "blaze hero"; const own = blazeUniforms(), pose = createRig(own, true), now = calm(), placed = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), nozzle = own.uBone.value[BONE.nozzle], tip: V3 = [0, 0, 0];
  let body: Mesh | null = null, water: Water | null = null, act = "", swing = 0, turned = 0, last = -1;
  return {
    root,
    async prepare(tier) { act = ""; turned = 0; last = -1; water?.reset(); if (body) return; const low = tier === "low"; body = new Mesh(drawBlaze(!low, true), blazeMaterial(own, true)); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "blaze hero"; water = createWater(low); root.add(body, ...water.meshes); },
    frame(m, shots, state, dt) {
      if (!body || !water) return; body.visible = m !== null; if (!m) { act = ""; water.frame(dt); return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      placed.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); inverse.copy(placed).invert(); body.matrix.copy(placed); body.matrixWorldNeedsUpdate = true;
      if (m.fresh || fresh) {
        const goal = want(m), aim = state.units.find((u) => u.id === state.target); if (aim && m.unit.id === state.active && !m.masked) { v.fromArray(aim.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        swing += (goal.swing - swing) * 0.4; goal.swing = swing; toward(now, goal, first || (fresh && SNAP.has(act)) ? 1 : 0.55); pose(now); own.uGaze.value.w = m.tick * 0.55; own.uBend.value.y = -0.35 * swing;
      }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.x = turned; own.uBad.value.y = m.cracked ? 1 : 0; nozzle.makeScale(GONE, GONE, GONE);
      // The nozzle swings with the water, whatever his body does.
      const s = shots[0]; if (s) {
        const sx = sin(s.heading), sz = -Math.cos(s.heading), y = 0.62; m4.makeRotationY(Math.PI - s.heading).scale(one.setScalar(0.62)).setPosition(s.pos[0] + sx * 0.52, y, s.pos[2] + sz * 0.52); nozzle.multiplyMatrices(inverse, m4); tip[0] = s.pos[0] + sx * 0.80; tip[1] = y + 0.02; tip[2] = s.pos[2] + sz * 0.80;
        if (s.id !== last) { last = s.id; water.burst(tip, 8, 3.5); } water.jet(tip, s.heading, Math.max(0.3, s.r - 0.8), false);
      }
      water.frame(dt); if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.2 : 2.35) * SIZE; m.hand[2] = spins ? 1.4 * SIZE : 0; }
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } water?.dispose(); root.clear(); body = null; water = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#ffb02e", second: "#cf231f", third: "#e8ab3e", trim: "#f6e7c6", cape: "#2f73d8", white: "#ffffff" };
export const hero: HeroFile = {
  id: "blaze", body: { tall: 1.55, top: 1.6, thick: 0.45, wide: 0.5, stride: 0.75, swing: 0, bob: 0, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#4b4668", amount: 0.7 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.85, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.72, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
