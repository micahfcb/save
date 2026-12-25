import { STEP } from "../../contract.ts";
import { stepSlam } from "../carry.ts";
import { makeWay } from "../crowd.ts";
import { dirX, dirZ, turnTo } from "../math.ts";
import { beside, jumpAside, makeRoom } from "../pals.ts";
import { goTo } from "../steer.ts";
import { active, type World } from "../world.ts";
import { escorts } from "./index.ts";

/** The other heroes with a name: they fly to both sides of the played one, farther out than the partner, and never in his line or before the camera. They do not fight. */
const PLACES = [[-3.7, -0.5], [3.7, -0.5], [-5.2, 0.7]];

export function stepEscorts(w: World): void {
  const a = active(w);
  escorts(w).forEach((u, i) => {
    const m = u.mind;
    if (u.act === "catchAndSlam") return stepSlam(w, u);
    if (u.act === "squashed") return;
    if (w.state.phase === "release") {
      makeWay(w, u);
      u.act = m.wx || m.wz ? "move" : "idle";
      return;
    }
    if (jumpAside(w, u, w.tune.partnerDodge, 7)) return;
    if ((u.act === "cheer" || u.act === "swapIn" || u.act === "kick" || u.act === "toss" || u.act === "throwBomb") && u.t < u.dur) return;
    if (makeRoom(w, u, a)) return;
    const [right, ahead] = PLACES[i % PLACES.length];
    const c = w.camera;
    m.gx = a.pos[0] + Math.cos(c) * right + dirX(c) * ahead;
    m.gz = a.pos[2] + Math.sin(c) * right + dirZ(c) * ahead;
    beside(w, u);
    if (goTo(w, u, m.gx, m.gz, 8, 0.8)) u.heading = turnTo(u.heading, a.heading, 5 * STEP);
    u.act = m.wx || m.wz ? "move" : "idle";
  });
}
