/**
 * Copycat as a hero: the cat of blown glass with a violet cape, a gold star and his bow tie, and with nobody to make fun of. He is drawn by the shapes and the shader of the boss (bosses/copycat), so nothing is downloaded.
 * His power: he holds up his hand mirror, and his twin of light jumps out of it and runs from one crook to the next. A second draw call, only while the twin is there.
 * `state.powers`, one shot. twin: it runs to `units[0]`. paw: it taps him. poof: it goes out like a lamp.
 */
import { type DataTexture, Group, Matrix4, Mesh, Vector3 } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { BONE, catMaterial, catUniforms, drawHero } from "../bosses/copycat/model.ts";
import { clamp, sin, soft, spring, walk } from "../bosses/copycat/moves.ts";
import { calmPose, createRig, LEGS, toward, type Pose, type Wears } from "../bosses/copycat/rig.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { type Shared, share } from "../share.ts";
import { drawGrain } from "../worlds/chalk/grain.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.58, WEARS: Wears = [false, false, true, false];
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

/** Glad, with large round pupils. */
function glad(beat: number): Pose { const o = calmPose(), breath = sin(beat * 0.2); Object.assign(o, { lids: [0.06, 0.06], slant: 0, frown: [-0.10, -0.10], brows: [0.05, 0.05], mouth: [0.42, 1, 0.35, 0], pupil: 0.46, tall: 1 + 0.015 * breath, tail: [0.35 * sin(beat * 0.22), 0] }); if (beat % 41 < 2) o.lids = [0.95, 0.95]; return o; }
function want(m: Moment, steps: number): Pose {
  const o = glad(m.tick), beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), v = Math.max(0.1, m.speed), sx = m.aside / v, sz = m.ahead / v; walk(o, steps * 0.62, go); for (const i of [0, 1]) { const z = o.feet[i][2] - 0.1; o.feet[i][2] = 0.1 + z * sz; o.feet[i][0] = o.feet[i][0] * (1 - 0.2 * go) + z * sx; } o.lean = 0.16 * go * sz; o.tip -= 0.10 * go * sx; o.nod = -0.08 * go; o.mouth = [0.44, 1, 0.5, 0]; break; }
    // For his power he holds up the hand mirror. A ball he kicks like everybody.
    case "kick": { const g = soft(t / 0.2); if (m.shot) { o.hands = [[1.2, 0.5, 0.1], [-0.55, 1.35 + 0.35 * g, 0.7 + 0.5 * g]]; o.mirror = 1.25 * spring(t / 0.3); o.glow = 1.2 - g; o.lean = -0.10; } else { o.feet[1] = [-0.42, 0.40 * sin(g * 3), -0.5 + 1.6 * g]; o.toes[1] = -0.5; o.lean = -0.14 * g; o.hands = [[1.25, 0.95, 0.6], [-1.2, 0.8, -0.4]]; } o.lids = [0.04, 0.04]; o.slant = 0.15; o.frown = [0.18, 0.18]; o.mouth = [0.46, 0.8, 0.8, 0]; o.pupil = 0.32; break; }
    case "grab": o.hands = [[0.6, 0.6, 1.45], [-0.6, 0.6, 1.45]]; o.lean = 0.3; o.mouth = [0.32, 0.7, 0.8, 0]; o.gaze = [0, -0.5]; break;
    case "carry": case "catchAndSlam": o.hands = [[0.75, 2.75 + 0.04 * odd, 0.1], [-0.75, 2.75 - 0.04 * odd, 0.1]]; o.bend = [0.3, 0.3]; o.gaze = [0, 0.5]; if (m.speed > 0.5) for (const i of [0, 1]) { const p = steps * 1.5 + i * Math.PI; o.feet[i][2] += Math.cos(p) * 0.42; o.feet[i][1] = Math.max(0, sin(p)) * 0.32; } break;
    case "spin": o.hands = [[0.4, 0.95, 1.7], [-0.4, 0.95, 1.7]]; o.bend = [0.05, 0.05]; o.lean = -0.2; o.feet = [[0.5, 0, 0.45], [-0.5, 0, -0.1]]; o.lids = [0, 0]; o.mouth = [0.46, 0.7, 1, 0]; o.tail = [0.9, 0.3]; break;
    case "toss": o.hands = [[0.7, 1.35, 1.45], [-0.7, 1.35, 1.45]]; o.lean = 0.24; o.feet = [[0.5, 0, 0.55], [-0.5, 0, -0.5]]; o.lids = [0, 0]; o.mouth = [0.46, 0.8, 1, 0]; break;
    case "swapIn": { const g = clamp(t / 0.5); o.hands = [[1.3, 1.8, 0.3], [-1.3, 1.8, 0.3]]; o.tall = 1.12 - 0.12 * g; o.mouth = [0.46, 1, 1, 0]; o.lids = [0, 0]; o.tail = [0.7, 0]; break; }
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); o.up = LEGS + 0.25 * h; o.hands = [[1.25, 1.85, 0.3], [-1.25, 1.7 + 0.12 * odd, 0.4]]; o.mouth = [0.46, 1, 0.95, 0]; o.lids = [0.5, 0.5]; o.slant = -0.25; for (const f of o.feet) f[1] = 0.22 * h; o.tilt = 0.12 * sin(beat * 0.45); break; }
    case "squashed": o.hands = [[1.35, 0.4, 0.2], [-1.35, 0.4, 0.3]]; o.dizzy = 1; o.lids = [0.05, 0.05]; o.mouth = [0.3, -0.6, 0.4, 0.4]; o.frown = [-0.4, -0.4]; break;
    // He plays for the bad guys: the old smug face.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; o.hands = [[1.2, (wind ? 1.75 : 1.15) + 0.1 * odd, 0.7], [-1.2, (wind ? 1.75 : 1.15) - 0.1 * odd, 0.7]]; o.lean = 0.14; o.lids = [0.34, 0.34]; o.slant = 0.42; o.frown = [0.45, 0.45]; o.brows = [0, 0]; o.pupil = 0.2; o.mouth = [0.46, 0.7, 0.6, 0.3]; break; }
    case "carried": case "flying": o.hands = [[1.35, 1.2 + 0.3 * odd, 0.3], [-1.35, 1.2 - 0.3 * odd, 0.3]]; o.dizzy = 1; o.lids = [0, 0]; o.mouth = [0.4, -0.3, 0.8, 0]; o.feet = [[0.5, 0.15 + 0.12 * odd, 0.3 * odd], [-0.5, 0.15 - 0.12 * odd, -0.3 * odd]]; break;
    // Sorry! Tail down, paws together, and eyes as large as plates.
    case "sorry": o.hands = [[0.26, 0.55, 1.15], [-0.26, 0.55, 1.15]]; o.bend = [0.35, 0.35]; o.lean = 0.10; o.nod = 0.18; o.tilt = 0.16; o.pupil = 0.64; o.gaze = [0.10, 0.45]; o.lids = [0.04, 0.04]; o.frown = [-0.55, -0.55]; o.mouth = [0.20, -0.7, 0.05, 0]; o.feet = [[0.26, 0, 0.12], [-0.26, 0, 0.12]]; o.tail = [0.2, -1.1]; break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.frown = [-0.4, -0.4]; o.mouth[1] = Math.min(o.mouth[1], 0.1); o.pupil *= 0.7; }
  // The tail hangs to the side, or it would hide the star on the cape.
  o.tail = [0.5 * o.tail[0], (o.tail[1] ?? 0) * 0.5, -0.95]; return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "copycat hero"; const own = catUniforms(), rig = createRig(own), other = catUniforms(), twinRig = createRig(other), now = calmPose(), twinNow = calmPose(), place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), t4 = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
  let body: Mesh | null = null, twin: Mesh | null = null, grain: Shared<DataTexture> | null = null, act = "", steps = 0, turned = 0, wind = 0, ran = 0;
  other.uBad.value.z = 1; other.uLook.value.w = 0.1; for (const u of [own, other]) u.uBone.value[BONE.postR].makeScale(1e-4, 1e-4, 1e-4);
  /** The cape hangs from his neck and flies up behind him as he runs. */
  const cape = (r: typeof rig, fast: number, tick: number) => r.bones[BONE.postL].copy(r.bones[BONE.body]).multiply(m4.makeTranslation(0, 1.26, -0.36)).multiply(t4.makeRotationX(0.03 + 0.55 * fast + 0.07 * sin(tick * 1.1) * fast));
  return {
    root,
    async prepare(tier: Tier) {
      act = ""; turned = 0; if (body && twin) { twin.visible = true; return; } const low = tier === "low"; grain = share("paper grain", () => drawGrain(tier === "high" ? 8 : low ? 2 : 4)); own.uGrain.value = other.uGrain.value = grain.value; const g = drawHero(tier === "high");
      body = new Mesh(g, catMaterial(own, "hero")); twin = new Mesh(g, catMaterial(other, "hero")); for (const m of [body, twin]) { m.frustumCulled = false; m.matrixAutoUpdate = false; root.add(m); } body.name = "copycat hero"; twin.name = "copycat twin"; twinRig.pose(twinNow, WEARS); twin.matrix.makeScale(1e-3, 1e-3, 1e-3);
    },
    frame(m, shots, _state: GameState, dt, time) {
      if (!body || !twin) return; body.visible = m !== null; const s: PowerShot | undefined = shots[0]; twin.visible = !!s; if (s) run(s, dt, time); if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; steps += (m.speed / SIZE) * dt;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE)); inverse.copy(place).invert(); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true; own.uLook.value.y = time * 0.9;
      if (m.fresh || fresh) {
        const goal = want(m, steps), to = _state.units.find((u) => u.id === _state.target); if (to && m.unit.id === _state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse); if (v.z > 0) goal.gaze[0] = clamp(v.x / v.z, -0.8, 0.8); }
        toward(now, goal, first || (fresh && SNAP.has(act)) ? 1 : 0.55); rig.pose(now, WEARS); const fast = clamp(m.speed / 6 + (["spin", "toss", "swapIn"].includes(m.act) ? 0.7 : 0)); wind += (fast - wind) * 0.4; cape(rig, wind, m.tick);
      }
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? LEGS + 0.95 : LEGS + 3.0) * SIZE; m.hand[2] = spins ? 1.9 * SIZE : 0; }
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); own.uBad.value.x = turned; own.uBad.value.y = m.cracked ? 1 : 0;
    },
    clear() { body?.geometry.dispose(); for (const m of [body, twin]) (m?.material as { dispose(): void } | undefined)?.dispose(); grain?.dispose(); root.clear(); body = twin = null; grain = null; },
  };
  /** The twin. It jumps out large, runs, taps, and goes out. */
  function run(s: PowerShot, dt: number, time: number): void {
    const k = clamp(s.t / Math.max(0.01, s.dur)), tick = Math.floor(time * 12), o = glad(tick), poof = s.act === "poof"; ran += Math.hypot(s.vel[0], s.vel[2]) * dt / SIZE;
    if (s.act === "twin") { walk(o, ran * 0.55, 1, 1.3); o.lean = 0.35; o.hands = [[0.75, 1.05, 1.0 + 0.3 * sin(ran)], [-0.75, 1.05, 1.0 - 0.3 * sin(ran)]]; o.mouth = [0.46, 1, 0.8, 0]; } else if (s.act === "paw") { o.lean = 0.25; o.hands = [[1.2, 1.2, -0.3], [-0.3, 1.0, 1.7]]; o.feet = [[0.5, 0, 0.6], [-0.5, 0.2, -0.6]]; o.mouth = [0.46, 1, 1, 0]; } else { o.hands = [[1.25, 1.8, 0.3], [-1.25, 1.8, 0.3]]; o.mouth = [0.46, 1, 1, 0]; o.up = LEGS + 0.6 * sin(k * 2); }
    toward(twinNow, o, s.act === "paw" ? 1 : Math.min(1, dt * 22)); twinRig.pose(twinNow, WEARS); cape(twinRig, s.act === "twin" ? 1 : 0.3, tick); const g = SIZE * (poof ? 1 + 0.5 * k : 1), thin = poof ? Math.max(0.02, 1 - soft(k)) : 1;
    twin!.matrix.makeRotationY(Math.PI - s.heading + (poof ? k * 9 : 0)).setPosition(s.pos[0], s.pos[1], s.pos[2]).scale(one.set(g * thin, g * (poof ? 1 + 0.6 * k : 1), g * thin)); twin!.matrixWorldNeedsUpdate = true; other.uLook.value.w = 0.12 + (poof ? 0.8 * k : 0);
  }
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#8fa8f0", second: "#f3e2c0", third: "#e8739a", trim: "#d99a2b", cape: "#a02a86", white: "#ffffff" };
export const hero: HeroFile = {
  id: "copycat", body: { tall: 1.5, top: 1.55, thick: 0.5, wide: 0.6, stride: 0.85, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.45 : 0.45, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.75, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.55, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.4, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
