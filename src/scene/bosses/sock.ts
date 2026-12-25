/**
 * The Sock Monster: one giant knitted sock that lives in five holes. He reads the state of the rules and changes nothing.
 * `x.mouth` 0 to 1: opens for a pepper that flies to him. `x.gulp` 0 to 1: the lump on its way from the mouth to the cuff, below 0 none.
 * `x.ate` 1 the ball, 2 a pepper (the lump glows), 3 sprinkles. `x.sick` 0 to 1: how green. `x.tx`, `x.tz`: where the bite ends.
 * `x.ball` 1: what he spits is the ball, and the ball draws itself. Part `spit` (act "fly"): the ball of yarn in the entrance, later a button.
 * ROUNDS. 2: a zipper around his mouth and red stripes. 3: a thimble as a helmet too, and the wool has changed its places. Part `thread` (out, tight): sock/thread.ts.
 * `x.fake`: when two holes tremble, the ball of yarn lies at the right one. `x.back` 1: he dives from a pepper, 2: he comes back.
 */
import { Group, type ShaderMaterial, type Texture } from "three";
import { STEP, type Boss, type ScenePart, type V3 } from "../../contract.ts";
import { loadClay } from "../cast/clay.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { loadModels, type Model } from "../cast/pack.ts";
import { Copies, paint, PART, PosePicture } from "../cast/rig.ts";
import { centre, mix, place, sample, Skeleton, type ReadyClip } from "../cast/skeleton.ts";
import { loadPicture } from "../kit.ts";
import { Bits } from "./word/bits.ts";
import { MOVES } from "./sock/moves.ts";
import { Thread } from "./sock/thread.ts";
import { Toys, YARN } from "./sock/toys.ts";
import { woolFigure, type WoolUniforms } from "./sock/wool.ts";

/** His lips reach so far in the pose of the bite, and so much farther for each metre that every one of his five joints gives. */
const SHORT = 4.45, GIVES = 4.78;
const HELD = 1 / 12, SLOTS = ["skin", "hair", "main", "trim", "second", "third", "shoe", "white", "dark", "mouth", "tongue", "eye", "metal", "accent", "cape", "lining"];
const COLORS = paint(Object.fromEntries(SLOTS.map((k) => [k, "#ffffff"]))), PINK = paint(Object.fromEntries(SLOTS.map((k) => [k, "#ff8fbb"])));
type Files = { model: Model; relief: Texture };
let files: Promise<Files> | undefined;
const load = () => (files ??= Promise.all([loadModels("sock"), loadPicture("models/cast/sock.webp", "mid", false), loadClay()]).then(([m, relief]) => ({ model: m.get("sock")!, relief })).catch((e) => { files = undefined; throw e; }));
/** His colors in each round. Only the ones of this round are loaded. */
const dyes: Promise<Texture>[] = [], dyeOf = (round: number): Promise<Texture> => (dyes[round] ??= loadPicture(`models/cast/sock-dye${round > 1 ? `-${round}` : ""}.webp`, "mid", true).catch((e) => { delete dyes[round]; throw e; }));
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), soft = (k: number) => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };

/** Lids: 0 open to 1 shut, left and right. Brows: metres up, and worry (below 0 angry). sick: how green. hit: the pose comes at once, without a blend. */
type Look = { lids: [number, number]; brow: number; worry: number; sick?: number; spin?: boolean; hit?: boolean };
const LOOKS: Record<string, Look> = {
  still: { lids: [0.34, 0.26], brow: 0, worry: -10 }, under: { lids: [0.5, 0.5], brow: 0, worry: 0 }, shake: { lids: [0.3, 0.3], brow: 0.04, worry: 0 }, up: { lids: [0, 0], brow: 0.09, worry: 4, hit: true }, look: { lids: [0.1, 0.1], brow: 0.05, worry: -4 }, aim: { lids: [0.42, 0.42], brow: -0.02, worry: -26 },
  bite: { lids: [0.2, 0.2], brow: 0.02, worry: -22 }, hungry: { lids: [0, 0], brow: 0.07, worry: 6 }, down: { lids: [0.1, 0.1], brow: 0.05, worry: 8 }, swallow: { lids: [1, 1], brow: 0.05, worry: 14 }, burp: { lids: [0.1, 0.1], brow: 0.05, worry: 6 }, load: { lids: [0.2, 0.2], brow: 0.03, worry: -20 }, spit: { lids: [1, 1], brow: -0.02, worry: -20, hit: true },
  sick: { lids: [0, 0], brow: 0.10, worry: 24, sick: 1, hit: true }, dizzy: { lids: [0.42, 0.62], brow: 0.02, worry: 26, sick: 1, spin: true }, yum: { lids: [1, 1], brow: 0.08, worry: 10 }, tied: { lids: [0, 0], brow: 0.10, worry: 26, hit: true }, slip: { lids: [0.3, 0.6], brow: 0.03, worry: -6 },
  carried: { lids: [0.1, 0.1], brow: 0.08, worry: 24, sick: 0.35 }, flying: { lids: [0, 0], brow: 0.10, worry: 24, hit: true }, jailed: { lids: [0.36, 0.36], brow: 0.04, worry: 24 }, won: { lids: [0.2, 0.2], brow: 0.07, worry: 12 },
  dive: { lids: [0, 0], brow: 0.12, worry: 26, hit: true }, peek: { lids: [0.4, 0.1], brow: 0.05, worry: 10, hit: true },
  spot: { lids: [0, 0], brow: 0.09, worry: 2 }, sniff: { lids: [0.3, 0.1], brow: 0.05, worry: 2 }, queasy: { lids: [0.3, 0.5], brow: 0.05, worry: 26, sick: 1 }, shudder: { lids: [1, 1], brow: 0.02, worry: 16, hit: true },
};
/** Which pose an act takes when it has none of its own. */
const POSE: Record<string, string> = { slip: "down" };
/** SMALL: his size when he can be carried. TALL: his height at size 1. DEEP: so far under the ground nothing of him shows. PEEK: only the tip of the toe is out. */
const SMALL = 0.42, TALL = 4.3, DEEP = 5.4, PEEK = 4.05;
/** His place in jail: how far behind the front, how far aside, how high, and how much larger. In the picture of the win the camera is low and near, so he is smaller. */
const IN = [1.5, 1.1, 0.1, 1.95], WIN = [1.35, 1.15, 0.12, 1.3];
/** Moves in which the mouth has its own plan. In all others it opens for a pepper. */
const OWN = new Set(["bite", "hungry", "swallow", "burp", "load", "spit", "sick", "dizzy", "yum", "tied", "carried", "flying", "jailed", "won", "slip", "sniff", "queasy", "shudder"]);
/** When the scraps of wool fly, in seconds or as a share of the act. */
const POP: Record<string, number> = { up: 0.1, bite: 0.2, down: 0.36, dive: 0.24, peek: 0.12, spit: 0.02, burp: 0.34, sick: 0.66, slip: 0.3, shudder: 0.1 };
const WOOL = ["#e2a42c", "#4152ad", "#f7ecd4", "#f2a0a4", "#d8404a"];
export const sockStats = { triangles: 0, calls: 0 };

export function createSock(): ScenePart {
  const root = new Group(); root.name = "sock"; const m = new Float32Array(12);
  let rig: { picture: PosePicture; body: Copies; skeleton: Skeleton; clips: Record<string, ReadyClip & { share: boolean }>; cur: Float32Array; old: Float32Array; goal: Float32Array; material: ShaderMaterial; u: WoolUniforms; bits: Bits; toys: Toys; thread: Thread | null; low: boolean } | undefined;
  let last = 0, act = "", /** The move that is drawn, and its seconds. */ name = "still", moving = 0, popped = false, tick = -1, blink = 2, green = 0, candy = 0, warm = 0, long = 0, wide = 0, bump = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, yaw = 0, spun = 0, hang = 0, won = false, ate = false, licked = false, thrown = false, liftedYaw = 0, round = 1;
  const lifted: V3 = [0, 0, 0]; let jail: { pos: V3; turn: number; d: number } | undefined, peppers: V3[] = []; /** The pepper that he licks in the entrance. */ let lure: V3 = [0, 0, 0];

  const fly = (b: Boss) => b.parts?.find((p) => p.id === "spit" && p.act === "fly");
  /** The entrance follows what the yarn and the pepper do, not a clock: he sees the yarn, swallows it, is happy, licks the pepper, turns green and shakes himself. */
  function entrance(b: Boss): string {
    if ((b.x.gulp ?? -1) >= 0) { ate = true; return "swallow"; } if (!ate) return fly(b) ? "spot" : "still";
    if ((b.x.sick ?? 0) > 0.5) { licked = true; return "queasy"; } if (name === "queasy") return "shudder"; if (name === "shudder") return moving < 0.8 ? "shudder" : "still";
    if (name === "sniff") { licked = true; return moving < 1.9 ? "sniff" : "still"; } return !licked && name === "still" && moving > 0.45 ? "sniff" : "still";
  }
  const nameOf = (b: Boss): string => (b.act === "rise" ? (b.t < b.dur * 0.55 ? "shake" : "up") : b.act === "show" ? entrance(b) : b.act === "jailed" && won ? "won" : b.act === "down" && b.x.back === 1 ? "dive" : b.act === "up" && b.x.back === 2 ? "peek" : LOOKS[b.act] ? b.act : "still");
  /** Seconds and share of the move that is drawn now. */
  function clock(b: Boss): [number, number] { if (b.act === "rise" && name === "up") { const t = b.t - b.dur * 0.55, d = b.dur * 0.45; return [t, clamp(t / d, 0, 1)]; } if (b.act === "show") return [moving, name === "swallow" ? clamp(b.x.gulp ?? 0, 0, 1) : clamp(moving, 0, 1)]; return [b.t, clamp(b.t / Math.max(b.dur, 0.01), 0, 1)]; }
  /** How high his cuff is over the ground. Under the ground the bottom of the hole hides him. */
  function height(k: number, time: number, two: boolean): number {
    // When two holes tremble, he does not show himself before the end. The ball of yarn tells where he is.
    if (name === "under") return -DEEP; if (name === "shake" && two) return -DEEP + (DEEP - PEEK) * soft((k - 0.7) / 0.25); if (name === "shake") return -DEEP + (DEEP - PEEK) * soft(k * 3) + 0.10 * Math.abs(Math.sin(time * 13));
    if (name === "up") return k < 0.45 ? -PEEK + (PEEK + 0.55) * (1 - (1 - k / 0.45) ** 2) : 0.55 * (1 - soft((k - 0.45) / 0.22));
    if (name === "peek") return -DEEP + DEEP * soft(k / 0.62); if (name === "dive") return k < 0.2 ? 0.3 * soft(k / 0.1) : 0.3 - (DEEP + 0.3) * ((k - 0.2) / 0.8) ** 2;
    if (name === "down") return k < 0.3 ? 0.35 * soft(k / 0.3) : 0.35 - (DEEP + 0.35) * ((k - 0.3) / 0.7) ** 2; if (name === "slip") return -DEEP * clamp(k / 0.75, 0, 1) ** 2; return 0;
  }
  function draw(b: Boss, time: number): void {
    const r = rig!, c = r.clips[POSE[name] ?? name], f = LOOKS[name], p = r.goal, s = r.skeleton, beat = Math.floor(time * 12), odd = beat % 2 ? 1 : -1, [t, k] = clock(b);
    sample(c, c.share ? k : c.loop ? moving : t, p); mix(r.old, p, f.hit ? 1 : soft((moving + 0.05) / (name === "bite" ? 0.1 : 0.2)), r.cur); p.set(r.cur); green += ((b.act === "rise" ? 0 : (b.x.sick ?? f.sick ?? 0)) - green) * 0.3;
    // A pepper is on its way to him: whatever he does, the mouth opens for it.
    wide += ((OWN.has(name) ? 0 : (b.x.mouth ?? 0)) - wide) * 0.6; if (wide > 0.03) { const j = s.slot("jaw"), n = s.slot("snout"), q = s.slot("tongue1", 6); p[j] = Math.max(p[j], -20 + 54 * wide); p[n] = Math.min(p[n], 9 - 33 * wide); if (wide > 0.3) p[q] = p[q + 1] = p[q + 2] = 1; }
    for (const i of [0, 1]) {
      const n = i ? "R" : "L", shut = name === "burp" ? (k < 0.3 ? 0.35 : k < 0.44 ? 1 : k < 0.66 ? 0 : 0.8) : blink < 0 && !f.spin ? 1 : f.lids[i], lid = s.slot(`lid${n}`, 6), brow = s.slot(`brow${n}`); p[lid] = p[lid + 2] = shut ? 1 : 0.001; p[lid + 1] = shut ? 0.1 + 1.84 * shut : 0.001; p[brow] = f.brow * 100 - shut * 6 + (name === "burp" && k > 0.44 && k < 0.7 ? 8 : 0); p[brow + 1] = f.worry;
      // A button has no pupil. When he is dizzy, both of them turn like wheels, one against the other.
      if (f.spin) p[s.slot(`eye${n}`, 2)] += (i ? -1 : 1) * (beat * 30) % 360;
    }
    // Just before he bites or spits he trembles with it, and in the middle of the aim he is still.
    if (name === "aim" && k > 0.72) p[s.slot("head", 2)] += odd * 2.4; if (name === "load" && k > 0.35) { p[s.slot("b4", 2)] += odd * 3 * k; p[s.slot("head", 2)] -= odd * 4 * k; } if (name === "shake") p[s.slot("tuft", 2)] += odd * 16;
    if (bump > 0.03) { p[s.slot("b2", 2)] += 16 * bump * odd; p[s.slot("b4", 2)] -= 24 * bump * odd; bump *= 0.72; }
    // The stitches give: every joint moves out along the leg, and the wool between them is pulled long. The same for the slow neck to the pepper.
    if (name === "bite") { const reach = Math.hypot((b.x.tx ?? x) - x, (b.x.tz ?? z) - z), q = t < 0.17 ? soft(0.3 + t / 0.2) : 1; long = clamp((reach - SHORT) / GIVES, -0.1, 0.85) * q; } else if (name === "sniff") { const reach = Math.hypot(lure[0] - x, lure[2] - z) - 0.7; long = clamp((reach - SHORT) / GIVES, -0.1, 0.85) * soft(t / 0.55) * (1 - soft((t - 1.46) / 0.16)); } else long *= 0.25;
    if (Math.abs(long) > 0.004) for (const n of ["b2", "b3", "b4", "b5", "head"]) p[s.slot(n, 4)] += long; else long = 0; r.u.uThin.value = long * 0.17;
    // The red thread at his cuff can be pulled in round 3 only. Before that it is short and lies close to him, so nobody runs for it.
    const loose = s.slot("thread", 6); p[loose] = p[loose + 1] = p[loose + 2] = round < 3 ? 0.36 : 0.001; if (round > 2) p[s.slot("tuft", 6)] = p[s.slot("tuft", 7)] = p[s.slot("tuft", 8)] = 0.001; if (round > 2) { const hat = s.slot("hat", 0); p[hat] += 8; p[hat + 4] += 0.34; p[hat + 5] -= 0.16; p[hat + 6] *= 1.32; p[hat + 7] *= 1.32; p[hat + 8] *= 1.32; } if (round > 1) p[s.slot("slider", 2)] = Math.sin(beat * 1.1) * 14 + bump * 30 * odd;
    s.solve(p, r.picture.data, r.picture.bones(0)); r.picture.face(0, 0, 0, 0, 0, 0.5, 0, 1 | (b.stage > 1 ? 1 << PART.lookA : 0) | (b.stage > 2 ? 1 << PART.lookB : 0) | (round > 1 ? 1 << PART.lookC : 0) | (round > 2 ? 1 << PART.prop : 0)); candy += ((name === "yum" ? 1 : 0) - candy) * (name === "yum" ? 0.6 : 0.25); r.u.uCandy.value = candy; r.u.uSick.value = green;
    // What he has swallowed: down to the cuff, up again before he spits, and a rumble while he is sick.
    const g = r.u.uGulp.value, gulp = b.x.gulp ?? (name === "swallow" ? k : -1); g.x = 2.8 - 2.2 * soft((gulp - 0.06) / 0.94); g.z = 0.46; g.y = gulp >= 0 ? 0.34 * soft(gulp / 0.1) * (1 - soft((gulp - 0.9) / 0.1)) : 0; r.u.uHot.value = gulp >= 0 && b.x.ate === 2 ? 1 : 0;
    if (gulp < 0) { if (name === "load") { g.x = 0.6 + 2.3 * soft(k / 0.8); g.y = 0.34 * (1 - soft((k - 0.72) / 0.12)); } else if (name === "burp") { g.x = 0.6 + 2.3 * soft(k / 0.28); g.y = k < 0.3 ? 0.30 : 0; } else if (name === "sick" || name === "dizzy" || name === "queasy") { g.x = name === "sick" ? 0.7 + 2.2 * soft((k - 0.42) / 0.24) : 0.95; g.z = 0.55; g.y = name === "sick" && k > 0.66 ? 0 : 0.15 + 0.05 * (beat % 3); r.u.uHot.value = name === "sick" ? 0.6 : 0; } }
  }
  /** Metres in front of him, for what comes out of the mouth. */
  const ahead = (far: number): [number, number] => [x + Math.sin(yaw) * far, z + Math.cos(yaw) * far];
  function pop(b: Boss): void {
    const q = rig!.bits, few = rig!.low ? 0.6 : 1, n = (a: number) => Math.round(a * few), [mx, mz] = ahead(1.9), sx = Math.sin(yaw), sz = Math.cos(yaw);
    if (name === "up" || name === "down" || name === "dive" || name === "peek") q.burst(1, x, 0.4, z, n(name === "up" || name === "dive" ? 14 : 8), 3.4, 5, 0.11, 1.3, 3); else if (name === "bite") q.burst(1, b.x.tx ?? x, 0.9, b.x.tz ?? z, n(9), 2.6, 3, 0.10, 0.9, 3); else if (name === "slip") q.burst(1, jail!.pos[0], 0.5, jail!.pos[2] + jail!.d / 2 - 1, n(8), 2, 3, 0.09, 1, 3); else if (name === "shudder") q.burst(1, x, 2.6, z, n(10), 2.6, 2.4, 0.09, 1.2, 2);
    else for (let i = 0; i < n(name === "sick" ? 18 : name === "burp" ? 6 : 7); i++) { const a = ((i * 37) % 17) / 17 - 0.5, v = (name === "sick" ? 3 : 2) + ((i * 53) % 13) / 5; q.throw(1, mx, 2.6 + a * 0.4, mz, sx * v + sz * a * 3, 0.6 + ((i * 29) % 11) / 4, sz * v - sx * a * 3, (name === "sick" ? 0.12 : 0.08) + ((i * 31) % 7) / 80, 1.3, name === "sick" ? i : i % 3); }
  }

  return {
    root,
    async prepare(setup, world, tier) {
      const [{ model, relief }, dye] = await Promise.all([load(), dyeOf(setup.round)]), low = tier === "low", picture = new PosePicture(1), u: WoolUniforms = { uDye: { value: dye }, uSick: { value: 0 }, uGulp: { value: { x: 0, y: 0, z: 0.5 } }, uThin: { value: 0 }, uHot: { value: 0 }, uCandy: { value: 0 }, uLift: { value: setup.round > 2 ? 0.16 : 0 } }; dye.anisotropy = low ? 1 : 4;
      picture.colors(0, COLORS); picture.colors(0, PINK, true); picture.extra(0, 0, 0, 0); picture.face(0, 0, 0, 0, 0, 0.5, 0, 1); const material = woolFigure(picture.texture, relief, u), body = new Copies(low ? model.far : model.near, material, 1), skeleton = new Skeleton(model), bits = new Bits(low ? 16 : 30, WOOL, false, 0.05), toys = new Toys(low), thread = setup.round > 2 ? new Thread(low) : null; root.add(body.mesh, bits.mesh, toys.yarn, toys.button); if (thread) root.add(thread.mesh);
      rig = { picture, body, skeleton, clips: Object.fromEntries(Object.entries(MOVES).map(([k, c]) => [k, { ...skeleton.clip(c), share: c.share ?? false }])), cur: skeleton.neutral(), old: skeleton.neutral(), goal: skeleton.neutral(), material, u, bits, toys, thread, low }; m.set([0.001, 0, 0, 0, 0, 0.001, 0, -9, 0, 0, 0.001, 0]); body.clear(); body.add(0, m); body.done(); act = "";
      jail = world.jail; peppers = world.props.filter((p) => p.kind === "pepper").map((p) => p.pos); round = setup.round; hang = green = candy = warm = long = wide = bump = 0; ate = licked = false;
    },
    frame(dt, state, events, alpha, time) {
      if (!rig) return; const r = rig, b = state.boss; r.body.clear(); if (!b) { r.body.done(); act = ""; last = state.time; r.toys.hide(); r.thread?.hide(); r.bits.frame(dt); return; } if (won !== (state.phase === "won")) { won = !won; tick = -1; }
      const steps = Math.round((state.time - last) / STEP), back = 1 - alpha; last = state.time; moving += dt; blink -= dt; if (blink < -0.13) blink = 1.8 + ((time * 7.3) % 1) * 3;
      if (!act) { name = ""; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = Math.PI - b.heading; r.cur.set(r.skeleton.neutral()); } if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 1) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (b.act !== act) { if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } if (b.act === "show") { ate = licked = false; let near = 1e9; for (const p of peppers) { const d = Math.hypot(p[0] - x, p[2] - z); if (d < near) { near = d; lure = p; } } } act = b.act; }
      const next = nameOf(b); if (next !== name) { name = next; moving = 0; tick = -1; popped = false; r.old.set(r.cur); }
      if (b.act === "flying") spun += 12 * dt; else { spun = 0; const to = b.act === "jailed" || b.act === "slip" ? Math.PI - jail!.turn : name === "sniff" ? Math.atan2(lure[0] - x, lure[2] - z) : Math.PI - b.heading; yaw += turn(to - yaw) * (1 - Math.exp(-(name === "bite" ? 30 : 9) * dt)); }
      const now = Math.floor(moving / HELD + 1e-4); if (now !== tick) { tick = now; draw(b, time); r.picture.texture.needsUpdate = true; } const [t, share] = clock(b);
      if (!popped && POP[name] !== undefined && (r.clips[POSE[name] ?? name].share ? share : t) >= POP[name]) { popped = true; pop(b); } for (const e of events) if (e.type === "ballHit" && e.unit === -1) { bump = 1; r.bits.burst(1, e.pos[0], 1.6, e.pos[2], 5, 2.4, 3, 0.09, 1, 3); }
      const p = r.goal, w = r.skeleton.whole, k = b.act === "rise" ? 1 : Math.max(SMALL, b.size), sx = k * p[w], sy = k * p[w + 1], sz = k * p[w + 2], px = x - dx * back, py = y - dy * back, pz = z - dz * back, holder = b.act === "carried" ? holderOf(-1) : null, two = b.act === "shake" && (b.x.fake ?? -1) >= 0, deep = height(share, time, two) * k;
      if (holder) held(m, holder, state, lifted, liftedYaw, TALL * k, 1.5 * k, k, time);
      else if (b.act === "flying") { place(m, px, py, pz, yaw + spun, Math.PI / 2 - 0.3, 0, sx, sy, sz); centre(m, TALL / 2); }
      else {
        // In jail he stands behind the door, beside the lock, so that his whole face shows between the bars. He slips out through the floor there.
        hang = b.act === "slip" ? 1 : b.act === "jailed" ? hang + (1 - hang) * (1 - Math.exp(-7 * dt)) : 0; const j = jail!, at = won && b.act === "jailed" ? WIN : IN, in_ = j.d / 2 - at[0], hx = px + (j.pos[0] + Math.sin(j.turn) * in_ - Math.cos(j.turn) * at[1] - px) * hang, hz = pz + (j.pos[2] - Math.cos(j.turn) * in_ - Math.sin(j.turn) * at[1] - pz) * hang, g = b.act === "slip" ? (SMALL * (IN[3] - 0.5 * soft(share * 4))) / k : 1 + (at[3] - 1) * hang;
        place(m, hx, py + (at[2] - py) * hang + p[w + 4] * k + deep, hz, yaw + (name === "down" ? 9 * share * share : 0), 0, 0, sx * g, sy * g, sz * g);
      }
      if (deep > -DEEP * k + 0.05 || holder) r.body.add(0, m); r.body.done();
      const part = b.x.ball ? undefined : fly(b); if (two) { const a = yaw + 0.55, q = Math.floor(time * 12), far = 1.42; r.toys.show("yarn", x + Math.sin(a) * far + (q % 2 ? 0.05 : -0.05), 0.26 + YARN + 0.10 * Math.abs(Math.sin(q * 0.9)), z + Math.cos(a) * far, b.heading, 1, true); } else if (part) { r.toys.show(b.act === "show" || b.act === "rise" ? "yarn" : "button", part.pos[0], part.pos[1], part.pos[2], part.heading, 1, !thrown); } else if (thrown) r.toys.hide(); thrown = !!part || two; const end = b.parts?.[1], tight = end?.act === "tight"; if (r.thread) { if (end && (tight || end.act === "out") && !holder) r.thread.show(tight, x, z, end.pos, end.t, time); else r.thread.hide(); }
      // Everything is drawn once at the start, so that nothing has to be sent to the graphics chip later. Then only what is there.
      if (warm < 3) warm++; else { r.toys.trim(); if (r.thread) r.thread.mesh.visible = r.thread.triangles > 0; }
      r.bits.frame(dt); sockStats.calls = 2 + r.toys.calls + (r.thread?.mesh.visible ? 1 : 0); sockStats.triangles = r.body.triangles + r.bits.triangles + r.toys.triangles + (r.thread?.triangles ?? 0);
    },
    clear() { if (rig) { rig.body.dispose(); rig.bits.dispose(); rig.toys.dispose(); rig.thread?.dispose(); rig.material.dispose(); rig.picture.texture.dispose(); rig = undefined; } root.clear(); act = ""; },
  };
}
