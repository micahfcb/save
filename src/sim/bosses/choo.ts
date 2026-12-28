/** Chuck keeps to the rails. If a piece is missing, he stops and gives the builder another chance. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { PILLOW } from "../../worlds/trainroom.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { hyp } from "../math.ts";
import { CUSHION, GAP, TRACK_END, TRACK_ROUNDS, brakePoint, go, grabTrack, onTrack, railway, signal, stepWork, trackHint, trainEvent, useTrack, workTarget, type Railway } from "../trackwork.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

const TIME = { enter: 1.04, brake: 3.15, turn: 0.54, puff: 0.58, pillow: 1.16, dizzy: 10.4, steam: 7.9 };
const SPEED = [4.8, 5.1, 5.5], REVERSE = 5.4, SHOW = 9.15;
const SMALL = 0.49, PUFF = 2.35;
const BUILD = new Set(["run", "brake", "back", "steam", "puff"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
type Engine = Boss & Railway;
const chuck = (w: World) => w.state.boss as Engine;
const tell = (w: World, name: string, p = chuck(w).pos) => trainEvent(w, name, p);

function reset(w: World, b: Engine): void {
  const line = railway(TRACK_ROUNDS[b.stage - 1], b.stage === 3);
  Object.assign(b.x, line.x);
  b.parts = line.parts;
  b.x.stopAt = -1;
  b.x.pause = 0;
  b.x.attackAt = w.state.time + TIME.steam + w.tune.bossRest * 0.42;
  onTrack(b, 0);
}

function along(b: Engine, mile: number): void {
  b.x.speed = (mile - b.x.rail) / STEP;
  b.x.rail = mile;
  onTrack(b, mile);
}

function drive(w: World, b: Engine): void {
  go(b, "run");
  signal(b, false);
  tell(w, "run");
}

function reverse(w: World, b: Engine): void {
  go(b, "back");
  if (b.x.need >= 0) signal(b, true);
  tell(w, "back");
}

function clear(w: World, b: Engine): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

function startSteam(w: World, b: Engine): void {
  if (b.x.demo || b.x.teach || w.state.time < b.x.attackAt) return;
  const p = bossPrey(w).pos, dur = Math.max(1.4, w.tune.bossWarn);
  b.x.m0 = warnRing(w, p[0], p[2], PUFF, dur).id;
  b.x.pause = b.act === "brake" ? 1 : b.act === "back" ? 2 : 0;
  b.x.speed = 0;
  go(b, "steam", dur);
  tell(w, "warn", p);
}

function park(w: World, b: Engine): void {
  clear(w, b);
  b.x.speed = 0;
  signal(b, false);
  go(b, "pillow", TIME.pillow);
  go(b.parts[CUSHION], "bounce", TIME.pillow);
  tell(w, "pillow", PILLOW);
}

function makeReady(w: World, b: Engine): void {
  if (b.x.demo) {
    if (w.state.time < b.x.showAt) return;
    const target = workTarget(b);
    if (target >= 0 && useTrack(w, b, target, -1)) b.x.showAt = w.state.time + 0.32;
    return;
  }
  const target = workTarget(b), mate = teacherOf(w);
  if (target < 0 || !mate || waitsForHim(w, b)) return;
  if (!b.x.teach && wantsLesson(w, b)) {
    beginLesson(b);
    b.x.lesson = 0;
    if (b.x.held >= 0) b.x.by = mate.id;
    tell(w, "teach", b.parts[target].pos);
  }
  if (!b.x.teach) return;
  b.x.lesson += STEP;
  if ((flatDist(mate.pos, b.parts[target].pos) < 1.4 || b.x.lesson > 4.7) && useTrack(w, b, target, mate.id)) b.x.lesson = 0;
}

const ACTS: Record<string, (w: World, b: Engine) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    b.x.showAt = w.state.time + 0.28;
    tell(w, "ready");
    drive(w, b);
  },
  run(w, b) {
    const stop = brakePoint(b), d = stop - b.x.rail;
    const slow = b.x.need < 0 ? 1 : 0.53 + 0.47 * Math.min(1, Math.max(0, d / 2.65));
    const speed = b.x.demo ? SHOW : SPEED[b.stage - 1];
    if (b.x.need >= 0 && d < 2.4) signal(b, true);
    along(b, Math.min(stop, b.x.rail + speed * STEP * slow));
    if (b.x.rail >= stop) {
      if (b.x.need < 0) {
        park(w, b);
        return;
      }
      b.x.stopAt = b.x.need;
      b.x.speed = 0;
      go(b, "brake", TIME.brake);
      tell(w, "brake", b.parts[GAP + b.x.need].pos);
      return;
    }
    startSteam(w, b);
  },
  brake(w, b) {
    if (b.x.need !== b.x.stopAt) {
      drive(w, b);
      return;
    }
    if (b.t >= b.dur && !b.x.demo) { reverse(w, b); return; }
    startSteam(w, b);
  },
  back(w, b) {
    const d = Math.max(0, b.x.rail - REVERSE * STEP);
    along(b, d);
    if (d > 0) return;
    if (b.t < TIME.turn) return;
    drive(w, b);
  },
  steam(w, b) {
    const warning = findWarning(w, b.x.m0);
    if (warning && warning.t < warning.dur) return;
    if (warning) {
      for (const u of units(w)) if (u.side === "hero" && covers(warning, u.pos[0], u.pos[2])) hitHero(w, u, "steam");
      tell(w, "puff", warning.pos);
    }
    clear(w, b);
    go(b, "puff", TIME.puff);
  },
  puff(w, b) {
    if (b.t < b.dur) return;
    b.x.attackAt = w.state.time + TIME.steam + w.tune.bossRest * 0.42;
    if (b.x.pause === 1 && b.x.need === b.x.stopAt) go(b, "brake", TIME.brake);
    else if (b.x.pause === 2) reverse(w, b);
    else drive(w, b);
  },
  pillow(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.x.sink = Math.sin(k * Math.PI) ** 0.7;
    if (b.t < b.dur || b.x.demo) return;
    b.x.sink = 0;
    go(b.parts[CUSHION], "ready");
    if (b.stage < 3) {
      b.stage++;
      reset(w, b);
      drive(w, b);
      return;
    }
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore + Math.min(2, b.x.shows));
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.5, 1.1);
    if (b.t < b.dur) return;
    reverse(w, b);
  },
  carried(_w, b) { b.size += (SMALL - b.size) * Math.min(1, STEP * 13); },
  flying() {},
  jailed(w, b) { if (b.t >= b.dur && w.state.phase !== "won") win(w); },
};

export const choo: BossRules = {
  intro: 5.9,
  progress: ["laid", "pillow"],
  create(w, stage) {
    const g = railway(TRACK_ROUNDS[stage - 1], stage === 3);
    const b: Engine = {
      id: "choo", stage, pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI / 2,
      act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0, parts: g.parts,
      x: { ...g.x, ...aidX(), demo: 0, m0: 0, pause: 0, stopAt: -1, showAt: 0, attackAt: 0, lesson: 0 },
    };
    reset(w, b);
    return b;
  },
  begin(w) {
    const b = chuck(w);
    b.x.demo = 0;
    reset(w, b);
    go(b, "run");
  },
  step(w) {
    const b = chuck(w);
    b.t += STEP;
    stepAid(w, b);
    const laid = stepWork(w, b);
    if (laid >= 0 && !b.x.demo) gotOn(b);
    if (BUILD.has(b.act)) makeReady(w, b);
    ACTS[b.act](w, b);
    if (!LIMP.has(b.act)) b.size = 1;
  },
  spots() { return []; },
  bulks() { return []; },
  ball() { return null; },
  bomb() { return false; },
  grab(x, z, reach, w) {
    const b = chuck(w);
    if (b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach) return BOSS;
    return BUILD.has(b.act) && !b.x.demo ? grabTrack(b, x, z, reach) : null;
  },
  pull(w, id) { return id !== BOSS && useTrack(w, chuck(w), -2 - id); },
  posOf(w, id) {
    const b = chuck(w);
    return id === BOSS ? b.pos : b.parts[-2 - id].pos;
  },
  across(w) {
    const b = chuck(w);
    if (!b.x.teach && !b.x.demo) return null;
    const target = workTarget(b);
    return target >= 0 ? b.parts[target].pos : null;
  },
  turn(w, _id, heading) { chuck(w).heading = heading; },
  carried(w) { go(chuck(w), "carried"); },
  thrown(w) { const b = chuck(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(chuck(w), "dizzy", 3.6 + w.tune.dizzyMore); },
  jailed(w) {
    const b = chuck(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = chuck(w);
    return BUILD.has(b.act) && !b.x.demo && !b.x.teach ? trackHint(b) : null;
  },
};
