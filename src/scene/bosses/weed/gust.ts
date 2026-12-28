/** The gust carries little seed umbrellas along its path. The simulation still owns the warning. */
import { InstancedMesh, Matrix4, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import { drawSeed, MOUTH } from "./model.ts";

const PI = Math.PI, TAU = PI * 2;
const ease = (k: number) => 1 - (1 - k) * (1 - k);

export function createGust(fine: boolean) {
  const most = fine ? 18 : 10;
  const geometry = drawSeed(false), material = matte({ rim: 0.48, gloss: 0.22 });
  const mesh = new InstancedMesh(geometry, material, most);
  const mouth = new Vector3(), toward = new Vector3(), up = new Vector3();
  const matrix = new Matrix4(), tilt = new Matrix4(), size = new Vector3();
  mesh.name = "Wally's gust";
  mesh.frustumCulled = false;

  return {
    mesh,
    show(act: string, t: number, dur: number, time: number, weed: Matrix4, head: Matrix4, target?: V3) {
      mesh.visible = act === "aim" || act === "gust";
      if (!mesh.visible) return;
      mouth.fromArray(MOUTH).applyMatrix4(head).applyMatrix4(weed);
      toward.set(0, 0, 1).transformDirection(weed);
      const goal = target ?? [
        mouth.x + 4.6 * toward.x, 0, mouth.z + 4.6 * toward.z,
      ];
      toward.set(goal[0] - mouth.x, 0, goal[2] - mouth.z).normalize();
      up.set(toward.z, 0, -toward.x);
      let count = 0;
      const progress = Math.min(1, t / Math.max(0.01, dur));
      if (act === "aim") {
        const s = 0.11 + 0.12 * progress;
        for (const side of [-1, 1]) {
          const k = 0.20 + 0.1 * Math.sin(time * 13.3 + side);
          matrix.makeRotationZ(-side * 0.42 + 0.21 * Math.cos(time * 9 + side))
            .scale(size.setScalar(s))
            .setPosition(mouth.x + up.x * k * side, mouth.y - 0.14 + 0.047 * Math.sin(time * 15 + side), mouth.z + up.z * k * side);
          mesh.setMatrixAt(count++, matrix);
        }
      } else for (let i = 0; i < most; i++) {
        const q = progress * 1.44 - i / most * 0.48;
        if (q <= 0 || q >= 1) continue;
        const flight = ease(q), swirl = Math.sin(q * TAU + i * 2.3), spread = (0.24 + 1.18 * q) * swirl;
        const x = mouth.x + (goal[0] - mouth.x) * flight + up.x * spread;
        const y = mouth.y + (goal[1] - mouth.y + 0.16) * flight + Math.sin(q * PI) * 0.7;
        const z = mouth.z + (goal[2] - mouth.z) * flight + up.z * spread;
        const s = (0.23 + 0.16 * Math.cos(i * 2.1) ** 2) * (1 - 0.62 * q);
        matrix.makeRotationY(i * 1.13 + time * 3.6)
          .multiply(tilt.makeRotationZ(-0.85 + 0.58 * swirl))
          .scale(size.setScalar(s))
          .setPosition(x, y, z);
        mesh.setMatrixAt(count++, matrix);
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
