/** The Cream Cookie Twins pry apart when one hero braces and the other walks the turn. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnLine, warnRing } from "../danger.ts";
import { headingOf, hyp } from "../math.ts";
import { BRACE, FINISH, LEFT, MILK, RIGHT, TWIST, WEDGE, arm, cookieEvent, cookieRig, finishTurn, go, mark, readyHero, stepParts, stepRig, wedge, type CookieRig } from "../twist.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, units, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const TIME = { enter: 1.03, idle: 8.35, yawn: 0.93, splash: 0.61, creak: 0.88, split: 1.16, dizzy: 10.4 };
const R = 1.18, SMALL = 0.48, CRUMB = 2.28, MILK_W = 3.65, MILK_LEN = 7.3;
const TURNING = new Set(["idle", "yawn", "warn", "splash"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const bulk = makeBulk(0, R);
type Twins = Boss & CookieRig;
const twins = (w: World) => w.state.boss as Twins;
const tell = (w: World, name: string, pos = twins(w).pos) => cookieEvent(w, name, pos);

function wafers(b: Twins): void {
  const c = Math.cos(b.heading), s = Math.sin(b.heading);
  for (const [index, side] of [[LEFT, -1], [RIGHT, 1]] as const) {
    const p = b.parts[index], spread = (0.62 + b.x.split) * side * b.size;
    p.pos[0] = b.pos[0] - c * spread;
    p.pos[1] = b.pos[1];
    p.pos[2] = b.pos[2] - s * spread;
    p.heading = b.heading + (side === -b.x.side ? 0.95 * b.x.dir * b.x.turn : 0);
    mark(p, b.x.split > 0 ? "split" : b.x.turn > 0 ? "turn" : "joined");
  }
}

function reset(w: World, b: Twins): void {
  const g = cookieRig(b.stage);
  b.parts = g.parts;
  Object.assign(b.x, g.x);
  b.x.flooded = 0;
  b.pos = at(w.spec.bossStart);
  b.heading = Math.PI;
  wafers(b);
}

function idle(w: World, b: Twins): void {
  go(b, "idle", TIME.idle + w.tune.bossRest * 0.45);
}

function clear(w: World, b: Twins): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
  mark(b.parts[MILK], "hidden");
}

function startDanger(w: World, b: Twins): void {
  const a = active(w).pos, dur = Math.max(1.45, w.tune.bossWarn);
  if (b.stage === 3) {
    const from: V3 = [a[0], 0, a[2] - MILK_LEN];
    b.x.m0 = warnLine(w, from, a[0], a[2] + MILK_LEN, MILK_W, dur).id;
    b.x.flooded = 1;
    const part = b.parts[MILK];
    part.pos = at(from);
    part.heading = Math.PI;
    go(part, "warn", dur);
  } else b.x.m0 = warnRing(w, a[0], a[2], CRUMB, dur).id;
  go(b, "warn", dur);
  tell(w, "warn", a);
}

function beginTurn(w: World, b: Twins): void {
  clear(w, b);
  if (!b.x.demo) gotOn(b);
  go(b, "creak", TIME.creak);
}

function showTurn(w: World, b: Twins): void {
  const mate = partnerOf(w);
  if (b.t > 0.52 && !b.x.armed) {
    if (readyHero(mate)) arm(w, b, mate.id);
    else {
      arm(w, b, active(w).id);
      wedge(w, b);
    }
  }
  if (b.t < 1.19) return;
  if (b.x.grip < 0) {
    b.x.grip = active(w).id;
    b.x.reveal = 1;
    mark(b.parts[TWIST], "held");
    tell(w, "grip", b.parts[TWIST].pos);
    tell(w, "arrow", b.parts[FINISH].pos);
  }
  b.x.turn = Math.min(1, (b.t - 1.19) / 0.86);
  if (b.x.turn >= 1) {
    finishTurn(w, b);
    beginTurn(w, b);
  }
}

const ACTS: Record<string, (w: World, b: Twins) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    idle(w, b);
    tell(w, "ready");
  },
  idle(w, b) {
    if (b.x.demo) { showTurn(w, b); return; }
    if (b.x.grip >= 0 && b.stage === 3 && !b.x.flooded) {
      startDanger(w, b);
      return;
    }
    if (b.x.grip >= 0 && !b.x.reveal) {
      go(b, "yawn", TIME.yawn);
      tell(w, "yawn");
      return;
    }
    if (b.t < b.dur || waitsForHim(w, b)) return;
    if (!b.x.teach && wantsLesson(w, b)) {
      beginLesson(b);
      b.x.lesson = 0;
      tell(w, "teach", b.parts[b.x.armed ? TWIST : BRACE].pos);
      return;
    }
    if (b.x.teach && b.x.lesson < 5.2) {
      b.x.lesson += STEP;
      return;
    }
    b.x.teach = 0;
    startDanger(w, b);
  },
  yawn(w, b) {
    if (!b.x.reveal && b.t >= 0.46) {
      b.x.reveal = 1;
      tell(w, "arrow", b.parts[FINISH].pos);
    }
    if (b.t >= b.dur) idle(w, b);
  },
  warn(w, b) {
    const sign = findWarning(w, b.x.m0);
    if (sign && sign.t < sign.dur) return;
    if (sign) {
      for (const u of units(w)) if (u.side === "hero" && covers(sign, u.pos[0], u.pos[2])) hitHero(w, u, b.stage === 3 ? "milk" : "crumb");
      tell(w, "splash", sign.pos);
    }
    clear(w, b);
    if (b.stage === 3) go(b.parts[MILK], "flow", TIME.splash);
    go(b, "splash", TIME.splash);
  },
  splash(w, b) {
    if (b.t >= b.dur) {
      mark(b.parts[MILK], "hidden");
      idle(w, b);
    }
  },
  creak(w, b) {
    if (b.t < b.dur) return;
    go(b, "split", TIME.split);
    tell(w, "split");
  },
  split(w, b) {
    b.x.split = Math.min(1, b.t / 0.72) * 1.26;
    if (b.x.demo || b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      reset(w, b);
      idle(w, b);
      return;
    }
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore + Math.min(2, b.x.shows));
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.55, R);
    if (b.t < b.dur) return;
    reset(w, b);
    idle(w, b);
  },
  carried(_w, b) { b.size += (SMALL - b.size) * Math.min(1, STEP * 13); },
  flying() {},
  jailed(w, b) { if (b.t >= b.dur && w.state.phase !== "won") win(w); },
};

export const crumble: BossRules = {
  intro: 5.85,
  progress: ["brace", "grip", "turn", "split"],
  create(w, stage) {
    const g = cookieRig(stage);
    const b: Twins = {
      id: "crumble", stage, pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI,
      act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0, parts: g.parts,
      x: { ...g.x, ...aidX(), demo: 0, m0: 0, lesson: 0, flooded: 0 },
    };
    wafers(b);
    return b;
  },
  begin(w) {
    const b = twins(w);
    b.x.demo = 0;
    reset(w, b);
    idle(w, b);
  },
  step(w) {
    const b = twins(w);
    b.t += STEP;
    stepAid(w, b);
    stepParts(b);
    const assist = b.x.teach > 0;
    if (TURNING.has(b.act) && !b.x.demo && stepRig(w, b, { assist, lessonTurn: assist && b.stage === 1 })) beginTurn(w, b);
    ACTS[b.act](w, b);
    wafers(b);
    if (!LIMP.has(b.act)) b.size = 1;
  },
  spots() { return []; },
  bulks(w) {
    const b = twins(w);
    if (!TURNING.has(b.act)) return [];
    [bulk.x, , bulk.z] = b.pos;
    return [bulk];
  },
  ball() { return null; },
  bomb() { return false; },
  grab(x, z, reach, w) {
    const b = twins(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: w => twins(w).pos,
  across(w, u) {
    const b = twins(w), a = active(w), brace = b.parts[BRACE].pos;
    if (w.state.phase === "bossIntro" && !w.state.brief && (b.act === "enter" || TURNING.has(b.act))) return brace;
    if (!TURNING.has(b.act)) return null;
    if (b.x.teach && b.stage === 1 && b.x.armed && b.x.grip !== a.id) {
      return b.parts[b.x.grip === u.id ? FINISH : TWIST].pos;
    }
    if (u.id === b.x.brace || b.x.teach && !b.x.armed || b.x.armed && b.x.brace === -1) return brace;
    if (b.x.brace === a.id && flatDist(a.pos, brace) < 2) return b.parts[TWIST].pos;
    return null;
  },
  turn(w, _id, heading) { twins(w).heading = heading; },
  carried(w) { go(twins(w), "carried"); },
  thrown(w) { const b = twins(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(twins(w), "dizzy", 3.6 + w.tune.dizzyMore); },
  jailed(w) {
    const b = twins(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = twins(w);
    if (!TURNING.has(b.act) || b.x.demo) return null;
    if (b.x.teach && !b.x.armed && teacherOf(w)) return null;
    if (!b.x.armed || b.x.brace === -1) return { hint: "brace", at: b.parts[BRACE].pos };
    if (b.x.brace === w.state.active) return { hint: "cookie-swap", at: b.parts[BRACE].pos };
    if (b.x.grip < 0) return { hint: "twist", at: b.parts[TWIST].pos };
    return b.x.reveal ? { hint: "turn", at: b.parts[FINISH].pos } : { hint: "yawn", at: b.parts[TWIST].pos };
  },
};
