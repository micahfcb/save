/**
 * Folds paper. Everything in this world is made of flat pieces with sharp edges, and no normal is ever smoothed. Each piece knows how far each of
 * its points is from each of its edges, in meters, and what the edge is: so creases and cut edges are drawn sharp at every distance, without a picture.
 */
import { BufferAttribute, BufferGeometry, Matrix3, Matrix4, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";

/** What an edge of a piece is. INNER: the piece goes on there. UNDER: another sheet lies on top and throws its soft shadow here. */
export const INNER = 0, CREASE = 1, CUT = 2, UNDER = 3;
export type Paper = {
  dye: readonly number[];
  /** Sheets on top of each other. One lets the light through, four are dark. */
  layers?: number;
  /** Shade of the place, 1 is open. */
  open?: number;
  /** Width of creases and cut edges, 1 near the hero. Large things far away need more. */
  line?: number;
  /** Number of the bouncy thing that this belongs to, from 1. */
  spring?: number;
};
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const dye = (hex: string) => [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
const a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3(), u = new Vector3(), v = new Vector3(), UP = new Matrix3();

export class Folder {
  private p: number[] = []; private n: number[] = []; private f: number[] = []; private e: number[] = []; private t: number[] = []; private s: number[] = [];
  private at = new Matrix4();
  /** Everything after this is placed there. */
  place(at: Matrix4): this { this.at.copy(at); return this; }
  /** One flat piece. Its colored side is where the points run against the clock. `edges`: of the sides 1-2, 2-3, 3-1. `shade`: how open the place is at each corner. */
  tri(p: V3, q: V3, r: V3, edges: readonly [number, number, number], paper: Paper, tilt?: V3, shade: V3 = [1, 1, 1]): this {
    a.set(...p).applyMatrix4(this.at); b.set(...q).applyMatrix4(this.at); c.set(...r).applyMatrix4(this.at); n.crossVectors(u.subVectors(b, a), v.subVectors(c, a)); const twice = n.length(); if (twice < 1e-7) return this; n.divideScalar(twice); if (tilt) n.set(...tilt).applyMatrix3(UP.getNormalMatrix(this.at)).normalize();
    const high = [twice / b.distanceTo(c), twice / c.distanceTo(a), twice / a.distanceTo(b)], open = paper.open ?? 1;
    [a, b, c].forEach((w, i) => { this.p.push(w.x, w.y, w.z); this.n.push(n.x, n.y, n.z); this.f.push(i === 0 ? high[0] : 0, i === 1 ? high[1] : 0, i === 2 ? high[2] : 0); this.e.push(edges[1], edges[2], edges[0]); this.t.push(paper.dye[0], paper.dye[1], paper.dye[2], open * shade[i]); this.s.push(paper.layers ?? 1, paper.line ?? 1, paper.spring ?? 0); }); return this;
  }
  /** A flat piece with four corners. `edges`: of the sides 1-2, 2-3, 3-4, 4-1. */
  quad(p: V3, q: V3, r: V3, s: V3, edges: readonly [number, number, number, number], paper: Paper, shade: [number, number, number, number] = [1, 1, 1, 1]): this { return this.tri(p, q, r, [edges[0], edges[1], INNER], paper, undefined, [shade[0], shade[1], shade[2]]).tri(p, r, s, [INNER, edges[2], edges[3]], paper, undefined, [shade[0], shade[2], shade[3]]); }
  done(): BufferGeometry {
    const g = new BufferGeometry(), many = this.p.length / 3; for (const [name, list, size] of [["position", this.p, 3], ["normal", this.n, 3], ["aFar", this.f, 3], ["aEdge", this.e, 3], ["aTint", this.t, 4], ["aSheet", this.s, 3]] as const) g.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
    g.setIndex(new BufferAttribute(Uint32Array.from({ length: many }, (_, i) => i), 1)); return g;
  }
}
