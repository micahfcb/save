/** A loose lace follows the player, through an eyelet, under a raised sole and into a bow. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules, Bulk } from "./boss.ts";

export const BIGGY_BOOTS: V3[] = [[-3.25, 0, -2.35], [3.25, 0, -2.35]];
const LEFT_GATE: V3 = [-5.14, 0, -2.35], RIGHT_GATE: V3 = [-1.35, 0, -2.35];
const BOW: V3[] = [[0, 0, 1.60], [-2.05, 0, 2.83], [-2.16, 0, 0.52], [0, 0, 1.60],
  [2.16, 0, 0.52], [2.05, 0, 2.83], [0, 0, 1.60]];
const PICK = 1.31, SMALL = 0.49, TELEGRAPH = 0.46, RISE = 0.39, AIR = 1.58, FALL = 0.35, REST = 0.79;
const CYCLE = TELEGRAPH + RISE + AIR + FALL + REST;
const CLOSED = new Set(["dizzy", "carried", "flying", "jailed"]);
const USABLE = new Set(["idle", "move", "grab", "cheer", "swapIn"]);
const bOf = (w: World) => w.state.boss!;
const twin = (b: Boss) => b.parts![0];
const tell = (w: World, what: string, pos: V3 = bOf(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: bOf(w).stage });

type Part = NonNullable<Boss["parts"]>[number];
type Path = { bow: V3[]; prev: V3; under: boolean; airborne: boolean; landed: boolean };
const paths = new WeakMap<Boss, Path>();
const pathOf = (b: Boss) => paths.get(b)!;
const part = (id: string, p: V3, act: string): Part => ({ id, pos: at(p), heading: 0, act, t: 0, dur: 0 });
const eyeApproach = (b: Boss): V3 => [twin(b).pos[0] + (b.stage === 3 ? 0.235 : -0.235) * b.size, 0, twin(b).pos[2] + 1.07 * b.size];

export function biggyEyelet(b: Boss, boot: number, upper: boolean, outer = false): V3 {
  const p = boot === 0 ? b.pos : twin(b).pos, x = (boot === 0 ? 0.235 : -0.235) * b.size * (outer ? -1 : 1);
  return [p[0] + x, p[1] + (upper ? 1.13 : 0.93) * b.size, p[2] + (upper ? 0.52 : 0.58) * b.size];
}

function go(b: Boss, act: string, dur = 0): void {
  if (b.act !== act || b.dur !== dur) Object.assign(b, { act, t: 0, dur });
}
function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur: 0 });
}
function setGuide(b: Boss, p: V3, act: string): void {
  const g = b.parts![1];
  g.pos = at(p);
  mark(g, act);
}
function fit(u: Body): boolean {
  return isFit(u) && u.carries === undefined && USABLE.has(u.act);
}

function loose(b: Boss): V3 {
  const { x } = b;
  if (x.route <= 1) return [b.pos[0] + 0.67, 0.29, b.pos[2] + 2.22];
  if (x.route <= 3) return x.landed ? [LEFT_GATE[0], 0.29, LEFT_GATE[2]] : [twin(b).pos[0] - 0.68, 0.29, twin(b).pos[2] + 1.78];
  const p = BOW[x.bow >= 4 ? 3 : 0];
  return [p[0], 0.29, p[2]];
}

function around(b: Boss, from: V3, to: V3): V3 | null {
  const p = BIGGY_BOOTS[0];
  if (b.pos[1] > 0.85 || to[2] > p[2] + 0.82 || distToLine(p[0], p[2], from[0], from[2], to[0], to[2]) > 0.69 * b.size) return null;
  const side = to[0] < p[0] ? -1 : 1;
  return [p[0] + side * 0.93 * b.size, 0.33, p[2] + 0.92 * b.size];
}

function drawLace(b: Boss, u: Body): void {
  const nodes: Part[] = [];
  const strand = (points: V3[], last: "thread" | "lace" = "thread") => {
    for (let i = 0; i < points.length; i++) nodes.push(part(i === points.length - 1 ? last : "thread", points[i], i === 0 ? "start" : i === points.length - 1 && last === "lace" ? "loose" : "tight"));
  };
  if (b.stage >= 2) strand([biggyEyelet(b, 0, false), biggyEyelet(b, 1, false)]);
  if (b.stage >= 3) strand([biggyEyelet(b, 1, true), [BIGGY_BOOTS[0][0], 0.17, BIGGY_BOOTS[0][2]], biggyEyelet(b, 0, true)]);
  const held: V3 = [u.pos[0], 0.66, u.pos[2]], end = b.x.hold ? held : loose(b);
  const p = pathOf(b);
  if (b.x.route >= 4) {
    const points = [biggyEyelet(b, 1, true, true), ...p.bow];
    if (p.bow.length < BOW.length) points.push(end);
    strand(points, b.act === "tied" ? "thread" : "lace");
  } else if (b.x.threaded && b.stage === 1) {
    strand([biggyEyelet(b, 0, false), biggyEyelet(b, 1, false)]);
  } else if (b.x.cross && b.stage === 2) {
    strand([biggyEyelet(b, 1, true), [BIGGY_BOOTS[0][0], 0.17, BIGGY_BOOTS[0][2]], biggyEyelet(b, 0, true)]);
  } else {
    const from = biggyEyelet(b, b.x.threaded ? 1 : 0, b.stage >= 2, b.stage === 3), bend = around(b, from, end);
    const points = b.x.threaded ? [biggyEyelet(b, 0, true, b.stage === 3), from] : [from];
    if (bend) points.push(bend);
    strand([...points, end], "lace");
  }
  b.parts!.splice(2, b.parts!.length - 2, ...nodes.slice(0, 13));
}

function reset(w: World, b: Boss): void {
  const u = active(w);
  Object.assign(b.x, {
    actor: u.id, demo: 0, knots: b.stage - 1, route: 1, hold: 0, grip: 0, input: 0, threaded: 0, cross: 0,
    bow: 0, safe: 0, boot: 0, hopClock: 0, clock: 0, landed: 0, landing: 0, fallFrom: 0, teach: 0,
  });
  b.pos = at(BIGGY_BOOTS[0]);
  b.size = 1;
  b.heading = Math.PI;
  twin(b).pos = at(BIGGY_BOOTS[1]);
  twin(b).heading = Math.PI;
  mark(twin(b), "idle");
  paths.set(b, { bow: [], prev: at(u.pos), under: false, airborne: false, landed: false });
  go(b, "still");
  setGuide(b, loose(b), "take");
  drawLace(b, u);
}

function moveHero(w: World, u: Body, input: Input, b: Boss): void {
  const [x, z] = input.move, d = hyp(x, z), moving = d > HERO.deadZone && fit(u) && b.act !== "tied";
  const size = moving ? Math.max(1, d) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / size, vz = (x * s - z * c) / size;
  walk(w, u, vx, vz, HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!fit(u)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(vx, vz), HERO.turn * STEP);
  const act = moving ? "move" : "idle";
  if (u.act !== act && (u.act === "idle" || u.act === "move" || (u.dur > 0 && u.t >= u.dur))) setAct(u, act);
}

function getHold(w: World, b: Boss, u: Body): void {
  if (flatDist(u.pos, loose(b)) > PICK + (b.stage === 1 && b.x.shows ? 0.49 : 0)) return;
  b.x.hold = 1;
  if (b.x.route === 3) b.x.route = 2;
  go(b, b.x.route >= 4 ? "bow" : "tug");
  tell(w, "grip", loose(b));
}

function tie(w: World, b: Boss): void {
  b.x.hold = b.x.safe = 0;
  if (!b.x.demo) {
    b.x.knots = b.stage;
    gotOn(b);
    calmDown(w);
  }
  go(b, "tied", b.stage === 3 ? 1.56 : 0.98);
  setGuide(b, BIGGY_BOOTS[0], "off");
  tell(w, "tied", b.stage < 3 ? biggyEyelet(b, 1, b.stage > 1) : BOW[0]);
}

function miss(w: World, b: Boss, didLand = false): void {
  const p = pathOf(b);
  b.x.hold = b.x.safe = 0;
  if (b.x.route === 3) {
    p.under = false;
    b.x.route = 2;
    b.x.landed = Number(didLand);
    b.pos[1] = 0;
  } else if (b.x.route >= 4) {
    b.x.route = 4;
    b.x.bow = b.x.bow >= 4 ? 4 : 0;
    p.bow.length = b.x.bow;
  }
  go(b, "miss", 0.44);
  setGuide(b, loose(b), "take");
  tell(w, "miss", loose(b));
}

function thread(w: World, b: Boss, u: Body): void {
  const e = biggyEyelet(b, 1, b.stage > 1, b.stage === 3);
  if (twin(b).pos[1] > 0.18 || flatDist(u.pos, e) > 1.09 || u.pos[2] < e[2] - 0.3) return;
  b.x.threaded = 1;
  tell(w, "thread", e);
  if (b.stage === 1) tie(w, b);
  else b.x.route = 2;
}

function cross(w: World, b: Boss, u: Body): void {
  const p = pathOf(b), x = b.x;
  x.hopClock += STEP;
  const elapsed = x.hopClock - TELEGRAPH;
  const falling = elapsed - RISE - AIR;
  const y = elapsed < 0 ? 0 : elapsed < RISE ? 1.67 * Math.sin(elapsed / RISE * Math.PI / 2) : falling <= 0 ? 1.67 : falling < FALL ? 1.67 * Math.cos(falling / FALL * Math.PI / 2) : 0;
  b.pos[1] = y;
  x.safe = Number(y >= 0.91);
  if (elapsed >= 0 && !p.airborne) {
    p.airborne = true;
    go(b, "hop");
    tell(w, "hop", BIGGY_BOOTS[0]);
  }
  const mid = BIGGY_BOOTS[0];
  const through = Math.abs(u.pos[2] - mid[2]) <= 0.77;
  if (x.safe && through && p.prev[0] < mid[0] && u.pos[0] >= mid[0]) p.under = true;
  if (x.safe && p.under && through && u.pos[0] >= mid[0] + 1.23) {
    x.cross = 1;
    x.safe = 0;
    x.landing = 0.31;
    x.fallFrom = y;
    tell(w, "cross", mid);
    if (b.stage === 2) tie(w, b);
    else {
      x.route = 4;
      go(b, "bow");
    }
    return;
  }
  if (u.pos[0] > mid[0] + 1.35 && !p.under) {
    miss(w, b, true);
    return;
  }
  if (falling >= FALL && !p.landed) {
    p.landed = true;
    go(b, "stomp", 0.32);
    tell(w, "stomp", mid);
    if (p.under || flatDist(u.pos, mid) <= 1.11) {
      miss(w, b, true);
      return;
    }
  }
  if (x.hopClock >= CYCLE) {
    x.hopClock = 0;
    p.airborne = p.landed = p.under = false;
    go(b, "tug");
  }
}

function bow(w: World, b: Boss, u: Body): void {
  const p = pathOf(b), next = BOW[b.x.bow];
  if (!next || flatDist(u.pos, next) > 0.78) return;
  const knot = b.x.bow === 0 || b.x.bow === 3 || b.x.bow === 6;
  p.bow.push(knot ? [next[0], 0.53, next[2]] : [u.pos[0], 0.54, u.pos[2]]);
  b.x.bow++;
  if (b.x.bow === 4 || b.x.bow === 7) tell(w, "loop", next);
  if (b.x.bow === BOW.length) b.x.route = 5;
}

function showGuide(b: Boss): void {
  if (b.act === "tied" || b.act === "miss") return;
  if (!b.x.hold) return setGuide(b, loose(b), "take");
  if (b.x.route === 1) return setGuide(b, eyeApproach(b), "thread");
  if (b.x.route === 2) return setGuide(b, LEFT_GATE, "wait");
  if (b.x.route === 3) return setGuide(b, b.x.safe ? RIGHT_GATE : LEFT_GATE, b.x.safe ? "cross" : "wait");
  if (b.x.route === 4) return setGuide(b, BOW[b.x.bow], "bow");
  setGuide(b, BOW[0], "tie");
}

function leftHeight(w: World, b: Boss, y: number): void {
  if (!b.x.landing) {
    b.pos[1] = y;
    return;
  }
  b.x.landing = Math.max(0, b.x.landing - STEP);
  const t = (b.x.landing / 0.31) ** 1.65;
  b.pos[1] = b.x.fallFrom * t + y * (1 - t);
  if (b.x.landing === 0) tell(w, "stomp", BIGGY_BOOTS[0]);
}

function playRoute(w: World, b: Boss, u: Body): void {
  const p = pathOf(b), x = b.x;
  x.clock += STEP;
  if (b.act === "miss" && b.t < b.dur) {
    drawLace(b, u);
    return;
  }
  if (b.act === "miss") go(b, "still");
  if (x.route < 3) b.pos[1] = 0;
  if (x.route >= 4) {
    leftHeight(w, b, Math.max(0, Math.sin(x.clock * 4.65)) * 0.53);
    const other = twin(b), y = Math.max(0, Math.sin(x.clock * 4.65 + Math.PI)) * 0.50;
    if (y <= 0.09 && other.pos[1] > 0.09) {
      mark(other, "stomp");
      tell(w, "stomp", BIGGY_BOOTS[1]);
    } else if (y > 0.12) mark(other, "hop");
    else if (other.act !== "stomp" || other.t > 0.17) mark(other, "idle");
    other.pos[1] = y;
    x.boot = y > b.pos[1] ? 1 : 0;
  }
  if (!x.hold && x.grip && fit(u)) getHold(w, b, u);
  if (x.hold && (!x.input || !fit(u))) {
    if (fit(u) && x.route === 5 && flatDist(u.pos, BOW[0]) <= 1.11) tie(w, b);
    else miss(w, b);
  } else if (x.hold) {
    if (x.route === 1) thread(w, b, u);
    else if (x.route === 2 && flatDist(u.pos, LEFT_GATE) <= 0.93) {
      x.route = 3;
      x.hopClock = 0;
      p.under = p.airborne = p.landed = false;
      go(b, "tug");
    } else if (x.route === 3) cross(w, b, u);
    else if (x.route === 4) bow(w, b, u);
  }
  p.prev = at(u.pos);
  showGuide(b);
  drawLace(b, u);
}

export const giantfoot: BossRules = {
  intro: 5.75,
  progress: ["grip", "thread", "cross", "loop", "tied"],
  create(w, stage) {
    const b: Boss = {
      id: "giantfoot", pos: at(BIGGY_BOOTS[0]), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.70, size: 1, solid: 0,
      x: { ...aidX() }, parts: [part("boot", BIGGY_BOOTS[1], "idle"), part("guide", BIGGY_BOOTS[0], "take")],
    };
    reset(w, b);
    go(b, "enter", 0.70);
    return b;
  },
  begin(w) {
    reset(w, bOf(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && ["bossIntro", "boss"].includes(w.state.phase) && !CLOSED.has(bOf(w).act);
    },
    input(w, input, _attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = bOf(w), down = Number(!!input.grab);
      b.x.grip = Number(down && !b.x.input);
      b.x.input = down;
      if (!b.x.hold && (swap || input.pick != null)) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && fit(u)) play(w, u);
      }
      moveHero(w, active(w), input, b);
    },
    buttons(w) {
      const b = bOf(w), u = active(w);
      if (w.state.phase !== "boss" || !fit(u) || ["miss", "tied"].includes(b.act)) return;
      if (b.x.hold || flatDist(u.pos, loose(b)) <= PICK + (b.stage === 1 && b.x.shows ? 0.49 : 0)) w.state.grabs = "grab";
    },
  },
  step(w) {
    const b = bOf(w);
    b.t += STEP;
    twin(b).t += STEP;
    b.parts![1].t += STEP;
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (CLOSED.has(b.act) || w.state.phase === "lost") return;
    if (b.act === "tied") {
      const wave = Math.sin(Math.PI * clamp(b.t / b.dur, 0, 1));
      leftHeight(w, b, wave * 0.48);
      twin(b).pos[1] = wave * (b.stage === 3 ? 1.02 : 0.47);
      twin(b).pos[0] = BIGGY_BOOTS[1][0] + wave * (b.stage === 3 ? 0.61 : -0.14);
      mark(twin(b), wave > 0.15 ? "hop" : "idle");
      drawLace(b, active(w));
      if (b.x.demo || b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        reset(w, b);
        b.x.input = Number(w.held.grab);
      } else {
        b.pos = [0, 0, -2.0];
        go(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
      return;
    }
    if (w.state.phase === "bossIntro") {
      const mate = teacherOf(w);
      if (!mate || b.stage !== 1 || w.state.brief) return;
      if (b.act === "enter") {
        if (b.t < b.dur) return;
        b.x.demo = 1;
        b.x.actor = mate.id;
        go(b, "still");
        tell(w, "land");
      }
      b.x.grip = Number(!b.x.hold);
      b.x.input = 1;
      playRoute(w, b, mate);
      return;
    }
    const u = active(w);
    if (b.x.actor !== u.id) {
      b.x.actor = u.id;
      if (b.x.hold) miss(w, b);
    }
    stepAid(w, b);
    if (w.tune.aid > 0 && b.stage === 1 && b.x.vain > 22 && !b.x.shows && w.cheek.idle < 2) {
      beginLesson(b);
      tell(w, "teach", b.parts![1].pos);
    }
    playRoute(w, b, u);
  },
  spots: () => [],
  bulks(w) {
    const b = bOf(w), out: Bulk[] = [];
    if (CLOSED.has(b.act)) return out;
    for (const p of [b.pos, twin(b).pos]) {
      if (p[1] < 0.78) out.push({ x: p[0], z: p[2], front: 0.96 * b.size, back: 0.96 * b.size, heading: Math.PI, half: 0 });
    }
    return out;
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = bOf(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => bOf(w).pos,
  turn(w, _id, h) {
    bOf(w).heading = h;
  },
  across(w, u) {
    const b = bOf(w);
    if (w.state.phase !== "bossIntro" || w.state.brief || b.stage !== 1) return null;
    return b.parts![1].act === "off" ? u.pos : b.parts![1].pos;
  },
  show(w) {
    const b = bOf(w);
    return CLOSED.has(b.act) ? [b.pos] : [b.pos, twin(b).pos, b.parts![1].pos];
  },
  carried(w) {
    go(bOf(w), "carried");
  },
  thrown(w) {
    bOf(w).size = SMALL;
    go(bOf(w), "flying");
  },
  plopped(w) {
    bOf(w).size = 1;
    go(bOf(w), "dizzy");
  },
  jailed(w) {
    const b = bOf(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = bOf(w), p = b.parts![1];
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || p.act === "off") return null;
    const hint = p.act === "take" ? "giantfoot-lace" : `giantfoot-${p.act}`;
    return { hint, at: p.pos, first: true };
  },
};
