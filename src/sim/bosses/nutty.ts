/** Match carved pictures, remember their places, and watch the squirrel shift his last stash. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { clamp, headingOf, hyp, turnTo } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules, Bulk } from "./boss.ts";

const HOME: V3 = [0, 0, -4.25];
const GUIDE = 8, REACH = 1.52, SMALL = 0.49;
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const FREE = new Set(["idle", "move", "cheer", "swapIn"]);
const bOf = (w: World) => w.state.boss!;
const tell = (w: World, what: string, pos: V3 = bOf(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: bOf(w).stage });

type Part = NonNullable<Boss["parts"]>[number];
type Motion = { a: number; b: number; fromA: V3; fromB: V3 };
const movingNuts = new WeakMap<Boss, Motion>();
const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: Math.PI, act, t: 0, dur: 0 });
const shell = (b: Boss, i: number) => b.parts![i];
const lids = (b: Boss) => b.parts!.slice(0, b.x.need * 2);
const covered = (p: Part) => p.act === "shut" || p.act === "peek";
const approach = (p: Part): V3 => [p.pos[0], 0, p.pos[2] + 0.96];

function go(b: Boss, act: string, dur = 0): void {
  Object.assign(b, { act, t: 0, dur });
}
function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur: 0 });
}
function setGuide(b: Boss, p: V3, act: string): void {
  const g = b.parts![GUIDE];
  g.pos = at(p);
  mark(g, act);
}
function fit(u: Body): boolean {
  return isFit(u) && u.carries === undefined && FREE.has(u.act);
}

function cardPositions(n: number): V3[] {
  const step = n === 2 ? 4.85 : n === 3 ? 4.00 : 3.40;
  return [3.25, -0.55].flatMap((z) => Array.from({ length: n }, (_, i): V3 => [(i - (n - 1) / 2) * step, 0, z]));
}
function deal(w: World, b: Boss): void {
  const n = b.stage + 1, field = cardPositions(n);
  const badges = Array.from({ length: n * 2 }, (_, i) => Math.floor(i / 2));
  for (let i = badges.length - 1; i > 0; i--) {
    const j = Math.floor(w.rnd() * (i + 1));
    [badges[i], badges[j]] = [badges[j], badges[i]];
  }
  Object.assign(b.x, {
    actor: active(w).id, demo: 0, first: -1, second: -1, matched: 0, need: n, pairs: b.stage - 1,
    peek: 0, peekTo: -1, peekCool: 0, peekStart: -1, peekSide: 0, openFor: 0, mistakes: 0, swapA: -1, swapB: -1,
    swapped: 0, rolled: 0, rollCue: 0, grip: 0, held: 0, teach: 0,
  });
  b.pos = at(HOME);
  b.size = 1;
  b.heading = Math.PI;
  b.parts = Array.from({ length: GUIDE }, (_, i) => part(`nut${badges[i] ?? 0}`, field[i] ?? HOME, i < field.length ? "shut" : "off"));
  b.parts.push(part("guide", approach(b.parts[0]), "open"));
  movingNuts.delete(b);
  go(b, "remember");
}

function walkHero(w: World, u: Body, input: Input): void {
  const [x, z] = input.move, d = hyp(x, z), moving = d > HERO.deadZone && fit(u);
  const scale = moving ? Math.max(1, d) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / scale, vz = (x * s - z * c) / scale;
  walk(w, u, vx, vz, HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!fit(u)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(vx, vz), STEP * HERO.turn);
  const act = moving ? "move" : "idle";
  if (u.act !== act && (u.act === "idle" || u.act === "move" || (u.dur && u.t >= u.dur))) setAct(u, act);
}

function closest(b: Boss, u: Body, reach: number): number {
  let best = -1;
  for (let i = 0; i < b.x.need * 2; i++) {
    const p = shell(b, i), d = flatDist(u.pos, p.pos);
    if (!covered(p) || d > reach) continue;
    best = i;
    reach = d;
  }
  return best;
}
function mateOf(b: Boss, i: number): number {
  return lids(b).findIndex((p, j) => i !== j && shell(b, i).id === p.id);
}
function walkNutty(b: Boss, x: number, z: number, speed = 4.4): void {
  const dx = x - b.pos[0], dz = z - b.pos[2], d = hyp(dx, dz);
  if (d < 0.025) return;
  const k = Math.min(1, speed * STEP / d);
  b.pos[0] += dx * k;
  b.pos[2] += dz * k;
  const look = headingOf(dx, dz);
  b.heading = turnTo(b.heading, look, 6.1 * STEP);
}

function uncover(w: World, b: Boss, i: number): void {
  const p = shell(b, i), oldPeek = b.x.peekTo;
  if (!covered(p)) return;
  if (oldPeek >= 0 && oldPeek !== i && shell(b, oldPeek).act === "peek") mark(shell(b, oldPeek), "close");
  b.x.peekTo = -1;
  if (p.act === "peek") p.act = "open";
  else mark(p, "open");
  tell(w, "open", p.pos);
  if (b.x.first < 0) {
    b.x.first = i;
    b.x.second = -1;
    b.x.openFor = 0;
    go(b, "remember");
    return;
  }
  const seen = shell(b, b.x.first);
  b.x.second = i;
  if (seen.id === p.id) {
    seen.act = "match";
    p.act = "match";
    if (!b.x.demo) {
      b.x.matched++;
      b.x.mistakes = 0;
      gotOn(b);
      calmDown(w);
    }
    go(b, "match", 0.75);
    tell(w, "match", p.pos);
  } else {
    b.x.mistakes++;
    go(b, "miss", 1.09);
    tell(w, "miss", p.pos);
  }
}

function beginPeek(b: Boss): void {
  const i = mateOf(b, b.x.first);
  if (i < 0 || !covered(shell(b, i))) return;
  const p = shell(b, i);
  b.x.peekTo = i;
  b.x.peekCool = 3.24;
  b.x.peekSide = Math.sign(p.pos[0] - b.pos[0]) || 1;
  b.x.peekStart = -1;
  b.x.openFor = 0;
  b.x.mistakes = 0;
  go(b, "peek", Math.max(1.86, 1.24 + flatDist(b.pos, p.pos) / 6.8));
}

function peek(w: World, b: Boss): void {
  const p = shell(b, b.x.peekTo), x = p.pos[0] - b.x.peekSide * 0.65, z = p.pos[2] - 1.05;
  const from = p.pos[0] - b.pos[0];
  b.x.peek += (clamp(from * 0.62, -1, 1) - b.x.peek) * STEP * 9.3;
  walkNutty(b, x, z, 6.8);
  if (b.x.peekStart < 0 && Math.hypot(x - b.pos[0], z - b.pos[2]) < 0.23) {
    mark(p, "peek");
    b.x.peekStart = b.t;
    tell(w, "peek", p.pos);
  }
  if (b.x.peekStart >= 0 ? b.t - b.x.peekStart < 1.06 : b.t < b.dur) return;
  if (p.act === "peek") mark(p, "close");
  b.x.peekTo = -1;
  go(b, "remember");
}

function startMotion(w: World, b: Boss, rolling: boolean): void {
  const rest = lids(b).map((p, i) => ({ p, i })).filter(({ p }) => p.act !== "match");
  const a = rest[0];
  if (!a) return;
  const other = rolling ? rest[1] : rest.find(({ p }) => p.id !== a.p.id);
  if (!other) return;
  movingNuts.set(b, { a: a.i, b: other.i, fromA: at(a.p.pos), fromB: at(other.p.pos) });
  b.x.swapA = a.i;
  b.x.swapB = other.i;
  go(b, rolling ? "stash" : "hide", rolling ? 2.12 : 1.46);
  if (!rolling) tell(w, "swap", a.p.pos);
}

function smooth(p: number): number {
  const t = clamp(p, 0, 1);
  return t * t * (3 - 2 * t);
}

function motion(w: World, b: Boss): void {
  const m = movingNuts.get(b)!;
  const rolling = b.act === "stash", t = clamp(b.t / b.dur, 0, 1);
  const x = clamp((m.fromA[0] + m.fromB[0]) * 0.5, -3.25, 3.25);
  const z = Math.min(m.fromA[2], m.fromB[2], 0.85) - 1.04;
  const taking = rolling && t < 0.53;
  if (rolling && !taking && !b.x.rollCue) {
    b.x.rollCue = 1;
    tell(w, "roll", b.pos);
  }
  const f = smooth(rolling ? taking ? t / 0.53 : (t - 0.53) / 0.47 : t);
  const flare = Math.sin(Math.PI * f), paths = [[m.a, m.fromA, m.fromB], [m.b, m.fromB, m.fromA]] as const;
  for (const [j, [i, from, to]] of paths.entries()) {
    const direction = j === 0 ? -1 : 1;
    const paw: V3 = [x + direction * 0.60, 0, z + 0.76];
    const start = rolling && !taking ? paw : from;
    const finish = rolling ? taking ? paw : [x + direction * 2.03, 0, 5.42] : to;
    const p = shell(b, i), y = flare * (rolling ? 0.10 : j === 0 ? 0.19 : 0.33);
    p.pos = t === 1 ? [finish[0], 0, finish[2]] : [start[0] + (finish[0] - start[0]) * f, y,
      start[2] + (finish[2] - start[2]) * f + (rolling ? 0 : direction * flare * 1.16)];
    p.heading = Math.PI + direction * 0.24 * flare;
  }
  b.x.peek = 0.72 * Math.sin(t * Math.PI * 2);
  walkNutty(b, x, z, rolling ? 7.6 : 5.5);
  if (t < 1) return;
  if (rolling) b.x.rolled = 1;
  else b.x.swapped = 1;
  movingNuts.delete(b);
  go(b, "remember");
}

function finishPair(w: World, b: Boss): void {
  if (b.x.demo || b.t < b.dur) return;
  b.x.first = b.x.second = -1;
  if (b.x.matched >= b.x.need) {
    b.x.pairs = b.stage;
    go(b, "stash", 1.31);
    tell(w, "stash");
    return;
  }
  if (b.stage === 3 && b.x.matched === 1 && !b.x.swapped) startMotion(w, b, false);
  else if (b.stage === 3 && b.x.matched === 3 && !b.x.rolled) startMotion(w, b, true);
  else go(b, "remember");
}

function showGuide(b: Boss, u: Body): void {
  if (b.x.demo) {
    const i = b.x.first < 0 ? 0 : mateOf(b, b.x.first);
    return setGuide(b, approach(shell(b, i)), b.act === "match" ? "off" : "open");
  }
  if (b.act === "hide") return setGuide(b, HOME, "watch");
  if (b.act === "stash") return setGuide(b, u.pos, "off");
  if (b.act === "peek" && b.x.peekTo >= 0 && b.x.peekStart >= 0) return setGuide(b, shell(b, b.x.peekTo).pos, "peek");
  if (b.act === "miss" || b.act === "match") return setGuide(b, u.pos, "off");
  if (b.x.first >= 0) return setGuide(b, shell(b, b.x.first).pos, "match");
  const i = closest(b, u, Infinity);
  if (i >= 0) setGuide(b, approach(shell(b, i)), "open");
}

function ordinary(b: Boss): void {
  if (b.x.first >= 0) {
    b.x.openFor += STEP;
    const shown = shell(b, b.x.first);
    b.x.peek += (clamp((shown.pos[0] - b.pos[0]) * 0.3, -0.72, 0.72) - b.x.peek) * STEP * 4.7;
    if (!b.x.demo && b.x.peekCool <= 0 && (b.x.openFor >= 7.25 || (b.x.mistakes >= 2 && b.x.openFor >= 1.4))) beginPeek(b);
  } else b.x.peek *= 1 - 4.5 * STEP;
  walkNutty(b, HOME[0], HOME[2], 3.25);
  if (flatDist(b.pos, HOME) < 0.45) b.heading = turnTo(b.heading, Math.PI, 5.2 * STEP);
}

function chooseNut(b: Boss, u: Body): number {
  return closest(b, u, REACH + (b.stage === 1 && b.x.shows ? 0.27 : 0));
}
function quietPhase(b: Boss): boolean {
  return b.act === "remember" || b.act === "peek";
}

function playRound(w: World, b: Boss, u: Body): void {
  b.x.peekCool = Math.max(0, b.x.peekCool - STEP);
  if (quietPhase(b) && b.x.grip && fit(u)) {
    const i = chooseNut(b, u);
    if (i >= 0) uncover(w, b, i);
  }
  if (b.act === "remember") ordinary(b);
  else if (b.act === "peek") peek(w, b);
  else if (b.act === "match") finishPair(w, b);
  else if (b.act === "miss") {
    const a = shell(b, b.x.first), second = shell(b, b.x.second);
    if (b.t >= 0.74) {
      mark(a, "close");
      mark(second, "close");
    }
    if (b.t >= b.dur) {
      mark(a, "shut");
      mark(second, "shut");
      b.x.first = b.x.second = -1;
      go(b, "remember");
    }
  } else if (movingNuts.has(b)) motion(w, b);
  else if (b.act === "stash" && b.t >= b.dur) {
    if (b.stage < 3) {
      b.stage++;
      deal(w, b);
      b.x.held = Number(w.held.grab);
    } else {
      go(b, "dizzy");
      say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
      tell(w, "full");
    }
  }
  showGuide(b, u);
}

export const nutty: BossRules = {
  intro: 5.85,
  progress: ["open", "match", "swap", "roll", "stash"],
  create(w, stage) {
    const b: Boss = {
      id: "nutty", pos: at(HOME), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.71, size: 1, solid: 0,
      x: { ...aidX() },
    };
    deal(w, b);
    go(b, "enter", 0.71);
    return b;
  },
  begin(w) {
    deal(w, bOf(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && ["bossIntro", "boss"].includes(w.state.phase) && !DONE.has(bOf(w).act);
    },
    input(w, input, _attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = bOf(w), down = Number(!!input.grab);
      b.x.grip = Number(down && !b.x.held);
      b.x.held = down;
      if (swap || input.pick != null) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && fit(u)) play(w, u);
      }
      walkHero(w, active(w), input);
    },
    buttons(w) {
      if (w.state.phase !== "boss") return;
      const b = bOf(w), u = active(w);
      if (quietPhase(b) && fit(u) && chooseNut(b, u) >= 0) w.state.grabs = "grab";
    },
  },
  step(w) {
    const b = bOf(w);
    b.t += STEP;
    for (const p of b.parts!) {
      p.t += STEP;
      if (b.act !== "miss" && p.act === "close" && p.t > 0.23) mark(p, "shut");
    }
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (DONE.has(b.act) || w.state.phase === "lost") return;
    if (w.state.phase === "bossIntro") {
      const mate = teacherOf(w);
      if (!mate || b.stage !== 1 || w.state.brief) return;
      if (b.act === "enter") {
        if (b.t < b.dur) return;
        b.x.demo = 1;
        b.x.actor = mate.id;
        go(b, "remember");
        tell(w, "land");
      }
      if (b.act !== "match") {
        const i = b.x.first < 0 ? 0 : mateOf(b, b.x.first);
        const p = shell(b, i);
        if (flatDist(mate.pos, p.pos) <= 1.27) uncover(w, b, i);
        showGuide(b, mate);
      }
      return;
    }
    const u = active(w);
    b.x.actor = u.id;
    stepAid(w, b);
    if (w.tune.aid > 0 && b.stage === 1 && !b.x.shows && b.x.vain > 24 && w.cheek.idle < 2) {
      beginLesson(b);
      tell(w, "teach", b.parts![GUIDE].pos);
    }
    playRound(w, b, u);
  },
  spots: () => [],
  bulks(w) {
    const b = bOf(w), out: Bulk[] = [];
    if (DONE.has(b.act)) return out;
    for (const p of lids(b)) out.push({ x: p.pos[0], z: p.pos[2], half: 0, front: 0.88, back: 0.88, heading: Math.PI });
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
    return b.parts![GUIDE].act === "off" ? u.pos : b.parts![GUIDE].pos;
  },
  show(w) {
    const b = bOf(w);
    return DONE.has(b.act) ? [b.pos] : [b.pos, b.parts![GUIDE].pos, ...lids(b).map((p) => p.pos)];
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
    go(b, "jailed", 2.38);
    tell(w, "end");
  },
  hint(w) {
    const b = bOf(w), p = b.parts![GUIDE];
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || p.act === "off") return null;
    return { hint: `nutty-${p.act}`, at: p.act === "match" || p.act === "watch" ? null : p.pos, first: true };
  },
};
