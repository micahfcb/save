/**
 * Big Cheese: a wedge of cheese who wants to be a football star, with shoulders as wide as a door. His biscuits run for him.
 * Four draw calls: he, the biscuits, the piles of snow, and what flies off him. The figure: cheese/model.ts, his joints: cheese/rig.ts, his poses: cheese/moves.ts, his team: cheese/crew.ts. The ball and all signs on the snow belong to the world: worlds/snowbowl/ball.ts.
 * His acts are told in sim/bosses/cheese.ts. Of his four fine things he wears `x.left`: helmet, shoulders, shorts, gum shield. The one that he has just lost flies away in `rage`.
 */
import { type DataTexture, Group, Matrix4, Mesh } from "three";
import type { Boss, GameState, ScenePart, V3, WorldSpec } from "../../contract.ts";
import { held, holderOf, turn } from "../cast/hold.ts";
import { place } from "../cast/skeleton.ts";
import { type Shared, share } from "../share.ts";
import { bossSize } from "../size.ts";
import type { BossView } from "../views.ts";
import { drawGrain } from "../worlds/chalk/grain.ts";
import { createCrew } from "./cheese/crew.ts";
import { BONE, cheeseMaterial, cheeseUniforms, drawBoss } from "./cheese/model.ts";
import { clamp, SNAP, want } from "./cheese/moves.ts";
import { calmPose, createRig, toward, type Pose, type Wears } from "./cheese/rig.ts";

const HELD = 1 / 12, STEP = 1 / 60, HIGH = 2.6;
/** In jail: how far behind the door, how far beside its middle, how high, how large. */
const JAIL = { in: 1.7, side: -1.05, up: 0.5, size: 0.80 };
const LOST: number[][] = [[BONE.helmet], [BONE.padL, BONE.padR], [BONE.shorts], [BONE.gum]], left = (b: Boss) => clamp(b.x.left ?? 4, 0, 4);
bossSize.cheese = { shade: 1.35, high: 3.6, wide: 1.5 };
export const cheeseStats = { calls: 0, triangles: 0 };

export function createCheese(): ScenePart {
  const root = new Group(), him = new Group(); root.name = "cheese"; root.matrixAutoUpdate = him.matrixAutoUpdate = false; root.add(him);
  const own = cheeseUniforms(), rig = createRig(own), now: Pose = calmPose(), rows = new Float32Array(12), lifted: V3 = [0, 0, 0], inverse = new Matrix4(), m4 = new Matrix4(), t4 = new Matrix4(), wears: Wears = [true, true, true, true];
  let body: Mesh | null = null, grain: Shared<DataTexture> | null = null, crew: ReturnType<typeof createCrew> | null = null, jail: WorldSpec["jail"], act = "", beat = -1, yaw = 0, liftedYaw = 0, spun = 0, run = 0, last = 0, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0;
  return {
    root,
    async prepare(_setup, world, tier) {
      jail = world.jail; act = ""; if (body) return; grain = share("paper grain", () => drawGrain(tier === "high" ? 8 : tier === "low" ? 2 : 4)); own.uGrain.value = grain.value; body = new Mesh(drawBoss(tier !== "low"), cheeseMaterial(own, "boss")); body.name = "cheese"; body.frustumCulled = false; him.add(body); crew = createCrew(tier, grain.value); root.add(crew.root);
      rig.pose(now, wears); cheeseStats.calls = 3; cheeseStats.triangles = body.geometry.index!.count / 3 + crew.triangles;
    },
    frame(dt, state: GameState, _events, alpha, time) {
      const b = state.boss; if (!body || !crew) return; if (!b || b.id !== "cheese") { him.visible = false; crew.frame(null, time, 0); act = ""; return; } him.visible = true;
      const steps = Math.round((state.time - last) / STEP), rest = 1 - alpha, first = act === "", fresh = b.act !== act, aim = Math.PI - b.heading, tick = Math.floor(time / HELD), k = clamp(b.t / Math.max(0.01, b.dur)); last = state.time;
      if (first) { [x, y, z] = b.pos; dx = dy = dz = 0; yaw = aim; }
      if (steps > 0) { dx = (b.pos[0] - x) / steps; dy = (b.pos[1] - y) / steps; dz = (b.pos[2] - z) / steps; if (Math.abs(dx) + Math.abs(dz) > 1.2) dx = dy = dz = 0; else run += Math.hypot(b.pos[0] - x, b.pos[2] - z); [x, y, z] = b.pos; }
      if (fresh) { if (b.act === "carried") { lifted[0] = x; lifted[1] = 0; lifted[2] = z; liftedYaw = yaw; } act = b.act; }
      yaw += turn(aim - yaw) * (first ? 1 : 1 - Math.exp(-14 * dt)); spun = b.act === "flying" ? spun + 11 * dt : 0; for (let i = 0; i < 4; i++) wears[i] = i >= 4 - left(b);
      if (tick !== beat || fresh) {
        beat = tick; const to = want(b, time, tick, run); if (["enter", "strut", "watch", "pass", "wind"].includes(b.act)) { const p = b.parts?.[0], held_ = !p || p.act === "hand" || p.act === "none", tx = held_ ? b.x.tx : p!.pos[0], tz = held_ ? b.x.tz : p!.pos[2]; to.gaze[0] = clamp(Math.sin(Math.atan2(tx - x, tz - z) - yaw) * 1.4, -1, 1); }
        toward(now, to, first || (fresh && SNAP.has(b.act)) ? 1 : 0.55); rig.pose(now, wears);
      }
      // Where he is.
      const size = Math.max(0.42, b.size), px = x - dx * rest, py = y - dy * rest, pz = z - dz * rest, holder = b.act === "carried" ? holderOf(-1) : null;
      if (holder) held(rows, holder, state, lifted, liftedYaw, HIGH * size, 1.7 * size, size, time);
      else if (b.act === "flying") place(rows, px, py + HIGH * size * 0.35, pz, yaw + spun, -0.6, 0, size, size, size);
      else if (b.act === "jailed") { const n = jail, nx = Math.sin(n.turn), nz = -Math.cos(n.turn), out = n.d / 2 - JAIL.in; place(rows, n.pos[0] + nx * out + nz * JAIL.side, JAIL.up, n.pos[2] + nz * out - nx * JAIL.side, Math.PI - n.turn, 0, 0, JAIL.size, JAIL.size, JAIL.size); }
      else { const far = -1.25 * Math.sin(now.lie) * size; place(rows, px + Math.sin(yaw) * far, py + now.over * size, pz + Math.cos(yaw) * far, yaw, now.lie, 0, size, size, size); }
      const r = rows; him.matrix.set(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], 0, 0, 0, 1); him.matrixWorldNeedsUpdate = true; own.uLook.value.y = time * 0.9;
      loose(b, k); crew.frame(b, time, rest);
    },
    clear() { body?.geometry.dispose(); (body?.material as { dispose(): void } | undefined)?.dispose(); crew?.dispose(); grain?.dispose(); him.clear(); root.clear(); root.add(him); body = null; crew = null; grain = null; act = ""; },
  };
  /** What he has just lost flies up and away in a high arc, spins, and is gone where it lands. */
  function loose(b: Boss, k: number): void {
    const i = 3 - left(b); if (b.act !== "rage" || b.x.demo || i < 0 || i > 3) return; const q = clamp(k * 1.3), h = 1.6 + 11 * q - 12.6 * q * q; inverse.copy(him.matrix).invert();
    LOST[i].forEach((n, j) => { const away = yaw + (LOST[i].length > 1 ? (j ? -1.5 : 1.5) : i % 2 ? 0.9 : -0.9), far = 5 * q, s = q >= 1 ? 1e-4 : i === 3 ? 2 : 1.1; rig.bones[n].copy(inverse).multiply(m4.makeRotationY(q * 8).multiply(t4.makeRotationX(q * 13)).setPosition(b.pos[0] + Math.sin(away) * far, Math.max(0.2, h), b.pos[2] + Math.cos(away) * far)).multiply(t4.makeScale(s, s, s)); });
  }
}
export const view: BossView = {
  tall: true, wide: 2.2, slim: { back: 3.4, lean: 0.35 },
  // The show: he throws, the partner catches, runs past a biscuit and scores.
  stage: { at: [1.4, 1.4, -3.6], headings: [0, 0.3, -0.3, 0.5, -0.5], keep: [[0, 0, -6], [2.6, 0, 1.6], [2.6, 0, -9]], climb: 0.24, fit: [13.5, 11.5], go: 0.8, back: 0.9, until: 5.3 },
  // Whoever has the ball sees the end zone: the camera looks straight to it and does not turn with the hero.
  sheet(b, hero, upright) {
    const p = b.parts?.[0]; if (!p || b.x.demo) return null; if (b.act === "rage") return { turn: 0, back: upright ? 5 : 2.5, climb: 0.14, at: [b.pos[0], b.pos[2]], lean: 0.6, most: 8 }; if (p.act !== "held") return null;
    return { turn: 0, back: upright ? 6 : 3, climb: 0.12, at: [hero.x * 0.6, hero.z - 6], lean: upright ? 0.55 : 0.6, most: 4.5 };
  },
};
