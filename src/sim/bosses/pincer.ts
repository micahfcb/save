/** A treasure map, not a sword duel. The captain gives up each round when the right chest is dug up. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { DIGS, MAP } from "../../worlds/treasurecove.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine } from "../danger.ts";
import { headingOf, hyp, turnTo } from "../math.ts";
import { BOARD, ROCK, SAND, beach, digTarget, go, mapHint, moveRock, plot, stepBeach, treasureEvent, useMap, type Beach } from "../treasure.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const TIME = { enter: 1.04, think: 21.5, between: 12.2, swing: 0.56, move: 0.86, laugh: 0.68, sneeze: 1.02, found: 1.38, dizzy: 11.0 };
const CUT = 3.5, R = 1.08, SMALL = 0.49;
const DIGGING = new Set(["pace", "move", "warn", "swing", "laugh", "sneeze"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const body = makeBulk(0, R);
type Captain = Boss & Beach;
const captain = (w: World) => w.state.boss as Captain;
const tell = (w: World, what: string, p = captain(w).pos) => treasureEvent(w, what, p);

function reset(w: World, b: Captain, show = false): void {
  const board = beach(show ? 4 : plot(w.state.setup.seed, b.stage), show ? 1 : b.stage);
  Object.assign(b.x, board.x);
  b.parts = board.parts;
  b.x.clock = 0;
  b.x.shiftAt = -1;
  b.x.think = w.state.time + TIME.think + w.tune.bossRest * 0.45;
  b.x.lessonKind = 0;
  b.pos = at(w.spec.bossStart);
}

function clear(w: World, b: Captain): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

function choose(w: World, b: Captain, target: number, by?: number): boolean {
  const first = target === BOARD && !b.x.read;
  if (target >= SAND && b.parts[ROCK].act === "slide") return false;
  if (!useMap(w, b, target, by)) return false;
  if (first && !b.x.demo) {
    gotOn(b);
    b.x.think = Math.max(b.x.think, w.state.time + 7.5);
    if (b.stage === 3 && !b.x.moved) b.x.shiftAt = w.state.time + 0.78;
  }
  return true;
}

function showRock(w: World, b: Captain): void {
  clear(w, b);
  b.x.shiftAt = -1;
  moveRock(w, b, w.state.setup.seed % 2 ? 1 : -1);
  go(b, "move", TIME.move);
}

function attack(w: World, b: Captain): void {
  const a = bossPrey(w).pos, dx = a[0] - b.pos[0], dz = a[2] - b.pos[2], d = hyp(dx, dz);
  const [mx, mz] = d > 0.1 ? [dx / d, dz / d] : [0, 1];
  const dur = Math.max(1.4, w.tune.bossWarn);
  b.x.m0 = warnLine(w, b.pos, a[0] + mx * 2.1, a[2] + mz * 2.1, CUT, dur).id;
  b.heading = headingOf(mx, mz);
  go(b, "warn", dur);
  tell(w, "warn", a);
}

function found(w: World, b: Captain): void {
  clear(w, b);
  if (!b.x.demo) gotOn(b);
  [b.x.fx, , b.x.fz] = b.pos;
  go(b, "found", TIME.found);
}

function maybeTeach(w: World, b: Captain): void {
  const u = teacherOf(w);
  if (!u || b.x.dig >= 0 || b.parts[ROCK].act === "slide") return;
  if (!b.x.teach && wantsLesson(w, b)) {
    beginLesson(b);
    b.x.lesson = 0;
    b.x.lessonKind = !b.x.read || b.x.stale ? 1 : 2;
    if (b.x.lessonKind === 2) b.x.aid = 1;
    const target = b.x.lessonKind === 1 ? MAP : DIGS[b.x.treasure];
    tell(w, "teach", target);
    return;
  }
  if (!b.x.teach) return;
  b.x.lesson += STEP;
  if (b.x.lessonKind === 1 && (flatDist(u.pos, MAP) < 1.5 || b.x.lesson > 4.7)) {
    choose(w, b, BOARD, u.id);
    gotOn(b);
    b.x.think = Math.max(b.x.think, w.state.time + 6);
    return;
  }
  if (b.x.lessonKind === 2 && b.stage === 1 && b.x.lesson > 2.65 &&
    (flatDist(u.pos, DIGS[b.x.treasure]) < 1.5 || b.x.lesson > 5.1)) {
    choose(w, b, SAND + b.x.treasure, u.id);
  }
  if (b.x.lesson > 7) b.x.teach = 0;
}

const ACTS: Record<string, (w: World, b: Captain) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    reset(w, b, true);
    go(b, "pace");
    tell(w, "ready");
  },
  pace(w, b) {
    const p = w.spec.bossStart, a = active(w).pos;
    b.pos[0] = p[0] + Math.sin(b.x.clock * 0.78) * 1.83;
    b.pos[2] = p[2] + Math.sin(b.x.clock * 0.42) * 0.35;
    b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), STEP * 2);
    if (b.x.demo) {
      if (!b.x.read && b.t >= 0.54) {
        choose(w, b, BOARD, -1);
        b.x.clues = 7;
        for (const i of [1, 2, 3]) go(b.parts[i], "seen");
      }
      if (b.x.read && b.t >= 1.52 && b.x.dig < 0) choose(w, b, SAND + b.x.treasure, -1);
      return;
    }
    maybeTeach(w, b);
    if (w.state.time < b.x.think || b.x.teach || b.x.dig >= 0 || waitsForHim(w, b)) return;
    attack(w, b);
  },
  move(w, b) {
    const k = Math.min(1, b.t / b.dur);
    b.pos[0] += b.x.moveBy * STEP;
    b.pos[2] += Math.sin(k * Math.PI) * STEP * 0.2;
    if (b.t >= b.dur) {
      b.x.think = Math.max(b.x.think, w.state.time + 7);
      go(b, "pace");
    }
  },
  warn(w, b) {
    const warning = findWarning(w, b.x.m0);
    if (warning && warning.t < warning.dur) return;
    if (warning) {
      for (const u of units(w)) if (u.side === "hero" && covers(warning, u.pos[0], u.pos[2])) hitHero(w, u, "cutlass");
      tell(w, "swing", warning.pos);
    }
    clear(w, b);
    go(b, "swing", TIME.swing);
  },
  swing(w, b) {
    if (b.t < b.dur) return;
    b.x.think = w.state.time + TIME.between + w.tune.bossRest * 0.45;
    go(b, "pace");
  },
  laugh(w, b) { if (b.t >= b.dur) go(b, "pace"); },
  sneeze(w, b) { if (b.t >= b.dur) go(b, "pace"); },
  found(w, b) {
    const p = DIGS[b.x.treasure], k = Math.min(1, b.t / 0.84), e = k * k * (3 - 2 * k);
    b.pos[0] = b.x.fx + (p[0] + 1.02 - b.x.fx) * e;
    b.pos[2] = b.x.fz + (p[2] - 0.98 - b.x.fz) * e;
    if (b.t < b.dur || b.x.demo) return;
    if (b.stage < 3) {
      b.stage++;
      reset(w, b);
      go(b, "pace");
      return;
    }
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore + Math.min(2, b.x.shows));
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) { stagger(w, b, 1.4, R); },
  carried(_w, b) { b.size += (SMALL - b.size) * Math.min(1, STEP * 13); },
  flying() {},
  jailed(w, b) { if (b.t >= b.dur && w.state.phase !== "won") win(w); },
};

export const pincer: BossRules = {
  intro: 5.85,
  progress: ["read", "clue", "found"],
  create(w, stage) {
    const g = beach(plot(w.state.setup.seed, stage), stage);
    const b: Captain = {
      id: "pincer", stage, pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI,
      act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0, parts: g.parts,
      x: { ...g.x, ...aidX(), demo: 0, m0: 0, clock: 0, think: 0, shiftAt: -1, lessonKind: 0, lesson: 0 },
    };
    return b;
  },
  begin(w) {
    const b = captain(w);
    b.x.demo = 0;
    reset(w, b);
    go(b, "pace");
  },
  step(w) {
    const b = captain(w);
    b.t += STEP;
    b.x.clock += STEP;
    stepAid(w, b);
    if (DIGGING.has(b.act) && b.x.shiftAt >= 0 && w.state.time >= b.x.shiftAt) {
      b.x.moveBy = w.state.setup.seed % 2 ? 0.92 : -0.92;
      showRock(w, b);
    }
    const result = stepBeach(w, b);
    if (result === "found") found(w, b);
    if (result === "false") {
      clear(w, b);
      tell(w, "sneeze");
      go(b, "sneeze", TIME.sneeze);
    }
    if (result === "empty" && b.act === "pace") go(b, "laugh", TIME.laugh);
    ACTS[b.act](w, b);
    if (!LIMP.has(b.act)) b.size = 1;
  },
  spots() { return []; },
  bulks(w) {
    const b = captain(w);
    if (!DIGGING.has(b.act)) return [];
    [body.x, , body.z] = b.pos;
    return [body];
  },
  ball() { return null; },
  bomb() { return false; },
  grab(x, z, reach, w) {
    const b = captain(w);
    if (b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach) return BOSS;
    if (!DIGGING.has(b.act) || b.x.demo) return null;
    const id = digTarget(b, x, z, reach);
    return id !== null && b.parts[ROCK].act === "slide" && id !== -2 ? null : id;
  },
  pull(w, id) { return id !== BOSS && choose(w, captain(w), -2 - id); },
  posOf(w, id) {
    const b = captain(w);
    return id === BOSS ? b.pos : b.parts[-2 - id].pos;
  },
  across(w) {
    const b = captain(w);
    if (b.x.demo && DIGGING.has(b.act)) return b.x.read ? DIGS[b.x.treasure] : MAP;
    if (!b.x.teach || !DIGGING.has(b.act)) return null;
    return b.x.lessonKind === 1 ? MAP : DIGS[b.x.treasure];
  },
  turn(w, _id, heading) { captain(w).heading = heading; },
  carried(w) { go(captain(w), "carried"); },
  thrown(w) { const b = captain(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(captain(w), "dizzy", 3.6 + w.tune.dizzyMore); },
  jailed(w) {
    const b = captain(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = captain(w);
    return DIGGING.has(b.act) && !b.x.demo ? mapHint(b) : null;
  },
};
