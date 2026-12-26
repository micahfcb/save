import { STEP, type BossId, type StarKind } from "../../contract.ts";
import { active, at, isFit, say, units, type Body, type World } from "../world.ts";
import { type Power, type Shot, type Use } from "./shared.ts";
import { POWERS } from "./all.ts";
import { spill } from "./sock.ts";

/**
 * The powers of the boss heroes, against crooks only. Against bosses and things they kick like Super Lamine (hero.ts asks for that first), so no boss needs to know who is in the team.
 * `state.powers` holds what is in the air, one entry for each thing, `act` says what it does and `t`, `dur` belong to that act.
 * Events: `power` "start"; "hit" each time something lands, `hits` = how many this use has reached so far; "end" once for each use, when its last thing is gone.
 *
 *   ghost    dash, boo          through walls and lids to the nearest, and all round him are dizzy
 *   word     roll, burst        a big letter through a whole row
 *   pitch    ball, pop          three balls at three of them
 *   robot    lob, splash        over walls and lids, all round it are dizzy
 *   sock     out, back          swallows one and comes back with him in his hands
 *   octopus  glove, home        up to four round him at the same time
 *   vacuum   suck, heap         all in a cone, into one heap before him
 *   dragon   poke, back         a long poke through all, and the wind blows the others away
 */
export { POWERS };
export const powerOf = (u: Body): Power | undefined => (u.side === "hero" ? POWERS[u.kind as BossId] : undefined);
/** Every kind that can be in a team now. */
export const STARS: StarKind[] = ["lamine", "sprinkle", ...(Object.keys(POWERS) as BossId[])];

/** Whom a shot has caught, and who has no other hold. */
const heldBy = (w: World, s: Shot): Body[] => (POWERS[s.kind]!.holds && s.units ? s.units.map((id) => w.byId.get(id)!) : []);

export const powerReady = (w: World, u: Body) => (w.power.left.get(u.id) ?? 0) <= 0;
/** After `findTarget`, and only when it has found somebody (moves.ts): he turns to the marked one, or to the lid that will stop him. */
export function usePower(w: World, u: Body): void {
  const kind = u.kind as BossId;
  const p = POWERS[kind]!;
  const goal = w.byId.get(w.state.target ?? 0);
  const use: Use = { by: u.id, kind, hits: 0, shots: 0 };
  u.heading = w.shot.heading;
  w.power.left.set(u.id, p.again);
  say(w, { type: "power", unit: u.id, kind, what: "start", pos: at(u.pos) });
  p.start(w, u, use, goal);
}

/** Everything in the air, and the clocks. */
export function stepPowers(w: World): void {
  const s = w.state;
  if (!s.powers) return;
  for (const [id, left] of w.power.left) w.power.left.set(id, Math.max(0, left - STEP));
  for (const shot of [...s.powers] as Shot[]) {
    const u = w.byId.get(shot.by)!;
    shot.t += STEP;
    // Some hold it themselves: when he is hit, it is over.
    const held = heldBy(w, shot);
    if (POWERS[shot.kind]!.tied && (u.act === "squashed" || u.act === "turned")) {
      for (const c of held) spill(w, c);
      shot.act = "";
    } else POWERS[shot.kind]!.step(w, shot);
    if (shot.act) continue;
    s.powers.splice(s.powers.indexOf(shot), 1);
    if (--shot.use.shots === 0) say(w, { type: "power", unit: shot.by, kind: shot.kind, what: "end", pos: at(shot.pos), hits: shot.use.hits });
  }
}
/** The clock of the played hero, for the button. */
export function readPower(w: World): void {
  if (!w.state.powers) return;
  const u = active(w);
  const p = powerOf(u);
  w.state.powerBack = p ? 1 - (w.power.left.get(u.id) ?? 0) / p.again : 1;
}
/** More than two heroes with a name. With two everything is as it was. */
export const many = (w: World) => (w.state.setup.team?.length ?? 2) > 2;
/** Heroes with a name who fly along besides the played one and the partner. */
export const escorts = (w: World) => (many(w) ? units(w).filter((u) => u.mind.team && u.kind !== "pal" && u.id !== w.state.active && u.id !== w.state.partner && isFit(u)) : []);
