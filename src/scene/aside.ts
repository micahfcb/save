/**
 * Nobody of the team hides the played hero. Whoever flies between the camera and him is drawn a little farther to the side, as far as needed, and comes back softly.
 * Only the picture does this. The rules keep the true place, which is at most about a meter away, and nobody can hit or grab a friend there.
 */
import type { GameState, Unit, V3 } from "../contract.ts";

/** Half the width of the hero and of a friend with his arms, and air between them, in meters. */
const HERO = 0.45, FRIEND = 0.62, AIR = 0.12, /** How fast they make room. */ RATE = 9, /** So far a friend must be on the other side before he goes around there. */ SWITCH = 0.35;
/** Whoever does something else is needed where he is. */
const FREE = new Set<Unit["act"]>(["idle", "move", "cheer", "swapIn"]);

export function createAside() {
  /** For each friend: how far to the side now, and to which side. */
  const all = new Map<number, { by: number; side: number }>();
  return {
    clear() { all.clear(); },
    frame(dt: number, state: GameState, eye: V3): GameState {
      const hero = state.units.find((u) => u.id === state.active); if (!hero) return state;
      const x = hero.pos[0] - eye[0], z = hero.pos[2] - eye[2], long = Math.hypot(x, z) || 1, dx = x / long, dz = z / long, k = 1 - Math.exp(-RATE * dt); let moved = false;
      for (const u of state.units) {
        if (u.side !== "hero" || u.id === hero.id) continue; const ux = u.pos[0] - eye[0], uz = u.pos[2] - eye[2], along = ux * dx + uz * dz, right = uz * dx - ux * dz;
        let a = all.get(u.id); if (!a) all.set(u.id, a = { by: 0, side: 1 }); if (right * a.side < -SWITCH || a.by === 0) a.side = right < 0 ? -1 : 1;
        const near = FREE.has(u.act) && u.carries === undefined ? Math.min(1, Math.max(0, (long + 0.1 - along) / 0.7)) * Math.min(1, Math.max(0, along + 1)) : 0;
        a.by += (near * a.side * Math.max(0, HERO * along / long + FRIEND + AIR - right * a.side) - a.by) * k; if (Math.abs(a.by) < 0.005) a.by = 0; else moved = true;
      }
      if (!moved) return state;
      return { ...state, units: state.units.map((u) => { const by = u.side === "hero" ? all.get(u.id)?.by : 0; return by ? { ...u, pos: [u.pos[0] - dz * by, u.pos[1], u.pos[2] + dx * by] } : u; }) };
    },
  };
}
