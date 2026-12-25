import { STEP } from "../../contract.ts";
import { goToPost, mayStrike, warnTime } from "../attack.ts";
import { drawLunge, stepLunge, trackLunge } from "../lunge.ts";
import { headingOf, turnTo } from "../math.ts";
import { GRABBER } from "../tuning.ts";
import { active, say, setAct, type Body, type World } from "../world.ts";
import { calm } from "./state.ts";

/**
 * Hunts heroes with a sack. He stops, lifts it, and lunges along the line on the ground. After a miss he lies flat.
 * Whose turn it is: attack.ts. mind.b: 1 when the lunge has caught somebody.
 */
export function grabber(w: World, u: Body, slow: number): void {
  const m = u.mind;
  if (u.act === "windup") {
    trackLunge(w, u);
    if (u.t < u.dur) return;
    setAct(u, "lunge", GRABBER.lungeTime);
    m.b = 0;
    say(w, { type: "lunge", unit: u.id });
    return;
  }
  if (u.act === "lunge") {
    lunge(w, u);
    return;
  }
  if (u.act === "cheer") {
    if (u.t >= u.dur) setAct(u, "hunt");
    return;
  }
  if (mayStrike(w, u)) {
    setAct(u, "windup", warnTime(w));
    drawLunge(w, u, w.byId.get(w.attack.prey)!, GRABBER.lunge, u.dur);
    w.attack.first = false;
    return;
  }
  u.act = "hunt";
  m.think -= STEP;
  if (m.think > 0) return;
  m.think = 0.1;
  // The longer somebody only hammers, the better they keep up with him.
  goToPost(w, u, GRABBER.speed * slow * (1 + Math.min(0.5, w.cheek.long / 200)), 0.3);
  const a = active(w);
  if (!m.wx && !m.wz) u.heading = turnTo(u.heading, headingOf(a.pos[0] - u.pos[0], a.pos[2] - u.pos[2]), 0.8);
}

function lunge(w: World, u: Body): void {
  const m = u.mind;
  // The sack is big: pals who stand in a row all go in.
  if (stepLunge(w, u, u.dur - u.t + STEP)) m.b = 1;
  if (u.t < u.dur) return;
  calm(w, u);
  if (m.b === 1) {
    setAct(u, "cheer", GRABBER.laugh);
    return;
  }
  setAct(u, "flat", GRABBER.flat + w.tune.dizzyMore);
  say(w, { type: "lungeMissed", unit: u.id });
}
