/**
 * Many alike things with one draw call: pads, bricks, lanterns, balls. Whoever is not there is not seen.
 *   const pads = createMany(piecesOf([...]), matte(), 4);  root.add(pads.mesh);  pads.show(state.boss?.parts, (p, m) => m.makeScale(1, p.act === "down" ? 0.3 : 1, 1));
 * `how` may give false: not this one. `color`: another tone for each.
 */
import { Color, InstancedMesh, Matrix4, type BufferGeometry, type Material } from "three";
import type { V3 } from "../../contract.ts";

const GONE = new Matrix4().makeScale(1e-4, 1e-4, 1e-4);
export type Many = ReturnType<typeof createMany>;
export function createMany(shape: BufferGeometry, material: Material, most: number) {
  const mesh = new InstancedMesh(shape, material, most), m = new Matrix4(), turn = new Matrix4(), tone = new Color(); mesh.frustumCulled = false; for (let i = 0; i < most; i++) mesh.setMatrixAt(i, GONE);
  return {
    mesh,
    show<P extends { pos: Readonly<V3>; heading?: number }>(parts: readonly P[] | undefined, how?: (p: P, m: Matrix4, i: number) => Matrix4 | false | void) {
      for (let i = 0; i < most; i++) {
        const p = parts?.[i]; if (!p) { mesh.setMatrixAt(i, GONE); continue; }
        m.identity();
        if (how?.(p, m, i) === false) { mesh.setMatrixAt(i, GONE); continue; }
        if (p.heading) m.premultiply(turn.makeRotationY(-p.heading)); m.elements[12] += p.pos[0]; m.elements[13] += p.pos[1]; m.elements[14] += p.pos[2]; mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    color(i: number, c: string) { mesh.setColorAt(i, tone.set(c)); mesh.instanceColor!.needsUpdate = true; },
    dispose() { shape.dispose(); material.dispose(); mesh.dispose(); mesh.removeFromParent(); },
  };
}
