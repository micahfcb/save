/** The four shapes of the paints: heart, star, drop, leaf. Each about 1 m high, in the middle of (0, 0), looking toward +z. */
import { ExtrudeGeometry, Path, Shape, type BufferGeometry } from "three";
import type { Drawn } from "./ink.ts";

export const PAINT = ["#ffffff", "#ff2f45", "#ffc40c", "#1a86ff", "#27b944"] as const;
function outline(n: number): Shape {
  const s = new Shape();
  if (n === 1) { s.moveTo(0, -0.5); s.bezierCurveTo(-0.16, -0.32, -0.56, -0.08, -0.56, 0.2); s.bezierCurveTo(-0.56, 0.5, -0.16, 0.6, 0, 0.27); s.bezierCurveTo(0.16, 0.6, 0.56, 0.5, 0.56, 0.2); s.bezierCurveTo(0.56, -0.08, 0.16, -0.32, 0, -0.5); }
  else if (n === 2) { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.27 : 0.58; s[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r - 0.03); } s.closePath(); }
  else if (n === 3) { s.moveTo(0, 0.6); s.bezierCurveTo(0.1, 0.3, 0.42, 0.1, 0.42, -0.14); s.bezierCurveTo(0.42, -0.68, -0.42, -0.68, -0.42, -0.14); s.bezierCurveTo(-0.42, 0.1, -0.1, 0.3, 0, 0.6); }
  else { s.moveTo(-0.52, -0.52); s.bezierCurveTo(-0.62, 0.1, -0.1, 0.56, 0.56, 0.56); s.bezierCurveTo(0.6, -0.1, 0.12, -0.62, -0.52, -0.52); }
  return s;
}
/** `flat`: it lies on the ground, its top toward -z. */
export function emblem(n: number, deep = 0.16, fine = true): BufferGeometry {
  return new ExtrudeGeometry(outline(n), { depth: deep, bevelEnabled: false, curveSegments: fine ? 9 : 4 }).translate(0, 0, -deep / 2);
}
/** What belongs into the shape: the vein of the leaf. */
export const inside = (n: number, z: number): { shape: BufferGeometry; at: [number, number, number]; turn: [number, number, number] }[] => (n === 4 ? [{ shape: new ExtrudeGeometry(new Shape([[-0.42, 0.02], [0.4, 0.045], [0.4, -0.045], [-0.42, -0.02]].map(([x, y]) => new Path().currentPoint.clone().set(x, y))), { depth: 0.03, bevelEnabled: false }), at: [0, 0, z], turn: [0, 0, Math.PI / 4] }] : []);
/** The shape with its colour, always coloured. */
export const sample = (n: number, at: readonly [number, number, number], size: number, more: Partial<Drawn> = {}, fine = true): Drawn => ({ shape: emblem(n, 0.16, fine), at, size, color: PAINT[n], zone: 5, ...more });
