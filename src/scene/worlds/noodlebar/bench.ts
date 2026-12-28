/** The kiln of the pottery, as a workbench for wood and paper: it can also cut boards, and set a piece at an angle inside of another one. */
import { Matrix4, Vector3 } from "three";
import { Kiln, put, type Glaze } from "../songland/kiln.ts";

const X = new Vector3(), Y = new Vector3(), Z = new Vector3();
export class Bench extends Kiln {
  private base = new Matrix4();
  /** Boards without soft edges, for what is far away on a weak device. */
  plain = false;
  override place(at: Matrix4 = new Matrix4()): this { this.base.copy(at); return super.place(at); }
  /** What `make` puts down is moved by `more` within the present place. */
  within(more: Matrix4, make: () => void): this { const old = this.base.clone(); this.place(old.clone().multiply(more)); make(); return this.place(old); }
  /** A board with soft front edges: w wide, h high, d deep, its middle at x, y, z. Its back is open, because nobody sees it. */
  board(x: number, y: number, z: number, w: number, h: number, d: number, g: Glaze, bevel = 0.05): this {
    if (this.plain) return this.box(x, y, z, w / 2, h / 2, d / 2, g);
    return this.within(put(x, y, z), () => this.cut([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, g, Math.min(bevel, w * 0.3, h * 0.3), false));
  }
  private box(x: number, y: number, z: number, w: number, h: number, d: number, g: Glaze): this {
    // Front, right, left, top, bottom. For each: outward, and the way to its right and up.
    for (const [o, r, u] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]]) {
      const first = this.p.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.put(new Vector3(x + (o[0] + r[0] * a + u[0] * b) * w, y + (o[1] + r[1] * a + u[1] * b) * h, z + (o[2] + r[2] * a + u[2] * b) * d), new Vector3(o[0], o[1], o[2]), 0, g);
      this.face(first, first + 1, first + 2); this.face(first, first + 2, first + 3);
    }
    return this;
  }
  /** A cone of `colors` in turn, `many` flat pieces, its point up. */
  cone(r: number, h: number, many: number, colors: readonly Glaze[], rib: Glaze): this {
    for (let k = 0; k < many; k++) {
      const a = (k / many) * Math.PI * 2, b = ((k + 1) / many) * Math.PI * 2, mid = new Vector3((Math.sin(a) + Math.sin(b)) * r / 2, 0, (Math.cos(a) + Math.cos(b)) * r / 2); X.set(Math.sin(b) - Math.sin(a), 0, Math.cos(b) - Math.cos(a)).normalize(); Y.set(-mid.x, h, -mid.z); const long = Y.length(); Y.normalize(); Z.crossVectors(X, Y);
      const wide = 2 * r * Math.sin(Math.PI / many); this.within(new Matrix4().makeBasis(X, Y, Z).setPosition(mid), () => this.cut([[-wide / 2, 0], [wide / 2, 0], [0.01, long], [-0.01, long]], 0.05, colors[k % colors.length], 0.01)); this.roll([[0, h, 0], [Math.sin(a) * r, 0, Math.cos(a) * r]], () => 0.035, rib, 1, 4);
    }
    return this;
  }
}
