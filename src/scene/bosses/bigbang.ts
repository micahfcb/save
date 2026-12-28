/**
 * The Big Bang. His whole body is his voice: he pulls in his glass belly before he shouts, his mane of flames stands up, and his mouth covers half of him. Hit, he spins and bursts, and is larger than before. In the end he is as big as a house, and with each kick air whistles out of him.
 * Two draw calls: he, and small bits that fly. The body: bigbang/body.ts, the material: worlds/bang/stuff.ts, what the acts mean: sim/bosses/bigbang.ts.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { stuff } from "../worlds/bang/stuff.ts";
import { spot } from "../worlds/bang/forge.ts";
import { BITS, MID, PARTS, VOICE, buildBang } from "./bigbang/body.ts";
import { CALM, pose, type Pose } from "./bigbang/pose.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.4, TALL = 2, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 12); };
const JAIL = { in: 1.7, side: -1.05, up: 0.5, size: 0.92 };
const FREE = new Set(["carried", "flying", "jailed"]);
/** His voice runs so far (meters) in so many seconds. The rules use the same numbers. */
const ROLL = { far: 13.5, time: 0.55 };
export const view: BossView = {
  slim: { back: 4, lean: 0.45 },
  stage: { at: [1.3, 1.7, -1.4], headings: [0, 0.05, -0.05], keep: [[0, 0, -1], [-6.4, 0, -1.6], [6.4, 0, -1.6]], climb: 0.02, fit: [17, 9], go: 0.9, back: 1.1, until: 5.9 },
  /** The pieces of the old pictures lie before the jail, and behind it the sky grows. So the camera looks that way during the whole fight, and goes back as he grows. */
  sheet(b, hero, upright) {
    if (FREE.has(b.act) || b.act === "dizzy") return null; const big = Math.max(0, b.size - 0.8), end = b.x.air > 0 || b.act === "puff" || b.act === "huge", lines = b.x.piece === 3 && !end;
    // The nearer one of the two, seen from here, is never cut off: he stands a little before the middle of the picture, and the other one behind it.
    const z = Math.max(hero.z, b.pos[2]) - 1 - big * 0.8;
    // He is a wide ball. Whoever is right behind him is seen from higher up.
    const hidden = soft((b.pos[2] - hero.z) / 2) * soft(1.6 - Math.abs(b.pos[0] - hero.x) / (0.6 + 1.6 * b.size));
    return { turn: 0, back: (upright ? 7 : 2) + big * (upright ? 3.6 : 2.2), climb: (end ? -0.04 : lines ? 0.08 : 0) + 0.3 * hidden, at: [hero.x * 0.5 + b.pos[0] * (upright ? 0.5 : 0.3), Math.max(-7, z)], lean: 1, most: 9 };
  },
};
const SNAP = new Set(["shout", "thud", "hurt", "jump", "puff"]), HARD = new Set<string>(["shake", "swirl"]);
bossSize.bigbang = { shade: 0.95, high: 2.4, wide: 0.85 };
export const bigbangStats = { calls: 0, triangles: 0 };

function want(b: Boss, time: number, beat: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, o: Pose = { ...CALM, tilt: 0.05 * sin(time * 2.3), squash: 0.03 * sin(time * 4.2), mane: 1 + 0.06 * sin(time * 5) }; if ((time * 0.31) % 1 > 0.96) o.lid = 0.95;
  const shout = (much: number) => Object.assign(o, { jaw: much, wide: 1.15, lid: 0.30, slant: 0.75, mane: 1.3 + 0.1 * odd, shake: 0.7, squash: -0.12, h0: 0.40, h1: 0.40, spread: 0.12, front: 1 });
  switch (b.act) {
    // Tiny, and louder than anybody.
    case "enter": if (t > 0.5) shout(0.8 + 0.12 * odd); else Object.assign(o, { jaw: 0.1, lid: 0.2, up: 0.2 }); break;
    case "burst":
      if (t < 0.45) Object.assign(o, { squash: 0.45 * soft(t / 0.4), lid: 0.98, jaw: 0, mane: 0.45, shake: 1.2, h0: 0.35, h1: 0.35, spread: -0.25, slant: 0.7, puff: 1 });
      else if (t < 1.3) Object.assign(o, { squash: -0.12, jaw: 1, wide: 1.1, lid: 0, up: 0.4, slant: -0.1, pupil: 0.7, mane: 1.75, h0: 1, h1: 1, spread: 1, front: 0 });
      else Object.assign(o, { gx: 0.8 * sin((t - 1.3) * 7), gy: -0.2, jaw: 0.5, up: 0.4, slant: 0, h0: 0.5, h1: 0.5, spread: 0.5 }); break;
    // In the show he sees too late what the partner does with the second lantern.
    case "still": Object.assign(o, { gx: -0.9 + 1.8 * soft((k - 0.35) / 0.2), up: 0.5 * soft((k - 0.3) / 0.3), slant: 0.2 - 0.6 * soft((k - 0.3) / 0.3), jaw: 0.25, pupil: 0.8 }); break;
    case "roam": Object.assign(o, { step: 1, jaw: 0.16 + 0.14 * (0.5 + 0.5 * sin(time * 9)) * (sin(time * 1.3) > 0 ? 1 : 0), h0: 0.42 + 0.16 * sin(time * 7), h1: 0.42 - 0.16 * sin(time * 7), gx: 0.3 * sin(time * 1.1) }); break;
    // The warning: all air goes in. He gets thick, his cheeks are round, and his hands are at his mouth.
    case "breathe": { const g = soft(k / 0.75); Object.assign(o, { jaw: 0.24, wide: 0.42, puff: g, squash: -0.10 * g, lid: 0.25, slant: 0.7, mane: 1 - 0.3 * g + 0.6 * soft((k - 0.8) / 0.2), h0: 0.38, h1: 0.38, spread: 0.0, front: 0.9, shake: k * 0.9, nod: -0.22 * g, pupil: 0.8 }); break; }
    case "shout": shout(1); if (k > 0.65) Object.assign(o, { jaw: 0.6 }); break;
    case "crouch": { const g = soft(k / 0.5); Object.assign(o, { squash: 0.34 * g + 0.03 * odd * k, lid: 0.35, slant: 0.7, jaw: 0.10, gy: 0.4, h0: 0.12, h1: 0.12, spread: 0.45, pupil: 0.75, mane: 0.8, shake: k * 0.7 }); break; }
    case "jump": Object.assign(o, { squash: k < 0.6 ? -0.24 : 0.05, h0: 1, h1: 1, spread: 0.6, jaw: 0.75, lid: 0, up: 0.3, slant: 0.1, mane: 1.3, gy: -0.7 }); break;
    case "thud": Object.assign(o, { squash: 0.42 * (1 - spring(k * 1.3)), h0: 0.2, h1: 0.2, spread: 0.7, jaw: 0.35, lid: k < 0.3 ? 0.9 : 0.15, slant: 0.4, mane: 1.3 - 0.3 * k }); break;
    // He shows off. One hand on his hip, the other one up, and he winks.
    case "pose": Object.assign(o, { tilt: 0.16 * sin(time * 2.6), h0: 1.0 + 0.05 * sin(time * 9), h1: 0.34, spread: 0.18, front: 0, jaw: 0.42 + 0.1 * sin(time * 6), lid: (time * 0.5) % 1 > 0.7 ? 0.5 : 0.05, slant: -0.1, up: 0.25, mane: 1.2 + 0.12 * sin(time * 6), gy: -0.35, squash: -0.05 + 0.03 * sin(time * 6) }); break;
    case "laugh": Object.assign(o, { jaw: 0.6 + 0.2 * odd, lid: 0.8, up: 0.25, slant: -0.1, h0: 0.36, h1: 0.36, spread: -0.12, front: 0.8, squash: 0.07 * odd, tilt: 0.12 * odd }); break;
    case "caught":
      if (b.x.piece === 1) Object.assign(o, { lid: 0.96, h0: 0.74, h1: 0.74, spread: -0.32, front: 1.1, slant: -0.6, jaw: 0.5, shake: 0.8, mane: 0.8, squash: 0.1 });
      else if (b.x.piece === 2) Object.assign(o, { lid: 0, pupil: 0.5, up: 0.7, slant: -0.6, jaw: 1, h0: 1, h1: 0.6, spread: 1, squash: k < 0.7 ? -0.15 : 0.2, mane: 1.4 });
      else Object.assign(o, { lid: 0, pupil: 0.5, up: 0.7, slant: -0.6, jaw: 0.8, h0: 0.7, h1: 0.7, spread: 1.1, shake: 0.8, mane: 1.5 }); break;
    // Dazed. This is the moment to kick him.
    case "stun": Object.assign(o, { swirl: 1, lid: 0.05, slant: -0.45, up: 0.2, jaw: 0.30 + 0.12 * sin(time * 5), h0: 0.18 + 0.06 * sin(time * 4), h1: 0.18 - 0.06 * sin(time * 4), spread: 0.35, tilt: 0.20 * sin(time * 2.6), nod: 0.10 * sin(time * 2.1), mane: 0.72, squash: 0.10 + 0.03 * sin(time * 5) }); break;
    case "hurt": Object.assign(o, { lid: k < 0.25 ? 0.96 : 0, pupil: 0.4, up: 0.6, slant: -0.6, jaw: 0.95, h0: 0.9, h1: 0.9, spread: 1, squash: 0.35 * (1 - spring(k * 1.4)), mane: 1.4 }); break;
    case "free": Object.assign(o, { shake: 1, slant: 0.5, lid: 0.4, jaw: 0.2, tilt: 0.25 * odd * (1 - k), h0: 0.4, h1: 0.4 }); break;
    // As large as a house, and full to the brim. He dares not move.
    case "huge": case "swell": Object.assign(o, { puff: 1, jaw: 0.08, wide: 0.55, lid: 0.02, up: 0.45, slant: -0.4, pupil: 0.6, gx: 0.6 * sin(time * 1.7), gy: 0.55, tilt: 0.06 * sin(time * 2.2), squash: 0.05 * sin(time * 3.1), h0: 0.42 + 0.08 * sin(time * 9), h1: 0.42 - 0.08 * sin(time * 9), spread: 0.35, shake: 0.35, mane: 0.95 }); break;
    case "puff": Object.assign(o, { puff: 0, jaw: 0.5, wide: 0.45, lid: k < 0.3 ? 0.9 : 0, up: 0.6, slant: -0.6, pupil: 0.5, h0: 0.9, h1: 0.9, spread: 0.9, squash: 0.2 * sin(k * 20) * (1 - k), mane: 0.7, tilt: 0.3 * sin(k * 16) * (1 - k) }); break;
    case "dizzy": Object.assign(o, { swirl: 1, lid: 0, slant: -0.5, jaw: 0.28 + 0.1 * sin(time * 3), h0: 0.12, h1: 0.12, spread: 0.3, tilt: 0.26 * sin(time * 2.4), nod: 0.12 * sin(time * 1.9), mane: 0.5, squash: 0.08 }); break;
    case "carried": case "flying": Object.assign(o, { swirl: 1, lid: 0, slant: -0.5, jaw: 0.75, h0: 0.7 + 0.3 * odd, h1: 0.7 - 0.3 * odd, spread: 0.6, mane: 0.7 }); break;
    // Sorry, and very quiet now.
    case "jailed": Object.assign(o, { slant: -0.75, up: 0.2, lid: 0.10, gy: -0.4, gx: 0.5 * sin(time * 1.1), pupil: 1.25, jaw: 0, wide: 0.6, h0: 0.5, h1: 0.5, spread: -0.15, front: 1, mane: 0.42, tilt: 0.10, squash: 0.05 + 0.02 * sin(time * 2) }); break;
  }
  return o;
}

export function createBigbang(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "bigbang"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him); const now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], at: V3 = [0, 0, 0];
  let body: Mesh | null = null, part: Matrix4[] = [], lit: number[] = [], bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, liftedYaw = 0, spun = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false, voice = 9, stride = 0, ring = 0;
  const once = (bit: number, when: boolean) => (when && !(fired & bit) ? ((fired |= bit), true) : false);
  function throwBits(b: Boss, t: number): void {
    if (!bits) return; const n = (v: number) => Math.round(v * (low ? 0.6 : 1)), s = b.size, mid = y + MID * s;
    if (b.act === "burst" && once(1, t > 0.45)) bits.burst(1, x, 1.2, z, n(34), 9, 7, 0.17, 1.5, 4); if (b.act === "thud" && once(1, true)) bits.burst(1, x, 0.3, z, n(16), 5.5, 3, 0.13, 1, 4);
    if (b.act === "hurt" && once(1, true)) bits.burst(1, x, mid, z, n(18), 5, 5, 0.14, 1.2, 4);
    // Air and star dust whistle out of him.
    if (b.act === "puff" && t < 0.6) { const i = Math.floor(t * 34) % 20; if (once(1 << i, true)) for (let q = 0; q < (low ? 1 : 2); q++) { const a = b.heading + 0.5 * sin(i * 2.3 + q); bits.throw(1, x + Math.sin(a) * s * 0.9, mid - 0.2 * s, z - Math.cos(a) * s * 0.9, Math.sin(a) * (7 + q * 2), 1.5 + (i % 3), -Math.cos(a) * (7 + q * 2), 0.12 + 0.05 * (i % 3), 0.9, i % 3); } }
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; body = new Mesh(buildBang(low), stuff({ parts: PARTS, figure: true })); const u = (body.material as ShaderMaterial).uniforms; part = u.uPart.value as Matrix4[]; lit = u.uLit.value as number[]; body.frustumCulled = false; body.name = "bigbang"; him.add(body); bits = new Bits(low ? 26 : 44, ["#ffb52e", "#ff7a2e", "#ff6f9c", "#ffe9a8"], false, 0.3); root.add(bits.mesh); bigbangStats.calls = 2; bigbangStats.triangles = body.geometry.index!.count / 3 + bits.triangles;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits) return; bits.frame(dt); him.visible = !!b && b.id === "bigbang"; if (!b || b.id !== "bigbang") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.hypot(dx, dy, dz) > 1.3) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; stride += Math.hypot(dx, dz) * steps / Math.max(0.4, b.size); }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = Math.PI - b.heading; } if (b.act === "shout" || (b.act === "enter" && b.dur > 1)) voice = b.act === "shout" ? 0 : 9; act = b.act; }
      const caught = b.act === "jailed", size = caught ? JAIL.size : Math.max(SMALL, b.size), sq = clamp(1 - now.squash, 0.5, 1.3), fat = 1 / Math.sqrt(sq), holder = b.act === "carried" ? holderOf(-1) : null; at[0] = x - dx * rest; at[1] = y - dy * rest; at[2] = z - dz * rest; let yaw = Math.PI - b.heading;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.7 * size, size, time);
      else if (b.act === "flying") { spun += 11 * dt; place(rows, at[0], at[1] + 0.3 * size, at[2], spun, -0.5, 0.4, size, size, size); }
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn + 0.16, 0, 0, size, size * sq, size); }
      else {
        spun = 0; let pitch = 0, roll = 0; if (b.act === "hurt") yaw += Math.PI * 6 * soft(k * 1.1); else if (b.act === "caught" && b.x.piece === 2) pitch = -Math.PI * 2 * soft(k / 0.75); else if (b.act === "caught" && b.x.piece === 3) yaw += Math.PI * 4 * soft(k); else if (b.act === "roam") roll = 0.07 * sin(stride * 3.2); else if (b.act === "free") yaw += 0.35 * sin(time * 20) * (1 - k);
        place(rows, at[0], at[1], at[2], yaw, pitch, roll, size * fat, size * sq, size * fat); if (pitch) { rows[3] -= rows[1] * MID; rows[7] += size * MID - rows[5] * MID; rows[11] -= rows[9] * MID; }
      }
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; throwBits(b, b.t);
      // His voice: four bows one after the other, as wide as the strip on the floor.
      voice += dt; for (let i = 0; i < 4; i++) { const u = (voice - i * 0.07) / ROLL.time; if (u <= 0 || u >= 1 || FREE.has(b.act)) { part[VOICE + i].makeScale(0, 0, 0); continue; } const big = (0.55 + 0.45 * Math.min(1, u * 3)) * Math.min(1, (1 - u) * 5) / size; part[VOICE + i].copy(spot(0, 0, (0.8 * size + u * (ROLL.far - 0.8 * size)) / size / fat, 0, [big / fat, (big * (0.8 + 0.2 * sin(voice * 30 + i))) / sq, big])); lit[VOICE + i] = 0.25; }

      if (tick === beat && !fresh) return; const step = Math.max(0, Math.min(3, tick - beat)); beat = tick; const goal = want(b, time, tick), soon = first || (fresh && SNAP.has(b.act)) ? 1 : 0.5; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; const p = now; pose(part, lit, p, { time, tick, stride, air: b.act === "jump" || (b.act === "caught" && b.x.piece !== 1), sad: caught });
      // The bits of the old pictures come with each round, and they circle faster while he takes a breath.
      const many = FREE.has(b.act) || b.act === "dizzy" || b.x.show ? 0 : b.x.air > 0 || b.act === "huge" || b.act === "puff" ? 4 : (b.stage - 1) * 2; ring += step * HELD * (0.9 + 1.6 * p.puff); for (let i = 0; i < 4; i++) { if (i >= many) { part[BITS + i].makeScale(0, 0, 0); continue; } const a = ring + (i / Math.max(1, many)) * Math.PI * 2, far = 1.50 - 0.22 * p.puff; part[BITS + i].copy(spot(Math.cos(a) * far, MID + 0.28 * sin(a + 0.6), sin(a) * far, i === 3 ? -a - Math.PI : ring * 1.3 + i, 1.05, i === 1 ? 0.8 : 0, i === 1 ? 0.6 : 0.2)); lit[BITS + i] = 0.05; }
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}
