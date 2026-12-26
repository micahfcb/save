/**
 * Digger Dan as a hero: small, with a white hard hat and a blue cape. He is drawn by the shapes and the paint of the boss (../digger), so nothing is downloaded.
 * His power: he digs, a hump of sand runs to the marked crook, and a big shovel comes up under him and his friends. `state.powers`, one shot: dig, lift, tip (sim/powers/digger.ts).
 * Two draw calls: he with his hump and his big shovel, and the lumps of sand.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial, Vector3 } from "three";
import type { PowerShot, Tier } from "../../contract.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { BONE, drawDigger } from "../digger/figure.ts";
import { createLumps, type Lumps } from "../digger/lumps.ts";
import { diggerMaterial, diggerUniforms } from "../digger/paint.ts";
import { calm, createRig, type Pose, toward } from "../digger/rig.ts";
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
  const o = calm(), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t; o.up = 0.010 * odd; o.tall = 1 + 0.02 * sin(beat * 0.45); o.pupil = 0.44; if (beat % 43 < 2) o.lids = [0.95, 0.95];
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), bump = beat * 1.1; o.lean = 0.12 * go * clamp(m.ahead / Math.max(0.1, m.speed), -1); o.tip = 0.05 * sin(bump) * go; o.lift = [0.05 * Math.max(0, sin(bump)) * go, 0.05 * Math.max(0, -sin(bump)) * go]; o.arm = [0.35 + 0.08 * sin(bump), 2.05, 0.7]; o.mouth = [0.36, 0.95, 0.22, 1]; o.swing = go; break; }
    // With his power the shovel goes deep into the sand. A ball he hits with the back of it.
    case "kick": { const g = soft(t / 0.16); if (m.shot) { o.lean = 0.34 * g; o.arm = [0.2 + 1.35 * g, 1.1 - 0.05 * g, 0.55 + 0.35 * g]; } else { o.lean = -0.10 + 0.24 * g; o.arm = [-0.5 + 1.9 * g, 1.1 - 0.5 * g, 0.5]; o.out = 0.12 - 0.5 * g; o.turn = -0.35 + 0.6 * g; } o.lids = [0.12, 0.12]; o.slant = 0.2; o.frown = [0.3, 0.3]; o.mouth = [0.38, 0.9, 0.34, 1]; o.swing = 0.8; break; }
    case "grab": o.arm = [1.2, 1.1, 0.9]; o.out = -0.35; o.lean = 0.30; o.gaze = [0, -0.6]; o.mouth = [0.28, 0.8, 0.12, 1]; break;
    case "carry": case "catchAndSlam": o.arm = [-0.12 + 0.03 * odd, 0.35, -1.1]; o.out = -0.42; o.gaze = [0, 0.6]; o.brows = [0.08, 0.08]; o.frown = [-0.15, -0.15]; o.tip = 0.03 * sin(beat * 1.1) * clamp(m.speed / 2); break;
    case "spin": o.arm = [1.15, 0.35, 0.3]; o.out = -0.5; o.lean = -0.16; o.mouth = [0.40, 0.8, 0.40, 1]; o.brows = [0.1, 0.1]; o.swing = 1.3; break;
    case "toss": o.arm = [1.0, 0.4, -0.3]; o.out = -0.3; o.lean = 0.26; o.mouth = [0.40, 0.9, 0.38, 1]; o.swing = 0.7; break;
    case "swapIn": o.up = 0.12; o.tall = 1.08; o.arm = [0.05, 0.5, 0.4]; o.mouth = [0.40, 1, 0.38, 1]; o.brows = [0.12, 0.12]; o.swing = 1; break;
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = 0.22 * h; o.tall = 0.95 + 0.11 * h; o.arm = [0.05 + 0.25 * odd, 0.5 + 0.3 * odd, 0.4]; o.pupil = 0.48; o.brows = [0.1, 0.1]; o.mouth = [0.40, 1, 0.36, 1]; break; }
    case "squashed": o.arm = [1.3, 1.4, 0.5]; o.dizzy = 1; o.mouth = [0.24, -0.6, 0.12, 0]; o.frown = [-0.4, -0.4]; break;
    // He plays for the bad guys: his color is gone, the shovel is up like a claw, and he grins.
    case "turned": { const high = m.unit.dur > 0 && t < m.unit.dur ? -0.25 : 0.2; o.arm = [high + 0.05 * odd, 1.2, 0.7]; o.lean = 0.10; o.lids = [0.28, 0.36]; o.slant = 0.34; o.frown = [0.45, 0.45]; o.brows = [-0.05, -0.05]; o.pupil = 0.32; o.mouth = [0.40, 0.8, 0.20, 1]; break; }
    case "carried": case "flying": o.kick = [0.5 * odd, -0.5 * odd]; o.arm = [0.4 + 0.3 * odd, 0.7, 0.4]; o.out = 0.6; o.dizzy = 1; o.mouth = [0.26, -0.3, 0.26, 0]; break;
    case "sorry": o.arm = [0.75, 2.2, 1.0]; o.lean = 0.12; o.pupil = 0.52; o.gaze = [0.1, 0.45]; o.frown = [-0.5, -0.5]; o.mouth = [0.18, -0.8, 0.04, 0]; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.frown = [-0.35, -0.35]; o.brows = [0.08, 0.08]; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.mouth[0] *= 0.7; o.pupil *= 0.8; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "digger hero"; const own = diggerUniforms(), pose = createRig(own), now = calm(), place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), tilt = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), bones = own.uBone.value;
  let body: Mesh | null = null, lumps: Lumps | null = null, act = "", swing = 0, turned = 0, was = "", trail = 0;
  /** Puts the hump or the big shovel into the world, though both are parts of his figure. */
  const stand = (bone: number, s: PowerShot, y: number, lean: number, wide: number, high: number) => { m4.makeRotationY(Math.PI - s.heading).multiply(tilt.makeRotationX(lean)).scale(one.set(wide, high, wide)).setPosition(s.pos[0], y, s.pos[2]); bones[bone].multiplyMatrices(inverse, m4); };
  return {
    root,
    async prepare(tier: Tier) { act = was = ""; turned = 0; lumps?.reset(); if (body) return; const low = tier === "low"; body = new Mesh(drawDigger(!low, true), diggerMaterial(own, low, true)); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "digger hero"; lumps = createLumps(low ? 24 : 48); root.add(body, lumps.mesh); },
    frame(m, shots, state, dt) {
      if (!body || !lumps) return; body.visible = m !== null; if (!m) { act = ""; lumps.frame(dt); return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); inverse.copy(place).invert(); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      const runs = (m.act === "carried" ? 4 : m.ahead / SIZE) * dt; own.uDig.value.x -= runs; own.uDig.value.y -= runs;
      if (m.fresh || fresh) {
        const goal = want(m), aim = state.units.find((u) => u.id === state.target); if (aim && m.unit.id === state.active && !m.masked) { v.fromArray(aim.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        swing += (goal.swing - swing) * 0.4; goal.swing = swing; toward(now, goal, first || (fresh && SNAP.has(act)) ? 1 : 0.55); pose(now); own.uGaze.value.w = m.tick * 0.55;
      }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.x = turned; own.uBad.value.y = m.cracked ? 1 : 0;
      for (const bone of [BONE.hump, BONE.scoop]) bones[bone].makeScale(GONE, GONE, GONE);
      const s: PowerShot | undefined = shots[0]; if (s) {
        if (s.act === "dig") { const k = soft(s.t / 0.12); stand(BONE.hump, s, 0, 0, 0.55 + 0.45 * k, 0.4 + 0.6 * k); trail -= dt; if (trail <= 0) { trail = 0.05; lumps.burst(s.pos, 2, 2.6); } }
        else if (s.act === "lift") { const k = s.t / 0.3, up = k < 1 ? soft(k) * 1.12 : 1.12 - 0.12 * soft((s.t - 0.3) / 0.14); stand(BONE.scoop, s, -1.35 + 1.35 * up, 0.05 * sin(s.t * 26) * clamp(1.4 - k), 1, 1); }
        else stand(BONE.scoop, s, -1.7 * soft(s.t / s.dur), 0.9 * soft((s.t / s.dur) * 1.6), 1, 1);
        if (s.act === "lift" && was === "dig") lumps.burst(s.pos, 18, 4.6); was = s.act;
      } else was = "";
      lumps.frame(dt); if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.3 : 2.45) * SIZE; m.hand[2] = spins ? 1.45 * SIZE : 0; }
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } lumps?.dispose(); root.clear(); body = null; lumps = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#dcab35", second: "#5a4390", third: "#2fae9f", trim: "#fbf8f0", cape: "#3f7fd0", white: "#ffffff" };
export const hero: HeroFile = {
  id: "digger", body: { tall: 1.5, top: 1.4, thick: 0.45, wide: 0.52, stride: 0.75, swing: 0, bob: 0, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#4b4668", amount: 0.7 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
