/**
 * The Sock Monster: one giant knitted sock that stands on its cuff. He reads the state of the rules and changes nothing.
 * LOOK ONLY for now: still, hungry, swallow, sick. The rules do not exist yet.
 */
import { Group, type ShaderMaterial, type Texture } from "three";
import { STEP, type Boss, type ScenePart, type V3 } from "../../contract.ts";
import { loadClay } from "../cast/clay.ts";
import { turn } from "../cast/hold.ts";
import { loadModels, type Model } from "../cast/pack.ts";
import { Copies, paint, PART, PosePicture } from "../cast/rig.ts";
import { mix, place, sample, Skeleton, type ReadyClip } from "../cast/skeleton.ts";
import { loadPicture } from "../kit.ts";
import { MOVES } from "./sock/moves.ts";
import { woolFigure, type WoolUniforms } from "./sock/wool.ts";

const HELD = 1 / 12, SLOTS = ["skin", "hair", "main", "trim", "second", "third", "shoe", "white", "dark", "mouth", "tongue", "eye", "metal", "accent", "cape", "lining"];
const COLORS = paint(Object.fromEntries(SLOTS.map((k) => [k, "#ffffff"]))), PINK = paint(Object.fromEntries(SLOTS.map((k) => [k, "#ff8fbb"])));
type Files = { model: Model; relief: Texture; dye: Texture };
let files: Promise<Files> | undefined;
const load = () => (files ??= Promise.all([loadModels("sock"), loadPicture("models/cast/sock.webp", "mid", false), loadPicture("models/cast/sock-dye.webp", "mid", true), loadClay()]).then(([m, relief, dye]) => ({ model: m.get("sock")!, relief, dye })).catch((e) => { files = undefined; throw e; }));
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), soft = (k: number) => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };

/** Lids: 0 open to 1 shut, left and right. Brows: metres up, and worry (below 0 angry). sick: how green. */
type Look = { lids: [number, number]; brow: number; worry: number; sick: number; spin?: boolean };
const LOOKS: Record<string, Look> = { still: { lids: [0.34, 0.26], brow: 0, worry: -10, sick: 0 }, hungry: { lids: [0, 0], brow: 0.07, worry: 6, sick: 0 }, swallow: { lids: [1, 1], brow: 0.05, worry: 14, sick: 0 }, sick: { lids: [0.42, 0.62], brow: 0.02, worry: 26, sick: 1, spin: true } };
export const sockStats = { triangles: 0, calls: 0 };

export function createSock(): ScenePart {
  const root = new Group(); root.name = "sock"; const m = new Float32Array(12);
  let rig: { picture: PosePicture; body: Copies; skeleton: Skeleton; clips: Record<string, ReadyClip>; cur: Float32Array; old: Float32Array; goal: Float32Array; material: ShaderMaterial; u: WoolUniforms } | undefined, last = 0, act = "", clock = 0, tick = -1, blink = 2, green = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, yaw = 0;

  function draw(b: Boss, time: number): void {
    const r = rig!, name = LOOKS[b.act] ? b.act : "still", c = r.clips[name], f = LOOKS[name], p = r.goal, s = r.skeleton, beat = Math.floor(time * 12); sample(c, c.loop ? clock : b.t, p); mix(r.old, p, soft((clock + 0.05) / 0.2), r.cur); p.set(r.cur); green += (f.sick - green) * 0.25;
    for (const i of [0, 1]) {
      const n = i ? "R" : "L", shut = blink < 0 && !f.spin ? 1 : f.lids[i], lid = s.slot(`lid${n}`, 6), brow = s.slot(`brow${n}`); p[lid] = p[lid + 2] = shut ? 1 : 0.001; p[lid + 1] = shut ? 0.1 + 1.84 * shut : 0.001; p[brow] = f.brow * 100 - shut * 6; p[brow + 1] = f.worry;
      // A button has no pupil. When he is dizzy, both of them turn like wheels, one against the other.
      if (f.spin) p[s.slot(`eye${n}`, 2)] += (i ? -1 : 1) * (beat * 30) % 360;
    }
    s.solve(p, r.picture.data, r.picture.bones(0)); r.picture.face(0, 0, 0, 0, 0, 0.5, 0, 1 | (b.stage > 1 ? 1 << PART.lookA : 0)); r.u.uSick.value = green;
    const g = r.u.uGulp.value, t = b.t; g.x = 2.8 - 2.2 * soft((t - 0.1) / 1.15); g.z = 0.46; g.y = name === "swallow" ? 0.34 * soft(t / 0.12) : name === "sick" ? 0.17 + 0.05 * (beat % 3) : 0; if (name === "sick") { g.x = 0.95; g.z = 0.6; }
  }

  return {
    root,
    async prepare(_setup, _world, tier) {
      const { model, relief, dye } = await load(), low = tier === "low", picture = new PosePicture(1), u: WoolUniforms = { uDye: { value: dye }, uSick: { value: 0 }, uGulp: { value: { x: 0, y: 0, z: 0.5 } } }; dye.anisotropy = low ? 1 : 4;
      picture.colors(0, COLORS); picture.colors(0, PINK, true); picture.extra(0, 0, 0, 0); picture.face(0, 0, 0, 0, 0, 0.5, 0, 1); const material = woolFigure(picture.texture, relief, u), body = new Copies(low ? model.far : model.near, material, 1), skeleton = new Skeleton(model); root.add(body.mesh);
      rig = { picture, body, skeleton, clips: Object.fromEntries(Object.entries(MOVES).map(([k, c]) => [k, skeleton.clip(c)])), cur: skeleton.neutral(), old: skeleton.neutral(), goal: skeleton.neutral(), material, u }; m.set([0.001, 0, 0, 0, 0, 0.001, 0, -9, 0, 0, 0.001, 0]); body.clear(); body.add(0, m); body.done(); act = "";
    },
    frame(dt, state, _events, alpha, time) {
      if (!rig) return; const r = rig, b = state.boss; r.body.clear(); if (!b) { r.body.done(); act = ""; last = state.time; return; }
      const steps = Math.round((state.time - last) / STEP), back = 1 - alpha; last = state.time; clock += dt; blink -= dt; if (blink < -0.13) blink = 1.8 + ((time * 7.3) % 1) * 3;
      if (!act) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; r.cur.set(r.skeleton.neutral()); } if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 1) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (b.act !== act) { act = b.act; clock = 0; tick = -1; r.old.set(r.cur); } yaw += turn(Math.PI - b.heading - yaw) * (1 - Math.exp(-8 * dt)); const now = Math.floor(clock / HELD + 1e-4); if (now !== tick) { tick = now; draw(b, time); r.picture.texture.needsUpdate = true; }
      const p = r.goal, w = r.skeleton.whole; place(m, x - dx * back, y - dy * back + p[w + 4], z - dz * back, yaw, 0, 0, p[w], p[w + 1], p[w + 2]); r.body.add(0, m); r.body.done(); sockStats.calls = 1; sockStats.triangles = r.body.triangles;
    },
    clear() { if (rig) { rig.body.dispose(); rig.material.dispose(); rig.picture.texture.dispose(); rig = undefined; } root.clear(); act = ""; },
  };
}
