/**
 * Copycat: a dapper cat of silvered glass behind a mirror that is not one. He does all that the hero does, until he steps into the cream pie.
 * Four draw calls: he with the posts of the pane, the pane itself, the pie, and the cream that flies. The cat: copycat/model.ts, his joints: copycat/rig.ts, his poses: copycat/moves.ts, the pies (also those of the waves): copycat/pies.ts, the glass: copycat/pane.ts.
 * His acts are told in sim/bosses/copycat.ts. Of his four fine things he wears `x.left`: hat, lens, bow, moustache. The one that he has just lost flies away in `ouch`.
 */
import { type DataTexture, Group, Matrix4, Mesh, Vector3 } from "three";
import type { Boss, GameState, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { type Shared, share } from "../share.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { drawGrain } from "../worlds/chalk/grain.ts";
import { BONE, catMaterial, catUniforms, drawBoss } from "./copycat/model.ts";
import { clamp, SNAP, sin, soft, want } from "./copycat/moves.ts";
import { createPane, GLASS } from "./copycat/pane.ts";
import { createPies, type Pies } from "./copycat/pies.ts";
import { calmPose, createRig, toward, type Pose, type Wears } from "./copycat/rig.ts";

const HELD = 1 / 12, STEP = 1 / 60, TALL = 2.6, FLASH = 0.4;
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.6, side: -1.05, up: 0.5, size: 0.82 };
const LOST = [BONE.hat, BONE.lens, BONE.bow, BONE.lip], left = (b: Boss) => clamp(b.x.left ?? 4, 0, 4);
bossSize.copycat = { shade: 1.25, high: 3.7, wide: 1.1 };
export const copycatStats = { calls: 0, triangles: 0 };

export function createCopycat(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "copycat"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const own = catUniforms(), rig = createRig(own), now: Pose = calmPose(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], inverse = new Matrix4(), m4 = new Matrix4(), t4 = new Matrix4(), v = new Vector3(), wears: Wears = [true, true, true, true];
  let body: Mesh | null = null, grain: Shared<DataTexture> | null = null, pies: Pies | null = null, pane: ReturnType<typeof createPane> | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, run = 0, last = 0, rolled = 0, side = 0, goal = 0, few = false, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0;

  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; few = tier === "low"; grain = share("paper grain", () => drawGrain(tier === "high" ? 8 : few ? 2 : 4)); own.uGrain.value = grain.value; body = new Mesh(drawBoss(!few), catMaterial(own, "boss")); body.name = "copycat"; body.frustumCulled = false; him.add(body); pies = createPies(1, tier, grain.value); pane = createPane(); pane.own.uSoft.value = few ? 0.5 : 1; root.add(pies.root, pane.mesh);
      rig.pose(now, wears); copycatStats.calls = 4; copycatStats.triangles = body.geometry.index!.count / 3 + pies.triangles + pies.bits.triangles + 10;
    },
    frame(dt, state: GameState, _events, alpha, time) {
      const b = state.boss; if (!body || !pies || !pane) return; pies.bits.frame(dt); if (!b || b.id !== "copycat") { him.visible = pane.mesh.visible = false; act = ""; pies.show(); return; } him.visible = true;
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)), hero = b.x.demo || !["copy", "shine"].includes(b.act) ? null : state.units.find((u) => u.id === state.active) ?? null; last = state.time;
      if (first) { [x, y, z] = b.pos; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; else run += Math.hypot(b.pos[0] - x, b.pos[2] - z); [x, y, z] = b.pos; }
      if (fresh) { if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-14 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      for (let i = 0; i < 4; i++) wears[i] = i >= 4 - left(b);
      // Where he is.
      const size = Math.max(0.42, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.7 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (b.act === "jailed") { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, JAIL.size, JAIL.size, JAIL.size); }
      else { const top = b.act === "ouch" ? 14 * soft(k / 0.62) * 1.0 : 0, up = b.act === "ouch" ? 0.9 * sin(clamp(k / 0.5) * Math.PI) : 0; place(rows, px, py + up, pz, yaw + Math.round(14 / 6.2832) * 6.2832 * (top / 14), 0, 0, size, size, size); }
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; own.uLook.value.y = time * 0.9;
      // The pie, on wheels when it rolls.
      const p = b.parts?.[0]; if (p) { const now_ = b.x.side ?? 0; if (p.act === "rise") rolled = 0; else rolled += clamp(now_ - side, -0.2, 0.2); side = now_; pies.part(0, p, 1, { wheels: b.x.roll > 0, roll: rolled, yaw: -b.x.turn }); } pies.show();
      // The glass between them.
      const up = soft(b.x.pane ?? 0), a = pane.own, n = Math.sin(b.x.turn), c = Math.cos(b.x.turn), late = b.act === "shine" && b.t > b.dur - FLASH; a.uAt.value.set(b.x.midx, b.x.midz, b.x.turn, up); a.uOther.value = b.x.other ?? 0; a.uWay.value = b.x.way ?? 1; a.uHit.value.set((b.x.clinkx - b.x.midx) * c + (b.x.clinkz - b.x.midz) * n, 0.9, b.x.clink, 0);
      goal += (((b.x.clue || b.x.match) && b.act === "copy" ? 1 : 0) - goal) * Math.min(1, dt * 7); a.uGoal.value.set(b.x.gox, b.x.goz, goal, b.x.match); const seen = late ? sin(clamp((b.t - b.dur + FLASH) / FLASH) * Math.PI) : 0, hx = Math.sin(b.heading), hz = -Math.cos(b.heading); a.uFrom.value.set(x + hx * 1.1, 1.5, z + hz * 1.1, seen); a.uTo.value.set(x + hx * 24, 0.3, z + hz * 24, 0); pane.mesh.visible = up > 0.01 || goal > 0.01 || seen > 0.01;
      if (tick !== beat || fresh) {
        beat = tick; const to = want(b, time, tick, run, hero); if (["copy", "enter", "strut", "clean", "shine"].includes(b.act)) { const d = Math.atan2(b.x.tx - b.pos[0], b.x.tz - b.pos[2]) - yaw; to.gaze[0] = clamp(sin(d) * 1.5, -1, 1); if (b.act === "copy") to.look += clamp(turn(d), -0.5, 0.5) * 0.6; }
        toward(now, to, first || (fresh && SNAP.has(b.act)) ? 1 : 0.55); rig.pose(now, wears);
      }
      loose(b, k); posts(b, up);
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); pies?.dispose(); pane?.dispose(); grain?.dispose(); him.clear(); root.clear(); root.add(him); body = null; pies = null; pane = null; grain = null; act = ""; },
  };
  /** What he has just lost flies up and away in a high arc, spins, and is gone where it lands. */
  function loose(b: Boss, k: number): void {
    const i = 3 - left(b); if (b.act !== "ouch" || i < 0 || i > 3) return; const n = LOST[i], q = clamp(k * 1.25), away = b.x.turn + (i % 2 ? 1.1 : -1.1), far = 5.2 * q, h = 2.6 + 9 * q - 11.4 * q * q; inverse.copy(him.matrix).invert();
    rig.bones[n].copy(inverse).multiply(m4.makeRotationY(q * 9).multiply(t4.makeRotationX(q * 14)).setPosition(b.pos[0] + Math.sin(away) * far, Math.max(0.2, h), b.pos[2] - Math.cos(away) * far)).multiply(t4.makeScale(1.35 - 0.2 * q, 1.35 - 0.2 * q, 1.35 - 0.2 * q)); if (q >= 1) rig.bones[n].makeScale(1e-4, 1e-4, 1e-4);
  }
  /** The two posts that hold the glass come up out of the floor. */
  function posts(b: Boss, up: number): void {
    inverse.copy(him.matrix).invert(); for (const f of [0, 1]) { const m = rig.bones[BONE.postL + f]; if (up < 0.01) { m.makeScale(1e-4, 1e-4, 1e-4); continue; } const s = (f ? 1 : -1) * (GLASS.half + 0.25); m.copy(inverse).multiply(m4.makeRotationY(-b.x.turn).setPosition(v.set(b.x.midx + Math.cos(b.x.turn) * s, 0, b.x.midz + Math.sin(b.x.turn) * s))).multiply(t4.makeScale(0.6 + 0.4 * up, Math.max(0.02, up), 0.6 + 0.4 * up)); }
  }
}
export const view: BossView = {
  tall: true, wide: 1.4, slim: { back: 3, lean: 0.4 },
  // The show: the partner walks aside on this side of the glass, he on the other, into the pie.
  stage: { at: [0, 1.2, -1.7], headings: [0, 0.3, -0.3, 0.55, -0.55], keep: [[-2.6, 0, -5.2], [0, 0, -5.2], [3, 0, -5.2]], climb: 0.14, fit: [13.5, 10.4], go: 0.8, back: 0.9, until: 5.2 },
  // The camera looks through the pane and does not turn with the hero, so he on this side and the cat on the other side are always in the picture.
  sheet(b, hero, upright) {
    const x = b.x, p = b.parts?.[0]?.pos ?? b.pos; if (x.demo || !["strut", "copy", "shine", "cream", "clean", "ouch"].includes(b.act)) return null;
    // As long as he copies, the pie has to be seen too. Then only he counts.
    const both = ["strut", "copy", "shine"].includes(b.act), at: [number, number] = !both ? [b.pos[0], b.pos[2]] : upright ? [(b.pos[0] + p[0]) / 2, (b.pos[2] + p[2]) / 2] : [x.midx + Math.sin(x.turn) * 1.2, x.midz - Math.cos(x.turn) * 1.2];
    // In portrait the footprints can fall beyond the left or right edge. Center
    // the near pair laterally. In reverse rounds the pie is on the opposite side.
    if (upright && both && x.clue) {
      const c = Math.cos(x.turn), n = Math.sin(x.turn);
      const across = (x.gox - hero.x) * c + (x.goz - hero.z) * n;
      const pane = (x.midx - hero.x) * c + (x.midz - hero.z) * n;
      const spread = Math.abs(across - pane);
      const extra = x.other ? clamp((spread - 3.5) * 3.6, 0, 12) : 0;
      const target = x.other ? pane + .15 * (across - pane) : across * .43;
      const shift = target / .41 - ((at[0] - hero.x) * c + (at[1] - hero.z) * n);
      at[0] += shift * c;
      at[1] += shift * n;
      return { turn: x.turn, back: x.other ? 18 + extra : 14, climb: .18, at, lean: .41, most: 9 };
    }
    return { turn: x.turn, back: upright ? 8 : 3.4, climb: upright ? 0.16 : 0.12, at, lean: !both ? 0.8 : upright ? 0.55 : 0.5, most: upright || !both ? 9 : 6 };
  },
};
