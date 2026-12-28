/** Scissor-cut layers of the travelling portrait and the hinged wardrobe cards. */
import { CircleGeometry, Shape, ShapeGeometry } from "three";
import type { Piece } from "../../bricks/pieces.ts";

export const ink = "#341a36", wine = "#7d2542", coral = "#ec5154", brass = "#e8a641",
  foil = "#ffe58a", ivory = "#fff1cd", green = "#1d897b";
export const TAU = 2 * Math.PI;

export function cut(outline: number[][]) {
  const path = new Shape();
  outline.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
  path.closePath();
  return new ShapeGeometry(path);
}
export function heart() {
  const path = new Shape();
  path.moveTo(0, -.95);
  path.bezierCurveTo(-.47, -.53, -1, -.27, -1, .26);
  path.bezierCurveTo(-1, .88, -.29, 1.03, 0, .528);
  path.bezierCurveTo(.29, 1.03, 1, .88, 1, .26);
  path.bezierCurveTo(1, -.27, .47, -.53, 0, -.95);
  return new ShapeGeometry(path, 9);
}
export function scallop(n: number) {
  return cut(Array.from({ length: n * 5 }, (_, i) => {
    const a = TAU * i / (n * 5), r = .96 + .04 * Math.sin(i % 5 * Math.PI / 5);
    return [Math.sin(a) * r, Math.cos(a) * r];
  }));
}
export function paper() {
  const dot = new CircleGeometry(1, 28), star = cut([[0, 1], [.23, .26], [1, 0], [.23, -.26],
    [0, -1], [-.23, -.26], [-1, 0], [-.23, .26]]);
  const pieces: Piece[] = [];
  function oval(x: number, y: number, z: number, w: number, h: number, color: string) {
    pieces.push({ shape: dot, at: [x, y, z], size: [w, h, 1], color });
  }
  function spark(x: number, y: number, z: number, width: number, color = foil) {
    pieces.push({ shape: star, at: [x, y, z], size: [width, width * 1.36, 1], color });
  }
  return { pieces, oval, spark };
}
