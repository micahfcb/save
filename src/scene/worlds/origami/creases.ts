/**
 * Folds a flat sheet and lays it open again. What stays are its creases, just as on real paper: every fold goes through all layers
 * that lie on top of each other, so one fold leaves a line in each of them, a mountain in one and a valley in the next.
 */
export type P2 = readonly [number, number];
/** What a side of a piece is. MOUNTAIN: the crease points up. VALLEY: it points down. EDGE: the end of the sheet. */
export const MOUNTAIN = 1, VALLEY = -1, EDGE = 0;
/** A flat piece between creases. `sides[i]` goes from corner i to the next one. `up`: it lay with its front up when all was folded. `back`: it is turned over and shows its back. */
export type Piece = { at: P2[]; sides: number[]; up: boolean; back?: boolean };
/** A straight line through a point, in a direction in degrees. The paper on its left is turned over to the right. */
export type Fold = readonly [x: number, y: number, way: number];
type Line = { x: number; y: number; off: number };
const TINY = 1e-5;
const lineOf = ([x, y, way]: Fold): Line => { const a = way * Math.PI / 180, n = { x: -Math.sin(a), y: Math.cos(a) }; return { ...n, off: n.x * x + n.y * y }; };

/** The part of a piece on one side of a line, or null. `far`: how far each corner is on that side. The new side becomes `crease`. */
function part(piece: Piece, far: number[], crease: number): Piece | null {
  if (!far.some((h) => h > TINY)) return null; const at: P2[] = [], sides: number[] = [], many = far.length;
  for (let i = 0; i < many; i++) {
    const k = (i + 1) % many, p = piece.at[i], q = piece.at[k], h = far[i], g = far[k];
    if (h > -TINY) { at.push(p); sides.push(h < TINY && g < -TINY ? crease : piece.sides[i]); }
    if ((h > TINY && g < -TINY) || (h < -TINY && g > TINY)) { const t = h / (h - g); at.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); sides.push(h > 0 ? crease : piece.sides[i]); }
  }
  return { ...piece, at, sides };
}
/** A square sheet that was folded and opened again. */
export function creasesOf(half: number, folds: readonly Fold[]): Piece[] {
  // `m`: where a point of the open sheet lies now. x' = m0 x + m1 y + m2, y' = m3 x + m4 y + m5.
  let all: (Piece & { m: number[] })[] = [{ at: [[-half, -half], [half, -half], [half, half], [-half, half]], sides: [EDGE, EDGE, EDGE, EDGE], up: true, m: [1, 0, 0, 0, 1, 0] }];
  for (const f of folds) {
    const l = lineOf([f[0] * half, f[1] * half, f[2]]);
    all = all.flatMap(({ m, ...piece }) => {
      const far = piece.at.map(([u, v]) => l.x * (m[0] * u + m[1] * v + m[2]) + l.y * (m[3] * u + m[4] * v + m[5]) - l.off), line = piece.up ? VALLEY : MOUNTAIN, stay = part(piece, far.map((h) => -h), line), turn = part(piece, far, line);
      // Turned over at the line: a point p goes to p - 2 n (n p - off).
      const twice = [0, 1, 2].map((i) => 2 * (l.x * m[i] + l.y * m[i + 3] - (i === 2 ? l.off : 0)));
      return [...(stay ? [{ ...stay, m }] : []), ...(turn ? [{ ...turn, up: !piece.up, m: m.map((k, i) => k - (i < 3 ? l.x : l.y) * twice[i % 3]) }] : [])];
    });
  }
  return all.map(({ m: _, ...piece }) => piece);
}
/** Turns one corner of an open sheet over: all paper on the left of the line. A mountain is a valley on the back. */
export function turnCorner(sheet: Piece[], fold: Fold): Piece[] {
  const l = lineOf(fold);
  return sheet.flatMap((piece) => {
    if (piece.back) return [piece]; const far = piece.at.map(([x, y]) => l.x * x + l.y * y - l.off), stay = part(piece, far.map((h) => -h), MOUNTAIN), turn = part(piece, far, MOUNTAIN); if (!turn) return [piece];
    const over = { ...turn, back: true, at: turn.at.map(([x, y]): P2 => { const h = 2 * (l.x * x + l.y * y - l.off); return [x - l.x * h, y - l.y * h]; }).reverse(), sides: turn.sides.map((s) => -s) }; over.sides = [...over.sides.slice(0, -1).reverse(), over.sides.at(-1)!];
    return stay ? [stay, over] : [over];
  });
}
/** The point of a piece that is farthest from all of its sides. */
export function middleOf(at: readonly P2[]): P2 {
  const near = (x: number, y: number) => Math.min(...at.map((p, i) => { const q = at[(i + 1) % at.length], dx = q[0] - p[0], dy = q[1] - p[1]; return ((x - p[0]) * -dy + (y - p[1]) * dx) / Math.hypot(dx, dy); }));
  let x = at.reduce((s, p) => s + p[0], 0) / at.length, y = at.reduce((s, p) => s + p[1], 0) / at.length;
  for (let step = Math.max(...at.map((p) => Math.hypot(p[0] - x, p[1] - y))) / 2; step > 0.01; step *= 0.7) for (let a = 0; a < 6.28; a += 0.785) { const u = x + Math.cos(a) * step, v = y + Math.sin(a) * step; if (near(u, v) > near(x, y)) { x = u; y = v; } }
  return [x, y];
}
