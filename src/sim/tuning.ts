import type { LevelSetup } from "../contract.ts";
import { DEG, clamp } from "./math.ts";

/** Every number of the rules. Metres, seconds, radians. What help and rounds may change is in `tune` at the end. */

export const HERO = {
  speed: 7.2,
  /** Full speed after 0.13 s, and a stop within 0.1 s. */
  accel: 55,
  brake: 75,
  carrySpeed: 5,
  spinSpeed: 1.8,
  r: 0.55,
  deadZone: 0.12,
  /** From here on the stick points at somebody. */
  pointing: 0.4,
  /** Turning to the way of travel, radians per second. */
  turn: 14,
  /** An early press is remembered this long. */
  buffer: 0.15,
  /** So near he only has to bend down. */
  grabReach: 2,
  /** From so far he darts there by himself, at this speed. */
  dart: 5,
  dartSpeed: 16,
  /** A boss who lies there is large: he seems to be so much nearer. */
  bossReach: 1,
  grabTime: 0.28,
  /** He has him in his hands, and the finger is still down: after this beat the spin begins. */
  holdOn: 0.3,
};
export const CROOK_R = 0.5;
export const PAL_SPEED = 6;

export const BALL = {
  speed: 19,
  range: 14,
  /** A pal kicks shorter. */
  palRange: 10,
  r: 0.4,
  back: 1.1,
  backMiss: 1.9,
  swallowed: 3.2,
  /** After the kick that brings a lid down. */
  quick: 0.4,
  dizzy: 4,
};
/**
 * Whom an attack means, see target.ts. `cone`: so clearly the stick has to point at somebody, who may be `farther` times as far then.
 * Whoever was meant before counts as nearer (`keep`, `keepNear` metres), and for `stay` seconds nobody takes the mark from him. `danger`: so near an attacker is as important as what the boss needs.
 */
export const TARGET = { cone: 35 * DEG, keepCone: 50 * DEG, farther: 1.6, keep: 0.8, keepNear: 0.3, stay: 0.4, danger: 6, /** Seconds that a picked one stays meant after the thumb has let go: the press often comes just then. */ picked: 1.5 };
export const BOMB = { reach: 5, near: 1.5, flight: 0.42, r: 2.4, stick: 3.5, back: 2.2 };

export const SPIN = {
  /** One turn in 1.7 s. */
  rate: (Math.PI * 2) / 1.7,
  gather: 0.8,
  /** The stick chooses a trick that lies within this angle. The one that is chosen stays a little longer. */
  cone: 40 * DEG,
  keepCone: 55 * DEG,
  /** Another one has to lie so much nearer to the stick. */
  keep: 20 * DEG,
};
export const TOSS = {
  speed: 19,
  weak: 3,
  miss: 11,
  /** The longest way of a throw with a goal, corners included. Reaches the jail from nearly everywhere. */
  reach: 36,
  r: 0.45,
  from: 2.6,
};

export const CAUGHT = { squash: 0.8, safe: 1.5, touch: 1.5, rescueSafe: 2.5, mask: 4 };

/** Attacks begin between `near` and `far` from the prey. `wait`: where the others stand. `pals`: how often one of them is meant. */
export const ATTACK = { near: 5, far: 6.6, wait: 8.5, pals: 0.1, late: 20, firstWarn: 2.4 };
export const GRABBER = { speed: 5, lunge: 7, lungeTime: 0.42, hitR: 1, lineW: 1.8, flat: 2, laugh: 1.2 };
/** Heroes who play for the bad guys: slower than a grabber in everything. */
export const TURNED = { speed: 4.4, run: 4.8, shy: 3.2, slower: 0.2 };
export const SNEAK = { speed: 5, see: 9.5, breath: 2.6, pant: 1.2, hide: 5 };
export const DASHER = { speed: 10, dash: 0.75, pause: 1.25, see: 12 };
export const SHIELD = { speed: 2.6, turn: 1.2, cover: 78 * DEG, stand: 5 };

export const TIMES = { intro: 1.2, jailShut: 0.25, slam: 0.9 };

/** What the player's skill, the round and lost tries may change: how crooks react, wait and warn. Never a rule or a hit. */
export type Tune = {
  /** From -0.5 (sharp player) to 1 (lost several times). */
  ease: number;
  /** Help of the kick to each side. */
  kick: number;
  /** Help of the throw to each side, on top of the width of the door. */
  throwHelp: number;
  grabberWarn: number;
  /** The line on the ground stops following this long before the jump. */
  commit: number;
  /** Grabbers and turned heroes together, from round 2 on. */
  attackers: number;
  /** Seconds between the end of an attack and the next one. */
  attackGap: number;
  /** A crook runs off this long after he has seen the hero. */
  startle: number;
  crookSpeed: number;
  /** After a hit a boss goes for the partner, for so many seconds. */
  spared: number;
  dizzyMore: number;
  /** How often a pal jumps aside, 0 to 1. */
  palDodge: number;
  /** The same for the partner, who is better at it. */
  partnerDodge: number;
  bossWarn: number;
  bossRest: number;
  bossGap: number;
  /** 1: a child who is stuck at a boss gets a lesson (aid.ts). 0 only in measurements, to see what the puzzle is worth without it. */
  aid: number;
};

export function tune(s: LevelSetup): Tune {
  const hard = s.round - 1;
  const ease = clamp(-0.5 * s.help + 0.3 * Math.min(3, s.losses), -0.5, 1);
  const up = Math.max(0, ease);
  return {
    ease,
    kick: (12 + 5 * ease - hard) * DEG,
    throwHelp: (14 + 6 * ease - 1.5 * hard) * DEG,
    grabberWarn: 1.3 + 0.5 * up,
    commit: 0.5 + 0.25 * up,
    attackers: Math.max(1, 2 + hard - (ease > 0.25 ? 1 : 0)),
    attackGap: [1.2, 0.5, 0.3][hard] * (1 + ease),
    startle: 0.3 + 0.2 * up,
    crookSpeed: 1 + 0.05 * hard - 0.12 * ease,
    spared: 60,
    dizzyMore: 1.2 * up,
    // Most friends look after themselves. A turned one is a rare and big moment.
    palDodge: clamp([0.92, 0.8, 0.75][hard] + 0.3 * ease, 0, 0.95),
    partnerDodge: clamp([0.92, 0.85, 0.8][hard] + 0.3 * ease, 0, 0.97),
    bossWarn: 1.6 + 0.5 * up,
    bossRest: 2.4 + 1.4 * ease - 0.2 * hard,
    bossGap: 1.6 * (1 + 0.5 * ease) - 0.2 * hard,
    aid: 1,
  };
}
