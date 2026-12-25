/**
 * The end of the red thread, only in round 3. "out": it hangs over the rim of the hole and ends in a big loop that stands up and hops: grab me.
 * "tight": the loop hangs on a sewing pin that is stuck into the quilt, and the thread is stretched. So he cannot get away.
 * One mesh with both forms, one after the other in the same buffers. It is modeled from the middle of the hole toward +z.
 */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Mesh, type ShaderMaterial, Vector3 } from "three";
import { clay } from "../../cast/clay.ts";

/** The rules put the end so far from the middle of the hole. */
const OUT = 1.9;
type P3 = [number, number, number];
const RED: P3 = [0.80, 0.022, 0.03], CREAM: P3 = [0.94, 0.80, 0.60], GOLD: P3 = [0.90, 0.42, 0.03], STEEL: P3 = [0.60, 0.66, 0.74];

class Shape {
  p: number[] = []; n: number[] = []; c: number[] = [];
  private quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, na: Vector3, nb: Vector3, nc: Vector3, nd: Vector3, color: P3): void { for (const [v, m] of [[a, na], [b, nb], [c, nc], [a, na], [c, nc], [d, nd]]) { this.p.push(v.x, v.y, v.z); this.n.push(m.x, m.y, m.z); this.c.push(...color); } }
  /** Twisted yarn along a line: three strands, one of them cream. */
  yarn(line: P3[], r: number, long: number, round: number, closed = false, color?: P3): void {
    const way = new CatmullRomCurve3(line.map((q) => new Vector3(...q)), closed), f = way.computeFrenetFrames(long, closed), ring = (i: number) => { const at = way.getPointAt(i / long); return Array.from({ length: round + 1 }, (_, j) => { const a = (j / round) * Math.PI * 2, out = f.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a)), thick = r * (closed || (i > 0 && i < long) ? 1 : 0.5); return { v: at.clone().addScaledVector(out, thick), n: out }; }); };
    let a = ring(0); for (let i = 0; i < long; i++) { const b = ring(i + 1); for (let j = 0; j < round; j++) this.quad(a[j].v, a[j + 1].v, b[j + 1].v, b[j].v, a[j].n, a[j + 1].n, b[j + 1].n, b[j].n, color ?? ((i + j) % 5 === 0 ? CREAM : RED)); a = b; }
  }
  ball(x: number, y: number, z: number, r: number, n: number, color: P3): void {
    const m = Math.max(4, n / 2), at = (i: number, j: number) => { const a = (i / m) * Math.PI, b = (j / n) * Math.PI * 2, o = new Vector3(Math.sin(a) * Math.sin(b), Math.cos(a), Math.sin(a) * Math.cos(b)); return { n: o, v: new Vector3(x, y, z).addScaledVector(o, r) }; };
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); this.quad(a.v, b.v, c.v, d.v, a.n, b.n, c.n, d.n, color); }
  }
}
const loop = (x: number, y: number, z: number, r: number, flat: boolean): P3[] => Array.from({ length: 8 }, (_, i): P3 => { const a = (i / 8) * Math.PI * 2; return flat ? [x + Math.sin(a) * r, y, z + Math.cos(a) * r] : [x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 1.08, z]; });

export class Thread {
  readonly mesh: Mesh; private material: ShaderMaterial; private ends: [number, number][]; private tris = 0;
  constructor(low: boolean) {
    const s = new Shape(), n = low ? 5 : 9, k = low ? 0.55 : 1, ends: [number, number][] = [];
    // Out: from the cuff over the rim. Then a knot, the loop, and two short ends on the cloth.
    s.yarn([[0, 0.35, 0.55], [0.03, 0.62, 0.86], [-0.04, 0.45, 1.24], [0.05, 0.40, 1.56], [0, 0.16, 1.84]], 0.115, Math.round(36 * k), n); s.yarn(loop(0, 0.80, OUT, 0.46, false), 0.135, Math.round(40 * k), n, true); s.ball(0, 0.24, OUT, 0.22, low ? 7 : 12, RED);
    for (const side of [-1, 1]) s.yarn([[0, 0.14, OUT], [side * 0.22, 0.10, OUT + 0.16], [side * 0.38, 0.07, OUT + 0.10], [side * 0.52, 0.07, OUT + 0.26]], 0.085, Math.round(12 * k), n); ends.push([0, s.p.length / 3]);
    // Tight: a straight line, the loop around the pin, and the pin with its round head.
    s.yarn([[0, 0.78, 0.55], [0, 0.60, 1.0], [0, 0.40, 1.42], [0, 0.20, 1.80]], 0.115, Math.round(30 * k), n); s.yarn(loop(0, 0.17, OUT + 0.08, 0.24, true), 0.11, Math.round(20 * k), n, true); s.yarn([[0, -0.1, OUT + 0.12], [0, 0.45, OUT + 0.24], [0, 1.15, OUT + 0.36]], 0.06, 2, low ? 5 : 8, false, STEEL); s.ball(0, 1.30, OUT + 0.39, 0.31, low ? 9 : 16, GOLD); ends.push([ends[0][1], s.p.length / 3 - ends[0][1]]);
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(s.p), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(s.n), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(s.c), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array((s.p.length / 3) * 2), 2));
    this.ends = ends; this.material = clay({ vertexColors: true, grain: "box", grainScale: 0.5, gloss: 0.18, rim: 0.7 }); this.material.vertexColors = true; this.mesh = new Mesh(g, this.material); this.mesh.name = "thread"; this.mesh.frustumCulled = false; this.hide();
  }
  hide(): void { this.mesh.scale.setScalar(0.001); this.mesh.position.y = -9; this.tris = 0; }
  /** x, z: the middle of the hole. t: seconds since it came out or was pulled. */
  show(tight: boolean, x: number, z: number, end: readonly number[], t: number, time: number): void {
    const dx = end[0] - x, dz = end[2] - z, beat = Math.floor(time * 12), [from, count] = this.ends[tight ? 1 : 0], q = (t % 1.3) / 0.5, grow = Math.min(1, t / 0.18), m = this.mesh; m.geometry.setDrawRange(from, count); this.tris = count / 3; m.position.set(x, 0, z);
    // Out: two hops, then a rest, and it leans from one side to the other. Tight: it hums like a string.
    const hop = tight || q > 2 ? 0 : Math.abs(Math.sin(Math.floor(q * 6) / 6 * Math.PI)); m.scale.set(1, tight ? 1 + (beat % 2 ? 0.05 : -0.05) : (0.3 + 0.7 * grow) * (1 + 0.30 * hop), (Math.hypot(dx, dz) / OUT) * (tight ? 1 : 0.5 + 0.5 * grow)); m.rotation.y = Math.atan2(dx, dz) + (tight ? 0 : Math.sin(beat * 0.9) * 0.05);
  }
  get triangles(): number { return this.tris; }
  dispose(): void { this.mesh.geometry.dispose(); this.material.dispose(); }
}
