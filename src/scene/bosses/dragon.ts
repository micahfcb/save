/**
 * The dragon of Paper Land, folded out of single sheets. His moods are foldings: the fan behind his head, the wings, the neck and the tail open and close like paper.
 * Two draw calls: he, and scraps of paper. The folding: dragon/shape.ts, its tool: dragon/fold.ts, the paper: dragon/paper.ts.
 *
 * ACTS. enter: a flat sheet folds itself, and he unfolds out of the small packet. still. lift: one flap opens, the sign of what comes next, and it shines: kick here.
 *   gust: the wing beats. blow: the paper roll shoots out of his mouth. sweep: he turns once around with his tail stretched out. hang: after an attack the flap hangs open for a while.
 *   fold: a kick has folded the flap in. rustle: a kick somewhere else. unfold: a flap that was folded in jumps open. pack: the last flap is in, he rolls up. dizzy, carried, flying: a parcel. jailed. slip: flat as a sheet he slides out between two bars, pops open, laughs and folds himself away.
 * X. lift: the flap of this act, 1 his left wing, 2 his right wing, 3 the fan, 4 the tail. inL, inR, inF, inT: 1 when a flap is folded in for good. reach: length of the roll, from his middle, in meters. tx, tz: where he looks.
 */
import { type DataTexture, Group, Mesh, Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import { Fold } from "./dragon/fold.ts";
import { paper, type PaperUniforms } from "./dragon/paper.ts";
import { CALM, dragon, type Pose } from "./dragon/shape.ts";
import { Bits } from "./word/bits.ts";

const HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.42, TALL = 3.2, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
/** Past its end and back, as stiff paper does. */
const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.84, side: -1.12, up: 0.2, size: 0.62 };
/** Seconds of `enter`: the sheet comes down, it is folded, the packet jumps open, and he toots. */
const ENTER = { down: 0.5, fold: 1.45, open: 1.6, toot: 2.7 };
/** Parts of `slip`: he slides, he pops open, he folds himself away. */
const SLIP = { from: 0.24, to: 0.52, pop: 0.54, pack: 0.8 };
const PARCEL: Partial<Pose> = { tall: 0.62, neck: 0.2, bend: 0.12, collar: 0.1, lay: 1.15, wingL: 0.62, wingR: 0.62, wrapL: 1, wrapR: 1, raise: 0, tail: 0, tailIn: 1, arm: 0, horn: 1, crush: 1 };
const DIZZY: Partial<Pose> = { ...PARCEL, open: 0.4, lid: 0.03, slant: -0.3, dizzy: 1, tongue: 0.1, limp: 1, brow: 0.12, browTurn: -0.45 };
/** These begin with a jump: no soft way into them. */
const SNAP = new Set(["enter", "gust", "blow", "sweep", "fold", "rustle", "unfold"]), SCRAPS = ["#57b848", "#fff4d6", "#b7e36a", "#ef7fa0"];
/** These follow their goal at once. */
const HARD = new Set<string>(["spin", "tongue", "beat", "sheet", "grow", "swingL", "swingR", "whip", "limp"]);
bossSize.dragon = { shade: 2.1, high: 4.1, wide: 1.05 };
export const dragonStats = { calls: 0, triangles: 0, points: 0 };

function want(b: Boss, time: number, beat: number): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), x = b.x, flap = x.lift ?? 0, breath = sin(time * 2.2), odd = beat % 2 ? 1 : -1, o: Pose = { ...CALM, beat, neck: 0.5 + 0.03 * breath, tail: 0, sway: 0.02 * sin(time * 1.1), reach: x.reach ?? 8 };
  if ((time * 0.31) % 1 > 0.965) o.lid = 0.95;
  /** Opens the flap of this act. g: how far, 0 to 1 and a little more. tremble: how much its edge flutters. */
  const flapOpen = (g: number, tremble: number) => {
    if (flap === 1) { o.wingL = g; o.raise = 0.7; o.flutL = tremble; o.turn = 0.22; o.gx = 0.5; } if (flap === 2) { o.wingR = g; o.raise = 0.7; o.flutR = tremble; o.turn = -0.22; o.gx = -0.5; }
    if (flap === 3) { o.collar = 0.02 + 0.98 * g; o.lay = 0.95 * (1 - clamp(g)); o.flutF = tremble; o.neck += 0.25 * g; } if (flap === 4) { o.tail = clamp(g, 0, 1.06); o.flutT = tremble; o.turn = 0.3; o.gx = 0.7; o.gy = 0.4; }
  };
  switch (b.act) {
    // The warning. He opens it with pride, and holds his breath.
    case "lift": { flapOpen(spring(t / 0.55), 0.35 + 0.65 * k); o.lid = 0.2; o.slant = 0.22; o.browTurn = 0.28; o.pupil = 0.9; o.open = 0.05; break; }
    // One wing beats twice.
    case "gust": { const beatOf = (u: number) => (u < 0 || u > 1 ? 0 : u < 0.45 ? soft(u / 0.45) : 1 - soft((u - 0.45) / 0.55)), w = beatOf(k * 2) + beatOf(k * 2 - 1), s = flap === 2 ? -1 : 1; flapOpen(1, 1); if (s > 0) o.swingL = w; else o.swingR = w; o.turn = -s * 0.35 * w + s * 0.15; o.sway = -s * 0.25 * w; o.lid = 0.3; o.slant = 0.42; o.browTurn = 0.5; o.open = 0.45; o.arm = 0.7; break; }
    case "blow": { const g = k < 0.8 ? soft(k / 0.14) : 1 - soft((k - 0.8) / 0.2); Object.assign(o, { collar: 1, lay: 0.05, flutF: 1, neck: 1.2 + 0.02 * odd, bend: 0.7, nod: 0.16, open: 0.75, lid: 0.27, slant: 0.42, browTurn: 0.5, gy: -0.45, pupil: 0.82, arm: 1, tongue: g, tall: 1.04, wingL: x.inL ? 0 : 0.5, wingR: x.inR ? 0 : 0.5, raise: 0.5 }); break; }
    // The tail is straight, and all of him turns once around (in frame).
    case "sweep": Object.assign(o, { whip: soft(k / 0.12) * (1 - soft((k - 0.86) / 0.14)), tail: 0, tall: 0.86, neck: 0.42, lid: 0.3, slant: 0.42, browTurn: 0.5, open: 0.4, arm: 1, flutT: 1, sway: 0.12 }); break;
    // It is still open, and he is out of breath: the best time to kick.
    case "hang": { flapOpen(0.92 + 0.05 * breath, 0.8); o.open = 0.35 + 0.12 * sin(time * 9); o.lid = 0.34; o.slant = -0.25; o.browTurn = -0.3; o.nod = 0.14; o.tall = 0.95; o.tongue = 0.03; o.limp = 1; break; }
    // Oh! He looks at the flap as it slams shut.
    case "fold": { const g = 1 - spring(k * 1.3); flapOpen(Math.max(0, g), 0); o.brow = 0.6; o.browTurn = -0.45; o.lid = 0.02; o.pupil = 0.55; o.open = 0.3 * (1 - k); o.tall = 1 - 0.12 * sin(k * Math.PI); o.crush = 0.6 * (1 - k); break; }
    // Nothing happens but noise. He laughs at it.
    case "rustle": { const g = 1 - k; o.crush = 0.7 * g * (beat % 2); o.sway = 0.16 * g * odd; o.wingL = o.wingR = 0.10 * g * (beat % 2); o.lid = 0.42; o.slant = 0.12; o.brow = 0.35; o.browTurn = 0.1; o.turn = 0.2 * odd * g; o.open = 0.28; break; }
    case "unfold": flapOpen(spring(k), 0.6); o.brow = 0.4; o.lid = 0.12; o.open = 0.35; o.tall = 1 + 0.08 * sin(k * Math.PI); break;
    case "pack": { const g = soft(k * 1.25); for (const n of Object.keys(DIZZY) as (keyof Pose)[]) if (n !== "limp" && n !== "tongue") o[n] += ((DIZZY[n] ?? 0) - o[n]) * g; o.spin = time * 9; o.tall -= 0.2 * sin(g * Math.PI); break; }
    case "dizzy": Object.assign(o, DIZZY, { nod: 0.12 + 0.05 * sin(time * 2), turn: 0.12 * sin(time * 1.6), tilt: 0.24 + 0.08 * sin(time * 1.9), spin: time * 4, sway: 0.05 * sin(time * 1.9) }); break;
    case "carried": case "flying": Object.assign(o, DIZZY, { spin: time * 6, tilt: 0.2 * sin(time * 7), nod: 0.1, open: 0.5, flutL: 0.5, flutR: 0.5, limp: 1, tongue: 0.08 }); break;
    // He holds two bars and sulks. His head is before his knees.
    case "jailed": Object.assign(o, { tall: 0.72, neck: 0.55, bend: 0.5, nod: 0.05, lid: 0.3, slant: -0.42, brow: 0.12, browTurn: -0.5, gx: 0.7 * sin(time * 1.1), gy: -0.1, open: 0.02, arms: 1, arm: 0.5, collar: 0.02, horn: 0.45, tailIn: 1, wrapL: 0, wrapR: 0 }); break;
// Flat as a sheet he passes between two bars. Outside he pops open, laughs, and folds himself away.
    case "slip": { const pop = spring((k - SLIP.pop) / 0.14), g = soft((k - 0.06) / 0.16) * clamp(1 - pop, 0, 1), laugh = k > SLIP.pop ? 1 : 0, gone = soft((k - SLIP.pack) / (0.97 - SLIP.pack)); Object.assign(o, { tall: 0.9 + 0.12 * laugh * (1 - pop), neck: 0.42 + 0.12 * laugh, lid: 0.3, slant: 0.3, brow: 0.3, browTurn: 0.3, open: laugh ? 0.35 + 0.2 * odd : 0.1, arm: laugh, tailIn: 1, thin: g, wingL: 0.7 * laugh * clamp(pop, 0, 1.2), wingR: 0.7 * laugh * clamp(pop, 0, 1.2), raise: 0.8 }); if (gone > 0) { for (const n of Object.keys(PARCEL) as (keyof Pose)[]) o[n] += ((PARCEL[n] ?? 0) - o[n]) * gone; o.grow = 1 - gone; } break; }
    case "enter": {
      if (t < ENTER.open) { o.sheet = t < ENTER.down ? 0.001 + 0.2 * (t / ENTER.down) : 0.2 + 0.8 * clamp((t - ENTER.down) / (ENTER.fold - ENTER.down)); o.grow = 0; break; }
      const u = (t - ENTER.open) / 0.75, g = spring(u), out = clamp(1 - g, -0.15, 1), w = spring((t - ENTER.open - 0.3) / 0.7), toot = t - ENTER.toot; for (const n of Object.keys(PARCEL) as (keyof Pose)[]) o[n] += ((PARCEL[n] ?? 0) - o[n]) * out; o.grow = 0.3 + 0.7 * clamp(g, 0, 1.12); o.wrapL = o.wrapR = clamp(out); o.tall = clamp(o.tall, 0.3, 1.12); o.crush = clamp(out);
      if (t < ENTER.toot) { o.wingL = o.wingR = clamp(w, 0, 1.1) * (1 - soft((toot + 0.35) / 0.35)); o.collar = clamp(w); o.lay = 0.95 * (1 - clamp(w)); o.raise = 0.8; o.brow = 0.5; o.lid = 0.02; o.pupil = 0.7; o.open = 0.4; } else { const h = clamp(toot / 0.55); o.tongue = 0.22 * sin(h * Math.PI); o.reach = 8; o.collar = 0.02 + 0.6 * (1 - soft(h)); o.open = 0.35 * sin(h * Math.PI) + 0.05; o.lid = 0.3; o.nod = -0.1 * sin(h * Math.PI); }
    }
  }
  // Flaps that are folded in stay in.
  if (b.act !== "enter" && b.act !== "jailed" && b.act !== "slip") {
    const skip = b.act === "fold" ? soft(k * 1.6 - 0.2) : 1, now = (n: number, key: string) => (x[key] ?? 0) * (flap === n ? (b.act === "unfold" ? 0 : skip) : 1), L = now(1, "inL"), R = now(2, "inR"), F = now(3, "inF"), T = now(4, "inT");
    o.wrapL = Math.max(o.wrapL, L); o.wingL += (0.62 - o.wingL) * L; o.wrapR = Math.max(o.wrapR, R); o.wingR += (0.62 - o.wingR) * R; o.collar *= 1 - F; o.lay += (1.25 - o.lay) * F; o.tailIn = Math.max(o.tailIn, T); o.tail *= 1 - T;
  }
  return o;
}

export function createDragon(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "dragon"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him); const fold = new Fold(), own: PaperUniforms = { uPoints: { value: null }, uSign: { value: new Vector4() } }, now: Pose = { ...CALM }, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], sign = own.uSign.value as Vector4;
  let body: Mesh | null = null, picture: DataTexture | null = null, bits: Bits | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, fired = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false;
  const once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;
  /** Scraps of paper. */
  function scraps(b: Boss, t: number, k: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1)), sy = Math.sin(yaw), cy = Math.cos(yaw), at = (a: number, h: number, c: number): V3 => [x + cy * a + sy * c, h, z - sy * a + cy * c];
    if (b.act === "enter") { if (once(1, t > ENTER.open)) bits.burst(1, x, 0.6, z, n(16), 5, 4.5, 0.2, 1.3, 3); if (once(2, t > ENTER.toot + 0.15)) for (let i = 0; i < n(10); i++) bits.throw(1, ...at(0, 2.5, 2.9), sy * 4 + sin(i * 2.4) * 2, 1.5 + (i % 4) * 0.7, cy * 4 + Math.cos(i * 2.4) * 2, 0.12, 1.2, i % 4); }
    // The wind of the wing: strips of paper fly over the ground where it blows.
    if (b.act === "gust") for (const [bit, from] of [[1, 0.16], [2, 0.66]]) if (once(bit, k > from)) { const s = b.x.lift === 2 ? -1 : 1; for (let i = 0; i < n(12); i++) { const a = s * (0.2 + 1.1 * ((i * 37) % 12) / 12), v = 8 + ((i * 53) % 7); bits.throw(1, ...at(s * 1.8, 0.5 + ((i * 29) % 10) * 0.24, 1.2), (sy * Math.cos(a) + cy * Math.sin(a)) * v, 0.8, (cy * Math.cos(a) - sy * Math.sin(a)) * v, 0.14 + ((i * 31) % 7) / 60, 1, i % 3); } }
    if (b.act === "fold" && once(1, true)) { const f = b.x.lift, p = f === 1 ? at(1.6, 2.4, 0.4) : f === 2 ? at(-1.6, 2.4, 0.4) : f === 3 ? at(0, 4, 0.2) : at(2.3, 2.6, -0.4); bits.burst(1, ...p, n(14), 3.4, 3.2, 0.17, 1.1, 3); }
    if (b.act === "rustle" && once(1, true)) bits.burst(1, ...at(0, 1.6, 1.2), n(4), 1.6, 2, 0.1, 0.7, 2); if (b.act === "unfold" && once(1, true)) bits.burst(1, ...at(0, 2.4, 0.5), n(8), 3, 3, 0.14, 0.9, 3); if (b.act === "pack" && once(1, k > 0.5)) bits.burst(1, x, 1.5, z, n(18), 3.6, 4, 0.17, 1.3, 3);
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; low = tier === "low"; dragon(fold, CALM); body = new Mesh(fold.geometry(), paper(own, low)); picture = own.uPoints.value = fold.picture(); body.frustumCulled = false; him.add(body); bits = new Bits(low ? 26 : 44, SCRAPS, true, 0.1); root.add(bits.mesh); dragonStats.calls = 2; dragonStats.triangles = body.geometry.index!.count / 3 + bits.triangles; dragonStats.points = fold.n;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !picture || !bits) return; bits.frame(dt); him.visible = !!b && b.id === "dragon"; if (!b || b.id !== "dragon") { act = ""; return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      // No round shade under a flat sheet, nor where he is not.
      bossSize.dragon!.shade = (b.act === "enter" && b.t < ENTER.open) || b.act === "slip" ? 0.05 : 2.1;
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-10 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0; const whirl = b.act === "sweep" ? Math.PI * 2 * soft((k - 0.1) / 0.78) : b.act === "pack" ? Math.PI * 4 * soft(k) : 0, hop = b.act === "pack" ? 0.7 * sin(k * Math.PI) : 0;
      // Where he is.
      const caught = b.act === "jailed" || b.act === "slip", size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.5 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (caught) { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), u = b.act === "slip" ? k : 0, out = n.d / 2 - JAIL.in + 3.9 * soft((u - SLIP.from) / (SLIP.to - SLIP.from)), away = soft((u - SLIP.pack) / 0.17); place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up * (1 - soft((u - 0.4) / 0.12)) + 0.8 * sin(away * Math.PI), n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn + away * 9, 0, u > SLIP.from && u < SLIP.to ? 0.10 * sin(time * 20) : 0, size, size, size); }
      else place(rows, px, py + hop, pz, yaw + whirl, 0, 0, size, size, size);
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; scraps(b, b.t, k);
      if (tick === beat && !fresh) return; beat = tick; const goal = want(b, time, tick), soon = first || (fresh && SNAP.has(b.act)) ? 1 : b.act === "enter" || b.act === "gust" || b.act === "sweep" ? 0.85 : 0.5; if (b.x.tx !== undefined && ["still", "blow"].includes(b.act)) goal.gx = clamp(sin(Math.atan2(b.x.tx - b.pos[0], b.x.tz - b.pos[2]) - yaw) * 1.6, -1, 1);
      for (const n of Object.keys(now) as (keyof Pose)[]) now[n] = HARD.has(n) ? goal[n] : now[n] + (goal[n] - now[n]) * soon; dragon(fold, now); fold.show(picture);
      // The sign on the open flap.
      const on = b.act === "lift" ? soft((b.t - 0.15) / 0.3) : b.act === "hang" ? 1 : b.act === "gust" || b.act === "blow" || b.act === "sweep" ? 0.45 : 0, f = b.x.lift ?? 0; sign.set(f === 1 ? on : 0, f === 2 ? on : 0, f === 3 ? on : 0, f === 4 ? on : 0);
    },
    clear() { if (body) { body.geometry.dispose(); (body.material as { dispose(): void }).dispose(); picture?.dispose(); } bits?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; act = ""; },
  };
}
