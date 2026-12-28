import type { Boss, Hint, Input, V3 } from "../../contract.ts";
import type { Body, World } from "../world.ts";

/** Something that a kick or a bomb can aim at now. `sure`: it would count, so it gets the mark. A turning one has a circle: middle, and radians per second. */
export type Spot = { id: number; x: number; z: number; vx: number; vz: number; r: number; sure: boolean; cx: number; cz: number; spin: number; /** A bomb flies so far to it, instead of `BOMB.reach`. */ far?: number; /** One of several that look alike, and the player has to say which: the thumb chooses by its direction alone (target.ts). */ pick?: boolean };
export const makeSpot = (id: number): Spot => ({ id, x: 0, z: 0, vx: 0, vz: 0, r: 1, sure: true, cx: 0, cz: 0, spin: 0 });

/**
 * A solid part of a boss that nobody may stand in. half > 0: a wall, so wide to each side, and people leave by the front or the back.
 * half 0: a round one, and `front` is its radius.
 */
export type Bulk = { x: number; z: number; heading: number; half: number; front: number; back: number };
export const makeBulk = (half: number, front: number, back = front): Bulk => ({ x: 0, z: 0, heading: 0, half, front, back });

/**
 * What a boss file provides. The rest of the rules knows bosses only through this.
 * Things of a boss that can be lifted have negative ids: -1 is the boss, and parts are -2, -3 and so on.
 * Every place that names a unit (target, events, carries) may hold such an id.
 */
export type BossRules = {
  /** Seconds in which the boss shows his trick in safety. After a loss to him only his act `rise` is played (`state.brief`). */
  intro: number;
  /** His show is a part of the fight, because he can be hit in it already. So it is never left out. */
  whole?: boolean;
  /** Names of his own events (`what`) that mean: the player has got on with him. Then a learned sign rests again (hints.ts). A hit, a grab and the jail count anyway. */
  progress?: readonly string[];
  create(w: World, stage: number): Boss;
  /** Moves and attacks, also during the intro. */
  step(w: World): void;
  /** The fight begins: after the show, or at the end of `rise`. */
  begin(w: World): void;
  /** A self-contained ball game can temporarily own hero inputs and the shared ball, while ordinary attackers wait. */
  controls?: {
    active(w: World): boolean;
    input(w: World, input: Input, attack: boolean, swap: boolean): void;
    buttons(w: World): void;
    /** Height of the surface under a unit, in metres above the floor. */
    floor?(w: World, u: Body): number;
  };
  /** A boss can give Attack a local timing action and its existing button a target cue. */
  action?: {
    active(w: World): boolean;
    press(w: World): void;
    marked(w: World): number | null;
    /** Quiet puzzles can leave Grab available without offering an attack. */
    button?: "kick" | "none";
  };
  /** What a kick or a bomb can aim at now. The list is reused by the next call. */
  spots(w: World): readonly Spot[];
  /** Where he is solid now. The list is reused by the next call. */
  bulks(w: World): readonly Bulk[];
  /**
   * The ball flew from (x, z) to (tx, tz). "hit": it counted and comes back. "pass": it counted and flies on, for a row.
   * "through": nothing stopped it. "blocked": it comes back in vain, and the boss has said why. "swallowed": the same, and much later.
   */
  ball(w: World, x: number, z: number, tx: number, tz: number): "hit" | "pass" | "through" | "blocked" | "swallowed" | null;
  /** A bomb burst here. True when it stuck to him. `aimed`: the spot that had the mark when it was thrown. */
  bomb(w: World, x: number, z: number, r: number, aimed?: number): boolean;
  /** A thing that a hero at (x, z) can lift now. */
  grab(x: number, z: number, reach: number, w: World): number | null;
  /** Its position, for whoever carries or throws it. */
  posOf(w: World, id: number): V3;
  /** Turns it, while somebody holds it. */
  turn(w: World, id: number, heading: number): void;
  /** For things that Grab pulls and nobody carries away. True when this was one. */
  pull?(w: World, id: number): boolean;
  /** Places that the player has to see now, such as a lump that cools. Helpers and the partner stay beside them, as the camera looks. */
  show?(w: World): readonly V3[];
  /** World 6: where the partner `u` waits now, on the other side of the boss's goal. null: beside the hero, as always. */
  across?(w: World, u: Body): V3 | null;
  /** Would a pull at the tab of this stand bring him down now? With `now` it does. */
  tab?(w: World, prop: number, now: boolean): boolean;
  /** The hero has to be the bait now, so his friends always jump aside from what is meant for him. */
  bait?(w: World): boolean;
  /** So many seconds a lantern burns that is lit now. */
  burn?(w: World): number;
  /** The tab of this stand cannot be pulled now. */
  fixed?(w: World, prop: number): boolean;
  /**
   * World 5. open: a kick from (x, z) would pick a pepper from this plant, and it would reach him now. mouth: where it goes. taste: it is there. False when he cannot
   * swallow yet, then it waits a moment.
   */
  pepper?: { open(w: World, prop: number, x: number, z: number): boolean; mouth(w: World): V3; taste(w: World): boolean };
  carried(w: World, id: number): void;
  thrown(w: World, id: number): void;
  /** Thrown or dropped, and not into the jail. */
  plopped(w: World, id: number): void;
  jailed(w: World, id: number): void;
  /** He flew into the jail, but it does not keep him: he comes out again by himself, and the boss has said so. No stars, no `jailed`. */
  refused?(w: World, id: number): boolean;
  /** What to do now. `at` is the place that it is about. `first`: it also comes before the signs for dodging and rescuing, because it is the better answer. */
  hint(w: World): { hint: Hint; at: V3 | null; first?: boolean } | null;
};
