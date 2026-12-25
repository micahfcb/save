/** Which tall things of a world must go now, because they stand close to the camera, or between it and the hero. They vanish as a whole, and come back a little later than they went. */
import type { Vector3 } from "three";
import type { Solid } from "../../contract.ts";
import { look } from "../kit.ts";

/** Seconds that a thing takes to go or to come back. */
const TIME = 0.22;

/** `room`: how near the camera may come. `more`: how much farther everything counts. */
function near(s: Solid, eye: Vector3, room: number, more: number): boolean {
  const hero = look.uSee.value, c = Math.cos(s.turn), n = Math.sin(s.turn), [w, d] = s.shape.kind === "box" ? [s.shape.w / 2, s.shape.d / 2] : [s.shape.r, s.shape.r];
  const way = (x: number, y: number, z: number) => { const dx = x - s.pos[0], dz = z - s.pos[2]; return Math.hypot(Math.max(0, Math.abs(dx * c + dz * n) - w), Math.max(0, Math.abs(dz * c - dx * n) - d), Math.max(0, y - s.h)); };
  if (way(eye.x, eye.y, eye.z) < room + more) return true;
  for (let k = 0.15; k < 0.95; k += 0.1) if (way(eye.x + (hero.x - eye.x) * k, eye.y + (hero.y - eye.y) * k, eye.z + (hero.z - eye.z) * k) < 0.15 + more * 0.4) return true;
  return false;
}

/** The bouncy things are part of the game, so they stay longer. */
const roomOf = (s: Solid) => (s.bouncy ? 2.8 : 4.7);
/** `gone`, one number for each thing: 0 it stands there, 1 it is gone. A shader can read the list as it is. */
export function createAway(tall: Solid[], room: (s: Solid) => number = roomOf): { gone: number[]; frame(dt: number, eye: Vector3): void } {
  const gone = tall.map(() => 0);
  return { gone, frame(dt, eye) { tall.forEach((s, i) => { const hide = near(s, eye, room(s), gone[i] > 0.5 ? 0.8 : 0); gone[i] = Math.max(0, Math.min(1, gone[i] + (hide ? dt : -dt) / TIME)); }); } };
}
