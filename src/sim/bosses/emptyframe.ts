/** Restore outline, color, and texture with three tools from the earlier rooms. */
import { STEP, type Boss, type TrailDot as Part, type V3 } from "../../contract.ts";
import { clamp, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, partnerOf, say, type Body, type World } from "../world.ts";
import { makeBulk, type BossRules } from "./boss.ts";

const FRAME: V3 = [5, 0, -7];
const MURAL: V3 = [0, 3.4, -10.7];
const LAMP: V3 = [-3.2, .06, -1], SHADOW: V3 = [-4.6, .045, 6];
const SPOOL: V3 = [0, 0, 1.6];
const PLATE_Z = 1.5, OUT = 2.7, JOIN = .72, GRIP = .68;
const MARKS = 6, ARC = Math.PI * 2 / MARKS, RADIUS = 3.4;
const LIMP = new Set(["dizzy", "carried", "flying", "jailed"]);
const make = (id: string, pos: V3, act: string, dur = 0, heading = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading });
const boss = (w: World) => w.state.boss!;
const guide = (b: Boss) => b.parts![0];
const lamp = (b: Boss) => b.parts![1];
const shadow = (b: Boss) => b.parts![2];
const spool = (b: Boss) => b.parts![3];
const mark = (b: Boss, i: number) => b.parts![4 + i % MARKS];
const plate = (b: Boss, side: -1 | 1) => b.parts![side < 0 ? 10 : 11];
const hand = (p: Part, side: -1 | 1): V3 => [p.pos[0] + side * GRIP, 0, PLATE_Z];
const rest = (side: -1 | 1): V3 => [side * (JOIN + GRIP), 0, PLATE_Z];
const set = (p: Part, act: string) => { if (p.act !== act) Object.assign(p, { act, t: 0 }); };
const go = (b: Boss, act: string, dur = 0) => Object.assign(b, { act, t: 0, dur });
const tell = (w: World, what: string, pos: V3 = boss(w).pos) => say(w, { type: "boss", what, pos: at(pos), stage: boss(w).stage });

function point(b: Boss, act: string, pos: V3): void {
  const p = guide(b);
  set(p, act);
  p.pos = [pos[0], .09, pos[2]];
}

function loopPoint(i: number): V3 {
  return [Math.sin(i * ARC) * RADIUS, .065, SPOOL[2] + Math.cos(i * ARC) * RADIUS];
}

function arrange(b: Boss): void {
  b.x.done = b.stage - 1;
  b.x.loop = b.x.turn = b.x.grip = b.x.mate = b.x.press = b.x.mural = b.x.drawn = b.x.started = 0;
  b.pos = at(FRAME);
  b.size = 1;
  b.heading = Math.PI;
  b.parts = [
    make("guide", SHADOW, "off"),
    make("lamp", LAMP, b.stage === 1 ? "ready" : "off", 1.22),
    make("shadow", SHADOW, b.stage === 1 ? "ready" : "off", .59),
    make("spool", SPOOL, b.stage === 2 ? "ready" : "off", .82),
    ...Array.from({ length: MARKS }, (_, i) => make("loop", loopPoint(i), b.stage === 2 ? i === 0 ? "next" : "ready" : "off", .74, headingOf(Math.cos(i * ARC), -Math.sin(i * ARC)))),
    make("plate", [-OUT, 0, PLATE_Z], b.stage === 3 ? "ready" : "off", 1.55, Math.PI / 2),
    make("plate", [OUT, 0, PLATE_Z], b.stage === 3 ? "ready" : "off", 1.55, -Math.PI / 2),
  ];
  if (b.stage === 1) point(b, "shadow", shadow(b).pos);
  else if (b.stage === 2) point(b, "loop", mark(b, 0).pos);
  else point(b, "plate", hand(plate(b, 1), 1));
}

function gaze(b: Boss, p: V3): void {
  if (flatDist(b.pos, p) > .25) b.heading = turnTo(b.heading, headingOf(p[0] - b.pos[0], p[2] - b.pos[2]), STEP * 5.5);
}

function drawShadow(w: World, b: Boss, u: Body, demo: boolean): void {
  const sh = shadow(b), light = lamp(b);
  if (sh.act === "lit") {
    if (!demo && light.t >= .76) {
      b.stage = 2;
      arrange(b);
      go(b, "rewind");
    }
    return;
  }
  const dx = u.pos[0] - sh.pos[0], dz = u.pos[2] - sh.pos[2], d = hyp(dx, dz);
  if (d <= 3.95 && sh.act === "ready") {
    set(sh, "follow");
    if (!b.x.drawn) tell(w, "shadow", sh.pos);
    b.x.drawn = 1;
  }
  if (sh.act !== "follow" || d > 5.0) {
    set(sh, "ready");
    point(b, "shadow", sh.pos);
    return;
  }
  if (d > .64) {
    const k = Math.min(d - .64, (demo ? 6.2 : 5.25) * STEP) / d;
    sh.pos[0] += dx * k;
    sh.pos[2] += dz * k;
    sh.heading = headingOf(dx, dz);
  }
  point(b, d > 4.53 ? "shadow" : "light", d > 4.53 ? sh.pos : light.pos);
  if (flatDist(sh.pos, light.pos) > light.dur) return;
  set(sh, "lit");
  set(light, "lit");
  set(guide(b), "off");
  if (!demo) b.x.done = 1;
  tell(w, "light", light.pos);
}

function rewind(w: World, b: Boss, u: Body): void {
  const reel = spool(b), progress = b.x.loop;
  if (reel.act === "full") {
    if (reel.t >= .78) {
      b.stage = 3;
      arrange(b);
      go(b, "press");
    }
    return;
  }
  const p = mark(b, progress);
  if (progress > 0) {
    const a = Math.atan2(u.pos[0], u.pos[2] - SPOOL[2]);
    const prior = (progress - 1) * ARC;
    const nearRing = Math.abs(flatDist(u.pos, SPOOL) - RADIUS) <= 1.22;
    if (nearRing) b.x.turn = Math.max(b.x.turn, prior + clamp(wrap(a - prior), 0, ARC * .96));
  }
  if (flatDist(u.pos, p.pos) > 1.06 || !isFit(u)) return;
  b.x.loop++;
  b.x.turn = progress * ARC;
  set(p, "done");
  set(reel, "wind");
  tell(w, "loop", p.pos);
  if (b.x.loop > MARKS) {
    set(reel, "full");
    set(guide(b), "off");
    b.x.done = 2;
    tell(w, "color", reel.pos);
    return;
  }
  const next = mark(b, b.x.loop);
  set(next, "next");
  point(b, "loop", next.pos);
}

function movePlate(p: Part, u: Body, side: -1 | 1): boolean {
  if (Math.abs(u.pos[2] - PLATE_Z) > .88 || u.pos[0] * side < .55) return false;
  const x = u.pos[0] * side - GRIP;
  const near = x <= JOIN + .36;
  const ahead = near ? JOIN : clamp(x, JOIN, OUT);
  p.pos[0] = side * Math.min(Math.abs(p.pos[0]), ahead);
  return near;
}

function placePlates(w: World, b: Boss, hero: Body): void {
  const right = plate(b, 1), left = plate(b, -1), mate = partnerOf(w);
  const grip = w.held.grab && b.x.grip === hero.id && isFit(hero);
  if (!grip) {
    b.x.grip = 0;
    b.x.press = 0;
    set(right, "ready");
    point(b, "plate", hand(right, 1));
  } else point(b, "press", [1.27, 0, PLATE_Z]);

  if (mate && b.x.started && mate.id !== b.x.mate && flatDist(mate.pos, hand(left, -1)) <= .96 && isFit(mate)) {
    b.x.mate = mate.id;
  }
  const paired = mate && b.x.mate === mate.id && isFit(mate);
  const mateOn = paired && movePlate(left, mate, -1);
  const heroOn = grip && movePlate(right, hero, 1);
  set(left, mateOn ? "press" : paired ? "held" : "ready");
  if (grip) set(right, heroOn ? "press" : "held");

  if (!mateOn || !heroOn || !mate || flatDist(left.pos, right.pos) > 2 * JOIN + .08) {
    b.x.press = 0;
    return;
  }
  if (b.x.press === 0) tell(w, "press", [0, 0, PLATE_Z]);
  b.x.press = Math.min(1, b.x.press + STEP / .72);
  if (b.x.press < 1) return;
  set(left, "joined");
  set(right, "joined");
  set(guide(b), "off");
  b.x.done = 3;
  b.x.grip = 0;
  go(b, "paint", 4.06);
  tell(w, "texture", [0, 0, PLATE_Z]);
  tell(w, "paint", MURAL);
}

const shell = makeBulk(0, 1.06);
shell.x = FRAME[0];
shell.z = FRAME[2];
const bulk = [shell];

export const emptyframe: BossRules = {
  intro: 6.5,
  progress: ["shadow", "light", "loop", "color", "plate", "press", "texture", "paint", "cry", "full"],
  create(_w, stage) {
    const b: Boss = {
      id: "emptyframe", pos: at(FRAME), vel: [0, 0, 0], heading: Math.PI,
      stage, act: "enter", t: 0, dur: 1.2, size: 1, solid: 0, x: {},
    };
    arrange(b);
    return b;
  },
  begin(w) {
    const b = boss(w);
    arrange(b);
    go(b, b.stage === 1 ? "lure" : b.stage === 2 ? "rewind" : "press");
  },
  across(w, u) {
    const b = boss(w);
    if (w.state.phase === "bossIntro" && !w.state.brief && b.stage === 1) {
      const p = guide(b);
      return p.act === "off" ? lamp(b).pos : p.pos;
    }
    if (w.state.phase !== "boss" || b.act !== "press") return null;
    const p = plate(b, -1);
    return b.x.mate === u.id ? [-1.24, 0, PLATE_Z] : hand(p, -1);
  },
  action: { active: w => w.state.phase === "boss" && !LIMP.has(boss(w).act), marked: () => null, press() {}, button: "none" },
  step(w) {
    const b = boss(w), phase = w.state.phase;
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (phase === "bossIntro") {
      const mate = partnerOf(w);
      if (w.state.brief || !mate || b.stage !== 1 || b.t < .38) return;
      if (b.act === "enter") b.act = "lure";
      gaze(b, shadow(b).pos);
      drawShadow(w, b, mate, true);
      return;
    }
    if (phase !== "boss") return;
    const hero = active(w);
    if (b.act === "lure") {
      gaze(b, shadow(b).pos);
      drawShadow(w, b, hero, false);
    } else if (b.act === "rewind") {
      gaze(b, spool(b).pos);
      rewind(w, b, hero);
    } else if (b.act === "press") {
      gaze(b, guide(b).pos);
      placePlates(w, b, hero);
    } else if (b.act === "paint") {
      gaze(b, MURAL);
      b.x.mural = clamp((b.t - .16) / 2.74, 0, 1);
      if (b.t >= b.dur) {
        go(b, "cry", 2.55);
        tell(w, "cry", MURAL);
      }
    } else if (b.act === "cry") {
      gaze(b, hero.pos);
      if (b.t >= b.dur) {
        go(b, "dizzy", 20 + w.tune.dizzyMore);
        say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
        tell(w, "full");
      }
    } else if (b.act === "carried") b.size += (.48 - b.size) * Math.min(1, STEP * 14);
    else if (b.act === "jailed" && b.t >= b.dur) win(w);
  },
  spots: () => [],
  bulks(w) { return ["carried", "flying", "jailed"].includes(boss(w).act) ? [] : bulk; },
  ball: () => null,
  bomb: () => false,
  grab(x, z, reach, w) {
    const b = boss(w);
    if (b.act === "dizzy" && hyp(b.pos[0] - x, b.pos[2] - z) < reach) return BOSS;
    if (b.act !== "press" || b.x.grip) return null;
    const p = hand(plate(b, 1), 1);
    return hyp(p[0] - x, p[2] - z) < Math.min(reach, 1.35) ? -13 : null;
  },
  posOf(w, id) {
    const b = boss(w);
    return id === -13 ? hand(plate(b, 1), 1) : b.pos;
  },
  pull(w, id) {
    const b = boss(w);
    if (id !== -13 || b.act !== "press" || b.x.grip) return false;
    b.x.grip = active(w).id;
    b.x.started = 1;
    set(plate(b, 1), "held");
    point(b, "press", [1.27, 0, PLATE_Z]);
    tell(w, "plate", plate(b, 1).pos);
    return true;
  },
  turn(w, _id, heading) { boss(w).heading = heading; },
  carried(w) { go(boss(w), "carried"); },
  thrown(w) {
    boss(w).size = .48;
    go(boss(w), "flying");
  },
  plopped(w) {
    boss(w).size = 1;
    go(boss(w), "dizzy", 20 + w.tune.dizzyMore);
  },
  jailed(w) {
    const b = boss(w), d = w.ground.door;
    b.pos = [d.x - 2 * d.nx, 0, d.z - 2 * d.nz];
    go(b, "jailed", 2.4);
    tell(w, "end");
  },
  hint(w) {
    const b = boss(w), p = guide(b);
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    return p.act === "off" ? null : { hint: "emptyframe-" + p.act, at: p.pos, first: true };
  },
};
