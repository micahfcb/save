/** Mister Blank, as the boss. His acts and `x`: sim/bosses/blank.ts. The puddles, the white-out and the flood belong to the world (worlds/coloringbook). One draw call. */
import { Mesh, type ShaderMaterial, type Matrix4, type Vector4 } from "three";
import { Group } from "three";
import type { Boss, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { inkMaterial } from "../worlds/coloringbook/ink.ts";
import { draw, FROM, JOINT, TALL } from "./blank/model.ts";
import { bend, pose, rest, type Face, type Pose } from "./blank/poses.ts";

/** A new pose 12 times a second, as everybody in this game. */
const HELD = 1 / 12, STEP = 1 / 60;
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.6, side: -1.05, up: 0.42, size: 0.7 };
bossSize.blank = { shade: 0.95, high: 3.2, wide: 0.9 };

export const faceOf = (b: Pick<Boss, "act" | "t">): Face => (b.act === "color" || b.act === "glad" || b.act === "jailed" || b.act === "cheer" ? "smile" : b.act === "dizzy" || b.act === "carried" || b.act === "flying" || (b.act === "hurt" && b.t < 0.7) ? "dizzy" : "cross");
/** How far the colour stands in his four parts now. */
export function fillOf(b: Boss, to: Vector4): void {
  const x = b.x ?? {}, level = (n: number) => {
    const c = x[`c${n}`] ?? 0, k = b.dur > 0 ? Math.min(1, b.t / b.dur) : 1;
    if (c === 2) return k * (2 - k) * 0.98 + 0.02;
    if (b.act === "scrub" && x.part === n) return 1 - 0.35 * k - 0.05 * Math.sin(b.t * 15);
    // The kick: all of it bursts off him at once. After the third one it stays.
    if (b.act === "hurt" && b.stage < 3) return c ? Math.max(0, 1 - b.t / 0.35) : 0;
    if (b.act === "fuss" && x.demo && n === 1) return c ? Math.max(0, 1 - (b.t / b.dur) * 2.1) : 0;
    return c ? 1 : 0;
  };
  to.set(level(1), level(2), level(3), level(4));
}
export function createBlank(): ScenePart {
  const root = new Group(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], now: Pose = rest(); root.name = "blank";
  let body: Mesh | null = null, ink: ShaderMaterial | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, way = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0;
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return;
      ink = inkMaterial({ parts: JOINT.length, figure: true, fill: FROM, line: 1.15 }); body = new Mesh(draw(tier !== "low"), ink); body.name = "blank"; body.frustumCulled = false; body.matrixAutoUpdate = false; root.add(body);
    },
    frame(dt, state, _events, alpha, time) {
      const b = state.boss; if (!body || !ink) return; body.visible = !!b; if (!b) { act = ""; return; }
      // The rules run 60 times a second. Between two steps he is shown a little behind.
      const steps = Math.round((state.time - last) / STEP), late = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD); last = state.time;
      if (first) { [x, y, z] = b.pos; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 0.9) dx = dy = dz = 0; way += Math.hypot(b.pos[0] - x, b.pos[2] - z); [x, y, z] = b.pos; }
      if (fresh) { if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-14 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      const size = Math.max(0.42, b.size), px = x - dx * late, py = y - dy * late, pz = z - dz * late, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, TALL * size, 1.2 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + TALL * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (b.act === "jailed") { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, JAIL.size, JAIL.size, JAIL.size); }
      else {
        // He hops while he is happy, gets thin and long when he giggles, and jumps when the ball hits him.
        const hop = b.act === "glad" ? 0.24 * Math.abs(Math.sin(b.t * 3.6)) : b.act === "hurt" ? 1.1 * Math.max(0, Math.sin(Math.min(1, b.t / 0.55) * Math.PI)) : b.act === "enter" ? 0.12 * Math.abs(Math.sin(b.t * 12)) : 0, squash = b.act === "color" ? 0.05 * Math.sin(time * 24) : b.act === "glad" ? 0.05 * Math.cos(b.t * 7.2) : 0;
        place(rows, px, py + hop, pz, yaw, 0, 0, size * (1 - squash * 0.6), size * (1 + squash), size * (1 - squash * 0.6));
      }
      const r = rows; body.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); body.matrixWorldNeedsUpdate = true; fillOf(b, ink.uniforms.uFill.value as Vector4);
      if (tick !== beat || fresh) { beat = tick; bend(ink.uniforms.uPart.value as Matrix4[], now, pose(b.act, b.t, b.dur > 0 ? Math.min(1, b.t / b.dur) : 0, way, b.act === "walk" ? Math.min(1, Math.hypot(dx, dz) * 24) : 0, time, faceOf(b), b.x?.part ?? 0), first ? 1 : 0.6); }
    },
    clear() { body?.geometry.dispose(); ink?.dispose(); root.clear(); body = null; ink = null; act = ""; },
  };
}
export const view: BossView = { tall: true, wide: 1 };
