/**
 * The pepper plants. A ripe pepper hangs at the height of a kick. When it is taken, the stem springs up, and a small green one grows there.
 *
 * What it reads: `PropState.on` 1 a ripe one hangs here, 0 it is gone; `left` 0 to 1 how far the new one has grown.
 * `state.peppers` are those in the air: `id` is the plant, so there is at most one from each. After `pepperSwing` a ripe one swings, because the ball flew past. It swings across the picture: along the line of sight nobody would see it.
 */
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3, type ShaderMaterial } from "three";
import type { GameEvent, GameState, WorldSpec } from "../../../contract.ts";
import { put } from "../../home/models.ts";
import { FOOT, HANG, pepper, stem } from "./things.ts";

/** Peppers that can be in the air at once, half the length of a pepper, and how large a new one is. */
const FLYING = 3, HALF = 0.78, BUD = 0.22;
/** In the air: how much larger it is, how fast it whirls (radians per second), and how far before the mouth its tip goes first again (meters). */
const LARGE = 1.3, WHIRL = 12, AIMS = 2.2;
const soft = (k: number) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };

export function createPeppers(spec: WorldSpec, cloth: ShaderMaterial, fine: boolean): { meshes: InstancedMesh[]; frame(dt: number, state: GameState, events: GameEvent[], time: number, eye: Vector3): void; dispose(): void } {
  const spots = spec.props.filter((p) => p.kind === "pepper"), all = spots.length + FLYING, fruit = new InstancedMesh(pepper(fine), cloth, all), stems = new InstancedMesh(stem(fine), cloth, spots.length), look = new Color(1, 0, 0);
  fruit.name = "peppers"; stems.name = "stems"; for (let i = 0; i < all; i++) fruit.setColorAt(i, look); for (let i = 0; i < spots.length; i++) stems.setColorAt(i, look); for (const m of [fruit, stems]) m.frustumCulled = false;
  /** Seconds since a pepper was taken, since one got ripe, and since a ball made one swing. How ripe it looks, and how much it calls. */
  const taken = spots.map(() => 9), ripe = spots.map(() => 9), swung = spots.map(() => 9), /** The line of sight when the ball made it swing. */ sight = spots.map(() => new Vector3(0, 0, -1)), was = spots.map(() => 1), red = spots.map(() => 1), call = spots.map(() => 0), /** Where the flying pepper of this plant was, and which way its tip points. */ last = spots.map(() => new Vector3()), flies = spots.map(() => 0), way = spots.map(() => new Vector3(0, 0, -1));
  const at = new Matrix4(), bend = new Matrix4(), hang = new Matrix4(), size = new Matrix4(), turn = new Quaternion(), down = new Vector3(0, -1, 0), here = new Vector3(), step = new Vector3(), big = new Vector3(), side = new Vector3(), up = new Vector3(), half = new Matrix4().makeTranslation(0, HALF, 0);
  return {
    meshes: [stems, fruit],
    frame(dt, state, events, time, eye) {
      for (const e of events) if (e.type === "pepperSwing") { const i = spots.findIndex((p) => p.id === e.id); if (i >= 0) { swung[i] = 0; const [x, , z] = spots[i].pos; sight[i].set(x - eye.x, 0, z - eye.z).normalize(); } }
      spots.forEach((p, i) => {
        const now = state.props.find((x) => x.id === p.id), on = (now?.on ?? 1) > 0.5 ? 1 : 0; if (on !== was[i]) { (on ? ripe : taken)[i] = 0; was[i] = on; } else { taken[i] += dt; ripe[i] += dt; }
        swung[i] += dt; red[i] = on ? red[i] + (1 - red[i]) * (1 - Math.exp(-9 * dt)) : 0; call[i] += ((state.prop === p.id ? 1 : 0) - call[i]) * (1 - Math.exp(-14 * dt));
        // Without its load the stem springs up, and it bends down again while the new one gets heavy.
        const load = on ? 1 : soft(now?.left ?? 0), up = on ? 0 : 0.34 * (1 - load) - Math.exp(-taken[i] * 4) * Math.cos(taken[i] * 19) * 0.30, pop = 1 + 0.28 * Math.exp(-ripe[i] * 6) * Math.sin(ripe[i] * 17);
        at.copy(put(p.pos[0], 0, p.pos[2] + FOOT)).multiply(bend.makeRotationX(-up)); stems.setMatrixAt(i, at);
        // It hangs straight down from the bent stem and sways a little.
        hang.copy(at).multiply(size.makeTranslation(HANG[0], HANG[1], HANG[2])); here.setFromMatrixPosition(hang); const k = on ? pop : BUD + (0.86 - BUD) * load, sway = 0.07 * Math.sin(time * 1.4 + i * 2) + 0.10 * call[i] * Math.sin(time * 11);
        fruit.setMatrixAt(i, at.makeRotationAxis(sight[i], 1.15 * Math.exp(-swung[i] * 1.8) * Math.sin(swung[i] * 9)).multiply(bend.makeRotationY(-Math.PI / 2 - 0.5 * Math.sin(i * 2.4 + 1))).multiply(bend.makeRotationZ(sway)).multiply(size.makeScale(k, k, k)).setPosition(here)); fruit.setColorAt(i, look.setRGB(red[i], call[i] * (0.5 + 0.5 * Math.sin(time * 9)), call[i] > 0.5 ? 0.5 : 0));
      });
      let count = spots.length;
      spots.forEach((plant, i) => {
        const p = state.peppers?.find((x) => x.id === plant.id); if (!p) { flies[i] = 0; return; } if (count >= all) return;
        here.set(...p.pos); if (!flies[i]) way[i].set(Math.sin(p.heading), 0, -Math.cos(p.heading)); else if (step.copy(here).sub(last[i]).lengthSq() > 1e-6) way[i].copy(step).normalize(); last[i].copy(here); flies[i] += dt;
        // It whirls flat in the picture, so that its whole length shows: seen from behind the hero, a pepper that flies tip first is only a red dot. Before the mouth the tip turns to him.
        const b = state.boss, aims = b && state.phase === "boss" ? 1 - soft((Math.hypot(b.pos[0] - here.x, b.pos[2] - here.z) - 1) / AIMS) : 0, a = flies[i] * WHIRL; step.copy(here).sub(eye).normalize(); side.set(-step.z, 0, step.x).normalize(); up.crossVectors(side, step);
        step.copy(up).multiplyScalar(-Math.cos(a)).addScaledVector(side, Math.sin(a)).lerp(way[i], aims * 0.6).normalize(); big.setScalar(1 + (LARGE - 1) * soft(flies[i] / 0.12) * (1 - 0.4 * aims));
        turn.setFromUnitVectors(down, step); fruit.setMatrixAt(count, at.compose(here, turn, big).multiply(half)); fruit.setColorAt(count++, look.setRGB(1, 0.25, 1));
      });
      fruit.count = count;
      fruit.instanceMatrix.needsUpdate = stems.instanceMatrix.needsUpdate = fruit.instanceColor!.needsUpdate = true;
    },
    dispose() { for (const m of [fruit, stems]) { m.geometry.dispose(); m.dispose(); } },
  };
}
