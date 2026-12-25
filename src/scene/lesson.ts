/**
 * The camera of the first lesson in world 6. One crook holds his lid to the played hero, and the friend waits behind him: switch, and his back is free.
 * That can only be understood when all three are in the picture, before the switch and after it. So the camera looks from the side,
 * a little from behind him, and does not move at a switch, because he goes on looking at the old hero for a while.
 */
import type { Vector3 } from "three";
import type { GameState, Unit, WorldSpec } from "../contract.ts";

/** Between the way that he looks and the way that the camera looks, in radians: 0 is right behind him, half a turn right before his lid. An upright screen has room in its depth, not at its sides. */
export const asideOf = (aspect: number) => (aspect < 1 ? 0.5 : 1.2);
/** So near the hero and the friend are when it begins, in meters, and it ends this much farther. */
const HERO = 8, MATE = 6.5, MORE = 2;
/** Room beside the outer ones, and the farthest that the camera goes back. */
const ROOM = 1.5, MOST = 17;
/** He is up, and nobody has him. */
const UP = new Set(["idle", "move", "rest", "windup"]);
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
/** The crook with the lid, while he teaches the switch. */
export function teacherOf(s: GameState, w: WorldSpec | null | undefined): Unit | undefined {
  if (!w?.across || s.phase !== "wave" || s.wave !== 1) return undefined;
  const crooks = s.units.filter((u) => u.side === "crook"); return crooks.length === 1 && crooks[0].kind === "shield" && UP.has(crooks[0].act) ? crooks[0] : undefined;
}
const flat = (a: Unit, b: Unit) => Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]);

export function createLesson() {
  let /** 0 the usual camera, 1 this one. */ on = 0, held = false, x = 0, z = 0, away = 0;
  let lid: Unit | undefined, hero: Unit | undefined, mate: Unit | undefined;
  return {
    /** Is this the lesson, with all three in their places? Then it returns where he looks. */
    look(s: GameState, w: WorldSpec | null): number | null {
      lid = teacherOf(s, w); hero = s.units.find((u) => u.id === s.active); mate = s.units.find((u) => u.id === s.partner);
      held = !!lid && !!hero && !!mate && flat(lid, hero) < HERO + (held ? MORE : 0) && flat(lid, mate) < MATE + (held ? MORE : 0);
      return held ? lid!.heading : null;
    },
    /** Moves `mid`, the middle of the picture, and returns how far from it the camera stands. `usual`: that distance behind a hero in rest. `wide`: half the width of the picture one meter away. */
    frame(dt: number, heading: number, mid: Vector3, far: number, usual: number, wide: number): number {
      if (on < 0.02) { x = mid.x; z = mid.z; away = far; if (!held) { on = 0; return far; } }
      on += ((held ? 1 : 0) - on) * ease(3, dt);
      if (held) {
        const c = Math.cos(heading), n = Math.sin(heading), three = [lid!, hero!, mate!], side = three.map((u) => u.pos[0] * c + u.pos[2] * n), deep = three.map((u) => u.pos[0] * n - u.pos[2] * c);
        const middle = (Math.min(...side) + Math.max(...side)) / 2, depth = (Math.min(...deep) + Math.max(...deep)) / 2, need = Math.max(...three.map((_, i) => (Math.abs(side[i] - middle) + ROOM) / wide + depth - deep[i]));
        x += (middle * c + depth * n - x) * ease(3, dt); z += (middle * n - depth * c - z) * ease(3, dt); away += (Math.max(usual, Math.min(MOST, need)) - away) * ease(2.5, dt);
      }
      mid.x += (x - mid.x) * on; mid.z += (z - mid.z) * on; return far + (away - far) * on;
    },
  };
}
