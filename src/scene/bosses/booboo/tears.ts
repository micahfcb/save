/** Tears gather at the eyes, then fall down the cheeks. The loud sob sends drops toward the warning. */
import { InstancedMesh, LatheGeometry, Matrix4, SphereGeometry, Vector2, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import { EYES } from "./model.ts";

const CRY = 10, SPLASH = 8, TAU = Math.PI * 2;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function createTears(fine: boolean) {
  const drop = new LatheGeometry([
    [0, -0.18], [0.091, -0.15], [0.126, -0.084], [0.116, -0.004],
    [0.086, 0.069], [0.052, 0.125], [0.02, 0.19], [0, 0.256],
  ].map(([x, y]) => new Vector2(x, y)), fine ? 16 : 10);
  const geometry = piecesOf([
    { shape: drop, color: "#49b6f1", glow: 0.29 },
    { shape: new SphereGeometry(1, 10, 6), at: [-0.037, -0.032, 0.108], size: [0.025, 0.057, 0.022], color: "#e6ffff", glow: 0.45 },
  ]);
  const material = matte({ rim: 0.47, gloss: 0.73 }), mesh = new InstancedMesh(geometry, material, CRY + SPLASH);
  const matrix = new Matrix4(), body = new Matrix4(), size = new Vector3(), at = new Vector3();
  mesh.name = "Boo-Boo's tears";
  mesh.frustumCulled = false;

  function make(i: number, x: number, y: number, z: number, s: number, roll: number) {
    matrix.makeRotationZ(roll).scale(size.setScalar(Math.max(0.001, s))).setPosition(x, y, z);
    mesh.setMatrixAt(i, matrix);
  }

  return {
    mesh,
    show(act: string, t: number, dur: number, time: number, bear: Matrix4, head: Matrix4, target?: V3) {
      const quiet = act === "point" || act === "sniff", cry = act === "cry";
      const splash = act === "splash" && target != null;
      mesh.visible = quiet || cry || splash;
      if (!mesh.visible) return;
      body.multiplyMatrices(bear, head);
      let count = 0;

      if (quiet || cry) {
        const drops = cry ? CRY : 2;
        for (let i = 0; i < drops; i++) {
          const side = i % 2 ? -1 : 1;
          const travel = cry ? (t * 2.9 + i / drops) % 1 : 0.05 + 0.05 * (1 + Math.sin(time * 4 + i));
          const stretch = cry ? 0.42 + 0.78 * Math.sin(Math.PI * travel) : (act === "sniff" ? 0.7 : 0.51);
          at.set(side * (0.34 + 0.25 * travel), EYES[1] - 0.18 - travel * 0.68, EYES[2] + 0.196 + 0.42 * travel)
            .applyMatrix4(body);
          if (cry && target) {
            const flight = clamp((t / Math.max(0.01, dur) - 0.55) / 0.45) * travel;
            at.x += (target[0] - at.x) * flight;
            at.z += (target[2] - at.z) * flight;
            at.y += 0.45 * Math.sin(flight * Math.PI);
          }
          make(count++, at.x, at.y, at.z, stretch, side * (-0.22 - travel * 0.26));
        }
      }
      if (splash) {
        const k = clamp(t / Math.max(0.01, dur));
        for (let i = 0; i < SPLASH; i++) {
          const a = i / SPLASH * TAU, r = 0.23 + k * (0.75 + (i % 3) * 0.23);
          const hop = (0.98 - (i % 3) * 0.19) * Math.sin(Math.PI * k);
          make(count++, target[0] + Math.sin(a) * r, target[1] + 0.11 + hop, target[2] + Math.cos(a) * r,
            0.96 * (1 - k * 0.90), 0.45 * Math.sin(a));
        }
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      mesh.dispose();
      material.dispose();
      geometry.dispose();
    },
  };
}
