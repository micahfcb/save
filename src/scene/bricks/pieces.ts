/**
 * Simple things from the shapes of three.js: many pieces, each with a place and a color, become one geometry and so one draw call.
 *   const g = piecesOf([{ shape: new SphereGeometry(1, 16, 12), at: [0, 1, 0], size: [1, 0.8, 1], color: "#e0704a" }, ...]), m = matte({ rim: 0.6 });
 * `glow` (0 to 1): it shines by itself. Joints: give a piece `bone`, and move it with `uBone` of `jointed()`.
 */
import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from "three";
import { finish, type Finish } from "../kit.ts";

type N3 = readonly [number, number, number];
export type Piece = { shape: BufferGeometry; at?: N3; turn?: N3; size?: number | N3; color: string; glow?: number; /** Index of its joint, for `jointed`. */ bone?: number };

/** The shapes are used up: the same shape may stand in several pieces, and all of them are thrown away. */
export function piecesOf(pieces: readonly Piece[]): BufferGeometry {
  const p: number[] = [], n: number[] = [], c: number[] = [], e: number[] = [], index: number[] = [], m = new Matrix4(), q = new Quaternion(), v = new Vector3(), color = new Color(), used = new Set<BufferGeometry>();
  for (const piece of pieces) {
    const g = piece.shape.clone(), size = piece.size ?? 1, first = p.length / 3; used.add(piece.shape); if (!g.getAttribute("normal")) g.computeVertexNormals();
    g.applyMatrix4(m.compose(new Vector3(...(piece.at ?? [0, 0, 0])), q.setFromEuler(new Euler(...(piece.turn ?? [0, 0, 0]))), typeof size === "number" ? new Vector3(size, size, size) : new Vector3(...size)));
    const at = g.getAttribute("position"), normal = g.getAttribute("normal"); color.set(piece.color);
    for (let i = 0; i < at.count; i++) { p.push(at.getX(i), at.getY(i), at.getZ(i)); v.fromBufferAttribute(normal, i).normalize(); n.push(v.x, v.y, v.z); c.push(color.r, color.g, color.b); e.push(piece.bone ?? 0, piece.glow ?? 0); }
    if (g.index) for (let i = 0; i < g.index.count; i++) index.push(first + g.index.getX(i)); else for (let i = 0; i < at.count; i++) index.push(first + i);
    g.dispose();
  }
  for (const g of used) g.dispose();
  const out = new BufferGeometry(), set = (name: string, data: number[], size: number) => out.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
  set("position", p, 3); set("normal", n, 3); set("color", c, 3); set("aPiece", e, 2); out.setIndex(index); return out;
}
const GLOW = { vertex: "attribute vec2 aPiece; varying float vGlow;", main: "vGlow = aPiece.y;" };
/** The matte color of the pieces, in the light of the scene. */
export const matte = (options: Omit<Finish, "extra"> = {}): MeshLambertMaterial => finish(new MeshLambertMaterial({ vertexColors: true }), { ...options, extra: { name: "pieces", change(s) {
  s.vertexShader = s.vertexShader.replace("void main() {", `${GLOW.vertex}\nvoid main() { ${GLOW.main}`);
  s.fragmentShader = s.fragmentShader.replace("void main() {", "varying float vGlow;\nvoid main() {").replace("float spec = pow", "outgoingLight += albedo * vGlow * 2.6;\nfloat spec = pow");
} } });
/** The same, and every piece moves with its joint: write into `bones[i]` in each frame. One draw call for the whole figure. */
export function jointed(count: number, options: Omit<Finish, "extra"> = {}): { material: MeshLambertMaterial; bones: Matrix4[] } {
  const bones = Array.from({ length: count }, () => new Matrix4()), uBone = { value: bones };
  return { bones, material: finish(new MeshLambertMaterial({ vertexColors: true }), { ...options, extra: { name: `jointed ${count}`, change(s) {
    s.uniforms.uBone = uBone;
    s.vertexShader = s.vertexShader.replace("void main() {", `${GLOW.vertex} uniform mat4 uBone[${count}];\nvoid main() { ${GLOW.main} mat4 joint = uBone[int(aPiece.x + .5)];`)
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal = mat3(joint) * objectNormal;").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed = (joint * vec4(transformed, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", "varying float vGlow;\nvoid main() {").replace("float spec = pow", "outgoingLight += albedo * vGlow * 2.6;\nfloat spec = pow");
  } } }) };
}
