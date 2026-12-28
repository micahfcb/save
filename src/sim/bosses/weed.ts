/** Wally loses his sunshine to the flowers. Tend them until the garden throws him into shade. */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { FLOWERS, SNAIL_HOME, SPRING } from "../../worlds/gianthedge.ts";
import { aidX, beginLesson, gotOn, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { CAN, DROPS, FILL, FLOWER_LEFT, SHOO, SNAIL, blocked, garden, go, grabGarden, growth, grow, shoo, snailBall, snailBomb, snailSpots, startSnail, stepGarden, stepSnail, useGarden, weedEvent, type Garden } from "../weed.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const R = 1.07, SMALL = 0.48, GUST_R = 2.5;
const TIME = { enter: 1.05, sun: 6.2, gust: 0.48, shade: 1.2, dizzy: 10 };
const TENDING = new Set(["sun", "aim", "gust"]);
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const trunk = makeBulk(0, R);
type Weed = Boss & Garden;
const weedOf = (w: World) => w.state.boss as Weed;
const tell = (w: World, name: string, p = weedOf(w).pos) => weedEvent(w, name, p);

function resetGarden(b: Weed): void {
  const beds = garden(false, b.stage === 3 ? 2 : 1, b.stage === 3);
  Object.assign(b.x, beds.x);
  b.parts = beds.parts;
  if (b.stage > 1) startSnail(b, SNAIL_HOME, b.stage === 2 ? 3.7 : 2.5);
}

function clearWarning(w: World, b: Weed): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}

function sunlight(w: World, b: Weed): void {
  go(b, "sun", TIME.sun + w.tune.bossRest * 0.45);
}

function need(b: Weed): number {
  if (b.x.left < DROPS) return 0;
  if (b.stage === 3 && b.x.right < DROPS) return 1;
  return -1;
}

function shade(w: World, b: Weed): void {
  b.x.need = -1;
  clearWarning(w, b);
  go(b.parts[CAN], "hidden");
  go(b.parts[SNAIL], "hidden");
  go(b, "shade", TIME.shade);
  tell(w, "shade");
}

function face(b: Weed, pos: V3): void {
  b.heading = turnTo(b.heading, headingOf(pos[0] - b.pos[0], pos[2] - b.pos[2]), 2.6 * STEP);
}

function lessonTarget(b: Weed): number {
  return b.x.water <= 0 ? FILL : FLOWER_LEFT - b.x.need;
}

function teach(w: World, b: Weed): boolean {
  if (!wantsLesson(w, b) || b.parts[CAN].act !== "held") return false;
  beginLesson(b);
  b.x.lesson = 0;
  tell(w, "teach", b.parts[-2 - lessonTarget(b)].pos);
  return true;
}

function help(w: World, b: Weed): void {
  const u = teacherOf(w);
  if (!u) { b.x.teach = 0; return; }
  b.x.lesson += STEP;
  const id = lessonTarget(b), p = b.parts[-2 - id].pos;
  if (flatDist(u.pos, p) > 1.45 && b.x.lesson < 4.7) return;
  if (b.parts[SNAIL].act === "nibble") shoo(w, b);
  if (useGarden(w, b, id, u.id)) b.x.teach = 0;
}

const ACTS: Record<string, (w: World, b: Weed) => void> = {
  enter(w, b) {
    if (b.t < b.dur || w.state.brief) return;
    b.x.demo = 1;
    sunlight(w, b);
  },
  sun(w, b) {
    if (b.x.demo) {
      const desired = Math.min(DROPS, Math.floor(b.t / 0.96));
      if (b.x.left < desired) useGarden(w, b, FLOWER_LEFT, teacherOf(w)?.id);
      return;
    }
    if (b.x.teach) { help(w, b); return; }
    if (b.t < b.dur || b.parts[CAN].act !== "held" || waitsForHim(w, b) || teach(w, b)) return;
    const p = bossPrey(w).pos;
    const delay = Math.max(1.4, w.tune.bossWarn);
    b.x.m0 = warnRing(w, p[0], p[2], GUST_R, delay).id;
    go(b, "aim", delay);
    tell(w, "warn", p);
  },
  aim(w, b) {
    const warning = findWarning(w, b.x.m0);
    if (warning && warning.t < warning.dur) return;
    if (warning) {
      for (const u of units(w)) if (u.side === "hero" && covers(warning, u.pos[0], u.pos[2])) hitHero(w, u, "gust");
      tell(w, "gust", warning.pos);
    }
    clearWarning(w, b);
    go(b, "gust", TIME.gust);
  },
  gust(w, b) {
    if (b.t >= b.dur) sunlight(w, b);
  },
  shade(w, b) {
    if (b.x.demo || b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      resetGarden(b);
      sunlight(w, b);
      return;
    }
    go(b, "dizzy", TIME.dizzy + w.tune.dizzyMore + Math.min(2, b.x.shows));
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.7, R);
    if (b.t < b.dur) return;
    // A folded bloom only needs one more measure of water.
    grow(b, 1, DROPS - 1);
    b.x.need = 1;
    b.x.water = Math.max(1, b.x.water);
    go(b.parts[CAN], "held");
    sunlight(w, b);
  },
  carried(_w, b) {
    b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
  },
  flying() {},
  jailed(w, b) {
    if (b.t >= b.dur && w.state.phase !== "won") win(w);
  },
};

export const weed: BossRules = {
  intro: 5.9,
  progress: ["grow", "bloom", "shade", "shoo"],
  create(w, stage) {
    const pos = at(w.spec.bossStart), p = active(w).pos;
    const bed = garden(false, stage === 3 ? 2 : 1, stage === 3);
    return {
      id: "weed", stage, pos, vel: [0, 0, 0], heading: headingOf(p[0] - pos[0], p[2] - pos[2]),
      act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { ...bed.x, ...aidX(), demo: 0, m0: 0, seen: -1, lesson: 0 },
      parts: bed.parts,
    } as Weed;
  },
  begin(w) {
    const b = weedOf(w);
    b.x.demo = 0;
    resetGarden(b);
    sunlight(w, b);
  },
  step(w) {
    const b = weedOf(w);
    b.t += STEP;
    stepAid(w, b);
    if (TENDING.has(b.act)) {
      const watered = stepGarden(w, b);
      if (watered >= 0 && !b.x.demo) gotOn(b);
      b.x.need = need(b);
      if (b.x.demo && b.x.left === DROPS || b.x.need < 0) shade(w, b);
      if (TENDING.has(b.act)) {
        if (!b.x.demo) stepSnail(w, b, b.x.need, SNAIL_HOME, b.stage === 3 ? 2.6 : 2.2);
        face(b, b.act === "aim" ? findWarning(w, b.x.m0)?.pos ?? active(w).pos : FLOWERS[b.x.need]);
      }
    }
    ACTS[b.act](w, b);
    if (!LIMP.has(b.act)) b.size = 1;
    b.solid = 0;
  },
  spots(w) { return snailSpots(weedOf(w)); },
  bulks(w) {
    const b = weedOf(w);
    if (b.act === "enter" || LIMP.has(b.act)) return [];
    [trunk.x, , trunk.z] = b.pos;
    return [trunk];
  },
  ball(w, x, z, tx, tz) {
    const b = weedOf(w);
    const hit = snailBall(w, b, x, z, tx, tz);
    if (hit) return hit;
    if (LIMP.has(b.act) || b.act === "enter" || b.x.seen === w.kick.id ||
      distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    tell(w, "brush");
    say(w, { type: "ballBlocked", pos: [tx, 0.52, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) { return snailBomb(w, weedOf(w), x, z, r); },
  grab(x, z, reach, w) {
    const b = weedOf(w);
    if (b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach) return BOSS;
    return TENDING.has(b.act) && !b.x.demo ? grabGarden(b, x, z, reach) : null;
  },
  pull(w, id) { return id !== BOSS && useGarden(w, weedOf(w), id); },
  posOf(w, id) {
    const b = weedOf(w);
    return id === BOSS ? b.pos : b.parts[-2 - id].pos;
  },
  turn(w, _id, heading) { weedOf(w).heading = heading; },
  across(w) {
    const b = weedOf(w);
    if (!TENDING.has(b.act)) return null;
    if (b.x.demo) return FLOWERS[0];
    if (b.x.teach) return b.x.water <= 0 ? SPRING : FLOWERS[b.x.need];
    return null;
  },
  carried(w) { go(weedOf(w), "carried"); },
  thrown(w) { const b = weedOf(w); b.size = SMALL; go(b, "flying"); },
  plopped(w) { go(weedOf(w), "dizzy", 3.6 + w.tune.dizzyMore); },
  jailed(w) {
    const b = weedOf(w), d = w.ground.door;
    b.pos = [d.x - d.nx * 2, 0, d.z - d.nz * 2];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = weedOf(w), a = active(w).pos, i = b.x.need;
    if (!TENDING.has(b.act) || b.x.teach || b.x.demo || i < 0 || b.parts[CAN].act !== "held") return null;
    if (b.x.water <= 0) return { hint: "fill", at: SPRING };
    const snail = b.parts[SNAIL];
    if (snail.act === "nibble" || (blocked(b, i, a[0], a[2]) && flatDist(a, FLOWERS[i]) < 4)) return { hint: "shoo", at: snail.pos };
    return { hint: "water", at: FLOWERS[i] };
  },
};
