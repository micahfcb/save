import { STEP } from "../../contract.ts";
import { stares } from "../ball.ts";
import { cast } from "../ground.ts";
import { headingOf, turnTo, hyp } from "../math.ts";
import { goTo, steer } from "../steer.ts";
import { toddles } from "../trail.ts";
import { SNEAK } from "../tuning.ts";
import { active, flatDist, setAct, type Body, type World } from "../world.ts";

/**
 * Runs away and hides behind cover: cut him off. When he runs out of breath he stands and pants, so no chase is endless.
 * When nobody chases him he comes closer and makes faces, so there is always something to do.
 * mind.a: breath, used up by running. mind.mark: seconds of the present pause. mind.b: what he is doing, see below.
 */
const CALM = 0;
const STARTLED = 1;
const PANTING = 2;
const TO_COVER = 3;
const RUNNING = 4;

export function sneak(w: World, u: Body, slow: number): void {
  if (toddles(w, u, slow)) return;
  const m = u.mind;
  const a = active(w);
  const d = flatDist(a.pos, u.pos);
  const speed = SNEAK.speed * slow;
  if (u.act === "flee") {
    m.a -= STEP;
    if (m.a <= 0) {
      pause(u, PANTING, SNEAK.pant + 0.3 * w.tune.ease);
      return;
    }
    m.think -= STEP;
    if (m.think > 0) return;
    m.think = 0.1;
    if (m.b !== TO_COVER) {
      chooseCover(w, u, a);
      m.b = TO_COVER;
    }
    // A hero in his way: forget the hiding place and just run.
    const toX = m.gx - u.pos[0];
    const toZ = m.gz - u.pos[2];
    const towards = (toX * (a.pos[0] - u.pos[0]) + toZ * (a.pos[2] - u.pos[2])) / ((hyp(toX, toZ) || 1) * (d || 1));
    if (d < 5 && towards > 0.5) {
      steer(w, u, u.pos[0] - a.pos[0], u.pos[2] - a.pos[2], speed);
      m.b = RUNNING;
      return;
    }
    if (goTo(w, u, m.gx, m.gz, speed, 0.6)) {
      setAct(u, "hide");
      m.mark = SNEAK.hide;
    }
    return;
  }
  // From here on he stands: hiding, panting, startled, or making faces.
  m.mark = Math.max(0, m.mark - STEP);
  u.heading = turnTo(u.heading, headingOf(a.pos[0] - u.pos[0], a.pos[2] - u.pos[2]), 7 * STEP);
  if (m.b !== PANTING) m.a = Math.min(SNEAK.breath, m.a + STEP * 0.4);
  if (u.act === "hide") {
    const l = d || 1;
    const seen = d < SNEAK.see && cast(w.ground, u.pos[0], u.pos[2], (a.pos[0] - u.pos[0]) / l, (a.pos[2] - u.pos[2]) / l, d, 0.2, "ball") >= d;
    if (d < 3 || seen) startRun(u);
    else if (m.mark <= 0) pause(u, CALM, 0);
    return;
  }
  if (m.b === PANTING) {
    if (m.mark > 0) return;
    m.a = SNEAK.breath;
    m.b = CALM;
  }
  if (d < SNEAK.see) {
    // One startled moment, then he runs.
    if (m.b !== STARTLED) pause(u, STARTLED, w.tune.startle);
    else if (m.mark <= 0 && !stares(w, u)) startRun(u);
    return;
  }
  m.b = CALM;
  m.think -= STEP;
  if (m.think > 0) return;
  m.think = 0.2;
  // Always closer, so there is no distance at which he only stands.
  goTo(w, u, a.pos[0], a.pos[2], speed * 0.6);
}

function pause(u: Body, why: number, seconds: number): void {
  setAct(u, "idle");
  u.mind.b = why;
  u.mind.mark = seconds;
  u.mind.wx = 0;
  u.mind.wz = 0;
}
function startRun(u: Body): void {
  setAct(u, "flee");
  u.mind.b = RUNNING;
  u.mind.think = 0;
}

/** The nearest place behind something, seen from the hero. Never one that leads past him, and never at the jail. */
function chooseCover(w: World, u: Body, a: Body): void {
  let best = Infinity;
  const ax = u.pos[0] - a.pos[0];
  const az = u.pos[2] - a.pos[2];
  const l = hyp(ax, az) || 1;
  u.mind.gx = u.pos[0] + (ax / l) * 7;
  u.mind.gz = u.pos[2] + (az / l) * 7;
  for (const b of w.ground.blocks) {
    if (b.off || b.jail || b.post || b.reach < 0.8) continue;
    const dx = b.x - a.pos[0];
    const dz = b.z - a.pos[2];
    const dl = hyp(dx, dz) || 1;
    const x = b.x + (dx / dl) * (b.reach + 0.9);
    const z = b.z + (dz / dl) * (b.reach + 0.9);
    if (hyp(x, z) > w.ground.radius - 1) continue;
    const mine = hyp(x - u.pos[0], z - u.pos[2]);
    const his = hyp(x - a.pos[0], z - a.pos[2]);
    if (mine < 1 || mine > his + 1) continue;
    const v = mine + w.rnd() * 2;
    if (v < best) {
      best = v;
      u.mind.gx = x;
      u.mind.gz = z;
    }
  }
}
