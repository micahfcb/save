/**
 * The octopus goalie of Glass Sea. `pos` is the middle of the goal line on the ground, `heading` looks out of the goal.
 * The eye tells everything: a cone of violet light goes from the pupil to the hero whom he watches (`x.watch`), and the pupil turns farther than it would have to, so that it reads from 20 m.
 * Four draw calls: body with goal and gong, arms with gloves, light, bits. Shapes: octopus/shapes.ts. Shader: octopus/glass.ts. Acts and names: src/sim/bosses/octopus.ts.
 * GONG. It hangs behind him under the net until a shot counts (`x.open`). Then it swings down in the open half. So gold always means: shoot here.
 * GLUE. From round 2 on, sprinkles stick his gloves to the bar (`x.glue`): goo on the bar, strings down to the gloves, and he tears at them.
 * YAWN. Nobody has rung the gong for a minute: he yawns, shuts his eye, and blows a bubble while the free half is open.
 * CATCH. A ball at the shut goal is fetched from where it came in (`x.caught`), before the ball is pulled to his chest.
 */
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Euler, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, Quaternion, Vector3 } from "three";
import { STEP, type Boss, type GameState, type ScenePart, type V3, type WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { armShape, BAR, BONE, BONES, bodyShape, EYE, HALF } from "./octopus/shapes.ts";
import { beam, glass, type GlassUniforms } from "./octopus/glass.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, SMALL = 0.42, TALL = 3.4, STANDS = new Set(["rise", "show", "guard", "aim", "slap", "throw", "puff", "ink", "peel", "baffled", "catch", "yawn", "bong"]);
/** These begin with a jump: no soft way into them. */
const SNAP = new Set(["slap", "throw", "ink", "bong"]);
/** Seconds of `show`, as in the rules. */
const SHOW = { fish: 1, open: 4, bong: 4.9, end: 6 };
/** From round 2 on: he finds the second fish at once, on the right, and sprinkles stick his gloves there. As in the rules. */
const SHOW2 = { second: 2.4, glue: 3.6 };
/** Seconds of `yawn`: his mouth is wide, he sleeps, and so long before its end he wakes up. */
const YAWN = { wide: 0.9, sleep: 1.5, wake: 0.45 };
/** In jail: how far behind the door, how far beside its middle, and how large. */
const JAIL = { in: 1.45, side: -1.15, up: 1.0, size: 0.68 };
/** Seconds until goal and goalie have come out of the sand. */
const RISE = 0.6;
export const octopusStats = { calls: 0, triangles: 0 };
const COLORS = ["#c9f6ff", "#7b3be0", "#35c8e0", "#f07ad0", "#24104e", "#f2175c", "#ffd926", "#33e6d9"], GLOVE = "#1f52f2";
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

/** Everything that a pose sets. Angles in radians. `up` and `low`: where the edges of the lids are, above and below the middle of the eye. hy, hz: where he sits. gy: height of the goal. gup: 1 the gong is hidden. */
type Pose = { yaw: number; pitch: number; up: number; low: number; roll: number; pupil: number; dizzy: number; brow: number; browRoll: number; head: number; nod: number; lean: number; squash: number; capX: number; capY: number; capZ: number; ring: number; swing: number; gx: number; gup: number; light: number; hy: number; hz: number; gy: number; blow: number; glue: number; wide: number; tug: number };
/** These jump, all others go half of the way in each picture. */
const HARD = new Set<string>(["swing", "ring", "blow", "tug"]);
const REST: Pose = { yaw: 0, pitch: 0.2, up: 0.60, low: 0.74, roll: 0, pupil: 0.50, dizzy: 0, brow: 0, browRoll: 0, head: 0, nod: 0, lean: 0, squash: 1, capX: -0.12, capY: 0, capZ: -0.12, ring: 0, swing: 0, gx: 0, gup: 1, light: 1, hy: BAR, hz: 0, gy: 0, blow: 0, glue: 0, wide: 1, tug: 0 };
type Hand = { at: Vector3; spin: Quaternion; size: number };
const hand = (): Hand => ({ at: new Vector3(), spin: new Quaternion(), size: 1 });

export function createOctopus(): ScenePart {
  const root = new Group(); root.name = "octopus"; let body: Mesh | null = null, arms: Mesh | null = null, light: Mesh | null = null, bits: Bits | null = null, own: GlassUniforms, ray: Record<"uFrom" | "uTo" | "uWide" | "uPower", { value: never }>, jail: WorldSpec["jail"], low = false;
  let bones: Matrix4[] = [], beatOld = -1, act = "", before = "", moving = 0, triangles = 0, since = 9, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, yaw = 0, spun = 0, liftedYaw = 0, blow = 0, popped = 0, inkAt: V3 = [0, 0, 0];
  const attr: Record<string, InstancedBufferAttribute> = {}, now: Pose = { ...REST }, goal: Pose = { ...REST }, hands = Array.from({ length: 8 }, hand), want = Array.from({ length: 8 }, hand), lifted: V3 = [0, 0, 0], rows = new Float32Array(12), fish = new Vector3(), float = new Vector3();
  let fishOn = 0, floatOn = 0, late = 9, bomb = 9, candy = 0, again = false, glad = 9, stuck = 9;
  const v = new Vector3(), w = new Vector3(), e = new Euler(), q = new Quaternion(), one = new Vector3(), m = new Matrix4();
  /** A place of the world as seen from the goal. */
  const local = (b: Boss, p: readonly number[], to: Vector3) => { const a = Math.PI - b.heading, ox = p[0] - b.pos[0], oz = p[2] - b.pos[2], s = Math.sin(a), c = Math.cos(a); return to.set(ox * c - oz * s, p[1] - b.pos[1], ox * s + oz * c); };
  /** And back. */
  const world = (b: Boss, px: number, py: number, pz: number): V3 => { const a = Math.PI - b.heading, s = Math.sin(a), c = Math.cos(a); return [b.pos[0] + px * c + pz * s, b.pos[1] + py, b.pos[2] - px * s + pz * c]; };
  const aim = (h: Hand, px: number, py: number, pz: number, rx = 0, ry = 0, rz = 0, size = 1) => { h.at.set(px, py, pz); h.spin.setFromEuler(e.set(rx, ry, rz, "YXZ")); h.size = size; };
  /** He looks at a place that is seen from the goal. */
  const gaze = (g: Pose, p: Vector3, more = 1.9) => { const a = Math.atan2(p.x, Math.max(1, p.z)); g.yaw = clamp(a * more, -1.0, 1.0); g.pitch = clamp(Math.atan2(BAR + EYE.y - p.y - 0.8, Math.hypot(p.x, p.z)) * 0.5, -0.1, 0.6); g.head = g.yaw * 0.32; g.lean = -g.yaw * 0.10; };
  /** Two pairs of gloves close around the ball. */
  const hug = (p: Vector3, near = 0.40) => { for (const i of [1, 2, 5, 6]) { const s = i % 4 === 1 ? -1 : 1, up = i > 3; aim(want[i], p.x + s * (near + (up ? 0.16 : 0.10)), p.y - (up ? 0.45 : 1.0), p.z + (up ? -0.12 : 0.02), up ? 0.25 : -0.1, -s * 1.15, -s * (up ? 0.5 : 0.25), 1.15); } };

  /** Does his light cross a danger on the ground, his own or of a small bad guy? Then it steps back, because red must stay red. */
  const crosses = (b: Boss, s: GameState, p: readonly number[]): boolean => s.warnings.some((d) => {
    const line = d.shape.kind === "line" ? d.shape : null, to = line ? line.to : d.pos, near = 1.3 + (line ? line.w / 2 : d.shape.kind === "ring" ? d.shape.r : 1);
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= (line ? 8 : 0); j++) { const u = i / 8, k = j / 8; if (Math.hypot(b.pos[0] + (p[0] - b.pos[0]) * u - d.pos[0] - (to[0] - d.pos[0]) * k, b.pos[2] + (p[2] - b.pos[2]) * u - d.pos[2] - (to[2] - d.pos[2]) * k) < near) return true; }
    return false;
  });

  /** No mouth, but he can grin: both lids press the eye into a thin smile, one brow goes up, and his body rocks. */
  const grin = (g: Pose, odd: number) => { g.up = 0.36; g.low = 0.20; g.pupil = 0.44; g.brow = 0.22; g.browRoll = -0.22; g.squash = 1 + 0.05 * odd; g.lean += 0.06 * odd; g.capZ = -0.30; };
  function pose(b: Boss, s: GameState, beat: number): void {
    const seen = s.units.find((u) => u.id === b.x.watch), t = b.t, k = b.dur > 0 ? clamp(t / b.dur, 0, 1) : 0, odd = beat % 2 ? 1 : -1, g = goal, side = b.x.side ?? 0, stands = STANDS.has(b.act), open = b.x.open ?? 0, holds = !!b.x.ball;
    Object.assign(g, REST, { squash: 1 + 0.012 * odd, swing: 0.03 * odd, gup: open ? 0 : 1, gx: open ? open * 1.9 : 0, glue: (b.x.glue ?? 0) > 0 ? 1 : 0, blow }); fishOn = floatOn = 0; if (seen) gaze(g, local(b, seen.pos, v));
    if (stands) {
      // The gloves: where the rules have them, a little fan, and they bob in turn.
      for (let i = 0; i < 8; i++) { const p = b.parts?.[i]; if (!p) continue; local(b, p.pos, v); const col = (i % 4) - 1.5, high = i >= 4; aim(want[i], v.x + col * 0.02, v.y - 0.60 + (high ? 0.05 : 0) + ((i + beat) % 4 === 0 ? 0.07 : 0), v.z + (high ? 0.16 : 0.46), -0.05, 0, -col * 0.07 + side * -0.06, 1.16); }
      const rise = soft(since / RISE); if (since < RISE) { g.gy = -3.7 * (1 - rise); g.hy = BAR - 6.8 * (1 - rise); g.squash = 1 + 0.25 * Math.sin(rise * Math.PI); for (const h of want) h.at.y -= 5 * (1 - rise); }
      if (blow > 0) { g.squash = 1.05 + 0.03 * odd; g.wide = 1.06; g.up = 0.34; g.low = 0.42; g.brow = 0.05; }
    }
    if (b.act === "rise") { const up = soft((t - 0.35) / 0.8), g2 = soft(t / 0.5); g.gy = -3.7 * (1 - g2); g.hy = BAR - 6.8 * (1 - up) + 0.5 * Math.sin(clamp((t - 0.9) / 0.5, 0, 1) * Math.PI); g.light = 0; for (const h of want) h.at.y -= 5.5 * (1 - soft((t - 0.8) / 0.6)); }
    if (b.act === "show") {
      // A glass fish wiggles on the left, and all of him goes there. A pebble comes from the right.
      const side1 = again && t > SHOW2.second - 0.3 ? 1 : -1, bell = again ? -1 : 1;
      g.light = 0; fishOn = t > 0.7 && t < SHOW.end + 0.4 ? 1 : 0; fish.set(side1 * (side1 > 0 ? 3.55 : 3.3) + 0.28 * Math.sin(beat * 0.5), (side1 > 0 ? 4.35 : 3.15) + 0.22 * Math.sin(beat * 0.8), 2.6); if (t > SHOW.fish) { const slow = again && t > SHOW2.second - 0.3 && t < SHOW2.second; if (slow) w.set(-3.3, 3.15, 2.6); gaze(g, slow ? w : fish, 1.5); if (t < SHOW.bong) { g.up = 0.95; g.low = 0.9; g.pupil = 0.62; if (!again || t < SHOW2.second) for (const i of [4, 5]) aim(want[i], -3.3 + 0.28 * Math.sin(beat * 0.5) + (i - 4.5) * 0.9, fish.y - 1.75 + 0.18 * odd * (i - 4.5), fish.z - 0.45, -0.2, 0, (i - 4.5) * -0.6, 1.1); } }
      if (again && t >= SHOW2.second && t < SHOW2.glue) grin(g, odd);
      if (t > 4.3 && t < SHOW.bong) { floatOn = 0.55; const u = (t - 4.3) / (SHOW.bong - 4.3); float.set(bell * (4.6 - 2.7 * u), 0.6 + 1.0 * u + 1.2 * Math.sin(u * Math.PI), 6 - 6.4 * u); }
      if (t >= SHOW.bong) { const u = (t - SHOW.bong) / 1.2; g.ring = 1 - soft(u); g.swing = 0.95 * Math.exp(-u * 2.2) * Math.cos(u * 15); if (t < SHOW.end) { g.up = 1.1; g.low = 1.0; g.pupil = 0.22; g.yaw = 0.9 * bell; g.brow = 0.4; } else { g.yaw = 0; g.up = 0.3; g.low = 0.4; g.brow = -0.1; } g.capX = -0.4; }
    }
    // From round 2 on he finds the other hero soon, and is proud of it.
    if (again && b.act === "guard" && glad < 0.9 && !g.glue) grin(g, odd);
    if (b.act === "yawn") {
      // He stretches and shuts his eye. Then he hangs there, looks away from the free half, and a bubble comes and goes at his whistle.
      const a2 = side < 0 ? -1 : 1, wide = Math.sin(clamp(t / YAWN.wide, 0, 1) * Math.PI), sleep = soft((t - YAWN.wide * 0.8) / (YAWN.sleep - YAWN.wide * 0.8)), wake = soft((t - b.dur + YAWN.wake) / 0.2), deep = sleep * (1 - wake), shut = Math.max(wide * 0.62, t > YAWN.wide / 2 ? 0.62 * (1 - wake) : 0, deep), breath = Math.sin(t * 2.6);
      g.light = 0; g.yaw = a2 * 0.5 * sleep; g.head = a2 * 0.34 * sleep; g.pitch = 0.35 * sleep; g.lean = -a2 * (0.05 * wide + 0.16 * deep); g.nod = -0.26 * wide + (0.20 + 0.03 * breath) * deep; g.squash = 1 + 0.17 * wide + (0.05 * breath - 0.07) * deep; g.up = 0.6 - 0.72 * shut + 0.5 * wake; g.low = 0.74 - 0.62 * shut + 0.3 * wake; g.brow = 0.5 * wide - 0.1 * deep + 0.3 * wake; g.capX = -0.12 - 0.35 * wide + 0.34 * deep; g.capZ = -0.12 - a2 * 0.16 * deep;
      for (const h of want) { h.at.y -= 0.34 * deep; h.spin.multiply(q.setFromEuler(e.set(0.45 * deep, 0, 0))); } const pat = a2 > 0 ? 7 : 4; if (sleep < 0.6) aim(want[pat], a2 * 0.55, BAR + 0.05 + 0.10 * odd * wide, 1.75, 0.1, -a2 * 0.5, a2 * 0.7, 1.15);
      if (deep > 0.4) { floatOn = 0.35 + 0.75 * (0.5 - 0.5 * breath); const r = 0.42 * floatOn; float.set(a2 * 0.62 + a2 * r * 0.4, BAR + 0.18 - r * 0.2, 1.75 + r); }
    }
    if (b.act === "aim" || b.act === "puff") { g.up = 0.24; g.low = 0.36; g.brow = -0.16; }
    const f = b.parts?.[9], flies = f?.act === "fly";
    /** Two gloves go up and wait, or hold the glass ball. */
    const wind = (k: number) => {
      const a = Math.atan2((b.x.tx ?? 0) - b.pos[0], (b.x.tz ?? 0) - b.pos[2]) - (Math.PI - b.heading), far = b.x.flies;
      if (far) { const s2 = side > 0 ? -1 : 1; float.set(s2 * 2.6, 4.5 + 0.35 * k + 0.05 * odd, 0.7 - 0.5 * k); floatOn = 1; for (const i of [5, 6]) aim(want[i], float.x + (i - 5.5) * 1.05, float.y - 0.75, float.z + 0.05, 0.1, -(i - 5.5) * 1.6, -(i - 5.5) * 0.5, 1.3); }
      else for (const i of [5, 6]) aim(want[i], (i - 5.5) * 4.7 - Math.sin(a) * 0.4, 4.15 + 0.14 * odd * k + 0.5 * k, 0.5, -0.35 - 0.3 * k, a * 0.5, (i - 5.5) * -0.5, 1.55);
    };
    /** They lie on the lane, 1.2 m before its end. */
    const smack = (stuck: boolean) => {
      local(b, [b.x.tx, 0, b.x.tz], v); const a = Math.atan2(v.x, v.z), d = Math.hypot(v.x, v.z), far = Math.max(0.1, (d - 1.2) / Math.max(0.1, d));
      for (const i of [5, 6]) { const s2 = i === 5 ? -1 : 1; aim(want[i], v.x * far + Math.cos(a) * s2 * 0.5, 0.24 + (stuck ? 0.12 * Math.max(0, odd * s2) : 0), v.z * far - Math.sin(a) * s2 * 0.5, Math.PI / 2 - (stuck ? 0.25 * Math.max(0, odd * s2) : 0), a, 0, 1.6); }
    };
    /** The two others of the upper row close up. */
    const close = () => { want[4].at.x += 0.62; want[7].at.x -= 0.62; want[4].size = want[7].size = 1.32; };
    if (b.act === "aim" && !holds) { wind(k); close(); }
    if (b.act === "slap" || (b.act === "peel" && before === "slap" && k < 0.6)) {
      const stuck = b.act === "peel"; g.up = stuck ? 0.75 : 0.3; g.low = stuck ? 0.7 : 0.4; g.lean = stuck ? 0.06 * odd : 0; g.brow = stuck ? 0.15 : -0.16; smack(stuck); close();
    }
    if (f && flies && !holds) { local(b, f.pos, float); floatOn = 1; }
    if (b.act === "throw") { g.up = 0.4; g.nod = 0.22; g.brow = -0.1; const s2 = side > 0 ? -1 : 1; for (const i of [5, 6]) aim(want[i], s2 * 2.0 + (i - 5.5) * 1.2, 2.9, 2.3, 1.0, 0, 0, 1.3); }
    if (b.act === "puff") { g.squash = 1 + 0.10 * k + 0.02 * odd * k; g.wide = 1 + 0.22 * k; g.capY = 0.1 * k; }
    if (b.act === "ink") { g.squash = 0.72; g.wide = 1.1; g.nod = 0.35; g.up = 0.2; g.low = 0.25; }
    if (b.act === "baffled") {
      // He searches: wide lids, a small pupil that wanders on the side of the old hero, brows up, and two gloves scratch his head.
      const u = Math.sin(beat * 0.9); g.up = 1.02; g.low = 0.98; g.pupil = 0.27; g.yaw = side * 0.75 + u * 0.40; g.pitch = 0.05 + 0.25 * Math.cos(beat * 0.7); g.brow = 0.34; g.browRoll = 0.30; g.head = side * 0.25; g.lean = 0.12 * side; g.capZ = 0.22; g.capX = -0.3; g.capY = 0.1; g.light = 0.35;
      aim(want[4], -1.62, BAR + 2.45 + 0.10 * odd, 0.75, 0.2, 0.5, -0.75, 1.1); aim(want[7], 1.68, BAR + 2.35 - 0.10 * odd, 0.70, 0.2, -0.5, 0.75, 1.1);
      // The player switched while he aimed: two gloves have not noticed, and end the slap where nobody is played any more.
      if (late >= 0.7 && b.x.m0 && !flies && !holds) { if (b.x.inks) { g.squash = 1.08 + 0.02 * odd; g.wide = 1.2; } else wind(1); }
    }
    if (late < 0.7 && (b.act === "baffled" || b.act === "guard")) { smack(late > 0.25); if (b.act === "guard") close(); }
    if (b.act === "catch" || (holds && b.act === "aim")) {
      // Zack: four gloves are where the ball came in, then they pull it to his chest. He looks at it, and shakes his head at us.
      const from = clamp((b.x.caught ?? 0) * HALF, -3.2, 3.2), pull = b.act === "aim" ? 1 : soft((t - 0.16) / 0.26); local(b, s.ball.pos, w); v.set(from, 1.1, 0.75).lerp(w, pull); hug(v, t < 0.10 && b.act === "catch" ? 0.75 : 0.24);
      if (b.act === "catch") { g.light = 0.3; if (t < 0.45) { g.yaw = clamp(from * 0.35, -1, 1); g.pitch = 0.6; g.up = 1.0; g.low = 0.9; g.pupil = 0.62; g.brow = 0.25; g.lean = -from * 0.09; } else { g.up = 0.38; g.low = 0.42; g.head = 0.30 * odd; g.yaw += 0.25 * odd; g.squash = 1.03; g.capX = -0.05; } }
      else { g.up = 0.24; for (const i of [1, 2, 5, 6]) { want[i].at.z -= 0.35 * k; want[i].at.y += 0.2 * k; } }
    }
    if (b.act === "bong") { g.light = 0; g.up = 1.1; g.low = 1.0; g.pupil = 0.22; g.brow = 0.4; g.ring = 1 - soft(k * 1.05 - 0.05); g.swing = 0.95 * Math.exp(-k * 2.2) * Math.cos(k * 15); g.capX = -0.45; g.capY = 0.35 * Math.sin(Math.min(1, k * 2.5) * Math.PI); g.head += 0.05 * odd; g.gx = now.gx; g.gup = 0; for (let i = 0; i < 8; i++) want[i].at.y += 0.35 * Math.abs(Math.sin(beat + i)); }
    // Sprinkles stick: the gloves tear at the frame and cannot get away.
    if (g.glue && b.act !== "bong") {
      // Three tears, then a short rest. All gloves go down and out together, the strings get long, and they snap back.
      const u = beat % 12, tear = u < 9 ? [0.35, 1, 0.1][u % 3] : 0; g.tug = tear; for (let i = 0; i < 8; i++) { want[i].at.x += side * -0.22 * tear + 0.07 * ((beat + i) % 2 ? 1 : -1); want[i].at.y -= (i < 4 ? 0.22 : 0.52) * tear; want[i].at.z += 0.6 * tear; }
      if (b.act !== "baffled" && b.act !== "show" || b.act === "show" && b.t < 4.4) { g.pitch = 0.62; g.yaw = side * 0.6; g.up = 0.95; g.low = 0.8; g.pupil = 0.32; g.brow = 0.25; g.browRoll = -0.25; } g.light *= 0.15; g.lean = -side * 0.09 * tear; g.head = side * 0.12; g.squash = 1 - 0.09 * tear; g.capY = 0.12 * tear;
    }
    if (stands && g.light > 0 && seen && crosses(b, s, seen.pos)) g.light *= 0.2;
    if (!stands) {
      // Off the goal. The arms lie around him like wet towels, and a whirl turns in the eye.
      const lies = b.act === "dizzy", up = b.act === "carried" || b.act === "flying", whirl = lies || up ? 1 : 0; Object.assign(g, { dizzy: whirl, yaw: 0.12 * Math.sin(beat * 0.6), pitch: 0, up: whirl ? 0.80 : 0.38, low: 0.75, roll: whirl ? 0.22 : 0, lean: lies ? 0.16 * Math.sin(beat * 0.55) : 0, head: 0, nod: 0.05, capX: -0.2, capZ: whirl ? 0.42 : 0.1, brow: 0.05, browRoll: whirl ? -0.25 : 0.32, light: 0, squash: 0.93 + 0.02 * odd, hy: 0.12, gy: -3.9, gup: 1, glue: 0, gx: 0 });
      for (let i = 0; i < 8; i++) { const c = (i - 3.5) / 3.5, r = up ? 1.7 : 2.55 + (i % 2) * 0.45, h = c * 2.0; aim(want[i], Math.sin(h) * r, up ? -0.7 + 0.12 * ((beat + i) % 3) : 0.17, Math.cos(h) * r * 0.85 + 0.2, up ? Math.PI * 0.8 : Math.PI / 2 - 0.12, h + (i % 3 - 1) * 0.3, 0, 1.08); }
      if (b.act === "jailed") { g.pitch = 0.1; for (const i of [3, 4]) aim(want[i], (i - 3.5) * 2.5, 1.5 + 0.05 * odd * (i - 3.5), 1.95, 0, 0, (i - 3.5) * -0.2, 1.1); if (s.phase === "won") { g.yaw = Math.sin(beat * 0.25) * 0.6; g.up = 0.25; g.pitch = 0.35; g.capZ = 0.3; g.pitch = 0.05; aim(want[3], 0.75, 0.0, 2.0, 0.2, 0.5, 1.1, 1.0); aim(want[4], -0.75, 0.15, 2.15, 0.2, -0.5, -1.1, 1.0); } }
      if (b.act === "slip") { g.up = 0.2; g.low = 0.2; g.browRoll = 0; g.wide = 0.42; g.squash = 1.35; for (let i = 0; i < 8; i++) { const c = (i - 3.5) / 3.5; aim(want[i], c * 0.6, 0.3 + (i % 3) * 0.3, 2.3 - Math.abs(c), Math.PI / 2, c * 0.4, 0, 0.8); } }
    }
  }
  const put = (i: number, px: number, py: number, pz: number, rx: number, ry: number, rz: number, sx = 1, sy = 1, sz = 1) => bones[i].compose(v.set(px, py, pz), q.setFromEuler(e.set(rx, ry, rz, "YXZ")), one.set(sx, sy, sz)), gone = (i: number) => put(i, 0, -99, 0, 0, 0, 0, 0.001, 0.001, 0.001);
  function set(b: Boss): void {
    const n = now, stands = STANDS.has(b.act), fat = n.wide / Math.sqrt(n.squash), back = stands ? 0 : -2;
    if (n.gy < -3.6) gone(BONE.goal); else put(BONE.goal, 0, n.gy, back, 0, 0, 0);
    put(BONE.head, 0, n.hy, n.hz, n.nod, n.head, n.lean, fat, n.squash, fat); const h = bones[BONE.head], on = (i: number) => bones[i].premultiply(h);
    put(BONE.eye, 0, EYE.y, EYE.z, n.pitch, n.yaw - n.head, 0); on(BONE.eye); put(BONE.upper, 0, EYE.y, EYE.z, -n.up, 0, n.roll * 0.6); on(BONE.upper); put(BONE.lower, 0, EYE.y, EYE.z, n.low, 0, 0); on(BONE.lower);
    const lift = Math.max(n.up, 0.42) + 0.12; put(BONE.brow, 0, EYE.y + Math.sin(lift) * EYE.r * 1.12 + 0.16 + n.brow * 0.5, EYE.z + Math.cos(lift) * EYE.r * 1.12, -0.35, 0, n.browRoll); on(BONE.brow);
    put(BONE.cap, 0, 2.70 + Math.max(0, n.brow) * 0.35 + n.capY, -0.12, n.capX, 0, n.capZ); on(BONE.cap); const blows = n.blow > 0, shake = blows ? (beatOld % 2 ? 1 : -1) : 0; put(BONE.whistle, 0.04 * shake, 0.40, 1.22, blows ? -0.12 : 0.38, 0.05 * shake, 0.10 * shake, blows ? 1.22 : 1, blows ? 1.22 : 1, blows ? 1.22 : 1); on(BONE.whistle);
    // Shut: the gong lies flat under the roof of the net, behind his skirt. Open: it falls into the free half.
    if (b.act !== "bong" && n.gup > 0.97) candy = 0; own.uCandy.value = candy;
    if (n.gup > 0.97 || n.gy < -0.5) gone(BONE.gong); else put(BONE.gong, n.gx * (1 - n.gup * 0.6), BAR - 0.05 + n.gy, -0.35 + back, n.swing + n.gup * 1.5, 0, 0);
    if (fishOn) put(BONE.fish, fish.x, fish.y, fish.z, 0, 1.2 + 0.5 * Math.sin(beatOld * 1.6), 0.15 * Math.sin(beatOld), 1.7, 1.7, 1.7); else gone(BONE.fish); if (floatOn) put(BONE.float, float.x, float.y, float.z, beatOld * 0.7, 0, 0, floatOn, floatOn, floatOn); else gone(BONE.float);
    own.uPupil.value = n.pupil; own.uDizzy.value = n.dizzy; own.uRing.value = n.ring; own.uGlue.value = n.glue > 0.5 ? 1 : 0; own.uTurn.value = beatOld * -0.046;
    // The goo grows in a moment, and hangs over the bunch of gloves.
    if (n.glue > 0.5) { const wide = 1 + 0.25 * Math.max(0, 1 - stuck / 0.18), gx = clamp((b.x.side ?? 0) * 1.6, -1.35, 1.35), grow = Math.min(1, 0.3 + stuck * 5); put(BONE.goo, gx, BAR + 0.05, 0.05, 0, 0, 0, wide * grow, grow, grow); put(BONE.pull, gx, BAR + 0.05, 0.05, 0, 0, 0, grow, 0.98 + 0.42 * n.tug, 1 + 1.5 * n.tug); }
    // In the show nobody throws, so the bomb comes flying as a pink lump.
    else if (again && b.act === "show" && b.t > SHOW2.glue - 0.55 && b.t < SHOW2.glue) { const u = (b.t - SHOW2.glue + 0.55) / 0.55; put(BONE.goo, -1.5 + 3 * u, 0.9 + 1.3 * u + 1.5 * Math.sin(u * Math.PI), 6.5 - 5.6 * u, beatOld * 1.1, 0, beatOld * 0.8, 0.16, 1.25, 1.25); gone(BONE.pull); } else { gone(BONE.goo); gone(BONE.pull); } own.uInside.value = 1 + 0.5 * n.ring + (b.act === "puff" ? 0.35 : 0);
    // Arms: from the skirt, down behind the gloves, and up into the wrists.
    for (let i = 0; i < 8; i++) {
      const d = hands[i], col = (i % 4) - 1.5, a = stands ? col * 0.48 + (i < 4 ? 0 : 0.12) : ((i - 3.5) / 3.5) * 2.0, r = stands ? 1.24 : 1.20, base = n.hy + (stands ? (i < 4 ? 0.02 : 0.24) : 0.28), ax = Math.sin(a + n.head) * r * n.wide, az = Math.cos(a + n.head) * r * 0.9 * n.wide; v.set(0, -0.04, 0).applyQuaternion(d.spin).multiplyScalar(d.size).add(d.at);
      const ex = v.x, ey = v.y, ez = v.z; attr.aA.setXYZ(i, ax, base, az + n.hz); attr.aE.setXYZ(i, ex, ey, ez); v.set(0, -1, 0).applyQuaternion(d.spin); const far = Math.min(1.5, 0.35 + 0.35 * Math.hypot(ex - ax, ey - base, ez - az));
      if (!stands) { attr.aB.setXYZ(i, ax * 1.5, base + 0.25, az * 1.5 + n.hz); attr.aD.setXYZ(i, ex + v.x * far * 0.8, b.act === "dizzy" ? Math.max(0.2, ey + v.y * far) : ey + v.y * far, ez + v.z * far * 0.8); }
      else if (ey > BAR || ez > 1.6) { attr.aB.setXYZ(i, ax * 2.2, base + 0.2, az + 0.5); attr.aD.setXYZ(i, ex + v.x * far + (ez > 1.6 ? 0 : Math.sign(ex) * 0.5), Math.max(0.3, ey + v.y * far + (ez > 3 ? 0.5 : 0)), ez + v.z * far); }
      // Before the goal they run down behind the gloves and hook up into the wrists, so that nothing covers the wall.
      else { attr.aB.setXYZ(i, ax * 1.5 + (ex - ax) * 0.55, base + 0.35, -0.25); attr.aD.setXYZ(i, ex + (ex - ax) * 0.12, ey - 0.75, (i < 4 ? 0.12 : 0.02) - 0.45); attr.aA.setXYZ(i, ax * 0.9, base, 0.15); }
      v.set(0.35, 0.05, 1).normalize().multiplyScalar(d.size); attr.aRef.setXYZ(i, v.x, v.y, v.z); attr.aHand.setXYZW(i, d.spin.x, d.spin.y, d.spin.z, d.spin.w);
    }
    for (const a of Object.values(attr)) a.needsUpdate = true;
  }
  function splash(): void { const n = low ? 12 : 20; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.4 + 1.7 * ((i * 37) % 17) / 17; bits!.throw(0, inkAt[0] + Math.sin(a) * r * 0.4, 1.6, inkAt[2] + Math.cos(a) * r * 0.4, Math.sin(a) * r * 2.4, 2 + ((i * 53) % 13) / 5, Math.cos(a) * r * 2.4, 0.13 + ((i * 31) % 7) / 70, 1.3, i % 4 ? 4 : 1); } }
  /** Bubbles, chips of glass and drops of ink. */
  function pop(b: Boss, s: GameState): void {
    const n = (a: number) => Math.round(a * (low ? 0.6 : 1)), at = (px: number, py: number, pz: number) => world(b, px, py, pz), t = b.t, once = (bit: number) => popped & bit ? false : ((popped |= bit), true); if (!bits) return;
    if (blow > 0 && once(1)) { const p = at(0, BAR + 0.7, 2.2); bits.burst(1, ...p, n(10), 2.2, 4, 0.12, 1.1, 1); }
    if (b.act === "show" && t > SHOW.bong && once(2)) bits.burst(1, ...at(1.9, 1.6, 0), n(12), 2.6, 3, 0.11, 1.1, 4);
    if ((b.x.glue ?? 0) > 0 && stuck < 0.1 && once(16)) { const p = at((b.x.side ?? 0) * 1.6, 2.2, 0.9); for (let i = 0; i < (low ? 10 : 20); i++) { const a = i * 2.4, r = 0.5 + ((i * 37) % 11) / 10; bits.throw(0, ...p, Math.sin(a) * 3.2 * r, 2.4 + Math.cos(a) * 2.6 * r, 2.2 * r, 0.14, 0.8, 5 + (i % 3)); } }
    if (b.act === "slap" && once(4)) bits.burst(1, b.x.tx, 0.3, b.x.tz, n(12), 3.2, 3, 0.11, 0.9, 3);
    if (b.act === "bong" && once(8)) { const p = b.parts?.[8]?.pos ?? b.pos; bits.burst(1, p[0], 1.6, p[2], n(16), 3.4, 4, 0.12, 1.2, 4); }
    if (b.act === "catch" && once(32)) bits.burst(1, ...at((b.x.caught ?? 0) * HALF, 1.0, 1), n(6), 2, 2.5, 0.09, 0.7, 1);
    if (since < RISE && since > 0.05 && once(64)) bits.burst(1, ...at(0, 0.3, 0.4), n(14), 3.6, 4.5, 0.12, 1.1, 1);
    if (b.act === "slip" && t > 0.5 && once(128)) bits.burst(1, jail.pos[0] + Math.sin(jail.turn) * jail.d / 2, 0.8, jail.pos[2] - Math.cos(jail.turn) * jail.d / 2, n(10), 2, 3, 0.10, 1, 1); void s;
  }
  return {
    root,
    async prepare(_setup, spec, tier) {
      low = tier === "low"; jail = spec.jail; const b = bodyShape(low), a = armShape(low); bones = Array.from({ length: BONES }, () => new Matrix4());
      own = { uGlove: { value: new Color(GLOVE) }, uLamp: { value: new Vector3() }, uInside: { value: 1 }, uRing: { value: 0 }, uPupil: { value: 0.46 }, uDizzy: { value: 0 }, uTurn: { value: 0 }, uGlue: { value: 0 }, uCandy: { value: 0 } }; body = new Mesh(b.geometry(), glass(false, own, { uBone: { value: bones } }));
      const g = new InstancedBufferGeometry(), flat = a.geometry(); g.index = flat.index; for (const k in flat.attributes) g.setAttribute(k, flat.attributes[k]); for (const [k, n] of [["aA", 3], ["aB", 3], ["aD", 3], ["aE", 3], ["aRef", 3], ["aHand", 4]] as const) { attr[k] = new InstancedBufferAttribute(new Float32Array(8 * n), n).setUsage(DynamicDrawUsage); g.setAttribute(k, attr[k]); } g.instanceCount = 8; arms = new Mesh(g, glass(true, own));
      const c = new BufferGeometry(), p: number[] = [], spot: number[] = [], N = low ? 20 : 36, add = (a0: number, py: number, s: number, r = 1) => { p.push(Math.sin(a0) * r, py, Math.cos(a0) * r); spot.push(s); }; for (let i = 0; i < N; i++) { const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2; for (const [ax, ay] of [[a0, 0], [a1, 0], [a1, 1], [a0, 0], [a1, 1], [a0, 1]]) add(ax, ay, 0); add(a0, 0, 1, 0); add(a0, 1, 1); add(a1, 1, 1); } c.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); c.setAttribute("aSpot", new BufferAttribute(new Float32Array(spot), 1));
      ray = { uFrom: { value: new Vector3() as never }, uTo: { value: new Vector3() as never }, uWide: { value: 1.0 as never }, uPower: { value: 1 as never } }; light = new Mesh(c, beam(ray, tier === "high")); light.renderOrder = 0.9; triangles = b.triangles + a.triangles * 8; bits = new Bits(low ? 18 : 32, COLORS, false, 0.8);
      for (const o of [body, arms, light]) { o.frustumCulled = false; o.matrixAutoUpdate = false; root.add(o); } root.add(bits.mesh); act = before = ""; since = late = bomb = 9; candy = 0; blow = 0; last = 0; Object.assign(now, REST);
    },
    frame(dt, state, events, alpha, time) {
      const b = state.boss; if (!body || !arms || !light || !bits) return; bits.frame(dt); if (!b || b.id !== "octopus") { body.visible = arms.visible = light.visible = false; act = ""; return; } body.visible = arms.visible = true;
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha; last = state.time; moving += dt; since += dt; blow = Math.max(0, blow - dt); const stands = STANDS.has(b.act);
      if (!act) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      const fresh = b.act !== act; late += dt; bomb += dt; glad += dt; again = state.setup.round > 1; stuck = (b.x.glue ?? 0) > 0 ? stuck + dt : -dt; if (stuck < 0) popped &= ~16;
      // A bomb of sprinkles that bursts at the gong and rings it: they stick to the gold as long as it hangs there.
      for (const e of events) if (e.type === "bombBurst") { const p = b.parts?.[8]?.pos ?? b.pos; if (Math.hypot(e.pos[0] - p[0], e.pos[2] - p[2]) < 3.2) bomb = 0; }
      if (b.act === "bong" && !candy && b.t < 0.2 && bomb < 0.25) { candy = 1; const p = b.parts?.[8]?.pos ?? b.pos, nx = Math.sin(yaw), nz = Math.cos(yaw); for (let i = 0; i < (low ? 9 : 18); i++) { const a = i * 2.4, s = 0.5 + ((i * 37) % 11) / 10; bits.throw(0, p[0] + nx * 0.4, 1.5, p[2] + nz * 0.4, nz * Math.sin(a) * 3 * s + nx * 2.2, 1.6 + Math.cos(a) * 3 * s, -nx * Math.sin(a) * 3 * s + nz * 2.2, 0.13, 0.7, 5 + (i % 3)); } }
      // The place of the ink comes with the event. When the player has just switched, slap and ink still land where he stood.
      for (const e of events) if (e.type === "boss" && e.what === "ink") { inkAt = [...e.pos]; splash(); } else if (e.type === "boss" && e.what === "slap" && (b.act === "baffled" || b.act === "guard")) { late = 0; bits.burst(1, b.x.tx, 0.3, b.x.tz, low ? 7 : 12, 3.2, 3, 0.11, 0.9, 3); }
      if (fresh) {
        const did = STANDS.has(act); popped = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; }
        if (b.act === "dizzy" && did) now.hz = -2; if (stands && !did && act) { since = 0; yaw = Math.PI - b.heading; Object.assign(now, REST, { hy: BAR - 6.8, gy: -3.7 }); } if (act === "show" || (act === "rise" && b.act !== "show")) { blow = 0.8; } if (act === "baffled" && b.act === "guard") glad = 0; before = act; act = b.act; moving = 0;
      }
      if (b.act === "rise" && b.t > 1.15 && b.t < 1.2) { blow = 1.0; popped &= ~1; }
      const beat = Math.floor(time / HELD); if (beat !== beatOld || fresh || late === 0) {
        beatOld = beat; pose(b, state, beat); const k = !before || (fresh && SNAP.has(b.act)) || late < 0.05 || b.act === "catch" && b.t < 0.1 ? 1 : since < RISE ? 0.8 : 0.5;
        for (const n in goal) { const key = n as keyof Pose; now[key] += (goal[key] - now[key]) * (HARD.has(key) ? 1 : key === "hy" && b.act === "dizzy" ? 0.4 : k); } hands.forEach((h, i) => { h.at.lerp(want[i].at, k); h.spin.slerp(want[i].spin, k); h.size += (want[i].size - h.size) * k; }); set(b);
      }
      if (!STANDS.has(b.act) || b.act === "show") yaw += turn(Math.PI - b.heading - yaw) * (1 - Math.exp(-10 * dt)); else yaw = Math.PI - b.heading; spun = b.act === "flying" ? spun + 11 * dt : 0;
      const size = b.act === "rise" ? 1 : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.7 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (b.act === "jailed" || b.act === "slip") {
        // Behind the door, with his eye between the bars. After the first two times he makes himself thin and squeezes out.
        const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), k = b.act === "slip" ? clamp(b.t / b.dur, 0, 1) : 0, out = n.d / 2 - JAIL.in + 3.4 * soft((k - 0.25) / 0.5), g = JAIL.size; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up * (1 - soft((k - 0.15) / 0.3)) + 0.05 - 3.2 * soft((k - 0.72) / 0.28), n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, g, g, g);
      } else place(rows, px, py, pz, yaw, 0, 0, size, size, size);
      const r = rows; m.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); for (const o of [body, arms]) { o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; } (own.uLamp.value as Vector3).set(0, 1.75, 0).applyMatrix4(bones[BONE.head]).applyMatrix4(m); pop(b, state);
      const seen = state.units.find((u) => u.id === b.x.watch), on = !!seen && now.light > 0.08 && stands; light.visible = on; if (on && seen) { w.set(0, 0, EYE.r * 0.98).applyMatrix4(bones[BONE.eye]).applyMatrix4(m); (ray.uFrom.value as Vector3).copy(w); (ray.uTo.value as Vector3).set(seen.pos[0], 0.05, seen.pos[2]); ray.uPower.value = now.light as never; }
      octopusStats.calls = 3 + (on ? 1 : 0); octopusStats.triangles = triangles + (on ? (low ? 60 : 108) : 0);
    },
    clear() { for (const o of [body, arms, light]) if (o) { o.geometry.dispose(); (o.material as { dispose(): void }).dispose(); } bits?.dispose(); root.clear(); body = arms = light = bits = null; act = ""; },
  };
}
