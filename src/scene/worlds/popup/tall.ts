/**
 * The light towers, the booth and the scoreboard slide down into slots in the page when they stand in the way: close to the eye, or
 * between the eye and something that the player must see. That is the hero, every announced danger, and the boss with the flags he
 * pokes with. Their tops stay above the page, because the rules still have a wall there.
 */
import type { Vector3 } from "three";
import type { GameState, Solid, V3, WorldSpec } from "../../../contract.ts";
import { look } from "../../kit.ts";

/** Lower things never hide anybody. */
const TALL = 3.2;
/** Seconds down, and seconds up again. */
const DOWN = 0.2, UP = 0.4;
/** Meters around the eye that stay free. */
const ROOM = 3.6;
/** What a flag does while the player has to see it. */
const POKES = new Set(["aim", "poke", "stuck"]);
/** The same list, in the same order, is in art/world/popup.py. */
export const tallOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.h > TALL);

/** Does the line from the eye to a place run through this thing? `room`: how much larger the thing counts. */
function between(s: Solid, eye: Vector3, x: number, y: number, z: number, room: number): boolean {
  const c = Math.cos(s.turn), n = Math.sin(s.turn), ex = eye.x - s.pos[0], ez = eye.z - s.pos[2], dx = x - eye.x, dz = z - eye.z, [w, d] = s.shape.kind === "box" ? [s.shape.w / 2, s.shape.d / 2] : [s.shape.r, s.shape.r];
  let from = 0, to = 1;
  const slab = (at: number, way: number, low: number, high: number) => { if (Math.abs(way) < 1e-6) { if (at < low || at > high) to = -1; return; } const a = (low - at) / way, b = (high - at) / way; from = Math.max(from, Math.min(a, b)); to = Math.min(to, Math.max(a, b)); };
  slab(ex * c + ez * n, dx * c + dz * n, -w - room, w + room); slab(ez * c - ex * n, dz * c - dx * n, -d - room, d + room); slab(eye.y, y - eye.y, -1, s.h + 1.2 + room);
  return from <= to;
}

/** `down`: 0 a thing stands, 1 it is in its slot. `poke`: the flag of the boss that counts now, w is the size of the hole that the stands get for it. */
export function createTall(spec: WorldSpec, down: number[], poke: { set(x: number, y: number, z: number, w: number): unknown }) {
  const tall = tallOf(spec), aims: V3[] = Array.from({ length: 24 }, () => [0, 0, 0]); let n = 0;
  const see = (x: number, y: number, z: number) => { if (n < aims.length) { const a = aims[n++]; a[0] = x; a[1] = y; a[2] = z; } };
  /** Everything that must be in view now. */
  function gather(state: GameState): void {
    n = 0; const hero = look.uSee.value; let best = Infinity; poke.set(0, 0, 0, 0); if (hero.w > 0) see(hero.x, hero.y, hero.z);
    for (const w of state.warnings) { see(w.pos[0], 0.3, w.pos[2]); if (w.shape.kind === "line") see(w.shape.to[0], 0.3, w.shape.to[2]); }
    const b = state.boss; if (b && hero.w > 0 && b.act !== "jailed" && b.act !== "carried" && b.act !== "flying") {
      const x = Math.cos(b.heading) * 3.6 * b.size, z = Math.sin(b.heading) * 3.6 * b.size; see(b.pos[0], 1.2, b.pos[2]);
      for (const k of [-1, 1]) { see(b.pos[0] + x * k, 1.2, b.pos[2] + z * k); see(b.pos[0] + x * k, 5 * b.size, b.pos[2] + z * k); }
      for (const p of b.parts ?? []) if (POKES.has(p.act)) {
        const [px, py, pz] = p.pos, high = Math.max(1, py), stuck = p.act === "stuck", far = Math.hypot(px - hero.x, pz - hero.z) + (stuck ? 100 : 0); see(px, high, pz); if (far >= best) continue; best = far;
        // One that sits in a stand shows its shaft, which is on the side of the boss.
        const bx = b.pos[0] - px, bz = b.pos[2] - pz, back = stuck ? 1.4 / Math.max(1, Math.hypot(bx, bz)) : 0; poke.set(px + bx * back, high, pz + bz * back, 1.7);
      }
    }
  }
  return {
    frame(dt: number, state: GameState, eye: Vector3) {
      gather(state);
      tall.forEach((s, i) => {
        // It waits for more room before it comes up again, so that it does not go up and down at an edge.
        const more = down[i] > 0.5 ? 0.9 : 0, dx = eye.x - s.pos[0], dz = eye.z - s.pos[2], wide = s.shape.kind === "box" ? s.shape.w / 2 : s.shape.r; let away = Math.hypot(dx, dz) < wide + ROOM + more;
        for (let k = 0; k < n && !away; k++) away = between(s, eye, aims[k][0], aims[k][1], aims[k][2], 0.3 + more);
        down[i] = Math.max(0, Math.min(1, down[i] + (away ? dt / DOWN : -dt / UP)));
      });
    },
  };
}
