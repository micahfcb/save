/** The frame of the coloring book: four big pencils that cross at the corners, each colour with its shape on a corner, a rubber, and curls from the sharpener. A thick black line runs round everything, as on the page. */
import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { emblem, PAINT } from "../../worlds/coloringbook/shapes.ts";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const INK = "#1d1827", WOOD = "#ffd9a0", METAL = "#dfe6f2", PINK = "#ff8fa8";
export function frame(): BufferGeometry {
  const w = OPEN.w / 2 + 0.17, h = OPEN.h / 2 + 0.17, list: Piece[] = [];
  // A pencil lies along +x, its point ahead. The black one behind it is a little larger.
  const pencil = (x: number, y: number, turn: number, long: number, color: string, z: number) => {
    const c = Math.cos(turn), s = Math.sin(turn), put = (shape: BufferGeometry, along: number, r: number, l: number, tint: string) => list.push({ shape, at: [x + c * along, y + s * along, z], turn: [0, 0, turn - Math.PI / 2], size: [r, l, r], color: tint }), rod = new CylinderGeometry(1, 1, 1, 6), tip = new CylinderGeometry(0.34, 1, 1, 6), point = new ConeGeometry(1, 1, 6), body = long - 0.62;
    put(rod, -0.16, 0.17, body, color); put(tip, body / 2 - 0.16 + 0.13, 0.17, 0.26, WOOD); put(point, body / 2 - 0.16 + 0.325, 0.062, 0.13, color); put(rod, -body / 2 - 0.16 - 0.05, 0.178, 0.1, METAL); put(rod, -body / 2 - 0.16 - 0.17, 0.165, 0.15, PINK);
    list.push({ shape: new BoxGeometry(1, 1, 1), at: [x - c * 0.1, y - s * 0.1, z - 0.13], turn: [0, 0, turn], size: [long - 0.22, 0.43, 0.06], color: INK }, { shape: new ConeGeometry(0.235, 0.46, 3), at: [x + c * (long / 2 - 0.09), y + s * (long / 2 - 0.09), z - 0.13], turn: [0, 0, turn - Math.PI / 2], size: [1, 1, 0.12], color: INK });
  };
  pencil(0, h, 0, w * 2 + 0.95, PAINT[1], 0.2); pencil(0, -h, Math.PI, w * 2 + 0.95, PAINT[3], 0.2); pencil(-w, 0, Math.PI / 2, h * 2 + 0.95, PAINT[2], 0.3); pencil(w, 0, -Math.PI / 2, h * 2 + 0.95, PAINT[4], 0.3);
  // The four shapes on the corners.
  ([[1, -w, h], [2, w, h], [4, -w, -h], [3, w, -h]] as const).forEach(([n, x, y], i) => { const turn: [number, number, number] = [0, 0, i % 2 ? -0.14 : 0.14]; list.push({ shape: emblem(n, 0.06), at: [x, y, 0.45], turn, size: [0.64, 0.64, 1], color: INK }, { shape: emblem(n, 0.08), at: [x, y, 0.49], turn, size: [0.5, 0.5, 1], color: PAINT[n] }); });
  // A rubber on the upper pencil, and curls from the sharpener at the foot.
  list.push({ shape: new BoxGeometry(0.3, 0.2, 0.2), at: [-w * 0.42, h + 0.24, 0.22], turn: [0, 0.2, 0.06], color: "#3d8bff" }, { shape: new BoxGeometry(0.2, 0.2, 0.2), at: [-w * 0.42 + 0.25, h + 0.255, 0.2], turn: [0, 0.2, 0.06], color: PINK }, { shape: new BoxGeometry(0.58, 0.27, 0.04), at: [-w * 0.42 + 0.1, h + 0.245, 0.08], turn: [0, 0, 0.06], color: INK });
  for (const [x, r, a, color] of [[-0.9, 0.11, 0.3, PAINT[1]], [-0.55, 0.08, 2.4, WOOD], [0.25, 0.1, 1.2, PAINT[2]], [0.62, 0.13, 4, WOOD], [1.05, 0.08, 5, PAINT[4]]] as const) list.push({ shape: new TorusGeometry(r, 0.03, 4, 12, 4.6), at: [x, -h + 0.16, 0.36], turn: [0.5, 0.3, a], color }, { shape: new SphereGeometry(0.025, 6, 4), at: [x + 0.17, -h + 0.13, 0.38], color: INK });
  return frameOf(list);
}
