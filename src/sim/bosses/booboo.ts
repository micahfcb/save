/** Boo-Boo Bear points to the sore spot. A matching plaster makes him smile. Help him with two, three, then four spots. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { PLASTERS, SHAPES, WOUNDS } from "../../worlds/booclinic.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { boxX, go, indexOfPlaster, movePlaster, onMat, returnPlaster, shapesOf, tossPlaster, what, type Clinic } from "../booboo.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, partnerOf, say, units, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

export const TREAT = [[0, 1], [2, 0, 3], [1, 2, 3, 0]] as const;
const TIME = { enter: 1.15, point: 5.3, sniff: 0.5, splash: 0.65, relief: 0.71, hug: 0.95, dizzy: 9 };
const R = 1.25, SMALL = 0.55, SPLASH = 2.2, ANCHORS = SHAPES.length;
const CARE = new Set(["point", "sniff", "cry", "splash"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const solid = makeBulk(0, R);

type Bear = Boss & Clinic;
const bear = (w: World) => w.state.boss as Bear;
const wound = (b: Bear) => b.parts[ANCHORS + b.x.need];
const spot = (b: Bear): V3 => b.x.need >= 0 ? wound(b).pos : b.pos;
const tell = (w: World, name: string, pos = bear(w).pos) => what(w, name, pos);

function markWounds(b: Bear): void {
  const s = Math.sin(b.heading), c = Math.cos(b.heading);
  for (const [i, { at: [x, y, z] }] of WOUNDS.entries()) {
    const p = b.parts[ANCHORS + i];
    // Heading zero is north (-z). The anchors use the bear's own axes, with +z forward.
    p.pos[0] = b.pos[0] + (s * z - c * x) * b.size;
    p.pos[1] = b.pos[1] + y * b.size;
    p.pos[2] = b.pos[2] - (c * z + s * x) * b.size;
    p.heading = b.heading;
    p.t += STEP;
  }
}

function setNeed(b: Bear): void {
  const order = TREAT[b.stage - 1];
  b.x.count = order.length;
  b.x.need = order[b.x.healed] ?? -1;
  b.x.shape = b.x.need < 0 ? -1 : WOUNDS[b.x.need].shape;
  if (b.x.need >= 0) go(wound(b), "pointed");
}

function beginRound(b: Bear): void {
  b.x.sent = -1;
  b.x.healed = 0;
  b.x.teach = 0;
  const order: readonly number[] = TREAT[b.stage - 1];
  const mats = shapesOf();
  for (const [i, p] of mats.entries()) {
    p.act = i === 2 && b.stage === 1 ? "hidden" : "ready";
    Object.assign(b.parts[i], p);
  }
  WOUNDS.forEach((_, i) => go(b.parts[ANCHORS + i], order.includes(i) ? "sore" : "hidden"));
  setNeed(b);
}

function clearWarning(w: World, b: Bear): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

function startPoint(w: World, b: Bear): void {
  setNeed(b);
  go(b, "point", TIME.point + w.tune.bossRest * 0.4);
  tell(w, "point", spot(b));
}

function toss(w: World, b: Bear, i: number, by?: number): boolean {
  if (!CARE.has(b.act) || b.x.need < 0 || !tossPlaster(w, b, i, spot(b), by)) return false;
  b.x.correct = i === b.x.shape ? 1 : 0;
  b.x.teach = 0;
  return true;
}

function contact(w: World, b: Bear, shape: number): void {
  const position = b.parts[shape].pos;
  if (!b.x.correct) {
    tell(w, "wrong", position);
    returnPlaster(b);
    return;
  }
  clearWarning(w, b);
  if (!b.x.demo) gotOn(b);
  go(wound(b), "covered");
  b.x.healed++;
  b.x.need = b.x.shape = -1;
  tell(w, "stick", position);
  returnPlaster(b);
  go(b, "relief", TIME.relief);
}

function lesson(w: World, b: Bear): boolean {
  const u = teacherOf(w);
  if (!u || b.x.sent >= 0 || !wantsLesson(w, b)) return false;
  beginLesson(b);
  b.x.lesson = 0;
  tell(w, "teach", PLASTERS[b.x.shape]);
  return true;
}

function warning(w: World, b: Bear): void {
  const p = bossPrey(w).pos;
  const delay = Math.max(1.4, w.tune.bossWarn);
  b.x.m0 = warnRing(w, p[0], p[2], SPLASH, delay).id;
  go(b, "cry", delay);
  tell(w, "warn", at(p));
}

function eyes(w: World, b: Bear): void {
  const [x, , z] = active(w).pos;
  const turn = b.stage === 1 ? 0 : (b.x.healed % 2 ? 0.62 : -0.62);
  b.heading = turnTo(b.heading, headingOf(x - b.pos[0], z - b.pos[2]) + turn, 2.1 * STEP);
}

const ACTS: Record<string, (w: World, b: Bear) => void> = {
  enter(w, b) {
    eyes(w, b);
    if (w.state.brief || b.t < b.dur) return;
    b.x.demo = 1;
    startPoint(w, b);
  },
  point(w, b) {
    eyes(w, b);
    if (b.x.demo) {
      if (b.t >= 1.1 && b.x.sent < 0 && b.x.healed === 0) {
        toss(w, b, b.x.shape, partnerOf(w)?.id ?? -1);
      }
      return;
    }
    if (b.x.teach) {
      b.x.lesson += STEP;
      const u = teacherOf(w), mat = PLASTERS[b.x.shape];
      if (!u) b.x.teach = 0;
      else if (flatDist(u.pos, mat) < 1.4 || b.x.lesson > 4.6) toss(w, b, b.x.shape, u.id);
      return;
    }
    if (b.x.sent >= 0 || b.t < b.dur || waitsForHim(w, b) || lesson(w, b)) return;
    go(b, "sniff", TIME.sniff);
    tell(w, "sniff");
  },
  sniff(w, b) {
    eyes(w, b);
    if (b.t >= b.dur) warning(w, b);
  },
  cry(w, b) {
    const sign = findWarning(w, b.x.m0);
    if (sign && sign.t < sign.dur) return;
    if (sign) {
      for (const u of units(w)) if (u.side === "hero" && covers(sign, u.pos[0], u.pos[2])) hitHero(w, u, "tears");
      tell(w, "splash", sign.pos);
    }
    clearWarning(w, b);
    go(b, "splash", TIME.splash);
  },
  splash(w, b) {
    if (b.t >= b.dur) startPoint(w, b);
  },
  relief(w, b) {
    if (b.t < b.dur || b.x.sent >= 0) return;
    if (b.x.healed < b.x.count) startPoint(w, b);
    else {
      go(b, "hug", TIME.hug);
      tell(w, "hug");
    }
  },
  hug(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      beginRound(b);
      startPoint(w, b);
      return;
    }
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore + Math.min(2, b.x.shows));
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.7, R);
    if (b.t < b.dur) return;
    // The last plaster loosens. The other treatments still count.
    b.x.healed = b.x.count - 1;
    startPoint(w, b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 13);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

export const booboo: BossRules = {
  intro: 6,
  progress: ["stick"],
  create(w, stage) {
    const pos = at(w.spec.bossStart), p = active(w).pos;
    const b: Bear = {
      id: "booboo", stage, pos, vel: [0, 0, 0], heading: headingOf(p[0] - pos[0], p[2] - pos[2]),
      act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { ...boxX(), ...aidX(), healed: 0, count: 0, need: -1, shape: -1, demo: 0, m0: 0, lesson: 0, seen: -1 },
      parts: [...shapesOf(), ...WOUNDS.map(({ id }): Bear["parts"][number] => ({ id, pos: [0, 0, 0], heading: 0, act: "hidden", t: 0, dur: 0 }))],
    };
    beginRound(b);
    markWounds(b);
    return b;
  },
  begin(w) {
    const b = bear(w), p = active(w).pos;
    b.x.demo = 0;
    b.heading = headingOf(p[0] - b.pos[0], p[2] - b.pos[2]);
    beginRound(b);
    markWounds(b);
    go(b, "point", TIME.point + w.tune.bossRest * 0.4);
  },
  step(w) {
    const b = bear(w), [x, , z] = b.pos;
    b.t += STEP;
    stepAid(w, b);
    const hit = movePlaster(w, b, spot(b));
    if (hit >= 0) contact(w, b, hit);
    ACTS[b.act](w, b);
    if (!LIMP.has(b.act)) b.size = 1;
    b.solid = 0;
    b.vel[0] = (b.pos[0] - x) / STEP;
    b.vel[2] = (b.pos[2] - z) / STEP;
    markWounds(b);
  },
  spots() { return []; },
  bulks(w) {
    const b = bear(w);
    if (b.act === "enter" || LIMP.has(b.act)) return [];
    solid.x = b.pos[0]; solid.z = b.pos[2];
    return [solid];
  },
  ball(w, x, z, tx, tz) {
    const b = bear(w);
    if (b.x.demo || LIMP.has(b.act) || b.act === "enter" || b.x.seen === w.kick.id ||
      distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    tell(w, "pat");
    say(w, { type: "ballBlocked", why: "wall", pos: [tx, 0.6, tz] });
    return "blocked";
  },
  bomb() { return false; },
  grab(x, z, reach, w) {
    const b = bear(w);
    if (b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach) return BOSS;
    if (!CARE.has(b.act) || b.x.demo) return null;
    return onMat(b, x, z, reach);
  },
  pull(w, id) { return id !== BOSS && toss(w, bear(w), indexOfPlaster(id)); },
  posOf(w, id) { const b = bear(w); return id === BOSS ? b.pos : b.parts[indexOfPlaster(id)].pos; },
  turn(w, _id, heading) { bear(w).heading = heading; },
  across(w) {
    const b = bear(w);
    return (b.x.demo || b.x.teach) && b.x.shape >= 0 ? PLASTERS[b.x.shape] : null;
  },
  carried(w) { go(bear(w), "carried"); },
  thrown(w) { const b = bear(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(bear(w), "dizzy", 3.2 + w.tune.dizzyMore); },
  jailed(w) {
    const b = bear(w), door = w.ground.door;
    b.pos = [door.x - door.nx * 2, 0, door.z - door.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = bear(w);
    if (!CARE.has(b.act) || b.x.teach || b.x.sent >= 0 || b.x.shape < 0) return null;
    return { hint: SHAPES[b.x.shape], at: b.parts[b.x.shape].pos };
  },
};
