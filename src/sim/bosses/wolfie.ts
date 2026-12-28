/** A paper wolf runs from the bigger picture. Up close, the wolf is only a mouse. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { TRAP } from "../../worlds/shadowstage.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { headingOf, hyp, turnTo } from "../math.ts";
import { CURTAIN, NET, WOLF, canCast, castHero, focus, go, projection, rail, selectLamp, stepCurtain, stepTheater, theater, theaterEvent, type Theater } from "../shadows.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, partnerOf, say, units, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const TIME = { enter: 1.02, prowl: 7.2, swipe: 0.54, flinch: 0.8, flee: 1.27, trap: 1.04, dizzy: 10.3 };
const NEED = [4.9, 5.22, 9.55], HOLD = [1.35, 1.78, 1.68], SOLO = 5.32;
const R = 0.94, SMALL = 0.48, SWIPE = 2.32;
const BUILD = new Set(["prowl", "warn", "swipe"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const bulk = makeBulk(0, R);
type Mouse = Boss & Theater;
const wolf = (w: World) => w.state.boss as Mouse;
const tell = (w: World, name: string, p = wolf(w).pos) => theaterEvent(w, name, p);
const wanted = (b: Mouse) => focus(b.parts[b.x.lamp].pos);

function reset(w: World, b: Mouse): void {
  const g = theater(b.stage === 3, true);
  Object.assign(b.x, g.x);
  b.parts = g.parts;
  b.x.clock = b.x.join = b.x.grown = 0;
  b.x.mask = 1;
  b.x.need = NEED[b.stage - 1];
  b.x.sizeW = b.x.need;
  b.pos = at(w.spec.bossStart);
  if (b.stage === 3 && !b.x.demo) {
    go(b.parts[CURTAIN], "closed", 2.35);
    b.x.curtain = 0;
  }
}

function prowl(w: World, b: Mouse): void {
  go(b, "prowl", TIME.prowl + w.tune.bossRest * 0.42);
}

function clear(w: World, b: Mouse): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

function scare(w: World, b: Mouse): void {
  clear(w, b);
  b.x.fill = 1;
  if (!b.x.demo) gotOn(b);
  go(b, "flinch", TIME.flinch);
  tell(w, "scare");
}

function startSwipe(w: World, b: Mouse): void {
  const p = bossPrey(w).pos, delay = Math.max(1.4, w.tune.bossWarn);
  b.x.m0 = warnRing(w, p[0], p[2], SWIPE, delay).id;
  go(b, "warn", delay);
  tell(w, "warn", p);
}

function showWolf(b: Mouse): void {
  const p = b.parts[WOLF], shadow = projection(b.parts[b.x.lamp].pos, b.pos);
  p.pos[0] = shadow.x;
  p.heading = b.heading;
  p.act = b.x.mask > 0.02 ? "cast" : "hidden";
  b.x.sizeW = b.x.need * b.x.mask;
}

const usable = (u: Body | null) => canCast(u) ? u.pos : null;

/** Real projected heights drive the gate. A partner goes to the other lamp on the paired stage. */
function shadows(w: World, b: Mouse): void {
  const a = active(w), mate = teacherOf(w);
  if (b.stage === 2 && !b.x.demo) rail(b, b.x.clock);
  if (b.stage === 3 && !b.x.demo) {
    selectLamp(b, a);
    stepCurtain(w, b);
  }
  const own = b.x.demo ? mate ?? a : a;
  const lit = b.x.demo ? 0 : b.x.lamp;
  const from = b.x.demo && b.t > 1.85 ? focus(b.parts[0].pos) : usable(own);
  const hp = castHero(b, 0, own, from, lit);
  const lesson = b.x.teach > 0 && !b.x.demo;
  const other = b.x.demo ? -1 : lesson && b.stage < 3 ? lit : b.x.other;
  const mp = castHero(b, 1, mate, usable(mate), other);
  const two = b.stage === 3 && !b.x.demo && canCast(mate);
  b.x.need = b.x.demo ? NEED[0] : b.stage === 3 && !two ? SOLO : NEED[b.stage - 1];

  if (hp >= b.x.need * 0.64 && !b.x.grown) {
    b.x.grown = 1;
    tell(w, "grow", b.parts[2].pos);
  }
  if (two && Math.min(hp, mp) >= 3.25 && !b.x.join) {
    b.x.join = 1;
    tell(w, "join", b.parts[3].pos);
  }
  const total = two ? hp + mp : lesson ? Math.max(hp, mp) : hp;
  if (total >= b.x.need && (!two || Math.min(hp, mp) >= 3.25)) {
    if (b.x.curtain > 0.96) b.x.fill += STEP / (b.x.demo ? 0.42 : HOLD[b.stage - 1]);
  } else b.x.fill = Math.max(0, b.x.fill - STEP * 0.7);
  if (b.x.fill >= 1) scare(w, b);
}

const ACTS: Record<string, (w: World, b: Mouse) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    b.x.need = NEED[0];
    b.x.curtain = 1;
    go(b.parts[CURTAIN], "open");
    prowl(w, b);
    tell(w, "ready");
  },
  prowl(w, b) {
    const k = b.x.clock, p = w.spec.bossStart;
    b.pos[0] = p[0] + Math.sin(k * 0.75) * (b.stage === 1 ? 1.6 : 2.25);
    b.pos[2] = p[2] + Math.sin(k * 0.6) * 0.55;
    const a = active(w).pos;
    b.heading = turnTo(b.heading, headingOf(a[0] - b.pos[0], a[2] - b.pos[2]), 2.3 * STEP);
    if (b.x.demo || b.t < b.dur || b.x.fill > 0.24 || waitsForHim(w, b)) return;
    if (!b.x.teach && wantsLesson(w, b)) {
      beginLesson(b);
      b.x.lesson = 0;
      tell(w, "teach", wanted(b));
      return;
    }
    if (b.x.teach && b.x.lesson < 7.2) {
      b.x.lesson += STEP;
      return;
    }
    b.x.teach = 0;
    startSwipe(w, b);
  },
  warn(w, b) {
    const sign = findWarning(w, b.x.m0);
    if (sign && sign.t < sign.dur) return;
    if (sign) {
      for (const u of units(w)) if (u.side === "hero" && covers(sign, u.pos[0], u.pos[2])) hitHero(w, u, "swipe");
      tell(w, "swipe", sign.pos);
    }
    clear(w, b);
    go(b, "swipe", TIME.swipe);
  },
  swipe(w, b) { if (b.t >= b.dur) prowl(w, b); },
  flinch(w, b) {
    b.x.mask = 1 - Math.min(1, b.t / b.dur) * 0.64;
    if (b.t < b.dur) return;
    [b.x.sx, , b.x.sz] = b.pos;
    go(b, "flee", b.x.demo ? 0.93 : TIME.flee);
    tell(w, "flee");
  },
  flee(w, b) {
    const k = Math.min(1, b.t / b.dur), p = k * k * (3 - 2 * k);
    b.heading = headingOf(TRAP[0] - b.x.sx, TRAP[2] - b.x.sz);
    b.pos[0] = b.x.sx + (TRAP[0] - b.x.sx) * p;
    b.pos[2] = b.x.sz + (TRAP[2] - b.x.sz) * p;
    b.x.mask = 0.36 * (1 - k);
    if (b.t < b.dur) return;
    go(b.parts[NET], "shut");
    go(b, "trap", TIME.trap);
    tell(w, "trap", TRAP);
  },
  trap(w, b) {
    if (b.x.demo || b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      reset(w, b);
      if (b.stage === 3) tell(w, "curtain", b.parts[CURTAIN].pos);
      prowl(w, b);
      return;
    }
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore + Math.min(2, b.x.shows));
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.5, R);
    if (b.t < b.dur) return;
    reset(w, b);
    prowl(w, b);
  },
  carried(_w, b) { b.size += (SMALL - b.size) * Math.min(1, STEP * 13); },
  flying() {},
  jailed(w, b) { if (b.t >= b.dur && w.state.phase !== "won") win(w); },
};

export const wolfie: BossRules = {
  intro: 5.9,
  progress: ["grow", "join", "scare", "trap"],
  create(w, stage) {
    const g = theater(stage === 3, true);
    const b: Mouse = {
      id: "wolfie", stage, pos: at(w.spec.bossStart), vel: [0, 0, 0], heading: Math.PI, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      parts: g.parts, x: { ...g.x, ...aidX(), demo: 0, clock: 0, join: 0, grown: 0, m0: 0, mask: 1, lesson: 0 },
    };
    reset(w, b);
    return b;
  },
  begin(w) {
    const b = wolf(w);
    b.x.demo = 0;
    reset(w, b);
    prowl(w, b);
  },
  step(w) {
    const b = wolf(w);
    b.t += STEP;
    b.x.clock += STEP;
    stepAid(w, b);
    stepTheater(b);
    if (BUILD.has(b.act)) shadows(w, b);
    ACTS[b.act](w, b);
    showWolf(b);
    if (!LIMP.has(b.act)) b.size = 1;
  },
  spots() { return []; },
  bulks(w) {
    const b = wolf(w);
    if (!BUILD.has(b.act)) return [];
    [bulk.x, , bulk.z] = b.pos;
    return [bulk];
  },
  ball() { return null; },
  bomb() { return false; },
  grab(x, z, reach, w) {
    const b = wolf(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: w => wolf(w).pos,
  across(w) {
    const b = wolf(w);
    if (w.state.phase === "bossIntro" && !w.state.brief && (b.act === "enter" || BUILD.has(b.act))) return focus(b.parts[0].pos);
    if (!BUILD.has(b.act)) return null;
    if (b.x.other >= 0) return focus(b.parts[b.x.other].pos);
    return b.x.teach ? wanted(b) : null;
  },
  turn(w, _id, heading) { wolf(w).heading = heading; },
  carried(w) { go(wolf(w), "carried"); },
  thrown(w) { const b = wolf(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(wolf(w), "dizzy", 3.6 + w.tune.dizzyMore); },
  jailed(w) {
    const b = wolf(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = wolf(w);
    if (!BUILD.has(b.act) || b.x.demo || b.x.teach) return null;
    const paired = b.stage === 3 && canCast(partnerOf(w));
    const hint = b.x.curtain < 0.96 ? "curtain" : paired ? "double" : "lamp";
    return { hint, at: wanted(b) };
  },
};
