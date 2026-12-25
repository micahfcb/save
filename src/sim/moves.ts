import type { Button, GameEvent } from "../contract.ts";
import { canKick, kick, rangeOf } from "./ball.ts";
import { throwBomb } from "./bombs.ts";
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
  use: kick,
  why: "ball",
};
const lob: Reach = { range: BOMB.reach + BOMB.r * 0.8, speed: BOMB.reach / BOMB.flight, ground: false, lids: false };
const bomb: Move = { button: "bomb", reach: () => lob, ready: (w) => w.state.bombBack >= 1, use: throwBomb, why: "bomb" };

export const moveOf = (_w: World, u: Body): Move => (canKick(u) ? ball : bomb);
export const aim = (w: World, u: Body): void => findTarget(w, u, moveOf(w, u).reach(w, u));
