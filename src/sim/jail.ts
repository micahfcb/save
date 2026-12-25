import { STEP } from "../contract.ts";
import { TIMES } from "./tuning.ts";
import { at, say, setAct, type World } from "./world.ts";

/** The jail: who is in, the stars for the route, and the door. */

/** A straight throw pays 1. A trick, off a wall or to the partner, pays 2, and each further trick in a row one more, up to 4. */
export const STARS = { straight: 1, trick: 2, most: 4 };

const pay = (streak: number) => Math.min(STARS.most, STARS.trick + streak - 1);
/** What a throw on this route will pay when it arrives. */
export const worth = (w: World, trick: boolean) => (trick ? pay((w.state.score.streak ?? 0) + 1) : STARS.straight);

/** `helped`: a pal brought him, and he pays so much. */
export function putInJail(w: World, id: number, route: "jail" | "bounce" | "partner", helped = 0): void {
  const s = w.state;
  if (id < 0 && w.boss!.refused?.(w, id)) return;
  const d = w.ground.door;
  const trick = route !== "jail";
  // A pal who brings somebody neither adds to a row of tricks nor ends it.
  const streak = helped ? (s.score.streak ?? 0) : trick ? (s.score.streak ?? 0) + 1 : 0;
  const stars = helped || (trick ? pay(streak) : STARS.straight);
  s.score.streak = streak;
  s.score.stars += stars;
  if (trick) s.score.tricks++;
  s.score.caught++;
  w.door.shut = TIMES.jailShut;
  w.clap = 1.6;
  s.jail.door = 1;
  if (id < 0) {
    w.boss!.jailed(w, id);
    say(w, { type: "jailed", pos: [d.x, 1.2, d.z], route, boss: true, left: 0, stars });
    return;
  }
  const u = w.byId.get(id)!;
  setAct(u, "jailed");
  u.carriedBy = undefined;
  // Rows of three inside.
  const n = s.jail.inside++;
  const col = (n % 3) - 1;
  const row = Math.floor(n / 3) % 3;
  const deep = 1.6 + row * 1.3;
  u.pos[0] = d.x - d.nx * deep - d.nz * col * 1.8;
  u.pos[1] = 0;
  u.pos[2] = d.z - d.nz * deep + d.nx * col * 1.8;
  u.heading = Math.atan2(d.nx, -d.nz);
  s.left--;
  say(w, { type: "jailed", pos: at([d.x, 1.2, d.z]), route, boss: false, left: s.left, stars });
}

/** The door opens when somebody is lifted and slams right after he is in. */
export function stepDoor(w: World, wanted: boolean): void {
  const j = w.state.jail;
  if (w.door.shut > 0) {
    w.door.shut = Math.max(0, w.door.shut - STEP);
    j.door = Math.max(0, j.door - STEP / 0.12);
    return;
  }
  const goal = wanted ? 1 : 0;
  j.door += Math.max(-STEP / 0.2, Math.min(STEP / 0.35, goal - j.door));
}
