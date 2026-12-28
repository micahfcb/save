/**
 * King Plop of the Bubble Bath: a proud swirl of chocolate cream with a gilt china crown. He sits in his drain like in a bath tub, spins down when somebody pulls the chain, and flies out like a cork.
 * Two draw calls, he and foam that flies; where the floor is a mirror, one more. His acts: src/sim/bosses/plop.ts. His shape: plop/shape.ts, his material: plop/skin.ts.
 *
 * How deep he sits in a drain is his picture alone: the rules keep him on the ground (`DEEP`).
 */
import { Group, Matrix4, Mesh } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { CALM, createRig, type Pose } from "./plop/rig.ts";
import { BONE, buildPlop } from "./plop/shape.ts";
import { plopSkin, plopUniforms } from "./plop/skin.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, TALL = 2.8, sin = Math.sin, cos = Math.cos, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** Past its end and back, like jelly. */
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-5.5 * k) * cos(k * 13); };
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.35, side: -0.95, up: 0.92, size: 0.68 };
/** How deep he is in a drain, for size 1: under water, in his bath, stuck with paper, and as a cork. */
const DEEP = { below: 3.4, bath: 0.62, stuck: 0.95, cork: 1.4 };
const FLECKS = ["#ffffff", "#d9f3f7", "#7fdcea"];
/** He jumps out of his drain. The partner pulls the chain beside it, and down he spins. */
export const view: BossView = { stage: { at: [-6.6, 1.75, 0.9], headings: [0.1, -0.25, 0.4, -0.55], keep: [[-6.2, 0, 1.2], [-6.2, 0, 1.2], [-10, 0, 1.2]], climb: 0.12, fit: [11, 9.2], go: 1, back: 1.1, face: true, until: 5.9 }, slim: { back: 2.6, lean: 0.35 },
  // While he sticks in the drain the hero must not hide him: the camera looks past the hero, a little from above, so the crown is up and to the left of him.
  sheet: (b, hero) => (b.x.demo || !["whirl", "clog", "sink", "corked"].includes(b.act) ? null : { turn: Math.atan2(b.pos[0] - hero.x, hero.z - b.pos[2]) + 0.34, back: 0.9, climb: 0.13, at: [b.pos[0], b.pos[2]], lean: 0.3, most: 1.5 }) };
bossSize.plop = { shade: 1.55, high: 3.1, wide: 0.5 };
export const plopStats = { calls: 0, triangles: 0 };

/** These follow their goal at once. */
const HARD = new Set<string>(["dizzy", "footL", "footR", "strideL", "strideR"]);
const SNAP = new Set(["burst", "leap", "splat", "shot", "whirl", "slip", "climb", "out"]);

function want(b: Boss, time: number, beat: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, breath = sin(time * 2.4), o: Pose = { ...CALM, tall: 1 + 0.018 * breath, wide: 1 - 0.012 * breath, side: 0.035 * sin(time * 1.3), beard: clamp((4 - b.x.left) / 2.4) };
  if ((time * 0.29) % 1 > 0.965) o.lid = 1;
  switch (b.act) {
    // He waits like somebody who has been kept waiting. Now and then he taps with his foot.
    case "still": o.footL = 0.10 * Math.max(0, sin(time * 9)) * (sin(time * 0.9) > 0 ? 1 : 0); o.front = -0.05; o.lid = 0.38; break;
    // His walk: the belly swings from side to side, and the feet run after it.
    case "waddle": { const w = t * 9.5, s = sin(w); Object.assign(o, { side: 0.24 * s, twist: 0.22 * cos(w), tall: 1 + 0.05 * cos(w * 2), wide: 1 - 0.03 * cos(w * 2), footL: 0.26 * Math.max(0, -s), footR: 0.26 * Math.max(0, s), strideL: 0.24 * cos(w), strideR: -0.24 * cos(w), upL: 0.35 + 0.18 * s, outL: 0.2, upR: 0.6 + 0.12 * s, cape: 0.3 + 0.12 * cos(w * 2), crownTilt: -0.16 * s, lid: 0.3, slant: 0.35, browTurn: 0.22, jelly: 0.03, front: 0.06 }); break; }
    // He gets small and wide like a spring, and trembles.
    case "crouch": { const g = spring(t / 0.5); Object.assign(o, { tall: 1 - 0.36 * g + 0.02 * odd, wide: 1 + 0.2 * g, front: 0.12 * g, side: 0.03 * odd * k, lid: 0.05, slant: 0.5, browTurn: 0.45, pupil: 0.36, open: 0.16, smile: 0.9, mouth: 0.95, upL: 0.5, outL: -0.5, upR: 0.6, outR: -0.4, wandFront: -0.6, jelly: 0.04, cape: 0.1, gy: -0.2 }); break; }
    case "leap": Object.assign(o, k < 0.72 ? { tall: 1.24, wide: 0.88, upL: 1, outL: 0.1, upR: 1, outR: 0.1, open: 0.85, smile: 0.7, mouth: 0.9, lid: 0, pupil: 0.4, browUp: 0.12, cape: 1.1, footL: -0.12, footR: -0.12, crownUp: 0.1, front: 0.1 } : { tall: 0.9, wide: 1.12, upL: 0.9, upR: 0.9, open: 0.9, lid: 0, pupil: 0.34, cape: 1.35, crownUp: 0.3, front: 0.16 }); break;
    // As flat as a pancake. Then he pops up again.
    case "splat": { const up = spring((t - b.dur * 0.62) / 0.34), g = clamp(1 - up, -0.2, 1); Object.assign(o, { tall: 1 - 0.74 * g, wide: 1 + 0.62 * g, open: 0.05 + 0.12 * g, smile: 0.5 - 1.1 * g, mouth: 0.72 + 0.4 * g, lid: 0.02 + 0.2 * (1 - g), pupil: 0.3 + 0.14 * (1 - g), gx: 0.25 * sin(time * 9), browUp: 0.14 * g, browTurn: -0.35 * g, upL: 0.42, outL: 0, upR: 0.5, outR: 0, wandSide: 1.25 * g + 0.12, crownUp: 0.05 * g, cape: 0.9 * g, jelly: 0.05, feet: 1 - 0.9 * clamp(g), tache: 0.3 * g }); break; }
    // Whoops! His arms go around like mills.
    case "slip": Object.assign(o, { front: -0.22, side: 0.16 * sin(t * 26), open: 0.7, smile: 0, mouth: 0.6, lid: 0, pupil: 0.3, browUp: 0.2, browTurn: -0.35, upL: 0.6 + 0.4 * sin(t * 26), upR: 0.6 - 0.4 * sin(t * 26), wandSide: 0.5, crownUp: 0.14, footL: 0.2, footR: 0.3, cape: 0.6 }); break;
    // The bath. He sings with closed eyes and scrubs his back with the plunger. Somebody who has pulled the chain with the knot is laughed at.
    case "bath": {
      const s = t * 4.2, sing = Math.max(0, sin(s)); Object.assign(o, { foam: 1, side: 0.12 * sin(s / 2), twist: 0.12 * sin(s / 2 + 1), lid: 0.12, low: 0.62, slant: -0.2, browUp: 0.1 + 0.05 * sing, browTurn: -0.28, open: 0.12 + 0.5 * sing, smile: 0.95, mouth: 0.62 + 0.24 * (1 - sing), upL: 0.62 + 0.14 * sin(s), outL: 0.4, upR: 0.86 + 0.12 * sin(s * 2), outR: -0.4, wandFront: -2.2, wandSide: -0.5, crownTilt: 0.2 * sin(s / 2), jelly: 0.02, cape: 0.2 });
      if (b.x.fooled) Object.assign(o, { open: 0.75, mouth: 0.95, tall: 1 + 0.07 * odd, lid: 0.1, low: 0.66, front: -0.12, upL: 0.9, upR: 0.7, outR: 0.5, wandFront: 0.1, wandSide: 0.1 }); break;
    }
    case "climb": case "out": Object.assign(o, { tall: 1.12, wide: 0.94, open: 0.3, smile: 0.2, lid: 0.1, slant: 0.5, browTurn: 0.4, upL: 0.9, upR: 0.9, cape: 0.8, crownUp: 0.1 }); break;
    // Round and round, longer and thinner, down.
    case "whirl": { const g = soft(k * 1.2); Object.assign(o, { tall: 1 + 0.24 * g, wide: 1 - 0.2 * g, twist: -1.5 * g, side: 0.16 * sin(t * 13), front: 0.16 * cos(t * 13), foam: 1 - g, open: 0.95, smile: -0.25, mouth: 0.6, lid: 0, pupil: 0.28, browUp: 0.22, browTurn: -0.5, upL: 1, upR: 1, outL: 0, outR: 0, wandSide: 0.3 * sin(t * 20), crownUp: 0.08 + 0.05 * odd, crownTilt: 0.2 * sin(t * 16), cape: 0.7 }); break; }
    // Paper all around him. It goes neither up nor down, and he is very pleased with himself.
    case "clog": Object.assign(o, { lid: 0.42, slant: 0.2, low: 0.35, smile: 1, open: 0.1, mouth: 0.9, side: 0.08 * sin(time * 3), upL: 0.7, outL: 0.3, upR: 0.7, outR: 0.3, wandSide: 0.2 * sin(time * 6), browTurn: 0.2, crownTilt: 0.1 * sin(time * 3), gx: 0.5 * sin(time * 2) }); break;
    case "sink": Object.assign(o, { open: 0.8, smile: -0.4, mouth: 0.6, lid: 0, pupil: 0.3, browUp: 0.2, browTurn: -0.5, upL: 1, upR: 1, crownUp: 0.1 }); break;
    // Only the crown and the eyes look out. He looks for help, and the crown calls.
    case "corked": { const push = Math.max(0, sin(t * 5.5)) ** 4; Object.assign(o, { lid: 0.04, pupil: 0.36, gx: 0.8 * Math.sign(sin(t * 3.1)), gy: 0.15, browUp: 0.12 + 0.06 * odd * push, browTurn: -0.5, tall: 1 + 0.07 * push, wide: 1 - 0.02 * push, side: 0.05 * odd * push, open: 0.3, smile: -0.7, upL: 1, upR: 1, outL: 0.2, outR: 0.2, crownUp: 0.04 + 0.1 * push, crownTilt: 0.12 * sin(t * 11) * push, crownCall: 1, wandSide: -0.2 }); break; }
    // Pop! Head over heels.
    case "shot": Object.assign(o, { tall: k < 0.12 ? 1.5 : 1.1, wide: k < 0.12 ? 0.76 : 0.96, open: 1, smile: 0.1, mouth: 0.8, lid: 0, pupil: 0.26, browUp: 0.24, browTurn: -0.45, upL: 1, upR: 0.9, outL: 0, outR: 0, footL: -0.1 + 0.1 * odd, footR: -0.1 - 0.1 * odd, crownUp: 0.42 * sin(k * Math.PI), cape: 1.4, jelly: 0.05 }); break;
    // He shakes the water out like a dog, and stamps.
    case "cross": { const shake = t < 0.75 ? 1 : 0; Object.assign(o, shake ? { twist: 0.9 * sin(t * 30), jelly: 0.07, low: 0.5, lid: 0.5, open: 0.2, smile: -0.3, mouth: 0.9, upL: 0.5, upR: 0.6, cape: 0.5 + 0.4 * sin(t * 30), crownTilt: 0.2 * sin(t * 30) } : { lid: 0.3, slant: 0.7, browTurn: 0.55, open: 0.45, smile: -0.6, mouth: 0.8, upR: 0.95, outR: 0.3, wandFront: 0.2 + 0.4 * sin(t * 18), footL: 0.24 * Math.max(0, sin(t * 18)), tall: 1 + 0.05 * sin(t * 18), front: 0.12 }); break; }
    case "dizzy": Object.assign(o, { tall: 0.86 + 0.02 * breath, wide: 1.08, side: 0.26 * sin(time * 2.1), front: 0.12 * cos(time * 2.1), twist: 0.25 * sin(time * 2.1), dizzy: 1, lid: 0.12, low: 0.1, open: 0.32, smile: 0.2, mouth: 0.7, browTurn: -0.35, browUp: 0.05, upL: 0.18, upR: 0.14, outR: 0.2, wandSide: 1.1, crownTilt: 0.42, crownUp: 0.02, ducks: 1, beard: 1, jelly: 0.03 }); break;
    case "carried": case "flying": Object.assign(o, { dizzy: 1, lid: 0.05, open: 0.6, smile: 0, side: 0.2 * sin(time * 8), jelly: 0.05, upL: 0.9 + 0.1 * odd, upR: 0.8 - 0.1 * odd, wandSide: 0.3, footL: 0.15 * odd, footR: -0.15 * odd, cape: 0.6, beard: 1, crownUp: 0.05 }); break;
    // Clean, and in the end quite content. He smells himself: soap!
    case "jailed": { const sniff = sin(time * 0.8) > 0.1; Object.assign(o, { beard: 1, lid: sniff ? 0.25 : 0.34, low: sniff ? 0.5 : 0, slant: -0.4, browTurn: -0.42, browUp: sniff ? 0.1 : 0, open: sniff ? 0.14 : 0.03, smile: sniff ? 1 : -0.35, front: sniff ? 0.06 : -0.02, upL: 0.62, outL: 0.9, upR: 0.4, gx: sniff ? 0 : 0.5 * sin(time * 1.2), crownTilt: 0.16 }); break; }
    case "burst": Object.assign(o, k < 0.7 ? { tall: 1.26, wide: 0.86, open: 1, smile: 0.9, mouth: 0.9, lid: 0, pupil: 0.42, browUp: 0.15, upL: 1, upR: 1, outL: 0, outR: 0, cape: 1, crownUp: 0.3 } : { tall: 0.8, wide: 1.14, open: 0.6, smile: 0.9, lid: 0.1, foam: 1, upL: 0.9, upR: 1 }); break;
    // Behold: the king.
    case "proud": Object.assign(o, { foam: 1, front: -0.16, tall: 1.06, lid: 0.72, low: 0.1, slant: -0.1, browUp: 0.14, open: 0.05, smile: 1, mouth: 0.95, upR: 0.98, outR: 0.25, wandSide: 0, wandFront: 0.1 * sin(t * 12), upL: 0.45, outL: 0.7, crownCall: 0.35, tache: 0.2 * odd }); break;
  }
  return o;
}

export function createPlop(): ScenePart {
  const root = new Group(), own = plopUniforms(), rig = createRig(own), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], base = new Matrix4(); root.name = "plop"; root.matrixAutoUpdate = false;
  let body: Mesh | null = null, mirror: Mesh | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, spin = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false, inside = 0;
  const once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;
  /** What is not a part of him: foam around him in the bowl, plugs and paper. `base` is the world here. */
  function around(b: Boss, time: number): void {
    base.identity(); const set = rig.set, f = now.foam; set(base, BONE.bath, x, -0.12 + 0.05 * sin(time * 3), z, 0, time * 0.5, 0, f > 0.02 && inside > 0.4 ? f * b.size * 1.12 : 0.001);
    for (const i of [0, 1]) { const p = b.parts?.[2 + i], n = i ? BONE.plug2 : BONE.plug1; if (!p || p.act === "none") { set(base, n, 0, -30, 0, 0, 0, 0, 0.001); continue; } if (p.act === "in") { const g = spring(p.t / 0.5); set(base, n, p.pos[0], 0.02 + 1.6 * (1 - Math.min(1, p.t / 0.16)), p.pos[2], 0, 0.4 + i, 0.02 * sin(time * 3), 1, 0.6 + 0.4 * g, 1); } else { const k = clamp(p.t / 0.9); set(base, n, p.pos[0] + (i ? 1 : -1) * 4 * k, 0.3 + 4.6 * sin(k * Math.PI * 0.86), p.pos[2] - 2 * k, k * 7, k * 4, 0, k > 0.66 ? Math.max(0.001, 1 - (k - 0.66) / 0.3) : 1); } }
    const p = b.parts?.[4], d = b.pos; if (!p || p.act === "none") { set(base, BONE.paper, 0, -30, 0, 0, 0, 0, 0.001); return; }
    const g = p.act === "out" ? spring(p.t / 0.5) : 1 - soft(p.t / Math.max(0.01, p.dur)), tug = p.act === "out" ? 0.03 * Math.max(0, sin(time * 6)) : 0; set(base, BONE.paper, d[0] + (p.act === "torn" ? sin(p.heading) * 3 * (1 - g) : 0), (p.act === "torn" ? 1.4 * sin(g * Math.PI) : 0), d[2] - (p.act === "torn" ? cos(p.heading) * 3 * (1 - g) : 0), 0, Math.PI - p.heading, 0, Math.max(0.001, g), Math.max(0.001, g), Math.max(0.001, g * (1 + tug)));
  }
  /** Foam and drops that fly. */
  function spray(b: Boss, t: number, k: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1));
    if (b.act === "burst" && once(1, true)) bits.burst(0, x, 0.3, z, n(20), 5.5, 6.5, 0.2, 1.4, 3); if (b.act === "burst" && once(2, k > 0.84)) bits.burst(0, x, 0.3, z, n(12), 5, 3, 0.16, 1, 3);
    if (b.act === "splat" && once(1, true)) bits.burst(0, x, 0.15, z, n(16), 6.5, 2.4, 0.15, 0.9, 3); if (b.act === "bath" && once(1, true)) bits.burst(0, x, 0.3, z, n(18), 5, 5.5, 0.19, 1.2, 3);
    if (b.act === "bath") for (let i = 0; i < 12; i++) if (once(2 << i, t > 0.6 + i * 0.5)) bits.throw(0, x + sin(i * 2.4), 1.4 * b.size, z + cos(i * 2.4), sin(i * 2.4) * 2, 3.4, cos(i * 2.4) * 2, 0.11, 1, i % 3);
    if (b.act === "whirl") for (let i = 0; i < 9; i++) if (once(1 << i, k > i / 10)) { const a = i * 1.9; bits.throw(0, x + sin(a) * 1.6, 0.2, z + cos(a) * 1.6, cos(a) * 5, 3.5, -sin(a) * 5, 0.15, 1, i % 3); }
    if (b.act === "shot" && once(1, true)) { bits.burst(0, x, 0.4, z, n(22), 4.4, 9, 0.22, 1.5, 3); } if (b.act === "cross") for (let i = 0; i < 7; i++) if (once(1 << i, t > i * 0.1)) { const a = i * 2.2; bits.throw(0, x + sin(a), 1.6, z + cos(a), sin(a) * 6, 2.5, cos(a) * 6, 0.12, 0.9, i % 3); }
    if (b.act === "climb" && once(1, true)) bits.burst(0, x, 0.3, z, n(12), 4, 4, 0.16, 1, 3);
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; const g = buildPlop(low ? 0.36 : tier === "mid" ? 0.6 : 0.8); body = new Mesh(g, plopSkin(own)); body.frustumCulled = false; body.name = "plop"; root.add(body);
      // On a floor that is a mirror he stands on his own picture.
      if (!low && world.id === "bathroom") { mirror = new Mesh(g, plopSkin(own, true)); mirror.frustumCulled = false; mirror.name = "plop mirrored"; root.add(mirror); }
      bits = new Bits(low ? 26 : 48, FLECKS, false, 0.7); root.add(bits.mesh); plopStats.calls = mirror ? 3 : 2; plopStats.triangles = (g.index!.count / 3) * (mirror ? 2 : 1) + bits.triangles;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); const here = !!b && b.id === "plop"; body.visible = here; if (mirror) mirror.visible = here && !b.x.portrait; if (!b || !here) { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } if (b.act !== "corked" && b.act !== "clog" && b.act !== "sink") spin = turn(spin); act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-9 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      // How deep he sits in the drain.
      const D = DEEP, down = b.act === "rise" ? D.below * (state.brief ? 1 - soft((b.t - 0.4) / 0.3) : 1 - 0.2 * k) : b.act === "burst" ? (k < 0.5 ? D.below * 0.8 * (1 - soft(k / 0.16)) : D.bath * soft((k - 0.8) / 0.16)) : b.act === "proud" ? D.bath - 0.3 * soft(k * 3) : b.act === "slip" ? D.bath * soft((k - 0.4) / 0.6) : b.act === "bath" ? D.bath + 0.07 * sin(time * 4.2) - (b.x.fooled ? 0.14 * Math.abs(sin(b.t * 14)) : 0) : b.act === "whirl" ? D.bath + ((b.x.left > 1 || b.x.demo ? D.cork : D.stuck) - D.bath) * soft((k - 0.12) / 0.8) : b.act === "clog" ? D.stuck + 0.05 * sin(time * 9) : b.act === "sink" ? D.stuck + (D.cork - D.stuck) * soft(k) : b.act === "corked" ? D.cork + 0.05 * sin(b.t * 5.5) : b.act === "shot" ? D.cork * (1 - soft(k / 0.1)) : b.act === "climb" || b.act === "out" ? (b.act === "out" ? D.cork : D.bath) * (1 - soft(k / 0.2)) : 0;
      inside += ((down > 0.2 ? 1 : 0) - inside) * Math.min(1, dt * 14); if (b.act === "whirl") spin += dt * (4 + 15 * soft(k * 1.6)); else if (Math.abs(spin) > 1e-3) { const goal = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; spin += (goal - spin) * Math.min(1, dt * 7); }
      bossSize.plop!.shade = down > 0.2 || b.act === "rise" ? 0.05 : 1.55;
      const caught = b.act === "jailed", size = caught ? JAIL.size : b.size, px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.3 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.3, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else {
        // Out he flies, once over his own head.
        const over = b.act === "shot" ? -Math.PI * 2 * soft((k - 0.12) / 0.74) : 0, mid = 1.3 * size; place(rows, px, py - down * size, pz, yaw + spin, 0, 0, size, size, size);
        if (over) { place(rows, px, py - down * size + mid, pz, yaw + spin, over, 0, size, size, size); const r = rows; r[3] -= r[1] * 1.3; r[7] -= r[5] * 1.3; r[11] -= r[9] * 1.3; }
      }
      const r = rows; base.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1);
      if (!b.x.portrait) spray(b, b.t, k);
      if (tick !== beat || fresh) {
        beat = tick; const goal = want(b, time, tick), soon = first || (fresh && SNAP.has(b.act)) ? 1 : ["splat", "leap", "waddle", "cross", "whirl", "shot"].includes(b.act) ? 0.8 : 0.45;
        for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon;
      }
      rig.pose(base, now, Math.floor(time / HELD) * HELD, clamp((4 - b.x.left) / 4)); around(b, time);
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as { dispose(): void }).dispose(); (mirror?.material as { dispose(): void } | undefined)?.dispose(); } bits?.dispose(); root.clear(); body = mirror = null; bits = null; act = ""; },
  };
}
