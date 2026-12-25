/**
 * The pepper plants. A ripe pepper hangs at the height of a kick. When it is taken, the stem springs up, and a small green one grows there.
 *
 * What it reads: `PropState.on` 1 a ripe one hangs here, 0 it is gone; `left` 0 to 1 how far the new one has grown.
 * A pepper that flies is a part of the boss whose id begins with "pepper" and whose act is "fly". Its `pos` is the middle of the pepper.
 */
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3, type ShaderMaterial } from "three";
import type { GameState, WorldSpec } from "../../../contract.ts";
import { put } from "../../home/models.ts";
import { FOOT, HANG, pepper, stem } from "./things.ts";

/** Peppers that can be in the air at once, half the length of a pepper, and how large a new one is. */
const FLYING = 3, HALF = 0.78, BUD = 0.22;
const soft = (k: number) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };

export function createPeppers(spec: WorldSpec, cloth: ShaderMaterial, fine: boolean): { meshes: InstancedMesh[]; frame(dt: number, state: GameState, time: number): void; dispose(): void } {
  const spots = spec.props.filter((p) => p.kind === "pepper"), all = spots.length + FLYING, fruit = new InstancedMesh(pepper(fine), cloth, all), stems = new InstancedMesh(stem(fine), cloth, spots.length), look = new Color(1, 0, 0);
  fruit.name = "peppers"; stems.name = "stems"; for (let i = 0; i < all; i++) fruit.setColorAt(i, look); for (let i = 0; i < spots.length; i++) stems.setColorAt(i, look); for (const m of [fruit, stems]) m.frustumCulled = false;
  /** Seconds since a pepper was taken, and since one got ripe. How ripe it looks, and how much it calls. */
  const taken = spots.map(() => 9), ripe = spots.map(() => 9), was = spots.map(() => 1), red = spots.map(() => 1), call = spots.map(() => 0), last = Array.from({ length: FLYING }, () => new Vector3(0, -99, 0)), way = Array.from({ length: FLYING }, () => new Vector3(0, 0, -1));
  const at = new Matrix4(), bend = new Matrix4(), hang = new Matrix4(), size = new Matrix4(), turn = new Quaternion(), spin = new Quaternion(), down = new Vector3(0, -1, 0), here = new Vector3(), step = new Vector3(), one = new Vector3(1, 1, 1), half = new Matrix4().makeTranslation(0, HALF, 0);
  return {
    meshes: [stems, fruit],
    frame(dt, state, time) {
      spots.forEach((p, i) => {
        const now = state.props.find((x) => x.id === p.id), on = (now?.on ?? 1) > 0.5 ? 1 : 0; if (on !== was[i]) { (on ? ripe : taken)[i] = 0; was[i] = on; } else { taken[i] += dt; ripe[i] += dt; }
        red[i] = on ? red[i] + (1 - red[i]) * (1 - Math.exp(-9 * dt)) : 0; call[i] += ((state.prop === p.id ? 1 : 0) - call[i]) * (1 - Math.exp(-14 * dt));
        // Without its load the stem springs up, and it bends down again while the new one gets heavy.
        const load = on ? 1 : soft(now?.left ?? 0), up = on ? 0 : 0.34 * (1 - load) - Math.exp(-taken[i] * 4) * Math.cos(taken[i] * 19) * 0.30, pop = 1 + 0.28 * Math.exp(-ripe[i] * 6) * Math.sin(ripe[i] * 17);
        at.copy(put(p.pos[0], 0, p.pos[2] + FOOT)).multiply(bend.makeRotationX(-up)); stems.setMatrixAt(i, at);
        // It hangs straight down from the bent stem and sways a little.
        hang.copy(at).multiply(size.makeTranslation(HANG[0], HANG[1], HANG[2])); here.setFromMatrixPosition(hang); const k = on ? pop : BUD + (0.86 - BUD) * load, sway = 0.07 * Math.sin(time * 1.4 + i * 2) + 0.10 * call[i] * Math.sin(time * 11);
        fruit.setMatrixAt(i, at.makeRotationY(-Math.PI / 2 - 0.5 * Math.sin(i * 2.4 + 1)).multiply(bend.makeRotationZ(sway)).multiply(size.makeScale(k, k, k)).setPosition(here)); fruit.setColorAt(i, look.setRGB(red[i], call[i] * (0.5 + 0.5 * Math.sin(time * 9)), 0));
      });
      const flying = (state.boss?.parts ?? []).filter((q) => q.id.startsWith("pepper") && q.act === "fly");
      for (let i = 0; i < FLYING; i++) {
        const part = flying[i], index = spots.length + i; if (!part) { fruit.setMatrixAt(index, at.makeScale(0, 0, 0).setPosition(0, -9, 0)); last[i].y = -99; continue; }
        // The tip goes first, and it rolls around its length.
        here.set(...part.pos); if (last[i].y < -50) way[i].set(Math.sin(part.heading), 0, -Math.cos(part.heading)); else if (step.copy(here).sub(last[i]).lengthSq() > 1e-6) way[i].copy(step).normalize(); last[i].copy(here);
        turn.setFromUnitVectors(down, way[i]).multiply(spin.setFromAxisAngle(down, time * 13)); fruit.setMatrixAt(index, at.compose(here, turn, one).multiply(half)); fruit.setColorAt(index, look.setRGB(1, 0.25, 0));
      }
      fruit.instanceMatrix.needsUpdate = stems.instanceMatrix.needsUpdate = fruit.instanceColor!.needsUpdate = true;
    },
    dispose() { for (const m of [fruit, stems]) { m.geometry.dispose(); m.dispose(); } },
  };
}
