/** Turned, bent and carved pieces in one mesh. The painter's
 * colors, exposed bevel and rigid bone are stored on each vertex. */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Matrix3, Matrix4, ShapeUtils, Vector2, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";

/** What the shader does with a piece. drip: scalloped skirt and dotted diamonds. cow: patches. gold: lustre. glass: dark and shiny. glow: a lamp, `free` says which one. eye, mouth: see the boss. */
export const KIND = { plain: 0, drip: 1, cow: 2, gold: 3, glass: 4, glow: 5, eye: 6, mouth: 7, stripe: 8, picture: 9, diamond: 10 } as const;
export type Glaze = { color: string; kind?: number; bone?: number; /** 0 to 255, for the shader. */ free?: number; /** Second glaze of stripes and drips. */ over?: string };
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** A color as the light sees it. The square root of it is stored, so that dark ones keep their steps. */
export const dye = (hex: string): V3 => [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255)) as V3;
const a = new Vector3(), b = new Vector3(), c = new Vector3(), n = new Vector3(), turn = new Matrix3();

export class Kiln {
  protected p: number[] = []; private n: number[] = []; private c: number[] = []; private o: number[] = []; private h: number[] = []; private i: number[] = [];
  private at = new Matrix4();
  // Opt in for small screens. The far festival props can use a coarser
  // profile again. Other worlds which borrow the builder stay unchanged.
  private detail = 0;
  simplify(low: boolean, distant=false): this {
    this.detail=low ? (distant ? 2 : 1) : 0;
    return this;
  }
  /** Everything after this is placed there. */
  place(at: Matrix4 = new Matrix4()): this { this.at.copy(at); turn.getNormalMatrix(at); return this; }
  protected put(x: Vector3, m: Vector3, thin: number, g: Glaze): number {
    x.applyMatrix4(this.at); m.applyMatrix3(turn).normalize(); const one = dye(g.color), two = dye(g.over ?? "#f6efdd");
    this.p.push(x.x, x.y, x.z); this.n.push(m.x * 127, m.y * 127, m.z * 127, 0); this.c.push(...one.map((v) => Math.sqrt(v) * 255), Math.min(1, Math.max(0, thin)) * 255); this.o.push(...two.map((v) => Math.sqrt(v) * 255), 0); this.h.push(g.bone ?? 0, g.kind ?? 0, g.free ?? 0, 0);
    return this.p.length / 3 - 1;
  }
  protected face(i: number, j: number, k: number): void { this.i.push(i, j, k); }
  private grid(first: number, cols: number, rows: number, flip = false): void {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const p = first + j * (cols + 1) + i, q = p + 1, r = p + cols + 2, s = p + cols + 1; if (flip) { this.face(p, r, q); this.face(p, s, r); } else { this.face(p, q, r); this.face(p, r, s); } }
  }
  /** An egg, or with `square` above 2 a soft box. `shape` bends it. */
  ball(at: V3, r: V3, g: Glaze, around = 16, high = 10, square = 2, shape?: (v: Vector3) => void): this {
    if (this.detail) {
      const tiny=Math.max(...r)<(this.detail===2 ? .5 : .18);
      if (tiny) { around=Math.min(around,5); high=Math.min(this.detail===2?2:3,high); }
      else if (this.detail===2) { around=Math.min(around,7); high=Math.min(high,4); }
    }
    const e = 2 / square, w = (x: number) => Math.sign(x) * Math.abs(x) ** e, first = this.p.length / 3, points: Vector3[] = [];
    for (let j = 0; j <= high; j++) for (let i = 0; i <= around; i++) { const u = (i / around) * Math.PI * 2, v = (j / high - 0.5) * Math.PI, x = new Vector3(r[0] * w(Math.cos(v)) * w(Math.sin(u)), r[1] * w(Math.sin(v)), r[2] * w(Math.cos(v)) * w(Math.cos(u))); shape?.(x); points.push(x); }
    const at2 = (i: number, j: number) => points[Math.max(0, Math.min(high, j)) * (around + 1) + ((i + around) % around)];
    for (let j = 0; j <= high; j++) for (let i = 0; i <= around; i++) {
      const x = at2(i, j); a.subVectors(at2(i + 1, j), at2(i - 1, j)); b.subVectors(at2(i, j + 1), at2(i, j - 1)); n.crossVectors(a, b); if (n.lengthSq() < 1e-12) n.set(0, j ? 1 : -1, 0);
      // A soft box shows the wood where two sides meet.
      const s = square > 2.2 ? [Math.abs(x.x) / r[0], Math.abs(x.y) / r[1], Math.abs(x.z) / r[2]].sort((p, q) => q - p)[1] : 0; const thin = square > 2.2 ? Math.max(0, 1 - Math.abs(s - 0.86) / 0.16) * 0.7 : 0;
      this.put(c.copy(x).add(b.set(...at)).clone(), n.clone(), thin, g);
    }
    if (this.detail) {
      // Skip the zero-area triangles at either pole.
      for (let j=0;j<high;j++) for(let i=0;i<around;i++){
        const p=first+j*(around+1)+i;
        if(j>0)this.face(p,p+1,p+around+2);
        if(j<high-1)this.face(p,p+around+2,p+around+1);
      }
    } else this.grid(first, around, high);
    return this;
  }
  /** Turned on the wheel. `way`: radius and height from the bottom up, on the outside. Sharp where a point comes twice. */
  wheel(at: V3, way: readonly (readonly [number, number])[], g: Glaze, around = 24, thin: (k: number) => number = () => 0): this {
    if(this.detail===2) around=Math.min(around,10+(way[0][0]>15 ? 64 : 0));
    const first = this.p.length / 3, last = way.length - 1, same = (i: number, j: number) => way[i] && way[j] && way[i][0] === way[j][0] && way[i][1] === way[j][1];
    way.forEach(([r, y], j) => {
      const from = same(j - 1, j) ? j : Math.max(0, j - 1), to = same(j, j + 1) ? j : Math.min(last, j + 1), dr = way[to][0] - way[from][0], dy = way[to][1] - way[from][1];
      for (let i = 0; i <= around; i++) { const u = (i / around) * Math.PI * 2, x = Math.sin(u), z = Math.cos(u); this.put(new Vector3(at[0] + x * r, at[1] + y, at[2] + z * r), new Vector3(x * dy, -dr, z * dy), thin(j / last), g); }
    });
    this.grid(first, around, last); return this;
  }
  /** A curved pipe along a soft way. */
  roll(way: readonly V3[], r: (k: number) => number, g: Glaze, steps = 12, sides = 8, closed = false): this {
    if (this.detail) sides = Math.min(sides, this.detail===2 ? 3 : 5);
    const curve = new CatmullRomCurve3(way.map((p) => new Vector3(...p)), closed), first = this.p.length / 3, up = new Vector3(0.13, 0.21, 0.97), x = new Vector3(), y = new Vector3();
    for (let i = 0; i <= steps; i++) {
      const k = i / steps, p = curve.getPoint(k), t = curve.getTangent(k), q = r(k); x.crossVectors(t, up).normalize(); y.crossVectors(x, t);
      for (let j = 0; j <= sides; j++) { const u = (j / sides) * Math.PI * 2; n.copy(x).multiplyScalar(Math.cos(u)).addScaledVector(y, Math.sin(u)); this.put(p.clone().addScaledVector(n, q), n.clone(), 0, g); }
    }
    this.grid(first, sides, steps, true); return this;
  }
  /** Cut out like a cookie: an outline in the plane x, y, so thick along z, its front edge pressed round. The front looks to +z. */
  cut(outline: readonly (readonly [number, number])[], deep: number, g: Glaze, bevel = 0.06, back = true): this {
    let line = outline.map(([x, y]) => new Vector2(x, y)); if (ShapeUtils.area(line) < 0) line = line.reverse();
    const many = line.length, out = line.map((p, i) => { const q = line[(i + many - 1) % many], r = line[(i + 1) % many], d1 = p.clone().sub(q).normalize(), d2 = r.clone().sub(p).normalize(), m = new Vector2(d1.y + d2.y, -d1.x - d2.x).normalize(); return m.multiplyScalar(1 / Math.max(0.5, m.dot(new Vector2(d1.y, -d1.x)))); });
    const rings: [number, number, number, number][] = [[0, back ? -deep / 2 : -deep / 2, 0, 0], [0, deep / 2 - bevel, 0, 0.4], [-bevel * 0.35, deep / 2 - bevel * 0.35, 0.7, 1], [-bevel, deep / 2, 1, 0.5]], first = this.p.length / 3;
    // Painted inlays read from the front. Keep the thick outline on
    // free standing carvings, without tessellating their rounded bevel.
    if (this.detail) {
      bevel=0;
      rings.length=0;
      if (back) rings.push([0,-deep/2,0,0],[0,deep/2,0,.86]);
    }
    for (const [inset, z, up, thin] of rings) for (let i = 0; i <= many; i++) { const p = line[i % many], m = out[i % many]; this.put(new Vector3(p.x + m.x * inset, p.y + m.y * inset, z), new Vector3(m.x * (1 - up), m.y * (1 - up), up + 0.001), thin, g); }
    this.grid(first, many, rings.length - 1);
    const lid = (z: number, inset: number, side: number) => { const start = this.p.length / 3, ps = line.map((p, i) => new Vector2(p.x + out[i].x * inset, p.y + out[i].y * inset)); for (const p of ps) this.put(new Vector3(p.x, p.y, z), new Vector3(0, 0, side), 0, g); for (const [i, j, k] of ShapeUtils.triangulateShape(ps, [])) side > 0 ? this.face(start + i, start + j, start + k) : this.face(start + i, start + k, start + j); };
    lid(deep / 2, -bevel, 1); if (back) lid(-deep / 2, 0, -1); return this;
  }
  done(): BufferGeometry {
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute("normal", new BufferAttribute(new Int8Array(this.n), 4, true)); g.setAttribute("aGlaze", new BufferAttribute(new Uint8Array(this.c), 4, true)); g.setAttribute("aOver", new BufferAttribute(new Uint8Array(this.o), 4, true)); g.setAttribute("aHow", new BufferAttribute(new Uint8Array(this.h), 4));
    g.setIndex(new BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return g;
  }
}
export const put = (x: number, y: number, z: number, yaw = 0, size = 1, pitch = 0, roll = 0) => new Matrix4().makeRotationY(yaw).multiply(new Matrix4().makeRotationX(pitch)).multiply(new Matrix4().makeRotationZ(roll)).scale(new Vector3(size, size, size)).setPosition(x, y, z);

/** The pictures of the four words, each about 1 high, around the middle: LA a llama, CA a car, BA a banana, and the other CA a cactus. */
const arc = (x: number, y: number, r: number, from: number, to: number, many: number, ry = r): [number, number][] => Array.from({ length: many }, (_, i) => { const u = (from + (to - from) * i / (many - 1)) * Math.PI / 180; return [x + Math.cos(u) * r, y + Math.sin(u) * ry]; });
export const WORDS: { id: string; color: string; dark: string; cut: (readonly [number, number])[] }[] = [
  { id: "la", color: "#f26aa6", dark: "#a92a68", cut: [[-0.34, -0.5], [-0.3, 0.0], ...arc(-0.13, 0.2, 0.17, 200, 120, 4), [-0.2, 0.62], [-0.08, 0.58], [-0.03, 0.4], [0.04, 0.38], [0.1, 0.55], [0.2, 0.56], [0.17, 0.32], ...arc(0.34, 0.16, 0.14, 75, -80, 6), [0.12, 0.0], [0.1, -0.12], [0.22, -0.5]] },
  { id: "ca", color: "#2b8ae6", dark: "#12458f", cut: [[-0.55, -0.2], [-0.42, -0.2], ...arc(-0.28, -0.24, 0.14, 180, 360, 6), [0.14, -0.22], ...arc(0.28, -0.24, 0.14, 180, 360, 6), [0.55, -0.2], [0.56, 0.02], [0.34, 0.1], [0.2, 0.36], [-0.24, 0.36], [-0.36, 0.1], [-0.55, 0.08]] },
  { id: "ba", color: "#f8c51c", dark: "#a26a08", cut: [...arc(0.05, 0.42, 0.78, 200, 318, 11), [0.7, 0.02], [0.6, 0.08], ...arc(0.05, 0.62, 0.72, 306, 214, 9), [-0.58, 0.3], [-0.66, 0.42], [-0.78, 0.38], [-0.72, 0.2]] },
  { id: "ka", color: "#35a852", dark: "#12612f", cut: [[-0.13, -0.5], [-0.13, -0.16], [-0.3, -0.16], ...arc(-0.32, -0.02, 0.14, 270, 180, 4), [-0.46, 0.18], ...arc(-0.385, 0.2, 0.075, 180, 0, 5), [-0.31, 0.0], [-0.13, 0.0], [-0.13, 0.42], ...arc(0, 0.44, 0.13, 180, 0, 7), [0.13, 0.12], [0.3, 0.12], [0.3, 0.32], ...arc(0.375, 0.34, 0.075, 180, 0, 5), [0.45, 0.12], ...arc(0.31, 0.1, 0.14, 0, -90, 4), [0.13, -0.04], [0.13, -0.5]] },
];
export const round = (r: number, many = 28): [number, number][] => arc(0, 0, r, 0, 360 - 360 / many, many);
/** Sharp corners get more points, so that a curve of an outline looks cut and not folded. */
export const scaled = (line: readonly (readonly [number, number])[], k: number, x = 0, y = 0): [number, number][] => line.map(([p, q]) => [p * k + x, q * k + y]);
