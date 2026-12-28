import type { V3 } from "../contract.ts";
import { ZIP_ROUTES } from "../worlds/zipperland.ts";
import { clamp, headingOf, hyp } from "./math.ts";

type Run = { start: V3; end: V3; from: number; len: number; dx: number; dz: number };
type Track = { id: string; jam?: number; runs: Run[]; length: number };

export const ZIP_TRACKS: readonly Track[] = ZIP_ROUTES.map(({ id, jam, points }) => {
  let from = 0;
  const runs = points.slice(1).map((end, i) => {
    const start = points[i], x = end[0] - start[0], z = end[2] - start[2], len = hyp(x, z);
    const run = { start, end, from, len, dx: x / len, dz: z / len };
    from += len;
    return run;
  });
  return { id, jam, runs, length: from };
});

export function zipPose(route: number, distance: number): { pos: V3; heading: number } {
  const track = ZIP_TRACKS[route], s = clamp(distance, 0, track.length);
  const e = track.runs.find((r) => s < r.from + r.len) ?? track.runs.at(-1)!;
  const k = s - e.from;
  return { pos: [e.start[0] + e.dx * k, e.start[1], e.start[2] + e.dz * k], heading: headingOf(e.dx, e.dz) };
}

/** Project onto the local stretch of tape so a nearby corner can turn without jumping to a distant part. */
export function zipNear(route: number, p: V3, from: number, to: number): { along: number; away: number } {
  const track = ZIP_TRACKS[route];
  let along = clamp(from, 0, track.length), away = Infinity;
  for (const r of track.runs) {
    const lo = Math.max(0, from - r.from), hi = Math.min(r.len, to - r.from);
    if (lo > hi) continue;
    const k = clamp((p[0] - r.start[0]) * r.dx + (p[2] - r.start[2]) * r.dz, lo, hi);
    const d = hyp(p[0] - r.start[0] - r.dx * k, p[2] - r.start[2] - r.dz * k);
    if (d < away) {
      along = r.from + k;
      away = d;
    }
  }
  return { along, away };
}
