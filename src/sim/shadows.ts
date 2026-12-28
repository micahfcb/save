import { STEP, type Boss, type V3 } from "../contract.ts";
import { FOCUS_DEPTH, LENSES, SCREEN_HALF, SCREEN_Z, TRAP } from "../worlds/shadowstage.ts";
import { clamp } from "./math.ts";
import { at, isFit, say, type Body, type World } from "./world.ts";

type Part = NonNullable<Boss["parts"]>[number];
export type Theater = { parts: Part[]; x: Record<string, number> };

export const SHADOW = 2, MATE = 3, WOLF = 4, NET = 5, CURTAIN = 6;
export const TALL = 1.3;
const MAX_SHADOW = 6.45;

export function go(p: { act: string; t: number; dur: number }, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

const screen: V3 = [0, 0, SCREEN_Z];
export function theater(two = false, trap = false): Theater {
  const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });
  return {
    parts: [
      part("lamp-a", LENSES[0], "lit"), part("lamp-b", LENSES[1], two ? "lit" : "hidden"),
      part("shadow-hero", screen, "hidden"), part("shadow-partner", screen, "hidden"), part("shadow-wolf", screen, trap ? "cast" : "hidden"),
      part("trap", TRAP, trap ? "open" : "hidden"), part("curtain", screen, "open"),
    ],
    x: { size0: 0, size1: 0, sizeW: 0, hero: -1, mate: -1, lamp: 0, other: two ? 1 : -1, curtain: 1, need: 0, fill: 0 },
  };
}

export const focus = (l: V3): V3 => [l[0], 0, l[2] - FOCUS_DEPTH];

export function theaterEvent(w: World, what: string, pos: V3): void {
  say(w, { type: "boss", what, pos: at(pos), stage: w.state.boss?.stage ?? 0 });
}

export function rail(g: Theater, time: number): void {
  const p = g.parts[0].pos;
  p[0] = LENSES[0][0] + 5.75 * Math.sin(time * 0.48);
}

/** Pan through the actor from the lens. The screen edge gradually cuts off the shadow. */
export function projection(lens: V3, actor: V3, tall = TALL): { x: number; height: number } {
  const d = lens[2] - actor[2];
  if (d < 0.35 || actor[2] < SCREEN_Z) return { x: lens[0], height: 0 };
  const scale = (lens[2] - SCREEN_Z) / Math.max(2.4, d);
  const raw = lens[0] + (actor[0] - lens[0]) * scale;
  const x = clamp(raw, -SCREEN_HALF, SCREEN_HALF);
  const edge = Math.max(0, 1 - Math.abs(raw - x) / 5.7);
  return { x, height: Math.min(tall * scale, MAX_SHADOW) * edge };
}

export function canCast(u: Body | null | undefined): u is Body {
  return !!u && isFit(u) && u.act !== "squashed";
}

export function castHero(g: Theater, i: 0 | 1, u: Body | null, from: V3 | null, lamp: number): number {
  const p = g.parts[SHADOW + i];
  const shadow = from && lamp >= 0 ? projection(g.parts[lamp].pos, from) : { x: 0, height: 0 };
  g.x[`size${i}`] = shadow.height;
  g.x[i === 0 ? "hero" : "mate"] = u?.id ?? -1;
  p.act = shadow.height > 0.05 ? "cast" : "hidden";
  p.pos[0] = shadow.x;
  p.heading = u?.heading ?? 0;
  return shadow.height;
}

export function selectLamp(g: Theater, hero: Body): void {
  if (g.parts[1].act === "hidden") return;
  const [a, b] = g.parts;
  const middle = (a.pos[0] + b.pos[0]) / 2, x = hero.pos[0];
  if (x < middle - 0.6) g.x.lamp = 0;
  else if (x > middle + 0.6) g.x.lamp = 1;
  g.x.other = 1 - g.x.lamp;
}

export function stepTheater(g: Theater): void {
  for (const p of g.parts) p.t += STEP;
}

/** The curtain stays open long enough to combine the shadows or come back after a swipe. */
export function stepCurtain(w: World, g: Theater): void {
  const p = g.parts[CURTAIN];
  if (p.act === "opening") g.x.curtain = Math.min(1, p.t / p.dur);
  if (p.act === "closing") g.x.curtain = Math.max(0, 1 - p.t / p.dur);
  if (!p.dur || p.t < p.dur) return;
  if (p.act === "open") {
    go(p, "closing", 0.7);
    theaterEvent(w, "curtain", p.pos);
  } else if (p.act === "closing") go(p, "closed", 2.05);
  else if (p.act === "closed") {
    go(p, "opening", 0.72);
    theaterEvent(w, "open", p.pos);
  } else go(p, "open", 5.45);
}
