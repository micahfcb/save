/** Who can the player really see? A crook behind a house, a tree or a lantern is on the screen, and nobody sees him. */
import type { Solid, V3, WorldSpec } from "../../contract.ts";

/** Half the width of the head of a lantern and of its post, and where the head begins and ends. */
const HEAD = 0.38, POST = 0.15, NECK = 2, TOP = 3.1;
/** The scene opens tall things that stand so close to the camera, and lanterns this close to the line from it to the hero. */
const OPENS = 4.7, TALL = 3.2, CLEAR = 0.6;
/** Places on a crook, sideways and up. He is hidden when most of them are. */
const BODY = [[0, 0.45], [0, 1.1], [-0.34, 0.8], [0.34, 0.8]] as const;

/** Does the line from `a` to `b` go through this standing shape? The first and the last bit of the line do not count. */
function through(a: V3, b: V3, s: Pick<Solid, "pos" | "turn" | "shape">, low: number, high: number): boolean {
  const c = Math.cos(s.turn), n = Math.sin(s.turn), at = (p: V3) => { const x = p[0] - s.pos[0], z = p[2] - s.pos[2]; return [x * c + z * n, z * c - x * n]; };
  const [ax, az] = at(a), [bx, bz] = at(b), dx = bx - ax, dz = bz - az, dy = b[1] - a[1];
  let from = 0.02, to = 0.98;
  const cut = (p: number, d: number, lo: number, hi: number) => {
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) to = -1; return; }
    const t = (lo - p) / d, u = (hi - p) / d; from = Math.max(from, Math.min(t, u)); to = Math.min(to, Math.max(t, u));
  };
  cut(a[1], dy, low, high);
  if (s.shape.kind === "box") { cut(ax, dx, -s.shape.w / 2, s.shape.w / 2); cut(az, dz, -s.shape.d / 2, s.shape.d / 2); return from < to; }
  const aa = dx * dx + dz * dz, half = ax * dx + az * dz, root = half * half - aa * (ax * ax + az * az - s.shape.r ** 2);
  if (root <= 0 || aa < 1e-9) return false;
  from = Math.max(from, (-half - Math.sqrt(root)) / aa); to = Math.min(to, (-half + Math.sqrt(root)) / aa);
  return from < to;
}

/** Does the scene take this lantern away, because it would stand before the hero? */
function opened(eye: V3, hero: V3, at: V3): boolean {
  const x = hero[0] - eye[0], z = hero[2] - eye[2], far = Math.hypot(x, z) || 1, dx = at[0] - eye[0], dz = at[2] - eye[2], along = (dx * x + dz * z) / far;
  return along > 0 && along < far - 0.2 && Math.abs(dx * z - dz * x) / along < CLEAR;
}

/** Is the crook at `to` hidden from the camera at `eye`? `size`: 1 for a crook, more for a part of a boss. `on`: how a door or a stand is now. A stand that lies flat hides nobody. */
export function hidden(eye: V3, to: V3, hero: V3, world: Pick<WorldSpec, "solids" | "props" | "jail">, size = 1, on: (prop: string) => boolean = () => true): boolean {
  const long = Math.hypot(to[0] - eye[0], to[2] - eye[2]) || 1, sx = -(to[2] - eye[2]) / long, sz = (to[0] - eye[0]) / long;
  const round = (r: number) => ({ kind: "round", r }) as const, { jail } = world;
  const walls = world.solids.filter((s) => s.h < TALL || Math.hypot(s.pos[0] - eye[0], s.pos[2] - eye[2]) - (s.shape.kind === "round" ? s.shape.r : Math.min(s.shape.w, s.shape.d) / 2) > OPENS);
  for (const p of world.props) { const at = p.solid && (on(p.id) ? p.solid.on : p.solid.off); if (at) walls.push({ id: p.id, look: p.solid!.look, ...at, shape: { kind: "box", w: p.solid!.w, d: p.solid!.d }, h: p.solid!.h }); }
  const lamps = world.props.filter((l) => l.kind === "lantern" && !opened(eye, hero, l.pos));
  let lost = 0;
  for (const [side, up] of BODY) {
    const p: V3 = [to[0] + sx * side * size, to[1] + up * size, to[2] + sz * side * size];
    const wall = through(eye, p, { ...jail, shape: { kind: "box", w: jail.w, d: jail.d } }, 0, jail.h) || walls.some((s) => through(eye, p, s, 0, s.h))
      || lamps.some((l) => through(eye, p, { pos: l.pos, turn: 0, shape: round(HEAD) }, NECK, TOP) || through(eye, p, { pos: l.pos, turn: 0, shape: round(POST) }, 0, NECK));
    if (wall) lost++;
  }
  return lost > BODY.length / 2;
}
