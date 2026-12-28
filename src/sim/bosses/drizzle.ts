/** Steer light into the rain, draw the lit bands in order, and join the ends of the arc. */
import { STEP, type Boss, type Input, type V3 } from "../../contract.ts";
import { aidX, beginLesson, gotOn, stepAid, teacherOf } from "../aid.ts";
import { play } from "../caught.ts";
import { calmDown } from "../cheek.ts";
import { clamp, headingOf, hyp, turnTo, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { walk } from "../units.ts";
import { win } from "../waves.ts";
import { BOSS, active, at, flatDist, isFit, say, setAct, type Body, type World } from "../world.ts";
import type { BossRules } from "./boss.ts";

export const DRIZZLE_LAMP: V3 = [-6.65, 0, -1.85];
export const DRIZZLE_DOCK: V3 = [-6.60, 0, 0.40];
const RAIN_START: V3 = [6.4, 0.26, 1.57], COUNTS = [4, 5, 7];
const FREE = new Set(["idle", "move", "cheer", "swapIn"]);
const DONE = new Set(["dizzy", "carried", "flying", "jailed"]);
const TAKE = 1.39, SMALL = 0.46, BAND_A = 5;
const bOf = (w: World) => w.state.boss!;
const lamp = (b: Boss) => b.parts![0];
const secondCloud = (b: Boss) => b.parts![2];
const rope = (b: Boss) => b.parts![3];
const dock = (b: Boss) => b.parts![4];
const tell = (w: World, what: string, p: V3 = bOf(w).pos) => say(w, { type: "boss", what, pos: at(p), stage: bOf(w).stage });

type Part = NonNullable<Boss["parts"]>[number];
const part = (id: string, p: V3, act: string): Part => ({ id, pos: at(p), heading: Math.PI, act, t: 0, dur: 0 });
function go(b: Boss, act: string, dur = 0): void {
  if (b.act !== act || b.dur !== dur) Object.assign(b, { act, t: 0, dur });
}
function mark(p: Part, act: string): void {
  if (p.act !== act) Object.assign(p, { act, t: 0, dur: 0 });
}
function guide(b: Boss, p: V3, act: string): void {
  const g = b.parts![1];
  g.pos = at(p);
  mark(g, act);
}
function fit(u: Body): boolean {
  return isFit(u) && u.carries === undefined && FREE.has(u.act);
}

export function drizzleArc(t: number): V3 {
  const rise = Math.sin(Math.PI * t);
  return [6.4 - 12.8 * t, 0.55 + rise * 4.35, 0.65 + rise * 2.15];
}
function ring(p: V3): V3 {
  return [p[0], 0, p[2] + 1.12];
}
function knob(b: Boss): V3 {
  return [DRIZZLE_LAMP[0] - b.x.turnSign * 0.73, 0, 1.57];
}
function aimPoint(b: Boss): V3 {
  return [DRIZZLE_LAMP[0] + b.x.turnSign * 1.83, 0, 1.57];
}
function rainEnd(b: Boss): V3 {
  if (b.x.band === 0) return at(RAIN_START);
  const p = b.parts![BAND_A + Math.min(b.x.band - 1, b.x.need - 1)].pos, [x, , z] = ring(p);
  return [x, 0.27, z];
}

function setup(w: World, b: Boss): void {
  const n = COUNTS[b.stage - 1];
  Object.assign(b.x, {
    actor: active(w).id, demo: 0, aim: 0, aimed: 0, band: 0, need: n, rainbows: b.stage - 1, hold: 0,
    grip: 0, input: 0, light: 0, sync: 0, joined: 0, slide: 0, turnSign: b.stage === 2 ? -1 : 1,
    fromX: 0, fromAim: 0, teach: 0,
  });
  b.pos = [RAIN_START[0], 1.93, drizzleArc(0)[2]];
  b.size = 1;
  b.heading = Math.PI;
  b.parts = [part("lamp", DRIZZLE_LAMP, "dark"), part("guide", knob(b), "lamp"),
    part("cloud", [-6.1, 2.43, -1.22], b.stage === 3 ? "rain" : "off"),
    part("rope", knob(b), "loose"), part("dock", DRIZZLE_DOCK, "off")];
  for (let i = 0; i < 7; i++) b.parts.push(part(`band${i}`, drizzleArc(i < n ? i / (n - 1) : 0), i < n ? "drop" : "off"));
  lamp(b).heading = headingOf(b.pos[0] - DRIZZLE_LAMP[0], b.pos[2] - DRIZZLE_LAMP[2]) - b.x.turnSign * 0.86;
  go(b, "aim");
}

function walkHero(w: World, b: Boss, u: Body, input: Input): void {
  const [x, z] = input.move, d = hyp(x, z), moving = d > HERO.deadZone && fit(u) && b.act !== "slide";
  const scale = moving ? Math.max(1, d) : Infinity, c = Math.cos(input.camera), s = Math.sin(input.camera);
  const vx = (x * c + z * s) / scale, vz = (x * s - z * c) / scale;
  walk(w, u, vx, vz, HERO.speed, moving ? HERO.accel : HERO.brake);
  if (!fit(u)) return;
  if (moving) u.heading = turnTo(u.heading, headingOf(vx, vz), STEP * HERO.turn);
  const act = moving ? "move" : "idle";
  if (u.act !== act && (u.act === "idle" || u.act === "move" || (u.dur && u.t >= u.dur))) setAct(u, act);
}

function glide(p: V3, x: number, y: number, z: number, speed: number): void {
  const dx = x - p[0], dz = z - p[2], d = hyp(dx, dz), k = Math.min(1, speed * STEP / (d || 1));
  p[0] += dx * k;
  p[1] += clamp(y - p[1], -4.9 * STEP, 5.5 * STEP);
  p[2] += dz * k;
}

function take(w: World, b: Boss, u: Body): void {
  const p = b.x.aimed ? rainEnd(b) : knob(b);
  const reach = TAKE + (b.stage === 1 && b.x.shows ? 0.27 : 0);
  if (flatDist(u.pos, p) > reach) return;
  if (b.x.aimed) {
    b.x.hold = 2;
    go(b, b.x.band >= b.x.need ? "join" : "trace");
    tell(w, "rain", p);
  } else {
    b.x.hold = 1;
    b.x.fromX = u.pos[0];
    b.x.fromAim = b.x.aim;
    mark(lamp(b), "turn");
    go(b, "aim");
    tell(w, "grip", p);
  }
}

function light(w: World, b: Boss, u: Body): void {
  const x = b.x;
  if (Math.abs(u.pos[2] - knob(b)[2]) > 2.25) return drop(w, b);
  const usable = Math.max(0.66, x.turnSign * (aimPoint(b)[0] - x.fromX));
  const amount = clamp(x.turnSign * (u.pos[0] - x.fromX) / usable, 0, 1);
  x.aim = x.fromAim + amount * (1 - x.fromAim);
  const target = headingOf(b.pos[0] - DRIZZLE_LAMP[0], b.pos[2] - DRIZZLE_LAMP[2]);
  const desired = target - x.turnSign * 0.86 * (1 - x.aim);
  lamp(b).heading = turnTo(lamp(b).heading, desired, 3.9 * STEP);
  if (x.aim < (b.stage === 1 ? 0.73 : 0.83) || Math.abs(wrap(lamp(b).heading - target)) > 0.29) return;
  x.aim = x.aimed = x.light = 1;
  x.hold = 0;
  lamp(b).heading = target;
  mark(lamp(b), "on");
  go(b, "shine", 0.53);
  tell(w, "aim", lamp(b).pos);
  tell(w, "shine", lamp(b).pos);
}

function companion(b: Boss, target: V3): void {
  const c = secondCloud(b);
  if (b.stage !== 3) return;
  glide(c.pos, -b.pos[0], b.pos[1] - 0.18, b.pos[2] + 0.31, 5.46);
  const close = flatDist(c.pos, target) <= 1.46 && flatDist(c.pos, b.pos) <= 1.63;
  b.x.sync = Number(close);
  mark(c, close ? "meet" : "follow");
}

function trackLight(b: Boss): void {
  const angle = headingOf(b.pos[0] - DRIZZLE_LAMP[0], b.pos[2] - DRIZZLE_LAMP[2]);
  lamp(b).heading = turnTo(lamp(b).heading, angle, STEP * 3.2);
  b.x.light = Number(Math.abs(wrap(lamp(b).heading - angle)) <= 0.25);
}

function bringRain(w: World, b: Boss, u: Body): void {
  const x = b.x, painting = x.band < x.need;
  const p = painting ? b.parts![BAND_A + x.band].pos : DRIZZLE_DOCK;
  const h = painting ? p[1] + 1.28 : 1.83;
  glide(b.pos, u.pos[0], h, u.pos[2] - 1.12, x.demo ? 11.8 : 7.95);
  trackLight(b);
  b.heading = turnTo(b.heading, headingOf(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]), STEP * 5.8);
  companion(b, p);
  if (painting) {
    const middle = b.stage === 3 && x.band === Math.floor(x.need / 2);
    if (!x.light || flatDist(u.pos, ring(p)) > 0.93 || flatDist(b.pos, p) > 1.18 || b.pos[1] < p[1] + 0.43 || (middle && !x.sync)) return;
    mark(b.parts![BAND_A + x.band], "lit");
    x.band++;
    tell(w, "band", p);
    if (x.band >= x.need) {
      mark(dock(b), "ready");
      go(b, "join");
    }
  } else if (x.light && !x.joined && flatDist(u.pos, DRIZZLE_DOCK) <= 0.91 && flatDist(b.pos, DRIZZLE_DOCK) <= 1.67) {
    x.joined = 1;
    tell(w, "join", DRIZZLE_DOCK);
  }
}

function drop(w: World, b: Boss): void {
  if (b.x.hold === 1) mark(lamp(b), "dark");
  b.x.hold = b.x.joined = 0;
  go(b, "miss", 0.39);
  tell(w, "miss", b.pos);
}

function startSlide(w: World, b: Boss): void {
  b.x.hold = 0;
  b.x.slide = 0;
  b.x.light = 1;
  if (!b.x.demo) {
    b.x.rainbows = b.stage;
    gotOn(b);
    calmDown(w);
  }
  mark(lamp(b), "linked");
  mark(dock(b), "linked");
  rope(b).pos = at(DRIZZLE_DOCK);
  mark(rope(b), "linked");
  for (let i = 0; i < b.x.need; i++) mark(b.parts![BAND_A + i], "linked");
  setArcEnd(b, "linked");
  guide(b, DRIZZLE_DOCK, "off");
  go(b, "slide", b.stage === 3 ? 2.09 : 1.60);
  tell(w, "slide", DRIZZLE_DOCK);
}
function setArcEnd(b: Boss, act: string): void {
  if (b.stage === 3) mark(secondCloud(b), act);
}

function slide(w: World, b: Boss): void {
  const time = clamp(b.t / b.dur, 0, 1);
  b.x.slide = time;
  const progress = time < 0.32 ? 1 - 0.5 * (time / 0.32) : 0.5 - 0.5 * ((time - 0.32) / 0.68) ** 1.32;
  const p = drizzleArc(progress);
  b.pos = [p[0], p[1] + 0.27, p[2]];
  b.heading = turnTo(b.heading, Math.PI / 2, STEP * 8.1);
  if (time < 1 || b.x.demo) return;
  if (b.stage < 3) {
    b.stage++;
    setup(w, b);
    b.x.input = Number(w.held.grab);
  } else {
    go(b, "dizzy");
    say(w, { type: "dizzy", unit: BOSS, pos: at(b.pos) });
    tell(w, "full");
  }
}

function showGuide(b: Boss, u: Body): void {
  const x = b.x;
  if (!x.aimed) guide(b, x.hold ? aimPoint(b) : knob(b), x.hold ? "aim" : "lamp");
  else if (!x.hold) guide(b, rainEnd(b), "rain");
  else if (x.band < x.need) guide(b, ring(b.parts![BAND_A + x.band].pos), "trace");
  else guide(b, DRIZZLE_DOCK, x.joined ? "release" : "join");
  rope(b).pos = x.hold ? [u.pos[0], 0.69, u.pos[2]] : x.aimed ? rainEnd(b) : knob(b);
  mark(rope(b), x.hold ? "held" : "loose");
}

function playRound(w: World, b: Boss, u: Body): void {
  const x = b.x;
  if (b.act === "miss" && b.t < b.dur) return showGuide(b, u);
  if (b.act === "shine" && b.t < b.dur) return showGuide(b, u);
  if (b.act === "shine" || b.act === "miss") go(b, x.aimed ? "rain" : "aim");
  if (!x.hold && x.grip && fit(u)) take(w, b, u);
  if (x.hold && (!x.input || !fit(u))) {
    if (x.hold === 2 && x.joined && flatDist(u.pos, DRIZZLE_DOCK) <= 1.32 && fit(u)) startSlide(w, b);
    else drop(w, b);
  } else if (x.hold === 1) light(w, b, u);
  else if (x.hold === 2) bringRain(w, b, u);
  if (x.aimed && !x.hold && b.act !== "slide") trackLight(b);
  if (b.act !== "slide") showGuide(b, u);
}

export const drizzle: BossRules = {
  intro: 7.85,
  progress: ["aim", "shine", "rain", "band", "join", "slide"],
  create(w, stage) {
    const b: Boss = {
      id: "drizzle", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage, act: "enter", t: 0, dur: 0.71, size: 1, solid: 0,
      x: { ...aidX() },
    };
    setup(w, b);
    go(b, "enter", 0.71);
    return b;
  },
  begin(w) {
    setup(w, bOf(w));
  },
  controls: {
    active(w) {
      return !!w.state.boss && ["boss", "bossIntro"].includes(w.state.phase) && !DONE.has(bOf(w).act);
    },
    input(w, input, _attack, swap) {
      if (w.state.phase !== "boss") return;
      const b = bOf(w), down = Number(!!input.grab);
      b.x.grip = Number(down && !b.x.input);
      b.x.input = down;
      if (!b.x.hold && (swap || input.pick != null)) {
        const u = input.pick == null ? teacherOf(w) : w.byId.get(input.pick);
        if (u && u.id !== w.state.active && fit(u)) play(w, u);
      }
      walkHero(w, b, active(w), input);
    },
    buttons(w) {
      const b = bOf(w), u = active(w);
      if (w.state.phase !== "boss" || !fit(u) || ["miss", "shine", "slide"].includes(b.act)) return;
      if (b.x.hold || flatDist(u.pos, b.x.aimed ? rainEnd(b) : knob(b)) <= TAKE + (b.stage === 1 && b.x.shows ? 0.27 : 0)) w.state.grabs = "grab";
    },
  },
  step(w) {
    const b = bOf(w);
    b.t += STEP;
    for (const p of b.parts!) p.t += STEP;
    if (b.act === "jailed") {
      if (b.t >= b.dur && w.state.phase !== "won") win(w);
      return;
    }
    if (b.act === "carried") {
      b.size += (SMALL - b.size) * Math.min(1, STEP * 14);
      return;
    }
    if (DONE.has(b.act) || w.state.phase === "lost") return;
    if (b.act === "slide") return slide(w, b);
    if (w.state.phase === "bossIntro") {
      const mate = teacherOf(w);
      if (!mate || b.stage !== 1 || w.state.brief) return;
      if (b.act === "enter") {
        if (b.t < b.dur) return;
        b.x.demo = 1;
        b.x.actor = mate.id;
        go(b, "aim");
        tell(w, "land");
      }
      b.x.grip = Number(!b.x.hold);
      b.x.input = Number(!b.x.joined);
      playRound(w, b, mate);
      return;
    }
    const u = active(w);
    if (b.x.actor !== u.id) {
      b.x.actor = u.id;
      if (b.x.hold) drop(w, b);
    }
    stepAid(w, b);
    if (w.tune.aid > 0 && b.stage === 1 && !b.x.shows && b.x.vain > 25 && w.cheek.idle < 2) {
      beginLesson(b);
      tell(w, "teach", b.parts![1].pos);
    }
    playRound(w, b, u);
  },
  spots: () => [],
  bulks: () => [],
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
    return b.parts![1].act === "off" ? u.pos : b.parts![1].pos;
  },
  show(w) {
    const b = bOf(w);
    return DONE.has(b.act) ? [b.pos] : [b.pos, lamp(b).pos, b.parts![1].pos, DRIZZLE_DOCK];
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
    const b = bOf(w), p = b.parts![1];
    if (b.act === "dizzy") return { hint: "grab", at: b.pos };
    if (w.state.phase !== "boss" || p.act === "off") return null;
    return { hint: `drizzle-${p.act}`, at: p.pos, first: true };
  },
};
