/** Soft steam from the funnel, or an arcing puff toward the warned spot. */
import { Group, InstancedMesh, Matrix4, MeshBasicMaterial, SphereGeometry, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";

export function createSteam(fine: boolean) {
  const root = new Group(), count = fine ? 9 : 5, turn = new Matrix4(), scale = new Vector3();
  const material = new MeshBasicMaterial({ color: "#fff3d8", transparent: true, depthWrite: false, opacity: 0.62 });
  const puffs = new InstancedMesh(new SphereGeometry(1, fine ? 12 : 7, fine ? 8 : 5), material, count);
  puffs.name = "funnel steam";
  puffs.frustumCulled = false;
  puffs.renderOrder = 3;
  root.add(puffs);
  root.scale.setScalar(0.001);
  return {
    root,
    frame(origin: V3, direction: V3, age: number, strength: number, target?: V3) {
      root.visible = strength > 0.005;
      if (!root.visible) return;
      root.scale.setScalar(1);
      const burn = Math.min(1, Math.max(0, strength));
      material.opacity = (target ? 0.67 : 0.48) * (0.27 + 0.73 * burn);
      for (let i = 0; i < count; i++) {
        const lag = i * 0.085;
        const t = target ? Math.max(0, Math.min(1, age * 2.20 - lag)) : (age / 0.77 + 1 - lag) % 1;
        const arrive = Math.pow(t, 1.25), twirl = Math.sin(17 * t + i * 1.52);
        const spread = 0.22 * twirl * t * burn;
        const r = (0.066 + 0.25 * Math.sin(Math.PI * t * 0.80)) * burn;
        const puff = t <= 0 || t >= 0.998 ? 0.001 : r * (1 - 0.64 * t);
        const x = target ? origin[0] + (target[0] - origin[0]) * arrive : origin[0] + direction[0] * 0.96 * t;
        const y = target ? origin[1] + (target[1] + 0.78 - origin[1]) * arrive + 1.13 * Math.sin(Math.PI * t) : origin[1] + 1.05 * t;
        const z = target ? origin[2] + (target[2] - origin[2]) * arrive : origin[2] + direction[2] * 0.96 * t;
        turn.makeRotationZ(twirl).scale(scale.set(puff * 1.34, puff, puff * 1.28))
          .setPosition(x + spread, y, z - 0.63 * spread);
        puffs.setMatrixAt(i, turn);
      }
      puffs.instanceMatrix.needsUpdate = true;
    },
    clear() { puffs.geometry.dispose(); material.dispose(); puffs.dispose(); root.clear(); },
  };
}
