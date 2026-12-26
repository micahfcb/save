/**
 * The Robo Spider as a hero: small, on the same eight blue boots, with the cape of the team and its gold star over his back, and his key still turns. He is drawn by the shapes and the shader of the boss (bosses/spider), so nothing is downloaded.
 * His power: he turns around once and a net flies out of his back, takes up to three along and falls over them. Two draw calls, one of them only while the net is there.
 */
import { Group, Matrix4, Mesh, Vector3 } from "three";
import type { GameState, PowerShot, Tier } from "../../contract.ts";
import { createNet } from "../bosses/spider/net.ts";
import { plastic, spiderUniforms } from "../bosses/spider/plastic.ts";
import { CALM, createRig, toward, type Hand, type Pose } from "../bosses/spider/rig.ts";
import { buildSpider } from "../bosses/spider/shape.ts";
import { PAL } from "../cast/moves/index.ts";
import { paint } from "../cast/rig.ts";
import type { HeroFile, HeroPart, Moment } from "./types.ts";

/** Meters of one unit of the boss. */
const SIZE = 0.44, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const SNAP = new Set(["kick", "grab", "toss", "squashed", "swapIn", "spin"]), WHOLE = new Set(["squashed", "carried", "flying"]);
/** He flies like everybody, so his boots hang down, close to him. */
const HERO: Pose = { ...CALM, y: 1.32, air: 1, spread: 0.80, curl: 0.10, paddle: 0.14, smile: 0.42, lid: 0.9, slant: 0.02, pupil: 0.46, shine: 1.1 };
const FRONT: [Hand, Hand] = [{ leg: 0, at: [0.55, 3.1, 0.5], k: 1 }, { leg: 1, at: [-0.55, 3.1, 0.5], k: 1 }], HOLD: [Hand, Hand] = [{ leg: 0, at: [0.5, 1.5, 2.2], k: 1 }, { leg: 1, at: [-0.5, 1.5, 2.2], k: 1 }], WAVE: [Hand, Hand] = [{ leg: 0, at: [1.6, 2.6, 1.2], k: 1 }, { leg: 1, at: [-1.6, 2.6, 1.2], k: 1 }], KICK: [Hand] = [{ leg: 1, at: [-0.3, 0.5, 2.7], k: 1 }];

function want(m: Moment): Pose {
  const o: Pose = { ...HERO }, beat = m.tick, odd = beat % 2 ? 1 : -1, t = m.t; o.y += 0.05 * sin(beat * 0.25); if (beat % 41 < 2) o.lid = 0.05;
  switch (m.act) {
    case "move": { const go = clamp(m.speed / 3); o.lean = 0.24 * go * clamp(m.ahead / Math.max(0.1, m.speed), -1, 1); o.roll = -0.18 * go * (m.aside / Math.max(0.1, m.speed)); o.paddle = 0.14 + 0.8 * go; o.curl = 0.05; o.flap = 0.55 * go; o.open = 0.05; o.smile = 0.5; break; }
    case "kick": o.lean = 0.10; o.paddle = 0.1; o.lid = 0.68; o.slant = 0.30; o.pupil = 0.36; o.open = 0.08; o.flap = 0.8; o.twist = m.shot ? 0 : 0.5 - 0.9 * soft(t / 0.2); break;
    case "grab": o.lean = 0.35; o.gy = -0.5; o.pupil = 0.36; break;
    case "carry": case "catchAndSlam": o.gy = 0.55; o.paddle = m.speed > 0.5 ? 0.8 : 0.2; o.nod = -0.2; o.squash = 0.96; break;
    case "spin": o.lean = -0.2; o.lid = 1; o.pupil = 0.32; o.open = 0.14; o.flap = 1.3; o.paddle = 0.3; break;
    case "toss": o.lean = 0.3; o.lid = 1; o.open = 0.16; o.flap = 0.9; break;
    case "swapIn": o.open = 0.16; o.pop = 0.35; o.lid = 1; o.spread = 1.1; o.flap = 0.9; break;
    case "cheer": o.y += 0.25 * Math.abs(sin(beat * 0.9)); o.open = 0.15; o.smile = 0.55; o.paddle = 0.6; o.lid = 0.98; o.pop = 0.12; break;
    case "squashed": o.swirl = 1; o.spread = 1.25; o.y = 0.9; o.smile = -0.1; o.zig = 0.6; o.pop = 0.2; break;
    case "turned": o.lid = 0.52; o.slant = 0.5; o.pupil = 0.30; o.zig = 1; o.smile = 0.1; o.wide = 0.6; o.lean = 0.16; o.y += 0.04 * odd; break;
    case "carried": case "flying": o.swirl = 1; o.paddle = 1.1; o.open = 0.2; o.pop = 0.3; o.wide = 0.3; o.smile = 0; break;
    case "sorry": o.slant = -0.45; o.pupil = 0.62; o.gy = 0.35; o.smile = -0.25; o.wide = 0.3; o.nod = 0.15; break;
  }
  if (m.cracked && !m.masked && m.act !== "squashed") { o.smile = Math.min(o.smile, 0.02); o.slant = -0.3; o.pupil *= 0.8; } return o;
}

function createPart(): HeroPart {
  const root = new Group(), own = spiderUniforms(), rig = createRig(own), place = new Matrix4(), pose = new Matrix4(), inverse = new Matrix4(), v = new Vector3(), one = new Vector3(), still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); root.name = "spider hero";
  let body: Mesh | null = null, net: ReturnType<typeof createNet> | null = null, act = "", key = 0, spin = 0, first = true;
  return {
    root,
    async prepare(tier: Tier) { act = ""; first = true; rig.reset(); if (body) return; body = new Mesh(buildSpider(tier === "high", true, tier === "low"), plastic(own, 0.85)); body.frustumCulled = false; body.matrixAutoUpdate = false; body.name = "spider hero"; net = createNet(tier !== "low"); root.add(body, net.mesh); },
    frame(m, shots, state, dt, time) {
      if (!body || !net) return; body.visible = m !== null; const s: PowerShot | undefined = shots[0];
      // The first picture of a level shows the net once, tiny, so that it is ready.
      net.mesh.visible = !!s || first; net.uNet.set(0, -9, 0, 0.001); if (s) { const k = clamp(s.t / Math.max(0.01, s.dur)), lies = s.act !== "net"; net.uNet.set(s.pos[0], lies ? 0 : s.pos[1] - 0.55, s.pos[2], Math.max(0.3, s.r)); net.uHow.set(s.heading, lies ? soft(k * 3.5) : 0, lies ? 1 - soft((k - 0.7) / 0.3) : soft(s.t / 0.08), time % 100); }
      if (!m) { act = ""; return; } first = false; const fresh = m.act !== act, begins = act === "", r = m.place, cast = m.bone("body"); if (fresh) rig.jolt(3, -4); act = m.act;
      let b = cast; if (!WHOLE.has(m.act)) { b = still; for (const i of [0, 1, 2]) b[i * 5] = Math.hypot(cast[i], cast[i + 4], cast[i + 8]); b[7] = Math.max(0, cast[7]); }
      // With his power he turns his back to them, once around.
      spin = s && s.act === "net" && s.t < 0.3 ? soft(s.t / 0.3) * Math.PI * 2 : 0; place.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1).multiply(pose.set(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10], b[11], 0, 0, 0, 1)).multiply(pose.makeRotationY(spin)).scale(one.setScalar(SIZE)); body.matrix.copy(place); body.matrixWorldNeedsUpdate = true;
      if (m.fresh || fresh) { const goal = want(m), to = state.units.find((u) => u.id === state.target); if (to && m.unit.id === state.active && !m.masked) { v.fromArray(to.pos).applyMatrix4(inverse.copy(place).invert()); if (v.z > 0) { goal.gx = clamp(v.x / v.z, -0.7, 0.7); goal.look = 0.4 * goal.gx; } } toward(rig.now, goal, begins || (fresh && SNAP.has(act)) ? 1 : 0.5); }
      own.uShine.value.z = clamp(own.uShine.value.z + (m.masked ? dt : -dt) / 0.4); own.uShine.value.w = m.cracked ? 1 : 0; key += dt * (m.act === "kick" ? 14 : 2 + m.speed);
      const hands = m.carries ? (act === "spin" ? HOLD : FRONT) : act === "cheer" || act === "swapIn" || act === "turned" ? WAVE : act === "grab" || act === "toss" ? HOLD : act === "kick" && !s ? KICK : undefined; rig.frame(dt, place, SIZE, time, key, 4, 1, hands);
      if (m.carries) { m.hand[0] = 0; m.hand[1] = (act === "spin" ? 1.7 : 3.35) * SIZE; m.hand[2] = act === "spin" ? 2.3 * SIZE : 0.2 * SIZE; }
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); net?.dispose(); root.clear(); body = null; net = null; },
  };
}

/** Only for bits and flashes of the cast: he is drawn in his own colors. */
const CLAY = { main: "#3f7fe6", second: "#22232f", third: "#a8f25a", trim: "#f6f1e4", cape: "#12a59b", white: "#ffffff" };
export const hero: HeroFile = {
  id: "spider", body: { tall: 1.45, top: 1.42, thick: 0.45, wide: 0.72, stride: 0.8, swing: 0, bob: 0.02, moves: PAL }, colors: paint(CLAY), turned: paint(CLAY, { color: "#5d4a80", amount: 0.66 }),
  load: async () => ({ model: { bones: [{ name: "body", pos: [0, 0, 0], parent: -1 }, { name: "head", pos: [0, 0.75, 0], parent: 0 }, ...(["L", "R"] as const).flatMap((s, n) => { const x = n ? -0.4 : 0.4, at = 2 + n * 3; return [{ name: `arm${s}`, pos: [x, 0.7, 0.05], parent: 0 }, { name: `fore${s}`, pos: [x, 0.5, 0.05], parent: at }, { name: `hand${s}`, pos: [x, 0.35, 0.05], parent: at + 1 }] as { name: string; pos: [number, number, number]; parent: number }[]; })] }, part: createPart() }),
};
