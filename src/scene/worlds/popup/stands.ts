/** The four stands that fold, and the tabs that pull them. Each stand has its own baked light, because the lamp comes from another side. The place comes from the layout, the motion from home/moving.ts. */
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Sphere, Vector3, type BufferGeometry, type Material } from "three";
import type { GameEvent, GameState, WorldSpec } from "../../../contract.ts";
import { put } from "../../home/models.ts";
import { createMoving } from "../../home/moving.ts";
import { shadeUnder } from "../../kit.ts";
import type { Stand } from "./ground.ts";

/** Radius of the ball in which a stand stays, up or down. */
const REACH = 4.8;
const heading = (x: number, z: number) => Math.atan2(x, -z);
/** A stand looks toward its tab. So it lies down on the other side, and never covers it. */
export function plan(spec: WorldSpec): Stand[] {
  return spec.props.filter((p) => p.solid?.on).map((p) => {
    const { pos, turn } = p.solid!.on!, [x, , z] = pos, fx = Math.sin(turn), fz = -Math.cos(turn), side = (p.pos[0] - x) * fx + (p.pos[2] - z) * fz < 0 ? -1 : 1;
    return { x, z, fx: fx * side, fz: fz * side, tab: { x: p.pos[0], z: p.pos[2] } };
  });
}

export function createStands(spec: WorldSpec, stands: readonly Stand[], shapes: { stands: BufferGeometry[]; tab: BufferGeometry }, paper: { stand: Material; tab: Material }) {
  const moving = createMoving(spec), n = stands.length, moves = (count: number) => { const a = new InstancedBufferAttribute(new Float32Array(count * 4), 4); a.setUsage(DynamicDrawUsage); return a; }, tabMove = moves(n), wallMove = stands.map(() => moves(1));
  const walls = stands.map((s, i) => { const g = shapes.stands[i], m = new InstancedMesh(g, paper.stand, 1); g.setAttribute("aMove", wallMove[i]); m.setMatrixAt(0, put(s.x, 0, s.z, heading(s.fx, s.fz))); m.name = "stand"; m.boundingSphere = new Sphere(new Vector3(s.x, 1.3, s.z), REACH); return m; });
  shapes.tab.setAttribute("aMove", tabMove); const tabs = new InstancedMesh(shapes.tab, paper.tab, n); tabs.name = "tabs"; tabs.frustumCulled = false;
  stands.forEach((s, i) => { tabs.setMatrixAt(i, put(s.tab.x, 0, s.tab.z, heading(s.tab.x - s.x, s.tab.z - s.z), 1.12)); });
  return {
    meshes: [...walls, tabs], /** How far each one is up. */ up: (i: number) => moving.things[i].k,
    frame(dt: number, state: GameState, events: GameEvent[]) {
      moving.frame(dt, state, events); moving.things.forEach((t, i) => { tabMove.setXYZW(i, t.k, t.ready, t.hit, i); wallMove[i].setXYZW(0, t.k, t.ready, t.hit, i); wallMove[i].needsUpdate = true; const s = stands[i], l = Math.hypot(s.tab.x - s.x, s.tab.z - s.z), k = (0.2 + 0.6 * t.k) / l; shadeUnder([s.tab.x + (s.tab.x - s.x) * k, 0.05, s.tab.z + (s.tab.z - s.z) * k], 0.7, 0.6); }); tabMove.needsUpdate = true;
    },
    dispose() { for (const m of [...walls, tabs]) m.dispose(); },
  };
}
