import { cast, isFree, type Ground } from "./ground.ts";
import { hyp } from "./math.ts";

/**
 * The way round walls to one place, from everywhere at once: a grid of 1 m that counts the steps to that place.
 * Filled again only when the place or a wall has moved. Nothing is allocated after it was made.
 */
const N = 46;
const HALF = N / 2;
export type Field = { fill(x: number, z: number): void; changed(): void; way(x: number, z: number): boolean; out: { x: number; z: number } };

export function createField(ground: Ground): Field {
  const open = new Uint8Array(N * N);
  const far = new Int16Array(N * N);
  const queue = new Int16Array(N * N);
  let stale = true;
  let goal = -1;
  const cell = (x: number, z: number) => {
    const i = Math.max(0, Math.min(N - 1, Math.floor(x + HALF)));
    const j = Math.max(0, Math.min(N - 1, Math.floor(z + HALF)));
    return j * N + i;
  };
  const midX = (c: number) => (c % N) - HALF + 0.5;
  const midZ = (c: number) => Math.floor(c / N) - HALF + 0.5;
  /** The open cell at this place, or the nearest beside it. */
  const near = (x: number, z: number) => {
    const c = cell(x, z);
    if (open[c]) return c;
    let best = c;
    let d = 9;
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        const k = cell(x + i, z + j);
        if (!open[k]) continue;
        const l = hyp(midX(k) - x, midZ(k) - z);
        if (l < d) {
          d = l;
          best = k;
        }
      }
    }
    return best;
  };
  const SIDES = [1, -1, N, -N];
  const field: Field = {
    out: { x: 0, z: 0 },
    changed() {
      stale = true;
    },
    fill(x, z) {
      if (stale) for (let c = 0; c < N * N; c++) open[c] = isFree(ground, midX(c), midZ(c), 0.6) ? 1 : 0;
      const to = near(x, z);
      if (to === goal && !stale) return;
      goal = to;
      stale = false;
      far.fill(-1);
      far[goal] = 0;
      queue[0] = goal;
      let end = 1;
      for (let i = 0; i < end; i++) {
        const c = queue[i];
        for (const s of SIDES) {
          const k = c + s;
          if (k < 0 || k >= N * N || !open[k] || far[k] >= 0) continue;
          far[k] = far[c] + 1;
          queue[end++] = k;
        }
      }
    },
    /** The next direction from here, in `out`. False when there is no way. */
    way(x, z) {
      let c = near(x, z);
      if (goal < 0 || far[c] < 0) return false;
      let found = false;
      // Along the way as far as he can see.
      for (let step = 0; step < 9 && far[c] > 0; step++) {
        for (const s of SIDES) {
          const k = c + s;
          if (k >= 0 && k < N * N && far[k] >= 0 && far[k] < far[c]) {
            c = k;
            break;
          }
        }
        const dx = midX(c) - x;
        const dz = midZ(c) - z;
        const d = hyp(dx, dz);
        if (d < 0.2) continue;
        if (found && cast(ground, x, z, dx / d, dz / d, d, 0.5, "walk") < d - 0.05) break;
        field.out.x = dx / d;
        field.out.z = dz / d;
        found = true;
      }
      return found;
    },
  };
  return field;
}
