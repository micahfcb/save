/**
 * Things of a world that change their place when a hero kicks or pulls them: doors on a hinge (kind "door") and walls that lie flat
 * until a tab is pulled (kind "tab"). This part turns the state of the rules into places, and adds what the eye needs: a swing past
 * the end, a tremble after a hit, and a pulse on the one that would move now. The world brings the shape and the material.
 *
 * Shape of a door: the hinge is the origin and the leaf reaches along +x. Shape of a wall with a tab: the middle of its foot is the
 * origin, the front looks along +z, and it falls over backwards.
 */
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, type BufferGeometry, type Material } from "three";
import type { GameEvent, GameState, PropSpec, WorldSpec } from "../../contract.ts";
import { put } from "./models.ts";

export type Moving = {
  spec: PropSpec;
  /** Its place in this frame. */
  at: Matrix4;
  /** 0 is `off`, 1 is `on`. It swings a little past both ends. */
  k: number;
  /** 0 to 1: a kick or a pull would move this one now. */
  ready: number;
  /** Seconds since something bounced off it. */
  hit: number;
};

/** All doors and tabs of a world, in the order of its props. Call `frame` before you read them. */
export function createMoving(spec: WorldSpec): { things: Moving[]; frame(dt: number, state: GameState, events: GameEvent[]): void } {
  const things: Moving[] = spec.props.filter((p) => p.solid).map((p) => ({ spec: p, at: new Matrix4(), k: p.start ? 1 : 0, ready: 0, hit: 9 })), rest = things.map(() => 9), tip = new Matrix4();
  /** The direction of a door leaf, as a turn around y that takes +x there. */
  const leaf = (p: PropSpec, side: "off" | "on") => { const at = p.solid![side]!.pos; return Math.atan2(p.pos[2] - at[2], at[0] - p.pos[0]); };
  const doors = things.map(({ spec: p }) => { if (p.kind !== "door") return null; const from = leaf(p, "off"), d = leaf(p, "on") - from; return { from, turn: Math.atan2(Math.sin(d), Math.cos(d)) }; });
  function place(t: Moving, i: number): void {
    const door = doors[i], { pos, solid } = t.spec;
    if (door) { t.at.makeRotationY(door.from + door.turn * t.k).setPosition(pos[0], pos[1], pos[2]); return; }
    const pose = solid!.on ?? solid!.off!, up = solid!.on ? t.k : 1 - t.k; t.at.copy(put(pose.pos[0], pose.pos[1], pose.pos[2], pose.turn)).multiply(tip.makeRotationX((up - 1) * Math.PI / 2));
  }
  things.forEach(place);
  return {
    things,
    frame(dt, state, events) {
      things.forEach((t, i) => {
        const now = state.props.find((x) => x.id === t.spec.id)?.on ?? 0, ends = now <= 0 || now >= 1; rest[i] = ends ? rest[i] + dt : 0; t.hit += dt;
        t.k = now + (now >= 1 ? 1 : now <= 0 ? -1 : 0) * Math.exp(-rest[i] * 7) * Math.sin(rest[i] * 24) * 0.1; t.ready += ((state.prop === t.spec.id ? 1 : 0) - t.ready) * (1 - Math.exp(-14 * dt));
        const { solid } = t.spec, pose = now > 0.5 ? solid!.on : solid!.off;
        if (pose && solid!.bouncy) for (const e of events) if ((e.type === "bounce" || e.type === "ballBounce") && Math.hypot(e.pos[0] - pose.pos[0], e.pos[2] - pose.pos[2]) < solid!.w / 2 + 0.9) t.hit = 0;
        place(t, i);
      });
    },
  };
}

/**
 * One draw call for all things that share a shape. The shader reads `attribute vec4 aMove`: x is `k`, y `ready`, z seconds since the
 * last hit, w a number of its own. Call `update` after `createMoving().frame`.
 */
export function movingMesh(things: Moving[], shape: BufferGeometry, material: Material): { mesh: InstancedMesh; update(): void } {
  const mesh = new InstancedMesh(shape, material, things.length), move = new InstancedBufferAttribute(new Float32Array(things.length * 4), 4); move.setUsage(DynamicDrawUsage); shape.setAttribute("aMove", move); mesh.frustumCulled = false;
  const update = () => { things.forEach((t, i) => { mesh.setMatrixAt(i, t.at); move.setXYZW(i, t.k, t.ready, t.hit, i); }); mesh.instanceMatrix.needsUpdate = true; move.needsUpdate = true; };
  update(); return { mesh, update };
}
