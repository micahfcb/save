/** Reach down with a little claw, lift one crook, and land him gently. */
import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, setAct, units, type Body, type World } from "../world.ts";
import { ahead, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const FAR = 8.6, REACH = 0.22, PINCH = 0.24, HOIST = 0.3, DROP = 0.24, FADE = 0.2;
const HIGH = 3.35, LOW = 0.62;
function snatch(w: World, s: Shot): void {
  let best = s.r + CROOK_R, picked: Body | undefined;
  for (const c of units(w)) {
    if (!isAwake(c)) continue;
    const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z);
    if (d >= best || (d > 0.18 && cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, 0.22, "ball") < d - 0.04)) continue;
    best = d;
    picked = c;
  }
  if (!picked) return;
  s.met.add(picked.id);
  s.use.hits++;
  calm(w, picked);
  setAct(picked, "carried");
  s.units = [picked.id];
  landed(w, s);
}
function carry(w: World, s: Shot): void {
  const c = w.byId.get(s.units?.[0] ?? 0);
  if (c?.act !== "carried") return;
  c.pos[0] = s.pos[0];
  c.pos[1] = Math.max(0, s.pos[1] - LOW);
  c.pos[2] = s.pos[2];
  if (s.act === "release" && s.t >= s.dur) makeDizzy(w, c);
}
function pinch(w: World, s: Shot): void {
  const goal = w.byId.get(s.goal);
  if (goal && isAwake(goal)) {
    const x = goal.pos[0] - s.pos[0], z = goal.pos[2] - s.pos[2], d = hyp(x, z);
    if (d > 0.04) {
      const step = cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, Math.min(d, 6.2 * STEP), 0.3, "ball");
      s.pos[0] += (x / d) * step;
      s.pos[2] += (z / d) * step;
    }
  }
  const k = Math.min(1, s.t / s.dur);
  s.pos[1] = HIGH + (LOW - HIGH) * k;
  if (k >= 1) {
    snatch(w, s);
    turnInto(s, "hoist", HOIST);
  }
}
export const grabby: Power = {
  again: 2.65, over: true, reach: { range: FAR, speed: 22, ground: true, lids: false },
  start(w, u, use, goal) {
    let far = FAR;
    if (goal) {
      const [x, z] = ahead(u, goal, 22);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
      far = Math.min(FAR, hyp(x - u.pos[0], z - u.pos[2]));
    }
    busy(u, 0.26);
    shoot(w, use, "reach", [u.pos[0], HIGH, u.pos[2]], u.heading, 0.78, REACH, far, goal?.id);
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "pinch") {
      pinch(w, s);
      return;
    }
    const k = Math.min(1, s.t / s.dur);
    if (s.act === "reach") {
      const x = dirX(s.heading), z = dirZ(s.heading), target = s.far * k;
      const d = cast(w.ground, s.pos[0], s.pos[2], x, z, Math.max(0, target - s.gone), 0.3, "ball");
      s.pos[0] += x * d;
      s.pos[2] += z * d;
      s.gone = target;
      if (k >= 1) turnInto(s, "pinch", PINCH);
      return;
    }
    s.pos[1] = LOW + 1.78 * (s.act === "hoist" ? k : 1 - k);
    carry(w, s);
    if (k >= 1) {
      if (s.act === "hoist") turnInto(s, "release", DROP);
      else turnInto(s, "fade", FADE);
    }
  },
};
