import { STEP, type GameEvent, type GameState, type LevelSetup } from "../../contract.ts";
import { createWorld, step } from "../index.ts";
import type { Tune } from "../tuning.ts";
import { headingOf, turnTo } from "../math.ts";
import { PLAYERS } from "./index.ts";

/** One try at a level, and what happened in it. */
export type Run = {
  end: "won" | "lost" | "late";
  time: number;
  wave: number;
  bossStage: number;
  stars: number;
  tricks: number;
  /** Seconds until the first kick or bomb, and until the first crook is in jail. */
  firstAct: number;
  firstJail: number;
  /** The longest stretch in which nothing happened for the player. */
  empty: number;
  waveTimes: number[];
  /** Heroes turned in each wave, and last at the boss. And how often it was the played one. */
  turned: number[];
  turnedMe: number;
  /** Seconds of play, and those with two warnings or more at once. */
  play: number;
  crowded: number;
  /** Kicks at a marked target, and those that made somebody dizzy or hurt the boss. */
  marked: number;
  landed: number;
  bossTime: number;
  events: Record<string, number>;
};

/** Events that say that something happens. A refused press or a bounce does not. */
const NEWS = new Set(["ballHit", "ballBlocked", "bombBurst", "grab", "toss", "jailed", "squashed", "turned", "rescued", "lunge", "lungeMissed", "propOn", "boss", "wave", "joined", "warn", "partnerCatch"]);

/** A simple camera, like the one of the picture: it follows the way of the hero, and turns to the jail while he carries. */
export function createCamera(): (s: GameState) => number {
  let h = 0;
  return (s) => {
    const a = s.units.find((u) => u.id === s.active)!;
    if (a.act === "spin") return h;
    if (a.carries !== undefined) h = turnTo(h, headingOf(-a.pos[0], -14 - a.pos[2]), 1.6 * STEP);
    else if (Math.hypot(a.vel[0], a.vel[2]) > 2) {
      const goal = headingOf(a.vel[0], a.vel[2]);
      const off = Math.abs(Math.atan2(Math.sin(goal - h), Math.cos(goal - h)));
      // Walking towards the camera does not turn it.
      if (off < 2.4) h = turnTo(h, goal, Math.min(1.5, off * 1.4) * STEP);
    }
    return h;
  };
}

export function run(setup: LevelSetup, who: string, limit = 600, trial: Partial<Tune> = {}): Run {
  const w = createWorld(setup, trial);
  const s = w.state;
  const player = PLAYERS[who](setup.seed);
  const camera = createCamera();
  const r: Run = { end: "late", time: 0, wave: s.wave, bossStage: 0, stars: 0, tricks: 0, firstAct: -1, firstJail: -1, empty: 0, waveTimes: [], turned: [], turnedMe: 0, play: 0, crowded: 0, marked: 0, landed: 0, bossTime: 0, events: {} };
  let quiet = 0;
  let open = false;
  while (s.time < limit) {
    const me = s.active;
    const aimed = s.target !== null;
    step(w, player(s, camera(s)));
    const place = s.phase === "boss" ? s.waves : s.wave - 1;
    if (s.phase === "wave" || s.phase === "boss") {
      r.play += STEP;
      if (s.warnings.length > 1) r.crowded += STEP;
    }
    quiet += STEP;
    for (const e of s.events as GameEvent[]) {
      r.events[e.type] = (r.events[e.type] ?? 0) + 1;
      if (e.type === "toss") r.events[`toss:${e.route}`] = (r.events[`toss:${e.route}`] ?? 0) + 1;
      if (e.type === "boss") r.events[`boss:${e.what}`] = (r.events[`boss:${e.what}`] ?? 0) + 1;
      if (e.type === "turned") {
        r.turned[place] = (r.turned[place] ?? 0) + 1;
        if (e.unit === me) r.turnedMe++;
      }
      if (e.type === "kick") {
        open = aimed;
        if (aimed) r.marked++;
      }
      if (e.type === "ballHit" && open) {
        open = false;
        r.landed++;
      }
      if (NEWS.has(e.type)) quiet = 0;
      if ((e.type === "kick" || e.type === "bombThrown") && r.firstAct < 0) r.firstAct = s.time;
      if (e.type === "jailed" && r.firstJail < 0) r.firstJail = s.time;
      if (e.type === "wave") r.waveTimes.push(0);
    }
    if (s.phase === "wave") r.waveTimes[r.waveTimes.length - 1] += STEP;
    if (s.phase === "boss") r.bossTime += STEP;
    r.empty = Math.max(r.empty, quiet);
    if (s.phase === "won" || s.phase === "lost") {
      r.end = s.phase;
      break;
    }
  }
  r.time = s.time;
  r.wave = s.wave;
  r.bossStage = s.boss?.stage ?? 0;
  r.stars = s.score.stars;
  r.tricks = s.score.tricks;
  return r;
}

/** The setup after a loss, as the game does it: same wave or same stage of the boss, and a little more help. */
export const again = (setup: LevelSetup, r: Run): LevelSetup => ({
  ...setup, seed: setup.seed + 1000, losses: setup.losses + 1, from: { wave: Math.min(r.wave, 99), ...(r.bossStage > 0 ? { bossStage: r.bossStage } : {}) },
});
