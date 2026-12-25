/** Flat geometry. Headings follow the contract: 0 looks along -z and grows clockwise seen from above. */
export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;
export const dirX = (h: number) => Math.sin(h);
export const dirZ = (h: number) => -Math.cos(h);
export const headingOf = (x: number, z: number) => Math.atan2(x, -z);
export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Length of a flat vector. Math.hypot is slow and allocates, and the rules ask this thousands of times a step. */
export const hyp = (x: number, z: number) => Math.sqrt(x * x + z * z);

/** An angle between -PI and PI. */
export function wrap(a: number): number {
  a = (a + Math.PI) % TAU;
  return (a < 0 ? a + TAU : a) - Math.PI;
}
/** One step from a towards b, never past it. */
export const approach = (a: number, b: number, step: number) => (a < b ? Math.min(b, a + step) : Math.max(b, a - step));
/** The same for headings, the short way round. */
export function turnTo(h: number, goal: number, step: number): number {
  const d = wrap(goal - h);
  return wrap(Math.abs(d) <= step ? goal : h + Math.sign(d) * step);
}
/** Distance from a point to the piece of line a-b. */
export function distToLine(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  const t = l2 > 0 ? clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1) : 0;
  return hyp(px - ax - dx * t, pz - az - dz * t);
}
