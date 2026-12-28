import { STEP, type Input } from "../contract.ts";
import { endSpin, hold, startSpin, stepSpin, toss } from "./carry.ts";
import { play } from "./caught.ts";
import { makeWay } from "./crowd.ts";
import { headingOf, turnTo, hyp, wrap } from "./math.ts";
import { aim, moveOf } from "./moves.ts";
import { tabAt } from "./props.ts";
import { miss, stepDart, take, takes } from "./reach.ts";
import { HERO } from "./tuning.ts";
import { walk } from "./units.ts";
import { skipRelease } from "./waves.ts";
import { active, isFit, partnerOf, say, setAct, type Body, type World } from "./world.ts";

/** The played hero: the stick, the attack button (moves.ts, target.ts) and the grab button (reach.ts, carry.ts). A button never changes its job. */

export function stepHero(w: World, input: Input): void {
  const attack = input.action && !w.held.action;
  const grabs = !!input.grab && !w.held.grab;
  const swap = input.swap && !w.held.swap;
  w.held.action = input.action;
  w.held.grab = !!input.grab;
  if (grabs || !input.grab) w.held.took = false;
  w.held.swap = input.swap;
  w.camera = input.camera;
  w.stick = hyp(input.move[0], input.move[1]) < HERO.pointing ? null : wrap(input.camera + Math.atan2(input.move[0], input.move[1]));
  // The moment at the jail: he looks on, and a press ends it.
  if (w.state.phase === "release") {
    if ((attack || grabs || swap) && w.state.phaseT > 0.4) skipRelease(w);
    else look(w);
    return;
  }
  const controls = w.boss?.controls;
  if (controls?.active(w)) {
    controls.input(w, input, attack, swap);
    return;
  }
  if (swap) trySwap(w);
  if (input.pick != null) tryPick(w, input.pick);
  const u = active(w);
  // Each button remembers its own early press.
  if (attack) w.press.left = HERO.buffer;
  if (grabs) w.take.left = HERO.buffer;
  // Swapped to the partner while somebody flies to him: he slams first, then he listens.
  if (u.act === "catchAndSlam") {
    w.press.left = w.take.left = 0;
    return;
  }
  if (w.dart.left > 0) stepDart(w, u);
  else move(w, u, input);
  if (w.held.took && u.act === "carry" && u.t >= HERO.holdOn) {
    startSpin(w, u);
    w.spin.soft = true;
  }
  if (u.act === "spin") {
    if (input.grab) stepSpin(w, u);
    else if (!endSpin(w, u)) toss(w, u);
  }
  hold(w, u);
  if (w.press.left > 0) {
    w.press.left -= STEP;
    if (tryAttack(w, u)) w.press.left = 0;
    else if (w.press.left <= 0) refuse(w, u);
  }
  if (w.take.left > 0) {
    w.take.left -= STEP;
    if (tryGrab(w, u, !!input.grab)) w.take.left = 0;
    else if (w.take.left <= 0 && u.carries === undefined && u.act !== "squashed" && w.dart.left <= 0) miss(w, u);
  }
  if (u.dur > 0 && u.t >= u.dur) setAct(u, u.carries !== undefined ? "carry" : "idle");
}

/** He stands where he is, or goes aside. Whatever he did just now comes to its end. */
function look(w: World): void {
  const u = active(w);
  makeWay(w, u);
  const goes = u.mind.wx !== 0 || u.mind.wz !== 0;
  walk(w, u, u.mind.wx, u.mind.wz, u.mind.speed, HERO.brake);
  if (goes && u.act === "idle") u.act = "move";
  if ((!goes && u.act === "move") || (u.dur > 0 && u.t >= u.dur)) setAct(u, "idle");
}
function move(w: World, u: Body, input: Input): void {
  let x = input.move[0];
  let y = input.move[1];
  let l = hyp(x, y);
  if (l > 1) {
    x /= l;
    y /= l;
    l = 1;
  }
  const stands = u.act === "squashed" || l < HERO.deadZone;
  const speed = u.act === "spin" ? HERO.spinSpeed : u.carries !== undefined ? HERO.carrySpeed : HERO.speed;
  const c = Math.cos(w.camera);
  const s = Math.sin(w.camera);
  const wx = stands ? 0 : x * c + y * s;
  const wz = stands ? 0 : x * s - y * c;
  walk(w, u, wx, wz, speed, stands ? HERO.brake : HERO.accel);
  if (stands) {
    if (u.act === "move") u.act = "idle";
    return;
  }
  if (u.act !== "spin" && u.act !== "kick" && u.act !== "toss" && u.act !== "throwBomb") u.heading = turnTo(u.heading, headingOf(wx, wz), HERO.turn * STEP);
  if (u.act === "idle" || u.act === "cheer") u.act = "move";
}

/** The attack button. While he carries somebody his hands and feet are busy. */
function tryAttack(w: World, u: Body): boolean {
  const action = w.boss?.action;
  if (action?.active(w)) {
    action.press(w);
    return true;
  }
  const move = moveOf(w, u);
  if (u.act === "squashed" || u.carries !== undefined || w.dart.left > 0 || !move.ready(w, u)) return false;
  aim(w, u);
  move.use(w, u);
  return true;
}
/** The grab button: lift, pull, or begin to spin. `still`: the finger is down. Whoever keeps it down after the lift spins too, without a second press. */
function tryGrab(w: World, u: Body, still: boolean): boolean {
  if (u.act === "squashed" || u.act === "spin" || w.dart.left > 0) return false;
  if (u.carries !== undefined) {
    // A second quick tap while he lifts is not meant as a throw. Holding on starts the spin as soon as he stands.
    if (u.act === "grab") {
      w.take.left = still ? HERO.buffer : 0;
      return !still;
    }
    startSpin(w, u);
    return true;
  }
  const { id, prop } = takes(w, u);
  if (id === null && prop < 0) return false;
  take(w, u, id, prop);
  w.held.took = still;
  return true;
}
function refuse(w: World, u: Body): void {
  if (u.act === "squashed") return;
  if (u.carries !== undefined) say(w, { type: "refused", why: "hands" });
  else if (!moveOf(w, u).ready(w, u)) say(w, { type: "refused", why: moveOf(w, u).why });
}
function trySwap(w: World): void {
  const p = partnerOf(w);
  if (active(w).carries !== undefined) say(w, { type: "refused", why: "hands" });
  else if (!p || p.act === "catchAndSlam") say(w, { type: "refused", why: "partner" });
  else play(w, p);
}

/** A tap on a portrait. */
function tryPick(w: World, id: number): void {
  const p = w.byId.get(id);
  if (id === w.state.active) return;
  if (active(w).carries !== undefined) say(w, { type: "refused", why: "hands" });
  else if (!p || !isFit(p) || p.act === "catchAndSlam") say(w, { type: "refused", why: "partner" });
  else play(w, p);
}

/** What both buttons would do after this step, and whom they would reach. */
export function readButton(w: World): void {
  const s = w.state;
  const u = active(w);
  s.target = null;
  s.prop = null;
  s.grabTarget = null;
  s.grabProp = null;
  s.button = "none";
  s.grabs = "none";
  w.shot.at = null;
  // Two pulls in vain are forgotten when he has left the tab.
  if (tabAt(w, u.pos[0], u.pos[2]) < 0) w.pulls = 0;
  if (s.phase === "won" || s.phase === "lost" || u.act === "squashed" || u.act === "turned" || u.act === "catchAndSlam") return;
  const controls = w.boss?.controls;
  if (controls?.active(w)) {
    controls.buttons(w);
    return;
  }
  if (u.carries !== undefined) {
    s.grabs = "toss";
    return;
  }
  const action = w.boss?.action;
  if (action?.active(w)) {
    s.button = action.button ?? "kick";
    s.target = action.marked(w);
    if (s.button !== "none") return;
  } else {
    s.button = moveOf(w, u).button;
    aim(w, u);
  }
  const { id, prop } = takes(w, u);
  if (id === null && prop < 0) return;
  s.grabs = "grab";
  s.grabTarget = id;
  s.grabProp = prop < 0 ? null : w.spec.props[prop].id;
}
