/**
 * Grumpy Gift: a present on two legs in striped stockings, with a face on its paper. When he has pulled his legs in and the lid down, he is one of the boxes, to the last dot.
 * Three draw calls: he, all boxes, and scraps of paper. The present: gift/model.ts, its joints: gift/rig.ts, its poses: gift/moves.ts, the boxes: gift/boxes.ts. His acts are told in sim/bosses/gift.ts.
 *
 * In the box (acts dance, guess, fooled) sits a small fellow of plain card, the same that is left when all of the paper is gone. He is drawn only when he shows himself: he peeps out, he laughs, he moves to another box.
 */
import { type DataTexture, Group, Matrix4, Mesh, Vector3 } from "three";
import type { Boss, GameState, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { shadeUnder } from "../kit.ts";
import { type Shared, share } from "../share.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { drawGrain } from "../worlds/chalk/grain.ts";
import { type Boxes, createBoxes, type Stand } from "./gift/boxes.ts";
import { BONE, drawBoss, giftMaterial, giftUniforms } from "./gift/model.ts";
import { clamp, ENTER, RIP, SHUT, sin, SNAP, soft, spring, want, wantSmall } from "./gift/moves.ts";
import { calmPose, createRig, toward, type Pose } from "./gift/rig.ts";

const HELD = 1 / 12, STEP = 1 / 60, TALL = 2.8, BOXES = 5, INSIDE = new Set(["dance", "guess", "fooled"]);
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.6, side: -1.05, up: 0.5, size: 0.8 };
/** The small fellow: his size, and how high he comes out of the box when he peeps and when he waves. */
const SMALL = { size: 0.62, peep: 0.78, wave: 1.18 };
const SHADE = 1.35, low = (b: Boss) => 3 - clamp(b.x.left ?? 3, 0, 3);
bossSize.gift = { shade: SHADE, high: 3.4, wide: 1.0 };
export const giftStats = { calls: 0, triangles: 0 };

export function createGift(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "gift"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const own = giftUniforms(), rig = createRig(own), now: Pose = calmPose(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], inverse = new Matrix4(), m4 = new Matrix4(), v = new Vector3(), was = Array.from({ length: BOXES }, () => ({ act: "", x: 0, z: 0, tip: 0, lean: 0 }));
  let body: Mesh | null = null, grain: Shared<DataTexture> | null = null, boxes: Boxes | null = null, jail: WorldSpec["jail"], act = "", mode = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, run = 0, fired = 0, last = 0, few = false, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0;
  const once = (bit: number, when: boolean) => when && !(fired & bit) ? ((fired |= bit), true) : false;

  /** The row. It gives the stand of the box that he is in. */
  function row(b: Boss, dt: number, time: number): Stand | null {
    if (!boxes || !b.parts) return null; let mine: Stand | null = null; const tick = Math.floor(time / HELD) * HELD, count = b.x.n ?? 0;
    b.parts.forEach((p, i) => {
      const w = was[i], fresh = w.act !== p.act; w.act = p.act; if (p.act === "none" || i >= count) { w.x = p.pos[0]; w.z = p.pos[2]; return; }
      const vx = (p.pos[0] - w.x) / Math.max(dt, STEP), vz = (p.pos[2] - w.z) / Math.max(dt, STEP), fast = Math.hypot(vx, vz) < 20; w.x = p.pos[0]; w.z = p.pos[2];
      const s: Stand = { x: p.pos[0], y: p.pos[1], z: p.pos[2], yaw: Math.PI - p.heading, size: b.size, look: p.act === "burst" && b.act === "found" && !b.x.demo ? Math.max(0, low(b) - 1) : low(b) }, k = clamp(p.t / Math.max(0.01, p.dur)), c = Math.cos(s.yaw), n = Math.sin(s.yaw);
      if (p.act === "burst") { if (fresh) boxes!.bits.burst(1, s.x, 0.9, s.z, few ? 4 : 8, 3.2, 4, 0.17, 1.2, 3); boxes!.burst(i, k, s); return; }
      if (p.act === "fall") { const g = 1 - k; s.y = 9 * (1 - k * k * 0.98 - 0.02 * k) * (g > 0 ? 1 : 0); s.tip = 0.2 * g * (i % 2 ? 1 : -1); s.tall = 1.08; s.lid = 0.3 * k; }
      else {
        // The landing, for a moment after the fall and after each hop.
        const settled = p.act === "sit" ? spring(p.t / 0.4) : 1; s.tall = p.pos[1] > 0.06 ? 1.05 : b.act === "dance" && b.x.move ? 0.9 : 0.72 + 0.28 * settled; if (fresh && b.act === "call") boxes!.bits.burst(1, s.x, 0.1, s.z, few ? 2 : 4, 2.6, 1.6, 0.1, 0.7, 7);
        if (b.act === "dance" && fast) { w.tip += (clamp((vx * c - vz * n) * -0.030, -0.22, 0.22) - w.tip) * Math.min(1, dt * 14); w.lean += (clamp((vx * n + vz * c) * 0.030, -0.22, 0.22) - w.lean) * Math.min(1, dt * 14); } else { w.tip *= Math.exp(-dt * 12); w.lean *= Math.exp(-dt * 12); } s.tip = w.tip; s.lean = w.lean;
        if (p.act === "giggle") { const g = sin(k * Math.PI), a = sin(tick * 47); s.tip += 0.12 * g * a; s.lid = 0.15 * g * Math.abs(a); s.tall = 1 + 0.06 * g * sin(tick * 31); s.y += 0.1 * g * Math.abs(a); }
        // The wrong one: the lid jumps up on its spring.
        if (p.act === "open") { const g = spring(p.t / 0.35); s.open = 1.9 * clamp(g, 0, 1.15); s.tall = 1 + 0.12 * (1 - clamp(g)); }
      }
      boxes!.set(i, s); shadeUnder(p.act === "fall" ? [s.x, s.y, s.z] : p.pos, 1.2 * b.size); if (i === b.x.home) mine = s;
    });
    return mine;
  }
  /** Why the small fellow shows himself now, or "". */
  function shows(b: Boss): "" | "peep" | "wave" | "laugh" | "house" { return b.act === "fooled" ? "laugh" : b.act === "guess" ? (b.x.clue >= 3 ? "wave" : b.x.clue === 2 ? "peep" : "") : b.act === "dance" && b.x.move === 3 ? "house" : ""; }

  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = mode = ""; if (body) return; few = tier === "low"; grain = share("paper grain", () => drawGrain(tier === "high" ? 8 : few ? 2 : 4)); own.uGrain.value = grain.value; body = new Mesh(drawBoss(!few), giftMaterial(own, "boss")); body.name = "gift"; body.frustumCulled = false; him.add(body); boxes = createBoxes(BOXES, tier, grain.value); root.add(boxes.root);
      giftStats.calls = 3; giftStats.triangles = body.geometry.index!.count / 3 + boxes.triangles * BOXES + boxes.bits.triangles; rig.bones[BONE.spring].makeScale(1e-4, 1e-4, 1e-4); rig.bones[BONE.ball].makeScale(1e-4, 1e-4, 1e-4);
    },
    frame(dt, state: GameState, _events, alpha, time) {
      const b = state.boss; if (!body || !boxes) return; boxes.bits.frame(dt); if (!b || b.id !== "gift") { him.visible = false; act = ""; boxes.show(); return; }
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, before = act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)), inside = INSIDE.has(b.act); last = state.time;
      if (first) { x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; else run += Math.hypot(b.pos[0] - x, b.pos[2] - z); x = b.pos[0]; y = b.pos[1]; z = b.pos[2]; }
      if (fresh) { fired = 0; if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; if (INSIDE.has(before) && !inside) yaw = aim; }
      const home = row(b, dt, time), why = inside ? shows(b) : "", shut = b.act === "shut" && k > SHUT.gone, seen = inside ? why !== "" : true; him.visible = seen;
      bossSize.gift!.shade = inside ? 0.05 : SHADE; yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-12 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      // Which paper he wears. In `found` the count goes down before the old one is off.
      own.uLook.value.x = inside ? 3 : b.act === "found" && k < RIP && !b.x.demo ? Math.max(0, low(b) - 1) : low(b); own.uLook.value.w = time * 0.9;
      if (b.act === "enter") { if (once(1, b.t > ENTER.down)) boxes.bits.burst(1, x, 0.1, z, few ? 6 : 12, 4, 2.4, 0.13, 0.8, 7); }
      if (b.act === "found" && b.parts?.length) { if (once(1, k > (b.x.demo ? 0.02 : RIP))) boxes.bits.burst(1, x, b.pos[1] + 2.4, z, few ? 12 : 26, 5.5, 5, 0.28, 1.5, 3); }
      if (b.act === "land" && once(1, true)) boxes.bits.burst(1, x, 0.1, z, few ? 6 : 12, 5, 2.2, 0.14, 0.8, 7);
      // Where he is.
      const size = Math.max(0.42, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (inside && home && why) {
        const s = home, q = SMALL.size * b.size; let hx = s.x, hy = s.y + 0.1, hz = s.z, yawed = s.yaw; const seer = state.units.find((u) => u.id === state.active); if (seer) yawed = Math.atan2(seer.pos[0] - s.x, seer.pos[2] - s.z);
        if (why === "house") { const from = b.parts![b.x.from], to = b.parts![b.x.to], u = soft((b.x.k - 0.22) / 0.56), e = clamp(b.x.k / 0.22), a = clamp((b.x.k - 0.78) / 0.22), arc = 3.4 * 4 * u * (1 - u), l = low(b); hx = from.pos[0] + (to.pos[0] - from.pos[0]) * u; hz = from.pos[2] + (to.pos[2] - from.pos[2]) * u; hy = 0.1 + 0.9 * (u > 0 && u < 1 ? 1 : u >= 1 ? 1 - a : e) + arc;
          for (const [p, i, open] of [[from, b.x.from, soft(e) * (1 - soft((b.x.k - 0.5) / 0.2))], [to, b.x.to, soft((b.x.k - 0.3) / 0.2) * (1 - soft((b.x.k - 0.84) / 0.14))]] as const) boxes.set(i, { x: p.pos[0], y: p.pos[1], z: p.pos[2], yaw: Math.PI - p.heading, size: b.size, look: l, open: 1.9 * open, tall: 1 + 0.06 * sin(b.x.k * 40) * (1 - open) * (p === to && b.x.k > 0.8 ? 1 : 0) }); }
        else { const up = why === "peep" ? SMALL.peep : SMALL.wave, g = why === "laugh" ? spring((b.t - 0.12) / 0.4) : 1, bob = why === "laugh" ? 0.10 * Math.abs(sin(time * 9)) : 0.03 * sin(time * 3); hy = s.y + (0.12 + (up + bob) * g) * b.size; boxes.set(b.x.home, { ...s, lid: (why === "peep" ? 0.50 : why === "laugh" ? 0.86 + bob : 0.72 + bob) * clamp(g, 0, 1.2), open: why === "peep" ? 0.16 : 0.35 * clamp(g, 0, 1.2) }); }
        place(rows, hx, hy, hz, yawed, 0, 0, q, q, q);
      }
      else if (inside) place(rows, px, 0, pz, 0, 0, 0, 1, 1, 1);
      else if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.7 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (b.act === "jailed") { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, JAIL.size, JAIL.size, JAIL.size); }
      else { const hop = b.act === "enter" && b.t < ENTER.down ? 10 * (1 - (b.t / ENTER.down) ** 2) : b.act === "found" ? (b.x.demo ? 1.1 : 2.2) * Math.max(0, sin(clamp(k / 0.62) * Math.PI)) : b.act === "bored" ? 0.6 * Math.max(0, sin(clamp(k * 2) * Math.PI)) : 0, whirl = b.act === "found" ? Math.PI * 2 * soft(k / 0.6) : 0; place(rows, px, py + hop, pz, yaw + whirl, 0, 0, size, size, size); }
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true;
      // The spring in the wrong box, and its snowball. Their places are told in the world.
      jack(b, inside, time); boxes.show(); if (!seen) { mode = ""; return; }
      const style = why || "big"; if (tick === beat && !fresh && style === mode) return; beat = tick;
      const goal = why ? wantSmall(why, b.t, why === "house" ? b.x.k : k, time, tick) : want(b, time, tick, run); if (shut) goal.face = 0;
      if (!why && b.x.tx !== undefined && ["still", "crouch"].includes(b.act)) goal.gaze[0] = clamp(sin(Math.atan2(b.x.tx - b.pos[0], b.x.tz - b.pos[2]) - yaw) * 1.6, -1, 1);
      toward(now, goal, first || style !== mode || (fresh && SNAP.has(b.act)) ? 1 : b.act === "enter" || b.act === "leap" || b.act === "shut" || why === "house" ? 0.85 : 0.5); mode = style; rig.pose(now);
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); boxes?.dispose(); grain?.dispose(); him.clear(); root.clear(); root.add(him); body = null; boxes = null; grain = null; act = ""; },
  };

  function jack(b: Boss, inside: boolean, time: number): void {
    const spring_ = rig.bones[BONE.spring], ball = rig.bones[BONE.ball], on = inside && b.act === "fooled" && b.x.wrong >= 0; if (!on) { spring_.makeScale(1e-4, 1e-4, 1e-4); ball.makeScale(1e-4, 1e-4, 1e-4); return; }
    const p = b.parts![b.x.wrong], thrown = b.x.throws > 0, g = spring(b.t / 0.45), yawed = Math.PI - p.heading, s = b.size, lean = thrown ? 0.5 * Math.exp(-b.x.snow * 3) : -0.35 * clamp(b.t / 1.2), long = (thrown ? 1.0 + 0.4 * sin(time * 30) * Math.exp(-3 * b.x.snow) : 1.15 - 0.45 * clamp((b.t - 0.5) / 0.9)) * clamp(g, 0.05, 1.3) * s;
    inverse.copy(him.matrix).invert(); const base = 1.2 * s; m4.makeRotationY(yawed).multiply(new4.makeRotationX(lean)).setPosition(p.pos[0], base, p.pos[2]); spring_.copy(inverse).multiply(m4).multiply(new4.makeScale(s, long, s));
    if (b.x.throws >= 2) { ball.makeScale(1e-4, 1e-4, 1e-4); return; }
    if (b.x.throws === 1) { const k = b.x.snow; v.set(b.x.snowx, 0.45 + (1 - k) * 1.8 * s + 0.6 * sin(k * Math.PI), b.x.snowz); } else v.set(0, long + 0.42 * s, 0).applyMatrix4(m4);
    ball.copy(inverse).multiply(m4.makeRotationY(yawed).multiply(new4.makeRotationX(b.x.snow * 9)).setPosition(v)); if (b.x.throws === 1 && once(4, b.x.snow > 0.88)) boxes!.bits.burst(1, b.x.snowx, 0.4, b.x.snowz, few ? 7 : 14, 3.5, 3, 0.13, 0.9, 7);
  }
}
const new4 = new Matrix4();
export const view: BossView = {
  tall: true, wide: 0.6, slim: { back: 2.4, lean: 0.35 },
  // The show: he falls down, two boxes beside him, they change places, and the partner kicks the right one.
  stage: { at: [1.4, 1.75, -6.8], headings: [0, 0.3, -0.3, 0.55, -0.55], keep: [[-3.5, 0, -6], [0, 0, -5.6], [3.5, 0, -6]], climb: 0.12, fit: [14.6, 8], go: 0.9, back: 0.9, until: 6.3, face: true },
  // The whole row is in view, and the camera stands still, or nobody could keep an eye on him.
  sheet(b, _hero, upright) { const x = b.x; if (x.demo || !(INSIDE.has(b.act) || b.act === "call" || b.act === "shut")) return null; const more = (x.n - 3) / 2, /** A little to the right, so the row stands left of the thumb buttons. */ aside = 2.2 + 1.2 * more; return { turn: x.turn, back: upright ? 5.5 + 5 * more : 2.2 + 2 * more, climb: 0.10 + 0.05 * more, at: upright ? [x.midx, x.midz] : [x.midx + Math.cos(x.turn) * aside, x.midz + Math.sin(x.turn) * aside], lean: upright ? 0.5 : 0.36, most: 5 }; },
};
