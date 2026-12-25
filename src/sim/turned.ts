import { STEP } from "../contract.ts";
import { CREEP, JUMP, WINDUP, goToPost, mayStrike } from "./attack.ts";
import { rescue } from "./caught.ts";
import { drawLunge, stepLunge, stopLunge, trackLunge } from "./lunge.ts";
import { steer } from "./steer.ts";
import { CAUGHT, GRABBER, TURNED } from "./tuning.ts";
import { active, flatDist, type Body, type World } from "./world.ts";

/**
 * A hero who plays for the bad guys: slow, and with the same line on the ground as a grabber. Whose turn it is: attack.ts.
 * A touch of the played hero frees him at any moment, only not in the first seconds while the crooks are cheeky. While he winds up, `dur` is above 0.
 * mind.b: what he does (see attack.ts). mind.a: seconds until he thinks of the next attack.
 */
export function stepTurned(w: World, u: Body): void {
  const a = active(w);
  const m = u.mind;
  if (a.act !== "squashed" && a.act !== "turned" && m.b !== JUMP && m.safe <= 0 && flatDist(a.pos, u.pos) < CAUGHT.touch) {
    letBe(w, u);
    rescue(w, u);
    return;
  }
  if (m.b === WINDUP) {
    trackLunge(w, u);
    if (u.t < u.dur) return;
    m.b = JUMP;
    u.t = 0;
    u.dur = GRABBER.lungeTime;
    return;
  }
  if (m.b === JUMP) {
    stepLunge(w, u, u.dur - u.t + STEP);
    if (u.t >= u.dur) letBe(w, u);
    return;
  }
  if (m.a > 0) m.a -= STEP;
  if (mayStrike(w, u)) {
    m.b = WINDUP;
    u.t = 0;
    u.dur = w.tune.grabberWarn + TURNED.slower;
    drawLunge(w, u, w.byId.get(w.attack.prey)!, GRABBER.lunge, u.dur);
    return;
  }
  m.think -= STEP;
  if (m.think > 0) return;
  m.think = 0.15;
  // He is on the other side now, so he dodges the hero who could free him. He is slower.
  // While the crooks are cheeky he only keeps away: the grabbers do the work, and nobody frees him by accident.
  if (flatDist(a.pos, u.pos) < TURNED.shy + 9 * w.cheeky) steer(w, u, u.pos[0] - a.pos[0], u.pos[2] - a.pos[2], TURNED.run + 3.4 * w.cheeky);
  else {
    goToPost(w, u, TURNED.speed, 0.3);
  }
}

/** Ends an attack that has begun. */
export function letBe(w: World, u: Body): void {
  const m = u.mind;
  if (m.b !== CREEP) {
    stopLunge(w, u);
  }
  m.b = CREEP;
  m.a = 1.2;
  u.t = 0;
  u.dur = 0;
}
