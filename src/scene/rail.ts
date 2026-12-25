/**
 * The camera of the goalie. His trick needs one still picture: goal, eye, the played hero and the friend who waits on the other side.
 * So the camera does not go behind the hero. It stands on the axis of the goal, looks at it, goes a little to the side of the hero,
 * and as far back as the two heroes need. A switch of the hero hardly moves it.
 */
import { Vector3 } from "three";
import type { Boss, GameState, Unit, V3 } from "../contract.ts";

/** What he does while his goal stands. */
const STANDS = new Set(["guard", "aim", "slap", "throw", "peel", "baffled", "catch", "bong", "puff", "ink"]);
/** How much of the way to the side of the hero it goes along (more on an upright screen, so that he stays inside), and how near and far before the goal its middle is (meters). */
const ALONG = 0.3, NEAR = 6.5, FAR = 13;
/** How much farther back than usual it stands, at least and at most. Room beside the hero and beside the friend. A friend farther to the side than `REACH` does not wait. */
const BACK = [0.4, 6], ROOM = 1.3, MATE = 0.9, REACH = 7;
/** Height of the middle of the picture. */
const HIGH = 1.65;
/** Beside the goal or behind it a post would hide him, and far from the goal he would be behind this camera. There the usual one shows him.
 * This one leaves at the first number and comes back at the second: least and most distance before the goal, and most distance to the side. */
const LINE = [0, 1.2], END = [15, 13], EDGE = [7.5, 6.5];
/** So fast it slides along: usually, and when the hero is about to leave the picture. */
const SLIDE = [3, 9];
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** The boss while his goal stands. While a hero carries, the usual one shows the way to the jail. */
export function goalieOf(s: GameState, hero: Unit): Boss | null {
  return s.boss?.id === "octopus" && s.phase === "boss" && STANDS.has(s.boss.act) && hero.act !== "carry" && hero.act !== "spin" ? s.boss : null;
}

export function createRail() {
  const post = new Vector3(); let /** 0 the usual camera, 1 this one. */ on = 0, side = 0, out = NEAR, away = 0, /** The hero stands before the goal, and not too far. */ front = true;
  return {
    /** The goalie, while this camera can show him and the hero. It begins under the view of his entrance, so that the picture goes from there right to this one. */
    pick(s: GameState, hero: Unit): Boss | null {
      const b = s.phase === "bossIntro" && s.boss?.id === "octopus" ? s.boss : goalieOf(s, hero); if (!b) { front = true; return null; }
      const x = hero.pos[0] - b.pos[0], z = hero.pos[2] - b.pos[2], c = Math.cos(b.heading), n = Math.sin(b.heading), before = x * n - z * c, k = front ? 0 : 1;
      front = before > LINE[k] && before < END[k] && Math.abs(x * c + z * n) < EDGE[k]; return front ? b : null;
    },
    /** Moves `mid`, the middle of the picture, and returns how far from it the camera stands. `usual`: that distance behind a hero in rest. `wide`: half the width of the picture one meter away. */
    frame(dt: number, s: GameState, goalie: Boss | null, hero: Vector3, mid: Vector3, far: number, usual: number, wide: number): number {
      on += ((goalie ? 1 : 0) - on) * ease(goalie ? 3 : 7, dt);
      if (goalie) {
        const x = Math.cos(goalie.heading), z = Math.sin(goalie.heading), /** To the right of somebody who looks at the goal, and out of the goal. */ from = (p: V3 | Vector3) => { const [a, , b] = p instanceof Vector3 ? p.toArray() : p, dx = a - goalie.pos[0], dz = b - goalie.pos[2]; return [-dx * x - dz * z, dx * z - dz * x]; };
        const [heroSide, heroOut] = from(hero), mate = s.units.find((u) => u.id === s.partner), [mateSide, mateOut] = mate ? from(mate.pos) : [heroSide, heroOut], toSide = heroSide - Math.sign(heroSide) * Math.min(Math.abs(heroSide) * (1 - ALONG), Math.max(0, (usual + BACK[1]) * wide - ROOM)), toOut = Math.max(NEAR, Math.min(FAR, heroOut));
        const waits = Math.abs(mateSide) < REACH && mateOut > 0, need = Math.max(Math.abs(heroSide - toSide) + ROOM, waits ? Math.abs(mateSide - toSide) + MATE : 0) / wide + Math.max(0, heroOut - toOut, mateOut - toOut);
        if (on < 0.02) { [side, out] = from(mid); away = far; }
        const near = Math.abs(heroSide - side) > away * wide - ROOM; side += (toSide - side) * ease(SLIDE[near ? 1 : 0], dt); out += (toOut - out) * ease(2.5, dt); away += (Math.max(usual + BACK[0], Math.min(usual + BACK[1], need)) - away) * ease(2.5, dt);
        post.set(goalie.pos[0] - x * side + z * out, HIGH, goalie.pos[2] - z * side - x * out);
      }
      if (on < 0.02) return far; mid.lerp(post, on); return far + (away - far) * on;
    },
  };
}
