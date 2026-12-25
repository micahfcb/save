/** Balls and drops of lava around the robot: one draw call, a fixed number. */
import { BufferAttribute, DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, Matrix4 } from "three";
import { lavaMaterial } from "./tin.ts";

export class Lava {
  readonly mesh: InstancedMesh; private m = new Matrix4();
  constructor(readonly most: number, fine: number, uHeat: { value: number }) {
    const g = new IcosahedronGeometry(1, fine), p = g.getAttribute("position"); g.setAttribute("normal", new BufferAttribute(new Float32Array(p.array), 3)); this.mesh = new InstancedMesh(g, lavaMaterial(uHeat), most); this.mesh.instanceMatrix.setUsage(DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.name = "lava"; for (let i = 0; i < most; i++) this.hide(i);
  }
  hide(i: number): void { this.put(i, 0, -9, 0, 0, 0, 0, 0); }
  /** Turned by yaw, with three sizes. */
  put(i: number, x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number): void { const c = Math.cos(yaw), s = Math.sin(yaw); this.m.set(c * sx, 0, s * sz, x, 0, sy, 0, y, -s * sx, 0, c * sz, z, 0, 0, 0, 1); this.mesh.setMatrixAt(i, this.m); this.mesh.instanceMatrix.needsUpdate = true; }
  get triangles(): number { return (this.mesh.geometry.getAttribute("position").count / 3) * this.most; }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as { dispose(): void }).dispose(); this.mesh.dispose(); }
}
