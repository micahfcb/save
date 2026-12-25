/**
 * The Scribble of the Fridge Door: a tangle of crayon lines with two eyes, a mouth, a crayon as long as he is, and a box with four more on his belt.
 * Two draw calls: he, and shavings of wax. Two more while a picture of his walks (scribble/figure.ts). The lines: scribble/lines.ts, how they look: scribble/wax.ts, his poses: scribble/moves.ts.
 *
 * ACTS. enter: his crayon draws him, line by line. still. walk: the crayon on his shoulder. ready: he lifts the crayon, the sign that a picture begins. draw: he runs along the line, the tip is on it.
 *   admire: the picture is finished and stands up, he laughs. stare: it is spoiled, his jaw drops and his eyes follow the smear. stamp: he is furious. tangle: he whirls and winds himself up. tangled: bound, and the loops shine: kick here.
 *   snap: a kick hit, a crayon leaps out of the box and breaks. The last time also the one in his hand. untangle: nobody kicked, he shakes the loops off. pack: he winds up into a ball. dizzy, carried, flying: the ball of line. jailed. sorry. slip: as a thin line he slides out between two bars.
 * X. left: crayons in the box, 4 to 0. pic0, px0, pz0, turn0, size0, drawn0 and the same with 1: the pictures on the floor. drawing: which of the two he draws now. tipx, tipz: where the tip of the crayon is, only when it is not on the picture. tx, tz: where he looks.
 *   fig: the picture that stands up now and 1, 0 is none. figsize: how large it walks, 1 is as wide as on the floor. Without it 0.42, about 4 m tall.
 * PARTS. "dot": see worlds/crayon/index.ts. "figure": the picture that stands up. pos: the middle of its feet, heading: where it looks and walks. Acts: rise, walk, flop, flat (it fades).
 */
import { type DataTexture, Group, Matrix4, Mesh, Quaternion, Vector3, type Vector4 } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { along } from "../../sim/bosses/scribble-lines.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { type Shared, share } from "../share.ts";
import { bossSize } from "../size.ts";
import { drawGrain } from "../worlds/chalk/grain.ts";
import { bakePictures } from "../worlds/crayon/pictures.ts";
import { Figure, type Stand } from "./scribble/figure.ts";
import { birth, BONE, CRAYON, drawScribble } from "./scribble/lines.ts";
import { calmPose, SNAP, want } from "./scribble/moves.ts";
import { createRig, toward } from "./scribble/rig.ts";
import { wax, waxUniforms } from "./scribble/wax.ts";
import { Bits } from "./word/bits.ts";

/** Three drawings take turns, six a second. Poses change twelve times a second. */
const PAGES = 6, HELD = 1 / 12, STEP = 1 / 60, SMALL = 0.42, sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** In jail: how far behind the door, beside its middle, how high, how large. */
const JAIL = { in: 1.35, side: -1.0, up: 0.85, size: 0.66 }, SLIP = { from: 0.24, to: 0.52, pop: 0.54, pack: 0.8 };
/** As a ball he is this tall. */
const BALL = 2.05, SHAVINGS = ["#5a2fc4", "#9b78ea", "#2c1a78", "#f1e8d6"];
const NOBOX = new Set(["pack", "dizzy", "carried", "flying", "jailed", "sorry", "slip"]), CAUGHT = new Set(["jailed", "slip"]);
bossSize.scribble = { shade: 1.55, high: 2.9, wide: 0.95 };
export const scribbleStats = { calls: 0, triangles: 0, figure: 0 };

/** A broken half: it flies, bounces and lies. */
type Half = { p: Vector3; v: Vector3; q: Quaternion; axis: Vector3; w: number; size: number; t: number };

export function createScribble(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "scribble"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const own = waxUniforms(), rig = createRig(own), { bones, pose, aimPen } = rig, draw = own.uDraw.value as Vector4, form = own.uForm.value as Vector4, rows = new Float32Array(12), lifted: V3 = [0, 0, 0], q = new Quaternion(), spin = new Quaternion(), at = new Vector3(), one = new Vector3(1, 1, 1), stretch = new Vector3(), brow = new Matrix4(), UP = new Vector3(0, 1, 0), way = new Vector3(), now = calmPose();
  const halves: Half[] = [0, 1].map(() => ({ p: new Vector3(), v: new Vector3(), q: new Quaternion(), axis: new Vector3(1, 0, 0), w: 0, size: 0, t: 9 }));
  let body: Mesh | null = null, bits: Bits | null = null, figure: Figure | null = null, grain: Shared<DataTexture> | null = null, pictures: Shared<DataTexture> | null = null, jail: WorldSpec["jail"], act = "", yaw = 0, liftedYaw = 0, spun = 0, beat = -1, last = 0, fired = 0, steps = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0, low = false;
  const once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;
  /** Where the tip is in the world. */
  function tipOf(b: Boss): [number, number] {
    const v = b.x; if (v.tipx !== undefined) return [v.tipx, v.tipz]; const i = v.drawing ?? 0, which = (v[`pic${i}`] ?? 0) - 1; if (which < 0) return [b.pos[0], b.pos[2] + 1.6]; const [lx, lz] = along(which, v[`drawn${i}`] ?? 0), a = v[`turn${i}`] ?? 0, s = v[`size${i}`] ?? 1, c = Math.cos(a), n = sin(a); return [(v[`px${i}`] ?? 0) + (lx * c - lz * n) * s, (v[`pz${i}`] ?? 0) + (lx * n + lz * c) * s];
  }
  /** The crayon that breaks. from: a matrix in the world, its size there. */
  function snap(from: Matrix4, size: number, sy: number, cy: number, side: number): void {
    from.decompose(at, q, stretch); halves.forEach((h, i) => { h.p.copy(at).add(way.set(0, 0, 0)); h.q.copy(q); h.v.set((cy * side + sy * 0.4) * (i ? 1.6 : 4.2), 7.4 - i * 1.4, (-sy * side + cy * 0.4) * (i ? 1.6 : 4.2)); h.axis.set(cy, 0.3 * (i ? 1 : -1), -sy).normalize(); h.w = i ? -7 : 11; h.size = size; h.t = 0; });
  }
  function fly(dt: number): void {
    halves.forEach((h, i) => { h.t += dt; const m = bones[i ? BONE.stump : BONE.top], gone = 1 - soft((h.t - 2.6) / 0.5); if (gone <= 0) { m.makeScale(0, 0, 0); m.elements[13] = -9; return; }
      // It grows as it leaves the box, and is whole until it breaks.
      const size = 0.95 * Math.min(1, h.size + h.t * 3), whole = h.t < 0.2; if (!whole || i === 0) { h.v.y -= 19 * dt; h.p.addScaledVector(h.v, dt); q.setFromAxisAngle(h.axis, h.w * dt); h.q.premultiply(q); if (h.p.y < 0.2 && h.v.y < 0) { h.p.y = 0.2; h.v.y *= -0.35; h.v.x *= 0.55; h.v.z *= 0.55; h.w *= 0.4; if (Math.abs(h.v.y) < 1) { h.v.set(0, 0, 0); h.w = 0; way.set(0, 1, 0).applyQuaternion(h.q); way.y *= 0.72; way.normalize(); q.setFromUnitVectors(UP, way); h.q.slerp(q, 0.3); } } }
      if (whole && i) { h.p.copy(halves[0].p); h.q.copy(halves[0].q); } m.compose(h.p, h.q, stretch.setScalar(size * gone)); });
  }
  function shavings(b: Boss, k: number, px: number, py: number, pz: number): void {
    if (!bits) return; const n = (a: number) => Math.round(a * (low ? 0.6 : 1)), sy = sin(yaw), cy = Math.cos(yaw);
    if (b.act === "draw") { const [tx, tz] = tipOf(b), i = Math.floor(b.t * 9); if (i !== fired) { fired = i; bits.throw(1, tx, 0.15, tz, sin(i * 2.4) * 1.6, 2.2, Math.cos(i * 2.4) * 1.6, 0.075, 0.7, i % 3); } }
    if (b.act === "stamp") { const i = Math.floor(b.t * 5 + 0.05); if (i !== fired) { fired = i; const s = i % 2 ? 0.7 : -0.7; bits.burst(1, px + cy * s, 0.1, pz - sy * s, n(6), 2.2, 2.4, 0.10, 0.6, 3); } }
    if (b.act === "tangle" && once(1, k > 0.4)) bits.burst(1, px, py + 1.6, pz, n(10), 3, 3, 0.10, 0.8, 3);
    if (b.act === "snap" && once(2, b.t > 0.2)) { const p = halves[0].p; bits.burst(1, p.x, p.y, p.z, n(18), 3.8, 3.6, 0.13, 1, 4); }
    if (b.act === "untangle" && once(1, k > 0.35)) bits.burst(1, px, py + 1.8, pz, n(14), 4, 3.4, 0.11, 0.8, 3); if (b.act === "pack" && once(1, k > 0.5)) bits.burst(1, px, py + 1.4, pz, n(16), 3.4, 3.8, 0.12, 1, 3);
    if (b.act === "enter" && b.t < b.dur * 0.86) { const i = Math.floor(b.t * 12); if (i !== fired) { fired = i; const m = bones[BONE.crayon].elements; bits.throw(1, px + cy * m[12] + sy * m[14], py + m[13] + 0.2, pz - sy * m[12] + cy * m[14], sin(i * 2.4) * 1.4, 1.6, Math.cos(i * 2.4) * 1.4, 0.08, 0.8, i % 3); } }
  }
  /** The picture that stands up, from its part in the state. */
  function stand(b: Boss, time: number): Stand | null {
    const p = b.parts?.find((v) => v.id === "figure"), which = (b.x.fig ?? 0) - 1; if (!p || which < 0) return null; const k = clamp(p.t / Math.max(0.01, p.dur)), size = b.x.figsize ?? 0.42, o: Stand = { which, x: p.pos[0], y: 0, z: p.pos[2], yaw: Math.PI - p.heading, size, floor: b.x[`size${b.x.real ?? 0}`] ?? 1, lie: Math.PI / 2, bend: 0, up: 1, roll: 0 }, late = Math.floor(p.t / HELD) * HELD;
    // It peels off the floor head first, goes too far, and springs back.
    if (p.act === "rise") { const r = soft(k / 0.72), over = k > 0.6 ? Math.exp(-(k - 0.6) * 9) * sin((k - 0.6) * 26) * 0.16 : 0; o.lie = (Math.PI / 2) * Math.min(1, soft(k / 0.8) * 1.0) * (0.55 + 0.45 * r) + over; o.bend = 1.15 * sin(clamp(k / 0.8) * Math.PI) * (1 - 0.35 * r) + over * 1.4; o.lie -= o.bend * 0.25 * (1 - r); o.lie = Math.max(0, o.lie); o.up = soft((k - 0.05) / 0.75); return o; }
    // From foot to foot, as one walks a stiff board.
    if (p.act === "walk") { const f = late * 6.4, s = sin(f); o.roll = 0.13 * s; o.yaw += 0.30 * Math.cos(f); o.bend = 0.16 * sin(f * 2 + 0.6); o.lie += 0.07 * sin(f * 2); o.y = 0.05 * Math.abs(sin(f)); return o; }
    // On its face. The head whips, and the paper springs once.
    if (p.act === "flop") { const u = clamp(k / 0.62), d = u * u * u, spring = k > 0.62 ? Math.exp(-(k - 0.62) * 12) * Math.abs(sin((k - 0.62) * 22)) * 0.30 : 0; o.lie = Math.PI / 2 - 0.12 * sin(clamp(k / 0.2) * Math.PI) + (Math.PI / 2) * d - spring * 0.5; o.bend = -0.55 * sin(u * Math.PI) - spring; o.roll = 0; return o; }
    if (p.act === "flat") { o.lie = Math.PI; o.size = size * (1 - soft((k - 0.6) / 0.4)); return o.size > 0.01 ? o : null; } void time; return o;
  }
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; for (const h of halves) h.t = 9; if (body) return; low = tier === "low"; const even = tier === "high" ? 8 : low ? 2 : 4; grain = share("paper grain", () => drawGrain(even)); pictures = share("crayon pictures", () => bakePictures(even)); own.uGrain.value = grain.value; body = new Mesh(drawScribble(!low), wax(own, low)); body.frustumCulled = false; body.name = "scribble"; him.add(body); bits = new Bits(low ? 30 : 50, SHAVINGS, true, 0.12); figure = new Figure(grain.value, pictures.value, !low); root.add(bits.mesh, figure.root);
      scribbleStats.calls = 2; scribbleStats.triangles = body.geometry.index!.count / 3 + bits.triangles; scribbleStats.figure = figure.triangles;
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !bits || !figure) return; bits.frame(dt); him.visible = !!b && b.id === "scribble"; if (!b || b.id !== "scribble") { act = ""; figure.show(null); return; }
      const run = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (run > 0) { dx = (b.pos[0] - x) / run; dy = (b.pos[1] - y) / run; dz = (b.pos[2] - z) / run; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; else steps += Math.hypot(dx, dz) * run; x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } }
      const was = act; act = b.act; bossSize.scribble!.shade = b.act === "enter" ? 0.4 + 1.15 * soft(k) : b.act === "slip" ? 0.05 : NOBOX.has(b.act) ? 1.15 : 1.55;
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-10 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0; const whirl = b.act === "tangle" ? Math.PI * 4 * soft(k * 1.15) : b.act === "pack" ? Math.PI * 4 * soft(k) : b.act === "untangle" ? -Math.PI * 2 * soft((k - 0.25) / 0.5) : 0, hop = b.act === "pack" ? 0.8 * sin(k * Math.PI) : 0;
      const caught = CAUGHT.has(b.act), size = caught ? JAIL.size : Math.max(SMALL, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, BALL * size, 1.7 * size, size, time);
      else if (b.act === "flying") { place(rows, px, py + BALL * size * 0.5, pz, yaw + spun, -spun * 0.7, 0, size, size, size); for (const i of [0, 4, 8]) rows[i + 3] -= rows[i + 1] * BALL * 0.5; }
      else if (caught) { const n = jail, nx = sin(n.turn), nz = -Math.cos(n.turn), u = b.act === "slip" ? k : 0, out = n.d / 2 - JAIL.in + 3.9 * soft((u - SLIP.from) / (SLIP.to - SLIP.from)), away = soft((u - SLIP.pack) / 0.17); place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up * (1 - soft((u - 0.4) / 0.12)) + 0.8 * sin(away * Math.PI), n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn + away * 9, 0, 0, size, size, size); }
      else place(rows, px, py + hop, pz, yaw + whirl, 0, 0, size, size, size);
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true;
      draw.x = Math.floor(time * PAGES) % 3; const sy = sin(yaw), cy = Math.cos(yaw), tick = Math.floor(time / HELD), left = b.x.left ?? 4;
      draw.z = b.act === "enter" && k < 0.86 ? k / 0.86 : 9;
      if (tick !== beat || fresh) {
        beat = tick; const v = Math.hypot(dx, dz) * 60, goal = want(b, time, tick, { steps: steps / size, speed: v / size, sx: v > 0.3 ? (cy * dx - sy * dz) * 60 / v : 0, sz: v > 0.3 ? (sy * dx + cy * dz) * 60 / v : 1 });
        if (NOBOX.has(b.act)) goal.box = goal.pen = 0; if (left <= 0) goal.pen = 0; if (b.act === "pack" && k < 0.4) goal.box = 1;
        const tx = b.x.tx, tz = b.x.tz; if (tx !== undefined && ["still", "walk", "ready", "admire", "stare", "stamp", "sorry"].includes(b.act)) { const a = turn(Math.atan2(tx - b.pos[0], tz - b.pos[2]) - yaw), far = Math.hypot(tx - b.pos[0], tz - b.pos[2]); goal.gaze[0] = clamp(sin(a) * 1.25, -1, 1); goal.gaze[1] = clamp(-1.9 / Math.max(1, far) * 2.4, -1, -0.12); goal.turn += clamp(a, -0.5, 0.5) * 0.7; }
        toward(now, goal, first || (fresh && SNAP.has(b.act)) ? 1 : b.act === "tangled" || b.act === "stamp" ? 0.7 : 0.55); pose(now);
      }
      // In these two the crayon does not wait for the next pose.
      if (b.act === "draw") { const [wx, wz] = tipOf(b), ox = (wx - px) / size, oz = (wz - pz) / size; aimPen(cy * ox - sy * oz, 0.02, sy * ox + cy * oz, [-1.25 + 0.12 * sin(time * 9), 2.0, 1.0]); }
      if (b.act === "enter" && k < 0.86) { const u = clamp(k / 0.86), p = birth(Math.min(1, u / 0.6)), n = u < 0.6 ? p : [1.2 * sin(u * 30), 1.4 + 2.4 * (1 - u) * 2.2 * (0.5 + 0.5 * Math.cos(u * 22)), 1.1], out = 1.0; way.set(n[0] * 0.5, 0.75, n[2] * 0.5 + 0.35).normalize(); q.setFromUnitVectors(UP, stretch.copy(way).negate()); bones[BONE.crayon].compose(at.set(n[0] * out + way.x * CRAYON.half, n[1] + way.y * CRAYON.half, n[2] * out + way.z * CRAYON.half), q, one); }
      // The kick: `left` counts already without the crayon that breaks. So it is seen leaving the box, and the place stays empty.
      form.z = left; if (b.act === "snap" && was !== "snap" && !first) { brow.copy(him.matrix); if (left > 0 || now.pen < 0.5) { brow.multiply(bones[BONE.box]); snap(brow.multiply(new Matrix4().makeTranslation((left - 1.5) * 0.23, 0.75, 0)), 0.52, sy, cy, 1); } else snap(brow.multiply(bones[BONE.crayon]), 1, sy, cy, -1); }
      fly(dt); shavings(b, k, px, py, pz); figure.show(stand(b, time));
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); bits?.dispose(); figure?.dispose(); grain?.dispose(); pictures?.dispose(); him.clear(); root.clear(); root.add(him); body = null; bits = null; figure = null; grain = pictures = null; act = ""; },
  };
}
