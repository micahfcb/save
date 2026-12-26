/**
 * Grumpy Gift as a hero: the present in his ruby stripes, with a green cape and a gold star, and glad at last. He is drawn by the shapes and the shader of the boss (bosses/gift), so nothing is downloaded.
 * His power: he throws a small present. It flies in an arc over everything, springs open, and a ribbon ties up to four crooks. One draw call, also with the power.
 * `state.powers`, one shot. toss: it flies. burst: it is open, a ribbon runs to each of `units`. bow: they are tied up and dizzy.
 */
import { type DataTexture, Group, Matrix4, Mesh, Vector3 } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { BONE, BOX, drawHero, giftMaterial, giftUniforms } from "../bosses/gift/model.ts";
import { clamp, sin, soft, spring } from "../bosses/gift/moves.ts";
import { calmPose, createRig, LEGS, toward, type Pose } from "../bosses/gift/rig.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { type Shared, share } from "../share.ts";
import { drawGrain } from "../worlds/chalk/grain.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.50, HALF = BOX.w / 2;
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment, steps: number): Pose {
  const o = calmPose(), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, breath = sin(beat * 0.2);
  // Glad, with wide eyes. The lid is never quite shut.
  Object.assign(o, { lids: [0.10, 0.10], slant: 0, frown: [-0.12, -0.12], brows: [0.06, 0.06], mouth: [0.40, 0.95, 0.30, 0], pupil: 0.50, lid: 0.05 + 0.015 * breath, tall: 1 + 0.015 * breath, hands: [[1.42, 0.40, 0.35], [-1.42, 0.40, 0.35]] }); if (beat % 41 < 2) o.lids = [0.95, 0.95];
  switch (m.act) {
    case "move": {
      const go = clamp(m.speed / 2), a = steps * 1.55, v = Math.max(0.1, m.speed), sx = m.aside / v, sz = m.ahead / v; for (const i of [0, 1]) { const p = a + i * Math.PI, c = Math.cos(p) * 0.72 * go, h = Math.max(0, sin(p)) * 0.5 * go, f = o.feet[i]; f[0] = f[0] * (1 - 0.3 * go) + c * sx; f[2] += c * sz; f[1] = h; o.toes[i] = -h; o.hands[i] = [i ? -1.4 : 1.4, 0.5, 0.35 - Math.cos(p) * 0.65 * go]; }
      o.lean = 0.13 * go * sz; o.tip = -0.10 * go * sx + 0.08 * sin(a) * go; o.up = LEGS - 0.06 + 0.14 * Math.abs(sin(a)) * go; o.lid = 0.05 + 0.12 * Math.abs(sin(a)) * go; o.mouth = [0.42, 1, 0.5, 0]; break;
    }
    // His power goes over his head with both hands. A ball he kicks like everybody.
    case "kick": { const g = soft(t / 0.22); if (m.shot) { o.hands = [[0.55, 1.75 - 0.5 * g, 0.4 + 1.4 * g], [-0.55, 1.75 - 0.5 * g, 0.4 + 1.4 * g]]; o.bend = [0.15, 0.15]; o.lean = -0.18 + 0.42 * g; o.lid = 0.35 * (1 - g) + 0.05; } else { o.feet[1] = [-0.42, 0.45 * sin(g * 3), -0.5 + 1.6 * g]; o.toes[1] = -0.5; o.lean = -0.14 * g; o.hands = [[1.4, 0.9, 0.7], [-1.4, 0.8, -0.4]]; } o.lids = [0.05, 0.05]; o.slant = 0.15; o.frown = [0.18, 0.18]; o.mouth = [0.46, 0.8, 0.8, 0]; o.pupil = 0.42; break; }
    case "grab": o.hands = [[0.7, 0.5, 1.6], [-0.7, 0.5, 1.6]]; o.lean = 0.3; o.mouth = [0.3, 0.7, 0.8, 0]; o.gaze = [0, -0.5]; break;
    case "carry": case "catchAndSlam": o.hands = [[0.82, 2.62 + 0.04 * odd, 0.1], [-0.82, 2.62 - 0.04 * odd, 0.1]]; o.bend = [0.4, 0.4]; o.lean = -0.04; o.lid = 0; o.gaze = [0, 0.5]; if (m.speed > 0.5) for (const i of [0, 1]) { const p = steps * 1.7 + i * Math.PI; o.feet[i][2] += Math.cos(p) * 0.5; o.feet[i][1] = Math.max(0, sin(p)) * 0.35; } break;
    case "spin": o.hands = [[0.4, 0.95, 1.9], [-0.4, 0.95, 1.9]]; o.bend = [0.05, 0.05]; o.lean = -0.2; o.feet = [[0.5, 0, 0.45], [-0.5, 0, -0.1]]; o.lid = 0.25; o.lids = [0, 0]; o.mouth = [0.46, 0.7, 1, 0]; break;
    case "toss": o.hands = [[0.8, 1.35, 1.6], [-0.8, 1.35, 1.6]]; o.bend = [0.05, 0.05]; o.lean = 0.24; o.feet = [[0.5, 0, 0.6], [-0.5, 0, -0.5]]; o.lids = [0, 0]; o.mouth = [0.46, 0.8, 1, 0]; o.lid = 0.3; break;
    // He jumps in out of his own box: the lid flies up.
    case "swapIn": { const g = clamp(t / 0.5); o.hands = [[1.5, 1.7, 0.3], [-1.5, 1.7, 0.3]]; o.bend = [0.1, 0.1]; o.lid = 0.9 * sin(g * Math.PI); o.open = 0.5 * sin(g * Math.PI); o.tall = 1.12 - 0.12 * g; o.mouth = [0.48, 1, 1, 0]; o.lids = [0, 0]; break; }
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = LEGS + 0.25 * h; o.hands = [[1.4, 1.75, 0.3], [-1.4, 1.6 + 0.12 * odd, 0.4]]; o.bend = [0.15, 0.1]; o.lid = 0.45 * h; o.tilt = 0.1 * odd * h; o.mouth = [0.48, 1, 0.95, 0]; o.lids = [0.45, 0.45]; o.slant = -0.25; for (const f of o.feet) f[1] = 0.22 * h; break; }
    case "squashed": o.hands = [[1.5, 0.3, 0.2], [-1.5, 0.3, 0.3]]; o.dizzy = 1; o.lids = [0.05, 0.05]; o.mouth = [0.3, -0.6, 0.4, 0.4]; o.frown = [-0.4, -0.4]; o.lid = 0.2; o.tilt = 0.2; break;
    // He plays for the bad guys: the old grumpy face.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; o.hands = [[1.35, (wind ? 1.7 : 1.1) + 0.1 * odd, 0.8], [-1.35, (wind ? 1.7 : 1.1) - 0.1 * odd, 0.8]]; o.lean = 0.14; o.lids = [0.34, 0.34]; o.slant = 0.42; o.frown = [0.5, 0.5]; o.brows = [0, 0]; o.pupil = 0.36; o.mouth = [0.46, 0.7, 0.6, 0.3]; break; }
    case "carried": case "flying": o.hands = [[1.5, 1.2 + 0.3 * odd, 0.3], [-1.5, 1.2 - 0.3 * odd, 0.3]]; o.dizzy = 1; o.lids = [0, 0]; o.mouth = [0.4, -0.3, 0.8, 0]; o.feet = [[0.5, 0.15 + 0.12 * odd, 0.3 * odd], [-0.5, 0.15 - 0.12 * odd, -0.3 * odd]]; o.lid = 0.15; break;
    // Sorry! He gives his bow a tug and looks up from below.
    case "sorry": o.hands = [[0.32, 0.14, 1.15], [-0.30, 0.10, 1.18]]; o.bend = [0.4, 0.4]; o.lean = 0.16; o.pupil = 0.62; o.gaze = [0.12, 0.45]; o.lids = [0.06, 0.06]; o.frown = [-0.52, -0.52]; o.mouth = [0.20, -0.7, 0.06, 0]; o.lid = 0; o.feet = [[0.24, 0, 0.12], [-0.24, 0, 0.12]]; o.toes = [0, 0]; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.frown = [-0.4, -0.4]; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.pupil *= 0.8; o.lid = 0.12; o.tilt = 0.12; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "gift hero"; const own = giftUniforms(), rig = createRig(own), bones = rig.bones, now = calmPose(), place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), turn = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
  let body: Mesh | null = null, grain: Shared<DataTexture> | null = null, act = "", steps = 0, turned = 0, wind = 0;
  const none = (n: number) => bones[n].makeScale(1e-4, 1e-4, 1e-4);
  return {
    root,
    async prepare(tier: Tier) { act = ""; turned = 0; if (body) return; const low = tier === "low"; grain = share("paper grain", () => drawGrain(tier === "high" ? 8 : low ? 2 : 4)); own.uGrain.value = grain.value; own.uLids.value.w = 0.6; body = new Mesh(drawHero(tier === "high"), giftMaterial(own, "hero")); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "gift hero"; root.add(body); },
    frame(m, shots, state: GameState, dt, time) {
      if (!body) return; body.visible = m !== null; if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; steps += (m.speed / SIZE) * dt;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); inverse.copy(place).invert(); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true; own.uLook.value.w = time * 0.9;
      if (m.fresh || fresh) {
        const goal = want(m, steps), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        toward(now, goal, first || (fresh && SNAP.has(act)) ? 1 : 0.55); rig.pose(now);
        // The cape hangs from the edge at his back and flies up behind him as he runs.
        const fast = clamp(m.speed / 6 + (["spin", "toss", "swapIn"].includes(m.act) ? 0.7 : 0)); wind += (fast - wind) * 0.4; bones[BONE.spring].copy(bones[BONE.box]).multiply(m4.makeTranslation(0, BOX.h - 0.06, -HALF - 0.03)).multiply(turn.makeRotationX(0.10 + 0.75 * wind + 0.10 * sin(m.tick * 1.1) * (0.3 + wind)));
      }
      const s: PowerShot | undefined = shots[0]; for (let i = 0; i < 4; i++) none(BONE.tie + i); if (!s) none(BONE.ball); else gift(s, state);
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? LEGS + 0.95 : LEGS + 3.02) * SIZE; m.hand[2] = spins ? 1.9 * SIZE : 0; }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.x = turned; own.uBad.value.y = m.cracked ? 1 : 0;
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); grain?.dispose(); root.clear(); body = null; grain = null; },
  };
  /** The small present, and the ribbons. All of it is told in the world. */
  function gift(s: PowerShot, state: GameState): void {
    const k = clamp(s.t / Math.max(0.01, s.dur)), ball = bones[BONE.ball], yaw = Math.PI - s.heading;
    if (s.act === "toss") ball.copy(inverse).multiply(m4.makeRotationY(yaw).multiply(turn.makeRotationX(k * 9))).setPosition(v.set(s.pos[0], s.pos[1] + 0.3, s.pos[2]).applyMatrix4(inverse)).scale(one.setScalar(0.62));
    // It lands, swells, and is gone when the ribbons are out.
    else if (s.act === "burst") { const g = (0.62 + 0.75 * spring(k)) * (k > 0.72 ? Math.max(0.02, 1 - (k - 0.72) / 0.28) : 1); ball.copy(inverse).multiply(m4.makeRotationY(yaw + k * 3)).setPosition(v.set(s.pos[0], 0.45 * g, s.pos[2]).applyMatrix4(inverse)).scale(one.setScalar(g)); } else none(BONE.ball);
    if (s.act === "toss") return;
    (s.units ?? []).slice(0, 4).forEach((id, i) => {
      const u = state.units.find((x) => x.id === id); if (!u) return; const out = s.act === "burst" ? soft((k - 0.2) / 0.7) : 1, g = s.act === "burst" ? 0.5 + 0.9 * out : 1.4 - 0.25 * soft(k * 3), gone = s.act === "bow" ? 1 - soft((k - 0.7) / 0.3) : 1; if (out <= 0.01) return;
      const x = s.pos[0] + (u.pos[0] - s.pos[0]) * out, z = s.pos[2] + (u.pos[2] - s.pos[2]) * out, y = u.pos[1] + 0.8 * sin(out * Math.PI) * (s.act === "burst" ? 1 : 0); bones[BONE.tie + i].copy(inverse).multiply(m4.makeRotationY(out * 7 + i)).setPosition(v.set(x, y, z).applyMatrix4(inverse)).scale(one.set(g, 1.1 * Math.max(0.02, gone), g));
    });
  }
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#d01f3a", second: "#f4bd3c", third: "#f3e7cc", trim: "#f4bd3c", cape: "#1f8a4c", white: "#ffffff" };
export const hero: HeroFile = {
  id: "gift", body: { tall: 1.5, top: 1.5, thick: 0.5, wide: 0.62, stride: 0.85, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.5 : 0.5, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
