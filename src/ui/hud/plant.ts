/** Which pepper is worth a kick: one with a crook behind it in the waves, or one that would hit the sock now. */
import type { GameState, PropSpec, V3, WorldSpec } from "../../contract.ts";

/** How near its plant has to be, how far a pepper flies, and how far beside its way a crook may stand, in radians. The last two are those of the rules, a little stricter. */
const NEAR = 8, FAR = 13, BESIDE = 0.3;
const GONE = new Set(["dizzy", "carried", "flying", "jailed"]);
/** He is up, and it is not too late for this time. */
const UP = new Set(["look", "aim", "load", "hungry", "yum", "tied"]);

/** So far a pepper flies to him. */
const REACH = 14;

type World = Pick<WorldSpec, "props" | "solids">;
const ripe = (s: Pick<GameState, "props">, p: PropSpec): boolean => p.kind === "pepper" && (s.props.find((x) => x.id === p.id)?.on ?? 0) >= 1;
/** Nothing stands between the plant and this place, and it is not too far. */
function free(world: World, p: PropSpec, to: V3, far: number): boolean {
  const x = to[0] - p.pos[0], z = to[2] - p.pos[2], d = Math.hypot(x, z); if (d > far || d < 1) return false;
  return world.solids.every((o) => {
    const r = o.shape.kind === "round" ? o.shape.r : Math.hypot(o.shape.w, o.shape.d) / 2, ox = o.pos[0] - p.pos[0], oz = o.pos[2] - p.pos[2], k = Math.max(0, Math.min(1, (ox * x + oz * z) / (d * d)));
    return Math.hypot(ox - x * k, oz - z * k) > r + 0.5;
  });
}

/** The first pepper of the waves that is worth a kick: ripe, near the hero, and a crook behind it. */
export function plantToShow(s: Pick<GameState, "phase" | "props" | "units">, world: World, hero: V3): PropSpec | null {
  if (s.phase !== "wave") return null;
  for (const p of world.props) {
    if (!ripe(s, p)) continue;
    const hx = p.pos[0] - hero[0], hz = p.pos[2] - hero[2], near = Math.hypot(hx, hz); if (near > NEAR || near < 0.5) continue;
    for (const u of s.units) {
      if (u.side !== "crook" || GONE.has(u.act)) continue;
      const x = u.pos[0] - p.pos[0], z = u.pos[2] - p.pos[2], d = Math.hypot(x, z); if (d < 1 || Math.acos(Math.max(-1, Math.min(1, (x * hx + z * hz) / (d * near)))) > BESIDE) continue;
      if (free(world, p, u.pos, FAR)) return p;
    }
  }
  return null;
}

/** The nearest pepper that the sock would swallow now. The rules point at it with their hint, but not while the hint is about a turned friend. */
export function plantForHim(s: Pick<GameState, "phase" | "props" | "boss" | "peppers" | "prop">, world: World, hero: V3): PropSpec | null {
  const b = s.boss;
  if (s.phase !== "boss" || b?.id !== "sock") return null;
  // The rules say that a kick counts now.
  const now = s.prop ? world.props.find((p) => p.id === s.prop && ripe(s, p)) : undefined; if (now) return now;
  if (!UP.has(b.act) || !((b.x.wide ?? 0) > 0) || s.peppers?.length) return null;
  let best: PropSpec | null = null, least = Infinity;
  for (const p of world.props) { const d = Math.hypot(p.pos[0] - hero[0], p.pos[2] - hero[2]); if (d < least && ripe(s, p) && free(world, p, b.pos, REACH)) { best = p; least = d; } }
  return best;
}
