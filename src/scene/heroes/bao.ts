/**
 * Bun Bao as a hero: small, soft and proud, with a blue cape and a gold star. He is drawn by the shape and the material of the boss (bosses/bao), so nothing is downloaded.
 * His power: he takes a deep breath and lets a puff of warm steam go. It wells up under the bad guys and lifts them. Two draw calls while it is there, else one.
 */
import { Group, Matrix4, Mesh, Vector3 } from "three";
import type { Tier } from "../../contract.ts";
import { CALM, createRig, type Pose } from "../bosses/bao/rig.ts";
import { BONE, REST, buildBao } from "../bosses/bao/shape.ts";
import { baoSkin, baoUniforms, bent } from "../bosses/bao/skin.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { createCloud, type Cloud } from "./bao/cloud.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.56, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment, steps: number): Pose {
  const beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, breath = sin(beat * 0.2), o: Pose = { ...CALM, tall: 1 + 0.025 * breath, wide: 1 - 0.016 * breath, smile: 1, open: 0.08, browTurn: -0.1, blush: 0.7 }; if (beat % 43 < 2) o.shut = 1;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), a = steps * 2.6, s = sin(a), h = Math.abs(s), v = Math.max(0.1, m.speed), sx = m.aside / v, sz = m.ahead / v; Object.assign(o, { front: 0.24 * sz * go, side: 0.10 * s * go + 0.12 * sx * go, tall: 1 + (0.10 * h - 0.04) * go, wide: 1 - (0.06 * h - 0.02) * go, footL: 0.26 * Math.max(0, -s) * go, footR: 0.26 * Math.max(0, s) * go, strideL: 0.32 * Math.cos(a) * go * sz, strideR: -0.32 * Math.cos(a) * go * sz, upL: 0.35 + 0.2 * h, upR: 0.35 + 0.2 * h, outL: 0.3 * s * go, outR: -0.3 * s * go, hatUp: 0.10 * h * go, cape: 0.9 * go, open: 0.2, jelly: 0.02 }); break; }
    // A deep breath and a long "fooo", or a kick with the whole belly.
    case "kick": { const g = soft(t / 0.16); Object.assign(o, m.shot ? { puff: 0.55 * (1 - g), front: -0.2 + 0.5 * g, open: 0.36, mouth: 0.55, smile: 0, shut: 0, browTurn: 0.4, upL: 0.2, upR: 0.2, outL: 0.9 * g, outR: 0.9 * g, inL: 0.5, inR: 0.5, blush: 1, warm: 1 - g, hatUp: 0.3 * (1 - g), cape: 0.9 } : { front: -0.15 + 0.45 * g, strideR: 0.75 * g, footR: 0.28, upL: 0.7, upR: 0.4, outR: -0.4, open: 0.25, browTurn: 0.35, cape: 0.7, jelly: 0.03 }); break; }
    case "grab": Object.assign(o, { front: 0.30, upL: 0.3, outL: 1.05, upR: 0.3, outR: 1.05, inL: 0.2, inR: 0.2, gy: -0.6, cape: 0.5 }); break;
    case "carry": case "catchAndSlam": { Object.assign(o, { upL: 1, outL: 0, upR: 1, outR: 0, gy: 0.8, browUp: 0.08, open: 0.25, tall: 0.94 + 0.02 * odd, hatTilt: 0, hatUp: -0.1 }); if (m.speed > 0.5) { const s = sin(steps * 2.6); Object.assign(o, { side: 0.12 * s, footL: 0.3 * Math.max(0, -s), footR: 0.3 * Math.max(0, s), cape: 0.6 }); } break; }
    case "spin": Object.assign(o, { front: -0.2, upL: 0.4, outL: 1.05, upR: 0.4, outR: 1.05, eyes: 1.1, open: 0.4, cape: 1.3, strideL: 0.25 }); break;
    case "toss": Object.assign(o, { front: 0.30, upL: 0.7, outL: 0.6, upR: 0.7, outR: 0.6, open: 0.45, cape: 0.8 }); break;
    case "swapIn": Object.assign(o, { tall: 1.1, wide: 0.95, upL: 0.95, upR: 0.95, open: 0.4, shut: 1, happy: 1, cape: 1, hatUp: 0.3 }); break;
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); Object.assign(o, { tall: 0.9 + 0.2 * h, wide: 1.06 - 0.1 * h, upL: 0.9 + 0.08 * odd, upR: 0.9 - 0.08 * odd, open: 0.35, shut: 1, happy: 1, hatUp: 0.22 * h, footL: 0.12 * h, footR: 0.12 * h, cape: 0.4 * h, blush: 1, jelly: 0.03 }); break; }
    case "squashed": Object.assign(o, { tall: 0.7, wide: 1.18, dizzy: 1, open: 0.12, smile: -0.4, upL: 0.35, upR: 0.35, browTurn: -0.5, hatTilt: 0.35 }); break;
    // He plays for the bad guys: arms up, and a brow that does not suit him.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; Object.assign(o, { front: 0.12, upL: wind ? 0.9 : 0.55, upR: wind ? 0.9 : 0.62, outL: 0.5, outR: 0.5, shut: 0.3, browTurn: 0.7, eyes: 0.95, open: 0.16, smile: 1, side: 0.06 * odd, blush: 0.2 }); break; }
    case "carried": case "flying": Object.assign(o, { dizzy: 1, open: 0.4, smile: 0, upL: 0.85 + 0.1 * odd, upR: 0.75 - 0.1 * odd, footL: 0.15 * odd, footR: -0.15 * odd, cape: 0.6 }); break;
    case "sorry": Object.assign(o, { front: 0.12, tall: 0.92, browTurn: -0.7, browUp: 0.05, eyes: 1.12, gy: -0.6, open: 0, smile: -0.5, mouth: 0.7, inL: 1, inR: 1, outL: 0.7, outR: 0.7, upL: 0.05, upR: 0.05, blush: 1 }); break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) Object.assign(o, { browTurn: -0.6, browUp: 0.05, smile: Math.min(o.smile, -0.2) });
  return o;
}

function createPart(): HeroPart {
  const root = new Group(), own = baoUniforms(), rig = createRig(own), now: Pose = { ...CALM }, place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), v = new Vector3(), one = new Vector3(), tip: number[] = [0, 0, 0], still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); root.name = "bao hero";
  let body: Mesh | null = null, cloud: Cloud | null = null, act = "", steps = 0, turned = 0;
  return {
    root,
    async prepare(tier: Tier) { act = ""; turned = 0; if (body) return; body = new Mesh(buildBao(tier === "low" ? 0.45 : 0.75, true), baoSkin(own)); body.frustumCulled = false; body.name = "bao hero"; cloud = createCloud(tier === "low"); root.add(body, cloud.mesh); cloud.show({ id: 0, by: 0, kind: "bao", act: "puff", pos: [0, -40, 0], vel: [0, 0, 0], heading: 0, r: 1, t: 0, dur: 1 }, 0); },
    frame(m, shots, state, _dt, time) {
      if (!body || !cloud) return; body.visible = m !== null; if (!m) { act = ""; cloud.show(undefined, time); return; } cloud.show(shots[0], time); const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; steps += (m.speed / (SIZE * 2.6)) * _dt;
      // Of the pose of the cast he takes only size and lift, and little of its stretching: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); const mean = Math.cbrt(b[0] * b[5] * b[10]); if (mean > 0.01) for (const i of [0, 5, 10]) b[i] = mean * (b[i] / mean) ** 0.35; b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE));
      turned = clamp(turned + (m.masked ? _dt : -_dt) / 0.4);
      if (m.fresh || fresh) {
        const goal = want(m, steps), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse.copy(place).invert()); if (v.z > 0) goal.gx = clamp(v.x / v.z, -1, 1); }
        const k = first || (fresh && SNAP.has(act)) ? 1 : 0.55; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = n === "dizzy" || n === "shut" || n === "happy" ? goal[n] : now[n] + (goal[n] - now[n]) * k;
      }
      rig.pose(place, now, m.tick / 12, turned); const bones = own.uBone.value; if (m.cracked) bones[BONE.crack].copy(bones[BONE.cape]); else rig.set(place, BONE.crack, 0, 0, 0, 0, 0, 0, 0.001);
      const q = REST[BONE.mask]; bent(q[0], q[1], q[2], own, tip); rig.set(place, BONE.mask, tip[0], tip[1], tip[2], now.front * 0.6, 0, -now.side * 0.6, turned > 0.02 ? (0.7 + 0.3 * turned) * now.wide : 0.001);
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.15 : 2.45) * SIZE; m.hand[2] = spins ? 1.15 * SIZE : 0; }
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); cloud?.dispose(); root.clear(); body = null; cloud = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#fbeedd", second: "#e0ab5e", third: "#f5b8a8", trim: "#ffd34d", cape: "#1f8fe0", white: "#ffffff" };
export const hero: HeroFile = {
  id: "bao", body: { tall: 1.45, top: 1.4, thick: 0.44, wide: 0.66, stride: 0.6, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a60", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
