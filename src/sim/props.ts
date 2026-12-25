import { STEP, type PropSpec } from "../contract.ts";
import { cast, met, pose, pushOut } from "./ground.ts";
import { dirX, dirZ, hyp } from "./math.ts";
import { makeDizzy } from "./crooks/state.ts";
import { BALL, CROOK_R } from "./tuning.ts";
import { at, isAwake, say, units, type World } from "./world.ts";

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
  return w.spec.props.findIndex((p, i) => p.kind === "tab" && hyp(p.pos[0] - x, p.pos[2] - z) < p.r && !(w.state.boss && w.boss?.fixed?.(w, i)));
}

/** So far behind its foot a stand reaches when it lies flat, and so much wider than itself it counts. */
const LEAF = { more: 0.8, wide: 0.4 };
/** Is this place under a stand, or on it when it lies flat? A stand always lies down on the side away from its tab. */
export function behindStand(w: World, i: number, x: number, z: number, more = 0): boolean {
  const p = w.spec.props[i];
  const s = p.kind === "tab" ? p.solid : undefined;
  const pose = s?.on ?? s?.off;
  if (!s || !pose) return false;
  const fx = dirX(pose.turn);
  const fz = dirZ(pose.turn);
  const side = (p.pos[0] - pose.pos[0]) * fx + (p.pos[2] - pose.pos[2]) * fz < 0 ? 1 : -1;
  const dx = x - pose.pos[0];
  const dz = z - pose.pos[2];
  const back = (dx * fx + dz * fz) * side;
  return back > 0 && back < s.h + LEAF.more + more && Math.abs(dz * fx - dx * fz) < s.w / 2 + LEAF.wide + more;
}
/** The middle of the place that a stand covers when it lies flat. */
export function leafOf(p: PropSpec): [number, number] {
  const at = p.solid!.on!;
  const x = at.pos[0] - p.pos[0];
  const z = at.pos[2] - p.pos[2];
  const l = hyp(x, z);
  return [at.pos[0] + (x / l) * 2, at.pos[2] + (z / l) * 2];
}
/** Would a pull at this tab hit somebody now? */
export const tabPays = (w: World, i: number) =>
  units(w).some((u) => isAwake(u) && behindStand(w, i, u.pos[0], u.pos[2])) || (w.state.phase === "boss" && !!w.boss?.tab?.(w, i, false));

/** A hero pulls a tab. The stand flops down on whoever is behind it, or pops up under whoever stands on it: he goes dizzy. */
export function pullTab(w: World, i: number): void {
  const pays = tabPays(w, i);
  for (const u of units(w)) if (isAwake(u) && behindStand(w, i, u.pos[0], u.pos[2])) makeDizzy(w, u);
  flip(w, i);
  if (w.state.phase === "boss") w.boss?.tab?.(w, i, true);
  w.pulls = pays ? 0 : w.pulls + 1;
}
