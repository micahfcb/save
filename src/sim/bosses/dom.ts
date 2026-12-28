import { STEP, type Boss, type Hint, type Input, type V3 } from "../../contract.ts";
import { aidX, gotOn, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { clamp, dirX, dirZ, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, addUnit, at, flatDist, isFit, say, setAct, units, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

type Part = NonNullable<Boss["parts"]>[number];
type Course = { line: V3[]; turns: number[]; gaps: number[]; stores: V3[]; pivot: number; guard: V3 | null };
const SPACING = 1.42;
export const DOM_FALL = .40;
// The approach gives a runner time to reach and turn the table before the tile hits.
const APPROACH_FALL = .53;
export const DOM_HEIGHT = 1.85;
const DEPTH = 0.37;
const GRAB = 1.66, START = 1.95, TURN = 2.70, CLEAR = 1.88;
const FINISHED = new Set(["dizzy", "carried", "flying", "jailed"]);
const WALKABLE = new Set(["idle", "move", "cheer", "swapIn", "kick", "grab"]);
const HINTS: Record<string, Hint> = { take: "dom-take", place: "dom-place", start: "dom-start", pivot: "dom-pivot", clear: "dom-clear" };
const bOf = (w: World) => w.state.boss!;
const part = (id: string, pos: V3, act: string, heading = 0): Part => ({ id, pos: at(pos), act, heading, t: 0, dur: 0 });
const act = (p: Part | Boss, name: string, dur = 0) => Object.assign(p, { act: name, t: 0, dur });
const tell = (w: World, what: string, pos: V3 = bOf(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: bOf(w).stage });
const fit = (u: Body) => isFit(u) && u.carries === undefined && WALKABLE.has(u.act);
const yaw = (from: V3, to: V3) => headingOf(to[0] - from[0], to[2] - from[2]);

function course(stage: number, demo = false): Course {
  const x = [0, -4.8, 5.2][stage - 1], end = [12, 17, 21][stage - 1], pivot = stage === 1 ? -1 : 8;
  const line: V3[] = Array.from({ length: end }, (_, i) => {
    if (pivot < 0 || i <= pivot) return [x, i === pivot ? 0.06 : 0, 8.5 - SPACING * i];
    const j = i - pivot;
    return stage === 2 ? [x + j * SPACING, 0, -2.86] : [x - j * 1.15, 0, -2.86 - .15 * j - .027 * j * j];
  });
  const turns = line.map((p, i) => i < end - 1 ? yaw(p, line[i + 1]) : yaw(line[i - 1], p));
  const gaps = demo ? [1] : [[2, 7], [2, 5, 13], [2, 6, 12, 17]][stage - 1];
  const stores = gaps.map((n, i): V3 => {
    if (demo) return [-1.6, 0, 10.15];
    const [px, , pz] = line[n], h = turns[n], side = i % 2 === 0 ? -1 : 1;
    return [px + Math.cos(h) * side * 2.62, 0, pz + Math.sin(h) * side * 2.62 + .32];
  });
  const guard: V3 | null = stage === 3 ? [(line[15][0] + line[16][0]) * .5, 0, (line[15][2] + line[16][2]) * .5] : null;
  return { line, turns, gaps, stores, pivot, guard };
}

const COURSES = [course(1), course(2), course(3)];
const LESSON = course(1, true);
const layout = (b: Boss) => b.x.demo ? LESSON : COURSES[b.stage - 1];
const tiles = (b: Boss) => b.parts!.slice(0, layout(b).line.length);
const gapPart = (b: Boss, i: number) => b.parts![layout(b).line.length + i];
const sparePart = (b: Boss, i: number) => b.parts![layout(b).line.length + layout(b).gaps.length + i];
const pivotPart = (b: Boss) => b.parts!.at(-2)!;
const guide = (b: Boss) => b.parts!.at(-1)!;
const guardOf = (w: World, b: Boss) => w.byId.get(b.x.guard);

function removeGuard(w: World, b: Boss): void {
  const u = guardOf(w, b);
  if (!u) return;
  const i = units(w).indexOf(u);
  if (i >= 0) units(w).splice(i, 1);
  w.byId.delete(u.id);
  b.x.guard = 0;
}
function setCourse(w: World, b: Boss, demo = false): void {
  removeGuard(w, b);
  Object.assign(b.x, {
    demo: Number(demo), actor: active(w).id, start: 0, current: -1,
    placed: 0, need: 0, held: 0, turn: 0, attempted: 0, attempts: 0,
    press: 0, input: 0, attack: 0, guard: 0, clearT: 0, cleared: 0, strikes: b.stage - 1,
  });
  const c = layout(b), last = c.line.at(-1)!, h = c.turns.at(-1)!;
  b.x.need = c.gaps.length;
  b.pos = [last[0] + dirX(h) * 1.49, 0, last[2] + dirZ(h) * 1.49];
  b.heading = yaw(b.pos, last);
  b.parts = [
    ...c.line.map((p, i) => part(i === 0 ? "start" : "tile", p, c.gaps.includes(i) ? "off" : "up", i === c.pivot ? 0 : c.turns[i])),
    ...c.gaps.map(i => part("gap", c.line[i], "empty", c.turns[i])),
    ...c.stores.map(p => part("spare", p, "rest")),
    part("pivot", c.line[c.pivot] ?? c.line[0], c.pivot < 0 ? "off" : "locked"),
    part("guide", c.stores[0], "take"),
  ];
  if (c.guard && !demo) {
    const u = addUnit(w, "crook", "shield", ...c.guard);
    u.heading = Math.PI;
    setAct(u, "rest", 120);
    b.x.guard = u.id;
  }
  act(b, "place");
}

function ready(b: Boss): boolean {
  return b.act === "place" || b.act === "ready";
}
function slotNear(b: Boss, u: Body, take: boolean): number {
  const c = layout(b);
  let best = -1, reach = GRAB;
  for (let i = 0; i < c.gaps.length; i++) {
    const p = take ? sparePart(b, i) : gapPart(b, i);
    const d = flatDist(u.pos, p.pos);
    if (p.act === (take ? "rest" : "empty") && d < reach) {
      best = i;
      reach = d;
    }
  }
  return best;
}
function hand(b: Boss, u: Body): void {
  if (!b.x.held) return;
  const p = sparePart(b, b.x.held - 1);
  p.pos = [u.pos[0] + dirX(u.heading) * .79, .53, u.pos[2] + dirZ(u.heading) * .79];
  p.heading = u.heading;
}
function reachGrab(w: World, b: Boss, u: Body): void {
  const take = !b.x.held, i = slotNear(b, u, take);
  if (i < 0) return;
  const target = take ? sparePart(b, i) : gapPart(b, i);
  u.heading = yaw(u.pos, target.pos);
  setAct(u, "grab", .22);
  if (take) {
    b.x.held = i + 1;
    act(target, "held");
    tell(w, "take", target.pos);
  } else {
    act(sparePart(b, b.x.held - 1), "off");
    act(target, "off");
    act(b.parts![layout(b).gaps[i]], "up");
    b.x.held = 0;
    b.x.placed++;
    tell(w, "place", target.pos);
    if (!b.x.demo) gotOn(b);
    if (b.x.placed === b.x.need) act(b, "ready");
  }
}
function pivotAvailable(b: Boss): boolean {
  return layout(b).pivot >= 0 && b.x.turn === 0 && (b.act === "chain" || (ready(b) && b.x.attempted > 0));
}
function kickoff(b: Boss): Part {
  return b.parts![b.x.start];
}
function action(w: World, b: Boss, u: Body): "start" | "pivot" | "clear" | null {
  const blocker = guardOf(w, b);
  if ((ready(b) || b.act === "chain") && blocker && !b.x.clearT && !b.x.cleared && flatDist(u.pos, blocker.pos) <= CLEAR) return "clear";
  if (pivotAvailable(b) && flatDist(u.pos, pivotPart(b).pos) <= TURN) return "pivot";
  return ready(b) && !b.x.held && flatDist(u.pos, kickoff(b).pos) <= START ? "start" : null;
}
function tip(w: World, b: Boss, i: number): void {
  const p = b.parts![i];
  b.x.current = i;
  const pivot = layout(b).pivot;
  act(p, "fall", i < pivot ? APPROACH_FALL : DOM_FALL);
  tell(w, "topple", p.pos);
}
function useAction(w: World, b: Boss, u: Body): void {
  const use = action(w, b, u);
  if (!use) return;
  const target = use === "clear" ? guardOf(w, b)!.pos : use === "pivot" ? pivotPart(b).pos : kickoff(b).pos;
  u.heading = yaw(u.pos, target);
  setAct(u, "kick", .23);
  if (use === "start") {
    act(b, "chain");
    tip(w, b, b.x.start);
    tell(w, "start", target);
  } else if (use === "pivot") {
    b.x.turn = STEP / .29;
    act(pivotPart(b), "turn", .29);
    tell(w, "turn", target);
  } else {
    b.x.clearT = STEP;
    const blocker = guardOf(w, b)!;
    setAct(blocker, "dizzy", .43);
    tell(w, "clear", target);
  }
}

/** Horizontal leading edge of the rotating slab, measured from its foot. */
export function domSweep(t: number, dur = DOM_FALL): number {
  const pitch = clamp(t / dur, 0, 1) ** 1.25 * Math.PI * .5;
  return DOM_HEIGHT * Math.sin(pitch) + DEPTH * .5 * Math.cos(pitch);
}

function touches(p: Part, to: V3, extra: number): boolean {
  const dx = to[0] - p.pos[0], dz = to[2] - p.pos[2];
  const fx = dirX(p.heading), fz = dirZ(p.heading);
  const along = dx * fx + dz * fz, across = dx * fz - dz * fx;
  return along > 0 && Math.abs(across) <= .46 + extra && domSweep(p.t, p.dur) + extra >= along;
}
function miss(w: World, b: Boss, i: number): void {
  b.x.attempts++;
  if (i === layout(b).pivot) b.x.attempted = 1;
  act(b, "miss", .70);
  tell(w, "miss", b.parts![i]?.pos ?? b.pos);
}
function resetTail(w: World, b: Boss): void {
  const until = b.x.current;
  const from = Math.max(b.x.start, until - 2);
  kickoff(b).id = "tile";
  b.x.start = from;
  b.x.current = -1;
  kickoff(b).id = "start";
  for (let i = from; i <= until; i++) act(b.parts![i], "up");
  act(b, b.x.placed === b.x.need ? "ready" : "place");
  tell(w, "reset", kickoff(b).pos);
}
function bow(w: World, b: Boss): void {
  if (!b.x.demo) {
    b.x.strikes = b.stage;
    gotOn(b);
    calmDown(w);
  }
  act(guide(b), "off");
  act(b, "bow", b.stage === 3 ? 1.20 : .88);
  tell(w, "bow");
}
function followChain(w: World, b: Boss): void {
  const c = layout(b), i = b.x.current, p = b.parts![i], next = b.parts![i + 1];
  if (i === c.line.length - 1) {
    if (touches(p, b.pos, .38)) return bow(w, b);
  } else {
    const blocker = guardOf(w, b);
    if (blocker && !b.x.cleared && touches(p, blocker.pos, .37)) return miss(w, b, i + 1);
    if (i + 1 === c.pivot && b.x.turn < .95 && touches(p, next.pos, DEPTH / 2)) return miss(w, b, i + 1);
    if (touches(p, next.pos, DEPTH / 2)) {
      if (next.act === "off") return miss(w, b, i + 1);
      tip(w, b, i + 1);
      if (i + 1 === c.pivot) tell(w, "pivot", next.pos);
      return;
    }
  }
  if (p.t >= p.dur) miss(w, b, i + 1);
}
function mechanisms(w: World, b: Boss): void {
  const c = layout(b);
  if (c.pivot >= 0) {
    const p = pivotPart(b);
    if (b.x.turn > 0 && b.x.turn < 1) b.x.turn = Math.min(1, b.x.turn + STEP / .29);
    p.heading = c.turns[c.pivot] * b.x.turn;
    b.parts![c.pivot].heading = p.heading;
    if (b.x.turn === 1 && p.act !== "set") act(p, "set");
    if (!b.x.turn && pivotAvailable(b) && p.act !== "ready") act(p, "ready");
  }
  const blocker = guardOf(w, b);
  if (blocker && c.guard && b.x.clearT && !b.x.cleared) {
    b.x.clearT = Math.min(.43, b.x.clearT + STEP);
    const push = Math.sin(Math.PI * .5 * b.x.clearT / .43) * 2.45;
    const h = c.turns[15];
    blocker.pos[0] = c.guard[0] + Math.cos(h) * push;
    blocker.pos[2] = c.guard[2] + Math.sin(h) * push;
    if (b.x.clearT >= .43) {
      b.x.cleared = 1;
      setAct(blocker, "rest", 120);
    }
  }
}
function closestSlot(b: Boss, u: Body, take: boolean): Part | null {
  const c = layout(b);
  let best: Part | null = null, closest = Infinity;
  for (let i = 0; i < c.gaps.length; i++) {
    const p = take ? sparePart(b, i) : gapPart(b, i);
    const d = flatDist(u.pos, p.pos);
    if (p.act === (take ? "rest" : "empty") && d < closest) {
      closest = d;
      best = p;
    }
  }
  return best;
}
function markGuide(w: World, b: Boss, u: Body): void {
  let key = "off", p: V3 | undefined;
  const blocker = guardOf(w, b);
  if ((b.act === "chain" || ready(b)) && pivotAvailable(b)) {
    key = "pivot";
    p = pivotPart(b).pos;
  } else if (b.act === "chain" && blocker && !b.x.clearT && !b.x.cleared) {
    key = "clear";
    p = blocker.pos;
  } else if (ready(b)) {
    const take = !b.x.held, slot = closestSlot(b, u, take);
    if (slot) {
      key = take ? "take" : "place";
      p = slot.pos;
    } else if (blocker && !b.x.clearT && !b.x.cleared) {
      key = "clear";
      p = blocker.pos;
    } else {
      key = "start";
      const start = kickoff(b);
      p = [start.pos[0] - dirX(start.heading) * .88, 0, start.pos[2] - dirZ(start.heading) * .88];
    }
  }
  const g = guide(b);
  if (p) g.pos = at(p);
  if (g.act !== key) act(g, key);
}
function moveHero(w: World, u: Body, input: Input): void {
  const [x, z] = input.move, n = hyp(x, z), moving = fit(u) && n > HERO.deadZone;
  const scale = moving ? Math.max(1, n) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / scale, vz = (x * s - z * c) / scale;
  walk(w, u, vx, vz, HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!fit(u) || ((u.act === "kick" || u.act === "grab") && u.t < u.dur)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(vx, vz), STEP * HERO.turn);
  const name = moving ? "move" : "idle";
  if (u.act !== name) setAct(u, name);
}
function round(w: World, b: Boss, u: Body): void {
  for (const p of tiles(b)) if (p.act === "fall" && p.t >= p.dur && p !== b.parts![b.x.current]) act(p, "down");
  if (b.act === "miss" && b.t >= b.dur) resetTail(w, b);
  if (ready(b) && b.x.press && fit(u)) reachGrab(w, b, u);
  if (b.x.attack && fit(u)) useAction(w, b, u);
  hand(b, u);
  mechanisms(w, b);
  if (b.act === "chain") followChain(w, b);
  markGuide(w, b, u);
}

export const dom: BossRules = {
  intro: 6.75,
  progress: ["take", "place", "start", "turn", "clear", "bow"],
  create(w, stage) {
    const b: Boss = { id: "dom", pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, size: 1, solid: 0, stage, t: 0, dur: 0, act: "enter", x: aidX() };
    const demo = stage === 1 && !w.state.brief && w.state.phase === "bossIntro";
    setCourse(w, b, demo);
    act(b, "enter", .72);
    return b;
  },
  begin(w) {
    setCourse(w, bOf(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && (w.state.phase === "boss" || w.state.phase === "bossIntro") && !FINISHED.has(bOf(w).act);
    },
    input(w, input, attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = bOf(w), down = Number(!!input.grab);
      b.x.press = Number(down && !b.x.input);
      b.x.input = down;
      b.x.attack = Number(attack);
      if (!b.x.held && (swap || input.pick != null)) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && fit(u)) play(w, u);
      }
      moveHero(w, active(w), input);
    },
    buttons(w) {
      const b = bOf(w), u = active(w);
      if (w.state.phase !== "boss" || !fit(u)) return;
      if (ready(b) && slotNear(b, u, !b.x.held) >= 0) w.state.grabs = "grab";
      const key = action(w, b, u);
      if (!key) return;
      w.state.button = "kick";
      w.state.target = key === "clear" ? b.x.guard : -2 - b.parts!.indexOf(key === "start" ? kickoff(b) : pivotPart(b));
    },
  },
  step(w) {
    const b = bOf(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (.49 - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (FINISHED.has(b.act) || w.state.phase === "lost") return;
    if (b.act === "bow") {
      for (const p of tiles(b)) if (p.act === "fall" && p.t >= p.dur) act(p, "down");
      if (b.x.demo || b.t < b.dur) return;
      if (b.stage < 3) {
        b.stage++;
        setCourse(w, b);
      } else {
        removeGuard(w, b);
        act(b, "dizzy");
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
      return;
    }
    if (w.state.phase === "bossIntro") {
      if (b.stage !== 1 || w.state.brief) return;
      const mate = teacherOf(w);
      if (!mate) return;
      if (b.act === "enter") {
        if (b.t < b.dur) return;
        if (!b.x.demo) setCourse(w, b, true);
        act(b, "place");
        tell(w, "teach", guide(b).pos);
      }
      b.x.actor = mate.id;
      b.x.press = Number(ready(b) && slotNear(b, mate, !b.x.held) >= 0);
      b.x.attack = Number(guide(b).act === "start" && action(w, b, mate) === "start");
      round(w, b, mate);
      return;
    }
    if (b.act === "enter" && b.t >= b.dur) act(b, "place");
    b.x.actor = active(w).id;
    stepAid(w, b);
    round(w, b, active(w));
  },
  spots: () => [],
  bulks(w) {
    const b = bOf(w);
    return FINISHED.has(b.act) ? [] : [{ x: b.pos[0], z: b.pos[2], heading: b.heading, half: 0, front: .96, back: .96 }];
  },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = bOf(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => bOf(w).pos,
  turn(w, _id, heading) {
    bOf(w).heading = heading;
  },
  across(w, u) {
    const b = bOf(w);
    if (w.state.phase !== "bossIntro" || b.stage !== 1 || w.state.brief) return null;
    return guide(b).act === "off" ? u.pos : guide(b).pos;
  },
  show(w) {
    const b = bOf(w), g = guide(b);
    if (FINISHED.has(b.act)) return [b.pos];
    if (b.act === "chain") return [b.parts![b.x.current].pos, g.act === "off" ? b.pos : g.pos];
    return g.act === "off" ? [b.pos] : [g.pos, kickoff(b).pos];
  },
  carried(w) {
    act(bOf(w), "carried");
  },
  thrown(w) {
    bOf(w).size = .49;
    act(bOf(w), "flying");
  },
  plopped(w) {
    act(bOf(w), "dizzy");
  },
  jailed(w) {
    const b = bOf(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    act(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = bOf(w), p = guide(b);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    return !b.x.demo && HINTS[p.act] ? { hint: HINTS[p.act], at: p.pos, first: true } : null;
  },
};
