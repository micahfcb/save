/** The power of the Block Boss as a hero: a wall of twelve blocks that shoots up and falls over on everybody behind it (sim/powers/tower.ts). One draw call. */
import { Matrix4, Mesh, Vector3 } from "three";
import type { PowerShot } from "../../../contract.ts";
import { WALL } from "../../../sim/powers/tower.ts";
import { DECAL, put, wood, Woodshop } from "../../worlds/blocks/wood.ts";

const COLS = 4, ROWS = 3, W = (WALL.half * 2) / COLS, H = WALL.long / ROWS, D = 0.5, { sin, cos, max, min } = Math, clamp = (x: number) => max(0, min(1, x));
const COATS = ["#2fae9f", "#ffc91f", "#7a5cd0", "#e58fb8", "#5f9fd6"], SIGNS = [DECAL.star, DECAL.none, DECAL.plane, DECAL.none, DECAL.ball, DECAL.none, DECAL.moon];
export function createWall() {
  const on = new Woodshop(), bones = Array.from({ length: COLS * ROWS }, () => new Matrix4().makeScale(0, 0, 0)), a = new Matrix4(), c = new Matrix4(), v = new Vector3(), one = new Vector3();
  for (let i = 0; i < COLS * ROWS; i++) on.at(put(0, 0, 0)).block(W * 0.97, H * 0.97, D, { color: COATS[(i * 2 + Math.floor(i / COLS)) % COATS.length], bone: i, decal: SIGNS[i % SIGNS.length], on: 3, worn: 0.4 }, 0.05);
  const material = wood({ bones, rim: 0.4 }), mesh = new Mesh(on.done(), material); mesh.name = "tower power"; mesh.frustumCulled = false; mesh.visible = false;
  return {
    mesh,
    show(s: PowerShot | undefined) {
      mesh.visible = !!s; if (!s) return; const h = s.heading, ux = sin(h), uz = -cos(h), k = clamp(s.t / s.dur), yaw = Math.PI - h;
      for (let r = 0; r < ROWS; r++) for (let n = 0; n < COLS; n++) {
        const b = bones[r * COLS + n], side = (n - (COLS - 1) / 2) * W, y = (r + 0.5) * H, sx = -uz * side, sz = ux * side;
        // It grows out of the floor, row after row, and the middle first.
        if (s.act === "wall") { const q = clamp((k - r * 0.16 - Math.abs(n - 1.5) * 0.08) / 0.42), up = 1 - (1 - q) ** 3 * (1 - 0.0) + 0.12 * sin(q * Math.PI); b.makeRotationY(yaw).scale(one.setScalar(max(1e-3, min(1, q * 3)))).setPosition(s.pos[0] + sx, y * up - (1 - q) * 0.6, s.pos[2] + sz); continue; }
        const lies = s.act === "lie", by = 1.571 * (lies ? 1 : k * k), slide = lies ? (1 - Math.exp(-s.t * 10)) * r * 0.16 : 0, gone = lies ? 1 - clamp((s.t - s.dur + 0.2) / 0.2) : 1, twist = lies ? ((r * 7 + n * 5) % 5 - 2) * 0.05 * (1 - Math.exp(-s.t * 10)) : 0;
        a.makeRotationAxis(v.set(uz, 0, -ux), by); v.set(0, y, 0).applyMatrix4(a);
        b.makeRotationY(twist).multiply(a).multiply(c.makeRotationY(yaw)).scale(one.setScalar(max(1e-3, gone))).setPosition(s.pos[0] + sx + ux * slide + v.x, max(v.y, D / 2 + 0.02), s.pos[2] + sz + uz * slide + v.z);
      }
    },
    dispose() { mesh.geometry.dispose(); material.dispose(); },
  };
}
