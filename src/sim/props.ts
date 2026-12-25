import { STEP } from "../contract.ts";
import { cast, met, pose, pushOut } from "./ground.ts";
import { dirX, dirZ, hyp } from "./math.ts";
import { BALL, CROOK_R } from "./tuning.ts";
import { at, say, units, type World } from "./world.ts";

/** Walls that move: a kick flips a door, Grab pulls the tab of a stand. Both stay as they are until somebody does it again. */

export function flip(w: World, i: number): void {
  const p = w.spec.props[i];
  const s = p.solid!;
  w.turnedOn[i] = !w.turnedOn[i];
  const block = w.ground.blocks.find((b) => b.prop === i)!;
  pose(block, w.turnedOn[i] ? s.on : s.off);
  w.field.changed();
  // Whoever stands in the way is pushed aside, also somebody who lies there.
  for (const u of units(w)) if (u.act !== "carried" && u.act !== "flying" && u.act !== "jailed") pushOut(w.ground, u.pos, CROOK_R);
  say(w, { type: w.turnedOn[i] ? "propOn" : "propOff", id: p.id, pos: at(p.pos) });
}

/** The picture gets the way between the two places. For the rules it has happened at once. */
export function stepProps(w: World): void {
  for (let i = 0; i < w.spec.props.length; i++) {
    if (!w.spec.props[i].solid) continue;
    const p = w.state.props[i];
    const goal = w.turnedOn[i] ? 1 : 0;
    p.on += Math.max(-STEP / 0.25, Math.min(STEP / 0.25, goal - p.on));
    p.left = 1;
  }
}

/** The door that a ball would meet first on this way, or -1. */
export function doorAhead(w: World, x: number, z: number, heading: number, range: number): number {
  cast(w.ground, x, z, dirX(heading), dirZ(heading), range, BALL.r, "ball");
  const i = met.block ? met.block.prop : -1;
  return i >= 0 && w.spec.props[i].kind === "door" ? i : -1;
}
/** The tab that somebody at this place can pull, or -1. */
export function tabAt(w: World, x: number, z: number): number {
  return w.spec.props.findIndex((p) => p.kind === "tab" && hyp(p.pos[0] - x, p.pos[2] - z) < p.r);
}
