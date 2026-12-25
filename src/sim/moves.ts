import type { Button, GameEvent } from "../contract.ts";
import { canKick, juggle, kick, rangeOf } from "./ball.ts";
import { throwBomb } from "./bombs.ts";
import { powerOf, powerReady, usePower } from "./powers/index.ts";
import { findTarget, type Reach } from "./target.ts";
import { BALL, BOMB } from "./tuning.ts";
import type { Body, World } from "./world.ts";

/**
 * What the attack button does for each kind of hero. This is the only place that knows it. A hero with a move of his own gets an entry in `moveOf`.
 * `use` is called after `findTarget`, so `state.target`, `state.prop` and `w.shot.heading` say whom he means. The hero turns there by himself.
 */
export type Move = {
  button: Button;
  /** Whom it can reach from here. */
  reach(w: World, u: Body): Reach;
  ready(w: World, u: Body): boolean;
  use(w: World, u: Body): void;
  /** The word in the event `refused` when it is not ready. */
  why: Extract<GameEvent, { type: "refused" }>["why"];
};

const ball: Move = {
  button: "kick",
  reach: (_w, u) => ({ range: rangeOf(u), speed: BALL.speed, ground: true, lids: true }),
  ready: (w) => w.state.ball.state === "ready",
  // Nobody there: the ball stays with him, so it is ready for the one who comes.
  use: (w, u) => (w.shot.at === null ? juggle(w, u) : kick(w, u)),
  why: "ball",
};
const lob: Reach = { range: BOMB.reach + BOMB.r * 0.8, speed: BOMB.reach / BOMB.flight, ground: false, lids: false };
const bomb: Move = { button: "bomb", reach: () => lob, ready: (w) => w.state.bombBack >= 1, use: throwBomb, why: "bomb" };

/** A boss hero's own move, against crooks. At everything else he kicks, so no boss needs to know who is in the team. Nobody there: he only juggles, and the power stays ready. */
const power: Move = { button: "power", reach: (_w, u) => powerOf(u)!.reach, ready: powerReady, use: (w, u) => (w.shot.at === null ? juggle(w, u) : usePower(w, u)), why: "power" };
const thing = (w: World) => w.shot.at === "boss" || w.shot.at === "prop";
/** He looks with the ball first. When that would be a crook, or nobody in a wave, he looks again with his power. */
function starMove(w: World, u: Body): Move {
  const { key, since } = w.shot;
  findTarget(w, u, ball.reach(w, u));
  if (thing(w) || (w.shot.at === null && w.state.phase === "boss")) return ball;
  // The first look must not renew the time of the mark.
  w.shot.key = key;
  w.shot.since = since;
  findTarget(w, u, power.reach(w, u));
  return thing(w) ? ball : power;
}

export const moveOf = (w: World, u: Body): Move => (powerOf(u) ? starMove(w, u) : canKick(u) ? ball : bomb);
export function aim(w: World, u: Body): void {
  if (powerOf(u)) starMove(w, u);
  else findTarget(w, u, moveOf(w, u).reach(w, u));
}
