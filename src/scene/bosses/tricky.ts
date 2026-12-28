/**
 * Tricky Tops: a blue plush triceratops, very proud of his three horns. One draw call. The figure: tricky/model.ts, his joints: tricky/rig.ts, his poses: tricky/poses.ts.
 * His acts are told in sim/bosses/tricky.ts. `x.caps` pillows sit on his horns. The heaps, the red pillow, the feathers and all signs on the ground belong to the world: worlds/blanketvalley/pillows.ts.
 */
import { type DataTexture, Group, Mesh } from "three";
import type { GameState, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { type Shared, share } from "../share.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { drawFleece } from "../worlds/blanketvalley/fleece.ts";
import { drawBoss, trickyMaterial, trickyUniforms } from "./tricky/model.ts";
import { SNAP, clamp, want } from "./tricky/poses.ts";
import { calmPose, createRig, toward, type Pose } from "./tricky/rig.ts";

const HELD = 1 / 12, STEP = 1 / 60, HIGH = 2.7;
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.7, side: -1.05, up: 0.5, size: 0.72 };
bossSize.tricky = { shade: 1.15, high: 3.4, wide: 1.2 };

export function createTricky(): ScenePart {
  const root = new Group(), own = trickyUniforms(), rig = createRig(own), now: Pose = calmPose(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0]; root.name = "tricky";
  let body: Mesh | null = null, curls: Shared<DataTexture> | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, run = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0;
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; const layers = tier === "high" ? 11 : tier === "mid" ? 7 : 3; curls = share("fleece curls", () => drawFleece(tier === "high" ? 512 : 256)); own.uCurls.value = curls.value; own.uLook.value.z = 1 / layers;
      body = new Mesh(drawBoss(tier !== "low", layers), trickyMaterial(own, "boss")); body.name = "tricky"; body.frustumCulled = false; body.matrixAutoUpdate = false; root.add(body); rig.pose(now, 0);
    },
    frame(dt, state: GameState, _events, alpha, time) {
      const b = state.boss; if (!body) return; if (!b || b.id !== "tricky") { body.visible = false; act = ""; return; } body.visible = true;
      // The rules run 60 times a second. Between two steps he is shown a little behind.
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD); last = state.time;
      if (first) { [x, y, z] = b.pos; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 1.2) dx = dy = dz = 0; else run += Math.hypot(b.pos[0] - x, b.pos[2] - z); [x, y, z] = b.pos; }
      if (fresh) { if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-14 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0;
      if (tick !== beat || fresh) {
        beat = tick; const to = want(b, time, tick, run), red = b.parts?.[0];
        // He looks at whoever is played, or at the red pillow as soon as somebody holds it.
        if (["still", "trot", "eye"].includes(b.act)) { const u = state.units.find((o) => o.id === state.active), p = red?.act === "held" ? red.pos : u?.pos; if (p) to.gaze[0] = clamp(Math.sin(Math.atan2(p[0] - x, p[2] - z) - yaw) * 1.4, -1, 1); }
        toward(now, to, first || (fresh && SNAP.has(b.act)) ? 1 : 0.6); rig.pose(now, b.x.caps ?? 0, b.act === "hurt" ? b.t : 1);
      }
      const size = Math.max(0.42, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, HIGH * size, 1.5 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + HIGH * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (b.act === "jailed") { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, JAIL.size, JAIL.size, JAIL.size); }
      else place(rows, px, py, pz, yaw, 0, 0, size, size, size);
      const r = rows; body.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); body.matrixWorldNeedsUpdate = true; own.uLook.value.y = time * 0.9;
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); curls?.dispose(); root.clear(); body = null; curls = null; act = ""; },
  };
}
export const view: BossView = {
  tall: true, wide: 1.4, slim: { back: 3, lean: 0.4 },
  // The show: the partner holds the red pillow before the heap, he scrapes his foot and runs, and sticks.
  stage: { at: [-1.6, 1.3, -1], headings: [0, 0.3, -0.3, 0.5, -0.5], keep: [[0, 0, -7], [-3.4, 0, 4], [-2.2, 0, 1]], climb: 0.24, fit: [11, 12.5], go: 0.8, back: 0.9, until: 5.0 },
  // From the first look at the red pillow until he sticks the camera looks straight along his way: he is far off, the hero in the middle, the heap in front.
  sheet(b, hero, upright) {
    if (b.x.demo) return null; const red = b.parts?.[0], heap = b.parts?.[b.x.pile || 1]; if (!["eye", "feint", "scrape", "charge", "stuck"].includes(b.act) && red?.act !== "held") return null;
    const to: [number, number] = b.act === "stuck" ? [b.pos[0], b.pos[2]] : [((heap?.pos[0] ?? 0) + b.pos[0]) * 0.4, -0.5]; return { turn: 0, back: upright ? 5.5 : 2.6, climb: 0.13, at: to, lean: upright ? 0.6 : 0.55, most: 6 };
  },
};
