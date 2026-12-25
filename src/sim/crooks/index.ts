import type { CrookKind } from "../../contract.ts";
import { heldBack } from "../pals.ts";
import { isAwake, isLoose, units, type Body, type World } from "../world.ts";
import { dasher } from "./dasher.ts";
import { grabber } from "./grabber.ts";
import { shield } from "./shield.ts";
import { sneak } from "./sneak.ts";
import { wake } from "./state.ts";
import { stepVisit, visits } from "./visit.ts";

/** One brain for each kind. A brain sets the wish to move (steer, goTo), the act, and its own attacks. */
export type Brain = (w: World, u: Body, slow: number) => void;
const BRAINS: Record<CrookKind, Brain> = { sneak, shield, dasher, grabber };

export function stepCrooks(w: World): void {
  if (w.state.phase === "wave") stepVisit(w);
  for (const u of units(w)) {
    if (u.side !== "crook") continue;
    if (isLoose(u)) {
      if (u.t >= u.dur) wake(w, u);
      continue;
    }
    if (u.act === "plop") {
      if (u.t >= u.dur) wake(w, u);
      continue;
    }
    if (!isAwake(u)) continue;
    const slow = heldBack(w, u) * w.tune.crookSpeed;
    if (!visits(w, u, slow)) BRAINS[u.kind as CrookKind](w, u, slow);
  }
}
