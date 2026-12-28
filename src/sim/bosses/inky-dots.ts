import { STEP, type Boss, type V3 } from "../../contract.ts";
import { at, flatDist, say, type World } from "../world.ts";

/** Ordered outlines, viewed from the hero's side of the arena. */
const OUTLINES: readonly (readonly V3[])[] = [
  [[0, 0, 6], [-5.2, 0, 0.5], [0, 0, -4], [5.2, 0, 0.5]],
  [[-5.2, 0, 4.3], [-4.2, 0, -1.6], [-0.7, 0, -4.5], [5.5, 0, -2.9], [3.2, 0, 3.8]],
  [[0, 0, 5.5], [-5.3, 0, 4.1], [-6, 0, -1.3], [-1.7, 0, -4.3], [4.7, 0, -2.7], [5.4, 0, 3]],
];
const WAVE_OUTLINES: readonly (readonly V3[])[] = [
  [[0, 0, 9.5], [-3.9, 0, 5.7], [0.5, 0, 2.8]],
  [[5.5, 0, 8.5], [7.2, 0, 3.8], [2.7, 0, 0.7]],
  [[-1.5, 0, 8.5], [-5.6, 0, 5], [-5.1, 0, 0.5], [0.2, 0, -0.2]],
];
export const DOT_REACH = 1.45;
type Dot = NonNullable<Boss["parts"]>[number];
export type Drawing = { x: Record<string, number>; parts?: Dot[] };

export const blank = (shape: number) => ({ draw: 0, shape, shift: -1, wipe: -1 });
const dots = (points: readonly V3[]): Dot[] => points.map((pos, i) => ({ id: `dot${i}`, act: i === 0 ? "next" : "wait", t: 0, dur: 0, pos: at(pos), heading: 0 }));
export const outline = (shape: number) => dots(OUTLINES[shape]);
export const waveOutline = (wave: number) => dots(WAVE_OUTLINES[wave - 1]);
export const nextDot = ({ parts, x }: Drawing): Dot | undefined => parts?.[x.draw];
export const ageDots = (drawing: Drawing): void => { for (const part of drawing.parts!) part.t += STEP; };
export const closeEnough = (actor: V3, next: Dot): boolean => flatDist(actor, next.pos) <= DOT_REACH;

/** Transitions owned by the drawing. The game and the intro use the same dot order. */
export function connect(w: World, drawing: Drawing, stage: number, twist = true): boolean {
  const { parts, x } = drawing, i = x.draw, dot = parts![i];
  const event = (what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage });
  if (twist && stage === 3 && i === 4 && x.wipe < 0) {
    // The player has reached the following dot. Erase the prior segment and send them back to restore it.
    x.wipe = --x.draw;
    parts![x.wipe].act = "next";
    parts![x.wipe].t = 0;
    dot.act = "wait";
    dot.t = 0;
    event("wipe", parts![x.wipe].pos);
    return false;
  }
  dot.act = "lit";
  dot.t = 0;
  x.draw++;
  event("dot", dot.pos);
  const next = nextDot(drawing);
  if (!next) return true;
  if (twist && stage === 2 && x.draw === 2 && x.shift < 0) {
    x.shift = x.draw;
    next.pos = [next.pos[0] + 1.35, 0, next.pos[2] - 1.6];
    event("shift", next.pos);
  }
  next.act = "next";
  next.t = 0;
  return false;
}
