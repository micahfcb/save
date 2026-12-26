import type { GameState } from "../../contract.ts";
import type { BossSigns, OwnHint } from "./types.ts";

type Way = "up" | "down" | "left" | "right";
/** A sign for each way: what the pictures say is always the arrow that helps. Its tip touches that arrow. */
const each = (name: string, line: string, done?: string[]): Record<string, OwnHint> => Object.fromEntries((["up", "down", "left", "right"] as Way[]).map((way) => [`${name}-${way}`, { line, sign: `${name}-${way}`, high: 0.5, low: true, arrow: way === "up" ? "spider-arrow" : `spider-arrow-${way}`, hand: "stick", done }]));
const kicks = (s: GameState) => (s.target !== null && s.target > 0 ? "action" as const : null);
const THIEF = (way: Way): OwnHint => ({ line: "Get the arrow back!", sign: `thief-${way}`, high: 2.8, arrow: `spider-arrow-${way}`, hand: kicks, done: ["back"] });
export const spider: BossSigns = {
  hints: {
    ...each("truck", "Drive the truck!"),
    ...each("arrow", "Stand on the arrow!", ["bonk", "step"]),
    // He only takes one of these two.
    "thief-left": THIEF("left"), "thief-right": THIEF("right"),
  },
  film: { seconds: 6, line: "Drive him around!" },
  marks: { of: 4, at: (b) => Math.min(4, 5 - (b.x.left ?? 4)) },
  deaf: (b) => b.act !== "flip" && b.act !== "back" && b.act !== "dizzy",
  seek: (b) => (b.act === "crouch" || b.act === "pounce" ? { after: 0.1, hot: true } : b.act === "back" ? { after: 0.6 } : { after: 1.8 }),
  tips: { pounce: [{ pic: "spider-arrow-right", line: "Stand on the arrow!", sign: "arrow-right" }, { pic: "marker", line: "Leave the red ground!", sign: "away" }] },
  power: "spider-net", powerFilm: ["spider-net"],
  pictures: ["spider-arrow", "spider-arrow-down", "spider-arrow-left", "spider-arrow-right", "spider-truck", "spider-back", "spider-leg", "bed", "bed-gold", "ball", "crook-sneak"],
};
