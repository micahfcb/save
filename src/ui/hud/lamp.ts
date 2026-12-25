/** Which dark lantern to point at in the fight with the ghost. He is solid only in the light, so without a lantern near him every kick goes through. */
import type { GameState, PropSpec, V3 } from "../../contract.ts";

/** Metres past the light of a lantern. While he or the hero is so near, the light may still catch him, because he comes to the hero. */
const NEAR = 5;
/** Another lantern must be so much nearer before the sign moves over to it. */
const CLEAR = 3;

const flat = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);

/** `last`: the lantern that the sign pointed at before. */
export function lampToLight(s: Pick<GameState, "phase" | "boss" | "props" | "prop" | "hintAt" | "button">, props: PropSpec[], hero: V3 | undefined, last: string | null): PropSpec | null {
  const b = s.boss;
  if (!hero || !b || b.id !== "ghost" || s.phase !== "boss" || b.solid > 0.5 || s.button === "toss") return null;
  const lamps = props.filter((p) => p.kind === "lantern"), lit = (p: PropSpec) => (s.props.find((x) => x.id === p.id)?.on ?? 0) > 0.5;
  if (lamps.some((p) => lit(p) && Math.min(flat(p.pos, b.pos), flat(p.pos, hero)) < p.r + NEAR)) return null;
  const dark = lamps.filter((p) => !lit(p));
  // The one that a kick lights now comes first, then the choice of the rules.
  const sure = dark.find((p) => p.id === s.prop) ?? (s.hintAt ? dark.find((p) => flat(p.pos, s.hintAt!) < 0.5) : undefined);
  if (sure) return sure;
  let best: PropSpec | null = null;
  for (const p of dark) if (!best || flat(p.pos, hero) < flat(best.pos, hero)) best = p;
  const old = dark.find((p) => p.id === last);
  return old && best && flat(old.pos, hero) < flat(best.pos, hero) + CLEAR ? old : best;
}
