/**
 * The Lava Robot: a wind-up toy of printed tin. He reads the state of the rules and changes nothing.
 * `x.lava` 0 to 1: how full the stove window in his belly is. `x.wound` 0 to 1: how fast the key on his back turns.
 */
import { Group, type ShaderMaterial, type Texture } from "three";
import { STEP, type Boss, type ScenePart, type V3 } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { loadClay } from "../cast/clay.ts";
import { loadModels, type Model } from "../cast/pack.ts";
import { Copies, paint, PART, PosePicture } from "../cast/rig.ts";
import { centre, mix, place, sample, Skeleton, type ReadyClip } from "../cast/skeleton.ts";
import { loadPicture } from "../kit.ts";
import { Bits } from "./word/bits.ts";
import { Lava } from "./robot/lava.ts";
import { MOVES } from "./robot/moves.ts";
import { tinFigure, type TinUniforms } from "./robot/tin.ts";

/** SMALL: his size when he can be carried. TALL: his height at size 1. */
const HELD = 1 / 12, SMALL = 0.44, TALL = 3.95, WORN = [0.66, 0.57, 0.50];
const COLORS = paint({ skin: "#1b8f9c", eye: "#fffaf0", white: "#fdf6e3", dark: "#1b2530", metal: "#b9c0c6", accent: "#d9a441", main: "#ffffff", trim: "#ffffff", second: "#ffffff", third: "#ffffff", shoe: "#ffffff", hair: "#ffffff", mouth: "#ffffff", tongue: "#ffffff", cape: "#ffffff", lining: "#ffffff" });
const PINK = paint(Object.fromEntries(["skin", "eye", "white", "dark", "metal", "accent", "main", "trim", "second", "third", "shoe", "hair", "mouth", "tongue", "cape", "lining"].map((k) => [k, "#ff8fbb"])));
type Files = { model: Model; relief: Texture; print: Texture };
let files: Promise<Files> | undefined;
const load = () => (files ??= Promise.all([loadModels("robot"), loadPicture("models/cast/robot.webp", "mid", false), loadPicture("models/cast/robot-print.webp", "mid", true), loadClay()]).then(([m, relief, print]) => ({ model: m.get("robot")!, relief, print })).catch((e) => { files = undefined; throw e; }));
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), soft = (k: number) => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };

/** Lid 0 open to 1 shut, size of the pupil, brows: centimetres up, and worry (below 0 angry). */
type Look = { lid: number; pupil: number; brow: number; worry: number; hit?: boolean; swirl?: boolean; x?: number; y?: number };
const LOOKS: Record<string, Look> = {
  still: { lid: 0.16, pupil: 0.46, brow: 0, worry: -12 }, stroll: { lid: 0.12, pupil: 0.46, brow: 1, worry: -12 }, load: { lid: 0.30, pupil: 0.30, brow: -4, worry: -20, y: -0.55 }, shoot: { lid: -0.08, pupil: 0.24, brow: 10, worry: 8, hit: true }, dizzy: { lid: 0, pupil: 0.5, brow: 7, worry: 20, hit: true, swirl: true },
  hurt: { lid: 0.92, pupil: 0.3, brow: 6, worry: 24, hit: true }, fall: { lid: -0.08, pupil: 0.22, brow: 12, worry: 20, hit: true }, lying: { lid: 0, pupil: 0.34, brow: 8, worry: 24, y: 0.35 }, getup: { lid: 0.2, pupil: 0.36, brow: -2, worry: -16, hit: true },
  carried: { lid: -0.06, pupil: 0.26, brow: 9, worry: 24, hit: true }, flying: { lid: -0.08, pupil: 0.2, brow: 12, worry: 24, hit: true }, jailed: { lid: 0.3, pupil: 0.56, brow: 3, worry: 24, y: -0.1 }, won: { lid: 0.02, pupil: 0.58, brow: 8, worry: 14, y: -0.1 }, sorry: { lid: 0.12, pupil: 0.64, brow: 6, worry: 28, y: 0.3 },
};
/** The spring runs empty or he is held: how fast the key turns, in steps of 15 degrees. */
const KEY: Record<string, number> = { still: 0, load: 2.7, dizzy: 0, hurt: -3, fall: 2, lying: 2, carried: 3, flying: 4, jailed: 0, won: 0, sorry: 0 };
/** His place in jail: how far behind the front, how far aside, how high, and how much larger. */
const IN = [1.22, 1.1, 0.62, 1.4];
export const robotStats = { triangles: 0, calls: 0 };

export function createRobot(): ScenePart {
  const root = new Group(); root.name = "robot"; const m = new Float32Array(12), at = new Float32Array(12);
  let rig: { picture: PosePicture; body: Copies; skeleton: Skeleton; clips: Record<string, ReadyClip & { share: boolean }>; cur: Float32Array; old: Float32Array; goal: Float32Array; material: ShaderMaterial; u: TinUniforms; lava: Lava; bits: Bits } | undefined;
  let last = 0, act = "", clock = 0, tick = -1, blink = 2, key = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, yaw = 0, spun = 0, hang = 0, won = false, liftedYaw = 0; const lifted: V3 = [0, 0, 0]; let jail: { pos: V3; turn: number; d: number } | undefined;

  const nameOf = (b: Boss) => (b.act === "jailed" && won ? "won" : LOOKS[b.act] ? b.act : "still");
  function draw(b: Boss, hero: V3 | null, time: number): void {
    const r = rig!, name = nameOf(b), c = r.clips[name], f = LOOKS[name], p = r.goal, s = r.skeleton, k = clamp(b.t / Math.max(b.dur, 0.01), 0, 1);
    sample(c, c.share ? k : c.loop ? clock : b.t, p); mix(r.old, p, f.hit ? 1 : soft((clock + 0.04) / 0.16), r.cur); p.set(r.cur); const beat = Math.floor(time * 12);
    for (const n of ["browL", "browR"]) { const i = s.slot(n); p[i] += f.brow; p[i + 1] += f.worry; }
    const run = (b.x.wound ?? 1) * (KEY[name] ?? 1);
    // While it stands still the key leans, so that one loop looks over his shoulder.
    if (run) key = (key + run * 15 + 360) % 360; else { const rest = Math.round((key - 38) / 180) * 180 + 38; key += (rest - key) * 0.4; } p[s.slot("key", 2)] = key + (run || f.swirl ? 0 : Math.sin(beat * 0.5) * 4);
    // A full stove shakes the whole toy, and the lid of the volcano jumps.
    if (name === "load" && k > 0.3) { const a = beat % 2 ? 1 : -1, q = (k - 0.3) / 0.7; p[s.slot("chest", 2)] += a * 2.5 * q; p[s.slot("head", 2)] -= a * 3 * q; p[s.slot("hat", 4)] += (beat % 3 ? 0.03 : 0.13) * q; p[s.slot("hat", 2)] += a * 5 * q; }
    p[s.slot("wick")] = Math.sin(beat * 0.9) * 12; let lx = f.x ?? 0, ly = f.y ?? -0.35; if (hero && !f.swirl && f.y === undefined) lx = clamp(turn(Math.atan2(hero[0] - x, hero[2] - z) - yaw) / 0.9, -1, 1);
    s.solve(p, r.picture.data, r.picture.bones(0)); r.picture.face(0, lx * 0.34, ly, blink < 0 && !f.swirl ? 1 : f.lid, f.worry < 0 ? 0.26 : -0.12, f.pupil, f.swirl ? 1 : 0, 1 | (b.stage > 1 ? 1 << PART.lookA : 0) | (b.stage > 2 ? 1 << PART.lookB : 0));
    const lava = b.x.lava ?? (name === "load" ? 0.25 + 0.75 * soft(k * 1.3) : name === "shoot" ? 1 - 0.8 * soft(b.t / 0.4) : name === "dizzy" || name === "jailed" || name === "won" || name === "sorry" ? 0.12 : 0.45); r.u.uLava.value = lava; r.u.uHeat.value = name === "load" ? k * 0.9 : name === "shoot" ? 0.9 * Math.exp(-b.t * 3) : 0; r.picture.extra(0, (b.x.glue ?? 0) > 0 ? 1.0 : 0, 0, 0); r.u.uWorn.value = WORN[clamp(b.stage, 1, 3) - 1];
  }

  return {
    root,
    async prepare(_setup, world, tier) {
      const { model, relief, print } = await load(), low = tier === "low", bits = new Bits(low ? 14 : 28, ["#c4cad0", "#1b8f9c", "#d63e2b", "#d9a441"], true, 0.8), picture = new PosePicture(1), u: TinUniforms = { uPrint: { value: print }, uWorn: { value: WORN[0] }, uLava: { value: 0.5 }, uHeat: { value: 0 } }; print.anisotropy = low ? 1 : 4;
      picture.colors(0, COLORS); picture.colors(0, PINK, true); picture.extra(0, 0, 0, 0); picture.face(0, 0, 0, 0, 0, 0.5, 0, 1);
      const material = tinFigure(picture.texture, relief, u), body = new Copies(low ? model.far : model.near, material, 1), skeleton = new Skeleton(model), lava = new Lava(low ? 8 : 14, low ? 1 : 3, u.uHeat); root.add(body.mesh, lava.mesh, bits.mesh); jail = world.jail; hang = 0;
      rig = { picture, body, skeleton, clips: Object.fromEntries(Object.entries(MOVES).map(([k, c]) => [k, { ...skeleton.clip(c), share: c.share ?? false }])), cur: skeleton.neutral(), old: skeleton.neutral(), goal: skeleton.neutral(), material, u, lava, bits };
      m.set([0.001, 0, 0, 0, 0, 0.001, 0, -9, 0, 0, 0.001, 0]); body.clear(); body.add(0, m); body.done(); act = "";
    },
    frame(dt, state, events, alpha, time) {
      if (!rig) return; const r = rig, b = state.boss; r.body.clear(); if (!b) { r.body.done(); act = ""; last = state.time; r.bits.frame(dt); return; } if (won !== (state.phase === "won")) { won = !won; tick = -1; }
      const steps = Math.round((state.time - last) / STEP), back = 1 - alpha; last = state.time; clock += dt; blink -= dt; if (blink < -0.13) blink = 1.8 + ((time * 7.3) % 1) * 3;
      if (!act) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; r.cur.set(r.skeleton.neutral()); } if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 1) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (b.act !== act) { if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; clock = 0; tick = -1; r.old.set(r.cur); } if (b.act === "flying") spun += 12 * dt; else { spun = 0; yaw += turn(Math.PI - (b.act === "jailed" ? jail!.turn : b.heading) - yaw) * (1 - Math.exp(-10 * dt)); }
      let hero: V3 | null = null; for (const u of state.units) if (u.id === state.active) hero = u.pos;
      const now = Math.floor(clock / HELD + 1e-4); if (now !== tick) { tick = now; draw(b, hero, time); r.picture.texture.needsUpdate = true; }
      for (const e of events) { if (e.type === "ballHit" && e.unit === -1) r.bits.burst(1, e.pos[0], 1.4, e.pos[2], 5, 3, 4, 0.09, 1, 4); if (e.type === "boss" && e.what === "hurt") r.bits.burst(1, e.pos[0], 1.8, e.pos[2], r.lava.most < 10 ? 9 : 16, 4, 6, 0.13, 1.4, 4); }
      const p = r.goal, w = r.skeleton.whole, k = SMALL + (1 - SMALL) * clamp((b.size - 0.3) / 0.7, 0, 1.2), sx = k * p[w], sy = k * p[w + 1], sz = k * p[w + 2], px = x - dx * back, py = y - dy * back, pz = z - dz * back, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(m, holder, state, lifted, liftedYaw, TALL * k, 1.5 * k, k, time);
      else if (b.act === "flying") { place(m, px, py, pz, yaw + spun, Math.PI / 2 - 0.3, 0, sx, sy, sz); centre(m, TALL / 2); }
      else {
        // In jail he stands on the bench behind the door, close to the bars and beside the lock, so that his whole face shows.
        hang += ((b.act === "jailed" ? 1 : 0) - hang) * (1 - Math.exp(-7 * dt)); const j = jail!, in_ = j.d / 2 - IN[0], hx = px + (j.pos[0] + Math.sin(j.turn) * in_ - Math.cos(j.turn) * IN[1] - px) * hang, hz = pz + (j.pos[2] - Math.cos(j.turn) * in_ - Math.sin(j.turn) * IN[1] - pz) * hang, g = 1 + (IN[3] - 1) * hang;
        place(m, hx, py + (IN[2] - py) * hang + p[w + 4] * k, hz, yaw, 0, 0, sx * g, sy * g, sz * g);
      }
      r.body.add(0, m); r.body.done();
      // The shot: one large ball with a tail of drops.
      const flying = b.act === "shoot" && b.t < 0.7, sin = Math.sin(yaw), cos = Math.cos(yaw); at[0] = 0; for (let i = 0; i < r.lava.most; i++) { const d = 2.0 + b.t * 13 - i * 0.30, e = i === 0 ? 0.46 : 0.30 * Math.exp(-i * 0.16) * (0.7 + 0.3 * Math.sin(i * 2.3)); if (!flying || d < 1.3) { r.lava.hide(i); continue; } const o = i ? Math.sin(i * 2.4) * 0.05 * i * 0.6 : 0, h = 1.75 - b.t * 0.6 + (i ? Math.cos(i * 1.9) * 0.07 : 0); r.lava.put(i, x + sin * d + cos * o, h, z + cos * d - sin * o, yaw, e * 0.95, e * 0.92, e * (i ? 1.5 : 1.12)); }
      r.bits.frame(dt); robotStats.calls = 3; robotStats.triangles = r.body.triangles + r.lava.triangles + r.bits.triangles;
    },
    clear() { if (rig) { rig.body.dispose(); rig.lava.dispose(); rig.bits.dispose(); rig.material.dispose(); rig.picture.texture.dispose(); rig = undefined; } root.clear(); act = ""; },
  };
}
