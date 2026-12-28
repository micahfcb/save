/**
 * Captain Crease as a hero: small, of golden paper, with the cape of the team and its star. He is drawn by the folds, clothes and shaders of the boss (bosses/glider), so nothing is downloaded.
 * His power: three small paper planes that seek three bad guys by themselves. Three draw calls.
 */
import { Group, Matrix4, Mesh, Vector3, type DataTexture } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { FORMS, buildSheet } from "../bosses/glider/folds.ts";
import { CALM, createRig, toward, type Pose } from "../bosses/glider/rig.ts";
import { buildCaptain } from "../bosses/glider/shape.ts";
import { sheetPaper, sheetUniforms } from "../bosses/glider/sheet.ts";
import { Squad } from "../bosses/glider/squad.ts";
import { captainWear, wearUniforms } from "../bosses/glider/wear.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { share, type Shared } from "../share.ts";
import { drawWrinkles } from "../worlds/papersky/paper.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. His paper is smaller beside his head than that of the boss, and folded like a stunt plane. */
const SIZE = 0.47, PAPER = 0.92, FORM = 1, HIGH = 0.72, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]), WHOLE = new Set(["squashed", "carried", "flying"]);
const HERO: Pose = { ...CALM, lid: 1.0, slant: -0.08, pupil: 0.48, brow: 0.7, mouth: 0.45, wl: 0.10, wr: 0.10, pitch: -0.22, nod: 0.05, legs: 0.7, ll: 0.35, lr: 0.5, scarf: 0.2, hang: 0.55, flap: 0.5 };

function want(m: Moment): Pose {
  const o: Pose = { ...HERO }, beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t; o.up = 0.04 * sin(beat * 0.25); o.wl += 0.06 * sin(beat * 0.4); o.wr = o.wl; if (beat % 41 < 2) o.lid = 0.05;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 3); o.pitch = -0.22 + 0.36 * go * clamp(m.ahead / Math.max(0.1, m.speed), -1, 1); o.roll = -0.5 * go * (m.aside / Math.max(0.1, m.speed)); o.scarf = 0.2 + 1.1 * go; o.hang = 0.55 * (1 - go); o.ll = 0.5 + 0.7 * go; o.lr = 0.6 + 0.7 * go; o.flap = 0.5 + go; o.nod = 0.05 + 0.1 * go; break; }
    case "kick": o.pitch = m.shot ? -0.30 : t < 0.08 ? 0.1 : -0.42; o.lr = t < 0.08 ? 0.9 : -1.2; o.lid = 0.72; o.slant = 0.35; o.brow = 0; o.pupil = 0.36; o.wl = o.wr = m.shot ? (t < 0.12 ? 1.1 : -0.15) : 0.7; o.mouth = 0.7; o.scarf = 0.8; break;
    case "grab": o.pitch = 0.35; o.wl = o.wr = 1.1; o.gy = -0.5; o.pupil = 0.36; break;
    case "carry": case "catchAndSlam": o.wl = o.wr = 1.35; o.tl = o.tr = 0.3; o.gy = 0.55; o.nod = 0.3; o.squash = 0.96; o.pitch = -0.1; break;
    case "spin": o.pitch = -0.15; o.wl = o.wr = 1.0; o.lid = 1; o.pupil = 0.32; o.mouth = 0.6; o.scarf = 1.4; o.hang = 0; break;
    case "toss": o.pitch = 0.35; o.wl = o.wr = 0.2; o.lid = 1; o.mouth = 0.9; o.scarf = 1; break;
    case "swapIn": o.mouth = 1; o.lid = 1.05; o.wl = o.wr = 0.9; o.cap = 0.12; o.scarf = 1; break;
    case "cheer": o.up = 0.1 * Math.abs(sin(beat * 0.9)); o.mouth = 1; o.wl = 0.6 + 0.5 * odd; o.wr = 0.6 - 0.5 * odd; o.roll = 0.15 * odd; o.lid = 0.98; o.brow = 1; o.cap = 0.1 * Math.abs(sin(beat * 0.9)); break;
    case "squashed": o.swirl = 1; o.lid = 1.05; o.mouth = 0.6; o.wl = -0.5; o.wr = -0.5; o.cap = 0.1; break;
    case "turned": o.lid = 0.55; o.slant = 0.5; o.brow = -0.3; o.pupil = 0.30; o.wl = 0.12 + 0.15 * odd; o.wr = 0.12 - 0.15 * odd; o.mouth = 0.2; break;
    case "carried": case "flying": o.swirl = 1; o.mouth = 0.9; o.wl = 0.5 + 0.5 * odd; o.wr = 0.5 - 0.5 * odd; o.ll = 0.6 * odd; o.lr = -0.6 * odd; break;
    case "sorry": o.slant = -0.5; o.brow = 0.9; o.pupil = 0.62; o.gy = 0.35; o.wl = o.wr = -0.25; o.nod = -0.1; o.mouth = 0; break;
  }
  if (m.cracked && !m.masked && m.act !== "squashed") { o.slant = -0.35; o.wl -= 0.2; o.pupil *= 0.8; } return o;
}

function createPart(): HeroPart {
  const root = new Group(), paper = sheetUniforms(), wear = wearUniforms(), rig = createRig(paper, wear, PAPER), place = new Matrix4(), pose = new Matrix4(), inverse = new Matrix4(), wide = new Matrix4().makeScale(PAPER, PAPER, PAPER), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); root.name = "glider hero"; rig.form(FORM); paper.uDye.value.set(1.0, 0.70, 0.13, 1);
  let sheet: Mesh | null = null, captain: Mesh | null = null, wrinkles: Shared<DataTexture> | null = null, squad: Squad | null = null, act = "";
  return {
    root,
    async prepare(tier: Tier) { act = ""; if (captain) return; wrinkles = share("wrinkles", () => drawWrinkles(4)); sheet = new Mesh(buildSheet(FORMS[FORM], 8, 8), sheetPaper(paper, wrinkles.value)); captain = new Mesh(buildCaptain(tier === "high", true), captainWear(wear)); squad = new Squad(); for (const m of [sheet, captain]) { m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = "glider hero"; root.add(m); } root.add(squad.mesh); },
    frame(m, shots, state: GameState, dt, time) {
      if (!sheet || !captain || !squad) return; squad.frame(shots as PowerShot[], dt, time); sheet.visible = captain.visible = m !== null; if (!m) { act = ""; return; }
      const fresh = m.act !== act, begins = act === "", r = m.place, cast = m.bone("body"); if (fresh) rig.jolt(3, -3); act = m.act;
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(pose.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).multiply(pose.makeTranslation(0, HIGH, 0)).scale(one.setScalar(SIZE));
      if (m.fresh || fresh) { const goal = want(m), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse.copy(place).invert()); if (v.z > 0) { goal.gx = clamp(v.x / v.z, -0.7, 0.7); goal.look = 0.4 * goal.gx; } } toward(rig.now, goal, begins || (fresh && SNAP.has(act)) ? 1 : 0.55); }
      wear.uMood.value.x = clamp(wear.uMood.value.x + (m.masked ? dt : -dt) / 0.4); paper.uBody.value.w = wear.uMood.value.x; rig.frame(dt, time, m.cracked ? 0.9 : 0);
      captain.matrix.copy(place); sheet.matrix.multiplyMatrices(place, rig.body).multiply(wide); captain.matrixWorldNeedsUpdate = sheet.matrixWorldNeedsUpdate = true;
      if (m.carries) { m.hand[0] = 0; m.hand[1] = act === "spin" ? 0.8 : 1.62; m.hand[2] = act === "spin" ? 0.85 : 0; }
    },
    clear() { sheet?.geometry.dispose(); (sheet?.material as { dispose(): void } | undefined)?.dispose(); captain?.geometry.dispose(); (captain?.material as { dispose(): void } | undefined)?.dispose(); wrinkles?.dispose(); squad?.dispose(); root.clear(); sheet = captain = null; wrinkles = null; squad = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#ffc93c", second: "#8a4b22", third: "#f8efd8", trim: "#f8efd8", cape: "#12a59b", white: "#ffffff" };
export const hero: HeroFile = {
  id: "glider", body: { tall: 1.45, top: 1.5, thick: 0.42, wide: 0.7, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.95, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.42 : 0.42, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.76, 0.02], parent: 0 }, { name: `fore${s}`, pos: [x, 0.52, 0.02], parent: at }, { name: `hand${s}`, pos: [x, 0.36, 0.02], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
