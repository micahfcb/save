/** Shapes of the paper plane and of the parcels, made here: thick folded paper, and a box of wrapping paper with a ribbon. The same as the pictures plane.webp and parcel.webp (art/ui/rooms.py). */
import { BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, IcosahedronGeometry, Matrix4, TubeGeometry, Vector3 } from "three";
import type { V3 } from "../../contract.ts";

const PAPER = new Color("#fdf6e6"), SHADE = new Color("#e9dcc4"), RED = new Color("#e8483a"), BLUE = new Color("#3f78d6"), KRAFT = new Color("#d8a468"), INSIDE = new Color("#fff1d2");
type Clump = { p: number[]; n: number[]; c: number[] };
const clump = (): Clump => ({ p: [], n: [], c: [] });
const a = new Vector3(), b = new Vector3(), c = new Vector3(), face = new Vector3();

function flat(to: Clump, [p, q, r]: V3[], color: Color): void {
  a.set(...p); b.set(...q); c.set(...r); face.crossVectors(b.sub(a), c.sub(a)).normalize(); for (const x of [p, q, r]) { to.p.push(...x); to.n.push(face.x, face.y, face.z); to.c.push(color.r, color.g, color.b); }
}
/** A flat piece of thick paper. Its corners turn to the left when it is seen from its upper side. */
function sheet(to: Clump, corners: V3[], color: Color, thick = 0.055, up = 0): void {
  a.set(...corners[0]); b.set(...corners[1]); c.set(...corners[2]); face.crossVectors(b.sub(a), c.sub(a)).normalize(); const f = face.clone(), high = corners.map((p): V3 => [p[0] + f.x * (up + thick / 2), p[1] + f.y * (up + thick / 2), p[2] + f.z * (up + thick / 2)]), low = corners.map((p): V3 => [p[0] + f.x * (up - thick / 2), p[1] + f.y * (up - thick / 2), p[2] + f.z * (up - thick / 2)]);
  for (let i = 1; i + 1 < corners.length; i++) { flat(to, [high[0], high[i], high[i + 1]], color); flat(to, [low[0], low[i + 1], low[i]], color); }
  corners.forEach((_, i) => { const k = (i + 1) % corners.length; flat(to, [low[i], low[k], high[k]], color); flat(to, [low[i], high[k], high[i]], color); });
}
/** A ready shape in one colour. `keep`: only the triangles whose middle is there. `inside`: seen from within. */
function add(to: Clump, g: BufferGeometry, color: Color, at?: Matrix4, keep: (m: Vector3) => boolean = () => true, inside = false): void {
  if (at) g.applyMatrix4(at); const p = g.getAttribute("position"), n = g.getAttribute("normal"), index = g.index, many = index ? index.count : p.count, get = (k: number) => (index ? index.getX(k) : k), m = new Vector3();
  for (let i = 0; i < many; i += 3) {
    const t = [get(i), get(i + 1), get(i + 2)]; m.set(0, 0, 0); for (const k of t) m.add(a.fromBufferAttribute(p, k)); if (!keep(m.divideScalar(3))) continue;
    for (const k of inside ? t.reverse() : t) { const s = inside ? -1 : 1; to.p.push(p.getX(k), p.getY(k), p.getZ(k)); to.n.push(n.getX(k) * s, n.getY(k) * s, n.getZ(k) * s); to.c.push(color.r, color.g, color.b); }
  }
  g.dispose();
}
function done(from: Clump): BufferGeometry {
  const g = new BufferGeometry(), many = from.p.length / 3; for (const [name, data, size] of [["position", from.p, 3], ["normal", from.n, 3], ["color", from.c, 3]] as const) g.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(many * 2), 2)); g.setAttribute("aGlow", new BufferAttribute(new Float32Array(many), 1)); return g;
}
/** A soft box around the middle of its back, with the dents of a hand. */
function puff(w: number, h: number, d: number, r: number, dents: number): BufferGeometry {
  const g = new BoxGeometry(w, h, d, 16, 12, 4), p = g.getAttribute("position"), n = g.getAttribute("normal"), inner = new Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
  for (let i = 0; i < p.count; i++) {
    a.fromBufferAttribute(p, i); b.copy(a).clamp(c.copy(inner).negate(), inner); face.copy(a).sub(b).normalize(); const dent = dents * (Math.sin(a.x * 4.1 + a.y * 2.3) * Math.sin(a.y * 5.3 - a.x * 1.7) + 0.5 * Math.sin(a.x * 9.1 - a.y * 7.7));
    a.copy(b).addScaledVector(face, r + dent); p.setXYZ(i, a.x, a.y, a.z + d / 2); n.setXYZ(i, face.x, face.y, face.z);
  }
  g.computeVertexNormals(); return g;
}

/** The paper plane, 4 m long. Its nose looks to −z, and somebody can stand on the fold in its middle. */
export function paperPlane(): BufferGeometry {
  const to = clump(), nose: V3 = [0, 0, -2.1], tail = 1.75, out = 1.85, near = 0.17, keel: V3 = [0, -0.82, 1.55];
  const between = (p: V3, q: V3, k: number): V3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  for (const s of [-1, 1]) {
    const tip: V3 = [s * out, 0.26, tail], root: V3 = [s * near, 0.1, tail], turn = (q: V3[]) => (s < 0 ? q : [...q].reverse());
    sheet(to, turn([nose, tip, root]), PAPER); sheet(to, turn([nose, root, keel]), SHADE);
    /** Across the wing, from its front edge to the middle. */
    const band = (k0: number, k1: number, color: Color) => sheet(to, turn([between(nose, tip, k0), between(nose, tip, k1), between(nose, root, k1), between(nose, root, k0)]), color, 0.075);
    band(0.52, 0.66, RED); band(0.72, 0.77, BLUE);
    // The point of the wing is folded up.
    const fold = between(root, tip, 0.8), edge = between(nose, tip, 0.8); sheet(to, turn([edge, [s * (out + 0.06), 0.72, tail + 0.04], fold]), RED);
  }
  return done(to);
}

/** Width, height and depth of a parcel: a picture with its frame goes in. */
const W = 4.15, H = 2.95, D = 0.62;
/** The right half of a parcel, with half of its ribbon. Turned upside down it is the left half. Its middle is the middle of the picture, and its back lies on the wall. */
export function parcelHalf(): BufferGeometry {
  const to = clump(), right = (m: Vector3) => m.x > 0 && m.z > 0.012;
  add(to, puff(W, H, D, 0.17, 0.016), KRAFT, undefined, right); add(to, puff(W - 0.09, H - 0.09, D - 0.05, 0.15, 0.016), INSIDE, undefined, right, true);
  for (let i = 0; i < 4; i++) for (const y of [-1.16, -0.74, 0.74, 1.16]) { const x = 0.52 + i * 0.42 + (Math.abs(y) > 1 ? 0 : 0.2); if (x < W / 2 - 0.12) add(to, new IcosahedronGeometry(0.095, 1), INSIDE, new Matrix4().makeScale(1, 1, 0.3).setPosition(x, y, D + 0.005)); }
  const band = (w: number, h: number) => add(to, puff(w, h, D + 0.07, 0.06, 0.006), RED, undefined, right); band(0.46, H + 0.07); band(W + 0.07, 0.46);
  return done(to);
}
/** The bow in the middle of the ribbon. Its middle lies on the paper. */
export function parcelBow(): BufferGeometry {
  const to = clump(), tube = (points: V3[], r: number, closed: boolean) => add(to, new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p)), closed), closed ? 22 : 8, r, 7, closed), RED);
  for (const s of [-1, 1]) {
    tube([[s * 0.08, 0.02, 0.1], [s * 0.55, 0.5, 0.22], [s * 1.12, 0.52, 0.3], [s * 1.2, 0.12, 0.3], [s * 0.6, -0.08, 0.2]], 0.14, true); tube([[0, 0, 0.08], [s * 0.34, -0.4, 0.1], [s * 0.78, -0.86, 0.06]], 0.13, false);
    add(to, new IcosahedronGeometry(0.135, 1), RED, new Matrix4().makeTranslation(s * 0.78, -0.86, 0.06));
  }
  add(to, new IcosahedronGeometry(0.26, 2), RED, new Matrix4().makeScale(1.1, 0.95, 0.85).setPosition(0, 0.03, 0.2)); return done(to);
}
export const PARCEL = { depth: D };
/** One meter of string along z. */
export function string(): BufferGeometry { const to = clump(); add(to, new BoxGeometry(0.05, 0.05, 1).translate(0, 0, 0.5), RED); return done(to); }
