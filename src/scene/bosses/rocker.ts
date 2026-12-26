/**
 * Loud Larry, a guitar who thinks he is a star. He plays on himself, swings his hips, breathes in until he is round, and when his own voice hits him all his strings tremble.
 * Piece by piece his costume comes off: the glasses, the trousers, the wig. Two draw calls: he, and small bits that fly. The body: rocker/body.ts, the paint: worlds/stage/stuff.ts. What the acts mean is written in sim/bosses/rocker.ts.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import type { Speaker } from "../../sim/bosses/rocker-chain.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { spot } from "../worlds/stage/forge.ts";
import { stuff } from "../worlds/stage/stuff.ts";
import { ARM, BODY, BROW, EYES, FORE, FORE_ARM, HAND, HIP, HIPS, HOLE, HOLE_R, LEG, LOWER, MOUTH, NECK, NECK_AT, PANT, PARTS, PUPIL, SHADES, SHOULDER, SHUT, STRINGS, TONGUE, UPPER, UPPER_ARM, WIG, buildLarry } from "./rocker/body.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.5, FULL = 1.16, TALL = 3.4, TAU = Math.PI * 2, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin, cos = Math.cos;
const JAIL = { in: 1.55, side: -1.05, up: 1.32, size: 0.62 }, FREE = new Set(["carried", "flying", "jailed"]);

export const view: BossView = {
  tall: true, slim: { back: 3.4, lean: 0.4 },
  stage: { at: [-0.4, 1.7, -1.6], headings: [0, 0.22, -0.22], keep: [[0, 0, 2.4], [0, 0, -4], [0, 0, 0]], climb: 0.16, fit: [9.6, 8], go: 0.7, back: 1.0, until: 5.9 },
  /** The speakers, the way of the sound and he: the camera looks straight at the stage, so a quarter turn is always the same in the picture. */
  sheet(b, hero, upright) {
    if (FREE.has(b.act) || b.act === "dizzy" || b.x.show) return null; const all = (b.parts as Speaker[]).slice(0, b.x.n ?? 1), next = all.find((p) => p.act === "wrong"), him = b.act === "dazed" || b.act === "hurt" || b.act === "blown" || !next, x = him ? b.pos[0] : next.pos[0], z = him ? b.pos[2] + 1.5 : next.pos[2] - 1.5;
    return { turn: 0, back: upright ? 8 + Math.min(4.5, Math.abs(x - hero.x) * 0.6) : (him ? 3.4 : 2.6) + Math.min(3.4, Math.abs(x - hero.x) * 0.35), climb: upright ? 0.26 : 0.17, at: [x * 0.8, Math.min(z, hero.z - 1)], lean: upright ? 0.5 : 0.46, most: upright ? 4 : 4.6 };
  },
};
/**
 * gx, gy: where he looks, -1 to 1. lid: 0 open, 1 shut. slant: brows, plus is grim, minus is sad. up: brows up. open: the mouth, 0 to 1.3. pupil: size. cool: 0 the glasses on his forehead, 1 on his eyes. neck: how far it leans back, side: to the side.
 * swell: how round he is. squash: plus is low. nose: he leans forward. roll: to the side. out, fore, bend: arms, left and right: away from the body, to the front, and the elbow. legs: he stands wide. step: legs swing. knees: 1 he slides on them. tongue, swirl, shake, twang.
 */
type Pose = { gx: number; gy: number; lid: number; slant: number; up: number; open: number; pupil: number; cool: number; neck: number; side: number; swell: number; squash: number; nose: number; roll: number; outL: number; outR: number; foreL: number; foreR: number; bendL: number; bendR: number; legs: number; step: number; knees: number; tongue: number; swirl: number; shake: number; twang: number };
const CALM: Pose = { gx: 0, gy: 0, lid: 0.24, slant: 0.2, up: 0, open: 0.32, pupil: 1, cool: 0, neck: 0, side: 0, swell: 0, squash: 0, nose: 0, roll: 0, outL: 0.55, outR: 0.35, foreL: 0.2, foreR: 0.75, bendL: 1.3, bendR: 1.35, legs: 0.06, step: 0, knees: 0, tongue: 0, swirl: 0, shake: 0, twang: 0.1 };
const SNAP = new Set(["roar", "blown", "hurt", "slide"]), HARD = new Set<string>(["shake", "swirl", "twang", "step"]);
bossSize.rocker = { shade: 1.45, high: 4.9, wide: 1.15 };
export const rockerStats = { calls: 0, triangles: 0 };

/** He plays: the right hand goes over his strings on every beat. */
const play = (o: Pose, time: number, hard = 1) => { const s = sin(time * 11); Object.assign(o, { outL: 1.15, foreL: 0.5, bendL: 1.75, outR: 0.30, foreR: 0.85 + 0.12 * s * hard, bendR: 1.45 + 0.32 * s * hard, twang: 0.4 * hard }); };
function want(b: Boss, time: number, beat: number, speed: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, hip = sin(time * 5.5), o: Pose = { ...CALM, squash: 0.03 * Math.abs(sin(time * 5.5)) }; if ((time * 0.33) % 1 > 0.96) o.lid = 0.95;
  switch (b.act) {
    case "enter": Object.assign(o, { knees: 1, nose: -0.42 * (1 - soft((k - 0.8) * 5)), open: 0.95, lid: 0.55, neck: 0.35, cool: 1, outL: 2.5, foreL: 0.2, bendL: 0.3, outR: 2.3 + 0.2 * odd, foreR: 0.2, bendR: 0.4, tongue: 0.8, twang: 0.8, slant: 0.4 }); if (k > 0.86) o.knees = 0; break;
    // A little dance. Every eighth beat he poses with the glasses down and one hand up.
    case "strut": {
      const bar = (time / 1.142) % 4, pose = bar > 3; play(o, time); Object.assign(o, { roll: 0.10 * hip, side: -0.16 * hip, squash: 0.05 + 0.05 * sin(time * 11), legs: 0.12, step: 0.18 * hip, open: 0.34 + 0.18 * Math.max(0, sin(time * 5.5)), gx: 0.6 * sin(time * 0.9), cool: 0 });
      if (pose) Object.assign(o, { cool: 1, outR: 2.75, foreR: 0.15, bendR: 0.15, roll: 0.16, side: 0.2, open: 0.55, tongue: 0.7, step: 0, up: 0.3 }); break;
    }
    // Rounder and rounder. His eyes are shut, and in the last moment he peeps.
    case "breath": { const g = soft(k * 1.05); Object.assign(o, { swell: 0.36 * g + 0.015 * odd * k, squash: -0.05 * g, open: 0.24 - 0.10 * g + (t < 0.25 ? 0.5 : 0), lid: 0.92, slant: 0.5, up: 0.35 * g, neck: 0.34 * g, nose: -0.16 * g, outL: 0.9 + 0.5 * g, outR: 0.9 + 0.5 * g, foreL: -0.2, foreR: -0.2, bendL: 0.9, bendR: 0.9, legs: 0.16, shake: k * k * 1.2, twang: 0.1 }); break; }
    case "roar": { const e = 1 - soft((k - 0.72) / 0.28); Object.assign(o, { swell: -0.08 * e, squash: 0.05 * odd * e, open: 0.4 + 0.85 * e, lid: 0.9, slant: 0.75, nose: 0.30 * e, neck: -0.3 * e, side: 0.08 * odd, outL: 1.5, foreL: 0.4, bendL: 0.6, outR: 0.4, foreR: time * 19, bendR: 0.15, legs: 0.24, shake: 1.6 * e, twang: 1, tongue: 0.5 * e }); break; }
    // He bows to the left and to the right, and throws a kiss.
    case "laugh": { const g = sin(k * Math.PI); Object.assign(o, { nose: 0.55 * g, roll: 0.10 * sin(k * TAU), outL: 1.6 * g + 0.3, foreL: 0.3, bendL: 0.3, outR: 0.5 + 0.9 * (k > 0.55 ? 1 : 0), foreR: 1.3 * (1 - k), bendR: 2 * (1 - k), lid: 0.75, slant: -0.15, up: 0.3, open: 0.5 + 0.1 * odd, cool: k > 0.6 ? 1 : 0 }); break; }
    // His own voice: everything flies back, the teeth chatter, the strings go boing.
    case "blown": Object.assign(o, { nose: -0.55 * (1 - 0.5 * k), neck: 0.75 * (1 - k * 0.6), lid: 0, up: 0.8, slant: -0.6, pupil: 0.4, open: 0.95 + 0.3 * odd, swell: 0.12 * odd * (1 - k), squash: t < 0.12 ? 0.25 : -0.08 * odd, outL: 2.3, outR: 2.3, foreL: -0.4, foreR: -0.4, bendL: 0.2, bendR: 0.2, legs: 0.35, shake: 2.4 * (1 - k * 0.5), twang: 1.6, tongue: 1 }); break;
    case "dazed": { const w = time * 2.6; Object.assign(o, { swirl: 1, lid: 0.05, slant: -0.55, up: 0.35, open: 0.5 + 0.12 * sin(time * 9), tongue: 1, roll: 0.17 * sin(w), nose: 0.08 * cos(w * 0.8), side: -0.35 * sin(w - 0.5), neck: 0.16 * cos(w), outL: 0.35 + 0.15 * sin(w), outR: 0.35 - 0.15 * sin(w), foreL: 0.2 * sin(w), foreR: -0.2 * sin(w), bendL: 0.25, bendR: 0.25, legs: 0.15, step: 0.12 * sin(w), twang: 0.75 * Math.exp(-t * 0.35) + 0.12 }); break; }
    case "hurt":
      Object.assign(o, { up: 0.7, slant: -0.6, lid: k < 0.16 ? 0.95 : 0, pupil: 0.42, open: 0.85 * (1 - k * 0.5), squash: 0.34 * Math.exp(-t * 6) * cos(t * 17), twang: 0.9 * (1 - k), outL: 1.7, outR: 1.7, foreL: 0, foreR: 0, bendL: 0.5, bendR: 0.5 });
      // The trousers: he looks down and covers himself. The wig: he feels for his hair.
      if (b.stage === 2 && k > 0.35) Object.assign(o, { gy: -0.8, nose: 0.20, outL: 0.16, outR: 0.16, foreL: 0.55, foreR: 0.55, bendL: 0.75, bendR: 0.75, legs: -0.10, step: 0, open: 0.5, roll: 0.07 * odd }); if (b.stage === 3 && k > 0.4) Object.assign(o, { gy: 0.8, outL: 2.6, outR: 2.6, foreL: 0.3, foreR: 0.3, bendL: 0.9, bendR: 0.9, open: 0.7, squash: 0.1 * k }); break;
    case "wake": Object.assign(o, { side: 0.4 * sin(t * 26) * (1 - k), roll: 0.10 * sin(t * 26) * (1 - k), lid: 0.5, slant: 0.35, open: 0.4, twang: 0.3 }); break;
    // Down on one knee, and he points at somebody.
    case "aim": { const g = soft(t / 0.3); Object.assign(o, { knees: 0.55 * g, nose: -0.08 + 0.05 * odd * k, cool: 1, slant: 0.6, up: 0.1, open: 0.45, outL: 0.35, foreL: 1.62, bendL: 0.02, outR: 2.5, foreR: 0.1, bendR: 0.5, shake: 0.5 * k, neck: 0.1, twang: 0.3, squash: 0.06 * k }); break; }
    case "slide": Object.assign(o, { knees: 1, nose: -0.5, neck: 0.5, open: 1.05, lid: 0.9, cool: 1, slant: 0.5, tongue: 0.9, twang: 1.2, shake: 0.6 }); play(o, time * 1.6, 1.4); break;
    case "back": Object.assign(o, { step: 0.75 * sin(time * 9), roll: 0.16 * sin(time * 9), side: -0.22 * sin(time * 9), squash: 0.05 * cos(time * 18), outL: 0.45, outR: 0.45, foreL: -0.75 * sin(time * 9), foreR: 0.75 * sin(time * 9), bendL: 0.9, bendR: 0.9, up: 0.2, lid: 0.4, open: 0.28, neck: 0.16 }); if (speed < 0.3) Object.assign(o, { knees: 0.5, step: 0, roll: 0 }); break;
    // Without his wig he is shy. He holds his bald head and wobbles.
    case "dizzy": Object.assign(o, { swirl: 1, lid: 0.1, slant: -0.65, up: 0.4, open: 0.26 + 0.05 * sin(time * 3), tongue: 0.8, roll: 0.12 * sin(time * 2.4), side: 0.2 * sin(time * 2), outL: 2.55, foreL: 0.3, bendL: 1.1, outR: 0.3, foreR: 0.8, bendR: 1.2, legs: -0.05, twang: 0.15 }); break;
    case "carried": case "flying": Object.assign(o, { swirl: 1, lid: 0, slant: -0.6, up: 0.6, open: 0.7 + 0.15 * odd, tongue: 0.9, outL: 1.8 + 0.3 * odd, outR: 1.8 - 0.3 * odd, foreL: 0.3, foreR: -0.3, bendL: 0.5, bendR: 0.5, step: 0.5 * odd, side: 0.2 * odd, twang: 0.5 }); break;
    // Sorry. Large eyes look up through the bars, and he plucks one string, very softly.
    case "jailed": Object.assign(o, { slant: -0.75, up: 0.25, lid: 0.14, gy: 0.4, gx: 0.6 * sin(time * 1.1), pupil: 1.16, open: 0.16, side: 0.16, neck: -0.1, outL: 0.25, foreL: 0.9, bendL: 1.1, outR: 0.25, foreR: 0.9 + 0.1 * Math.max(0, sin(time * 2)), bendR: 1.1, squash: 0.05 + 0.02 * sin(time * 2), twang: 0.12 }); break;
  }
  return o;
}

export function createRocker(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "rocker"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him); const now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], wigFrom: V3 = [0, 0, 0], A = new Matrix4(), B = new Matrix4(), C = new Matrix4();
  let body: Mesh | null = null, part: Matrix4[] = [], lit: number[] = [], bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false, mane = 0, manes = 0;
  const once = (bit: number, when: boolean) => (when && !(fired & bit) ? ((fired |= bit), true) : false);
  function throwBits(b: Boss, t: number, k: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1));
    if (b.act === "blown" && once(1, true)) bits.burst(1, x, 2, z, n(18), 6, 5, 0.17, 1.3, 4); if (b.act === "hurt" && once(1, true)) bits.burst(1, x, 1.8, z, n(16), 5, 5.5, 0.17, 1.3, 4); if (b.act === "hurt" && once(2, k > 0.5)) bits.burst(1, x, 0.3, z, n(8), 3.4, 2, 0.12, 0.8, 2);
    if ((b.act === "slide" || b.act === "enter") && once(1 << Math.min(20, Math.floor(t * 14)), true)) bits.throw(1, x, 0.15, z, sin(t * 90) * 2, 2.4, cos(t * 70) * 2, 0.12, 0.6, Math.floor(t * 14));
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; body = new Mesh(buildLarry(low), stuff({ parts: PARTS, figure: true })); const u = (body.material as ShaderMaterial).uniforms; part = u.uPart.value as Matrix4[]; lit = u.uLit.value as number[]; body.frustumCulled = false; body.name = "rocker"; him.add(body); bits = new Bits(low ? 24 : 42, ["#ffd35c", "#ff8fc4", "#5fe3e0", "#fff6e0"], false, 0.3); root.add(bits.mesh); rockerStats.calls = 2; rockerStats.triangles = body.geometry.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); him.visible = !!b && b.id === "rocker"; if (!b || b.id !== "rocker") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      const speed = Math.hypot(dx, dz) / STEP, caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size) * FULL, px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      // While he is dizzy he shows his face.
      yaw += turn(Math.PI - b.heading - yaw) * (first ? 1 : 1 - Math.exp(-(b.act === "slide" ? 16 : 8) * dt));
      let hop = 0, whirl = 0, away = 0; if (b.act === "blown") { away = -1.5 * sin(k * Math.PI) ; hop = 1.1 * sin(clamp(k * 1.25) * Math.PI); whirl = TAU * soft(k * 1.15); } else if (b.act === "hurt") { hop = 0.7 * Math.abs(sin(k * Math.PI * 2)) * (1 - k); whirl = b.stage === 3 ? 0 : TAU * soft((k - 0.72) / 0.28); } else if (b.act === "back" && speed > 0.3) hop = 0.10 * Math.abs(sin(time * 9)); else if (b.act === "strut") hop = 0.07 * Math.max(0, sin(time * 11));
      const p = now, sq = clamp(1 - p.squash, 0.6, 1.25), fat = 1 + p.swell, low_ = (0.44 * p.knees) * size, shiver = p.shake * 0.02 * sin(time * 71); bossSize.rocker!.shade = 1.45 * fat;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 2 * size, size, time);
      else if (b.act === "flying") { spun += 11 * dt; place(rows, px, py + 0.9 * size, pz, yaw + spun, -0.5, 0.4, size, size, size); }
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up - 0.3 * size, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn + 0.16, 0, 0, size, size, size); }
      else { spun = 0; place(rows, px + shiver + sin(yaw) * away, py + hop - low_, pz + cos(yaw) * away, yaw + whirl, p.nose, p.roll, size / Math.sqrt(sq), size * sq, size / Math.sqrt(sq)); }
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; throwBits(b, b.t, k);
      // The strings tremble in every frame, and the mane follows a little later than the neck.
      const lean = clamp(Math.hypot(dx, dz) * 4, 0, 0.9) * (b.act === "back" ? 0.5 : 1) + (b.act === "roar" ? 0.35 : 0) + (b.act === "blown" ? 1.1 * (1 - k) : 0) + 0.4 * p.nose; mane += (lean - mane) * (1 - Math.exp(-9 * dt)); manes += (-p.side * 0.8 + 0.06 * sin(time * 3) - manes) * (1 - Math.exp(-6 * dt));
      const neck = part[NECK].copy(spot(NECK_AT[0], NECK_AT[1], NECK_AT[2], 0, 1, -p.neck, p.side)); part[STRINGS].copy(spot(0, 1.87, 0.45, 0, [1 + p.twang * 0.35 * sin(time * 83), 1.36, 1], -0.17 - p.neck * 0.45 + p.twang * 0.05 * sin(time * 97), p.side * 0.5));
      const lost = b.x.lost ?? 0, flown = (n: number) => (lost < n ? -1 : lost === n && b.act === "hurt" ? b.t : 9), wig = flown(3), glasses = flown(1), pants = flown(2);
      // The wig flaps away like a frightened bird and sits down on the jail, which wears it from then on.
      if (wig >= 0 && jail) {
        const n = jail, u = soft(wig / 1.2), go = 1 - u, flap = 1 + 0.35 * sin(wig * 34) * (wig < 1.2 ? 1 : Math.exp(-(wig - 1.2) * 5)), sit = [n.pos[0] + sin(n.turn) * (n.d / 2 - 0.5), n.h - 0.75, n.pos[2] - cos(n.turn) * (n.d / 2 - 0.5)]; if (wig < 0.03 || (first && !wigFrom[1])) { wigFrom[0] = px; wigFrom[1] = py + 2.7 * size; wigFrom[2] = pz; }
        part[WIG].copy(spot(wigFrom[0] * go + sit[0] * u + 1.3 * sin(u * TAU), wigFrom[1] * go + sit[1] * u + 1.5 * sin(u * Math.PI), wigFrom[2] * go + sit[2] * u, u * TAU, [1.45, 1.45 * flap, 1.45], 0.4 * sin(wig * 9) * go)).premultiply(C.copy(him.matrix).invert());
      } else part[WIG].copy(neck).multiply(spot(0, 0.28, 0, 0, [1 + 0.05 * p.twang * sin(time * 40), 1, 1], -mane * 0.55, manes));
      if (tick === beat && !fresh) return; beat = tick; const goal = want(b, time, tick, speed), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 0.5; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) || (n === "foreR" && b.act === "roar") ? goal[n] : now[n] + (goal[n] - now[n]) * soon; if (b.act !== "roar" && now.foreR > 4) now.foreR = goal.foreR;
      part[BODY].copy(spot(0, 1.5 * (1 - fat) * 0.35, 0, 0, [fat, 1 + p.swell * 0.35, 1 + p.swell * 2.1])); const on = (m: Matrix4) => m.premultiply(part[BODY]);
      // Mouth: the hole gets higher, the upper keys hang from its upper edge, the lower ones stand on the lower.
      const open = clamp(p.open, 0.12, 1.3), wide = 1.02 - 0.14 * Math.max(0, open - 0.5), high = HOLE_R * (0.14 + 0.86 * open); on(part[MOUTH].copy(spot(HOLE[0], HOLE[1], HOLE[2], 0, [wide, high / HOLE_R, 1]))); const chat = b.act === "blown" ? 0.06 * (tick % 2 ? 1 : -1) : 0, tooth = clamp(0.35 + open * 0.75, 0.3, 1); on(part[UPPER].copy(spot(0, HOLE[1] + high * 0.93 + chat, HOLE[2], 0, [1, tooth, 1]))); on(part[LOWER].copy(spot(0, HOLE[1] - high * 0.95 - chat, HOLE[2], 0, [1, tooth * 0.9, 1]))); on(part[TONGUE].copy(spot(0.05 * sin(time * 6) * p.tongue, HOLE[1] - high * 0.18, HOLE[2] + 0.02 + 0.10 * p.tongue, 0, p.tongue > 0.05 ? [1, 0.3 + (0.35 + 0.75 * p.tongue) * Math.min(1, open + 0.25), 1] : 0, -0.45 * p.tongue, 0.2 * sin(time * 5) * p.tongue)));
      for (const i of [0, 1]) {
        const [ex, ey, ez] = EYES[i], s = i ? -1 : 1, a = time * 7 + i * 2, gx = p.swirl ? 0.55 * cos(a) : p.gx * 0.5, gy = p.swirl ? 0.55 * sin(a) : p.gy * 0.42, q = 0.55 + 0.45 * p.pupil; on(part[PUPIL + i].copy(spot(ex, ey, ez, gx - s * 0.10, 1, -gy + 0.02)).multiply(A.makeScale(q, q, 1)));
        on(part[SHUT + i].copy(spot(0, 0, 0, 0, 1, -1.15 + 2.6 * p.lid)).premultiply(A.makeRotationZ(s * p.slant * 0.6)).premultiply(A.makeTranslation(ex, ey, ez))); on(part[BROW + i].copy(spot(ex, ey + 0.36 + 0.14 * p.up - 0.08 * p.lid, ez + 0.13, 0, 1, 0, s * p.slant * 0.85)));
        // Arms.
        const [sx, sy, sz] = SHOULDER[i], out = i ? p.outR : p.outL, fore = i ? p.foreR : p.foreL, bend = i ? p.bendR : p.bendL; A.copy(spot(sx * (1 + p.swell * 0.75), sy, sz, 0, 1, 0, s * out)).multiply(B.makeRotationX(-fore)); part[ARM + i].copy(A); A.multiply(B.makeTranslation(0, -UPPER_ARM, 0)).multiply(B.makeRotationZ(-s * bend * 0.72)).multiply(B.makeRotationX(-bend * 0.62)); part[FORE + i].copy(A); part[HAND + i].copy(A).multiply(B.makeTranslation(0, -FORE_ARM, 0)).multiply(C.makeRotationX(i ? 0.25 * sin(time * 11) * p.twang : 0));
        // Legs. On his knees they lie behind him.
        const [hx, hy, hz] = HIP[i], swing = s * p.step, up = Math.max(0, swing) * 0.3; part[LEG + i].copy(spot(hx + s * p.legs * 0.5, hy + up * 0.25, hz, 0, [1, 1 - up * 0.3, 1], 1.42 * p.knees - swing * (1 - p.knees), s * p.legs));
        // The trousers go down with the kick, hang around his boots, and then he throws them off.
        if (pants > 0.98) part[PANT + i].makeScale(0, 0, 0); else if (pants >= 0) { const d = soft((pants - 0.18) / 0.3); part[PANT + i].copy(part[LEG + i]).multiply(spot(0, -0.30 * d, 0, 0, [1 + 0.3 * d, 1 - 0.62 * d, 1 + 0.3 * d])); } else part[PANT + i].copy(part[LEG + i]);
      }
      if (pants > 1.9) part[HIPS].makeScale(0, 0, 0); else if (pants > 0.98) { const d = pants - 0.98; part[HIPS].copy(spot(4.6 * d, -0.3 + 7.5 * d, 0.4 + 2 * d, d * 9, 1, d * 11)); } else if (pants >= 0) { const d = soft((pants - 0.18) / 0.3); part[HIPS].copy(spot(0, -0.36 * d, 0, 0, [1 - 0.12 * d, 1 - 0.35 * d, 1 + 0.15 * d])); } else part[HIPS].copy(part[BODY]);
      if (glasses > 1.2) part[SHADES].makeScale(0, 0, 0); else if (glasses >= 0) part[SHADES].copy(spot(glasses * 2.4, 2.3 + 3.4 * glasses - 3.6 * glasses * glasses, 0.8 + 1.4 * glasses, glasses * 9, 1, glasses * 7)); else on(part[SHADES].copy(spot(0, 2.60 - 0.44 * p.cool + (p.cool < 0.5 ? 0.03 * (tick % 2) * p.shake : 0), 0.40 + 0.24 * p.cool, 0, 1, -0.55 * (1 - p.cool), 0)));
      lit[STRINGS] = p.twang > 0.6 ? 0.7 : 0;
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}
