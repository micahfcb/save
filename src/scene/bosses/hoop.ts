/**
 * Hoopzilla: a basketball hoop on two big sneakers, with the plates of a dinosaur. The board is his face, the ring is his mouth, the net is his beard.
 * Two draw calls: he, and the flecks that fly. The balls are drawn by the place (scene/worlds/court/balls.ts), his own one too, and his hands follow it.
 * His acts: src/sim/bosses/hoop.ts. His shape: hoop/shape.ts, his material: hoop/skin.ts, his joints: hoop/rig.ts.
 */
import { Group, Matrix4, Mesh } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { BENT, CALM, createRig, type Pose } from "./hoop/rig.ts";
import { buildHoop } from "./hoop/shape.ts";
import { hoopSkin, hoopUniforms } from "./hoop/skin.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, TALL = 5.2, BIG = 0.86, SLAM = 0.72, sin = Math.sin, cos = Math.cos, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-5.5 * k) * cos(k * 13); };
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.35, side: -0.98, up: 0.22, size: 0.5 };
const FLECKS = ["#dfff29", "#fff6da", "#04eac4", "#ff2345"];
export const view: BossView = { wide: 5.8, stage: { at: [0, 5.05, 2.2], headings: [0.3, -0.3, 0.55, -0.55, 0], keep: [[0, 0, 0.8], [0, 0, 0.8], [0, 0, 2.6]], climb: 0.02, fit: [12.7, 11.8], go: 0.8, back: 1, face: true, until: 5.8 }, slim: { back: 7.7, lean: 0.4 },
  // While he is bent the ring must be seen: the camera looks past the hero.
  sheet: (b, hero) => (b.x.demo || !["bend", "dunk", "burp"].includes(b.act) ? null : { turn: Math.atan2(b.pos[0] - hero.x, hero.z - b.pos[2]) - 0.4, back: 0.55, high: 2.46, climb: 0.02, at: [b.pos[0], b.pos[2]], lean: 0.35, most: 2 }) };
bossSize.hoop = { shade: 1.5, high: -40, wide: 0.1 };
export const hoopStats = { calls: 0, triangles: 0 };

/** These follow their goal at once. */
const HARD = new Set<string>(["dizzy", "bulge", "flx", "fly", "flz", "frx", "fry", "frz"]);
const SNAP = new Set(["burst", "throw", "dunk", "flying"]);
/** ball: the middle of his own ball as seen from him, in meters. */
function want(b: Boss, time: number, beat: number, ball: V3): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, breath = sin(time * 2.4), o: Pose = { ...CALM, hip: 1.42 + 0.03 * breath, tilt: 0.04 * sin(time * 1.3), netX: 0.07 * sin(time * 1.7), netZ: 0.05 * sin(time * 2.1), lz: 0.35 + 0.05 * breath };
  if ((time * 0.29) % 1 > 0.965) o.lid = 1;
  /** His right hand lies on the ball, and he looks at it a little. */
  const dribble = () => { o.rx = ball[0] + 0.25; o.ry = Math.max(1.5, ball[1] + BIG + 0.3); o.rz = ball[2] * 0.9; };
  switch (b.act) {
    case "still": { dribble(); const p = clamp((ball[1] - BIG) / 1.7); Object.assign(o, { hip: 1.32 + 0.12 * p, lx: 1.15, ly: 1.5, lz: 0.25, side: -0.05 + 0.04 * p, lid: 0.3, slant: 0.35, smile: 0.9, browTurn: 0.12, netZ: 0.1 * (0.5 - p) }); break; }
    // Big steps, with the knees high.
    case "walk": { const w = t * 8.4, s = sin(w), c = cos(w); dribble(); Object.assign(o, { hip: 1.38 + 0.1 * Math.abs(c), side: 0.1 * s, twist: 0.14 * c, tilt: -0.1 * s, fly: 0.62 * Math.max(0, -s), fry: 0.62 * Math.max(0, s), flz: 0.62 * c, frz: -0.62 * c, flt: 0.45 * Math.max(0, -s), frt: 0.45 * Math.max(0, s), lx: 1.35, ly: 1.6 + 0.2 * s, lz: 0.2 - 0.5 * c, lid: 0.28, slant: 0.4, browTurn: 0.2, smile: 0.9, open: 0.12, netX: 0.2 * s, netZ: 0.12 * c, tail: 0.3 * s }); break; }
    // The ball up high on one hand, the other one points at you.
    case "wind": { const g = spring(t / 0.45); Object.assign(o, { hip: 1.42 - 0.3 * g, twist: -0.32 * g, bow: -0.1 * g, side: -0.08 * g + 0.012 * odd, rx: ball[0] + 0.1, ry: Math.max(2.2, ball[1] - BIG - 0.12), rz: ball[2] - 0.15, lx: 0.55, ly: 2.35, lz: 1.75, lid: 0.2, slant: 0.85, browTurn: 0.5, pupil: 0.36, open: 0.18 + 0.05 * odd, smile: 1, flz: 0.45 * g, frz: -0.3 * g, netZ: 0.12 }); break; }
    case "throw": { const g = 1 - soft((t - 0.3) / 0.6); Object.assign(o, { hip: 1.2, bow: 0.3 * g, twist: 0.4 * g, rx: -0.6, ry: 1.7, rz: 1.75 * g + 0.4, lx: 1.7, ly: 1.7, lz: -0.6 * g, open: 0.7 * g + 0.15, smile: 1, lid: 0.1, slant: 0.5, browTurn: 0.3, flz: 0.55, frz: -0.45, netZ: 0.3 * g, tail: 0.3 }); break; }
    case "bow": case "bend": {
      const down = b.act === "bow" ? soft(k * 1.15) : 1, pull = b.act === "bend" ? Math.max(0, sin(t * 4.2)) ** 2 : 0, block = b.x.block && b.act === "bend"; for (const n of Object.keys(BENT) as (keyof Pose)[]) o[n] = CALM[n] + (BENT[n]! - CALM[n]) * down;
      // The fingers end a hand before the ball. He stretches, and it is still too far.
      const far = Math.hypot(ball[0], ball[2]) || 1, to = (far - BIG - 0.55 + 0.14 * pull) / far; Object.assign(o, { side: -0.16 * down - 0.05 * pull, rx: ball[0] * to, ry: 1.05 + 0.05 * odd * pull, rz: ball[2] * to, lx: 1.7, ly: 1.1, lz: -0.5, gx: -0.75, gy: -0.55, pupil: 0.42, lid: 0.1 + 0.25 * pull, slant: 0.2, browTurn: -0.3 + 0.5 * pull, browUp: 0.06 * (1 - pull), open: 0.3 + 0.25 * pull, smile: 0.1, tongue: 0.75 + 0.25 * pull, call: b.act === "bend" ? 1 : 0, twist: -0.05, netX: -0.06 * pull, tail: 0.5 * sin(time * 9) });
      // The left hand before the ring: no!
      if (block) Object.assign(o, { lx: 0.12 + 0.1 * sin(t * 5), ly: 2.0, lz: 2.6, palm: 1.9, call: 0.5, gx: 0, gy: 0, slant: 0.6, browTurn: 0.35, smile: 0.9, tongue: 0, open: 0.2 });
      break;
    }
    case "up": { dribble(); const h = Math.abs(sin(t * 11)); Object.assign(o, { hip: 1.32 + 0.14 * h, open: 0.35 + 0.35 * h, smile: 1, low: 0.6, lid: 0.12, browUp: 0.08, lx: 1.2, ly: 2.6, lz: 0.6, nod: -0.12, netZ: 0.12 * h }); break; }
    case "laugh": { dribble(); const h = Math.abs(sin(t * 12)); Object.assign(o, { hip: 1.3 + 0.15 * h, open: 0.4 + 0.35 * h, smile: 1, low: 0.65, lid: 0.12, lx: 0.5, ly: 1.75, lz: 1.0, nod: -0.16, tilt: 0.1 * odd, netZ: 0.14 * h }); break; }
    // He sees it come. Then the ring bends under two hands.
    case "dunk": {
      Object.assign(o, BENT); const s = t - SLAM, boing = s < 0 ? 0 : 0.2 + 0.5 * Math.exp(-3.2 * s) * cos(s * 17);
      Object.assign(o, s < 0 ? { gy: 0.7 * clamp(t / 0.3), lid: 0, pupil: 0.27, browUp: 0.2, browTurn: -0.45, open: 0.8, smile: -0.2, lx: 1.75, ly: 2.2, lz: 0.4, rx: -1.75, ry: 2.2, rz: 0.4 } : { gy: -0.75, lid: 0, pupil: 0.22, browUp: 0.24, browTurn: -0.5, open: 0.5, smile: -0.5, jaw: boing * 0.75, nod: BENT.nod! + 0.25 * boing, hip: BENT.hip! - 0.14 * boing, wide: 1 + 0.07 * boing, high: 1 - 0.08 * boing, tilt: 0.07 * sin(s * 24) * Math.exp(-2 * s), lx: 2.0, ly: 1.9 + 0.5 * sin(t * 20), lz: 0, rx: -2.0, ry: 1.9 - 0.5 * sin(t * 20), rz: 0, net: 1.06, netX: 0.12 * sin(s * 14) }); break;
    }
    // The ball goes down through his beard, and then: burp.
    case "burp": {
      const quick = b.dur < 1 ? 0.7 : 1.1, way = t / (quick * 0.55), out = way > 1, up = soft((way - 0.9) / 0.8); for (const n of Object.keys(BENT) as (keyof Pose)[]) o[n] = BENT[n]! + (CALM[n] - BENT[n]!) * up;
      Object.assign(o, out ? { open: 0.95 - 0.3 * (way - 1), smile: 0.2, lid: 0.55, low: 0.2, browUp: 0.12, nod: o.nod - 0.25, netZ: 0.55 * Math.exp(-3 * (way - 1)), lx: 0.7, ly: 1.5, lz: 0.8, rx: -0.7, ry: 1.5, rz: 0.8, tongue: 0.5 } : { bulge: 0.05 + 0.95 * way, net: 1.1, lid: 0.02, pupil: 0.24, gy: -0.7 * way, open: 0.05, smile: -0.5, wide: 1.05, browUp: 0.16, browTurn: -0.4, lx: 1.0, ly: 1.3, lz: 0.9, rx: -1.0, ry: 1.3, rz: 0.9 }); break;
    }
    // He shakes himself, and stamps.
    case "cross": Object.assign(o, t < 0.65 ? { turn: 0.5 * sin(t * 28), lid: 0.8, open: 0.15, smile: -0.3, netX: 0.5 * sin(t * 28 - 0.8), lx: 1.5, rx: -1.5 } : { lid: 0.26, slant: 0.9, browTurn: 0.6, open: 0.4, smile: -0.6, lx: 1.2, ly: 1.5, lz: 0.9, rx: -1.2, ry: 1.5, rz: 0.9, fry: 0.5 * Math.max(0, sin(t * 17)), frt: 0.3, hip: 1.36 + 0.06 * sin(t * 17), nod: 0.12, netZ: 0.1 * sin(t * 17) }); break;
    case "dizzy": Object.assign(o, { hip: 0.72, hipZ: -0.1, bow: 0.05, side: 0.16 * sin(time * 2), tilt: 0.16 * sin(time * 2 + 0.6), nod: 0.12 + 0.1 * cos(time * 2), neck: 0.22, dizzy: 1, lid: 0.1, low: 0.06, open: 0.3, smile: 0.35, jaw: 0.25, tongue: 0.9, browTurn: -0.35, browUp: 0.06, lx: 1.5, ly: 0.5, lz: 0.7, rx: -1.5, ry: 0.5, rz: 0.7, flx: 0.95, flz: 0.95, flt: 1.1, frx: -0.95, frz: 0.95, frt: 1.1, balls: 1, netX: 0.15 * sin(time * 2) }); break;
    case "carried": case "flying": Object.assign(o, { hip: 1.42, dizzy: 1, lid: 0.05, open: 0.5, smile: 0, jaw: 0.1 * odd, lx: 1.7, ly: 2.6 + 0.2 * odd, rx: -1.7, ry: 2.6 - 0.2 * odd, flz: 0.3 * odd, frz: -0.3 * odd, flt: 0.5, frt: 0.5, netX: 0.3 * sin(time * 9), tongue: 0.8 }); break;
    // In the end he is content: a small ball turns on his finger. (The rules know nothing of it: he only pretends.)
    case "jailed": { const sigh = sin(time * 0.8) > 0; Object.assign(o, { hip: 1.2, lid: sigh ? 0.5 : 0.3, slant: -0.5, browTurn: -0.5, browUp: 0.04, smile: sigh ? 0.8 : -0.5, open: 0.02, lx: 1.75, ly: 3.0, lz: 1.9, rx: -1.75, ry: 3.0, rz: 1.9, pupil: 0.55, gx: sigh ? 0 : 0.5 * sin(time * 1.2), nod: 0.08 }); break; }
    // An old hoop that sleeps. Its shoes are in the ground.
    case "rise": { const wake = b.dur > 1 ? soft((t - 0.35) / 0.15) : soft((k - 0.72) / 0.1); Object.assign(o, { hip: 1.42, lx: 0.95 + 0.7 * wake, ly: 1.1 + 1.2 * wake, lz: 0, rx: -0.95 - 0.7 * wake, ry: 1.1 + 1.2 * wake, rz: 0, lid: 1 - wake, slant: 0, browUp: 0.2 * wake, browTurn: 0, open: 0.12 * Math.max(0, sin(time * 4)) * (1 - wake) + 0.3 * wake, smile: 0.2 + 0.6 * wake, pupil: 0.36, tilt: 0.1 * (1 - wake), high: 1 + 0.02 * sin(time * 4) }); break; }
    case "burst": Object.assign(o, k < 0.8 ? { hip: 1.55, lx: 1.7, ly: 3.6, lz: 0.4, rx: -1.7, ry: 3.6, rz: 0.4, open: 0.9, smile: 1, lid: 0, pupil: 0.4, browUp: 0.14, fly: 0.35, fry: 0.2, flt: -0.5, frt: -0.5, netZ: -0.1, net: 1.12 } : { hip: 0.95, bow: 0.12, lx: 1.7, ly: 1.2, lz: 0.6, rx: -1.7, ry: 1.2, rz: 0.6, open: 0.4, smile: 1, lid: 0.1, net: 0.85 }); break;
    // Both arms up: look how high I am.
    case "proud": dribble(); Object.assign(o, { hip: 1.5, nod: -0.12, lid: 0.4, slant: 0.2, smile: 1, open: 0.25 + 0.15 * Math.max(0, sin(t * 14)), low: 0.3, browUp: 0.12, lx: 1.45, ly: 3.4, lz: 0.3, tilt: 0.08 * sin(t * 7), tail: 0.4 * sin(t * 9) }); break;
  }
  return o;
}

export function createHoop(): ScenePart {
  const root = new Group(), own = hoopUniforms(), rig = createRig(own), now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], base = new Matrix4(), ball: V3 = [-1.7, 1.2, 0.7]; root.name = "hoop"; root.matrixAutoUpdate = false;
  let body: Mesh | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false;
  const once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;
  /** Paint splashes and crumbs of asphalt. */
  function spray(b: Boss, t: number, k: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1)), [rx, ry, rz] = [rig.ring.x, rig.ring.y, rig.ring.z];
    if (b.act === "burst" && once(1, true)) bits.burst(0, x, 0.1, z, n(18), 4.5, 6, 0.17, 1.2, 3); if (b.act === "burst" && once(2, k > 0.8)) bits.burst(0, x, 0.1, z, n(10), 5.5, 2.4, 0.13, 0.8, 3);
    if (b.act === "dunk" && once(1, t > SLAM)) bits.burst(0, rx, ry, rz, n(24), 6, 6, 0.17, 1.3, 4); if (b.act === "burp" && once(1, t > b.dur * 0.55)) bits.burst(0, rx, ry + 0.2, rz, n(8), 2.6, 3, 0.12, 0.9, 2);
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; const g = buildHoop(low ? 0.38 : tier === "mid" ? 0.65 : 0.9); body = new Mesh(g, hoopSkin(own)); body.frustumCulled = false; body.name = "hoop"; root.add(body);
      bits = new Bits(low ? 26 : 48, FLECKS, false, 0.7); root.add(bits.mesh); hoopStats.calls = 2; hoopStats.triangles = g.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); const here = !!b && b.id === "hoop"; body.visible = here; if (!b || !here) { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-9 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      // As an old hoop he stands in the ground up to his belly.
      const down = b.act === "rise" ? 1.12 * (state.brief ? 1 - soft((b.t - 0.45) / 0.2) : 1) : b.act === "burst" ? 1.12 * (1 - soft(k / 0.2)) : 0;
      const caught = b.act === "jailed", size = caught ? JAIL.size : b.size, px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.1 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.3, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, size, size, size); }
      else place(rows, px, py - down * size, pz, yaw, 0, 0, size, size, size);
      const r = rows; base.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1);
      if (tick !== beat || fresh) {
        const p = b.parts?.[3]; if (p) { const ax = p.pos[0] - x, az = p.pos[2] - z, s = sin(aim), c = cos(aim); ball[0] = ax * c - az * s; ball[1] = p.pos[1] + BIG - y; ball[2] = ax * s + az * c; }
        beat = tick; const goal = want(b, time, tick, ball), soon = first || (fresh && SNAP.has(b.act)) ? 1 : ["dunk", "burp", "walk", "cross", "throw", "burst", "still"].includes(b.act) ? 0.8 : 0.5;
        for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon;
      }
      rig.pose(base, now, Math.floor(time / HELD) * HELD, 0); spray(b, b.t, k);
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as { dispose(): void }).dispose(); } bits?.dispose(); root.clear(); body = null; bits = null; act = ""; },
  };
}
