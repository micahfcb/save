/** The little towers in the waves (`state.idea.parts`, sim/levels/blocks.ts): three blocks each, that topple away from the kicker, fall apart, and come back from above. One draw call. */
import { Matrix4, Mesh, Vector3 } from "three";
import type { GameState } from "../../../contract.ts";
import { DECAL, put, roof, wood, Woodshop } from "./wood.ts";

const MANY = 5, HIGH = 0.72, HALF = 0.52, { sin, cos, min, max } = Math, clamp = (x: number) => max(0, min(1, x));
const COATS = [["#5f9fd6", "#e8c35a", "#7a5cd0"], ["#e58fb8", "#2fae9f", "#5f9fd6"], ["#7fb35a", "#7a5cd0", "#e58fb8"], ["#2fae9f", "#e58fb8", "#e8c35a"], ["#7a5cd0", "#5f9fd6", "#7fb35a"]];
export function createStacks() {
  const on = new Woodshop(), bones = Array.from({ length: MANY * 3 }, () => new Matrix4().makeScale(0, 0, 0)), a = new Matrix4(), c = new Matrix4(), v = new Vector3(), one = new Vector3(), signs = [DECAL.window, DECAL.star, DECAL.none];
  for (let i = 0; i < MANY; i++) for (let k = 0; k < 3; k++) if (k === 2 && i % 2 === 0) on.at(put(0, -HIGH / 2, 0)).sawn(roof(HALF * 2.1, HIGH * 0.95), HALF * 2, { color: COATS[i][k], bone: i * 3 + k, worn: 0.6 }); else on.at(put(0, 0, 0)).block(HALF * (2 - k * 0.12), HIGH, HALF * (2 - k * 0.12), { color: COATS[i][k], bone: i * 3 + k, decal: signs[(k + i) % 3], worn: 0.6 }, 0.05);
  const material = wood({ bones, rim: 0.2 }), mesh = new Mesh(on.done(), material); mesh.name = "stacks"; mesh.frustumCulled = false;
  return {
    mesh,
    show(state: GameState) {
      const parts = state.idea?.parts; mesh.visible = !!parts?.length && !state.boss; if (!mesh.visible) return;
      for (let i = 0; i < MANY; i++) {
        const p = parts![i];
        for (let k = 0; k < 3; k++) {
          const bone = bones[i * 3 + k]; if (!p || p.act === "away" || p.act === "none") { bone.makeScale(0, 0, 0); continue; }
          const h = p.heading, ux = sin(h), uz = -cos(h), turn = [0.1, -0.16, 0.2][k] + i, y = (k + 0.5) * HIGH;
          if (p.act === "rise") { const q = clamp((p.t - k * 0.1) / 0.36), down = q < 0.6 ? (q / 0.6) ** 2 : 1 - 0.12 * sin((q - 0.6) / 0.4 * Math.PI); bone.makeRotationY(turn).scale(one.setScalar(max(1e-3, min(1, q * 5)))).setPosition(p.pos[0], y + 5 * (1 - down), p.pos[2]); continue; }
          if (p.act === "stand") { bone.makeRotationY(turn).setPosition(p.pos[0], y, p.pos[2]); continue; }
          // He falls around the edge of his foot. The higher a block, the farther it slides on.
          const q = p.act === "topple" ? clamp(p.t / p.dur) : 1, by = 1.571 * q * q, slide = p.act === "lie" ? k * 0.42 * (1 - Math.exp(-p.t * 9)) : 0, gone = p.act === "lie" ? 1 - clamp((p.t - p.dur + 0.25) / 0.25) : 1;
          a.makeRotationAxis(v.set(uz, 0, -ux), by); v.set(ux * -HALF, y, uz * -HALF).applyMatrix4(a); const roll = p.act === "lie" ? (k - 1) * 0.5 * (1 - Math.exp(-p.t * 9)) : 0;
          bone.makeRotationY(roll).multiply(a).multiply(c.makeRotationY(turn)).scale(one.setScalar(max(1e-3, gone))).setPosition(p.pos[0] + ux * (HALF + slide) + v.x, max(v.y, HALF * 0.98) * (p.act === "lie" ? 1 : 1), p.pos[2] + uz * (HALF + slide) + v.z);
        }
      }
    },
    dispose() { mesh.geometry.dispose(); material.dispose(); },
  };
}
