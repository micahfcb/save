import { STEP, type Button, type Input } from "../contract.ts";
import { aimKick, canKick, kick } from "./ball.ts";
import { aimBomb, throwBomb } from "./bombs.ts";
import { grab, graspable, hold, startSpin, stepSpin, toss } from "./carry.ts";
import { play } from "./caught.ts";
import { makeWay } from "./crowd.ts";
import { headingOf, turnTo, hyp } from "./math.ts";
import { pullTab, tabAt, tabPays } from "./props.ts";
import { HERO } from "./tuning.ts";
import { walk } from "./units.ts";
import { skipRelease } from "./waves.ts";
import { active, partnerOf, say, setAct, type Body, type World } from "./world.ts";

/** The played hero: the stick, and what the one large button does now. */

export function stepHero(w: World, input: Input): void {
  const down = input.action && !w.held.action;
  const swap = input.swap && !w.held.swap;
  w.held.action = input.action;
  w.held.swap = input.swap;
  w.camera = input.camera;
  // The moment at the jail: he looks on, and a press ends it.
  if (w.state.phase === "release") {
    if ((down || swap) && w.state.phaseT > 0.4) skipRelease(w);
    else look(w);
    return;
  }
  if (swap) trySwap(w);
  const u = active(w);
  // A press keeps the meaning that the button showed when the finger came down.
  if (down) {
    w.press.left = HERO.buffer;
    w.press.as = w.state.button;
  }
  // Swapped to the partner while somebody flies to him: he slams first, then he listens.
  if (u.act === "catchAndSlam") {
    w.press.left = 0;
    return;
  }
  move(w, u, input);
  if (u.act === "spin") {
    if (input.action) stepSpin(w, u);
    else toss(w, u);
  }
  hold(w, u);
  if (w.press.left > 0) {
    w.press.left -= STEP;
    if (tryPress(w, u, input.action)) w.press.left = 0;
    else if (w.press.left <= 0) refuse(w, u);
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

/** Does what the press meant, if it can be done now. */
function tryPress(w: World, u: Body, still: boolean): boolean {
  if (u.act === "squashed" || w.press.as !== w.state.button) return false;
  switch (w.press.as) {
    case "kick":
      if (w.state.ball.state !== "ready") return false;
      w.state.target = aimKick(w, u);
      kick(w, u);
      return true;
    case "bomb":
      if (w.state.bombBack < 1) return false;
      throwBomb(w, u);
      return true;
    case "grab": {
      const id = graspable(w, u);
      if (id === null && w.state.prop) {
        setAct(u, "grab", HERO.grabTime);
        pullTab(w, w.spec.props.findIndex((p) => p.id === w.state.prop));
        return true;
      }
      if (id === null) return false;
      grab(w, u, id);
      return true;
    }
    case "toss":
      // A second quick tap while he lifts is not meant as a throw. Holding on starts the spin as soon as he stands.
      if (u.act === "grab") {
        w.press.left = still ? HERO.buffer : 0;
        return !still;
      }
      startSpin(w, u);
      return true;
    default:
      return false;
  }
}
function refuse(w: World, u: Body): void {
  if (u.act === "squashed") return;
  if (w.press.as === "kick" && w.state.ball.state !== "ready") say(w, { type: "refused", why: "ball" });
  if (w.press.as === "bomb" && w.state.bombBack < 1) say(w, { type: "refused", why: "bomb" });
}
function trySwap(w: World): void {
  const p = partnerOf(w);
  if (active(w).carries !== undefined) say(w, { type: "refused", why: "hands" });
  else if (!p || p.act === "catchAndSlam") say(w, { type: "refused", why: "partner" });
  else play(w, p);
}

/** What the button means after this step, and whom it would reach. */
export function readButton(w: World): void {
  const s = w.state;
  const u = active(w);
  s.target = null;
  s.prop = null;
  w.shot.at = null;
  let b: Button = "none";
  if (s.phase === "won" || s.phase === "lost" || u.act === "squashed" || u.act === "turned" || u.act === "catchAndSlam") b = "none";
  else if (u.carries !== undefined) b = "toss";
  else {
    const near = graspable(w, u);
    if (near !== null) {
      b = "grab";
      s.target = near;
    } else if (canKick(u)) {
      b = "kick";
      s.target = aimKick(w, u);
    } else {
      b = "bomb";
      s.target = aimBomb(w, u);
    }
    // Beside a tab, and nobody to shoot at: Grab pulls it.
    const tab = near === null ? tabAt(w, u.pos[0], u.pos[2]) : -1;
    if (tab < 0) w.pulls = 0;
    // Two pulls in vain are enough: then the button is free again until he goes away, or until somebody is there.
    if (tab >= 0 && ((s.target === null && w.pulls < 2 && hyp(u.vel[0], u.vel[2]) < 3) || tabPays(w, tab))) {
      s.target = null;
      b = "grab";
      s.prop = w.spec.props[tab].id;
    }
  }
  s.button = b;
}
