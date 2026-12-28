/** Pinch the clay from both sides, then release as it turns into the guide. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { clamp, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const VASE_WHEEL: V3 = [0, 0, -2.4];
export const VASE_HANDS: V3[] = [[-3.1, 0.04, -0.6], [3.1, 0.04, -0.6]];
const REACH = 1.75, HOLD_REACH = 2.32, SMALL = 0.49;
const DIMENSION = ["tall", "belly", "handles"];
const BLANK = [0.23, 0.19, 0];
const GOAL = [0.78, 0.73, 0.82];
const SPEED = [1.56, 1.78, 2.03];
const TIME = [0.82, 1.02, 1.19];
const RELEASE_ANGLE = [0.69, 0.61, 0.54];
const WHEEL_BULK = [{ x: VASE_WHEEL[0], z: VASE_WHEEL[2], heading: Math.PI, half: 0, front: 1.38, back: 1.38 }];
const STOPPED = new Set(["dizzy", "carried", "flying", "jailed"]);
const USABLE = new Set(["idle", "move", "cheer", "swapIn"]);
const boss = (w: World) => w.state.boss!;
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

type Part = NonNullable<Boss["parts"]>[number];
const makePart = (id: string, p: V3, act: string): Part => ({ id, pos: at(p), heading: 0, act, t: 0, dur: 0 });
function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur: 0 });
}
function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}

function canPinch(u: Body): boolean {
  return isFit(u) && u.carries === undefined && USABLE.has(u.act);
}

function nearestHand(p: V3): number {
  return flatDist(p, VASE_HANDS[0]) <= flatDist(p, VASE_HANDS[1]) ? 0 : 1;
}
function reachOf(b: Boss): number {
  return REACH + (b.stage === 1 && b.x.shows ? 0.47 : 0);
}

function moveHero(w: World, u: Body, input: Input, b: Boss): void {
  const [x, z] = input.move, len = hyp(x, z);
  const moving = len >= HERO.deadZone && (b.act === "shape" || b.act === "pinch" || b.act === "miss");
  const size = moving ? Math.max(1, len) : Infinity;
  const c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / size, vz = (x * s - z * c) / size;
  walk(w, u, vx, vz, HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!canPinch(u)) return;
  const h = b.x.hold ? headingOf(b.pos[0] - u.pos[0], b.pos[2] - u.pos[2]) : headingOf(vx, vz);
  if (moving || b.x.hold) u.heading = turnTo(u.heading, h, HERO.turn * STEP);
  const act = moving ? "move" : "idle";
  if (act !== u.act && (u.act === "idle" || u.act === "move" || (u.dur > 0 && u.t >= u.dur))) setAct(u, act);
}

function shape(b: Boss, amount: number): void {
  const i = b.x.dimension;
  b.x.amount = amount;
  b.x[DIMENSION[i]] = BLANK[i] + (GOAL[i] - BLANK[i]) * amount;
}

function reset(w: World, b: Boss): void {
  const i = b.stage - 1;
  Object.assign(b.x, {
    actor: active(w).id, hand: -1, helper: 0, hold: 0, ready: 0, press: 0, input: 0,
    gripTime: 0, soloTime: 0, clamp: 0, lined: 0, ease: 0, demo: 0, dimension: i, solved: i,
    angleR: RELEASE_ANGLE[i], spin: 1.1, teach: 0, lessonFor: 0,
  });
  for (let j = 0; j < DIMENSION.length; j++) b.x[DIMENSION[j]] = j < i ? GOAL[j] : BLANK[j];
  shape(b, 0);
  b.heading = Math.PI + b.x.spin;
  for (const j of [0, 1]) mark(b.parts![j], "idle");
  mark(b.parts![2], "shape");
  mark(b.parts![3], "spin");
  go(b, "shape");
}

function rotate(b: Boss, slow = false): void {
  b.x.spin = (b.x.spin + (slow ? 0.13 : SPEED[b.x.dimension]) * STEP) % (2 * Math.PI);
  b.heading = Math.PI + b.x.spin;
  b.parts![3].heading = b.heading;
}

function pinch(w: World, b: Boss, u: Body, hand: number): void {
  Object.assign(b.x, { actor: u.id, hand, hold: 1, gripTime: 0, soloTime: 0, clamp: 0, lined: 0, ease: 0 });
  mark(b.parts![hand], "hold");
  go(b, "pinch");
  tell(w, "pinch", VASE_HANDS[hand]);
}

function setReady(w: World, b: Boss, on: boolean): void {
  if (on && !b.x.ready) tell(w, "ready");
  b.x.ready = Number(on);
  mark(b.parts![2], on ? "ready" : "shape");
}

function shapeWhileHeld(w: World, b: Boss, mateOn: boolean): void {
  b.x.gripTime += STEP;
  // A clay squeeze has an immediate visible response while the partner takes the far hand.
  const cap = mateOn ? 1 : 0.18;
  if (b.x.amount < cap) shape(b, Math.min(cap, b.x.amount + STEP / TIME[b.x.dimension]));
  const home = Math.abs(wrap(b.x.spin)) <= b.x.angleR;
  const fits = mateOn && b.x.amount >= 0.96;
  if (!home) b.x.lined = b.x.ease = 0;
  if (home && fits && !b.x.lined) {
    b.x.lined = 1;
    b.x.ease = 1.66;
  }
  const slow = home && fits && b.x.ease > 0;
  rotate(b, slow);
  if (slow) b.x.ease = Math.max(0, b.x.ease - STEP);
  setReady(w, b, fits && Math.abs(wrap(b.x.spin)) <= b.x.angleR);
}

function finish(w: World, b: Boss, matched: boolean): void {
  const demo = b.x.demo;
  b.x.hold = b.x.ready = b.x.clamp = 0;
  if (matched) {
    shape(b, 1);
    if (!demo) {
      b.x.solved = b.stage;
      gotOn(b);
    }
    mark(b.parts![2], "match");
    mark(b.parts![3], "stop");
    go(b, "match", demo ? 1.15 : b.stage === 3 ? 1.38 : 0.87);
    tell(w, "match");
  } else {
    mark(b.parts![2], "miss");
    go(b, "miss", 0.44);
    tell(w, "miss");
  }
}

function regularPlay(w: World, b: Boss): void {
  const u = active(w), hand = nearestHand(u.pos), mate = teacherOf(w);
  const readyHand = flatDist(u.pos, VASE_HANDS[hand]) <= reachOf(b) && canPinch(u);
  const mateHand = 1 - (b.x.hold ? b.x.hand : hand);
  const available = !!mate && mate.carries === undefined;
  const arrived = available && canPinch(mate) && flatDist(mate.pos, VASE_HANDS[mateHand]) <= 1.52;
  b.x.helper = available ? mate.id : 0;
  if (b.x.actor !== u.id) {
    if (b.x.hold) finish(w, b, false);
    b.x.actor = u.id;
  }
  if (b.act === "shape" && b.x.press && readyHand) pinch(w, b, u, hand);
  if (b.act === "pinch") {
    const within = flatDist(u.pos, VASE_HANDS[b.x.hand]) <= HOLD_REACH + reachOf(b) - REACH;
    // If the team is down to one hero, a foot latch can hold the other hand.
    b.x.soloTime = available ? 0 : b.x.soloTime + STEP;
    b.x.clamp = Number(!available && b.x.soloTime >= 0.88);
    const opposing = arrived || !!b.x.clamp;
    if (!within || !canPinch(u) || !b.x.input) {
      finish(w, b, within && canPinch(u) && !b.x.input && !!b.x.ready && opposing);
    } else shapeWhileHeld(w, b, opposing);
  } else if (b.act === "miss") {
    rotate(b);
    shape(b, Math.max(0, b.x.amount - STEP * 2.8));
    if (b.t >= b.dur) {
      shape(b, 0);
      mark(b.parts![2], "shape");
      go(b, "shape");
    }
  } else if (b.act === "shape") rotate(b);

  if (b.act !== "match") {
    const show = readyHand || b.x.hold;
    for (const i of [0, 1]) {
      const playersHand = i === (b.x.hold ? b.x.hand : hand);
      const occupied = playersHand ? show : arrived;
      const held = b.x.hold && (playersHand || arrived || b.x.clamp);
      mark(b.parts![i], held ? "hold" : occupied ? "step" : "idle");
    }
  }
}

function show(w: World, b: Boss): void {
  const mate = teacherOf(w);
  if (!mate || b.stage !== 1 || w.state.brief || b.act === "match") return;
  if (b.act === "enter") {
    if (b.t < b.dur) return;
    b.x.demo = 1;
    b.x.actor = mate.id;
    b.x.spin = 4.3;
    rotate(b);
    go(b, "shape");
    tell(w, "land");
  }
  if (b.act === "shape") {
    rotate(b);
    if (flatDist(mate.pos, VASE_HANDS[0]) <= 1.42) pinch(w, b, mate, 0);
  }
  if (b.act === "pinch") {
    mark(b.parts![1], "hold");
    shapeWhileHeld(w, b, true);
    if (b.x.ready && b.x.gripTime >= 1.15) finish(w, b, true);
  }
}

export const vase: BossRules = {
  intro: 5.75,
  progress: ["pinch", "ready", "match"],
  create(w, stage) {
    const b: Boss = {
      id: "vase", pos: at(VASE_WHEEL), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.65, size: 1, solid: 0,
      x: { ...aidX(), goalTall: GOAL[0], goalBelly: GOAL[1], goalHandles: GOAL[2] },
      parts: [makePart("hand", VASE_HANDS[0], "idle"), makePart("hand", VASE_HANDS[1], "idle"),
        makePart("guide", VASE_WHEEL, "shape"), makePart("wheel", VASE_WHEEL, "spin")],
    };
    reset(w, b);
    go(b, "enter", 0.65);
    return b;
  },
  begin(w) {
    reset(w, boss(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && ["bossIntro", "boss"].includes(w.state.phase) && !STOPPED.has(boss(w).act);
    },
    input(w, input, _attack, swap) {
      const b = boss(w), down = Number(!!input.grab);
      if (w.state.phase !== "boss") return;
      b.x.press = Number(down && !b.x.input);
      b.x.input = down;
      if (!b.x.hold && (swap || input.pick != null)) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && canPinch(u)) play(w, u);
      }
      moveHero(w, active(w), input, b);
    },
    buttons(w) {
      const b = boss(w), u = active(w);
      if (w.state.phase === "boss" && canPinch(u) && (b.x.hold || (b.act === "shape" && flatDist(u.pos, VASE_HANDS[nearestHand(u.pos)]) <= reachOf(b)))) w.state.grabs = "grab";
    },
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (STOPPED.has(b.act) || w.state.phase === "lost") return;
    if (w.state.phase === "bossIntro") {
      show(w, b);
      return;
    }
    if (b.act === "match") {
      if (b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        reset(w, b);
        b.x.input = Number(w.held.grab);
      } else {
        for (const i of [0, 1]) mark(b.parts![i], "idle");
        go(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
      return;
    }
    stepAid(w, b);
    if (b.x.teach && (b.x.lessonFor -= STEP) <= 0) b.x.teach = 0;
    if (b.stage === 1 && w.tune.aid > 0 && !b.x.teach && b.x.vain >= Math.min(24, b.x.due) && !b.x.shows && w.cheek.idle < 2) {
      beginLesson(b);
      b.x.lessonFor = 2.8;
      tell(w, "teach", VASE_HANDS[nearestHand(active(w).pos)]);
    }
    regularPlay(w, b);
  },
  spots: () => [],
  bulks: (w) => STOPPED.has(boss(w).act) ? [] : WHEEL_BULK,
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, h) {
    boss(w).heading = h;
  },
  across(w) {
    const b = boss(w);
    if (w.state.phase === "bossIntro") return VASE_HANDS[0];
    if (b.act === "match") return VASE_HANDS[1 - b.x.hand];
    if (STOPPED.has(b.act)) return null;
    return VASE_HANDS[1 - (b.x.hold ? b.x.hand : nearestHand(active(w).pos))];
  },
  show(w) {
    const b = boss(w);
    return STOPPED.has(b.act) ? [b.pos] : [b.pos, ...VASE_HANDS];
  },
  carried(w) {
    go(boss(w), "carried");
  },
  thrown(w) {
    boss(w).size = SMALL;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    go(boss(w), "dizzy");
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.36);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), u = active(w);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || !["shape", "pinch", "miss"].includes(b.act)) return null;
    const hand = b.x.hold ? b.x.hand : nearestHand(u.pos), p = VASE_HANDS[hand];
    if (b.x.ready) return { hint: "vase-release", at: p, first: true };
    if (b.x.hold || flatDist(u.pos, p) <= reachOf(b)) return { hint: "vase-pinch", at: p, first: true };
    return { hint: "vase-hand", at: p, first: true };
  },
};
