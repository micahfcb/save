/** The heroes work the flippers. Five banked pockets end with a jackpot and an ordinary arrest. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { BALL_R, ICONS, PADS, POCKETS } from "../../worlds/pinball.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, wantsLesson } from "../aid.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { FIRST, ORDERS, armPad, go, onPad, pinEvent, pinTable, releaseBall, stepTable, type PinTable } from "../flippers.ts";
import { headingOf, hyp } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, isFit, say, units, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

const TIME = { enter: 1.02, round: 0.89, score: 0.65, extra: 2.15, jackpot: 1.85, dizzy: 10.9, idle: 5.8, pop: 6.35 };
const POP = 2.28, SMALL = 0.46;
const PLAYING = new Set(["return", "ready", "feed", "shot", "rim", "sink", "hidden"]);
type Tilt = Boss & PinTable;
const tiltOf = (w: World) => w.state.boss as Tilt;
const tell = (w: World, what: string, p = tiltOf(w).pos) => pinEvent(w, what, p);
const orderOf = (b: Tilt) => b.x.demo ? ORDERS[0] : ORDERS[b.stage - 1];

function sync(b: Tilt): void {
  const p = b.parts[FIRST];
  b.act = p.act === "hidden" && b.x.finish >= 0 ? "sink" : p.act;
  b.t = p.t;
  b.dur = p.dur;
  b.heading = p.heading;
  b.pos[0] = p.pos[0];
  b.pos[1] = p.pos[1] - BALL_R;
  b.pos[2] = p.pos[2];
}

function clearPop(w: World, b: Tilt): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

function startRound(w: World, b: Tilt, announce: boolean): void {
  const table = pinTable(orderOf(b), b.stage === 3 && !b.x.demo ? 3 : 2);
  b.parts = table.parts;
  Object.assign(b.x, table.x);
  b.x.deliberate = b.stage === 3 && !b.x.demo ? 1 : 0;
  b.x.clock = 0;
  b.x.popAt = TIME.idle;
  b.x.finish = -1;
  b.x.jackpot = 0;
  clearPop(w, b);
  releaseBall(w, b, 0, true, !announce);
  if (announce) tell(w, "light", POCKETS[b.x.lit]);
  sync(b);
}

function pop(w: World, b: Tilt, armed: number): void {
  if (b.x.demo) return;
  if (armed >= 0 || b.x.finish >= 0) {
    if (b.x.m0) clearPop(w, b);
    b.x.popAt = Math.max(b.x.popAt, b.x.clock + 1.7);
    return;
  }
  const warning = findWarning(w, b.x.m0);
  if (warning) {
    if (warning.t < warning.dur) return;
    for (const u of units(w)) {
      if (u.side === "hero" && onPad(b, u.pos) < 0 && covers(warning, u.pos[0], u.pos[2])) hitHero(w, u, "bump");
    }
    tell(w, "bump", warning.pos);
    clearPop(w, b);
    b.x.popAt = b.x.clock + TIME.pop;
    return;
  }
  if (b.x.clock < b.x.popAt || b.parts[FIRST].act !== "ready") return;
  const p = active(w).pos, dur = Math.max(1.4, w.tune.bossWarn);
  b.x.m0 = warnRing(w, p[0], p[2], POP, dur).id;
  tell(w, "warn", p);
}

function choosePad(w: World, b: Tilt): number {
  if (b.x.finish >= 0 || b.x.lit < 0) return -1;
  if (b.x.demo) return b.x.clock >= 0.68 ? b.x.lit : -1;
  const a = active(w), i = isFit(a) && a.act !== "squashed" ? onPad(b, a.pos) : -1;
  if (i >= 0) return i;
  const u = teacherOf(w);
  if (!u) return -1;
  if (!b.x.teach && wantsLesson(w, b)) {
    beginLesson(b);
    b.x.lesson = 0;
    tell(w, "teach", PADS[b.x.lit]);
  }
  if (!b.x.teach) return -1;
  b.x.lesson += STEP;
  const demonstration = b.stage === 1 && (onPad(b, u.pos) === b.x.lit || b.x.lesson > 5.2);
  if (b.x.lesson > 8.5 && !demonstration) b.x.teach = 0;
  // The last two rounds always use the child's active hero for the successful shot.
  return demonstration ? b.x.lit : -1;
}

function jackpot(w: World, b: Tilt): void {
  clearPop(w, b);
  for (const i of [FIRST, FIRST + 1]) go(b.parts[i], "hidden");
  const p = POCKETS[b.x.lastPocket], a = active(w).pos;
  b.pos = at(p);
  b.heading = headingOf(a[0] - p[0], a[2] - p[2]);
  go(b, "jackpot", TIME.jackpot);
  tell(w, "jackpot", p);
}

function play(w: World, b: Tilt): void {
  b.x.clock += STEP;
  if (b.stage === 3 && !b.x.demo && !b.x.extra && b.x.clock >= TIME.extra) {
    b.x.extra = 1;
    releaseBall(w, b, 1, true);
    tell(w, "multiball", b.parts[FIRST + 1].pos);
  }
  const arm = choosePad(w, b);
  armPad(w, b, arm);
  if (b.x.deliberate) {
    b.x.settle = arm >= 0 && w.stick === null ? Math.min(1, b.x.settle + STEP / 0.28) : 0;
  }
  pop(w, b, arm);
  const added = stepTable(w, b, orderOf(b));
  if (added) {
    if (!b.x.demo) {
      b.x.total += (added & 1 ? 1 : 0) + (added & 2 ? 1 : 0) + (added & 4 ? 1 : 0);
      gotOn(b);
    }
    b.x.lastPocket = orderOf(b)[b.x.earned - 1];
    if (b.x.lit < 0) {
      b.x.finish = b.x.clock + TIME.score;
      clearPop(w, b);
      const main = b.parts[FIRST], extra = b.parts[FIRST + 1];
      if (extra.act === "sink" && extra.route === b.x.lastPocket) {
        Object.assign(main, { act: extra.act, t: extra.t, dur: extra.dur, route: extra.route, pos: at(extra.pos), heading: extra.heading });
      }
      go(extra, "hidden");
    }
  }
  sync(b);
  if (b.x.demo || b.x.finish < 0 || b.x.clock < b.x.finish) return;
  if (b.stage < 3) {
    go(b, "round", TIME.round);
    b.pos = at(POCKETS[b.x.lastPocket]);
    tell(w, "ready");
    return;
  }
  jackpot(w, b);
}

const ACTS: Record<string, (w: World, b: Tilt) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    startRound(w, b, true);
    tell(w, "ready");
  },
  round(w, b) {
    if (b.t < b.dur) return;
    b.stage++;
    startRound(w, b, true);
  },
  jackpot(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.x.jackpot = k;
    b.pos[1] = Math.sin(Math.PI * k) * 0.86;
    if (b.t < b.dur) return;
    b.pos[1] = 0;
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) { stagger(w, b, 1.45, BALL_R); },
  carried(_w, b) { b.size += (SMALL - b.size) * Math.min(1, STEP * 13); },
  flying() {},
  jailed(w, b) { if (b.t >= b.dur && w.state.phase !== "won") win(w); },
};

export const tilt: BossRules = {
  intro: 5.9,
  progress: ["arm", "bank", "sink"],
  create(w, stage) {
    const g = pinTable(ORDERS[stage - 1], stage === 3 ? 3 : 2);
    return {
      id: "tilt", stage, pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: g.parts, x: { ...g.x, ...aidX(), demo: 0, m0: 0, total: 0, popAt: TIME.idle, clock: 0, jackpot: 0, finish: -1, lastPocket: -1, lesson: 0 },
    } as Tilt;
  },
  begin(w) {
    const b = tiltOf(w);
    b.x.demo = 0;
    startRound(w, b, false);
  },
  step(w) {
    const b = tiltOf(w);
    stepAid(w, b);
    if (PLAYING.has(b.act)) play(w, b);
    else { b.t += STEP; ACTS[b.act](w, b); }
  },
  spots() { return []; },
  bulks() { return []; },
  ball() { return null; },
  bomb() { return false; },
  grab(x, z, reach, w) {
    const b = tiltOf(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: w => tiltOf(w).pos,
  across(w) {
    const b = tiltOf(w);
    if ((!PLAYING.has(b.act) && b.act !== "enter") || b.x.lit < 0 || b.x.finish >= 0) return null;
    const a = active(w);
    if (b.x.demo || b.x.teach || onPad(b, a.pos, PAD_HELP) < 0) return PADS[b.x.lit];
    return null;
  },
  turn(w, _id, heading) { tiltOf(w).heading = heading; },
  carried(w) { go(tiltOf(w), "carried"); },
  thrown(w) { const b = tiltOf(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(tiltOf(w), "dizzy", 3.65 + w.tune.dizzyMore); },
  jailed(w) {
    const b = tiltOf(w), door = w.ground.door;
    b.pos = [door.x - door.nx * 2, 0, door.z - door.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = tiltOf(w), i = b.x.lit;
    if (!PLAYING.has(b.act) || b.x.demo || i < 0 || b.x.finish >= 0) return null;
    const settle = b.x.deliberate && b.x.arm === i && b.x.settle < 1;
    if (b.x.arm === i && !settle) return null;
    return { hint: settle ? "settle" : ICONS[i], at: PADS[i] };
  },
};

const PAD_HELP = 2.9;
