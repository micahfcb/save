import type { GameState, V3 } from "../contract.ts";

/** The ears are at the played hero, and they look where the camera looks. */
export type Ears = { pos: V3; camera: number };
export function ears(s: GameState, camera: number | undefined, into: Ears) {
  const u = s.units.find((x) => x.id === s.active);
  if (u) into.pos = u.pos;
  into.camera = camera ?? 0; // without a camera: toward the jail
}
/** Farther is softer, a little darker, and to its side. Nothing in the arena falls silent: the player must know that it happens. */
export function place(e: Ears, p: V3): { gain: number; pan: number; cut?: number } {
  const x = p[0] - e.pos[0], z = p[2] - e.pos[2], d = Math.hypot(x, z);
  const side = x * Math.cos(e.camera) + z * Math.sin(e.camera);
  return { gain: Math.max(0.32, 1 / (1 + (Math.max(0, d - 3) / 13) ** 1.3)), pan: Math.max(-0.6, Math.min(0.6, side / 14)), cut: d > 13 ? Math.max(3200, 9000 - (d - 13) * 350) : undefined };
}
