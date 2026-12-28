/**
 * Zap as a hero: the lightning kite, small and full of light, with a golden cape. He is drawn by the shapes and the light of the boss (../zap), so nothing is downloaded.
 * His power: a blue spark leaps from his glove to the marked crook and on from one to the next, up to four. `state.powers`, one shot: `units` are those it has reached, in this order. Acts: chain, fade.
 * Two draw calls: he, and his lightning.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial, Vector3 } from "three";
import type { GameState, PowerShot, Tier, V3 } from "../../contract.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { createBolts, type Bolts } from "../zap/bolts.ts";
import { BONE, drawZap } from "../zap/figure.ts";
import { calm, createRig, type Pose, toward } from "../zap/rig.ts";
import { zapMaterial, zapUniforms } from "../zap/spark.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.62, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment, steps: number): Pose {
  const o = calm(), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t; o.tall = 1 + 0.025 * sin(beat * 0.45); o.lean = 0.03; if (beat % 43 < 2) o.lids = [0.95, 0.95];
  switch (m.act) {
    // His new cape catches up after he snaps into a confident stance.
    case "idle": {
      const bob = sin(beat * .42);
      o.tip = -.09 + .035 * bob; o.turn = .12;
      o.feet = [[.40, 0, .15], [-.41, 0, -.14]];
      o.hands = [[.85, .80 + .05 * bob, .43], [-1.02, 1.29 + .10 * bob, .52]];
      o.palm = [[-.54, -.73], [-.60, -2.29]];
      o.mouth = [.413, 1, .31, 1]; o.brows = [.05, -.015]; o.frown = [.04, .19]; o.swing = .52;
      break;
    }
    case "move": {
      const go = clamp(m.speed / 2), a = steps * 1.75, v = Math.max(0.1, m.speed), sx = m.aside / v, sz = m.ahead / v; for (const i of [0, 1]) { const p = a + i * Math.PI, c = -Math.cos(p) * 0.55 * go; o.feet[i][0] += c * sx * 0.7; o.feet[i][2] = c * sz; o.feet[i][1] = Math.max(0, sin(p)) * 0.42 * go; o.toes[i] = (sin(p) > 0 ? -0.6 : 0.25) * go; }
      o.up = 0.14 * Math.abs(sin(a)) * go; o.lean = 0.24 * go * sz; o.tip = -0.16 * go * sx + 0.05 * sin(a) * go; o.hands = [[0.98, 1.05, 0.55 * Math.cos(a) * go], [-0.98, 1.05, -0.55 * Math.cos(a) * go]]; o.palm = [[-0.5 * go, 0.7], [-0.5 * go, -0.7]]; o.mouth = [0.36, 0.95, 0.28, 1]; o.swing = go; break;
    }
    // With his power one glove points and the spark leaves it. With a ball he swings a sneaker.
    case "kick": { const g = soft(t / 0.22); if (m.shot) { o.hands = [[1.0, 1.5, -0.3], [-0.42, 1.36, 1.15 + 0.15 * g]]; o.palm = [[0, 1.4], [-1.6, 0]]; o.turn = 0.35; o.feet = [[0.36, 0, 0.36], [-0.36, 0, -0.32]]; o.hot = 1; } else { o.feet = [[0.36, 0, -0.1], [-0.16, 0.26 * g, -0.4 + 1.25 * g]]; o.toes = [0, 0.6 * g]; o.hands = [[1.05, 1.3, 0.5], [-1.05, 1.2, -0.5]]; o.palm = [[0, 1.3], [0, -1.3]]; o.turn = -0.3 + 0.6 * g; } o.lean = -0.08; o.lids = [0.12, 0.12]; o.slant = 0.2; o.frown = [0.3, 0.3]; o.mouth = [0.40, 0.9, 0.42, 1]; o.swing = 0.8; break; }
    case "grab": o.hands = [[0.4, 0.9, 1.15], [-0.4, 0.9, 1.15]]; o.palm = [[-1.4, 0.2], [-1.4, -0.2]]; o.lean = 0.35; o.gaze = [0, -0.6]; o.mouth = [0.28, 0.8, 0.12, 1]; break;
    case "carry": case "catchAndSlam": o.hands = [[0.60, 2.45 + 0.04 * odd, 0.06], [-0.60, 2.45 - 0.04 * odd, 0.06]]; o.palm = [[0, 2.9], [0, -2.9]]; o.forks = 0.35; o.gaze = [0, 0.5]; o.brows = [0.08, 0.08]; o.frown = [-0.15, -0.15]; if (m.speed > 0.5) for (const i of [0, 1]) { const p = steps * 1.9 + i * Math.PI; o.feet[i][2] = -Math.cos(p) * 0.4; o.feet[i][1] = Math.max(0, sin(p)) * 0.3; } break;
    case "spin": o.hands = [[0.24, 1.5, 1.3], [-0.24, 1.5, 1.3]]; o.palm = [[-1.6, 0], [-1.6, 0]]; o.lean = -0.24; o.feet = [[0.40, 0, 0.3], [-0.40, 0, -0.08]]; o.mouth = [0.42, 0.8, 0.52, 1]; o.brows = [0.1, 0.1]; o.swing = 1.3; break;
    case "toss": o.hands = [[0.55, 1.75, 1.15], [-0.55, 1.75, 1.15]]; o.palm = [[-1.8, 0], [-1.8, 0]]; o.lean = 0.28; o.feet = [[0.38, 0, 0.4], [-0.38, 0, -0.35]]; o.mouth = [0.42, 0.9, 0.5, 1]; o.swing = 0.7; break;
    case "swapIn": o.up = 0.12; o.hands = [[1.12, 1.95, 0.2], [-1.12, 1.85, 0.2]]; o.palm = [[0, 2.3], [0, -2.3]]; o.mouth = [0.42, 1, 0.5, 1]; o.brows = [0.12, 0.12]; o.feet = [[0.44, 0.1, 0.1], [-0.44, 0.1, 0.05]]; o.hot = 1; o.swing = 1; break;
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = 0.24 * h; o.tall = 0.95 + 0.11 * h; o.hands = [[0.95, 2.1, 0.2], [-0.95, 2.0 + 0.1 * odd, 0.2]]; o.palm = [[0, 2.7], [0, -2.7]]; o.pupil = 0.48; o.brows = [0.1, 0.1]; o.mouth = [0.42, 1, 0.48, 1]; for (const f of o.feet) f[1] = 0.2 * h; o.hot = 0.5; break; }
    case "squashed": o.hands = [[1.1, 0.7, 0.2], [-1.1, 0.65, 0.2]]; o.palm = [[0, 1.4], [0, -1.4]]; o.dizzy = 1; o.forks = 0; o.mouth = [0.24, -0.6, 0.12, 0]; o.tongue = 0.7; o.frown = [-0.4, -0.4]; break;
    // He plays for the bad guys: his light is gone, claws up, and he grins.
    case "turned": { const high = m.unit.dur > 0 && t < m.unit.dur ? 1.95 : 1.4; o.hands = [[0.92, high + 0.08 * odd, 0.55], [-0.95, high - 0.08 * odd, 0.55]]; o.palm = [[-2.2, 0.3], [-2.2, -0.3]]; o.lean = 0.16; o.lids = [0.30, 0.38]; o.slant = 0.34; o.frown = [0.45, 0.45]; o.brows = [-0.05, -0.05]; o.pupil = 0.32; o.mouth = [0.40, 0.8, 0.22, 1]; o.forks = 0.7; break; }
    case "carried": case "flying": o.hands = [[1.05, 1.7 + 0.18 * odd, 0.2], [-1.05, 1.7 - 0.18 * odd, 0.2]]; o.palm = [[0, 2.3], [0, -2.3]]; o.dizzy = 1; o.mouth = [0.26, -0.3, 0.34, 0]; o.feet = [[0.36, 0.12 + 0.12 * odd, 0.2], [-0.36, 0.12 - 0.12 * odd, 0]]; break;
    case "sorry": o.hands = [[0.14, 0.88, 0.94], [-0.14, 0.88, 0.94]]; o.palm = [[-1.2, 0.6], [-1.2, -0.6]]; o.lean = 0.14; o.pupil = 0.52; o.gaze = [0.1, 0.45]; o.frown = [-0.5, -0.5]; o.mouth = [0.16, -0.8, 0.04, 0]; o.forks = 0.3; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.frown = [-0.35, -0.35]; o.brows = [0.08, 0.08]; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.mouth[0] *= 0.6; o.pupil *= 0.8; o.forks *= 0.6; }
  return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "zap hero"; const own = zapUniforms(), pose = createRig(own), now = calm(), place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]), from: V3 = [0, 0, 0], to: V3 = [0, 0, 0], front: V3 = [0, 0, 0];
  let body: Mesh | null = null, bolts: Bolts | null = null, act = "", steps = 0, swing = 0, turned = 0, shown = false;
  return {
    root,
    async prepare(tier: Tier) { act = ""; turned = 0; if (body) return; const low = tier === "low"; body = new Mesh(drawZap(!low, true, low), zapMaterial(own, low, true)); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "zap hero"; bolts = createBolts(14); root.add(body, bolts.mesh); shown = false; },
    frame(m, shots, state, dt, time) {
      if (!body || !bolts) return; body.visible = m !== null; if (!m) { act = ""; bolts.done(); return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; steps += (m.speed / SIZE) * dt;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); inverse.copy(place).invert(); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      if (m.fresh || fresh) {
        const goal = want(m, steps), aim = state.units.find((u) => u.id === state.target); if (aim && m.unit.id === state.active && !m.masked) { v.fromArray(aim.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        swing += (goal.swing - swing) * 0.4; goal.swing = swing; toward(now, goal, first || (fresh && SNAP.has(act)) ? 1 : 0.55); pose(now); own.uGaze.value.w = m.tick * 0.55;
      }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.x = turned; own.uBad.value.y = m.cracked ? 1 : 0; own.uZap.value.x = 1 - turned;
      // Every target in this list was already hit. Keep the circuit visible
      // as a thin arc with one moving gold accent on the newest link.
      const s: PowerShot | undefined = shots[0];
      if (s?.units) {
        const age = clamp(s.t / Math.max(.001, s.dur)), fading = s.act === "fade";
        const strength = fading ? 1 - soft(age) : 1;
        v.set(0, -.265, 0).applyMatrix4(own.uBone.value[BONE.handR]).applyMatrix4(place).toArray(from);
        for (let i = 0; i < s.units.length; i++) {
          const id = s.units[i], c = state.units.find((u) => u.id === id);
          if (!c) continue;
          to[0] = c.pos[0]; to[1] = c.pos[1] + .75; to[2] = c.pos[2];
          const latest = !fading && i === s.units.length - 1;
          bolts.add(from, to, latest ? .245 : .17, strength * .84, .10, 0, i * 2);
          if (latest) {
            for (let j = 0; j < 3; j++) front[j] = from[j] + (to[j] - from[j]) * soft(age);
            bolts.add(front, to, .115, .90 * (1 - age), .24, 1, i * 2 + 1);
          }
          from[0] = to[0]; from[1] = to[1]; from[2] = to[2];
        }
      } else if (!shown || (!m.masked && !m.carried && time % 1.9 < .35)) {
        shown = true;
        const a = Math.floor(time * 6) * 2.1;
        v.set(-.72, .78, -.15).applyMatrix4(own.uBone.value[BONE.body]).applyMatrix4(place).toArray(from);
        v.set(-1.14, 1.13 + sin(a) * .2, -.12).applyMatrix4(own.uBone.value[BONE.body]).applyMatrix4(place).toArray(to);
        bolts.add(from, to, .07, .83, .25, 0, 3);
      }
      bolts.done(); if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.5 : 2.5) * SIZE; m.hand[2] = spins ? 1.35 * SIZE : 0; }
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bolts?.dispose(); root.clear(); body = null; bolts = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#2cc4ff", second: "#ff306e", third: "#b9f4ff", trim: "#f6f8ff", cape: "#ffd23e", white: "#ffffff" };
export const hero: HeroFile = {
  id: "zap", body: { tall: 1.5, top: 1.4, thick: 0.4, wide: 0.5, stride: 0.75, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#4b4668", amount: 0.7 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
