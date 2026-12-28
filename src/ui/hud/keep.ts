/** Project the parts that must stay clear of signs and captions. */
import type { GameState, V3 } from "../../contract.ts";
import type { Box } from "./draw.ts";

type Project = (p: V3) => { x: number; y: number; seen: boolean } | null;
/** Places on him and on the walls, in metres. They are those of the rules. */
const GLASS = { out: 0.8, up: 1.15, r: 0.6 }, LUMP_R = 0.6;
const GONE = new Set(["dizzy", "carried", "flying", "jailed", "slip"]);

/** A round thing in the world as a box on the screen. */
export function boxAt(p: V3, r: number, project: Project): Box | null {
  const c = project(p), up = project([p[0], p[1] + r, p[2]]); if (!c?.seen || !up) return null;
  const k = Math.max(3, Math.hypot(up.x - c.x, up.y - c.y)); return { left: c.x - k, right: c.x + k, top: c.y - k, bottom: c.y + k };
}
export function keepOf(s: GameState, project: Project): Box[] {
  const b = s.boss, all: Box[] = [];
  if (s.phase !== "boss" || !b || GONE.has(b.act)) return all;
  const add = (x: Box | null) => { if (x) all.push(x); };
  if (b.id === "rook") {
    add(boxAt([b.pos[0], b.pos[1]+1.55, b.pos[2]], 1.75, project));
    for (const p of b.parts ?? []) {
      if (p.act === "off" || p.act === "spent") continue;
      if (p.id.startsWith("fountain")) add(boxAt(p.pos, 1.15, project));
      if (p.id.startsWith("dot-")) add(boxAt(p.pos, .4, project));
    }
    return all;
  }
  if (b.id !== "robot") return all;
  add(boxAt([b.pos[0] + Math.sin(b.heading) * GLASS.out * b.size, b.pos[1] + GLASS.up * b.size, b.pos[2] - Math.cos(b.heading) * GLASS.out * b.size], GLASS.r * b.size, project));
  for (const p of b.parts ?? []) if (p.id.startsWith("lump") && (p.act === "hot" || p.act === "ready")) add(boxAt(p.pos, LUMP_R, project));
  for (const w of s.warnings) {
    if (w.shape.kind !== "line") continue;
    // Pieces of the lane, so that a slanted one does not close half of the picture.
    const { to, w: wide } = w.shape, dx = to[0] - w.pos[0], dz = to[2] - w.pos[2], long = Math.hypot(dx, dz) || 1, n = Math.max(1, Math.ceil(long / 1.5)), sx = (-dz / long) * wide / 2, sz = (dx / long) * wide / 2;
    for (let i = 0; i < n; i++) {
      const at = [i / n, (i + 1) / n].flatMap((k) => [-1, 1].map((q) => project([w.pos[0] + dx * k + sx * q, 0.05, w.pos[2] + dz * k + sz * q])));
      if (at.some((p) => !p?.seen)) continue;
      const xs = at.map((p) => p!.x), ys = at.map((p) => p!.y); all.push({ left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) });
    }
  }
  return all;
}
