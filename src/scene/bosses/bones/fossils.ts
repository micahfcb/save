/** Fossil pieces and recessed outlines share the exact silhouettes used by the signs. Front is +z. */
import { ExtrudeGeometry, Shape, SphereGeometry, type BufferGeometry } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

const IVORY = "#eed7a5", CHALK = "#fff0c8", SHALE = "#93674e";
const scale = 0.018;
const x = (v: number) => (v - 50) * scale;
const y = (v: number) => (50 - v) * scale;

function outline() {
  const s = new Shape();
  const move = (a: number, b: number) => s.moveTo(x(a), y(b));
  const line = (a: number, b: number) => s.lineTo(x(a), y(b));
  const q = (a: number, b: number, c: number, d: number) => s.quadraticCurveTo(x(a), y(b), x(c), y(d));
  const c = (a: number, b: number, e: number, f: number, g: number, h: number) => s.bezierCurveTo(x(a), y(b), x(e), y(f), x(g), y(h));
  return { s, move, line, q, c };
}

function shapes(index: number): Shape[] {
  const { s, move, line, q, c } = outline();
  if (index === 0) {
    move(18, 32); q(40, 57, 82, 42); q(77, 80, 32, 64); s.closePath();
    const teeth = [[35, 46, 39, 34, 45, 50], [52, 50, 57, 36, 62, 49], [68, 47, 74, 32, 77, 47]];
    return [s, ...teeth.map(([a, b, c, d, e, f]) => {
      const { s, move, line } = outline();
      move(a, b); line(c, d); line(e, f); s.closePath();
      return s;
    })];
  }
  if (index === 1) {
    move(24, 72); c(5, 31, 46, 7, 74, 32); c(85, 42, 84, 62, 71, 76);
    c(81, 33, 34, 25, 35, 57); line(37, 69); s.closePath();
    return [s];
  }
  if (index === 2) {
    move(29, 55); line(55, 29); c(52, 14, 72, 12, 72, 26); c(88, 27, 85, 47, 69, 43);
    line(43, 69); c(47, 85, 26, 88, 26, 72); c(12, 72, 14, 52, 29, 55); s.closePath();
    return [s];
  }
  move(17, 37); line(32, 26); line(44, 46); line(40, 60); line(23, 61); s.closePath();
  const middle = outline(), tip = outline();
  middle.move(47, 50); middle.line(60, 45); middle.line(66, 62); middle.line(52, 68); middle.line(45, 61); middle.s.closePath();
  tip.move(66, 47); tip.q(80, 40, 81, 22); tip.q(91, 45, 71, 60); tip.s.closePath();
  return [s, middle.s, tip.s];
}

function cast(s: Shape, depth: number, fine: boolean, bevel: number): ExtrudeGeometry {
  return new ExtrudeGeometry(s, {
    depth, bevelSize: bevel, bevelEnabled: true, bevelThickness: bevel,
    bevelSegments: fine ? 2 : 1, curveSegments: fine ? 13 : 7, steps: 1,
  });
}

export function drawFossil(index: number, fine: boolean): BufferGeometry {
  const bead = new SphereGeometry(1, fine ? 12 : 8, fine ? 8 : 5);
  const piece = shapes(index).map((s, i): Piece => ({
    shape: cast(s, i ? 0.089 : 0.120, fine, i ? 0.022 : 0.037), color: i ? CHALK : IVORY,
  }));
  const scratches = [
    [[-0.24, -0.218], [0.07, -0.26], [0.28, -0.19]],
    [[-0.29, 0.38], [-0.065, 0.47], [0.27, 0.38]],
    [[-0.23, -0.20], [-0.01, 0.036], [0.27, 0.22]],
    [[-0.35, 0.06], [0.12, -0.12], [0.47, 0.18]],
  ][index];
  for (const [a, b] of scratches) piece.push({
    shape: bead, at: [a, b, index === 3 ? 0.135 : 0.157], size: [0.034, 0.009, 0.010],
    turn: [0, 0, index === 2 ? Math.PI / 4 : 0.33], color: "#b59571",
  });
  return piecesOf(piece);
}

export function drawSocket(index: number, fine: boolean): BufferGeometry {
  const p = shapes(index).flatMap((s): Piece[] => [
    { shape: cast(s, 0.016, fine, 0.044), color: "#f5deae", glow: 0.11 },
    { shape: cast(s, 0.012, fine, 0.006), at: [0, 0, 0.061], color: SHALE },
  ]);
  return piecesOf(p);
}

/** Travel-ready curved bone: three knuckles, two rounded tips and a pair of turquoise binding rings. */
export function drawBoomerang(fine: boolean): BufferGeometry {
  const s = new Shape();
  s.moveTo(-0.75, 0.24);
  s.bezierCurveTo(-0.98, 0.26, -0.91, 0.57, -0.69, 0.56);
  s.bezierCurveTo(-0.57, 0.64, -0.41, 0.51, -0.43, 0.38);
  s.quadraticCurveTo(-0.29, 0.125, 0.01, -0.022);
  s.quadraticCurveTo(0.35, 0.145, 0.53, 0.39);
  s.bezierCurveTo(0.51, 0.53, 0.65, 0.632, 0.76, 0.54);
  s.bezierCurveTo(0.97, 0.54, 0.99, 0.29, 0.78, 0.22);
  s.quadraticCurveTo(0.43, -0.13, 0.105, -0.28);
  s.quadraticCurveTo(-0.026, -0.34, -0.153, -0.27);
  s.quadraticCurveTo(-0.53, -0.04, -0.75, 0.24);
  s.closePath();
  const bead = new SphereGeometry(1, fine ? 15 : 8, fine ? 9 : 5);
  return piecesOf([
    { shape: cast(s, 0.136, fine, 0.048), at: [0, 0, -0.08], color: "#c5a170" },
    { shape: bead, at: [-0.54, 0.243, 0.118], size: [0.115, 0.057, 0.023], turn: [0, 0, -0.66], color: CHALK },
    { shape: bead, at: [0.57, 0.278, 0.118], size: [0.115, 0.057, 0.023], turn: [0, 0, 0.66], color: CHALK },
    { shape: bead, at: [-0.111, -0.135, 0.125], size: [0.037, 0.142, 0.025], turn: [0, 0, -0.30], color: "#4faeaa", glow: 0.13 },
    { shape: bead, at: [-0.018, -0.157, 0.125], size: [0.033, 0.145, 0.023], turn: [0, 0, -0.09], color: "#62c4bc", glow: 0.15 },
    { shape: bead, at: [0.069, -0.153, 0.125], size: [0.027, 0.128, 0.023], turn: [0, 0, 0.18], color: "#e0bd5f" },
  ]);
}
