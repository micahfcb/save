import { hyp } from "./math.ts";
import type { Cheek } from "./cheek.ts";
import type { Aim, GameEvent, GameState, HeroKind, CrookKind, LevelSetup, Unit, V3, WorldSpec, Act, Button } from "../contract.ts";
import type { BossRules } from "./bosses/boss.ts";
import type { Field } from "./field.ts";
import type { Ground } from "./ground.ts";
import type { PowerMind } from "./powers/shared.ts";
import type { LevelTable } from "./levels/index.ts";
import type { Rnd } from "./rng.ts";
import type { Tune } from "./tuning.ts";

/** What a unit remembers. One shape for everybody, so that the loop stays fast. Each file says how it uses it. */
export type Mind = {
  /** Own speed, before pushing. */
  vx: number;
  vz: number;
  /** Where the brain wants to go: a direction with length 1, or 0 to stand. And how fast. */
  wx: number;
  wz: number;
  speed: number;
  /** Seconds until the next thought. Thoughts are spread over the steps. */
  think: number;
  /** Side on which this unit last went round something. */
  side: number;
  /** Timers and a goal of the brain. */
  a: number;
  b: number;
  gx: number;
  gz: number;
  mark: number;
  /** Whom a lunge follows, and how far it goes. */
  prey: number;
  reach: number;
  /** One of the five who can be played, and turned. */
  team: boolean;
  /** Seconds in which nothing can hit it. */
  safe: number;
  /** Seconds in which a boss leaves him alone after a hit. */
  spared: number;
  /** Who threw the one that he slams now. */
  thrower: number;
  /** The last kick that hit it, so that one kick counts once. */
  kick: number;
  /** The warning that this unit has already decided about, and if it jumps aside. */
  seen: number;
  dodge: boolean;
  /** A cheerer's place in `seats`, or -1. */
  seat: number;
  /** Where it was before this step, for the true speed. */
  px: number;
  py: number;
  pz: number;
};
export type Body = Unit & { mind: Mind };

/** A crook in the air. He follows the drawn line exactly. */
export type Flight = {
  id: number;
  thrower: number;
  path: V3[];
  /** Length of the line, how far he is, and the corner behind him. */
  len: number;
  gone: number;
  corner: number;
  route: "jail" | "bounce" | "partner" | "miss" | "weak";
  /** Dizzy crooks that he swept along. */
  riders: number[];
};

export type Skill = { done: number; trouble: number; last: number };

/** Everything the rules know. `state` is what the others read, the rest is private. */
export type World = {
  state: GameState;
  spec: WorldSpec;
  ground: Ground;
  /** The way to the played hero from everywhere. */
  field: Field;
  level: LevelTable;
  tune: Tune;
  rnd: Rnd;
  nextId: number;
  /** Dice of the looks, apart from the dice of the play. */
  looks: number;
  byId: Map<number, Body>;
  boss: BossRules | null;
  /** Buttons in the last step, and a press that waits for its moment. */
  held: { action: boolean; grab: boolean; swap: boolean; /** The finger on the grab button is still down from the press that took somebody. */ took: boolean };
  press: { left: number };
  take: { left: number };
  /** On his way to somebody or something that he will lift or pull: how long still. See reach.ts. */
  dart: { id: number | null; prop: number; left: number };
  /** Where the stick points, as a heading, or null. */
  stick: number | null;
  /** Pulls at the tab beside the hero that hit nobody. */
  pulls: number;
  /** So long a boss lies there who could be lifted. */
  lies: number;
  /** Seconds of the fight since the player last got on with the boss. */
  stale: number;
  camera: number;
  kick: { id: number; range: number; gone: number; row: number; hit: boolean; t: number; dur: number; by: number; /** The marked one, or 0. */ at: number };
  aim: Aim;
  /** Clocks and aim of the boss heroes, see powers/. */
  power: PowerMind;
  /** Where the next kick would go. */
  shot: { heading: number; at: "crook" | "boss" | "prop" | null; /** Who was meant in the last step. See target.ts. */ key: string; /** Since when he is meant. */ since: number; /** The spot with `pick` that the thumb chose last, and when. */ picked: string; pickedAt: number };
  /** Seconds left while he bounces the ball on his foot. */
  juggle: number;
  spin: { turned: number; /** It began by holding on after the grab. Letting go too early only ends the spin. */ soft: boolean };
  /** Where the partner waits while somebody is carried. */
  wait: { chosen: boolean; x: number; z: number };
  flights: Flight[];
  /** Pals of the crowd on their way to a dizzy crook, to bring him to jail. */
  hauls: { pal: number; crook: number; stars: number }[];
  /** The crook whom the crowd pulls down now, for how long already, and seconds until the next one. */
  pile: { crook: number; t: number; gap: number };
  /** See attack.ts. */
  attack: {
    /** How many attack now, and seconds until another one may. */
    running: number; gap: number;
    /** Whose turn it is, against whom, and how long he has for it. */
    next: number; prey: number; left: number;
    /** The last attack: from which side, and against whom. */
    side: number; last: number;
    /** The very first attack of the game is still to come. */
    first: boolean;
    /** Seconds that the hero has stood before a wall until then. */
    wall: number;
    /** More of the five wear a mask than not. */
    bold: boolean;
    /** Seconds that somebody has waited for his turn and nobody could begin. */
    slow: number;
  };
  door: { shut: number };
  /** Seconds in this wave since somebody was jailed. */
  lonely: number;
  /** A wave took very long: from now on they are smaller (see `startWave` in waves.ts). */
  long: boolean;
  /** What the finger does, and `cheeky`, 0 to 1: how much more the crooks dare. See cheek.ts. */
  cheek: Cheek;
  /** How often the played hero was turned in round 1, up to 3, and the values of an experiment. See helpOut in cheek.ts. */
  mercy: number;
  trial: Partial<Tune>;
  cheeky: number;
  /** When one of the five was hit last. */
  hitAt: number;
  /** Stage of the boss in the last step. */
  stage: number;
  /** The crook who comes to a player who sees none, how long he still tries, and for how long none was seen. See crooks/visit.ts. */
  visit: { id: number; empty: number; left: number };
  /** Places of the cheerers, and seconds that they still clap. See crowd.ts. */
  seats: V3[];
  clap: number;
  bossWas: V3;
  /** Seconds that each lantern still burns, and for doors and stands if they are on. By place in `props`. */
  lamps: number[];
  turnedOn: boolean[];
  /** How far the pepper of each plant has grown, 1 ripe, and the last kick that made one swing. See peppers.ts. */
  grown: number[];
  swung: number;
  hints: Record<string, Skill>;
  /** Where somebody who carries a crook should go to throw, when nothing can be reached from here. See hints.ts. */
  lead: { at: V3 | null; t: number; next: number };
  /** For the hints: time without a kick that hits, and how far the hero has come. */
  walked: number;
};

export function createMind(x: number, y: number, z: number): Mind {
  return {
    vx: 0, vz: 0, wx: 0, wz: 0, speed: 0, think: 0, side: 1, a: 0, b: 0, gx: x, gz: z, mark: 0, prey: 0, reach: 0, team: false, safe: 0, spared: 0, thrower: 0,
    kick: 0, seen: 0, dodge: false, seat: -1, px: x, py: y, pz: z,
  };
}

export function addUnit(w: World, side: "hero" | "crook", kind: HeroKind | CrookKind, x: number, y: number, z: number): Body {
  const u: Body = {
    id: w.nextId++, side, kind, pos: [x, y, z], vel: [0, 0, 0], heading: 0, act: "idle", t: 0, dur: 0,
    carries: undefined, carriedBy: undefined, cracked: false, look: w.looks++, mind: createMind(x, y, z),
  };
  u.mind.think = (u.id % 6) / 60;
  u.mind.side = u.id % 2 ? 1 : -1;
  w.state.units.push(u);
  w.byId.set(u.id, u);
  return u;
}
/** The id of the boss himself in `target`, `carries` and events. His parts are -2, -3 and so on. */
export const BOSS = -1;
export const units = (w: World) => w.state.units as Body[];
export const active = (w: World) => w.byId.get(w.state.active)!;
export const partnerOf = (w: World) => (w.state.partner === null ? undefined : w.byId.get(w.state.partner));
export const say = (w: World, e: GameEvent) => {
  w.state.events.push(e);
};
/** A copy, because events outlive the step. */
export const at = (p: V3): V3 => [p[0], p[1], p[2]];

export function setAct(u: Unit, act: Act, dur = 0): void {
  u.act = act;
  u.t = 0;
  u.dur = dur;
}
export const isTurned = (u: Unit) => u.act === "turned";
/** A hero who can be played now. */
export const isFit = (u: Body) => u.mind.team && u.act !== "turned";
/** A crook on his feet, who can be hit. */
export const isAwake = (u: Unit) =>
  u.side === "crook" && (u.act === "idle" || u.act === "flee" || u.act === "hide" || u.act === "hunt" || u.act === "windup" || u.act === "lunge" || u.act === "cheer" || u.act === "rest");
/** A crook who can be lifted. */
export const isLoose = (u: Unit) => u.side === "crook" && (u.act === "dizzy" || u.act === "stuck" || u.act === "flat");
export const flatDist = (a: V3, b: V3) => hyp(a[0] - b[0], a[2] - b[2]);
