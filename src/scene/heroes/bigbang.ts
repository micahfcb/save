/**
 * The Big Bang as a hero: the ball with the universe in it, small and kind, with a cape and the star of the team. He is made of the shapes of the boss (../bosses/bigbang), so nothing is downloaded.
 * His power: he draws himself together, jumps, is as large as a house for a moment and stamps. `state.powers`, one shot: `grow` (he is in the air), `bang` (a ring of stars runs over the floor as far as it counts, and he gets small again). One draw call.
 */
import { Group, Matrix4, Mesh, type ShaderMaterial, Vector3, type Vector4 } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { CAPE, HERO_PARTS, RING, buildBang } from "../bosses/bigbang/body.ts";
import { CALM, pose, type Pose } from "../bosses/bigbang/pose.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { spot } from "../worlds/bang/forge.ts";
import { stuff } from "../worlds/bang/stuff.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss, and how many times larger he is when he stamps. */
const SIZE = 0.64, HUGE = 2.7, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]), WHOLE = new Set(["squashed", "carried", "flying"]), HARD = new Set<string>(["shake", "swirl"]);

function want(m: Moment, time: number): Pose {
  const odd = m.tick % 2 ? 1 : -1, t = m.t, o: Pose = { ...CALM, slant: 0.12, up: 0.1, jaw: 0, mane: 1 + 0.05 * sin(time * 5), tilt: 0.04 * sin(time * 2.1), h0: 0.36, h1: 0.36, spread: 0.12 }; if (m.tick % 41 < 2) o.lid = 0.95;
  if (m.shot?.act === "grow") return Object.assign(o, { squash: t < 0.12 ? 0.35 : -0.15, lid: 0, slant: 0.5, jaw: 0.8, h0: 1, h1: 1, spread: 0.6, mane: 1.6 });
  if (m.shot?.act === "bang") return Object.assign(o, { squash: 0.30 * (1 - clamp(m.shot.t / 0.3)), lid: 0.1, slant: 0.4, jaw: 0.9, h0: 0.15, h1: 0.15, spread: 0.8, mane: 1.7 });
  switch (m.act) {
    case "move": Object.assign(o, { step: clamp(m.speed / 2), h0: 0.36 + 0.14 * sin(time * 11), h1: 0.36 - 0.14 * sin(time * 11), nod: 0.10 * clamp(m.ahead / 6, -1, 1), jaw: 0.14 }); break;
    case "kick": Object.assign(o, { h0: 0.7, h1: 0.5, spread: 0.5, jaw: 0.4, slant: 0.4, nod: -0.08 }); break;
    case "grab": Object.assign(o, { h0: 0.24, h1: 0.24, front: 1.05, spread: -0.1, nod: 0.25, gy: -0.6 }); break;
    // Overhead he needs his hands wide apart, because he is a ball.
    case "carry": case "catchAndSlam": Object.assign(o, { step: clamp(m.speed / 2), h0: 1.12 + 0.02 * odd, h1: 1.12 - 0.02 * odd, spread: -0.35, front: 0, gy: 0.5, up: 0.2, jaw: 0.12, mane: 0.7 }); break;
    case "spin": Object.assign(o, { h0: 0.62, h1: 0.62, front: 1.25, spread: -0.35, nod: -0.2, jaw: 0.6, up: 0.3 }); break;
    case "toss": Object.assign(o, { h0: 0.85, h1: 0.85, front: 1.1, spread: 0, nod: 0.25, jaw: 0.6 }); break;
    case "swapIn": Object.assign(o, { h0: 1, h1: 1, spread: 0.5, jaw: 0.7, up: 0.4, mane: 1.5, squash: -0.08 }); break;
    case "cheer": Object.assign(o, { h0: 1.02 + 0.04 * odd, h1: 1.02 - 0.04 * odd, spread: 0.3, jaw: 0.6 + 0.1 * odd, up: 0.4, lid: 0.02, slant: -0.1, mane: 1.3, squash: 0.08 * odd, tilt: 0.08 * sin(time * 7) }); break;
    case "squashed": Object.assign(o, { swirl: 1, h0: 0.2, h1: 0.2, spread: 0.8, jaw: 0.3, slant: -0.4, mane: 0.4 }); break;
    // He plays for the bad guys: gray, claws up, and he grins.
    case "turned": Object.assign(o, { h0: 0.85 + 0.05 * odd, h1: 0.85 - 0.05 * odd, spread: 0.1, front: 0.6, lid: 0.36, slant: 0.8, jaw: 0.3, pupil: 0.6, mane: 1.2, step: clamp(m.speed / 2) }); break;
    case "carried": case "flying": Object.assign(o, { swirl: 1, h0: 0.7 + 0.25 * odd, h1: 0.7 - 0.25 * odd, spread: 0.5, jaw: 0.7, slant: -0.4 }); break;
    case "sorry": Object.assign(o, { h0: 0.45, h1: 0.45, spread: -0.2, front: 1, slant: -0.7, up: 0.2, gy: 0.4, pupil: 1.2, mane: 0.5 }); break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) { o.slant = -0.5; o.mane *= 0.7; o.jaw *= 0.5; } return o;
}

function createPart(): HeroPart {
  const root = new Group(); root.name = "bigbang hero"; const now: Pose = { ...CALM }, place = new Matrix4(), m4 = new Matrix4(), inverse = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
  let body: Mesh | null = null, part: Matrix4[] = [], lit: number[] = [], bad: Vector4, act = "", stride = 0, fly = 0, turned = 0, big = 1;
  return {
    root,
    async prepare(tier: Tier) { act = ""; turned = 0; big = 1; if (body) return; body = new Mesh(buildBang(tier === "low", true), stuff({ parts: HERO_PARTS, figure: true, hero: true })); const u = (body.material as ShaderMaterial).uniforms; part = u.uPart.value as Matrix4[]; lit = u.uLit.value as number[]; bad = u.uBad.value as Vector4; body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "bigbang hero"; root.add(body); },
    frame(m, shots, state, dt, time) {
      if (!body) return; body.visible = m !== null; if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"), s: PowerShot | undefined = shots[0]; act = m.act; stride += (m.speed / SIZE) * dt;
      // How large he is now, and how high in the air.
      const goalBig = s ? (s.act === "grow" ? 1 + (HUGE - 1) * soft((s.t / s.dur - 0.15) / 0.6) : HUGE - (HUGE - 1) * soft((s.t / s.dur - 0.45) / 0.55)) : 1; big += (goalBig - big) * Math.min(1, dt * 26); const high = s?.act === "grow" ? 1.9 * sin(Math.PI * clamp((s.t / s.dur - 0.12) / 0.88)) : 0;
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      const sq = clamp(1 - now.squash, 0.6, 1.2), fat = 1 / Math.sqrt(sq), z = SIZE * big; place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7] + high, r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.set(z * fat, z * sq, z * fat)); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      if (m.fresh || fresh) {
        const goal = want(m, time), aim = state.units.find((u) => u.id === state.target); if (aim && m.unit.id === state.active && !m.masked) { v.fromArray(aim.pos).applyMatrix4(inverse.copy(place).invert()); if (v.z > 0) goal.gx = clamp(v.x / v.z, -0.8, 0.8); }
        const soon = first || (fresh && SNAP.has(act)) ? 1 : 0.55; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; pose(part, lit, now, { time, tick: m.tick, stride, air: s?.act === "grow" || act === "flying" || act === "carried", sad: m.masked || m.cracked || act === "sorry", kick: act === "kick" && !s ? soft(m.t / 0.16) * (1 - soft((m.t - 0.24) / 0.16)) : 0 });
        fly += (clamp(m.ahead / 7, -0.3, 1) + (s ? 0.8 : 0) - fly) * 0.4; part[CAPE].copy(spot(0, 1.0, 0, 0, 1, 0.10 + 0.42 * fly + 0.05 * sin(time * 7) * (0.4 + fly), now.tilt * 0.8 + 0.03 * sin(time * 3)));
      }
      if (s?.act === "bang") { const k = clamp(s.t / s.dur), far = (s.r ?? 3.3) * (1 - (1 - k) ** 3) / z / fat; part[RING].copy(spot(0, 0.06 / z, 0, k, [far, (1 - k) * 2 + 0.01, far])); lit[RING] = 0.4; } else part[RING].makeScale(0, 0, 0);
      turned = clamp(turned + (m.masked ? dt : -dt) / 0.4); bad.x = turned; bad.y = m.cracked ? 1 : 0;
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.35 : 2.3) * SIZE; m.hand[2] = spins ? 1.25 * SIZE : 0; }
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as ShaderMaterial).dispose(); } root.clear(); body = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#7a3fc0", second: "#ff8a3c", third: "#ffd05a", trim: "#fff8ee", cape: "#1fa3c9", white: "#ffffff" };
export const hero: HeroFile = {
  id: "bigbang", body: { tall: 1.5, top: 1.3, thick: 0.42, wide: 0.52, stride: 0.75, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#4b4668", amount: 0.7 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
