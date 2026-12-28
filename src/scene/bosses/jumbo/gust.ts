/** A snore leaves a little cloud at his nose. During a gust the clouds stretch into wind trails. */
import { InstancedMesh, Matrix4, SphereGeometry, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { MOUTH } from "./model.ts";

const TAU = Math.PI * 2;

export function createGust(fine: boolean) {
  const most = fine ? 15 : 9, ball = new SphereGeometry(1, fine ? 12 : 8, fine ? 7 : 5);
  const geometry = piecesOf([
    { shape: ball, at: [0, 0.05, 0.01], size: [0.43, 0.25, 0.31], color: "#eff7fa", glow: 0.14 },
    { shape: ball, at: [0.21, -0.03, -0.15], size: [0.25, 0.17, 0.19], color: "#d9edff", glow: 0.18 },
    { shape: ball, at: [-0.17, -0.08, 0.16], size: [0.31, 0.16, 0.21], color: "#c6e0f0", glow: 0.19 },
  ]);
  const material = matte({ rim: 0.60, gloss: 0.10 });
  material.transparent = true;
  material.depthWrite = false;

  const mesh = new InstancedMesh(geometry, material, most);
  const start = new Vector3(), ahead = new Vector3(), right = new Vector3(), size = new Vector3(), matrix = new Matrix4();
  mesh.frustumCulled = false;
  mesh.name = "Jumbo's puffs";
  return {
    mesh,
    show(act: string, t: number, dur: number, time: number, plane: Matrix4, head: Matrix4, target?: V3) {
      mesh.visible = act === "loop" || act === "aim" || act === "gust";
      if (!mesh.visible) return;
      start.fromArray(MOUTH).applyMatrix4(head).applyMatrix4(plane);
      ahead.set(0, 0, 1).transformDirection(plane);
      const goal = target ?? [start.x + ahead.x * 5, Math.max(0.12, start.y - 2.45), start.z + ahead.z * 5];
      const heading = Math.atan2(goal[0] - start.x, goal[2] - start.z);
      right.set(Math.cos(heading), 0, -Math.sin(heading));
      const k = Math.min(1, t / Math.max(0.001, dur));
      let count = 0;

      if (act === "loop" || act === "aim") {
        material.opacity = act === "loop" ? 0.66 : 0.62;
        const many = act === "loop" ? 3 : 2;
        for (let i = 0; i < many; i++) {
          const age = (time * 0.75 + i / many) % 1, ripple = Math.sin(age * TAU + i * 1.5);
          const breath = Math.sin(Math.PI * age), scale = (0.17 + age * 0.41) * breath;
          const x = start.x + ahead.x * age * 0.62 + right.x * ripple * age * 0.24;
          const z = start.z + ahead.z * age * 0.62 + right.z * ripple * age * 0.24;
          matrix.makeRotationY(heading - ripple * 0.19).scale(size.set(scale, scale, scale))
            .setPosition(x, start.y + age * 0.48, z);
          mesh.setMatrixAt(count++, matrix);
        }
      } else {
        material.opacity = 0.70 * (1 - Math.max(0, k - 0.72) / 0.28);
        for (let i = 0; i < most; i++) {
          const age = k * 1.44 - i / most * 0.40;
          if (age <= 0 || age >= 1) continue;
          const travel = 1 - (1 - age) ** 2, wave = Math.sin(i * 4.15 + age * 4.1);
          const side = (0.14 + 1.13 * age) * wave;
          const x = start.x + (goal[0] - start.x) * travel + right.x * side;
          const z = start.z + (goal[2] - start.z) * travel + right.z * side;
          const y = start.y + (goal[1] - start.y + 0.16) * travel + 0.70 * Math.sin(Math.PI * age);
          const scale = (0.26 + 0.56 * age) * Math.sin(Math.PI * age) ** 0.48;
          matrix.makeRotationY(heading + wave * 0.30).scale(size.set(scale, scale * 0.64, scale * (1.35 + 1.42 * age)))
            .setPosition(x, y, z);
          mesh.setMatrixAt(count++, matrix);
        }
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
