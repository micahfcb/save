import { STEP } from "../../contract.ts";
import { stares } from "../ball.ts";
import { headingOf, turnTo } from "../math.ts";
import { goTo, steer } from "../steer.ts";
import { cast, met } from "../ground.ts";
import { flip } from "../props.ts";
import { makeDizzy } from "./state.ts";
import { DASHER } from "../tuning.ts";
import { active, flatDist, setAct, type Body, type World } from "../world.ts";

/**
 * Runs in quick straight bursts with a pause between: kick in the pause, or trap his way.
 * mind.a: seconds left of the burst or the pause.
 */
export function dasher(w: World, u: Body, slow: number): void {
  const m = u.mind;
  const a = active(w);
  m.a -= STEP;
  if (u.act === "flee") {
    if (bonk(w, u)) return;
    if (m.a > 0) return;
    setAct(u, "idle");
    m.a = DASHER.pause + 0.4 * w.tune.ease;
    m.wx = 0;
    m.wz = 0;
    return;
  }
  const d = flatDist(a.pos, u.pos);
  u.heading = turnTo(u.heading, headingOf(a.pos[0] - u.pos[0], a.pos[2] - u.pos[2]), 7 * STEP);
  if (m.a > 0 || stares(w, u)) return;
  if (d > DASHER.see) {
    // Nobody near: he jogs closer.
    m.think -= STEP;
    if (m.think <= 0) {
      m.think = 0.2;
      goTo(w, u, a.pos[0], a.pos[2], 3 * slow);
    }
    return;
  }
  setAct(u, "flee", DASHER.dash);
  m.a = DASHER.dash;
  // Away from the hero and to one side, so he crosses the view instead of leaving it.
  const side = (w.rnd() < 0.5 ? -1 : 1) * w.rnd.range(0.6, 1.25);
  const ax = u.pos[0] - a.pos[0];
  const az = u.pos[2] - a.pos[2];
  const c = Math.cos(side);
  const s = Math.sin(side);
  steer(w, u, ax * c - az * s, ax * s + az * c, DASHER.speed * slow);
}

/** World 4: he runs into a raised wall of card. It knocks him down, and it falls over. */
function bonk(w: World, u: Body): boolean {
  if (w.spec.id !== "tin") return false;
  const m = u.mind;
  if (cast(w.ground, u.pos[0], u.pos[2], m.wx, m.wz, 0.25, 0.5, "walk") > 0.2) return false;
  const i = met.block ? met.block.prop : -1;
  if (i < 0 || !w.turnedOn[i]) return false;
  makeDizzy(w, u);
  flip(w, i);
  return true;
}
