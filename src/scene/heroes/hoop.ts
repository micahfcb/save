/**
 * Hoopzilla as a hero: small, with a blue cape and a wide smile. He is drawn by the shape and the material of the boss (bosses/hoop), so nothing is downloaded.
 * His power: he throws a blue basketball, and it bounces from head to head. The ball is the one of his court. Two draw calls while it flies, else one.
 */
import { Group, Matrix4, Mesh, Vector3 } from "three";
import type { Tier, V3 } from "../../contract.ts";
import { CALM, createRig, type Pose } from "../bosses/hoop/rig.ts";
import { BONE, EYES, buildHoop } from "../bosses/hoop/shape.ts";
import { hoopSkin, hoopUniforms } from "../bosses/hoop/skin.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { BLUE, createBalls, type Balls } from "../worlds/court/balls.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.31, R = 0.42, sin = Math.sin, cos = Math.cos, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment, steps: number): Pose {
  const beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, breath = sin(beat * 0.2), o: Pose = { ...CALM, hip: 1.36 + 0.03 * breath, neck: 0.3, lid: 0.08, slant: -0.1, smile: 1, open: 0.16, pupil: 0.52, netX: 0.06 * sin(beat * 0.15), lx: 1.45, ly: 1.5, rx: -1.45, ry: 1.5, cape: 0.05 }; if (beat % 43 < 2) o.lid = 1;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), a = steps * 2.6, s = sin(a), c = cos(a), v = Math.max(0.1, m.speed), sx = m.aside / v, sz = m.ahead / v; Object.assign(o, { bow: 0.24 * sz * go, side: -0.12 * sx * go + 0.05 * s * go, twist: 0.16 * c * go, hip: 1.32 + 0.12 * Math.abs(c) * go, fly: 0.7 * Math.max(0, -s) * go, fry: 0.7 * Math.max(0, s) * go, flz: 0.75 * c * go * sz, frz: -0.75 * c * go * sz, flx: 0.5 + 0.4 * c * go * sx, frx: -0.5 - 0.4 * c * go * sx, flt: 0.4 * Math.max(0, -s) * go, frt: 0.4 * Math.max(0, s) * go, lz: 0.3 - 0.9 * c * go, rz: 0.3 + 0.9 * c * go, ly: 1.7, ry: 1.7, netZ: -0.3 * go * sz, cape: 1.0 * go, tail: 0.4 * s, tilt: -0.05 * s * go }); break; }
    // With his power he throws with both hands from over his head. With a football he swings his foot.
    case "kick": { const g = soft(t / 0.16); Object.assign(o, m.shot ? { bow: -0.1 + 0.4 * g, hip: 1.5, lx: 0.6, ly: 3.9 - 1.3 * g, lz: 0.4 + 1.9 * g, rx: -0.6, ry: 3.9 - 1.3 * g, rz: 0.4 + 1.9 * g, open: 0.7, lid: 0.02, slant: 0.2, cape: 0.9, fry: 0.35, frz: -0.7, frt: -0.6 } : { bow: -0.12, twist: 0.3 - 0.4 * g, frz: -0.6 + 2 * g, fry: 0.2 + 0.5 * g, frt: 0.5 * g, lx: 1.7, ly: 2.0, lz: 0.8, rx: -1.7, ry: 2.0, rz: -0.6, open: 0.4, slant: 0.3, browTurn: 0.2, cape: 0.7 }); break; }
    case "grab": Object.assign(o, { bow: 0.35, hip: 1.1, lx: 0.7, ly: 1.4, lz: 2.0, rx: -0.7, ry: 1.4, rz: 2.0, gy: -0.4, cape: 0.5 }); break;
    case "carry": case "catchAndSlam": { Object.assign(o, { lx: 1.15, ly: 5.0 + 0.05 * odd, lz: 0.05, rx: -1.15, ry: 5.0 - 0.05 * odd, rz: 0.05, gy: 0.4, browUp: 0.08, open: 0.35 }); if (m.speed > 0.5) { const a = steps * 2.6, s = sin(a), c = cos(a); Object.assign(o, { side: 0.06 * s, fly: 0.6 * Math.max(0, -s), fry: 0.6 * Math.max(0, s), flz: 0.6 * c, frz: -0.6 * c, cape: 0.6 }); } break; }
    case "spin": Object.assign(o, { bow: -0.25, lx: 0.5, ly: 2.2, lz: 2.0, rx: -0.5, ry: 2.2, rz: 2.0, lid: 0, pupil: 0.42, open: 0.7, cape: 1.3, flz: 0.5, frz: -0.2, netZ: 0.4 }); break;
    case "toss": Object.assign(o, { bow: 0.35, lx: 0.8, ly: 2.7, lz: 1.9, rx: -0.8, ry: 2.7, rz: 1.9, open: 0.85, lid: 0, cape: 0.8 }); break;
    case "swapIn": Object.assign(o, { hip: 1.55, lx: 1.7, ly: 3.6, rx: -1.0, ry: 4.4, open: 0.7, lid: 0, browUp: 0.1, cape: 1, fly: 0.4, flt: 0.5 }); break;
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); Object.assign(o, { hip: 1.2 + 0.35 * h, lx: 1.6, ly: 3.7 + 0.5 * h, rx: -1.6, ry: 3.7 + 0.5 * h, open: 0.6, lid: 0.1, low: 0.62, fly: 0.3 * h, fry: 0.3 * h, cape: 0.4 * h, netZ: 0.2 * h, tilt: 0.08 * odd }); break; }
    case "squashed": Object.assign(o, { hip: 0.75, dizzy: 1, open: 0.3, smile: -0.4, tongue: 0.8, lx: 1.6, ly: 0.8, rx: -1.6, ry: 0.8, flx: 0.9, frx: -0.9, flz: 0.6, frz: 0.6, flt: 0.9, frt: 0.9, browTurn: -0.4 }); break;
    // He plays for the bad guys: claws up, and he grins.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; Object.assign(o, { bow: 0.16, lx: 1.35, ly: wind ? 3.6 : 2.7, lz: 1.0, rx: -1.35, ry: wind ? 3.7 : 2.8, rz: 1.0, lid: 0.32, slant: 0.7, browTurn: 0.5, pupil: 0.36, open: 0.3, side: 0.05 * odd }); break; }
    case "carried": case "flying": Object.assign(o, { dizzy: 1, open: 0.6, smile: 0, lx: 1.6, ly: 3.2 + 0.3 * odd, rx: -1.6, ry: 3.2 - 0.3 * odd, flz: 0.3 * odd, frz: -0.3 * odd, cape: 0.6 }); break;
    case "sorry": Object.assign(o, { bow: 0.12, hip: 1.2, nod: 0.12, lid: 0.12, slant: -0.6, browTurn: -0.5, pupil: 0.62, gy: 0.35, open: 0.02, smile: -0.5, lx: 0.45, ly: 1.7, lz: 1.35, rx: -0.45, ry: 1.7, rz: 1.35 }); break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) Object.assign(o, { browTurn: -0.4, browUp: 0.05, smile: Math.min(o.smile, -0.1) });
  return o;
}

function createPart(): HeroPart {
  const root = new Group(), own = hoopUniforms(), rig = createRig(own), now: Pose = { ...CALM }, place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), v = new Vector3(), one = new Vector3(), at: V3 = [0, 0, 0], still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); root.name = "hoop hero";
  let body: Mesh | null = null, balls: Balls | null = null, act = "", steps = 0, turned = 0;
  return {
    root,
    async prepare(tier: Tier) { act = ""; turned = 0; if (body) return; body = new Mesh(buildHoop(tier === "low" ? 0.36 : 0.6, true), hoopSkin(own)); body.frustumCulled = false; body.name = "hoop hero"; balls = createBalls(1, true); root.add(body, balls.mesh); balls.show(0, [0, -40, 0], 0.01, BLUE); balls.done(); },
    frame(m, shots, state, _dt, time) {
      if (!body || !balls) return; const s = shots[0]; balls.mesh.visible = !!s; if (s) { const k = s.act === "away" ? 1 - soft((s.t / s.dur - 0.7) / 0.3) : 1; at[0] = s.pos[0]; at[1] = s.pos[1] - R * k; at[2] = s.pos[2]; balls.show(0, at, R * k, BLUE, 0.8); balls.done(); }
      body.visible = m !== null; if (!m) { act = ""; return; } const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; steps += (m.speed / (SIZE * 4.6)) * _dt;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE));
      turned = clamp(turned + (m.masked ? _dt : -_dt) / 0.4);
      if (m.fresh || fresh) {
        const goal = want(m, steps), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse.copy(place).invert()); if (v.z > 0) goal.gx = clamp(v.x / v.z, -0.8, 0.8); }
        const k = first || (fresh && SNAP.has(act)) ? 1 : 0.6; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = n === "dizzy" || n === "bulge" ? goal[n] : now[n] + (goal[n] - now[n]) * k;
      }
      rig.pose(place, now, m.tick / 12, turned); const bones = own.uBone.value; if (m.cracked) bones[BONE.crack].copy(bones[BONE.head]); else rig.set(place, BONE.crack, 0, 0, 0, 0, 0, 0, 0.001);
      if (turned > 0.02) { const q = 0.6 + 0.4 * turned; bones[BONE.mask].copy(bones[BONE.head]).multiply(m4.makeScale(q, q, q).setPosition(0, EYES.y * (1 - q), 0)); } else rig.set(place, BONE.mask, 0, 0, 0, 0, 0, 0, 0.001);
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 2.2 : 5.05) * SIZE; m.hand[2] = spins ? 2.0 * SIZE : 0; } void time;
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); balls?.dispose(); root.clear(); body = null; balls = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#fff6e2", second: "#ee4f3a", third: "#6a3fb5", trim: "#ffd34d", cape: "#1f8fe0", white: "#ffffff" };
export const hero: HeroFile = {
  id: "hoop", body: { tall: 1.6, top: 1.58, thick: 0.42, wide: 0.6, stride: 0.6, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a60", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.8, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, up = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: up }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: up + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
