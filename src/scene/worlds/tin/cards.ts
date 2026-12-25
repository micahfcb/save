/**
 * The walls of card that fold up, in all their states: flat, up, scorched where lava has hit them, and burned down to a stub with ash. The lump itself belongs to the robot (bosses/robot.ts).
 * The rules say which one (PropState.lava). This part adds the time between: the scorch spreads, and the hole eats its way outward.
 */
import { DynamicDrawUsage, InstancedBufferAttribute, Matrix4, type InstancedMesh, type Texture } from "three";
import type { GameEvent, GameState, WorldSpec } from "../../../contract.ts";
import { createMoving, movingMesh } from "../../home/moving.ts";
import { put } from "../../home/models.ts";
import { createCast } from "./cast.ts";
import { toy } from "./toy.ts";
import { buildCard } from "./town.ts";

/** Seconds until the scorch has its size, until the edge of the hole is cold, and until a wall is burned. Then until a new sheet has dropped to the ground, and from how high in meters. */
const SWELL = 0.35, COOL = 1.3, BURN = 1.5, DROP = 0.45, ABOVE = 1.6;
export function createCards(spec: WorldSpec, print: Texture, grain: Texture): { meshes: InstancedMesh[]; frame(dt: number, state: GameState, events: GameEvent[]): void; dispose(): void } {
  const moving = createMoving(spec), { w, h } = spec.props[0].solid!, shape = buildCard(w, h), material = toy(print, grain, { MOVES: "1" }), cards = movingMesh(moving.things, shape, material); cards.mesh.name = "cards";
  /** x: 0 to 1 how far the scorch has spread, y: 0 to 1 how far the wall is burned, z: 0 to 1 how hot it still is. */
  const lava = new InstancedBufferAttribute(new Float32Array(moving.things.length * 3), 3); lava.setUsage(DynamicDrawUsage); shape.setAttribute("aLava", lava);
  const cast = createCast(moving.things, w, h), up = moving.things.map(({ spec: p }) => { const { pos, turn } = p.solid!.on!; return put(pos[0], pos[1], pos[2], turn); }), flat = up.map((m) => m.clone().multiply(new Matrix4().makeRotationX(-Math.PI / 2))), low = new Matrix4();
  /** Seconds since a new sheet came in the place of a burned one. */
  const fresh = moving.things.map(() => DROP);
  return {
    meshes: [cast.mesh, cards.mesh],
    frame(dt, state, events) {
      moving.frame(dt, state, events);
      moving.things.forEach((t, i) => {
        const now = state.props.find((p) => p.id === t.spec.id)?.lava ?? 0, before = lava.getY(i), scorch = now ? Math.min(1, lava.getX(i) + dt / SWELL) : 0, burnt = now > 1 ? Math.min(1, before + dt / BURN) : 0;
        const hot = !now ? 1 : now > 1 && burnt < 1 ? 1 : Math.max(0, lava.getZ(i) - dt / COOL); lava.setXYZ(i, scorch, burnt, hot);
        // A burned wall does not fall over. Its stub stays where it stood.
        if (now > 1) t.at.copy(up[i]);
        // A new sheet drops down flat. It never stands there first, whatever the rules say about `on` in the same step.
        fresh[i] = now < 2 && before > 0 ? 0 : fresh[i] + dt;
        if (now < 2 && fresh[i] < DROP) { const left = 1 - fresh[i] / DROP; t.at.copy(flat[i]); t.at.elements[13] += ABOVE * left * left; }
      });
      lava.needsUpdate = true; cards.update(); cast.update((i) => low.makeScale(1, 1 - 0.95 * lava.getY(i), 1));
    },
    dispose() { cards.mesh.dispose(); shape.dispose(); material.dispose(); cast.dispose(); },
  };
}
