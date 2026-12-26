/**
 * King Stripes as a hero: small, with the cape of the team and its gold star over his back. He is drawn by the shapes and the shader of the boss (bosses/crest), so nothing is downloaded.
 * His power: poof, he is gone, and a whirlwind of feathers runs to three of them and tickles them. Then he is there again. Two draw calls.
 */
import { Group, Matrix4, Mesh, Vector3, type DataTexture } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { crestCloth, crestUniforms } from "../bosses/crest/cloth.ts";
import { Feathers } from "../bosses/crest/feathers.ts";
import { CALM, createRig, toward, type Pose } from "../bosses/crest/rig.ts";
import { buildCrest } from "../bosses/crest/shape.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import { drawWeave } from "../worlds/tapestry/weave.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.40, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]), WHOLE = new Set(["squashed", "carried", "flying"]);
/** He flies like everybody, so his feet hang down. */
const HERO: Pose = { ...CALM, dangle: 1, lid: 0.98, slant: -0.10, pupil: 0.48, brow: 0.7, beak: 0.12, wl: 0.55, wr: 0.55, hand: 0.5, nod: -0.06 };

function want(m: Moment): Pose {
  const o: Pose = { ...HERO }, beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t, flap = sin(beat * 1.4); o.y += 0.04 * sin(beat * 0.25); o.wl += 0.10 * flap; o.wr += 0.10 * flap; if (beat % 41 < 2) o.lid = 0.05;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 3); o.lean = 0.30 * go * clamp(m.ahead / Math.max(0.1, m.speed), -1, 1); o.roll = -0.18 * go * (m.aside / Math.max(0.1, m.speed)); o.nod = -0.06 - 0.2 * go; o.wl = o.wr = 0.55 + go * (0.75 + 0.45 * flap); o.zl = -0.25 * go; o.zr = -0.35 * go; o.flap = 0.6 * go; o.beak = 0.14; break; }
    case "kick": o.lean = -0.16; o.zr = m.shot ? 0.2 : t < 0.08 ? -0.6 : 1.1; o.tr = 0.5; o.lid = 0.68; o.slant = 0.35; o.brow = 0; o.pupil = 0.36; o.wl = 1.5; o.wr = 1.1; o.flap = 0.8; o.beak = 0.2; break;
    case "grab": o.lean = 0.35; o.fl = o.fr = 1.5; o.wl = o.wr = 0.25; o.gy = -0.5; o.pupil = 0.36; break;
    case "carry": case "catchAndSlam": o.wl = 2.75; o.wr = 2.75; o.hand = 0.35; o.crest = 0; o.gy = 0.55; o.nod = -0.05; o.squash = 0.96; break;
    case "spin": o.lean = -0.2; o.fl = o.fr = 1.5; o.wl = o.wr = 0.2; o.lid = 1; o.pupil = 0.32; o.beak = 0.3; o.flap = 1.3; break;
    case "toss": o.lean = 0.35; o.fl = o.fr = 1.9; o.wl = o.wr = 0.3; o.lid = 1; o.beak = 0.35; o.flap = 0.9; break;
    case "swapIn": o.beak = 0.4; o.lid = 1; o.wl = o.wr = 2.2; o.hand = -0.3; o.fan = 1.7; o.wag = 0.8; o.flap = 0.9; break;
    case "cheer": o.y += 0.25 * Math.abs(sin(beat * 0.9)); o.beak = 0.34; o.wl = 2.3 + 0.3 * odd; o.wr = 2.3 - 0.3 * odd; o.fan = 1.5; o.lid = 0.98; o.brow = 1; break;
    case "squashed": o.swirl = 1; o.y = -0.3; o.lid = 1.05; o.beak = 0.3; o.crest = 0.2; o.wl = o.wr = 1.4; break;
    case "turned": o.lid = 0.52; o.slant = 0.5; o.brow = -0.3; o.pupil = 0.30; o.lean = 0.12; o.wl = 1.9 + 0.15 * odd; o.wr = 1.9 - 0.15 * odd; o.hand = -0.5; o.beak = 0.15; o.fan = 1.5; break;
    case "carried": case "flying": o.swirl = 1; o.beak = 0.4; o.wl = 1.2 + 0.4 * odd; o.wr = 1.2 - 0.4 * odd; o.zl = 0.3 * odd; o.zr = -0.3 * odd; break;
    case "sorry": o.slant = -0.5; o.brow = 0.9; o.pupil = 0.62; o.gy = 0.35; o.fl = o.fr = 1.2; o.wl = o.wr = 0.35; o.hand = -0.8; o.nod = 0.2; o.crest = 0.4; break;
  }
  if (m.cracked && !m.masked && m.act !== "squashed") { o.slant = -0.35; o.crest *= 0.6; o.pupil *= 0.8; } return o;
}

function createPart(): HeroPart {
  const root = new Group(), own = crestUniforms(), rig = createRig(own), place = new Matrix4(), pose = new Matrix4(), inverse = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); root.name = "crest hero";
  let body: Mesh | null = null, weave: DataTexture | null = null, feathers: Feathers | null = null, act = "", power = "", next = 0, grown = 1;
  return {
    root,
    async prepare(tier: Tier) { act = power = ""; rig.reset(); if (body) return; weave = drawWeave(4); body = new Mesh(buildCrest(tier === "high", true), crestCloth(own, weave)); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "crest hero"; feathers = new Feathers(26, tier === "low" ? 16 : 24); root.add(body, feathers.mesh); },
    frame(m, shots, state, dt, time) {
      if (!body || !feathers) return; const s: PowerShot | undefined = shots[0], blows = s?.act === "gust"; feathers.frame(dt);
      // Poof: feathers where he was. Then the whirlwind, and poof again.
      if ((s?.act ?? "") !== power) { power = s?.act ?? ""; if (s) { feathers.burst(s.pos[0], 0.8, s.pos[2], blows ? 8 : 12, 3.2, 3.6, 0.24, 1.2); if (!blows) grown = 0; } }
      feathers.wind(s?.pos[0] ?? 0, 0, s?.pos[2] ?? 0, s ? Math.max(0.9, s.r) : 1, blows ? Math.min(1, s.t / 0.10) : 0, time); if (blows && (next -= dt) < 0) { next = 0.05; feathers.throw(s.pos[0], 0.5 + (time * 7) % 1.2, s.pos[2], sin(time * 31) * 2, 2.4, Math.cos(time * 31) * 2, 0.20, 0.9, Math.floor(time * 20) % 4); }
      grown = Math.min(1, grown + dt * 5); body.visible = m !== null && !blows; if (!m) { act = ""; return; }
      const fresh = m.act !== act, begins = act === "", r = m.place, cast = m.bone("body"); if (fresh) rig.jolt(3, -3); act = m.act;
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(pose.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).scale(one.setScalar(SIZE * (grown < 1 ? soft(grown) * (1 + 0.35 * sin(grown * Math.PI)) + 0.02 : 1))); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      if (m.fresh || fresh) { const goal = want(m), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse.copy(place).invert()); if (v.z > 0) { goal.gx = clamp(v.x / v.z, -0.7, 0.7); goal.look = 0.4 * goal.gx; } } toward(rig.now, goal, begins || (fresh && SNAP.has(act)) ? 1 : 0.55); }
      own.uMood.value.x = clamp(own.uMood.value.x + (m.masked ? dt : -dt) / 0.4); own.uMood.value.y = m.cracked ? 1 : 0; rig.frame(dt, place, SIZE, time, 3);
      if (m.carries) { m.hand[0] = 0; m.hand[1] = (act === "spin" ? 1.7 : 3.45) * SIZE; m.hand[2] = act === "spin" ? 1.9 * SIZE : 0; }
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); weave?.dispose(); feathers?.dispose(); root.clear(); body = null; weave = null; feathers = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#2a55cc", second: "#f6edd6", third: "#e8a92e", trim: "#f6edd6", cape: "#12a59b", white: "#ffffff" };
export const hero: HeroFile = {
  id: "crest", body: { tall: 1.45, top: 1.55, thick: 0.42, wide: 0.66, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.95, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.42 : 0.42, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.76, 0.02], parent: 0 }, { name: `fore${s}`, pos: [x, 0.52, 0.02], parent: at }, { name: `hand${s}`, pos: [x, 0.36, 0.02], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
