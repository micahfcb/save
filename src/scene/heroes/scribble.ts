/**
 * The Scribble as a hero: a small tangle of wax lines with a turquoise cape and a shorter crayon. He is drawn by the shapes and the shader of the boss (bosses/scribble), so nothing is downloaded.
 * His power: the crayon jumps out of his hand and draws a fast loop around up to three crooks, and the loop pulls them together. One draw call, also with the power.
 * `state.powers`, one shot. pos: middle of the loop on the ground, r: its radius now. Acts: loop (it is drawn), pull (r gets small, `units` are inside), knot (they lie there dizzy, the line fades).
 */
import { type DataTexture, Matrix4, Mesh, Quaternion, Vector3, type Vector4, Group } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { BONE, CRAYON, drawScribble } from "../bosses/scribble/lines.ts";
import { calmPose, type Pose } from "../bosses/scribble/moves.ts";
import { createRig, toward } from "../bosses/scribble/rig.ts";
import { heroUniforms, wax, waxUniforms } from "../bosses/scribble/wax.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { type Shared, share } from "../share.ts";
import { drawGrain } from "../worlds/chalk/grain.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss, and how long his crayon is beside that of the boss. */
const SIZE = 0.365, PEN = 0.60, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);

/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment, steps: number): Pose {
  const o = calmPose(), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, breath = sin(beat * 0.2); o.box = 1; o.pen = m.shot || m.carries ? 0 : 1; o.tall = 1 + 0.02 * breath; o.hands[1] = [-1.62, 1.28, 0.55]; o.crayon = [0.04, 0, 0.12]; if (beat % 41 < 2) o.lids = [0.95, 0.95];
  switch (m.act) {
    case "move": {
      const go = clamp(m.speed / 2), a = steps * 1.55, v = Math.max(0.1, m.speed), sx = m.aside / v, sz = m.ahead / v; for (const i of [0, 1]) { const c = Math.cos(a + i * Math.PI) * 0.72 * go, h = Math.max(0, sin(a + i * Math.PI)) * 0.52 * go, f = o.feet[i]; f[0] = f[0] * (1 - 0.35 * go) + c * sx; f[2] += c * sz; f[1] = h; o.toes[i] = -h; }
      o.lean = 0.16 * go * sz; o.tip = -0.12 * go * sx + 0.08 * sin(a) * go; o.up = 0.16 * Math.abs(sin(a)) * go; o.hands[0] = [1.38, 1.6, 0.2 - 0.6 * Math.cos(a) * go]; o.hands[1] = [-1.40, 1.65, 0.7]; o.crayon = [-0.75, 0.2, 0.30]; o.mouth = [0.8, 0.8, 0.86, 0.1]; o.swing = go; break;
    }
    // With a ball he swings the crayon like a bat. With his power it is out of his hand, and he shows it the way.
    case "kick": { const g = soft(t / 0.24); if (m.shot) { o.hands = [[1.5, 2.1, 0.3], [-0.75, 2.5 - 0.3 * g, 1.6]]; o.bend = [0.4, 0.1]; o.turn = 0.25 - 0.4 * g; } else { o.hands = [[0.2, 1.35, 1.35], [-0.35, 1.05, 1.5]]; o.bend = [0.1, 0.1]; o.crayon = [2.0, 0, -0.9 + 2.1 * g]; o.turn = -0.7 + 1.5 * g; } o.lean = 0.2 - 0.1 * g; o.feet = [[0.75, 0, 0.7 - 0.3 * g], [-0.72, 0, -0.45]]; o.lids = [0.12, 0.12]; o.slant = 0.2; o.frown = [0.3, 0.3]; o.brows = [0.1, 0.1]; o.mouth = [0.95, 0.6, 0.86, 0]; o.pupil = 0.38; o.swing = 0.8; break; }
    case "grab": o.hands = [[0.6, 1.05, 1.75], [-0.6, 1.05, 1.75]]; o.bend = [0.3, 0.3]; o.lean = 0.35; o.pen = 0; o.mouth = [0.5, 0.7, 0.8, 0]; o.gaze = [0, -0.6]; o.pupil = 0.38; break;
    case "carry": case "catchAndSlam": o.hands = [[0.92, 3.95 + 0.05 * odd, 0.1], [-0.92, 3.95 - 0.05 * odd, 0.1]]; o.bend = [0.45, 0.45]; o.pen = 0; o.lean = -0.04; o.gaze = [0, 0.4]; o.brows = [0.22, 0.24]; o.frown = [-0.1, -0.1]; if (m.speed > 0.5) for (const i of [0, 1]) { const c = Math.cos(steps * 1.7 + i * Math.PI); o.feet[i][2] += c * 0.5; o.feet[i][1] = Math.max(0, sin(steps * 1.7 + i * Math.PI)) * 0.35; } break;
    case "spin": o.hands = [[0.35, 2.2, 1.9], [-0.35, 2.2, 1.9]]; o.bend = [0.05, 0.05]; o.pen = 0; o.lean = -0.22; o.feet = [[0.7, 0, 0.45], [-0.7, 0, -0.1]]; o.lids = [0, 0]; o.pupil = 0.36; o.mouth = [1.0, 0.6, 0.86, 0]; o.swing = 1.4; break;
    case "toss": o.hands = [[0.8, 2.7, 1.6], [-0.8, 2.7, 1.6]]; o.bend = [0.05, 0.05]; o.pen = 0; o.lean = 0.26; o.feet = [[0.7, 0, 0.6], [-0.7, 0, -0.5]]; o.mouth = [1.05, 0.7, 0.9, 0]; o.lids = [0, 0]; o.pupil = 0.38; o.swing = 0.7; break;
    case "swapIn": o.hands = [[1.65, 3.0, 0.3], [-1.65, 2.8, 0.4]]; o.bend = [0.1, 0.1]; o.crayon = [0.1, 0, 0.45]; o.mouth = [1.0, 0.8, 0.92, 0]; o.lids = [0, 0]; o.brows = [0.26, 0.28]; o.feet = [[0.85, 0.1, 0.2], [-0.85, 0.1, 0.1]]; o.swing = 1; break;
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = 0.24 * h; o.tall = 1.05 - 0.1 * (1 - h); o.hands = [[1.5, 3.2, 0.3], [-1.55, 2.9 + 0.12 * odd, 0.4]]; o.bend = [0.15, 0.1]; o.crayon = [0.1, 0, 0.5]; o.mouth = [1.0, 0.85, 0.92, 0]; o.lids = [0.40, 0.40]; o.slant = -0.1; o.brows = [0.24, 0.26]; for (const f of o.feet) f[1] = 0.2 * h; break; }
    case "squashed": o.hands = [[1.7, 1.2, 0.2], [-1.7, 1.1, 0.3]]; o.bend = [0, 0]; o.crayon = [0.2, 0, 1.3]; o.dizzy = 1; o.lids = [0.05, 0.05]; o.mouth = [0.45, -0.6, 0.62, 0.3]; o.frown = [-0.4, -0.4]; break;
    // He plays for the bad guys: claws up, one lid hangs, and he grins.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur, high = wind ? 3.1 : 2.2; o.hands = [[1.45, high + 0.12 * odd, 0.8], [-1.5, high - 0.12 * odd, 0.8]]; o.bend = [0.55, 0.45]; o.crayon = [0.35, 0, 0.3 + 0.08 * odd]; o.lean = 0.16; o.lids = [0.30, 0.42]; o.slant = 0.34; o.frown = [0.45, 0.45]; o.brows = [-0.04, -0.04]; o.pupil = 0.32; o.mouth = [0.8, 0.75, 0.9, 0.25]; break; }
    case "carried": case "flying": o.hands = [[1.6, 2.6 + 0.3 * odd, 0.3], [-1.6, 2.6 - 0.3 * odd, 0.3]]; o.bend = [0.1, 0.1]; o.pen = 0; o.dizzy = 1; o.lids = [0, 0]; o.mouth = [0.9, -0.3, 0.62, 0]; o.feet = [[0.7, 0.2 + 0.2 * odd, 0.5], [-0.7, 0.2 - 0.2 * odd, 0.2]]; break;
    case "sorry": o.hands = [[0.24, 1.02, 1.28], [-0.22, 1.04, 1.28]]; o.bend = [0.5, 0.5]; o.pen = 0; o.lean = 0.18; o.pupil = 0.60; o.gaze = [0.15, 0.42]; o.lids = [0.04, 0.04]; o.frown = [-0.52, -0.52]; o.mouth = [0.12, -0.55, 0.42, 0]; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.frown = [-0.35, -0.35]; o.brows = [0.2, 0.2]; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.mouth[0] *= 0.6; o.pupil *= 0.8; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "scribble hero"; const own = { ...waxUniforms(), ...heroUniforms() }, rig = createRig(own, PEN), draw = own.uDraw.value as Vector4, bad = own.uBad.value, loop = own.uLoop.value, run = own.uRun.value, now = calmPose(), place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), v = new Vector3(), way = new Vector3(), up = new Vector3(0, 1, 0), q = new Quaternion(), one = new Vector3(), cape = new Matrix4();
  let body: Mesh | null = null, grain: Shared<DataTexture> | null = null, act = "", steps = 0, swing = 0, turned = 0, gone = 9, home = 1;
  const from = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
  return {
    root,
    async prepare(tier: Tier) { act = ""; turned = 0; if (body) return; const low = tier === "low"; grain = share("paper grain", () => drawGrain(tier === "high" ? 8 : low ? 2 : 4)); own.uGrain.value = grain.value; (own.uForm.value as Vector4).z = 0; draw.z = 9; body = new Mesh(drawScribble(!low, true), wax(own, low, true)); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "scribble hero"; root.add(body); },
    frame(m, shots, state, dt, time) {
      if (!body) return; body.visible = m !== null; if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; steps += (m.speed / SIZE) * dt;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); inverse.copy(place).invert(); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true; draw.x = Math.floor(time * 6) % 3;
      if (m.fresh || fresh) {
        const goal = want(m, steps), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        swing += (goal.swing - swing) * 0.4; goal.swing = 0; toward(now, goal, first || (fresh && SNAP.has(act)) ? 1 : 0.55); rig.pose(now);
        // The cape hangs from his neck and flies up behind him as he runs.
        cape.makeTranslation(0, 2.42, 0); rig.bones[BONE.box].copy(rig.bones[BONE.body]).multiply(cape).multiply(m4.makeRotationX(0.06 + 0.30 * clamp(swing))); bad.z = 0.7 * clamp(swing); bad.w = m.tick * 0.55;
      }
      // The loop. The crayon runs ahead of its line, and comes back when it is done.
      const s: PowerShot | undefined = shots[0]; if (s) {
        const k = clamp(s.t / Math.max(0.01, s.dur)), drawing = s.act === "loop"; loop.set(s.pos[0], s.pos[1], s.pos[2], Math.max(0.35, s.r)); run.set(drawing ? k * (1.35 - 0.35 * k) : 1, s.act === "knot" ? 1 - soft((k - 0.3) / 0.7) : 1, -s.heading + Math.PI / 2, 0); gone = 0;
        if (drawing) { const a = run.z + run.x * 6.2832 * 2.1; v.set(s.pos[0] + Math.cos(a) * s.r, s.pos[1] + 0.55 + 0.32 * run.x, s.pos[2] + sin(a) * s.r); from.copy(v); home = 0; } else home = Math.min(1, home + dt / 0.22);
        if (home < 1) { v.copy(from).applyMatrix4(inverse); const h = now.hands[1], g = soft(home); v.lerp(one.set(h[0], h[1], h[2] + 0.12), g); way.set(0.35, 1, 0.1).normalize(); q.setFromUnitVectors(up, one.copy(way).negate()); v.addScaledVector(way, CRAYON.half * PEN * (1 - g)); rig.bones[BONE.crayon].compose(v, q, one.setScalar(PEN * (drawing ? 1.25 : 1.25 - 0.25 * g))); }
        else rig.bones[BONE.crayon].compose(v.set(now.hands[1][0], now.hands[1][1], now.hands[1][2] + 0.12), q.identity(), one.setScalar(PEN));
      } else { gone += dt; run.y = 0; home = 1; }
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 2.2 : 3.9) * SIZE; m.hand[2] = spins ? 1.9 * SIZE : 0; }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); bad.x = turned; bad.y = m.cracked ? 1 : 0;
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); grain?.dispose(); root.clear(); body = null; grain = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#6a35d8", second: "#2c1a78", third: "#9b78ea", trim: "#fff3d6", cape: "#0fa39c", white: "#ffffff" };
export const hero: HeroFile = {
  id: "scribble", body: { tall: 1.5, top: 1.52, thick: 0.34, wide: 0.55, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
