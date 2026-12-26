/**
 * King Plop as a hero: small, shiny, washed, with a blue cape, a beard of foam and his plunger. He is drawn by the shape and the material of the boss (bosses/plop), so nothing is downloaded.
 * His power: he pushes the plunger over the floor, and a slide of soap runs out from it. Whoever stands on it slips. Two draw calls while it lies there, else one.
 */
import { Group, Matrix4, Mesh, Vector3 } from "three";
import type { Tier } from "../../contract.ts";
import { CALM, createRig, type Pose } from "../bosses/plop/rig.ts";
import { BONE, buildPlop } from "../bosses/plop/shape.ts";
import { bent, plopSkin, plopUniforms } from "../bosses/plop/skin.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { createSlide, type Slide } from "./plop/slide.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.56, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** These begin at once, without a soft way into them. */
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]);
/** Here the pose of the cast turns the whole body. */
const WHOLE = new Set(["squashed", "carried", "flying"]);

function want(m: Moment, steps: number): Pose {
  const beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, breath = sin(beat * 0.2), o: Pose = { ...CALM, tall: 1 + 0.02 * breath, wide: 1 - 0.014 * breath, beard: 0.8, lid: 0.16, slant: 0, smile: 0.9, open: 0.14, pupil: 0.5, wand: m.carries ? 0 : 1, crownTilt: 0.1 }; if (beat % 43 < 2) o.lid = 1;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 2), a = steps * 2.6, s = sin(a), v = Math.max(0.1, m.speed), sx = m.aside / v, sz = m.ahead / v; Object.assign(o, { front: (0.24 * sz + 0.02 * odd) * go, side: 0.17 * s * go + 0.12 * sx * go, twist: 0.16 * Math.cos(a) * go, tall: 1 + 0.05 * Math.cos(a * 2) * go, footL: 0.34 * Math.max(0, -s) * go, footR: 0.34 * Math.max(0, s) * go, strideL: 0.36 * Math.cos(a) * go * sz, strideR: -0.36 * Math.cos(a) * go * sz, upL: 0.32 + 0.16 * s, outL: 0.5 * s * go, upR: 0.6 + 0.08 * s, outR: 0.4, wandFront: 0.35 * go, cape: 0.95 * go, open: 0.3, jelly: 0.03 }); break; }
    // With a ball he swings the plunger like a bat. With his power he pushes it before him.
    case "kick": { const g = soft(t / 0.2); Object.assign(o, m.shot ? { front: 0.42 - 0.16 * g, upR: 0.3, outR: 1.05, longR: 1.2, wandFront: 1.75, upL: 0.3, outL: 0.9, tall: 0.88, wide: 1.06, open: 0.7, smile: 0.9, lid: 0.05, slant: 0.3, browTurn: 0.3, cape: 1.1, strideL: 0.4, strideR: -0.3 } : { twist: -0.7 + 1.3 * g, upR: 0.35, outR: 0.9, wandFront: 1.1, wandSide: -1 + 2 * g, upL: 0.5, front: 0.14, open: 0.4, lid: 0.1, slant: 0.3, browTurn: 0.3, cape: 0.7 }); break; }
    case "grab": Object.assign(o, { front: 0.34, upL: 0.42, outL: 1.1, upR: 0.42, outR: 1.1, longL: 1.25, longR: 1.25, wand: 0, pupil: 0.42, gy: -0.4, cape: 0.5 }); break;
    case "carry": case "catchAndSlam": { Object.assign(o, { upL: 0.98, outL: 0, upR: 0.98, outR: 0, longL: 1.95 + 0.04 * odd, longR: 1.95 - 0.04 * odd, wand: 0, gy: 0.4, browUp: 0.08, open: 0.35 }); if (m.speed > 0.5) { const s = sin(steps * 2.6); Object.assign(o, { side: 0.12 * s, footL: 0.3 * Math.max(0, -s), footR: 0.3 * Math.max(0, s), cape: 0.6 }); } break; }
    case "spin": Object.assign(o, { front: -0.2, upL: 0.55, outL: 1.25, upR: 0.55, outR: 1.25, longL: 1.3, longR: 1.3, wand: 0, lid: 0, pupil: 0.4, open: 0.7, cape: 1.4, strideL: 0.3 }); break;
    case "toss": Object.assign(o, { front: 0.32, upL: 0.72, outL: 0.8, upR: 0.72, outR: 0.8, longL: 1.4, longR: 1.4, wand: 0, open: 0.85, lid: 0, cape: 0.8 }); break;
    case "swapIn": Object.assign(o, { tall: 1.08, upL: 0.95, upR: 1, outR: 0.1, open: 0.7, smile: 1, lid: 0, browUp: 0.1, cape: 1, footL: 0.1 }); break;
    case "cheer": { const h = Math.abs(sin(beat * 0.9)); Object.assign(o, { tall: 0.92 + 0.18 * h, wide: 1.05 - 0.09 * h, upL: 0.9 + 0.08 * odd, upR: 1, outL: 0, outR: 0.1, open: 0.55, smile: 1, lid: 0.1, low: 0.62, crownUp: 0.14 * h, footL: 0.12 * h, footR: 0.12 * h, cape: 0.4 * h, jelly: 0.03 }); break; }
    case "squashed": Object.assign(o, { tall: 0.8, wide: 1.12, dizzy: 1, lid: 0.05, open: 0.3, smile: -0.4, upL: 0.4, upR: 0.4, wandSide: 1.2, browTurn: -0.4 }); break;
    // He plays for the bad guys: claws up, and he grins.
    case "turned": { const wind = m.unit.dur > 0 && t < m.unit.dur; Object.assign(o, { front: 0.16, upL: wind ? 0.9 : 0.62, upR: wind ? 0.95 : 0.7, outL: 0.6, outR: 0.6, lid: 0.36, slant: 0.7, browTurn: 0.5, pupil: 0.36, open: 0.3, smile: 0.9, mouth: 0.9, side: 0.06 * odd, wandSide: 0.3 * odd }); break; }
    case "carried": case "flying": Object.assign(o, { dizzy: 1, lid: 0, open: 0.6, smile: 0, upL: 0.9 + 0.1 * odd, upR: 0.8 - 0.1 * odd, wand: 0, footL: 0.15 * odd, footR: -0.15 * odd, cape: 0.6 }); break;
    case "sorry": Object.assign(o, { front: 0.14, tall: 0.92, lid: 0.08, slant: -0.6, browTurn: -0.55, browUp: 0.04, pupil: 0.62, gy: 0.35, open: 0.02, smile: -0.5, mouth: 0.4, upL: 0.3, outL: 0.9, upR: 0.3, outR: 0.9, wand: 0 }); break;
  }
  if (m.cracked && !m.masked && !["squashed", "kick"].includes(m.act)) Object.assign(o, { browTurn: -0.4, browUp: 0.06, smile: Math.min(o.smile, 0), mouth: o.mouth * 0.8 });
  return o;
}

function createPart(): HeroPart {
  const root = new Group(), own = plopUniforms(), rig = createRig(own), now: Pose = { ...CALM }, place = new Matrix4(), inverse = new Matrix4(), m4 = new Matrix4(), v = new Vector3(), one = new Vector3(), tip: number[] = [0, 0, 0], still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); root.name = "plop hero";
  let body: Mesh | null = null, slide: Slide | null = null, act = "", steps = 0, turned = 0;
  return {
    root,
    async prepare(tier: Tier) { act = ""; turned = 0; if (body) return; body = new Mesh(buildPlop(tier === "low" ? 0.36 : 0.6, true), plopSkin(own)); body.frustumCulled = false; body.name = "plop hero"; slide = createSlide(tier === "low"); root.add(body, slide.mesh); slide.show({ id: 0, by: 0, kind: "plop", act: "slide", pos: [0, -40, 0], vel: [0, 0, 0], heading: 0, r: 1, t: 0, dur: 1 }, 0); },
    frame(m, shots, state, _dt, time) {
      if (!body || !slide) return; body.visible = m !== null; if (!m) { act = ""; slide.show(undefined, time); return; } slide.show(shots[0], time); const fresh = m.act !== act, first = act === "", r = m.place, cast = m.bone("body"); act = m.act; steps += (m.speed / (SIZE * 2.6)) * _dt;
      // Of the pose of the cast he takes only size and lift: he leans by himself. A fall is taken as it is.
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(m4.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE));
      turned = clamp(turned + (m.masked ? _dt : -_dt) / 0.4);
      if (m.fresh || fresh) {
        const goal = want(m, steps), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse.copy(place).invert()); if (v.z > 0) goal.gx = clamp(v.x / v.z, -0.8, 0.8); }
        const k = first || (fresh && SNAP.has(act)) ? 1 : 0.55; for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = n === "dizzy" || n === "wand" ? goal[n] : now[n] + (goal[n] - now[n]) * k;
      }
      rig.pose(place, now, m.tick / 12, 1 - 2 * turned); const bones = own.uBone.value; if (m.cracked) bones[BONE.plug1].copy(bones[BONE.cape]); else rig.set(place, BONE.plug1, 0, 0, 0, 0, 0, 0, 0.001);
      bent(0, 1.74, 0, own, tip); rig.set(place, BONE.plug2, tip[0], tip[1], tip[2], now.front * 0.5, now.twist * 0.62, -now.side * 0.5, turned > 0.02 ? 0.6 + 0.4 * turned : 0.001);
      if (m.carries) { const spins = act === "spin"; m.hand[0] = 0; m.hand[1] = (spins ? 1.35 : 2.62) * SIZE; m.hand[2] = spins ? 0.95 * SIZE : 0; }
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); slide?.dispose(); root.clear(); body = null; slide = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#a8622e", second: "#5a2c14", third: "#d79a5c", trim: "#ffd34d", cape: "#1f8fe0", white: "#ffffff" };
export const hero: HeroFile = {
  id: "plop", body: { tall: 1.5, top: 1.48, thick: 0.42, wide: 0.62, stride: 0.6, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a60", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
