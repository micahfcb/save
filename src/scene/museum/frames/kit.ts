/** Makes the frame of a picture in the museum from boxes, tubes and other shapes of three.js. Each file here is the frame of one world: `export function frame(): BufferGeometry`. */
import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, Quaternion, Vector3 } from "three";

/** The opening is 3.2 wide and 2 high, its middle lies MIDDLE above the floor. z 0 is the wall, the picture is at 0.2, and nothing stands out more than 0.55. */
export const OPEN = { w: 3.2, h: 2, middle: 2.15 };
export type Piece = { shape: BufferGeometry; /** From the middle of the opening: right, up, out of the wall. */ at: [number, number, number]; turn?: [number, number, number]; size?: number | [number, number, number]; color: string; /** 0 to 1: it shines by itself. */ glow?: number };

/** One geometry for all pieces, so the frame is one draw call. Keep it under 6000 triangles. */
export function frameOf(pieces: Piece[]): BufferGeometry {
  const p: number[] = [], n: number[] = [], uv: number[] = [], c: number[] = [], glow: number[] = [], index: number[] = [], m = new Matrix4(), q = new Quaternion(), v = new Vector3(), color = new Color();
  for (const piece of pieces) {
    const g = piece.shape.clone(), size = piece.size ?? 1, first = p.length / 3; if (!g.getAttribute("normal")) g.computeVertexNormals();
    g.applyMatrix4(m.compose(new Vector3(piece.at[0], piece.at[1] + OPEN.middle, piece.at[2]), q.setFromEuler(new Euler(...(piece.turn ?? [0, 0, 0]))), typeof size === "number" ? new Vector3(size, size, size) : new Vector3(...size)));
    const at = g.getAttribute("position"), normal = g.getAttribute("normal"), map = g.getAttribute("uv"); color.set(piece.color);
    for (let i = 0; i < at.count; i++) { p.push(at.getX(i), at.getY(i), at.getZ(i)); v.fromBufferAttribute(normal, i).normalize(); n.push(v.x, v.y, v.z); uv.push(map?.getX(i) ?? 0, map?.getY(i) ?? 0); c.push(color.r, color.g, color.b); glow.push(piece.glow ?? 0); }
    if (g.index) for (let i = 0; i < g.index.count; i++) index.push(first + g.index.getX(i)); else for (let i = 0; i < at.count; i++) index.push(first + i);
    g.dispose();
  }
  const out = new BufferGeometry(), set = (name: string, data: number[], size: number) => out.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
  set("position", p, 3); set("normal", n, 3); set("uv", uv, 2); set("color", c, 3); set("aGlow", glow, 1); out.setIndex(index); return out;
}
