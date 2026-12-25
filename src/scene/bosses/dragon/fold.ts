/**
 * Folded paper. A function writes the corner points of a figure and says which three make a facet. It runs once to record the facets, and again for each new pose, where only the points change.
 * The graphics chip gets the points as one small picture (PER x rows), so a new pose costs a few kilobytes and no new geometry.
 */
import { BufferAttribute, BufferGeometry, DataTexture, FloatType, Matrix4, NearestFilter, RGBAFormat, Vector3 } from "three";

/** Points in a row of the picture. */
export const PER = 32;
/** Room for the points of one figure. */
const MOST = 1536;
/** Kinds of an edge. none: only a line of the triangles. crease: folded. cut: the sheet ends here. */
export const NONE = 0, CREASE = 1, CUT = 2;
export type Facet = {
  /** Edges a-b, b-c, c-a. */
  e?: [number, number, number];
  /** Paper on the side that turns counterclockwise, and on the other side. */
  out: number; in: number;
  /** Set by the folding. */
  flap?: number;
  /** How many layers lie here. 1: the sun shines through. */
  layers?: number;
  /** Light that reaches the three corners, 0 to 1. */
  ao?: [number, number, number];
};

export class Fold {
  /** xyz of all points, in the order in which they are written. */
  at = new Float32Array(3 * MOST); n = 0; recording = true; frame = new Matrix4(); /** Mirrored parts turn their facets around. */ flip = false; /** While it is set, the outside of a facet is the side that looks away from this point of the frame. */ center: Vector3 | null = null; /** Number of the flap that is written now, 0 none: it can shine by itself. */ flap = 0;
  private tris: { i: [number, number, number]; f: Facet }[] = []; private v = new Vector3();
  begin(): void { this.n = 0; this.frame.identity(); this.flip = false; this.center = null; this.flap = 0; }
  p(x: number, y: number, z: number): number { const { v, at } = this, i = this.n++; v.set(x, y, z).applyMatrix4(this.frame); at[i * 3] = v.x; at[i * 3 + 1] = v.y; at[i * 3 + 2] = v.z; return i; }
  tri(a: number, b: number, c: number, f: Facet): void {
    if (!this.recording) return; f = { ...f, flap: this.flap }; const e = f.e ?? [CREASE, CREASE, CREASE], o = f.ao ?? [1, 1, 1]; let turned = this.flip; if (this.center) { const P = (i: number) => new Vector3().fromArray(this.at, i * 3), A = P(a), n = P(b).sub(A).cross(P(c).sub(A)); turned = n.dot(A.add(P(b)).add(P(c)).divideScalar(3).sub(new Vector3().copy(this.center).applyMatrix4(this.frame))) < 0; }
    this.tris.push(turned ? { i: [a, c, b], f: { ...f, e: [e[2], e[1], e[0]], ao: [o[0], o[2], o[1]] } } : { i: [a, b, c], f: { ...f, e, ao: o } });
  }
  /** a, b, c, d around the edge. e: a-b, b-c, c-d, d-a. */
  quad(a: number, b: number, c: number, d: number, f: Omit<Facet, "e" | "ao"> & { e?: [number, number, number, number]; ao?: [number, number, number, number]; mid?: number }): void {
    const e = f.e ?? [CREASE, CREASE, CREASE, CREASE], o = f.ao ?? [1, 1, 1, 1], mid = f.mid ?? NONE;
    this.tri(a, b, c, { ...f, e: [e[0], e[1], mid], ao: [o[0], o[1], o[2]] }); this.tri(a, c, d, { ...f, e: [mid, e[2], e[3]], ao: [o[0], o[2], o[3]] });
  }
  /** The recorded facets. Each cut edge gets a narrow side, so that a sheet has a thickness. */
  geometry(): BufferGeometry {
    if (this.n > MOST) throw new Error(`${this.n} points, room for ${MOST}`);
    const rest: number[] = [], tri: number[] = [], how: number[] = [], edge: number[] = [], index: number[] = []; let n = 0;
    const put = (t: { i: number[]; f: Facet }, corner: number, side: number) => { const k = t.i[corner] * 3, e = t.f.e!; rest.push(this.at[k], this.at[k + 1], this.at[k + 2]); tri.push(t.i[0], t.i[1], t.i[2], corner + (side + 1) * 4); how.push(t.f.out, t.f.in, (t.f.layers ?? 3) + (t.f.flap ?? 0) * 8, t.f.ao![corner]); edge.push(e[1], e[2], e[0]); return n++; };
    for (const t of this.tris) {
      index.push(put(t, 0, 0), put(t, 1, 0), put(t, 2, 0));
      for (let i = 0; i < 3; i++) if (t.f.e![i] === CUT) { const j = (i + 1) % 3, a = put(t, i, -1), b = put(t, j, -1), c = put(t, j, 1), d = put(t, i, 1); index.push(a, b, c, a, c, d); }
    }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(rest), 3)); g.setAttribute("aTri", new BufferAttribute(new Float32Array(tri), 4)); g.setAttribute("aHow", new BufferAttribute(new Float32Array(how), 4)); g.setAttribute("aEdge", new BufferAttribute(new Float32Array(edge), 3)); g.setIndex(index); this.recording = false; this.tris = []; return g;
  }
  picture(): DataTexture { const rows = Math.ceil(this.n / PER), t = new DataTexture(new Float32Array(PER * rows * 4), PER, rows, RGBAFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.generateMipmaps = false; this.show(t); return t; }
  /** Writes the points of now into the picture. */
  show(t: DataTexture): void { const d = t.image.data as unknown as Float32Array; for (let i = 0; i < this.n; i++) { d[i * 4] = this.at[i * 3]; d[i * 4 + 1] = this.at[i * 3 + 1]; d[i * 4 + 2] = this.at[i * 3 + 2]; } t.needsUpdate = true; }
}
