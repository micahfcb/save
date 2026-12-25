/**
 * The cord of the vacuum on the ground: a tight string from the socket to him, around round pegs. Plain numbers, no pictures, so that the rules and the drawing use the same sums.
 * A wrap: peg, side (1 or -1: on which side of the string the peg lies), and how far the string lies around it, in radians.
 */
export type Peg = { x: number; z: number; r: number };
export type Wrap = { peg: number; side: number; turn: number };
/** One piece: a straight line, or an arc from angle `a` over `sweep` around a peg. */
export type Piece = { from: [number, number]; to: [number, number]; long: number; peg?: Peg; a: number; sweep: number };
/** Air between the wood and the middle of the cord. */
export const AIR = 0.1;
const TURN = Math.PI * 2, near = (a: number) => a - TURN * Math.round(a / TURN);

/** Where a straight line touches two round things. ra, rb: radius with the side as sign, 0 for a point. */
function touch(ax: number, az: number, ra: number, bx: number, bz: number, rb: number): [number, number, number, number] {
  const dx = bx - ax, dz = bz - az, l = Math.max(Math.hypot(dx, dz), 1e-6), h = Math.max(-1, Math.min(1, (ra - rb) / l)), k = Math.sqrt(1 - h * h), nx = (dx / l) * h - (dz / l) * k, nz = (dz / l) * h + (dx / l) * k;
  return [ax + nx * ra, az + nz * ra, bx + nx * rb, bz + nz * rb];
}
/** The tight cord in pieces. */
export function cordPath(sx: number, sz: number, wraps: readonly Wrap[], pegs: readonly Peg[], tx: number, tz: number): Piece[] {
  const out: Piece[] = [], stops = [{ x: sx, z: sz, r: 0 }, ...wraps.map((w) => ({ x: pegs[w.peg].x, z: pegs[w.peg].z, r: (pegs[w.peg].r + AIR) * w.side })), { x: tx, z: tz, r: 0 }];
  for (let i = 0; i + 1 < stops.length; i++) {
    const a = stops[i], b = stops[i + 1], [px, pz, qx, qz] = touch(a.x, a.z, a.r, b.x, b.z, b.r), last = out[out.length - 1];
    if (last?.peg) { const w = wraps[i - 1], want = Math.atan2(pz - a.z, px - a.x), whole = -w.side * w.turn; last.sweep = whole + near(want - last.a - whole); last.long = Math.abs(last.sweep) * Math.abs(a.r); last.to = [px, pz]; }
    out.push({ from: [px, pz], to: [qx, qz], long: Math.hypot(qx - px, qz - pz), a: 0, sweep: 0 });
    if (b.r) out.push({ from: [qx, qz], to: [qx, qz], long: 0, peg: { x: b.x, z: b.z, r: Math.abs(b.r) }, a: Math.atan2(qz - b.z, qx - b.x), sweep: 0 });
  }
  return out;
}
export const cordLength = (pieces: readonly Piece[]): number => { let l = 0; for (const p of pieces) l += p.long; return l; };

/** One step: he is at tx, tz now. Winds the cord up and off. Call it in each step of the rules, after he has moved. At most `most` pegs. */
export function wind(sx: number, sz: number, wraps: Wrap[], pegs: readonly Peg[], tx: number, tz: number, most = 2): void {
  let pieces = cordPath(sx, sz, wraps, pegs, tx, tz); const n = wraps.length;
  if (n) { const arc = pieces[pieces.length - 2], w = wraps[n - 1]; w.turn = -w.side * arc.sweep; if (w.turn <= 0) { wraps.pop(); pieces = cordPath(sx, sz, wraps, pegs, tx, tz); } }
  if (wraps.length >= most) return;
  const free = pieces[pieces.length - 1], [ax, az] = free.from, dx = tx - ax, dz = tz - az, l2 = Math.max(dx * dx + dz * dz, 1e-6);
  for (let i = 0; i < pegs.length; i++) {
    if (wraps[wraps.length - 1]?.peg === i) continue; const p = pegs[i], k = ((p.x - ax) * dx + (p.z - az) * dz) / l2; if (k <= 0 || k >= 1) continue; const cross = dx * (p.z - az) - dz * (p.x - ax); if (cross * cross / l2 >= (p.r + AIR) ** 2) continue;
    // The string bends around the side of the peg that is nearer to it.
    wraps.push({ peg: i, side: cross > 0 ? -1 : 1, turn: 0 }); const arc = cordPath(sx, sz, wraps, pegs, tx, tz).at(-2)!, w = wraps[wraps.length - 1]; w.turn = Math.max(0.001, -w.side * near(arc.sweep)); return;
  }
}
