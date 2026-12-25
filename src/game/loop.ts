/** Runs one level: fixed steps for the rules, any rate for the picture. It joins rules, picture, sound and screen, and knows none of them. */
import { STEP, type Game, type GameEvent, type GameState, type Input } from "../contract.ts";

/** A slower device gets a slower game, never a jump. */
export const MOST_STEPS = 4;
/** After a pause the clock comes back to full speed in this time, so nobody is caught while the thumbs find their places. */
const WAKE = 0.9;

export type LoopParts = {
  game: Game;
  /** The input for the next step. */
  read(): Input;
  /** After each step, for what depends on the state between two steps. */
  stepped?(state: GameState): void;
  /** One picture. `events`: everything since the last one. `alpha` blends the last two steps. */
  draw(dt: number, state: GameState, events: GameEvent[], alpha: number): void;
  onEvent(e: GameEvent): void;
  /** Average milliseconds for a frame, about once in two seconds. */
  onPace?(ms: number): void;
};
export type Clock = { now(): number; request(f: (t: number) => void): number; cancel(id: number): void };
const browser: Clock = { now: () => performance.now(), request: (f) => requestAnimationFrame(f), cancel: (id) => cancelAnimationFrame(id) };

export type Loop = {
  run(on: boolean): void;
  readonly running: boolean;
  /** One frame by hand: the first picture, or a picture while the game rests. */
  frame(dt: number): void;
  dispose(): void;
};

export function createLoop(p: LoopParts, clock: Clock = browser): Loop {
  const { state } = p.game;
  let handle = 0, last = 0, rest = 0, running = false, dead = false, sum = 0, count = 0, awake = WAKE, events: GameEvent[] = [];

  const loop: Loop = {
    get running() { return running; },
    run(on) {
      if (on === running || dead) return;
      running = on; clock.cancel(handle);
      if (on) { last = clock.now(); sum = count = 0; handle = clock.request(tick); }
      else awake = 0;
    },
    frame(dt) {
      if (dt > 0) {
        const speed = awake < WAKE ? 0.15 + 0.85 * (awake / WAKE) ** 2 : 1;
        awake = Math.min(WAKE, awake + dt);
        rest += dt * speed;
        let steps = Math.min(MOST_STEPS, Math.floor(rest / STEP + 1e-6));
        rest = steps === MOST_STEPS ? Math.min(rest - steps * STEP, STEP * 0.999) : rest - steps * STEP;
        rest = Math.max(0, rest);
        for (; steps > 0 && !dead; steps--) {
          p.game.step(p.read());
          for (const e of state.events) { events.push(e); p.onEvent(e); }
          p.stepped?.(state);
        }
      }
      if (dead) return;
      const seen = events; events = [];
      p.draw(dt, state, seen, rest / STEP);
    },
    dispose() { running = false; dead = true; clock.cancel(handle); },
  };
  const tick = (now: number) => {
    if (!running) return;
    handle = clock.request(tick);
    const ms = now - last; last = now;
    loop.frame(Math.min(0.1, Math.max(0, ms / 1000)));
    // A frame that long is a sleeping tab, and no measure of the device.
    if (ms > 0 && ms < 250) { sum += ms; count++; }
    if (count === 120) { const pace = sum / count; sum = count = 0; p.onPace?.(pace); }
  };
  return loop;
}
