/**
 * Inky Loop draws a different object in each round. Visit only the glowing dot to connect the next line.
 * The completed umbrella, anvil, or trampoline catches him. Then a kick or bomb counts.
 * Drawings persist through attacks. Round 2 shifts one upcoming dot. Round 3 rewinds one segment once.
 * See inky-dots.ts for parts and drawing counters. With x.demo, the entrance connects the small example itself.
 */
import { STEP, type Boss, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, mateKicks, stagger, stepAid, teacherOf, waitsForHim, wantsLesson } from "../aid.ts";
import { bossPrey } from "../attack.ts";
import { canKick } from "../ball.ts";
import { hitHero } from "../caught.ts";
import { covers, endWarning, findWarning, warnRing } from "../danger.ts";
import { pushOut } from "../ground.ts";
import { clamp, distToLine, headingOf, hyp, turnTo } from "../math.ts";
import { BALL } from "../tuning.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, say, units, type World } from "../world.ts";
import { makeBulk, makeSpot, type BossRules } from "./boss.ts";
import { ageDots, blank, closeEnough, connect, nextDot, outline } from "./inky-dots.ts";
import { glide, keepOpen } from "./move.ts";

const R = 0.98, SMALL = 0.5;
const TIME = { enter: 0.85, demoDot: 0.46, cast: 0.95, draw: 7.2, linger: 0.46, vulnerable: 8.5, free: 0.55, hurt: 0.95 };
const STRIKE = { range: 2.35, warn: 1.62 };
const TARGETS: readonly V3[] = [[0, 0, -1.3], [0.1, 0, -1.6], [0.15, 0, -0.8]];
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const LISTENS = new Set(["draw", "strike"]);
const boss = (w: World) => w.state.boss!;
const tell = (w: World, b: Boss, what: string, pos: V3 = b.pos) => say(w, { type: "boss", what, pos: at(pos), stage: b.stage });
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });

function lookAt(b: Boss, p: V3): void {
  if (flatDist(b.pos, p) > 0.35) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), 8 * STEP);
}
function resetDrawing(b: Boss, shape = b.stage - 1): void {
  Object.assign(b.x, blank(shape));
  b.parts = outline(shape);
}
function draw(b: Boss): void {
  go(b, "draw", TIME.draw - (b.stage - 1) * 0.56);
}
function stopWarning(w: World, b: Boss): void {
  if (b.x.m0) endWarning(w, b.x.m0);
  b.x.m0 = 0;
}
function startCast(w: World, b: Boss): void {
  stopWarning(w, b);
  rememberPosition(b);
  go(b, "cast", TIME.cast);
  tell(w, b, "shape", TARGETS[b.x.shape]);
}
function rememberPosition(b: Boss): void {
  b.x.fromX = b.pos[0];
  b.x.fromZ = b.pos[2];
  b.vel[0] = b.vel[2] = 0;
}
function hit(w: World, b: Boss): void {
  gotOn(b);
  go(b, "hurt", TIME.hurt);
  say(w, { type: "ballHit", unit: BOSS, pos: at(b.pos), row: 0 });
  tell(w, b, "hurt");
}

const ACTS: Record<string, (w: World, b: Boss) => void> = {
  enter(w, b) {
    lookAt(b, active(w).pos);
    b.pos[1] = Math.sin(Math.PI * clamp(b.t / TIME.enter, 0, 1)) * 0.65;
    if (b.t < b.dur || w.state.brief) return;
    b.pos[1] = 0;
    draw(b);
  },
  draw(w, b) {
    if (b.x.demo) {
      if (b.t >= (b.x.draw + 1) * TIME.demoDot && connect(w, b, b.stage, false)) startCast(w, b);
      return;
    }
    const a = active(w), goal = TARGETS[b.x.shape];
    // Keep Inky close to his drawing. His little sidesteps leave the running route open.
    const sway = 1.1 + 0.3 * b.stage;
    glide(w, b, goal[0] + Math.sin(w.state.time * 1.1) * sway, goal[2] + Math.cos(w.state.time * 0.9) * 0.75, 2.1, 0.18, R);
    lookAt(b, a.pos);
    if (wantsLesson(w, b)) {
      beginLesson(b);
      tell(w, b, "teach", nextDot(b)!.pos);
    }
    if (b.t < b.dur || waitsForHim(w, b)) return;
    const prey = bossPrey(w), warn = Math.max(1.4, STRIKE.warn * w.tune.bossWarn / 1.6);
    b.x.m0 = warnRing(w, prey.pos[0], prey.pos[2], STRIKE.range, warn).id;
    go(b, "strike", warn + TIME.linger);
    tell(w, b, "warn", prey.pos);
  },
  strike(w, b) {
    const warning = findWarning(w, b.x.m0);
    if (warning) {
      lookAt(b, warning.pos);
      if (warning.t < warning.dur) return;
      for (const u of units(w)) if (u.side === "hero" && covers(warning, u.pos[0], u.pos[2])) hitHero(w, u, "stomp");
      tell(w, b, "stomp", warning.pos);
      stopWarning(w, b);
    }
    if (b.t >= b.dur) draw(b);
  },
  cast(w, b) {
    const k = clamp(b.t / b.dur, 0, 1), step = k * k * (3 - 2 * k), goal = TARGETS[b.x.shape];
    b.pos[0] = b.x.fromX + (goal[0] - b.x.fromX) * step;
    b.pos[2] = b.x.fromZ + (goal[2] - b.x.fromZ) * step;
    b.pos[1] = Math.sin(Math.PI * k) * [0.8, 0.5, 2.5][b.x.shape];
    lookAt(b, active(w).pos);
    if (k < 1) return;
    b.pos[1] = 0;
    const lessonTime = b.x.shows ? (b.stage === 1 ? 9 : 3) : 0;
    go(b, "stuck", b.x.demo ? 0.86 : TIME.vulnerable + w.tune.dizzyMore + lessonTime);
    tell(w, b, "stuck");
  },
  stuck(w, b) {
    if (!b.x.demo && b.t > 2.1 && b.x.teach && mateKicks(w, b, b.pos[0], b.pos[2])) b.x.teach = 0;
    if (b.t < b.dur) return;
    go(b, "free", b.x.demo ? 9 : TIME.free);
    tell(w, b, "free");
  },
  free(_w, b) {
    if (b.t < b.dur) return;
    resetDrawing(b);
    draw(b);
  },
  hurt(w, b) {
    if (b.t < b.dur) return;
    if (b.stage < 3) {
      b.stage++;
      resetDrawing(b);
      draw(b);
      return;
    }
    go(b, "dizzy", 10 + w.tune.dizzyMore);
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, b, "full");
  },
  dizzy(w, b) {
    stagger(w, b, 1.25, R);
    if (b.t < b.dur) return;
    go(b, "free", TIME.free);
    tell(w, b, "free");
  },
  carried(_w, b) { b.size += (SMALL - b.size) * STEP * 14; },
  flying() {},
  jailed(w, b) { if (b.t >= b.dur && w.state.phase !== "won") win(w); },
};

const spot = makeSpot(BOSS), bulk = makeBulk(0, R);

export const inky: BossRules = {
  intro: 4.9,
  progress: ["dot", "shape"],
  create(w, stage) {
    const p = w.spec.bossStart, demo = !w.state.brief, shape = demo ? 0 : stage - 1;
    return {
      id: "inky", pos: at(p), vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: TIME.enter, size: 1, solid: 0,
      x: { ...blank(shape), ...aidX(), demo: Number(demo), m0: 0, seen: 0, fromX: p[0], fromZ: p[2] }, parts: outline(shape),
    };
  },
  begin(w) {
    const b = boss(w);
    b.x.demo = 0;
    b.pos[1] = 0;
    resetDrawing(b);
    draw(b);
  },
  step(w) {
    const b = boss(w);
    b.t += STEP;
    ageDots(b);
    stepAid(w, b);
    if (!b.x.demo && LISTENS.has(b.act)) {
      const a = active(w), dot = nextDot(b);
      const teacher = b.stage === 1 && b.x.teach ? teacherOf(w) : null;
      const playerReached = a.act !== "squashed" && a.act !== "turned" && dot && closeEnough(a.pos, dot);
      const teacherReached = teacher && dot && closeEnough(teacher.pos, dot);
      if (playerReached || teacherReached) {
        if (connect(w, b, b.stage)) startCast(w, b);
        if (b.x.vain > 0 && b.x.teach === 0) gotOn(b);
      }
    }
    ACTS[b.act](w, b);
    if (!LIMP.has(b.act) || b.act === "dizzy") {
      b.size = 1;
      keepOpen(w, b.pos);
      pushOut(w.ground, b.pos, R * 0.8);
    }
    b.solid = b.act === "stuck" || b.act === "dizzy" ? 1 : 0;
  },
  spots(w) {
    const b = boss(w);
    if (b.act !== "stuck" || b.x.demo) return [];
    spot.x = b.pos[0];
    spot.z = b.pos[2];
    spot.r = R;
    return [spot];
  },
  bulks(w) {
    const b = boss(w);
    if (b.act !== "stuck" && b.act !== "dizzy") return [];
    bulk.x = b.pos[0];
    bulk.z = b.pos[2];
    return [bulk];
  },
  ball(w, x, z, tx, tz) {
    const b = boss(w);
    if (b.x.demo || LIMP.has(b.act) || b.act === "hurt" || b.x.seen === w.kick.id || distToLine(b.pos[0], b.pos[2], x, z, tx, tz) > R + BALL.r) return null;
    b.x.seen = w.kick.id;
    if (b.act === "stuck") {
      hit(w, b);
      return "hit";
    }
    say(w, { type: "ballBlocked", pos: [tx, 0.45, tz], why: "wall" });
    return "blocked";
  },
  bomb(w, x, z, r) {
    const b = boss(w);
    if (b.act !== "stuck" || b.x.demo || hyp(b.pos[0] - x, b.pos[2] - z) > r + R) return false;
    hit(w, b);
    return true;
  },
  grab(x, z, reach, w) {
    const b = boss(w);
    return b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach ? BOSS : null;
  },
  posOf: (w) => boss(w).pos,
  turn(w, _id, heading) { boss(w).heading = heading; },
  across(w) {
    const b = boss(w), dot = nextDot(b);
    return (b.x.demo || b.x.teach) && dot ? dot.pos : null;
  },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) {
    const b = boss(w);
    b.size = SMALL;
    go(b, "flying");
  },
  plopped(w) { go(boss(w), "dizzy", 3.2 + w.tune.dizzyMore); },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos[0] = d.x - d.nx * 2;
    b.pos[1] = 0;
    b.pos[2] = d.z - d.nz * 2;
    go(b, "jailed", 2.3);
    tell(w, b, "end");
  },
  hint(w) {
    const b = boss(w);
    if (b.x.demo) return null;
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (b.act === "stuck") return { hint: canKick(active(w)) ? "kick" : "stick", at: b.pos, first: true };
    const dot = nextDot(b);
    return dot && LISTENS.has(b.act) ? { hint: "dot", at: dot.pos } : null;
  },
};
